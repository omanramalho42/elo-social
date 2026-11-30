# Insertion Sort

O Insertion Sort mantém um prefixo ordenado e insere o próximo elemento na posição adequada desse prefixo. A chave é guardada em uma variável; os valores maiores são deslocados uma posição para a direita, abrindo espaço.

## Exemplo

Em `[5, 1, 4, 2]`, o prefixo inicial é `[5]`. Inserir 1 desloca 5 e produz `[1, 5, 4, 2]`. Inserir 4 desloca 5 e produz `[1, 4, 5, 2]`. Inserir 2 desloca 5 e 4, resultando em `[1, 2, 4, 5]`.

Antes da passagem $i$, o prefixo $[0,i-1]$ está ordenado e contém os mesmos elementos que possuía originalmente. Deslocar apenas valores maiores e inserir a chave mantém o prefixo $[0,i]$ ordenado e preserva seu conteúdo.

```text
para i ← 1 até n - 1
    chave ← A[i]; j ← i - 1
    enquanto j >= 0 e A[j] > chave
        A[j + 1] ← A[j]
        j ← j - 1
    A[j + 1] ← chave
```

```java
class InsertionSort {
    static void ordenar(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int chave = a[i];
            int j = i - 1;
            while (j >= 0 && a[j] > chave) {
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = chave;
        }
    }
}
```

O curto-circuito de `&&` impede acessar `a[-1]`. A comparação estrita `>` mantém elementos iguais na ordem original, tornando o algoritmo estável.

## Contagem de comparações

Contamos somente `a[j] > chave`. No melhor caso, o vetor está ordenado e cada passagem faz um teste falso, sem deslocamento. Há $n-1$ comparações para $n\ge1$, além de trabalho constante por passagem: $T_{\mathrm{melhor}}=\Theta(n)$.

No pior caso, o vetor está invertido com chaves distintas. Na passagem $i$, a chave é menor que todos os $i$ anteriores, e o laço faz $i$ comparações verdadeiras e $i$ deslocamentos. Quando $j=-1$, o teste de índice falha sem nova comparação de chaves. Portanto,

$$C_{\mathrm{pior}}(n)=D_{\mathrm{pior}}(n)=\sum_{i=1}^{n-1}i=\frac{n(n-1)}2.$$

Somar custos fixos das $n-1$ passagens mantém $\Theta(n^2)$.

## Inversões e caso médio

Cada deslocamento corrige uma inversão da chave com um elemento anterior. Assim, o total de deslocamentos é exatamente $I$, o número de inversões da entrada. Cada passagem acrescenta no máximo uma comparação de chaves falsa, então

$$I\le C\le I+n-1.$$

O tempo total inclui obrigatoriamente percorrer as $n$ posições e executar $I$ deslocamentos: $T(n)=\Theta(n+I)$. Isso explica a adaptação a vetores quase ordenados.

Em permutação uniforme de chaves distintas, $\mathbb E[I]=\binom n2/2=n(n-1)/4$. Logo, $\mathbb E[T]=\Theta(n+n(n-1)/4)=\Theta(n^2)$. Não é necessário confundir comparações de índices com comparações de chaves para chegar a esse resultado.

Não há recursão. O espaço auxiliar é $\Theta(1)$ e entradas de zero ou um elemento não executam passagens. Compare com [[Selection Sort]], que não se beneficia de poucas inversões, e [[Bubble Sort]], que também elimina inversões por movimentações locais.

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
