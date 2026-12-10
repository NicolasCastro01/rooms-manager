#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
enter_root

readonly MIN_NODE_MAJOR=20
readonly MAIN_BRANCH="master"
readonly BRIEF_PLACEHOLDER="substitua pelo tipo de sistema desejado"
readonly TOKEN_PLACEHOLDER="<preencher>"

RUN_CHECKS=0
STRICT=0
STEP_NUMBER=0
PENDING_COUNT=0
NEXT_STEP=""
NEXT_COMMAND=""

usage() {
  printf 'uso: status.sh [--run-checks] [--strict]\n' >&2
  exit 2
}

parse_args() {
  local arg
  for arg in "$@"; do
    case "$arg" in
      --run-checks) RUN_CHECKS=1 ;;
      --strict) STRICT=1 ;;
      *) usage ;;
    esac
  done
}

report() {
  local marker="$1" name="$2" hint="$3" command="$4"
  STEP_NUMBER=$((STEP_NUMBER + 1))
  printf '%-6s %2d. %s\n' "[$marker]" "$STEP_NUMBER" "$name"
  [[ "$marker" == "ok" ]] && return 0
  [[ -n "$hint" ]] && printf '         %s\n' "$hint"
  [[ -n "$command" ]] && printf '         comando: %s\n' "$command"
  if [[ "$marker" == " " ]]; then
    PENDING_COUNT=$((PENDING_COUNT + 1))
    [[ -n "$NEXT_STEP" ]] || { NEXT_STEP="$name"; NEXT_COMMAND="$command"; }
  fi
  return 0
}

report_if() {
  local condition="$1" name="$2" hint="$3" command="$4"
  if eval "$condition"; then
    report ok "$name" "" ""
    return
  fi
  report " " "$name" "$hint" "$command"
}

prerequisites_met() {
  local tool major
  for tool in node npm git docker make gh; do
    command -v "$tool" >/dev/null 2>&1 || return 1
  done
  major="$(node -p 'process.versions.node.split(".")[0]')"
  [[ "$major" -ge "$MIN_NODE_MAJOR" ]]
}

brief_edited() {
  [[ -f docs/BRIEF.md ]] && ! grep -q "$BRIEF_PLACEHOLDER" docs/BRIEF.md
}

hooks_installed() {
  local hooks_dir
  hooks_dir="$(git rev-parse --git-path hooks 2>/dev/null)" || return 1
  [[ -x "$hooks_dir/pre-commit" && -x "$hooks_dir/commit-msg" ]]
}

design_skill_installed() {
  compgen -G ".claude/skills/*impeccable*" >/dev/null
}

has_origin() {
  git remote get-url origin >/dev/null 2>&1
}

repo_slug() {
  git remote get-url origin | sed -E 's#^(git@github.com:|https://github.com/)##; s#\.git$##'
}

master_protected() {
  gh api "repos/$(repo_slug)/branches/$MAIN_BRANCH/protection" >/dev/null 2>&1
}

