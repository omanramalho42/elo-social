# Notação O

Sejam $f$ e $g$ funções não negativas para entradas suficientemente grandes. Escrevemos $f(n)\in O(g(n))$ quando existem constantes $c>0$ e $n_0$ tais que

$$0\le f(n)\le c\,g(n)\quad\text{para todo }n\ge n_0.$$

Trata-se de um limite superior assintótico. Ele não é sinônimo de pior caso: podemos dar um limite superior para uma função de melhor caso, para uma esperança ou para um pior caso. A função analisada deve ser nomeada.

## Demonstração por constantes

Para $f(n)=3n+7$ e $n\ge1$, temos $7\le7n$. Assim,

$$3n+7\le3n+7n=10n.$$

Escolhendo $c=10$ e $n_0=1$, provamos $f\in O(n)$. Também é verdade que $f\in O(n^2)$, pois $n\le n^2$ para $n\ge1$. O segundo limite é menos informativo: um limite superior pode ser folgado.

Para provar que $n^2\notin O(n)$, suponha que existisse $c$ com $n^2\le cn$ para todo $n\ge n_0$. Dividindo por $n>0$, obteríamos $n\le c$ para entradas arbitrariamente grandes. Escolher $n>\max(c,n_0)$ contradiz essa exigência.

Quando há também um limite inferior proporcional, a conclusão mais precisa é [[Notação Θ]]. Use [[Notação Ω]] para expressar apenas o limite inferior.

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
