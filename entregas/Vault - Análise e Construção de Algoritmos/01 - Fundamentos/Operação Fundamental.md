# Operação Fundamental

A operação fundamental é a ação escolhida para representar o trabalho dominante. Na busca linear, costuma ser a comparação entre o alvo e um elemento. Em uma ordenação por comparação, pode ser a comparação de chaves. Em uma multiplicação de matrizes, uma escolha natural é a multiplicação escalar.

Contar uma operação fundamental é útil quando as demais operações têm quantidade proporcional à dela ou quando se quer medir um recurso específico. O resultado precisa dizer o que foi contado. Uma comparação entre chaves não equivale a todos os testes booleanos executados pelo programa.

## Do contador ao tempo

Se uma busca examina $q$ posições, executa exatamente $q$ comparações `a[i] == alvo`. Suponha que cada exame use, além disso, no máximo $r$ operações constantes, e que o preparo custe $d$. Então existem constantes positivas $c_1,c_2$ tais que

$$c_1q\le T\le c_2q+d.$$

Quando $q$ cresce, o tempo é $\Theta(q)$. Já no [[Counting Sort]], contar apenas comparações entre chaves perde quase todo o trabalho: inicializar $k$ contadores e percorrer $n$ elementos custa tempo mesmo sem comparar pares de chaves.

Na [[Busca Binária Iterativa]], cada rodada pode testar igualdade e depois ordem. Se há $q$ rodadas e o alvo aparece na última, o código apresentado realiza $q$ testes de igualdade e $q-1$ testes de ordem, totalizando $2q-1$ comparações entre chaves. Agrupar ambos como uma comparação conceitual de três resultados é outro modelo, que deve ser declarado.

Uma boa análise mantém o mesmo modelo do começo ao fim e separa a contagem exata da [[Ordem de Crescimento]].

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
