# Counting Sort

O Counting Sort ordena chaves inteiras usando suas frequências, em vez de decidir a ordem por comparações entre pares de elementos. É apropriado quando o intervalo de chaves é pequeno o suficiente para armazenar uma posição para cada valor possível.

Defina $n$ como o número de elementos e $k$ como o número de valores inteiros possíveis no intervalo. Se os valores vão de mínimo a máximo, inclusive, então $k=\text{máximo}-\text{mínimo}+1$. Usaremos chaves entre 0 e $k-1$ na implementação, tornando a correspondência com índices direta.

## Exemplo completo

Em `[3, 1, 2, 1]` e $k=4$, os contadores dos valores 0, 1, 2 e 3 ficam `[0, 2, 1, 1]`. Ao acumular prefixos, obtemos `[0, 2, 3, 4]`: o valor 1 deve terminar antes do índice 2, o 2 antes do índice 3, e o 3 antes do índice 4.

Percorremos a entrada da direita para a esquerda. O último 1 vai para a posição `--contagem[1] = 1`. O 2 vai para a posição 2. O primeiro 1 vai para a posição 0. Finalmente o 3 vai para a posição 3, produzindo `[1, 1, 2, 3]`. Percorrer de trás para a frente preserva a ordem relativa dos iguais em uma versão com registros associados.

```text
crie C com k zeros e B com n posições
para cada valor x em A: C[x] ← C[x] + 1
para x ← 1 até k - 1: C[x] ← C[x] + C[x - 1]
para i ← n - 1 decrescendo até 0
    C[A[i]] ← C[A[i]] - 1
    B[C[A[i]]] ← A[i]
retorne B
```

## Java

```java
class CountingSort {
    static int[] ordenar(int[] a, int k) {
        if (k < 0) throw new IllegalArgumentException("k deve ser não negativo");
        if (a.length == 0) return new int[0];
        if (k == 0) throw new IllegalArgumentException("Intervalo vazio");
        int[] contagem = new int[k];
        for (int x : a) {
            if (x < 0 || x >= k) {
                throw new IllegalArgumentException("Valor fora do intervalo");
            }
            contagem[x]++;
        }
        for (int x = 1; x < k; x++) contagem[x] += contagem[x - 1];
        int[] saida = new int[a.length];
        for (int i = a.length - 1; i >= 0; i--) {
            saida[--contagem[a[i]]] = a[i];
        }
        return saida;
    }
}
```

O método devolve uma nova sequência e preserva a entrada. Valores negativos podem ser tratados em uma adaptação usando índice `valor - minimo`, desde que a largura do intervalo seja calculada em tipo capaz de evitar estouro e caiba na memória.

## Cálculo em função de dois parâmetros

Para $n>0$ e $k\ge1$, alocar e zerar os contadores custa $\Theta(k)$. Contar os valores custa $\Theta(n)$. Acumular as frequências exige $k-1$ somas. Alocar a saída e preenchê-la custa $\Theta(n)$. Logo, para constantes positivas adequadas,

$$T(n,k)=ak+bn+c(k-1)+dn+e=\Theta(n+k).$$

O limite inferior vem de visitar todos os $n$ elementos e inicializar ou percorrer todos os $k$ contadores. Melhor, médio e pior caso de entradas válidas não vazias têm a mesma ordem, pois a quantidade de passagens não depende do arranjo das chaves. A validação acrescenta uma quantidade constante de comparações de limite por elemento; não são comparações entre pares de chaves para ordenar.

Se $k=O(n)$, então $n+k=\Theta(n)$ e o custo é linear em $n$. Se $k=n^2$, o custo passa a ser $\Theta(n^2)$. Se $n=100$ e $k=10^9$, o problema principal pode ser a memória dos contadores, ainda que existam poucos elementos. Não se pode chamar Counting Sort de linear sem declarar a relação entre $n$ e $k$.

O espaço é $\Theta(n+k)$ incluindo a saída, ou $\Theta(k)$ além da saída. O método é estável pelo preenchimento reverso. Para entrada vazia, a implementação retorna antes de alocar os contadores, com tempo e espaço de saída constantes; essa exceção deve ser distinguida da fórmula para $n>0$.

O limite $\Omega(n\log n)$ discutido em [[Notação Ω]] pertence ao modelo de ordenação por comparações de chaves distintas. O Counting Sort utiliza endereçamento direto por chave inteira, portanto não contradiz esse limite.

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
