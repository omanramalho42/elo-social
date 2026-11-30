# Algoritmos de Busca

Buscar é localizar uma informação em uma coleção ou encontrar um estado objetivo. As buscas lineares e binárias desta área trabalham em vetores e devolvem índices. A busca gulosa explora um grafo orientada por uma estimativa e devolve um caminho. Os modelos de entrada são diferentes e seus custos não devem ser comparados como se medissem a mesma operação.

## Buscas completas em vetores

- [[Busca Linear Iterativa]] percorre as posições e usa memória constante.
- [[Busca Linear Recursiva]] realiza as mesmas comparações com pilha de chamadas.
- [[Busca Binária Iterativa]] mantém um intervalo em um vetor previamente ordenado.
- [[Busca Binária Recursiva]] representa esse intervalo por uma chamada menor.

Cada nota contém funcionamento, pseudocódigo, Java, comparações, análise temporal e memória. As versões recursivas também extraem e resolvem suas recorrências.

| Algoritmo | Melhor tempo, $n\ge1$ | Pior tempo | Espaço auxiliar no pior caso | Pré-condição |
|---|---|---|---|---|
| Linear iterativa | $\Theta(1)$ | $\Theta(n)$ | $\Theta(1)$ | vetor não nulo |
| Linear recursiva | $\Theta(1)$ | $\Theta(n)$ | $\Theta(n)$ | vetor não nulo |
| Binária iterativa | $\Theta(1)$ | $\Theta(\log n)$ | $\Theta(1)$ | vetor ordenado |
| Binária recursiva | $\Theta(1)$ | $\Theta(\log n)$ | $\Theta(\log n)$ | vetor ordenado |

Os casos médios, com suas hipóteses, estão nas notas individuais. Para $n=0$, as quatro versões retornam ausência em tempo constante. As buscas lineares retornam a primeira ocorrência; as binárias retornam uma ocorrência qualquer.

## Busca em grafos

A [[Busca Gulosa]] usa [[Heurísticas]] para ordenar a fronteira. A implementação com matriz e seleção por varredura custa $\Theta(V^2)$ no pior caso e $\Theta(V)$ de espaço auxiliar, excluindo a matriz de entrada. A nota demonstra esses custos e a falta de garantia de menor caminho, inclusive com um exemplo de quatro vértices.

Para várias consultas sobre dados estáticos, ordenar uma vez e buscar binariamente pode compensar o custo inicial. Para uma consulta isolada em dados desordenados, uma busca linear evita esse preparo. A decisão deve somar os custos de todas as etapas, usando [[Função de Custo]].

Navegação geral: [[Análise e Construção de Algoritmos]]. Ordenações ficam em uma área própria: [[Algoritmos de Ordenação]].
