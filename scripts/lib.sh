#!/usr/bin/env bash

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

info() {
  printf '%s\n' "$*"
}

fail() {
  printf 'erro: %s\n' "$*" >&2
  exit 1
}

utc_now() {
  date -u +%Y-%m-%dT%H:%M:%SZ
}

require_command() {
  command -v "$1" >/dev/null 2>&1 || fail "comando ausente: $1"
}

enter_root() {
  cd "$ROOT_DIR"
}
