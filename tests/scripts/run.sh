#!/usr/bin/env bash
set -uo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
WORK_DIR="$(mktemp -d)"
FAILURES=0
CHECKS=0
trap 'rm -rf "$WORK_DIR"' EXIT

pass() { CHECKS=$((CHECKS + 1)); printf 'ok   %s\n' "$1"; }
flunk() { CHECKS=$((CHECKS + 1)); FAILURES=$((FAILURES + 1)); printf 'FAIL %s\n' "$1"; }

expect_status() {
  local description="$1" expected="$2"
  shift 2
  local actual=0
  "$@" >"$WORK_DIR/out.txt" 2>&1 || actual=$?
  if [[ "$actual" -eq "$expected" ]]; then pass "$description"; else flunk "$description (esperado $expected, veio $actual)"; fi
}

expect_output() {
  local description="$1" needle="$2"
  if grep -Fq -- "$needle" "$WORK_DIR/out.txt"; then pass "$description"; else flunk "$description (faltou: $needle)"; fi
}

fresh_copy() {
  local target
  target="$(mktemp -d -p "$WORK_DIR")"
  (cd "$REPO_ROOT" && tar cf - --exclude=./node_modules --exclude=./.next --exclude=./.git --exclude=./artifacts .) | (cd "$target" && tar xf -)
  git -C "$target" init -q -b master
  git -C "$target" config user.name tester
  git -C "$target" config user.email tester@example.com
  printf '%s\n' "$target"
}

test_commit_validator() {
  local script="$REPO_ROOT/scripts/validate-commit-msg.sh"
  expect_status "validator aceita feat(reservas): ok" 0 bash "$script" "feat(reservas): ok"
  expect_status "validator aceita fix!: quebra" 0 bash "$script" "fix!: quebra"
  expect_status "validator recusa wip" 1 bash "$script" "wip"
  expect_status "validator recusa Merge branch x" 1 bash "$script" "Merge branch x"
  expect_status "validator recusa 'feat: ' vazio" 1 bash "$script" "feat: "
  expect_status "validator recusa escopo maiúsculo" 1 bash "$script" "feat(Reservas): x"
  expect_status "validator recusa descrição com 73 caracteres" 1 bash "$script" "feat: $(printf 'a%.0s' {1..73})"
  printf 'feat: via arquivo\n# comentario do git\n' >"$WORK_DIR/msg.txt"
  expect_status "validator aceita --file" 0 bash "$script" --file "$WORK_DIR/msg.txt"
  expect_status "validator sem argumento" 2 bash "$script"
}

test_check_comments() {
  local dir
  dir="$(fresh_copy)"
  expect_status "check-comments passa no código limpo" 0 bash "$dir/scripts/check-no-comments.sh"
  printf "export const url = 'https://example.com';\n" >"$dir/src/domain/url.ts"
  expect_status "check-comments tolera URL em string" 0 bash "$dir/scripts/check-no-comments.sh"
  printf '// nota\nexport const a = 1;\n' >"$dir/src/domain/a.ts"
  expect_status "check-comments recusa //" 1 bash "$dir/scripts/check-no-comments.sh"
  printf 'export const a = 1; /* nota */\n' >"$dir/src/domain/a.ts"
  expect_status "check-comments recusa /* */" 1 bash "$dir/scripts/check-no-comments.sh"
  printf '// @ts-ignore\nexport const a = 1;\n' >"$dir/src/domain/a.ts"
  expect_status "check-comments recusa @ts-ignore" 1 bash "$dir/scripts/check-no-comments.sh"
  rm "$dir/src/domain/a.ts"
  printf 'const a = 1; // x\n' >"$dir/tests/unit/b.test.ts"
  expect_status "check-comments recusa comentário em tests" 1 bash "$dir/scripts/check-no-comments.sh"
  rm -rf "$dir/tests"
  expect_status "check-comments tolera tests ausente" 0 bash "$dir/scripts/check-no-comments.sh"
}

