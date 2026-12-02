/* sketch/engine.js -- the hand-drawn film engine (vanilla JS, Canvas 2D, no libraries).

   Everything here is brand-free and scene-free. A film (projects/<id>/film.js) calls
   SK.film({...}) with a camera, a duration and a draw(t, vis) function built from the
   primitives below; sketch/player.html plays it live against its audio and exports it
   frame by frame for scripts/sketch-render.py.

   The one rule that makes both possible: every frame is a pure function of t. Nothing may
   keep state between frames (no physics integration, no Math.random) -- randomness comes
   from SK.rnd(seed) / SK.mulberry(seed), motion from t.

   The look:
     * lines are re-jittered ("boil") BOIL_FPS times a second, like a traced cel;
     * each stroke has a pressure taper and a faint second pencil pass;
     * fills sit a few px off their outline (cel mis-registration) with crayon grain;
     * paper and film grain are screen-space, so a wide shot never balloons the texture.
*/
(function () {
  'use strict';
  const SK = (window.SK = window.SK || {});
  // the frame: 1920x1080 unless the manifest's "frame" set SK.FRAME before this ran (a square or
  // vertical film); every size below is in these units, so a film lays itself out on SK.W x SK.H
  const W = (SK.W = (SK.FRAME || [1920, 1080])[0]), H = (SK.H = (SK.FRAME || [1920, 1080])[1]);
  let ctx = null;
  SK.BOIL_FPS = 8;
  SK.T = 0; SK.BOIL = 0;

  /* ------------------------------------------------------------ style: one engine, several looks
     'crayon' is the whimsical hand-drawn look; 'clean' is crisp editorial line art (no boil, no
     pencil pass, exact fills, flat ground). A film picks one with SK.setStyle(name, overrides). */
  SK.STYLES = {
    crayon: { boil: true, jit: 1, dbl: true, taper: true, misreg: 1, fillTex: true, paper: 'paper', grain: 1, vignette: .2, handheld: 1, textWob: 1, textMode: 'pop', grid: null },
    clean: { boil: false, jit: 0, dbl: false, taper: false, misreg: 0, fillTex: false, paper: 'flat', grain: .45, vignette: .1, handheld: .35, textWob: 0, textMode: 'rise', grid: null },
  };
  SK.style = { ...SK.STYLES.crayon };
  SK.setStyle = function (name, over = {}) { SK.style = { ...(SK.STYLES[name] || SK.STYLES.crayon), ...over }; };

  /* ------------------------------------------------------------ palette (a film may Object.assign over it) */
  SK.C = {
    paper: '#f7f2e7', ink: '#2a2521', inkSoft: '#6b635a',
    orange: '#d9733f', orangeDk: '#c2592a', grey: '#d8d1c5',
    wood: '#e8cda2', woodDk: '#cfa36c', woodIn: '#b98a55',
    skin: '#f8d8bd', blush: '#f2a19a', cream: '#fff8ec',
    shirtA: '#8db5de', shirtB: '#a9cb92', hairA: '#4a3528', hairB: '#a4532b',
    yellow: '#f6cd4b', coin: '#f3c24a', screenOff: '#e9e3d6', screen: '#2e2a26',
    heart: '#e8665a', pink: '#f4b3b0', teal: '#7cc4b8', lilac: '#b9a6dd', green: '#6fae6b',
    accent: '#d9733f', accentText: '#c2592a',
  };

  /* ------------------------------------------------------------ grounds: the page a film is drawn on
     SK.setGround(name, overrides), once at the top of film.js, picks the paper and the colours that
     read on it, tested together:
       C.paper       the ground (and what the film fades to)
       C.text        captions and marks drawn straight on the ground (SK.txt and SK.dashes default)
       C.textSoft    quieter text and lines on the ground (speed lines too)
       C.accent      highlights: sparks, arrows, a key shape
       C.accentText  emphasised words
     plus the tint of the paper's grain and of the vignette. Outlines (C.ink) stay dark on every
     ground: a filled shape with a dark outline reads on a dark ground as well. On a dark ground,
     give a bare line (an arrow, a path) col: C.text. Without a call a film keeps the cream paper. */
  const TINT = { mottle: '160,130,90', speck: '90,70,40', fibre: '120,95,60', light: '255,255,255', dk: 1, lk: 1, fk: 1 };
  SK.GROUNDS = {
    paper: { paper: '#f7f2e7', text: '#2a2521', textSoft: '#6b635a', accent: '#d9733f', accentText: '#c2592a', tint: TINT, vignette: '60,40,20' }, // cream sketchbook
    white: { paper: '#fbfaf7', text: '#1d2330', textSoft: '#5d6677', accent: '#2f6fdb', accentText: '#1f55b8', tint: { ...TINT, mottle: '120,125,140', speck: '60,65,80', fibre: '110,115,130', dk: .7, fk: .6 }, vignette: '30,35,50' }, // crisp editorial page
    kraft: { paper: '#d7b48a', text: '#2b1d12', textSoft: '#5c4330', accent: '#b8432e', accentText: '#8f2c1c', tint: { ...TINT, mottle: '110,75,40', speck: '70,45,20', fibre: '95,65,35', lk: .55, dk: 1.4, fk: 1.5 }, vignette: '60,35,15' }, // brown wrapping paper
    sky: { paper: '#dcebf5', text: '#1d3246', textSoft: '#51677d', accent: '#e0703a', accentText: '#c1531f', tint: { ...TINT, mottle: '90,120,160', speck: '40,60,90', fibre: '70,95,125' }, vignette: '20,40,70' }, // pale blue
    mint: { paper: '#e2efe3', text: '#1e392b', textSoft: '#557062', accent: '#e0664f', accentText: '#bb4431', tint: { ...TINT, mottle: '100,140,110', speck: '40,70,50', fibre: '70,100,80' }, vignette: '20,50,35' }, // pale green
    butter: { paper: '#fbeec6', text: '#3a2912', textSoft: '#7a6443', accent: '#d2502e', accentText: '#a8381c', tint: { ...TINT, mottle: '180,140,60', speck: '110,85,30', fibre: '140,110,50' }, vignette: '90,60,10' }, // warm pale yellow
    blush: { paper: '#f8e4dd', text: '#3a2226', textSoft: '#7a5a5e', accent: '#2f8f83', accentText: '#1f6f65', tint: { ...TINT, mottle: '170,110,110', speck: '100,60,60', fibre: '130,85,85' }, vignette: '70,30,35' }, // soft pink
    night: { paper: '#1d2541', text: '#f4ecd8', textSoft: '#a9b0c8', accent: '#f6cd4b', accentText: '#ffd76a', tint: { mottle: '120,135,190', speck: '0,0,10', fibre: '150,160,210', light: '190,200,255', dk: 1.4, lk: .45, fk: .8 }, vignette: '4,6,18' }, // deep navy
    chalkboard: { paper: '#2b3a32', text: '#f2f0e6', textSoft: '#b8c2ba', accent: '#f6cd4b', accentText: '#f7a8a0', tint: { mottle: '255,255,255', speck: '0,0,0', fibre: '230,235,225', light: '255,255,255', dk: 1.2, lk: .7, fk: 1.3 }, vignette: '0,12,6' }, // green-black board, chalk
    blueprint: { paper: '#1f4f8c', text: '#eef4ff', textSoft: '#a9c3e8', accent: '#ffd166', accentText: '#ffe08a', tint: { mottle: '200,220,255', speck: '0,10,40', fibre: '190,210,255', light: '220,235,255', dk: 1.2, lk: .5, fk: .7 }, vignette: '4,18,48', grid: { step: 80, col: 'rgba(235,244,255,.13)', w: 1.4 } }, // drafting blue, white grid
  };
  SK.ground = { name: 'paper', ...SK.GROUNDS.paper };
  SK.setGround = function (name, over = {}) {
    const g = (SK.ground = { name, ...(SK.GROUNDS[name] || SK.GROUNDS.paper), ...over });
    g.tint = { ...TINT, ...g.tint };
    Object.assign(SK.C, { paper: g.paper, text: g.text, textSoft: g.textSoft, accent: g.accent, accentText: g.accentText });
  };
  SK.FONT_HAND = 'Caveat';
  SK.FONT_PRINT = 'Patrick Hand';

  /* ------------------------------------------------------------ math */
  const TAU = (SK.TAU = Math.PI * 2);
  const clamp = (SK.clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)));
  const lerp = (SK.lerp = (a, b, t) => a + (b - a) * t);
  const inv = (SK.inv = (a, b, x) => clamp((x - a) / (b - a)));
  const E = (SK.E = {
    lin: t => t,
    inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    out: t => 1 - Math.pow(1 - t, 3),
    in: t => t * t * t,
    sine: t => -(Math.cos(Math.PI * t) - 1) / 2,
    back: t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    elastic: t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 9 - .75) * TAU / 3) + 1,
    quint: t => t < .5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2,
    /* Measured on human-made motion (motionmaxxing, Apache-2.0: 4,288 moves in 53 films): a thing
       that LANDS slows into its mark, a thing that LEAVES speeds up out of the frame, and an
       overshoot is rare, small and late. inOut is for a move from rest to rest (a walk, the camera). */
    land: t => t <= 0 ? 0 : t >= 1 ? 1 : (1 - Math.exp(-3.41 * t)) / (1 - Math.exp(-3.41)), // arriving: text, a prop, a panel
    glide: t => 1 - Math.pow(1 - clamp(t), 1.7),   // a gentler arrival, for a medium move
    snap: t => t <= 0 ? 0 : t >= 1 ? 1 : (.942 * (1 - Math.exp(-t / .118)) + .058 * t) / (.942 * (1 - Math.exp(-1 / .118)) + .058), // the hero's arrival: half the way in the first tenth, then settles
    leave: t => Math.pow(clamp(t), 2.6),           // leaving: off the frame or into a cut, fastest at the end
    lean: t => { // a late, small overshoot: 1.08 at t .72, then back to 1 (a move in from an edge or from larger)
      const f = u => 1 - Math.exp(-2.67 * u) * (Math.cos(4.36 * u) + 2.67 / 4.36 * Math.sin(4.36 * u));
      return t <= 0 ? 0 : t >= 1 ? 1 : f(t) / f(1);
    },
    // a pop out of nothing: as quick off the mark as back, but only 1.05 past it, at t .64 (lean starts too
    // slowly for a scale from 0: the thing stays a speck for a fifth of a second)
    hop: t => { const c1 = 1.2, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  });
  const tw = (SK.tw = (t, a, b, e = E.inOut) => e(inv(a, b, t)));
  /** keyframes [[t, v, ease?], ...]; v may be a number or an array */
  SK.kf = function (t, keys, e = E.inOut) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const [t0, v0] = keys[i - 1], [t1, v1, ee] = keys[i];
        const u = (ee || e)((t - t0) / (t1 - t0));
        return Array.isArray(v0) ? v0.map((v, j) => lerp(v, v1[j], u)) : lerp(v0, v1, u);
      }
    }
    return keys[keys.length - 1][1];
  };
  /** 0 before t0, then a pop to 1 over d seconds, a little past it and back (E.hop; e = E.back for a big spring) */
  const pop = (SK.pop = (t, t0, d = .45, e = E.hop) => t < t0 ? 0 : e(inv(t0, t0 + d, t)));
  const mulberry = (SK.mulberry = function (a) {
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  });
  const rnd = (SK.rnd = s => mulberry(s)());
  const mix = (SK.mix = function (c1, c2, t) {
    const a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
    const r = Math.round(lerp(a >> 16, b >> 16, t)), g = Math.round(lerp(a >> 8 & 255, b >> 8 & 255, t)), bl = Math.round(lerp(a & 255, b & 255, t));
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
  });

  /* ------------------------------------------------------------ strokes */
  function jitter(pts, seed, amp) {
    amp *= SK.style.jit;
    if (amp === 0) return pts;
    const r = mulberry((seed * 7919 + (SK.style.boil ? SK.BOIL : 0) * 104729 + 13) | 0);
    const f1 = .010 + r() * .010, f2 = .028 + r() * .022, p1 = r() * TAU, p2 = r() * TAU;
    const ox = (r() - .5) * amp, oy = (r() - .5) * amp;
    const out = new Array(pts.length); let s = 0;
    for (let i = 0; i < pts.length; i++) {
      if (i) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const d = amp * (.65 * Math.sin(s * f1 + p1) + .35 * Math.sin(s * f2 + p2));
      out[i] = [pts[i][0] + nx * d + ox, pts[i][1] + ny * d + oy];
    }
    return out;
  }
  SK.jitter = jitter;

  /** Ink stroke. o: w, col, p (draw-on 0..1), seed, jit, alpha, taper (default true), dbl (second pencil pass) */
  SK.ink = function (pts, o = {}) {
    const p = o.p ?? 1; if (p <= 0 || !pts || pts.length < 2) return;
    const w = o.w ?? 5, seed = o.seed ?? 1, amp = o.jit ?? 1.8, col = o.col ?? SK.C.ink;
    const q = jitter(pts, seed, amp);
    const last = (q.length - 1) * Math.min(1, p);
    const n = Math.floor(last);
    const pt = (i) => i <= n ? q[i] : [lerp(q[n][0], q[n + 1][0], last - n), lerp(q[n][1], q[n + 1][1], last - n)];
    const base = ctx.globalAlpha; ctx.globalAlpha = base * (o.alpha ?? 1);
    ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const CH = 3, L = q.length - 1;
    for (let i = 0; i < last; i += CH) {
      const j = Math.min(last, i + CH);
      const u = (i + j) / 2 / L;
      let ww = w;
      if (o.taper !== false && SK.style.taper) ww *= .5 + .5 * Math.min(1, Math.min(u, 1 - u) * 7);
      if (SK.style.taper) ww *= .88 + .24 * (.5 + .5 * Math.sin(u * 11 + seed));
      ctx.lineWidth = ww; ctx.beginPath();
      const a = pt(i); ctx.moveTo(a[0], a[1]);
      for (let k = Math.floor(i) + 1; k < j; k++) ctx.lineTo(q[k][0], q[k][1]);
      const b = pt(j); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    if (o.dbl !== false && SK.style.dbl && w > 2.6) {
      const q2 = jitter(pts, seed + 71, amp * 1.25);
      ctx.globalAlpha = base * (o.alpha ?? 1) * .38; ctx.lineWidth = w * .42;
      ctx.beginPath(); ctx.moveTo(q2[0][0], q2[0][1]);
      const m = Math.max(1, Math.floor(last * .97));
      for (let k = 1; k <= m; k++) ctx.lineTo(q2[k][0], q2[k][1]);
      ctx.stroke();
    }
    ctx.globalAlpha = base;
  };

  /** Flat fill, mis-registered from its outline, with crayon grain. o: seed, dx, dy, alpha, tex, texCol, gap, jit */
  SK.wash = function (pts, col, o = {}) {
    if (!pts || pts.length < 3) return;
    const a = o.alpha ?? 1; if (a <= 0) return;
    const q = jitter(pts, (o.seed ?? 1) + 500, o.jit ?? 2.2);
    const dx = (o.dx ?? 5) * SK.style.misreg, dy = (o.dy ?? 4) * SK.style.misreg;
    const base = ctx.globalAlpha; ctx.globalAlpha = base * a;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(q[0][0] + dx, q[0][1] + dy);
    for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0] + dx, q[i][1] + dy);
    ctx.closePath(); ctx.fill();
    if (o.tex !== false && SK.style.fillTex) {
      ctx.save(); ctx.clip();
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const [x, y] of q) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      const gap = o.gap ?? 11, r = mulberry((o.seed ?? 1) * 31 + SK.BOIL * 17);
      ctx.strokeStyle = o.texCol ?? 'rgba(255,255,255,0.22)'; ctx.lineWidth = o.texW ?? 3.2; ctx.lineCap = 'round';
      ctx.beginPath();
      const span = (x1 - x0) + (y1 - y0);
      for (let s = -span; s < span; s += gap) {
        const j = (r() - .5) * gap * .6;
        ctx.moveTo(x0 + s + j, y1 + 4); ctx.lineTo(x0 + s + (y1 - y0) * .55 + j + 8, y0 - 4);
      }
      ctx.stroke(); ctx.restore();
    }
    ctx.globalAlpha = base;
  };

  /** Diagonal hatching for shadows. o: seed, gap, col, alpha, w */
  SK.hatch = function (pts, o = {}) {
    const q = jitter(pts, (o.seed ?? 1) + 900, 2);
    ctx.save(); ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]);
    for (const p of q) ctx.lineTo(p[0], p[1]); ctx.closePath(); ctx.clip();
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of q) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const gap = o.gap ?? 16, r = mulberry((o.seed ?? 1) * 13 + SK.BOIL * 7);
    ctx.strokeStyle = o.col ?? SK.C.ink; ctx.globalAlpha *= o.alpha ?? .35; ctx.lineWidth = o.w ?? 2.4; ctx.lineCap = 'round';
    ctx.beginPath();
    const hgt = y1 - y0;
    for (let s = x0 - hgt; s < x1; s += gap) {
      const j = (r() - .5) * 4;
      ctx.moveTo(s + j, y1); ctx.lineTo(s + hgt + j + (r() - .5) * 6, y0);
    }
    ctx.stroke(); ctx.restore();
  };

  /* ------------------------------------------------------------ shapes: dense point lists */
  const S = (SK.S = {
    line(x1, y1, x2, y2, bow = 0) {
      const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, Math.ceil(L / 7));
      const nx = -(y2 - y1) / L, ny = (x2 - x1) / L, out = [];
      for (let i = 0; i <= n; i++) { const u = i / n, b = bow * Math.sin(Math.PI * u); out.push([x1 + (x2 - x1) * u + nx * b, y1 + (y2 - y1) * u + ny * b]); }
      return out;
    },
    /** open ellipse that overshoots its start, like a real hand-drawn circle */
    ell(cx, cy, rx, ry, a0 = -2.3, over = .32, rot = 0) {
      const n = Math.max(14, Math.ceil(Math.PI * (rx + ry) / 7)), out = [];
      const tot = TAU + over, cr = Math.cos(rot), sr = Math.sin(rot);
      for (let i = 0; i <= n * (tot / TAU); i++) {
        const a = a0 + i / n * TAU, k = 1 + .025 * Math.sin(i / n * TAU * 2 + a0);
        const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
        out.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
      }
      return out;
    },
    /** closed ellipse, for fills */
    ellC(cx, cy, rx, ry, rot = 0) {
      const n = Math.max(14, Math.ceil(Math.PI * (rx + ry) / 7)), out = [], cr = Math.cos(rot), sr = Math.sin(rot);
      for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; out.push([cx + x * cr - y * sr, cy + x * sr + y * cr]); }
      return out;
    },
    arc(cx, cy, r, a0, a1, ry) {
      ry = ry ?? r; const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(r, ry) / 7)), out = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * ry]); }
      return out;
    },
    poly(arr, closed = false) {
      const out = []; const P = closed ? [...arr, arr[0]] : arr;
      for (let i = 1; i < P.length; i++) { const seg = S.line(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]); if (i > 1) seg.shift(); out.push(...seg); }
      return out;
    },
    rrect(x, y, w, h, r) {
      const out = [], add = (a) => { if (out.length) a.shift(); out.push(...a); };
      add(S.line(x + r, y, x + w - r, y)); add(S.arc(x + w - r, y + r, r, -Math.PI / 2, 0));
      add(S.line(x + w, y + r, x + w, y + h - r)); add(S.arc(x + w - r, y + h - r, r, 0, Math.PI / 2));
      add(S.line(x + w - r, y + h, x + r, y + h)); add(S.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI));
      add(S.line(x, y + h - r, x, y + r)); add(S.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5));
      return out;
    },
    /** SVG-ish path: [['M',x,y],['L',x,y],['Q',cx,cy,x,y],['C',c1x,c1y,c2x,c2y,x,y],['Z']] */
    path(cmds) {
      const out = []; let cx = 0, cy = 0, sx = 0, sy = 0;
      for (const c of cmds) {
        if (c[0] === 'M') { cx = sx = c[1]; cy = sy = c[2]; out.push([cx, cy]); }
        else if (c[0] === 'L' || c[0] === 'Z') {
          const x = c[0] === 'Z' ? sx : c[1], y = c[0] === 'Z' ? sy : c[2];
          const s = S.line(cx, cy, x, y); s.shift(); out.push(...s); cx = x; cy = y;
        } else if (c[0] === 'Q') {
          const L = Math.hypot(c[1] - cx, c[2] - cy) + Math.hypot(c[3] - c[1], c[4] - c[2]), n = Math.max(4, Math.ceil(L / 7));
          for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; out.push([v * v * cx + 2 * v * u * c[1] + u * u * c[3], v * v * cy + 2 * v * u * c[2] + u * u * c[4]]); }
          cx = c[3]; cy = c[4];
        } else if (c[0] === 'C') {
          const L = Math.hypot(c[1] - cx, c[2] - cy) + Math.hypot(c[3] - c[1], c[4] - c[2]) + Math.hypot(c[5] - c[3], c[6] - c[4]), n = Math.max(5, Math.ceil(L / 7));
          for (let i = 1; i <= n; i++) {
            const u = i / n, v = 1 - u;
            out.push([v * v * v * cx + 3 * v * v * u * c[1] + 3 * v * u * u * c[3] + u * u * u * c[5], v * v * v * cy + 3 * v * v * u * c[2] + 3 * v * u * u * c[4] + u * u * u * c[6]]);
          }
          cx = c[5]; cy = c[6];
        }
      }
      return out;
    },
  });

  /** sketchy box: four strokes that overshoot the corners */
  SK.sketchRect = function (x, y, w, h, o = {}) {
    const e = o.over ?? 7, s = o.seed ?? 1, p = o.p ?? 1;
    const seg = [[x - e, y, x + w + e, y], [x + w, y - e, x + w, y + h + e], [x + w + e, y + h, x - e, y + h], [x, y + h + e, x, y - e]];
    seg.forEach((g, i) => SK.ink(S.line(...g, (rnd(s * 9 + i) - .5) * 4), { ...o, seed: s + i, p: clamp(p * 4 - i) }));
  };

  /* ------------------------------------------------------------ text: per-character write-on with boil */
  /**
   * o: size, font, wt, col, p (write-on 0..1), align (center|left|right), ls, seed, wob, stroke, strokeCol,
   *    mode: 'pop' (hand-written overshoot), 'rise' (each letter fades up), 'type' (typewriter; caret: true)
   */
  SK.txt = function (str, x, y, o = {}) {
    const size = o.size ?? 60, font = o.font ?? SK.FONT_HAND, wt = o.wt ?? 700, p = o.p ?? 1;
    if (p <= 0) return 0;
    ctx.font = `${wt} ${size}px "${font}"`;
    ctx.textBaseline = 'middle';
    const chars = [...str], ls = o.ls ?? 0;
    const ws = chars.map(c => ctx.measureText(c).width + ls);
    const total = ws.reduce((a, b) => a + b, 0) - ls;
    let cx = o.align === 'left' ? x : o.align === 'right' ? x - total : x - total / 2;
    const n = chars.length, k = p * (n + 1.5), seed = o.seed ?? 3, wob = (o.wob ?? 1) * SK.style.textWob;
    const base = ctx.globalAlpha;
    ctx.fillStyle = o.col ?? SK.C.text ?? SK.C.ink;
    const mode = o.mode ?? SK.style.textMode;
    let caretX = null;
    for (let i = 0; i < n; i++) {
      const ri = mode === 'type' ? (k - 1.5 > i ? 1 : 0) : clamp((k - i) / 1.5);
      if (ri > 0) caretX = cx + ws[i];
      if (ri > 0 && chars[i] !== ' ') {
        const r = mulberry(seed * 31 + i * 17 + (SK.style.boil ? SK.BOIL : 0) * 7);
        let rot = (r() - .5) * .07 * wob, dy = (r() - .5) * 3.2 * wob, sc = .45 + .55 * E.back(ri), al = clamp(ri * 2);
        if (mode === 'rise') { sc = 1; dy += (1 - E.out(ri)) * size * .32; al = E.out(ri); }
        else if (mode === 'type') { sc = 1; al = 1; }
        ctx.save(); ctx.translate(cx + ws[i] / 2, y + dy); ctx.rotate(rot); ctx.scale(sc, sc);
        ctx.globalAlpha = base * al;
        // each letter is placed from its own left edge: a film that left the canvas right-to-left
        // (or right-aligned) would otherwise draw every letter one width off, in a jumble
        ctx.direction = 'ltr'; ctx.textAlign = 'left';
        if (o.stroke) { ctx.lineWidth = o.stroke; ctx.strokeStyle = o.strokeCol ?? SK.C.ink; ctx.lineJoin = 'round'; ctx.strokeText(chars[i], -ws[i] / 2 + ls / 2, 0); }
        ctx.fillText(chars[i], -ws[i] / 2 + ls / 2, 0);
        ctx.restore();
      }
      cx += ws[i];
    }
    if (mode === 'type' && o.caret && p < 1.02 && Math.floor(SK.T * 2.4) % 2 === 0) {
      ctx.fillStyle = o.caretCol ?? o.col ?? SK.C.text ?? SK.C.ink;
      const x0 = caretX ?? (o.align === 'left' ? x : o.align === 'right' ? x - total : x - total / 2);
      ctx.fillRect(x0 + 2, y - size * .42, Math.max(2, size * .06), size * .84);
    }
    ctx.globalAlpha = base;
    return total;
  };

  /* ------------------------------------------------------------ crisp UI pieces for the clean style */
  function rrPath(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  SK.rrPath = (x, y, w, h, r) => rrPath(x, y, w, h, r);
  /**
   * A rounded card with a soft drop shadow (x, y = top-left). o: r, fill, stroke, strokeW, shadow
   * ({blur, y, col} or false), alpha, clip (fn drawn clipped to the card)
   */
  SK.card = function (x, y, w, h, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0 || w <= 0 || h <= 0) return;
    const r = o.r ?? 18, sh = o.shadow === false ? null : { blur: 34, y: 14, col: 'rgba(16,23,32,.13)', ...(o.shadow || {}) };
    ctx.save(); ctx.globalAlpha *= a;
    if (sh) { ctx.shadowColor = sh.col; ctx.shadowBlur = sh.blur; ctx.shadowOffsetY = sh.y; }
    rrPath(x, y, w, h, r); ctx.fillStyle = o.fill ?? '#ffffff'; ctx.fill();
    ctx.shadowColor = 'transparent';
    if (o.stroke) { ctx.lineWidth = o.strokeW ?? 2; ctx.strokeStyle = o.stroke; ctx.stroke(); }
    if (o.clip) { rrPath(x, y, w, h, r); ctx.clip(); o.clip(); }
    ctx.restore();
  };
  /** a filled circle with a check that draws itself (p 0..1) */
  SK.check = function (x, y, r, p = 1, o = {}) {
    if (p <= 0) return;
    const s = E.back(clamp(p * 1.6));
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = o.fill ?? SK.C.green; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    const q = clamp(p * 1.6 - .5);
    if (q > 0) {
      ctx.strokeStyle = o.col ?? '#fff'; ctx.lineWidth = r * .22; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const pts = [[-r * .42, r * .02], [-r * .12, r * .32], [r * .45, -r * .3]];
      const L1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), L2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
      const d = q * (L1 + L2);
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      if (d <= L1) ctx.lineTo(lerp(pts[0][0], pts[1][0], d / L1), lerp(pts[0][1], pts[1][1], d / L1));
      else { ctx.lineTo(pts[1][0], pts[1][1]); const u = (d - L1) / L2; ctx.lineTo(lerp(pts[1][0], pts[2][0], u), lerp(pts[1][1], pts[2][1], u)); }
      ctx.stroke();
    }
    ctx.restore();
  };

  /* ------------------------------------------------------------ small marks every film uses */
  /** an 8-ray starburst (a generic "spark"); o: col, p, rot, w */
  SK.spark = function (x, y, r, o = {}) {
    const n = o.rays ?? 8, col = o.col ?? SK.C.orange, p = o.p ?? 1, rot = o.rot ?? 0;
    for (let i = 0; i < n; i++) {
      const a = rot + i / n * TAU + (rnd(i + 5) - .5) * .18, L = r * (.72 + .28 * rnd(i * 3 + 1));
      SK.ink(S.line(x + Math.cos(a) * r * .12, y + Math.sin(a) * r * .12, x + Math.cos(a) * L, y + Math.sin(a) * L), { w: o.w ?? r * .2, col, seed: 400 + i, p: clamp(p * 1.6 - i * .08), dbl: false, taper: false, jit: .8 });
    }
  };
  SK.heart = function (x, y, s, o = {}) {
    const pts = S.path([['M', 0, 30], ['C', -10, 20, -52, -2, -48, -28], ['C', -44, -54, -10, -54, 0, -26], ['C', 10, -54, 44, -54, 48, -28], ['C', 52, -2, 10, 20, 0, 30]]);
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); ctx.scale(s, s);
    const base = ctx.globalAlpha; ctx.globalAlpha = base * (o.alpha ?? 1);
    SK.wash(pts, o.col ?? SK.C.heart, { seed: o.seed ?? 5, dx: 3, dy: 3 });
    SK.ink(pts, { w: 4.5 / Math.max(.4, s) * .9, seed: (o.seed ?? 5) + 1, p: o.p ?? 1 });
    SK.ink(S.arc(-24, -26, 13, 3.6, 4.6), { w: 3 / Math.max(.4, s), col: 'rgba(255,255,255,.8)', dbl: false });
    ctx.globalAlpha = base; ctx.restore();
  };
  /** a cartoon cloud of smoke / poof, alpha a */
  SK.puff = function (x, y, r, a, seed = 1, col = '#ffffff') {
    if (a <= 0) return;
    const base = ctx.globalAlpha; ctx.globalAlpha = base * a;
    for (let i = 0; i < 5; i++) {
      const ang = i / 5 * TAU + seed, rr = r * (.55 + .25 * rnd(seed * 7 + i));
      const px = x + Math.cos(ang) * r * .45, py = y + Math.sin(ang) * r * .35;
      SK.wash(S.ellC(px, py, rr, rr * .9), col, { seed: seed + i, dx: 0, dy: 0, tex: false });
      SK.ink(S.ell(px, py, rr, rr * .9, ang + 1, .1), { w: 3.2, seed: seed * 3 + i, alpha: .8 });
    }
    ctx.globalAlpha = base;
  };
  SK.sparkle = function (x, y, r, a = 1, seed = 1, col) {
    if (a <= 0 || r <= 0) return;
    col = col ?? SK.C.orange;
    const base = ctx.globalAlpha; ctx.globalAlpha = base * a;
    SK.ink(S.line(x - r, y, x + r, y), { w: 4, col, seed, dbl: false });
    SK.ink(S.line(x, y - r, x, y + r), { w: 4, col, seed: seed + 1, dbl: false });
    ctx.globalAlpha = base;
  };
  /** dashed line along a point list; o: on, off (in points), w, col, alpha */
  SK.dashes = function (pts, o = {}) {
    const on = o.on ?? 4, off = o.off ?? 4;
    for (let i = 0; i + on < pts.length; i += on + off) SK.ink(pts.slice(i, i + on + 1), { w: o.w ?? 4, col: o.col ?? SK.C.text ?? SK.C.ink, seed: i + (o.seed ?? 0), dbl: false, alpha: o.alpha ?? 1, taper: false });
  };
  /* ------------------------------------------------------------ backdrops: a place, not a bare page
     Called first in draw(), before anything stands in front of them. Each one covers whatever
     the camera shows, so its edge never comes into frame. Ground, sea and hills (SK.band) belong
     to the world and move with the camera; the sky and the stars are far away and stay put on
     screen. They draw in the film's style: crayon (with the paper's grain) or clean. */
  /**
   * A sky over the whole frame: a gradient from `top` to `bottom`. o: mid (a third colour halfway:
   * a sunset's glow), y0, y1 (pin its ends to world heights instead of the screen's, so a camera
   * rising through it sees it change)
   */
  SK.sky = function (top, bottom, o = {}) {
    const v = SK.view; if (!v) return;
    const g = ctx.createLinearGradient(0, o.y0 ?? v.y0 + 100, 0, o.y1 ?? v.y1 - 100);
    g.addColorStop(0, top); if (o.mid) g.addColorStop(.5, o.mid); g.addColorStop(1, bottom ?? top);
    ctx.save();
    ctx.fillStyle = g; ctx.fillRect(v.x0 - 200, v.y0 - 200, v.x1 - v.x0 + 400, v.y1 - v.y0 + 400);
    if (SK.style.paper !== 'flat') { // the paper's tooth over it, fixed to the paper like the paper's own
      const T = tooth(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      T.setTransform(new DOMMatrix([1, 0, 0, 1, v.ox, v.oy])); ctx.fillStyle = T; ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  };
  /**
   * Ground, sea, grass or a far range of hills: filled from world height y down to o.to (default:
   * out of frame) across the whole view. o: edge ('flat'|'hills'|'waves'|'grass'), amp and len
   * (the edge's height and wavelength; grass: the blades' height and the spacing of tufts), seed,
   * speed (waves roll, 40 units/s; 0 holds them), line (the edge's outline colour, or false),
   * blade (grass blades' colour), w, alpha, tex (crayon grain in the fill).
   * Returns edge(x), the edge's height at x: stand things on the hills with it.
   */
  SK.band = function (y, col, o = {}) {
    const v = SK.view, kind = o.edge ?? 'flat', seed = o.seed ?? 7;
    const amp = o.amp ?? { hills: 60, waves: 12, grass: 26 }[kind] ?? 0;
    const len = o.len ?? { hills: 900, waves: 170, grass: 64 }[kind] ?? 900;
    const r = mulberry(seed * 977 + 3), p1 = r() * TAU, p2 = r() * TAU;
    const roll = kind === 'waves' ? SK.T * (o.speed ?? 40) : 0;
    const edge = (x) => kind === 'hills' ? y - amp * (.62 * Math.sin(x / len * TAU + p1) + .38 * Math.sin(x / (len * .43) * TAU + p2))
      : kind === 'waves' ? y + amp * Math.sin((x - roll) / len * TAU + p1)
        : kind === 'grass' ? y - 6 * Math.sin(x / 700 * TAU + p1)
          : y;
    if (!v) return edge;
    const step = 14, k0 = Math.floor((v.x0 - 80) / step), k1 = Math.ceil((v.x1 + 80) / step);
    const bottom = o.to ?? Math.max(v.y1 + 80, y + amp + 80);
    if (y - amp > v.y1 || bottom < v.y0) return edge;
    const top = [];
    for (let k = k0; k <= k1; k++) top.push([k * step, edge(k * step)]);
    const a = o.alpha ?? 1;
    SK.wash([...top, [k1 * step, bottom], [k0 * step, bottom]], col, { seed, alpha: a, tex: o.tex });
    if (o.line !== false) SK.ink(top, { w: o.w ?? 4.5, col: o.line ?? SK.C.ink, seed: seed + 1, alpha: a });
    if (kind === 'grass') { // tufts along the edge, where a hash of the spot says one grows, in a deeper green
      const blade = o.blade ?? (/^#[0-9a-f]{6}$/i.test(col) ? mix(col, '#1f3a1f', .45) : SK.C.ink);
      for (let k = Math.floor((v.x0 - 80) / len); k <= Math.ceil((v.x1 + 80) / len); k++) {
        if (rnd(k * 7 + seed) > .6) continue;
        const bx = k * len + rnd(k * 13 + seed) * len * .5, by = edge(bx) + 3;
        for (let j = -1; j <= 1; j++) {
          const h = amp * (.7 + .6 * rnd(k * 29 + j + seed)), lean = j * 7 + (rnd(k * 31 + j) - .5) * 6;
          SK.ink(S.line(bx + j * 7, by, bx + j * 7 + lean, by - h, j * 2), { w: 3.4, col: blade, seed: seed + 40 + (k & 15) * 3 + j, alpha: a, dbl: false, jit: .8 });
        }
      }
    }
    return edge;
  };
  /** Stars fixed on screen, twinkling. o: n (60), seed, col, top (how far down the frame they
   *  reach, 0..1, default .7), size, alpha */
  SK.stars = function (o = {}) {
    const n = o.n ?? 60, r = mulberry((o.seed ?? 11) * 131), col = o.col ?? '#fff6d8', reach = o.top ?? .7, sz = o.size ?? 1;
    const base = ctx.globalAlpha;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < n; i++) {
      const x = r() * W, y = r() * H * reach, s = (2 + r() * 3.2) * sz, ph = r() * TAU, sp = .8 + r() * 2.2, big = r() < .14;
      const a = (o.alpha ?? 1) * (.6 + .4 * Math.sin(SK.T * sp + ph));
      if (big) { ctx.globalAlpha = base; SK.sparkle(x, y, s * 2.4, a, 700 + i, col); }
      else { ctx.globalAlpha = base * a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, s * .6, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
  };
  /** run fn with the context faded by a */
  SK.alpha = function (a, fn) { if (a <= 0) return; const b = ctx.globalAlpha; ctx.globalAlpha = b * a; try { fn(); } finally { ctx.globalAlpha = b; } };
  /** run fn in a local frame: translate, rotate, scale (s or [sx, sy]) */
  SK.at = function (x, y, rot, s, fn) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot);
    if (s !== undefined && s !== 1) Array.isArray(s) ? ctx.scale(s[0], s[1]) : ctx.scale(s, s);
    try { fn(); } finally { ctx.restore(); }
  };
  SK.ctx = () => ctx;
  /** run fn with every primitive drawing into another 2D context (an offscreen canvas: one face of
   *  a 3D box, a layer to blur); SK.ctx() answers that context until fn returns */
  SK.drawInto = function (c2, fn) { const prev = ctx; ctx = c2; try { fn(); } finally { ctx = prev; } };
  /* ------------------------------------------------------------ the voice-over clock (sketch-vo's timeline, injected by the bundler)
     Cue visuals to words, not to hand-copied seconds, so a re-recorded line moves its visuals with it. */
  SK.VO = SK.VO || { lines: [] };
  SK.DATA = SK.DATA || {};
  // letters of any script: an a-z class strips a Cyrillic word to '' and every cue matches word 0
  const norm = s => String(s).toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}$]/gu, '');
  /** start (or end, with edge 'e') of word `w` (index or text; n-th match) in VO line `li` */
  SK.w = function (li, w, fallback = 0, edge = 's', n = 0) {
    const L = SK.VO.lines[li]; if (!L) return fallback;
    if (typeof w === 'number') return L.words[w] ? L.words[w][edge] : fallback;
    const hits = L.words.filter(x => norm(x.text) === norm(w));
    return hits[n] ? hits[n][edge] : fallback;
  };
  SK.line = (li) => SK.VO.lines[li] || { start: 0, end: 0, words: [] };
  /** images the manifest inlines ("images": {"logo": "assets/logo.png"}); loaded by the player */
  SK.IMG = SK.IMG || {};
  /** draw a loaded image; w or h may be omitted to keep the aspect. o: alpha, align ('center'|'left') */
  SK.image = function (name, x, y, w, h, o = {}) {
    const im = SK.IMG[name]; if (!im) return;
    if (!h) h = w * im.height / im.width; if (!w) w = h * im.width / im.height;
    const a = o.alpha ?? 1; if (a <= 0) return;
    const b = ctx.globalAlpha; ctx.globalAlpha = b * a;
    ctx.drawImage(im, o.align === 'left' ? x : x - w / 2, y - h / 2, w, h);
    ctx.globalAlpha = b;
  };

  /* ------------------------------------------------------------ paths: Catmull-Rom through timed waypoints */
  function cr(p0, p1, p2, p3, u) {
    const u2 = u * u, u3 = u2 * u;
    return [.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
    .5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)];
  }
  /**
   * SK.flightPath(points, sections) -> { ts, pos(t), angle(t), pts(t0, t1, step) }
   * sections: [[firstIndex, lastIndex, tStart, tEnd], ...] -- inside a section the waypoints
   * are timed by chord length, so speed is even; sections let a path slow down (e.g. through
   * a window) without hand-timing every point.
   */
  SK.flightPath = function (P, sections) {
    const seg = []; for (let i = 1; i < P.length; i++) seg.push(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const ts = new Array(P.length).fill(0);
    for (const [a, b, t0, t1] of sections) {
      let tot = 0; for (let i = a; i < b; i++) tot += seg[i];
      let acc = 0; ts[a] = t0;
      for (let i = a; i < b; i++) { acc += seg[i]; ts[i + 1] = t0 + (t1 - t0) * acc / tot; }
    }
    const pos = (t) => {
      t = clamp(t, ts[0], ts[ts.length - 1]);
      let i = 0; while (i < ts.length - 2 && t > ts[i + 1]) i++;
      const u = (t - ts[i]) / (ts[i + 1] - ts[i]);
      return cr(P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)], u);
    };
    const angle = (t) => { const a = pos(t), b = pos(Math.min(ts[ts.length - 1], t + .02)); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    const pts = (t0, t1, step = .012) => { const out = []; for (let t = t0; t <= t1; t += step) out.push(pos(t)); return out; };
    return { ts, pos, angle, pts, t0: ts[0], t1: ts[ts.length - 1] };
  };

  /* ------------------------------------------------------------ camera */
  /**
   * SK.camera(keys, shakes, o) -- keys: [[t, [x, y, zoom, roll?], ease?], ...] in world units;
   * zoom interpolates in log space so pushes and pulls feel even. roll (degrees, + clockwise,
   * 0 when left out) tilts the frame: 5-8 degrees for a dutch angle -- unease, a world off
   * balance, never just a want -- held for its whole shot (less than 5 reads as a crooked camera).
   * A cut is two keys less than .1 s apart: the engine dissolves the one shot into the other,
   * centred on it, over o.dissolve seconds (.6) and longer the more the size changes (to 1 s), each
   * shot travelling a little towards the other as they cross, so a cut never blinks: it reads as
   * one push in or pull back. o.dissolve 0 keeps cuts hard.
   * shakes: [{t, w, amp, from?}] gaussian bumps (a stamp, a launch).
   */
  SK.camera = function (keys, shakes = [], o = {}) {
    const at = (t) => {
      if (t <= keys[0][0]) return keys[0][1].slice();
      for (let i = 1; i < keys.length; i++) {
        if (t <= keys[i][0]) {
          const [t0, a] = keys[i - 1], [t1, b, e] = keys[i];
          const u = (e || E.inOut)((t - t0) / (t1 - t0));
          const z = Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), u));
          const wa = 1 / a[2], wb = 1 / b[2];
          const uu = Math.abs(wb - wa) < 1e-6 ? u : clamp((lerp(wa, wb, u) - wa) / (wb - wa));
          return [lerp(a[0], b[0], uu), lerp(a[1], b[1], uu), z, lerp(a[3] || 0, b[3] || 0, u)];
        }
      }
      return keys[keys.length - 1][1].slice();
    };
    const shake = (t) => shakes.reduce((s, k) => s + (k.from !== undefined && t < k.from ? 0 : Math.exp(-Math.pow((t - k.t) / k.w, 2)) * k.amp), 0);
    // a dissolve is longer the more the size changes: .6 s between two shots of one size, up to 1 s
    // from a wide to a close-up
    const D = o.dissolve ?? .6, cuts = [];
    for (let i = 1; i < keys.length; i++) {
      if (keys[i][0] - keys[i - 1][0] >= .1) continue;
      const za = keys[i - 1][1][2], zb = keys[i][1][2];
      cuts.push([keys[i - 1][0], keys[i][0], D > 0 ? D + .3 * Math.min(1.3, Math.abs(Math.log2(zb / za))) : 0]);
    }
    // inside a dissolve: the outgoing shot is seen as at ta, the incoming as at tb, k of the way over
    const cut = (t) => {
      for (const [t0, t1, d] of cuts) {
        const a = t0 - d / 2, b = t1 + d / 2;
        if (d > 0 && t > a && t < b) return { ta: Math.min(t, t0), tb: Math.max(t, t1), k: E.inOut((t - a) / (b - a)) };
      }
      return null;
    };
    // when the shot on screen at t began: its last cut, or the first key
    const start = (t) => { let s = keys[0][0]; for (const [, t1] of cuts) if (t1 <= t) s = t1; return s; };
    return { at, shake, keys, cuts, cut, start };
  };
  /**
   * SK.depth(d, fn, at) -- draws fn(vis) as a layer at depth d, so the camera moves past it as
   * past things near and far: d = 1 is the world (what draw() is in), d < 1 is farther away
   * (mountains .3, a city skyline .5: they slide less and grow less on a push-in; 0 never moves),
   * d > 1 is nearer the camera (a branch, a window frame, a cup's rim at 1.4-2: it slides past
   * faster and grows more). Inside fn draw as in the world: at time `at` (left out, the start of
   * the shot: its cut, or the scene's start) a thing at (x, y) shows exactly where it would at depth 1,
   * and from there the layer moves d times as far as the camera. Depth shows only when the camera
   * moves: something near the camera framing the subject, with a slow move, is what makes a drawn
   * shot feel filmed. SK.view and vis are the layer's own while fn runs, so backdrops cover it.
   */
  SK.depth = function (d, fn, at) {
    const F = SK._film, v = SK.view;
    const world = (x0, y0, x1, y1) => x1 > v.x0 && x0 < v.x1 && y1 > v.y0 && y0 < v.y1;
    if (!F || !v || d === 1) return fn(world);
    const tc = SHOT ? SHOT.tc : SK.T; // the shot being drawn (a dissolve draws two)
    if (at === undefined) { const sc = SK.scenes.length ? sceneAt(tc) : null; at = Math.max(sc ? sc.start : 0, F.camera.start ? F.camera.start(tc) : 0); }
    const [cx, cy, z] = SHOT ? SHOT.pose : F.camera.at(tc), [sx, sy, sz] = F.camera.at(at), k = Math.pow(z / sz, d - 1);
    // a point p of the layer is drawn at world c + k (p - P), with P = s + d (c - s): at `at` it is
    // p itself, and from there the layer pans d times as far and zooms (z/sz)^d times as much
    const px = sx + d * (cx - sx), py = sy + d * (cy - sy);
    const L = { ...v, x0: px + (v.x0 - cx) / k, x1: px + (v.x1 - cx) / k, y0: py + (v.y0 - cy) / k, y1: py + (v.y1 - cy) / k };
    const vis = (x0, y0, x1, y1) => x1 > L.x0 && x0 < L.x1 && y1 > L.y0 && y0 < L.y1;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-px, -py);
    SK.view = L;
    try { fn(vis); } finally { SK.view = v; ctx.restore(); }
  };

  /* ------------------------------------------------------------ paper, grain, speed lines */
  let PAPER = null, TOOTH = null, TEX_PAPER = null, TEX_GROUND = null; const GRAIN = [];
  /** the paper's grain in the ground's tints, on `fill` (or on nothing: the tooth laid over a sky) */
  function paperCanvas(fill, T) {
    const pc = document.createElement('canvas'); pc.width = pc.height = 1024;
    const g = pc.getContext('2d');
    if (fill) { g.fillStyle = fill; g.fillRect(0, 0, 1024, 1024); }
    const r = mulberry(42);
    for (let i = 0; i < 70; i++) { // soft mottling, kept faint: it reads as dirt when strong
      const x = r() * 1024, y = r() * 1024, rad = 80 + r() * 160;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const dark = r() < .5;
      gr.addColorStop(0, dark ? `rgba(${T.mottle},${0.016 * T.dk})` : `rgba(${T.light},${0.05 * T.lk})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) { g.save(); g.translate(dx, dy); g.fillRect(x - rad, y - rad, rad * 2, rad * 2); g.restore(); }
    }
    for (let i = 0; i < 26000; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = r() < .5 ? `rgba(${T.speck},${(.03 + r() * .05) * T.dk})` : `rgba(${T.light},${(.05 + r() * .08) * T.lk})`; g.fillRect(x, y, 1 + r() * 1.5, 1 + r() * 1.5); }
    g.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      const x = r() * 1024, y = r() * 1024, a = r() * TAU, l = 6 + r() * 22;
      g.strokeStyle = `rgba(${T.fibre},${(.05 + r() * .06) * T.fk})`; g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .5) * l * .5, y + Math.sin(a + .5) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    return pc;
  }
  // the paper follows the ground: made again when a film changes either, and kept, so a film that
  // goes from day to night and back makes each paper once
  const PAPERS = new Map();
  function makePaper() {
    TEX_PAPER = SK.C.paper; TEX_GROUND = SK.ground;
    const T = SK.ground.tint || TINT, key = SK.C.paper + JSON.stringify(T);
    if (!PAPERS.has(key)) PAPERS.set(key, { paper: ctx.createPattern(paperCanvas(SK.C.paper, T), 'repeat'), tooth: null, T });
    PAPER = PAPERS.get(key).paper; TOOTH = PAPERS.get(key);
  }
  function tooth() { return (TOOTH.tooth ??= ctx.createPattern(paperCanvas(null, TOOTH.T), 'repeat')); }
  /** the paper's grain on `fill` in tints T (collage.js makes sheets of any colour from it) */
  SK.paperCanvas = (fill, T) => paperCanvas(fill, { ...TINT, ...(T || {}) });
  SK.makeTextures = function () {
    PAPERS.clear(); makePaper();
    GRAIN.length = 0;
    for (let k = 0; k < 4; k++) {
      const gc = document.createElement('canvas'); gc.width = gc.height = 256; const gg = gc.getContext('2d');
      const img = gg.createImageData(256, 256), rr = mulberry(1000 + k);
      for (let i = 0; i < img.data.length; i += 4) { const v = rr() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 12; }
      gg.putImageData(img, 0, 0); GRAIN.push(ctx.createPattern(gc, 'repeat'));
    }
  };
  function speedLines(cam, t) {
    // a cut is not a move: none in a dissolve, nor in the frame a hard cut lands
    if ((cam.cut && cam.cut(t)) || (cam.start && cam.start(t) > t - 1 / 60)) return;
    const a = cam.at(t), b = cam.at(t - 1 / 60);
    const vx = (a[0] - b[0]) * a[2] * 60, vy = (a[1] - b[1]) * a[2] * 60, vz = Math.abs(Math.log(a[2] / b[2])) * 60;
    const sp = Math.hypot(vx, vy) + vz * 900;
    const k = clamp((sp - 2600) / 6000);
    if (k <= 0) return;
    const ang = Math.atan2(vy, vx) + (vz * 900 > Math.hypot(vx, vy) ? Math.PI / 2 : 0);
    ctx.save(); ctx.globalAlpha = k * .55;
    const r = mulberry(SK.BOIL * 3 + 5);
    for (let i = 0; i < 14; i++) {
      const cx = r() * W, cy = r() * H, L = 180 + r() * 380;
      SK.ink(S.line(cx - Math.cos(ang) * L / 2, cy - Math.sin(ang) * L / 2, cx + Math.cos(ang) * L / 2, cy + Math.sin(ang) * L / 2), { w: 3 + r() * 3, col: SK.C.textSoft ?? SK.C.inkSoft, seed: 2000 + i, dbl: false });
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------ the film */
  /**
   * SK.film({ duration, camera, draw(t, vis), fadeIn = 0, fadeOut = .45, speedLines = true,
   *           handheld = true, automation: { name: { t0, t1, pos(t) } }, ground(t) })
   * draw() runs in world space; vis(x0, y0, x1, y1) says whether a box is on screen, and SK.view
   * is the world box on screen this frame. ground(t), if given, names the ground at time t (a
   * film that goes from day to night); otherwise the one SK.setGround chose holds throughout.
   */
  SK.film = function (def) {
    // A film is as long as its manifest says (SK.LENGTH, set by the page before the film's code).
    // Sketch Studio lengthens a film whose narration needs a little more than was asked for, after
    // film.js wrote its own figure: the fade-out and the last scene follow the real end.
    if (typeof SK.LENGTH === 'number' && SK.LENGTH > 0) def.duration = SK.LENGTH;
    // a film made in scenes (below) has no draw() of its own: it draws the scene covering t, with
    // that scene's camera when it has one. Set here, not in render, so anything that wraps the
    // film (Sketch Studio's closing, studio/outro.js) wraps this too.
    if (!def.draw) {
      def.draw = (t, vis) => drawScenes(t, vis);
      const base = def.camera || SK.camera([[0, [0, 0, 1]]]);
      def.camera = {
        ...base,
        at: (t) => { const s = sceneAt(t); return s && s.def.camera ? s.def.camera.at(t - s.start) : base.at(t); },
        shake: (t) => { const s = sceneAt(t); return s && s.def.camera ? (s.def.camera.shake ? s.def.camera.shake(t - s.start) : 0) : base.shake(t); },
        cut: (t) => {
          const s = sceneAt(t), c = s && s.def.camera;
          if (!c) return base.cut ? base.cut(t) : null;
          const r = c.cut ? c.cut(t - s.start) : null;
          return r && { ta: r.ta + s.start, tb: r.tb + s.start, k: r.k };
        },
        start: (t) => {
          const s = sceneAt(t), c = s && s.def.camera, s0 = s ? s.start : 0;
          return c ? s0 + (c.start ? Math.max(0, c.start(t - s0)) : 0) : Math.max(s0, base.start ? base.start(t) : 0);
        },
      };
    }
    SK._film = def;
  };

  /* ------------------------------------------------------------ scenes
   * A long film is written a scene at a time (Sketch Studio's scenes mode): its film.js holds the
   * shared look (palette, helpers in SK.look, the camera) and calls SK.film without a draw(); each
   * scenes/NN-slug.js registers one scene.
   *
   * SK.scene({ id, lines: [a, b], lead = .3, draw(t, local, vis), camera, out = 0 })
   *
   * A scene covers narration lines a..b: it starts `lead` s before line a is spoken (or at `from`
   * seconds, for a stretch with no narration) and runs until the next scene starts; the last one
   * runs to the film's end. local = t - its start, so a scene is written in its own time and word
   * cues work as anywhere (SK.w(line, word) is on the film clock). Its camera, if it has one, runs
   * on local time. out > 0 cross-fades it into the next scene over that many seconds. A stretch no
   * scene covers yet draws nothing -- while a film's scenes are still being written, its stills
   * must render -- and every frame is still a pure function of t.
   */
  SK.scenes = [];
  SK.scene = function (def) { SK.scenes.push(def); SCENES = null; };
  let SCENES = null;
  function sceneTable() {
    if (SCENES) return SCENES;
    const D = SK._film ? SK._film.duration : Infinity;
    const at = (d) => {
      if (typeof d.from === 'number') return d.from;
      const L = d.lines ? SK.VO.lines[d.lines[0]] : null;
      return L ? Math.max(0, L.start - (d.lead ?? .3)) : null;
    };
    const rows = SK.scenes.map((def) => ({ def, start: at(def) })).filter((r) => r.start !== null);
    rows.sort((a, b) => a.start - b.start);
    // the scene of line 0 opens the film, whatever comes before its first word
    if (rows.length && rows[0].def.lines && rows[0].def.lines[0] === 0) rows[0].start = 0;
    rows.forEach((r, i) => {
      r.i = i;
      const next = i + 1 < rows.length ? rows[i + 1].start : D;
      // it ends where the line after its last would start: a scene not written yet leaves its
      // own stretch empty rather than the one before it running on over it
      const after = r.def.lines ? SK.VO.lines[r.def.lines[1] + 1] : null;
      r.end = after ? Math.min(next, Math.max(r.start, after.start - (r.def.lead ?? .3))) : next;
    });
    return (SCENES = rows);
  }
  function sceneAt(t) {
    const rows = sceneTable();
    let lo = 0, hi = rows.length - 1, hit = null;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (rows[m].start <= t) { hit = rows[m]; lo = m + 1; } else hi = m - 1; }
    const D = SK._film ? SK._film.duration : Infinity;
    return hit && (t < hit.end || hit.end >= D) ? hit : null;
  }
  SK.sceneAt = sceneAt;
  function drawScenes(t, vis) {
    const s = sceneAt(t);
    if (!s) return;
    const nx = sceneTable()[s.i + 1], out = s.def.out || 0;
    const next = nx && Math.abs(nx.start - s.end) < .01 ? nx : null; // only into the scene that follows on
    const k = next && out > 0 ? clamp((t - (s.end - out)) / out) : 0;
    if (k > 0) {
      SK.alpha(1 - k, () => s.def.draw(t, t - s.start, vis));
      SK.alpha(k, () => next.def.draw(t, t - next.start, vis));
    } else s.def.draw(t, t - s.start, vis);
  }
  SK.init = function (canvas) { canvas.width = W; canvas.height = H; ctx = canvas.getContext('2d'); };
  let SHOT = null, MIX = null; // the shot being drawn ({tc: its camera time, pose}); a dissolve's spare frame
  // a pose u of the way from a to b (zoom in log space), for a shot travelling into a dissolve
  const towards = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), u)), lerp(a[3] || 0, b[3] || 0, u)];

  SK.render = function (t) {
    const F = SK._film;
    SK.T = t; SK.BOIL = Math.floor(t * SK.BOIL_FPS);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    if (F.ground) { const g = F.ground(t); if (g && g !== SK.ground.name) SK.setGround(g); }
    const sh = F.camera.shake(t), hh = F.handheld === false ? 0 : SK.style.handheld;
    const hx = hh * (Math.sin(t * .7) * 4 + Math.sin(t * 1.9) * 2) + (rnd(SK.BOIL * 5 + 1) - .5) * sh * 2;
    const hy = hh * (Math.cos(t * .6) * 3 + Math.sin(t * 2.3) * 1.5) + (rnd(SK.BOIL * 5 + 2) - .5) * sh * 2;
    // the world at t through the camera at pose (its own at tc: t itself, except in a dissolve)
    const shot = (tc, pose = F.camera.at(tc)) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      const [cx, cy, z, roll = 0] = pose;
      const rot = hh * Math.sin(t * .45) * .0025 + roll * Math.PI / 180;
      // paper: screen space so a wide shot never balloons its grain, but it slides with the camera
      const ox = ((-(cx * z) + hx) % 1024 + 1024) % 1024, oy = ((-(cy * z) + hy) % 1024 + 1024) % 1024;
      if (SK.style.paper === 'flat') { ctx.fillStyle = SK.C.paper; ctx.fillRect(0, 0, W, H); }
      else {
        if (SK.C.paper !== TEX_PAPER || SK.ground !== TEX_GROUND) makePaper();
        PAPER.setTransform(new DOMMatrix([1, 0, 0, 1, ox, oy])); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
      }
      ctx.translate(W / 2 + hx, H / 2 + hy); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-cx, -cy);
      // a tilted frame shows more of the world at its corners: the view is the box round it
      const ca = Math.abs(Math.cos(rot)), sa = Math.abs(Math.sin(rot));
      const vw = (W * ca + H * sa) / z + 200, vh = (W * sa + H * ca) / z + 200;
      const view = (SK.view = { x0: cx - vw / 2, x1: cx + vw / 2, y0: cy - vh / 2, y1: cy + vh / 2, ox, oy });
      const vis = (x0, y0, x1, y1) => x1 > view.x0 && x0 < view.x1 && y1 > view.y0 && y0 < view.y1;
      const G = SK.style.grid ?? SK.ground.grid;
      if (G) { // a faint drafting grid in world space
        const st = G.step ?? 80; ctx.save(); ctx.strokeStyle = G.col ?? 'rgba(26,86,219,.07)'; ctx.lineWidth = (G.w ?? 1.2) / z; ctx.beginPath();
        for (let gx = Math.floor(view.x0 / st) * st; gx < view.x1; gx += st) { ctx.moveTo(gx, view.y0); ctx.lineTo(gx, view.y1); }
        for (let gy = Math.floor(view.y0 / st) * st; gy < view.y1; gy += st) { ctx.moveTo(view.x0, gy); ctx.lineTo(view.x1, gy); }
        ctx.stroke(); ctx.restore();
      }
      SHOT = { tc, pose };
      try { F.draw(t, vis); } finally { SHOT = null; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    };
    // a cut dissolves: the outgoing shot is drawn and kept, the incoming drawn, the kept one laid
    // over it fading out. As they cross, the outgoing travels a third of the way towards the
    // incoming and the incoming arrives from a third of the way back, so the eye follows one move
    // -- unless the two are far apart (another place), where that would be a smear. The motion
    // probe sees one shot, whichever holds most of the frame.
    const c = F.camera.cut ? F.camera.cut(t) : null;
    if (!c) shot(t);
    else {
      const A = F.camera.at(c.ta), B = F.camera.at(c.tb);
      const near = Math.hypot(A[0] - B[0], A[1] - B[1]) * Math.min(A[2], B[2]) < W * .75, f = near ? .35 : 0;
      const pa = towards(A, B, f * c.k), pb = towards(B, A, f * (1 - c.k));
      if (SK.PROBING) shot(c.k < .5 ? c.ta : c.tb, c.k < .5 ? pa : pb);
      else {
        shot(c.ta, pa);
        if (!MIX) { MIX = document.createElement('canvas'); MIX.width = W; MIX.height = H; }
        const m = MIX.getContext('2d'); m.globalCompositeOperation = 'copy'; m.drawImage(ctx.canvas, 0, 0);
        shot(c.tb, pb);
        ctx.globalAlpha = 1 - c.k; ctx.drawImage(MIX, 0, 0); ctx.globalAlpha = 1;
      }
    }
    if (F.speedLines !== false) speedLines(F.camera, t);
    if (F.overlay) F.overlay(t);
    const gb = Math.floor(t * (SK.style.grainFps ?? 8));
    if (SK.style.grain > 0) { ctx.globalAlpha = SK.style.grain; ctx.fillStyle = GRAIN[gb % 4]; ctx.save(); ctx.translate((gb * 37) % 256, (gb * 71) % 256); ctx.fillRect(-256, -256, W + 512, H + 512); ctx.restore(); ctx.globalAlpha = 1; }
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05), vrgb = SK.ground.vignette ?? '60,40,20';
    vg.addColorStop(0, `rgba(${vrgb},0)`); vg.addColorStop(1, `rgba(${SK.style.vignetteRGB ?? vrgb},${SK.style.vignette})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    // no fade-in by default: a fade from blank paper reads as empty frames at the head of the film
    const fin = F.fadeIn ? 1 - tw(t, 0, F.fadeIn) : 0, fout = tw(t, F.duration - (F.fadeOut ?? .45), F.duration);
    if (fin > 0 || fout > 0) { ctx.fillStyle = SK.C.paper; ctx.globalAlpha = Math.max(fin, fout); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  };

  /** The film's own sound, worked out from its clock and its words: SK.film({ sound: { score(), sfx() } })
      returns score.json's object and sfx.json's list (sketch-render.py --sound-data writes them), so a
      film whose content changes -- another city on a split-flap board, more people on a ring -- brings
      the clicks and pops to go with it. Either may be left out. */
  SK.soundData = function () {
    const s = (SK._film && SK._film.sound) || {};
    return { score: s.score ? s.score() : null, sfx: s.sfx ? s.sfx() : null };
  };

  /** Per-track motion for the sound design: speed (screen px/s) and pan (-1..1) of a moving thing. */
  SK.automation = function (step = .01) {
    const F = SK._film, out = {};
    for (const [name, tr] of Object.entries(F.automation || {})) {
      const t = [], speed = [], pan = [];
      for (let x = tr.t0; x <= tr.t1; x += step) {
        const a = tr.pos(x), b = tr.pos(Math.min(tr.t1, x + step)), c = F.camera.at(x);
        t.push(+x.toFixed(4)); speed.push(Math.hypot(b[0] - a[0], b[1] - a[1]) / step * c[2] + 1); pan.push(clamp(((a[0] - c[0]) * c[2]) / (W / 2), -1, 1));
      }
      out[name] = { t, speed, pan };
    }
    return out;
  };
})();
