# BUILD: Snow Challenge Phase 1A.2 (overlay reveal, snow fill, day and night, grass foreground)

For Claude Code. Written 11/26/2026 after Karl reviewed Phase 1A (fb5f658). Amends `SPEC-SNOW-CHALLENGE-V2.md`; where this doc and the spec disagree, this doc wins. Phase 1B (menu, start screen, scoring, hover/pin, polish) comes AFTER this build.

**Revised 11/27 after Karl tried the branch.** He rejected the cutaway foreground (mockup A): the 15-inch measuring zone took up far too much of the picture. New direction in Section 1: a full landscape in perspective, plus a small zoomed measuring inset in the bottom-left corner. Items marked REVISED below replace what this doc said before. Everything already built and approved (Match reveal flow, snow fill, day and night, sunrise, flavor events, slider hint) stays unless a REVISED item says otherwise.

## Prompt to paste into Claude Code

> Read the revised BUILD-SNOW-1A2-OVERLAY-DAYNIGHT-GRASS.md. Karl tried the branch and wants a different foreground than mockup A: a perspective landscape (grass receding to the horizon, whitening everywhere as it snows) plus a zoomed measuring inset in the bottom-left (Section 1). Build it directly; no more mockup stop. Also in this doc: the Play button pulses after a Match pick and defaults to Fast (Section 2), and trees must sit on their hills (Section 4b). Report your plan and any conflict with the repo first. Keep it on the branch and give Karl a test link (Section 8a); do not push to main until Karl says OK.

## 0. What Karl decided after Phase 1A

- Keep 12 hours × 15 inches, and the 2×2 tiling for Match the Forecast. Keep the bird feeder.
- The scene is much better. He wants it to feel alive: day and night variety, a sunrise, small flavor animations, and a grass foreground with depth.
- The Match the Forecast reveal changes (Section 2): the student drives it, and the chosen graph is laid over the scene so the eye compares in one place.
- A white "snow fill" grows under the graph as the point traces (Section 3).
- A small on-screen hint for the arrow keys (Section 7).
- REVISED 11/27: the foreground is a perspective landscape with a zoomed measuring inset (Section 1); the Play button pulses after a pick and the reveal defaults to Fast (Section 2); trees must look rooted on the hills (Section 4b); Karl needs test links (Section 8a).

## 1. REVISED: perspective landscape plus a zoomed measuring inset

Karl's words: the 15-inch measuring zone "is so much of the picture that it's kind of crazy looking." He wants the whole scene in perspective, with grass going off toward the horizon, and the snow filling in all of it. The precise measuring happens in a small "zoomed in" box. This replaces mockups A and B and the 65% foreground default.

### 1a. The main scene: a landscape in perspective

- Bands return to roughly: sky and clouds about 30%, hills and trees about 25%, grass ground plane about 45%. Keep them as the `SCENE_BANDS` constants. The 20/15/65 default from the earlier pass is retired.
- The ground is a grass plane in perspective: rows of grass shrink and thin toward the horizon so it clearly goes off into the distance.
- A **small measuring stake** stands in the grass at mid-foreground, about 5 to 7 px per inch (constant `MINI_PX_PER_INCH`), with its own tick marks. It is much shorter than today's stake. It is the thing the inset zooms in on. The bird feeder stays in this main scene.
- **Snow fills in the whole picture as it accumulates.** The grass slowly disappears and the ground whitens everywhere, not only at the stake:
  - Give the grass blades different real heights (about 2 to 8 inches) in about 6 height buckets. Each bucket is one static, pre-rendered layer. A bucket fades from fully visible to hidden as the depth passes its height (smooth over about 1 inch). Far rows and near rows follow the same rule.
  - The ground plane's color blends from grass green to white with depth (mostly white by about 8 inches), with a faint speckle so it isn't flat.
  - The hills keep whitening as built. Trees may pick up a little white on their branches as snow builds (optional).
  - Melting reverses everything: the white retreats and the grass comes back.
- Falling snow is in perspective too: near flakes are larger and faster, far flakes small and slow, landing on the ground plane at varied rows and melting in (the landing effect as built).
- Both scene types (night and day) use the new ground. The sunrise brightens the grass and ground like everything else.

### 1b. The measuring inset (the zoom)

