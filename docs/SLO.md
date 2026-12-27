# SLO: CDN Sem Assinatura

- Disponibilidade do Pages: 99,5 por cento das verificações horárias do mês, orçamento de erro de no máximo 3 verificações, alerta por issue no workflow de uptime.
- Peso no celular: total gzip abaixo de 102400 bytes, medido no gate de performance a cada CI.
- Rollback: RTO de até 60 segundos para republicar a casca anterior, com drill exercitado e registrado em `docs/DRILL-ROLLBACK.md`.
- Frescor da fonte do caso: validade de 30 dias a partir da verificação, gate falha ao vencer.

## Quando chamar uma pessoa (2026-12-27)

A issue horaria vira chamado humano quando a varredura de scripts de CDN
esta fora do ar ou deixa de apontar script sem assinatura de integridade,
ha acao imediata (republicar a casca anterior ou corrigir o analisador) e
quem usa a ferramenta pode aprovar uma pagina exposta achando que esta
protegida. Falha isolada do verificador, sem veredito errado publicado,
espera a proxima rodada.
