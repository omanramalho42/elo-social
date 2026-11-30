import { freemem } from "node:os";
import { monitorEventLoopDelay } from "node:perf_hooks";
import { setTimeout as aguardar } from "node:timers/promises";
import { resumirAmostras } from "./metricas-carga.mjs";

export function respostaValida(tipo, dados, perfilId) {
  if (!dados || typeof dados !== "object") return false;
  if (tipo === "saude") return dados.situacao === "ok";
  if (tipo === "catalogo") return Number.isInteger(dados.total) && dados.total >= 0 &&
    Number.isInteger(dados.pagina) && dados.pagina > 0 && Array.isArray(dados.ongs) &&
    dados.total >= dados.ongs.length && dados.ongs.every((o) =>
      Number.isSafeInteger(o?.id) && o.id > 0 && typeof o.nome === "string");
  if (tipo === "perfil") return dados.id === perfilId && typeof dados.nome === "string" && Array.isArray(dados.projetos);
  return false;
}

export async function consultar(origem, caminho, tipo, perfilId, timeoutMs, signal) {
  const inicio = performance.now();
  const prazo = AbortSignal.timeout(timeoutMs);
  let status = null;
  let causa = null;
  let dados;
  let cache = "ausente";
  let tempoAplicacaoMs = null;
  try {
    const resposta = await fetch(origem + caminho, {
      method: "GET", redirect: "error",
      headers: { "User-Agent": "EloSocial-Ensaio-Autorizado/1.0", Accept: "application/json" },
      signal: signal ? AbortSignal.any([signal, prazo]) : prazo,
    });
    status = resposta.status;
    const marcador = resposta.headers.get("x-elosocial-cache");
    if (["HIT", "MISS", "COALESCED"].includes(marcador)) cache = marcador;
    const tempo = resposta.headers.get("server-timing")?.match(/(?:^|,)\s*app;dur=(\d+(?:\.\d+)?)/)?.[1];
    if (tempo !== undefined && Number.isFinite(Number(tempo))) tempoAplicacaoMs = Number(tempo);
    const corpo = await resposta.text();
    if (status !== 200) causa = "http";
    else {
      try { dados = JSON.parse(corpo); } catch { causa = "json"; }
      if (!causa && !respostaValida(tipo, dados, perfilId)) causa = "contrato";
    }
  } catch {
    causa = signal?.aborted ? "interrupcao" : prazo.aborted ? "timeout" : "transporte";
  }
  return { amostra: { ms: performance.now() - inicio, sucesso: causa === null }, status, causa, dados, cache, tempoAplicacaoMs };
}

