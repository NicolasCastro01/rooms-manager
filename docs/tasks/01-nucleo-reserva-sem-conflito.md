---
id: "01"
slug: nucleo-reserva-sem-conflito
status: done
branch: "task/01-nucleo-reserva-sem-conflito"
pr: ""
---

# 01 - Nucleo: reserva sem conflito (esqueleto andante)

## Objetivo

Um usuario autenticado reserva um horario numa sala e o banco rejeita qualquer sobreposicao na mesma sala, inclusive sob dois cliques simultaneos.

## Pre-requisitos

- Esta e a primeira fatia com UI real (login e reservar). Antes de construir qualquer tela, rodar `/impeccable shape` para criar o `DESIGN.md` (AGENTS regra 10: Impeccable so em init, shape e critique).
- Criar a skill de dominio `.claude/skills/reservas` com as regras ja decididas: intervalo `[inicio, fim)` semiaberto em UTC; `fim > inicio`; sem sobreposicao por sala garantida por exclusion constraint parcial (`canceled_at IS NULL`, ADR 0001); confirmacao automatica sem estado intermediario (ADR 0002); cancelamento livre via soft-cancel que libera o horario (ADR 0004); capacidade e atributo informativo da sala; papeis admin (cadastra sala) e usuario (reserva e cancela as proprias) (ADR 0003).

## Criterios

- Dado um usuario com credenciais validas, quando faz login, entao recebe sessao com seu papel e acessa a area autenticada.
- Dado um usuario autenticado e uma sala existente, quando reserva `[inicio, fim)` com `fim > inicio`, entao a reserva e criada ja confirmada.
- Dada uma sala com reserva ativa em `[10:00, 11:00)`, quando outro pedido tenta `[10:30, 11:30)` na mesma sala, entao o banco rejeita e a aplicacao devolve erro de conflito.
- Dada uma reserva em `[10:00, 11:00)`, quando outra tenta `[11:00, 12:00)` na mesma sala, entao e aceita (bordas adjacentes nao conflitam).
- Dados dois pedidos simultaneos para o mesmo intervalo e sala, quando executam concorrentemente, entao exatamente um e aceito e o outro recebe conflito.

## Testes primeiro

- Unitario (fake em memoria): `CriarReserva` confirma no ato; rejeita `fim <= inicio`; repositorio fake acusa sobreposicao por sala.
- Integracao (PostgreSQL real): exclusion constraint parcial rejeita sobreposicao e aceita adjacencia; duas transacoes concorrentes no mesmo intervalo -> uma aceita, uma conflito; violacao da constraint e traduzida para erro de dominio de conflito.
- e2e: login -> reservar horario livre -> sucesso; tentar horario sobreposto -> mensagem de conflito.

## Arquivos provaveis

- `.claude/skills/reservas/SKILL.md`
- `prisma/schema.prisma`, `prisma/migrations/<timestamp>_reservas/migration.sql` (btree_gist, tabelas, `CHECK (lower(during) < upper(during))`, `EXCLUDE ... WHERE (canceled_at IS NULL)`), `prisma/seed.ts` (admin, usuario, 1 sala)
- `src/domain/reserva/` (Reserva, intervalo UTC, erro ConflitoDeReserva), `src/domain/usuario/`
- `src/application/reserva/criar-reserva.ts`, portas de repositorio e de sessao
- `src/infrastructure/` (adaptador Prisma com SQL bruto para `during`; traducao da violacao de constraint; hash de senha; sessao)
- `src/main/` (composicao), `src/app/` (login, tela de reservar)
- `tests/unit/...`, `tests/integration/...`, `tests/e2e/...`

## Skills

clean-code, verify, git-flow; ui-ux (login e reservar); impeccable so `shape` para gerar o `DESIGN.md`. adr se surgir decisao com alternativa real.

## Loop de comandos

```bash
make branch NAME=task/01-nucleo-reserva-sem-conflito
make task-start N=01
npm run test
make verify
make verify-full
make task-done N=01
git add -A && git commit -m "feat(reserva): nucleo de reserva sem conflito"
make pr TITLE="feat(reserva): nucleo de reserva sem conflito"
make pr-merge
```
