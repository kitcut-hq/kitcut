"""What Claude writes, checked before anything runs on it.

Claude's files feed the pipeline scripts, and some of what is in them becomes a file path (a
painting's name, an instrument), a download (an instrument's samples) or a loop count (a sound's
length). The scripts refuse unsafe names themselves (_sketch.safe_name, _sketchaudio.GM); this is
the friendlier, earlier check, and the caps on how much work one film may ask for:

    problems(film, "vo.json")   what is wrong with one file, as sentences Claude can act on
    gate(film)                  every file at once: the tools refuse to run while this is non-empty

It runs after every Write or Edit (Claude hears about it at once), before every studio tool, and
once more before the final render, since Claude can edit a file after its last tool call.
"""

import os
import re
import sys
import json
import contextlib
from importlib import import_module

sys.path.insert(
    0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "scripts")
)
import _narration as N  # noqa: E402
import _sketch  # noqa: E402
import _sketchaudio as A  # noqa: E402

from film import PAINT_PINNED, VO_PINNED, limits, paint_kinds  # noqa: E402

VOICES = tuple(import_module("sketch-vo").GEMINI_VOICES)
MAX_JS = 256 * 1024  # film.js: the prompt asks for ~200 lines
MAX_CONTENT_JSON = 256 * 1024  # a template film's content.json
MAX_ENGINE_JS = 400 * 1024  # each engine file: engine.js + props.js are ~105 KB together
MAX_CAST_JS = 64 * 1024  # one cast member (library.MAX_BYTES)
MAX_JSON = 64 * 1024
MAX_SCENE_JS = 64 * 1024  # one scene of a film made in scenes: 12-75 s, not a whole film
# "jobs": pinned for a person's own ElevenLabs voice (film._own_pins); every key a pin set
# writes must be here, or the guard puts it back and this refuses it on every check
# "dry": a voice mixed with no room (_sketchaudio.vo_stereo)
VO_KEYS = set(VO_PINNED) | {
    "model",
    "voice",
    "style",
    "language",
    "lines",
    "cast",
    "jobs",
    "say",
    "dry",
}
# "who": who speaks a line -- one of the film's people (film.CAPS "people") or a character of its
# project's cast (drawn or painted); "cast" gives each their voice
VO_LINE_KEYS = {"text", "start", "who", "pause"}
MAX_LINE_CHARS = 300  # and at most film.limits()["lines"] lines
PAINT_KEYS = set(PAINT_PINNED) | {"style", "images", "cutouts", "style_ref", "quality"}
# a cut-out (film.CAPS "cutouts") is painted on a canvas of its own shape
ASPECTS = ("1:1", "2:3", "3:2", "3:4", "4:3", "16:9", "9:16")
LANG = re.compile(r"^[a-z]{2,3}(-[A-Za-z]{2,4})?$")


def _load(film, name):
    p = film.path(name)
    if not os.path.exists(p):
        return None, []
    if os.path.getsize(p) > MAX_JSON:
        return None, [
            "%s is %d KB; keep it under %d KB"
            % (name, os.path.getsize(p) // 1024, MAX_JSON // 1024)
        ]
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f), []
    except ValueError as e:
        return None, ["%s is not valid JSON (%s)" % (name, e)]


def _num(x, lo, hi):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and lo <= x <= hi


