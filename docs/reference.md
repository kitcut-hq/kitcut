# KitCut technical reference

The human-facing overview is the root `README.md`. This file is the full
reference: every command, setting and trap, one section per pipeline.
It was the README until 2026-09-03 and is still what CLAUDE.md, the skills
and `check-script.py` mean by "the reference".

---

# video-captions

Add word-synced burned-in captions to a video — a "real time transcript" where
the currently-spoken word is highlighted — from a YouTube URL or a local file.

Runs entirely locally: `faster-whisper` for word-level timestamps, a generated
ASS subtitle file for styling, and NVENC to burn it in. No API keys, nothing
uploaded.

```powershell
python scripts/run-captions.py --url "<URL>" --style config/presets/red-card.json
```

Roughly **0.5–0.9x the video duration** end to end on a laptop RTX 3050 Ti.
A 16-minute video takes about 9 minutes.

## What it does

```
download → audio → transcribe ∥ overlays → ass → verify → render
```

- **Stages are resumable.** Each is skipped when its artifact exists; `--force
  <stage>` reruns it and everything after; `--stop-after <stage>` stops early.
- **Transcription and overlay detection run in parallel.** They're independent;
  overlay detection drops to CPU decode so the ASR model keeps the GPU.
- **Sync is proven, not assumed.** Before rendering, the caption layer is drawn
  onto black, sampled at word midpoints, and each probe asserts the word in the
  highlight colour is the one that should be active. The pipeline refuses to
  render if this fails.
- **The output is checked too** — duration match, bitrate sanity, faststart box
  order — and a manifest with tool versions and input hashes is written beside it.

## Styling

Every visual choice lives in a preset under `config/presets/`. Never edit code
to change how captions look.

| Key | Effect |
|---|---|
| `font.family` / `font.file` / `font.fontsdir` | typeface |
| `font.cap_height_px` | **preferred way to size text** — nominal size is derived |
| `font.bold` | 1 requests weight 700 |
| `text.uppercase`, `apostrophe`, `outline_px`, `shadow_px` | text treatment |
| `card.enabled`, `colour`, `alpha`, `corner_radius_px`, `pad_*_px` | the background card |
| `card.rule.colour` / `px` / `side` | a solid strip the full width of the card, above or below it — a broadcast lower third's accent bar |
| `layout.anchor_x`, `bottom_margin_px`, `max_lines`, `max_line_width_px` | placement |
| `states.base` / `active` / `spoken` | `spoken == base` → spotlight; `spoken == active` → progressive karaoke fill |
| `pop.*` | scale animation on the active word |
| `grouping.*`, `timing.*` | words per card, breaks, lead-in/hold, fades |
| `overlays.colour` | colour of the *source's own* lower-third graphics, to dodge them |
| `render.*` | encoder, preset, cq, bitrate caps |

Presets are authored on a 1920x1080 canvas and every pixel value is scaled
automatically to the actual video, so 720p / 1440p / vertical all work.

`card.rule` exists because an accent bar is what makes a broadcast lower third
read as itself — Bloomberg Tech's banner is a white slab with a 14 px mint strip
under it, and the same slab without the strip is just a white box.
`layout.bottom_margin_px` stays the distance to the bottom of the **whole**
graphic, rule included, so adding one does not silently lift every caption.

Eight presets ship. Four are house styles: `red-card` (solid red info-card,
yellow spotlight), `red-card-vertical` (the same re-authored for 9:16, used by
the shorts pipeline), `dark-card` (near-black slab at 12% transparency,
sentence case, mint spotlight) and `dark-card-uk` (the same, widened for
Cyrillic). Four are **channel styles**, each measured off
that channel's own frames rather than invented — `eu-navy` (Europeiska Pravda:
EU-flag blue, star-yellow spotlight), `bloomberg-tech` and
`bloomberg-tech-vertical` (white banner, square corners, mint rule, amber
spotlight), and `lennys-podcast-vertical` (55%-opacity black box, white
sentence case, campfire spotlight). Every channel preset carries a `_measured`
block naming the frames it came from and the numbers read off them; that block
is the difference between a style and a guess. See **Deriving a channel's
style** in the `video-shorts` skill for the procedure.

`red-card` and `dark-card` are the two ends of a real choice, and it is not a
taste one. `red-card` was measured off a news channel: a saturated slab in
uppercase, designed to be read on a phone at arm's length over a talking head.
Put it on a **screen recording** and it competes with the product it is pointing
at — the frame is already busy, mostly white, and full of the UI the viewer is
supposed to be looking at. `dark-card` is the screencast answer: the slab
recedes, the type is sentence case rather than uppercase (word shape is what
makes a line readable at a glance, and uppercase throws it away), the lines are
narrower, and the spotlight is the accent mint `#13BA82` — the same token
`config/cards/brands/mint.json` and the lower third use, so captions, a
name label and an end card on one film read as one channel rather than three.

Its `_geometry` block records what the placement was fitted around: a webcam
bubble in the bottom-left corner and the Windows taskbar along the bottom.
`bottom_margin_px` and `max_line_width_px` are the two numbers that keep the
card clear of both, and widening the line past ~1150 makes it collide with the
bubble.

**No NVIDIA card?** `run-captions.py --encoder libx264` (and the same flag on
`cut-clips.py`) renders on CPU. The flag exists because the render blocks are
authored for NVENC, whose `-rc vbr -cq -spatial-aq` flags kill libx264 on
sight — `_overlay.cpu_encoder_args()` translates instead: `cq` becomes `crf`,
the `p1–p7` ladder becomes x264's named presets, and the NVENC-only quality
knobs are dropped rather than mis-scaled. Captions and shorts are the only
pipelines with a CPU path; screen-cut and the multicam renders need NVENC.

### Grouping is a tuned pair, and it fails typographically

`grouping.max_words` and `layout.max_line_width_px` are one setting in two
numbers: a group one word too wide for its line wraps, and the wrap orphans that
word onto a line of its own. `selfcheck` cannot see it — nothing is out of sync,
off-canvas or overlapping — so it ships. "the models are going / **to**" did.

The builder prices it, so sweep instead of guessing:

```
cards wrapping to >1 line 1/25 (4%) | of those, 0 orphan a single word onto its own line
```

Measured on the two channel presets, the shipped-then-fixed settings were in
both cases the *worst* cell of their sweep:

| preset | was | wrapped / orphans | now | wrapped / orphans |
|---|---|---|---|---|
| `lennys-podcast-vertical` (sentence case) | 5 words × 400 | 67% / 7 | **4 × 470** | 4% / 0 |
| `bloomberg-tech-vertical` (uppercase) | 4 words × 500 | 35% / 10 | **3 × 560** | 4% / 2 |

**Uppercase runs ~15% wider**, which is why the same frame takes 4 words in
sentence case and 3 in caps. And `max_line_width_px` is clamped to
`0.94 × frame − 2 × pad_x`, so past that point widening it measures identically
and the only lever left is `max_words`.

Two smaller things worth copying rather than rediscovering: `strip_trailing`
should match what the channel actually does — Lenny's keep every comma and full
stop, so the `","` inherited from `red-card` was stripping punctuation they
keep — and `text.capitalize_i` fixes the English pronoun, because Whisper's
casing is per-segment and inconsistent (312 correct "I" against 78 lowercase
from one speaker in one recording; one of them landed in a caption card).

### Highlighting the main points, not just the current word

The spotlight moves word by word and says *"this is being said now"*. It cannot
say *"this is the sentence that matters"*. `states.emphasis` is the second axis:

```powershell
python scripts/run-captions.py --input <film> --style <preset> \
    --emphasis-file projects/<id>/emphasis.txt
```

`emphasis.txt` is one phrase per line (JSON list or `{"phrases": […]}` also
work); the preset supplies the colour. Every word a phrase covers wears the
emphasis colour **for the whole life of its card** — before and after the
spotlight passes over it — so a viewer skimming a nine-minute briefing can see
where the decisions are without waiting for the highlight to arrive.

Two rules make it survive:

- **A phrase that matches nothing is a failure, not a no-op.** Borrowed from
  `apply_corrections()` for the same reason: a highlight list that quietly stops
  applying after a re-transcription is worse than no highlights, because nobody
  looks again. Quote what the transcript says *after* the manifest's
  `corrections`.
- **Emphasis and the spotlight must not be the same colour.** On
  `dark-card-uk.json` the spotlight is mint and emphasis is amber; if emphasis
  reused the mint, "this is the point" and "this is the current word" would be
  one signal and neither would read. Pick emphasis against the *card*, not
  against the base text.

One phrase every ~40 s of finished film is a good density — dense enough to
carry a skim, sparse enough that the colour still means something.

Cyrillic needed its own preset for the reason the table above predicts:
`dark-card-uk.json` widens `max_line_width_px` to **1296** and changes nothing
else. Ukrainian words are materially longer than the English its parent style
was measured on, and at 1080 the same six-word groups wrapped 37 of 219 cards
and orphaned 33. Widening the line beat carrying fewer words: 6 × 1296
gives 219 cards and 1 orphan, where 4 × 1080 also reaches ~0 orphans but at 304
cards — a card change every 1.5 s instead of every 2.1 s, and on a static
talking head the card is the only thing moving.

### Deriving a style from a reference

Measure, don't eyeball. Pull a few seconds of the reference, extract frames, and
take cap height / colours / radius / margins off a **native-resolution** frame.
For brand colours, mask a channel thumbnail to saturated pixels, quantise, and
read the dominant buckets.

## Cutting shorts out of a long video

Once a video has a `transcripts/<id>.words.json`, episodes can be pulled out of
it by quoting what is said rather than by hunting for timecodes.

```powershell
# skim the whole thing as [mm:ss] lines, then find where a line lands
python scripts/transcript-outline.py transcripts/<id>.words.json --outline
python scripts/transcript-outline.py transcripts/<id>.words.json --find "so anyway"

# resolve every boundary and print the plan without encoding anything
python scripts/cut-clips.py --manifest projects/<id>/clips.json --list
python scripts/cut-clips.py --manifest projects/<id>/clips.json
```

A manifest names the source, the transcript, and the clips:

```json
{
  "source": "outputs/<id>-captioned-1080p60.mp4",
  "words": "transcripts/<id>.words.json",
  "outdir": "projects/<id>/outputs/shorts",
  "prefix": "<id>",
  "pad": { "head": 0.15, "tail": 0.35 },
  "clips": [
    { "id": "01-something", "title": "…",
      "start_text": "ну що, тільки що кур'єр",
      "end_before_text": "наступне, друге" }
  ]
}
```

- **Boundaries are phrases.** `start_text` / `end_text` / `end_before_text` are
  matched against the transcript ignoring case, punctuation and spacing, so a
  phrase pasted out of the outline and one typed normally both hit. Plain
  `start` / `end` / `duration` in seconds still work.
- **Pads never eat a neighbour.** The pad is a guess about silence; when the
  transcript says a word is still being spoken inside it, the boundary meets it
  halfway instead, so a clip does not open on the tail of the previous sentence.
- **Cuts are frame-accurate**, because the source is re-encoded. `--copy`
  stream-copies instead — instant, but the cut snaps to a keyframe.
- Existing outputs are skipped, so editing one entry and re-running rebuilds only
  that entry; `--only <ids>` and `--force` narrow it further. Each clip gets a
  `.json` sidecar recording the exact source, boundaries and encoder settings.
- Cutting is roughly **3x realtime** on a laptop RTX 3050 Ti — five ~75 s clips
  take about two minutes.

## Vertical 9:16

Cropping the captioned master does not work: its caption cards run to ~1180 px
on a 1920 canvas while a 9:16 window is 607 px, so the crop slices the
subtitles. Cut from the **clean source** and re-render captions after the crop —
then they are sized for the frame the viewer actually sees.

```powershell
# 1. face-track the crop window
python scripts/auto-reframe.py --manifest projects/<id>/clips-vertical.json
# 2. cut: crop -> scale -> captions -> badge, one encode
python scripts/cut-clips.py --manifest projects/<id>/clips-vertical.json
```

A vertical manifest adds three keys to the ordinary one:

```json
"vertical": { "width": 1080, "height": 1920 },
"captions": { "style": "config/presets/red-card-vertical.json", "samples": 24 },
"handle":   { "text": "@name", "preset": "config/handles/vertical.json" }
```

- **Every shot is decided separately.** `auto-reframe.py` splits each clip at its
  shot boundaries and picks a treatment per shot: **static** where the face
  barely moves, **pan** where it does, and **pad** — don't crop at all, show the
  whole frame letterboxed over a blurred fill — where there is no face. Keys go
  to a sidecar that `cut-clips.py` turns into a crop whose `x` is an expression
  in `t`.
- **That default was measured, not guessed.** `--mode compare` scores each
  strategy on how far the subject sits from the crop centre and how much the
  window moves. Over these five episodes:

  | | off-centre mean | p95 | near-edge | motion |
  |---|---|---|---|---|
  | `pan` (track everything) | 27.9 px | 77 px | 0.5% | 10.5 px/s |
  | `shot` (static per shot) | 32.0 px | 102 px | 1.7% | **4.0 px/s** |
  | `hybrid` (default) | **24.8 px** | **73 px** | **0.5%** | 8.4 px/s |

  `shot` alone is steadier but loses the subject; it wins outright where she
  sits still and fails where she walks. `hybrid` beat both on every clip.
- **`pad` only ever means "no face found here".** Usually that is b-roll, but a
  shot where the subject looks away reads the same. Review them.
- **Precedence:** per-clip `crop_keys` overrides the sidecar. `crop_x` and
  `crop_pad` do NOT — a sidecar entry wins over both, and `cut-clips.py` prints
  a note when a clip sets one anyway. To override a sidecar decision, edit the
  sidecar: clear its `pad` and add `keys` across that span.
- **Captions get a slice, not a copy.** The ASS builder's `--range` /
  `--time-offset` already exist, so each clip is a view onto the one transcript
  and no sliced word files are written. Sync is still proven per clip before
  rendering.
- **Both presets need a vertical variant**, and for opposite reasons: captions
  scale by the HEIGHT ratio, so vertical makes text ×1.78 bigger in a narrower
  frame; the badge scales by the WIDTH ratio, so a landscape preset comes out
  tiny.
- **A crop cannot save wide burned-in graphics** — no 607 px window contains a
  full-width lower-third. That is what `pad` is for: those shots are letterboxed
  whole instead of sliced. It is switched by `enable` on an overlay rather than
  by cutting and concatenating segments, so it still costs one encode. Captions
  and the badge composite on top, so they are never letterboxed with the shot.

### A short out of a screen recording: `crop_rect`, `place` and `mask`

Face-tracking has nothing to track in a screencast, and the 9:16 window it would
crop to is 607 px of a 1280 px browser — unreadable. So a clip may instead name
the **rectangle to keep** on the source, which is fitted to the canvas width and
placed on a background. `crop_rect` and `place` sit on the manifest (one framing
usually serves the batch) and a clip overrides either.

```json
"crop_rect": [215, 72, 900, 535],
"place": {
  "y": 544,
  "background": "#0B0D10",
  "mask": [ { "rect": [12, 488, 190, 186], "mode": "delogo" } ]
}
```

- **`crop_rect` is `[x, y, w, h]` on the source**, and it takes precedence over
  `crop_box`, `crop_keys` and the reframe sidecar (the sidecar is not even
  loaded when the manifest sets a rect). `place.y` is the picture's top on the
  output canvas; omit it and it centres. `place.background` is `blur` (a blurred
  blow-up of the frame, as in `pad`) or any colour — **a white browser page
  blurs to a white void, so a screencast wants a flat dark ground**, which also
  gives the picture an edge and leaves the lower third free for captions.
- **`mask` removes things before anything else looks at them**, which is what
  makes the rect free to be chosen for readability. Measured on real frames
  here, only `delogo` — the default — actually disappears: it interpolates the
  rectangle from its own border pixels, so over a flat page background the patch
  *is* that background. `blur` turned a dark webcam into a grey smudge, and
  copying a neighbouring strip duplicated the buttons beside it. Both are kept
  for regions delogo cannot reach.
- **This is what a re-voiced screencast needs.** Replacing the sound makes a
  burned-in caption card contradict the new voice and a webcam PiP's lips
  disagree with it. The caption card and the taskbar sit below the rect, so the
  crop drops them; the webcam shares a band with the buttons the demo is about,
  so masking it is the only way to keep both.
- **Verify it on the render, with a detector, not an eyeball.** A stray talking
  head in a re-voiced short is the one failure nobody forgives. YuNet found the
  webcam in 30/30 sampled source frames and 0/80 sampled frames across the two
  finished shorts — and the source number is the half that makes the zero mean
  anything.
- **`place.pan`** moves the window over time as `[[t, [x, y]], ...]`, linear
  between keys and held flat past both ends. The window keeps ONE size: `crop`
  evaluates `w`/`h` once and only `x`/`y` per frame, so a window that changes
  size cannot be done in this pass at all.
- **`--list` prices the framing** — rect, output size, placement, zoom factor,
  pan keys and mask count — without encoding anything.

## Where the caption card goes

**A caption position is only safe relative to a FRAMING.** `bottom_margin_px` is
a distance from the frame bottom, not a promise about what is there: 602 px
lands on the chest of a loose podcast two-shot and across the mouth of a tight
news close-up. So the moment a crop changes, the placement is stale — and on
`g-YDNJcyuck` the crop changed twice to clear a broadcast lower third, magnified
the face, and put the card straight over two speakers' mouths. It passed every
check that existed: frame-accurate cut, right duration, 24/24 caption-sync
probes, hook inside 3 s, settled opening frame. Nothing was looking at the video
and the captions in the same coordinate system.

**`cut-clips.py` now runs this itself** after rendering any vertical captioned
manifest — the guard being a separate script nobody was obliged to run is how
the defect shipped. A failing check fails the run (the renders stay on disk for
inspection); `--no-caption-space-check` opts out, a machine without the YuNet
model under `models/face/` gets a loud skip, and dubbed cuts are skipped because
their captions are timed from dub words this checker does not read. Standalone
runs are for re-checking without an encode:

```powershell
python scripts/check-caption-space.py --manifest projects/<id>/clips-vertical.json
python scripts/check-caption-space.py --manifest ... --list   # every frame, exit 0
```

It reads the **render** — deriving where the card will land from the manifest
means re-deriving the crop, which is where two separate bugs already lived
(`docs/retro-books-giveaway.md`). Per caption group it takes the card rectangle
from `build-captions-ass.py --debug-out` and the face box and mouth landmarks
from YuNet, both in output pixels, and intersects them. FAIL is the mouth
covered or ≥15% of the face; a reviewed exception goes in the clip's
`caption_space_ok`, like `open_ok` and `checked_utc` elsewhere. The checker
resolves the style through the same per-clip override path the render uses
(`clip_style`) — its first version rebuilt geometry from the bare preset and
reported +319 px of clearance for a card position that was not on the video,
which is a guard passing for the wrong reason. To regression-prove it after
changing it: copy a manifest whose renders exist, force the known-bad margin on
one clip via a per-clip `captions` override, and run the checker against the
existing renders — same footage, same faces, so it must reproduce the shipped
failure (MOUTH covered, exit 1) without an encode. It did.

Three things it taught that no amount of looking would have:

- **Its confidence floor must be LOWER than a detector's, not equal.** A face
  the card is sitting on is a partly occluded face, so the frames the check
  exists to catch are the ones the detector is least sure about. The worst frame
  scored **0.67** and was silently skipped at `shot-detect.py`'s 0.7, while every
  well-behaved frame scored 0.72–0.80. A check that fails open on its own worst
  case is worse than none, so it also warns when a third of sampled frames have
  no face at all.
- **Test a band, not the landmark.** YuNet's mouth point is the midpoint of the
  two corners; the lower lip and chin run ~10% of the face height below it. The
  shipped frame had the landmark at y 1163 and the card top at y 1173 — a 10 px
  "miss" that a viewer reads as the mouth being gone.
- **Sometimes there is no safe placement, and that is the finding.** On a tight
  close-up the card must clear the face box (bottom y≈1345) while staying above
  the Shorts UI (y≈1540): a 174 px two-line card does not fit between them.
  Above the head is then the only option — and where the subject fills the frame
  top to bottom, even that fails and the *framing* has to change. That is what
  `crop_pad` letterboxing is for: the full source frame over a blurred fill
  keeps the channel's own graphics intact and unsliced and opens clear space
  under the band for the card.

Two clips in one manifest can therefore need different placements. A clip may
carry its own `captions` block overriding `bottom_margin_px`, `max_lines` or
`max_line_width_px`; cut-clips patches a copy of the preset into `temp/` and
says so. Only `layout` keys are overridable — colour, font and grouping are what
make a preset a channel's style, and a clip that wants those wants its own
preset.

## Where a short opens

**The hook comes first and the frame second, and getting that backwards is the
expensive mistake.** A short has about two seconds to earn the watch. On
`dHYrpun-XTs` a bad opening frame was fixed by moving the start back one
sentence — which bought a closed mouth at the price of seven seconds of
back-reference to a calculation made *before the clip began*. Frame perfect,
short ruined, re-cut a third time. Find the first concrete self-contained claim,
cut there, and only then place the exact frame within the couple of frames
around that word. If a better frame costs the hook, keep the hook.

**Check the render's caption, not only its picture.** A head that lands inside
the previous word appears in the first caption card as a word the viewer never
properly hears — that is how a cut 0.06 s inside `кажуть,` was caught, after the
picture alone had looked fine. `check-openings.py` now flags any boundary that
falls inside a word's transcript span unconditionally — that one is mechanical,
and no `open_ok` excuses it. Word boundaries are in the transcript, so land in
the gap *between* them (`кажуть,` ends 371.56, `людина` starts 371.58 → start at
371.57). A numeric `"start"` is the right tool: `resolve()` skips the pad block
when there is no `start_text` anchor, so the value lands frame-exact.

A clip that starts mid-word — mouth half open, eyes down, a hand frozen
mid-gesture — reads as a botched cut, and it is the first thing anyone sees.
Nothing else here catches it: the caption-sync probes and the duration assert
both pass, because nothing about such a clip is out of sync or the wrong length.
It is only ugly.

```powershell
python scripts/check-openings.py --manifest projects/<id>/clips-vertical.json
python scripts/check-openings.py --manifest ... --sheet     # then LOOK at the png
```

It measures **lead-in silence** — the gap between the previous word's end and
the cut — and flags anything under 0.20 s. Watch for the halving: `resolve()`
pads meet speech halfway, so a 0.24 s gap in the transcript becomes ~0.12 s of
actual lead-in.

**The number decides less than you would like.** A mouth stays open across a
short gap, so silence is not evidence the picture is settled; and some speakers
never stop. On `dHYrpun-XTs` the largest pause in the 37 seconds around one clip
was 0.28 s, so no boundary in reach was clean and the start had to be chosen by
picture. `--sheet` contact-sheets every frame inside the nearby pauses, plus the
first eight frames of the render as shipped.

That is how the clip was fixed. Opening on the phrase that carried the idea put
frame 0 mid-word; every frame of the 360.38–360.62 gap was mouth-open, and every
frame of an earlier 0.28 s gap was mouth-closed and facing camera. The start
moved back one sentence **for the picture, not for the words** — which is not a
decision the phrase-matching boundary logic can ever make for you.

A short lead-in that has been looked at and accepted is recorded on the clip as
`"open_ok": "<why>"`, so the check keeps its teeth instead of being tuned away —
the same bargain `checked_utc` strikes with the project doctor.

**A mouth-openness detector was tried and rejected**; do not re-attempt it
blind. YuNet's five landmarks give mouth *corners* but no lip contour, so
openness has to come from how dark the mouth region is. Measured against eight
frames already judged by eye, that score separated them cleanly and *backwards*
— closed mouths read darker (0.33–0.47) than open ones (0.11–0.18), because the
speaker was looking down in the open frames and the score was reading head pose
and shadow rather than lips. Eight frames from one shot, separating for the
wrong reason, is the same shape of mistake as the redaction tracker that scored
27% on frames it cut its own templates from. Doing it properly needs a
lip-contour model and a labelled set across several films.

## The handle badge

A camera glyph above an `@handle`, hopping between anchor points on a timer and
alternating between a flat glyph and a gradient one — a moving mark is harder to
crop out or paint over than a fixed corner watermark.

```powershell
# eyeball the style without encoding anything
python scripts/handle-overlay.py --badges-only --handle "@name"

# burn it into an existing file
python scripts/handle-overlay.py --video in.mp4 --handle "@name"
```

Better, put it in the clip manifest and let `cut-clips.py` apply it **while
cutting** — one encode instead of two, so the clips are not re-compressed:

```json
"handle": { "text": "@name", "preset": "config/handles/default.json" }
```

`--handle` / `--handle-preset` / `--no-handle` override the manifest per run.

The split is deliberate: the badge is drawn once per colour variant into a PNG
by Pillow — where fonts, gradients and outlines are easy — and the animation is
an ffmpeg `overlay` whose `x`, `y` and `enable` are expressions in `t`. So the
motion costs one filter pass and no per-frame Python. ASS could not have done
it: libass has no gradients.

Styling lives in `config/handles/*.json`, authored on a 1920x1080 canvas and
scaled to the real video like the caption presets.

| Key | Effect |
|---|---|
| `font.cap_height_px` / `tracking_px` / `uppercase` | the handle text |
| `text.outline_px` / `outline_colour` | dark edge so white text survives a bright frame |
| `icon.size_px` / `stroke_px` / `corner_radius_px` / `gap_px` | the glyph |
| `icon.gradient` / `gradient_angle_deg` | colours of the gradient variant |
| `motion.positions` | badge **centre** points, visited in order |
| `motion.move_every_s` / `colour_every_s` | the two independent cycles |
| `motion.colour_cycle` | which variants alternate (`flat`, `gradient`) |
| `motion.opacity` / `start_index` | |

Keep `motion.positions` clear of the caption card at the bottom of the frame.

The glyph is drawn from primitives — a rounded square, a lens circle, a
viewfinder dot — not lifted from a brand asset. It reads as a camera mark; treat
using it as attribution, and check the platform's brand guidelines if that
matters to you.

## Dubbing into another language

`dub-clips.py` translates a clip and speaks it back into the original's rhythm.
The goal is not a fluent translation on its own — it is that sound starts when
the mouth opens and stops when it closes. Read a translation straight over the
top and it drifts within seconds; what the eye catches is cadence, not phonemes.

```powershell
# translate, speak and fit -- writes <outdir>/<name>.en.wav + .en.words.json
python scripts/dub-clips.py --manifest projects/<id>/clips-vertical.json --only <clip-id>

# render the dubbed cut; captions come from the dub's own word timings
python scripts/cut-clips.py --manifest projects/<id>/clips-vertical.json `
    --only <clip-id> --dub projects/<id>/outputs/dub
```

The output is named `…-<tag>.mp4` (`en` by default), so the original is never
overwritten.

Two voices are available. edge-tts needs no key and has the wider speed range;
ElevenLabs sounds better and needs `ELEVENLABS_API_KEY` in `.env`. Each backend
gets its own default `--tag` (`en` for edge, `en-el` for ElevenLabs) so the two
coexist without overwriting each other:

```powershell
python scripts/dub-clips.py --manifest ... --only <id> --tts elevenlabs
python scripts/cut-clips.py --manifest ... --only <id> --dub projects/<id>/outputs/dub --dub-tag en-el
```

Pointing a second backend at a tag that already holds another one's dub is
refused rather than silently skipped or overwritten. Voice names are validated
before anything is rendered, against `config/elevenlabs-voices.json` — which is
also where the model comes from (`--el-model` overrides it).

Measured against each other through the identical pipeline they tie on timing
(sync 95.0% vs 93.9%, mean slot error 0.15s vs 0.18s), so choose on how the
voice sounds. The one difference clearly owned by the backend: ElevenLabs caps
`speed` at 0.7-1.2, so 14 of 26 lines sit pinned against that limit where edge
pinned 5 — it just still fits.

### How it works

1. **Segment.** Split the clip at the pauses the speaker actually took, then
   recursively split anything still longer than `--max-dur` at its best internal
   gap. Punctuation is a hint, not the rule: on this transcript Whisper stops
   punctuating entirely near the end, and a punctuation-driven split produced a
   single 25-second "unit". Gap-driven splitting gave 26 units averaging 2.9s.
2. **Translate.** Every slot goes to the translator in one request, with the
   whole passage as context and a per-slot time budget, plus a shorter `tight`
   fallback. Default engine is the Claude Code CLI, which needs no API key.
3. **Fit.** Speak the line, measure it, then re-render at a computed speaking
   *rate* so it lands in its slot. `rate` is prosodic — the voice re-times
   phonemes the way a person would — so it beats stretching the waveform.
   Duration tracks `1/(1+rate)` closely enough to aim straight at a target.
   rubberband is the last resort, and stays under ~18%.
4. **Retune.** How long a sentence takes to say is a guess until you say it.
   Slots that came out wrong go back to the translator *with the measurements*
   and only those get re-rendered.
5. **Place.** Each unit is laid at the exact time the original phrase began.

### Does it work

`sync` is the share of the clip where dub and original agree about whether
anyone is talking. It drops when the dub speaks over a pause, and when it falls
silent under a moving mouth. Measured on `01-silver-button` (78s, 26 units):

| | first pass | after retune |
|---|---|---|
| sync | 85.8% | **94.4%** |
| slot error, mean | 0.42s | **0.17s** |
| slots overrunning their gap | 0 | 0 |
| slots stuck at the slow-down floor | 14 | **2** |

That last row is the one that mattered. The first prompt gave the word budget as
a ceiling, so every line came in short and the voice had to drawl at `-18%` to
cover the gap. Rewording it as a target to *hit*, plus the retune round, fixed
it. Both numbers came from measuring, not from listening and guessing.

### Knobs

| flag | default | |
|---|---|---|
| `--max-dur` | `4.0` | longer slots translate better and sync worse |
| `--min-dur` | `0.9` | shorter than this and a slot sounds clipped |
| `--words-per-sec` | `3.2` | the per-slot word budget handed to the translator |
| `--tune-rounds` | `1` | measure-then-rewrite passes |
| `--engine` | `claude` | translation: or `openai` (needs a key), or `manual` |
| `--model` | — | model override for the translation engine |
| `--tts` | `edge` | or `elevenlabs` |
| `--voice` | `ava` / `jessica` | default follows `--tts`; `dub-tts.py --list-voices` prints both sets |
| `--el-model` | from config | ElevenLabs model id |
| `--tag` | `en` / `en-el` | names this run's artifacts; default follows `--tts` |
| `--outdir` | `outputs/dub` | where the artifacts land |
| `--plan-only` | — | segment and print, spend nothing |
| `--retranslate` | — | throw the cached text away and ask again |
| `--force` | — | re-render the audio, keep the cached text |

`--engine manual` takes a hand-written `[{"i":1,"text":"...","tight":"..."}]`
via `--translation`, which is the escape hatch when a line has to be exact. It
covers one clip (pair it with `--only`), and the retune round leaves it alone
rather than rewriting your file.

A cached translation records a fingerprint of the plan and engine it was made
for. Change `--max-dur`, `--min-dur`, `--engine` or the target language and the
reuse is refused instead of mapping old lines onto new slots by index.

### A written voice-over that replaces the sound: `--script`

`build_plan` derives every slot from the *original speaker's* pauses. That is
right for a dub — the mouth on screen is still moving — and wrong when the point
of the exercise is to replace a narration, because the old rhythm is usually the
thing being fixed. `--script` supplies the slots directly, timed against the
**picture**:

```json
[ {"t": 0.4,  "text": "Flattening turns a fillable PDF into a plain one."},
  {"t": 6.0,  "text": "Ninety-seven form fields, merged into the page in seconds.",
               "tight": "Ninety-seven form fields, merged in seconds."} ]
```

```powershell
python scripts/dub-clips.py --manifest projects/<id>/clips-vertical.json --only <clip-id> `
    --script projects/<id>/vo/<clip-id>.json --tts elevenlabs --voice brian `
    --tag vo --outdir projects/<id>/outputs/dub --plan-only
```

`t` is seconds from the start of the clip; a line runs until the next one begins
(less a breath), or to the end of the clip. Everything downstream is unchanged —
rate fitting, placement, loudnorm, the faster-whisper-shaped `.words.json`, and
`cut-clips.py --dub`, which replaces the audio outright and rebuilds the captions
from the voice-over's own timings.

- **`--script` implies `--engine manual`.** There is nothing to translate, and
  the retune round must not quietly rewrite words a human chose — it reports
  which slots overran and changes nothing, which is the signal to edit the
  script. It is for ONE clip, so it refuses unless `--only` narrows to one.
- **Script slots are `free`, and a short line is a pause, not a hole.** The dub
  path draws a short line out to fill its slot, because dead air under a moving
  mouth reads worse than a slightly long line. With nothing lip-syncing, that
  same stretch is just a drawl, so `fit_unit` skips it for script units.
- **`sync` in the report does not apply here.** It measures agreement with the
  original speech, which a voice-over deliberately discards; it read 79% on a
  perfectly good take. The gate for a written voice-over is instead: every line
  reports **`natural`** (no rate change, no `tight` fallback, nothing squeezed),
  no slot overruns the clip, and the spoken words are the written ones.
- **Verify the words by transcribing the voice-over back.** A TTS engine can
  garble a numeral or an abbreviation and the fit report will not notice. Run
  `transcribe-words.py` over the generated wav and diff it against the script —
  it is local, free, and it is the only check that reads what was actually said.
- **Expect to re-time two or three passes.** A neural voice reads faster than a
  words-per-second estimate, so the first pass comes in short everywhere; then
  the tail turns out to have no slack and each fix moves the squeeze along.
  Shorten a line rather than letting ElevenLabs run at its +20% speed cap.

## A screencast out of two recordings

A screen capture and a phone pointed at your face are two clocks and one story.
`sync-tracks.py` lines them up and proves it, `screencast-cut.py` throws away the
dead air and composites the result in a single NVENC pass.

```powershell
# 1. measure the offset -- and look at the frames that prove it
python scripts/sync-tracks.py --manifest projects/<id>/screencast.json --verify

# 2. read the timeline before spending an encode
python scripts/screencast-cut.py --manifest projects/<id>/screencast.json --list

# 3. render
python scripts/screencast-cut.py --manifest projects/<id>/screencast.json
```

### The camera is the master clock, not the screen

The phone is the stream that has the sound, and it is the one that covers the
whole shoot -- recording starts before you begin talking and stops after you
finish, while the screen recorder is started and stopped in the middle. So the
film is laid out in camera time and falls into three acts, decided from the
footage rather than declared:

| act | when | layout |
|---|---|---|
| intro | camera rolling, no screen yet | camera fills the frame |
| core | both rolling | screen, camera as a square |
| outro | camera still rolling, screen stopped | camera fills the frame |

Nothing configures this. Segments are split at the screen-coverage edges and
each one gets the only layout it can have. A shoot where the two happen to start
together simply has no intro act.

### Finding the offset when one track is silent

A screen recorder that captured no audio leaves nothing to cross-correlate
against. Three sources, in increasing order of trust:

- **`creation_time`** — both containers stamp the *start* of capture in UTC, so
  they subtract directly. Whole-second granularity, so it is a seed good to
  about ±1 s, not an answer. Sanity-check the direction: if a stamp were the
  *end* of capture, a long take would have to overlap the clip recorded before
  it, which one camera cannot do.
- **`--correlate`** — the screen changes when keys are pressed and the mic hears
  those keys, so screen change-energy against high-band audio energy should
  spike at the true offset. On a Claude Code session it does not: output streams
  silently and speech moves the audio without touching the screen. The peak's
  z-score against the rest of the search curve is reported and anything under
  `--min-confidence` is **refused**, not quietly used. On this shoot it scored
  2.3 and was thrown away.
- **anchors** — a phrase in the transcript pinned to a time on screen. The good
  ones are events you can date from the screen alone and that the narration
  names as they happen: a session picker opening while he says *"here are
  several sessions"*. Two of those, 341 s apart, agreed to 0.11 s and landed
  within 0.17 s of the metadata seed.

`--verify` writes paired frames — screen on the left, camera on the right — at
the moments the screen moved most, because a frozen frame proves nothing: two
identical screenshots look aligned at every offset.

### The cutting rule

A pause is dropped only where the speaker is silent **and** the screen is not
doing anything. Silence alone is the wrong test on a screencast: the long wait
while output streams is the one silence a viewer needs to see. On the shoot this
was built for, 91% of the screen was a frozen frame, so it is the freeze mask
that keeps the cut from being driven by breathing alone.

Each drop keeps `air` seconds at both ends, so a join never clips the words
around it, and anything left shorter than `min_drop` is not worth a cut.

### The manifest

```json
{
  "id": "claude-demo",
  "screen": "sources/screen-2026-08-26.mp4",
  "camera": "sources/IMG_2695.MOV",
  "camera_rotate": "none",
  "words": "transcripts/claude-demo.words.json",
  "canvas": { "width": 1920, "height": 1080, "fit": "pad" },
  "pip": { "corner": "bottom-left", "size_px": 360, "margin_px": 48,
           "crop_x": 0.46, "corner_radius_px": 18, "border_px": 3 },
  "cut": { "min_silence": 0.7, "air": 0.22, "min_drop": 0.3,
           "silence_db": -34, "freeze_db": -60, "require_frozen": true,
           "force_over": 1.2,
           "camera_when_frozen_over": 100.0, "cutaway_lead_out": 3.5 }
}
```

- **`camera_rotate`** is `auto` (believe the file), `none` (the tag is wrong) or
  an angle. Look at a frame before choosing — see the gotcha below.
- **`fit`** is `pad` (pillarbox, nothing lost) or `crop`. A 3840x2280 capture is
  32:19, *taller* than 16:9, so `pad` lands it at 1818x1080 with 51 px bars and
  `crop` trims 120 px of source height instead.
- **`crop_x` / `crop_y`** place the square inside the camera frame, 0 to 1. The
  square itself is `min(iw,ih)` — an expression, not a probed number, so it
  stays square whichever way round the source turns out to be.
- **`cut`** knobs are the tightness dial. `--list` prints what each setting
  actually costs before anything is encoded.

`--plan` writes `projects/<id>/<id>.cuts.json`, a keep-list of
`[start, end, layout]` in camera time. Edit it and re-run with `--cuts` to
override any decision the planner made.

### Tuning the cut

Three knobs decide how hard the cut bites, and one decides when the screen stops
being worth looking at:

| key | |
|---|---|
| `min_silence` | ignore gaps shorter than this |
| `air` | seconds of breath kept at each end of a cut |
| `force_over` | a silence this long goes **even if the screen is moving** |
| `camera_when_frozen_over` | once the screen has sat still longer than this, show the camera full-frame instead |
| `cutaway_lead_out` | come back to the screen this early, before it moves again |

`force_over` exists because `require_frozen` is a guard against jump cuts
mid-animation, not a reason to sit through a long dead spell just because output
happened to be scrolling behind it. On this shoot it recovered another 4 s that
the freeze mask was protecting for no good reason.

`camera_when_frozen_over` is the one that changes the film rather than its
length. A picture-in-picture does not rescue a frozen frame — 95% of the canvas
is still dead — so past a threshold the camera takes the whole frame and the
screen comes back when it has something to show. **Test the frozen RUN, not the
overlap with a kept segment:** pause-cutting chops a dead region into many short
segments, and asking each to clear the threshold on its own means the deadest
stretch in the film qualifies for nothing. That was the first version, and it
silently cut away for 0.0 s.

`cutaway_lead_out` matters more than it looks. Narration points at the screen
("внизу можна подивитися…") a second or two *before* the thing it points at
happens, so returning on the exact frame the screen moves leaves the viewer
staring at a face during the sentence that sends them to the screen.

Sweep them before committing to any — `--list` prices each setting without
encoding anything. On this shoot:

| min_silence / air / force_over | cuts | removed | core |
|---|---|---|---|
| 1.5 / 0.40 / off | 11 | 27.1 s | 7:53 |
| 0.8 / 0.25 / 1.2 | 33 | 45.6 s | 7:35 |
| **0.7 / 0.22 / 1.2** | **37** | **49.0 s** | **7:32** |
| 0.5 / 0.15 / off | 62 | 58.2 s | 7:22 |

Below about 0.7 s the cut count climbs faster than the runtime falls — 62 cuts
in seven minutes is one every seven seconds, and 0.15 s of air starts clipping
consonants.

### Where the film starts and ends

`film.start_text` / `film.end_text` quote what is said rather than naming a
timecode, so the bound survives a re-transcribe. Left out, the film runs from
0.6 s before the first word to 0.8 s after the last.

A phrase lands on the word's own edge, which cuts the instant the speaker stops
— audibly abrupt, and tighter than that default. `start_pad` / `end_pad` buy the
breath back. They default to 0, so a manifest already cut against a phrase keeps
the timing it shipped with.

```json
"film": { "end_text": "Desktop Sharing", "end_pad": 0.8 }
```

Worth cutting to: `claude-demo` ends there because the speaker turns away at
7:37 of the finished film and gives the last sentence in profile, to a phone
that is switched off. The audio is fine; the picture is not. **Read the picture,
not just the transcript** — a sentence that reads well can be delivered to
nobody.

### Bookends, and picture that has nothing to say

Footage shot separately — an intro recorded after the fact, a silent shot of the
rig — goes in `bookends.open` / `bookends.close`. Each is a clip from a source of
its own, rendered to the same canvas and concatenated as another act:

```json
"bookends": {
  "open": [
    { "id": "px-intro",
      "source": "sources/PXL_20260716_160930856.mp4",
      "start": 0.6, "end": 23.1,
      "broll": [
        { "source": "sources/PXL_20260716_155547234.mp4",
          "at": 8.8, "dur": 7.6, "from": 48.0 }
      ] }
  ],
  "close": []
}
```

`start` / `end` accept `start_text` / `end_text` instead, resolved against a
`words` transcript of that clip.

**`broll` is how a silent clip earns a place.** The bookend's own sound runs the
whole way; only the picture cuts away and back. `at` is the offset into the
bookend, `dur` how long the cutaway lasts, `from` the in-point in the b-roll
source. The parts are checked to tile the bookend exactly — a gap or an overlap
would leave the picture and the sound different lengths, and that is refused
before anything renders rather than discovered afterwards.

The setup take on this shoot transcribed to **zero words**. As an act of its own
it would be 75 seconds of silence; laid under the line about combining files
from two phones, it is the only shot in the film that shows the rig.

Because acts are concatenated, each one is normalised to the canvas and to
48 kHz stereo before the join. That matters more than it sounds: the camera here
is mono 44.1 kHz and the bookend was shot on a different phone at stereo 48 kHz,
and `concat` refuses a mismatch outright.

### What it checks before shipping

Duration against the keep-list, output dimensions against the canvas, that the
output carries no rotation, and that the audio is **not silent** — which is the
failure that made this pipeline necessary in the first place.

## A screencast with no soundtrack at all

`screencast-cut.py` above cuts a screen recording against a camera take that
carries the sound. Sometimes there is no camera and no microphone: Windows'
window capture, started from the Game Bar, writes a **digitally silent** AAC
track — `-91 dB` mean *and* max, which is not room tone, it is zero — and the
voice-over is recorded later against the finished film.

That breaks every silence-driven decision in that pipeline. `min_silence`,
`force_over`, the whole keep-list: they all reduce to "cut everything" or "cut
nothing" when the audio never crosses any threshold. Measure the picture
instead.

### One command, twelve stages, two stops

```powershell
python scripts/screencast-pipeline.py --project <id> --target 8:00
python scripts/screencast-pipeline.py --project <id> --target 8:00 --approve --upload unlisted
```

The first edit of this kind took six hours as ~40 hand-typed commands; the
retro is `docs/retro-books-giveaway.md`. The pipeline runs the same work in
the only order that does not waste it, and every stage fingerprints its inputs
into `temp/pipeline/<stage>.json` so a rerun after one manifest edit costs one
piece and one gate:

| stage | script | what it guarantees |
|---|---|---|
| import | `import-footage.py` | desktop + phone captures found, duplicates dropped, ordered by real capture start, audio checked |
| proxies | `make-proxies.py` | everything after reads the working size, once |
| activity | `screen-activity.py` | per-region motion; the panel divider *found* (`--find-panel`) |
| ocr | `scan-pii.py` | every sampled frame read **once**, cached; rules are a second pass |
| track | `track-blur.py` | each secret's pixels followed; templates pooled across the session |
| recall | `track-blur.py --recall` | the tracker measured against the OCR hits; **stops below the bar** |
| review | `redaction-review.py` | **the stop**: a before/after sheet of every redaction; nothing renders unapproved |
| smoke | `screen-cut.py --smoke` | 30 s of the busiest source through the full graph, in a minute |
| draft | `screen-cut.py --hot --draft` | **the second stop**: a half-resolution trailer of the riskiest minute, for a human to watch |
| render | `screen-cut.py` | content-addressed pieces, stream-copy join |
| gate | `render-gate.py` | the secrets' own pixels searched on the *render*; `--patch` and loop |
| upload | `yt-upload.py` | unlisted, only after a clean gate and an approved look |

The individual tools remain usable on their own; the pipeline is what makes
the order and the caching un-forgettable.

### Drafts: proof cheaper than the product

The render is the product, not the proof. Two levers, kept separate because
they answer different questions:

- `--draft` — half resolution, fast encoder preset, ~4× faster. Every rect in
  this pipeline is a fraction of the frame, so a draft is a *valid* review of
  the redaction; what it cannot judge is fine text legibility, which the final
  and the gate cover.
- `--range 2:00-3:00` or `--hot` — a stretch of *film* time mapped back
  through the cut, or the risky moments (every secret's first appearance and
  every hand rect, a few seconds each, ~a minute). For reviewing one issue.

They combine (`--hot --draft` is the pipeline's `draft` stage), write to their
own output name and their own piece cache, and never touch the film the
manifest names. The 30-second `--smoke` stays at final settings on purpose —
its job is the filter graph and the encoder, which a draft cannot validate.

### The register: `docs/known-issues.md`

One entry per thing that bit us or that the tools cannot do — id, status
(`limitation` / `open` / `fixed`), stage, symptom, cause, fix. It is the
canonical home; Gotchas below keeps the prose for traps in tools we do not
control, and journals and retros link to it by id. The pipeline **reads it at
start** and prints every open issue and limitation for the stages it is about
to run, so the register is seen on every run rather than remembered on some.

### The reviewer's recording is an input

The best review of the first cut was the user's own: they scrubbed the film in
a player with its timecode visible in the corner, recorded the screen, and said
what was wrong. Turning that into a ticket list by hand — transcribe, read the
timecode off each frame, map film time back through the cut — took forty
minutes. `review-ingest.py` does it in two:

```powershell
python scripts/review-ingest.py --manifest projects/<id>/screen.json --recording <review.mp4> --target 8:00
```

It transcribes the narration, OCRs the player's timecode from the bottom-left
corner **per segment**, groups consecutive segments that read the same
timecode into one remark (one remark per frame paused on — the reviewer's own
unit, not a speech pause), and maps each through the render plan to a source
and a source time. It appends a dated table to `projects/<id>/review-notes.md`
with an empty *disposition* column and changes nothing else: what to do about
a remark is a decision, and the manifest is edited by the person or the gate.

```powershell
python scripts/screen-activity.py --src <proxy> --list --probe-motion
python scripts/scan-pii.py        --src <proxy> --out temp/pii/<base>.pii.json --report
python scripts/track-blur.py      --src <proxy> --outdir temp/track/<base> --manifest <screen.json> --recall
python scripts/screen-cut.py      --manifest <screen.json> --list --sweep
python scripts/screen-cut.py      --manifest <screen.json> --target 8:00 --smoke
python scripts/render-gate.py     --manifest <screen.json> --target 8:00 --patch
```

### Activity is measured per region, not per frame

`screen-activity.py` decodes small and slow (gray, 320 px wide, 6 fps) and
counts the fraction of pixels that changed by more than a noise floor. A static
screen scores ~0; typing and scrolling score high. The threshold is on the pixel
**delta**, not on equality, because H.264 at 4K re-quantizes flat areas between
keyframes and an untouched screen still flickers by a few levels.

One number for the whole frame is not enough, and the footage says so. On a
screencast of an agent working, two very different things both read as "the
screen is moving": the human clicking through a checkout, and an AI streaming
text into a side panel. So activity is measured per **named region** and the
edit is a three-way decision:

| what is moving | what the cut does |
|---|---|
| `main` — the browser | keep at `keep_speed` (1x by default) |
| only `panel` — Claude thinking | run at `speed` |
| nothing | drop it |

`--probe-motion` finds the panel for you rather than making you hunt: it reports
which eighth-of-the-frame cells move during otherwise-still stretches. On the
`books-giveaway` footage every recording named the same column, and measuring
the vertical edge across six timestamps per file put the Edge side-panel divider
at **x = 0.748** on all five recordings that had it open.

Without the region split there is nothing to fast-forward *with*: whole-frame
activity says 80% of that footage is dead, but the interesting 20% and the
boring 20% look identical to it.

### A spinner never stops, so `ignore` it

A "thinking" animation, a blinking caret, a taskbar clock or the recorder's own
running timer keeps a dead screen permanently above any threshold, and nothing
is ever cut. `ignore` rectangles are given in **fractions** of frame size, so
they survive a resolution change, and are blanked before the difference is
taken. The phone screen recordings here ignore `0,0,1,0.04` — the status bar
with its clock and the red recording dot.

### Hold, or the film strobes

Thresholding the raw activity track produced **1094 segments** across 47 minutes
and a film that flickered between 1x and 6x several times a second. Screen
activity is bursty in a way that means nothing: text arrives in packets, a
scroll is a flick and a wait, a caret blinks.

`hold` dilates each region's boolean track forward and back — "it moved within
the last second, so it is still moving", which is what a viewer perceives
anyway. `panel_hold` is longer (2 s) because streaming text is burstier than a
mouse. That one change took the same footage to **579 segments**.

Then any run shorter than its class minimum is absorbed into a **neighbour**,
repeatedly, until nothing short is left — into the *longer* neighbour, not
always back to "keep". Absorbing to keep put a visible hitch in the middle of
every fast-forward, because half a second of panel flicker inside a two-minute
wait belongs to the wait.

Finally `air` hands back a fraction of a second at each end of a dropped run
**at 1x**, so a cut lands on stillness. The first version handed it back as
*sped* footage, which is not breath — it is a quarter-second lurch on either
side of every join.

### Length is a decision, so price it

`--list` prints where the runtime actually goes, and the answer is usually not
where you would guess:

```
  source                                      in    drop      1x sped in     out  segs
  TOTAL                                  47:14.4  3:17.2 21:45.5 22:11.7 25:27.4   579
```

Only 3:17 of 47 minutes is truly dead — the spinner means something is nearly
always moving. Raising `speed` from 6x to 12x only moves the film from 25:27 to
23:36, because **21:45 is held at 1x** and no panel setting touches it. That is
what `keep_speed` is for, and `--target M:SS` solves for both together, keeping
the panel:work ratio the manifest asked for:

```
  --target 8:00.0: x3.18 on both speeds -> work 3.18x, waiting 19.07x, giving 8:00.5
```

`hold_1x` windows on a source are forced to 1x whatever the picture is doing and
do **not** scale with `--target`. That is the point of them: "show each of the
eight books" is a content requirement, and no motion metric knows which page
matters. The solver reports the floor they impose.

`--sweep` prices a grid without encoding anything; `--sheet` writes one frame per
kept segment and per blur rect, which is the check that costs nothing.

### Blur runs in source time, before the cut

This is the same trap as the name label's `at` being *film* time. Once segments
are dropped and others run at 19x, a window measured against a source timecode
no longer lands where it was measured. Rather than map every window through the
cut, the **mask** is painted upstream of the trim — the tracked mask stream
plus one white `drawbox` per hand rect, `enable`-gated in source time — so a
rect verified against a source frame stays verified. The mask is then cut on
exactly the boundaries the picture is cut on, and the one gaussian runs
**after** the trim, on the frames that survive.

The order inside the pass is deliberate: `scale → paint mask → trim → concat →
blur → pad`. Scaling first makes everything run at 1080p instead of 4K; the
first version blurred before the trim, which kept the windows in source time
but spent the gaussian on all 47 minutes of footage to keep 8 — measured on 60 s
of a real proxy producing the same 10 s: 8.4 s before the cut, 3.5 s after it
(KI-021). Padding after the concat means the canvas is applied once. `box` and
`pixelate` rects stay per-rect and upstream, because a crop is cheap and a
mosaic has to be built at the rect's own scale.

`mode: "blur"` is the default — the user's words were "blur, not black out" —
and it is one downscale/gblur/upscale of the whole frame shown through the
mask, so rect count adds nothing to per-frame cost. `pixelate` remains as a
per-rect mode for a field that should read as deliberately hidden: a `crop →
scale down → scale up with `neighbor``, `enable`-gated to its window.

### Finding what to blur, instead of scrubbing for it

A screencast of somebody buying things is a screencast of somebody typing their
card number, with other people's names, phones and delivery addresses sitting on
the page while it happens. Deciding what to blur by scrubbing is how a phone
number reaches YouTube: the eye skips the one frame between two identical-looking
ones, and 4K screen text is unreadable at the zoom a human scrubs at.

`scan-pii.py` samples, OCRs (RapidOCR on onnxruntime — no torch), and matches
patterns that describe the **shape** of the secret rather than its value: a card
number is 13–19 digits that pass Luhn, a CVV is three digits next to the word, a
Ukrainian mobile is `+380` and nine more, an IBAN is `UA` and 27. Each hit is
reported with the time it is on screen **and** the box it occupies in frame
fractions — exactly the shape a `blur` entry wants — and `--emit` writes those
entries so the manifest is generated from measurement rather than typed from
memory.

Two things it taught us on this footage:

- **Luhn is what makes the card rule usable.** `Замовлення #1806413786` is ten
  digits in a row and is not a card. Without the checksum every order number on
  every confirmation page becomes a false positive.
- **Match the mask's shape, not its glyph.** Privat24 draws a bullet; this OCR
  model returns `----`, another returns `****`, a third drops it. Requiring the
  full 27-character IBAN found *nothing* — the field is always drawn part-masked
  (`UA57 ---- 1111111`). The prefix plus any digits is the real signature.

`--match NAME=REGEX` rides the same pass, because the expensive half is the OCR,
not the matching — so "where does each order confirmation appear" costs nothing
once the frames are being read anyway.

A third lesson cost a proof frame to find: **the country code is optional.**
The first phone rule required `+38`, and a Claude panel summary reading
`(Київ, відділення 57, 0XXXXXXXXX, <recipient name> — «Іздрик…», 430 грн)`
sailed through it — city, branch, phone and full name, in the clear, in the
national `0XX` form. A Ukrainian mobile is 0 plus nine digits however it is
punctuated, and `check-screen.py` holds that shape as a fixture (with
synthetic values: the fixtures test shapes, and this file is shared).

**It is a net, not a clearance.** OCR misses rotated, low-contrast and
partly-scrolled text, and it cannot know that a first name plus a Nova Poshta
branch identifies a real person. A clean report means "nothing obvious left",
never "safe to publish" — look at the `--sheet` frames before you encode.

Two habits make the net much tighter:

- **`--sheet` composites every rect active at that instant**, not one at a
  time. The one-rect proof is actively misleading: it showed a card panel
  "covered" while a full IBAN two rects away sat in the clear, because the rect
  meant to catch it was drawn on its own frame.
- **Scan the RENDER, not just the sources.** The film is 1080p and eight
  minutes, so a pass over it costs a few minutes and checks the thing you are
  actually about to publish — including anything a source-time window missed
  because the cut moved it.

```powershell
python scripts/scan-pii.py --src projects/<id>/outputs/<id>.mp4 --report --fps 0.25
```

Anything that comes back is a rect that did not land. Fix it in the manifest,
not by trimming the film.

### Transcode once, at the size the work happens

Every pass over this footage decoded 3840x2280 and threw most of it away in its
first filter: `screen-activity.py` analyses at 320 px wide, the render's first
step is a scale to 1080p, the contact sheets are 480 px tiles. That decode is
the dominant cost of the whole pipeline and it was being paid on every
iteration.

```powershell
python scripts/make-proxies.py --manifest projects/<id>/screen.json --list
python scripts/make-proxies.py --manifest projects/<id>/screen.json --verify
```

It writes one file per source at the canvas fit size and records the path on
each source; `screen-cut.py` reads it automatically, and `--no-proxy` goes back
to the originals. On this project the proxies are **3% of the source bytes**
(4.5 GB -> 38 MB for the longest recording).

Why this is safe rather than a quality trade:

- **Every rectangle in this pipeline is a FRACTION of the frame, never a pixel
  box.** Blur rects, `ignore` rects and region definitions all are. Proxy and
  original are interchangeable by construction, so there is no "now apply the
  decisions to the big one" step to get wrong.
- **The proxy is the working resolution, not a preview.** The deliverable is
  1080p, so the scale has to happen anyway — doing it once up front is strictly
  less resampling than doing it inside every render.
- `screen-cut.py` **skips the scale filter entirely** when the input already
  matches the fit size, so the proxy is not resampled a second time.
- Screen text is where H.264 hurts most, so the proxy is encoded at `cq 16` and
  `--verify` scores it against the source frame by frame rather than assuming.

**OCR reads the proxies too.** An earlier version of this section claimed OCR
needed the originals because text recognition is resolution-bound. It is — but
the scan runs at 1600 px wide and the proxy is 1818 px, so nothing is lost, and
decoding 4K for it was pure cost. The lever on OCR time is fewer frames
(`--skip-static`) and the per-frame cache, not larger ones.

### Blur follows the pixels, not the clock

A blur rectangle anchored to a **time window** is the wrong primitive, and
every leak this project chased came from that one mismatch: scan-pii reports
"this phone number is at (x,y) around t=204", the page scrolls, the field
moves, the rect does not. The blur lands on the wrong rows and the secret
stays sharp somewhere else. Widening rects, merging rows, blanketing whole
panels — all of it was compensation for anchoring to the wrong thing.

The right primitive is standard, and editors call it **tracked redaction**:
detect once, then track. A screen recording is the *easy case* for it,
because a browser renders the same text pixel-identically every frame it
appears — no lighting, no noise, no perspective. So:

```powershell
python scripts/track-blur.py --src <proxy> --pii <pii.json> --outdir <trackdir> --manifest <screen.json> --list
```

`track-blur.py` cuts each secret scan-pii found out of the frame as a pixel
**template**, then finds those pixels in every frame with normalized
cross-correlation (`cv2.matchTemplate`). Wherever they are — scrolled,
repeated twice on screen, back after a page change — that is where the blur
goes, sized exactly to the match. Content-anchored, and minimal by
construction. The manifest points a source at its track dir with `track`, and
`screen-cut.py` feeds the resulting mask stream as a second input: the frame
is blurred **once** and shown through the mask, so box count adds nothing to
per-frame filter cost.

The cost model is what makes it fast: unchanged frames reuse the previous
boxes (60–80 % of a screencast); a tracked instance is re-found in a local
window; only a lost template pays a full-frame sweep, at half scale, and only
every 15th frame once it has gone cold. A 55-second clip tracks in 26 s.

Three findings that are now constants in the script, all verified on the
Privat24 clip:

- **Match across scale.** The app draws the same account number at list,
  detail and form sizes, and NCC only matches its own size. A template is
  searched at ×0.75 / ×1.0 / ×1.3, and one variant is kept per rendered
  height that OCR saw.
- **Refuse tiny templates.** A 39×11 "UA39" patch carries so little structure
  it cleared 0.90 NCC against a *face*. Anything under 48 px wide or 12 σ of
  contrast is not evidence and is dropped at collection; the wider templates
  on the same row cover it.
- **The mask stream must outlive the source.** `alphamerge` pairs frames
  one-to-one; a mask that ends early stalls the graph exactly like the
  looped-PNG alpha in the shorts pipeline. The concat listing is written
  seconds longer than the source on purpose.
- **Pool the templates across recordings.** One session's secrets cross its
  recordings: the card number typed into the Claude panel in one capture was
  OCR-read only in *another*, so a per-source pool left it sharp exactly where
  it mattered. `--pii` takes every same-geometry scan at once; the pixels are
  still cut from the file each hit was found in, at working resolution.

And the honest boundary, written down so nobody re-learns it: tracking loses
where the pixels themselves change — text the user *selects* (white-on-blue
does not match a template captured black-on-white), a window-switcher
thumbnail rendering a title at arbitrary scale, a photographed screen
(handheld footage: 14 % recall), and anything OCR never saw, which has no
template at all. Those cases carry hand `blur` rects in the manifest, each
with its reason. Tracking is the tool for consistently-rendered browser
footage; it does not replace looking at the frames.

The masks are one PNG per stretch of stable boxes — a still page costs one
PNG however long it holds — turned into a stream by the concat demuxer.
Hand-measured `blur` rects still work and ride the same pass; they are for
what OCR cannot see at all (the monobank card faces).

### Redact the film, not the footage: `film-redact.py`

Tracking in **source** time is right for a film that is mostly its footage.
It stopped being right for this one, and the numbers said so before any
argument did: a readable secret is on screen for **148 of the film's 480 s**
(31 %), 133 of 160 gate hits sat in the stretches running at 3x, and one
round of render → gate → patch cost **2 h 16 m**. Secrets were not a few
patches on this film; they were its normal state.

Worse, every serious bug lived in one place — the **mapping** from source
time back to film time, through the cut, the speed change and the pad. Twice
the `fps` filter labelled a sampling slot rather than a frame (KI-006,
KI-022); at 19x, half a second of mislabelling is nine seconds of source, so
the gate patched windows the secret was never in and four rounds converged on
nothing.

So the film-time pipeline removes the mapping instead of debugging it:

```powershell
python scripts/screen-cut.py  --manifest projects/<id>/screen.json --target 8:00 --no-redact
python scripts/film-redact.py --project <id> --states --detect -j 8
python scripts/redaction-review.py --manifest projects/<id>/screen.json --states --html
python scripts/film-redact.py --project <id> --blur
python scripts/film-redact.py --project <id> --gate
```

Cut the film unredacted, then work on the film itself. One timebase, no
mapping, and a gate that asks the answerable question — *is every box we
found actually blurred on the render* — instead of re-scanning 14,400 frames
for secrets it has already located.

**The unit of work is the screen state, not the frame.** The film has 14,400
frames and about 500 page-scale changes; detecting on every frame is 28x the
work for the same answer. `--states` segments the film into runs showing the
same thing — 1,330 of them here, in 1:56 — writes one representative frame
per state, and `--detect` OCRs those. The boxes then carry across the state's
whole run, and `--blur` paints one mask per stretch of identical boxes.

Two traps found while building the segmenter, both worth the reader's time:
`select`'s frame counter **restarts when the decoder re-initialises** (it does,
at the portrait phone clip), so a frame must be asked for by TIME and never by
index; and piping full-resolution frames out of ffmpeg to write them in Python
is 89 GB of pipe for this film — let ffmpeg write the PNGs itself, which does
700 in 28 s.

**What detection actually costs, measured rather than hoped.** 2.7 s per rep
frame (0.86–4.36 s over ten reps spread across the film). One process alone
manages 0.37 rep/s; **eight workers manage 0.44** — 19 % more, not eight
times more, because the OCR model is memory-bound and not core-bound. Two
things follow. Do not size `-j` as though it scaled: `--jobs 8 --threads 1` is
about the ceiling this machine has. And onnxruntime **ignores** `OMP_NUM_THREADS`
and every other thread environment variable — its pool must be set in the
constructor (`--threads`, KI-024), and left unset each of eight workers opens
a pool per core and the pool runs *slower than one process*.

An hour of OCR will be interrupted, so `--detect` checkpoints every 25 reps
and resumes where it stopped (`--fresh` to start over), and it should be
launched detached rather than under anything with a timeout. Losing 17 minutes
of finished work to a killed run is a fixable mistake and only had to happen
once (KI-025).

**What the detector cannot read still needs a rect.** Film time gets its own
escape hatch, `film_blur` on the manifest, in the film's own seconds:

```json
"film_blur": [
  {"rect": [0.41, 0.22, 0.18, 0.05], "when": [131.0, 148.5],
   "why": "card face drawn as artwork; no text for OCR to find"}
]
```

`mask_runs()` unions those into every state their window overlaps, a review
decision never clears one, and the approval fingerprint covers the list — so
adding a rect un-approves the look instead of slipping in behind it. The gate
cannot help here: it asks whether *detected* boxes are blurred, and nothing
detected these (KI-026).

Nothing renders unreviewed here either: `redaction-review.py --states` builds
the same before/after sheet from the film's own states and detections, asks
once per KIND of secret rather than once per appearance, and `film-redact.py
--blur` honours the `decisions.json` it produces — a state marked *clear* is a
false positive and keeps its pixels.

### The arithmetic and the rules have their own test

```powershell
python scripts/check-screen.py
```

No GPU, no files, no OCR. It covers the two halves a render cannot check for
you: the PII rules against the exact strings that came off these frames
(including both false positives), and hold/absorb/air on a synthetic label
track. A stutter or a missed PAN otherwise costs an encode to discover.

### The render carries no audio at all

`-an`, deliberately. The sources are silent, and the voice-over is recorded
against the finished cut; muxing a silent AAC track just invites a later pass to
mix onto it and produce nothing.
## A film cut by hand from a few takes, with an honest clock over the wait

`screen-cut.py` chooses what to keep from motion. That is right for an hour of
capture and wrong for five takes somebody has already watched: the decisions
are editorial ("the second download is the better one", "two seconds of that
hover, not fifteen"), and a motion metric cannot make them. On `bpo-realtor` it
called the whole two-minute fill "still", because a progress bar moves below any
threshold that also ignores cursor jitter. `edl-cut.py` takes the decisions as
data: an edit decision list in film order, one `_why` per line.

```powershell
python scripts/edl-cut.py --manifest projects/<id>/edit.json --list          # EDL, runtime, counter span
python scripts/edl-cut.py --manifest projects/<id>/edit.json --frame 1:33    # one finished frame, card included
python scripts/edl-cut.py --manifest projects/<id>/edit.json
```

```json
"sources": {"take3": {"path": "...", "bg": "#ece6fd",
                      "paint": [{"rect": [x, y, w, h], "color": "#d3e1f8"}],
                      "blur":  [{"rect": [x, y, w, h], "when": [168.8, 190.0]}]}},
"edl": [{"src": "take3", "from": 61.3, "to": 168.8, "speed": 10, "_why": "the fill"}],
"counters": [{"src": "take3", "start": 58.0, "end": 168.88,
              "label": "AI filling the form", "done_label": "Form filled"}]
```

**The counter runs on source time, not film time.** Every film frame is mapped
back through the EDL to the source instant it shows, and the card reads
(that instant − `start`). So it races under a 10x segment, crawls at 1x, jumps
honestly across anything cut from inside its span (`--list` says how much), and
lands on the true interval at the frame the footage reaches `end`, whatever
speeds you choose. Measure `start`/`end` to the frame off the source (a crop's
mean brightness across a 1/60 s scan finds a click or a message appearing).
A counter whose start or end is not in the film is refused: it would either
never appear or freeze mid-count.

**If the app prints its own duration, decide which clock you are showing.**
The app wrote "processed in 1 minute and 28 seconds", its server's interval;
Submit to that message on screen is 1:50. Two different numbers side by side
read as a mistake, so the manifest blurs the app's line (`blur`, source time)
and the card shows click-to-result, which is what a user waits.

The card is drawn by Pillow, one PNG per distinct state, and piped into a short
PNG-in-MOV clip with alpha that is overlaid inside the film's one encode.
Montserrat's figures are proportional, so each digit gets a fixed cell sized to
the widest figure. Without that, the clock shifts sideways every second. A
`▶▶ 10×` chip shows while the footage is sped up, so the viewer knows why the
digits are racing. Style is `config/overlays/elapsed-counter.json`.

`paint` and `blur` rects are **fractions of the source frame** (0-1), unlike
`crop` and `callouts`, which are pixels. A pixel rect used to be scaled by the
frame size, land far off-screen and draw nothing, silently; it is refused now.
A phone recorder's floating timer bubble sits over the content, so painting it
hides whatever is under it (on `acord-commercial` S1 it ate an input border
and letters). Crop it out instead if it hugs an edge. The at-rest test below
only looks at a rect inside its own `when`: a rect painted over the app's clock
during the wait used to be "lost" on the keyboard frames before it, where it
was never drawn, and the render refused.

`paint` fills a source rect with a flat colour. Use it for browser chrome: tab
titles and a `C:/Users/<name>/...` path, painted over in the chrome's own
sampled colours so the Cursorful window keeps its shape. A crop would lose that
framing and not match the takes that have no chrome. Sources of different
heights are padded to the canvas with `bg`, sampled off the frame edge, so no
seam shows. Segment lengths are whole frames, and every film offset is a sum of
them, so the card and the picture cannot drift apart across segments. The
render asserts its duration against that sum.

**A fixed paint rect breaks the moment the recorder zooms.** Cursorful zooms
toward the cursor. On review 1 the chrome slid out from under the rects, so
blue stripes landed on the page while the real address bar, file path and all,
came into view beside them. Now every frame the EDL uses is tested. At rest, a
paint rect is mostly its own colour. Where it is not, the chrome has moved, and
for that run the rects are carried by a tracked similarity transform (ORB on
the chrome band, RANSAC):

- The tracker works frame to frame, fitting only the residual after warping by
  the last transform. At 1.5× a single-scale match against the unzoomed frame
  found 3 inliers of 400.
- It refuses to guess. If it loses the chrome or the residual grows, it stops
  and prints the time.
- `--list` prints the followed runs, and the transforms are cached under
  `temp/edl/`.
- The rects go into a half-resolution alpha clip upscaled with **nearest**.
  Bilinear blends the clear pixels' black into each edge and draws a dark
  outline round every rect.

**Zooms** are accents. They are authored in source time on a canvas rect
(`zooms: [{src, from, to, rect: [x, y, w], in, out}]`) and rendered by
`zoompan` on a 2× upscale inside the same pass. A zoom's window ends at the
first frame that leaves its source. An earlier rule ("last frame at or before
`to`") let a zoom that ended on a cut to the phone reach across the cutaway and
magnify it. Check where the counter card lands inside a zoom: at 1.95× Submit
went under it, so that stretch uses 1.6×. A zoom is also a way to keep
something out of shot. The Submit framing starts below a warning banner, fully
in before the banner appears, and leaves on a hard cut, because an ease-out
showed the banner again.

**Phone takes:** `rotate: 180` handles a missing or wrong rotation tag. This
one had none and played upside down. A phone that did not roll through the
take it cuts into is B-roll, and the manifest says so. `sync-tracks.py`, click
matching and brightness correlation all failed to pin the phone to take 5
(z ≤ 3.6 and mutually inconsistent). A 1.5 s cutaway of a click does not need
sync, but it must not be presented as the same click.

**Voice, captions and music in the same pass.** A silent film gets its voice
from `dub-clips.py --script` run over the picture-only render. Use one clip
spanning the film, with no `words` in its manifest: `--script` no longer needs
a source transcript, and a dub still refuses without one. `edl-cut.py` then reads:

```json
"audio":    {"voice": "<vo.wav>", "music": "<track or null>", "music_db": -22, "lufs": -14},
"captions": {"words": "<vo.words.json>", "style": "config/presets/band-dark.json",
             "display": {"five hundred and thirty-four": "534"}}
```

The music loops, fades in and out, and ducks under the voice through a
sidechain compressor keyed on the voice. The mix is loudness-normalised, and a
silent result is refused. Captions come from the voice-over's own word timings,
not from ASR over the film. `display` rewrites spoken phrases into how they
should read ("one minute and fifty seconds" becomes 1:50) and keeps the timing.
Transcribe the voice back and diff it against the script before trusting it.
On bpo-realtor every difference was number formatting, apart from one
"and"→"in" that ElevenLabs actually said.

**A vertical short from the same takes** is one more manifest (`canvas: [1080, 1920]`,
`config/examples/edl-short.example.json`):

- An EDL entry may carry `crop: [x, y, w, h]` in source pixels. It runs after
  paint and blur, so their rects stay in full-source pixels. Keep every crop at
  one aspect (5:4 here) so the picture box never changes shape between shots.
- `image_overlays` work as in `tighten-cut.py`, after the counter card and
  before the captions. The title card uses them.
- `counter_style` picks a vertical counter (`elapsed-counter-vertical.json`:
  `scale`, `top-centre`). On a short the counter takes the title band's place
  while the fill runs: under the picture it collided with the captions, so the
  title steps aside in two windows instead.
- `checklist-card.py` scales by `min(H/1080, W/1200)` so a vertical card is not
  wider than its frame. `window-vertical.json` is the faster variant for shorts.
- The caption preset for this layout is `vertical-band-dark.json`.
- **A phone take goes in a phone.** A tight 9:16 crop of a 1080x2400 phone
  recording has to cut the app's own input box off, and it reads as "cut and
  unclear" (review of `acord-commercial` S1). A source-level `screen` instead
  fits every crop of that source into a rounded screen with a bezel:

  ```json
  "phone": {"path": "...", "screen": {"box": [106, 80, 868, 1760], "radius": 56,
            "bezel": 16, "bezel_color": "#14171c", "bg": "#e8f0fe"}}
  ```

  `box` is canvas pixels and must have the crops' shape (checked). The frame is
  a full-canvas PNG (`temp/edl/screen-<src>.png`) laid on after the zoom, and
  **a zoom on a `screen` source runs inside the box**: its rect is a fraction
  of the screen, not the canvas. Zooming the whole canvas first put the left
  edge of every zoomed shot under the bezel.

### Callouts: the value, lit while it is named

A proof shot on a dense form -- an ACORD page, a comp grid -- only proves
anything if the viewer can find the number the voice is naming. `callouts`
in the edit manifest put a box on the field, a label pill beside it saying
where the value came from, and one ring that flashes as it appears:

```json
"callouts": [
  {"src": "take3", "from": 29.9, "to": 30.35, "rect": [688, 382, 230, 28],
   "label": "From the sales summary", "side": "right"},
  {"src": "take3", "from": 41.3, "to": 43.5, "rect": [1255, 390, 116, 30], "kind": "panel",
   "rows": [["$2,640,000", "91341"], ["$1,510,000", "91340"]], "total": "$4,150,000"},
  {"src": "take3", "from": 37.0, "to": 43.5, "rect": [176, 94, 230, 32], "kind": "patch", "color": "#3c3c3c"}
]
```

**Authored against the source, like a zoom.** `from`/`to` are seconds of the
take and `rect` is pixels of the take, read off a gridded frame of it. Both are
mapped through the EDL (first contiguous film span showing that source stretch)
and through the fit-and-pad every segment gets, so a callout stays on its field
whatever the cut does around it -- a hold, a speed change, a trim. A callout
over a cropped segment or an accent zoom is refused: either would move the
field out from under it.

**Kinds.** `box` (default): the box, an optional `label` on `side`
right/left/above/below, and a pulse ring (`"pulse": false` to skip). `panel`:
a sum beside the rect -- rows of (value, note), a rule, `= total`. `patch`: a
flat fill for exactly the source window given -- a file name in a viewer
toolbar. Patches exist because `paint` is per SOURCE and tracks the chrome
through a recorder zoom: on a take that alternates an editor tab and a viewer
tab, the same pixels are a toolbar in one and page navigation in the other, and
on a window capture whose tab strip is full of titles, paint's "is this rect
still mostly its own colour" test reads the titles as movement and would
ORB-track a window that never moved.

**Time them to the word, and measure it.** A box that appears 1.5 s before its
number is spoken reads as a different number. Place the voice lines on the
clicks first, render the voice, then read each spoken number's start out of the
voice's `.words.json` and set each callout ~0.3 s ahead of it. On
acord-commercial draft 2 five of sixteen needed moving (1.5-2.5 s early).

**Hold the frame instead of hurrying the voice.** A click on a static page
is followed by half a second that looks identical to the next second -- a
segment of it at `speed` 0.13 is a 3.5 s hold, long enough to say "two
million, six hundred forty thousand" over it. End the hold before anything
the page does next: ACORD's own field tooltip appears ~0.6 s after hover and
covers the row below for ~2 s, so the hold ends at 0.45 s and the cut resumes
after the tooltip has gone.

**Check the rects before the render: `--callout-sheet`.** It draws every box
and patch rect in red on the source frame it is authored against, one tile
each, into `temp/edl/callout-sheet.png` -- one decoded frame per callout, no
encode. Read rects off gridded crops by the grid's LABELS, never by pixel
position in the crop: a crop's pixel is not a source pixel, and on
acord-commercial draft 2 six rects read that way landed 100-400 px beside
their numbers, which a 13-minute render then showed.

The look is `config/overlays/callout.json` (`callout_style` overrides it).
`--list` prints every callout's source window and the film span it lands on.
`--frame` does not draw them (it predates overlays): check timing on the render.
A film with dozens of overlays renders slowly -- acord-commercial's 45 ran at
0.23x realtime -- so settle rects with the sheet and timing with `--list`
before spending the encode.

**Callouts on a vertical film (fixed 2026-11-24).** Callouts are placed to the
canvas pixel, but image-overlay reads margins in its preset's canvas units
(1920x1080) and scales each axis to the frame. On a 16:9 film the two agree; on
a 1080x1920 film every box landed ~1.8x lower than its field. edl-cut now
converts the margins into the preset's units before handing them over.

### Bars beside a picture that does not fill the canvas: `"bg": "blur"`

A phone screen on a 9:16 film is narrower than 9:16, so the fit leaves bars. A
flat colour there read as unfinished. `"bg": "blur"` on a source fills them
with the picture itself, scaled to cover, blurred and dimmed (the Mister Blocks
look). `"bg_blur": {"radius": 10, "brightness": -0.08, "saturation": 1.1}`
tunes it. An accent zoom acts on the composite, bars and all, as it does on a
padded segment. Not for `screen` sources (those sit in a drawn phone body).

## A launch kit: phone reel, desk demo, gallery (`step-captions.py`, `page-tour.py`, `phone-sheet.py`, `pdf-fields.py`)

Product Hunt asks for a short vertical video, a landscape demo and 3-5 gallery
images. Built for the Instafill launch (2026-11): a letter photographed on a
desk, the product's agent fills a form from it, the filled PDF opens on the
phone. The procedure, the words and the owner's verdicts are the `launch-kit`
skill; here is what each script does. Examples: `config/launch-kit/`.

**`step-captions.py`: step cards as full-canvas PNGs.** A spec of captions
(`id`, `kicker`, `text`) and a style; each card is a dark rounded box with a
hard offset shadow, heavy words, `*accent*` words in the accent colour, a mono
kicker pill above. `balance` splits a caption wider than `one_line_max` into
the two most even lines (Mister Blocks stacks a phrase as a block); `|` forces
the break where the sense is, because the evenest split is not always the best
reading ("Flat PDF? It / makes it fillable"). `cx` centres the card off-middle
(the empty half of a 16:9 frame). Badges are accent pills at a corner, with two
drawn triangles for a fast-forward (the mono font has no glyph). Each PNG
carries a 2-alpha pixel in two corners so the overlay keeps the full canvas and
places the card where it is drawn. `outdir` is beside the spec. `--list` prints
every caption's lines and card width without writing.

**`page-tour.py`: a readable page inside the real viewer.** A phone recording
of a filled PDF is honest and unreadable: a one-page form at full-page zoom,
and a thumb's pinch is jerky. This renders the tour the thumb was trying to
make on a high-resolution page render, composited into a still of the real
viewer (`chrome`, `viewport`), opening on the recording's own framing
(`start`), so the cut into it is invisible. Each stop: `rect` (page px), `width`
(page px across the viewport there), `move`, `hold`, `marks` with labels; a
stop without `rect` returns to the start. Zoom eases in log space, so a 3x zoom
does not race at its start. `keep_circles` puts floating app UI (a chat
bubble) back on top. `--plan` prints each stop's time and the size 7.5-pt type
reaches: keep it near 20 px with its block in view (stops >= 2000 page px wide
on a 1160 px viewport); at 42 px the labels and the context were lost. Paths
are from the repo root.

**`phone-sheet.py`: the 16:9 middle.** The real screen track in a drawn phone
body on the left over the blurred, slowly drifting desk; the right half is left
for big captions (edl-cut burns them in). At `sheet_from` the page grows out of
the phone's screen (from the screen's centre at the page's on-phone size, ease-
out cubic, `fly` seconds, alpha ramping in) into a large sheet on the right,
which is `page-tour.py`'s output at the card's size. A soft shadow is the only
decoration: a magnifier card with a beam beside the phone was rejected as two
objects showing the same UI. `sheet_from` must come from the rendered phone
track (ffprobe), not from summing the EDL: edl-cut frame-rounds each segment
(44.70 s rendered vs 44.82 s summed). The section's first 4 frames decode
blank, so the film's EDL takes it from 0.15 s. `--plan`, `--still T` (one frame
via a select filter), or the MP4. Paths are beside the spec.

**`pdf-fields.py`: the filled page with its fields in blue.** Widget rects
from the PDF itself; each filled field (a checked box, a non-empty text) is
tinted a light blue, multiplied under the page so the values stay black. PDF
viewers tint fields blue, so the picture says "a fillable form, filled" with no
label; amber boxes over the same page read as unclear decoration. `--page-png`
tints a corrected render of the same page instead of drawing the PDF; `--all`
tints empty fields too; `--list` prints every widget's rect, type and value --
which is also how you map a gallery's "this input filled this band of the form"
to real coordinates.

## Tightening one recording that is already composited

`screencast-cut.py` needs two tapes. Most screen recorders hand you one — screen,
webcam bubble and narration already burned together, one clock, nothing to sync.
That recording is usually 20–30% dead air, because talking to a screen while
operating it is not a fluent activity. `tighten-cut.py` is the subtractive pass
for that file: it shortens the pauses, swallows the stumbles, and takes out the
parts you name, in one encode.

```powershell
# price the decision -- prints the plan and a pause sweep, encodes nothing
python scripts/tighten-cut.py --manifest projects/<id>/tighten.json --list

# render
python scripts/tighten-cut.py --manifest projects/<id>/tighten.json
```

It never re-frames, never composites and never speeds anything up. It removes
three kinds of time, and nothing else:

| what | how it is decided |
|---|---|
| pauses | a silence longer than `min_silence` is **shortened to** `keep_pause`, not deleted |
| fillers | an "um" that leans on a pause is swallowed by that pause; one in mid-phrase is left alone |
| removals | a span you name by quoting what is said inside it |

### A pause is shortened, not deleted

The obvious design — drop every silence over a threshold — produces a film that
sounds like a ransom note. Speech has rhythm, and the pause before a new idea is
doing work. So the knob is what **survives**: `keep_pause` is how much of every
long silence is left, split evenly across the join so the cut lands in the middle
of room tone rather than against a word. One number, and it degrades gracefully —
set it to 2s and nothing is cut at all.

`--list` prices it on the real file:

```
  63 silences >= 0.80s at -34dB inside the film (94.2s of 294.3s)
  64 segments, 3:45.10 of 4:54.30 kept (24% removed)
  segment length: shortest 0.40s | median 2.43s | longest 13.80s (a cut every 3.6s)

  pause sweep (min_silence x keep_pause -> runtime)
    min_sil  keep         cuts  removed runtime
    0.60     0.30           85    84.0s 3:30.28
    0.80     0.45           63    65.9s 3:48.41
    1.50     0.60           26    40.5s 4:13.84
```

**Read the segment line, not just the runtime.** A cut is a jump for whatever is
moving in the frame, and on a screencast the only thing moving is the webcam
bubble. Runtime cannot see that; "a cut every 3.6s" and "shortest 0.40s" can.

### Fillers only go where a pause already is

Cutting an "um" out of the middle of a phrase costs an audible seam and buys a
third of a second. Cutting one that is already sitting against a pause costs
nothing, because the join was happening there anyway. `fillers.reach` is how
close to a dropped span a filler must be to qualify; the rest are left in.

### The removal you cannot detect

Every demo has a line no detector can find, because it is perfectly fluent
speech that simply should not be in the film — "let me pause the video while
this runs", a false start, a sentence you said better the second time. Those are
named, and named by **quoting them**, so the manifest survives a re-transcription:

```json
"remove": [
  {"from_text": "let's wait a few seconds",
   "to_text":   "it's almost done yeah",
   "why": "waiting for the conversion, plus the aside about pausing the video"}
]
```

`pad_in` / `pad_out` (0.25s each by default) take the breath on either side with
it — leaving the pause that framed a removed sentence is what makes a removal
audible.

### The joins are ramped, and the transcript comes with

Each segment's audio gets a `join_fade_ms` ramp (12ms) at both ends. Room tone
spliced to room tone at a different phase **clicks**, and a click is the one
artefact that makes an edit audible to somebody who was not looking for it. 12ms
is below the threshold of hearing as a fade and above it as a click.

The word transcript is remapped through the keep-list and written as
`<out>.words.json`, in the envelope `transcribe-words.py` produces. The remap is
exact — a cut only deletes, so a surviving word is the same word displaced by
however much was removed before it — which means the tightened film can be
captioned without paying for a second transcription:

```powershell
python scripts/tighten-cut.py --manifest projects/<id>/tighten.json
cp projects/<id>/outputs/<id>-tight.words.json projects/<id>/transcripts/<id>-tight.words.json
python scripts/run-captions.py --input projects/<id>/outputs/<id>-tight.mp4 `
    --id <id>-tight --project <id> --style config/presets/dark-card.json
```

`run-captions.py` is resumable and skips a stage whose artifact exists, so the
transcript being already in place is all it takes for the ASR stage to be free.

### Name labels and end cards ride along

`name_labels` and `image_overlays` work exactly as they do in
`screencast-cut.py` — same keys, same presets, applied after the concat so their
`at` is **film time**, and inside the same encode. A negative `at` on an overlay
still counts back from the end, so an end card survives a re-cut.

### What it checks before shipping

Duration against the keep-list, audio not silent, and every label and overlay
proved to start before the film ends — the failure that is otherwise silent,
because `enable` simply never turns true and the card never appears.

## A Zoom recording, and a talk recorded in parts

A Zoom local recording is a FOLDER, not a file, and `zoom-import.py` exists
because four things about that folder are not guessable.

```powershell
python scripts/zoom-import.py --since 2026-09-01                     # what is on this machine
python scripts/zoom-import.py --project <id> --meeting "<folder>" --list
python scripts/zoom-import.py --project <id> --join --meeting "<a>" --meeting "<b>"
```

**`recording.conf` is the authority, not the glob.** It is JSON —
`{"items":[{"video":…,"audio":…,"process":100}], "magic_number":…}` — and
`process` is a *percentage*. Below 100 means Zoom has not finished converting:
the folder then holds `double_click_to_convert_NN.zoom` plus `video*.mp4.tmp`,
and **the .tmp probes clean as a short, valid mp4**. One such folder here holds
a 181 MB `.zoom` next to a 551 KB stub of a 30-minute meeting. Globbing imports
the stub. An unconverted folder is refused, with the percentage in the message.

**The sidecar `audio<magic>.m4a` is the same mix as the mp4's own track.**
Measured, not assumed: decoded to 16 kHz mono, the first 60 s of both files have
identical MD5s. It is never muxed in — adding it as a second track doubles the
voice. It is a fallback for a damaged mp4 and a cheap transcription input.
The only genuinely separate audio Zoom writes is `Audio Record/`, per
participant, and only when that was switched on; a separately recorded screen
share is `as<magic>.mp4`. Both are reported, never inferred.

**`creation_time` on the mp4 is when Zoom finished CONVERTING.** Measured here:
a take whose folder is stamped `10:26:31` local (= 17:26:31Z) carries
`creation_time` 17:36:00Z — ten minutes later, and the gap is the conversion.
The folder NAME, `YYYY-MM-DD HH.MM.SS <topic>` in local time, is the only honest
capture start, so parts are ordered by that. Ordering Zoom parts by
`creation_time` orders them by how fast each one encoded.

**A talk in parts is one film.** Zoom opens a new folder every time the host
stops and restarts, so `--meeting` repeats and `--join` concatenates. The parts
carry identical encoder settings, so the concat demuxer joins them stream-copied
— seconds, no generation loss — and the result's duration is asserted against
the sum of the parts to within a frame, because a discontinuity otherwise
produces a film silently missing half a part. Joining is what buys the whole
downstream **one clock**: the cut, the word transcript, the caption times and
the Resolve timeline all address the same file, and no stage carries an offset.

A Zoom talking head then goes through `tighten-cut.py` (above) — one clock,
subtractive, nothing to sync.

### What it checks before shipping

`check-zoom.py` is the self-test, and it runs in seconds with no GPU and no
files: the folder rules against the shapes real recordings have — including
the unconverted folder whose `.tmp` probes clean — the folder-name ordering,
and the emphasis matcher's two rules. Run it after touching `zoom-import.py`
or the emphasis half of `build-captions-ass.py`.

Handing the resulting cut to DaVinci Resolve as an editable timeline is
`resolve-export.py` — see "Handing an edit to DaVinci Resolve" below, and
`docs/davinci-resolve.md` for what Resolve's own files are and are not.

## Cutting between cameras, and proving the cut is right

`screencast-cut.py` composites two tracks into one picture. `angle-cut.py`
chooses **between** tracks: N synchronised cameras, switching full frame, in one
NVENC pass. It exists on its own merits, and it also has a test harness that no
other pipeline here has — one that can take somebody else's finished multicam
film, rebuild the raw tapes it must have been cut from, re-cut it with these
scripts, and score the result against the original frame by frame.

That round trip is the point. If a film we assembled is indistinguishable from
the film a professional editor assembled, the edit is automatable.

```powershell
python scripts/split-cameras.py  --manifest projects/<id>/multicam-sim.json --conform-only
python scripts/shot-detect.py    --src projects/<id>/temp/program.mp4 --list --sheets
python scripts/shot-detect.py    --src projects/<id>/temp/program.mp4
python scripts/split-cameras.py  --manifest projects/<id>/multicam-sim.json --plan
python scripts/split-cameras.py  --manifest projects/<id>/multicam-sim.json
python scripts/sync-audio.py     --manifest projects/<id>/anglecut.json
python scripts/angle-cut.py      --manifest projects/<id>/anglecut.json --list
python scripts/angle-cut.py      --manifest projects/<id>/anglecut.json
python scripts/compare-videos.py --rendered projects/<id>/outputs/<id>-anglecut.mp4 `
                                 --reference projects/<id>/temp/program.mp4
```

Five films have been through it, and **stage 1 passes exactly on all five** —
frame-for-frame, zero shifted frames, zero frozen filler, 100% angle agreement,
audio at 0.000 ms:

| project | film | shots / angles | angle mode | stage 1 | stage 2 |
|---|---|---|---|---|---|
| `a16z-altman` | 1:56 | 16 / 4 | frame | exact | 77.68% |
| `a16z-bornstein` | 0:59 | 6 / 3 | frame | exact | 78.77% |
| `a16z-agents` | 1:23 | 5 / 2 | frame | exact | **86.90%** |
| `a16z-sinofsky` | 1:45 | 7 / 2 | frame | exact | 73.27% |
| `up-interview-1` | **60:06** | 229 / 13 | **person** | exact | — |

The first is the worked example; the rest were run on a framework that had
never seen them, which is the only reason those columns mean anything.

`up-interview-1` is the scale test and the widest stretch of the machinery:
25 fps rather than 23.976, 13 hour-long tapes, 1.17 million encoded frames, a
229-segment filtergraph, and a shot list that only person mode could produce.
Its anchors behaved exactly as designed — one tape anchored at a 980× margin,
nine agreed independently at +0 frames, and three near-static angles correctly
self-reported as too still and took their placement from sound.
The spread — 73% to 87% — is the honest range, and each end has a cause:
`a16z-agents` has one framed speaker and an off-camera interjector, which a
speaker-follower handles almost perfectly; `a16z-sinofsky` is a single
106-second monologue, where the editor cut six times for rhythm alone and
nothing in the audio predicts any of it.

**Editing costs about half the film's runtime.** From raw tapes to finished
film — sync, decide, render — measured across the four: 0.46× to 0.57× realtime.
The decide step (speaker embeddings, CPU) is ~85% of it; the NVENC render is
roughly fifteen times faster than realtime.

### Real tapes are not on one grid, and nothing used to check

`angle-cut.py` trims every tape **by frame number** and concatenates the
pieces, so all of them must share one frame rate and one frame size.
Synthetic tapes do by construction. Real ones never do — a phone, a webcam and
a mirrorless are three rates and three sizes, and the phone is usually not even
on the rate it claims.

Nothing checked it. The rate and size were read off the **reference** tape and
applied to all of them, so a 60 fps webcam beside a 30 fps phone is addressed
at half speed on one of the two and the film is silently wrong. `angle-cut.py`
now refuses a mismatched set and names the offender; `conform-tapes.py` is what
fixes it.

```powershell
python scripts/conform-tapes.py --tapes a.mkv b.mp4 --outdir projects/<id>/tapes --id <id> --list
python scripts/conform-tapes.py --tapes a.mkv b.mp4 --outdir projects/<id>/tapes --id <id>
```

Three routes to a target rate, chosen by arithmetic and printed, never guessed:

| route | when | how |
|---|---|---|
| `regrid` | already at the target within `--rate-tol` (a phone claiming 30, delivering 30.03) | `setpts` by frame index; count asserted **unchanged** |
| `decimate` | an exact integer multiple (60 → 30) | `select` every k-th frame; count asserted to `ceil(n/k)` |
| `refuse` | anything else (50 → 30, 23.976 → 30) | resampling those invents or drops frames unevenly — a decision for a person |

The default target is the **lowest claimed rate**, not the lowest measured one,
and that distinction is load-bearing: measured rates are drift, and taking
drift as the target is how a clean 2:1 decimation stops looking like one.
Measured here — a webcam at 59.933 and a phone at 30.034. Against the phone's
*measured* 30.034 the ratio is 1.9952, which misses 2 by more than the
tolerance and refuses the whole tape; against a clean **30** both land, one by
regrid and one by decimate. Size is `scale`+`pad`, letterboxed and never
cropped: a tape is evidence, and a crop throws away picture the edit might
want while a pad is at least visible.

### Conform first, or a one-frame error has somewhere to hide

A file off the internet is usually a little variable — this one averaged
23.9765 fps against a nominal 24000/1001. So `--conform-only` rewrites it onto a
strict CFR grid **frame for frame**, with `setpts=N*1001/24000/TB` and
`-fps_mode passthrough`. Not the `fps` filter: that hits its target by
duplicating and dropping, which is the one thing this step exists to rule out.
The output frame count is asserted against the input, and the conformed
programme — not the download — is what the tapes are built from and what the
re-cut is scored against.

### Reading an edit back off a finished film

`shot-detect.py` makes three measurements in one decode pass:

| | |
|---|---|
| **cut** | a spike in frame-to-frame difference that is *also* a local maximum *and* far above the local median. The last two conditions separate a cut from a fade — a fade is a sustained moderate difference with no peak, and this clip ends on one |
| **angle** | shots cluster by their **median** fingerprint, not their mean. The speaker moves; the room behind them does not, and the median is the room. Complete linkage, so two angles never chain together through a shot that sits between them |
| **re-split** | a shot whose two halves have different medians was never one shot. Candidates are the *sub-threshold* peaks only, so a speaker standing up mid-shot — a real change, but a gradual one — cannot be mistaken for a cut |

**Angles are identified two ways, and the film picks which.** The frame
fingerprint reads the whole picture — in practice, the background behind the
speaker — and it is cheap and exact where cameras have visually different
backgrounds, which is all four a16z films (margin 4.7×). A studio that puts
every camera against the same black backdrop defeats it outright: two hour-long
Ukrainian interviews (`projects/up-interview-1`, `-2`) collapsed into 55 and 61
phantom angles, with within-angle distance *exceeding* between-angle (0.44×).
Three cheap rescues — a top-60% mask, contrast normalisation, a colour torso
patch with Haar face detection — were measured at 0.47×, 0.72× and 1.11×, all
rejected; Haar also missed one of the four people in five of five samples.

So `--angle-by person` identifies angles by **who is in frame** instead: YuNet
face detection plus SFace identity embeddings (both via the OpenCV already
installed; two small ONNX models under `models/face/`, curl commands in the
skill). Shots split by majority face count over sampled frames, and each family
got its rule the same way — by watching the previous rule fail on a real film:

- **One face**: cluster by identity, *average* linkage — pose stretches a
  person's own embeddings, and under complete linkage an outstretched arm and
  a thrown-back head each earned themselves a phantom camera. A single-shot
  "person" within SFace's published same-person bar (0.64) of a real person's
  centroid is that person mid-gesture and is absorbed. Calibration margin
  3.0× (same person ≤ 0.24, different people ≥ 0.72); the embeddings even
  corrected two hand-labelled shots.
- **Two-plus faces**: cluster by *which people* are in the shot — every face
  matched to the person centroids — then split by face layout only where the
  split is decisive. First tried frame fingerprints here, and the same black
  backdrop that broke the close-ups shattered one two-shot pairing into
  fifteen phantom angles. Faces too small to identify (under ~8.5% of frame
  width, i.e. everyone in a four-person wide) stay anonymous, because tiny-face
  identities are noise and split one wide camera six ways.
- **The `xtra` bin**: zero-face shots, plus any angle showing nobody from the
  *cast* — the people who hold ≥3% of the film between them. A camera in a
  shoot films the people in that shoot, so archive footage is an insert
  however often the editor returns to it. A Ukrainian culture show cut
  repeatedly to Queen and Joy Division music videos, vinyl-record animations
  and a picture-in-picture; each was about to become its own hour-long
  synthetic tape. Rarity was tried as the test first and dropped — it binned a
  legitimate wide the editor happened to use once, and rare is not the same as
  inserted. The bin sits outside the separation guard because its members are
  not supposed to look alike, or like anyone.

The separation guard for person mode is **centroid-based** — is every shot
closer to its own person than to any other — because pairwise distance fails
correct clusterings: absorbing a mid-gesture outlier is right, and pairwise
then reports that outlier's distance to its farthest team-mate as "within".
Face detections are cached under `temp/` per (file, params); iterating on
grouping logic cost a ten-minute hour-of-AV1 decode per attempt before that.
A single backdrop — or a green wall — is the *easy* case for all of this: the
less background there is, the more the frame is the person.

On the film that produced 55 phantom angles, person mode finds **13**: four
close-ups (their burned-in name-card shots correctly merged into their
cameras — impossible for frame sigs), two wide framings, six framings of the
two two-shot pairings (operated cameras genuinely reframe over an hour), and
one graphics angle. Every one is a real picture.

The default `--angle-by auto` runs frame first and switches to person only when
the separation guard fires, so the four a16z fixtures produce byte-identical
shot lists — and person mode run explicitly on `a16z-altman` finds the same 16
shots in the same 4-angle structure, two independent instruments agreeing on a
solved film. If **both** methods fail to separate, `shot-detect.py` still
refuses to write the shot list (unless `--force`) — the refusal is what stops
`split-cameras.py` from building one full-length tape per phantom angle.

`--list` sweeps the threshold instead of picking one. On the a16z clip the
answer is 15 cuts / 16 shots / 4 angles at **every** threshold from 0.030 to
0.120, which is a plateau rather than a lucky setting. It also prints the angle
separation: worst distance *within* an angle 0.0357, closest *between* two
angles 0.1692. A 4.7× margin is a decision; anything under 1× is a coin toss,
and it says so.

### What a synthetic tape looks like

`split-cameras.py` writes one tape per angle, each covering the **whole** shoot
the way a real camera does — not the handful of clips that angle contributed.

- **live** where the finished cut used this angle, the real frames.
- **frozen** everywhere else, its last live frame held, via
  `tpad=stop_mode=clone`. We do not have the footage a second camera shot while
  the editor was elsewhere, so the picture stops while the clock does not.
- **audio** the whole programme's sound on every tape, `adelay`ed by that
  camera's own start. Cameras fed from one recorder — and it is what gives
  `sync-audio.py` something to measure.
- **stagger** each tape starts and stops at its own moment, from a seeded
  generator, because nobody hits record on four cameras at once.

Freezing is deliberately *visibly* not real footage. Anything that scored the
edit by looking for **motion** would be reading the answer key, which is why
stage 2 is forbidden the picture entirely.

Frames, never seconds. The pads are frame counts and the audio delay is a
**sample** count: exact wherever 48 kHz divides the frame time (2002 a frame at
24000/1001, and every integer rate), rounded to the *nearest sample* where it
cannot (29.97: 1601.6 a frame) — at most half a sample, ten microseconds, and
it cannot accumulate because every boundary is computed from frame zero rather
than by summing deltas. An earlier version refused NTSC rates outright, which
was purity at the price of refusing half the videos on the internet.

### Sync, and the anchor that sync cannot give you

`sync-tracks.py` answers a different question and keeps its own shape — one
silent screen capture against one camera, correlating picture change against
sound. `sync-audio.py` is for N tapes that all carry the same programme audio,
so the sound is correlated against itself by FFT. On the a16z fixture it
recovered every stagger to the **exact frame** (+11, −2, −14), with a peak
z-score of 604 and a three-way residual of 0.125 ms.

Offsets are *relative*, though. Where programme frame zero sits on each tape is
a separate question, and `angle-cut.py`'s `anchor` settles it:

- `picture_start` — **measured**. ONE tape anchors the film from its picture:
  the one whose opening hold breaks most decisively, which in practice is a
  close-up. Every other tape is then placed by the audio offset, which is
  already exact to the frame. Watch the off-by-one: the held frame *is* the
  tape's first live frame repeated, so the first frame that *differs* is the
  second live one.
- a map of camera to frame — **declared**, the editor's in-point. A tape with
  footage running before the film starts has no motion onset to find.

**A wide angle cannot anchor itself, and this is why one tape anchors rather
than each.** Its people are small at analysis resolution and its live footage
barely moves, so a fixed motion threshold walks past the hold into near-still
live frames and reports the onset late — by +2, +30 and +6 frames on three
different films. Each tape whose own margin is clean still measures
independently and must agree to the frame; a tape too still to self-anchor says
so and reports its margin, so the weakness is visible rather than silent.

The cross-check is not decoration. It caught that late-onset bug three times
out of three before a single frame was encoded.

### Scoring it

`compare-videos.py` takes four measurements, because one number hides the
failure that matters:

| | |
|---|---|
| **ssim** | per frame, downscaled greyscale. Rules out gross corruption |
| **shift** | every frame scored against the reference frame *before*, *at* and *after* it, reporting which wins. **This is the measurement the test turns on** |
| **cuts** | both films read back through `shot-detect.py`, so it compares two recovered edits rather than an edit against a claim |
| **audio** | correlation offset, then the residual of the aligned waveforms |

The pass bar is on the worst join, the shift count and the frame count — all
exact — and SSIM is only asked to rule out corruption. Here is why, measured: a
deliberately broken render with **one camera one frame out** still scored a
median SSIM of 0.9992, against 0.9993 for the correct one. A global average
cannot see a one-frame join error, because 2795 of 2796 frames are still right.
The shift probe flagged 665 frames, starting at frame 932 — exactly where that
camera's first live span begins — each of them matching the reference's *next*
frame better than its own.

Run that negative control after changing anything: re-render with one anchor
moved by a frame and confirm the comparator fails. A harness that has never
failed has not been tested.

### Stage 2: choosing the cut from the sound alone

Stage 1 proves the machinery can replay an edit it was handed. `auto-switch.py`
has to *choose* one. It gets the tapes and nothing else — no shot list, no truth
sidecar, and **no picture**, because the frozen filler makes "which camera is
moving" the answer key.

```powershell
python scripts/auto-switch.py --manifest projects/<id>/anglecut-auto.json --list
python scripts/auto-switch.py --manifest projects/<id>/anglecut-auto.json --sweep `
                              --score projects/<id>/<id>.shots.json
python scripts/auto-switch.py --manifest projects/<id>/anglecut-auto.json
python scripts/angle-cut.py   --manifest projects/<id>/anglecut-auto.json --out <...>-autocut.mp4
```

1.5 s of audio every 0.5 s → a speaker vector per window (sherpa-onnx on the
already-installed ONNX runtime: no torch, no gated download) → average-linkage
agglomerative clustering to K people, K declared because how many were at the
table is a fact about the shoot. Each cluster is bound to a camera by **one hint
per person** — "at 0:45, the person talking is the one on cam2" — which is the
only human knowledge in the stage, and is what an editor has for free. Then the
grammar: be on the speaker, never cut faster than `min_shot`, arrive `lead`
frames early.

Sherpa's own clustering was tried first and merged two of the three speakers
into a single 33-second block. The embeddings were never the problem — measured
cosine distance is 0.59 within a speaker against 0.82 between — so the
clustering happens here instead. That is worth knowing before blaming a model.

**Results: 73–87% of the timeline on the same camera as the human editor**,
across four films (see the table above), three of which the framework had never
seen. Each score is computed twice by different routes — `auto-switch --score`
off the shot list and `compare-videos.py` off the rendered pixels — and they
agree to the second decimal.

Two structural limits explain most of the gap. The wide is nobody's close-up,
so a speaker-following rule can never predict a cut to it; on `a16z-altman`
that alone is 14.2% of the film, putting the ceiling near 85.8%. And a film
with one voice has no audio signal to cut on at all: `a16z-sinofsky` is a
106-second monologue where the editor cut six times purely for rhythm, and the
switcher correctly cut zero times — 73.27% is the honest floor of the method,
not a bug.

**It scales to an hour.** Clustering an hour of film means ~7200 windows, and
recomputing every pair from its members on every merge is upwards of 10^11
operations — it simply never returns. The merge now uses the Lance-Williams
update (a merged pair's distance to everyone else is the size-weighted mean of
the two rows it came from), and above 2000 windows it clusters an evenly spaced
sample and assigns the rest to the nearest centroid. Evenly, not randomly: a
voice that only speaks in the last ten minutes must still be represented. 7200
windows now cluster in about five seconds, and all four a16z films reproduce
their previous scores to the second decimal.

**Boundaries come from the segments, identity from the windows.** Windows vote
the voice centroids into existence; each speech segment is then embedded whole,
matched to the nearest centroid, and painted over the track with its own exact
edges. A 1.5 s window cannot resolve a 1.1 s interjection — it embeds as a
blend and lands on whichever voice dominates, which cost 20 seconds of wrong
camera on `a16z-bornstein` before painting was added (+4.8 points there, +1.4
on `a16z-agents`). The segmentation model's own speaker *labels* are never
used: its clustering merged two of three speakers on `a16z-altman`. Good
boundaries, bad identity — so take only the boundaries.

Painting is the default and `a16z-altman` pins it off, because there it loses
4.2 points: two of its male voices are close enough that whole-segment
embeddings land on the wrong man, while many independent window votes do not.
A default that wins on two unseen films and loses on one is worth shipping with
its counter-example committed next to it.

The sweep is where a plausible idea died. "Break a long monologue with the
wide" sounds obviously right, and it **loses**: agreement falls from 77.7% to
64.6%. It does place more cuts near the human's cuts (8 of 15 within a second,
against 4), which is the honest shape of the trade — it cuts at the right
*times* to the wrong *camera*. `min_shot` changed nothing at all on this film,
because the speaker runs are all longer than three seconds anyway.

**Knobs swept against one film are fitted to it.** The number that means
anything comes from the next film, which is what the framework is for. And note
`compare-videos.py`'s PASS/FAIL is the stage-1 bar — frame-exactness — so a
stage-2 cut *should* fail it; the number to read there is the agreement.

### Finishing a multicam film: labels and cards in the same pass

`angle-cut.py` reads `name_labels` and `image_overlays` and means exactly what
`screencast-cut.py` means by them — a lower third naming who is on screen, a
card or a logo over the film. They are spliced onto the tail of the cut, so
labelling a multicam film is **not** a re-encode of it:

```json
"name_labels":    [{"name": "УТ-2", "title": "fpv #33", "at": 3.0, "dur": 6.0}],
"image_overlays": [{"card": "projects/<id>/cards/outro.json", "at": -9.0,
                    "layout": {"corner": "centre", "width_frac": 0.52},
                    "in": {"type": "wipe", "dur": 1.1}, "background": {}}]
```

Order in the graph is labels → overlays → `--debug` commentary, so an end card
sits over a lower third and the commentary over both. `at` is **film time** —
after the switching — and a negative `at` on an overlay counts back from the
end, resolved once the runtime is known and asserted against it, because a
graphic past the end fails *silently*. `--list` prints both with their resolved
windows, which prices a placement without an encode.

Give a finished render its own manifest and its own output name. Burning
graphics changes pixels, so a labelled stage-1 cut is no longer frame-identical
to the programme and would fail its own comparison — the same reason `--debug`
writes a separate file.

### Debug notes: making the film explain itself

A finished render is silent about its own reasoning. `--debug` burns a running
commentary into the bottom-left corner — which shot this is, which tape and
which frames of it, what the anchor and the sync said, and **why** this camera:

```
ANGLE-CUT  stage 2 (chosen from sound)  plan: a16z-altman.autoplan.json
seg 02/08   cam2   0:21.27-0:53.26   767 frames
why: voice 1 is speaking -> cam2
tape cam2.mp4  f608-1375   anchor +98   sync +11.00 fr
!! cam2 is HELD for 10.5s of this shot -- no footage exists for this angle here
```

```powershell
python scripts/angle-cut.py --manifest projects/<id>/anglecut.json --debug
python scripts/debug-notes.py --notes n.json --out n.ass --frame 40 --video f.mp4
```

It is an ASS subtitle track, not a stack of overlays: libass already does
per-note timing and corner placement, so N notes cost **one** filter instead of
N image inputs, and it rides inside the existing NVENC pass. Style lives in
`config/overlays/debug-notes.json`. `debug-notes.py --frame T` composites onto a
real frame and writes a PNG, which is how to check placement before an encode.

A debug render is a **separate artifact, never a replacement**: burning text
changes pixels, so a debug copy of a stage-1 cut is no longer frame-identical to
the programme and would fail its own comparison. `--debug` writes
`<id>-anglecut-debug.mp4` and leaves the clean render alone.

That last warning line is the one that earns its place — see below.

### Frozen filler, and why stage-2 renders look broken

A synthetic tape only carries real frames where the original editor used that
angle. So whenever a stage-2 switcher picks a *different* camera, it is asking
for footage that does not exist anywhere, and the tape hands back a held frame.
The picture stops.

That is not a rendering bug and not a bad source: it is the fixture, and it is
unavoidable. It is also the **visible form of the disagreement**. On the a16z
clip the three numbers are the same number:

| | |
|---|---|
| timeline on a different camera than the human | 22.32% |
| frames scoring below 0.90 SSIM | 624 (22.3%) |
| frames of frozen filler | 624 (22.3%) |

So read a stage-2 render as a diagnostic, not a film. `compare-videos.py`
reports the frozen frames as a first-class number, counting only runs the
*reference* does not also have — a talking head sitting still belongs to both
films and is the source's own stillness, not the cut's.

**Calibrate detectors against stage 1.** It is the free ground truth in this
repo: its plan is the human's own edit, so every frame provably has real
footage, and any frozen run reported there is a false positive. That is how
both thresholds here were set rather than guessed — 0.0015 over half a second
called 12.8% of a pixel-identical render frozen; 0.0005 over a second calls
0.0%, while still catching all 624 in stage 2.

### The wide shot, and a hypothesis that half survived

The wide is nobody's close-up, so a speaker-following rule never cuts to it —
0% of 396 frames on this film. The obvious question is whether it is really
unpredictable, and the answer turns out to be measurable: the editor cuts wide
when several people talk at once.

That much is confirmed. The two wide shots are the two densest patches of
crosstalk in the film — **11.7%** and **18.0%** of their length with more than
one voice active — against a median of **0.0%** and a maximum of 6.9% across
every close-up longer than three seconds. Six of nine short interjections land
within 0.31 s of a human cut, one of them exact to the frame.

Detecting it needs the right instrument. Windowed speaker embeddings cannot:
a window holding a speaker plus somebody's "yeah" embeds as the speaker, and
measured speaker churn inside the wide shots was 0.015 changes per window —
*identical* to outside them. The segmentation model is multi-label, so two of
its segments overlapping in time is overlapping speech, and that finds it.

Acting on it is where it stops. `wide_overlap_pct` implements the rule and is
**off by default**: crosstalk is 4.5% of the film and the wide is 14.2%, so
overlap is close to necessary and nowhere near sufficient. Swept over 30
settings the best scored 78.79% against 77.68% for plain speaker-following —
one point, fitted to a film containing two wide shots, which is not a result.
A different setting matched far more of the human's cut *timing* (10 of 15
within a second, against 4) at slightly worse camera agreement, but it also
made 22 cuts against the human's 15 — which is why cut timing is now scored in
**both directions** (`cuts_within_1s` for recall of their cuts,
`my_cuts_near_theirs` for precision of ours; quote the pair, never either
alone). Knowing *why* an editor did something is not the same as being able to
predict it, and the next film is what settles this one.

### A channel that does not cut on the speaker at all

Everything above assumes the editor follows the voice. The УТ-2 podcast
(`yt2-fpv33-seg`, a Ukrainian three-camera show) does not, and it is worth
writing down because it is probably the common case rather than the exception.

Read its cut back and the grammar is unmistakable. 101 shots in 19.5 minutes,
mean **11.6 s**, median 11.0, and a transition matrix with no ambiguity in it:

| from | to the wide | to the other close-up |
|---|---|---|
| close-up A | 97% | 3% |
| close-up B | 92% | 8% |

A close-up is *never* followed by another close-up. The wide holds **52.4%** of
the runtime and the faces are the accents — the exact inverse of a
speaker-following grammar. Measured against their edit:

| grammar | fitted segment | held-out segment |
|---|---|---|
| sit on the wide and never cut | 52.4% | 44.8% |
| speaker-following, third man merged into a host | 45.0% | 49.5% |
| speaker-following, **all three voices separated** | 53.6% | **63.9%** |
| alternating close-up/wide (`wide_between`) | 58.1% | 51.0% |

Two lessons, and the second one is bigger than the first.

`alternating()` implements the metronome, snapping each beat to a gap between
speech segments (`snap_s`). Fitted against the first segment it won by 14
points — and **lost 14** on a different segment of the same film. That is what
fitting looks like, and it is why the second segment exists: `yt2-fpv33-val`
builds no tapes and renders nothing, it points three camera entries at the
programme's own soundtrack and scores a plan. Fifteen minutes, and it turned a
result into a non-result.

The bigger one: **a third man sat behind the camera**, and until he was given a
voice of his own the switcher spent his speech on a host's close-up. Separating
him is worth **+14 points on unseen footage** — far more than any grammar — and
it needed no tuning at all, only counting the people in the room. See
`cluster_people()` below.

So `wide_between` ships **off**, like `wide_overlap_pct`, with its evidence
written down. What the exercise did establish is worth as much as a win:

- On this channel a close-up does **not** mean that person is talking — they
  cut to listening faces. A speaker hint picked from a long close-up landed on
  the wrong voice, which on a speaker-following show is a safe way to choose
  one. Read `--list`'s own voice track instead.
- Speaker-following beats sitting on the wide by 19 points on unseen footage
  once every voice is separated, and nothing yet beats speaker-following.
- **Agreement with one human's edit is a harsh yardstick.** Two competent
  editors cutting the same tapes would not agree 100% either. Quote it with
  the always-wide baseline beside it, or it reads as a mark out of 100.

### The comparator cannot score a stage-2 cut

`compare-videos.py` prints a timeline agreement, and it was tempting to read it
as an independent check on `auto-switch --score`. It is not one on a stage-2
render. The comparator builds its angle map by **detecting** angles in both
films, and a stage-2 render is roughly half frozen — on this podcast it found
seven angles in a three-camera cut, mapped `cam2`→`cam3` and `cam3`→`cam2`, and
reported **44.76%** where the plan it rendered actually scores **53.57%**
name-for-name against the reference shot list (which is what `auto-switch
--score` computes, and it agreed to two decimal places).

On a **stage-1** render nothing is frozen, the map is sound, and the cross-check
is worth having. On stage 2, quote the scorer and use the comparator only for
what it measures directly: shifted frames, frozen frames, SSIM, audio offset.

### K counts people, not clusters

Declaring `K` — hints plus `off_camera_speakers` — says how many were at the
shoot. Agglomerative clustering does not spend its splits on people, though: it
peels outliers first, a cough or a clipped word or a bar of music, so asking for
exactly `K` groups hands speaker slots to noise while two real speakers stay
fused. And a fused pair is the expensive kind of wrong — the film sits on the
wrong face for as long as that person talks.

| | asked for K | what came back |
|---|---|---|
| fitted segment | 3 | 84.1 / 15.3 / 0.6 — the third man inside the 84 |
| | 4 | 47.1 / 37.5 / 14.9 / 0.4 — split, correct |
| held-out segment | 4 | 82.4 / 17.5 / 0.1 / 0.1 — still fused |
| | 8 | 42.4 / 39.6 / 16.9 + five specks — split, correct |

One number could not fix both. `cluster_people()` raises `k` until `K` groups
clear 2% of the windows and lets the specks keep their own labels — an unmapped
voice already falls back to the wide, which is where an editor puts a sound with
no face. The two segments now settle at k=4 and k=8 from the same honest `K=3`.

### The speaker model has a hard length ceiling

TitaNet's ONNX export builds its mask for **12288 feature frames — 122.88 s** at
the model's 10 ms hop, and one frame more raises

```
Attempting to broadcast an axis by a dimension other than 1. 12288 by 12298
```

from inside the encoder. Measured here: 122.8 s embeds, 123.0 s throws. Nothing
documents it and it is not a truncation — the run dies. `embed_span()` therefore
embeds a long span in 60-second pieces and averages the unit vectors, which is
identical to the old behaviour under the cap and keeps the whole span
represented. A 132-second answer with no pause the segmentation model would
split on is what found it; four earlier films never held the floor that long.

### The sweep grid is manifest data

`--sweep` walks `DEFAULT_SWEEP` unless the manifest names its own `sweep`, one
list per grammar knob; a knob with a single value is held fixed and its column
is not printed. This exists because the axis a channel's style lives on is not
knowable in advance — the a16z films wanted `min_shot_s` and `wide_overlap_pct`,
УТ-2 wanted `wide_after_s`, and pricing a new axis must never mean editing the
script.

### The arithmetic has its own test

The round trip is frame arithmetic wearing a video costume, and every part of it
is otherwise reachable only through a GPU render and a five-minute comparison —
which is how the anchor's off-by-one got written in the first place.

```powershell
python scripts/check-multicam.py
```

Costs nothing, touches no file: tape layouts tile gaplessly under every pad,
sample-per-frame arithmetic is exact, the anchor's off-by-one holds for four
known head pads, correlation recovers known lags, SSIM of a frame against
itself is 1, the generated filtergraph trims from the right tape frames, the
audio is one `atrim` and never a concat, and a fade is not mistaken for a cut.
Run it after touching any of the five scripts.

## A lower-third name label

A dark rounded card with a name over a title, and a mint rounded rectangle
sitting nine pixels down-right of it so an accent sliver shows along the bottom
and right edges. It fades up, holds, and fades out.

```powershell
# eyeball the card on its own
python scripts/name-label.py --card-only --name "Jane Doe" --title "CEO, Example"

# prove where it lands on THIS footage -- one still, no encode
python scripts/name-label.py --video outputs/film.mp4 --frame 4.0 `
    --name "Jane Doe" --title "CEO, Example"

# burn it into an existing file
python scripts/name-label.py --video outputs/film.mp4 `
    --name "Jane Doe" --title "CEO, Example" --at 2.0 --dur 5.5
```

Better, put it in the screencast manifest and let `screencast-cut.py` apply it
**while cutting** — the card goes on after the concat, inside the film's
existing NVENC pass, so a labelled film is not a re-encode of an unlabelled one:

```json
"name_labels": [
  {"name": "Oleksandr Gamaniuk", "title": "CEO, Instafill.ai", "at": 2.0, "dur": 5.5}
]
```

`at` is **film time** — the time on the finished scrubber. The overlay is
applied after the cut, so the pauses the cut removed are already off the clock.

### Where the numbers came from

Every default in `config/labels/lower-third.json` was measured, not chosen. The
reference is [this clip](https://x.com/RiskReversal/status/2092685768833605757),
whose label is up between t=4.7 and t=10.4. Reading it off a single frame is
guesswork, because the card sits over a moving shot; so the frame at t=9.0 was
diffed against t=10.6 — the label's **own fade-out** — which isolates exactly
the pixels the label owns and nothing else. Those pixels were then classified
into card, accent and text by colour:

| | measured (720p) | preset (1080p) |
|---|---|---|
| card rect | x 458–897, y 468–555 | 440×88 → scaled ×1.5 |
| accent sliver | 6 px on the right and bottom | `offset_*_px: 9` |
| accent colour | rgb(19, 186, 130) | `#13BA82` |
| name cap height | 34 px | 51 |
| title cap height | 19 px | 28 |
| fade up ends / out starts | 5.2 s / 10.3 s | 0.4 s / 0.35 s |

The accent turned out not to be a stroke along two edges but a **whole rounded
rectangle offset behind the card** — which is why the sliver has a rounded
corner at bottom-right and tapers out at top-right and bottom-left. Drawing it
as a two-sided stroke gets the colour right and the corners wrong.

The reference sets its type in a humanist sans; Montserrat is substituted
because the captions and the handle badge already use it, so a labelled film
reads as one channel rather than two.

### Style

`config/labels/lower-third.json`, authored on a 1920×1080 canvas and scaled to
whatever frame it lands on. `accent.colour` is the single key to change to
rebrand it. `layout.corner` takes `bottom-left` (the default), `bottom-right`,
`top-left`, `top-right`, or anything else for centred; `layout.max_width_px`
shrinks an over-long name to fit and says so on stderr rather than letting it
run off the frame.

Type is sized by **cap height** rather than nominal size, for the same reason
the caption presets are: nominal size includes ascent and descent, which differ
between weights, so sizing by it would set the two lines at a ratio nobody chose.

`fonts/Montserrat-Medium.ttf` carries the title line and was instanced from
`temp/fontsrc/Montserrat-var.ttf` at `wght=500` with `fontTools.varLib.instancer`.
It is covered by the same `fonts/OFL.txt` as the bold.

## An image overlay, and end cards

Put a picture on top of the film — a logo, an end card, a chart, a screenshot —
with an entrance animation, real transparency, and optionally a **treatment** on
the footage underneath it.

The grammar is lifted from the end card at 1:26:25 of
[this episode](https://x.com/patrick_oshag/status/1985693514357756286), read
frame by frame: over about a second and a half the wide shot desaturates, blurs
and dims **while it keeps playing**, and the show's logo reveals left to right
behind a hard edge. Two animations, one moment — and the reason it looks
expensive is that the footage never freezes and never cuts.

The image comes from one of three places, and nothing downstream can tell which:

| source | when |
|---|---|
| `image` | a file that already exists — a supplied logo, a screenshot, a chart |
| `card` | a **spec**: template + brand + words. The designed route — see below |
| `html` | a page written by hand, for a design no template covers |

```powershell
# a file you already have
python scripts/image-overlay.py --video outputs/film.mp4 --image assets/logo.png `
    --at -12 --background --frame 440        # free: one composited still

# a designed card -- no HTML written by hand
python scripts/make-card.py --list           # templates, brands, line styles
python scripts/image-overlay.py --video outputs/film.mp4 `
    --card projects/<id>/cards/outro.json --at -12 --background --frame 440

# a hand-written page
python scripts/html-to-image.py --check      # which browser will render it
python scripts/html-to-image.py --html projects/<id>/assets/end-card.html `
    --out projects/<id>/temp/end-card.png
```

Better, put it in the manifest and let the pipeline apply it inside the film's
existing NVENC pass, so an end card is not a re-encode of the film:

```json
"overlay_preset": "config/overlays/end-card.json",
"image_overlays": [
  {
    "html": "projects/<id>/assets/end-card.html",
    "at": -11.0,
    "layout": {"corner": "centre", "width_frac": 0.56},
    "in": {"type": "wipe", "dur": 1.1, "direction": "left", "feather_px": 18},
    "out": {"type": "none"},
    "background": {}
  }
]
```

Both `screencast-cut.py` and `cut-clips.py` read it. Overlays composite **after**
the name labels, so a card sits on top of a lower third rather than under it.

| key | |
|---|---|
| `image` / `card` / `html` | the source, exactly one of them; anything generated is cached against the mtime of what it was generated from |
| `at` | when it appears. **Negative counts back from the end** — an end card written as `-11` follows the cut instead of being stranded at a timecode a re-cut moved |
| `dur` | how long it stays; omitted means to the end |
| `layout` | `corner` (as the name label) plus `width_frac`, which sizes the image against the frame so one card fits a 1080p film and a 9:16 short |
| `in` / `out` | `{"type": "wipe" \| "fade" \| "slide" \| "none", "dur":, "direction":, "feather_px":}` |
| `background` | opt-in treatment of the film underneath; `{}` takes the preset's defaults |

### Why it animates the way it does

`fade` is a `fade` on the image's alpha and `slide` is a clipped linear
expression for the overlay's x/y — both the name label's idiom. **`wipe` is a
`geq`** that multiplies the image's own alpha by a ramp across X or Y, so a logo
with transparent gaps stays transparent: it reveals the picture rather than
painting a rectangle over it. `geq` is a per-pixel interpreter, so it is
`enable`-gated to the wipe window itself — a second, at logo size — and the rest
of the film pays nothing.

The treatment is a `split`: one branch untouched, the other desaturated, blurred
and dimmed, then cross-faded over the first on its alpha. Fading a constant
fully-treated layer looks identical to ramping the blur and needs no `sendcmd`.
Those filters are `enable`-gated too, or a gaussian blur would run over ten
minutes of film to be seen for eight seconds of it.

Animated `crop` width is **not** an option for a wipe: crop's `w`/`h` are
evaluated once when the filter is configured and only `x`/`y` re-evaluate per
frame — the same trap noted for the vertical pan.

### Designing a card

`make-card.py` is the design half: it turns a spec into a page, and the page
into a transparent PNG. Nothing about a design is in the script —

- the **shape** is a template under `config/cards/templates/`
- the **look** is a brand under `config/cards/brands/`
- the **words** are the spec

so swapping the brand makes the same card another company's, and swapping the
template makes the same brand another kind of card.

```json
{
  "template": "stacked-blocks",
  "brand": "mint",
  "lines": [
    {"style": "kicker", "text": "ВІДЕО ЗІБРАНЕ ТУЛІНГОМ"},
    {"style": "hero",   "text": "INSTAFILL<span class='em'>.AI</span>"},
    {"style": "accent", "text": "@instafill_ai"}
  ]
}
```

```powershell
python scripts/make-card.py --list                       # what exists
python scripts/make-card.py --spec projects/<id>/cards/outro.json --png
python scripts/make-card.py --template stat --brand mono `
    --text "hero:49s" --text "body:OF DEAD AIR REMOVED" --out temp/c.html --png
```

| template | |
|---|---|
| `stacked-blocks` | each line its own filled slab. **The one built for a wipe** — the reveal edge crosses type and fill together |
| `centred-lockup` | one panel, centred lines, accent rule. Calmer; pairs with a fade |
| `corner-tag` | a small pill for a persistent stamp rather than a moment |
| `quote` | a pull quote with an accent bar; the last line becomes the attribution |
| `stat` | one very large figure over a label |

Line styles are `kicker`, `hero`, `accent`, `body`, `ghost`; any line may
override `size_px`, `fill`, `colour` or `tracking_px` without the template
growing a branch. `text` is raw HTML, so `<span class="em">` picks up the
brand's accent inside a word.

A brand is only tokens — `ink`, `paper`, `accent`, `accent_ink`, `muted`, two
font paths, `radius_px`, `tracking_px`. Copy `config/cards/brands/mono.json`,
change the colours, and every template draws that company's card.

Templates use a very small mustache (`{{x}}`, `{{{x}}}` raw, `{{#x}}…{{/x}}`
for a list or flag, `{{^x}}…{{/x}}` for its absence). That is deliberately not
a real template language: a card that needs logic wants a new template.

### An animated checklist end screen: `checklist-card.py`

A full-frame card for the end of a demo. The headline rises in, then each line's box
pops, the text slides in beside it, and a tick draws itself into the box, one
line after another. The call to action comes last. It is drawn by Pillow from
`t`, so a `--png T` still is exactly the frame the render will contain.

```powershell
python scripts/checklist-card.py --spec projects/<id>/cards/checklist.json --style config/cards/checklist/window.json --list
python scripts/checklist-card.py --spec ... --style ... --png          # final state
python scripts/checklist-card.py --spec ... --style ... --sheet        # a strip across the animation
```

The words are the spec (`headline`, `items`, `cta`). The look and the timing
are the style: `window` is a white window on the recorder's lavender, `plain`
is type straight on the backdrop, and `chips` has dark lines in the counter
card's colour. `window-slate` is `window` on Instafill's own palette -- the
#F0F4F8 Cursorful backdrop, ticks in #0D6EFD -- for films recorded on that
backdrop. A spec `logo` replaces the typed `cta` by default; a style whose
`cta_logo` sets `"with_text": true` draws both on one row, logo then address.
A film meant to convert should end on where to go, not on the mark alone
(acord-commercial: "Try it free at instafill.ai" beside the logo). Put it in a
film as an `edl-cut.py` entry,
`{"card": <spec>, "style": <style>}`. It is rendered once and cached, then
plays as a source. Draw shapes on their own layer: `ImageDraw` on an RGBA
image **replaces** pixels rather than blending, and a "clear" fill wrote an
opaque green box before its tick was due.

For captions on a Cursorful-framed film, `band-light` and
`band-dark` set one line low, in the lavender band under the window
(bottom margin 44 of the 140 px band), so a caption never covers the app. The
dark one uses the counter card's colour and radius.

### Writing the page by hand

Two rules, both enforced rather than assumed:

- **Nothing may paint a background.** `--default-background-color=00000000` is
  what makes the browser composite onto nothing, but `body { background: #fff }`
  beats it every time, so the alpha channel is checked after the shot and a
  fully opaque PNG **fails with the reason** instead of becoming a white slab on
  the film.
- **The artwork is the only ink.** The PNG is cropped to its own alpha bbox, and
  that crop is what `corner` and `width_frac` then size and place. Use the
  alpha channel's bbox, not the image's — `Image.getbbox()` counts a
  coloured-but-transparent pixel and keeps the margin it is trying to remove.

`projects/<id>/assets/` holds the page (authored, committed — it is the editable
control); the rendered PNG goes to `projects/<id>/temp/`, gitignored, because
browser output is not byte-deterministic and regenerates in seconds.

Load repo fonts with a relative `@font-face` `src` so a card matches the
captions and the lower third — `projects/claude-demo/assets/end-card.html` is
the worked example.

> `msedge --version` on Windows does **not** print a version — it hands the
> argument to the running instance, opens a window and exits 0. `--check` reads
> the version-numbered folder Chromium installs beside its exe instead, so a
> free check stays free.

## Handing an edit to DaVinci Resolve

A finished render is a flat clip: somebody who wants to *change* the edit needs
the decisions, not the pixels. `resolve-export.py` writes those decisions as an
interchange file Resolve opens — in the **free edition**, with no scripting
permission and no licence.

```powershell
# what would be exported, what each format drops, and nothing written
python scripts/resolve-export.py --manifest projects/<id>/tighten.json --list

# the timeline, the EDL and the subtitles
python scripts/resolve-export.py --manifest projects/<id>/tighten.json --format all

# one format, somewhere else
python scripts/resolve-export.py --manifest projects/<id>/screencast.json `
    --format otio --outdir projects/<id>/handover
```

In Resolve: Media Pool right-click → Timelines → Import → OpenTimelineIO (or
AAF/EDL/XML), and File → Import → Subtitle for the `.srt`.

The input is the keep-list the cutter already writes — `<manifest>.cuts.json`
from `tighten-cut.py --plan`, `<id>.cuts.json` from `screencast-cut.py` — plus
the manifest, for the media paths, the bookends and the windows that become
markers. Both keep-list dialects are read; nothing else needs to know which
cutter ran.

### What travels, and what does not

| | |
|---|---|
| `otio` | leads. Two video tracks, an audio track, per-clip media paths, markers with their notes. Plain JSON against a published schema, written by hand so nothing new lands in `requirements.txt` |
| `edl` | the universal fallback. One video track, no paths (Resolve conforms by reel and timecode), no markers |
| `fcpxml` | FCP7 XML. Carries paths like `otio`, but **every media reference needs a duration**, so it is the one format that cannot be written without reading the sources — it refuses by name rather than writing a file Resolve rejects |
| `srt` | the words, remapped onto film time from the same transcript the caption builder reads |

**Cut decisions travel; pixels do not.** The PiP transform, the crop window, the
caption card, the redaction blurs and the loudnorm are renders, and a render is
what Resolve would import as a flat clip anyway. `--list` prints that list
rather than hiding it — run it before promising anybody an editable file.

The timeline is laid out as the film reads: **V1 is the picture** (screen where
the cut says `pip`, camera where it says `full`), **V2 is what sits over it**
(the PiP, or a bookend's b-roll), **A1 is the sound**. So V1 alone is already a
watchable rough cut, and the only thing missing from V2 is the transform.

Every editorial decision the repo already records rides along as a **marker**:
each named removal with the reason the manifest gave for it, each name label,
each image overlay at the place it was burned. The reasoning arrives with the
cut instead of staying behind in a manifest nobody else can read.

### Five traps, four of them measured

- **A keep-list is not the film.** On `claude-demo` the keeps run 427.867s
  against a 450.367s render: the 22.5s difference is the opening bookend, which
  lives in the manifest. The exporter builds bookends as clips and **refuses**
  when the timeline still under-runs the keep-list's own stated runtime;
  `--skip-bookends` exports the body alone and says so.
- **An EDL does not state its frame rate.** It travels out of band, so the
  import dialog has to be told. At 29.97 and 59.94 the timecode must also be
  **drop-frame** (`;` and `FCM: DROP FRAME`) or it drifts ~3.6s an hour.
- **CMX3600 reel names are 8 characters.** `IMG_2695.MOV` becomes `IMG2695`.
  That is the format, not a bug — it is why `otio` leads.
- **Resolve has no ASS importer.** It reads SRT, VTT, TTML and XML, and draws
  its own subtitle: the card, the outline and the per-word highlight do not
  travel. The SRT grouping in `config/resolve/export.json` is therefore tuned
  for reading, not for burning — a 3-word karaoke card is right burned in and
  unreadable as a Resolve subtitle.
- **Speed changes are half-portable.** OTIO carries a `LinearTimeWarp`; the
  FCP7 XML adapter drops it silently (measured). Whether Resolve honours the
  OTIO one is untested here — nothing in this repo has opened Resolve.

Styling and defaults are `config/resolve/export.json`: which formats `--format
all` writes, the SRT grouping, the marker colours. Per-video decisions stay in
the project's own manifest, as everywhere else.

After touching `resolve-export.py`, run `python scripts/check-resolve.py` — 56
checks over the film-time model, the bookend guard, the OTIO schema, EDL record
continuity and drop-frame timecode, the FCP7 XML refusal and the SRT remap. No
Resolve, no media, no encode, about a second.

**What is deliberately not built:** writing Resolve's own project files. A
`.drp` is a plain ZIP of UTF-8 XML whose clip effects are hex-wrapped structures
with no published schema — editable enough to *rescue* a crashing project, not
enough to author one. The evidence, the field-by-field breakdown and the
Studio-only scripting/MCP situation are in
[`docs/davinci-resolve.md`](davinci-resolve.md).

## Scheduling an upload: `yt-upload.py --publish-at`

```powershell
python scripts/yt-upload.py <mp4> --title "..." --channel @handle --publish-at 2026-10-02T15:00:00Z
```

YouTube schedules only **private** videos, so `--publish-at` uploads private (whatever
`--privacy` says) with `status.publishAt`, and it goes public on its own at that time. The time
needs a zone (`Z` or `+hh:mm`) and must be in the future; the read-back asserts YouTube kept it,
and the sidecar records it. A series going out one a day is one run per episode with the date
moved on. kitcut.ai's own Publish dialog cannot schedule, and its channel grants are sealed with
the production `AUTH_SECRET`, so a schedule from this machine needs this script's own grant for
the channel (`yt-connect.py --channel @handle`, below).

## Connecting a YouTube channel

Everything that publishes -- `yt-upload.py`, `yt-set-chapters.py`,
`yt-audit-chapters.py` -- rides one `youtube.force-ssl` grant. Creating that
grant used to be a side effect of the first real command, which is a bad place
to discover that Google's chooser handed you a personal account instead of the
brand account that owns the videos: the fix is a re-consent, and you find out
mid-publish. `yt-connect.py` is that step on its own.

```powershell
python scripts/yt-connect.py --check                        # free: am I connected, and as whom?
python scripts/yt-connect.py --channel @yourhandle        # connect, asserting the channel
python scripts/yt-connect.py --channel @yourhandle --reauth --no-browser   # the brand-account route
```

Once per machine, before the first run:

1. Google Cloud Console -> any project -> **enable "YouTube Data API v3"**.
2. **OAuth consent screen**: User type External; add the channel's Google
   account as a Test user. Then **press "Publish app"** -- while the screen is
   in *Testing*, Google expires every refresh token after **seven days**, and
   publishing then fails weekly with `invalid_grant`. The unverified-app
   warning that replaces it is about other people's data; this grant only ever
   touches your own channel.
3. **Credentials -> OAuth client ID -> Desktop app**, download the JSON.
4. Save it as `.yt-oauth/client_secret.json` (gitignored).
5. Run `--channel`. A browser opens: pick the **brand account** that owns the
   channel, not the personal login it sits under.

### The brand-account trap

Measured on a brand-account channel, 2026-09-23, at a cost of about an hour. A channel is
usually a **brand account** that a login merely manages, and OAuth authenticates
the **login** -- so `channels.list(mine=True)` returns the login's own channel
(on that run: the operator's personal channel, 5 videos) rather than the one you
meant (the brand account's channel, 46 videos). The
brand account has to be picked at Google's chooser, and **two settings suppress
that chooser entirely**:

- **An `Internal` consent screen.** A brand account is not an organisation
  account, so Google does not merely hide it -- picking it fails outright with
  `Error 403: org_internal`. The audience must be **External**. For a Workspace
  login `Internal` is the tempting choice, because it needs no test users and
  has no token expiry; it cannot work here.
- **A browser that is already signed in.** Google reuses the session, picks the
  login's channel silently and completes the whole flow without rendering a
  chooser -- `prompt=consent` does not help, because it re-asks for *scopes*,
  not for *identity*. Revoke the app at `myaccount.google.com/connections`, then
  use **`--no-browser`** and paste the URL into a **private window**, where
  there is no session to reuse. That is what finally worked.

`External` + `Testing` costs a re-consent every seven days. Moving to
`In production` needs an app home page and a privacy policy URL on the Branding
page (the company's site and its privacy page for this
channel), plus domain verification -- worth doing once, but not a blocker: the
weekly symptom is a refresh that fails, and `--check` names it.

The grant is filed per channel (`.yt-oauth/token-<handle>.json`), so a second
channel does not burn the first one's consent. A grant that comes back for the
wrong channel is **deleted rather than filed** -- keeping it would make every
later run confidently wrong. The channel is asserted by handle and reported by
**id**, because an owner can rename a handle and cannot change an id; the id is
what belongs in a project file.

## Scheduling a release: `yt-upload.py --publish-at`

```powershell
python scripts/yt-upload.py <mp4> --title "..." --channel @handle --publish-at 2026-10-02T15:45 --dry-run
```

The API takes a `publishAt` only on a **private** video, so the upload goes up
private and YouTube flips it to public at that instant; the flag says so and
sets the privacy itself. A time without an offset is this machine's zone, a
past time is refused, and the read-back asserts `publishAt` next to the title
and privacy, so a schedule that did not take is a failure, not a surprise on
the day. The sidecar and `project.json` carry `publish_at`. First used on
`acord-commercial` S1 (https://youtu.be/7TtH4EKyagE, Fri 2026-10-02 15:45).

## A thumbnail in the channel's style: `make-thumbnail.py`

```powershell
python scripts/make-thumbnail.py --spec projects/<id>/thumbnail.json --list   # layout, shrink warnings
python scripts/make-thumbnail.py --spec projects/<id>/thumbnail.json          # 1280x720 PNG, 2 MB checked
python scripts/yt-upload.py <mp4> ... --thumbnail projects/<id>/thumbnail.png
```

The grammar was read off the channel's six latest public uploads: a dark purple
field, an Anton headline with one phrase on a yellow slab, the form tilted on
the right with a shadow, a round yellow time badge, a yellow caption strip, and
the logo top-left, its lettering re-inked white. The spec holds the words, the
frame grab plus crop, and the colours. Lines are spaced by ink, not by font
metrics: Anton's ascent is much taller than its capitals, and metric spacing
ran the headline off the frame. `html-to-image.py` is not used because it
refuses opaque pages. `yt-upload.py --thumbnail` sets the image after the
upload. A failure there (an unverified channel) is printed and does not undo
the upload.


**A Short's cover: `--html page.html --size 1080x1920`.** The same shot at
phone shape, set with `yt-update.py <id> --thumbnail`. On a Short the feed
may still show a frame of the video; the cover is what the channel page, search
and shares use.

**A thumbnail designed for one video: `--html`.** The spec draws the house
grammar; a video meant to look like nothing the channel has shipped needs a
page of its own. `make-thumbnail.py --html projects/<id>/thumbnail.html` shoots
a fixed 1280x720 page with headless Chromium (opaque, which html-to-image.py
refuses) and applies the same 2 MB check. Fonts come from `fonts/` by relative
`@font-face`, images from the project. acord-commercial's is built from the
film's own parts -- Instafill blue, the three real filled ACORD first pages,
the Agent's one-sentence prompt -- and was checked at 320x180, the size it is
chosen at in a feed.

## The paperwork a form gets filled from: `make-doc.py`

Every "how to fill out form X" video needs two things: the blank form, and the
documents a real person would already be holding when they sit down to fill it.
The blank form is obtained. The documents have to be **invented**, because real
ones carry a real client's name, account numbers and business.

Inventing them by hand is what the BPO project did, and it left nothing behind
for the next form. So a document is described the same way a card is:

* a **shape** -- a template under `config/docs/templates/`,
* a **look** -- an issuer under `config/docs/issuers/`,
* and **words** -- a spec under `projects/<id>/docs/`.

```powershell
python scripts/make-doc.py --list                      # templates and issuers
python scripts/make-doc.py --project <id> --list       # what each spec writes
python scripts/make-doc.py --project <id> --all --pdf
```

**The issuer is the point, not decoration.** A carrier's declarations page, a
state certificate of good standing and the applicant's own sales summary must
not read as three documents typed by the same office -- a demo whose seven
uploads share one letterhead reads as staged, and the one claim the video is
making is that these are papers the viewer already has. So the issuer carries
the name, the address, the monogram, the palette and the type family, and one
template serves all of them: `letterhead-report` is an issuer's letterhead, a
title, a block of identifying metadata, then sections that are each a table, a
set of labelled values, or prose.

**The browser prints it, not a drawing library.** These have to look like
documents -- rules, shaded table headers, small caps, two-column blocks -- all
of which CSS already does. `--no-pdf-header-footer` matters: Chromium's own
header prints the `file://` URL and today's date across every page, which is
the single detail that gives a synthetic document away.

**The output is checked, not assumed.** A file that does not start `%PDF-`, or
that has no pages, fails with the reason rather than reaching a recording
session as a blank browser tab. The page count is printed, because a document
that silently grew a third page changes what the shot list can hold.

**A section carries exactly one of `kv`, `table` or `text`**, plus an optional
`note`; `break` starts it on a new page. The presence flags the template needs
(`has_meta`, `has_kv`, `has_signature`) are computed by the script, never
written in a spec -- the tiny mustache cannot wrap a repeated section in a
conditional of the same name, because its section regex backreferences the key,
and a spec that carried the flag by hand would eventually disagree with itself.

**A letter is its own template.** `business-letter` is a date, an addressee
(`to`, lines), a bold `re`, a `salutation`, `blocks` (each a `p` with an
optional bold run-in `lead`, a bulleted `items` list, or a `table`), a
`closing` and a `signer` (name, title, phone, email; the name is also set in a
script face as the signature). It is set a size larger and darker than the
report because it is made to be **printed and photographed**: in the Product
Hunt demo (`projects/instafill-ph-launch/`) a general contractor's
certificate-of-insurance request is the paper the agent reads off a phone
photo. It must stay **one page**: the page count is printed, and a second page
means the photo shows half a letter.

**`{{.}}` was blank until 2026-11-23.** The mustache's lookup split `"."` into
two empty keys, so every list of plain strings (`to`, `re`, `text`,
`signature`) rendered empty and gave no error. The first letter came out with
no address block. `_lookup` now returns the current item for `.`.

**Make fictional data look real, not staged.** Do not use John Doe or
example.com. Use invented names that sound ordinary, phone numbers in the
fictional 555-01xx range, and web domains that were checked and do not resolve
(`nslookup`). Policy dates must cover the day the film is shot: an expired
period is the first thing an insurance viewer notices.

**Keep one file the source of truth for the numbers.** In
`projects/acord-commercial/` that is `case.md`: every figure in the seven source
documents traces to it, which is what lets the video put a number from a source
document beside the same number in the filled form and have it actually match.
That shot -- not the fill itself -- is what separates "it filled something in"
from "it filled in the right thing".

## A proposal on the lead's own calendar: `make-proposal.py`

A lead who has seen a demo does not need the tool described again. They need to
see what would be published and on which day, set against the dates they
already live by, and what it would bring them. `make-proposal.py` prints that as
a short PDF in our brand, with the lead's own colours marking only what is
theirs on the calendar.

* a **shape** -- a template under `config/proposals/templates/` (`campaign`),
* a **look** -- a brand under `config/proposals/brands/` (`kitcut`),
* and **words** -- a spec in the lead's own folder, `projects/<id>/proposals/`.

```powershell
python scripts/make-proposal.py --list
python scripts/make-proposal.py --spec config/proposals/example/devdays.json --plan
python scripts/make-proposal.py --spec projects/<id>/proposals/campaign.json --html-out projects/<id>/proposals/plan.html
python scripts/make-proposal.py --spec projects/<id>/proposals/campaign.json --pdf --preview
```

**Show the HTML first.** Without `--pdf` the script writes one HTML page, the
sheets stacked with a gap between them; open it in a browser and let the owner
look before anything is printed. The first proposal went straight to PDF and
its calendar had to be thrown away.

**Eight kinds of page, each optional, printed in the order the spec lists
them:** `cover`, `ready` (what is already made), `audience` (their numbers),
`loop` (the wheel: a video about someone, they post it, their audience sees the
event), `options` (the sizes of the campaign), `channels` (place, shape, what
goes there, impressions per video), `timeline`, `process`.

**The calendar runs from top to bottom: a row for every date, a column for
every plan.** `timeline.plans` are the columns, `timeline.posts` the videos,
`timeline.marks` the lead's own dates. A post is `{"date": ...}` or hangs off
the event (`days_before`, `days_after`), and `in` names the smallest plan that
has it; every bigger plan has it too, because the plans are sizes of one
campaign. The page shows a dot in each plan's column on the days that plan
publishes, so "what do I get in B that A does not have" is answered by looking
across a row. Empty dates are drawn on purpose: the gaps are what a rhythm
looks like. A first version ran the weeks left to right with a row per plan,
and nobody could read off it which plan to take.

**That page is as tall as its rows.** Every other sheet is 13.333in x 7.5in;
the calendar is the same width and one sheet long, because a calendar that
reads downward should not be cut where a screen happens to end. Chromium takes
a second page size through a named `@page`, and the script computes the height
from the rows (`ROW` in the script, which the template reads back as CSS
variables so the two cannot disagree).

**`--plan` is the free mode.** Every post with its resolved date, weekday, days
to go and plans, the number of posts each plan adds up to, and the problems a
rendered page hides: a post outside the dates shown, a post on a weekend, two
posts of one plan on one day, a plan with nothing on the calendar. It exits 1
on any of them, and `--pdf` refuses to print a calendar that has one.

**The spec owns every string**, so the language is the spec's. `lang` picks
the plural rule for "days to go" (three forms for Ukrainian, Polish and the
other Slavic languages, two otherwise) and `strings` carries the weekday names
and the few labels the script writes itself.

**Numbers on the `audience` and `channels` pages are read, not recalled.**
Follower counts come off the public pages on the day (a plain `curl` with a
browser user agent reads LinkedIn company pages and most profiles; Instagram
gives its count only to a crawler user agent), and each per-video estimate
names the published study it is a median from. The bars of `audience` are
drawn to scale: when their page is a five-hundredth of their partners'
audience, the sliver is the finding. Tickets and sponsors are not forecast --
honest inputs give a small direct number that the first weekly report would
contradict -- so the page says each video gets its own link and the numbers
are checked weekly.

**The print is checked three ways.** One sheet per section: `.page` has a
minimum height, not a fixed one, so a section that does not fit becomes a
second sheet and fails the count, where a fixed height would clip it and say
nothing. Every page must carry its own title. And no face but the brand's may
be in the file: Chromium embeds a variable font as an unnamed Type 3 face, so
any *named* font in the PDF is a fallback.

**Both fonts are local files.** The first proposal came out in Segoe UI: the
brand named a Google Fonts stylesheet, and the font had not arrived when
Chromium printed. kitcut.ai's own `Inter.woff2` and `Caveat.woff2` are Latin
subsets, so a proposal in Ukrainian needs the full `fonts/Inter-VF.ttf` and
`fonts/Caveat-Cyrillic-VF.ttf` anyway.

**Pictures are cropped to fill.** The cover has three slots (the first and
third square, the second 16:9), the cards of `ready` are square and the
examples of `loop` are 16:9. A wide still in a square card loses its sides:
pad it to a square in the film's own background colour first. Do not let one
person be the face of every still.

**A multi-day date is a band, not a bar.** A mark with `to` says its name and
range on the first day and tints its days in that column. Short stubs of a bar
under the tag, tried first, were read as a rendering fault.

**No prices by default.** An option card prints `price` only if the spec gives
one; the owner took prices out of the first proposal.

**A lead's spec is not tooling.** Names and the lead's stills stay in
`projects/<id>/proposals/`, which git ignores for new projects; the committed
example is a made-up conference. With `"project": "<id>"` in the spec the PDF
is recorded in that project's `project.json` like any other deliverable.

**Example films for a proposal** are free-form films with the facts on top:
`ops.sh film "<prompt>" --seconds 35 --unlisted --attach photo.png --attach
logo.png` uploads the pictures first, and they reach the film as `upload1..N`
in the order given, so the prompt names them by number.

## A KitCut film as an insert: `kitcut-clean.py`

A film exported from kitcut.ai carries KitCut advertising that must never
reach one of our videos: a "made with kitcut.ai" mark burned into the
bottom-right corner of every frame, and a closing card (the logo, "Make your
own film", "kitcut.ai") over the last ~2-3 seconds. The logo is the citrus
slice (amber, with an aquamarine play segment) since 2026-11-14; older exports
carry a cocktail glass. Its soundtrack
is also unwanted -- our voice-over and music run across the insert.

```powershell
python scripts/kitcut-clean.py --job <export.mp4> <clean.mp4> [--job ...] --list
python scripts/kitcut-clean.py --job <export.mp4> <clean.mp4> --project <id>
python scripts/kitcut-clean.py --job <export.mp4> <clean.mp4> --clone 320 --force --project <id>
```

**Nothing is hardcoded; each file is measured.** The mark is the ink that is
there on the first frames AND on at least 97 % of frames before the card.
"Static in the corner" alone is not enough: on `acord-commercial` K3 a form
icon stands beside the mark for most of the film, and a median took it into the
box (215x172 px instead of 132x60). A box bigger than 12 % x 9 % of the frame
is refused as "something static merged into it".

**The card is found twice and the earlier wins:** the first frame with its
logo (the slice's aquamarine appearing, or an older export's lime glass), and
the moment the mark vanishes. The mark goes ~0.7 s before the logo shows (30.0 -> 30.75 s, 15.0 -> 15.7 s measured) because the card slides
in over the whole frame -- counting those mark-less frames as "before the card"
is how K4's mark once fell under the 97 % bar and went undetected. The film is
cut 0.25 s before the card.

**Removal is `delogo` by default** -- the box rebuilt from its own border on
every frame, which on KitCut's flat paper is the paper. That is only honest
where nothing else is under the mark. The mark itself hides what is under it,
so what CAN be seen is measured: how close the drawing ever comes to the box,
and when. Drawing within 4 px of the box is reported with its times and refused
without `--force`.

**`--clone DY` is for drawing that runs under the mark.** On K3 the bottom form
icon's corner is under the mark, and during an arrow's arrival its outline
pulses blue -- `delogo` smeared that corner into a streak. But KitCut repeats
elements in grids: the three form icons are pixel copies 320 px apart (mean
difference 0.05/255). `--clone 320` pastes the corner the middle form shows.
When the bottom form pulses and the middle one does not, the twin is taken from
the frame where the middle form was at the same point of its own identical
pulse, matched on the 40 guide rows just above the box, which both show.

The match counts **strongly differing pixels** (any channel off by > 30), not
an average. The pulse is a 2-px line -- exactly 80 px of the 5,520-px guide
band, differing by ~85, where a calm frame differs by 0. A mean (0.94) and a
98th percentile (10) both called that a match and pasted a grey corner under a
blue outline. With the count, 47 of K3's 892 frames take their corner from
another frame, every one at 0 differing px. A clone whose best twin still
differs by more than 20 px is refused, with the times.

**Checked, not assumed:** the written file is sampled again, the box must hold
none of the mark's near-black outline (< 120; KitCut drawing never goes that
dark, a cloned border is not mistaken for the mark), and the duration must be
the cut.

**`--keep-main` is for props that ride the camera.** A KitCut scene may dress
its subject with small things -- a coffee cup, a pencil, a sticker -- that move
with the same push-in, so no fixed patch holds them. They are separate islands
on the paper, though: every frame keeps the largest mass (the subject, parts
dilated together) and paints any other island that lies wholly OUTSIDE that
mass's convex hull with the background colour. The hull rule matters: the
subject's own details are islands too, and the first version erased the
coloured title bars printed on the forms (168 "objects" a frame instead of 5).
The corner mark is an island, so it goes with the props. Where a prop or the
mark TOUCHES the subject it merges into it and survives -- on `film_web11` the
first 0.7 s, where the folder slides in over the mark and past the sticker --
so start the EDL after that.

**The card is found as lime APPEARING**, over the level of the film's first
second: a scene can carry its own green (that same sticker is the glass's exact
lime and sat in the right half from frame 0, which read as "card from 0.00s").
When neither signal can see the card -- a glass smaller than the sticker, a
mark hidden under the subject on frame 0 -- `--cut S` sets the end by hand; the
detected card still wins if it comes earlier.

The cleaner way is not to have the mark at all: KitCut's owner can turn it off
for an account.

## A filing's own page as a picture: `sec-crops.py`

A research film about a company that just filed (an S-1, a 10-Q) is strongest
when it shows the filing itself: the income statement as printed, the paragraph
with "50.1% of the total voting power". Two things block an ordinary screenshot.
EDGAR answers a headless browser with "Undeclared Automated Tool", so the file
is downloaded with a declared user agent (`--ua "<org> research <email>"`, the
SEC's own rule; `--save` keeps it). And Workiva-built filings, most large
S-1s, are absolutely positioned: each printed page is one `div` 792pt tall and
each line one `div` with a `top:`, so cropping by element returns slivers.

`sec-crops.py` cuts the one page that holds a passage out of the file (Anthropic's
S-1 was 14 MB, 421 pages), shoots it whole at 3x in headless Edge, and crops by
the positions the HTML states. A crop is `name=start words|end words`: the first
line holding the start words, through the first line at or below it holding the
end words, each phrase on one printed line. Positions are summed down the open
elements, because a table is a positioned block whose rows carry their own
`top:` relative to it: read alone, the "Net loss" row of a summary table sat
above its own heading and matched nothing. The bottom edge stops 1.5pt under
the next line's top, or a sliver of its capitals shows along the edge.

```powershell
python scripts/sec-crops.py --htm projects/<id>/research/s1.htm --find "Net loss"
python scripts/sec-crops.py --htm projects/<id>/research/s1.htm --list --crop "income=Consolidated Statements of Operations Data|Net loss"
python scripts/sec-crops.py --htm projects/<id>/research/s1.htm --out projects/<id>/logos/src/<n> --crop "income=Consolidated Statements of Operations Data|Net loss" --crop "votes=The LTBT is intended to operate|will not have any economic rights"
```

`--list` and `--find` render nothing. A filing that is not Workiva-style (no
792pt page divs) is refused with the reason; crop it by element with a browser.
The crops are evidence, not a deliverable, so nothing goes in `project.json`.
First used for film 32 (Anthropic's S-1, 2026-10-26): eight crops, each shown
filling the frame in the film and in its Short.

## Thumbnail options: posters from the film's own pieces, else four moments of it (`thumb-options.py`, `_thumb.py`)

kitcut.ai's "Publish to YouTube" offers four thumbnails, and the person picks one. A film that
shows pictures -- cut-out characters and props, photographs -- gets **posters composed from those
pictures**: one of them large (somebody from the waist up, an object whole) on the film's own
page, another tucked in behind it, and at most four big words in the film's title type and outline
or on its label strips, with its logo on options 1 and 3 (see "A poster" below). A film that draws
everything itself gets **a moment of the film**, made the way YouTube thumbnails are: the film's
own titles and labels left out of the frame, its subject pushed in large on one side, and the words
on the other. Either way the first option is the video's punch line on a dark box over the frame
the film drew ("The punch line" below, after the channel's best video), a Short's four are all
punches at its own frame, and nothing is stock art or generated imagery: every pixel is the film's
own drawing.
The studio makes them (`studio/thumbs.py`, see `studio/README.md`); the machinery is
`scripts/_thumb.py`, and this CLI runs it on any finished sketch film:

```powershell
python scripts/thumb-options.py --film <film dir> --moments                 # the labelled moments sheet only
python scripts/thumb-options.py --film <film dir> --concepts c.json --list  # frames, layouts, every check; no JPEGs
python scripts/thumb-options.py --film <film dir> --concepts c.json --title "..." [--ocr] [--logo all|none]
python scripts/thumb-options.py --film <film dir> --auto                    # the baseline: frames at 25/50/75%, no words
python studio/ytdraft.py --film <film dir> --thumbs                         # Claude's own concepts, then the options
python scripts/check-thumbnail.py                                           # the rules, plus the example film drawn
python studio/test_thumbs.py                                                # end to end on the example film
```

A concept is `{"at": s, "words": "Can't *sleep*?", "layout": "headline|card|panel",
"place": "left|right|top|bottom"}` -- the writer gives headline, card, panel, headline (an older
draft's `slab` is read as `card`; its `still` takes the free layout and is asked for words; the
still is now only the last fallback); one word may be starred for the film's accent colour. For a
film with pictures the writer is asked for `{"at", "hero", "with", "words"}` instead: `hero` and
`with` name the pictures the poster is built on, from a list of the film's painted pictures with
what each was painted as (`ytdraft.ASK_POSTERS`, `pieces_text`); a layout is still kept in hand
for a concept no poster can be made for, and a concept without a hero (every draft written before
posters) takes the pieces of its moment's own frame. Output: `thumb-N.jpg`
(1920x1080, well under YouTube's 2 MB), `sheet.jpg` (side by side) and `feed.jpg` (at YouTube's
360/246/168-px sizes, dark and light).

**The film draws its own thumbnail.** A thumbnail has to look like the film it sells -- an
Instafill film's thumbnail in Instafill's serif, amber and white cards, a crayon film's in its
hand lettering on its paper. So nothing is laid over the picture from outside: the words, cards,
panels and logo are drawn by the film's own engine, in the film's own type and palette, by
`sketch/thumb.js`, which runs ahead of the film's code (the manifest's `head` scripts, a
`sketch-render.py` key for exactly this) and does three jobs:

- *The probe* wraps `SK.txt`, `SK.card` and `SK.image` -- and on a collage film `SK.headline`,
  `SK.tape` and `SK.cutout`, which set its titles, labels and cut-outs -- while the stills
  render and notes every text style (font, weight, colour, largest size, outline, case), card
  (fill, corners, outline, shadow, area), label strip (its colour and ink) and picture the film
  draws. With the palette (`SK.C`), the ground and the style (crayon boils, clean does not),
  `SK.REPORT()` returns it; `player.html` posts it to `/report` after the stills and
  `sketch-render.py` writes it as `report.json` beside them. `_thumb.film_style()` reads it
  (cached as `style.json`, merged over every stills run).
- *The clean picture*: on an option marked `declutter`, and always on the `4000+t` pass, the film's
  own words are left out -- `SK.txt` from `declutter.min_words_px` (34) up, every `SK.headline`,
  `SK.tape`, `SK.ransom`, `SK.stamp` and marker (`SK.mark`, `SK.arrow`) -- by drawing them onto
  nothing (the calls still run, so what they return and cache is unchanged). Pictures, cards,
  charts and small print (an app's screen) stay. The `4000+t` pass records where each picture,
  card, burst and left-out word landed (`boxes.json` beside the stills); an option's `hide` names
  the bursts and cards that would show empty (a disc that carried a chapter number, a title card
  whose words are out -- a card only when its inside is flat on the clean picture).
- *The overlay*: `SK.THUMB.options`, keyed by a still's time, says what to add -- lines of word
  runs in the film's outline, a card or strips like the film's labels, a panel with a rule, the
  logo as a round paper badge, a glow, the camera's push and slide -- already laid out in Python.
  A still's time picks the pass: `t` the film alone, `1000+t` the thumbnail, `2000+t` its letters
  white on black, `3000+t` everything it added white on black (grain and vignette off for the two
  masks), `4000+t` the clean picture alone, `5000+t` the stage (below). One browser run draws
  every option's three passes.
- *The stage and the pieces* (posters): with `stage` on an option, and on the `5000+t` pass, the
  film draws nothing but its ground and what lies flat on it -- the whole of its `draw()` is
  hushed, and only a sheet of paper as large as 45% of the frame (a collage film's page), the dots
  printed on it (`SK.halftone`) and a newspaper under it all (`SK.newsprint`) draw after all. The
  `5000+t` pass notes each page's box and colour (`boxes.json`, key `P<t>`). On top, an option's
  `scene` lists pieces back to front, each drawn the way the film draws its own: a cut-out with
  the shadow paper casts (`SK.cutout`), a print (a picture with a ground of its own, its middle,
  with a paper border), a starburst or disc of paper (`SK.burst`). The `4000+t` pass also notes
  every picture a film draws by hand (`c.drawImage(SK.IMG.x)` in a helper of its own): a product
  film framed its photographs that way and the probe saw none of them.

**How an option is made.**
1. *Stills* come from a copy of the film's manifest without its `tail`: a Free film's "made with
   kitcut.ai" mark sits exactly under YouTube's duration stamp and cannot be read at feed size, so
   thumbnails are clean on every plan. All paths in the copy are absolute (fonts and images
   too); it renders into its own folder (`temp/thumbs/stills-<film key>/`), never the film's
   outputs. The probe rides along.
2. *Moments*: just before each narration line ends (what the line is about is drawn by then),
   6-12 of them, a second apart, on one labelled sheet that the draft's Claude call sees.
3. *Settle*: around each chosen moment (±0.6 s) the frame whose ±0.2 s neighbours differ least,
   among the ones that are not thin (a scene not drawn in yet, a fade). The same run draws each
   candidate's clean picture (`4000+t`).
4. *The film's look* (`film_style`): its titles biggest first (its headline type: `SK.txt`, and
   `SK.headline` on a collage film; a label's type after them) with their colours, case --
   a film that titles in capitals gets capitals -- tracking and outlines, then the tooling's
   type for words its type has no glyphs for or a film with no text of its own; its *outline*
   (`outline_of`: the edge of its biggest outlined title, the most neutral outlined fill for the
   words and another for the starred one -- a collage film's cream and lemon Oswald in indigo);
   its paper, text, ink and accent; its label strip when it labels with strips more than it uses
   cards, else its biggest card (else one of its paper edged in its accent -- a hand-drawn note on
   crayon); a picture named `*logo*`, round when it is an opaque square picture. A `.woff2` film
   font is measured through the tooling's `.ttf` of the same family (the example film's Caveat), a
   variable font at the weight the film draws it.
5. *Compose* (`compose`): the subject is the pictures the film drew in the frame (not its logo,
   not a painted scene filling it, not a speck or a prop under 40% of the biggest), else where the
   clean picture's saliency holds its middle 80%. Every side for the words (half the frame across,
   40% down), push (1.0 to 1.5x; 1.15x on a painted scene, 1.25x on a guessed subject) and
   position is scored: the subject's height on screen, less what of it is under the words or off
   screen, less every other picture or card cut in two, less the small print and the film's own
   frame border left in view (a progress bar's labels are cropped), never the logo cut in two; the
   writer's `place` breaks near-ties. The film draws itself again at the push, so nothing is
   stretched.
6. *Layout*, in Python, on the pushed clean picture, with the font files the page draws with: the
   largest cap height (250 down to 110 px) that fits in at most three lines (four on a panel),
   each line as wide as its ink (a hand font's swash included); in the film's outline when it has
   one, else its ink where it reads with a margin (`ink_margin`) and otherwise the nearest of its
   colours deepened just enough, the starred word in its accent; the film's logo above the words
   on options 1 and 3 (`logo.options`), unless the frame already shows it. Layouts: *headline*
   (words on the picture -- first, in each of the three best sides, a place that crosses none of
   the film's pictures and cards and, without an outline, no edge of what is drawn; then the best
   side's quietest place; on a busy spot without an outline, a soft glow of the film's paper),
   *card* (strips like the film's labels, a line to a strip, tilted as it tilts them; else the
   film's card, tilted a touch on crayon), *panel* (the film's paper on the words' side, a rule of
   its accent, the picture slid so the subject sits in the middle of what stays in view), *still*
   (the frame as the film drew it -- the last fallback only).
7. *Draw* (`paint`): one browser run of the film with the spec, three passes an option;
   `thumb.js` holds each line to the width Python planned, so a page that draws a font wider
   trims it rather than letting it leave its box.
8. *Checks* on the finished picture through the letters and footprint passes (outlined letters
   read against their outline, and each letter against its own ring: a stack of strips sets dark
   words on a light strip and light on a dark one); *fallbacks*
   (poster -> the poster with its words set the other way -> headline -> ...; headline -> headline
   with its glow -> card -> still; panel -> card -> still; card -> still) until every option passes.

**A poster** (a film that shows pictures; `film_pieces`, `poster_heroes`, `layout_poster`). Steps
1-4 are the same; then, in place of *compose* and *layout*:

- *Pieces*: every picture of the film's that is not its logo and is at least 240 px -- `cut` when
  it has a transparent ground (set as it is), else a print; `being` when what it was painted as
  (`paint.json`) names somebody, `figure` when that somebody stands whole and the picture is tall
  (shown from the waist up, so the face is the size a thumbnail needs); `mark` for a brand's mark
  by its name, `lettered` for a picture nobody described that OCR finds full of words (a flyer):
  the last things a poster is built on, and never its second piece.
- *Who it is built on*: the writer's `hero` and `with` when the film has them; else, of the pieces
  in the moment's frame, somebody before an object, one the options before have not used, with the
  largest thing that is not a figure beside it; else (no piece on screen at that moment) a piece no
  option has taken, the ones the film shows most first -- never a print it lays across the frame.
- *The stage*: the `5000+t` picture, pushed in until the film's page fills the frame and 3% past
  its torn edge (a collage film lays its pages on a mat; at 168 px the band of mat is a frame round
  a smaller picture).
- *Two templates*, read off channels that draw rather than film: **side** -- the hero on one side
  (a figure 1.62-1.85 frames tall with its head 5% from the top; an object fitted to 46% x 80% and
  turned), the other piece tucked half behind it, the words stacked in up to three lines on the
  other side; **band** -- the words in one or two lines across the top, the hero under them (a
  figure 1.9 frames tall: head and shoulders), off the bottom edge. Somebody beside somebody is a
  second figure nearly as large. Behind the hero, a starburst, sun or disc of the film's paper in
  one of the film's own colours, the one furthest from both the page and the hero.
- *What varies* (`poster_variant`, from the film's key and the option's number, so one film always
  gets the same four and another film another four): which template leads, the hero's side, how
  close a figure stands, how the words lean (-3 to +1.5 degrees), the paper shape behind the hero,
  and which one option (2 or 3) sets its words on strips. A poster keeps its template and its
  second piece unless the words come out 1.25x (1.18x) larger the other way.
- *The words*: the largest cap height (300 down to 110 px) that fits; in the film's outline when
  it has one, else its ink where it reads on the page as drawn (sampled from the stage, not the
  page's nominal colour); or a line to a strip of the film's label paper, the starred word's line
  on a strip of another of its colours. A dash ends a line, it never starts one. A line in a
  script written right to left is set from the right, and measured joined where Pillow can shape
  it (KI-056). The logo is a small badge bottom-left, the corner opposite YouTube's stamp.

**The rules** (`config/thumbnails/thumbnails.json`, each with its source there):

| rule | value | why |
|---|---|---|
| cap height at 168 px wide | >= 8 px (>= 92 px at 1080p) | the "up next" sidebar is YouTube's smallest place with a title |
| contrast, letters vs the ring around them | >= 4.5:1 at the 10th percentile | WCAG 2.2 1.4.3; read on the picture smoothed by 1.5 px, because a crayon film's grain lies over its words too |
| no letters in the bottom-right 15% x 15%, bottom 3%, 5% margins | 0 px | YouTube's duration stamp and progress bar |
| words | <= 4 words, 32 characters; the first says the title's message | the channel owner read words that avoided the title as "a random still" (2026-09-30); was "<= half of them in the title" |
| film's own words | words on the picture touch none; a card, panel or glow hides a line whole (>= 90%) or not at all; <= 40 px otherwise | "On for everyone" set over an "AI MODEL UPDATE" label read as a collision; a half-hidden "Month-e" reads broken, a covered chip does not |
| layouts | headline, card, panel, headline; the still only as a fallback | four options are only a choice if they differ, and a picture with no words is not a thumbnail |
| the film's own words | left out of the picture under the thumbnail's (34 px and up), with the discs and cards they leave empty | one message: a card saying "Від чого залежить зарплата?" sat over the film's own heading saying the same |
| cap height | 110-250 px at 1080p (to 300 on a poster) | 96-200 read as a caption on a slide |
| a film with pictures | posters, never frames, while a poster can be made | a frame is laid out for motion: its subject is small and its layout shows (2026-10-05) |
| a poster's pieces | the film's own files, at most 2.1x their pixels; the hero and one more | nothing is redrawn; three things to look at with the words and the logo |
| a poster's words under a burst | never without an outline; 7% of the height with one; whole under strips | white on an orange burst measured 3.26:1 |

**Measured** (2026-09-29, 8 studio films -- three crayon, a clean app film, a blueprint, a dark
wine film, a photographic one and a painted Ukrainian one -- from Claude's own concepts; the
film's-own-look version, 8-14 s of options a film):
- all 24 worded options passed on the layout Claude asked for (no fallbacks); cap height 8.4-16.8
  px at 168 px; RapidOCR read every word back on the 21 Latin-script ones at 246 and 360 px and
  all but one word of one at 168 px. OCR cannot read Cyrillic (KI-035); for the Ukrainian film
  only the cap height vouches.
- contrast 4.81-11.08:1, median 5.89 -- lower than the stock-type version's 9.07 because the
  words now wear the film's own colours (a crayon film's brown ink on its cream paper) rather
  than white with a black outline; every one clears 4.5.
- the type was the film's own on every film that titles itself with `SK.txt` (7 of 8); the wine
  film draws its titles with its own pen and got Montserrat in its cream and gold (KI-038).
- YouTube-like frames at 25/50/75% caught the film moving (mean difference over ±0.2 s > 0.03) in
  10 of 24; the settled frames in 6 of 32; median movement 0.0149 -> 0.0054.

**What the bake-off changed, and why** -- each was a visible defect in a round of 32 options:
- *Saliency* (spectral residual, Hou & Zhang 2007) finds the characters, a phone, a bottle and
  ignores hatching on drawn and clean films, and misses big subjects on painted ones (KI-036). So
  Claude names a `place` from the sheet, and saliency only fine-tunes inside it.
- *The film's own words* may not be cut into: a panel slides the picture to keep them wholly in
  view or wholly under it, or moves side, widens, or falls back to a card.
- *The quiet threshold* was 0.35 on a scale where an empty ground scores 0.001-0.02 and a busy
  one 0.04-0.13: the largest size always won. It is 0.045, measured.
- *Moments two seconds apart* was stricter than the sheet (moments one second apart), and cost a
  second paid call on the first film. It is one second now.
- *The prompt's example words* ("Only *3* steps") came back as "Just 4 steps": the example is now
  just `*word*`, and the thumbnail words are held to the film like the description is.

**What the first real publish changed** (2026-09-29, a 45 s film on kitcut.ai):
- *A film's own fonts.* A film that fetched a web font keeps it in its own folder
  (`web/fonts/Inter-400.ttf`, in its `sketch.json`); the manifest copy left that path relative,
  sketch-render looked for it beside the tooling, and every still failed ("font missing"). The
  copy now makes a font path absolute when the film has the file. `studio/test_thumbs.py`'s
  fixture carries one.
- *The wait.* The draft made the moments sheet before its Claude call, so the title and
  description took 25-35 s where they had taken 10-16. A finished film now makes its sheet in the
  background (`thumbs.premake`, from `server.run`), and one film's sheet is made once however many
  ask at the same moment.

**What the film's own look changed** (2026-09-29). The first version set every film's words in
Anton or Balsamiq, white or near-black with an outline, on a stock slab and a scrim: legible, and
on an Instafill film nothing like Instafill -- no Source Serif, no amber, no white cards, no logo.
Rebuilt so the film draws its own thumbnail (above). What the rebuild had to learn:
- *Protecting every word the film shows left no room on an app screen*, which is full of small
  print. Words drawn straight on the picture avoid every line of the film's words 12 px and up;
  a card, panel or glow may hide one whole, like a sticker, never cut through it.
- *A busy spot re-places the words with the glow planned in* rather than adding a glow that
  reaches past the block (it ghosted a UI card). The glow is the block, 97% opaque.
- *A crayon film's own ink on its own paper read 4.2-4.5:1 once drawn* under its grain and
  vignette though the colours alone measure more: the ink and the accent need a 0.8 margin, and
  contrast is read on the picture smoothed by 1.5 px (grain is finer than any stroke allowed).
- *A film that outlines its titles* (cream letters edged in its ink, to read over dark scenes)
  gets its thumbnail's words edged the same way.
- *Canvas drew Caveat wider than Pillow measured it*: `thumb.js` holds each line to the width
  planned here.
- *A film with no cards of its own* got a stock white card, which sat on the black-and-gold wine
  film like a label from another shop; it gets one of its paper edged in its accent now.

The draft costs ~$0.01 more with the sheet and four concepts. Thumbnails are opt-out, never
forced: the dialog has "Let YouTube pick a frame", and a channel that YouTube will not let use
custom thumbnails (unverified, KI-037) gets its video published with YouTube's frame and a line
saying why.

**What the first channel owner's review changed** (2026-09-30, the Ocheretyne channel's
episode 3, a collage film of clay characters on cut paper): the options "don't look like YouTube
ones... we need to have the main message or a video title there... there is no logo". Four
things were wrong, one of them a bug:
- *The cut-outs were missing* (KI-048): every clay character, heart and scale was an empty paper
  burst in the stills, the moments sheet and the share picture.
- *The film's own words stayed*, so each option read as a slide from the film with a sticker on it
  -- once, a card saying the same as the heading behind it. They are left out now.
- *The probe never saw a collage film's titles*: they are set with `SK.headline`, so the words
  came out in the film's handwriting for asides, not its capitals in an indigo outline.
- *The words were small and avoided the title*: caps of 96-136 px, and a rule against repeating it.
Measured after, on the same eight films as the first bake-off plus the collage film, from the
concepts they already had (36 options): all 36 kept the
layout asked for, one headline with its glow, every one in the film's own type; caps 9.6-19.2 px
at 168 px wide, median 10.5 (were 8.4-17.5); contrast 5.05-11.0:1, median 6.7; the collage film's
subject read off its pictures and pushed 1.1-1.5x, the other films' off saliency at 1.1-1.24x;
13-15 s of options a film on the laptop once its stills exist. What is still weak: on a painted
film the subject is guessed (KI-036), and a panel can cut it at the frame's edge; a crayon film's
busy town leaves a headline no clean place, and it takes the quietest; a film that draws its
titles with its own pen keeps them (KI-038).

**What the second review changed: posters** (2026-10-05, the same channel's episode 9, a
six-minute collage film). "I don't like what I see here", and of the next attempt, "all bad. We
must keep the style... it maybe doesn't have to be AI. We could easily render by a template. And
the template could be dynamic, slightly modified each time."
- *Why a frame could not be fixed.* A frame is laid out for motion and narration: on this film the
  characters stood 164-296 px wide in 1920 and a card, a chapter strip and a heading filled the
  rest. Leaving the words out left their empty cards; the furthest push (1.5x) left the subject
  small. Four options, four slides with a caption.
- *Why not an image model.* GPT Image 2.5, Nano Banana Pro and Nano Banana 2 (OpenRouter), given
  two stills and a brief, composed what a designer would -- the girl large on one side, the words
  on the other -- and spelled the Ukrainian right, for $0.05-0.14 a picture. They also redrew the
  girl. The film's own style is the point; refused.
- *What channels that draw do* (their own thumbnails, 2026-10-05; sources in
  `config/thumbnails/thumbnails.json` `poster._templates`): two skeletons cover most of them --
  words stacked on one side and one subject on the other (TED-Ed), or two or three words across
  the top and one subject under them, off the bottom edge (Kurzgesagt, The Infographics Show).
  At most three things to look at (Paddy Galloway); a median of four words, in capitals with an
  outline or a box on most (Thumbnail Bench 2026, 11,223 thumbnails); a logo small or absent, a
  series held together by its skeleton and its type. Nobody documents how a series is varied, so
  the variation here is ours: template, side, closeness, lean, the paper behind the hero.
- *So a poster is composed, by a template, from the film's own pieces* -- the design above.
  Nothing is redrawn: the cut-outs are the film's files, the page is the film drawing its own
  page, the type and the strips are the film's.
- *Measured*, on six studio films with pictures (two Ukrainian clay episodes, an engraving
  collage, a Haitian Creole promo, a product film of photographs, Persian road works): 24 options,
  24 posters, none fell back to a frame; caps 120-260 px (10.5-22.8 px at 168 wide, median 160 px
  where the frames they replace were set at 110-140); contrast 4.86-12.84:1; 12.5-16.8 s a film
  with its stills made. The first run had 7 of 24 fall back: 4 at moments with no picture on
  screen, 3 whose words did not read on their page.
- *What it found on the way*: the legibility check read a stack of two strips as 1.4:1 (one
  median ring for dark-on-light and light-on-dark words); a line of Persian was set first word
  left; a dash could start a line; a burst reached under words with no outline (white on orange,
  3.26:1); "a tall sheaf of wheat, standing" was taken for a standing figure and cut at the
  waist; a flyer somebody gave a film was tucked in as a second piece; a figure tucked beside a
  figure was a doll at her elbow. On the studio's machine the first real set came out in lower case: the film's biggest title style was 79.97% capitals, because its closing sentence is set in that colour in sentence case, so a type's case is now everything the film sets in it; and its writer built three of four posters on objects until it was told a face comes first.
- *What is still weak*: a film that draws everything itself (crayon, clean) has no pieces and
  still gets frames (KI-055); who is "somebody" is read from the words a picture was painted
  from, so a picture nobody described is an object (KI-057); a print whose own edges fade keeps a
  smoky rim; on a Windows laptop joined scripts are measured unjoined and set smaller (KI-056).

### A question or a quote (2026-10-14)

The owner asked for every thumbnail to carry "a short catchy question or quote" -- the short,
one-word-coloured text kept as it was, only its meaning changed -- and for the picture to show its
subject finished: some were picked mid-draw, or showed a hero that did not fit the words.

- **The words** (`ASK_THUMBS`, `ASK_POSTERS`, and share.py's two) are each a short question the
  film answers, ending in its question mark, or a short quote of the narration, word for word, in
  quotation marks (\u201c\u201d, \u00ab\u00bb, \u201e\u201c or straight double quotes; single ones are
  apostrophes too often). Still at most 4 words and 32 characters, one starred.
- **Held to it** by `check_concepts(..., said=)` (`ytdraft.check_thumbs` passes the narration):
  words that are neither, a quote the narration does not say (`quoted`: its words in order, case
  and punctuation aside), or worded thumbnails all of one kind when the film says anything, are
  problems the writer is asked once more about; what still breaks the rules is put right from the
  film as before (`repair`). A film with no narration may have questions alone. A hand-written
  concept (`thumb-options.py`, `said=None`) is held to its length only.
- **The title box** (below) carries the option's own question or quote, set whole with its mark
  (`title_parts`), and the video's title only when the option's words are neither.
- **The moment:** the writer is told to pick one where the subject is finished (every line and
  colour drawn in, not appearing, not half off the frame) and is what its words are about; a
  poster's hero is one that shows what its words are about. `settle` then counts every candidate
  moving no more than `settle.still_motion` (0.008, or the stillest one) as still and takes the
  most drawn of them, where it took the stillest: a crayon line boils, so a finished drawing never
  scores 0 while a pause half way through can (`check-thumbnail.py`: "the finished drawing, not
  the pause half way"). The threshold sits between the settled frames' median movement (0.0054)
  and the moving ones' (0.03) in the bake-off; it was not measured on its own.
- Drafts written before keep their picks: the draft key names the words' ask, not the
  thumbnails', so nothing is rewritten (or paid for) until a film's draft is next written.

### The title in a box (`layout_title`, design yt-5)

One of the four options (config `title.options`: 2 since 2026-10-22, when option 1 became the
punch line below; 1 and 2 before) is **the video's own title on a whole frame of the film**: heavy capitals in the film's title type, in a box of the film's accent with a
hard dark shadow, in a top corner. The owner sent a thumbnail of this kind as the format to offer
(a painted padel court, "PADEL TACTICS" on a red box top left, "EVERYTHING, IN 6 MINUTES" small
beside it) and asked for the text to be the video's name or very close to it (2026-10-09).

- **The words** are the title as the draft wrote it, cut by `title_parts`: up to its first break
  (a colon, a dash, a bracket, the end of a sentence), and through the second when the first part
  is a word or two ("Padel: Tactics and Tricks (Racket sports...)" sets "PADEL TACTICS AND
  TRICKS"). What follows the break goes small on a dark strip beside the box, or under it, when it
  is 40 characters or fewer and a place clear of the frame's own words exists; else it is left
  out. A title, or first part, over 44 characters is not set this way: the option is made from its
  moment's own words, as before (`FALLBACK["title"]`).
- **The picture** is the frame at the option's moment with the film's own words left out and
  nothing pushed in: the scene as the film drew it.
- **The colours** are the film's: the more saturated of its two accents for the box, and whichever
  of white and the film's darkest colour reads better on it for the letters; the accent is then
  moved away from the letters until they read at 6.5:1 as colours. Thin hand type measures under
  its colours' ratio once drawn (white on rust, 5.3:1 as colours, read 4.45:1), and darkening a
  lime accent until white read on it made it olive, so a lime box takes navy letters. A film whose
  accent is nearly grey gets the reference's red with white letters.
- **The corner** is the one where the box hides the least, top left first, never bottom right
  (YouTube's duration stamp), at the largest capitals (170 down to 100 px) whose box hides no more
  than 8% of the frame's subject and cuts through none of the frame's own words (one may lie
  under it whole). On a frame drawn on a flat ground "the subject" is everything that is not
  ground (`drawn_map`); saliency read an empty half of paper as busier than the half with the
  laptop in it. A painted frame is read by saliency.
- **Checks** are the ones every option passes: cap height at 168 px, contrast as drawn, the
  margins, the stamp, the film's own words. A box whose letters miss the contrast bar once drawn
  is tried once more as `title+deep` (its fill moved `title.deep_margin`, 1.5, further from them)
  before the option gives the box up: "STILL WAITING?" in Caveat read 4.49:1 on kc-local's Linux
  Chromium and over 4.5 on Windows (2026-10-14), a near miss from rasterising.

Measured 2026-10-09 on two films, eight options: the painted padel film (words drawn in ways the
declutter pass does not find, so chips and source lines stay in the frame) set the title on three
moments of four and fell back on the fourth, a frame crowded with labels; the hand-drawn example
set all four. `thumb-options.py --title "..." --title-box all` draws it on every option of any
film; `--title-box config` as the site offers it. Known weak: a frame with its subject in the
middle has no empty corner, and the box then covers part of it at the largest size that fits.

### The punch line on a dark box (`layout_punch`, design yt-6)

Option 1 (config `punch.options`) is **the video's punch line, two to five words, very large on a
dark box over the frame as the film drew it**. Every option of a film that is not 16:9 (a Short) is
one, made at the film's own frame (1080x1920). The owner named the model on 2026-10-22: "thumbnails
with text on top. short catchy title. as we did for https://youtu.be/yrfpNa2HCzU" -- the channel's
best video (Yandex, 16k views, 95% from YouTube search).

**What the reference is**, measured off it at 1280x720: "Yandex hit, / bots *quiet*", four words in
two lines, sentence case in the film's heavy sans; caps 76 px (0.105 of the height, 10 px at 168 px
wide); a box of the film's dark paper (#1E1C19) edged about 3 px in its amber (#FAC622), corners
about 12 px, 52% of the width and 36% of the height, upper left; the words cream, the last one amber;
under it the Cloudflare Radar chart with its drop, its source tag, the film's BREAKING bar and
closing question, pushed in 1.2x. The box covers the chart's header and leaves its drop in view. The
word that brought the views is the first one: "yandex" was the top search term (1,574 views).

**It was an accident.** The studio's own record of that draft: option 1 was asked as a headline,
could not be set as one, nor with a glow, and fell to the card layout at the smallest caps (110 px).
The film's own card is its dark paper edged in its accent, so the card looked like that. Remade with
the release of 2026-10-22 from a fresh draft, the same film got "Why did *bots* vanish?" (the
question-or-quote rule, 2026-10-14, leaves no room for "Yandex hit"), again by fallback. On the
Anthropic IPO research film (studio-20261021-224924-xcvyhz) the same release offered two options
of four with no words at all and two headlines at the smallest size over half-erased charts. A
Short got no options at all (since 2026-10-08).

**What it does now:**
- *The words* are a short title, `punch.min_words`-`max_words` (2-5) words and 32 characters, a
  statement as a headline puts it or a question, never a quote, naming first who or what the film
  is about -- the name a viewer types into search. The writer is asked for it as the first
  thumbnail (`ASK_THUMBS`, `ASK_POSTERS`) and held to it by `check_concepts(..., punch=[1])`; the
  other three keep the question-or-quote rule and its mix. An older draft keeps its words: its
  first option's question or quote becomes the punch. Words with no star get one on their last word
  that counts (`punch_parts`).
- *The picture* is the frame as the film drew it: its own labels, sources and headings stay, as in
  the reference (a research film's evidence is words, and the words-out pass left half-erased
  charts behind). Nothing is pushed.
- *The colours* are the film's (`punch_look`): the box its darkest colour (near black when it has
  none that dark), the words its lightest, the starred word and the edge its most saturated accent
  lifted until it reads on the box; the reference's amber for a film whose accent is grey. On the
  reference film's palette this gives the reference's own colours.
- *Where it goes* (`punch_map`, `layout_punch`): the largest caps (200 down to 110 px; 170 to 80 on
  a Short) whose box hides no more than 15% of what must stay in view -- the frame's subject
  (`drawn_map`) plus, weighted as much again, the marks the film drew to point at its evidence (its
  circles and arrows: what the words-out pass leaves out that is no line of words). The first
  version set its box straight over the amber ring round the chart's drop. The box may hide the
  film's small print and labels, whole or cut like a sticker over a page (each cut line costs
  `cut_cost`), never cuts a heading (an OCR line 60 px and up), stays out of YouTube's stamp, and
  leans up and left, where a feed is read from (`top_bias`, `left_bias`).
- *A Short*: letters between 12% and 76% of the height (`safe.tall_band`: a Short's tile is cut
  nearer 2:3 in places and its title lies over a phone tile's foot), no stamp corner. YouTube began
  taking a Short's own thumbnail in July 2026, Partner Program channels first; the API's support for
  it was not documented when this was built. No share picture is made for a Short.
- *Fallbacks*: a punch that cannot be set falls to its picture with the film's words out
  (`punch+clean`), then a card. And every worded layout now tries a punch before it gives up its
  words (`FALLBACK`): a picture with no words is not a thumbnail.
- The title box moved to option 2 (`title.options`).

**Measured** 2026-10-22 on kc-local, four films, fresh drafts with the new ask (16 options):
- the Yandex film: option 1 "Yandex Bots Went *Quiet*" on the chart at its moment, box upper left
  over the chart's header, the ring and the drop in view (caps 110, contrast 10.0:1) -- the
  reference's picture, words and box, with its searched name back first;
- the Anthropic research film: "Anthropic's *$2 trillion* IPO" (caps 120); options 3 and 4, which
  had no words, now fall to punches; 4 of 4 options have words (2 of 4 before);
- an S&P 500 Explained Short and a Padel Tactics Short: 8 of 8 punches at 1080x1920 (caps 80-140,
  12.4-21.8 px at 168 px wide, contrast 5.4-11.8:1); before, none.
- a set of options took 26-52 s on kc-local while another job held it at load 30-50.

**Known weak:** the box is not pushed in with the camera, so the evidence under it is as small as
the film framed it (the reference was pushed 1.2x by accident of the card layout's compose); on a
dense chart the least-hiding place can still be the bars (the Anthropic film's option 1 hides 13%
of the frame, most of it bars); a long first word in a wide sans leaves a Short's box at 100 px.
`thumb-options.py --punch all` draws it on every option of any film.

## Share title and image

Every finished film on kitcut.ai gets a public page of its own (`kitcut.ai/v/<short>/<slug>`),
and a link to it shows a preview wherever it is posted. The studio writes what that page and its
preview say, the moment the film is done (`studio/share.py`):

- **a title** a person would click -- at most 70 characters, no full stop, in the film's language,
  never the request pasted back and never "AI-generated";
- **a description** of one or two sentences saying what the film shows (at most 155 characters, the
  length a search result or a link preview shows whole);
- **a picture in the film's own look**: a still of the film with a few words on it, drawn by the
  film itself -- the same machinery as the YouTube thumbnail options (`thumbs.py`,
  `scripts/_thumb.py`), asked for two concepts (a headline and a card) instead of four. The first
  one whose words survive the checks is used, cut two ways: `outputs/share.jpg` (1200x628, the link
  preview, the whole frame in the middle with blurred sides, exactly as `card.jpg` is made) and
  `outputs/thumb.jpg` (1280x720).

The words come from what the YouTube draft reads (`ytdraft.material`: the narration with its
times, who it was made for, what Claude said, the pages its facts came from, the sheet of the
film's moments), in one Claude call with no tools; a pasted brief or a film called generated is
asked once more, then given up. The two pictures go to the same Azure container as the film
as `<id>/share-<v>.jpg` and `<id>/thumb-<v>.jpg`, where `<v>` is the first 8 hex characters of a
hash of the two pictures' bytes. The film's record -- `studio.json` and `kitcut.studio_runs`,
where only `share` is set -- then holds what the site reads:

```json
"share": {"title": "<= 70 chars", "description": "<= 155 chars", "language": "en",
          "image": "https://kitcutst.blob.core.windows.net/films/<id>/share-0c636175.jpg",
          "thumb": "https://kitcutst.blob.core.windows.net/films/<id>/thumb-0c636175.jpg",
          "at": "2026-09-29T23:33:24Z", "key": "<draft key>"}
```

`language` is a short code (`en`, `uk`, `es`) whatever the film's voice settings say (`en-US`,
`Ukrainian`). `image` and `thumb` are left out when the picture could not be made or copying online
is off (the site then shows `card.jpg`); the files stay in `outputs/`. `GET /api/films/{id}` answers
`share` = `{title, description, language, image, thumb}` for a film that has one.

**A frame of the film as the thumbnail.** `python studio/share.py --film <id> --frame 2`
(`ops.sh share <id> --frame 2` on the VM) makes `thumb.jpg` from the film's own frame at 2 s --
the frame as it is at 1280x720, a film that is not 16:9 whole in the middle over a blurred stretch
of itself -- copies it online under a new name and sets `share.thumb`. The words and `image`, the
link preview, stay as they were; no call is made and it costs nothing. The share keeps the time as
`frame` (not part of what `GET /api/films/{id}` answers), so a later remake of the share puts the
frame back over the drawn thumbnail. `--frame off` drops it and copies the drawn one again. A time
past the film's end, or a film with no share yet, is refused.

**It never fails a film.** It starts as a background task beside the moments sheet once the film is
`done`; a failure is logged as `SHARE <id> failed: ...` and noted on the record as `share_error`,
and the film's state is never touched. `STUDIO_SHARE=0` turns it off; it also stays off while
Claude is a stub (the studio's tests), so a test never makes a paid call.

**Cost:** about $0.05-0.13 a film on the key (one call with the moments sheet; occasionally two),
kept on the record as `share_cost_usd` and added to `cost_usd`; on the Claude login it is counted
but not charged. The draft is kept in `share/draft.json`, keyed by what it was written from, so
asking again costs nothing until the film changes. The picture is CPU and a headless browser, at
most `STUDIO_THUMB_JOBS` at once.

```bash
python studio/share.py --film <id>                     # write (or remake) one film's share
python studio/share.py --missing [--limit N]           # every finished film without one, newest first
python studio/share.py --missing --dry-run             # which films, and the estimated cost; no call
bash studio/deploy/ops.sh share <id>                   # the same on the VM: the price first, then the work
bash studio/deploy/ops.sh share --missing --limit 20   #   in a unit of its own (goes on if the laptop sleeps)
bash studio/deploy/ops.sh share --missing --dry-run    # price only
python studio/test_share.py                            # stubbed: the rules, the pictures, the record, the API
```

`--missing` also picks up a film whose share has no picture online when copying is on: its draft
is kept, so that costs no model time.

**Why the names carry a version.** The pictures go up with the film files' year-long immutable
cache header. Under a fixed name, a remade picture would keep being served stale by any browser or
link-preview cache that had fetched the old one. With the version in the name, the same picture
keeps its URL and a different one gets a new URL. A remake leaves the older copies in place,
because a preview already posted may still point at them. `media.py --delete <id>` removes the
pair the record names (and any unversioned `share.jpg`/`thumb.jpg`).

## A channel's banner

```powershell
python scripts/yt-set-banner.py projects/<id>/branding/banner-2560x1440.jpg --channel @handle --dry-run
python scripts/yt-set-banner.py projects/<id>/branding/banner-2560x1440.jpg --channel @handle
python scripts/yt-set-banner.py <image> --channel @handle --reauth    # a channel this machine has no grant for
```

Two calls: `channelBanners.insert` uploads the image and returns a URL, then
`channels.update(part=brandingSettings)` sets `brandingSettings.image.bannerExternalUrl`.
**The update replaces the whole part**, so the channel's `brandingSettings.channel` block
(description, keywords, country, language, trailer) is read first and sent back as fetched --
leave it out and the description and keywords are wiped. After the write the channel is
re-read: the new URL and the unchanged channel fields are both asserted.

The image is checked before any consent is spent: JPEG/PNG, 16:9, at least 2048x1152, under
6 MB. Only the middle 1235x338 shows on every device. It needs `youtube.force-ssl` -- the grant
`yt-connect.py` files -- and **not** kitcut.ai's grant, which is `youtube.upload` +
`youtube.readonly` and can upload a banner image but not set it. A first `--reauth` sends
`prompt=select_account consent`, which is what the site's own handshake uses to reach a brand
channel from a signed-in browser. The avatar cannot be set through the API at all; it is
uploaded by hand in Studio -> Customization -> Branding.

## Chapter markers on a published video

Turn a transcript into YouTube chapters, then write them into the video's own
description:

```powershell
python scripts/transcribe-words.py audio/<id>.m4a --out transcripts/<id>.words.json --language en
python scripts/transcript-outline.py transcripts/<id>.words.json --outline   # read, pick boundaries
# write projects/<id>/chapters.txt as "MM:SS Title" lines, then:
python scripts/yt-set-chapters.py <id> --chapters projects/<id>/chapters.txt --dry-run
python scripts/yt-set-chapters.py <id> --chapters projects/<id>/chapters.txt
```

Picking the boundaries is editorial and stays a human/model judgement — the
script's job is to make the result *valid* and the write *safe*.

It refuses to upload a list YouTube would silently ignore: the first chapter
must be at `00:00`, there must be at least three, and consecutive marks must be
at least 10 s apart. YouTube does not report any of these as errors; it just
renders no chapters at all, which is easy to mistake for a failed update.

### Which videos actually need them

```powershell
python scripts/yt-audit-chapters.py --channel @instafill_ai
python scripts/yt-audit-chapters.py --channel @instafill_ai --none-only
```

`NONE` is the list worth working through. `AUTO` means YouTube generated the
chapters itself — they render, but nobody chose them, so writing real ones
takes control back. `RETRY` means the read failed, **not** that chapters are
missing; see below.

**The watch page is the authority, not the description.** The first version of
this audit judged descriptions against the familiar "first mark at 0:00, at
least three, ten seconds apart" rules and was wrong on 11 of 46 videos —
it declared nine of them broken while every one was rendering fine. Measuring
what YouTube really shows (`yt-dlp`'s `chapters` field) against the descriptions
that produce it found that **none of those rules are enforced** the way they are
usually quoted:

| assumption | what actually happens |
|---|---|
| first mark must be `00:00` | YouTube prepends an `<Untitled Chapter 1>`; the rest render |
| marks must be ≥10 s apart | a 4-second chapter renders fine |
| marks must be in order | an out-of-order pair still renders |

So `yt-set-chapters.py` now *warns* about these instead of refusing. Only the
three-chapter minimum is still enforced, and that one is inherited from
documentation rather than measured — treat it with the same suspicion.

Two failure modes are deliberately never reported as "no chapters": a scheduled
live event (`LIVE`), and YouTube's bot check after too many fetches (`RETRY`).
Auditing a 46-video channel a few times in a row is enough to trip it. A read
that failed must not look like an empty one, or you go and write chapters for a
video that already has them.

**Check whether the video already has chapters before generating any.** Several
of these videos were published with hand-written ones, and a freshly generated
list is not automatically an improvement — the ones on the CMS-1500 video were
finer-grained than what a first pass produced. The script prints an old-vs-new
diff and **refuses** to overwrite an existing block without `--replace`; the old
text is gone for good once written, since the API keeps no history.

The write itself preserves the rest of the description. `videos.update` replaces
the **entire** snippet, so the script sends back the snippet it just fetched with
only `description` changed — dropping `title` or `categoryId` from that body is
how you blank a video's title. A chapter block already in the description is
replaced in place; otherwise the new one is appended. After writing it re-fetches
and asserts the block is really there.

### One-time auth

The API writes as the channel owner, so it needs the owner's own OAuth consent —
an API key cannot do this.

1. Google Cloud Console → a project → enable **YouTube Data API v3**.
2. **OAuth consent screen**: External, and add yourself as a test user.
3. **Credentials → OAuth client ID → Desktop app**, download the JSON to
   `.yt-oauth/client_secret.json` (gitignored).

The first run opens a browser. **At the account chooser, pick the channel that
owns the videos, not your personal account** — this is the one step that goes
wrong. A personal-account token reads those videos perfectly and cannot write
them, so everything looks fine until the update returns a bare `403`. The script
compares the token's channel against the video's owner and names both.

The resulting grant is written into `.env` as `YOUTUBE_CLIENT_ID`,
`YOUTUBE_CLIENT_SECRET` and `YOUTUBE_REFRESH_TOKEN`, which is where this repo
keeps its secrets and what later runs read; `.yt-oauth/token.json` remains as a
fallback. Keeping it in `.env` also means deleting `.yt-oauth/` — the fix for
having consented as the wrong channel — no longer destroys the grant too.

Quota note: `videos.update` costs 50 units of the default 10,000/day, while the
`videos.list` read costs 1.

Two ids on this channel begin with `-`, which argparse reads as a flag. Pass
those as `--video=-qKcpLSk0iU`.

## Changing an uploaded video: `yt-update.py`

Thumbnail, description, title or privacy of a video already on the channel --
the same guard rails as the upload: the token must point at `--channel`, '<'
and '>' are refused before anything is sent, and every changed field is read
back. A snippet update REPLACES the snippet, so fields not being changed (tags,
category) are read from the live video and sent back as they were.

```powershell
python scripts/yt-update.py <id|url> --channel @instafill_ai --thumbnail t.png --dry-run
python scripts/yt-update.py <id|url> --channel @instafill_ai --privacy public --project <id>
```

**Read the live video before you write to it.** People edit titles and
descriptions in Studio after an upload: on acord-commercial the owner had
dropped the UTM links and three form links and added a tagline within the
hour, and sending the repo's description file would have erased all of it.
`--dry-run` prints the live length against the new one -- a difference you did
not make is someone else's edit. Pull the live text, apply only your change to
it, and save that back into the project so the repo matches the channel.

## Deleting an upload

Removing a video is the one publish operation with no undo, so `yt-delete.py`
is dry-run by default: without `--yes` it fetches each id and prints the title
and privacy it *would* delete, and stops.

```powershell
python scripts/yt-delete.py <id-or-url> [<id-or-url> ...] --channel @instafill_ai
python scripts/yt-delete.py <id-or-url> ... --channel @instafill_ai --yes
```

`--channel` is required here for the same reason `yt-upload.py` guards it: one
Google login can own several channels and the grant picks one silently. The
script asserts the handle or title the token actually points at before anything
is removed. It reuses the one `youtube.force-ssl` grant, so there is no second
consent to give.

An id that is already gone, or that belongs to another channel, prints
`NOT FOUND` and is skipped rather than failing the batch — deleting the same
list twice is safe.

Ids are accepted as bare ids or as any YouTube URL form, so the `url` field
from a render's `.youtube.json` sidecar can be pasted straight in. After
deleting, drop the deliverable's entry from `projects/<id>/project.json` and
its `.youtube.json` sidecar yourself — no script records a deletion.

## The "Made with AI" label

A watch page can show "How this was made / Made with AI — Sounds or visuals
were altered or fully generated". Two different things put it there, and only
one of them is ours to change:

- **The creator's disclosure**: Studio's "Altered content" box, which the Data API calls
  `status.containsSyntheticMedia`. No script here sets it on upload.
- **YouTube's own labelling**, from C2PA content credentials in the file or its
  own detection. The API cannot see this label and cannot clear it.

```powershell
python scripts/yt-set-disclosure.py --channel @kitcut-hq --list --labels   # which pages carry it
python scripts/yt-set-disclosure.py --channel @kitcut-hq --set no --dry-run
python scripts/yt-set-disclosure.py --channel @kitcut-hq --set no --video <id>
```

Measured 2026-09-30: every upload on both channels read as not-"yes". Two
@kitcut-hq videos carried the label anyway (`watMf06668M`, `V25n5_k7v_c`, both
studio films with an AI voice), and `watMf06668M` kept it after an explicit
`--set no`. So on our footage the label comes from YouTube, not from the flag,
and flipping the flag channel-wide would spend about 13,000 quota units to
change nothing.

Two traps. The API returns the flag **only when it is "yes"**, so "no" and
never-set read back identically (`-`). And `videos.update` replaces the whole
status part, so the script sends back privacy, `publishAt`, licence, embeddable,
stats visibility and made-for-kids exactly as it read them. `--labels` reads the
public watch pages anonymously, with a 2 s pause per page, because YouTube
answers 429 after about 130 back-to-back pages. A 429 prints as `429?` rather
than failing the run.

### Widening an upload: `yt-set-privacy.py`

Uploads go up unlisted; once the owner approves a video, this makes it public (or back). It
sends the whole status part back as read, with only the privacy changed, drops a scheduled
`publishAt` when going public, and reads the answer back.

```powershell
python scripts/yt-set-privacy.py --channel @kitcut-hq --video <id> --privacy public --dry-run
python scripts/yt-set-privacy.py --channel @kitcut-hq --video <id> --privacy public
```

### Can we see the watermark ourselves? No (measured 2026-09-30)

YouTube says it labels undisclosed content from C2PA metadata and Google's
SynthID. Every studio film's voice is Gemini TTS (`studio/film.py`, `VO_PINNED`),
and Google watermarks Gemini audio with SynthID. So the likely trigger is the
voice. We probed 18 raw Gemini takes (Sulafat ×2 films, Leda) against 12
ElevenLabs takes (lily, george) and 6 edge-tts lines (Aria, Guy):

| probe | result |
|---|---|
| C2PA / provenance metadata | none. The API returns bare PCM with no container to carry it, and none of our renders carries a `c2pa`/`jumb` box (the one grep hit was bytes inside the compressed video) |
| narrow tones in the quiet floor | none common to the Gemini takes |
| periodic modulation (5–60 Hz, 4–11 kHz band) | only the syllable rate (5–10 Hz), the same in every engine |
| noise floor | **Gemini never reaches silence.** Its quietest frames sit 10–30 dB above ElevenLabs (MP3 floor) and edge-tts (exact digital zero between words), and the floor's shape correlates 0.95–0.97 across Gemini voices |

The floor fingerprints the engine; it is not the watermark. SynthID's audio
mark is keyed and learned to sit under the speech, so without Google's detector
it cannot be found by inspection, and a spectrum does not show it. The detectors
that exist are Google's: the Gemini app ("was this made with Google AI?") and
the SynthID Detector portal (waitlist). Both are cloud uploads, so they suit a
published film's audio, not unpublished footage.

Policy: YouTube requires "yes" for realistic content that could mislead, such as
a real person's cloned voice or a photo of a real person made to speak.
Animation with a generic narrator does not need it.

## Sketch films: an explainer written as code

A sketch film is an animated explainer with no footage at all: the picture is JavaScript,
the voice is text-to-speech, the music is a score played on sampled instruments, and every
sound effect is synthesised. Three scripts take one manifest from script to finished MP4, and
the same code plays live in a browser as a self-contained HTML player.

```powershell
python scripts/sketch-vo.py     --manifest projects/<id>/sketch.json --plan   # price the voice
python scripts/sketch-vo.py     --manifest projects/<id>/sketch.json          # takes, pick, word times, captions
python scripts/sketch-render.py --manifest projects/<id>/sketch.json --stills 2,9.5,31 --sheet
python scripts/sketch-audio.py  --manifest projects/<id>/sketch.json --levels # score + sfx + mix + master
python scripts/sketch-render.py --manifest projects/<id>/sketch.json          # the video
python scripts/sketch-render.py --manifest projects/<id>/sketch.json --timings
python scripts/check-sketch.py                                                # free self-test
```

Start a film by copying `config/sketch/example/` to `projects/<id>/` (the scripts write
`audio/ outputs/ temp/` next to the manifest). The example runs end to end for free: its
voice is edge-tts. An edge voice reads faster with `"settings": {"rate": 12}` in `vo` (percent, edge's own rate
control, not a resample; it is in the take's fingerprint, so a new rate records the lines again). A
`403 Invalid response status` from edge is an outdated `edge-tts` package: 7.3.1 answers again
(2026-10-29).

### The pieces

| file | what it is |
|---|---|
| `sketch/engine.js` | the renderer: strokes that boil, cel fills, write-on text, camera, flight paths, paper, grain; `SK.setStyle('crayon' \| 'clean')`; the ground, `SK.setGround(name)` (paper, white, kraft, sky, mint, butter, blush, night, chalkboard, blueprint: the paper, its grain and the text colours that read on it, `C.text` `C.textSoft` `C.accent` `C.accentText`), or `ground: (t) => name` in `SK.film`; backdrops that cover whatever the camera shows: `SK.sky`, `SK.band` (ground, hills, waves, grass; returns `edge(x)`), `SK.stars` |
| `sketch/collage.js` | the collage pieces, a module a film opts into (`"modules": ["collage"]`, loaded after the props): cut-out pictures, torn sheets, tape labels, headlines, stamps, bursts, halftone dots, ransom letters, marker lines, masking tape, a newspaper backdrop, groups, and the in/out motion they share; `SK.setStyle('collage')` (see "Collage films") |
| `sketch/captions.js` | the narration's words in the picture, a module a film opts into (`"modules": ["captions"]`): it wraps `SK.film`, cuts each line of the voice timeline into cards at its punctuation (4 words on a tall frame, 5 on a square, 8 on a wide one), and draws the card being said over everything -- white on a dark card, the word being spoken in yellow -- low in the frame but above what a phone's buttons cover on a 9:16 film. `SK.captionBox()` is the band it stays in, `SK.captionCards()` the cards and their times, `SK.CAPTIONS = {on: false}` turns it off. For a film that goes where a soft subtitle track is not shown (a YouTube Short) |
| `sketch/space.js` | a little 3D, a module a film opts into (`"modules": ["space"]`): a perspective camera (`SK.view3`), faces drawn with the ordinary 2D engine and laid onto 3D quads (`SK.face3`), boxes (`SK.box3`), lit flat polygons (`SK.poly3`) and blurred or smeared layers (`SK.fx`) (see "Motion-design films") |
| `sketch/lines3.js` | 3D drawn as line art with the hidden lines taken out, on `space.js`'s camera (`"modules": ["space", "lines3"]`): globes and routes (`L.sphere`, `L.arc`), boxes, cylinders, meshes and free 3D paths, laid down with the look's own stroke; every drawn and collage studio film has it (the `lines3` capability) (see "Line-drawn 3D") |
| `sketch/props.js` | the cast: ticket character, seated person with poses, a standing/walking/sitting kid (`P.kid`, also the grown-up at s ~1.4), paper plane, laptop, table, lightbulb, rocket, padlock, coin, stamp, browser window, thought bubble, confetti, architectural houses, phone, window (cracks), street siren, delta-wing drone, missile, stopwatch, debris; scenery: tree (round, pine, bare), bush, cloud, sun, moon (full, crescent), mountain, building |
| `config/sketch/grounds/` | every ground and three places built from the backdrops, one a second: render its stills after changing any of them |
| `sketch/player.html` | the page: player UI, and the export modes the renderer drives |
| `projects/<id>/film.js` | the film: `SK.film({duration, camera, draw(t, vis)})` |
| `projects/<id>/score.json` | the music, as data (notation below) |
| `projects/<id>/sfx.json` | timed sound cues |

**A closing after the film** is the manifest's `tail`: `{"secs": 3, "scripts": [...], "images":
{...}, "audio": "closing.wav"}`. The scripts run after film.js and lengthen `SK._film` (Sketch
Studio's `studio/outro.js` holds the last frame and draws over it); sketch-render renders `secs`
more, and sketch-audio ends the film's sound at the film's end as always, then plays `audio`
after it, as loud as the narration. `poster_t` stays in the film.

**Rendering a film a second time, beside itself.** A manifest's `"work": "<folder>"` (relative
to the manifest) is where the tools WRITE: `audio/`, `outputs/` and `temp/` go under it, while
everything the manifest names is still read from the manifest's own folder. Sketch Studio uses it
to take a film's closing off after the fact (`studio/unbrand.py`): a copy of the manifest with no
`tail` and `"work": "temp/unbrand"` renders next to the finished film, which stays whole until the
new one is. Its sound is not mixed again: `sketch-audio.py --from-mix audio/mix_pre.wav` cuts the
film's own un-mastered mix to the manifest's length and masters that, so nothing is synthesised,
no voice is asked for, and the film sounds as it did -- the closing was appended after the film's
own fade, so cutting at the film's end removes exactly it.

**A cast of recurring characters** is the manifest's `cast`: a folder (`"cast": "cast"`) whose
`<name>.js` files each run in their own scope after props.js and before film.js, and register one
member as `SK.cast.<name> = {about, draw(x, y, o)}`. An error in one names its file. Sketch
Studio keeps each signed-in person's cast between their films (`studio/library.py`).

**Engine modules** are the manifest's `modules`: engine extensions only some films need
(`["kit", "collage"]`), each `sketch/<name>.js` -- or the same file in the film's own `engine` folder,
which wins -- inlined after props.js and before the cast. A film that does not ask does not
carry it, and an error in one names the file it ran from (`sketch/collage.js`, or
`engine/collage.js` for a film's own copy). A name with no file stops the bundle.

**A film in scenes** is the manifest's `scenes`: a folder (`"scenes": "scenes"`) whose
`NN-slug.js` files each run in their own scope after film.js, in name order, and register one
scene: `SK.scene({id, lines: [a, b], draw(t, local, vis), camera?, out?, lead = .3})`. film.js then
holds only what every scene shares -- the look, helpers in `SK.look`, the camera -- and calls
`SK.film({duration, camera})` without a `draw`: the film draws the scene covering t. A scene
starts `lead` s before line a is spoken (the scene of line 0 at 0 s) and ends where line b+1
would start, so a stretch whose scene is not written yet draws nothing instead of failing the
render or letting the scene before it run on; `local` is seconds since the scene began (its camera
runs on it), `t` the film clock for `SK.w` cues, and `out` cross-fades into the scene that follows.
A scene that throws at load names its file in the error; one that does not parse is named by a
syntax check (a script that fails to parse never reads its own name -- cast members alike). A film
without `scenes` renders exactly as before. Sketch Studio makes films this way past
`STUDIO_SCENES_OVER_S` (`studio/scenes.py`; why: docs/known-issues.md KI-034).

**Every frame is a pure function of time.** Nothing in a film may keep state between frames
(no physics integration, no `Math.random`); randomness is `SK.rnd(seed)`, motion is `t`. That
single rule is what lets the browser play the film against its audio *and* the renderer export
frame 2,317 on its own.

**Cue visuals to words, not to seconds.** The bundler injects the voice timeline, and
`SK.w(line, "word")` returns when a word starts. A film written that way survives a
re-recorded line: the visuals move with the voice. Hand-copied timestamps silently drift the
first time a take changes.

**Three looks, one engine** (the third, `collage`, has its own section below). `crayon` re-jitters every line 8 times a second (the traced-cel
boil), adds a faint second pencil pass, and prints fills a few pixels off their outlines;
`clean` turns all of that off for crisp editorial line art with flat fills, soft card shadows
(`SK.card`), a drafting grid and letters that rise instead of pop. Both have shipped: a
whimsical 40 s crayon film, and a 60 s clean real-estate film for a brand.

### The voice: `sketch-vo.py`

**One voice, said right (2026-10-01, the Leo series).** Three things now keep a narration in its
own voice:

- *A refused line is read again in the same voice without the direction* (`gemini_plain`), twice,
  before the backup voice reads it. Gemini's prompt filter refused "Like a team!" and "I'm a big
  boy!" with the film's style and read them every time without it; 14 lines of 6 episodes had gone
  to the backup voice, another person mid-film.
- *A broken take's last retry goes without the direction* (`stretched`): a voice that reads its
  direction aloud does it on every try with it.
- *`say` in vo.json* (`{"varenyky": "va-REN-ih-kee"}`) is what the voice is given; the captions,
  the scoring and the word times keep the script's spelling (`said`). Spell a word the way an
  English reader would say it: "varenyky" as written made Gemini change voice on that one word.

A direction that gives a character a voice of its own ("Leo's lines: higher, brighter") makes one
narrator sound like two; a series that wants one voice says so in its brief.

**Re-voicing a finished film.** `python scripts/vo-retime.py --manifest <sketch.json> --before <old
timeline.json> --write` moves every sfx.json cue with the words around it after the narration was
recorded again (the picture follows the words by itself; sound cues are in seconds). Re-voicing the
eight Leo episodes moved words by up to 5 s. On the studio the re-voiced film goes back as its next
version: `ops.sh take <id> <dir>`, re-voice and re-time there, `ops.sh put <id> <dir> --summary
"..."` (the studio-vm skill, "Reworking a finished film by hand"). A film's folder on the VM is
never written into (KI-061).


Per line: N takes (cached by a fingerprint of text + voice + model + settings, so an edit
re-renders only that line), each cut at the silence before a throwaway tail word, scored by
Whisper against the script, the best one picked (accuracy, then a clean cut, then the take
nearest the median length) unless the line names `"pick"`. Lines are placed at their `start`
or after the previous line plus `gap`, plus the line's own `"pause"` when it has one (seconds of
quiet before it: the beat a gag or a view needs without words; it costs no recording, and on the
studio the film grows to fit, `studio/README.md` "The length is a target"); word times come from
the ElevenLabs character
alignment, minus `[audio tags]` and the tail. Writes `audio/vo/timeline.json` and
`outputs/<slug>.srt/.vtt`.

A screenshot film's pauses are where the picture acts -- the click on send, a screen coming in --
so they differ line by line. Five projects (agent-batch-filling, flat-to-fillable, team-roles,
agent-weekly-forms, agent-merge-pdf) each kept a `layout.py` that rewrote every `start` from a hand
table of pauses. Leave `start` off and give the line its `"pause"` instead: a re-recorded line
then moves everything after it, with no second pass.

`"hotwords"` go to Whisper as its initial prompt, so a brand name is heard as one word
instead of costing its take a lower rank.

`--jobs N` (or `vo.jobs`) records N takes at once; the default is 1, one after another, and the
studio passes 8 (`studio/tools.py` `VOICE_JOBS`). The services answer a line in seconds, so a
long film waited minutes on them: measured on the 8-minute studio film (70 lines of Gemini 3.1
Flash TTS, 2026-09-28), synth took **341 s one at a time and 52 s eight at a time** (6.6x), with
the same word accuracy (mean 0.932, the same 21 lines under 0.9) and the same cost ($0.25). A
429 or 5xx from Gemini (Vertex or the Gemini API) or ElevenLabs is asked again with jittered,
doubling waits (`BUSY`, `busy_wait`) -- N at once meets the rate limit that one at a time never
did. The takes are cached exactly as before, the `.json` written last, so an interrupted run
keeps what it finished. Word timing (`score`, Whisper) is unchanged and was the other 239 s.

Measured, 9 lines x 3 takes of `eleven_v3` (839 characters, ~2,500 credits): synth 91 s,
trim 2.5 s, Whisper scoring (small.en, CPU) 81-99 s.

**The scorer.** A take's score is remembered beside it (`<take>.score.json`, keyed on the
audio, the line, the hotwords, the language and the scorer), so a re-recording scores only
what changed. `SKETCH_SCORER` (the machine) or `vo.whisper` (the film) picks who listens:
a local faster-whisper model, or `openrouter:<model>` -- a transcription model OpenRouter
serves, scored `--jobs` at a time, needing `OPENROUTER_API_KEY`, and falling back to local
Whisper for a take the service fails. The fallback is one model in the process and one take
through it at a time, however many threads fall back at once, and a service that refuses the
key itself (HTTP 401, 402, 403: out of credit, over the key's own limit) is asked once in a
run, not once a take (KI-066: five threads each built a `large-v3`, 12.5 GB, and the studio's
VM froze). The studio uses `openrouter:openai/whisper-large-v3`
(Groq). OpenRouter drops a transcription prompt, so the hotwords reach only Azure's
`microsoft/mai-transcribe-2`, as a phrase list. Compare scorers on a finished film with
`scripts/vo-scorer-bench.py --reference large-v3`: agreeing with the film's own scorer proves
nothing, so hold them to a stronger one. `--plan` prices them, and a model that gives no word
times is reported as unmeasurable, not quietly scored locally. The numbers, and why the first
pick (MAI) was wrong, are in `docs/studio-speed.md`.

**A film in another language** sets `vo.language` (ISO 639-1) and a `tail` in that language
(`"Добре."` for Ukrainian -- an English tail flips the voice's accent on the line's last
words). Scoring then runs a multilingual Whisper (`vo.whisper`, default `large-v3` on the
GPU, CPU if CUDA will not load), the words are compared letter-class-agnostic, `SK.w()`
matches Cyrillic cue words, and the MP4's subtitle track is tagged with the language.
Fonts must carry the script: the committed woff2 files are Latin subsets, so a Ukrainian film
uses the complete `.ttf` fonts in `fonts/` (`Caveat-Cyrillic-VF.ttf`, `BalsamiqSans-*.ttf`).
Voice choice is measured, not guessed: synthesize one line with each candidate and let
Whisper large-v3 detect the language unprompted -- its confidence is an accent score. For
Ukrainian on `eleven_v3`, `lily` came first (p = 0.997, 100% of words; 8 voices tried).
Measured on the first Ukrainian film (10 lines x 3 takes, 738 characters): synth 142 s,
scoring on large-v3/GPU 48 s. Lily speaks Ukrainian at ~1.8 words a second, not the 2.6 the
`--plan` estimate assumes: budget ~100 words for a minute.

**A line Gemini will not read.** Gemini TTS's content filter refuses some lines outright
(`PROHIBITED_CONTENT`: a line naming the investor Carl Icahn in the Dell film, wine words
in `ssemfm`), and asking again does not help. The same words may pass on another run, or
with a different voice direction -- the filter is not repeatable. `gemini_take` now raises
`Refused` for a content block (a glitch with no audio still gets its three tries), and with
`vo.backup` set -- the studio pins `{"tts": "elevenlabs", "model": "eleven_v3",
"voices": {"low": "brian", "high": "sarah"}}` -- that one line is read by ElevenLabs
and the rest stays Gemini's:
- **low or high** is measured, not looked up: the median pitch of the film's Gemini takes
  already recorded (`pitch_hz`, below 165 Hz is low). Only when nothing is recorded yet does
  the Gemini voice's label decide (`GEMINI_FEMALE`). Labels and voices disagree: a voice
  direction moved Puck, Fenrir and Sadachbia above 220 Hz and Gacrux to 130 in real films.
- **levelled** to the Gemini lines' median speech level (-18.4 dBFS over 40 lines; v3 came
  out at -18.1, Turbo at -22.4), trimmed and timed by Whisper exactly as a Gemini take.
- **recorded** in the timeline as `backup_voice`, and costed at the ElevenLabs API price
  (`EL_USD_PER_CHAR`: v3 $0.10 per 1,000 characters) into the same `tts_cost_usd`.
- the studio's `voice` tool tells Claude which line the backup read, so it can keep it or
  reword it.

Why ElevenLabs, measured 2026-09-27 (`scratchpad voice_bakeoff.py`; the refused line, a
normal one, a wine line and a Ukrainian one): every candidate read the refused and the wine
lines; Whisper accuracy was equal; speaker similarity to the film's Gemini narrator (NeMo
TitaNet, 0.60 for Gemini against itself) was 0.17-0.33 for ElevenLabs `brian` and
0.03-0.10 for OpenRouter's Microsoft MAI Voice 2 (one English voice, female; its Ukrainian
slipped into Russian forms). Gemini through OpenRouter is the same model and the same
filter, so it is no backup. Voice cloning on OpenRouter (Mistral Voxtral, Fish Audio) was
not reachable with the key's allowed providers; MAI 2 Flash has no cloning endpoint there.

### A narration written word for word: `narration-check.py`

A research film's script is written and checked against its sources before the film is made:
every number in it was read on its source's page, and the film must say those lines, all of them,
in order. Its form (`scripts/_narration.py`): an id at the start of a line -- `L01`, `- L01.`,
`**L01**:` -- then the spoken words in double quotes, on that line or indented under it, up to the
next id, heading or unindented paragraph; stage directions in `*italics*` are left out, quotes
inside them included. Three such lines make a document a word-for-word script.

```powershell
python scripts/narration-check.py --script projects/<id>/facts/<film>-script.md --list
python scripts/narration-check.py --script <doc.md> --vtt https://media.kitcut.ai/films/<id>/film.vtt
python scripts/narration-check.py --script <doc.md> --vo <film>/vo.json     # or --timeline
```

It compares words, not punctuation: case, commas, dashes ("sixty-one" = "sixty one") and `[voice
tags]` are the voice's. A script line said as several narration lines in a row passes (one over
the voice's 300 characters has to be); one narration line holding two script lines does not, since
the pause between them is lost. Measured on the Anthropic IPO film (2026-10-22): the full film's
captions are its 72 lines word for word; its pilot's captions show L07 missing, the line the pilot
dropped because the studio's prompt then said a script's words "may be cut to fit".

**In the studio** a word-for-word document is found among a film's attachments
(`validate.narration_script`), and `attached_note` tells Claude it is the narration, every line,
the film as long as they take. `validate.problems(film, "vo.json")` holds vo.json to it on every
save, so the tools wait while a line is missing, reworded, added or joined -- but only over the
stretch vo.json covers (`_narration.check`): a pilot of L01 to L08 passes, and what is left out at
either end is said after the recording (`validate.verbatim_note`). A narration under 30% of whose
words follow the script is another text (a translation) and is not held to it. The script's
length sets the line cap (twice its lines). `studio/test_verbatim.py` covers it.

### A research film's documents and sources, checked: `research-check.py`

When an agent writes a research film's three documents unattended (`docs/autonomous-research-
films.md`), nobody re-reads its pages; on film 31 that re-read found six wrong numbers. These checks
use no AI; they find what does not add up, and the agent fixes it (`scripts/_research.py`):

```powershell
python scripts/research-check.py --fact doc1.md --chart doc2.md --script doc3.md
python scripts/research-check.py --fact doc1.md --sources [--skip 20]
```

- **Every number the narration says is a number of the fact sheet.** Numbers are read as they are
  said ("sixteen point three billion", "a hundred and eleven billion", "sixty-one and a half",
  "2,061") and as they are written ("$16.3B", "~30x", "1.5 trillion"); years and the small counts of
  speech are skipped; a hedged rounding ("about eight hundred thousand" for 810,000, within 3%) is
  fine. It is coarse on purpose: it catches a number from nowhere, not one near another fact (film
  31's "almost sixty times" passed beside a 61.5).
- Every fact-sheet table row has a label, a source and, unless an ESTIMATE, a url and a quote; a
  table without url and quote columns is named once. "The film must not say" bullets that begin with
  a quoted phrase are searched for in the narration, however its numbers are said. Every chart value
  is on the fact sheet (a "$ billion" column scales its cells; the first column names the row).
- `--sources` reads each row with a url and a quote on its page, 20 a run: a plain fetch (the SEC
  gets `_web.DECLARED_UA`), then the page tool's browser for a page that refuses it. found / close /
  number (the quote is not there, its number is) / missing / unreadable. On four real rows: the 10-Q
  quote found, an invented quote missing, a paraphrase "number", in 16 s.
- On film 31's own documents (written before url and quote columns existed): one spoken number not
  on the sheet (L63's "a hundred and forty billion", the sheet has the 129-141 band unscaled), ten
  chart values the sheet lacks (the ranking's market values, two of our own estimates), and ten
  tables without url and quote columns.

The studio serves both to the MCP: `POST /api/research/check` `{fact, chart, script}` and `POST
/api/research/sources` `{fact, skip}` or `{sources: [{url, quote, number}], skip}` (the token, two at
a time, 110 s), which `check_research` and `check_sources` on kitcut.ai/mcp call.
`studio/test_research.py` covers it with no network.

### The soundtrack: `sketch-audio.py`

Stages: fetch any missing instrument notes (FluidR3 GM, MIT, into
`models/soundfonts/FluidR3_GM/`, shared by every project), render the score, render the cues,
place the voice, duck the music under it (fast attack, slow release), hold it at least
`mix.voice_margin_db` (8) under the voice wherever the voice speaks, mix, and master with a
two-pass `loudnorm` to -14 LUFS / -1.5 dBTP. `--levels` prints music / ducked / heard / sfx /
voice RMS per 2 s, which is how the balance is judged without listening; `--stems` writes them
out. Every run also writes `audio/balance.json` (the same table, and what the voice gate did),
which is what Sketch Studio's `sound` tool shows Claude.

**A film with no music: `"audio": {"music": false}`.** Said once in the manifest and obeyed
whatever the score holds: no score event is played and no pitched cue either
(`_sketchaudio.TONAL_FX`: a sampled note, a chime), since a pitched note is music by another
name. The voice and the unpitched sounds are mixed and mastered as ever, and `--plan` prints what
was left out. It runs after a series' kept sounds are spelled out, so a kept bell goes too. A
score file is still required; an empty `"events": []` is a valid one. Why it exists, and the
rest of what a YouTube Short needs: `docs/shorts-guidebook.md`.

**A video laid out for a reviewer: `review-pack.py`, and the `video-review` skill.** The studio's
reader (`studio/review.py`) finds what is broken and is told never to judge taste. Whether a film
is good is a second review, done by a fresh agent following `.claude/skills/video-review/`, and
`review-pack.py` is what that agent reads. `story.jpg` comes first: the opening as one picture, a
frame every two seconds with everything said in those two seconds under it (`--lines
<film>/audio/vo/timeline.json`), so that the reviewer judges the whole before any part, and can
lay it beside the same sheet of a film the owner has named as a model. The rest is for looking
into a doubt: the first 30 s four frames a second, the whole video a frame a second, each hard cut
of the opening as six frames, the file's first frame, and `pack.md` with the cuts and the shots
between them, the slow and still stretches (short-stillness's bars, on the whole frame), loudness
second by second and the narration's pauses. `--list` prints the counts and writes no pictures.
The skill's review is a verdict on the whole (show it, not yet, wrong idea), at most three changes
each big enough for a viewer to notice, and plain mistakes; no scores and no list of small fixes.
It was written twice. On 2026-10-12 a reviewer reading one frame a second passed an opening its
owner rejected on sight. On 2026-10-13 six reviewers armed with four frames a second and a bar of
numbers each returned two small timed fixes and none asked whether the opening was the right one;
the owner asked for a reviewer with common sense that sees the entire picture, and said that a
film they had approved was never an ideal to measure against. Three things about the numbers: two cuts under 0.4 s apart are one (type
slamming in after a cut reads as a second cut); a dissolve is not a cut; and stillness is not a
verdict on a wide film (the most watched tactics explainer measured is still for 83% of its
opening, because it draws on a plain page). `benchmarks.md` in the skill holds six reference
openings measured with it.

**Does a Short's picture stand still: `short-stillness.py`.** A wide film may hold a diagram
while the narrator explains it; a Short may not (the guidebook's rule 33). The script reads a
finished file at five frames a second, looks only at the picture's band (`--box top,bottom` as
shares of the height; the default, 0.08 to 0.66, is everything above the caption band, because the
caption cards change with every word and would hide a frozen picture behind them), and counts the
share of that band's pixels that moved by six grey levels or more since the frame before. Two
bars: **still**, under 0.4% changed, and **slow**, under 3%. The second exists because a slowly
drifting background passes the first on its own, with nothing a viewer would call movement on
screen (the case `check-sketch.py` builds in memory). `--check` exits 1 over 5% still or a slow stretch
longer than 3 s. Measured on the five padel Shorts it was written for (`--box 0.19,0.68`, a title
block above the picture left out): 49 to 65% still and 72 to 80% slow as first cut from the wide
film, 0% and 1 to 7% once rebuilt. It is read at 135 x 240 so that grain and compression are
not counted as movement. `check-sketch.py` holds the arithmetic on pictures made in memory.

**The voice gate** is the backstop the ducker is not: the ducker follows the voice but trusts
the score's own level, so a score written too loud buries the narration however well it
ducks. The gate measures, in 1 s windows, the music over the whole window against the voice
only while it sounds (a window counts when the voice sounds for 40% of it), and pulls the
music down to the margin where it is closer -- at once, releasing over 0.6 s, and free again
after the last word. Measured on the 13 finished studio films: at 8 dB it touches one of them
by 1.4 dB for 1.2 s (6 dB: none; 9 dB: two by ~2 dB); on the one bad film it cuts up to 18 dB
from 16 s to the end. The first version measured the voice over whole windows, where the pauses
between lines diluted it by 8-11 dB, and it cut 2-4 s off the music of films that were fine.
A score with any volume outside 0..1.5 is refused before anything renders (`check_score`).

**A recorded song in the music** (2026-12-01). A film's owner can supply a recording (a choir,
a band's track) and the score plays it: put the file in the film's folder (`audio/music/`) and
name it in score.json's `"tracks"`, a list of `{"file", "at", "from", "sec", "gain",
"fade_in", "fade_out", "db"}`: `at` is film seconds, `from` seconds into the file, `sec`
how long it plays. Each excerpt is levelled on its own loudest second (`db`, -20 by default,
where a sampled score's loud passages sit), faded at both ends so a cut out of the middle of a
song does not click, and added to the music before the ducker and the voice gate, so it is
held under the narration like the score. Leave the score's own events out of the stretch a
recording covers. `check_tracks` refuses a missing file, a path outside the folder and a
volume outside 0..1.5; `audio.music: false` drops tracks with the rest of the music. First
film: the school's Mykolai trailer, which opens and closes on a choir's «Щедрик», put in by
hand (`ops.sh take`, `put`).

On kitcut.ai a person sends the recording themselves (2026-12-02): an upload made as music
(`POST /api/uploads?as=music`: up to 25 MB and 10 minutes, kept as it is, never written out as
a voice note is) is one of a film's attachments (`inputs/music1.<ext>`, one a film) or comes
with a note on a finished film (`"music"` on the note, laid as `inputs/edit_<id>.<ext>`). Either
way Claude is told where it is, how long it runs and how `"tracks"` plays it
(`film.song_words`), and that it cannot hear it: it uses the moments the person names and
claims nothing about verses or beats. Sending a recording is its owner saying it may be used.

Measured on the 60 s film: samples 45 s the first time (69 notes), 0.5 s after; music 16.7 s;
sfx 4.1 s; voice 3.5 s; mix 1.5 s; master 8.1 s.

**Score notation** (`_sketchaudio.py` carries the full reference):

```json
{"bpm": 96, "drum_gain": 0.45, "events": [
  {"inst": "acoustic_grand_piano", "vel": 0.3, "notes": "0 D4+F#4+A4 .5; .5 D4+F#4+A4 .5"},
  {"type": "strum", "at": 22, "chord": "F3+A3+C4+F4+A4", "vel": 0.55, "pattern": "bar"},
  {"type": "gliss", "from": 31.2, "to": 32, "lo": "D4", "hi": "D6", "v0": 0.12, "v1": 0.3, "root": "D"},
  {"type": "roll", "inst": "timpani", "note": "C2", "from": 44, "to": 47.4, "v0": 0.12, "v1": 0.67},
  {"type": "drums", "from": 32, "bars": 5, "kit": {"kick": "x.....x...x.....", "clap": "....x.......x..."}}
]}
```

Times are in beats; every volume (`vel`, a note's own velocity, `v0`/`v1`, `drum_gain`, and
`"swell": [g0, g1]`, each note's own volume ramp such as `[0.3, 1]`) is a gain from 0 to 1.5,
never a time. **Choose the tempo so bar lines land on the story**: at 96 bpm a bar is
2.5 s, which put the drop exactly on "Now, drop the files" (20.0 s) and the stabs on
"Confirm" (40.0 s). A long score is easier to generate from chord charts with a small script
beside it than to type by hand.

**Cue notation** (`sfx.json`): `{"t", "fx", "db", "pan", "send", "args"}`, plus
`"times": [...]` for a repeat. `fx` is any generator in `_sketchaudio.FX` (whoosh, pop, boing,
thunk, clink, crash, rumble, boom, zip, blip, click, scribble, crinkle, keys, shimmer,
swoosh_soft, tick, chime, siren -- a softened civil-defence wail), `"sample"` (an instrument note or a run of notes), or `"air"`:
airflow that follows a moving object's speed and screen position, from the film's
`automation` tracks (`sketch-render.py --automation` writes them). `args` are the generator's
own keyword arguments; the studio's validator refuses one it does not take (`pop` has no
`seed`, `thunk` no `f0`), since the render would stop on it. `seed`, where a generator has one,
is set per hit already.

**Sound follows the action** (the studio prompt's "# Sound", after video-shotcraft's
aesthetic rules S2 and S4, github.com/Vincentwei1021/video-shotcraft, Apache-2.0). Each action
in the picture gets its own sound on its moment: a hit at its own short length, a lasting sound
(typing) as long as the action. A run of one sound is one cue per hit, alternating two versions,
stepping a little quieter and closing up as the picture speeds up; too fast to count, it becomes
one `swoosh_soft`.

**Kept sounds** (`sounds.json`, beside the score). A series sounds like itself when its bell, its
"sad trombone" and its theme are the same in every episode, so they are kept by name, the way the
cast is: `{"sounds": {name: {"about", "cue"}}, "themes": {name: {"about", "events"}}}`, a cue
being one sfx.json cue without `t`, a theme a list of `"notes"` events with beats from 0.
`{"t": 3.2, "sound": "bell"}` in sfx.json plays one (its other keys override the kept cue's;
`args` merge); `{"type": "theme", "theme": "main", "at": 16}` in score.json plays a theme (`at` a
beat or a list, optional `transpose`, `"only": [instruments]` for part of it).
`_sketchaudio.expand_sounds` turns both into plain cues and events before anything renders, and
refuses a name the kit lacks, naming the ones it has. In the studio only a project's episode may
write `sounds.json`; the library seeds it from the series and keeps what the episode added or
changed (`studio/README.md`, "A series"). `check-sketch.py` and `studio/test_sounds.py` cover it.

**A project's brand** (`SK.BRAND`). An episode of a project with a brand (`studio/brandkit.py`,
`studio/README.md` "A project's brand") has `brand/brand.js` first in its manifest's
`head.scripts`: `SK.BRAND = {name, colors: {primary, accent, background, text, ...}, palette,
fonts: {headline, headlineWeight, body, bodyWeight}, logos: {primary: 'brand_logo', on_dark,
on_light, mark, ...}, logoInk, tagline}`, `SK.KIT.font` set to the body face, and
`SK.BRAND.logoFor(bg)` -> `{logo, plate?}`: the on-dark or on-light version when there is one,
else the primary, on a plate when its own colour has under 3:1 contrast with `bg`. Its faces are
in the manifest's `fonts` (`brand/fonts/...`) and its logos in `images`. `_thumb.clean_manifest`
and the cast sheet keep a film's own head scripts ahead of theirs, so a film reading `SK.BRAND`
draws in its thumbnails too.

**A project's style** (`SK.STYLE`). An episode of a project with a style (`studio/stylekit.py`,
`studio/README.md` "A project's style") has `style/style.js` first in its manifest's
`head.scripts`, ahead of a brand's `brand/brand.js`: `SK.STYLE = {line, layout, palette, colors:
{ground, ink, accent, other}, fonts: {title, body, accent, titleWeight, ...}}` and `SK.KIT.font` set
to its body face (a brand's `brand.js`, loaded after it, wins). Its faces are in the manifest's
`fonts` (`style/fonts/...`). Its pictures are `style/style.jpg` (the main one), `style2.jpg`...,
which `paint.json`'s `style_ref` names, as a list when there are several, when the project paints
from them (below).

### The paintings: `sketch-paint.py`, and choosing a painter with `paint-compare.py`

A painted film animates pictures made by an image model. The manifest's `paint` block (inline,
or `"paint": "paint.json"`) lists them as `{"name", "prompt", "ref"?}`, with one `style` line
in front of every prompt and a no-lettering, no-border suffix behind it. Each becomes
`images/<name>.jpg` and joins the manifest's `images`, so `film.js` draws it with
`SK.image(name, x, y, w)`. A `style_ref` (a project's style picture beside the manifest, or a list
of up to 4) goes in with every painting and cut-out, first, told to set the style alone (never the
layout, objects, people, words or how full the picture is), and an image's `ref` follows; the
studio sets it, with the painter, the style line and the quality, from the film's `paint_route`
(`film.paint_pins`). A model with room for fewer references gets the style pictures first. Paintings are cached by a fingerprint of backend, model, style,
prompt and reference; `max_images` caps a film's total (Sketch Studio sets 8).

Pictures a person gave the film (`inputs/upload1.png`, `inputs/pic_logo.png`, …) join `images`
the same way, by file name, whatever the manifest lists: a film whose manifest named only
`upload1` drew its Codex, Scratch and Roblox logos as blank white cards (2026-10-01). A name
the manifest maps itself keeps its own path.

Backends:
- **`openrouter`**: any model OpenRouter's Image API serves (`"model": "<vendor>/<model>"`).
  Each model is sent only what its entry in the public catalogue
  (`/api/v1/images/models/<id>/endpoints`) lists. That means 16:9 or the landscape ratio
  nearest it, 2K or the nearest size below, and JPEG where offered. `quality` is sent only to
  models that have the setting (OpenAI's). The price comes back with each picture.
- **`muse`**: the same backend pinned to `meta/muse-image`, the studio's painter. It is served
  but missing from the catalogue, so it gets the settings it always got (2K, the film's ratio,
  PNG) and up to 8 reference pictures, which the catalogue does not list either
  (`UNLISTED_REFS`; 2026-10-30: a line-up of one style picture and 7 characters came back with
  all 7 right, and at 10 pictures one was painted twice and one left out). It costs about $0.01 a picture and takes 15-30 s.
- **`gemini`**: Vertex AI.

`ref` names a painting already made. It goes in as a reference picture (`input_references`,
a data URL) wherever the model takes one, and is how a character stays the same from scene to
scene. Muse takes them too (`UNLISTED_REFS`) and is not billed for them: $0.01 a painting
either way. A film painted before Muse took them keeps its fingerprints, so nothing repaints by
itself.

`ref` may also name one of the film's project pictures, `pic_<name>`
(`inputs/pic_<name>.png|jpg|webp`, seeded by `studio/library.py`). The picture is sent as it
is and never painted.
- The usual chain: a cast sheet painted from `pic_<name>`, then each scene painted from the
  cast sheet. The characters stay the same through the film, and they are the project's own
  people.
- An image made from a picture is painted in the first batch, with the images that have no
  `ref`. The scenes made from it follow in the second batch.
- Its fingerprint carries the picture's content, and it is worked out before the others' wherever
  it stands in the list. A new picture repaints it and every scene made from it.
- The name must be `pic_` and a library name, and the file must resolve inside the film's
  `inputs/`. Another name, a path or a link out is refused, by `sketch-paint.py` and by
  `studio/validate.py`.
- A picture the person attached, `upload<n>`, may be a `ref` too, but only when they marked it
  "How we draw this" (`style` in `inputs/roles.json`). A picture marked `scene` never is.

- A film without a picture `ref` is planned, ordered and cached exactly as before. One old quirk
  stays because of that: a scene listed before the painting it names is keyed without that
  painting's fingerprint.
- `gpt-image-2.5-flare` takes up to 16 reference pictures (OpenRouter's catalogue, 2026-10-26),
  so the studio's `gpt` paint route uses it.

A project's painted characters (`studio/library.py`, "Painted characters" in `studio/README.md`)
are pictures of the same kind: `cast_<name>`, from `inputs/cast_<name>.*`.

`ref` may be a list of up to 4 (`MAX_REFS`): several characters in one painting, each its own
picture, sent in order.
- Its lead says so: `KEEP_REFS`, or `STYLE_AND_REFS` after a style picture.
- Its fingerprint keys each reference as a single one would be.
- An image made from pictures alone goes in the first batch. One that names a painting waits for
  the second.
- A one-name `ref` is sent, worded and keyed exactly as before.

**Choosing a painter.** `paint-compare.py` paints one paint block with several models side by
side.
- An image may carry its own `style`, so one test set can hold scenes from several films.
- A `ref` is painted from the same model's own painting of the scene it names.
- It writes into `temp/paint-compare/`: a contact sheet per model, a sheet per prompt with every
  model's picture labelled (price, seconds, size), and `results.csv`/`results.json`.
- `--plan` prices the run from the catalogue, and `--cap` stops it at a spend.
- A rerun reuses every picture already painted.
- The test set used on 2026-09-26 is `projects/paint-bakeoff/`: six scenes from studio films,
  plus one character painted and then re-used as the reference for two more scenes. That run
  painted 72 pictures on 8 models for $1.78, with no lettering or borders from any model.
- **Muse is the best picture per dollar we can reach.** It gives $0.01 at 1920x1280 with the
  most detail. The alternatives:
  - GPT Image 2.5 Flare is $0.009, or $0.02 with a reference. It takes 14 s and composes well,
    but its textures look blocky at full size.
  - MAI Image 2.6 Flash is $0.02 and takes 14 s. It holds a character best and looks clean, but
    comes out at only 1365x768.
  - GPT Image 2 and MAI 2.6 look good, but cost 3-4 times as much.
  - GPT Image 1 Mini is flat and sepia.
  - The weighted scores are in the journal.

**OpenRouter's allowed-providers setting overrides the model name.** A model whose only
providers are outside the account's allow-list fails with `404 No allowed providers are
available for the selected model`. On 2026-09-26 the kitcut key permitted only
meta, azure, openai and typesafe. So Seedream, Qwen, FLUX.2, Recraft, Riverflow and Gemini all
refused, even though they are in the catalogue at a price. `--plan` cannot see that setting;
paint one scene per model before trusting a price.
On 2026-10-25 it served the October bench's eight models (OpenAI, Google, ByteDance, Microsoft,
xAI) but still refused Black Forest Labs, Alibaba, Recraft, Tencent and Krea, so FLUX, Qwen-Image,
Recraft and Krea could not be benched.

**Ranking image models: `image-bench.py`.** This is the same idea as `paint-compare.py`, turned
into a scored test. A bench spec (`config/bench/*.json`) gives models, one aspect, resolution and
quality, and prompts whose facts can be checked. Each check is one of:
- `ocr_contains`: the words are read off the picture by RapidOCR, normalised, and must match
  exactly, letter for letter but not space for space: RapidOCR runs words together on lettering
  that has the space ("EVERYFRIDAY", "10AM"), and in the October run that was 10 of its 11 fails;
- `ocr_none`: there must be no text at all;
- `judge`: one yes/no question for a Claude reader. This is the decomposed-checklist method
  (TIFA/DSG, GenEval 2's Soft-TIFA) that the literature finds agrees best with people. The
  judges' instructions are `config/bench/judge.md`: blind letters, "no" when unsure, a count in
  the note, and hidden is not missing.

The steps, each resumable:
- `--plan`: price from the catalogue.
- `--run --cap`: make the pictures. It records the spend the API reports, the seconds and the
  size.
- `--ocr`.
- `--packets`: for each prompt, the pictures under shuffled letters, with the key kept apart, so
  judges never see model names.
- `--reconcile`: two judges' answers from `verdicts_a/` and `verdicts_b/` are merged; a third
  judge's answer from `verdicts_c/` settles each disagreement. It writes `agreement.json` (raw
  agreement, Cohen's kappa, the dispute counts, and OCR against the judge on the same text facts)
  and `disputes.json` (every disagreement with all three answers and notes, and whether it is
  settled).
- `--score`: `scores.json`, a table per model and ability (seconds as a true median), and
  labelled by-prompt grids for publishing.

The October 2026 run (`projects/image-bench-2026-10/`): 8 models x 12 prompts, 96 pictures,
$4.31 (1K square, quality medium where a model has the setting). Two Claude Opus 5.5 judges
answered every check blind and agreed on 95.7% of 304 answers (kappa 0.72); a third settled the
13 disputes. Final: Seedream 5 Flash and Grok Imagine 2.0 47 of 48; GPT Image 2.5 Sunburst and
Flare, Seedream 5 Pro and Nano Banana Pro 45; MAI-Image 2.6 and Nano Banana 2.1 44. Every model
failed the piano keys. The judges are not yet calibrated against people, so a one- or two-check
gap is noise. The scores feed the blog's test articles (kitcut.ai/blog, 25 October 2026); the
design and the evidence behind it are in `docs/market-image-video-models-2026.md`.

**Ask about what the picture shows, never about what it hides.** p08 asked "does every visible
hand have five fingers"; in a natural photo of hands at a piano no hand shows all five. One judge
answered "cannot tell, so no" for all eight pictures, the other "no defect, so yes", and that one
check made 8 of the run's 13 disputes. The third judge was told what the brackets in the question
already said: a finger hidden by the angle is not a missing finger. Write such checks as a defect
question ("does any hand show an extra, fused or impossibly placed finger?") and keep that rule in
the judge's instructions.

**People, not objects.** The next spec puts people in nearly every prompt: portraits across
ages, hands doing something, two or more people with attributes to bind, a person holding a sign,
the same person across scenes, and the counting prompt done with people ("exactly three people at
a table"). The same applies to anything published from a run (cover, reel poster, first figure)
and to video tests (a person talking, walking, holding identity across a shot). This is the
owner's call (2026-10-25): the October spec had only three people prompts (p06, p08, p09), and
its fruit-plate counting prompt became the reel's poster. People are also where the models
differed: every model passed counting, layout and colour binding, and the spread was in hands
and anatomy.

### The picture: `sketch-render.py`

Bundles engine + props + film + fonts + images + voice timeline + mastered MP3 into
`outputs/<slug>.html` (one file, plays offline) and `outputs/artifact/<slug>.html` (the same
without html/head/body, for claude.ai Artifacts). `--stills` and `--sheet` are the review
loop: 18 stills in 8.6 s. With `--probe STEP` a stills run afterwards plays the whole film
once more every STEP seconds WITHOUT painting it (`sketch/probe.js`, put ahead of the film's
code in that page only): every call made through a cast object (`SK.cast.x.fn(...)`) is a
named scope, the canvas calls inside it are counted instead of drawn, and what each drew --
its box on the frame, the squash of its transform, how much of it the clip it was called in
hides -- is saved as `report.json` beside the stills (the format is at the top of probe.js).
About 10 ms a frame; a film that will not fit 30 s is read at a coarser step, whole.
`studio/motion.py` reads it (`events`): the same character on screen twice for a moment, a
body cut by what it is inside, squashed through flat, a colour laid over the whole frame.
By hand: `python studio/review.py --folder projects/<id> --machine`. The video is rendered by
opening the page in headless Edge/Chrome
(`html-to-image.py`'s browser finder, so no Node and no Playwright): the page draws each frame
and POSTs its raw pixels to a local server here, which pipes them into ffmpeg with
`_encode.video_args`. The mux uses `-t`, never `-shortest` (see the gotchas), asserts the
duration, and adds a soft subtitle track and the poster.

**The first frame is the film's cover.** X, iMessage and a phone's `<video>` before play all
show frame 0 of the file, and a film that opens on bare paper -- most do, the picture is drawn
in -- showed there as an empty rectangle (the Collage launch film on X, 2026-09-30). So frame 0
draws the poster instead (`poster_t`, the payoff), or, when the film ends on paper, the
livelier of a few later moments (0.5/0.65/0.8/0.92 of the film, the tail excluded): the same
rule, and the same 1.4x contrast margin, as the studio's link-preview card (`studio/media.py`),
so the card and the first frame agree. It is one frame -- 17 ms at 60 fps, unseen in play --
and replaces rather than inserts, so duration and sound are untouched; the frame after it is
encoded as a keyframe, because it is a cut. The choice costs one browser and five stills (~7 s)
and is printed with each candidate's contrast. Manifest `cover`: a number is that film time,
`false` keeps the film's own opening; `--from` other than 0 has no cover.

The frames are drawn in chunks (`--chunk`, 8 s of film each), each in a fresh browser: measured
on the 63.5 s air-raid film, a single session fell from 13.8 to 1.5 frames a second and then
stopped answering at frame ~2,700 of 3,810. `--jobs` browsers draw chunks at once (default a
quarter of the logical cores, at most 6), each into its own encoder and segment file under
`temp/`, and the segments are joined by stream copy. One browser is serial -- draw, read the
canvas back, POST 8 MB, wait for the encoder -- so it left most of the machine idle. A film
shorter than jobs x chunk is split evenly across the browsers instead, down to 1 s each.

Every segment's frames are counted (`ffprobe -count_packets`) before it is accepted, and a
chunk that fails or comes back short is redrawn from its start, up to three times -- safe
because every frame is a pure function of t. The count is not paranoia: the first parallel
run produced a segment with no moov atom whose chunk had reported clean, and the join is
where that surfaced. The joined file is counted again against the frame total.

Measured on an i9-11900H (8 cores/16 threads) + RTX 3050 Ti laptop, shared with other sessions:

| render | jobs | wall clock | frames/s |
|---|---|---|---|
| air-raid, 63.5 s at 60 fps | 1 (the old serial path) | 809 s | 4.7 |
| air-raid, 63.5 s at 60 fps | 4 | 269 s | 14.1 |
| 32 s of it, chunk 4 | 2 / 4 / 6 / 8 | 219 / 108 / 102 / 95 s | 8.8 / 17.8 / 18.9 / 20.3 |
| a 5 s studio-length film | 1 / 4 | 28 / 15 s | 10.8 / 20.1 |

Past four browsers the gain flattens, which is why the default is a quarter of the cores.
Speed also moves with the machine: the same 6 s ran at 13.8 fps and, an hour later with other
sessions busy, at 2.3. A parallel render is not bit-identical to a serial one after the first
chunk (SSIM 0.98 between them): each segment is its own encode, so a frame's compression no
longer leans on the chunk before it. The drawn picture is the same -- against a lossless still
of t = 30 s both renders score 0.972. `--draft` renders 30 fps.

#### Encoding in the browser: `--encode browser`

`--encode browser` (or `render.encode: "browser"`) has the page encode its own frames with the
browser's hardware H.264 encoder (WebCodecs `VideoEncoder`, `_encode.webcodecs()`) and POST
only the stream, one second of film per POST; ffmpeg wraps it without re-encoding
(`-c copy`), tagging it BT.709. The script's default is still `pipe`; the studio passes `browser` (`studio/tools.py` `RENDER_ENCODE`, since 2026-09-28, after a blind test on three films in `docs/studio-speed.md`). A
browser that cannot encode says `no-encoder` and the render falls back to `pipe`, loudly, for
every remaining chunk.

Why: profiled per frame on one browser (2026-09-28), a frame costs ~3 ms of draw calls, ~50 ms
of actual drawing (deferred until the pixels are read), ~3 ms to copy them out, and ~28 ms to
POST 8 MB to Python and ffmpeg; ffmpeg alone encodes ~170 frames/s. The POST is why `pipe`
stopped scaling: the 33 s Clamly film took 87 s at 3 browsers and 91 s at 6. In the browser
the frame never leaves the GPU:

| film | pipe (today) | browser, 6 jobs |
|---|---|---|
| Clamly, 33 s at 60 fps | 87 s at 3 jobs (145 s with the machine busy) | 26-28 s |
| the 8-minute studio film, 28,800 frames | 2,218 s at 3 jobs (13 fps) | **536 s (54 fps)** |

Quality, scored against the true frames (PNG stills of the same t -- frames are a pure
function of t -- decoded with each file's own colour matrix):

| render | PSNR | SSIM (worst) | size |
|---|---|---|---|
| Clamly, pipe cq 18 | 38.8 dB | 0.967 (0.963) | 108 MB |
| Clamly, browser QP 18 / 17 / 16 | 39.0 / 39.2 / 39.6 | 0.959 / 0.963 / 0.967 | 110 / 141 / 177 MB |
| Clamly, browser at pipe's bitrate (VBR 26 Mbps) | 39.0 | 0.957 | 111 MB |
| 8-min film, one minute: pipe cq 18 | 37.8 | 0.951 (0.907) | 273 MB |
| same minute, browser QP 18 / 20 / 22 | 38.8 / 37.6 / 35.9 | 0.959 / 0.935 / 0.878 | 485 / 373 / 182 MB |
| 8-min film, whole | pipe 38.1 dB, 0.955 (0.938), 2.2 GB | browser QP 18: 38.6 dB, 0.959 (0.956), 3.8 GB | |

QP = cq (`WEBCODECS_QP_OFFSET` 0) is the one setting at least as good as pipe on both films;
its price is file size on a grainy film (+75% here), because a fixed QP spends bits where
NVENC's VBR and adaptive quantisation would not. Viewers get the 5 Mbps web copy either way;
the master's size costs upload time and storage.

The colour matrix: the browser encodes BT.709 and writes no tags; `pipe`'s rgba -> yuv420p is
BT.601, also untagged. Decoded as BT.709 -- what a browser assumes for untagged HD -- the pipe
render is 5.6 levels too dark in green (PSNR 33.6 dB against 38.8 read as BT.601). The browser
path's wrap writes the BT.709 tags; the pipe path is untouched here and still untagged.

What the machine offers (headless Edge, 2026-09-28): H.264 on the GPU in every bitrate mode
including `quantizer`; HEVC not at all; AV1 in software only.

### From the web: `web-grab.py`

A film about something real shows the real thing: its logo, its product, its type. `web-grab.py`
brings each in beside the film's manifest and registers it there, so film.js only names it:

```powershell
python scripts/web-grab.py --manifest <film>/sketch.json --picture <url> --name logo   # web/logo.png, SK.image('web_logo', ...)
python scripts/web-grab.py --manifest <film>/sketch.json --page https://example.com --name site --size 1920x1080
python scripts/web-grab.py --manifest <film>/sketch.json --font "Inter" --weights 400,700
python scripts/web-grab.py --check <url>                                               # allowed? fetches nothing
```

A picture's format is read from its bytes, not its Content-Type: PNG, JPEG, WebP, GIF (first
frame), ICO (its largest size) and SVG, which the browser draws at `--width` as an `<img>` (so it
loads nothing and runs no script) and which is cropped to its own ink. A picture with
transparency is kept as PNG, a large opaque one becomes a JPEG (the bundle inlines every
picture), and nothing is kept larger than 2560 px. A URL that turns out to be an HTML page is
refused with the hint to take the picture's own URL or photograph the page. `--font` asks Google
Fonts as a client that is not a browser: a browser is sent per-script WOFF2 slices, anything else
one whole TTF per weight (Inter: 325 KB, Latin, Cyrillic and Greek). A family Google does not
have still answers 200, with a stand-in served from `/l/font` -- measured with "Helvetica Neue"
-- so only files under `/s/` count and the rest is refused. The manifest's `fonts` resolve beside
the manifest first (`_sketch.font_file`), then in the repo. Every source is in `web/sources.json`.

**`--page` is a real browser, and it measures the brand.** It drives headless Edge over the
DevTools protocol rather than `--screenshot`, because what a site is made of is only known inside
it: WebFetch reads a page as text (instafill.ai came back with "no font specifications"), and the
first film to research its subject then named Poppins as Instafill's font when the page sets its
headlines in Source Serif 4 and its text in the reader's system font. The page reports, measured
in the page: the fonts of its headings, text, buttons and links (by role, weighted by text length
x size -- a whole-page tally put the headline face at 1 % under the body text), the web fonts it
loaded, its text colours, the colours it paints by area (buttons weighted up), its logo and icon
files (header images, `*logo*` images, icons, og:image), and every logo it draws inline as SVG,
serialised with the page's computed fills baked in and rasterised to `web/<name>_logo1.png` (the
page's CSS does not travel with the markup; Cloudflare's cloud and OpenAI's wordmark exist only
this way). Its words go to `web/<name>.txt`, the facts to `web/<name>.json`. A real browser also
reads pages that refuse WebFetch: openai.com answered it 403 and gave the browser the whole GPT-6
Sol announcement. **Every request the page makes is intercepted** (`Fetch.requestPaused`) and
failed unless `_web.public_url` passes its host, so a page cannot make the browser reach a
private address either; the final URL is checked again before anything is kept.

**A source page, photographed the way a research film shows it** (2026-10-22, from the Anthropic
IPO film, whose nine source pictures took a laptop, a hand-run browser and PIL crops to make):

```powershell
python scripts/web-grab.py --manifest <film>/sketch.json --page <article> --name yahoo --keep header --keep h1
python scripts/web-grab.py --manifest <film>/sketch.json --page <filing> --name tenq --size 1000x1080 --keep "text=fair value of our"
python scripts/web-grab.py --manifest <film>/sketch.json --page https://x.com/<who>/status/<id> --name post
```

- `--keep` crops to the parts named -- CSS selectors, or `text=<words on the page>` for the
  smallest *block* holding them (a paragraph, a cell, a heading: the first version took the word's
  own span and gave a 202x126 sliver of a 10-Q) -- the box round all of them plus 24 px, photographed
  at up to 2x so it is about 1920 wide and stays sharp when a film zooms in, then trimmed of the
  plain ground round it. Whatever is pinned to the window and lies over the kept parts (Gallup's
  header, which shrinks and stays when the page scrolls, sat across its headline) is hidden for the
  photograph unless it is one of them; the page is scrolled back to the top first.
- A cookie or consent dialog is accepted as a reader would (the consent managers' own buttons, then
  a button saying "Accept", "I agree", "Got it" inside something about cookies), and one it cannot
  reach (drawn in a frame of its own) is hidden. Never a login, a paywall or a newsletter.
- A post on X is photographed through `platform.twitter.com/embed/Tweet.html?id=<id>`, which shows
  it whole and signed out, cropped to its `<article>`.
- Requests to the SEC carry `_web.DECLARED_UA` ("KitCut research hello@kitcut.ai"): EDGAR answers a
  browser's own User-Agent with "Undeclared Automated Tool". `_web.ua_for` is the list.
- A filing reads better in a narrower window (`--size 1000x1080`): at 1920 its paragraphs are one
  long line each.
- `web/<name>.json` gains `clip` (what part, at what scale) and `blocks`: every heading and
  paragraph in the photograph with its box in the photograph's px -- the boxes `SK.read` pushes
  the camera onto, so a film never guesses a line's place from the picture.

`studio/test_web.py` covers it offline (the X address, the declared User-Agent, the crop's
arithmetic) and on a local page in the browser (a cookie dialog accepted, a pinned bar hidden, the
headline's place). The studio's `page` tool takes `keep`, and a long film may take a page every
30 s of its length (12 at least, 30 at most: `tools.web_limit`).

**Only the public internet.** The fetching machine may sit on a private network, and in the
studio the URL is chosen by a stranger's prompt. `_web.py` resolves the host and refuses any
address that is private, loopback, link-local (169.254.169.254, the cloud's metadata service),
shared (100.64/10), multicast or Azure's host address 168.63.129.16, and it does so **at connect
time for every connection, redirects included** -- a name that passed the check and then
resolved to 10.x (DNS rebinding) is refused when it connects, not when it was checked. `ftp:` and
`file:` never reach it (the opener has only http and https). `studio/test_web.py` covers it
offline, including a "public" server redirecting to 127.0.0.1.

### A film from screenshots, not from a screen recording (`config/sketch/screens-example`)

A product walkthrough does not need a screen recording. A handful of sharp screenshots of the same
window, a moving camera, a drawn cursor and a ring on whatever the voice names read as the product
being used, and none of a recording's problems come along: no dead air to cut, no stutter, nothing
to blur, and a re-recorded line moves its picture with it. `config/sketch/screens-example/` is the
pattern at ten seconds (two stills of a made-up app, free on edge-tts); copy it into
`projects/<id>/` and swap the pictures.

```powershell
python scripts/sketch-vo.py     --manifest projects/<id>/sketch.json
python scripts/sketch-render.py --manifest projects/<id>/sketch.json --stills 0.05,2.7,4.9,7.6 --sheet
```

How the film.js does it:

- **Positions are screenshot pixels.** `px()`/`py()` map them to the world, so a coordinate read
  off the picture goes into the code unchanged, and a ring, a cover and a cursor key all agree.
- **The app "working" is covers coming off.** The LATER screenshot is shown from the start with its
  new parts painted over in the page's own colour (`cover()`); a file chip appears when its cover
  is dropped on the cue, and a cover wiped along a line types the prompt. Two screenshots of one
  state change are enough for a scene.
- **Crossfade between screenshots where the layout moves** (a list that grew, a new page); the eye
  reads it as the app scrolling.
- **A scroll needs a strip.** One short recording of the scroll, stitched by matching each frame's
  offset against the one before, gives a tall picture the film can slide under a clip; a fixed
  overlay in the recording (a chat bubble) is avoided by taking every pixel from a frame where the
  overlay is not over it.

What it cost a re-render to learn (a product film and its Short, 2026-10-07):

- **Sharpness is zoom times scale.** A 1917 px screenshot laid 1760 wide goes soft past a camera
  zoom of about 1.4. Shoot at a device pixel ratio of 2 (DevTools device toolbar) for close-ups.
- **A phone screenshot fills a vertical frame; it is not put in a window.** Its own side margins
  are 30-40 px, so it cannot be zoomed at all (z = 1.03 already cuts text): show the page as shot,
  drift it, and put the captions over its lower part on an opaque card
  (`config/presets/instafill-short.json`). Crop the browser bar and the system buttons by never
  letting the view reach them.
- **A logo PNG is rarely centred in its own canvas.** The one used here had 53 px of empty space
  above the ink and none below, so it sat low on every plate for several videos. Crop it to its
  ink (`Image.crop(im.getbbox())`) before it goes on a plate.
- **Inserts are laid in afterwards.** The engine draws stills, not video: the film leaves a window
  of bare colour (the insert's own background, so the cut is into the same room) and `edl-cut.py`
  lays the clip over it, adds the music and, for a Short, burns the captions. Frame 0 of a
  `sketch-render` MP4 is the film's COVER, not t = 0, so the EDL starts that source one frame in.
- **Derive the cut from the voice timeline.** A new take changes every line's length; a small
  script beside the manifest that reads `audio/vo/timeline.json` and writes the line starts, the
  sound cues and the EDL keeps picture, sound and inserts together.
- **`videos.update` without `publishAt` does not unschedule a video.** Switching it to unlisted and
  back to private does. Two uploads of one Short on one schedule both go public.
- **A YouTube chapter under 10 s disables all of them.** Merge it into its neighbour.

### A real map and a real route: `route-map.py`

A film that replays a ride the way a cycling app does -- a dot running along the road, the line
growing behind it, distance and climb counting up -- needs a map of the real place and the route
as numbers that land exactly on it. The studio's Claude can fetch neither, so `route-map.py`
makes both from a manifest, and the film is given them as attachments (two pictures and a
document).

```powershell
python scripts/route-map.py --manifest projects/<id>/route-map.json --list      # sizes, tiles, each leg's length/climb/rows; renders nothing
python scripts/route-map.py --manifest projects/<id>/route-map.json --preview   # quarter size, to judge the look
python scripts/route-map.py --manifest projects/<id>/route-map.json             # <out>/overview.jpg, detail.jpg, route.md, route.json, preview.jpg
```

- **The map** is paper relief: one sheet per `land.step_m` of real elevation (AWS Terrain Tiles,
  terrarium, z15, cached under `temp/terrain/`), each casting a soft shadow, with OSM's streets,
  fire roads, trails, parks and piers printed on top. Style is `config/maps/paper-relief.json`;
  sizes are pixels at zoom 16. No labels (the film labels places in its own look) and **no
  orange anywhere**: the route a film draws is the only warm line.
- **The sea comes from the OSM coastline, never from the terrain tiles.** Their bathymetry put
  land-coloured islands across Santa Monica Bay. The coastline (land on its left) is closed round
  a rectangle far outside the frame on whichever side holds `sea_at`, and the sea is drawn as
  paper shelves stepping out from the shore (`ocean.bands_m`).
- **One map, at a fractional zoom, is the default.** `zoom` may be fractional: 15.85 covers Pier
  to Mulholland at 2.2 m a pixel in 32 MP, under the studio's 40 MP / 8 MB picture limit (`--list`
  flags one over). Two maps -- an overview and a sharper detail strip -- line up pixel for pixel
  (both Web Mercator; `route.md` gives the detail's rectangle), but the first film made from them
  (fmmnq4) showed **a seam**: the detail's grain and sharpness differ from the overview magnified
  2x, so a faint rectangle travelled with the camera, and the overview's edge came into frame on
  the coast. Use two only when one would pass 40 MP.
- **Legs** come from a GPX (`gpx`, trimmed to `from_near`/`to_near` by the first and last pass
  within `near_m`, with `start_at`/`end_at` pins), OSM way ids in order (`osm_ways`), a bike router
  (`router: "bike"`, routing.openstreetmap.de) or plain `points`. A GPX keeps its own elevation
  (`"elevation": "track"`, smoothed over `smooth_m`) and its clock, so the dot can move by the
  ride's own time -- slow on the climb, fast down. `marks` report the rows where the leg passes a
  place (a gate passed going up and coming down gives two).
- **Rows** are `[u, v, elevation, distance, seconds]`, u and v fractions of the base map.
  Douglas-Peucker on the sharpest map (`tolerance_px`) plus `max_gap_m` keeps the shape and the
  clock with few rows: a 23.5-mile ride is 388 rows, 11.8k characters, at 4 px / 400 m / 4
  decimals. The film copies them into film.js, so every character is output it writes.
- Overpass answers a busy server with HTML, not JSON; the fetch retries on the next mirror. OSM
  tags the paved foot of a fire road `highway=service` like every driveway, so the `fireroad`
  class takes service roads only when their name matches `name_like`.

Worked example: `projects/pedal-network-ride/` (local), the LA Tech Week ride from Santa Monica
Pier up Sullivan Fire Road, made on kitcut.ai from these attachments with `npm run film -- make`.

**`--film`: one route for one film, framed by itself** -- what the studio's route tool runs (the
ride-replay template; studio/README.md, "Templates"):

```powershell
python scripts/route-map.py --film spec.json --out-image images/route_map.jpg --out-data route.json [--cache <dir>]
```

The spec is `{"gpx": <path>, "start_at", "finish_at"}` (a recording cut to where the event starts
and ends) or `{"points": [<name or [lat, lon]>, ...], "mode": "bike"|"foot"}` (routed along real
roads and trails by routing.openstreetmap.de), plus `places` to locate and `units`. The map frames
itself: the route plus a quarter of its size (at least 2 km) on every side, at the sharpest zoom
under 32 MP; the terrain is fetched one zoom above the map's at most (a long route's z15 mosaic
passed OpenCV's 32767-pixel limit). The sea is found by itself (the deepest point the terrain
knows, when it is under sea level, closes the OSM coastline). A route with no clock of its own gets
one -- 20 km/h on a bike, 8 on foot, 9 % slower for every 1 % of grade, a quarter faster down -- so
a replay still dwells on the climbs. `route.json` is `{image, w, h, m_per_px, bounds, units, timed,
loop, rows, marks: {start, climb, top, finish}, places, stats}`; the top is the highest point and
the climb starts at the last point within a tenth of its height of the low before it.

**Place names go through Nominatim, and it is strict.** "Golden Gate Bridge Welcome Center" is not
on OSM (the tool says to give `[lat, lon]`); "Rynok Square, Lviv" first answered the Rynok Square of
Stryi, 60 km away. So: up to five answers in English, the one whose address names the query's last
part wins, the nearest to the place before it next; a place more than 150 km from the one before,
or a route spanning more than 400 km, is refused with the reason.

### A real map of a real address: `place-map.py`

**The rule: a map that shows where a real place is -- a pin, an address, "find us here" -- is the
real map of that place.** A film's viewers live there, and a ruled grid with a pin on it reads as a
fake the moment they look for their own street (the open house template drew exactly that until
2026-10-06: two green ovals, a grid, one line lit as "the host's street"). A map that is an idea
and not a place -- a metro diagram of a programme, a treasure map in a story -- is still the
film's to draw.

`place-map.py` makes the real one from OpenStreetMap: the streets, buildings, parks, water and
coast of the blocks round one address, a square picture with the address at its centre, and a data
sheet saying where everything is on it.

```powershell
python scripts/place-map.py --at "2601 NE 29th St, Fort Lauderdale, FL 33306" --list   # what it matched, how exactly, what is there; draws nothing
python scripts/place-map.py --at "..." --out projects/<id>/outputs/map [--radius 800 --px 3200 --tone dark --tint "#b5532a"]
python scripts/place-map.py --manifest projects/<id>/place-map.json                    # the same from a manifest, recorded in the project
python scripts/place-map.py --film spec.json --out-image images/place_map.jpg --out-data place.json [--cache <dir>]   # the studio's map tool
```

**The picture carries no lettering and no pin.** The film letters the street names in its own type
and drops its own pin, so the map sits in the film's look; `tone` (light or dark), `tint` (the
film's own colour) and `colors` (any surface outright) make it the film's. Widths in the style
(`config/maps/street.json`) are METRES on the ground, so a street keeps its real width at any
scale. A tint is first made as light as the surface it tints, so it changes a surface's hue and
never its lightness: a brand's navy mixed straight in turned every house to slate.

**How exactly the address was found is part of the answer** (`pin.match`, and the tool's own
words), because a pin that claims more than is known is the fake map again:

| match | what is known | what the film may show |
|---|---|---|
| `house` | the building or address point itself is on OpenStreetMap | the pin is the house |
| `block` | the street is; the number is placed along it from its address range (Nominatim's own ranges, or the US Census geocoder for a US address) | the pin stands on the street, right to a house or two |
| `street` | only the street | the pin marks the street: letter it, point at no house |
| `place` | a named place (a venue, a park) | the pin is the place |
| `point` | the `[lat, lon]` given | as given |

Measured on a listing whose page publishes its own coordinates (11501 Buckingham Rd, Austin): the
`house` match landed 3 m from them. A number that answers as "place / house" on a WAY is not a
mapped house -- the way is the street -- so it is `block`, not `house`. **An address whose street
is not on the map is refused** (`no map: ...`, which the studio's map tool looks for): the first
sample, a model home in a subdivision still being built, has a street neither OpenStreetMap nor
the Census knows, and a pin on bare land is a worse lie than no map. The film then shows the
address in type. An answer must be in the town the address names: "Stuart, FL 34997" is never
allowed to answer Stuart, Iowa.

**`place.json` (SK.DATA.place)**: `{image, w, h, m_per_px, bounds, pin: {u, v, lat, lon, match,
found, street, street_short, on, lines}, streets: [{name, short, kind, u, v, a, len, alt, own}],
areas: [{name, kind, u, v}], look, ink, credit}`. u and v are fractions of the picture; `pin.lines`
is the address's own street as lines (a film lights it); each street has a spot on a straight
stretch long enough for its name, the angle it runs at there, and up to three spare spots (`alt`)
well apart -- a film frames the map its own way, and the first spot may be off its frame or under
a card. `short` is the name the way a map letters it ("SW Flagler Ave"). `look` and `ink` are what
the map is painted in and an ink that reads on it.

**The film draws it with two kit pieces** (`sketch/kit.js`): `SK.map(x, y, {s, own, names, clear,
namesT, credit})` puts the address's own spot at (x, y), lights its street, letters the names
(none under a `clear` box, none across another, each fading out before the frame's edge cuts it)
and letters `© OpenStreetMap` on the frame itself; `SK.mapPin(x, y, {t, col})` drops the pin. It
returns `m.at(u, v)`, `m.ll(lat, lon)` and `m.cover`, the least scale that still fills the frame
from there. The default picture is 4000 px for 1000 m to each edge: a film rarely puts the pin in
the middle (a card takes the other half), and the far edge then decides how far out the map can be
shown.

**The sea needs only the coastline's direction.** OSM draws a coastline with the land on its left.
The lines cut the frame into regions, and each region takes the side most of its shore says it is
(`sea_mask`): no "where is the open sea" point, and a river mouth with both banks in frame, a bay
with islands and a marina all come out right (the St. Lucie at Stuart, the Ferry Building's piers).
Lakes and wide rivers are polygons, their holes cut out even-odd.

**Overpass.** One query for the whole map, cached by its text; a few blocks answer in 1-3 s
(2.5 MB for a dense square kilometre). The mirror is on a short leash (`_map.overpass`): on
2026-10-06 it accepted connections and said nothing, and each turn it was given cost three
minutes while the main server answered the same query in under a second. A driveway and a parking
aisle per house turn a neighbourhood to hatching, and a sidewalk mapped as its own way doubles
every street: both are skipped (`roads.skip`).

After touching `place-map.py`, `route-map.py` or `_map.py`, run `python scripts/check-map.py` --
the precision rules, the right-town rule, the sea, the names and one whole map of a made-up town,
asking nobody; a few seconds. Map data (c) OpenStreetMap contributors (ODbL): a film that shows
the map credits OpenStreetMap on it.

### Every place of one kind in a city: `dot-map.py`

"Look how many coffee shops there are" needs proof, and a search proves nothing: Google Maps
shows twenty pins at a time. `dot-map.py` asks OpenStreetMap for every place carrying a tag
(`amenity=cafe`, `amenity=pharmacy`, `shop=bakery`) inside a city's real boundary and draws each
as a dot over the city's land, water and main roads, so the city's shape comes out of the places.

```powershell
python scripts/dot-map.py --area "Kyiv" --tag amenity=cafe --list        # match, count, busiest names; draws nothing
python scripts/dot-map.py --manifest projects/<id>/<name>.json           # area (name or relation id), tags, px, tone, out
```

It writes `<name>-base.jpg` (the city with no dots), `<name>.jpg` (every dot drawn) and
`<name>.json` (the count, the busiest brand-or-name values, the OSM data's timestamp, and every
dot as `[u, v]` fractions of the picture, nearest the centre first), so a film can show the bare
city and let the dots arrive in its own time. Style: `config/maps/dots.json` (light and dark
tones, road widths, dot size), sizes in pixels at 1920 wide. Measured 2026-10-13 for the
Ocheretyne coffee-shop episode: Kyiv (relation 421866) has 2,136 places marked `amenity=cafe`;
Aroma Kava is the most frequent name (31). That is what volunteers have mapped, not a census
(Pro-Consulting counted about 2,500 coffee shops in 2024), so a film says "marked on
OpenStreetMap". Water and roads are queried for the whole picture, not only the city, and a
busy Overpass retries several times on a city this size (about a minute the first time,
cached after).

### Official data on real imagery, as layers a film stacks: `geo-layers.py`

A data Short ("every oil well in Los Angeles", "every earthquake since 1990", "half of
California lives in the red") needs the real place under the real records, and the film must
be able to reveal the data a layer at a time. `geo-layers.py` renders, per view of a manifest,
one base picture and one transparent PNG per layer, all the same size and aligned pixel for
pixel (Web Mercator), plus `sheet.md`: each view's bbox, each layer's record count, and named
places as `u, v`. The studio is told to stack them, never redraw them.

```powershell
python scripts/geo-layers.py --manifest projects/<id>/geo-<film>.json --list    # zoom, tiles, sizes, records per layer; fetches nothing
python scripts/geo-layers.py --manifest projects/<id>/geo-<film>.json [--only <view>] [--preview]
```

Bases, each with the credit the film must show:

| base | what | when |
|---|---|---|
| `s2` | Sentinel-2 cloudless **2016** (EOX, CC BY 4.0; later years are NC-SA, so not those) | a state, a county, a coast: it has the sea |
| `naip` | USDA NAIP aerial photos, 0.6 m, one export (max 4000 px a side), public domain | streets and roofs: a neighbourhood, a school, an island |
| `imagery` / `relief` / `topo` | USGS The National Map tiles, public domain | `imagery` stops at z16 and paints open sea black; `relief` serves no tile at z9 (measured), so pin `zoom` to 10 |

Layers: `points` (a JSON list or GeoJSON; `lon`/`lat` field names, `where` equality filters,
`min` thresholds, `in_file` id lists, `radius_by` a magnitude), `polygons` (fill and/or
stroke, `glow`). A view may `focus` on a polygon (everything outside dimmed) and set `sea` to
repaint near-black sea pixels in one colour. The source data stays in the project's gitignored
`sources/`; prepare derived files (a census band, a decade split) with a small script beside
the manifest.

First use, 2026-11-07, `projects/ca-data-shorts/`: CalGEM WellSTAR (24,333 well records in LA
County; the `WellSTAR/Wells/MapServer/0` layer answers 5,000 records a page), USGS ComCat
(M2.5+ since 1990, three-year windows stay under its 20,000-row cap), 2020 Census tracts from
TIGERweb (`Tracts_Blocks/MapServer/10` carries `POP100` and `AREALAND` with the geometry, so no
join). Point-in-building against LA County's 2023 outlines (`GISNET_Public/MapServer/434`,
multipoint queries of 250 wells) is slow and a quarter of the calls failed: treat any count
from it as a floor.

### More pictures than a film may carry: `picture-sheets.py`

A kitcut.ai film takes six pictures (`studio/uploads.py MAX_IMAGES`); a research episode wants
twenty -- source pages, posts, logos. `picture-sheets.py` packs them into sheets, each picture
cropped (optionally) and scaled to a width and laid in shelves, and writes `sheets.md`: every
picture's key and its rectangle `[x, y, w, h]` in its sheet, plus a six-line `SK.part(sheet, rect,
cx, cy, width)` helper the prompt hands the film word for word (it is `ctx.drawImage` with a source
rectangle; `SK.image` draws only whole pictures).

```powershell
python scripts/picture-sheets.py --spec projects/<id>/<name>-sheets.json --list   # sizes and each picture's scale
python scripts/picture-sheets.py --spec projects/<id>/<name>-sheets.json          # the sheets, sheets.md, sheets.json
```

A sheet is JPEG (stepped down to fit 4 MB, under the site's 4.4 MB upload limit) or, with
`"png": true`, a transparent PNG for logos. `--list` flags a picture shrunk below 0.6 of its width:
small type in a screenshot stops being readable. First use: the Ocheretyne coffee-shop episode, 23
pictures in five sheets (`projects/ocheretyne-economics/episodes/research-coffee/coffee-sheets.json`).

Two things that cost time there. Wikimedia Commons' `Okko Logo.svg` is the Russian streaming
service, not Ukraine's OKKO petrol stations (`Logo OKKO.jpg`, filed under "Logos of companies of
Ukraine"): check a logo's categories before using it. And a news page's crop must leave out its
side columns and language links, which carry unrelated headlines.

### How long a film takes

Machine time for the 60 s film, from its run logs (`--timings` prints them):

| stage | seconds |
|---|---|
| voice (27 takes, scoring, placing) | ~185 |
| soundtrack (first run, incl. sample fetch) | ~80 |
| review stills (per round of 18) | ~9 |
| final render, 60 fps | ~420 |

The rest is authoring. Measured on the second film built with these tools (60 s, clean look,
a brand explainer), wall clock:

| phase | minutes |
|---|---|
| research: the product's claims and their sources, the brand's rules and assets | 9 |
| script + manifest | 2 |
| voice (`sketch-vo.py`, 27 takes) | 5 |
| `film.js`, first pass | 5 |
| review rounds (stills), fixes, score and cue list | 8 |
| final render | 8 |
| **total** | **~37** |

The first film, which produced these tools, took most of a day; the saving is the engine,
the cast, the voice/audio/render pipeline and the traps already paid for.

### The picture: `sketch-render.py`

Bundles engine + props + film + fonts + images + voice timeline + mastered MP3 into
`outputs/<slug>.html` (one file, plays offline) and `outputs/artifact/<slug>.html` (the same
without html/head/body, for claude.ai Artifacts). `--stills` and `--sheet` are the review
loop: 18 stills in 8.6 s. With `--probe STEP` a stills run afterwards plays the whole film
once more every STEP seconds WITHOUT painting it (`sketch/probe.js`, put ahead of the film's
code in that page only): every call made through a cast object (`SK.cast.x.fn(...)`) is a
named scope, the canvas calls inside it are counted instead of drawn, and what each drew --
its box on the frame, the squash of its transform, how much of it the clip it was called in
hides -- is saved as `report.json` beside the stills (the format is at the top of probe.js).
About 10 ms a frame; a film that will not fit 30 s is read at a coarser step, whole.
`studio/motion.py` reads it (`events`): the same character on screen twice for a moment, a
body cut by what it is inside, squashed through flat, a colour laid over the whole frame.
By hand: `python studio/review.py --folder projects/<id> --machine`. The video is rendered by
opening the page in headless Edge/Chrome
(`html-to-image.py`'s browser finder, so no Node and no Playwright): the page draws each frame
and POSTs its raw pixels to a local server here, which pipes them into ffmpeg with
`_encode.video_args`. The mux uses `-t`, never `-shortest` (see the gotchas), asserts the
duration, and adds a soft subtitle track and the poster.

**The first frame is the film's cover.** X, iMessage and a phone's `<video>` before play all
show frame 0 of the file, and a film that opens on bare paper -- most do, the picture is drawn
in -- showed there as an empty rectangle (the Collage launch film on X, 2026-09-30). So frame 0
draws the poster instead (`poster_t`, the payoff), or, when the film ends on paper, the
livelier of a few later moments (0.5/0.65/0.8/0.92 of the film, the tail excluded): the same
rule, and the same 1.4x contrast margin, as the studio's link-preview card (`studio/media.py`),
so the card and the first frame agree. It is one frame -- 17 ms at 60 fps, unseen in play --
and replaces rather than inserts, so duration and sound are untouched; the frame after it is
encoded as a keyframe, because it is a cut. The choice costs one browser and five stills (~7 s)
and is printed with each candidate's contrast. Manifest `cover`: a number is that film time,
`false` keeps the film's own opening; `--from` other than 0 has no cover.

The frames are drawn in chunks (`--chunk`, 8 s of film each), each in a fresh browser: measured
on the 63.5 s air-raid film, a single session fell from 13.8 to 1.5 frames a second and then
stopped answering at frame ~2,700 of 3,810. `--jobs` browsers draw chunks at once (default a
quarter of the logical cores, at most 6), each into its own encoder and segment file under
`temp/`, and the segments are joined by stream copy. One browser is serial -- draw, read the
canvas back, POST 8 MB, wait for the encoder -- so it left most of the machine idle. A film
shorter than jobs x chunk is split evenly across the browsers instead, down to 1 s each.

Every segment's frames are counted (`ffprobe -count_packets`) before it is accepted, and a
chunk that fails or comes back short is redrawn from its start, up to three times -- safe
because every frame is a pure function of t. The count is not paranoia: the first parallel
run produced a segment with no moov atom whose chunk had reported clean, and the join is
where that surfaced. The joined file is counted again against the frame total.

Measured on an i9-11900H (8 cores/16 threads) + RTX 3050 Ti laptop, shared with other sessions:

| render | jobs | wall clock | frames/s |
|---|---|---|---|
| air-raid, 63.5 s at 60 fps | 1 (the old serial path) | 809 s | 4.7 |
| air-raid, 63.5 s at 60 fps | 4 | 269 s | 14.1 |
| 32 s of it, chunk 4 | 2 / 4 / 6 / 8 | 219 / 108 / 102 / 95 s | 8.8 / 17.8 / 18.9 / 20.3 |
| a 5 s studio-length film | 1 / 4 | 28 / 15 s | 10.8 / 20.1 |

Past four browsers the gain flattens, which is why the default is a quarter of the cores.
Speed also moves with the machine: the same 6 s ran at 13.8 fps and, an hour later with other
sessions busy, at 2.3. A parallel render is not bit-identical to a serial one after the first
chunk (SSIM 0.98 between them): each segment is its own encode, so a frame's compression no
longer leans on the chunk before it. The drawn picture is the same -- against a lossless still
of t = 30 s both renders score 0.972. `--draft` renders 30 fps.

#### Encoding in the browser: `--encode browser`

`--encode browser` (or `render.encode: "browser"`) has the page encode its own frames with the
browser's hardware H.264 encoder (WebCodecs `VideoEncoder`, `_encode.webcodecs()`) and POST
only the stream, one second of film per POST; ffmpeg wraps it without re-encoding
(`-c copy`), tagging it BT.709. The script's default is still `pipe`; the studio passes `browser` (`studio/tools.py` `RENDER_ENCODE`, since 2026-09-28, after a blind test on three films in `docs/studio-speed.md`). A
browser that cannot encode says `no-encoder` and the render falls back to `pipe`, loudly, for
every remaining chunk.

Why: profiled per frame on one browser (2026-09-28), a frame costs ~3 ms of draw calls, ~50 ms
of actual drawing (deferred until the pixels are read), ~3 ms to copy them out, and ~28 ms to
POST 8 MB to Python and ffmpeg; ffmpeg alone encodes ~170 frames/s. The POST is why `pipe`
stopped scaling: the 33 s Clamly film took 87 s at 3 browsers and 91 s at 6. In the browser
the frame never leaves the GPU:

| film | pipe (today) | browser, 6 jobs |
|---|---|---|
| Clamly, 33 s at 60 fps | 87 s at 3 jobs (145 s with the machine busy) | 26-28 s |
| the 8-minute studio film, 28,800 frames | 2,218 s at 3 jobs (13 fps) | **536 s (54 fps)** |

Quality, scored against the true frames (PNG stills of the same t -- frames are a pure
function of t -- decoded with each file's own colour matrix):

| render | PSNR | SSIM (worst) | size |
|---|---|---|---|
| Clamly, pipe cq 18 | 38.8 dB | 0.967 (0.963) | 108 MB |
| Clamly, browser QP 18 / 17 / 16 | 39.0 / 39.2 / 39.6 | 0.959 / 0.963 / 0.967 | 110 / 141 / 177 MB |
| Clamly, browser at pipe's bitrate (VBR 26 Mbps) | 39.0 | 0.957 | 111 MB |
| 8-min film, one minute: pipe cq 18 | 37.8 | 0.951 (0.907) | 273 MB |
| same minute, browser QP 18 / 20 / 22 | 38.8 / 37.6 / 35.9 | 0.959 / 0.935 / 0.878 | 485 / 373 / 182 MB |
| 8-min film, whole | pipe 38.1 dB, 0.955 (0.938), 2.2 GB | browser QP 18: 38.6 dB, 0.959 (0.956), 3.8 GB | |

QP = cq (`WEBCODECS_QP_OFFSET` 0) is the one setting at least as good as pipe on both films;
its price is file size on a grainy film (+75% here), because a fixed QP spends bits where
NVENC's VBR and adaptive quantisation would not. Viewers get the 5 Mbps web copy either way;
the master's size costs upload time and storage.

The colour matrix: the browser encodes BT.709 and writes no tags; `pipe`'s rgba -> yuv420p is
BT.601, also untagged. Decoded as BT.709 -- what a browser assumes for untagged HD -- the pipe
render is 5.6 levels too dark in green (PSNR 33.6 dB against 38.8 read as BT.601). The browser
path's wrap writes the BT.709 tags; the pipe path is untouched here and still untagged.

What the machine offers (headless Edge, 2026-09-28): H.264 on the GPU in every bitrate mode
including `quantizer`; HEVC not at all; AV1 in software only.

### How long a film takes

Machine time for the 60 s film, from its run logs (`--timings` prints them):

| stage | seconds |
|---|---|
| voice (27 takes, scoring, placing) | ~185 |
| soundtrack (first run, incl. sample fetch) | ~80 |
| review stills (per round of 18) | ~9 |
| final render, 60 fps | ~420 |

The rest is authoring. Measured on the second film built with these tools (60 s, clean look,
a brand explainer), wall clock:

| phase | minutes |
|---|---|
| research: the product's claims and their sources, the brand's rules and assets | 9 |
| script + manifest | 2 |
| voice (`sketch-vo.py`, 27 takes) | 5 |
| `film.js`, first pass | 5 |
| review rounds (stills), fixes, score and cue list | 8 |
| final render | 8 |
| **total** | **~37** |

The first film, which produced these tools, took most of a day; the saving is the engine,
the cast, the voice/audio/render pipeline and the traps already paid for.

### Motion-design films: a square frame, 3D pieces, cut-out people, music only

The first film made this way is a 26 s speaker promo for Web Summit 2026 (`projects/websummit-speakers/`,
local): the structure of a motion designer's After Effects promo for another conference -- logo on
a moving pattern, the date as 3D type, a creature carrying a ticket, a speaker carousel with a
name block that turns, the ticket, a poster -- rebuilt in the conference's own look. Its film.js is
written for any frame: every scene reads `SK.W`/`SK.H` (`CX`, and `WIDE` where a landscape frame
wants a different layout -- a wider ring, a counter beside the name block, a poster with the speakers
on its right), so the one film renders 1920x1080 for YouTube or 1080x1080 for a feed by changing
`"frame"`. Five pieces it needed that the engine did not have; each is general.

**A frame of any shape.** The manifest's `"frame": [1080, 1080]` (or `[1080, 1920]` for a
vertical film) sets the canvas, `SK.W`/`SK.H`, the player's aspect, the renderer's window, the
raw-frame size and the browser encoder's size; 1920x1080 without it. `_sketch.frame(m)` refuses
an odd, tiny (< 320) or huge (> 3840) side. Everything drawn in `SK.W`/`SK.H` terms follows; a
film written for 16:9 in literal pixels does not.

**`sketch/space.js`: 3D for motion design.** Canvas 2D has only affine transforms, so a face in
perspective is drawn into an offscreen canvas (`SK.drawInto` points every engine primitive at it)
and laid onto its projected quad as a grid of cells, each with its own affine map. The camera
(`SK.view3({x, y, z, yaw, pitch, roll, d, zoom, sx, sy})`) looks along +z at a target that lands
at (`sx`, `sy`) -- the frame's middle unless set -- where a face at the target's depth is drawn at
scale 1, so a 3D piece lines up with 2D drawing around it. `sx`/`sy` are what let a name block sit
low in the frame while the camera looks at it level: moving the target instead looks down on it
and shows a top face as deep as the block.

- **Cells overlap; they are not clipped.** The first version clipped each cell's two triangles
  (grown 0.6, then 1.1 px from their centroids) and left a hatch of faint ground-coloured lines
  along every diagonal of a cream name block and boarding pass: growing a thin triangle about its
  centroid barely moves its long edges. Now each cell draws its whole source rectangle, 1.5 px
  over its edges, with the mean of its two triangles' affine maps, unclipped: neighbours cover
  each other's anti-aliased edges, and the mean splits the perspective error between the corners.
  A see-through face (`alpha` < 1) is laid down whole on its own layer and faded as one, or the
  overlaps would show.
- **A box that turns to the next name** (`SK.box3`, the carousel's name block) is square in plan,
  so a quarter turn brings a face of the same width to the front. At rest the side face is seen at
  ~30 degrees, compressed to half its width, so its type is drawn 1.55x wide (`SIDE_STRETCH` in
  the film) and reads as normal; the face that is about to come round shows its old words fading
  out, is blank edge-on, and wipes its new name on as it arrives.
- Lighting is Lambert against `o.light` over `o.ambient`, as a dark wash over the face.
  `SK.fx(fn, {blur, smear, angle, dx, dy, alpha})` draws `fn` on its own layer and lays it down
  blurred (canvas `filter`) or smeared along a direction (copies averaged): a whip pan between two
  scenes is two smeared layers sliding past each other.

**`sketch/lines3.js`: line-drawn 3D.** After fogleman/ln (MIT, "the 3D line art engine"): a solid
gives the lines that lie on its surface (a globe's parallels and meridians, a box's edges and the
windows and floors on its sides, a cylinder's rims, a mesh's folds) and a ray test. Each line is
cut into steps of `step` world units (6); a step is drawn when nothing lies between it and the
eye (`SK.eye3()`, the camera `SK.view3` set), and where a line goes behind something the change is
found by bisection to a 128th of a step. What comes out is 2D polylines laid down with `SK.ink`,
so the look draws them: crayon boils, clean does not, collage nudges each item and moves it on
twos (`SK.step`), a painted backdrop takes them as marks. The header (above `// studio: cut`) is
the API the studio's prompt carries; `SK.L3` builds the items, `SK.lines3(items, o)` draws them.

- **Two author tests (2026-12-02):** a fresh agent given only what the studio's prompt carries
  wrote a 20 s film with it in each look -- a London-Tokyo flight on a globe (drawn), a city block
  the camera swings round (collage). Both rendered with no page error; what they had to probe
  for went into the code and the header:
  - a line laid on a globe at its radius (`L.ll`, `L.arc`'s ends) was hidden by the globe: its
    chords dip inside between its points. Every solid now lets a line within `4e-3` of its size
    count as on it, as it always did for its own lines;
  - `ry` turned a tilted globe about the frame's upright, so its pole swung round: `spin` turns
    an item about its own upright axis first, then `rz`, `rx`, `ry`;
  - a dot or a label on a 3D point had no way in: `L.at(item, p, solids)` gives where it lands
    and whether it is seen;
  - in the collage look the buildings read as printed on the sheet: every filled thing now casts
    the paper shadow the look's other pieces cast (`o.shadow`, on in collage);
  - the header now says what `sx`/`sy` are, that a pose goes in when the item is made, that one
    call is one picture (what should hide what goes in one call), what `rows` counts, that `y`
    is the middle of a solid, and what the return value holds.
- **Turned and pushed shapes (round 2, after the owner asked for "other objects"):** `L.lathe`
  spins a profile `[[r, y], ...]` about the upright axis (a bottle, a vase, a cup, a lamp, a
  chess piece) and `L.extrude` pushes a flat outline `d` deep (a house front, a gear, a letter, a
  sign); both build meshes, so the hidden lines, the folds (a bottle's shoulder, a gear's
  corners) and the outline come from `mesh()`. A concave outline is cut by ear clipping. Every
  triangle faces out: a lathe by its winding, flipped as a whole when its signed volume comes out
  negative (a profile given bottom-up), an extrusion face by face. A shape's triangles are built
  once and kept by its numbers (`cachedTris`), so a film rebuilding its items every frame does not
  rebuild them. Mesh fills are flat colour shaded per face, each stroked in its own colour: a
  wash's ragged edge showed every triangle's seam.
- **The angle, and the motion check's `flat3d` (2026-12-03/04).** In the lines3-all bakeoff the
  aqueduct film swung its bridge to a front elevation (`yaw 0, pitch 0`) so its 3D lines would land
  on a sunset painting it had ordered painted from the front: the painting came first and dragged
  the 3D flat, and every other view in that film sat at eye level. The owner: show it at an angle,
  not almost 90 degrees. The header now says a 3D thing reads as 3D from three-quarters (yaw .4-.9,
  pitch -.15 to -.4), straight on only for a moment that must line up with a flat picture. And it
  is measured: while the probe plays a film (`SK.PROBING`), each `SK.lines3` call adds the share of
  its solids, by size, the eye sees flat -- a box's or an extrusion's face within 12 degrees of dead
  on (`flatBy: 'faces'`), a cylinder or a lathe within 8 degrees of side-on or straight from above
  (`flatBy: 'axis'`); a globe never -- and probe.js keeps the frame's most face-on as `l3`.
  `motion.py` makes a `flat3d` event of `FLAT3D_SHARE` .6 held `FLAT3D_S` 1 s; the author is told
  it (`tools.EVENTS_TOLD`), and the review sends one (`MAX_FLAT3D`) to the fix turn as a `camera`
  finding, like a too-fast move. End to end on a box held straight on for 3 s, then turned: one
  event, 0:00.0-0:02.9.
- **A curve is tested on the surface, not on its chord.** A parallel sampled as a polygon has
  chord midpoints inside the globe, and a point inside a solid sees the solid between it and the
  eye: the front of a globe came out dashed. Each curved line carries `snap` (back onto the
  sphere, onto the cylinder's side), and a solid is only counted against its own lines past
  `4e-3` of its size: a back face is a whole chord away, a point on the front is not.
- **Outlines are worked out from the eye:** a globe's is the circle where it turns away, a
  cylinder's the two lines down its side, a mesh's the edges between a face turned to the eye and
  one turned away. They are `self` lines: their own solid never hides them.
- **The wobble follows the line, not the piece.** The engine's jitter starts again at each
  polyline, so the visible part of a turning globe's parallel crawled a little every frame. lines3
  wobbles by each line's own length in 3D and calls `SK.ink` with `jit: .35`: three frames in a
  row of a turning globe keep their lines.
- **A mesh's edges are joined into strokes,** through every vertex and, where more edges meet (a
  ring crossed by the outline), along the straightest edge left: a stroke per edge drew a torus
  as a scratchy hatch of tapered dashes. A piece under 3 px on screen is dropped: it is the
  sliver where a hidden edge meets a seen corner.
- **Colour:** `C.ink` on a light or mid fill, `C.text` on a dark fill or none, so a wire-frame
  reads on the night ground. An item's line width is `lw`: `w` is a box's width (the first test
  drew a skyline's edges 150 px thick).
- **The view in a studio film.** The film's camera rests on 0, 0 (the frame's middle), and
  `SK.view3`'s defaults put the target at (`SK.W`/2, `SK.H`/2): a studio film passes `x, y, sx, sy`
  every time (`SK.view3({ x: 0, y: 0, z: 0, sx: 0, sy: 0, d: 1500 })`). `yaw` > 0 puts the eye
  on the piece's left; `pitch` < 0 looks down on it.
- **Cost:** a globe, a route and a dozen towers with windows render at ~37 ms a frame, encode
  included (12 s at 30 fps in 16 s on a laptop); a mesh is tested triangle by triangle (a 784-triangle
  torus is fine; keep one to a couple of thousand).
- **Looks.** The gallery (`config/sketch/lines3-example`) draws a globe with a route, a skyline,
  a ring seen through (x-ray: `hidden: .3`) and a can with its box, each in crayon, clean, the
  night ground, collage and over a painting. Over a real painting (a Muse dawn, 2026-12-02) a bare
  wire-frame reads as a mark but a filled flat object looks pasted on, so the `lines3`
  capability is in the drawn and collage recipes and not the painted one: a painted film paints
  its 3D things. A template made before it has no `lines3.js` in its frozen engine, and its films
  are made without the capability (`Film.create`, like the kit).
- **`python scripts/check-lines3.py`** (~10 s, headless Edge or Chrome, node for the geometry):
  every piece the header names is defined; under node with a stand-in canvas, a line behind a
  globe is split where it goes behind it and one in front is whole, a box hides what is behind it
  and shows 9 of its edges, the globe hides its own back and draws its outline, `p` draws a line
  on by its length, a torus's rings come out one stroke each, the x-ray marks its hidden pieces,
  a line laid on a globe at its radius is drawn on the near side, a concave star extruded is cut
  into n - 2 triangles that cover it and faces out, a lathe faces out whichever way its profile
  runs and is built once per shape, the probe sees a box or an extrusion straight on and a lathe
  side-on as flat and three-quarters as not, a held `flat3d` becomes an event and a fix-turn
  finding and a short one does not, `spin` keeps a tilted globe's
  pole where it is, `L.at` sees the near side and not the far one,
  and every call is a pure function of its arguments; the drawn and collage prompts carry the
  header and not the code (and no `{LINEART...}` placeholder left: a placeholder is capitals and
  underscores only, and `{LINES3_REFERENCE}` went out as written), painted carries neither; the
  gallery renders all twenty pages with no page error. `--sheet` keeps its contact sheet.

**People cut out of their photos: `scripts/portrait-cutout.py`.** A conference's headshots come
in every crop and background. It mattes each person off with a local BiRefNet ONNX model (nothing
leaves the machine), and with `--frame` puts every face at the same place and size: YuNet finds
the eyes, `--face 0.30` of the side is the face's width, `--eyes 0.42` the eye line. The
photographer's crop across the body is faded out, and a photo cut so tight that the fade would
land above `--floor 0.85` is scaled up until it does not (4 of 19 speakers, x1.07-1.23). `--tone
mono` makes the person black and white (the colour stays in the film's own circles), `duo:#a,#b`
a duotone. Measured on 4 headshots cut to 800 px and laid on magenta and teal: `birefnet-lite`
(224 MB, 10.5 s a photo on this laptop's CPU) and `birefnet-portrait` (973 MB, 18.9 s) could not be
told apart at the hair, so lite is the default. `--plan` prices a run; a missing model prints its
download command. The cut-outs join the manifest's `images` and are drawn inside a clip.

```powershell
python scripts/portrait-cutout.py --src projects/<id>/sources/speakers --out projects/<id>/images/speakers --frame --tone mono --plan
python scripts/portrait-cutout.py --src projects/<id>/sources/speakers --out projects/<id>/images/speakers --frame --tone mono
```

**A film with no narration.** Leave out `vo`: sketch-audio mixes the score and the effects and
masters them, and nothing is ducked. Its cues then come from film.js's own clock rather than a
voice timeline -- written by the film itself (below), so every click lands on its flap's frame.
The score was checked against the reference promo's own soundtrack with a band-by-band spectrum
(each band relative to its own total): the first mix sat 7-20 dB brighter above 1.6 kHz and thin
below 630 Hz. The synthesised snare, clap and hats are band-passed noise and carried the top end,
so the project's `KIT_GAINS` hold them at .16-.45; and the General MIDI basses carry almost
nothing under 60 Hz, which is where a produced track keeps its weight, so the score engine gained
one instrument that is not a sample: `sub_bass`, a sine with a trace of its 2nd and 3rd harmonics
(`_sketchaudio.SYNTHS`; check-sketch asserts it sounds at its note and needs no download). The
effects were set by their level over the music at their moment: impacts +1 to +4 dB, the whip
+6.5, a turn's swoosh and thunk 4-7 dB under.

**A film that is a template: its content in `"data"`, its sound from its own code.** For kitcut.ai's
templates the promo was made so another conference is a data edit, proven by rendering it both ways:
with the Web Summit content moved out of the code it reproduces the approved master at 60 moments in
both frames (118 of 120 stills pixel-identical, the other two one level off), its score byte for byte
and its 275 sounds exactly.

- `"data": {"content": "content.json"}` in the manifest: each named JSON file is the film's
  `SK.DATA.<name>`, inlined into the page in a script block of its own before the engine's film code
  runs (`sketch-render.film_data`). The promo's `content.json` holds every word (`event`, and `copy`
  for the labels, whose `{year}`/`{city}`/`{city_code}` are filled from the event), the `palette`,
  the `logo` and the `speakers`. Nothing of the event is left in film.js.
- **Three colours are enough.** `palette` needs `ground` (the dark one the type sits on), `accent` and
  `second`; film.js works out every shade it draws (flap cells, the board, shadows, the soft text)
  by HSL lightness from those three unless the file names it, and darkens a ground too light for its
  light type until they reach 7:1.
- **A logo with or without what was measured off it.** `logo.mark` (the symbol as two polygons,
  and the point to dive into) and `logo.letters` (column spans) make the symbol rise and the letters
  rise one by one, as Web Summit's did; without them the whole image wipes on, and the opening dives
  into a disc of the accent instead of the symbol's peak.
- **Content that never moves the clock.** The carousel always makes 5 stops: the speakers with a
  `name` are the featured, in order, and fewer than five come round again (the counter reads 01/03,
  02/03, 01/03...); the ring always has at least 12 slots, repeating people when a line-up is short;
  a long city or venue name is fitted, not cut. So the timing, and every sound on it, is the same
  for any content -- checked with a made-up Helsinki event, three featured of seven, a green and
  orange palette and a logo with no measurements.
- **`SK.film({sound: {score(), sfx()}})` and `sketch-render.py --sound-data`.** The film returns
  its own score.json object and sfx.json list, worked out from its clock and its content: one flap
  click per letter the board actually flips (from the same `SK.rnd` the picture uses), one pop per
  ring slot, one tick per measured logo letter. `--sound-data` opens the page with `?sound=1` and
  writes the manifest's `audio.score`/`audio.sfx`; then sketch-audio mixes them as any. The project
  scripts `score.py`/`sfx.py` and their hand-copied constants are retired. A sound that repeats
  with the same level and pan is one cue with `times` (render_sfx already played them), which took
  the promo from 275 cues to 143, under the studio's 200.

```powershell
python scripts/sketch-render.py --manifest projects/<id>/sketch.json --sound-data
python scripts/sketch-audio.py  --manifest projects/<id>/sketch.json
```

**A narrated template: the narration, its word times and its sound files go with it.** The birthday
invitations (`config/templates/birthday-party-invitation*`, `pool-party-invitation*`, 2026-10-02) were
parents' kitcut.ai films with a narrator, made template-ready the same way -- every fact of the party
(the child's name and age, the photo, the place, the date and time) moved into `content.json`, proven
pixel-identical to the original at 19-20 moments and checked with a long made-up name and a two-digit
age -- but their sound stays files: `score.json` and `sfx.json` as Claude wrote them, the cues in
seconds on the sample's narration. A film from one rewrites the lines and records its own;
`vo-retime.py --by-line` then moves every cue with its line (the lines keep their place, not their
words). Cues that name the party's words (the name, the age said as a word, the weekday) find them
from the content (`said()` / `SAY` in film.js) and fall back to the sample's seconds. Spec keys:
`"narration": true`, `"sound": "files"`, `"watch": ["child.name"]`. The sample is a real child's
party, so its content and photo stay in the local project; only the code, cast and spec are
committed. `studio/README.md` "Templates" has the studio side.

**A copy to post: `sketch-render.py --web`.** The browser-encoded master of a 1080x1080 60 fps
film runs ~31 Mbps (26 s: 110 MB). `--web` writes `<slug>_web.mp4` beside it through `_encode`,
capped at 8 Mbps (`WEB`; a manifest `web` block overrides): 25.6 MB, VMAF 98.3 against the master.

Rendering is quick: 1,560 frames of the square promo in 16 s at 60 fps (4 browsers, encoded in
the browser), stills at ~3 a second.

**A preview to watch while the film is made: `sketch-render.py --preview`.** The film is a program,
so it can play in a browser long before it is a video. `--preview` writes
`outputs/review/preview.html`: the player as the film stands, with its **narration as the only
sound** (`preview_voice`: each line laid at its place on the film clock, an MP3 as long as the film,
because the player's clock is its audio) and the words written under the picture as they are said,
the one being spoken in the accent colour (`sketch/preview.html`, filled into `player.html`'s last
placeholder; a film's own page never carries it). With `--stills` it is written only after the
stills have drawn, so a preview never shows code that has not run; `--preview narration` is the
narration over the bare ground, before there is a picture to trust. ~1 s, the voice track cached
on the timeline. The page that frames it may pass `?bg=&ink=&accent=` (hex) to sit on its colours.

Why it is worth having, measured on the studio's last 74 finished films (2026-09-28..30): the first
picture that draws arrives at ~63% of the wait (a 30 s film: 10.7 of 17.1 minutes), the recorded
narration at ~2.3 minutes, while mixing, rendering and uploading are only 5-8% of the wait for
films up to 45 s. So the preview does not make a film faster; it shows the real film 6 (30 s) to 27
(over 2 min) minutes sooner, while Claude still has ~40% of its work -- and its cost -- ahead.

```powershell
python scripts/sketch-render.py --manifest projects/<id>/sketch.json --stills 2,9 --sheet --preview
python scripts/sketch-render.py --manifest projects/<id>/sketch.json --preview narration
```

### Benchmark films: a measured race replayed (`llm-race.py`, `video-race.py`, `clip-overlay.py`, `sketch/bench.js`)

A benchmark film shows a race nobody else publishes: the same task sent to several models (or one
model in two setups) at the same moment, every streamed piece or job status kept with the second
it arrived, then replayed on screen from those timestamps. The leaderboards publish other
people's numbers (`docs/market-llm-leaderboards-2026.md`); a race we run is a number only we have.
The format came from a 58 s music-only X film of Nemotron 3.5 Bolt with DFlash off and on.

**Language models: `scripts/llm-race.py`.** A manifest (`race.json`) names models and tasks with a
check each (`regex`, `answer`, `python` against a hidden tests file); `--plan` prices it, `--summary`
rebuilds race.json (per model and task the median run, every run, the median run's compacted
stream). Each wave sends every lane at once. Runs keep the provider, every piece as `[t, "r"|"c",
text]`, usage with reasoning tokens and OpenRouter's billed `cost`. A local model is a lane with
`base_url` and `serve` (the script takes the GPU lock, starts the server, warms it, samples the
card's memory, records llama-server's `timings` with `draft_n`/`draft_n_accepted`, stops it);
`"replay_thinking": true` and `"replay_step": 0` keep a local model's thinking and each token's
own time, so speculative decoding's bursts show. Set one reasoning effort on every model and say
so: OpenRouter's defaults differ (Kimi K3.1 Pro max, Opus 5.5 and Grok 4.7 high, GPT-6.1 Sol and
Gemini 4 Argon medium; Anthropic's docs give Opus medium). An account's allowed-providers setting
can refuse a model (404 "No allowed providers"): that is the owner's setting, not ours.

**Video models: `scripts/video-race.py`** does the same through OpenRouter's video API (submit,
poll every 2 s, download): each job's status timeline, the billed cost, what was delivered, and
checks a machine can score: `ocr` (RapidOCR 4 frames a second: pass if any frame reads the word,
plus the share that do) and `speech` (Whisper: every phrase heard). A refused job is a result
(`failed`, `fail_pick`: when, and the provider's words). A sketch film cannot play video, so it
leaves windows and returns placements from `SK.REPORT()` (any stills run saves report.json);
**`scripts/clip-overlay.py`** lays the clips in (trimmed, looped or held, scaled to cover) in one
encode, a clip's sound at `audio_db` or matched to `audio_lufs`, the mix low-passed and limited.
A film may sit in a folder of its own inside its project (projects/<id>/ad-a/): the clips' `src`
is relative to that folder, and the render is recorded on projects/<id>. Nothing the film drew
inside a window survives the clip, so a caption card or a label meant to sit OVER the footage is
named in the report as `"over": [{x, y, w, h, t0, t1}]`: boxes of the film's own frame put back on
top while the clips are open (rectangles: keep them tight; the Meta ads' `shared/channel-ad.js`
works each caption card's box out the way `sketch/captions.js` lays it).

**The look: `sketch/bench.js`** (`"modules": ["kit", "bench"]`, screen-pixel drawing).
`replay(lane)` turns a race.json lane into `at(raceT)` (hidden thinking spread over the thinking
time, both ending on the measured totals); `timeMap` is the race clock (1x, then a time-lapse);
`lane()` draws a racer as a bar on a shared time `axis()` that zooms out as the clock passes its
end, so one long thinker squeezes the rest to slivers; `big: 'tokens'` makes the lane's big
number its tokens so far (five copies of one race clock say nothing). From a frame-level study of
the reference: `strobe` (a cut is one frame of the next scene, three blank frames, then it
settles; scenes composed on their first frame), `stamp(..., {ghost: true})` (one faint frame, then
the ink is down), `highlight` (a marker blob that boils 12 times a second behind a hero number),
`settle` (per-run dots that land on their bar), `startLights`, `pushKeys`, and `music(sections)`, a
score from the film's own sections for `SK.film({sound})`.

**Measured on 2026-10-25** (local projects nemotron-8gb, frontier-race, video-race and their
-short versions):
- Nemotron 3.5 Bolt E4B on an RTX 3070 8 GB, llama.cpp b11856 prebuilt CUDA 12.8: off 89-93 tok/s
  on every prompt; DFlash math 251 (2.75x, 74% of guesses kept), code 156, chat 116; 3.6 / 5.4 GiB.
  Greedy text with the drafter differs slightly (llama.cpp #25618): compare speed, not words.
- Five flagships at effort high, 5 runs: all right every run; Sonnet 5.5 fastest on every task and
  tied with GPT-6.1 Sol for the smallest bill; Grok 4.7 thought 4-6 min on the hard question and
  ran up the biggest bill despite the lowest output price.
- Six video models, 36 jobs: Seedance 2.5 refused a dance prompt twice ("the output audio may
  contain sensitive information", unbilled) and made it with `generate_audio: false`; Veo 3.1 Fast
  once wrote KITTCUT; all six said the line; Grok Imagine Lite fastest and cheapest, Veo 3.1 13x it.

**Traps.** AAC at 192 kb/s overshot a clean -3.3 dBTP master of synthesised clicks by up to 7 dB:
these films master with `"master": {"lowpass": 15000, "tp": -3.5}` and encode at 256k. `python -I`
drops the script's folder from sys.path, so a tests file cannot import its `solution.py`: checks run
`-E -s`. Verify a brute-forced answer by hand and run the tests file against a reference solution
first (one expected value was wrong). A clip's placement only carries the keys `place()` copies:
`audio_lufs` was once dropped and the listen segment went silent. A reviewer (video-review skill)
said NOT YET on every first cut and was right each time: an unfair hook comparison, dead holds,
like-for-unlike bars, text under the next row's clips.

### The kit: what every film was drawing by hand (`sketch/kit.js`)

A module every studio film carries since 2026-10-01 (`film.CAPS["kit"]`, first in every look's
recipe): about sixty pieces that films of 2026-09-28..30 kept building from scratch, each drawn
crisp on the clean and collage looks and with the pen on crayon, in the ground's colours, and
each a pure function of t. The file's header comment is the API, and it is all the studio puts
in the system prompt (`agent.KIT_SECTION`; the code below `// studio: cut` stays in the film's
`engine/kit.js`). Run `python scripts/check-kit.py` after touching it: every piece the header
names is defined, the prompt carries the header and not the code, and the gallery
(`config/sketch/kit-example`, every piece on one clock, clean for 33 s then crayon) renders with
no page error.

**What is in it, and why each.** `studio/harvest.py` read 172 films and 234 Claude sessions of
those three days. 47% of Claude's composing time went into writing a film's picture the first
time and 15% into fixing it after the stills; only ~10% of what Claude wrote was code, the rest
working the design out. Seven agents then read the code of 69 films (one per distinct prompt)
and listed 1,476 hand-built components; the ones that recur across unrelated films are the kit:

| group | pieces | films that built their own |
|---|---|---|
| cues | `SK.cues` (every cue at once; a miss warns), `win`, `bump`, `typed`, `shake` | the cue table: 57 of 69 |
| entrances, marks | `SK.motion` / `place` / `layer`, `mark`, `arrow`, `circle`, `underline`, `strike`, `dimension` -- moved here from collage.js, so drawn and painted films have them | arrows hand-rolled in every drawn film that needed one |
| text | `label` (static, fitted), `measure`, `fit`, `para`, `title`, `pill`, `counter`, `fmt`, `checklist`, `cross`, `callout`, `quote`, `lowerThird` | pills 32, titles 28, counters 16, checklists 15, callouts 12 |
| data | `bars`, `chart`, `donut`, `units`, `meter`, `ring`, `steps`, `timeline`, `flow`, `stat` | meters 27, flows 22, steppers 10 (five ways in one batch) |
| screens | `window`, `phone`, `chat`, `cursor` + `cursorPath`, `ripple`, `button`, `field`, `toast`, `code`, `icon` (41 kinds) | cursors 29; four separate icon sets |
| brand | `logo`, `endCard`, `palette`, `contrast`, `readable` | logo plates and end cards in 8+ |
| light | `glow`, `particles`, `pulse`, `flash`, `dim`, `spotlight` | glows 21, particle systems 29 |
| scenes, camera | `pages` (slide push wipe iris whip fade cut), `shots` (paintings under their own camera, kept inside the picture), `breath`, `read` (a real page read under its own camera), `screen`, `safe` | SK.scene used by none: every collage film rebuilt the same page carousel; every painted film the same shot list |
| paths | `S.len`, `S.at`, `S.cut` | 5 films re-derived arc length |
| magic move | `magic`, `tokens`, `morph` (2026-11-28, below) | every explainer turned one picture into the next by fading out and popping in |

**Faces.** Crisp text defaults to Inter, which has no Cyrillic: the kit's font string falls back to
Sofia Sans, then Balsamiq Sans, so a Ukrainian label sets in a sans and not the browser's serif
(measured on the gallery, 2026-10-01). Code is IBM Plex Mono. The capability adds all four to the
manifest; `SK.KIT.font` / `SK.KIT.mono` change the defaults for a film.

**collage.js now needs it.** Its motion and marks are the kit's (a film's manifest says
`["kit", "collage"]`); the collage example renders pixel-identical before and after the move (six
stills, max difference 0). A film made before keeps its own engine copy, which still carries them.
A film from before capabilities keeps its look's old recipe (`Film.caps`), since its engine copy
has no kit.js.

**Proving it.** `studio/bakeoff/kit.json`: six real prompts of those days at 30 s, made by the
studio before the kit and with it. Results are in `docs/studio-speed.md`.

**`SK.read`: a real page, read** (2026-10-22). Research films show their sources -- a headline, a
filing, a post -- and the narrator reads lines off them. Every such film had written its own page
camera (the Starlink film's `pageCameras`, 50 lines), and the Anthropic IPO pilot still cut a
headline at the frame's edge while it was read and left a one-card table small in empty paper.
`SK.read(img, x, y, w, h, o)` is that camera once: at rest the page fills its window's width (94-97%,
a slow push and drift, never past the window's sides; `fit: 'whole'` sits it whole), and each
`focus` `{t, t1, at: [x, y, w, h], mark}` eases onto that box with all of it inside 86% of the
window's width and 72% of its height -- zooming no closer than `z` (2.6x the rest) or `sharp` (1.6
world units a picture px, where it would blur) -- marks it (underline, circle, highlighter box),
holds with a slow pull and eases back. The window is centred on the page where the page is the
bigger, so no edge of the page shows while it is read. The boxes come from the page tool's
`blocks`. The gallery's tenth page reads a made-up page (`doc_page.png`).

**`SK.magic`: one picture becomes the next** (2026-11-28). An explainer's beats are pictures that
turn into each other -- a sum into its answer, a price into its parts, bars into a pie -- and
every film made that turn as a fade out and a pop in, so the viewer had to find each thing again.
The idea is Keynote's Magic Move, Motion's layout animations and Manim's Transform; the code is
our own, a pure function of t like the rest. `SK.magic(layouts, o)` takes whole pictures in turn,
each `{t, items}` with items by key: a key in two layouts moves (numbers ease, colours blend,
point lists morph, changed words cross-fade), a key only in the new one arrives once the movers
are most of the way (words write on with `SK.txt`, so they boil on crayon; the rest pops), a key
only in the old one fades. `from` names what a new key comes from: several keys flying into one
merge, and it pops where they meet (3 + 4 becomes 7); one key giving several splits, shapes
coming out of it and words writing on in their places (words flying apart lie on each other on
the way). `SK.tokens` lays a line of words out as items keyed by their text, measured as `SK.txt`
draws them, so the same word in two lines glides; layouts that use it go in a function, run at the
first frame once the fonts are in (film.js runs before they load). `SK.morph(a, b, u)` resamples
two closed shapes to the same number of points, matches their winding and the start point that
travels least (both centred), and blends them: a circle becomes a heart without a twist.

Two rules came out of the bake-off and are in the header: never stagger things that move as one
(a pie mid-move tore apart), and anchor a shape where it is, not at a shared centre (four pie
slices anchored at the pie's centre gathered at one point on the way). In / out times run on the
film's clock (`SK.motion`), so a layout played on a scene's own clock (`show(t - t0)`) arrives and
leaves at the right moment. The gallery's eleventh page has a merge, a morph, a split and an eased
count in both looks; `check-kit.py` runs the rules under node (what moves, merges, splits,
arrives and leaves, and when; the morph's winding and start; every frame the same forwards and
backwards). Existing pieces are untouched: the gallery's old pages and both studio examples
render byte-identical with the new kit.js.

**Proving it: `scripts/sketch-ab.py`.** The same beat made both ways at the same length and
times, side by side: `python scripts/sketch-ab.py --set config/sketch/magic-bakeoff --out
temp/sketch-ab/magic` renders each `<beat>-before` / `<beat>-after` pair in
`config/sketch/magic-bakeoff/` (sum: three dots and four become seven; price: a $10 tag splits into
cost and margin and the words line up as the sentence; chart: bars stack into one column, the
column curls into a pie, the biggest slice steps out) and writes `<beat>-ab-vN.mp4` and a contact
sheet `<beat>-sheet-vN.png`, never overwriting an earlier N. The before films use today's engine
only (`SK.place` pops and fades, `SK.txt` write-ons), drawing the same shapes and words at the
same layouts and times. `--plan` renders nothing.

The glitch reader is told about it twice: probe.js now records the film's large pictures (`p`:
upload*, web_*, pic_*, 900 px or more, not a logo, what shows of each on the frame), and
`motion._small_pictures` notes the largest picture on screen when it is under 42% of the frame's
width and 55% of its height for 2 s or more ("upload4 ... shown at most 34% of the frame wide");
`studio/prompts/review.md` says a page shown to be read counts as words the story needs, so too
small to read or its read line cut by the edge is a must, and that a photograph of a person shown
small is not a fault.

### Harvest: reading the films back (`studio/harvest.py`)

The studio keeps every film's folder and its Claude transcript; until 2026-10-01 nothing read them,
so nothing films re-invented ever became a library piece (`outputs/engine.diff` -- "the curator's
raw material" -- was empty on all but one film, and that one was an artefact). `harvest.py` is the
reading, meant to be run every few days:

```powershell
python studio/harvest.py --plan --since 2026-09-28       # where the films are, how many
python studio/harvest.py --pull --since 2026-09-28       # code + session digests -> temp/harvest/<since>/
python studio/harvest.py --report temp/harvest/2026-09-28   # time split, tool errors, re-written helpers, kit use
python studio/harvest.py --pace temp/harvest/2026-09-28 --write   # each voice's real pace -> config/sketch/voice-pace.json
python studio/harvest.py --timelines temp/harvest/2026-09-28      # one readable timeline per session
```

`--pull` streams itself to the VM's python3 and digests there (a day's transcripts are ~200 MB,
mostly the stills Claude looked at; the digest ~2%), then reads this machine's STUDIO_HOME and
every bakeoff home (a bakeoff film's session is in `~/.claude/projects` under its folder's mangled
path). `--report` measures time by Claude's *replies* -- from the answer a reply answers until its
last call -- and names each by the most telling call it makes (code, narration, sound, pictures,
look, read), so a 7-minute think before film.js counts as building the picture, not as "planning".
A template's remakes count as one prompt, and imported films are left out of the helper search.
The reading pass that found the kit gave agents `studio/harvest/inventory.md` (what each film
builds) and `studio/harvest/process.md` (where each session's time went); the `video-sketch` skill's
"Harvest" section is the procedure.

### Collage films: cut-outs and mixed media (`sketch/collage.js`)

A collage film animates pictures cut out of paper rather than whole painted scenes: each
picture is one object (an engraving, a product photograph) with a transparent background and a
white scissor-cut border, pinned onto coloured sheets with torn edges, and the motion design is
everything around it -- display type, tape labels, rubber stamps, marker arrows, ransom-note
letters, halftone dots, a running timeline. `SK.setStyle('collage')` turns it on; the pieces are
`sketch/collage.js`, an engine module: the manifest's `"modules": ["kit", "collage"]` has the bundler
load it after engine.js, props.js and the kit (whose motion and marks it uses), so film.js can override any piece (the film's engine
copy of it when it has one, `sketch/collage.js` otherwise). A film that does not ask for it
does not carry it.

**Why it exists.** On 2026-09-28 a Runway employee (@notiansans, status 2104676565829505527)
posted a 60 s "newspaper cutout / mixed media" history of ice cream made by Opus 5.5 with the
Runway MCP, prompt verbatim: *Create a [60 second] motion graphic explainer video about [the
history of ice cream from the inception, to present day]. All of the visual images should be
handled by Runway, and all the motion graphics elements and animations should be handled by
you. The art style should be [newspaper cutout / mixed media aesthetic] with a high degree of
polish.* Measured off the post (1440 frames, 24 fps, 1080p): ten chapters of about 5 s, one per
narration line (136 words over a swing groove, visuals cued to words); 18-20 cut-outs, each with
a white scissor-cut border and a paper shadow; every piece shifts by a pixel or so on every
second frame (frame differences alternate ~1 and 4-14 grey levels) and the grain re-rolls at
12 fps -- stop motion on twos. Runway's hosted MCP (`https://mcp.runwayml.com/mcp`, OAuth,
Pro/Max plans) lists `generate_image`, `remove_image_background`, `generate_speech` and
`generate_music`, which is every asset in the film; the post does not say what rendered it.
Everything else in it was already this engine's: the page is code, frames are a pure function
of t, the voice is timed word by word. What was missing -- pictures as cut-outs, the collage
pieces, print typefaces and the 12 fps nudge -- is this section.

**The pieces.** Every one takes `in` / `out` specs `{t, type, d, from, dist, spin}`, `rot`,
`s`, `alpha`, `nudge` (0 for none), and draws centred on its x, y:

| piece | what | notable options |
|---|---|---|
| `SK.cutout(name, x, y, w)` | a cut-out picture with its paper shadow | `shadow` (fractions of its long side), `flip` |
| `SK.sheet(x, y, w, h)` | a sheet of paper; torn sides show a white fibre rim | `col`, `edges` ('tblr', '' for cut), `amp`, `rim`, `tex`, `light`, `seed` |
| `SK.tape(text, x, y)` | a strip of paper or tape carrying words; returns {w, h} | `font`, `size`, `col`, `ink` (reads on col by default), `ends` (cut, torn, zig), `distress` |
| `SK.headline(text, x, y)` | display type in one piece | `font`, `size`, `italic`, `ls`, `align`, `distress` (letterpress), `stroke`, `maxW` |
| `SK.stamp(x, y)` | a rubber stamp printed in ink (multiply) | `shape` (circle, rect), `text`, `top`/`bottom` (round the ring), `col`, `t` (its hit) |
| `SK.burst(x, y, r)`, `SK.disc` | a starburst; a hand-cut paper circle | `spikes`, `inner`, `col`, `spin` |
| `SK.halftone(x, y, w, h)` | printed dots fading away from a side or corner | `from`, `step`, `max`, `pow`, `angle` |
| `SK.ransom(text, x, y)` | letters cut from different pages, landing in turn | `size`, `fonts`, `cols`, `stagger` |
| `SK.mark(pts)`, `SK.arrow(x1, y1, x2, y2)` | a marker line drawn on | `in.d`, `col`, `w`, `head`, `bow` |
| `SK.maskingTape(x, y, w)` | translucent masking tape with torn ends | `rot` |
| `SK.newsprint()` | a newspaper page behind everything | `text`, `heads`, `headEvery`, `cols`, `size`, `ink` |
| `SK.layer(o, fn)` | a group: everything fn draws moves, enters and leaves together | `w`, `h` (for a wipe), `steps` |

`SK.motion(o, t)` is the state behind every entrance, `SK.place(o, w, h, fn)` draws in an
element's own frame, `SK.step(t)` holds t on a 12 fps clock, `SK.nudge(seed)` is the per-piece
shake. Entrance types: `pop` (overshooting scale and a turn), `grow`, `drop` (falls onto the
page and settles), `slap` (a label slapped down), `thump` (a stamp), `slide` (a sheet from a
side, landing with no overshoot), `wipe` (revealed from a side), `rise`, `fade`, `none`.

**The stop-motion feel is the style, not the film.** Under `collage` every piece is nudged
(~1 px, ~0.2 degrees) twelve times a second, entrances run on the same 12 fps clock (a layer
with `steps: 0` moves smoothly: a full-width sheet stepped at 12 fps jumps 240 px a frame), the
grain re-rolls at 12 fps (`style.grainFps`) and there is no handheld camera. Render at 24 fps,
like the reference; it also halves the frames against 60.

**Cut-outs** are painted by `sketch-paint.py` (see above): `"cutout": true` on an image, the
block's `"cutouts"` for the model, quality, border and cut. The default model,
`openai/gpt-image-2.5-flare`, is asked for `background: transparent` because OpenRouter's
catalogue lists it; any model without it is asked for a white ground, keyed off it
(`matte_white`: the near-white region connected to the picture's edge), and the paper border
covers any hole the key leaves where the subject's own white touched the ground. Then specks
under 1.5% of the subject are dropped, the subject is trimmed and scaled to 1024 px, and a
border of `border` px is cut round it: the mask dilated by the border, closed over notches up
to ~5 borders wide (scissors do not follow every notch) and simplified to straight snips
(`approxPolyDP`) for `scissor`, or left smooth for `round`. Saved as WebP with alpha: 70-340 KB
each, against 1.1-1.8 MB for the PNG the model sends.

Measured (2026-09-28): 17 cut-outs for the example film at medium quality, $0.197 in all
($0.0107-0.0137 each), 78 s of wall clock four at a time; one repaint $0.011. Tested both ways
on three subjects (an engraved freezer, a photographed cone, an engraved portrait): Flare's
alpha and Muse-on-white keyed by `matte_white` both came out clean enough that the border hid
any difference. Flare takes 16 reference pictures; Muse (which was thought then to take none:
it takes 8, `UNLISTED_REFS`) has the most detail per dollar. One cut-out of 17 came back with a white paper shape painted behind it (an engraving
of barley); "drawn alone with nothing behind it" in the prompt fixed it.

**Fonts** (`fonts/SOURCES.md`): Abril Fatface (headlines), UnifrakturMaguntia (mastheads),
Oswald (labels), Old Standard TT (body, datelines, with an italic), Playfair Display (italic
kickers, heavy display in Cyrillic), Courier Prime (typewriter), with Anton and Caveat already
here. Only Oswald, Old Standard TT and Playfair Display carry Cyrillic. A manifest font entry
takes `"style": "italic"` for an italic face of a family.

**Performance.** Each sheet, sticker, stamp, burst, dot field and label is drawn once per render
chunk into an offscreen canvas with its shadow baked in; a frame is then a few dozen
`drawImage` calls. The 66 s example (1584 frames) renders in 24-28 s with six browsers
encoding in the browser (57-67 fps) on the laptop; a round of ten review stills takes ~8 s.

**The example**, `config/sketch/collage-example/` (made as the local project
`collage-paperwork` and copied in): "A Brief History of Paperwork", 66 s, eleven
narration lines (Gemini 3.1 Flash TTS, Charon, $0.07), 17 cut-outs, ten scenes, a timeline
ruler, a swing score from a chord chart (`score.py`) and 109 sound cues computed from the word
times (`sfx.py`). `film.js` is ~320 lines: a `scene(t0, from, draw)` per sheet, drawn inside
one sliding `SK.layer`, older scenes first. Built in one evening together with the pieces
themselves; the review rounds are in the project journal.

**The studio makes them too** (`studio/looks/collage.md`, the third look). Given the Runway
post's own prompt, 60 s, the studio (Opus 5.5, CLI, 2026-09-28) planned ten pages, chose one
medium for all 17 cut-outs ("hand-tinted antique copperplate engraving", none repainted, $0.20),
and invented its own furniture with the pieces: a newspaper header and footer on every page, a
flip counter of years, a code-drawn thermometer that falls to -21 C as "ICE + SALT" lands, a "?"
burst that turns into the waffle cone. 21 minutes from prompt to MP4 (Claude 20.3, render 1.0),
43 turns, Claude $4.43 at API prices, voice $0.11, -14.0 LUFS. It recorded the narration four
times to fit (Gemini's pace again) and once asked the drum kit for a `crash` it does not have;
`validate.py` now names an unknown drum before the soundtrack is rendered.

**Made to sell (2026-09-29).** Four changes before the look is offered:
- **Cyrillic.** Abril Fatface, Anton, Courier Prime and UnifrakturMaguntia have no Cyrillic
  (fontTools over the Ukrainian alphabet), and the pieces default to Abril, so a Ukrainian
  headline fell back to a system face. `SK.face(family, wt, text)` now sets a line with
  Cyrillic letters in a stand-in from `SK.NO_CYRILLIC` -- Playfair Display 900, Oswald 700,
  Old Standard TT 700, IBM Plex Mono (added) -- in every piece: headline, tape, ransom,
  stamp, newsprint. `check-sketch` holds the table to the font files. `SK.txt` and a film's
  own canvas text do not swap: the brief says to give them a face that has the letters.
- **The clock at 30 fps.** 12 ticks a second hold 2 frames then 3 at 30 fps (a Free film).
  `SK.stepFps(want)` picks the rate nearest 12 that divides the frame rate being rendered
  (`SK.FPS`, which the player sets for `?export` and `?encode`): 12 at 24 and 60 fps, 10 at
  30. Stills, which have no rate, keep 12.
- **Less newspaper.** The only collage example is a newspaper, so the studio's copy of it
  (`agent._reference`) leaves out what is marked `// studio: cut` ... `// studio: end cut`:
  the "Daily Form" front page and closing page, the newsprint under every page, and three
  of the ten pages. The collage prompt went from 196 KB to 189 KB.
- **Variety.** A collage film records its cut-outs' medium (paint.json `style`), the print
  faces its code names most and whether a newspaper page lies under it; the next collage
  films are told (`recent_note`: "print faces", "a newspaper page under the film: n of the
  last m"), as drawn films are told their grounds.

Traps, each found on the example:
- **A sheet that overshoots bares the page under it** (the first slide bounced 4.5%, 90 px on a
  full-width sheet, and showed the title page at the edge): slides land with no overshoot now.
- **A payoff on a line's last word gets covered** by the next sheet. Start a sheet 0.15 s before
  its line, let a page arrive composed (label, title, main picture ride in on the sheet) and
  land only details on words, and move a big reveal to an earlier word.
- **Text on a card must shake with the card**: the card is its own `SK.layer({nudge: 1})`
  and what is written on it takes `nudge: 0`, or the words drift across the paper.
- **Gemini narration ran 24% longer than `--plan`'s 2.6 words a second** (140 words: 72 s, not
  58 s); a "brisk" style note barely moved it. Budget ~1.9 words a second.

### Talking heads: photos that speak (`sketch/heads.js`, `head-rig.py`)

A photo of a person becomes a character who talks in the film: the head cut out of the photo
and stuck on a drawn body (a bobble-head), a cut-out whose chin drops like a puppet's, a
ventriloquist's dummy, a head whose top lifts off like a lid (South Park's Canadians), or the
whole photo -- a newspaper picture, a painting in a frame -- where only the mouth moves (the
Clutch Cargo / Painty the Pirate trick). Several speakers in one film each get their own voice,
and each mouth moves only on its own lines. No video model is involved: the photo is measured
once on the CPU, and the engine animates it as a pure function of t like everything else.

```powershell
python scripts/head-rig.py --fetch-models                                   # once per machine
python scripts/head-rig.py --manifest projects/<id>/sketch.json --list     # which rigs would be built
python scripts/head-rig.py --manifest projects/<id>/sketch.json --sheet    # build + a proof sheet each
python scripts/sketch-vo.py --manifest projects/<id>/sketch.json           # "cast" + "who": one voice each
python scripts/sketch-render.py --manifest projects/<id>/sketch.json --stills 1,3 --sheet
```

**The rig** (`head-rig.py`, a folder per photo under `rigs/<name>/`, rebuilt only when the
photo or `RIG_VERSION` changes): OpenCV's YuNet finds the face -- small ones in big frames too,
which MediaPipe's own detector missed on a 1905 glass plate -- then a square crop 3.1 faces wide
goes through MediaPipe's face landmarker (478 points) and its multiclass selfie segmenter (hair,
face skin, body skin, clothes, other, background). The head is hair + face skin + things worn,
kept only where it touches the face, only inside a head-shaped ellipse (a grey studio wall and a
painted backdrop were both called hair and joined the head until then), cut at the jaw line
(carried outwards and *down* past the jaw angles: level, it took the ears off), holes filled and
the edge snapped to the photo's own edges by a guided filter. `rig.json` holds, in the photo's
pixels: the face outline, the lips (inner and outer, upper and lower), lids, brows, irises, the
face's own axes (`right`, `down`: the face may be tilted), the jaw piece each rigid mouth moves,
the flap's cut (from the mouth corners out to the silhouette's edge, measured on the mask), and a
mesh: the 468 face points plus a still ring round the face, Delaunay-triangulated, with the
inner mouth left as a hole, and per point how far it follows the jaw (`wj`), the upper lip's
lift (`wu`), the lips spreading (`wc`) and a blink (`b`). ~1-2 s a photo on the laptop CPU.

A photo of several people is several rigs: `"face": n` counts the photo's people left to right
(faces at least a third the area of the biggest; a passer-by or a face on a poster is not one
of them), so two founders photographed together are `"face": 0` and `"face": 1`. The rig says
how many there were, and warns (`warnings` in rig.json, printed by the build) about a face
turned from the camera (the nose over 45% of the half-face off centre: a mouth moved on it reads
best small or as a puppet's; on the Curies' 1904 lab photo Marie, looking down at her work,
measured 149%) and about a head the photo cuts off (a cut-out of it has a straight edge there).

Runtime: MediaPipe 1.0.1's wheel asks for `opencv-contrib-python`, which would fight the venv's
`opencv-python` over the one `cv2` (and `setup-python.ps1`'s pip-check repair would install it),
so `--fetch-models` installs it `--no-deps` into `models/heads/py/`, beside its two models
(`face_landmarker.task`, `selfie_multiclass_256x256.tflite`, both Apache-2.0), and only
head-rig.py puts that folder on `sys.path`. Its vision package imports matplotlib for drawing
helpers never called here; a missing matplotlib is stood in for.

**The voices.** `vo.cast` names each speaker's voice, laid over the film's own, and each line
says who speaks it (`sketch-vo.py`):

```json
"vo": {"tts": "gemini", "voice": "Kore",
       "cast": {"alex": {"voice": "Puck"}, "ada": {"voice": "Kore", "style": "dry, amused"}},
       "lines": [{"who": "alex", "text": "..."}, {"who": "ada", "text": "..."}, {"text": "narrator"}]}
```

A speaker is one of the film's people (`p1`...) or a character of its project's cast, drawn or
painted (`studio/validate.py` `_vo`, from `_cast_of`): a series' storyteller can speak in her own
voice while the narrator keeps his, and an approved voice line is matched in the voice of the
line's own speaker. Only a film's heads and actors have mouths (`SK.talk`); a character's
lines carry its `who` and move none.

Every cast voice is checked before anything is spent; a speaker's voice is part of its lines'
cache key (the narrator's lines keep theirs, so an existing film re-renders nothing); a Gemini
refusal in a film with a cast takes the backup voice by the speaker's label (the film's takes
are several people's, so their measured pitch means nothing). The timeline keeps each line's
`who`.

**The mouth** (`scripts/_heads.py`, at bundle time, cached by the line's audio): every voice-over
line gets its speaker and a 50 Hz mouth track measured from its own audio -- `o`, the speech
band's (250-3500 Hz) loudness on a scale set by the line's own loud parts (a quiet voice opens
as wide as a loud one), shut where the voice stops and on the m/b/p that are quiet in that band;
`w`, the share above 1.8 kHz against below 900 Hz (spread lips on "ee" and "s", rounded on "oo"),
opening faster than it closes, 80 ms ahead of the sound. Measured on edge voices: open ~60% of
the way mid-speech, 3-4 openings a second, which is the syllable rate. `SK.talk(who, t)` reads
it; `SK.speaker(t)` says who is talking.

**Measured against a real mouth** (`mouth-bench.py`: the real lip gap on every frame of a video
of somebody talking, against the track made from that video's own audio). On two phone takes
of a man talking to camera (claude-demo, 83 s): the whole signals barely correlate (r 0.0-0.1),
because a real mouth also opens to breathe before a sentence and holds open between words,
which no sound shows; over the syllable band (2-8 Hz) r peaks at 0.20-0.23 with the real mouth
80-140 ms ahead of its sound. The first lead, 40 ms, was late by that much; at 80 ms the frontal
take is in step and the other within 60 ms. What this says: the mouth opens and shuts on the
syllables, at the right moments -- it does not shape the vowels, and a photo made to talk this
way reads as a puppet or a talking painting, not as the person. `--sweep` prices the track's
other knobs (range, curve, attack, release) on the same footage; none moved r by more than 0.03.

**Drawing** (`SK.head(name, x, y, h, o)`, the module added by itself when a manifest names
"heads"): `x, y` is the middle of the face (hairline to chin), `h` its height; `SK.headBox`
gives the whole head's box (hair included) to lay heads out with. `style`: `cutout` (with a
paper edge and a shadow), `photo` (`crop` in face heights), `bobble` (a body drawn in the film's
own pen under the chin, the head on a spring: it nods on each of its speaker's words). `mouth`:
`warp` (the photo's own lips part and its jaw drops through the mesh; the dark of the mouth,
teeth lit like the face and a tongue drawn under it), `chin` (a puppet's chin drops between the
mouth corners), `dummy` (the same with the slits drawn), `muppet` (the whole lower face drops),
`flap` (the top of the head lifts off), `none`. `tone`: `color`, `mono`, `sepia`, `news`
(halftone dots on a 45-degree screen sized to the face). Eyes blink on a clock seeded by the
rig's name; a collage film's mouths move on its 12 fps clock and nudge with its pieces.

Traps, each found on the test footage:
- **A mesh triangle bridging the lips** smears lip across the open mouth and hides the teeth
  (seen on a 3/4 painted face): every lip ring counts, not just the inner one -- no triangle may
  join a point that stays with the skull to one that goes with the jaw between the corners.
- **A rigid jaw cut into two complementary pieces leaves a seam** (both pieces' anti-aliased
  edges let the background through): draw the whole picture, the dark over the gap, then the
  jaw piece on top.
- **Nearly shut, a rigid jaw is a red scar**: below 14% open it stays shut.
- **Levels from the whole picture print a backlit face black** in `news` and `mono`: they are
  taken from the face's own box.
- **A white teeth band glows in a dim photo**: teeth take the face's skin colour, lightened.

**Characters drawn from the photo** (`"look"` on a head, `scripts/_toon.py`,
`config/heads/looks.json`). The owner's verdict on the first round (2026-09-30): the photo that
talks and the photoreal models look cringe; the drawn looks are the product. So a head can be
the person *redrawn*: `"heads": {"alex": {"photo": "sources/alex.png", "look": "brick"}}`. An
image model (gpt-image-2.5-flare through OpenRouter, the photo -- cropped to that person, head and
shoulders -- as its reference) draws the character, then draws it four more times with one change
each: the mouth a little open ("eh"), open ("ah"), rounded ("oo"), and the eyes shut. The edits
come back aligned to within half a pixel (phase correlation over 15 pairs: 0.1-0.4 px), so only
what changed is kept: MediaPipe's landmarks on the drawn character place a window round the mouth
(or each eye), the change inside it, joined to an ellipse there, grown and feathered, becomes a
patch. The film draws the character and lays the mouth the voice asks for over it -- shut under
15% open, "oo" when the lips round, "eh" under half open, "ah" above -- changing on twos (12 a
second) like stop-motion replacement mouths, and the blink patch on the rig's blink clock.
Looks: `brick` (a toy brick minifigure), `blocky` (a voxel game character), `newspaper` (a
stipple "hedcut"), `caricature`, `clay`. Prompts name objects, never trademarks (check-sketch).

Measured on three people (a phone frame, a NASA portrait, a 1905 glass plate) and a painting:
likeness held in every look; the landmarker found the face on 12 of 15 drawn characters as drawn
and on the stipple portraits once their dots are blurred into tones; every mouth patch and blink
landed. A character costs five pictures, **$0.11** (0.022 each), 30-60 s; everything is cached by
photo, prompt and model, so a rebuild is free. The picture is cropped to the character's outline
(it comes with wide empty margins) so `SK.headBox` lays it out by what is visible.

Traps: **the photo leaves the machine** (to the image model) -- the one step in talking heads that
does; **OpenAI's safety filter refuses some pictures, not repeatably**: an edit refused once was
drawn on the next try (so a refusal is retried twice), but the 1840 Lovelace portrait (bare
shoulders) was refused as a toy brick figure four times in a row while two photographs went
through; the build names the head it could not make and carries on with the rest. A picture the
model redraws whole (a stipple portrait re-stipples everywhere) still swaps cleanly, because only
the window round the mouth is ever taken from the edit. Search the change globally and a stipple
portrait's noise wins: the first cut put one mouth in an image corner.

**The example**, `config/sketch/heads-example/`: "The Brothers Speak", 9.5 s, a 1903 front page
(collage) whose two public-domain photos of Wilbur and Orville Wright talk in halftone, one
voice each (edge, free), a stamp on "seconds" from `sfx.py`. `wilbur.landmarks.json` is the
face measured once from its photo: `check-sketch.py` tests the cuts, the mouth hole and the
blink against it without MediaPipe. A 13 s six-style test on a phone frame and a painting took
27 s to render at 30 fps on the laptop; ten review stills ~5 s.

**In the studio** (kitcut.ai's "Add a person"): a film request may carry `people` (up to
`film.MAX_PEOPLE` = 4 image uploads, each with an optional name) and `character_style` (`auto` or
one of `config/heads/looks.json` `"studio"` -- the thirteen drawn looks, in the site's order; the
toy-brick and voxel ones stay for local films). `Film.create` copies each photo to
`inputs/person<i>.<ext>`, writes it into the manifest's `heads` as `p1..p4` (and `images`, the
fallback), and adds the `people` capability (`film.CAPS`): the `heads` engine module and
`studio/people.md` in the brief, so a film without people keeps a byte-identical prompt. `auto`
is the look's nearest style (`film.PEOPLE_AUTO`: crayon, watercolour, paper cut-out). The
characters are drawn in the background as the film starts (`agent.draw_people`: `head-rig.py
--jobs 4`, one person refused is tried once more as a sticker), into `rigs/ready.json`; the
picture tools wait for it (up to 7 minutes, off the film's clock) and tell Claude, once, who could
not be drawn -- that person is shown with `SK.image` instead. Claude reads the photos, writes
`vo.json` with a `cast` voice per person and `who` on their lines (`validate.py` checks both), and
places them with `SK.head`. Spend is `rigs/spend.jsonl`, counted by `agent.price`. `/api/limits`
publishes `people` (count, styles, auto, name length); the site holds its list to it. Measured on
a 20 s film with two people (a phone frame and the 1840 Lovelace painting, crayon): both drawn in
parallel before Claude needed them, $0.22 of pictures, 38 turns, 15.5 minutes in all.

The site's style tiles are cut from the thirteen-looks film with `speaker-loops.py`: each
speaker's own line, cropped square and looped, silent, with a poster frame. `--cycle <name>`
makes the "Add a person" tile's one loop instead: every style talking for `--step` (1.95 s) and
dissolving into the next over `--fade` (0.35 s), the last back into the first, trimmed so the
loop point falls between two identical frames (25 s, 246 KB for thirteen). Each window is one
step plus one dissolve and must end `--clear` (0.45 s) before the film's next line, when the next
character arrives -- `--list` names any that would not (`--trim-in 0.2` fits all thirteen).

```powershell
python scripts/speaker-loops.py --page <film>.html --video <film>.mp4 --outdir <site>/people `
    --crop 960,450,720 --size 200 --only crayon,papercut,news --rename news=newspaper --list
python scripts/speaker-loops.py --page <film>.html --video <film>.mp4 --outdir <site>/people `
    --cycle cycle --trim-in 0.2 --only crayon,papercut,news,woodcut,watercolour,popart,courtroom,chalk,sticker,felt,knit,peg,sock
```

### Actors: characters an image model draws, animated by swapping pieces (`actor-pack.py`, `sketch/actors.js`)

A character designed by an image model, played in a sketch film like a paper cut-out puppet: the
model draws the figure once and then redraws *that picture* with one change at a time -- each face
it pulls, each mouth shape on the faces that talk, a blink, each pose -- and the film swaps those
pieces, its mouth moved by its own voice. The look is the model's own (texture, shading,
painting); what it cannot do is anything nobody drew (a walk cycle, a new angle), so the pack
draws the moves a film keeps needing up front. A character drawn in code (`sketch/props.js`, a
film's `cast/*.js`) is the other road: any pose, at the price of a simpler look.

```powershell
python scripts/actor-pack.py --spec projects/<id>/actors/enrique.json --plan        # what it needs, what it costs
python scripts/actor-pack.py --spec projects/<id>/actors/enrique.json               # 3 candidates -> design/sheet.jpg, then stops
#   set "pick": 1 in the spec (the one to keep), then:
python scripts/actor-pack.py --spec projects/<id>/actors/enrique.json --cap 3 --jobs 6
python scripts/actor-pack.py --spec projects/<id>/actors/enrique.json --retake face:angry
python scripts/actor-pack.py --spec projects/<id>/actors/enrique.json --pack-only   # re-cut, free
python scripts/check-actors.py                                                      # the self-test
```

**The spec** names the character (`name`, `describe`) and overrides any default in
`config/actors/defaults.json`, where every prompt lives: the look (`look`: explainer, storybook,
editorial, papercut; or `style`), the model, the faces, which faces talk, the mouth shapes, the
poses, the gates. `faces`, `talk` and `poses` take default names or `{name: "the change"}` for
new ones (Enrique's poses say which hand holds the paddle). `design` starts from a picture already
made instead of drawing candidates. The pack is written beside the spec in `<name>/`.

**Animals, and a character already drawn** (2026-11-19, for the Warriors cats on KitCut).
- `"body": "animal"` takes the defaults' `bodies.animal`. The front figure sits upright and faces
  the viewer, so its head is the top of the figure as a person's is (`head` 0.40), and the same
  cutting, gates and face laying work. Its own prompts never mention hands, shoes or clothes, and
  its poses stand, walk, crouch and lie on four legs. A spec can still name its own poses.
- `"reference": "<picture>"` (or a list): the candidates are drawn after it, such as a cast
  sheet or a crop from the comic, so the actor is that character and not one the model invents.
  It goes into the candidates' fingerprint, so a new reference draws new candidates.
- Rusty, with 5 faces, 2 talking faces and 3 poses, plans at about $1.08 (21 pictures), up to
  $2.04 with retakes. No animal pack had been drawn when this was written.

**What it draws** (Enrique, 2026-10-17: 45 pieces, 4 min 19 s, $1.13 with the three design
candidates, at $0.023 a picture): the base; 8 faces; 4 mouths (small, open, round, wide) and a
blink on each of the 4 talking faces; 10 poses; and for each pose whose head has turned, mouths
and a blink of its own. A face or a mouth is redrawn from the picture it changes (a happy mouth
from the happy face), so the pieces stack: base, then face patch, then mouth patch, then blink.

**The gate.** Every redraw is laid back on its source -- a phase-correlation shift, and an ECC
affine refined from it on everything but the head (MAI's redraws come back 2.5 % larger and moved
16 px, Grok's ~1 % larger) -- and whichever fit leaves less change outside the head is kept.
*Drift* is that change outside the head as a share of the figure's area; the head is the top 30 %
of the figure (`head`), found from the base alone so a redraw cannot widen its own allowance.
Over the gate (2.5 % for a face, 1.5 % for a mouth, 1.2 % for a blink) the redraw is drawn again,
up to `retakes` times, and the steadiest kept. Enrique's 35 gated redraws all came back at
0.0-0.3 % on the first try.

**Redraws are asked for on white, never transparent.** Only the base is drawn on a transparent
background (where the model has one). Measured on gpt-image-2.5-sunburst: half the transparent
*redraws* came back with a cloudy half-transparent halo round the figure (drift 40-160 %, every
retake wasted), while the same redraws on white, from the base laid on white, keyed off cleanly at
0.0-0.3 %. Changes are compared on white for the same reason: the base's alpha is the model's and a
redraw's is keyed, and comparing those counts antialiasing as change.

**Poses** keep their own feet and are scaled so the head matches the base's (template matching
over 0.8-1.25x). Where the base's head is found in a pose with a score of 0.8 or more, the pose
looks out of the picture and the front faces, mouths and blinks are laid on it (`face_at`);
otherwise it is "turned" and gets `pose_mouths` (open, round) and a blink drawn from it. A pose
whose colours are unlike the base's (`same` < 0.6) is warned about: the model drew somebody else.

**Which model** (padel-tactics `films/05-history/character/ai/README.md`, the same brief through
seven models, drift on face edits): gemini-3-pro-image 0.4-0.9 % at $0.136 a picture (no
transparency), gpt-image-2.5-sunburst 0.4-1.8 % at $0.019 (real alpha: the default),
mai-image-2.6 0.2-1.7 % once fitted, grok-imagine-image-2.0 0.2-1.2 % once fitted but 57 s a
picture, gpt-image-2.5-flare 0.9-3.5 %, gemini-3.1-flash-image 1.5-3.4 %, muse-image unusable
(it takes no reference: a different character every picture). FLUX 3, Seedream 5, Qwen Image 3
and Recraft 4.1 were refused by that OpenRouter account's allowed providers.

**The pack** (`pack.json`, `PACK_VERSION` 1, and `atlas-<n>.webp`, 4096 px pages, WebP q92 with
alpha: Enrique is one 4085x3594 page, 1.4 MB): `figure` {w, h, feet, height, head} in pack pixels
(the figure is scaled to `pack.height`, 1400 px, enough for a 2x close-up at 1080p); `pieces`
{id: page, sx, sy, w, h}; `faces` {name: piece, x, y, mouths {shape: piece, x, y}, blink};
`poses` {name: piece, w, h, feet, face_at | mouths, blink}; `report` (each piece's drift and fit).
`check.jpg` puts every face, mouth, blink and pose together the way the player will, labelled with
its drift: look at it before using a pack. `state.json` keeps what each picture was drawn from
(model, prompt, reference), so a rerun draws only what changed and `--retake` draws one again.

**In a film**: `"actors": {"enrique": "actors/enrique"}` in the manifest (the pack's folder).
sketch-render inlines `SK.ACTORS` and the atlas pages (`SK.IMG['actor:<name>:<n>']`), loads
`sketch/heads.js` (for `SK.talk`) and `sketch/actors.js`, and gives every voice line its speaker
and mouth track as for talking heads (a line's `who`, `vo.cast`) -- with one difference: a line
with no `who` is never given to a film's only actor, as it is to its only head. An actor is a
character in a narrated film, and the first test film moved Enrique's mouth on the narrator's line
because of that fallback (2026-10-18). Then
`SK.actor(name, x, y, h, {face, pose, mouth, who, blink, flip, tilt, squash, steps, alpha})`
draws it standing on x, y, the figure h tall; it returns its box and its head's box.
The mouth is chosen on twos from the voice: shut under 0.15 open, round when the voice is
puckered (`wide` < -0.3), wide when it is spread and open, small under half open, else open. The
blink runs on a clock seeded by the name. A face that has no mouths (laugh, shocked) holds while
its speaker talks: cue it between lines. `padel-tactics/films/05-history/actor-test/` is an
18-second example (five lines, a narrator's line that leaves his mouth shut, a face and a pose on
each cue word): 61 s to render on a CPU.

`pack.json` carries `about` (the spec's `describe`) and each pose's own words, for whoever writes
the film -- the studio hands them to Claude.

**In the studio (kitcut.ai)**: an actor belongs to a **project**, like its pictures, and is put
in by hand -- no film makes one, and the site has no button for it yet:

```bash
bash studio/deploy/ops.sh actor-put <p-id> <pack folder> [--dry-run] [--replace] [--name N] [--about TEXT]
bash studio/deploy/ops.sh actors <p-id> [--remove <name>]
```

`studio/actor_put.py` (what those run on the VM) takes `pack.json`, the atlas pages and
`check.jpg` -- never the raw pictures or the spend log -- after `library.read_pack` has checked
that every piece its faces and poses name is on a page it holds, that its pages are its own, and
that the whole is under 32 MB (a project holds 4). It finds the project's library off one of its
episodes, so a project needs one finished episode first. Each next episode
(`library._seed_actors`) gets the pack in `actors/<name>/`, the manifest's `"actors"`, the
`actors` capability (`film.CAPS`: `heads.js` and `actors.js` in its engine copy), a line per
actor in the first message (who it is, its sheet, its faces, which it speaks in, its poses and
which are turned) and `studio/actors.md` in its system prompt -- which only a film with actors
carries, so every other film's prompt is byte for byte what it was. Claude may Read the pack and
never write it. `studio/test_actors.py` holds all of it, a render included.

**Not yet**: `sketch/thumb.js` does not see actors when it looks for a thumbnail's pictures, and a
person cannot add an actor from the site or the MCP (only an operator can, above).

### Sketch Studio: a prompt box that makes a short film (`studio/`)

A prompt-to-film web app on this engine, set up with `pip install -r requirements-studio.txt`:

- `python studio/server.py` (or `studio\serve.ps1`, with a public tunnel) serves a page on
  127.0.0.1:8765 with one prompt box and a JSON API; the public site is create.kitcut.ai.
- Claude (always Opus 5.5, `MODEL` in `agent.py`), through the Claude Agent SDK, writes the
  narration, `film.js`, `score.json` and `sfx.json` (and for the painted look, the paintings),
  reviews its own stills, and the studio renders the MP4.
- **Several films are made at once, each in a sandbox of its own**: a folder per film under
  `STUDIO_HOME` (its own engine copy, its own Claude session, no shell -- the pipeline is the
  studio's typed tools), a scheduler for the machine (Claude sessions, browsers, CPU), secrets kept
  out of every process that does not need them, an offline renderer the film's code cannot reach
  out of, and every step in a Windows Job Object. The server runs from a release snapshot
  (`studio/release.py`), so edits in the working tree never reach a film being made.
- `python studio/agent.py "<idea>"` does the same from the command line, `--smoke` checks the
  key, and `--auth login` runs on this machine's Claude Code login instead.
- **The live preview** (a film sent with `X-Preview: 1`, which the site sends with every film
  that has its player for it; films without it are made as before): once the narration is recorded, and again with
  every review sheet, the film's `sketch-render.py --preview` page is written and announced as a
  `"preview"` event (`kind`: `narration` or `film`) with a signed URL, which the site plays in place
  of the still sheet. Every `.html` the studio serves carries `Content-Security-Policy: sandbox
  allow-scripts`, so the film's code (Claude's) never runs as the studio's origin, framed or not.

`studio/README.md` has the sandbox, the scheduler, the permission model (tested by
`studio/test_guard.py`, `test_isolation.py`, `test_sched.py`, `test_server.py`), the API and the
limits. The pipeline scripts support it generically: a manifest `engine` folder,
`SKETCH_RENDER_OFFLINE`, `SKETCH_WHISPER_DEVICE`, `KITCUT_DOTENV=0`, `KITCUT_LOCKS_DIR`, and
names of paintings and instruments that can never be paths.

Measured on the first two films (one at a time, before narration), wall clock from prompt to MP4:

| film | Claude | render | total | turns | API cost |
|---|---|---|---|---|---|
| paper plane brings coffee (command line) | 113 s | 23 s | 136 s | 20 | $0.56 |
| sticky-note rocket, SHIP IT (web page) | 110 s | 32 s | 141 s | 19 | $0.54 |

Most of the cost is cache reads of the ~100 KB system prompt that carries the engine and the
cast; it depends only on the look, so films made close together share the cache.

**A look is a recipe of capabilities** (`studio/film.py` `CAPS`, `RECIPES`). The person picks a
look (drawn, painted, collage); a capability is one kind of material and everything the studio
does for it -- the engine modules a film carries, the fonts, the pictures it may paint (their
pins, cap and keys in paint.json), the prompt references only its looks' briefs use, and the
choices recorded for the recent-films note. Drawn is `grounds`, painted `paintings`, collage
`cutouts` + `collage`. A film's capabilities are written into its record when it is made, so a
later recipe change never reaches a film in the making. Granting a capability to another look
is a recipe change, and so a brief change: proven with `studio/bakeoff.py` first. Refactored
onto capabilities on 2026-09-29 with the drawn, painted and collage system prompts and new
films' files byte-identical before and after.

At 192k, the AAC encode pushed the rocket's confetti transients to -0.1 dBFS, against -1.5 dBTP
in the master WAV, so the template now encodes at 320k.

#### Pictures and voice notes: `studio/uploads.py`, and choosing a transcriber with `stt-compare.py`

A film request can carry pictures and voice notes as well as words, or instead of them
(`studio/README.md` has the API). A picture reaches Claude as a file it Reads; Claude decides
whether it is material to show (`SK.image('upload1', ...)`), a reference to match, or the brief
itself, and says which. A voice note reaches it written out, by `scripts/_stt.py`: one call over
several engines (`openrouter:`, `gemini:`, `vertex:`, `openai:`, `whisper:`), every note normalised
to 16 kHz mono FLAC first.

`scripts/stt-compare.py` picks the engine instead of guessing. `--make-clips` writes a test set of
film briefs read by edge-tts voices (English, Ukrainian, Spanish, brand names, one over noise, one
silent) encoded as Chrome and Safari record them; every engine hears the same clips, and the table
weighs accuracy 40, names spelt right 15, speed 20, cost 10, robustness 15. Measured 2026-09-26,
eight clips:

| engine | score | WER | names | median s | $/min |
|---|---|---|---|---|---|
| whisper:large-v3-turbo (CPU) | 97.1 | 2.0% | 18/21 | 15.2 | 0 |
| vertex:gemini-3.1-flash-lite | 96.3 | 1.8% | 19/21 | 2.5 | 0.0012 |
| openrouter:openai/gpt-audio-mini | 94.2 | 7.3% | 18/21 | 2.6 | 0.0010 |
| vertex:gemini-3.5-flash-lite | 92.3 | 2.1% | 18/21 | 3.2 | 0.0011 |
| vertex:gemini-3.8-flash | 80.2 | 1.4% | 20/21 | 5.4 | 0.0046 |
| whisper:large-v3 (CPU) | 79.1 | 1.8% | 18/21 | 25.5 | 0 |
| whisper:medium (CPU) | 77.4 | 9.8% | 19/21 | 18.4 | 0 |
| openrouter:openai/gpt-audio | 75.3 | 15.4% | 16/21 | 3.5 | 0.021 |

(Turbo ran on its own; its speed score is against itself, so its total is not comparable -- at
15 s against 2.5 s it is the fallback, not the first choice.) The studio uses Gemini 3.1 Flash
Lite first and Whisper turbo if that fails. Three things the table does not show:

- **Every language model invents words for silence** -- a French sentence, "He is making a lot of
  noise", the list of names it was given as hints. `_stt.transcribe()` therefore asks the Silero
  VAD first and returns nothing for a note with under 0.4 s of speech, without calling any engine.
- **A chat audio model can answer the note instead of writing it down.** A voice note is a film
  brief, i.e. an instruction; `gpt-audio` replied "I'm sorry, but I can't assist with that" to one
  and `gpt-audio-mini` skipped its first sentence. The Gemini models wrote every note down.
- **Whisper medium turned Ukrainian into Russian** (61% WER on the mixed clip).

#### Publishing a studio film to YouTube: `studio/youtube.py`

A person connects one or more YouTube channels on kitcut.ai and publishes a finished film of their
own to any of them. The design and the page are in the site's README ("YouTube"). This is the
studio's half: the bytes, and the draft of the title and description (next section).

- **The site owns everything Google-facing.** It holds the channel grants, sealed in
  `kitcut.youtube_channels`, and opens a resumable upload session with the title, description and
  privacy. It then posts that session's address to `POST /api/films/<id>/youtube`
  `{"to", "key"}`. The studio never holds a Google token. A leaked session address can only
  finish that one upload, into that one channel, within a week.
- **What the studio refuses:**
  - any address that is not `https://www.googleapis.com/upload/youtube/v3/videos?...upload_id=`;
  - a film that is not finished;
  - a client (`X-Client-Ip`) other than the film's own.
- **How it sends.** It streams `outputs/film.mp4` in 8 MiB pieces; the protocol wants multiples
  of 256 KiB. A 308 names the last byte kept. After a 5xx or a dropped connection, the studio asks
  with `Content-Range: bytes */<size>` and carries on from there. A 404 or 410 means the session
  expired.
- **Sends are keyed by the site's post id.** Asking twice sends once, and asking after a restart
  resumes. Sends live in memory only, and the site asks again whenever `GET .../youtube/<key>`
  answers 404.
- **Two things Google decides, not the code:**
  - **The YouTube API audit.** Every video uploaded through an unaudited project created after
    2020-07-28 is locked private. The final answer's `status.privacyStatus` shows it, and the
    page reports it rather than claiming the video is public.
  - **OAuth verification.** Both scopes are sensitive. Until the app is verified, people see an
    "unverified app" screen and at most 100 of them can connect.
- **The test.** `python studio/test_youtube.py` runs a stand-in for YouTube's endpoint that
  half-keeps one piece and answers 503. It checks:
  - every byte arrives in order;
  - a pre-filled session gets only the rest;
  - a repeated key sends nothing new;
  - someone else's send is invisible.

#### The title and description: `studio/ytdraft.py`

The publish dialog opens with a title, a description and tags written from the film, not the
prompt pasted in. Each side brings what only it has:

- **The site brings the channel's voice.** With the `youtube.readonly` scope it already holds, it
  reads the channel's latest uploads (titles, descriptions, tags; KitCut's own earlier posts left
  out, so a pasted prompt cannot teach the voice). It posts them to
  `POST /api/films/<id>/youtube/draft` `{"channel": {"id", "title", "handle"}, "recent": [...]}`;
  for a film in another language (`localize.py`) also `"language"` (its words and thumbnails are
  written in it) and `"fresh": true` (no fallback on an earlier draft).
  Nothing of them is stored on either side.
- **The studio brings the film.** `material()` reads the narration with each line's times
  (`audio/vo/timeline.json`), who it was made for (film.js line 1) and the maker's note under it,
  the paintings' prompts, the pages the facts came from (`web/sources.json` for pages read in the
  browser, `events.jsonl` for WebFetch), what Claude said when it finished (its "please check"
  notes included), the project, and the review sheet as one image. The prompt goes in marked
  private: the request, not the film.
- **One call, no tools.** Opus 5.5 at effort medium: 6-13 s and $0.05-0.13 a draft, measured
  2026-09-28 on five films. Sonnet 5 wrote a correct but plainer draft at half the price; Opus
  followed the channel's own structure ("In this video:", its links, its tagline).
- **`check()` holds the answer to its inputs.** Only links that appear in the channel's own
  descriptions or among the pages read survive; chapters must start at 0:00, be in order and end
  inside the film, or the block goes with its heading; the title is one line cut at a word to 100
  characters, the description 4,500 bytes (the site adds its credit line), the tags 500
  characters counted YouTube's way. A draft that shares a run of 7 words with the prompt that
  the film itself does not say is asked for again once, then given up; the site falls back to
  its own defaults.
- **Kept, and costed.** A draft is saved as `youtube/draft-<channel>.json` in the film, keyed by
  everything it was written from, so asking again is free until the film or the uploads change
  (`ops.sh replace` makes a new one). `youtube_drafts` and `youtube_draft_cost_usd` go on the
  record and the run; on the key the cost joins `cost_usd`, so the day's budget sees it. At most
  12 drafts per film.
- **Try it by hand.** `python studio/ytdraft.py --film <id|folder> --sample-from @handle --plan`
  prints the ask and its price and calls nothing; without `--plan` it writes the draft (on this
  machine's login, not logged). `--sample-from` reads a public channel with yt-dlp.
- **The test.** `python studio/test_ytdraft.py` stands in for Claude: the material, the link and
  chapter rules, the prompt check, the cache, the cost, and the API (owner only, finished only,
  202 then the draft).

#### Workspaces, and the narrator a person picks: `studio/clients.py`, `voice-samples.py`

kitcut.ai makes every film, upload and library a **workspace's** (the site's `lib/orgs.js`): a
person's personal one, or an organisation of several people. The site sends
`X-Client-Ip: o:<workspace id>` (whose film, whose credits, whose library) and
`X-Member: u:<person id>` (who asked).

- **One owner, two names.** A person's personal workspace has the person's own id, and before
  workspaces the site sent the person as `u:<id>`. `clients.canon` makes `u:<id>` and `o:<id>` one
  owner, and every ownership check, library and limit compares with `clients.same`, never `==`. So
  a film made before the switch is still its owner's after it, with no record rewritten.
- **Libraries move themselves.** `library.dir_of` names a library's folder after the workspace.
  The first time a personal workspace's library is used, its old folder (named after `u:<id>`) is
  renamed to it: one rename on one disk, and two servers racing both end with it in place. Where it
  cannot move yet (a file open in it, on Windows), the old folder is used as it is.
- **Uploads are the person's**, keyed by `X-Member` (`server.uploader_of`). The members of one
  workspace never see each other's voice notes, and an upload made before the switch is still
  there after it.
- **Who asked is recorded.** The film's record (`studio.json`) and its run record (`studio_runs`)
  carry `member`.

**The narrator a person picks.** A film request may carry
`voice: {"source": "kitcut", "voice": "<a Gemini voice>"}`: the site's narrator setting, the
project's or else the workspace's (the site's `lib/narrator.js`).
- `server.narrator_of` checks the request. `studio.json` keeps it as `narrator`.
- `Film.vo_pins()` is what `vo.json` must hold: the studio's backend, model and takes, plus that
  voice. `guard.pin_vo` puts it back after every edit and tells Claude it did.
- Claude still chooses the voice direction (`style`) and the `language`. It learns the voice is
  fixed from `agent.voice_note`, in the first message. The system prompt and the voice tool's
  description stay the same for every film, so the prompt cache survives.
- The film's `direction` marks the voice `voice_pinned`, and the recent-films note leaves a picked
  voice out of the voices it counts: it was a person's pick, not a choice for other films to weigh.
- `GET /api/limits` lists the sources this studio knows (`voice.sources`) and KitCut's voices
  (`voice.kitcut_voices`); the site offers no other. No `voice`, or one with no voice in it: Claude
  picks, as before.
- Tests: `test_guard.py` (the pin, the note, the tally), `test_library.py` (the workspace cases).

**ElevenLabs voices named in the prompt** (2026-11-19). A prompt that says "ElevenLabs" and gives
voice ids is read in those voices, with the studio's own key (`studio/README.md`, "ElevenLabs
voices named in the prompt").
- `film.prompt_voices(prompt)` finds them: 20-character ids with a digit or both cases, up to 12,
  and the model (`EL_MODEL`, the newest, unless the prompt names one of `EL_MODELS`). `Film.create`
  reads the idea and the text documents attached with it, keeps them as `el_voices` and starts
  `vo.json` in the first; a person's own ElevenLabs narrator wins.
- `Film.vo_pins()` pins `tts: elevenlabs`, the model, one take, two at once. Claude casts the ids
  (`voice`, `cast` by lower-case name, `who` on a character's lines; `agent.voice_note`), and
  `validate._vo(..., voices=)` takes only those ids. How a line is said goes in an `[audio tag]` at
  its start; `style` is not read by ElevenLabs.
- `sketch-vo.py studio_spend` logs each take at list price (`EL_USD_PER_CHAR`, from
  elevenlabs.io/pricing/api on 2026-11-19: $0.08 per 1K characters for `eleven_v4`), so the
  film's cost and the day's budget count it.
- Tests: `test_people.py` (the parser and the check), `test_guard.py` (a film made from such a
  prompt: its pins, its cast, its note; an actor's line passing).

**Samples for the picker.**
- `python scripts/voice-samples.py [--model M] [--lang en] [--plan]` records one sentence (from
  `config/sketch/voice-samples.json`) in each of the 30 voices. It uses the narration's own path,
  `sketch-vo.py gemini_take`, with no direction, and levels each clip to the narration's level, so
  the voices compare fairly.
- It writes `projects/voice-samples/outputs/<model>/<lang>/` (the clips, `index.json` and an
  `index.html` to listen through). The site commits the English clips as `voices/<Voice>.mp3`.
- Measured 2026-09-30: 30 clips of 6–7 s on `gemini-3.1-flash-tts-preview` (Vertex) cost $0.15.
  All 30 read the sentence word for word (checked with Whisper large-v3 through OpenRouter).
- `gemini-3.8-flash-tts` goes through the Gemini API. This laptop's Google project does not have
  it switched on; the studio VM does, through `GEMINI_API_KEY`. Record the production-model clips
  there.

**A person's own ElevenLabs voice** (`STUDIO_OWN_VOICE=1`). The request's `voice` is
`{"source": "elevenlabs", "voice": <id>, "model": <model>, "jobs": n, "chars": n, "grant": <grant>}`.
The site checked the key, the voice and the characters left before it held any credits, and
minted the **grant**: one film's permission to speak, in that voice and model, up to a character
cap. It never sends the key, and the studio never holds it.
- `narrator_of` checks the shape; `jobs` is clamped to `STUDIO_EL_JOBS_MAX` (4), the lines one
  account records at once. `studio.json` keeps the narrator **without** the grant, which is written
  to `temp/voice.json` (mode 0600) and nowhere else: not in `vo.json`, events, logs or argv.
- `procs.step_env("voice")` for such a film holds `OPENROUTER_API_KEY` (the scorer) and the relay's
  four variables, `ELEVENLABS_RELAY` (`STUDIO_VOICE_RELAY`, default
  `https://kitcut.ai/api/studio/voice`), `ELEVENLABS_GRANT`, `ELEVENLABS_FILM` and
  `KITCUT_SITE_TOKEN`. No studio ElevenLabs key and no Google keys, so a take cannot fall back to
  being paid by the studio.
- Whatever a step prints, a secret it was given comes back as `[redacted]` (`procs.scrubber`: every
  key named in `KNOWN_SECRETS`, the .env's secrets and the film's grant), in what reaches Claude, the
  film's events and the logs. `test_isolation.py` checks it, and that the grant is in no file but
  `temp/voice.json`.
- `sketch-vo.py el_take` sends its normal request to
  `<relay>/v1/text-to-speech/<voice>/with-timestamps` with `Authorization: Bearer <grant>`,
  `X-Studio-Token` and `X-Film` in place of `xi-api-key`. The site's relay checks all three, the
  voice, the model and the cap, then forwards with the workspace's current key and returns
  ElevenLabs' answer as it came. A dropped connection counts as busy, and is retried.
- **Who pays is written per take.** Each take in the person's voice appends a `payer: "user"` row
  to `audio/vo/spend.jsonl` as it is made. `agent.price` counts those as `user_tts_chars`, out of
  `tts_cost_usd`, `cost_usd` and the studio's daily budget: the characters are the person's.
- Models: the site picks `eleven_multilingual_v2` for a professional clone and `eleven_v3` for any
  other voice that lists it (KI-052). The tail word that keeps a line's last syllable follows the
  language (`TAILS`).

**When the voice stops speaking, the film waits.** ElevenLabs' refusal is classified by its
`detail.status` (`BLOCKED_BY`), never echoed: an invalid key, a missing permission, no characters
left, a voice gone, a plan that cannot use it, a blocked account.
1. `sketch-vo.py` prints one `VOICE-BLOCKED {"reason": ..., "status": ...}` line and exits 75
   (`PARK_EXIT`). The takes already made stay cached.
2. `tools.voice` sees it (`voice_blocked`), sets `self.parked`, and answers Claude with a
   `ToolError` that says to stop. `agent.run_claude` raises `Parked` right after that tool result,
   so the session ends whole and can be resumed.
3. `make_film` saves the film `waiting`, with `waiting: {reason, since, text}`. It is not final:
   the slot is free, and the site keeps the film's credits held (its `PARK_MS`, 8 days).
4. The site's **Continue** (`POST /api/films/<id>/continue`, whoever asked for the film) checks
   the voice works, may send a new narrator and grant, and the film goes back in the queue.
   `adopt` starts it with `RESUME_VOICE`: the same Claude session, told to record again (the
   cached takes cost nothing) and carry on. It pays one uncached re-read of the session (KI-053).
5. A film that waits more than `STUDIO_WAITING_DAYS` (7) is put down as failed, and its credits
   come back. Stop works on a waiting film at once.
- Tests: `check-sketch.py` (the relay's headers, the classification with no body leaked, exit 75,
  the per-take rows), `test_server.py` (`paused()`: waiting, not final, Continue, cancel, expiry).

#### Vertical short dramas: what ten of them measured (2026-10-15)

Ten standalone 60-second 9:16 dramas, each in its own look, made on the production studio from a
screenplay prompt with generated casting portraits as People (procedure: the video-sketch skill,
"A vertical short drama"; industry rules: `docs/market-vertical-drama-2026.md`).

| | |
|---|---|
| Making a film | 17-26 min (median 21), one at a time on kc-local |
| A notes round | 8-10 min each; all ten got one after a fresh review (film 8 only for one plain mistake), none needed a second |
| The studio's recorded cost of a film (run on the Claude login) | $0.38-0.74 |
| Portraits | gpt-image-2.5-flare via `sketch-paint.py`, about $0.01 a role |
| Length | 68, 74 and 72 s from 119-138 spoken words with "slow" voice directions; 60-65 s from 86-111 words once the brief asked for a brisk delivery |

What the people-styles did (`config/heads/looks.json`, measured on these portraits): felt, crayon,
sticker, woodcut and pop art drew the person in the medium; courtroom and paper cut-out kept a
photographic face under a stylised edge (fixed in studio-poc d7768a6 by one sentence: the face is
drawn in the medium too, with no photographic skin or light); watercolour and wooden peg still
draw a near-photo face. A rig has one expression, so every reaction a drama turns on is a painted
picture. The painted look's painter (muse) was thought then to take no reference picture, so a
character painted twice drifted unless one fixed description was pasted into every prompt; it
takes them since 2026-10-30, and a `ref` keeps the character.

## Shorts cut from a finished episode: `episode-short.py`

A series episode (Duchess, Leo: two to six minutes, 16:9, crayon) holds several 40-60 second
moments that work as YouTube Shorts on their own. `scripts/episode-short.py` cuts one from the
episode's finished master, with nothing redrawn and nothing paid for:

- the episode cropped to a **4:5 window** (864 px of its 1920, so the cast and the DIGNITY meter both
  fit), scaled to the full 1080 width at y=336, over a blurred, darkened copy of itself; a manifest
  may widen it to **1:1** (`"picture": {"aspect": [1, 1], "y": 380}`) for a two-hander whose cast
  stand far apart, or a scene with a prop beside them (the Queen and Duchess, the bus and the camel);
- a **camera** that holds or pans the window: `"camera": {"x": 0.5, "keys": [[t, x], ...]}`, x the
  window's centre as a share of the episode's width, t in the Short's own seconds, smoothstep between
  keys. Most Shorts need two to six keys;
- a **headline** on a card in the top band, in the film's own paper, ink and accent (its sketch.json
  `player` block) and Balsamiq, shrunk until it fits in two lines;
- **captions** word by word from the episode's own word timings (`audio/vo/timeline.json`), no
  transcription: `config/presets/cartoon-short.json`, white with an ink outline, the spoken word in
  yellow, centred near 75% of the height (guidebook rules 24-27);
- **segments** named by quoting the narration (`from_text` / `to_text`, cut in the gap between two
  words, `pad_out` holds the picture after the last word); a quote said twice is refused, use a
  number (`from` / `to`) there. Joins get a 30 ms audio fade. Cuts never run past the episode's end.

The folder it writes (`sketch.json` with a 9:16 frame at 30 fps, `outputs/film.mp4`, poster, vtt)
is what `studio/import_film.py` takes, so a Short becomes a film of the series' project and is
published through the site's queue like an episode (`film.mjs youtube ... --no-draft --title
--description-file --tags`: no studio draft, so no Claude call).

```powershell
python scripts/episode-short.py --manifest m.json --list           # segments, cut gaps, length
python scripts/episode-short.py --manifest m.json --stills 0,20,46  # finished frames, no encode
python scripts/episode-short.py --manifest m.json --src <episode folder> --out <dir>   # render
python scripts/short-stillness.py <dir>/outputs/film.mp4 --box 0.19,0.72 --check   # rule 33
```

A 60 s Short renders in about 25 s on kc-local (2.6x realtime, NVENC).

**What 28 Shorts from 25 episodes taught (2026-10-29):**

- **Look at the 1 fps sheet of the render, every time.** 20 of 28 needed a camera fix after the
  first render: a character half out of the window, the thing the line is about (a camel, a bug,
  the box) cut off, and once (Leo 10) the speaker not in frame at all while he spoke, because he
  hid behind Dad's leg at the far left. None of that shows in the stillness check, which passed all 28.
- **Pan to a character, not with a fast one.** A cat bouncing round the room moves faster than any
  pan a viewer can follow; following it cut the meter in half. Hold the window and let her cross it.
- **Pick the gag, then cut to it.** The best Shorts are one bit of the episode played out whole
  (the zoomies, the hiding game, the barber's chat), sometimes opened with the series' line and
  joined to its payoff. A beat that only works with the scene before it (a suitcase scan without
  the scan) is dropped, not cut short.
- Frame 0 is what the feed shows first: a rear-view mirror or an empty map reads as nothing. Start
  a second later, on the character.

**Upload limits.** An unverified channel takes about ten uploads a day; the rest fail with "daily
upload limit" and stay failed in `youtube_queue`. They go again when set back to `queued` (a
day later, ten at a time). Verifying the channel (youtube.com/verify) lifts the cap and allows
custom thumbnails.

**As a kitcut.ai option (design, not built).** "Make Shorts" on a finished film's Studio page:

1. *Pick:* one Claude call reads the film's timeline (lines with their times) and its 1 fps
   motion sheets, and proposes 2-6 Shorts: segments as quotes, a headline, a title, and camera
   keys from the probe's positions of the cast (`sketch/probe.js` already records what is drawn
   where), so the window follows whoever is speaking.
2. *Check:* render each at 960 px, run the stillness check, and have the reviewer (`review.py`)
   read the 1 fps sheet with one question: is the speaker and the thing named in frame? One fix
   turn moves keys, as was done by hand here.
3. *Show:* the proposals as frame strips with their headline and length; the person keeps, drops
   or edits the quotes; nothing costs credits until they press Make (a Short is 25 s of GPU, so
   price it at a small flat number of credits rather than per second).
4. *Make and schedule:* each kept Short becomes a film of the project (as `import_film.py` does
   now), and "Schedule all" spaces them on the channel's calendar at its pace, ten uploads a day
   at most on an unverified channel, the rest held and sent the next day by the site's own cron.

The cheap parts exist (cutting, captions, import, publishing); the new work is the picking call,
the camera from the probe, and the page.

## Moving a series to another channel: `reupload-variant.py`

A film already on one YouTube channel, uploaded byte for byte to another, reads to YouTube as
reused content. `reupload-variant.py` makes a copy no viewer tells apart, in one encode: the
picture zoomed 3% and cropped back to its frame, brightness, saturation, gamma and hue nudged,
the whole film 3% faster, the sound pitched up 2% (and given back its tempo, so the net speed is
the film's 3%) with a 1.5 dB presence lift, the container's metadata dropped. Every number is in
`config/reupload/variant.json`; `--plan` prints the filters, the encoder and the new length.

The output is an import folder (`sketch.json`, `outputs/film.mp4`, `film_poster.png`, and
`film.vtt` with every cue divided by the speed), so `studio/import_film.py --unlisted` makes it a
film of the project and the site's queue publishes it to the new channel like any episode. A
description's chapter times divide by the same speed.

First used 2026-11-30: the nine Duchess episodes (2-10) moved from Leo The Big Boy to Warrior
Cats Animated. A 3% zoom takes 16 px off the top and bottom of a 1080p frame and 29 px off each
side; the DIGNITY meter and the captions stay whole. One trap: ffmpeg reads stdin, so in a
`while read` loop it eats the list of films and the loop skips ahead (episode 2, then 7) — the
script passes `-nostdin`.

## A showreel out of finished films: `showreel.py`

A reel that shows what was made: films one at a time, each with a one-line caption, then a 2x2,
a 3x3 around the logo and a 4x4 of films all playing, then a card. Built for KitCut's launch
(`projects/kitcut-launch/`), generic for any set of films: the films are addresses
(`media.kitcut.ai/films/<id>/film.mp4` or a local path), the look is `config/showreel/*.json`,
the music `config/showreel/music/*.json`.

```powershell
python scripts/showreel.py --manifest projects/<id>/showreel.json --option drive --raw --list
python scripts/showreel.py --manifest projects/<id>/showreel.json --option drive --raw --fetch
python scripts/showreel.py --manifest projects/<id>/showreel.json --option drive --frame 15
python scripts/showreel.py --manifest projects/<id>/showreel.json --option drive --raw
python scripts/showreel.py --manifest projects/<id>/showreel.json --option drive
```

**Everything is in beats.** An act is `solo` (one film full frame, its `caption`), `grid` (rows
of clip keys; `@logo` is the brand tile) or `end`, each `beats` long at the option's bpm. A
grid forms over `grid.reflow_beats` before its downbeat (cells shared with the act before move,
new ones pop in staggered), so it LANDS on the beat. Solo-to-solo is `cut` (a punch-in),
`whip` (a horizontal slide with motion blur) or `zoom` (push and dissolve), per option.

**The music is arranged from the same acts**, which is why it cannot drift off the cut: a
style's `layers` are note patterns (the `_sketchaudio` notation) laid over the acts they name
(an act name or a kind: `solo`, `grid`, `end`), with per-act `gain`; a run of solo shots is one
section, every grid restarts the progression on the tonic; `gap_before` silences drums and bass
for `gap_beats` before each grid (the drop holds its breath); `hits` land on act starts (a stab,
a timpani roll from `at: -2`); `sfx` places the transitions' sounds (`cut`/`whip`/`zoom`, a
riser `at: -4` with `sec_beats: 4` into each `grid`, a `cell` pop per arriving film, the `end`).
A raw cut changes the acts' lengths and the music follows. Three styles ship: `drive`
(electronic, A minor, 120), `pop` (marimba and glockenspiel, C major, 124), `cinema` (piano,
strings, horn, timpani, D minor, 100).

**Mastering is a gain and a look-ahead limiter, not loudnorm.** loudnorm drops into its
dynamic mode whenever the true-peak target binds (any kick), and that flattened an 8 dB build
from the solo shots to the grids into 2 dB. A soft clipper instead came back from the AAC
encoder 4 dB over full scale (its overtones). The limiter reduces gain ahead of each peak of
the 4x-oversampled signal; measured on the three launch cuts: 0 clipped samples after AAC, the
build kept (about -21 dB under the solos, -15 dB under the 4x4, per 2 s).

**A held note lasts 3.1 s at most**: every FluidR3 GM sample here is that long, so a closing
chord written for 16 beats stopped after three seconds and the end card held in silence (the
first full cuts). A hit event's `repeat: {every, until, decay}` strikes it again every `every`
beats, each softer. `--remux` puts new music under an existing render with the picture
stream-copied, so a sound-only fix costs seconds.

**What the reviews of the launch reel taught** (three fresh reviewers, 2026-10-23): open on
the picture, never a fade from black (a site may use frame 0 as the preview); say what the
product is in the middle of the reel, not only on the end card (`tile.line` on the 3x3's logo
tile) and keep the end card to about 4 s; place each solo caption where the film draws nothing
(`caption_at`: top-left, top-right, bottom-left, bottom-right), since films carry their own
name plates and subtitles; and never show a tall film as a strip in a small cell: `grid_fit:
cover` with a `focus` fills the cell, `place_x` moves it off centre in its own solo shot so
the caption has a clear side. An option may change how long its acts hold (`beats`).

**Films keep playing as they move.** A clip's playhead runs while it is on screen; one that
leaves full frame for a cell carries on where it was; `jump: {act: seconds}` sends it to
another moment when that act starts forming (the reflow hides the cut); a film that would reach
its last second wraps to `loop` (default `in`), and `--list` prints every wrap so a jump can be
added. Tall films take `fit: contain` (whole, on a blurred bed of themselves).

**Pieces, not whole films.** `--fetch` cuts only the windows the plan plays (rounded to a
quarter second, so a small retiming reuses them) at the reel's frame rate into
`sources/showreel/`; the render reads them back at the smallest size each stage needs
(1/4, 1/3, 1/2 or the full width), so a 4x4 decodes sixteen 480 px streams, not sixteen
1080p ones. A 32 s raw cut at 960x540 renders in under a minute here; the frame is composited
in numpy/OpenCV and piped to the encoder `_encode` picks.

**Choosing the moments** (what the launch reel did): a contact sheet per candidate film (24
frames), then a 4 fps strip with a motion number per frame of the windows that looked right,
then `--frame` at each act. Mean absolute frame difference finds the still stretches but not
the good ones: crayon films "boil" (5-10 every second) and the collage look moves on twos
(1-2), so read the strip, not the number.

## Projects: one folder and two files per video

Everything about one video lives in `projects/<id>/`: the manifests that drive
the pipelines and two committed metadata files at the top, the gitignored
content below.

```
projects/<id>/
  project.json          current state: renders, what is on them, what controls them
  journal.md            history, addressed to the next session working here
  screencast.json       multicam manifest        (role-named: the folder carries the id)
  clips.json, clips-vertical.json (+ .reframe.json)
  <id>.sync.json, <id>.cuts.json  chapters.txt  description.txt
  sources/  audio/  transcripts/  outputs/  temp/     gitignored content
```

The two metadata files exist because a later session — asked to move a label,
fix one dub line, recut with less air — otherwise has nothing to read: the
knowledge of what is burned onto a render dies with the session that made it.
The previous attempt at this, `config/video-specs.template.json`, was a
hand-authored document that no script read or wrote, and it rotted unnoticed.
That is the design constraint: **every field here is either written by a
script or read on the re-edit path.** The finishing scripts call
`_project.record()` the moment a render or upload lands; the AI adds only what
a script cannot know.

### project.json

| key | |
|---|---|
| `v` | schema version, currently 1; readers ignore unknown keys |
| `id`, `title`, `intent`, `pipelines`, `notes` | what this project is; `intent` and `notes` are prose |
| `inputs` | role → repo-relative path (`screen`, `camera`, `source`, `words`, `bookend-*`, `broll-*`) |
| `controls` | role → the file you edit to change that aspect: `manifest`, `sync`, `cuts`, `reframe`, `caption-style`, `label-style`, `handle-style`, `chapters`, `description` |
| `deliverables` | keyed by output path — the heart of the file, one entry per render |

Each deliverable:

| key | |
|---|---|
| `kind` | `captioned`, `short`, `short-dubbed`, `screencast`, `dub-audio` — a new pipeline adds a new string, nothing structural |
| `status` | `current` \| `superseded` \| `deleted`. Scripts only ever upsert `current`; demoting is an editorial act, with a `_why` |
| `built_utc`, `script`, `manifest` | provenance: when, by what, from which manifest |
| `burned` | prose list of what is on the pixels/audio — statements, not machine-parsed |
| `sidecars` | role → path of the per-render evidence (clip sidecar, dub report, render manifest) |
| `published` | `url`, `privacy`, and the `.youtube.json` sidecar. Duplicated inline on purpose: the sidecar is gitignored, so this is the only committed record of the link |
| `checked_utc` | acknowledges a later manifest edit as non-material (a path fix proven by a `--list` diff); the doctor compares the manifest mtime against `max(built_utc, checked_utc)` |
| `_why` and friends | prose. Neither `record()` nor the scanner ever overwrites prose it did not write |

All paths are repo-relative with forward slashes. `scripts/_project.py` is the
only writer scripts use: `record()` appends a journal event line and upserts
the deliverable, merging — and it deliberately never raises into a pipeline,
because it runs after a render that may have cost 20 minutes; it warns loudly
instead.

### journal.md

Append-only markdown, one `## YYYY-MM-DD` section per day. Scripts stamp
`- HH:MM render … -> path (argv)` lines automatically; the AI ends an editing
session with a short prose note — what was asked, which knob changed, why, and
anything the next session should not have to rediscover. History lives here and
not in project.json so the state file stays a one-screen read no matter how
long a project runs.

### project-scan.py

```powershell
python scripts/project-scan.py --init <id>        # new skeleton
python scripts/project-scan.py --id <id> --list   # what a scan would change, no write
python scripts/project-scan.py --id <id>          # scan the folder into project.json
python scripts/project-scan.py --all --check      # doctor everything, exit 1 on findings
```

The scan is mechanical and additive: existing values win, prose is never
touched, scan-inferred `burned` lines are marked `(scanned)`. The doctor
reports `MISSING` (deliverable file gone), `STALE` (controlling manifest newer
than the render and not acknowledged), `UNRECORDED UPLOAD` (a `.youtube.json`
with no `published` block), `AMBIGUOUS` (two `current` renders of a kind that
should have one), and `BADPATH` (backslashes or absolute paths). On its first
run against the real repo it found a genuinely ambiguous pair — two published
claude-demo renders, the labelled one newer — which is the exact confusion it
exists to prevent.

## The status line, and watching a render from outside it

`.claude/settings.json` points the Claude Code status line at `statusline.py`
— project-scoped on purpose, so every session opened in this folder gets it
and no session anywhere else does. It shows the session, not the work:

```
kitcut | ⎇ main | Fable 5 (1M context) | effort: xhigh | ctx: 33% (334k) | 5h: 26% 2h58m | wk: 60% 2d18h
```

Everything on it comes from the JSON Claude Code feeds the command on stdin
(`model`, `effort.level`, `context_window`, `rate_limits.five_hour` /
`.seven_day` — captured from a live session, not assumed) except the branch,
which the script asks git for. The context token figure is
`total_input_tokens` alone, because `used_percentage` is input-only by
definition and the two numbers should sit on one basis. Any absent field drops
its segment rather than erroring; rate limits in particular only appear on
subscription accounts after the first response.

Render progress used to be appended to this line and that was reverted — an
encode's position belongs to a watch tool, not the prompt. A render is still
minutes of NVENC behind `capture_output=True`, so when you want to see one:

```powershell
python scripts/render-status.py
```

```
claude-demo ██████░░░░  61%  4:34/7:30  1.4x  eta 2:07
```

The plumbing is ffmpeg's own `-progress` writer: give it a path and it appends
`out_time` and `speed` twice a second. That says how far the encode has come but
not how far it has to go, so `_progress.begin()` writes a sidecar carrying the
runtime the script already computed, and the reader takes the pair.
`screencast-cut.py` and `cut-clips.py` both publish; the job is cleared in a
`finally`, so a crashed or cancelled render does not leave the bar stuck at 61%.
A job whose progress file has gone untouched for 90s is reported as stalled
rather than left frozen at its last position.

Three things `statusline.py` has to get right, all because of where it runs:

- **stdlib only, no `_env`.** It re-runs on every refresh, and the repo's usual
  re-exec into `.venv` would spawn a subprocess each time. It needs no package.
- **it never raises.** An exception blanks the status line with no explanation,
  so the body is guarded and every missing field degrades to absence.
- **it forces UTF-8 on stdout.** Windows hands a child `cp1252`, which cannot
  encode the branch glyph or the progress bar at all — the line would die on a
  `UnicodeEncodeError`. Measured: `sys.stdout.encoding` really is `cp1252` here
  even though the terminal renders UTF-8 fine.

## Setup

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup-python.ps1   # build .venv
python scripts/check-env.py                                          # prove it works
```

Add `-Recreate` to delete and rebuild `.venv` — the answer when it exists but
sits on the wrong Python version, which the script now refuses to install into.

That is the whole setup. Afterwards every script runs as plain
`python scripts/<name>.py` from any shell — they re-exec themselves into `.venv`
via `scripts/_env.py`, so there is nothing to activate and no `-E` to remember.
`check-env.py` is also the first thing to run when an import breaks; it reports
the cause rather than leaving you to infer it from a DLL error.

Needed on the machine itself:

- **Python 3.13** (`py -3.13`). Package versions are pinned in `requirements.txt`.
- **`ffmpeg`/`ffprobe`.** libass is required and `check-env.py` fails without
  it; rubberband is a warning, because a dub can fit without the stretcher.
  Any working H.264 encoder will do — see **## Which encoder** below.
- **Optional NVIDIA GPU.** CUDA needs `nvidia-cublas-cu12`, since ctranslate2
  bundles cuDNN but not cuBLAS; `check-env.py` counts the DLLs it can see,
  because without them transcription silently drops to CPU and runs ~3x slower.
- **Network**, for `edge-tts` during dubbing. No API key is needed for either
  the voice or (with `--engine claude`) the translation — that engine shells
  out to the `claude` CLI, so `check-env.py` checks it is on PATH.

Note on licensing: edge-tts reaches the endpoint behind Edge's Read Aloud
feature. It is free and needs no account, but those voices are not licensed for
commercial redistribution, and the endpoint can change without notice. For
published client work, ElevenLabs on a paid plan is the one that grants
commercial rights.

The `opencv-python<5` pin is load-bearing: version 5 ships no Haar cascades at
all, and its `FaceDetectorYN` replacement wants a model from an external host.

`sherpa-onnx` is pinned too, and was not for a long time: `auto-switch.py`
imports it and nothing else does, so a clean machine passed `check-env.py` and
then failed at the one import only stage 2 of the multicam round trip reaches.
It is in `requirements.txt` and in the doctor's probe list now. The ONNX
*models* under `models/` remain a manual download — see the multicam-switch
skill.

### One heavy run at a time: the GPU lock

The card is 4 GB and a `large-v3` load is 2-3 GB of it, so it fits exactly one.
Three `transcribe-words.py` runs were once started inside two minutes by
sessions working in this repo at the same time, and all three thrashed: the GPU
read 100% busy and 3.9/4.0 GB used for twenty minutes while **none** of them
wrote a transcript. Nothing errored — that is what made it expensive. There was
no failure to read, only three jobs each permanently nearly done, and finding
out took a `Get-CimInstance` sweep of every python process's command line.

So a GPU run now takes a lock first and the rest queue behind it. Serialising
beats refusing: the same work still gets done, one at a time, which is the only
way any of it finishes.

```powershell
python scripts/gpu-lock.py                 # who holds it (free; the default)
python scripts/gpu-lock.py --list          # every lock under temp/locks/
python scripts/gpu-lock.py --clear         # drop it, but only if it is dead
```

`transcribe-words.py` takes it automatically and only on a CUDA rung, so an
explicit `--device cpu` run never queues. `--gpu-wait` sets how long to queue
(default 2 h; `0` refuses immediately) and `--no-gpu-lock` skips it, which is
only ever right when you know the card is free.

**The lock survives its holder being killed, which is how these runs usually
end.** A kill runs no `atexit` and no `finally`, so the file outlives the
process — and a lock nobody can release would fence off the card forever, which
is worse than the deadlock it replaced. The defence is that liveness is checked
on every contended acquire rather than trusted to the holder: a dead pid is
stolen, not waited on. Pid reuse is the residual hole, so a lock held past
`MAX_AGE_S` (6 h) is stale whatever its pid claims. A holder also only ever
deletes *its own* lock, because a stale token must not remove the file of
whoever legitimately took it afterwards.

`--clear` refuses a live holder on purpose; breaking it would put a second job
on the card, which is the whole thing being prevented. `--force` is for when you
have already killed the holder yourself and the liveness check disagrees.

`scripts/check-gpulock.py` proves all of it with no GPU and no files outside a
temp dir — including by really spawning a holder, really hard-killing it, and
checking the next acquirer gets in. Run it after touching `_gpulock.py`:

```powershell
python scripts/check-gpulock.py
```

One thing it caught that is worth keeping: under `_env` the running interpreter
is the venv's `python.exe`, and on Windows that can be a shim which launches the
real interpreter under a *different* pid — so `Popen(...).pid` is not the pid
that holds the card. The lock records `os.getpid()` from inside the working
process, which is always the right one; a test asserting against Popen's pid is
asserting the wrong thing.
## Which encoder

Nothing in the pipeline scripts spells an encoder key any more. A manifest or
preset states an *intent* — quality, speed, bitrate ceiling — and
`scripts/_encode.py` renders it into whatever family the chosen encoder
belongs to:

| | speed | rate control |
|---|---|---|
| `*_nvenc` | `-preset p5` | `-rc vbr -cq N -b:v 0` |
| `*_amf` | `-quality balanced` | `-rc qvbr -qvbr_quality_level N` |
| `*_videotoolbox` | *nothing: it has none* | `-q:v N` |
| `lib*` | `-preset medium` | `-crf N` |
| `*_qsv` | `-preset medium` | `-global_quality N -look_ahead 1` |

This is why the split exists. Every render script used to spell
`-c:v <encoder> -preset p5 -rc vbr -cq 21 -b:v 0` inline, six times over, next
to an encoder that was *configurable*. So setting `render.encoder` to
`libx264` on a machine with no NVIDIA card did not help: `-preset p5` and
`-rc vbr` travelled with it, and both x264 and AMF die on
`invalid preset 'p5'`. The encoder was a setting and the keys around it were
not, which made the setting a lie.

**Speed is carried on NVENC's p1..p7 scale**, because every preset and
manifest committed here already speaks it. A `"preset": "p5"` written before
any of this still means p5 — it is *translated* into the target family rather
than ignored, and it is never passed through to an encoder that would reject
it.

**Quality is one number across all five, and smaller always means better.**
That is the contract `cq` carries — it is what `-cq` and `-crf` already mean —
and each family is responsible for expressing it in its own terms. **Two of
the five run backwards.** AMF's `-qvbr_quality_level` does, so
`_encode.amf_quality()` inverts it (`51 - cq`); VideoToolbox's `-q:v` runs
1..100 the same way round, so `_encode.videotoolbox_quality()` inverts it too.
See `## Gotchas`, where both measured curves are. Getting this wrong is
invisible from the outside, because too *little* quality makes a *smaller* file
and small files look like a win.

VideoToolbox is also the one family with **no speed control at all** — no
preset ladder, and its three lookalikes (`-prio_speed`, `-realtime`,
`-spatial_aq`) were each measured to return a byte-identical file in the same
time. A speed tier reaching it is dropped rather than invented.

**`profile` and `level` follow the codec, not the family** — a separate axis.
The values in these configs (`high`, `4.2`) are H.264 ones, so on HEVC the
profile becomes `main` and the level is dropped rather than guessed:
`libx265` wants `4.2` and `hevc_amf` wants the integer `126`, and a
compatibility hint is not worth a units bug. `check-encode.py` found this by
rendering a caption pass through `hevc_amf` and getting `Invalid argument`.

### Which one you get

Resolution is `render.encoder` in the manifest or preset → `$VIDEDIT_ENCODER`
→ the first of `h264_nvenc`, `h264_amf`, `h264_qsv`, `h264_videotoolbox`,
`libx264` that **actually encodes a frame here**. Same shape as
`_env.workspace()`: the assumption gets one home. Hardware sits ahead of
software throughout: on an M-series Mac, 30 s of grainy 1080p30 took 6.6 s
through VideoToolbox against 35.6 s through `libx264 -preset medium`, for a
slightly better VMAF at 111 MB against 260 MB.

An encoder a *committed file* names but this machine cannot run is
**substituted, loudly**, naming the key to edit for permanence — those files
are read on machines their author never saw, and twenty minutes into a
filtergraph is the wrong moment to learn the box has no NVIDIA card. One named
explicitly (`--encoder`, `$VIDEDIT_ENCODER`, or `$VIDEDIT_ENCODER_STRICT=1`)
is honoured strictly and fails instead: you asked for that one by name. Every
`--list` / `--plan` prints the encoder line it would send, so the choice is
legible before it is paid for.

```powershell
python scripts/check-encode.py                 # the self-test, ~10s, no project
python scripts/check-encode.py --table-only    # the mapping only, no ffmpeg
```

`check-encode.py` is the third one-button self-test beside `check-dub.py` and
`check-multicam.py`, and it has a half the others do not: it hands **every
encoder this machine can run** the exact argument list a clip, a conform and a
caption pass would send it, and requires a file out the other end. A table
test agrees with whatever the table says; ffmpeg does not, which is how the
HEVC profile bug surfaced within a minute of the test existing.

Run it after touching `_encode.py` or any render script's encoder path.

### Encoding is not decoding

`screen-cut.py`, `film-redact.py` and `make-proxies.py` were written while
this was in flight and each spelled `-c:v h264_nvenc -preset p5 -rc vbr -cq N`
by hand; they go through `_encode` now, which is what keeps "nothing spells an
encoder key" true rather than aspirational. `screen-cut.py` still reads the
`nvenc_preset` key its committed manifests use — it is translated, not
ignored, exactly like `p5` above.

`-hwaccel cuda` is a **different axis**: NVDEC on the input, not NVENC on the
output, and nothing translates it. On a machine with no NVIDIA driver it fails
the *input*, which reads as a broken source file rather than a missing card.

Eight call sites spelled it inline. Three (`screen-activity.py`,
`shot-detect.py`, `detect-overlays.py`) retried in software and were merely
wasting an attempt; `make-proxies.py` inferred it from the encoder; the four
in `scan-pii.py` and `film-redact.py` had **no fallback at all**, so on an AMD
box the PII scan and the film redaction could not read a frame while every
render on that box was fine. All eight ask `_encode.decode_args()` now, and
`check-script.py` FAILs a script that spells the flag itself — the same rule
the encoder keys get, for the same reason.

The probe is a real decode, not a capability string: `ffmpeg -hwaccels` lists
what the build has, which is the lie `-encoders` tells about NVENC, so
`nvdec_usable()` encodes a few frames and decodes one of them back through
`-hwaccel cuda`, cached against the ffmpeg version. It is deliberately **not**
read off the encoder — NVENC and NVDEC ship on different silicon and a card
can have one without the other — though `check-encode.py` does assert that a
box with no NVENC has no NVDEC either, because that case is a missing driver.

`check-env.py` says where the line now falls: encoding substitutes, GPU decode
is dropped automatically, and CUDA transcription is the one axis left that
wants the card — `transcribe-words.py` falls back to the CPU on its own, and
is slower for it.

### On the AMD box this was written against

`h264_amf` and `hevc_amf` both work; there is no NVENC (no `nvcuda.dll`).
Two things were measured rather than assumed, and both are recorded in
`_encode.py`:

- **AMF's tuning block is deliberately empty.** `-vbaq 1 -preanalysis 1` cost
  26% more wall clock (7.26 s against 5.76 s on 5 s of 1080p30) and moved the
  output by 8 bytes in 3.09 Mbps — VCN 1.0 ignores both. Re-measure on RDNA
  before adding them back.
- **No `-bf` on AMF.** This GPU answers `-bf 3` with *"The current GPU in use
  does not support H.264 B-frame encoding"*, proceeds without them, and the
  flag buys nothing but a warning.

`-b:v 0` stays NVENC-only, where it is load-bearing (see `## Gotchas`); AMF
and x264 already have a quality target and do not want a zero-bitrate VBR one
next to it.

### Where things live: ROOT, workspace, and one resolver

Two ideas, deliberately separated even though they currently name the same
folder:

| | |
|---|---|
| `_env.ROOT` | where the **tooling** lives: `scripts/`, `config/`, `fonts/`, `models/` |
| `_env.workspace()` | where the **user's work** lives: `projects/` under it |

`workspace()` resolves most-explicit-first — a `--workspace` flag
(`_env.add_workspace_arg()` / `set_workspace()`, wired into `project-scan.py`),
then `$VIDEDIT_WORKSPACE`, then a one-line `.workspace` pointer file beside the
repo, then `ROOT`. Today it is always `ROOT` and every manifest path assumes it.
The point of the function is that the assumption has **one** home: nothing in
the corpus joins `ROOT` with `"projects"` any more — `_project.projects_dir()`
does, once — so moving the work out of the tool's folder is a setting rather
than a refactor.

`_env.resolve(p, base=None)` is the path resolver: absolute stays, relative
joins `base` (default `ROOT`, because config and fonts are tooling rather than
work). Ten scripts carried their own copy of that one line, which meant every
new script acquired it by copy-paste and the base could never have been changed
in fewer than ten places. There is one copy now, and `check-script.py` fails any
absolute path written into a script, a skill or these docs.

## Repo layout

| Path | |
|---|---|
| `CLAUDE.md` | orientation: how to run things, and the house rules |
| `scripts/_env.py` | re-execs every script into `.venv`; import it first. Also the one path resolver and the ROOT/workspace split |
| `scripts/setup-python.ps1` | builds/repairs the environment, idempotent |
| `scripts/check-env.py` | the doctor — run this when an import breaks |
| `scripts/_encode.py` | the one place encoder keys are chosen: an intent in, one family's vocabulary out |
| `scripts/check-encode.py` | encoder self-test; proves the keys each encoder is sent are keys it takes |
| `scripts/check-dub.py` | dub self-test; no key, no TTS calls, no cost |
| `scripts/run-captions.py` | the orchestrator — start here |
| `scripts/transcribe-words.py` | faster-whisper → word-level JSON | (`--hotwords-file` for brand names it has never seen)
| `scripts/detect-overlays.py` | finds the source's own lower-third graphics |
| `scripts/build-captions-ass.py` | words + preset → styled ASS |
| `scripts/verify-captions.py` | proves sync by probing rendered frames |
| `scripts/transcript-outline.py` | skim a transcript; find the time of a phrase |
| `scripts/_ytchapters.py` | chapter-marker rules, and what YouTube really enforces |
| `scripts/yt-set-chapters.py` | write chapter markers into a video's description |
| `scripts/yt-set-banner.py` | set a channel's banner (header image), keeping its branding fields |
| `scripts/yt-audit-chapters.py` | which videos on a channel actually show chapters |
| `scripts/cut-clips.py` | manifest → standalone clips cut out of a long video |
| `scripts/_overlay.py` | drawing and filter helpers shared by the burned-in graphics |
| `scripts/_progress.py` | publishes an ffmpeg render's position for the status line |
| `scripts/render-status.py` | the Claude Code status line for this repo |
| `scripts/handle-overlay.py` | animated social-handle badge, drawn and burned in |
| `scripts/name-label.py` | lower-third name label, drawn and burned in |
| `scripts/image-overlay.py` | an image over the film — wipe/fade/slide, plus the background treatment |
| `scripts/html-to-image.py` | an HTML page → a transparent PNG, via headless Edge/Chrome |
| `scripts/make-card.py` | design a card: spec + template + brand → page → PNG |
| `scripts/dub-clips.py` | translate a clip and speak it back into its own cadence |
| `scripts/dub-translate.py` | per-slot translation under a time budget |
| `scripts/dub-tts.py` | neural TTS with word boundaries and rate control |
| `scripts/sync-tracks.py` | line up a silent screen capture with the camera take, and prove it |
| `scripts/screencast-cut.py` | drop the dead air and composite the two into one film |
| `scripts/screen-activity.py` | measure when a silent screen recording is doing something, per region |
| `scripts/screen-cut.py` | cut/speed/blur silent screen recordings into one film |
| `scripts/scan-pii.py` | OCR a recording for card numbers, CVVs, IBANs, phones and addresses |
| `scripts/make-proxies.py` | transcode a manifest's sources once, at the working size |
| `scripts/track-blur.py` | follow a secret's own pixels through a recording; emit the blur mask; `--recall` measures it |
| `scripts/redaction-review.py` | the before/after sheet of every redaction; the stop before a render |
| `scripts/render-gate.py` | search the secrets' pixels on the finished film; `--patch` the manifest |
| `scripts/_runlog.py` | the run log writer: one JSONL record per stage, flushed as it happens |
| `scripts/run-log.py` | the run log reader: what ran, how long, and how it ended |
| `scripts/_gpulock.py` | the single-run GPU lock: one heavy job on the 4 GB card, dead holders stolen rather than waited on |
| `scripts/gpu-lock.py` | the lock reader: who holds the card, and `--clear` when the holder is gone |
| `scripts/check-gpulock.py` | lock self-test incl. a real spawn/kill/recover cycle; no GPU, no files |
| `scripts/check-openings.py` | does a short open on a settled face? lead-in silence + contact sheets; no encode |
| `scripts/check-caption-space.py` | is the caption card sitting on the speaker's face? reads the RENDER, per caption group |
| `scripts/measure-caption-band.py` | where does a channel park its caption card? temporal median over their own shorts — a single frame cannot tell a caption from a black turtleneck |
| `scripts/audit-caption-glue.py` | which shipped renders carry split punctuation ("60 ,000") inside their actual window? free, per deliverable |
| `scripts/shortlist-moments.py` | verify a real SELECTION happened before any short is cut: resolves and prices every shortlist candidate; no opinion on counts or length — the user says what they want |
| `scripts/check-shorts.py` | shorts-path self-test: hook gate, pads, crop windows, grouping typography, caption-space geometry; no GPU, no encode |
| `scripts/import-footage.py` | desktop + phone captures into a project, ordered by real capture start |
| `scripts/screencast-pipeline.py` | the twelve stages in order, cached, with two stops (the sheet, the draft) |
| `scripts/review-ingest.py` | the user's narrated review recording → remarks mapped to source frames |
| `scripts/check-screen.py` | silent-screencast self-test; no GPU, no files, no OCR |
| `scripts/tighten-cut.py` | one already-composited recording: shorten its pauses, drop its stumbles, remove the parts you name |
| `scripts/shot-detect.py` | read an edit back off a finished film: where it cuts, and on which angle |
| `scripts/split-cameras.py` | conform a programme, then rebuild the camera tapes it was cut from |
| `scripts/conform-tapes.py` | put N recordings from different devices onto one frame rate and size, provably |
| `scripts/sync-audio.py` | line up N tapes that share a soundtrack, by FFT correlation |
| `scripts/angle-cut.py` | cut one film out of N synchronised cameras, switching full frame |
| `scripts/compare-videos.py` | score one film against another frame by frame, and pass or fail it |
| `scripts/auto-switch.py` | choose the camera from the soundtrack alone: diarize, then apply a cutting grammar |
| `scripts/debug-notes.py` | burn a running commentary onto a film: what the cut did here, and why |
| `scripts/check-multicam.py` | multicam self-test; no GPU, no files, no cost |
| `scripts/import-iphone.ps1` | pull footage off a phone over MTP, verified by byte count |
| `scripts/yt-upload.py` | upload a render to YouTube, channel-guarded and verified |
| `scripts/yt-delete.py` | delete videos from YouTube, channel-guarded, dry-run by default |
| `scripts/yt-set-disclosure.py` | read or set the "altered or synthetic content" flag; find which watch pages show "Made with AI" |
| `scripts/yt-fetch-transcripts.py` | pull audio + word transcripts for published channel videos |
| `scripts/yt-audit-chapters.py` | verdict per channel video: has chapters, needs them, or too short |
| `scripts/verify-chapters.py` | check a chapter list against the transcript before it goes live |
| `scripts/chapter-thumbs.py` | contact sheet of the frame each chapter timestamp lands on |
| `scripts/check-script.py` | conformance check for new/changed scripts (see the check-script skill) |
| `scripts/_project.py` | the project-metadata writer every finishing script calls |
| `scripts/project-scan.py` | bootstrap and doctor for project files |
| `projects/<id>/` | one video: metadata + manifests committed, content gitignored — see `## Projects` |
| `config/presets/` | all visual styling |
| `config/vocab/` | hotword lists — the brand names and acronyms an ASR model has never seen |
| `config/labels/` | the lower-third name label's styling |
| `config/handles/` | handle-badge styling and motion |
| `config/overlays/` | image-overlay animation, layout and background treatment |
| `config/cards/templates/` | card layout archetypes — the *shape* of a card |
| `config/cards/brands/` | brand tokens — the *look*; swap one to re-skin every template |
| `projects/<id>/cards/` | card specs (the *words*), committed |
| `projects/<id>/assets/` | authored overlay artwork — hand-written pages and logos, committed |
| `fonts/` | Montserrat Bold (SIL OFL 1.1, see `fonts/OFL.txt`) |
| `docs/karaoke-captions.md` | design notes and the traps behind them |
| `.claude/skills/` | Claude Code skills: captions, shorts, dub, multicam, name-label, image-overlay, project |

`sources/`, `audio/`, `transcripts/`, `outputs/`, `temp/` — at the top level
and inside each project folder — are working directories and are
**git-ignored**: they hold third-party video and material derived from it,
which is never committed. The top-level ones are the legacy shared layout;
new work lives under `projects/`.

Of those, `transcripts/` is the only expensive artifact (minutes of GPU time);
everything in `temp/` regenerates in seconds.

## Gotchas worth knowing

- **PowerShell `Get-Content -Raw` + `Set-Content` corrupts UTF-8 source.** Windows PowerShell 5.1
  reads a BOM-less UTF-8 file as the ANSI code page and writes it back that way, so a quick
  search-and-replace turned "→" in a Python file into "â†’", which then rendered on a gallery
  image (2026-11-24). Edit with the Edit tool or Python (`open(..., encoding="utf-8")`); to
  repair, `text.encode("cp1252").decode("utf-8")`.
- **An Android system picker draws a black frame before its first real one** and a black bar
  as it closes. Cut a screen recording's picker segment from its first drawn frame to just
  before the close (`--frame` both ends).
- **A cache that lives as long as the process grows with the batch, not with the film.** The
  studio server makes one film's pictures and moves on; `share.py --missing` ran 55 films in
  one process, `_thumb.load_still` kept every decoded still (2,196, 13.7 GB), and two films being
  made on the same 16 GB VM failed with `Control request timeout: initialize` -- Claude could not
  even start (KI-045). Two rules now, both enforced by `studio/test_memory.py` in the release
  gate: a module-level cache of anything large is bounded (`_thumb.STILLS_MB`, least recently
  used first); and every `systemd-run` in the deploy scripts carries `-p MemoryMax=` or says on
  the line above `# memory: uncapped -- <why>`. `ops.sh status` warns under 2 GB available and
  names the biggest process -- read it before and during any batch job on the VM.

- **`-shortest` with a subtitle track cuts the film where the subtitles end.** A film's last
  caption ends before its last frame, and `-shortest` counts the subtitle stream: a 40 s film
  came out 38.57 s with its end card gone. Mux with `-t <duration>` and assert the duration
  afterwards (`sketch-render.py` does).
- **`eleven_v3` clips the last syllable of most takes.** Measured: 16 of 18 takes ended above
  -30 dBFS, mid-word. Render "line + tail word" and cut in the silence before the tail
  (`sketch-vo.py`); the line also gets a sentence-final ending that way. `mp3_44100_192` is a
  403 below the Creator tier, so ask for `mp3_44100_128`; a TTS-scoped key gets 401 from the
  music and sound-effects endpoints, which is why sketch films synthesise both.
- **Chromium's blob store does not keep up with a frame export.** `canvas.toBlob()` per frame
  failed with "Failed to fetch" after ~100 frames; the export posts raw RGBA from
  `getImageData` instead (also twice as fast: no PNG encode or decode). An HTTP/1.0 server
  opened a new connection per 8 MB frame and a render died on the one that got reset, so the
  frame server speaks HTTP/1.1 keep-alive and the page retries a failed POST.
- **Killing Chromium's parent on Windows leaves its children running.** A 1.3 GB renderer
  outlived its run; `sketch-render.py` takes the whole tree with `taskkill /T`.
- **Python's `hash()` of a string is salted per process.** A drum seeded from `hash(piece)`
  sounded different every run; seed from the characters instead.
- **`"swell": [from, to]` read as beats.** In `gliss` and `roll`, `from`/`to` are beats, so a
  studio film wrote `"swell": [24, 30]` meaning "swell over beats 24-30". It is a gain ramp:
  every string chord played 24-30x (+28 dB), from 16.5 s to the end, over the narration. Two
  things let it through: nothing checked a score's volumes, and the studio's `sound` tool
  returned the script's last 15 lines -- the stage timings -- so even `levels: true` never
  showed Claude the balance. Now: `check_score` refuses volumes outside 0..1.5 (33 real scores
  peak at 0.95), the voice gate holds the music 8 dB under the voice, and the tool reads
  `audio/balance.json` (studio film ssemfm, 2026-09-26).
- **A film that opens on blank paper looks broken.** A 0.35 s fade in from the paper colour
  plus a draw-on that started at zero gave six identical blank frames and a slow fade: the
  first thing a viewer saw was nothing. `SK.film` no longer fades in unless asked, and the
  opening draw-ons start part-way. `ffmpeg ... -vf signalstats` on the first 40 frames
  (YAVG) shows where the picture actually starts.
- **A world-space paper texture balloons in a wide shot.** At zoom 0.4 its grain turned into
  blotches; the engine draws paper in screen space and slides it with the camera.

- **`-hwaccel cuda` fails the INPUT, so a missing card reads as a broken
  source file.** It is NVDEC on the input and a different axis from the NVENC
  keys on the output; nothing translates between them, and a build that lists
  `cuda` under `ffmpeg -hwaccels` lists it on a machine that has never had an
  NVIDIA driver — the same lie `-encoders` tells. Eight call sites spelled the
  flag inline; the four in `scan-pii.py` and `film-redact.py` had no fallback,
  so on an AMD box the redaction pipeline could not read a frame while every
  render on that box was fine. Ask `_encode.decode_args()`, which probes by
  decoding a frame it encoded itself and returns nothing when NVDEC is absent.
  Do not infer it from the encoder: NVENC and NVDEC ship on different silicon
  and a card can have one without the other.

- **Whisper emits punctuation as its own word, and a caption card joins words
  with a space.** The transcript for a number is `"60"` then `","000"`; for an
  abbreviation it is `"U"` then `".S."`; a percentage arrives as a bare `"%"`;
  a hyphenated word splits at the hyphen. Every word here is drawn as its own
  positioned event, so the obvious join shipped `60 ,000` and `15 ,000` onto a
  Bloomberg short, and `U .S.` behind it — and a dub sent `60 ,000` to its
  translator. The repair therefore lives in the ONE loader every consumer
  shares — `glue_words()` in `transcript-outline.py`, applied by
  `load_words()` — so captions, phrase anchors, dub units and outlines all see
  the same text; the raw `words.json` on disk stays verbatim ASR output.
  Gluing cannot break `start_text`/`hook` matching: `fold()` strips
  whitespace and punctuation and `index()` concatenates with no separator, so
  raw and glued words build the identical haystack (pinned in
  `check-shorts.py`). The merged word spans both timing windows so the
  caption spotlight stays honest.
  **Do not "glue anything that starts with punctuation".** Measured across this
  repo's nine transcripts there are 358 such tokens, and two families are
  words: 57 standalone en/em dashes (Ukrainian punctuation, spaces on both
  sides) and 19 opening guillemets (`«Дельта»`). A lone `&` is `Point & Figure`
  and a lone `-` is a dash; the same characters *attached* to something
  (`&A`, `-to`) are suffixes. `%` is the one glue character that is still glue
  when it stands alone. `$14` needs nothing — it already arrives whole.
  `check-shorts.py` pins all of it, negatives included.

- **`max_line_width_px` above ~539 does nothing on a vertical cut.**
  `scale_style()` scales it by the height ratio and then clamps it to
  `0.94*W - 2*pad_x` — 958 px on a 1080-wide frame — because the card, not the
  text, is what must fit. Going landscape → vertical multiplies by 1.78 while
  the frame gets *narrower*, so any authored value over about 539 hits the
  clamp and every larger number is the same number. Run
  `build-captions-ass.py --sweep` (with `--words --style --scale-to --range`)
  to see the table for the words that will actually render — a flat width
  column is the clamp binding, not a bug in the sweep. The structural answer
  is `grouping.wrap` in the preset, a CHANNEL property measured off their own
  graphics: `"none"` for a single-line-strap style like Bloomberg's (grouping
  refuses any card needing a second line, so long words carry fewer per
  card), `"no_orphan"` where two-line cards are on-style but a stranded
  single word is not (`layout()` pulls a word down — classic widow fixing),
  `"allow"` for the old behaviour. "HORRENDOUS JOB / HORRENDOUS" and "the
  models are going / to" both shipped before the policy existed; per-clip
  `max_words` overrides through `clip_style()` remain for the rare clip that
  genuinely differs from its channel.


- **A 9:16 crop does not remove the source's own lower third — it slices it.**
  Going 16:9 → 9:16 spends width, not height, so a broadcast banner at the
  bottom of the source survives the crop with its text cut mid-word. The first
  Bloomberg Tech short read `ED TALKS FOR HUGGING` across the bottom and cut the
  `Ian King` name card in half, under our own caption card — two competing lower
  thirds, one of them broken. Fix it in the crop, not with the overlay-dodge:
  `overlays.colour` only *lifts* our card clear of theirs, it cannot delete
  theirs. Measure where their graphics start (Bloomberg's name card steps in at
  source y=697, the banner's white at y=920), then set `crop_zoom` and `crop_y`
  so the window ends above it. And check whether the shot is boxed: a studio
  frame has its background above the video box too (top edge at y=63 here), so
  the window has to start below that or a hard band lands across the top.

- **The tracker will pan across the seam of a two-box shot.** `auto-reframe.py`
  classifies an interview two-shot as `pan` and interpolates between the two
  faces, which walks the window off one subject and onto the gap, ending with
  half of each box in frame. It is not a `pad` case, so nothing warns you.
  Review any shot where the x keys move a long way in a short time, find the
  real cut (a centre-column brightness step: 66 → 93 between two seconds here),
  and hold the window static on one subject in the `.reframe.json` sidecar.

- **The `fps` filter labels the slot, not the frame.** `-vf fps=0.25` emits,
  for the output frame stamped 16 s, whichever input frame fell inside that
  4-second slot — and rewrites its timestamp to 16.0. A template cut at exactly
  16.0 landed on a Notepad window instead of the spreadsheet cell OCR had read
  at ~20 s; tracker recall was 46 % on frames it had cut its own templates
  from. Sample with `select=not(mod(n\,STEP))` and read the frame's own
  `pts_time` from `showinfo` (`scan-pii.py`).
- **Reading a child's stderr before its stdout deadlocks.** Waiting for the
  `showinfo` line before reading the frame bytes blocks ffmpeg on a stdout
  nobody drains, while this side waits for a line ffmpeg has not reached.
  Read the frame first; the log line for it is already out.
- **A filtergraph on the command line has a 32 KB ceiling on Windows**, and it
  fails as `WinError 206: The filename or extension is too long`, which names
  the wrong thing entirely. Use `-filter_complex_script` (`screen-cut.py`).
- **`concat` over ten file inputs buffers the nine it is not reading**: 2.8 GB
  RSS and output frozen at 25 MB. Render per source; join with the concat
  demuxer and `-c copy`.
- **Per-rect blur chains are quadratic in the wrong thing.** 138 rects as 138
  split/crop/blur/overlay chains ran at 0.0024× — a 56-hour ETA. Blur the frame
  once and composite it back through one mask (`masked_blur`, or the tracked
  mask stream).
- **Pixelate costs 17× a filled box** (35 s vs 2 s per 10 s of video at 18
  rects), because each mosaic is its own scale-down/scale-up per frame.
- **`boxblur` caps chroma radius at half the luma cap** in yuv420p —
  `Invalid chroma_param radius value 21, must be >= 0 and <= 16` kills the
  render. Clamp the two planes separately.
- **`drawtext` with no `fontfile` dies on Windows** (`Fontconfig error: Cannot
  load default config file`). Always pass a font.
- **`_progress.begin()` returns the path ffmpeg must be given as `-progress`.**
  Declaring the job without wiring it leaves the status line reading an empty
  file and reporting "stalled" for the whole encode.

These are load-bearing; `docs/karaoke-captions.md` has the full list with
evidence.

- **A zero-length word from Whisper steals a centisecond from the next one.**
  Whisper emits `start == end` wherever it clips a word at a segment boundary
  (10 of 3795 words on one film here, 13 of 2768 on another). The caption
  builder gives such a word a synthetic 1 cs duration — and if the following
  word starts at that same instant, the two groups overlap by exactly 1 cs and
  `selfcheck` refuses the whole file. The refusal blames `min_active_ms` and
  `max_words`; on a dense 19-minute Ukrainian podcast **six settings of that
  pair all failed by exactly 1 cs**, which is the tell that neither was the
  cause. `sanitize()` now orders each word's start against the previous word's
  **end** rather than its start: a no-op on a well-formed transcript, a repair
  on a degenerate one.

- **A venv does not protect you from `PYTHONPATH`,** and neither does pip. A
  global `PYTHONPATH` aimed at another Python's site-packages makes 3.13 load
  3.11's compiled extensions (`DLL load failed`, or a bare segfault under Git
  Bash) — *and* convinces pip those dependencies are already satisfied, so it
  installs a venv quietly missing `yaml` and `idna`. `setup-python.ps1` clears
  the variable before installing and finishes with `pip check`; `_env.py` clears
  it for every child process. This is handled now: run scripts as plain
  `python scripts/<name>.py`.
- **A brand name Whisper has never heard becomes three different words, and
  captions burn that in.** One 5-minute demo produced "Instafili", "Instafil"
  and "Instafield" for the same product, plus "flat and PDF" for *flatten PDF*
  and "W994" for *W-9*. Patching the transcript afterwards is the wrong end of
  the problem — the timings belong to words the model actually decoded. Feed the
  vocabulary in first: `transcribe-words.py --hotwords-file config/vocab/<x>.txt`.
  It uses faster-whisper's `hotwords`, **not** `initial_prompt`, because
  `condition_on_previous_text` is off here (it caps a repetition loop at one
  window) and that also stops `initial_prompt` reaching past the first 30
  seconds. Keep the list to words the model gets wrong: every hotword nudges the
  decoder, so padding it with ordinary English makes the transcript worse.
- **A transcript correction that spans a pause deletes words two passes
  later.** Spreading the replacement evenly from the phrase's first word to its
  last puts words INSIDE the silences the phrase contains; the pause cut then
  removes those silences, the remap drops every word sitting in one, and the
  film is captioned "So you just tool." where the speaker said "So you can just
  open this tool." Nothing errors — the words are simply gone, and you only see
  it by reading the finished transcript. `transcript-outline.apply_corrections`
  retimes one-for-one where the word count matches (every case-and-punctuation
  fix does), and otherwise lays the replacement along **spoken time only**,
  walking the old words' spans and skipping the gaps.
- **The caption sync probe could fail a provably correct ASS.** It sampled a box
  of ±(font size)/2 around each word's centre, and in any tight-leading preset
  the font size exceeds the line spacing — so on a two-line card the box for a
  word on line 1 reached down into line 2 and read the spotlight colour from the
  word underneath it. `verify-captions.py` clamps the box to 45% of the measured
  line gap now. If a probe ever disagrees with you, read the `Dialogue:` lines
  covering that timestamp first: the ASS is the ground truth, not the probe.
- **A flat bitrate floor is not a quality check.** `run-captions.py` used to fail
  any render under 1.5 Mbps as evidence that `-cq` had been ignored. A 720p
  screen recording of mostly-static pages legitimately encodes to 0.6 Mbps with
  the form text still pin-sharp, and the check failed a good render. What it is
  really trying to catch collapses the output far below whatever the **source**
  cost, so the test is now both: absolutely low AND under half the source's rate.
- **Room tone spliced to room tone clicks.** A pause cut joins two samples of
  the same quiet room at different phases, and the discontinuity is audible even
  though neither side is. `tighten-cut.py` ramps `join_fade_ms` (12ms) into and
  out of every segment — below the threshold of hearing as a fade, above it as a
  click. This is the artefact that makes an edit audible to somebody who was not
  looking for one.
- **A name label past the end of the film fails silently.** The overlay's
  `enable` expression simply never turns true; ffmpeg reports nothing, the
  render succeeds, and the card is not in it. `screencast-cut.py` checks every
  `name_labels` entry against the cut runtime — which is only known after the
  cut — for exactly this reason. `image_overlays` is checked the same way, and
  it is where a negative `at` gets resolved into a real time.
- **NVENC does not re-encode an identical frame identically.** A frozen stretch
  built with `tpad=stop_mode=clone` decodes back differing from itself by up to
  3/255, so `freezedetect` at the −60 dB this repo uses for screen recordings
  finds *nothing* in a 95-second freeze, and its span count is not even
  monotonic in the threshold. Do not verify synthetic footage with a freeze
  detector. `split-cameras.py` fingerprints every sampled frame and compares it
  against the programme frame the layout says it should be showing — which
  proves the *right* picture is in the *right* place, not merely that something
  is static. It scores 0.0002 against a 0.02 limit.
- **A global SSIM average cannot see a one-frame join error.** Measured: a
  render with one camera a single frame out scored a median SSIM of 0.9992,
  versus 0.9993 for the correct render. The signal is not in the average, it is
  in *which* reference frame each frame matches best — score every frame against
  the reference frame before, at and after it, and a shifted segment lights up
  immediately (665 frames, starting exactly at the offending camera's first
  live frame). Any comparator that reports only an average is reporting that it
  did not look.
- **ASS alpha is inverted, and `00` is opaque.** Writing an opacity straight
  into the alpha byte gets you `FF`, which is invisible — the text renders as
  nothing at all while the background box appears exactly as designed, so the
  filter looks like it half-worked. `debug-notes.py` takes an *opacity* and
  inverts it in one place for that reason.
- **A filter option value cannot hold a Windows absolute path.** ffmpeg splits
  filter options on colons, so `ass=filename=C:/x.ass` parses as an option `C`
  and a stray `/x.ass`, and the filterchain fails to build. Pass repo-relative
  forward-slash paths and run ffmpeg from the repo root — which also dodges the
  older trap that a backslash reaches libass as an escape and silently turns
  `temp\x.ass` into `tempx.ass`.
- **A downloaded file is usually not on the frame rate it claims.** The a16z
  clip averaged 23.9765 fps against a nominal 24000/1001. Conform before
  measuring anything to the frame, and conform with `setpts` by frame index
  rather than the `fps` filter — `fps=` hits its target by duplicating and
  dropping frames, so it silently changes the very thing being measured. Assert
  the frame count across the conform; `split-cameras.py` exits if it moved.
- **`crop`'s width and height are evaluated once,** when the filter is
  configured; only `x` and `y` re-evaluate per frame. So an animated crop cannot
  wipe a graphic on — the image overlay ramps the alpha with `geq` instead. The
  vertical pan works for the same reason in reverse: it moves `x` only.
- **`msedge --version` does not print a version on Windows.** It hands the
  argument to the already-running browser, opens a window, and exits 0; Chrome's
  hangs instead. Read the version-numbered folder Chromium installs beside its
  exe — otherwise a "free" check pops a browser open on someone's desktop.
- **A headless screenshot is opaque unless you ask twice.**
  `--default-background-color=00000000` gets you a transparent canvas, but any
  `background` on `html`/`body` paints over it, and the result is a white
  rectangle that looks like a filter bug. `html-to-image.py` checks the alpha
  channel afterwards and fails with the cause. Crop to the **alpha channel's**
  bbox, too: `Image.getbbox()` counts coloured-but-transparent pixels and keeps
  the margin you were removing.
- **Don't re-exec with `os.execve` on Windows.** It spawns a new process and
  kills the current one rather than replacing it, so the shell sees the parent
  die abnormally and the exit code is lost. `subprocess.run` + `sys.exit(rc)`.
- **libass sizes fonts by `usWinAscent + usWinDescent`, not `unitsPerEm`.** For
  Montserrat that's 1562 vs 1000, so a nominal 43 px renders at 0.64x. This is
  why `font.cap_height_px` exists.
- **Variable fonts don't work** — libass registers only the default instance, so
  requesting weight 700 silently falls back to Arial. Use a static TTF.
- **YouTube AI auto-dubs** appear as extra audio tracks; a naive format selector
  can hand you a dubbed language and produce a fluent transcript of the wrong
  words. The selector pins the original track.
- **Never seek with plain `-ss` when burning subtitles** — it rebases PTS to 0 so
  libass renders the wrong lines. Use `--preview`, which regenerates a shifted ASS.
- **`-b:v 0` is required with `-cq`** or NVENC ignores the quality target. It
  is NVENC's alone: AMF's `qvbr` and x264's `crf` already carry a quality
  target, so `_encode.py` emits it for the nvenc family only.
- **AMF's quality scale runs BACKWARDS from every other encoder here.** `-cq`,
  `-crf` and a raw QP all mean "smaller number, better picture". AMF's
  `-qvbr_quality_level` means the opposite. Measured on this Vega 10 by VMAF
  against a crf-12 reference, 20 s of 1080p30 of real footage:

  | `qvbr_quality_level` | VMAF | size |
  |---|---|---|
  | 10 | 81.92 | 505 KB |
  | 21 | 88.26 | 1130 KB |
  | 28 | 91.68 | 1527 KB |
  | 34 | 92.87 | 1875 KB |
  | 40 | 93.64 | 2240 KB |
  | 46 | 94.55 | 2781 KB |

  Monotonic across the range, and inverted. Handing the manifest's number
  straight over — which `_encode.py` did at first — makes `cq: 16`, the value a
  conform uses *because* it wants the highest quality, ask AMF for nearly its
  lowest. Every AMF render came out quietly worse than asked, and the symptom
  reads as a *virtue*: the file is smaller, which looks like efficiency rather
  than loss. `amf_quality()` inverts it, and `check-encode.py` now asserts the
  direction on every family — that cq 16 really does ask for better pictures
  than cq 30, whatever key the family spells it with. It also asserts that the
  list of families it walks still covers `_encode.RATE`, so a family added
  without a direction test fails rather than passing unexamined.
- **VideoToolbox runs backwards too, and its quality key is not in its own
  option list.** There is no `-cq` and no `-crf` on `h264_videotoolbox`;
  constant quality is the generic `-q:v`, which `ffmpeg -h
  encoder=h264_videotoolbox` does not print at all because it is
  AVCodecContext's `global_quality`. It runs 1..100 with **bigger meaning
  better**. The mapping is anchored on libx264 rather than stretched to fill
  the range, because what a manifest means by `cq: 21` is "what crf 21 looked
  like" — measured by VMAF on clean 1080p and on the same clip with grain:

  | | clean | grainy |
  |---|---|---|
  | `crf 21` | 97.38 | 96.93 |
  | `-q:v 62` | 97.32 | 97.21 |
  | `crf 16` | 98.77 | |
  | `-q:v 69` | 98.20 | |

  which puts the slope at 1.4 points of `-q:v` per point of `cq`. On the grainy
  clip the VideoToolbox file was less than half the size at the better score.
- **`ffmpeg -encoders` lists what the BUILD supports, not what this machine
  can do.** A full Windows build lists `h264_nvenc` whether or not an NVIDIA
  driver was ever installed — so the string test `check-env.py` used to run
  passed on an AMD box and reported "environment OK" while every render died
  with `Cannot load nvcuda.dll`. A doctor whose test the broken machine passes
  is worse than no doctor. Encoders are probed by **encoding a frame**, cached
  against the ffmpeg version.
- **A probe frame that is too small reports a working card as broken** — the
  same lie the other way round. A hardware encoder refuses a frame under its
  alignment with the same "could not open encoder" it gives a missing driver.
  Measured on this Vega 10: 64x64 fails, **160x120 fails** (120 is not a
  multiple of 16), 128x128 and 176x144 pass. `_encode.PROBE_SIZE` is 320x240
  and is a measured floor, not a round number — do not shrink it to make the
  probe cheaper.
- **A `preset` is a per-family word, not a universal one — and one family has
  no such word at all.** `p5` is NVENC's; AMF's are
  `speed`/`balanced`/`quality`/`high_quality`; x264's are `medium`/`slow`/... .
  Give AMF or x264 a `p5` and it exits on `invalid preset 'p5'` before a frame
  is read. Worse, AMF's *numbers* are not portable either — `h264_amf`'s
  presets run 0..3 and `hevc_amf`'s run 0..15, so `-quality 2` means different
  things on the two. `_encode.py` passes AMF presets by **name**, which both
  accept. VideoToolbox has no preset ladder in any spelling, and the three
  options that look like one are no-ops: `-prio_speed 1`, `-realtime 1` and
  `-spatial_aq 1` each produced a byte-identical file in the same 1.44 s on an
  M-series. Its speed entry is empty for that reason, not by oversight — the
  same kind of measurement as AMF's empty tuning block above.
- **`crop` has no `eval` option** — that is `scale`/`overlay`/`drawtext`. Its
  `x`/`y` are flagged runtime-tunable and already re-evaluated per frame, which
  is what lets the vertical crop pan. Passing `eval=frame` is a hard error.
- **The `ass` filter eats Windows backslashes.** `temp\05-x.ass` reaches libass
  as `temp05-x.ass`, because `\0` is an escape. Forward slashes everywhere.
- **`grouping.max_words` and `timing.min_active_ms` interact.** The builder's
  `group N overlaps group N-1` check fires when a group's per-word min-active
  cascade runs past the next group's start — which depends on where the group
  seam happens to fall. Changing one of the two and re-testing only one clip
  will look fine and break another. Tune them as a pair, re-test every clip, and
  never edit the builder to silence the check.
- **`aselect` silently passes every audio frame on ffmpeg 8.0.1.** The
  `select`/`aselect` pair is the usual way to drop spans in one pass, and the
  video half works. Measured on the same file with the same expression: video
  came out at 4.00 s, audio at 518.36 s — the full tape, picture racing ahead of
  sound. `atrim` is exact. `screencast-cut.py` therefore cuts with
  `trim`/`atrim` + `concat` throughout, and its duration assertion is what
  caught this (a 40 s preview rendered 1036.80 s, which is 2x the camera).
- **A phone's rotation tag can be wrong, and `-noautorotate` is not the fix.**
  IMG_2695 was shot with the phone mounted flat, so iOS wrote `rotation=-90`
  onto footage that is already upright. `-noautorotate` stops ffmpeg *applying*
  it but the bogus matrix is then **copied onto the output**, and every player
  turns the finished 1920x1080 film on its side while `ffprobe` still reports
  1920x1080. `-display_rotation:v:0 0` before the input rewrites the value
  instead, and nothing propagates. Read the tag as evidence, look at a frame,
  then decide — this repo has been bitten from both directions: ignoring a real
  rotation gives portrait footage a landscape crop.
- **An image input used by `alphamerge` or `overlay` must be `-loop 1`, and then
  the filter needs `shortest=1`.** A bare PNG is a one-frame stream, so a
  rounded-corner mask applies its alpha for exactly one frame and the square
  turns opaque for the rest of the film. Add `-loop 1` and the stream becomes
  *infinite*, so `alphamerge` waits forever for it to end: ffmpeg writes a
  file that grows and never gets a `moov` atom. You need both.
- **`trim` does not seek, it decodes and discards.** Without an upper bound
  ffmpeg reads every input to EOF no matter how little of it the film uses. `-to`
  as an *input* option caps the read without shifting timestamps the way `-ss`
  would — which matters when the trim times are absolute.
- **CUDA decode is not automatically faster.** On the 4K screen capture,
  `-hwaccel cuda` measured 10.2 s per 60 s of footage against 3.6 s on CPU: the
  content is static screen capture that decodes trivially, and the round-trip to
  the GPU costs more than it saves. Measure before reaching for it.
- **An ffmpeg option before an `-i` belongs to THAT input.** Adding badge PNGs
  to a cut turned a `-t` that used to sit next to the source into the *PNG's*
  duration, and the clip silently ran to the end of the source. `-ss` before the
  source, `-t` after every input. `cut-clips.py` checks the output duration
  against the plan, which is how that showed up as an error rather than as five
  eight-minute "shorts".

- **edge-tts's default boundary mode is `SentenceBoundary`.** Ask for
  `boundary="WordBoundary"` or you get audio and no word marks at all — and the
  dub's captions are timed from those marks. It also pads ~0.36s of silence onto
  the tail of a line, which has to be trimmed with the marks shifted to match,
  or every dubbed phrase starts late.
- **Give a translator a word budget and it will treat it as a ceiling.** The
  first dub came in short on 14 of 26 lines, and the fitter drawled the voice at
  its `-18%` floor to cover the gaps. Word the budget as a target to hit and say
  why (silence under a moving mouth looks worse than a slightly long line).

- **ElevenLabs' character-level alignment returns overlapping words** where
  edge returns none, and the caption builder rightly refuses to write an ASS
  whose groups overlap. `dub-tts.monotonic()` fixes the marks — and has to run
  *after* the silence trim, not before: the trim shifts every mark and clamps at
  zero, which collapses each word that began inside the trimmed lead onto 0.0
  and recreates the exact overlaps. A guarantee established early is not a
  guarantee if a later transform can violate it.
- **A TTS-scoped ElevenLabs key cannot list voices.** `GET /v1/voices` and
  `/v1/user/subscription` 401 with `missing_permissions` while synthesis works
  fine, so voice ids have to be kept by hand in
  `config/elevenlabs-voices.json` — and only the ones marked `verified: true`
  there have actually been called. Two shipped ids in that file used to 404.
- **A media player holding the previous render open** makes the final rename
  fail with EACCES on Windows, discarding a finished encode over a file lock.
  `cut-clips.py` waits it out.

## Legacy

`scripts/transcribe-audio.py` (OpenAI Whisper API) and
`scripts/generate-voiceover.py` (ElevenLabs TTS + ducking) predate this pipeline
and are unrelated to captions. Both have known bugs — `transcribe-audio.py` puts
the transcript text in its `file` field, and `generate-voiceover.py` computes
per-line start times then concatenates clips end to end, ignoring them.
`WORKSPACE-SETUP.md` and `docs/QUICKSTART.md` documented that original scaffold
— shared `sources/ outputs/ audio/` folders, a hand `pip install requests`, no
`_env` bootstrap — and were deleted rather than half-corrected: a document that
contradicts the code is worse than no document, and git keeps them. The same
went for their `config/video-specs.template.json`, a hand-authored per-video
project document, when `projects/<id>/project.json` replaced the idea: no script
ever read or wrote the template, so it silently rotted, which is the failure
mode the project files are designed against (see `## Projects`).

<!-- dev-only: tester-export -->
## Sharing the tooling: the tester copy

The dev repo cannot be handed to an outside tester: it carries the business
docs, every project journal with our publish history, and manifests that quote
fragments of the very secrets the redaction pipelines blur.
`make-tester-repo.py` builds the copy that can be handed out — an **allowlist**
(scripts, config, fonts, skills, the reference docs), never an excludelist, so
nothing leaks that the script never read. `docs/tester-quickstart.md` ships as
the copy's `QUICKSTART.md`; `config/tester/settings.json` ships as its
`.claude/settings.json`, permission allow-list pre-seeded so a first session is
not forty prompts; the content dirs are recreated empty.

```powershell
python scripts/make-tester-repo.py --list             # what ships, what never does
python scripts/make-tester-repo.py --out ..\kitcut     # the tree, no history
python scripts/make-tester-history.py --list          # commits kept, text redacted
python scripts/make-tester-history.py --out ..\kitcut  # the tree AND the history
```

**`make-tester-history.py` is the one to use** — the commits are the record of
how the tooling was built and they are worth handing over. A plain clone cannot
do it: every excluded file still sits in the commit that added it, so the
history would ship what the tree does not. It rewrites all 79 commits with
`git-filter-repo` against the *same allowlist* (imported from the tree
exporter, so the two cannot drift), drops both exporters — they name the
excluded docs in their own constants — and redacts the text that points at what
stayed behind. Three failures found while building it, each now a check:
blanking a filename left CLAUDE.md's **summary** of the excluded doc in place,
so whole table rows go; a commit message's **body** spelled out the business
plan while its subject looked innocent, so full messages are scanned and a
flagged one that is neither rewritten nor explicitly reviewed FAILS the build;
and `config/` shipped wholesale, which included the chapter list of every video
we have published.

Three self-checks make the copy prove itself before it exists: CLAUDE.md is
scrubbed of references to the excluded docs by **exact-match replacements that
FAIL when the map's text drifts**; any region fenced by the dev-only HTML
comment markers in a shipped markdown file (like this section) is dropped —
and never write those markers literally *inside* such a region, the inner
close ends it early, which is how this paragraph's first draft shipped its
own tail; and the finished tree is scanned for excluded paths, forbidden
strings and surviving markers — a mention that survives fails the build
rather than shipping. A rebuild into a copy that
already has its `.venv`/`.git` is allowed, so iterating does not cost a
reinstall.
<!-- /dev-only -->

## Importing a film made outside the studio: what changed (2026-11-07)

Learned putting comic-studio's *A Silent Voice* (a 5:43 vertical film, not a sketch film) on kitcut.ai with
`studio/import_film.py`:

- **Any finished MP4 can come in** as a sketch-film folder made beside it: `sketch.json` (`slug`, `title`,
  `description`, `duration`, `fps`, `frame` `[1080, 1920]` for 9:16; the record's `frame` comes from it, the
  pixels may be smaller), `outputs/<slug>.mp4`, `outputs/<slug>_poster.png`.
- **Encode the master at 5 Mbps or less on the render machine first.** `media.make_web` copies a master at or
  under `WEB_MBPS` (5.5) as the web copy and re-encodes anything heavier where the import runs, i.e. the laptop.
- **`--vm` is out of date.** The studio no longer runs on an Azure VM (`kitcut-studio-1` is gone; `vm.sh` finds no
  address): its home is `/srv/kitcut/studio` on the home server. After the import, copy
  `temp/import-home/projects/<id>/` into `/srv/kitcut/studio/projects/<id>/` (tar over ssh as the studio's user)
  and check `studio.json` reads `state: done`. `import_film.py --vm` should learn that host.
- **Share text.** The film page's description is the record's `share.description`, used only when `share.title`
  is set too (the site's `publicShare` drops a share without a title); otherwise it is the made-film line
  ("Claude Opus 5.5 wrote, animated, narrated and scored it from one prompt"), which is false for an import. Set
  both on an imported film's `studio_runs` record. The `/v/<short>/<slug>` page shows the change at once; `/film/<id>`
  after its cache.
- **Public is the gallery and KitCut TV, not search:** every film made since `NOINDEX_FROM` (2026-10-27,
  `lib/filmmeta.js` in the site) is noindex, listed or not.
- **A project can be made without the site** (the KitCut connector was down): a `projects` document with the
  fields the others have (`_id` `p-` + 10 letters/digits, `user_id`, `org_id`, `name`, `brief`, `look`, `seconds`,
  `from_account_cast`, `keep`, `watermark`, `created_at`, `updated_at`, `archived_at: null`).
