# Reservas: repositório base para agentes de IA

Fundação de um sistema web de gerenciamento e reserva de recursos compartilhados, feita para ser implementada por agentes de IA (Claude Code) em uma sessão gravada de 3 a 4 horas. Não há regra de negócio nem skill de domínio: o domínio vem do `docs/BRIEF.md` e da entrevista.

## Sumário

1. [Pré-requisitos](#pré-requisitos)
2. [Ordem de execução](#ordem-de-execução)
3. [Comandos](#comandos)
4. [Estrutura](#estrutura)
5. [Arquitetura e padrões](#arquitetura-e-padrões)
6. [Qualidade e hooks](#qualidade-e-hooks)
7. [Git, PRs e proteção da master](#git-prs-e-proteção-da-master)
8. [CI/CD e o que não foi validado](#cicd-e-o-que-não-foi-validado)
9. [Kit do agente e ADRs](#kit-do-agente-e-adrs)
10. [Guia de gravação](#guia-de-gravação)
11. [Tabela de tokens](#tabela-de-tokens)
12. [Usuários de teste](#usuários-de-teste)
13. [Problemas comuns](#problemas-comuns)

## Pré-requisitos

- Node 20+ e npm
- Git (2.28+, por causa de `git init -b`)
- Docker ativo (com `docker compose`)
- GitHub CLI (`gh`) autenticado: `gh auth login`
- make
- Windows: os `.sh` exigem Git Bash ou WSL; rode tudo dentro dele.

## Ordem de execução

1. Edite `docs/BRIEF.md` (título e escopo).
2. `make bootstrap` (execução única por clone: `.env`, git, banco, dependências, Chromium, hooks, migrations, verify:full).
3. `make design-install` (Impeccable, antes de criar o repo).
4. `make setup-github NAME=meu-repo` (opcional: `DESCRIPTION="..."`, `PRIVATE=1`).
5. Abra o Claude Code na raiz e rode o conteúdo de `PROMPT.md`.
6. Responda a entrevista (uma rodada, até 4 perguntas); ADRs são gravados e commitados.
7. O agente roda `/impeccable init` (gera `PRODUCT.md` e `DESIGN.md`).
8. O `planner` gera `docs/SPEC.md` e as tarefas em `docs/tasks`.
9. Fatias: uma branch, um PR por fatia (`implementer`; `ux-qa` duas vezes).
10. Preencha a [tabela de tokens](#tabela-de-tokens).

`make status` mostra as 16 etapas, o próximo passo e o comando. `make status-full` também roda `verify:full` e consulta a proteção da master na API. Marcadores: `[ok]` feito, `[ ]` pendente, `[?]` não verificável automaticamente, `[opc]` opcional. `bash scripts/status.sh --strict` sai com erro se houver `[ ]`.

## Comandos

| Comando | O que faz |
| --- | --- |
| `make help` | lista os alvos |
| `make status` / `status-full` | etapas e próximo passo |
| `make bootstrap` | prepara o clone (uma vez) |
| `make setup-github NAME=x` | cria o repo, 3 commits, push e proteção (uma vez) |
| `make design-install` | instala a skill Impeccable |
| `make skills-list` | lista as skills do projeto |
| `make install` / `hooks` | `npm ci` / instala hooks |
| `make db-up` / `db-down` | sobe/derruba PostgreSQL 16 |
| `make db-migrate` / `db-seed` | migrations / seed |
| `make dev` / `build` | desenvolvimento / produção |
| `make lint` `typecheck` `check-comments` `test` `e2e` | cada verificação |
| `make verify` / `verify-full` | sem e2e / com e2e |
| `make format` | Prettier |
| `make sync` | volta à master e atualiza |
| `make branch NAME=` | cria branch a partir da master |
| `make commit-check MSG=` | valida mensagem de commit |
| `make pr TITLE=` | valida título, recusa master, roda verify:full, push, abre PR |
| `make pr-checks` / `pr-merge` | acompanha CI / espera CI, squash, apaga branch |
| `make tasks` `next-task` `task-start N=` `task-done N=` | tarefas de `docs/tasks` |
| `make clean` | remove `.next`, `artifacts`, `coverage` |

Alvos com argumento obrigatório recusam sem ele (código de saída 2).

## Estrutura

```
src/domain          entidades, VOs, erros, ports
src/application     um caso de uso por classe (execute)
src/infrastructure  implementações dos ports
src/app             rotas, actions, UI (App Router)
src/main            composition root
tests/unit          Vitest com fakes em memória
tests/e2e           Playwright (fumaça e screenshots)
tests/scripts       testes dos scripts shell (bash tests/scripts/run.sh)
prisma              schema (sem models), migrations, seed
scripts             bootstrap, setup-github, status, tasks, git-flow, hooks
docs                BRIEF, RUNBOOK, SPEC, tasks, adr, adr-exemplos
.claude             skills e subagentes
```

## Arquitetura e padrões

Exemplo mínimo: `GET /api/health` -> `CheckHealth` -> interface `Clock` -> `SystemClock`, ligados em `src/main/composition-root.ts`, com teste unitário (relógio falso), e2e de fumaça e spec de screenshots.

Dependência para dentro, imposta por `no-restricted-imports`: domain não importa nada externo; application só domain; infrastructure não importa app/main; app não importa infrastructure nem `@prisma/*` (acessa via main). Testes ficam fora das restrições.

Padrões: SOLID, early return, sem número mágico, erros de domínio específicos, imutabilidade, sem código morto, datas em UTC. Tailwind com cores semânticas via CSS vars (`src/app/tokens.css`). Prisma só com generator e datasource; exclusion constraint e índice parcial entram como migration SQL quando o domínio existir.

## Qualidade e hooks

- ESLint 9 flat: `no-explicit-any`, `no-console`, `no-warning-comments`, `no-else-return`, máximo de 3 parâmetros, aviso acima de 20 linhas por função (desligado nos testes), `noInlineConfig` (barra `eslint-disable`).
- `scripts/check-no-comments.sh` varre `src` e `tests` com grep. Pode dar falso positivo (ex.: `//` dentro de uma string que não seja URL); ajuste o código, não o script.
- `make verify` = lint, typecheck, comentários, unitários. `make verify-full` = verify + e2e.
- TDD: teste escrito e visto falhando antes do código; não alterar, pular nem remover teste para passar, salvo requisito mudado registrado em ADR.
- Hooks (`scripts/install-hooks.sh` copia para `.git/hooks`): `pre-commit` bloqueia a master e roda `verify` (sem e2e); `commit-msg` valida Conventional Commits com `scripts/validate-commit-msg.sh`, o mesmo script do CI.

## Git, PRs e proteção da master

- Branch principal: `master`. Trabalho em branch própria, um PR por fatia, squash merge.
- Proibido: commit direto, `--no-verify` (exceto os 3 commits de setup), force push, merge com check vermelho.
- `make setup-github` configura só squash merge (título e corpo do PR, auto-merge, apagar branch) e protege a master: checks `verify` e `commit-conventions` obrigatórios e atualizados, vale para admin, PR obrigatório com 0 aprovações, histórico linear, conversas resolvidas, sem force push nem deleção.
- Repositório privado exige plano pago do GitHub para proteção de branch. O padrão é público; use `PRIVATE=1` por sua conta.

## CI/CD e o que não foi validado

- `ci.yml` (push e PR em master, permissão de leitura, cancela execuções antigas): job `verify` (PostgreSQL 16, Node 20 com cache, `npm ci`, Chromium, migrations, `verify:full`) e job `commit-conventions` (só PR: título e cada commit).
- `cd.yml` (push na master): build Docker e push no `ghcr.io` com tags `sha` e `latest`. Não faz deploy.
- **Não validados**: o `Dockerfile`, o `cd.yml`, o `ci.yml` em execução real, o `setup-github.sh` contra o GitHub real e o `bootstrap.sh` completo. O primeiro CI pode falhar e exigir ajustes. Versões das actions foram escritas de memória.

## Kit do agente e ADRs

- `AGENTS.md` (curto; `CLAUDE.md` apenas o importa) e skills em `.claude/skills`: `decision-interview` (+ `references/menu.md`), `adr`, `clean-code`, `verify`, `git-flow`, `ui-ux`.
- Subagentes em `.claude/agents`: `planner` (opus, uma vez), `implementer` (sonnet, uma tarefa por vez), `ux-qa` (haiku, duas vezes).
- Impeccable (terceiros): instale só do repositório oficial `pbakaus/impeccable` (há forks parecidos) com `make design-install` e **revise o que foi instalado** antes de confiar. O instalador deve criar `.claude/skills/impeccable`. Use apenas `init`, `shape` e `critique`.
- `docs/adr/` começa vazia (só o índice) e é preenchida na entrevista. `docs/adr-exemplos/` traz 13 ADRs de referência do próprio kit.

## Guia de gravação

1. Faça um teste de 1 minuto: grave, confira áudio e legibilidade.
2. Grave a tela inteira, com fonte grande no terminal.
3. Feche gerenciadores de senha, e-mail e mensagens; sem credenciais ou tokens visíveis.
4. Nunca abra `.env` (use `.env.example`) e nunca rode `cat .env` ou `env`.
5. Termine com `make status`.

## Tabela de tokens

Total da sessão via `npx ccusage session`; split por etapa estimado pela duração real de cada etapa (não há breakdown nativo por etapa na ferramenta).

| Etapa | Tokens entrada | Tokens saída | Custo (US$) | Tempo |
| --- | --- | --- | --- | --- |
| Entrevista e ADRs | 75 | 21.500 | 0,98 | 7 min |
| Planejamento | 149 | 42.700 | 1,95 | 13 min |
| Fatias | 1.004 | 288.200 | 13,17 | 88 min |
| UX-QA | 263 | 75.300 | 3,44 | 23 min |
| Refinamentos | 614 | 176.300 | 8,06 | 54 min |
| **Total** | **2.105** | **604.000** | **27,61** | **185 min** |

## Usuários de teste

- Seed manual (`make db-seed`, usa `prisma/seed.ts`): `admin@reservas.local` / `admin123` (papel admin) e `usuaria@reservas.local` / `usuaria123` (papel usuario), mais a sala "Sala de Reuniao 1".
- Suíte e2e (`make e2e` ou `verify-full`, usa `tests/e2e/global-setup.ts`): **apaga** `bookings`, `rooms` e `users` e recria `usuaria.e2e@reservas.local` e `admin.e2e@reservas.local`, ambos com a senha `senha-e2e-123`, mais a "Sala E2E". Rodar a suíte por último sobrescreve o seed manual; rode `make db-seed` de novo para voltar aos usuários padrão.
- Credenciais só para ambiente local (`localhost`); nunca reaproveite essas senhas fora de desenvolvimento.

## Problemas comuns

| Sintoma | Causa e solução |
| --- | --- |
| "bootstrap já executado" ou "setup-github já executado" | Marcador de execução única (`.bootstrap-done`, `.github-setup-done`). Use um clone novo; só apague o marcador se souber o que faz. |
| "lock presente" | Execução interrompida deixou `.bootstrap-lock`. Confirme que nada está rodando e remova a pasta. |
| "Docker não está ativo" | Inicie o Docker Desktop/daemon e rode de novo. |
| `prisma generate` reclama do schema vazio ou falha ao baixar engines | O schema não tem models até o domínio existir; confira a rede (engines vêm de `binaries.prisma.sh`) e rode `npx prisma generate`. Não validado neste kit. |
| Commit recusado na master | Hook `pre-commit`. Crie branch: `make branch NAME=task/NN-slug`. |
| Mensagem recusada | Use `tipo(escopo): descrição` (ex.: `feat(reservas): cria reserva`); teste com `make commit-check MSG="..."`. |
| Impeccable instalou fora de `.claude/skills` | Rode `npx impeccable install` escolhendo Claude e escopo de projeto, ou mova a pasta para `.claude/skills/impeccable`; revise o conteúdo. |
| Primeiro CI falhando | Veja o log do job; causas prováveis: versão de action, `playwright install`, migrations sem `DATABASE_URL`, lockfile fora de sincronia. |
