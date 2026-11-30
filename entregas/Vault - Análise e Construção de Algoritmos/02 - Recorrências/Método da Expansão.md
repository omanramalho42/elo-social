# Método da Expansão

O método da expansão substitui repetidamente a recorrência por ela mesma até revelar um padrão. Ele sugere uma solução e, quando a expansão alcança exatamente a base, também fornece uma derivação completa. A [[Método da Substituição|substituição por indução]] pode confirmar um limite inferido.

## Redução de uma unidade com trabalho crescente

Considere $T(1)=d$ e $T(n)=T(n-1)+cn$, para $n\ge2$. Expandindo:

$$\begin{aligned}
T(n)&=T(n-2)+c(n-1)+cn\\
&=T(n-3)+c(n-2)+c(n-1)+cn\\
&=T(n-r)+c\sum_{j=0}^{r-1}(n-j).
\end{aligned}$$

A base aparece quando $n-r=1$, ou seja, $r=n-1$. Portanto,

$$T(n)=d+c\sum_{i=2}^{n}i=d+c\left(\frac{n(n+1)}2-1\right)=\Theta(n^2).$$

Não basta contar a profundidade $n$: o custo por chamada varia com o tamanho restante.

## Divisão em duas partes

Para $n=2^q$, $T(1)=d$ e $T(n)=2T(n/2)+cn$:

$$\begin{aligned}
T(n)&=2[2T(n/4)+c(n/2)]+cn=4T(n/4)+2cn\\
&=8T(n/8)+3cn\\
&=2^rT(n/2^r)+rcn.
\end{aligned}$$

Na base, $r=\log_2 n$ e $2^r=n$. Logo,

$$T(n)=nd+cn\log_2 n=\Theta(n\log n).$$

## Uma metade com trabalho linear

Se $T(n)=T(n/2)+cn$, então

$$T(n)=d+cn\left(1+\frac12+\frac14+\cdots+\frac1{2^{q-1}}\right).$$

A soma geométrica vale $2(1-2^{-q})$. Como $2^{-q}=1/n$, obtemos $T(n)=d+2cn-2c=\Theta(n)$. Embora a profundidade seja logarítmica, o trabalho local decresce geometricamente; multiplicar $n$ por $\log n$ seria uma superestimação.

Área: [[Relações de Recorrência]]. Navegação geral: [[Análise e Construção de Algoritmos]].
