# Ensaio funcional do EloSocial publicado — 16/11/2026

## Escopo e cuidado com dados

- Frontend: https://elo-social-web-jpbraga.vercel.app
- Backend: https://elo-social-api-jpbraga.vercel.app
- Base local examinada: commit `7ca25c4`.
- Testes na hospedagem real, com chamadas HTTP e navegação na interface. Não foi um teste de carga massiva nem certificação de segurança.
- Zero solicitações de envio de e-mail. Não foram feitos cadastros válidos pela rota que dispara e-mail, nem pedidos reais de recuperação. Contas temporárias foram preparadas administrativamente para os demais fluxos.
- Somente fixtures criadas pelo ensaio foram alteradas/removidas. Cadastros preexistentes foram apenas consultados. Nenhuma configuração da Vercel ou do Supabase foi alterada e nenhuma correção da aplicação foi publicada nesta auditoria.
- As credenciais das fixtures ficaram em arquivo temporário externo ao repositório; esse arquivo foi removido na limpeza.

## Resultado por etapa

| Etapa | Evidência e resultado |
|---|---|
| Saúde e encaminhamento | `/api/saude` respondeu 200 tanto diretamente no backend quanto pelo frontend. |
| Mapa e catálogo | Interface abriu com três instituições reais. Filtro Educação encontrou Projeto Reviva e abriu seu perfil com projetos. |
| Busca | Nome com acento funcionou; nome equivalente sem acento falhou. Detalhe F3. |
| Cadastro anônimo de ONG | Redirecionou para entrada com `proximo=/solicitar`; API recusou sem sessão com 401. |
| Entrada de gestor | Login da fixture confirmado; continuou para o formulário de ONG. |
| Validação de CNPJ | CNPJ de zeros exibiu erro; CNPJ de teste válido permitiu o cadastro. |
| Solicitação pela interface | Fixture recebeu protocolo 48; proprietário e situação pendente foram persistidos. |
| Painel pendente | Exibiu Em verificação, sem abas de edição/projetos. |
| Administração | Login da fixture administrativa reconheceu papel admin; mostrou fila. Clicar novamente na aba ativa esvaziou a lista incorretamente. F1. |
| Aprovação pela interface | Campos de coordenadas obrigatórios; aprovação da fixture funcionou; registro apareceu na fila Aprovadas. |
| Painel aprovado | Gestor entrou e recebeu as abas de edição e projetos. URL de confirmação antiga continuou mostrando pendente. F2. |
| Edição da instituição | Descrição editada pela tela apareceu no perfil público. |
| Criação e edição de projeto | Criado Projeto Auditoria Temporário e renomeado para Projeto Auditoria Editado; contador passou para 1 e perfil público exibiu a alteração. |
| Modal de remoção | Modal abriu, com Cancelar e Confirmar remoção; cancelamento preservou o projeto. Remoção efetiva foi exercitada pela API no ensaio separado. |
| Recusa | Recusa pela API gravou o motivo e retirou o perfil do catálogo. Painel exibiu Rejeitada, mas sem caminho de correção/reenvio. F4. |
| Sessão e permissões | 15 verificações HTTP adicionais passaram: acesso anônimo bloqueado, origem externa bloqueada, gestor sem privilégios de admin e logout invalidando a sessão. |
| Fluxo HTTP integrado | 44 verificações passaram em rodada com fixtures previamente confirmadas: cadastro da ONG, aprovação/recusa, edição, projetos, recuperação por link técnico sem e-mail, troca de senha da fixture e exclusão dos próprios registros. |
| Limpeza | As rodadas HTTP executaram suas limpezas. A fixture usada nas telas, seus projetos e as três contas auxiliares foram removidos; ausência de ONGs e perfis auxiliares foi conferida. |

Verificação local final: `npm run verificar` concluído com os 25 testes, os dois builds e TypeScript. Sintaxe do apoio de auditoria conferida com `node --check`. Na conferência online final, o catálogo voltou às três instituições originais, o perfil temporário 48 retornou 404 e não restaram contas dos ensaios criadas nas últimas três horas.

## F1 — Clicar novamente na aba ativa apaga a fila administrativa

**Prioridade:** alta para a apresentação. **Reproduzido no navegador publicado.**

1. Entrar como admin e abrir Em verificação, com registros presentes.
2. Clicar novamente em Em verificação.
3. A tela passa a dizer Nenhuma ONG nesta situação, sem que os registros sejam removidos do banco.
4. Alternar para outra aba e voltar faz os registros reaparecerem.

**Causa:** `frontend/src/paginas/Administracao.jsx`, linhas 308–309, executa `definirOngs(null)` mesmo sem mudar a situação. O carregamento está no efeito dependente de `[situacao]`, na linha 278. Com o mesmo valor, o efeito não roda; a interface interpreta a lista nula como vazia.

**Direção de correção:** não limpar a lista ao selecionar a aba atual; ou tratar a ação como atualização explícita, iniciando uma consulta. Adicionar teste de clicar duas vezes na mesma aba e preservar/recarregar a fila.

## F2 — A URL de confirmação prevalece sobre a situação real da ONG

**Prioridade:** alta para a percepção do fluxo. **Reproduzido no navegador publicado.**

1. Enviar a ONG e guardar a URL `/painel?cadastro=ong&protocolo=...`.
2. Aprovar essa ONG na administração.
3. `/painel` mostra Aprovada e libera edição/projetos.
4. A URL antiga, mesmo recarregada, continua mostrando ONG enviada para verificação e esconde as ferramentas.

