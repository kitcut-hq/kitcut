#!/usr/bin/env python
"""Self-test sketch/lines3.js, line-drawn 3D with its hidden lines taken out.

What goes wrong with it, and what this checks:

  Its header is what Claude reads (the studio puts only the header in the system prompt, as it
  does the kit's), so a piece the header names and the code no longer defines is a film that
  throws on its first frame, after the narration and the pictures were already paid for. Every
  SK.L3.* and SK.* the header names is defined; the drawn and collage prompts carry the header
  and not the code; the painted prompt carries neither (a flat filled object over a painting
  looks pasted on: painted films paint their 3D things).

  Hidden lines are a geometry question a picture can hide: a line behind a globe that shows
  through, a building's back edge drawn over its front. node runs the real engine.js, space.js
  and lines3.js with a stand-in canvas and checks what comes out: a line behind a solid is
  split where it goes behind it, a line in front is whole, a box hides what is behind it, the
  globe's own back is hidden and its outline drawn, p draws a line on by its length, a mesh's
  edges come out as joined runs, the x-ray's hidden pieces are marked, and every call is a pure
  function of its arguments (the same lines twice, in any order).

  A look can break it: the gallery (config/sketch/lines3-example) draws four subjects in five
  looks -- crayon, clean, the night ground, collage, over a painting -- and must render every
  page with no page error. --sheet keeps the contact sheet to look at.

About 10 s, headless Edge or Chrome, no GPU, no API.

Invoke as:  python scripts/check-lines3.py [--sheet]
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

LINES3 = os.path.join(_env.ROOT, "sketch", "lines3.js")
GALLERY = os.path.join(_env.ROOT, "config", "sketch", "lines3-example", "sketch.json")
PAGES, PAGE = (
    20,
    3.0,
)  # the gallery: 4 subjects x 5 looks, 3 s each; a still from each page's middle

fails = []

# lines3 run by node: the engine, space.js and lines3.js as the page loads them, on a canvas that
# records nothing; prints [[name, ok, detail], ...]
GEOMETRY = r"""
const ctx = new Proxy({ measureText: (s) => ({ width: 6 * [...s].length }), globalAlpha: 1 }, {
  get(o, k) { return k in o ? o[k] : () => {}; },
  set(o, k, v) { o[k] = v; return true; },
});
globalThis.window = { SK: {} };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
require(process.argv[1] + '/sketch/engine.js');
require(process.argv[1] + '/sketch/space.js');
require(process.argv[1] + '/sketch/lines3.js');
const SK = window.SK, L = SK.L3, out = [];
SK.init({ getContext: () => ctx });
const check = (name, ok, detail) => out.push([name, !!ok, ok ? '' : JSON.stringify(detail)]);
const view = () => SK.view3({ x: 0, y: 0, z: 0, sx: 0, sy: 0, d: 1500 });
const lines = (items, o = {}) => { view(); return SK.lines3(items, { draw: false, ...o }); };
const span = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
const seen = (r) => r.filter((l) => !l.hidden);

view();
const e = SK.eye3();
check('the eye is d in front of the target, against the view', Math.abs(e[0]) < 1e-9 && Math.abs(e[1]) < 1e-9 && Math.abs(e[2] + 1500) < 1e-9, e);

// a straight line across the frame, 400 behind a globe of radius 200: split where it goes behind
const across = (z) => L.path([[-700, 0, z], [700, 0, z]]);
const globe = L.sphere({ r: 200, lat: 0, lng: 0, outline: false });
let r = lines([globe, across(400)]);
check('a line behind a globe is cut in two where it goes behind it', seen(r).length === 2, seen(r).map((l) => l.pts.length));
const gap = r.length === 2 && Math.abs(r[0].pts[r[0].pts.length - 1][0] - r[1].pts[0][0]);
check('and the gap is about as wide as the globe seen from there', gap > 300 && gap < 480, gap);
r = lines([globe, across(-400)]);
check('a line in front of it is whole', seen(r).length === 1 && span(seen(r)[0].pts) > 1100, seen(r).map((l) => span(l.pts)));
r = lines([L.box({ w: 300, h: 300, d: 300 }), across(400)]);
check('a box hides what is behind it', seen(r).filter((l) => l.item.kind === 'path').length === 2, seen(r).length);

// the globe alone: meridians half hidden, its own outline drawn
r = lines([L.sphere({ r: 200, lat: 0, lng: 8 })]);
const merid = r.filter((l) => l.item.kind === 'sphere');
check('a globe hides its own back', r.some((l) => !l.hidden) && lines([L.sphere({ r: 200, lat: 0, lng: 8, outline: false })], { hidden: .3 }).some((l) => l.hidden), r.length);
const rim = r.find((l) => span(l.pts) > 2 * Math.PI * 200 * .8);
check('and draws its outline whole', !!rim, merid.map((l) => Math.round(span(l.pts))));

