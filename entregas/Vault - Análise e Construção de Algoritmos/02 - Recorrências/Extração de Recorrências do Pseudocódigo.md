# Extração de Recorrências do Pseudocódigo

Para extrair uma recorrência, separe o trabalho local, a quantidade de chamadas e o tamanho passado a cada chamada. Somente chamadas realmente executadas entram na soma. Antes disso, registre [[Caso Base e Condição de Parada]].

## Uma chamada que reduz uma unidade

```text
processar(A, n)
    se n = 0: retorne
    execute uma operação constante
    processar(A, n - 1)
```

Existe uma chamada de tamanho $n-1$ e custo local constante $c$. Assim, $T(0)=d$ e $T(n)=T(n-1)+c$. Após expandir $r$ vezes, $T(n)=T(n-r)+rc$. Fazendo $r=n$, chegamos a $T(n)=d+cn=\Theta(n)$.

## Uma chamada que conserva metade

```text
reduzir(n)
    se n <= 1: retorne
    execute uma operação constante
    reduzir(piso(n / 2))
```

A expressão é $T(n)=T(\lfloor n/2\rfloor)+c$, com base constante para $n\le1$. Para $n=2^q$, a expansão dá $T(n)=T(n/2^r)+rc$. Atingimos a base com $r=q$, obtendo $T(n)=d+c\log_2 n=\Theta(\log n)$.

## Duas chamadas e trabalho linear

```text
dividir(A, n)
    se n <= 1: retorne
    dividir(primeira metade, piso(n / 2))
    dividir(segunda metade, teto(n / 2))
    percorra os n elementos
```

Assumimos que as metades são representadas por índices, sem cópia oculta. O percurso custa $an+b$, então

$$T(n)=T(\lfloor n/2\rfloor)+T(\lceil n/2\rceil)+an+b.$$

Para potências de dois, escrevemos $T(n)=2T(n/2)+\Theta(n)$, a forma do [[MergeSort]]. Se uma instrução `se ... senão` escolhesse somente uma metade, a recorrência teria uma única chamada. Contar dois ramos que nunca coexistem dobra indevidamente a árvore.

Também é preciso inspecionar funções auxiliares: particionar, copiar, inicializar e intercalar têm seus próprios custos. Esconder um laço dentro de uma chamada não o torna constante.

Área: [[Relações de Recorrência]]. Navegação geral: [[Análise e Construção de Algoritmos]].
