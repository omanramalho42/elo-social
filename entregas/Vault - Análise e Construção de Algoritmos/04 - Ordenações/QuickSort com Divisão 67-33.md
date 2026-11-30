# QuickSort com Divisão 67-33

Uma divisão aproximadamente 67/33 conserva uma fração fixa em cada lado: cerca de dois terços e um terço dos elementos restantes. A diferença para uma divisão $n-1$ e 0 é decisiva: aqui, até o maior filho tem tamanho limitado por uma fração constante estritamente menor que 1 do problema original.

Uma recorrência que retira o pivô é

$$T(n)=T(\lfloor2(n-1)/3\rfloor)+T(n-1-\lfloor2(n-1)/3\rfloor)+\Theta(n).$$

Para estudar a ordem, usamos o modelo contínuo $T(n)=T(2n/3)+T(n/3)+cn$. Arredondamentos e a remoção de um pivô por nó não alteram os limites a seguir.

## Caminhos mais curto e mais longo

Ao seguir sempre o filho maior, após $h$ níveis sobra $n(2/3)^h$. Igualar a 1 dá $(3/2)^h=n$ e $h=\log_{3/2}n$. Ao seguir sempre o filho menor, a igualdade $n(1/3)^h=1$ dá $h=\log_3n$. As duas alturas são $\Theta(\log n)$, pois as bases são constantes.

## Limite superior

Em um mesmo nível, os subproblemas são disjuntos e sua soma de tamanhos não excede $n$. Logo o custo agregado de particionar é no máximo $cn$, com constantes ajustadas. Há no máximo $O(\log_{3/2}n)$ níveis, mais um total linear de bases. Portanto,

$$T(n)\le c'n\log_{3/2}n+dn=O(n\log n).$$

## Limite inferior com níveis iniciais

No modelo contínuo, até aproximadamente $\log_3n$ níveis, mesmo o menor caminho ainda está ativo. A soma dos tamanhos por nível é $n$, de modo que esses níveis já custam $\Omega(n\log n)$.

Para justificar também a retirada do pivô e os arredondamentos, considere somente os primeiros $L=\lfloor\frac12\log_3n\rfloor$ níveis. O menor filho de um problema de tamanho $m$ tem pelo menos $m/3-1$ elementos. Repetindo essa desigualdade, o tamanho mínimo no nível $i$ é pelo menos $n/3^i-(1+1/3+\cdots)\ge n/3^i-3/2$. Para $i\le L$, isso é pelo menos $\sqrt n-3/2$, e nenhum caminho atingiu a base para $n$ grande. Até o nível $i$, retiramos menos que $2^i$ pivôs, logo a soma dos tamanhos ativos é ao menos $n-(2^i-1)$. Como $2^i\le3^i\le\sqrt n$, o custo do nível é pelo menos proporcional a $n-\sqrt n\ge n/2$ para $n\ge4$. Há $\Theta(\log n)$ desses níveis, provando $\Omega(n\log n)$.

Combinando os dois limites,

$$T(n)=\Theta(n\log n).$$

A constante pode ser maior que na divisão 50/50 porque a árvore tem caminhos mais longos. A ordem, entretanto, permanece a mesma. A versão clássica do [[Teorema Mestre]] não se aplica diretamente a dois tamanhos diferentes; a árvore resolve sem forçar uma forma inadequada. Compare com [[QuickSort com Divisão Desequilibrada]].

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
