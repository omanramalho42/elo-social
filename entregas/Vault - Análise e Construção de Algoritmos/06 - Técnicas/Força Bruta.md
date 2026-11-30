# Força Bruta

A força bruta resolve um problema examinando diretamente as possibilidades relevantes, sem usar uma estrutura especial para eliminar grandes famílias de candidatos. Ela é valiosa como solução inicial, como referência de correção e para instâncias pequenas. Uma busca exaustiva corretamente delimitada garante encontrar uma solução ótima se comparar todos os candidatos viáveis.

Na [[Busca Linear Iterativa]], examinar cada elemento é uma forma simples de força bruta. No [[Selection Sort]], procurar o menor de cada sufixo comparando todos os seus elementos também segue essa ideia. Nem toda força bruta é exponencial: a quantidade de candidatos é que determina a ordem.

## Subconjuntos na mochila

Para $n$ itens, cada item tem duas opções: entrar ou ficar fora. O número de subconjuntos é $2\cdot2\cdots2=2^n$. Uma enumeração binária completa tem recorrência de chamadas $C(n)=2C(n-1)+1$, com $C(0)=1$, logo $C(n)=2^{n+1}-1$. A solução completa em Java está em [[Problema da Mochila]].

```text
melhor(i, capacidade)
    se i = n: retorne 0
    sem ← melhor(i + 1, capacidade)
    se peso[i] > capacidade: retorne sem
    com ← valor[i] + melhor(i + 1, capacidade - peso[i])
    retorne máximo(sem, com)
```

Se todos os itens cabem em qualquer ramo, a árvore explora todas as escolhas e tem tempo $\Theta(2^n)$. A pilha contém no máximo $n+1$ chamadas, portanto ocupa $\Theta(n)$, embora o número total de chamadas seja exponencial. A poda de itens que não cabem pode reduzir o trabalho em entradas concretas, mas não elimina esse pior caso.

## Limitações e uso como referência

Uma força bruta que copia ou reavalia cada subconjunto inteiro pode gastar $\Theta(n2^n)$, em vez de $\Theta(2^n)$. Na recursão acima, valores e capacidades são propagados com trabalho constante por nó, explicando a diferença.

Quando vários ramos repetem o mesmo estado, [[Programação Dinâmica]] pode reutilizar resultados. Quando existe uma propriedade de escolha segura, [[Algoritmos Gulosos]] podem evitar a enumeração. Quando não há garantia simples e a instância é grande, [[Heurísticas]] podem fornecer soluções úteis sem provar otimalidade. Uma implementação de força bruta em instâncias pequenas ajuda a conferir essas alternativas.

Área: [[Técnicas de Construção de Algoritmos]]. Navegação geral: [[Análise e Construção de Algoritmos]].
