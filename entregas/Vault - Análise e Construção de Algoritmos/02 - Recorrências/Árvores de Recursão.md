# Árvores de Recursão

Uma árvore de recursão representa cada chamada como um nó e cada chamada gerada como uma aresta. O custo total é a soma dos trabalhos locais de todos os nós, incluindo as bases. A árvore torna visíveis três grandezas diferentes: profundidade, quantidade de chamadas por nível e custo por chamada.

## Divisão equilibrada com custo linear

Para $T(n)=2T(n/2)+cn$, $T(1)=d$, $n=2^q$:

| Nível $i$ | Número de nós | Tamanho por nó | Custo agregado não básico |
|---|---:|---:|---:|
| 0 | 1 | $n$ | $cn$ |
| 1 | 2 | $n/2$ | $cn$ |
| 2 | 4 | $n/4$ | $cn$ |
| $i<q$ | $2^i$ | $n/2^i$ | $2^icn/2^i=cn$ |

Há $q=\log_2n$ níveis não básicos. O nível $q$ contém $2^q=n$ folhas, cada uma com custo $d$. Portanto $T(n)=cnq+dn=\Theta(n\log n)$.

## Custo quadrático no nó

Para $T(n)=2T(n/2)+cn^2$, o custo do nível $i$ é

$$2^ic(n/2^i)^2=\frac{cn^2}{2^i}.$$

Somando os $q$ níveis, $cn^2\sum_{i=0}^{q-1}2^{-i}=2cn^2(1-1/n)$. As folhas custam $dn$. A raiz já custa $cn^2$ e o total é no máximo $2cn^2+dn$, então $T(n)=\Theta(n^2)$.

## Custo constante no nó

Em $T(n)=2T(n/2)+c$, o nível $i$ custa $c2^i$. A soma dos níveis internos é $c(2^q-1)=c(n-1)$; as folhas custam $dn$. Logo o custo é $\Theta(n)$. A mesma forma de divisão pode, portanto, produzir ordens diferentes dependendo do trabalho local.

Árvores desiguais exigem cuidado: nem todas as folhas aparecem no mesmo nível. A nota [[QuickSort com Divisão 67-33]] constrói limites sem presumir que todos os níveis estejam completos.

Área: [[Relações de Recorrência]]. Navegação geral: [[Análise e Construção de Algoritmos]].
