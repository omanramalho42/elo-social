# Notação Θ

Escrevemos $f(n)\in\Theta(g(n))$ quando existem $c_1,c_2>0$ e $n_0$ tais que

$$0\le c_1g(n)\le f(n)\le c_2g(n)\quad(n\ge n_0).$$

Isso equivale a demonstrar simultaneamente $f\in O(g)$ e $f\in\Omega(g)$. Os limites prendem a função entre dois múltiplos constantes da mesma referência. A notação informa uma ordem justa, sem afirmar igualdade de valores.

Considere $f(n)=n(n-1)/2$, a quantidade de comparações do [[Selection Sort]]. Para $n\ge2$, $n-1\ge n/2$ e $n-1\le n$. Assim,

$$\frac{n^2}{4}\le\frac{n(n-1)}2\le\frac{n^2}{2}.$$

Podemos escolher $c_1=1/4$, $c_2=1/2$ e $n_0=2$, provando $\Theta(n^2)$.

Um erro comum é escrever $T(n)=\Theta(n\log n)$ depois de demonstrar apenas $T(n)\le cn\log n$. Essa desigualdade prova somente [[Notação O]]. É necessário justificar o limite inferior, por contagem inevitável, níveis da árvore, indução ou outro argumento.

Outro erro é misturar casos: $\Omega(1)$ no melhor caso e $O(n)$ no pior caso não formam uma demonstração de $\Theta(n)$ para uma única função. A [[Busca Linear Iterativa]] possui melhor caso $\Theta(1)$ e pior caso $\Theta(n)$; cada afirmação refere-se à sua própria função de custo.

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
