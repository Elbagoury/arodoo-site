---
name: gh-pr
description: Open a GitHub pull request into main for the current feature branch, with the test results in the body. Use when asked to open, create or raise a PR.
allowed-tools: Agent, Bash(git:*), Bash(gh pr create:*), Bash(gh pr view:*), Bash(.claude/tools/test-changed.sh:*)
---
1. `git branch --show-current`. If it is `main`, stop: switch to a feature branch first (`feat/<slug>` or `chore/<slug>`). Never open a PR from main.
2. Make sure the change is committed: `git status --short` must show no uncommitted changes to tracked files. Do not include files you did not create.
3. Run the **test** skill. If anything fails, stop and report; do not open the PR.
4. For a change to dependencies, build or deployment configuration, or a deletion, run the **reviewer** agent (Opus) first and fix or explain each finding.
5. `git log --oneline main..HEAD` and `git diff --stat main...HEAD`. Read the full diff only when the summary does not explain the change.
6. `git push -u origin HEAD`.
7. Create the PR with a title under 70 characters (imperative) and a body with the summary bullets, the test results from step 3, and the attribution line:
   ```
   gh pr create --base main --title "<title>" --body "$(cat <<'EOF'
   ## Summary
   - <what changed and why, one bullet per point>

   ## Test plan
   - [x] `.claude/tools/test-changed.sh` — <PASS/FAIL per check>

   🤖 Generated with [Claude Code](https://claude.com/claude-code)
   EOF
   )"
   ```
8. Print the PR URL only.
