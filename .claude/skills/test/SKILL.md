---
name: test
description: Run the typecheck, unit tests and production build that the current change affects (the arodoo website). Use when asked to test, verify or check a change.
allowed-tools: Agent, Bash(.claude/tools/test-changed.sh:*)
---
Delegate to the **tester** agent (haiku) so test output stays out of the main context.

1. Launch the **tester** agent with the base branch (default `main`). It runs `.claude/tools/test-changed.sh`, which scopes the checks to what changed.
2. Report the PASS and FAIL lines. For a failure, include the file and line from the agent's report.
