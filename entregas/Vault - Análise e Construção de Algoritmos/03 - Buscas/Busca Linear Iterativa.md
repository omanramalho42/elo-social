# Busca Linear Iterativa

A busca linear percorre as posições em ordem até encontrar o alvo ou esgotar o vetor. Não exige ordenação. A versão apresentada retorna a primeira ocorrência, o que define uma resposta única mesmo quando há repetições.

## Funcionamento e correção

Em `[7, 2, 9, 2]`, buscando 9, comparamos 7, depois 2 e depois 9. O retorno é o índice 2, após três comparações. Buscando 2, retornamos o índice 1. Buscando 5, comparamos as quatro posições e retornamos `-1`.

Antes da iteração de índice $i$, nenhuma posição menor que $i$ contém o alvo; caso contrário, o método já teria retornado. Se a comparação atual encontra o alvo, o índice é válido e é a primeira ocorrência. Se o laço termina, todas as posições foram rejeitadas e `-1` é correto.

```text
buscaLinear(A, alvo)
    para i ← 0 até comprimento(A) - 1
        se A[i] = alvo
            retorne i
    retorne -1
```

```java
class BuscaLinearIterativa {
    static int buscar(int[] a, int alvo) {
        for (int i = 0; i < a.length; i++) {
            if (a[i] == alvo) return i;
        }
        return -1;
    }
}
```

## Contagem de comparações e tempo

Contamos somente `a[i] == alvo`. Se a primeira ocorrência está no índice $p$, $C=p+1$. Se o alvo não existe, $C=n$. Para $n\ge1$, o melhor caso tem $C=1$ e tempo $\Theta(1)$; o pior tem $C=n$ e tempo $\Theta(n)$, pois cada comparação acompanha quantidade constante de trabalho.

No caso médio de sucesso com posição uniforme,

$$\mathbb E[C]=\frac{1+2+\cdots+n}{n}=\frac{n(n+1)}{2n}=\frac{n+1}2=\Theta(n).$$

Com probabilidade $q$ de ausência, sob a mesma hipótese condicional de sucesso, $\mathbb E[C]=qn+(1-q)(n+1)/2$. Sem distribuição declarada, não existe uma única fórmula de caso médio.

O código não é recursivo; não precisa de uma recorrência operacional. A contagem de um percurso completo poderia ser descrita por $C(n)=C(n-1)+1$, $C(0)=0$, cuja expansão dá $C(n)=n$. Essa descrição matemática não implica uso de pilha.

O vetor vazio realiza zero comparações entre chaves e retorna `-1` em tempo constante. O espaço auxiliar é $\Theta(1)$ para qualquer entrada. Compare a mesma lógica em [[Busca Linear Recursiva]] e a exigência de ordem em [[Busca Binária Iterativa]].

Área: [[Algoritmos de Busca]]. Navegação geral: [[Análise e Construção de Algoritmos]].
