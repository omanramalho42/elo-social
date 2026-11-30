# Retomada do EloSocial

## Recuperação de senha — pendência no Supabase Auth

O usuário recebeu o e-mail, mas o link terminou em localhost. Diagnóstico sem e-mail, com token explicitamente inválido: `/auth/v1/verify` recebeu `redirect_to=https://elo-social-web-jpbraga.vercel.app/redefinir-senha` e respondeu 303 para `http://localhost:3000/`. Nenhum token real foi usado ou registrado. Corrigir URL Configuration do Supabase: Site URL do frontend atual e Redirect URLs exatas para `/redefinir-senha` e `/confirmar-email`, preservando retornos locais necessários. O painel Supabase exigiu login; nenhuma configuração foi alterada. Após o ajuste, solicitar novo e-mail e validar no mesmo navegador.

## Publicação na conta própria — jpbraga-dev

Publicados via Vercel CLI, com autorização do usuário, dois projetos a partir das respectivas pastas locais:

- Site: `https://elo-social-web-jpbraga.vercel.app`, projeto `elo-social-web-jpbraga`.
- API: `https://elo-social-api-jpbraga.vercel.app`, projeto `elo-social-api-jpbraga`.

As três credenciais Supabase foram cadastradas no ambiente Production do backend após confirmação específica do usuário. A service role foi armazenada como Secret. URLs e chave anônima com prefixo NEXT_PUBLIC foram armazenadas como Config, conforme exigência da Vercel para esse prefixo. Nenhuma credencial foi exibida ou incluída no pacote de código; `.vercelignore` exclui arquivos de ambiente privados.

Verificações online aprovadas: site e `/catalogo` HTTP 200; saúde direta e pelo frontend com `{"situacao":"ok"}`; listagem com três instituições; recuperação com origem do novo site passou pela proteção e retornou 422 para corpo vazio, sem envio de e-mail. Navegador confirmou o catálogo com as três instituições. Login real e entrega de e-mails não foram repetidos nessa publicação. Retornos do Supabase Auth para o novo domínio precisam ser conferidos antes de validar confirmação/recuperação por e-mail real.

A integração do GitHub da nova conta não conseguiu vincular `omanramalho42/elo-social`. A publicação atual foi feita a partir do código local; não foi criada cópia do repositório. Pushes no GitHub ainda não publicam automaticamente nestes dois projetos. Para isso, o responsável pelo repositório deverá autorizar a integração apropriada. Os projetos CLI usam a pasta enviada como raiz (`.`), com framework definido no respectivo `vercel.json`.

## Novos endereços da hospedagem

O usuário informou `https://elo-social-backend.vercel.app` e `https://elo-social-frontend.vercel.app`. A consulta confirmou API `/api/ongs` e documentação `/docs` do novo backend com HTTP 200 e a origem do novo frontend aceita na recuperação (corpo vazio rejeitado por validação 422, sem envio de e-mail). O redirecionamento de páginas do backend para o frontend é previsto em `app/[[...caminho]]/page.tsx`.

O frontend publicado ainda encaminhava `/api` ao backend antigo removido, retornando `DEPLOYMENT_NOT_FOUND`. Os dois rewrites versionados e os endereços padrão do backend foram atualizados localmente para os novos domínios, junto dos exemplos e testes. Precisam ser enviados ao GitHub e publicados. A rota `/api/saude` do backend novo retornou 404 na consulta: confirmar que seu projeto está publicando o commit atual, que inclui essa rota. Não foi alterada configuração de Vercel nem de Supabase nesta etapa.

## Deploys separados no mesmo repositório

Conforme orientação do usuário, manter um único repositório com dois serviços independentes: Vite em `frontend/` e Next.js em `backend/`. Ambos possuem configuração Vercel, manifestos e locks próprios. A importação do frontend pelo ensaio do backend foi removida; o gerador de CNPJ temporário agora fica em `backend/rotinas/apoio/`.

