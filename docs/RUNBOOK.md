# Runbook: operar a varredura de CDN sem assinatura

Este documento cobre a página pública e a CLI local que leem HTML,
lockfiles e registros de service worker como texto, sem executar código
varrido e sem buscar URL alguma. O risco central da operação é o
veredito errado: aprovar como assinada uma carga que entrou por espelho
de CDN sem integridade, ou deixar de apontar um service worker
desconhecido registrado na origem de quem usa a ferramenta.

## Subida da página e da CLI

A página sobe pelo workflow `.github/workflows/pages.yml` a cada push na
`main`: o job monta o site a partir de `index.html`, `src/main.js`,
`src/styles.css`, `sw.js` e `public/`, e publica no GitHub Pages em
https://manoelvictord.github.io/cdn-sem-assinatura/. Não há build de
dependências de runtime, porque o analisador em `src/lib/auditor.js` é
JavaScript puro sem pacotes.

A CLI não se instala: roda direto do clone com Node 20 ou superior.

```bash
node bin/cdn-sem-assinatura.mjs examples/pagina-exposta.html
node bin/cdn-sem-assinatura.mjs examples/pagina-assinada.html --sw-conhecido /sw.js --md
cat examples/lockfile-espelho.json | node bin/cdn-sem-assinatura.mjs --json
node bin/cdn-sem-assinatura.mjs minha-pagina.html --nota-minima 80
```

Códigos de saída da CLI: `0` sem achado alto ou crítico, `1` achado
alto, `2` achado crítico ou nota abaixo de `--nota-minima`, `3` erro de
uso ou de entrada, incluindo entrada maior que 1 MB. Em CI de terceiros,
o uso recomendado é `--nota-minima` com o piso combinado, para a
varredura reprovar o pipeline quando uma carga nova entra sem SRI.

## Saúde: o que olhar e com que frequência

- `.github/workflows/uptime.yml` confere de hora em hora se o Pages
  responde 200 com o título esperado e abre issue de alerta na falha.
  A meta em `docs/SLO.md` é 99,5 por cento das verificações horárias do
  mês, com orçamento de erro de no máximo 3 verificações.
- A prova funcional da varredura é o par de exemplos versionados:
  `examples/pagina-exposta.html` precisa sair com código `2` e achados
  de carga sem integridade e service worker desconhecido;
  `examples/pagina-assinada.html` com `--sw-conhecido /sw.js` precisa
  sair com código `0`. Se um dos dois mudar de comportamento sem commit
  que explique, o analisador regrediu.
- `npm test` roda a suíte do auditor e da interface; `npm run check`,
  `npm run fuzz` e `npm run mutation` cobrem invariantes, entradas
  hostis e mutantes das regras C01 a C16. `npm run coverage` impõe os
  pisos de linhas, ramos e funções declarados no `package.json`.
- O frescor do caso que originou o produto tem validade declarada e
  gate que falha ao vencer, para a página não citar campanha antiga como
  se fosse fato corrente.

## Diagnóstico de incidente

Sintoma um: a página abre, mas a varredura aprova material exposto.
Reproduza com `examples/pagina-exposta.html` na CLI e na página. Se a
CLI reprova e a página aprova, a casca publicada está velha ou o
service worker próprio (`sw.js`, registrado em `src/main.js`) serviu
cache antigo: force a atualização da casca e confira o título e o
conteúdo ao vivo. Se os dois aprovam, a regressão está em
`src/lib/auditor.js`: ache a regra C01 a C16 que deixou de disparar,
escreva o teste que reproduz e corrija na mesma passada.

Sintoma dois: a página não carrega ou o uptime abre issue. Confira o
último run de `.github/workflows/pages.yml` e o estado do Pages antes
de mexer em código; falha de publicação se resolve republicando, não
reescrevendo o analisador.

Sintoma três: relato de service worker estranho na origem da página.
A CSP declara `connect-src 'none'` e `worker-src 'self'`, e o único
registro legítimo é o `sw.js` do próprio repositório. Qualquer outro
registro é tratado como comprometimento da casca publicada: contenha
republicando a versão anterior conhecida e só então investigue a causa.

## Rollback da casca e da CLI

O rollback da página é republicar o commit anterior conhecido bom pelo
mesmo workflow de Pages, com RTO alvo de até 60 segundos registrado em
`docs/SLO.md` e drill exercitado em `docs/DRILL-ROLLBACK.md`, executado
por `scripts/drill-rollback.mjs`. Como não há banco nem estado de
usuário no servidor, republicar a casca anterior encerra a exposição;
o material colado por quem usa nunca sai do navegador.

A CLI não tem estado: rollback é voltar ao commit anterior do clone.
Correção de release publicada sai em versão nova pela tag SemVer do
workflow `.github/workflows/release.yml`, com SBOM SPDX e atestação de
proveniência, nunca reescrevendo a tag já publicada.

## Escalação e contatos

Escala para o mantenedor, Manoel Victor Duarte, quando houver veredito
errado publicado (página aprovando carga sem assinatura), service
worker desconhecido na origem, ou uptime falhando em duas verificações
seguidas. Falha isolada do verificador, sem veredito errado no ar,
espera a próxima rodada horária antes de virar chamado.

Relato de vulnerabilidade segue `SECURITY.md` e o canal publicado em
`public/.well-known/security.txt`, nunca issue pública com detalhe
explorável. O registro do incidente fechado vai para o `CHANGELOG.md`
com data, causa e o commit da correção, e a lição vira teste ou trava
quando couber, conforme `INCIDENT-RESPONSE.md`.
