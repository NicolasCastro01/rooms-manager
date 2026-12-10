#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
enter_root

readonly COMMENT_PATTERN='(^|[^:])//|/\*|^[[:space:]]*\*|@ts-(ignore|expect-error|nocheck)|eslint-disable'

existing_targets() {
  local dir
  for dir in src tests; do
    [[ -d "$dir" ]] && printf '%s\n' "$dir"
  done
  return 0
}

main() {
  local targets
  mapfile -t targets < <(existing_targets)
  if [[ ${#targets[@]} -eq 0 ]]; then
    info "check-no-comments: nada a verificar"
    return 0
  fi
  if grep -rnE --include='*.ts' --include='*.tsx' --include='*.js' --include='*.jsx' --include='*.mjs' \
    "$COMMENT_PATTERN" "${targets[@]}"; then
    fail "comentários encontrados acima; remova e registre o porquê em um ADR"
  fi
  info "check-no-comments: ok"
}

main
