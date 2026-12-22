import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analisar, relatorioMarkdown, integridadeValida, versaoFixada, ehCdn, FONTE_CASO } from "../src/lib/auditor.js";

const codigos = (r) => r.achados.map((a) => a.codigo);
const HASH = "sha384-" + "A".repeat(64);
const PAGINA_EXPOSTA = [
  "<html><head><title>Loja</title></head><body>",
  '<script src="https://unpkg.com/pacote-exemplo"></script>',
  '<script src="https://cdn.jsdelivr.net/npm/outro@latest/app.js"></script>',
  '<link rel="stylesheet" href="http://cdn.exemplo.invalid/tema.css">',
  "<script>navigator.serviceWorker.register('/sw-proxy.js', { scope: '/' });</script>",
  "</body></html>",
].join("\n");
const PAGINA_ASSINADA = [
  "<html><head>",
  '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' https://cdn.jsdelivr.net; worker-src \'self\'">',
  "</head><body>",
  `<script src="https://cdn.jsdelivr.net/npm/biblioteca@1.2.3/dist/app.js" integrity="${HASH}" crossorigin="anonymous"></script>`,
  "<script>navigator.serviceWorker.register('/sw.js');</script>",
  "</body></html>",
].join("\n");

test("pagina exposta gera criticos C01 C02 C09 e nota baixa", () => {
  const r = analisar(PAGINA_EXPOSTA);
  for (const c of ["C01", "C02", "C05", "C09", "C13", "C11"]) assert.ok(codigos(r).includes(c), c);
  assert.equal(r.classificacao, "carga crítica sem assinatura");
  assert.ok(r.nota < 40);
  assert.equal(r.resumo.serviceWorkers, 1);
});

test("pagina assinada com sw conhecido nao gera achado e nota 100", () => {
  const r = analisar(PAGINA_ASSINADA, { swConhecidos: ["/sw.js"] });
  assert.deepEqual(r.achados, []);
  assert.equal(r.nota, 100);
});

test("sw conhecido nao declarado gera C05 alto, sem C09 sem CDN", () => {
  const r = analisar("<html><body><script>navigator.serviceWorker.register('/sw.js');</script></body></html>");
  assert.ok(codigos(r).includes("C05"));
  assert.ok(!codigos(r).includes("C09"));
});

test("integridade fraca, malformada e sem crossorigin", () => {
  assert.equal(integridadeValida("").estado, "ausente");
  assert.equal(integridadeValida("md5-abc").estado, "fraca");
  assert.equal(integridadeValida("sha384-curto").estado, "malformada");
  assert.equal(integridadeValida(HASH).estado, "forte");
  const fraca = analisar('<html><body><script src="https://cdn.jsdelivr.net/npm/x@1.0.0/a.js" integrity="md5-abc" crossorigin="anonymous"></script></body></html>');
  assert.ok(codigos(fraca).includes("C03"));
  const semCross = analisar(`<html><body><script src="https://cdn.jsdelivr.net/npm/x@1.0.0/a.js" integrity="${HASH}"></script></body></html>`);
  assert.ok(codigos(semCross).includes("C04"));
  assert.ok(!codigos(semCross).includes("C01"));
});

test("versao fixada e hosts de CDN", () => {
  assert.equal(versaoFixada("https://unpkg.com/x@1.2.3/a.js"), true);
  assert.equal(versaoFixada("https://unpkg.com/x"), false);
  assert.equal(versaoFixada("https://unpkg.com/x@latest/a.js"), false);
  assert.equal(ehCdn("unpkg.com"), true);
  assert.equal(ehCdn("registry.npmjs.org"), false);
});

test("lockfile com espelho de CDN e sem integridade gera C07 e C08", () => {
  const lock = JSON.stringify({ packages: {
    "": { name: "loja", version: "1.0.0" },
    "node_modules/espelho": { version: "0.0.1", resolved: "https://unpkg.com/espelho@0.0.1/espelho.tgz" },
    "node_modules/boa": { version: "1.2.3", resolved: "https://registry.npmjs.org/boa/-/boa-1.2.3.tgz", integrity: "sha512-" + "B".repeat(88) },
  } });
  const r = analisar(lock);
  assert.ok(codigos(r).includes("C07"));
  assert.ok(codigos(r).includes("C08"));
  assert.equal(r.resumo.pacotes, 2);
});

