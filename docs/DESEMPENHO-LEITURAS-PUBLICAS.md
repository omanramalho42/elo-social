# Redução de trabalho nas páginas públicas — 30/11/2026

Catálogo e perfil público agora reutilizam respostas no processo da API por cinco segundos e compartilham buscas idênticas em andamento. **Na comparação local, 200 GETs passaram de 200 para duas consultas ao banco simulado: redução de 99%.** Isso mede trabalho evitado neste cenário; não comprova 50.000 pessoas ou ganho equivalente em produção.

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

## Limites de capacidade

O ganho se aplica a leituras públicas repetidas. Consultas distintas, logins, operações privadas/escritas, rede e CPU continuam exigindo dimensionamento. Render Free mantém suas limitações de compute, suspensão por inatividade e ausência de escala para várias instâncias. Não houve contratação ou mudança de plano.

O [ensaio anterior em produção](TESTE-DE-CARGA-PUBLICADA-2026-11-30.md) permanece registrado com os dois 502. Publicação e novo ensaio controlado precisam ser conferidos separadamente; o registro correspondente fica em [RETOMADA.md](RETOMADA.md). A meta de 50.000 pessoas continua dependente de cenário completo, ambiente liberado e medição sustentada.
