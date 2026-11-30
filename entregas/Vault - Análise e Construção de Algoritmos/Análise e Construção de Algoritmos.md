# Análise e Construção de Algoritmos

Este Vault reúne uma base de estudo universitário sobre análise e construção de algoritmos. O conteúdo conecta a formulação matemática à execução: cada algoritmo é acompanhado por exemplos, pseudocódigo, Java e demonstrações de custo. Buscas e ordenações possuem pastas e páginas centrais próprias.

## Navegação por área

| Área | Conteúdo e percurso |
|---|---|
| 01 — [[Fundamentos da Análise]] | função de custo, modelo de operações, análise empírica, ordens, notações, casos e memória |
| 02 — [[Relações de Recorrência]] | extração do pseudocódigo, bases, expansão, substituição, árvores, Teorema Mestre e somatórios |
| 03 — [[Algoritmos de Busca]] | linear iterativa e recursiva, binária iterativa e recursiva e busca gulosa em grafos |
| 04 — [[Algoritmos de Ordenação]] | Selection, Bubble, Insertion, MergeSort, HeapSort, QuickSort e Counting Sort, com operações auxiliares |
| 05 — [[Abordagens de Programação]] | iteração e recursão equivalentes, análise de laços e análise de chamadas |
| 06 — [[Técnicas de Construção de Algoritmos]] | força bruta, divisão e conquista, programação dinâmica, algoritmos gulosos e heurísticas |

Comece por [[Como Utilizar o Vault]] para conhecer os contratos das implementações e as convenções de contagem. Depois siga a ordem das áreas ou abra diretamente um algoritmo e acompanhe seus links de pré-requisitos. Todas as referências internas apontam para notas incluídas na entrega.

## Conexões que organizam o estudo

A [[Busca Binária Recursiva]] conserva uma única metade e utiliza [[Relações de Recorrência]] para justificar o tempo logarítmico. O [[MergeSort]] resolve duas metades e paga [[Intercalação]] em cada nível. O [[QuickSort]] também resolve dois lados, mas sua divisão depende de [[Escolha do Pivô]].

O [[HeapSort]] usa [[Heap Binário]] e [[MaxHeapify]]; sua [[Construção do Heap]] é linear, embora as remoções levem a um pior caso linearítmico. O [[Counting Sort]] exige analisar o número de elementos e o intervalo de valores separadamente.

A [[Busca Gulosa]] utiliza [[Heurísticas]] e não herda automaticamente as garantias de [[Algoritmos Gulosos]] provados por troca. O [[Fibonacci]], o [[Problema do Troco]] e o [[Problema da Mochila]] mostram quando reutilizar estados elimina recomputações.

## Leituras e conferência

[[Referências Acadêmicas]] reúne materiais universitários complementares. [[Verificação do Material]] informa o que foi compilado e executado e distingue essas verificações de uma prova formal ou de uma medição de desempenho.
