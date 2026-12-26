# Known issues and limitations

The register. One entry per thing that bit us or that the tools cannot do,
with a fixed shape so a person and a script can both read it. This is the
canonical home; `docs/reference.md ## Gotchas` keeps the prose for traps in tools we
do not control (ffmpeg, libass, YouTube), project journals keep the history,
`docs/retro-*.md` keep the post-mortems — all three link here by id.

**Status** is the field that matters:

- `limitation` — by design; the tool cannot do this and the manifest must
  carry a hand decision. Do not spend time "fixing" it; know it.
- `open` — a real bug or cost we know about and have not fixed. Next work.
- `fixed` — kept for the symptom → cause lookup. Do not delete fixed entries;
  the symptom is what somebody will search for.

**Stage** names which pipeline stage the entry touches
(`import proxies activity ocr track recall review smoke render gate upload`,
or `all`). `screencast-pipeline.py` reads this file at start and prints every
`open` and `limitation` entry for the stages it is about to run, so the
register is seen, not merely stored.

Entry header format is fixed — `### KI-nnn · status · stage · title` — and
`check-screen.py` parses it.

---

### KI-001 · limitation · ocr,track · Recipient names are not redacted

**Symptom.** A recipient's name beside a blurred phone number stays readable.
**Cause.** The OCR model reads Latin and digits reliably and Cyrillic poorly;
a name is never a hit, so it never becomes a template. Promising to cover
names would be a promise the tool cannot keep.
**Workaround.** Decide per project: hand rects where a name sits beside a
tracked field in a regular layout, or accept (the user did, 2026-08-31 —
"they commented publicly; phones and addresses are the private part").
**Evidence.** `projects/books-giveaway/review-notes.md`.

### KI-002 · limitation · track · Selected (recoloured) text does not match its template

**Symptom.** A card number goes sharp exactly while the user highlights it.
**Cause.** NCC compares pixels; white-on-blue is not black-on-white.
**Workaround.** A hand rect over the field for the clip's duration; the
`--recall` harness names the frame.
**Evidence.** `desktop-104945`, journal 2026-08-31.

### KI-003 · limitation · track · Window-switcher thumbnails render secrets at arbitrary scale

**Symptom.** Alt-Tab shows a Notepad card titled `*4111… - Notepad` and the
PAN in its thumbnail; neither matches a template.
**Cause.** Thumbnail scale is not one of the three scales searched, and the
title text is a different font.
**Workaround.** Hand rect over the switcher card while it is up.
**Evidence.** `desktop-105144` @ 24–42 s.

### KI-004 · limitation · track · Photographed screens (handheld footage) track poorly

**Symptom.** Recall drops on a phone-camera clip of a laptop screen.
**Cause.** Moiré, lens softness and motion between frames; NCC at 0.86
holds only intermittently. Measured 85.7 % on `PXL_20260831_181726168`
after the timestamp fix (14 % before it — that number was the bug).
**Workaround.** One hand rect per field, gated to the seconds it is on
screen; `--recall` counts hand rects as coverage.

### KI-005 · open · track · Tracking cost: half the frame-diff, half the sweeps

**Symptom.** Tracking 47 minutes of footage took **82 minutes** with five
workers (was 8 minutes before pooling and the full-resolution search); after
the first round of work, **10:04**.
**Measured breakdown** (2026-08-31, on `desktop-115024` — 17 min, 31,334
frames, the longest source and therefore the wall time of the parallel stage):

| part | cost |
|---|---|
| change detection, every frame | ~191 s |
| full sweeps (28,824 × 9.2 ms) | ~266 s |
| decode / pipe raw gray frames | ~64 s |
| local matches (6,633 × 1.5 ms) | ~10 s |

