# Produto: CDN Sem Assinatura

## Dor

Desenvolvedor e equipe que carregam script de CDN ou instalam pacote npm em página com login confiam no nome do pacote e no espelho de CDN. A campanha divulgada em 17/12/2026 (Amazon Inspector) mostrou o custo: 8 pacotes sem código de biblioteca, via espelhos de CDN, instalaram service worker proxy na origem do visitante e repassaram até login, com manifesto trocado sem assinatura nem hash. A revisão do lockfile, sozinha, não enxerga a carga que entra pelo HTML.

## Quem usa e trabalho a fazer

Pessoa desenvolvedora ou de Cybersecurity que precisa, em minutos e sem enviar a página a serviço nenhum, responder: que carga externa entra aqui, com que integridade, que service worker está registrado e o que remover, bloquear e rotacionar primeiro.

## North Star e guarda

North Star: varreduras concluídas com roteiro baixado ou copiado. Métrica de guarda: nenhum código colado executado e nenhuma URL buscada, provado por teste e pela CSP fechada.

## MVP entregue

Varredura local de HTML, lockfiles, `package.json` e registros de service worker; regras C01 a C16; nota e classificação; manifesto das cargas; roteiro marcável; relatório em Markdown; CLI para CI. Diferente de auditor de pacote no lockfile: este caça a carga que vem pelo CDN e o service worker que ela instala.

## Não objetivos

Buscar URL ao vivo, executar código varrido, manter lista inventada de nomes da campanha, substituir revisão de código do service worker legítimo.
