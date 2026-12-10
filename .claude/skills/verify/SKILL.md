---
name: verify
description: Use para validar uma mudança antes de commitar, abrir PR ou declarar algo pronto.
---

# Verificação

Ordem: `npm run lint`, `npm run typecheck`, `npm run check:comments`, `npm run test`, `npm run test:e2e`.

- Ciclo curto: `make verify`. Fechamento de qualquer mudança: `make verify-full`.
- Repositório e concorrência testam contra PostgreSQL real (`make db-up`, `make db-migrate`), nunca mock.
- e2e sobe o app sozinho e salva screenshots desktop (1280x800) e mobile (390x844) em `artifacts/screens`.
- Falhou? Corrija o código, não o teste. Alterar, pular ou remover teste só com requisito mudado registrado em ADR.
- Não diga que funciona sem ter rodado.
