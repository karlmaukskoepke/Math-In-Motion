# BUILD: Snow Challenge 1A.3 (color-coded story, streak bar) + Match the Story + Draw the Forecast

For Claude Code. Written 11/27/2026 after Karl tried the 1A.2 branch. Builds on `SPEC-SNOW-CHALLENGE-V2.md` and `BUILD-SNOW-1A2-OVERLAY-DAYNIGHT-GRASS.md`. Where this doc and those disagree, this doc wins. Nothing here goes to main until Karl has tried it and says OK. Phase 1B (menu, start screen, polish) still comes after.

## Prompt to paste into Claude Code

> Read BUILD-SNOW-1A3-COLOR-STORY-AND-NEW-MODES.md. Work in the order in Section 8. Phase A (Sections 1 to 5) fixes Match the Forecast and adds the color-coded story, hover/pin, per-mode scoring and the streak bar. Phases B and C add two new modes. Before writing code, report your plan, the layout you propose for Match the Forecast (Section 1, it is height-tight), and any conflict with the repo. Keep everything on the branch, give Karl test links for each phase, and do not push to main until Karl says OK.

## 0. What Karl asked for

1. In the challenges, the **story reads above the graphs, in larger text**.
2. After a pick, the chosen graph moves over and **autoplays after a short beat** (about half a second). The slider is for replaying and examining.
3. **Most important:** each part of the story gets a **color**, and the story text for that part and the matching graph segment turn that color, so students see how each part of the story shows up on the graph. In Explorer and in the challenges.
4. On a mistake in Match the Forecast, **show the difference**, especially the slopes.
5. Hover over the graph afterward to see points (the hover/pin from the spec).
6. The **streak, score and medals are hard to see.** Move them below the graphs, make them big, and have the mode buttons at the top turn bronze, silver or gold as the student earns medals.
7. A **new mode:** a graph is given; the student picks the story; the chosen story is drawn in color over the given graph.
8. A **third mode:** a story is given; the student builds the graph piece by piece by clicking.

## 1. Match the Forecast: layout and flow fixes

### 1a. The story above the graphs, bigger

- Move the story out from above the scene and put it **above the four choice graphs** in the left pane, in larger text than now (start at about 1.4× the current size; it must stay readable at 1366×768).
- Below the choice area, the streak bar (Section 4).
- **This is height-tight.** The four tiles are 15 inches tall, and the story and streak bar take vertical room that the tiles used. Measure and report the cell size you get. If the tiles fall below 16 px per cell, you may go down to **14 px per cell for the four choice tiles only**; the overlay on the inset stays at 16 px per inch. Say which you chose and show Karl the screenshot. Ideas that save height: let the story span the full width of the left pane, let the feedback line live in the streak bar's row or in the space the tiles leave after the pick, and let the three grayed-out tiles shrink or fade after the pick so the verdict panel (Section 3) can use the space.
- Explorer keeps its story where it is (above the scene) unless it turns out simpler to match. Tell Karl what you did.

### 1b. Autoplay after the pick

**Replaces 1A.2 Section 2, step 2 (no autoplay and the pulsing Play).**
- Pick locks in (scored now, shown at the verdict, as built). The other three gray out. The chosen graph slides onto the inset (about 400 ms).
- Then **wait about 500 ms** (constant `AUTOPLAY_BEAT_MS`) and **start playing automatically**, at Fast (the Match default stays Fast), with the yellow dot tracing as built.
- The slider and Replay stay available so students can scrub, replay and examine. Remove the pulsing Play (no longer needed). Keep Show result as a skip.
- Reduced motion: autoplay still runs (it is the graph and snow level advancing); there are just no flakes or birds.

## 2. Color-coded story (Explorer and every challenge)

Each weather piece of a forecast gets a color by its position: piece 1, piece 2, piece 3. The same color is used for the story text, the graph segment, and any piece label.

