#!/usr/bin/env python
"""Self-test sketch/kit.js, the pieces every studio film is given.

Two things go wrong with a library nobody renders:

  Its header is what Claude reads (the studio puts only the header in the system prompt), so a
  piece the header names and the code no longer defines is a film that throws on its first frame,
  after the narration and the paintings were already paid for.

  A piece that draws fine on the clean look can throw or vanish on crayon, where it draws with the
  pen instead (and collage, where it enters on twos). The gallery film shows every piece in both.

So: every SK.* the header names is defined in the code, the studio prompt carries the header and
not the code, and the gallery (config/sketch/kit-example) renders a page of each group in both
looks with no page error. The magic move's rules (what moves, merges, splits, arrives and
leaves, and when; the morph's winding and start; SK.tokens' keys; every frame a pure function of
t) are checked by node against the real engine.js and kit.js with a stand-in canvas, when node is
here. --sheet keeps the contact sheet to look at (outputs/review/sheet.png).
About 15 s, headless Edge, no GPU, no API.

Invoke as:  python scripts/check-kit.py [--sheet]
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _env  # noqa: E402 -- re-execs into .venv; before any 3rd-party import

KIT = os.path.join(_env.ROOT, "sketch", "kit.js")
GALLERY = os.path.join(_env.ROOT, "config", "sketch", "kit-example", "sketch.json")
# a page of each group (the gallery's 3 s pages), clean then crayon
TIMES = [2.6 + 3 * k for k in range(22)]

fails = []

# the magic move run by node: engine.js and kit.js as the page loads them, a canvas that only
# measures (every letter 10 px a size-10 unit) and records nothing; prints [[name, ok, detail]...]
MAGIC = r"""
const ctx = new Proxy({ measureText: (s) => ({ width: 6 * [...s].length }), globalAlpha: 1 }, {
  get(o, k) { return k in o ? o[k] : () => {}; },
  set(o, k, v) { o[k] = v; return true; },
});
globalThis.window = { SK: {} };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
require(process.argv[1] + '/sketch/engine.js');
require(process.argv[1] + '/sketch/kit.js');
const SK = window.SK, S = SK.S, out = [];
SK.init({ getContext: () => ctx });
const check = (name, ok, detail) => out.push([name, !!ok, ok ? '' : JSON.stringify(detail)]);
const area = (q) => {
  let a = 0;
  q.forEach((p, i) => { const r = q[(i + 1) % q.length]; a += p[0] * r[1] - r[0] * p[1]; });
  return a / 2;
};
const box = (w) => S.rrect(-w / 2, -50, w, 100, 10), ring = S.ellC(0, 0, 40, 40), D = 1;
const sum = SK.magic(() => [
  { t: 1, items: {
    ...SK.tokens('3 + 4', 0, 100, { size: 100, gap: 50 }),
    dot: { pts: ring, x: -300, y: -100, fill: '#0000ff' },
    tag: { pts: box(200), x: 300, y: -100 },
    gone: { text: 'bye', x: 0, y: 300 },
    price: { text: '$10', x: 300, y: -100 },
  } },
  { t: 3, items: {
    '7': { text: '7', x: 0, y: 100, from: ['3', '+', '4'] },
    dot: { pts: ring, x: 300, y: -100, fill: '#ff0000' },
    a: { pts: box(120), x: 200, y: -100, from: 'tag' },
    b: { pts: box(60), x: 420, y: -100, from: 'tag' },
    seven: { text: '$7', x: 200, y: -100, from: 'price' },
    three: { text: '$3', x: 420, y: -100, from: 'price' },
  } },
  { t: 5, items: {} },
], { d: D });
const at = (t) => { SK.T = t; return sum(t); };
const num = (v, d) => +(v ?? d).toFixed(3);
const view = (d) => Object.fromEntries(Object.entries(d)
  .map(([k, v]) => [k, [num(v.x, 0), num(v.y, 0), num(v.s, 1), num(v.alpha, 1)]]).sort());
