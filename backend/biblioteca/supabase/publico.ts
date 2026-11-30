import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { configuracaoSupabase } from "../configuracao";

const servidor = globalThis as typeof globalThis & { __eloSocialSupabasePublico?: SupabaseClient };

/** Somente leituras públicas: não recebe, persiste ou renova a sessão do visitante. */
export function supabasePublico() {
  if (!servidor.__eloSocialSupabasePublico) {
    const { url, anon } = configuracaoSupabase();
    servidor.__eloSocialSupabasePublico = createClient(url, anon, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      // Não multiplicar carga nem reiniciar o prazo em retries automáticos do SDK.
      db: { retry: false },
      global: {
        fetch: (entrada, opcoes) => {
          const sinais = [AbortSignal.timeout(4000)];
          if (entrada instanceof Request) sinais.push(entrada.signal);
          if (opcoes?.signal) sinais.push(opcoes.signal);
          return fetch(entrada, { ...opcoes, cache: "no-store", signal: AbortSignal.any(sinais) });
        },
      },
    });
  }
  return servidor.__eloSocialSupabasePublico;
}
