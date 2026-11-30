# Selection Sort

O Selection Sort separa um prefixo já ordenado de um sufixo ainda não processado. Em cada passagem, localiza o menor valor do sufixo e o coloca na próxima posição do prefixo. Sua característica é fazer muitas comparações e poucas trocas.

## Exemplo

Partindo de `[5, 1, 4, 2]`, a primeira passagem encontra 1 e troca as posições 0 e 1: `[1, 5, 4, 2]`. A segunda procura o menor entre 5, 4 e 2 e produz `[1, 2, 4, 5]`. A terceira examina 4 e 5 e mantém o vetor. O prefixo cresce uma posição por passagem.

O invariante afirma que, antes da passagem $i$, o prefixo $[0,i-1]$ contém os $i$ menores elementos em ordem. Escolher o menor do sufixo preserva a afirmação para $i+1$. Ao final, o último elemento também está na posição correta.

```text
para i ← 0 até n - 2
    menor ← i
    para j ← i + 1 até n - 1
        se A[j] < A[menor]: menor ← j
    se menor != i: troque A[i] e A[menor]
```

```java
class SelectionSort {
    static void ordenar(int[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            int menor = i;
            for (int j = i + 1; j < a.length; j++) {
                if (a[j] < a[menor]) menor = j;
            }
            if (menor != i) {
                int temp = a[i];
                a[i] = a[menor];
                a[menor] = temp;
            }
        }
    }
}
```

## Cálculo do custo

Na passagem $i$, o laço interno compara $n-i-1$ candidatos com o menor atual. Portanto,

$$C(n)=\sum_{i=0}^{n-2}(n-i-1)=\sum_{j=1}^{n-1}j=\frac{n(n-1)}2.$$

Para $n=4$, são $3+2+1=6$ comparações, incluindo as passagens que não trocam nada. Para $n\ge2$, $n^2/4\le C(n)\le n^2/2$, logo o custo é $\Theta(n^2)$. Melhor, médio e pior caso têm a mesma contagem de comparações, pois os limites dos laços não dependem dos valores. As outras instruções têm quantidade proporcional a essa contagem, além de termos lineares.

Há no máximo $n-1$ trocas efetivas, pois cada passagem faz no máximo uma. No vetor já ordenado, a condição evita todas as trocas, mas não as comparações. O espaço auxiliar é $\Theta(1)$, e vetores de zero ou um elemento não executam as passagens.

Não há recursão no código. Se quisermos modelar a contagem por sufixos, $C(n)=C(n-1)+(n-1)$, $C(1)=0$, e a expansão reproduz a soma triangular.

## Estabilidade

Essa versão não é estável. Com registros `[2a, 2b, 1]`, trocar o primeiro 2 com 1 gera `[1, 2b, 2a]` e inverte a ordem dos registros de chave 2. Compare com [[Insertion Sort]], que preserva a ordem dos iguais usando uma comparação estrita no deslocamento.

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
