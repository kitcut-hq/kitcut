/* A holiday-hours notice, one idea: the sign on the shop door. It hangs in the frame and flips like a real
   one; each face is one date, an open day in one brand colour on the other, a closed day the other way
   round, and the new ground opens out of the sign's edge as it turns. It stops on the name and the wish,
   the whole list under it, and flips back to the first face. 120 bpm, 10 s, loops. Words and colours are
   content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, F = /[Ѐ-ӿ]/.test(JSON.stringify(D)) ? 'Oswald' : 'Sofia Sans Condensed', // Sofia's Cyrillic is cut in Bulgarian forms
    TAU = Math.PI * 2;
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.KIT.font = F;
  const END = SK.LENGTH || 10, tall = H > W * 1.2, ctx = () => SK.ctx(), cr = SK.contrast, DARK = '#16151a', LIGHT = '#fffdf8';
  const on = (g, want, min = 4.5) => (cr(want, g) >= min ? want : cr(DARK, g) > cr(LIGHT, g) ? DARK : LIGHT);
  const DATES0 = (D.dates || []).filter(Boolean);
  const OPEN = B.open, SHUT = cr(B.closed, OPEN) >= 2.2 ? B.closed : on(OPEN, B.closed, 99);
  // the first and last faces are paper: on whichever of the two grounds it stands out
  const PAPER = B.paper, WANT = DATES0.length && DATES0[0].state !== 'closed' ? OPEN : SHUT, G0 = cr(WANT, PAPER) >= 1.4 ? WANT : cr(SHUT, PAPER) >= cr(OPEN, PAPER) ? SHUT : OPEN, FACE0 = cr(PAPER, G0) >= 1.4 ? PAPER : on(G0, PAPER, 99);
  SK.setGround('white', { paper: G0 });
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const list = (v) => (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean);
  const tone = (g) => SK.mix(g, cr(DARK, g) > 7 ? DARK : LIGHT, .15); // the same ground again, a step off, so the wipe is seen
  // ---- type
  const meas = (s, wt = 900, ls = -.015) => { const c = ctx(); c.save(); c.font = `${wt} 100px "${F}"`; const w = c.measureText(s).width + [...s].length * 100 * ls; c.restore(); return Math.max(1, w); };
  const fit = (arr, max, size, wt = 900, ls = -.015) => Math.min(size, ...list(arr).map((s) => (100 * max) / meas(s, wt, ls)));
  function brk(str, n) {
    const w = String(str).replace(/ ([–—-]) /g, ' $1 ').split(/ |(?<=\p{L}-)(?=\p{L})/u), J = (a) => a.reduce((x, y) => (x === '' ? y : x + (/\p{L}-$/u.test(x) ? '' : ' ') + y), ''); if (n < 2 || w.length < 2) return [String(str)];
    let best = null, bw = 1e9;
    for (let k = 1; k < w.length; k++) { const ls = [J(w.slice(0, k)), ...brk(J(w.slice(k)), n - 1)], m = Math.max(...ls.map((s) => meas(s))); if (m < bw) { bw = m; best = ls; } }
    return best;
  }
  function block(v, w, h, size, n, lead = .86) { // the break that sets a text largest in w x h
    const ready = Array.isArray(v) ? [list(v)] : Array.from({ length: n }, (_, k) => brk(v || '', k + 1)); let out = null;
    for (const ls of ready) { if (!ls.length) continue; const s = Math.min(fit(ls, w, size), h / (ls.length * lead)); if (!out || s > out.s * 1.06) out = { ls, s, lead, h: ls.length * lead * s }; }
    return out || { ls: [], s: 0, lead, h: 0 };
  }
  function put(c, s, x, y, size, col, wt = 900, ls = -.015, al = 'center') { c.font = `${wt} ${size}px "${F}"`; c.letterSpacing = `${size * ls}px`; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(s, x + (al === 'center' ? size * ls / 2 : 0), y); c.letterSpacing = '0px'; }
  /** a line rising letter by letter out of its own baseline, and leaving upward the same way */
  function rise(str, x, y, s, t0, t1, col, wt = 900, ls = -.015, al = 'center') {
    const c = ctx(), t = SK.T; if (!str || t < t0 || t > t1 + .5) return;
    c.save(); c.font = `${wt} ${s}px "${F}"`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = col;
    const ch = [...str], tot = c.measureText(str).width + ch.length * s * ls, st = Math.min(.024, .24 / ch.length), x0 = al === 'left' ? x : al === 'right' ? x - tot : x - tot / 2;
    c.beginPath(); c.rect(x0 - s * .2, y - s * .94, tot + s * .4, s * 1.2); c.clip();
    let pre = '';
    ch.forEach((q, i) => { const px = x0 + c.measureText(pre).width + i * s * ls, a = 1 - E.out(seg(t, t0 + i * st, .42)), b = seg(t, t1 + i * st * .4, .22) ** 3; pre += q; c.fillText(q, px, y + a * s * 1.25 - b * s * 1.3); });
    c.restore();
  }
  // ---- the clock: the first face, a flip to each date, the flip to the name, the flip back
  const DATES = list(D.dates).slice(0, 6), N = DATES.length, T0 = 1.5, Z = 6.5, BACK = END - .62, STEP = (Z - T0) / Math.max(1, N);
  const FLIPS = [...DATES.map((_, i) => T0 + i * STEP), Z, BACK], LAST = N + 1;
  const turn = (t, f) => { if (t < f - .3) return 0; if (t < f) return .5 * ((t - f + .3) / .3) ** 2; const v = t - f; return .5 + .5 * (1 - Math.exp(-6.5 * v) * Math.cos(11 * v)); };
  const shut = (d) => d.state === 'closed';
  const STAGES = [{ face: FACE0, ground: G0 }];
  DATES.forEach((d) => { const face = shut(d) ? SHUT : OPEN, g = shut(d) ? OPEN : SHUT, p = STAGES[STAGES.length - 1].ground; STAGES.push({ face, ground: p === g ? tone(g) : g, d }); });
  { const p = STAGES[N].ground, g = cr(FACE0, OPEN) >= 1.4 && p !== OPEN ? OPEN : cr(FACE0, SHUT) >= 1.4 && p !== SHUT ? SHUT : G0; STAGES.push({ face: FACE0, ground: p === g ? tone(g) : g }, STAGES[0]); }
  // ---- the sign
  const SW = tall ? 900 : 850, SH = tall ? 900 : 640, RAD = tall ? 74 : 64, NAIL = tall ? -805 : -478, Y0 = tall ? -20 : 120, HX = SW * .33, HY = -SH / 2 + (tall ? 62 : 54);
  const EK = tall ? (N < 4 ? .84 : .68) : N < 4 ? .62 : .54, Y1 = (tall ? -715 : -412) + SH / 2 * EK; // its size and height at the end
  const LY = tall ? 24 : 24, FS = 1.4, cache = new Map();
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  function face(k) { // the printed face, once
    if (cache.has(k)) return cache.get(k);
    const st = STAGES[k], cv = canvas(SW * FS, SH * FS), c = cv.getContext('2d'); c.scale(FS, FS); c.translate(SW / 2, SH / 2);
    c.beginPath(); c.roundRect(-SW / 2, -SH / 2, SW, SH, RAD); c.fillStyle = st.face; c.fill();
    const ink = st.d ? on(st.face, shut(st.d) ? OPEN : SHUT) : on(st.face, cr(B.ink, st.face) >= 4.5 ? B.ink : G0), m = 26;
    c.lineWidth = 7; c.strokeStyle = ink; c.beginPath(); c.roundRect(-SW / 2 + m, -SH / 2 + m, SW - 2 * m, SH - 2 * m, RAD - m * .8); c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * HX, HY + 14, 17, 0, TAU); c.fillStyle = ink; c.fill(); }
    const w = SW - 150, top = -SH / 2 + (tall ? 120 : 104), bot = SH / 2 - (tall ? 78 : 62), h = bot - top, mid = (top + bot) / 2;
    if (st.d) {
      const ds = fit([st.d.day], w, tall ? 190 : 150), ns = st.d.note ? fit([st.d.note], w, tall ? 84 : 66, 700) : 0, gap = tall ? 34 : 24;
      const b = block(st.d.big, w, h - ds * .84 - gap - (ns ? ns * .8 + gap : 0), tall ? 430 : 330, 2, .84), tot = ds * .74 + gap + b.h + (ns ? gap + ns * .8 : 0);
      let y = mid - tot / 2; put(c, st.d.day, 0, y + ds * .7, ds, ink, 900); y += ds * .74 + gap;
      b.ls.forEach((l, i) => put(c, l, 0, y + b.s * .75 + i * b.s * b.lead, b.s, ink)); y += b.h + gap;
      if (ns) put(c, st.d.note, 0, y + ns * .62, ns, ink, 700, 0);
    } else if (k === 0) {
      const nb = D.name ? block(D.name, w, tall ? 150 : 110, tall ? 92 : 72, 2, 1) : { ls: [], s: 0, h: 0 }, ns = nb.s, gap = tall ? 60 : 40, b = block(D.title, w, h - (ns ? nb.h + gap : 0), tall ? 340 : 260, 3, .86), tot = b.h + (ns ? gap + nb.h - ns * .3 : 0); let y = mid - tot / 2;
      b.ls.forEach((l, i) => put(c, l, 0, y + b.s * .76 + i * b.s * b.lead, b.s, ink)); nb.ls.forEach((l, i) => put(c, l, 0, y + b.h + gap + ns * (.62 + i), ns, ink, 700, 0));
    }
    else { // the name and the wish, printed; a logo is laid on once the sign hangs still
      const L = endLay(), z = 1 / EK; let y = LY - L.tot / 2 * z + (L.lg ? (L.lg.h + (L.nm.h ? 20 : 0)) * z : 0);
      L.nm.ls.forEach((l, i) => put(c, l, 0, y + (L.nm.s * .77 + i * L.nm.s * L.nm.lead) * z, L.nm.s * z, ink)); y += (L.nm.h + 26) * z;
      L.wish.forEach((l, i) => put(c, l, 0, y + (L.ws * .72 + i * L.ws * 1.06) * z, L.ws * z, ink, 700, 0));
    }
    cv.ink = ink; cache.set(k, cv); return cv;
  }
  const PAD = 90; let buf = null;
  /** the face turned by a (radians) about its upright axis, as columns */
  function turned(k, a) {
    const src = face(k), P = 1900; if (!buf) buf = canvas(SW + 2 * PAD, SH + 2 * PAD);
    const c = buf.getContext('2d'), co = Math.cos(a), si = Math.sin(a), cx = buf.width / 2, cy = buf.height / 2; c.clearRect(0, 0, buf.width, buf.height);
    const px = (x) => (x * co * P) / (P + x * si), xl = px(-SW / 2), xr = px(SW / 2);
    for (let X = Math.floor(xl); X <= Math.ceil(xr); X++) {
      const a0 = Math.max(xl, X), a1 = Math.min(xr, X + 1); if (a1 - a0 < .02) continue;
      const inv = (q) => (q * P) / (co * P - q * si), x0 = inv(a0), x1 = inv(a1), s = P / (P + ((x0 + x1) / 2) * si), sx = clamp((x0 + SW / 2) / SW) * src.width, sw = Math.max(.5, Math.min(src.width - sx, (x1 - x0) * FS));
      c.globalAlpha = a1 - a0; c.drawImage(src, Math.min(sx, src.width - sw), 0, sw, src.height, cx + X, cy - SH * s / 2, 1, SH * s);
    }
    c.globalAlpha = 1; return { xl, xr, px, s: (x) => P / (P + x * si) };
  }
  // ---- the season, drifting quietly on the ground
  const SEASON = String(D.season || 'none').toLowerCase().replace(/[^a-z]/g, ''), rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const BITS = SEASON === 'none' ? [] : Array.from({ length: tall ? 30 : 22 }, (_, i) => ({ x: ((i * .61803 + .2) % 1 - .5) * W * 1.05, y: (i * .75488 + rnd(i, 2) * .06) % 1, r: lerp(15, 40, rnd(i, 3) ** 1.6), sp: 1 + Math.floor(rnd(i, 4) * 2), a: rnd(i, 5) * TAU, w: rnd(i, 6) < .5 ? 1 : -1, q: i % 3 }));
  function bit(c, b) {
    const r = b.r; c.beginPath();
    if (SEASON === 'christmas' || SEASON === 'winter') {
      if (b.q) { c.arc(0, 0, r * .48, 0, TAU); c.fill(); } else { c.lineCap = 'round'; c.lineWidth = r * .16; for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.moveTo(0, 0); c.lineTo(0, -r * 1.1); c.moveTo(-r * .3, -r * .95); c.lineTo(0, -r * .65); c.lineTo(r * .3, -r * .95); } c.stroke(); }
    } else if (SEASON === 'newyear') { if (b.q === 1) { c.arc(0, 0, r * .4, 0, TAU); c.fill(); } else c.fillRect(-r * .75, -r * .26, r * 1.5, r * .52); }
    else if (SEASON === 'hanukkah') { if (b.q) { c.arc(0, 0, r * .3, 0, TAU); c.fill(); } else { c.lineWidth = r * .16; c.lineJoin = 'round'; for (const o of [0, Math.PI]) { for (let k = 0; k < 3; k++) { const a = o - Math.PI / 2 + k * TAU / 3; k ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); } c.stroke(); } }
    else if (SEASON === 'thanksgiving') { c.moveTo(0, -r); c.quadraticCurveTo(r * .95, -r * .1, 0, r); c.quadraticCurveTo(-r * .95, -r * .1, 0, -r); c.fill(); c.lineWidth = r * .1; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, r * .8); c.lineTo(0, r * 1.45); c.stroke(); }
    else if (SEASON === 'easter') { c.moveTo(0, -r); c.bezierCurveTo(r * .62, -r, r * 1.05, r * .85, 0, r * .85); c.bezierCurveTo(-r * 1.05, r * .85, -r * .62, -r, 0, -r); c.fill(); }
    else { c.arc(0, 0, r * .4, 0, TAU); c.fill(); }
  }
  let quiet = 0; // the list is read over it: the season steps back
  const still = SEASON === 'easter';
  function ground(t, col, x0, x1, bow) {
    const c = ctx(); c.save(); c.beginPath();
    if (x1 < W / 2 + 60) { c.moveTo(x0, -H / 2 - 4); c.quadraticCurveTo(x0 - bow, 0, x0, H / 2 + 4); c.lineTo(x1, H / 2 + 4); c.quadraticCurveTo(x1 + bow, 0, x1, -H / 2 - 4); c.closePath(); } else c.rect(-W, -H, 2 * W, 2 * H);
    c.fillStyle = col; c.fill(); c.clip(); const f = SK.mix(col, on(col, PAPER, 2.5), (cr(DARK, col) < 3 ? .2 : .3) * (1 - .6 * quiet)); c.fillStyle = f; c.strokeStyle = f;
    for (const b of BITS) { const u = (b.y + b.sp * t / END) % 1, y = -H / 2 - 70 + u * (H + 140), x = b.x + Math.sin(t / END * TAU * 2 + b.a) * 26; c.save(); c.translate(x, y); c.rotate(SEASON === 'newyear' || SEASON === 'thanksgiving' ? b.a + b.w * TAU * t / END * 2 : still ? b.w * .25 + .12 * Math.sin(TAU * t / 2.5 + b.a) : b.w * TAU * t / END); if (SEASON === 'newyear') c.scale(1, .35 + .65 * Math.abs(Math.cos(TAU * t / END * 2 + b.a))); bit(c, b); c.restore(); }
    c.restore();
  }
  // ---- the list and what the last face says
  let eMemo = null; const endLay = () => {
    if (eMemo) return eMemo; const n = Math.max(1, N), w = W * (tall ? .8 : .82), y0 = Y1 + SH * EK / 2 + (tall ? 70 : 42), y1 = tall ? 560 : 500, ks = D.link ? fit([D.link], w, tall ? 62 : 50, 700, 0) : 0, room = y1 - y0 - (ks ? ks * 1.45 : 0), rh = Math.min(tall ? 165 : 122, room / n);
    const L = DATES.map((d) => ({ a: d.day, b: String(Array.isArray(d.big) ? d.big.join(' ') : d.big), s: shut(d) })), fs = Math.min(rh * .66, ...L.map((r) => (100 * w * .94) / (meas(r.a) + meas(r.b) + 45)));
    const tot = rh * n + (ks ? ks * 1.45 : 0), yy = y0 + (y1 - y0 - tot) * (tall ? .25 : .4), im = D.logo && SK.IMG[D.logo], own = im && D.name_in_logo, iw = (SW - 190) * EK, ih = (SH - (tall ? 240 : 190)) * EK, wish = list(D.wish), ws = wish.length ? fit(wish, iw, tall ? 84 : 62, 700, 0) : 0, wh = wish.length * ws * 1.06 + (wish.length ? 26 : 0);
    let lg = null; if (im) { const k = Math.min(iw / im.width, (ih - wh) * (own ? 1 : .56) / im.height); lg = { w: im.width * k, h: im.height * k }; }
    const nm = own ? { ls: [], s: 0, h: 0 } : block(D.name, iw, ih - wh - (lg ? lg.h + 20 : 0), tall ? (lg ? 96 : 190) : lg ? 74 : 140, 4, .9);
    return (eMemo = { w, L, fs, rh, y: yy, ks, yk: yy + rh * n + ks * 1.1, lg, nm, wish, ws, tot: (lg ? lg.h + (nm.h ? 20 : 0) : 0) + nm.h + wh });
  };
  function ending(t, sy) {
    const L = endLay(), c = ctx(), gd = STAGES[LAST].ground, ink = on(gd, cr(B.ink, gd) >= 4.5 ? B.ink : PAPER), t1 = BACK - .5;
    if (L.lg) SK.alpha(E.out(seg(t, Z + .62, .3)) * (1 - seg(t, BACK - .52, .16)), () => SK.image(D.logo, 0, sy + (LY * EK) - L.tot / 2 + L.lg.h / 2, L.lg.w, L.lg.h));
    L.L.forEach((r, i) => {
      const a = Z + .45 + i * .1, yy = L.y + i * L.rh, p = E.out(seg(t, a, .5)) * (1 - io(seg(t, t1, .3)));
      c.fillStyle = ink; if (i) { c.save(); c.globalAlpha *= .35; c.fillRect(-L.w / 2, yy - 2, L.w * p, 4); c.restore(); }
      rise(r.a, -L.w / 2, yy + L.rh * .5 + L.fs * .33, L.fs, a, t1 + i * .02, ink, 900, -.015, 'left'); rise(r.b, L.w / 2, yy + L.rh * .5 + L.fs * .33, L.fs, a + .06, t1 + i * .02, ink, r.s ? 500 : 900, -.015, 'right');
    });
    if (L.ks) rise(D.link, 0, L.yk, L.ks, Z + .6 + N * .1, t1, ink, 700, 0);
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx(); c.imageSmoothingQuality = 'high';
      quiet = io(seg(t, Z, .8)) * (1 - io(seg(t, BACK - .2, .6)));
      let g = 0; FLIPS.forEach((f, i) => { if (t >= f + .6) g = i + 1; });
      ground(t, STAGES[g].ground, -W, W, 0);
      FLIPS.forEach((f, i) => { const u = seg(t, f - .05, .46); if (u > 0 && i + 1 > g) { const e = 1 - (1 - u) ** 3.4, r = e * (W / 2 + 190); ground(t, STAGES[i + 1].ground, -r, r, 150 * Math.sin(Math.PI * Math.min(1, u * 1.1))); } });
      // where the sign is: yaw, sway, bob; quite still under the name
      const calm = 1 - io(seg(t, Z + .1, .5)) * (1 - io(seg(t, BACK - .1, .5)));
      let th = 0, sway = .012 * Math.sin(TAU * t / 2.5) * calm, bob = 0; FLIPS.forEach((f, i) => { th += Math.PI * turn(t, f); const v = t - f; if (v > -.3) { const k = v < 0 ? Math.sin(Math.PI * (v + .3) / .6) * .02 : .02 * Math.exp(-4.5 * v) * Math.cos(9 * v), m = i === N ? Math.max(0, 1 - Math.max(0, v) * 1.6) : 1; sway += (i % 2 ? 1 : -1) * k * m; bob += (v < 0 ? -10 * ((v + .3) / .3) ** 2 : -10 * Math.exp(-6 * v) * Math.cos(12 * v)) * m; } });
      th += .07 * Math.sin(TAU * t / 5 + .6) * calm;
      const kk = Math.max(0, Math.round(th / Math.PI)), k = kk % (N + 2); let a = th - kk * Math.PI; if (k === LAST && t > Z + 1 && t < BACK - .3) a = 0;
      const back = io(seg(t, BACK - .18, .62)), e = io(seg(t, Z - .16, .7)) * (1 - back), sc = lerp(1, EK, e), y = lerp(Y0, Y1, e) + bob, gd = STAGES[Math.min(STAGES.length - 1, FLIPS.filter((f) => t >= f + .07).length)].ground, cord = on(gd, PAPER, 2);
      const tr = turned(k, a), yy = y - NAIL; // everything hangs from the nail
      c.save(); c.translate(0, NAIL); c.rotate(sway); c.translate(0, yy); c.scale(sc, sc);
      const wd = tr.xr - tr.xl; c.save(); c.globalAlpha *= .16; c.fillStyle = '#000'; c.beginPath(); c.roundRect(tr.xl + 22, -SH / 2 + 34, wd, SH, Math.min(RAD, wd / 2)); c.fill(); c.restore();
      c.save(); c.lineWidth = 9 / sc; c.lineCap = 'round'; c.strokeStyle = cord; const ny = (NAIL - y) / sc; // the cord behind the sign
      c.beginPath(); for (const s of [-1, 1]) { const hx = tr.px(s * HX); c.moveTo(0, ny); c.lineTo(hx, (HY + 14) * tr.s(s * HX)); } c.stroke(); c.restore();
      // the board's own thickness, seen as it turns
      const dep = 26 * Math.sin(Math.abs(a)), dir = a > 0 ? -1 : 1, ex = dir > 0 ? tr.xr : tr.xl, es = tr.s(dir > 0 ? SW / 2 : -SW / 2); if (dep > .6) { c.fillStyle = SK.mix(STAGES[k].face, '#000000', .28); const hh = (SH / 2 - RAD * .75 * Math.abs(Math.cos(a))) * es; c.beginPath(); c.roundRect(Math.min(ex, ex + dir * dep) - 1, -hh, dep + 2, 2 * hh, 8); c.fill(); }
      c.drawImage(buf, -buf.width / 2, -buf.height / 2);
      c.save(); c.lineWidth = 9 / sc; c.lineCap = 'butt'; c.strokeStyle = face(k).ink; // and over its edge, down to the holes
      for (const s of [-1, 1]) { const q = tr.s(s * HX), hx = tr.px(s * HX), hy = (HY + 14) * q, u = (-SH / 2 * q - ny) / (hy - ny); c.beginPath(); c.moveTo(hx * u, ny + (hy - ny) * u); c.lineTo(hx, hy); c.stroke(); } c.restore();
      c.restore();
      c.beginPath(); c.arc(0, NAIL, 19, 0, TAU); c.fillStyle = cord; c.fill(); c.beginPath(); c.arc(0, NAIL, 7, 0, TAU); c.fillStyle = gd; c.fill();
      if (t > Z + .3 && t < BACK + .3) ending(t, Y1);
    },
    sound: {
      score() { // celesta and upright bass, a small door-bell tune
        const ch = [['F2', 'A3+C4+E4'], ['D2', 'A3+C4+F4'], ['Bb1', 'Bb3+D4+F4'], ['C2', 'Bb3+D4+E4'], ['F2', 'A3+C4+F4']], k = [], b = [];
        ch.forEach(([r, v], i) => { const s = i * 4; for (const o of [1, 2.5, 3.5]) if (s + o < 19.5) k.push(`${s + o} ${v} .35`); b.push(`${s} ${r} .9`, `${s + 2} ${r} .6`); if (s + 3 < 19) b.push(`${s + 3} ${r} .4`); });
        const m = '0 C6 .5; 0.5 A5 .5; 1 F5 .5; 1.5 A5 .5; 2 C6 .5; 3 F6 1; 4 D6 .5; 4.5 C6 .5; 5 A5 .5; 5.5 F5 .5; 6 A5 1; 7 C6 .5; 7.5 D6 .5; 8 F6 .5; 8.5 D6 .5; 9 Bb5 .5; 9.5 D6 .5; 10 F6 1; 11 D6 .5; 12 E6 .5; 12.5 C6 .5; 13 E6 1; 14 G6 .5; 14.5 E6 .5; 15 C6 1; 16 F6 1; 17 A6 .5; 17.5 F6 .5; 18 C6 1; 19 E6 .5';
        return { bpm: 120, drum_gain: .34, events: [{ inst: 'celesta', vel: .5, notes: m }, { inst: 'electric_piano_1', vel: .34, notes: k.join('; ') }, { inst: 'acoustic_bass', vel: .62, notes: b.join('; ') }, { type: 'drums', from: 0, bars: 5, kit: { shaker: 'o.x.o.x.o.x.o.x.', kick: 'x.......o.......' }, vel: .5 }] };
      },
      sfx() {
        const o = []; FLIPS.forEach((f, i) => { o.push({ t: f - .22, fx: 'whoosh', db: -23, args: { sec: .42, f0: 320, f1: 1700 } }); if (f + .2 < END - .2) o.push({ t: f + .16, fx: 'thunk', db: DATES[i] && shut(DATES[i]) ? -20 : -24 }); });
        DATES.forEach((_, i) => o.push({ t: Z + .5 + i * .1, fx: 'tick', db: -25 })); o.push({ t: Z + .5, fx: 'chime', db: -28 });
        return o;
      },
    },
  });
})();
