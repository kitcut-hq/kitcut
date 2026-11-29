#!/usr/bin/env python
"""Two sketch films side by side: a change to the engine, before and after, on one screen.

An engine change (a new kit piece, a new ease, a way of moving) is a proposal, and the way to judge
one is to watch the same beat made both ways at the same length and timing. This renders each pair
of sketch manifests with sketch-render.py, then writes, per pair:

    <name>-ab-vN.mp4      the two films side by side, each with its label over it (silent unless
                          the films have sound: the first film's track is kept)
    <name>-sheet-vN.png   a contact sheet: a row per film, a column per time, the time over each

N counts up: an earlier variant is never overwritten. Nothing is spent but the machine's minutes;
--plan says what it would render and write, and renders nothing. studio/bakeoff.py is the other
kind of bake-off: whole films made by two versions of the studio and graded blind.

The magic-move bake-off (config/sketch/magic-bakeoff/: sum, price, chart) is the first set:

    python scripts/sketch-ab.py --set config/sketch/magic-bakeoff --out temp/sketch-ab/magic

Invoke as:
    python scripts/sketch-ab.py --pair a/sketch.json b/sketch.json --name beat --out temp/sketch-ab
    python scripts/sketch-ab.py --set config/sketch/magic-bakeoff --out temp/sketch-ab/magic
    python scripts/sketch-ab.py --set config/sketch/magic-bakeoff --times 3,3.3,3.6,3.9 --plan
"""

import argparse
import glob
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _env  # noqa: E402 -- re-execs into .venv; before any 3rd-party import

from PIL import Image, ImageDraw, ImageFont  # noqa: E402

import _encode  # noqa: E402

RENDER = os.path.join(_env.ROOT, "scripts", "sketch-render.py")
FONT = os.path.join(_env.ROOT, "fonts", "BalsamiqSans-Bold.ttf")
CELL = (640, 360)  # one frame on the contact sheet


def manifest(path, draft=False):
    """the manifest, and the video sketch-render writes for it (a draft is <slug>_draft.mp4)"""
    with open(path, encoding="utf-8") as f:
        m = json.load(f)
    name = m["slug"] + ("_draft" if draft else "") + ".mp4"
    return m, os.path.join(os.path.dirname(os.path.abspath(path)), "outputs", name)


def pairs_in(folder):
    """<beat>-before/ and <beat>-after/ folders, each with a sketch.json -> [(beat, a, b)]"""
    out = []
    for a in sorted(glob.glob(os.path.join(folder, "*-before", "sketch.json"))):
        beat = os.path.basename(os.path.dirname(a))[: -len("-before")]
        b = os.path.join(folder, beat + "-after", "sketch.json")
        if os.path.exists(b):
            out.append((beat, a, b))
    return out


def next_version(out, name, kind, ext):
    """the first <name>-<kind>-vN.<ext> not taken yet (by either file of the pair)"""
    taken = [
        int(m.group(1))
        for f in os.listdir(out)
        for m in [re.match(r"%s-(?:ab|sheet)-v(\d+)\." % re.escape(name), f)]
        if m
    ]
    return os.path.join(out, "%s-%s-v%d.%s" % (name, kind, max(taken, default=0) + 1, ext))


def render(path, draft):
    cmd = [*_env.PY, RENDER, "--manifest", path] + (["--draft"] if draft else [])
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    log = r.stdout + r.stderr
    if r.returncode != 0 or "page error" in log:
        sys.exit("render failed: %s\n%s" % (path, log[-2000:]))


