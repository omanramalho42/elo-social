# HeapSort

O HeapSort transforma o vetor em um max-heap e retira repetidamente o maior elemento, colocando-o no final da parte ativa. Depende de [[Heap Binário]], [[MaxHeapify]] e [[Construção do Heap]]. Sua ordenação ocorre no próprio vetor, com fronteira entre o heap ativo e o sufixo já ordenado.

## Exemplo

Partindo de `[5, 1, 4, 2]`, a construção de baixo para cima corrige o nó 1, trocando 1 com 2: o max-heap é `[5, 2, 4, 1]`. A raiz 5 troca com a última posição: `[1, 2, 4 | 5]`. Corrigir a raiz da parte ativa produz `[4, 2, 1 | 5]`.

Retirar 4 dá `[1, 2 | 4, 5]`; corrigir o heap restante produz `[2, 1 | 4, 5]`. A última troca leva a `[1 | 2, 4, 5]`. A barra é somente a fronteira didática; não integra o vetor.

O max-heap garante que a raiz é o maior elemento ativo. Colocá-la no final preserva o sufixo ordenado e reduz o problema. Corrigir somente a nova raiz basta, pois as subárvores mantêm a propriedade de heap.

```text
construa um max-heap no vetor A
para fim ← n - 1 decrescendo até 1
    troque A[0] e A[fim]
    maxHeapify(A, tamanho = fim, raiz = 0)
```

## Java completo

```java
class HeapSort {
    static void ordenar(int[] a) {
        int n = a.length;
        for (int i = n / 2 - 1; i >= 0; i--) maxHeapify(a, n, i);
        for (int fim = n - 1; fim > 0; fim--) {
            trocar(a, 0, fim);
            maxHeapify(a, fim, 0);
        }
    }

    private static void maxHeapify(int[] a, int tamanho, int raiz) {
        while (raiz < tamanho / 2) {
            int esquerdo = 2 * raiz + 1;
            int direito = esquerdo + 1;
            int maior = esquerdo;
            if (direito < tamanho && a[direito] > a[esquerdo]) maior = direito;
            if (a[raiz] >= a[maior]) return;
            trocar(a, raiz, maior);
            raiz = maior;
        }
    }

    private static void trocar(int[] a, int i, int j) {
        int temp = a[i]; a[i] = a[j]; a[j] = temp;
    }
}
```

## Construção: limite ingênuo e limite justo

Existem aproximadamente $n/2$ nós internos. Atribuir $O(\log n)$ a cada correção fornece $O(n\log n)$, um limite superior válido, porém folgado. A maioria dos nós está perto das folhas e só pode descer poucos níveis.

O número de nós com altura pelo menos $h$ é $\lfloor n/2^h\rfloor$. O número de nós com altura exatamente $h$ não pode ser maior. O argumento detalhado de [[Construção do Heap]] limita a soma por uma constante vezes

$$n\sum_{h\ge1}\frac{h}{2^h}=2n.$$

O laço ainda visita $\lfloor n/2\rfloor$ nós internos, exigindo trabalho linear. Assim, construir de baixo para cima custa $\Theta(n)$, não apenas $O(n\log n)$.

## Custo da ordenação

Depois da construção, há $n-1$ extrações. Uma correção com $m$ elementos visita no máximo $\lfloor\log_2m\rfloor$ níveis e faz no máximo duas comparações de chaves por nível, mais uma constante. Portanto,

$$T(n)\le an+\sum_{m=1}^{n-1}(b\log_2m+c)\le an+b(n-1)\log_2n+c(n-1)=O(n\log n).$$

O limite inferior de ordenação por comparações é $\Omega(n\log n)$ no pior caso de chaves distintas, como demonstrado em [[Notação Ω]]. Como o HeapSort é uma ordenação por comparações, alguma entrada exige essa ordem. Juntando os limites, seu pior caso é $\Theta(n\log n)$.

Sob permutações uniformes de chaves distintas, tome $L=n!$ folhas na árvore de decisão. Menos de $2^d$ folhas podem aparecer antes da profundidade $d$. Com $d=\lfloor\log_2L\rfloor-1$, no máximo metade das entradas está antes desse nível. Portanto a profundidade média é pelo menos $d/2=\Omega(\log L)=\Omega(n\log n)$; o limite superior vale para todas as entradas. O caso médio é, assim, $\Theta(n\log n)$ nesse modelo. Não usamos a afirmação incorreta de que toda extração sempre percorre toda a altura.

Com repetições e parada antecipada no MaxHeapify, o melhor caso desta implementação é $\Theta(n)$: em um vetor com todos os valores iguais, cada correção para após trabalho constante, e ainda há $n-1$ extrações. Isso não contradiz o pior caso linearítmico para chaves distintas.

O MaxHeapify é iterativo; índices e temporários ocupam $\Theta(1)$ espaço auxiliar. O método não é estável: a troca da raiz com o fim pode inverter elementos de mesma chave. Entradas vazias e unitárias são aceitas.

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