Sums to ~9.7 min against an observed 10:04, so the model is trustworthy.
**Half of it was not template matching at all** — see KI-020, now fixed, which
takes the first row from ~191 s to ~15 s.
**Done so far (131 s → 42 s on the 60-second test source, recall unchanged).**
Coarse-first for every template — a permissive half-scale prefilter (0.50) with
full-resolution confirmation of a few candidates, instead of full-resolution
sweeps for small text; foreign templates (pooled in from another recording)
patrolled every 60 frames instead of 15 and never on a page change; "warm"
shortened from 3 s to 1 s; no sweeps at all for a caret-blink change; scale
variants only for a warm template on a big change; one OpenCV thread budget per
worker (`--threads`, set by the pipeline).
**Still open — and now the whole cost.** Sweeps. 95 templates are considered on
every changed frame, and a template that is absent is swept on a timer (every
15 frames own, 60 foreign) whether or not the secret could be on screen. Bound
the patrol to the windows the OCR cache says that secret appears in, with a
slow patrol outside them. **Sized before building:** per-secret spans on the two
big sources average 28–33 % of the source, but the top secrets span 86–98 % (the
user's own phone and email sit in persistent UI) — so the honest ceiling is
maybe 2×, not the 3× guessed earlier, and the persistent templates are already
cheap because they stay locked and go through `local_search` at 1.5 ms.
**Evidence.** `projects/books-giveaway/temp/pipeline/track.json`.

### KI-018 · open · recall · Recall against the OCR hits overstates coverage

**Symptom.** Every source scored 90–100 % recall, and a dense OCR of the
rendered trailer then found **23 readable secrets in 75 seconds** — IBANs and
PANs on the Privat24 clip that recall had scored 9/10.
**Cause.** `--recall` scores the tracker against the same sparse OCR hits the
templates were cut from (0.25 fps = one frame in four seconds). A tracker that
covers exactly those frames and nothing between them scores ~100 %. The metric
shares its blind spots with the thing it measures.
**Fix.** Do not trust recall as an acceptance test — it is a *regression* test
for the tracker, useful because it is seconds. Acceptance is a dense scan of
RENDERED output: `scan-pii --fps 1 --skip-static 0` on the draft (75 s, ~2 min)
in the inner loop, and `render-gate.py` on the final. Raising the OCR sample
rate would narrow the gap but never close it.
**Evidence.** `projects/books-giveaway/temp/pii/DRAFT.pii.json`, 2026-08-31.

### KI-019 · fixed · review · The sheet shows first appearances, so it clears a secret its later frames leak

**Symptom.** The reviewer approved "iban 57" from the sheet; the same IBAN was
readable at 0:08–0:12 of the trailer.
**Cause.** One tile per secret is the right density for a human, but the tile
is its FIRST appearance — where the tracker is most likely to have it, since
that frame is usually the one OCR read.
**Fix.** The sheet remains the look review; correctness is the draft scan and
the gate. The sheet now says so in its header.

### KI-006 · fixed · ocr,track · The `fps` filter labels the sampling slot, not the frame

**Symptom.** Templates cut from OCR hit times were blank; tracker recall 46 %
on frames it had cut its own templates from; 183 leaks on a rendered film.
**Cause.** `-vf fps=0.25` emits, for the output frame stamped 16 s, whichever
input frame fell inside that 4-second slot — and rewrites its pts to 16.0. The
hit was at ~20 s.
**Fix.** `scan-pii.py` samples with `select=not(mod(n\,STEP))` and reads the
frame's own `pts_time` from `showinfo`. `track-blur.py` also probes the slot
when cutting a template, so scans made before the fix still work.
**Evidence.** `docs/retro-books-giveaway.md`; recall 46 % → 92 % on
`desktop-105144` from this alone.

### KI-007 · fixed · ocr · Rule changes forced a full re-OCR

**Symptom.** Three 30-minute OCR passes over the same footage in one session.
**Cause.** Only the matching hits were persisted; a rule tweak had nothing to
re-run against.
**Fix.** `--ocr-cache` keeps every OCR line per frame; `--from-cache` re-applies
the rules in seconds.

### KI-008 · fixed · render · A filtergraph on the Windows command line dies at 32 KB

**Symptom.** `WinError 206: The filename or extension is too long` — which
names the wrong thing entirely.
**Fix.** `-filter_complex_script`; `screen-cut.py` always writes the graph to a
file.

### KI-009 · fixed · render · `concat` over many file inputs buffers the ones it is not reading

**Symptom.** 2.8 GB RSS, output frozen at 25 MB, no error.
**Fix.** Render per source; join with the concat demuxer and `-c copy`.

### KI-010 · fixed · render · Per-rect blur chains are quadratic in rect count

**Symptom.** 138 rects as 138 split/crop/blur/overlay chains ran at 0.0024×
(a 56-hour ETA).
**Fix.** Blur the frame once and composite it through one mask — the tracked
mask stream, or `masked_blur()` for hand rects.

### KI-011 · fixed · render · Reading a child's stderr before its stdout deadlocks

**Symptom.** The sampler hung with ffmpeg alive and idle.
**Cause.** Waiting for the `showinfo` line before reading the frame blocks
ffmpeg on a stdout nobody drains.
**Fix.** Read the frame first; the log line for it is already out.

### KI-012 · fixed · review · A render was the first time the user saw the look

**Symptom.** Five full renders with black boxes, then pixelated panels, then
two sources cut — the ask was to blur a field. ~1.5 h.
**Fix.** `redaction-review.py`: a before/after sheet and a fingerprinted
approval; the pipeline refuses to render an unapproved look. Rule in the
skill: *if the user has not seen it, it is not approved.*

### KI-013 · fixed · recall · A detector was adopted without measuring it

**Symptom.** Three renders with a tracker whose recall was 27 %.
**Fix.** `track-blur.py --recall` — the OCR hits are a free ground truth; the
pipeline stops below `--recall-min`.

### KI-014 · fixed · gate · A sparse OCR gate read "clean" over a visible card number

**Symptom.** Sampling every 2 s missed the PAN in a Notepad window title;
dense OCR found it 25 minutes later.
**Fix.** `render-gate.py` searches the secrets' own pixels on the render at
1 fps and `--patch`es the manifest; sampling is not a safety check.

### KI-015 · limitation · ocr · OCR is CPU-only here

**Symptom.** ~3 s per 4K-page frame; 12–27 minutes per session.
**Cause.** The venv's `onnxruntime` has no CUDA provider, and swapping in
`onnxruntime-gpu` would replace the build `sherpa-onnx` depends on.
**Workaround.** Parallel per-source processes (`screencast-pipeline.py -j`),
`--skip-static`, the OCR cache. Revisit if a CUDA build that coexists with
sherpa-onnx becomes available.

### KI-016 · fixed · all · A long run piped through `tail` into a log kept only the tail

**Symptom.** The per-source recall table was not in the log and had to be
re-run to be read.
**Fix.** Stages write their own log; never `| tail` a background run.

### KI-017 · limitation · track · Templates only exist for what OCR read somewhere in the session

**Symptom.** A secret typed into a panel in grey 11-px text was never read by
OCR in that recording and had no template until another recording's scan was
pooled in.
**Cause.** The tracker follows pixels it was given; OCR is the only source.
**Workaround.** Pool every same-geometry scan (`--pii` defaults to the whole
manifest); for a secret OCR never reads anywhere, a hand rect.

### KI-020 · fixed · track,activity · A numpy frame-diff was half the tracker's runtime

**Symptom.** The tracker spent ~191 s on the 17-minute source before matching a
single template; nobody suspected the "did this frame change?" test.
**Cause.** `(np.abs(fr.astype(np.int16) - prev) > 12).mean()` upcasts 2 M
pixels into a fresh 4 MB int16 array and then walks it four more times — 5.7 ms
per frame, on **every** frame, changed or not.
**Fix.** `frame_change()` in `track-blur.py`: `cv2.absdiff` + `countNonZero` in
uint8, SIMD, no allocation. **0.35 ms — 13× faster and bit-identical**, verified
over 1800 real frames (max difference 0.0, every `CHANGE_SKIP` decision
unchanged) and end-to-end on `desktop-104945`, whose 12 mask PNGs, `masks.txt`
and box timeline came back byte-identical. `check-screen.py` locks the
equivalence against the numpy spelling, boundary case included.
The same line was in `screen-activity.py` (it needs the boolean array, so
`cv2.absdiff(fr, prev) > delta`): 3.99 ms → 0.23 ms, array-equal.
**Measured and rejected.** Computing the diff at quarter scale — 2.6 ms, *worse*
than full-res OpenCV (the resize costs more than the diff it saves) and it
changes the value, so `CHANGE_SKIP` would need re-tuning for nothing.

### KI-021 · fixed · render · The film was blurred before it was cut, so 83 % of the blur was discarded

**Symptom.** Rendering an 8-minute film out of 47 minutes of footage takes
6:30, and the encode is not the reason.
**Cause.** `build_filter()` applies the blur chain *before* the trims, so the
full-frame gaussian runs over all 47 minutes to keep 8. Measured on 60 s of a
real proxy, producing the same 10 s of output: decode only 1.1 s; cut, no blur
1.7 s; **blur before the cut 8.4 s; blur after the cut 3.5 s**.
**Disproved on the way.** Segment count is free — 100 trims cost 1.66 s against
1.72 s for one, so the 276-cut source is not slow *because* of its cuts. Decode
is free — 56× realtime.
**Fix.** Cut first, then blur. `build_filter()` now paints ONE mask upstream of
the trim -- the tracked mask stream plus a white `drawbox` per `blur`-mode hand
rect, each `enable`-gated in **source** time, which is the only timebase a human
can verify a rect against -- cuts that mask on exactly the picture's segment
boundaries, and runs a single gaussian after the concat. `box` and `pixelate`
rects stay per-rect and upstream: a crop is cheap and a mosaic must be built at
the rect's own scale. Where no tracker ran, the mask is a black frame derived
from the video, never a `color` source (the infinite-source alphamerge stall).
**Measured.** The longest piece (`desktop-115024`, 17 min in, 3:15 out), same
machine, nothing else running: **533 s -> 161 s, 3.3x**. In the pipeline the
render stage went from 0.37x to 1.6x realtime, because the old graph carried
TWO full-frame gaussians -- the tracked mask and the hand rects each brought
their own -- over all 47 minutes.
**Proved equivalent.** Every piece re-rendered and compared frame by frame
against the old-graph render: 14,400 frames, mean SSIM 0.9893-1.0000 per piece,
minimum 0.9839, and **zero frames below 0.98**. Same picture.
**Guarded.** `check-screen.py` asserts the shape: exactly one gaussian, after
the concat; the mask cut on the picture's own boundaries; every soft rect
painted and gated; a box rect still upstream; and no gaussian at all when there
is nothing to redact.

### KI-022 · fixed · gate · The gate sampled with `fps=`, so it patched the wrong seconds — four rounds, no change

**Symptom.** The render→gate→patch loop ran four rounds and rounds 2–4 found
the identical 9 hits; the manifest held the same three rects appended three
times. The frames the gate named were, on inspection, already blurred.
**Cause.** Two. `render-gate.py` sampled the render with `-vf fps=1` — the
slot-labelling trap of KI-006, in the one tool whose job is to name a frame.
The frame it called 133.0 s was at 133.47 s; that stretch of the film runs at
19x, so the label mapped to source 46.6 s while the sharp pixels were at
55.5 s, six seconds outside every window it wrote. And a hit was treated as
an instant: ±3 s of source around a guess, when at 19x one film-second is
nineteen source-seconds and the secret was sharp for a span.
**Fix.** Pass A samples with `scan-pii.frames_of` (`select` + `showinfo`, the
frame's own pts). Every template hit is then **refined** at full rate over
the interval between its neighbouring samples — one template, sixty frames,
sub-second — into the film span it is actually sharp for; the span is mapped
back through the cut and padded by a second, not the sample. An OCR hit,
which has no template to refine by, is widened by the local speed over the
whole unsampled interval. A patch that overlaps an existing gate rect for the
same secret **extends** it instead of appending a twin.
**Still true.** Pass A at 1 fps of film sees one frame in thirty; at 3.18x a
secret shown for under ~3 s of source can fall between samples. `--fps 2`
halves that window at twice the cost (pass A is ~7 min at 1 fps here).
**Evidence.** `projects/books-giveaway/temp/pipeline/converge.log` rounds 2–4;
the 30-fps sweep that located the sharp frames is in the journal, 2026-09-01.

### KI-023 · fixed · all · The Store Python's execution alias broke twice, and every script died invisibly

**Symptom.** Eight parallel workers printed their header line and vanished --
no traceback, no output files, no exit message. Then nothing python would run
at all: `python` gave `Permission denied` under Git Bash, `.venv\Scripts\
python.exe` gave `Unable to create process ... The specified disk or diskette
cannot be accessed`, and the real binary under `WindowsApps\...\python.exe`
gave `Access is denied`. Python 3.11 at `AppData\Local\Programs\Python\
Python311` kept working, which is what proves it is not the disk.
**Cause.** `%LOCALAPPDATA%\Microsoft\WindowsApps\python.exe` is an app
execution alias -- a reparse point, normally 0 bytes with a target. Its target
was gone (`LinkType` and `Target` both empty), so the alias resolved to
nothing. The venv is a shim onto that same alias, so the venv died with it.
`Get-AppxPackage` still reported `Status: Ok`: the package is fine, the alias
is not, and the package state does not tell you so.
**What did not work.** `Add-AppxPackage -DisableDevelopmentMode -Register`
failed with `0x80073D02` -- "resources it modifies are currently in use" --
because python processes were still alive (the status line runs one
continuously, and the killed workers left several). Killing the ones that
could be killed was not enough; some would not die.
**What triggers it.** Both breakages followed the same event: a pool of eight
`python3.13` workers killed hard, mid-run. Once the alias is dead the damage
self-sustains -- the status line spawns `python` every 3 s, each spawn fails
but still opens the package, and `Add-AppxPackage -Register` can then never
win the race (five attempts, 0x80073D02 every time).
**Fix, and it is structural.** A reboot cures the symptom and the next killed
worker pool brings it back. So this repo no longer depends on the Store
Python at all: python.org **3.13.15** installed user-scope via
`winget install --id Python.Python.3.13 --scope user`, and `.venv` repointed
at it -- `pyvenv.cfg` rewritten (`home`/`executable`/`command`) and the dead
alias stubs moved out of `WindowsApps`. Same `cp313` ABI, so `site-packages`
carried over untouched: no multi-GB reinstall, and `numpy 2.5.2 / cv2 4.14 /
onnxruntime 1.29` all import as before. **Do not copy the base `python.exe`
into `.venv\Scripts`** -- it then cannot find `python313.dll` and dies with
`0xC0000135`. The venv's own 255 KB redirector is correct; it reads
`pyvenv.cfg`, so repointing the cfg is the whole job.
**What proved the design.** `_env.bootstrap()` re-execs into `.venv` from
whatever interpreter starts it, so with the aliases gone `python scripts/x.py`
still worked -- entering through the leftover 3.11 and landing in 3.13.15.
That property is advertised in CLAUDE.md; this is the day it paid.
**The lesson that is ours, not Windows'.** A worker pool must write per-worker
logs and its parent must print their tails on failure. Eight children sharing
one stdout produced a silent death that looked like a hang, and an hour went
into blaming thread oversubscription for something that was never running.
`film-redact.py --detect` now gives each shard its own `detect.<i>.log`.

### KI-024 · fixed · ocr · Eight OCR workers were slower than one, and no env var could stop it

**Symptom.** `film-redact.py --detect` on 8 workers managed **0.21 rep/s**.
One process doing the same work, unthreaded, does **0.37 rep/s** -- the pool
was 1.8x slower than not having a pool, and the first 25 reps per worker ran
at 9.5 s/rep while the next 25 took 29 s/rep as the machine warmed up.
**Cause.** onnxruntime does not read `OMP_NUM_THREADS`, `ORT_NUM_THREADS`,
`OPENBLAS_NUM_THREADS` or `MKL_NUM_THREADS` for its intra-op pool. The parent
set all four and every worker still opened a pool per core: eight processes x
eight cores = 8:1 oversubscription, and the machine spent its time switching.
Measured proof that the variables did nothing: with them set to 2, a rep cost
3.28 s; unset, 3.54 s -- the same number.
**Fix.** Tell the constructor: `RapidOCR(intra_op_num_threads=n)`, exposed as
`--threads` and defaulting to **1**. It is measurably real -- 5.40 s/rep at
one thread against 4.35 s with the default -- and that 1.24x is the whole
scaling onnxruntime has to offer here, which is why the parallelism belongs
between processes and not inside them.
**The number to quote.** **2.7 s/rep**, sampled across the film (0.86-4.36 s,
ten reps spread over all 1,330). The "1.75 s/rep, ~6 min" in the journal was
optimistic by 1.5x and the honest figure for 1,330 reps on 8 workers is
~15 min, not 6.

### KI-025 · fixed · ocr · A killed detection run lost every rep it had OCR'd

**Symptom.** 17 minutes and ~200 reps of OCR vanished when the run was killed
at the tool's 10-minute ceiling. Nothing was corrupt; there was simply nothing
on disk to keep.
**Cause.** Each shard held its results in memory and wrote `detect.json.<i>`
once, at the end. A run that never reaches its end writes nothing at all --
and an hour-long OCR pass over 1,330 frames *will* be interrupted.
**Fix.** Shards checkpoint every `CHECKPOINT` (25) reps -- write a temp file,
`os.replace` it over the real one, so a reader never sees a half-written
file -- and record `done` alongside `per`, so a re-run resumes instead of
re-OCRing. `--fresh` forces the old behaviour. The cost of an interruption is
now one checkpoint per worker, about a minute.
**The other half.** Run it detached (`Start-Process`), not under a tool with
a timeout. A long job should not be hostage to the lifetime of the thing that
launched it -- the same lesson as KI-016, one layer down.

### KI-026 · fixed · render · Film-time redaction had no way to blur what OCR cannot read

**Symptom.** Moving redaction into film time carried the detections across but
not the escape hatch. `sources[].blur` and `blur_extra` are measured in SOURCE
time and mean nothing to `film-redact.py`, so the cases the source-time route
always needed hand rects for — a card face drawn as artwork, text the user has
SELECTED (KI-002), a field OCR never read (KI-017), a name in Cyrillic
(KI-001) — had no route to the mask at all. The only human control was
`decisions.json`, which can *clear* a false positive and cannot add anything.
Left alone, the new pipeline would have leaked in precisely the places the old
one was patched by hand.
**Fix.** A `film_blur` list on the manifest, in FILM time:
`{"rect": [x, y, w, h], "when": [t0, t1], "why": "..."}` — fractions of the
frame, seconds of the film. `mask_runs()` unions them into every state whose
span overlaps the window, and a review decision never clears one: it is there
because a person looked at the frame and the detector could not.
`redaction-review.py --states` shows each on the first state its window
covers, and the approval fingerprint covers the list, so adding a rect
un-approves the look rather than slipping in behind it.
**Watch for.** The gate still only asks whether *detected* boxes are blurred.
It cannot tell you a hand rect is missing, because nothing detected it — that
is what the review sheet is for.

### KI-027 · limitation · import · yt-dlp needs a JavaScript runtime to reach video streams

**Symptom.** Every yt-dlp call warns "No supported JavaScript runtime could be
found. Only deno is enabled by default". Captions and chapters still come back,
so the warning reads as cosmetic; a format listing is quietly missing the
high-bitrate video streams.
**Cause.** YouTube keeps its signature and `n`-parameter logic inside the player
JavaScript. yt-dlp no longer reimplements that in Python, it runs the player, so
a JS engine is a hard requirement for stream URLs. Without one the formats that
survive are throttled, and the path is deprecated upstream.
**Workaround.** `--js-runtimes bun` (or `node`). Only `deno` is enabled by
default and `requirements.txt` installs none of the three, so the runtime is an
undeclared external dependency. Not needed for what this repo actually asks
yt-dlp for: `yt-fetch-transcripts.py`, `yt-audit-chapters.py` and
`chapter-thumbs.py` want captions, chapters and metadata, and all three were
measured working with the warning present.
**Evidence.** yt-dlp 2026.08.19 on macOS, `g-YDNJcyuck`: the 1080p avc1 rung is
absent from `-F` without a runtime and present with `--js-runtimes bun`.

### KI-028 · limitation · all · cv2 and av bundle different FFmpeg builds, and macOS says so

**Symptom.** On macOS every script that ends up holding both `cv2` and `av`
prints two lines before it does anything: `objc[...]: Class AVFFrameReceiver is
implemented in both .../cv2/.dylibs/libavdevice.61.3.100.dylib and
.../av/.dylibs/libavdevice.62.3.102.dylib ... This may cause spurious casting
failures and mysterious crashes.` Nothing has actually failed because of it.
**Cause.** The two wheels vendor different FFmpeg majors -- OpenCV ships 7.x,
PyAV ships 8.x -- and both register the same AVFoundation Objective-C classes.
The Objective-C runtime allows only one implementation per class name and warns
on the second. Windows has no such runtime, which is why this never appeared
before. Measured: `cv2` alone is silent, `faster_whisper` alone is silent, the
pair warns.
**Reach.** Wider than it first looks. `faster_whisper` imports `av`, and so does
`scenedetect` -- at import time, while registering its backends, before any
`open_video` call -- so `auto-reframe.py` triggers it too. Passing
`backend="opencv"` does not help: `av` is already loaded by then.
**Workaround.** None in this repo's code beyond process isolation, which
`check-env.py` now does for its own import probe because a doctor may as well
be quiet. Removing it for real means aligning the two wheels on one FFmpeg
major (pinning `av` down to a 7.x build, which faster-whisper may refuse) or
building `av` against a system FFmpeg. Neither is worth a warning that has not
yet cost a render.
**Evidence.** macOS 15 arm64, opencv-python 4.14.0.94, av 18.1.0,
scenedetect 0.7.1; `auto-reframe.py` on `bbg-nvidia-hf` warns and then completes
with faces found in 186/186 and 158/160 sampled frames.

### KI-029 · limitation · render · With no GPU, the browser's H.264 takes a bitrate, not a quality

**Symptom.** On a machine with no GPU encoder (the studio's Azure VM) `sketch-render.py --encode
browser` prints `no-encoder: this browser will not encode {...prefer-hardware...}` and renders
through the ffmpeg pipe instead, at a third of the speed.
**Cause.** WebCodecs' H.264 on the GPU accepts `bitrateMode: "quantizer"` (a fixed QP, the `cq`
contract). The browser's software H.264 (OpenH264) does not: Edge 154 on Ubuntu 24.04 offers only
`variable` and `constant`. VP9 and AV1 take quantizer in software, but the master must be H.264.
**Workaround.** `VIDEDIT_WEBCODECS=software` (or `render.webcodecs`) asks for the software encoder
at `VIDEDIT_WEBCODECS_BITRATE` (default 24M). The VM runs 12M: VMAF 99.1 on a painted film, 99.99
on line art; 5M scored 91.6 on the painted film. A bitrate is a ceiling the film does not choose,
so a much busier look than any film so far may want more.
**Evidence.** `studio/deploy/README.md`: D8ads_v5 35 fps software vs 18.8 fps pipe, same frames.

### KI-030 · limitation · all · A laptop film's Claude session does not resume on the VM

**Symptom.** Resuming a timed-out film's Claude session (`ClaudeAgentOptions(resume=sid)`, the
`resume_film.py` route) fails, or works in the wrong folder, for a film made before the studio
moved to the Azure VM.
**Cause.** Claude Code keys a session transcript to its working directory, and the copied
transcripts under `STUDIO_HOME/claude/<film>` record the laptop's `C:\` paths.
**Workaround.** Finish such a film from its files (the studio's tools), not by resuming the
session. Films made on the VM resume as before.

### KI-031 · fixed · studio · A ship stopped a film and called it cancelled, then restarted onto the old code

**Symptom.** A kitcut.ai film (`studio-20260928-165122-rts664`, 150 s) stopped 28 minutes in with
"The film was cancelled." Nobody had pressed Stop. The studio came back on the release it already
ran, not the one being shipped.
**Cause.** Three things at once. (1) Three `ops.sh ship` runs overlapped, with no lock. (2) The
first one's drain waited its 20 minutes (a 150 s film on the VM may take ~2 h), then restarted
anyway. (3) `serve.sh release` ran `release.py` without `STUDIO_HOME`, so the release was built in
`/srv/kitcut/kitcut-studio`, while the server reads `/srv/kitcut/studio/releases/current`: the
restart changed nothing. On a restart, SIGTERM reaches `make_film` as a plain task cancel, the
same path as the Stop button, so the film was recorded `cancelled`. A film that was mixing or
rendering was recorded cancelled too, so the next server never finished it.
**Fix.** `serve.sh` reads `STUDIO_HOME` from the unit, refuses to restart unless `current` names
what it built, skips a restart onto what is already live, and holds `deploy.lock`. `ops.sh resume`
(`studio/resume.py`) finishes a stopped film through Claude's own saved session, in the same film,
its earlier cost carried. A stopping server tells its films why (`server.shutdown()`): one Claude
was writing is recorded `interrupted` with a line on its page, one being mixed or rendered is left
`finishing` for the next server, and the unit runs `KillMode=mixed`. Then (2026-09-29) one server per release: a ship starts the new release as its own
`kitcut-studio@<instance>` beside the running one, which finishes its films and exits; nothing
waits and nothing is stopped (`studio/peers.py`, `serve.sh switch`, `studio/deploy/README.md`). Live on the VM since 2026-09-28 21:55 PDT.
**Evidence.** VM journal 2026-09-28 17:19:13 PDT (`Stopping kitcut-studio.service` in the same second
as the film's last event); `/srv/kitcut/kitcut-studio/releases/266ba5829609` built beside the
server's home; ship sessions from the laptop at 16:58, 17:08 and 17:13.

### KI-032 · fixed · studio · On the VM every film step ran with no memory cap

**Symptom.** The studio's log on the VM: `procs: no delegated cgroup ([Errno 16] Device or resource
busy): steps run with no memory cap` (2026-09-28 13:40 and 16:08, once per server start). The unit's
cgroup had no `server/` leaf and an empty `cgroup.subtree_control`.
**Cause.** `procs.cgroup_root()` was set up lazily, at the first step. By then the first film's
Claude Code child was already running in the unit's cgroup, and cgroup v2 refuses to hand the memory
controller to children while the group itself holds a process. The failure is cached, so the
server ran uncapped for its whole life.
**Fix.** `server.main()` (and `resume.py`) call `procs.cgroup_root()` at start, before any child.
**Evidence.** `/sys/fs/cgroup/system.slice/kitcut-studio.service`: `subtree_control` empty, no
`server/`, on 2026-09-28 after films had run; the same EBUSY in the first `ops.sh resume` unit.

### KI-033 · fixed · studio · A switch hung one request ~5 s through the tunnel

**Symptom.** At each of the first two switches on the VM, one request through studio.kitcut.ai
took the probe's whole timeout (5-8 s) about 3 s after the old server handed over; 398 requests
straight to the port in another switch all answered in 2 ms.
**Cause.** The old server closed the tunnel's held keep-alive connections itself at the handoff
(aiohttp `pre_shutdown`), which can cut a request already on one.
**Fix.** `server.bye()`: after the handoff the old server answers what still reaches it on those
connections and tells the client to close each after its reply. Measured after: 44 requests through
a switch, none failed, slowest 1.2 s. The first switch after shipping this fix still blips once
(the old code does the handing over).
**Verified on the VM 2026-09-29.** A film made on an old server through two switches finished done;
rollback took 11 s and stopped nothing; a SIGKILLed leader restarted, led, and marked its orphaned
film interrupted with a line on its page, leaving another server's films alone. Still to check at a
quiet moment: a reboot (`kitcut-studio-boot` starting the current instance).

### KI-034 · fixed · studio · A long film's picture, written in one reply, never came back

**Symptom.** The 8-minute film llwtme sat for about an hour, twice, right after its narration was
recorded: no events, no cost, the Claude Code process alive, its transcript showing `Request timed
out.` every 5 minutes (retry n of 10). The API answered other requests at once.
**Cause.** The next reply was the whole picture: 56,863 output tokens, 7.7 minutes (measured once
the timeout was raised). Claude Code's request timeout was shorter, so it cut the reply off and
asked again from scratch, forever. Three things grow with a film's length and meet here: the
reply that writes the picture (57k tokens at 8 minutes; one reply may not pass 128K), the context
Claude carries (73k at the start, 371k at the end: ~37k a minute of film, against a 1M window),
and the narration tool's results (all 67 lines' word timings, 24,000 characters, every recording).
**Fix.** `API_TIMEOUT_MS` 30 min and `CLAUDE_CODE_MAX_OUTPUT_TOKENS` 128000 (agent.claude_env); a film
over 90 s is told to write its picture in parts and to leave a closing breath (agent.LONG_FILM,
closing_s); a long narration's result carries each line's span and only the re-recorded line's
words (tools.timeline_text); and a stall watchdog (agent.Pulse, talk_to_claude): 20 minutes with
no message from Claude Code, no event and no tool at work cuts the reply off and picks the session
up again with "shorter replies", at most twice -- then the film fails, and is refunded, instead of
waiting hours. `ops.sh claude-log <film>` shows a film's replies, waits and stalls in one page.
**Still open.** The film is one file written by one conversation that grows with it: past ~18
minutes the picture cannot be written in one reply at all, past ~25 the conversation outgrows the
window. The plan -- scenes as the unit of work, each in a fresh bounded conversation -- is in
`docs/todo.md`.
**Evidence.** `ops.sh claude-log studio-20260928-220505-llwtme --all`.

### KI-035 · limitation · thumbnails · OCR cannot vouch for a thumbnail's words in Cyrillic

**Symptom.** `thumb-options.py --ocr` (and the bake-off) report `None` for a Ukrainian option's
legibility at feed size.
**Cause.** RapidOCR's recognition model reads Latin script only: at 168 px it read "Знахідка в
лісі" as "3HAXIAKA BΛICI" -- the shapes are legible, the alphabet is not its own.
**Workaround.** None needed for the check that gates: the cap height at 168 px (>= 8 px) is
measured from the layout and holds for any script. Only the second opinion is missing.

### KI-036 · limitation · thumbnails · Saliency misses a painted film's big subjects

**Symptom.** On painted films (`look: painted`), the subject map lights scattered specks and
leaves the hedgehog and the squirrel that fill the frame dark; words placed by it alone would sit
on them.
**Cause.** Spectral-residual saliency finds what is small and different; a subject that fills half
a painted frame is neither. Coarser scales did not fix it and lit up whole clean frames instead
(bake-off 2026-09-29, `docs/reference.md` "Thumbnail options").
**Workaround.** The draft's Claude call, which sees the moments, names each option's `place`; the
subject map only fine-tunes inside it. An option with no `place` on a painted film can still land
on a subject.

### KI-037 · limitation · youtube · A channel that is not verified cannot take a custom thumbnail

**Symptom.** A kitcut.ai publish finishes, and the dialog says "The thumbnail wasn't set: YouTube
lets a channel use its own thumbnails once the channel is verified...". The video has YouTube's
own frame.
**Cause.** Custom thumbnails are an "intermediate" YouTube feature (support.google.com/youtube/
answer/9890437): the channel needs a verified phone number. `thumbnails.set` answers 403
`forbidden` without one.
**Workaround.** The person verifies at youtube.com/verify and picks the thumbnail in YouTube Studio.
The publish itself never fails on it (`api/youtube.js` setThumb).

### KI-038 · limitation · thumbnails · A film that titles itself without SK.txt gets a stock type

**Symptom.** A film's thumbnail words are in the tooling's Montserrat (or Balsamiq on a drawn
film), coloured in the film's own text and accent colours, rather than in the type its titles use.
**Cause.** The probe (`sketch/thumb.js`) learns a film's type from its `SK.txt` calls. The wine
film `studio-20260928-110106-skiird` writes every title with its own vector pen
(`P.lineText`, strokes in code, no font file), so there is no font to measure or draw with; 1 of
40 films on the laptop (2026-09-29).
**Workaround.** None yet. If more films take the pen, the probe can report its advance widths and
`thumb.js` draw with it; the layout needs only widths and a cap height.

### KI-039 · limitation · thumbnails · A card, panel or glow can cover the edge of a drawing

**Symptom.** A thumbnail's words sit on a glow or card that hides the bottom of a calendar card
or a phone in the frame: readable, but it looks like a collision.
**Cause.** Only the film's *words* are protected exactly (OCR boxes: hidden whole or not at all).
Everything else is weighed by the subject map, which misses flat UI drawings on clean films as
it misses big painted subjects (KI-036).
**Workaround.** The draft's `place` steers it; the person picks one of four and can choose
another.

### KI-040 · fixed · studio · A scene pass thought past its whole allowance before writing a line

**Symptom.** The first real film made in scenes (i4d52n, 8 minutes, 12 scenes, collage, on the
login) failed with "the scene did not finish in 2 tries". Scene 2 read its files, then Claude
Code received only keep-alive pings (36 bytes every 30 s, `[Stall] stream_idle_partial`) until
the pass's time ran out, twice. No API errors, no rate limit; the login's output speed matched the
key's (316 vs 317-321 tokens/s on comparable films).
**Cause.** At effort xhigh, Opus thought for over 10 minutes before the first token of a
40-second scene, and a scene pass got 8 min + 3 per minute of scene, i.e. 10 minutes. The
director had also needed a second try: its 28 minutes went on narration retakes. And the film's
own limit (film.limits, sized for one conversation: 136 min at 8 minutes) could not have held
a director plus eleven scenes at any per-scene figure that works.
**Fix.** Passes in scenes mode think at `scenes.EFFORT` = high (a picked-up pass too); a scene
gets 20 min + 3 per minute, the director 40 min + 20 s per minute of film; a scenes film's Claude
time is the sum of its passes' (`scenes.film_claude_s`). i4d52n was resumed onto it.
**Evidence.** `ops.sh claude-log studio-20260929-103129-i4d52n --all`.

### KI-041 · fixed · studio · A narration that ran past the film's end failed the whole film at the mux

**Symptom.** u3edgl (2:30, painted, on the login) wrote, painted and rendered all 9,000 frames,
then failed: `mux failed ... rendered 150.96s, expected 150.00s`. Its twin from the same prompt
(w3vfyn) came out fine.
**Cause.** Its narration overran: it spent the film's six recordings ("keep the narration you
have") and its last line was placed at 150.99 s of 150. `_sketch.captions` clamped each cue's end
to the film's end but not its start, so the last cue ran backwards (`00:02:30,987 -->
00:02:29,950`); ffmpeg's `-t` trims the audio and video but a mov_text sample keeps its length, so
the subtitle track outlasted the picture and the duration check refused the file. Claude never
knew: `sketch-vo.py` prints "voice ends at ..., after the film's ..." only to its own log, and the
voice tool hands back just the timeline.
**Fix.** No cue from the film's end on, none backwards, none past the picture (`_sketch.captions`,
check-sketch "captions: nothing after the film's end"); the voice tool's result opens with a NOTE
when the narration ends after the film (`tools.timeline_text`, test_server). Still open: a film
that has used its last recording can only keep the overrun, and loses the words past the end.
**Evidence.** `/srv/kitcut/studio/projects/studio-20260929-121021-u3edgl` (events.jsonl,
outputs/film.srt).

### KI-042 · fixed · studio · A collage film made in scenes could order no cut-outs

**Symptom.** i4d52n (collage, 8 minutes, scenes) has no pictures at all: every scene drew its
bikes in code ("there are no painted images yet"), and scene 2 went looking for
`images/spec-epic.webp`, which was never painted.
**Cause.** The director's write list allowed `paint.json` only when `film.look == "painted"`.
Collage paints too (its recipe carries `cutouts`), so the director's two writes of `paint.json`
(at 395 s and 1992 s) were refused, and no later pass may write it.
**Fix.** `agent.director_files()` allows it whenever `film.paint_kinds(film.caps)` is not empty;
`test_scenes.py` checks every look.
**Evidence.** `blocked` events at 395.1 and 1991.6 in i4d52n's events.jsonl.

### KI-043 · fixed · studio · A non-English narration's word timing starves behind renders on the 4-vCPU VM

**Symptom.** c6ckpu (90 s, Spanish, drawn, 2026-09-29) spent 17.6 of its 38 Claude minutes in
one `voice` call, then stalled 13 minutes thinking before its first line of film.js and ran out
("Claude ran past the 38-minute limit"). Resumed, it wrote the whole film in 124 s of Claude time.
Its Ukrainian twin 4kr5hv (90 s, collage, started 16 minutes later) went the same way: its first
`voice` + `paint` call took 19.5 minutes, two more voice runs 10, then the limit. Both English
films made beside them (small.en) finished on time.
**Cause.** sketch-vo.py's `score` stage (Whisper, word times for Gemini's takes) took 1,040 s for
13 lines, and 288 s to re-time one. English scores on small.en; every other language on
large-v3, on the CPU (int8). At that moment the 4-vCPU machine was rendering four things (load
9-13): two films on the handed-off server, one on the new leader, and a `resume --finish` unit.
Each server and each resume unit has its own pools (browser 4, cpu 2), so a ship's handover or a
resume multiplies the machine's real concurrency; and the step cgroups enable only the memory
controller, so nothing gives a scoring step priority over a render.
**Measured.** On the laptop's CPU, int8, 4 threads, the real takes of c6ckpu (13 es) and 4kr5hv
(15 uk): large-v3 128 s / 157 s, large-v3-turbo 103 s / 113 s (1.2x / 1.4x faster); mean acc
0.904 -> 0.908 (es), 0.947 -> 0.967 (uk), turbo equal or better on every line; word starts differ
by a median 0.08-0.10 s, max 0.72 s. So the model is not the lever -- uncontended, large-v3 times
a 90 s narration in ~2 minutes; contention cost 15 more.
**Options (not done).** Make renders yield: `cpu` in the delegated subtree_control and a low
`cpu.weight` on the final render's and web copy's step cgroups (nice works only inside one
server's cgroup, and this incident's load came from other units); count other servers' and
resume units' renders in the browser pool; turbo as the multilingual default (measured above:
modest speed, no loss).
**Fixed (2b364f6, 2026-09-29).** The studio's takes are scored off the machine, by Whisper
large-v3 on Groq through OpenRouter (`studio/procs.py` SCORER), 8 at once, and a take's score is
remembered (`<take>.score.json`). The Ukrainian freelancers episode (pzk2ay) scored its
narration in 667 s and 607 s; the blogger episode (gkyv6q, same series, same length class, the
next morning) in 3.0 s and 2.5 s. Held to a local large-v3 on the same Ukrainian takes: no bad
take missed, word starts 0.08 s apart (docs/studio-speed.md). Renders still do not yield to
other steps; that part of the options above stands for whatever runs on the CPU next.
**Evidence.** `/srv/kitcut/studio/projects/studio-20260929-130142-c6ckpu/temp/pipeline/runs/`,
`ops.sh claude-log studio-20260929-130142-c6ckpu`.

### KI-044 · open · studio · A film that ends on a fade or on bare paper gets a blank gallery card

**Symptom.** Apollo 13 (w3vfyn, painted) showed in kitcut.ai's gallery as a black tile with a
ghost of its title: its poster is the frame 0.4 s before the end (`film.py`: `poster_t`), which
was the fade-out of its closing card.
**Measured.** The 70 posters in the public gallery on 2026-09-29: 2 near-black (mean < 30,
contrast < 25: 2ohqb3, ekvghs) and 4 near-white bare paper (mean > 250, contrast < 10: l7bd42,
il6box, 7c7q5d, ebqs2d) -- 6 of 70. `media.make_card` already swaps a mid-fade poster for the
liveliest of four frames, but only for card.jpg (link previews); the gallery and the film page
show the poster itself.
**Workaround.** Replace `outputs/film_poster.png` with a chosen frame, delete `card.jpg`, then
`studio/media.py --film <id>` in the current release with the studio's env (done for w3vfyn at
144 s). **Fix (not done):** give the poster make_card's fallback, or let the gallery use the card.

### KI-045 · fixed · studio · A share back-fill held 15 GB, and the films being made could not start Claude

**Symptom.** 2026-09-29 21:38 PDT: two films failed 80 s in with `Control request timeout:
initialize` (wtv3gp, and g3lna7, a Pro project episode). The Claude CLI could not start: the VM
had 132 MB available of 16 GB. The page then showed the failed episode as a dead tile (site
f567f72 fixed that: open, Try again, Edit idea).
**Cause.** `ops.sh share --missing` (studio/share.py, started 19:41 for 97 films) ran every film's
thumbnails in one process, and `scripts/_thumb.py load_still` kept every decoded still in a
module-level dict, never evicted. Measured: 55 films' stills on disk = 2,196 stills of 1920x1080
= 13.66 GB decoded RGB, against the process's 15.4 GB RSS. The server makes one film's pictures at
a time and never grew enough to notice; a back-fill does many. Its own pictures then failed too
("no progress from the page for 90s"), because the browser had no memory either.
**Fix.** `load_still` is a least-recently-used cache capped at `THUMB_STILLS_MB` (600: two films
at once); 200 stills now hold 597 MB instead of 1,244. `ops.sh share` runs the back-fill with
`MemoryHigh=2G MemoryMax=3G Nice=10`, so a leak there kills the back-fill, not the films. The two
films were made again as their owners through the site's createFilm (pzk2ay, py7ko5).
**Lesson.** A batch job beside the live server needs a memory cap before it starts; watch
`free -m` while it runs.

### KI-046 · limitation · studio · YouTube labels some studio films "Made with AI", and we cannot see why

**Symptom.** `watMf06668M` and `V25n5_k7v_c` (public studio films on @kitcut-hq) show "How this was
made: Made with AI" under the player. No upload on either channel has `containsSyntheticMedia` set,
and an explicit "no" through `yt-set-disclosure.py` did not remove it.
**Cause (likely, not proven).** YouTube's own labelling from Google's SynthID watermark in the
Gemini TTS voice every studio film uses. Other studio films carry no label yet, so the voice is not
a sufficient trigger on its own, or the check runs late.
**Limit.** The watermark is not visible to local analysis (reference: "Can we see the watermark
ourselves?"). Only Google's detectors can confirm it: the Gemini app, or the SynthID Detector
portal behind its waitlist.
**Evidence.** `yt-set-disclosure.py --list --labels` on both channels, 2026-09-30; the Gemini vs
ElevenLabs vs edge-tts probe in the same reference section.

### KI-047 · mitigated · studio · The narrator mis-stresses a name, and no check can hear it

**Symptom.** The Ocheretyne Economics School series (p-mii4mannfx, Ukrainian, Gemini
Sadachbia): «Очеретинська» must be stressed on its third syllable (ОчерЕтинська). The openings of
the freelancers, blogger and cashback episodes said ОчеретИнська; their closings, the same word,
were mostly right. The person heard it; nothing in the pipeline did.
**Cause.** The TTS picks a word's stress afresh on every take -- a rare name has no entry to look
up, so it guesses by analogy (-инська like «українська»). The check after recording (Whisper)
turns speech into text, and both stresses are the same text: a mis-stressed take scores 1.00.
**Measured (2026-09-30, 12 takes of one line, two LLM judges x 3 votes).** Plain text right in
about half the takes. A stress mark (Очере́тинська) 2/6 on every take -- worse; a capital vowel
3-5/6; a spoken instruction in the style 0-2/6 -- worse. Gemini-TTS documents no phoneme input;
Chirp 3 HD's custom pronunciations exclude uk-UA. The LLM judges (Gemini 3.5 Flash, 3.1 Pro)
read the film's own right and wrong lines right at temperature 0, but gave the same greeting 6/6
alone and 3/6 inside a joined line: a hint, not a gate.
**Mitigation.** A project's approved voice lines (docs/studio-voice-lines.md): a recording the
person approved plays for the same words in the same voice in every later episode, never
re-recorded. The series' greeting and sign-off are approved (`studio/voicelines.py`), so its
openings and closings are right from now on. The three episodes above were repaired by hand:
the approved greeting joined to each opening's own «Сьогодні — про ...» in the sentence pause
(cut at the RMS dip: Whisper's word boundary once fell inside «ки»), re-rendered with
`ops.sh resume --finish --patched`.
**Open.** The name elsewhere in a narration is not protected. Next: a watch-word list with each
word's stress, several takes of a line containing one, the take picked by comparing the word with
an approved recording of it -- once that comparison is measured against takes the person labels
by ear.

### KI-048 · fixed · studio · A collage film's thumbnails, moments sheet and share picture had no cut-outs

**Symptom.** 2026-09-30: the four YouTube thumbnail options for gvenrk (a collage kids' episode,
clay doctor and cashier on cut paper) were slides with empty starbursts where the characters
should be -- the channel's owner called them "a random still". The moments sheet the draft's
Claude call chooses from had the same holes, so it chose frames without seeing their subjects,
and so did every collage film's share-page picture.
**Cause.** `_thumb.film_images` kept its own copy of where a painted picture lives and knew only
`images/<name>.jpg`; a cut-out is `.webp` (it keeps its transparency). The stills' manifest copy
drops `paint` and lists the pictures itself, so none of the cut-outs reached the page and
`SK.cutout` drew nothing.
**Fix.** One rule, `_sketch.painted_images()`, used by the render and the thumbnails alike; the
stills cache key names how stills are drawn (`_thumb.STILLS`, now v2), so every film's stills are
made again, and options saved under the old design are remade (`_thumb.DESIGN`).
**Lesson.** Two copies of one path rule drift; and a check that reads only the finished picture
(legible, in contrast) passes a picture of nothing. Look at the frames.

### KI-049 · fixed · studio · A narration past the film's end, with no recording left, failed the film at its mix

**Symptom.** 2026-09-30: film ewwd6b (a 3-minute KitCut explainer, owner account) failed after 24
minutes with `ValueError: operands could not be broadcast together with shapes (0,) (189094,)`
from `_sketchaudio.build_vo`. Its narration ended at 199.8 s of 180.
**Cause.** Two things. The prompt asked for more than 3 minutes of narration: the first recording
ran 267 s. The second ran past the end too, and Claude spent the other four recordings (the
limit is 6, retakes included) re-taking lines whose Gemini takes had long tails, which never made
the narration shorter. With no recording left it could not fit the narration, could not edit
`timeline.json`, and every sound check crashed. A line that *starts* after the end has nowhere to
go; `x[: len(vo) - i0]` with a negative stop is not empty, hence numpy's error.
**Fix.** `build_vo` names the lines that start after the end. The sound tool says the same before
it runs, with the recordings left. While the narration does not fit, a film may record
`tools.FIT_RUNS` (2) times past its limit. After a recording that does not fit, the voice tool
says how many are left and that only fewer words make a line shorter. (`check-sketch.py`,
`test_server.py`.)
**Lesson.** A limit with no way out turns a fixable fault into a failed film: when a limit stops
the fix, the fix gets its own allowance. And a dense brief is the first cause. The remake with
the narration held to about 400 words fitted (36 lines, 206.8 s of 210).

### KI-050 · fixed · studio · A YouTube draft was refused as a pasted brief when a chapter heading met the next sentence

**Symptom.** 2026-09-30: `ytdraft.py` on film wm4ioh (the KitCut explainer) gave up with "the draft
kept repeating the brief (it repeats the brief: "making a film say the idea the")", every retry.
**Cause.** `leak()` flattened the draft and the brief into one stream of words each, so a run of
seven could cross a sentence's end. The brief had the heading "Making a film." over "Say the
idea, the length and the look"; the draft had the chapter "Making a film" over the narration's
own "say the idea, the length and the look". Neither side pasted anything, and the narration
check could not help, because it says "To make a film".
**Fix.** Runs are counted inside one sentence or line of each (`_clauses`). A paste of the brief's
sentence is still caught (`test_ytdraft.py`).
**Lesson.** A prompt with headings is how people write structured briefs, and a good draft names
its chapters after the film's parts. A copy check has to respect sentences, or it flags exactly
the drafts that follow the film most closely.
**Still open.** After the fix, wm4ioh's draft was refused for "make a whole film without leaving
your": the brief's hook, which the film says with one word more ("without ever leaving") and
writes on screen ("A whole film, without leaving your chat."). Only the narration, the maker's
notes and the sources count as the film's own words; its on-screen words do not. A brief that
scripts the film's lines can still leave the person to write the draft themselves.

### KI-051 · mitigated · studio · A person's own voice can stop speaking half-way through a film

**Symptom.** A film narrated in a person's own ElevenLabs voice depends on their account for as
long as it is being made: it can run out of characters, have its key deleted or a permission
removed, or lose the voice, after the film has started. Before, any refusal from ElevenLabs ended
the step with ElevenLabs' own words, and Claude could only fail the film.
**Cause.** Nothing about another company's account can be settled before the film starts: the
site's check (it can still speak, the voice is there, characters enough when the key may say)
lowers the odds, not to zero -- and a credit limit on the key itself is invisible to it.
**Mitigation.** The film pauses instead of failing: `sketch-vo.py` says why in one
`VOICE-BLOCKED` line and exits 75, `tools.voice` tells Claude to stop and `agent.Parked` ends the
session whole, the film is `waiting` (not final: the site keeps its credits held), and Continue
picks the session up (`server.continue_film`, `agent.RESUME_VOICE`). The takes already made are
kept and not paid for again. A film waits up to `STUDIO_WAITING_DAYS` (7), then it is put down and
refunded.
**Lesson.** Where a film leans on a person's own account, a failure there is theirs to fix, not
the film's to die of: pause, say what to fix, keep what was made.

### KI-052 · open · studio · Professional voice clones are not measured on eleven_v3

**Symptom.** The site sends a professional clone in `eleven_multilingual_v2` and every other
ElevenLabs voice in `eleven_v3` where ElevenLabs lists the voice for it (`lib/narrator.js
pickModel`). Whether v3 reads a professional clone as well, as like the person, and as cleanly at
the end of a line, is not known here.
**Cause.** The team's own ElevenLabs plan is below the tier that makes professional clones, so
none could be measured. Instant clones, designed and library voices can be.
**Next.** `scripts/vo-model-bench.py` (planned: accuracy by the production scorer, clipping,
speaker similarity to a reference recording, a blind listening page) on a professional clone,
before the default changes.

### KI-053 · open · studio · A release before waiting films existed reads one as lost

**Symptom.** A server of a release from before 2026-09-30 does not know the state `waiting`: its
status route calls such a film `lost`, and it would not continue it.
**Cause.** A new state name in `studio.json`, read by every release that shares the home.
**Rule.** Never roll back past the release that brought `waiting` while any film is waiting
(`ops.sh` status lists them). A continued film pays one uncached re-read of its Claude context,
about $0.5-1 on a long film: the cost of pausing, instead of failing and making it again.

### KI-054 · fixed · studio · A transcription model chosen on its word accuracy put the narration's word times a quarter-second late

**Symptom.** For a few hours on 2026-09-29 the studio scored narration takes with
`microsoft/mai-transcribe-2` (`34c96b9`). Its word starts ran 0.24-0.26 s late (worst 0.50 s), and
it let 3 of 20 garbled English takes through where Groq's Whisper large-v3 let 1 through.
**Cause.** It was compared against the VM's own small.en, and against that it looked equal. Its
published claims, like every STT leaderboard, are word error rate. Nobody publishes word timing,
and timing is what a caption, a cue hung off a word and a take's tail cut depend on.
**Fix.** `2b364f6`: Whisper large-v3 on Groq through OpenRouter (`studio/procs.py` `SCORER`),
0.08-0.12 s from a local large-v3 referee, 9-17 s a film, $0.003. The bench table is in
`docs/studio-speed.md`.
**Lesson.** Pick a transcriber with `scripts/vo-scorer-bench.py --reference` (a local large-v3
referee), never against the model it replaces, and never on a WER headline. Re-asked on
2026-10-01 when Microsoft announced MAI-Transcribe-2-Streaming ("most accurate real time
transcription", 2.5 % WER, $0.54/h): still no. Nothing in KitCut transcribes live, and the claim
is about words, not timing. Bench the streaming model only once OpenRouter serves it.

### KI-055 · limitation · thumbnails · A film that draws everything itself still gets frames, not posters

**Symptom.** A crayon or clean film with no pictures of its own -- its characters and screens are
drawn by its code, stroke by stroke -- is offered four moments of the film with words on them
(the design of 2026-09-30), while a film with cut-outs or photographs is offered posters composed
from them (2026-10-05). On the day posters shipped, most studio films were of the first kind.
**Cause.** A poster needs pieces it can set at any size apart from the frame they were drawn in.
A picture file is one; a character drawn by forty calls inside a scene function is not: nothing
says where it starts and the scene around it ends.
**What would do it.** Draw the frame with no ground under it (the film's `draw()` loud, the
paper, grain and vignette hushed), take the islands of what is left as pieces by their alpha, and
let the film draw itself again inside the hero's box at the scale the poster wants -- the same
vector lines, clipped to the island. Not built: it wants its own bake-off, and a frame whose
drawing runs edge to edge (a floor line, a sky) has no islands.

### KI-056 · limitation · thumbnails · Words in a script whose letters join are set smaller on a Windows laptop

**Symptom.** A Persian or Arabic film's thumbnail words come out a third smaller from
`thumb-options.py` on the laptop than from the studio's machine: 120 px caps where there was room
for 160.
**Cause.** The words are laid out in Python with Pillow, which shapes text only where it has
libraqm (`_thumb.shapes()`): the studio's Linux machine does, a Windows wheel does not. Unshaped,
every letter is measured in its isolated form, far wider than the joined word the page draws.
**What is done.** The page (`sketch/thumb.js`) sets a right-to-left line from the right, first
word first -- it was set first word left until 2026-10-05, on every machine -- holds a line to
the width planned and centres one drawn narrower, so the words are never out of their box, only
smaller than they could be. Judge such a film's thumbnails on the studio's machine.

### KI-057 · limitation · thumbnails · Who a poster is built on is read from what a picture was painted as

**Symptom.** A poster sets a sheaf of wheat large and the hunter small beside it; or cuts a
kneeling baker at the waist; or builds on a photograph somebody uploaded that is not what the
moment is about.
**Cause.** A picture file does not say what it shows. `_thumb.film_pieces` reads the words it was
painted from (`paint.json`): `BEING` (a list of nouns: girl, man, baker, fox, portrait...) says
it is somebody, `FIGURE` ("full figure", "standing") and a tall picture that it stands whole and
is shown from the waist up. A picture nobody described -- an upload, a picture fetched from a
page -- is an object, and is left off the list the draft's writer chooses from.
**What is done.** The writer (Claude, in the YouTube draft) names each poster's `hero` and `with`
from the painted pictures and what each shows, which is right far more often than the rule; the
rule is for a draft written before posters and a picture the writer could not be told about.
Four options are four different pictures, so one wrong guess is one option of four.

### KI-055 · fixed · films · A film's "map" of a real address was a made-up one

**Symptom.** The open house template (v1-v3, and every film made from it) closed on "a drawn
street map": a ruled grid, two green ovals, one line lit as the host's street, and a pin. Nothing
on it existed. The owner, 2026-10-06: every film that shows a pin or a specific address must use
the real map.
**Cause.** The studio had a real map only for routes (`route-map.py`, the ride template), behind a
capability no other film had, so a film that needed "where it is" drew a stand-in -- and the brief
that produced the template asked for one in so many words ("a simple drawn street map").
**Fix.** `scripts/place-map.py` (the real street map of one address from OpenStreetMap, and where
the address is on it), the studio's `map` tool for every film, the kit's `SK.map` / `SK.mapPin`,
and one rule in the brief. The template's sample changed with it, to a real listing whose street
is on the map.
**Lesson.** Two limits are part of the tool's answer, not hidden: a house number the map lacks is
placed along its street (`block`: right to a house or two, the pin on the street), and an address
whose street is on no map yet -- any subdivision still being built -- is refused, and the film
shows it in type. Check a new sample's address with `place-map.py --list` before building a film
on it. `scripts/check-map.py` pins the rules.

### KI-058 · fixed · studio · A release's tests read the machine's `.env`, so a new storage setting sent test files to the real bucket

**Symptom.** 2026-10-07, moving film copies from Azure to Cloudflare R2: with the three
`STUDIO_R2_` settings in the VM's `.env`, `ops.sh ship` refused two releases in a row. `test_share`
uploaded its stand-in pictures to the real bucket (four files, removed), then `test_delete_film`
asked the real bucket to refuse a file and it did not.
**Cause.** Every studio test imports `agent`, which loads the machine's `.env`. The tests that put
a stand-in in Azure's place cleared `STUDIO_MEDIA_BASE` and `STUDIO_MEDIA_SAS` and nothing else,
so the R2 settings, which win over the SAS, stayed real. On the laptop there were none, and every
test passed.
**Fix.** `ed2b4c1`, `048dee1`: each of those tests clears the R2 settings with the SAS.
**Lesson.** A new setting that names a real service is cleared in every test that stands in for
that service, in the same commit. Check it the way the VM will: run the release's list
(`studio/release.py`) with the new settings exported to a dead address
(`STUDIO_R2_ENDPOINT=http://127.0.0.1:9/b`) before the first ship.

### KI-059 · mitigated · studio · A film's author saw twelve frames of it, so what breaks for half a second shipped

**Symptom.** 2026-10-07: three two-minute episodes of one series each went out with 4-8 glitches
their owner found by watching. A cat went into her carrier through its side wall; a cat came out
of one cut by a straight line in mid-air; one was turned round by being flipped through a sliver;
the same cat was in two places for a third of a second; whiskers showed under the pot she hid
behind; an empty hand hung in the air for ten seconds; a line was narrated and never shown; a
colour was laid over the whole frame like a filter. Fixed by hand, twice, and the hand-fixed
versions still carried a one-frame sliver and a caption under the meter.
**Cause.** The author checks its film against what it meant to draw. It looked at 6-12 frames of
120 seconds (`stills`), and `motion` reported only two things: 4 s of stillness, and cuts. Every
glitch above lasts 0.1-1 s, at an entrance, an exit or a turn, between two review stills. The
brief allowed two review rounds and none when time was short, and nothing but the author looked
at the picture before the film was called done.
**Mitigated** (`studio/motion.py`, `sketch/probe.js`, `studio/review.py`; measured on
`studio/defects.py`'s bench of 27 known glitches in six film versions, with three fixed ones):
- `motion` hands back the whole film a frame a second on sheets, each frame with its time and the
  words being said, and a `strip` tool shows any moment 0.1 s apart.
- `sketch-render.py --stills --probe` plays the film once more without painting and reports what
  each cast call drew, where, under what transform and through what clip; `motion.events()` reads
  it for a character on screen twice, cut by what it is inside, going into a thing, squashed
  through flat, and a colour laid over the frame. It found 11 of the 12 known glitches of the
  kinds it can see (double, sliver, through, wash), and points at 1-11 moments in a clean film:
  pointers, never verdicts.
- `review.py`: after the author's last turn a fresh Claude reads the sheets and close-ups against
  a fixed list of glitch kinds; what must be fixed gets one bounded turn; a fix that breaks
  something else is thrown away; a reader that fails leaves the film as it was. Of the bench's
  27 it found 25 on one run and 21 on the next (`motion` as it was: 1), with no false must-fix
  on the three fixed films under its final rules; five of the 27 are its own finds in two films
  a person had just fixed and believed clean.
**Still open.** It cannot hear, and it judges a story only where the narration is specific ("she
looks at the cushion" with no look was missed twice). A glitch drawn by a film's own local
functions is invisible to the probe (only calls through `SK.cast` are named); the reader still
sees it. Template films and films made in scenes are read less: see `studio/README.md`, "A second
pair of eyes". **Never adopt a detector you have not measured:** two were dropped here after
measuring -- a pixel finder for the wash (5 false alarms on shadows and set changes) and pixel
stillness as "nothing happens" (a calm shot and an empty one look the same).

### KI-060 · fixed · films · The narrator said "Chapter 1" after sixteen lines nobody wrote it in

**Symptom.** 2026-10-07, studio-20261007-223612-ysk76f (6.5 minutes, 54 lines, Gemini voice
Charon): 16 lines ended with a pause of 1-3 s and then "Chapter 1", five of them with a made-up
title ("Chapter 1. The Crystal Ball Debate"). The owner heard it on the finished film. The
author had seen "a few seconds of extra audio after the last word" on some lines, could not
listen, and said so in its closing note; three of the lines were recorded again for other
reasons and came back with the same words.
**Cause.** Three things in a row. (1) The voice direction named a part of the script: `style`
ended "...with a real pause after each numbered chapter title", and for the Vertex models the
direction is the start of the prompt (`"<style>: <line>"`), so the voice spoke what the direction
named. (2) Nothing looked for words after a line: two added words on a 15-word line score 0.93,
`stretched` wants twice the line's length, and the take's printed transcript stopped at 70
characters, before the added words. (3) A retake used the same direction and got the same words.
It was not one film: the same check over the chosen takes of the 149 most recent films (1,754
lines) finds 18 more such lines in six films, among them a direction read aloud ("And a burst of
joy at the end.") and a line said twice.
**Fixed** (`scripts/sketch-vo.py`: `line_span`, `cut_stray`, `added`). Every take Whisper times
is compared with its script line. What follows a pause of 0.5 s after the line's last word is cut
off (the timeline line's `cut` says what was cut); words added with no pause to cut in are
recorded again twice, the second time without the direction; what still remains is in the line's
`stray`, printed in full, ranked below any take without it, and told to the author as words that
are in the film. On that film: all 16 lines cut clean, the 37 others untouched. The brief now
keeps `style` to how the voice sounds. Sound after the pause that the listener heard no word in
(a local Whisper left that film's "Chapter One. Finding Balance." out of the transcript
altogether) is listened to on its own: the script's own last words said late are kept, anything
else is cut. **Not covered:** ElevenLabs and edge takes are timed by their own service and not checked.

### KI-061 · fixed · studio · A hand fix sent back over a version made from notes erased it, and the page still said "version 2"

**Symptom.** 2026-10-07, studio-20261007-091710-nwhzxq (Duchess, episode 10). Its maker asked for
four changes on the film's page; the round answered three "Done" (a witch on a broom in the window
and in the doorway, the lamp on with shadows), rendered them and made version 2 at 14:05. The page
said version 2 from then on and never showed one of them.
**Cause.** A finished film had two ways to change and only one of them was a version. Its maker's
notes worked on a copy and were swapped in as version 2 (`rounds.py`). A hand rework wrote
`film.js` into the film's own folder and rendered it there (`resume.py --patched`): from a laptop
copy taken at version 1, sent back at 14:59, an hour after version 2. Nothing compared what the
hand's files had started from with what the film was, so the film became version 1 plus six
changed lines under new file names (`r3`) while its record kept `version: 2` and the round's
answers. The round's own swap had the same hole the other way: it never looked at the film again
between copying it and replacing it. Nothing was lost by luck: the procedure's backup
(`temp/before-fix-2/film.js`) was the round's file. It was the only film this happened to (three
films had versions; the other two were never rendered in place).
**Fixed** (`studio/rounds.py`: `clean_hand`, `overlay`, `where`, the two `digest` checks in `_run`;
`studio/deploy/ops.sh take`, `put`; `studio/deploy/hand.py`; `studio/resume.py IN_PLACE`).
- Files changed by hand are a round: laid over a copy, rendered there, swapped in as the next
  version with the one before kept. `take` stamps them with the film's digest (what the version is
  made of); `put` is refused unless that is still the film's digest, so the comparison is of
  content, not of a version number or of anyone's word.
- No round, a hand's or Claude's, swaps its copy in when the film's files are no longer what the
  copy was made from; it fails and the film keeps its place.
- `resume --patched` refuses every film a round can change. It is left for films made in scenes
  (which rounds refuse), where it asks for `--over N` past version 1 and waits out a round.
- `studio/test_rounds.py` (in the release gate) makes a version by hand, sends stale files, and
  writes into a film while its version is made; `studio/test_resume.py` holds the refusals.
**Not covered:** a film made in scenes is still changed in place. Someone with a shell on the VM
can still write into a film's folder; the next round of that film then fails rather than hiding
it, and nothing is said until then.

### KI-062 · mitigated · studio · A film went out read "clean" with a head off its shoulders, a city on the sea and its last line cut

**Symptom.** 2026-10-09, studio-20261009-160711-odoais (Leo, episode 11, "The Big Hike", 240 s).
Its owner, the same evening: "There are glitches in this video. Why you didn't catch them. Houses
were flying in the water and air. Mickey's head is disconnected. Mom's call is unclear if it's
called or text. The scenes backgrounds are poor too. We could show more details on a hike. The end
is cut too, the phrase is cut." All of it was plain on a one-frame-a-second sheet.
**Cause.** Four separate things, none of them motion, which is all the gate of KI-059 looked for.
- *The length was a wall.* A film's length was fixed, and the narration had to be cut to it. The
  script asked for 59 short lines; a 240 s film may have 48 (one per 5 s), so lines were merged,
  the voice tool laid them 0.35 s apart from the first second to the last, and the last line ended
  at 240.58 s with every recording spent. It was faded out under its last word. The author had no
  way to ask for a pause either: a line's `start` was allowed and never mentioned.
- *The reader had no word for what was wrong.* Its kinds were about moving bodies. It read the
  film in six minutes, found seven things that "could be better" (a message too small to read, a
  phone hanging under a hand, a lamp post through the road among them), no must, and called it
  clean; nothing that could be better was ever given to the fix turn.
- *A character had one view.* Mikey's cast member is drawn from the front. The film needed him
  from behind and drew that in its own code, with a gap of sky between his hair and his shoulders,
  for 17 seconds. The probe only names what is drawn through the cast.
- *One pass draws every place.* Ten places in four minutes, written in one sitting to a clock:
  one flat hill for the whole climb. The brief had nothing to say about that.
**Fixed** (`studio/film.py may_run_to, Film.run_to`; `studio/tools.py fit_length`; `sketch/engine.js
SK.LENGTH`; `scripts/sketch-vo.py "pause"`; `sketch/probe.js g, x`; `studio/motion.py _apart,
_small`; `studio/review.py EASY, to_fix, fix_s`; `studio/prompts/review.md`; `studio/prompt.md`).
- The length is a target: the film grows to fit its narration, to a quarter over what was asked
  (ten seconds at least), 1.5 s after the last word; the record keeps what was asked. A line may
  ask for quiet before it (`pause`), and a film may have a line for every 3 s.
- The probe measures two more things, a figure in two pieces and words set small, and says them
  to the author and to the reader. On episode 11 as it went out they find the head (1:14 to 1:22)
  and the message (28 px beside 44 px lines), and one sun whose rays open a gap for under a
  second, which the 1.5 s rule drops.
- The reader has `apart` (always a must when it lasts) and `float`; words the story needs are a
  must; its fix turn also takes up to three small things (`text`, `float`, `stray`) and gets two
  minutes for each thing past the second. A film whose author ran out of time is read too.
  A gap the code measured for 3 s or more goes to the fix turn even when the reader did not
  report it (`review.measured`): at the size the reader sees frames, the head's 12 px gap is
  under three pixels. Episode 11 read again with all of this: two musts (the phone, the message)
  and the measured head, where the reading that shipped had none.
- The brief names, for every look: a body is one piece from every side; everything stands on what
  holds it; light shows what is there; a place has what belongs in it; the picture gets room; the
  last word is heard; words the story needs are a thirtieth of the frame high.
- A prompt longer than the studio read was cut at 12,000 characters without a word: the remake's
  script (20,338) reached its author ending in the middle of part 5 of 11, and the film was
  finished from the first make's story. `server.PROMPT_MAX` is 30,000 and a longer prompt is
  refused with a reason (`studio/test_server.py`).
**Not covered.** The root of two of the four is untouched. A cast member still has only the views
it was first drawn in, so a film that needs another one still draws it on the spot: the probe and
the reader now catch a gap, not a badly drawn back. And a long film is still written in one pass,
every place from nothing: the brief asks for more, nothing makes it so. The split-figure measure
works on boxes of whole paths, so it finds a clean gap and misses a near one; it reads what is
drawn through the cast or inside one `SK.at` group, nothing else. The reader's verdicts still
differ run to run (KI-059), and the one reading made after the change still took the city on
the sea for a far shore: what stands where is the brief's to get right.

### KI-063 · fixed · studio · Every film left its check pictures behind, and the studio's disk was two days from full

**Symptom.** 2026-10-12, found while asking what would be lost if the studio's machine died: its
512 GB data disk held 399 GB and had 79 GB free. Films made up to 6 October took 3-7 GB a day;
from 7 October, 43, 56, 90, 22 and 72 GB a day. Nothing warned: `ops.sh status` printed the
figure and no more, and a full disk stops every film on the machine at once.
**Cause.** The review that reads a film before it is called done went live on 2026-10-07
(KI-059, KI-062). It renders the film a few times a second as full-size PNGs of about 3 MB
(`temp/motion`), copies them before a fix (`temp/motion-before`), renders them again after it
(`temp/motion-after`), and renders close looks (`temp/strip`); the thumbnails keep their stills
(`temp/thumbs`), and the render keeps the film without its sound (`temp/film_silent.mp4`). Each
is a cache or a scratch copy and each was left for good: 222 GB in 61,659 files over 489 films,
an eight-minute film alone 9 GB. Nothing in the studio ever removed anything from a finished
film's `temp/`.
**Fixed** (`studio/prune.py`, `studio/deploy/kitcut-prune.timer`, `ops.sh prune`,
`studio/test_prune.py`). Every hour, films that are over lose those pieces once nothing has
written to them for six hours; `ops.sh prune --plan` prices a run first. The four frame folders go
whole, in one rename, because a `temp/motion` holding its report and no frames is read by
`review.folder_frames` as a film in which nothing is drawn. The first plan on the VM:

    motion              362    30037    114.4 GB
    motion-before        30    11752     42.3
    thumbs              128     8901     31.8
    strip               108     5453     21.8
    motion-after         25     4399     15.7
    silent              127      147     15.6      241.8 GB from 373 films

`ops.sh status` now warns when the data disk passes 80 %.
**Not covered.** What a film is made of still grows the disk and is never removed: its master,
its web copy, its narration takes, the last three versions (about 0.3-0.8 GB a film; 136 GB on
that day). At 30 films a day the disk fills again in weeks. The way out is for old films' large
files to live only in storage and come back when the film is opened for work, which needs the
mirror of the studio's home that does not exist yet (`studio/deploy/README.md`, "The data disk").
**Lesson.** A step that writes scratch files inside a film says, in the same change, who removes
them; and a number that can stop production (disk, memory: KI-045) gets a threshold and a
warning the day it is first printed.
**Two more leftovers, 2026-11-01 (kc-local, 72 % full and growing).** The prune never looked
outside `temp/`, and inside `temp/thumbs` it took only the PNGs. Left behind: the stills Claude
draws while writing a film (`sketch-render.py --stills` writes `outputs/review/<t>.png`, about
3.7 MB each; 15,772 files, 58 GB) and the page each thumbnail still is drawn in
(`temp/thumbs/**/manifest/outputs/thumbs.html` and its `artifact/` copy, about 8 MB each, 9 GB).
Both are written again before they are next needed, so `prune.py` now takes them too. The sheets
the site serves (`review/sheet.png`, `film-NN.jpg`, `look-NN.jpg`, `motion.png`,
`fix-check.jpg`, `preview.html`) stay. The first plan: 60.3 GB from 683 films. The lesson above
held: neither writer said who removes what it wrote.
**And the films themselves live on R2, 2026-11-01.** Every finished film's master and web copy
were already copied to R2 (`media.kitcut.ai`, `record["media"]`) and kept on the disk as well:
126 GB on kc-local. `prune.py` now removes `outputs/film.mp4` and `film_web.mp4` of a film that is
done and untouched for 7 days (`--videos-days`), each only after its online copy answers with the
same size. What still reads them on the machine fetches them back first (`media.bring_back`: a
YouTube send, a round's filmstrip, a share's frame thumbnail), and `/files/{id}/film*.mp4` sends
the browser to the online copy. The first plan: 94 GB from 674 films. The narration, the code and
older versions stay on the disk; the backup mirror lets the removed videos go after its 30 days of
history, so R2's media bucket is then their one copy.

### KI-064 · fixed · studio · Everything needed to work on a film again was on one disk, with one snapshot fourteen days old

**Symptom.** None yet: found on 2026-10-12 by asking what would be lost if the studio's machine
died. Finished films would have kept playing (their copies are on R2) and no account, credit or
record would have gone (MongoDB). But each film's code and narration takes, its maker's uploaded
pictures and voice notes, every project's cast, approved voice lines and brand kit, the built
templates, older versions' sources and the Claude sessions were on the data disk and nowhere
else: no "Change something", no going back a version, no publishing an older film to YouTube, no
next episode with the same cast. The one snapshot of that disk was from 2026-09-28.
**Cause.** `ops.sh snapshot` existed and nothing ran it; the runbook's rebuild assumed the disk
survives ("a rebuild reattaches the existing data disk") and had no step that restores one. The
films' move to R2 (2026-10-07) covered what a viewer plays, and read as "the films are backed
up". Nothing listed what a film is made of beside what it plays as.
**Fixed.** Three copies, each for another failure (`studio/deploy/README.md`, "Where the copies
are"): Azure Backup of the whole machine nightly, 30 days, in a vault the machine cannot reach;
the studio's home mirrored to a private R2 bucket every 15 minutes with 30 days of what each pass
replaced (`studio/backup.py`, rules in `deploy/backup-filter.txt`); the site's database exported
nightly (`studio/dbdump.py`). `studio/restore.py` brings the home or one film back, and
"If the machine is gone" is the procedure for each way it can go. Delete-locks on the data disk,
the key vault and the backup vault. The first mirror pass: 87,212 files, 162.8 GB.
**Not covered.** A film's pictures and sound are mirrored as they are now; of an older version
only what the film itself keeps (the last three). The laptop's own project folders are not part
of this. If Azure itself is lost, the key that seals the site's YouTube grants and ElevenLabs
keys goes with it and each owner connects again.
**Lesson.** "Backed up" is a claim about a restore: say what would be opened again, by which
command, and how old it would be -- and run that command once before believing it.

### KI-065 · fixed · studio · Rebuilding the machine by its own script would have dropped the films' storage keys and left it without its tunnel

**Symptom.** None yet: read off `studio/deploy/provision.sh` on 2026-10-12, before it was ever
needed. Run against the surviving data disk it would have (1) written the machine's `.env` again
from the laptop's, keeping four settings of the VM's own -- and the films' R2 keys were not
among them, nor in the laptop's file, so new films would have gone back to Azure storage or
nowhere; and (2) copied `~/.cloudflared` "except `backup-*`", while the laptop's only copy of the
tunnel credential had been moved into `backup-20260928-moved-to-vm/` at the cutover, on purpose,
so the laptop could not start a second connector. A rebuilt machine with no credential has no
tunnel: kitcut.ai would not have found the studio.
**Cause.** The script was written for the first build, when the laptop held every key, and was
never run again as the VM's `.env` took on settings of its own (the Claude login, the tunnel,
R2). Each later change added one name to a keep-list instead of asking which file is the truth.
**Fixed** (`studio/deploy/provision.sh`, `ops.sh secrets`). The machine's own `.env` is kept as
it is; a machine with none gets it from the sealed file of the machine's keys in the mirror,
which only the key vault opens (`studio/sealenv.py`, `deploy/unseal.sh`; `ops.sh secrets check`
proves it opens and is current), or from a file or another VM named on the command line, and an
empty or short one is refused rather than written. The tunnel credential comes from the VM, the
same sealed file, or the laptop wherever under `~/.cloudflared` it sits. A machine built again at the old address
has its old host key forgotten first.
**Lesson.** A rebuild script that is only ever read is a guess. The rehearsal
(`provision.sh --drill`) is how it gets run without waiting for the day it is needed.

### KI-066 · open · studio · One film's narration step took 12.5 GB of the machine's 16 and the whole studio froze

**Symptom.** 2026-10-12, from 12:01 PDT: kitcut-studio-1 stopped answering. SSH timed out at the
banner, studio.kitcut.ai returned Cloudflare 1033 and 502, Azure said "VM running" with its agent
not ready, the load average was 96 on 4 cores, and Azure's own metric for available memory read
8.6, 1.8, 0.1, 0.0, 0.0 GB in five-minute steps while the OS disk's queue went from 2 to 302.
The kernel had killed a 12.5 GB python in `step-...-w564nf-sketch-vo-jobs` at 11:59:50, and one
like it at 11:42:10. Two films were being made, both 30 seconds long, from two accounts made
sixteen minutes apart, with the same 4,511-character prompt asking for a Hindi voice-over
written in Roman letters; each film's narration step ran away 3.5 and 7 minutes after it started.
**Cause.** Three things in a row; the first two were found the same afternoon, on the laptop,
with film w564nf's own `vo.json` and five takes.
- *The studio's OpenRouter key was at its own limit.* The key has a $50 limit set on it and had
  used $50.05 ("Key limit exceeded (total limit) ... does not reset", HTTP 403; the VM's key is
  the same one, read from `openrouter.ai/api/v1/key` on the VM). From that moment the service
  that listens to every narration take (`studio/procs.py` `SCORER`) refused every call, in any
  language, and `sketch-vo.py` scored every take on the machine instead, as it is meant to. Nothing
  said so: the line that reports it was printed unflushed and died with the step.
- *The fallback built a Whisper per thread.* With a service listening, the score stage runs
  `--jobs` threads (the studio: 8). Each thread whose call failed went to `_whisper()`, which
  tested `_WHISPER is None` with no lock: five takes, five threads, five models, all decoding at
  once. For English that is five `small.en` and nobody noticed. For any other language it is five
  `large-v3`: measured on the laptop with the film's takes, five models built in the same second
  and 13.7 GB in 54 s (the VM's step: 12.5 GB in about 45 s, then the kill). It is not the Hindi,
  and not the prompt: any narration that is not English would have done it once the key was out.
- *A step's cap was 12 GB on a 16 GB machine.* `procs.Job` gives every step `STUDIO_FILM_MEM_GB`
  (default 12), set when the VM had 32 GB and never lowered at the move to 16 (KI-032 added the
  cap; the downsize of 2026-09-28 changed pools and timeouts, not this). A step that runs away
  is meant to be killed and to fail its own film. At 12 of 16 GB, with no swap, the machine is
  out of memory before the cap is reached: everything else is paged out to a hard disk, and the
  server, sshd and the tunnel stop answering minutes before the kill. Two such steps cannot fit
  at all.
- *What was running beside it made it worse.* A first upload of the studio's home to R2
  (rclone, capped at 1 GB, reading 160 GB through the page cache, since 11:02), the release
  tests of a ship started at 11:41 (real browsers), and another session's render (three
  browsers, capped at 6 GB). Each was capped or niced by itself; nobody added the caps up: 12 +
  6 + 1 and a release's tests on a 16 GB machine.
**What the site did.** `lib/studiowatch.js`, live for an hour by then, emailed the owner at 12:05
("The studio has not answered for 5 minutes") and put the two films down for their makers,
credits back, once the studio had been away fifteen minutes.
**Done so far.** `sketch-vo.py` holds one local model and sends one take through it at a time,
whoever asks (`_LOAD`, `_LOCAL`); a service that refuses the key (401, 402, 403:
`ScorerRefused`) is asked once in a run and says so once, flushed. The same five takes: one
model, one take at a time, 3.3 GB, 72 s. `check-sketch.py` holds all of it with eight threads and
a stand-in model. `ops.sh status` prints what the key has left and a WARNING when it is at its
limit. A step's cap is read off the machine (`procs.step_mem_gb`: 12 GB, never more
than two fifths of its memory -- 6.2 GB on this VM), so a resize cannot leave it behind again;
`studio/test_memory.py` holds it. It is live with the first release shipped after this entry.
The mirror's passes yield too: three transfers on idle I/O, and a pass does nothing when under
3 GB is available (`backup.short_of_memory`).
**Open.**
1. Done: restarted from Azure at 12:26 PDT on the owner's word (a graceful restart of a machine
   that far gone took twelve minutes); the studio and its tunnel answered again at 12:38.
2. Ship the release that carries the cap, and check 6.2 GB against the step peaks in
   `STUDIO_HOME/usage/steps-*.jsonl`: a real step that needs more must be found before a
   customer's film is.
3. **The key's limit has to be raised by the owner** (openrouter.ai, Keys): until then every
   take is scored on the machine (a long film's narration is minutes slower, KI-043), and what
   else uses the key fails outright: people drawn from photos (`head-rig.py`), pictures painted
   through OpenRouter, voice notes.
4. The mirror's first upload was stopped part-way by the freeze (it resumes where it was) and
   its timers are not installed; release e3496e8 is built on the VM and not current.
5. A Hindi script written in Roman letters cannot be checked: Whisper writes Hindi in
   Devanagari, so the five takes scored 0.00 to 0.28 against their own lines though they were
   read correctly. Such a film is made, with takes re-recorded for "added words" that were not
   added and word times that are guesses. It wants the transcript put into Roman letters before
   the comparison; not built.
**Lesson.** A cap protects a machine only if the caps that can be in force at once add up to less
than the machine. Before starting a bulk job or a ship on the studio's VM, look at what else is
capped to how much (`ops.sh usage`, `systemctl list-units 'kitcut-*' 'sports-*'`), and do one
heavy thing at a time: a release's tests and a 160 GB upload were both started because each was
"capped and niced".

### KI-067 · open · studio · On kc-local, a push to studio-poc wiped uncommitted edits in /srv/kitcut/repo

**Symptom.** 2026-10-25, 13:22:58 PDT: sections added to `docs/reference.md`, a fix in the
video-h3 skill and another session's edits to tracked files in `/srv/kitcut/repo` were gone, and
`git status` showed a clean tree. The reflog read "checkout: moving from studio-poc to
studio-poc" and "branch: Reset to origin/studio-poc", 36 s after another session's push of
20004f3. Untracked files survived.
**Cause.** `kitcut-autoship.service` (`studio/deploy/autoship.py`) ships studio-poc whenever
GitHub's head moves. It runs `git checkout -q -f -B studio-poc origin/studio-poc` in the checkout
it runs from, `/srv/kitcut/repo`, which is also where sessions on kc-local start. `-f` discards
changes to tracked files without a word. That is by design: it mirrors GitHub (live first,
tested after; the owner's choice of 2026-10-16) and never looks for a dirty tree. The same reset
is in the reflog at 00:34 that morning and four times on 2026-10-23.
**Workaround.** Treat `/srv/kitcut/repo` as the deploy mirror. Edit in a worktree on its own
branch (`git worktree add /srv/kitcut/worktrees/<name> -b <branch> origin/studio-poc`, then
symlink `.venv` from the repo so scripts run). Push from a session that can: kc-local has no
GitHub credentials, and its `origin` is the local bare repo, which autoship fills from the public
GitHub URL.
**Fix, not made.** autoship could refuse to move a dirty checkout, or stash first and say so.
That is the owner's call, because it can delay a ship.

### KI-068 · fixed · studio · A tall painted film had paper-coloured bands at the top and bottom

**Symptom.** 2026-10-23: Brella's survey demo, a painted film in 9:16, showed empty
paper-coloured bands above and below its paintings for most of its length.
**Cause.** The painted look never asked the painter for a tall picture. `sketch-paint.py` painted
every scene 16:9 (Muse was sent the fixed `UNLISTED` 16:9, Gemini a hardcoded 16:9), and Claude
was told the frame (`film.frame_note`) but not the painting's shape, so `looks/painted.md`'s
"1920x1280, drawn 2000 wide" left a 1080x1920 frame with about two thirds of its height covered.
**Fix.** The scenes are painted in the film's own shape (`sketch-paint.py frame_aspect`, from the
manifest's `frame`; a wide painting keeps its old cache key), by the same painter as a wide film:
Muse, or the painter of the project's style picture. Asked for 9:16, Muse paints 2:3 (1280x1920)
with rough paper up to about 150 px in at its edges (the painter bake-off of 2026-10-28,
`paint-compare.py --aspect 9:16`), so `frame_note` tells a tall Muse film's Claude to draw a
painting about 1430 wide, which covers the frame and keeps the paper off screen; a style picture's
painter paints 9:16, drawn about 1170 wide (`film.TALL_PAINTING`). `studio/test_paint_frame.py`
holds all of it.

### KI-069 · fixed · studio · A film still in line for the renderer was stopped for running past its working time

**Symptom.** 2026-11-10: a 15 s collage film (studio-20261110-131121-ifgn4m) failed with "Claude
ran past the 20-minute limit" after about 12 minutes of Claude's work. Its `motion` check had
waited 8 minutes for the renderer behind a 5-minute film's final render (19,380 frames, 530 s on
3 browsers), and was still waiting when the film was stopped.
**Cause.** Waits for the machine are meant to stay off a film's clock (`sched.Clock.active`), but
`Pool.hold` added a wait to `clock.paused` only once the slot was granted. While the film stood
in line, `agent._within` (every 2 s) counted the wait as working time. Two tools in line at once
were also each added in full, so overlapping waits counted twice.
**Fix.** `Clock.waiting()` keeps a wait off the clock while it lasts, and counts waits that
overlap once. `Pool.hold` waits inside it. The phase's wall time (`film.limits` `wall_s`, an hour
for a short film) still bounds a film that waits too long. `studio/test_sched.py` checks the
clock mid-wait and with two waits at once.

## KI-070: Films encoded in the browser played too contrasty until 2026-12-02 (fixed)

Edge's software H.264 writes full-range luma and says so; `sketch-render.py` wrote
`video_full_range_flag=0` over it, and the web copy was made from that. A `#3a1c0d` brown came out
`#2d0d00`, a `#d3ecdd` mint `#e3ffee`. Every film rendered on the studio with
`VIDEDIT_WEBCODECS=software` before the fix carries it (films seen back to October). Now the stream's own
range is kept on the master and the web copy is converted to limited. A film made before can be put
right only by rendering it again.

### KI-071 · limitation · studio · A figure cut inside a painting, a person a film draws in its own code, and an animal's face are not measured

**Symptom.** 2026-12-02: the motion check's framing measurements (`edge`, `overtext`, `headroom`,
`room`, `shot`: studio/README.md, "What the frame cuts and what it covers") say nothing about the
directing bakeoff's star and vaccine, and nothing about a painted film's people, though a reader
can see a figure there cut at the knee or a title across a face.
**Cause.** They measure boxes, and a box is only known for what the drawing names: a cast
member's calls, a person the engine draws (`SK.actor`, `SK.head`: probe.js `fg`), one of the
film's own pictures (`im`, `e`) and words (`tx`). A figure a painting holds is pixels inside one
picture: the painter framed it, and the probe sees the painting's edge, not the knee. A person a
drawn film draws with its own local functions has no name; star drew both brothers that way.
2026-12-03: faces are found now in the film's own pictures (`scripts/_faces.py`, YuNet), so a
title over a painted or cut-out person's face is measured; YuNet is a detector of human faces, and
it found a cartoon bunny's and a monkey god's but missed a tiger's ("BOARDS." over it, a reader's
finding of 2026-10) and one of two round-headed figures (omq5q7). A face a drawn film draws in its
own code is still unseen.
**Workaround.** The reader still sees the frames (its `cutoff` and `text` kinds), and the author
is taught the framing rules (`prompt.md` "Where the frame cuts"). A vision check of each painting
for figures (their knees, not only their faces), and a way for a film's own figures to be named to
the probe (an `SK.at` group the film names), are follow-ups of their own.

