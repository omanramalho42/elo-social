import assert from "node:assert/strict";
import { test } from "node:test";
import { coletarDesempenho, interpretarCgroupV2 } from "../biblioteca/desempenho";

test("cgroup v2 conserva unidades e distingue ausência de zero", () => {
  const r = interpretarCgroupV2({ cpuMax: "15000 100000", cpuStat: "usage_usec 1234\nnr_periods 100\nnr_throttled 90\nthrottled_usec 4567\n",
    memoriaAtual: "104857600", memoriaMaxima: "536870912", memoriaEventos: "oom 0\noom_kill 0\n" });
  assert.equal(r.cpu.limiteCPUs, 0.15);
  assert.equal(r.cpu.usoMicros, 1234);
  assert.equal(r.cpu.periodosLimitados, 90);
  assert.equal(r.cpu.tempoLimitadoMicros, 4567);
  assert.equal(r.memoria.atualBytes, 104857600);
  assert.equal(r.memoria.limiteBytes, 536870912);
  assert.equal(r.memoria.oomKills, 0);
  assert.equal(r.cpu.tempoLimitadoLocalMicros, null);
});

test("quota ilimitada e contador ausente não viram capacidade zero", () => {
  const r = interpretarCgroupV2({ cpuMax: "max 100000", cpuStat: "usage_usec 12", memoriaMaxima: "max" });
  assert.equal(r.cpu.limiteCPUs, null);
  assert.equal(r.cpu.periodosLimitados, null);
  assert.equal(r.memoria.limiteBytes, null);
});

test("valores inválidos não produzem NaN ou contadores negativos", () => {
  const r = interpretarCgroupV2({ cpuMax: "-5 0", cpuStat: "usage_usec NaN\nnr_periods -1\nnr_throttled Infinity\n", memoriaAtual: "segredo-nunca-publicar" });
  assert.equal(r.cpu.limiteCPUs, null);
  assert.equal(r.cpu.usoMicros, null);
  assert.equal(r.memoria.atualBytes, null);
  assert.ok(!JSON.stringify(r).includes("segredo-nunca-publicar"));
});

test("coleta sem cgroup retorna processo e agregados, sem ambiente ou chaves de consulta", async () => {
  const r = await coletarDesempenho(async () => null);
  assert.equal(r.container.versao, "indisponivel");
  assert.ok(r.processo.memoria.rss > 0);
  assert.ok(r.processo.cpuMicros.user >= 0);
  assert.ok(r.processo.eventLoop.ativoMs >= 0);
  const texto = JSON.stringify(r);
  for (const campo of ["SUPABASE_SERVICE_ROLE_KEY", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "owner_id", "senha", "cookie", "hostname"]) assert.ok(!texto.includes(campo));
});

test("coletor lê somente arquivos fixos e interpreta o cgroup disponível", async () => {
  const lidos: string[] = [];
  const r = await coletarDesempenho(async (caminho) => {
    lidos.push(caminho);
    if (caminho.endsWith("/cpu.max")) return "15000 100000";
    if (caminho.endsWith("/cpu.stat")) return "usage_usec 12\nnr_periods 10\nnr_throttled 8\nthrottled_usec 100";
    return null;
  });
  assert.equal(r.container.versao, "v2");
  assert.equal(r.container.cpu?.periodosLimitados, 8);
  assert.ok(lidos.every((p) => p.startsWith("/sys/fs/cgroup/") && !p.includes("..")));
});

test("fallback cgroup v1 converte nanossegundos para microssegundos", async () => {
  const arquivos: Record<string, string> = { "/sys/fs/cgroup/cpu/cpu.cfs_quota_us": "15000", "/sys/fs/cgroup/cpu/cpu.cfs_period_us": "100000",
    "/sys/fs/cgroup/cpu/cpu.stat": "nr_periods 100\nnr_throttled 80\nthrottled_time 3000000000",
    "/sys/fs/cgroup/cpuacct/cpuacct.usage": "2000000000", "/sys/fs/cgroup/memory/memory.usage_in_bytes": "100000000",
    "/sys/fs/cgroup/memory/memory.limit_in_bytes": "536870912" };
  const r = await coletarDesempenho(async (caminho) => arquivos[caminho] ?? null);
  assert.equal(r.container.versao, "v1");
  assert.equal(r.container.cpu?.limiteCPUs, 0.15);
  assert.equal(r.container.cpu?.usoMicros, 2000000);
  assert.equal(r.container.cpu?.tempoLimitadoMicros, 3000000);
});