**Causa:** `frontend/src/paginas/PainelGestor.jsx`, linhas 17 e 91. O parâmetro `cadastro=ong` torna `ongEnviada` verdadeiro e força o cartão de pendência, independentemente de `ong.status` retornado pela API.

**Direção de correção:** tratar o parâmetro como aviso de envio, removendo-o após a confirmação; usar o estado real da ONG para decidir quais ferramentas mostrar. Testar aprovação e recusa com essa URL aberta.

## F3 — A busca por nome/bairro não normaliza acentos

**Prioridade:** média. **Reproduzido por chamadas reais à API.**

| Consulta | Resultado observado |
|---|---:|
| `q=Associação` | 2 |
| `q=Associacao` | 0 |
| `q=Saúde` | 1 |
| `q=Saude` | 1 |
| `q=Reviva` | 1 |

**Causa:** `backend/app/api/ongs/route.ts`, linha 31, utiliza `ilike` em nome e bairro; a normalização `semAcento` está sendo usada apenas para reconhecer áreas, na linha 33. Por isso área sem acento funciona e nome sem acento não.

**Direção de correção:** implementar busca normalizada no banco ou em um mecanismo que preserve paginação e contagem. Não corrigir apenas o frontend, pois a API também deve oferecer comportamento consistente.

## F4 — ONG recusada fica sem caminho de correção/reenvio

**Classificação:** lacuna de fluxo; deve ser decidida explicitamente pelo produto. **Bloqueios reproduzidos na API e falta de ação conferida na interface.**

- Após recusa, `PATCH /api/painel` retorna 403: Aguarde a aprovação da ONG para editar dados e projetos.
- Tentar novo `POST /api/cadastro` retorna 409: Sua conta já está vinculada a uma ONG.
- O gestor vê somente o motivo da recusa; não há corrigir, reenviar ou encerrar solicitação.
- A tela administrativa também não oferece nova decisão para registros rejeitados, embora a API de moderação permita atuar neles.

**Arquivos:** `frontend/src/paginas/PainelGestor.jsx:189`, `frontend/src/paginas/Administracao.jsx:130`, `backend/biblioteca/autenticacao.ts:62`, `backend/app/api/cadastro/route.ts:27`.

**Direção de correção:** definir um fluxo de devolução para ajustes e nova análise, com autorização equivalente na API e no RLS. Alternativamente, documentar/implementar como a equipe reabre o pedido. Não liberar edição irrestrita só para contornar o bloqueio.

## F5 — Há operações da API sem ação correspondente nas telas

**Classificação:** lacuna de integração/interface, identificada na inspeção do código e das telas.

- `DELETE /api/painel` existe, mas o painel do gestor não oferece excluir ONG/conta. O único DELETE do componente é o de projetos.
- A API administrativa oferece exclusão de ONG e remoção do vínculo do gestor, mas `Administracao.jsx` oferece apenas vincular e decidir o cadastro pendente.

Essas rotas foram implementadas no backend sem completar o caminho de uso no frontend. Decidir quais ações devem estar disponíveis por perfil e adicionar confirmação adequada antes de expô-las.

## Limites e ocorrências do ensaio

- Uma primeira rodada HTTP usou uma conta artificial não confirmada e um magic link gerado pelo administrador. A confirmação técnica respondeu 200, mas o login seguinte respondeu 401; a limpeza dessa rodada foi concluída. Esse resultado isolado não foi atribuído ao produto. O fluxo foi então separado: fixtures já confirmadas para testar os demais caminhos, sem repetir geração de magic link nessa rodada. Entrega e confirmação de cadastro por e-mail real continuam não comprovadas nesta auditoria.
- A confirmação nativa de saída prendeu a automação do navegador; após o usuário fechar a pergunta, o teste das telas continuou. Isso foi tratado como limitação do ensaio, não como falha comprovada da API.
- Não houve teste de carga volumosa, dezenas de logins em paralelo nem disparos de e-mail. Os contadores de envio de e-mail não foram consumidos pelo ensaio.
- O frontend solicita no máximo 100 ONGs e não oferece paginação. A API tem paginação; o impacto para catálogo com mais de 100 não foi exercitado, pois não foram criados registros em massa no banco de produção.
- Estado de SMTP, entrega de e-mails reais, navegação mobile completa e variações entre navegadores não foram certificados.

## Evidências visuais

As capturas locais ficam em `C:/Users/BragaBook/.codex/visualizations/2026/11/11/01a1cbd5-b6a9-7fb2-b8ac-f228806f019d/auditoria-20261116/`:

- `01-pedido-enviado.png`: sucesso do pedido temporário.
- `02-confirmacao-desatualizada.png`: confirmação antiga ainda pendente depois da aprovação.
- `03-fila-some-ao-repetir-aba.png`: fila administrativa incorretamente vazia.
- `04-projeto-criado-editado.png`: projeto temporário criado e editado pela interface.

## Repetição controlada

`backend/rotinas/auditar-publicacao.mjs` é um apoio de auditoria específico da publicação atual. `preparar` cria fixtures e um arquivo privado no diretório temporário; `status` registra IDs; `api` verifica casos HTTP sem e-mail; `limpar` remove somente as fixtures e confere a ausência. Sempre concluir com `limpar`, inclusive se o teste das telas for interrompido. O modo HTTP encerra ao receber 429 e não faz repetição automática. Não executar duas auditorias simultâneas usando o mesmo arquivo de estado.
