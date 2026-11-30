# Complexidade Constante

Um trecho tem custo $\Theta(1)$ quando a quantidade de trabalho é limitada por constantes independentes de $n$. Isso não significa duração nula nem exatamente uma instrução de máquina.

```text
primeiro(A, n)
    se n = 0
        retorne erro
    retorne A[0]
```

Existe um teste, um desvio e no máximo um acesso. Podemos escrever $T(n)=c_0+c_1$ no caminho de sucesso. Para $n\ge1$, esse valor é constante. O fato de o vetor ter um milhão de elementos não altera a posição acessada.

Um laço com limite literal também é constante:

```text
para i ← 0 até 9
    execute operação constante
```

Há dez execuções. Se o preparo custa $d$ e cada repetição custa $c$, $T(n)=10c+d=\Theta(1)$. Em contrapartida, `para i de 0 até n-1` tem limite variável e produz [[Complexidade Linear]].

A conclusão depende do [[Tamanho da Entrada e Modelo de Custo]]. Acessar `A[0]` é constante para um vetor; localizar o primeiro registro que satisfaça uma condição não é necessariamente constante. Copiar um vetor inteiro também não é um simples acesso, pois demanda visitar suas posições.

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