const keys = (d) => Object.keys(d);

check('nothing before the first layout', keys(at(.5)).length === 0, at(.5));
const first = at(2.5);
check('the first layout, all of it, once it has arrived',
  ['3', '+', '4', 'dot', 'tag', 'gone', 'price'].every((k) => k in first), keys(first));
const mid = at(3.5).dot, end = at(4.2).dot;
check('a key in both moves: between at the middle', mid && mid.x > -300 && mid.x < 300, mid);
check('and on its mark at the end', end && Math.abs(end.x - 300) < 1e-6, end && end.x);
check('its colour blends', mid && /^#[0-9a-f]{6}$/.test(mid.fill) && mid.fill !== '#ff0000',
  mid && mid.fill);
const early = at(3 + .3 * D), late = at(3 + D);
check('a merge: its key is not there while the sources fly', !('7' in early), keys(early));
check('and pops where they meet, the sources gone',
  '7' in late && !('3' in late) && !('4' in late), keys(late));
check('a merge source flies towards it', early['3'] && early['3'].x > first['3'].x,
  early['3'] && [early['3'].x, first['3'].x]);
check('a key only in the old layout leaves', !('gone' in at(3 + D)), keys(at(3 + D)));
const sp = at(3 + .5 * D);
check('a split: shapes come out of the source',
  sp.a && sp.a.x > 200 && sp.a.x < 300 && sp.b.x > 300 && sp.b.x < 420, sp.a && [sp.a.x, sp.b.x]);
check('words of a split write on in their own places', !sp.seven || sp.seven.x === 200,
  sp.seven && sp.seven.x);
const done = at(4.5);
check('a split shape ends at full size', done.a && Math.abs(done.a.s - 1) < 1e-9, done.a);
check('a last layout of nothing sends everything away', keys(at(6.5)).length === 0,
  keys(at(6.5)));
const ts = [0.5, 1.2, 2.9, 3.1, 3.4, 3.62, 3.9, 4.6, 5.3, 6];
const fwd = ts.map((t) => JSON.stringify(view(at(t))));
const back = ts.slice().reverse().map((t) => JSON.stringify(view(at(t)))).reverse();
check('every frame a pure function of t: forwards and backwards alike',
  fwd.every((f, i) => f === back[i]), ts.filter((t, i) => fwd[i] !== back[i]));
SK.T = 40; const own = JSON.stringify(view(sum(3.7)));
SK.T = 3.7; const film = JSON.stringify(view(sum(3.7)));
check("show on a scene's own clock draws what the film's clock does", own === film, [own, film]);

const circle = S.ellC(0, 0, 100, 100);
const heart = S.path([['M', 0, -40], ['C', 0, -110, -130, -110, -130, -20],
  ['C', -130, 50, -30, 90, 0, 130], ['C', 30, 90, 130, 50, 130, -20],
  ['C', 130, -110, 0, -110, 0, -40], ['Z']]);
const m0 = SK.morph(circle, heart, 0), m1 = SK.morph(circle, heart, 1);
check('morph: n points (96)', m0.length === 96 && m1.length === 96, [m0.length, m1.length]);
check('morph at 0 is the first shape',
  m0.every(([x, y]) => Math.abs(Math.hypot(x, y) - 100) < 2), m0[0]);
check('morph at 1 lies on the second',
  m1.every(([x, y]) => heart.some(([a, b]) => Math.hypot(a - x, b - y) < 8)), m1[0]);
const rev = SK.morph(circle, heart.slice().reverse(), 1);
check('morph matches the winding', Math.sign(area(rev)) === Math.sign(area(m0)),
  [area(rev), area(m0)]);
const rot = heart.slice(37).concat(heart.slice(0, 37)), mr = SK.morph(circle, rot, 1);
check('morph matches the start point',
  Math.hypot(mr[0][0] - m1[0][0], mr[0][1] - m1[0][1]) < 12, [mr[0], m1[0]]);