def _vo(d, max_lines, length=60, people=(), characters=(), voices=None):
    """people: the ids of the film's people (p1...); characters: its project's cast (girl, olenka,
    ...) and its actors. Either may speak lines of their own, in a voice of their own.
    voices: the ElevenLabs voice ids the prompt names (film.prompt_voices), or None. With them the
    voice and every cast voice is one of those ids, and any character the film names may be cast
    (a name in lower case, like a cast member's), not only the ones its project keeps."""
    out = []
    if not isinstance(d, dict):
        return ["vo.json must be an object"]
    extra = sorted(set(d) - VO_KEYS)
    if extra:
        out.append("vo.json: %s not yours to set (the studio removes them)" % ", ".join(extra))
    if voices:  # the prompt's ElevenLabs voices (film.prompt_voices): Claude casts among them
        if d.get("voice") not in voices:
            out.append(
                "vo.json: voice must be one of the ElevenLabs voices the prompt names (%s)"
                % ", ".join(voices)
            )
    elif d.get("tts") == "elevenlabs":
        pass  # the person's own voice, pinned by the studio (film.vo_pins): not Claude's
    elif d.get("voice") not in VOICES:
        out.append("vo.json: voice must be one of %s" % ", ".join(VOICES))
    if not isinstance(d.get("language", "en"), str) or not LANG.match(d.get("language", "en")):
        out.append('vo.json: language is an ISO 639-1 code such as "en" or "uk"')
    if not isinstance(d.get("style", ""), str) or len(d.get("style", "")) > 300:
        out.append("vo.json: style is one line of text (at most 300 characters)")
    if "dry" in d and not isinstance(d["dry"], bool):
        out.append("vo.json: dry is true (a voice with no room sound) or false")
    say = d.get("say", {})
    if (
        not isinstance(say, dict)
        or not all(
            isinstance(k, str) and isinstance(v, str) and 0 < len(k) <= 40 and 0 < len(v) <= 60
            for k, v in say.items()
        )
        or len(say) > 30
    ):
        out.append(
            'vo.json: say is {"word as written": "how the voice should say it", ...} (30 at most)'
        )
    cast = d.get("cast", {})
    if not isinstance(cast, dict):
        out.append('vo.json: cast is {"p1": {"voice": "..."}, ...}')
        cast = {}
    # a person's own ElevenLabs voice is theirs: never put in someone else's mouth, and its film's
    # grant speaks in that one voice -- so its people are seen, not heard
    own = d.get("tts") == "elevenlabs" and not voices
    if own and (cast or any(isinstance(ln, dict) and "who" in ln for ln in d.get("lines") or [])):
        out.append(
            "vo.json: this film is narrated in the person's own voice, which speaks for nobody "
            "else: remove cast and every line's who (the people are seen, not heard)"
        )
        cast = {}
    speakers = list(people) + sorted(set(characters) - set(people))
    allowed = voices or VOICES
    if len(cast) > CHARACTERS:
        out.append("vo.json: cast has at most %d speakers" % CHARACTERS)
    for who, spec in cast.items():
        if voices and who not in speakers and not CAST_NAME.match(who):
            out.append(
                "vo.json: cast %s: a speaker is a name in lower case letters, digits and _ "
                "(rusty, old_tom)" % who
            )
        elif not voices and who not in speakers:
            out.append(
                "vo.json: cast %s is not one of this film's people or characters (%s)"
                % (who, ", ".join(speakers) or "it has none")
            )
        elif (
            not isinstance(spec, dict)
            or spec.get("voice") not in allowed
            or set(spec)
            - {
                "voice",
                "style",
            }
        ):
            out.append('vo.json: cast %s is {"voice": one of the voices, "style": "..."}' % who)
        elif not isinstance(spec.get("style", ""), str) or len(spec.get("style", "")) > 300:
            out.append("vo.json: cast %s style is one line of text" % who)
    lines = d.get("lines", [])
    if not isinstance(lines, list) or len(lines) > max_lines:
        out.append("vo.json: lines is a list of at most %d" % max_lines)
        return out
    for i, ln in enumerate(lines):
        if (
            not isinstance(ln, dict)
            or not isinstance(ln.get("text"), str)
            or not ln["text"].strip()
        ):
            out.append('vo.json: line %d must be {"text": "..."}' % i)
            continue
        if len(ln["text"]) > MAX_LINE_CHARS:
            out.append("vo.json: line %d is over %d characters" % (i, MAX_LINE_CHARS))
        if set(ln) - VO_LINE_KEYS:
            out.append("vo.json: line %d may only have text (and pause, start, who)" % i)
        # the quiet a line asks for before it (a gag's beat, a sunset without words, an opening
        # in front of the episode): any length (the owner, 2026-11-26: "remove those limits")
        if "pause" in ln and not _num(ln["pause"], 0, float("inf")):
            out.append("vo.json: line %d pause is seconds, 0 or more" % i)
        if "who" in ln and not own and ln["who"] not in cast:
            out.append("vo.json: line %d who %r has no voice in cast" % (i, ln["who"]))
        elif "who" in ln and not own and not voices and ln["who"] not in speakers:
            out.append(
                "vo.json: line %d who %r must be one of this film's people or characters"
                % (i, ln["who"])
            )
        if "start" in ln and not _num(ln["start"], 0, length):
            out.append("vo.json: line %d start is seconds, 0-%d" % (i, length))
    return out


MAX_REFS = 4  # sketch-paint.py MAX_REFS: the pictures one painting is made from
CHARACTERS = 16  # library.CHARACTERS: a project's painted characters
PLACES = 16  # library.PLACES: a project's painted places
CAST_NAME = re.compile(r"^[a-z][a-z0-9_]{0,30}$")  # library.NAME: a kept painting joins the cast


def _paint(d, length, caps, film_dir=None, cast=None):
    """`film_dir`: the film's folder, whose project pictures and painted characters
    (inputs/pic_<name>.*, inputs/cast_<name>.*) a ref may name. `cast`: an episode's
    {"drawn": names, "painted": names} -- a painting it keeps ("keep": true) joins its project's
    cast (library._keep_painted); None for a film outside projects, which keeps none."""
    out = []
    if not isinstance(d, dict):
        return ["paint.json must be an object"]
    extra = sorted(set(d) - PAINT_KEYS)
    if extra:
        out.append("paint.json: %s not yours to set" % ", ".join(extra))
    if not isinstance(d.get("style", ""), str) or len(d.get("style", "")) > 400:
        out.append("paint.json: style is one line of text (at most 400 characters)")
    ims = d.get("images", [])
    kinds = paint_kinds(caps)  # what this film's capabilities paint (film.CAPS)
    cap = sum(limits(length)[kind["cap"]] for kind in kinds)
    keys = {"name", "prompt", "ref", "keep", "about", "kind"} | {
        k for kind in kinds for k in kind["keys"]
    }
    if not isinstance(ims, list) or len(ims) > cap:
        return out + ["paint.json: images is a list of at most %d" % cap]
    names = [im.get("name") for im in ims if isinstance(im, dict)]
    for i, im in enumerate(ims):
        if not isinstance(im, dict):
            out.append("paint.json: image %d must be an object" % i)
            continue
        try:
            _sketch.safe_name(im.get("name"), "paint.json: image %d name" % i)
        except ValueError as e:
            out.append(str(e))
        if not isinstance(im.get("prompt"), str) or not 0 < len(im["prompt"]) <= 2000:
            out.append("paint.json: image %d needs a prompt (at most 2000 characters)" % i)
        out += _ref(im, i, names, film_dir)
        out += _keep(im, i, cast)
        if set(im) - keys:
            out.append("paint.json: image %d may only have %s" % (i, ", ".join(sorted(keys))))
        c = im.get("cutout", False)
        if not (isinstance(c, bool) or (isinstance(c, dict) and _cut_ok(c))):
            out.append(
                'paint.json: image %d cutout is true, or {"border": 0-40, "cut": "scissor"|"round"}'
                % i
            )
        if "aspect" in im and im["aspect"] not in ASPECTS:
            out.append("paint.json: image %d aspect is one of %s" % (i, ", ".join(ASPECTS)))
    if len(set(names)) != len(names):
        out.append("paint.json: image names must be unique")
    return out + _kept_count(ims, cast) + _named(ims, cast)


