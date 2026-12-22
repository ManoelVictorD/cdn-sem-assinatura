# Matriz de testes: CDN Sem Assinatura

- Unidade do núcleo: regras C01 a C16, página exposta e assinada, lockfiles JSON e texto, `package.json`, sinal de proxy, entrada hostil e limite honesto, em `tests/auditor.test.js`.
- Interface: estados completos, responsivo, toque de 44 px, identidade sem paleta proibida, acessibilidade básica, em `tests/ui.test.js`.
- Falha de rede injetada e service worker da casca: `tests/a132-qualidade.test.js`.
- Cobertura com threshold medido: linhas 95, branches 85 e funções 90 no mínimo, ratchet no CI.
- Fuzz determinístico de 3000 entradas hostis e mutação dirigida com break 100.
- Lint local, contrato de tipos executável, gate estático com frescor da fonte e orçamento de peso.
- Gate visual: axe sem critical nem serious em desktop, tablet e celular, regressão visual pixel a pixel com baseline versionada, matriz de larguras 320 a 1920 px e paisagens, console silencioso e capturas olhadas.
- CLI nos exemplos com códigos de saída conferidos no CI.
- Segurança do repo: CodeQL, Gitleaks, TruffleHog, npm audit, dependency review, SBOM, Socket, ZAP baseline, Scorecard e canário A49.
- N/A por superfície inexistente: back-end, banco, firmware e modelo de ML não existem neste produto; regra determinística local é a superfície inteira.
