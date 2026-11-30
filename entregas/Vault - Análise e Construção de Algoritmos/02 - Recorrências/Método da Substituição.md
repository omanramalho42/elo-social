# Método da Substituição

Na análise de recorrências, “método da substituição” costuma significar propor um limite e demonstrá-lo por indução. O nome não deve ser confundido com simplesmente expandir termos, assunto de [[Método da Expansão]]. A hipótese indutiva precisa incluir constantes e valer apenas para tamanhos menores que o atual.

## Prova de um limite superior

Seja $T(1)=d>0$ e $T(n)=2T(n/2)+an$, para potências de dois e $a>0$. Suspeitamos que

$$T(n)\le cn\log_2 n+dn.$$

Na base $n=1$, o lado direito é $d$, portanto a desigualdade vale. Suponha-a verdadeira para $n/2$. Substituindo:

$$\begin{aligned}
T(n)&\le2\left[c\frac n2\log_2(n/2)+d\frac n2\right]+an\\
&=cn(\log_2n-1)+dn+an\\
&=cn\log_2n+dn+(a-c)n.
\end{aligned}$$

Escolher $c\ge a$ torna o último termo não positivo. Isso fecha a indução e prova $O(n\log n)$. Manter $dn$ evita o problema de tentar acomodar a base positiva em $c\cdot1\cdot\log_2 1=0$.

## Prova do limite inferior

Propomos $T(n)\ge an\log_2n+dn$. A base é igualdade. Com a hipótese para $n/2$:

$$T(n)\ge2\left[a\frac n2\log_2(n/2)+d\frac n2\right]+an=an\log_2n+dn.$$

Assim temos $\Omega(n\log n)$; junto do limite superior, a ordem é $\Theta(n\log n)$.

## Fortalecer a hipótese

Para $T(n)=2T(n/2)+1$, tentar apenas $T(n)\le cn$ falha: a substituição resulta em $cn+1$. Não significa que o custo não seja linear. Tente $T(n)\le cn-1$. Então $2[c(n/2)-1]+1=cn-1$. A base exige $d\le c-1$, satisfeita com $c\ge d+1$. Um termo de folga pode ser indispensável para a prova.

Área: [[Relações de Recorrência]]. Navegação geral: [[Análise e Construção de Algoritmos]].
