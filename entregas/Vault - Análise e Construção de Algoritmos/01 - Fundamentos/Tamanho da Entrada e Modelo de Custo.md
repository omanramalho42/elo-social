# Tamanho da Entrada e Modelo de Custo

Uma análise começa pela escolha do que será chamado de tamanho. Em um vetor, $n$ costuma ser a quantidade de elementos. Em um grafo, precisamos de dois parâmetros: $V$, número de vértices, e $E$, número de arestas. No [[Counting Sort]], $n$ não basta: o intervalo de valores $k$ também participa do custo.

O modelo RAM simplificado considera acesso a um índice, atribuição, soma e comparação de inteiros de tamanho fixo como operações de custo constante. Isso permite separar o raciocínio algorítmico do processador usado. Em Java, operações sobre `int` têm largura fixa, mas uma matriz com $n$ linhas e $n$ colunas possui $n^2$ posições: visitá-las não é uma única operação.

O número $N$ e o comprimento da sua representação não são a mesma coisa. Um inteiro positivo escrito em binário possui $\lfloor\log_2 N\rfloor+1$ bits. Portanto, um laço de $N$ repetições é linear no valor de $N$, mas pode ser exponencial no número de bits. Essa distinção explica a expressão pseudopolinomial em [[Problema da Mochila]] e [[Problema do Troco]].

## Exemplo de modelagem

Considere somar $n$ valores de um vetor. Há uma inicialização do acumulador, $n$ leituras, $n$ somas, $n$ atribuições do acumulador e operações de controle do laço. Se agrupamos uma iteração em uma constante $c>0$ e o preparo em $d$, obtemos $T(n)=cn+d$. Essa expressão é uma [[Função de Custo]]; o agrupamento não afirma que todas as instruções levam o mesmo número físico de nanossegundos.

Também precisamos decidir se o armazenamento da entrada entra na conta. Nas notas, espaço auxiliar exclui o vetor de entrada, mas inclui a pilha de chamadas e vetores temporários. Veja [[Complexidade de Espaço]] e [[Operação Fundamental]].

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
