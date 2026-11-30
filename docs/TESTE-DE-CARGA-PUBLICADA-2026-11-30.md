# Teste da API publicada — 30/11/2026

**A meta de 50.000 pessoas simultâneas sem erros não foi validada.** O ensaio parcial na API real encontrou dois HTTP 502 na primeira leva de 50 clientes HTTP. A escalada foi interrompida; nenhum nível de 100 a 50.000 foi executado. Não há base para aprovar essa capacidade nem para converter os clientes HTTP medidos em quantidade de pessoas suportadas.

## Evidências e ambiente

- [Relatório bruto agregado](diagnosticos/carga-publicada-2026-11-30T12-46-20-977Z.json).
- [Pré-condições, consultas isoladas e conferência dos painéis](diagnosticos/precondicoes-carga-2026-11-30.json).
- Execução: 30/11/2026, 09:46:20 a 09:48:37, America/Fortaleza; 136,56 segundos incluindo aquecimento, intervalos e recuperação.
- Destino da carga: `https://elo-social-api-jpbraga.onrender.com`, com consultas ao Supabase real. Sem credenciais locais, cookies, login, escrita, e-mails, migrações ou tráfego para serviços do mapa.
- Commit publicado confirmado no painel Render: `5ed63566751cb0c3735eb510d1673d5b818fc0e0`; deploy `dep-dc2ar5rrjlhs73f3s3dg`.
- Instância conferida no painel: **Free, 512 MB e 0,15 CPU**. O painel exige compute pago para exibir o histórico de uso de CPU e memória; essas séries não foram obtidas.
- Gerador separado do servidor: Windows, Node v22.23.5, 16 processadores lógicos, 16 GiB de RAM. Sem contratação ou mudança de plano.

## Escopo e restrição da Vercel

