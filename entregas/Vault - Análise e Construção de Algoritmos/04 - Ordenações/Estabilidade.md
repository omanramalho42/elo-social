# Estabilidade

Uma ordenação é estável quando preserva a ordem relativa dos elementos que possuem a mesma chave. A propriedade faz diferença ao ordenar registros: a chave pode ser a nota de um aluno, enquanto o registro também contém nome e ordem de inscrição.

Considere `[(2, Ana), (1, Bia), (2, Caio)]`. Uma ordenação estável por chave numérica deve retornar `[(1, Bia), (2, Ana), (2, Caio)]`. Colocar Caio antes de Ana ainda produz chaves em ordem, mas perde a estabilidade. Em um vetor de inteiros isolados, os iguais são indistinguíveis visualmente; a propriedade é analisada imaginando rótulos associados.

## Origem da propriedade nos algoritmos

O [[Bubble Sort]] troca somente vizinhos estritamente invertidos, então dois iguais nunca atravessam um ao outro. O [[Insertion Sort]] desloca apenas valores estritamente maiores que a chave, deixando iguais anteriores antes dela. O [[MergeSort]] escolhe a metade esquerda quando há empate, preservando a ordem que já existia em cada metade.

O [[Counting Sort]] com saída separada e preenchimento de trás para a frente também preserva os iguais: o último registro de uma chave recebe sua última posição disponível, e os anteriores ficam antes dele. Uma versão que apenas reescreve números a partir de frequências não transporta necessariamente os demais campos dos registros e precisa de outra análise.

O [[Selection Sort]], o [[HeapSort]] e o [[QuickSort]] apresentados fazem trocas distantes que podem inverter registros iguais. A estabilidade pertence à implementação: há adaptações, mas elas podem exigir outras movimentações ou memória.

Ser estável não determina a ordem de tempo nem o uso de memória. O Insertion Sort é estável e pode ser quadrático; o MergeSort é estável e linearítmico. Compare com [[Ordenação no Próprio Vetor]] e [[Algoritmos de Ordenação]].

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
