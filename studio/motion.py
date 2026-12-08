"""A film's cuts and its still stretches, from frames a few times a second: what a sheet of six
stills cannot show -- a scene that holds still for ten seconds, a cut that lands on an empty
stage. tools.motion() renders the frames; this reads them.

Measured on the films so far (2026-09-26): between frames a quarter of a second apart, a film in
motion changes 1-3% of its pixels (a small character moving is enough), a still one well under
1% (the crayon line's boil does not register at this size), and a cut or a crossfade changes
over 10% in a burst of a frame or two. A longer burst is a camera move, not a cut.
"""

import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

CHANGE = (
    12  # a pixel has changed when it moved by more than this (of 255), on a small blurred frame
)
STILL = 1.0  # % of pixels changing: less, and nothing on screen moves
CUT = 10.0  # % of pixels changing: more, in a short burst, and it is a cut or a transition
STILL_S = 4.0  # a still stretch this long is worth a word
CUT_MAX_S = 0.75  # a longer burst of change is a camera move
SHEET_CUTS, SHEET_STILLS = 6, 4  # how many of each the sheet shows (the text lists them all)
# The whole film at a frame a second (sheets()): what a glitch of half a second needs to be seen at
# all. Measured 2026-10-07 on three two-minute episodes that had shipped with 4-8 glitches each
# (a cat through a carrier's wall, a body flipped through a sliver, the same cat twice, an empty
# hand hanging ten seconds): the author had looked at 12 frames; laid out like this, six sheets,
# every one of them was plain.
SHEET_PER = 20  # frames to a sheet: 4 x 5 at 480 px for a 16:9 film reads; 157 px cells do not
SHEET_W = 1920
FONT = os.path.join(
    os.path.dirname(os.path.abspath(__file__)), "..", "fonts", "SofiaSansCondensed-VF.ttf"
)


# what of a frame is drawn (ink_gap): a frame measured at INK_W px wide; a pixel is drawn when its
# edge is stronger than INK_EDGE (a line, the outline of a word) or its colour is further than
# INK_FILL (summed over R, G, B) from the ground's, the frame's commonest colour (the inside of a
# tile or a picture); a faint ground texture, a grid or grain, stays under both. A row with more
# than INK_ROW of its pixels drawn holds something.
INK_W, INK_EDGE, INK_FILL, INK_ROW = 270, 48, 60, 0.01


