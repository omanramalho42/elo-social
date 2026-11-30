# Busca Binária Iterativa

A busca binária exige um vetor ordenado em ordem não decrescente. Ela mantém um intervalo de candidatos e compara o alvo ao elemento central. Se o alvo é menor, descarta a metade direita; se maior, descarta a esquerda. O código retorna uma ocorrência qualquer quando há duplicatas, não necessariamente a primeira.

## Exemplo e invariante

Em `[2, 4, 6, 8, 10, 12, 14]`, buscando 12, o intervalo inicial é $[0,6]$. O meio é 3, com valor 8; como $12>8$, o novo intervalo é $[4,6]$. O meio passa a 5 e o valor 12 é encontrado. Houve duas rodadas: igualdade falsa e ordem na primeira, igualdade verdadeira na segunda, totalizando três comparações entre chaves.

O invariante diz que, se o alvo existe e ainda não foi encontrado, alguma ocorrência está no intervalo atual. A ordenação justifica cada descarte. Um intervalo vazio prova ausência.

```text
esq ← 0; dir ← comprimento(A) - 1
enquanto esq <= dir
    meio ← esq + piso((dir - esq) / 2)
    se A[meio] = alvo: retorne meio
    se alvo < A[meio]: dir ← meio - 1
    senão: esq ← meio + 1
retorne -1
```

```java
class BuscaBinariaIterativa {
    static int buscar(int[] a, int alvo) {
        int esq = 0, dir = a.length - 1;
        while (esq <= dir) {
            int meio = esq + (dir - esq) / 2;
            if (a[meio] == alvo) return meio;
            if (alvo < a[meio]) dir = meio - 1;
            else esq = meio + 1;
        }
        return -1;
    }
}
```

A fórmula do meio evita somar diretamente dois índices grandes, o que poderia estourar `int`. As atualizações excluem a posição central já examinada e asseguram progresso.

## De rodadas a comparações

Após uma rodada sem sucesso, sobram no máximo $\lfloor n/2\rfloor$ candidatos. Seja $R(n)$ o máximo de rodadas. Temos $R(0)=0$ e $R(n)=1+R(\lfloor n/2\rfloor)$ para $n\ge1$. Para $n=2^q$, os tamanhos são $2^q,2^{q-1},\ldots,1$, totalizando $q+1$ rodadas. Para todo inteiro $n\ge1$,

$$R(n)=\lfloor\log_2n\rfloor+1.$$

Se uma execução bem-sucedida tem $r$ rodadas, o código faz $r$ comparações de igualdade e $r-1$ de ordem: $C=2r-1$. Se falha após $r$ rodadas, faz $2r$ comparações entre chaves. O teste de intervalo não entra nesse contador, mas entra no tempo total.

O melhor caso não vazio encontra o meio em uma comparação: $\Theta(1)$. O pior caso tem $\Theta(\log n)$ tempo, pois há entradas que atingem a maior profundidade e cada rodada custa constante. Sob sucesso uniforme entre $n$ chaves distintas, o custo médio também é $\Theta(\log n)$: uma árvore binária tem menos de $2^d$ posições nos primeiros $d$ níveis; escolhendo $d$ aproximadamente $\log_2n-1$, uma fração constante das chaves exige pelo menos essa profundidade.

O espaço auxiliar é $\Theta(1)$. O vetor vazio retorna `-1` sem comparar chaves. Se a entrada não estiver ordenada, ordenar custa trabalho adicional; para uma única consulta, uma [[Busca Linear Iterativa]] pode evitar esse preparo. A versão recursiva está em [[Busca Binária Recursiva]].

Área: [[Algoritmos de Busca]]. Navegação geral: [[Análise e Construção de Algoritmos]].
