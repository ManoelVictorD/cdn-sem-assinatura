// Contrato de tipos do nucleo, executavel e sem dependencia: importa
// o auditor real e confere o tipo de cada campo da saida nos casos
// conhecidos, incluindo entrada hostil. Campo fora do tipo reprova.
import { analisar, integridadeValida, versaoFixada, FONTE_CASO, relatorioMarkdown } from "../src/lib/auditor.js";

let falhas = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? "ok" : "FALHA"} - ${msg}`);
  if (!cond) falhas += 1;
};
const ehTexto = (v) => typeof v === "string";
const ehNumero = (v) => typeof v === "number" && Number.isFinite(v);

ok(ehTexto(FONTE_CASO.fonte) && ehNumero(FONTE_CASO.pacotesNaCampanha)
  && FONTE_CASO.nomesPublicados === null, "FONTE_CASO com tipos declarados e nomes nao publicados como null");
ok(integridadeValida("sha384-" + "A".repeat(64)).estado === "forte"
  && versaoFixada("https://unpkg.com/x@1.2.3/a.js") === true,
  "integridade e versao fixada devolvem o contrato esperado");

const casos = [
  '<html><body><script src="https://unpkg.com/pacote-exemplo"></script></body></html>',
  JSON.stringify({ packages: { "node_modules/x": { version: "1.0.0", resolved: "https://registry.npmjs.org/x/-/x-1.0.0.tgz", integrity: "sha512-" + "B".repeat(88) } } }),
  JSON.stringify({ dependencies: { a: "*" } }),
  "",
  "{json quebrado",
  JSON.stringify({ packages: { "node_modules/y": { version: 42, resolved: null } } }),
];

for (const [indice, entrada] of casos.entries()) {
  const r = analisar(entrada);
  ok(r !== null && typeof r === "object", `caso ${indice}: resultado e objeto`);
  ok(Array.isArray(r.achados) && Array.isArray(r.itens),
    `caso ${indice}: achados e itens sao listas`);
  ok((ehNumero(r.nota) && r.nota >= 0 && r.nota <= 100)
    || (r.nota === null && ehTexto(r.erro)),
  `caso ${indice}: nota numerica entre 0 e 100 ou nula com erro textual (${r.nota})`);
  ok(r.achados.every((a) => ehTexto(a.codigo) && ehTexto(a.severidade)
    && ehTexto(a.titulo) && ehTexto(a.detalhe) && ehTexto(a.alvo)),
  `caso ${indice}: cada achado tem codigo, severidade, titulo, detalhe e alvo textuais`);
  ok(r.itens.every((i) => ehTexto(i.nome) && ehTexto(i.tipo)),
    `caso ${indice}: cada item inventariado tem nome e tipo textuais`);
  const md = relatorioMarkdown(r, "2026-12-22");
  ok(ehTexto(md) && md.length > 0, `caso ${indice}: relatorio Markdown textual`);
}

console.log(falhas ? `typecheck: ${falhas} falha(s) de contrato` : "typecheck: contrato de tipos do nucleo verde");
process.exit(falhas ? 1 : 0);
