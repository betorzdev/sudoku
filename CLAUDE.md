# Ferdoku: project instructions

**Ferdoku**, a sudoku app for phones, Android and iOS, made for Fermina, Albert's grandmother: **simplicity
comes first**. Expo and TypeScript. `npm start` (open it with Expo Go), `npm test`, `npm run typecheck`.
Expo changes with every release: read `https://docs.expo.dev/llms.txt` before using one of its APIs, and
add its packages with `npx expo install`.

## Rules

- **Simplicity decides every doubt**: fewer things, bigger. The app opens on the game where it was left; big
  digits and buttons; no hidden gestures, no modes that can confuse, nothing lost by a wrong tap. Left out:
  timer, statistics, variants, accounts, ads.
- **Android and iOS**: nothing that works only on one without a way round for the other. Development is
  on Linux, so there is no iOS simulator: iOS is seen on an iPhone and built in the cloud.
- **The puzzle logic is kept apart from the interface**, in `src/engine/`, so its tests run with no device.
  Every puzzle has exactly one solution, and a test proves it. No level needs notes or guesses.
- **What the screen decides is kept apart from the components**: `src/screen/` says how each cell looks, what
  the line above the board says and where everything fits, with tests; `src/components/` only draws it.
- **The game is saved on the phone after every move**, with nothing to save or confirm: `src/useGame.ts`
  owns it, `src/storage/` reads and writes it. If the saved shape changes, raise its `VERSION`.
- **Every colour, size and spacing value comes from `src/theme.ts`.** No loose values.
- **Every visible string goes through `src/strings.ts`**, never written inside a component.
- **Accessibility**: text at 4.5:1, control borders at 3:1; colour is never the only signal; touch
  targets of 44 pt on iOS and 48 dp on Android wherever the board allows it; labels for TalkBack and
  VoiceOver; nothing under the notch or the gesture bar.
- **The repo is in English**: code, comments, docs and commits.

`design/decisions.md` holds what has been chosen and what waits for a later version.

## Taste (Albert's, from his other projects)

- Not the look of an AI template, and not boring either: an identity of its own.
- A control is understood at first sight, with almost no words. Compact controls.
- No generic emojis, no "What's new" banners.
- Every design decision goes through a page with its options drawn (`/design-round`).

## Tools

- `node tools/drive.js`: screenshots of the design variants pages in headless Chrome (options in its
  header). The app itself is seen on a phone.
- `tools/release.sh`: builds the Android app, signs it and installs it on the phone plugged in, over the one it
  had. With `--publish`, from an up to date `dev`, it also makes the GitHub release that the README's QR opens.
  The signing key is in `~/Android/ferdoku-signing`, never in the repo: losing it means no more updates.
  The JDK and the Android SDK live in `~/Android`, `adb` in `~/Android/Sdk/platform-tools`.
- `tools/web.sh`: builds the web version, for an iPhone without the App Store, and publishes it from an up to date
  `dev` to the `gh-pages` branch (https://betorzdev.github.io/sudoku/). `--build` only builds it, in `dist/web`.
  It is the same app: what a browser does another way is in a `.web.ts` file beside the usual one, imported
  without its extension, and the page itself in `public/`.
- `node tools/icons.js`: makes the icon and splash PNGs from `assets/icon.svg`. Change the drawing there, never
  the PNGs.
- Albert's Android is a Galaxy S23 Ultra, USB debugging on, with three-button navigation. It locks by PIN after
  a minute: ask for it to be unlocked. **Every new version of the app merged into `dev`
  is published and installed on it.**

## When you finish

`/finish`. It ends in a branch and a PR to `dev` with only Albert as author; the `commit-msg` hook rejects a
Claude co-author (once per clone: `git config core.hooksPath .githooks`). The other skills:
`/design-round`, `/orchestrate`, `/merge-prs`.
