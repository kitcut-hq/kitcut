# Notes for Claude

Tooling for turning raw footage into finished video: captions burned onto a whole
talking-head recording, vertical shorts cut out of it, a dub that keeps the
original's cadence, an edit assembled from a screen recording and a camera take
that were never in sync, and the upload afterwards. The repo is **tooling only**
— every source video, audio file, transcript and render is gitignored
third-party content.

Full detail lives in `docs/reference.md` (the technical reference; the root README is the human overview) and the skills under `.claude/skills/`. This
file is the map.

Nothing here is a one-off. A task that ends in a rendered file and no reusable
script has not ended — see `## House rules`.

## Run anything like this

```powershell
python scripts/<whatever>.py --help
```

No `-E`, no `-X utf8`, no activating anything, no `PYTHONPATH`. Every script
imports `scripts/_env.py` as its first non-stdlib line, which re-execs into
`.venv` with a clean environment. It works from a shell that still has the old
poisoned variable exported, and it works when launched by the wrong interpreter.

If something fails to import, run the doctor first — it names the cause instead
of making you guess:

```powershell
python scripts/check-env.py                                   # diagnose
powershell -ExecutionPolicy Bypass -File scripts/setup-python.ps1   # repair
```

After touching any `dub-*.py`, run `python scripts/check-dub.py` — it exercises
the fitting, retune and word-mark logic with no API calls, so it costs nothing
and catches what only a paid run would otherwise reach. `check-multicam.py` is
the same idea for the multicam round trip: no GPU, no files, and it covers the
frame arithmetic a render would otherwise have to find for you.
`check-encode.py` is the third: it proves the ffmpeg keys each encoder is
handed are keys that encoder takes, on colour bars, in about ten seconds.

`check-resolve.py` is the fourth: it proves the DaVinci Resolve interchange
writers — the film-time model, the bookend guard, the OTIO schema, drop-frame
timecode — against keep-lists built in memory, with no Resolve, no media and
no encode.

After writing or changing **any** script, run
`python scripts/check-script.py --changed` — it enforces the conventions
(_env bootstrap, docstring, free mode, `_project.record()` on deliverables,
no absolute machine paths, and the platform boundary below) and prints every
deliberate exception with its reason. The check-script skill carries the
judgement half a grep cannot do. The corpus passes clean; keep it that way.
`--all` also scans the skills and these docs for absolute paths, because a
skill is read by an agent on a machine that is not this one.

After **any** edit to **any** Python file here, lint and format it:

```powershell
python -m ruff check <path>       # <path> or . for the whole repo
python -m ruff format <path>
```

Config is `pyproject.toml`. ruff is pinned in `requirements-dev.txt`, which
`setup-python.ps1` does not read — `uv pip install -r requirements-dev.txt`.
After `--fix`, run `check-script.py --all` and the `check-*.py` suite.

### Tooling, work, and the one resolver

`_env.ROOT` is where the **tooling** lives; `_env.workspace()` is where the
**user's work** lives (`projects/` sits under it). They name the same folder
today and every manifest path assumes it — the point is that the assumption has
one home. Resolution is `--workspace` flag → `$VIDEDIT_WORKSPACE` → a
`.workspace` pointer file → `ROOT`. **Never join `ROOT` with `"projects"`**;
`_project.projects_dir()` is the only place that happens.

`_env.resolve(p, base=None)` is the path resolver — absolute stays, relative
joins `base` (default `ROOT`: config, fonts and models are tooling, not work).
Ten scripts each had their own copy; there is one now, and a hardcoded absolute
path is a FAIL.

Twelve files are **platform, not video** — `_encode.py`, `_env.py`,
`_progress.py`, `_project.py`, `_runlog.py`, `check-encode.py`,
`check-env.py`, `check-script.py`, `project-scan.py`, `render-status.py`,
`run-log.py`, `statusline.py`. None may import anything from this repo outside
that list, and `_progress.py`, `_runlog.py`, `_gpulock.py`, `gpu-lock.py`,
`render-status.py`, `run-log.py` and `statusline.py` must be stdlib-only.
The checker enforces both — `check-script.py`'s `PLATFORM` and `STDLIB_ONLY`
are the lists this paragraph is describing. This is what keeps lifting the platform out a move
rather than a rewrite (see `docs/product-strategy.md`).

### The encoder is a setting, and `_encode.py` is where it lands

**Never spell `-preset`, `-rc`, `-cq`, `-crf` or `-b:v` at a call site.** A
render script builds its video arguments with `_encode.video_args(cfg)` and
its audio with `_encode.audio_args(cfg)`, and merges its config through
`_encode.resolve()` first. `check-script.py`'s spend check keys off
`_encode.video_args`, so a script that hand-rolls an encoder line also loses
its free-mode requirement.

A manifest states an intent — `cq`, `speed`/`preset`, `maxrate`, `bufsize` —
and `_encode` renders it into the chosen encoder's family: `nvenc`
(`-preset p5 -rc vbr -cq N -b:v 0`), `amf` (`-quality balanced -rc qvbr
-qvbr_quality_level N`), `videotoolbox` (`-q:v N`, and nothing else — it has
no preset ladder, and `-prio_speed`/`-realtime`/`-spatial_aq` were each
measured to produce a byte-identical file), `software` (`-preset medium -crf
N`), `qsv`. Speed rides NVENC's p1..p7 scale because every committed preset
already speaks it, so `"preset": "p5"` is translated rather than passed to an
encoder that would reject it. `profile`/`level` follow the **codec**, a
different axis: H.264 values, `main` on HEVC, level dropped there.

**A smaller quality number always means a better picture** — that is the
contract `cq` carries, and each family expresses it in its own terms. **Two of
them run the OTHER way.** AMF's `-qvbr_quality_level` does (measured: level 10
→ VMAF 81.9, level 46 → VMAF 94.6), so `_encode.amf_quality()` inverts it;
passing it through made every AMF render quietly worse than its manifest asked
for, and the smaller file read as efficiency rather than as loss. VideoToolbox's
`-q:v` runs 1..100 the same way round, so `_encode.videotoolbox_quality()`
inverts it too, anchored on libx264 rather than stretched to fit, because
`cq: 21` means "what crf 21 looked like" (crf 21 → VMAF 97.4, `-q:v 62` → 97.3;
crf 16 → 98.8, `-q:v 69` → 98.2). `check-encode.py` asserts the direction per
family, and asserts that the list of families it tests still covers
`_encode.RATE`.

Which encoder: `render.encoder` → `$VIDEDIT_ENCODER` → the first of
`h264_nvenc`/`h264_amf`/`h264_qsv`/`h264_videotoolbox`/`libx264` that
**encodes a frame here**. One a committed file names but this box cannot run
is substituted loudly; one named explicitly fails instead. Availability is never read off
`ffmpeg -encoders` — that lists what the build supports, and a full Windows
build lists NVENC on a machine with no NVIDIA driver.

**Decoding is the other axis, and `_encode.decode_args()` owns it.** `-hwaccel
cuda` is NVDEC on the **input**; everything above is NVENC on the output, and
nothing translates between them. On a box with no NVIDIA driver the flag fails
the *input*, which reads as a corrupt source file rather than a missing card.
**Never spell `-hwaccel cuda` at a call site** — ask `_encode.decode_args()`,
which probes by decoding a frame it encoded itself (`ffmpeg -hwaccels` lists
what the build has, the same lie `-encoders` tells) and returns nothing when
NVDEC is absent. It is not read off the encoder: NVENC and NVDEC ship on
different silicon and a card can have one without the other. Eight call sites
spelled it inline and four had no fallback, so `scan-pii.py` and
`film-redact.py` could not read a frame on an AMD box while every render on
that box was fine.

After touching `_encode.py` or any render script's encoder path, run
`python scripts/check-encode.py` — it costs ten seconds, and its live half
hands every encoder this machine has the exact arguments a clip, a conform and
a caption pass would send it. That is what caught `-profile:v high` reaching
HEVC.

### Why the environment is like this

A user-level `PYTHONPATH` pointed Python 3.13 at Python **3.11's**
site-packages. Python then loaded 3.11's compiled extensions and died with
`DLL load failed` or `numpy.core.multiarray failed to import` — or, under Git
Bash, a bare segfault.

