# Complexidade Quadrática

A ordem quadrática surge quando o número de pares processados é proporcional a $n^2$.

```text
para i ← 0 até n - 1
    para j ← 0 até n - 1
        processe o par (i, j)
```

O primeiro laço tem $n$ iterações e o segundo também, para cada valor de `i`. O total é $\sum_{i=0}^{n-1}\sum_{j=0}^{n-1}1=n\cdot n=n^2$. Com trabalho constante por par, $T(n)=cn^2+an+d=\Theta(n^2)$.

## Laço triangular

```text
para i ← 0 até n - 2
    para j ← i + 1 até n - 1
        compare A[i] e A[j]
```

O número de comparações é $(n-1)+(n-2)+\cdots+1$. Se chamamos essa soma de $S$, a soma escrita ao contrário produz $2S=n+(n)+\cdots+n$, com $n-1$ parcelas. Logo,

$$2S=n(n-1),\qquad S=\frac{n(n-1)}2.$$

Para $n\ge2$, $n^2/4\le S\le n^2/2$. Portanto a contagem triangular também é $\Theta(n^2)$, apesar de visitar aproximadamente metade dos pares do primeiro exemplo.

Essa soma aparece no [[Selection Sort]], no pior caso do [[Bubble Sort]] e no pior caso do [[Insertion Sort]]. Dois laços aninhados, entretanto, não são prova automática de quadrático: os limites e a progressão devem ser examinados em [[Análise de Laços]].

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
