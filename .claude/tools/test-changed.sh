#!/usr/bin/env bash
# Runs the checks the current change can affect. Prints one PASS/FAIL line per check and, for
# failures only, the last 40 lines of output. Usage (from the repo root): .claude/tools/test-changed.sh [base]
# base defaults to main; committed, staged, unstaged and untracked files all count as changed.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 1
base=${1:-main}

changed=$({ git diff --name-only "$base"...HEAD 2>/dev/null; git diff --name-only HEAD; git ls-files --others --exclude-standard; } | sort -u)
if [ -z "$changed" ]; then
  echo "No changes against $base."
  exit 0
fi

log=$(mktemp)
trap 'rm -f "$log"' EXIT
fail=0

# run NAME COMMAND... : quiet on success, prints the log tail on failure.
run() {
  local name=$1
  shift
  if "$@" >"$log" 2>&1; then
    echo "PASS $name"
  else
    echo "FAIL $name"
    tail -40 "$log"
    fail=1
  fi
}

# The site lives at the repository root: its code, content, static files and build config.
if grep -qE '^(src/|content/|public/|package(-lock)?\.json$|astro\.config\.mjs$|vitest\.config\.ts$|tailwind\.config\.mjs$|tsconfig[^/]*\.json$)' <<<"$changed"; then
  run "typecheck" npm run typecheck
  run "unit tests" npm run test
  run "production build" npm run build
fi

if grep -q '^\.github/workflows/' <<<"$changed"; then
  run "workflow YAML syntax" bash -c 'shopt -s nullglob; for f in .github/workflows/*.yml .github/workflows/*.yaml; do npx --yes yaml@2.9.1 valid <"$f" || exit 1; done'
fi

if grep -q '^\.claude/' <<<"$changed"; then
  run "claude hooks/tools syntax" bash -c 'for f in .claude/hooks/*.sh .claude/tools/*.sh; do bash -n "$f" || exit 1; done'
fi

exit $fail
