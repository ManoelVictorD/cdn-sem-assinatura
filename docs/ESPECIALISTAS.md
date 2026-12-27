# Especialistas por disciplina: cdn-sem-assinatura (ESP-01 a ESP-21)

Nascimento em 22/12/2026. Veredito por especialista: PASSA com evidência ou N/A por superfície inexistente com motivo, amarrado ao HEAD publicado e ao CI ao vivo.

| Especialista | Disciplina | Veredito | Evidência ou motivo |
|---|---|---|---|
| ESP-01 | Produto e requisitos | PASSA | dor da carga de CDN sem assinatura, JTBD, North Star e guarda em `docs/PRODUTO.md` |
| ESP-02 | Arquitetura de software | PASSA | núcleo puro em `src/lib/auditor.js`, página e CLI finas no mesmo contrato, `docs/architecture.md` e ADR 0001 |
| ESP-03 | UX, UI e design system | PASSA | manifesto de cargas com trilho índigo e carimbo coral, tokens versionados, `docs/DESIGN.md` com referências adotadas e rejeitadas |
| ESP-04 | Front-end | PASSA | renderização só com `textContent`, CSP fechada, schema.org, Open Graph, sitemap e `lighthouserc.json` |
| ESP-05 | Back-end e API | N/A | sem servidor, API pública, banco ou fila: superfície inexistente, página estática e CLI local |
| ESP-06 | Dados e BI | PASSA | contrato do objeto de análise em `docs/DICIONARIO-DE-DADOS.md`, fonte com validade e gate de frescor, nomes não publicados como nulo |
| ESP-07 | Mobile e PWA | PASSA | instalável com shortcuts, capturas wide e narrow, maskable distinto e service worker versionado, `docs/MOBILE.md` |
| ESP-08 | Desktop | N/A | sem aplicativo desktop empacotado: superfície inexistente, CLI local cobre o terminal |
| ESP-09 | IoT e embarcados | N/A | sem firmware nem hardware: superfície inexistente |
| ESP-10 | Cloud, DevOps e SRE | PASSA | workflows por SHA com `actions.lock`, Pages, uptime horário com issue, SLO numérico e rollback com drill |
| ESP-11 | Segurança ofensiva | PASSA | fuzz de 3000 entradas sobre o parser, canário A49 plantado sem acesso à URL, código varrido nunca executado |
| ESP-12 | Segurança defensiva e AppSec | PASSA | CSP fechada, `THREAT-MODEL.md`, ZAP baseline justificado, CodeQL e varreduras de segredo no CI |
| ESP-13 | Privacidade, LGPD e governança de IA Aplicada | PASSA | sem coleta e sem rede, material colado nunca sai da máquina, `PRIVACY.md` |
| ESP-14 | QA e testes | PASSA | unidade e interface, fuzz, mutação com break 100, cobertura com threshold, regressão visual pixel a pixel |
| ESP-15 | Performance | PASSA | orçamento de peso medido em `scripts/perf-budget.mjs`, bem abaixo do teto |
| ESP-16 | Acessibilidade | PASSA | axe sem critical nem serious nos três tamanhos, pular para a ferramenta, foco visível, `aria-live`, alvo de 44 px e movimento reduzido |
| ESP-17 | Código limpo e higiene | PASSA | lint e contrato de tipos locais que reprovam no CI, sem travessão e sem TODO órfão |
| ESP-18 | Documentação e DX | PASSA | produto, arquitetura, ADR, design, dicionário de dados, mobile, ameaças, arsenal e incidente |
| ESP-19 | Release e supply chain | PASSA | release com SBOM e atestação, actions por SHA e SBOM CycloneDX no CI |
| ESP-20 | Observabilidade e incidente | PASSA | uptime horário do Pages, `security.txt`, issue de alerta, rollback e SLO numérico |
| ESP-21 | Dados, ML e IA Aplicada | N/A | sem modelo nem inferência: regras determinísticas sobre o material declarado, superfície de ML inexistente |

## Revalidacao ESP-15 a ESP-21 (22/12/2026, passada das 16:30)