def _ref(im, i, names, film_dir):
    """An image's "ref": another image, a project picture or a painted character; or a list of
    up to MAX_REFS of them."""
    if "ref" not in im:
        return []
    ref = im["ref"]
    refs = ref if isinstance(ref, list) else [ref]
    if not refs or len(refs) > MAX_REFS or not all(isinstance(r, str) and r for r in refs):
        return ["paint.json: image %d ref is a name, or a list of up to %d names" % (i, MAX_REFS)]
    if len(set(refs)) != len(refs):
        return ["paint.json: image %d ref names a picture twice" % i]
    for r in refs:
        if r in names and r != im.get("name"):
            continue
        if not (r not in names and film_dir and _sketch.project_picture(film_dir, r)):
            return [
                "paint.json: image %d ref %r must name another image, or one of this film's "
                "project pictures (pic_<name>), painted characters (cast_<name>) or attached "
                "pictures marked as how to draw something (upload<n>)" % (i, r)
            ]
    return []


def _keep(im, i, cast):
    """A painting kept for the project's cast: "keep": true, with "about"."""
    if "keep" in im and not isinstance(im["keep"], bool):
        return ["paint.json: image %d keep is true or false" % i]
    if "about" in im and not (isinstance(im["about"], str) and 0 < len(im["about"]) <= 200):
        return ["paint.json: image %d about is one line saying who it is (at most 200)" % i]
    if "kind" in im and (im["kind"] != "place" or not im.get("keep")):
        return ['paint.json: image %d kind is "place", on a painting kept as a place' % i]
    if not im.get("keep"):
        return []
    if cast is None:
        return ["paint.json: image %d keep is for a project's episodes; this film has none" % i]
    name = im.get("name") or ""
    if not CAST_NAME.match(name):
        return [
            "paint.json: image %d is kept in the cast under its name: lowercase letters, digits "
            "and _, starting with a letter" % i
        ]
    if not im.get("about"):
        return ['paint.json: image %d is kept: give it "about", who it is and what they wear' % i]
    if name in cast["drawn"]:
        return [
            "paint.json: image %d: the cast has a drawn member called %s; name it else" % (i, name)
        ]
    return []


def _kept_count(ims, cast):
    """The project's painted characters once this film's kept paintings join them, over the cap."""
    if not cast:
        return []
    places = set(cast.get("places") or ())
    kept = [im for im in ims if isinstance(im, dict) and im.get("keep") is True]
    out = []
    for place, cap, many, one in (
        (False, CHARACTERS, "characters", "character"),
        (True, PLACES, "places", "place"),
    ):
        has = {n for n in cast["painted"] if (n in places) == place}
        # a kept painting named as a member is that member's next version, whatever it says
        new = {
            im.get("name")
            for im in kept
            if im.get("name") not in cast["painted"] and (im.get("kind") == "place") == place
        }
        if new and len(has | new) > cap:
            out.append(
                "paint.json: the project's cast holds %d painted %s and has %d: keep fewer "
                "new ones, or keep one as the next version of a %s it has"
                % (cap, many, len(has), one)
            )
    return out


def _named(ims, cast):
    """The painted characters the prompt names (@name): once paintings are written, each is
    painted from its picture in at least one of them."""
    if not cast or not cast.get("named") or not ims:
        return []
    refs = set()
    for im in ims:
        r = im.get("ref") if isinstance(im, dict) else None
        refs |= {x for x in (r if isinstance(r, list) else [r]) if isinstance(x, str)}
    gone = [n for n in cast["named"] if "cast_" + n not in refs]
    if not gone:
        return []
    return [
        "paint.json: the prompt names %s: paint the paintings they are in from their pictures, "
        '"ref": %s' % (", ".join("@" + n for n in gone), ", ".join('"cast_%s"' % n for n in gone))
    ]


def _actors_of(film):
    """The names of the actors a film was given (library._seed_actors), who speak their own
    lines (studio/actors.md). Until 2026-11-19 an actor's line was refused although actors.md
    asks for it."""
    got = film.record().get("library") or {}
    return [a["name"] for a in got.get("actors") or [] if isinstance(a, dict) and a.get("name")]


