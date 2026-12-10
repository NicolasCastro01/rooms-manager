#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
enter_root

readonly MARKER=".github-setup-done"
readonly NAME_PATTERN='^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$'
readonly MAIN_BRANCH="master"
readonly SCAFFOLD_COMMIT="chore: scaffold do projeto"
readonly QUALITY_COMMIT="chore: configura qualidade, testes e CI"
readonly AGENT_COMMIT="docs: adiciona instruções do agente, skills, ADRs e prompt inicial"
readonly SCAFFOLD_PATHS=(package.json package-lock.json tsconfig.json next.config.mjs postcss.config.mjs tailwind.config.ts src public prisma Dockerfile docker-compose.yml .dockerignore .env.example .gitignore .prettierrc .prettierignore)
readonly QUALITY_PATHS=(eslint.config.mjs vitest.config.ts playwright.config.ts tests scripts Makefile .github)
readonly AGENT_PATHS=(AGENTS.md CLAUDE.md PROMPT.md README.md .claude docs)

REPO_NAME=""
DESCRIPTION=""
VISIBILITY="--public"

usage() {
  printf 'uso: setup-github.sh <nome> [--description "texto"] [--private]\n' >&2
  exit 2
}

parse_args() {
  [[ $# -ge 1 ]] || usage
  REPO_NAME="$1"
  shift
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --description) [[ $# -ge 2 ]] || usage; DESCRIPTION="$2"; shift 2 ;;
      --private) VISIBILITY="--private"; shift ;;
      *) usage ;;
    esac
  done
}

validate_name() {
  [[ "$REPO_NAME" =~ $NAME_PATTERN ]] || fail "nome inválido: use letras, números, ponto, hífen ou underscore"
}

validate_environment() {
  [[ ! -f "$MARKER" ]] || fail "setup-github já executado neste clone ($MARKER)"
  require_command gh
  require_command git
  gh auth status >/dev/null 2>&1 || fail "gh não autenticado; rode gh auth login"
  [[ -f .bootstrap-done ]] || fail "rode make bootstrap antes"
  [[ -f package-lock.json ]] || fail "package-lock.json ausente"
  [[ -n "$(git config user.name || true)" && -n "$(git config user.email || true)" ]] \
    || fail "configure git user.name e user.email"
  [[ "$(git symbolic-ref --short HEAD)" == "$MAIN_BRANCH" ]] || fail "branch atual não é $MAIN_BRANCH"
}

existing_paths() {
  local path
  for path in "$@"; do
    [[ -e "$path" ]] && printf '%s\n' "$path"
  done
  return 0
}

commit_exists() {
  git log --format=%s 2>/dev/null | grep -Fxq "$1"
}

commit_group() {
  local subject="$1"
  shift
  commit_exists "$subject" && return 0
  local paths
  mapfile -t paths < <(existing_paths "$@")
  [[ ${#paths[@]} -gt 0 ]] || return 0
  git add -- "${paths[@]}"
  git diff --cached --quiet && return 0
  git commit --no-verify -q -m "$subject"
  info "commit: $subject"
}

create_commits() {
  commit_group "$SCAFFOLD_COMMIT" "${SCAFFOLD_PATHS[@]}"
  commit_group "$QUALITY_COMMIT" "${QUALITY_PATHS[@]}"
  commit_group "$AGENT_COMMIT" "${AGENT_PATHS[@]}"
}

warn_loose_files() {
  local loose
  loose="$(git status --porcelain)"
  [[ -z "$loose" ]] && return 0
  printf 'aviso: arquivos fora dos 3 commits (não incluídos):\n%s\n' "$loose" >&2
}

repo_exists() {
  gh repo view "$1" >/dev/null 2>&1
}

create_repo() {
  local slug="$1"
  if repo_exists "$slug"; then
    info "repositório $slug já existe"
  else
    gh repo create "$slug" "$VISIBILITY" --description "$DESCRIPTION" --source . --remote origin
  fi
  git remote get-url origin >/dev/null 2>&1 || git remote add origin "https://github.com/$slug.git"
}

push_main() {
  git push -u origin "$MAIN_BRANCH"
}

configure_merge_settings() {
  gh api --method PATCH "repos/$1" --input - >/dev/null <<'JSON'
{
  "allow_squash_merge": true,
  "allow_merge_commit": false,
  "allow_rebase_merge": false,
  "squash_merge_commit_title": "PR_TITLE",
  "squash_merge_commit_message": "PR_BODY",
  "allow_auto_merge": true,
  "delete_branch_on_merge": true
}
JSON
}

protect_main_branch() {
  gh api --method PUT "repos/$1/branches/$MAIN_BRANCH/protection" --input - >/dev/null <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["verify", "commit-conventions"] },
  "enforce_admins": true,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null,
  "required_linear_history": true,
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_conversation_resolution": true
}
JSON
}

protect_or_explain() {
  protect_main_branch "$1" && return 0
  fail "proteção da $MAIN_BRANCH recusada; repositório privado exige plano pago (use público ou assine)"
}

main() {
  parse_args "$@"
  validate_name
  validate_environment
  create_commits
  warn_loose_files
  local slug
  slug="$(gh api user --jq .login)/$REPO_NAME"
  create_repo "$slug"
  push_main
  configure_merge_settings "$slug"
  protect_or_explain "$slug"
  utc_now >"$MARKER"
  info "repositório configurado: $slug"
}

main "$@"
