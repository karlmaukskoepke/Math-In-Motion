# Math in Motion: working rules for Claude Code

Karl's standing rules (from `BUILD-SNOW-1A4-LEVELS-FIT-AXES-SHIP.md`, Section 1). They replace every earlier "branch only, wait for Karl's OK" line in older SPEC and BUILD docs.

## Shipping
- **Commit and push straight to `main`.** No long-lived branches, no waiting for approval before a push.
- **Run the checks first.** Before every push: `node snowModel.test.mjs` (must end with `0 failure(s)`) and the browser checks the build doc lists (1366x768, dark and light, no scroll, no console errors, text at least 16 px). Fix anything that fails before pushing.
- **Hide unfinished work behind `?dev=1`.** A mode appears in the header only when it is complete and tested.
- **Restore point:** `fb5f658` is the version that was live before the 1A.4 ship (tag `snow-1a-stable`; the cloud sandbox could not push tags, so the tag may exist only locally). To restore: `git checkout fb5f658 -- snow-challenge.html snowModel.js`.
- **After each push:** wait for GitHub Pages, open the live page and confirm the new commit is serving (no errors, the modes load).

## Ending a build
- End each build with a **review checklist link** (test links for each level and state; see `snow-review.html`) and a **handoff summary**: what changed, the numbers the doc asked for, every constant created, and every decision the doc did not cover.

## Docs
- Keep the design-chat docs (`SPEC-*.md` and `BUILD-*.md`) in the repo root. When two docs disagree, the newer BUILD doc wins.

## Snow Challenge layout of the code
- `snowModel.js`: pure logic (no DOM), loaded by the page and `require()`d by the tests. Generators, grading and scoring live here so they can be tested.
- `snowModel.test.mjs`: the model tests (`node snowModel.test.mjs`).
- `snow-challenge.html`: the page (all modes, scene, chart). Test hooks are URL parameters, listed at the top of its script.
