// Ensaio autorizado de leitura da API própria; nunca encaminha carga à Vercel.
// Não lê .env.local e não recebe URL, cookies, credenciais ou métodos de escrita.
import { mkdir, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { cpus, totalmem } from "node:os";
import { fileURLToPath } from "node:url";
import { setTimeout as aguardar } from "node:timers/promises";
import { consultar, medirEtapa } from "./apoio/carga-publicada.mjs";

if (process.argv.length !== 3 || process.argv[2] !== "--executar") {
  console.error("Esta rotina envia consultas de leitura ao Render/Supabase reais. Execute explicitamente: node rotinas/testar-carga-publicada.mjs --executar");
  process.exit(1);
}

const origem = "https://elo-social-api-jpbraga.onrender.com";
const niveis = [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000];
const raiz = fileURLToPath(new URL("../", import.meta.url));
const commit = spawnSync("git", ["rev-parse", "HEAD"], { cwd: raiz, encoding: "utf8", windowsHide: true }).stdout?.trim();
const controlador = new AbortController();
const inicio = performance.now();
const estado = { chamadas: 0, limiteChamadas: 100000 };
const limiteTempo = setTimeout(() => controlador.abort(), 600000);
const interromper = () => controlador.abort();
process.once("SIGINT", interromper);
process.once("SIGTERM", interromper);
const relatorio = {
  schema: 1, tipo: "api-publicada-parcial", iniciadoEm: new Date().toISOString(),
  commitBase: /^[a-f0-9]{40}$/.test(commit || "") ? commit : null,
  origem, metaPessoasSimultaneas: 50000, metaValidada: false,
  siteCompletoTestado: false,
  impedimentoSiteCompleto: "Liberação prévia/elegibilidade para carga na Vercel não comprovadas; nenhum ensaio de carga foi dirigido ao frontend.",
  ambienteGerador: { node: process.version, processadoresLogicos: cpus().length, memoriaTotalGiB: Math.round(totalmem() / 1024 ** 3) },
  metodologia: {
    modelo: "Clientes HTTP em laço fechado; uma chamada em voo por cliente; pausa de 1 segundo após cada resposta. Não são pessoas nem sessões autenticadas.",
    trafego: "Dois GETs de catálogo para cada GET de perfil; nenhuma leitura/escrita autenticada ou recurso externo do mapa.",
    janelaPorEtapaMs: 30000, timeoutMs: 5000, pausaMs: 1000,
    niveisProgramados: niveis, limiteChamadas: estado.limiteChamadas, limiteTempoMs: 600000,
    parada: "Primeiro erro; P95 > 2 s com ao menos 20 amostras; atraso P95 do gerador > 100 ms; memória livre < 1 GiB; orçamento; interrupção.",
    latencia: "Do início da chamada à leitura e validação do corpo, incluindo falhas. Vazão inclui drenagem.",
    somenteLeitura: true, geradorDistribuido: false,
  },
  limitacoes: [
    "A API e o banco reais são consultados, mas o caminho Vercel não é submetido a carga.",
    "Não mede navegador, renderização, login, criação de contas, sessão autenticada, escrita ou entrega de e-mails.",
    "Clientes programados não equivalem a requisições simultâneas: o pico efetivo em voo é registrado por etapa.",
    "Trinta segundos não comprovam estabilidade prolongada. Não houve telemetria de CPU/RAM do servidor ou consultas do banco.",
    "Sem esses dados, erros/latência não identificam isoladamente o gargalo da API, rede, gerador ou banco.",
    "Etapas não executadas não têm medições. Ausência de falhas em uma amostra não promete zero erros futuros.",
  ],
  aquecimento: [], etapas: [], recuperacao: [], encerramento: "nao-iniciado",
};

async function registrarConsulta(destino, caminho, tipo, perfilId, timeoutMs = 5000, signal = controlador.signal) {
  const resultado = await consultar(origem, caminho, tipo, perfilId, timeoutMs, signal);
  destino.push({ caminho, status: resultado.status, ms: Math.round(resultado.amostra.ms * 100) / 100,
    sucesso: resultado.amostra.sucesso, causa: resultado.causa });
  return resultado;
}

try {
  console.log("Alvo: API própria no Render. Somente GET público. Meta de 50.000 pessoas ainda não validada.");
  const saude = await registrarConsulta(relatorio.aquecimento, "/api/saude", "saude", undefined, 60000);
  if (!saude.amostra.sucesso) relatorio.encerramento = "pre-condicao-saude-falhou";
  else {
    const catalogo = await registrarConsulta(relatorio.aquecimento, "/api/ongs?limite=100", "catalogo");
    const perfilId = catalogo.dados?.ongs?.[0]?.id;
    if (!catalogo.amostra.sucesso || !Number.isSafeInteger(perfilId) || perfilId <= 0)
      relatorio.encerramento = "pre-condicao-catalogo-falhou-ou-vazio";
    else {
      const perfil = await registrarConsulta(relatorio.aquecimento, `/api/ongs/${perfilId}`, "perfil", perfilId);
      if (!perfil.amostra.sucesso) relatorio.encerramento = "pre-condicao-perfil-falhou";
      else {
        relatorio.catalogoPublicoAntes = catalogo.dados.total;
        for (const concorrencia of niveis) {
          if (controlador.signal.aborted) { relatorio.encerramento = "interrupcao-ou-limite-tempo"; break; }
          const etapa = await medirEtapa({ origem, perfilId, concorrencia, estado, signal: controlador.signal });
          relatorio.etapas.push(etapa);
          console.log(JSON.stringify({ clientesHttp: concorrencia, picoEmVoo: etapa.picoRequisicoesEmVoo,
            ...etapa.resumo, encerramento: etapa.encerramento }));
          if (!etapa.criteriosAtendidos) { relatorio.encerramento = etapa.encerramento; break; }
          relatorio.encerramento = "niveis-da-api-concluidos-sem-aprovar-site-completo";
          await aguardar(2000, undefined, { signal: controlador.signal }).catch(() => {});
        }
      }
    }
  }
} catch (erro) {
  relatorio.encerramento = "erro-interno-do-gerador";
  relatorio.erroInterno = erro?.name || "Error";
  process.exitCode = 1;
} finally {
  clearTimeout(limiteTempo);
  // Apenas duas consultas de recuperação, sem retentar nem remover falhas do ensaio.
  if (!controlador.signal.aborted) {
    await aguardar(3000);
    await registrarConsulta(relatorio.recuperacao, "/api/saude", "saude");
    const depois = await registrarConsulta(relatorio.recuperacao, "/api/ongs?limite=100", "catalogo");
    if (depois.amostra.sucesso) relatorio.catalogoPublicoDepois = depois.dados.total;
  }
  controlador.abort();
  relatorio.concluidoEm = new Date().toISOString();
  relatorio.duracaoTotalMs = Math.round(performance.now() - inicio);
  relatorio.chamadasDuranteCarga = estado.chamadas;
  relatorio.niveisNaoExecutados = niveis.filter((n) => !relatorio.etapas.some((e) => e.clientesHttpProgramados === n));
  const destino = new URL(`../docs/diagnosticos/carga-publicada-${relatorio.iniciadoEm.replace(/[:.]/g, "-")}.json`, import.meta.url);
  await mkdir(new URL(".", destino), { recursive: true });
  await writeFile(destino, JSON.stringify(relatorio, null, 2) + "\n");
  process.removeListener("SIGINT", interromper);
  process.removeListener("SIGTERM", interromper);
  console.log(`Evidência agregada: ${fileURLToPath(destino)}`);
  console.log("Meta de 50.000 pessoas simultâneas NÃO validada. Consulte as etapas efetivamente medidas e suas limitações.");
  process.exitCode ||= 2;
}
