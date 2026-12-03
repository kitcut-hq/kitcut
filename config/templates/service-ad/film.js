/* A service ad, one idea: the word that gets fixed. Two or three giant words start wrong in the way the
   service fixes (mess: tilted | scrambled | scattered | many); a rule runs under them and every letter
   it passes drops home; on the beat the rules open into the brand's ground, the words step up and the
   promise, the name and one contact land under them; then it all slips again and loops.
   120 bpm, 8 s. Every word and colour is content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, TAU = Math.PI * 2;
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.paper }); SK.KIT.font = 'Inter';
  const BIG = 'Sofia Sans Condensed', END = SK.LENGTH || 8, tall = H > W * 1.2, ctx = () => SK.ctx();
  const DARK = '#15171a', LIGHT = '#fffdf8', cr = SK.contrast;
  const on = (g, want, min = 4) => (cr(want, g) >= min ? want : cr(DARK, g) > cr(LIGHT, g) ? DARK : LIGHT);
  const MAIN = cr(B.main, B.paper) >= 1.35 ? B.main : on(B.paper, B.ink); // the wipe has to show
  const INKP = on(B.paper, B.ink), INKM = on(MAIN, B.paper), ACC = cr(B.accent, MAIN) >= 2 ? B.accent : INKM, ACCT = cr(B.accent, MAIN) >= 3 ? B.accent : INKM;
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-5.6 * u) * Math.cos(u * 8.6) * (1 - u));
  const rnd = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const kindOf = { tilted: 1, scrambled: 1, scattered: 1, many: 1 }, MESS = kindOf[D.mess] ? D.mess : 'tilted';
  const FIX = 1.22, SPAN = .7, LOCK = 2, WAVE = 3, STEP = 3.42, LEAVE = 7.3;
  // ---- the words, measured once the face is there
  let L = null; const SY = tall ? 1.36 : 1.1; // the face stands taller in a tall frame
  const words = (D.word || []).map(String).filter(Boolean).slice(0, 3);
  const bigFont = (s) => `900 ${s}px "${BIG}"`;
  function layout() {
    if (L) return L;
    const c = ctx(), M = tall ? 72 : 64, maxW = W - 2 * M - (tall ? 16 : 0), maxH = tall ? 1180 : 860;
    c.save(); c.font = bigFont(200); c.textAlign = 'left';
    const ws = words.map((l) => c.measureText(l).width), size = Math.min(200 * maxW / Math.max(...ws), maxH / (words.length * .9 * SY), (tall ? 640 : 520) / SY * 1.1);
    c.restore();
    const k = size / 200, pitch = size * .88 * SY, cap = size * .66 * SY, bw = Math.max(...ws) * k, n = words.length, bh = cap + (n - 1) * pitch + size * .2;
    const lets = []; c.save(); c.font = bigFont(size);
    words.forEach((l, li) => { let pre = ''; [...l].forEach((ch, ci) => { const x0 = c.measureText(pre).width; pre += ch; const w = c.measureText(pre).width - x0; if (ch.trim()) lets.push({ ch, li, ci, w, x: x0 + w / 2, y: cap + li * pitch, k: lets.length }); }); });
    c.restore();
    L = { size, pitch, cap, bw, bh, n, lets, ws: ws.map((w) => w * k), X0: -W / 2 + M, Y0: -bh / 2 - (tall ? 90 : 10), maxW, M };
    // ---- how each letter is wrong: an offset from its own place (block coordinates), an angle, a scale
    const N = lets.length;
    if (MESS === 'tilted') lets.forEach((a, i) => { const s = i % 2 ? 1 : -1, big = rnd(i + 4) > .72; a.dx = 0; a.dy = (rnd(i + 9) - .45) * size * .34; a.r = s * (big ? .46 : .1 + rnd(i + 2) * .2); a.sc = 1; });
    if (MESS === 'scrambled') words.forEach((l, li) => {
      const row = lets.filter((a) => a.li === li), m = row.length, put = (key, ord) => { let x = 0; const gap = (L.ws[li] - row.reduce((s, a) => s + a.w, 0)) / Math.max(1, m - 1); ord.forEach((j) => { const a = row[j]; a[key] = x + a.w / 2 - a.x; x += a.w + gap; }); };
      const ord = [...Array(m).keys()]; for (let i = m - 1; i > 0; i--) { const j = Math.floor(rnd(i * 3 + li * 17 + 5) * i); [ord[i], ord[j]] = [ord[j], ord[i]]; } // Sattolo: no letter keeps its place
      put('dx', ord); const o2 = ord.slice(); if (m > 2) { const p = Math.floor(rnd(li + 31) * (m - 1)); [o2[p], o2[p + 1]] = [o2[p + 1], o2[p]]; } put('dx2', o2);
      row.forEach((a, i) => { a.dy = 0; a.r = i % 3 === 1 ? Math.PI + .06 : (i % 2 ? 1 : -1) * .05; a.sc = 1; });
    });
    if (MESS === 'scattered') {
      const aw = W - 150, ah = tall ? H - 420 : H - 170, cy = tall ? -70 : 0, cols = Math.max(2, Math.round(Math.sqrt(N * aw / ah * 1.25))), rows = Math.ceil(N / cols), cells = [];
      for (let i = 0; i < N; i++) { const r = Math.floor(i / cols), inRow = Math.min(cols, N - r * cols); cells.push([((i % cols) + .5) / inRow * aw - aw / 2, (r + .5) / rows * ah - ah / 2 + cy]); }
      for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd(i + 40) * i); [cells[i], cells[j]] = [cells[j], cells[i]]; }
      lets.forEach((a, i) => { a.dx = cells[i][0] + (rnd(i + 60) - .5) * aw / cols * .34 - (L.X0 + a.x); a.dy = cells[i][1] + (rnd(i + 80) - .5) * ah / rows * .3 + cap / 2 - (L.Y0 + a.y); a.r = (i % 2 ? 1 : -1) * (.3 + rnd(i + 7) * 1.1); a.sc = .72 + rnd(i + 21) * .5; });
    }
    if (MESS === 'many') { lets.forEach((a) => { a.dx = a.dy = a.r = 0; a.sc = 1; }); }
    return L;
  }
  /** 0 = the letter is wrong, 1 = it is home */
  function home(a, t) {
    const at = FIX + (a.li + a.x / L.bw * .92) * SPAN / L.n - .1, out = LEAVE + .1 + (1 - a.x / L.bw) * .12 + a.li * .03;
    return spring(seg(t, at, .62)) * (1 - E.inOut(seg(t, out, .42)));
  }
  const loop = (t, n, ph) => Math.sin(TAU * n * t / END + ph);
  /** each beat before the fix, the mess gets a little worse: it is trying, and failing */
  const kick = (t, b) => { const u = t - b; return u < 0 ? 0 : Math.exp(-u * 9) * Math.sin(u * 26); };
  function pose(a, t) {
    const u = home(a, t), m = 1 - u, i = a.k; let dx = a.dx, dy = a.dy, r = a.r, lift = 0;
    const j = kick(t, .5) + kick(t, 1);
    if (MESS === 'scrambled' && m > 0) { // two letters try the other order, and go back
      const q = io(seg(t, .42, .3)) * (t < 5 ? 1 : 0); dx = lerp(a.dx, a.dx2, q); if (a.dx2 !== a.dx) lift = Math.sin(Math.PI * seg(t, .42, .3)) * L.size * .16 * (i % 2 ? 1 : -1);
      lift -= Math.sin(Math.PI * clamp(u)) * L.size * .34 * (i % 2 ? -1 : 1) * (t < 4 ? 1 : .5);
    }
    dx += loop(t, 4, i * 1.9) * L.size * (MESS === 'scattered' ? .035 : .006); dy += loop(t, 3, i * 2.7) * L.size * (MESS === 'scattered' ? .04 : .01);
    r += loop(t, 4, i * 1.3) * .05 + j * (i % 3 - 1) * (MESS === 'many' ? 0 : .22);
    const hop = -Math.max(0, Math.sin(Math.PI * seg(t, WAVE + a.x / L.bw * .26 + a.li * .04, .34))) * L.size * .075;
    if (MESS === 'many') { dx = 0; dy = 0; r = 0; }
    return { x: a.x + dx * m, y: a.y + dy * m + lift * (u < 1 ? 1 : 0) + hop, r: r * m, s: lerp(a.sc ?? 1, 1, clamp(u)), hop: -hop };
  }
  function ghosts(t, col, bg) { // 'many': the whole frame is the words, over and over; they fold into one
    const c = ctx(), { size, pitch, n, cap } = L, step = size * .72 * SY; c.font = bigFont(size); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const R = Math.ceil(H / step) + 1;
    for (let r = 0; r < R; r++) {
      const li = r % n, w = L.ws[li] + size * .16, u = home({ li, x: L.bw * (.2 + .5 * rnd(r)), k: 0 }, t); if (u >= .995) continue;
      const m = 1 - u, dir = r % 2 ? 1 : -1, yy = -H / 2 - L.Y0 + step * (r + .55), nC = Math.ceil(W / w) + 2, sl = ((dir * t * 4 / END) % 1) * w;
      c.fillStyle = [col, SK.mix(col, bg, .62), SK.mix(col, bg, .3)][(r * 2 + (r / n | 0) * (n % 3 ? 0 : 1)) % 3];
      for (let j = -1; j < nC; j++) { c.save(); c.translate(lerp(0, j * w + sl - (dir > 0 ? 0 : -w * .4) - w * .3 - 60, m), lerp(cap + li * pitch, yy, m)); c.scale(1, SY); c.fillText(words[li], 0, 0); c.restore(); }
    }
  }
  function letters(t, col, wave) {
    const c = ctx(); c.font = bigFont(L.size); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    if (MESS === 'many' && home({ li: 0, x: 0 }, t) < .05) return;
    for (const a of L.lets) {
      if (MESS === 'many' && home(a, t) < .55) continue; // the copies carry the line until it is one
      const p = pose(a, t), up = L.size * .33; c.save(); c.translate(p.x, p.y - up * SY); c.rotate(p.r); c.scale(p.s, p.s * SY); c.translate(0, up);
      c.fillStyle = wave && p.hop > 0 ? SK.mix(col, ACC, clamp(p.hop / (L.size * .05))) : col; c.fillText(a.ch, 0, 0); c.restore();
    }
  }
  // ---- small type that rises out of its own baseline
  function rise(str, x, y, size, t0, col, o = {}) {
    const c = ctx(), t = SK.T; if (t < t0) return; const wt = o.wt ?? 700, f = o.font ?? 'Inter', ls = size * (o.ls ?? -.025), ch = [...str];
    c.save(); c.font = `${wt} ${size}px "${f}"`; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    const w = ch.map((s) => c.measureText(s).width + ls), tot = w.reduce((a, b) => a + b, 0);
    c.beginPath(); c.rect(x - size, y - size * 1.02, tot + 2 * size, size * 1.32); c.clip(); c.fillStyle = col; let px = x;
    ch.forEach((s, i) => { const a = 1 - E.out(seg(t, t0 + i * Math.min(.02, .3 / ch.length), .55)), b = seg(t, LEAVE - .12 + i * .003, .26) ** 3; c.fillText(s, px, y + a * size * 1.3 - b * size * 1.45); px += w[i]; });
    c.restore();
  }
  const fitAll = (arr, max, size, wt = 700) => Math.min(size, ...arr.map((s) => SK.fit(s, max, { size, font: 'Inter', wt })));
  /** where everything stands at the end */
  function endLayout() {
    const z = tall ? 1 : .68, promise = (Array.isArray(D.promise) ? D.promise : [D.promise]).filter(Boolean).slice(0, 2), maxW = L.maxW - (tall ? 40 : 0);
    const ps = fitAll(promise, maxW, 122 * z, 640), logo = D.logo && SK.IMG[D.logo] ? D.logo : null, showName = !(logo && D.name_in_logo) && D.name;
    let nm = showName ? [D.name] : []; const nw = (D.name || '').split(' '), N0 = (tall ? 84 : 92) * z;
    if (showName && nw.length > 1 && fitAll(nm, maxW, N0) < N0 * .8) { let best = 1e9; for (let k = 1; k < nw.length; k++) { const a = nw.slice(0, k).join(' '), b = nw.slice(k).join(' '), d = Math.max(a.length, b.length); if (d < best) { best = d; nm = [a, b]; } } }
    const ns = showName ? fitAll(nm, maxW, N0) : 0, lg = logo ? (() => { const im = SK.IMG[logo], pad = D.logo_panel === false ? 0 : 30 * z, k = Math.min((tall ? 620 : 860) * z / im.width, (tall ? 190 : 200) * z / im.height); return { w: im.width * k + 2 * pad, h: im.height * k + 2 * pad }; })() : null, cs = D.contact ? Math.min((tall ? 64 : 74) * z, SK.fit(D.contact, maxW - 100 * z, { size: (tall ? 64 : 74) * z, font: 'Inter', wt: 680 })) : 0;
    const under = 78 * z + promise.length * ps * 1.1 + 64 * z + (lg ? lg.h + 34 * z : 0) + nm.length * ns * 1.14 + (cs ? 40 * z + cs * 2.1 : 0);
    const top = tall ? -800 : -H / 2 + 72, bot = tall ? 560 : H / 2 - 64, room = bot - top - under, sc = Math.min(tall ? .86 : .66, Math.max(.2, room / L.bh), 1), bh = L.bh * sc;
    const y0 = top + Math.max(0, (bot - top - under - bh) * .5);
    return { z, promise, ps, logo, lg, nm, ns, cs, sc, y0, bh };
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx(); layout(); const F = endLayout(), x = L.X0;
      c.fillStyle = B.paper; c.fillRect(-W, -H, 2 * W, 2 * H);
      const go = spring(seg(t, STEP, .95)) * (1 - io(seg(t, LEAVE + .02, .5))), sc = lerp(1, F.sc, go), y0 = lerp(L.Y0, F.y0, go);
      const block = (fn) => { c.save(); c.translate(x, y0); c.scale(sc, sc); fn(); c.restore(); };
      block(() => { if (MESS === 'many') ghosts(t, INKP, B.paper); letters(t, INKP); });
      // the rules: they run under the words, then open into the ground
      const th = L.size * .045, gone = io(seg(t, LEAVE + .02, .4)), open = io(seg(t, LOCK - .1, .48)) * (1 - gone), bands = [];
      for (let i = 0; i < L.n; i++) {
        const run = E.inOut(seg(t, FIX + i * SPAN / L.n - .04, SPAN / L.n + .06)); if (run <= 0) continue;
        const off = io(seg(t, LEAVE + .32, .3)); if (off >= 1) continue;
        const yr = y0 + (L.cap + i * L.pitch + L.size * .085) * sc, hi = i ? y0 + (L.cap + (i - .5) * L.pitch) * sc - 1 : -H / 2 - 4, lo = i < L.n - 1 ? y0 + (L.cap + (i + .5) * L.pitch) * sc + 1 : H / 2 + 4;
        const full = L.X0 + L.bw + 4, wide = E.out(clamp(open * 2.2)), a = lerp(x, -W / 2 - 4, wide), b = lerp(lerp(x, full, run), W / 2 + 4, wide);
        bands.push([lerp(a, b, off), lerp(yr, hi, open), b, lerp(yr + th * sc, lo, open)]);
      }
      if (bands.length) {
        c.save(); c.fillStyle = MAIN; for (const [a, p, b, q] of bands) c.fillRect(a, p, b - a, q - p);
        if (open > 0) { c.beginPath(); for (const [a, p, b, q] of bands) c.rect(a, p, b - a, q - p); c.clip(); block(() => { if (MESS === 'many') ghosts(t, INKM, MAIN); letters(t, INKM, true); }); }
        c.restore();
      }
      if (t < STEP || t > LEAVE + .5) return;
      // the promise, the name, one contact
      const z = F.z, bye = seg(t, LEAVE - .14, .3) ** 2; let y = F.y0 + F.bh + 22 * z;
      const rl = io(seg(t, STEP + .1, .7)), rw = L.maxW - (tall ? 40 : 0);
      c.fillStyle = ACC; c.fillRect(x + rw * bye, y, rw * Math.max(0, rl - bye), 9 * z); y += 56 * z;
      F.promise.forEach((l, i) => { y += F.ps * (i ? 1.1 : .9); rise(l, x, y, F.ps, STEP + .38 + i * .16, INKM, { wt: 640 }); });
      y += 78 * z;
      if (F.lg) { const p = E.out(seg(t, 4.5, .45)) * (1 - bye); // the logo, flat and still, on the one panel it reads on
        SK.alpha(p, () => { const pad = 30 * z, g = D.logo_panel === false ? null : D.logo_panel || LIGHT; if (g) { SK.rrPath(x, y, F.lg.w, F.lg.h, 18 * z); c.fillStyle = g; c.fill(); } const im = SK.IMG[F.logo], q = g ? pad : 0, k = Math.min((F.lg.w - 2 * q) / im.width, (F.lg.h - 2 * q) / im.height), iw = im.width * k, ih = im.height * k; c.drawImage(im, g ? x + (F.lg.w - iw) / 2 : x, y + (F.lg.h - ih) / 2, iw, ih); });
        y += F.lg.h + 34 * z; }
      F.nm.forEach((l, i) => { y += F.ns * (i ? 1.12 : .86); rise(l, x, y, F.ns, 4.5 + i * .12, ACCT, { wt: 760 }); });
      if (F.cs) { // the contact: a tab that opens from its left edge
        y += (F.nm.length ? 46 : 6) * z; const tw = SK.measure(D.contact, { size: F.cs, font: 'Inter', wt: 680 }) + 76 * z, hh = F.cs * 1.95, p = io(seg(t, 4.94, .5)), p2 = io(seg(t, LEAVE - .14, .3));
        if (p > p2) { c.save(); c.beginPath(); c.rect(x + tw * p2, y, tw * (p - p2), hh); c.clip(); c.fillStyle = ACC; c.fillRect(x, y, tw, hh); const tc = on(ACC, MAIN, 4.2); SK.label(D.contact, x + 38 * z, y + hh / 2, { size: F.cs, font: 'Inter', wt: 680, col: tc, align: 'left' }); c.restore(); }
      }
    },
    sound: {
      score() { // wrong notes for a bar, a run up as the letters drop home, then a tidy groove
        const k = [], b = [], m = [], ch = [['F2', 'A3+C4+E4+G4'], ['D2', 'A3+C4+F4'], ['G2', 'A#3+D4+F4'], ['C2', 'A#3+C4+E4+G4']];
        ['0 C5+C#5 .25', '.75 F#4 .25', '1 B4+C5 .25', '1.5 G#4 .25', '2 D#5+E5 .25', '2.3 A4 .2'].forEach((n) => m.push(n));
        'C5 D5 E5 F5 G5 A5'.split(' ').forEach((n, i) => m.push(`${2.5 + i * .25} ${n} .22`));
        const tune = ['4 C6 .4', '5 A5 .4', '5.5 G5 .4', '6 A5 .9', '7.5 C6 .4', '8 F6 .4', '9 D6 .4', '9.5 C6 .4', '10 D6 .9', '11.5 A5 .4', '12 G5 .4', '13 A#5 .4', '13.5 D6 .4', '14 E6 .5']; m.push(...tune);
        for (let i = 0; i < 3; i++) { const s = 4 + i * 4, [r, v] = ch[i === 2 ? 2 : i], [r2, v2] = i === 2 ? ch[3] : [r, v]; k.push(`${s} ${v} .45`, `${s + 1.5} ${v} .35`, `${s + 2} ${v2} .45`); b.push(`${s} ${r} .8`, `${s + 1.5} ${r} .4`, `${s + 2} ${r2} .7`); if (i < 2) { k.push(`${s + 3.5} ${v} .35`); b.push(`${s + 3} ${r} .4`, `${s + 3.5} ${r} .4`); } }
        return { bpm: 120, drum_gain: .4, events: [{ inst: 'marimba', vel: .46, notes: m.join('; ') }, { inst: 'electric_piano_1', vel: .4, notes: k.join('; ') }, { inst: 'acoustic_bass', vel: .62, notes: b.join('; ') }, { type: 'drums', from: 4, bars: 2, kit: { kick: 'o.......o.o.....', shaker: 'o.o.o.o.o.o.o.o.' }, vel: .5 }] };
      },
      sfx() {
        const o = [{ t: .5, fx: 'click', db: -24 }, { t: 1, fx: 'click', db: -23 }];
        for (let i = 0; i < 6; i++) o.push({ t: FIX + .08 + i * SPAN / 6, fx: 'tick', db: -21 });
        o.push({ t: LOCK - .12, fx: 'whoosh', db: -22, args: { sec: .5, f0: 220, f1: 1500 } }, { t: LOCK, fx: 'thunk', db: -22 }, { t: STEP, fx: 'whoosh', db: -26, args: { sec: .45, f0: 300, f1: 1200 } }, { t: 4.5, fx: 'pop', db: -26 }, { t: 5.0, fx: 'chime', db: -30 }, { t: LEAVE, fx: 'whoosh', db: -25, args: { sec: .55, f0: 1400, f1: 260 } });
        return o;
      },
    },
  });
})();
