# Algoritmos Gulosos

Um algoritmo guloso constrói uma solução escolhendo, em cada passo, uma alternativa local considerada melhor e comprometendo-se com ela. Para garantir otimalidade, essa escolha precisa ser segura: deve existir alguma solução ótima compatível com a decisão. Uma intuição convincente não substitui essa demonstração.

Dois elementos são frequentes nas provas: a propriedade de escolha gulosa, que permite tomar uma decisão local sem perder todas as soluções ótimas, e a subestrutura ótima, que permite resolver o restante do problema da mesma forma. Um argumento de troca mostra que podemos modificar uma solução ótima para incluir a escolha gulosa sem piorá-la.

## Uma escolha correta: atividades

Na [[Seleção de Atividades]], escolher a atividade compatível que termina mais cedo deixa a maior janela possível para as próximas. Se uma solução ótima começa com outra atividade que termina depois, podemos trocá-la pela escolhida sem invalidar as atividades seguintes. Repetir o argumento demonstra a otimalidade.

```text
ordene atividades por término crescente
para cada atividade nessa ordem
    se for compatível com as já escolhidas
        acrescente-a à solução
```

O critério não é universal: escolher a atividade mais curta ou a de início mais cedo pode impedir uma solução com mais atividades. A prova pertence ao problema e à regra exatos.

## Escolhas que falham

No [[Problema do Troco]], escolher sempre a maior moeda não excedente funciona para alguns sistemas, mas falha com moedas 1, 3 e 4 no valor 6. A regra produz $4+1+1$, com três moedas; $3+3$ usa duas.

Na [[Problema da Mochila|mochila 0/1]], ordenar pela razão valor/peso pode bloquear uma combinação melhor. Na mochila fracionária, em que se pode tomar frações de um item, essa mesma regra é ótima. Alterar a restrição muda a validade da estratégia.

## Diferença para busca gulosa

A [[Busca Gulosa]] em grafos ordena a fronteira por uma [[Heurísticas|heurística]] $h(v)$ de proximidade ao objetivo. Essa prioridade não vem acompanhada de uma propriedade de troca que garanta o menor caminho. Uma heurística até pode ser admissível e, ainda assim, a busca que ignora o custo já percorrido retornar um caminho caro.

“Guloso” descreve um padrão de decisão local. Pode designar um algoritmo exato com prova, uma aproximação com garantia específica ou uma heurística sem garantia de qualidade. É preciso declarar qual desses compromissos foi demonstrado, em vez de concluir que toda escolha local é ótima ou que toda regra gulosa é incorreta.

Área: [[Técnicas de Construção de Algoritmos]]. Navegação geral: [[Análise e Construção de Algoritmos]].
