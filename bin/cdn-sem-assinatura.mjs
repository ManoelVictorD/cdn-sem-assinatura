#!/usr/bin/env node
// CLI local: le HTML, lockfile, package.json ou registro de service
// workers de arquivo ou da entrada padrao. Nenhuma rede, nenhuma
// execucao do codigo varrido. Codigos de saida: 0 sem achado critico
// ou alto, 1 achado alto, 2 critico, 3 erro de uso ou de entrada.
import { readFileSync } from "node:fs";
import { analisar, relatorioMarkdown } from "../src/lib/auditor.js";

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log([
    "Uso: cdn-sem-assinatura [arquivo] [--json] [--md] [--nota-minima N]",
    "     [--sw-conhecido /sw.js] [--host-confiavel cdn.exemplo]",
    "",
    "Sem arquivo, le da entrada padrao. Aceita HTML, package-lock.json,",
    "yarn.lock, package.json e registro de service workers.",
    "Saida: 0 ok, 1 achado alto, 2 achado critico, 3 erro de entrada.",
  ].join("\n"));
  process.exit(0);
}
function valores(flag) {
  const out = [];
  args.forEach((a, i) => { if (a === flag && args[i + 1]) out.push(args[i + 1]); });
  return out;
}
const formatoJson = args.includes("--json");
const formatoMd = args.includes("--md");
const idxNota = args.indexOf("--nota-minima");
const notaMinima = idxNota >= 0 ? Number(args[idxNota + 1]) : null;
const consumidos = new Set([...valores("--sw-conhecido"), ...valores("--host-confiavel"), String(notaMinima)]);
const arquivo = args.find((a) => !a.startsWith("--") && !consumidos.has(a));

let entrada = "";
try {
  entrada = arquivo ? readFileSync(arquivo, "utf8") : readFileSync(0, "utf8");
} catch (erro) {
  console.error(`Erro ao ler a entrada: ${erro.message}`);
  process.exit(3);
}
if (entrada.length > 1024 * 1024) {
  console.error("Entrada maior que 1 MB recusada por seguranca.");
  process.exit(3);
}
const r = analisar(entrada, {
  swConhecidos: valores("--sw-conhecido"),
  hostsConfiaveis: valores("--host-confiavel"),
});
if (r.erro) {
  console.error(r.erro);
  process.exit(3);
}
if (formatoJson) {
  console.log(JSON.stringify({
    nota: r.nota, classificacao: r.classificacao, formato: r.formato,
    resumo: r.resumo, itens: r.itens, achados: r.achados, roteiro: r.roteiro,
  }, null, 2));
} else if (formatoMd) {
  process.stdout.write(relatorioMarkdown(r, new Date().toISOString().slice(0, 10)));
} else {
  console.log(`Nota ${r.nota}/100 (${r.classificacao})`);
  console.log(`Manifesto: ${r.resumo.scripts} carga(s), ${r.resumo.pacotes} pacote(s), ${r.resumo.serviceWorkers} service worker(s), ${r.achados.length} achado(s).`);
  for (const a of r.achados) console.log(`[${a.severidade}] ${a.codigo} ${a.titulo} (${a.alvo})`);
  console.log("\nRoteiro:");
  r.roteiro.forEach((p, i) => console.log(`${i + 1}. ${p}`));
}
if (notaMinima !== null && Number.isFinite(notaMinima) && r.nota < notaMinima) process.exit(2);
if (r.achados.some((a) => a.severidade === "critico")) process.exit(2);
if (r.achados.some((a) => a.severidade === "alto")) process.exit(1);
process.exit(0);
