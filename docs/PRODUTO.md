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

## Árvore de oportunidade e solução (OST)

Resultado desejado: nenhuma carga externa entra em página com login sem integridade conferida. Oportunidades: carga de CDN sem hash, service worker desconhecido registrado e manifesto trocado sem assinatura. Soluções entregues: varredura local das cargas com regras C01 a C16, manifesto das cargas e roteiro marcável de remoção, bloqueio e rotação. Experimento de validação: rodar a varredura em página própria e conferir se o roteiro aponta a carga certa antes de qualquer remoção.

## Classificação de Kano (hipótese, sem amostra)

Hipótese sem amostra coletada, a validar com quem usa: básico, não executar código colado nem buscar URL; desempenho, nota e classificação claras por carga; encantamento, roteiro pronto para colar no chamado. Nenhuma telemetria é coletada, então a classificação não é medição.

### Tabela de Kano nas cinco classes

O parágrafo acima resume três itens; a tabela abaixo completa a
classificação nas cinco classes da baseline A158. A segunda classe
é chamada aqui de Unidimensional, sinônimo de Desempenho, nome usado
na A158 e no grupo A desta passada. Origem declarada: hipótese a
partir das funcionalidades reais documentadas no README e neste
arquivo, sem amostra de usuários, sem telemetria e sem nenhum
coeficiente de satisfação ou de insatisfação inventado. Regra de
lançamento: funcionalidade Obrigatória incompleta reprova o
lançamento. Item Indiferente ou Reversa não entra no produto sem
justificativa registrada.

| Funcionalidade | Classe | Justificativa |
|---|---|---|
| Varredura local sem executar código colado e sem buscar URL, com CSP fechada | Obrigatória | É a promessa de segurança da ferramenta; se o material suspeito rodasse ou fosse buscado, a varredura viraria vetor do ataque que ela caça. |
| Regras C01 a C16 para carga externa sem integridade, CDN sem versão fixada e service worker desconhecido ou com sinal de proxy | Obrigatória | Sem detectar a carga pelo HTML e o service worker que ela instala, o produto não responde à dor da campanha de 17/12/2026. |
| Limite honesto com fonte datada e nomes não publicados declarados, sem lista inventada de pacotes da campanha | Obrigatória | Inventar nome de pacote ou prometer ausência de falha destruiria a confiança de quem decide remover e rotacionar. |
| Nota de 0 a 100 e classificação claras por carga | Unidimensional | Quanto mais legível a nota por carga, mais rápido a pessoa prioriza o que bloquear primeiro; nota confusa atrasa na mesma proporção. |
| CLI para terminal e CI com códigos de saída 0, 1, 2 e 3 e nota mínima configurável | Unidimensional | Quem automatiza ganha na medida da precisão do código de saída; código ambíguo obriga leitura manual de cada execução. |
| Roteiro marcável de remoção, bloqueio e rotação, pronto para colar no chamado | Atrativa | Não era esperado de um varredor de cargas e transforma achado em tarefa acompanhável até o fim. |
| Exemplos sintéticos prontos de página exposta e de página assinada | Atrativa | Permite ver o contraste entre carga exposta e carga íntegra sem montar material de teste nem tocar página real. |
| Leitura de yarn.lock e de lockfile pnpm em texto, além de package-lock.json | Indiferente | Para quem só usa npm, os outros formatos não mudam nada; eles só importam para o segmento que usa outro gerenciador. |
| Instalação como aplicativo com atalhos na tela inicial | Indiferente | A varredura é ocasional e colada na hora do incidente; ícone fixo não altera o resultado para a maioria. |
| Buscar a URL da carga ao vivo para conferir o conteúdo atual do CDN | Reversa | Quebra a promessa local, expõe a rede de quem varre e pode baixar justamente a carga maliciosa; por isso é não objetivo registrado. |