- **Tokens:** `--piece-1`, `--piece-2`, `--piece-3`, each with a dark-theme and light-theme value. One place to change them.
- **Default palette:** piece 1 green, piece 2 violet, piece 3 gold-brown. Karl's examples were green, blue and red. I avoided blue and red on purpose: blue is already the "run" color in the rise/run steps, orange is the "rise" color, and red and green are the right/wrong colors in the verdict. Karl can swap the tokens. Requirements: each color reaches 4.5:1 against its background for text in both page themes; the three stay distinguishable under a color-blind simulation (check deuteranopia and protanopia and report); none is confusable with the blue/orange steps or the red/green verdict.
- **The story:** the generated sentence is split by piece, and each piece's sentence is colored (bold weight, not only color, so it still works in grayscale on a printout). In the starting-depth sentence, no color.
- **The graph:** each straight piece of the line is drawn in its piece color. Corners are shared (draw the line so colors change exactly at the corner). Where a pick or drawing is not the truth, see Sections 3 and 7.
- **During playback**, the piece the dot is in gets emphasized: its sentence brightens or gets an underline, and the others soften a little. Scrubbing the slider updates this.
- **Explorer (Build the story):** each piece's card carries its piece color (an accent bar or a tint), the story sentence and the graph segment use it. This replaces the light-green, light-yellow, lavender tints in the spec's Explorer section. Keeping a faint shaded band behind each piece is optional; color on the line and the text is what matters.
- **Match the Forecast:** the story text stays plain until the pick. At the reveal, the story pieces take their colors and the TRUE path draws in the piece colors as the dot traces it, over the student's chosen line (the student's chosen line is drawn in plain ink, dashed if it differs). This replaces the pink "true path" from 1A.2.

## 3. Showing the difference after a wrong pick (Match the Forecast)

When the pick is wrong, show **where and how** the student's graph differs, not only that it does.

A pure function in `snowModel.js`, `describeDifference(chosenForecast, trueForecast)`, returns what to show:
- `kind`: `slope`, `start`, `length`, or `shape` (a cloudy piece drawn as melting, or the reverse; show it as a slope difference).
- the index of the first piece that differs (and the hour it starts).
- both sides' numbers: for slope, each piece's rise, run and unit rate; for start, both starting depths; for length, both end hours.

The verdict panel (in the left pane, in the space the tiles used) shows it:
- **Slope differences:** two small rise/run staircases for that piece, one for the student's graph (ink) and one for the truth (piece color), with labels like "Your graph: up 3 inches every 1 hour (3 in/hr)" and "The story: up 1 inch every 3 hours (1/3 in/hr)". Use the existing blue (run) and orange (rise) for the steps. The same two staircases also appear on the overlay at that piece.
- **Start differences:** mark both y-intercepts at hour 0: "Your graph starts at 0. The story starts at 3."
- **Length differences:** mark where each version's piece ends.
- One plain sentence under it names the mistake (the existing `RULE_FEEDBACK` lines, tightened if needed).
- Type at least 16 px. If the staircases would crowd, show the first step only, as the step labels already do.

If the pick is right, the panel shows a short confirmation and the colored story (no differences).

## 4. The streak bar and medals

**Streak bar** under the answer area, the full width of the left pane, big enough to read at a glance:
- A **flame icon and the streak number, large** (number at least 32 px). The flame is lit with a streak, and gray at 0. On a streak increase the flame gives one small pulse; on a miss it goes gray. No pulses with reduced motion.
- A **medal track** with three markers at 3, 5 and 10: bronze, silver, gold. Unearned markers are outlines; earned ones are filled. A progress line fills along the track as the streak grows, so it is clear how close the next medal is.
- **Score and level** as clear chips beside it.
- All text at least 16 px.

**Medal buttons at the top.** The mode buttons in the header turn the color of that mode's **best medal**: blank (outline) at the start, then bronze, silver, gold (filled, with a subtle shine). Choose bronze, silver and gold values that read on both themes and don't clash with Snow Challenge's yellow identity color. A medal is never lost, as before.

**Medals:** 3 in a row = bronze, 5 = silver, 10 = gold (unchanged).

