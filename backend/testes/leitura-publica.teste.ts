import assert from "node:assert/strict";
import { test } from "node:test";
import { cachePublico, invalidarLeiturasPublicas } from "../biblioteca/cache-publico";
import { responderLeituraPublica } from "../biblioteca/leitura-publica";

test("respostas do cache são independentes e nunca recebem cache HTTP ou cookies", async () => {
  invalidarLeiturasPublicas();
  const primeira = await responderLeituraPublica("ensaio", async () => ({ nome: "Público" }));
  const segunda = await responderLeituraPublica("ensaio", async () => ({ nome: "Incorreto" }));
  assert.notEqual(primeira, segunda);
  for (const r of [primeira, segunda]) {
    assert.equal(r.headers.get("cache-control"), "no-store");
    assert.equal(r.headers.get("set-cookie"), null);
    assert.match(r.headers.get("server-timing") || "", /^app;dur=\d+\.\d{2}$/);
    assert.deepEqual(await r.json(), { nome: "Público" });
  }
  assert.equal(primeira.headers.get("x-elosocial-cache"), "MISS");
  assert.equal(segunda.headers.get("x-elosocial-cache"), "HIT");
});

test("excesso de consultas diferentes retorna 503 com prazo para nova tentativa", async () => {
  invalidarLeiturasPublicas();
  let resolver!: (valor: string) => void;
  const trava = new Promise<string>((r) => { resolver = r; });
  const pendentes = Array.from({ length: 32 }, (_, i) => cachePublico.obter(`pendente:${i}`, () => trava));
  try {
    const r = await responderLeituraPublica("outra-chave", async () => ({ privado: "não pode ser servido" }));
    assert.equal(r.status, 503);
    assert.equal(r.headers.get("retry-after"), "1");
    assert.equal(r.headers.get("cache-control"), "no-store");
    assert.deepEqual(await r.json(), { erro: "O catálogo está ocupado. Tente novamente em instantes." });
  } finally {
    resolver("{}"); await Promise.all(pendentes); invalidarLeiturasPublicas();
  }
});

test("JSON que não pode ser serializado não contamina o cache", async () => {
  invalidarLeiturasPublicas();
  await assert.rejects(responderLeituraPublica("sem-json", async () => undefined));
  assert.deepEqual(await (await responderLeituraPublica("sem-json", async () => ({ ok: true }))).json(), { ok: true });
});
