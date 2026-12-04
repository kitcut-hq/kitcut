/* A B2B ad, one scene: one split-flap board fills the frame. Its flaps clatter into the buyer's problem, then
   into giant figures (each flap carries a slice of them), then the promise; the whole board fills with letters,
   everything falls blank but the flaps that spell the name, and those turn to the brand's colour. 120 bpm.
   Every word, colour and picture is content.json's. */
(function () {
  'use strict';
  const { clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, ctx = () => SK.ctx(), PI = Math.PI;
  const FONT = 'Oswald', DARK = '#15161a', LIGHT = '#fbfaf6';
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.board }); SK.KIT.font = FONT;
  const tall = H > W * 1.2, wide = W > H * 1.2, END = SK.LENGTH || 10, NOISE = 8, NAME = 8.5;
  const seg = (t, a, d) => clamp((t - a) / d), io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const hash = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
  const on = (g, want, min = 4.2) => (want && SK.contrast(want, g) >= min ? want : SK.contrast(B.board, g) >= min ? B.board : SK.contrast(DARK, g) > SK.contrast(LIGHT, g) ? DARK : LIGHT);
  const UP = (s) => String(s ?? '').toLocaleUpperCase(D.lang || undefined).trim();
  const list = (a) => (Array.isArray(a) ? a : a ? [a] : []).map(UP).filter(Boolean);
  const CH = (s) => Array.from(s);

  // what the board says
  const problem = list(D.problem).slice(0, 3), promise = list(D.promise).slice(0, 3);
  const beats = (D.beats || []).map((b) => ({ big: UP(b.big), label: String(b.label || '') })).filter((b) => b.big).slice(0, 3);
  const words = UP(D.name).split(/\s+/).filter(Boolean);
  const longest = Math.max(5, ...[...problem, ...promise, ...words].map((s) => CH(s).length));

  // the board: whole cells where words go, more of them running off every edge
  const M0 = tall ? 78 : wide ? 0 : 60, M1 = tall ? 122 : M0;
  let CW, CHH, C, R, X0, Y0;
  if (wide) { // the lines sit on the middle of a longer board
    R = 4; CHH = 228; C = clamp(longest, 12, 14); C += C % 2; CW = Math.floor(W * .925 / C); CW -= CW % 2; X0 = -C * CW / 2; Y0 = -R * CHH / 2;
  } else {
    C = clamp(longest, 7, 10); CW = Math.floor((W - M0 - M1) / C); CHH = Math.round(CW * (tall ? 1.78 : 1.56) / 2) * 2;
    if (tall) { R = Math.min(8, Math.floor((H * .8 - 120) / CHH)); Y0 = -H / 2 + Math.round(H * .8 - R * CHH - 12); }
    else { R = Math.min(6, Math.floor((H - 40) / CHH)); if (R < 5) { R = 5; CHH = Math.floor((H - 70) / 10) * 2; } Y0 = -Math.round(R * CHH / 2); }
    X0 = -W / 2 + M0;
  }
  const L = R - 1, TW = C * CW, GAP = Math.max(3, Math.round(CW * .032)), RAD = Math.round(CW * .075);
  const c0 = -Math.ceil((X0 + W / 2) / CW), c1 = C + Math.ceil((W / 2 - X0 - TW) / CW), r0 = -Math.ceil((Y0 + H / 2) / CHH), r1 = Math.ceil((H / 2 - Y0) / CHH);
  const cells = [];
  for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) {
    if (r === L && c >= 0 && c < C) { if (!c) cells.push({ r, c: 0, x: X0, y: Y0 + r * CHH, w: TW, h: CHH, wide: 1 }); continue; } // one wide flap, for a sentence
    cells.push({ r, c, x: X0 + c * CW, y: Y0 + r * CHH, w: CW, h: CHH });
  }
  const key = (r, c) => r + ',' + c;
  // lines of one word or more, packed to the board's width
  const pack = (ws) => ws.reduce((a, w) => { const l = a[a.length - 1]; if (l && CH(l + ' ' + w).length <= C) a[a.length - 1] = l + ' ' + w; else a.push(w); return a; }, []);
  const nameL = pack(words).slice(0, 3);
  let LOGO = null; // read once the pictures are in

  // colours
  const BOARD = B.board, MAIN = B.main, PAPER = B.paper || LIGHT, ACC = B.accent || PAPER;
  const lift = (g, k) => SK.mix(g, SK.contrast(g, '#000000') < 2.2 ? '#ffffff' : '#000000', k);
  const CHASSIS = SK.mix(BOARD, '#000000', SK.contrast(BOARD, '#000000') > 8 ? .62 : .5);
  const CHIP = [MAIN, ACC, PAPER].find((k) => SK.contrast(k, BOARD) >= 2.3) || on(BOARD, null);

  // ---- pages: everything the board can show, painted once, whole
  const S = 1; let pages = null;
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  function glyph(c, s, x, y, col, sc = 1) { // one letter, filling its flap
    if (!s || s === ' ') return;
    const size = Math.min(CHH * .84, CW * 1.62) * sc; c.font = `600 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col;
    const ms = c.measureText(s), w = ms.width, hi = ms.actualBoundingBoxAscent, acc = hi > size * .93 ? size * .86 / hi : 1, k = Math.min(1.12, CW * .86 / w), cap = size * .81, ky = (.5 + .5 * clamp(k, .72, 1)) * acc; // an accent has to fit its flap too
    c.save(); c.translate(x + CW / 2, y + CHH / 2 + cap / 2 * (acc < 1 ? 1 : ky)); c.scale(k, ky); c.fillText(s, 0, 0); c.restore();
  }
  function page(o) {
    const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const c = cv.getContext('2d');
    c.scale(S, S); const gapc = (f) => (SK.contrast(f, '#000000') > 5 ? SK.mix(f, '#000000', .34) : SK.mix(f, '#000000', .55)), chas = gapc(o.ground); c.fillStyle = chas; c.fillRect(0, 0, W, H); c.translate(W / 2, H / 2);
    const ink = on(o.ground, o.ink), content = new Set(), g = o.ground, chip = o.chips || {};
    for (const k of cells) {
      const f = chip[key(k.r, k.c)] || g, x = k.x + GAP / 2, y = k.y + GAP / 2, w = k.w - GAP, h = k.h - GAP;
      rr(c, x, y, w, h, RAD); c.fillStyle = f; c.fill();
      c.save(); rr(c, x, y, w, h, RAD); c.clip(); c.fillStyle = lift(f, .055); c.fillRect(x, y + h / 2, w, h / 2); c.restore();
    }
    c.save(); c.beginPath(); for (const k of cells) c.roundRect(k.x + GAP / 2, k.y + GAP / 2, k.w - GAP, k.h - GAP, RAD); c.clip();
    const put = (r, col, s, color) => { if (s !== ' ') { content.add(key(r, col)); glyph(c, s, X0 + col * CW, Y0 + r * CHH, color); } };
    (o.lines || []).forEach((l, i) => {
      const r = o.row + i, a = CH(l);
      if (a.length <= C) { const s = wide ? Math.floor((C - a.length) / 2) : 0; a.forEach((x, j) => { const cc = j + s, f = chip[key(r, cc)]; put(r, cc, x, f ? on(f, o.chipInk, 4) : ink); }); }
      else { c.font = `600 100px ${FONT}`; const size = Math.min(CHH * .735, 100 * TW * .97 / c.measureText(l).width); c.font = `600 ${size}px ${FONT}`; c.textAlign = wide ? 'center' : 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = chip[key(r, 0)] ? on(chip[key(r, 0)], o.chipInk, 4) : ink; c.fillText(l, wide ? 0 : X0 + 6, Y0 + r * CHH + CHH / 2 + size * .405); for (let j = 0; j < C; j++) content.add(key(r, j)); }
    });
    if (o.fill) for (const k of cells) if (!k.wide && !content.has(key(k.r, k.c)) && o.fill(k)) put(k.r, k.c, o.fill(k), SK.mix(g, ink, o.dim ?? 1));
    if (o.big) { // one figure over many flaps
      const av = L * CHH, a = document.createElement('canvas').getContext('2d'); a.font = `700 200px ${FONT}`;
      const part = (str) => { const m = /^(\S*\d\S*)\s+(\S{1,5})$/.exec(str); return m ? [m[1], m[2]] : [str, '']; }, [n, u] = part(o.big), [fn, fu] = part(o.fit || o.big), uq = .42;
      const bw = a.measureText(fn).width + (fu ? (a.measureText(fu).width + 34) * uq : 0), capMax = Math.min(av * .95, CHH * (wide ? 2.86 : 4.9)), size = Math.min(200 * TW * .985 / bw, capMax / .81);
      const sx = clamp((wide ? .8 : .985) * TW / (bw * size / 200), 1, 1.32), ww = bw * size / 200 * sx, lx = wide ? -ww / 2 : X0 + TW * .005, cap = size * .81; // a narrow figure is drawn wider
      const base = Math.round(Y0 + av - (tall ? CHH * .12 + Math.max(0, av - cap) * .3 : (av - cap) / 2));
      c.save(); c.translate(lx, base); c.scale(sx, 1); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = ink; c.font = `700 ${size}px ${FONT}`; c.fillText(n, 0, 0);
      if (u) { const x = c.measureText(n).width + size * .05; c.font = `700 ${size * uq}px ${FONT}`; c.fillText(u, x, 0); } c.restore();
      for (const k of cells) if (k.y + k.h > base - cap * 1.03 && k.y < base && k.x + k.w > lx && k.x < lx + ww && k.r < L) content.add(key(k.r, k.c));
    }
    if (o.stack && o.stack.length) { // whole lines, as large as the board holds, over many flaps
      const a = document.createElement('canvas').getContext('2d'), n = o.stack.length, av = L * CHH; a.font = `700 200px ${FONT}`; const bw = Math.max(...(o.fits || o.stack).map((l) => a.measureText(l).width));
      const acc = (o.fits || o.stack).some((l) => a.measureText(l).actualBoundingBoxAscent > 190), lead = acc ? 1.12 : .97, size = Math.min(200 * TW * .985 / bw, av * .98 / (n * lead), CHH * 2.1), sx = clamp(TW * .985 / (bw * size / 200), 1, wide ? 1.5 : 1.32), cap = size * .81, tot = cap + (n - 1) * size * lead;
      const y0 = Y0 + (acc && n > 2 ? av - tot - CHH * .12 : (av - tot) / (tall ? 1.75 : 2)) + cap;
      o.stack.forEach((l, i) => { const ww = a.measureText(l).width * size / 200 * sx, lx = wide ? -ww / 2 : X0 + TW * .005, y = Math.round(y0 + i * size * lead);
        c.save(); c.translate(lx, y); c.scale(sx, 1); c.font = `700 ${size}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = ink; c.fillText(l, 0, 0); c.restore();
        for (const k of cells) if (k.r >= 0 && k.r < L && k.y + k.h > y - cap * (acc ? 1.3 : 1) && k.y < y && k.x + k.w > lx && k.x < lx + ww) content.add(key(k.r, k.c)); });
    }
    if (o.label) {
      c.font = `500 100px ${FONT}`; const size = Math.min(CHH * .56, 100 * (TW - CW * .7) / c.measureText(o.label).width); c.font = `500 ${size}px ${FONT}`; c.textAlign = wide ? 'center' : 'left'; c.textBaseline = 'alphabetic';
      c.fillStyle = o.labelChip ? on(o.labelChip, o.chipInk) : ink; c.fillText(o.label, wide ? 0 : X0 + CW * .26, Y0 + L * CHH + CHH / 2 + size * .37); content.add(key(L, 0));
    }
    c.restore();
    // the hinge, and its two pins
    for (const k of cells) { c.fillStyle = chip[key(k.r, k.c)] ? gapc(chip[key(k.r, k.c)]) : chas; const y = k.y + k.h / 2, q = Math.max(2, GAP * .5); c.fillRect(k.x, y - q / 2, k.w, q); const ph = CHH * .085, pw = GAP * .8; c.fillRect(k.x, y - ph / 2, GAP / 2 + pw, ph); c.fillRect(k.x + k.w - GAP / 2 - pw, y - ph / 2, GAP / 2 + pw, ph); }
    return { cv, content, ground: g };
  }
  const POOL = (() => { const s = [...new Set(CH([...problem, ...promise, ...words].join('')))].filter((x) => /\p{L}|\d/u.test(x)); return s.length > 4 ? s : CH('AEILNORST'); })();
  const any = (r, c, n) => POOL[Math.floor(hash(r + 3, c + 9, n) * POOL.length)];
  const roll = (s, n) => CH(s).map((x, i) => (/\d/.test(x) ? String(Math.floor(hash(i + 1, n, s.length) * 10)) : /\p{L}/u.test(x) && !/\d/.test(s) ? any(i, n, 4) : x)).join('');

  // ---- what happens when
  const at = beats.length === 3 ? [2, 3.5, 5] : beats.length === 2 ? [2, 4] : [2.5];
  const PROM = [3, 5, 6, 6.5][beats.length], TR = [];
  function build() {
    LOGO = D.logo && SK.IMG[D.logo] ? D.logo : null;
    const mid = (n) => Math.max(0, Math.floor((L - n + (tall ? 1 : .5)) / 2)), rowP = mid(problem.length);
    const textPage = (lines, row, ground, ink) => {
      const p = page({ lines, row, ground, ink }), mids = [0, 1, 2].map((n) => page({ ground, ink, row, lines: lines.map((l, i) => (CH(l).length > C ? '' : CH(l).map((x, j) => any(i, j, n + row)).join(''))) }));
      return { p, mids };
    };
    const a = textPage(problem, rowP, BOARD, PAPER);
    TR.push({ t: -9, mids: a.mids, to: a.p, from: a.mids[0], hook: rowP });
    const G = [MAIN, beats.length > 2 ? PAPER : ACC, ACC];
    let last = a.p;
    beats.forEach((b, i) => {
      const o = { ground: G[i], ink: i === 1 && beats.length > 2 ? BOARD : PAPER, label: b.label }, p = page({ ...o, big: b.big });
      TR.push({ t: at[i], from: last, mids: [page({ ...o, big: roll(b.big, i * 3 + 1), fit: b.big, label: '' }), page({ ...o, big: roll(b.big, i * 3 + 2), fit: b.big, label: '' })], to: p, order: ['lr', 'up', 'rl'][i], big: 1 }); last = p;
    });
    const po = { ground: beats.length > 2 ? MAIN : PAPER, ink: beats.length > 2 ? PAPER : BOARD, fits: promise }, q = { p: page({ ...po, stack: promise }), mids: [1, 2].map((n) => page({ ...po, stack: promise.map((l) => roll(l.replace(/\d/g, 'A'), n + 20)) })) };
    TR.push({ t: PROM, from: last, mids: q.mids, to: q.p, order: 'down', big: 1 });
    const n = nameL.length, pr = LOGO ? Math.max(1, Math.min(tall ? 3 : 2, L - n - (tall ? 1 : 0))) : 0;
    const row = LOGO ? Math.min(L - n, pr + (tall ? Math.floor((L - n - pr) / 2) : 0)) : Math.max(0, Math.floor((L - n + (tall ? 1 : .5)) / 2)), chips = {}, soft = {};
    nameL.forEach((l, i) => { const m = CH(l).length, s = m <= C ? (wide ? Math.floor((C - m) / 2) : 0) : 0; for (let j = 0; j < Math.min(m, C); j++) if (m > C || CH(l)[j] !== ' ') chips[key(row + i, j + s)] = CHIP; });
    const noise = (k) => page({ ground: BOARD, ink: PAPER, lines: k ? nameL : [], row, fill: (x) => any(x.r, x.c, k ? 0 : 5), dim: k ? .62 : .62 });
    const n0 = noise(0), n1 = noise(1);
    TR.push({ t: NOISE, from: q.p, mids: [n0], to: n1, order: 'diag', dense: 1 });
    const logoTop = LOGO && tall ? Math.max(0, row - pr - 0) : 0;
    if (LOGO) pages.panel = { x: X0 + (wide ? Math.floor((C - Math.min(C, 8)) / 2) * CW : 0), y: Y0 + logoTop * CHH, w: wide ? Math.min(C, 8) * CW : TW, h: pr * CHH };
    const fin = page({ ground: BOARD, ink: PAPER, lines: nameL, row, chips, chipInk: PAPER, label: D.link || '' });
    TR.push({ t: NAME, from: n1, mids: [n0], to: fin, order: 'out', blank: 1 });
    pages.nameRow = row;
  }
  const DUR = .115, FALL = .16, SETTLE = .2;
  function plan(tr, k) { // when this flap starts and how many times it turns
    const h = hash(k.r, k.c, tr.t), u = (k.x + k.w / 2 + W / 2) / W, v = (k.y + k.h / 2 + H / 2) / H, id = key(k.r, k.c), has = tr.to.content.has(id) || tr.from.content.has(id);
    if (tr.hook !== undefined) { // line by line, on the beat; the first is up already
      const i = k.r - tr.hook, n = tr.to.content.has(id) || (i >= 0 && i < problem.length && k.c >= 0 && k.c < CH(problem[i]).length) ? 12 + Math.floor(h * 5) : 0;
      const land = i <= 0 ? -1 : i * .5 - .06 + k.c * .035; return { d: land - n * DUR, n, abs: 1 };
    }
    const w = { lr: u * .8 + h * .1, rl: (1 - u) * .8 + h * .1, up: (1 - v) * .75 + u * .2, down: v * .8 + h * .08, diag: (u + v) * .36 + h * .1, out: Math.hypot((u - .5) * 1.1, (v - .45) * 1.1) + h * .16 }[tr.order || 'lr'];
    if (tr.blank) { const keep = tr.to.content.has(id); return { d: keep ? .02 + u * .34 : w * .5 - .16, n: 1 }; }
    return { d: w * .46 - .2, n: has ? (tr.big ? 2 + (h > .5) : tr.dense ? 1 + (h > .4) : 2 + Math.floor(h * 2.5)) : tr.dense ? 1 : 1 + (h > .86) };
  }
  function pose(tr, k, t) { // -> {a, b, th}: the page shown, the one under it, how far the flap has fallen
    const p = tr.plan.get(k), s = t - (p.abs ? 0 : tr.t) - p.d, sq = (j) => (j >= p.n ? tr.to : tr.mids[(j - 1) % tr.mids.length]);
    if (!p.n || s < 0) return p.n ? { a: tr.from, b: tr.from, th: 0 } : { a: tr.to, b: tr.to, th: 0 };
    const j = Math.min(p.n - 1, Math.floor(s / DUR)), q = s - j * DUR, a = j ? sq(j) : tr.from, b = sq(j + 1);
    if (j < p.n - 1) return { a, b, th: PI * clamp(q / DUR) ** 1.5 };
    if (q < FALL) return { a, b, th: PI * (q / FALL) ** 2 };
    const v = (q - FALL) / SETTLE; if (v >= 1) return { a: b, b, th: 0 };
    return { a, b, th: PI - (v < .62 ? .5 * Math.sin(PI * v / .62) : .13 * Math.sin(PI * (v - .62) / .38)) };
  }
  // a flap that is not needed still turns over now and then, on the beat
  function idle(tr, k, t) {
    const b = Math.floor(t / .5), q = t - b * .5 - hash(k.r, k.c, 5) * .12, fin = tr.blank && t > NAME + .6 && tr.to.content.has(key(k.r, k.c)) && !k.wide;
    if (fin) { const s = t - (NAME + .68) - k.c * .045 - (k.r - pages.nameRow) * .12; return s > 0 && s < FALL + SETTLE ? s : -1; }
    if (tr.to.content.has(key(k.r, k.c)) || k.wide || t < tr.t + .85 || hash(k.r, k.c, b) > .045) return -1;
    return q > 0 && q < FALL + SETTLE ? q : -1;
  }
  function drawCell(k, t) {
    let tr = TR[0]; for (const x of TR) if (t >= x.t + x.plan.get(k).d || x === tr) tr = x;
    let { a, b, th } = pose(tr, k, t);
    if (!th) { const q = idle(tr, k, t); if (q >= 0) { const v = (q - FALL) / SETTLE; a = b = tr.to; th = q < FALL ? PI * (q / FALL) ** 2 : PI - (v < .62 ? .5 * Math.sin(PI * v / .62) : .13 * Math.sin(PI * (v - .62) / .38)); } }
    const c = ctx(), hh = k.h / 2, part = (pg, top) => c.drawImage(pg.cv, (k.x + W / 2) * S, (k.y + H / 2 + (top ? 0 : hh)) * S, k.w * S, hh * S, k.x, k.y + (top ? 0 : hh), k.w, hh);
    if (th <= .0001) { part(a, 1); part(a, 0); return null; }
    part(b, 1); part(a, 0);
    const lit = Math.sin(th), x = k.x + GAP / 2, w = k.w - GAP;
    // its shadow runs ahead of it, down the lower half
    c.fillStyle = `rgba(0,0,0,${.34 * lit})`; c.fillRect(x, k.y + hh, w, (hh - GAP / 2) * clamp(th / PI * 1.25));
    return () => flap(k, th < PI / 2 ? a : b, th);
  }
  function flap(k, pg, th) { // the falling half, in strips so its free edge comes towards us
    const c = ctx(), hh = k.h / 2, top = th < PI / 2, f = Math.abs(Math.cos(th)), z = Math.sin(th), n = 6, y0 = k.y + hh, g = GAP / 2;
    const grow = (u) => 1 + .13 * z * u * Math.min(1, CW / k.w * 1.4);
    for (let i = 0; i < n; i++) { // strip i, from the hinge outwards
      const u0 = i / n, u1 = (i + 1) / n, sy = (top ? hh * (1 - u1) : hh + hh * u0), persp = (u) => hh * f * u * (1 + .1 * z * u);
      const dy0 = persp(u0), dy1 = persp(u1) + .6, gw = grow((u0 + u1) / 2), w = (k.w - GAP) * gw, dx = k.x + k.w / 2 - w / 2;
      c.drawImage(pg.cv, (k.x + W / 2 + g) * S, (k.y + H / 2 + sy) * S, (k.w - GAP) * S, hh / n * S, dx, top ? y0 - dy1 : y0 + dy0, w, dy1 - dy0);
    }
    const e = hh * f * (1 + .1 * z), w0 = k.w - GAP, w1 = w0 * grow(1), cx = k.x + k.w / 2, dir = top ? -1 : 1;
    c.fillStyle = top ? `rgba(0,0,0,${.3 * z})` : `rgba(255,255,255,${.12 * z})`;
    c.beginPath(); c.moveTo(cx - w0 / 2, y0); c.lineTo(cx + w0 / 2, y0); c.lineTo(cx + w1 / 2, y0 + dir * e); c.lineTo(cx - w1 / 2, y0 + dir * e); c.closePath(); c.fill();
    c.fillStyle = lift(pg.ground, .32); c.globalAlpha = z; c.fillRect(cx - w1 / 2, y0 + dir * e - 1.5, w1, 3); c.globalAlpha = 1;
  }
  SK.film({
    duration: END, camera: SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]), speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      if (!pages) { pages = {}; build(); for (const tr of TR) { tr.plan = new Map(); for (const k of cells) tr.plan.set(k, plan(tr, k)); } }
      const c = ctx(), over = []; c.fillStyle = CHASSIS; c.fillRect(-W, -H, 2 * W, 2 * H); c.imageSmoothingQuality = 'high';
      for (const k of cells) { const f = drawCell(k, t); if (f) over.push(f); }
      over.forEach((f) => f());
      if (pages.panel) { // the logo: flat and still, on one plain panel that slides over the flaps
        const P = pages.panel, p = io(seg(t, NAME + .1, .6)); if (p > 0) {
          const g = D.logo_panel || LIGHT; c.save(); c.beginPath(); c.rect(P.x, P.y, P.w * p, P.h); c.clip(); c.fillStyle = g; rr(c, P.x + GAP / 2, P.y + GAP / 2, P.w - GAP, P.h - GAP, RAD); c.fill();
          SK.logo(LOGO, P.x + P.w / 2, P.y + P.h / 2, { w: P.w * .74, h: P.h * (wide ? .78 : .64) }); c.restore();
        }
      }
    },
    sound: {
      score() { // a dry pulse under the clatter; the chord opens on the name
        const ch = [['A1', 'A3+C4+E4'], ['A1', 'A3+C4+E4'], ['F1', 'A3+C4+F4'], ['F1', 'A3+C4+F4'], ['C2', 'G3+C4+E4'], ['C2', 'G3+C4+E4'], ['G1', 'G3+B3+D4'], ['G1', 'G3+B3+D4']], b = [], k = [], m = [];
        for (let i = 0; i < 8; i++) { const s = i * 2, [r, v] = ch[i]; b.push(`${s} ${r} .4`, `${s + .75} ${r} .3`, `${s + 1.5} ${r} .4`); k.push(`${s + .5} ${v} .3`, `${s + 1.5} ${v} .25`); }
        'A4 C5 E5 C5 A4 C5 E5 G5 F4 A4 C5 A4 F4 A4 C5 E5 G4 C5 E5 C5 G4 C5 E5 G5 G4 B4 D5 B4'.split(' ').forEach((n, i) => m.push(`${4 + i * .5} ${n} .3`));
        k.push('17 C4+E4+G4+C5 4'); b.push('17 C2 4'); m.push('17 C5 1', '17.5 E5 1', '18 G5 1', '18.5 C6 2.4');
        return { bpm: 120, drum_gain: .45, events: [{ inst: 'electric_bass_finger', vel: .6, notes: b.join('; ') }, { inst: 'electric_piano_1', vel: .38, notes: k.join('; ') }, { inst: 'marimba', vel: .34, notes: m.join('; ') },
          { type: 'drums', from: 4, bars: 3, kit: { kick: 'o...o...o...o...', shaker: '..o...o...o...o.' }, vel: .5 }] };
      },
      sfx() { // the board itself: a dense rattle of small flaps as each wave crosses, and the one that lands last
        const o = [], run = (t, sec, rate, db, seed) => o.push({ t, fx: 'keys', db: db + 8, args: { sec, rate, seed } });
        run(0, 1.15, 46, -19, 3); o.push({ t: .55, fx: 'click', db: -18 }, { t: 1.05, fx: 'click', db: -18 });
        [...at.slice(0, beats.length), PROM].forEach((t, i) => { run(Math.max(0, t - .18), .8, 85, -16, 11 + i); run(t - .1, .55, 70, -20, 31 + i); o.push({ t: t + .5, fx: 'thunk', db: -20 }); });
        run(NOISE - .18, .85, 110, -15, 41); run(NAME - .1, .6, 100, -16, 43); o.push({ t: NAME + .4, fx: 'thunk', db: -16 }, { t: NAME + .5, fx: 'chime', db: -30 });
        run(NAME + .68, .5, 14, -21, 51);
        for (let t = 1.5; t < END - .5; t += .5) o.push({ t: t + .05, fx: 'click', db: -22 });
        return o;
      },
    },
  });
})();
