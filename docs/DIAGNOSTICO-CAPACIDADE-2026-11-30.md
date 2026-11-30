# Diagnóstico de capacidade — 30/11/2026

O pedido é comprovar a origem da lentidão e aumentar as chamadas quando houver causa corrigível. Não se atribui a causa ao plano de hospedagem apenas pelo nome Free. Nenhum recurso pago foi contratado e nenhuma carga foi dirigida à Vercel.

## Transporte medido

Quatro lotes fixos de 100 GETs públicos no Render, sem retries, com catálogo/perfil e contrato validado. Total: 400 HTTP 200, zero erros. [Agregados](diagnosticos/transporte-2026-11-30T13-52-28-897Z.json).

| Condição | P95 total | Cache HIT | Observação |
|---|---:|---:|---|
| HTTP/1.1, conexões novas, gzip | 3.431,83 ms | 100/100 | P95 TLS 74,44 ms; espera da resposta 3.131,16 ms |
| HTTP/1.1, conexões reutilizadas, gzip | 3.188,10 ms | 85/100 | Todas as conexões reutilizadas; 2 MISS e 13 consultas compartilhadas |
| HTTP/1.1, reutilizadas, sem compressão | 2.785,33 ms | 100/100 | Sem DNS/TCP/TLS novos; espera P95 2.380,81 ms |
| HTTP/2, sessão já estabelecida, gzip | 2.756,89 ms | 90/100 | 2 MISS, 8 compartilhadas; uma sessão TLS |

O tempo de espera permaneceu elevado mesmo com todas as respostas HIT, sem nova consulta ao banco e sem novas conexões. Isso enfraquece TLS e a consulta Supabase como explicação dominante nesse cenário. Não separa sozinho processamento/filas do Next, quota do contêiner e infraestrutura/rede do provedor. Os lotes são curtos, em ordem fixa e não são teste de estabilidade ou quantidade de pessoas.

## Instrumentação

`GET /api/admin/desempenho` usa a mesma verificação de sessão e papel administrativo das demais rotas de administração. Retorna somente números agregados: CPU/memória/event loop do processo, contadores do cache e métricas do cgroup visível. Não retorna variáveis de ambiente, chaves de cache, consultas, dados de usuários, cookies ou tokens. Não altera o banco ou reinicia contadores. Resposta sem cache HTTP. A documentação OpenAPI acompanha a rota.

O coletor lê caminhos fixos de cgroup v2 e, quando necessário, v1. Converte nanossegundos de v1 para microssegundos. Valor ausente/inacessível fica nulo; ausência não significa zero. Leituras não abrangem necessariamente limites impostos por ancestrais fora do namespace visível. `nr_throttled` conta períodos em que houve limitação; a razão com `nr_periods` não é percentual do tempo de parede. `throttled_usec` é registrado na unidade original de microssegundos, sem convertê-lo em fração de parede.

O cabeçalho público `Server-Timing: app;dur=...` mede somente a função de leitura/cache, incluindo a consulta quando necessária. Exclui roteamento e filas anteriores, escrita da resposta e rede. Diferença entre a latência no cliente e esse trecho não pode ser rotulada automaticamente como rede.

Referências de interpretação: [cgroup v2 do Linux](https://docs.kernel.org/6.14/admin-guide/cgroup-v2.html), [event loop do Node](https://nodejs.org/api/perf_hooks.html), [conexões HTTP do Node](https://nodejs.org/api/http.html).

## Validação antes da publicação

`npm.cmd run verificar` aprovado com 73 testes (50 backend, 10 frontend, 13 de carga), ambos os builds e TypeScript. Foram testadas unidades de cgroup, ausência de controle/valores inválidos, estatísticas sem chaves e Server-Timing. O comparador em loopback confirmou 401 sem sessão, 403 para gestor e 200 para administrador no novo endpoint; os sete pontos de invalidação continuaram passando. [Revalidação instrumentada](diagnosticos/leituras-publicas-instrumentado.json) separada dos relatórios históricos antes/depois.

O diagnóstico correlacionado faz login com a conta administrativa existente, mantém credenciais/cookie somente em memória, coleta snapshots antes/depois e encerra somente sua sessão. As chamadas sob carga continuam anônimas e públicas. Não há escrita em tabelas de negócio nem envio de e-mail. O baseline significa ausência de carga gerada pela rotina; tráfego de terceiros e health checks não são controlados.

```powershell
node rotinas/diagnosticar-transporte.mjs --executar
node rotinas/diagnosticar-capacidade.mjs --executar
```

Ambos têm destino fixo no Render, volume/prazo limitado e guardam somente agregados. Sem `--executar`, não enviam tráfego. A correlação requer que o endpoint de métricas esteja publicado e a conta existente continue administradora. A conclusão depende dos deltas do mesmo processo; reinicialização invalida essa comparação.