// a line laid on the surface, exactly at r: drawn on the side we see, hidden on the far side
// (the first version hid it all: its chords dip inside the globe between its points)
const meridian = (lng) => L.path(Array.from({ length: 41 }, (_, i) => L.ll(-80 + 4 * i, lng, 200)));
const g2 = () => L.sphere({ r: 200, lat: 0, lng: 0, outline: false });
const front = seen(lines([g2(), meridian(0)])).filter((l) => l.item.kind === 'path');
check('a line on the near side of a globe, at its radius, is drawn whole', front.length === 1 && span(front[0].pts) > .95 * span(meridian(0).lines()[0].pts.map((q) => SK.proj3(q))), front.map((l) => span(l.pts)));
check('and one on the far side is hidden', seen(lines([g2(), meridian(180)])).filter((l) => l.item.kind === 'path').length === 0);
// spin turns a tilted globe on its own axis: the north pole stays put
const pole = (spin) => L.sphere({ r: 200, rx: .35, spin }).P.world(L.ll(90, 0, 200)).map((v) => +v.toFixed(6));
check('spin turns a tilted globe on its axis (the pole stays put)', JSON.stringify(pole(0)) === JSON.stringify(pole(1.3)), [pole(0), pole(1.3)]);
check('spin to a longitude brings it to the front', (() => { view(); const g = L.sphere({ r: 200, spin: 40 * Math.PI / 180 }); const a = L.at(g, L.ll(0, 40, 200)); return a && a.seen && Math.abs(a.x) < 1e-6; })());
// L.at: a dot on the globe, seen on the near side only
view();
const gat = L.sphere({ r: 200 });
check('L.at: a point on the near side is seen, one on the far side is not', L.at(gat, L.ll(0, 0, 200)).seen && !L.at(gat, L.ll(0, 180, 200)).seen);

