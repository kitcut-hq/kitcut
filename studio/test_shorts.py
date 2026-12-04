#!/usr/bin/env python
"""A film from an idea in a frame of its own, with the narration's words in the picture: what a
YouTube Short needs (film.FRAMES, film.CAPS "captions", sketch/captions.js). No model, no
network, no browser; node runs the caption module against a stub when it is installed. Seconds.

    python studio/test_shorts.py

Covers: a film asked for in 9:16 with captions gets the frame in its manifest, the module in its
engine folder and both in its record; a film asked for as ever is byte for byte the film it was
(no frame, no module, no note, half a second before its first word); a Short speaks at once, keeps
its own opening as the video's first frame, and can be asked for with no music at all (the
manifest's audio.music, the record, the first message, and the pitched cues the mix leaves out);
the first message names the frame and the caption band; the band
film.py tells the writer about is the one captions.js draws in, for every frame; and the cards it
cuts a narration into never hold more words than the frame allows, never leave a last word alone,
and never overlap in time; and a film that is not 16:9 gets no share picture, since that is
composed for 16:9 (thumbs.wide) -- its YouTube options are punches at its own frame, drawn by a
browser, which studio/test_thumbs.py covers.
"""

import os
import re
import sys
import json
import shutil
import subprocess
import tempfile

HOME = tempfile.mkdtemp(prefix="studio-shorts-test-")
os.environ["STUDIO_HOME"] = HOME
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "scripts"))
import _env  # noqa: E402 -- re-execs into .venv; before any 3rd-party import
import _sketchaudio as A  # noqa: E402
import agent  # noqa: E402
import film as films  # noqa: E402
import thumbs  # noqa: E402

FAILED = []


def expect(what, ok, got=None):
    print("  %s %s%s" % ("ok  " if ok else "FAIL", what, "" if ok else " -- got %r" % (got,)))
    if not ok:
        FAILED.append(what)


# what the bundler injects as SK.VO: two lines, word times a quarter of a second apart
LINES = [
    "This week, a model wrote seven hundred and twenty-two mathematics papers.",
    "Nobody asked it to. Mathematicians are still reading them, one by one, and arguing.",
]


def timeline():
    t, lines = 0.5, []
    for text in LINES:
        words = []
        for w in text.split():
            words.append({"text": w, "s": round(t, 3), "e": round(t + 0.2, 3)})
            t += 0.25
        lines.append({"start": words[0]["s"], "end": words[-1]["e"], "words": words})
        t += 0.8
    return {"lines": lines}


STUB = """
const SK = { W: %d, H: %d, clamp: (v) => Math.max(0, Math.min(1, v)), VO: %s, film() { SK._film = {}; } };
globalThis.window = { SK };
require(%s);
console.log(JSON.stringify({ box: SK.captionBox(), cards: SK.captionCards() }));
"""


