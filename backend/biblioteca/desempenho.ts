import { readFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import { cachePublico } from "./cache-publico";

type ArquivosV2 = { cpuMax?: string | null; cpuStat?: string | null; cpuLocal?: string | null;
  memoriaAtual?: string | null; memoriaMaxima?: string | null; memoriaEventos?: string | null };
const numero = (texto?: string | null) => {
  if (!texto || !/^\d+$/.test(texto.trim())) return null;
  const valor = Number(texto.trim());
  return Number.isSafeInteger(valor) && valor >= 0 ? valor : null;
};
function contadores(texto?: string | null): Record<string, number | null> {
  return Object.fromEntries((texto || "").trim().split("\n").map((linha) => {
    const [nome, valor] = linha.trim().split(/\s+/);
    return [nome, numero(valor)];
  }));
}

export function interpretarCgroupV2(arquivos: ArquivosV2) {
  const [quota, periodo] = (arquivos.cpuMax || "").trim().split(/\s+/).map(numero);
  const cpu = contadores(arquivos.cpuStat), local = contadores(arquivos.cpuLocal), memoria = contadores(arquivos.memoriaEventos);
  return {
    versao: "v2" as const,
    cpu: { limiteCPUs: quota !== null && periodo !== null && periodo > 0 ? quota / periodo : null,
      quotaMicros: quota ?? null, periodoMicros: periodo ?? null, usoMicros: cpu.usage_usec ?? null,
      periodos: cpu.nr_periods ?? null, periodosLimitados: cpu.nr_throttled ?? null,
      tempoLimitadoMicros: cpu.throttled_usec ?? null, tempoLimitadoLocalMicros: local.throttled_usec ?? null },
    memoria: { atualBytes: numero(arquivos.memoriaAtual), limiteBytes: numero(arquivos.memoriaMaxima),
      oom: memoria.oom ?? null, oomKills: memoria.oom_kill ?? null },
  };
}

async function lerArquivo(caminho: string) {
  try { return await readFile(caminho, "utf8"); }
  catch { return null; /* Arquivo/controle pode não existir ou não ser visível neste ambiente. */ }
}

async function coletarContainer(ler: (caminho: string) => Promise<string | null>) {
  const [cpuMax, cpuStat, cpuLocal, memoriaAtual, memoriaMaxima, memoriaEventos] = await Promise.all([
    "cpu.max", "cpu.stat", "cpu.stat.local", "memory.current", "memory.max", "memory.events",
  ].map((nome) => ler(`/sys/fs/cgroup/${nome}`)));
  if (cpuMax !== null || cpuStat !== null) return interpretarCgroupV2({ cpuMax, cpuStat, cpuLocal, memoriaAtual, memoriaMaxima, memoriaEventos });
  const [quota, periodo, stat, usoNanos, atualBytes, limiteBytes] = await Promise.all([
    "cpu/cpu.cfs_quota_us", "cpu/cpu.cfs_period_us", "cpu/cpu.stat", "cpuacct/cpuacct.usage",
    "memory/memory.usage_in_bytes", "memory/memory.limit_in_bytes",
  ].map((nome) => ler(`/sys/fs/cgroup/${nome}`)));
  if (quota === null && stat === null) return { versao: "indisponivel" as const, cpu: null, memoria: null };
  const adaptado = interpretarCgroupV2({ cpuMax: `${quota?.trim() || "max"} ${periodo?.trim() || ""}`, cpuStat: stat,
    memoriaAtual: atualBytes, memoriaMaxima: limiteBytes });
  const valores = contadores(stat);
  return { ...adaptado, versao: "v1" as const, cpu: { ...adaptado.cpu,
    usoMicros: numero(usoNanos) === null ? null : numero(usoNanos)! / 1000,
    tempoLimitadoMicros: valores.throttled_time == null ? null : valores.throttled_time / 1000 } };
}

/** Somente números agregados; sem ambiente, chaves do cache, usuários ou configuração privada. */
export async function coletarDesempenho(ler = lerArquivo) {
  const container = await coletarContainer(ler);
  const loop = performance.eventLoopUtilization();
  return {
    coletadoEm: new Date().toISOString(),
    processo: { iniciadoEm: new Date(performance.timeOrigin).toISOString(), uptimeMs: Math.round(process.uptime() * 1000),
      cpuMicros: process.cpuUsage(), memoria: process.memoryUsage(),
      eventLoop: { inativoMs: loop.idle, ativoMs: loop.active, utilizacao: loop.utilization } },
    container, leiturasPublicas: cachePublico.estatisticas(),
  };
}
