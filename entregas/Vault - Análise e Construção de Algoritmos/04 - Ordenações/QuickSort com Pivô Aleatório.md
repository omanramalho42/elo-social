# QuickSort com Pivô Aleatório

Nesta variante, sorteamos uniformemente um índice do intervalo e movemos o valor escolhido para a posição usada como pivô por Lomuto. Para chaves distintas, qualquer entrada fixa passa a ter custo esperado linearítmico. A aleatoriedade pertence ao algoritmo, não à ordem entregue pelo usuário.

## Java

A classe usa somente `java.util.Random` para o sorteio. Receber uma semente permite repetir uma execução. O gerador é criado uma vez; reinicializá-lo em cada chamada seria desnecessário.

```java
import java.util.Random;

class QuickSortAleatorio {
    static void ordenar(int[] a, long semente) {
        intervalo(a, 0, a.length - 1, new Random(semente));
    }

    private static void intervalo(int[] a, int esq, int dir, Random sorteio) {
        if (esq >= dir) return;
        int escolhido = esq + sorteio.nextInt(dir - esq + 1);
        trocar(a, escolhido, dir);
        int pivo = a[dir], i = esq;
        for (int j = esq; j < dir; j++) {
            if (a[j] <= pivo) {
                trocar(a, i, j);
                i++;
            }
        }
        trocar(a, i, dir);
        intervalo(a, esq, i - 1, sorteio);
        intervalo(a, i + 1, dir, sorteio);
    }

    private static void trocar(int[] a, int i, int j) {
        int temp = a[i]; a[i] = a[j]; a[j] = temp;
    }
}
```

Na análise matemática, idealizamos cada sorteio como uniforme e independente dos anteriores, condicionado ao intervalo atual. O gerador pseudoaleatório fornece uma implementação prática e reprodutível dessa estratégia. O objetivo didático não exige um gerador criptográfico.

## Recorrência esperada

Se $C_n$ é o número de comparações para $n$ chaves distintas, cada posição relativa $s\in\{0,\ldots,n-1\}$ do pivô tem probabilidade $1/n$. Assim,

$$\mathbb E[C_n]=(n-1)+\frac1n\sum_{s=0}^{n-1}\left(\mathbb E[C_s]+\mathbb E[C_{n-1-s}]\right)=(n-1)+\frac2n\sum_{s=0}^{n-1}\mathbb E[C_s].$$

As bases são $C_0=C_1=0$. A seguir resolvemos a esperança por uma contagem equivalente de pares.

## Resolução por pares e harmônicos

Imagine as chaves em ordem $z_1<z_2<\cdots<z_n$. Um par $z_i,z_j$, com $i<j$, é comparado se o primeiro pivô escolhido entre $z_i,\ldots,z_j$ for uma das duas extremidades. Se aparecer uma chave interna antes, ela separa o par para sempre. Todas as $j-i+1$ chaves são igualmente prováveis como primeira escolhida, então

$$\Pr(z_i\text{ e }z_j\text{ serem comparados})=\frac2{j-i+1}.$$

Cada par é comparado no máximo uma vez. Pela soma das esperanças dos indicadores de comparação,

$$\mathbb E[C_n]=\sum_{i<j}\frac2{j-i+1}.$$

Para distância $d=j-i$, há $n-d$ pares. Mudando o índice para $k=d+1$:

$$\begin{aligned}
\mathbb E[C_n]
&=2\sum_{d=1}^{n-1}\frac{n-d}{d+1}\\
&=2\sum_{k=2}^{n}\left(\frac{n+1}{k}-1\right)\\
&=2(n+1)(H_n-1)-2(n-1)\\
&=2(n+1)H_n-4n.
\end{aligned}$$

Como $H_n=\Theta(\log n)$, demonstrado em [[Somatórios e Séries Harmônicas]], a expressão tem ordem $\Theta(n\log n)$. O termo subtraído é apenas linear. Para $n=4$, $H_4=25/12$ e a esperança é $10\cdot25/12-16=29/6$ comparações.

## Alcance da garantia

O custo esperado de tempo é $\Theta(n\log n)$, pois o trabalho local de cada partição é proporcional ao número de comparações, acrescido de custos lineares no total de chamadas. Essa esperança temporal, isoladamente, não demonstra um limite para a altura. Quanto à memória, as divisões equilibradas usam pilha $\Theta(\log n)$, enquanto o limite de pior caso continua sendo $\Theta(n)$, conforme as árvores desenvolvidas nas notas correspondentes.

O pior caso ainda usa $n(n-1)/2$ comparações e pilha $\Theta(n)$. Se todos os valores forem iguais, a versão com `<=` sempre gera a divisão extrema e leva $\Theta(n^2)$, independentemente dos sorteios. A fórmula com harmônicos pressupõe chaves distintas; não deve ser aplicada indiscriminadamente a repetições. Consulte [[Particionamento do QuickSort]] e [[QuickSort com Divisão Desequilibrada]].

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
