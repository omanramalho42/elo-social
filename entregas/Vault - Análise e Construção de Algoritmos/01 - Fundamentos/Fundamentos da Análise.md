# Fundamentos da Análise

A análise de algoritmos transforma o comportamento de um programa em uma função matemática. O primeiro passo é definir o tamanho da entrada e o recurso observado; depois contamos trabalho, distinguimos famílias de entradas e usamos limites assintóticos para descrever o crescimento.

## Construção do modelo

Leia [[Tamanho da Entrada e Modelo de Custo]], [[Operação Fundamental]] e [[Função de Custo]] nessa ordem. Elas explicam o que $n$ mede, o que está sendo contado e como passar de uma execução para uma expressão $T(n)$. [[Desempenho Empírico]] mostra como confrontar essa análise com medições sem confundir experimento e prova.

## Limites e casos

[[Ordem de Crescimento]] apresenta a hierarquia de funções. [[Notação O]], [[Notação Ω]] e [[Notação Θ]] formalizam limite superior, inferior e justo. [[Melhor Caso]], [[Caso Médio]] e [[Pior Caso]] definem quais entradas ou sorteios estão sendo considerados. Esses dois eixos são independentes: cada função de caso pode receber limites superiores e inferiores.

## Origens das complexidades

- [[Complexidade Constante]]: quantidade fixa de trabalho.
- [[Complexidade Logarítmica]]: redução por um fator constante.
- [[Complexidade Linear]]: uma quantidade constante de trabalho por elemento.
- [[Complexidade Linearítmica]]: custo linear repetido por uma quantidade logarítmica de níveis.
- [[Complexidade Quadrática]]: visitas a pares ou somas triangulares.
- [[Complexidade Exponencial]]: expansão de escolhas em uma árvore de ramificação constante e profundidade linear.

Cada nota desenvolve o pseudocódigo e sua contagem. [[Complexidade de Espaço]] acrescenta vetores auxiliares e pilha de chamadas à análise. O próximo capítulo é [[Relações de Recorrência]]. Navegação geral: [[Análise e Construção de Algoritmos]].
