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

## Confirmacao e regressao apos correcao (ESP-14, 2026-12-23)

Criterio do catalogo inserido em 2026-12-22. Fonte: ISTQB Certified
Tester Foundation Level Syllabus v4.0, secao 2.2.3. Toda correcao de
defeito reexecuta o caso que falhou nas mesmas condicoes, provando a
correcao, e roda a regressao por analise de impacto do entorno
afetado, provando que a mudanca nao quebrou o resto. O caso que
provou a correcao fica guardado na suite, nunca so no relatorio.
Conferencia desta passada: nenhum GAP aberto real nesta matriz; cada
camada tem teste com comando ou N/A por superficie inexistente.
