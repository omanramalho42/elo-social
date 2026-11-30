# Construção do Heap

A construção de baixo para cima transforma um vetor arbitrário em um max-heap. As folhas já satisfazem a propriedade, pois não têm filhos. Corrigimos os nós internos do último para o primeiro; quando um nó é visitado, seus filhos já iniciam heaps válidos, atendendo à pré-condição de [[MaxHeapify]].

```text
para i ← piso(n / 2) - 1 decrescendo até 0
    maxHeapify(A, n, i)
```

A implementação completa aparece em [[HeapSort]], e a classe independente de MaxHeapify permite usar o mesmo laço. Em `[5, 1, 4, 2]`, o último pai é o índice 1. Corrigi-lo produz `[5, 2, 4, 1]`. Corrigir a raiz não altera o resultado, pois 5 já domina 2 e 4.

## Por que a análise ingênua dá $O(n\log n)$

Há $\lfloor n/2\rfloor$ chamadas, e cada chamada custa no máximo $O(\log n)$. Multiplicar fornece $O(n\log n)$, um limite superior correto. O erro é tratá-lo como custo justo: quase todas as chamadas partem de nós muito mais baixos que a raiz.

## Contagem por altura

Um nó de índice $i$ possui um descendente à esquerda a distância $h$ quando o índice $2^h(i+1)-1$ ainda é menor que $n$. Como os índices são inteiros, isso equivale a $i+1\le\lfloor n/2^h\rfloor$. Por ser uma árvore completa, a existência desse descendente caracteriza altura pelo menos $h$. Portanto,

$$N_{\ge h}=\left\lfloor\frac n{2^h}\right\rfloor.$$

O número $N_h$ de nós de altura exatamente $h$ não supera esse valor. O custo de corrigir um nó de altura $h\ge1$ é no máximo $ch+d$; como $h\ge1$, podemos absorver $d$ em outra constante vezes $h$. Logo,

$$T_{\mathrm{construir}}(n)\le c'\sum_{h=1}^{\lfloor\log_2n\rfloor}hN_h+an\le c'n\sum_{h=1}^{\infty}\frac h{2^h}+an.$$

A soma ponderada vale 2, como demonstrado em [[Somatórios e Séries Harmônicas]]. Assim $T(n)\le(2c'+a)n=O(n)$.

Podemos obter um limite ainda mais direto contando quantos nós podem realizar a primeira descida, quantos podem realizar a segunda, e assim por diante:

$$\sum_i\operatorname{altura}(i)=\sum_{h\ge1}N_{\ge h}\le\sum_{h\ge1}\frac n{2^h}=n.$$

O laço visita obrigatoriamente $\lfloor n/2\rfloor$ nós internos, fazendo ao menos trabalho constante em cada um. Portanto o custo também é $\Omega(n)$ e a construção é $\Theta(n)$.

## Construir não é inserir repetidamente

Outra estratégia cria um heap vazio e insere os elementos um a um, subindo cada novo valor. Cada inserção pode percorrer $\Theta(\log i)$ níveis. Em uma sequência crescente para max-heap, esse caminho longo ocorre repetidamente e o total pode ser $\Theta(\sum_{i=1}^{n}\log i)=\Theta(n\log n)$. Essa é uma construção diferente. A garantia linear pertence à construção de baixo para cima usada no [[HeapSort]].

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
