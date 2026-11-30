# Técnicas de Construção de Algoritmos

Uma técnica de construção orienta como formular soluções e explorar a estrutura de um problema. Ela deve ser escolhida junto de uma prova de correção e uma análise de custo. Técnicas podem ser combinadas: um algoritmo recursivo pode utilizar memoização, e uma heurística pode fornecer uma solução inicial para outra busca.

## Técnicas independentes

[[Força Bruta]] examina possibilidades diretamente e serve como referência para instâncias pequenas. [[Divisão e Conquista]] resolve instâncias menores e combina respostas. [[Programação Dinâmica]] reutiliza estados sobrepostos. [[Algoritmos Gulosos]] comprometem-se com escolhas locais, que precisam de prova de segurança quando se exige ótimo. [[Heurísticas]] orientam decisões por estimativas e são avaliadas conforme suas garantias e resultados.

| Problema | Estratégia discutida | Questão central |
|---|---|---|
| [[Fibonacci]] | recursão, memoização e iteração | quais estados estão sendo repetidos? |
| [[Seleção de Atividades]] | escolha por menor término | por que a troca preserva uma solução ótima? |
| [[Problema do Troco]] | guloso e programação dinâmica | a maior moeda é sempre segura? |
| [[Problema da Mochila]] | enumeração e programação dinâmica | cada item pode ser usado quantas vezes? |
| [[Busca Gulosa]] | prioridade pela heurística | a estimativa garante o menor caminho? |

Os exemplos incluem pseudocódigos, implementações Java e custos derivados. As diferenças entre mochila fracionária e 0/1, troco geral e sistemas particulares e algoritmos gulosos exatos e busca por heurística são parte da definição do problema, não exceções que podem ser ignoradas.

Ao propor uma solução, pergunte qual é o estado, quais alternativas foram descartadas, por que a decisão é correta e qual quantidade de estados ou candidatos será realmente examinada. [[Fundamentos da Análise]] e [[Relações de Recorrência]] fornecem os instrumentos para justificar a resposta.

Navegação geral: [[Análise e Construção de Algoritmos]].
