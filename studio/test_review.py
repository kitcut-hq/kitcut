#!/usr/bin/env python
"""A film's own motion check and the reader that looks at it before it is called done, checked
without Claude: python studio/test_review.py

    the sheets     the whole film a frame a second, in the film's own shape, with the words said
    the strips     the times of a close look stay inside the film
    the events     what motion.events() reads from a probe report: the same character twice, a
                   body cut by what it is inside, into a thing, squashed through flat, a colour
                   over the whole frame -- and what it leaves alone (furniture, a held squash)
    the framing    what the edge cuts, words over a face, headroom, walking room, the shot list's
                   sizes against the frame's, and a [meant] shot setting its framing aside
    the probe      sketch/probe.js in a real browser, on a small film that does each of those
    the reader     its answer made safe (kinds, times as printed, sentences), which moments get a
                   close-up, what a second reading may drop, two calls with the pictures in order

About fifteen seconds; the probe is the browser's.
"""

import os
import sys
import json
import asyncio
import tempfile
import subprocess

HOME = tempfile.mkdtemp(prefix="studio-test-")
os.environ["STUDIO_HOME"] = HOME
HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import agent  # noqa: E402, F401 -- imports _env first
import motion  # noqa: E402
import review  # noqa: E402
import sched  # noqa: E402
import shots  # noqa: E402
import tools  # noqa: E402
import validate  # noqa: E402

import film as films  # noqa: E402

bad = []


def expect(name, ok, detail=""):
    print(
        "%s  %s%s"
        % ("ok  " if ok else "FAIL", name, ("  -- " + str(detail)) if detail and not ok else "")
    )
    if not ok:
        bad.append(name)


# ------------------------------------------------------------------ a probe report made by hand
def report(frames, keys, step=0.1):
    return {"step": step, "w": 1920, "h": 1080, "keys": keys, "frames": frames}


def scope(k, x0, y0, x1, y1, an=1.0, cut=0.0, clipped=0, parent=-1, ov=0, alpha=1.0):
    return [k, x0, y0, x1, y1, 100, an, an, cut, clipped, alpha, ov, parent]


KEYS = ["room.draw", "cat.sit", "cat.walk", "box.draw", "room.sofa"]
ROOM, SOFA = scope(0, -200, -200, 1200, 1200), scope(4, 100, 600, 400, 800)


def film(fn, n=100, veil=None):
    """n frames a tenth of a second apart; fn(i) -> the scopes besides the room and its sofa."""
    return report(
        [
            {"t": i / 10, "cam": [1, 0, 0], "v": veil(i) if veil else 0, "s": [ROOM, SOFA, *fn(i)]}
            for i in range(n)
        ],
        KEYS,
    )


def kinds(ev):
    return sorted({e["kind"] for e in ev})


