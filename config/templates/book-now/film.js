/* A booking ad, one idea: a week. Seven day tiles stand like piano keys and ride the beat; the taken days
   drop and dim, the open one stands up and takes their room until it IS the frame, with its times; the
   frame then closes into the Book button under the name, and the button splits into the week again.
   120 bpm, 9 s, loops. Every word and colour is content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, F = 'Rubik', TAU = Math.PI * 2;
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.main }); SK.KIT.font = F;
  const END = SK.LENGTH || 9, tall = H > W * 1.2, ctx = () => SK.ctx(), cr = SK.contrast, DARK = '#15161a', LIGHT = '#fffdf8';
  const on = (g, want, min = 4.5) => (cr(want, g) >= min ? want : cr(DARK, g) > cr(LIGHT, g) ? DARK : LIGHT);
  // the ground, the tiles on it and the open one have to be three different things
  const MAIN = B.main, TILE = cr(B.paper, MAIN) >= 2.2 ? B.paper : on(MAIN, B.paper);
  const OPEN = cr(B.accent, MAIN) >= 1.7 ? B.accent : cr('#ffc53d', MAIN) >= 1.7 ? '#ffc53d' : DARK;
  const INKM = on(MAIN, TILE), INKT = on(TILE, MAIN), INKO = on(OPEN, cr(MAIN, OPEN) >= 4.5 ? MAIN : B.ink), DIM = SK.mix(MAIN, TILE, .16);
  const DIMI = cr(SK.mix(MAIN, TILE, .62), DIM) >= 2.6 ? SK.mix(MAIN, TILE, .62) : INKM;
  const SLOT = cr(MAIN, OPEN) >= 2.2 ? MAIN : INKO, INKS = on(SLOT, TILE);
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(u * 9) * (1 - u));
  const LIFT = 2, GROW = 2.6, SHUT = 5, SPLIT = 8.16;
  const list = (v) => (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean);
  // ---- type
  const meas = (s, wt, ls) => { const c = ctx(); c.save(); c.font = `${wt} 100px "${F}"`; const w = c.measureText(s).width + [...s].length * 100 * ls; c.restore(); return w; };
  const fit = (arr, max, size, wt = 800, ls = -.03) => Math.min(size, ...list(arr).map((s) => (100 * max) / meas(s, wt, ls)));
  const set = (s, x, y, size, col, wt = 800, ls = -.03, al = 'center') => { const c = ctx(); c.font = `${wt} ${size}px "${F}"`; c.letterSpacing = `${size * ls}px`; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(s, x + (al === 'center' ? size * ls / 2 : 0), y); c.letterSpacing = '0px'; };
  /** a line rising letter by letter out of its own baseline, and leaving upward the same way */
  function rise(str, x, y, s, t0, t1, col, wt = 800, ls = -.03) {
    const c = ctx(), t = SK.T; if (t < t0 || t > t1 + .6) return;
    c.save(); c.font = `${wt} ${s}px "${F}"`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = col;
    const ch = [...str], tot = ch.length ? c.measureText(str).width + ch.length * s * ls : 0, st = Math.min(.026, .28 / Math.max(1, ch.length));
    c.beginPath(); c.rect(x - tot / 2 - s * .3, y - s * .96, tot + s * .6, s * 1.24); c.clip();
    let pre = '';
    ch.forEach((q, i) => { const px = x - tot / 2 + c.measureText(pre).width + i * s * ls, a = 1 - E.out(seg(t, t0 + i * st, .46)), b = seg(t, t1 + i * st * .4, .26) ** 3; pre += q; c.fillText(q, px, y + a * s * 1.3 - b * s * 1.35); });
    c.restore();
  }
  /** the break of a text into at most n lines that sets it largest inside w x h */
  function brk(str, n) {
    const w = String(str).split(' '); if (n < 2 || w.length < 2) return [String(str)];
    let best = null, bw = 1e9;
    for (let k = 1; k < w.length; k++) { const ls = [w.slice(0, k).join(' '), ...brk(w.slice(k).join(' '), n - 1)], m = Math.max(...ls.map((s) => meas(s, 800, -.03))); if (m < bw) { bw = m; best = ls; } }
    return best;
  }
  function block(v, w, h, size, n, wt = 800) {
    const ready = Array.isArray(v) ? [v] : Array.from({ length: n }, (_, k) => brk(v, k + 1)); let out = null;
    for (const ls of ready) { const s = Math.min(fit(ls, w, size, wt), h / (ls.length * .98)); if (!out || s > out.s * 1.08) out = { ls, s }; }
    return out;
  }
  const round = (x0, y0, x1, y1, r, f) => { if (x1 - x0 < 1 || y1 - y0 < 1) return; SK.rrPath(x0, y0, x1 - x0, y1 - y0, Math.max(0, Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2))); ctx().fillStyle = f; ctx().fill(); };

  let qMemo = null; const ask0 = () => { // the question, and where it ends
    if (qMemo) return qMemo; const Q = list(D.question), q = block(Q.length > 1 ? Q : Q[0] || '', W * .88, tall ? 470 : 300, tall ? 210 : 148, 3);
    return (qMemo = { ...q, y: (tall ? -520 : -335) - q.ls.length * q.s * .49 });
  }, qEnd = () => ask0().y + ask0().ls.length * ask0().s * .98;
  // ---- the week
  const DAYS = (list(D.days).length ? list(D.days).slice(0, 7) : Array(7).fill({ label: '' })), N = DAYS.length;
  const taken = (d) => d.state === 'busy' || d.state === 'closed', anyOpen = DAYS.some((d) => !taken(d));
  const isOpen = DAYS.map((d) => !anyOpen || !taken(d)), K = isOpen.filter(Boolean).length;
  let nb = -1, no = -1; const DROP = DAYS.map((_, i) => (isOpen[i] ? 0 : 1 + (++nb) * (6 / Math.max(6, N - K)) * .125)), UP = DAYS.map((_, i) => (isOpen[i] ? LIFT - .06 + (++no) * .07 : 0));
  const R = { x0: -W / 2 + 34, x1: W / 2 - 34, top: tall ? -190 : -95, bot: tall ? 720 : 500, gap: 13, rad: 46 };
  const stub = tall ? 320 : 195, peak = tall ? -330 : -165; // where a dropped tile's head is; where the open one's is
  function week(t) { // -> each tile's box; the open ones take the room of the rest, like a row that gives way
    const g = io(seg(t, GROW, .72)), gy = io(seg(t, GROW - .06, .62)), x0 = lerp(R.x0, -W / 2 - 2, g), x1 = lerp(R.x1, W / 2 + 2, g), gap = R.gap * (1 - g);
    const wts = isOpen.map((o) => (o ? lerp(1, N / K, g) : 1 - g)), sum = wts.reduce((a, b) => a + b, 0), room = x1 - x0 - gap * (N - 1);
    let x = x0;
    return DAYS.map((d, i) => {
      const w = (room * wts[i]) / sum, wave = Math.sin(TAU * t - i * .9), am = (tall ? 74 : 46) * (isOpen[i] ? 1 - io(seg(t, LIFT - .5, .5)) : 1 - io(seg(t, DROP[i] - .2, .3))), fall = spring(seg(t, DROP[i], .8)), up = spring(seg(t, UP[i], .75));
      let top = R.top + wave * am, bot = R.bot + (tall ? 18 : 10) * Math.cos(TAU * t - i * .9) * (am / (tall ? 74 : 46));
      if (!isOpen[i]) top = lerp(top, stub + 10 * Math.sin(i * 2.1), fall); else { top = lerp(top, K > 4 ? R.top - 40 : Math.max(peak, qEnd() + 34), up) - 10 * Math.sin((t - LIFT) * 5) * up * (1 - gy); top = lerp(top, -H / 2 - 2, gy); bot = lerp(bot, H / 2 + 2, gy); }
      const o = { x0: x - .6 * g, x1: x + w + .6 * g, y0: top, y1: bot, r: R.rad * (isOpen[i] ? 1 - io(seg(t, GROW + .3, .4)) : 1), fall, up, g }; x += w + gap; return o;
    });
  }
  let lsMemo = null; const labelSize = () => (lsMemo = lsMemo || fit(DAYS.map((d) => d.label), (R.x1 - R.x0 - R.gap * (N - 1)) / N - 18, 64, 800, -.02));
  const base = (b) => b.y0 + 60 + labelSize() * .36;
  function tiles(t, B7) {
    const c = ctx();
    for (const pass of [0, 1]) DAYS.forEach((d, i) => {
      if (+isOpen[i] !== pass) return; const b = B7[i], u = isOpen[i] ? clamp((t - UP[i]) / .16) : clamp((t - DROP[i]) / .22), k = u;
      const fill = SK.mix(TILE, isOpen[i] ? OPEN : DIM, k); round(b.x0, b.y0, b.x1, b.y1, b.r, fill);
      const a = (isOpen[i] ? 1 - seg(t, GROW + .05, .2) : 1 - seg(t, GROW + .08, .22)); if (a <= 0) return;
      if (!(isOpen[i] && K === 1)) SK.alpha(a, () => d.label && set(d.label, (b.x0 + b.x1) / 2, base(b), labelSize(), k > .5 ? (isOpen[i] ? INKO : DIMI) : INKT, 800, -.02));
      const word = d.state === 'closed' ? D.closed_word : D.busy_word; // what a dropped day says, up its own side
      if (!isOpen[i] && word && k > 0 && b.x1 - b.x0 > 60) { const p = E.out(seg(t, DROP[i] + .22, .4)), s = fit([word], b.y1 - b.y0 - 175, tall ? 72 : 64, 650, -.01); c.save(); c.beginPath(); c.rect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); c.clip(); c.globalAlpha *= a * p; c.translate((b.x0 + b.x1) / 2 + s * .34, b.y1 - 48 + (1 - p) * 120); c.rotate(-Math.PI / 2); set(word, 0, 0, s, DIMI, 650, -.01, 'left'); c.restore(); }
    });
  }
  // ---- the open day, filling the frame
  let oMemo = null; const openLay = () => {
    if (oMemo) return oMemo; const O = D.open || {}, slots = list(O.slots).slice(0, 3), w = W * .86;
    const bl = block(O.big || '', w, slots.length ? (tall ? 430 : 270) : tall ? 640 : 420, slots.length ? (tall ? 330 : 270) : (tall ? 400 : 330), 2), bh = bl.s * .98 * bl.ls.length;
    const sh = tall ? 168 : 190, sg = tall ? 26 : 22, stack = tall || slots.some((s) => fit([s], (w - 2 * 22) / slots.length - 50, 90) < 62), rows = stack ? slots.length : +!!slots.length, hh = stack && !tall ? 124 : sh, ls = O.label ? fit([O.label], w, tall ? 84 : 66, 650, -.02) : 0;
    const total = (ls ? ls * 1.15 : 0) + bh + (rows ? 70 + rows * hh + (rows - 1) * sg : 0), y = (tall ? -90 : 0) - total / 2;
    return (oMemo = { O, slots, bl, bh, sh: hh, sg, stack, ls, y, w, yb: y + (ls ? ls * 1.15 : 0) + bl.s * .8, ys: y + (ls ? ls * 1.15 : 0) + bh + 70 });
  };
  function openDay(t, B7) {
    const L = openLay(), c = ctx(), t0 = GROW + .34, x = 0;
    if (L.ls) rise(L.O.label, x, L.y + L.ls * .6, L.ls, t0 + .02, END, INKO, 650, -.02);
    const i = isOpen.indexOf(true), lab = DAYS[i].label || '', full = L.bl.ls[0] || '', pre = K === 1 && lab && full.toLowerCase().startsWith(lab.toLowerCase());
    if (K === 1 && lab) { // the tile's own word grows into the first letters of the day
      const u = io(seg(t, GROW + .02, .66)), b = B7[i], s0 = labelSize();
      if (pre) { const s = L.bl.s, tot = meas(full, 800, -.03) * s / 100, pw = meas(full.slice(0, lab.length), 800, -.03) * s / 100, fx = -tot / 2 + pw / 2; if (u < 1) set(full.slice(0, lab.length), lerp((b.x0 + b.x1) / 2, fx, u), lerp(base(b), L.yb, u), lerp(s0, s, u), INKO); }
      else SK.alpha(1 - seg(t, GROW + .05, .2), () => set(lab, (b.x0 + b.x1) / 2, base(b), s0, INKO, 800, -.02));
    }
    L.bl.ls.forEach((l, k) => {
      const s = L.bl.s, y = L.yb + k * s * .98;
      if (pre && k === 0) { const tot = meas(full, 800, -.03) * s / 100; c.save(); c.font = `800 ${s}px "${F}"`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = INKO; let p = ''; c.beginPath(); c.rect(-W / 2, y - s, W, s * 1.26); c.clip(); [...full].forEach((q, j) => { const px = -tot / 2 + c.measureText(p).width + j * s * -.03, a = j < lab.length ? (t >= GROW + .68 ? 0 : 2) : 1 - E.out(seg(t, t0 + .1 + (j - lab.length) * .035, .42)); p += q; if (a < 1.5) c.fillText(q, px, y + a * s * 1.3); }); c.restore(); }
      else rise(l, x, y, s, t0 + .08 + k * .1, END, INKO);
    });
    const n = L.slots.length, w1 = L.stack ? L.w : (L.w - (n - 1) * 22) / n, fs = fit(L.slots, w1 - 70, tall ? 104 : L.stack ? 78 : 92, 800, -.02);
    L.slots.forEach((s, k) => { // the times: tiles of the same week, one to a half beat
      const p = spring(seg(t, 3.46 + k * .25, .6)); if (p <= 0) return;
      const cx = L.stack ? 0 : -L.w / 2 + w1 / 2 + k * (w1 + 22), y = L.ys + (L.stack ? k * (L.sh + L.sg) : 0), hh = L.sh * p, ww = L.stack ? lerp(w1 * .4, w1, p) : w1, bob = 5 * Math.sin((t - k * .25) * TAU) * seg(t, 4, .4);
      const pulse = Math.exp(-7 * Math.max(0, t - 4.5 - k * .12)) * (t > 4.5 + k * .12 ? 1 : 0) * .035; c.save(); c.translate(cx, y + L.sh / 2 + bob); c.scale(1 + pulse, 1 + pulse);
      round(-ww / 2, -hh / 2, ww / 2, hh / 2, 46, SLOT); c.beginPath(); c.rect(-ww / 2, -hh / 2, ww, hh); c.clip(); set(s, 0, fs * .34 + (1 - E.out(seg(t, 3.56 + k * .25, .35))) * 120, fs, INKS, 800, -.02); c.restore();
    });
  }
  // ---- the end: the name, the promise, the button, the link
  let eMemo = null; const endLay = () => {
    if (eMemo) return eMemo; const w = W * .84, z = tall ? 1 : .78, im = D.logo && SK.IMG[D.logo], own = im && D.name_in_logo;
    let lg = null; if (im) { const pad = D.logo_panel === false ? 0 : 40 * z, k = Math.min((tall ? 840 : 820) / im.width, (tall ? 320 : 210) / im.height); lg = { w: im.width * k + 2 * pad, h: im.height * k + 2 * pad, iw: im.width * k, ih: im.height * k }; }
    const nm = own ? null : block(D.name, w, im ? 130 * z : (tall ? 470 : 310), im ? 96 * z : (tall ? 230 : 185), im ? 2 : 3), pr = list(D.promise), ps = pr.length ? fit(pr, w, 84 * z, 600, -.015) : 0;
    const bs = fit([D.button], w - 130, 124 * z, 800, -.02), bw = Math.max(w * .86, meas(D.button, 800, -.02) * bs / 100 + 150), bh = 236 * z, ks = D.link ? fit([D.link], w, 74 * z, 650, -.01) : 0;
    const hn = nm ? nm.ls.length * nm.s * .98 : 0, total = (lg ? lg.h + (nm ? 30 * z : 0) : 0) + hn + (pr.length ? 34 * z + pr.length * ps * 1.15 : 0) + 80 * z + bh + (ks ? 46 * z + ks : 0);
    let y = (tall ? -90 : 0) - total / 2; const L = { lg, nm, pr, ps, bs, bw, bh, ks, yl: y }; if (lg) y += lg.h + (nm ? 30 * z : 0);
    L.yn = y + (nm ? nm.s * .8 : 0); y += hn; if (pr.length) { y += 34 * z; L.yp = y + ps * .85; y += pr.length * ps * 1.15; } y += 80 * z; L.yb = y + bh / 2; y += bh + 46 * z; L.yk = y + ks * .75; return (eMemo = L);
  };
  function end(t) {
    const L = endLay(), t0 = SHUT + .3, t1 = SPLIT - .16;
    if (L.lg) { const p = E.out(seg(t, t0, .4)) * (1 - seg(t, t1, .2)); SK.alpha(p, () => { const y = L.yl + L.lg.h / 2; if (D.logo_panel !== false) round(-L.lg.w / 2, L.yl, L.lg.w / 2, L.yl + L.lg.h, 40, D.logo_panel || LIGHT); SK.image(D.logo, 0, y, L.lg.iw, L.lg.ih); }); }
    if (L.nm) L.nm.ls.forEach((l, k) => rise(l, 0, L.yn + k * L.nm.s * .98, L.nm.s, t0 + k * .1, t1 + k * .04, INKM));
    L.pr.forEach((l, k) => rise(l, 0, L.yp + k * L.ps * 1.15, L.ps, t0 + .24 + k * .1, t1 + .03, INKM, 600, -.015));
    if (L.ks) rise(D.link, 0, L.yk, L.ks, t0 + .46, t1 + .05, INKM, 650, -.01);
  }
  function button(t, u) { // the frame closing into the button; contents go down with it
    const L = endLay(), c = ctx(), q = 1 + .012 * Math.sin(TAU * (t - SHUT)) * seg(t, 6, .5) - .055 * Math.exp(-(((t - 7) / .09) ** 2));
    const ring = seg(t, 7.02, .6); if (ring > 0 && ring < 1) { const o = 60 * E.out(ring); c.save(); c.globalAlpha *= (1 - ring) ** 1.5; c.lineWidth = 9 * (1 - ring) + 1; c.strokeStyle = OPEN; SK.rrPath(-L.bw / 2 - o, L.yb - L.bh / 2 - o, L.bw + 2 * o, L.bh + 2 * o, L.bh / 2 + o); c.stroke(); c.restore(); }
    const ux = u, uy = io(clamp(seg(t, SHUT - .12, .62))), hw = lerp(W / 2 + 2, L.bw / 2 * q, ux), cy = lerp(0, L.yb, uy), hh = lerp(H / 2 + 2, L.bh / 2 * q, uy) , drop = Math.exp(-6 * Math.max(0, t - SHUT - .5)) * Math.sin(Math.max(0, t - SHUT - .5) * 16) * 14;
    return { x0: -hw, x1: hw, y0: cy - hh + drop, y1: cy + hh + drop, r: lerp(0, L.bh / 2, clamp(Math.max(ux, uy) * 1.5)), cy: cy + drop, hw, hh, q };
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx(), q = ask0(), qy = q.y;
      c.fillStyle = MAIN; c.fillRect(-W, -H, 2 * W, 2 * H);
      const ask = (a, b) => q.ls.forEach((l, k) => rise(l, 0, qy + q.s * .8 + k * q.s * .98, q.s, a + k * .07, b + k * .04, INKM));
      if (t < SHUT + .05) {
        const B7 = week(t); if (t < GROW + .6) ask(-2, GROW - .36); tiles(t, B7);
        if (t > LIFT - .6 && t < SHUT - .12) { if (K === 1 && t < GROW + .02 && DAYS[isOpen.indexOf(true)].label) { const i = isOpen.indexOf(true); set(DAYS[i].label, (B7[i].x0 + B7[i].x1) / 2, base(B7[i]), labelSize(), t > UP[i] + .08 ? INKO : INKT, 800, -.02); } }
        else if (K === 1 && t <= LIFT - .6) { const i = isOpen.indexOf(true); DAYS[i].label && set(DAYS[i].label, (B7[i].x0 + B7[i].x1) / 2, base(B7[i]), labelSize(), INKT, 800, -.02); }
        if (t >= GROW && t < SHUT - .12) openDay(t, B7);
      }
      if (t >= SHUT - .12 && t < SPLIT) {
        c.fillStyle = MAIN; c.fillRect(-W, -H, 2 * W, 2 * H); end(t);
        const u = io(seg(t, SHUT - .05, .66)), b = button(t, u), L = endLay(); round(b.x0, b.y0, b.x1, b.y1, b.r, OPEN);
        const fade = 1 - seg(t, SHUT + .04, .2);
        c.save(); SK.rrPath(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, Math.min(b.r, b.hw, b.hh)); c.clip();
        if (fade > 0) { c.save(); c.globalAlpha *= fade; c.translate(0, b.cy); const k = Math.min(b.hh / (H / 2), b.hw / (W / 2)); c.scale(k, k); openDay(t, week(t)); c.restore(); }
        rise(D.button, 0, (b.y0 + b.y1) / 2 + L.bs * .34, L.bs * b.q, SHUT + .28, SPLIT - .1, INKO, 800, -.02); c.restore();
      }
      if (t >= SPLIT) { // the button splits into the week again
        const L = endLay(), B7 = week(t - END), w = L.bw / N;
        ask(SPLIT + .1, END + 2);
        DAYS.forEach((d, i) => {
          const u = spring(seg(t, SPLIT + Math.abs(i - (N - 1) / 2) * .02, .74)), v = io(seg(t, SPLIT, .34)), b = B7[i], x0 = -L.bw / 2 + i * w, p = (f, g, k) => lerp(f, g, k);
          const bx = [p(x0, b.x0, v), p(L.yb - L.bh / 2, b.y0, u), p(x0 + w + .6, b.x1, v), p(L.yb + L.bh / 2, b.y1, u)], m = SK.mix(OPEN, TILE, E.out(seg(t, SPLIT + .1, .4)));
          const e = (i === 0 || i === N - 1) && v < .5 ? L.bh / 2 * (1 - v) : 0, r = Math.max(R.rad * clamp(v * 6), 0);
          if (e > r) { c.save(); c.beginPath(); c.roundRect(bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1], i ? [r, e, e, r] : [e, r, r, e]); c.fillStyle = m; c.fill(); c.restore(); } else round(...bx, r, m);
          if (d.label) SK.alpha(E.out(seg(t, SPLIT + .34, .3)), () => set(d.label, (bx[0] + bx[2]) / 2, bx[1] + 60 + labelSize() * .36, labelSize(), INKT, 800, -.02));
        });
      }
    },
    sound: {
      score() { // a bouncing clavinet-and-bass groove that opens up with the day
        const k = [], b = [], m = [], ch = [['E2', 'G3+B3+D4+F#4'], ['A2', 'G3+C#4+E4+F#4'], ['D2', 'F#3+A3+C#4+E4'], ['G2', 'F#3+B3+D4'], ['E2', 'G3+B3+D4+F#4']];
        ch.forEach(([r, v], i) => { const s = i * 4; for (const [o, d] of [[0, .45], [1.5, .3], [2.75, .3], [3.5, .3]]) if (s + o < 18) { k.push(`${s + o} ${v} ${d}`); b.push(`${s + o} ${r} ${d + .2}`); } });
        'E5 . G5 . B5 . A5 G5 F#5 . E5 . D5 . E5 F#5'.split(' ').forEach((n, i) => n !== '.' && i < 4 && m.push(`${i * .5} ${n} .3`));
        ['2 F#5 .2', '2.25 E5 .2', '2.5 D5 .2', '2.75 B4 .2', '3 A4 .2', '3.25 F#4 .2', '4 E6 .9', '5.5 B5 .3', '6 D6 .4', '6.5 E6 .9', '7 A5 .3', '7.5 C#6 .3', '8 F#6 .8', '9 E6 .4', '10 D6 .9', '11 B5 .4', '12 A5 .4', '12.5 B5 .4', '13 D6 .9', '14 F#6 1.2', '16 B5 .3', '16.5 D6 .3', '17 E6 .4'].forEach((n) => m.push(n));
        return { bpm: 120, drum_gain: .42, events: [{ inst: 'electric_piano_1', vel: .46, notes: k.join('; ') }, { inst: 'acoustic_bass', vel: .66, notes: b.join('; ') }, { inst: 'marimba', vel: .42, notes: m.join('; ') }, { type: 'drums', from: 0, bars: 4, kit: { kick: 'o.....o.o.......', shaker: 'o.o.o.o.o.o.o.o.', clap: '....o.......o...' }, vel: .5 }] };
      },
      sfx() {
        const o = DROP.filter(Boolean).map((t, i) => ({ t: t + .1, fx: 'tick', db: -20 - i * .4 }));
        o.push({ t: LIFT, fx: 'pop', db: -20 }, { t: GROW + .02, fx: 'whoosh', db: -21, args: { sec: .6, f0: 220, f1: 1500 } });
        list((D.open || {}).slots).slice(0, 3).forEach((_, k) => o.push({ t: 3.52 + k * .25, fx: 'pop', db: -24 }));
        o.push({ t: SHUT - .06, fx: 'whoosh', db: -21, args: { sec: .6, f0: 1500, f1: 240 } }, { t: SHUT + .52, fx: 'thunk', db: -24 }, { t: 7, fx: 'click', db: -18 }, { t: 7.04, fx: 'chime', db: -27 }, { t: SPLIT, fx: 'whoosh', db: -25, args: { sec: .5, f0: 260, f1: 1200 } });
        return o;
      },
    },
  });
})();
