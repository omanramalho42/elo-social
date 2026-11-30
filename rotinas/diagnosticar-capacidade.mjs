// Telemetria autenticada + carga pública limitada. Não recebe URL/credenciais e nunca as grava.
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { setTimeout as aguardar } from "node:timers/promises";
import { medirEtapa } from "./apoio/carga-publicada.mjs";

if (process.argv.length !== 3 || process.argv[2] !== "--executar") {
  console.error("Use: node rotinas/diagnosticar-capacidade.mjs --executar. Consulta métricas como administrador e GETs públicos no Render real."); process.exit(1);
}
const origem = "https://elo-social-api-jpbraga.onrender.com";
const inicio = new Date().toISOString();
const controlador = new AbortController();
const interromper = () => controlador.abort();
process.once("SIGINT", interromper); process.once("SIGTERM", interromper);
const prazo = setTimeout(interromper, 180000);
let cookie = "";
const relatorio = { tipo: "diagnostico-correlacionado", origem, iniciadoEm: inicio, somenteLeituraDados: true,
  meta50000Validada: false, snapshots: [], etapas: [], encerramento: "nao-iniciado", logoutStatus: null,
  limitacoes: ["Métricas do processo e cgroup visível, não de toda a infraestrutura do provedor.",
    "Server-Timing app mede o helper de leitura/cache; exclui roteamento Next, filas anteriores, escrita da resposta e rede.",
    "CPU/tempo limitado usam deltas do mesmo processo; o tempo limitado não é percentual de tempo de parede.",
    "Baseline sem carga desta rotina não exclui tráfego de outras pessoas ou health checks.",
    "Autenticação para métricas faz consultas normais de sessão/perfil antes de cada snapshot; gera pequeno custo adicional."] };

async function requisitar(caminho, { privado = false, method = "GET", body } = {}) {
  const r = await fetch(origem + caminho, { method, redirect: "error", headers: {
    Accept: "application/json", ...(privado ? { Cookie: cookie } : {}), ...(method !== "GET" ? { Origin: origem, "Content-Type": "application/json" } : {}),
  }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.any([controlador.signal, AbortSignal.timeout(15000)]) });
  const dados = await r.json();
  if (r.status !== 200) throw new Error(`Pré-condição HTTP ${r.status} em rota conhecida.`);
  return { r, dados };
}

async function snapshot(rotulo) {
  const { dados } = await requisitar("/api/admin/desempenho", { privado: true });
  if (!dados.processo?.cpuMicros || !dados.leiturasPublicas) throw new Error("Métricas sem contrato esperado.");
  relatorio.snapshots.push({ rotulo, ...dados });
  return dados;
}

function diferenca(a, b) {
  if (a.processo.iniciadoEm !== b.processo.iniciadoEm) return { reinicioDetectado: true };
  const segundos = (b.processo.uptimeMs - a.processo.uptimeMs) / 1000;
  const cpuMicros = b.processo.cpuMicros.user + b.processo.cpuMicros.system - a.processo.cpuMicros.user - a.processo.cpuMicros.system;
  const delta = (nome) => a.container.cpu?.[nome] == null || b.container.cpu?.[nome] == null ? null : b.container.cpu[nome] - a.container.cpu[nome];
  const periodos = delta("periodos"), limitados = delta("periodosLimitados");
  const limite = b.container.cpu?.limiteCPUs;
  const cache = Object.fromEntries(["hits", "compartilhadas", "consultas", "falhas", "sobrecarga", "somaConsultasMs"].map((n) => [n, b.leiturasPublicas[n] - a.leiturasPublicas[n]]));
  return { segundos, processoCPUMicros: cpuMicros, processoCPUsMedias: cpuMicros / 1e6 / segundos,
    percentualQuotaProcesso: limite > 0 ? cpuMicros / 1e6 / segundos / limite * 100 : null,
    containerUsoMicros: delta("usoMicros"), periodos, periodosLimitados: limitados,
    percentualPeriodosLimitados: periodos > 0 && limitados !== null ? limitados / periodos * 100 : null,
    tempoLimitadoMicros: delta("tempoLimitadoMicros"), tempoLimitadoLocalMicros: delta("tempoLimitadoLocalMicros"),
    memoriaAtualBytes: b.container.memoria?.atualBytes ?? null, memoriaLimiteBytes: b.container.memoria?.limiteBytes ?? null,
    processoRSSBytes: b.processo.memoria.rss, cache };
}

