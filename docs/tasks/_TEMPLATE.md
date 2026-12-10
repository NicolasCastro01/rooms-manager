---
id: "NN"
slug: nome-da-fatia
status: todo
branch: ""
pr: ""
---

# NN - Título da fatia

## Objetivo

Uma frase com o resultado visível para o usuário.

## Critérios

- Dado ..., quando ..., então ...
- Dado ..., quando ..., então ...

## Testes primeiro

- Unitário (fake em memória): ...
- Integração (PostgreSQL real): ...
- e2e: ...

## Arquivos prováveis

- src/domain/...
- src/application/...
- src/infrastructure/...
- src/app/...
- tests/...

## Skills

clean-code, verify, git-flow; ui-ux se houver tela.

## Loop de comandos

```bash
make branch NAME=task/NN-slug
make task-start N=NN
npm run test
make verify
make verify-full
make task-done N=NN
git add -A && git commit -m "feat(escopo): descrição"
make pr TITLE="feat(escopo): descrição"
make pr-merge
```
