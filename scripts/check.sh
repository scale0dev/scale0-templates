#!/usr/bin/env bash
# The checks CI runs on this repository. No cloud credentials.
#
#   scripts/check.sh                              structure checks only
#   SCALE0_ENGINE=/path/to/scale0 scripts/check.sh
#                  also holds every template to the official rules, as that checkout reads them
#
set -euo pipefail
cd "$(dirname "$0")/.."

fail=0
bad() { printf 'check: %s\n' "$*" >&2; fail=1; }
step() { printf '\n==> %s\n' "$*"; }

step "every template has a config, a license and no secrets"
templates=()
for dir in */; do
  dir=${dir%/}
  [ -f "$dir/scale0.toml" ] && templates+=("$dir")
done
[ "${#templates[@]}" -gt 0 ] || bad "no template found (a template is a directory with a scale0.toml)"
for t in "${templates[@]}"; do
  grep -qE '^name[[:space:]]*=' "$t/scale0.toml" || bad "$t/scale0.toml has no name"
  grep -qE '^provider[[:space:]]*=' "$t/scale0.toml" || bad "$t/scale0.toml has no provider"
  grep -qE '^\[services\.' "$t/scale0.toml" || bad "$t/scale0.toml has no service"
  grep -qE "^name[[:space:]]*=[[:space:]]*\"$t\"" "$t/scale0.toml" || bad "$t/scale0.toml: name must be the directory name ($t)"
done
[ -f LICENSE ] || bad "LICENSE is missing"
if git grep -nEI -e 'AKIA[0-9A-Z]{16}' -e '-----BEGIN [A-Z ]*PRIVATE KEY-----' -e 'arn:aws:[a-z0-9-]+:[a-z0-9-]*:[0-9]{12}:' -- . ':(exclude)scripts/check.sh' >/dev/null 2>&1; then
  bad "something that looks like a credential is committed"
fi

step "metadata files are valid JSON"
for f in */.scale0/template.json; do
  [ -e "$f" ] || continue
  if command -v node >/dev/null 2>&1; then
    node -e 'const t=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));for(const k of ["slug","name","description"])if(typeof t[k]!=="string"||!t[k])throw new Error("missing "+k)' "$f" \
      || bad "$f is not valid template metadata"
  else
    printf 'node not found: %s not parsed\n' "$f"
  fi
  slug=$(sed -n 's/.*"slug"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$f" | head -n 1)
  [ "$slug" = "$(basename "$(dirname "$(dirname "$f")")")" ] || bad "$f: slug must be the directory name"
done

step "monitors parse"
for f in monitors/*.yaml; do
  [ -e "$f" ] || continue
  grep -qE '^[a-z_]+:' "$f" || bad "$f does not look like YAML"
  if grep -q $'\t' "$f"; then bad "$f has a tab (YAML forbids them)"; fi
done

if [ -n "${SCALE0_ENGINE:-}" ]; then
  step "every template keeps the official rules"
  SCALE0_TEMPLATES="$(pwd -W 2>/dev/null || pwd)" cargo test --manifest-path "$SCALE0_ENGINE/Cargo.toml" \
    -p scale0-template --test template tpl010 || bad "a template breaks the rules"
else
  printf '\nSCALE0_ENGINE is not set: the official rules were not checked.\n'
fi

if [ "$fail" -ne 0 ]; then exit 1; fi
printf '\nall checks passed\n'