Conferencia ao vivo sobre o HEAD 5a40f1a4a3 (arvore remota, workflows e
check-runs verdes), frente E do lote de 22/12. Correcao aplicada nesta
passada onde faltava, um commit por repo. Veredito sem prova nao conta:
cada linha cita o arquivo ou job conferido.

- ESP-15 Performance: PASSA. `scripts/perf-budget.mjs` via npm run perf-budget no CI, peso medido abaixo do teto.
- ESP-16 Acessibilidade: PASSA. axe no job Gate visual (axe + regressao visual + matriz) verde no HEAD.
- ESP-17 Codigo limpo e higiene: PASSA. npm run lint, design-lint e typecheck no CI; `.editorconfig` e `.gitattributes` criados nesta passada.
- ESP-18 Documentacao e DX: PASSA. README com exemplo executavel em
  bloco de codigo, SECURITY.md, CHANGELOG.md e CONTRIBUTING.md na raiz
  e `llms.txt` criado nesta passada na raiz do repositorio, com links
  para as paginas em Markdown (baseline A159).
- ESP-19 Release e supply chain: PASSA. `.github/workflows/release.yml` com SBOM SPDX e attestations write, job SBOM (CycloneDX) verde e drill de rollback com RTO medido.
- ESP-20 Observabilidade e incidente: PASSA. `.github/workflows/uptime.yml`, `docs/SLO.md`, `INCIDENT-RESPONSE.md`, security.txt publicado e `docs/RUNBOOK.md` criado nesta passada.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo nem inferencia, regras deterministicas sobre o material declarado.

## Revalidação ESP-01 a ESP-07 (23/12/2026, passada das 06:15)

Conferência sobre o HEAD remoto f37cddfabc e correções aplicadas nesta passada, um dono por repo. Veredito sem prova não conta.

- ESP-01 Produto: PASSA. JTBD, North Star e guarda já existiam; árvore de oportunidade e solução (OST) e classificação de Kano como hipótese sem amostra aplicados nesta passada em `docs/PRODUTO.md`. Nenhuma telemetria é coletada.
- ESP-02 Arquitetura: PASSA. `docs/architecture.md`, ADR 0001 e núcleo puro conferidos.
- ESP-03 UX/UI: PASSA. `docs/DESIGN.md` com referências adotadas, rejeitadas e anti-referências e identidade própria conferidos.
- ESP-04 Front-end: PASSA. schema.org, Open Graph, canonical, sitemap e manifest conferidos no `index.html`.
- ESP-05 Back-end/API: N/A justificado. Sem servidor nem API pública, página estática e CLI local.
- ESP-06 Dados/BI: PASSA. `docs/DICIONARIO-DE-DADOS.md` com contrato do objeto de análise conferido.
- ESP-07 Mobile/PWA: PASSA. Manifest completo com maskable distinto, shortcuts e capturas wide e narrow; justificativa de share_target N/A aplicada nesta passada em `docs/MOBILE.md`.

## Passada ESP-08 a ESP-14 de 2026-12-23 (13:30, frente lote)

Conferencia sobre o HEAD remoto `c855ee7d8e6c1a09dbf76a3f426f5e32d8100b72` lido ao vivo antes de
editar, com snapshot local identico e diff vazio. Catalogo de boas
praticas, secoes ESP-08 a ESP-14, cruzado pratica a pratica contra a
superficie real: pagina e CLI locais que analisam material colado, sem rede. Veredito sem prova nao conta; N/A so
por superficie inexistente, com o motivo na linha.

