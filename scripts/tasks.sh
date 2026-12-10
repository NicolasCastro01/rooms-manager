#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
enter_root

readonly TASKS_DIR="docs/tasks"

usage() {
  printf 'uso: tasks.sh list | next | start <N> | done <N> [pr]\n' >&2
  exit 2
}

task_files() {
  local file
  for file in "$TASKS_DIR"/[0-9][0-9]-*.md; do
    [[ -f "$file" ]] && printf '%s\n' "$file"
  done
  return 0
}

field_value() {
  awk -v key="$2" '
    /^---$/ { fences++; if (fences == 2) exit; next }
    fences == 1 && index($0, key ":") == 1 {
      sub("^" key ":[ ]*", "")
      gsub(/^"|"$/, "")
      print
      exit
    }
  ' "$1"
}

set_field() {
  local file="$1" key="$2" value="$3" tmp
  tmp="$(mktemp)"
  awk -v key="$key" -v value="$value" '
    /^---$/ { fences++ }
    fences == 1 && index($0, key ":") == 1 { print key ": " value; next }
    { print }
  ' "$file" >"$tmp"
  mv "$tmp" "$file"
}

task_slug() {
  basename "$1" .md
}

file_for_number() {
  [[ "$1" =~ ^[0-9]+$ ]] || fail "N deve ser numérico"
  local prefix
  prefix="$(printf '%02d' "$((10#$1))")"
  local file
  while IFS= read -r file; do
    [[ "$(basename "$file")" == "$prefix"-* ]] && { printf '%s\n' "$file"; return 0; }
  done < <(task_files)
  fail "tarefa $prefix não encontrada em $TASKS_DIR"
}

list_tasks() {
  local file
  while IFS= read -r file; do
    printf '%-40s %s\n' "$(task_slug "$file")" "$(field_value "$file" status)"
  done < <(task_files)
}

next_task() {
  local file
  while IFS= read -r file; do
    if [[ "$(field_value "$file" status)" == "todo" ]]; then
      printf '%s\n' "$file"
      return 0
    fi
  done < <(task_files)
  info "nenhuma tarefa com status todo"
}

refuse_if_other_doing() {
  local file
  while IFS= read -r file; do
    [[ "$file" != "$1" && "$(field_value "$file" status)" == "doing" ]] \
      && fail "já existe tarefa em andamento: $file"
  done < <(task_files)
  return 0
}

start_task() {
  local file status
  file="$(file_for_number "$1")"
  status="$(field_value "$file" status)"
  [[ "$status" != "done" ]] || fail "tarefa já concluída"
  refuse_if_other_doing "$file"
  set_field "$file" status doing
  set_field "$file" branch "\"task/$(task_slug "$file")\""
  info "iniciada: $file (branch sugerida: task/$(task_slug "$file"))"
}

done_task() {
  local file status
  file="$(file_for_number "$1")"
  status="$(field_value "$file" status)"
  [[ "$status" == "doing" ]] || fail "só é possível concluir tarefa em doing (atual: $status)"
  set_field "$file" status done
  [[ -z "${2:-}" ]] || set_field "$file" pr "\"$2\""
  info "concluída: $file"
}

main() {
  case "${1:-}" in
    list) list_tasks ;;
    next) next_task ;;
    start) [[ $# -eq 2 ]] || usage; start_task "$2" ;;
    done) [[ $# -ge 2 && $# -le 3 ]] || usage; done_task "$2" "${3:-}" ;;
    *) usage ;;
  esac
}

main "$@"
