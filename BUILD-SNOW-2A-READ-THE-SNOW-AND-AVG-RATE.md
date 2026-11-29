# BUILD: Snow Challenge 2A (two new modes: Read the Snow, Average Rate of Change)

For Claude Code. Written 11/29/2026 after Karl answered the design questions. Builds on `BUILD-SNOW-1A4-LEVELS-FIT-AXES-SHIP.md`, `BUILD-SNOW-1A3-COLOR-STORY-AND-NEW-MODES.md`, `BUILD-SNOW-1A2-OVERLAY-DAYNIGHT-GRASS.md` and `SPEC-SNOW-CHALLENGE-V2.md`. Where this doc disagrees with those, this doc wins.

## Prompt to paste into Claude Code

> Read BUILD-SNOW-2A-READ-THE-SNOW-AND-AVG-RATE.md. First do Section 0 (confirm 1A.4 is on main; if not, ship it first). Then report your plan: the question generator design for both modes, the answer parser, and the layout at 1366x768. Build both modes behind `?dev=1`, run the Section 9 checks, then push straight to main and report. Karl's standing rule: always commit straight to main.

## 0. Prerequisite (check before anything else)

- On 11/29, `origin/main` was still at `fb5f658` (Phase 1A). It did **not** contain `fitWindow`, `describeDifference`, `parseRate` or `gradeDrawing`, the piece colors, the streak bar, Match the Story, Draw the Forecast, or the 1A.4 level ladder (2, 3, 4, 5 pieces).
- This build **needs all of that**. If main does not yet have the 1A.4 work, ship 1A.4 first (its Section 1 workflow: tag `snow-1a-stable` on `fb5f658`, add `CLAUDE.md`, checks, push to main). Do not start this build on a stale base.
- If a fraction parser already exists in the branch work (named `parseRate` or similar), reuse and extend it. Otherwise create `parseAnswer` in `snowModel.js` (Section 3). The later "Fill in the Forecast" mode will reuse it, so keep it generic and exported.

## 1. What these modes are

Karl wants two **separate** modes, added next to Explorer, Match the Forecast, Match the Story and Draw the Forecast:

- **Read the Snow** (`readsnow`): a story and its graph are given. A question asks the student to read the graph: a depth, a time, a duration, a change, which piece was the steepest.
- **Average Rate of Change** (`avgrate`): a story and graph are given. The student finds the average rate over an interval (a piece, several pieces, or the whole graph), then completes a short sentence with dropdowns that checks they understand what the number means.

Both reuse: the colored story pieces and matching graph segments, the hour-snapping hover and pin, `fitWindow` for the axes, the scene and slider, the streak bar, medal-colored header buttons, per-mode level and score, and the staircase drawing from `describeDifference`.

**Layout (both modes, 1366x768, no scroll, text at least 16 px):** the colored story on top (as in the other modes), then the question in large bold text, then the graph with its answer controls beside it, and the scene and slider as in Match the Story. Karl likes large text that fills the space; give the question the biggest type on screen after the story. Reuse the Match the Story layout where you can, so students recognize it.

## 2. Shared rules

