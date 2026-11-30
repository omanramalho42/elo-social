# Ordem de Crescimento

A ordem de crescimento descreve como o custo aumenta quando a entrada cresce. Em $T(n)=4n^2+7n+10$, o termo quadrático domina: para $n\ge1$, temos $4n^2\le T(n)\le21n^2$. Consequentemente, $T(n)\in\Theta(n^2)$ pela [[Notação Θ]].

Descartar constantes não significa que elas sejam irrelevantes na prática. Duas implementações da mesma ordem podem ter desempenhos diferentes. A análise assintótica responde à escalabilidade; [[Desempenho Empírico]] investiga o comportamento observado.

Para $n$ suficientemente grande, a hierarquia usual é

$$1\prec\log n\prec n\prec n\log n\prec n^2\prec2^n.$$

Isso não estabelece uma ordem rígida para qualquer entrada pequena. Por exemplo, $1000n$ supera $n^2$ quando $1\le n<1000$, embora a função quadrática cresça mais depressa no longo prazo.

## Soma, produto e mudança de base

Em sequência, $\Theta(n)+\Theta(n^2)=\Theta(n^2)$ porque o maior termo domina. Dois laços independentes aninhados, ambos com $n$ iterações, fazem $n\cdot n=n^2$ trabalhos constantes. Mas dois laços sequenciais fazem $n+n=2n$, portanto têm custo linear.

Para bases constantes $a,b>1$, $\log_a n=\log_b n/\log_b a$. O denominador é constante; a base não altera a ordem logarítmica. Na escrita de contagens exatas, entretanto, a base deve permanecer explícita.

As relações formais estão em [[Notação O]], [[Notação Ω]] e [[Notação Θ]]. Os mecanismos que produzem cada ordem são desenvolvidos em [[Complexidade Constante]], [[Complexidade Logarítmica]], [[Complexidade Linear]], [[Complexidade Linearítmica]], [[Complexidade Quadrática]] e [[Complexidade Exponencial]].

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
