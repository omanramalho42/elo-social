# Somatórios e Séries Harmônicas

Um somatório expressa uma contagem repetida sem esconder a variação do custo. A soma $\sum_{i=a}^{b}f(i)$ inclui os extremos; se $a>b$, adotamos soma vazia igual a zero. Essa convenção atende naturalmente vetores pequenos.

## Soma constante e aritmética

Somar $c$ por $n$ vezes dá $\sum_{i=1}^{n}c=cn$. Para $S=1+2+\cdots+n$, escreva a soma também na ordem contrária. Cada coluna soma $n+1$ e há $n$ colunas:

$$2S=n(n+1),\qquad S=\frac{n(n+1)}2.$$

Assim $\sum_{i=1}^{n-1}i=n(n-1)/2$, contagem usada no [[Selection Sort]].

## Soma geométrica

Para $S=1+r+r^2+\cdots+r^m$, multiplicar por $r$ e subtrair dá $(r-1)S=r^{m+1}-1$. Portanto, se $r\ne1$,

$$\sum_{i=0}^{m}r^i=\frac{r^{m+1}-1}{r-1}.$$

Com $r=2$, a soma é $2^{m+1}-1$. Com $r=1/2$, é $2(1-2^{-(m+1)})<2$. Esses resultados explicam árvores exponenciais e recorrências cujo custo diminui por nível.

## Série harmônica

O número harmônico é $H_n=1+1/2+\cdots+1/n$. Para $n=2^q$, agrupe os termos com índices de $2^{j-1}+1$ até $2^j$. Há $2^{j-1}$ termos; cada um fica entre $1/2^j$ e $1/2^{j-1}$. O custo de cada grupo fica entre $1/2$ e 1. Há $q$ grupos, logo

$$1+q/2\le H_{2^q}\le1+q.$$

Para um $n$ arbitrário, compare com as potências de dois vizinhas. Concluímos $H_n=\Theta(\log n)$ usando apenas agrupamento e monotonicidade, sem integrais.

Um laço interno com aproximadamente $n/i$ repetições gera

$$S(n)=\sum_{i=1}^{n}\lfloor n/i\rfloor.$$

Como $x-1\le\lfloor x\rfloor\le x$, temos $nH_n-n\le S(n)\le nH_n$. O termo harmônico cresce logaritmicamente; subtrair $n$ não elimina o termo dominante. Assim $S(n)=\Theta(n\log n)$.

## Soma ponderada dos heaps

Na [[Construção do Heap]], precisamos de $S=\sum_{h=1}^{\infty}h/2^h$. Escreva $S/2=1/4+2/8+3/16+\cdots$. A subtração termo a termo fornece

$$S-S/2=1/2+1/4+1/8+\cdots=1.$$

Logo $S=2$. Podemos justificar a passagem por somas finitas e limite; todos os termos são não negativos e as somas são limitadas. O resultado mostra que poucos nós altos não tornam a construção do heap linearítmica.

Área: [[Relações de Recorrência]]. Navegação geral: [[Análise e Construção de Algoritmos]].
