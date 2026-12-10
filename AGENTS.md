# AGENTS.md

Sistema web de reserva de recursos compartilhados. Fundação sem regra de negócio: o domínio vem do BRIEF e da entrevista.

## Stack

Next.js 15 (App Router), React 19, TypeScript estrito, Tailwind 3 com tokens semânticos (`src/app/tokens.css`), PostgreSQL 16, Prisma 6, Vitest, Playwright, ESLint 9, Node 20+.

## Comandos

- `make help` lista tudo; `make status` mostra o próximo passo.
- `make verify` (lint, typecheck, comentários, unitários) a cada ciclo.
- `make verify-full` (verify + e2e) para fechar qualquer mudança.
- `make db-up`, `make db-migrate`, `make dev`.
- `make branch NAME=`, `make pr TITLE=`, `make pr-merge`, `make next-task`, `make task-start N=`, `make task-done N=`.

## Camadas (`src/`)

domain, application, infrastructure, app, main. Dependência para dentro, imposta pelo ESLint. Acesso a infraestrutura só via `main`.

## Regras

1. Skill só quando necessário: carregue a que a tarefa pede (clean-code sempre ao codar).
2. Fluxo: entrevista (agente principal) -> planner uma vez -> por fatia, implementer; ux-qa se houver UI.
3. Conflito e capacidade de reserva são garantidos no banco (ver ADRs), com teste de concorrência em PostgreSQL real.
4. Datas em UTC; conversão só na UI.
5. Nunca ler nem exibir `.env`; use `.env.example`.
6. ADRs em `docs/adr/` são restrições: não contradizer sem novo ADR.
7. Zero comentários no código e nos testes; o porquê vai para ADR.
8. TDD: teste escrito e visto falhando antes do código; fechar com `make verify-full` verde. Não alterar, pular nem remover teste para passar.
9. Git: branch própria, um PR por fatia para `master`, Conventional Commits, sem `--no-verify`, sem force push, sem merge com check vermelho.
10. Design (Impeccable) só `init`, `shape` e `critique`.
11. Economia de tokens: leia só o necessário, não releia arquivos, edite pontualmente, respostas curtas.