test("package.json com faixa aberta e git sem commit gera C15", () => {
  const r = analisar(JSON.stringify({ dependencies: { a: "*", b: "git+https://exemplo.invalid/b.git", c: "^1.2.3" } }));
  assert.equal(codigos(r).filter((c) => c === "C15").length, 2);
});

test("yarn.lock texto com resolved e integrity", () => {
  const yarn = 'boa@^1.0.0:\n  version "1.2.3"\n  resolved "https://registry.yarnpkg.com/boa/-/boa-1.2.3.tgz"\n  integrity sha512-' + "C".repeat(88) + "\n";
  const r = analisar(yarn);
  assert.equal(r.formato, "lockfile texto");
  assert.deepEqual(r.achados, []);
});

test("codigo de service worker com sinal de proxy gera C06 sem executar", () => {
  const sw = "self.addEventListener('fetch', (event) => { event.respondWith(fetch(event.request)); }); // login";
  const r = analisar(sw);
  assert.ok(codigos(r).includes("C06"));
});

test("script inline com eval gera C10 e import dinamico de CDN gera C01", () => {
  const r = analisar('<html><body><script>eval("1")</script><script type="module">import x from "https://esm.sh/pacote-exemplo";</script></body></html>');
  assert.ok(codigos(r).includes("C10"));
  assert.ok(codigos(r).includes("C01"));
});

test("entrada vazia, json quebrado e texto desconhecido geram erro textual", () => {
  for (const entrada of ["", "{quebrado", "texto qualquer sem sinal", JSON.stringify({ nada: 1 })]) {
    const r = analisar(entrada);
    assert.equal(r.nota, null);
    assert.ok(r.erro.length > 0);
  }
});

test("nome hostil no material nao quebra e relatorio nao inventa nome de pacote", () => {
  const r = analisar('<html><body><script src="https://unpkg.com/<img src=x onerror=alert(1)>"></script></body></html>');
  const md = relatorioMarkdown(r, "2026-12-22");
  assert.match(md, /não publicados na fonte consultada/);
  assert.equal(FONTE_CASO.nomesPublicados, null);
  assert.equal(FONTE_CASO.pacotesNaCampanha, 8);
});

