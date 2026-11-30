# Reduzir trabalho repetido nas leituras públicas

Pedido: melhorar a capacidade após os dois 502 observados com 50 clientes HTTP. O pedido anterior dispensou perguntas intermediárias; esta melhoria segue esse contexto. Não há diagnóstico que atribua os 502 exclusivamente ao banco ou ao código.

## Evidência e alternativas

Hoje cada GET de catálogo/perfil cria um cliente com cookies e consulta o Supabase, mesmo para parâmetros idênticos. As rotas são dinâmicas, com `Cache-Control: no-store`. As políticas SQL permitem leitura anônima de ONGs aprovadas e respectivos projetos; ambas as rotas já filtram `status=aprovada`. Há índices de status, área e vínculo dos projetos.

1. Aumentar o plano de infraestrutura: pode ajudar, mas depende de orçamento e não elimina trabalho duplicado. Não contratar nesta tarefa.
2. Cache público na CDN: reduz inclusive tráfego no Render, mas exige política de atualização/invalidação entre provedores. Não usar nesta etapa.
3. Cache de cinco segundos no processo da API, com junção de consultas idênticas em andamento: elimina consultas repetidas sem dependência nova. Escolha técnica para esta entrega, com comparação local antes/depois.

## Contrato

- Somente catálogo e perfil público usam cliente Supabase anônimo, sem cookie, persistência de sessão ou renovação automática. RLS permanece ativa; nenhuma chave administrativa nessas consultas.
- Cache de corpos JSON imutáveis, somente sucessos, TTL de cinco segundos a partir da conclusão, até 128 entradas e 8 MiB de conteúdo UTF-8. Até 32 consultas distintas em andamento; excesso retorna indisponibilidade controlada, sem fila ilimitada.
- Chaves de catálogo usam somente filtros já validados, em ordem fixa. Parâmetros diferentes ficam separados; parâmetros irrelevantes não criam cópias.
- Uma consulta idêntica em andamento é compartilhada. Falhas removem o registro pendente; nenhum dado expirado é servido durante falha. Cliente público tem prazo de quatro segundos por chamada externa.
- Depois de cada alteração/exclusão efetiva de ONG ou projeto e moderação, invalidar todo o cache local antes da resposta; invalidar também antes de uma eventual falha posterior de remoção da conta. Uma leitura antiga em andamento não pode repovoar o cache após invalidação.
- Não habilitar cache HTTP/CDN/navegador. Não compartilhar sessões, painéis, administração, autenticação ou saúde. Adicionar apenas cabeçalho diagnóstico `X-EloSocial-Cache` nas duas leituras públicas.
- Em outro processo/réplica ou alteração direta no banco, a resposta anterior pode permanecer até o TTL; não há invalidação distribuída. Essa consistência limitada será documentada.

## Verificação

Primeiro medir build anterior em loopback com simulador PostgREST, sem credenciais reais. Depois repetir o mesmo cenário, com grupos de 50 clientes e rajadas subsequentes, contando chamadas ao simulador e validando contratos/status/cabeçalhos. Isso comprova redução de trabalho neste cenário, não capacidade de produção ou 50.000 pessoas.

Testar expiração, junção concorrente, falhas sem envenenar cache, limite de memória/entradas/pendências, separação de chaves e corrida entre invalidação e leitura. Executar verificação completa do projeto e registrar limitações. Publicação, se realizada, precisa preservar alterações preexistentes e ser verificada antes de um novo ensaio de carga controlado exclusivamente no Render.
