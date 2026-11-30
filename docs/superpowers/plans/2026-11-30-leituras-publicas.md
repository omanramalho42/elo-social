# Leituras públicas eficientes — plano de implementação

> Execução nesta sessão pelo agente principal, preservando alterações preexistentes e sem delegação.

**Goal:** reduzir consultas repetidas ao Supabase e uso de recursos nas páginas públicas, com evidências comparáveis.

**Architecture:** cliente anônimo e cache limitado no processo para dois GETs públicos; invalidação explícita nos sete pontos de escrita pública. Sessões e cache HTTP preservados. Comparador isolado usa Next compilado e PostgREST sintético, sem banco real.

**Tech Stack:** Node 22, Next.js, Supabase JS existente, node:test/tsx; nenhuma dependência nova.

**Spec:** `docs/superpowers/specs/2026-11-30-leituras-publicas-design.md`.

## Restrições globais

- TTL 5.000 ms, 128 entradas, 8 MiB UTF-8, até 32 consultas distintas em andamento.
- Prazo externo 4.000 ms; RLS anônima e `status=aprovada` nas leituras públicas.
- Não cachear sessões, erros, respostas privadas ou resultados de geração anterior à invalidação.
- Nenhuma compra, mudança de plano, migração ou carga Vercel.

## Foco de revisão

- Invalidação durante consulta lenta não pode reintroduzir dados antigos.
- Erro ou deadline precisa liberar a consulta pendente para nova tentativa.
- Muitas chaves/objetos grandes precisam respeitar os limites de memória e concorrência.
- Cookies/Authorization do visitante não podem chegar ao cliente público ou ao cache.
- Exclusão de ONG seguida de falha na conta precisa invalidar antes da falha.

## Tarefas

- [x] Criar `rotinas/comparar-leituras-publicas.mjs`: duas rodadas de 50 GETs de catálogo e perfil em loopback; contar chamadas ao simulador; medir baseline do build anterior, salvando `docs/diagnosticos/leituras-publicas-antes.json`.
- [x] Escrever `backend/testes/cache-publico.teste.ts` para concorrência, TTL, falha, limites e corrida de invalidação; executar e observar falha antes da implementação.
- [x] Implementar `backend/biblioteca/cache-publico.ts`, `backend/biblioteca/supabase/publico.ts` e `backend/biblioteca/leitura-publica.ts`; integrar catálogo/perfil com mesmos filtros e contratos.
- [x] Invalidar após escrita efetiva em painel, moderação e projetos (sete pontos); revisar ordem em exclusões com limpeza de conta posterior.
- [x] Executar testes e `npm.cmd run verificar`; repetir comparador e conferir redução de consultas, contratos, ausência de cookies e bloqueios sem sessão.
- [x] Revisar com a skill ai-debt-detector; documentar ganhos medidos e limites em relatório, README e RETOMADA. Publicação e carga real precisam de conferência separada.

Evidências locais: 200 consultas viraram duas; 200 respostas válidas em cada execução. As sete invalidações entre rotas compiladas passaram, incluindo falha posterior ao excluir a conta. 65 testes, TypeScript e ambos os builds aprovados. Revisão identificou retries automáticos do SDK que reiniciavam o prazo; desativados no cliente público e deadline revalidado em teste.