- A framed window in the **bottom-left corner of the scene**: rounded, thin border, a subtle zoom cue (short leader lines or a small magnifier mark pointing to the little stake in the main scene). It shows the same stake enlarged: the flat-topped snow layer rising from the ground line, the stake marked every inch and labeled every 3 (numbers on the left of the stake), and a little grass at its base that gets covered.
- **Scale.** The inset keeps `PX_PER_INCH` at 16 px or more, so the overlay's cells stay at least 16 px and 15 inches is about 242 px tall. This is "about the same size as the graph" in the bottom-left corner. Height is `MAX_DEPTH × PX_PER_INCH` plus margins; the overlay (Section 2) is exactly this size.
- It is always visible, in every mode. With no overlay (Explorer, the start screen, before a pick) it is the zoomed measuring view. In Explorer, the dashed link line runs from the snow top on the inset's stake to the graph's moving point.
- **Reuse the cutaway foreground you already built** for the inset: the flat full-width snow layer, the textured ground, the stake with ticks, the flake landing effect. Flakes fall through the inset too.
- Nothing important is hidden by it: the story banner stays above the scene, the slider below. Check that it does not cover the main stake or the feeder; move those if needed and tell Karl.

### 1c. Consistency and tests

- Both stakes and both snow views read from `depthAt(t)`. Add a test that the small stake's snow mark and the inset's snow mark equal their own scales (`MINI_PX_PER_INCH` and `PX_PER_INCH`) at depths 0, 3, 8, 15.
- Performance rules from before still apply: all grass is pre-rendered and static (fixed random seed), hiding is done by changing the opacity of the few bucket layers, not by redrawing blades, and no per-frame filters. Report the number of drawn grass elements and the frame rate with the CPU throttled 4× in heavy snow, at normal and 2× density. Add the automatic fallback (shed flavor events first, then reduce flake count, cap flake canvas density at about 1.5×).

## 2. Match the Forecast: the new reveal

This replaces the current "right pick plays the scene" flow.

