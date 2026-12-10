#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
enter_root

readonly HOOKS=(pre-commit commit-msg)

install_hook() {
  local hooks_dir="$1"
  local name="$2"
  install -m 755 "scripts/hooks/$name" "$hooks_dir/$name"
  info "hook instalado: $name"
}

main() {
  if ! git rev-parse --git-dir >/dev/null 2>&1; then
    info "install-hooks: sem repositório git, hooks ignorados"
    return 0
  fi
  local hooks_dir
  hooks_dir="$(git rev-parse --git-path hooks)"
  mkdir -p "$hooks_dir"
  local name
  for name in "${HOOKS[@]}"; do
    install_hook "$hooks_dir" "$name"
  done
}

main
