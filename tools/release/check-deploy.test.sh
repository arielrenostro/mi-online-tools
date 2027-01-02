#!/usr/bin/env bash
# Testa a trava em um repositório temporário, com um `aws` falso. Não acessa a AWS nem o GitHub.
set -uo pipefail
script="$(cd "$(dirname "$0")" && pwd)/check-deploy.sh"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
export GIT_CONFIG_GLOBAL=/dev/null

mkdir "$tmp/bin"
cat > "$tmp/bin/aws" <<'AWS'
#!/usr/bin/env bash
[ -n "${AWS_BROKEN:-}" ] && exit 255
[ -n "${LIVE:-}" ] || exit 1
[ "$2" = cp ] && echo "$LIVE"
exit 0
AWS
chmod +x "$tmp/bin/aws"; export PATH="$tmp/bin:$PATH"

git init -q --bare "$tmp/origin.git"
git init -q "$tmp/repo"; cd "$tmp/repo"
git remote add origin "$tmp/origin.git"
mkdir frontend; echo '{"version":"1.0.0"}' > frontend/package.json
git add -A; git commit -qm init

failures=0
expect() { # <nome> <código esperado> [VAR=valor...]
  local name="$1" want="$2"; shift 2
  env "$@" "$script" bucket >/dev/null 2>&1; local got=$?
  if [ "$got" = "$want" ]; then echo "ok   $name"; else echo "FAIL $name (saiu $got)"; failures=1; fi
}

expect "sem tag" 1
git tag -a v1.0.0 -m v1.0.0
expect "tag não enviada" 1
git push -q origin HEAD v1.0.0
expect "primeiro deploy" 0
expect "versão já no ar" 1 LIVE=1.0.0
expect "versão nova" 0 LIVE=0.9.0
expect "bucket inacessível" 1 AWS_BROKEN=1
echo x > solto
expect "mudança sem commit" 1
exit "$failures"
