# Algoritmos de Ordenação

Ordenar reorganiza elementos segundo uma chave. Nesta área, cada uma das sete ordenações possui explicação contínua, um vetor pequeno acompanhado passo a passo, pseudocódigo, Java e desenvolvimento matemático do custo. As implementações usam inteiros para concentrar a atenção no algoritmo.

## Algoritmos completos

As ordenações elementares são [[Selection Sort]], [[Bubble Sort]] e [[Insertion Sort]]. Elas tornam visíveis as somas triangulares, as trocas e os deslocamentos. As ordenações [[MergeSort]], [[HeapSort]] e [[QuickSort]] desenvolvem estruturas e árvores que permitem tempo linearítmico em situações especificadas. O [[Counting Sort]] explora o domínio inteiro e depende tanto de $n$ quanto de $k$.

| Algoritmo | Melhor tempo | Médio sob permutação uniforme de chaves distintas | Pior tempo | Espaço auxiliar | Estável nesta versão |
|---|---|---|---|---|---|
| Selection Sort | $\Theta(n^2)$ | $\Theta(n^2)$ | $\Theta(n^2)$ | $\Theta(1)$ | não |
| Bubble Sort com parada | $\Theta(n)$ | $\Theta(n^2)$ | $\Theta(n^2)$ | $\Theta(1)$ | sim |
| Insertion Sort | $\Theta(n)$ | $\Theta(n^2)$ | $\Theta(n^2)$ | $\Theta(1)$ | sim |
| MergeSort | $\Theta(n\log n)$ | $\Theta(n\log n)$ | $\Theta(n\log n)$ | $\Theta(n)$ | sim |
| HeapSort iterativo | $\Theta(n)$ com todos iguais | $\Theta(n\log n)$ | $\Theta(n\log n)$ | $\Theta(1)$ | não |
| QuickSort de dois grupos | $\Theta(n\log n)$ | $\Theta(n\log n)$ | $\Theta(n^2)$ | pilha até $\Theta(n)$ | não |
| Counting Sort, $n>0$ | $\Theta(n+k)$ | $\Theta(n+k)$ para domínio fixado | $\Theta(n+k)$ | $\Theta(n+k)$ com saída | sim |

As fórmulas assintóticas valem para tamanhos crescentes; intervalos de zero ou um elemento são tratados no código. O melhor caso linear do HeapSort usa repetições, enquanto a coluna média assume chaves distintas. Para Counting Sort, a ordem independe da distribuição das chaves no mesmo domínio, inclusive com repetições. Para QuickSort aleatório, a esperança sobre pivôs é tratada separadamente em sua nota.

## Estruturas e operações auxiliares

[[Heap Binário]], [[MaxHeapify]] e [[Construção do Heap]] sustentam o HeapSort. [[Intercalação]] sustenta o MergeSort. [[Particionamento do QuickSort]] e [[Escolha do Pivô]] sustentam o QuickSort.

As divisões do QuickSort são desenvolvidas em [[QuickSort com Divisão 50-50]], [[QuickSort com Divisão 67-33]], [[QuickSort com Divisão Desequilibrada]] e [[QuickSort com Pivô Aleatório]]. Essas páginas demonstram como árvores diferentes mudam o custo, sem misturar esperança e pior caso.

[[Estabilidade]] explica a ordem relativa de registros iguais. [[Ordenação no Próprio Vetor]] explicita o papel da pilha e da memória temporária. O limite inferior do modelo de comparações é demonstrado em [[Notação Ω]].

Navegação geral: [[Análise e Construção de Algoritmos]]. Buscas ficam separadas em [[Algoritmos de Busca]].
