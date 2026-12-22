# Arquitetura: CDN Sem Assinatura

- `src/lib/auditor.js`: núcleo puro e determinístico. Parser de HTML, lockfiles, `package.json` e registros como texto; regras C01 a C16; nota; roteiro; relatório em Markdown. Sem rede, sem execução, sem DOM.
- `src/main.js`: bancada da página. Lê entrada e listas declaradas, chama o núcleo, renderiza com `textContent`, estados completos e relatório para baixar ou copiar.
- `bin/cdn-sem-assinatura.mjs`: CLI fina sobre o mesmo núcleo, arquivo ou entrada padrão, formatos texto, JSON e Markdown, códigos de saída 0 a 3.
- `index.html` e `src/styles.css`: casca estática com CSP fechada, identidade de manifesto de cargas e responsividade total.
- `sw.js`: service worker conhecido e versionado só da casca, para abrir sem rede; material colado nunca entra em cache.
- `scripts/`: gates locais e de CI, lint, contrato de tipos, frescor, orçamento, fuzz, mutação, gate visual e console silencioso.
- `tools-visual/`: dependências fixadas do gate visual, fora do runtime.

Contrato único entre núcleo, página e CLI, coberto por testes e pelo typecheck de contrato. Entrada acima de 1 MB recusada nas duas pontas.