Two things about that are worth remembering, because both cost real time:

- **A venv does not protect you.** `PYTHONPATH` is prepended to `sys.path`
  inside a venv too.
- **pip reads it as well.** It saw the foreign packages, marked transitive
  dependencies as already satisfied, and declined to install them — producing a
  venv silently missing `yaml` and `idna`. `setup-python.ps1` therefore clears
  the variable *before* installing, and finishes with `pip check`.

The persisted variable is gone (its old value is in `temp/pythonpath.removed.txt`).
Don't reintroduce it, and don't use `os.execve` to re-exec on Windows — it
spawns rather than replaces, so the parent dies abnormally and the exit code is
lost. `_env.bootstrap()` uses `subprocess.run` and propagates the status.

## The ten pipelines

Everything is manifest-driven. Nothing hardcodes a timecode, a colour or a font
size; per-video decisions live in the project's manifests under
`projects/<id>/`, reusable styling in `config/`.

**1. Captions** — burn word-synced captions onto a whole video.
`transcribe-words.py` → `build-captions-ass.py` → `verify-captions.py` → `run-captions.py`

**2. Shorts** — cut episodes out of a long video, optionally vertical.
`transcript-outline.py` (find the episodes) → `auto-reframe.py` (crop plan) →
`cut-clips.py` (one NVENC pass: crop → captions → badge)

```powershell
python scripts/cut-clips.py --manifest projects/<id>/clips-vertical.json --list
python scripts/auto-reframe.py --manifest projects/<id>/clips-vertical.json
python scripts/cut-clips.py --manifest projects/<id>/clips-vertical.json
```

After touching any of `cut-clips.py`, `build-captions-ass.py` or
`check-caption-space.py`, run `python scripts/check-shorts.py` — the hook
gate, pad resolution, crop windows, grouping typography and caption-space
geometry against values frozen from real footage and real shipped defects; no
GPU, no encode, seconds. Both bugs ever found in the caption-space guard were
guard rot this test now pins.

**3. Dub** — translate a clip into another language, keeping its cadence.
`dub-clips.py` (segment → translate → fit → mix) → `cut-clips.py --dub`

```powershell
python scripts/dub-clips.py --manifest projects/<id>/clips-vertical.json --only <clip-id> --outdir projects/<id>/outputs/dub
python scripts/cut-clips.py --manifest projects/<id>/clips-vertical.json --only <clip-id> --dub projects/<id>/outputs/dub
```

Voice is `--tts edge` (free, no key) or `--tts elevenlabs` (needs
`ELEVENLABS_API_KEY`; `_env.py` loads `.env` automatically). Each backend has
its own default `--tag` -- `en` for edge, `en-el` for ElevenLabs -- so the two
never overwrite each other; pointing one at the other's tag is refused.

Voice names and the ElevenLabs model come from `config/elevenlabs-voices.json`
and are validated before anything is spent. A cached translation carries a
fingerprint of the plan and engine it was made for, so changing `--max-dur` (or
the engine, or the language) refuses the stale reuse instead of mapping old
lines onto new slots by index.

The dub writes `<name>.en.wav` plus an `.en.words.json` (under the `--outdir`)
in exactly the envelope faster-whisper produces, so `cut-clips.py --dub` feeds
it to the normal caption builder with no special case. Output is named
`…-en.mp4`; the original is never overwritten.

**4. Multicam** — one film out of a screen recording plus a camera take of you
narrating. `sync-tracks.py` (measure the offset, prove it) → `screencast-cut.py`
(plan the cut, composite, one NVENC pass).

```powershell
python scripts/sync-tracks.py    --manifest projects/<id>/screencast.json --verify
python scripts/screencast-cut.py --manifest projects/<id>/screencast.json --list
python scripts/screencast-cut.py --manifest projects/<id>/screencast.json
```

The **camera is the master clock**: it carries the sound and it brackets the
screen recording at both ends. So the film is laid out in camera time and the
acts fall out of the footage rather than being declared — camera full-frame
where the screen was not rolling yet, screen with a square PiP where it was, and
camera again wherever the screen has stopped being worth looking at.

**Sync when one track is silent.** `creation_time` subtracts to a ±1 s seed
(both containers stamp capture *start*, in UTC). A screen-change-vs-key-clicks
correlation is attempted and **refused** when the peak is mush — it scored
z=2.3 here, because output streams silently and speech moves the audio without
touching the screen. Phrase anchors settle it, but an anchor only counts if its
screen time can be read off the screen *alone*.

What the cut does, all manifest keys under `cut`:

| key | |
|---|---|
| `min_silence` / `air` | ignore gaps shorter than this; keep this much breath at each join |
| `require_frozen` | only cut where the screen is static too |
| `force_over` | …except a silence this long, which goes **even if the screen is moving** |
| `camera_when_frozen_over` | screen still longer than this → the camera takes the whole frame |
| `cutaway_lead_out` | come back to the screen this early, before it moves again |

**Sweep, do not pick.** `--list` prices any setting without encoding anything.
Dropping `min_silence` from 1.5 s to 0.7 s took this film from 27 s of pauses
removed to 49 s; below 0.7 s the cut count climbs faster than the runtime falls.
Test `camera_when_frozen_over` against the frozen **runs**, not against kept
segments — pause-cutting chops a dead region into pieces too short to qualify
individually, and the first version silently cut away for 0.0 s.

`film.start_text` / `film.end_text` quote what is said instead of naming a
timecode; `start_pad` / `end_pad` add the breath a phrase-resolved bound
otherwise lacks (they default to 0, so existing cuts are unchanged). **Read the
picture, not just the transcript** when choosing the end — `claude-demo` stops
at "Desktop Sharing" because the speaker turns away right after and delivers a
perfectly good sentence in profile, to a phone that is switched off.

`bookends` bring in clips shot separately, and each may carry `broll`.
**Transcribe every extra clip before deciding what it is for** — one with no
speech in it is picture, not a scene, and belongs in a `broll` list, where the
bookend's own sound keeps running while only the picture cuts away.

Get footage off a phone with `scripts/import-iphone.ps1` (`-DeviceName` for
anything that is not an iPhone). It waits for the byte count to stop moving and
compares it against the device, because the shell creates the destination file
instantly and a truncated take still probes clean — it just reports a shorter
duration.

Four traps, all with evidence in the reference gotchas (`docs/reference.md ## Gotchas`): **`aselect` passes every
audio frame** on this ffmpeg, so cutting uses `trim`/`atrim`; a phone's
**rotation tag can be wrong**, and `-noautorotate` copies the bogus matrix onto
the output, so `camera_rotate` drives `-display_rotation` instead; a looped PNG
mask needs **`shortest=1`** or `alphamerge` waits forever and the file never
gets a `moov` atom; and **never measure leftover silence on the rendered file** —
`loudnorm` lifts the room tone and `silencedetect` then finds nothing at any
threshold. Measure the source and intersect with the keep-list.

**Name labels** — a lower third naming who is on screen. `name-label.py` draws
the card; `screencast-cut.py` reads `name_labels` from the manifest and overlays
it **after its concat**, inside the film's one NVENC pass, so labelling a film
is not a re-encode of it.

```json
"name_labels": [
  {"name": "Oleksandr Gamaniuk", "title": "CEO, Instafill.ai", "at": 2.0, "dur": 5.5}
]
```

`at` is **film time**, not camera time — the overlay lands after the cut, so the
pauses it removed are already off the clock. `--frame T` composites the card
onto the real frame at T and writes a PNG, which is the placement check that
costs nothing; run it before an encode. Style is `config/labels/lower-third.json`,
every value measured off the reference clip (see the table in `docs/reference.md`) rather than
chosen. A label past the end of the film would fail **silently** — `enable`
never turns true — so the runtime is asserted against it.

**Image overlays and end cards** — a picture over the film, with an entrance
animation, transparency, and optionally a treatment of the footage under it.
`image-overlay.py` builds it; both `screencast-cut.py` and `cut-clips.py` read
`image_overlays` and apply it inside their existing NVENC pass, after the name
labels. The picture comes from one of three places and nothing downstream can
tell which: `image` (a file), `card` (a spec — **designed**, see below), or
`html` (a hand-written page). Both generated routes go through
`html-to-image.py`, which shoots a page to a transparent PNG with headless
Edge/Chrome and refuses one that came back opaque.

