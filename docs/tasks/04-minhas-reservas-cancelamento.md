---
id: "04"
slug: minhas-reservas-cancelamento
status: done
branch: "task/04-minhas-reservas-cancelamento"
pr: ""
---

# 04 - Minhas reservas e cancelamento

## Objetivo

O usuario ve as proprias reservas e cancela qualquer uma delas; o cancelamento libera o horario para nova reserva.

## Criterios

- Dado um usuario autenticado, quando abre "minhas reservas", entao ve apenas as proprias reservas nao canceladas.
- Dada uma reserva propria, quando o usuario a cancela, entao ela recebe `canceled_at` (soft-cancel) e some da lista de ativas.
- Dada uma reserva de outro usuario, quando tenta cancela-la, entao e bloqueado e nada muda.
- Dada uma reserva cancelada em `[10:00, 11:00)` numa sala, quando alguem reserva o mesmo intervalo na mesma sala, entao e aceita (o horario foi liberado).

## Testes primeiro

- Unitario (fake em memoria): `ListarMinhasReservas` retorna so as do usuario e nao canceladas; `CancelarReserva` exige que a reserva seja do proprio usuario.
- Integracao (PostgreSQL real): soft-cancel preenche `canceled_at`; apos cancelar, nova reserva no mesmo intervalo e sala passa pela exclusion constraint parcial.
- e2e: usuario ve e cancela a propria reserva; o horario fica livre e pode ser reservado de novo; usuario nao cancela reserva alheia.

## Arquivos provaveis

- `src/application/reserva/listar-minhas-reservas.ts`, `src/application/reserva/cancelar-reserva.ts` (guarda de dono)
- `src/infrastructure/` (soft-cancel e consulta das proprias reservas)
- `src/app/` (tela "minhas reservas" com acao de cancelar), `src/main/`
- `tests/unit/...`, `tests/integration/...`, `tests/e2e/...`

## Skills

clean-code, verify, git-flow, ui-ux (tela de minhas reservas). Reusar `DESIGN.md` e a skill `.claude/skills/reservas`; impeccable `critique` se precisar revisar a tela.

## Loop de comandos

```bash
make branch NAME=task/04-minhas-reservas-cancelamento
make task-start N=04
npm run test
make verify
make verify-full
make task-done N=04
git add -A && git commit -m "feat(reserva): minhas reservas e cancelamento"
make pr TITLE="feat(reserva): minhas reservas e cancelamento"
make pr-merge
```
