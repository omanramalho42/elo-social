# Busca Gulosa

Aqui, busca gulosa significa **greedy best-first search** em grafos: a cada passo, expande o vértice da fronteira com menor estimativa $h(v)$ de custo restante até o objetivo. Ela usa $f(v)=h(v)$ e ignora o custo já percorrido $g(v)$. A fronteira contém todos os vértices descobertos ainda não expandidos; escolher somente o melhor vizinho do vértice atual seria outro procedimento, semelhante à subida de encosta.

## Um caminho rápido de encontrar pode ser caro

Considere arestas dirigidas $S\to A$ de custo 1, $A\to G$ de custo 100, $S\to B$ de custo 2 e $B\to G$ de custo 2. Use $h(S)=2$, $h(A)=1$, $h(B)=2$, $h(G)=0$. As estimativas nunca superam o custo mínimo restante, mas a busca gulosa ainda pode falhar em encontrar o caminho ótimo.

Após expandir $S$, a fronteira contém $A(1)$ e $B(2)$. Expandimos $A$ e descobrimos $G(0)$. Em seguida retiramos $G$ e retornamos $S,A,G$, com custo 101. O caminho $S,B,G$ custa 4. A preferência local da heurística não demonstra otimalidade global.

## Pseudocódigo

```text
fronteira ← {origem}; marque origem como descoberta
enquanto fronteira não estiver vazia
    u ← vértice da fronteira com menor h
    remova u da fronteira
    se u = destino: reconstrua e retorne o caminho
    para cada vizinho v de u
        se v ainda não foi descoberto
            marque v; pai[v] ← u; insira v na fronteira
retorne caminho vazio
```

## Implementação simples em Java

A matriz booleana indica a existência de aresta; os pesos do exemplo servem para avaliar a qualidade do caminho e não são necessários à regra gulosa. As dimensões da matriz e de `h` devem coincidir. Origem e destino devem ser índices válidos. Usamos vetores e uma varredura para escolher a menor heurística, evitando uma fila de prioridade na versão introdutória.

```java
class BuscaGulosa {
    static int[] buscar(boolean[][] g, int[] h, int origem, int destino) {
        int n = g.length;
        boolean[] descoberta = new boolean[n];
        boolean[] aberta = new boolean[n];
        int[] pai = new int[n];
        for (int i = 0; i < n; i++) pai[i] = -1;
        descoberta[origem] = true;
        aberta[origem] = true;
        while (true) {
            int u = -1;
            for (int i = 0; i < n; i++) {
                if (aberta[i] && (u == -1 || h[i] < h[u])) u = i;
            }
            if (u == -1) return new int[0];
            aberta[u] = false;
            if (u == destino) return caminho(pai, destino);
            for (int v = 0; v < n; v++) {
                if (g[u][v] && !descoberta[v]) {
                    descoberta[v] = true;
                    aberta[v] = true;
                    pai[v] = u;
                }
            }
        }
    }

    private static int[] caminho(int[] pai, int destino) {
        int tamanho = 0;
        for (int v = destino; v != -1; v = pai[v]) tamanho++;
        int[] resposta = new int[tamanho];
        for (int v = destino; v != -1; v = pai[v]) {
            resposta[--tamanho] = v;
        }
        return resposta;
    }
}
```

Empates de heurística favorecem o menor índice. Marcar na descoberta impede reinserções e ciclos na cadeia de pais. Em um grafo finito, se um caminho existe, essa implementação acaba encontrando algum caminho; uma heurística ruim pode atrasar bastante a descoberta. Em espaços infinitos, a estratégia gulosa não é completa em geral.

## Contagem e complexidade desta implementação

Se a fronteira tem $m$ vértices, a seleção faz exatamente $\max(m-1,0)$ comparações `h[i] < h[u]`. Cada seleção também percorre todas as $V$ posições, independentemente de $m$. Se $r$ vértices são retirados antes de um sucesso, há $rV$ visitas na seleção e $(r-1)V$ testes de adjacência, além de inicialização $\Theta(V)$ e reconstrução de até $V$ posições. Logo,

$$T=\Theta(V+rV)=\Theta(V(r+1)).$$

Como $r\le V$, o pior caso é $\Theta(V^2)$: um grafo que obrigue expandir todos os vértices alcança esse custo. Se o destino é a origem, ainda há inicialização e uma varredura, portanto o melhor caso desta versão é $\Theta(V)$. Em uma falha, há uma varredura final que detecta fronteira vazia; a ordem permanece a mesma. O espaço auxiliar é $\Theta(V)$, e a matriz de entrada ocupa $\Theta(V^2)$.

Não há recorrência recursiva no código. Em uma exploração de árvore sem conjunto de repetidos, com fator de ramificação máximo $b>1$ e profundidade máxima finita $D$, o número de estados pode ser $1+b+\cdots+b^D=(b^{D+1}-1)/(b-1)=\Theta(b^D)$. Esse limite de espaço de estados não é a complexidade em $V$ da implementação com matriz; a política gulosa também não garante limitar a exploração à profundidade da solução mais rasa.

O caso médio depende do grafo, da distribuição de objetivos e da qualidade de $h$. A* utiliza $g+h$, enquanto Dijkstra prioriza $g$; a busca apresentada não implementa essas regras. Consulte [[Heurísticas]] e [[Algoritmos Gulosos]] para separar orientação de busca de uma prova de escolha gulosa ótima.

Área: [[Algoritmos de Busca]]. Navegação geral: [[Análise e Construção de Algoritmos]].