def ink_gap(path, lo, hi):
    """The tallest band of a frame between lo and hi (0-1 of its height, top down) that holds
    nothing more than its ground, as (start, end) in the same units; (lo, lo) when there is none.
    A thin strip in a band splits it: it is measured, as anything drawn is."""
    im = Image.open(path).convert("RGB")
    im = im.resize((INK_W, max(2, round(im.height * INK_W / im.width))))
    e = np.array(im.convert("L").filter(ImageFilter.FIND_EDGES))
    e[:2] = e[-2:] = 0  # FIND_EDGES marks the border
    rgb = np.asarray(im).astype(int)
    bins = (rgb // 16).reshape(-1, 3) @ (256, 16, 1)
    common = np.bincount(bins).argmax()
    ground = rgb.reshape(-1, 3)[bins == common].mean(axis=0)
    filled = np.abs(rgb - ground).sum(axis=2) > INK_FILL
    drawn = ((e > INK_EDGE) | filled)[:, 2:-2].mean(axis=1) > INK_ROW
    a, b = round(lo * im.height), round(hi * im.height)
    best, start = (a, a), None
    for y in range(a, b + 1):
        if y < b and not drawn[y]:
            start = y if start is None else start
        elif start is not None:
            best = max(best, (start, y), key=lambda r: r[1] - r[0])
            start = None
    return best[0] / im.height, best[1] / im.height


def rate(length):
    """Frames a second to look at: every 0.25 s for a short film, fewer for a long one."""
    return 4 if length <= 45 else 3 if length <= 80 else 2


def times(length):
    fps = rate(length)
    return [round(i / fps, 3) for i in range(int(length * fps))]


def _frames(d):
    out = []
    for name in os.listdir(d):
        if name.endswith(".png"):
            try:
                out.append((float(name[:-4]), os.path.join(d, name)))
            except ValueError:
                continue
    return sorted(out)


def _font(size):
    """The repo's own caption font (arial.ttf is not on the VM, and the fallback bitmap font has no
    Cyrillic)."""
    try:
        return ImageFont.truetype(FONT, size)
    except OSError:
        return ImageFont.load_default()


def spoken(timeline_path):
    """[(start, end, word)] of the narration from audio/vo/timeline.json; [] when there is none."""
    import json  # noqa: PLC0415

    try:
        with open(timeline_path, encoding="utf-8") as f:
            lines = json.load(f).get("lines", [])
    except (OSError, ValueError, AttributeError):
        return []
    out = []
    for L in lines:
        ws = L.get("words") or []
        if not ws and L.get("text"):  # a line with no word times: all of it, over its span
            ws = [{"text": L["text"], "s": L.get("start", 0), "e": L.get("end", 0)}]
        out += [(float(w["s"]), float(w["e"]), str(w["text"])) for w in ws if "s" in w and "e" in w]
    return out


def _clock(t):
    return "%d:%02d" % (t // 60, t % 60) if t == int(t) else "%d:%05.2f" % (t // 60, t % 60)


def _fit(draw, text, font, width):
    """text cut to width with an ellipsis."""
    if draw.textlength(text, font=font) <= width:
        return text
    while text and draw.textlength(text + "…", font=font) > width:
        text = text[:-1]
    return text.rstrip() + "…"


def tile(cells, path, cols=None, said=(), step=1.0, head=""):
    """One sheet of frames: cells is [(t, png path)], each drawn with its time and, under it, the
    words being said from t to t + step (said: spoken()'s list). The cell keeps the frame's own
    shape (a square or vertical film is not squeezed into 16:9). Returns path."""
    w0, h0 = Image.open(cells[0][1]).size
    if cols is None:
        cols = 4 if w0 / h0 >= 1.5 else 5 if w0 / h0 >= 0.9 else 7
    gap, band = 6, 50
    cw = (SHEET_W - gap * (cols - 1)) // cols
    ch = round(cw * h0 / w0)
    rows = -(-len(cells) // cols)
    top = 34 if head else 0
    sheet = Image.new("RGB", (SHEET_W, top + rows * (ch + band + gap)), "white")
    draw = ImageDraw.Draw(sheet)
    big, small = _font(24), _font(21)
    if head:
        draw.text((4, 3), head, fill="black", font=big)
    for i, (t, p) in enumerate(cells):
        x, y = (i % cols) * (cw + gap), top + (i // cols) * (ch + band + gap)
        sheet.paste(Image.open(p).convert("RGB").resize((cw, ch), Image.LANCZOS), (x, y))
        draw.text((x + 3, y + ch), _clock(t), fill=(200, 30, 30), font=big)
        words = " ".join(w for s, e, w in said if s < t + step and e > t)
        if words:
            lead = draw.textlength(_clock(t) + "  ", font=big)
            draw.text(
                (x + 3 + lead, y + ch + 2),
                _fit(draw, words, small, cw - lead - 6),
                fill="black",
                font=small,
            )
    os.makedirs(os.path.dirname(path), exist_ok=True)
    sheet.save(path, quality=82)
    return path


def sheets(d, out_dir, said=(), per=SHEET_PER, name="film", span=None):
    """The whole film a frame a second, from the frames in d (<t>.png, as tools.motion() renders
    them: every rate includes the whole seconds), on sheets of `per` in out_dir: film-01.jpg ...
    Each frame carries its time and the narration of that second, so a line that is said and not
    shown can be seen. span (a, b): only that stretch (a scene's pass). -> [paths]"""
    fs = [(t, p) for t, p in _frames(d) if abs(t - round(t)) < 1e-6]
    if span:
        fs = [(t, p) for t, p in fs if span[0] <= t <= span[1]]
    if not fs:
        return []
    for old in os.listdir(out_dir) if os.path.isdir(out_dir) else []:
        if old.startswith(name + "-") and old.endswith(".jpg"):
            os.remove(os.path.join(out_dir, old))
    out = []
    for n in range(0, len(fs), per):
        part = fs[n : n + per]
        head = "The film from %s to %s, a frame a second (sheet %d of %d)" % (
            _clock(part[0][0]),
            _clock(part[-1][0]),
            n // per + 1,
            -(-len(fs) // per),
        )
        out.append(
            tile(
                part,
                os.path.join(out_dir, "%s-%02d.jpg" % (name, n // per + 1)),
                said=said,
                head=head,
            )
        )
    return out


def strip(cells, path, said=(), at=None):
    """A close look at one moment: frames a tenth of a second apart on one row or two."""
    step = cells[1][0] - cells[0][0] if len(cells) > 1 else 0.1
    head = "Close-up around %s: a frame every %.2g s" % (
        _clock(round(at if at is not None else cells[0][0], 1)),
        step,
    )
    return tile(cells, path, cols=4, said=said, step=step, head=head)


def _runs(flags):
    """[(first, last)] index runs where flags is true."""
    runs, start = [], None
    for i, f in enumerate(flags + [False]):
        if f and start is None:
            start = i
        elif not f and start is not None:
            runs.append((start, i - 1))
            start = None
    return runs


def analyse(d, sheet_path, shown="outputs/review/motion.png"):
    """The frames in folder d (<t>.png) -> (text for Claude, whether a sheet was written at
    sheet_path, which Claude knows as `shown`)."""
    fs = _frames(d)
    if len(fs) < 3:
        return "Too few frames to judge the motion.", False
    ts = [t for t, _ in fs]
    small = [
        np.asarray(
            Image.open(p)
            .convert("L")
            .resize((192, 108), Image.BILINEAR)
            .filter(ImageFilter.GaussianBlur(1)),
            dtype=np.int16,
        )
        for _, p in fs
    ]
    # ch[i]: the % of pixels that changed from frame i-1 to frame i (ch[0] is not a change)
    ch = [0.0] + [
        100.0 * float(np.mean(np.abs(small[i] - small[i - 1]) > CHANGE))
        for i in range(1, len(small))
    ]
    step = ts[1] - ts[0]

    stills = []
    for a, b in _runs([i > 0 and c < STILL for i, c in enumerate(ch)]):
        t0, t1 = ts[a - 1], ts[b]  # the frames from a-1 to b are all alike
        if t1 - t0 >= STILL_S:
            stills.append((t0, t1))
    cuts = []
    for a, b in _runs([c > CUT for c in ch]):
        x, y = ts[a - 1], ts[b]  # the last frame before, the first after
        # not the opening draw-on, nor the fade at the end
        if (b - a + 1) * step <= CUT_MAX_S and x >= 0.5 and y < ts[-1] - 0.3:
            cuts.append((x, y))

    lines = ["Motion, from frames every %.2f s:" % step]
    if cuts:
        lines.append(
            "- Cuts or transitions at %s. For each, the sheet shows the frame before, the frame "
            "after and one a second later: see that something carries over from one scene to the "
            "next (a character, an object, the camera's move), and that the new scene has its "
            "subject in frame, not an empty stage waiting for it."
            % ", ".join("%.1f s" % ((x + y) / 2) for x, y in cuts)
        )
    else:
        lines.append("- No cuts: one continuous shot.")
    if stills:
        for t0, t1 in stills:
            lines.append(
                "- Still for %.1f s, from %.1f to %.1f s: nothing on screen moves. Give it motion "
                "(a slow camera drift or push, a character's small action, something drawing on)."
                % (t1 - t0, t0, t1)
            )
    else:
        lines.append("- Nothing holds still for %g s or more." % STILL_S)

    rows = [
        (
            "cut at %.1f s" % ((x + y) / 2),
            [(x, "before"), (y, "after"), (min(y + 1, ts[-1]), "+1 s")],
        )
        for x, y in cuts[:SHEET_CUTS]
    ] + [
        ("still %.1f-%.1f s" % (x, y), [(x, "start"), ((x + y) / 2, "middle"), (y, "end")])
        for x, y in stills[:SHEET_STILLS]
    ]
    if not rows:
        return "\n".join(lines), False
    near = lambda t: min(fs, key=lambda f: abs(f[0] - t))[1]  # noqa: E731
    w0, h0 = Image.open(fs[0][1]).size  # the film's own shape: a square film is not squeezed
    W, top = 480, 30
    H = round(W * h0 / w0)
    sheet = Image.new("RGB", (3 * W + 20, len(rows) * (H + top + 6)), "white")
    draw = ImageDraw.Draw(sheet)
    font = _font(22)
    for r, (label, cells) in enumerate(rows):
        y = r * (H + top + 6)
        for c, (t, what) in enumerate(cells):
            x = c * (W + 10)
            sheet.paste(Image.open(near(t)).convert("RGB").resize((W, H)), (x, y + top))
            draw.text(
                (x + 4, y + 5), "%s -- %s (%.2f s)" % (label, what, t), fill="black", font=font
            )
    os.makedirs(os.path.dirname(sheet_path), exist_ok=True)
    sheet.save(sheet_path)
    lines.append("Read %s to see them." % shown)
    return "\n".join(lines), True


# ------------------------------------------------------------------ what the drawing code says
# sketch/probe.js plays a film every tenth of a second without painting it and reports what each
# cast member's functions drew, where, under what transform and inside what clip. events() reads
# that for the moments a film breaks between two review stills. Nothing is asked of how a film is
# written: who is somebody is worked out from the drawing itself (a room fills the frame, a sofa
# never leaves its place in the world, a carrier has others drawn inside it; what is left moves).
# These only point: each becomes a sentence and a close-up to look at, never a verdict.
SEEN_ALPHA = 0.3  # fainter than this, a thing is fading in or out and is not counted
STATIC = 60  # world units: a thing that strays less than this all film long is furniture
BODY = 0.004  # of the frame: a pose's usual size on screen; smaller is a sparkle, not somebody
NEAR = 0.12  # of the frame: two boxes this close are one body changing pose, not two bodies
BRIEF_S = 1.0  # two poses that otherwise take turns, both on screen for at most this: a double
SQUASH, SLIVER = 0.6, 0.45  # the ratio of a body's two scales: under these, squashed / a sliver
SQUASH_MOVES = 0.25  # ... and changing by this much within the second: a held squash is a shadow
JUMP = 0.3  # of the view's width, in one step with no cut: a jump
# of a body, hidden by the clip it was drawn through, for this long. Measured on the bench: a cat
# inside her carrier loses 25% of her box to its opening and looks right; one too big for the
# opening she is coming out of loses 49-60%; the same scene with a taller carrier, 0%.
HIDDEN, HIDDEN_S = 0.3, 0.3
# a colour laid over the whole frame, and coming or going: its opacity moving this much within
# this long. An evening tint multiplied over a living room rose from 0 to 0.34 in two seconds
# ("the screen all changes the color like a filter is applied", said its owner). A textured
# background is a translucent fill over the frame too, but the same one all film long.
VEIL, VEIL_S = 0.08, 2.0
# ... and showing: the tint above moved the median pixel by 17-25 of 255; a veil nobody could
# see (a film's flash glow building up off the frame) by 0
VEIL_SEEN = 6
# The camera, cut for no reason. Warrior Cats episode 2 (ch7tno, 2026-11-30) cut on nearly every
# spoken line of a conversation where nobody moved -- shots of 1.2-2.4 s, 96 cuts in 7 minutes --
# and 15 of those cuts went from a close-up to the same close-up a little shifted or zoomed
# (x1.05-x1.19, under a third of the view): "the same scenes for no reason have constant random
# camera changing", said its owner. A snap is the view leaping in one probe step, many times more
# than in the steps on either side (an eased push changes about as much every step).
SNAP = 0.03  # of the view (or log-zoom) in one step: under this, the camera is moving, not leaping
SNAP_X = 4.0  # ... and this many times the larger neighbouring step
# a cut that keeps the same people at almost the same size and place: a jump cut. _cam_cuts's own
# line (x1.25, 0.3 of the view) is where a cut starts to read as a new shot.
# a conversation cut too often: CHOP_N cuts in a row, each shot under CHOP_S on average, while
# the people on screen stay where they are (a chase is cut fast on purpose; they run in it)
CHOP_N, CHOP_S = 5, 3.0
CHOP_STILL = 0.25  # of the view: the people on screen move less than this across the stretch
# most telling first
KINDS = (
    "double",
    "cut",
    "apart",
    "into",
    "sliver",
    "wash",
    "jump",
    "squash",
    "reframe",
    "fast",
    "flat3d",
    "choppy",
    "overtext",
    "covered",
    "edge",
    "straddle",
    "crowded",
    "headroom",
    "room",
    "shot",
    "text",
    "small",
    "pop",
    "meant",
)
# what a [meant] shot in the shot list sets aside (studio/shots.py): what the frame cuts, and how it
# is composed round its subject -- never a glitch (a double, a jump), nor the camera's pace
FRAMING = ("edge", "overtext", "text", "headroom", "room")


def shown(events, d):
    """The events a viewer could see: a wash is kept only when the frames in folder d (as
    tools.motion() renders them) change colour with it -- the median pixel moves by
    VEIL_SEEN or more of 255 between its start and its end. The drawing code also lays
    translucent colour over the frame that changes nothing on screen (a glow whose bright
    middle is off the frame): told as a filter being switched on, it sent a reader looking
    for a tint that was not there. Other kinds pass as they are."""
    fs = _frames(d)
    if not fs:
        return events
    near = lambda t: min(fs, key=lambda f: abs(f[0] - t))[1]  # noqa: E731
    small = lambda p: np.asarray(  # noqa: E731
        Image.open(p).convert("RGB").resize((96, 54), Image.BILINEAR), dtype=np.int16
    ).reshape(-1, 3)
    out = []
    for e in events:
        if e["kind"] == "wash":
            a, b = near(e["t0"]), near(e["t1"])
            if a == b or float(np.max(np.abs(np.median(small(b) - small(a), axis=0)))) < VEIL_SEEN:
                continue
        out.append(e)
    return out


def _clock2(t):
    return "%d:%04.1f" % (t // 60, t % 60)


def _scopes(report):
    """[(t, cam, [scope])] from probe.js's report; a scope is a dict with the box in frame
    fractions, its centre in world units, and whether enough of it is on the frame to see."""
    keys, W, H = report["keys"], report["w"], report["h"]
    out = []
    for f in report["frames"]:
        cam, ss = f.get("cam"), []
        for row in f["s"]:
            k, x0, y0, x1, y1, ops, an_max, _an_min, cut, clipped, alpha, ov, parent = row[:13]
            solid = row[13] if len(row) > 13 and row[13] else None
            x0, y0, x1, y1 = x0 / 1000, y0 / 1000, x1 / 1000, y1 / 1000
            box = max(1e-9, (x1 - x0) * (y1 - y0))
            vis = max(0.0, min(1, x1) - max(0, x0)) * max(0.0, min(1, y1) - max(0, y0))
            cx, cy = (x0 + x1) / 2 * W, (y0 + y1) / 2 * H
            member, _, fn = keys[k].partition(".")
            ss.append(
                {
                    "key": keys[k],
                    "member": member,
                    "fn": fn,
                    "box": (x0, y0, x1, y1),
                    "solid": tuple(v / 1000 for v in solid) if solid else None,
                    "on": alpha >= SEEN_ALPHA and not ov and (vis / box >= 0.15 or vis >= 0.01),
                    "inside": x0 >= 0.02 and x1 <= 0.98 and y0 >= 0.02 and y1 <= 0.98,
                    "world": ((cx - cam[1]) / cam[0], (cy - cam[2]) / cam[0]) if cam else (cx, cy),
                    "an": an_max,
                    "cut": cut,
                    "clipped": bool(clipped),
                    "ov": bool(ov),
                    "parent": keys[parent] if parent >= 0 else None,
                    "ops": ops,
                }
            )
        out.append((f["t"], cam, ss))
    return out


def _cam_cuts(frames, W):
    """Indices i where the camera cut between frame i-1 and i (a jump of the view, not a move)."""
    cuts = set()
    for i in range(1, len(frames)):
        a, b = frames[i - 1][1], frames[i][1]
        if not a or not b:
            continue
        xa, xb = (W / 2 - a[1]) / a[0], (W / 2 - b[1]) / b[0]
        ya, yb = -a[2] / a[0], -b[2] / b[0]
        view = W / max(a[0], b[0])
        zoom = max(a[0], b[0]) / max(1e-9, min(a[0], b[0]))
        if zoom > 1.25 or abs(xa - xb) > 0.3 * view or abs(ya - yb) > 0.3 * view:
            cuts.add(i)
    return cuts


def _view(cam, W, H):
    """A probe frame's cam [scale, tx, ty] -> (centre x, centre y, zoom) in world units."""
    return ((W / 2 - cam[1]) / cam[0], (H / 2 - cam[2]) / cam[0], cam[0])


def _snaps(frames, W, H):
    """Indices i where the camera leapt between frame i-1 and i: a cut or a jump of framing, not
    a move. -> {i: (zoom ratio, shift as a share of the view)}."""
    d, v = [0.0], [None]
    for i in range(1, len(frames)):
        a, b = frames[i - 1][1], frames[i][1]
        if not a or not b:
            d.append(0.0)
            v.append(None)
            continue
        (xa, ya, za), (xb, yb, zb) = _view(a, W, H), _view(b, W, H)
        view = W / max(za, zb)
        zoom = max(za, zb) / max(1e-9, min(za, zb))
        shift = max(abs(xa - xb), abs(ya - yb)) / view
        d.append(max(math.log(zoom), shift))
        v.append((zoom, shift))
    out = {}
    for i in range(1, len(frames)):
        around = max(d[i - 1] if i > 1 else 0.0, d[i + 1] if i + 1 < len(d) else 0.0)
        if d[i] >= SNAP and d[i] >= SNAP_X * around:
            out[i] = v[i]
    return out


def _camera(frames, on, people, t_of, W, H, add):
    """reframe: a cut to the same people at almost the same framing (a jump cut); choppy: a
    stretch cut every line or two while the people in it stay where they are. people: the keys
    big enough to be somebody, sitting ones included (a cat who sits through a whole scene is
    furniture to the other checks, and exactly who a conversation's shots are of)."""
    snaps = _snaps(frames, W, H)
    who = lambda i: {s["member"] for s in on[i] if s["key"] in people}  # noqa: E731
    for i, (zoom, shift) in sorted(snaps.items()):
        if zoom > 1.25 or shift > 0.3:
            continue
        a, b = who(i - 1), who(i)
        if people and a != b:
            continue  # another subject: a cut to a reaction, the same place seen again
        add(
            "reframe",
            i - 1,
            i,
            ", ".join(sorted(a)) or "the shot",
            "the camera jumps to almost the same picture at %s (%s closer or wider, moved %d%% "
            "of the frame): a jump cut. Hold the shot, or move the camera there smoothly, or cut "
            "to something plainly different" % (_clock2(t_of[i]), "x%.2f" % zoom, 100 * shift),
        )
    idx = sorted(snaps)
    runs, k = [], 0
    while k + CHOP_N <= len(idx):
        j = k + CHOP_N - 1
        if t_of[idx[j]] - t_of[idx[k]] <= (CHOP_N - 1) * CHOP_S:
            while j + 1 < len(idx) and t_of[idx[j + 1]] - t_of[idx[j]] <= CHOP_S:
                j += 1
            runs.append((idx[k], idx[j], j - k + 1))
            k = j + 1
        else:
            k += 1
    for i0, i1, n_cuts in runs:
        moved = 0.0
        for m in {s["key"] for i in range(i0, i1 + 1) for s in on[i] if s["key"] in people}:
            ps = [s["world"] for i in range(i0, i1 + 1) for s in on[i] if s["key"] == m]
            view = W / max(1e-9, (frames[i0][1] or [1])[0])
            span = max(max(p[0] for p in ps) - min(p[0] for p in ps), 0)
            moved = max(moved, span / view)
        if moved > CHOP_STILL:
            continue
        add(
            "choppy",
            i0 - 1,
            i1,
            "the film",
            "the camera cuts %d times from %s to %s (a shot every %.1f s) while the people in it "
            "stay where they are: it reads as the camera changing at random. Hold a shot for a "
            "few lines and cut only when something new is to be seen"
            % (
                n_cuts,
                _clock2(t_of[i0]),
                _clock2(t_of[i1]),
                (t_of[i1] - t_of[i0]) / max(1, n_cuts - 1),
            ),
        )


def _index_runs(idx):
    """[(first, last)] runs of consecutive integers in idx."""
    idx = sorted(idx)
    runs, a = [], None
    for j, i in enumerate(idx):
        if a is None:
            a = i
        if j + 1 == len(idx) or idx[j + 1] != i + 1:
            runs.append((a, i))
            a = None
    return runs


# A figure in two pieces (probe.js `g`), and words set small (`x`). Both are measured, not judged:
# Leo episode 11 (odoais, 2026-10-09) showed a boy from behind with his head and cap floating over
# his shoulders for 17 s and a phone message 14 px tall, went through a reader who was not asked
# about either, and came back from its owner ("Mickey's head is disconnected", "Mom's call is
# unclear if it's a call or text").
APART_S = 1.5  # a figure split for this long is seen (a boiling line opens a gap for a moment)
SMALL = 0.030  # of the frame's height: type smaller than this on the finished frame (32 px of 1080)
SMALL_S = 1.5  # ... shown this long is there to be read
SMALL_MAX = 6  # the smallest ones are told; a chart's twenty labels are one finding, not twenty


def _where(x0, y0, x1, y1):
    cx, cy = (x0 + x1) / 2000, (y0 + y1) / 2000
    col = "left" if cx < 0.36 else "right" if cx > 0.64 else "middle"
    row = "top" if cy < 0.36 else "bottom" if cy > 0.64 else "middle"
    return "the middle" if (col, row) == ("middle", "middle") else "the %s %s" % (row, col)


def _apart(report, t_of, step):
    """Events for figures drawn in two pieces, one above the other with nothing between."""
    keys, out = report.get("keys") or [], []
    at = {}  # who -> {frame index: (gap, box)}
    for i, f in enumerate(report["frames"]):
        for x0, y0, x1, y1, gap, k in f.get("g") or ():
            who = keys[k].partition(".")[0] if 0 <= k < len(keys) else "a figure"
            if gap > at.setdefault(who, {}).get(i, (0, None))[0]:
                at[who][i] = (gap, (x0, y0, x1, y1))
    for who, fr in at.items():
        for i0, i1 in _index_runs(fr):
            if (i1 - i0 + 1) * step < APART_S:
                continue
            gap, box = max((fr[i] for i in range(i0, i1 + 1)), key=lambda v: v[0])
            out.append(
                {
                    "t0": round(t_of[i0], 2),
                    "t1": round(t_of[i1], 2),
                    "kind": "apart",
                    "who": who,
                    "text": "%s is drawn in two pieces from %s to %s, in %s of the frame: its upper "
                    "part sits above the rest with a gap of %d%% of its height between them (a "
                    "head or a hat that is not joined to its body?)"
                    % (who, _clock2(t_of[i0]), _clock2(t_of[i1]), _where(*box), round(gap / 10)),
                }
            )
    return out


def _small(report, t_of, step):
    """Events for words set too small to read on the finished frame, the smallest first."""
    H, at = report.get("h") or 1080, {}  # text -> {frame index: height in thousandths}
    for i, f in enumerate(report["frames"]):
        for _x0, _y0, _x1, _y1, hgt, text in f.get("x") or ():
            if hgt < SMALL * 1000:
                at.setdefault(text, {})[i] = min(hgt, at.get(text, {}).get(i, 1000))
    out = []
    for text, fr in at.items():
        for i0, i1 in _index_runs(fr):
            if (i1 - i0 + 1) * step < SMALL_S:
                continue
            hgt = min(fr[i] for i in range(i0, i1 + 1))
            out.append(
                {
                    "t0": round(t_of[i0], 2),
                    "t1": round(t_of[i1], 2),
                    "kind": "small",
                    "who": text,
                    "size": hgt,
                    "text": "the words %r are set %d px tall on a %d px frame from %s to %s: too "
                    "small to read at normal speed (words the story needs want %d px or more)"
                    % (
                        text,
                        round(hgt * H / 1000),
                        H,
                        _clock2(t_of[i0]),
                        _clock2(t_of[i1]),
                        round(H / 30),
                    ),
                }
            )
    out.sort(key=lambda e: (e["size"], e["t0"]))
    return [{k: v for k, v in e.items() if k != "size"} for e in out[:SMALL_MAX]]


# A page shown small (probe.js `p`). Research films show real pages to be read, and the Anthropic IPO
# pilot (2026-10-21) put a one-card ranking table in the middle of empty paper at a third of the
# frame's width, and a montage of pages as thumbnails: readable to nobody on a phone. Measured, not
# judged: a photograph of a person shown small is fine, so the reader decides.
PIC_W, PIC_H = 0.42, 0.55  # the largest picture on screen narrower AND shorter than these shares
PIC_S = 2.0  # ... for this long
PIC_MAX = 4


def _small_pictures(report, t_of, step):
    """Events for a large picture (a page) that is the biggest on screen yet shown small."""
    names, at = report.get("pics") or [], {}  # name -> {frame index: (w, h) in thousandths}
    for i, f in enumerate(report["frames"]):
        ps = f.get("p") or ()
        if not ps:
            continue
        x0, y0, x1, y1, k = max(ps, key=lambda p: (p[2] - p[0]) * (p[3] - p[1]))
        w, h = x1 - x0, y1 - y0
        if w < PIC_W * 1000 and h < PIC_H * 1000 and 0 <= k < len(names):
            at.setdefault(names[k], {})[i] = (w, h)
    out = []
    for name, fr in at.items():
        for i0, i1 in _index_runs(fr):
            if (i1 - i0 + 1) * step < PIC_S:
                continue
            w, h = max((fr[i] for i in range(i0, i1 + 1)), key=lambda v: v[0] * v[1])
            out.append(
                {
                    "t0": round(t_of[i0], 2),
                    "t1": round(t_of[i1], 2),
                    "kind": "small",
                    "who": name,
                    "text": "the picture %s is the largest thing on screen from %s to %s but is "
                    "shown at most %d%% of the frame wide and %d%% tall: if it is a page whose "
                    "words are meant to be read, they cannot be on a phone (a page to read wants "
                    "most of the frame's width)"
                    % (name, _clock2(t_of[i0]), _clock2(t_of[i1]), round(w / 10), round(h / 10)),
                }
            )
    out.sort(key=lambda e: e["t0"])
    return out[:PIC_MAX]


# What the frame's edge cuts, held long enough to be a choice and not a thing passing (probe.js `e`,
# and the cast's own boxes). Umbrella, the directing bakeoff (2026-12-02): a girl cut just below the
# knees, "MARKET DAY" short of its first letters, a strip of a page and a sliver of a tram at the
# edges -- "objects were cut, not considering the rules of cutting the frames", said its owner. Each
# is measured, not judged: words are never cut; a thing is whole in frame, or cut boldly (between
# EDGE_SLIVER and EDGE_NICK of it showing), never a sliver nor a nick; a standing figure is never
# cut through the legs nor at the neck while its body is in.
EDGE_S = 1.2  # cut this long: held, not passing through the edge in a move
EDGE_SLIVER, EDGE_NICK = 0.15, 0.85  # of a thing's own area on the frame
EDGE_BACKDROP = 0.45  # of the frame: a picture this big is a backdrop or a page to move across
EDGE_TINY = 0.003  # ... and this small, a raindrop
EDGE_TALL = 1.5  # a picture this many times taller than wide is a standing figure
EDGE_LEGS = (0.55, 0.97)  # of a figure's height on the frame when the bottom edge cuts it: its legs
EDGE_MAX = 6


def _wholes(frames, people, seen=False):
    """[{member: its whole box}] a frame: the union of a person's own cast calls on it, in
    thousandths (not the overlay, not a call made inside another's). seen: only what is on screen,
    and round its opaque marks where the probe gives them (`solid`: a figure, not its glow)."""
    out = []
    for _, _, ss in frames:
        whole = {}
        for sc in ss:
            if sc["ov"] or sc["parent"] or sc["key"] not in people or (seen and not sc["on"]):
                continue
            b = [v * 1000 for v in ((seen and sc["solid"]) or sc["box"])]
            m = whole.get(sc["member"])
            whole[sc["member"]] = b if not m else [min(m[0], b[0]), min(m[1], b[1]), max(m[2], b[2]), max(m[3], b[3])]
        out.append(whole)
    return out


def _side(x0, y0, x1, y1):
    """Which edge of the frame cuts the box (thousandths) most."""
    over = {"left": -x0, "right": x1 - 1000, "top": -y0, "bottom": y1 - 1000}
    return max(over, key=over.get)


def _edge_state(x0, y0, x1, y1, figure):
    """How the frame's edge cuts a thing (thousandths, its whole box): None (whole, or cut boldly),
    or legs / neck / sliver / nick."""
    w, h = max(1e-9, x1 - x0), max(1e-9, y1 - y0)
    vw = max(0.0, min(1000, x1) - max(0, x0))
    vh = max(0.0, min(1000, y1) - max(0, y0))
    share = vw * vh / (w * h)
    if share <= 0 or share >= 0.995:
        return None
    if figure and x0 >= -5 and x1 <= 1005:
        if y1 > 1000 and y0 >= -5 and EDGE_LEGS[0] <= vh / h <= EDGE_LEGS[1]:
            return "legs"
        if y0 < -5 and y1 <= 1000 and vh / h >= 0.6:
            return "neck"
    if share < EDGE_SLIVER:
        return "sliver"
    if share >= EDGE_NICK and not figure:
        return "nick"
    return None


def _edges(report, frames, people, t_of, step):
    """Events for words and things the frame's edge cuts, held for EDGE_S or more."""
    W, H = report.get("w") or 1920, report.get("h") or 1080
    at = {}  # (who, state) -> {frame index: (box, what)}
    for i, f in enumerate(report["frames"]):
        for tag, x0, y0, x1, y1, name in f.get("e") or ():
            if tag == "w":
                at.setdefault((name, "words"), {})[i] = ((x0, y0, x1, y1), "words")
                continue
            a = (x1 - x0) * (y1 - y0) / 1e6
            if a >= EDGE_BACKDROP or a < EDGE_TINY:
                continue
            tall = (y1 - y0) * H >= EDGE_TALL * (x1 - x0) * W
            st = _edge_state(x0, y0, x1, y1, tall)
            if st:
                at.setdefault((name, st), {})[i] = ((x0, y0, x1, y1), "picture")
    for i, whole in enumerate(_wholes(frames, people)):
        for who, b in whole.items():
            if (b[2] - b[0]) * (b[3] - b[1]) / 1e6 >= EDGE_BACKDROP * 2:
                continue
            st = _edge_state(*b, True)
            if st and st != "nick":
                at.setdefault((who, st), {})[i] = (tuple(b), "figure")
    say = {
        "words": "the words %r are cut by the %s edge of the frame from %s to %s: words are never "
        "cut -- move the camera or the words so they are whole on screen, with room round them",
        "legs": "%s is cut through the legs by the %s edge of the frame from %s to %s (at a knee or "
        "an ankle, which looks like an amputation): show the feet with ground under them, or frame "
        "higher -- at the hips, or the chest for a close-up",
        "neck": "%s has the head cut off by the %s edge of the frame from %s to %s while the body is "
        "in: give the head a little air above it, or go in close",
        "sliver": "only a sliver of %s shows at the %s edge of the frame from %s to %s: take it out "
        "of the shot or bring enough of it in to read as itself",
        "nick": "%s is cut by the %s edge of the frame by a little from %s to %s: bring it whole into "
        "the frame with room round it, or crop it boldly, on purpose",
    }
    out = []
    for (who, st), fr in at.items():
        for i0, i1 in _index_runs(fr):
            if (i1 - i0 + 1) * step < EDGE_S:
                continue
            box, what = fr[(i0 + i1) // 2]
            name = who if what != "picture" else "the picture %s" % who
            out.append(
                {
                    "t0": round(t_of[i0], 2),
                    "t1": round(t_of[i1], 2),
                    "kind": "edge",
                    "who": who,
                    "text": say[st] % (name, _side(*box), _clock2(t_of[i0]), _clock2(t_of[i1])),
                }
            )
    out.sort(key=lambda e: (e["t0"] - e["t1"], e["t0"]))  # the longest held first
    return sorted(out[:EDGE_MAX], key=lambda e: e["t0"])


# A camera move faster than the film. Star, the directing bakeoff (2026-12-02): a push from a
# two-shot to the star more than doubled the picture in 0.6 s, with speed lines, over a calm line
# of a bedtime story -- "too fast for the voice over, and overall video pace", said its owner. Measured
# over FAST_S, within one shot (probe.js `sh`) and outside a dissolve (`d`): a cut is not a move.
FAST_S = 0.3
FAST_ZOOM = 0.8  # log-zoom a second: the picture doubling in under 0.9 s
FAST_PAN = 0.6  # of the view's width a second


def _fast(report, frames, t_of, step):
    """Events for camera moves too fast for most films (action and a gag's snap excepted). A step
    _cam_cuts calls a cut is not a move either (a film made before probe.js recorded its shots)."""
    fs, W, H = report["frames"], report.get("w") or 1920, report.get("h") or 1080
    known = any("sh" in f for f in fs)  # the shots are recorded: a leap within one is a move
    n, k, cuts = len(fs), max(1, round(FAST_S / step)), set() if known else _cam_cuts(frames, W)
    hot = {}
    for i in range(n - k):
        a, b = fs[i], fs[i + k]
        if not a.get("cam") or not b.get("cam") or a.get("sh") != b.get("sh"):
            continue
        if any(fs[j].get("d") for j in range(i, i + k + 1)) or any(j in cuts for j in range(i + 1, i + k + 1)):
            continue
        (sa, xa, ya), (sb, xb, yb) = a["cam"][:3], b["cam"][:3]
        if sa <= 0 or sb <= 0:
            continue
        dt = b["t"] - a["t"]
        zr = abs(math.log(sb / sa)) / dt
        view = W / max(sa, sb)
        pr = math.hypot((W / 2 - xa) / sa - (W / 2 - xb) / sb, (H / 2 - ya) / sa - (H / 2 - yb) / sb) / view / dt
        if zr > FAST_ZOOM or pr > FAST_PAN:
            for j in range(i, i + k + 1):
                hot[j] = max(hot.get(j, 0), zr / FAST_ZOOM, pr / FAST_PAN)
    out = []
    for i0, i1 in _index_runs(hot):
        a, b = fs[i0]["cam"][0], fs[i1]["cam"][0]
        what = "a push in" if b > a * 1.1 else "a pull back" if a > b * 1.1 else "a pan"
        out.append(
            {
                "t0": round(t_of[i0], 2),
                "t1": round(t_of[i1], 2),
                "kind": "fast",
                "who": "the camera",
                "text": "the camera makes %s in %.1f s from %s to %s (zoom %.2f to %.2f): fast enough "
                "to blur, quicker than the words over it -- unless this moment is action or a gag's "
                "snap, give the move two or three seconds, landing on its word"
                % (what, t_of[i1] - t_of[i0], _clock2(t_of[i0]), _clock2(t_of[i1]), a, b),
            }
        )
    return out


# Words over a face (probe.js `tx`: every piece of words on the frame, any size). A title or a label
# laid across a face hides the one thing a viewer looks at; over the rest of a body it is often a
# label meant for it (a name tag, a word on a shirt), so that is told to the author only. Measured,
# not judged, held EDGE_S like an edge. Where a face is:
#   - a face found in one of the film's own pictures (sketch-render's report.faces, put on the frame
#     through probe.js `pp`): a painted film's people, a collage's cut-outs. Only words drawn after
#     the picture count (`order`): under it they are hidden;
#   - a head the engine lays out (`fg`): SK.head's face, an actor's head;
#   - and, a guess, the top FACE_PART of a figure the cast draws (its solid box), or of a tall picture
#     when no faces could be looked for in it; never a box wider than FACE_WIDE times its height: a
#     band across the frame is a cast call's sky or shelf, not a person (siq2kd). A guess is `text`,
#     told to the author only: a member's calls hold its props too (cc2ol7's queen came with her
#     carrier, and her name tag sat on her crown), and every face the guess raised on 31 films of
#     2026-11 was wrong. Only a measured face is `overtext`.
FACE_PART = 0.3  # the top of a figure's box that is its head, for an upright figure
FACE_WIDE = 2.5  # a box this many times wider than tall has no head where FACE_PART looks
FACE_HEAD = 0.85  # of a head the engine lays out, from its top: its last sixth is the chin, where
# a name plate under a face sits (two films of 2026-11, a host's name under her face)
OVER_MIN = 0.2  # of the words' own box lying over a face, with their middle on it: words beside a
# face (a cat's "lick" by her cheek, a "MMF!" by a muzzle) are a sound drawn where it is made
FACE_COVER = 0.15  # ... or of the face's own box under the words, wherever their middle is: a long
# banner run across a cheek ("Oh My Goodness!", 57kxox)
FACE_SHOWS = 0.5  # of a found face on the frame (through its picture's clip), its eyes and its brows
FACE_CUT = 0.1  # (all but this much of the face's height over them), or it is not counted: the
# mouth of a face the frame's top cuts at the eyes is not one a title hides (mzbcel, 2026-12-03)
OVER_MAX = 6


def _figure_pictures(f, W, H, pages=()):
    """{"the picture <name>": box} for the tall named pictures (`im`) of one probe frame; not a
    page (an upload or a web grab, probe.js `pics`: a phone's screenshot stands tall too)."""
    out = {}
    for x0, y0, x1, y1, name in f.get("im") or ():
        if name in pages:
            continue
        a = (x1 - x0) * (y1 - y0) / 1e6
        if a >= EDGE_BACKDROP or a < EDGE_TINY or (y1 - y0) * H < EDGE_TALL * (x1 - x0) * W:
            continue
        out["the picture %s" % name] = [x0, y0, x1, y1]
    return out


def _figures(report, frames, people):
    """[{who: (box, head)}] a frame, in thousandths: every figure a framing check is composed round
    -- a person the cast draws (its whole box), one the engine draws for the film's own code (probe.js
    `fg`: SK.actor, SK.head, with the head where the engine put it), and a tall picture of the film's
    own (`im`: a painted or cut-out figure). head is a box, None (the top FACE_PART is the head) or
    False (the faces are known some other way: report.faces). Only what is on screen."""
    W, H = report.get("w") or 1920, report.get("h") or 1080
    wholes = _wholes(frames, people, seen=True)
    looked = report.get("faces") or {}
    out = []
    for i, f in enumerate(report["frames"]):
        figs = {who: (b, None) for who, b in (wholes[i] if i < len(wholes) else {}).items()}
        for who, b in _figure_pictures(f, W, H, set(report.get("pics") or ())).items():
            figs[who] = (b, False if who[len("the picture ") :] in looked else None)
        for x0, y0, x1, y1, hx0, hy0, hx1, hy1, name in f.get("fg") or ():
            box = max(1e-9, (x1 - x0) * (y1 - y0))
            vis = max(0, min(1000, x1) - max(0, x0)) * max(0, min(1000, y1) - max(0, y0))
            if vis / box < 0.15 and vis < 1e4:
                continue  # off the frame, or nearly
            head = (hx0, hy0, hx1, hy1) if hx1 > hx0 and hy1 > hy0 else None
            if name in figs:  # drawn twice (a pose over a figure): one box round both
                (a, ha) = figs[name]
                box_ = [min(a[0], x0), min(a[1], y0), max(a[2], x1), max(a[3], y1)]
                figs[name] = (box_, ha or head)
            else:
                figs[name] = ([x0, y0, x1, y1], head)
        out.append(figs)
    return out


def _picture_faces(report):
    """[{who: (face box, order)}] a frame: the faces report.faces found in the film's pictures, put
    where each draw of the picture (`pp`) lands, what of each shows through the picture's clip."""
    looked = report.get("faces") or {}
    out = []
    for f in report["frames"]:
        got = {}
        for row in f.get("pp") or ():
            if len(row) < 13 or not looked.get(row[12]):
                continue
            bx0, by0, bx1, by1, vx0, vy0, vx1, vy1, sx0, sy0, sx1, sy1, name = row[:13]
            order = row[13] if len(row) > 13 else 0
            if sx1 <= sx0 or sy1 <= sy0:
                continue
            kx, ky = (bx1 - bx0) / (sx1 - sx0), (by1 - by0) / (sy1 - sy0)
            for j, (fx0, fy0, fx1, fy1, *more) in enumerate(looked[name]):
                face = (bx0 + (fx0 - sx0) * kx, by0 + (fy0 - sy0) * ky, bx0 + (fx1 - sx0) * kx, by0 + (fy1 - sy0) * ky)
                fa = (face[2] - face[0]) * (face[3] - face[1])
                if fa <= 0 or _overlap(face, (vx0, vy0, vx1, vy1)) < FACE_SHOWS * fa:
                    continue
                eyes = by0 + (more[1] - sy0) * ky if len(more) > 1 else (face[1] + face[3]) / 2
                top = max(0, vy0)
                if not (top <= eyes <= min(1000, vy1)) or face[1] < top - FACE_CUT * (face[3] - face[1]):
                    continue  # its brows or eyes off the frame: a face the frame has cut already (an edge's)
                got["%s#%d" % (name, j)] = (face, order)
        out.append(got)
    return out


def _overlap(a, b):
    return max(0.0, min(a[2], b[2]) - max(a[0], b[0])) * max(0.0, min(a[3], b[3]) - max(a[1], b[1]))


def _covers(tb, face):
    """The words' box tb lies over the face: much of the words on it with their middle there, or
    much of the face under them."""
    ta = max(1e-9, (tb[2] - tb[0]) * (tb[3] - tb[1]))
    fa = max(1e-9, (face[2] - face[0]) * (face[3] - face[1]))
    o = _overlap(tb, face)
    mx, my = (tb[0] + tb[2]) / 2, (tb[1] + tb[3]) / 2
    return (o > OVER_MIN * ta and face[0] <= mx <= face[2] and face[1] <= my <= face[3]) or o > FACE_COVER * fa


def _overtext(report, frames, people, t_of, step):
    """Events for words on the frame lying over a figure's face (overtext) or the rest of it (text)."""
    keys = report.get("keys") or []
    cap = report.get("cap")
    W, H = report.get("w") or 1920, report.get("h") or 1080
    every = _figures(report, frames, people)
    painted = _picture_faces(report)
    at = {}  # (words, who, face) -> {frame index}
    where = {}  # a found face -> where on the frame it was first
    for i, f in enumerate(report["frames"]):
        figs, faces = every[i], painted[i] if i < len(painted) else {}
        if not figs and not faces:
            continue
        for x0, y0, x1, y1, words, *k in f.get("tx") or ():
            tb = (x0, y0, x1, y1)
            ta = max(1e-9, (x1 - x0) * (y1 - y0))
            if cap and cap[0] <= (x0 + x1) / 2 <= cap[2] and cap[1] <= (y0 + y1) / 2 <= cap[3]:
                continue  # the narration's own captions (captions.js), not the film's words
            by = keys[k[0]].partition(".")[0] if k and 0 <= k[0] < len(keys) else None
            order = k[1] if len(k) > 1 else None
            for who, (face, under) in faces.items():
                if (order is None or order > under) and _covers(tb, face):
                    at.setdefault((words, who, True), set()).add(i)
                    where.setdefault(who, _where(*face))
            for who, (b, hd) in figs.items():
                if who == by:
                    continue  # drawn by the figure itself: a word on its shirt, its own sign
                if hd:
                    head, part = (hd[0], hd[1], hd[2], hd[1] + FACE_HEAD * (hd[3] - hd[1])), True
                elif hd is None and (b[2] - b[0]) * W <= FACE_WIDE * (b[3] - b[1]) * H:
                    head, part = (b[0], b[1], b[2], b[1] + FACE_PART * (b[3] - b[1])), "top"
                else:
                    head, part = None, False
                if head and _covers(tb, head):
                    at.setdefault((words, who, part), set()).add(i)
                elif _overlap(tb, b) > OVER_MIN * ta:
                    at.setdefault((words, who, False), set()).add(i)
    out = []
    for (words, who, face), fr in at.items():
        if face is False:  # the body: what is not already told as its face or its top
            fr = fr - at.get((words, who, True), set()) - at.get((words, who, "top"), set())
        elif face == "top":
            fr = fr - at.get((words, who, True), set())
        if who in where:  # a face found in a picture: "a face in the picture comb"
            pic, name = who.rpartition("#")[0], "a face in the picture %s" % who.rpartition("#")[0]
            name_at = "%s (in %s of the frame)" % (name, where[who])
        else:
            pic, name, name_at = None, who, who
        for i0, i1 in _index_runs(fr):
            if (i1 - i0 + 1) * step < EDGE_S:
                continue
            a, b = _clock2(t_of[i0]), _clock2(t_of[i1])
            out.append(
                {
                    "t0": round(t_of[i0], 2),
                    "t1": round(t_of[i1], 2),
                    "kind": "overtext" if face is True else "text",
                    "who": name,
                    "text": (
                        "the words %r sit over %s from %s to %s: move them clear of the face, or "
                        "frame the shot so it shows" % (words, name_at, a, b)
                        if pic
                        else "the words %r sit over the face of %s from %s to %s: move them, or move %s"
                        % (words, who, a, b, who)
                        if face is True
                        else "the words %r sit over the top of %s, where its head would be, from %s to "
                        "%s: if they are not a label meant for it, move them clear of it" % (words, who, a, b)
                        if face == "top"
                        else "the words %r sit over %s (not the face) from %s to %s: if they are not "
                        "a label meant for it, move them clear of it" % (words, who, a, b)
                    ),
                }
            )
    out.sort(key=lambda e: (e["t0"] - e["t1"], e["t0"]))
    return sorted(out[:OVER_MAX], key=lambda e: e["t0"])


# Words covered, run off what they lie on, or on top of other words (probe.js `sf`, the surfaces
# near words, and `tx`'s order). The tax film of the motion-copy bakeoff (2026-12-04) typed
# "25-30%" in red with its first figure on a red strip of the invoice, drawn just before it: the
# "2" was gone for six seconds, and neither the reader nor the author saw it ("it is an often
# problem: objects placed at random at the edges, or covering each other without a reason", said
# its owner). Its plain twin stamped "NOT FOR FREELANCERS" across "Take home $1,400". What is
# measured, held EDGE_S:
#   - covered: something opaque drawn after the words lies over a letter of them (a card, a stamp, a
#     cut-out, a tape), or other words lie on them. Words hidden whole by what is over them, all of
#     it together (PUT_AWAY), are put away on purpose: a slip inside its envelope, under its label;
#   - straddle: the words lie partly on a surface drawn before them and partly off it -- a letter or
#     more on each side. The topmost surface under them that holds most of them (BACKING) is their
#     backing -- their own pill or card too: what lies under it does not count, and running a little
#     off it is running off it. Words on a ground of their own (a tape, a label) or outlined read on
#     anything and never straddle; a stamp's ink does. A tile of a pattern is no card (TILES), nor
#     are a figure's own fills (NOT_GROUND). Words on words, with nothing opaque drawn between
#     them, are covered -- a stamp's ink only when it covers them whole.
# Never compared: words with the thing that drew them or holds them (a card's own title, a tape's
# own word), the narration's captions, the same words twice (a shadow under them). Typed words are
# measured to their line: their box runs a descender's depth below it (INK), and a title sitting
# on a card's top edge, or a line of small type under a big figure, touched nothing (2026-12-04).
COVER_CH = 0.35  # of one letter's width (the words' width over their letters): under this, a touch.
# The tax film's strip took 0.55 of an average letter of "25-30%" -- most of its "2"
COVER_H = 0.3  # of the words' height: under this, a card's corner grazes the top of a line
ON_WHOLE = 0.97  # of the words' box on a surface: they sit on it
INK = 0.8  # of a typed line's box from its top: the letters (the rest is room for descenders)
PUT_AWAY = 0.9  # of the words under what is drawn over them, all of it together: hidden on purpose
# the drawn look's own fills, under every shape (a wall, a table): a sound word half over one is how a
# comic is drawn ("KRCH!" by a door), and a pile of drawn books lies spine over spine (cc2ol7), so
# words never straddle them nor are covered by them -- cards, strips, tapes, stamps, pictures and the
# film's own fills count (2026-12-04)
DRAWN_FILLS = ("wash", "ink", "hatch", "scratch", "face", "mark", "sketchRect")
# ... nor the fills of a figure the film draws in its own code (an SK.at group, the probe's figure):
# its parts, as a cast member's are. A count written on a palm on purpose ran past one finger's fill
# (dnufdq "7 / 21", its owner: "placed on the hand by design", 2026-12-04). And a stamp's ink lies
# over other words as it likes, so long as they still show ("a stamp can be placed over other text
# if it does not fully cover it"): only words a stamp covers whole are told.
FIGURE_FILLS = ("at",)
NOT_GROUND = DRAWN_FILLS + FIGURE_FILLS + ("stamp",)
# a tile of a pattern: a surface with TILES or more others of its size (within TILE_SIZE) on the frame --
# a striped wall (The Last Star's title), a brick wall (a4ucu2's counters), bunting (dg7vsy's "TY!").
# Words run across a pattern, not off a card. One thing drawn twice in one place is one (the tax
# film's strip: its paper, then its red).
TILES, TILE_SIZE = 2, 0.1
BACKING = 0.85  # of the words on one surface: their backing, though they run a little off it
# ("STAWKA x100" past its highlight, "24/7 PRACA OD ZARAZ" past its own pill: dg7vsy)
COVER_MAX = 6
# a group's own fills are the film's code drawing in it: "a shape the film fills" (probe.js GROUP)
GROUPS = ("layer", "at", "depth", "scene", "drawInto", "shake", "fx", "magic", "morph", "camera", "nudge", "inkOn", "screen")


def _bite(w, s):
    """How the box s lies over the words w (x0, y0, x1, y1, text): 0 not over a letter of them,
    1 over some of them, 2 over all of them."""
    x0, y0, x1, y1, text = w[:5]
    ox = min(x1, s[2]) - max(x0, s[0])
    oy = min(y1, s[3]) - max(y0, s[1])
    ww, wh = max(1e-9, x1 - x0), max(1e-9, y1 - y0)
    ch = ww / max(1, len(str(text).strip()))
    if ox < COVER_CH * ch or oy < COVER_H * wh:
        return 0
    return 2 if ox * oy >= ON_WHOLE * ww * wh else 1


def _off_too(w, s):
    """... and enough of the words off s to read as off it: a letter's width, or a third of a line."""
    x0, y0, x1, y1, text = w[:5]
    ox = min(x1, s[2]) - max(x0, s[0])
    oy = min(y1, s[3]) - max(y0, s[1])
    ch = (x1 - x0) / max(1, len(str(text).strip()))
    return (x1 - x0) - ox >= COVER_CH * ch or (y1 - y0) - oy >= COVER_H * (y1 - y0)


def _tiles(sfs):
    """The ids of the surfaces that are tiles of a pattern (TILES)."""
    boxes = {}
    for s in sfs:
        boxes.setdefault(tuple(round(v / 5) for v in s[:4]), s)  # one thing drawn twice: once
    out = set()
    cut = lambda b: (b[0] <= 0 or b[2] >= 1000, b[1] <= 0 or b[3] >= 1000)  # noqa: E731 -- by the frame
    for k, s in boxes.items():
        w, h = s[2] - s[0], s[3] - s[1]
        cx, cy = cut(s)
        if cx and cy:
            continue  # a ground cut on both sides: no tile
        like = 0
        for k2, o in boxes.items():
            ox, oy = cut(o)
            if k2 == k or (ox and oy):
                continue
            # a brick the frame cuts is a brick: only its uncut side is compared
            same_w = cx or ox or abs((o[2] - o[0]) - w) <= TILE_SIZE * max(w, 1)
            same_h = cy or oy or abs((o[3] - o[1]) - h) <= TILE_SIZE * max(h, 1)
            like += bool(same_w and same_h)
        if like >= TILES:
            out.add(s[6][0])
    return out


def _hidden(w, boxes, nx=16, ny=4):
    """The share of the words' box w under any of boxes."""
    x0, y0, x1, y1 = w[:4]
    n = 0
    for i in range(nx):
        cx = x0 + (i + 0.5) * (x1 - x0) / nx
        for j in range(ny):
            cy = y0 + (j + 0.5) * (y1 - y0) / ny
            n += any(b[0] <= cx <= b[2] and b[1] <= cy <= b[3] for b in boxes)
    return n / (nx * ny)


def _surface_name(name):
    """probe.js's name for a surface -> words for the author."""
    fn, _, pic = str(name or "").partition(":")
    if not fn or fn in GROUPS:
        if pic:
            return "the picture %s" % pic
        return "a shape the film's own code fills" + (" in an SK.%s" % fn if fn else "")
    return "an SK.%s (%s)" % (fn, pic) if pic else "an SK.%s" % fn


def _covered(report, t_of, step):
    """Events for words covered by what is drawn over them, run half off what they lie on, or lying
    on other words: covered / straddle."""
    cap = report.get("cap")
    at = {}  # (kind, words, what) -> {frame index}
    where = {}
    for i, f in enumerate(report["frames"]):
        ws = []
        for row in f.get("tx") or ():
            if len(row) < 7:
                continue  # a report from before the order was recorded
            x0, y0, x1, y1, text = row[:5]
            if cap and cap[0] <= (x0 + x1) / 2 <= cap[2] and cap[1] <= (y0 + y1) / 2 <= cap[3]:
                continue
            own = row[7] if len(row) > 7 else 0
            chain = set(row[8]) if len(row) > 8 and row[8] else set()
            as_ = row[9] if len(row) > 9 else 0
            ink = row[10] if len(row) > 10 and row[10] else None
            if ink:  # the letters themselves, from the font's metrics
                box = [*ink[:4], text]
            else:  # typed: to its line
                box = [x0, y0, x1, y0 + INK * (y1 - y0) if not as_ else y1, text]
            ws.append([box, row[6], own, chain, as_])
        for w_ in ws:  # an outline drawn as words of its own under the same words: both outlined
            if not w_[4] and any(
                o[4] == 1 and str(o[0][4]).strip() == str(w_[0][4]).strip() and _overlap(o[0], w_[0]) >= 0.8 * max(1e-9, (w_[0][2] - w_[0][0]) * (w_[0][3] - w_[0][1]))
                for o in ws
            ):
                w_[4] = 1
        if not ws:
            continue
        sfs = f.get("sf") or ()
        tiles = _tiles(sfs)
        related = lambda a, b: (a[2] and a[2] in b[3]) or (b[2] and b[2] in a[3])  # noqa: E731
        away = set()  # words hidden whole by what is drawn over them
        for n_, (w, order, own, chain, as_) in enumerate(ws):
            mine = lambda s: s[6][0] in chain or (own and own in s[6])  # noqa: E731
            under = [s for s in sfs if s[5] < order and s[6] and not mine(s)]
            # what hides them: surfaces drawn after them, and labels with a ground of their own
            hiders = [
                (s[:4], _surface_name(s[7]))
                for s in sfs
                if s[4] > order and s[6] and not mine(s) and str(s[7]).partition(":")[0] not in NOT_GROUND
            ]
            hiders += [
                (x[0][:4], "the words %r" % x[0][4])
                for x in ws
                if x[4] == 1 and x[1] > order and not related(x, ws[n_]) and str(x[0][4]).strip() != str(w[4]).strip()
            ]
            if hiders and _hidden(w, [h for h, _ in hiders]) >= PUT_AWAY:
                away.add(n_)
                continue
            bit = [(_overlap(w, h), name) for h, name in hiders if _bite(w, h)]
            if bit:
                name = max(bit)[1]
                at.setdefault(("covered", w[4], name), set()).add(i)
                where.setdefault((w[4], name), w[:4])
            if as_ == 1:
                continue  # words on a ground of their own
            # their backing, their own pill or card among them: what is under it is hidden, and words
            # running a little off it run off it
            cov = lambda s: _overlap(w, s) / max(1e-9, (w[2] - w[0]) * (w[3] - w[1]))  # noqa: E731
            backs = [s for s in sfs if s[5] < order and s[6] and cov(s) >= BACKING]
            back = max(backs, key=lambda s: s[5], default=None)
            floor = back[5] if back else -1
            maybe = [s for s in under if s[5] > floor] + ([back] if back and cov(back) < ON_WHOLE else [])
            for s in maybe:
                if str(s[7]).partition(":")[0] in NOT_GROUND or s[6][0] in tiles:
                    continue
                if _bite(w, s) == 1 and _off_too(w, s):
                    at.setdefault(("straddle", w[4], _surface_name(s[7])), set()).add(i)
                    where.setdefault((w[4], _surface_name(s[7])), w[:4])
        # words laid on other words: type, or a stamp's ink, over them -- both read at once
        for a in range(len(ws)):
            for b in range(len(ws)):
                wa, wb = ws[a], ws[b]
                if a in away or wb[4] == 1 or wa[1] >= wb[1] or str(wa[0][4]).strip() == str(wb[0][4]).strip():
                    continue  # b drawn after a, not a shadow of the same; a label's ground hides (above)
                if related(wa, wb):
                    continue  # one drawn inside the other's thing: a counter's digits, a headline's lines
                if not (_bite(wa[0], wb[0]) or _bite(wb[0], wa[0])):
                    continue
                both = (max(wa[0][0], wb[0][0]), max(wa[0][1], wb[0][1]), min(wa[0][2], wb[0][2]), min(wa[0][3], wb[0][3]))
                if any(
                    wa[1] < s[4] and s[5] < wb[1] and s[0] <= both[0] and s[1] <= both[1] and s[2] >= both[2] and s[3] >= both[3]
                    for s in sfs
                ):
                    continue  # something opaque drawn between them hides the lower ones there: a book on a book
                if wb[4] == 2:  # a stamp's ink: over words as it likes, unless it covers them whole
                    if _bite(wa[0], wb[0]) != 2:
                        continue
                    what = "the stamp %r" % wb[0][4]
                    at.setdefault(("covered", wa[0][4], what), set()).add(i)
                else:
                    what = "the words %r" % wb[0][4]
                    at.setdefault(("covered", wa[0][4], what), set()).add(i)
                where.setdefault((wa[0][4], what), wa[0][:4])
    out = []
    for (kind, words, what), fr in at.items():
        for i0, i1 in _index_runs(fr):
            if (i1 - i0 + 1) * step < EDGE_S:
                continue
            a, b = _clock2(t_of[i0]), _clock2(t_of[i1])
            place = _where(*where[(words, what)])
            if what.startswith("the stamp "):
                text = (
                    "the words %r (%s of the frame) lie wholly under %s from %s to %s: move the stamp "
                    "so some of them show" % (words, place, what, a, b)
                )
            elif kind == "straddle":
                text = (
                    "the words %r (%s of the frame) run off the edge of %s under them from %s to %s, "
                    "partly on it and partly off: set them wholly on it, or wholly clear of it"
                    % (words, place, what, a, b)
                )
            elif what.startswith("the words "):
                text = (
                    "the words %r (%s of the frame) lie under %s from %s to %s, one over the other: "
                    "move one of them clear" % (words, place, what, a, b)
                )
            else:
                text = (
                    "the words %r (%s of the frame) are covered by %s drawn over them from %s to %s: "
                    "move the words clear of it, or it clear of them" % (words, place, what, a, b)
                )
            out.append({"t0": round(t_of[i0], 2), "t1": round(t_of[i1], 2), "kind": kind, "who": words, "text": text})
    out.sort(key=lambda e: (e["t0"] - e["t1"], e["t0"]))
    return sorted(out[:COVER_MAX], key=lambda e: e["t0"])


# Room between things (probe.js `ly`): two cards or tags almost touching, a thing jammed against the
# edge of the card or border holding it, a whole card against the frame's edge. The owner, on the
# money Short's last seconds and the heist film (k3a7z3, 2026-12-07): "the number of objects is ok -
# the problem is the distance between all of them" -- its tags 6 px apart, its stars 13 px from
# their card's border, its name cards 17 px from the frame's white border. Measured on what the film
# lays out (cards, tags, pictures, words, and what holds them), never on scenery: a skyline's houses,
# a figure's parts, the drawn look's fills (DRAWN_FILLS), a pattern's tiles. Things touching or
# overlapping are one (a lid on its jar, a tab on its card, a card on its shadow).
GAP_ROOM = 0.2  # of the smaller one's smaller side: two pieces closer than this crowd each other
PAD_ROOM = 0.3  # of a thing's smaller side: closer than this to the edge of what holds it, jammed in
PAD_WORDS = 0.2  # ... of words' height: type sits closer in a pill, and a tilted card's box runs tall
CENTRED = 0.35  # a thing centred in what holds it, both ways to this, was fitted: a screen in its
# phone, a photo in its mat, words in their pill (money-b's phone, 2026-12-07)
NEAR_DRAW = 20  # draws: what is drawn on a card is drawn just after it; hearts flying over a house
# much later are not the house's (k3a7z3)
SIDE_CAP = 0.15  # of the frame's shorter side: the room asked for grows with a thing to this size, no
# further -- two big pictures 84 px apart are not crowded (the tax film's envelope and freelancer)
BIG = 0.4  # ... and a thing whose smaller side passes this is scenery (a shop front, a tram, a person):
# the edge and headroom checks frame it
# a picture holds nothing: what lies over a shop front or a tram is not laid out inside it (umbrella,
# interview: a timetable on a bus-stop sign, a sheet on a tram)
PICTURE_FNS = ("cutout", "image", "logo", "map", "newsprint", "window", "phone")
BAR = 250  # thousandths: a fill across the whole frame this thin or thinner is a strip holding things
SPACE_STILL = 10  # thousandths a row: a thing moving faster is passing, not laid out (hearts chasing a car)
EDGE_ROOM = 0.025  # of the frame's shorter side: a whole piece closer than this to the frame's edge
GAP_WANT, PAD_WANT = 0.35, 0.45  # what the author is asked to leave
FLUSH = 2.5  # px: closer than this, joined on purpose
NEST = 2  # thousandths: a box this far out of another still lies in it
SPACE_TILES = 5  # like-sized others among its neighbours: a tile of a pattern (bricks, bunting)
GROUND = 900  # thousandths: a fill this wide or tall is the ground, not a piece
FACING = 0.3  # of the smaller one's side: they face each other across the gap only when they share this
SPACE_S = 0.8  # held this long: a name card frozen for a beat is seen, and so is its crowding
SPACE_MAX = 4


def _space_items(f, cap):
    """The things in one frame's layout (ly) and its words, each {b, kind, name, words, chain}."""
    items = []
    for x0, y0, x1, y1, kind, first, chain, name in f.get("ly") or ():
        if x1 - x0 < 1 or y1 - y0 < 1:
            continue
        fn = str(name or "").partition(":")[0]
        if fn in DRAWN_FILLS or fn in ("at",):
            continue  # the drawn look's own fills, and a figure's parts: scenery
        if cap and cap[0] <= (x0 + x1) / 2 <= cap[2] and cap[1] <= (y0 + y1) / 2 <= cap[3]:
            continue
        ground = False
        if kind == "f" and ((x1 - x0 >= GROUND and y1 - y0 <= BAR) or (y1 - y0 >= GROUND and x1 - x0 <= BAR)):
            ground = True  # a strip across the frame (an episode's step bar): it holds its tags
        elif x1 - x0 >= GROUND or y1 - y0 >= GROUND:
            if kind != "l" or x1 - x0 < GROUND or y1 - y0 < GROUND:
                continue  # the ground, a road's line
            if x0 <= 5 and y0 <= 5 and x1 >= 995 and y1 >= 995:
                continue  # an outline on the frame's own edge: the frame
            ground = True  # an outline round the whole frame: a border, and it holds things
        b = [x0, y0, x1, y1]
        twin = next((o for o in items if o["kind"] != "w" and all(abs(p - q) <= NEST for p, q in zip(o["b"], b))), None)
        if twin:  # its fill and its outline: one thing
            continue
        items.append({"b": b, "kind": kind, "name": str(name or ""), "border": ground, "chain": set(chain or ()), "order": first or 0,
                      "id": chain[0] if chain else None})
    for row in f.get("tx") or ():
        x0, y0, x1, y1, text = row[:5]
        if cap and cap[0] <= (x0 + x1) / 2 <= cap[2] and cap[1] <= (y0 + y1) / 2 <= cap[3]:
            continue
        ink = row[10] if len(row) > 10 and row[10] else None
        b = list(ink[:4]) if ink else [x0, y0, x1, y0 + INK * (y1 - y0)]
        if b[2] - b[0] < 1 or b[3] - b[1] < 1 or not str(text).strip():
            continue
        chain = set(row[8]) if len(row) > 8 and row[8] else set()
        items.append({"b": b, "kind": "w", "name": "", "text": str(text).strip(), "border": False, "chain": chain, "order": row[6] if len(row) > 6 else 0,
                      "id": None})
    return items


def _inside(a, b):
    """a's box lies in b's (NEST of room)."""
    return a[0] >= b[0] - NEST and a[1] >= b[1] - NEST and a[2] <= b[2] + NEST and a[3] <= b[3] + NEST


def _area(b):
    return max(0, b[2] - b[0]) * max(0, b[3] - b[1])


def _space_label(it, kids):
    """Words for the author naming one thing: its words, its picture, or what drew it."""
    if it["kind"] == "w":
        return "the words %r" % it["text"]
    if it["border"]:
        return "the border drawn round the frame" if it["kind"] == "l" else "the strip across the frame"
    fn, _, pic = it["name"].partition(":")
    words = sorted((k for k in kids if k["kind"] == "w"), key=lambda k: (k["b"][1], k["b"][0]))
    what = "card" if not fn or fn in GROUPS else "SK.%s" % fn
    if words:
        return "the %s holding %r" % (what, words[0]["text"])
    if pic:
        return "the picture %s" % pic
    if it["kind"] == "l":
        return "an outlined shape" + (" (SK.%s)" % fn if fn and fn not in GROUPS else "")
    return _surface_name(it["name"])


def _space_frame(f, cap, W, H):
    """[(kind, a, b, gap px, want px, box)] for one frame: crowd (two pieces almost touching), pad (a
    thing jammed against the edge of what holds it), edge (a whole piece against the frame's)."""
    items = _space_items(f, cap)
    sx, sy = W / 1000.0, H / 1000.0
    n = len(items)
    # what holds each: the smallest thing (not words) its box lies in
    parent = [None] * n
    for i, it in enumerate(items):
        best = None
        for j, o in enumerate(items):
            if i == j or o["kind"] == "w" or _area(o["b"]) <= 1.05 * _area(it["b"]) or not _inside(it["b"], o["b"]):
                continue
            fn, _, pic = o["name"].partition(":")
            if pic or fn in PICTURE_FNS:
                continue  # a picture holds nothing
            if best is None or _area(o["b"]) < _area(items[best]["b"]):
                best = j
        parent[i] = best
    kids = [[] for _ in range(n)]
    for i, p in enumerate(parent):
        if p is not None:
            kids[p].append(items[i])
    # what each holds, all the way down (a card's words inside its pill)
    def under(j, seen=None):
        seen = seen if seen is not None else set()
        out = []
        for i, p in enumerate(parent):
            if p == j and i not in seen:
                seen.add(i)
                out.append(items[i])
                out += under(i, seen)
        return out
    holds = [under(j) if items[j]["kind"] != "w" else [] for j in range(n)]

    # a piece of the layout: words, a picture, a thing SK's own call drew (a card, a pill, a tape),
    # something holding words, or something holding two or more outlines or pieces (a meter of stars);
    # never scenery the film's code fills (a building and its sign)
    pieces = [False] * n

    def on_it(i, k):  # k drawn on i: just after it
        return 0 <= k["order"] - items[i]["order"] <= NEAR_DRAW

    def is_piece(i):
        it = items[i]
        fn = it["name"].partition(":")[0]
        if it["kind"] == "l":
            return False  # an arrow, a ring, a road's line: only a meter's row of them counts, in it
        if it["kind"] == "w" or ":" in it["name"] or (fn and fn not in GROUPS):
            return True
        if any(k["kind"] == "w" and on_it(i, k) for k in holds[i]):
            return True
        ks = [items[j] for j, p in enumerate(parent) if p == i]
        return len(ks) >= 2 and all(k["kind"] == "l" and on_it(i, k) for k in ks)

    for i in range(n):
        pieces[i] = not items[i]["border"] and is_piece(i)

    def gaps(a, b):  # px apart across x and y (negative: they overlap that way)
        return max(b[0] - a[2], a[0] - b[2]) * sx, max(b[1] - a[3], a[1] - b[3]) * sy

    # siblings touching or overlapping are one thing
    groups = {}
    for i in range(n):
        groups.setdefault(parent[i], []).append(i)
    out = []
    for p, ids in groups.items():
        root = {i: i for i in ids}

        def find(i):
            while root[i] != i:
                root[i] = root[root[i]]
                i = root[i]
            return i

        for x in range(len(ids)):
            for y in range(x + 1, len(ids)):
                a, b = ids[x], ids[y]
                if items[a]["kind"] == "w" and items[b]["kind"] == "w":
                    continue  # lines of words are set as their type is
                gx, gy = gaps(items[a]["b"], items[b]["b"])
                if gx <= FLUSH and gy <= FLUSH:
                    root[find(a)] = find(b)
        clusters = {}
        for i in ids:
            clusters.setdefault(find(i), []).append(i)
        cl = []
        for members in clusters.values():
            box = [min(items[i]["b"][0] for i in members), min(items[i]["b"][1] for i in members),
                   max(items[i]["b"][2] for i in members), max(items[i]["b"][3] for i in members)]
            if any(items[i]["border"] for i in members):
                continue  # a border holds things; it is no neighbour
            words = all(items[i]["kind"] == "w" for i in members)
            piece = any(pieces[i] for i in members)
            big = max(members, key=lambda i: (_area(items[i]["b"]) * (2 if items[i]["kind"] != "w" else 1)))
            if min((box[2] - box[0]) * sx, (box[3] - box[1]) * sy) > BIG * min(W, H):
                continue  # scenery
            by = set().union(*(items[i]["chain"] for i in members if items[i]["kind"] == "w"))
            pic = ":" in items[big]["name"] or items[big]["name"].partition(":")[0] in PICTURE_FNS
            outline = all(items[i]["kind"] == "l" for i in members)
            cl.append({"b": box, "words": words, "piece": piece, "by": by, "pic": pic, "outline": outline, "label": _space_label(items[big], holds[big]),
                       "w": (box[2] - box[0]) * sx, "h": (box[3] - box[1]) * sy,
                       "ink": min((items[i]["b"][3] - items[i]["b"][1]) * sy for i in members) if words else None})
        # a pattern's tiles: many of one size
        for c in cl:
            c["tile"] = sum(
                1 for o in cl
                if o is not c and abs(o["w"] - c["w"]) <= TILE_SIZE * max(c["w"], 1) and abs(o["h"] - c["h"]) <= TILE_SIZE * max(c["h"], 1)
            ) >= SPACE_TILES
        cap_ = SIDE_CAP * min(W, H)
        side = lambda c: min(cap_, c["ink"] if c["words"] else min(c["w"], c["h"]))  # noqa: E731
        # crowd: two pieces facing each other across a gap too small for them
        for x in range(len(cl)):
            for y in range(x + 1, len(cl)):
                a, b = cl[x], cl[y]
                if not (a["piece"] and b["piece"]) or (a["words"] and b["words"]) or (a["tile"] and b["tile"]):
                    continue
                gx, gy = gaps(a["b"], b["b"])
                if gx > FLUSH and gy < 0 and -gy >= FACING * min(a["h"], b["h"]):
                    gap = gx
                elif gy > FLUSH and gx < 0 and -gx >= FACING * min(a["w"], b["w"]):
                    gap = gy
                else:
                    continue
                s = min(side(a), side(b))
                if gap < GAP_ROOM * s:
                    la, lb = sorted((a["label"], b["label"]))
                    box = [min(a["b"][0], b["b"][0]), min(a["b"][1], b["b"][1]), max(a["b"][2], b["b"][2]), max(a["b"][3], b["b"][3])]
                    out.append(("crowd", la, lb, gap, math.ceil(GAP_WANT * s), box))
        # pad: a thing jammed against the edge of what holds it (sides set flush on purpose aside)
        if p is not None:
            pb = items[p]["b"]
            holder = _space_label(items[p], holds[p])
            if not (items[p]["border"] or pieces[p]):
                continue  # what scenery holds, or what passes over it
            for c in cl:
                if c["words"] and items[p]["id"] is not None and items[p]["id"] in c["by"]:
                    continue  # words the holder set itself (a sheet's label, a stamp's ring)
                if c["pic"]:
                    continue  # a photo in its frame or mat: the frame was made round it
                if c["words"] and len(cl) == 1:
                    continue  # a pill made round its words
                if c["outline"] and sum(1 for o in cl if o["outline"] and abs(o["h"] - c["h"]) <= TILE_SIZE * max(c["h"], 1)) < 2:
                    continue  # a lone outline (a ring round something); a meter's row of stars is measured
                d = {
                    "left": (c["b"][0] - pb[0]) * sx, "right": (pb[2] - c["b"][2]) * sx,
                    "top": (c["b"][1] - pb[1]) * sy, "bottom": (pb[3] - c["b"][3]) * sy,
                }
                near = [(v, k) for k, v in d.items() if v > FLUSH]
                if len(near) < 3:
                    continue  # set against two sides on purpose: a header strip, a jar's fill, a corner tab
                even = lambda u, w: abs(u - w) <= CENTRED * max(u, w, 1e-9)  # noqa: E731
                if even(d["left"], d["right"]) and even(d["top"], d["bottom"]):
                    continue  # fitted round it
                v, k = min(near)
                s = side(c)
                if v < (PAD_WORDS if c["words"] else PAD_ROOM) * s:
                    # a card in a card, both named by the same first words: name the outer one by its look
                    named = holder if holder != c["label"] else "the bigger %s round it" % holder.partition(" holding ")[0][4:]
                    out.append(("pad", c["label"], named + "|" + k, v, math.ceil(PAD_WANT * s), c["b"]))
        # edge: a whole piece, held by nothing, against the frame's edge
        else:
            room = EDGE_ROOM * min(W, H)
            for c in cl:
                if not c["piece"] or c["pic"] or c["b"][0] <= 0 or c["b"][1] <= 0 or c["b"][2] >= 1000 or c["b"][3] >= 1000:
                    continue
                d = {"left": c["b"][0] * sx, "right": (1000 - c["b"][2]) * sx, "top": c["b"][1] * sy, "bottom": (1000 - c["b"][3]) * sy}
                v, k = min((v, k) for k, v in d.items())
                if FLUSH < v < room:
                    out.append(("edge", c["label"], k, v, math.ceil(2 * room), c["b"]))
    return out


def _spacing(report, t_of, step):
    """Events for things laid out with too little room: crowded (two pieces almost touching, or a
    thing jammed against what holds it or against the frame's edge)."""
    cap = report.get("cap")
    W, H = report.get("w") or 1920, report.get("h") or 1080
    rows = [(i, f) for i, f in enumerate(report["frames"]) if "ly" in f]
    if not rows:
        return []
    every = max(step, min((b[1]["t"] - a[1]["t"] for a, b in zip(rows, rows[1:])), default=step))
    at = {}  # (kind, a, b) -> {layout row: (gap, want, box)}
    for j, (i, f) in enumerate(rows):
        for kind, a, b, gap, want, box in _space_frame(f, cap, W, H):
            at.setdefault((kind, a, b), {}).setdefault(j, (gap, want, box))
    found = []
    for (kind, a, b), js in at.items():
        still, prev = set(), None
        for j in sorted(js):
            box = js[j][2]
            if prev is not None and prev[0] == j - 1 and max(abs(u - w) for u, w in zip(box, prev[1])) > SPACE_STILL:
                prev = (j, box)
                continue  # moving: this row starts no run of its own with the last
            still.add(j)
            prev = (j, box)
        for j0, j1 in _index_runs(still):
            if (j1 - j0 + 1) * every < SPACE_S - 1e-6:
                continue
            # as it stands most of the run, not while it pops in
            seen = sorted((js[j] for j in range(j0, j1 + 1)), key=lambda g: g[0])
            gap, want, box = seen[len(seen) // 2]
            found.append([kind, [a], b, t_of[rows[j0][0]], t_of[rows[j1][0]], gap, want, box])
    # one after another against the same edge of the same thing (four name cards against the
    # border, each for a beat): one finding
    # ... and two pairs of the same kind of thing crowded at once (two rows of tags): one finding
    kind_of = lambda label: label.split(" holding ")[0]  # noqa: E731
    found.sort(key=lambda x: (x[0], x[2] if x[0] != "crowd" else (kind_of(x[1][0]), kind_of(x[2])), x[3]))
    joined = []
    for x in found:
        m = joined[-1] if joined else None
        if m and x[0] == "crowd" == m[0] and (kind_of(m[1][0]), kind_of(m[2])) == (kind_of(x[1][0]), kind_of(x[2])) and x[3] <= m[4]:
            pair = "%s and %s" % (x[1][0], x[2])
            if pair not in m[1] and pair != "%s and %s" % (m[1][0], m[2]):
                m[1].append(pair)
            m[4] = max(m[4], x[4])
            m[5], m[6] = min(m[5], x[5]), max(m[6], x[6])
            continue
        if m and x[0] != "crowd" and (m[0], m[2]) == (x[0], x[2]) and x[3] - m[4] <= 3.0:
            if x[1][0] not in m[1]:
                m[1].append(x[1][0])
            m[4] = max(m[4], x[4])
            m[5], m[6] = min(m[5], x[5]), max(m[6], x[6])
            continue
        joined.append(x)
    out = []
    for kind, names, b, t0, t1, gap, want, box in joined:
        place = _where(*box)
        if kind == "crowd" and len(names) > 1:
            a, b = names[0], "%s (and %s, the same)" % (b, "; ".join(names[1:]))
        else:
            a = names[0] if len(names) == 1 else "%s (and %s after it)" % (names[0], ", ".join(names[1:]))
        when = "from %s to %s" % (_clock2(t0), _clock2(t1))
        if kind == "crowd":
            text = (
                "%s and %s (%s of the frame) are %d px apart %s, almost touching: leave them "
                "at least %d px of room, the same between every two things that sit side by side"
                % (a, b, place, round(gap), when, want)
            )
        elif kind == "pad":
            holder, _, edge = b.rpartition("|")
            text = (
                "%s (%s of the frame) sits %d px from the %s edge of %s, which holds it, %s: "
                "give it at least %d px of room inside on every side, or make what holds it bigger"
                % (a, place, round(gap), edge, holder, when, want)
            )
        else:
            text = (
                "%s sits %d px from the %s edge of the frame %s: keep a margin of at least %d px "
                "round everything the frame lays out" % (a, round(gap), b, when, want)
            )
        who = names[0] if kind == "edge" else "%s / %s" % (names[0], b.rpartition("|")[0] if kind == "pad" else b)
        out.append({"t0": round(t0, 2), "t1": round(t1, 2), "kind": "crowded", "who": who, "text": text})
    # the same thing told once, where it lasts longest (a doormat against the frame's edge in four scenes)
    best = {}
    for e in out:
        if e["who"] not in best or e["t1"] - e["t0"] > best[e["who"]]["t1"] - best[e["who"]]["t0"]:
            best[e["who"]] = e
    out = sorted(best.values(), key=lambda e: (e["t0"] - e["t1"], e["t0"]))
    return sorted(out[:SPACE_MAX], key=lambda e: e["t0"])


# The shot list against the frame (studio/shots.py; prompt.md "Directing"): a shot the author planned
# close that shows its subject small, or one planned wide that the subject fills. Only two steps
# apart, and for the whole of the shot (a push in to close starts wider), so a medium called close
# is never a finding. Told to the author; the reader and the fix turn never see it.
SIZE_CLOSE = 1.6  # of the frame's height: a figure's whole box taller than this is a close shot ...
SIZE_CLOSE_SHOWS = 0.4  # ... and so is one the frame shows less than this share of
SIZE_WIDE = 0.5  # a figure whole on the frame and shorter than this is a wide shot
SIZE_MIN_S = 1.0  # a shot shorter than this is not measured
SIZE_NAMES = ("close", "medium", "wide")


def _size(b):
    """A figure's box (thousandths) -> (close / medium / wide, its height in frames, share shown)."""
    h = max(1e-9, b[3] - b[1]) / 1000
    shows = max(0.0, min(1000, b[3]) - max(0, b[1])) / 1000 / h
    if h > SIZE_CLOSE or shows < SIZE_CLOSE_SHOWS:
        return "close", h, shows
    if h < SIZE_WIDE and shows >= 0.995:
        return "wide", h, shows
    return "medium", h, shows


def _shot_sizes(report, frames, people, t_of, step, shots):
    """Events for planned shot sizes two steps from the measured ones (see above)."""
    import shots as _shots  # noqa: PLC0415

    wholes = [{w: b for w, (b, _) in f.items()} for f in _figures(report, frames, people)]
    out = []
    for s in shots or ():
        plan = s.get("size")
        if plan not in _shots.STEPS:
            continue
        idx = [i for i, t in enumerate(t_of) if s["t0"] <= t <= s["t1"]]
        if len(idx) * step < SIZE_MIN_S:
            continue
        sub = (s.get("subject") or "").lower()
        who = next((m for i in idx for m in wholes[i] if m.lower() == sub), None) if sub else None
        if not who:  # the largest figure on screen for most of the shot
            votes = {}
            for i in idx:
                if wholes[i]:
                    m = max(wholes[i], key=lambda m: wholes[i][m][3] - wholes[i][m][1])
                    votes[m] = votes.get(m, 0) + 1
            who = max(votes, key=votes.get) if votes else None
        got = [_size(wholes[i][who]) for i in idx if who in wholes[i]]
        if not who or len(got) < len(idx) / 2:
            continue
        far = [g for g in got if abs(_shots.STEPS[g[0]] - _shots.STEPS[plan]) == 2]
        if len(far) < len(got):
            continue  # somewhere in the shot it is what was planned, or one step off
        a, b = _clock2(t_of[idx[0]]), _clock2(t_of[idx[-1]])
        if plan == "close":
            say = (
                "the shot list says close at %s-%s (%r), but %s is at most %.2f of the frame tall "
                "there: go in, or change the plan" % (a, b, s.get("words") or "", who, max(g[1] for g in far))
            )
        else:
            say = (
                "the shot list says wide at %s-%s (%r), but %s fills the frame there (%d%% of it on "
                "the frame at most): pull back, or change the plan"
                % (a, b, s.get("words") or "", who, round(100 * max(g[2] for g in far)))
            )
        out.append({"t0": round(t_of[idx[0]], 2), "t1": round(t_of[idx[-1]], 2), "kind": "shot", "who": who, "text": say})
    return out


# Room round a figure. Headroom: a figure whole on the frame with its top jammed against the top
# edge, or the only one on screen cut by the bottom edge with empty air over it. Walking room: a
# figure moving steadily within one shot towards an edge with no room left before it and the room
# behind. Measured, held EDGE_S, told to the author only, until a bakeoff says they are right. Not
# measured: room in the direction of a gaze (the probe does not know which way a figure faces).
HEAD_MIN_H = 0.25  # of the frame's height: a figure this tall at least ...
HEAD_MIN = 0.02  # ... with less air than this above it, whole on the frame, is jammed at the top
HEAD_MAX = 0.35  # the only figure, cut by the bottom edge, whose top sits lower than this
MOVING = JUMP / 10  # of the view's width a second: a figure going somewhere is exempt from headroom
ROOM_SPEED, ROOM_S = 0.05, 1.5  # of the view's width a second, for this long: moving steadily
ROOM_MIN, ROOM_BEHIND = 0.05, 0.3  # of the frame's width: room ahead under this, behind over this
ROOM_EXIT_S = 1.0  # a figure that crosses the edge within this is leaving: an exit
ROOM_SMALL = 0.1  # of the frame's height: a figure shorter is a crowd, a bird


def _world_x(b, cam, W):
    """A box's centre (thousandths) in world units across, and the view's width there."""
    if not cam or cam[0] <= 0:
        return (b[0] + b[2]) / 2000 * W, W
    return ((b[0] + b[2]) / 2000 * W - cam[1]) / cam[0], W / cam[0]


def _headroom(report, frames, people, t_of, step):
    """Events for a figure jammed against the top of the frame, or sitting low under empty air."""
    W = report.get("w") or 1920
    wholes = [{w: b for w, (b, _) in f.items()} for f in _figures(report, frames, people)]
    k = max(1, round(0.5 / step))
    at = {}  # (who, state) -> {frame index}
    for i, whole in enumerate(wholes):
        for who, b in whole.items():
            h = (b[3] - b[1]) / 1000
            lo, hi = max(0, i - k), min(len(wholes) - 1, i + k)
            if who in wholes[lo] and who in wholes[hi] and t_of[hi] > t_of[lo]:
                xa, view = _world_x(wholes[lo][who], frames[lo][1], W)
                xb, _ = _world_x(wholes[hi][who], frames[hi][1], W)
                if abs(xb - xa) / view / (t_of[hi] - t_of[lo]) > MOVING:
                    continue  # on its way somewhere
            whole_on = b[0] >= -5 and b[1] >= -5 and b[2] <= 1005 and b[3] <= 1005
            if whole_on and h >= HEAD_MIN_H and b[1] < HEAD_MIN * 1000:
                at.setdefault((who, "jammed"), set()).add(i)
            elif len(whole) == 1 and b[3] > 1005 and b[1] > HEAD_MAX * 1000 and h >= SIZE_WIDE:
                at.setdefault((who, "low"), set()).add(i)
    say = {
        "jammed": "%s is jammed against the top of the frame from %s to %s: give the head a little "
        "air, or go in close through the forehead",
        "low": "%s sits low in the frame with empty air above, from %s to %s: raise the camera, or "
        "fill the air with something that belongs there",
    }
    out = []
    for (who, st), fr in at.items():
        for i0, i1 in _index_runs(fr):
            if (i1 - i0 + 1) * step < EDGE_S:
                continue
            out.append(
                {
                    "t0": round(t_of[i0], 2),
                    "t1": round(t_of[i1], 2),
                    "kind": "headroom",
                    "who": who,
                    "text": say[st] % (who, _clock2(t_of[i0]), _clock2(t_of[i1])),
                }
            )
    return out


def _room(report, frames, people, t_of, step):
    """Events for a figure moving steadily into an edge of the frame with the room behind it."""
    fs, W = report["frames"], report.get("w") or 1920
    known = any("sh" in f for f in fs)
    cuts = set() if known else _cam_cuts(frames, W)
    wholes = [{w: b for w, (b, _) in f.items()} for f in _figures(report, frames, people)]
    k, ahead_n = max(2, round(ROOM_S / step)), max(1, round(ROOM_EXIT_S / step))
    at = {}  # (who, side) -> {frame index}
    for i in range(k, len(wholes)):
        for who, b in wholes[i].items():
            if (b[3] - b[1]) / 1000 < ROOM_SMALL:
                continue
            j0, jm = i - k, i - k // 2
            if not all(who in wholes[j] for j in (j0, jm)):
                continue
            if any(fs[j].get("sh") != fs[i].get("sh") for j in range(j0, i)) or any(j in cuts for j in range(j0 + 1, i + 1)):
                continue  # not one shot
            x0, view = _world_x(wholes[j0][who], frames[j0][1], W)
            xm, _ = _world_x(wholes[jm][who], frames[jm][1], W)
            x1, _ = _world_x(b, frames[i][1], W)
            if (xm - x0) * (x1 - xm) <= 0 or abs(x1 - x0) / view / (t_of[i] - t_of[j0]) < ROOM_SPEED:
                continue  # not moving steadily one way
            right = x1 > x0
            ahead, behind = (1000 - b[2], b[0]) if right else (b[0], 1000 - b[2])
            if not (ahead < ROOM_MIN * 1000 and behind > ROOM_BEHIND * 1000):
                continue
            leaving = any(
                (wholes[j][who][2] > 1000 if right else wholes[j][who][0] < 0)
                for j in range(i, min(len(wholes), i + ahead_n + 1))
                if who in wholes[j]
            )
            if not leaving:
                at.setdefault((who, "right" if right else "left"), set()).add(i)
    out = []
    for (who, side), fr in at.items():
        for i0, i1 in _index_runs(fr):
            if (i1 - i0 + 1) * step < EDGE_S:
                continue
            out.append(
                {
                    "t0": round(t_of[i0], 2),
                    "t1": round(t_of[i1], 2),
                    "kind": "room",
                    "who": who,
                    "text": "%s walks into the %s edge of the frame from %s to %s with the room behind "
                    "it: lead with the camera, or start it further back"
                    % (who, side, _clock2(t_of[i0]), _clock2(t_of[i1])),
                }
            )
    return out


def _meant(evs, shots):
    """The events a [meant] shot of the shot list sets aside, as kind `meant` (was: the kind), and
    the rest as they are. -> (kept, set aside)."""
    import shots as _shots  # noqa: PLC0415

    kept, aside = [], []
    for e in evs:
        s = _shots.meant_at(shots, e["t0"], e["t1"]) if e["kind"] in FRAMING else None
        if not s:
            kept.append(e)
            continue
        t1 = "the end" if s["t1"] == float("inf") else _clock2(s["t1"])
        aside.append(
            {
                **e,
                "kind": "meant",
                "was": e["kind"],
                "text": "set aside, the shot list calls %s-%s meant: %s" % (_clock2(s["t0"]), t1, e["text"]),
            }
        )
    return kept, aside


# Line-drawn 3D seen straight on (sketch/lines3.js, the probe's l3): most of a 3D picture's solids,
# by size, seen with a face dead on or a turned thing exactly side-on, for this long. The lines3-all
# bakeoff's aqueduct (2026-12-03) swung its bridge to a front elevation to land on a painting
# painted from the front, and read as a flat drawing that did not need 3D
FLAT3D_S, FLAT3D_SHARE = 1.0, 0.6


def _flat3d(report, t_of, step):
    """Events for line-drawn 3D held straight on, where it reads as a flat drawing."""
    fs = report["frames"]
    hot = {i: f["l3"] for i, f in enumerate(fs) if (f.get("l3") or 0) >= FLAT3D_SHARE}
    out = []
    for i0, i1 in _index_runs(hot):
        if t_of[i1] - t_of[i0] + step < FLAT3D_S:
            continue
        out.append(
            {
                "t0": round(t_of[i0], 2),
                "t1": round(t_of[i1], 2),
                "kind": "flat3d",
                "who": "the 3D drawing",
                "text": "the line-drawn 3D is seen straight on from %s to %s (%.1f s): a face dead "
                "on, or a turned thing exactly from the side, it reads as a flat drawing and its "
                "depth is lost -- turn the view to three-quarters (SK.view3 yaw .4 to .9, or turn "
                "the thing) and look a little down on it (pitch -.15 to -.4); keep it straight on "
                "only for a moment that must line up with a flat picture, then turn away"
                % (_clock2(t_of[i0]), _clock2(t_of[i1]), t_of[i1] - t_of[i0] + step),
            }
        )
    return out


def events(report, step=None, shots=None):
    """probe.js's report -> [{t0, t1, kind, who, text}], most telling first. kind: double (the same
    character twice for a moment), cut (it is cut by the edge of the thing it is in), into (it goes
    into or out of something), sliver / squash (its whole body squashed through flat), jump (it
    moves across the frame in one step), pop (it appears or vanishes in the middle of the frame);
    and the framing: edge, overtext / text (words over a face / a body), headroom, room, shot (the
    shot list's size against the frame's). shots: the film's shot list (studio/shots.py); a [meant]
    shot's framing events come last, as kind `meant`."""
    if not report or not report.get("frames"):
        return []
    frames = _scopes(report)
    step = step or report.get("step") or 0.1
    n, W = len(frames), report["w"]
    cuts = _cam_cuts(frames, W)
    on = [[s for s in ss if s["on"]] for _, _, ss in frames]
    t_of = [t for t, _, _ in frames]
    near = NEAR + 0.6 * max(0.0, step - 0.1)  # a coarser look: more room for a pose to hand over
    seen, drawn, cover, where = {}, {}, {}, {}  # key -> frames on screen / drawn / shares / centres
    for i, (_, _, ss) in enumerate(frames):
        for s in ss:
            if s["ov"]:
                continue
            x0, y0, x1, y1 = s["box"]
            cover.setdefault(s["key"], []).append(
                max(0.0, min(1, x1) - max(0, x0)) * max(0.0, min(1, y1) - max(0, y0))
            )
            where.setdefault(s["key"], []).append(s["world"])
            drawn.setdefault(s["key"], set()).add(i)
            if s["on"]:
                seen.setdefault(s["key"], set()).add(i)
    mid = lambda v: sorted(v)[len(v) // 2]  # noqa: E731
    # Who can be somebody. Not a set (a room fills the frame). Not furniture: the sofa, the
    # portrait on the wall never leave their place in the world, and they are there from the
    # moment their set is, to the moment it goes -- the camera turns away from them, they do not
    # come and go. (A cat who walks in and then sits in one spot till the end has not left her
    # place either, but she arrived in the middle of the room's time: somebody.) Not a thing to
    # be in (what another cast call is drawn inside: a carrier, a picture frame). And big enough
    # (a sparkle or a crumb is drawn by the cast too).
    holds = {s["parent"] for _, _, ss in frames for s in ss if s["parent"]}
    sets = [k for k in drawn if mid(cover[k]) >= 0.9]
    edges = {0, n}  # the frames where a set comes or goes, and the film's two ends
    for a in sets:
        for i0, i1 in _index_runs(drawn[a]):
            edges |= {i0, i1 + 1}
    body = set()
    for k, fr in seen.items():
        if k in holds or k in sets or mid(cover[k]) < BODY:
            continue
        mx, my = mid([p[0] for p in where[k]]), mid([p[1] for p in where[k]])
        off = sorted(((x - mx) ** 2 + (y - my) ** 2) ** 0.5 for x, y in where[k])
        still = off[int(0.9 * (len(off) - 1))] < STATIC
        with_its_set = all(
            any(abs(e - i) <= 2 for e in edges)
            for i0, i1 in _index_runs(drawn[k])
            for i in (i0, i1 + 1)
        )
        if not (still and with_its_set):
            body.add(k)
    members = {}
    for k in sorted(body):
        members.setdefault(k.partition(".")[0], []).append(k)
    out = []

    def _far(a, b):
        """Two boxes in different places (not one pose handing over to the next where it is)."""
        ax, ay = (a["box"][0] + a["box"][2]) / 2, (a["box"][1] + a["box"][3]) / 2
        bx, by = (b["box"][0] + b["box"][2]) / 2, (b["box"][1] + b["box"][3]) / 2
        return ((ax - bx) ** 2 + (ay - by) ** 2) ** 0.5 > near

    def add(kind, i0, i1, who, text):
        out.append(
            {
                "t0": round(t_of[i0], 2),
                "t1": round(t_of[i1], 2),
                "kind": kind,
                "who": who,
                "text": text,
            }
        )

    # ---- double: two poses of one member that otherwise take turns, both on screen for a moment
    for member, ks in members.items():
        for a in range(len(ks)):
            for b in range(a, len(ks)):
                f, g = ks[a], ks[b]
                both = []
                for i in seen[f] & seen[g]:
                    fs = [s for s in on[i] if s["key"] == f]
                    gs = [s for s in on[i] if s["key"] == g]
                    if f == g:
                        fs, gs = fs[:1], fs[1:]
                    if any(
                        _far(x, y) and x["parent"] != y["key"] and y["parent"] != x["key"]
                        for x in fs
                        for y in gs
                    ):
                        both.append(i)
                meant = max(BRIEF_S, 0.05 * min(len(seen[f]), len(seen[g])) * step)
                if not both or len(both) * step > meant:
                    continue  # together for long: a mirror, a portrait, a twin -- meant
                for i0, i1 in _index_runs(both):
                    if (i1 - i0 + 1) * step <= BRIEF_S:
                        add(
                            "double",
                            i0,
                            i1,
                            member,
                            "%s is on screen twice from %s to %s (%s and %s, in two places)"
                            % (member, _clock2(t_of[i0]), _clock2(t_of[i1]), f, g),
                        )

    # ---- per member, frame to frame: into / out of a clip, a jump, appearing, vanishing
    for member, ks in members.items():
        prev = None
        for i in range(n):
            cur = [s for s in on[i] if s["key"] in ks]
            if prev is not None and i not in cuts:
                if prev and cur:
                    a, b = max(prev, key=lambda s: s["ops"]), max(cur, key=lambda s: s["ops"])
                    if a["clipped"] != b["clipped"] and not _far(a, b):
                        into = b["clipped"]
                        thing = ((b if into else a)["parent"] or "something").partition(".")[0]
                        add(
                            "into",
                            i - 1,
                            i,
                            member,
                            "%s goes %s %s at %s"
                            % (member, "into" if into else "out of", thing, _clock2(t_of[i])),
                        )
                    elif len(prev) == 1 and len(cur) == 1:
                        view = W / max(1e-9, (frames[i][1] or [1])[0])
                        dx, dy = a["world"][0] - b["world"][0], a["world"][1] - b["world"][1]
                        if (dx * dx + dy * dy) ** 0.5 > JUMP * view:
                            add(
                                "jump",
                                i - 1,
                                i,
                                member,
                                "%s jumps across the frame in one step at %s"
                                % (member, _clock2(t_of[i])),
                            )
                elif bool(prev) != bool(cur):
                    s = max(cur or prev, key=lambda s: s["ops"])
                    if s["inside"] and not s["clipped"]:
                        add(
                            "pop",
                            i - 1,
                            i,
                            member,
                            "%s %s in the middle of the frame at %s"
                            % (member, "appears" if cur else "vanishes", _clock2(t_of[i])),
                        )
            prev = cur

    # ---- wash: the film lays a colour over the whole frame, and it comes or goes mid-shot
    veil = [float(f.get("v") or 0) for f in report["frames"]]
    k = max(1, round(VEIL_S / step))
    moved = [
        i
        for i in range(k, n)
        if abs(veil[i] - veil[i - k]) >= VEIL
        and not any(j in cuts for j in range(i - k + 1, i + 1))
    ]
    for i0, i1 in _index_runs(moved):
        j0 = max(0, i0 - k)
        a, b = veil[j0], veil[i1]
        while j0 < i0 and abs(veil[j0 + 1] - a) <= 0.01:  # where it starts to move, not 2 s before
            j0 += 1
        add(
            "wash",
            j0,
            i1,
            "the film",
            "a colour is laid over the whole frame from %s to %s (its strength goes from %d%% to "
            "%d%%): it reads as a filter being switched %s"
            % (
                _clock2(t_of[j0]),
                _clock2(t_of[i1]),
                round(100 * a),
                round(100 * b),
                "on" if b > a else "off",
            ),
        )

    # ---- cut: a body drawn through a clip that hides a good part of it (the opening of a carrier
    # too small for the cat coming out of it: she stands half out, sliced by a line in mid-air)
    hid = {}
    for i, ss in enumerate(on):
        for s in ss:
            if s["key"] in body and s["clipped"] and s["cut"] >= HIDDEN:
                hid.setdefault(s["key"], {})[i] = max(s["cut"], hid.get(s["key"], {}).get(i, 0))
    for k, at in hid.items():
        for i0, i1 in _index_runs(at):
            if (i1 - i0 + 1) * step < HIDDEN_S:
                continue
            add(
                "cut",
                i0,
                i1,
                k.partition(".")[0],
                "%s is cut by the edge of what it is inside from %s to %s: up to %d%% of it is "
                "hidden" % (k, _clock2(t_of[i0]), _clock2(t_of[i1]), round(100 * max(at.values()))),
            )

    # ---- sliver / squash: a whole body squashed, and the squash changing
    low = {}
    for i, ss in enumerate(on):
        for s in ss:
            if s["key"] in body and s["an"] < SQUASH:
                low.setdefault(s["key"], {})[i] = min(s["an"], low.get(s["key"], {}).get(i, 1))
    for k, at in low.items():
        for i0, i1 in _index_runs(at):
            around = [
                s["an"]
                for i in range(max(0, i0 - 5), min(n, i1 + 6))
                for s in on[i]
                if s["key"] == k
            ]
            lo = min(at[i] for i in range(i0, i1 + 1))
            if max(around) - lo < SQUASH_MOVES:
                continue  # held like that: a shadow, a reflection
            kind = "sliver" if lo < SLIVER else "squash"
            add(
                kind,
                i0,
                i1,
                k.partition(".")[0],
                "%s is squashed to %d%% of its shape at %s%s"
                % (
                    k,
                    round(lo * 100),
                    _clock2(t_of[i0]),
                    " (flipped or spun through flat)" if kind == "sliver" else "",
                ),
            )
    people = {k for k in seen if k not in holds and k not in sets and mid(cover[k]) >= BODY}
    _camera(frames, on, people, t_of, W, report.get("h") or round(W * 9 / 16), add)
    out += _apart(report, t_of, step) + _small(report, t_of, step)
    out += _small_pictures(report, t_of, step)
    out += _edges(report, frames, people, t_of, step)
    out += _fast(report, frames, t_of, step)
    # who a shot is composed round: people, not the furniture of a member that draws a whole set
    places = {k.partition(".")[0] for k in sets}
    framed = {k for k in people if k.partition(".")[0] not in places}
    out += _overtext(report, frames, framed, t_of, step)
    out += _covered(report, t_of, step)
    out += _spacing(report, t_of, step)
    out += _headroom(report, frames, framed, t_of, step)
    out += _room(report, frames, framed, t_of, step)
    out += _shot_sizes(report, frames, framed, t_of, step, shots)
    out += _flat3d(report, t_of, step)
    # one event for one thing: a spin that passes through flat five times is one spin
    out.sort(key=lambda e: (e["kind"], e["who"], e["t0"]))
    merged = []
    for e in out:
        m = merged[-1] if merged else None
        if m and (m["kind"], m["who"]) == (e["kind"], e["who"]) and e["t0"] - m["t1"] <= 1.0:
            m["t1"] = max(m["t1"], e["t1"])
        else:
            merged.append(e)
    merged.sort(key=lambda e: (KINDS.index(e["kind"]), e["t0"]))
    kept, aside = _meant(merged, shots)
    return kept + aside
