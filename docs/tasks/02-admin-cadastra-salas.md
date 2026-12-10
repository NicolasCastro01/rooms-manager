---
id: "02"
slug: admin-cadastra-salas
status: done
branch: "task/02-admin-cadastra-salas"
pr: ""
---

# 02 - Admin cadastra salas

## Objetivo

O admin cadastra uma sala (nome e capacidade) e ela passa a ficar disponivel para reserva e listagem.

## Criterios

- Dado um usuario `admin` autenticado, quando cadastra sala com nome nao vazio e capacidade inteira maior que zero, entao a sala e criada e aparece na lista.
- Dado nome vazio ou capacidade menor ou igual a zero, quando tenta cadastrar, entao recebe erro de validacao e nada e persistido.
- Dado um usuario comum, quando tenta acessar o cadastro de salas, entao e bloqueado por falta de permissao.

## Testes primeiro

- Unitario (fake em memoria): caso de uso `CadastrarSala` valida nome e capacidade; rejeita entradas invalidas; so papel admin autoriza.
- Integracao (PostgreSQL real): sala persistida com `capacity > 0` respeitado; consulta de listagem retorna as salas cadastradas.
- e2e: admin cadastra sala e a ve na lista; usuario comum nao acessa a tela de cadastro.

## Arquivos provaveis

- `src/domain/sala/` (Sala, invariantes de nome e capacidade)
- `src/application/sala/cadastrar-sala.ts`, `src/application/sala/listar-salas.ts`, guarda por papel
- `src/infrastructure/` (repositorio Prisma de salas)
- `src/app/` (tela admin de cadastro e listagem de salas), `src/main/`
- `tests/unit/...`, `tests/integration/...`, `tests/e2e/...`

## Skills

clean-code, verify, git-flow, ui-ux (tela admin). Reusar `DESIGN.md` e a skill `.claude/skills/reservas` da Fatia 01; impeccable `critique` se precisar revisar a tela.

## Loop de comandos

```bash
make branch NAME=task/02-admin-cadastra-salas
make task-start N=02
npm run test
make verify
make verify-full
make task-done N=02
git add -A && git commit -m "feat(sala): admin cadastra salas"
make pr TITLE="feat(sala): admin cadastra salas"
make pr-merge
```
