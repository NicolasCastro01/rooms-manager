---
id: "03"
slug: agenda-dia-semana
status: done
branch: "task/03-agenda-dia-semana"
pr: ""
---

# 03 - Agenda do dia e da semana

## Objetivo

O usuario ve a agenda de uma sala no dia e na semana, em grade propria, e reserva a partir de um horario livre da grade.

## Criterios

- Dada uma sala com reservas ativas, quando o usuario abre a visao do dia, entao a grade mostra as reservas nao canceladas que caem naquele dia.
- Dada a visao da semana, quando o usuario a abre, entao a grade mostra os sete dias com as reservas ativas de cada um.
- Dada uma reserva que cruza a virada do dia em UTC, quando a UI converte para o fuso local, entao ela aparece no(s) dia(s) correto(s) sem erro de borda.
- Dado um horario livre na grade, quando o usuario o seleciona e confirma, entao usa o caso de uso `CriarReserva` da Fatia 01 e a reserva aparece ocupando o horario.

## Testes primeiro

- Unitario (fake em memoria): calculo da janela de dia e de semana em UTC; filtro de reservas ativas por sala e janela; mapeamento de reserva para celula da grade.
- Integracao (PostgreSQL real): consulta de reservas por sala e intervalo retorna so as nao canceladas dentro da janela.
- e2e: abrir agenda do dia e da semana de uma sala; selecionar horario livre na grade e reservar; a reserva aparece ocupada.

## Arquivos provaveis

- `src/domain/agenda/` (janela de dia/semana em UTC), `src/application/agenda/listar-reservas-da-sala.ts`
- `src/infrastructure/` (consulta por sala e intervalo)
- `src/app/` (grade propria de dia e de semana, conversao de fuso so na UI), `src/main/`
- `tests/unit/...`, `tests/integration/...`, `tests/e2e/...`

## Skills

clean-code, verify, git-flow, ui-ux (grade de agenda). Reusar `DESIGN.md` e a skill `.claude/skills/reservas`; impeccable `critique` se precisar revisar a grade.

## Loop de comandos

```bash
make branch NAME=task/03-agenda-dia-semana
make task-start N=03
npm run test
make verify
make verify-full
make task-done N=03
git add -A && git commit -m "feat(agenda): agenda do dia e da semana"
make pr TITLE="feat(agenda): agenda do dia e da semana"
make pr-merge
```