```json
"image_overlays": [
  {"html": "projects/<id>/assets/end-card.html", "at": -11.0,
   "layout": {"corner": "centre", "width_frac": 0.56},
   "in": {"type": "wipe", "dur": 1.1}, "out": {"type": "none"},
   "background": {}}
]
```

`at` **negative counts back from the end**, so an end card survives a re-cut
instead of being stranded at a dead timecode; it is resolved where the runtime
first exists, and asserted like a label. `wipe` is a `geq` on the image's own
alpha (`crop` cannot do it — its w/h evaluate once, only x/y are per-frame),
`enable`-gated to its window because a per-pixel interpreter is not free. The
`background` treatment is a `split` with the treated branch cross-faded over the
sharp one — so the picture recedes without freezing or cutting. It is **opt-in
per overlay**. Animation and treatment defaults are
`config/overlays/end-card.json`; the source page or spec is committed under
`projects/<id>/` and the PNG regenerates into `temp/`.

**Designing the card** — `make-card.py` is the other half, and it is generic:
nothing about a design is in a script. A card is a **shape**
(`config/cards/templates/*.html`), a **look** (`config/cards/brands/*.json`) and
**words** (`projects/<id>/cards/*.json`). Swap the brand and it is another
company's card; swap the template and it is another kind of card. Five templates
ship — `stacked-blocks` (built for the wipe), `centred-lockup`, `corner-tag`,
`quote`, `stat` — and a brand is only tokens (ink/paper/accent/fonts).

```powershell
python scripts/make-card.py --list          # templates, brands, line styles
python scripts/make-card.py --spec projects/<id>/cards/outro.json --png
```

Templates use a deliberately tiny mustache; a card that needs logic wants a new
template, not a branch. A template must never paint `html`/`body` — the renderer
checks the alpha and refuses an opaque shot rather than letting a white slab
reach the film.

**5. Tighten** — one recording that is *already* composited (screen, webcam
bubble and narration burned together by the recorder), with no second tape to
sync. `tighten-cut.py` is the subtractive pass: it shortens the pauses, swallows
the stumbles that lean on them, and removes the spans you name by quoting them.

```powershell
python scripts/tighten-cut.py --manifest projects/<id>/tighten.json --list
python scripts/tighten-cut.py --manifest projects/<id>/tighten.json
```

A pause is **shortened, not deleted** — `keep_pause` is what survives of every
silence over `min_silence`, split across the join so the cut lands in room tone.
Removing every pause outright sounds like a ransom note. `--list` sweeps the two
knobs and prints the **segment length** as well as the runtime: a cut is a jump
for whatever is moving in the frame (on a screencast, the webcam bubble), and
runtime cannot see that.

The `remove` list is for the line no detector can find because it is perfectly
fluent — "let me pause the video while this runs". Quote it (`from_text` /
`to_text`) so it survives a re-transcription. Joins are ramped by `join_fade_ms`
(12 ms) because room tone spliced to room tone **clicks**.

It writes `<out>.words.json`, the word transcript remapped through the keep-list
— exact, because a cut only deletes — so `run-captions.py` captions the tight
film with the ASR stage already satisfied. `name_labels` and `image_overlays`
work as they do in `screencast-cut.py`, inside the same pass.

**Brand names go in before the transcription, not after.** One demo gave
"Instafili"/"Instafil"/"Instafield" for the same product. `transcribe-words.py
--hotwords-file config/vocab/product.local.txt` fixes it at the source; patching
afterwards leaves the timings attached to words that were never decoded.

**6. Publish** — upload it, then give it chapters.

```powershell
python scripts/yt-upload.py projects/<id>/outputs/<id>.mp4 --title "..." `
    --description-file projects/<id>/description.txt `
    --channel @instafill_ai --privacy unlisted --dry-run
python scripts/yt-set-chapters.py <video-id> --chapters projects/<id>/chapters.txt --dry-run
python scripts/yt-audit-chapters.py --channel @instafill_ai --none-only
```

`--channel` is not decoration: one Google login can own several channels and the
grant picks one silently, so it asserts which channel the token really points at
before a byte leaves. Uploads are resumable, are re-read afterwards to confirm
the title and privacy came back as asked, and write a `.youtube.json` sidecar
beside the render. Privacy defaults to `unlisted` — the end you can widen later.
`--publish-at <ISO time>` schedules a release instead: it uploads private and
YouTube makes it public then; the read-back asserts the schedule.
Both scripts share the one `youtube.force-ssl` grant, so there is no second
consent to give.

**7. Multicam switch** — one film out of several cameras that shot the same
event, switching full frame instead of compositing. `angle-cut.py` is the
cutter; `sync-audio.py` lines up N tapes that share a soundtrack by FFT
correlation, recovering the staggers to the exact frame.

It comes with the only round-trip test in the repo: take somebody else's
finished multicam film, rebuild the raw tapes it must have been cut from, re-cut
it here, and score the result frame by frame. **Six films are through it and
stage 1 is exact on all six** — frame-for-frame, no shifted frames, no frozen
filler, every cut at offset 0: `a16z-altman` (4 angles), `a16z-bornstein` (3),
`a16z-agents` (2 + an off-camera speaker), `a16z-sinofsky` (2, a monologue),
`up-interview-1` (13 angles, an hour long) and `yt2-fpv33-seg` (3, a Ukrainian
podcast). Stage 2 scores 73–87% **where the editor follows the voice** and
45–50% where they do not — see below. Adding a film is three manifests and no
code. Editing costs about half a film's runtime end to end; the decide step is
~85% of it, the render ~15x realtime.

**Count the people at the shoot, including the ones no camera points at.** It
is the highest-value input in stage 2 and it is free. On УТ-2 a third man sat
behind the camera; his voice merged into a host's and the switcher spent his
speech on the wrong face. Separating him moved the held-out score from 49.5% to
**63.9%**, against 44.8% for never cutting away from the wide — worth more than
any grammar, and it needed no tuning. `K` is people, and `cluster_people()`
raises the cluster count until `K` groups are actually people rather than
coughs (the two segments needed k=4 and k=8 from the same K=3).

**Not every channel cuts on the speaker, and that decides what a score means.**
Read the transition matrix off their own shot list first. On УТ-2 a close-up is
followed by the wide 97% and 92% of the time, every shot runs ~11.6 s and the
wide holds 52% of the runtime. The `wide_between` metronome that fits that style
reached 59.1% on the segment it was swept on and **35.8% on a held-out segment
of the same film**, so it ships off. Hold a second segment out
(`projects/yt2-fpv33-val/`: no tapes, no render, three camera entries pointing
at the programme, fifteen minutes) — it is the only thing that tells a result
from a fit, and `video-channel-audit` is the skill that walks the whole
procedure.

`angle-cut.py` also reads `name_labels` and `image_overlays`, composited inside
its own NVENC pass, so finishing a multicam film is not a re-encode of it. Give
a finished render its own manifest and output name: burning graphics changes
pixels, so it is no longer frame-comparable to the programme.

**Real tapes must be put on one grid first.** `angle-cut.py` trims by frame
number and concatenates, so every tape needs one rate and one size — and it
used to read both off the *reference* tape without checking the others, which
renders a silently wrong film from a 60 fps webcam beside a 30 fps phone. It
refuses a mismatched set now; `conform-tapes.py` fixes it, choosing `regrid` /
`decimate` / `refuse` by arithmetic and printing which. Its default target is
the lowest **claimed** rate, because measured rates are drift and drift breaks
an exact 2:1 decimation.

**The onset cross-check in `sync-audio.py` only applies to tapes fed from one
recorder.** Cameras with their own mics in a live room are audible from their
first sample, so every onset is ~0 and the "disagreement" it reports equals the
offset itself — it fires hardest when the correlation is most right. It now
detects a rolling start and reports the second opinion as unavailable instead
of refusing. The correlation and its z-score are the measurement.

