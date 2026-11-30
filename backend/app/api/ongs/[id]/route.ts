import { ErroApi, rota } from "@/biblioteca/http";
import { responderLeituraPublica } from "@/biblioteca/leitura-publica";
import { supabasePublico } from "@/biblioteca/supabase/publico";
import { idSchema } from "@/biblioteca/validacoes";

// Perfil público: sobre a instituição + projetos.
export const GET = rota(
  async (_req, { params }: { params: Promise<{ id: string }> }) => {
    const id = idSchema.safeParse((await params).id);
    if (!id.success) throw new ErroApi(404, "ONG não encontrada.");

    return responderLeituraPublica(`perfil:${id.data}`, async () => {
      const { data: dados, error: erro } = await supabasePublico()
        .from("ongs")
        .select(
          "id, nome, bairro, area, descricao, endereco, contato, cnpj, site, lat, lon, verificacao, projetos(id, nome, descricao)",
        )
        .eq("id", id.data)
        .eq("status", "aprovada")
        .maybeSingle();
      if (erro) throw new ErroApi(503, "O perfil está temporariamente indisponível. Tente novamente em instantes.");
      if (!dados) throw new ErroApi(404, "ONG não encontrada.");
      return dados;
    });
  },
);

export const dynamic = "force-dynamic";
