// Diagnóstico finito da API própria. Sem URL configurável, credenciais ou escrita.
import https from "node:https";
import http2 from "node:http2";
import { once } from "node:events";
import { gunzipSync, inflateSync, brotliDecompressSync } from "node:zlib";
import { mkdir, writeFile } from "node:fs/promises";
import { monitorEventLoopDelay } from "node:perf_hooks";
import { resumirAmostras } from "./apoio/metricas-carga.mjs";
import { respostaValida } from "./apoio/carga-publicada.mjs";

if (process.argv.length !== 3 || process.argv[2] !== "--executar") {
  console.error("Somente leitura no Render real: node rotinas/diagnosticar-transporte.mjs --executar"); process.exit(1);
}
const origem = "https://elo-social-api-jpbraga.onrender.com";
const inicio = new Date().toISOString();
const controlador = new AbortController();
const interromper = () => controlador.abort();
process.once("SIGINT", interromper); process.once("SIGTERM", interromper);
const limite = setTimeout(interromper, 90000);
const atraso = monitorEventLoopDelay({ resolution: 20 }); atraso.enable();
const agente = new https.Agent({ keepAlive: true, maxSockets: 100, maxFreeSockets: 100 });
let sessao;
let perfilId;
const relatorio = { tipo: "diagnostico-transporte-api", iniciadoEm: inicio, origem, lotes: [],
  metodologia: "Lotes finitos de 100 GETs, sem repetição automática. HTTP/1.1: primeira rajada em conexões novas, segunda reutilizando o pool, terceira sem compressão. HTTP/2: uma sessão TLS estabelecida antes da rajada. Não equivalem a usuários ou teste sustentado.",
  falhas: [], gerador: {}, limiteChamadasCarga: 400, meta50000Validada: false };

function analisar(corpo, caminho, headers, inicioChamada, tempos = {}, status = null, causa = null) {
  if (!causa && status !== 200) causa = "http";
  if (!causa) {
    try {
      const encoding = headers["content-encoding"];
      const bytes = encoding === "gzip" ? gunzipSync(corpo) : encoding === "br" ? brotliDecompressSync(corpo) : encoding === "deflate" ? inflateSync(corpo) : corpo;
      const dados = JSON.parse(bytes.toString("utf8"));
      if (!respostaValida(caminho.includes("?") ? "catalogo" : "perfil", dados, perfilId)) causa = "contrato";
    } catch { causa = "corpo-ou-json"; }
  }
  return { ms: performance.now() - inicioChamada, sucesso: causa === null, status, causa, ...tempos,
    cache: headers["x-elosocial-cache"] || "ausente", encoding: headers["content-encoding"] || "identity" };
}

function http1(caminho, encoding) {
  return new Promise((resolve) => {
    const start = performance.now();
    const tempos = { filaSocketMs: 0, dnsMs: 0, tcpMs: 0, tlsMs: 0, esperaRespostaMs: null, socketReutilizado: false };
    let lookup = start, conectado = start, enviado = start, terminou = false, status = null, headers = {};
    const corpo = [];
    const finalizar = (causa) => { if (!terminou) { terminou = true; resolve(analisar(Buffer.concat(corpo), caminho, headers, start, tempos, status, causa)); } };
    const req = https.get(origem + caminho, { agent: agente,
      headers: { Accept: "application/json", "Accept-Encoding": encoding, "User-Agent": "EloSocial-Diagnostico-Autorizado/1.0" },
      signal: AbortSignal.any([controlador.signal, AbortSignal.timeout(5000)]) }, (res) => {
      tempos.esperaRespostaMs = performance.now() - enviado; status = res.statusCode; headers = res.headers;
      res.on("data", (p) => corpo.push(p)); res.on("end", () => finalizar(null)); res.on("error", () => finalizar("transporte"));
    });
    req.on("socket", (socket) => {
      tempos.filaSocketMs = performance.now() - start;
      tempos.socketReutilizado = req.reusedSocket;
      lookup = performance.now(); conectado = lookup;
      if (!req.reusedSocket) {
        socket.once("lookup", () => { const agora = performance.now(); tempos.dnsMs = agora - lookup; lookup = agora; });
        socket.once("connect", () => { conectado = performance.now(); tempos.tcpMs = conectado - lookup; });
        socket.once("secureConnect", () => { tempos.tlsMs = performance.now() - conectado; });
      }
    });
    req.on("finish", () => { enviado = performance.now(); });
    req.on("error", (e) => finalizar(e.name === "AbortError" ? "timeout-ou-interrupcao" : "transporte"));
  });
}

