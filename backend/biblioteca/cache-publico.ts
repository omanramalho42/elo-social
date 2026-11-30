type Configuracao = {
  ttlMs: number;
  maxEntradas: number;
  maxBytes: number;
  maxPendentes: number;
  agora?: () => number;
};
type Entrada = { corpo: string; bytes: number; expiraEm: number };
type Resultado = { corpo: string; estado: "HIT" | "MISS" | "COALESCED" };

export class LimiteLeiturasPublicas extends Error {}

/** Apenas JSON público e imutável. Não armazena Response, cookies ou sessões. */
export class CachePublico {
  private entradas = new Map<string, Entrada>();
  private pendentes = new Map<string, Promise<string>>();
  private bytes = 0;
  private emAndamento = 0;
  private geracao = 0;
  private agora: () => number;
  private contadores = { hits: 0, compartilhadas: 0, consultas: 0, falhas: 0, sobrecarga: 0, somaConsultasMs: 0, maiorConsultaMs: 0 };

  constructor(private configuracao: Configuracao) {
    for (const valor of [configuracao.ttlMs, configuracao.maxEntradas, configuracao.maxBytes, configuracao.maxPendentes])
      if (!Number.isSafeInteger(valor) || valor < 1) throw new Error("Limites inválidos do cache público.");
    this.agora = configuracao.agora ?? (() => performance.now());
  }

  async obter(chave: string, carregar: () => Promise<string>): Promise<Resultado> {
    const entrada = this.entradas.get(chave);
    if (entrada) {
      this.remover(chave);
      if (entrada.expiraEm > this.agora()) {
        // Atualiza a ordem de uso sem prolongar o prazo de validade.
        this.entradas.set(chave, entrada);
        this.bytes += entrada.bytes;
        this.contadores.hits++;
        return { corpo: entrada.corpo, estado: "HIT" };
      }
    }
    const pendente = this.pendentes.get(chave);
    if (pendente) { this.contadores.compartilhadas++; return { corpo: await pendente, estado: "COALESCED" }; }
    if (this.emAndamento >= this.configuracao.maxPendentes) { this.contadores.sobrecarga++; throw new LimiteLeiturasPublicas(); }

    const geracao = this.geracao;
    this.emAndamento++;
    this.contadores.consultas++;
    const inicioConsulta = performance.now();
    const consulta = Promise.resolve().then(carregar);
    this.pendentes.set(chave, consulta);
    try {
      const corpo = await consulta;
      const bytes = Buffer.byteLength(corpo, "utf8");
      if (geracao === this.geracao && bytes <= this.configuracao.maxBytes) {
        while (this.entradas.size >= this.configuracao.maxEntradas || this.bytes + bytes > this.configuracao.maxBytes) {
          const primeira = this.entradas.keys().next().value;
          if (primeira === undefined) break;
          this.remover(primeira);
        }
        this.entradas.set(chave, { corpo, bytes, expiraEm: this.agora() + this.configuracao.ttlMs });
        this.bytes += bytes;
      }
      return { corpo, estado: "MISS" };
    } catch (erro) {
      this.contadores.falhas++;
      throw erro;
    } finally {
      const duracao = performance.now() - inicioConsulta;
      this.contadores.somaConsultasMs += duracao;
      this.contadores.maiorConsultaMs = Math.max(this.contadores.maiorConsultaMs, duracao);
      this.emAndamento--;
      // Uma consulta antiga não pode remover outra criada depois da invalidação.
      if (this.pendentes.get(chave) === consulta) this.pendentes.delete(chave);
    }
  }

  invalidar() {
    this.geracao++;
    this.entradas.clear();
    this.pendentes.clear();
    this.bytes = 0;
    // Consultas antigas continuam contando no limite até terminarem.
  }

  estatisticas() {
    return { ...this.contadores, entradas: this.entradas.size, conteudoUTF8Bytes: this.bytes, consultasAtivas: this.emAndamento };
  }

  private remover(chave: string) {
    const entrada = this.entradas.get(chave);
    if (entrada) this.bytes -= entrada.bytes;
    this.entradas.delete(chave);
  }
}

// Compartilhado entre os bundles de rotas do mesmo processo Next.
const servidor = globalThis as typeof globalThis & { __eloSocialCachePublico?: CachePublico };
export const cachePublico = servidor.__eloSocialCachePublico ??= new CachePublico({
  ttlMs: 5000, maxEntradas: 128, maxBytes: 8 * 1024 ** 2, maxPendentes: 32,
});
export const invalidarLeiturasPublicas = () => cachePublico.invalidar();