def module(w, h):
    """sketch/captions.js run by node against a stub of the engine: its band and its cards."""
    src = os.path.join(_env.ROOT, "sketch", "captions.js")
    code = STUB % (w, h, json.dumps(timeline()), json.dumps(src))
    out = subprocess.run(["node", "-e", code], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def empty_bottom(short):
    """motion.ink_gap on frames made here, and the note a tall film's stills carry."""
    import motion  # noqa: PLC0415
    import tools  # noqa: PLC0415
    from PIL import Image, ImageDraw  # noqa: PLC0415

    def frame(path, top, to, strip=None, below=None, grid=True):
        im = Image.new("RGB", (1080, 1920), (17, 17, 39))
        d = ImageDraw.Draw(im)
        if grid:  # a faint ground texture: not a picture
            for x in range(0, 1080, 60):
                d.line([(x, 0), (x, 1920)], fill=(24, 24, 48))
            for y in range(0, 1920, 60):
                d.line([(0, y), (1080, y)], fill=(24, 24, 48))
        box = [140, int(1920 * top), 940, int(1920 * to)]
        d.rectangle(box, fill=(255, 181, 46), outline=(255, 255, 255))
        if below:  # a card under the title line, down towards the bottom edge
            d.rectangle([80, int(1920 * below[0]), 1000, int(1920 * below[1])], fill=(255, 90, 31))
        if strip:  # a thin bar put down near the title line
            d.rectangle([140, int(1920 * strip), 940, int(1920 * strip) + 10], fill=(102, 241, 194))
        im.save(path)

    d = short.path("outputs", "review")
    os.makedirs(d, exist_ok=True)
    frame(os.path.join(d, "001.00.png"), 0.1, 0.6)  # a stack pinned to the top over empty ground
    frame(os.path.join(d, "002.00.png"), 0.1, 0.95)  # a scene down to the bottom
    frame(os.path.join(d, "003.00.png"), 0.1, 0.72, below=(0.74, 0.95))  # words, a card below
    frame(os.path.join(d, "004.00.png"), 0.3, 0.62)  # a block centred in the middle
    frame(os.path.join(d, "005.00.png"), 0.1, 0.45, strip=0.72)  # words high over a thin strip
    a, b = motion.ink_gap(os.path.join(d, "001.00.png"), 0.057, 0.8)
    expect(
        "the empty band under a stack is measured",
        abs(a - 0.6) < 0.02 and abs(b - 0.8) < 0.01,
        (a, b),
    )
    a, b = motion.ink_gap(os.path.join(d, "002.00.png"), 0.057, 0.8)
    expect("and a frame drawn down to the bottom has only its top margin", b - a < 0.05, (a, b))
    t = tools.Tools(short, None, lambda e: None)
    said = t.unspread([1.0, 2.0, 3.0, 4.0, 5.0])
    expect(
        "a tall film's stills name the stack pinned to the top, the block in the middle and "
        "the words over a thin strip",
        all("%d s (empty from y" % n in said for n in (1, 4, 5)) and "the type never grows" in said,
        said,
    )
    expect(
        "and not the one drawn down, nor words to the title line over a card to the bottom",
        "2 s" not in said and "3 s" not in said,
        said,
    )
    t.round = 1
    expect("a round on a finished film is not told to lay it out again", t.unspread([1.0]) == "")


def main():
    _env.utf8_stdio()
    print("a film asked for as a Short")
    short = films.Film.create(
        "the week in AI", 30, "collage", client="t", frame="9:16", captions=True
    )
    with open(short.manifest, encoding="utf-8") as f:
        m = json.load(f)
    rec = short.record()
    expect("its manifest is 1080x1920", m.get("frame") == [1080, 1920], m.get("frame"))
    expect(
        "and loads the captions module", "captions" in (m.get("modules") or []), m.get("modules")
    )
    expect("which is in its engine folder", os.path.exists(short.path("engine", "captions.js")))
    expect(
        "its record says so",
        rec.get("frame") == "9:16" and "captions" in rec.get("caps"),
        (rec.get("frame"), rec.get("caps")),
    )
    first = agent.first_record(short, "web", "t")
    expect(
        "and so does the run the site reads",
        first.get("frame") == "9:16" and first.get("captions") == "burned",
        (first.get("frame"), first.get("captions")),
    )
    note = films.frame_note(short)
    caps = films.caption_note(short)
    x0, y0, x1, y1 = films.caption_band(1080, 1920)
    expect("the first message names the frame", "1080x1920" in note and "vertical" in note)
    expect(
        "the band the captions take, in world units, is told with the narration",
        "x %d to %d, y %d to %d" % (x0 - 540, x1 - 540, y0 - 960, y1 - 960) in caps,
        caps[-400:],
    )
    expect(
        "the band is clear of what a phone covers", y1 < 1920 * (1 - 0.2) and x1 < 1080, (y1, x1)
    )
    expect("and the whole frame note is in the first message", note in agent.ask(short))
    expect(
        "but not the band: a film with no narration has no captions to keep clear",
        "captions into the picture" not in agent.ask(short) and "caption" not in note,
        note[-600:],
    )
    expect(
        "a Short is full by default, and only the person's idea asks otherwise",
        "By default every scene uses the whole tall frame, top to bottom" in note
        and "from the top safe line, y -850, to the bottom edge, y 900" in note
        and "balanced on the frame's middle, y 0" in note
        and "What must be read stays above the phone's title line, y 576" in note
        and "no empty band taller than about 300" in note
        and "never a thin strip" in note
        and "no line set larger than 160 px" in note
        and "the type never does" in note
        and not re.search(r"\blarge\b", note)  # never "large below them": it scaled the type up
        and "Only the person's idea can ask for another layout" in note,
        note[:1200],
    )
    expect(
        "the picture goes on under the card; only Claude's own words keep out of it",
        "goes on under the card" in caps
        and "spreads down to the band's top, y %d" % (y0 - 960) in caps
        and "that matters" not in caps,
        caps,
    )
    expect(
        "a film without captions is told of no band",
        films.caption_note(
            films.Film.create("the week in AI", 30, "drawn", client="t", frame="9:16")
        )
        == "",
    )
    empty_bottom(short)
    with open(short.path("vo.json"), encoding="utf-8") as f:
        lead = json.load(f).get("lead")
    expect("it speaks at once", lead == films.TALL_LEAD, lead)
    expect("and its pins keep it so", short.vo_pins().get("lead") == films.TALL_LEAD)
    expect("its own opening is the video's first frame", m.get("cover") is False, m.get("cover"))
    expect(
        "the first message says both",
        "%g s in" % films.TALL_LEAD in note and "frame 0" in note,
        note[:900],
    )
    expect(
        "and it has music, nobody having said otherwise",
        "music" not in rec and "music" not in m["audio"] and "no music" not in note,
    )

    print("a Short with no music")
    quiet = films.Film.create(
        "the week in AI", 30, "collage", client="t", frame="9:16", captions=True, music=False
    )
    with open(quiet.manifest, encoding="utf-8") as f:
        qa = json.load(f)["audio"]
    expect(
        "its manifest says so, and keeps the rest of its sound",
        qa.get("music") is False and qa.get("score") == m["audio"].get("score"),
        qa,
    )
    expect(
        "so do its record and the run the site reads",
        quiet.record().get("music") == "none"
        and agent.first_record(quiet, "web", "t").get("music") == "none",
    )
    expect("and the first message", "This film has no music" in films.frame_note(quiet))
    expect(
        "the pitched cues it names are the ones the mix leaves out",
        films.TONAL_FX == A.TONAL_FX
        and all('"%s"' % n in films.frame_note(quiet) for n in A.TONAL_FX),
        (films.TONAL_FX, A.TONAL_FX),
    )

    print("a film asked for as ever")
    wide = films.Film.create("the week in AI", 30, "collage", client="t")
    with open(wide.manifest, encoding="utf-8") as f:
        m = json.load(f)
    expect("has no frame in its manifest", "frame" not in m, m.get("frame"))
    expect("no captions module", "captions" not in (m.get("modules") or []), m.get("modules"))
    expect("no frame in its record", "frame" not in wide.record(), wide.record().get("frame"))
    expect("and no note", films.frame_note(wide) == "")
    with open(wide.path("vo.json"), encoding="utf-8") as f:
        lead = json.load(f).get("lead")
    expect(
        "it waits half a second before its first word, as ever",
        lead == films.VO_PINNED["lead"] == wide.vo_pins().get("lead"),
        lead,
    )
    expect("and its cover is the renderer's to choose", "cover" not in m, m.get("cover"))
    odd = films.Film.create("the week in AI", 30, "drawn", client="t", frame="4:3")
    expect("a frame the studio does not make is 16:9", "frame" not in odd.record())
    expect(
        "the look's prompt is the same with captions as without",
        agent.system_prompt("collage", short.caps) == agent.system_prompt("collage", wide.caps),
    )

    print("thumbnails")
    expect("a 16:9 film is one a thumbnail is composed for", thumbs.wide(wide))
    expect("a tall one is not", not thumbs.wide(short))
    rec = thumbs.make_now(short, "share", {"key": "k1", "thumbnails": [{"at": 1.0}]}, want=2)
    expect("so it gets no share picture (and no browser is started)", rec.get("options") == [], rec)
    expect(
        "which is told as a finished draft with none, at the film's own frame",
        thumbs.public(thumbs.saved(short, "share", "k1"))
        == {"state": "done", "v": "k1-%s" % rec["design"], "frame": [1080, 1920], "options": []},
        thumbs.public(thumbs.saved(short, "share", "k1")),
    )

    print("the caption module")
    if not shutil.which("node"):
        print("  skipped: node is not installed")
    for name, (w, h) in films.FRAMES.items() if shutil.which("node") else ():
        got = module(w, h)
        expect(
            "%s: the band film.py names is the one it draws in" % name,
            tuple(got["box"]) == films.caption_band(w, h),
            (got["box"], films.caption_band(w, h)),
        )
        cards = got["cards"]
        most = {"9:16": 4, "1:1": 5, "16:9": 8}[name]
        said = " ".join(c["text"] for c in cards)
        expect("%s: every word is on a card, in order" % name, said == " ".join(LINES), said)
        expect(
            "%s: no card holds more than %d words (one more to keep a last word company)"
            % (name, most),
            all(len(c["text"].split()) <= most + 1 for c in cards),
            [c["text"] for c in cards],
        )
        expect(
            "%s: no cards overlap" % name,
            all(a["e"] <= b["s"] + 1e-9 for a, b in zip(cards, cards[1:], strict=False)),
            [(c["s"], c["e"]) for c in cards],
        )
        expect(
            "%s: a sentence ends its card" % name,
            all(c["text"].endswith(".") for c in cards if "." in c["text"]),
            [c["text"] for c in cards],
        )
    shutil.rmtree(HOME, ignore_errors=True)
    print("\n%s" % ("FAILED: %s" % "; ".join(FAILED) if FAILED else "all passed"))
    sys.exit(1 if FAILED else 0)


if __name__ == "__main__":
    main()
