# Desempenho Empírico

A análise empírica mede uma implementação em uma máquina e em entradas concretas. Ela complementa a [[Função de Custo]] ao revelar constantes, efeitos de memória, compilação e características dos dados. Não demonstra, sozinha, um limite assintótico para todas as entradas.

## Como conduzir uma comparação

Escolha vários tamanhos, por exemplo $n,2n,4n,8n$, e mantenha o mesmo tipo de entrada para todos os algoritmos. Compare dados aleatórios, ordenados, invertidos e com repetições, pois [[Insertion Sort]] e [[QuickSort]] respondem de maneira diferente a essas famílias. Faça várias execuções por tamanho e informe mediana e dispersão. Use a mesma semente para reproduzir os dados, quando houver aleatoriedade.

Em Java, `System.nanoTime()` mede diferenças de tempo; seu valor absoluto não representa uma data. Prepare os dados antes do trecho cronometrado, evite impressão no intervalo e consuma o resultado para impedir que o experimento meça trabalho eliminado. O aquecimento da JVM, o JIT, a coleta de lixo e outras tarefas do sistema influenciam a medição. Uma ferramenta de microbenchmark pode controlar parte desses fatores; os exemplos didáticos não pretendem substituí-la.

## Razão de crescimento

Se $T(n)\approx cn^p$, então

$$\frac{T(2n)}{T(n)}\approx\frac{c(2n)^p}{cn^p}=2^p.$$

Razões próximas de 2 sugerem comportamento linear; próximas de 4, quadrático, no intervalo medido. Para $T(n)=cn\log_2 n$,

$$\frac{T(2n)}{T(n)}=2\frac{\log_2 n+1}{\log_2 n}=2+\frac{2}{\log_2 n}.$$

O valor fica acima de 2 e aproxima-se de 2 lentamente. Assim, poucos pontos podem confundir linear com linearítmico. Para um custo exponencial $2^n$, a razão é $2^{2n}/2^n=2^n$, e cresce com $n$.

Registre ambiente, versão do compilador, família de entradas, tamanhos e critério de resumo. Nenhum tempo físico foi inventado neste Vault: os exemplos numéricos de operações são contagens teóricas.

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