- **Whole-hour and exact answers only.** Every question is generated so the answer is a whole hour or an exact fraction. Never "about hour 7.4". Endpoints and read points sit on whole hours. Where depth is asked or used, the point must be a **grid corner (integer depth)**, except where Section 4 says fractional depths are allowed.
- **Forecast generation** uses the 1A.4 generator and its rules (unit squares, `[0, MAX_DEPTH]`, `MAX_HOURS`, no identical adjacent pieces, short-run rates favored at more pieces). The graph window comes from `fitWindow([forecast])` (min depth 6).
- **Piece counts:** Read the Snow: Level 1 = 3 pieces (never 2: too few events to ask about), Level 2 = 4, Level 3 = 4 or 5, Level 4 = 5. Average Rate: Level 1 = 2 or 3, Level 2 = 3, Level 3 = 4, Level 4 = 5.
- **Rounds and progression** as in the other modes: one question per round; 3 first-try wins in a row moves up a level; a wrong first answer resets that count and never drops a level; medals at 3, 5 and 10 in a row, independent of levels; each mode has its own level, streak, best and score. Hide each mode from the header (visible only with `?dev=1`) until it is complete and tested.
- **Answering:** typed answers use Enter or a Check button. "Which" and "when" answers are **select, then Check**: the student clicks the graph (the pin snaps to a whole hour) or clicks a colored story piece or graph segment (it highlights), then presses Check. This avoids accidental submits and matches how pins already work. Keyboard: arrows move the pin (as built), Enter checks.
- **After a wrong first answer:** show a specific message (Sections 4 and 5 list the cases), keep the streak reset, and let the student try again (retries never count). After two wrong tries, show a "Show me" button that reveals the answer annotated on the graph. After a correct answer or "Show me", a Next button starts the next round. (If you see a conflict with how the Match modes behave, mirror the Match modes and say so.)
- **Phrasing:** use the same hour or clock-time phrasing option the other modes use. If a time-of-day option exists, question text must follow it; the math is unchanged.
- **Scaffold fade for the readout.** The pin's numeric readout (the depth number shown when hovering or pinning) gives away the "read a value" answers. So: at **Level 1 the readout is on**; from **Level 2 on, hover and pin show the guide lines to the axes and the hour, but not the depth number**. Students can still read the stake and the gridlines. (Karl: revisit if you want it on everywhere.) Average Rate keeps the readout on through **Level 2** and off from Level 3 (Claude Code flagged that dropping it at Level 2 is a steep jump for the first multi-piece intervals).
- **Reduced motion, dark and light, Chromebook performance:** unchanged from earlier builds.

## 3. Answer parser (`parseAnswer`, in `snowModel.js`)

Input: the student's typed text. Output: `{ok, num, den}` in lowest terms, or `{ok:false, reason}`. Compare to the true answer as exact fractions (integers, no floating point).

- Accept: whole numbers (`3`, `-2`); fractions (`3/4`, and equivalents like `6/8`); improper fractions (`3/2`); mixed numbers (`1 1/2`, `-1 1/2`); a leading `+`; a hyphen-minus or the Unicode minus `−` (U+2212) as the negative sign; spaces around the slash; a leading-dot decimal (`.5`).
- **Decimals** are accepted only if they are terminating **and exactly equal** to the true answer (`1.5` for 3/2, `0.75` for 3/4). `0.67`, `0.333`, `0.7` for 2/3 are rejected, with the message "Give an exact answer: a whole number or a fraction like 2/3."
- Reject (with a plain message, never a crash): empty, letters or units, `1/0`, `1/2/3`, double signs. Do not strip units; a short hint ("numbers only") is enough.
- Tests: a table of accepted and rejected strings (at least 40 rows, including every case above), and a round-trip check that every generated answer in Sections 4 and 5, written as a fraction, a mixed number and (if exact) a decimal, is accepted.

## 4. Read the Snow

### 4.1 Question types

Each question has an id, text, answer kind, and a generator that guarantees a unique, whole-hour or exact answer. Use "the first time" wording wherever an event could happen twice.

| id | Question (example) | Answer | Notes |
|---|---|---|---|
| `depthAt` | "How deep is the snow at hour 7?" | typed inches | Hour chosen so depth is an integer (Levels 1 to 3). Level 4 may use fractional depths with denominator 2 or 3 (answer as a fraction or mixed number). |
| `eventStart` | "When did the sun come out?" / "When did it start snowing?" / "When did it start to melt?" | click an hour | Use the **start hour of the first piece** with that weather. Say "first" in the text if that weather appears more than once. |
| `duration` | "How long was it cloudy?" / "For how many hours did it snow?" | typed hours | Total hours of all pieces with that weather; add "in total" when more than one piece. |
| `firstReach` | "When does the snow first reach 9 inches?" | click an hour | Target depth taken from an actual lattice point, and the answer is the **first** hour that depth occurs. |
| `intervalChange` | "How much did the snow depth change from hour 3 to hour 8?" | typed signed inches | Endpoints on lattice points so the answer is an integer; melting gives a negative. Level 4 may allow fractional depths. |
| `hardest` | "When did it snow the hardest?" | click a piece | **Steepest rate**, unique. See the trap in 4.2. |
| `mostTotal` | "Which part of the story added the most snow in total?" | click a piece | Most total inches gained, unique. Always asked in the trap setup. |
| `fastestMelt` | "When did the snow melt the fastest?" | click a piece | Steepest negative rate, unique. Needs at least one melting piece. |
| `rateOfPiece` | "How fast was it snowing during the orchid part?" (name the piece by its color) | typed inches per hour (fractions, negative for melt) | Level 3 and up. This is where the typed-fraction rules are really used. |
| `sameDepth` | "At what other hour was the snow the same depth as at hour 3?" | click an hour | Level 4. Exactly one other whole hour has that depth; the given hour is not on a flat piece. Needs a graph that rises and falls. |

