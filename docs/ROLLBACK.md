# Rollback: CDN Sem Assinatura

Página estática sem estado: rollback é republicar a árvore anterior conhecida boa no Pages e conferir HTTP 200 e título. O service worker da casca é versionado por nome de cache; troca de versão limpa caches antigos na ativação. Drill com falha injetada e RTO medido em `docs/DRILL-ROLLBACK.md`, script em `scripts/drill-rollback.mjs` rodando no CI.
