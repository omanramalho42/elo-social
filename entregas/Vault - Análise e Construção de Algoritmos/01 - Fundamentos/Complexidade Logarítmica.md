# Complexidade Logarítmica

A origem mais comum de $\Theta(\log n)$ é reduzir o problema por um fator constante em cada passo.

```text
m ← n
enquanto m > 1
    m ← piso(m / 2)
```

Assumindo $n=2^q$, após uma rodada resta $n/2$; após duas, $n/4$; após $r$, $n/2^r$. A parada ocorre quando $n/2^r=1$. Portanto $2^r=n$ e $r=\log_2 n=q$. Para $n\ge1$ inteiro, com piso, o número de rodadas é $\lfloor\log_2 n\rfloor$.

Se cada rodada custa $c>0$, então

$$T(n)=c\lfloor\log_2 n\rfloor+d=\Theta(\log n)\quad(n\ge2).$$

Uma forma equivalente de gerar logaritmos é duplicar um contador: $1,2,4,8,\ldots$. Após $r$ duplicações ele vale $2^r$; alcançar $n$ exige aproximadamente $\log_2 n$ passos. Em código real, a multiplicação deve respeitar o limite do tipo inteiro para evitar estouro.

A [[Busca Binária Iterativa]] e a [[Busca Binária Recursiva]] conservam apenas metade do intervalo a cada rodada. O importante é haver **uma** continuação por metade. Processar as duas metades, como faz o [[MergeSort]], produz outra contagem: o número de ramos também entra no custo.

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
