---
name: git-flow
description: Use para criar branch, commitar, abrir PR e fazer merge, sempre pelos alvos do Makefile.
---

# Git flow

- Branch principal: `master`. Nunca commitar nela.
- `make branch NAME=task/NN-slug` -> trabalho -> commit -> `make pr TITLE="tipo(escopo): descrição"` -> `make pr-merge`.
- Um PR por fatia; um commit por fatia vertical.
- Mensagem: `tipo(escopo)!: descrição` com tipos feat fix test refactor docs chore style perf ci build (`make commit-check MSG="..."` valida).
- Proibido: `--no-verify`, force push, merge com check vermelho, commit direto na master.
- `make sync` volta à master atualizada; `make pr-checks` acompanha o CI.
