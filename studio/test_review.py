#!/usr/bin/env python
"""A film's own motion check and the reader that looks at it before it is called done, checked
without Claude: python studio/test_review.py

    the sheets     the whole film a frame a second, in the film's own shape, with the words said
    the strips     the times of a close look stay inside the film
    the events     what motion.events() reads from a probe report: the same character twice, a
                   body cut by what it is inside, into a thing, squashed through flat, a colour
                   over the whole frame -- and what it leaves alone (furniture, a held squash)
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
import tools  # noqa: E402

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
    expect(
        "probe: the still it was asked for is painted all the same",
        os.path.isfile(os.path.join(d, "probe", "000.00.png"))
        and _darkest(os.path.join(d, "probe", "000.00.png")) < 200,
    )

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

if __name__ == "__main__":
    main()
