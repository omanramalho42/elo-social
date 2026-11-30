import assert from "node:assert/strict";
import { test } from "node:test";
import { CachePublico, LimiteLeiturasPublicas } from "../biblioteca/cache-publico";

const configurar = (extras = {}) => new CachePublico({ ttlMs: 5000, maxEntradas: 128, maxBytes: 8 * 1024 ** 2, maxPendentes: 32, ...extras });

test("50 leitores da mesma chave compartilham uma busca; resposta imutável é reutilizada", async () => {
  const cache = configurar();
  let chamadas = 0;
  let resolver!: (valor: string) => void;
  const busca = new Promise<string>((r) => { resolver = r; });
  const leitores = Array.from({ length: 50 }, () => cache.obter("catalogo", () => { chamadas++; return busca; }));
  resolver('{"publico":true}');
  const respostas = await Promise.all(leitores);
  assert.equal(chamadas, 1);
  assert.equal(respostas.filter((r) => r.estado === "MISS").length, 1);
  assert.equal(respostas.filter((r) => r.estado === "COALESCED").length, 49);
  assert.equal((await cache.obter("catalogo", async () => "indevido")).corpo, '{"publico":true}');
  assert.equal((await cache.obter("catalogo", async () => "indevido")).estado, "HIT");
});

test("TTL conta da conclusão e não se renova ao ler; erro após expiração não serve dado antigo", async () => {
  let agora = 0;
  const cache = configurar({ ttlMs: 5, agora: () => agora });
  await cache.obter("a", async () => { agora = 10; return "antigo"; });
  agora = 14;
  assert.equal((await cache.obter("a", async () => "incorreto")).estado, "HIT");
  agora = 15;
  await assert.rejects(cache.obter("a", async () => { throw new Error("indisponível"); }));
  assert.equal((await cache.obter("a", async () => "novo")).corpo, "novo");
});

test("falha compartilhada libera pendência e permite nova busca", async () => {
  const cache = configurar({ maxPendentes: 1 });
  let chamadas = 0;
  const leitores = Array.from({ length: 10 }, () => cache.obter("a", async () => { chamadas++; throw new Error("simulada"); }));
  const resultados = await Promise.allSettled(leitores);
  assert.equal(chamadas, 1);
  assert.ok(resultados.every((r) => r.status === "rejected"));
  assert.equal((await cache.obter("a", async () => "recuperado")).corpo, "recuperado");
});

test("chaves diferentes ficam separadas e o limite de entradas descarta a menos usada", async () => {
  const cache = configurar({ maxEntradas: 2 });
  await cache.obter("a", async () => "A");
  await cache.obter("b", async () => "B");
  assert.equal((await cache.obter("a", async () => "errado")).corpo, "A");
  await cache.obter("c", async () => "C");
  assert.equal((await cache.obter("b", async () => "novo B")).estado, "MISS");
});

test("orçamento usa bytes UTF-8; objetos maiores que o limite não ficam retidos", async () => {
  const cache = configurar({ maxBytes: 4 });
  await cache.obter("a", async () => '"á"');
  await cache.obter("b", async () => '"b"');
  assert.equal((await cache.obter("a", async () => '"á"')).estado, "MISS");
  for (let i = 0; i < 2; i++) assert.equal((await cache.obter("grande", async () => "12345")).estado, "MISS");
});

test("limite de consultas distintas não bloqueia quem compartilha a consulta existente", async () => {
  const cache = configurar({ maxPendentes: 1 });
  let resolver!: (valor: string) => void;
  const a = cache.obter("a", () => new Promise<string>((r) => { resolver = r; }));
  const outraA = cache.obter("a", async () => "errado");
  await assert.rejects(cache.obter("b", async () => "B"), LimiteLeiturasPublicas);
  resolver("A");
  assert.equal((await a).corpo, "A");
  assert.equal((await outraA).estado, "COALESCED");
  assert.equal((await cache.obter("b", async () => "B")).corpo, "B");
});

test("invalidação não deixa busca antiga repovoar cache ou apagar a nova pendência", async () => {
  const cache = configurar();
  let resolverAntiga!: (valor: string) => void;
  let resolverNova!: (valor: string) => void;
  const antiga = cache.obter("a", () => new Promise<string>((r) => { resolverAntiga = r; }));
  await Promise.resolve();
  cache.invalidar();
  const nova = cache.obter("a", () => new Promise<string>((r) => { resolverNova = r; }));
  await Promise.resolve();
  resolverAntiga("antiga");
  await antiga;
  const outraNova = cache.obter("a", async () => "não deve executar");
  resolverNova("nova");
  assert.equal((await nova).corpo, "nova");
  assert.equal((await outraNova).corpo, "nova");
  assert.equal((await cache.obter("a", async () => "errado")).corpo, "nova");
});

test("invalidar não ignora consultas antigas ainda em andamento ao impor limite", async () => {
  const cache = configurar({ maxPendentes: 1 });
  let resolver!: (valor: string) => void;
  const antiga = cache.obter("a", () => new Promise<string>((r) => { resolver = r; }));
  await Promise.resolve();
  cache.invalidar();
  await assert.rejects(cache.obter("b", async () => "B"), LimiteLeiturasPublicas);
  resolver("antiga"); await antiga;
  assert.equal((await cache.obter("b", async () => "B")).corpo, "B");
});

test("configuração inválida não cria cache sem limites", () => {
  for (const parametro of ["ttlMs", "maxEntradas", "maxBytes", "maxPendentes"]) {
    for (const valor of [0, -1, Infinity, NaN]) assert.throws(() => configurar({ [parametro]: valor }));
  }
});

test("estatísticas são agregadas, preservadas na invalidação e não expõem chaves", async () => {
  const cache = configurar();
  await cache.obter("nao-publicar-chave", async () => "{}");
  await cache.obter("nao-publicar-chave", async () => "errado");
  assert.equal(cache.estatisticas().consultas, 1);
  assert.equal(cache.estatisticas().hits, 1);
  assert.equal(cache.estatisticas().consultasAtivas, 0);
  assert.ok(!JSON.stringify(cache.estatisticas()).includes("nao-publicar-chave"));
  cache.invalidar();
  assert.equal(cache.estatisticas().entradas, 0);
  assert.equal(cache.estatisticas().conteudoUTF8Bytes, 0);
  assert.equal(cache.estatisticas().hits, 1);
});