1. **The pick locks in.** The score and streak are counted at the pick, with the first-try rules exactly as now. The four cards: the three not chosen gray out (dimmed, no hover, no click); the chosen card shows a neutral "your pick" highlight. **No red or green yet, and the score chip does not update yet** (it updates at the verdict, step 5).
2. **No autoplay. The Play button pulses.** The slider and Play unlock. A short prompt appears: "Play the story or drag the slider to test your pick." **REVISED:** the Play button pulses (a soft glow ring on about a 1.5 second cycle) from the pick until the student first presses Play or moves the slider. With reduced motion, use a static highlight ring instead. **The speed defaults to Fast** for this reveal; the speed control still works. (Explorer's default speed is unchanged.)
3. **The chosen graph moves onto the inset.** The chosen card slides (about 400 ms; instant with reduced motion) onto the **measuring inset** in the bottom-left of the scene (Section 1b) as a transparent overlay:
   - Its y-scale equals the inset's scale: one inch on the graph is exactly `PX_PER_INCH` tall, the 0 line sits on the inset's ground line, the 15 line at the top of the stake, and **the graph's y-axis is the measuring stake**. Gridlines every inch, thin and low contrast; hour labels along the bottom; hour gridlines the same pixel size as the inch lines (unit squares).
   - Its width is `MAX_HOURS × PX_PER_INCH`, placed to the right of the stake and inside the inset's frame. Make the inset wide enough to hold it. The bird feeder is in the main scene, so there is no collision.
   - The chosen graph's line is drawn in full, in ink, as the student's prediction.
4. **The trace is the evidence.** When the student plays or drags, a yellow dot travels along the TRUE forecast's depth over the overlay, connected to the axis by the dashed link line (now a short horizontal line, because the dot and the snow top are at the same height). The snow fill (Section 3) grows under the trace.
   - If the true path stays exactly on the student's line, the dot follows it perfectly.
   - If the true path leaves the student's line, **draw the true graph line (in an accent color) as the dot traces it**, so the gap between the two is visible, and highlight the first piece where they split.
5. **The verdict.** It appears when the trace reaches the end (playing or dragging the slider to the end), or when the student presses **Show result** (available from the start, so a student is never stuck). Then:
   - the red or green feedback and the one-line mistake explanation (from `RULE_FEEDBACK`) show;
   - the stat chips update;
   - the Next button turns on.
6. **Next round:** the card returns to the grid, the grid resets, and the scene goes back to the starting depth with no weather.

Rules that stay: one score per round, from the first pick; Play and the slider are locked until a pick (nothing about the true forecast is revealed before it); the scene before a pick shows only the starting depth.

**Later, not in this build:** a follow-up question after a wrong answer about where it went wrong. Log it.

## 3. Snow fill under the graph

- As a point traces a graph, fill the area under the line from hour 0 to the current hour with snow. The fill always uses the same `depthAt(t)`, so it follows scrubbing, hovering and replay.
- Used wherever the trace plays: Explorer, the Match reveal overlay, and later Story Match and Fill in (and the start-screen demo).
- Colors: tokens `--snow-fill` and `--snow-edge`. On the dark theme, near-white fill with a bright top edge. On the **light theme, a pure white fill disappears**, so use a light ice-blue fill with a slightly darker blue-gray edge. In the overlay (over the scene), use the scene's own snow colors.
- Gridlines must stay visible through the fill (use some transparency, or draw gridlines over it).
- Explorer's graph is about 40 px per inch and the scene is about 16, so the two can't share one scale there. In Explorer keep the dashed link line and add the snow fill; do not try to overlay.

## 4. Day and night scenes, and the sun

**Scene type.** Each forecast gets a scene type, `night` or `day`, chosen randomly but tied to the forecast's seed, so a replay or reload looks the same. `?scene=night|day` forces it. The start-screen loop picks one for each new story.

**The sun and the sky.** Add a pure function `skyLevel(forecast, t)` in `snowModel.js`: 0 when there is no sun, 1 when the sun is fully out, easing between them over about 1 hour (constant `SKY_EASE_H`) at piece boundaries. The scene reads it, so scrubbing, hovering and playing all move the sky together. Add a test for it (continuous, 0 to 1, correct at the middle of each piece).

- **Night scene (as now, plus a sunrise).** Dark sky, moon, stars. When a sunny piece arrives the sun **rises** from the horizon, the sky turns **light blue**, the stars and moon fade, and **everything brightens**: hills, trees, ground, grass, snow, the backdrop behind the snow. When the sunny piece ends, the scene eases back toward its dim state, and clouds return if the next piece is snow or cloudy.
- **Day scene.** Baseline is a light daytime sky. Snowing = overcast, light gray-blue sky, sun hidden. Cloudy = overcast with softer clouds. Sunny = the clouds part, the sun is visible, the sky is bright blue. The clouds either cover the sun or they don't.
- **Visibility on bright skies.** White flakes vanish against light blue, so on bright backgrounds give flakes a soft cool-gray shade or outline. The snow's top edge and the backdrop must still contrast clearly in both scene types (mid-tone backdrop, not white). Report the measured contrast of the snow top against the backdrop in both scenes at depths 3, 8 and 15; aim for at least 3:1.
- The page's own light and dark theme stays separate from the scene type.
- With reduced motion, color transitions can still happen (they aren't motion), but the sun's rise is a quick fade rather than a travel.

### 4b. Trees must look rooted on the hills (REVISED)

Karl: the trees in the background "don't look like they're growing on hills exactly" and look silly.
- Place each tree by sampling the hill silhouette at the tree's x (use the same path function that draws the hill), and set the trunk base slightly **below** the ridge line so the hill layer covers the bottom of the trunk.
- Draw trees **before** the nearer hill layer that should cover their base. Farther hills get smaller, hazier trees; nearer hills get larger ones.
- No tree base floating in open sky or past the hill's edge. A short soft shadow or snow dab at the base is optional.
- Test: for every tree in every scene seed, its base y is at or below the hill's ridge y at that x, and its x is within the hill's span.

## 5. Flavor animations

Small things that make the scene feel alive. All are rare, subtle, decorative, and one at a time.

| Flavor | When | Behavior |
|---|---|---|
| Plane | day or night | crosses the background band slowly; blinking lights at night; a faint trail by day |
| Shooting star | night only | one brief streak across the sky |
| Birds crossing | day only | two or three small birds flap across the sky |
| Feeder birds | as built | unchanged |

- Random interval between events: constants `FLAVOR_MIN_S` and `FLAVOR_MAX_S` (default 20 and 60). Never in the first 2 seconds. Never over the inset, the overlay or either stake. No flavor events during the Match pre-pick state? (They're fine; they don't reveal anything.)
- None with reduced motion. Pause when the tab is hidden. Use transforms or a canvas layer only.
- `?flavor=soon` triggers one right away so Karl can review each kind (`?flavor=plane|shooting|birds`).

## 6. Anything that conflicts with the spec

- Spec 3a to 3g (scene) are amended by Sections 1, 3 and 4 above.
- Spec 6a (Match the Forecast changes) is replaced by Section 2.
- Spec 3g ("the scene stays night in the light theme") is replaced by Section 4.
- Spec Section 4a's leak rule stays as is.

## 7. Keyboard hint for the slider

Students won't discover the arrow keys. Add:
- A small hint line directly under the slider that appears on hover or when the slider gets keyboard focus and fades after a few seconds: "← → move 1 hour · Shift + ← → move ¼ hour".
- A tooltip on the Play button with the same text.
- Make sure the hint is reachable for keyboard users (not hover-only) and readable at 16 px or larger.

## 8. Checks to run and report

- Model tests (extend `snowModel.test.mjs`): `skyLevel` continuity and range; scene type is seed-stable; scale and generator tests still pass at 12×15.
- Match reveal flow, at 1366×768, dark and light page themes: pick locks in and grays the other three; no verdict before the trace ends or Show result; Next stays off until then; score unchanged until the verdict; a wrong pick draws the true line next to the student's and highlights the first split; a right pick follows the line exactly; the overlay's y-scale is `PX_PER_INCH` (assert in a test: the pixel height of 15 inches on the overlay equals the scene's).
- No scrolling, no console errors, text at least 16 px, keyboard-only use of the slider, hint visible on focus.
- Frame time at 4× CPU throttle, heavy snow, night and day scenes, with all flavor events firing (use the preview params).
- Screenshots at 1366×768 (2×): the new landscape at depths 0, 3, 8 and 15 (grass visibly hiding and the ground whitening) in the night and day scenes; the inset with and without the overlay; the chosen card in place over the scene before playing, mid-trace, and at the end (right pick and wrong pick); the snow fill in Explorer in dark and light; a night scene at depth 0, then mid-sunrise, then full sun; a day scene overcast with snow, then sunny; each flavor event; the slider hint.
- List every constant you created and every decision this doc doesn't cover.

## 8a. Test links (REVISED: Karl needs to try it)

Karl can't test what he can't open. With the report, give him:
- A **link to the branch build** he can open on his laptop and on a student Chromebook. If GitHub Pages can't serve a branch, say the simplest way for him to open it.
- A review checklist page (like the Phase 1A one) with an Open button for each situation, using URL settings. Include: `?scene=night|day`; `?flavor=soon` and `?flavor=plane|shooting|birds`; `?at=<hour>` (the page already supports this) with different depths so he can see the grass hiding and the ground whitening at 0, 3, 8 and 15 inches; a Match round paused at "just picked", "mid-trace" and "wrong-pick split"; the Play pulse; trees on hills in both scenes; the slider hint.
- The measured frame rates, and a plain note on anything he should check on a real Chromebook.

## 9. Order of work

1. **REVISED: foreground v3** (Section 1): perspective landscape, grass hiding and whitening, small stake, the measuring inset built from the existing cutaway.
2. Trees rooted on hills (Section 4b).
3. Match tweaks (Section 2): the Play pulse and Fast default, and re-seat the overlay on the inset.
4. Re-check everything already built against the new scene: the overlay's alignment, the snow fill, the sunrise brightening, flavor events, the contrast measurements (snow top against what is behind it, at depths 3, 8 and 15, in both scene types).
5. Frame rate and the automatic fallback.
6. Test links, review checklist, and handoff summary (Section 8a).

Push to main only after Karl has tried it and says OK. The 12/4 class must never see half of this.

## 10. Decisions I made for Karl (revisit if wrong)

1. In the Match reveal, the verdict waits for the trace to finish or for "Show result"; the score is counted at the pick but displayed at the verdict.
2. Match uses the overlay; Explorer keeps the link line plus the snow fill.
3. The scene type is random per forecast and tied to the seed.
4. In a night scene, a sunny piece is a sunrise; in a day scene, the clouds part.
5. Flavor events are rare, one at a time, and off with reduced motion.
6. The snow fill is ice-blue with a darker edge on the light theme.
7. REVISED: the foreground is a perspective landscape with a measuring inset; this retires mockups A and B and the 65% foreground. Bands go back to about 30/25/45.
8. The inset is always visible and keeps 16 px or more per inch; the small stake in the main scene is about 5 to 7 px per inch.
9. The Fast default applies only to the Match reveal. Explorer stays on Normal.
10. Trees are placed from the hill silhouette so they always look rooted.

## 11. Not building yet

- The follow-up question after a wrong Match answer ("where did you go wrong?").
- Everything in Phase 1B and later: menu, start screen, per-mode scoring, hover/pin, polish, Explorer v2, Match the Story, Fill in, Draw.
