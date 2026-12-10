#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
enter_root

readonly MARKER=".bootstrap-done"
readonly LOCK=".bootstrap-lock"
readonly MIN_NODE_MAJOR=20
readonly DB_ATTEMPTS=30
readonly DB_INTERVAL_SECONDS=2
readonly MAIN_BRANCH="master"

refuse_if_done() {
  [[ ! -f "$MARKER" ]] || fail "bootstrap já executado neste clone ($MARKER); use um clone novo"
}

acquire_lock() {
  mkdir "$LOCK" 2>/dev/null || fail "lock presente ($LOCK): outra execução ou execução interrompida; remova a pasta se tiver certeza"
  trap 'rmdir "$LOCK" 2>/dev/null || true' EXIT
  trap 'exit 1' INT TERM
}

check_tools() {
  local tool
  for tool in node npm docker git; do
    require_command "$tool"
  done
}

check_node_version() {
  local major
  major="$(node -p 'process.versions.node.split(".")[0]')"
  [[ "$major" -ge "$MIN_NODE_MAJOR" ]] || fail "Node $MIN_NODE_MAJOR+ necessário (encontrado $major)"
}

check_docker_running() {
  docker info >/dev/null 2>&1 || fail "Docker não está ativo; inicie o Docker e rode de novo"
  docker compose version >/dev/null 2>&1 || fail "docker compose indisponível"
}

create_env_file() {
  [[ -f .env ]] || cp .env.example .env
}

init_git() {
  [[ -d .git ]] || git init -q -b "$MAIN_BRANCH"
  [[ "$(git symbolic-ref --short HEAD)" == "$MAIN_BRANCH" ]] || fail "branch atual não é $MAIN_BRANCH"
}

start_database() {
  docker compose up -d db
}

database_ready() {
  docker compose exec -T db sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"' >/dev/null 2>&1
}

wait_for_database() {
  local attempt
  for ((attempt = 1; attempt <= DB_ATTEMPTS; attempt++)); do
    database_ready && return 0
    sleep "$DB_INTERVAL_SECONDS"
  done
  fail "banco não ficou pronto após $DB_ATTEMPTS tentativas"
}

install_dependencies() {
  if [[ -f package-lock.json ]]; then
    npm ci
    return
  fi
  npm install
}

install_browser() {
  npx playwright install chromium
}

install_hooks() {
  bash scripts/install-hooks.sh
}

run_migrations() {
  npm run db:migrate
}

run_full_verification() {
  npm run verify:full
}

write_marker() {
  utc_now >"$MARKER"
}

main() {
  refuse_if_done
  acquire_lock
  check_tools
  check_node_version
  check_docker_running
  create_env_file
  init_git
  start_database
  wait_for_database
  install_dependencies
  install_browser
  install_hooks
  run_migrations
  run_full_verification
  write_marker
  info "bootstrap concluído"
}

main
