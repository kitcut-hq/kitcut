/* sketch/probe.js -- what a film draws, read from its drawing code as it runs.

   Put ahead of a film's code by `sketch-render.py --stills ... --probe` (the studio's motion check and
   its review, never a film's own files). After the stills are drawn the page calls SK.REPORT(), and
   this plays the whole film once more, every `step` seconds, WITHOUT painting anything: every canvas
   call that would put pixels down is counted instead. What comes back (saved as report.json beside
   the stills) says, for each sampled frame, which cast member's functions drew, where on the frame,
   under what transform and through what clip. studio/motion.py (events) turns that into sentences:
   the same character on screen twice for a moment, one that jumps across the frame, a body squashed
   through a sliver, a character cut by the edge of the thing it is inside, a character going into
   or out of something. Those are where a film breaks between two review stills.

   What it can see: calls made THROUGH a cast object (SK.cast.duchess.sit(...), or D.sit after
   `const D = SK.cast.duchess`). Every function of every cast member is wrapped here, before the
   film's code takes them. What a film draws with its own local functions has no name and is not
   reported. No convention is asked of a film: which functions are a character's poses is worked out
   afterwards from how they come and go.

   report: { step, w, h, keys: ["duchess.sit", ...], frames: [ { t, cam: [scale, tx, ty] | null, v,
     s: [ [key index, x0, y0, x1, y1, ops, anMax, anMin, cut, clipped, alpha, overlay, parent, solid], ... ] } ],
     ms, cut_short? }
   x0..y1: the box of everything the call drew, in thousandths of the frame (it may run outside 0..1000);
   anMax / anMin: the largest and smallest squash among its draw calls (1 = undistorted, 0 = flat:
   the ratio of the transform's two scales; anMax small means the WHOLE thing is squashed, not a part
   of it such as a door turning on its hinge); cut: the share of what it drew that lay outside the clip
   that was in force when it was called (0..1: the opening of a box it is inside; clips made during the call,
   the engine's own, do not count); clipped: 1 when it was called inside a clip; alpha: the most opaque it was
   drawn; overlay: 1 when drawn in the film's overlay (screen space: a meter, a caption); parent: the
   key index of the cast call it was made inside, or -1. solid: [x0, y0, x1, y1] round only its
   opaque marks (0.6 or more, words left out, each cut to its clip), or null -- the body without its
   glow, its shadow on the ground, its faint halo, which can make x0..y1 four times as wide as the
   figure (a sitting cat's box, 2026-12-02); the framing checks use it. v: how much colour the film laid over the whole
   frame in that frame (the opacities of its translucent or blended fills that cover the frame, added up:
   a textured background gives the same figure all film long; an evening tint fading in makes it climb).

   Two more things are measured, for faults a frame a second shows and nobody was looking for:
   g: figures drawn in two pieces -- [x0, y0, x1, y1, gap, key index | -1] per figure, in thousandths of
   the frame (gap: of the figure's height). A figure is what one cast call draws (not a place), or one
   SK.at(...) group in the film's own code: upright, and split by a band of nothing into an upper and a
   lower piece that sit one above the other, each a real part of it (a head and cap floating over the
   shoulders they belong to: Leo episode 11 drew a boy from behind that way for 17 s).
   x: words on screen -- [x0, y0, x1, y1, height, text] per piece of text smaller than SMALL_TEXT of the
   frame's height (height in thousandths of it): what the type size comes to on the finished frame,
   under the camera's zoom.
   p: pictures on screen -- [x0, y0, x1, y1, picture index] per draw of one of the film's large pictures
   (an attached or photographed page: upload1, web_site, pic_...; 900 px or more on a side; not a logo),
   what shows of it on the frame, in thousandths; report.pics names them. A page meant to be read and
   shown small in the middle of empty paper is a fault of research films (2026-10-21).
   e: what the frame's edge cuts -- ['w', x0, y0, x1, y1, text] for words (any size) partly off the
   frame, ['p', x0, y0, x1, y1, name] for one of the film's own pictures (SK.IMG: a cut-out, a page,
   a painted figure; not one larger than the frame) partly off it; the whole box, in thousandths,
   running past 0..1000 where it is cut. studio/motion.py turns those held for a while into "edge"
   findings: a word sliced, a sliver of a page, a girl cut off at the knees (2026-12-02).
   sh: when the camera's shot on screen began (SK.camera's start: its last cut), so a fast move is
   told from a cut; d: 1 inside a dissolve between two shots.
   tx: every piece of words on the frame, any size -- [x0, y0, x1, y1, text, key index | -1, order]:
   what shows of its box, in thousandths, the cast call that drew it (-1: the film's own code), and
   when in the frame it was drawn (counted with pp's: words drawn under a picture are hidden). Kept
   apart from x (small type only), for words laid over a face (2026-12-02); report.cap is the band
   captions.js burns the narration into ([x0, y0, x1, y1] in thousandths, or null), which motion.py
   leaves alone.
   im: the film's own named pictures on the frame (SK.IMG by name, or a cut-out collage.js tagged),
   [x0, y0, x1, y1, name]: the whole box, through its clip. A tall one is a painted or cut-out figure
   to motion.py, as the cast's boxes are a drawn one.
   fg: the people the engine draws for a film -- SK.actor (an actor pack: its figure and its head)
   and SK.head (a cut-out or drawn head: SK.headBox) -- [x0, y0, x1, y1, hx0, hy0, hx1, hy1, name]:
   the whole figure and its head (-1s when the pose shows none), in thousandths, as the engine
   itself lays them out; for SK.head the head is its face, brow to chin. A film's own code calling
   them is how a person gets on screen with no cast member to name it.
   pp: every draw of a named picture (SK.IMG, or a cut-out collage.js tagged) -- [x0, y0, x1, y1,
   vx0, vy0, vx1, vy1, sx0, sy0, sx1, sy1, name, order]: the box the drawn part of the picture
   fills (in thousandths, past 0..1000 where the frame cuts it), what of it shows through its clip,
   the part of the picture drawn (in thousandths of the picture: 0, 0, 1000, 1000 for all of it),
   and when it was drawn. sketch-render finds the faces in those pictures' files (report.faces),
   and motion.py puts them on the frame through this: a painted face under a title (2026-12-03). */
