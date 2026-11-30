# Complexidade Linearítmica

O termo linearítmico designa a ordem $\Theta(n\log n)$. Ela aparece quando temos $n$ trabalhos constantes em cada um de aproximadamente $\log n$ níveis, ou quando repetimos $n$ vezes uma rotina logarítmica.

```text
para i ← 0 até n - 1
    m ← n
    enquanto m > 1
        m ← piso(m / 2)
```

O laço externo executa $n$ vezes. O interno tem $\lfloor\log_2 n\rfloor$ rodadas em cada execução, pois `m` volta a $n$. Se cada rodada custa $c$ e o restante custa no máximo $an+d$,

$$T(n)=cn\lfloor\log_2 n\rfloor+an+d=\Theta(n\log n)\quad(n\ge2).$$

O produto é válido porque os limites internos são os mesmos em todas as iterações externas. Se `m` fosse inicializado uma única vez antes de ambos os laços e nunca restaurado, o raciocínio precisaria mudar.

O [[MergeSort]] oferece outra origem. Há $\log_2 n$ níveis de divisão para $n$ potência de dois, e o custo agregado de intercalar em cada nível é $cn$. Somando, $cn\log_2 n$, além do custo linear das folhas. O [[HeapSort]] também alcança essa ordem no pior caso, porém por construir um heap e fazer remoções com custo logarítmico.

Linearítmico cresce mais depressa que linear: $(n\log n)/n=\log n$, sem limite constante. Cresce mais devagar que quadrático, pois $n^2/(n\log n)=n/\log n$ aumenta sem limite.

Área: [[Fundamentos da Análise]]. Navegação geral: [[Análise e Construção de Algoritmos]].
