// Comparação isolada: Next compilado e PostgREST sintético, sempre em loopback.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createServer as criarReserva } from "node:net";
import { spawn } from "node:child_process";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { setTimeout as aguardar } from "node:timers/promises";
import { resumirAmostras } from "./apoio/metricas-carga.mjs";

const rotulo = process.argv[2];
if (process.argv.length !== 3 || !["antes", "depois", "instrumentado"].includes(rotulo)) {
  console.error("Use: node rotinas/comparar-leituras-publicas.mjs antes|depois|instrumentado. Não aceita alvos externos.");
  process.exit(1);
}
let api;
let consultasBanco = 0;
let chamadasComSessao = 0;
let verificandoInvalidacao = false;
let versao = 1;
let ativa = true;
let papel = "ong";
const usuario = { id: "11111111-1111-4111-8111-111111111111", aud: "authenticated", role: "authenticated",
  email: "ensaio@example.invalid", email_confirmed_at: new Date().toISOString(), app_metadata: {}, user_metadata: {} };
const controlador = new AbortController();
const interromper = () => controlador.abort();
const limite = setTimeout(interromper, 60000);
process.once("SIGINT", interromper);
process.once("SIGTERM", interromper);
const ongs = Array.from({ length: 100 }, (_, i) => ({ id: i + 1, nome: `Instituição sintética ${i + 1}`,
  bairro: "Bairro de ensaio", area: "Educação", descricao: "Dados sintéticos de teste, sem relação com pessoas ou instituições reais.",
  endereco: "Endereço sintético", contato: "ensaio@example.invalid", cnpj: "00000000000000", site: null,
  lat: -3.75, lon: -38.55, verificacao: "demonstrativo", projetos: [{ count: 1 }] }));
const simulador = createServer(async (req, res) => {
  consultasBanco++;
  if (!verificandoInvalidacao && (req.headers.authorization !== "Bearer carga-local-anon-sem-credencial" || req.headers.cookie)) chamadasComSessao++;
  await aguardar(25);
  const url = new URL(req.url, "http://127.0.0.1");
  const json = (dados, status = 200) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(dados)); };
  const lista = (dados) => json(req.headers.accept?.includes("vnd.pgrst.object") ? dados[0] : dados);
  if (verificandoInvalidacao) {
    if (url.pathname === "/auth/v1/user") return json(usuario);
    if (url.pathname.startsWith("/auth/v1/admin/users/")) return json({ message: "Falha sintética ao remover conta." }, 503);
    if (url.pathname === "/rest/v1/perfis") return lista([{ papel }]);
    if (url.pathname === "/rest/v1/ongs" && req.method === "GET" && url.searchParams.has("owner_id"))
      return lista([{ id: 1, status: "aprovada", owner_id: usuario.id }]);
    if (["/rest/v1/ongs", "/rest/v1/projetos"].includes(url.pathname) && ["POST", "PATCH", "DELETE"].includes(req.method)) {
      // Escritas são somente no simulador, sem RLS real ou serviços externos.
      for await (const _parte of req) { /* Drenar o corpo sintético. */ }
      versao++;
      if (url.pathname.endsWith("/ongs") && req.method === "DELETE") ativa = false;
      return lista([{ id: 1, owner_id: usuario.id, status: "aprovada", nome: `Alterado ${versao}`, descricao: "Somente ensaio." }]);
    }
  }
  if (url.pathname !== "/rest/v1/ongs") { res.writeHead(404); res.end(); return; }
  if (req.method === "HEAD") { res.writeHead(200); res.end(); return; }
  const unica = url.searchParams.has("id");
  const perfil = { ...ongs[0], nome: verificandoInvalidacao ? `Versão sintética ${versao}` : ongs[0].nome,
    projetos: [{ id: 1, nome: "Projeto sintético", descricao: "Somente ensaio." }] };
  res.writeHead(200, { "Content-Type": "application/json", "Content-Range": unica ? "0-0/1" : "0-99/100" });
  res.end(JSON.stringify(unica ? req.headers.accept?.includes("vnd.pgrst.object") ? ativa ? perfil : null : ativa ? [perfil] : []
    : verificandoInvalidacao ? ativa ? [perfil, ...ongs.slice(1)] : ongs.slice(1) : ongs));
});

async function chamada(origem, caminho, comCabecalhos = false) {
  const inicio = performance.now();
  const r = await fetch(origem + caminho, { redirect: "error",
    headers: comCabecalhos ? { Cookie: "ensaio=nao-compartilhar", Authorization: "Bearer nao-deve-ser-repassado" } : {},
    signal: AbortSignal.any([controlador.signal, AbortSignal.timeout(10000)]) });
  const dados = await r.json();
  const sucesso = r.status === 200 && (caminho.includes("?") ? dados.ongs?.length === 100 : dados.id === 1);
  assert.equal(r.headers.get("set-cookie"), null);
  return { ms: performance.now() - inicio, sucesso, status: r.status, cache: r.headers.get("x-elosocial-cache") || "ausente" };
}

