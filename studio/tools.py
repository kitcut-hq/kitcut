"""The studio's tools: what Claude calls instead of a shell.

Each one runs a kitcut script on the film's own manifest, and nothing else:

    check()                  node --check on film.js, the engine copy and the cast
    voice(retake_line?)      sketch-vo.py: records the narration and times every word
    paint(retake?)           sketch-paint.py (a film that paints): its pictures, tiled on a sheet
    stills(times, sheet?)    sketch-render.py --stills: review frames, tiled into a sheet (and,
                             for a film that asks, the preview the site plays: PREVIEW)
    sound(levels?)           sketch-audio.py (after --automation when a cue needs it)
    name_film(title)         the title, for a film whose visitor typed nothing (voice or pictures)

and the studio's own steps, render() and cast_sheet(), which Claude cannot call.

They run inside the server, not in Claude Code, so every one goes through the scheduler (sched.py)
before it touches the machine, with the film's scrubbed environment (procs.step_env), a timeout
and its whole process tree killed if the film is cancelled. Before anything runs, the film's files
are pinned and checked (validate.gate). Two steps of one film never run at once, even when Claude
asks for them together. What a tool returns is short: the problem to fix, or what to look at next.
"""

import os
import json
import math
import time
import shutil
import asyncio
import contextlib
from datetime import datetime

from claude_agent_sdk import create_sdk_mcp_server, tool

import motion
import procs
import shots
import validate
from film import (
    FRAMES,
    HOME,
    KIT,
    REPO,
    TAIL_S,
    TALL_COVERED,
    TALL_EDGE,
    TALL_GAP,
    _write_json,
    caption_note,
    limits,
    may_run_to,
    paint_kinds,
    paint_words,
)
from guard import pin_paint, pin_vo
from sched import waiting_text