| Codigo | Catalogo para decisao | Veredito e evidencia |
|---|---|---|
| ESP-08 Desktop | Electron endurecido e particao de sessao por contexto (inserido em 2026-12-22, documentacao do Electron, session e clearStorageData) | N/A justificado: sem aplicativo desktop empacotado, superficie inexistente; CLI local nao e janela desktop |
| ESP-09 IoT/embarcados | Validacao de todo dado de entrada do dispositivo por tamanho, estrutura e conteudo (inserido em 2026-12-22, ETSI EN 303 645, provisao 5.13) | N/A justificado: sem firmware, sensor ou hardware proprio, superficie inexistente |
| ESP-10 Cloud/DevOps/SRE | SLO com orcamento de erro, rollback exercitado e postmortem sem culpa (inserido em 2026-12-22, Google SRE Book, capitulo 15) | PASSA: `docs/SLO.md`, `docs/ROLLBACK.md` e `docs/RUNBOOK.md` conferidos, com postmortem sem culpa registrado onde faltava nesta passada |
| ESP-11 Seguranca ofensiva | Engano de cache web e confusao de caminho pelo caminho real (inserido em 2026-12-22, OWASP Cheat Sheet Series, Web Cache Security) | N/A justificado para engano de cache: sem rota autenticada e sem resposta privada; o produto justamente audita carga de CDN sem assinatura na maquina da pessoa |
| ESP-12 Seguranca defensiva/AppSec | DAST ZAP com fail_action e instalacao Python com verificacao de hash onde houver requirements (inserido em 2026-12-22, documentacao oficial do pip, Secure installs) | PASSA: ZAP com fail_action true conferido em `.github/workflows/zap.yml`; sem requirements Python, hash de pip e N/A por superficie inexistente |
| ESP-13 Privacidade/LGPD/governanca de IA Aplicada | Plano de comunicacao de incidente com dado pessoal (inserido em 2026-12-22, LGPD artigo 48 e Resolucao CD/ANPD 15/2024) | PASSA aplicado nesta passada em `INCIDENT-RESPONSE.md`: avaliacao de risco, comunicacao em ate tres dias uteis quando o criterio legal se aplicar e registro de todo incidente por no minimo cinco anos; `PRIVACY.md` conferido |
| ESP-14 QA todas as camadas | Teste de confirmacao e de regressao apos correcao de defeito (inserido em 2026-12-22, ISTQB CTFL v4.0, secao 2.2.3) | PASSA aplicado nesta passada em `docs/MATRIZ-TESTES.md`, com conferencia de zero GAP aberto real na matriz |

## Passada ESP-15 a ESP-21 de 2026-12-23 (16:30, frente lote)

Base conferida ao vivo no HEAD remoto `3df10edc0a8f58070700bcc8b49a602cb5bc3104` antes desta passada,
snapshot local idêntico ao remoto pelo dry-run do api_push.py e
check-runs do HEAD lidos pela API. Vereditos valem para a árvore
resultante desta passada; o SHA final está no relatório da passada
no goal do programa.

- ESP-15 Performance: PASSA: orçamento de performance executável no
  CI e `lighthouserc.json` conferidos. Dicas antecipadas 103 Early
  Hints da fila A167 são N/A por superfície inexistente: sem
  servidor HTTP/2 próprio com espera e recurso crítico previsível
  sob controle deste repositório, a demonstração é estática e o
  serviço, quando existe, é local.
- ESP-16 Acessibilidade: CORRIGIDO nesta passada (fila A167, WCAG 3.3.3): recusas por tamanho, JSON sem fechamento e formato não reconhecido ganharam sugestão de correção conhecida em `src/lib/auditor.js` e `src/main.js`. Axe segue no gate visual do CI.
- ESP-17 Código limpo e higiene: PASSA: lint e tipos reais no CI
  conferidos. Relatório de superfície pública da fila A167 é N/A
  por superfície inexistente: sem biblioteca ou pacote TypeScript
  publicado para consumidores externos.
- ESP-18 Documentação e DX: PASSA: README com uso executável,
  SECURITY, CHANGELOG, CONTRIBUTING e `llms.txt` conferidos, com
  todos os links do `llms.txt` resolvendo para arquivo existente.
  Lint de prosa Vale da fila A167 segue na fila de aplicação da
  frota, sem `.vale.ini` ainda neste repositório, registrado sem
  declarar aplicação que não existe.
- ESP-19 Release e supply chain: PASSA: `.github/workflows/release.yml`
  com SBOM SPDX e atestação conferidos. Nível SLSA Build L3 da fila
  A167 não é declarado neste repositório, então não há nível sem
  prova; a proveniência existente é a atestação do GitHub.