Na Vercel, importar o mesmo repositório em dois projetos, com Root Directory `frontend` e `backend`, respectivamente. A configuração da raiz permanece apenas como compatibilidade para o frontend antigo. Se a API ganhar outro domínio, atualizar o encaminhamento no frontend e as URLs de ambiente do backend antes de testar autenticação. O README contém a tabela de configuração e a conferência via `/api/saude`. Nenhum projeto da Vercel foi criado ou alterado nesta etapa.

Verificação desta separação: gerador local de dados temporários conferido; nenhuma referência relativa entre as duas pastas encontrada; `npm run verificar` aprovado com 25 testes, build dos dois serviços e TypeScript do backend. O ensaio com escrita no Supabase não foi repetido para essa alteração de organização.

Registro de 11/11/2026 para permitir continuar o projeto sem depender do chat anterior.

## Contexto recuperado

Plataforma acadêmica de ONGs e projetos sociais de Fortaleza. O README contém instalação, regras de negócio, endpoints e publicação. O código usa React 18/Vite 5 no frontend, Next.js 14 no backend e Supabase para PostgreSQL e autenticação. Os perfis são visitante, gestor (`ong`) e administrador (`admin`).

Ponto inicial: branch `main`, commit `0bc5786`, sem alterações locais. O histórico de chats Codex disponível não trouxe o chat anterior; este documento foi reconstruído a partir do repositório e de verificações locais.

## Ambiente recuperado

- Inicialmente, apenas o Node do runtime do Codex estava disponível e o npm foi usado temporariamente para o primeiro diagnóstico.
- Ambiente permanente instalado para o usuário: Node 22.23.5 e npm 10.9.9 em `%LOCALAPPDATA%\Programs\EloSocial\node-v22.23.5-win-x64`, com PATH do usuário atualizado. Download obtido de `nodejs.org` e SHA256 conferido contra `SHASUMS256.txt`. Abra um novo terminal para carregar o PATH atualizado; não precisa reiniciar o PC.
- Dependências de frontend e backend instaladas com `npm ci`, preservando os locks.
- `backend/.env.local` configurado com o arquivo fornecido pelo usuário em 11/11/2026. O original em Downloads foi preservado. A cópia local usa `SITE_URL=http://localhost:3000` e `FRONTEND_URL=http://127.0.0.1:5173`. Nenhuma credencial foi registrada neste documento.
- O Git ignora `backend/.env.local`; diagnóstico atual aprovado com zero pendências. Em outra máquina, use o modelo e configure suas credenciais em arquivo privado.

Na raiz, `npm run diagnostico` aponta dependências e configuração ausentes sem exibir credenciais. `npm run verificar` executa testes, build do servidor, checagem de tipos e build da interface; para no primeiro erro. Nenhum desses comandos executa as rotinas de escrita no banco.

## Linha de base

- Backend: 15 testes aprovados (validação, origens e documentação OpenAPI).
- Frontend: 3 testes aprovados (máscaras e formatação).
- TypeScript do backend: aprovado.
- Build do frontend: aprovado.
- Build do backend: aprovado sem credenciais locais; isso valida compilação, não acesso ao banco.
- Comando conjunto `npm run verificar`: aprovado, incluindo os 18 testes, os dois builds e a checagem de tipos.
- Diagnóstico inicial: retornou código 1 conforme esperado. Após criar o modelo, as chaves ilustrativas continuam sendo sinalizadas como pendentes.
- Dependências reinstaladas e comando conjunto repetido com o Node/npm permanentes: aprovado.
- Após o fornecimento do arquivo de ambiente, API e interface foram iniciadas em sessões de terminal. Frontend em `http://127.0.0.1:5173`; API em `http://127.0.0.1:3000`. Inicialização confirmada, superando a pendência do ensaio anterior.
- Verificações HTTP aprovadas: interface e catálogo (200), encaminhamento `/api/openapi` pelo Vite (200), catálogo Supabase com três instituições (200), perfil público (200) e documentação `/docs` (200).
- Proteções verificadas sem sessão: `/api/auth/me`, `/api/painel` e `/api/admin/ongs` retornaram 401; filtro `pagina=0` retornou 422; POST com origem externa diretamente na API retornou 403. No desenvolvimento, o Vite reescreve Origin, por isso a checagem de rejeição de origem foi realizada diretamente na porta 3000.
- Chave administrativa validada por consulta somente de leitura à tabela `ongs`. Nenhum registro do banco foi criado, alterado ou removido nesta configuração.
- Login com conta real, envio de e-mail, operações autenticadas dos painéis e revisão visual no navegador: ainda não executados nesta retomada.

