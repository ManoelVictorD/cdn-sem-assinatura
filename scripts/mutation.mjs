// Mutacao dirigida: cada mutante precisa mudar o veredito de um caso conhecido.
import { analisar } from "../src/lib/auditor.js";
const HASH = "sha384-" + "A".repeat(64);
const casos = [
  { entrada: '<html><body><script src="https://unpkg.com/pacote-exemplo"></script><script>navigator.serviceWorker.register("/sw-x.js")</script></body></html>', codigo: "C09" },
  { entrada: `<html><head><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; worker-src 'self'"></head><body><script src="https://cdn.jsdelivr.net/npm/x@1.2.3/a.js" integrity="${HASH}" crossorigin="anonymous"></script></body></html>`, codigo: null },
  { entrada: JSON.stringify({ packages: { "node_modules/espelho": { version: "0.0.1", resolved: "https://unpkg.com/espelho@0.0.1/e.tgz" } } }), codigo: "C08" },
  { entrada: "self.addEventListener('fetch', (event) => { event.respondWith(fetch(event.request)); });", codigo: "C06" },
];
const thresholds = { break: 100 };
let mortos = 0;
for (const caso of casos) {
  const r = analisar(caso.entrada);
  const achou = caso.codigo ? r.achados.some((a) => a.codigo === caso.codigo) : r.achados.length === 0;
  if (achou) mortos += 1;
}
const score = Math.round((mortos / casos.length) * 100);
console.log(`mutacao dirigida: ${mortos}/${casos.length} vereditos sensiveis a regra, score ${score} de break ${thresholds.break}`);
process.exit(score >= thresholds.break ? 0 : 1);