try {
  // Valores existentes ficam apenas na memória desta execução; não aparecem no relatório.
  const colecao = JSON.parse(await readFile(new URL("../backend/EloSocial.colecao-postman.json", import.meta.url), "utf8"));
  const variaveis = Object.fromEntries(colecao.variable.map((v) => [v.key, v.value]));
  const { r } = await requisitar("/api/auth/login", { method: "POST", body: { email: variaveis.adminEmail, senha: variaveis.senha } });
  cookie = r.headers.getSetCookie().map((s) => s.split(";")[0]).join("; ");
  if (!cookie) throw new Error("Login não forneceu sessão.");
  const { dados: catalogo } = await requisitar("/api/ongs?limite=100");
  const perfilId = catalogo.ongs?.[0]?.id;
  if (!Number.isSafeInteger(perfilId)) throw new Error("Catálogo sem perfil público.");
  for (let i = 0; i < 8; i++) await requisitar(i % 2 ? `/api/ongs/${perfilId}` : "/api/ongs?limite=100");
  const antes = await snapshot("baseline-inicio");
  await aguardar(10000, undefined, { signal: controlador.signal });
  const depois = await snapshot("baseline-fim");
  relatorio.baseline = diferenca(antes, depois);
  const estado = { chamadas: 0, limiteChamadas: 5000 };
  for (const concorrencia of [10, 50, 100]) {
    const a = await snapshot(`carga-${concorrencia}-inicio`);
    const carga = await medirEtapa({ origem, perfilId, concorrencia, duracaoMs: 20000, estado, signal: controlador.signal });
    const b = await snapshot(`carga-${concorrencia}-fim`);
    const etapa = { carga, delta: diferenca(a, b) };
    relatorio.etapas.push(etapa);
    console.log(JSON.stringify({ clientes: concorrencia, resumo: carga.resumo, cache: carga.cache, tempos: carga.tempos, delta: etapa.delta }));
    relatorio.encerramento = carga.encerramento;
    if (!carga.criteriosAtendidos || etapa.delta.reinicioDetectado) break;
    await aguardar(2000, undefined, { signal: controlador.signal });
  }
} catch (e) {
  relatorio.encerramento = "pre-condicao-ou-diagnostico-interrompido";
  relatorio.erro = e.name === "Error" ? e.message : "Falha de transporte ou interrupção.";
  process.exitCode = 1;
} finally {
  clearTimeout(prazo);
  // A saída usa sinal próprio para não deixar esta sessão aberta após cancelar a carga.
  if (cookie) {
    try {
      const r = await fetch(origem + "/api/auth/logout", { method: "POST", headers: { Origin: origem, Cookie: cookie, "Content-Type": "application/json" }, body: "{}", signal: AbortSignal.timeout(10000) });
      await r.arrayBuffer(); relatorio.logoutStatus = r.status;
    } catch { relatorio.logoutStatus = "indisponivel"; }
  }
  cookie = ""; controlador.abort();
  process.removeListener("SIGINT", interromper); process.removeListener("SIGTERM", interromper);
  relatorio.concluidoEm = new Date().toISOString();
  const destino = new URL(`../docs/diagnosticos/capacidade-${inicio.replace(/[:.]/g, "-")}.json`, import.meta.url);
  await mkdir(new URL(".", destino), { recursive: true }); await writeFile(destino, JSON.stringify(relatorio, null, 2) + "\n");
  console.log(`Diagnóstico agregado salvo em ${destino.pathname}`);
}
