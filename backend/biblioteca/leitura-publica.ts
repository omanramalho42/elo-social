import { cachePublico, LimiteLeiturasPublicas } from "./cache-publico";

const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };

/** Cache no servidor; cada visitante recebe um Response novo, sem cache HTTP. */
export async function responderLeituraPublica(chave: string, carregar: () => Promise<unknown>) {
  const inicio = performance.now();
  try {
    const resultado = await cachePublico.obter(chave, async () => {
      const corpo = JSON.stringify(await carregar());
      if (corpo === undefined) throw new Error("Leitura pública sem JSON.");
      return corpo;
    });
    return new Response(resultado.corpo, { headers: { ...headers, "X-EloSocial-Cache": resultado.estado,
      "Server-Timing": `app;dur=${(performance.now() - inicio).toFixed(2)}` } });
  } catch (erro) {
    if (erro instanceof LimiteLeiturasPublicas) return new Response(
      JSON.stringify({ erro: "O catálogo está ocupado. Tente novamente em instantes." }),
      { status: 503, headers: { ...headers, "Retry-After": "1" } },
    );
    throw erro;
  }
}