def _cast_of(film):
    """An episode's cast as _paint checks a kept painting against it; None outside projects."""
    rec = film.record()
    if not (rec.get("project") or {}).get("id"):
        return None
    got = rec.get("library") or {}
    drawn = {c["name"] for c in got.get("cast") or []}
    if os.path.isdir(film.path("cast")):
        drawn |= {n[:-3] for n in os.listdir(film.path("cast")) if n.endswith(".js")}
    painted = [c["name"] for c in got.get("painted") or []]
    places = [c["name"] for c in got.get("painted") or [] if c.get("kind") == "place"]
    named = [n for n in rec.get("characters") or [] if n in painted]
    return {"drawn": drawn, "painted": painted, "places": places, "named": named}


def _cut_ok(c):
    b = c.get("border", 12)
    return (
        not set(c) - {"border", "cut"}
        and isinstance(b, int)
        and 0 <= b <= 40
        and c.get("cut", "scissor") in ("scissor", "round")
    )


def _inst(where, inst, out):
    # a General MIDI name (a sampled instrument), or one the engine synthesises (_sketchaudio
    # SYNTHS: sub_bass) -- a template's music uses one, and the studio refused it (2026-09-30)
    if inst not in A.GM and inst not in A.SYNTHS:
        out.append(
            "%s: instrument %r is not a General MIDI name (e.g. celesta, marimba, "
            "string_ensemble_1) nor one of %s" % (where, inst, ", ".join(sorted(A.SYNTHS)))
        )


def _score(d, length=60):
    out = []
    if not isinstance(d, dict) or not isinstance(d.get("events", []), list):
        return ['score.json must be {"bpm": ..., "events": [...]}']
    if "bpm" in d and not _num(d["bpm"], 40, 240):
        out.append("score.json: bpm must be 40-240")
    if len(d.get("events", [])) > 300:
        out.append("score.json: at most 300 events")
    for i, e in enumerate(d.get("events", [])):
        if not isinstance(e, dict):
            out.append("score.json: event %d must be an object" % i)
            continue
        if "inst" in e:
            _inst("score.json event %d" % i, e["inst"], out)
        if e.get("type") == "roll" and not _num(e.get("step", 0.125), 1 / 32, 4):
            out.append("score.json event %d: roll step must be 1/32-4 beats" % i)
        bars = limits(length)["drum_bars"]
        if e.get("type") == "drums" and not _num(e.get("bars", 1), 0, bars):
            out.append("score.json event %d: drums bars at most %d" % (i, bars))
        # a piece the kit has no sound for fails only when the soundtrack renders (a collage
        # film asked for a 'crash' on 2026-09-28): name it here, with the ones there are
        kit = e.get("kit") if e.get("type") == "drums" else None
        if isinstance(kit, dict) and set(kit) - set(A.DRUM_PAN):
            out.append(
                "score.json event %d: drums has no %s; the kit is %s"
                % (i, ", ".join(sorted(set(kit) - set(A.DRUM_PAN))), ", ".join(A.DRUM_PAN))
            )
    return out


def _sfx(d, length):
    out = []
    if not isinstance(d, list):
        return ["sfx.json must be a list of cues"]
    if len(d) > 200:
        out.append("sfx.json: at most 200 cues")
    for i, c in enumerate(d):
        if not isinstance(c, dict):
            out.append("sfx.json: cue %d must be an object" % i)
            continue
        if c.get("fx") not in A.FX and c.get("fx") not in ("sample", "air"):
            out.append("sfx.json cue %d: fx must be one of %s" % (i, ", ".join(sorted(A.FX))))
        times = c.get("times") or [c.get("t", 0)]
        if not isinstance(times, list) or len(times) > 64:
            out.append("sfx.json cue %d: times is a list of at most 64" % i)
        elif not all(_num(t, -1, length + 5) for t in times):
            out.append("sfx.json cue %d: times are seconds within the film" % i)
        args = c.get("args", {})
        if not isinstance(args, dict) or not _num(args.get("sec", 1), 0, 15):
            out.append("sfx.json cue %d: args.sec is at most 15 seconds" % i)
        elif c.get("fx") in A.FX:
            # the renderer calls the generator with these, and one it does not take stops the render
            f = A.FX[c["fx"]]
            takes = f.__code__.co_varnames[: f.__code__.co_argcount]
            extra = sorted(k for k in args if k not in takes)
            if extra:
                out.append(
                    "sfx.json cue %d: %s takes no %s (it takes: %s)"
                    % (i, c["fx"], ", ".join(extra), ", ".join(takes) or "nothing")
                )
        if c.get("fx") == "sample":
            _inst("sfx.json cue %d" % i, c.get("inst"), out)
            if len(c.get("notes") or []) > 32 or not _num(c.get("sec", 1.5), 0, 15):
                out.append("sfx.json cue %d: at most 32 notes of at most 15 seconds" % i)
    return out


MAX_SOUNDS, MAX_THEMES = 24, 6  # what a series' sounds.json keeps (library.py)
MAX_THEME_EVENTS = 40


def _kit(film):
    """The film's kept sounds (sounds.json), or {} -- sfx.json and score.json play them by name."""
    d, _ = _load(film, "sounds.json")
    return d if isinstance(d, dict) else {}


