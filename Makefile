.DEFAULT_GOAL := help
SHELL := /usr/bin/env bash

.PHONY: help status status-full bootstrap setup-github design-install skills-list install hooks \
	db-up db-down db-migrate db-seed dev build lint typecheck check-comments test e2e verify \
	verify-full format sync branch commit-check pr pr-checks pr-merge tasks next-task task-start \
	task-done clean

help: ## lista os alvos
	@grep -E '^[a-zA-Z_-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  %-14s %s\n", $$1, $$2}'

status: ## mostra as 16 etapas e o próximo passo
	@bash scripts/status.sh

status-full: ## status com verify:full e consulta à API do GitHub
	@bash scripts/status.sh --run-checks

bootstrap: ## prepara o clone (execução única)
	@bash scripts/bootstrap.sh

setup-github: ## cria e protege o repo: make setup-github NAME=x [DESCRIPTION="..."] [PRIVATE=1]
	@test -n "$(NAME)" || { echo "uso: make setup-github NAME=<nome>" >&2; exit 2; }
	@bash scripts/setup-github.sh "$(NAME)" $(if $(DESCRIPTION),--description "$(DESCRIPTION)") $(if $(PRIVATE),--private)

design-install: ## instala a skill Impeccable (repo oficial pbakaus/impeccable)
	npx impeccable skills install

skills-list: ## lista as skills do projeto
	@ls -1 .claude/skills

install: ## instala dependências
	npm ci

hooks: ## instala os hooks do git
	@bash scripts/install-hooks.sh

db-up: ## sobe o PostgreSQL e espera ficar saudável
	docker compose up -d --wait db

db-down: ## derruba o PostgreSQL
	docker compose down

db-migrate: ## aplica as migrations
	npm run db:migrate

db-seed: ## executa o seed
	npm run db:seed

dev: ## servidor de desenvolvimento
	npm run dev

build: ## build de produção
	npm run build

lint: ## ESLint
	npm run lint

typecheck: ## TypeScript
	npm run typecheck

check-comments: ## garante código sem comentários
	npm run check:comments

test: ## testes unitários
	npm run test

e2e: ## testes e2e e screenshots
	npm run test:e2e

verify: ## lint, typecheck, comentários e unitários
	npm run verify

verify-full: ## verify mais e2e
	npm run verify:full

format: ## Prettier
	npm run format

sync: ## volta à master e sincroniza
	@bash scripts/git-flow.sh sync

branch: ## cria branch a partir da master: make branch NAME=feat/x
	@test -n "$(NAME)" || { echo "uso: make branch NAME=<branch>" >&2; exit 2; }
	@bash scripts/git-flow.sh branch "$(NAME)"

commit-check: ## valida mensagem: make commit-check MSG="feat: x"
	@test -n "$(MSG)" || { echo "uso: make commit-check MSG=\"feat: x\"" >&2; exit 2; }
	@bash scripts/validate-commit-msg.sh "$(MSG)"

pr: ## abre PR: make pr TITLE="feat(x): y"
	@test -n "$(TITLE)" || { echo "uso: make pr TITLE=\"feat(x): y\"" >&2; exit 2; }
	@bash scripts/git-flow.sh pr "$(TITLE)"

pr-checks: ## acompanha os checks do PR
	@bash scripts/git-flow.sh pr-checks

pr-merge: ## espera CI, squash merge, apaga branch e volta à master
	@bash scripts/git-flow.sh pr-merge

tasks: ## lista tarefas e status
	@bash scripts/tasks.sh list

next-task: ## mostra a próxima tarefa todo
	@bash scripts/tasks.sh next

task-start: ## inicia tarefa: make task-start N=1
	@test -n "$(N)" || { echo "uso: make task-start N=<numero>" >&2; exit 2; }
	@bash scripts/tasks.sh start "$(N)"

task-done: ## conclui tarefa: make task-done N=1 [PR=url]
	@test -n "$(N)" || { echo "uso: make task-done N=<numero>" >&2; exit 2; }
	@bash scripts/tasks.sh done "$(N)" $(PR)

clean: ## remove .next, artifacts e coverage
	rm -rf .next artifacts coverage
