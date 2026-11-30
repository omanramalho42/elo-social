# Redução de trabalho nas páginas públicas — 30/11/2026

Catálogo e perfil público agora reutilizam respostas no processo da API por cinco segundos e compartilham buscas idênticas em andamento. **Na comparação local, 200 GETs passaram de 200 para duas consultas ao banco simulado: redução de 99%.** Isso mede trabalho evitado neste cenário; não comprova 50.000 pessoas ou ganho equivalente em produção.

A melhoria foi publicada no Render e o novo ensaio real completou a etapa de **50 clientes HTTP, 1.076 chamadas sem erros e P95 de 894,08 ms**. O ensaio anterior havia parado nessa etapa com dois 502. Com 100 clientes, todas as 121 chamadas retornaram sucesso, mas P95 de 2.567,70 ms encerrou a etapa antecipadamente. O maior nível que completou a janela dentro dos critérios passou de 25 para 50 clientes neste roteiro curto, sem equivalência com número de pessoas suportadas.

## Implementação

- Cliente Supabase anônimo reutilizado, sem sessão, cookie, refresh ou chave administrativa. As duas consultas continuam exigindo `status=aprovada` e passam pelas políticas anônimas de RLS.
- Cache apenas dos corpos JSON públicos e imutáveis: até 128 entradas, 8 MiB em UTF-8 e TTL de cinco segundos após a conclusão. Uma busca em andamento serve aos pedidos idênticos, evitando multiplicar consultas durante uma rajada.
- Até 32 buscas distintas simultâneas. Excesso recebe 503 com `Retry-After: 1`, sem fila ilimitada. Hits e pedidos da mesma busca não usam novas vagas.
- Prazo externo de quatro segundos, incluindo leitura do corpo. Repetições automáticas do SDK desativadas nestas consultas para não reiniciar o prazo nem multiplicar carga em falhas. Falhas não são guardadas; dados expirados não são servidos durante uma indisponibilidade.
- Edições/exclusões da ONG, moderação e alterações dos projetos invalidam todo o cache do processo. Nas exclusões, isso acontece logo após remover a ONG e antes da limpeza da conta, que pode falhar separadamente. Consultas antigas não repovoam o cache invalidado.
- Os sete pontos de escrita mantêm autorização, RLS e gatilhos existentes. Autenticação, painéis e saúde continuam fora desse cache. Não houve migração ou índice novo.
- `Cache-Control: no-store` permanece: navegador e CDN não recebem instrução de cache. `X-EloSocial-Cache` identifica `MISS`, `HIT` ou `COALESCED` nas duas respostas públicas.

O cache é compartilhado entre os bundles de rotas no mesmo processo por um registro no `globalThis`. Não é distribuído: outra réplica ou uma alteração direta no Supabase depende da expiração local. O TTL conta da conclusão da consulta, não da alteração no banco. A memória citada é orçamento do conteúdo UTF-8, não teto de toda a memória do servidor. Essas limitações precisam ser consideradas antes de escalar para várias instâncias.

## Comparação isolada antes/depois

Execuções em loopback, com Next compilado, 100 ONGs sintéticas e PostgREST simulado com atraso de 25 ms. Quatro grupos de 50 clientes, cada cliente fazendo um GET; pausa de 200 ms entre os grupos. Gerador, API e simulador compartilham o computador. Metade dos clientes envia cookies/Authorization sintéticos para conferir que não chegam ao cliente público. Nenhuma credencial real ou banco externo é usado.

| Rota e rodada | Consultas antes | Consultas depois | P95 antes | P95 depois |
|---|---:|---:|---:|---:|
| Catálogo, primeira rajada | 50 | 1 | 252,06 ms | 161,99 ms |
| Catálogo, repetição | 50 | 0 | 156,58 ms | 77,69 ms |
| Perfil, primeira rajada | 50 | 1 | 158,64 ms | 68,43 ms |
| Perfil, repetição | 50 | 0 | 129,37 ms | 53,59 ms |

Todas as 200 chamadas de cada execução retornaram HTTP 200 e contratos válidos. Nas primeiras rajadas otimizadas, um `MISS` e 49 `COALESCED`; nas repetições, 50 `HIT`. A redução das consultas é o resultado principal. Os tempos são amostras curtas locais e não representam a latência da internet ou a capacidade do Render.

Evidências: [antes](diagnosticos/leituras-publicas-antes.json) e [depois](diagnosticos/leituras-publicas-depois.json).

O mesmo ensaio isolado confirmou 401 sem sessão em `/api/auth/me`, `/api/painel` e `/api/admin/ongs`; gestor sintético recebeu 403 na lista administrativa. Uma escrita sem sessão foi recusada e não invalidou o cache. As sete rotas de escrita foram exercitadas com Auth/PostgREST sintéticos; catálogo voltou a `MISS` e perfil refletiu a nova versão. Nas duas exclusões, a limpeza de conta falhou propositalmente com 503 e o perfil público retornou 404. Isso testa rotas compiladas e a invalidação entre seus bundles; não revalida RLS real com escrita.

## Verificações e reprodução

