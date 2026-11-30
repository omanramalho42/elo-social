# Busca Binária Recursiva

A busca binária recursiva aplica a mesma decisão da [[Busca Binária Iterativa]], mas representa o intervalo restante por uma chamada. É uma forma de [[Divisão e Conquista]] com somente um subproblema efetivamente explorado, também chamada redução e conquista.

## Pseudocódigo e Java

```text
busca(A, alvo, esq, dir)
    se esq > dir: retorne -1
    meio ← esq + piso((dir - esq) / 2)
    se A[meio] = alvo: retorne meio
    se alvo < A[meio]
        retorne busca(A, alvo, esq, meio - 1)
    retorne busca(A, alvo, meio + 1, dir)
```

```java
class BuscaBinariaRecursiva {
    static int buscar(int[] a, int alvo) {
        return intervalo(a, alvo, 0, a.length - 1);
    }

    private static int intervalo(int[] a, int alvo, int esq, int dir) {
        if (esq > dir) return -1;
        int meio = esq + (dir - esq) / 2;
        if (a[meio] == alvo) return meio;
        if (alvo < a[meio]) return intervalo(a, alvo, esq, meio - 1);
        return intervalo(a, alvo, meio + 1, dir);
    }
}
```

O contrato exige vetor não nulo e ordenado. Repetições são permitidas, mas o retorno pode identificar qualquer ocorrência. Buscando 3 em `[1, 3, 5, 7, 9]`, examinamos 5 no índice 2, depois 1 no índice 0 e por fim 3 no índice 1. As comparações entre chaves são duas, duas e uma, totalizando cinco.

## Recorrência do tempo

Na execução mais profunda, cada chamada mantém no máximo metade dos candidatos e faz trabalho local constante:

$$T(0)=d,\qquad T(n)=T(\lfloor n/2\rfloor)+c.$$

A expressão modela o maior ramo possível, com constante representando os testes e o controle. Para $n=2^q$, após $q$ reduções chegamos ao tamanho 1; mais uma chamada pode chegar ao intervalo vazio. Assim, $T(n)=d+c(q+1)=\Theta(\log n)$. Pelo [[Teorema Mestre]], $a=1$, $b=2$, $p=0$ e $f(n)=\Theta(1)$ também dão $\Theta(\log n)$.

## Comparações e espaço

Conte $r$ chamadas que realmente examinam um meio; não conte a base vazia como comparação entre chaves. Um sucesso usa $2r-1$ comparações; uma falha usa $2r$. O máximo de meios examinados é $\lfloor\log_2n\rfloor+1$ para $n\ge1$. A base acrescenta tempo constante e, na falha, um quadro de pilha.

O melhor caso tem tempo e espaço $\Theta(1)$. No pior caso, tempo e pilha são $\Theta(\log n)$. O caso médio de sucesso uniforme entre chaves distintas tem tempo $\Theta(\log n)$ pelo argumento de profundidade da árvore apresentado na versão iterativa. O vetor vazio tem custo constante e retorna `-1`.

A comparação entre as duas versões mostra que a recursão pode manter a mesma ordem temporal e aumentar a memória auxiliar. Veja [[Programação Recursiva]] e [[Complexidade de Espaço]].

Área: [[Algoritmos de Busca]]. Navegação geral: [[Análise e Construção de Algoritmos]].
