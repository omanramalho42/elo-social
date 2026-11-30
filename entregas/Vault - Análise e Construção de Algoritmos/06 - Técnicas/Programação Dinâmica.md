# Programação Dinâmica

Programação dinâmica descreve um problema por estados e transições e reutiliza respostas de estados repetidos. Em problemas de otimização, buscamos subestrutura ótima: uma solução ótima pode ser composta por soluções ótimas de subproblemas compatíveis. A economia aparece quando há subproblemas sobrepostos; sem sobreposição, armazenar tudo pode apenas acrescentar memória.

## Construir uma solução

Primeiro defina exatamente o significado de cada estado. Depois estabeleça bases e uma transição que dependa apenas de estados menores segundo uma ordem sem ciclos. Escolha então se os estados serão calculados sob demanda ou em ordem previamente conhecida. Por fim, conte estados e custo por transição; se quiser a solução completa, armazene decisões suficientes para reconstruí-la.

No [[Fibonacci]], o estado é $F(i)$, as bases são $F(0)=0$ e $F(1)=1$, e a transição é $F(i)=F(i-1)+F(i-2)$. Existem $n+1$ estados e trabalho constante para cada um. A versão tabulada faz $n-1$ adições, em vez de repetir a mesma soma em uma árvore exponencial.

## Memoização e tabulação

Memoização usa uma função recursiva e uma tabela: se um estado já está pronto, retorna a resposta salva; caso contrário, calcula, salva e retorna. Tabulação organiza os estados de baixo para cima, garantindo que as dependências já estejam prontas. As duas técnicas podem implementar a mesma recorrência de valores sem possuir a mesma pilha de execução.

```text
resolver(estado)
    se estado já foi calculado: retorne tabela[estado]
    se estado é básico: resposta ← valor da base
    senão: resposta ← combinar respostas das dependências
    salve e marque estado como calculado
    retorne resposta
```

Usar uma marca separada é importante quando zero também é uma resposta legítima. Uma entrada não calculada não deve ser confundida com uma solução de valor zero.

## Contagem em exemplos clássicos

No [[Problema do Troco]], há $V+1$ estados de valor e até $m$ moedas candidatas em cada transição, dando $\Theta(mV)$ para a versão apresentada quando ambos os parâmetros são positivos. Na [[Problema da Mochila|mochila 0/1]], há $(n+1)(W+1)$ estados e duas alternativas por estado, produzindo $\Theta(nW)$ no modelo usual de $n,W\ge1$. As notas desenvolvem as equações e os laços completos.

A escolha do estado é crucial: omitir quais itens ainda estão disponíveis pode permitir reutilizar um item proibido. Além disso, dependência linear de um valor numérico como $W$ não equivale a tempo polinomial no número de bits que codifica $W$. Programação dinâmica não é uma garantia universal de eficiência.

Compare com [[Algoritmos Gulosos]], que escolhem uma alternativa irrevogavelmente, e [[Força Bruta]], que pode recalcular o mesmo estado diversas vezes.

Área: [[Técnicas de Construção de Algoritmos]]. Navegação geral: [[Análise e Construção de Algoritmos]].