def _sounds(d, length):
    """sounds.json: a series' named sound effects and themes (_sketchaudio.expand_sounds)."""
    if not isinstance(d, dict) or set(d) - {"sounds", "themes"}:
        return ['sounds.json must be {"sounds": {name: {about, cue}}, "themes": {name: ...}}']
    out = []
    sounds, themes = d.get("sounds") or {}, d.get("themes") or {}
    if not isinstance(sounds, dict) or not isinstance(themes, dict):
        return ["sounds.json: sounds and themes are objects, keyed by name"]
    if len(sounds) > MAX_SOUNDS or len(themes) > MAX_THEMES:
        out.append("sounds.json: at most %d sounds and %d themes" % (MAX_SOUNDS, MAX_THEMES))
    for kind, got in (("sound", sounds), ("theme", themes)):
        for n, e in got.items():
            where = "sounds.json %s %r" % (kind, n)
            if not A.SOUND_NAME.match(n):
                out.append("%s: a name is lowercase letters, digits and _" % where)
            if not isinstance(e, dict) or not isinstance(e.get("about", ""), str):
                out.append(
                    '%s must be {"about": "...", %s}'
                    % (where, kind == "sound" and '"cue": {...}' or '"events": [...]')
                )
                continue
            if len(e.get("about", "")) > 200:
                out.append("%s: about is at most 200 characters" % where)
            if kind == "sound":
                cue = e.get("cue")
                if not isinstance(cue, dict) or "sound" in cue:
                    out.append("%s: cue is one sfx.json cue (fx, args, db...)" % where)
                    continue
                out += [
                    "%s: %s" % (where, m.split(": ", 1)[-1])
                    for m in _sfx([{**cue, "t": 0}], length)
                ]
            else:
                ev = e.get("events")
                if not isinstance(ev, list) or not ev or len(ev) > MAX_THEME_EVENTS:
                    out.append("%s: events is a list of 1-%d" % (where, MAX_THEME_EVENTS))
                    continue
                if any(not isinstance(x, dict) or x.get("type", "notes") != "notes" for x in ev):
                    out.append('%s: a theme is made of "notes" events' % where)
                    continue
                out += [
                    "%s: %s" % (where, m.split(": ", 1)[-1]) for m in _score({"events": ev}, length)
                ]
    return out


