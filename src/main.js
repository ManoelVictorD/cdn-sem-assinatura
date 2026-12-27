import { analisar, relatorioMarkdown } from "./lib/auditor.js";

// Exemplos sinteticos e seguros: hosts de exemplo e hashes de mentira
// com formato valido, nenhum codigo real de campanha.
const HASH_EXEMPLO = "sha384-" + "A".repeat(64);
const EXEMPLOS = {
  vulneravel: [
    "<!doctype html><html><head><title>Loja exemplo</title></head><body>",
    "<h1>Entrar</h1>",
    '<script src="https://unpkg.com/pacote-sem-biblioteca-exemplo"></script>',
    '<script src="https://cdn.jsdelivr.net/npm/outro-exemplo@latest/dist/app.js"></script>',
    '<link rel="stylesheet" href="http://cdn.exemplo.invalid/tema.css">',
    "<script>navigator.serviceWorker.register('/sw-proxy-exemplo.js', { scope: '/' });</script>",
    "</body></html>",
  ].join("\n"),
  seguro: [
    "<!doctype html><html><head>",
    '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' https://cdn.jsdelivr.net; worker-src \'self\'">',
    "</head><body><h1>Entrar</h1>",
    `<script src="https://cdn.jsdelivr.net/npm/biblioteca-exemplo@1.2.3/dist/app.js" integrity="${HASH_EXEMPLO}" crossorigin="anonymous"></script>`,
    "<script>navigator.serviceWorker.register('/sw.js');</script>",
    "</body></html>",
  ].join("\n"),
  lockfile: JSON.stringify({
    name: "loja-exemplo", lockfileVersion: 3,
    packages: {
      "": { name: "loja-exemplo", version: "1.0.0" },
      "node_modules/pacote-espelho-exemplo": { version: "0.0.1", resolved: "https://unpkg.com/pacote-espelho-exemplo@0.0.1/pacote.tgz" },
      "node_modules/biblioteca-exemplo": { version: "1.2.3", resolved: "https://registry.npmjs.org/biblioteca-exemplo/-/biblioteca-exemplo-1.2.3.tgz", integrity: "sha512-" + "B".repeat(88) },
    },
  }, null, 2),
};

const $ = (id) => document.getElementById(id);
const entrada = $("entrada"), estado = $("estado"), resultado = $("resultado");
let ultimoRelatorio = "";