const line = SK.morph(S.line(0, 0, 100, 0), S.line(100, 50, 0, 50), 1, { open: true });
check('morph of a line keeps its ends at their nearer ends',
  line[0][0] < 1 && line[line.length - 1][0] > 99, [line[0], line[line.length - 1]]);

const tk = SK.tokens('a + b + c', 50, 0, { size: 10, gap: 5 });
check('tokens: a second + is +#2', '+#2' in tk && '+' in tk, keys(tk));
const xs = ['a', '+', 'b', '+#2', 'c'].map((k) => tk[k].x);
check('tokens: in order, left to right', xs.every((x, i) => i === 0 || x > xs[i - 1]), xs);
check('tokens: centred on x', Math.abs((xs[0] - 3 + xs[4] + 3) / 2 - 50) < 1e-6, xs);
const mine = SK.tokens([['p', 'price'], '='], 0, 0);
check('tokens: keys of your own', 'p' in mine && mine.p.text === 'price', keys(mine));
console.log(JSON.stringify(out));
"""


def check(name, ok, detail=""):
    print("%s  %s%s" % ("ok  " if ok else "FAIL", name, "" if ok else "  -- " + str(detail)))
    if not ok:
        fails.append(name)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--sheet", action="store_true", help="keep the gallery's contact sheet")
    args = ap.parse_args()

    src = open(KIT, encoding="utf-8").read()
    header, code = src.split("*/", 1)
    named = set(re.findall(r"\bSK\.([A-Za-z]\w*)\s*\(", header))
    defined = set(re.findall(r"\bSK\.([A-Za-z]\w*)\s*=", code)) | set(
        re.findall(
            r"\bSK\.([A-Za-z]\w*)\s*=",
            open(os.path.join(_env.ROOT, "sketch", "engine.js"), encoding="utf-8").read(),
        )
    )
    check("every piece the header names is defined", named <= defined, sorted(named - defined))
    paths = set(re.findall(r"\bS\.(len|at|cut)\(", header))
    check("the path helpers it names are defined", all("S.%s = " % p in code for p in paths), paths)

    node = shutil.which("node")
    if node:
        r = subprocess.run(
            [node, "-e", MAGIC, _env.ROOT], capture_output=True, text=True, encoding="utf-8"
        )
        if r.returncode != 0:
            check("the magic move runs under node", False, (r.stdout + r.stderr)[-1500:])
        else:
            for name, ok, detail in json.loads(r.stdout.strip().splitlines()[-1]):
                check("magic move: " + name, ok, detail)
    else:
        print("  --    the magic move's rules (no node here)")

    sys.path.insert(0, os.path.join(_env.ROOT, "studio"))
    agent = __import__("agent")
    for look in ("drawn", "painted", "collage"):
        p = agent.system_prompt(look)
        check(
            "%s: the prompt carries the kit's header, not its code" % look,
            "Reference: the kit" in p
            and "SK.cues({name" in p
            and "function place(o, w, h, fn)" not in p,
        )
    film = __import__("film")
    check(
        "every look's recipe starts with the kit",
        all(r[0] == "kit" for r in film.RECIPES.values()),
        film.RECIPES,
    )

    r = subprocess.run(
        [
            *_env.PY,
            os.path.join(_env.ROOT, "scripts", "sketch-render.py"),
            "--manifest",
            GALLERY,
            "--stills",
            ",".join("%g" % t for t in TIMES),
            "--sheet",
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    out = r.stdout + r.stderr
    check(
        "the gallery renders every page, clean and crayon, with no page error",
        r.returncode == 0 and "page error" not in out,
        out[-1500:],
    )
    review = os.path.join(os.path.dirname(GALLERY), "outputs", "review")
    if args.sheet:
        print("sheet:", os.path.join(review, "sheet.png"))

    print("\nall passed" if not fails else "\n%d failed" % len(fails))
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
