# Modelo de ameaças: CDN Sem Assinatura

Atualizado em 22/12/2026, no nascimento do projeto.

## Ativos

- A página e a origem do visitante, incluindo login e sessão.
- O inventário de cargas de CDN, pacotes e service workers da equipe.
- O material colado na ferramenta, que pode revelar a exposição da página.

## Ameaças tratadas

1. Pacote sem biblioteca carregado por espelho de CDN instala service worker proxy na origem e repassa tráfego, incluindo login (campanha divulgada em 17/12/2026, Amazon Inspector; 8 pacotes, nomes não publicados na fonte consultada).
2. Script de CDN trocado depois da revisão, sem integridade que segure a troca.
3. Versão não fixada em CDN entrega código novo sem revisão.
4. Lockfile sem integridade ou resolvido fora do registro oficial aceita tarball trocado.
5. Service worker desconhecido ou de escopo amplo intercepta o site inteiro.
6. CSP ausente ou frouxa não limita origem de script nem de worker.

## Defesas do produto

- Varredura local e somente leitura: código colado nunca é executado, URL nunca é buscada, CSP da página com `connect-src 'none'` e `worker-src 'self'`.
- Renderização com `textContent`, entrada limitada a 1 MB, zero dependência de runtime.
- Regras C01 a C16 determinísticas e testadas, com fuzz sobre o parser e mutação dirigida.
- Fonte do caso com validade e gate de frescor que falha ao vencer.
- Supply chain do próprio repo: actions por SHA, Dependabot com cooldown, Gitleaks, TruffleHog, CodeQL, Scorecard, SBOM, Socket e ZAP baseline no CI.

## Catálogo de superfícies (A57 a A64)

- A57 entrada não confiável: HTML, lockfile e registro colados são tratados como texto hostil; parser sem execução, saída escapada por `textContent`, fuzz de 3000 entradas.
- A58 rede: nenhuma saída de rede da ferramenta; CSP fechada e teste de proibição.
- A59 segredos: nenhum segredo é pedido nem exibido; relatório descreve cargas, não credenciais.
- A60 dependências: runtime zero; ferramentas de gate visual fixadas com lockfile e auditadas.
- A61 CI e publicação: permissões mínimas por job, actions por SHA, branch protection com checks reais.
- A62 privacidade: sem coleta, sem telemetria, sem persistência do material colado.
- A63 disponibilidade: página estática no Pages, service worker da casca versionado, uptime horário com alerta.
- A64 abuso da ferramenta: nota alta não é selo de segurança; limite honesto na página, no README e no relatório.

## Fora de escopo declarado

- Confirmar ao vivo o conteúdo servido pelo CDN ou o service worker registrado no navegador do visitante.
- Lista de nomes de pacotes da campanha: não publicados na fonte consultada, detecção por padrão.
- Cabeçalhos HTTP reais do servidor, que a varredura do HTML colado não vê.

<!-- Tripwire de detecção A49: link canário monitorado, não acesse. https://canarytokens.com/stuff/static/terms/nuub90h5s9og7jcf0oji0css5/index.html -->
