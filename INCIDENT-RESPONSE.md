# Resposta a incidente

Escopo: pagina estatica no GitHub Pages, CLI Node, relatorio gerado e
workflows do GitHub Actions. A ferramenta nao guarda dado de ninguem e
nao faz rede, entao incidente aqui e integridade do que foi publicado,
segredo commitado por engano ou dependencia das ferramentas de teste
comprometida.

1. Confirmar o alcance: Pages, repositorio, workflows ou
   `tools-visual/`. Registrar data, hora e o HEAD afetado.
2. Conter: reverter o commit pelo historico da API, desativar o
   workflow afetado e, se houver segredo exposto, rotacionar o segredo
   antes de qualquer outra coisa. Segredo que apareceu em commit
   publico e tratado como vazado, mesmo depois da remocao.
3. Se a pagina publicada estiver errada ou adulterada, republicar a
   partir do ultimo HEAD verde conhecido e conferir o titulo e o
   `security.txt` ao vivo.
4. Corrigir na mesma passada, com teste que reproduz o problema antes
   da correcao.
5. Re-verificar CI no HEAD novo, Pages ao vivo, alertas de Dependabot,
   secret scanning e code scanning abertos.
6. Registrar o ocorrido no CHANGELOG e neste arquivo, com causa e
   prevencao adotada. Nenhum incidente se encerra so com alerta.

Canal de reporte: ver [SECURITY.md](SECURITY.md).

## Comunicacao de incidente com dado pessoal (ESP-13, 2026-12-23)

Criterio do catalogo inserido em 2026-12-22. Fonte: LGPD, Lei
13.709/2018, artigo 48, e Resolucao CD/ANPD 15/2024.

1. Ao conhecer incidente de seguranca, avaliar na mesma passada se ha
   dado pessoal envolvido e risco ou dano relevante aos titulares.
   Neste produto: nenhum dado pessoal enviado; o material colado fica na memoria da pagina ou do processo.
2. Se o criterio legal se aplicar, comunicar a ANPD e os titulares em
   ate tres dias uteis do conhecimento, com a natureza dos dados, os
   titulares afetados, as medidas adotadas e o canal de contato;
   complemento fundamentado entra depois, sem esperar o fechamento.
3. Registrar todo incidente, comunicado ou nao, com data, avaliacao,
   decisao e prova, e guardar o registro por no minimo cinco anos.
4. Sem dado pessoal envolvido, o registro declara isso com a prova da
   avaliacao, em vez de silenciar o incidente.

## Comando de incidente (ESP-10, 2026-12-25)

Esta ferramenta varre localmente HTML, lockfiles, `package.json` e
registros de service worker, apontando script sem integridade e service
worker desconhecido, sem executar código varrido e sem buscar URL
alguma. O incidente, portanto, é a própria ferramenta trair essa
promessa: fazer rede, executar carga, vazar no relatório o material que
a pessoa colou ou deixar passar o padrão de service worker proxy que ela
existe para encontrar. Papéis nomeados na linha do Google SRE Workbook.

Abre-se o incidente se uma varredura conhecida das regras C01 a C16
mudar de veredito sem mudança de regra, se qualquer requisição de rede
for observada durante a análise, se o relatório reproduzir segredo ou
trecho sensível do material colado além do necessário para identificar a
carga, ou se chegar relato pelo Private Vulnerability Reporting do
GitHub. Relato não deve trazer segredo real nem detalhe explorável em
issue pública, e a confirmação de recebimento é em até sete dias.

Comandante do incidente: Manoel Victor Duarte, que decide retirar uma
versão de circulação, reverter a página da ferramenta ou declarar o fim.
Operações: o mantenedor com apoio da Pôti, reproduzindo o caso só com
material sintético, corrigindo a regra ou a montagem do relatório e
rodando a suíte local antes de republicar página e CLI. Comunicação: o
mantenedor, avisando quem relatou, com crédito se a pessoa quiser, e
orientando quem colou material sensível a apagar relatórios gerados na
janela afetada e a trocar qualquer credencial que tenha aparecido neles,
porque relatório guardado continua sendo cópia do segredo.

Contenção é parar de distribuir a versão defeituosa e republicar do
commit íntegro; reversão prova-se com o caso sintético voltando ao
veredito certo, rede silenciosa durante a varredura e relatório sem o
trecho sensível. A página publicada é lida ao vivo como visitante antes
de o caso ser dado como resolvido.

Documento vivo do estado: nota única com regra envolvida, tipo de
material varrido sem reproduzir o conteúdo sensível, horários, HEAD
afetado e corrigido, decisão do comandante, orientação dada sobre
relatórios e credenciais e as provas de volta, atualizada até o fim.
