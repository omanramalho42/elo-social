# Relações de Recorrência

Uma relação de recorrência define o custo de uma instância em função de custos de instâncias menores. Ela precisa incluir bases e trabalho local, além da quantidade e dos tamanhos das chamadas. Resolver a relação é obter uma expressão ou limites que dependam diretamente do tamanho inicial.

## Roteiro de estudo

Comece por [[Caso Base e Condição de Parada]] e [[Extração de Recorrências do Pseudocódigo]]. Depois use [[Método da Expansão]] para revelar padrões e [[Método da Substituição]] para provar limites por indução. [[Árvores de Recursão]] organiza as contagens por nível. O [[Teorema Mestre]] resume os casos que se ajustam à sua forma; [[Somatórios e Séries Harmônicas]] desenvolve as ferramentas algébricas usadas nas resoluções.

## Formas que precisam ser distinguidas

| Recorrência, com base constante | Solução demonstrada | Mecanismo |
|---|---|---|
| $T(n)=T(n-1)+c$ | $\Theta(n)$ | $n$ parcelas constantes |
| $T(n)=T(n/2)+c$ | $\Theta(\log n)$ | um caminho com reduções pela metade |
| $T(n)=T(n/2)+cn$ | $\Theta(n)$ | custos geométricos decrescentes |
| $T(n)=2T(n/2)+c$ | $\Theta(n)$ | quantidade linear de nós |
| $T(n)=2T(n/2)+cn$ | $\Theta(n\log n)$ | custo linear por nível |
| $T(n)=T(n-1)+cn$ | $\Theta(n^2)$ | soma aritmética |
| $T(n)=2T(n-1)+c$ | $\Theta(2^n)$ | árvore de escolhas binárias |

As demonstrações estão nas notas dos métodos, em [[Complexidade Exponencial]] e nos algoritmos correspondentes. A tabela não substitui verificar se o pseudocódigo realmente gera a recorrência.

## Conexões com algoritmos

A [[Busca Binária Recursiva]] faz uma chamada para metade do intervalo. O [[MergeSort]] resolve as duas metades e depois intercala. O [[QuickSort]] resolve dois lados cujo tamanho depende do pivô. O [[Fibonacci]] cria estados sobrepostos, que a programação dinâmica pode reutilizar. Essa comparação mostra por que a palavra “recursivo” não determina uma complexidade.

Navegação geral: [[Análise e Construção de Algoritmos]].