Passar nos testes atuais não comprova todos os comportamentos da aplicação.

## Pendências de dependências

Auditoria `npm audit` de 11/11/2026, antes de qualquer atualização:

| Projeto | Críticas | Altas | Moderadas | Baixas | Total de pacotes sinalizados |
|---|---:|---:|---:|---:|---:|
| Backend | 1 | 2 | 2 | 2 | 7 |
| Frontend | 0 | 4 | 1 | 0 | 5 |

Next.js foi classificado como crítico. Backend também sinalizou PostCSS, Zod, Supabase e ferramentas de desenvolvimento; frontend sinalizou React Router, Vite e esbuild. A auditoria inclui dependências transitivas e ferramentas; a exposição de cada alerta deve ser analisada. Os números podem mudar com o registro de novos avisos. Atualizações não foram aplicadas nesta preparação.

## Roteiro de revisão funcional

As verificações HTTP acima cobrem apenas parte do roteiro abaixo; a revisão completa de interface e fluxos autenticados continua pendente. Registre passos, resultado esperado, resultado obtido e evidência para cada falha.

| Área | Conferir |
|---|---|
| Mapa e catálogo | Apenas ONGs aprovadas; marcadores; filtros por nome, bairro e área; paginação; estados vazios e erro de conexão. |
| Perfil público | Dados, projetos, contatos, site e identificação inexistente. |
| Contas e sessão | Cadastro, confirmação de e-mail, login, logout, recarga da página e distinção entre gestor e admin. |
| Recuperação de senha | Solicitação, entrega real, retorno autorizado, link expirado e troca de senha. |
| Solicitação de ONG | Conta confirmada; CNPJ válido e único; validações; vínculo automático; situação pendente. |
| Painel do gestor | Sem ONG, pendente, rejeitada e aprovada; edição dos campos permitidos e isolamento entre contas. |
| Projetos | Criar, editar e remover; validação de campos; limites; bloqueio de acesso a outra ONG. |
| Administração | Listagem; aprovar com coordenadas; rejeitar com motivo; verificação institucional e vínculo de gestor. |
| Exclusão | Confirmação; remoção de ONG/projetos/conta; erros parciais; verificar somente com dados descartáveis. |
| Publicação | Encaminhamento `/api`, acesso direto às páginas, cookies, origens e URLs de retorno por ambiente. |

## Ordem para continuar

Conforme orientação posterior do usuário, preparar ferramentas e verificações primeiro e deixar o `.env` para o final. A instalação local e as verificações de compilação já foram concluídas.

1. Revisar o código e priorizar falhas sem depender do banco.
2. Tratar os alertas de dependências com versões compatíveis e repetir a verificação local.
3. Iniciar API e interface e revisar os fluxos públicos no navegador.
4. Validar contas, permissões e painéis com dados descartáveis. O ensaio `backend/rotinas/testar-fluxo.mjs` existe, mas cria/remove registros e usa conta de demonstração; leia-o antes de executar.
5. Validar e-mails reais e configuração da hospedagem.
6. Corrigir cada falha com reprodução e evidência de nova verificação, atualizando este arquivo.

Configuração e leitura do Supabase já confirmadas. Antes dos ensaios que alteram registros, confirmar qual banco é de teste e usar dados descartáveis.

## Comandos disponíveis

### Correção preparada para origem em produção

Em 11/11/2026 foi reproduzido, na hospedagem, o bloqueio 403 para a origem oficial do frontend em `/api/auth/recuperar-senha`; a origem do backend passou pela proteção e chegou à validação 422 usando corpo vazio, sem envio de e-mail.

O código local agora centraliza os endereços em `backend/biblioteca/enderecos.ts`. Quando uma variável de endereço está ausente, usa os domínios oficiais em produção e os locais em desenvolvimento. A proteção de origem, os links de confirmação/recuperação e o redirecionamento de páginas do backend usam a mesma configuração. Variáveis explícitas continuam tendo prioridade: uma variável preenchida incorretamente ainda precisa ser corrigida no ambiente de hospedagem.