### 4.2 The "hardest" trap
`hardest` and `mostTotal` are generated as a pair: the piece with the steepest rate is **not** the piece that gains the most inches (a short, steep piece beside a long, gentle one). Both are unique (no ties). At Level 2, half of `hardest` items are trap-capable; from Level 3, every `hardest` and `mostTotal` item is.

Feedback if the student picks the trap piece:
- Asked "hardest" but picked the most-total piece: "That part added the most snow overall, but it took longer. Hardest means fastest: the most inches per hour." Show both pieces' rates (rise over run) side by side.
- Asked "most total" but picked the steepest piece: the mirror message with the inches each piece added.

### 4.3 Level pools and mix
Random mix within the level's pool; no question type more than twice in a row; the first round after a level-up uses a newly unlocked type if one exists.

| Level | Pieces | Pool |
|---|---|---|
| 1 | 3 | `depthAt`, `eventStart`, `duration` |
| 2 | 4 | + `firstReach`, `intervalChange`, `hardest` (half trap-capable) |
| 3 | 4 or 5 | + `mostTotal`, `fastestMelt`, `rateOfPiece`; `hardest` always trap-capable; `intervalChange` includes negatives |
| 4 | 5 | + `sameDepth`; fractional depths in `depthAt` and `intervalChange` |

