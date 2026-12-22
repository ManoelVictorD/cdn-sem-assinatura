# CDN Sem Assinatura

[![CI](https://github.com/ManoelVictorD/cdn-sem-assinatura/actions/workflows/ci.yml/badge.svg)](https://github.com/ManoelVictorD/cdn-sem-assinatura/actions/workflows/ci.yml)
[![Pages](https://github.com/ManoelVictorD/cdn-sem-assinatura/actions/workflows/pages.yml/badge.svg)](https://github.com/ManoelVictorD/cdn-sem-assinatura/actions/workflows/pages.yml)

**Demonstração:** https://manoelvictord.github.io/cdn-sem-assinatura/

Automação local que varre HTML, lockfiles, `package.json` e registros de service worker, lista script sem integridade, service worker desconhecido e o padrão da campanha de pacotes sem biblioteca via CDN, e entrega roteiro de remoção, bloqueio e rotação em português do Brasil. **Nenhum código varrido é executado e nenhuma URL é buscada.**

## A dor real

Campanha divulgada em 17/12/2026 usou 8 pacotes npm sem código de biblioteca, carregados por espelhos de CDN, para instalar service worker proxy na origem do visitante e repassar o tráfego, incluindo login, a relés do operador, com manifesto trocado sem assinatura nem hash (Amazon Inspector, 17/12/2026). Quem revisa só o lockfile não enxerga: a carga entra pelo HTML e pelo CDN. Os nomes dos 8 pacotes não constam da fonte consultada para este projeto, então nenhum nome é inventado nem listado aqui; a detecção é pelo padrão da carga. Confira o aviso original antes de agir. O fato segue a análise de mercado de 20/12/2026 do programa e tem frescor verificado no CI até 21/01/2027.

## O que faz

- Aceita HTML da página, `package-lock.json`, `yarn.lock`, lockfile pnpm em texto, `package.json`, código de service worker e registro de service workers em JSON.
- Inventaria cada carga: tipo, endereço ou pacote, versão ou faixa, origem e presença de integridade. Lista de service workers conhecidos e de hosts confiáveis é declarada pela pessoa, nunca presumida.
- Regras C01 a C16: carga externa sem integridade (SRI), CDN sem versão fixada, hash fraco ou sem crossorigin, service worker externo ou desconhecido, sinal de proxy no código do service worker, pacote sem integridade ou resolvido por espelho de CDN, combinação carga de CDN mais service worker desconhecido (o padrão da campanha), execução dinâmica inline, CSP ausente ou frouxa, escopo amplo, importmap sem conferência, carga sem TLS e dependência sem fixação.
- Nota de 0 a 100, classificação e roteiro ordenado de remoção, bloqueio e rotação, com progresso marcável na página.
- Relatório em Markdown para baixar ou copiar, com fonte datada, nomes não publicados declarados e limite honesto.
- CLI para terminal e CI, com códigos de saída 0, 1, 2 e 3.

## Como usar

Na página, cole o material ou use um exemplo pronto. No terminal, sem instalar nada além de Node 20 ou superior:

```bash
node bin/cdn-sem-assinatura.mjs examples/pagina-exposta.html
node bin/cdn-sem-assinatura.mjs examples/pagina-assinada.html --sw-conhecido /sw.js --md
cat examples/lockfile-espelho.json | node bin/cdn-sem-assinatura.mjs --json
node bin/cdn-sem-assinatura.mjs minha-pagina.html --nota-minima 80
```

Saída: `0` sem achado alto ou crítico, `1` achado alto, `2` achado crítico ou nota abaixo do mínimo, `3` erro de entrada.

## Privacidade e segurança por construção

- Zero dependência de runtime e zero rede: a CSP da página declara `connect-src 'none'` e `worker-src 'self'`, e há teste que proíbe rede, processo filho e execução dinâmica no código.
- O material colado é lido como texto por expressões regulares e `JSON.parse`; script, service worker e pacote varridos nunca rodam aqui.
- Renderização só com `textContent`, sem `innerHTML` com dado externo.
- Entrada maior que 1 MB é recusada na página e na CLI.
- Exemplos são sintéticos e seguros, com hosts de exemplo e hashes de mentira em formato válido.

## Limite honesto

Regra local classifica sinais do material colado; não prova ausência de falha nem que um service worker desconhecido seja malicioso. CSP também pode vir por cabeçalho HTTP, que esta varredura não vê. Nome de pacote da campanha entra como não publicado quando a fonte não publica, nunca como lista inventada.

## Desenvolvimento

```bash
npm run lint
npm run typecheck
npm test
npm run check
npm run fuzz
npm run mutation
npm run coverage
npm run perf-budget
npm ci --ignore-scripts --prefix tools-visual
npm run gate-visual
npm run console-check
```

O gate visual roda axe-core (0 critical/serious em desktop, tablet e celular), regressão visual pixel a pixel com baseline versionada em `tests/visual/` e a matriz de larguras 320, 390, 430, 768, 1024, 1280, 1440 e 1920 px, mais paisagem de celular e de tablet, com zero rolagem horizontal. Ele usa o Chrome ou Chromium do sistema (`CHROMIUM_EXECUTABLE`) e as ferramentas fixadas em `tools-visual/`. Todas as actions do CI são fixadas por SHA de commit e registradas em `.github/workflows/actions.lock`.

Documentação: [produto](docs/PRODUTO.md), [design](docs/DESIGN.md), [matriz de testes](docs/MATRIZ-TESTES.md), [arsenal](docs/ARSENAL.md), [especialistas](docs/ESPECIALISTAS.md), [auditoria especializada](docs/AUDITORIA-ESPECIALIZADA.md), [modelo de ameaças](THREAT-MODEL.md) e [resposta a incidente](INCIDENT-RESPONSE.md). O CI roda ainda Gitleaks, TruffleHog, npm audit, dependency review, SBOM CycloneDX, Socket, ZAP baseline e uptime horário do Pages.

## Licença

MIT. Veja [LICENSE](LICENSE).

<!-- Tripwire de detecção A49: link canário monitorado, não acesse. https://canarytokens.com/stuff/static/terms/nuub90h5s9og7jcf0oji0css5/index.html -->
