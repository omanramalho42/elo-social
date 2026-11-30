# Complexidade Linear

Um algoritmo é linear quando realiza uma quantidade de trabalho proporcional ao número de elementos, somada a custos fixos.

```text
soma ← 0
para i ← 0 até n - 1
    soma ← soma + A[i]
retorne soma
```

Há $n$ iterações, cada uma com custo constante $c>0$. O preparo e o retorno custam $d$. Logo,

$$T(n)=\underbrace{c+c+\cdots+c}_{n\text{ parcelas}}+d=cn+d.$$

Para $n\ge1$, $cn\le cn+d\le(c+d)n$, supondo $d\ge0$. Assim, pelos dois limites, $T(n)=\Theta(n)$.

Executar outra passagem não altera essa ordem. Se o primeiro laço custa $an$ e o segundo custa $bn$, a sequência custa $(a+b)n+d$. A duplicação do número de visitas muda a constante, não a dependência assintótica.

Na [[Busca Linear Iterativa]], o pior caso visita as $n$ posições e é linear. O melhor caso retorna após a primeira comparação e é constante. Portanto a expressão “a busca linear é linear” precisa indicar o caso analisado quando a precisão importa.

Uma redução por subtração também pode produzir custo linear. A recorrência $T(n)=T(n-1)+c$, $T(0)=d$, expande-se em $T(n)=d+cn$. Isso contrasta com a redução por divisão de [[Complexidade Logarítmica]].

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
