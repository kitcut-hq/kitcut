# Studio: framing and composition checks -- implementation plan

Written 2026-12-02 from the owner's "Cinematic Framing and Composition Guidelines" (v1.0). **Start
only after the `directing` branch has merged to main**: that branch already builds the first half
of the spec, and this plan adds to it rather than beside it. Work in a worktree of your own on a
branch off main (see CLAUDE.md "the studio ships from main"), run the studio tests on kc-local,
open a PR to main and wait for the owner's go. Do not push a PR before every step below has its
test.

## What the spec asks, and how KitCut does that kind of thing

The spec wants every frame composed on purpose: no limb cut at a joint, no sliver at an edge,
headroom and lead room, text clear of faces, shot sizes that match the plan, and all of it checked
over time, not on one frame. Its own caveats hold here twice over: its numbers are defaults to
calibrate, and its rig-based checks (joint exclusion zones, landmark detectors) have nothing to
run on in KitCut. A drawn figure is a cast call with a box and a head box (`SK.actorBox`,
`SK.headBox`); a painted or collage figure is pixels. So:

- **Measure, never judge.** Every check here is a measurement in frame fractions from probe.js's
  report, turned into a sentence by `studio/motion.py`, exactly as `_edges`, `_fast` and `_camera`
  do. It is a pointer for the author and the fix turn, never a verdict.
- **Nothing fails a film.** The review never blocks: the spec's "Error" is a must sent to the fix
  turn as a measurement (`review.measured`), its "Warning" is told to the author in the motion
  check, its "Review" is a note the reader gets. The reader's own `cutoff` stays `SOFT` (review.py:
  a fix turn once moved a crown off a name plate on a reader's taste).
- **The repair is Claude's fix turn**, with stills, judged afterwards. No automatic reframing: it
  would fight the author's camera and oscillate at the thresholds, as the spec itself warns.
- **A new threshold is a named constant** at the top of its section in motion.py, with the film
  and date that set it, like `EDGE_SLIVER` and `FAST_ZOOM`.

### Already on main once directing ships (do not rebuild)

| Spec | Where it lives |
|---|---|
| 1.1 body crop regions, 3.1-3.5 as rules for the author | `studio/prompt.md` "Directing: every beat gets its shot": the beat-to-shot table, sizes, thirds, "Where the frame cuts" |
| 1.1/1.2 joints at the edge, 3.5 slivers, words cut (BODY-01, BODY-04, COMP-04) | probe.js `e`; `motion._edges`: `words`, `legs`, `neck`, `sliver`, `nick`, held `EDGE_S` 1.2 s; `review.measured` sends up to `MAX_EDGES` to the fix turn |
| 2.4 shot size in motion, TIME-01..03 | `motion._fast` (a push too fast for the film), `motion._camera` (snap, reframe, choppy), the probe at 0.1 s, `strip` close-ups; `SK.camera` dissolves every cut |
| 2.3 angles, dutch | prompt.md: dutch only for unease, 5-8 degrees, held |
| 3.5 safe area | `SK.safe('16:9' | '9:16')`, used by titles |
| 4.5 acceptance tests | `studio/test_review.py` "edge", "fast", "camera" cases; `bakeoff/defects.json` labels |

### Not in this plan

- Joint exclusion zones. No joints exist; `EDGE_LEGS` (bottom edge through 55-97% of a standing
  figure) and `neck` are the stand-ins. If "Hands and feet" (`sketch/limbs.js`, opt-in) ever
  becomes general, the limbs can return elbow, wrist and knee points and the check becomes exact.
- Gaze-based lead room: packs face us, and `o.flip` is not probed. Movement-based room is (step 3).
- A JSON shot schema. The shot list the prompt already teaches is the plan; step 1 only parses it.
- Aspect-ratio recomposition. A Short is the uncropped 16:9 frame over a blurred copy
  (`studio/shortcut.py`); a tall template film is drawn in its own 9:16 frame. Every check here
  works in fractions of whatever the frame is.
