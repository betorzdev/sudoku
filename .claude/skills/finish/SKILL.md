---
name: finish
description: Close a piece of work on this repo - run the tests, check the app on a device, update the docs, open the branch and PR, and suggest keeping anything learned. Use when the work is done, before handing back, or when asked to wrap up.
---

# Finishing

Look at what changed first: `git status` and `git diff --stat` (Albert commits between turns, so
don't trust memory).

1. **Tests.** The test and typecheck commands in `CLAUDE.md`.
2. **The app.** If a screen changed, see it running on a phone. Say plainly in the PR which of Android
   and iOS was seen and which wasn't.
3. **Docs.** `CLAUDE.md` and any other doc, if what it says has changed.
4. **Style pass on the diff.** No em dash anywhere. Repo text in English. No loose colours or
   sizes outside the theme file.
5. **Branch, commit and PR.** Branch off `dev` with the conventional prefix that fits (`feat/`,
   `fix/`, `refactor/`, `docs/`, `chore/`, `perf/`, `test/`), one commit with a brief message
   (lowercase, one line, about 50 characters), push, and `gh pr create --base dev` with an English
   body that carries the detail. Only Albert appears: no `Co-Authored-By`, no "Generated with
   Claude Code" (the `commit-msg` hook rejects both in a commit; the PR body is on you). Don't commit design
   variants pages; delete them once their step is built. With no remote yet, stop at the commit
   and say so.
6. **Keep what was learned.** A correction Albert had to repeat, a routine done by hand more than
   once, a rule nobody wrote down: propose it with the option selector (a skill, a memory, a
   CLAUDE.md rule, a hook). If there's nothing, skip this step without mentioning it.