(function () {
  'use strict';
  const SK = window.SK;
  if (!SK || typeof CanvasRenderingContext2D === 'undefined') return;
  const CFG = window.__PROBE__ || {};
  const STEP = CFG.step > 0 ? CFG.step : 0.1, DEADLINE = CFG.deadline_ms || 30000;
  const P = CanvasRenderingContext2D.prototype;

  let on = false, main = null, W = 1, H = 1, inOverlay = false, inFilm = false, veiled = 0, frame = null;
  const stack = [], keys = [], keyIx = new Map();
  // figures: every open cast call (not a place) and SK.at group, each collecting the boxes of what is
  // drawn inside it; `split` and `texts` are what this frame found
  const figs = [], PARTS = 400, FIG_DEPTH = 8, SMALL_TEXT = 0.055;
  let split = null, texts = null, inText = false, pics = null, edge = null, imgName = null, alltx = null, ims = null, people = null, pps = null, seq = 0;
  const picIx = new Map(), picNames = []; // the film's large pictures (p), by their image
  const PIC = /^(upload\d+|web_[a-z0-9_]+|pic_[a-z0-9_]+|brand_pic_[a-z0-9_]+)$/;
  function openFig(k) { const f = { k, parts: [], over: false, skip: figs.length >= FIG_DEPTH }; if (!f.skip) figs.push(f); return f; }
  function closeFig(f) {
    if (f.skip) return;
    const i = figs.lastIndexOf(f); if (i >= 0) figs.splice(i, 1);
    if (!split || f.over) return;
    const g = pieces(f.parts);
    if (g && split.length < 24) split.push([g[0], g[1], g[2], g[3], g[4], f.k]);
  }
  /* An upright figure whose boxes fall into an upper and a lower piece with a band of nothing between:
     [x0, y0, x1, y1, gap] in canvas pixels (gap: of its height), or null. Boxes are of whole paths, so
     they overlap more readily than the shapes do: what this finds is apart for certain, and it misses
     near things. */
  function pieces(p) {
    const n = p.length / 4; if (n < 5) return null;
    let X0 = Infinity, Y0 = Infinity, X1 = -Infinity, Y1 = -Infinity;
    for (let i = 0; i < p.length; i += 4) { if (p[i] < X0) X0 = p[i]; if (p[i + 1] < Y0) Y0 = p[i + 1]; if (p[i + 2] > X1) X1 = p[i + 2]; if (p[i + 3] > Y1) Y1 = p[i + 3]; }
    const h = Y1 - Y0, w = X1 - X0;
    if (h < 0.06 * H || h > 0.8 * H || w > 0.95 * h) return null; // a figure: upright, neither a speck nor a set
    if (X1 < 0 || X0 > W || Y1 < 0 || Y0 > H) return null;
    const ix = []; for (let i = 0; i < n; i++) ix.push(i);
    ix.sort((a, b) => p[a * 4 + 1] - p[b * 4 + 1]);
    const tol = Math.max(3, 0.012 * h);
    let end = p[ix[0] * 4 + 3];
    const bands = []; // every band of nothing across it, widest first
    for (let j = 1; j < n; j++) {
      const y0 = p[ix[j] * 4 + 1], y1 = p[ix[j] * 4 + 3];
      if (y0 - end > tol) bands.push([y0 - end, end, y0]);
      if (y1 > end) end = y1;
    }
    bands.sort((u, v) => v[0] - u[0]);
    for (const [best, a, b] of bands.slice(0, 4)) { const g = halves(p, h, best, a, b); if (g) return [X0, Y0, X1, Y1, g]; }
    return null;
  }
  function halves(p, h, best, a, b) { // the two pieces a band leaves: both real, one above the other -> the gap
    let ux0 = Infinity, ux1 = -Infinity, uy0 = Infinity, un = 0, lx0 = Infinity, lx1 = -Infinity, ly1 = -Infinity, ln = 0;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] <= a + 0.5) { un++; if (p[i] < ux0) ux0 = p[i]; if (p[i + 2] > ux1) ux1 = p[i + 2]; if (p[i + 1] < uy0) uy0 = p[i + 1]; }
      else if (p[i + 1] >= b - 0.5) { ln++; if (p[i] < lx0) lx0 = p[i]; if (p[i + 2] > lx1) lx1 = p[i + 2]; if (p[i + 3] > ly1) ly1 = p[i + 3]; }
    }
    if (un < 4 || ln < 4) return null; // each piece is a thing of several marks (a sun's top rays are not)
    if (a - uy0 < 0.12 * h || ly1 - b < 0.12 * h) return null; // ... and a real part of the figure, not a spark over it
    const meetX = Math.min(ux1, lx1) - Math.max(ux0, lx0);
    if (meetX < 0.5 * Math.min(ux1 - ux0, lx1 - lx0)) return null; // one above the other
    return best / h;
  }
  const ix = (k) => { let i = keyIx.get(k); if (i === undefined) { i = keys.length; keys.push(k); keyIx.set(k, i); } return i; };

  /* ---------------------------------------------------------------- the cast: every function a named scope */
  function wrapCast() {
    for (const [name, m] of Object.entries(SK.cast || {})) {
      if (!m || typeof m !== 'object') continue;
      for (const k of Object.keys(m)) {
        const fn = m[k];
        if (typeof fn !== 'function' || fn.__probe) continue;
        const key = name + '.' + k;
        const w = function (...a) {
          if (!on) return fn.apply(this, a);
          // clip0: the clip in force when the call was made (the opening of the box she is inside). Clips set
          // during the call are the engine's own (a wash clips its texture to its shape) and do not count.
          const c0 = main ? st(main).clip : null;
          const s = { k: ix(key), box: null, solid: null, ops: 0, anMax: 0, anMin: 1, area: 0, cutA: 0, clip0: c0 ? c0.slice() : null, alpha: 0, ov: inOverlay ? 1 : 0, parent: stack.length ? stack[stack.length - 1].k : -1 };
          stack.push(s);
          const fig = m.kind === 'place' || inOverlay ? null : openFig(s.k);
          try { return fn.apply(this, a); } finally {
            if (fig) closeFig(fig);
            stack.pop();
            if (s.ops && frame) frame.push(s);
          }
        };
        w.__probe = true;
        try { m[k] = w; } catch (e) { /* a frozen cast object: left as it is */ }
      }
    }
  }
  wrapCast(); // now: the film's code comes next and may take these into locals
  // ... and SK.at, the group a film's own code draws a figure in (a character no cast member has)
  if (typeof SK.at === 'function' && !SK.at.__probe) {
    const at0 = SK.at;
    const at1 = function (...a) {
      if (!on || inOverlay) return at0.apply(this, a);
      const fig = openFig(-1);
      try { return at0.apply(this, a); } finally { closeFig(fig); }
    };
    at1.__probe = true;
    try { SK.at = at1; } catch (e) { /* a frozen SK: left as it is */ }
  }

  // ... and the people the engine draws (actors.js, heads.js): where it says it put them
  function wrapPerson(fname, boxes) {
    const f0 = SK[fname];
    if (typeof f0 !== 'function' || f0.__probe) return;
    const f1 = function (name, x, y, h, ...a) {
      const r = f0.call(this, name, x, y, h, ...a);
      if (on && people && main && inFilm && !inOverlay && people.length < 24 && main.globalAlpha >= 0.3) {
        try {
          const o = a[0] || {}, bh = o.alpha === 0 ? null : boxes(r, name, x, y, h, o);
          const pt2 = (b) => b && boxOf(main, () => corners(main, b[0], b[1], b[2] - b[0], b[3] - b[1]));
          const B = pt2(bh && bh[0]), Hd = pt2(bh && bh[1]);
          if (B) people.push([...th(B), ...(Hd ? th(Hd) : [-1, -1, -1, -1]), String(name).slice(0, 48)]);
        } catch (e) { /* a pointer the film can do without */ }
      }
      return r;
    };
    f1.__probe = true;
    try { SK[fname] = f1; } catch (e) { /* a frozen SK: left as it is */ }
  }
  wrapPerson('actor', (r) => r && r.box && [r.box, r.head]);
  // SK.head says where the face is this frame (its middle, and its height from brow to chin): that,
  // not SK.headBox, is the head here -- a photo rig's cut-out runs down to the shoulders, and a name
  // plate under a host's face sat inside it (ehm7nr, 2026-11)
  wrapPerson('head', (r, name, x, y, h) => {
    const b = typeof SK.headBox === 'function' ? SK.headBox(name, x, y, h) : null;
    const fx = r && r.x != null ? r.x : x, fy = r && r.y != null ? r.y : y, fh = r && r.h > 0 ? r.h : h;
    return b && [b, [fx - 0.42 * fh, fy - 0.5 * fh, fx + 0.42 * fh, fy + 0.5 * fh]];
  });

  /* ---------------------------------------------------------------- the canvas, counted instead of painted */
  const states = new WeakMap();
  const st = (c) => { let s = states.get(c); if (!s) { s = { m: null, path: null, clip: null, saved: [] }; states.set(c, s); } return s; };
  const NAT = {};
  const mat = (c, s) => s.m || (s.m = NAT.getTransform.call(c));
  function pt(c, x, y) {
    const s = st(c), m = mat(c, s), X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f;
    const p = s.path;
    if (!p) s.path = [X, Y, X, Y];
    else { if (X < p[0]) p[0] = X; if (Y < p[1]) p[1] = Y; if (X > p[2]) p[2] = X; if (Y > p[3]) p[3] = Y; }
  }
  const corners = (c, x, y, w, h) => { pt(c, x, y); pt(c, x + w, y); pt(c, x, y + h); pt(c, x + w, y + h); };
  const area = (b) => (b ? Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]) : 0);
  const meet = (a, b) => (!a ? b : !b ? a : [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]);
  const onFrame = (b) => [Math.max(0, b[0]), Math.max(0, b[1]), Math.min(W, b[2]), Math.min(H, b[3])];
  function squash(m) { // the ratio of the transform's two scales: 1 undistorted, 0 flat
    const E = (m.a * m.a + m.b * m.b + m.c * m.c + m.d * m.d) / 2, G = (m.a * m.a + m.b * m.b - m.c * m.c - m.d * m.d) / 2, K = m.a * m.c + m.b * m.d;
    const F = Math.sqrt(G * G + K * K), s1 = Math.sqrt(E + F), s2 = Math.sqrt(Math.max(0, E - F));
    return s1 > 0 ? s2 / s1 : 1;
  }
  function count(c, box) { // one draw call's box, given to the cast call it was made inside
    if (c !== main || !box) return;
    const a = c.globalAlpha;
    // ... and to every figure it is part of: solid marks only (a shadow, a glow and words are not the body)
    if (figs.length && a >= 0.6 && !inText) {
      // what shows of it: a wash lays its texture across a wider box, clipped to its own shape
      const cb = st(c).clip, v = cb ? meet(box, cb) : box;
      if (v[2] - v[0] > 1 || v[3] - v[1] > 1) { // a mark, in either direction: a straight leg has no width
        for (const f of figs) { if (f.parts.length >= PARTS * 4) f.over = true; else f.parts.push(v[0], v[1], v[2], v[3]); }
      }
    }
    if (!stack.length) return;
    if (!(a > 0.08)) return;
    const s = stack[stack.length - 1], S = st(c);
    if (a >= 0.6 && !inText) {
      const cb = S.clip, v = cb ? meet(box, cb) : box, o = s.solid;
      if (v[2] > v[0] && v[3] > v[1]) {
        if (!o) s.solid = v.slice();
        else { if (v[0] < o[0]) o[0] = v[0]; if (v[1] < o[1]) o[1] = v[1]; if (v[2] > o[2]) o[2] = v[2]; if (v[3] > o[3]) o[3] = v[3]; }
      }
    }
    const b = s.box;
    if (!b) s.box = box.slice();
    else { if (box[0] < b[0]) b[0] = box[0]; if (box[1] < b[1]) b[1] = box[1]; if (box[2] > b[2]) b[2] = box[2]; if (box[3] > b[3]) b[3] = box[3]; }
    s.ops++;
    if (a > s.alpha) s.alpha = a;
    const q = squash(mat(c, S));
    if (q > s.anMax) s.anMax = q;
    if (q < s.anMin) s.anMin = q;
    const vis = onFrame(box), va = area(vis);
    s.area += va;
    if (s.clip0) s.cutA += va - area(meet(vis, s.clip0));
  }
  // a colour laid over the whole frame by the film itself (not the engine's grain, vignette or fades,
  // which come after the film's own drawing): a fill that covers the frame and lets it show through
  function veil(c, box) {
    if (c !== main || !inFilm || !box) return;
    const a = c.globalAlpha, op = c.globalCompositeOperation;
    if (!(a > 0.02) || (a >= 0.9 && op === 'source-over')) return;
    if (area(onFrame(box)) < 0.9 * W * H) return;
    veiled += a;
  }
  // the box words drawn at x, y really cover, from the context's alignment, baseline and font size
  function textBox(c, x, y, w) {
    const px = parseFloat((/(\d+(?:\.\d+)?)px/.exec(c.font) || [0, 0])[1]) || 20, al = c.textAlign, bl = c.textBaseline;
    const x0 = al === 'center' ? x - w / 2 : al === 'right' || al === 'end' ? x - w : x;
    const y0 = bl === 'middle' ? y - px / 2 : bl === 'top' || bl === 'hanging' ? y : bl === 'bottom' || bl === 'ideographic' ? y - px : y - px * 0.78;
    return boxOf(c, () => corners(c, x0, y0, w, px));
  }
  const th = (b) => [Math.round(b[0] / W * 1000), Math.round(b[1] / H * 1000), Math.round(b[2] / W * 1000), Math.round(b[3] / H * 1000)];
  // words the frame's edge cuts: some of them on it, some off (b is where they really are)
  function cutWords(str, b) {
    if (!edge || edge.length >= 24 || !b) return;
    const all = area(b), on = area(onFrame(b));
    if (all > 0 && on > 0.05 * all && on < 0.98 * all) edge.push(['w', ...th(b), str.slice(0, 48)]);
  }
  // words of any size, what shows of them on the frame, and who drew them (a cast call, or the film)
  function anyWords(str, b) {
    if (!alltx || alltx.length >= 24 || !b) return;
    const all = area(b), v = onFrame(b);
    if (!(all > 0) || area(v) < 0.05 * all) return;
    alltx.push([...th(v), str.slice(0, 48), stack.length ? stack[stack.length - 1].k : -1, ++seq]);
  }
  // words drawn small: the type size as it lands on the frame (its px size under the transform in force)
  let saying = null; // the SK.txt call being drawn: { str, hgt, box, alpha, eb }
  function words(c, t, box, eb) {
    if (c !== main || !texts || !box) return;
    const px = parseFloat((/(\d+(?:\.\d+)?)px/.exec(c.font) || [0, 0])[1]);
    if (!px) return;
    const m = mat(c, st(c)), k = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
    const hgt = px * k / H, a = c.globalAlpha;
    if (saying) { // one character of it: the string's size is its smallest, its box all of them
      if (hgt < saying.hgt) saying.hgt = hgt;
      if (a > saying.alpha) saying.alpha = a;
      if (eb) { const e = saying.eb; if (!e) saying.eb = eb.slice(); else { e[0] = Math.min(e[0], eb[0]); e[1] = Math.min(e[1], eb[1]); e[2] = Math.max(e[2], eb[2]); e[3] = Math.max(e[3], eb[3]); } }
      const b = saying.box;
      if (!b) saying.box = box.slice();
      else { if (box[0] < b[0]) b[0] = box[0]; if (box[1] < b[1]) b[1] = box[1]; if (box[2] > b[2]) b[2] = box[2]; if (box[3] > b[3]) b[3] = box[3]; }
      return;
    }
    said(String(t), hgt, box, a, eb);
  }
  function said(str, hgt, box, a, eb) {
    str = str.trim();
    if (!texts || !box || !(a >= 0.5)) return;
    if (str.replace(/[^\p{L}\p{N}]/gu, '').length < 2) return;
    cutWords(str, eb);
    anyWords(str, eb || box);
    if (texts.length >= 40 || !(hgt < SMALL_TEXT)) return;
    if (area(onFrame(box)) < 0.5 * area(box)) return; // mostly off the frame: nobody is asked to read it
    texts.push([Math.round(box[0] / W * 1000), Math.round(box[1] / H * 1000), Math.round(box[2] / W * 1000), Math.round(box[3] / H * 1000), Math.round(hgt * 1000), str.slice(0, 48)]);
  }
  if (typeof SK.txt === 'function' && !SK.txt.__probe) {
    const txt0 = SK.txt;
    const txt1 = function (str, ...a) {
      if (!on || inOverlay || saying) return txt0.call(this, str, ...a);
      saying = { str: String(str), hgt: Infinity, box: null, alpha: 0, eb: null };
      try { return txt0.call(this, str, ...a); } finally { const w = saying; saying = null; if (w.box) said(w.str, w.hgt, w.box, w.alpha, w.eb); }
    };
    txt1.__probe = true;
    try { SK.txt = txt1; } catch (e) { /* a frozen SK: left as it is */ }
  }
  const boxOf = (c, fn) => { const S = st(c), keep = S.path; S.path = null; fn(); const b = S.path; S.path = keep; return b; };
  const HOOK = {
    save() { NAT.save.call(this); const s = st(this); s.saved.push(s.clip); },
    restore() { NAT.restore.call(this); const s = st(this); if (s.saved.length) s.clip = s.saved.pop(); s.m = null; },
    translate(...a) { NAT.translate.apply(this, a); st(this).m = null; },
    rotate(...a) { NAT.rotate.apply(this, a); st(this).m = null; },
    scale(...a) { NAT.scale.apply(this, a); st(this).m = null; },
    transform(...a) { NAT.transform.apply(this, a); st(this).m = null; },
    setTransform(...a) { NAT.setTransform.apply(this, a); st(this).m = null; },
    resetTransform() { NAT.resetTransform.call(this); st(this).m = null; },
    beginPath() { st(this).path = null; },
    closePath() {},
    moveTo(x, y) { pt(this, x, y); },
    lineTo(x, y) { pt(this, x, y); },
    quadraticCurveTo(a, b, x, y) { pt(this, a, b); pt(this, x, y); },
    bezierCurveTo(a, b, c, d, x, y) { pt(this, a, b); pt(this, c, d); pt(this, x, y); },
    arcTo(a, b, x, y) { pt(this, a, b); pt(this, x, y); },
    arc(x, y, r) { corners(this, x - r, y - r, 2 * r, 2 * r); },
    ellipse(x, y, rx, ry) { const r = Math.max(rx, ry); corners(this, x - r, y - r, 2 * r, 2 * r); },
    rect(x, y, w, h) { corners(this, x, y, w, h); },
    roundRect(x, y, w, h) { corners(this, x, y, w, h); },
    clip() { const s = st(this); if (s.path) s.clip = meet(s.clip, s.path.slice()); },
    fill() { const b = st(this).path; veil(this, b); count(this, b); },
    stroke() { count(this, st(this).path); },
    fillRect(x, y, w, h) { const b = boxOf(this, () => corners(this, x, y, w, h)); veil(this, b); count(this, b); },
    strokeRect(x, y, w, h) { count(this, boxOf(this, () => corners(this, x, y, w, h))); },
    clearRect() {},
    putImageData() {},
    drawImage(im, ...a) {
      let x, y, w, h;
      if (a.length >= 8) [, , , , x, y, w, h] = a; else [x, y, w, h] = a;
      if (w === undefined) { w = im.width || 0; h = im.height || 0; }
      const b = boxOf(this, () => corners(this, x, y, w, h));
      count(this, b);
      if (pics && b && this === main && inFilm && !inOverlay && picIx.has(im) && this.globalAlpha >= 0.6 && pics.length < 12) {
        const cb = st(this).clip, v = onFrame(cb ? meet(b, cb) : b);
        if (v[2] - v[0] > 2 && v[3] - v[1] > 2) pics.push([Math.round(v[0] / W * 1000), Math.round(v[1] / H * 1000), Math.round(v[2] / W * 1000), Math.round(v[3] / H * 1000), picIx.get(im)]);
      }
      // a picture the frame's edge cuts: one of SK.IMG, or a canvas collage.js prepared (its __sk tag
      // names the picture or the words on it, and the shadow margin that is not part of it)
      const tg = im && im.__sk, nm = tg ? tg.name : imgName && imgName.get(im);
      // ... and where on the frame each part of a named picture lands (pp), so a face found in the
      // picture's file (studio: the probe's report.faces) can be put on the frame
      if (pps && b && this === main && inFilm && !inOverlay && nm && !(tg && tg.text) && this.globalAlpha >= 0.6 && pps.length < 16) {
        const iw = (im.naturalWidth || im.width || 0), ih = (im.naturalHeight || im.height || 0);
        let bb = b, s = [0, 0, 1000, 1000];
        if (tg && tg.pad > 0 && iw > 2 * tg.pad && ih > 2 * tg.pad) {
          const ix = (b[2] - b[0]) * tg.pad / iw, iy = (b[3] - b[1]) * tg.pad / ih;
          bb = [b[0] + ix, b[1] + iy, b[2] - ix, b[3] - iy];
        } else if (a.length >= 8 && iw > 0 && ih > 0) {
          s = [a[0] / iw, a[1] / ih, (a[0] + a[2]) / iw, (a[1] + a[3]) / ih].map((v) => Math.round(v * 1000));
        }
        const cb = st(this).clip, v = onFrame(cb ? meet(bb, cb) : bb);
        if (v[2] - v[0] > 2 && v[3] - v[1] > 2) pps.push([...th(bb), ...th(v), ...s, nm, ++seq]);
      }
      if (edge && b && this === main && inFilm && !inOverlay && (nm || (tg && tg.text)) && this.globalAlpha >= 0.6) {
        let bb = b;
        if (tg && tg.pad > 0 && im.width > 2 * tg.pad && im.height > 2 * tg.pad) {
          const ix = (b[2] - b[0]) * tg.pad / im.width, iy = (b[3] - b[1]) * tg.pad / im.height;
          bb = [b[0] + ix, b[1] + iy, b[2] - ix, b[3] - iy];
        }
        const cb = st(this).clip, f = cb ? meet(bb, cb) : bb, all = area(f), on = area(onFrame(f));
        if (tg && tg.text) { cutWords(tg.text, f); anyWords(tg.text, f); }
        else {
          if (edge.length < 24 && all > 0 && all < 1.5 * W * H && on > 0 && on < 0.995 * all) edge.push(['p', ...th(f), nm]);
          if (ims && ims.length < 24 && all > 0 && on > 0.05 * all && all < W * H) ims.push([...th(f), nm]);
        }
      }
    },
    fillText(t, x, y) { const w = NAT.measureText.call(this, String(t)).width; const b = boxOf(this, () => corners(this, x - w / 2, y - 20, w * 1.5, 30)); words(this, t, b, textBox(this, x, y, w)); inText = true; try { count(this, b); } finally { inText = false; } },
    strokeText(t, x, y) { const w = NAT.measureText.call(this, String(t)).width; const b = boxOf(this, () => corners(this, x - w / 2, y - 20, w * 1.5, 30)); inText = true; try { count(this, b); } finally { inText = false; } },
  };
  for (const k of [...Object.keys(HOOK), 'getTransform', 'measureText']) NAT[k] = P[k];
  const install = () => { for (const k of Object.keys(HOOK)) if (typeof NAT[k] === 'function') P[k] = HOOK[k]; };
  const remove = () => { for (const k of Object.keys(HOOK)) if (typeof NAT[k] === 'function') P[k] = NAT[k]; };

  /* ---------------------------------------------------------------- the pass */
  const r3 = (v) => Math.round(v * 1000) / 1000;
  function run() {
    const F = SK._film, D = F.duration, t0 = performance.now();
    const out = { step: STEP, w: 0, h: 0, keys, frames: [], pics: picNames };
    main = SK.ctx(); W = main.canvas.width; H = main.canvas.height; out.w = W; out.h = H;
    try { const b = typeof SK.captionBox === 'function' && SK.captionBox(); out.cap = b ? th(b) : null; } catch (e) { out.cap = null; }
    imgName = new Map();
    for (const [name, im] of Object.entries(SK.IMG || {})) if (im && !imgName.has(im)) imgName.set(im, name);
    for (const [name, im] of Object.entries(SK.IMG || {})) {
      if (!PIC.test(name) || /logo/.test(name) || !im || Math.max(im.width || 0, im.height || 0) < 900 || picIx.has(im)) continue;
      picIx.set(im, picNames.length); picNames.push(name);
    }
    const draw = F.draw, overlay = F.overlay;
    let cam = null;
    F.draw = function (...a) { const m = NAT.getTransform.call(main); cam = [r3(Math.hypot(m.a, m.b)), Math.round(m.e), Math.round(m.f)]; inFilm = true; try { return draw.apply(this, a); } finally { inFilm = false; } };
    if (overlay) F.overlay = function (...a) { inOverlay = true; inFilm = true; try { return overlay.apply(this, a); } finally { inOverlay = false; inFilm = false; } };
    wrapCast(); // whatever the film added to the cast itself
    install(); on = true; SK.PROBING = true; // a dissolve draws one shot, not two
    try {
      const one = (t) => {
        frame = []; cam = null; stack.length = 0; veiled = 0; figs.length = 0; split = []; texts = []; pics = []; edge = []; alltx = []; ims = []; people = []; pps = []; seq = 0;
        states.delete(main); // a frame starts from a clean state (SK.render sets the transform itself)
        try { SK.render(t); } catch (e) { if (!out.error) out.error = t + ': ' + String(e && e.message || e); }
      };
      // The whole film must fit the time allowed, so it is read coarse to fine: every 4 steps
      // first, then the frames between, then the rest. A heavy film on a busy machine comes back
      // whole at a coarser step rather than only as far as it got (one cut short at 0:49 said
      // nothing of its second minute). A pass that cannot finish in time is not started.
      const got = new Map(), n = Math.ceil((D - 1e-6) / STEP);
      let done = 0, spent = 0, stride = 0;
      for (const [every, from] of [[4, 0], [4, 2], [2, 1]]) {
        const todo = []; for (let i = from; i < n; i += every) todo.push(i);
        if (done && spent / done * todo.length > DEADLINE - (performance.now() - t0)) break;
        const p0 = performance.now(), part = [];
        let whole = true;
        for (const i of todo) {
          if (performance.now() - t0 > DEADLINE * 1.25) { whole = false; break; }
          const t = Math.round(i * STEP * 1000) / 1000;
          one(t);
          const row = { t, cam, v: r3(veiled), s: frame.map((s) => {
            const b = s.box;
            return [s.k, Math.round(b[0] / W * 1000), Math.round(b[1] / H * 1000), Math.round(b[2] / W * 1000), Math.round(b[3] / H * 1000),
              s.ops, r3(s.anMax), r3(s.anMin), s.area > 0 ? r3(s.cutA / s.area) : 0, s.clip0 ? 1 : 0, r3(s.alpha), s.ov, s.parent, s.solid ? th(s.solid) : null];
          }) };
          if (split.length) row.g = split.map((g) => [Math.round(g[0] / W * 1000), Math.round(g[1] / H * 1000), Math.round(g[2] / W * 1000), Math.round(g[3] / H * 1000), Math.round(g[4] * 1000), g[5]]);
          if (texts.length) row.x = texts;
          if (pics.length) row.p = pics;
          if (edge.length) row.e = edge;
          if (alltx.length) row.tx = alltx;
          if (ims.length) row.im = ims;
          if (people.length) row.fg = people;
          if (pps.length) row.pp = pps;
          const fc = F.camera;
          if (fc && fc.start) row.sh = Math.round(fc.start(t) * 1000) / 1000;
          if (fc && fc.cut && fc.cut(t)) row.d = 1;
          part.push([i, row]);
        }
        spent += performance.now() - p0; done += part.length;
        if (!whole) { if (!stride) { for (const [i, f] of part) got.set(i, f); out.cut_short = part.length ? part[part.length - 1][1].t : 0; stride = 4; } break; }
        for (const [i, f] of part) got.set(i, f);
        stride = every === 4 && from === 0 ? 4 : every === 4 ? 2 : 1;
      }
      out.step = Math.round(STEP * (stride || 4) * 1000) / 1000;
      out.frame_ms = done ? r3(spent / done) : 0;
      out.frames = [...got.keys()].sort((a, b) => a - b).map((i) => got.get(i));
    } finally {
      on = false; SK.PROBING = false; remove(); F.draw = draw; if (overlay) F.overlay = overlay; frame = null; split = null; texts = null; pics = null; edge = null; imgName = null; alltx = null; ims = null; people = null; pps = null; figs.length = 0;
    }
    out.ms = Math.round(performance.now() - t0);
    return out;
  }
  SK.REPORT = function () { try { return { probe: run() }; } catch (e) { on = false; SK.PROBING = false; try { remove(); } catch (e2) { /* nothing */ } return { probe: { error: String(e && e.stack || e) } }; } };
})();
