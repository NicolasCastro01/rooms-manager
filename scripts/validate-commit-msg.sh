#!/usr/bin/env bash
set -euo pipefail

readonly PATTERN='^(feat|fix|test|refactor|docs|chore|style|perf|ci|build)(\([a-z0-9-]+\))?!?:.{1,72}$'

usage() {
  printf 'uso: validate-commit-msg.sh "<mensagem>" | --file <arquivo>\n' >&2
  exit 2
}

first_message_line() {
  grep -v '^#' "$1" | sed -n '1p'
}

read_subject() {
  if [[ "${1:-}" == "--file" ]]; then
    [[ -n "${2:-}" && -f "$2" ]] || usage
    first_message_line "$2"
    return
  fi
  [[ $# -eq 1 ]] || usage
  printf '%s\n' "$1" | sed -n '1p'
}

trim_trailing_space() {
  printf '%s' "$1" | sed -E 's/[[:space:]]+$//'
}

main() {
  [[ $# -ge 1 ]] || usage
  local subject
  subject="$(trim_trailing_space "$(read_subject "$@")")"
  if [[ "$subject" =~ $PATTERN ]]; then
    return 0
  fi
  printf 'mensagem recusada: "%s"\n' "$subject" >&2
  printf 'formato: tipo(escopo-opcional)!: descrição de 1 a 72 caracteres\n' >&2
  printf 'tipos: feat fix test refactor docs chore style perf ci build\n' >&2
  return 1
}

main "$@"