`npm.cmd ci` executado nos dois projetos. `npm.cmd run verificar` passou com **65 testes: 43 backend, 10 frontend e 12 de carga**, ambos os builds e TypeScript. Os 13 testes novos cobrem concorrência, TTL, falhas, limites, invalidação em andamento, respostas independentes, ausência de cache HTTP e deadline do cliente anônimo. O teste de deadline falhou antes de desativar retries automáticos do SDK e passou depois em cerca de quatro segundos.

Para comparar uma nova versão:

```powershell
# Compilar e medir a versão anterior antes de editar o código:
npm.cmd --prefix backend run build
node rotinas/comparar-leituras-publicas.mjs antes

# Depois da alteração e verificação:
npm.cmd run verificar
node rotinas/comparar-leituras-publicas.mjs depois
```

Os dois comandos do comparador iniciam e encerram seus próprios processos em loopback e não aceitam destinos externos. Sobrescrevem somente o relatório do rótulo escolhido; não rode `antes` já com o código otimizado se deseja preservar a linha de base. O rótulo `depois` também executa escritas sintéticas no simulador isolado, sem escrever no Supabase real.

## Publicação e novo ensaio real

Commit `9ef1939a7a626e7ba5b8f74622e6f1962ee8399e`, deploy Render `dep-dc6nehi9lscs738nm570`, confirmado **Deploy succeeded | Live** em 30/11/2026 às 10:18:03, America/Fortaleza. Plano e banco preservados. Os arquivos de dependências e demais alterações preexistentes de outras tarefas ficaram fora do commit. O frontend continua usando o rewrite existente, sem novo deploy.

[Consultas de conferência](diagnosticos/publicacao-leituras-publicas-2026-11-30.json) confirmaram catálogo/perfil com `MISS` seguido de `HIT`, quatro ONGs públicas, `HIT` também via frontend, saúde 200, ausência de Set-Cookie e cache HTTP desativado. Três rotas protegidas continuaram 401 sem sessão. No frontend, somente consultas isoladas; nenhuma carga Vercel.

O [novo relatório real](diagnosticos/carga-publicada-2026-11-30T13-18-41-247Z.json) usa a mesma rotina do [ensaio anterior](TESTE-DE-CARGA-PUBLICADA-2026-11-30.md): GETs públicos diretamente no Render, dois catálogos para um perfil, pausa de um segundo após cada resposta, trinta segundos pretendidos por nível, timeout cinco segundos e parada no primeiro erro ou P95 acima de dois segundos. Catálogo com quatro ONGs nos dois ensaios. Não mede navegação completa, usuários autenticados, consultas variadas ou escrita.

| Clientes HTTP | Chamadas depois | Erros depois | P95 antes | P95 depois | Resultado depois |
|---:|---:|---:|---:|---:|---|
| 1 | 23 | 0 | 401,62 ms | 348,29 ms | Janela concluída |
| 5 | 118 | 0 | 761,69 ms | 440,03 ms | Janela concluída |
| 10 | 240 | 0 | 686,49 ms | 382,25 ms | Janela concluída |
| 25 | 592 | 0 | 1.099,32 ms | 581,41 ms | Janela concluída |
| 50 | 1.076 | 0 | 2.579,60 ms* | 894,08 ms | Janela concluída |
| 100 | 121 | 0 | Não executado | 2.567,70 ms | Parada por latência |

\* Antes, a etapa de 50 terminou com dois 502 após 2,688 segundos. Depois, ela completou 30,181 segundos a 35,65 chamadas/s. São janelas de duração diferente devido à parada automática; não extrapolar sua vazão para estabilidade prolongada.

Novo ensaio: 10:18:41 a 10:21:30, America/Fortaleza; 168,838 segundos no total, **2.170 chamadas de carga e zero erros HTTP/transporte/contrato**. Com 100 clientes, a janela foi encerrada após 2,902 segundos; não é aprovação de estabilidade nesse nível. Níveis 250 a 50.000 não foram executados. A memória RSS do gerador chegou a 100 MiB, com ao menos 8.351 MiB livres e atraso P95 máximo de 33,39 ms. Não foram obtidas séries de uso da CPU/RAM do servidor gratuito; o gargalo restante não foi isolado.

Recuperação: saúde 200/320,87 ms, catálogo 200/306,05 ms, quatro ONGs antes e depois. Nenhum registro real escrito e nenhum e-mail enviado. A revisão posterior também confirmou consistência dos contadores e preservação explícita de `metaValidada: false` no JSON.

## Limites de capacidade

O ganho se aplica a leituras públicas repetidas. Consultas distintas, logins, operações privadas/escritas, rede e CPU continuam exigindo dimensionamento. Render Free mantém suas limitações de compute, suspensão por inatividade e ausência de escala para várias instâncias. Não houve contratação ou mudança de plano.

O ensaio anterior em produção permanece registrado com os dois 502; ele não foi substituído nem reclassificado como aprovado. A meta de 50.000 pessoas continua dependente de cenário completo, ambiente liberado e medição sustentada. A melhora observada neste roteiro não comprova essa meta e não estabelece o limite máximo da aplicação.
