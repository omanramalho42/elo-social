# Diagnóstico da capacidade — execução

Objetivo: obter evidência do componente que limita as chamadas e corrigir apenas causas verificadas. O teste anterior interrompeu uma primeira rajada de 100 clientes por P95 acima de dois segundos; não demonstrou capacidade sustentada nesse nível.

- [ ] Medir separadamente conexão/TLS e espera da resposta em lotes fixos de até 100 GETs da API própria no Render. Comparar conexões novas/reutilizadas, compressão e HTTP/2; não enviar carga Vercel. Limitar chamadas e prazo, preservar todos os erros e salvar somente agregados.
- [ ] Se isso não isolar a causa, instrumentar duração das leituras e métricas agregadas do processo/cgroup, acessíveis apenas à administração, sem segredos. Correlacionar CPU/throttling, memória, event loop e consultas com o teste.
- [ ] Aplicar correção sustentada pelas medições, se houver; testar contratos, acesso e limpeza, executar `npm.cmd run verificar`, publicar e conferir antes de nova carga progressiva.
- [ ] Documentar fatos, hipóteses ainda não confirmadas e níveis realmente executados em relatório e RETOMADA. Não converter um teste de transporte em número de pessoas.

Restrições: nenhuma compra/mudança de plano, segredo registrado, alteração de RLS, criação de contas ou escrita no banco real. Parar em falha/degradação persistente; comparações diagnósticas têm volume fixo e não prolongam sobrecarga.