try {
  await readFile(new URL("../backend/.next/BUILD_ID", import.meta.url));
  await new Promise((resolve) => simulador.listen(0, "127.0.0.1", resolve));
  const reserva = criarReserva();
  await new Promise((resolve) => reserva.listen(0, "127.0.0.1", resolve));
  const porta = reserva.address().port;
  await new Promise((resolve) => reserva.close(resolve));
  const origem = `http://127.0.0.1:${porta}`;
  api = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(porta)], {
    cwd: fileURLToPath(new URL("../backend/", import.meta.url)), windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1",
      NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${simulador.address().port}`,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "carga-local-anon-sem-credencial", SUPABASE_SERVICE_ROLE_KEY: "carga-local-role-sem-credencial",
      SITE_URL: origem, FRONTEND_URL: origem },
  });
  let falhaAoIniciar = false;
  api.once("error", () => { falhaAoIniciar = true; });
  api.stdout.resume(); api.stderr.resume();
  let pronto = false;
  for (let i = 0; i < 50 && !controlador.signal.aborted; i++) {
    if (falhaAoIniciar || api.exitCode !== null) break;
    try {
      const r = await fetch(origem + "/api/saude", { signal: AbortSignal.any([controlador.signal, AbortSignal.timeout(1000)]) });
      if ((await r.json()).situacao === "ok" && r.status === 200) { pronto = true; break; }
    } catch { /* Processo ainda inicializando; não faz parte da medição. */ }
    await aguardar(100, undefined, { signal: controlador.signal });
  }
  assert.ok(pronto, "API isolada não iniciou.");
  const grupos = [];
  for (const caminho of ["/api/ongs?limite=100", "/api/ongs/1"]) {
    for (const rodada of [1, 2]) {
      const antes = consultasBanco;
      const inicio = performance.now();
      const amostras = await Promise.all(Array.from({ length: 50 }, (_, i) => chamada(origem, caminho, i % 2 === 0)));
      const duracaoMs = performance.now() - inicio;
      const resumo = resumirAmostras(amostras, duracaoMs);
      const grupo = { caminho, rodada, concorrencia: 50, duracaoMs: Math.round(duracaoMs), resumo,
        consultasBanco: consultasBanco - antes,
        cache: amostras.reduce((ac, a) => { ac[a.cache] = (ac[a.cache] || 0) + 1; return ac; }, {}) };
      grupos.push(grupo);
      assert.equal(resumo.erros, 0, "Contrato/status falhou durante comparação.");
      console.log(JSON.stringify(grupo));
      await aguardar(200, undefined, { signal: controlador.signal });
    }
  }
  const protegidas = [];
  for (const caminho of ["/api/auth/me", "/api/painel", "/api/admin/ongs", ...(rotulo === "instrumentado" ? ["/api/admin/desempenho"] : [])]) {
    const r = await fetch(origem + caminho, { signal: AbortSignal.any([controlador.signal, AbortSignal.timeout(2000)]) });
    await r.arrayBuffer();
    assert.equal(r.status, 401);
    protegidas.push({ caminho, status: r.status });
  }
  assert.equal(chamadasComSessao, 0, "Credenciais do visitante chegaram ao banco simulado.");
  const invalidacoes = [];
  const verificacoesAutorizacao = [];
  if (rotulo !== "antes") {
    verificandoInvalidacao = true;
    // Sessão sintética aceita apenas pelo simulador em loopback; nunca sai da máquina.
    const codificar = (dado) => Buffer.from(JSON.stringify(dado)).toString("base64url");
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const sessao = { access_token: `${codificar({ alg: "HS256", typ: "JWT" })}.${codificar({ sub: usuario.id, exp, role: "authenticated" })}.assinatura-sintetica`,
      refresh_token: "renovacao-sintetica", expires_at: exp, expires_in: 3600, token_type: "bearer", user: usuario };
    const cookie = `sb-127-auth-token=base64-${codificar(sessao)}`;
    const restrita = await fetch(origem + "/api/admin/ongs", { headers: { Cookie: cookie } });
    await restrita.arrayBuffer();
    assert.equal(restrita.status, 403);
    verificacoesAutorizacao.push({ caso: "Gestor não acessa lista administrativa", status: 403 });
    if (rotulo === "instrumentado") {
      const metricasGestor = await fetch(origem + "/api/admin/desempenho", { headers: { Cookie: cookie } });
      await metricasGestor.arrayBuffer(); assert.equal(metricasGestor.status, 403);
      papel = "admin";
      const metricasAdmin = await fetch(origem + "/api/admin/desempenho", { headers: { Cookie: cookie } });
      const snapshot = await metricasAdmin.json();
      assert.equal(metricasAdmin.status, 200); assert.ok(snapshot.processo.cpuMicros.user >= 0);
      assert.equal(metricasAdmin.headers.get("cache-control"), "no-store");
      assert.equal(metricasAdmin.headers.get("x-elosocial-cache"), null);
      verificacoesAutorizacao.push({ caso: "Métricas restritas à administração e sem cache público", gestor: 403, admin: 200 });
      papel = "ong";
    }
    const rejeitada = await fetch(origem + "/api/painel", { method: "PATCH", headers: { Origin: origem, "Content-Type": "application/json" }, body: "{}" });
    await rejeitada.arrayBuffer();
    assert.equal(rejeitada.status, 401);
    const publicaPreservada = await fetch(origem + "/api/ongs/1");
    await publicaPreservada.arrayBuffer();
    assert.equal(publicaPreservada.headers.get("x-elosocial-cache"), "HIT");
    verificacoesAutorizacao.push({ caso: "Escrita sem sessão não invalida cache público", status: 401, cacheApos: "HIT" });
    const casos = [
      ["POST", "/api/painel/projetos", { nome: "Projeto sintético", descricao: "Somente ensaio." }, 201, "ong"],
      ["PATCH", "/api/painel/projetos/1", { nome: "Projeto alterado" }, 200, "ong"],
      ["DELETE", "/api/painel/projetos/1", undefined, 200, "ong"],
      ["PATCH", "/api/painel", { nome: "Instituição sintética alterada", bairro: "Bairro sintético", area: "Educação",
        descricao: "Descrição sintética com mais de vinte caracteres.", contato: "ensaio@example.invalid", endereco: "", site: "" }, 200, "ong"],
      ["PATCH", "/api/admin/ongs/1", { acao: "aprovar", lat: -3.75, lon: -38.55 }, 200, "admin"],
      ["DELETE", "/api/painel", { confirmar: true }, 503, "ong"],
      ["DELETE", "/api/admin/ongs/1", { confirmar: true }, 503, "admin"],
    ];
    for (const [method, caminho, body, esperado, papelCaso] of casos) {
      ativa = true; papel = papelCaso;
      for (const publico of ["/api/ongs?limite=100", "/api/ongs/1"]) {
        for (let i = 0; i < 2; i++) { const r = await fetch(origem + publico); await r.arrayBuffer(); assert.equal(r.status, 200); }
      }
      const resposta = await fetch(origem + caminho, { method, headers: { Cookie: cookie, Origin: origem, "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.any([controlador.signal, AbortSignal.timeout(5000)]) });
      await resposta.arrayBuffer();
      assert.equal(resposta.status, esperado, `Status de ${method} ${caminho} no simulador`);
      const catalogo = await fetch(origem + "/api/ongs?limite=100");
      await catalogo.arrayBuffer();
      assert.equal(catalogo.headers.get("x-elosocial-cache"), "MISS", `Invalidação de ${method} ${caminho}`);
      const perfil = await fetch(origem + "/api/ongs/1");
      const dados = await perfil.json();
      assert.equal(perfil.status, ativa ? 200 : 404);
      if (ativa) assert.equal(dados.nome, `Versão sintética ${versao}`);
      invalidacoes.push({ method, caminho, status: resposta.status, catalogoApos: "MISS", perfilApos: perfil.status,
        falhaDeLimpezaDaContaSimulada: esperado === 503 });
    }
  }
  const relatorio = { tipo: "comparacao-local-isolada", rotulo, geradoEm: new Date().toISOString(), node: process.version,
    metodologia: { clientesPorGrupo: 50, chamadas: 200, registrosSinteticos: 100, atrasoBancoMs: 25,
      metadeDosClientesComCookieEAuthorizationSinteticos: true, geradorApiBancoNoMesmoComputador: true, producaoMedida: false },
    grupos, chamadasComSessao, protegidas, invalidacoes, verificacoesAutorizacao,
    limite: "Comparação local curta com banco simulado; não comprova usuários ou capacidade de produção. Invalidações exercitam rotas compiladas, não RLS real." };
  if (rotulo !== "antes") {
    assert.ok(grupos.filter((g) => g.rodada === 1).every((g) => g.consultasBanco === 1));
    assert.ok(grupos.filter((g) => g.rodada === 2).every((g) => g.consultasBanco === 0));
  }
  const destino = new URL(`../docs/diagnosticos/leituras-publicas-${rotulo}.json`, import.meta.url);
  await mkdir(new URL(".", destino), { recursive: true });
  await writeFile(destino, JSON.stringify(relatorio, null, 2) + "\n");
} catch (erro) {
  console.error(erro instanceof assert.AssertionError ? erro.message : "Comparação local interrompida ou indisponível.");
  process.exitCode = 1;
} finally {
  clearTimeout(limite);
  controlador.abort();
  if (api && api.exitCode === null && api.signalCode === null) {
    const terminou = new Promise((resolve) => api.once("exit", resolve));
    api.kill(); await terminou;
  }
  simulador.closeAllConnections();
  if (simulador.listening) await new Promise((resolve) => simulador.close(resolve));
  process.removeListener("SIGINT", interromper);
  process.removeListener("SIGTERM", interromper);
}
