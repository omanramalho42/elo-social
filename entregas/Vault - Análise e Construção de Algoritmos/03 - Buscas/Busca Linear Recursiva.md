# Busca Linear Recursiva

A busca linear recursiva examina uma posição e delega o restante ao próximo índice. É equivalente à [[Busca Linear Iterativa]] quanto ao resultado e à sequência de comparações, mas mantém os quadros das chamadas anteriores na pilha.

## Funcionamento

Buscando 9 em `[7, 2, 9, 2]`, as chamadas usam os índices 0, 1 e 2. A terceira retorna 2, e as anteriores propagam esse valor. Buscando 5, os índices 0 a 3 falham e uma quinta chamada, com índice 4, detecta o fim. Ela não lê `A[4]`, pois testa a base antes do acesso.

```text
busca(A, alvo, i)
    se i = comprimento(A): retorne -1
    se A[i] = alvo: retorne i
    retorne busca(A, alvo, i + 1)
```

```java
class BuscaLinearRecursiva {
    static int buscar(int[] a, int alvo) {
        return aPartirDe(a, alvo, 0);
    }

    private static int aPartirDe(int[] a, int alvo, int i) {
        if (i == a.length) return -1;
        if (a[i] == alvo) return i;
        return aPartirDe(a, alvo, i + 1);
    }
}
```

A medida de progresso é $n-i$, que diminui uma unidade. O argumento de correção é indutivo: se a posição atual não contém o alvo, a primeira ocorrência possível pertence ao sufixo seguinte; a chamada resolve justamente esse sufixo.

## Comparações, recorrência e resolução

Para uma busca ausente com $m$ posições restantes, o contador de comparações entre chaves satisfaz

$$C(0)=0,\qquad C(m)=1+C(m-1).$$

Expandindo $r$ vezes, $C(m)=r+C(m-r)$. Com $r=m$, $C(m)=m$. O tempo total inclui a base: $T(0)=d$, $T(m)=c+T(m-1)$, portanto $T(m)=cm+d=\Theta(m)$.

Se a primeira ocorrência está em $p$, há $p+1$ comparações e $p+1$ chamadas do auxiliar, sem chamada à base vazia. Para um alvo ausente, há $n$ comparações e $n+1$ chamadas do auxiliar. O método público acrescenta apenas uma chamada constante.

O melhor caso não vazio é $\Theta(1)$ em tempo e espaço. O pior caso usa tempo $\Theta(n)$ e pilha $\Theta(n)$. No caso médio de sucesso uniforme, $(1/n)\sum_{j=1}^{n}j=(n+1)/2$ comparações, logo tempo e profundidade esperados lineares. O vetor vazio retorna `-1` em tempo e espaço constantes.

Para dados extensos, prefira a versão iterativa: Java não garante eliminação de recursão de cauda, e a profundidade linear pode esgotar a pilha. Veja [[Complexidade de Espaço]].

Área: [[Algoritmos de Busca]]. Navegação geral: [[Análise e Construção de Algoritmos]].
