#!/usr/bin/env bash
# Trava do `make deploy`: só publica uma versão marcada com tag, enviada ao GitHub e diferente da
# que está no ar. Uso: check-deploy.sh <bucket>
set -euo pipefail

fail() { echo "Deploy bloqueado: $1" >&2; exit 1; }

bucket="${1:?uso: check-deploy.sh <bucket>}"
cd "$(git rev-parse --show-toplevel)"

[ -z "$(git status --porcelain)" ] || fail "há mudanças sem commit. Use /release."

version="$(node -p "require('./frontend/package.json').version")"
tag="v$version"

git tag --points-at HEAD | grep -qxF "$tag" || fail "o commit atual não tem a tag $tag. Use /release."

# Tag anotada aparece como "<ref>^{}" apontando para o commit; a leve, só como "<ref>".
remote="$(git ls-remote origin "refs/tags/$tag" "refs/tags/$tag^{}")" || fail "não foi possível consultar o GitHub."
[ "$(printf '%s\n' "$remote" | tail -n1 | cut -f1)" = "$(git rev-parse HEAD)" ] \
  || fail "a tag $tag não está no GitHub neste commit. Rode: git push origin $tag"

# `aws s3 ls` sai com 1 quando o arquivo não existe; qualquer outro código é falha de acesso.
status=0
aws s3 ls "s3://$bucket/version.txt" >/dev/null || status=$?
case "$status" in
  0)
    live="$(aws s3 cp "s3://$bucket/version.txt" -)" || fail "não foi possível ler a versão publicada."
    [ "$live" != "$version" ] || fail "a versão $version já está no ar. Crie uma nova com /release."
    ;;
  1) live="nenhuma" ;;
  *) fail "não foi possível consultar o bucket $bucket." ;;
esac

echo "Deploy liberado: $version (no ar: $live)"