Validação desta alteração: 17 testes do backend e checagem TypeScript aprovados, incluindo reprodução de produção sem `FRONTEND_URL`, rejeição de origens externas/ausentes e preservação de hospedagem alternativa. Não foi executado envio real de e-mail. Correção ainda não publicada; o usuário informou não ter acesso à Vercel. O deploy pode ocorrer pelo GitHub se a integração automática estiver configurada, ou pela pessoa responsável pela hospedagem. A versão hospedada não foi alterada.

Atualização: o commit `6785d3c` foi encontrado em `origin/main` com a correção e a preparação do ambiente. A compilação local do backend também passou. A consulta pública de status desse commit no GitHub mostrou `Vercel – elo-social` concluído e `Vercel – elo-social-6qwo` com falha de deploy (`dpl_6EirPy4CWTavzh3Ck8KpMXAhbP6o`). A API hospedada continua retornando 403 para o domínio oficial do frontend. A publicação automática existe, mas o backend corrigido ainda não entrou em produção. O motivo detalhado da falha não consta no status público; consultar os logs da Vercel com a conta responsável antes de atribuir uma causa.

Na raiz do repositório, em um novo terminal Windows:

```powershell
node --version
npm.cmd --version
npm.cmd run verificar
```

Para executar os serviços em dois terminais, quando chegar a etapa de configuração:

```powershell
npm.cmd run dev:api
```

```powershell
npm.cmd run dev:interface
```

Interface: `http://127.0.0.1:5173`. API: `http://localhost:3000`. Os comandos `.cmd` funcionam também em PowerShell com restrição de execução de scripts `.ps1`. O iniciador `INICIAR-ELOSOCIAL.cmd` agora confere npm e configuração antes de iniciar.

## Carga parcial na API publicada — 30/11/2026

O usuário pediu teste real com meta de ao menos 50.000 pessoas simultâneas e nenhum erro. **A meta não foi validada.** A Vercel CLI 66.6.0 confirmou plano Hobby da equipe do frontend; a política oficial consultada exige elegibilidade/liberação prévia para teste de carga, não comprovada nesta sessão. Nenhuma carga foi enviada ao frontend Vercel; apenas três consultas isoladas de disponibilidade, com HTTP 200. A primeira saúde via frontend levou 30.455 ms; a consulta direta seguinte levou 477 ms. O catálogo retornou quatro ONGs. A causa da demora inicial não foi confirmada.

Criada rotina independente `npm.cmd run testar:carga:publicada -- --executar`, somente GET no destino fixo `https://elo-social-api-jpbraga.onrender.com`, sem ler credenciais locais, receber URL externa, escrever no banco ou enviar e-mail. Descobre um perfil aprovado no aquecimento e mede catálogo/perfil, validando HTTP 200 e JSON. Clientes HTTP em laço fechado, pausa de um segundo após cada chamada e janela de 30 segundos por etapa; não são pessoas nem sessões autenticadas. Parada no primeiro erro, P95 > 2 s, limites do gerador ou orçamento. Relatórios separados em `docs/diagnosticos/`; preservado o relatório local anterior exibido na interface.

Ensaio de 09:46:20 a 09:48:37 (America/Fortaleza): 904 chamadas sob carga, 902 sucessos e dois HTTP 502. Níveis 1, 5, 10 e 25 concluíram sem erros; com 25 houve 494 chamadas, 16,25 req/s e P95 1.099,32 ms. A primeira leva de 50 clientes teve 48 HTTP 200 e dois HTTP 502 no perfil público, P95 2.579,60 ms; etapa encerrada após 2,688 s com drenagem. Níveis 100 a 50.000 não foram executados. Maior nível sem erro em 30 segundos não é limite de usuários suportados. Não houve timeout, contrato ou JSON inválido no ensaio. RSS máximo do gerador 87 MiB, pelo menos 8.063 MiB livres e atraso P95 até 32,67 ms; sem sinal de saturação nesses indicadores, mas não exclui todas as interferências.

