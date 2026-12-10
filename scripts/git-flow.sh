#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
enter_root

readonly MAIN_BRANCH="master"
readonly BRANCH_PATTERN='^[a-z0-9][a-z0-9/_-]{0,60}$'
readonly PR_TEMPLATE=".github/pull_request_template.md"

usage() {
  printf 'uso: git-flow.sh sync | branch <nome> | pr "<titulo>" | pr-checks | pr-merge\n' >&2
  exit 2
}

current_branch() {
  git symbolic-ref --short HEAD
}

has_origin() {
  git remote get-url origin >/dev/null 2>&1
}

sync_main() {
  has_origin || fail "remote origin ausente; rode make setup-github NAME=..."
  git fetch origin
  git switch "$MAIN_BRANCH"
  git pull --ff-only origin "$MAIN_BRANCH"
}

create_branch() {
  local name="${1:-}"
  [[ -n "$name" ]] || usage
  [[ "$name" =~ $BRANCH_PATTERN ]] || fail "nome de branch inválido: $name"
  [[ "$name" != "$MAIN_BRANCH" && "$name" != "main" ]] || fail "use um nome diferente de $name"
  if has_origin; then
    sync_main
  fi
  git switch -c "$name"
}

refuse_main_branch() {
  [[ "$(current_branch)" != "$MAIN_BRANCH" ]] || fail "PR não pode sair da $MAIN_BRANCH"
}

refuse_dirty_tree() {
  [[ -z "$(git status --porcelain)" ]] || fail "há alterações não commitadas"
}

open_pr() {
  local title="${1:-}"
  [[ -n "$title" ]] || usage
  bash scripts/validate-commit-msg.sh "$title"
  refuse_main_branch
  refuse_dirty_tree
  require_command gh
  npm run verify:full
  git push -u origin HEAD
  gh pr create --base "$MAIN_BRANCH" --title "$title" --body-file "$PR_TEMPLATE"
}

watch_checks() {
  require_command gh
  gh pr checks --watch --fail-fast
}

merge_pr() {
  watch_checks
  gh pr merge --squash --delete-branch
  git switch "$MAIN_BRANCH"
  git pull --ff-only origin "$MAIN_BRANCH"
}

main() {
  case "${1:-}" in
    sync) sync_main ;;
    branch) create_branch "${2:-}" ;;
    pr) open_pr "${2:-}" ;;
    pr-checks) watch_checks ;;
    pr-merge) merge_pr ;;
    *) usage ;;
  esac
}

main "$@"