```powershell
python scripts/conform-tapes.py --tapes <a> <b> --outdir projects/<id>/tapes --id <id> --list
python scripts/split-cameras.py  --manifest projects/<id>/multicam-sim.json --conform-only
python scripts/shot-detect.py    --src projects/<id>/temp/program.mp4 --list --sheets
python scripts/split-cameras.py  --manifest projects/<id>/multicam-sim.json
python scripts/sync-audio.py     --manifest projects/<id>/anglecut.json
python scripts/angle-cut.py      --manifest projects/<id>/anglecut.json --list
python scripts/compare-videos.py --rendered <cut>.mp4 --reference <program>.mp4
```

Four things here cost real time to learn, all in the reference gotchas (`docs/reference.md ## Gotchas`): **conform
before measuring** (a download is rarely on the frame rate it claims, and `fps=`
duplicates and drops — use `setpts` by frame index and assert the count);
**NVENC does not re-encode an identical frame identically**, so `freezedetect`
finds nothing in a 95-second freeze and synthetic footage must be verified by
fingerprinting each frame against the one it should be showing; **an average
SSIM cannot see a one-frame join error** (0.9992 wrong vs 0.9993 right — score
each frame against the reference frame *before, at and after* it instead); and
the **anchor's off-by-one** — a tape's held opening frame *is* its first live
frame, so the first frame that differs is the second live one.

**Angles are identified two ways; `--angle-by auto` picks per film.** Frame
fingerprints read the background and win where cameras look different (the a16z
films, 4.7x margin). Where every camera shares one backdrop — the case that
produced 55 phantom angles on an hour-long studio interview — face identity
takes over: YuNet + SFace ONNX models under `models/face/` (download commands
in the skill), one-face shots clustered by who is in them (3.0x margin),
wides and no-face shots by composition. A green wall is the easy case for
person mode, not a failure. If BOTH methods fail to separate, shot-detect
refuses to write the shot list rather than let split-cameras build a tape per
phantom angle.

The frozen filler tells you which camera the editor used, so anything scoring
the *edit* by looking for motion is reading the answer key. Stage 1 replays the
known cut list and tests the machinery; stage 2 (`auto-switch.py`) gets the
tapes and nothing else. `truth.json` belongs to the harness — no script under
test may read it.

`--debug` on `angle-cut.py` burns a bottom-left commentary (shot, tape frames,
anchor, sync, **why**, and a warning where the tape is held) as an ASS track
inside the same pass; it writes a `-debug.mp4` and never replaces the clean
render, because burning text changes pixels. Style: `config/overlays/debug-notes.json`.

**A stage-2 render freezes wherever it disagrees with the human — by design,
not a bug.** A synthetic tape has real frames only where the editor used that
angle. On this film the disagreement, the frames below 0.90 SSIM and the frozen
frames are the same 624 (22.3%). Calibrate any new detector against stage 1,
where every frame provably has footage, so a hit there is a false positive.

**Stage 2 scores 73-87%** of the timeline on the same camera as the human
editor, from the soundtrack alone: windowed speaker embeddings (sherpa-onnx, no
torch) vote the voice centroids, the segmentation model's boundaries are painted
over them, and one hint per person binds a voice to a camera. Its own speaker
labels are never used — good boundaries, bad identity. The wide is nobody's
close-up and scores 0% by construction, and a single-voice film gives nothing to
cut on at all, so quote the ceiling with the score. A wide also cannot anchor
itself from its picture: one tape anchors, the sound places the rest.

After touching any of `shot-detect.py`, `split-cameras.py`, `sync-audio.py`,
`angle-cut.py`, `compare-videos.py`, `auto-switch.py` or `debug-notes.py`, run
`python scripts/check-multicam.py` —
it tests the frame arithmetic with no GPU and no files.

**8. Silent screencast** — one film out of screen recordings that carry **no
usable sound** (a Game Bar capture with no microphone writes a digitally silent
track, `-91 dB` mean *and* max), with the sensitive fields blurred and the
voice-over added later. Twelve stages, one command, two stops:

```powershell
python scripts/screencast-pipeline.py --project <id> --target 8:00            # stops at the review sheet
python scripts/screencast-pipeline.py --project <id> --target 8:00 --approve --upload unlisted
```

`import-footage.py` → `make-proxies.py` → `screen-activity.py` (per-region
motion; the panel divider *found*) → `scan-pii.py` (OCR once, cached) →
`track-blur.py` (each secret's own pixels followed, templates pooled across
the session) → **`--recall`** (the tracker measured against the OCR hits;
stops below the bar) → **`redaction-review.py`** (a before/after sheet;
nothing renders unapproved) → `screen-cut.py --smoke` → **`screen-cut.py
--hot --draft`** (the second stop: the riskiest minute at half resolution,
for a human to watch) → `screen-cut.py` (content-addressed pieces,
stream-copy join) → `render-gate.py` (the secrets' pixels searched on the
*render*; `--patch` and loop) → `yt-upload.py`.

**When the secrets are the film, redact the film instead.** Measure first:
how much of the finished cut has a secret on screen? Under a fifth, track the
sources as above. Over it — 31 % on `books-giveaway` — the mapping from source
time back through the cut, the speed change and the pad is where the day goes,
and two separate bugs already lived there. `film-redact.py` removes the
mapping: cut unredacted, segment the film into screen states, detect and blur
in film time, and gate by asking whether the boxes already found are blurred.

```powershell
python scripts/screen-cut.py  --manifest projects/<id>/screen.json --target 8:00 --no-redact
python scripts/film-redact.py --project <id> --states --detect -j 8
python scripts/redaction-review.py --manifest projects/<id>/screen.json --states --html
python scripts/film-redact.py --project <id> --blur
python scripts/film-redact.py --project <id> --gate
```

The unit of work is the **screen state**, not the frame: 14,400 frames, ~1,330
states, one OCR per state. Price it honestly — **2.7 s/rep**, and eight
workers buy 19 % over one because the model is memory-bound, so a film like
this is ~50 minutes of detection. Set the OCR threads in the constructor;
onnxruntime ignores every thread env var and unbounded workers run slower than
one process (KI-024). Launch it detached and let it checkpoint (KI-025).
`film_blur` on the manifest is the escape hatch for what OCR cannot read, in
film seconds, and no review decision clears it (KI-026).

**A batch job beside a live server gets a memory cap before it starts.** A share back-fill kept
every decoded still in a process-lifetime cache, held 15 GB of the studio VM's 16, and two
customers' films could not start Claude (KI-045). Bound any module-level cache of large objects,
and start jobs through `ops.sh`, whose `systemd-run` lines `studio/test_memory.py` holds to
`MemoryMax`.

`docs/known-issues.md` is the register — what the tools cannot do, what is
known and unfixed, what already bit us. The pipeline prints the entries for
the stages it is about to run; read it before designing anything here, and
add an entry when something new bites.

