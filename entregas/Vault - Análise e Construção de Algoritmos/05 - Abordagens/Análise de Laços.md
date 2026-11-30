# Análise de Laços

Analise um laço determinando a sequência de valores do contador, o número de iterações e o custo de cada uma. O comando usado, como `for` ou `while`, não determina a complexidade.

## Limite constante por iteração

```text
para i ← 0 até n - 1
    operação constante
```

O total é $\sum_{i=0}^{n-1}c=cn$. O teste ocorre $n+1$ vezes, mas isso também é linear. Dois laços desse tipo em sequência custam $cn+dn=(c+d)n$, não $n^2$.

## Limite dependente

```text
para i ← 1 até n
    para j ← 1 até i
        operação constante
```

O total é $c\sum_{i=1}^{n}i=cn(n+1)/2=\Theta(n^2)$. Usar simplesmente o máximo de $i$ fornece um limite superior quadrático, mas o somatório demonstra a contagem e o limite inferior.

## Progressão multiplicativa

```text
i ← n
enquanto i > 1
    i ← piso(i / 2)
```

Para $n=2^q$, os valores são $n,n/2,\ldots,1$ e existem $q$ atualizações. A equação $n/2^q=1$ dá $q=\log_2n$. Alterar a atualização para `i ← i - 2` produz aproximadamente $n/2$ iterações e custo linear, pois a diferença, em vez da razão, é constante.

## Interrupção e laços que compartilham estado

Um retorno antecipado exige separar casos, como na [[Busca Linear Iterativa]]. Em laços aninhados que usam um ponteiro monotônico compartilhado, esse ponteiro pode avançar no máximo $n$ vezes em toda a execução. Por exemplo:

```text
j ← 0
para i ← 0 até n - 1
    enquanto j < n e A[j] <= i
        j ← j + 1
```

Há $n$ incrementos possíveis de `j` no total, além de $n$ iterações externas e testes constantes por tentativa. Assim o custo é $O(n)$ e, por executar o laço externo integral, $\Theta(n)$, mesmo com dois laços sintaticamente aninhados. Veja [[Somatórios e Séries Harmônicas]] para a contagem $\sum\lfloor n/i\rfloor$.

Área: [[Abordagens de Programação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