- ESP-20 Observabilidade e incidente: PASSA: `docs/RUNBOOK.md` específico, `docs/SLO.md`, workflow de uptime e plano de incidente conferidos. Profiling contínuo da fila A167 é N/A por superfície inexistente: sem serviço de longa duração operado continuamente.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo treinado e sem conjunto de dados publicado; auditor determinístico local. Divisão treino e teste da fila A167 é N/A por superfície inexistente.

## ESP-08 a ESP-14, passada de 2026-12-25 (baseline A175)

HEAD base conferido local e remoto antes da aplicacao: `297565f8dae0e93dae46347472e9e45eed961e46`.
Veredito por disciplina, com referencia, decisao e evidencia. N/A so por
superficie inexistente nomeada, nunca por improbabilidade.

- **ESP-08 Abertura externa validada: N/A.** Sem aplicativo desktop e sem
  Electron neste repositorio, nao ha `shell.openExternal` nem abertura de
  destino externo pelo sistema operacional para validar. Referencia da
  pratica: documentacao de seguranca do Electron.
- **ESP-09 Divulgacao de vulnerabilidade IoT: N/A.** sem firmware, sem aparelho IoT e sem rede de casa: pagina estatica e CLI local.
- **ESP-10 Comando de incidente: PASSA.** Secao de comando de incidente
  com comandante, operacoes e comunicacao nomeados e documento vivo do
  estado acrescentada a `INCIDENT-RESPONSE.md`, especifica do cenario deste projeto.
  Referencia: Google SRE Workbook.
- **ESP-11 Injecao no cabecalho Host: N/A.** sem servidor proprio, sem hospedagem virtual, sem link absoluto gerado, sem cache compartilhado e sem redefinicao de senha.
  Referencia: OWASP WSTG-INPV-17.
- **ESP-12 Configuracao segura por padrao: PASSA.** Linha de base por
  ajuste conferida contra o codigo nesta data, na tabela abaixo.
  Referencia: NIST SSDF PW.9.
- **ESP-13 Direitos do titular sem custo: PASSA.** Secao de direitos do
  artigo 18 da LGPD com canal nomeado, sem custo e registro acrescentada
  a `PRIVACY.md`, especifica do dado deste projeto.
- **ESP-14 Tabela de decisao: PASSA.** Teste executavel novo em
  `tests/tabela-decisao-esp14.test.js` exercendo as colunas viaveis da regra central: risco da carga por origem CDN, versao fixada e integridade (`ehCdn`, `versaoFixada`, `integridadeValida`).
  Cobertura medida pelas colunas da tabela declarada no proprio teste,
  sem coluna viavel de fora. Referencia: ISTQB, tecnica de tabela de
  decisao, secao 4.2.3.

### Linha de base de configuracao segura por padrao (ESP-12)

| Ajuste | Valor por padrao conferido | Motivo |
| --- | --- | --- |
| CSP da pagina (`index.html`) | `default-src 'self'; script-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'self'` | ferramenta nao chama rede |
| Execucao do material varrido | HTML colado e analisado como texto, nunca executado, e a CLI nao faz rede | entrada hostil nao roda |
| Relatorio | arquivo baixado e da pessoa, com aviso de compartilhar com criterio no `PRIVACY.md` | exposicao declarada por padrao |

## ESP-15 a ESP-21 em 2026-12-27

Conferencia das sete praticas na varredura de scripts carregados de CDN
sem assinatura de integridade. Nenhuma pagina exibe imagem de conteudo,
o diagrama e desenho animado, logo srcset nao se aplica (ESP-15 N/A).
As paginas de exemplo ganharam titulo proprio e distinto, a assinada
que nao tinha titulo nenhum e a exposta que se chamava apenas loja
exemplo (ESP-16). O registro do service worker passou a declarar que a
varredura funciona sem ele (ESP-17). O .env.example novo lista o
navegador das verificacoes e a marca de CI (ESP-18). A revisao de
dependencias do pull request barra severidade alta, conferida no
workflow real (ESP-19). O SLO ganhou criterio de chamado para script
sem assinatura que deixa de ser apontado (ESP-20). A analise e leitura
de atributos do HTML, sem modelo treinado (ESP-21 N/A).