### 4.4 Specific wrong-answer messages
Detect and name these (each needs a test with a crafted wrong answer):
- Swapped axes: the answer equals the other coordinate (the hour in a depth question, the depth in a "when" question).
- Off by one hour: the answer equals the value at hour t plus or minus 1.
- `intervalChange`: gave the end depth (didn't subtract), gave the change with the wrong sign, or gave the interval length.
- `duration`: gave the end hour instead of the length, or counted only one of several matching pieces.
- `firstReach`: picked a later hour with the same depth.
- General fallback: show the correct answer annotated on the graph (guide lines and a labeled dot, or the piece highlighted).

## 5. Average Rate of Change

### 5.1 Setup
The graph shows two big endpoint dots with drop lines to the x-axis labeled with their hours, and the interval shaded. The question: "What was the average rate of change in snow depth from hour 2 to hour 10?" The student types the rate in inches per hour (parser from Section 3; negative and zero allowed).

**Endpoints** are whole hours that land on grid corners (integer depth), so the answer is (integer) / (integer). Minimum interval length is 2 hours. Report the reduced answer's denominator; keep it at 8 or less through Level 3, and allow up to 12 at Level 4.

### 5.2 Level ladder
| Level | Pieces | Interval |
|---|---|---|
| 1 | 2 or 3 | Inside **one** piece (the answer equals that piece's rate; include flat and melting pieces). Readout on. |
| 2 | 3 | Across **two** pieces. |
| 3 | 4 | Across **three or more** pieces, and the whole graph. At least 25% of items have a negative answer and at least 10% a zero answer (rejection sampling with a cap; report the achieved shares). |
| 4 | 5 | **The student pins the endpoints themselves**: the text gives only the hours; the student pins both points on the graph (snapped to whole hours), then the answer box unlocks. A pin at the wrong hour gets a plain nudge ("The question says from hour 2 to hour 10; your pins are at 2 and 9") and is **not** scored; the student fixes it. About half of Level 4 items define the interval by story events ("from when the sun came out to the end of the storm"), if that is cheap to build; otherwise skip it and say so. |

### 5.3 After the typed answer (right or wrong): the secant
Draw a **dashed secant line** from the first endpoint to the second, with the rise and run staircase (reuse the `describeDifference` drawing): "run = 8 hours", "rise = 6 inches", and the line "6 / 8 = 3/4 inches per hour". A short caption: "If the snow had changed at one steady rate from A to B, this dashed line is what it would look like. Its slope is the average rate."

Optional, only if cheap and smooth: play the scene along the real graph, then along the steady dashed line, ghosted together. Skip if it costs frames on the Chromebook budget.

### 5.4 The classic trap and other detected errors
Items from Level 2 up are generated so the **naive mean of the piece rates differs from the true answer** in at least 70% of items (so the trap actually bites), and report the share. Detect and respond to:
- **Averaged the piece rates** (unweighted): "You averaged the rates. The pieces last different amounts of time, so each rate counts for as long as it lasted." Show the weighted version with the pieces' rates and hours inside the interval: "+3 for 1 hour and 0 for 3 hours: (3 x 1 + 0 x 3) / (1 + 3) = 3/4, not (3 + 0) / 2." Use the item's own numbers, not this example.
- Gave the total change but did not divide by the time.
- Inverted the fraction (time over change).
- Sign reversed.
- Divided the end depth by the end hour (ignored the start point).
- Divided by the whole graph's length instead of the interval's.
- Fallback: show the secant and the worked fraction.

### 5.5 The meaning sentence (dropdowns)
After the typed number is **correct** (or after "Show me"), a sentence appears built from the student's own work, with dropdown blanks (use native `<select>`, which is reliable on Chromebooks and touch):

> Between hour **[a]** and hour **[b]**, the snow depth changed at an average rate of **[rate]** inches per hour. Overall, the snow was **[getting deeper / getting shallower / staying the same depth]** over that period. The depth **[was / was not]** changing at exactly this rate the whole time.

- `[a]`, `[b]` and `[rate]` are filled in automatically from the question and the student's correct answer (Level 4: from their pins). Dropdowns: the direction and the "whole time" blank.
- Correct direction follows the sign of the answer. Correct "whole time" blank: **was** only if the interval lies inside a single piece (Level 1); **was not** whenever it spans pieces with different rates. This is the key idea: an average rate is not a rate that held at every moment. For a zero answer with snow then melt, the direction is "staying the same depth" and the "whole time" blank is "was not"; add a one-line note after a correct answer: "Zero average does not mean nothing happened: it snowed and then melted back."
- The default for each dropdown is an unselected "choose" so there is no free guess. Check with Enter or a Check button.
- Wrong dropdown: name the issue. Direction wrong: "Check the sign of your rate: a negative rate means the depth was falling." "Whole time" wrong: show the pieces' own rates under the graph in their colors.
- **Does it count for the streak?** Yes: a first-try win needs the number right on the first Check **and** both dropdowns right on the first Check. Make this a single constant, `SENTENCE_COUNTS_FOR_STREAK = true`, so Karl can flip it without a rebuild of logic. (My concern: it doubles the places to miss. If students stall, flip it.)
- Karl's original wording used "snow fall rate", which reads oddly for a negative rate. The sentence above says "snow depth changed" for that reason. Flagged for Karl.

## 6. Generator and state details

- Pure, seedable generators in `snowModel.js` (for example `makeReadQuestion(forecast, level, rng, recent)` and `makeAvgRateItem(forecast, level, rng)`), returning the question text pieces, the answer, the answer kind, distractor data needed for the feedback, and which piece or hour to highlight. Keep all grading (`gradeReadAnswer`, `gradeAvgRate`) pure and testable.
- A forecast that cannot yield a valid question for the level is rerolled (cap the retries; report how often it happens).
- Reuse the per-mode scoring storage, with new ids `readsnow` and `avgrate`; no migration needed.
- URL test hooks (extend the existing set): `?mode=readsnow|avgrate&seed=&level=&q=<type id>&answer=&check=1&reveal=1&pin=<hour>[,<hour>]`. Existing hooks keep working.

## 7. Accessibility and feel

- Typed box: large, labeled, with "inches" or "inches per hour" beside it; fraction examples shown once as a hint ("whole number or fraction, like 2/3").
- Clickable pieces and graph segments have visible focus and a text label for screen readers; selection is not shown by color alone (add a thick outline).
- The question text is the largest type after the story; every control at least 16 px.
- Feedback is concise: one or two sentences plus the visual. Karl will not read paragraphs mid-class.

## 8. Backlog (still not in this build)
Fill in the Forecast, Write the rule, Compare two storms, Build to a target, Fix the story (see 1A.4 Section 6), the "where did you go wrong" follow-up, and Phase 1B (menu and start screen).

## 9. Checks to run and report (before the push)

- **Model tests, 5,000 seeds per level, both modes:**
  - Read the Snow: every question's answer is a whole hour or an exact fraction; answers are unique where the text promises uniqueness (`hardest`, `mostTotal`, `fastestMelt`, `firstReach`, `sameDepth`); the trap pair holds (steepest piece is not the most-total piece); question types appear only in their level's pool; no type three times in a row; piece counts per level; the rerolled-forecast rate.
  - Average Rate: endpoints on grid corners; interval shape per level (inside one piece, across two, across three or more); minimum interval length 2; answer denominators within limits; the share of items where the naive mean differs from the truth (at least 70% from Level 2); the shares of negative and zero answers at Level 3.
  - `parseAnswer`: the table from Section 3, plus the round-trip check.
  - Error detectors: a crafted wrong answer for each message in 4.4 and 5.4 triggers that message.
  - Sentence grader: direction and "whole time" correctness, including the zero-answer case.
  - Existing tests (scoring, `fitWindow`, `describeDifference`, level ladders) still pass.
- **Browser at 1366x768, dark and light:** no scroll, no console errors, text at least 16 px, both modes load, pin and click answers work, typed answers work with Enter, selects work by keyboard, reduced motion works, autoplay and the slider still work in the other modes.
- **Screenshots at 1366x768:** Read the Snow Levels 1 to 4 (one question each, including a click-the-piece question), a wrong "hardest" answer with the trap feedback, Average Rate Levels 1 to 4 before an answer, a wrong naive-mean answer with the weighted explanation, the secant after a correct answer, the meaning sentence filled in, and the Level 4 pin step.
- **Report:** the question types observed per level (a count table from the 5,000 seeds), the achieved shares from Section 5, the cell size of the graph at each level, the layout used, anything that did not fit.
- **Ship:** push straight to main (hidden behind `?dev=1`), wait for GitHub Pages, open the live page with `?dev=1` and confirm both modes load. Report the commit hash and a review checklist link (with test links for each level and each question type). List every constant you created and every decision this doc does not cover.

## 10. Decisions I made for Karl (revisit if wrong)

1. Read the Snow forecasts have 3, 4, 4 to 5 and 5 pieces; Average Rate uses 2 to 3, 3, 4 and 5.
2. One question per round (not a set of questions on one graph), so each round maps to one streak step.
3. Click answers are select-then-Check, not click-to-submit.
4. The pin's depth readout is on at Level 1 only in Read the Snow, and through Level 2 in Average Rate (scaffold fade), so reading the graph is the skill being tested.
5. "When" questions are answered by clicking the graph, not typing; typed answers are for numbers.
6. Fractional depths appear only at Level 4 of Read the Snow; Average Rate endpoints are always grid corners.
7. The meaning sentence fills the hours and rate in automatically and uses dropdowns for direction and "was or was not the same rate the whole time". The "whole time" blank is my addition; it checks the idea that an average is not a constant rate.
8. The sentence counts toward the streak (one constant to flip).
9. `rateOfPiece` is added to Read the Snow (Karl did not ask for it) so typed fractions get real use.
10. Two retries, then "Show me", instead of revealing immediately.
