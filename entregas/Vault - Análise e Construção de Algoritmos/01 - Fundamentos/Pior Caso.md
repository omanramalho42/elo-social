# Pior Caso

Para as entradas $I_n$ de tamanho $n$, definimos

$$T_{\mathrm{pior}}(n)=\max_{x\in I_n}T(x).$$

Essa função oferece uma garantia para qualquer entrada de tamanho fixado, dentro do modelo considerado. Não afirma que toda execução tenha aquele custo.

Na [[Busca Linear Iterativa]], um alvo ausente exige comparar os $n$ elementos. Encontrar apenas na última posição exige o mesmo número. Como nenhuma execução examina mais de $n$ posições, há simultaneamente limite superior $n$ e uma entrada que o atinge: $C_{\mathrm{pior}}(n)=n$ e $T_{\mathrm{pior}}(n)=\Theta(n)$.

No [[QuickSort com Divisão Desequilibrada]], escolher sempre um extremo como pivô cria um subproblema de tamanho $n-1$ e outro vazio. As comparações somam

$$C(n)=(n-1)+(n-2)+\cdots+1=\frac{n(n-1)}2.$$

Assim, a implementação de dois grupos possui pior caso quadrático. Um pivô aleatório melhora a esperança para chaves distintas, mas não transforma o pior caso em linearítmico.

Ao analisar um ramo condicional, escolher o maior custo local fornece um limite superior. Para dizer que esse limite é justo, precisamos verificar se as escolhas mais caras podem ocorrer juntas em alguma entrada. Combinar eventos incompatíveis pode produzir um limite superior válido, porém folgado. Veja [[Notação O]] e [[Notação Θ]].

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