function definirEstado(classe, textoEstado) {
  estado.className = `estado ${classe}`.trim();
  estado.textContent = textoEstado;
}
function elemento(tag, classe, textoConteudo) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (textoConteudo !== undefined) el.textContent = textoConteudo;
  return el;
}
function linhas(id) {
  return $(id).value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

function renderizar(r) {
  $("vazio").hidden = true;
  $("painel").hidden = false;
  $("nota-numero").textContent = String(r.nota);
  $("classificacao").textContent = r.classificacao;
  $("resumo").textContent = `${r.resumo.scripts} carga(s) externa(s), ${r.resumo.pacotes} pacote(s), ${r.resumo.serviceWorkers} service worker(s), ${r.achados.length} achado(s). Hosts: ${r.resumo.hosts.join(", ") || "nenhum"}.`;
  const barra = $("barra-preenchida");
  barra.style.width = `${r.nota}%`;
  barra.className = r.nota < 40 ? "baixa" : "";

  const inventario = $("inventario");
  inventario.replaceChildren();
  for (const i of r.itens) {
    inventario.append(elemento("li", "", `${i.tipo} · ${i.nome}${i.versao ? ` · versão ${i.versao}` : ""}${i.faixa ? ` · faixa ${i.faixa}` : ""} · origem ${i.origem || "não publicado"} · integridade ${i.integrity ? "presente" : "ausente"}`));
  }
  if (!inventario.children.length) inventario.append(elemento("li", "", "Nenhuma carga inventariada."));

  const achados = $("achados");
  achados.replaceChildren();
  if (!r.achados.length) {
    const li = elemento("li", "baixo");
    li.append(elemento("p", "etiqueta", "Sem achados pelas regras C01 a C16"),
      elemento("p", "", "Isso não prova ausência de falha: prova que o material colado não exibiu os sinais varridos. Mantenha lockfile, integridade e inventário atualizados."));
    achados.append(li);
  }
  for (const a of r.achados) {
    const li = elemento("li", a.severidade);
    const titulo = elemento("p", "", a.titulo);
    titulo.style.fontWeight = "700";
    li.append(
      elemento("p", "etiqueta", `${a.codigo} · ${{ critico: "crítico", alto: "alto", medio: "médio", baixo: "baixo" }[a.severidade]} · ${a.alvo}`),
      titulo,
      elemento("p", "", a.detalhe),
      elemento("p", "", `Correção: ${a.correcao}`),
    );
    achados.append(li);
  }

  const roteiro = $("roteiro");
  roteiro.replaceChildren();
  const atualizarProgresso = () => {
    const caixas = [...roteiro.querySelectorAll("input")];
    const feitos = caixas.filter((c) => c.checked).length;
    $("progresso").textContent = `Progresso do roteiro: ${feitos} de ${caixas.length} passos concluídos.`;
  };
  r.roteiro.forEach((passo, i) => {
    const li = elemento("li");
    const rotulo = elemento("label");
    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.setAttribute("aria-label", `Passo ${i + 1}: ${passo}`);
    caixa.addEventListener("change", () => { li.className = caixa.checked ? "feito" : ""; atualizarProgresso(); });
    rotulo.append(caixa, elemento("span", "", passo));
    li.append(rotulo);
    roteiro.append(li);
  });
  atualizarProgresso();
  ultimoRelatorio = relatorioMarkdown(r, new Date().toISOString().slice(0, 10));
}

function auditar() {
  resultado.setAttribute("aria-busy", "true");
  definirEstado("", "Estado: varrendo localmente, sem rede e sem executar código algum.");
  $("analisar").disabled = true;
  setTimeout(() => {
    try {
      const r = analisar(entrada.value, {
        swConhecidos: linhas("sw-conhecidos"),
        hostsConfiaveis: linhas("hosts-confiaveis"),
      });
      if (r.erro) {
        definirEstado("erro", `Estado: erro de entrada. ${r.erro}`);
        $("painel").hidden = true;
        $("vazio").hidden = false;
      } else {
        renderizar(r);
        definirEstado("sucesso", `Estado: auditoria concluída com nota ${r.nota}/100 (${r.classificacao}). Relatório pronto para baixar ou copiar.`);
      }
    } finally {
      resultado.setAttribute("aria-busy", "false");
      $("analisar").disabled = false;
    }
  }, 30);
}

$("analisar").addEventListener("click", auditar);
$("limpar").addEventListener("click", () => {
  entrada.value = "";
  $("painel").hidden = true;
  $("vazio").hidden = false;
  ultimoRelatorio = "";
  definirEstado("", "Estado: aguardando entrada. Nenhum dado foi enviado a lugar algum.");
  entrada.focus();
});
document.querySelectorAll("[data-exemplo]").forEach((botao) => {
  botao.addEventListener("click", () => {
    entrada.value = EXEMPLOS[botao.dataset.exemplo] || "";
    if (botao.dataset.exemplo === "seguro") $("sw-conhecidos").value = "/sw.js";
    auditar();
  });
});
$("arquivo").addEventListener("change", async (evento) => {
  const arquivo = evento.target.files[0];
  if (!arquivo) return;
  if (arquivo.size > 1024 * 1024) { definirEstado("erro", "Estado: arquivo maior que 1 MB recusado por segurança. Cole só o trecho com as tags de script e estilo, ou divida o arquivo em partes menores que 1 MB."); return; }
  entrada.value = await arquivo.text();
  auditar();
});
$("baixar").addEventListener("click", () => {
  if (!ultimoRelatorio) return;
  const url = URL.createObjectURL(new Blob([ultimoRelatorio], { type: "text/markdown" }));
  const a = document.createElement("a");
  a.href = url; a.download = "cdn-sem-assinatura-relatorio.md"; a.click();
  URL.revokeObjectURL(url);
});
$("copiar").addEventListener("click", async () => {
  if (!ultimoRelatorio) return;
  try {
    await navigator.clipboard.writeText(ultimoRelatorio);
    definirEstado("sucesso", "Estado: relatório copiado. Confira antes de compartilhar: ele descreve as cargas da sua página.");
  } catch {
    definirEstado("erro", "Estado: o navegador recusou a cópia. Use o botão de baixar o relatório.");
  }
});

const exemploInicial = new URLSearchParams(location.search).get("exemplo");
if (exemploInicial && EXEMPLOS[exemploInicial]) {
  entrada.value = EXEMPLOS[exemploInicial];
  if (exemploInicial === "seguro") $("sw-conhecidos").value = "/sw.js";
  auditar();
}

// PWA instalável: registra o service worker da casca, conhecido e
// versionado neste repositório. Sem suporte, a ferramenta abre igual.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* a varredura funciona sem service worker; so o uso fora de linha se perde */ });
}
