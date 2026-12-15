#!/usr/bin/env bash
# PreToolUse(Bash). Exit 2 blocks the call and feeds the reason back to Claude.
#  1. Keeps huge outputs (node_modules, build output) out of context.
#  2. Keeps main clean: commits and pushes need a feature branch; --no-verify is refused.
cmd=$(jq -r '.tool_input.command // ""')

# Recursive scans of heavy trees need an explicit exclude. Segments are split on ; & | so a
# later command in the same line does not count as part of the scan.
if grep -qE '(^|[;&|] *)(grep|find|ls|cat|tree|rg)[^|;&]*(node_modules|/dist\b)' <<<"$cmd" \
  && ! grep -q -- '--exclude' <<<"$cmd"; then
  echo "Blocked: scans node_modules or dist. Narrow the path or add --exclude-dir." >&2
  exit 2
fi

if grep -qE 'git (commit|push)( |$)' <<<"$cmd"; then
  if [ "$(git branch --show-current 2>/dev/null)" = main ]; then
    echo "Blocked: on main. Create a feature branch first (never commit to main)." >&2
    exit 2
  fi
fi

if grep -qE 'git (commit|push)( |$).*--no-verify' <<<"$cmd"; then
  echo "Blocked: --no-verify skips hooks. Fix the failing check instead." >&2
  exit 2
fi
exit 0
