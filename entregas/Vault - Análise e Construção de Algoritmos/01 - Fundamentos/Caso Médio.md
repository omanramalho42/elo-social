# Caso Médio

O caso médio é uma esperança definida sobre uma distribuição de entradas. Se $p(x)$ é a probabilidade de entrada $x$, então

$$\mathbb E[T\mid n]=\sum_{x\in I_n}p(x)T(x),\qquad\sum_{x\in I_n}p(x)=1.$$

Não se calcula caso médio somando melhor e pior caso e dividindo por dois, salvo quando uma distribuição específica justificar essa igualdade.

## Busca linear

Suponha uma busca bem-sucedida e que cada posição seja igualmente provável. Encontrar o alvo na posição de índice $i$ exige $i+1$ comparações. Logo,

$$\mathbb E[C\mid\text{sucesso}]=\frac1n\sum_{j=1}^{n}j=\frac1n\frac{n(n+1)}2=\frac{n+1}{2}.$$

Se a probabilidade de ausência é $q$, a busca ausente custa $n$. Mantendo a distribuição uniforme condicionada ao sucesso,

$$\mathbb E[C]=qn+(1-q)\frac{n+1}2.$$

Mesmo com valores diferentes de $q\in[0,1]$, essa expressão fica entre aproximadamente $n/2$ e $n$: a ordem é linear. Distribuições muito concentradas na primeira posição podem produzir outra ordem, portanto a hipótese importa.

## Aleatoriedade interna

Em [[QuickSort com Pivô Aleatório]], podemos fixar a entrada e tomar a esperança sobre os sorteios de pivô. Isso é custo esperado de um algoritmo aleatorizado, não uma suposição de que o usuário entrega entradas aleatórias. Para chaves distintas e pivôs uniformes, a nota demonstra $\mathbb E[C_n]=2(n+1)H_n-4n=\Theta(n\log n)$.

Os dois tipos de esperança podem ser combinados, mas devem permanecer explícitos. Um custo esperado não elimina a possibilidade de uma execução de [[Pior Caso]].

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