- Painted and collage figures cut inside their own painting (the picture model cropped them).
  Only pictures and words at the frame's edge are measurable; the rest is a vision check on each
  painting, a follow-up of its own. Note it in docs/known-issues.md (step 8).

## 0. Before writing code

1. `git fetch`; confirm directing is in main (`git log --oneline main | grep -i directing`).
   Worktree off main.
2. Read, in this order: probe.js's header comment (the report's fields); `motion._scopes`,
   `_edges`, `_fast`, `_camera`, `events`; `review.measured`, `SOFT`/`HARD`/`EASY`/`STRIP_KINDS`;
   `test_review.py` from the comment "what the frame's edge cuts" down (the `film()` helper builds
   a synthetic report, `edged()` adds `e` rows); prompt.md "Directing"; studio/README.md from "Three
   things now look at every film" to "The camera changing for no reason".
3. Baseline: `python studio/review.py --film <id> --machine` on the four directing bakeoff films
   (set `studio/bakeoff/directing.json`: star, keeper, vaccine, umbrella) and on two recent real
   films with people (`SK.head`) and a walking character. Keep the output: every new kind below
   is judged against it (did it fire on a real fault, did it stay quiet on a film the owner called
   good).

## 1. The shot list as data: planned size against measured (SHOT-01), and scoped overrides

Today the shot list is a `// Shots:` comment block at the top of film.js (one line a beat:
`// 0.0-3.1   "and one last star"   longing  wide, eye level; slow push ...`), or `shows` in
scenes.json for a film made in scenes. Nothing reads it.

- `studio/shots.py`: `parse(film_js_text) -> [{t0, t1, words, feeling, size, subject, meant}]`.
  Size is the first size word on the line (`wide`, `medium`, `close`, `insert`/`detail`,
  `two-shot` counts as medium); missing is `None`. Two optional tags an author may put at the end
  of a line, taught in one sentence under "Directing" in prompt.md:
  - `@name` names the shot's subject (a cast member's key, as the probe sees it);
  - `[meant]` says what the frame cuts in this shot is cut on purpose (an exit, a reveal, a
    detail). This is the spec's scoped override: a time window and a reason, never a global flag.
- `motion._shot_sizes(report, frames, shots)`: for each planned shot with a size, the measured
  size of its subject (the tagged one, else the largest figure on screen for most of the shot):
  the figure's box height over the frame height, median over the shot's frames, and the share of
  it the bottom edge leaves on frame. Bands are constants (`SIZE_CLOSE`, `SIZE_MEDIUM`, to be set
  on the baseline films; start: close when the figure's box is over 1.6 frame heights or its
  visible share under 0.4; wide when the whole box is under 0.5 frame heights). An event `shot`
  only when the plan and the measurement are two steps apart (planned close, measured wide), held
  for the whole shot: "the shot list says close on @leo at 0:06-0:08, but the frame shows him 0.3
  of the frame tall: go in, or change the plan". Author's motion check only, never the fix turn,
  until the bakeoff (step 7) says it is right.
- Overrides: `events()` drops `edge` events that fall inside a `[meant]` shot's window (and the
  new kinds of steps 2-4), and keeps them under `suppressed` in the report for `review.py
  --machine` to print. `review.measured` never sees them.
- A film without a parsable block gets no `shot` events and no overrides; nothing else changes.
- Tests (`test_review.py`): parse the example block from prompt.md; a planned close measured wide
  fires; planned wide measured wide is quiet; a `[meant]` shot silences an `edge` inside its
  window and not outside it; `test_direction.py` if it already checks the block's shape.

## 2. Headroom (COMP-01)

`motion._headroom`, same shape as `_edges` (people keys, whole-member boxes, runs held `EDGE_S`):