Recuperação três segundos após a parada: saúde 200/409,47 ms e catálogo 200/472,76 ms, com as mesmas quatro ONGs públicas. Painel Render consultado somente para leitura confirmou Free, 512 MB, 0,15 CPU, deploy Live `dep-dc2ar5rrjlhs73f3s3dg` do commit `5ed6356`. Métricas históricas de uso de CPU/RAM exigem compute pago e não foram obtidas. Application logs da última hora não mostraram erro ou reinicialização durante o ensaio; Events não mostrou falha associada. A causa exata dos 502 permanece não determinada. Nenhuma alteração funcional, de plano, de proteção, de banco ou deploy foi aplicada para esconder ou contornar a falha.

Validação da rotina: nove testes novos em loopback para HTTP/JSON/contrato/timeout, timeout durante leitura do corpo, drenagem, limite global, interrupção e amostragem insuficiente. A classificação do timeout de leitura foi reforçada após iniciar o ensaio; isso não modifica seus resultados, que foram exclusivamente HTTP 502. `npm.cmd ci` nos dois diretórios e `npm.cmd run verificar` aprovados: 52 testes (30 backend, 10 frontend, 12 carga), duas compilações e TypeScript. Sem novo teste massivo após a falha. Relatório completo em `docs/TESTE-DE-CARGA-PUBLICADA-2026-11-30.md`, com agregados brutos e pré-condições. Para aprovar 50.000 faltam ambiente elegível/liberado, dimensionamento e observabilidade do servidor/banco/geradores, cenário de ações por pessoa e ensaio completo sustentado. Alterações preexistentes do checkout foram preservadas; nenhum commit, push ou recurso pago contratado nesta tarefa.

## Melhoria das leituras públicas — 30/11/2026

A pedido do usuário, otimizado o trabalho repetido de catálogo/perfil sem atribuir por suposição a causa dos 502 anteriores. Cliente Supabase anônimo reutilizado, sem cookies, renovação de sessão ou chave administrativa; filtros `status=aprovada` e RLS anônima preservados. Cache de JSON público no processo com TTL de cinco segundos após a conclusão, 128 entradas, 8 MiB UTF-8 e até 32 consultas distintas em andamento; consultas iguais compartilham a busca. Excesso retorna 503 com Retry-After 1; falhas/404 não são guardados e dados expirados não são servidos durante indisponibilidade. Deadline externo de quatro segundos e retries do SDK desativados somente nessas leituras, após teste demonstrar que as tentativas automáticas prolongavam a operação.

Sete pontos de alteração/exclusão de ONG, moderação e projetos invalidam o cache no mesmo processo. Invalidação ocorre antes da limpeza posterior da conta; uma consulta antiga não pode repovoar o cache. Sem cache de autenticação, painéis ou saúde e sem cache HTTP/CDN. Limitação: outras réplicas/alterações diretas no banco dependem de expiração local; não há invalidação distribuída. Cabeçalho X-EloSocial-Cache identifica HIT/MISS/COALESCED.

Comparação local isolada usando Next compilado e PostgREST sintético (100 ONGs, atraso 25 ms, quatro rajadas de 50 clientes): 200 GETs antes geraram 200 consultas; depois geraram duas, redução de 99%, com 200 respostas válidas em cada execução. Cookies/Authorization sintéticos de metade dos visitantes não chegaram ao banco público. A segunda rajada de cada rota teve 50 HIT e zero consultas. Evidências em `docs/diagnosticos/leituras-publicas-antes.json` e `leituras-publicas-depois.json`. Não mede produção, usuários humanos ou estabilidade prolongada.

O comparador exercitou também as sete escritas em simulador de Auth/PostgREST através das rotas compiladas: invalidação e versão nova confirmadas; nas duas exclusões, limpeza de conta propositalmente falhou (503) e perfil retornou 404. 401 sem sessão preservado em três rotas, 403 para gestor sintético na lista administrativa, escrita sem sessão recusada sem invalidar cache. Sem escrita no Supabase real, mudança de política/gatilho ou envio de e-mail. `npm.cmd ci` nos dois projetos e `npm.cmd run verificar` aprovados com 65 testes (43 backend, 10 frontend e 12 carga), ambos os builds e TypeScript. Revisão ai-debt-detector conferiu falhas, limites e limpeza. Detalhes e limites em `docs/DESEMPENHO-LEITURAS-PUBLICAS.md`. Publicação e nova medição real serão registradas após conferência; 50.000 pessoas continuam não validadas.

