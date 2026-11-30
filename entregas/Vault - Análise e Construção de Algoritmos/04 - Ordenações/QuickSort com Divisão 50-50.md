# QuickSort com Divisão 50-50

Uma divisão 50/50 significa que, retirado o pivô, os dois subproblemas têm aproximadamente a mesma quantidade de elementos. A recorrência exata deve somar $n-1$ elementos, pois o pivô não volta à recursão:

$$C(n)=C(\lfloor(n-1)/2\rfloor)+C(\lceil(n-1)/2\rceil)+(n-1).$$

A forma simplificada do tempo é $T(n)=2T(n/2)+\Theta(n)$, com bases constantes. A diferença de uma unidade não muda a ordem assintótica.

## Árvore ideal e soma

Tomando $n=2^q$ no modelo simplificado, o nível $i$ possui $2^i$ intervalos de tamanho $n/2^i$. Cada partição custa proporcionalmente ao seu intervalo, então o trabalho agregado é $cn$. A base aparece em profundidade $q=\log_2n$. Portanto,

$$T(n)=\underbrace{cn+cn+\cdots+cn}_{q\text{ níveis}}+dn=cn\log_2n+dn=\Theta(n\log n).$$

A pilha contém um caminho por vez, com $\Theta(\log n)$ quadros. A árvore inteira tem quantidade linear de nós, mas esses nós não ficam todos simultaneamente na pilha.

## Uma contagem exata compatível com o pivô removido

Considere $n=2^q-1$, caso em que cada pivô pode deixar duas partes exatamente iguais. Defina $D_q=C(2^q-1)$. Temos $D_0=0$ e $D_q=2D_{q-1}+2^q-2$. No nível $i$, existem $2^i$ intervalos com $2^{q-i}-1$ elementos e cada partição faz $2^{q-i}-2$ comparações. Somando até os intervalos unitários:

$$\begin{aligned}
D_q&=\sum_{i=0}^{q-1}2^i(2^{q-i}-2)\\
&=\sum_{i=0}^{q-1}(2^q-2^{i+1})\\
&=q2^q-2(2^q-1)\\
&=(q-2)2^q+2.
\end{aligned}$$

Como $2^q=n+1$ e $q=\log_2(n+1)$,

$$C(n)=(n+1)\log_2(n+1)-2n=\Theta(n\log n).$$

Para $n=7$, o resultado é $8\cdot3-14=10$, que corresponde a 6 comparações na raiz, 2 em cada filho de tamanho 3 e zero nos intervalos unitários. O cálculo explicita por que a fórmula exata não deve fingir que o pivô permanece nas duas metades.

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
