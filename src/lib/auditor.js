// CDN Sem Assinatura: núcleo de varredura local de cargas de CDN.
// Le HTML, lockfiles, package.json e registros de service worker como
// TEXTO. Nunca executa código varrido, nunca faz rede, nunca busca a URL
// encontrada. Fixtures de teste são sinteticas e seguras.

export const FONTE_CASO = {
  fonte: "Amazon Inspector",
  publicadoEm: "2026-12-17",
  pacotesNaCampanha: 8,
  nomesPublicados: null,
  notaNomes: "Os nomes dos 8 pacotes não constam da fonte consultada para este projeto; por isso nenhum nome é inventado nem listado. A detecção e pelo padrão da carga, não por lista de nomes.",
  mecanismo: "Pacotes npm sem código de biblioteca, carregados por espelhos de CDN, instalavam service worker proxy na origem do visitante e repassavam o tráfego, incluindo login, a relés do operador, com manifesto trocado sem assinatura nem hash.",
  verificadoEm: "2026-12-22",
  validadeDias: 30,
  nota: "Fato conforme análise de mercado de 20/12/2026 do programa, citando Amazon Inspector de 17/12/2026; confira o aviso original antes de agir.",
};

const PESOS = { critico: 25, alto: 12, medio: 6, baixo: 2 };
export const HOSTS_CDN = ["unpkg.com", "cdn.jsdelivr.net", "jsdelivr.net", "cdnjs.cloudflare.com", "esm.sh", "cdn.skypack.dev", "skypack.dev", "ga.jspm.io", "jspm.dev", "cdn.jsdelivr.com"];
const REGISTROS = ["registry.npmjs.org", "registry.yarnpkg.com", "registry.npmmirror.com"];

function texto(v) { return typeof v === "string" ? v : ""; }
function objeto(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }

export function hostDeUrl(bruta) {
  try { return new URL(bruta.startsWith("//") ? "https:" + bruta : bruta).hostname.toLowerCase(); }
  catch { return ""; }
}
export function ehCdn(host) { return HOSTS_CDN.some((h) => host === h || host.endsWith("." + h)); }
export function ehRegistro(host) { return REGISTROS.includes(host); }
export function versaoFixada(url) {
  const u = texto(url);
  if (/@latest\b|\/latest\/|@\^|@~|@\*|@x\b/i.test(u)) return false;
  return /@\d+\.\d+\.\d+/.test(u) || /\/\d+\.\d+\.\d+\//.test(u) || /[-.]\d+\.\d+\.\d+[.-]/.test(u);
}
export function integridadeValida(valor) {
  const v = texto(valor).trim();
  if (!v) return { estado: "ausente" };
  const partes = v.split(/\s+/);
  for (const parte of partes) {
    const m = parte.match(/^(sha256|sha384|sha512)-([A-Za-z0-9+/=]+)$/);
    if (m && m[2].length >= 40) return { estado: "forte", algoritmo: m[1] };
  }
  if (/^(md5|sha1)-/i.test(v)) return { estado: "fraca" };
  return { estado: "malformada" };
}

