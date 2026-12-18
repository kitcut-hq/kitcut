# Studio: move like this video -- implementation plan

Drafted 2026-12-02 for an agent to build. **Status:** not started, not yet approved by the owner;
the questions in section 9 are hers to answer before phase 4. Build in a worktree of your own,
branched from `main` (the studio ships from `main`), behind a switch, proved before it is adopted.

## 1. What this is

A person gives a short video they like (an ad, a Reel, an intro) and gets a KitCut film, in their
own look and about their own subject, that **moves like it**: the same number of shots in the same
proportions, the same kinds of cuts and transitions, the camera doing what the reference's camera
does, things arriving and leaving with the same timing and easing. Nothing of the reference's
content is copied: not its pictures, words, brand, music or characters. Only its pace and its
motion.

The studio also needs it for itself: the conveyor promo (owner's memory, 2026-11-24) rebuilt an
analysed reference ad in code by hand, and nobody could say in numbers where the rebuild moved
differently.

**Why now.** HyperFrames (HeyGen, open source, the architecture we share, see
`docs/market-templates-2026.md`) sells "remake any video you love" through its `/reverse-any-video`
skill. The idea of measuring motion as numbers and checking a rebuild row by row comes from
`codename-zen/motionclone` (MIT, a Claude Code skill, read 2026-12-02). Take the method, not the
code: it reads DOM pages and videos of UIs, and says itself that it cannot read canvas drawing.

## 2. What already exists (read these first)

- **The owner's hand-made analysis of a reference ad**, `~/Documents/video_analysis_project/`
  (`reference.mov`, a 30 s iPhone screen recording of an Instagram ad, and `analysis/`). It is the
  ground truth for phase 1 and the model for the spec's contents:
  - `frame_metrics_README.md`: the method that worked: crop the ad out of the phone's screen,
    find the source cadence (24 fps inside a 60 fps recording, 3-2-3-2), measure once per visibly
    new frame, coarse-to-fine SAD search for whole-frame motion on a ~160 px wide copy, a 4x6
    block grid for what moves inside the frame, `ffmpeg scdet` for cuts, masks for the app's own
    overlays.
  - `SHOT_TIMELINE.csv`: one row per shot and transition (S1..S9, T1..T9): start, end, shot type,
    camera motion, subject motion, edit type, speed in px/s, evidence frames, confidence.
  - `MOTION_AND_TRANSITIONS.md`: the zoom punch measured (scale 1.00 to 1.76 in 4 frames, radial
    blur, a "lurch" before the zoom), each written as a recipe.
  - `TRANSFER_TEMPLATE.md`: keep / may change / must not copy; a timing template for any length
    (cue positions as % of the film's length); voiceover slots. This is the shape of what the
    film's author should be handed.
  - `EDIT_DECISIONS.json`: `meta, timeline, shots, transitions, graphics, motion, audio,
    other_events`.
- **`studio/motion.py`**: the studio's motion check. Frame differences a few times a second
  (`CUT = 10` % of pixels changing in a burst under `CUT_MAX_S = 0.75` s is a cut, a longer burst a
  camera move, under `STILL = 1` % is still), contact sheets of the whole film, and `events()`
  over the probe report. Reuse its thresholds; they were measured on our films.
- **`sketch/probe.js`**: our own film's motion, exactly, with no pixel reading: per sampled frame
  the camera (`cam: [scale, tx, ty]`) and a box for every call made through a cast object, in
  thousandths of the frame. The rebuild side of every comparison can use it.
- **The directing work** (shipped 2026-12-02, kitcut #105): the film's shot list and its
  beat-to-shot table, `SK.camera`, `SK.depth`, dissolving cuts. A reference's shots become this
  shot list.
- **`SK.E`** in `sketch/engine.js` (measured eases, kitcut #103): `land, glide, snap, leave, lean,
  hop, inOut, out, in, sine, back, elastic, lin`, and "How things move" in `studio/prompt.md`. Fit
  every measured move to the nearest of these and write that name in the spec: it is the
  vocabulary the film's author already writes in.
- **Gemini** (`google-genai`, already in `requirements-studio.txt`) reads video natively. Use it
  for what a shot *is* (a wide shot of a conveyor, a product close-up, an end card), never for
  numbers.
- **`studio/uploads.py`** takes pictures, voice notes and text files. It does not take video yet.

The studio's Python has numpy and Pillow, and ffmpeg/ffprobe on the machine. **No OpenCV**: do not
add it unless phase 1 shows numpy cannot do the job, and say so in numbers if it cannot.

## 3. The pipeline

```
reference video
  -> A. read it        (studio/refvideo.py, scripts/ref-video.py)   -> ref/spec.json, ref/sheet.png, ref/SPEC.md
  -> B. make the film  (prompt block + the shot list)               -> film.js as today
  -> C. check it       (the same reader on our render, + probe)     -> rows that pass or fail
  -> D. fix turn       (review.to_fix, at most two rounds)          -> the film, and what still differs
```

### A. Read the reference (`studio/refvideo.py`)

A pure-Python reader, no Claude, deterministic: the same file gives the same spec. Steps:

1. **Normalise.** ffprobe; decode to frames at the file's own rate. Find the picture: strip black
   bars, and when it is a screen recording, the app around the video (the manual analysis cropped
   the ad out of a 1320x2868 recording; find the largest rectangle whose pixels change over time
   and whose edges stay put). Find the source cadence (duplicate frames) and measure only visibly
   new frames, as the README does. Work on a copy about 160 px wide.
2. **Cuts and transitions.** Frame difference plus `scdet`; `motion.py`'s thresholds. Label each
   boundary: hard cut, crossfade (the frame is a blend of the two shots: fit `a*prev + (1-a)*next`),
   zoom punch (a scale change of more than 20 % in under 0.3 s, then a cut), wipe or slide (a
   straight edge crossing the frame), flash (brightness spike). Anything else: "other", with
   evidence frames.
3. **Camera, per shot.** Whole-frame motion between visible frames as translation plus uniform
   scale (coarse-to-fine SAD as in the README, or phase correlation; scale from a log-polar search
   or from the block field's divergence). Integrate to a track `(x, y, scale)` over the shot.
4. **Movers.** Subtract the camera, keep the blocks that still move, join neighbours into regions,
   follow each region's box across frames. Each move becomes a row: when it starts and stops, from
   where to where (thousandths of the frame), how its size changes, whether it fades.
5. **Fit the curves.** For every camera move and every mover row: normalised progress over the
   move, compared with each `SK.E` curve; keep the nearest by mean squared error, and the error.
   Measure overshoot (largest excursion past the end, as a share of the distance) and when it
   peaks. A row whose best error is over a threshold says "no named ease fits" and carries the
   sampled curve instead.
6. **Rhythm** (when the file has sound). Onsets and a beat grid from the audio envelope (numpy);
   for every cut, whether it lands within 2 frames of a beat. Never keep the audio itself.
7. **What each shot is.** One Gemini call over the video: per shot, its type (wide, close-up,
   insert, title card, end card), what it is *for* (hook, product, proof, call to action), and
   where on-screen text sits and how large it is -- not what it says.

Outputs, beside the film's other inputs:
- `ref/spec.json` (schema in section 4);
- `ref/sheet.png`: one row per shot, three frames each (in, middle, out), with the camera move and
  the movers' paths drawn over them, built like `motion.sheets()`;
- `ref/SPEC.md`: the spec as sentences for the author, in `TRANSFER_TEMPLATE.md`'s order (keep /
  may change / must not copy; the timing for this film's length; each shot; each transition).

Limits to state plainly in `SPEC.md` and in the person's docs, as motionclone does: rotation,
non-uniform scale, perspective and shape changes are not measured; a mover that is invisible at
the start of its move has a guessed start; rows with weak evidence are advisory and never fail.

### B. Make the film from it

- **Timing.** Shot boundaries and transitions are kept as shares of the reference's length and
  laid over the film's length (`TRANSFER_TEMPLATE.md` section 2). The film's length is still the
  person's choice; a reference much shorter or longer than the film is stretched, and when that
  stretch passes 2x or under 0.5x the spec repeats or merges whole shots instead of slowing
  everything down. Write the rule down with the reason when phase 3 shows which reads better.
- **The shot list.** The directing shot list is seeded from the spec's shots: the type, the
  camera move with its `SK.E` name and duration, the transition out. The beat-to-shot table puts
  the narration's beats into those shots. Narration is written to fit the shots (the template's
  voiceover slots), not the shots stretched to fit narration.
- **The prompt.** A `{REFERENCE}` block in `studio/prompt.md`, filled only when a film has a
  reference: `SPEC.md` and `sheet.png`. Never the reference's own frames beyond the sheet, and
  the sheet only for its motion. The block says in one line that the film copies motion and
  pace, never content.
- **All three looks.** Drawn and collage move through `SK.camera` and the cast; painted moves its
  paintings with the camera. A painted film can match the camera rows and the cuts; say in the
  docs that movers inside a painting are matched less closely.

### C. Check it

The same instrument on both sides, or the comparison measures the instruments: run the step A
reader on **our rendered frames** as well (the motion check already renders them,
`tools.motion()`). Use the probe report as a second, exact witness for our side: when reader and
probe disagree about our own film by more than the tolerance, the reader is wrong, and that is a
bug to fix in the reader (log it; it is the reader's best test).

Pair our shots with the reference's by order and by share of length, then check rows:

| Row | Passes when (scaled to the film's length) |
|---|---|
| shot count | equal, or the documented repeat/merge rule explains the difference |
| a shot's share of the length | within 10 % of the reference's share |
| a transition's kind | the same label |
| a transition's duration | within 80 ms, or 15 % when stretched |
| a camera move's start, duration | within 80 ms / 15 % |
| a camera move's ease | the same `SK.E` name, or both within 0.05 of each other's curve |
| a camera move's distance / zoom | within 15 % |
| overshoot | within 5 points |
| a cut on a beat | on the film's beat when the reference's was on its beat |

Movers are paired by role (the hero object, the title, the caption pill), from step A's labels and
the shot list; a mover we cannot pair is advisory, never a failure.

### D. Fix turn

Failing rows go to the existing fix turn (`review.to_fix`) as sentences that name the shot, the
number and the direction: "Shot 3's push-in starts 0.4 s late and eases like inOut; the reference
lands (E.land) in 0.25 s." At most two rounds. Then stop and record what still differs in the
film's notes instead of widening a tolerance (motionclone's rule, and ours: measure, don't relax).

## 4. `ref/spec.json`

```json
{
  "v": 1,
  "source": { "secs": 30.0, "fps": 24, "frame": [1320, 2274], "crop": [0, 496, 1320, 2770],
              "cadence": "3-2-3-2 in 60", "sound": true },
  "shots": [
    { "id": "S1", "start": 0.05, "end": 4.13, "share": 0.136, "type": "wide", "role": "hook",
      "camera": { "move": "static" },
      "movers": [ { "role": "tray", "from": [500, -120], "to": [500, 1120], "start": 0.05,
                    "end": 4.13, "ease": "lin", "err": 0.004, "scale": [1, 1], "fade": null,
                    "evidence": [12, 60, 118], "weight": "strong" } ],
      "text": [ { "box": [80, 500, 920, 560], "height": 31, "enters": "pop", "ease": "hop" } ] }
  ],
  "transitions": [
    { "id": "T1", "after": "S1", "kind": "zoom_punch", "start": 4.13, "secs": 0.167,
      "scale": [1.0, 1.76], "centre": [550, 510], "ease": "in", "blur": "radial",
      "pre": "lurch 12 px down, 1 frame" }
  ],
  "rhythm": { "bpm": 120, "cuts_on_beat": 7, "cuts": 9 },
  "limits": [ "rotation not measured", "..." ]
}
```

Positions and sizes in thousandths of the frame, as the probe report. Times in seconds of the
reference. Every number carries its evidence frames or it is advisory.

## 5. Phases (each ends with numbers shown to the owner)

**Phase 1 -- the reader, against the hand analysis.** `scripts/ref-video.py <file> --out <dir>`
(with `--list` / `--plan` as every script here). Run it on
`~/Documents/video_analysis_project/reference.mov` and compare with `analysis/SHOT_TIMELINE.csv`
and `MOTION_AND_TRANSITIONS.md`. Done when: every one of the 9 shots and 9 transitions is found;
boundaries within 1 source frame; the 8 zoom punches labelled as such with scales within 5 % of
the measured 1.76; the trays' motion found as straight, constant-speed and downward. Report the
table of hand vs reader.

**Phase 2 -- the reader, against known motion.** Make fixtures whose motion we know exactly: short
KitCut films (drawn, collage, painted; 16:9 and 9:16) rendered with chosen `SK.E` moves, camera
pushes and cuts. The probe report is the truth. `studio/test_refvideo.py` checks that the reader
recovers each ease name, start and duration within the tolerances of section 3C. Add a few
real-world clips the studio may keep (our own films and promos only; no third-party footage in the
repo).

**Phase 3 -- films from a reference, behind `STUDIO_REF_VIDEO`.** Wire B, C and D. A bake-off like
the directing one (`studio/bakeoff.py`): three references (the conveyor ad, one slow explainer
style, one fast Reel) x two films each, with and without the spec, same idea and length.
Show the owner side-by-sides (reference left, film right, the rows under them) and the pass rates.
Record cost and minutes added per film (step A's Gemini call; the reader's CPU; the fix rounds).

**Phase 4 -- the product** (after the owner's go and her answers in section 9). Studio side:
- `uploads.py`: a `video` kind (mp4, mov, webm), the size and length limits from section 9, a
  decode check like a recording's; kept and deleted on the same schedule as other uploads.
- `GET /api/limits`: the new limits, so the site's docs never type them.
- The film's request takes one `reference` upload id; the film's page shows it was used.

Site side (the sketch-studio repo; its CLAUDE.md rules apply):
- The make page and the upload link take a video; the MCP's `make_film` takes `reference_upload`
  (an upload id from `get_upload_link` or the film maker). No YouTube or other platform links in
  v1: downloading from them breaks their terms.
- A docs page ("Move like a video") with every limit as a placeholder, what is and is not copied,
  and what is not measured; a line in `docs/src/changes.md`; `npm run docs -- --studio` after the
  studio release.
- Screenshots of the new control with the `screenshots` skill.

## 6. Rules that do not bend

- **Motion and pace only.** The film never shows a frame, a picture, a logo, a word or a sound of
  the reference. The author sees the contact sheet for its motion, and the spec. A test checks
  that no reference frame reaches the render's inputs.
- **The reference is the person's to give.** The upload asks them to confirm they may use it; it
  is never used for anything but their film, and never kept past the uploads' schedule.
- **A prompt typed with it** goes through `isRussian` like every other prompt (site `lib/lang.js`).
- **Nothing sells in the MCP's answers** (site rule): the tool's text never names a price or a plan.
- **No new number typed in docs**: limits come from `/api/limits`.

## 7. Files

New: `studio/refvideo.py`, `studio/test_refvideo.py`, `scripts/ref-video.py`, fixtures under
`studio/examples/refvideo/` (our own clips only). Changed: `studio/prompt.md` (`{REFERENCE}`),
the directing shot list's seeding, `studio/review.py` (rows into `to_fix`), `studio/motion.py`
(shared helpers only, no behaviour change for films without a reference), `studio/uploads.py`
and the server's request handling (phase 4), `studio/README.md` (a section like the motion
check's), `docs/reference.md`. kitcut files are LF; keep them so.

## 8. Not in v1

Rotation and perspective; matching a person's acting (gestures, walk cycles); lip or beat sync of
characters; colour grading or the look of the reference (that is its content, and `look` is ours);
links to platforms; a reference longer than the limit; several references for one film.

## 9. Questions for the owner (before phase 4)

1. Price: does a reference cost credits on top of the film's seconds, or is it free?
2. Longest reference: 60 s? 3 minutes like a voice note? Largest file?
3. Plans: every plan, or Pro only?
4. Should the person see the side-by-side (reference and film, with the rows) on the film's page,
   or is that for the studio's own review only?
5. A reference shorter or longer than the film: stretch, or repeat/merge shots (phase 3 will show
   both)?
