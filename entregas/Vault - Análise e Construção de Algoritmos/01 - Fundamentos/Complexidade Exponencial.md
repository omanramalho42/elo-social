# Complexidade Exponencial

Um crescimento exponencial tem a forma $\Theta(a^n)$, com base constante $a>1$. Uma origem típica é criar dois subproblemas de tamanho $n-1$ e realmente resolver ambos.

```text
explorar(n)
    se n = 0
        retorne
    explorar(n - 1)
    explorar(n - 1)
```

Contando uma unidade por chamada, incluindo a base,

$$C(0)=1,\qquad C(n)=2C(n-1)+1.$$

No nível $i$, existem $2^i$ chamadas. A profundidade é $n$, então

$$C(n)=1+2+4+\cdots+2^n.$$

Multiplicando por 2 e subtraindo a soma original, $2C-C=2^{n+1}-1$. Consequentemente $C(n)=2^{n+1}-1=\Theta(2^n)$.

Esse pseudocódigo representa uma exploração sem poda de escolhas binárias, como incluir ou excluir cada item na força bruta da [[Problema da Mochila|mochila]]. A contagem não depende apenas de “haver recursão”: a [[Busca Binária Recursiva]] também é recursiva e tem custo logarítmico.

O [[Fibonacci]] ingênuo segue $T(n)=T(n-1)+T(n-2)+\Theta(1)$, não $2T(n-1)$. Seu custo justo é $\Theta(\varphi^n)$, com $\varphi=(1+\sqrt5)/2$, embora $O(2^n)$ seja um limite superior válido. A nota específica desenvolve essa diferença.

Um pequeno aumento em $n$ pode multiplicar muito o trabalho. Se o custo é exatamente $2^n$, aumentar $n$ em 10 multiplica o custo por $2^{10}=1024$, independentemente do tamanho inicial.

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