export async function medirEtapa({ origem, perfilId, concorrencia, duracaoMs = 30000,
  pausaMs = 1000, timeoutMs = 5000, estado, signal, p95MaxMs = 2000, memoriaMinima = 1024 ** 3 }) {
  if (!Number.isInteger(concorrencia) || concorrencia < 1 || concorrencia > 50000 ||
      !Number.isFinite(duracaoMs) || duracaoMs <= 0 || !Number.isFinite(pausaMs) || pausaMs < 0 ||
      !Number.isFinite(timeoutMs) || timeoutMs <= 0 || !estado ||
      !Number.isInteger(estado.chamadas) || estado.chamadas < 0 ||
      !Number.isInteger(estado.limiteChamadas) || estado.limiteChamadas < 1) throw new Error("Configuração inválida do ensaio.");
  const inicio = performance.now();
  const rotas = [
    { caminho: "/api/ongs?limite=100", tipo: "catalogo" },
    { caminho: `/api/ongs/${perfilId}`, tipo: "perfil" },
    { caminho: "/api/ongs?limite=100", tipo: "catalogo" },
  ];
  const amostras = [];
  const porRota = new Map(rotas.map((r) => [r.caminho, []]));
  const statusHttp = {};
  const causas = {};
  const cache = {};
  const trechoAplicacao = [];
  const foraDoTrecho = [];
  const pausas = new AbortController();
  const atraso = monitorEventLoopDelay({ resolution: 20 });
  let encerramento = null;
  let emVoo = 0;
  let picoEmVoo = 0;
  let ultimaAvaliacao = inicio;
  let memoriaLivreMinima = freemem();
  let rssMaximo = process.memoryUsage().rss;
  function parar(motivo) {
    encerramento ??= motivo;
    pausas.abort();
  }
  const interromper = () => parar("interrupcao");
  signal?.addEventListener("abort", interromper, { once: true });
  if (signal?.aborted) parar("interrupcao");
  atraso.enable();
  const monitor = setInterval(() => {
    memoriaLivreMinima = Math.min(memoriaLivreMinima, freemem());
    rssMaximo = Math.max(rssMaximo, process.memoryUsage().rss);
    if (memoriaLivreMinima < memoriaMinima) parar("memoria-do-gerador");
    if (atraso.percentile(95) / 1e6 > 100) parar("atraso-do-gerador");
  }, 250);
  async function cliente() {
    while (!encerramento && performance.now() - inicio < duracaoMs) {
      if (estado.chamadas >= estado.limiteChamadas) { parar("limite-de-chamadas"); break; }
      const rota = rotas[estado.chamadas++ % rotas.length];
      emVoo++;
      picoEmVoo = Math.max(picoEmVoo, emVoo);
      const resultado = await consultar(origem, rota.caminho, rota.tipo, perfilId, timeoutMs, signal);
      emVoo--;
      amostras.push(resultado.amostra);
      cache[resultado.cache] = (cache[resultado.cache] || 0) + 1;
      if (resultado.tempoAplicacaoMs !== null) {
        trechoAplicacao.push({ ms: resultado.tempoAplicacaoMs, sucesso: resultado.amostra.sucesso });
        foraDoTrecho.push({ ms: Math.max(0, resultado.amostra.ms - resultado.tempoAplicacaoMs), sucesso: resultado.amostra.sucesso });
      }
      porRota.get(rota.caminho).push(resultado.amostra);
      if (resultado.status !== null) statusHttp[resultado.status] = (statusHttp[resultado.status] || 0) + 1;
      if (resultado.causa) {
        causas[resultado.causa] = (causas[resultado.causa] || 0) + 1;
        parar(resultado.causa === "interrupcao" ? "interrupcao" : "primeiro-erro");
      }
      const agora = performance.now();
      if (!encerramento && amostras.length >= 20 && agora - ultimaAvaliacao >= 500) {
        ultimaAvaliacao = agora;
        if (resumirAmostras(amostras, agora - inicio).p95Ms > p95MaxMs) parar("latencia-acima-do-criterio");
      }
      if (!encerramento && pausaMs > 0) {
        const restante = Math.min(pausaMs, duracaoMs - (performance.now() - inicio));
        if (restante > 0) await aguardar(restante, undefined, { signal: pausas.signal }).catch(() => {});
      }
    }
  }
  try {
    if (freemem() < memoriaMinima) parar("memoria-do-gerador");
    await Promise.all(Array.from({ length: encerramento ? 0 : concorrencia }, cliente));
    const duracaoTotalMs = performance.now() - inicio;
    const resumo = resumirAmostras(amostras, duracaoTotalMs);
    if (!encerramento && resumo.total < 20) parar("amostragem-insuficiente");
    if (!encerramento && resumo.p95Ms > p95MaxMs) parar("latencia-acima-do-criterio");
    return {
      clientesHttpProgramados: concorrencia, picoRequisicoesEmVoo: picoEmVoo,
      janelaProgramadaMs: duracaoMs, duracaoComDrenagemMs: Math.round(duracaoTotalMs),
      resumo, statusHttp, causas, cache,
      tempos: { trechoAplicacao: resumirAmostras(trechoAplicacao, duracaoTotalMs),
        foraDoTrechoMedido: resumirAmostras(foraDoTrecho, duracaoTotalMs) },
      rotas: [...porRota].map(([caminho, registros]) => ({ caminho, ...resumirAmostras(registros, duracaoTotalMs) })),
      gerador: { memoriaLivreMinimaMiB: Math.floor(memoriaLivreMinima / 1024 ** 2),
        rssMaximoMiB: Math.ceil(rssMaximo / 1024 ** 2), atrasoP95Ms: Math.round(atraso.percentile(95) / 1e4) / 100 },
      encerramento: encerramento || "janela-concluida", criteriosAtendidos: encerramento === null,
    };
  } finally {
    clearInterval(monitor);
    atraso.disable();
    pausas.abort();
    signal?.removeEventListener("abort", interromper);
  }
}