test_makefile() {
  local dir
  dir="$(fresh_copy)"
  expect_status "make help" 0 make -C "$dir" help
  expect_output "make help lista pr-merge" "pr-merge"
  expect_status "make -n verify" 0 make -C "$dir" -n verify
  expect_status "make -n verify-full" 0 make -C "$dir" -n verify-full
  expect_status "make -n db-up" 0 make -C "$dir" -n db-up
  local target
  for target in branch commit-check pr task-start task-done setup-github; do
    expect_status "make $target recusa sem argumento" 2 make -C "$dir" "$target"
  done
  expect_output "mensagem de uso" "uso:"
  expect_status "make commit-check aceita mensagem válida" 0 make -C "$dir" commit-check MSG="feat(x): y"
  expect_status "make commit-check recusa inválida" 2 make -C "$dir" commit-check MSG="wip"
}

test_bootstrap_refusals() {
  local dir
  dir="$(fresh_copy)"
  date -u +%Y-%m-%dT%H:%M:%SZ >"$dir/.bootstrap-done"
  expect_status "bootstrap recusa com marcador" 1 bash "$dir/scripts/bootstrap.sh"
  expect_output "mensagem do marcador" "já executado"
  rm "$dir/.bootstrap-done"
  mkdir "$dir/.bootstrap-lock"
  expect_status "bootstrap recusa com lock" 1 bash "$dir/scripts/bootstrap.sh"
  expect_output "mensagem do lock" "lock presente"
  [[ -d "$dir/.bootstrap-lock" ]] && pass "lock alheio preservado" || flunk "lock alheio removido"
  rmdir "$dir/.bootstrap-lock"

  local bin="$WORK_DIR/bin-no-docker"
  mkdir -p "$bin"
  local tool
  for tool in node npm git dirname mkdir rmdir cat; do ln -sf "$(command -v "$tool")" "$bin/$tool"; done
  expect_status "bootstrap recusa sem docker instalado" 1 env PATH="$bin" "$(command -v bash)" "$dir/scripts/bootstrap.sh"
  expect_output "mensagem docker ausente" "docker"
  [[ ! -d "$dir/.bootstrap-lock" ]] && pass "lock removido após falha" || flunk "lock sobrou após falha"
  [[ ! -f "$dir/.bootstrap-done" ]] && pass "marcador ausente após falha" || flunk "marcador criado indevidamente"

  local fake="$WORK_DIR/bin-docker-stopped"
  mkdir -p "$fake"
  for tool in node npm git dirname mkdir rmdir cat; do ln -sf "$(command -v "$tool")" "$fake/$tool"; done
  printf '#!/usr/bin/env bash\nexit 1\n' >"$fake/docker"
  chmod +x "$fake/docker"
  expect_status "bootstrap recusa com docker parado" 1 env PATH="$fake" "$(command -v bash)" "$dir/scripts/bootstrap.sh"
  expect_output "mensagem docker parado" "Docker não está ativo"
  [[ ! -f "$dir/.env" ]] && pass "bootstrap não cria .env antes dos checks" || flunk ".env criado cedo demais"
}

write_fake_gh() {
  local bin="$1"
  mkdir -p "$bin"
  cat >"$bin/gh" <<'SH'
#!/usr/bin/env bash
set -euo pipefail
printf '%s\n' "$*" >>"$FAKE_GH_LOG"
case "${1:-} ${2:-}" in
  "auth status") exit 0 ;;
  "api user") printf 'tester\n'; exit 0 ;;
  "repo view") [[ -d "$FAKE_GH_REMOTE" ]] && exit 0 || exit 1 ;;
  "repo create")
    git init -q --bare -b master "$FAKE_GH_REMOTE"
    git remote add origin "$FAKE_GH_REMOTE"
    exit 0 ;;
esac
if [[ "${1:-}" == "api" && " $* " == *" --input - "* ]]; then
  cat >"$FAKE_GH_BODIES/$(date +%s%N).json"
  exit 0
fi
printf 'chamada inesperada: %s\n' "$*" >&2
exit 1
SH
  chmod +x "$bin/gh"
}

