/* Recipe kit: the tools of KitCut's ad templates, for a film Claude writes (window.RK).

   These are tools only. Nothing here chooses a layout, a shape, a colour or an object; recipe.md
   says how to use them, and each film's own film.js decides what is drawn, from its content.

   It holds:
   - the clock;
   - the eases;
   - colour roles and contrast;
   - poster type (fitting, wrapping, letters out of a mask, word by word, a line sliding in);
   - shapes and their morph;
   - the cuts;
   - pictures (cover, breathing, a measured scrim);
   - the logo;
   - a button;
   - the frame's safe area;
   - the sound, built from the clock and a list of cues.

   Every function draws in the film's own coordinates: origin at the centre of the frame, x right, y down. */
(function () {
  'use strict';
  const { clamp } = SK, W = SK.W, H = SK.H, PI = Math.PI, TAU = 2 * PI;
  const ctx = () => SK.ctx();
  // type can only be measured once the film is running (the fonts load before the first frame, not before film.js)
  const mctx = () => { const c = SK.ctx(); if (!c) throw new Error('RK: type was measured before the first frame (the fonts are not loaded yet). Build every layout inside RK.once(() => ({...})) and call it from draw(t), as recipe.md shows.'); return c; };
  const RK = (window.RK = {});
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 }); // flat: no paper, no grain, no wobble

  /* ---------------------------------------------------------------- the clock: 120 bpm, a beat is .5 s */
  RK.BPM = 120; RK.BEAT = .5;
  /** when beat n (counted from 1) begins */
  RK.beat = (n) => (n - 1) * RK.BEAT;
  /** 0..1 over [a, a + d] */
  RK.seg = (t, a, d) => clamp((t - a) / d);
  RK.lerp = (a, b, u) => a + (b - a) * u;

  /* ---------------------------------------------------------------- eases (the templates' own) */
  RK.io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };          // a move: quintic in-out
  RK.out = (u) => 1 - (1 - clamp(u)) ** 5;                                                             // an arrival
  RK.in = (u) => clamp(u) ** 3;                                                                        // a departure
  RK.spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6.4 * u) * Math.cos(8.4 * u) * (1 - u)); // overshoots and settles: accent hits only
  RK.back = (k = 1.7) => (u) => { u = clamp(u) - 1; return 1 + (k + 1) * u ** 3 + k * u ** 2; };       // a smaller overshoot
  /** a press: 0 -> 1 -> 0 around t0 */
  RK.bump = (t, t0, d = .2) => Math.max(0, 1 - Math.abs(t - t0) / d);

  /* ---------------------------------------------------------------- colour */
  const rgb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(clamp(v / 255) * 255).toString(16).padStart(2, '0')).join('');
  RK.hsl = function (h) {
    const [r, g, b] = rgb(h).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    let s = 0, hu = 0;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); hu = 60 * (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4); }
    return [hu, s, l];
  };
  RK.fromHsl = function (h, s, l) {
    h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return hex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  };
  const DARK = RK.fromHsl(0, 0, 0), LIGHT = RK.fromHsl(0, 0, 1);
  RK.contrast = (a, b) => SK.contrast(a, b);
  RK.mix = (a, b, u) => SK.mix(a, b, u);
  RK.isDark = (c) => RK.contrast(c, DARK) < RK.contrast(c, LIGHT);
  /** the one of list that reads best on bg */
  RK.best = (bg, list) => list.reduce((x, y) => (RK.contrast(bg, y) > RK.contrast(bg, x) ? y : x));
  /** the first of list that reads on bg at min; failing all, the first pushed toward black or white until it does */
  RK.readsOn = (bg, list, min = 4.5) => list.find((c) => RK.contrast(bg, c) >= min) || RK.lift(list[0], bg, min);
  /** c pushed away from bg until it reads at min */
  RK.lift = (c, bg, min) => { const to = RK.isDark(bg) ? LIGHT : DARK; for (let k = 0; k < 16 && RK.contrast(bg, c) < min; k++) c = SK.mix(c, to, .1); return c; };
  /** two colours blended round the colour wheel the short way (yellow to violet never passes through brown) */
  RK.hueMix = function (a, b, u) { if (u <= 0) return a; if (u >= 1) return b; const [h1, s1, l1] = RK.hsl(a), [h2, s2, l2] = RK.hsl(b); let d = h2 - h1; if (d > 180) d -= 360; if (d < -180) d += 360; return RK.fromHsl(h1 + d * u, RK.lerp(s1, s2, u), RK.lerp(l1, l2, u)); };
  /** The film's roles {bg, ink, accent, accentText, pop, soft} from whatever colours there are (the
   *  brand's, a reference's, or a logo's accent alone): what is missing is suggested from the accent,
   *  every text colour reads (ink 7:1, accentText 4.5:1), pop reads 3:1. ground 'dark' | 'light';
   *  harmony (for a suggested pop) 'split' | 'triadic' | 'analogous' | 'complement' | 'mono'. */
  RK.roles = function (col, ground = 'light', harmony = 'split') {
    const accent = col.accent, dark = ground === 'dark', [hu, s] = RK.hsl(accent);
    const bg = col.bg || (dark ? RK.fromHsl(hu, Math.min(s, .55) * .6, .085) : RK.fromHsl(hu, Math.min(s, .6) * .45, .962));
    let ink = col.ink || (dark ? RK.fromHsl(hu, .22, .965) : RK.fromHsl(hu, .32, .11));
    if (RK.contrast(bg, ink) < 7) ink = RK.best(bg, [ink, DARK, LIGHT]);
    const turn = { analogous: -38, triadic: 120, split: 150, complement: 180, mono: 0 }[harmony] ?? 150;
    const pop = RK.lift(col.pop || (turn ? RK.fromHsl(hu + turn, clamp(s * 1.05), dark ? .64 : .5) : RK.fromHsl(hu, clamp(s * .9), dark ? .78 : .3)), bg, 3);
    return { bg, ink, accent, accentText: RK.lift(accent, bg, 4.5), pop, soft: SK.mix(ink, bg, .35) };
  };
  /** the same roles on another ground: one of the film's own colours used as the field (accent, pop, ink) */
  RK.on = function (R, field) {
    const bg = R[field] || field, others = [R.ink, R.bg, R.accent, R.pop].filter((c) => c !== bg);
    const ink = RK.best(bg, [R.ink, R.bg, DARK, LIGHT]);
    const hi = others.filter((c) => c !== ink);
    return { ...R, bg, ink, accentText: RK.readsOn(bg, hi, 3), pop: RK.readsOn(bg, hi, 2.2), soft: SK.mix(ink, bg, .3) };
  };
  /** what reads on a colour: the film's ink or its ground, or black or white */
  RK.inkOn = (R, c) => RK.best(c, [R.ink, R.bg, DARK, LIGHT]);

  /* ---------------------------------------------------------------- the frame's safe area (a tall frame keeps
     clear of the app's top bar and its bottom controls; measured in the offer ad) */
  RK.SAFE = { side: 76, top: 240, bottom: 330 };
  RK.box = { x0: -W / 2 + RK.SAFE.side, x1: W / 2 - RK.SAFE.side, y0: -H / 2 + RK.SAFE.top, y1: H / 2 - RK.SAFE.bottom, w: W - 2 * RK.SAFE.side, h: H - RK.SAFE.top - RK.SAFE.bottom };

  /* ---------------------------------------------------------------- poster type */
  const setFont = (wt, size, fam) => { ctx().font = `${wt} ${Math.round(size)}px "${fam}"`; };
  /** RK.once(fn): fn runs the first time it is called (inside draw), and its result is kept: the place for every layout that measures type */
  RK.once = (fn) => { let v, done = false; return () => (done ? v : (done = true, v = fn())); };
  RK.measure = function (s, size, fam, wt) { const c = mctx(); c.save(); setFont(wt, size, fam); const w = c.measureText(s).width; c.restore(); return w; };
  /** the baseline that centres a line's own ink (its real ascent and descent) on y */
  RK.inkBase = function (s, size, fam, wt, y = 0) { const c = mctx(); c.save(); setFont(wt, size, fam); const m = c.measureText(s || 'H'); c.restore(); return y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; };
  /** "Notes that *find* you": the words, each with a weight (the starred ones heavy, the rest light when
   *  o.weights is given) and marked when starred. No phrase on screen ends with a full stop (the owner's
   *  rule): a word's closing full stop is dropped, and the next phrase starts a new line (stop). An
   *  ellipsis, an inner dot (U.S., 2.5), ? and ! stay; o.keepStops keeps them all. */
  const STOP = /^[^.]*[^.\s]\.$/;
  RK.unstop = (s) => String(s || '').split(' ').map((w) => (STOP.test(w.replace(/\*/g, '')) ? w.replace(/\.(\**)$/, '$1') : w)).join(' ');
  function tokens(text, o) {
    let em = false; const up = o.upper ? (s) => s.toUpperCase() : (s) => s, ws = [];
    for (const w of up(String(text || '')).split(/\s+/).filter(Boolean)) {
      const a = w.startsWith('*'); if (a) em = true;
      let bare = w.replace(/\*/g, ''), stop = false;
      if (!o.keepStops && STOP.test(bare)) { bare = bare.slice(0, -1); stop = true; }
      ws.push({ w: bare, em, stop, wt: o.weights ? (em ? o.weights[1] : o.weights[0]) : o.wt });
      if (w.endsWith('*') && (w.length > 1 || !a)) em = false;
    }
    return ws;
  }
  // the room before word k: a space, and when a block mark starts or ends between the two words, the block's padding too,
  // so the block's edge keeps a whole space from the word beside it (it never touches it)
  const gapBefore = (line, i, size, o) => RK.measure(' ', size, o.fam, o.wt) + (o.mark === 'block' && !!line[i].em !== !!line[i - 1].em ? size * .14 : 0);
  const lineW = (line, size, o) => line.reduce((s, k, i) => s + RK.measure(k.w, size, o.fam, k.wt) + k.w.length * size * (o.track || 0) + (i ? gapBefore(line, i, size, o) : 0), 0);
  // a new line where the words run out of room, and after each phrase (a dropped full stop)
  function wrapAt(toks, size, maxW, o) { const lines = [[]]; for (const k of toks) { const cur = lines[lines.length - 1]; if (cur.length && (cur[cur.length - 1].stop || lineW([...cur, k], size, o) > maxW)) lines.push([k]); else cur.push(k); } return lines; }
  const BLOCKS = new Map();
  /**
   * Text set as large as it can go in a column: {size, lines, w, h, ...}.
   * o: fam, wt, maxW (the column), maxLines, max (the largest size), lh (line height, .98), track (em,
   * e.g. -.03), upper, weights ([light, heavy]: a line in two weights, the starred words heavy),
   * mark ('block' when the marked words will sit on blocks: the lines are set further apart for them).
   * It prefers fewer lines: a line is broken only when breaking makes the type at least 1.25 times
   * larger (the offer ad's rule), so short words stay on one big line.
   */
  RK.block = function (text, o) {
    o = { lh: o.mark === 'block' ? 1.24 : .98, track: 0, maxLines: 3, ...o }; // words on blocks need the room between lines the blocks take
    const key = JSON.stringify([text, o]); if (BLOCKS.has(key)) return BLOCKS.get(key);
    const toks = tokens(text, o), fit = (n) => {
      let size = o.max, lines;
      for (let k = 0; k < 90; k++, size *= .97) { lines = wrapAt(toks, size, o.maxW, o); if (lines.length <= n && lines.every((l) => lineW(l, size, o) <= o.maxW)) break; }
      return { size, lines };
    };
    let best = fit(1);
    for (let n = 2; n <= o.maxLines; n++) { const f = fit(n); if (f.size >= best.size * 1.25) best = f; }
    const b = { ...o, size: best.size, lines: best.lines, w: Math.max(...best.lines.map((l) => lineW(l, best.size, o))), h: best.lines.length * best.size * o.lh };
    BLOCKS.set(key, b); return b;
  };
  /** a block's letters placed, the block's middle on y: [{ch, x, y, w, em, wt, line, word, i}];
   *  align 'left' (x is the left edge), 'center' or 'right' (x is the right edge) */
  RK.place = function (b, x, y, align = 'left') {
    const out = [], lh = b.size * b.lh; let i = 0, wd = 0;
    b.lines.forEach((line, li) => {
      const lw = lineW(line, b.size, b);
      let px = align === 'left' ? x : align === 'right' ? x - lw : x - lw / 2;
      const base = RK.inkBase('H', b.size, b.fam, b.wt, y + (li - (b.lines.length - 1) / 2) * lh);
      line.forEach((k, wi) => { if (wi) px += gapBefore(line, wi, b.size, b); for (const ch of k.w) { const cw = RK.measure(ch, b.size, b.fam, k.wt); out.push({ ch, x: px, y: base, w: cw, em: k.em, wt: k.wt, line: li, word: wd, i: i++ }); px += cw + b.size * (b.track || 0); } wd++; });
    });
    return out;
  };
  /**
   * Draws a block. o: t0 (when it starts), col, em (the marked words' colour), align, how:
   *   'letters' - each letter rises out of a mask, one after another (the default);
   *   'words'   - word by word, each rising a little;
   *   'slide'   - each line slides in whole from past the frame's right edge (the offer ad's subline);
   *   'none'    - just there.
   * out (when it leaves: it rises out of its mask), mark ('colour' | 'block'), markCol, markInk.
   */
  RK.text = function (b, x, y, t, o = {}) {
    const c = ctx(), t0 = o.t0 ?? 0; if (t < t0) return;
    const P = RK.place(b, x, y, o.align), n = P.length || 1, lh = b.size * b.lh, how = o.how || 'letters';
    const leave = o.out != null ? RK.io(RK.seg(t, o.out, .3)) : 0; if (leave >= 1) return;
    const mu = RK.io(RK.seg(t, t0 + RK.BEAT, .35));
    // leaving, each letter rises out of its own mask, one after another; a highlight block and its words rise out of the block's box together
    const rise = (i) => RK.in(clamp(leave * 1.25 - i * .25 / n)) * lh * 1.45;
    const runs = [], runOf = new Map();
    if (o.mark === 'block') {
      for (const p of P) { if (!p.em) continue; const r = runs[runs.length - 1]; if (r && r.line === p.line && p.i === r.last + 1) { r.x1 = p.x + p.w; r.last = p.i; } else runs.push({ line: p.line, x0: p.x, x1: p.x + p.w, y: p.y, first: p.i, last: p.i }); runOf.set(p.i, runs[runs.length - 1]); }
      // each block is centred on its words' own ink (capitals have no descenders: the block must not sit high), the same padding all round
      const pad = b.size * .14;
      for (const r of runs) {
        const str = P.filter((p) => p.i >= r.first && p.i <= r.last).map((p) => p.ch).join('');
        setFont(b.wt, b.size, b.fam); const m = c.measureText(str || 'H'), asc = m.actualBoundingBoxAscent, desc = Math.max(0, m.actualBoundingBoxDescent);
        r.box = { x: r.x0 - pad, y: r.y - asc - pad, w: r.x1 - r.x0 + 2 * pad, h: asc + desc + 2 * pad };
        if (mu <= 0) continue;
        c.save(); c.beginPath(); c.rect(r.box.x, r.box.y, r.box.w, r.box.h); c.clip();
        c.fillStyle = o.markCol; c.fillRect(r.box.x, r.box.y - rise(r.first), r.box.w * mu, r.box.h); c.restore();
        rec('mark', r.box, { size: b.size, settled: mu >= 1 });
      }
    }
    if (P.length) { const xs = P.map((p) => p.x), xe = P.map((p) => p.x + p.w), top = P[0].y - b.size * .74, bot = P[P.length - 1].y + b.size * .2;
      const done = how === 'none' || t >= t0 + (how === 'letters' ? n * Math.min(.028, .4 / n) + .5 : how === 'words' ? 1.2 : .7);
      rec('text', { x: Math.min(...xs), y: top, w: Math.max(...xe) - Math.min(...xs), h: bot - top }, { size: b.size, settled: done && !leave, label: P.map((p) => p.ch).join('').slice(0, 18) }); }
    c.save(); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    const st = Math.min(.028, .4 / n), words = Math.max(1, P.length ? P[P.length - 1].word + 1 : 1);
    for (const p of P) {
      let a = 0, dx = 0;
      if (how === 'letters') a = 1 - RK.out(RK.seg(t, t0 + p.i * st, .5));
      else if (how === 'words') a = (1 - RK.out(RK.seg(t, t0 + p.word * Math.min(.12, .9 / words), .45))) * .45;
      else if (how === 'slide') dx = (1 - RK.out(RK.seg(t, t0 + p.line * .16, .45))) * (W / 2 - x + W * .2);
      if (a >= 1) continue;
      c.save();
      const run = runOf.get(p.i), onBlock = run && mu > .5, up = onBlock ? rise(run.first) : rise(p.i);
      if (onBlock && leave > 0) { c.beginPath(); c.rect(run.box.x, run.box.y, run.box.w, run.box.h); c.clip(); }
      else if (how === 'letters' || how === 'words' || leave > 0) { c.beginPath(); c.rect(p.x - b.size * .3, p.y - lh * 1.05, p.w + b.size * .6, lh * 1.32); c.clip(); }
      if (how === 'words') c.globalAlpha *= clamp((1 - a / .45) * 2);
      setFont(p.wt, b.size, b.fam);
      c.fillStyle = p.em ? (o.mark === 'block' && mu > .5 ? o.markInk : o.em ?? o.col) : o.col;
      c.fillText(p.ch, p.x + dx, p.y + a * b.size * 1.15 - up); c.restore();
    }
    c.restore();
  };
  /** a figure ("3x", "40 s", "12,000") counted up from zero: fast, then settling; anything round the number stays */
  RK.count = function (figure, u) {
    const m = String(figure).match(/^(\D*)([\d.,]+)(.*)$/); if (!m) return figure;
    const num = +m[2].replace(/,/g, ''), dec = (m[2].split('.')[1] || '').length;
    let s = (num * RK.out(u)).toFixed(dec); if (m[2].includes(',')) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return m[1] + s + m[3];
  };

  /* ---------------------------------------------------------------- shapes, and one turning into another */
  /** points round a rounded box centred on (x, y) */
  /* Smooth corners. A rounded box or a circle keeps what it really is (pts.box / pts.round), and RK.fill
     and RK.clipTo draw it with true arcs, so its corners are smooth at any size. Its points (for a
     morph, the spacing check, or your own drawing) are spaced by the curve: at least 12 to a corner,
     and about one every 4 px of arc, never a few long cuts across a corner. */
  const arcN = (r, turn) => Math.max(12, Math.ceil(r * turn / 4));
  const tag = (pts, k, v) => Object.defineProperty(pts, k, { value: v, enumerable: false });
  RK.rr = function (x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2)); const pts = [], x0 = x - w / 2, y0 = y - h / 2, x1 = x + w / 2, y1 = y + h / 2;
    const edge = (ax, ay, bx, by) => { const m = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 40)); for (let k = 0; k < m; k++) pts.push([RK.lerp(ax, bx, k / m), RK.lerp(ay, by, k / m)]); };
    const arc = (cx, cy, a0) => { if (r <= 0) return; const m = arcN(r, PI / 2); for (let k = 0; k < m; k++) { const a = a0 + PI / 2 * k / m; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
    edge(x0 + r, y0, x1 - r, y0); arc(x1 - r, y0 + r, -PI / 2);
    edge(x1, y0 + r, x1, y1 - r); arc(x1 - r, y1 - r, 0);
    edge(x1 - r, y1, x0 + r, y1); arc(x0 + r, y1 - r, PI / 2);
    edge(x0, y1 - r, x0, y0 + r); arc(x0 + r, y0 + r, PI);
    return tag(pts, 'box', { x, y, w, h, r });
  };
  /** points round a circle (one about every 4 px), drawn as a true circle */
  RK.circle = (x, y, r) => { const n = Math.max(48, arcN(r, TAU)); return tag(Array.from({ length: n }, (_, k) => [x + r * Math.cos(TAU * k / n - PI * .75), y + r * Math.sin(TAU * k / n - PI * .75)]), 'round', { x, y, r }); };
  /** points round any closed outline the film gives, [[x, y], ...]. Curves in your own outline need
   *  points close together (about every 4 px along a curve); the spacing check marks a faceted one. */
  RK.poly = (pts) => pts;
  const perim = (q) => q.reduce((s, p, i) => s + Math.hypot(q[(i + 1) % q.length][0] - p[0], q[(i + 1) % q.length][1] - p[1]), 0);
  /** one outline turning into another, u 0..1 (the points matched so nothing twists).
   *  Before and after the change it is exactly a and b (smooth); two boxes, or two circles, change as
   *  boxes or circles (smooth all the way); any other pair gets points close enough for its size. */
  RK.morph = function (a, b, u) {
    u = clamp(u); if (u <= 0) return a; if (u >= 1) return b;
    const bx = (q) => q.box || (q.round && { x: q.round.x, y: q.round.y, w: 2 * q.round.r, h: 2 * q.round.r, r: q.round.r });
    if (bx(a) && bx(b)) return RK.boxTween(bx(a), bx(b), u);
    const n = Math.round(clamp((Math.max(perim(a), perim(b)) / 5 - 96) / 624) * 624 + 96);
    return SK.morph(a, b, u, { n });
  };
  const trace = (c, pts) => {
    if (pts.box) { const B = pts.box; SK.rrPath(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h, B.r); return; }
    if (pts.round) { c.beginPath(); c.arc(pts.round.x, pts.round.y, pts.round.r, 0, TAU); return; }
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
  };
  /** fills an outline: flat, no edge */
  /** o.label (its name in the spacing check), o.mayTouch (true: its job is to touch words, a cursor
   *  clicking one or a hand pointing at it; the edge rule still holds; say why in notes.md) */
  RK.fill = function (pts, col, o = {}) { const c = ctx(); trace(c, pts); c.fillStyle = col; c.fill(); recShape(pts, o.label, o.mayTouch); };
  /** a rounded box turning into another (x, y, w, h, r each eased): cleaner than RK.morph when both are boxes */
  RK.boxTween = (a, b, u) => { const k = clamp(u), L = (p, q) => RK.lerp(p, q, k); return RK.rr(L(a.x, b.x), L(a.y, b.y), L(a.w, b.w), L(a.h, b.h), L(a.r ?? 0, b.r ?? 0)); };
  /** marks a shape drawn some other way (your own path, a picture, a phone) for the spacing check: its outline points */
  RK.shape = (pts, label, mayTouch) => recShape(pts, label, mayTouch);
  /** clips what fn draws to an outline */
  RK.clipTo = function (pts, fn) { const c = ctx(); c.save(); trace(c, pts); c.clip(); fn(); c.restore(); };

  /* ---------------------------------------------------------------- cuts: drawA and drawB each draw a whole scene */
  /**
   * RK.cut(kind, u, drawA, drawB, o), u 0..1 across the cut (about .4 s, landing on a downbeat).
   *   'push'     - the old scene leaves, the new one follows it in (o.dir: 'up' | 'down' | 'left' | 'right');
   *   'slice'    - the frame in bands (o.n, 4), each pushing the old scene out from alternate sides;
   *   'wipe'     - a slanted edge sweeps down the frame (o.angle);
   *   'flap'     - a split-flap turn: the old top half folds down, then the new bottom half;
   *   'iris'     - the new scene opens in a circle from a point (o.x, o.y: where the object is);
   *   'dissolve' - one into the other.
   * A cut that the object carries across (it keeps going, changing shape) needs no cut at all: draw
   * the new scene's ground under it.
   */
  RK.cut = function (kind, u, A, B, o = {}) {
    const c = ctx(), v = RK.io(u); AUD.cut = true; // nothing is checked mid-cut
    if (kind === 'push') { const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[o.dir || 'up']; c.save(); c.translate(d[0] * v * W, d[1] * v * H); A(); c.restore(); c.save(); c.translate(-d[0] * (1 - v) * W, -d[1] * (1 - v) * H); B(); c.restore(); return; }
    if (kind === 'slice') { // each band pushes the old scene out as the new one comes in; bands a little apart in time, none left behind
      const n = o.n || 4, bh = H / n;
      for (let k = 0; k < n; k++) { const w = RK.io(RK.seg(u, k * .05, .85)), s = k % 2 ? -1 : 1;
        c.save(); c.beginPath(); c.rect(-W / 2, -H / 2 + k * bh, W, bh + 1); c.clip();
        c.save(); c.translate(-w * W * s, 0); A(); c.restore();
        if (w > 0) { c.translate((1 - w) * W * s, 0); B(); } c.restore(); }
      return; }
    if (kind === 'wipe') { A(); const th = o.angle ?? -.35, L = Math.hypot(W, H), p = RK.lerp(-L * .6, L * .6, v); c.save(); c.rotate(th); c.beginPath(); c.rect(-L, -L, 2 * L, p + L); c.rotate(-th); c.clip(); B(); c.restore(); return; }
    if (kind === 'flap') { const half = (top, fn, sy) => { c.save(); c.beginPath(); c.rect(-W / 2, top ? -H / 2 : 0, W, H / 2); c.clip(); c.scale(1, sy); fn(); c.restore(); }; half(true, B, 1); half(false, A, 1); if (v < .5) half(true, A, 1 - v * 2); else half(false, B, v * 2 - 1); return; }
    if (kind === 'iris') { A(); const r = RK.out(u) * Math.hypot(W, H) * .75; c.save(); c.beginPath(); c.arc(o.x || 0, o.y || 0, Math.max(1, r), 0, TAU); c.clip(); B(); c.restore(); return; }
    A(); c.save(); c.globalAlpha *= v; B(); c.restore(); // dissolve
  };

  /* ---------------------------------------------------------------- pictures */
  /** a picture cropped to fill a box (top-left x, y); pan 0..1 moves along the side that is cut; zoom >= 1 */
  RK.cover = function (name, x, y, w, h, o = {}) {
    const im = SK.IMG[name], c = ctx(); if (!im) return;
    const z = o.zoom ?? 1, k = Math.max(w / im.width, h / im.height) * z, iw = im.width * k, ih = im.height * k, pan = o.pan ?? .5;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(im, x - (iw - w) * (iw > w ? pan : .5), y - (ih - h) * (ih > h ? pan : .5), iw, ih); c.restore();
  };
  /** a picture is never still: a slow zoom over the whole film (the offer ad's photo breathes) */
  RK.breathe = (t, dur = 10, amount = .05) => 1 + amount * RK.io(t / dur);
  /**
   * A measured scrim: how strong a veil words need over a picture to read. The picture as drawn by
   * draw() (into a small offscreen copy of the frame) is sampled under the text box; the veil is only as
   * strong as it takes for the 94th-percentile worst pixel to reach ratio, with light words on a dark veil
   * or dark words on a light one, whichever needs less. Measure once (not every frame).
   * -> {ink, veil, a}: fill the box (or the frame's edge) with veil at alpha a, then write in ink.
   */
  RK.scrim = function (draw, box, R, ratio = 4.8) {
    const k = 256 / Math.max(W, H), cw = Math.round(W * k), ch = Math.round(H * k), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const g = cv.getContext('2d', { willReadFrequently: true }); g.scale(k, k); g.translate(W / 2, H / 2); draw(g);
    const d = g.getImageData(0, 0, cw, ch).data, px = [];
    const x0 = clamp(Math.floor((box.x + W / 2) * k), 0, cw - 1), x1 = clamp(Math.ceil((box.x + box.w + W / 2) * k), x0 + 1, cw), y0 = clamp(Math.floor((box.y + H / 2) * k), 0, ch - 1), y1 = clamp(Math.ceil((box.y + box.h + H / 2) * k), y0 + 1, ch);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * cw + x) * 4; px.push([d[i], d[i + 1], d[i + 2]]); }
    const lum = (r, gg, b) => { const v = [r, gg, b].map((c) => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const light = RK.isDark(R.ink) ? R.bg : R.ink, darkInk = RK.isDark(R.ink) ? R.ink : R.bg;
    const veilD = SK.mix(R.bg, DARK, RK.isDark(R.bg) ? .3 : .75), veilL = SK.mix(R.bg, LIGHT, RK.isDark(R.bg) ? .9 : .5);
    const L = (c) => { const [r, gg, b] = rgb(c); return lum(r, gg, b); };
    const pct = (a, v, q) => { const vv = rgb(v), s = px.map(([r, gg, b]) => lum(r * (1 - a) + vv[0] * a, gg * (1 - a) + vv[1] * a, b * (1 - a) + vv[2] * a)).sort((p, q2) => p - q2); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; };
    const wantHi = (L(light) + .05) / ratio - .05, wantLo = (L(darkInk) + .05) * ratio - .05;
    let aL = .92, aD = .92;
    for (let a = 0; a <= .92; a += .02) if (pct(a, veilD, .94) <= wantHi) { aL = a; break; }
    for (let a = 0; a <= .92; a += .02) if (pct(a, veilL, .06) >= wantLo) { aD = a; break; }
    return aD < aL - .15 ? { ink: darkInk, veil: veilL, a: Math.max(.08, aD) } : { ink: light, veil: veilD, a: Math.max(.14, aL) };
  };

  /* ---------------------------------------------------------------- the logo: the real picture, never redrawn */
  /** the logo for this ground: 'logo_dark' (a version made for dark grounds) when there is one and the ground is dark */
  RK.logoFor = (bg) => (RK.isDark(bg) && SK.IMG.logo_dark ? 'logo_dark' : 'logo');
  /** the logo fitted inside w x h, centred on (x, y); -> {w, h} as drawn */
  RK.logo = function (x, y, w, h, o = {}) {
    const name = o.name || 'logo', im = SK.IMG[name]; if (!im) return { w: 0, h: 0 };
    const k = Math.min(w / im.width, h / im.height), iw = im.width * k, ih = im.height * k;
    SK.image(name, x, y, iw, ih, { alpha: o.alpha ?? 1 }); rec('logo', { x: x - iw / 2, y: y - ih / 2, w: iw, h: ih }, { settled: true, label: 'logo' }); return { w: iw, h: ih };
  };

  /* ---------------------------------------------------------------- a button: a flat pill that pops in and can be pressed */
  RK.button = function (label, x, y, t, o = {}) {
    const c = ctx(), t0 = o.t0 ?? 0; if (t < t0) return;
    if (!o.keepStops) label = RK.unstop(label); // a button's words end without a full stop too
    const size = o.size ?? 88, w = Math.max(RK.measure(label, size, o.fam, o.wt ?? 700) + size * 1.9, o.minW ?? RK.box.w * .7), h = size * 2.1, p = RK.spring(RK.seg(t, t0, .6)), press = o.press != null ? RK.bump(t, o.press, .2) : 0, s = (.82 + .18 * p) * (1 - .05 * press);
    const cx = o.align === 'left' ? x + w / 2 : x;
    c.save(); c.globalAlpha *= clamp(p * 3); c.translate(cx, y + press * 6); c.scale(s, s);
    SK.rrPath(-w / 2, -h / 2, w, h, h / 2); c.fillStyle = o.fill; c.fill();
    setFont(o.wt ?? 700, size, o.fam); c.fillStyle = o.ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(label, 0, RK.inkBase(label, size, o.fam, o.wt ?? 700)); c.restore();
    rec('button', { x: cx - w / 2, y: y - h / 2, w, h }, { settled: p >= .99, label });
    return { w, h };
  };


  /* ---------------------------------------------------------------- the spacing check
     Everything RK draws is recorded for the frame, in frame coordinates. Each frame, once its moves have
     settled and outside a cut, these rules are checked:
     - edges: a thing is either inside by the margin (RK.SAFE.side) or runs off clearly (at least an
       eighth of its size past the edge), never touching or nearly touching it;
     - words keep inside RK.box;
     - words and shapes keep apart, by at least 0.4 of the type's size (40 px at least), unless the words
       sit on the shape as its label: inside it, with room on every side;
     - two blocks of words keep apart, by at least 0.25 of the larger size.
     The render's audit sheet (./render.sh writes review/audit-sheet.png) draws a red box and a label on
     every rule a frame breaks. RK.audit(t) returns them as text. */
  const AUD = { items: [], cut: false, base: null };
  function frameBox(box) {
    const c = ctx(), m = AUD.base ? AUD.base.multiply(c.getTransform()) : c.getTransform();
    const pts = [[box.x, box.y], [box.x + box.w, box.y], [box.x, box.y + box.h], [box.x + box.w, box.y + box.h]].map(([x, y]) => { const q = m.transformPoint(new DOMPoint(x, y)); return [q.x, q.y]; });
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  }
  function rec(kind, box, o = {}) { if (!AUD.on || ctx().globalAlpha < .6) return; AUD.items.push({ kind, ...frameBox(box), ...o }); }
  function recShape(pts, label, mayTouch) {
    if (!AUD.on || ctx().globalAlpha < .6 || !pts.length) return;
    const c = ctx(), m = AUD.base ? AUD.base.multiply(c.getTransform()) : c.getTransform(), q = pts.map(([x, y]) => { const p = m.transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; });
    const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
    AUD.items.push({ kind: 'shape', pts: q, x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), settled: true, label: label || 'shape', mayTouch: !!mayTouch });
  }
  const inPoly = (x, y, P) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) k = !k; } return k; };
  const rectDist = (r, x, y) => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h));
  RK.audit = function () {
    const out = [], X0 = -W / 2, X1 = W / 2, Y0 = -H / 2, Y1 = H / 2, M = RK.SAFE.side;
    const items = AUD.items.filter((i) => i.settled), shapes = items.filter((i) => i.kind === 'shape' && i.w < W * 2 && i.h < H * 2);
    for (const s of shapes) { // edges
      if (s.w >= W * .98 && s.h >= H * .98) continue; // a field, not a thing
      const near = (d, size) => d > -size / 8 && d < M; // d: how far inside the edge (negative: past it)
      const sides = [['left', s.x - X0, s.w], ['right', X1 - (s.x + s.w), s.w], ['top', s.y - Y0, s.h], ['bottom', Y1 - (s.y + s.h), s.h]];
      for (const [side, d, size] of sides) if (!(side === 'left' || side === 'right' ? s.w >= W * .98 : s.h >= H * .98) && near(d, size)) out.push({ box: s, msg: `${s.label} is ${d >= 0 ? Math.round(d) + ' px from' : Math.round(-d) + ' px past'} the ${side} edge: keep it ${M} px in, or run it off by ${Math.round(size / 8)} px or more` });
    }
    const words = items.filter((i) => i.kind === 'text' || i.kind === 'button' || i.kind === 'logo');
    for (const w of words) {
      const b = RK.box;
      if (w.kind !== 'logo' && (w.x < b.x0 - 2 || w.x + w.w > b.x1 + 2 || w.y < b.y0 - 2 || w.y + w.h > b.y1 + 2)) out.push({ box: w, msg: `"${w.label}" is outside the safe area` });
      const gap = Math.max(40, .4 * (w.size || 100));
      for (const s of shapes) {
        if ((s.w >= W * .98 && s.h >= H * .98) || s.mayTouch) continue;
        const corners = [[w.x, w.y], [w.x + w.w, w.y], [w.x, w.y + w.h], [w.x + w.w, w.y + w.h]], inside = corners.filter(([x, y]) => inPoly(x, y, s.pts)).length;
        const pad = .3 * (w.size || 60), on = inside === 4 && [[w.x - pad, w.y - pad * .6], [w.x + w.w + pad, w.y - pad * .6], [w.x - pad, w.y + w.h + pad * .6], [w.x + w.w + pad, w.y + w.h + pad * .6]].every(([x, y]) => inPoly(x, y, s.pts));
        if (on) continue; // the words sit on the shape, with room round them
        let d = Math.min(...s.pts.map(([x, y]) => rectDist(w, x, y)));
        if (inside || s.pts.some(([x, y]) => rectDist(w, x, y) === 0)) d = 0;
        if (inside === 4) { out.push({ box: w, msg: `"${w.label}" sits on ${s.label} without room round it (${Math.round(pad)} px each side)` }); continue; }
        if (d < gap) out.push({ box: w, msg: `"${w.label}" ${d === 0 ? 'overlaps' : 'is ' + Math.round(d) + ' px from'} ${s.label}: keep ${Math.round(gap)} px apart, or put the words on it` });
      }
    }
    const texts = items.filter((i) => i.kind === 'text');
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j], gap = .25 * Math.max(a.size, b.size), dx = Math.max(a.x - b.x - b.w, b.x - a.x - a.w, 0), dy = Math.max(a.y - b.y - b.h, b.y - a.y - a.h, 0);
      if (Math.hypot(dx, dy) < gap) out.push({ box: b, msg: `"${a.label}" and "${b.label}" are too close: keep ${Math.round(gap)} px apart` });
    }
    for (const sh of shapes) { // a curve drawn with too few points shows its cuts: a corner turning a little at a time over long sides
      const q = sh.pts || []; if (q.length < 6) continue; let cuts = 0;
      for (let i = 0; i < q.length; i++) { const p = q[(i - 1 + q.length) % q.length], m = q[i], nx = q[(i + 1) % q.length];
        const l1 = Math.hypot(m[0] - p[0], m[1] - p[1]), l2 = Math.hypot(nx[0] - m[0], nx[1] - m[1]); if (l1 < 14 || l2 < 14) continue;
        const turn = Math.abs(Math.atan2((m[0] - p[0]) * (nx[1] - m[1]) - (m[1] - p[1]) * (nx[0] - m[0]), (m[0] - p[0]) * (nx[0] - m[0]) + (m[1] - p[1]) * (nx[1] - m[1]))) * 180 / PI;
        if (turn > 6 && turn < 50) cuts++; }
      if (cuts >= 2) out.push({ box: sh, msg: `${sh.label}'s curves show their cuts (${cuts} corners): draw it with RK.rr / RK.circle, or put its curve's points about 4 px apart` });
    }
    for (const b of items.filter((i) => i.kind === 'button')) if (b.w < RK.box.w * .68 || b.h < 150) out.push({ box: b, msg: `the "${b.label}" button is small (${Math.round(b.w)} x ${Math.round(b.h)} px): make it at least ${Math.round(RK.box.w * .7)} px wide and 150 px tall` });
    return out;
  };
  // every frame: start a fresh record; at the end, when the audit is on, draw what breaks a rule
  const film = SK.film;
  SK.film = function (o) {
    const draw = o.draw;
    return film({ ...o, draw(t) {
      AUD.on = !!(SK.DATA && SK.DATA.audit); AUD.items = []; AUD.cut = false;
      const c = ctx(); AUD.base = c.getTransform().inverse();
      draw(t);
      if (!AUD.on) return;
      const bad = AUD.cut ? [] : RK.audit();
      if (!AUD.cut && t >= .45 && t <= 1.2 && !AUD.items.some((i) => i.kind === 'text')) bad.push({ box: { x: -W / 2 + 6, y: -H / 2 + 6, w: W - 12, h: H - 12 }, msg: `no words on screen at ${t.toFixed(1)} s: the hook's first words are readable by 0.4 s` });
      c.save(); c.setTransform(AUD.base.inverse());
      c.lineWidth = 6; c.strokeStyle = '#ff1f3d'; c.fillStyle = '#ff1f3d'; c.font = '700 46px sans-serif'; c.textBaseline = 'top';
      bad.forEach((b, i) => { c.strokeRect(b.box.x, b.box.y, b.box.w, b.box.h); });
      const lines = AUD.cut ? ['(mid-cut: not checked)'] : bad.length ? bad.map((b, i) => `${i + 1}. ${b.msg}`) : ['spacing: all clear'];
      c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(-W / 2, -H / 2, W, 24 + lines.length * 112);
      c.fillStyle = bad.length ? '#ff1f3d' : '#118844';
      lines.forEach((l, i) => { const words = l.split(' '); let ln = '', y = -H / 2 + 14 + i * 112; const rows = []; for (const w of words) { if (c.measureText(ln + w).width > W - 40) { rows.push(ln); ln = ''; } ln += w + ' '; } rows.push(ln); rows.slice(0, 2).forEach((r, k) => c.fillText(r, -W / 2 + 20, y + k * 52)); });
      c.restore();
    } });
  };

  /* ---------------------------------------------------------------- sound: music from the clock, effects from a list of moments */
  const NOTE = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const nm = (m) => NOTE[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1), gf = (x) => String(+x.toPrecision(6));
  const GROOVES = {
    four: { kick: 'x...x...x...x...', clap: '....x.......x...', hat: '..x...x...x...x.' },
    half: { kick: 'x.......x.......', snare: '........x.......', hat: 'o.o.o.o.o.o.o.o.', shaker: '.o.o.o.o.o.o.o.o' },
    broken: { kick: 'x..x..x...x.....', clap: '....x.......x...', hat: 'xoxoxoxoxoxoxoxo' },
  };
  /** the sounds an effect name stands for (a moment's kind -> the studio's sound effects) */
  const FX = {
    whoosh: [['whoosh', -18, { sec: .42, f0: 300, f1: 2600, peak: .6 }]], swoosh: [['swoosh_soft', -20, { sec: .35 }]],
    pop: [['pop', -17]], land: [['thunk', -16, { sec: .3 }]], hit: [['thunk', -14, { sec: .35 }], ['boom', -20, { sec: .6 }]],
    click: [['click', -18, { sec: .012, lo: 900, hi: 4200 }]], tick: [['tick', -25]], type: [['keys', -26, { sec: .4, rate: 22 }]],
    flap: [['click', -22, { sec: .01, lo: 700, hi: 3000 }], ['click', -24, { sec: .01, lo: 700, hi: 3000 }, .05], ['thunk', -21, { sec: .22 }, .12]],
    shine: [['shimmer', -24, { sec: 1, f0: 600, f1: 5200 }]], chime: [['chime', -26]], press: [['thunk', -17, { sec: .2 }], ['click', -19, { sec: .012, lo: 900, hi: 3600 }, .2]],
    flood: [['whoosh', -16, { sec: .5, f0: 200, f1: 2800, peak: .8 }, -.3], ['boom', -18, { sec: .7 }]],
  };
  /**
   * The film's sound, for SK.film({sound: RK.sound({...})}).
   * o: accent (its hue picks the key), dark (minor on a dark film, major on a light one), groove ('four' |
   * 'half' | 'broken'), quiet ([bar numbers 0..4] where the drums drop to a pulse, e.g. the turn), cues
   * ([[t, kind]...] every moment that moves: kind is one of whoosh, swoosh, pop, land, hit, click, tick,
   * type, flap, shine, chime, press, flood). A cue at a move's own time, written from the same numbers the
   * drawing uses, so the sound can never drift from the picture.
   */
  RK.sound = function (o) {
    const ROOT = Math.round(RK.hsl(o.accent)[0] / 30) % 12, MINOR = !!o.dark, base = 48 + ROOT, quiet = new Set(o.quiet || [3]);
    const PROG = MINOR ? [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]] : [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]];
    const G = GROOVES[o.groove] || GROOVES.four;
    return {
      score() {
        const keys = [], bass = [], pad = [], lead = [], events = [];
        for (let b = 0; b < 5; b++) {
          const ch = PROG[b % 4], b0 = b * 4, q = quiet.has(b);
          pad.push(`${gf(b0)} ${ch.map((n) => nm(base + n)).join('+')} 4 ${q ? .42 : .3}`);
          if (!q) for (const k of [0, 1.5, 2.5, 3.5]) bass.push(`${gf(b0 + k)} ${nm(base - 12 + ch[0])} .42 ${k ? .5 : .62}`);
          if (!q && b < 4) for (const k of [.5, 1.5, 2.5, 3.5]) keys.push(`${gf(b0 + k)} ${ch.map((n) => nm(base + 12 + n)).join('+')} .28 .3`);
          events.push({ type: 'drums', from: b0, bars: 1, steps: 16, vel: .8, kit: q ? { kick: 'x...............', hat: 'oooooooooooooooo' } : b === 4 ? { kick: 'X...x...x.......', clap: '....x...........' } : G, gains: { kick: 1.1, snare: .4, clap: .42, hat: .22, shaker: .18 } });
        }
        const sc = MINOR ? [0, 3, 5, 7, 10, 12] : [0, 2, 4, 7, 9, 12];
        [[16, 4], [16.5, 2], [17, 3], [18, 5], [18.5, 4]].forEach(([at, d]) => lead.push(`${gf(at)} ${nm(base + 12 + sc[d])} .45 .5`));
        lead.push(`16 ${PROG[0].map((n) => nm(base + 12 + n)).join('+')} 3.8 .42`);
        events.unshift({ inst: 'electric_bass_finger', vel: .8, notes: bass.join('; '), humanize: false }, { inst: 'electric_piano_1', vel: .7, notes: keys.join('; ') }, { inst: 'pad_7_halo', vel: .6, notes: pad.join('; ') }, { inst: 'marimba', vel: .55, notes: lead.join('; ') });
        return { bpm: RK.BPM, drum_gain: .55, instruments: { electric_bass_finger: { g: .5, pan: 0, send: .05 }, electric_piano_1: { g: .26, pan: -.2, send: .3 }, pad_7_halo: { g: .22, pan: 0, send: .5, soft_attack: true }, marimba: { g: .3, pan: .2, send: .3 } }, events };
      },
      sfx() {
        const q = [];
        for (const [t, kind] of o.cues || []) for (const [fx, db, args, dt] of FX[kind] || []) { const e = { t: +(t + (dt || 0)).toFixed(3), fx, db }; if (args) e.args = args; q.push(e); }
        return q.filter((e) => e.t >= 0 && e.t < 10).sort((a, b) => a.t - b.t);
      },
    };
  };
})();