- Crammed: a figure whose box is entirely on frame, at least `HEAD_MIN_H` (0.25) of the frame
  tall, with air above it under `HEAD_MIN` (0.02 of the frame height): "@who is jammed against the
  top of the frame from a to b: give the head a little air, or go in close through the forehead".
- Too low: the only figure on screen, cut by the bottom edge (a medium or close shot), whose top
  sits below `HEAD_MAX` (0.35) of the frame: "@who sits low in the frame with empty air above,
  from a to b: raise the camera, or fill the air with something that belongs there".
- Exempt: wide shots (the figure under 0.5 of the frame tall), a figure inside a `[meant]` shot, a
  figure that is moving (its world centre changes more than `JUMP`/10 a second: it is on its way
  somewhere).
- Author's motion check first. Promote to the fix turn as an `EASY` `camera` finding (through
  `review.measured`, capped like `MAX_FAST`) only after step 7.

## 3. Walking room (COMP-02, movement only)

The probe's `where` (world centres per frame) already gives a figure's direction of travel.

- For a figure moving steadily within one shot (no `_cam_cuts` index in the run, displacement at
  least `ROOM_SPEED` 0.05 of the view's width a second for `ROOM_S` 1.5 s or more), the room ahead
  is the gap between its leading box edge and the frame edge it moves toward. Under `ROOM_MIN`
  (0.05 of the width) while the room behind is over 0.3, held `EDGE_S`: "@who walks into the right
  edge of the frame from a to b with the room behind it: lead with the camera, or start it further
  back".
- Exempt: an exit (its box crosses that edge within the next 1 s, look ahead in frames), a
  `[meant]` shot, a figure under 0.1 of the frame tall (a crowd, a bird).
- Not measured: room in the direction of a gaze. If a later pack records which way its figures
  face, the probe can add the transform's mirror sign (`det < 0`) per cast scope and this check
  can take it; do not build that now.
- Author's motion check only, same promotion rule as step 2.

## 4. Words over a face (COMP-05)

probe.js `x` records only small text (under `SMALL`). Add the box of every piece of text drawn on
the frame, any size, as a new field `tx` (`[x0, y0, x1, y1, text]`, thousandths, capped at 24 a
frame like `e`), kept separate so `_small` is untouched.

- `motion._overtext`: a text box that overlaps the top `FACE_PART` (0.3) of a figure's box, by
  more than `OVER_MIN` (0.2) of the text's own area, held `EDGE_S`: "the words 'X' sit over
  @who's face from a to b: move them, or move @who". Overlap with the rest of the body (a name tag,
  a label on a shirt) is told to the author only, as `text`.
- The face case goes to the fix turn through `review.measured` like an `edge`: a must, as the
  reader's `text` words when it saw the same thing (marked measured), else the machine's. Cap it
  with `MAX_EDGES`.
- Painted and collage: the probe's `p` pictures and collage.js's tagged canvases (`__sk.name`)
  are the figures there; a text box over the top third of a tagged figure picture counts the same.
- Tests: text over a head fires and reaches `measured`; the same text over the legs is author-only;
  a caption under the figure is quiet; a 0.5 s pass-over is quiet.

## 4b. Words covered, run off their card, or on other words (added 2026-12-04)

The owner, on the motion-copy bakeoff: the tax film's "25-30%" had its "2" on a red strip of the
same red from 0:07, and "objects not aligned, placed at random at the edges of the frame, or
covering each other without a proper reason" is a frequent fault. Nothing measured it: `overtext`
is words over a figure, and the strip was a plain `SK.layer` + `SK.sheet`, invisible to the probe.

