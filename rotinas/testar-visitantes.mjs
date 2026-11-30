// Cenário finito de visitantes virtuais da API publicada; somente navegação pública.
import { mkdir, writeFile } from "node:fs/promises";
import { setTimeout as aguardar } from "node:timers/promises";
import { monitorEventLoopDelay } from "node:perf_hooks";
import { consultar } from "./apoio/carga-publicada.mjs";
import { resumirAmostras } from "./apoio/metricas-carga.mjs";

const refinar = process.argv.length === 4 && process.argv[2] === "--executar" && process.argv[3] === "--refinar";
const confirmar = process.argv.length === 4 && process.argv[2] === "--executar" ? Number(process.argv[3].match(/^--confirmar=(\d+)$/)?.[1]) : NaN;
const somenteConfirmar = Number.isInteger(confirmar) && confirmar >= 1 && confirmar <= 50000;
if (!(process.argv.length === 3 && process.argv[2] === "--executar") && !refinar && !somenteConfirmar) {
  console.error("Use: node rotinas/testar-visitantes.mjs --executar [--refinar|--confirmar=N]. Envia GETs públicos ao Render real."); process.exit(1);
}
const origem = "https://elo-social-api-jpbraga.onrender.com";
const niveis = [100, 500, 1000, 2000, 5000, 10000, 25000, 50000];
const controle = new AbortController();
const interromper = () => controle.abort();
process.once("SIGINT", interromper); process.once("SIGTERM", interromper);
const limite = setTimeout(interromper, refinar ? 1200000 : 600000);
const relatorio = { tipo: "visitantes-virtuais-api-publica", inicio: new Date().toISOString(), origem,
  metodologia: { usuariosProgramados: niveis, intervaloPorUsuarioMs: 30000, janelaMs: 60000, entradaDistribuidaMs: 30000,
    timeoutPorChamadaMs: 15000, acoesPorUsuario: 2, criterio: "Todos os visitantes completam duas navegações e zero falhas; sem corte por P95 de 2 segundos.",
    alcance: "GET de catálogo/perfil da API real. Usuários virtuais permanecem no cenário enquanto leem; não são conexões HTTP continuamente em voo.",
    exclusoes: "Não executa frontend/Vercel, navegador completo, recursos do mapa, login ou escrita. Não mede usuários reais com mistura de ações diferente." },
  etapas: [], maiorNivelConcluido: 0, meta50000Validada: false, encerramento: "nao-iniciado" };
if (somenteConfirmar) relatorio.confirmacaoDeNivel = confirmar;
if (refinar) relatorio.refinamento = { fonteFaixaInicial: "visitantes-2026-11-30T14-21-39-461Z.json", menor: 1000, maior: 2000,
  criterio: "Busca binária em unidades no mesmo cenário; confirmar limite superior e repetir candidato. Não pressupõe teto permanente ou desempenho determinístico.", confirmacoes: [] };

async function etapa(usuarios, perfilId) {
  const inicio = performance.now(), stop = new AbortController();
  const atraso = monitorEventLoopDelay({ resolution: 20 }); atraso.enable();
  const amostras = [], status = {}, causas = {}, cache = {};
  const concluidas = new Uint8Array(usuarios);
  let iniciados = 0, emVoo = 0, picoEmVoo = 0, erro = false;
  const sinalPausa = AbortSignal.any([controle.signal, stop.signal]);
  const esperarAte = async (alvo) => {
    const ms = alvo - performance.now();
    if (ms > 0) await aguardar(ms, undefined, { signal: sinalPausa }).catch((e) => { if (e.name !== "AbortError") throw e; });
    return !sinalPausa.aborted;
  };
  try {
    await Promise.all(Array.from({ length: usuarios }, async (_, usuario) => {
      for (let acao = 0; acao < 2; acao++) {
        if (!await esperarAte(inicio + usuario * 30000 / usuarios + acao * 30000)) return;
        if (acao === 0) iniciados++;
        const perfil = (usuario + acao) % 3 === 1;
        emVoo++; picoEmVoo = Math.max(picoEmVoo, emVoo);
        const r = await consultar(origem, perfil ? `/api/ongs/${perfilId}` : "/api/ongs?limite=100", perfil ? "perfil" : "catalogo", perfilId, 15000, controle.signal);
        emVoo--; amostras.push(r.amostra);
        status[r.status ?? "sem-resposta"] = (status[r.status ?? "sem-resposta"] || 0) + 1;
        cache[r.cache] = (cache[r.cache] || 0) + 1;
        if (r.amostra.sucesso) concluidas[usuario]++;
        else { erro = true; causas[r.causa] = (causas[r.causa] || 0) + 1; stop.abort(); }
      }
      if (!sinalPausa.aborted) await esperarAte(inicio + 60000);
    }));
    const duracaoMs = performance.now() - inicio;
    const usuariosComDuasNavegacoes = concluidas.filter((n) => n === 2).length;
    return { usuariosVirtuais: usuarios, usuariosQueIniciaram: iniciados, usuariosComDuasNavegacoes, picoChamadasEmVoo: picoEmVoo,
      duracaoMs: Math.round(duracaoMs), resumo: resumirAmostras(amostras, duracaoMs), status, causas, cache,
      gerador: { atrasoP95Ms: Math.round(atraso.percentile(95) / 1e4) / 100, rssMiB: Math.round(process.memoryUsage().rss / 1024 ** 2) },
      concluida: !erro && !controle.signal.aborted && usuariosComDuasNavegacoes === usuarios };
  } finally { stop.abort(); atraso.disable(); }
}