function atributos(tag) {
  const attrs = {};
  for (const m of tag.matchAll(/([a-zA-Z-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  }
  return attrs;
}

export function extrairHtml(bruto) {
  const itens = [];
  for (const m of bruto.matchAll(/<script\b[^>]*>/gi)) {
    const a = atributos(m[0]);
    if (a.src) itens.push({ tipo: "script", nome: a.src, origem: hostDeUrl(a.src) || "mesma origem", integrity: a.integrity || "", crossorigin: "crossorigin" in a || /crossorigin/i.test(m[0]), módulo: (a.type || "").toLowerCase() === "module" });
    else if (/type\s*=\s*["']importmap["']/i.test(m[0])) itens.push({ tipo: "importmap", nome: "importmap inline", origem: "inline", integrity: "", crossorigin: false });
  }
  for (const m of bruto.matchAll(/<link\b[^>]*>/gi)) {
    const a = atributos(m[0]);
    const rel = (a.rel || "").toLowerCase();
    if (a.href && /stylesheet|preload|modulepreload/.test(rel)) {
      itens.push({ tipo: rel.includes("stylesheet") ? "estilo" : "preload", nome: a.href, origem: hostDeUrl(a.href) || "mesma origem", integrity: a.integrity || "", crossorigin: /crossorigin/i.test(m[0]) });
    }
  }
  for (const m of bruto.matchAll(/serviceWorker\s*\.\s*register\s*\(\s*["'`]([^"'`]+)["'`]\s*(?:,\s*\{([^}]*)\})?/g)) {
    itens.push({ tipo: "service-worker", nome: m[1], origem: hostDeUrl(m[1]) || "mesma origem", opcoes: m[2] || "" });
  }
  const csp = (bruto.match(/http-equiv\s*=\s*["']Content-Security-Policy["'][^>]*content\s*=\s*"([^"]*)"/i)
    || bruto.match(/content\s*=\s*"([^"]*)"[^>]*http-equiv\s*=\s*["']Content-Security-Policy["']/i) || [])[1] || "";
  const inlinePerigoso = [];
  for (const m of bruto.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
    const corpo = m[1];
    if (/\beval\s*\(|new\s+Function\s*\(|document\.write\s*\(/.test(corpo)) inlinePerigoso.push("eval, Function ou document.write em script inline");
    for (const imp of corpo.matchAll(/(?:from\s+|import\s*\(\s*)["'`](https?:\/\/[^"'`]+)["'`]/g)) {
      itens.push({ tipo: "import-dinâmico", nome: imp[1], origem: hostDeUrl(imp[1]), integrity: "", crossorigin: false });
    }
  }
  return { itens, csp, inlinePerigoso };
}

export function extrairLockJson(raiz) {
  const itens = [];
  const pacotes = objeto(objeto(raiz).packages);
  for (const [caminho, infoBruta] of Object.entries(pacotes)) {
    if (!caminho) continue;
    const info = objeto(infoBruta);
    const nome = caminho.split("node_modules/").pop();
    itens.push({ tipo: "pacote", nome, versao: texto(info.version) || null, resolvido: texto(info.resolved), integrity: texto(info.integrity), origem: hostDeUrl(texto(info.resolved)) || "não publicado" });
  }
  const deps = objeto(objeto(raiz).dependencies);
  for (const [nome, infoBruta] of Object.entries(deps)) {
    if (itens.some((i) => i.nome === nome)) continue;
    const info = objeto(infoBruta);
    if (info.version || info.resolved) itens.push({ tipo: "pacote", nome, versao: texto(info.version) || null, resolvido: texto(info.resolved), integrity: texto(info.integrity), origem: hostDeUrl(texto(info.resolved)) || "não publicado" });
  }
  return itens;
}

export function extrairPackageJson(raiz) {
  const itens = [];
  for (const campo of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]) {
    for (const [nome, faixa] of Object.entries(objeto(objeto(raiz)[campo]))) {
      if (typeof faixa === "string") itens.push({ tipo: "dependencia-declarada", nome, faixa, origem: campo });
    }
  }
  return itens;
}

export function extrairLockTexto(bruto) {
  const itens = [];
  for (const m of bruto.matchAll(/resolved\s+"([^"]+)"/g)) {
    const antes = bruto.slice(Math.max(0, m.index - 300), m.index);
    const nome = (antes.match(/^"?(@?[\w./-]+)@[^"\n]*"?:/m) || [])[1] || "pacote sem nome no trecho";
    const depois = bruto.slice(m.index, m.index + 300);
    const integrity = (depois.match(/integrity\s+(sha\d+-[A-Za-z0-9+/=]+)/) || [])[1] || "";
    itens.push({ tipo: "pacote", nome, versao: null, resolvido: m[1], integrity, origem: hostDeUrl(m[1]) || "não publicado" });
  }
  for (const m of bruto.matchAll(/resolution:\s*\{[^}]*tarball:\s*([^\s,}]+)/g)) {
    itens.push({ tipo: "pacote", nome: "pacote pnpm", versao: null, resolvido: m[1], integrity: "", origem: hostDeUrl(m[1]) || "não publicado" });
  }
  return itens;
}

export function sinaisServiceWorker(bruto) {
  const sinais = [];
  const temFetch = /addEventListener\s*\(\s*["'`]fetch["'`]/.test(bruto);
  const repassa = /respondWith\s*\(\s*fetch\s*\(/.test(bruto) || /fetch\s*\(\s*event\.request/.test(bruto);
  const relé = /https?:\/\/(?!localhost|127\.)[^\s"'`]+/.test(bruto) && /(proxy|relay|relé|upstream|forward)/i.test(bruto);
  const login = /(login|password|senha|authorization|cookie)/i.test(bruto);
  if (temFetch && repassa) sinais.push("handler de fetch que repassa o pedido com fetch");
  if (temFetch && relé) sinais.push("handler de fetch com destino externo nomeado como proxy ou relé");
  if (temFetch && login) sinais.push("handler de fetch em código que menciona login, senha, autorização ou cookie");
  return sinais;
}

function achado(codigo, severidade, alvo, titulo, detalhe, correcao) {
  return { codigo, severidade, alvo, titulo, detalhe, correcao };
}

export function auditarItens(itens, contexto = {}) {
  const out = [];
  const swConhecidos = new Set((contexto.swConhecidos || []).map((s) => texto(s).trim()).filter(Boolean));
  const hostsConfiaveis = new Set((contexto.hostsConfiaveis || []).map((s) => texto(s).trim().toLowerCase()).filter(Boolean));
  let temCargaCdn = false;
  let temSwDesconhecido = false;
  for (const item of itens) {
    const url = item.nome || item.resolvido || "";
    const host = item.origem || hostDeUrl(url);
    const externo = Boolean(host && host !== "mesma origem" && host !== "inline" && host !== "não publicado");
    const cdn = externo && ehCdn(host);
    if (cdn) temCargaCdn = true;
    if (["script", "estilo", "preload", "import-dinâmico"].includes(item.tipo) && externo) {
      if (/^http:\/\//i.test(url)) out.push(achado("C13", "critico", url, "Carga externa sem TLS", "Script ou estilo por http pode ser trocado no caminho, sem assinatura que segure.", "Sirva por https com integridade, ou hospede o arquivo na própria origem com hash no controle de versão."));
      const integ = integridadeValida(item.integrity);
      if (integ.estado === "ausente") {
        out.push(achado("C01", cdn && !versaoFixada(url) ? "critico" : "alto", url, "Carga externa sem integridade (SRI)",
          `O navegador executa o que ${host} entregar, sem conferir hash. É exatamente a porta da campanha de 17/12/2026: manifesto e carga trocados sem assinatura nem hash.`,
          "Adicione integrity com sha384 ou sha512 e crossorigin, fixe a versão exata, ou hospede na própria origem. Confira o hash na fonte oficial, nunca no próprio CDN."));
      } else if (integ.estado !== "forte") {
        out.push(achado("C03", "alto", url, "Integridade fraca ou malformada", `O atributo integrity presente não e sha256, sha384 ou sha512 válido (${integ.estado}); o navegador pode ignorar ou a proteção não vale.`, "Regere o hash com sha384 a partir do arquivo oficial e teste bloqueando uma copia alterada."));
      } else if (!item.crossorigin) {
        out.push(achado("C04", "medio", url, "Integridade sem crossorigin", "Sem crossorigin o navegador não aplica a conferência de integridade em carga de outra origem do jeito esperado.", "Adicione crossorigin=\"anonymous\" junto do integrity."));
      }
      if (cdn && !versaoFixada(url)) {
        out.push(achado("C02", "critico", url, "CDN sem versão fixada", "Endereço de CDN sem versão exata entrega o que estiver publicado na hora, inclusive versão trocada depois da sua revisão.", "Fixe nome e versão exatos no endereço e some integridade; trate troca de versão como mudança revisada."));
      }
      if (hostsConfiaveis.has(host) && integ.estado === "ausente") {
        out.push(achado("C01", "medio", url, "Host declarado confiável, mas sem integridade", "Confiança declarada não substitui hash: o host pode ser comprometido ou trocar a carga.", "Mantenha o host se for decisão registrada, mas adicione integridade e versão fixada."));
      }
    }
    if (item.tipo === "importmap") {
      out.push(achado("C14", "medio", item.nome, "Importmap inline exige conferência", "Importmap aponta módulos para endereços que a revisão de lockfile não vê; confira cada destino e prefira integridade onde o navegador suportar.", "Liste os destinos do importmap no inventário, fixe versões e bloqueie hosts fora da lista no CSP."));
    }
    if (item.tipo === "service-worker") {
      const conhecido = swConhecidos.has(item.nome);
      if (externo) {
        temSwDesconhecido = true;
        out.push(achado("C05", "critico", item.nome, "Service worker de origem externa", "Service worker controla os pedidos da origem; registrado a partir de endereço externo ou desconhecido, ele vira proxy dentro do seu site, o mecanismo da campanha conhecida.", "Remova o registro, desregistre nos navegadores afetados, limpe caches e rotacione sessões. Service worker legítimo mora na própria origem, com código revisado."));
      } else if (!conhecido) {
        temSwDesconhecido = true;
        out.push(achado("C05", "alto", item.nome, "Service worker não declarado como conhecido", "Há registro de service worker que não está na lista de conhecidos informada. Desconhecido não é prova de ataque, mas é exatamente o que precisa de dono e código revisado.", "Confirme dono, código e escopo. Se não reconhecer, desregistre, limpe caches e trate login que passou por ele como exposto."));
      }
      if (/scope\s*:\s*["'`]\/["'`]/.test(item.opcoes || "") && !conhecido) {
        out.push(achado("C12", "medio", item.nome, "Escopo amplo de service worker", "Escopo na raiz deixa o service worker interceptar o site inteiro, incluindo páginas de login.", "Restrinja o escopo ao mínimo necessário e documente o motivo."));
      }
      if (/updateViaCache\s*:\s*["'`]none["'`]/.test(item.opcoes || "") && !conhecido) {
        out.push(achado("C12", "baixo", item.nome, "Atualização de service worker fora do cache HTTP", "updateViaCache none faz o navegador buscar sempre a versão nova do arquivo, o que acelera tanto correção quanto troca maliciosa.", "Garanta que o arquivo do service worker seja versionado e revisado como código de produção."));
      }
    }
    if (item.tipo === "pacote") {
      const resolvido = item.resolvido || "";
      const hostResolvido = hostDeUrl(resolvido);
      if (resolvido && ehCdn(hostResolvido)) {
        out.push(achado("C08", "alto", `${item.nome} ${item.versao || ""}`.trim(), "Pacote resolvido por espelho de CDN", `O lockfile resolve ${item.nome} por ${hostResolvido}, fora do registro oficial. Espelho de CDN foi a via de entrega da campanha conhecida.`, "Resolva pelo registro oficial com integridade no lockfile; investigue por que o espelho entrou."));
      }
      if (resolvido && !item.integrity) {
        out.push(achado("C07", "alto", `${item.nome} ${item.versao || ""}`.trim(), "Pacote no lockfile sem integridade", "Sem hash no lockfile, a instalação aceita o tarball que o servidor entregar na hora.", "Regere o lockfile com o gerenciador oficial e confira integrity de cada pacote; instalação em CI com ci ou frozen-lockfile."));
      }
      if (/^http:\/\//i.test(resolvido) || (/^git\+/.test(resolvido) && !/#[0-9a-f]{40}/i.test(resolvido))) {
        out.push(achado("C16", "alto", item.nome, "Origem de pacote sem fixação forte", "Tarball por http ou git sem commit completo fixado muda sem revisão.", "Fixe https com integridade, ou commit completo, e revise a troca como mudança de código."));
      }
      if (resolvido && hostResolvido && !ehRegistro(hostResolvido) && !ehCdn(hostResolvido)) {
        out.push(achado("C08", "medio", item.nome, "Pacote resolvido fora do registro conhecido", `O destino ${hostResolvido} não é registro npm conhecido nem CDN listado; pode ser registro privado legítimo, mas precisa de dono declarado.`, "Declare o registro privado no .npmrc do projeto e mantenha integridade no lockfile."));
      }
    }
    if (item.tipo === "dependencia-declarada") {
      const faixa = item.faixa || "";
      if (/^(\*|latest|x)$/i.test(faixa) || /^https?:\/\//i.test(faixa) || (/^git\+/.test(faixa) && !/#[0-9a-f]{40}/i.test(faixa))) {
        out.push(achado("C15", "alto", `${item.nome}@${faixa}`, "Dependência declarada sem fixação", "Faixa aberta, tarball por URL ou git sem commit faz a próxima instalação trazer código não revisado.", "Fixe versão exata ou faixa estreita com lockfile versionado e integridade conferida no CI."));
      }
    }
  }
  if (temCargaCdn && temSwDesconhecido) {
    out.push(achado("C09", "critico", "combinação CDN mais service worker", "Padrão da campanha conhecida presente", "Carga vinda de CDN junto de service worker desconhecido ou externo reproduz o desenho divulgado em 17/12/2026 (Amazon Inspector): pacote sem biblioteca pelo CDN instala proxy na origem e repassa até login. Sinal forte, não prova sozinho: confirme o código antes de concluir.", "Bloqueie a carga no CSP, remova o script, desregistre o service worker, limpe caches, invalide sessões e rotacione senhas de quem fez login no período."));
  }
  for (const sinal of contexto.sinaisSw || []) {
    out.push(achado("C06", "critico", "código de service worker colado", "Service worker com sinal de proxy", `Sinal encontrado sem executar nada: ${sinal}. Proxy na origem enxerga pedido e resposta, incluindo login.`, "Se não for o seu service worker revisado, desregistre, limpe caches, invalide sessões e rotacione credenciais expostas."));
  }
  for (const sinal of contexto.inlinePerigoso || []) {
    out.push(achado("C10", "alto", "script inline", "Execucao dinâmica em script inline", `Sinal: ${sinal}. Código montado na hora foge de integridade e de revisão.`, "Troque por arquivo versionado com integridade ou pela própria origem, sem eval nem document.write."));
  }
  if (contexto.ehHtml) {
    const csp = contexto.csp || "";
    if (!csp) {
      out.push(achado("C11", "medio", "documento HTML", "Sem Content-Security-Policy no documento", "Sem CSP no HTML colado, nada limita de onde script pode vir. CSP também pode vir por cabeçalho HTTP, que esta varredura não vê: confirme no servidor.", "Publique CSP com script-src restrito as origens necessárias e worker-src 'self'; confira cabeçalho e meta juntos."));
    } else if (/script-src[^;]*(\*|'unsafe-inline'|'unsafe-eval')/.test(csp) || (!/script-src/.test(csp) && /default-src[^;]*\*/.test(csp))) {
      out.push(achado("C11", "alto", "Content-Security-Policy", "CSP libera script de qualquer lugar ou inline", "A política colada não bloqueia carga de CDN trocada nem script inline injetado.", "Restrinja script-src as origens exatas, remova unsafe-inline e unsafe-eval, e adicione worker-src 'self'."));
    }
    if (csp && !/worker-src/.test(csp) && temSwDesconhecido) {
      out.push(achado("C11", "medio", "Content-Security-Policy", "CSP sem worker-src com service worker desconhecido", "Sem worker-src, a política não limita de onde o service worker pode ser registrado.", "Adicione worker-src 'self' e confira se o seu service worker legítimo continua registrando."));
    }
  }
  return out;
}

export function roteiroCorrecao(achados) {
  const passos = [];
  const tem = (c) => achados.some((a) => a.codigo === c);
  if (tem("C09") || tem("C05") || tem("C06")) passos.push("Contenha primeiro: tire a carga suspeita do ar ou bloqueie o host no CSP, sem esperar a investigação terminar.");
  if (tem("C05") || tem("C06") || tem("C09")) passos.push("Desregistre o service worker desconhecido (registration.unregister), limpe caches e armazenamento do site nos navegadores afetados e confira em Application, Service Workers, que não restou registro.");
  if (tem("C09") || tem("C06")) passos.push("Trate login que passou pela origem no período como exposto: invalide sessões e tokens, force troca de senha de contas sensíveis e revise logs de autenticação.");
  if (tem("C01") || tem("C02") || tem("C03") || tem("C04") || tem("C13") || tem("C14")) passos.push("Para cada carga externa que ficar: fixe versão exata, adicione integrity sha384 conferido na fonte oficial e crossorigin, ou hospede na própria origem.");
  if (tem("C07") || tem("C08") || tem("C15") || tem("C16")) passos.push("Regere o lockfile pelo registro oficial, confira integrity de cada pacote e instale no CI com ci ou frozen-lockfile; pacote fora do registro precisa de dono declarado.");
  if (tem("C10")) passos.push("Remova eval, Function e document.write de script inline; código vira arquivo versionado revisável.");
  if (tem("C11")) passos.push("Publique CSP com script-src restrito e worker-src 'self', testando login e o service worker legítimo depois da mudança.");
  if (tem("C12")) passos.push("Restrinja escopo e atualização do service worker legítimo ao mínimo necessário e versione o arquivo como código de produção.");
  passos.push("Rode esta varredura de novo no HTML e no lockfile corrigidos e guarde o relatório com data.");
  passos.push("Revise logs de CDN, registro de pacotes e autenticação no período exposto; acesso desconhecido vira incidente, não curiosidade.");
  return passos;
}

export function analisar(entrada, opcoes = {}) {
  const bruto = texto(entrada);
  const vazio = { erro: "", formato: "sem dados", itens: [], achados: [], nota: null, classificacao: "sem dados", roteiro: [], resumo: { scripts: 0, pacotes: 0, serviceWorkers: 0, hosts: [] } };
  if (!bruto.trim()) return { ...vazio, erro: "Entrada vazia: cole o HTML da página, o lockfile, o package.json ou o registro de service workers." };
  if (bruto.length > 1024 * 1024) return { ...vazio, erro: "Entrada maior que 1 MB recusada por segurança. Cole só o trecho com as tags de script e estilo, ou divida em partes menores que 1 MB." };
  let itens = [];
  let formato = "texto";
  let csp = "";
  let inlinePerigoso = [];
  let ehHtml = /<\s*(html|script|link|head|body)\b/i.test(bruto);
  const aparado = bruto.trim();
  if (aparado.startsWith("{")) {
    try {
      const json = JSON.parse(aparado);
      const lock = extrairLockJson(json);
      const declaradas = extrairPackageJson(json);
      itens = [...lock, ...declaradas];
      formato = lock.length ? "lockfile JSON" : "package.json";
      if (Array.isArray(json)) formato = "json";
      if (!itens.length && Array.isArray(objeto(json).serviceWorkers)) {
        itens = objeto(json).serviceWorkers.map((s) => ({ tipo: "service-worker", nome: texto(objeto(s).scriptURL) || texto(s), origem: hostDeUrl(texto(objeto(s).scriptURL) || texto(s)) || "mesma origem", opcoes: "" }));
        formato = "registro de service workers";
      }
      if (!itens.length) return { ...vazio, erro: "JSON válido, mas não reconheci lockfile, package.json nem registro de service workers." };
    } catch {
      return { ...vazio, erro: "Texto começa como JSON, mas não fecha: confira se faltou uma chave de fechamento no fim do arquivo colado e cole o arquivo inteiro de novo." };
    }
  } else if (ehHtml) {
    const extraido = extrairHtml(bruto);
    itens = extraido.itens;
    csp = extraido.csp;
    inlinePerigoso = extraido.inlinePerigoso;
    formato = "HTML";
    if (!itens.length && !inlinePerigoso.length) return { ...vazio, erro: "HTML sem script, estilo externo nem service worker reconhecivel. Se a página carrega tudo da própria origem, cole também o lockfile para conferir os pacotes." };
  } else {
    itens = extrairLockTexto(bruto);
    formato = "lockfile texto";
    for (const m of bruto.matchAll(/serviceWorker\s*\.\s*register\s*\(\s*["'`]([^"'`]+)["'`]/g)) {
      itens.push({ tipo: "service-worker", nome: m[1], origem: hostDeUrl(m[1]) || "mesma origem", opcoes: "" });
    }
    for (const linha of bruto.split(/\r?\n/)) {
      const url = (linha.match(/https?:\/\/[^\s"'`]+/) || [])[0];
      if (url && /(script|cdn|\.js\b)/i.test(linha) && !itens.some((i) => i.nome === url)) {
        itens.push({ tipo: "script", nome: url, origem: hostDeUrl(url), integrity: (linha.match(/integrity[=:\s]+(sha\d+-[A-Za-z0-9+/=]+)/) || [])[1] || "", crossorigin: /crossorigin/i.test(linha) });
      }
    }
    if (!itens.length && !sinaisServiceWorker(bruto).length) {
      return { ...vazio, erro: "Não reconheci HTML, lockfile, package.json nem registro de service worker no texto colado. Cole o HTML da página com as tags de script, ou o conteúdo do package-lock.json." };
    }
    ehHtml = false;
  }
  const sinaisSw = sinaisServiceWorker(bruto);
  const achados = auditarItens(itens, { ...opcoes, csp, inlinePerigoso, ehHtml, sinaisSw })
    .sort((a, b) => PESOS[b.severidade] - PESOS[a.severidade] || a.codigo.localeCompare(b.codigo));
  const nota = Math.max(0, 100 - achados.reduce((s, a) => s + PESOS[a.severidade], 0));
  const classificacao = achados.some((a) => a.severidade === "critico") ? "carga crítica sem assinatura"
    : nota >= 90 ? "cargas assinadas" : nota >= 70 ? "ajustes necessários" : nota >= 40 ? "exposição relevante" : "carga crítica sem assinatura";
  const hosts = [...new Set(itens.map((i) => i.origem).filter((h) => h && !["mesma origem", "inline", "não publicado"].includes(h)))].sort();
  return {
    erro: "", formato, itens, achados, nota, classificacao,
    roteiro: roteiroCorrecao(achados),
    resumo: {
      scripts: itens.filter((i) => ["script", "estilo", "preload", "import-dinâmico"].includes(i.tipo)).length,
      pacotes: itens.filter((i) => ["pacote", "dependencia-declarada"].includes(i.tipo)).length,
      serviceWorkers: itens.filter((i) => i.tipo === "service-worker").length,
      hosts,
    },
  };
}

export function relatorioMarkdown(resultado, dataIso) {
  const linhas = [
    "# CDN Sem Assinatura: relatório de varredura local",
    "",
    `Data: ${dataIso}`,
    `Formato varrido: ${resultado.formato}`,
    `Nota: ${resultado.nota === null ? "não calculada" : `${resultado.nota}/100`} (${resultado.classificacao})`,
    `Cargas externas: ${resultado.resumo.scripts}. Pacotes: ${resultado.resumo.pacotes}. Service workers: ${resultado.resumo.serviceWorkers}. Achados: ${resultado.achados.length}.`,
    `Hosts externos: ${resultado.resumo.hosts.length ? resultado.resumo.hosts.join(", ") : "nenhum"}.`,
    "",
    "## Inventário (nada foi executado nem buscado)",
    "",
  ];
  if (!resultado.itens.length) linhas.push("Nenhum item inventariado.");
  for (const i of resultado.itens) {
    linhas.push(`- ${i.tipo}: ${i.nome}${i.versao ? ` versão ${i.versao}` : ""}${i.faixa ? ` faixa ${i.faixa}` : ""}, origem ${i.origem || "não publicado"}, integridade ${i.integrity ? "presente" : "ausente"}.`);
  }
  linhas.push("", "## Achados", "");
  if (!resultado.achados.length) linhas.push("Nenhum achado pelas regras C01 a C16. Isso não prova ausencia de falha: prova que o material colado não exibiu os sinais varridos.");
  for (const a of resultado.achados) {
    linhas.push(`### ${a.codigo} [${a.severidade}] ${a.titulo}`, "", `Alvo: ${a.alvo}`, "", a.detalhe, "", `Correção: ${a.correcao}`, "");
  }
  linhas.push("## Roteiro de remoção, bloqueio e rotação", "");
  resultado.roteiro.forEach((p, i) => linhas.push(`${i + 1}. ${p}`));
  linhas.push("", "## Fonte do caso que motiva a ferramenta", "",
    `${FONTE_CASO.fonte}, publicado em ${FONTE_CASO.publicadoEm}: ${FONTE_CASO.mecanismo}`,
    `Pacotes na campanha: ${FONTE_CASO.pacotesNaCampanha}. Nomes: não publicados na fonte consultada. ${FONTE_CASO.notaNomes}`,
    FONTE_CASO.nota,
    "", "Varredura local e sem execução: nenhum código colado foi executado e nenhuma URL foi buscada.");
  return linhas.join("\n") + "\n";
}
