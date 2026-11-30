# Ensaio de carga publicada — plano de execução

**Goal:** obter medições reais e verificáveis sem afirmar suporte não demonstrado a 50.000 pessoas.

**Architecture:** rotina de GETs com alvo fixo no Render, validadores de resposta e critérios de parada testados em loopback. Relatório independente do simulador existente e documentação explícita das restrições.

**Tech Stack:** Node.js 22, fetch nativo, node:test, métricas já existentes.

**Spec:** `docs/superpowers/specs/2026-11-30-carga-publicada-design.md`.

## Restrições

- Sem carga Vercel enquanto liberação/elegibilidade do provedor não estiver comprovada.
- Sem dependências novas, segredos, escrita em banco, autenticação, envio de e-mail ou deploy.
- Preservar alterações preexistentes no checkout.

## Etapas

- [x] Criar validadores e motor com limite global de chamadas, drenagem, interrupção e métricas do gerador; testar respostas incorretas, erro HTTP, timeout, limite de chamadas e encerramento de etapas em loopback.
- [x] Criar comando com destino fixo, aquecimento, descoberta de perfil público, escalada e recuperação, salvando agregados mesmo se interrompido.
- [x] Executar testes do gerador e ensaio publicado; encerrar escalada ao atingir um limite.
- [x] Executar `npm.cmd run verificar`; documentar medições, limitações e pendência da meta em `docs/RETOMADA.md` e relatório dedicado.

Resultado: API medida até 50 clientes; dois HTTP 502 encerraram a escalada. A conta Vercel Hobby não tem liberação comprovada para carga. A meta de 50.000 pessoas permanece não validada; nenhum resultado de etapa não executada foi inferido.

Revisão: uma execução parcial não pode virar aprovação de capacidade; falhas não podem desaparecer dos percentis; clientes ociosos não podem ser contados como requisições em voo; JSON 200 inválido precisa contar como falha; interrupções precisam salvar evidência e encerrar processos.
