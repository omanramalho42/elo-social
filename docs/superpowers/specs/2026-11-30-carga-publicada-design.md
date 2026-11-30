# Ensaio de carga da API publicada

Pedido: medir a aplicação publicada com meta de pelo menos 50.000 usuários simultâneos e nenhum erro. O usuário pediu execução sem uma rodada de perguntas; as escolhas abaixo são técnicas, não aprovações de capacidade.

## Abordagens

- Repetir o simulador existente: reproduzível, mas não mede produção. Não atende ao pedido.
- Carregar todo o caminho Vercel → Render → Supabase: seria o alvo adequado, mas a política consultada da Vercel exige elegibilidade Enterprise/liberação prévia, não comprovadas nesta sessão. Não executar carga nesse domínio.
- Medir separadamente a API própria no Render: mede rede pública, TLS, servidor e consultas reais ao Supabase. Escolha para obter evidência parcial, sem apresentar o resultado como aprovação do site completo.

## Desenho

Gerador Node.js sem dependências novas, destino HTTPS fixo da API atual, somente GET de catálogo e perfil de ONG aprovada descoberta no aquecimento. Clientes HTTP em laço fechado, uma chamada por vez e pausa de um segundo após cada resposta. Esses clientes não são pessoas, sessões autenticadas nem conexões persistentes simultâneas. Registrar também pico efetivo de requisições em voo.

Níveis pretendidos: 1, 5, 10, 25, 50, 100, 250, 500, 1.000, 2.500, 5.000, 10.000, 25.000 e 50.000 clientes, 30 segundos por nível. Parar no primeiro erro HTTP, transporte, JSON ou contrato; P95 acima de 2 segundos; atraso do gerador acima de 100 ms; memória livre abaixo de 1 GiB; 100 mil chamadas; dez minutos; interrupção manual. Drenar chamadas já iniciadas e registrar resultados parciais. Não desativar proteções de provedores nem retentar chamadas falhadas para esconder erros.

Separar aquecimento, carga e recuperação. A latência medida inclui conexão, espera e leitura/validação do corpo. Publicar somente agregados/status, nunca corpos, cookies, tokens ou configuração privada. Não substituir o relatório local mostrado na interface. Não alterar aplicação, banco, contas, RLS ou hospedagem.

## Critério e limites

Zero falhas é o critério observado do ensaio, não promessa de ausência futura de erros. Pelo menos 20 amostras por etapa para avaliar P95. Falha encerra escalada; nível não executado não tem resultado. Mesmo chegar a 50.000 clientes na API não aprova 50.000 pessoas no site completo. Sem telemetria do servidor/banco, não atribuir gargalo a um componente. A liberação do provedor e geradores dimensionados continuam necessários para o ensaio completo.
