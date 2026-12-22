# ADR 0001: varredura local, sem rede e sem execução

Data: 22/12/2026. Estado: aceita no nascimento.

## Contexto

A ferramenta recebe HTML, lockfile e código de service worker de uma página possivelmente comprometida. Executar ou buscar qualquer parte desse material reproduziria o ataque dentro da ferramenta.

## Decisão

Tudo é lido como texto no navegador ou no terminal da pessoa. CSP com `connect-src 'none'` e `worker-src 'self'`, zero dependência de runtime, parser por expressões regulares e `JSON.parse`, renderização com `textContent` e teste de proibição de rede e execução dinâmica.

## Consequências

A varredura não confirma ao vivo o que o CDN serve nem o service worker registrado no navegador do visitante; esse limite é declarado na página, no README e no relatório. Em troca, nenhum dado sai da máquina e nenhum código hostil roda.
