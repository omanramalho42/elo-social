# Análise de Chamadas Recursivas

Para analisar recursão, identifique o tamanho do estado, as bases, as chamadas feitas em cada caminho e o trabalho externo. Depois separe o custo total de tempo da quantidade de chamadas simultaneamente ativas.

Uma chamada $T(n-1)$ com trabalho constante produz $T(n)=T(n-1)+c$, portanto $T(n)=d+cn$. A profundidade também é linear. Uma chamada $T(n/2)$ com trabalho constante produz $T(n)=d+c\log_2n$ para potências de dois; tanto tempo quanto pilha são logarítmicos.

Duas chamadas de metade do tamanho com trabalho constante produzem $T(n)=2T(n/2)+c$. Há $n$ folhas e $n-1$ nós internos em uma árvore binária cheia, então o total de chamadas é $2n-1$ e o tempo é linear. A profundidade, entretanto, permanece logarítmica.

Se o trabalho local passa a ser $cn$, a mesma árvore tem custo $cn$ por nível e passa a custar $\Theta(n\log n)$. Isso é o que ocorre no [[MergeSort]]: não se deve inferir o tempo contando apenas chamadas.

## Chamadas condicionais e retorno

```text
se condição
    resolver(metade esquerda)
senão
    resolver(metade direita)
```

O trecho faz uma chamada por execução, porque os ramos são exclusivos. Já duas linhas consecutivas chamando as duas metades fazem duas chamadas e somam seus tempos, embora a pilha não contenha as duas subárvores completas simultaneamente.

O espaço da pilha acompanha o caminho ativo mais longo. O [[Fibonacci]] ingênuo leva tempo exponencial e pilha linear; o [[MergeSort]] leva tempo linearítmico e pilha logarítmica, além do vetor auxiliar linear. A linguagem Java não garante otimização de recursão de cauda, portanto substituir um laço por uma chamada final não permite declarar espaço constante automaticamente.

[[Extração de Recorrências do Pseudocódigo]] formaliza esse procedimento; [[Caso Base e Condição de Parada]] fornece a prova de término que deve acompanhá-lo.

Área: [[Abordagens de Programação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
