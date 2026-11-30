# Fibonacci

A sequência de Fibonacci é definida por $F(0)=0$, $F(1)=1$ e $F(n)=F(n-1)+F(n-2)$ para $n\ge2$. Ela permite comparar recursão direta, memoização e tabulação sem mudar o resultado matemático. A sequência começa $0,1,1,2,3,5,8,13$.

## Recursão direta

```text
fib(n)
    se n <= 1: retorne n
    retorne fib(n - 1) + fib(n - 2)
```

Para $F(5)$, pedimos $F(4)$ e $F(3)$. A chamada de $F(4)$ também pede $F(3)$, e ambas recalculam $F(2)$. A árvore repete estados e não aproveita respostas anteriores.

Contando chamadas, $C(0)=C(1)=1$ e $C(n)=C(n-1)+C(n-2)+1$. Se $D(n)=C(n)+1$, então $D(n)=D(n-1)+D(n-2)$ e $D(0)=D(1)=2$. Por indução,

$$D(n)=2F(n+1),\qquad C(n)=2F(n+1)-1.$$

Para obter a ordem justa, a equação característica de $F(n)=F(n-1)+F(n-2)$ é $r^2=r+1$, cujas raízes são $\varphi=(1+\sqrt5)/2$ e $\psi=(1-\sqrt5)/2$. A combinação que satisfaz as bases é

$$F(n)=\frac{\varphi^n-\psi^n}{\sqrt5}.$$

Podemos verificar a fórmula sem supor o resultado: cada raiz satisfaz a recorrência; para $n=0$ a diferença é zero, e para $n=1$ temos $(\varphi-\psi)/\sqrt5=1$. Como $|\psi|<1$, $|\psi^n|\le1$, enquanto $\varphi^n$ cresce. Logo $F(n)=\Theta(\varphi^n)$ e $C(n)=\Theta(\varphi^n)$. O limite $O(2^n)$ é válido, mas não é uma ordem justa. A pilha tem profundidade $\Theta(n)$.

## Memoização e tabulação

Na memoização, cada índice é expandido somente uma vez. Para índices 2 a $n$, há $n-1$ expansões com duas consultas menores e uma soma por expansão: $\Theta(n)$ tempo. A tabela e a pilha custam $\Theta(n)$.

Na versão iterativa, conservamos apenas os dois valores anteriores. Há $n-1$ adições para $n\ge2$, então $T(n)=a(n-1)+b=\Theta(n)$ e o espaço auxiliar é $\Theta(1)$.

## Java com as três versões

O contrato limita `n` a 0 até 92, pois $F(92)$ cabe em `long` e $F(93)$ não. A versão ingênua é adequada apenas para valores pequenos, apesar de aceitar a mesma faixa numérica.

```java
class Fibonacci {
    private static void validar(int n) {
        if (n < 0 || n > 92) throw new IllegalArgumentException("Use 0 <= n <= 92");
    }

    static long ingenuo(int n) {
        validar(n);
        return rec(n);
    }

    private static long rec(int n) {
        if (n <= 1) return n;
        return rec(n - 1) + rec(n - 2);
    }

    static long memoizado(int n) {
        validar(n);
        return memo(n, new long[n + 1], new boolean[n + 1]);
    }

    private static long memo(int n, long[] valor, boolean[] pronto) {
        if (pronto[n]) return valor[n];
        if (n <= 1) valor[n] = n;
        else valor[n] = memo(n - 1, valor, pronto) + memo(n - 2, valor, pronto);
        pronto[n] = true;
        return valor[n];
    }

    static long iterativo(int n) {
        validar(n);
        if (n <= 1) return n;
        long anterior = 0, atual = 1;
        for (int i = 2; i <= n; i++) {
            long proximo = anterior + atual;
            anterior = atual;
            atual = proximo;
        }
        return atual;
    }
}
```

As ordens assintóticas modelam o algoritmo para uma família crescente de entradas com operações numéricas constantes; o limite de `long` é uma restrição da implementação concreta. Para Fibonacci arbitrariamente grande, seria preciso aritmética de precisão variável e contabilizar o custo dos bits, conforme [[Tamanho da Entrada e Modelo de Custo]]. Veja [[Programação Dinâmica]] e [[Programação Recursiva]].

Área: [[Técnicas de Construção de Algoritmos]]. Navegação geral: [[Análise e Construção de Algoritmos]].