SCRIPTS = os.path.join(KIT, "scripts")
# the machine-wide GPU lock lives in the working tree, so a release's scripts queue behind the
# same card as a developer's (scripts/_gpulock.py)
LOCKS = os.path.join(REPO, "temp", "locks")
# seconds a step may run; the voice, the mix and the render get longer for a longer film
# route: tiles, OSM's answer (a busy Overpass is retried for minutes) and a ~30 MP map drawn on a
# core -- 90 s on the laptop with a warm cache
TIMEOUT = {
    "check": 30,
    "stills": 120,
    "paint": 300,
    "automation": 180,
    "web": 150,
    "route": 900,
    "map": 600,
}
MAX_STILLS = 12
# a close look at a moment (the strip tool): what happens inside one second. A cat went through
# her carrier's wall in 0.4 s and was flipped through a sliver in 0.3 s; neither was on any of the
# twelve review stills of its two-minute film (docs/known-issues.md, KI-059)
STRIP_MAX, STRIP_N, STRIP_STEP = 6, 8, 0.1
# the film played once more without painting, in the motion check's own browser run
# (sketch/probe.js): every PROBE_STEP seconds, and what it may add to that step's time
PROBE_STEP, PROBE_S = 0.1, 60
# which of its moments the author is told (a thing that pops up is nearly always meant), and how many
EVENTS_TOLD, EVENTS_MAX = (
    (
        "double",
        "cut",
        "apart",
        "into",
        "sliver",
        "wash",
        "jump",
        "squash",
        "fast",
        "overtext",
        "covered",
        "flat3d",
        "edge",
        "straddle",
        "crowded",
        "headroom",
        "room",
        "shot",
        "text",
        "small",
    ),
    12,
)
MEANT_MAX = 4  # framing events a [meant] shot set aside: listed apart, so the author knows they were
PEOPLE_WAIT_S = 420  # the longest a picture tool waits for the people to be drawn (agent.py)
# what one film may bring in from the web (web-grab.py): pictures and page photographs together,
# and font families -- each is inlined into the film's page, which a phone downloads whole
MAX_WEB_PICTURES, MAX_WEB_FONTS = 12, 3
MAX_WEB_PICTURES_LONG = 30  # the most a long film may take (web_limit)
# portrait-cutout's time a photo, with room: 10.5 s on the laptop with every core, 54 s with two
# threads (the first template film: 7 photos took 6 minutes before Claude could start)
CUT_S_PER_PHOTO = 90
CUT_THREADS = max(2, (os.cpu_count() or 4) // 2)  # half the machine: other films' steps run too
# narration takes recorded at once (sketch-vo.py --jobs): an 8-minute film's 70 Gemini lines took
# 341 s one at a time and 52 s eight at a time, same accuracy and cost (docs/studio-speed.md)
VOICE_JOBS = 8
# where the final render's frames are encoded (sketch-render.py --encode): in the page by its
# hardware H.264 encoder, 2-4x faster than sending raw pixels to ffmpeg, and the only path whose
# colour matches the drawing (BT.709, tagged); falls back to the pipe where the browser has none.
# Blind-tested on three films 2026-09-28 (docs/studio-speed.md). A machine with no GPU encoder
# sets STUDIO_RENDER_ENCODE from its own measurements (studio/deploy/README.md)
RENDER_ENCODE = os.environ.get("STUDIO_RENDER_ENCODE") or "browser"
# browsers one final render draws with (and takes from the browser pool): 3 on the laptop, where
# more did not help; a CPU-only machine draws in software and scales with cores
RENDER_JOBS = int(os.environ.get("STUDIO_RENDER_JOBS") or 3)
# the preview (sketch-render.py --preview), for a film whose record asks for it (the site's
# X-Preview): outputs/review/preview.html, the film as it stands with its narration and the words
# under it, to watch while it is made. Written once the narration is recorded (over the bare
# ground: no picture is trusted before a sheet has drawn) and again with every review sheet, and
# announced as a "preview" event. It is something to watch, never part of the film: it fails
# quietly and costs Claude nothing it would see.
PREVIEW = "review/preview.html"


class ToolError(Exception):
    """A tool's failure, in words for Claude."""


def _tts_spent(film):
    p = film.path("audio", "vo", "spend.jsonl")
    if not os.path.exists(p):
        return 0.0
    with open(p, encoding="utf-8") as f:
        return sum(json.loads(x).get("cost_usd") or 0 for x in f if x.strip())


# Up to this many lines, every word's time comes back with each recording; past it only the line
# re-recorded brings its words. Every recording of film llwtme (67 lines) returned all of them,
# 24,000 characters a time, kept in Claude's context for the rest of the film -- 17% of it --
# while SK.w(line, word) finds a word's time by itself when the film plays.
WORDS_UP_TO = 24


def approved_line(film, i):
    """Whether line i of the film's last recording played an approved voice line."""
    try:
        with open(film.path("audio", "vo", "timeline.json"), encoding="utf-8") as f:
            lines = json.load(f).get("lines", [])
        return any(L["i"] == int(i) and L.get("approved") for L in lines)
    except (OSError, ValueError, TypeError):
        return False


def fit_length(film):
    """After a recording: make the film as long as its narration needs, up to what a film may
    run to (film.may_run_to), and never shorter than it was asked for. A narration that would end
    under the film's closing fade lengthens the film to TAIL_S past its last word; one recorded
    shorter again brings the film back. -> None when nothing changed, else {"was", "now",
    "asked", "ends", "top"}. A template's remake keeps its template's length: its picture is
    timed to it."""
    p = film.path("audio", "vo", "timeline.json")
    try:
        with open(p, encoding="utf-8") as f:
            tl = json.load(f)
    except (OSError, ValueError):
        return None
    lines = tl.get("lines") or []
    rec = film.record()
    if not lines or rec.get("template") or rec.get("localized"):
        return None  # a translation keeps its original's length: its picture is timed to it
    asked, now = film.asked, film.length
    ends = max(float(L.get("end") or 0) for L in lines)
    top = may_run_to(asked, rec.get("frame"))
    # under the fade: the mix's own (0.6 s) and the picture's take the last word with them
    need = asked if ends <= asked - FADE_S else math.ceil(ends + TAIL_S)
    to = max(asked, need) if top is None else min(max(asked, need), top)
    if to == now and float(tl.get("duration") or now) == float(now):
        return None
    film.run_to(to)
    tl["duration"] = float(to)
    tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(tl, f, ensure_ascii=False)
    os.replace(tmp, p)
    if to == now:
        return None
    return {"was": now, "now": to, "asked": asked, "ends": ends, "top": top}


FADE_S = 0.8  # a last word that ends this near the end is under the closing fade


def grown_note(got):
    """What Claude is told when a recording changed the film's length."""
    if not got:
        return ""
    if got["now"] > got["was"]:
        return (
            "\n\nThe narration ends at %.2f s, so the film is now %d s long (it was asked for at"
            " %d s; a film runs longer rather than lose its last words%s). The"
            " picture, the music and the cues run to %d s: SK.film plays to the film's real"
            " length whatever `duration` film.js names, so look at the last seconds (`stills`)"
            " and let the ending end there."
            % (
                got["ends"],
                got["now"],
                got["asked"],
                "" if got["top"] is None else ", up to %d s" % got["top"],
                got["now"],
            )
        )
    return (
        "\n\nThe narration now ends at %.2f s, so the film is %d s long again (it had grown to"
        " %d s)." % (got["ends"], got["now"], got["was"])
    )


# Recordings past a film's limit, allowed only while its narration runs past the film's end. The
# mix cannot place a line that starts after the end, so such a film fails at its finish; with no
# recording left Claude could only watch it fail (ewwd6b, 2026-09-30: all 6 recordings spent, 4 on
# retakes of lines with long tails, and the narration still ended at 199.8 s of 180).
FIT_RUNS = 2


def narration_over(film):
    """The last recording's overrun, or None when it fits the film (or there is none yet):
    {"ends": where the narration ends, "length": the film's length, "late": the lines that start
    after the end, which the mix cannot place}."""
    try:
        with open(film.path("audio", "vo", "timeline.json"), encoding="utf-8") as f:
            tl = json.load(f)
    except (OSError, ValueError):
        return None
    lines = tl.get("lines") or []
    length = tl.get("duration") or film.length
    ends = max((L.get("end", 0) for L in lines), default=0)
    if not length or ends <= length:
        return None
    return {"ends": ends, "length": length, "late": [L for L in lines if L["start"] >= length]}


def recording_refused(film, done):
    """Why the film may not record again after `done` recordings, or None: the film's limit, plus
    FIT_RUNS while the narration does not fit the film."""
    runs = limits(film.length)["voice_runs"]  # recordings per film, retakes included
    over = narration_over(film)
    if done < runs or (over and done < runs + FIT_RUNS):
        return None
    if over:
        return (
            "That is %d recordings, the limit for one film, and the narration still ends at"
            " %.2f s, after the %g s this film may run to." % (done, over["ends"], over["length"])
        )
    return "That is %d recordings, the limit for one film: keep the narration you have." % done


def fit_advice(film, done):
    """How to make a narration that runs past the end fit, and how many recordings are left for
    it (the film's limit plus FIT_RUNS)."""
    left = max(0, limits(film.length)["voice_runs"] + FIT_RUNS - done)
    return (
        "The film has already been lengthened as far as a film asked for at %d s may run. Cut"
        " words or whole lines in vo.json and record the narration again (%d recording%s left,"
        " retakes included); retaking a line makes it shorter only when it has fewer words."
        % (film.asked, left, "" if left == 1 else "s")
    )


# what a person's own voice blocked on means, for Claude and for the page (sketch-vo.py BLOCKED_BY)
BLOCKED_WORDS = {
    "el_key_invalid": "ElevenLabs no longer accepts the account's key",
    "el_key_permissions": "the account's key is missing a permission",
    "el_quota": "the ElevenLabs account is out of characters",
    "el_voice_missing": "the voice is no longer in the ElevenLabs account",
    "el_plan": "the ElevenLabs plan does not allow it",
    "el_account_blocked": "ElevenLabs has paused the account",
    "voice_disconnected": "the ElevenLabs account was disconnected",
    "voice_unreachable": "ElevenLabs is not answering",
}
PARKED = (
    "The narration cannot be recorded now: %s. That is the person's own ElevenLabs account, "
    "and only they can put it right. The studio pauses the film here, with everything you have "
    "made kept, and picks it up when they have: end your turn now, and write nothing else."
)


def voice_blocked(text):
    """The VOICE-BLOCKED line sketch-vo.py printed before it stopped, as {reason, status, detail,
    since}; None when the step failed for another reason."""
    for line in reversed(text.splitlines()):
        if line.startswith("VOICE-BLOCKED "):
            try:
                d = json.loads(line[len("VOICE-BLOCKED ") :])
            except ValueError:
                return None
            reason = str(d.get("reason") or "voice_unreachable")[:40]
            return {
                "reason": reason,
                "status": d.get("status"),
                "detail": str(d.get("detail") or "")[:60],
                "since": datetime.now().isoformat(timespec="seconds"),
            }
    return None


def strip_times(t, lo, hi):
    """The STRIP_N times of a close look at t: STRIP_STEP apart, t among the first of them (a
    glitch is usually just after the cue that starts it), kept inside lo..hi."""
    a = max(lo, min(t - 3 * STRIP_STEP, hi - (STRIP_N - 1) * STRIP_STEP))
    return [round(a + i * STRIP_STEP, 2) for i in range(STRIP_N) if a + i * STRIP_STEP <= hi + 1e-6]


def strips_of(frames_dir, out_dir, moments, groups, said, name="strip"):
    """Tile each moment's frames (rendered into frames_dir as <t>.png) into out_dir/<name>-<n>.jpg.
    -> [paths], one per moment."""
    by_t = {round(t, 2): p for t, p in motion._frames(frames_dir)}
    for old in os.listdir(out_dir) if os.path.isdir(out_dir) else []:
        if old.startswith(name + "-") and old.endswith(".jpg"):
            os.remove(os.path.join(out_dir, old))
    out = []
    for n, (t, g) in enumerate(zip(moments, groups), 1):
        cells = [(x, by_t[x]) for x in g if x in by_t]
        if cells:
            out.append(
                motion.strip(cells, os.path.join(out_dir, "%s-%d.jpg" % (name, n)), said=said, at=t)
            )
    return out


def timeline_text(film, retake=None):
    """The narration's timing as Claude needs it for cues: each line's span, and its words (all of
    them for a short narration; for a long one only the line just re-recorded)."""
    try:
        with open(film.path("audio", "vo", "timeline.json"), encoding="utf-8") as f:
            tl = json.load(f)
    except (OSError, ValueError):
        return "(no timeline)"
    lines = tl.get("lines", [])
    every = len(lines) <= WORDS_UP_TO
    out = []
    # sketch-vo.py only prints this to its own log: a narration past the film's end loses its last
    # words (and before _sketch.captions was fixed, the whole film: u3edgl, 2026-09-29)
    end, over = tl.get("duration"), max((L["end"] for L in lines), default=0)
    if end and over > end:
        out.append(
            "NOTE: the narration ends at %.2f s, after the %g s this film may run to: every word"
            " after %g s is cut and never heard. Shorten or drop lines, or close the gaps, and"
            " record again." % (over, end, end)
        )
    for L in lines:
        if every or L["i"] == retake:
            words = " | ".join("%s %.2f" % (w["text"], w["s"]) for w in L.get("words", []))
            out.append(
                "line %d  %.2f-%.2f s  acc %.2f  %r\n  words: %s"
                % (L["i"], L["start"], L["end"], L.get("acc", 0), L["text"], words)
            )
        else:
            out.append(
                "line %d  %.2f-%.2f s  acc %.2f  %r"
                % (L["i"], L["start"], L["end"], L.get("acc", 0), L["text"][:60])
            )
        if L.get("stray"):
            out.append(
                "  NOTE: the voice said words that are not in the script here (%r), and recording"
                " it again did not help. They are IN the film as it stands: reword the line, or"
                " take what they echo out of `style`, and record it again." % L["stray"]
            )
        if L.get("backup_voice"):
            out.append(
                "  (Gemini would not read this line; the backup voice %s read it, so it sounds a"
                " little different. Keep it, or reword it and record it again.)" % L["backup_voice"]
            )
        if L.get("approved"):
            out.append("  (the project's approved recording of these words: never recorded again)")
    return "\n".join(out) or "(no lines)"


class Tools:
    def __init__(self, film, sched, emit, clock=None):
        self.film, self.sched, self.emit, self.clock = film, sched, emit, clock
        self.lock = asyncio.Lock()  # one step of this film at a time
        self.jobs = set()  # the steps running now (procs.Job), killed on cancel
        self.voice_runs, self.sheet_v, self.preview_v = 0, 0, 0
        self.captions_told = False  # caption_note: said once, with the first recording
        self._bg = None  # the narration's preview, being made beside Claude's turn
        # a pass of a film made in scenes (scenes.py): its name, the stretch of the film it looks
        # at, the files it may write, and its Claude session
        self.pass_name, self.span, self.allow, self.session = None, None, None, None
        self.only = None  # a turn that may use only these of the studio's tools (review.py's fix)
        self.priority = film.record().get("priority", 0)
        self.people_told = False  # whether Claude has been told how the people were drawn
        # a round of changes to a finished film (rounds.Round): its two tools, its verdicts
        self.round = None

    # ---------------------------------------------------------------- plumbing
    def _on_wait(self, pool, ahead):
        self.emit({"type": "wait", "pool": pool, "ahead": ahead, "text": waiting_text(pool, ahead)})

    def gate(self):
        """Pin what the studio decides, then refuse to run on files that are wrong."""
        pin_vo(self.film)
        pin_paint(self.film)
        bad = validate.gate(self.film)
        if bad:
            raise ToolError("Fix these first:\n- " + "\n- ".join(bad))

    async def _script(self, kind, script, args, pools=(), log=False, timeout=None, manifest=None):
        """One kitcut script on this film's manifest (or another inside the film's folder), once
        the pools let it. Returns the lines it printed last; raises ToolError when it fails."""
        f = self.film
        argv = [procs.python(), "-X", "utf8", os.path.join(SCRIPTS, script)]
        argv += ["--manifest", manifest or f.manifest] + list(args)
        env = procs.step_env(f, kind, locks=LOCKS, home=HOME)
        on_line = (lambda s: self.emit({"type": "log", "text": s})) if log else None
        async with contextlib.AsyncExitStack() as stack:
            for name, weight in pools:  # always browser before cpu (sched.py)
                await stack.enter_async_context(
                    self.sched[name].hold(weight, f.id, self._on_wait, self.clock, self.priority)
                )
            try:
                code, tail = await procs.run(
                    argv, f.dir, env, timeout or self.timeout(kind), on_line, self.jobs
                )
            except procs.StepTimeout as e:
                raise ToolError("%s %s" % (script, e)) from None
        if code != 0:
            raise ToolError("\n".join(tail[-25:]) or "%s failed (exit %d)" % (script, code))
        return tail

    async def people_ready(self):
        """Wait for the film's people to be drawn (agent.draw_people writes rigs/ready.json); the
        wait is the machine's, not Claude's. Returns, once, a note on anyone who could not be
        drawn or was drawn in another style."""
        people = self.film.record().get("people") or []
        ready = self.film.path("rigs", "ready.json")
        if not people:
            return ""
        if not os.path.exists(ready):
            self.emit({"type": "log", "text": "Drawing the people..."})
            t0 = asyncio.get_running_loop().time()
            while (
                not os.path.exists(ready) and asyncio.get_running_loop().time() - t0 < PEOPLE_WAIT_S
            ):
                await asyncio.sleep(1)
            if self.clock is not None:
                self.clock.paused += asyncio.get_running_loop().time() - t0
        if self.people_told or not os.path.exists(ready):
            return ""
        self.people_told = True
        with open(ready, encoding="utf-8") as f:
            got = json.load(f)
        notes = []
        for p in people:
            r = got.get(p["id"]) or {"state": "failed", "why": "not drawn"}
            if r["state"] != "ready":
                notes.append(
                    "%s could not be drawn (%s): show their photo instead with SK.image('%s', x, y, w)"
                    % (p["id"], r.get("why"), p["id"])
                )
            elif r.get("style") and r["style"] != p["style"]:
                notes.append(
                    "%s was drawn as a %s (the %s was refused)" % (p["id"], r["style"], p["style"])
                )
        return ("\n\nThe people: " + "; ".join(notes) + ".") if notes else ""

    def kill(self):
        for job in list(self.jobs):
            job.kill()

    def wants_preview(self):
        return bool(self.film.record().get("preview"))

    def _announce_preview(self, since, kind):
        """A "preview" event, when the stills (kind "film") or the narration ("narration") have
        just written one."""
        p = self.film.path("outputs", *PREVIEW.split("/"))
        if os.path.exists(p) and os.path.getmtime(p) >= since:
            self.preview_v += 1
            self.emit({"type": "preview", "path": PREVIEW, "v": self.preview_v, "kind": kind})

    async def _narration_preview(self):
        """The narration over the bare ground, before the picture has drawn: a background step, so
        Claude's turn goes on, and nothing it hears about."""
        try:
            async with self.lock:
                if self.sheet_v:  # a sheet has drawn: from now on the picture's previews stand
                    return
                since = time.time()
                await self._script(
                    "preview", "sketch-render.py", ["--preview", "narration"], timeout=90
                )
                self._announce_preview(since, "narration")
        except Exception as e:  # noqa: BLE001 -- something to watch, never the film's trouble
            self.emit({"type": "log", "text": "preview not made: %s" % str(e)[-200:]})

    def timeout(self, kind):
        return TIMEOUT.get(kind) or limits(self.film.length)[kind + "_s"]

    # ---------------------------------------------------------------- the tools
    async def check(self):
        node = shutil.which("node")
        if not node:
            raise ToolError("node is not installed on this machine; skip the syntax check")
        out = []
        d = self.film.path("cast")
        cast = (
            sorted("cast/" + n for n in os.listdir(d) if n.endswith(".js"))
            if os.path.isdir(d)
            else []
        )
        sd = self.film.path("scenes")
        scenes = (
            sorted("scenes/" + n for n in os.listdir(sd) if n.endswith(".js"))
            if os.path.isdir(sd)
            else []
        )
        async with self.lock:
            engine = ["engine/" + n for n in self.film.engine_files()]
            for rel in ["film.js"] + engine + cast + scenes:
                p = self.film.path(*rel.split("/"))
                if not os.path.exists(p):
                    if rel == "film.js":
                        raise ToolError("there is no film.js yet")
                    continue
                code, tail = await procs.run(
                    [node, "--check", p],
                    self.film.dir,
                    procs.step_env(self.film),
                    TIMEOUT["check"],
                    jobs=self.jobs,
                )
                if code != 0:
                    out.append("%s:\n%s" % (rel, "\n".join(tail[-12:])))
        if out:
            raise ToolError("\n\n".join(out))
        said = (
            "film.js, the engine and the cast parse." if cast else "film.js and the engine parse."
        )
        rec = self.film.record()
        if (
            os.path.exists(self.film.path("words.json"))
            and not rec.get("localized")
            and self.film.mode != "scenes"  # a scene pass writes its own file only
        ):
            import localize  # noqa: PLC0415

            inline = localize.words_in_code(self.film)
            if inline:  # never a failure: a word left in the code is still a working film
                said += (
                    " These words on screen are written in film.js: put each in words.json under "
                    "a name and draw SK.DATA.words.<name> instead: %s."
                    % "; ".join('"%s"' % w for w in inline)
                )
        misses = validate.cue_misses(self.film)
        if misses:  # they parse, and would happen at 0 s
            said += (
                " These SK.w cues name a word their narration line does not say, so they fall "
                "back to 0 s: %s. Hang each on a word its line says." % "; ".join(misses)
            )
        return said

    async def voice(self, retake_line=None):
        refused = recording_refused(self.film, self.voice_runs)
        if refused:
            raise ToolError(refused)
        if _tts_spent(self.film) >= limits(self.film.length)["tts_usd"]:
            raise ToolError("The narration's budget is spent: keep the recording you have.")
        # a person's own ElevenLabs voice records as many lines at once as their plan allows
        narrator = self.film.record().get("narrator") or {}
        own = narrator.get("source") == "elevenlabs"
        args = ["--jobs", str(int(narrator.get("jobs") or 2) if own else VOICE_JOBS)]
        if retake_line is not None and approved_line(self.film, retake_line):
            raise ToolError(
                "Line %d plays the project's approved recording of those words, which its person"
                " chose by ear: it is not recorded again. To say something else there, change"
                " the line's words in vo.json and record." % int(retake_line)
            )
        if retake_line is not None:
            args += ["--only", str(int(retake_line)), "--retake"]
        moved = ""
        async with self.lock:
            self.gate()
            before = await asyncio.to_thread(self._timeline_before)
            try:
                await self._script("voice", "sketch-vo.py", args, pools=[("cpu", 1)])
            except ToolError as e:
                # the person's own account would not speak (sketch-vo.py blocked): the film
                # pauses for them (agent.Parked) instead of failing, its takes kept
                stop = voice_blocked(str(e)) if own else None
                if not stop:
                    raise
                self.parked = stop
                raise ToolError(
                    PARKED % BLOCKED_WORDS.get(stop["reason"], stop["reason"])
                ) from None
            # only recordings that worked count: a TTS that gave no audio cost nothing (and the
            # narration's budget above caps what a film may spend on its voice either way)
            self.voice_runs += 1
            # the band a narrated film's captions take: told with its first recording, so a film
            # with no narration is never told of one (film.caption_note)
            captions = "" if self.captions_told else caption_note(self.film)
            self.captions_told = True
            if before:  # a template's cues, placed on the narration before: moved with its lines
                # (a round's by the lines' words: its film's own cues, on its own recording)
                by_line = [] if self.round is not None else ["--by-line"]
                tail = await self._script(
                    "sound", "vo-retime.py", ["--before", before, *by_line, "--write"]
                )
                moved = next((x for x in reversed(tail) if " cues move" in x), "")
            # the film is as long as its narration needs (within what it may run to), before
            # anything reads its length: the timeline text, the mix, the stills
            grown = await asyncio.to_thread(fit_length, self.film)
        if not self.sheet_v and self.wants_preview():
            self._bg = asyncio.ensure_future(self._narration_preview())
        text = timeline_text(self.film, retake_line)
        if text.count("  words: ") < text.count("\nline ") + 1:  # a long narration: words on demand
            text += (
                "\n\n(A line's words and their times are in audio/vo/timeline.json: Read it for "
                "the lines you place cues on -- SK.w(line, 'word') finds them by itself.)"
            )
        if moved:
            text += "\n\nsfx.json moved with the narration: %s." % moved.split(",")[0]
        text += validate.verbatim_note(self.film)
        return (
            "Recorded. The timeline (also in audio/vo/timeline.json), times on the film clock:\n"
            + text
            + grown_note(grown)
            + (
                "\n\nThe narration does not fit the film yet. "
                + fit_advice(self.film, self.voice_runs)
                if narration_over(self.film)
                else ""
            )
            + captions
        )

    def _timeline_before(self):
        """A copy of the timeline a template film's sfx.json is placed on, taken before the voice
        records over it (templates.sample_timeline); None for any other film."""
        import templates  # noqa: PLC0415

        if self.round is not None:  # a round: the film's own recording, as it was before this one
            src = self.film.path("audio", "vo", "timeline.json")
            src = src if os.path.isfile(src) else None
        else:
            src = templates.sample_timeline(self.film)
        if not src:
            return None
        dst = self.film.path("temp", "timeline.before.json")
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copyfile(src, dst)
        return dst

    async def paint(self, retake=None, timeout=None):
        if not paint_kinds(self.film.caps):
            raise ToolError("This film is drawn, not painted: there is nothing to paint.")
        args = []
        if retake:
            names = [n for n in retake if isinstance(n, str)]
            args = ["--only", ",".join(names), "--retake"]
        async with self.lock:
            self.gate()
            tail = await self._script("paint", "sketch-paint.py", args, timeout=timeout)
        noun = paint_words(self.film.caps)[1]
        return "\n".join(tail[-8:]) + "\n\nRead images/sheet.jpg to look at the %s." % noun

    async def stills(self, times, sheet=True):
        try:
            ts = [round(float(t), 3) for t in times]
        except (TypeError, ValueError):
            raise ToolError("times is a list of seconds, e.g. [0, 1.5, 3, 4.9]") from None
        n = self.film.length
        lo, hi = self.span or (0, n)  # a scene's pass: its own stretch of the film (scenes.py)
        if not ts or len(ts) > MAX_STILLS or any(t < lo or t > hi for t in ts):
            raise ToolError("give 1-%d times between %g and %g seconds" % (MAX_STILLS, lo, hi))
        args = ["--stills", ",".join("%g" % t for t in ts)] + (["--sheet"] if sheet else [])
        preview = self.wants_preview()
        args += ["--preview"] if preview else []
        told = await self.people_ready()
        since = time.time()
        async with self.lock:
            self.gate()
            await self._script("stills", "sketch-render.py", args, pools=[("browser", 1)])
        what = "outputs/review/<t>.png"
        if sheet and os.path.exists(self.film.path("outputs", "review", "sheet.png")):
            self.sheet_v += 1
            self.emit({"type": "image", "path": "review/sheet.png", "v": self.sheet_v})
            what = "outputs/review/sheet.png"
        if preview:
            self._announce_preview(since, "film")
        return (
            "Rendered %d stills. Read %s to look at them." % (len(ts), what)
            + told
            + await asyncio.to_thread(self.unspread, ts)
        )

    async def recipe_check(self, times=None):
        """A recipe film's spacing check (recipes.py, the kit's RK.audit): the stills drawn with a
        red box and a line of text on every rule a settled frame breaks, from a side manifest that
        switches the check on, into outputs/review/audit/ (the film's own stills stay as they are)."""
        import recipes  # noqa: PLC0415

        ts = times or [0.5, 1.7, 2.4, 3.5, 4.2, 5.2, 6.2, 7.2, 8.4, 9.6]
        try:
            ts = [round(float(t), 3) for t in ts]
        except (TypeError, ValueError):
            raise ToolError("times is a list of seconds, e.g. [0.5, 2.4, 9.6]") from None
        n = self.film.length
        if len(ts) > MAX_STILLS or any(t < 0 or t > n for t in ts):
            raise ToolError("give 1-%d times between 0 and %g seconds" % (MAX_STILLS, n))
        side = await asyncio.to_thread(recipes.audit_manifest, self.film)
        out = self.film.path("outputs", "review", "audit")
        args = ["--stills", ",".join("%g" % t for t in ts), "--sheet", "--into", out]
        async with self.lock:
            self.gate()
            await self._script(
                "stills", "sketch-render.py", args, pools=[("browser", 1)], manifest=side
            )
        self.sheet_v += 1
        self.emit({"type": "image", "path": "review/audit/sheet.png", "v": self.sheet_v})
        return (
            "Rendered the spacing check at %d times. Read outputs/review/audit/sheet.png: every "
            'settled frame says "spacing: all clear" or names what breaks a rule in red; mid-cut '
            "frames are not checked." % len(ts)
        )

    def unspread(self, ts):
        """For a tall film: the stills with an empty band taller than film.TALL_GAP between the top
        safe line and the bottom edge (motion.ink_gap, down to film.TALL_EDGE above it) -- above a
        scene, below it or between its parts. A tall film uses its whole height by default (film.frame_note); a template keeps
        its own layout, and a round its film's."""
        rec = self.film.record()
        w, h = FRAMES.get(rec.get("frame") or "16:9", FRAMES["16:9"])
        if h <= w or rec.get("template") or rec.get("recipe") or self.round is not None:
            return ""
        top = -(h // 2 - 110)  # the top safe line (film.frame_note), in world units
        line = h // 2 - int(h * TALL_COVERED["bottom"])  # the phone's title line
        edge = h // 2 - TALL_EDGE  # the bottom edge, as far as the scene's shapes reach
        off = []
        for t in ts:
            p = self.film.path("outputs", "review", "%06.2f.png" % t)
            if os.path.isfile(p):
                lo, hi = (top + h / 2) / h, (edge + h / 2) / h
                a, b = (round(v * h - h / 2) for v in motion.ink_gap(p, lo, hi))
                if b - a > TALL_GAP:
                    off.append("%g s (empty from y %d to %d)" % (t, a, b))
        if not off:
            return ""
        return (
            "\n\nThese stills leave an empty band taller than %d between the top safe line, y %d, "
            "and the bottom edge, y %d: %s. Unless the person's idea asks for another layout, lay "
            "that scene's parts along the height -- one above another, a picture or shape as wide "
            "as the frame allows, balanced on the middle, y 0 -- so its own parts fill the band: "
            "its words above the phone's title line, y %d, and its shapes, cards, pictures and "
            "colour on below it to the bottom edge. A thin strip or rule does not fill it, and the "
            "type never grows to. A frame caught in a passing transition may stay as it is."
            % (TALL_GAP, top, edge, "; ".join(off), line)
        )

    # ---------------------------------------------------------------- from the web
    def _manifest(self):
        with open(self.film.manifest, encoding="utf-8") as f:
            return json.load(f)

    def web_limit(self):
        """Pictures from the web one film may bring in: a template's own number (a conference's
        line-up of speakers), else MAX_WEB_PICTURES."""
        t = self.film.record().get("template")
        if self.film.record().get("recipe"):  # a recipe's own number of pictures (recipes.py)
            import recipes  # noqa: PLC0415

            got = recipes.load(self.film.record()["recipe"].get("id")) or {}
            return max(MAX_WEB_PICTURES, int((got.get("limits") or {}).get("images") or 0))
        if not t:
            # a long film that shows its sources (a research film) photographs one every 30 s or so
            return max(MAX_WEB_PICTURES, min(MAX_WEB_PICTURES_LONG, self.film.length // 30))
        import templates  # noqa: PLC0415

        got = templates.load(t["id"], t["version"], ("live", "draft", "retired")) or {}
        return max(MAX_WEB_PICTURES, int((got.get("limits") or {}).get("images") or 0))

    async def picture(self, url, name, width=None):
        """A picture from the web (a logo, a product photo) into web/, as SK.image('web_<name>')."""
        have = [k for k in self._manifest().get("images") or {} if k.startswith("web_")]
        if len(have) >= self.web_limit() and "web_%s" % name not in have:
            raise ToolError(
                "That is %d pictures from the web, the limit for one film: reuse or replace one "
                "(the same name again replaces it)." % self.web_limit()
            )
        args = ["--picture", str(url or ""), "--name", str(name or "")]
        if width:
            args += ["--width", str(int(width))]
        async with self.lock:
            tail = await self._script("web", "web-grab.py", args, pools=[("browser", 1)])
        return tail[-1] if tail else "saved"

    async def page(self, url, name, width=None, height=None, keep=None):
        """A photograph of a web page into web/, as SK.image('web_<name>'); keep crops it to
        those parts (CSS selectors, or text=<words on the page>)."""
        have = [k for k in self._manifest().get("images") or {} if k.startswith("web_")]
        if len(have) >= self.web_limit() and "web_%s" % name not in have:
            raise ToolError(
                "That is %d pictures from the web, the limit for one film: reuse or replace one "
                "(the same name again replaces it)." % self.web_limit()
            )
        args = ["--page", str(url or ""), "--name", str(name or "")]
        if width or height:
            args += ["--size", "%dx%d" % (int(width or 1920), int(height or 1080))]
        for k in (keep if isinstance(keep, list) else [keep] if keep else [])[:8]:
            args += ["--keep", str(k)[:200]]
        async with self.lock:
            tail = await self._script("web", "web-grab.py", args, pools=[("browser", 1)])
        # the photograph's line and what the page is made of, below it
        first = max((i for i, ln in enumerate(tail) if ln.startswith("web/")), default=0)
        return "\n".join(tail[first:]) or "saved"

    async def font(self, family, weights=None):
        """A Google Fonts family into web/fonts/ and the manifest's fonts."""
        mine = {f.get("family") for f in self._manifest().get("fonts") or [] if "web/" in f["file"]}
        if len(mine) >= MAX_WEB_FONTS and family not in mine:
            raise ToolError(
                "That is %d font families from the web, the limit for one film." % MAX_WEB_FONTS
            )
        args = ["--font", str(family or "")]
        if weights:
            try:
                args += ["--weights", ",".join(str(int(w)) for w in weights)]
            except (TypeError, ValueError):
                raise ToolError("weights is a list of numbers, e.g. [400, 700]") from None
        async with self.lock:
            tail = await self._script("web", "web-grab.py", args)
        return tail[-1] if tail else "saved"

    async def cut_people(self):
        """Cut every person of a template film still waiting out of their photo (templates.cut_list:
        the cache first), on half the machine's cores, then keep each in the cache."""
        import templates  # noqa: PLC0415

        f = self.film
        todo, spec = await asyncio.to_thread(templates.cut_list, f)
        if not todo:
            return 0
        self.emit(
            {"type": "stage", "name": "people", "text": "Cutting the people out of their photos"}
        )
        src, out = f.path("temp", "cut", "in"), f.path("temp", "cut", "out")
        shutil.rmtree(f.path("temp", "cut"), ignore_errors=True)
        os.makedirs(src)
        for key, photo, _, _ in todo:
            shutil.copyfile(photo, os.path.join(src, key + os.path.splitext(photo)[1]))
        argv = [procs.python(), "-X", "utf8", os.path.join(SCRIPTS, "portrait-cutout.py")]
        argv += ["--src", src, "--out", out, "--threads", str(CUT_THREADS)]
        argv += templates.cut_args(spec)
        async with self.sched["cpu"].hold(1, f.id, self._on_wait, self.clock, self.priority):
            code, tail = await procs.run(
                argv,
                f.dir,
                procs.step_env(f, "cutouts"),
                60 + CUT_S_PER_PHOTO * len(todo),
                jobs=self.jobs,
            )
        if code != 0:
            raise ToolError("the people could not be cut out: %s" % " ".join(tail[-3:]))
        cache = os.path.join(HOME, "cache", "cutouts")
        os.makedirs(cache, exist_ok=True)
        for key, _, dst, hit in todo:
            got = os.path.join(out, key + ".webp")
            if not os.path.exists(got):
                raise ToolError("no cut-out of %s: is there a face in its photo?" % key)
            shutil.copyfile(got, dst)
            shutil.copyfile(got, hit)
        return len(todo)

    async def template_pictures(self, logo=None, people=(), qr=None, logos=()):
        """A template film's pictures -- the person's (upload1...) or ones Claude brought in with
        the picture tool (web_...) -- become the film's own: the logo on dark and light grounds
        (templates.logo_variants), and each of several logos (co-hosts, sponsors) as logo-1,
        logo-2...; each person cut out of their photo as sp-1, sp-2... in the order given, and a
        QR code of a link (templates.qr_picture). Answers with the keys for content.json."""
        import templates  # noqa: PLC0415

        f = self.film
        if not f.record().get("template"):
            raise ToolError("Only a film made from a template has template pictures.")
        m = self._manifest()
        images = m.setdefault("images", {})

        def web(name):  # a picture the person attached or Claude brought in, not the template's
            for key in (str(name), "web_%s" % name):
                rel = images.get(key)
                if (
                    rel
                    and not rel.startswith(("template/", "images/"))
                    and os.path.exists(f.path(*rel.split("/")))
                ):
                    return f.path(*rel.split("/"))
            raise ToolError(
                "No picture %r: name one the person attached (upload1...) or one brought in with "
                "the picture tool (web_...)." % name
            )

        said = []
        if qr:
            try:
                await asyncio.to_thread(templates.qr_picture, qr, f.path("images", "qr.png"))
            except templates.TemplateError as e:
                raise ToolError(str(e)) from None
            images["qr"] = "images/qr.png"
            said.append('the QR code of %s: "qr"' % qr)
        if logo:
            p1, p2 = await asyncio.to_thread(templates.logo_variants, web(logo), f.path("images"))
            images["logo"] = os.path.relpath(p1, f.dir).replace("\\", "/")
            images["logo-light"] = os.path.relpath(p2, f.dir).replace("\\", "/")
            said.append('the logo: {"image": "logo", "light": "logo-light"}')
        for i, name in enumerate(logos or (), 1):  # several: a folder each, the same two files
            out = f.path("images", "logos", str(i))
            p1, p2 = await asyncio.to_thread(templates.logo_variants, web(name), out)
            images["logo-%d" % i] = os.path.relpath(p1, f.dir).replace("\\", "/")
            images["logo-%d-light" % i] = os.path.relpath(p2, f.dir).replace("\\", "/")
            said.append('%s: {"image": "logo-%d", "light": "logo-%d-light"}' % (name, i, i))
        rows = list(f.record().get("people_cutouts") or [])
        start = len(rows)
        os.makedirs(f.path("inputs", "people"), exist_ok=True)
        for i, name in enumerate(people or (), start + 1):
            src = web(name)
            key = "sp-%d" % i
            rel = "inputs/people/%s%s" % (key, os.path.splitext(src)[1])
            shutil.copyfile(src, f.path(*rel.split("/")))
            images[key] = "images/people/%s.webp" % key
            rows.append({"key": key, "photo": rel})
        _write_json(f.manifest, m)
        f.update(people_cutouts=rows)
        if people:
            async with self.lock:
                await self.cut_people()
            said.append(
                "the people, in the order given: %s"
                % ", ".join("%s = %s" % (n, "sp-%d" % i) for i, n in enumerate(people, start + 1))
            )
        return "Ready. In content.json use " + "; ".join(said) + "."

    async def map(self, at=None, radius_m=None, tone=None, tint=None, colors=None):
        """The real street map of the place a film shows (scripts/place-map.py --film): the picture
        as images/place_map.jpg (SK.image key place_map) and place.json, SK.DATA.place -- where the
        address is on it, its own street, the real street names with a spot each. A place that is
        not on the map leaves the film with none (place.json says why), never with a made-up one
        or a template's sample."""
        f = self.film
        if not at:
            raise ToolError(
                "Give at: the address as written (street, town, state or country), a place's "
                "name with its town, or [lat, lon]."
            )
        spec = {"at": at, "image": "place_map"}
        for k, v in (("radius_m", radius_m), ("tone", tone), ("tint", tint), ("colors", colors)):
            if v:
                spec[k] = v
        os.makedirs(f.path("temp"), exist_ok=True)
        _write_json(f.path("temp", "place-spec.json"), spec)
        args = ["--film", f.path("temp", "place-spec.json")]
        args += ["--out-image", f.path("images", "place_map.jpg")]
        args += ["--out-data", f.path("place.json")]
        args += ["--cache", os.path.join(HOME, "cache")]
        m = self._manifest()
        try:
            async with self.lock:
                tail = await self._script("map", "place-map.py", args, pools=[("cpu", 1)])
        except ToolError as e:
            why = str(e).strip().splitlines()[-1] if str(e).strip() else ""
            if not why.startswith("no map:"):
                raise
            # no truthful map can be made: the film keeps none -- not the template's sample either
            why = why[len("no map:") :].strip()
            _write_json(f.path("place.json"), {"none": why})
            (m.get("images") or {}).pop("place_map", None)
            m.setdefault("data", {})["place"] = "place.json"
            _write_json(f.manifest, m)
            return (
                "No map: %s The film has no map now (SK.DATA.place.none says why; SK.map draws "
                "nothing and returns null): show the address in type instead." % why
            )
        got = json.loads(tail[-1])
        m.setdefault("images", {})["place_map"] = "images/place_map.jpg"
        m.setdefault("data", {})["place"] = "place.json"
        _write_json(f.manifest, m)
        return (
            "The map is made: %s (SK.image key place_map; its data is SK.DATA.place). Found: %s. "
            "How exactly: %s. The pin is at u %.4f, v %.4f%s. Street names it can letter: %s.%s "
            "Draw it with SK.map(x, y, {s, own, names}) and SK.mapPin (the kit): the picture has "
            "no lettering and no pin of its own, and '\u00a9 OpenStreetMap' must show on it "
            "(SK.map letters it). Look at a still of it before you finish."
            % (
                got["map"],
                got["found"],
                got["how"],
                got["pin"][0],
                got["pin"][1],
                ", on %s" % got["street"] if got["street"] else "",
                ", ".join(got["streets"]) or "none",
                " Parks and water with names: %s." % ", ".join(got["areas"])
                if got["areas"]
                else "",
            )
        )

    async def route(
        self,
        gpx=None,
        points=None,
        mode=None,
        start_at=None,
        finish_at=None,
        places=None,
        units=None,
    ):
        """A film's real route on its real map (scripts/route-map.py --film): the map picture as
        images/route_map.jpg (SK.image key route_map) and the route as route.json, SK.DATA.route
        -- rows of [u, v, elevation, distance, seconds], its marks, places and numbers. From a GPX
        the person attached (a document), or places routed along real roads and trails."""
        f = self.film
        spec = {"mode": mode or "bike", "image": "route_map"}
        if gpx:
            docs = [a for a in f.record().get("attachments") or [] if a.get("kind") == "text"]
            want = str(gpx).strip().lower()
            hit = next(
                (
                    a
                    for i, a in enumerate(docs, 1)
                    if want
                    in {
                        str(a.get("name") or "").lower(),
                        a["file"].lower(),
                        os.path.basename(a["file"]).lower(),
                        "document %d" % i,
                        "doc%d" % i,
                    }
                ),
                None,
            )
            if hit is None:
                raise ToolError(
                    "No document %r: name one the person attached (its name, or 'Document 1')."
                    % gpx
                )
            spec["gpx"] = f.path(*hit["file"].split("/"))
        elif points:
            spec["points"] = list(points)
        else:
            raise ToolError(
                "Give the route: gpx (an attached document) or points (two places at least)."
            )
        for k, v in (("start_at", start_at), ("finish_at", finish_at), ("units", units)):
            if v:
                spec[k] = v
        if places:
            spec["places"] = list(places)
        os.makedirs(f.path("temp"), exist_ok=True)
        _write_json(f.path("temp", "route-spec.json"), spec)
        args = ["--film", f.path("temp", "route-spec.json")]
        args += [
            "--out-image",
            f.path("images", "route_map.jpg"),
            "--out-data",
            f.path("route.json"),
        ]
        args += ["--cache", os.path.join(HOME, "cache")]
        async with self.lock:
            tail = await self._script("route", "route-map.py", args, pools=[("cpu", 1)])
        got = json.loads(tail[-1])
        m = self._manifest()
        m.setdefault("images", {})["route_map"] = "images/route_map.jpg"
        m.setdefault("data", {})["route"] = "route.json"
        _write_json(f.manifest, m)
        st, u = got["stats"], got["units"]
        placed = "; ".join(
            "%s at u %.4f v %.4f" % (p["name"], p["u"], p["v"]) for p in got["places"]
        )
        return (
            "The route is drawn: %s, %d rows in route.json (SK.DATA.route; its map is "
            "SK.image('route_map')). %s %s, climbs %s %s, highest %s %s; the main climb %s %s "
            "for %s %s; %s, %s clock. Marks (row numbers): %s. Placed: %s."
            % (
                got["map"],
                got["rows"],
                st["distance"],
                u["dist"],
                st["gain"],
                u["ele"],
                st["top"],
                u["ele"],
                st["climb_gain"],
                u["ele"],
                st["climb_distance"],
                u["dist"],
                "a loop" if got["loop"] else "point to point",
                "the ride's own" if got["timed"] else "an estimated",
                ", ".join("%s %d" % kv for kv in got["marks"].items()),
                placed or "nothing named",
            )
        )

    async def name_film(self, title):
        """The film's title, when the visitor typed nothing (voice notes or pictures only): the
        record's title (the page and the film's own page show it) and the manifest's."""
        title = " ".join(str(title or "").split())[:80]
        if len(title) < 2:
            raise ToolError("Give the film a short title, a few words.")
        self.film.update(title=title)
        with open(self.film.manifest, encoding="utf-8") as f:
            m = json.load(f)
        m["title"] = title
        _write_json(self.film.manifest, m)
        return "The film is called %r." % title

    def _motion_fresh(self, ts):
        """Whether temp/motion already holds these frames and the probe's report, rendered after
        the last change to anything the picture is made of. A frame is a pure function of the
        film's code and its time, so such frames are the film as it stands (the author's own
        motion check, a minute before the studio reads the film: about 60-90 s of rendering)."""
        d = self.film.path("temp", "motion")
        try:
            have = {round(t, 3) for t, _ in motion._frames(d)}
            if not have >= {round(t, 3) for t in ts} or not os.path.isfile(
                os.path.join(d, "report.json")
            ):
                return False
            oldest = min(os.path.getmtime(os.path.join(d, n)) for n in os.listdir(d))
            made_of = [
                self.film.path(n) for n in ("film.js", "sketch.json", "content.json", "paint.json")
            ]
            made_of.append(self.film.path("audio", "vo", "timeline.json"))
            for sub in ("cast", "scenes", "engine", "images", "web", "rigs"):
                for base, _, names in os.walk(self.film.path(sub)):
                    made_of += [os.path.join(base, n) for n in names]
            return all(not os.path.exists(p) or os.path.getmtime(p) < oldest for p in made_of)
        except (OSError, ValueError):
            return False

    async def film_sheets(self, reuse=False):
        """The film a few times a second (the whole of it, or a scene's own stretch), read by
        studio/motion.py: (what it says in words, whether it wrote motion.png, the whole-film
        sheets' paths as Claude names them, what the drawing code shows -- motion.events). The
        same browser run plays the film once more without painting it (sketch/probe.js). Claude's
        motion tool and the studio's own review (review.py) both look at a film through this."""
        ts = motion.times(self.film.length)
        if self.span:  # a scene's pass: only its stretch
            ts = [t for t in ts if self.span[0] <= t <= self.span[1]]
        if reuse and await asyncio.to_thread(self._motion_fresh, ts):
            self.emit(
                {
                    "type": "log",
                    "text": "the frames of the last motion check are the film as it stands",
                }
            )
        else:
            shutil.rmtree(self.film.path("temp", "motion"), ignore_errors=True)
            args = ["--stills", ",".join("%g" % t for t in ts), "--into", "temp/motion"]
            args += ["--probe", "%g" % PROBE_STEP]
            async with self.lock:
                self.gate()
                await self._script(
                    "stills",
                    "sketch-render.py",
                    args,
                    pools=[("browser", 1)],
                    timeout=120 + 2 * len(ts) + PROBE_S,
                )
        events = await asyncio.to_thread(self._events)
        text, sheet = await asyncio.to_thread(
            motion.analyse,
            self.film.path("temp", "motion"),
            self.film.path("outputs", "review", "motion.png"),
        )
        said = motion.spoken(self.film.path("audio", "vo", "timeline.json"))
        made = await asyncio.to_thread(
            motion.sheets,
            self.film.path("temp", "motion"),
            self.film.path("outputs", "review"),
            said,
            span=self.span,
        )
        return text, sheet, ["outputs/review/" + os.path.basename(p) for p in made], events

    def _events(self):
        """motion.events() over the probe's report of the last motion run, within a scene's own
        stretch; [] when the page gave none (a film with no cast draws nothing it can name)."""
        try:
            with open(self.film.path("temp", "motion", "report.json"), encoding="utf-8") as f:
                rep = json.load(f).get("probe") or {}
            plan = shots.of_file(self.film.path("film.js"))
            ev = motion.shown(motion.events(rep, shots=plan), self.film.path("temp", "motion"))
        except Exception as e:  # noqa: BLE001 -- a pointer the film can do without, never a failure
            self.emit({"type": "log", "text": "the drawing code could not be read: %s" % e})
            return []
        if self.span:
            ev = [e for e in ev if e["t1"] >= self.span[0] and e["t0"] <= self.span[1]]
        return ev

    async def motion(self):
        """The film a few times a second, for what a sheet of stills cannot show: the whole of it
        a frame a second, its cuts, and any stretch where nothing moves (studio/motion.py)."""
        told = await self.people_ready()
        text, sheet, sheets, events = await self.film_sheets()
        if sheet:
            self.sheet_v += 1
            self.emit({"type": "image", "path": "review/motion.png", "v": self.sheet_v})
        if self.only is not None:  # the review's fix turn: what is still measured, and no sheets
            return remeasured(text, events)  # to read over (its budget is $2)
        if sheets:
            text += (
                "\n\nThe whole film, a frame a second, each with its time and the words being said"
                " under it: Read %s. Read every one: what a film gets wrong between two review "
                "stills is on these. Then `strip` the moments that need a closer look."
                % ", ".join(sheets)
            )
        told_ev = [e for e in events if e["kind"] in EVENTS_TOLD][:EVENTS_MAX]
        if told_ev:
            text += (
                "\n\nWhat the drawing code shows for a moment only (it cannot see the picture: "
                "`strip` each and look -- a door or a card may turn through flat, a body may not; "
                "a character may be half hidden on purpose):\n"
                + "\n".join("- " + e["text"] for e in told_ev)
            )
        aside = [e for e in events if e["kind"] == "meant"][:MEANT_MAX]
        if aside:
            text += (
                "\n\nSet aside because your shot list marks the shot [meant] (cut on purpose; "
                "nothing else reads them):\n" + "\n".join("- " + e["text"] for e in aside)
            )
        return text + told

    async def strip(self, times):
        """A close look at up to STRIP_MAX moments: STRIP_N frames, STRIP_STEP s apart, round each
        (an entrance, an exit, a turn: what happens inside one second)."""
        try:
            ts = [round(float(t), 2) for t in times]
        except (TypeError, ValueError):
            raise ToolError("times is a list of seconds, e.g. [12.4, 80.5]") from None
        n = self.film.length
        lo, hi = self.span or (0, n)
        if not ts or len(ts) > STRIP_MAX or any(t < lo or t > hi for t in ts):
            raise ToolError("give 1-%d moments between %g and %g seconds" % (STRIP_MAX, lo, hi))
        await self.people_ready()
        made = await self.strips(ts)
        return "Read %s: %d frames %g s apart round each moment, with the words being said." % (
            ", ".join("outputs/review/" + os.path.basename(p) for p in made),
            STRIP_N,
            STRIP_STEP,
        )

    async def strips(self, ts, name="strip"):
        """Close-ups of the moments ts as outputs/review/<name>-<n>.jpg, in that order (the strip
        tool's, and under another name the studio's own review's). -> their paths."""
        n = self.film.length
        lo, hi = self.span or (0, n)
        groups = [strip_times(t, lo, min(hi, n - 0.02)) for t in ts]
        every = sorted({x for g in groups for x in g})
        shutil.rmtree(self.film.path("temp", "strip"), ignore_errors=True)
        args = ["--stills", ",".join("%g" % t for t in every), "--into", "temp/strip"]
        async with self.lock:
            self.gate()
            await self._script(
                "stills",
                "sketch-render.py",
                args,
                pools=[("browser", 1)],
                timeout=TIMEOUT["stills"] + 2 * len(every),
            )
        said = motion.spoken(self.film.path("audio", "vo", "timeline.json"))
        return await asyncio.to_thread(
            strips_of,
            self.film.path("temp", "strip"),
            self.film.path("outputs", "review"),
            ts,
            groups,
            said,
            name,
        )

    async def _automation_if_needed(self):
        """The air cues follow the picture's motion, traced by a render pass."""
        try:
            with open(self.film.path("sfx.json"), encoding="utf-8") as f:
                air = any(c.get("fx") == "air" for c in json.load(f))
        except (OSError, ValueError, AttributeError):
            air = False
        auto = self.film.path("temp", "automation.json")
        if air and not _newer(auto, self.film.path("film.js"), self.film.path("sfx.json")):
            await self._script(
                "automation", "sketch-render.py", ["--automation"], pools=[("browser", 1)]
            )

    async def _sound_data_if_needed(self):
        """A template's film writes its own score and cues (SK.film({sound})): worked out again
        from its code and content whenever either changed since, before the mix hears them."""
        f = self.film
        t = f.record().get("template") or ({"sound": "code"} if f.record().get("recipe") else None)
        if not t or t.get("sound") == "files":  # a template whose cues are files keeps them
            return
        if _newer(f.path("sfx.json"), f.path("film.js"), f.path("content.json")) and _newer(
            f.path("score.json"), f.path("film.js"), f.path("content.json")
        ):
            return
        await self._script("sound", "sketch-render.py", ["--sound-data"], pools=[("browser", 1)])

    async def sound(self, levels=False, log=False):
        """The soundtrack, and what Claude needs to judge it without listening: whether the music
        stays under the narration, always, and with levels the balance per 2 s. Both come from
        audio/balance.json: only a script's last lines come back, and they were the stage timings,
        so a score whose strings played 28 dB too loud over the voice was reported as fine."""
        over = narration_over(self.film)
        if over and over["late"]:  # the mix cannot place them: say so, not a numpy traceback
            raise ToolError(
                "The narration ends at %.2f s, after the film's %g s, and the soundtrack cannot"
                " be mixed: %s after the end. %s"
                % (
                    over["ends"],
                    over["length"],
                    ", ".join(
                        "line %s starts %.2f s" % (L.get("i"), L["start"]) for L in over["late"]
                    ),
                    fit_advice(self.film, self.voice_runs),
                )
            )
        async with self.lock:
            await self._sound_data_if_needed()
            self.gate()
            await self._automation_if_needed()
            tail = await self._script("sound", "sketch-audio.py", [], pools=[("cpu", 1)], log=log)
        return balance_text(self.film, levels) or "\n".join(tail[-15:])

    async def render(self):
        """The final video (the studio's step, not Claude's): RENDER_JOBS browsers at once."""
        await self.people_ready()
        async with self.lock:
            self.gate()
            await self._script(
                "render",
                "sketch-render.py",
                ["--jobs", str(RENDER_JOBS), "--encode", RENDER_ENCODE],
                pools=[("browser", RENDER_JOBS)],
                log=True,
            )

    async def sheet_of(self, times, name):
        """Stills the studio renders for Claude to look at (scenes.py: the scene before's last
        frames, the editor's contact sheets), tiled into outputs/review/<name>.png. Its path."""
        ts = [round(float(t), 3) for t in times][:MAX_STILLS]
        args = ["--stills", ",".join("%g" % t for t in ts), "--sheet"]
        async with self.lock:
            self.gate()
            await self._script("stills", "sketch-render.py", args, pools=[("browser", 1)])
        src, dst = (
            self.film.path("outputs", "review", "sheet.png"),
            self.film.path("outputs", "review", name + ".png"),
        )
        if os.path.exists(src):
            shutil.copyfile(src, dst)
        return "outputs/review/%s.png" % name

    async def cast_sheet(self, manifest, times):
        """Stills of library.sheet()'s small film (each new cast member drawn alone), for their
        thumbnails (the studio's step, after the film)."""
        args = ["--stills", ",".join("%g" % t for t in times), "--into", "stills"]
        async with self.lock:
            await self._script(
                "stills", "sketch-render.py", args, pools=[("browser", 1)], manifest=manifest
            )

    # ---------------------------------------------------------------- as Claude sees them
    def server(self):
        """An in-process MCP server with these tools, for this film only."""

        def wrap(fn):
            async def call(args):
                try:
                    text = await fn(args or {})
                except ToolError as e:
                    return {"content": [{"type": "text", "text": str(e)}], "is_error": True}
                return {"content": [{"type": "text", "text": text}]}

            return call

        opt_int = {"type": "integer", "description": "the line's index in vo.json lines"}
        tools = [
            tool(
                "check",
                "Syntax-check film.js (and engine/*.js and cast/*.js) with node --check.",
                {"type": "object", "properties": {}},
            )(wrap(lambda a: self.check())),
            tool(
                "voice",
                "Record the narration in vo.json (Gemini TTS) and time every word; returns the "
                "timeline. retake_line: record just that line again.",
                {"type": "object", "properties": {"retake_line": opt_int}},
            )(wrap(lambda a: self.voice(a.get("retake_line")))),
            tool(
                "paint",
                "Paint every image in paint.json (unchanged ones come from cache) and tile them "
                "into images/sheet.jpg. retake: names of images to paint again.",
                {
                    "type": "object",
                    "properties": {"retake": {"type": "array", "items": {"type": "string"}}},
                },
            )(wrap(lambda a: self.paint(a.get("retake")))),
            tool(
                "picture",
                "Save a picture from the web (a logo, a product, a person, a place: its own URL, "
                "PNG/JPEG/WebP/GIF/ICO/SVG) into web/<name>.png|jpg, shown in film.js with "
                "SK.image('web_<name>', x, y, w). width: the px an SVG is drawn at (1600).",
                {
                    "type": "object",
                    "properties": {
                        "url": {"type": "string"},
                        "name": {"type": "string", "description": "lowercase, e.g. logo"},
                        "width": {"type": "integer"},
                    },
                    "required": ["url", "name"],
                },
            )(wrap(lambda a: self.picture(a.get("url"), a.get("name"), a.get("width")))),
            tool(
                "page",
                "Open a web page in a real browser (it also reads pages WebFetch is refused) and "
                "photograph it (width x height px, 1920x1080 unless given; a taller one takes "
                "more of the page) into web/<name>.jpg, shown with SK.image('web_<name>', x, y, "
                "w). keep crops the photograph to those parts, sharp (photographed at up to 2x): "
                "CSS selectors or text=<words on the page> (the paragraph or heading holding "
                "them), the box round all of them -- e.g. ['header', 'h1'] for a masthead down "
                "to its headline. A filing or a long document reads better in a narrower window "
                "(width 1000). A cookie dialog is accepted; a post on X (x.com/<who>/status/<id>) "
                "is photographed whole through its embed page. Reports what the page is made of, "
                "measured in it: the fonts that set its headings, text and buttons, the web fonts "
                "it loaded, its text and painted colours, its logo and icon files; a logo it "
                "draws inline is saved as web/<name>_logo1.png. Its words go to web/<name>.txt, "
                "and where its headings and paragraphs are in the photograph to web/<name>.json "
                "(blocks: SK.read's focus boxes).",
                {
                    "type": "object",
                    "properties": {
                        "url": {"type": "string"},
                        "name": {"type": "string", "description": "lowercase, e.g. site"},
                        "width": {"type": "integer"},
                        "height": {"type": "integer"},
                        "keep": {
                            "type": "array",
                            "items": {"type": "string"},
                            "description": "the parts to crop to, e.g. ['header', 'h1'] or "
                            "['text=Revenue rose to']",
                        },
                    },
                    "required": ["url", "name"],
                },
            )(
                wrap(
                    lambda a: self.page(
                        a.get("url"), a.get("name"), a.get("width"), a.get("height"), a.get("keep")
                    )
                )
            ),
            tool(
                "font",
                "Add a Google Fonts family to the film (whole fonts, every script they cover), "
                "for SK.text(..., {font: '<family>', wt: <weight>}). weights: [400, 700] unless "
                "given.",
                {
                    "type": "object",
                    "properties": {
                        "family": {"type": "string", "description": "e.g. Inter"},
                        "weights": {"type": "array", "items": {"type": "integer"}},
                    },
                    "required": ["family"],
                },
            )(wrap(lambda a: self.font(a.get("family"), a.get("weights")))),
            tool(
                "stills",
                "Render review frames of the film at these times (seconds) into "
                "outputs/review/, tiled into outputs/review/sheet.png when sheet is true.",
                {
                    "type": "object",
                    "properties": {
                        "times": {"type": "array", "items": {"type": "number"}},
                        "sheet": {"type": "boolean"},
                    },
                    "required": ["times"],
                },
            )(wrap(lambda a: self.stills(a.get("times"), a.get("sheet", True)))),
            tool(
                "recipe_check",
                "A recipe film's spacing check: stills at these times (seconds; left out, the "
                "recipe's ten) drawn with a red box and a line of text on every rule a settled "
                "frame breaks, tiled into outputs/review/audit/sheet.png.",
                {
                    "type": "object",
                    "properties": {"times": {"type": "array", "items": {"type": "number"}}},
                },
            )(wrap(lambda a: self.recipe_check(a.get("times")))),
            tool(
                "motion",
                "Render the film a few times a second: the whole film a frame a second on sheets "
                "(outputs/review/film-01.jpg ...), each frame with its time and the words being "
                "said; its cuts and any stretch where nothing moves for 4 s or more, with a sheet "
                "of the frames around each (outputs/review/motion.png).",
                {"type": "object", "properties": {}},
            )(wrap(lambda a: self.motion())),
            tool(
                "strip",
                "A close look at up to %d moments (seconds): %d frames %g s apart round each, into "
                "outputs/review/strip-1.jpg ... For what happens inside a second: an entrance, an "
                "exit, a turn, a character going into, out of or behind something."
                % (STRIP_MAX, STRIP_N, STRIP_STEP),
                {
                    "type": "object",
                    "properties": {"times": {"type": "array", "items": {"type": "number"}}},
                    "required": ["times"],
                },
            )(wrap(lambda a: self.strip(a.get("times")))),
            tool(
                "template_pictures",
                "A film made from a template: make a logo and people's photos the film's own -- the "
                "person's (upload1...) or ones brought in with the picture tool (web_...). logo: the "
                "logo picture's name; people: the photos' names, in the order the people should take "
                "(the first are the featured); qr: a link to make a QR code of (it is read back "
                "before it is kept). Cuts each person out of their photo and makes the logo "
                "readable on dark and light grounds; logos: several logos (co-hosts, sponsors), "
                "each made readable the same way as logo-1, logo-2... in the order given; answers "
                "with the image keys for content.json.",
                {
                    "type": "object",
                    "properties": {
                        "logo": {"type": "string"},
                        "logos": {"type": "array", "items": {"type": "string"}},
                        "people": {"type": "array", "items": {"type": "string"}},
                        "qr": {"type": "string", "description": "a link, e.g. https://..."},
                    },
                },
            )(
                wrap(
                    lambda a: self.template_pictures(
                        a.get("logo"), a.get("people") or [], a.get("qr"), a.get("logos") or []
                    )
                )
            ),
            tool(
                "route",
                "Draw the film's real route on a real map (OpenStreetMap streets and trails over real "
                "terrain, made of paper sheets): images/route_map.jpg (SK.image key route_map) and "
                "route.json (SK.DATA.route: rows [u, v, elevation, distance, seconds] -- u, v "
                "fractions of the map -- marks start/climb/top/finish, places, stats). gpx: the name "
                "of a GPX document the person attached. Or points: the route's places in order, each "
                "a place name or [lat, lon], routed by mode along real roads and trails (a loop ends "
                "where it starts). start_at / finish_at: cut a recording to where the event starts "
                "and ends. places: names or [lat, lon] to locate for labels. units: imperial or "
                "metric. Takes one to three minutes.",
                {
                    "type": "object",
                    "properties": {
                        "gpx": {"type": "string"},
                        "points": {"type": "array", "items": {}},
                        "mode": {"type": "string", "enum": ["bike", "foot"]},
                        "start_at": {},
                        "finish_at": {},
                        "places": {"type": "array", "items": {}},
                        "units": {"type": "string", "enum": ["imperial", "metric"]},
                    },
                },
            )(
                wrap(
                    lambda a: self.route(
                        a.get("gpx"),
                        a.get("points"),
                        a.get("mode"),
                        a.get("start_at"),
                        a.get("finish_at"),
                        a.get("places"),
                        a.get("units"),
                    )
                )
            ),
            tool(
                "map",
                "Make the real street map of a real address or place (OpenStreetMap: its streets, "
                "buildings, parks and water for a few blocks round it) -- for any film that shows "
                "where something is: a pin, an address, 'find us here'. at: the address as written "
                "('2601 NE 29th St, Fort Lauderdale, FL 33306'), a place's name with its town, or "
                "[lat, lon]. Writes images/place_map.jpg (SK.image key place_map) and place.json "
                "(SK.DATA.place: the pin's u, v on the picture, its own street as lines, real "
                "street names with a spot and an angle each, named parks and water). The picture "
                "has no lettering and no pin: SK.map and SK.mapPin (the kit) draw both. radius_m: "
                "metres from the pin to each edge (800; less is closer in). tone: light or dark. "
                "tint: the film's own colour (#rrggbb), which every surface leans toward; colors: "
                "any of land, road, road_major, building, green, water, sand, casing set outright. "
                "It says how exactly the address was found (when only the street is known, letter "
                "the street and point at no house) and, when the place is not on the map, that "
                "there is no map: then show the address in type. Takes under a minute.",
                {
                    "type": "object",
                    "properties": {
                        "at": {},
                        "radius_m": {"type": "number"},
                        "tone": {"type": "string", "enum": ["light", "dark"]},
                        "tint": {"type": "string"},
                        "colors": {"type": "object"},
                    },
                    "required": ["at"],
                },
            )(
                wrap(
                    lambda a: self.map(
                        a.get("at"),
                        a.get("radius_m"),
                        a.get("tone"),
                        a.get("tint"),
                        a.get("colors"),
                    )
                )
            ),
            tool(
                "name_film",
                "Name the film (only when the person typed nothing): a short title, a few words.",
                {
                    "type": "object",
                    "properties": {"title": {"type": "string"}},
                    "required": ["title"],
                },
            )(wrap(lambda a: self.name_film(a.get("title")))),
            tool(
                "sound",
                "Render the soundtrack from score.json and sfx.json (and the narration) to prove "
                "they work, and say whether the music stays under the narration; levels: also "
                "print the music / sfx / voice balance per 2 s.",
                {"type": "object", "properties": {"levels": {"type": "boolean"}}},
            )(wrap(lambda a: self.sound(bool(a.get("levels"))))),
        ]
        rec = self.film.record()
        if rec.get("prompt", "").strip():  # a typed idea is the title already
            tools = [t for t in tools if t.name != "name_film"]
        if rec.get("narration") is False:  # a template's film: the music carries it
            tools = [t for t in tools if t.name != "voice"]
        if not rec.get("template"):  # its pictures from the website: a template film's only
            tools = [t for t in tools if t.name != "template_pictures"]
        if not rec.get("recipe"):  # the spacing check of a recipe's kit (recipes.py)
            tools = [t for t in tools if t.name != "recipe_check"]
        else:  # a 10-second film with no narration and no place: recipe_check is its look
            tools = [t for t in tools if t.name not in ("map", "motion")]
        if not paint_kinds(self.film.caps):
            tools = [t for t in tools if t.name != "paint"]
        if "routes" not in self.film.caps:  # a film that replays a route on its map: a template's
            tools = [t for t in tools if t.name != "route"]
        if self.only is not None:  # the fix after the studio's review: look and check, no more
            tools = [t for t in tools if t.name in self.only]
        if self.round is not None:  # a round of changes: its own two, and none it must not use
            tools = [t for t in tools if t.name not in self.round.without]
            tools += self.round.tools(tool, wrap)
        return create_sdk_mcp_server("studio", tools=tools)


def remeasured(text, events):
    """What `motion` says in the review's fix turn (review.py): the measurements over again, the
    ones it sends to that turn with them (motion.py `covered`, `crowded`...), without the whole
    film's sheets -- the author looks at each moment with `strip`."""
    ev = [e for e in events if e["kind"] != "meant"][:EVENTS_MAX]
    return (
        text
        + "\n\n"
        + (
            "Still measured in the drawing code, over the whole film (only the things you were "
            "asked to fix are yours; leave the others):\n" + "\n".join("- " + e["text"] for e in ev)
            if ev
            else "Nothing is measured in the drawing code any more."
        )
    )


def balance_text(film, table=False):
    """What sketch-audio.py measured (audio/balance.json), in words for Claude: whether the voice
    gate had to pull the music down, and with table the balance per 2 s. None when there is none."""
    try:
        with open(film.path("audio", "balance.json"), encoding="utf-8") as f:
            b = json.load(f)
    except (OSError, ValueError):
        return None
    g = b.get("voice_gate")
    if not g:
        lines = ["No narration, so nothing to balance the music against."]
    elif g["max_cut_db"] > 1.0:
        where = ", ".join("%.1f-%.1f s" % tuple(s) for s in g["spans"][:6])
        lines = [
            "Too loud: the music came within %g dB of the narration, so the studio pulled it down "
            "by up to %.1f dB over %.1f s (%s). Lower the score there (vel, or a swell's gains) "
            "rather than leave it to the studio."
            % (g["margin_db"], g["max_cut_db"], g["seconds"], where)
        ]
    else:
        lines = ["Balance OK: the music stays %g dB or more under the narration." % g["margin_db"]]
    if table:
        i = {c: k for k, c in enumerate(b["columns"])}
        lines.append("  sec   music   sfx  voice   (dBFS per 2 s; music as heard, after ducking)")
        lines += [
            "%5.0f %7.1f %5.0f %6.1f" % (r[i["sec"]], r[i["heard"]], r[i["sfx"]], r[i["voice"]])
            for r in b["rows"]
        ]
    return "\n".join(lines)


def _newer(a, *bs):
    """Does file a exist and postdate every existing b?"""
    if not os.path.exists(a):
        return False
    t = os.path.getmtime(a)
    return all(not os.path.exists(b) or os.path.getmtime(b) <= t for b in bs)
