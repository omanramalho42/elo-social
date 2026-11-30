import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { consultar, medirEtapa, respostaValida } from "../apoio/carga-publicada.mjs";

async function comServidor(responder, executar) {
  const servidor = createServer(responder);
  await new Promise((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  try { await executar(`http://127.0.0.1:${servidor.address().port}`); }
  finally { servidor.closeAllConnections(); await new Promise((resolve) => servidor.close(resolve)); }
}
const catalogo = { total: 1, pagina: 1, ongs: [{ id: 7, nome: "Sintética" }] };
const perfil = { id: 7, nome: "Sintética", projetos: [] };

test("200 com conteúdo inválido não é sucesso; perfil precisa ser o solicitado", () => {
  assert.equal(respostaValida("catalogo", catalogo), true);
  for (const dados of [null, {}, { ...catalogo, total: 0 }, { ...catalogo, ongs: [null] }])
    assert.equal(respostaValida("catalogo", dados), false);
  assert.equal(respostaValida("perfil", perfil, 7), true);
  assert.equal(respostaValida("perfil", perfil, 8), false);
  assert.equal(respostaValida("saude", { situacao: "indisponivel" }), false);
});

test("separa HTTP, JSON inválido, contrato e timeout sem guardar corpo", async () => {
  await comServidor((req, res) => {
    if (req.url === "/timeout") return;
    if (req.url === "/erro") res.statusCode = 503;
    res.end(req.url === "/json" ? "<html>falha</html>" : "{}");
  }, async (origem) => {
    for (const [caminho, causa] of [["/erro", "http"], ["/json", "json"], ["/contrato", "contrato"], ["/timeout", "timeout"]]) {
      const r = await consultar(origem, caminho, "catalogo", 7, 100);
      assert.equal(r.causa, causa);
      assert.equal(r.amostra.sucesso, false);
      assert.equal("corpo" in r, false);
    }
  });
});

test("primeiro erro impede novas chamadas e drena as que estavam em voo", async () => {
  let recebidas = 0;
  let ativas = 0;
  await comServidor((_req, res) => {
    recebidas++; ativas++;
    setTimeout(() => { ativas--; res.writeHead(500); res.end("{}"); }, 30);
  }, async (origem) => {
    const r = await medirEtapa({ origem, perfilId: 7, concorrencia: 3, duracaoMs: 2000,
      pausaMs: 0, memoriaMinima: 0, estado: { chamadas: 0, limiteChamadas: 100 } });
    assert.equal(r.encerramento, "primeiro-erro");
    assert.equal(r.criteriosAtendidos, false);
    assert.equal(recebidas, 3);
    assert.equal(r.resumo.erros, 3);
    assert.equal(r.statusHttp[500], 3);
    assert.equal(ativas, 0);
  });
});

test("limite global de chamadas não é ultrapassado com clientes concorrentes", async () => {
  await comServidor((req, res) => res.end(JSON.stringify(req.url.includes("?") ? catalogo : perfil)), async (origem) => {
    const estado = { chamadas: 0, limiteChamadas: 13 };
    const r = await medirEtapa({ origem, perfilId: 7, concorrencia: 5, duracaoMs: 1000,
      pausaMs: 0, memoriaMinima: 0, estado });
    assert.equal(estado.chamadas, 13);
    assert.equal(r.resumo.total, 13);
    assert.equal(r.resumo.erros, 0);
    assert.equal(r.encerramento, "limite-de-chamadas");
    assert.equal(r.criteriosAtendidos, false);
    assert.ok(r.picoRequisicoesEmVoo <= 5);
  });
});

test("sinal interrompido não inicia carga nem apresenta ausência de amostras como aprovação", async () => {
  const r = await medirEtapa({ origem: "http://127.0.0.1:1", perfilId: 7, concorrencia: 10,
    estado: { chamadas: 0, limiteChamadas: 100 }, signal: AbortSignal.abort() });
  assert.equal(r.resumo.total, 0);
  assert.equal(r.resumo.p95Ms, null);
  assert.equal(r.encerramento, "interrupcao");
  assert.equal(r.criteriosAtendidos, false);
});

test("P95 alto encerra etapa sem inventar falha HTTP", async () => {
  await comServidor((req, res) => setTimeout(() => res.end(JSON.stringify(req.url.includes("?") ? catalogo : perfil)), 10), async (origem) => {
    const r = await medirEtapa({ origem, perfilId: 7, concorrencia: 2, duracaoMs: 1000,
      pausaMs: 0, p95MaxMs: 1, memoriaMinima: 0, estado: { chamadas: 0, limiteChamadas: 10000 } });
    assert.equal(r.resumo.erros, 0);
    assert.equal(r.encerramento, "latencia-acima-do-criterio");
    assert.equal(r.criteriosAtendidos, false);
    assert.ok(r.resumo.total >= 20);
  });
});

test("timeout durante leitura do corpo continua classificado como timeout", async () => {
  await comServidor((_req, res) => { res.writeHead(200); res.write('{"total":'); }, async (origem) => {
    const r = await consultar(origem, "/", "catalogo", 7, 100);
    assert.equal(r.status, 200);
    assert.equal(r.causa, "timeout");
    assert.equal(r.amostra.sucesso, false);
  });
});

test("interrupção durante requisições em voo é registrada, sem novas chamadas", async () => {
  let recebidas = 0;
  const sinal = new AbortController();
  await comServidor(() => { recebidas++; sinal.abort(); }, async (origem) => {
    const r = await medirEtapa({ origem, perfilId: 7, concorrencia: 1, duracaoMs: 1000,
      memoriaMinima: 0, signal: sinal.signal, estado: { chamadas: 0, limiteChamadas: 100 } });
    assert.equal(recebidas, 1);
    assert.equal(r.encerramento, "interrupcao");
    assert.equal(r.causas.interrupcao, 1);
    assert.equal(r.resumo.total, 1);
    assert.equal(r.criteriosAtendidos, false);
  });
});

test("poucas amostras sem erro não aprovam uma etapa", async () => {
  await comServidor((req, res) => res.end(JSON.stringify(req.url.includes("?") ? catalogo : perfil)), async (origem) => {
    const r = await medirEtapa({ origem, perfilId: 7, concorrencia: 1, duracaoMs: 30,
      pausaMs: 50, memoriaMinima: 0, estado: { chamadas: 0, limiteChamadas: 100 } });
    assert.equal(r.resumo.erros, 0);
    assert.equal(r.encerramento, "amostragem-insuficiente");
    assert.equal(r.criteriosAtendidos, false);
  });
});

test("observabilidade guarda apenas marcadores conhecidos e duração numérica do helper", async () => {
  await comServidor((_req, res) => {
    res.setHeader("X-EloSocial-Cache", "HIT");
    res.setHeader("Server-Timing", "proxy;dur=12, app;dur=0.42");
    res.end(JSON.stringify(catalogo));
  }, async (origem) => {
    const r = await consultar(origem, "/", "catalogo", 7, 1000);
    assert.equal(r.cache, "HIT"); assert.equal(r.tempoAplicacaoMs, 0.42); assert.equal(r.causa, null);
  });
  await comServidor((_req, res) => {
    res.setHeader("X-EloSocial-Cache", "valor-arbitrario");
    res.setHeader("Server-Timing", "app;dur=valor-invalido");
    res.end(JSON.stringify(catalogo));
  }, async (origem) => {
    const r = await consultar(origem, "/", "catalogo", 7, 1000);
    assert.equal(r.cache, "ausente"); assert.equal(r.tempoAplicacaoMs, null);
  });
});