A Vercel CLI 66.6.0 (`teams ls --json`) identificou o plano **Hobby** da equipe correspondente ao `orgId` de `frontend/.vercel/project.json`. A [política oficial de testes de carga da Vercel](https://vercel.com/kb/guide/what-s-vercel-s-policy-regarding-load-testing-deployments), consultada nesta data, restringe os testes a Enterprise/liberação combinada previamente com o provedor. Essa liberação não foi comprovada. Por isso, **não foi executado teste de carga no frontend ou no proxy `/api` da Vercel**.

Foram feitas apenas quatro consultas sequenciais iniciais de disponibilidade: página inicial 200 (922 ms), saúde pelo frontend 200 (30.455 ms), saúde direta no Render 200 (477 ms) e catálogo pelo frontend 200 (960 ms). Os dois retornos da API via frontend identificaram a origem Render. A primeira demora é compatível com inicialização após inatividade do plano gratuito, mas sua causa não foi comprovada. A [documentação Render Free](https://render.com/docs/free) descreve suspensão por inatividade e ausência de escala para várias instâncias; isso não é uma medição de capacidade desta aplicação.

## Modelo e critérios

Clientes HTTP em laço fechado, uma chamada por vez e um segundo de pausa após a resposta. Em cada etapa, os clientes iniciam juntos; o pico de chamadas em voo é registrado separadamente. A sequência alterna dois GETs de catálogo (`/api/ongs?limite=100`) para cada GET do perfil público descoberto no aquecimento (`/api/ongs/41`). HTTP 200 só é sucesso com JSON e contrato válidos.

Janela pretendida: 30 segundos por etapa, com drenagem das chamadas iniciadas. Timeout: cinco segundos. Latência inclui conexão, espera, leitura e validação do corpo; percentis incluem sucessos e falhas. Vazão usa toda a duração, incluindo drenagem. Aquecimento e recuperação ficam fora das métricas de carga.

O ensaio para no primeiro erro de HTTP/transporte/contrato, P95 acima de dois segundos com ao menos 20 amostras, atraso P95 do gerador acima de 100 ms, memória livre abaixo de 1 GiB, 100 mil chamadas ou dez minutos. Não há novas tentativas para apagar falhas. Requisições já iniciadas são drenadas; por isso pode haver mais de uma falha ao parar no primeiro erro.

## Resultado medido

| Clientes HTTP | Pico em voo | Chamadas | Chamadas/s | P95 | Erros | Resultado da etapa |
|---:|---:|---:|---:|---:|---:|---|
| 1 | 1 | 23 | 0,77 | 401,62 ms | 0 | Janela concluída |
| 5 | 5 | 112 | 3,71 | 761,69 ms | 0 | Janela concluída |
| 10 | 10 | 225 | 7,45 | 686,49 ms | 0 | Janela concluída |
| 25 | 25 | 494 | 16,25 | 1.099,32 ms | 0 | Janela concluída |
| 50 | 50 | 50 | 18,60 | 2.579,60 ms | 2 (4%) | Parada no primeiro erro |

Total da carga: **904 chamadas, 902 HTTP 200 válidos e dois HTTP 502**. Houve também três consultas de aquecimento e duas de recuperação, todas aprovadas, contabilizadas separadamente. O maior nível que concluiu a janela sem erros foi 25 clientes HTTP, durante somente cerca de 30 segundos; isso não estabelece o limite de capacidade nem uma garantia de disponibilidade.

A etapa de 50 terminou após **2,688 segundos**, na primeira leva. Os dois 502 ocorreram no perfil público: 14 sucessos em 16 consultas de perfil. O catálogo retornou 34 sucessos em 34 consultas. A vazão dessa etapa curta não representa operação estável. Nenhuma falha de timeout, JSON ou contrato foi observada; o ajuste posterior do gerador para classificar timeout durante leitura do corpo não modifica estes resultados HTTP.

O gerador registrou RSS de até 87 MiB e pelo menos 8.063 MiB livres ao longo das etapas. O atraso P95 do event loop ficou entre 32,13 e 32,67 ms, abaixo da parada de 100 ms. Esses sinais não indicaram saturação do gerador, mas não eliminam todas as interferências de rede ou do computador.

## Recuperação e investigação

Três segundos após parar, saúde retornou **200 em 409,47 ms** e catálogo **200 em 472,76 ms**. O catálogo tinha quatro ONGs antes e depois. A rotina fez somente GETs; essa contagem é uma conferência de leitura, não uma auditoria integral do banco.

O painel Render confirmou a instância Free e o deploy Live do commit esperado. Em Application logs, Last hour, apareceram inicializações às 08:54:49 e 09:42:19; não apareceu erro de aplicação ou nova inicialização na janela do ensaio. A lista Events não mostrou falha associada ao ensaio. A ausência de mensagens não explica os 502. Sem métricas históricas de recursos e correlação das requisições, **a causa exata dos 502 permanece não determinada**. Não foi atribuída a falta de CPU, RAM, Supabase ou código por suposição, nem aplicada alteração funcional sem diagnóstico.

## Reproduzir intencionalmente

```powershell
npm.cmd run test:carga
npm.cmd run testar:carga:publicada -- --executar
```

O segundo comando usa **serviços reais**; não execute em paralelo com outro ensaio. O destino é fixo, os únicos métodos são GET e não há leitura de `.env.local`. Sem `--executar`, a rotina termina antes de enviar tráfego. Novos relatórios recebem um nome com timestamp em `docs/diagnosticos/`. Uma execução incompleta ou sem aprovação da meta retorna código não zero. O JSON local exibido na aba Desempenho continua sendo o ensaio isolado anterior e não foi substituído.

Validação local final: `npm.cmd ci` em backend e frontend; `npm.cmd run verificar` aprovado com **52 testes (30 backend, 10 frontend e 12 de carga)**, builds dos dois projetos e TypeScript. Os nove testes novos usam loopback e verificam conteúdo inválido, HTTP de erro, timeout inclusive durante leitura, limite global, drenagem, interrupção e insuficiência de amostragem. Nenhum teste automatizado envia carga à produção.

## O que falta para validar 50.000

É necessário resolver a elegibilidade/liberação do caminho Vercel ou disponibilizar outro ambiente autorizado equivalente ao publicado, dimensionar o servidor/banco e os geradores com base em telemetria e orçamento, e executar o cenário completo. A meta deve especificar ações e frequência por pessoa, perfis autenticados e duração sustentada. Por exemplo, 50.000 pessoas com uma chamada a cada 30 segundos representam aproximadamente 1.667 chamadas/s; isso é somente cálculo de demanda, **não carga executada**.

Não foram contratados recursos, mudadas proteções, criadas 50.000 contas ou abertas 50.000 sessões. Não houve commit, push ou deploy nesta tarefa. O suporte a 50.000 pessoas e a ausência de erros permanecem **não aprovados**.

## Atualização após melhoria do backend

Este documento preserva o primeiro ensaio. Em uma etapa posterior, o usuário pediu aumentar a capacidade; foi publicado cache das leituras públicas e executado novo ensaio. Com 50 clientes, 1.076 chamadas completaram a janela sem erro, P95 894,08 ms; com 100, nenhuma falha nas 121 chamadas observadas, mas P95 de 2.567,70 ms interrompeu a etapa após 2,902 s. A meta de 50.000 pessoas continua não validada. Código, validações, publicação e comparação estão em [DESEMPENHO-LEITURAS-PUBLICAS.md](DESEMPENHO-LEITURAS-PUBLICAS.md).
