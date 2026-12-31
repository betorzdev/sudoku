---
name: merge-prs
description: Review and merge the open PRs against dev one at a time - bring dev into each branch, resolve conflicts, check it, show the app, explain it to Albert, and squash-merge only on his green light. Use when asked to merge, review or go through the pending PRs ("vamos a mergear las PRs").
---

# Merging the pending PRs

Nothing is merged without Albert's green light for that PR.

`gh pr list --state open` first. Those that touch nothing shared go first; those that touch the same
files, the deepest change first. Say the order once, at the start.

For each PR:

1. **Switch**: `git checkout <branch> && git pull`, and read its body and files.
2. **Bring dev in**: if it conflicts or is behind, `git merge --no-edit dev`, keeping both sides'
   intent. Look for what merges clean but breaks (a name the other PR removed).
3. **Check**: the tests and the typecheck (`CLAUDE.md`), reinstalling first if the dependencies changed. Commit the merge and push.
4. **Show it**: run the app from the branch, for Albert to open on the phone, and say which screen to look at.
5. **Explain it in Spanish**, in plain words: what it changes, the conflicts resolved, what was checked
   and what wasn't, where to look. End with "¿Luz verde o cambio algo?".
6. **On his answer**: green light, `gh pr merge N --squash --delete-branch`, `git checkout dev && git
   pull`, next PR. A bug: find its cause, fix it on the branch with a test that fails without the fix,
   show it again. A design doubt: `/design-round`, whose result goes into the same PR.