count_adrs() {
  local file count=0
  for file in docs/adr/*.md; do
    [[ -f "$file" && "$(basename "$file")" != "README.md" ]] && count=$((count + 1))
  done
  printf '%d' "$count"
}

task_counts() {
  local file total=0 done_count=0
  for file in docs/tasks/[0-9][0-9]-*.md; do
    [[ -f "$file" ]] || continue
    total=$((total + 1))
    grep -q '^status: done' "$file" && done_count=$((done_count + 1))
  done
  printf '%d %d' "$done_count" "$total"
}

main_clean_and_synced() {
  [[ "$(git symbolic-ref --short HEAD 2>/dev/null)" == "$MAIN_BRANCH" ]] || return 1
  [[ -z "$(git status --porcelain)" ]] || return 1
  has_origin || return 1
  [[ "$(git rev-parse "$MAIN_BRANCH")" == "$(git rev-parse "origin/$MAIN_BRANCH" 2>/dev/null)" ]]
}

tokens_filled() {
  [[ -f README.md ]] && ! grep -q "$TOKEN_PLACEHOLDER" README.md
}

check_tasks() {
  local done_count total
  read -r done_count total <<<"$(task_counts)"
  if [[ "$total" -gt 0 && "$done_count" -eq "$total" ]]; then
    report ok "tarefas concluídas ($done_count/$total)" "" ""
    return
  fi
  report " " "tarefas concluídas ($done_count/$total)" "faça a próxima tarefa" "make next-task"
}

check_protection() {
  if [[ "$RUN_CHECKS" -eq 0 ]]; then
    report "?" "master protegida (API)" "consulta à API só com --run-checks" "make status-full"
    return
  fi
  if ! has_origin || ! command -v gh >/dev/null 2>&1; then
    report "?" "master protegida (API)" "sem origin ou gh" "make setup-github NAME=<nome>"
    return
  fi
  report_if master_protected "master protegida (API)" "proteção não encontrada na API" "make setup-github NAME=<nome>"
}

check_full_verification() {
  if [[ "$RUN_CHECKS" -eq 0 ]]; then
    report "?" "verify:full" "execução só com --run-checks" "make status-full"
    return
  fi
  report_if "npm run -s verify:full >/dev/null 2>&1" "verify:full" "verify:full falhou" "make verify-full"
}

check_adrs() {
  report_if "[[ \$(count_adrs) -gt 0 ]]" "ADRs gravados em docs/adr" "rode a entrevista (PROMPT.md)" "claude < PROMPT.md"
}

check_design_docs() {
  report_if "[[ -f PRODUCT.md && -f DESIGN.md ]]" "PRODUCT.md e DESIGN.md" "rode /impeccable init" "/impeccable init"
}

check_optional_skill() {
  if compgen -G ".claude/skills/reservas*" >/dev/null; then
    report ok "skill opcional de domínio" "" ""
    return
  fi
  report "opc" "decisão sobre skill opcional" "criar skill de domínio de reservas após o SPEC" "make skills-list"
}

print_steps() {
  report_if prerequisites_met "pré-requisitos" "instale node 20+, npm, git, docker, make e gh" "node -v"
  report_if brief_edited "BRIEF editado" "edite o título e o escopo" "docs/BRIEF.md"
  report_if "[[ -f .bootstrap-done ]]" "bootstrap" "execute uma vez por clone" "make bootstrap"
  report_if hooks_installed "hooks instalados" "instale os hooks" "make hooks"
  report_if design_skill_installed "skill de design" "instale a partir do repo oficial" "make design-install"
  report_if "[[ -f .github-setup-done ]]" "repositório criado" "crie e proteja o repo" "make setup-github NAME=<nome>"
  check_protection
  report "?" "gravação (manual)" "confirme o teste de 1 min e a tela inteira" "README: guia de gravação"
  check_adrs
  check_design_docs
  report_if "[[ -f docs/SPEC.md ]]" "SPEC" "acione o planner" "PROMPT.md"
  check_tasks
  report_if main_clean_and_synced "master limpa e sincronizada" "volte à master e sincronize" "make sync"
  check_full_verification
  report_if tokens_filled "tabela de tokens preenchida" "preencha a tabela do README" "README.md"
  check_optional_skill
}

print_summary() {
  if [[ -n "$NEXT_STEP" ]]; then
    printf '\npróximo passo: %s\n' "$NEXT_STEP"
    [[ -n "$NEXT_COMMAND" ]] && printf 'comando: %s\n' "$NEXT_COMMAND"
  else
    printf '\nnenhuma etapa pendente\n'
  fi
}

main() {
  parse_args "$@"
  print_steps
  print_summary
  [[ "$STRICT" -eq 1 && "$PENDING_COUNT" -gt 0 ]] && exit 1
  return 0
}

main "$@"