**Per-mode scoring (pulled forward from Phase 1B):** each mode has its own score, streak, level and best medal. One storage key per mode; migrate the existing Match the Forecast data into mode `match`; `?reset=1` clears everything; provide a way to clear one mode. The streak bar and header buttons show the current mode's numbers. Explorer has none.

## 5. Hover and pin (pulled forward from Phase 1B)

Follow Section 4b of `SPEC-SNOW-CHALLENGE-V2.md` (read `fulllab.html`'s `hoverPreview` and `pinnedPoints` first):
- Hover snaps to the nearest whole hour on the line; a soft dot and the axis value chips.
- **Hovering moves the scene to that hour** and the slider thumb; leaving the graph returns the scene.
- Click pins a point with its coordinates beside it (fractions or mixed numbers, never decimals); click again to unpin; several pins allowed; pins clear on a new round.
- Works on: Explorer's graph; the Match the Forecast overlay after the pick (including after the verdict); the given graph in Match the Story; the reveal in Draw the Forecast. Not on the four small choice tiles before a pick. Before a pick in a mode where the scene must not reveal the answer, hover moves the snow depth only, with no weather.
- Touch: a tap hovers and pins in one step.

## 6. Mode B: Match the Story (reverse of Match the Forecast)

**What the student does:** a graph is given, with several pieces. Four stories are shown. The student picks the story that matches. Their chosen story is then **drawn in color over the given graph**, so they can see whether it lines up.

**Before the pick:**
- The given graph fills the middle area, plain ink (no piece colors, no steps), with hover and pin working. The four story cards are in the answer area, large text. The streak bar is below.
- The scene shows the given graph's starting depth only, no weather, and the slider and Play are locked until a pick (the scene would otherwise play something about the answer).
- The story options come from the distractor design in Section 6b of the spec (teaching intents; y-intercept held nearly constant as levels rise; four different GRAPHS; near-miss rates). Keep those rules.

**After the pick (the reveal), mirroring Match the Forecast:**
- The pick locks in (scored now, shown at the verdict). The other three cards gray out.
- The chosen story's text takes its piece colors.
- After the half-second beat, it **autoplays at Fast**. The scene plays the **student's chosen story**. The yellow dot traces the **chosen story's graph, drawn in piece colors on top of the given graph**, with the snow fill under it, the dashed link line, and the slider for replay.
- If the story is right, the colored line lands exactly on the given graph. If not, the colored line leaves the given graph and the difference shows: use `describeDifference(chosenStoryForecast, givenForecast)` and the same verdict panel as Section 3 ("Your story: up 3 inches every 1 hour. The graph: up 1 inch every 3 hours").
- After the verdict, outline the correct story card and color its text by piece.

Levels: Level N = N pieces. Hover and pin on the given graph, per Section 5.

## 7. Mode C: Draw the Forecast (third challenge, reverse the other way)

**What the student does:** a story is given. The student builds the graph piece by piece by clicking.

**Layout:** the story above the graph, large, with **each piece in its piece color** and the pieces as clickable chips or spans. The graph is an empty unit grid (hours 0 to 12, inches 0 to 15). The starting depth is NOT marked.

**How a piece is drawn:**
1. The student **clicks a piece of the story** (its color). That piece becomes the active piece: it is highlighted, and it sets the drawing color.
2. They **click the start point** on the grid, then the **end point**. A straight segment appears in that piece's color. For piece 1 the start must be at hour 0. For every later piece the start is **automatically the end of the previous piece** (the dot is already there), so they only click the end point.
3. Clicks snap to whole-number grid corners. An end point must be at a later hour than its start; otherwise show "Time only moves forward. Click to the right of your start." and ignore the click.
4. The story piece shows a check mark once it is drawn. A drawn piece can be redrawn by clicking its story piece again; redrawing piece k clears pieces after it, because their starts depend on it.
5. Pieces are drawn in order by default (the next undrawn piece is selected automatically after one is finished). Undo and Clear buttons.
6. **Check** is enabled when every piece has a segment.

**The slider and Play are locked until Check.** (Scrubbing would show the true forecast.)

**Checking:** compare as functions at every whole hour (`gradeDrawing`, from the spec): extra collinear points never make it wrong, and a graph that stops early is wrong. After Check, the **reveal** shows the TRUE graph in piece colors over the student's drawing, autoplays after the half-second beat at Fast, and the scene plays the true forecast. If they differ, show the difference panel from Section 3 (`describeDifference` on the student's drawn pieces versus the true ones), including the first piece that differs and how (slope, start, or length).

