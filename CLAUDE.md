# Sudoku: project instructions

A sudoku app for phones, Android and, if possible, iOS. The likely stack is **React Native**; nothing is
built yet. This file and `.claude/skills/` came from pharloom-calculator, with only what holds here.
Once the app exists, write its commands down here (run, test, typecheck).

## Rules

- **Android and iOS**: nothing that works only on one without a way round for the other. Development is
  on Linux, so there is no iOS simulator: iOS is seen on an iPhone and built in the cloud.
- **The puzzle logic is kept apart from the interface**, so its tests run with no device. Every puzzle
  has exactly one solution, and a test proves it.
- **Every colour, size and spacing value comes from one theme file.** No loose values.
- **Every visible string goes through one place**, never written inside a component.
- **Accessibility**: text at 4.5:1, control borders at 3:1; colour is never the only signal; touch
  targets of 44 pt on iOS and 48 dp on Android wherever the board allows it; labels for TalkBack and
  VoiceOver; nothing under the notch or the gesture bar.
- **The repo is in English**: code, comments, docs and commits.

## Taste (Albert's, from his other projects)

- Not the look of an AI template, and not boring either: an identity of its own.
- A control is understood at first sight, with almost no words. Compact controls.
- No generic emojis, no "What's new" banners.
- Every design decision goes through a page with its options drawn (`/design-round`).

## Tools

- `node tools/drive.js`: screenshots of the design variants pages in headless Chrome (options in its
  header). The app itself is seen on a phone.
- Albert's Android is a Galaxy S23 Ultra, USB debugging on; `adb` isn't installed (Google's
  platform-tools zip in the scratchpad works). It locks by PIN after a minute: ask for it to be unlocked.

## When you finish

`/finish`. It ends in a branch and a PR to `dev` with only Albert as author; the `commit-msg` hook rejects a
Claude co-author (once per clone: `git config core.hooksPath .githooks`). The other skills:
`/design-round`, `/orchestrate`, `/merge-prs`.
