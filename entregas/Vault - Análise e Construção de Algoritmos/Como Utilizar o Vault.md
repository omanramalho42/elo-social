# Como Utilizar o Vault

Extraia o ZIP e, no Obsidian, escolha **Abrir pasta como vault**. Selecione a pasta que contém [[Análise e Construção de Algoritmos]], a página inicial. Nenhum plugin comunitário é necessário. Os links com colchetes duplos abrem outras notas; as equações usam o mecanismo matemático padrão do Obsidian.

O percurso didático recomendado é fundamentos, recorrências, buscas, ordenações, comparação entre iteração e recursão e técnicas de construção. As pastas de buscas e ordenações são independentes e completas. As páginas centrais oferecem o índice da área, enquanto as notas aprofundam um único conceito.

## Convenções de leitura e execução

Os vetores usam índices de zero a $n-1$. Intervalos $[esq,dir]$ incluem as duas extremidades. O pseudocódigo usa atribuição $\leftarrow$, divisão inteira indicada por piso e avaliação de `e` e `ou` com curto-circuito. Um laço de $a$ até $b$ não executa quando $a>b$. Salvo indicação contrária, $\log n$ significa $\log_2 n$ e o modelo de custo atribui tempo constante a operações sobre inteiros de tamanho fixo.

As classes Java são independentes, sem pacotes. Copie cada bloco Java integralmente para um arquivo com o nome da classe e extensão `.java`. Compile com `javac NomeDaClasse.java` e chame os métodos a partir de uma classe com `main` ou do JShell. Não há dependências externas. Os métodos trabalham com vetores não nulos; índices e dimensões devem respeitar os contratos apresentados. A maioria dos métodos é `static` para tornar a chamada direta.

As ordenações por comparação modificam o próprio vetor. O Counting Sort devolve outro vetor. As buscas retornam um índice ou `-1`; a busca em grafo retorna um vetor com o caminho ou um vetor vazio. A busca binária exige entrada ordenada: o custo de produzi-la deve ser contabilizado separadamente quando necessário.

Uma comparação entre chaves é uma comparação entre valores do problema. Comparações de índices, testes de laço e atribuições continuam compondo o tempo total, mas não entram automaticamente no contador de comparações entre chaves. Cada nota identifica a operação contada. Fórmulas exatas pertencem à implementação descrita; outras variantes podem ter constantes diferentes.

## Precisão matemática

Usamos $\Theta$ quando demonstramos limites superior e inferior da mesma ordem. $O$ é somente limite superior e $\Omega$ é somente inferior. Melhor caso, pior caso e esperança são funções distintas. Um custo esperado exige explicitar a distribuição das entradas ou as escolhas aleatórias.

As demonstrações inicialmente podem assumir $n=2^q$ para simplificar divisões; pisos e tetos alteram constantes, mas não as ordens demonstradas nas situações tratadas. $n=0$ deve ser verificado no código, mesmo quando uma fórmula assintótica considera $n\ge1$.

Consulte [[Referências Acadêmicas]] para leituras complementares e [[Verificação do Material]] para o alcance da conferência desta entrega.