function httpDois(caminho) {
  return new Promise((resolve) => {
    const start = performance.now();
    let headers = {}, status = null, terminou = false;
    const corpo = [];
    const stream = sessao.request({ ":method": "GET", ":path": caminho, accept: "application/json", "accept-encoding": "gzip, deflate, br" });
    const finalizar = (causa) => { if (!terminou) { terminou = true; resolve(analisar(Buffer.concat(corpo), caminho, headers, start, {}, status, causa)); } };
    stream.setTimeout(5000, () => { finalizar("timeout"); stream.close(http2.constants.NGHTTP2_CANCEL); });
    stream.on("response", (h) => { headers = h; status = h[":status"]; });
    stream.on("data", (p) => corpo.push(p)); stream.on("end", () => finalizar(null));
    stream.on("error", () => finalizar("transporte")); stream.on("close", () => finalizar("stream-encerrado")); stream.end();
  });
}

async function lote(nome, chamar) {
  const start = performance.now();
  const amostras = await Promise.all(Array.from({ length: 100 }, (_, i) => chamar(i % 3 === 1 ? `/api/ongs/${perfilId}` : "/api/ongs?limite=100")));
  const resumo = resumirAmostras(amostras, performance.now() - start);
  const histograma = (campo) => amostras.reduce((ac, a) => { ac[a[campo]] = (ac[a[campo]] || 0) + 1; return ac; }, {});
  const tempos = Object.fromEntries(["filaSocketMs", "dnsMs", "tcpMs", "tlsMs", "esperaRespostaMs"].map((campo) => [campo,
    resumirAmostras(amostras.filter((a) => Number.isFinite(a[campo])).map((a) => ({ ms: a[campo], sucesso: a.sucesso })), performance.now() - start)]));
  const resultado = { nome, concorrenciaProgramada: 100, duracaoMs: Math.round(performance.now() - start), resumo,
    status: histograma("status"), causas: histograma("causa"), cache: histograma("cache"), encoding: histograma("encoding"),
    socketsReutilizados: amostras.filter((a) => a.socketReutilizado).length, tempos };
  relatorio.lotes.push(resultado); console.log(JSON.stringify(resultado));
  if (resumo.erros || resumo.p95Ms >= 5000 || controlador.signal.aborted) throw new Error("Parada por falha/degradação.");
}

try {
  const r = await fetch(origem + "/api/ongs?limite=100", { signal: AbortSignal.any([controlador.signal, AbortSignal.timeout(60000)]) });
  const dados = await r.json(); perfilId = dados.ongs?.[0]?.id;
  if (r.status !== 200 || !Number.isSafeInteger(perfilId)) throw new Error("Catálogo indisponível.");
  const p = await fetch(origem + `/api/ongs/${perfilId}`, { signal: AbortSignal.any([controlador.signal, AbortSignal.timeout(5000)]) });
  if (p.status !== 200 || !respostaValida("perfil", await p.json(), perfilId)) throw new Error("Perfil indisponível.");
  await lote("HTTP1-conexoes-novas-com-compressao", (c) => http1(c, "gzip, deflate, br"));
  await lote("HTTP1-conexoes-reutilizadas-com-compressao", (c) => http1(c, "gzip, deflate, br"));
  await lote("HTTP1-reutilizadas-identity", (c) => http1(c, "identity"));
  sessao = http2.connect(origem); sessao.on("error", () => {});
  const timerConexao = setTimeout(() => sessao.destroy(), 10000);
  try { await once(sessao, "connect"); } finally { clearTimeout(timerConexao); }
  relatorio.http2 = { protocolo: sessao.alpnProtocol, limiteStreamsRemoto: sessao.remoteSettings.maxConcurrentStreams };
  if (sessao.alpnProtocol !== "h2") throw new Error("HTTP/2 indisponível.");
  await lote("HTTP2-sessao-estabelecida-com-compressao", httpDois);
} catch (e) {
  relatorio.falhas.push(e.name === "Error" ? e.message : "Falha de transporte do diagnóstico."); process.exitCode = 1;
} finally {
  clearTimeout(limite); controlador.abort(); agente.destroy(); sessao?.destroy(); atraso.disable();
  process.removeListener("SIGINT", interromper); process.removeListener("SIGTERM", interromper);
  relatorio.concluidoEm = new Date().toISOString();
  relatorio.gerador = { atrasoP95Ms: Math.round(atraso.percentile(95) / 1e4) / 100, rssMiB: Math.round(process.memoryUsage().rss / 1024 ** 2) };
  const destino = new URL(`../docs/diagnosticos/transporte-${inicio.replace(/[:.]/g, "-")}.json`, import.meta.url);
  await mkdir(new URL(".", destino), { recursive: true }); await writeFile(destino, JSON.stringify(relatorio, null, 2) + "\n");
  console.log(`Agregados salvos: ${destino.pathname}`);
}
