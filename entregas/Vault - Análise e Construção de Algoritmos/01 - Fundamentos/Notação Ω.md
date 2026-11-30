# Notação Ω

Escrevemos $f(n)\in\Omega(g(n))$ quando existem $c>0$ e $n_0$ tais que

$$0\le c\,g(n)\le f(n)\quad\text{para todo }n\ge n_0.$$

A notação expressa um limite inferior assintótico. Não significa automaticamente melhor caso. Por exemplo, o pior caso do [[Selection Sort]] é $\Omega(n^2)$; seu melhor caso também é $\Omega(n^2)$, pois o algoritmo compara todos os candidatos em cada passagem.

Para $f(n)=3n+7$, temos $f(n)\ge3n$ para $n\ge1$. Logo, $c=3$ e $n_0=1$ provam $f\in\Omega(n)$. Em conjunto com $f\in O(n)$, obtemos $f\in\Theta(n)$.

## Limite de uma implementação e limite de um problema

Uma implementação pode executar mais trabalho que o necessário. Já um limite inferior de um problema descreve o que qualquer algoritmo de um modelo precisa fazer em alguma entrada. Na ordenação por comparações com chaves distintas, uma árvore de decisão deve distinguir $n!$ permutações. Com altura $h$, uma árvore binária possui no máximo $2^h$ folhas; portanto $2^h\ge n!$ e $h\ge\log_2(n!)$.

Para $n\ge2$, os últimos aproximadamente $n/2$ fatores de $n!$ são pelo menos $n/2$. Então

$$n!\ge(n/2)^{n/2},\qquad \log_2(n!)\ge\frac n2\log_2(n/2)=\Omega(n\log n).$$

Também $n!\le n^n$, logo $\log_2(n!)\le n\log_2 n$. O limite informacional é da ordem $n\log n$. O [[Counting Sort]] explora chaves inteiras e não está restrito ao modelo de comparações entre pares de chaves.

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
