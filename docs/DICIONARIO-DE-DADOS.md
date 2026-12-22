# Dicionário de dados: CDN Sem Assinatura

## Objeto de análise

- `erro`: texto; vazio quando a varredura conclui, motivo quando a entrada é recusada.
- `formato`: HTML, lockfile JSON, lockfile texto, package.json, registro de service workers ou sem dados.
- `itens`: lista de cargas inventariadas com `tipo`, `nome`, `origem`, `integrity` e, conforme o tipo, `versao`, `faixa`, `resolvido`, `crossorigin` ou `opcoes`.
- `achados`: lista com `codigo` C01 a C16, `severidade` critico, alto, medio ou baixo, `alvo`, `titulo`, `detalhe` e `correcao`.
- `nota`: número de 0 a 100 ou nulo com erro textual.
- `classificacao`: carga crítica sem assinatura, exposição relevante, ajustes necessários ou cargas assinadas.
- `roteiro`: passos ordenados de remoção, bloqueio e rotação.
- `resumo`: contagens de cargas externas, pacotes e service workers, e hosts externos ordenados.

## Fonte do caso

`FONTE_CASO` no núcleo: fonte Amazon Inspector, publicado em 17/12/2026, 8 pacotes na campanha, `nomesPublicados` nulo porque a fonte consultada não publica os nomes, mecanismo descrito, verificação em 22/12/2026 e validade de 30 dias com gate de frescor.
