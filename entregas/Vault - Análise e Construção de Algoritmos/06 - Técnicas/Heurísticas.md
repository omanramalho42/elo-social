# Heurísticas

Uma heurística é uma regra ou estimativa que orienta decisões para encontrar soluções úteis com menor esforço de exploração. Ela pode incorporar conhecimento do domínio, mas não possui automaticamente garantia de encontrar a melhor solução ou mesmo de terminar em um espaço infinito.

Na busca em grafos, $h(v)$ estima o custo restante de um vértice até o objetivo. A [[Busca Gulosa]] utiliza somente essa estimativa para ordenar a fronteira. Distância em linha reta pode orientar uma busca em um mapa quando o objetivo é reduzir a distância percorrida, mas a medida precisa ser compatível com os custos usados.

## Admissibilidade e consistência

Uma heurística é admissível quando $0\le h(v)\le h^*(v)$, sendo $h^*(v)$ o verdadeiro custo ótimo restante. Ela é consistente quando, para toda aresta $u\to v$ de custo $c(u,v)$,

$$h(u)\le c(u,v)+h(v),\qquad h(objetivo)=0.$$

Consistência funciona como uma desigualdade triangular. Essas propriedades são relevantes para garantias de algoritmos como A*, quando combinadas com as condições adequadas do algoritmo e do espaço de estados. Elas não transformam $f=h$ em um método de caminho ótimo: a busca gulosa ainda ignora $g$, o custo já pago.

Na nota [[Busca Gulosa]], o caminho escolhido custa 101 e existe outro de custo 4, apesar de as estimativas não superestimarem o restante. O exemplo separa qualidade da estimativa e qualidade da regra de prioridade.

## Heurísticas de construção

Para a [[Problema da Mochila|mochila 0/1]], escolher itens por valor/peso pode entregar uma solução rapidamente. Uma busca local poderia tentar melhorar essa solução trocando um item selecionado por outro. Nenhum desses procedimentos é uma prova de otimalidade no problema inteiro. Já a regra de término mais cedo da [[Seleção de Atividades]] tem um argumento de troca e, portanto, é um algoritmo guloso exato para aquele problema.

## Avaliação e limites

Avalie uma heurística por tempo de execução, memória, qualidade da solução e sensibilidade à família de entradas. Em problemas de minimização com ótimo positivo conhecido, pode-se medir $\text{custo encontrado}/\text{custo ótimo}$; essa razão vale 1 no ótimo. Uma boa razão observada em amostras não é uma garantia para todas as entradas.

O custo de calcular $h$ também entra na análise. Na implementação da [[Busca Gulosa]], os valores estão pré-calculados em um vetor e cada consulta custa constante. Se uma heurística executasse uma simulação cara a cada comparação, o tempo total precisaria incorporar essa simulação. Consulte [[Desempenho Empírico]] e [[Operação Fundamental]].

Área: [[Técnicas de Construção de Algoritmos]]. Navegação geral: [[Análise e Construção de Algoritmos]].
