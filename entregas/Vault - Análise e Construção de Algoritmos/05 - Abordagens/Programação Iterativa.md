# Programação Iterativa

A programação iterativa expressa repetição por laços e por variáveis de estado atualizadas. A execução retorna ao teste do laço até a condição deixar de valer. Para raciocinar sobre correção, identifique um invariante: uma afirmação verdadeira antes e depois de cada iteração.

## Soma de um vetor

```text
soma ← 0
para i ← 0 até n - 1
    soma ← soma + A[i]
retorne soma
```

Antes da iteração de índice $i$, o acumulador contém a soma de $A[0]$ até $A[i-1]$. Inicialmente $i=0$, então o prefixo está vazio e sua soma é zero. A atualização acrescenta $A[i]$, preservando a afirmação para a próxima posição. Quando $i=n$, o acumulador representa o vetor inteiro.

```java
class SomaIterativa {
    static long somar(int[] a) {
        long soma = 0;
        for (int i = 0; i < a.length; i++) {
            soma += a[i];
        }
        return soma;
    }
}
```

O retorno `long` permite acumular mais que `int`. Para vetores Java de `int`, a soma de todos os elementos cabe em `long`, considerando o limite de comprimento representável por um vetor Java. O vetor vazio produz zero.

Há exatamente $n$ adições. O controle acrescenta trabalho proporcional a $n$ e custos fixos: $T(n)=an+b=\Theta(n)$. O método mantém apenas `soma` e `i`, portanto usa $\Theta(1)$ espaço auxiliar.

Compare com [[Programação Recursiva]], que resolve o mesmo problema por chamadas menores. A equivalência é de resultado, não de uso da pilha. [[Análise de Laços]] apresenta limites variáveis e laços de redução multiplicativa.

Área: [[Abordagens de Programação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
