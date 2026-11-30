import assert from "node:assert/strict";
import { test } from "node:test";
import { supabasePublico } from "../biblioteca/supabase/publico";

test("cliente público é reutilizado, usa somente chave anônima e impõe deadline externo", async () => {
  const nomes = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"] as const;
  const anteriores = Object.fromEntries(nomes.map((n) => [n, process.env[n]]));
  const fetchAnterior = globalThis.fetch;
  const servidor = globalThis as typeof globalThis & { __eloSocialSupabasePublico?: unknown };
  const clienteAnterior = servidor.__eloSocialSupabasePublico;
  delete servidor.__eloSocialSupabasePublico;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://publico.example.invalid";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "teste-publico-anon";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "teste-publico-administrador-nao-usar";
  let simularDeadline = false;
  let chamadas = 0;
  globalThis.fetch = async (entrada, opcoes) => {
    chamadas++;
    assert.ok(String(entrada).startsWith("https://publico.example.invalid/rest/v1/ongs"));
    const headers = new Headers(opcoes?.headers);
    assert.equal(headers.get("apikey"), "teste-publico-anon");
    assert.equal(headers.get("authorization"), "Bearer teste-publico-anon");
    assert.equal(headers.get("cookie"), null);
    assert.equal(opcoes?.cache, "no-store");
    assert.ok(opcoes?.signal);
    if (simularDeadline) return new Promise((_resolve, reject) => {
      const signal = opcoes!.signal!;
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
    return new Response('[{"id":1}]', { headers: { "Content-Type": "application/json" } });
  };
  // Mantém o processo de teste vivo: AbortSignal.timeout usa timer sem ref.
  const limiteTeste = setTimeout(() => {}, 10000);
  try {
    const cliente = supabasePublico();
    assert.equal(cliente, supabasePublico());
    assert.deepEqual((await cliente.from("ongs").select("id")).data, [{ id: 1 }]);
    simularDeadline = true;
    const inicio = performance.now();
    const falha = await cliente.from("ongs").select("id");
    assert.ok(falha.error);
    assert.ok(performance.now() - inicio >= 3900);
    assert.equal(chamadas, 2);
  } finally {
    clearTimeout(limiteTeste);
    globalThis.fetch = fetchAnterior;
    if (clienteAnterior === undefined) delete servidor.__eloSocialSupabasePublico;
    else servidor.__eloSocialSupabasePublico = clienteAnterior;
    for (const nome of nomes) {
      if (anteriores[nome] === undefined) delete process.env[nome];
      else process.env[nome] = anteriores[nome];
    }
  }
});
