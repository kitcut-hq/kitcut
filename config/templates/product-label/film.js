/* A product ad, one idea: the label. A big flat label is set block by block on the beat: its name starts
   stretched over the frame, and every colour field that slides in and locks presses it shorter; the
   pattern's tiles turn with each lock. Then the bleed is trimmed, the camera draws back once, and the
   label is on the product (or beside the maker's own photo). 120 bpm, 9 s. Everything is content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, LB = D.label || {}, P = D.product || {}, W = SK.W, H = SK.H, TAU = Math.PI * 2, PI = Math.PI;
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.main }); SK.KIT.font = 'Inter';
  const FACES = { condensed: ['Sofia Sans Condensed', 900, 2.3, -.005], serif: ['Playfair Display', 800, 1.5, .005], grotesk: ['Inter', 850, 1.8, -.035] };
  const [FC, WT, STRETCH, LS] = FACES[D.face] || FACES.condensed;
  const END = SK.LENGTH || 9, tall = H > W * 1.2, ctx = () => SK.ctx(), cr = SK.contrast, DARK = '#161214', LIGHT = '#fffdf8';
  const on = (g, want, min = 4) => (cr(want, g) >= min ? want : cr(B.paper, g) >= min ? B.paper : cr(B.ink, g) >= min ? B.ink : cr(DARK, g) > cr(LIGHT, g) ? DARK : LIGHT);
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => { u = clamp(u); return u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2; };
  const out = (u) => 1 - (1 - clamp(u)) ** 4;
  const spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6.4 * u) * Math.cos(u * 8.4) * (1 - u));
  // ---- the clock
  const T_WHAT = 1, T_MADE = [2, 2.5, 3], T_SIZE = [3.5, 4], T_BACK = 5, LAND = 6, T_NAME = 5.75, T_WHERE = 6.25;
  const made = (LB.made || []).map(String).filter(Boolean).slice(0, 3), sizes = [LB.size, LB.batch].map((s) => String(s || '')).filter(Boolean);
  const LOCKS = [...(LB.what ? [T_WHAT] : []), ...T_MADE.slice(0, made.length), ...T_SIZE.slice(0, sizes.length), T_BACK - .5];
  // ---- the sheet: the trimmed label inside the frame, the rest is bleed
  const TW = tall ? 920 : 940, TOP = tall ? -860 : -500, BOT = tall ? 580 : 500, TH = BOT - TOP, YC = (TOP + BOT) / 2, X0 = -TW / 2, PAD = tall ? 46 : 40;
  const HW = LB.what ? (tall ? 158 : 118) : 0, HM = tall ? 148 : 186, HS = sizes.length ? (tall ? 112 : 92) : 0, HP = TW / 4;
  const HMADE = made.length ? (tall ? HM * made.length : HM) : 0, HNAME = TH - HP - HW - HMADE - HS;
  const PCOL = [B.ink, B.main, B.accent, B.third, B.paper];
  // ---- small measuring
  const font = (s, f = FC, w = WT) => `${w} ${s}px "${f}"`;
  function width(str, s, f = FC, w = WT, ls = LS) { const c = ctx(); c.save(); c.font = font(100, f, w); const m = c.measureText(str).width; c.restore(); return (m + [...str].length * 100 * ls) * s / 100; }
  function caps() { const c = ctx(); c.save(); c.font = font(100); const a = c.measureText('H').actualBoundingBoxAscent / 100; c.restore(); return a || .7; }
  function breaks(w, n) { if (n < 2 || w.length < 2) return [w.join(' ')]; let best = null, b = 1e9; for (let k = 1; k <= w.length - 1; k++) { const l = [w.slice(0, k).join(' '), ...breaks(w.slice(k), n - 1)], m = Math.max(...l.map((s) => width(s, 100))); if (m < b) { b = m; best = l; } } return best; }
  const GAP = /[̀-ͯ]/.test(String(LB.name || '').normalize('NFD')) ? 58 : 24; // accents need air
  let NL = null;
  function nameLines() { // the break that fills the name's field best with the least stretch
    if (NL) return NL;
    const ws = String(Array.isArray(LB.name) ? LB.name.join(' ') : LB.name || D.name || '').toLocaleUpperCase().split(/\s+/).filter(Boolean), cap = caps(); let best = null, bs = -1;
    for (let n = 1; n <= Math.min(4, ws.length); n++) {
      const l = breaks(ws, n), w = TW - 2 * PAD, S = Math.min(...l.map((s) => w / width(s, 1, FC, WT, 0))), room = (HNAME - 2 * PAD - (n - 1) * GAP) / n, k = room / (S * cap);
      const score = Math.min(S * cap, room) * (k > STRETCH ? STRETCH / k : 1); // how tall the letters are, undistorted
      if (score > bs) { bs = score; best = { l, n, S: Math.min(S, room / cap), cap }; }
    }
    return (NL = best);
  }
  // ---- type
  /** a line rising out of its own baseline; y is the baseline, sy its stretch */
  function rise(str, x, y, s, t0, col, o = {}) {
    const c = ctx(), t = SK.T; if (t < t0) return; const f = o.f ?? FC, w = o.w ?? WT, ls = s * (o.ls ?? LS), ch = [...str];
    c.save(); c.font = font(s, f, w); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = col;
    const ws = ch.map((q, i) => c.measureText(q).width + ls), tot = ws.reduce((a, b) => a + b, 0) - ls; let px = o.center ? x - tot / 2 : x;
    c.beginPath(); c.rect(px - s, y - s * 1.12, tot + 2 * s, s * 1.42); c.clip();
    ch.forEach((q, i) => { const u = out(seg(t, t0 + i * Math.min(.022, .28 / ch.length), .5)); c.fillText(q, px, y + (1 - u) * s * 1.35); px += ws[i]; });
    c.restore();
  }
  // ---- the pattern: one tile, turned a quarter on every lock
  const rnd = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7 + 9.3) * 43758.5453; return v - Math.floor(v); };
  /** turns so far, for a tile u along the wave */
  function turns(t, u) { let a = 0; const L = t < T_BACK ? [0.02, .5, ...LOCKS] : [0.02, .5, ...LOCKS, 6, 7, 8]; for (const b of L) a += spring(seg(t, b - .06 + u * .2, .5)); return a; }
  function tile(x, y, s, i, j, t, u, bg0) {
    const c = ctx(), k = ((i * 2 + j * 3) % 5 + 5) % 5, bg = bg0 || PCOL[k]; let fg = PCOL[(k + 1 + (((i + j) % 2) + 2) % 2 * 2) % 5];
    if (bg0) fg = cr(B.main, bg) >= 1.9 ? B.main : on(bg, B.ink); else if (cr(bg, fg) < 1.5) fg = on(bg, B.paper, 1.5);
    c.save(); c.beginPath(); c.rect(x - .6, y - .6, s + 1.2, s + 1.2); c.clip(); c.fillStyle = bg; c.fillRect(x - 1, y - 1, s + 2, s + 2);
    c.translate(x + s / 2, y + s / 2); c.rotate((turns(t, u) + Math.floor(rnd(i, j) * 4)) * PI / 2); const r = s / 2; c.fillStyle = fg;
    const kind = D.pattern, two = PCOL.slice().concat('#ffffff').map((_, n) => PCOL[(k + 3 + n) % 5]).find((q) => cr(q, fg) >= 1.35 && cr(q, bg) >= 1.35) || on(fg, B.paper, 1.4);
    if (kind === 'arcs') { for (const [q, col] of [[1, fg], [.66, bg], [.34, fg]]) { c.beginPath(); c.moveTo(-r, -r); c.arc(-r, -r, s * q, 0, PI / 2); c.closePath(); c.fillStyle = col; c.fill(); } }
    else if (kind === 'checks') { c.beginPath(); c.moveTo(-r - 1, -r - 1); c.lineTo(r + 1, -r - 1); c.lineTo(-r - 1, r + 1); c.closePath(); c.fill(); }
    else if (kind === 'dots') { c.beginPath(); c.arc(0, 0, r * .74, 0, TAU); c.fill(); c.fillStyle = two; c.beginPath(); c.arc(0, 0, r * .74 + .4, 0, PI); c.fill(); }
    else if (kind === 'leaves') { for (const e of [0, PI]) { c.save(); c.rotate(e); c.beginPath(); c.moveTo(-r, -r); c.arc(-r, 0, r, -PI / 2, 0); c.arc(0, -r, r, PI / 2, PI); c.closePath(); c.fill(); c.beginPath(); c.restore(); } c.beginPath(); c.arc(r * .5, -r * .5, r * .2, 0, TAU); c.arc(-r * .5, r * .5, r * .2, 0, TAU); c.fill(); }
    else if (kind === 'beans') { c.rotate(PI / 4); c.beginPath(); c.ellipse(0, 0, r * .92, r * .62, 0, 0, TAU); c.fill(); c.strokeStyle = bg; c.lineWidth = r * .13; c.beginPath(); c.moveTo(-r, 0); c.bezierCurveTo(-r * .35, -r * .42, r * .35, r * .42, r, 0); c.stroke(); }
    else if (kind === 'comb') { const hx = (q) => { c.beginPath(); for (let a = 0; a < 6; a++) c.lineTo(Math.cos(a * PI / 3) * q, Math.sin(a * PI / 3) * q); c.closePath(); }; hx(r * .9); c.fill(); c.fillStyle = two; c.beginPath(); c.moveTo(0, 0); for (let a = 0; a < 3; a++) c.lineTo(Math.cos(a * PI / 3) * r * .9, Math.sin(a * PI / 3) * r * .9); c.closePath(); c.fill(); c.fillStyle = bg; hx(r * .34); c.fill(); }
    else { SK.rrPath(-r * .86, -r * .86, r * 1.72, r * 1.72, r * .86); c.fill(); c.fillRect(0, -r * .86, r * .86, r * .86); c.fillStyle = bg; c.beginPath(); c.arc(0, 0, r * .4, 0, TAU); c.fill(); c.fillRect(0, -r * .4, r * .4, r * .4); } // drops
    c.restore();
  }
  function pattern(y, t) { // square tiles on the trim's own grid, running out over the bleed
    const n = 4, s = TW / n, rows = Math.ceil((H / 2 + 40 - y) / s);
    for (let j = 0; j < rows; j++) for (let i = -1; i <= n; i++) tile(X0 + i * s, y + j * s, s, i, j, t, (i + j) / 8);
  }
  // ---- the label, in sheet coordinates
  const jolt = (t) => { let x = 0; LOCKS.forEach((b, i) => { const u = t - b - .1; if (u > 0 && u < .5) x += Math.exp(-u * 16) * Math.sin(u * 46) * (i % 2 ? -13 : 13); }); return x; };
  function field(y, h, col, dx, x = -W / 2 - 160, w = W + 320) { const c = ctx(); if (h <= .5) return; c.fillStyle = col; c.fillRect(x + dx, y - .5, w, h + 1); }
  function fitIn(str, w, h, f = FC, wt = WT, ls = LS) { return Math.min(h, w / width(str, 1, f, wt, ls)); }
  function label(t) {
    const c = ctx(), N = nameLines(), gap = (b) => out(seg(t, b - .12, .34)), slide = (b) => spring(seg(t, b - .1, .5)), J = jolt(t);
    c.fillStyle = B.paper; c.fillRect(-W / 2 - 200, -H / 2 - 200, W + 400, H + 400);
    // how much has been set presses the name shorter
    const parts = [[HW, T_WHAT], ...(tall ? made.map((m, i) => [HM, T_MADE[i]]) : made.length ? [[HM, T_MADE[0]]] : []), ...(HS ? [[HS, T_SIZE[0]]] : [])], all = parts.reduce((a, p) => a + p[0], 0) || 1;
    const pr = parts.reduce((a, [h, b]) => a + h * spring(seg(t, b - .12, .55)), 0) / all;
    const cap = N.S * N.cap, most = Math.min(HNAME * 2, 2 * PAD + (N.n - 1) * GAP + N.n * cap * STRETCH), big = Math.max(HNAME * 1.25, Math.min(most, tall ? 1010 : 640));
    const nh = lerp(big, HNAME, pr); let y = TOP + nh;
    field(-H / 2 - 200, y + H / 2 + 200, B.main, 0);
    { // the name: its lines trade height on the beat, as if it were being fitted
      const n = N.n, trade = t < T_BACK ? [0, .5, ...LOCKS.filter((b) => b < 4)].reduce((a, b, k) => a + Math.exp(-Math.max(0, t - b) * 5) * (t >= b ? Math.sin(Math.max(0, t - b) * 14) : 0) * (k % 2 ? -.2 : .2), .0) + (n > 1 ? .22 * (1 - io(seg(t, .4, .5))) : 0) : 0;
      const gp = GAP, room = nh - 2 * PAD - (n - 1) * gp, wts = N.l.map((_, i) => 1 + (n > 1 ? trade * (i % 2 ? -1 : 1) * (n === 2 ? 1 : .8) : 0)), sum = wts.reduce((a, b) => a + b, 0), kx = J * .25; let ty = TOP + PAD;
      c.fillStyle = on(B.main, B.paper, 3); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = font(N.S);
      N.l.forEach((s, i) => { const want = room * wts[i] / sum, lh = Math.min(want, cap * STRETCH * 1.25), lw = width(s, N.S, FC, WT, 0), sx = Math.min((TW - 2 * PAD) / lw, 1.7), yb = ty + want / 2 + lh / 2; c.save(); c.translate(X0 + PAD + kx, yb); c.scale(sx, lh / cap); c.fillText(s, 0, 0); c.restore(); ty += want + gp; });
    }
    // what it is
    if (HW) { const h = HW * gap(T_WHAT), dx = (1 - slide(T_WHAT)) * (W + 240); field(y, h, B.ink, dx); const s = fitIn(LB.what, TW - 2 * PAD, HW * .62); c.save(); c.beginPath(); c.rect(-W / 2 - 200, y, W + 400, h); c.clip(); rise(LB.what, X0 + PAD + J * .5, y + HW / 2 + s * N.cap / 2, s, T_WHAT - .04, on(B.ink, B.paper)); c.restore(); y += h; }
    // how it is made, three words
    const MC = [B.accent, B.third, B.paper], ms = Math.min(...made.map((m) => fitIn(m, tall ? TW - 2 * PAD - HM : TW / 3 - PAD * 1.1, HM * (tall ? .84 : .62))));
    if (tall) made.forEach((m, i) => {
      const b = T_MADE[i], h = HM * gap(b), dir = i % 2 ? 1 : -1, dx = (1 - slide(b)) * (W + 260) * dir; field(y, h, MC[i], dx);
      c.save(); c.beginPath(); c.rect(-W / 2 - 200, y, W + 400, h); c.clip(); rise(m, X0 + PAD + dx + J * .5, y + HM / 2 + ms * N.cap / 2, ms, b - .16, on(MC[i], B.ink));
      const pr2 = i, q = HM; c.translate(dx, 0); tile(X0 + TW - q, y, q, pr2 + 7, i, t, i * .2, MC[i]); c.restore(); y += h;
    });
    else if (made.length) {
      const h = HM * gap(T_MADE[0]), mw = made.map((m) => width(m, 1)), cs = Math.min(HM * .62, (TW - PAD * 2 * made.length) / mw.reduce((a, b) => a + b, 0)), spare = (TW - mw.reduce((a, b) => a + b, 0) * cs) / made.length, cx = made.map((_, i) => X0 + mw.slice(0, i).reduce((a, b) => a + b * cs + spare, 0));
      made.forEach((m, i) => { const b = T_MADE[i], dx = (1 - slide(b)) * (W + 260), x = i ? cx[i] : -W / 2 - 160; c.save(); c.beginPath(); c.rect(-W / 2 - 200, y, W + 400, h); c.clip(); field(y, h, MC[i], dx, x, W / 2 + 200 - x); const s = cs; rise(m, cx[i] + spare / 2 + dx + J * .5, y + HM / 2 + s * N.cap / 2, s, b - .16, on(MC[i], B.ink)); c.restore(); });
      y += h;
    }
    // size and batch
    if (HS) {
      const h = HS * gap(T_SIZE[0]), SC = sizes.length > 1 ? [B.main, B.accent] : [B.main], s = Math.min(...sizes.map((q) => fitIn(q, TW / sizes.length - PAD * 1.6, HS * .6)));
      sizes.forEach((q, i) => { const b = T_SIZE[i], dir = i ? 1 : -1, dx = (1 - slide(b)) * (W * .7 + 200) * dir; c.save(); c.beginPath(); c.rect(-W / 2 - 200, y, W + 400, h); c.clip(); if (sizes.length > 1) field(y, h, SC[i], dx, i ? 0 : -W / 2 - 360, W / 2 + 360); else field(y, h, SC[0], dx, -W / 2 - 900, W + 1800); rise(q, (i ? PAD : X0 + PAD) + dx + J * .5, y + HS / 2 + s * N.cap / 2, s, b - .16, on(SC[i], i ? B.ink : B.paper, 3)); c.restore(); });
      y += h;
    }
    c.save(); c.beginPath(); c.rect(-W / 2 - 200, y - .5, W + 400, H); c.clip(); pattern(y, t); c.restore();
  }
  // ---- the product, flat, in sheet coordinates round the label's own centre (0, 0)
  const KIND = ['bottle', 'jar', 'can', 'box', 'bag', 'candle'].includes(P.kind) ? P.kind : 'jar';
  let PHOTO = null, SF = 1, PX = 0, PY = 0, placed = false;
  const l = -TW / 2, r = TW / 2, tp = -TH / 2, bt = TH / 2, u = TW / 920;
  const BODY0 = KIND !== 'box' && P.body || (KIND === 'can' ? '#d9dcdf' : KIND === 'bag' ? B.paper : SK.mix(B.main, B.ink, .3)), BODY = cr(BODY0, B.ground) >= 1.35 ? BODY0 : SK.mix(BODY0, cr(B.paper, B.ground) > cr(B.ink, B.ground) ? B.paper : B.ink, .34), CAP = P.cap || (cr(B.ink, B.ground) >= 1.6 ? B.ink : B.accent);
  const EXT = { bottle: [tp - 730 * u, bt + 100 * u], jar: [tp - 350 * u, bt + 110 * u], can: [tp - 150 * u, bt + 120 * u], box: [tp - 130 * u, bt + 30 * u], bag: [tp - 430 * u, bt + 130 * u], candle: [tp - 420 * u, bt + 110 * u] }[KIND];
  function bodyPath() {
    const c = ctx(); c.beginPath();
    if (KIND === 'bottle') { const n = 150 * u, sh = tp - 70 * u, nk = tp - 330 * u, bb = bt + 100 * u, q = 80 * u; c.moveTo(l, sh); c.bezierCurveTo(l, sh - 150 * u, -n, nk + 150 * u, -n, nk); c.lineTo(-n, tp - 520 * u); c.lineTo(n, tp - 520 * u); c.lineTo(n, nk); c.bezierCurveTo(n, nk + 150 * u, r, sh - 150 * u, r, sh); c.lineTo(r, bb - q); c.quadraticCurveTo(r, bb, r - q, bb); c.lineTo(l + q, bb); c.quadraticCurveTo(l, bb, l, bb - q); c.closePath(); }
    else if (KIND === 'jar') { c.roundRect(l, tp - 150 * u, TW, TH + 260 * u, [150 * u, 150 * u, 110 * u, 110 * u]); }
    else if (KIND === 'can') { const a = 70 * u, y0 = tp - 110 * u, y1 = bt + 100 * u; c.moveTo(l, tp - 20 * u); c.lineTo(l + a, y0); c.lineTo(r - a, y0); c.lineTo(r, tp - 20 * u); c.lineTo(r, bt + 20 * u); c.lineTo(r - a, y1); c.lineTo(l + a, y1); c.lineTo(l, bt + 20 * u); c.closePath(); }
    else if (KIND === 'box') { c.rect(l, tp, TW, TH + 30 * u); }
    else if (KIND === 'bag') { const m = 90 * u, y0 = tp - 400 * u, y1 = bt + 130 * u; c.moveTo(l - m * .55, y0); c.lineTo(r + m * .55, y0); c.lineTo(r + m, tp - 60 * u); c.lineTo(r + m * .8, y1 - 40 * u); c.quadraticCurveTo(r + m * .8, y1, r + m * .4, y1); c.lineTo(l - m * .4, y1); c.quadraticCurveTo(l - m * .8, y1, l - m * .8, y1 - 40 * u); c.lineTo(l - m, tp - 60 * u); c.closePath(); }
    else c.roundRect(l, tp - 220 * u, TW, TH + 330 * u, [24 * u, 24 * u, 120 * u, 120 * u]);
  }
  function behind(t) { // what stands behind the label: the container and its closure
    const c = ctx(), fill = (f) => { c.fillStyle = f; c.fill(); }, rr = (x, y, w, h, q, f) => { c.beginPath(); c.roundRect(x, y, w, h, q); fill(f); };
    if (KIND === 'box') { c.beginPath(); c.moveTo(r, tp); c.lineTo(r + 150 * u, tp - 110 * u); c.lineTo(r + 150 * u, bt - 60 * u); c.lineTo(r, bt + 30 * u); c.closePath(); fill(SK.mix(B.main, B.ink, .45)); c.beginPath(); c.moveTo(l, tp + 1); c.lineTo(l + 150 * u, tp - 110 * u); c.lineTo(r + 150 * u, tp - 110 * u); c.lineTo(r, tp + 1); c.closePath(); fill(SK.mix(B.main, B.paper, .3)); }
    bodyPath(); fill(BODY);
    if (KIND === 'bottle') { rr(-150 * u, tp - 532 * u, 300 * u, 70 * u, 26 * u, SK.mix(BODY, '#000000', .16)); rr(-172 * u, tp - 730 * u, 344 * u, 220 * u, 34 * u, CAP); for (let i = 0; i < 5; i++) { c.fillStyle = SK.mix(CAP, on(CAP, B.paper, 2), .16); c.fillRect((-130 + i * 60) * u, tp - 690 * u, 18 * u, 150 * u); } }
    if (KIND === 'jar') { rr(l + 60 * u, tp - 190 * u, TW - 120 * u, 70 * u, 20 * u, SK.mix(BODY, '#000000', .14)); rr(l + 34 * u, tp - 350 * u, TW - 68 * u, 190 * u, 34 * u, CAP); c.fillStyle = SK.mix(CAP, on(CAP, B.paper, 2), .18); c.fillRect(l + 34 * u, tp - 215 * u, TW - 68 * u, 20 * u); }
    if (KIND === 'can') { rr(l + 54 * u, tp - 150 * u, TW - 108 * u, 50 * u, 22 * u, SK.mix(BODY, '#000000', .2)); rr(l + 74 * u, bt + 84 * u, TW - 148 * u, 36 * u, 16 * u, SK.mix(BODY, '#000000', .28)); }
    if (KIND === 'bag') { c.save(); bodyPath(); c.clip(); c.fillStyle = SK.mix(BODY, B.ink, .12); c.fillRect(l - 200, tp - 400 * u, TW + 400, 120 * u); c.restore(); rr(l - 80 * u, tp - 300 * u, TW + 160 * u, 54 * u, 27 * u, CAP); }
    if (KIND === 'candle') { c.save(); c.beginPath(); c.roundRect(l + 34 * u, tp - 150 * u, TW - 68 * u, 400 * u, 20 * u); fill(B.paper); c.restore(); rr(-9 * u, tp - 250 * u, 18 * u, 110 * u, 6 * u, '#2a2320'); const fl = 1 + Math.sin(t * 9) * .05, yy = tp - 235 * u; c.beginPath(); c.moveTo(Math.sin(t * 5) * 10 * u, yy - 190 * u * fl); c.bezierCurveTo(90 * u, yy - 70 * u, 78 * u, yy, 0, yy); c.bezierCurveTo(-78 * u, yy, -90 * u, yy - 70 * u, Math.sin(t * 5) * 10 * u, yy - 190 * u * fl); fill(B.accent); }
  }
  function shade() { // two flat strips make it round; nothing is bent
    if (KIND === 'box' || KIND === 'bag') return; const c = ctx(); c.save(); bodyPath(); c.clip();
    c.fillStyle = 'rgba(0,0,0,.13)'; c.fillRect(r - TW * .075, tp - 1200, TW * .075 + 9, TH + 2600); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(l + TW * .035, tp - 1200, TW * .035, TH + 2600); c.restore();
  }
  // ---- where it all stands at the end
  let FLOOR = tall ? 370 : 400; const GROUND = B.ground, FLOORC = SK.mix(GROUND, B.accent, .5);
  const bodyH = EXT[1] - EXT[0], bodyW = TW * (KIND === 'bag' ? 1.2 : KIND === 'box' ? 1.17 : 1);
  function place() { // once the pictures are there
    if (placed) return; placed = true; PHOTO = P.image && SK.IMG[P.image] ? P.image : null; if (PHOTO && !tall) FLOOR = 350;
  SF = PHOTO ? (tall ? 560 : 500) / TW : Math.min((tall ? 1100 : 900) / bodyH, (tall ? 680 : 500) / bodyW);
  PX = PHOTO ? (tall ? -200 : -230) : tall ? (KIND === 'box' ? -40 : 0) : -W / 2 + 60 + Math.max(230, bodyW * SF / 2); PY = PHOTO ? FLOOR + 10 - TH / 2 * SF : FLOOR + 26 - EXT[1] * SF;
  }
  function words(t) {
    if (t < T_NAME - .3) return; const c = ctx(), RX = PX + (KIND === 'box' ? TW / 2 + 150 * u : bodyW / 2) * SF + 56, maxW = tall ? 900 : PHOTO ? 940 : W / 2 - 64 - RX, logo = D.logo && SK.IMG[D.logo] ? D.logo : null, wl = (Array.isArray(D.where) ? D.where : [D.where]).filter(Boolean).slice(0, 2);
    const roomH = tall || PHOTO ? (PHOTO ? (tall ? -510 : -190) : PY + EXT[0] * SF) - (tall ? -900 : -500) - 46 - (logo ? (tall ? 240 : 210) : 0) : 1e4;
    const brk = (str, max, size) => { const ws = String(str).split(' '); let best = null; for (let n = 1; n <= Math.min(3, ws.length); n++) { const l = breaks(ws, n), s = Math.min(size, roomH / (n * .98), ...l.map((q) => max / width(q, 1))); if (!best || s > best.s * 1.22) best = { l, s }; } return best; };
    const nm = logo && D.name_in_logo ? { l: [], s: 0 } : brk(D.name || '', maxW, tall ? (logo ? 92 : 136) : logo ? 76 : 118), ws = Math.min(tall ? 72 : 52, ...wl.map((q) => maxW / width(q, 1, 'Inter', 640, -.02)));
    const col = on(GROUND, B.ink), fcol = on(FLOORC, B.ink), cap = caps();
    const pl = logo ? (() => { const im = SK.IMG[logo], g = D.logo_panel === false ? null : D.logo_panel || LIGHT, pad = g ? 28 : 0, k = Math.min((Math.min(maxW, 560) - 2 * pad) / im.width, (tall ? 170 : 150) / im.height); return { im, g, pad, w: im.width * k, h: im.height * k }; })() : null;
    const drawLogo = (x, y) => SK.alpha(out(seg(t, T_NAME, .5)), () => { if (pl.g) { c.beginPath(); c.roundRect(x, y, pl.w + 2 * pl.pad, pl.h + 2 * pl.pad, 20); c.fillStyle = pl.g; c.fill(); } c.drawImage(pl.im, x + pl.pad, y + pl.pad, pl.w, pl.h); });
    if (tall || PHOTO) { // the name over it, where to buy on the floor
      const topOf = PHOTO ? (tall ? -510 : -190) : PY + EXT[0] * SF, hN = nm.l.length * nm.s * .98 + (pl ? pl.h + 2 * pl.pad + (nm.l.length ? 26 : 0) : 0); let y = Math.max(tall ? -890 : -500, (-H / 2 + topOf) / 2 - hN / 2 + (tall ? 18 : 10));
      if (pl) { drawLogo(-pl.w / 2 - pl.pad, y); y += pl.h + 2 * pl.pad + 26; }
      nm.l.forEach((q, i) => rise(q, 0, y + nm.s * (cap + .1) + i * nm.s * .98, nm.s, T_NAME + i * .12, col, { center: 1 }));
      wl.forEach((q, i) => rise(q, 0, FLOOR + (tall ? 128 : 70) + i * ws * 1.2, ws, T_WHERE + i * .14, fcol, { center: 1, f: 'Inter', w: 640, ls: -.02 }));
    } else {
      const x = RX, hh = nm.l.length * nm.s * .98 + wl.length * ws * 1.25 + 56 + (pl ? pl.h + 2 * pl.pad + 30 : 0); let y = -30 - hh / 2;
      if (pl) { drawLogo(x, y); y += pl.h + 2 * pl.pad + 30; }
      nm.l.forEach((q, i) => rise(q, x, y + nm.s * (cap + .1) + i * nm.s * .98, nm.s, T_NAME + i * .12, col)); y += nm.l.length * nm.s * .98 + 34;
      const p = io(seg(t, T_WHERE - .2, .5)); c.fillStyle = cr(B.main, GROUND) > 1.6 ? B.main : col; c.fillRect(x, y, maxW * p, 8); y += 22;
      wl.forEach((q, i) => rise(q, x, y + ws * (1 + i * 1.22), ws, T_WHERE + i * .14, col, { f: 'Inter', w: 640, ls: -.02 }));
    }
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      place();
      const c = ctx(), q = io(seg(t, T_BACK, LAND - T_BACK)), tr = out(seg(t, T_BACK - .02, .4)), s = Math.exp(lerp(0, Math.log(SF), q)), J = 0;
      if (q > 0) {
        c.fillStyle = GROUND; c.fillRect(-W, -H, 2 * W, 2 * H);
        const fl = lerp(H / 2 + 60, FLOOR, out(seg(t, T_BACK + .35, .7))); c.fillStyle = FLOORC; c.fillRect(-W, fl, 2 * W, H);
        if (PHOTO) { // the maker's own photo comes up beside the label
          const im = SK.IMG[PHOTO], k = out(seg(t, LAND - .35, .6)), bw = tall ? 480 : 460, bh = tall ? 860 : 520, kk = P.cut === false ? Math.max(bw / im.width, bh / im.height) : Math.min(bw / im.width, bh / im.height), iw = im.width * kk, ih = im.height * kk, x = tall ? 270 : 280, y = (P.cut === false ? FLOOR + 10 - bh : FLOOR + 26 - ih) + (1 - k) * 120;
          SK.alpha(k, () => { c.save(); if (P.cut === false) { c.beginPath(); c.roundRect(x - bw / 2, y, bw, bh, 30); c.clip(); c.drawImage(im, x - iw / 2, y + (bh - ih) / 2, iw, ih); } else c.drawImage(im, x - iw / 2, y, iw, ih); c.restore(); });
        }
        const sh = out(seg(t, LAND - .25, .5)); if (sh > 0 && !PHOTO) { c.save(); c.globalAlpha *= .2 * sh; c.fillStyle = B.ink; c.beginPath(); c.ellipse(PX + 46, FLOOR + 24, bodyW * SF * .58, 20, 0, 0, TAU); c.fill(); c.restore(); }
      }
      const land = t > LAND - .1 ? Math.exp(-(t - LAND + .1) * 7) * Math.sin((t - LAND + .1) * 22) * .02 : 0, base = PHOTO ? PY : FLOOR + 26;
      c.save();
      if (q >= 1 || land) { c.translate(0, base); c.scale(1 + land, 1 - land); c.translate(0, -base); }
      c.translate(lerp(0, PX, q), lerp(YC, PY, q)); c.scale(s, s);
      if (q > 0 && !PHOTO) behind(t);
      c.save(); c.beginPath();
      if (q > 0) c.rect(lerp(-W / 2 - 200, l, tr), lerp(-H / 2 - 200 - YC, tp, tr), lerp(W + 400, TW, tr), lerp(H + 400, TH, tr)); else c.rect(-W, -H * 1.5, 2 * W, 3 * H);
      c.clip(); c.translate(0, -YC); label(t); c.restore();
      if (q > 0 && !PHOTO) SK.alpha(seg(t, T_BACK, .4), shade);
      c.restore();
      words(t);
    },
    sound: {
      score() {
        const b = [], k = [], m = [], ch = [['E2', 'G3+B3+E4'], ['G2', 'G3+B3+D4'], ['A2', 'A3+C4+E4'], ['B2', 'A3+B3+D#4+F#4'], ['E2', 'G3+B3+D4+F#4']];
        for (let i = 0; i < 5; i++) { const s = i * 4, [r, v] = ch[i]; if (s >= 18) break; b.push(`${s} ${r} .4`, `${s + .75} ${r} .25`, `${s + 1.5} ${r} .4`); k.push(`${s + 1} ${v} .2`); if (s + 2 < 18) { b.push(`${s + 2} ${r} .4`, `${s + 2.75} ${r} .25`, `${s + 3.5} ${r} .3`); k.push(`${s + 2.5} ${v} .2`, `${s + 3} ${v} .2`); } else k.push(`${s} ${v} 1.8`); }
        ['2 E5 .2', '2.5 G5 .2', '4 E5 .2', '4.75 G5 .2', '5.5 A5 .2', '6 B5 .4', '7 A5 .2', '7.5 G5 .2', '8 C6 .3', '8.75 B5 .2', '9.5 A5 .4', '10 B5 .2', '10.5 D#6 .2', '11 F#6 .4', '12 E6 .6', '13 B5 .3', '13.5 G5 .3', '14 E5 .5', '15 F#5 .4', '16 G5 .3', '16.5 B5 .3', '17 E6 .8'].forEach((x) => m.push(x));
        return { bpm: 120, drum_gain: .5, events: [{ inst: 'acoustic_bass', vel: .7, notes: b.join('; ') }, { inst: 'electric_piano_1', vel: .4, notes: k.join('; ') }, { inst: 'marimba', vel: .42, notes: m.join('; ') }, { type: 'drums', from: 0, bars: 4, kit: { kick: 'o...o...o...o...', snare: '....o.......o...', hat: '..o...o...o...o.' }, vel: .5 }] };
      },
      sfx() {
        const o = [{ t: .5, fx: 'tick', db: -24 }];
        LOCKS.forEach((b, i) => { o.push({ t: b - .1, fx: 'whoosh', db: -27, args: { sec: .22, f0: 500, f1: 1600 } }, { t: b + .06, fx: 'thunk', db: -19 }); });
        o.push({ t: T_BACK - .05, fx: 'whoosh', db: -21, args: { sec: .9, f0: 1500, f1: 220 } }, { t: LAND - .08, fx: 'thunk', db: -17 }, { t: T_WHERE, fx: 'chime', db: -28 });
        return o;
      },
    },
  });
})();
