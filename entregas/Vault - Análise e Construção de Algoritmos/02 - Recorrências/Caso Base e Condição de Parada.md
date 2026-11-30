# Caso Base e Condição de Parada

O caso base resolve uma entrada sem realizar novas chamadas. A condição de parada identifica quando esse caso se aplica. Uma recursão correta precisa, além de uma base, de uma medida que progrida em direção a ela. A base isolada não evita chamadas infinitas.

Na soma de um prefixo, usamos:

```text
soma(A, n)
    se n = 0
        retorne 0
    retorne A[n - 1] + soma(A, n - 1)
```

O contrato exige $0\le n\le\text{comprimento}(A)$. A medida é o inteiro não negativo $n$. A cada chamada não básica, ela diminui exatamente uma unidade; após $n$ passos chega a zero. A base devolve o elemento neutro da soma, e a chamada anterior acrescenta o último elemento do prefixo.

Se cada chamada não básica custa $c$ fora da recursão e a base custa $d$, a definição completa é

$$T(0)=d,\qquad T(n)=T(n-1)+c\quad(n>0).$$

Esquecer a base impede obter a constante terminal e pode esconder um algoritmo que nem termina. Usar `n = 0` mas aumentar `n` na chamada também não funciona.

Na [[Busca Binária Recursiva]], a medida é o comprimento do intervalo. Quando `esq > dir`, o intervalo é vazio e a resposta é `-1`. As próximas chamadas usam `meio - 1` ou `meio + 1`, excluindo a posição já examinada. Reutilizar `meio` sem esse cuidado pode manter um intervalo de uma posição indefinidamente.

A análise de término precede a resolução de [[Relações de Recorrência]]. Para entradas vazias, uma condição como `esq >= dir` pode ser adequada à ordenação, mas uma busca ainda precisa examinar o caso de um único elemento.

Área: [[Relações de Recorrência]]. Navegação geral: [[Análise e Construção de Algoritmos]].
