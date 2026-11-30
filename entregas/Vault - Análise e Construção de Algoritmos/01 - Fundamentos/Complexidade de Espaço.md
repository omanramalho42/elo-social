# Complexidade de Espaço

A complexidade de espaço mede a memória usada em função da entrada. Espaço total inclui o armazenamento da entrada; espaço auxiliar mede o armazenamento adicional. Neste Vault, as tabelas de algoritmos indicam espaço auxiliar, incluindo pilha de recursão e, quando indicado, vetor de saída.

Um algoritmo que usa apenas alguns índices e uma variável temporária ocupa $\Theta(1)$ espaço auxiliar: o número de variáveis não cresce com $n$. É o caso da [[Busca Binária Iterativa]] e das ordenações elementares apresentadas.

## Pilha não é número total de chamadas

Cada chamada recursiva mantém parâmetros, variáveis e endereço de retorno. Se cada quadro usa espaço constante e há $h$ chamadas simultaneamente ativas, a pilha custa $\Theta(h)$. Uma recursão linear tem $h=n+1$ e custo $\Theta(n)$. A busca binária recursiva tem $h\approx\log_2 n+1$ e custo $\Theta(\log n)$.

O Fibonacci ingênuo realiza exponencialmente muitas chamadas, mas elas não coexistem. Uma chamada termina antes de o programa completar o outro ramo. A profundidade máxima é linear, portanto sua pilha ocupa $\Theta(n)$, não $\Theta(2^n)$.

O [[MergeSort]] apresentado aloca um vetor auxiliar de $n$ posições uma única vez e utiliza pilha logarítmica. A soma é $\Theta(n)+\Theta(\log n)=\Theta(n)$. O [[HeapSort]] usa [[MaxHeapify]] iterativo, logo não adiciona pilha recursiva e mantém $\Theta(1)$ espaço auxiliar.

O [[QuickSort]] básico ocupa pilha proporcional à altura da sua árvore: $\Theta(\log n)$ em divisões equilibradas e $\Theta(n)$ no pior caso. Dizer apenas que o particionamento acontece no próprio vetor omite essa memória. Java não garante eliminação de chamadas de cauda, e recursões profundas podem causar `StackOverflowError`.

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
