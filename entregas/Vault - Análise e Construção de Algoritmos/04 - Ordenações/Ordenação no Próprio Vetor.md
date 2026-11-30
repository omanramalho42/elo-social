# Ordenação no Próprio Vetor

Ordenar no próprio vetor significa usar o armazenamento da entrada para organizar os elementos. Na acepção estrita adotada aqui, uma ordenação in-place usa $O(1)$ espaço auxiliar, incluindo o controle necessário à execução. Algumas referências usam uma convenção mais flexível que admite uma pilha logarítmica; por isso, sempre declare o espaço, além do rótulo.

O [[Selection Sort]], o [[Bubble Sort]] e o [[Insertion Sort]] mantêm apenas alguns índices e um temporário. O [[HeapSort]] apresentado também usa apenas esse armazenamento, pois seu MaxHeapify é iterativo. Em cada caso, a quantidade de variáveis não depende de $n$, fornecendo $\Theta(1)$ espaço auxiliar.

O [[QuickSort]] particiona dentro da entrada, mas a versão recursiva mantém quadros na pilha. A altura equilibrada é logarítmica e o pior caminho é linear. Portanto, é preciso registrar $\Theta(\log n)$ em divisões equilibradas e $\Theta(n)$ no pior caso, sem omitir a pilha pelo fato de as trocas ocorrerem no próprio vetor.

O [[MergeSort]] com vetor auxiliar ocupa $\Theta(n)$ memória adicional: são $n$ posições temporárias mais uma pilha logarítmica. O [[Counting Sort]] apresentado cria $k$ contadores e uma saída de $n$ posições, totalizando $\Theta(n+k)$.

O espaço auxiliar afeta o tamanho das entradas que cabem na máquina. Ele deve ser considerado junto do tempo e da [[Estabilidade]], pois escolher o algoritmo mais adequado depende dos requisitos concretos. Veja [[Complexidade de Espaço]].

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