### KI-072 · fixed · studio · A silent film's review fix was always thrown away

**Symptom.** 8 to 24 December 2026: 17 films ended with "kept as it was: the fix left the film
unable to run". Every one was a film with no narration, and every film with no narration that
needed a fix was among them; no narrated film ever was. The mistakes the reader had found went out
in the finished film, and each fix turn cost about $1.50 at list price for nothing.
**Cause.** `agent.written()`, which decides whether a film's files are whole, asked for a recording
(`audio/vo/timeline.json`) of every film that was not a template's. A silent film never has one.
The main path had learned this long before (`agent.unvoiced`: lines written and never spoken); the
fix turn, the last short turn (`wrap_up`) and a film past its time still asked the old question, so
a silent film that ran over its time would have been lost too (read in the code, not met).
**Fix.** 2026-12-24: `written()` asks `unvoiced()`. test_review.py holds both halves: a film with no
lines is whole, one whose lines were never recorded is not.
**With it.** The fix turn may call `motion` (`review.FIX_TOOLS`): Claude Opus 5.6 reached for it in
4 of 14 fix turns and was told there is no such tool (Opus 5.5: 0 of 159). There it answers in a
few lines, without the whole film's sheets (`tools.remeasured`), because the turn has $2.

### KI-073 · open · studio · Opus 5.6 makes a different film when asked to adapt a copyrighted book

**Symptom.** 2026-12-24: asked again for scene 2 of the owner's Warrior Cats series (its idea and the
project's brief call it an adaptation of the graphic novel, its words kept exactly), Opus 5.6
answered "I can't adapt *Warriors* itself: the scene, its cats and its script belong to the book" and
made an original story about two rooftop cats. Opus 5.5 made the scene as asked, that day and in
November. One scene, one try; in the 323 films since 2026-12-08 one other film (easaaq) had its
characters swapped for originals the same way.
**Cause.** The model's own judgement, not the studio's code. Since 2026-12-26 Opus 5.5 is the
default again and 5.6 a choice, so this is met only by a film whose person picked 5.6.
**Effect.** The film ends as an ordinary finished one: that it is not what was asked for is said only
in the film's progress text. Nothing on the site tells its person beforehand.
**Not a fix.** Wording the request so the model does not notice what it adapts.
