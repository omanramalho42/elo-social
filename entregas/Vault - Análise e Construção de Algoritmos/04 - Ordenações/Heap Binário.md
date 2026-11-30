# Heap Binário

Um heap binário é uma árvore binária completa que satisfaz uma regra de prioridade. Completa significa que todos os níveis, exceto talvez o último, estão cheios; o último é ocupado da esquerda para a direita. Em um max-heap, cada pai tem valor maior ou igual ao de seus filhos. Em um min-heap, a desigualdade é invertida.

Um heap não é uma árvore de busca binária. Não existe a exigência de que todos os valores da esquerda sejam menores que os da direita. A propriedade local assegura o máximo na raiz do max-heap, mas não ordena uma travessia arbitrária.

## Representação em vetor

Para índice $i$ a partir de zero, o filho esquerdo é $2i+1$, o direito é $2i+2$ e, quando $i>0$, o pai é $\lfloor(i-1)/2\rfloor$. Um filho só existe quando seu índice é menor que o tamanho ativo do heap.

O vetor `[9, 7, 8, 2, 3, 4]` representa raiz 9, filhos 7 e 8, filhos de 7 iguais a 2 e 3 e filho esquerdo de 8 igual a 4. Cada pai domina seus filhos. Como a raiz domina seus descendentes por transitividade, 9 é o maior valor.

## Altura

A altura é a maior quantidade de arestas da raiz a uma folha. Um heap não vazio com altura $H$ contém todos os níveis anteriores ao último. Para alcançar o nível $H$, precisa de pelo menos $2^H$ nós; para preenchê-lo completamente, tem no máximo $1+2+\cdots+2^H=2^{H+1}-1$ nós. Logo,

$$2^H\le n\le2^{H+1}-1<2^{H+1}.$$

Tomando logaritmos, $H\le\log_2n<H+1$, portanto $H=\lfloor\log_2n\rfloor$. Esse resultado depende da forma completa; uma árvore binária arbitrária pode ter altura $n-1$.

As folhas têm índices de $\lfloor n/2\rfloor$ até $n-1$, totalizando $\lceil n/2\rceil$ posições. Todos os índices anteriores são nós internos. Isso explica por que a [[Construção do Heap]] começa em $\lfloor n/2\rfloor-1$.

O [[HeapSort]] usa um max-heap para colocar os máximos no final do vetor. A operação [[MaxHeapify]] restaura a propriedade depois de uma modificação na raiz de uma subárvore.

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