def side_by_side(a_mp4, b_mp4, labels, dst):
    """the two films in one frame, half size each, a label over each"""
    cfg = _encode.resolve({"cq": 18})
    font = FONT.replace("\\", "/").replace(":", "\\:")
    draw = (
        "drawtext=fontfile='%s':text='%%s':fontsize=40:fontcolor=0x2a2521:box=1:"
        "boxcolor=white@0.8:boxborderw=12:x=24:y=20" % font
    )
    graph = "[0:v]scale=960:-2,%s[a];[1:v]scale=960:-2,%s[b];[a][b]hstack=inputs=2[v]" % (
        draw % labels[0],
        draw % labels[1],
    )
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", a_mp4, "-i", b_mp4]
    cmd += ["-filter_complex", graph, "-map", "[v]", "-map", "0:a?"]
    cmd += _encode.video_args(cfg) + _encode.audio_args(cfg) + ["-shortest", dst]
    subprocess.run(cmd, check=True)


def frame(mp4, t):
    r = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-ss", "%.3f" % t, "-i", mp4, "-frames:v", "1"]
        + ["-f", "image2pipe", "-vcodec", "png", "-"],
        capture_output=True,
        check=True,
    )
    from io import BytesIO

    return Image.open(BytesIO(r.stdout)).convert("RGB").resize(CELL)


def sheet(mp4s, labels, times, dst):
    """a row per film, a column per time"""
    head, side = 44, 150
    im = Image.new("RGB", (side + CELL[0] * len(times), head + CELL[1] * len(mp4s)), "white")
    d, f = ImageDraw.Draw(im), ImageFont.truetype(FONT, 28)
    for j, t in enumerate(times):
        d.text((side + j * CELL[0] + 12, 8), "%.2f s" % t, fill="#2a2521", font=f)
    for i, (mp4, label) in enumerate(zip(mp4s, labels)):
        d.text((12, head + i * CELL[1] + CELL[1] // 2 - 16), label, fill="#2a2521", font=f)
        for j, t in enumerate(times):
            im.paste(frame(mp4, t), (side + j * CELL[0], head + i * CELL[1]))
    im.save(dst)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--pair", nargs=2, metavar=("A", "B"), help="two sketch.json files")
    ap.add_argument("--name", help="the pair's name in the file names (with --pair)")
    ap.add_argument("--set", help="a folder of <beat>-before/ and <beat>-after/ films")
    ap.add_argument("--out", required=True, help="where the videos and sheets go")
    ap.add_argument("--labels", default="before,after", help="the two labels (before,after)")
    ap.add_argument("--times", help="the sheet's times, comma list (default: 12 over the film)")
    ap.add_argument("--draft", action="store_true", help="render at 30 fps (sketch-render --draft)")
    ap.add_argument("--no-render", action="store_true", help="use the films already rendered")
    ap.add_argument("--plan", action="store_true", help="say what it would do; render nothing")
    args = ap.parse_args()
    _env.utf8_stdio()

    if args.pair:
        jobs = [(args.name or "ab", *args.pair)]
    elif args.set:
        jobs = pairs_in(args.set)
    else:
        ap.error("give --pair A B or --set <folder>")
    if not jobs:
        sys.exit("no <beat>-before / <beat>-after pairs in %s" % args.set)
    labels = args.labels.split(",")
    out = _env.resolve(args.out)
    for name, a, b in jobs:
        (ma, a_mp4), (mb, b_mp4) = manifest(a, args.draft), manifest(b, args.draft)
        dur = min(ma["duration"], mb["duration"])
        times = (
            [float(x) for x in args.times.split(",")]
            if args.times
            else [round(dur * (k + 0.5) / 12, 2) for k in range(12)]
        )
        print("%s: %s | %s  (%.1f s, sheet at %s)" % (name, a, b, dur, times))
        if args.plan:
            continue
        if not args.no_render:
            render(a, args.draft)
            render(b, args.draft)
        os.makedirs(out, exist_ok=True)
        mp4 = next_version(out, name, "ab", "mp4")
        png = mp4.replace("-ab-", "-sheet-")[: -len(".mp4")] + ".png"
        side_by_side(a_mp4, b_mp4, labels, mp4)
        sheet([a_mp4, b_mp4], labels, times, png)
        print("  %s\n  %s" % (mp4, png))


if __name__ == "__main__":
    main()
