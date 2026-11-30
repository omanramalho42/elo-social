# Melhor Caso

Para o conjunto $I_n$ de entradas de tamanho $n$, definimos

$$T_{\mathrm{melhor}}(n)=\min_{x\in I_n}T(x).$$

O melhor caso descreve a entrada mais favorável de cada tamanho. Ele não representa garantia de rapidez para uma entrada arbitrária. Na [[Busca Linear Iterativa]], encontrar o alvo na posição zero exige uma comparação entre chaves, independentemente de $n\ge1$. Portanto $C_{\mathrm{melhor}}(n)=1$ e $T_{\mathrm{melhor}}(n)=\Theta(1)$.

Na versão otimizada do [[Bubble Sort]], um vetor já ordenado causa uma passagem de $n-1$ comparações e nenhuma troca. O sinalizador detecta a ausência de trocas e encerra o algoritmo; o melhor caso é $\Theta(n)$. Sem esse sinalizador, a versão que sempre executa todas as passagens continua quadrática mesmo em entrada ordenada.

No [[Selection Sort]], a posição do menor elemento não evita o exame do restante do sufixo. A contagem continua sendo $(n-1)+(n-2)+\cdots+1=n(n-1)/2$. Por isso, o melhor caso é $\Theta(n^2)$.

Esses exemplos mostram que melhor caso depende do comportamento real da implementação. A simples existência de uma entrada ordenada não torna uma ordenação linear. Compare com [[Caso Médio]] e [[Pior Caso]].

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
