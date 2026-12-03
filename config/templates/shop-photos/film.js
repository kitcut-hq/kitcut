/* A shop ad, one object: a stack of square prints. On the beat the top print is picked up and thrown off
   across the table, the next lands on the ground colour that opens square from under it, its name rising
   and its price stuck on the corner; the last print is turned over and its back is the shop's card, the
   others sliding back in round it. 120 bpm, 9 s, music only. Words, colours and photos are content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, TAU = Math.PI * 2, PI = Math.PI;
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.a }); SK.KIT.font = 'Inter';
  const END = SK.LENGTH || 9, BEAT = .5, tall = H > W * 1.2, K = tall ? 1 : .8, ctx = () => SK.ctx(), cr = SK.contrast;
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u, DARK = '#191512', LITE = '#fffdf8';
  const io = (u) => { u = clamp(u); return u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2; };
  const out = (u) => 1 - (1 - clamp(u)) ** 4;
  const spring = (u, f = 8.5, d = 6) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-d * u) * Math.cos(u * f) * (1 - u));
  const on = (g, want, min = 4.5) => (cr(want, g) >= min ? want : cr(DARK, g) > cr(LITE, g) ? DARK : LITE);
  const BIG = 'Yeseva One', SM = 'Inter', PAPER = cr(B.paper, '#ffffff') < 1.35 ? B.paper : LITE, INK = on(PAPER, B.ink, 6);
  const items = (D.items || []).slice(0, 6), N = Math.max(1, items.length), GR = [B.a, B.b, B.c];
  const PLAN = { 1: [0], 2: [0, 6], 3: [0, 4, 8], 4: [0, 3, 6, 9], 5: [0, 3, 6, 8, 10], 6: [0, 2, 4, 6, 8, 10] }[N];
  const at = (i) => (i >= N ? 12 : PLAN[i]) * BEAT, FLIP = at(N), g = (i) => GR[i % 3];

  /* ---- measuring and type */
  const font = (s, f, w) => `${w} ${s}px "${f}"`;
  const wide = (str, s, f = BIG, w = 400, ls = -.01) => { const c = ctx(); c.save(); c.font = font(100, f, w); const m = c.measureText(str).width; c.restore(); return (m + [...str].length * 100 * ls) * s / 100; };
  const fit = (ls0, max, size, f = BIG, w = 400, ls = -.01) => Math.min(size, ...ls0.map((s) => max / Math.max(.01, wide(s, 1, f, w, ls))));
  function breaks(w, n, f, wt) { if (n < 2 || w.length < 2) return [w.join(' ')]; let best = null, bw = 1e9; for (let k = 1; k < w.length; k++) { const l = [w.slice(0, k).join(' '), ...breaks(w.slice(k), n - 1, f, wt)], m = Math.max(...l.map((s) => wide(s, 100, f, wt))); if (m < bw) { bw = m; best = l; } } return best; }
  function block(str, w, h, size, max = 2, f = BIG, wt = 400, lead = 1.04) {
    const words = String(str || '').split(' ').filter(Boolean); let o = null;
    for (let n = 1; n <= max; n++) { const ls = breaks(words, n, f, wt), s = Math.min(fit(ls, w, size, f, wt), h / (ls.length * lead)); if (!o || s > o.s * 1.12) o = { ls, s, lead }; }
    return o;
  }
  function set(c, str, x, y, s, col, f = BIG, w = 400, ls = -.01) { c.font = font(s, f, w); c.letterSpacing = `${s * ls}px`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(str, x + s * ls / 2, y); c.letterSpacing = '0px'; }
  /** a line rising letter by letter out of its own baseline */
  function rise(str, x, y, s, t0, col) {
    const c = ctx(), t = SK.T; if (t < t0) return;
    c.save(); c.font = font(s, BIG, 400); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = col;
    const ch = [...str], gap = s * -.01, w = ch.map((q) => c.measureText(q).width), st = Math.min(.024, .22 / ch.length), full = c.measureText(str).width + gap * ch.length;
    c.beginPath(); c.rect(x - full / 2 - s, y - s * 1.0, full + 2 * s, s * 1.3); c.clip();
    let px = x - full / 2, run = ''; // kerned: each letter sits where the whole word would put it
    ch.forEach((q, i) => { const a = 1 - out(seg(t, t0 + i * st, .55)); run += q; c.save(); c.translate(px + c.measureText(run).width - w[i] + gap * i, y + a * s * 1.3); c.rotate(a * .16); c.fillText(q, 0, 0); c.restore(); });
    c.restore();
  }

  /* ---- a print: square, paper edge, the photo cropped on its focus (or a flat pattern) */
  const P = tall ? 910 : 690, CY = tall ? 96 : 142, EDGE = P * .046, IN = P - 2 * EDGE, RND = P * .012;
  const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  function shade(c, w, lift, a = .2) { // one soft flat shadow, longer as the print is lifted
    const dx = (.014 + .05 * lift) * P, dy = (.02 + .075 * lift) * P, s = (.006 + .02 * lift) * P; c.save(); c.fillStyle = '#120b05';
    for (let k = 0; k < 14; k++) { c.globalAlpha = a / 14; const e = s * (k / 13 - .5) * 3.6; box(c, -w / 2 + dx - e, -w / 2 + dy - e, w + 2 * e, w + 2 * e, RND + s + Math.max(0, e)); c.fill(); } c.restore();
  }
  function motif(c, i, z) {
    const it = items[i], pool = [B.a, B.b, B.c, B.ink].filter((q) => q !== g(i)), bg = pool[i % 2], f1 = on(bg, pool[(i + 1) % 2], 1.5), f2 = [B.ink, PAPER, DARK].find((q) => q !== f1 && cr(q, bg) >= 2.6) || on(bg, B.ink, 2), u = IN / 4;
    c.fillStyle = bg; c.fillRect(-IN, -IN, 2 * IN, 2 * IN); c.scale(z, z); c.translate(0, -u * .5);
    const dot = (x, y, r, q) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = q; c.fill(); }, kind = it.motif || ['petals', 'checks', 'waves', 'dots', 'stripes', 'arches'][i % 6];
    for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) {
      const x = a * u, y = b * u, odd = (a + b) & 1;
      if (kind === 'dots') dot(x + (b & 1 ? u / 2 : 0), y, u * .27, odd ? f1 : f2);
      else if (kind === 'checks') { if (odd) { c.fillStyle = f1; c.fillRect(x, y, u + .5, u + .5); } else dot(x + u / 2, y + u / 2, u * .16, f2); }
      else if (kind === 'stripes') { if (b === -3) { c.fillStyle = a & 1 ? f1 : f2; c.fillRect(x + u * .15, -2 * IN, u * (a & 1 ? .5 : .16), 4 * IN); } }
      else if (kind === 'waves') { if (a === -3) { c.strokeStyle = b & 1 ? f1 : f2; c.lineWidth = u * (b & 1 ? .34 : .12); c.beginPath(); for (let k = -96; k <= 96; k++) c.lineTo(k * u * .0625, y + Math.sin(k * .0625 * PI) * u * .24); c.stroke(); } }
      else if (kind === 'arches') { for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x + (b & 1 ? u / 2 : 0), y + u * .5, u * (.5 - k * .15), PI, 0); c.fillStyle = [f1, bg, f2][k]; c.fill(); } }
      else { c.save(); c.translate(x + (b & 1 ? u / 2 : 0), y); for (let k = 0; k < 5; k++) { c.rotate(TAU / 5); c.beginPath(); c.ellipse(0, -u * .2, u * .13, u * .2, 0, 0, TAU); c.fillStyle = odd ? f1 : f2; c.fill(); } dot(0, 0, u * .09, odd ? f2 : f1); c.restore(); }
    }
  }
  function front(c, i, t) {
    const it = items[i], im = it.image && SK.IMG[it.image], z = 1.02 + .035 * seg(t, at(i) - .3, at(i + 1) - at(i) + .5);
    c.fillStyle = PAPER; box(c, -P / 2, -P / 2, P, P, RND); c.fill();
    c.save(); c.beginPath(); c.rect(-IN / 2, -IN / 2, IN, IN); c.clip();
    if (!im) motif(c, i, z);
    else if (it.whole) { c.fillStyle = it.tint || g(i + 1); c.fillRect(-IN / 2, -IN / 2, IN, IN); const k = IN * .84 / Math.max(im.width, im.height) * z; c.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); }
    else { const k = IN / Math.min(im.width, im.height) * z * Math.max(1, it.zoom || 1), [fx, fy] = it.focus || [.5, .5], w = im.width * k, h = im.height * k; c.drawImage(im, -clamp(fx * w, IN / 2, w - IN / 2), -clamp(fy * h, IN / 2, h - IN / 2), w, h); }
    c.restore();
    c.strokeStyle = 'rgba(25,18,10,.10)'; c.lineWidth = 2; box(c, -P / 2 + 1, -P / 2 + 1, P - 2, P - 2, RND); c.stroke();
  }
  function sticker(c, i, t) { // the price, pressed on the corner
    const pr = items[i].price; if (!pr) return;
    const t0 = i ? at(i) + .2 : -1, u = seg(t, t0, .42); if (u <= 0) return;
    const r = P * .145, pl = String(pr).length > 6 && /\s/.test(pr) ? [String(pr).slice(0, /\s(?=\S*$)/.exec(pr).index), /\S+$/.exec(pr)[0]] : [String(pr)], s = fit(pl, r * (pl.length > 1 ? 1.45 : 1.6), r * (pl.length > 1 ? .56 : .74), SM, 750, -.03), q = lerp(1.7, 1, spring(u, 9, 6)), inkOn = B.ink;
    c.save(); c.translate(-P * .41, P * .40); c.rotate(-.16 + .25 * (1 - out(u))); c.scale(q, q);
    c.save(); c.globalAlpha *= .2; c.fillStyle = '#120b05'; c.beginPath(); c.arc(r * .07 * q, r * .12 * q, r, 0, TAU); c.fill(); c.restore();
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = inkOn; c.fill(); pl.forEach((l, k) => set(c, l, 0, s * (.36 + (k - (pl.length - 1) / 2) * 1.02), s, on(inkOn, PAPER), SM, 750, -.03)); c.restore();
  }
  /* ---- its back: the shop's card */
  function back(c) {
    c.fillStyle = PAPER; box(c, -P / 2, -P / 2, P, P, RND); c.fill();
    const AW = [...GR.filter((q) => q !== g(N) && cr(q, PAPER) > 1.2), B.ink].slice(0, 3), n = 10, u = P / n, hh = u * .62; c.save(); box(c, -P / 2, -P / 2, P, P, RND); c.clip(); // an awning of the brand's colours
    for (let k = 0; k < n; k++) { c.fillStyle = AW[k % AW.length]; c.fillRect(-P / 2 + k * u, -P / 2, u + .6, hh + 1); c.beginPath(); c.arc(-P / 2 + (k + .5) * u, -P / 2 + hh, u / 2, 0, PI); c.fill(); } c.restore();
    const im = D.logo && SK.IMG[D.logo], ln = D.line ? block(D.line, P * .78, P * .18, P * .078, 2, SM, 500, 1.24) : null;
    const y0 = -P / 2 + hh + u / 2, y1 = D.link ? P * .25 : P * .44, mid = (y0 + y1) / 2, lh = ln ? ln.ls.length * ln.s * 1.24 + P * .035 : 0, top = P * (ln ? .34 : .4);
    if (im) { const k = Math.min(P * .72 / im.width, Math.min(top, y1 - y0 - lh - P * .06) / im.height), w = im.width * k, h = im.height * k; c.drawImage(im, -w / 2, mid - (h + lh) / 2, w, h); if (ln) ln.ls.forEach((l, k2) => set(c, l, 0, mid - (h + lh) / 2 + h + P * .035 + ln.s * (.95 + 1.24 * k2), ln.s, INK, SM, 500)); return; }
    const b = block(D.name, P * .84, y1 - y0 - lh - P * .08, P * .2, 3, BIG, 400, 1.02), h = b.ls.length * b.s * b.lead, y = mid - (h + lh) / 2;
    b.ls.forEach((l, k) => set(c, l, 0, y + b.s * (.83 + b.lead * k), b.s, INK));
    if (ln) ln.ls.forEach((l, k) => set(c, l, 0, y + h + P * .035 + ln.s * (.8 + 1.24 * k), ln.s, INK, SM, 500));
  }
  function link(c, t) {
    if (!D.link) return; const u = seg(t, FLIP + 1, .42); if (u <= 0) return;
    const s = fit([D.link], P * .74, P * .078, SM, 700, -.015), w = wide(D.link, s, SM, 700, -.015) + s * 1.7, h = Math.max(s * 2.1, P * .12), q = lerp(1.5, 1, spring(u, 9, 6));
    c.save(); c.translate(0, P * .345); c.rotate(-.025 + .1 * (1 - out(u))); c.scale(q, q); c.globalAlpha *= clamp(u * 8);
    c.save(); c.globalAlpha *= .18; c.fillStyle = '#120b05'; box(c, -w / 2 + 5, -h / 2 + 9, w, h, h / 2); c.fill(); c.restore();
    box(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = B.ink; c.fill(); set(c, D.link, 0, s * .34, s, on(B.ink, PAPER), SM, 700, -.015); c.restore();
  }
  /* ---- where each print is */
  const REST = [-.012, .018, -.02, .014, -.016, .02], STK = [0, .052, -.075, .06, -.05, .08];
  const DIR = [[1, -.16, .62], [-1, .12, -.7], [1, .2, .55], [-1, -.2, -.6], [1, .02, .7]];
  const PEEK = tall ? [[560, 1010, .2], [-590, -960, -.24], [610, -1000, .3], [-590, 1000, .16], [0, 1330, -.08]] : [[610, 590, .22], [-620, -600, -.26], [630, -600, .3], [-620, 600, .18], [0, 860, -.05]];
  function pose(i, t) {
    const t0 = at(i), t1 = at(i + 1), dep = Math.max(0, i - cur(t)); let x = 0, y = CY, s = 1, lift = 0, r = 0;
    // in the stack: askew; on its turn it straightens with a hop and lands
    const a = i ? spring(seg(t, t0 - .08, .75)) : spring(seg(t, -.16, .85)); r = lerp(i ? STK[i] : -.13, REST[i], a);
    const j = i ? Math.max(0, Math.sin(clamp((t - t0 + .08) / .34) * PI)) : 1 - out(seg(t, -.16, .55)); lift += j * .55; s += j * (i ? .035 : .16);
    x += (i ? (i % 2 ? 10 : -12) * K : 0) * (1 - a); y += (1 - a) * (i ? 8 * K : 0); s -= (1 - a) * .004 * dep * (i ? 1 : 0);
    r += .006 * Math.sin(t * 1.7 + i) * a;
    if (i < N - 1) { // picked up, drawn back, thrown: hard off the hand, friction after
      const d = DIR[i], an = Math.sin(clamp((t - (t1 - .34)) / .3) * PI) * (t < t1 - .04 ? 1 : 0), q = seg(t, t1 - .14, .62), p = 1 - (1 - q ** 1.6) ** 3, far = W / 2 + P * .82;
      const up = seg(t, t1 - .34, .22); lift += .6 * E.out(up) * (1 - seg(t, t1 + .1, .3)); s += .04 * E.out(up) * (1 - p);
      x += -d[0] * 34 * K * an + d[0] * far * p; y += 8 * K * an + d[1] * far * p; r += -d[2] * .07 * an + d[2] * p;
      const k = out(seg(t, FLIP + .3 + i * .09, 1.05)); // and back in round the card
      if (k > 0) { const e = PEEK[i]; x = lerp(e[0] * 1.9, e[0], k); y = lerp(e[1] * 1.45, e[1], k); r = lerp(e[2] * 3.2, e[2], k) + .006 * Math.sin(t * 1.3 + i * 2); s = tall ? .84 : .86; lift = .1 + .5 * (1 - k); }
    }
    return { x, y, r, s, lift };
  }
  function cur(t) { let i = 0; for (let k = 1; k < N; k++) if (t >= at(k) - .14) i = k; return i; }
  function put(i, t) {
    const c = ctx(), p = pose(i, t); if (Math.abs(p.x) > W * 1.3 || Math.abs(p.y) > H * .5 + P * .8) return;
    c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(p.s, p.s); shade(c, P, p.lift); front(c, i, t); if (t < FLIP) sticker(c, i, t); c.restore();
  }
  /* ---- the turn: the sheet rolls over its own middle in perspective, slightly bent */
  let CA = null; const PX = 1.35, Q = P * 1.2; // the sheet and the sticker over its edge
  function sheet(fn) { CA = CA || [document.createElement('canvas'), document.createElement('canvas')]; const cv = CA[fn === back ? 1 : 0]; cv.width = cv.height = Math.ceil(Q * PX); const c = cv.getContext('2d'); c.setTransform(PX, 0, 0, PX, cv.width / 2, cv.height / 2); fn(c); return cv; }
  function turn(t) {
    const c = ctx(), i = N - 1, p = pose(i, t), u = seg(t, FLIP - .12, .78), f = PI * (u < 1 ? io(u) * .35 + E.inOut(u) * .65 : 1), hop = Math.sin(u * PI), big = tall ? 1.06 : 1.12;
    const y = lerp(CY, tall ? -40 : 0, E.inOut(u)), s = lerp(1, big, spring(seg(t, FLIP - .12, 1.15))) + hop * .06, wob = t > FLIP ? .05 * Math.exp(-4 * (t - FLIP)) * Math.sin((t - FLIP) * 9) : 0, r = lerp(p.r, -.018, u) + hop * .07 + wob * .6 + .006 * Math.sin(t * 1.5) * u;
    c.save(); c.translate(0, y); c.rotate(r); c.scale(s, s);
    c.save(); const q = Math.max(.05, Math.abs(Math.cos(f))); c.translate(hop * P * .05, hop * P * .1); c.scale(1, lerp(1, q, .92)); shade(c, P, .12 + hop * .75, .2 - hop * .05); c.restore();
    if (u <= 0) { front(c, i, t); sticker(c, i, t); } else if (u >= 1) { back(c); link(c, t); }
    else {
      const bk = Math.cos(f) < 0, cv = bk ? sheet(back) : sheet((k) => { front(k, i, FLIP); sticker(k, i, FLIP); }), n = 130, dv = Q / n, cam = P * 2.9, bend = .42 * hop; let pts = [];
      for (let m = 0; m <= n; m++) pts.push([0, 0]);
      const h = n / 2; for (const sg of [1, -1]) { let yy = 0, zz = 0; for (let m = 1; m <= h; m++) { const a = f + bend * sg * (m / h) ; yy += Math.cos(a) * dv * sg; zz += Math.sin(a) * dv * sg; pts[h + sg * m] = [yy, zz]; } }
      const pr = pts.map(([yy, zz]) => { const k = cam / (cam - zz); return [yy * k, k]; }), ord = [...Array(n).keys()].sort((a, b) => pts[a][1] - pts[b][1]);
      ord.forEach((m) => { // a strip of the sheet, top edge m, bottom edge m + 1
        const A = pr[m], Z = pr[m + 1], y0 = Math.min(A[0], Z[0]), y1 = Math.max(A[0], Z[0]), k = (A[1] + Z[1]) / 2, src = (bk ? n - 1 - m : m) * cv.height / n; if (y1 - y0 < .02) return;
        c.drawImage(cv, 0, src, cv.width, cv.height / n, -Q * k / 2, y0 - .4, Q * k, y1 - y0 + .8);
      });
      const dim = (1 - Math.abs(Math.cos(f))) * .22; if (dim > .01) { c.globalAlpha *= dim; c.fillStyle = '#120b05'; c.beginPath(); const sh = pr.slice(Math.round(n / 12), n + 1 - Math.round(n / 12)); sh.forEach(([yy, k], m) => (m ? c.lineTo(-P * k / 2, yy) : c.moveTo(-P * k / 2, yy))); [...sh].reverse().forEach(([yy, k]) => c.lineTo(P * k / 2, yy)); c.fill(); }
    }
    c.restore();
  }
  /* ---- the ground and the name on it */
  const ZONE = tall ? { x: 0, y: -600, w: W * .84, h: 360, s: 190 } : { x: 0, y: -366, w: W * .86, h: 230, s: 132 };
  function ground(i, t) {
    const c = ctx(), q = g(i); c.fillStyle = q; c.fillRect(-W * 1.5, -H, 3 * W, 2 * H);
    if (i >= N || !items[i] || !items[i].name) return;
    const b = block(items[i].name, ZONE.w, ZONE.h, ZONE.s, 2), n = b.ls.length;
    b.ls.forEach((l, k) => rise(l, ZONE.x, ZONE.y + (k - (n - 1) / 2) * b.s * b.lead + b.s * .34, b.s, i ? at(i) + .1 + k * .07 : -2, on(q, B.ink, 4)));
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx(); let from = 0; for (let i = 1; i <= N; i++) if (t > at(i) + .62) from = i;
      ground(from, t);
      for (let i = from + 1; i <= N; i++) { // the next ground opens square, turning, from under the print
        const u = io(seg(t, at(i) - .1, .7)); if (u <= 0) continue;
        const h = lerp(P * .34, H * .5 + W * .5 + 260, u), y = lerp(CY, 0, u);
        c.save(); c.translate(0, y); c.rotate((1 - u) * (i % 2 ? .8 : -.8)); c.beginPath(); c.rect(-h, -h, 2 * h, 2 * h); c.rotate(-(1 - u) * (i % 2 ? .8 : -.8)); c.translate(0, -y); c.clip(); ground(i, t); c.restore();
      }
      const k = cur(t);
      if (t < FLIP - .12) { for (let i = Math.min(N - 1, k + 2); i >= k; i--) put(i, t); for (let i = k - 1; i >= Math.max(0, k - 1); i--) put(i, t); }
      else { for (let i = 0; i < N - 1; i++) if (t > FLIP + .3) put(i, t); turn(t); }
    },
    sound: {
      score() { // a warm shuffle that changes chord with every print: guitar off the beat, bass, pizzicato, a bell tune
        const ch = [['C2', 'E3+G3+D4', 'G4 E5 D5 C5 E5 G5'], ['A2', 'C3+G3+C4', 'A4 E5 C5 B4 C5 E5'], ['F2', 'A3+C4+G4', 'A4 C5 F5 E5 C5 A4'], ['G2', 'B3+D4+A4', 'B4 D5 G5 A5 G5 D5'], ['E2', 'G3+B3+D4', 'B4 E5 G5 F#5 E5 B4'], ['G2', 'F3+B3+D4', 'D5 F5 G5 B5 G5 F5']];
        const k = [], b = [], m = [], pz = [];
        for (let i = 0; i < N; i++) {
          const s = at(i) / BEAT, n = at(i + 1) / BEAT - s, [r, v, tune] = ch[i % 6], q = tune.split(' ');
          for (let j = 0; j < n; j++) { b.push(`${s + j} ${j % 2 ? r.replace(/\d/, (d) => +d + 1) : r} .7`); k.push(`${s + j + .5} ${v} .4`); pz.push(`${s + j} ${v.split('+')[0]} .3`); if (j < 6) m.push(`${s + j} ${q[j]} .6`); if (j % 2) m.push(`${s + j + .67} ${q[(j + 2) % 6]} .3`); }
        }
        const e = 12; k.push(`${e} E3+G3+C4 1.6`, `${e + 2} F3+A3+D4 .8`, `${e + 3} F3+A3+D4 .8`, `${e + 4} E3+G3+C4+E4 2`); b.push(`${e} C2 1.8`, `${e + 2} F2 .9`, `${e + 3} G2 .9`, `${e + 4} C2 2`); m.push(`${e} C6 .8`, `${e + 1} G5 .6`, `${e + 2} A5 .6`, `${e + 2.67} B5 .4`, `${e + 3} D6 .6`, `${e + 4} E6+C6 2`);
        return { bpm: 120, drum_gain: .4, events: [{ inst: 'acoustic_guitar_steel', vel: .5, notes: k.join('; ') }, { inst: 'acoustic_bass', vel: .62, notes: b.join('; ') }, { inst: 'pizzicato_strings', vel: .3, notes: pz.join('; ') }, { inst: 'glockenspiel', vel: .3, notes: m.join('; ') }, { type: 'drums', from: 0, bars: 4, kit: { rim: '....o.......o...', shaker: 'o.oo.o.oo.oo.o.o' }, vel: .42 }] };
      },
      sfx() {
        const o = [{ t: .04, fx: 'thunk', db: -27 }];
        for (let i = 1; i < N; i++) o.push({ t: at(i) - .16, fx: 'whoosh', db: -22, args: { sec: .42, f0: 380, f1: 1900 } }, { t: at(i) - .3, fx: 'crinkle', db: -31, args: { sec: .1, seed: i } }, { t: at(i) + .24, fx: 'thunk', db: -27 }, ...(items[i] && items[i].price ? [{ t: at(i) + .34, fx: 'pop', db: -25 }] : []));
        o.push({ t: FLIP - .1, fx: 'whoosh', db: -20, args: { sec: .75, f0: 260, f1: 1500 } }, { t: FLIP + .08, fx: 'crinkle', db: -26, args: { sec: .3, seed: 9 } }, { t: FLIP + .62, fx: 'thunk', db: -22 }, { t: FLIP + .42, fx: 'swoosh_soft', db: -28 });
        if (D.link) o.push({ t: FLIP + 1.04, fx: 'pop', db: -22 }, { t: FLIP + 1.08, fx: 'chime', db: -29 });
        return o;
      },
    },
  });
})();