test_setup_github() {
  local dir bin
  dir="$(fresh_copy)"
  bin="$WORK_DIR/bin-gh"
  write_fake_gh "$bin"
  export FAKE_GH_LOG="$WORK_DIR/gh.log" FAKE_GH_REMOTE="$WORK_DIR/remote.git" FAKE_GH_BODIES="$WORK_DIR/bodies"
  mkdir -p "$FAKE_GH_BODIES"
  : >"$FAKE_GH_LOG"
  printf '{}\n' >"$dir/package-lock.json"

  expect_status "setup-github sem argumento" 2 env PATH="$bin:$PATH" bash "$dir/scripts/setup-github.sh"
  expect_status "setup-github recusa nome inválido" 1 env PATH="$bin:$PATH" bash "$dir/scripts/setup-github.sh" "-ruim nome"
  expect_status "setup-github recusa sem bootstrap" 1 env PATH="$bin:$PATH" bash "$dir/scripts/setup-github.sh" meu-repo
  expect_output "mensagem sem bootstrap" "make bootstrap"
  date -u >"$dir/.bootstrap-done"
  git -C "$dir" symbolic-ref HEAD refs/heads/outra
  expect_status "setup-github recusa fora da master" 1 env PATH="$bin:$PATH" bash "$dir/scripts/setup-github.sh" meu-repo
  git -C "$dir" symbolic-ref HEAD refs/heads/master
  rm "$dir/package-lock.json"
  expect_status "setup-github recusa sem lockfile" 1 env PATH="$bin:$PATH" bash "$dir/scripts/setup-github.sh" meu-repo
  printf '{}\n' >"$dir/package-lock.json"

  expect_status "setup-github completo com gh falso" 0 env PATH="$bin:$PATH" bash "$dir/scripts/setup-github.sh" meu-repo --description "teste"
  [[ -f "$dir/.github-setup-done" ]] && pass "marcador criado" || flunk "marcador ausente"
  local subjects
  subjects="$(git -C "$dir" log --format=%s | sort | tr '\n' '|')"
  [[ "$subjects" == "chore: configura qualidade, testes e CI|chore: scaffold do projeto|docs: adiciona instruções do agente, skills, ADRs e prompt inicial|" ]] \
    && pass "3 commits esperados" || flunk "commits inesperados: $subjects"
  git -C "$WORK_DIR/remote.git" rev-parse master >/dev/null 2>&1 && pass "push chegou ao remoto" || flunk "push ausente"
  grep -Fq "repo create tester/meu-repo --public" "$FAKE_GH_LOG" && pass "repo público por padrão" || flunk "visibilidade inesperada"
  grep -Fq -- "--method PATCH repos/tester/meu-repo --input -" "$FAKE_GH_LOG" && pass "PATCH com --input -" || flunk "PATCH ausente"
  grep -Fq -- "--method PUT repos/tester/meu-repo/branches/master/protection --input -" "$FAKE_GH_LOG" && pass "PUT proteção com --input -" || flunk "PUT ausente"
  local bodies_ok=1 body
  for body in "$FAKE_GH_BODIES"/*.json; do python3 -m json.tool "$body" >/dev/null 2>&1 || bodies_ok=0; done
  [[ "$bodies_ok" -eq 1 ]] && pass "corpos JSON válidos" || flunk "JSON inválido"
  grep -Fq '"required_linear_history": true' "$FAKE_GH_BODIES"/*.json && pass "histórico linear" || flunk "sem histórico linear"
  grep -Fq '"enforce_admins": true' "$FAKE_GH_BODIES"/*.json && pass "vale para admin" || flunk "sem enforce_admins"
  expect_status "setup-github recusa segunda execução" 1 env PATH="$bin:$PATH" bash "$dir/scripts/setup-github.sh" meu-repo

  rm "$dir/.github-setup-done"
  expect_status "setup-github idempotente sem marcador" 0 env PATH="$bin:$PATH" bash "$dir/scripts/setup-github.sh" meu-repo
  [[ "$(git -C "$dir" rev-list --count HEAD)" -eq 3 ]] && pass "continua com 3 commits" || flunk "commits duplicados"
}

seed_tasks() {
  local dir="$1" n
  for n in 01 02; do
    printf -- '---\nid: "%s"\nslug: t%s\nstatus: todo\nbranch: ""\npr: ""\n---\n# t%s\n' "$n" "$n" "$n" >"$dir/docs/tasks/$n-t$n.md"
  done
}

test_tasks() {
  local dir
  dir="$(fresh_copy)"
  seed_tasks "$dir"
  expect_status "tasks list" 0 bash "$dir/scripts/tasks.sh" list
  expect_output "list mostra todo" "todo"
  expect_status "tasks next" 0 bash "$dir/scripts/tasks.sh" next
  expect_output "next aponta 01" "01-t01.md"
  expect_status "task-done antes de start recusa" 1 bash "$dir/scripts/tasks.sh" done 1
  expect_status "task start 1" 0 bash "$dir/scripts/tasks.sh" start 1
  grep -q '^status: doing' "$dir/docs/tasks/01-t01.md" && pass "status doing" || flunk "status não mudou"
  grep -q '^branch: "task/01-t01"' "$dir/docs/tasks/01-t01.md" && pass "branch preenchida" || flunk "branch vazia"
  expect_status "start segunda tarefa recusa" 1 bash "$dir/scripts/tasks.sh" start 2
  expect_status "task done 1" 0 bash "$dir/scripts/tasks.sh" done 1
  grep -q '^status: done' "$dir/docs/tasks/01-t01.md" && pass "status done" || flunk "status não virou done"
  expect_status "start tarefa concluída recusa" 1 bash "$dir/scripts/tasks.sh" start 1
  expect_status "start N inválido" 1 bash "$dir/scripts/tasks.sh" start abc
  expect_status "tasks sem comando" 2 bash "$dir/scripts/tasks.sh"
}

test_status() {
  local dir
  dir="$(fresh_copy)"
  expect_status "status em estado inicial" 0 bash "$dir/scripts/status.sh"
  expect_output "status mostra próximo passo" "próximo passo"
  expect_status "status --strict falha com pendências" 1 bash "$dir/scripts/status.sh" --strict
  expect_status "status argumento inválido" 2 bash "$dir/scripts/status.sh" --nope

  seed_tasks "$dir"
  sed -i 's/substitua pelo tipo de sistema desejado/Agenda de salas/' "$dir/docs/BRIEF.md"
  sed -i 's/<preencher>/1/g' "$dir/README.md"
  date -u >"$dir/.bootstrap-done"
  date -u >"$dir/.github-setup-done"
  mkdir -p "$dir/.claude/skills/impeccable"
  printf '# adr\n' >"$dir/docs/adr/0001-x.md"
  printf '# p\n' >"$dir/PRODUCT.md"
  printf '# d\n' >"$dir/DESIGN.md"
  printf '# s\n' >"$dir/docs/SPEC.md"
  sed -i 's/^status: todo/status: done/' "$dir"/docs/tasks/0[0-9]-*.md
  (cd "$dir" && bash scripts/install-hooks.sh >/dev/null)
  git init -q --bare -b master "$WORK_DIR/status-remote.git"
  git -C "$dir" remote add origin "$WORK_DIR/status-remote.git"
  git -C "$dir" add -A
  git -C "$dir" commit -q --no-verify -m "chore: estado de teste"
  git -C "$dir" push -q -u origin master
  expect_status "status em estado completo" 0 bash "$dir/scripts/status.sh"
  expect_output "etapa 5 ok" "[ok]    5. skill de design"
  expect_output "etapa 12 ok" "tarefas concluídas (2/2)"
  expect_output "etapa 13 ok" "[ok]   13. master limpa e sincronizada"
  expect_status "status --strict passa quando nada pendente" 0 bash "$dir/scripts/status.sh" --strict

  printf 'x\n' >"$dir/sujeira.txt"
  expect_status "status --strict falha com master suja" 1 bash "$dir/scripts/status.sh" --strict
}

test_hooks() {
  local dir
  dir="$(fresh_copy)"
  (cd "$dir" && bash scripts/install-hooks.sh >/dev/null)
  [[ -x "$dir/.git/hooks/pre-commit" && -x "$dir/.git/hooks/commit-msg" ]] && pass "hooks instalados" || flunk "hooks ausentes"
  git -C "$dir" add -A
  expect_status "pre-commit bloqueia master" 1 git -C "$dir" commit -m "chore: x"
  expect_output "mensagem de bloqueio" "bloqueado"
  git -C "$dir" switch -q -c feat/x
  printf 'wip\n' >"$WORK_DIR/msg-invalid.txt"
  expect_status "commit-msg recusa mensagem inválida" 1 bash "$dir/.git/hooks/commit-msg" "$WORK_DIR/msg-invalid.txt"
  expect_status "commit-msg aceita mensagem válida" 0 bash "$dir/.git/hooks/commit-msg" "$WORK_DIR/msg.txt"
}

main() {
  test_commit_validator
  test_check_comments
  test_makefile
  test_bootstrap_refusals
  test_setup_github
  test_tasks
  test_status
  test_hooks
  printf '\n%d verificações, %d falhas\n' "$CHECKS" "$FAILURES"
  [[ "$FAILURES" -eq 0 ]]
}

main
