# Diagnóstico de capacidade — 30/11/2026

O pedido é comprovar a origem da lentidão e aumentar as chamadas quando houver causa corrigível. Não se atribui a causa ao plano de hospedagem apenas pelo nome Free. Nenhum recurso pago foi contratado e nenhuma carga foi dirigida à Vercel.

**A coleta confirmou limitação de CPU no próprio contêiner do Render durante a carga.** A quota visível era 15.000 microssegundos a cada 100.000 microssegundos, isto é, 0,15 CPU. Na janela de 50 clientes houve limitação em 26 dos 32 períodos medidos (81,25%); no baseline foram zero de 14. A RAM ficou em aproximadamente 132,4 MiB de 512 MiB, sem eventos OOM. Isso comprova ação do limitador de CPU naquele ensaio, não uma causa exclusiva de toda latência nem um limite fixo de pessoas.

## Coleta correlacionada em produção

Instrumentação publicada no commit `e72f31729f0e5f474e2812b36e827135aed43292`, confirmado pelo diagnóstico público da API no Render. O teste autenticou somente a conta administrativa já existente para ler métricas; a carga pública permaneceu anônima. [Snapshots e resultados brutos](diagnosticos/capacidade-2026-11-30T14-05-44-842Z.json). Logout local retornou 200; nenhuma credencial ou cookie foi salvo.

| Janela entre snapshots | CPU média do processo | Parcela da quota de 0,15 CPU | Períodos limitados | Leituras ao banco iniciadas | Resultado da carga |
|---|---:|---:|---:|---:|---|
| Baseline, 10,904 s | 0,00486 CPU | 3,24% | 0/14 (0%) | 0 | Sem carga gerada pela rotina |
| 10 clientes, 20,843 s | 0,04739 CPU | 31,60% | 17/162 (10,49%) | 8 | 160 respostas válidas, P95 659,19 ms |
| 50 clientes, 3,446 s | 0,12162 CPU | 81,08% | 26/32 (81,25%) | 2 | 71 respostas válidas, P95 2.153,28 ms; parada |

As janelas de snapshots incluem o pequeno custo de autenticar/ler a métrica depois da carga. A quota tem períodos curtos: uma rajada pode sofrer limitação mesmo com média abaixo de 100%. Na janela de 50 clientes o contador de tempo limitado aumentou 4.249.443 microssegundos, inclusive no `cpu.stat.local`; esse contador pode agregar filas/threads e não deve ser tratado como 123% de um relógio de parede.

No último snapshot, `memory.current` era 138.784.768 bytes (132,36 MiB) para limite de 536.870.912 bytes (512 MiB); `oom` e `oom_kill` ficaram em zero. O processo não reiniciou entre os snapshots. Os deltas usam uptime do servidor e contadores do mesmo processo; relógios absolutos do cliente/servidor não foram considerados sincronizados.

Das 71 respostas da última janela, 62 foram HIT, sete compartilharam buscas e duas iniciaram consulta. Nenhuma falha de banco/HTTP/contrato ou rejeição por limite de consultas. O P50 do helper público foi 0,01 ms e seu P95 182,05 ms; o P95 da chamada inteira foi 2.153,28 ms. O custo/espera fora desse helper inclui o pipeline do Next, filas anteriores, escrita da resposta e rede. O dado de cgroup comprova que também houve contenção efetiva de CPU; não prova que todos os milissegundos externos ao helper sejam CPU.

Foram 231 chamadas de carga, todas aprovadas, além de aquecimento e snapshots. A janela de 50 foi encerrada por latência após 3,043 s; a de 100 não foi executada. Essa rodada começou logo após uma publicação e teve aquecimento diferente do ensaio anterior que completou 50 clientes. Não se substitui o resultado anterior, não se escolhe a melhor rodada e não se declara capacidade sustentada com base nesta rajada.

**Consequência:** a hipótese de recursos reduzidos do backend deixou de ser apenas suposição: a limitação de CPU do Render foi observada. Aumentar recursos de compute ou reduzir/desviar o trabalho por chamada são os caminhos para crescimento; aumentar o plano da Vercel isoladamente não altera essa quota. Não foi aplicado ajuste especulativo de índice, RLS, memória ou permissões. Uma eventual mudança de infraestrutura/arquitetura precisa de outro ensaio; 50.000 pessoas continuam não comprovadas.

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
