---
name: design-round
description: Run a design round - look at the screen as it is, draw the options in a design/NN-*-variants.html page with a button per option, and let Albert pick with the option selector. Use when asked to design, redesign, rethink or retouch a screen or a piece of the app, or to "draw options".
---

# A design round

1. **Look at the app as it is**, on a phone if there is one, and the code
   behind it. For the first screens there is nothing to look at: go to 2.
2. **Think it through** against the rules in `CLAUDE.md`. On a sudoku
   that means the board's states first: given and entered digits, notes, selection, its row, column
   and box, same digit, conflict, finished.
3. **Draw the options** in `design/NN-<step>-variants.html`, NN the next free number (with parallel
   agents, the orchestrator hands them out). It is an HTML page that
   draws the screen inside a phone frame, with the values of the app's theme and a real, valid puzzle.
   Draw only what the app's stack can build.
   In English, with a bottom bar:
   - one numbered row per open decision (1, 2, 3...), one lettered button per option (A, B, C...),
     the recommended one marked ★, every decision switchable live;
   - rows that only change the preview (phone size, board state, light or dark) carry no number or letter;
   - the choice in the URL (`?v=b&w=360`), read by the page's script.
   Screenshot every option (`node tools/drive.js --page <page> --url "?v=a,?v=b"`), the
   phone drawn at 360 and 430 wide, and fix what's broken before reporting.
4. **Propose with the option selector**, never plan mode. Open the page (`xdg-open <path>`), name its
   file in the question, start each question with one line on what is being chosen. Options keep the
   page's letters, recommended first. If Albert likes none, draw a second round (`NNb`) with what he
   did pick fixed in place. Only purely technical choices may be asked without a page.
5. **Build what was decided**, note the decision and its date in `design/decisions.md` (create it the
   first time), delete the variants page without committing it, and close with `/finish`.
