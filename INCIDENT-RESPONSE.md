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

Referencia: Google SRE Workbook, gestao de incidente com papeis nomeados.
Cenario deste projeto: pagina da ferramenta adulterada, relatorio com material colado vazando ou dependencia de teste comprometida.

- **Comandante do incidente:** Manoel Victor Duarte, mantenedor. Decide
  conter, reverter ou despublicar, e declara o fim do incidente. Se ele
  estiver indisponivel, ninguem publica correcao em nome do projeto: o
  estado seguro e conter e aguardar, nunca improvisar publicacao.
- **Operacoes:** quem executa a contencao e a correcao, hoje o proprio
  mantenedor com apoio da Poti. Registra cada acao com horario e HEAD.
- **Comunicacao:** quem avisa quem reportou e, se houver dado de terceiro
  envolvido, prepara a comunicacao devida. Hoje o mantenedor, pelo canal
  do `SECURITY.md`, sem prometer prazo que nao possa cumprir.
- **Documento vivo do estado:** uma unica nota do incidente com sintoma,
  alcance, decisoes, horarios e HEAD afetado e corrigido, atualizada a
  cada mudanca de estado ate o encerramento. Sem documento vivo, o
  incidente nao esta sob comando.
