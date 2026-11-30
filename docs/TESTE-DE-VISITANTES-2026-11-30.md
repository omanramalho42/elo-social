# Visitantes virtuais — 30/11/2026

**1.000 visitantes virtuais completaram o cenário sem erros. A etapa programada para 2.000 falhou com 36 HTTP 502.**

Cada visitante faz uma navegação pública a cada 30 segundos, alternando catálogo/perfil. Entradas distribuídas nos primeiros 30 segundos, duas ações por visitante numa janela de 60 segundos, com drenagem. Somente a API publicada no Render, com Supabase real; frontend Vercel, navegador completo, arquivos estáticos, mapa, login e escrita não fazem parte desta medição. Visitantes virtuais lendo entre ações não equivalem a requisições HTTP continuamente em voo.

| Visitantes programados | Completaram duas ações | Chamadas | Erros | P95 | Resultado |
|---:|---:|---:|---:|---:|---|
| 100 | 100 | 200 | 0 | 388,11 ms | Concluído |
| 500 | 500 | 1.000 | 0 | 408,81 ms | Concluído |
| 1.000 | 1.000 | 2.000 | 0 | 1.061,69 ms | Concluído |
| 2.000 | 0 | 1.438 | 36 HTTP 502 | 13.197,95 ms | Interrompido |

Na etapa de 1.000, todos navegaram duas vezes, foram 33,15 chamadas/s, pico de 50 requisições em voo e duração de 60,332 segundos. Na etapa seguinte, 1.438 visitantes chegaram a iniciar a primeira navegação antes da parada; a meta de 2.000 não chegou a entrar integralmente. Foram 1.402 respostas 200 e 36 respostas 502. Os erros foram do serviço HTTP, não timeouts do gerador. A etapa terminou em 34,221 segundos após drenar as requisições iniciadas. Nenhum nível maior foi executado.

Critério: todas as ações concluídas e zero erros; **não houve corte por P95 de dois segundos**. Timeout de 15 segundos por chamada. Os indicadores do gerador não mostraram saturação: RSS até 103 MiB e atraso P95 até 33,01 ms. A rotina faz somente GETs públicos, não lê credenciais, não aceita outro destino e não reenvia falhas para escondê-las.

[Resultados agregados e recuperação](diagnosticos/visitantes-2026-11-30T14-21-39-461Z.json). Reprodução intencional: `node rotinas/testar-visitantes.mjs --executar`.

O número defensável é **1.000 visitantes virtuais no cenário de uma ação a cada 30 segundos, neste teste curto da API**. Não é garantia de capacidade sustentada, número de pessoas reais, teste do site completo ou teto exato entre 1.000 e 2.000. Frequência maior de ações, usuários autenticados e outras operações mudam a demanda. A meta de 50.000 permanece não validada.

## Refinamento entre 1.000 e 2.000

O maior valor aprovado nas rodadas executadas foi **1.233 visitantes virtuais**, mantendo uma ação a cada 30 segundos. Passaram 1.125, 1.187, 1.218, 1.226, 1.230, 1.232 e 1.233. Falharam as etapas de 2.000, 1.500, 1.250 e 1.234; nesta última houve 17 HTTP 502. Isso é uma fronteira observada de uma busca em ambiente variável, não um teto fixo provado com precisão de uma pessoa.

A confirmação imediata de 1.233 foi abortada nas duas primeiras chamadas por falhas de transporte em menos de 80 ms, antes de formar a carga; a causa dessas falhas não foi identificada. Essa tentativa foi preservada e não foi tratada como reprovação por escala. Em uma execução nova, duas rodadas completas de 1.233 passaram sem erro. Somadas à rodada aprovada da busca, são três rodadas completas, 7.398 navegações HTTP 200 e nenhuma falha nessas três rodadas, mantendo registrada a tentativa abortada. Saúde e catálogo voltaram a responder 200, com quatro ONGs.

Evidências: [busca completa, inclusive falhas](diagnosticos/visitantes-refino-2026-11-30T14-48-34-441Z.json) e [duas confirmações em execução nova](diagnosticos/visitantes-confirmacao-1233-2026-11-30T15-01-37-197Z.json). Não mede navegador completo, Vercel, login ou escrita; não permite afirmar que a pessoa de número 1.234 necessariamente causaria falha.
