# Problema do Troco

Considere denominações inteiras positivas, quantidade ilimitada de cada moeda e valor alvo inteiro $V\ge0$. O objetivo é formar exatamente $V$ com o menor número de moedas ou informar que isso é impossível. Este é o problema de minimização; contar quantas combinações existem é outro objetivo e tem outra transição.

## Estratégia gulosa e falha

Com moedas 1, 3 e 4 e alvo 6, escolher a maior moeda que cabe produz 4, depois 1 e 1: três moedas. A combinação 3 e 3 usa somente duas. Assim, a propriedade de escolha gulosa não vale para denominações arbitrárias.

```text
restante ← V
enquanto restante > 0
    escolha a maior moeda que não excede restante
    se nenhuma moeda cabe: informe falha
    retire seu valor de restante
```

Essa falha não prova que nenhuma moeda possa ser escolhida gulosamente em nenhum sistema; mostra que qualquer garantia depende das denominações e de uma demonstração específica. A solução geral abaixo usa [[Programação Dinâmica]].

## Estados e recorrência de valores

Defina $D[v]$ como o menor número de moedas necessário para o valor $v$. A base é $D[0]=0$. Para $v>0$,

$$D[v]=\min_{c\in M,\ c\le v}\bigl(1+D[v-c]\bigr),$$

ignorando estados impossíveis; se todos forem impossíveis, $D[v]=\infty$. Toda solução não vazia tem uma última moeda $c$. Retirá-la deixa uma solução para $v-c$; se essa parte não fosse mínima, poderíamos melhorá-la e reduzir a solução inteira. Testar todas as últimas moedas cobre todas as possibilidades.

Para moedas $[1,3,4]$, os valores $D[0..6]$ são $[0,1,2,1,1,2,2]$. Em particular, $D[6]=\min(1+D[5],1+D[3],1+D[2])=\min(3,2,3)=2$.

```text
D[0] ← 0
para v ← 1 até V
    D[v] ← infinito
    para cada moeda c
        se c <= v e D[v - c] é possível
            D[v] ← mínimo(D[v], D[v - c] + 1)
```

## Java

O retorno é a quantidade mínima ou `-1`. A implementação valida moedas positivas e evita escolher um sentinela que estoure ao ser incrementado. O valor `V + 1` representa impossível porque qualquer formação com moedas positivas usa no máximo $V$ moedas.

```java
class Troco {
    static int minimo(int[] moedas, int valor) {
        if (valor < 0 || valor == Integer.MAX_VALUE) {
            throw new IllegalArgumentException("Valor fora da faixa suportada");
        }
        for (int c : moedas) {
            if (c <= 0) throw new IllegalArgumentException("Moedas devem ser positivas");
        }
        int infinito = valor + 1;
        int[] d = new int[valor + 1];
        for (int v = 1; v <= valor; v++) {
            d[v] = infinito;
            for (int c : moedas) {
                if (c <= v && d[v - c] != infinito) {
                    int candidato = d[v - c] + 1;
                    if (candidato < d[v]) d[v] = candidato;
                }
            }
        }
        return d[valor] == infinito ? -1 : d[valor];
    }
}
```

## Cálculo de tempo e memória

Há $V$ iterações externas e $m$ moedas examinadas em cada uma. O teste `c <= v` acontece exatamente $mV$ vezes. A transição faz no máximo quantidade constante de trabalho; a inicialização da tabela custa $\Theta(V+1)$ e a validação das moedas custa $\Theta(m)$. Portanto,

$$T(m,V)=\Theta(m+V+1+mV).$$

Para $m,V\ge1$, isso se simplifica para $\Theta(mV)$. Para nenhuma moeda, permanece o custo linear da tabela; para $V=0$, a validação custa $\Theta(m+1)$ e a resposta é zero. A tabela ocupa $\Theta(V+1)$ espaço auxiliar.

Como o valor $V$ ocupa apenas $\Theta(\log V)$ bits, esse custo é pseudopolinomial no tamanho codificado. Valores numericamente enormes podem exigir memória demais. Para reconstruir as moedas, armazene em cada estado a denominação que produziu sua melhor transição e retroceda de $V$ até zero.

As moedas são ilimitadas porque a transição pode usar o mesmo tipo em estados anteriores sem remover sua disponibilidade. Uma versão com estoque limitado exigiria acrescentar ou reorganizar essa informação no estado. Compare com [[Problema da Mochila]].

Área: [[Técnicas de Construção de Algoritmos]]. Navegação geral: [[Análise e Construção de Algoritmos]].
