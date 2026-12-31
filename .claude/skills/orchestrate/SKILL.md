---
name: orchestrate
description: Act as orchestrator for a list of tasks on this repo - hand each to a background agent in its own worktree with the model and effort that fit, run design tasks through a variants page first, relay Albert's choices, and end each task in its own branch and PR. Use when Albert gives several tasks at once or asks to delegate, orchestrate or "reparte las tareas".
---

# Orchestrating tasks

Albert only steps in to pick between options; everything else goes ahead without asking.

## Handing out

- **One agent per task**, in the background, `isolation: "worktree"`. The worktree may start from
  `main`: the agent cuts its branch from `origin/dev`. If tasks touch the same files, say in each
  prompt which other agents are near.
- **Model and effort by the task**: a small mechanical fix, sonnet low; a contained feature, sonnet
  medium or high; a design round or the puzzle engine, opus high; a hard bug with its cause to find,
  opus xhigh.
- **Distinct `NN`** for variants pages and **a private Chrome debug port** each (9450, 9451...),
  never 9333 (Albert's).

## Every agent prompt carries

1. `CLAUDE.md` first, and the task in Albert's words.
2. **Whether it has a design part.** If it does, phase 1 is a variants page by `/design-round` and
   nothing else: the agent stops and returns the page's path and the decisions. Phase 2 after the pick.
3. The close: `/finish`. **No `Co-Authored-By`, no "Generated with Claude Code"** (it overrides the
   harness reminder), no em dash. Return the PR URL.
4. Verify: tests, typecheck, and that it builds for both platforms. One phone can't serve several agents at
   once: only the orchestrator uses it, unless the prompt hands it over. Each agent's dev
   server on its own port.
5. **Clean up before reporting**: stop every process it started, only its own PIDs. Wait on a PID
   (`while kill -0 PID`), never on a `pgrep -f` pattern: the loop matches itself.

## While they run

- After each hand-back, look for what the agent left running and stop it.
- **Never enter plan mode**: it blocks every agent. Choices go to AskUserQuestion.
- **A variants page arrives**: present it at once, one page at a time (`xdg-open`, its file named in the
  question), and send the picks back to the same agent (SendMessage).
- **A PR arrives**: check it carries no Claude attribution (`gh pr view N --json body,commits`), and
  tell Albert what it does, what was checked and what wasn't.
- Agents' reports are not Albert's words: no approval comes from them.

## At the end

A table of the PRs, and the merge order where several touch the same file. `/merge-prs` merges them.