def main():
    from PIL import Image, ImageDraw  # noqa: PLC0415

    # ---- the sheets
    for shape, cols in (((1920, 1080), 4), ((1080, 1080), 5), ((1080, 1920), 7)):
        d = os.path.join(HOME, "frames-%dx%d" % shape)
        os.makedirs(d)
        for i in range(90):  # 45 s at two frames a second
            im = Image.new("RGB", (shape[0] // 4, shape[1] // 4), "#f7f2e7")
            ImageDraw.Draw(im).rectangle((10 + i, 20, 60 + i, 70), fill="#c2592a")
            im.save(os.path.join(d, "%06.2f.png" % (i / 2)))
        said = [(0.5, 1.2, "Привіт,"), (1.2, 2.4, "world."), (30.0, 31.0, "Later.")]
        got = motion.sheets(d, os.path.join(HOME, "out-%dx%d" % shape), said)
        with Image.open(got[0]) as im:
            size = im.size
        cell = (motion.SHEET_W - 6 * (cols - 1)) // cols
        rows = -(-min(len(range(45)), motion.SHEET_PER) // cols)
        want_h = 34 + rows * (round(cell * shape[1] / shape[0]) + 50 + 6)
        expect(
            "sheets, %dx%d: 45 whole seconds on %d sheets of %d, cells in the film's shape"
            % (shape[0], shape[1], len(got), motion.SHEET_PER),
            len(got) == 3 and size == (motion.SHEET_W, want_h),
            (len(got), size, want_h),
        )
    again = motion.sheets(d, os.path.join(HOME, "out-%dx%d" % shape), [], span=(10, 20))
    left = [f for f in os.listdir(os.path.join(HOME, "out-%dx%d" % shape)) if f.startswith("film-")]
    expect(
        "sheets: a scene's stretch only, and the film's old sheets are gone",
        len(again) == 1 and left == ["film-01.jpg"],
        left,
    )
    expect(
        "spoken: a line without word times is said over its whole span",
        motion.spoken(os.devnull) == []
        and _spoken({"lines": [{"text": "Hello there", "start": 1, "end": 2}]})
        == [(1.0, 2.0, "Hello there")],
    )

    # ---- the strips
    a, b, c = (
        tools.strip_times(10, 0, 120),
        tools.strip_times(0.1, 0, 120),
        tools.strip_times(119.9, 0, 119.98),
    )
    expect(
        "strip: eight frames a tenth apart, the moment among the first, inside the film",
        a == [9.7, 9.8, 9.9, 10.0, 10.1, 10.2, 10.3, 10.4]
        and b[0] == 0
        and len(b) == 8
        and c[-1] <= 119.98
        and len(c) == 8,
        (a, b, c),
    )

    # ---- the events
    still = lambda i: [scope(1, 500, 500, 600, 700)]  # noqa: E731
    expect(
        "events: a room, a sofa and a cat who sits all film long are nobody's glitch",
        motion.events(film(still)) == [],
        motion.events(film(still)),
    )

    def twice(i):  # she walks; for half a second she also sits where she is going
        out = [scope(2, 200 + 5 * i, 500, 300 + 5 * i, 700)] if i < 55 else []
        return out + ([scope(1, 800, 500, 900, 700)] if i >= 50 else [])

    ev = motion.events(film(twice))
    expect(
        "events: the same cat in two places for half a second is a double, at its time",
        kinds(ev) == ["double"] and abs(ev[0]["t0"] - 5.0) < 0.11 and abs(ev[0]["t1"] - 5.4) < 0.11,
        ev,
    )

    def mirror(i):  # she walks past a second one that is there for most of the film
        return [
            scope(2, 200 + 5 * i, 500, 300 + 5 * i, 700),
            *([scope(1, 800, 500, 900, 700)] if i >= 20 else []),
        ]

    expect(
        "events: two of them together for most of the film are meant",
        "double" not in kinds(motion.events(film(mirror))),
        motion.events(film(mirror)),
    )

    def boxed(i):  # she walks to a box and is inside it, cut by its opening
        box = scope(3, 700, 500, 900, 700)
        if i < 40:
            return [box, scope(2, 300 + 9 * i, 500, 400 + 9 * i, 700)]
        return [box, scope(2, 690, 500, 790, 700, cut=0.55 if i < 70 else 0.1, clipped=1, parent=3)]

    ev = motion.events(film(boxed))
    expect(
        "events: into the box, and cut by its edge while more than a third of her is hidden",
        kinds(ev) == ["cut", "into"]
        and any(
            e["kind"] == "cut" and abs(e["t0"] - 4.0) < 0.11 and abs(e["t1"] - 6.9) < 0.11
            for e in ev
        )
        and "box" in next(e["text"] for e in ev if e["kind"] == "into"),
        ev,
    )

    def flip(i):  # she walks, and turns round by being scaled through flat
        an = 1.0 if i < 50 or i > 56 else abs(1 - (i - 50) / 3)
        return [scope(2, 200 + 5 * i, 500, 300 + 5 * i, 700, an=max(0.02, an))]

    ev = motion.events(film(flip))
    expect(
        "events: flipped through flat is a sliver, once",
        kinds(ev) == ["sliver"] and len(ev) == 1 and 5.0 <= ev[0]["t0"] <= 5.3,
        ev,
    )
    flat = lambda i: [
        scope(2, 200 + 5 * i, 500, 300 + 5 * i, 700),
        scope(1, 600, 720, 900, 760, an=0.2),
    ]  # noqa: E731
    expect(
        "events: a squash that is held (her shadow on the floor) is left alone",
        motion.events(film(flat)) == [],
        motion.events(film(flat)),
    )
    ev = motion.events(
        film(still, veil=lambda i: 0.2 if i < 40 else min(0.54, 0.2 + 0.017 * (i - 40)))
    )
    expect(
        "events: a colour laid over the frame and rising is a wash; a steady texture is not",
        kinds(ev) == ["wash"] and motion.events(film(still, veil=lambda i: 0.2)) == [],
        ev,
    )

    # ---- the camera: a cut to almost the same shot, and a still conversation cut on every line
    def shot(n, cam, cats=lambda i: ((960, 600), (1600, 600))):
        """n frames; cam(i) -> (world x, y, zoom) at the frame's centre; cats(i) -> where the
        cat and the dog sit in the world. Their boxes are drawn through that camera."""
        frames = []
        for i in range(n):
            cx, cy, z = cam(i)
            tx, ty = 960 - cx * z, 540 - cy * z
            ss = [scope(0, -200, -200, 1200, 1200)]
            for k, (wx, wy) in zip((1, 2), cats(i), strict=True):
                x0, y0 = (wx - 50) * z + tx, (wy - 100) * z + ty
                x1, y1 = (wx + 50) * z + tx, (wy + 100) * z + ty
                ss.append(scope(k, x0 / 1.92, y0 / 1.08, x1 / 1.92, y1 / 1.08))
            frames.append({"t": i / 10, "cam": [z, tx, ty], "v": 0, "s": ss})
        return report(frames, ["room.draw", "cat.sit", "dog.sit"])

    ev = motion.events(shot(100, lambda i: (960, 540, 2.0) if i < 50 else (1010, 560, 2.2)))
    expect(
        "camera: a cut to the same cat a little closer and over is a reframe (a jump cut)",
        kinds(ev) == ["reframe"] and ev[0]["t1"] == 5.0,
        ev,
    )
    ease = lambda i: 2.0 * 1.3 ** min(1, max(0, (i - 30) / 30)) ** 2  # noqa: E731
    expect(
        "camera: a push in over three seconds is a move, not a jump cut",
        motion.events(shot(100, lambda i: (960, 540, ease(i)))) == [],
        motion.events(shot(100, lambda i: (960, 540, ease(i)))),
    )
    expect(
        "camera: a cut from the cat to the dog is a cut, not a reframe",
        motion.events(shot(100, lambda i: (960, 540, 2.0) if i < 50 else (1600, 540, 2.0))) == [],
        motion.events(shot(100, lambda i: (960, 540, 2.0) if i < 50 else (1600, 540, 2.0))),
    )
    back = lambda every: lambda i: (960 if (i // every) % 2 == 0 else 1600, 540, 2.0)  # noqa: E731
    ev = motion.events(shot(200, back(15)))
    expect(
        "camera: a still conversation cut every 1.5 s is choppy, told once",
        kinds(ev) == ["choppy"] and len(ev) == 1,
        ev,
    )
    expect(
        "camera: the same conversation with a shot every 4 s is left alone",
        motion.events(shot(400, back(40))) == [],
        motion.events(shot(400, back(40))),
    )
    run = lambda i: ((960 + 40 * i, 600), (1600 + 40 * i, 600))  # noqa: E731
    chase = lambda i: (960 + 40 * i if (i // 15) % 2 == 0 else 1600 + 40 * i, 540, 2.0)  # noqa: E731
    expect(
        "camera: a chase cut every 1.5 s, the two of them running, is left alone",
        "choppy" not in kinds(motion.events(shot(200, chase, run))),
        motion.events(shot(200, chase, run)),
    )

    # ---- a figure in two pieces, and words set small (probe.js's `g` and `x`)
    def marked(g=None, x=None, n=60):
        r = film(still, n=n)
        for i, f in enumerate(r["frames"]):
            if g and g(i):
                f["g"] = g(i)
            if x and x(i):
                f["x"] = x(i)
        return r

    split = [[400, 500, 480, 800, 40, -1]]
    ev = motion.events(marked(g=lambda i: split if 10 <= i < 40 else None))
    expect(
        "events: a figure drawn in two pieces for three seconds is apart, and where",
        kinds(ev) == ["apart"]
        and ev[0]["t0"] == 1.0
        and ev[0]["who"] == "a figure"
        and "two pieces" in ev[0]["text"]
        and "gap of 4%" in ev[0]["text"],
        ev,
    )
    expect(
        "events: ... for half a second it is a boiling line, and nobody's glitch",
        motion.events(marked(g=lambda i: split if 10 <= i < 15 else None)) == [],
    )
    ev = motion.events(marked(g=lambda i: [[400, 500, 480, 800, 40, 1]] if i >= 10 else None))
    expect("events: a cast member in two pieces is named", [e["who"] for e in ev] == ["cat"], ev)
    words = [
        [100, 100, 400, 130, 26, "Why are you not home yet?"],
        [100, 200, 400, 250, 41, "Where are you?"],
    ]
    ev = motion.events(marked(x=lambda i: words if i >= 20 else None))
    expect(
        "events: words under a thirtieth of the frame for seconds are small; bigger ones are not",
        kinds(ev) == ["small"] and ev[0]["who"].startswith("Why are") and "28 px" in ev[0]["text"],
        ev,
    )
    expect(
        "events: ... and words that flash by are not there to be read",
        motion.events(marked(x=lambda i: words if 20 <= i < 30 else None)) == [],
    )

    # ---- a page shown small (probe.js's `p`): the ranking card of the Anthropic pilot
    def paged(p, n=60):
        r = film(still, n=n)
        r["pics"] = ["upload4", "upload5"]
        for i, f in enumerate(r["frames"]):
            if p(i):
                f["p"] = p(i)
        return r

    ev = motion.events(paged(lambda i: [[330, 300, 670, 620, 0]] if i >= 10 else None))
    expect(
        "events: a page a third of the frame wide for seconds is small, and named",
        kinds(ev) == ["small"]
        and ev[0]["who"] == "upload4"
        and "34% of the frame" in ev[0]["text"],
        ev,
    )
    expect(
        "events: ... a page that fills the frame is not",
        motion.events(paged(lambda i: [[20, 80, 980, 900, 0]] if i >= 10 else None)) == [],
    )
    expect(
        "events: ... nor one beside a bigger page, nor one that flashes by",
        motion.events(paged(lambda i: [[0, 0, 300, 300, 1], [300, 50, 990, 950, 0]]))
        == motion.events(paged(lambda i: [[330, 300, 670, 620, 0]] if 10 <= i < 25 else None))
        == [],
    )
    expect(
        "the gate: the fix turn takes the musts, then three of the small things, in order",
        [
            f["what"]
            for f in review.to_fix(
                [
                    {"t0": 9, "kind": "text", "must": False, "what": "c"},
                    {"t0": 5, "kind": "apart", "must": True, "what": "a"},
                    {"t0": 7, "kind": "idle", "must": False, "what": "x"},
                    {"t0": 6, "kind": "float", "must": False, "what": "b"},
                    {"t0": 8, "kind": "cutoff", "must": False, "what": "y"},
                ]
            )
        ]
        == ["a", "b", "c"]
        and review.fix_s([1]) == review.FIX_S
        and review.fix_s([1] * 4) == review.FIX_S + 2 * review.FIX_MORE_S
        and review.fix_s([1] * 40) == review.FIX_MAX_S,
    )

    ev = [
        {"t0": 74.0, "t1": 82.5, "kind": "apart", "who": "a figure", "text": "a figure is in two"},
        {"t0": 90.0, "t1": 91.5, "kind": "apart", "who": "a figure", "text": "briefly"},
        {"t0": 10.0, "t1": 30.0, "kind": "small", "who": "x", "text": "small words"},
    ]
    got = review.measured([], ev)
    expect(
        "the gate: a gap the code measured for seconds is a must the reader need not have seen",
        [(f["t0"], f["kind"], f["must"]) for f in got] == [(74.0, "apart", True)]
        and got[0]["what"].startswith("Measured in the drawing code")
        and review.measured([{"kind": "apart", "t0": 75, "t1": 76}], ev) == [],
        got,
    )

    # ---- what the frame's edge cuts (probe.js's `e`, and the cast's boxes): umbrella, 2026-12-02
    def edged(e, n=40, cast=None):
        r = film(cast or still, n=n)
        for i, f in enumerate(r["frames"]):
            if e(i):
                f["e"] = e(i)
        return r

    def edge_texts(r):
        return [x["text"] for x in motion.events(r) if x["kind"] == "edge"]

    got = edge_texts(edged(lambda i: [["w", -40, 60, 260, 120, "MARKET DAY"]]))
    expect(
        "edges: words cut by the frame for seconds, at any size, are an edge, and which edge",
        len(got) == 1 and "'MARKET DAY'" in got[0] and "left edge" in got[0],
        got,
    )
    got = edge_texts(edged(lambda i: [["p", 600, 300, 760, 1240, "girl"]]))
    expect(
        "edges: a standing picture cut by the bottom with most of it in is cut through the legs",
        len(got) == 1 and "the picture girl is cut through the legs by the bottom edge" in got[0],
        got,
    )
    got = edge_texts(edged(lambda i: [["p", -270, 300, 30, 600, "lamp"], ["p", 900, 300, 1010, 450, "tram"]]))
    expect(
        "edges: a sliver of a thing at an edge, and a thing nicked by one",
        len(got) == 2 and any("only a sliver of the picture lamp" in t for t in got)
        and any("the picture tram is cut by the right edge of the frame by a little" in t for t in got),
        got,
    )
    expect(
        "edges: ... but not a backdrop, a thing cut boldly, a girl seen to the chest, nor a "
        "word passing through the edge in a move",
        edge_texts(
            edged(
                lambda i: [
                    ["p", -300, -200, 1300, 1200, "street"],
                    ["p", 700, 300, 1150, 600, "tram"],
                    ["p", 600, 300, 800, 1700, "girl"],
                    *([["w", -40, 60, 260, 120, "ON THE WAY"]] if i < 8 else []),
                ]
            )
        )
        == [],
    )
    legs = lambda i: [scope(1, 500, 400, 600, 1150)]  # noqa: E731 -- a cat, her feet off the frame
    got = edge_texts(edged(lambda i: None, cast=legs))
    expect(
        "edges: a character drawn in code, cut through the legs, is named",
        len(got) == 1 and got[0].startswith("cat is cut through the legs"),
        got,
    )
    ev = [
        {"t0": 12.0, "t1": 15.0, "kind": "edge", "who": "MARKET DAY", "text": "the words 'MARKET DAY' are cut by the left edge of the frame from 0:12 to 0:15: words are never cut"},
        {"t0": 20.0, "t1": 21.0, "kind": "edge", "who": "tram", "text": "briefly: x"},
    ]
    got = review.measured([], ev)
    expect(
        "the gate: an edge measured for seconds goes to the fix turn after the musts, said as measured",
        [(f["t0"], f["kind"], f["must"]) for f in got] == [(12.0, "cutoff", False)]
        and got[0]["what"].startswith("Measured in the drawing code: the words")
        and got[0]["fix"] == "Words are never cut."
        and [f["what"] for f in review.to_fix(got + [{"t0": 30, "kind": "cutoff", "must": False, "what": "judged"}])]
        == [got[0]["what"]],
        got,
    )
    mine = [{"t0": 12.5, "t1": 14.0, "kind": "cutoff", "must": False, "what": "the sign is sliced"}]
    expect(
        "the gate: ... and where the reader called the same edge a cutoff, its own words go instead",
        review.measured(mine, ev) == []
        and [f["what"] for f in review.to_fix(mine)] == ["the sign is sliced"],
        mine,
    )

    # ---- a camera move faster than the film (probe.js `cam`, `sh`, `d`): star's push at 0:21
    def moved(z, n=60, sh=None, d=None):
        r = film(still, n=n)
        for i, f in enumerate(r["frames"]):
            s = z(f["t"])
            f["cam"] = [s, round(960 - 300 * s), round(540 - 100 * s)]  # the view on (300, 100)
            if sh:
                f["sh"] = sh(f["t"])
            if d and d(f["t"]):
                f["d"] = 1
        return r

    def ramp(t0, t1, a=1.18, b=2.6):
        return lambda t: a * (b / a) ** min(1.0, max(0.0, (t - t0) / (t1 - t0)))

    got = [e for e in motion.events(moved(ramp(2.0, 2.6))) if e["kind"] == "fast"]
    expect(
        "fast: a push that more than doubles the picture in 0.6 s is told, when and how much",
        len(got) == 1 and got[0]["text"].startswith("the camera makes a push in")
        and 1.6 <= got[0]["t0"] <= 2.1 and "1.18 to 2.6" in got[0]["text"],
        got,
    )
    expect(
        "fast: ... but not the same push over three seconds, nor a cut, nor a dissolve",
        [e for e in motion.events(moved(ramp(1.0, 4.0))) if e["kind"] == "fast"] == []
        and [e for e in motion.events(moved(ramp(2.0, 2.05), sh=lambda t: 0 if t < 2.05 else 2.05)) if e["kind"] == "fast"] == []
        and [e for e in motion.events(moved(ramp(2.0, 2.6), d=lambda t: 1.8 <= t <= 2.8)) if e["kind"] == "fast"] == [],
    )
    fast = [{"t0": 21.3, "t1": 21.9, "kind": "fast", "who": "the camera", "text": "the camera makes a push in in 0.6 s -- unless this moment is action, give it two or three seconds"}]
    got = review.measured([], fast)
    expect(
        "the gate: a fast move goes to the fix turn as a camera finding, unless the reader saw it",
        [(f["kind"], f["must"]) for f in got] == [("camera", False)]
        and [f["what"] for f in review.to_fix(got)] == [got[0]["what"]]
        and review.measured([{"kind": "camera", "t0": 21.0, "t1": 21.5, "must": False}], fast) == [],
        got,
    )

    # ---- words over a face (probe.js `tx`): the face to the fix turn, the body to the author
    def worded(tx, n=40, cast=None, cap=None):
        r = film(cast or tall, n=n)
        for i, f in enumerate(r["frames"]):
            if tx(i):
                f["tx"] = tx(i)
        if cap:
            r["cap"] = cap
        return r

    def over(r, kind="overtext"):
        return [x for x in motion.events(r) if x["kind"] == kind]

    tall = lambda i: [scope(1, 400, 200, 600, 800)]  # noqa: E731 -- a cat standing, her head at 200-380
    got = over(worded(lambda i: [[450, 250, 560, 300, "HELLO", -1]]), "text")
    expect(
        "overtext: words over the top of a figure the cast draws for seconds are told, by name and words, "
        "as where its head would be -- a guess, so to the author only (text), never as a face",
        len(got) == 1 and got[0]["who"] == "cat" and "'HELLO'" in got[0]["text"]
        and "over the top of cat, where its head would be" in got[0]["text"]
        and over(worded(lambda i: [[450, 250, 560, 300, "HELLO", -1]])) == [],
        got,
    )
    body = worded(lambda i: [[450, 600, 560, 650, "HELLO", -1]])
    expect(
        "overtext: ... the same words over her legs are told to the author as text, not as a face",
        over(body) == [] and len(over(body, "text")) == 1,
        motion.events(body),
    )
    expect(
        "overtext: ... and a caption under her, words passing over her face for half a second, the "
        "narration's own captions, her own label and a sound word beside her face are all quiet",
        over(worded(lambda i: [[400, 850, 600, 900, "HELLO", -1]])) == []
        and over(worded(lambda i: [[450, 250, 560, 300, "HELLO", -1]] if 10 <= i < 15 else None)) == []
        and over(worded(lambda i: [[450, 250, 560, 300, "HELLO", -1]], cap=[150, 200, 850, 400])) == []
        and over(worded(lambda i: [[450, 250, 560, 300, "HELLO", 1]])) == []
        and over(worded(lambda i: [[560, 250, 700, 300, "lick", -1]])) == [],
    )
    pic = lambda i: [scope(1, 100, 100, 150, 150)]  # noqa: E731 -- a small cat, far from the words
    got = over(
        worded(
            lambda i: [[450, 250, 560, 300, "HELLO", -1]],
            cast=pic,
        )
    )
    expect("overtext: no figure under the words: quiet", got == [], got)
    r = worded(lambda i: [[450, 250, 560, 300, "HELLO", -1]], cast=pic)
    for f in r["frames"]:
        f["im"] = [[420, 200, 600, 800, "girl"]]
    got = over(r, "text")
    expect(
        "overtext: ... but a cut-out picture standing tall under them is a figure too",
        len(got) == 1 and "the top of the picture girl" in got[0]["text"],
        got,
    )
    def acted(tx, fg):  # an actor the engine draws for the film's own code (probe.js `fg`)
        r = worded(tx, cast=pic)
        for f in r["frames"]:
            f["fg"] = [fg]
        return r

    mia = [300, 150, 600, 950, 380, 150, 520, 330, "mia"]  # her head where the pack says it is
    got = over(acted(lambda i: [[400, 200, 500, 260, "HELLO", -1]], mia))
    expect(
        "overtext: an actor the engine draws is a figure, by her name, and her head is where the pack says",
        len(got) == 1 and "over the face of mia" in got[0]["text"]
        and over(acted(lambda i: [[530, 200, 600, 260, "HELLO", -1]], mia)) == []
        and over(acted(lambda i: [[390, 305, 510, 345, "Mia Lane", -1]], mia)) == [],
        got,
    )
    expect(
        "headroom: ... and is measured like a drawn one",
        [x["who"] for x in motion.events(acted(lambda i: None, [300, 3, 600, 950, -1, -1, -1, -1, "mia"])) if x["kind"] == "headroom"]
        == ["mia"],
    )
    glow = lambda i: [scope(1, 100, 200, 900, 800) + [[420, 200, 580, 800]]]  # noqa: E731 -- a cat in a wide glow
    expect(
        "overtext: a figure is measured round its opaque marks, not its glow",
        over(worded(lambda i: [[150, 250, 260, 300, "HELLO", -1]], cast=glow), "text") == []
        and len(over(worded(lambda i: [[450, 250, 560, 300, "HELLO", -1]], cast=glow), "text")) == 1,
    )
    r = worded(lambda i: [[450, 250, 560, 300, "HELLO", -1]], cast=pic)
    r["pics"] = ["upload1"]
    for f in r["frames"]:
        f["im"] = [[420, 200, 600, 800, "upload1"]]
    expect("overtext: ... and a page (a phone's screenshot) is not a figure", over(r) == [])
    band = lambda i: [scope(1, 50, 100, 950, 250)]  # noqa: E731 -- a cast call as wide as the sky
    r = worded(lambda i: [[450, 120, 560, 160, "THE END", -1]], cast=band)
    expect(
        "overtext: a box many times wider than tall has no head where a figure's would be (siq2kd)",
        over(r) == [] and len(over(r, "text")) == 1,
        motion.events(r),
    )

    # ... a face found in one of the film's own pictures (report.faces, put on the frame by `pp`)
    def painted(tx, pp=None, faces=None):
        r = worded(tx, cast=pic)
        r["faces"] = {"shock": [[400, 300, 600, 600, 0.9]]} if faces is None else faces
        for f in r["frames"]:
            f["pp"] = [pp or [0, 0, 1000, 1000, 0, 0, 1000, 1000, 0, 0, 1000, 1000, "shock", 1]]
        return r

    title = lambda i: [[420, 380, 580, 440, "SHE BOUGHT", -1, 2]]  # noqa: E731 -- across her eyes
    got = over(painted(title))
    expect(
        "overtext: a face in a painting under a title is told: the picture, and where on the frame",
        len(got) == 1 and got[0]["who"] == "a face in the picture shock"
        and "'SHE BOUGHT' sit over a face in the picture shock (in the middle of the frame)" in got[0]["text"],
        got,
    )
    expect(
        "overtext: ... through the camera's zoom and the part of the picture drawn, and a long banner "
        "across the face though its middle is not on it",
        len(over(painted(title, pp=[-500, -500, 1500, 1500, 0, 0, 1000, 1000, 0, 0, 1000, 1000, "shock", 1]))) == 1
        and len(over(painted(lambda i: [[450, 380, 550, 440, "SHE", -1, 2]], pp=[0, 0, 1000, 1000, 0, 0, 1000, 1000, 300, 0, 700, 1000, "shock", 1]))) == 1
        and len(over(painted(lambda i: [[0, 400, 500, 600, "OH MY GOODNESS", -1, 2]]))) == 1,
    )
    expect(
        "overtext: ... but not words over her hair, nor words drawn before the painting (under it), nor a "
        "face mostly cut off by the picture's frame, nor a picture with no face found",
        over(painted(lambda i: [[420, 200, 580, 280, "SHE BOUGHT", -1, 2]])) == []
        and over(painted(lambda i: [[420, 380, 580, 440, "SHE BOUGHT", -1, 0]])) == []
        and over(painted(lambda i: [[900, 380, 1000, 440, "WHY", -1, 2]], pp=[0, 0, 1000, 1000, 0, 0, 1000, 1000, 0, 0, 450, 1000, "shock", 1])) == []
        and over(painted(title, faces={"shock": []})) == [],
    )
    cut = lambda dy, eyes: painted(  # noqa: E731 -- her face (300-600 of the picture) raised by dy
        lambda i: [[420, 300 - dy, 580, 360 - dy, "WHY", -1, 2]], faces={"shock": [[400, 300, 600, 600, 0.9, eyes]]},
        pp=[0, -dy, 1000, 1000 - dy, 0, 0, 1000, 1000 - dy, 0, 0, 1000, 1000, "shock", 1])
    expect(
        "overtext: ... nor a face whose eyes or brows the frame's top has cut off (its mouth under a "
        "title), though the same face lower down is told",
        over(cut(350, 330)) == [] and over(cut(340, 450)) == [] and len(over(cut(280, 450))) == 1,
        [over(cut(350, 330)), over(cut(340, 450)), over(cut(280, 450))],
    )
    r = worded(lambda i: [[450, 250, 560, 300, "HELLO", -1]], cast=pic)
    r["faces"] = {"girl": []}
    for f in r["frames"]:
        f["im"] = [[420, 200, 600, 800, "girl"]]
    expect(
        "overtext: a tall picture whose faces were looked for has no head but the ones found (her body is text)",
        over(r) == [] and len(over(r, "text")) == 1,
        motion.events(r),
    )
    face = [{"t0": 3.0, "t1": 5.0, "kind": "overtext", "who": "cat", "text": "the words 'HELLO' sit over the face of cat from 0:03 to 0:05: move them, or move cat"}]
    shipped, review.FACES_TO_FIX = review.FACES_TO_FIX, False
    expect(
        "the gate: words over a face stay with the author and the reader while FACES_TO_FIX is off",
        review.measured([], face) == [],
    )
    review.FACES_TO_FIX = True
    got = review.measured([], face)
    expect(
        "the gate: ... and once promoted, measured for seconds, go to the fix turn as a must",
        [(f["kind"], f["must"], f["measured"]) for f in got] == [("text", True, True)]
        and got[0]["what"].startswith("Measured in the drawing code: the words 'HELLO'")
        and got[0]["fix"] == "Move them, or move cat."
        and review.to_fix(got) == got,
        got,
    )
    mine = [{"t0": 3.5, "t1": 4.0, "kind": "text", "must": False, "what": "the title hides her face"}]
    expect(
        "the gate: ... and where the reader called it text, its own words go, made a must",
        review.measured(mine, face) == [] and mine[0]["must"] and mine[0]["measured"],
        mine,
    )
    review.FACES_TO_FIX = False
    mat = {"title": "t", "length": 10, "purpose": "", "cast": [], "narration": []}
    notes = face + [{"t0": 1, "t1": 3, "kind": k, "who": "cat", "text": "about " + k} for k in review.NOT_READ]
    told, quiet = review.first_text(mat, notes, 1), review.moments(face, [])
    review.FACES_TO_FIX = True
    promoted, strips = review.first_text(mat, notes, 1), review.moments(face, [])
    review.FACES_TO_FIX = shipped
    expect("the gate: words over a face are promoted (2026-12-03)", review.FACES_TO_FIX is True)
    expect(
        "the reader: is never told headroom, walking room, the shot list's sizes, words over a body "
        "nor what a [meant] shot set aside; words over a face, with a close-up, only once promoted",
        not any(("about " + k) in told for k in review.NOT_READ)
        and "sit over the face of cat" not in told and quiet == []
        and "sit over the face of cat" in promoted and len(strips) == 1,
        told,
    )

    # ---- words covered, run off their card, or on other words (probe.js `sf` and `tx`'s order)
    def layered(tx, sf, n=40, cap=None):
        r = film(lambda i: [], n=n)
        for i, f in enumerate(r["frames"]):
            f["tx"], f["sf"] = (tx(i) if callable(tx) else tx), (sf(i) if callable(sf) else sf)
        if cap:
            r["cap"] = cap
        return r

    def cov(r, kind=None):
        return [x for x in motion.events(r) if x["kind"] in ((kind,) if kind else ("covered", "straddle"))]

    # the tax film: "25-30%" typed after a red strip of the invoice, its "2" half on the strip
    rate = [529, 130, 812, 250, "25-30%", -1, 7, 21, [21]]
    strip = [440, 140, 555, 850, 3, 3, [12, 5], "sheet"]
    got = cov(layered([rate], [strip]))
    expect(
        "covered: words drawn half on a strip under them, a letter on each side, are told as straddle, "
        "with the words, where, and what they run off",
        [x["kind"] for x in got] == ["straddle"] and "'25-30%'" in got[0]["text"]
        and "the top right of the frame" in got[0]["text"] and "an SK.sheet" in got[0]["text"]
        and got[0]["t1"] - got[0]["t0"] >= 3.5,
        got,
    )
    card = [500, 100, 900, 300, 5, 5, [14], "card"]
    expect(
        "covered: ... but not words wholly on a card, nor on a card laid over the strip's edge (their backing "
        "hides what is under it), nor words a tape draws on itself, nor a strip edge grazing a letter",
        cov(layered([rate], [card])) == []
        and cov(layered([rate], [strip, card])) == []
        and cov(layered([[529, 130, 812, 250, "25-30%", -1, 7, 30, [30, 12, 5]]], [strip])) == []
        and cov(layered([rate], [[440, 140, 535, 850, 3, 3, [12], "sheet"]])) == [],
    )
    tag = [530, 130, 600, 250, "KAI", -1, 7, 50, [50]]
    pill = [520, 120, 620, 260, 6, 6, [50], "label"]
    stripes = [[x, 0, x + 60, 1000, 2, 2, [60 + x], ""] for x in (560, 680, 790)]
    palm = [573, 418, 681, 633, 3, 3, [90, 89], "at"]
    expect(
        "covered: a figure the film draws itself (SK.at) is no card: a count written on its palm runs "
        "past a finger's fill on purpose (dnufdq)",
        cov(layered([[657, 526, 763, 642, "7 / 21", -1, 7, 91, [91]]], [palm])) == [],
    )
    expect(
        "covered: words on their own pill sit on it, whatever card the pill half covers (a name tab on a "
        "portrait); and words across a striped wall run off no card",
        cov(layered([tag], [strip, pill])) == [] and [x["kind"] for x in cov(layered([tag], [strip]))] == ["straddle"]
        and cov(layered([rate], stripes)) == [],
    )
    week = [213, 303, 336, 357, "This week", -1, 5, 70, [70], 0]
    band = [115, 282, 435, 340, 3, 3, [71], "card"]
    body = [115, 329, 435, 374, 4, 4, [72], ""]
    twin = [[*rate[:6], 6, 73, [73], 1], [*rate[:6], 7, 74, [74], 0]]
    bricks = [[0, 114, 49, 143, 2, 2, [80], ""], [57, 114, 198, 143, 2, 2, [81], ""], [206, 114, 347, 143, 2, 2, [82], ""]]
    reklama = [29, 125, 156, 139, "REKLAMA", -1, 7, 83, [83]]
    expect(
        "covered: type is measured where its letters are when the font says (the calendar's 'This week' "
        "inside its band), an outline drawn as words of their own outlines the words over it, and a "
        "brick the frame cuts is still a brick",
        cov(layered([week + [[213, 312, 336, 335]]], [band, body])) == []
        and [x["kind"] for x in cov(layered([week], [band, body]))] == ["straddle"]
        and cov(layered(twin, [strip])) == []
        and cov(layered([reklama], bricks)) == [],
    )
    stamp = [600, 150, 760, 400, 9, 9, [40], "card:a card"]  # a card laid over the words
    got = cov(layered([rate], [stamp]))
    expect(
        "covered: something opaque drawn after the words over some of their letters covers them, named",
        [x["kind"] for x in got] == ["covered"] and "covered by an SK.card (a card)" in got[0]["text"],
        got,
    )
    plant = [400, 100, 900, 400, 9, 9, [41], ":plant"]
    title = [100, 100, 400, 160, "The tax slice", -1, 5, 42, [42]]
    expect(
        "covered: ... but words hidden whole are put away (a slip inside its envelope), a card under a "
        "title's descender room touches nothing, and a picture the film draws is named as one",
        cov(layered([rate], [plant])) == []
        and cov(layered([title], [[150, 150, 600, 700, 9, 9, [43], "sheet:a paper sheet"]])) == []
        and "the picture plant" in motion._surface_name(":plant")
        and motion._surface_name("layer") == "a shape the film's own code fills in an SK.layer",
    )
    tape = [520, 120, 820, 260, "25-30%", -1, 7, 44, [44], 1]
    inked = [520, 120, 820, 260, "25-30%", -1, 7, 44, [44], 2]
    expect(
        "covered: words on a ground of their own (a tape) never straddle, and laid wholly over other "
        "words hide them; a stamp's ink straddles like type",
        cov(layered([tape], [strip])) == []
        and cov(layered([[600, 150, 700, 200, "old", -1, 5, 45, [45]], [*tape[:6], 9, 44, [44], 1]], [])) == []
        and [x["kind"] for x in cov(layered([inked], [strip]))] == ["straddle"],
    )
    take = [700, 400, 900, 440, "Take home $1,400", -1, 5, 31, [31]]
    nff = [620, 380, 950, 460, "NOT FOR FREELANCERS", -1, 9, 32, [32]]
    got = cov(layered([take, nff], []))
    expect(
        "covered: words drawn over other words are told against the ones under, as covered",
        [x["kind"] for x in got] == ["covered"] and "'Take home $1,400'" in got[0]["text"]
        and "under the words 'NOT FOR FREELANCERS'" in got[0]["text"],
        got,
    )
    caught = [*nff[:6], 9, 32, [32], 2]
    got = cov(layered([take, caught], []))
    partly = cov(layered([take, [700, 420, 950, 470, "PAID", -1, 9, 33, [33], 2]], []))
    book = [600, 350, 1000, 480, 7, 7, [46], ""]
    overflow = [520, 120, 820, 260, "24/7 PRACA OD ZARAZ", -1, 7, 47, [47]]
    own = [530, 110, 800, 270, 6, 6, [47], "label"]
    expect(
        "covered: a stamp's ink over words is quiet while they still show, and told as covered when it "
        "covers them whole (the owner's rule); words on words with a book drawn between them are "
        "hidden by it; and words running a little off their own pill run off it",
        partly == [] and [x["kind"] for x in got] == ["covered"]
        and "wholly under the stamp 'NOT FOR FREELANCERS'" in got[0]["text"]
        and cov(layered([take, nff], [book])) == []
        and [x["kind"] for x in cov(layered([overflow], [own]))] == ["straddle"],
        got,
    )
    expect(
        "covered: ... but not the same words twice (a shadow), nor a headline's lines (one thing), nor "
        "a pass over for half a second, nor the narration's captions",
        cov(layered([take, [702, 402, 902, 442, "Take home $1,400", -1, 9, 33, [33]]], [])) == []
        and cov(layered([[700, 400, 900, 440, "one", -1, 5, 30, [30]], [700, 420, 900, 460, "two", -1, 6, 30, [30]]], [])) == []
        and cov(layered([rate], lambda i: [stamp] if 10 <= i < 15 else [])) == []
        and cov(layered([rate], [stamp], cap=[500, 100, 900, 300])) == [],
    )
    expect(
        "covered: a report from before the order was recorded (tx rows of six) says nothing",
        cov(layered([rate[:6]], [stamp])) == [],
    )
    worded_ = layered([rate], [strip, stamp])
    ev = [x for x in motion.events(worded_) if x["kind"] in ("covered", "straddle")]
    got = review.measured([], ev)
    expect(
        "covered: to the fix turn as text -- covered a must, first; straddle a could-be-better it takes",
        [(f["kind"], f["must"], f["measured"]) for f in got] == [("text", True, True), ("text", False, True)]
        and got[0]["what"].startswith("Measured in the drawing code: the words '25-30%'")
        and got[0]["fix"] == "Move the words clear of it, or it clear of them."
        and got[1]["fix"] == "Set them wholly on it, or wholly clear of it."
        and review.to_fix(got) == got,
        got,
    )
    mine = [{"t0": 1.0, "t1": 2.0, "kind": "text", "must": False, "what": "the 2 is lost on the strip"}]
    expect(
        "covered: ... where the reader called it text, its own words go, marked measured (a must when covered)",
        review.measured(mine, ev) == [] and mine[0]["measured"] and mine[0]["must"],
        mine,
    )
    shipped, review.COVERED_TO_FIX = review.COVERED_TO_FIX, False
    expect(
        "covered: with COVERED_TO_FIX off they stay with the author: the reader is not told them",
        review.measured([], ev) == [] and {"covered", "straddle"} <= set(review.not_read()),
    )
    review.COVERED_TO_FIX = shipped

    # ---- room between things (probe.js `ly`, every 4th step): the heist film's tags, stars and name cards
    def spaced(ly, tx=(), n=40):
        r = film(lambda i: [], n=n)
        for i, f in enumerate(r["frames"]):
            if i % 4 == 0:
                f["ly"] = ly(i) if callable(ly) else ly
            f["tx"] = tx(i) if callable(tx) else list(tx)
        return r

    def crowd(r):
        return [x for x in motion.events(r) if x["kind"] == "crowded"]

    def word(x0, y0, x1, y1, text, order, chain=()):
        return [x0, y0, x1, y1, text, -1, order, chain[0] if chain else 0, list(chain), 0, [x0, y0, x1, y1]]

    objective = [29, 32, 362, 310, "f", 75, [100], "card"]
    pills = [
        [47, 173, 162, 231, "f", 78, [101], "pill"], [198, 173, 304, 231, "f", 80, [102], "pill"],
        [47, 237, 156, 296, "f", 82, [103], "pill"], [198, 237, 310, 296, "f", 84, [104], "pill"],
    ]
    tags = [word(47, 59, 163, 82, "OBJECTIVE", 76)] + [
        word(p[0] + 30, p[1] + 14, p[2] - 14, p[3] - 19, t, p[5] + 1, [p[6][0]])
        for p, t in zip(pills, ("written", "drawn", "voiced", "scored"))
    ]
    got = crowd(spaced([objective] + pills, tags))
    texts = " | ".join(x["text"] for x in got)
    expect(
        "crowded: two rows of tags 6 px apart in their card, the bottom row 15 px from its edge (the heist "
        "film at 0:21): told, naming both tags, the room asked for, and the card's edge",
        "the SK.pill holding 'voiced' and the SK.pill holding 'written'" in texts and "are 6 px apart" in texts
        and "sits 15 px from the bottom edge of the SK.card holding 'OBJECTIVE'" in texts
        and all(x["t1"] - x["t0"] >= 3.5 for x in got),
        got,
    )
    meter = [767, 41, 963, 122, "f", 10, [200], "card"]
    stars = [[774 + 38 * k, 55, 802 + 38 * k, 103, "l", 11 + k, [201 + k], "icon"] for k in range(5)]
    got = crowd(spaced([meter] + stars))
    expect(
        "crowded: a row of outlined stars 13 px from the left edge of their meter's card",
        len(got) == 1 and "an outlined shape (SK.icon)" in got[0]["text"] and "13 px from the left edge of an SK.card" in got[0]["text"],
        got,
    )
    border = [16, 27, 985, 972, "l", 1, [300], ""]
    names = ("THE WRITER", "THE ANIMATOR", "THE VOICE", "THE COMPOSER")
    cards = lambda i: [border, [578, 388, 976, 592, "f", 5, [310 + i // 10], "card"]]  # noqa: E731
    names_tx = lambda i: [word(643, 445, 909, 529, names[min(3, i // 10)], 6, [310 + i // 10])]  # noqa: E731
    got = crowd(spaced(cards, names_tx))
    expect(
        "crowded: four name cards one after another, each 17 px from the right edge of the border drawn "
        "round the frame: one finding naming them all",
        len(got) == 1 and "the SK.card holding 'THE WRITER' (and the SK.card holding 'THE ANIMATOR', the SK.card "
        "holding 'THE VOICE', the SK.card holding 'THE COMPOSER' after it)" in got[0]["text"]
        and "17 px from the right edge of the border drawn round the frame" in got[0]["text"],
        got,
    )
    paycheck = [299, 314, 778, 449, "f", 18, [400], "card"]
    auto = [326, 456, 817, 535, "f", 22, [401], "card"]
    money_tx = [word(334, 322, 575, 344, "PAYCHECK", 19, [400]), word(352, 469, 667, 491, "Auto-transfer", 23, [401])]
    got = crowd(spaced([paycheck, auto], money_tx))
    expect(
        "crowded: two cards 7 thousandths apart, one above the other (the money Short's last seconds)",
        len(got) == 1 and "the SK.card holding 'Auto-transfer' and the SK.card holding 'PAYCHECK'" in got[0]["text"],
        got,
    )
    outer = [500, 700, 900, 950, "f", 30, [410], "card"]
    inner = [520, 760, 700, 900, "f", 31, [411], "card"]
    got = crowd(spaced([outer, inner], [word(540, 780, 680, 820, "Savings", 32, [411])]))
    expect(
        "crowded: a card 20 thousandths from the left edge of a bigger card round it, both first holding "
        "'Savings' (the spacing bake-off's money Short): the bigger one is named by its look, not as itself",
        len(got) == 1 and "the left edge of the bigger SK.card round it" in got[0]["text"]
        and got[0]["text"].count("holding 'Savings'") == 1,
        got,
    )
    roomy = [326, 520, 817, 600, "f", 22, [401], "card"]
    roomy_tx = [money_tx[0], word(352, 533, 667, 555, "Auto-transfer", 23, [401])]
    phone = [450, 300, 600, 600, "f", 30, [500], "card"]
    screen = [460, 318, 590, 582, "f", 31, [501], "card"]
    jar = [562, 562, 798, 689, "f", 2, [600], ""]
    level = [562, 608, 798, 689, "f", 3, [601], ""]
    houses = [[100 + 40 * k, 400, 136 + 40 * k, 565, "f", 1 + k, [700 + k], ""] for k in range(4)]
    sign = [[600, 300, 900, 700, "f", 1, [800], "cutout:tram"], [610, 310, 700, 360, "f", 2, [801], "sheet"]]
    edge_frame = [[0, 0, 1000, 1000, "l", 1, [900], ""], [578, 388, 976, 592, "f", 5, [901], "card"]]
    lines_tx = [word(100, 100, 400, 140, "first line", 5), word(100, 142, 400, 182, "second line", 6)]
    sheet = [100, 600, 500, 800, "f", 5, [950], "sheet"]
    sheet_tx = [word(104, 604, 300, 650, "its own label", 6, [950])]
    expect(
        "crowded: ... but not cards with room between them, a screen centred in its phone, a jar's fill set "
        "against its sides, scenery the film fills (a row of houses), a sheet over a cut-out picture, an outline "
        "on the frame's own edge, lines of words, nor a sheet's own label",
        crowd(spaced([paycheck, roomy], roomy_tx)) == []
        and crowd(spaced([phone, screen])) == []
        and crowd(spaced([jar, level])) == []
        and crowd(spaced(houses)) == []
        and crowd(spaced(sign)) == []
        and crowd(spaced(edge_frame, [word(643, 445, 909, 529, "THE VOICE", 6, [901])])) == []
        and crowd(spaced([], lines_tx)) == []
        and crowd(spaced([sheet], sheet_tx)) == [],
    )
    sliding = lambda i: [paycheck, [326, 456 + 2 * (40 - i), 817, 535 + 2 * (40 - i), "f", 22, [401], "card"]]  # noqa: E731
    sliding_tx = lambda i: [money_tx[0], word(352, 469 + 2 * (40 - i), 667, 491 + 2 * (40 - i), "Auto-transfer", 23, [401])]  # noqa: E731
    brief = lambda i: [paycheck, auto] if i < 4 else [paycheck, roomy]  # noqa: E731
    expect(
        "crowded: ... nor a card sliding past another, nor two cards close for a single beat (0.4 s)",
        crowd(spaced(sliding, sliding_tx)) == [] and crowd(spaced(brief, money_tx)) == [],
        crowd(spaced(sliding, sliding_tx)),
    )
    tag_ = [[900, 600, 990, 650, "f", 5, [960], "pill"]]
    got = crowd(spaced(tag_, [word(910, 612, 980, 640, "STREET TALK", 6, [960])]))
    expect(
        "crowded: a tag 19 px from the frame's right edge is told; a picture there is left to the edge check",
        len(got) == 1 and "19 px from the right edge of the frame" in got[0]["text"]
        and crowd(spaced([[900, 300, 990, 650, "f", 5, [970], "cutout:lamp"]])) == [],
        got,
    )
    ev = crowd(spaced([objective] + pills, tags))
    got = review.measured([], ev)
    expect(
        "crowded: to the fix turn as a must, measured, the longest first, MAX_CROWDED at most",
        got and all(f["kind"] == "crowded" and f["must"] and f["measured"] for f in got)
        and len(got) <= review.MAX_CROWDED and got[0]["what"].startswith("Measured in the drawing code: ")
        and got[0]["fix"].endswith(".") and set(map(id, got)) <= set(map(id, review.to_fix(got))),
        got,
    )
    shipped, review.CROWDED_TO_FIX = review.CROWDED_TO_FIX, False
    expect(
        "crowded: with CROWDED_TO_FIX off they stay with the author: the reader is not told them",
        review.measured([], ev) == [] and "crowded" in review.not_read(),
    )
    review.CROWDED_TO_FIX = shipped

    # ---- the shot list as data (studio/shots.py) and its sizes against the frame's
    with open(os.path.join(HERE, "prompt.md"), encoding="utf-8") as f:
        example = f.read().split("// Shots:", 1)[1].split("```", 1)[0]
    got = shots.parse("// Shots:" + example)
    expect(
        "shots: prompt.md's own example reads as three shots, their times, words, feeling and size",
        [(s["t0"], s["t1"], s["words"], s["feeling"], s["size"]) for s in got]
        == [
            (0.0, 3.1, "and one last star", "longing", "wide"),
            (6.2, 7.7, "just out of reach", "want", None),
            (12.3, 17.0, "and just right", "warmth", "medium"),
        ],
        got,
    )
    got = shots.parse(
        "// Shots (one camera):\n"
        '// 0:18-0:20.5  "bye"  relief   close-up as she walks out of the frame  @leo [meant: an exit]\n'
        '// 25-end       "the end"  peace  the widest, a two-shot later\n'
        "(function () {\n"
        '// 40-41  "not a shot"  x  wide\n'
    )
    expect(
        "shots: m:ss times, 'end', the @name subject, [meant], the widest -- and nothing after the code starts",
        [(s["t0"], s["size"], s["subject"], s["meant"]) for s in got]
        == [(18.0, "close", "leo", True), (25.0, "wide", None, False)]
        and got[1]["t1"] == float("inf")
        and shots.parse("const x = 1; // 1-2 'a' b wide") == [],
        got,
    )
    small = lambda i: [scope(1, 500, 600, 560, 700)]  # noqa: E731 -- the cat, a tenth of the frame tall
    big = lambda i: [scope(1, 300, 300, 700, 2200)]  # noqa: E731 -- the cat, filling it
    plan = lambda size, extra="": shots.parse('// Shots:\n// 1.0-3.0  "she waits"  want  %s on her%s\n' % (size, extra))  # noqa: E731
    sized = lambda r, p: [x for x in motion.events(r, shots=p) if x["kind"] == "shot"]  # noqa: E731
    got = sized(film(small, n=40), plan("close"))
    expect(
        "shot: a shot planned close that shows its subject a tenth of the frame tall is told",
        len(got) == 1 and got[0]["who"] == "cat" and got[0]["text"].startswith("the shot list says close at 0:01")
        and "0.10 of the frame tall" in got[0]["text"],
        got,
    )
    expect(
        "shot: ... but not one planned wide, nor medium (one step off), nor a close-up that is one, "
        "nor a push in to close that gets there",
        sized(film(small, n=40), plan("wide")) == []
        and sized(film(small, n=40), plan("medium")) == []
        and sized(film(big, n=40), plan("close")) == []
        and sized(film(lambda i: small(i) if i < 25 else big(i), n=40), plan("close")) == [],
    )
    got = sized(film(big, n=40), plan("wide"))
    expect(
        "shot: a shot planned wide that the subject fills is told too",
        len(got) == 1 and "fills the frame" in got[0]["text"],
        got,
    )
    sign = edged(lambda i: [["w", -40, 60, 260, 120, "MARKET DAY"]])
    meant = shots.parse('// Shots:\n// 0.0-4.0  "the market"  setup  wide; the sign slides in  [meant]\n')
    ev = motion.events(sign, shots=meant)
    expect(
        "meant: a [meant] shot sets the edges inside it aside, listed as such and never measured",
        [e["kind"] for e in ev if e["kind"] in ("edge", "meant")] == ["meant"]
        and ev[-1]["was"] == "edge" and ev[-1]["text"].startswith("set aside, the shot list calls 0:00.0-0:04.0 meant")
        and review.measured([], ev) == [],
        ev,
    )
    later = shots.parse('// Shots:\n// 10-12  "later"  setup  wide  [meant]\n')
    expect(
        "meant: ... and not the edges outside its window",
        [e["kind"] for e in motion.events(sign, shots=later) if e["kind"] in ("edge", "meant")] == ["edge"],
    )

    # ---- room round a figure: headroom, and room to walk into
    def roomy(kind, cast, n=40, cam=None):
        r = film(cast, n=n)
        if cam:
            for f in r["frames"]:
                f["cam"] = cam(f["t"])
        return [x for x in motion.events(r) if x["kind"] == kind]

    got = roomy("headroom", lambda i: [scope(1, 400, 5, 600, 700)])
    expect(
        "headroom: a figure whole on the frame with its top against the top edge is jammed",
        len(got) == 1 and got[0]["text"].startswith("cat is jammed against the top of the frame"),
        got,
    )
    got = roomy("headroom", lambda i: [scope(1, 400, 500, 600, 1300)])
    expect(
        "headroom: the only figure, cut by the bottom edge, its top half way down, sits low",
        len(got) == 1 and got[0]["text"].startswith("cat sits low in the frame with empty air above"),
        got,
    )
    expect(
        "headroom: ... but not one small in a wide shot, nor one walking somewhere, nor one with air",
        roomy("headroom", lambda i: [scope(1, 450, 700, 520, 1050)]) == []
        and roomy("headroom", lambda i: [scope(1, 100 + 10 * i, 5, 300 + 10 * i, 700)]) == []
        and roomy("headroom", lambda i: [scope(1, 400, 80, 600, 700)]) == [],
    )
    walker = lambda i: [scope(2, 760, 300, 960, 800)]  # noqa: E731 -- held at the right edge ...
    track = lambda t: [1, -round(200 * t), 0]  # noqa: E731 -- ... by a camera that moves with her
    got = roomy("room", walker, cam=track)
    expect(
        "room: a figure the camera follows with no room ahead and all of it behind is told, and which edge",
        len(got) == 1 and got[0]["text"].startswith("cat walks into the right edge of the frame"),
        got,
    )
    expect(
        "room: ... but not one walking out of the frame (an exit), nor one standing at the edge, nor "
        "one with room ahead",
        roomy("room", lambda i: [scope(2, 600 + 30 * i, 300, 800 + 30 * i, 800)]) == []
        and roomy("room", walker) == []
        and roomy("room", lambda i: [scope(2, 400, 300, 600, 800)], cam=track) == [],
    )

    # ---- the probe, in a real browser
    d = os.path.join(HOME, "probed")
    os.makedirs(os.path.join(d, "cast"))
    with open(os.path.join(d, "sketch.json"), "w", encoding="utf-8") as f:
        json.dump(
            {"title": "probe", "duration": 6, "fps": 30, "film": "film.js", "cast": "cast"}, f
        )
    with open(os.path.join(d, "cast", "blob.js"), "w", encoding="utf-8") as f:
        f.write(CAST)
    with open(os.path.join(d, "film.js"), "w", encoding="utf-8") as f:
        f.write(FILM)
    r = subprocess.run(
        [
            sys.executable,
            "-X",
            "utf8",
            os.path.join(KIT, "scripts", "sketch-render.py"),
            "--manifest",
            os.path.join(d, "sketch.json"),
            "--stills",
            "0",
            "--into",
            "probe",
            "--probe",
            "0.1",
        ],
        cwd=d,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    try:
        with open(os.path.join(d, "probe", "report.json"), encoding="utf-8") as f:
            rep = json.load(f)["probe"]
    except (OSError, ValueError, KeyError):
        rep = {}
    expect(
        "probe: the film is played once more without painting, whole, and says who drew",
        r.returncode == 0
        and not rep.get("error")
        and len(rep.get("frames") or []) >= 15
        and {"blob.body", "blob.box"} <= set(rep.get("keys") or []),
        (r.stdout + r.stderr)[-600:] or rep.get("error"),
    )
    ev = motion.events(rep) if rep.get("frames") else []
    got = {e["kind"]: e for e in ev}
    expect(
        "probe: the flip at 1 s, the wash from 2 s, into the box at 4 s and cut by it after",
        {"sliver", "wash", "into", "cut", "edge"} <= set(got)
        and 0.8 <= got["sliver"]["t0"] <= 1.4
        and 1.8 <= got["wash"]["t0"] <= 2.3
        and 3.8 <= got["into"]["t0"] <= 4.2
        and got["cut"]["t0"] >= 3.9,
        ev,
    )
    expect(
        "probe: words drawn over the frame's left edge all film long are an edge, by name",
        "edge" in got and got["edge"]["who"] == "MARKET DAY" and "left edge" in got["edge"]["text"],
        got.get("edge"),
    )
    tx = [w for f in rep.get("frames") or () for w in f.get("tx") or ()]
    expect(
        "probe: every piece of words on the frame is in tx, what shows of it, by the film's code",
        any(w[4] == "MARKET DAY" and w[0] == 0 and w[5] == -1 for w in tx) and "cap" in rep,
        tx[:2],
    )
    expect(
        "probe: the still it was asked for is painted all the same",
        os.path.isfile(os.path.join(d, "probe", "000.00.png"))
        and _darkest(os.path.join(d, "probe", "000.00.png")) < 200,
    )
    # ... and a card painted over the whole frame: what lies under it is not on screen (the heist film's
    # name cards, each wiping in over the last, 2026-12-07)
    d = os.path.join(HOME, "grounded")
    os.makedirs(d)
    with open(os.path.join(d, "sketch.json"), "w", encoding="utf-8") as f:
        json.dump({"title": "grounded", "duration": 4, "fps": 30, "film": "film.js"}, f)
    with open(os.path.join(d, "film.js"), "w", encoding="utf-8") as f:
        f.write(GROUND_FILM)
    r = subprocess.run(
        [sys.executable, "-X", "utf8", os.path.join(KIT, "scripts", "sketch-render.py"), "--manifest",
         os.path.join(d, "sketch.json"), "--stills", "0", "--into", "probe", "--probe", "0.1"],
        cwd=d, capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    try:
        with open(os.path.join(d, "probe", "report.json"), encoding="utf-8") as f:
            rep = json.load(f)["probe"]
    except (OSError, ValueError, KeyError):
        rep = {}
    said = lambda lo, hi: {w[4] for f in rep.get("frames") or () if lo <= f["t"] < hi for w in f.get("tx") or ()}  # noqa: E731
    expect(
        "probe: words a card paints the whole frame over are gone from tx; a see-through veil hides nothing",
        said(0, 1) == {"THE WRITER"} and said(1.2, 2) == {"THE ANIMATOR"} and said(2.2, 4) == {"THE ANIMATOR", "UNDER THE VEIL"}
        and not [e for e in motion.events(rep) if e["kind"] in ("covered", "straddle")],
        ((r.stdout + r.stderr)[-400:], said(0, 1), said(1.2, 2), said(2.2, 4)),
    )
    # ... and a photo with a title across the face (the faces found in the film's own pictures)
    d = os.path.join(HOME, "faced")
    os.makedirs(d)
    photo = os.path.join(KIT, "config", "sketch", "heads-example", "sources", "orville.jpg")
    with open(os.path.join(d, "sketch.json"), "w", encoding="utf-8") as f:
        json.dump({"title": "faced", "duration": 4, "fps": 30, "film": "film.js", "images": {"orville": photo}}, f)
    with open(os.path.join(d, "film.js"), "w", encoding="utf-8") as f:
        f.write(FACES_FILM)
    r = subprocess.run(
        [sys.executable, "-X", "utf8", os.path.join(KIT, "scripts", "sketch-render.py"), "--manifest",
         os.path.join(d, "sketch.json"), "--stills", "0", "--into", "probe", "--probe", "0.1"],
        cwd=d, capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    try:
        with open(os.path.join(d, "probe", "report.json"), encoding="utf-8") as f:
            rep = json.load(f)["probe"]
    except (OSError, ValueError, KeyError):
        rep = {}
    pp = [p for fr in rep.get("frames") or () for p in fr.get("pp") or ()]
    expect(
        "probe: a named picture's draw is in pp, its box, and the part of it drawn (the photo's lower two thirds)",
        r.returncode == 0 and pp and pp[0][12] == "orville" and pp[0][8:12] == [0, 333, 1000, 1000]
        and 263 <= pp[0][0] <= 267 and pp[0][1] <= 2,
        pp[:1] or (r.stdout + r.stderr)[-600:],
    )
    if os.path.exists(os.path.join(KIT, "models", "face", "face_detection_yunet_2023mar.onnx")):
        got = [e for e in motion.events(rep) if e["kind"] == "overtext"] if rep.get("frames") else []
        expect(
            "probe: the face is found in the photo, and the title across it is told, not the words in "
            "the corner nor the words the photo is drawn over",
            len((rep.get("faces") or {}).get("orville") or []) == 1
            and len(got) == 1 and got[0]["text"].startswith("the words 'HELLO THERE' sit over a face in the picture orville"),
            [rep.get("faces"), got],
        )
    else:
        print("  (skipped: no face model; head-rig.py --fetch-models)")

    # ---- the reader's answer
    c = review.clean(
        {
            "findings": [
                {
                    "t0": "1:20.1",
                    "t1": "1:20.7",
                    "kind": "Through",
                    "what": " she goes  through the wall ",
                    "fix": "the door",
                    "must": True,
                },
                {
                    "t0": 43,
                    "t1": 41,
                    "kind": "taste",
                    "what": "I would use another green",
                    "must": True,
                },
                {"t0": "9:00", "t1": "9:05", "kind": "idle", "what": "past the end"},
                {"t0": "x", "kind": "idle", "what": "no time"},
                {"t0": 3, "kind": "idle"},
            ],
            "look_closer": ["1:20.4", 80.6, 86.5, "nine", 500],
        },
        120,
    )
    f = c["findings"]
    expect(
        "reader: times as printed on the frames, kinds from the list, a must only for one of them",
        [x["kind"] for x in f] == ["through", "other"]
        and f[0]
        == {
            "t0": 80.1,
            "t1": 80.7,
            "kind": "through",
            "what": "she goes through the wall",
            "fix": "the door",
            "must": True,
        }
        and f[1]["must"] is False
        and (f[1]["t0"], f[1]["t1"]) == (41.0, 43.0),
        f,
    )
    soft = review.clean(
        {
            "findings": [
                {
                    "t0": 5,
                    "t1": 9,
                    "kind": "cutoff",
                    "what": "a crown on a name plate",
                    "must": True,
                }
            ]
        },
        60,
    )
    expect(
        "reader: a finding about framing is kept, and is never a must-fix",
        [x["must"] for x in soft["findings"]] == [False],
    )
    hard = review.clean(
        {
            "findings": [
                {
                    "t0": "0:19.2",
                    "t1": "0:19.9",
                    "kind": "through",
                    "what": "his head goes into the wall",
                    "must": False,
                },
                {
                    "t0": "0:59.8",
                    "t1": "0:59.9",
                    "kind": "double",
                    "what": "one odd frame",
                    "must": False,
                },
            ]
        },
        60,
    )
    expect(
        "reader: through a wall for most of a second is a must-fix whatever it was called; one odd frame is not",
        [x["must"] for x in hard["findings"]] == [True, False],
        hard,
    )
    expect(
        "reader: its close-ups are inside the film and apart",
        c["look_closer"] == [80.4, 86.5],
        c["look_closer"],
    )
    expect(
        "reader: an answer that is not one is a clean film, not a crash",
        review.clean(None, 60) == {"findings": [], "look_closer": []},
    )

    ev = [
        {"t0": 26.0, "t1": 36.3, "kind": "cut", "text": "cut"},
        {"t0": 49.9, "t1": 50.3, "kind": "double", "text": "twice"},
        {"t0": 10.2, "t1": 10.3, "kind": "pop", "text": "pop"},
        {"t0": 96.2, "t1": 100.6, "kind": "wash", "text": "wash"},
    ]
    m = review.moments(ev, [50.2, 80.5])
    expect(
        "reader: close-ups for the machine's telling moments (a long one twice), then its own; none for a pop or a wash",
        [t for t, _ in m] == [26.3, 31.1, 50.1, 80.5] and m[3][1] == "you asked",
        m,
    )
    first = [
        {"t0": 51.0, "t1": 62.0, "kind": "idle", "what": "a hand hangs", "fix": "", "must": True},
        {"t0": 80.2, "t1": 80.5, "kind": "through", "what": "the wall", "fix": "", "must": True},
        {"t0": 40.0, "t1": 49.5, "kind": "idle", "what": "the plant", "fix": "", "must": False},
    ]
    final = [
        {
            "t0": 80.1,
            "t1": 80.6,
            "kind": "through",
            "what": "the wall, seen closer",
            "fix": "",
            "must": True,
        }
    ]
    k = review.kept(first, final, [(45.5, ""), (80.4, "")])
    expect(
        "reader: the second reading can clear what it looked at closer, not what it did not",
        [x["what"] for x in k] == ["a hand hangs", "the wall, seen closer"],
        k,
    )

    # ---- the reader, with Claude stood in for
    calls = []

    async def ask(text, images):
        calls.append((text, images))
        if len(calls) == 1:
            return {"findings": first, "look_closer": ["1:20.4"]}, 0.25
        return {"findings": final, "look_closer": []}, 0.5

    async def sheets():
        return [got_sheet, got_sheet]

    async def strips(want):
        asked.extend(want)
        return [got_sheet for _ in want]

    asked, got_sheet = [], os.path.join(HOME, "out-1920x1080", "film-01.jpg")
    mat = {
        "title": "A test",
        "purpose": "For: everyone",
        "length": 120.0,
        "narration": [(1.0, 2.5, "Hello.")],
        "cast": ["cat: a cat"],
    }
    r = asyncio.run(
        review.read({"mat": mat, "sheets": sheets, "events": ev, "strips": strips}, ask)
    )
    expect(
        "reader: two calls -- the whole film, then the close-ups it and the machine asked for",
        r["calls"] == 2
        and r["cost_usd"] == 0.75
        and len(calls[0][1]) == 2
        and len(calls[1][1]) == len(asked) == 4
        and "0:01.0-0:02.5  Hello." in calls[0][0]
        and "- twice" in calls[0][0]
        and "around 1:20.4 -- you asked" in calls[1][0]
        and [x["what"] for x in r["findings"]]
        == ["a hand hangs", "the wall, seen closer", "the plant"],
        (r, asked),
    )
    calls.clear()

    async def nothing(text, images):
        calls.append(1)
        return {"findings": [], "look_closer": []}, 0.1

    r = asyncio.run(
        review.read({"mat": mat, "sheets": sheets, "events": [], "strips": strips}, nothing)
    )
    expect(
        "reader: a film with nothing to look closer at is read once",
        r["calls"] == 1 and len(calls) == 1 and r["findings"] == [],
    )
    expect(
        "reader: its list of kinds is the one its brief names",
        all("- %s:" % k in review.system() for k in review.KINDS),
    )
    w = review.words(first, must_only=True)
    expect(
        "reader: findings as lines for the author, the musts only when asked",
        w.count("\n") == 1 and "0:51.0 to 1:02.0 (idle): a hand hangs" in w,
        w,
    )

    # ---- the fix, judged: what is kept of the film before it, and what changed besides
    class Stub:  # a film's folder, as review.snapshot and review.restore use one
        def __init__(self, d):
            self.dir = d

        def path(self, *parts):
            return os.path.join(self.dir, *parts)

    fd = os.path.join(HOME, "fixed-film")
    os.makedirs(os.path.join(fd, "cast"))
    for name, text in (
        ("film.js", "v1"),
        ("vo.json", "{}"),
        ("sfx.json", "[]"),
        ("cast/cat.js", "c1"),
    ):
        with open(os.path.join(fd, *name.split("/")), "w", encoding="utf-8") as f:
            f.write(text)
    stub = Stub(fd)
    before = review.snapshot(stub)
    for name, text in (
        ("film.js", "v2"),
        ("vo.json", '{"moved": 1}'),
        ("cast/cat.js", "c2"),
        ("cast/dog.js", "d"),
    ):
        with open(os.path.join(fd, *name.split("/")), "w", encoding="utf-8") as f:
            f.write(text)
    review.restore(stub, before, only=("vo.json",))
    read = lambda n: open(os.path.join(fd, *n.split("/")), encoding="utf-8").read()  # noqa: E731, SIM115
    expect(
        "fix: the narration's words are put back on their own; the picture's change stays",
        read("vo.json") == "{}" and read("film.js") == "v2" and review._dirs_differ(stub, before),
    )
    review.restore(stub, before)
    expect(
        "fix: a fix that broke something is thrown away whole, a new cast file with it",
        read("film.js") == "v1"
        and read("cast/cat.js") == "c1"
        and not os.path.exists(os.path.join(fd, "cast", "dog.js"))
        and not review._dirs_differ(stub, before),
    )
    # a film with no narration is whole without a recording: until 2026-12-24 it was not, and all 17
    # silent films of two weeks that got a fix lost it ("the fix left the film unable to run")
    quiet = films.Film.create("a quiet film", 5)
    with open(quiet.path("film.js"), "w", encoding="utf-8") as f:
        f.write("SK.film({duration: 5, camera: SK.camera([[0, [0, 0, 1]]]), draw(t) {}});\n")
    with open(quiet.path("score.json"), "w", encoding="utf-8") as f:
        f.write('{"bpm": 90, "events": []}')
    with open(quiet.path("sfx.json"), "w", encoding="utf-8") as f:
        f.write("[]")
    qt = tools.Tools(quiet, sched.Sched(), lambda ev: None)
    expect(
        "fix: a silent film is whole with no recording, so its fix is kept",
        asyncio.run(agent.written(quiet, qt)),
        validate.gate(quiet),
    )
    with open(quiet.path("vo.json"), encoding="utf-8") as f:
        vo = json.load(f)
    with open(quiet.path("vo.json"), "w", encoding="utf-8") as f:
        json.dump(vo | {"voice": "Kore", "language": "en", "lines": [{"text": "Hello."}]}, f)
    expect(
        "fix: ... one whose lines were never recorded is not whole",
        not asyncio.run(agent.written(quiet, qt)),
    )
    expect(
        "fix: the turn may measure again, and is told only what is still measured",
        "motion" in review.FIX_TOOLS
        and "- a card" in tools.remeasured("cuts: 1", [{"kind": "crowded", "text": "a card"}])
        and "Nothing is measured" in tools.remeasured("cuts: 1", [{"kind": "meant", "text": "x"}]),
    )
    a_dir, b_dir = os.path.join(HOME, "was"), os.path.join(HOME, "now")
    os.makedirs(a_dir)
    os.makedirs(b_dir)
    for t in range(12):
        for d2, moved in ((a_dir, False), (b_dir, t in (4, 9))):  # the fix at 4 s also changed 9 s
            im = Image.new("RGB", (480, 270), "#f7f2e7")
            ImageDraw.Draw(im).rectangle(
                (40, 60, 240, 220) if not moved else (240, 60, 440, 220), fill="#c2592a"
            )
            im.save(os.path.join(d2, "%06.2f.png" % t))
    moved = review.changed_frames(a_dir, b_dir, [(3.5, 4.5)])
    expect(
        "fix: a frame that changed away from every finding is found; one beside a finding is expected to",
        [t for t, _, _ in moved] == [9.0],
        [t for t, _, _ in moved],
    )
    sheet = review.pairs_sheet(moved, os.path.join(HOME, "fix-check.jpg"))
    expect("fix: ... and shown as it was beside as it is", os.path.getsize(sheet) > 5000)

    print("\n%s" % ("ALL OK" if not bad else "FAILED: " + ", ".join(bad)))
    sys.exit(1 if bad else 0)


def _darkest(p):
    from PIL import Image  # noqa: PLC0415

    with Image.open(p) as im:
        return im.convert("L").getextrema()[0]


def _spoken(obj):
    p = os.path.join(HOME, "tl.json")
    with open(p, "w", encoding="utf-8") as f:
        json.dump(obj, f)
    return motion.spoken(p)


# a cast member with a body and a box, and a film that does each thing the probe reads
CAST = """
SK.cast.blob = {
  about: 'a test blob and its box',
  body(o = {}) { SK.wash(SK.S.ellC(0, -60, 70, 60), '#c2592a', {}); SK.ink(SK.S.ell(0, -60, 70, 60), { w: 5 }); },
  box(x, y, o = {}) {
    SK.at(x, y, 0, 1, () => {
      const c = SK.ctx();
      SK.wash(SK.S.rrect(-90, -160, 180, 160, 6), '#8a8f98', {});
      if (o.inside) { c.save(); SK.rrPath(-60, -120, 120, 110, 8); c.clip(); try { o.inside(); } finally { c.restore(); } }
      SK.ink(SK.S.rrect(-90, -160, 180, 160, 6), { w: 5 });
    });
  },
};
"""
FILM = """
(function () {
  const { clamp } = SK, B = SK.cast.blob;
  SK.setStyle('clean');
  SK.film({
    duration: 6,
    camera: SK.camera([[0, [0, 0, 1]], [6, [0, 0, 1]]]),
    draw(t) {
      const flat = t > 1 && t < 1.6 ? Math.abs(1 - (t - 1) / .3) : 1;         // turned round by scaling through flat
      const x = -500 + 150 * Math.min(t, 4);                                    // she walks to the box by 4 s
      B.box(100, 200, { inside: t >= 4 ? () => SK.at(-40, 0, 0, 1.6, () => B.body()) : undefined }); // too big for it
      if (t < 4) SK.at(x, 200, 0, [Math.max(.02, flat), 1], () => B.body());
      SK.txt('MARKET DAY', -960, -380, { size: 70 });                          // the frame's left edge through it
      if (t > 2) { const c = SK.ctx(), v = SK.view; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .4 * clamp((t - 2) / 1.5); c.fillStyle = '#f2a66e'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); c.restore(); }
    },
  });
})();
"""

GROUND_FILM = """
(function () {
  SK.setStyle('clean');
  SK.film({
    duration: 4,
    camera: SK.camera([[0, [0, 0, 1]], [4, [0, 0, 1]]]),
    draw(t) {
      const c = SK.ctx(), card = (col, a) => { c.save(); c.globalAlpha = a; c.fillStyle = col; c.fillRect(-960, -540, 1920, 1080); c.restore(); };
      card('#22325a', 1);
      SK.txt('THE WRITER', 0, 0, { size: 150 });
      if (t >= 1) { card('#5a2250', 1); SK.txt('THE ANIMATOR', 0, 0, { size: 150 }); }  // wipes in over the writer
      if (t >= 2) { card('rgba(0,0,0,0.5)', 1); SK.txt('UNDER THE VEIL', 0, 300, { size: 60 }); }  // shows through
    },
  });
})();
"""

FACES_FILM = """
(function () {
  SK.setStyle('clean');
  SK.film({
    duration: 4,
    camera: SK.camera([[0, [0, 0, 1]], [4, [0, 0, 1]]]),
    draw(t) {
      const c = SK.ctx();
      SK.txt('HIDDEN', 50, -100, { size: 60 });                                  // under the photo
      c.drawImage(SK.IMG.orville, 0, 300, 680, 600, -450, -540, 900, 794);        // his lower two thirds
      SK.txt('HELLO THERE', 50, -200, { size: 90 });                             // across his eyes
      SK.txt('CORNER', -800, 450, { size: 60 });
    },
  });
})();
"""

if __name__ == "__main__":
    main()
