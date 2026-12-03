/* A before-and-after ad, one idea: one divider. A bar stands in the frame with the before on its left and the
   after on its right, and the words on each side have only the room it leaves them: before, the letters shove
   each other for space; it widens on 2 s to say the turn, sweeps left on 4 s so the after has the whole frame,
   and opens from 6 s into the ground of the name, where its grip becomes the link; then it shuts and loops.
   With two photos it wipes between them. 120 bpm, 9 s. Every word, colour and picture is content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, F = 'Sofia Sans Condensed';
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.before }); SK.KIT.font = F;
  const END = SK.LENGTH || 9, tall = H > W * 1.2, Z = tall ? 1 : .68, ctx = () => SK.ctx(), cr = SK.contrast, mix = SK.mix;
  const DARK = '#15161c', LIGHT = '#fffdf8', TURN = 2, SWEEP = 4, OPEN = 6, SHUT = END - .5;
  const on = (g, want, min = 4.5) => (cr(want, g) >= min ? want : cr(DARK, g) > cr(LIGHT, g) ? DARK : LIGHT);
  // three grounds that stay apart whatever colours arrive
  const apart = (col, gs, min) => { let best = col; for (let k = 0; k <= 10; k++) for (const to of [DARK, LIGHT]) { const q = mix(col, to, k * .08); if (gs.every((g) => cr(q, g) >= min)) return q; } return best; };
  const MAIN = B.main, GREY = apart(B.before, [MAIN], 1.18), BAR = apart(B.bar, [MAIN, GREY], 1.9);
  const INKB = mix(GREY, on(GREY, DARK), .66), GHOST = mix(GREY, INKB, .17), INKA = on(MAIN, BAR, 3.2), INKE = on(BAR, MAIN, 4.5), SOFT = on(BAR, LIGHT);
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6.4 * u) * Math.cos(u * 8.4) * (1 - u));
  const io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const box = (x, y, w, h, f) => { if (w <= 0 || h <= 0) return; const c = ctx(); c.fillStyle = f; c.fillRect(x, y, w, h); };
  const img = (k) => (k && SK.IMG[k]) || null, P = D.photos || {}, two = !!(P.before && P.after), one = two ? null : P.after || P.before || null;
  const up = (s) => String(s ?? '').toLocaleUpperCase(), L = -W / 2, T = -H / 2;
  // ---- the bar: its two edges, each on its own spring, so it stretches as it goes
  const BW = 34 * Z + 8, STRIP = tall ? 92 : 84, TW = D.turn ? (tall ? 236 : 168) : BW * 1.5;
  const R1 = -L - STRIP, HOME = [R1 - BW, R1], MID = [-TW / 2, TW / 2], LEFT = [L + STRIP * .62, L + STRIP * .62 + BW], WIDE = [L - 60, R1];
  function bar(t) {
    const knock = (t0, a) => { const u = (t - t0) / .5; return u > 0 && u < 1 ? a * Math.sin(Math.PI * Math.min(1, u * 2.2)) * Math.exp(-3 * u) * (u < .4546 ? 1 : 0) : 0; };
    let [l, r] = HOME; for (const b of [0, .5, 1]) { const k = knock(b, 80 * Z); l -= k; r -= k * .55; }
    const go = (to, t0, first, d = .85, lag = .09, f = spring) => { const a = f(seg(t, t0, d)), b = f(seg(t, t0 + lag, d)); l = lerp(l, to[0], first ? b : a); r = lerp(r, to[1], first ? a : b); };
    go(MID, TURN - .16, 0);
    if (t > TURN + .3) { const SW = Math.min(150, (W - TW) * .16), at = [0, -SW, SW * .8, -SW * .45, -SW * .45]; for (let i = 1; i < 4; i++) { const b = TURN + i * .5 - .06, d = at[i] - at[i - 1]; l += d * spring(seg(t, b + (d > 0 ? .05 : 0), .5)); r += d * spring(seg(t, b + (d > 0 ? 0 : .05), .5)); } } go(LEFT, SWEEP - .16, 0, .9, .13);
    if (t > SWEEP + .9) for (const b of [SWEEP + 1, SWEEP + 1.5]) { const k = knock(b, 34 * Z); r += k; }
    go(WIDE, OPEN - .2, 1, .95, .02, io); go([HOME[0], R1], SHUT - .02, 0, .5, 0, io);
    return [l, Math.max(r, l + BW * .7)];
  }
  // ---- a row of type that takes exactly the room it is given
  const gl = {}; // glyph boxes, measured once a word
  function glyphs(s) {
    if (gl[s]) return gl[s]; const c = ctx(); c.save(); c.font = `900 200px "${F}"`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const ch = [...s].map((g) => { const m = c.measureText(g); return { g, w: m.width || 60, l: m.actualBoundingBoxLeft || 0, r: m.actualBoundingBoxRight || m.width, a: m.actualBoundingBoxAscent || 0, d: m.actualBoundingBoxDescent || 0 }; });
    c.restore(); return (gl[s] = { ch, a: Math.max(140, ...ch.map((q) => q.a)), d: Math.max(0, ...ch.filter((q) => !/[,;]/.test(q.g)).map((q) => q.d)) });
  }
  function row(s, x, y, w, h, col, g, o = {}) {
    if (!s || w < 24 || h < 8) return; const c = ctx(), G = glyphs(s), sy = h / (G.a + G.d), n = G.ch.length, gap = Math.min(h * .045, w / n * .12);
    const wt = G.ch.map((q, i) => Math.max(40, q.r + q.l) * (g ? g(i) : 1)), sum = wt.reduce((a, b) => a + b, 0), room = w - gap * (n - 1);
    const natural = G.ch.reduce((a, q) => a + Math.max(40, q.r + q.l), 0) * sy, use = Math.min(room, natural * (o.max ?? 2.1)); // a one-letter word is not a slab
    c.fillStyle = col; c.font = `900 200px "${F}"`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    let px = x + (o.right ? room - use : 0);
    G.ch.forEach((q, i) => { const bw = use * wt[i] / sum, sx = bw / Math.max(40, q.r + q.l); c.save(); c.translate(px, y + G.a * sy); c.scale(sx, sy); c.fillText(q.g, q.l, 0); c.restore(); px += bw + gap; });
  }
  // rows share the height; the one on the beat takes more of it
  function rows(words, t, t0, x0, x1, y0, y1, gap, col, shove, o) {
    const n = words.length, act = words.map((_, k) => spring(seg(t, t0 + k * .5 - .06, .5)) - spring(seg(t, t0 + (k + 1) * .5 - .06, .5)));
    if (t < t0 + .44 && shove) act[0] = 1;
    const wt = words.map((_, k) => 1 + .85 * act[k]), sum = wt.reduce((a, b) => a + b, 0), hh = (y1 - y0) - gap * (n - 1); let y = y0;
    words.forEach((s, k) => {
      const h = hh * wt[k] / sum, b = Math.floor(t / .5), u = spring(seg(t, b * .5, .46));
      const g = shove ? (i) => lerp(.5 + 1.05 * hash(i * 7 + k * 31 + (b - 1) * 13), .5 + 1.05 * hash(i * 7 + k * 31 + b * 13), u) : null;
      row(s, x0, y, x1 - x0, h, col, g, o); y += h + gap;
    });
  }
  function cover(im, x, y, w, h, f) { if (!im) return; const s = Math.max(w / im.width, h / im.height), iw = im.width * s, ih = im.height * s, fx = (f || [.5, .5])[0], fy = (f || [.5, .5])[1]; const c = ctx(); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(im, x - clamp(fx * iw - w / 2, 0, iw - w), y - clamp(fy * ih - h / 2, 0, ih - h), iw, ih); c.restore(); }
  const clip = (x0, x1, fn) => { if (x1 - x0 < 1) return; const c = ctx(); c.save(); c.beginPath(); c.rect(x0, T, x1 - x0, H); c.clip(); fn(); c.restore(); };
  /** type that rises out of its own baseline, left-aligned */
  function rise(str, x, y, size, t0, t1, col, wt, vs = 1) {
    const c = ctx(), t = SK.T, a = 1 - E.out(seg(t, t0, .6)), b = seg(t, t1, .22) ** 2; if (t < t0 || b >= 1) return;
    c.save(); c.beginPath(); c.rect(x - size, y - size * .98, W * 1.2, size * 1.26); c.clip(); c.font = `${wt} ${size}px "${F}"`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = col;
    c.translate(x, y + a * size * 1.35 - b * size * 1.4); c.scale(1 / vs, 1); c.fillText(str, 0, 0); c.restore();
  }
  // ---- layout
  const PH = tall ? T + 800 : T + 430; // where the photos begin
  const Y0 = T + (tall ? 250 : 128), Y1 = two ? PH - 40 * Z : tall ? H * .3 : H / 2 - 116, KY = two ? (tall ? 480 : 250) : tall ? H * .3 + 170 : H / 2 - 58, TABY = T + (tall ? 180 : 70);
  const bw3 = (D.before || []).map(up).slice(0, 3), aw3 = (D.after || []).map(up).slice(0, 3), N = D.number && D.number.to != null ? D.number : null;
  const fmt = (v) => `${N.pre || ''}${N.dec ? v.toFixed(N.dec) : Math.round(v).toLocaleString('en-US')}${N.post || ''}`;
  const M = tall ? 78 : 64, EW = W - M - STRIP - (tall ? 96 : 60);
  function split(name, cap) { // the 1-3 lines that set the name biggest
    const w = String(name).split(' '); let best = null;
    const tryit = (ls) => { const s = Math.min(cap, ...ls.map((l) => SK.fit(l, EW, { size: cap, font: F, wt: 900 }))), area = s * (ls.length > 1 ? .985 ** ls.length : 1); const v = Math.max(...ls.map((l) => l.length)) - ls[0].length; if (!best || area > best.area * 1.06 || (area > best.area * .9 && ls.length === best.ls.length && v < best.v)) best = { ls, s, area, v }; };
    tryit([w.join(' ')]); for (let i = 1; i < w.length; i++) { tryit([w.slice(0, i).join(' '), w.slice(i).join(' ')]); for (let j = i + 1; j < w.length; j++) tryit([w.slice(0, i).join(' '), w.slice(i, j).join(' '), w.slice(j).join(' ')]); }
    return best;
  }
  function wrap(str, size, wt) { // up to two lines, balanced
    if (!str) return []; const f = (s) => SK.measure(s, { size, font: F, wt }); if (f(str) <= EW) return [str];
    const w = str.split(' '); let b = [str], bd = 1e9; for (let i = 1; i < w.length; i++) { const x = [w.slice(0, i).join(' '), w.slice(i).join(' ')], d = Math.max(f(x[0]), f(x[1])); if (d < bd) { bd = d; b = x; } } return b;
  }
  let plan = null; const plan0 = { vs: 1 };
  function endPlan() { // measured once the faces are in
    if (plan) return plan; const top = one ? (tall ? -70 : 30) : tall ? T + 270 : T + 80, bot = tall ? H * .3 : H / 2 - 80;
    const own = img(D.logo) && D.name_in_logo, lh = img(D.logo) ? (one ? 150 : own ? 380 : 230) * (tall ? 1 : .7) : 0, nm = own ? null : split(D.name || '', (one ? 150 : 270) * (tall ? 1 : .72));
    let os = tall ? 84 : 64, of = wrap(D.offer, os, 600); if (of.length) os = Math.min(os, ...of.map((s) => SK.fit(s, EW, { size: os, font: F, wt: 600 })));
    const ps = D.link ? SK.fit(D.link, EW - 96 * Z, { size: tall ? 84 : 62, font: F, wt: 800 }) : 0, pw = D.link ? SK.measure(D.link, { size: ps, font: F, wt: 800 }) + (tall ? 104 : 76) : 0, ph = D.link ? ps * 1.75 : 0;
    const g = tall ? 84 : 52; // the name takes the height that is left, as the words take theirs
    if (nm) { const rest = [lh, of.length * os * 1.1, ph].filter((v) => v).reduce((a, b) => a + b + g, 0), vs = one ? 1 : Math.max(1, Math.min(tall ? 1.85 : 1.5, (bot - top - rest) / ((nm.ls.length * .9 + .12) * nm.s))); nm.s *= vs; plan0.vs = vs; } let parts = [lh, nm ? (nm.ls.length * .9 + .12) * nm.s : 0, of.length * os * 1.1, ph].filter((v) => v), need = parts.reduce((a, b) => a + b, 0) + g * (parts.length - 1), k = Math.min(1, (bot - top) / need);
    let y = top + Math.max(0, (bot - top - need * k) * (tall ? .42 : .5)); plan = { k, g, own };
    if (lh) { plan.logo = [y, lh * k]; y += (lh + g) * k; }
    if (nm) { const s = nm.s * k; plan.name = { ls: nm.ls, s, y: nm.ls.map((_, i) => y + s * .76 + i * s * .9) }; y += ((nm.ls.length * .9 + .12) * nm.s + g) * k; }
    if (of.length) { plan.offer = { ls: of, s: os * k, y: of.map((_, i) => y + os * k * .8 + i * os * k * 1.1) }; y += (of.length * os * 1.1 + g) * k; }
    if (ph) plan.pill = { x: L + M + pw * k / 2, y: y + ph * k / 2, w: pw * k, h: ph * k, s: ps * k };
    return plan;
  }
  function tab(s, x, dir, room, y) { // a label that stands on the bar, and steps back behind it when there is no room
    if (!s) return; const size = tall ? 46 : 34, w = SK.measure(s, { size, font: F, wt: 800 }) + size * 1.1, u = clamp((room - w * 1.1) / (w * .22)); if (u <= 0) return;
    clip(dir < 0 ? L : x - 1, dir < 0 ? x + 1 : W / 2, () => { const h = size * 1.7, x0 = dir < 0 ? x - w * E.out(u) : x - w + w * E.out(u); box(x0, y - h / 2, w, h, BAR); SK.label(s, x0 + w / 2, y, { size, font: F, wt: 800, col: SOFT }); });
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx(), [l, r] = bar(t), tb = t > OPEN + 1 ? t - END : t, pad = tall ? 44 : 34;
      const before = bw3.slice(), after = aw3.slice();
      if (N) { const k = clamp((N.row || 3) - 1, 0, 2); before[k] = fmt(N.from); after[k] = fmt(lerp(N.from, N.to, E.out(seg(t, TURN - .16, 1.9)))); }
      box(L, T, W, H, GREY);
      // the before: crowded to the edges
      clip(L, l, () => {
        const x0 = L + 30 * Z, x1 = l - 26 * Z;
        if (two) { cover(img(P.before), L, PH, W, H - (PH - T), P.focus_before); }
        else {
          const gh = (Y1 - Y0) / 3; // the crowd goes on past the frame
          rows([before[2], before[0]], tb + 7, 99, x0, x1, Y1 + 14, Y1 + 14 + gh * 1.7, 12, GHOST, 1, {});
        }
        rows([before[1] || ''], tb + 4, 99, x0, x1, Y0 - 14 - (tall ? 330 : 190), Y0 - 14, 8, GHOST, 1, {});
        rows(before, tb, 0, x0, x1, Y0, Y1, 12 * Z + 4, INKB, 1, {});
      });
      // the after: room
      if (r < W / 2) clip(r, W / 2, () => {
        box(r, T, W, H, MAIN);
        if (two) cover(img(P.after), L, PH, W, H - (PH - T), P.focus_after);
        const x0 = r + pad, x1 = W / 2 - (tall ? lerp(44, 84, seg(W / 2 - r, 400, 400)) : 54);
        if (x1 - x0 > 60) rows(after, t, SWEEP, x0, x1, Y0, Y1, (two ? 26 : 50) * Z, INKA, 0, { max: 1.5 });
      });
      box(l, T, r - l, H, BAR);
      const wide = r - l, cx = (l + r) / 2;
      tab(D.labels && D.labels[0], l + 1, -1, l - L - 20, TABY); if (t < OPEN + .3) tab(D.labels && D.labels[1], r - 1, 1, W / 2 - r - 20, TABY);
      // the turn runs up the bar
      if (D.turn && t > TURN - .1 && t < SWEEP + .4) {
        const len = (two ? H * .72 : KY - (tall ? 130 : 90) - TABY), cy = two ? 0 : TABY + len / 2, s0 = SK.fit(D.turn, len, { size: TW * .74, font: F, wt: 800 }), ch = [...D.turn], out = seg(t, SWEEP - .3, .24);
        clip(l, r, () => {
          c.save(); c.translate(cx, cy); c.rotate(-Math.PI / 2); c.font = `800 ${s0}px "${F}"`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = SOFT;
          const ws = ch.map((_, i) => c.measureText(ch.slice(0, i).join('')).width), tot = c.measureText(D.turn).width;
          ch.forEach((g, i) => { const u = E.out(seg(t, TURN + .04 + i * Math.min(.03, .4 / ch.length), .5)); c.fillText(g, -tot / 2 + ws[i], (1 - u) * TW * 1.1 - out ** 3 * TW * 1.1 + s0 * .05); }); c.restore();
        });
      }
      // the name, on the opened bar
      const pl = endPlan(), ob = SHUT - .12, go = OPEN + .28;
      if (t > OPEN && t < END) {
        clip(Math.max(L, l), r, () => {
          if (one) { const u = io(seg(t, OPEN + .1, .75)), z = io(seg(t, ob, .3)), h = (tall ? -130 : -20) - T; c.save(); c.beginPath(); c.rect(L, T, R1 - L, h * u * (1 - z)); c.clip(); cover(img(one), L, T, R1 - L, h, P.focus_after || P.focus_before); c.restore(); }
          if (pl.logo) { const u = E.out(seg(t, go, .5)), z = seg(t, ob, .2), im = img(D.logo), h = pl.logo[1], s = Math.min(EW / im.width, h / im.height), px = D.logo_panel ? 30 * Z : 0;
            SK.alpha(u * (1 - z), () => { if (px) { SK.rrPath(L + M, pl.logo[0], im.width * s * (h - 2 * px) / h + 2 * px, h, 18 * Z); c.fillStyle = D.logo_panel; c.fill(); } const k = (h - 2 * px) / h; c.drawImage(im, L + M + px, pl.logo[0] + (h - im.height * s * k) / 2, im.width * s * k, im.height * s * k); }); }
          if (pl.name) pl.name.ls.forEach((s, i) => rise(s, L + M - pl.name.s * .03, pl.name.y[i], pl.name.s, go + i * .1, ob + i * .03, INKE, 900, plan0.vs));
          if (pl.offer) pl.offer.ls.forEach((s, i) => rise(s, L + M, pl.offer.y[i], pl.offer.s, go + .35 + i * .1, ob, SOFT, 600));
        });
      }
      // the grip: two arrows; at the end it is the link
      const kr = (tall ? 52 : 38), pp = pl.pill, u = pp ? spring(seg(t, OPEN + .42, .7)) * (1 - io(seg(t, SHUT - .06, .42))) : 0, hb = 1 + .07 * Math.sin(Math.PI * 2 * t) * u * seg(t, OPEN + 1.2, .4) * .3;
      const tx = t > OPEN - .1 ? lerp(t < SHUT ? lerp(LEFT[0] + BW / 2, pp ? pp.x : cx, io(seg(t, OPEN - .1, .7))) : cx, pp ? pp.x : cx, t < SHUT ? 1 * io(seg(t, OPEN - .1, .7)) : u) : cx;
      const ty = pp ? lerp(KY, pp.y, t < SHUT ? io(seg(t, OPEN + .1, .6)) : u) : KY, kw = pp ? lerp(kr * 2, pp.w, u) : kr * 2, kh = pp ? lerp(kr * 2, pp.h, u) : kr * 2, fill = INKE === MAIN ? MAIN : SOFT;
      if (pp || t < OPEN || t > SHUT) {
        c.save(); c.translate(tx, ty); c.scale(hb, hb); SK.rrPath(-kw / 2, -kh / 2, kw, kh, Math.min(kw, kh) / 2); c.fillStyle = fill; c.fill();
        const dot = on(fill, BAR); c.strokeStyle = dot; c.lineWidth = kr * .17; c.lineCap = c.lineJoin = 'round'; const av = 1 - seg(u, .02, .3), w = kr * (.34 + .07 * Math.sin(t * Math.PI * 4));
        if (av > 0) SK.alpha(av, () => { for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * w, -kr * .27); c.lineTo(d * (w + kr * .25), 0); c.lineTo(d * w, kr * .27); c.stroke(); } });
        if (pp && u > .5) { c.beginPath(); c.rect(-kw / 2, -kh / 2, kw, kh); c.clip(); const a = t < SHUT ? 1 - E.out(seg(t, OPEN + .5, .45)) : seg(u, 1, -.3); SK.label(D.link, 0, pp.s * .03 + a * pp.h, { size: pp.s, font: F, wt: 800, col: dot }); }
        c.restore();
      }
    },
    sound: {
      score() { // before: dry, muffled, one note; after: the chords, the bass and the beat open up
        const b = [], k = [], m = [];
        for (let i = 0; i < 4; i += .5) b.push(`${i} A1 .22`); for (let i = 4; i < 8; i += .5) b.push(`${i} ${i < 6 ? 'A1' : 'E2'} .2`);
        const ch = [['D2', 'F#3+A3+C#4+E4'], ['B1', 'F#3+A3+D4+E4'], ['G2', 'F#3+A3+B3+D4'], ['A2', 'G3+B3+C#4+E4'], ['D2', 'F#3+A3+C#4+E4']];
        ch.forEach(([r, v], i) => { const s = 8 + i * 2, e = Math.min(2, 18 - s); if (s > 17) return; k.push(`${s} ${v} .7`, `${s + 1.5} ${v} .4`); b.push(`${s} ${r} .7`, `${s + .75} ${r} .2`, `${s + 1.5} ${r} .4`); if (e < 2) return; });
        'D5 F#5 A5 C#6 B5 A5 F#5 E5 D5 E5 B4 F#5 A5 E5 C#5 E5 F#5 A5 D6'.split(' ').forEach((n, i) => { if (8 + i * .5 < 17) m.push(`${8 + i * .5} ${n} .4`); });
        return { bpm: 120, drum_gain: .4, events: [
          { inst: 'synth_bass_1', vel: .55, notes: b.join('; ') }, { inst: 'electric_piano_2', vel: .5, notes: k.join('; ') }, { inst: 'marimba', vel: .42, notes: m.join('; ') },
          { type: 'drums', from: 0, bars: 2, kit: { hat: 'o...o...o...o...' }, vel: .35 },
          { type: 'drums', from: 8, bars: 2, kit: { kick: 'o...o...o...o...', clap: '....o.......o...', hat: '..o...o...o...o.' }, vel: .6 }] };
      },
      sfx() {
        return [
          { t: .03, fx: 'thunk', db: -26 }, { t: .5, fx: 'thunk', db: -25 }, { t: 1, fx: 'thunk', db: -25 },
          { t: TURN - .16, fx: 'whoosh', db: -22, args: { sec: .45, f0: 900, f1: 300 } }, { t: TURN + .1, fx: 'thunk', db: -19 },
          { t: SWEEP - .2, fx: 'whoosh', db: -18, args: { sec: .6, f0: 260, f1: 2000 } }, { t: SWEEP + .05, fx: 'shimmer', db: -27, args: { sec: 1, f0: 500, f1: 3200 } },
          { t: SWEEP + .5, fx: 'pop', db: -23 }, { t: SWEEP + 1, fx: 'pop', db: -23 },
          { t: OPEN - .2, fx: 'whoosh', db: -19, args: { sec: .6, f0: 1600, f1: 280 } }, { t: OPEN + .1, fx: 'thunk', db: -20 }, { t: OPEN + .6, fx: 'pop', db: -19 }, { t: OPEN + .75, fx: 'chime', db: -27 },
          { t: SHUT - .02, fx: 'whoosh', db: -21, args: { sec: .42, f0: 300, f1: 1300 } }];
      },
    },
  });
})();
