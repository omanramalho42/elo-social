# Programação Recursiva

A programação recursiva resolve um problema utilizando uma ou mais instâncias menores do mesmo problema. Precisamos de uma definição do resultado, de um caso base e de progresso comprovado até esse caso. O modelo se ajusta naturalmente a árvores e a [[Divisão e Conquista]].

## A mesma soma, por prefixos

Defina $S(n)$ como a soma dos primeiros $n$ elementos. Então $S(0)=0$ e $S(n)=S(n-1)+A[n-1]$. A definição é correta porque separa o último elemento do prefixo anterior.

```text
somar(A, n)
    se n = 0: retorne 0
    retorne somar(A, n - 1) + A[n - 1]
```

```java
class SomaRecursiva {
    static long somar(int[] a) {
        return prefixo(a, a.length);
    }

    private static long prefixo(int[] a, int n) {
        if (n == 0) return 0;
        return prefixo(a, n - 1) + a[n - 1];
    }
}
```

Para `[4, 1, 3]`, as chamadas reduzem $S(3)$ para $S(2)$, $S(1)$ e $S(0)$. Os retornos produzem $0$, depois $4$, depois $5$ e finalmente $8$. Esse resultado coincide com [[Programação Iterativa]].

## Tempo e memória

O custo satisfaz $T(0)=d$ e $T(n)=T(n-1)+c$. Após $r$ expansões, $T(n)=T(n-r)+rc$; com $r=n$, $T(n)=d+cn=\Theta(n)$. Há exatamente $n$ adições e $n+1$ chamadas, incluindo a base.

Antes de retornar a base, existem $n+1$ quadros simultâneos. Cada quadro mantém dados constantes, logo o espaço auxiliar é $\Theta(n)$. Para vetores grandes, essa profundidade pode exceder a pilha da JVM. A versão iterativa é mais apropriada para uma soma extensa.

Recursão não implica custo exponencial. Uma chamada de tamanho $n-1$ é linear; uma chamada de metade do tamanho com trabalho constante é logarítmica; duas chamadas podem ter custos bastante diferentes conforme seus tamanhos. Veja [[Análise de Chamadas Recursivas]].

Área: [[Abordagens de Programação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
