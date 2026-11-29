# BUILD: Snow Challenge 1A.4 (more pieces per level, graphs sized to their data, final fixes, ship to main)

For Claude Code. Written 11/28/2026 after Karl reviewed the Phase A to C branch (`claude/nifty-bardeen-qsuh5m`, commit 5096ef4). Builds on `BUILD-SNOW-1A3-COLOR-STORY-AND-NEW-MODES.md`, `BUILD-SNOW-1A2-OVERLAY-DAYNIGHT-GRASS.md` and `SPEC-SNOW-CHALLENGE-V2.md`. Where this doc disagrees with those, this doc wins.

## Prompt to paste into Claude Code

> Read BUILD-SNOW-1A4-LEVELS-FIT-AXES-SHIP.md. Do Sections 2 to 5, run the checks in Section 7, then ship to main as Section 1 says. Report your plan first, in particular the level and piece counts (Section 3), how you will fit the axes to the data (Section 4), and the story size at 5 pieces. Karl's standing rule: always commit straight to main.

## 1. Standing workflow (replaces "branch only, wait for Karl's OK")

- **Karl ALWAYS wants commits straight to main.** No long-lived branches and no waiting for approval before a push. This replaces every earlier "keep it on the branch / do not push to main until Karl says OK" line in the 1A.2, 1A.3 and spec docs.
- Because main is live for students, protect it in other ways:
  - Run the model tests and the browser checks (Section 7) before every push. If anything fails, fix it first.
  - **Unfinished work stays hidden** behind `?dev=1` (a mode appears in the header only when it is complete).
  - **Tag the current main (`fb5f658`) as `snow-1a-stable` before the first push of this work**, so one command can restore the version that was live.
  - After each push, wait for GitHub Pages, then open the live page and confirm the new commit is serving (no errors, the modes load).
- **Add a `CLAUDE.md` to the repo** (you offered earlier; the answer is yes) recording the standing rules: commit and push straight to main; run the checks first; hide unfinished work behind `?dev=1`; end each build with a review checklist link and a handoff summary; keep the design-chat docs (`SPEC-` and `BUILD-`) in the repo.
- **Ship plan for this build:** apply the changes below on top of the Phase A to C work, run the checks, then merge that work into main in one push. Everything in this build is "final touches" before that ship; Karl wants it live.

## 2. Fixes from Karl's review (do these first)

1. **Match the Story, difference panel colors.** On the graph, the student's chosen story is the colored line and the given graph is ink. The panel currently has them reversed ("YOUR STORY" with the white swatch, "THE GRAPH" with the pink). The swatches, staircases and labels in the panel must match the plot in every mode: in Match the Forecast, the student's graph is ink and the story is colored; in Match the Story, the student's story is colored and the given graph is ink. Add a test or a screenshot check for each mode.
2. **The measuring inset is too big.** Show it as a **slim stake strip (about 90 px wide)** in Explorer and before a pick. When the chosen graph overlays it, widen it to fit the overlay (Section 4 makes the overlay narrower). Animate the change (instant with reduced motion). Keep 16 px per inch. In the day scene, lighten the dark green backdrop behind the snow so the inset does not read as a heavy block.
3. **Wasted space in Match the Forecast.** Section 4 fixes most of it (bigger cells from fitting the axes). Use any leftover vertical space for the story text, and keep the whole group vertically balanced, not stuck at the top and bottom edges.

## 3. More pieces, from the start

Karl: one piece is too easy and too few. Two parts at the start, then three, then four to five.

- **New ladder (Match the Forecast, Match the Story, Draw the Forecast):**

| Level | Pieces |
|---|---|
| 1 | 2 |
| 2 | 3 |
| 3 | 4 |
| 4 | 5 (top level) |

- Level-up stays as built: 3 first-try wins in a row moves up a level; a wrong first pick resets that count and never drops a level. Medals (3, 5, 10 in a row) stay independent of levels. Update `MAX_LEVEL` and every place that assumed levels equal pieces from 1 to 3. Each mode keeps its own level.
- **Level 1 is not trivial.** With two pieces, never generate two flat (cloudy) pieces, and make at least one piece snow or melt. Don't generate two adjacent pieces that are identical in weather and rate (they would merge into one line).
- **Feasibility at 5 pieces.** 5 pieces in 12 hours and 0 to 15 inches is tight: rates like "1 inch every 3 hours" need runs of 3 hours or more. The generator should favor short-run rates at 4 and 5 pieces, and stay within `[0, MAX_DEPTH]` and `MAX_HOURS`. Update the 5,000-seed tests: piece counts per level, the percentage of forecasts that make a round at each level (report it), and that every distractor still satisfies its rules (distinct graphs, same end hour in Match the Forecast, valid depths).
- **Story text at 4 and 5 pieces** will be long. Let the story's font scale down to a floor (not below about 1.15× the base size) as it gets longer, and report the story's height at Level 4. Karl wants it large, so use the extra room from Section 4 to keep it as large as possible.
- **Saved data:** old levels meant 1, 2, 3 pieces. If anyone has a saved level from before, treat it as the same level number (it now means more pieces). Say if you see a problem with that.
- Explorer's cap on pieces stays at 3 for now unless raising it is trivial and fits without scrolling. If you raise it, report the layout.

