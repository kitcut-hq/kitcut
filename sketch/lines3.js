/* sketch/lines3.js -- 3D drawn as line art, its hidden lines taken out
   (a film opts in: "modules": ["space", "lines3"]; space.js comes first: SK.view3 is its camera).

   For a thing that is round or deep and turns or is looked round: a globe and a route over it, a
   city, a building, a room's walls, a box, a can, a bottle, a gear, a product, a machine -- drawn with lines
   on its surface, the way a pen draws it, with the parts behind it taken out. The film's own look
   draws the lines (crayon, clean, collage, over a painting), so it belongs with the rest of the
   film. Not for people, animals or anything soft: draw those as you always do.
   Over a painting (the painted look), draw it as bare lines, no fill -- a wire-frame globe, a
   building's frame, a machine's diagram, a route -- like a mark drawn over the scene, in a
   light or bright colour that reads on it: a filled flat object over a painting looks pasted on.
   When the lines are to land on a painting (a bridge redrawn over the bridge), choose the angle
   first and have the painting made from it -- three-quarters and a little above, said in its
   prompt ("seen from three-quarters, from slightly above") -- then set SK.view3 to match it. A
   painting made from the front pulls the 3D round to face-on, where it reads flat.

   The view, first: call SK.view3 in draw(), before each SK.lines3 (it is set per frame, and the
   last call wins). It is a 3D eye looking at a target point:
     SK.view3({ x, y, z: 0, sx: x, sy: y, d: 1500, yaw, pitch })
   x, y, z: the target, in the film's world (0, 0 is the frame's middle at the camera's rest; z 0
   is the flat page everything else is drawn on). sx, sy: the point of the film's world the target
   is drawn at -- the same as x, y unless the piece should sit somewhere else than where it is
   looked at from; leave them out and they default to (SK.W / 2, SK.H / 2), off to the corner in
   a studio film. d: the eye's distance (1200 strong perspective .. 3000 nearly flat). yaw turns
   the eye round the target (radians, + looks from its left), pitch tilts it (- looks down on it).
   A thing at the target's depth is drawn at its true size. Space: x right, y DOWN, z away from
   the viewer.
   The angle: a 3D thing reads as 3D from three-quarters -- yaw .4 to .9 (25-50 degrees) round it,
   and a little from above, pitch -.15 to -.4 -- where two of its faces and its top show. Straight
   on (yaw 0, pitch 0, or a box or an extrusion turned to face us) it is a flat drawing that did
   not need 3D, and the studio's motion check says so when it is held. Keep it straight on only for
   a moment that must line up with a flat picture, and turn away from it. What comes out is drawn in the film's world, so the film's own camera (SK.camera:
   a pan, a push in) moves it with everything else; yaw and pitch are what turn round it.

     const L = SK.L3;
     L.sphere({ r, lat, lng, fill, outline })      a globe: lat parallels (7), lng meridians (12);
                                                   north is up (-y); its outline as seen from the eye
     L.box({ w, h, d, cols, rows, fill })          its 12 edges; cols / rows: how many lines down /
                                                   across its four sides (rows 11 makes 12 floors,
                                                   cols 2 three windows); fill: its faces, lit
     L.cylinder({ r, h, rings, ribs, fill })       upright (its axis is y): top and bottom rims, rings
                                                   between, ribs down it, and its two outline lines
     L.mesh({ tris, crease, fill })                triangles [[a, b, c], ...], each corner [x, y, z] in
                                                   its own space, any winding: the edges
                                                   where it folds more than crease degrees (30), its
                                                   open edges, and its outline as seen from the eye
     L.lathe({ profile, n, rings, ribs, fill })    a turned thing: profile [[r, y], ...] (r out from its
                                                   upright axis, y down), from the top down its outside
                                                   -- a cup's then back up its inside -- spun round: a
                                                   bottle, vase, cup, lamp, rocket, chess piece, bell.
                                                   n sides (48); its rims show where the profile turns;
                                                   rings: true, a line at every profile point; ribs: that
                                                   many lines down it
     L.extrude({ shape, d, fill })                 a flat outline [[x, y], ...] (any shape, concave too;
                                                   no holes) pushed d deep (60), its face to the viewer:
                                                   a house front, a gear, an arrow, a letter, a sign, a
                                                   phone, a logo's outline. Its edges show where the
                                                   outline turns
                                                   Anything else hard is these together (a lighthouse:
                                                   lathe + cylinder; a train: boxes on cylinders) or a
                                                   mesh. Fills of lathes, extrusions and meshes are flat
                                                   colour, shaded by face (no crayon grain)
     L.path(points, { closed })                    a free line in 3D (a route, an arrow), points [x, y, z]
                                                   in its own space (its pose moves them): it goes
                                                   behind solids and hides nothing
     L.ll(lat, lng, r)                             a point on a globe of radius r, in the globe's space
     L.arc(a, b, r, { lift, n })                   the great circle from a to b ([lat, lng], degrees),
                                                   lifted lift * r at its middle (a flight)
     L.obj(text)                                   triangles from a Wavefront OBJ's v and f lines
     L.at(item, p, solids) -> { x, y, seen } | null  where point p of the item's own space lands in
                                                   the film's world, and whether it is seen past the
                                                   solids (default: the item): a dot or a label on a
                                                   globe -- L.at(globe, L.ll(lat, lng, r))

     SK.lines3(items, o) -> [{ pts, item, hidden }]  draws them, fills first (far to near), then lines;
       returns each piece drawn: pts in the film's world (as SK.ink takes them), item the very
       object passed in, hidden pieces only when o.hidden is set. Everything that should hide
       everything else goes in ONE call, under one view: two calls are two pictures laid one over
       the other, and the second hides nothing of the first
       o: col, w (the line width, 5), alpha, seed, jit (wobble in world units, 1.8), depthW (true:
          nearer lines thicker), hidden (false, or 0..1: hidden lines drawn that faint, dashed: an
          x-ray), light ([x, y, z] towards the light that shades a box's faces; default up, left
          and in front: [-.45, -.75, -.55]), ambient (the darkest a face gets, .55), shadow (the
          paper shadow under each filled thing: on in the collage look, off in the others; false,
          true or { blur, x, y, col, alpha }), step (world units between visibility tests, 6),
          draw (false: only return the lines)

   Every item takes a pose, in the options it is made with (build the items afresh each frame,
   with the pose of that frame; a pose spread over an item afterwards is ignored): x, y, z (the
   middle of the solid, not its base: a box h tall standing on a floor at y = F has y: F - h / 2,
   since y is down), s (scale); spin (turns it about its own upright axis, first: a globe on its
   axis, a building on its base), then rz, rx, ry, in that order (rx tips it towards or away from
   us, ry turns it about the frame's upright); all 0, s 1, when left out. And its own col, lw (its line width: w is a box's width), alpha, seed (which
   wobble its lines get) and p (0..1: how much of each of its lines is drawn on). A fill is a
   colour. Lines take C.ink on a light or mid fill and C.text on a dark fill or none, so a
   wire-frame reads on a dark ground too.

   Motion is a pose that follows t: ry: t * .3 turns it, the view's yaw swings round it, p draws a
   route on, y falling from above with an E.* curve drops it in (items have no in / out of their
   own). The lines keep their shape as it turns. In the collage look, work out the poses AND the
   view from SK.step(t), so it moves on twos like the paper round it; every item gets the collage
   nudge and its paper shadow by itself.

   A globe with a flight on it, turning on its axis, the north tipped towards us, a dot on Lisbon:
     SK.view3({ x: 0, y: 0, z: 0, sx: 0, sy: 0, d: 1500 });
     const pose = { x: 0, y: 20, z: 0, spin: -.25 - .2 * t, rx: .35 };
     const globe = L.sphere({ r: 330, lat: 8, lng: 16, fill: C.teal, ...pose });
     SK.lines3([globe,
       L.path(L.arc([38.7, -9.1], [40.7, -74], 330, { lift: .14 }), { ...pose, col: C.accent, lw: 7, p: E.inOut(clamp((t - T.fly) / 2.4)) }),
     ]);
     const lis = L.at(globe, L.ll(38.7, -9.1, 330));
     if (lis && lis.seen) SK.wash(S.ellC(lis.x, lis.y, 9, 9), C.accent);
   spin 0 puts lng 0 at the front, east to the right; spin set to a longitude in radians
   (lng * Math.PI / 180) brings that place to the front. A line laid on the surface (L.ll, L.arc at
   r) is drawn as long as it is on the side we see: no need to lift it.

   Cost: every step of every line is tested against every solid. A globe and a dozen towers take a
   few ms a frame; a mesh is tested triangle by triangle, so keep one to a couple of thousand.
*/
// studio: cut -- the code, in the film's engine/lines3.js: the header above is the studio's reference
(function () {
  'use strict';
  const SK = window.SK;
  if (!SK.proj3 || !SK.eye3) throw new Error('lines3: the manifest\'s "modules" must list "space" before "lines3"');
  const clamp = SK.clamp, lerp = SK.lerp, TAU = Math.PI * 2, RAD = Math.PI / 180;

  /* ------------------------------------------------------------ vectors */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const scl = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const mul = (R, p) => [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
  const mulT = (R, p) => [R[0] * p[0] + R[3] * p[1] + R[6] * p[2], R[1] * p[0] + R[4] * p[1] + R[7] * p[2], R[2] * p[0] + R[5] * p[1] + R[8] * p[2]];
  /** two unit vectors at right angles to n and to each other */
  function basis(n) {
    const a = Math.abs(n[0]) < .9 ? [1, 0, 0] : [0, 1, 0];
    const e1 = unit(cross(n, a));
    return [e1, cross(n, e1)];
  }

  /* ------------------------------------------------------------ pose */
  const mat = (A, B) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => A[3 * r] * B[c] + A[3 * r + 1] * B[3 + c] + A[3 * r + 2] * B[6 + c]));
  function pose(o) {
    // spin first, about the item's own upright axis: a tilted globe turns on its axis (ry, turned
    // last about the frame's upright, swung the tilted pole round instead)
    let R = SK.rot3(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
    if (o.spin) R = mat(R, SK.rot3(0, o.spin, 0));
    const s = o.s ?? 1, T = [o.x ?? 0, o.y ?? 0, o.z ?? 0];
    return {
      R, s, T,
      world: (p) => add(mul(R, scl(p, s)), T),
      local: (p) => scl(mulT(R, sub(p, T)), 1 / s),
      // a world direction in local units: t along a ray is then the same distance in both spaces
      dir: (d) => scl(mulT(R, d), 1 / s),
    };
  }

  /* ------------------------------------------------------------ solids */
  // Each item: { P (pose), o, br (bounding radius, local), hit(lo, ld) -> t (or Infinity) in
  // local space, lines(eL) -> [{ pts (local), self, snap }], fill(eL, eye) -> 2D polygons }
  // eL is the eye in the item's own space. self: an outline line, which its own solid may not hide.
  // snap(p): back onto the surface, so a step cut between two points of a curve is not inside it.

  function sphere(o) {
    const r = o.r ?? 200, nLat = o.lat ?? 7, nLng = o.lng ?? 12, N = 120;
    const onS = (p) => scl(unit(p), r);
    return {
      kind: 'sphere', o, P: pose(o), br: r,
      hit(lo, ld) {
        const a = dot(ld, ld), b = dot(lo, ld), c = dot(lo, lo) - r * r, q = b * b - a * c;
        if (q < 0) return Infinity;
        const sq = Math.sqrt(q), t1 = (-b - sq) / a, t2 = (-b + sq) / a;
        return t1 > EPS ? t1 : t2 > EPS ? t2 : Infinity;
      },
      lines(eL) {
        const out = [];
        for (let k = 1; k <= nLat; k++) {
          const phi = -Math.PI / 2 + Math.PI * k / (nLat + 1), y = -r * Math.sin(phi), rr = r * Math.cos(phi), pts = [];
          for (let i = 0; i <= N; i++) { const a = TAU * i / N; pts.push([rr * Math.sin(a), y, -rr * Math.cos(a)]); }
          out.push({ pts, snap: onS });
        }
        for (let j = 0; j < nLng; j++) {
          const lam = TAU * j / nLng, pts = [];
          for (let i = 0; i <= N / 2; i++) {
            const phi = Math.PI / 2 - Math.PI * i / (N / 2);
            pts.push([r * Math.cos(phi) * Math.sin(lam), -r * Math.sin(phi), -r * Math.cos(phi) * Math.cos(lam)]);
          }
          out.push({ pts, snap: onS });
        }
        if (o.outline !== false) { const c = rim(eL); if (c) out.push({ pts: c, self: true }); }
        return out;
      },
      fill(eL) { const c = rim(eL); return c ? [c] : []; },
    };
    /** the circle where the sphere turns away from the eye */
    function rim(eL) {
      const D = len(eL); if (D <= r * 1.0001) return null;
      const n = scl(eL, 1 / D), c = scl(n, r * r / D), rho = r * Math.sqrt(1 - r * r / (D * D));
      const [e1, e2] = basis(n), pts = [];
      for (let i = 0; i <= 144; i++) { const a = TAU * i / 144; pts.push(add(c, add(scl(e1, rho * Math.cos(a)), scl(e2, rho * Math.sin(a))))); }
      return pts;
    }
  }

  function box(o) {
    const hw = (o.w ?? 200) / 2, hh = (o.h ?? 200) / 2, hd = (o.d ?? o.w ?? 200) / 2;
    const cols = o.cols ?? 0, rows = o.rows ?? 0;
    const C = (x, y, z) => [x * hw, y * hh, z * hd];
    return {
      kind: 'box', o, P: pose(o), br: Math.hypot(hw, hh, hd),
      hit(lo, ld) {
        let t0 = -Infinity, t1 = Infinity;
        for (const [k, h] of [[0, hw], [1, hh], [2, hd]]) {
          if (Math.abs(ld[k]) < 1e-12) { if (lo[k] < -h || lo[k] > h) return Infinity; continue; }
          let a = (-h - lo[k]) / ld[k], b = (h - lo[k]) / ld[k];
          if (a > b) [a, b] = [b, a];
          t0 = Math.max(t0, a); t1 = Math.min(t1, b);
          if (t0 > t1) return Infinity;
        }
        return t0 > EPS ? t0 : t1 > EPS ? t1 : Infinity;
      },
      lines() {
        const out = [], seg = (a, b) => out.push({ pts: [a, b] });
        for (const y of [-1, 1]) for (const z of [-1, 1]) seg(C(-1, y, z), C(1, y, z));
        for (const x of [-1, 1]) for (const z of [-1, 1]) seg(C(x, -1, z), C(x, 1, z));
        for (const x of [-1, 1]) for (const y of [-1, 1]) seg(C(x, y, -1), C(x, y, 1));
        for (let i = 1; i <= cols; i++) {
          const u = -1 + 2 * i / (cols + 1);
          for (const z of [-1, 1]) seg(C(u, -1, z), C(u, 1, z)); // front and back
          for (const x of [-1, 1]) seg(C(x, -1, u), C(x, 1, u)); // the two sides
        }
        for (let i = 1; i <= rows; i++) {
          const v = -1 + 2 * i / (rows + 1);
          out.push({ pts: [C(-1, v, -1), C(1, v, -1), C(1, v, 1), C(-1, v, 1), C(-1, v, -1)] });
        }
        return out;
      },
      faces(eL) { // the faces turned to the eye: [corners (local), normal]
        const F = [
          [[C(-1, -1, -1), C(1, -1, -1), C(1, 1, -1), C(-1, 1, -1)], [0, 0, -1]],
          [[C(1, -1, 1), C(-1, -1, 1), C(-1, 1, 1), C(1, 1, 1)], [0, 0, 1]],
          [[C(-1, -1, 1), C(-1, -1, -1), C(-1, 1, -1), C(-1, 1, 1)], [-1, 0, 0]],
          [[C(1, -1, -1), C(1, -1, 1), C(1, 1, 1), C(1, 1, -1)], [1, 0, 0]],
          [[C(-1, -1, 1), C(1, -1, 1), C(1, -1, -1), C(-1, -1, -1)], [0, -1, 0]],
          [[C(-1, 1, -1), C(1, 1, -1), C(1, 1, 1), C(-1, 1, 1)], [0, 1, 0]],
        ];
        return F.filter(([pts, n]) => dot(n, sub(eL, pts[0])) > 0);
      },
    };
  }

  function cylinder(o) {
    const r = o.r ?? 100, h = o.h ?? 200, hh = h / 2, nRings = o.rings ?? 0, nRibs = o.ribs ?? 0, N = 96;
    const snap = (p) => { const q = Math.hypot(p[0], p[2]) || 1; return [p[0] * r / q, p[1], p[2] * r / q]; };
    const ring = (y) => { const pts = []; for (let i = 0; i <= N; i++) { const a = TAU * i / N; pts.push([r * Math.cos(a), y, r * Math.sin(a)]); } return pts; };
    function sides(eL) { // the two lines down it where its side turns away from the eye
      const q = Math.hypot(eL[0], eL[2]); if (q <= r) return [];
      const b = Math.atan2(eL[2], eL[0]), a = Math.acos(r / q);
      return [b - a, b + a].map((g) => [[r * Math.cos(g), -hh, r * Math.sin(g)], [r * Math.cos(g), hh, r * Math.sin(g)]]);
    }
    return {
      kind: 'cylinder', o, P: pose(o), br: Math.hypot(r, hh),
      hit(lo, ld) {
        let best = Infinity;
        const a = ld[0] * ld[0] + ld[2] * ld[2];
        if (a > 1e-12) {
          const b = lo[0] * ld[0] + lo[2] * ld[2], c = lo[0] * lo[0] + lo[2] * lo[2] - r * r, q = b * b - a * c;
          if (q >= 0) {
            const sq = Math.sqrt(q);
            for (const t of [(-b - sq) / a, (-b + sq) / a]) {
              if (t > EPS && t < best) { const y = lo[1] + t * ld[1]; if (y >= -hh && y <= hh) best = t; }
            }
          }
        }
        if (Math.abs(ld[1]) > 1e-12) {
          for (const y of [-hh, hh]) {
            const t = (y - lo[1]) / ld[1];
            if (t > EPS && t < best) { const x = lo[0] + t * ld[0], z = lo[2] + t * ld[2]; if (x * x + z * z <= r * r) best = t; }
          }
        }
        return best;
      },
      lines(eL) {
        const out = [{ pts: ring(-hh) }, { pts: ring(hh) }];
        for (let i = 1; i <= nRings; i++) out.push({ pts: ring(-hh + h * i / (nRings + 1)), snap });
        for (let i = 0; i < nRibs; i++) { const a = TAU * i / nRibs; out.push({ pts: [[r * Math.cos(a), -hh, r * Math.sin(a)], [r * Math.cos(a), hh, r * Math.sin(a)]] }); }
        if (o.outline !== false) for (const s of sides(eL)) out.push({ pts: s, self: true });
        return out;
      },
      fill(eL) { return [ring(-hh).concat(ring(hh), ...sides(eL))]; }, // its hull is the shape seen
    };
  }

  const MESH = new WeakMap(); // the edges of a tris array: scratch, worked out once per array
  function meshData(tris) {
    let m = MESH.get(tris); if (m) return m;
    const V = [], idx = new Map(), key = (p) => p.map((v) => Math.round(v * 1e4)).join(',');
    const vi = (p) => { const k = key(p); let i = idx.get(k); if (i === undefined) { i = V.length; V.push(p); idx.set(k, i); } return i; };
    const F = tris.map((t) => { const [a, b, c] = t.map(vi); return { v: [a, b, c], n: unit(cross(sub(V[b], V[a]), sub(V[c], V[a]))) }; });
    const E = new Map();
    F.forEach((f, fi) => {
      for (let k = 0; k < 3; k++) {
        const a = f.v[k], b = f.v[(k + 1) % 3], ek = a < b ? a + ':' + b : b + ':' + a;
        const e = E.get(ek); if (e) e.f.push(fi); else E.set(ek, { a, b, f: [fi] });
      }
    });
    let br = 0; for (const p of V) br = Math.max(br, len(p));
    m = { V, F, E: [...E.values()], br };
    MESH.set(tris, m);
    return m;
  }
  function mesh(o) {
    const m = meshData(o.tris || []), cosC = Math.cos((o.crease ?? 30) * RAD);
    return {
      kind: 'mesh', o, P: pose(o), br: m.br, flatBy: o.flatBy,
      hit(lo, ld) { // Moller-Trumbore, every triangle
        let best = Infinity;
        for (const f of m.F) {
          const a = m.V[f.v[0]], e1 = sub(m.V[f.v[1]], a), e2 = sub(m.V[f.v[2]], a);
          const pv = cross(ld, e2), det = dot(e1, pv);
          if (Math.abs(det) < 1e-12) continue;
          const inv = 1 / det, tv = sub(lo, a), u = dot(tv, pv) * inv;
          if (u < 0 || u > 1) continue;
          const qv = cross(tv, e1), v = dot(ld, qv) * inv;
          if (v < 0 || u + v > 1) continue;
          const t = dot(e2, qv) * inv;
          if (t > EPS && t < best) best = t;
        }
        return best;
      },
      lines(eL) {
        const keep = [];
        for (const e of m.E) {
          if (e.f.length !== 2) { keep.push(e); continue; } // an open edge
          const f = m.F[e.f[0]], g = m.F[e.f[1]], A = m.V[e.a];
          if (dot(f.n, g.n) < cosC) { keep.push(e); continue; } // a fold
          if (o.outline !== false && (dot(f.n, sub(eL, A)) > 0) !== (dot(g.n, sub(eL, A)) > 0)) keep.push(e);
        }
        // one stroke per run of edges that meet end to end: a stroke per edge shows every joint
        return chains(keep, m.V).map((ix) => ({ pts: ix.map((i) => m.V[i]) }));
      },
      faces(eL) { return m.F.filter((f) => dot(f.n, sub(eL, m.V[f.v[0]])) > 0).map((f) => [f.v.map((i) => m.V[i]), f.n]); },
    };
  }

  /** edges {a, b} (vertex indices) joined into runs. Through a vertex where only two meet the run
      goes on; where more meet (a ring crossed by the outline) it goes on along the straightest of
      the edges left, so a ring stays one stroke however many lines cross it. V: the vertices. */
  function chains(edges, V) {
    const adj = new Map(), used = new Set();
    edges.forEach((e, k) => {
      for (const v of [e.a, e.b]) { let l = adj.get(v); if (!l) adj.set(v, (l = [])); l.push(k); }
    });
    const other = (k, v) => (edges[k].a === v ? edges[k].b : edges[k].a);
    const walk = (k0, v0) => {
      const run = [v0]; let k = k0, v = v0;
      for (;;) {
        used.add(k); const from = v; v = other(k, v); run.push(v);
        const d = unit(sub(V[v], V[from]));
        let best = -1, bc = .5; // turn no more than 60 degrees
        for (const n of adj.get(v)) {
          if (used.has(n)) continue;
          const c = dot(d, unit(sub(V[other(n, v)], V[v])));
          if (c > bc) { bc = c; best = n; }
        }
        if (best < 0) break;
        k = best;
      }
      return run;
    };
    const out = [];
    // first from the loose ends, then what is left is loops
    for (const [v, l] of adj) if (l.length === 1 && !used.has(l[0])) out.push(walk(l[0], v));
    edges.forEach((e, k) => { if (!used.has(k)) out.push(walk(k, e.a)); });
    return out;
  }

  function path(points, o = {}) {
    const pts = o.closed ? points.concat([points[0]]) : points;
    return { kind: 'path', o, P: pose(o), br: 0, hit: null, lines: () => [{ pts }] };
  }


  /* ------------------------------------------------------------ turned and pushed shapes */
  // Both make meshes, so their hidden lines, folds and outline come from mesh(): the rims where a
  // bottle's shoulder turns, a gear's corners, a letter's edges. Every triangle faces out: lathe by
  // its winding (one pattern throughout, flipped as a whole when its volume comes out negative),
  // extrude face by face (front -z, back +z, each side away from the outline).
  const flipTri = (t) => [t[0], t[2], t[1]];
  const nrm = (t) => cross(sub(t[1], t[0]), sub(t[2], t[0]));
  const toward = (t, want) => (dot(nrm(t), want) < 0 ? flipTri(t) : t);
  function outward(tris) { // flip all when they face in (a signed volume below zero)
    let v = 0;
    for (const t of tris) v += dot(t[0], cross(t[1], t[2]));
    return v < 0 ? tris.map(flipTri) : tris;
  }

  /** a profile [[r, y], ...] spun about the upright axis: n sides; rings: a line round it at every
      profile point; ribs: that many lines down it */
  function lathe(o) {
    const prof = o.profile || [[0, -100], [80, -100], [80, 100], [0, 100]];
    const ribs = o.ribs ?? 0, n0 = o.n ?? 48, n = ribs ? Math.ceil(n0 / ribs) * ribs : n0;
    const P = (k, i) => { const a = TAU * i / n, [r, y] = prof[k]; return [r * Math.cos(a), y, r * Math.sin(a)]; };
    const it = mesh({ ...o, flatBy: 'axis', tris: cachedTris({ profile: prof, n }, () => {
      const tris = [];
      for (let k = 0; k + 1 < prof.length; k++) {
        for (let i = 0; i < n; i++) {
          const a = P(k, i), b = P(k, i + 1), c = P(k + 1, i + 1), d = P(k + 1, i);
          if (prof[k][0] > 1e-9) tris.push([a, b, c]); // no sliver of a triangle where the profile meets the axis
          if (prof[k + 1][0] > 1e-9) tris.push([a, c, d]);
        }
      }
      return outward(tris);
    }) });
    const base = it.lines;
    it.kind = 'mesh';
    it.lines = (eL) => {
      const out = base(eL);
      if (o.rings) prof.forEach(([r], k) => { if (r > 1e-9) out.push({ pts: Array.from({ length: n + 1 }, (_, i) => P(k, i)) }); });
      for (let j = 0; j < ribs; j++) out.push({ pts: prof.map((_, k) => P(k, j * n / ribs)) });
      return out;
    };
    return it;
  }

  /** a flat outline [[x, y], ...] (any shape, no holes) pushed d deep along z, its face to us */
  function extrude(o) {
    let sh = (o.shape || [[-100, -100], [100, -100], [100, 100], [-100, 100]]).slice();
    if (sh.length > 2 && Math.hypot(sh[0][0] - sh[sh.length - 1][0], sh[0][1] - sh[sh.length - 1][1]) < 1e-9) sh.pop();
    const hd = (o.d ?? 60) / 2, F = (p) => [p[0], p[1], -hd], B = (p) => [p[0], p[1], hd];
    return mesh({ ...o, flatBy: 'faces', tris: cachedTris({ shape: sh, d: hd * 2 }, () => {
      let area = 0;
      sh.forEach((p, i) => { const q = sh[(i + 1) % sh.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const tris = [];
      for (const [a, b, c] of earcut(sh)) {
        tris.push(toward([F(sh[a]), F(sh[b]), F(sh[c])], [0, 0, -1]));
        tris.push(toward([B(sh[a]), B(sh[b]), B(sh[c])], [0, 0, 1]));
      }
      sh.forEach((p, i) => {
        const q = sh[(i + 1) % sh.length], dx = q[0] - p[0], dy = q[1] - p[1];
        const want = area > 0 ? [dy, -dx, 0] : [-dy, dx, 0]; // away from the outline's inside
        tris.push(toward([F(p), F(q), B(q)], want), toward([F(p), B(q), B(p)], want));
      });
      return tris;
    }) });
  }

  /** a simple polygon [[x, y], ...] cut into triangles (ear clipping): [[i, j, k], ...] */
  function earcut(pts) {
    const n = pts.length, idx = [...Array(n).keys()], out = [];
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; });
    const s = area > 0 ? 1 : -1, cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const inside = (p, a, b, c) => s * cr(a, b, p) >= 0 && s * cr(b, c, p) >= 0 && s * cr(c, a, p) >= 0;
    for (let guard = 0; idx.length > 3 && guard < n * n; guard++) {
      let cut = false;
      for (let i = 0; i < idx.length; i++) {
        const a = idx[(i + idx.length - 1) % idx.length], b = idx[i], c = idx[(i + 1) % idx.length];
        if (s * cr(pts[a], pts[b], pts[c]) <= 0) continue; // a reflex corner is no ear
        if (idx.some((j) => j !== a && j !== b && j !== c && inside(pts[j], pts[a], pts[b], pts[c]))) continue;
        out.push([a, b, c]); idx.splice(i, 1); cut = true; break;
      }
      if (!cut) break; // what is left does not cut: an outline that crosses itself
    }
    if (idx.length === 3) out.push(idx.slice());
    return out;
  }

  // a lathe's or an extrusion's triangles, kept per shape so mesh()'s edges are worked out once
  // per shape, not per frame (the shape is the key: its numbers, not the object passed in)
  const SHAPES = new Map();
  function cachedTris(key, make) {
    const k = JSON.stringify(key);
    let t = SHAPES.get(k);
    if (!t) { t = make(); SHAPES.set(k, t); if (SHAPES.size > 200) SHAPES.delete(SHAPES.keys().next().value); }
    return t;
  }

  /* ------------------------------------------------------------ globe helpers */
  const ll = (lat, lng, r = 1) => {
    const phi = lat * RAD, lam = lng * RAD;
    return [r * Math.cos(phi) * Math.sin(lam), -r * Math.sin(phi), -r * Math.cos(phi) * Math.cos(lam)];
  };
  function arc(a, b, r, o = {}) {
    const A = ll(a[0], a[1]), B = ll(b[0], b[1]), n = o.n ?? 64, lift = o.lift ?? 0;
    const w = Math.acos(clamp(dot(A, B), -1, 1)), sw = Math.sin(w) || 1, out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, ka = w ? Math.sin((1 - u) * w) / sw : 1 - u, kb = w ? Math.sin(u * w) / sw : u;
      out.push(scl(add(scl(A, ka), scl(B, kb)), r * (1 + lift * Math.sin(Math.PI * u))));
    }
    return out;
  }
  function obj(text) {
    const v = [], tris = [];
    for (const line of String(text).split(/\r?\n/)) {
      const p = line.trim().split(/\s+/);
      if (p[0] === 'v') v.push([+p[1], +p[2], +p[3]]);
      else if (p[0] === 'f') {
        const ix = p.slice(1).map((s) => { const i = parseInt(s, 10); return i < 0 ? v.length + i : i - 1; });
        for (let k = 1; k + 1 < ix.length; k++) tris.push([v[ix[0]], v[ix[k]], v[ix[k + 1]]]);
      }
    }
    return tris;
  }

  /** where a point of an item's own space lands in the film's world, and whether it is seen past
      the solids given (the item itself among them, when it is one): a dot or a label on a globe */
  function at(it, p, solids = [it]) {
    const w = it.P.world(p), q = SK.proj3(w);
    if (!q) return null;
    const sol = solids.filter((x) => x && x.hit);
    for (const x of sol) { x.bc = x.P.T; x.bw = x.br * x.P.s; }
    return { x: q[0], y: q[1], seen: seen(w, SK.eye3(), sol, null, false, 1e-3, 1e-3) };
  }

  SK.L3 = { sphere, box, cylinder, mesh, lathe, extrude, path, ll, arc, obj, at };

  /* ------------------------------------------------------------ what the eye sees */
  let EPS = 1e-3; // set per test: how far along a ray a hit must be to count (world units = local t)

  /** is world point p seen? Nothing between it and the eye (its own item only past selfEps) */
  function seen(p, eye, solids, self, skipSelf, selfEps, otherEps) {
    if (!SK.proj3(p)) return false;
    const v = sub(eye, p), D = len(v), dn = scl(v, 1 / D);
    for (const s of solids) {
      if (s === self && skipSelf) continue;
      const w = sub(s.bc, p), tc = dot(w, dn);
      if (tc + s.bw < 0 || tc - s.bw > D) continue;
      if (dot(w, w) - tc * tc > s.bw * s.bw) continue;
      // within 0.4% of a solid's size counts as on it: a route laid on a globe (L.ll, L.arc at r)
      // dips inside between its points and was hidden by it; its own curves are snapped as well
      EPS = s === self ? selfEps : Math.max(otherEps, s.bw * 4e-3);
      const t = s.hit(s.P.local(p), s.P.dir(dn));
      if (t < D - EPS) return false;
    }
    return true;
  }

  /** a line (local points) cut into steps and split where it goes out of sight:
      [{ w: [world points], s: [length along the whole line at each], vis }] */
  function pieces(it, line, eye, solids, o) {
    const P = it.P, step = (o.step ?? 6) / P.s, snap = line.snap;
    const selfEps = Math.max(1e-3, it.bw * 4e-3), otherEps = 1e-3;
    const at = (a, b, u) => { const q = mix3(a, b, u); return P.world(snap ? snap(q) : q); };
    const test = (w) => seen(w, eye, solids, it, !!line.self, selfEps, otherEps);
    // how much of the line is drawn on (p), by its length
    let pts = line.pts, total = 0;
    const segL = []; for (let i = 1; i < pts.length; i++) { const l = len(sub(pts[i], pts[i - 1])); segL.push(l); total += l; }
    const p = clamp(it.o.p ?? 1);
    if (p <= 0 || total === 0) return [];
    const stopAt = total * p;
    const out = []; let cur = null, s = 0, prev = null;
    const push = (w, sw, vis) => {
      if (!cur || cur.vis !== vis) { cur = { w: [], s: [], vis }; out.push(cur); }
      cur.w.push(w); cur.s.push(sw);
    };
    for (let i = 0; i < segL.length && s < stopAt; i++) {
      const a = pts[i], b = pts[i + 1], L = segL[i];
      const uEnd = Math.min(1, (stopAt - s) / L), n = Math.max(1, Math.ceil(L * uEnd / step));
      for (let k = i === 0 ? 0 : 1; k <= n; k++) {
        const u = uEnd * k / n, w = at(a, b, u), sw = (s + L * u) * P.s, vis = test(w);
        if (prev && prev.vis !== vis) { // find where it changes, to a 128th of the step
          let lo = prev.u, hi = u;
          for (let j = 0; j < 7; j++) { const m = (lo + hi) / 2; if (test(at(a, b, m)) === prev.vis) lo = m; else hi = m; }
          const wv = at(a, b, (lo + hi) / 2), sv = (s + L * (lo + hi) / 2) * P.s;
          cur.w.push(wv); cur.s.push(sv);                  // the old piece ends there,
          cur = { w: [wv], s: [sv], vis }; out.push(cur);  // and the new one starts there
        }
        push(w, sw, vis);
        prev = { u, vis, i };
      }
      prev = { u: 0, vis: prev.vis, i: i + 1 };
      s += L;
    }
    return out;
  }

  /** the engine's wobble, but along the whole line's length, so a piece keeps its shape */
  function wobble(q, s, seed, amp) {
    amp *= SK.style.jit;
    if (!amp) return q;
    const r = SK.mulberry((seed * 7919 + (SK.style.boil ? SK.BOIL : 0) * 104729 + 13) | 0);
    const f1 = .010 + r() * .010, f2 = .028 + r() * .022, p1 = r() * TAU, p2 = r() * TAU;
    const ox = (r() - .5) * amp, oy = (r() - .5) * amp;
    return q.map((pt, i) => {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const d = amp * (.65 * Math.sin(s[i] * f1 + p1) + .35 * Math.sin(s[i] * f2 + p2));
      return [pt[0] + nx * d + ox, pt[1] + ny * d + oy];
    });
  }

  function hull(pts) { // monotone chain, on screen points
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return p;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  const proj2 = (w) => { const q = SK.proj3(w); return q && [q[0], q[1]]; };

  function fills(it, eye, o, seed) {
    const col = it.o.fill; if (!col) return;
    const eL = it.P.local(eye), a = (it.o.alpha ?? 1) * (o.alpha ?? 1);
    SK.alpha(a, () => {
      if (it.kind === 'mesh') { // many small faces: solid and seamless (a wash's ragged edge showed every seam)
        const L = unit(it.o.light ?? o.light ?? [-0.45, -0.75, -0.55]), amb = it.o.ambient ?? o.ambient ?? .55;
        const F = it.faces(eL).map(([pts, n]) => [pts.map(it.P.world), n]);
        F.sort((f, g) => depth(g[0]) - depth(f[0]));
        const c = SK.ctx(), hex = /^#[0-9a-f]{6}$/i.test(String(col));
        c.save(); c.lineWidth = 1.2; c.lineJoin = 'round';
        for (const [W, n] of F) {
          const q = W.map(proj2); if (q.some((x) => !x)) continue;
          const lit = amb + (1 - amb) * clamp(dot(unit(mul(it.P.R, n)), L));
          const shade = hex ? SK.mix(col, SK.C.ink, (1 - lit) * .55) : col;
          c.fillStyle = shade; c.strokeStyle = shade;
          c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.lineTo(q[2][0], q[2][1]); c.closePath(); c.fill(); c.stroke();
        }
        c.restore();
      } else if (it.faces) { // flat faces, lit like space.js's
        const F = it.faces(eL).map(([pts, n]) => [pts.map(it.P.world), n]);
        F.sort((f, g) => depth(g[0]) - depth(f[0]));
        F.forEach(([W, n], i) => {
          const q = W.map(proj2); if (q.some((x) => !x)) return;
          SK.wash(q, col, { seed: seed + i, dx: 0, dy: 0 });
          // lit as space.js lights a face (Lambert over an ambient), from the face's own normal
          const L = unit(it.o.light ?? o.light ?? [-0.45, -0.75, -0.55]), amb = it.o.ambient ?? o.ambient ?? .55;
          const lit = amb + (1 - amb) * clamp(dot(unit(mul(it.P.R, n)), L));
          if (lit < .995) SK.alpha((1 - lit) * .55, () => SK.wash(q, SK.C.ink, { seed: seed + i, dx: 0, dy: 0, tex: false }));
        });
      } else if (it.fill) {
        for (const poly of it.fill(eL)) {
          const q = poly.map((p) => proj2(it.P.world(p))).filter(Boolean);
          if (q.length > 2) SK.wash(hull(q), col, { seed, dx: 0, dy: 0 });
        }
      }
    });
  }
  /** how light a #rrggbb colour is (0..1); a colour it cannot read counts as light */
  const lum = (c) => {
    const m = /^#?([0-9a-f]{6})/i.exec(String(c)); if (!m) return 1;
    const n = parseInt(m[1], 16);
    return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255;
  };
  /** the soft shadow under a filled thing: its outline seen from the eye, blurred and dropped */
  function shadow(it, eye, o, a) {
    const eL = it.P.local(eye);
    const polys = it.faces ? it.faces(eL).map(([pts]) => pts) : it.fill ? it.fill(eL) : [];
    const q = [];
    for (const poly of polys) for (const p of poly) { const r = proj2(it.P.world(p)); if (r) q.push(r); }
    if (q.length < 3) return;
    const h = hull(q), c = SK.ctx(), dx = o.x ?? 0, dy = o.y ?? 7;
    c.save();
    c.filter = 'blur(' + (o.blur ?? 7) + 'px)';
    c.globalAlpha *= (o.alpha ?? .35) * a;
    c.fillStyle = o.col ?? '#1c1208';
    c.beginPath(); h.forEach(([x, y], k) => (k ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy))); c.closePath(); c.fill();
    c.restore();
  }
  const span2 = (q) => q.reduce((m, p, i) => (i ? m + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0), 0);
  const depth = (W) => W.reduce((m, w) => { const q = SK.proj3(w); return m + (q ? q[2] : 1e9); }, 0) / W.length;

  // seen flat: a box or an extrusion with a face dead on to the eye (within 12 degrees), a cylinder
  // or a lathe seen exactly from the side (its rims straight lines) or from straight above. A globe
  // is round from everywhere. While the studio's probe plays the film (SK.PROBING), each call adds
  // [the share of its solids, by size, seen flat, how many] to SK.L3_SEEN (probe.js: a frame's l3)
  const FACE_ON = Math.cos(12 * RAD), SIDE_ON = Math.sin(8 * RAD);
  function flatness(list, eye) {
    let flat = 0, all = 0;
    for (const it of list) {
      const how = it.flatBy || (it.kind === 'box' ? 'faces' : it.kind === 'cylinder' ? 'axis' : null);
      if (!how) continue;
      const d = unit(it.P.local(eye)), w = it.bw;
      const isFlat = how === 'faces' ? Math.max(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2])) > FACE_ON
        : Math.abs(d[1]) < SIDE_ON || Math.abs(d[1]) > FACE_ON;
      all += w; if (isFlat) flat += w;
    }
    return all ? [Math.round(flat / all * 1000) / 1000, list.length] : null;
  }

  SK.lines3 = function (items, o = {}) {
    const eye = SK.eye3(), list = items.filter(Boolean);
    for (const it of list) { it.bc = it.P.T; it.bw = it.br * it.P.s; }
    if (SK.PROBING && SK.L3_SEEN) { const f = flatness(list, eye); if (f) SK.L3_SEEN.push(f); }
    const solids = list.filter((it) => it.hit);
    const seed0 = o.seed ?? 3, draw = o.draw !== false, drawn = [];
    // the collage look's stop-motion nudge (kit.js; [0, 0, 0] in every other look), one per item,
    // so a thing and its fill shift together like one piece of paper
    const nudge = list.map((it, i) => (SK.nudge ? SK.nudge((it.o.seed ?? seed0 + 37 * i) + 4001) : [0, 0, 0]));
    const onPage = (i, fn) => {
      const [dx, dy, rot] = nudge[i]; if (!dx && !dy && !rot) return fn();
      const c = SK.proj3(list[i].bc) || [0, 0]; // turned about the item's own middle
      SK.at(c[0] + dx, c[1] + dy, rot, 1, () => SK.at(-c[0], -c[1], 0, 1, fn));
    };
    // fills, far to near, under every line; in the collage look each filled thing first casts the
    // shadow a piece of paper casts on the one below (without it, they read as printed on the page)
    const sh = o.shadow ?? !!SK.style.nudge;
    if (draw) {
      list.map((it, i) => [it, i, (SK.proj3(it.bc) || [0, 0, 1e9])[2]]).sort((a, b) => b[2] - a[2])
        .forEach(([it, i]) => onPage(i, () => {
          if (sh && it.o.fill && it.o.shadow !== false) shadow(it, eye, sh === true ? {} : sh, (it.o.alpha ?? 1) * (o.alpha ?? 1));
          fills(it, eye, o, seed0 + 101 * i);
        }));
    }
    list.forEach((it, i) => onPage(i, () => {
      const eL = it.P.local(eye);
      it.lines(eL).forEach((line, j) => {
        const seed = (it.o.seed ?? seed0 + 37 * i) + 13 * j;
        for (const pc of pieces(it, line, eye, solids, o)) {
          if (!pc.vis && !o.hidden) continue;
          const q = [], s = []; let zc = 0;
          pc.w.forEach((w, k) => {
            const r = SK.proj3(w); if (!r) return;
            const last = q[q.length - 1];
            if (last && Math.hypot(r[0] - last[0], r[1] - last[1]) < 2.5 && k < pc.w.length - 1) return;
            q.push([r[0], r[1]]); s.push(pc.s[k]); zc += r[2];
          });
          // a piece a few px long is the sliver where a hidden edge meets a seen corner
          if (q.length < 2 || span2(q) < 3) continue;
          drawn.push({ pts: q, item: it, hidden: !pc.vis });
          if (!draw) continue;
          const k = o.depthW === false ? 1 : clamp(SK.k3(zc / q.length), .45, 2.2);
          // ink outlines a light or mid fill; a dark fill and a bare line take the ground's text colour
          const col = it.o.col ?? o.col ?? (it.o.fill && lum(it.o.fill) > .3 ? SK.C.ink : SK.C.text ?? SK.C.ink);
          const w = (it.o.lw ?? o.w ?? 5) * k;
          const pts = wobble(q, s, seed, it.o.jit ?? o.jit ?? 1.8);
          const alpha = (it.o.alpha ?? 1) * (o.alpha ?? 1) * (pc.vis ? 1 : o.hidden);
          if (pc.vis) SK.ink(pts, { w, col, alpha, seed, jit: .35 });
          else SK.dashes ? SK.dashes(pts, { w: w * .6, col, alpha, seed }) : SK.ink(pts, { w: w * .6, col, alpha, seed, dbl: false });
        }
      });
    }));
    return drawn;
  };
})();
// studio: end cut
