# Mensageria do EloSocial

Pedido: notificação interna para administradores quando chega nova ONG e para o gestor quando sua ONG é aprovada ou rejeitada. E-mails continuam exclusivamente no Supabase Auth. Referência: ZIP da aula, com Spring Boot, RabbitMQ e Kafka; adotar o fluxo produtor/fila/consumidor do exemplo RabbitMQ em Node.js.

Implementação prevista:

1. Migração aditiva 0003: eventos transacionais (outbox), notificações por destinatário, RLS e funções privadas para o worker. Sem recriar tabelas existentes, sem backfill de notificações antigas. Eventos gerados no banco na conclusão do cadastro e na mudança de situação.
2. Worker RabbitMQ: fila durável, publicação confirmada, consumo com confirmação após gravar, idempotência por evento/destinatário, reconexão e saída limpa. Broker indisponível não desfaz cadastro ou decisão; o evento permanece no banco.
3. API autenticada para listar e marcar como lida; consultas com sessão/RLS. Sininho na interface, atualização ao abrir e consulta periódica apenas com a página visível. Sem publicação arbitrária de eventos pelo navegador.
4. CloudAMQP Little Lemur gratuito, instância elo-social-notificacoes, região São Paulo. Criação foi acionada em 24/11, mas o navegador desconectou antes da confirmação: conferir existência antes de repetir. Credenciais somente no backend/Render, nunca em logs, Git ou interface.
5. Testar isolamento entre usuários, eventos/destinatários, leitura, repetição, perda de conexão e fluxo com registros temporários. Validar root verificar, interface e publicação antes de declarar entrega operacional.

Condições: broker precisa estar acessível e migração aplicada para funcionamento completo. O Render gratuito pode suspender o backend; o processamento retoma quando o serviço acorda. Não prometer entrega instantânea com a instância suspensa.
