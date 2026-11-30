# QuickSort

O QuickSort escolhe um pivô, reorganiza o intervalo para separar valores segundo esse pivô e ordena os dois lados recursivamente. Sua [[Divisão e Conquista]] concentra o trabalho no [[Particionamento do QuickSort|particionamento]], enquanto o [[MergeSort]] concentra trabalho na combinação.

## Exemplo com Lomuto

Em `[5, 1, 4, 2]`, escolhemos o último elemento, 2. O particionamento compara 5 com 2 e não o move para a região menor; compara 1 com 2 e o move para a frente; compara 4 com 2 e não o move. Ao colocar o pivô na fronteira, obtemos `[1, 2, 4, 5]`, com pivô no índice 1.

O lado esquerdo tem somente 1 e já está resolvido. O lado direito `[4, 5]` usa pivô 5 e fica inalterado. O vetor desse exemplo ficou visualmente ordenado após a primeira partição, mas, em geral, os dois lados ainda precisam de ordenação.

```text
quickSort(A, esq, dir)
    se esq >= dir: retorne
    p ← particionar(A, esq, dir)
    quickSort(A, esq, p - 1)
    quickSort(A, p + 1, dir)
```

## Java completo

```java
class QuickSort {
    static void ordenar(int[] a) {
        intervalo(a, 0, a.length - 1);
    }

    private static void intervalo(int[] a, int esq, int dir) {
        if (esq >= dir) return;
        int p = particionar(a, esq, dir);
        intervalo(a, esq, p - 1);
        intervalo(a, p + 1, dir);
    }

    private static int particionar(int[] a, int esq, int dir) {
        int pivo = a[dir];
        int i = esq;
        for (int j = esq; j < dir; j++) {
            if (a[j] <= pivo) {
                trocar(a, i, j);
                i++;
            }
        }
        trocar(a, i, dir);
        return i;
    }

    private static void trocar(int[] a, int i, int j) {
        int temp = a[i]; a[i] = a[j]; a[j] = temp;
    }
}
```

O particionamento fixa uma ocorrência do pivô em sua posição definitiva e assegura que os valores à esquerda são menores ou iguais, e os da direita são maiores. A indução sobre o tamanho do intervalo comprova a correção: as chamadas menores ordenam as duas regiões e o pivô já separa seus valores.

## Da partição à recorrência

Em um intervalo de tamanho $n\ge2$, Lomuto faz exatamente $n-1$ comparações com o pivô e trabalho total $\Theta(n)$. Se o pivô deixa $s$ elementos à esquerda, restam $n-1-s$ à direita:

$$T(n)=T(s)+T(n-1-s)+\Theta(n),\qquad T(0),T(1)=\Theta(1).$$

Contando somente comparações com pivôs,

$$C(n)=C(s)+C(n-1-s)+(n-1),\qquad C(0)=C(1)=0.$$

A escolha do pivô altera $s$ e, portanto, a árvore inteira. As demonstrações estão separadas em [[QuickSort com Divisão 50-50]], [[QuickSort com Divisão 67-33]], [[QuickSort com Pivô Aleatório]] e [[QuickSort com Divisão Desequilibrada]].

O melhor caso tem divisões equilibradas e custa $\Theta(n\log n)$ para chaves distintas. Com pivô fixo e entrada em permutação uniforme de chaves distintas, a posição relativa do pivô é uniforme em cada subproblema, produzindo média $\Theta(n\log n)$. No pior caso, $s$ é sempre 0 ou $n-1$, e o custo é $\Theta(n^2)$.

O particionamento usa espaço constante; a pilha usa $\Theta(\log n)$ em divisões equilibradas e $\Theta(n)$ no pior caso. A versão básica pode esgotar a pilha em entradas grandes e desequilibradas. Não é estável. Aceita vetor vazio, mas muitos valores iguais são problemáticos: com `<=`, um vetor inteiramente igual gera sempre um lado de tamanho $n-1$. Aleatorizar o pivô não corrige esse caso da partição em dois grupos; uma partição em três grupos pode separar os iguais.

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
