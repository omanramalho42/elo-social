# QuickSort com Divisão Desequilibrada

A divisão extrema ocorre quando o pivô deixa zero elementos de um lado e $n-1$ do outro. Com último elemento como pivô em Lomuto, um vetor crescente e distinto produz esse padrão repetidamente. Um vetor inteiramente igual também o produz quando a comparação é `<=`.

## Recorrência e expansão

O tempo satisfaz $T(n)=T(n-1)+T(0)+\Theta(n)$. Absorvendo a base vazia no trabalho local, considere $T(n)=T(n-1)+cn+d$, com $T(1)=b$. Expandindo até a base,

$$\begin{aligned}
T(n)&=b+\sum_{j=2}^{n}(cj+d)\\
&=b+c\left(\frac{n(n+1)}2-1\right)+d(n-1)\\
&=\Theta(n^2).
\end{aligned}$$

Para comparações com o pivô, a recorrência exata é $C(n)=C(n-1)+(n-1)$, $C(1)=0$. Logo,

$$C(n)=\sum_{j=1}^{n-1}j=\frac{n(n-1)}2.$$

Em `[1, 2, 3, 4]`, o pivô 4 exige 3 comparações e deixa `[1,2,3]`. O pivô 3 exige 2; o pivô 2 exige 1. A soma é 6, sem qualquer troca que melhore a divisão.

## Forma da árvore e memória

A árvore contém um caminho longo de tamanhos $n,n-1,\ldots,1$. A profundidade é linear e a pilha do [[QuickSort]] recursivo básico custa $\Theta(n)$. Isso também pode provocar esgotamento de pilha antes de a execução terminar.

Uma divisão constante como 90/10 ainda é diferente: o maior filho tem tamanho $0{,}9n$, e uma quantidade logarítmica de reduções chega à base. O comportamento quadrático não deriva de qualquer assimetria; ele aparece quando a redução é pequena demais de maneira recorrente, como retirar apenas um elemento a cada passo.

Escolher pivôs aleatórios torna sucessivos extremos improváveis para chaves distintas e melhora a esperança, mas não elimina o pior caso. Para valores todos iguais, sortear posições nem sequer muda o padrão de Lomuto; uma partição em três grupos é a adaptação apropriada. Veja [[Escolha do Pivô]] e [[QuickSort com Pivô Aleatório]].

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