test("nucleo e UI sem rede, sem execucao e sem innerHTML", () => {
  for (const f of ["src/lib/auditor.js", "src/main.js"]) {
    const conteudo = readFileSync(f, "utf8");
    assert.ok(!/fetch\s*\(|XMLHttpRequest|WebSocket|child_process|execSync|eval\s*\(|new Function/.test(conteudo.replace(/respondWith|fetch em|fetch\(event/g, "")), f);
    assert.ok(!conteudo.includes("innerHTML"), f);
  }
  const html = readFileSync("index.html", "utf8");
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /worker-src 'self'/);
});

test("cobertura das regras restantes C12 C14 C16 e registros", () => {
  const pnpm = analisar("lockfileVersion: '9.0'\npackages:\n  espelho@0.0.1:\n    resolution: {tarball: https://unpkg.com/espelho@0.0.1/e.tgz}\n");
  assert.ok(codigos(pnpm).includes("C08"));
  const confiavel = analisar('<html><body><script src="https://cdn.empresa.example/app.js"></script></body></html>', { hostsConfiaveis: ["cdn.empresa.example"] });
  assert.ok(confiavel.achados.some((a) => a.codigo === "C01" && a.severidade === "medio"));
  const importmap = analisar('<html><head><script type="importmap">{"imports":{}}</script></head><body></body></html>');
  assert.ok(codigos(importmap).includes("C14"));
  const swExterno = analisar("<html><body><script>navigator.serviceWorker.register('https://cdn.exemplo.invalid/sw.js');</script></body></html>");
  assert.ok(swExterno.achados.some((a) => a.codigo === "C05" && a.severidade === "critico"));
  const semCache = analisar("<html><body><script>navigator.serviceWorker.register('/sw-x.js', { updateViaCache: 'none' });</script></body></html>");
  assert.ok(codigos(semCache).includes("C12"));
  const gitSolto = analisar(JSON.stringify({ packages: { "node_modules/g": { version: "1.0.0", resolved: "git+https://exemplo.invalid/g.git", integrity: "sha512-" + "D".repeat(88) } } }));
  assert.ok(codigos(gitSolto).includes("C16"));
  const privado = analisar(JSON.stringify({ packages: { "node_modules/p": { version: "1.0.0", resolved: "https://npm.empresa.example/p/-/p-1.0.0.tgz", integrity: "sha512-" + "E".repeat(88) } } }));
  assert.ok(privado.achados.some((a) => a.codigo === "C08" && a.severidade === "medio"));
  const registro = analisar(JSON.stringify({ serviceWorkers: [{ scriptURL: "https://loja.example/sw-desconhecido.js" }] }));
  assert.equal(registro.formato, "registro de service workers");
  const textoSolto = analisar("registro: navigator.serviceWorker.register('/sw-y.js')\nscript https://unpkg.com/pacote-exemplo integrity sha384-" + "F".repeat(64) + " crossorigin\n");
  assert.ok(textoSolto.resumo.serviceWorkers >= 1);
  assert.ok(textoSolto.resumo.scripts >= 1);
  const roteiroCompleto = analisar(PAGINA_EXPOSTA + '<script>eval("1")</script>');
  assert.ok(roteiroCompleto.roteiro.length >= 5);
});

test("roteiro cobre cada familia de regra isolada", () => {
  const casos = [
    '<html><body><script>eval("1")</script></body></html>',
    '<html><head><meta http-equiv="Content-Security-Policy" content="script-src * \'unsafe-inline\'"></head><body><script src="/app.js"></script></body></html>',
    "<html><body><script>navigator.serviceWorker.register('/sw-x.js', { scope: '/' });</script></body></html>",
    JSON.stringify({ dependencies: { a: "https://exemplo.invalid/a.tgz" } }),
    '<html><body><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/x@1.0.0/a.css"></body></html>',
    "self.addEventListener('fetch', (event) => { const destino = 'https://rele.exemplo.invalid/proxy'; event.respondWith(fetch(destino)); });",
  ];
  for (const entrada of casos) {
    const r = analisar(entrada);
    assert.ok(r.roteiro.length >= 3, entrada.slice(0, 40));
  }
});

test("variantes de entrada cobrem ramos de analise", () => {
  const semWorkerSrc = analisar('<html><head><meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\'"></head><body><script>navigator.serviceWorker.register(\'/sw-x.js\');</script></body></html>');
  assert.ok(semWorkerSrc.achados.some((a) => a.titulo.includes("worker-src")));
  const relativo = analisar("<html><body><script src='//unpkg.com/pacote-exemplo'></script><link rel='preload' href='https://cdn.jsdelivr.net/npm/x@1.0.0/a.js' as='script'></body></html>");
  assert.equal(relativo.resumo.scripts, 2);
  const lockV1 = analisar(JSON.stringify({ dependencies: { antiga: { version: "1.0.0", resolved: "https://registry.npmjs.org/antiga/-/antiga-1.0.0.tgz", integrity: "sha512-" + "G".repeat(88) } } }));
  assert.equal(lockV1.resumo.pacotes, 1);
  const peers = analisar(JSON.stringify({ peerDependencies: { p: "^2.0.0" }, optionalDependencies: { o: "1.0.0" }, devDependencies: { d: "1.0.0" } }));
  assert.equal(peers.resumo.pacotes, 3);
  assert.ok(analisar("x".repeat(1024 * 1024 + 1)).erro.includes("1 MB"));
  assert.ok(analisar("[]").erro.length > 0 || analisar("[]").nota === null);
  const semItens = analisar("<html><body><p>sem carga</p></body></html>");
  assert.ok(semItens.erro.length > 0);
  const manifesto = analisar(JSON.stringify({ serviceWorkers: ["/sw.js"] }), { swConhecidos: ["/sw.js"] });
  assert.equal(manifesto.resumo.serviceWorkers, 1);
});
