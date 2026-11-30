import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseEnv } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { gerarCnpjFicticio } from "./apoio/cnpj-ficticio.mjs";

// Ensaio manual em produção. Nunca envia e-mail nem altera registros existentes.
const base = "https://elo-social-web-jpbraga.vercel.app";
const arquivo = join(tmpdir(), "elosocial-auditoria-20261116.json");
const configuracao = parseEnv(readFileSync(new URL("../.env.local", import.meta.url), "utf8"));
const db = createClient(configuracao.NEXT_PUBLIC_SUPABASE_URL, configuracao.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } });
const modo = process.argv[2];
const salvar = (estado) => writeFileSync(arquivo, JSON.stringify(estado), { mode: 0o600 });
const carregar = () => JSON.parse(readFileSync(arquivo, "utf8"));

if (modo === "preparar") {
  if (existsSync(arquivo)) throw new Error("Já existe um ensaio pendente; use status ou limpar.");
  const codigo = randomBytes(6).toString("hex");
  const estado = { base, codigo, prefixo: `Auditoria EloSocial ${codigo}`, contas: [], ongs: [], verificacoes: [] };
  salvar(estado);
  for (const papel of ["gestor", "admin", "outro"]) {
    const email = `elo-auditoria-${codigo}-${papel}@example.com`;
    const senha = `Teste${randomBytes(14).toString("hex")}`;
    const { data, error } = await db.auth.admin.createUser({ email, password: senha, email_confirm: true });
    if (error || !data.user) throw new Error("Falha ao criar fixture; execute limpar.");
    estado.contas.push({ papel, id: data.user.id, email, senha });
    salvar(estado);
    const perfil = await db.from("perfis").insert({ user_id: data.user.id, papel: papel === "admin" ? "admin" : "ong", email, nome: "Auditoria temporária", telefone: "85999990000" });
    if (perfil.error) throw new Error("Falha ao criar perfil temporário; execute limpar.");
  }
  estado.cadastro = {
    nome: estado.prefixo, cnpj: gerarCnpjFicticio(), area: "Educação", bairro: "Benfica",
    descricao: "Instituição temporária da auditoria funcional. Não representa uma ONG real.",
    endereco: "Rua de Teste, 100, Fortaleza - CE", responsavel: "Equipe de Auditoria",
    contato: "auditoria@example.com", site: "https://example.org",
    referencias: "Dados fictícios criados somente para testar o fluxo completo e removidos ao final.",
  };
  salvar(estado);
  console.log("Três contas temporárias preparadas, sem envio de e-mail. Credenciais não exibidas.");
} else if (modo === "status") {
  const estado = carregar();
  const { data, error } = await db.from("ongs").select("id,nome,status,owner_id").ilike("nome", `%${estado.codigo}%`);
  if (error) throw new Error("Não foi possível conferir as fixtures.");
  estado.ongs = [...new Set([...estado.ongs, ...data.map(o => o.id)])];
  salvar(estado);
  console.log(JSON.stringify(data.map(({ id, nome, status }) => ({ id, nome, status }))));
} else if (modo === "api") {
  const estado = carregar();
  const sessao = new Map();
  async function pedir(path, method = "GET", body, session = sessao, origin = base) {
    const headers = { Origin: origin };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (session.size) headers.Cookie = [...session].map(([k,v]) => `${k}=${v}`).join("; ");
    const r = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: "manual", signal: AbortSignal.timeout(20000) });
    if (r.status === 429) throw new Error("Limite de tentativas recebido. Ensaio interrompido sem repetição automática.");
    for (const item of r.headers.getSetCookie()) {
      const par = item.split(";")[0]; const i = par.indexOf("=");
      if (i > 0) { if (par.slice(i+1)) session.set(par.slice(0,i),par.slice(i+1)); else session.delete(par.slice(0,i)); }
    }
    return { status: r.status, dados: await r.json().catch(() => ({})) };
  }
  async function verificar(nome, path, esperado, method = "GET", body, origin = base) {
    const r = await pedir(path, method, body, sessao, origin);
    estado.verificacoes.push({ nome, status: r.status, esperado, passou: r.status === esperado }); salvar(estado);
    console.log(`${r.status === esperado ? "OK" : "FALHA"}: ${nome} (HTTP ${r.status}; esperado ${esperado})`);
    return r;
  }
  await verificar("saúde via frontend", "/api/saude", 200);
  await verificar("sessão anônima", "/api/auth/me", 401);
  await verificar("painel sem sessão", "/api/painel", 401);
  await verificar("admin sem sessão", "/api/admin/ongs", 401);
  await verificar("cadastro de ONG sem sessão", "/api/cadastro", 401, "POST", {});
  await verificar("origem externa bloqueada", "/api/auth/login", 403, "POST", {}, "https://origem-invalida.example");
  await verificar("paginação inválida", "/api/ongs?pagina=0", 422);
  await verificar("perfil inexistente", "/api/ongs/2147483647", 404);
  const busca = await verificar("busca vazia", "/api/ongs?q=inexistente-" + estado.codigo, 200);
  assert.equal(busca.dados.total, 0);
  const outro = estado.contas.find(c => c.papel === "outro");
  const entrada = await verificar("login de outro gestor", "/api/auth/login", 200, "POST", { email: outro.email, senha: outro.senha });
  if (entrada.status === 200) {
    await verificar("outro gestor sem privilégios de admin", "/api/admin/ongs", 403);
    const painel = await verificar("outro gestor sem ONG", "/api/painel", 200);
    assert.equal(painel.dados.situacao, "sem_ong");
    if (estado.ongs[0]) await verificar("outro gestor não modera a fixture", "/api/admin/ongs/" + estado.ongs[0], 403, "PATCH", { acao: "aprovar", lat: -3.73, lon: -38.52 });
    await verificar("logout", "/api/auth/logout", 200, "POST", {});
    await verificar("sessão removida após logout", "/api/auth/me", 401);
  }
  console.log("Auditoria HTTP concluída. Nenhum e-mail solicitado.");
  if (estado.verificacoes.some(v => !v.passou)) process.exitCode = 1;
} else if (modo === "limpar") {
  const estado = carregar();
  const { data, error } = await db.from("ongs").select("id,owner_id,nome").ilike("nome", `%${estado.codigo}%`);
  if (error) throw new Error("Consulta de limpeza falhou; fixtures preservadas para nova tentativa.");
  const donos = estado.contas.map(c => c.id);
  for (const ong of data) {
    assert.ok(donos.includes(ong.owner_id) || estado.ongs.includes(ong.id), "Recusada limpeza de registro fora das fixtures.");
    const r = await db.from("ongs").delete().eq("id", ong.id);
    if (r.error) throw new Error("Falha ao remover ONG temporária.");
  }
  for (const conta of estado.contas) {
    const r = await db.auth.admin.deleteUser(conta.id);
    if (r.error && r.error.status !== 404) throw new Error("Falha ao remover conta temporária.");
  }
  const restantes = await db.from("ongs").select("id").ilike("nome", `%${estado.codigo}%`);
  assert.equal(restantes.error, null); assert.equal(restantes.data.length, 0);
  const perfis = await db.from("perfis").select("user_id").in("user_id", donos);
  assert.equal(perfis.error, null); assert.equal(perfis.data.length, 0);
  console.log("ONGs e perfis temporários removidos e ausência conferida. E-mails enviados: zero.");
  console.log("Resultados HTTP:", JSON.stringify(estado.verificacoes));
  unlinkSync(arquivo);
} else {
  console.log("Use preparar, status, api ou limpar. Destino fixo: " + base);
}
