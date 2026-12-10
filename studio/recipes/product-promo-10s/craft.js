/* Recipe kit: the tools of KitCut's ad templates, for a film Claude writes (window.RK).

   These are tools only. Nothing here chooses a layout, a shape, a colour or an object; recipe.md
   says how to use them, and each film's own film.js decides what is drawn, from its content.

   It holds:
   - the clock;
   - the eases;
   - colour roles and contrast;
   - poster type (fitting, wrapping; arrivals: rise, drop, words, slide, roll, flap, fix, stamp);
   - shapes and their morph;
   - the cuts (rare: the ad templates change the ground without them);
   - life (idle motion, kicks, hops, anticipation, waves, steps, zoom, throw and land);
   - a flip;
   - the ground growing from a shape, a sheet, a band;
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
    // words keep the case they are written in: never set in capitals (the owner's rule), and no option sets them so
    let em = false; const ws = [];
    for (const w of String(text || '').split(/\s+/).filter(Boolean)) {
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
   * e.g. -.03), weights ([light, heavy]: a line in two weights, the starred words heavy),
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
  // random glyphs for the rolling and flapping type: the same class as the letter they stand in for
  const POOL = { U: 'ABCDEFGHJKLMNPRSTUWXYZ', L: 'abcdefghkmnoprstuwxyz', D: '0123456789' };
  const pick = (ch, k, seed) => { const pool = /\d/.test(ch) ? POOL.D : ch !== ch.toLowerCase() ? POOL.U : ch !== ch.toUpperCase() ? POOL.L : null; return pool ? pool[Math.floor(SK.rnd(seed + k * 7.77) * pool.length)] : ch; };
  const hashOf = (s) => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 100003; return h; };
  /**
   * Draws a block. o: t0 (when it starts), col, em (the marked words' colour), align, how (how it arrives):
   *   'rise' or 'letters' - each letter rises out of a mask, one after another (the templates' default);
   *   'drop'    - each letter drops into place from above its mask;
   *   'words'   - word by word, each rising a little;
   *   'slide'   - each line slides in whole from past the frame's edge, o.from 'right' (default) | 'left' | 'top' | 'bottom';
   *   'roll'    - a figure's digits roll up into place like an odometer (the cafe ad's hour); its letters rise;
   *   'flap'    - each letter sits on its own split-flap tile and flaps through a few others before it lands, a
   *               wave across the line (the split-flap board); o.tile: the tiles' colour (it must read under the words);
   *               set the block with letter-spacing (RK.block track .2 or so) so each letter has room on its tile;
   *   'fix'     - the word arrives broken (letters tilted, out of place) and each letter springs home (the service ad);
   *               o.mess: the seconds it shows broken first (.35);
   *   'stamp'   - the whole block lands at once, big to its size, with a small turn that settles (the shop ad's sticker);
   *   'none'    - just there.
   * out (when it leaves) and outHow (how): 'rise' (out of its mask, upward: the default) | 'drop' (down out
   * of its mask) | 'slide' (the whole block away, o.to 'left' (default) | 'right' | 'top' | 'bottom').
   * mark ('colour' | 'block'), markCol, markInk. Words drawn inside your own transform (on the object,
   * turning or flipping with it) are checked where they really are.
   */
  RK.text = function (b, x, y, t, o = {}) {
    const c = ctx(), t0 = o.t0 ?? 0; if (t < t0) return;
    const P = RK.place(b, x, y, o.align), n = P.length || 1, lh = b.size * b.lh, how = o.how === 'rise' || !o.how ? 'letters' : o.how, outHow = o.outHow || 'rise';
    const leave = o.out != null ? RK.io(RK.seg(t, o.out, .3)) : 0; if (leave >= 1) return;
    const st = Math.min(.028, .4 / n), words = Math.max(1, P.length ? P[P.length - 1].word + 1 : 1), mess = o.mess ?? .35, fixSt = Math.min(.03, .5 / n);
    const dur = { letters: n * st + .5, drop: n * st + .5, words: 1.2, slide: .7, roll: n * st * 1.2 + .42, flap: .62, fix: mess + n * fixSt + .6, stamp: .55, none: 0 }[how] ?? .7;
    const mu = RK.io(RK.seg(t, t0 + Math.max(RK.BEAT, dur * .8), .35));
    // leaving: each letter rises (or drops) out of its own mask, one after another; a highlight block and its words go with the block's box
    const sgn = outHow === 'drop' ? -1 : 1, rise = (i) => (outHow === 'slide' ? 0 : RK.in(clamp(leave * 1.25 - i * .25 / n)) * b.size * 1.35 * sgn);
    const seed = hashOf(P.map((p) => p.ch).join('')), from = o.from || 'right';
    const full = P.reduce((s, p, i) => s + (i && (p.word !== P[i - 1].word || p.line !== P[i - 1].line) ? ' ' : '') + p.ch, ''); // the words as read, for the check
    const bx0 = P.length ? Math.min(...P.map((p) => p.x)) : x, bx1 = P.length ? Math.max(...P.map((p) => p.x + p.w)) : x, by0 = P.length ? P[0].y - b.size * .74 : y, by1 = P.length ? P[P.length - 1].y + b.size * .2 : y;
    c.save();
    if (outHow === 'slide' && leave > 0) { const to = o.to || 'left', v = RK.in(leave); c.translate(to === 'left' ? -v * (bx1 + W / 2 + 60) : to === 'right' ? v * (W / 2 - bx0 + 60) : 0, to === 'top' ? -v * (by1 + H / 2 + 60) : to === 'bottom' ? v * (H / 2 - by0 + 60) : 0); }
    if (how === 'stamp') { const p = RK.seg(t, t0, .55), k = RK.spring(p), cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2; c.translate(cx, cy); c.rotate((1 - k) * -.14); c.scale(RK.lerp(1.6, 1, k), RK.lerp(1.6, 1, k)); c.translate(-cx, -cy); c.globalAlpha *= clamp(p * 5); }
    const runs = [], runOf = new Map();
    if (o.mark === 'block') {
      for (const p of P) { if (!p.em) continue; const r = runs[runs.length - 1]; if (r && r.line === p.line && p.i === r.last + 1) { r.x1 = p.x + p.w; r.last = p.i; } else runs.push({ line: p.line, x0: p.x, x1: p.x + p.w, y: p.y, first: p.i, last: p.i }); runOf.set(p.i, runs[runs.length - 1]); }
      // each block is centred on its words' own ink (capitals have no descenders: the block must not sit high), the same padding all round
      const pad = b.size * .14;
      for (const r of runs) {
        const str = P.filter((p) => p.i >= r.first && p.i <= r.last).map((p) => p.ch).join('');
        setFont(b.wt, b.size, b.fam); const m = c.measureText(str || 'H'), asc = m.actualBoundingBoxAscent, desc = Math.max(0, m.actualBoundingBoxDescent);
        r.box = { x: r.x0 - pad, y: r.y - asc - pad, w: r.x1 - r.x0 + 2 * pad, h: asc + desc + 2 * pad };
        if (mu <= .03) continue; // no sliver of a block before it really starts
        c.save(); c.beginPath(); c.rect(r.box.x, r.box.y, r.box.w, r.box.h); c.clip();
        c.fillStyle = o.markCol; c.fillRect(r.box.x, r.box.y - rise(r.first), r.box.w * mu, r.box.h); c.restore();
        rec('mark', r.box, { size: b.size, settled: mu >= 1 });
      }
    }
    if (P.length) rec('text', { x: bx0, y: by0, w: bx1 - bx0, h: by1 - by0 }, { size: b.size, settled: (how === 'none' || t >= t0 + dur) && !leave, label: full.slice(0, 18), full, words, readable: (how === 'none' || t >= t0 + dur * .6) && leave < .3 });
    c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    for (const p of P) {
      let a = 0, dx = 0, dy = 0, rot = 0, sc = 1, sy = 1, mask = false, glyphs = null;
      if (how === 'letters' || how === 'drop') { a = (1 - RK.out(RK.seg(t, t0 + p.i * st, .5))) * (how === 'drop' ? -1 : 1); mask = true; }
      else if (how === 'words') { a = (1 - RK.out(RK.seg(t, t0 + p.word * Math.min(.12, .9 / words), .45))) * .45; mask = true; }
      else if (how === 'slide') { const q = 1 - RK.out(RK.seg(t, t0 + p.line * .16, .45)); if (from === 'left') dx = -q * (bx1 + W / 2 + W * .1); else if (from === 'top') dy = -q * (by1 + H / 2 + 60); else if (from === 'bottom') dy = q * (H / 2 - by0 + 60); else dx = q * (W / 2 - bx0 + W * .1); }
      else if (how === 'roll' && !/\d/.test(p.ch)) { a = 1 - RK.out(RK.seg(t, t0 + p.i * st, .5)); mask = true; } // only figures roll: the letters round them rise
      else if (how === 'roll') { const m = 3 + (p.i % 3), q = (1 - RK.out(RK.seg(t, t0 + p.i * st * 1.2, .5))) * m, k = Math.floor(q), fr = q - k, step = b.size * 1.3; glyphs = q <= 0 ? [[p.ch, 0]] : [[k ? pick(p.ch, k, seed + p.i) : p.ch, fr * step], [pick(p.ch, k + 1, seed + p.i), (fr - 1) * step]]; mask = true; }
      else if (how === 'flap') { const settle = t0 + .12 + RK.wave(p.x, p.y, from === 'top' ? 'top' : 'left', .3) + SK.rnd(seed + p.i) * .08; // readable within about .6 s
        if (t < settle) { const f = (t - t0) / .05, k = Math.floor(f); glyphs = [[pick(p.ch, k + 3, seed + p.i), 0]]; sy = .62 + .38 * Math.min(1, (f - k) * 3); } else sy = .62 + .38 * Math.min(1, (t - settle) / .1); }
      else if (how === 'fix') { const u = RK.spring(RK.seg(t, t0 + mess + p.i * fixSt, .6)), j = (1 - u) * (1 + .4 * RK.kick(t, [t0 + mess * .45], 30, 8)), r1 = SK.rnd(seed + p.i * 3.1), r2 = SK.rnd(seed + p.i * 5.7 + 1), r3 = SK.rnd(seed + p.i * 7.3 + 2);
        dx = (r1 - .5) * b.size * .9 * j; dy = (r2 - .5) * b.size * 1.1 * j; rot = (r3 - .5) * 1.3 * j; sc = 1 + (r2 - .5) * .6 * j; }
      if (a >= 1 || a <= -1) continue;
      if (how === 'flap') { // the board: a tile behind each letter, split across its middle, there from the start
        const gx = Math.max(3, b.size * .045), ty = p.y - b.size * .9, th = b.size * 1.12, gap = Math.max(3, b.size * .03), tile = o.tile || (RK.isDark(o.col) ? SK.mix(o.col, '#ffffff', .86) : SK.mix(o.col, '#000000', .84));
        c.save(); c.globalAlpha *= clamp((t - t0) / .1); c.fillStyle = tile; const tr = b.size * (b.track || 0), tx = p.x - tr / 2 + gx / 2, tw = p.w + tr - gx; // a tile takes the letter and its spacing
        c.fillRect(tx, ty, tw, th / 2 - gap / 2); c.fillRect(tx, ty + th / 2 + gap / 2, tw, th / 2 - gap / 2); c.restore(); } // one tile per letter, a gap between them
      c.save();
      const run = runOf.get(p.i), onBlock = run && mu > .5, up = onBlock ? rise(run.first) : rise(p.i);
      if (onBlock && leave > 0 && outHow !== 'slide') { c.beginPath(); c.rect(run.box.x, run.box.y, run.box.w, run.box.h); c.clip(); }
      else if (mask || (leave > 0 && outHow !== 'slide')) { c.beginPath(); c.rect(p.x - b.size * .3, p.y - b.size * .96, p.w + b.size * .6, b.size * 1.22); c.clip(); } // its own line only: never through the line above
      if (how === 'words') c.globalAlpha *= clamp((1 - a / .45) * 2);
      setFont(p.wt, b.size, b.fam);
      c.fillStyle = p.em ? (o.mark === 'block' && mu > .5 ? o.markInk : o.em ?? o.col) : o.col;
      if (rot || sc !== 1 || sy !== 1) { const gx = p.x + dx + p.w / 2, gy = p.y + dy - b.size * .36; c.translate(gx, gy); c.rotate(rot); c.scale(sc, sc * sy); c.translate(-gx, -gy); }
      for (const [g, gdy] of glyphs || [[p.ch, 0]]) c.fillText(g, p.x + dx + (g === p.ch ? 0 : (p.w - c.measureText(g).width) / 2), p.y + dy + a * b.size * 1.3 + gdy - up);
      c.restore();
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

  /* ---------------------------------------------------------------- life: nothing stands dead still
     The ad templates never hold a dead frame: a thing that waits breathes, sways or floats, a landing or a
     hit on the beat gets a squash-hop or a kick, and a big move starts with a small pull the other way. */
  /** idle motion for a thing that holds, -> {dx, dy, r, s} to apply round its centre (RK.around).
   *  kind 'breathe' | 'sway' | 'bob' | 'float' | 'spin'; amt scales it (1: the templates' own, small);
   *  period in seconds (2.5, 5 or 10 come back to where they started at the film's end) */
  RK.idle = function (t, kind = 'breathe', amt = 1, period = 2.5) {
    const s = Math.sin(TAU * t / period), q = Math.sin(TAU * t / (period * 2) + 1.3), z = { dx: 0, dy: 0, r: 0, s: 1 };
    if (kind === 'breathe') return { ...z, s: 1 + .012 * amt * s };
    if (kind === 'sway') return { ...z, r: .02 * amt * s };
    if (kind === 'bob') return { ...z, dy: -10 * amt * s };
    if (kind === 'float') return { ...z, dx: 4 * amt * q, dy: -10 * amt * s, r: .012 * amt * q };
    if (kind === 'spin') return { ...z, r: .1 * amt * t };
    return z;
  };
  /** draws fn moved by m ({dx, dy, r, s} or {sx, sy}, from RK.idle, RK.hop, RK.land, RK.throwOff) round (x, y) */
  RK.around = function (x, y, m, fn) { const c = ctx(); c.save(); c.translate(x + (m.dx || 0), y + (m.dy || 0)); c.rotate(m.r || 0); c.scale(m.sx ?? m.s ?? 1, m.sy ?? m.s ?? 1); c.translate(-x, -y); fn(); c.restore(); };
  /** a kick after each time in times: a wobble that dies away (about -1..1, 0 at rest); w its speed, k how fast it dies */
  RK.kick = function (t, times, w = 26, k = 7) { let v = 0; for (const t0 of [].concat(times)) { const d = t - t0; if (d > 0 && d < 1.5) v += Math.exp(-k * d) * Math.sin(w * d); } return v; };
  /** a squash-hop on each time (a thing that lands or is hit on the beat): -> {sx, sy, dy} for RK.around, its area kept */
  RK.hop = function (t, times, amt = 1) { const v = RK.kick(t, times, 22, 6) * amt; let up = 0; for (const t0 of [].concat(times)) { const d = t - t0; if (d > 0 && d < .4) up = Math.max(up, Math.sin(PI * d / .4)); } return { dx: 0, dy: -40 * amt * up, r: 0, sx: 1 + .08 * v, sy: 1 - .08 * v }; };
  /** an ease with anticipation: a small pull back the other way, then the move (a press before it opens) */
  RK.anti = (u, k = .14) => { u = clamp(u); const a = .24; return u < a ? -k * Math.sin(PI * u / a) : RK.io((u - a) / (1 - a)); };
  /** a delay by position, for a wave over many things: from 'left' | 'right' | 'top' | 'bottom' | 'center' | [x, y]; spread: the seconds across the frame */
  RK.wave = function (x, y, from = 'left', spread = .4) {
    const at = from === 'center' ? [0, 0] : from;
    const d = from === 'left' ? (x + W / 2) / W : from === 'right' ? (W / 2 - x) / W : from === 'top' ? (y + H / 2) / H : from === 'bottom' ? (H / 2 - y) / H : Math.hypot(x - at[0], y - at[1]) / Math.hypot(W, H) * 2;
    return clamp(d) * spread;
  };
  /** steps taken by t, one on a spring at each time in times (a dial a notch, a plate a quarter turn): 0, then 1, 2, ... */
  RK.steps = (t, times, d = .5) => [].concat(times).reduce((s, t0) => s + RK.spring(RK.seg(t, t0, d)), 0);
  /** a zoom at an even speed, scale s0 to s1 (a dive into the cup, a pull back onto the product): the camera stays, your drawing scales */
  RK.zoom = (u, s0, s1) => Math.exp(RK.lerp(Math.log(s0), Math.log(s1), clamp(u)));
  /** a thing thrown off (the next one of a stack lands under it): a small pull back, then away with a spin, off the frame.
   *  -> {dx, dy, r} for RK.around; dir: the angle it flies at (radians); o.d (.55 s), o.spin (.9) */
  RK.throwOff = function (t, t0, dir = -2.4, o = {}) { const u = RK.seg(t, t0, o.d ?? .55); if (u <= 0) return { dx: 0, dy: 0, r: 0, s: 1 }; const back = u < .3 ? Math.sin(PI * u / .3) * 34 : 0, go = u < .3 ? 0 : RK.in((u - .3) / .7) * Math.hypot(W, H) * 1.1; return { dx: Math.cos(dir) * (go - back), dy: Math.sin(dir) * (go - back), r: (o.spin ?? .9) * RK.in(u), s: 1 }; };
  /** a thing landing on its place: from o.from px above (-260), turned o.r (.12), on a spring, with a squash as it lands. -> for RK.around */
  RK.land = function (t, t0, o = {}) { const d = o.d ?? .5, p = RK.spring(RK.seg(t, t0, d)), h = RK.hop(t, [t0 + d * .45], .5); return { dx: 0, dy: (1 - p) * (o.from ?? -260), r: (1 - p) * (o.r ?? .12), sx: h.sx, sy: h.sy }; };

  /* ---------------------------------------------------------------- a flip: a card turning over to show its next face */
  /** the flip's own ease: it speeds into edge-on, then lands with a small overshoot */
  RK.flipT = (u) => { u = clamp(u); if (u < .45) return .5 * (u / .45) ** 2; const v = (u - .45) / .55; return .5 + .5 * (1 - Math.exp(-5 * v) * Math.cos(9 * v) * (1 - v)); };
  /**
   * RK.flip(u, x, y, front, back, o): a card at (x, y) turned u (0 its front, 1 its back, 2 its front again...;
   * ease each turn with RK.flipT). front() and back() draw a face centred on (0, 0); words on a face turn with
   * it. o.axis 'y' (turns about its upright: the holiday sign; the default) | 'x' (tumbles top over bottom:
   * the shop's print); o.lift (.08: how far it comes toward you mid-turn). Mid-turn frames are not checked.
   */
  RK.flip = function (u, x, y, front, back, o = {}) {
    const c = ctx(), a = u * PI, sq = Math.max(.02, Math.abs(Math.cos(a))), showBack = Math.floor((a + PI / 2) / PI) % 2 === 1, f = u - Math.floor(u), lift = 1 + (o.lift ?? .08) * Math.sin(PI * f);
    if (f > .02 && f < .98) AUD.cut = true;
    c.save(); c.translate(x, y); c.scale(lift, lift); if ((o.axis || 'y') === 'y') c.scale(sq, 1); else c.scale(1, sq);
    if (sq < .999) c.filter = `brightness(${(1 - .3 * (1 - sq)).toFixed(3)})`;
    (showBack ? back : front)(); c.restore();
  };

  /* ---------------------------------------------------------------- the ground changing without a cut
     In the ad templates the next colour grows out of the object that causes the change, or sweeps in as a
     sheet, a band or a widening bar, never a hard cut. next is the next ground's colour, or a function that
     draws the whole next scene. Draw the old scene first; ease u yourself (RK.io). Mid-change frames are not
     spacing-checked. */
  const coverK = (x, y, r) => Math.max(...[[-W / 2, -H / 2], [W / 2, -H / 2], [-W / 2, H / 2], [W / 2, H / 2]].map(([a, b]) => Math.hypot(a - x, b - y))) / Math.max(1, r) * 1.08;
  const fillNext = (c, next) => { if (typeof next === 'function') next(); else { c.fillStyle = next; c.fillRect(-W, -H, 2 * W, 2 * H); } };
  /** RK.grow(u, shape, next, o): the next ground grows out of a shape (the plate's disc, the house's outline,
   *  the button's box: RK.circle, RK.rr or your points) until it fills the frame, at an even speed */
  RK.grow = function (u, shape, next) {
    if (u <= 0) return; u = clamp(u); if (u < 1) AUD.cut = true; const c = ctx();
    const xs = shape.map((p) => p[0]), ys = shape.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const r = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2, k = RK.zoom(u, 1, coverK(cx, cy, r));
    const go = (s, fill) => { c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); trace(c, shape); c.restore(); c.save(); c.clip(); fillNext(c, fill); c.restore(); };
    go(k, next);
  };
  /** RK.sheet(u, side, next, o): the next ground sweeps in as a sheet with a bowed edge, from 'bottom' | 'top' |
   *  'left' | 'right' (the tips ad turns the side each time); o.bow (.3) */
  RK.sheet = function (u, side, next, o = {}) {
    if (u <= 0) return; u = clamp(u); if (u < 1) AUD.cut = true; const c = ctx();
    const bow = Math.sin(PI * u) * (o.bow ?? .3), X = W / 2 + 6, Y = H / 2 + 6, v = side === 'bottom' || side === 'top';
    const R = v ? Y : X, Q = v ? X : Y, e = R - u * (2 * R + bow * 2 * R), f = side === 'left' || side === 'top' ? -1 : 1, P2 = (a, b) => (v ? [b, f * a] : [f * a, b]);
    c.save(); c.beginPath(); c.moveTo(...P2(R + 4, -Q)); c.lineTo(...P2(e + bow * 2 * R, -Q)); c.quadraticCurveTo(...P2(e - bow * R, 0), ...P2(e + bow * 2 * R, Q)); c.lineTo(...P2(R + 4, Q)); c.closePath(); c.clip(); fillNext(c, next); c.restore();
  };
  /** RK.band(u, x, y, angle, next): the next ground opens as a band along a line through (x, y) at angle
   *  (radians), widening until it fills the frame (the fresh-food ad's cut through the fruit) */
  RK.band = function (u, x, y, angle, next) {
    if (u <= 0) return; u = clamp(u); if (u < 1) AUD.cut = true; const c = ctx(), L = Math.hypot(W, H) * 2.2, h = RK.zoom(u, 6, L);
    c.save(); c.translate(x, y); c.rotate(angle); c.beginPath(); c.rect(-L, -h / 2, 2 * L, h); c.restore(); c.save(); c.clip(); fillNext(c, next); c.restore();
  };

  /* ---------------------------------------------------------------- pictures */
  /** what the studio found in a photo before anything framed it (recipe/photos.json): {w, h, kind: 'object' |
   *  'scene', subject: {x, y, w, h} in the photo's own pixels}, or null for a picture it did not look at */
  RK.photoInfo = (name) => ((SK.DATA && SK.DATA.photos) || {})[name] || null;
  const between = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  /**
   * A picture filling a box (top-left x, y, w x h): the window you give it.
   * - A product photo (RK.photoInfo kind 'object') keeps its product whole and centred in the box, with
   *   o.room (.08 of the box) round it. Where the photo runs out before the box does, its own ground carries
   *   on (its edge stretched), so the box is always full and the product is never cut or pushed aside.
   *   zoom >= 1 goes closer, but never past the whole product.
   * - A scene, or a picture with no finding, fills the box cropped from its centre; pan 0..1 moves along
   *   the side that is cut.
   * -> the product's box as drawn (in this transform), or null.
   */
  RK.cover = function (name, x, y, w, h, o = {}) {
    const im = SK.IMG[name], c = ctx(); if (!im) return null;
    const info = RK.photoInfo(name), z = o.zoom ?? 1, k0 = Math.max(w / im.width, h / im.height) * z;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    if (TL.running && !(info && info.kind === 'object')) { c.fillStyle = TL.SENT; c.fillRect(x, y, w, h); c.restore(); return null; } // the whole-film check sees photos as one flat stand-in
    if (!(info && info.kind === 'object' && info.subject)) {
      const iw = im.width * k0, ih = im.height * k0, pan = o.pan ?? .5;
      c.drawImage(im, x - (iw - w) * (iw > w ? pan : .5), y - (ih - h) * (ih > h ? pan : .5), iw, ih); c.restore(); return null;
    }
    const fx = im.width / info.w, fy = im.height / info.h, s = info.subject, S = { x: s.x * fx, y: s.y * fy, w: s.w * fx, h: s.h * fy }, room = o.room ?? .08;
    const k = Math.min(k0, (w * (1 - 2 * room)) / S.w, (h * (1 - 2 * room)) / S.h), iw = im.width * k, ih = im.height * k;
    let dx = x + w / 2 - (S.x + S.w / 2) * k, dy = y + h / 2 - (S.y + S.h / 2) * k;
    if (iw >= w) dx = between(dx, x + w - iw, x); // the photo itself fills the box where it can: no ground made up
    if (ih >= h) dy = between(dy, y + h - ih, y);
    const gl = dx - x, gr = x + w - dx - iw, gt = dy - y, gb = y + h - dy - ih, X = im.width - 1, Y = im.height - 1;
    // the ground carries on past the photo's edges: its outer row or column of pixels, stretched
    const P = { x: dx + S.x * k, y: dy + S.y * k, w: S.w * k, h: S.h * k };
    if (TL.running) { c.fillStyle = TL.SENT; c.fillRect(x, y, w, h); c.restore(); rec('photo', P, { settled: true, label: name }); return P; }
    if (gl > 0) c.drawImage(im, 0, 0, 1, im.height, x, dy, gl + 1, ih);
    if (gr > 0) c.drawImage(im, X, 0, 1, im.height, dx + iw - 1, dy, gr + 1, ih);
    if (gt > 0) c.drawImage(im, 0, 0, im.width, 1, dx, y, iw, gt + 1);
    if (gb > 0) c.drawImage(im, 0, Y, im.width, 1, dx, dy + ih - 1, iw, gb + 1);
    if (gl > 0 && gt > 0) c.drawImage(im, 0, 0, 1, 1, x, y, gl + 1, gt + 1);
    if (gr > 0 && gt > 0) c.drawImage(im, X, 0, 1, 1, dx + iw - 1, y, gr + 1, gt + 1);
    if (gl > 0 && gb > 0) c.drawImage(im, 0, Y, 1, 1, x, dy + ih - 1, gl + 1, gb + 1);
    if (gr > 0 && gb > 0) c.drawImage(im, X, Y, 1, 1, dx + iw - 1, dy + ih - 1, gr + 1, gb + 1);
    c.drawImage(im, dx, dy, iw, ih);
    c.restore(); rec('photo', P, { settled: true, label: name }); return P;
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
    rec('button', { x: cx - w / 2, y: y - h / 2, w, h }, { settled: p >= .99, label, full: label, words: label.split(/\s+/).filter(Boolean).length, readable: p >= .5 });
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
  function rec(kind, box, o = {}) { if (!AUD.on) return; const it = { kind, ...frameBox(box), ...o }; (AUD.all ||= []).push(it); if (ctx().globalAlpha >= .6) AUD.items.push(it); }
  function recShape(pts, label, mayTouch) {
    if (!AUD.on || ctx().globalAlpha < .6 || !pts.length) return;
    const c = ctx(), m = AUD.base ? AUD.base.multiply(c.getTransform()) : c.getTransform(), q = pts.map(([x, y]) => { const p = m.transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; });
    const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
    AUD.items.push({ kind: 'shape', pts: q, x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), settled: true, label: label || 'shape', mayTouch: !!mayTouch });
  }
  // the check itself (RK.audit, the whole-film pass, what they write on the stills) is audit.js, loaded only
  // when the check runs: the kit only records what it draws
  const TL = { done: false, running: false, issues: [], SENT: '#ff00ff' };
  /** how long a line of `words` words stays on screen once it can be read, at least: in seconds */
  RK.readFor = (words) => Math.max(1.2, .5 + .25 * words);
  RK.__k = { AUD, TL, W, H, PI, ctx, frameBox };
  const film = SK.film;
  SK.film = function (o) {
    const draw = o.draw;
    return film({ ...o, draw(t) {
      AUD.on = !!(SK.DATA && SK.DATA.audit && RK.__check); AUD.items = []; AUD.all = []; AUD.cut = false;
      AUD.base = ctx().getTransform().inverse();
      if (AUD.on) RK.__check.before(draw, o);
      draw(t);
      if (AUD.on) RK.__check.after(t);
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
  // the chord orders (by o.chords 1..4) and the instrument sets (o.palette): drawn per film, so the music differs too
  const PROGS = {
    major: [[[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], [[9, 12, 16], [5, 9, 12], [0, 4, 7], [7, 11, 14]], [[0, 4, 7], [5, 9, 12], [9, 12, 16], [7, 11, 14]]],
    minor: [[[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], [[0, 3, 7], [5, 8, 12], [8, 12, 15], [7, 11, 14]], [[0, 3, 7], [10, 14, 17], [8, 12, 15], [10, 14, 17]], [[0, 3, 7], [3, 7, 10], [10, 14, 17], [5, 8, 12]]],
  };
  const PALETTES = {
    keys: { bass: ['electric_bass_finger', .5], chords: ['electric_piano_1', .26], pad: ['pad_7_halo', .22], lead: ['marimba', .3] },
    mallets: { bass: ['acoustic_bass', .55], chords: ['vibraphone', .24], pad: ['pad_2_warm', .2], lead: ['glockenspiel', .2] },
    pluck: { bass: ['electric_bass_finger', .5], chords: ['pizzicato_strings', .3], pad: ['string_ensemble_1', .16], lead: ['xylophone', .26] },
  };
  const LICKS = [[[0, 4], [.5, 2], [1, 3], [2, 5], [2.5, 4]], [[0, 2], [.5, 3], [1, 4], [1.5, 5], [2.5, 3]], [[0, 5], [1, 4], [1.5, 2], [2, 3], [3, 0]]];
  /**
   * The film's sound, for SK.film({sound: RK.sound({...})}).
   * o: accent (its hue picks the key), dark (minor on a dark film, major on a light one), groove ('four' |
   * 'half' | 'broken'), palette ('keys' | 'mallets' | 'pluck': the instruments), chords (1..4: the chord
   * order), quiet ([bar numbers 0..4] where the drums drop to a pulse, e.g. the turn), lick (the bar the
   * closing tune plays in, 4 by default: put it where your logo lands), cues ([[t, kind]...] every moment
   * that moves: kind is one of whoosh, swoosh, pop, land, hit, click, tick, type, flap, shine, chime, press,
   * flood). A cue at a move's own time, written from the same numbers the drawing uses, so the sound can
   * never drift from the picture.
   */
  RK.sound = function (o) {
    const ROOT = Math.round(RK.hsl(o.accent)[0] / 30) % 12, MINOR = !!o.dark, base = 48 + ROOT, quiet = new Set(o.quiet || [3]);
    const ci = clamp(((o.chords ?? 1) - 1) / 3) * 3, PROG = PROGS[MINOR ? 'minor' : 'major'][Math.round(ci)];
    const G = GROOVES[o.groove] || GROOVES.four, PAL = PALETTES[o.palette] || PALETTES.keys, LICK = LICKS[Math.round(ci) % LICKS.length], lickBar = o.lick ?? 4;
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
        const sc = MINOR ? [0, 3, 5, 7, 10, 12] : [0, 2, 4, 7, 9, 12], l0 = clamp(lickBar / 4) * 16;
        LICK.forEach(([at, d]) => lead.push(`${gf(l0 + at)} ${nm(base + 12 + sc[d])} .45 .5`));
        lead.push(`${gf(l0)} ${PROG[0].map((n) => nm(base + 12 + n)).join('+')} 3.8 .42`);
        const I = (role, vel, notes, x = {}) => ({ inst: PAL[role][0], vel, notes: notes.join('; '), ...x });
        events.unshift(I('bass', .8, bass, { humanize: false }), I('chords', .7, keys), I('pad', .6, pad), I('lead', .55, lead));
        const inst = {}; inst[PAL.bass[0]] = { g: PAL.bass[1], pan: 0, send: .05 }; inst[PAL.chords[0]] = { g: PAL.chords[1], pan: -.2, send: .3 }; inst[PAL.pad[0]] = { g: PAL.pad[1], pan: 0, send: .5, soft_attack: true }; inst[PAL.lead[0]] = { ...(inst[PAL.lead[0]] || {}), g: PAL.lead[1], pan: .2, send: .3 };
        return { bpm: RK.BPM, drum_gain: .55, instruments: inst, events };
      },
      sfx() {
        const q = [];
        for (const [t, kind] of o.cues || []) for (const [fx, db, args, dt] of FX[kind] || []) { const e = { t: +(t + (dt || 0)).toFixed(3), fx, db }; if (args) e.args = args; q.push(e); }
        return q.filter((e) => e.t >= 0 && e.t < 10).sort((a, b) => a.t - b.t);
      },
    };
  };
})();
