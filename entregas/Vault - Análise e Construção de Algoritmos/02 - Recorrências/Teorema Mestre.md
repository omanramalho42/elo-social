# Teorema Mestre

O Teorema Mestre resolve uma família de recorrências de divisão e conquista:

$$T(n)=aT(n/b)+f(n),\qquad a\ge1,\quad b>1.$$

$a$ e $b$ são constantes, $f(n)$ é assintoticamente não negativa e a base tem custo constante positivo. Pisos e tetos usuais são permitidos sob as hipóteses regulares do modelo. Defina $p=\log_ba$. A quantidade de folhas é da ordem $n^p$; comparar $f(n)$ com essa função identifica onde o trabalho se concentra.

## Caso 1: folhas dominantes

Se existe $\varepsilon>0$ com $f(n)=O(n^{p-\varepsilon})$, então $T(n)=\Theta(n^p)$. A diferença deve ser polinomial. Em $T(n)=8T(n/2)+n^2$, temos $p=\log_2 8=3$ e $n^2=n^{3-1}$. Portanto $T(n)=\Theta(n^3)$.

A árvore explica: o nível $i$ custa $8^i(n/2^i)^2=n^2 2^i$. Há aproximadamente $\log_2n$ níveis; a soma geométrica cresce até ordem $n^3$, a mesma quantidade de folhas.

## Caso 2: equilíbrio por nível

Na forma clássica, se $f(n)=\Theta(n^p)$, então $T(n)=\Theta(n^p\log n)$. Em $2T(n/2)+n$, $p=1$ e cada nível custa $n$. Somar $\log_2n$ níveis dá $n\log_2n$.

Uma extensão útil permite $f(n)=\Theta(n^p\log^k n)$ para constante $k\ge0$. Então $T(n)=\Theta(n^p\log^{k+1}n)$. Não confunda essa extensão com a versão clássica restrita. Para $2T(n/2)+n\log n$, a soma dos níveis é $n\sum_{j=1}^{\log_2n}j=\Theta(n\log^2n)$.

## Caso 3: raiz dominante

Se $f(n)=\Omega(n^{p+\varepsilon})$ para algum $\varepsilon>0$ e existe uma constante $0<c<1$ tal que

$$a f(n/b)\le c f(n)$$

para $n$ suficientemente grande, então $T(n)=\Theta(f(n))$. A última exigência é a condição de regularidade. Para $2T(n/2)+n^2$, $p=1$ e $2(n/2)^2=n^2/2$; podemos usar $c=1/2$. O total é $\Theta(n^2)$.

## Quando não aplicar

A forma clássica não trata $T(n-1)$, subproblemas de tamanhos diferentes ou uma quantidade não constante de chamadas. Assim, ela não resolve diretamente Fibonacci, o QuickSort desequilibrado nem $T(2n/3)+T(n/3)+n$. Também $f(n)=n^p/\log n$ não se enquadra nos três casos clássicos: ser menor não é o mesmo que ser polinomialmente menor. Use [[Método da Expansão]], [[Método da Substituição]], [[Árvores de Recursão]] ou [[Somatórios e Séries Harmônicas]].

Área: [[Relações de Recorrência]]. Navegação geral: [[Análise e Construção de Algoritmos]].
