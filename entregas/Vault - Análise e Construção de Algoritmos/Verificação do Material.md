# Verificação do Material

Conferência realizada em 25/11/2026. O Vault contém 72 notas em Markdown, com seis páginas centrais e uma página principal. Buscas e ordenações possuem pastas independentes. A verificação automatizada conferiu os títulos, a codificação UTF-8, a existência dos destinos dos links internos e o fechamento dos blocos de código, delimitadores matemáticos e ambientes LaTeX destacados.

## Compilação e execução

As 20 classes Java foram extraídas diretamente dos blocos das notas e compiladas com OpenJDK 27, usando `javac -encoding UTF-8 --release 17`. O código não depende de bibliotecas externas. A execução de uma classe de verificação separada aprovou 526.153 asserções, sem falhas.

Para as ordenações, foram enumerados os 3.280 vetores de comprimento de zero até sete com valores em um domínio de três inteiros. Os resultados foram comparados com a ordenação de referência do Java, conferindo simultaneamente ordem e preservação dos elementos. As buscas foram comparadas com uma varredura de referência, incluindo ausências e repetições. Também foram exercitados inteiros extremos e cem vetores adicionais gerados com semente fixa.

O MaxHeapify foi conferido quanto à propriedade de heap e à preservação do multiconjunto após correções em diferentes raízes. A busca gulosa passou por 15.552 consultas em grafos dirigidos de três vértices, variando todas as arestas entre vértices diferentes, todas as heurísticas com valores de zero a dois e todas as combinações de origem e destino. O teste conferiu alcance, arestas dos caminhos, extremos e ausência de ciclos, sem exigir um caminho ótimo que o algoritmo não garante.

As soluções da mochila foram comparadas com enumeração independente de subconjuntos em mil instâncias pequenas. A seleção de atividades foi comparada com busca exaustiva em mil instâncias. O troco foi comparado com uma busca por níveis sobre valores alcançáveis para todos os subconjuntos das denominações de 1 a 6 e alvos de 0 a 25. Fibonacci foi conferido com aritmética de precisão arbitrária até o limite 92 das versões eficientes; a versão ingênua foi executada somente até 25.

## Contagens e navegação

Cópias instrumentadas das classes contaram comparações entre chaves sem alterar as decisões dos algoritmos. Foram verificadas as somas triangulares de Selection Sort, Bubble Sort, Insertion Sort e do pior caso do QuickSort, os limites exatos do MergeSort para potências de dois e as contagens das buscas binárias. A fórmula com números harmônicos foi confrontada com a média sobre todas as permutações de chaves distintas de tamanhos 1 até 8 no QuickSort de pivô fixo, equivalente ao modelo médio estudado.

As notas usam 467 links internos, 87 equações destacadas e 65 blocos de código, além de expressões matemáticas no texto. Todas as notas são alcançáveis por links a partir de [[Análise e Construção de Algoritmos]]. O ZIP foi conferido comparando os bytes dos arquivos compactados com os originais, incluindo nomes acentuados.

## Alcance e limites

As demonstrações assintóticas são argumentos matemáticos apresentados no texto. Testes de instâncias finitas ajudam a detectar erros de implementação, mas não substituem essas demonstrações. Não foram apresentados tempos físicos de execução como se fossem resultados de um experimento de desempenho. A abertura na interface do Obsidian e a renderização visual pelo aplicativo não foram executadas; os arquivos usam Markdown, wikilinks e LaTeX compatíveis com seus recursos padrão.

Navegação geral: [[Análise e Construção de Algoritmos]].
