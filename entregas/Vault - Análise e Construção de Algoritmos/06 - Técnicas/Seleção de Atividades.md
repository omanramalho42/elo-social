# Seleção de Atividades

O problema recebe atividades com início $s_i$ e término $f_i$, com $s_i<f_i$, e pede a maior quantidade de atividades sem sobreposição em um único recurso. Intervalos são tratados como $[s_i,f_i)$, portanto uma atividade pode começar exatamente quando outra termina. Todas têm o mesmo valor: queremos quantidade, não lucro ponderado.

## Regra gulosa e exemplo

Ordene por término crescente e selecione cada atividade cujo início seja pelo menos o término da última escolhida. Para as atividades já ordenadas por término

$$A=(1,3),\ B=(2,5),\ C=(4,6),\ D=(6,7),\ E=(5,8),\ F=(8,9),$$

escolhemos $A$, rejeitamos $B$, escolhemos $C$ e $D$, rejeitamos $E$ e escolhemos $F$. A solução tem quatro atividades: $A,C,D,F$.

```text
ultima ← nenhuma
para cada atividade i por término crescente
    se ultima não existe ou inicio[i] >= fim[ultima]
        escolha i
        ultima ← i
```

## Java

Os vetores têm o mesmo comprimento e estão ordenados por `fim` não decrescente; cada início é estritamente menor que o término correspondente. O retorno contém os índices das atividades escolhidas nessa entrada ordenada. Caso seja necessário preservar os identificadores de uma entrada não ordenada, eles precisam acompanhar as atividades no preparo.

```java
class SelecaoAtividades {
    static int[] selecionar(int[] inicio, int[] fim) {
        int n = inicio.length;
        int[] escolhidas = new int[n];
        int quantidade = 0, ultima = -1;
        for (int i = 0; i < n; i++) {
            if (ultima == -1 || inicio[i] >= fim[ultima]) {
                escolhidas[quantidade++] = i;
                ultima = i;
            }
        }
        int[] resposta = new int[quantidade];
        for (int i = 0; i < quantidade; i++) resposta[i] = escolhidas[i];
        return resposta;
    }
}
```

## Prova por troca

Seja $a$ a atividade de menor término entre as disponíveis e seja uma solução ótima que começa por $b$. Como $f_a\le f_b$, substituir $b$ por $a$ não impede nenhuma das atividades que vinham depois de $b$. A nova solução possui a mesma quantidade de atividades e começa pela escolha gulosa.

Depois de escolher $a$, restam somente atividades com $s_i\ge f_a$. O mesmo argumento vale para esse subproblema. Por indução na quantidade de atividades restantes, todas as escolhas podem pertencer a uma solução ótima, provando a correção da regra.

## Custo e limitações

Com a entrada ordenada, o laço examina exatamente $n$ atividades e faz no máximo $n-1$ comparações de compatibilidade depois da primeira escolha. Copiar a resposta custa no máximo $n$. Assim $T(n)=an+bq+c$, com $0\le q\le n$, e a visita obrigatória a todas as atividades dá $T(n)=\Theta(n)$.

O método usa $\Theta(n)$ memória auxiliar para o vetor temporário e a saída. Se apenas emitisse os índices sem armazená-los, a seleção poderia usar espaço auxiliar constante. Se os dados não estiverem ordenados, um preparo com MergeSort custa $\Theta(n\log n)$ e domina o percurso linear; não se deve ocultar essa etapa.

Se as atividades têm lucros diferentes, a troca pode reduzir o valor total, e escolher por término não resolve necessariamente a versão ponderada. Esse problema exige outra análise, frequentemente [[Programação Dinâmica]]. A prova também depende do objetivo de maximizar quantidade em um único recurso. Veja [[Algoritmos Gulosos]].

Área: [[Técnicas de Construção de Algoritmos]]. Navegação geral: [[Análise e Construção de Algoritmos]].