### Publicação da melhoria confirmada

Commit `9ef1939a7a626e7ba5b8f74622e6f1962ee8399e` enviado a origin/main, preservando fora do commit as alterações preexistentes em backend/package.json, lock, documentos e arquivos de outras tarefas. Render publicou automaticamente no deploy `dep-dc6nehi9lscs738nm570`: painel confirmou Deploy succeeded | Live, duração 1m9s, serviço ativo em 30/11/2026 às 10:18:03 (GMT-3). Sem mudança de plano ou nova credencial.

Conferência HTTP pública: saúde 200; catálogo quatro ONGs com MISS depois HIT; perfil 41 com MISS depois HIT; catálogo pelo frontend com HIT e origem Render; saúde pelo frontend 200. Todas mantiveram Cache-Control no-store e não emitiram Set-Cookie. Auth/me, painel e lista administrativa sem sessão continuaram 401. Somente consultas isoladas no frontend, sem carga Vercel. Evidência em `docs/diagnosticos/publicacao-leituras-publicas-2026-11-30.json`. O frontend não precisou de novo deploy para receber a melhoria do backend pelo rewrite existente.

### Novo ensaio real após a melhoria

Executado `npm.cmd run testar:carga:publicada -- --executar` de 10:18:41 a 10:21:30, America/Fortaleza, com o mesmo roteiro/critério do primeiro ensaio, somente GET público diretamente no Render. Relatório `docs/diagnosticos/carga-publicada-2026-11-30T13-18-41-247Z.json`, commit base `9ef1939`. Total de 2.170 chamadas de carga, todas aprovadas, sem HTTP de erro, timeout ou violação de contrato. Níveis 1, 5, 10, 25 e 50 concluíram as janelas de cerca de 30 segundos. Com 50: 1.076 chamadas, 35,65 req/s, P95 894,08 ms e zero erros. Antes, a primeira leva de 50 parou após 2,688 s com dois 502 e P95 2.579,60 ms. O maior nível que completou a janela dentro dos critérios passou de 25 para 50 clientes HTTP neste roteiro; isso não duplica uma capacidade comprovada de pessoas.

Com 100, as 121 chamadas tiveram sucesso, mas P95 2.567,70 ms interrompeu a etapa após 2,902 s; não foi aprovada estabilidade nesse nível. Níveis 250 a 50.000 não foram executados e `metaValidada` permanece false. O gerador chegou a RSS 100 MiB, com ao menos 8.351 MiB livres e atraso P95 máximo 33,39 ms; nenhum limite observado do gerador foi atingido. Sem métricas históricas de uso da CPU/RAM do servidor, não atribuir o gargalo restante a um componente específico. Recuperação: saúde 200/320,87 ms e catálogo 200/306,05 ms; quatro ONGs antes e depois. Sem escrita real no banco, autenticação massiva ou e-mail. O ganho é real neste cenário, mas não valida 50.000 pessoas ou o site inteiro pela Vercel. Comparação completa em `docs/DESEMPENHO-LEITURAS-PUBLICAS.md`.

## Instrumentação para diagnóstico — 30/11/2026

O usuário pediu comprovar o gargalo e corrigir se possível. Comparação finita no Render: 400 GETs públicos, todos HTTP 200. Cem conexões novas/gzip: P95 3.431,83 ms, TLS P95 74,44 ms e espera da resposta 3.131,16 ms, todas HIT. Cem reutilizadas/gzip: 3.188,10 ms; reutilizadas/identity: 2.785,33 ms, todas HIT; HTTP/2 já conectado: 2.756,89 ms. A demora persistiu sem consulta ao banco e sem handshake novo; isso enfraquece essas duas hipóteses, mas não isola sozinho CPU/filas/framework/rede do provedor. Agregados em `docs/diagnosticos/transporte-2026-11-30T13-52-28-897Z.json`.

