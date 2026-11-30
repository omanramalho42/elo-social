# Escolha do Pivô

O pivô determina quantos valores ficam em cada subproblema do [[QuickSort]]. A escolha desejável é um valor próximo da mediana das chaves, não necessariamente o elemento da posição central do vetor. Um vetor desorganizado pode ter seu menor valor exatamente no meio físico.

Escolher o primeiro ou o último elemento custa $\Theta(1)$, mas cria previsibilidade. Com o último pivô e partição de Lomuto, um vetor crescente produz sempre a divisão $n-1$ e 0. Um vetor decrescente também pode produzir sucessivos extremos e custo quadrático.

Escolher o índice central custa constante e pode funcionar bem para certas entradas ordenadas, mas não garante divisão por valores. A mediana de três, entre primeiro, meio e último, também usa quantidade constante de comparações e reduz alguns casos ruins; ainda existem entradas que provocam divisões inadequadas.

## Pivô aleatório

Sortear uniformemente uma posição do intervalo custa tempo esperado constante no gerador padrão e torna cada posição igualmente provável. A análise para chaves distintas passa a depender dos sorteios internos, sem exigir uma entrada aleatória. O resultado é custo esperado $\Theta(n\log n)$, mas ainda há execuções de pior caso quadrático. Veja [[QuickSort com Pivô Aleatório]].

O mesmo benefício não resolve automaticamente muitos iguais. Se todos os valores são iguais, qualquer pivô é igual a todos os outros. Na partição com `<=`, todos vão para o primeiro grupo, deixando $n-1$ e 0. Uma partição em três grupos, menores, iguais e maiores, evita recursão sobre o grupo de iguais e pode tratar essa entrada em tempo linear.

## Preço de escolher melhor

Encontrar uma mediana exata ordenando todo o intervalo acrescentaria um trabalho de ordenação à própria escolha e não pode ser tratado como constante. Há métodos de seleção linear para obter a mediana, mas sua implementação e suas constantes fogem ao exemplo introdutório. Para compreender a análise, assuma explicitamente a forma da divisão e contabilize o custo do método de escolha.

[[QuickSort com Divisão 50-50]] mostra a árvore ideal. [[QuickSort com Divisão 67-33]] mostra que uma assimetria fixa ainda preserva a ordem linearítmica. Somente o índice do pivô, sem informação sobre os valores, não basta para escolher uma dessas recorrências.

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