def problems(film, name):
    """What is wrong with one of Claude's files ([] when nothing, or when it is not there yet)."""
    if name.startswith("engine"):
        p = film.path("engine", os.path.basename(name))
        if os.path.exists(p) and os.path.getsize(p) > MAX_ENGINE_JS:
            return ["%s is over %d KB" % (name, MAX_ENGINE_JS // 1024)]
        return []
    if name == "film.js":
        p = film.path("film.js")
        if os.path.exists(p) and os.path.getsize(p) > MAX_JS:
            return ["film.js is over %d KB; keep it short" % (MAX_JS // 1024)]
        return _roles(film)
    if name.startswith("scenes/"):  # a scene of a film made in scenes (studio/scenes.py)
        p = film.path(*name.split("/"))
        if os.path.exists(p) and os.path.getsize(p) > MAX_SCENE_JS:
            return [
                "%s is over %d KB: a scene is 12-75 s, keep it lean" % (name, MAX_SCENE_JS // 1024)
            ]
        return []
    if name.startswith("cast/"):  # a cast member (library.py): kept only while it is small
        p = film.path(*name.split("/"))
        if os.path.exists(p) and os.path.getsize(p) > MAX_CAST_JS:
            return ["%s is over %d KB, too big to keep" % (name, MAX_CAST_JS // 1024)]
        return []
    if name == "notes.md":  # a recipe film's notes on each scene (recipes.py): text, not JSON
        p = film.path("notes.md")
        if os.path.exists(p) and os.path.getsize(p) > MAX_CONTENT_JSON:
            return ["notes.md is over %d KB" % (MAX_CONTENT_JSON // 1024)]
        return []
    if name == "content.json":  # a template film's words and people (templates.py)
        p = film.path("content.json")
        if os.path.exists(p) and os.path.getsize(p) > MAX_CONTENT_JSON:
            return ["content.json is over %d KB" % (MAX_CONTENT_JSON // 1024)]
    d, out = _load(film, name)
    if d is None:
        return out
    if name == "content.json":
        return [] if isinstance(d, dict) else ["content.json must be one JSON object"]
    if name == "vo.json":
        people = [p["id"] for p in film.record().get("people") or []]
        known = _cast_of(film)
        characters = (known["drawn"] | set(known["painted"])) if known else set()
        characters |= set(_actors_of(film))  # an actor speaks its own lines (studio/actors.md)
        voices = (film.record().get("el_voices") or {}).get("ids")
        script = narration_script(film)
        cap = limits(film.length)["lines"]
        if script:  # the person's script sets how many lines: each may be split once, at the limit
            cap = max(cap, 2 * len(script[1]))
        out = _vo(d, cap, film.length, people, characters, voices)
        if script and not out:
            out = _verbatim(d, *script)
        return out
    if name == "paint.json":
        return _paint(d, film.length, film.caps, film.dir, _cast_of(film)) + _style_refs(film, d)
    if name in ("score.json", "sfx.json"):  # a kept sound or theme, played by name
        try:
            score, cues = A.expand_sounds(
                d if name == "score.json" else None, d if name == "sfx.json" else [], _kit(film)
            )
        except (ValueError, TypeError) as e:
            return ["%s: %s" % (name, e)]
        if name == "score.json":
            return _score(score, film.length)
        return _sfx(cues if isinstance(d, list) else d, film.length)
    if name == "sounds.json":
        return _sounds(d, film.length)
    if name == "scenes.json":
        return _scenes(d, film) + _scenes_show(film, d)
    return []


# A narration the person wrote word for word (scripts/_narration.py): a research film's script,
# every line checked against its sources. The studio's prompt used to tell Claude a script's words
# "may be cut to fit", and the Anthropic IPO pilot (2026-10-21) dropped the line about the
# valuation's history; so vo.json is held to such a script every time it is saved, and the tools
# wait until it matches. Only the stretch vo.json covers is held to it (a pilot of L01 to L08
# passes); what it leaves out at either end is said after the recording (verbatim_note).
def narration_script(film):
    """(label, [(id, words)]) of the first document the person attached that is a word-for-word
    narration -- "Document 3", as attached_note numbers them -- or None."""
    docs = [a for a in film.record().get("attachments") or [] if a.get("kind") == "text"]
    for i, a in enumerate(docs, 1):
        try:
            with open(film.path(*a["file"].split("/")), encoding="utf-8") as f:
                lines = N.script_lines(f.read(400 * 1024))
        except (OSError, KeyError, ValueError):
            continue
        if lines:
            return "Document %d" % i, lines
    return None


def _said(d):
    return [ln.get("text", "") if isinstance(ln, dict) else "" for ln in d.get("lines") or []]


def _verbatim(d, label, script):
    found, span = N.check(script, _said(d), "vo.json line", 0)
    if not found:
        return []
    head = "vo.json is not %s word for word (%s)" % (
        label,
        N.summary(script[span[0] : span[1] + 1]),
    )
    return ["%s: %s" % (head, x) for x in found]


def verbatim_note(film):
    """What the recorded narration says of the person's word-for-word script, for Claude: all of
    it, or which lines it leaves out. "" when the film has none."""
    script = narration_script(film)
    d, _ = _load(film, "vo.json")
    if not script or not isinstance(d, dict):
        return ""
    label, lines = script
    span = N.covered(lines, _said(d))
    if span is None:
        return (
            "\n\nNOTE: vo.json does not say %s, the narration the person wrote word for word "
            "(%s). Unless the prompt asked for other words, say its lines."
            % (label, N.summary(lines))
        )
    if span == (0, len(lines) - 1):
        return "\n\n%s's narration: all %s, word for word." % (label, N.summary(lines))
    left = [lines[i][0] for i in range(len(lines)) if not span[0] <= i <= span[1]]
    return (
        "\n\nNOTE: vo.json says %s to %s of %s's %d lines; %s %s not in this film. Unless the "
        "prompt asked for fewer, add them: the film is as long as its lines take, never cut to fit."
        % (
            lines[span[0]][0],
            lines[span[1]][0],
            label,
            len(lines),
            ", ".join(left[:3]) + (" ... %s" % left[-1] if len(left) > 3 else ""),
            "is" if len(left) == 1 else "are",
        )
    )


# a film made in scenes (studio/scenes.py): its plan, scenes.json
SCENE_ID = re.compile(r"^[0-9]{2}-[a-z0-9-]{1,40}$")
SCENE_MIN_S, SCENE_MAX_S = 12, 75  # a scene's length once the narration is timed


def _timed(film):
    """The narration's timed lines (audio/vo/timeline.json), or [] before it is recorded."""
    try:
        with open(film.path("audio", "vo", "timeline.json"), encoding="utf-8") as f:
            return json.load(f).get("lines", [])
    except (OSError, ValueError, AttributeError):
        return []


def _scenes(d, film):
    """scenes.json: the scenes in order, each a stretch of narration lines [first, last] -- no
    gaps, no overlaps, every line covered -- and, once the narration is timed, 12-75 s long."""
    sc = d.get("scenes") if isinstance(d, dict) else None
    if not isinstance(sc, list) or not sc:
        return [
            'scenes.json needs "scenes": a list of {"id", "title", "lines": [first, last], "shows"}'
        ]
    try:
        with open(film.path("vo.json"), encoding="utf-8") as f:
            n = len(json.load(f).get("lines", []))
    except (OSError, ValueError, AttributeError):
        n = 0
    out, ids, want = [], set(), 0
    for i, s in enumerate(sc):
        where = "scene %d" % (i + 1)
        if not isinstance(s, dict):
            out.append(where + " is not an object")
            continue
        sid = s.get("id")
        if not isinstance(sid, str) or not SCENE_ID.match(sid):
            out.append('%s: id %r -- use "NN-slug" (01-orbit, 02-first-failure)' % (where, sid))
        elif sid in ids:
            out.append("%s: id %s is used twice" % (where, sid))
        elif not sid.startswith("%02d-" % (i + 1)):
            out.append(
                "%s: its id must start %02d- (the scenes are numbered in order)" % (where, i + 1)
            )
        ids.add(sid)
        ln = s.get("lines")
        if not (
            isinstance(ln, list)
            and len(ln) == 2
            and all(isinstance(x, int) and not isinstance(x, bool) for x in ln)
            and 0 <= ln[0] <= ln[1]
        ):
            out.append("%s: lines must be [first, last], line indexes in vo.json" % where)
        else:
            if ln[0] != want:
                out.append(
                    "%s starts at line %d, but the scene before it ended at line %d: start at %d "
                    "(no gaps, no overlaps)" % (where, ln[0], want - 1, want)
                )
            want = ln[1] + 1
        if not str(s.get("shows") or "").strip():
            out.append("%s: say what it shows (shows)" % where)
    if out:
        return out
    if n and want != n:
        return [
            "the scenes cover lines 0-%d, but the narration has %d lines (0-%d)"
            % (want - 1, n, n - 1)
        ]
    if len(sc) > max(1, film.length // SCENE_MIN_S):
        out.append(
            "%d scenes is too many for %d s: at most one per %d s"
            % (len(sc), film.length, SCENE_MIN_S)
        )
    tl = _timed(film)
    if len(tl) == n and n:
        starts = [0.0] + [max(0.0, tl[s["lines"][0]]["start"] - 0.3) for s in sc[1:]]
        for i, s in enumerate(sc):
            dur = (starts[i + 1] if i + 1 < len(sc) else film.length) - starts[i]
            if dur < SCENE_MIN_S and len(sc) > 1:
                out.append(
                    "%s runs %.1f s: at least %d s -- join it to a neighbour"
                    % (s["id"], dur, SCENE_MIN_S)
                )
            elif dur > SCENE_MAX_S:
                out.append("%s runs %.1f s: at most %d s -- split it" % (s["id"], dur, SCENE_MAX_S))
    return out


# the visitor's pictures, their project's, its brand's (brandkit.py: brand_pic_<name>; never its
# logos, which the end card draws through SK.BRAND), and what Claude took from the web (web-grab.py)
PICTURE = r"upload\d+|pic_[a-z0-9_]+|brand_pic_[a-z0-9_]+|web_[a-z0-9_]+"
# a JavaScript comment: a picture named only in one is not drawn (a "// upload3 goes here" note)
JS_COMMENT = re.compile(r"/\*.*?\*/|(?<![:'\"\\])//[^\n]*", re.DOTALL)


def _code_files(film):
    """The files a film's pictures are drawn from: film.js, the scenes of a film made in scenes,
    a template's data files (content.json: a template names its pictures in its data, not its
    code) and the cast."""
    try:
        with open(film.manifest, encoding="utf-8") as f:
            m = json.load(f)
    except (OSError, ValueError):
        m = {}
    files = [film.path("film.js")]
    files += [film.path(*str(rel).split("/")) for rel in (m.get("data") or {}).values()]
    for d in ("scenes", "cast"):
        if os.path.isdir(film.path(d)):
            files += [
                film.path(d, n) for n in sorted(os.listdir(film.path(d))) if n.endswith(".js")
            ]
    return files


def drawn_pictures(film, comments=True):
    """The pictures (PICTURE) the film's code names (_code_files). What drop_unused_uploads
    (agent.py) keeps in the manifest, comments and all, so nothing named is ever dropped; the
    roles' check (_roles) reads it without the comments. A name, not a call: films draw their
    pictures through loops and helpers of their own (SK.IMG[n], SK.shots, SK.cutout, SK.logo),
    and 0 of 30 finished films with a "show" picture drew it with a literal SK.image('upload1')
    alone (2026-11-09)."""
    used = set()
    for p in _code_files(film):
        try:
            with open(p, encoding="utf-8") as f:
                src = f.read()
        except OSError:
            continue
        if not comments:
            src = JS_COMMENT.sub("", src)
        used |= set(re.findall(r"\b(?:%s)\b" % PICTURE, src))
    return used


def held_roles(film):
    """{picture: role} that this film is held to (inputs/roles.json): only while Claude writes a
    film for the first time. A round of changes (round_of) follows the person's notes, which may
    take a picture out; a translation (localized) keeps the original's code, made before the
    roles were held; a template's film (template) puts its pictures in the template's own places
    under names of its own (template_pictures). Each of those would be stopped by a promise it
    cannot keep, so none is."""
    rec = film.record()
    if rec.get("round_of") or rec.get("localized") or rec.get("template"):
        return {}
    return _sketch.picture_roles(film.dir)


def _show_these(film):
    """The pictures that must be on screen: the person's own attachments marked "show". A
    project's picture marked "show" is shown as it is when an episode uses it, and an episode
    that does not leaves it out (the site's docs promise that): never required."""
    return sorted(
        n for n, r in held_roles(film).items() if r == "show" and _sketch.UPLOAD_NAME.match(n)
    )


def _whole(film):
    """Whether the film's picture is written: film.js, and for a film made in scenes every
    scene scenes.json lists (the director writes film.js first, the scenes draw later)."""
    if not os.path.exists(film.path("film.js")):
        return False
    if film.mode != "scenes":
        return True
    d, _ = _load(film, "scenes.json")
    sc = d.get("scenes") if isinstance(d, dict) else None
    if not isinstance(sc, list) or not sc:
        return False
    return all(
        isinstance(s, dict)
        and isinstance(s.get("id"), str)
        and os.path.exists(film.path("scenes", s["id"] + ".js"))
        for s in sc
    )


def _roles(film):
    """What the person said a picture is for, held to in the code (film.js and the scenes):
    one marked "Show it as it is" is named there, or the film is not finished; one marked
    "What the place has" never is (any name of it in code is a way onto the screen). A fashion
    film (2026-11-09) marked its portrait "show", the prompt said "no other elements", and
    Claude kept the photo off screen and painted a stranger: the role is the person's word.
    The show check waits for the whole picture (_whole); the scene check does not."""
    held = held_roles(film)
    if not held:
        return []
    named = drawn_pictures(film, comments=False)
    out = []
    if _whole(film):
        out += [
            "%s is marked \"Show it as it is\": put it on screen as it is (SK.image('%s', x, y, "
            "w), framed as a print or a card if it is a photo) -- never repainted, never a "
            "painting's ref. The film is not finished without it" % (n, n)
            for n in _show_these(film)
            if n not in named
        ]
    out += [
        '%s is marked "What the place has": it is never on screen, so the code never names it. '
        "Take it out and write two or three of the things in it into the paintings' prompts" % n
        for n, r in sorted(held.items())
        if r == "scene" and n in named
    ]
    return out


def _style_refs(film, d):
    """paint.json: each picture the person attached marked "How we draw this" is the ref of at
    least one painting (the painter keeps what it sees there), checked when paint.json is saved
    -- before anything is painted. Only for a film that paints, and once it lists a painting."""
    want = sorted(
        n for n, r in held_roles(film).items() if r == "style" and _sketch.UPLOAD_NAME.match(n)
    )
    ims = d.get("images") if isinstance(d, dict) else None
    if not want or not isinstance(ims, list) or not ims or not paint_kinds(film.caps):
        return []
    used = set()
    for im in ims:
        if isinstance(im, dict):
            r = im.get("ref")
            used |= set(r if isinstance(r, list) else [r])
    return [
        'paint.json: %s is marked "How we draw this": paint every painting that shows what it '
        'shows with "ref": "%s" (in a list beside other refs, at most %d); none does yet'
        % (n, n, MAX_REFS)
        for n in want
        if n not in used
    ]


def _scenes_show(film, d):
    """scenes.json: each picture that must be on screen (_show_these) is named in the plan of
    the scene that shows it (its "shows" or "notes"), so the scene's pass is told to draw it --
    a scene's pass sees only its own plan, and a picture no scene was given surfaced only after
    the last scene, a whole film late."""
    sc = d.get("scenes") if isinstance(d, dict) else None
    if not isinstance(sc, list):
        return []
    text = " ".join(
        "%s %s" % (s.get("shows", ""), s.get("notes", "")) for s in sc if isinstance(s, dict)
    )
    return [
        'scenes.json: %s is marked "Show it as it is": name it in the "shows" of the scene that '
        "puts it on screen" % n
        for n in _show_these(film)
        if not re.search(r"\b%s\b" % re.escape(n), text)
    ]


def scene_pictures(film, scene):
    """The note a scene's pass gets for the held pictures its plan names (scenes.scene_message):
    what each is for, so the pass that draws it knows."""
    import library  # noqa: PLC0415 -- library imports this module

    held = held_roles(film)
    text = "%s %s" % (scene.get("shows", ""), scene.get("notes", ""))
    lines = [
        "- %s%s%s"
        % (
            n,
            library.role_line(
                r, bool(paint_kinds(film.caps)), required=bool(_sketch.UPLOAD_NAME.match(n))
            ),
            library.place_line(film, n),
        )
        for n, r in sorted(held.items())
        if re.search(r"\b%s\b" % re.escape(n), text)
    ]
    return (
        ("\n\nPictures this scene's plan names, as the person marked them:\n" + "\n".join(lines))
        if lines
        else ""
    )


def gate(film):
    """Everything wrong in all of Claude's files."""
    out = []
    names = film.editable() + tuple("engine/" + n for n in film.engine_files())
    if os.path.isdir(film.path("scenes")):
        names += tuple("scenes/" + n for n in sorted(os.listdir(film.path("scenes"))))
    for name in names:
        out += problems(film, name)
    return out


# a cue on a word of a narration line, as film code writes it: SK.w(3, 'bus')
CUE = re.compile(r"""\bSK\.w\(\s*(\d+)\s*,\s*(['"])((?:(?!\2)[^\\\n]){1,60})\2""")


def _word(s):
    """A word as the engine matches it (sketch/engine.js SK.w): lower case, no apostrophes,
    letters, digits and $ only."""
    s = str(s).lower().replace("’", "").replace("'", "")
    return "".join(ch for ch in s if ch.isalnum() or ch == "$")


def cue_misses(film):
    """Cues that name a word their line does not say: the engine gives them its fallback (0 s
    unless one is passed), so what hangs on them happens at the start -- silently. Read off
    film.js and the scenes against vo.json's lines; an episode that started from the last one's
    code (episode.py) keeps that one's cues until they are moved. ["line 3: 'bus'"], at most 20."""
    try:
        with open(film.path("vo.json"), encoding="utf-8") as f:
            lines = json.load(f).get("lines") or []
    except (OSError, ValueError, AttributeError):
        return []
    if not lines:
        return []
    said = [{_word(w) for w in str((ln or {}).get("text") or "").split()} for ln in lines]
    code = []
    for rel in ["film.js"] + [
        "scenes/" + n
        for n in (
            sorted(os.listdir(film.path("scenes"))) if os.path.isdir(film.path("scenes")) else []
        )
        if n.endswith(".js")
    ]:
        with (
            contextlib.suppress(OSError, UnicodeDecodeError),
            open(film.path(*rel.split("/")), encoding="utf-8") as f,
        ):
            code.append(f.read())
    out = []
    for m in CUE.finditer("\n".join(code)):
        li, w = int(m.group(1)), m.group(3)
        if li >= len(said) or _word(w) not in said[li]:
            miss = "line %d: '%s'" % (li, w) + ("" if li < len(said) else " (no such line)")
            if miss not in out:
                out.append(miss)
    return out[:20]