Criado GET /api/admin/desempenho, com exigirAdministrador antes da coleta, sem alteração de RLS/papel. Retorna somente CPU/memória/event loop do processo, contadores do cache e cgroup v2/v1 visível; ausências ficam nulas. Não expõe ambiente, segredos, chaves do cache ou usuários; não reinicia contadores e não altera tabelas. Leituras públicas passaram a emitir Server-Timing app apenas para o trecho leitura/cache, sem alegar tempo de servidor inteiro. A coleta correlacionada guarda cookie somente em memória e faz logout local ao terminar; acesso da conta administrativa existente conferido com login/sessão/logout 200, sem registrar credenciais e sem e-mail.

Validação: npm run verificar passou com 73 testes (50 backend, 10 frontend, 13 carga), builds e TypeScript. Ensaio compilado em loopback confirmou métricas 401 visitante/403 gestor/200 administrador, sem cache, e preservou sete invalidações. Novo relatório local `leituras-publicas-instrumentado.json` separado; históricos antes/depois preservados. Metodologia e limites em `docs/DIAGNOSTICO-CAPACIDADE-2026-11-30.md`. Publicação e conclusão por métricas serão registradas após execução; ainda não foi atribuída a causa ao Render por suposição. Sem compra, mudança de plano, migração ou escrita em dados reais.

### CPU limitada em produção — evidência confirmada

Instrumentação publicada no commit `e72f31729f0e5f474e2812b36e827135aed43292`, conferido em /api/saude/detalhes; OpenAPI público passou a incluir /api/admin/desempenho. Executado diagnóstico correlacionado, com sessão administrativa existente somente para snapshots e carga pública anônima. Cookie mantido apenas em memória, logout local 200. Agregados e snapshots em `docs/diagnosticos/capacidade-2026-11-30T14-05-44-842Z.json`.

O cgroup v2 informou quota 15.000 µs/100.000 µs = 0,15 CPU e memória máxima 536.870.912 bytes (512 MiB). Baseline entre snapshots (10,904 s): uso do processo 0,00486 CPU/3,24% da quota, zero períodos limitados de 14 e zero consultas públicas. Com 10 clientes (20,843 s): 160 sucessos, P95 659,19 ms, uso 0,04739 CPU/31,60% da quota e 17/162 períodos limitados (10,49%). Com 50 (3,446 s entre snapshots): 71 sucessos, P95 2.153,28 ms, uso 0,12162 CPU/81,08% da quota e 26/32 períodos limitados (81,25%). Incremento throttled_usec e cpu.stat.local de 4.249.443 µs; não converter esse contador em percentual de parede. A carga de 50 foi interrompida por latência após 3,043 s; 100 não executado.

Memória final 138.784.768 bytes (132,36 MiB), OOM e OOM kills zero, sem reinicialização entre snapshots. Na última carga: 62 HIT, sete COALESCED e dois MISS; nenhuma falha de banco ou sobrecarga da fila. Helper público P50 0,01 ms e P95 182,05 ms; chamada completa P95 2.153,28 ms. O trecho externo ao helper inclui Next/filas/escrita/rede; não atribuir todo esse tempo à CPU. Há, porém, comprovação direta de limitação de CPU no Render sob carga, ausente no baseline. Vercel não participou do caminho medido. Esse é um gargalo confirmado, sem alegar causa exclusiva ou teto de pessoas.

Rodada com processo recém-publicado e aquecimento diferente da anterior: resultados de 50 variaram; ambas as evidências foram preservadas. 231 chamadas da carga, todas válidas, sem e-mail/escrita em tabelas de negócio. Não aplicado ajuste especulativo de SQL/permissões/memória nem mudança paga de plano. Para aumentar capacidade, considerar mais compute no Render ou reduzir/desviar CPU por chamada, e medir novamente. A meta de 50.000 pessoas permanece não aprovada. Relatório detalhado em `docs/DIAGNOSTICO-CAPACIDADE-2026-11-30.md`.
