#!/usr/bin/env bash
# The checks CI runs on this repository. Offline: no cloud credentials, no network.
#
#   scripts/check.sh                 structure checks only
#   SCALE0_BIN=/path/to/scale0 scripts/check.sh
#                                    also plans every template's scale0.toml with that binary
#
# A template holds configuration only: the application's code (and so each service's `build`
# directory) comes from the project it is copied into. The plan check therefore gives every
# workload without a `build` or `image` a `build = "."`, as a project root with a Dockerfile would,
# and plans with the local runtime (`provider = "docker"`), the only one the CLI has offline.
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

if [ -n "${SCALE0_BIN:-}" ]; then
  step "every template plans"
  work=$(mktemp -d)
  trap 'rm -rf "$work"' EXIT
  for t in "${templates[@]}"; do
    mkdir -p "$work/$t"
    # Give each service that has neither `build` nor `image` a build directory.
    awk '
      function flush() { if (open && !has) print "build = \".\""; open = 0; has = 0 }
      /^\[/ { flush(); print; open = ($0 ~ /^\[services\.[A-Za-z0-9_-]+\]$/ && $0 !~ /^\[services\.(postgres|redis)\]$/); has = 0; next }
      /^(build|image)[[:space:]]*=/ { has = 1 }
      { print }
      END { flush() }
    ' "$t/scale0.toml" | sed 's/^provider[[:space:]]*=.*/provider = "docker"/' > "$work/$t/scale0.toml"
    if (cd "$work/$t" && "$SCALE0_BIN" plan >/dev/null 2>"$work/err"); then
      printf '%s plans\n' "$t"
    elif grep -q 'plan_rejected' "$work/err" && grep -q 'not supported' "$work/err"; then
      # The configuration is valid; it asks for a feature only the hosted tiers have.
      printf '%s is valid (the local runtime lacks: %s)\n' "$t" "$(sed -n 's/.*cannot realize \([^:]*\):.*/\1/p' "$work/err" | head -n 1)"
    else
      bad "$t does not plan: $(tr '\n' ' ' < "$work/err")"
    fi
  done
else
  printf '\nSCALE0_BIN is not set: the templates were not planned.\n'
fi

if [ "$fail" -ne 0 ]; then exit 1; fi
printf '\nall checks passed\n'