## 4. Graphs sized to their data

Karl: the graphs are so large, with tons of unused space, making them hard to read. Fit the axes to the data, especially in the Match exercises.

**Rule:** keep unit squares (one inch is exactly as tall as one hour is wide), but choose the visible window from the data, not from `MAX_HOURS` and `MAX_DEPTH`. A smaller window means bigger cells and bigger labels, so the graph is easier to read.

- Add a pure function in `snowModel.js` (for example `fitWindow(forecasts)`) that returns `{hours, depth, labelEvery}`:
  - `hours` = the total hours (in Match the Forecast all four graphs end at the same hour, so this is the same for all four).
  - `depth` = the largest depth among the graphs being shown, plus a small margin (about 1 inch), rounded up to a whole number, with a minimum of 6.
  - `labelEvery` = 1, 2 or 3, chosen so each axis has no more than about 8 labels. Gridlines stay one per unit.
  - y always starts at 0, x at 0.
- **Match the Forecast:** all four tiles share one window (the union of the four graphs), so they stay comparable. Choose the layout (1×4 row or 2×2) that gives the larger cells at 1366×768 and report both. Set a sensible maximum cell size (about 36 px) so a very short forecast doesn't produce giant squares.
- **Match the Story:** the given graph's window covers the given graph and all four story graphs, so the chosen story's colored line always fits.
- **The overlay in Match the Forecast** uses the same window. It stays at the inset's scale (16 px per inch), so a short forecast makes a **small, narrow overlay**, and the inset narrows with it (Section 2, item 2).
- **Draw the Forecast:** the empty grid uses the story's total hours for x (the story already says them), but keeps y at the full 0 to `MAX_DEPTH`, so the window does not leak the peak and students can draw wrong answers freely. Report the cell size.
- **Explorer:** keep the full 12 by 15 window while the student builds (a window that changes as they edit would jump around).
- The scene's stake scale stays at 0 to 15 (it is the physical measuring stick). Only the graph windows change.
- Hover, pin, the snow fill, the piece colors and the difference staircases all read from the window, so they need to work at any window size. Check the staircase labels at small windows (cells are bigger, so labels have more room) and at large ones.
- Tests: `fitWindow` returns a window containing every point of every graph; same window for all four tiles; minimum sizes; label steps keep the label count at or under 8. Screenshot every level in Match the Forecast.

## 5. Everything else Karl asked for stays

Colored story, streak bar, medal-colored header buttons, hover and pin, autoplay after a half-second beat, day and night, flavor events, per-mode scoring: unchanged.

## 6. Backlog: exercises not in this build (Karl asked what else is missing)

Do not build these yet. They are written down so they are not lost. Karl picks the order.

1. **Fill in the Forecast** (already designed in the spec): type each piece's interval and rate, with fractions.
2. **Read the Snow:** questions on a given story and graph: "How deep is the snow at hour 7?" (evaluate) and "When does it reach 9 inches?" (inverse). Uses hover and pin.
3. **Average rate of change:** "What was the average rate from hour 2 to hour 10?" across several pieces, with a dashed secant line.
4. **Write the rule:** for one piece, d = start + rate × t (the link to y = mx + b), then piecewise notation.
5. **Compare two storms:** two graphs: which snowed faster, which started higher, when are they equal.
6. **Build to a target:** reach exactly 9 inches at hour 8 using exactly two pieces. Open-ended; many solutions.
7. **Fix the story:** a story and graph with one wrong piece; find it and fix it.

## 7. Checks to run and report (before the push)

- Model tests at 5,000 seeds per mode: pieces per level (2, 3, 4, 5), the share of forecasts that make a round at each level, distractor rules, `fitWindow`, `describeDifference`, scoring migration. All must pass.
- Browser at 1366×768, dark and light: no scroll, no console errors, text at least 16 px, every mode loads, autoplay works, the slider and hover/pin work, reduced motion works.
- Report: cell size of the Match tiles at each level, the 1×4 vs 2×2 comparison, the story's height at Level 4, and the inset's width before and after a pick.
- Screenshots at 1366×768: Match the Forecast at Levels 1 to 4 (before a pick), a wrong pick with the difference panel, Match the Story wrong pick with the corrected panel colors, the slim inset and the widened inset, Draw the Forecast at Level 4.
- After the push: the live-page check from Section 1, plus the commit hash and the review checklist link. List every constant you created and every decision this doc doesn't cover.

## 8. Decisions I made for Karl (revisit if wrong)

1. Levels are 2, 3, 4, 5 pieces (four levels). "Four to five" is read as levels 3 and 4.
2. All three challenge modes share the same ladder.
3. Explorer stays at a 12 by 15 window and 3 pieces.
4. Draw keeps y at the full 15 so the window doesn't leak the answer.
5. The overlay keeps the stake's scale, so it is small for short forecasts; the inset narrows to match.
6. Main is tagged `snow-1a-stable` before the first push as a restore point.
7. A `CLAUDE.md` records the always-commit-to-main workflow.
