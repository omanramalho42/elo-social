# Função de Custo

A função de custo $T(n)$ relaciona o tamanho da entrada ao trabalho executado. Para uma entrada específica $x$, a descrição mais precisa é $T(x)$: entradas de mesmo tamanho podem provocar caminhos diferentes. Definimos então funções de [[Melhor Caso]], [[Caso Médio]] e [[Pior Caso]].

## Construção de uma expressão

Considere o pseudocódigo:

```text
soma ← 0
para i ← 0 até n - 1
    soma ← soma + A[i]
retorne soma
```

Em um modelo didático, atribua custo 1 a cada inicialização, teste, incremento e linha de atualização. A inicialização de `soma` custa 1, a de `i` custa 1, o teste custa $n+1$, o incremento custa $n$, a atualização custa $n$ e o retorno custa 1. Logo,

$$T(n)=1+1+(n+1)+n+n+1=3n+4.$$

Se decompusermos a atualização em acesso, soma e atribuição, a expressão muda, mas continua sendo $an+b$, com $a>0$. É por isso que uma contagem exata depende do [[Tamanho da Entrada e Modelo de Custo]], enquanto $\Theta(n)$ descreve uma propriedade mais estável.

## Composição

Trechos executados em sequência somam custos: $T=T_1+T_2$. Em uma condição, somente o ramo escolhido é executado; no pior caso, podemos usar o maior custo entre os ramos. Em laços, somamos o custo de todas as iterações. Na recursão, somamos o trabalho local ao das chamadas, produzindo [[Relações de Recorrência]].

Não se deve multiplicar automaticamente todos os limites de laço. Se o laço interno depende do índice externo, o custo é um somatório, como $\sum_{i=1}^{n}i=n(n+1)/2$. A nota [[Análise de Laços]] desenvolve essa passagem.

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
