---
name: ship
description: Commit the finished change on a feature branch, open the PR into main with test results, then merge it and return to main. Use only when the user asks to ship, commit + PR + merge, or land a change.
disable-model-invocation: true
allowed-tools: Agent, Bash(git:*), Bash(gh:*), Bash(.claude/tools/test-changed.sh:*)
---
Merging into main is outward-facing. Run this only on the user's explicit request.

1. **Branch.** `git branch --show-current`. On `main`, create `feat/<slug>` or `chore/<slug>` with `git switch -c`.
2. **Test.** Run the **test** skill. Stop on any failure.
3. **Review.** Run the **reviewer** agent (Opus) for dependency, build or deployment changes, deletions, or any change Haiku made. Fix or explain every finding before you commit.
4. **Commit.** Stage the files of this change by name (`git add <paths>`), never `git add -A`. Check with `git diff --cached --stat`. Commit with a message of the form `<area>: <what and why>`, body optional, ending with:
   ```
   Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>
   ```
5. **PR.** Run the **gh-pr** skill. It pushes the branch and opens the PR with the test results in the body.
6. **Merge.** `gh pr merge <url> --merge --delete-branch`. Report the merge commit.
7. **Sync.** `git switch main && git pull --ff-only`. Report the final `git log --oneline -1`.

If any step fails, stop at that step and report it. Do not force-push or bypass checks.
