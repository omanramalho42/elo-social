import { exigirAdministrador } from "@/biblioteca/autenticacao";
import { coletarDesempenho } from "@/biblioteca/desempenho";
import { ok, rota } from "@/biblioteca/http";

// Mesmo controle de sessão/papel das demais operações administrativas; não altera dados.
export const GET = rota(async () => {
  await exigirAdministrador();
  return ok(await coletarDesempenho());
});

export const dynamic = "force-dynamic";
