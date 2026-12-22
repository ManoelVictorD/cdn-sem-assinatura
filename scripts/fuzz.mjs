// Fuzz deterministico: entradas hostis nao podem quebrar a varredura
// nem fazer codigo colado ser executado.
import { analisar } from "../src/lib/auditor.js";
let semente = 20261222;
const rnd = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
const pedacos = ["{", "}", '"packages"', "https://unpkg.com/x", "integrity", "serviceWorker.register", "<script>", "\u0000", "sha384-", "eval(", "resolved", "${X}", "cdn.jsdelivr.net", "@latest", ":", ",", "[", "]", "fetch", "login", "worker-src"];
for (let i = 0; i < 3000; i += 1) {
  const entrada = Array.from({ length: 1 + Math.floor(rnd() * 24) }, () => pedacos[Math.floor(rnd() * pedacos.length)]).join(" ");
  const r = analisar(entrada);
  if (typeof r.classificacao !== "string") throw new Error(`saida invalida na iteracao ${i}`);
  if (r.nota !== null && (r.nota < 0 || r.nota > 100)) throw new Error(`nota fora da faixa: ${r.nota}`);
}
console.log("fuzz: 3000 entradas hostis sem quebra");
