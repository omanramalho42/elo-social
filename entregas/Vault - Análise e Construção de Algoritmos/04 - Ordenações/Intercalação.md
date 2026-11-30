# Intercalação

Intercalar é produzir uma sequência ordenada a partir de duas sequências já ordenadas. Essa é a etapa de combinação do [[MergeSort]]. Mantemos um índice no início de cada metade e escolhemos o menor dos dois valores disponíveis.

## Exemplo

Para $L=[1,5]$ e $R=[2,4]$, comparamos 1 e 2 e retiramos 1 de $L$. Depois comparamos 5 e 2, retirando 2 de $R$. Comparamos 5 e 4, retirando 4. Como $R$ acabou, copiamos o 5 restante. O resultado é $[1,2,4,5]$, com três comparações entre chaves e quatro gravações de elementos.

```text
i ← início da metade esquerda
j ← início da metade direita
enquanto as duas metades tiverem elementos
    se A[i] <= A[j]
        copie A[i] para a saída; avance i
    senão
        copie A[j] para a saída; avance j
copie os elementos restantes de qualquer metade
```

A escolha de `<=` dá preferência à metade esquerda no empate, preservando a estabilidade. Em cada passo, o menor elemento ainda não copiado está na frente de uma das duas metades. Logo, escolher o menor desses candidatos preserva a saída ordenada.

## Custo para metades de tamanhos $p$ e $q$

Cada comparação retira um elemento de uma das metades. Quando só resta um elemento no conjunto inteiro, uma metade necessariamente está vazia; portanto não pode haver mais que $p+q-1$ comparações. Esse limite é atingido quando os valores se alternam até o fim.

O mínimo de comparações é $\min(p,q)$: a menor metade pode esgotar antes de qualquer retirada da outra. Entretanto, o custo total não cai para constante, pois todos os $m=p+q$ elementos precisam ser escritos na saída. Há exatamente $m$ escritas nessa etapa e, na implementação de [[MergeSort]], mais $m$ cópias de volta para o vetor original. Assim,

$$c_1m\le T_{\mathrm{intercalar}}(m)\le c_2m+c_3,$$

e o custo é $\Theta(m)$ em todos os arranjos. Essa conclusão vale mesmo quando há poucas comparações entre chaves. A implementação Java completa, incluindo a intercalação, está na nota [[MergeSort]].

Área: [[Algoritmos de Ordenação]]. Navegação geral: [[Análise e Construção de Algoritmos]].