// turned and pushed shapes
const triArea = (P, [a, b, c]) => Math.abs((P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0])) / 2;
const star = Array.from({ length: 10 }, (_, i) => { const a = Math.PI * i / 5, r = i % 2 ? 50 : 120; return [r * Math.sin(a), -r * Math.cos(a)]; });
const starArea = Math.abs(star.reduce((m, p, i) => { const q = star[(i + 1) % 10]; return m + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const ex = L.extrude({ shape: star, d: 40 }), exT = ex.o.tris;
const vol = (T) => T.reduce((m, t) => m + t[0][0] * (t[1][1] * t[2][2] - t[1][2] * t[2][1]) - t[0][1] * (t[1][0] * t[2][2] - t[1][2] * t[2][0]) + t[0][2] * (t[1][0] * t[2][1] - t[1][1] * t[2][0]), 0) / 6;
const exFront = exT.filter((t) => t.every((p) => p[2] === -20));
check('extrude: a concave star cut into n - 2 triangles that cover it', exFront.length === 8 && Math.abs(exFront.reduce((m, t) => m + triArea(t.map((p) => [p[0], p[1]]), [0, 1, 2]), 0) - starArea) < 1e-6, [exFront.length]);
check('extrude: every face faces out (its volume is the outline times the depth)', Math.abs(vol(exT) - starArea * 40) < 1e-6, [vol(exT), starArea * 40]);
const prof = [[0, -150], [40, -150], [40, -110], [90, -40], [100, 40], [70, 150], [0, 150]];
const lv = vol(L.lathe({ profile: prof }).o.tris), lv2 = vol(L.lathe({ profile: prof.slice().reverse() }).o.tris);
check('lathe: it faces out, whichever way its profile runs', lv > 0 && Math.abs(lv - lv2) < 1e-6, [lv, lv2]);
check('lathe and extrude: a shape is built once, not every frame', L.lathe({ profile: prof }).o.tris === L.lathe({ profile: prof, x: 50 }).o.tris && L.extrude({ shape: star, d: 40 }).o.tris === exT);
SK.view3({ x: 0, y: 0, z: 0, sx: 0, sy: 0, d: 1500, pitch: -.3 });
const vr = SK.lines3([L.lathe({ profile: prof })], { draw: false, hidden: .3 });
check('lathe: its shoulder rims and outline are drawn, its back is hidden', vr.filter((l) => !l.hidden).length >= 4 && vr.some((l) => l.hidden), [vr.filter((l) => !l.hidden).length, vr.filter((l) => l.hidden).length]);

// the probe's flatness (SK.L3_SEEN while SK.PROBING): straight on is flat, three-quarters is not
const seenFlat = (items, v) => { SK.view3({ x: 0, y: 0, z: 0, sx: 0, sy: 0, d: 1500, ...v }); SK.PROBING = true; SK.L3_SEEN = [];
  SK.lines3(items, { draw: false }); const r = SK.L3_SEEN; SK.PROBING = false; SK.L3_SEEN = null; return r; };
check('probe: a box straight on is seen flat, at three-quarters it is not', seenFlat([L.box({ w: 200, h: 200, d: 200 })], {})[0][0] === 1 && seenFlat([L.box({ w: 200, h: 200, d: 200 })], { yaw: .6, pitch: -.3 })[0][0] === 0);
check('probe: an extrusion turned to face us is flat, turned away it is not', seenFlat([L.extrude({ shape: star, d: 40, ry: .05 })], { pitch: -.1 })[0][0] === 1 && seenFlat([L.extrude({ shape: star, d: 40, ry: .6 })], { pitch: -.3 })[0][0] === 0);
check('probe: a lathe exactly side-on is flat, looked down on it is not', seenFlat([L.lathe({ profile: prof })], {})[0][0] === 1 && seenFlat([L.lathe({ profile: prof })], { pitch: -.35 })[0][0] === 0);
check('probe: a globe is never flat (no entry), and nothing is recorded outside the probe', seenFlat([L.sphere({ r: 200 })], {}).length === 0 && (SK.lines3([L.box({})], { draw: false }), SK.L3_SEEN === null));

// a box seen from the front and above: its back edges hidden
SK.view3({ x: 0, y: 0, z: 0, sx: 0, sy: 0, d: 1500, pitch: -.4, yaw: .5 });
const bx = SK.lines3([L.box({ w: 300, h: 300, d: 300 })], { draw: false, hidden: .3 });
check('a box shows 9 edges and hides 3', seen(bx).length === 9 && bx.filter((l) => l.hidden).length === 3, [seen(bx).length, bx.filter((l) => l.hidden).length]);

// p: drawn on by length
const full = span(lines([across(0)])[0].pts), half = span(lines([L.path([[-700, 0, 0], [700, 0, 0]], { p: .5 })])[0].pts);
check('p .5 draws half the line', Math.abs(half / full - .5) < .02, [half, full]);
check('p 0 draws nothing', lines([L.path([[-700, 0, 0], [700, 0, 0]], { p: 0 })]).length === 0);

// a mesh: its edges joined into runs; a torus's rings come out closed
const torus = (() => {
  const R = 230, q = 95, nu = 24, nv = 12, P = (u, v) => [(R + q * Math.cos(v)) * Math.cos(u), q * Math.sin(v), (R + q * Math.cos(v)) * Math.sin(u)], tris = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const u0 = 2 * Math.PI * i / nu, u1 = 2 * Math.PI * (i + 1) / nu, v0 = 2 * Math.PI * j / nv, v1 = 2 * Math.PI * (j + 1) / nv;
    tris.push([P(u0, v0), P(u1, v0), P(u1, v1)], [P(u0, v0), P(u1, v1), P(u0, v1)]);
  }
  return tris;
})();
const tm = L.mesh({ tris: torus, crease: 25, rx: .9 });
view();
const runs = tm.lines(tm.P.local(SK.eye3()));
// 12 rings of 24 edges each, crossed by the outline: every ring one closed stroke of 25 points
check('a mesh draws each ring as one stroke, however the outline crosses it', runs.filter((l) => l.pts.length === 25).length === 12 && runs.length <= 24, [runs.length, runs.map((l) => l.pts.length)]);
const xr = lines([L.mesh({ tris: torus, crease: 25, rx: .9 })], { hidden: .3 });
check('the x-ray marks what is hidden', xr.some((l) => l.hidden) && xr.some((l) => !l.hidden), [xr.length]);

check('an OBJ reads into triangles', L.obj('v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nf 1 2 3 4\n').length === 2);

// pure: the same scene twice, in either order, gives the same lines
const scene = (t) => { SK.view3({ x: 0, y: 0, z: 0, sx: 0, sy: 0, d: 1500, yaw: t * .2 });
  return JSON.stringify(SK.lines3([L.sphere({ r: 200, ry: t * .3 }), L.box({ x: 300, w: 120, h: 200, cols: 2, rows: 3, ry: t }), L.mesh({ tris: torus, s: .5, x: -350, rx: t })], { draw: false }).map((l) => [l.hidden, l.pts.map((p) => p.map((v) => +v.toFixed(3)))])); };
const ts = [0, 1.3, 2.9, 4.4];
const fwd = ts.map(scene), back = ts.slice().reverse().map(scene).reverse();
check('every frame a pure function of t: forwards and backwards alike', fwd.every((f, i) => f === back[i]), ts.filter((t, i) => fwd[i] !== back[i]));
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

    src = open(LINES3, encoding="utf-8").read()
    header, code = src.split("// studio: cut", 1)
    named = set(re.findall(r"\bL\.([A-Za-z]\w*)\s*\(", header))
    check(
        "every SK.L3 piece the header names is defined",
        all(
            re.search(r"\b%s\b" % n, code.split("SK.L3 = {", 1)[1].split("};", 1)[0]) for n in named
        ),
        sorted(named),
    )
    sk_named = set(re.findall(r"\bSK\.([A-Za-z]\w*\d?)\s*\(", header))
    defined = set()
    for f in ("engine.js", "space.js", "lines3.js", "kit.js"):
        body = open(os.path.join(_env.ROOT, "sketch", f), encoding="utf-8").read()
        defined |= set(re.findall(r"\bSK\.([A-Za-z]\w*)\s*=", body))
    check("every SK.* the header names is defined", sk_named <= defined, sorted(sk_named - defined))

    node = shutil.which("node")
    if node:
        r = subprocess.run(
            [node, "-e", GEOMETRY, _env.ROOT], capture_output=True, text=True, encoding="utf-8"
        )
        if r.returncode != 0:
            check("lines3 runs under node", False, (r.stdout + r.stderr)[-1500:])
        else:
            for name, ok, detail in json.loads(r.stdout.strip().splitlines()[-1]):
                check("geometry: " + name, ok, detail)
    else:
        print("  --    the hidden-line geometry (no node here)")

    sys.path.insert(0, os.path.join(_env.ROOT, "studio"))
    agent = __import__("agent")
    film = __import__("film")
    for look in ("drawn", "collage", "painted"):
        p = agent.system_prompt(look)
        check(
            "%s: the prompt carries lines3's header, not its code" % look,
            "Reference: line-drawn 3D" in p
            and "L.sphere({ r, lat" in p
            and "function chains(" not in p,
        )
        # a placeholder is capitals and underscores only: {LINES3_REFERENCE} went out as written
        check("%s: no lines3 placeholder left unfilled" % look, "{LINEART" not in p, look)
        check(
            "%s: its films get space.js before lines3.js" % look,
            film.modules(film.RECIPES[look]).index("space")
            < film.modules(film.RECIPES[look]).index("lines3"),
            film.modules(film.RECIPES[look]),
        )
    check(
        "painted: lines3's header and modules too (bare lines over the painting)",
        "Reference: line-drawn 3D" in agent.system_prompt("painted")
        and "Over a painting (the painted look)" in agent.system_prompt("painted")
        and "lines3" in film.modules(film.RECIPES["painted"]),
    )

    # the motion check: line-drawn 3D held straight on is told to the author and to the fix turn
    motion, tools, review = __import__("motion"), __import__("tools"), __import__("review")
    frames = lambda l3s: {"frames": [{"t": round(i * 0.1, 1), "l3": v} for i, v in enumerate(l3s)]}  # noqa: E731
    held = motion._flat3d(frames([0] * 5 + [1.0] * 15 + [0] * 5), [i * 0.1 for i in range(25)], 0.1)
    check(
        "motion: 1.5 s of 3D straight on is a flat3d event",
        len(held) == 1 and held[0]["kind"] == "flat3d" and held[0]["t0"] == 0.5,
        held,
    )
    check(
        "motion: half a second straight on, or 3D at three-quarters, is not",
        not motion._flat3d(frames([1.0] * 5 + [0] * 20), [i * 0.1 for i in range(25)], 0.1)
        and not motion._flat3d(frames([0.3] * 25), [i * 0.1 for i in range(25)], 0.1),
    )
    told = review.measured([], held)
    check(
        "review: a flat3d event goes to the fix turn as a camera finding, and the author is told",
        "flat3d" in motion.KINDS
        and "flat3d" in tools.EVENTS_TOLD
        and len(told) == 1
        and told[0]["kind"] == "camera"
        and "three-quarters" in told[0]["fix"],
        told,
    )

    r = subprocess.run(
        [
            *_env.PY,
            os.path.join(_env.ROOT, "scripts", "sketch-render.py"),
            "--manifest",
            GALLERY,
            "--stills",
            ",".join("%g" % (PAGE * k + PAGE / 2) for k in range(PAGES)),
            "--sheet",
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    out = r.stdout + r.stderr
    check(
        "the gallery renders every page, in all five looks, with no page error",
        r.returncode == 0 and "page error" not in out,
        out[-1500:],
    )
    if args.sheet:
        print("sheet:", os.path.join(os.path.dirname(GALLERY), "outputs", "review", "sheet.png"))

    print("\nall passed" if not fails else "\n%d failed" % len(fails))
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
