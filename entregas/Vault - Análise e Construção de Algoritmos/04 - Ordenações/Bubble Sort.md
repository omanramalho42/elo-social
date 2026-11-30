# Bubble Sort

O Bubble Sort compara vizinhos e troca aqueles que estão em ordem invertida. Ao percorrer o vetor da esquerda para a direita, o maior valor da parte ativa chega ao final. A implementação reduz essa parte a cada passagem e encerra quando uma passagem não faz trocas.

## Exemplo e correção

Em `[5, 1, 4, 2]`, a primeira passagem produz sucessivamente `[1, 5, 4, 2]`, `[1, 4, 5, 2]` e `[1, 4, 2, 5]`. O 5 fica definitivo. A segunda passagem compara 1 com 4 e troca 4 com 2, produzindo `[1, 2, 4, 5]`. A terceira não troca e encerra.

Após cada passagem, o maior elemento ainda ativo ocupa sua posição final. Se não há trocas, todos os pares adjacentes da parte ativa estão em ordem; junto do sufixo já resolvido, o vetor inteiro está ordenado.

```text
para fim ← n - 1 decrescendo até 1
    trocou ← falso
    para j ← 0 até fim - 1
        se A[j] > A[j + 1]
            troque A[j] e A[j + 1]
            trocou ← verdadeiro
    se não trocou: pare
```

```java
class BubbleSort {
    static void ordenar(int[] a) {
        for (int fim = a.length - 1; fim > 0; fim--) {
            boolean trocou = false;
            for (int j = 0; j < fim; j++) {
                if (a[j] > a[j + 1]) {
                    int temp = a[j];
                    a[j] = a[j + 1];
                    a[j + 1] = temp;
                    trocou = true;
                }
            }
            if (!trocou) break;
        }
    }
}
```

## Melhor e pior caso

Em um vetor já ordenado de $n\ge2$ elementos, a primeira passagem faz $n-1$ comparações e nenhuma troca. O sinalizador encerra o método; o tempo é $\Theta(n)$. A versão sem sinalizador, que sempre faz todas as passagens, não tem esse melhor caso linear.

Em ordem inversa com chaves distintas, todas as passagens são necessárias. A contagem é

$$C_{\mathrm{pior}}(n)=(n-1)+(n-2)+\cdots+1=\frac{n(n-1)}2=\Theta(n^2).$$

O código faz exatamente essa quantidade de trocas no vetor invertido. O restante do trabalho é limitado por uma constante por comparação e por passagem, logo o limite vale para o tempo completo.

## Caso médio por inversões

Uma inversão é um par de posições $i<j$ com $A[i]>A[j]$. Trocar um par adjacente invertido elimina exatamente uma inversão. Para uma permutação uniforme de chaves distintas, cada um dos $\binom n2$ pares está invertido com probabilidade $1/2$. Pela soma das esperanças,

$$\mathbb E[I]=\frac12\binom n2=\frac{n(n-1)}4.$$

Cada troca exige uma comparação, então $\mathbb E[C]\ge\mathbb E[I]=\Omega(n^2)$. O máximo triangular fornece $O(n^2)$; juntos, os limites dão caso médio $\Theta(n^2)$.

O espaço auxiliar é $\Theta(1)$. O método é estável porque não troca vizinhos iguais. Entradas vazias e unitárias ficam intactas. Veja [[Somatórios e Séries Harmônicas]] e [[Insertion Sort]] para outras análises baseadas em inversões.

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
