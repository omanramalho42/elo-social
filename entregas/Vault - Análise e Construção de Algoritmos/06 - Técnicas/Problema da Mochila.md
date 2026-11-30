# Problema da Mochila

Na mochila 0/1, cada item $i$ tem peso inteiro positivo $w_i$ e valor não negativo $v_i$. Há capacidade inteira $W\ge0$, e cada item pode ser escolhido no máximo uma vez. Queremos maximizar o valor total sem ultrapassar a capacidade. Os vetores de pesos e valores têm o mesmo comprimento.

## Por que uma razão gulosa pode falhar

Considere itens $(peso,valor)$ iguais a $(10,60)$, $(20,100)$ e $(30,120)$, com capacidade 50. As razões são 6, 5 e 4. Escolher por razão pega os dois primeiros, ocupa 30 e obtém valor 160; o terceiro já não cabe. Escolher os itens de pesos 20 e 30 obtém valor 220, que é melhor.

Na mochila fracionária, pode-se tomar uma parte de um item. Nesse outro problema, a regra por razão é ótima: trocar peso de uma razão menor por peso disponível de uma razão maior nunca reduz o valor. Na versão 0/1, essa troca parcial é proibida, e a prova deixa de valer.

## Força bruta

Para cada item, compare não pegar com pegar, quando couber. O índice aumenta em ambas as chamadas, impedindo reutilizar o mesmo item.

```text
resolver(i, capacidade)
    se i = n: retorne 0
    sem ← resolver(i + 1, capacidade)
    se peso[i] > capacidade: retorne sem
    com ← valor[i] + resolver(i + 1, capacidade - peso[i])
    retorne máximo(sem, com)
```

No pior caso em que todas as escolhas cabem, $C(r)=2C(r-1)+1$ para $r$ itens restantes e $C(0)=1$. A expansão dá $1+2+\cdots+2^r=2^{r+1}-1$, portanto tempo $\Theta(2^n)$. A pilha guarda no máximo $n+1$ quadros e custa $\Theta(n)$.

## Programação dinâmica

Defina $M[i,c]$ como o maior valor obtido usando somente os primeiros $i$ itens e capacidade $c$. A base é $M[0,c]=0$. Para o item de índice $i-1$:

$$M[i,c]=\begin{cases}
M[i-1,c],&w_{i-1}>c,\\
\max\{M[i-1,c],\ v_{i-1}+M[i-1,c-w_{i-1}]\},&w_{i-1}\le c.
\end{cases}$$

Toda solução ou exclui o item ou o inclui uma única vez. Nos dois casos, o restante só pode usar os $i-1$ itens anteriores. Essa separação demonstra que a transição cobre todas as soluções viáveis e não duplica um item.

Para os itens $(2,3)$, $(3,4)$ e $(4,5)$ e capacidade 5, a tabela é:

| Itens disponíveis | $c=0$ | 1 | 2 | 3 | 4 | 5 |
|---|---:|---:|---:|---:|---:|---:|
| nenhum | 0 | 0 | 0 | 0 | 0 | 0 |
| primeiro | 0 | 0 | 3 | 3 | 3 | 3 |
| primeiros dois | 0 | 0 | 3 | 4 | 4 | 7 |
| todos | 0 | 0 | 3 | 4 | 5 | 7 |

A resposta 7 vem dos itens de pesos 2 e 3.

## Java com duas soluções equivalentes

Os contratos acima são pré-condições. Para evitar estouro da soma em `long`, valores de itens são armazenados como `int` não negativos; mesmo a soma de todos os valores de um vetor Java cabe em `long`. Dimensões devem caber na memória e `capacidade + 1` precisa ser representável como comprimento de vetor.

```java
class Mochila {
    static long forcaBruta(int[] pesos, int[] valores, int capacidade) {
        return escolher(pesos, valores, 0, capacidade);
    }

    private static long escolher(int[] pesos, int[] valores, int i, int capacidade) {
        if (i == pesos.length) return 0;
        long sem = escolher(pesos, valores, i + 1, capacidade);
        if (pesos[i] > capacidade) return sem;
        long com = valores[i] + escolher(pesos, valores, i + 1, capacidade - pesos[i]);
        return com > sem ? com : sem;
    }

    static long dinamica(int[] pesos, int[] valores, int capacidade) {
        int n = pesos.length;
        long[][] m = new long[n + 1][capacidade + 1];
        for (int i = 1; i <= n; i++) {
            for (int c = 0; c <= capacidade; c++) {
                m[i][c] = m[i - 1][c];
                if (pesos[i - 1] <= c) {
                    long com = valores[i - 1] + m[i - 1][c - pesos[i - 1]];
                    if (com > m[i][c]) m[i][c] = com;
                }
            }
        }
        return m[n][capacidade];
    }
}
```

## Tempo e memória da tabela

Existem $(n+1)(W+1)$ células, inicializadas com zero pela alocação em Java. Os laços calculam $n(W+1)$ estados não básicos, cada um com uma comparação de capacidade e no máximo uma adição e uma comparação de valores. Assim,

$$T(n,W)=\Theta((n+1)(W+1)),\qquad S(n,W)=\Theta((n+1)(W+1)).$$

Para $n,W\ge1$, ambos são $\Theta(nW)$. Os melhores e piores arranjos de valores têm essa mesma ordem nesta versão que percorre a tabela inteira. O custo é pseudopolinomial, pois a capacidade $W$ tem representação de apenas $\Theta(\log W)$ bits.

Guardar apenas a linha anterior permite reduzir o espaço a $\Theta(W)$, mas exige cuidado com a ordem de atualização caso se use uma única linha: percorrer capacidades de forma crescente pode permitir reutilizar um item e mudar o problema. A tabela completa foi mantida para tornar a dependência explícita e permitir reconstrução das escolhas comparando linhas consecutivas.

Veja [[Força Bruta]], [[Programação Dinâmica]] e [[Algoritmos Gulosos]] para comparar as técnicas e seus compromissos.

Área: [[Técnicas de Construção de Algoritmos]]. Navegação geral: [[Análise e Construção de Algoritmos]].