Level N = N pieces, as in the other modes. Hover and pin work on the reveal.

**Open point (default chosen, confirm with Karl):** Karl said the student will "click each color and enter in and click the starting and end point." I read "enter in" as confirming the segment. In this version students type no numbers: the rates and hours come from reading the story. If Karl wants typed rates or hours as part of each piece, that is the **Fill in the Forecast** mode already in the spec, and it comes later.

## 8. Order of work

**Phase A (test link when done)**
1. Piece colors and the colored story and graph segments (Section 2), first in Explorer.
2. Per-mode scoring, the streak bar, and the medal-colored header buttons (Section 4).
3. Match the Forecast: story above the graphs, autoplay, the verdict panel with `describeDifference` (Sections 1 and 3).
4. Hover and pin (Section 5).

**Phase B (test link):** Match the Story (Section 6).
**Phase C (test link):** Draw the Forecast (Section 7).

Later, not in this build: Fill in the Forecast (typed intervals and rates), Phase 1B (menu, start screen, polish), the follow-up question after a wrong answer.

## 9. Checks to run and report

Extend `snowModel.test.mjs`. Use 5,000 seeds wherever generators are involved.

- `describeDifference`: for every distractor rule the generator can produce, it returns the right `kind`, the right first differing piece, and the right numbers; a correct pick returns nothing.
- Piece colors: every forecast piece index maps to a token; the three colors pass the contrast requirement in both themes (compute it in a test); a color-blind simulation is attached as a screenshot.
- Per-mode storage: modes never change each other's scores; the old Match data migrates; `?reset=1` clears all; medal state is derived from best streak (3, 5, 10).
- Match the Story generator: four options, one correct, four distinct graphs, no equivalent-rate duplicates, y-intercept rule at Level 2 and up.
- `gradeDrawing`: unchanged tests plus pieces drawn in order, a piece redrawn with later pieces cleared, and a drawing that is correct but built from extra points.
- Browser, 1366×768, dark and light page themes: no scroll, no console errors, text at least 16 px, the streak bar readable, keyboard use of the slider, a tap pins a point, autoplay starts after the beat and the slider can replay it, reduced motion works.
- Measure and report the cell size of the four choice tiles with the story above and the streak bar below.
- Screenshots at 1366×768: Match the Forecast before a pick (big story, streak bar, tiles), mid-trace with colored pieces, a wrong pick with the slope-difference panel (one example for each of slope, start and length), a right pick; Explorer with three colored pieces and a colored story; the streak bar at 0, 3, 5 and 10; header buttons blank, bronze, silver and gold; Match the Story before a pick, mid-trace with the colored story over the given graph, and a wrong pick with the difference panel; Draw the Forecast with two of three pieces drawn, then after Check.
- Give Karl test links for each phase (the review checklist pattern, with URL settings for exact situations).
- List every constant you created and every decision this doc does not cover.

## 10. Decisions I made for Karl (revisit if wrong)

1. Piece colors are green, violet and gold-brown, not green, blue and red, to avoid the blue/orange steps and the red/green verdict. Swap the tokens if Karl prefers his examples.
2. Choice tiles may go down to 14 px per cell (overlay stays 16) if the story and streak bar don't leave room for 16.
3. Explorer's story stays above the scene.
4. In Match the Story, the scene plays the student's chosen story, so a wrong story visibly fails to match the given graph.
5. In Draw the Forecast, pieces are drawn in order, each later piece starts where the last ended, and no numbers are typed.
6. Fill in the Forecast moves after Draw.
7. Autoplay still runs with reduced motion.