try {
  const inicio = await consultar(origem, "/api/ongs?limite=100", "catalogo", undefined, 60000, controle.signal);
  const perfilId = inicio.dados?.ongs?.[0]?.id;
  if (!inicio.amostra.sucesso || !Number.isSafeInteger(perfilId)) throw new Error("Catálogo indisponível no aquecimento.");
  async function executar(usuarios, fase = "escala") {
    const resultado = await etapa(usuarios, perfilId); relatorio.etapas.push(resultado);
    resultado.fase = fase;
    console.log(JSON.stringify({ fase, usuarios, completa: resultado.concluida, chamadas: resultado.resumo.total,
      erros: resultado.resumo.erros, status: resultado.status, p95Ms: resultado.resumo.p95Ms }));
    if (resultado.concluida) relatorio.maiorNivelConcluido = Math.max(relatorio.maiorNivelConcluido, usuarios);
    await aguardar(refinar || somenteConfirmar ? 8000 : 3000, undefined, { signal: controle.signal });
    return resultado;
  }
  if (!refinar) {
    for (const usuarios of somenteConfirmar ? [confirmar, confirmar] : niveis) {
      const resultado = await executar(usuarios, somenteConfirmar ? "confirmacao-nova-execucao" : "escala");
      if (!resultado.concluida) { relatorio.encerramento = "falha-timeout-ou-interrupcao"; break; }
      relatorio.encerramento = "etapas-concluidas";
    }
  } else {
    const superior = await executar(2000, "confirmar-superior");
    if (superior.concluida) relatorio.encerramento = "limite-superior-anterior-nao-reproduzido-ampliar-faixa";
    else {
      let menor = 1000, maior = 1999;
      while (menor < maior && !controle.signal.aborted) {
        const candidato = Math.ceil((menor + maior) / 2);
        const resultado = await executar(candidato, "busca");
        if (resultado.concluida) menor = candidato;
        else maior = candidato - 1;
      }
      relatorio.refinamento.fronteiraDaBusca = { aprovado: menor, reprovado: menor + 1 };
      for (let repeticao = 0; repeticao < 2 && !controle.signal.aborted; repeticao++) {
        const resultado = await executar(menor, "confirmacao");
        relatorio.refinamento.confirmacoes.push({ usuarios: menor, completa: resultado.concluida, erros: resultado.resumo.erros });
        if (!resultado.concluida) break;
      }
      relatorio.refinamento.repetivel = relatorio.refinamento.confirmacoes.length === 2 && relatorio.refinamento.confirmacoes.every((r) => r.completa);
      relatorio.encerramento = relatorio.refinamento.repetivel ? "fronteira-observada-confirmada-no-cenario" : "fronteira-variou-na-confirmacao";
    }
  }
} catch (e) { relatorio.encerramento = e.name === "Error" ? e.message : "interrompido"; process.exitCode = 1; }
finally {
  clearTimeout(limite); controle.abort();
  process.removeListener("SIGINT", interromper); process.removeListener("SIGTERM", interromper);
  relatorio.fim = new Date().toISOString();
  const destino = new URL(`../docs/diagnosticos/visitantes-${refinar ? "refino-" : somenteConfirmar ? `confirmacao-${confirmar}-` : ""}${relatorio.inicio.replace(/[:.]/g, "-")}.json`, import.meta.url);
  await mkdir(new URL(".", destino), { recursive: true }); await writeFile(destino, JSON.stringify(relatorio, null, 2) + "\n");
  console.log(JSON.stringify({ maiorNivelConcluido: relatorio.maiorNivelConcluido, relatorio: destino.pathname, alcance: "Visitantes virtuais da API, uma navegação/30s. Não certifica o site inteiro." }));
}
