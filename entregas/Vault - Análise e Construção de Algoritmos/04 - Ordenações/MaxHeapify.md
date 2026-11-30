# MaxHeapify

O MaxHeapify corrige a raiz de uma subárvore de max-heap sob uma pré-condição essencial: as subárvores dos filhos já são max-heaps. Somente o valor da raiz pode estar menor do que deveria. Se toda a subárvore estiver desorganizada, uma única execução não basta.

## Funcionamento

Em `[1, 7, 6, 4, 3, 5]`, os filhos da raiz são 7 e 6. O maior é 7; trocamos 1 com 7 e obtemos `[7, 1, 6, 4, 3, 5]`. O 1 agora está no índice 1, com filhos 4 e 3. Trocamos com 4: `[7, 4, 6, 1, 3, 5]`. O 1 chegou a uma folha e a propriedade está restaurada.

Após a troca, a antiga raiz fica abaixo do maior filho. O novo pai domina ambos os filhos; somente a posição para a qual o valor desceu pode continuar violando a regra. Por isso, seguimos um único caminho descendente.

```text
enquanto raiz tiver filho esquerdo
    maior ← índice do filho esquerdo
    se filho direito existe e tem valor maior
        maior ← índice do filho direito
    se A[raiz] >= A[maior]: retorne
    troque A[raiz] e A[maior]
    raiz ← maior
```

## Java independente

O contrato exige $0\le tamanho\le A.length$ e uma raiz válida quando o heap não é vazio. A versão também aceita `tamanho = 0` e `raiz = 0` como operação vazia.

```java
class MaxHeapify {
    static void corrigir(int[] a, int tamanho, int raiz) {
        while (raiz < tamanho / 2) {
            int esquerdo = 2 * raiz + 1;
            int direito = esquerdo + 1;
            int maior = esquerdo;
            if (direito < tamanho && a[direito] > a[esquerdo]) maior = direito;
            if (a[raiz] >= a[maior]) return;
            int temp = a[raiz]; a[raiz] = a[maior]; a[maior] = temp;
            raiz = maior;
        }
    }
}
```

A condição `raiz < tamanho / 2` identifica os nós internos e garante que calcular o índice do filho esquerdo permaneça dentro da faixa representável pelos índices de um vetor Java.

## Recorrência pela altura

Se a subárvore tem altura $h$, uma descida reduz essa altura em pelo menos uma unidade. Contando o pior trabalho por nível:

$$M(0)=d,\qquad M(h)\le M(h-1)+c.$$

Expandindo, $M(h)\le d+ch=O(h)$. Há heaps nos quais um valor muito pequeno precisa chegar ao último nível, impondo $\Omega(h)$. Assim, o pior caso por altura é $\Theta(h)$; para um heap completo com $n$ nós na raiz, $h=\lfloor\log_2n\rfloor$ e o pior caso é $\Theta(\log n)$.

Cada nível visitado faz no máximo uma comparação entre os filhos e uma entre a raiz e o maior filho: no máximo duas comparações de chaves por nível. Se a raiz já domina os filhos, o melhor caso é $\Theta(1)$. A versão iterativa usa $\Theta(1)$ espaço auxiliar. Uma versão recursiva que repetisse o procedimento no maior filho manteria o tempo, mas acrescentaria pilha $O(h)$.

Essa análise não autoriza multiplicar o custo máximo da raiz por todos os nós na [[Construção do Heap]]: cada posição possui sua própria altura.

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
