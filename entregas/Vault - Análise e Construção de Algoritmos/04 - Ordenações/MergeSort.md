# MergeSort

O MergeSort divide o vetor em duas metades, ordena cada uma e aplica [[Intercalação]] para reuni-las. É um exemplo de [[Divisão e Conquista]] em que o trabalho principal aparece na combinação das respostas.

## Exemplo completo

Para `[5, 1, 4, 2]`, dividimos em `[5, 1]` e `[4, 2]`. Cada metade se divide em elementos isolados. Intercalar `[5]` com `[1]` produz `[1, 5]`; intercalar `[4]` com `[2]` produz `[2, 4]`. A intercalação final escolhe 1, depois 2, depois 4 e finalmente copia 5, formando `[1, 2, 4, 5]`.

O argumento de correção é indutivo. Um intervalo de zero ou um elemento já está ordenado. Se as chamadas menores retornam metades ordenadas, a intercalação produz a união ordenada e preserva todos os elementos.

```text
mergeSort(A, esq, dir)
    se esq >= dir: retorne
    meio ← esq + piso((dir - esq) / 2)
    mergeSort(A, esq, meio)
    mergeSort(A, meio + 1, dir)
    intercale as duas metades usando um vetor auxiliar
```

## Java

O vetor auxiliar é criado uma única vez e reutilizado em todas as chamadas.

```java
class MergeSort {
    static void ordenar(int[] a) {
        int[] aux = new int[a.length];
        ordenarIntervalo(a, aux, 0, a.length - 1);
    }

    private static void ordenarIntervalo(int[] a, int[] aux, int esq, int dir) {
        if (esq >= dir) return;
        int meio = esq + (dir - esq) / 2;
        ordenarIntervalo(a, aux, esq, meio);
        ordenarIntervalo(a, aux, meio + 1, dir);
        intercalar(a, aux, esq, meio, dir);
    }

    private static void intercalar(int[] a, int[] aux, int esq, int meio, int dir) {
        int i = esq, j = meio + 1, k = esq;
        while (i <= meio && j <= dir) {
            if (a[i] <= a[j]) aux[k++] = a[i++];
            else aux[k++] = a[j++];
        }
        while (i <= meio) aux[k++] = a[i++];
        while (j <= dir) aux[k++] = a[j++];
        for (k = esq; k <= dir; k++) a[k] = aux[k];
    }
}
```

## Recorrência e desenvolvimento

Para $n>1$, a divisão cria partes de tamanhos $\lceil n/2\rceil$ e $\lfloor n/2\rfloor$. A intercalação escreve e copia todos os $n$ elementos. Assim,

$$T(n)=T(\lceil n/2\rceil)+T(\lfloor n/2\rfloor)+\Theta(n),\qquad T(1)=\Theta(1).$$

Para desenvolver o cálculo, tome $n=2^q$ e represente o custo linear por $cn$: $T(n)=2T(n/2)+cn$. Expandindo,

$$T(n)=4T(n/4)+2cn=8T(n/8)+3cn=2^rT(n/2^r)+rcn.$$

Com $r=q=\log_2n$, $2^r=n$ e $T(1)=d$, obtemos

$$T(n)=dn+cn\log_2n=\Theta(n\log n).$$

## Árvore e comparações

No nível $i<q$, existem $2^i$ problemas de tamanho $n/2^i$. O custo agregado é $2^ic(n/2^i)=cn$. Há $q$ níveis internos e $n$ folhas de custo constante. A árvore confirma o resultado e evidencia o custo da combinação.

Contando somente comparações entre chaves, a pior intercalação de $m$ elementos usa $m-1$. Para $n=2^q$, no nível $i$ a soma máxima é $2^i(n/2^i-1)=n-2^i$. Portanto,

$$C_{\mathrm{pior}}(n)=\sum_{i=0}^{q-1}(n-2^i)=nq-(2^q-1)=n\log_2n-n+1.$$

No melhor caso, cada par de metades iguais exige $m/2$ comparações, de modo que o nível custa $n/2$. Logo $C_{\mathrm{melhor}}=(n/2)\log_2n$ para potências de dois. Mesmo esse melhor caso é linearítmico, e copiar os elementos mantém o tempo da mesma ordem. Como toda entrada fica entre esses dois limites, o caso médio também é $\Theta(n\log n)$ para qualquer distribuição sobre entradas de tamanho $n$ nesta implementação.

O vetor auxiliar custa $\Theta(n)$ e a pilha $\Theta(\log n)$, somando espaço auxiliar $\Theta(n)$. O algoritmo é estável por escolher o elemento da esquerda no empate. Vetores vazios e unitários são aceitos. Diferentemente do [[QuickSort]], as metades não dependem da qualidade de um pivô.

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