- probe.js `sf`: every call of an SK function is a thing; what it paints opaque itself (fills and
  pictures, a picture only where opaque, a collage canvas inside its shadow margin; not lines,
  words, light, nor anything a cast member draws) is its surface, with its draw order and the
  things it sits in. `tx` rows gain the thing that drew the words, its chain, and how they are
  drawn (type, a label with its own ground, a stamp's ink); a collage label's box is its ink.
- `motion._covered`: `covered` (something drawn after the words over a letter of them, unless
  everything over them hides them whole -- put away on purpose; or other words on them) and
  `straddle` (words partly on a card, strip, tape or picture drawn before them, a letter or more
  on each side; their backing hides what is under it; a label with its own ground never straddles;
  the drawn look's own fills are not cards). Held `EDGE_S`.
- To the fix turn as `text` (`review.COVERED_TO_FIX`): covered a must, straddle a could-be-better,
  up to `MAX_COVERED`. prompt.md "Lay the frame out": a plan, margins, nothing over words, words
  wholly on their card or clear of it.
- Calibrated 2026-12-04 on 68 films and the two tax films (studio/README.md): with the owner's
  two rules (a figure the film draws is no card; a stamp may lie over words that still show), 2 of
  the 68 raise it, both real; covered words go to the fix turn as a must from the start.
- Known limit: the seam between two fills of one colour reads as an edge (fill colours are not
  recorded); a card's header made of a rounded fill and a square one under it.
- Not measured yet: things other than words overlapping without a reason (two cut-outs, a stamp on a
  photo). Crowding is 4c.

## 4c. Room between things (added 2026-12-07)

The owner, on the framing bakeoff's money Short: "the main problem here is the distance between
objects ... the number of objects is ok - the problem is the distance between all of them", and on
the heist film (k3a7z3): its tags almost touching in their card, its stars against their meter's
border, its name cards against the frame's white border. 4b measures words over things; nothing
measured the room between them.

- probe.js `ly`, every 4th step: every surface as in `sf` (anywhere, not only by words) and every
  shape the film outlines (a star, a border round the frame), each with its draw order.
  `SK.screen` is a group now (it only draws in screen space).
- `motion._spacing` -> `crowded`, three ways:
  - **crowd**: two pieces side by side or stacked closer than `GAP_ROOM` of the smaller one's side;
  - **pad**: a thing closer than `PAD_ROOM` of its side (`PAD_WORDS` for words) to an edge of the
    card, meter or border holding it;
  - **edge**: a whole piece held by nothing, closer than `EDGE_ROOM` of the frame to its edge.
  A piece is words, a picture, a thing an SK call drew, something with words drawn just after it
  (`NEAR_DRAW`), or a meter of outlines. Never measured: scenery the film fills (houses), a
  figure's parts, the drawn look's fills, a pattern's tiles, what lies over a picture (a picture
  holds nothing), a thing fitted centred in its holder (a screen in a phone), one set against two
  sides of it (a jar's fill, a header strip), words a holder sets itself, lines of words, anything
  moving more than `SPACE_STILL` a step, and anything held less than `SPACE_S`. Touching or overlapping
  siblings are one thing; the room asked for grows with a thing up to `SIDE_CAP`; things bigger
  than `BIG` are scenery. Repeats against one edge in a row (four name cards) are one finding.
- To the fix turn as a must, kind `crowded` (`review.CROWDED_TO_FIX`, `MAX_CROWDED`). prompt.md
  "Lay the frame out" gives the numbers: a third of the smaller one between neighbours, half a
  thing's height inside what holds it, 5% of the frame at its edge.
- What a plain opaque colour painted over the whole frame hides is not on screen: probe.js leaves
  it out of `tx`, `sf` and `ly`, so no check reads it (the heist film's name cards, each wiping in
  over the last, read as words lying on words).
- Bakeoff `spacing` (2026-12-07, kc-local `/srv/kitcut/kitcut-studio-bakeoff/spacing`): six ideas,
  the branch before the check against it. Crowded spots left in the finished films 10 -> 2; grades
  flat (professional 4.0 / 3.83, legible 4.0 both); $3.80 -> $3.98 and 16.7 -> 22.0 min a film; 3
  of the 4 crowded musts fixed in the making. The owner looked and said go.

## 5. Tangency between figures (COMP-03), optional

Two figures' boxes that stop within `TANGENT` (0.01 of the shorter frame side) of each other
without overlapping, both still, held 2 s: "@a and @b touch at the edge: separate them, or overlap
them plainly". Boxes are not contours, so expect false positives; build it only if the baseline
films show a real case, and keep it author-only.

## 6. Where each result goes

| Kind | Author (`motion` tool) | Reader | Fix turn |
|---|---|---|---|
| `edge` (exists) | yes | note | measured must, `MAX_EDGES` |
| `shot` | yes | no | no |
| `headroom`, `room` | yes | no | `EASY` `camera` after step 7 |
| `overtext` face | yes | note | measured must, with `MAX_EDGES` |
| `overtext` body | yes, as `text` | no | no |
| suppressed by `[meant]` | listed as such | no | no |

`STRIP_KINDS` gets `overtext` and `headroom` (a close-up tells the author more than a sentence).
The film record's `review` field keeps findings as today; nothing new on the record.

## 7. Bakeoff and calibration

- Labels first: add the baseline films' real faults to `bakeoff/defects.json` under the new kinds
  (umbrella's girl and tram are already `edge` labels), and `python studio/defects.py --score`
  must find them, and nothing on the films the owner called good (vaccine).
- Set: `studio/bakeoff/directing.json` plus one film with a walking character and one
  conversation with `SK.head` people. Arms: main against the branch, 30 s each, like the directing
  set (`python studio/bakeoff.py --set ... --tree ...`). Compare events per kind per film, cost
  and turns; side-by-sides for the owner in the usual compare page.
- Tune the constants on that set and write the film that moved each one beside it in motion.py.
- A kind that fires on a good film more than it fires on a labelled fault stays author-only or is
  dropped. Say so in the PR.

## 8. Docs, in the same PR

- `studio/README.md`, the review section: one paragraph per new measurement in the house style
  (which film, what it caught, the constants), after "The camera changing for no reason".
- probe.js's header comment: `tx`.
- `studio/prompt.md` "Directing": the `@name` and `[meant]` tags, two sentences, and headroom and
  walking room added to "Where the frame cuts" in one line each.
- `docs/known-issues.md`: a KI for figures cut inside a painting or cut-out (not measurable here).
- The public docs (sketch-studio repo, kitcut.ai/docs): a line in `docs/src/changes.md` only if a
  person can meet the change, which they can once the fix turn moves words off a face; the Review
  row of `how-films-are-made.md` if its wording stops being true. `npm run docs`, commit what it
  writes, its own PR there.

## 9. Order and size

1. Step 0 (half a day): baseline output saved.
2. Step 4, words over a face: the most visible fault, the simplest measurement, reaches the fix
   turn. One PR-sized piece on its own if the rest slips.
3. Step 1, the shot list as data and `[meant]`: it makes steps 2 and 3 quiet where the author
   meant it.
4. Steps 2 and 3, headroom and walking room, author-only.
5. Step 7, then promote what proved right; step 8 with it.
6. Step 5 only if the baseline asks for it.

Thresholds proposed here, all to be set on the baseline (the spec's own numbers assume a rig):

| Constant | Start | Spec's figure |
|---|---|---|
| `HEAD_MIN` / `HEAD_MAX` | 0.02 / 0.35 of frame height | 3-8% headroom |
| `ROOM_MIN`, `ROOM_SPEED`, `ROOM_S` | 0.05 of width, 0.05 width/s, 1.5 s | 60% of free space ahead |
| `FACE_PART`, `OVER_MIN` | top 0.3 of a figure, 0.2 of the text | 2% spacing between elements |
| `TANGENT` | 0.01 of the shorter side | 1% of the shorter side |
| held | `EDGE_S` 1.2 s | "sustained" |