Three rules it enforces, each learned at a cost of an hour or more
(`docs/retro-books-giveaway.md`): **never render a look the user has not
seen**; **never adopt a detector you have not measured** — the first tracker
scored 27 % on frames it cut its own templates from, and three renders went
out before anyone asked; **the gate reads the render**, a sparse OCR "looks
clean" is not a gate. The two ffmpeg facts that matter most: the `fps` filter
labels the sampling *slot*, not the frame (`select` + `showinfo` gives the
frame's own time), and a filtergraph on the Windows command line dies at
32 KB as `WinError 206`.

After touching any of `screen-activity.py`, `screen-cut.py`, `scan-pii.py`,
`track-blur.py`, `render-gate.py`, `film-redact.py` or `redaction-review.py`, run
`python scripts/check-screen.py` — the PII rules against the strings that came
off real frames, the cut arithmetic, the recall harness, no GPU, no OCR.

**9. Zoom** — a Zoom local recording, or a talk the host stopped and restarted
so it arrived as several folders, cut into one film.
`zoom-import.py` → `tighten-cut.py` → `run-captions.py`

```powershell
python scripts/zoom-import.py --since 2026-09-01                 # survey, copies nothing
python scripts/zoom-import.py --project <id> --join --meeting "<a>" --meeting "<b>"
```

A Zoom recording is a **folder**, and four things about it are not guessable, so
`zoom-import.py` checks all four. `recording.conf` is the authority and its
`process` is a percentage — below 100 the folder holds a `.zoom` stub and a
`video*.mp4.tmp` that **probes clean as a short valid mp4**, so an unconverted
folder is refused rather than silently imported (one measured here is a 551 KB
stub of a 30-minute meeting). The sidecar `audio<magic>.m4a` is the **same mix**
as the mp4's own track — identical MD5 at 16 kHz mono — so muxing it in doubles
the voice. `creation_time` is when Zoom finished **converting**, not capture
start (measured: folder stamped 10:26:31 local, stamp ten minutes later), so
parts are ordered by the folder NAME. And `--join` stream-copies the parts end
to end, asserting the total against the sum, which is what gives the cut, the
transcript, the captions and any exported timeline **one clock**.

**Names never go in a committed hotword list.** People and clients are the
highest-value ASR hotwords there are and the least shareable thing in the repo,
so `transcribe-words.py --hotwords-file` is **repeatable**: pass the committed
domain vocabulary and a gitignored `config/vocab/*.local.txt` of names as two
files. One flag taking one file forces them into one file, and the private half
then rides along into git.

**Highlighting the main points is a caption feature, not an overlay.**
`--emphasis-file` (on `run-captions.py` and `build-captions-ass.py`) names
phrases that hold `states.emphasis` for their whole card while the spotlight
still sweeps, so a key line reads to someone skimming. A phrase that matches
nothing is a **failure**, for the same reason `corrections` are: a highlight
list that quietly stops applying is worse than none. Emphasis must not reuse the
spotlight colour or the two signals collapse into one.

After touching `zoom-import.py` or the emphasis half of
`build-captions-ass.py`, run `python scripts/check-zoom.py` — the Zoom folder
rules against the shapes real recordings have, the folder-name ordering and the
emphasis matcher; no GPU, no files.

**To hand the cut to DaVinci Resolve**, `resolve-export.py` writes it as an
OTIO/EDL/FCP7 XML timeline plus an SRT — interchange, which works in the **free**
edition. Do not reach for the scripting API instead: it is Studio-only (21.1's
notes: "Advanced scripting now requires DaVinci Resolve Studio"), and measured
on the free 21.1 here `scriptapp("Resolve")` returns `None` from both this venv
and Blackmagic's own bundled interpreter. The caption LOOK does not travel
either — Resolve imports SRT/VTT/TTML/XML subtitles and not ASS, so the per-word
spotlight and the emphasis colour stay with the burn-in pass.
`docs/davinci-resolve.md` is the research; `docs/todo.md` #6 records the
live-API branch and what is worth salvaging from it.

**10. Sketch films** — an animated explainer with no footage: the picture is JavaScript
(`sketch/engine.js` + `sketch/props.js` + the project's `film.js`), the voice is
text-to-speech, the music a score on sampled instruments, the sound effects synthesised.
`sketch-vo.py` (takes → pick → word times → captions) → `sketch-audio.py` (score + cues +
duck + master) → `sketch-render.py` (HTML player, stills, 60 fps MP4 via headless Edge).

```powershell
python scripts/sketch-vo.py     --manifest projects/<id>/sketch.json --plan
python scripts/sketch-render.py --manifest projects/<id>/sketch.json --stills 2,9,31 --sheet
python scripts/sketch-render.py --manifest projects/<id>/sketch.json --timings
```

Start from `config/sketch/example/` (copied into the project; it runs free on edge-tts).
A product walkthrough starts from `config/sketch/screens-example/` instead: sharp screenshots under a
moving camera with a drawn cursor, no screen recording (`docs/reference.md`, "A film from screenshots").
Two rules carry the design: **every frame is a pure function of t** (the browser plays it
live and the renderer exports any frame on its own), and **cues hang off words**
(`SK.w(line, "word")` reads the voice timeline the bundler injects), so a re-recorded line
moves its visuals with it. Three looks share one engine: `SK.setStyle('crayon')` (boiling
hand-drawn lines), `'clean'` (editorial line art, cards, flat fills) and `'collage'` (mixed
media: pictures cut out of paper by `sketch-paint.py` `"cutout": true`, animated with torn
sheets, tape labels, stamps and type from `sketch/collage.js`, nudged on twos like stop motion). A social promo
with real people in it -- square (`"frame": [1080, 1080]`), 3D pieces (`"modules": ["space"]`: perspective
faces, boxes, whips), speakers cut out of their photos (`scripts/portrait-cutout.py`, local BiRefNet), music
only -- is `projects/websummit-speakers/` and docs/reference.md "Motion-design films". Each script times
its stages into the run log; `--timings` answers "how long does a film take". After touching
any of it, run `python scripts/check-sketch.py` — the notation, every sound generator, the
ducker, the tail-word cut and the bundler; no API, no browser, seconds.

**The kit** (`sketch/kit.js`) is what films kept drawing by hand -- text, charts, screens, logos,
end cards, page transitions, `SK.cues` -- in every look; its header is the API the studio's
prompt carries. After touching it run `python scripts/check-kit.py` (headless Edge, ~15 s).
**Line-drawn 3D** (`sketch/lines3.js`, on `space.js`'s camera) is the same for globes, buildings
and products in the drawn and collage looks; after touching it, or `space.js`'s camera, run
`python scripts/check-lines3.py` (~10 s).

**A map that shows a pin or an address is the real map.** Any film that shows where a real place
is gets the real streets round it, never a drawn stand-in: `scripts/place-map.py` (the studio's
`map` tool) makes the picture and `SK.DATA.place` from OpenStreetMap, and the kit's `SK.map` and
`SK.mapPin` draw it, letter its real street names and credit OpenStreetMap. It says how exactly
the address was found (house, block, street) and refuses one whose street is on no map -- the
film then shows the address in type. After touching `place-map.py`, `route-map.py` or `_map.py`,
run `python scripts/check-map.py` (no network, seconds). `docs/reference.md`, "A real map of a
real address".
`studio/harvest.py` reads recent studio films back (time by reply, re-written helpers, voice
pace) -- run it every few days; the `video-sketch` skill's "Harvest" section is the procedure.

**Thumbnails for a film** — kitcut.ai's "Publish to YouTube" offers four with at most four words
each. A film that shows pictures (cut-outs, photographs) gets **posters composed from its own
pieces by a template** -- one picture large on the film's own page, another tucked behind it, the
words beside or above, the template varied by the film and the option (`_thumb.layout_poster`,
`poster_variant`); a film that draws everything itself gets **a still of the film** (KI-055).
Never an image model: three were tried and each redrew the characters. The draft's Claude call
picks the moments, the words and each poster's pictures
(`studio/ytdraft.py`), `scripts/_thumb.py` makes and checks them (legible at 168 px, 4.5:1
contrast, clear of YouTube's duration stamp, never cutting into the film's own words), and
`scripts/thumb-options.py` runs it on any film by hand. **The film draws its own thumbnail**:
`sketch/thumb.js` runs ahead of the film's code (the manifest's `head`), notes every type, card,
colour and logo the film uses, and draws the words in them -- an Instafill film's thumbnail is in
Instafill's serif and amber on its white cards, never a stock slab. Every threshold in
`config/thumbnails/thumbnails.json` was measured on real films; `docs/reference.md` "Thumbnail
options" has the bake-offs. After touching any of it, run `python scripts/check-thumbnail.py`
(the rules, then the example film and the collage example's posters drawn; ~90 s) and
`python studio/test_thumbs.py` (end to end, ~35 s).

**Actors** are characters an image model designs, animated by swapping pieces: `actor-pack.py`
reads a spec (`describe`, `look`, `faces`, `talk`, `poses`; defaults and every prompt in
`config/actors/defaults.json`), has the model draw the figure, then redraw that picture once per
face, mouth shape, blink and pose, lays every redraw back on its source (shift or affine on the
body) and redraws any that strayed outside the head (the drift gate), and packs it all into one
atlas + `pack.json`. A film names it in `"actors"` and draws `SK.actor(name, x, y, h, {face,
pose})` (`sketch/actors.js`), the mouth moved by its own lines (`who`) like a talking head's.
Redraws are asked for on white, never transparent: transparent ones came back with a cloudy halo
half the time. Enrique (padel-tactics) is 45 pieces, $1.13, four minutes; seven models were
measured for it and gpt-image-2.5-sunburst is the default. After touching any of it, run
`python scripts/check-actors.py` (no API, seconds). On kitcut.ai an actor belongs to a project:
`ops.sh actor-put <p-id> <pack>` puts it in, and every next episode gets it
(`studio/actor_put.py`, `library._seed_actors`, `studio/actors.md`; after touching any of it run
`python studio/test_actors.py`).

**Talking heads** are real people from their photos, speaking in any of the looks: a manifest's
`"heads"` names the photos, `head-rig.py` measures each once on the CPU (MediaPipe landmarks and
segmentation, kept in `models/heads/`), `vo.cast` + a line's `who` give each speaker a voice, and
`sketch/heads.js` draws them -- bobble-heads, puppet cut-outs, or a newspaper photo or painting
where only the mouth moves -- each mouth moved by its own lines' audio. A head with a `"look"`
(brick, blocky, newspaper, caricature, clay) is the person redrawn from their photo by an image
model, with its own mouth shapes swapped on the voice -- the owner's preferred route; no video
model, no deepfake. Start from
`config/sketch/heads-example/` (a 1903 front page that talks; free on edge-tts).

## Cloud, shell and permission traps (read before touching Azure, Cloudflare or settings)

Each cost an hour or more in one session (2026-09-29/30). Check here first.

- **The studio ships from `main`** (since 2026-11-02; it was `studio-poc`, which had drifted 320
  commits apart). A push to `main` is live on kitcut.ai's studio about 30 s later. A commit
  pushed to `studio-poc` alone does not ship: autoship holds and names it until it is merged
  into `main` (`studio/deploy/README.md`).

- **A session whose cwd is `C:\instafill\kitcut` is the owner's Windows laptop**, not a
  cloud container, whatever the environment banner says: PowerShell 5.1 and Git Bash.
  Do not tell the user "this remote environment can't do X" without testing it.
- **A Claude cloud session (claude.ai/code: Linux, `CLAUDE_CODE_REMOTE=true`) is a real
  cloud container**: no VPN, no `az`, no Windows paths, and it opens HTTPS only. It reaches
  the studio VM as `ssh kitcut-studio-1 '<command>'`, so `vm.sh ssh` and `ops.sh` work,
  when its environment carries the setup script from `studio/deploy/cloud-env.sh`
  (`studio/deploy/README.md`, "SSH for Claude cloud sessions"). If that fails, read
  `/var/log/kitcut-setup.log` and say so. Do not try port 22, port 443 or the proxy's
  `CONNECT`: all three were measured dead on 2026-10-12.
- **PowerShell 5.1 has no `&&` or `||`.** Use `;` or `if ($?) { ... }`. A `&&` fails
  the whole call as a parse error, before anything runs.
- **Git Bash rewrites any argument starting with `/`** into a Windows path.
  `az ... --scope /subscriptions/...` then fails with a baffling `MissingSubscription`.
  `export MSYS_NO_PATHCONV=1` first, or use PowerShell.
- **Never print success unconditionally.** `cmd; echo "✓ done"` printed "✓ Added" over
  four failed commands. Use `cmd && echo ok`, and verify with a read (`az role
  assignment list`) before saying it worked.
- **Azure: look names up, never guess them.** The resource group was `kitcut-PROD`, not
  `kitcut-prod`. Run `az keyvault list --query "[?name=='<vault>'].id"` (or
  `az resource list`) to get the real scope, and `az ad sp list --display-name` /
  `az ad user show` for object IDs. Subscription: `f61d1912-a4f0-4651-a39f-ca7094962cfa`
  ("Botmakers 2026 ACTIVE"). `Connect-AzAccount` blocks on a browser; use `az`, which
  is already signed in. `kitcut-kv-prod` reports `enableRbacAuthorization` empty: if
  that is off, role assignments do not apply until RBAC authorization is enabled.
- **Cloudflare / Email Routing (kitcut.ai).** `GET /zones/<id>/email/routing` returns
  `10000 Authentication error` for a token that can still manage rules and addresses,
  so `sketch-studio-mail/scripts/email-routing.mjs` reads it softly and carries on.
  Turning Email Routing on is a dashboard click (zone > Email > Email Routing), not an
  API call. State (2026-10-07): Email Routing is on, and `hello@kitcut.ai` forwards to
  `hello-kitcut@instafill.ai`, verified (it was `info@instafill.ai` before). A new
  destination forwards nothing until its emailed link is clicked, and that email landed
  in **spam**; the script (branch `email-routing-retarget`) re-points a rule only after
  that, so the old inbox keeps the mail in between. Check
  public DNS (`Resolve-DnsName kitcut.ai -Type MX`) instead of fighting the token.
- **A secret pasted into chat goes into a gitignored file** (`.env.local`) and is read
  with `node --env-file=`, never inlined in a command. Tell the user to rotate it.
- **Permissions belong in `C:\Users\alex\.claude\settings.json`** (user level), which
  the user means by "allow this". Project `.claude/settings.json` is committed and
  shared; the allow rules went there by mistake first. Merge into the existing
  `permissions.allow` array, skip duplicates, and read the file before editing.
- **The auto-mode classifier blocks credential use, permission grants (Azure IAM,
  tokens) and `.env` writes.** Retrying, splitting the command or rewording it is
  pursuing the same outcome and is refused again. Say it once, in one line, and give the
  one reliable unblock: the user presses Shift+Tab out of auto mode and approves the
  prompt. Then run the command. Do not hand back multi-step dashboard instructions
  first; the user asked not to be steered step by step.
- **Prefer the CLI to the dashboard.** `vercel`, `gh`, `az` and `vm.sh` are all
  allowed. A Vercel env var is `vercel env add NAME production`, a redeploy is
  `vercel redeploy <url>`. Only fall back to a browser if no CLI covers it.
- **Getting new pages indexed means Google, in Chrome.** Find the pages Google does not
  know (`inspect_url` on the sitemap's URLs), then press "Request indexing" for each in
  Search Console's URL Inspection in Chrome (there is no API for it), and resubmit the
  sitemap. Never use, suggest or mention Yandex, and do not report on IndexNow, which
  feeds it (owner, 2026-10-25).

## Projects: the memory that outlives the session

Each video is a folder, `projects/<id>/`: its manifests and two committed
metadata files at the top, its gitignored content (`sources/ audio/
transcripts/ outputs/ temp/`) below. `project.json` is **current state** —
every render, what is burned onto it, which manifest key controls it, where it
was published. `journal.md` is **history**, addressed to the next session:
scripts stamp the `- HH:MM` event lines, the AI writes the prose.

**Before changing anything about an already-rendered video, read its project
file** — it answers "what is on this mp4 and what do I edit to change it" in
one read. Read `journal.md` before re-deciding anything; leave your own note at
the end of a session. The finishing scripts (`run-captions.py`, `cut-clips.py`,
`screencast-cut.py`, `dub-clips.py`, `yt-upload.py`) record renders and uploads
themselves via `scripts/_project.py`; anything you do that a script did not
record — a hand-run ffmpeg, a status change, a decision — record yourself.

```powershell
python scripts/project-scan.py --init <id>       # new project skeleton
python scripts/project-scan.py --id <id> --list  # what a scan would change
python scripts/project-scan.py --all --check     # doctor: stale/missing/unrecorded
```

The doctor's `STALE` means a controlling manifest changed after the render —
either re-render or, if the edit was non-material (a path fix), acknowledge it
with `checked_utc` on the deliverable. `--check` runs in seconds; run it before
and after touching a project. Schema detail: `## Projects` in `docs/reference.md`. The
previous attempt at this — `config/video-specs.template.json` — died because no
tool read or wrote it; that is why the writers live inside the render scripts.

## The status line, and watching a render

`.claude/settings.json` points the Claude Code status line at `statusline.py`
— project-scoped, session facts only:

```
kitcut | ⎇ main | Fable 5 (1M context) | effort: xhigh | ctx: 33% (334k) | 5h: 26% 2h58m | wk: 60% 2d18h
```

Render progress used to live there too and was reverted — it belongs to a
watch tool, not the prompt. Renders are still silent for minutes; watch one
with `python scripts/render-status.py`:

```
claude-demo ██████░░░░  61%  4:34/7:30  1.4x  eta 2:07
```

`_progress.py` is the plumbing: ffmpeg's `-progress` gives position and speed,
a sidecar gives the total. `screencast-cut.py` and `cut-clips.py` publish, and
clear the job in a `finally` so a crash does not freeze the bar. The status
line reader is **stdlib only and must not import `_env`** — it runs on every
refresh and a re-exec would spawn a subprocess each time — it must never
raise, and it forces UTF-8 on stdout because Windows hands a child `cp1252`,
which cannot encode the glyphs at all.

## Layout

| path | what |
|---|---|
| `scripts/` | all tooling; `_env.py` first, then the pipeline scripts |
| `scripts/_encode.py` | the one place encoder keys are chosen; `check-encode.py` is its test |
| `scripts/conform-tapes.py` | put N real recordings onto one frame rate and size before a frame-addressed cut |
| `scripts/tighten-cut.py` | one already-composited recording: shorten its pauses, drop its stumbles, remove the parts you name |
| `scripts/zoom-import.py` | Zoom local recordings -> a project; `--join` puts a talk recorded in parts on one clock |
| `scripts/check-zoom.py` | the Zoom/emphasis self-test: folder rules, part ordering, phrase matching |
| `scripts/checklist-card.py` | an animated checklist end screen (ticks drawn one by one), words in the project, look in `config/cards/checklist/`; `edl-cut.py` plays it as an EDL entry |
| `scripts/kitcut-clean.py` | a kitcut.ai export made usable as an insert: closing promo card cut, corner mark removed (`delogo`, or `--clone DY` from an identical twin where the drawing runs under it), soundtrack dropped; every box measured per file, checked after |
| `scripts/make-doc.py` | the synthetic paperwork a form gets filled FROM: a template (`config/docs/templates/`), an issuer's letterhead (`config/docs/issuers/`) and a spec under `projects/<id>/docs/` -> a printable PDF |
| `scripts/make-proposal.py` | a proposal for a lead as a short PDF in our brand: what is already made, a calendar computed from THEIR event dates, the options, how it runs. A template (`config/proposals/templates/`), a brand (`config/proposals/brands/`) and a spec kept with the lead (`projects/<id>/proposals/`); `--plan` prints the calendar and its problems |
| `scripts/make-thumbnail.py` | a 1280x720 YouTube thumbnail in the channel's house style from a spec; `yt-upload.py --thumbnail` sets it |
| `scripts/thumb-options.py` | four YouTube thumbnail options for a sketch film -- posters composed from its own pictures, else stills of it -- with a few words in the film's own look, checked; `_thumb.py` is the machinery and `sketch/thumb.js` the film-side probe and overlay (kitcut.ai's publish dialog uses it via `studio/thumbs.py`), `check-thumbnail.py` its test |
| `scripts/voice-samples.py` | one sentence in each of KitCut's 30 narrator voices, levelled alike, for kitcut.ai's voice picker (`config/sketch/voice-samples.json`; `--plan` prices it). The narrator a person picks, and their own ElevenLabs voice through the site's relay: `docs/reference.md`, "Workspaces, and the narrator a person picks" |
| `scripts/review-pack.py` | a video laid out for a reviewer who cannot play it: `story.jpg`, the whole opening as one picture with the words spoken, then closer sheets, cuts, stillness and loudness for looking into a doubt. The `video-review` skill reads it and judges taste (the studio's `review.py` only finds what is broken): the whole piece first, at most three changes a viewer would notice, never a list of small fixes, and no approved film treated as the ideal. Run it with a fresh agent before any film or test is shown to its owner |
| `scripts/narration-check.py` | is a film's narration its word-for-word script (L01... lines, the spoken words in quotes)? Against vo.json, the timeline or the finished film's captions; `_narration.py` is the rule, which the studio also holds vo.json to on every save (`validate.narration_script`) |
| `scripts/showreel.py` | a reel of finished films: one at a time with a caption, then 2x2, 3x3 around the logo, 4x4, a card; every cut on a beat and the music arranged from the same acts (`config/showreel/`, three styles); `--raw` the short cut. KitCut's launch reel is `projects/kitcut-launch/` |
| `scripts/edl-cut.py` | a film from hand-chosen ranges of a few silent takes, with an elapsed counter driven by SOURCE time so it stays true over a sped-up wait |
| `scripts/step-captions.py` | Mister Blocks step cards (kicker pill, 2-6 heavy words in two even lines, `*accent*`) as full-canvas PNGs for `image_overlays`; the `launch-kit` skill |
| `scripts/page-tour.py` | a smooth, readable camera tour over one document page inside a still of the real viewer, with highlighted, labelled blocks |
| `scripts/phone-sheet.py` | the 16:9 middle of a phone demo: the phone on the left, the filled page flying out of its screen into a large toured sheet |
| `scripts/pdf-fields.py` | a filled fillable PDF as a picture with every filled field tinted blue, rects from the PDF's own widgets |
| `scripts/image-bench.py` | rank image models with checkable prompts: pictures through OpenRouter under a cap, OCR, blind packets for two Claude judges and a third on disputes, scores and labelled grids; spec and judges' rules in `config/bench/`, docs/reference.md "Ranking image models" |
| `scripts/llm-race.py` | race language models on the same tasks (OpenRouter, or a local llama.cpp server it starts under the GPU lock): every streamed piece with its arrival time, the bill, the check; `race.json` is what a benchmark film replays |
| `scripts/video-race.py` | race video models on the same prompts (OpenRouter video API): each job's timeline, bill, file, refusals, OCR and Whisper checks |
| `scripts/clip-overlay.py` | lay real video clips into a rendered sketch film, at the windows and times its `SK.REPORT()` names |
| `sketch/bench.js` | the benchmark-film module: replayed race lanes on a zooming time axis, time-lapse clock, start lights, strobe cuts, ink stamps, boiling highlights, a score from the film's sections (docs/reference.md "Benchmark films") |
| `scripts/_overlay.py` | drawing + filter helpers shared by every burned-in graphic |
| `sketch/` | the sketch-film engine (`engine.js`), cast (`props.js`), collage pieces (`collage.js`) and player page (`player.html`); `scripts/_sketch.py` and `_sketchaudio.py` are the Python half, `check-sketch.py` their test |
| `config/sketch/example/` | a 12 s sketch film to copy into a new project: manifest, `film.js`, score, cues |
| `config/sketch/heads-example/` | a 9.5 s talking-heads film: two public-domain photos on a 1903 front page, one voice each; `scripts/head-rig.py` makes the rigs, `sketch/heads.js` draws them |
| `studio/template_from_film.py` | a kitcut.ai film into a live template, one command a stage (find, pull, prove, alt, check, spec, make, site, test -- a graded film from one sentence); the `film-to-template` skill walks it |
| `scripts/actor-pack.py` | an image model's character cut into an actor pack (faces, mouths, blinks, poses on one atlas) that `sketch/actors.js` animates; `_actor.py` measures, cuts and packs, `config/actors/defaults.json` holds every prompt, `check-actors.py` is its test |
| `scripts/resolve-export.py` | the cut as an OTIO/EDL/FCP7 XML timeline plus an SRT, for DaVinci Resolve (free edition); `check-resolve.py` is its test, `docs/davinci-resolve.md` the research behind it |
| `scripts/route-map.py` | a real map for a film and the route on it as data: paper-relief terrain (OSM streets, real elevation, no labels, no orange) at two zooms that line up, and a GPX/OSM/routed ride as `[u, v, ft, mi, s]` rows a kitcut.ai film can copy; style `config/maps/`, example `config/maps/example-route-map.json` |
| `scripts/place-map.py` | the real street map of one address for a film (OpenStreetMap streets, buildings, parks, water, coast; no lettering, no pin) and where the address is on it: the pin, its own street, real street names with a spot each; says how exactly the address was found and refuses a street no map has; style `config/maps/street.json`, example `config/maps/example-place-map.json`; `_map.py` is what it shares with `route-map.py`, `check-map.py` their test |
| `scripts/_project.py` | project metadata writer; finishing scripts call `record()`; `projects_dir()` is the only ROOT+"projects" join |
| `scripts/screencast-pipeline.py` | the silent-screencast job as one cached, checkpointed command; the stage scripts it drives are listed under pipeline 7 |
| `docs/retro-books-giveaway.md` | where six hours went on the first silent-screencast edit, and the rule that now prevents each loss |
| `docs/studio-speed.md` | where a studio film's time goes (an 8-minute film: 2 h 21 min), what each speed-up measured, and which are on, opt-in or undecided. Read it before buying hardware or re-arguing a switch |
| `projects/<id>/` | one video: `project.json`, `journal.md`, its manifests + sidecars (committed), and its `sources/ audio/ transcripts/ outputs/ temp/` (gitignored) |
| `config/presets/` | caption styling |
| `config/vocab/` | ASR hotword lists per language: the acronyms and code-switched English Whisper has never seen. Names, clients and your own brands go in a gitignored `*.local.txt` beside them, never in a committed list — this repo is public |
| `config/labels/` | the lower-third name label |
| `config/overlays/` | image-overlay animation, layout and background treatment |
| `config/cards/` | card design: `templates/` the shape, `brands/` the look |
| `config/resolve/` | interchange export defaults: which formats, the SRT grouping, the marker colours |
| `config/handles/` | the animated handle badge |
| `sources/` `audio/` `transcripts/` `outputs/` `temp/` | legacy shared content dirs, gitignored; new work lives under `projects/` |
| `docs/product-strategy.md` | how this repo becomes a product: the audience, the licensed-plugin model, install/update/routing mechanics, the learning flywheel. Read it before designing anything customer-facing |
| `scripts/short-stillness.py` | how much of a finished Short's picture stands still (frozen, and merely drifting), read off the file; `--check` fails one over the guidebook's rule 33 |
| `docs/shorts-guidebook.md` | the rules every YouTube Short made here is held to (33, each checkable, each with what it rests on: YouTube's own statements, 25 high-view Shorts measured on 2026-10-09, and the owner's calls), how a Short is made, and what the studio does for one. Read it before writing a Short's prompt |
| `docs/channel-offer.md` | the offer from 2026-10-27: KitCut sells a YouTube channel (10/20/30 videos a month, a chosen length, Shorts, posting, a producer that plans from the channel's own numbers, Express), why the film offers failed in the ads, the twelve-niche earnings table and its honest markers, what we never claim, cost per customer on the subscription and at list price, a projection, what exists and what must be built. Read it before pricing, onboarding or the ad page |
| `docs/market-shorts-2026.md` | what the AI shorts/clipping market actually looks like, researched 2026-09-01 with sources: who died, who is healthy, the GTM playbooks and what each produces, who pays, and where local-first does and does not matter. Findings only, no recommendation — read it before re-arguing the shorts question from priors |
| `docs/davinci-resolve.md` | whether we can interoperate with DaVinci Resolve, researched 2026-09-08: its project files (`.drp`, the disk database) are closed and not ours to write; OTIO/EDL/FCP7 XML + SRT are the door, and work in the free edition; external scripting and the new 21.1 MCP server are Studio-only. Includes a measured export of a real keep-list and what each format drops |
| `docs/market-templates-2026.md` | which niches kitcut.ai templates should cover, researched 2026-10-02: Keyword Planner volumes and bids per niche, HeyGen's market and where we overlap (and where it is building our architecture), what 13 template tools cover, who already pays for ready-made video, and a 154-template catalogue in three portfolios (habit, revenue, reach). Read it before choosing the next template |
| `docs/market-vertical-drama-2026.md` | vertical short drama (micro-drama), researched 2026-10-14: market size and apps, who watches and pays, format and writing standards, tropes that sell and tire, AI and animated dramas, and 24 checkable rules plus a beat sheet for a 60-second standalone. Read it before writing a drama's prompt; the video-sketch skill's "A vertical short drama" is how one is made on kitcut.ai |
| `docs/market-custom-cartoons-2026.md` | custom cartoons as a done-for-you service (a family's, a pet's or a company's own film or series), researched 2026-10-23: Keyword Planner demand (the product itself is unsearched; the occasions around it are not), what families pay at the cheap end and the $3k–50k bespoke-keepsake end, agency prices for companies, who sells personal films on Meta, 29 use cases with their nearest money signal, and a proposed six-use-case Meta test with kill rules. Read it before pricing or advertising made-for-you films |
| `market/etsy/` | Etsy keyword research from the seller's own Marketplace Insights data: searches, competing listings, conversion, the price buyers pay, top listings and 12-month seasonality per term, as CSV (`etsy_insights.py`; the `etsy-keywords` skill is the procedure). Not video tooling: stdlib + curl, no `.venv`. The session cookie and the data it returns stay in gitignored `local/` and `data/` |

## House rules

These come from how the repo is actually used — follow them without being asked.

- **Leave tooling behind, not just output.** A task ends as a config-driven
  script plus an example config, a `docs/reference.md` section, and an updated skill, then
  committed. Never hardcode styling or boundaries into a script.
- **A channel's own style is part of the deliverable.** Before cutting for a
  channel we have not cut for before, measure their look off their own frames
  and commit `config/presets/<channel>.json` with a `_measured` block naming the
  frames and the numbers. Never reach for `red-card` on someone else's footage.
  When the job is a pitch, record what they already publish — length, views,
  caption treatment, what they do *not* do — **before** cutting, or "better than
  theirs" is a claim nobody can check afterwards. Procedure: `## Step 0` in the
  `video-shorts` skill.
- **A caption position is only safe relative to a framing.** After any crop
  change, run `python scripts/check-caption-space.py --manifest <m>` — it reads
  the render and fails when the card sits on the speaker's face. Sweep
  `grouping.max_words` against `layout.max_line_width_px` with the wrap/orphan
  counters the caption builder prints; both shipped presets had the worst cell
  of their own sweep. Neither defect is visible to any structural check, and
  spot-checking frames by eye misses both — that is what these two exist for.
- **Verify before spending an encode.** `cut-clips.py` proves caption sync on
  sampled frames and asserts the output duration before it renders. Keep that
  property; it is what caught a clip rendering 463s instead of 55s.
- **Measure a proposal before adopting it.** Score the alternative on the same
  footage and report where it loses. Per-shot framing looked obviously better
  and measured worse; the dub's first prompt looked fine and left 14 of 26 lines
  drawling at the slow-down floor. Both were caught by measuring, not reasoning.
- **Ship a mode that prices the decision.** Every script here has `--list`,
  `--plan`, `--dry-run` or `--plan-only`, and it exists so a threshold can be
  swept instead of guessed. Picking `min_silence` by eye would have left 22
  seconds of dead air in a film; pricing four settings took no encode at all.
  A new tool is not finished until you can ask it what a choice costs.
- **Record traps with the reason,** not just the fix — see `## Gotchas` in the
  `docs/reference.md`, which is where the ffmpeg and libass landmines are written down.
- **Read the project file before editing a video; record after.** A change
  request starts at `projects/<id>/project.json` and `journal.md`, not at the
  filesystem. Wired scripts record renders and uploads; everything else — a
  superseded render, a hand-run command, a decision — you record yourself, and
  you end an editing session with a prose note in the journal for the next one.
- **The scripts are an SDK, not a fixed appliance.** The human never reads
  them; you are their only caller and their maintainer. When a task does not
  fit an existing script, extend the script or write a new one — and the change
  is not done until `_project.record()` still tells the truth, `docs/reference.md` says
  what the code does, the affected skill teaches it, `ruff check` and
  `ruff format` are clean on it, and
  `python scripts/check-script.py --changed` passes (the check-script skill
  is the full review).
- **Report a merge in one line.** Once a PR is merged, say "Pushed and merged
  into `<branch>`" and nothing more: no PR link and no commit id, because the
  owner does not review a merged PR. A PR left open is reported with its link.
- **Ask less.** When the owner has approved the work, carry it through instead
  of asking about each step.

## Agent skills

### Issue tracker

Issues live as GitHub issues on `kitcut-hq/kitcut`, driven through the `gh` CLI.
See `docs/agents/issue-tracker.md`.

### Triage labels

Lowercase, spaces not hyphens: `needs triage`, `needs info`, `ready for agent`,
`ready for human`, `wontfix`, plus the category and routing ones.
See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` plus `docs/adr/` at the repo root, both created
lazily when there is something real to record. See `docs/agents/domain.md`.
