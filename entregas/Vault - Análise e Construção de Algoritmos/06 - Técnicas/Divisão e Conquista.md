# Divisão e Conquista

Divisão e conquista resolve um problema decompondo-o em instâncias menores, resolvendo-as e combinando suas respostas. As três etapas são divisão, conquista recursiva e combinação. A base resolve uma instância pequena diretamente.

No [[MergeSort]], a divisão corta o intervalo em metades, as chamadas ordenam cada metade e a [[Intercalação]] combina as respostas em tempo linear. Sua recorrência é $T(n)=2T(n/2)+\Theta(n)$, com solução $\Theta(n\log n)$ desenvolvida na nota do algoritmo.

No [[QuickSort]], a divisão já reorganiza os dados por meio do pivô. As chamadas ordenam os dois lados e não há uma intercalação posterior; o custo de combinar é constante. A recorrência depende da posição final do pivô: $T(n)=T(s)+T(n-1-s)+\Theta(n)$.

```text
resolver(problema)
    se problema for básico: retorne resposta direta
    divida em subproblemas menores
    resolva recursivamente os subproblemas necessários
    combine e retorne as respostas
```

## Uma metade ou duas

A [[Busca Binária Recursiva]] reduz o espaço de busca à metade e continua somente no lado compatível com a comparação. Ela costuma ser apresentada na família de divisão e conquista; em uma classificação mais estrita, é redução e conquista, pois explora apenas um subproblema. A recorrência é $T(n)=T(n/2)+\Theta(1)$, não $2T(n/2)$.

## Relação com programação dinâmica

Dividir não garante economia quando as chamadas repetem os mesmos estados. O [[Fibonacci]] ingênuo pede $F(n-1)$ e $F(n-2)$; o segundo já aparece dentro da expansão do primeiro. Isso não se comporta como duas metades independentes do MergeSort. [[Programação Dinâmica]] reconhece a sobreposição e calcula cada estado uma única vez.

As limitações incluem a qualidade da divisão, o custo da combinação e a memória da recursão. Uma árvore rasa com muitos nós ainda pode realizar bastante trabalho. Por isso, profundidade não é uma análise completa: use [[Extração de Recorrências do Pseudocódigo]] e [[Árvores de Recursão]]. A técnica pode favorecer processamento paralelo em subproblemas independentes, mas a análise deste Vault considera execução sequencial.

Área: [[Técnicas de Construção de Algoritmos]]. Navegação geral: [[Análise e Construção de Algoritmos]].
