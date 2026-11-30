# Particionamento do QuickSort

O particionamento de Lomuto escolhe o último elemento do intervalo como pivô e o coloca entre dois grupos. Ao terminar, as posições anteriores ao pivô têm valores menores ou iguais a ele; as posteriores têm valores maiores. Os grupos ainda não estão internamente ordenados.

## Invariante e execução

Inicialize $i=esq$ e percorra $j$ de $esq$ até $dir-1$. Antes de cada iteração, $A[esq..i-1]\le pivo$, $A[i..j-1]>pivo$ e $A[j..dir-1]$ ainda não foi classificado. O próprio pivô permanece em $A[dir]$.

Quando $A[j]\le pivo$, troque $A[i]$ com $A[j]$ e incremente $i$. Isso acrescenta um valor ao primeiro grupo e mantém os anteriores maiores no segundo. Se $A[j]>pivo$, apenas avance $j$. Ao final, troque $A[i]$ com o pivô e retorne $i$.

```text
pivo ← A[dir]; i ← esq
para j ← esq até dir - 1
    se A[j] <= pivo
        troque A[i] e A[j]
        i ← i + 1
troque A[i] e A[dir]
retorne i
```

Em `[5, 1, 4, 2]`, o pivô 2 começa no fim. O 5 é rejeitado; o 1 troca com 5, gerando `[1, 5, 4, 2]`; o 4 é rejeitado. A troca final gera `[1, 2, 4, 5]` e retorna índice 1. A implementação Java é parte integral de [[QuickSort]].

## Custo exato local

Se $m=dir-esq+1\ge2$, há exatamente $m-1$ testes `A[j] <= pivo`. O laço executa uma vez para cada elemento que não é o pivô, independentemente da distribuição dos valores. Há no máximo $m-1$ trocas dentro do laço, mais a troca final; algumas podem trocar uma posição consigo mesma.

Consequentemente $P(m)=a(m-1)+bq+d$, onde $q\le m-1$ é o número de valores aceitos no primeiro grupo. Existem constantes positivas que dão $c_1m\le P(m)\le c_2m+c_3$, portanto $P(m)=\Theta(m)$. Apenas índices, pivô e temporário são usados: espaço auxiliar $\Theta(1)$.

Trocar a regra de partição exige ajustar o significado do índice retornado e os intervalos recursivos. Em particular, esquemas de Hoare não devem ser combinados mecanicamente com as chamadas de Lomuto. A nota [[Escolha do Pivô]] discute a qualidade da divisão; [[QuickSort com Divisão Desequilibrada]] explica o efeito de valores iguais nesta versão.

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
