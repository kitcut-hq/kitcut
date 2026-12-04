/* A for-sale ad, one scene: the thing for sale stands still and a paper price tag on a string does the
   talking. On every third beat of 120 bpm (1.5 s) the string's top runs along, the tag swings after it as a
   real pendulum, spins on its string to its next face and drags the next ground colour across behind it:
   three facts, then the price, then how to reach the seller. Words, colours and the picture are content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, TAU = Math.PI * 2, PI = Math.PI;
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.a }); SK.KIT.font = 'Rubik';
  const F = 'Rubik', BAR = 1.5, END = SK.LENGTH || 9.5, tall = H > W * 1.2, K = tall ? 1 : .64, ctx = () => SK.ctx();
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const ease = (u) => { u = clamp(u); return u * u * u * (u * (6 * u - 15) + 10); };
  const spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(u * 8) * (1 - u));
  const on = (g, want, min = 4.5) => (SK.contrast(want, g) >= min ? want : SK.contrast('#171512', g) > SK.contrast('#fffdf8', g) ? '#171512' : '#fffdf8');
  const PAPER = B.paper, INK = on(PAPER, B.ink), DARK = SK.contrast('#fffdf8', B.ink) >= 7 ? B.ink : '#171512';
  const EDGE = [B.a, B.b, B.c].some((q) => SK.contrast(q, PAPER) < 1.25); // paper on paper: the tag gets an edge
  const facts = (D.facts || []).slice(0, 3); // a fact left out leaves its turn out: the clock closes up
  const N = facts.length, at = (i) => i * BAR, PRICE = N + 1, REACH = N + 2, last = REACH;
  const G = [B.a, B.b, B.c, B.a, B.b, B.c], g = (i) => G[i];
  const fit = (arr, max, size, wt = 800, ls = -.02) => Math.min(size, ...arr.filter(Boolean).map((s) => { const m = SK.measure(s, { size: 100, font: F, wt }) + [...s].length * 100 * ls; return (size * Math.min(1, max / (m * size / 100))); }));
  /** the fewest-loss break of a text into n lines by its words */
  function breaks(str, n) {
    const w = String(str).split(' '); if (n < 2 || w.length < 2) return [String(str)];
    let best = null, bw = 1e9;
    for (let k = 1; k < w.length; k++) { const rest = breaks(w.slice(k).join(' '), n - 1), ls = [w.slice(0, k).join(' '), ...rest], m = Math.max(...ls.map((s) => SK.measure(s, { size: 100, font: F, wt: 800 }))); if (m < bw) { bw = m; best = ls; } }
    return best;
  }
  /** the break (1..max lines) that sets the text largest inside w x h */
  function block(str, w, h, size, max = 3) {
    let out = null;
    for (let n = 1; n <= max; n++) { const ls = breaks(str, n), s = Math.min(fit(ls, w, size), h / (ls.length * .98)); if (!out || s > out.s * 1.06) out = { ls, s }; }
    return out;
  }
  function row(str, x, y, s, col, wt = 800, ls = -.02) { const c = ctx(); c.font = `${wt} ${s}px ${F}`; c.letterSpacing = `${s * ls}px`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(str, x + s * ls / 2, y); c.letterSpacing = '0px'; }
  /** a line rising letter by letter out of its own baseline, leaving upward the same way */
  function type(str, x, y, s, t0, t1, col, wt = 800, ls = -.02) {
    const c = ctx(), t = SK.T; if (t < t0 || t > t1 + .7) return;
    c.save(); c.font = `${wt} ${s}px ${F}`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = col;
    const ch = [...str], w = ch.map((q) => c.measureText(q).width + s * ls), tot = w.reduce((a, b) => a + b, 0) - s * ls, st = Math.min(.028, .3 / ch.length);
    c.beginPath(); c.rect(x - tot / 2 - s, y - s * .98, tot + 2 * s, s * 1.24); c.clip();
    let px = x - tot / 2;
    ch.forEach((q, i) => { const a = 1 - E.out(seg(t, t0 + i * st, .5)), b = seg(t, t1 + i * st * .5, .28) ** 3; c.save(); c.translate(px, y + a * s * 1.3 - b * s * 1.35); c.rotate(a * .14); c.fillText(q, 0, 0); c.restore(); px += w[i]; });
    c.restore();
  }

  /* ---- the tag's path: [string-top x, hole y, scale] on each beat, and the pendulum it hangs from */
  const SIDE = tall ? 135 : 180;
  const pic = !!(D.item && D.item.image);
  const KEY = [!pic ? (tall ? [150, -600, .82] : [170, -470, .55]) : tall ? [255, -70, .56] : [300, -190, .35]];
  facts.forEach((_, i) => KEY.push(tall ? [i % 2 ? SIDE : -SIDE, -660, 1] : [i % 2 ? SIDE : -SIDE, -455, .7]));
  const BIG = tall ? [0, -690, pic ? 1.36 : 1.22] : [0, -445, pic ? .95 : .86]; KEY.push(BIG, BIG);
  const dir = (i) => (i === REACH ? (KEY[PRICE - 1][0] < 0 ? -1 : 1) : Math.sign(KEY[i][0] - KEY[i - 1][0]) || 1);
  const TOP = tall ? -H / 2 - 190 : -H / 2 - 150;
  const key = (t, j) => { let v = KEY[0][j]; for (let i = 1; i <= last; i++) { const t0 = at(i) - .16, u = j === 2 ? spring(seg(t, t0 + .06, .95)) : ease(seg(t, t0, .5)); v = lerp(v, KEY[i][j], u); } return v; };
  const railX = (t) => { let x = key(t, 0) + 8 * K * Math.sin(t * 1.9); const u = seg(t, at(REACH) - .16, .5); x += dir(REACH) * 90 * K * Math.sin(u * PI) ** 2; return x; };
  const DT = 1 / 240, TH = (() => { // the swing, integrated once: every frame reads its own moment
    const a = []; let th = -.13, w = .35;
    for (let i = 0; i <= (END + 1) / DT; i++) {
      const t = i * DT, h = .02, ax = (railX(t + h) - 2 * railX(t) + railX(t - h)) / (h * h);
      const soft = Math.max(-17, Math.min(17, ax / (640 * K)));
      w += (-62 * Math.sin(th) - 4.6 * w - soft * Math.cos(th)) * DT; th += w * DT; a.push(th);
    }
    return a;
  })();
  const theta = (t) => TH[Math.max(0, Math.min(TH.length - 1, Math.round(t / DT)))];
  const turns = (t) => { let p = 0; for (let i = 1; i <= last; i++) p += spring(seg(t, at(i) - .1, .95)) * (i === PRICE ? 3 : 1); return p; };

  /* ---- the tag: hole at (0, 0), body below; 620 x 700 */
  const TW = 620, TT = 700;
  function tagPath(hole) {
    const c = ctx(), w = TW / 2, top = -62, bot = top + TT, ch = 130, r = 34;
    c.beginPath(); c.moveTo(-w + ch, top); c.arcTo(w - ch, top, w, top + ch, r); c.arcTo(w, top + ch, w, bot, r); c.arcTo(w, bot, -w, bot, r); c.arcTo(-w, bot, -w, top + ch, r); c.arcTo(-w, top + ch, -w + ch, top, r); c.arcTo(-w + ch, top, w - ch, top, r); c.closePath();
    if (hole) { c.moveTo(25, 0); c.arc(0, 0, 25, 0, TAU, true); }
  }
  const IN = TW - 96; // the width words may take
  function face(i, t) {
    const inv = i === PRICE, bg = inv ? DARK : PAPER, ink = inv ? on(DARK, PAPER) : INK, c = ctx(), t0 = at(i) - .02;
    c.fillStyle = bg; tagPath(true); c.fill();
    if (EDGE && !inv) { c.lineWidth = 3; c.strokeStyle = 'rgba(20,16,10,.28)'; tagPath(false); c.stroke(); }
    const ring = inv ? on(DARK, B.a, 2) : on(PAPER, B.b, 1.4); c.lineWidth = 13; c.strokeStyle = ring; c.beginPath(); c.arc(0, 0, 32, 0, TAU); c.stroke();
    if (i === 0) { const b = block(D.kicker || 'For sale', IN, 400, 210, 2); b.ls.forEach((l, k) => row(l, 0, 330 + (k - (b.ls.length - 1) / 2) * b.s * .98 + b.s * .34, b.s, ink)); return; }
    if (i <= N) {
      const [big, small] = facts[i - 1], b = block(big, IN, small ? 330 : 420, 220), cy = small ? (b.ls.length * b.s < 200 ? 290 : 268) : 325;
      b.ls.forEach((l, k) => row(l, 0, cy + (k - (b.ls.length - 1) / 2) * b.s * .98 + b.s * .35, b.s, ink));
      if (small) { const s = block(small, IN - 10, 130, 76, 2), sy = Math.min(525, cy + (b.ls.length * b.s * .98) / 2 + 105); s.ls.forEach((l, k) => row(l, 0, sy + (k - (s.ls.length - 1) / 2) * s.s * 1.12 + s.s * .3, s.s, ink, 500, -.01)); }
      return;
    }
    if (inv) {
      const p = D.price || {}, s = fit([p.big], IN + 24, 270, 900, -.035), col = on(DARK, B.a, 4.5), cy = p.small || p.label ? 310 : 330;
      if (p.label) type(p.label, 0, 150, fit([p.label], IN - 120, 66, 500), t0 + .06, END + 1, ink, 500, -.01);
      type(String(p.big), 0, cy + s * .36, s, t0, END + 1, col, 900, -.035);
      if (p.small) { const b = block(p.small, IN - 10, 130, 74, 2); b.ls.forEach((l, k) => type(l, 0, 530 + (k - (b.ls.length - 1) / 2) * b.s * 1.12 + b.s * .3, b.s, t0 + .12 + k * .08, END + 1, ink, 500, -.01)); }
      return;
    }
    const R = D.reach || {}, lines = [].concat(R.line || []), s = fit(lines, IN + 16, 150, 800, -.025), y = R.where ? 300 : 335;
    if (R.label) type(R.label, 0, 170, fit([R.label], IN - 60, 84, 500, -.01), t0, END + 1, ink, 500, -.01);
    lines.forEach((l, k) => type(l, 0, y + (k - (lines.length - 1) / 2) * s * 1.05 + s * .35, s, t0 + .04 + k * .08, END + 1, ink, 800, -.025));
    if (R.where) type(R.where, 0, 440 + (lines.length > 1 ? 20 : 0), fit([R.where], IN - 20, 58, 500, -.01), t0 + .14, END + 1, ink, 500, -.01);
    if (D.price && D.price.big) { // the price stays, stamped along the foot of the tag
      const u = E.out(seg(t, t0 + .05, .45)), hh = 118; c.save(); tagPath(false); c.clip(); c.fillStyle = DARK; c.fillRect(-TW / 2, TT - 62 - hh * u, TW, hh + 4); c.restore();
      const ps = fit([String(D.price.big)], IN - 60, 78, 800, -.02); type(String(D.price.big), 0, TT - 62 - hh / 2 + ps * .35, ps, t0 + .18, END + 1, on(DARK, B.a, 4.5), 800, -.02);
    }
  }
  function tag(t) {
    const c = ctx(), th = theta(t), px = railX(t), s = key(t, 2), hy = key(t, 1), L = hy - TOP, hx = px + Math.sin(th) * L * .55, yy = TOP + Math.cos(th) * L;
    const rot = -th * (1 + .12 * Math.sin(t * 3)), p = turns(t), i = Math.min(last, idx(t, p)), sx = Math.max(.02, Math.abs(Math.cos(p * PI)));
    c.save(); c.globalAlpha *= .17; c.translate(hx + 26 * s * K, yy + 34 * s * K); c.rotate(rot); c.scale(s * sx, s); c.fillStyle = '#120c04'; tagPath(false); c.fill(); c.restore();
    c.save(); c.translate(hx, yy); c.rotate(rot); c.scale(s * sx, s); face(i, t);
    const shade = (1 - sx) * .3; if (shade > .01) { c.globalAlpha *= shade; c.fillStyle = '#120c04'; tagPath(true); c.fill(); }
    c.restore();
    // the string: down through the hole and back up, two strands closing on the rail
    c.save(); c.strokeStyle = strCol(t); c.lineWidth = Math.max(4, 6.5 * s); c.lineCap = 'round'; const q = 9 * s * sx;
    c.beginPath(); c.moveTo(px, TOP); c.quadraticCurveTo(lerp(px, hx, .5) - 8 * s, lerp(TOP, yy, .6), hx - q, yy - 6 * s); c.stroke();
    c.beginPath(); c.moveTo(px, TOP); c.quadraticCurveTo(lerp(px, hx, .5) + 8 * s, lerp(TOP, yy, .6), hx + q, yy + 2 * s); c.stroke(); c.restore();
  }
  // which face is turned to us: the half turns done, counting the price's three as one
  function idx(t, p) { let i = 0, acc = 0; for (let k = 1; k <= last; k++) { const n = k === PRICE ? 3 : 1; if (p >= acc + n - .5) i = k; acc += n; } return i; }
  const strCol = (t) => { let i = 0; for (let k = 1; k <= last; k++) if (t > at(k) + .12) i = k; return on(g(i), B.ink, 2.2); };

  /* ---- the thing for sale: it stays where it stands */
  const IT = D.item || {}, img = () => (pic ? SK.IMG[IT.image] : null), BX = !pic ? (tall ? { x: 0, y: 370, w: 930, h: 500 } : { x: 0, y: 310, w: 930, h: 330 }) : tall ? { x: 0, y: 320, w: 1010, h: 640 } : { x: 0, y: 208, w: 830, h: 560 };
  let nameMemo = null; // measured on the first frame: there is no canvas before it
  const NAME = () => (nameMemo = nameMemo || block(D.name, W * .9, BX.h, tall ? 330 : 230, 4));
  function nameType(col) { const n = NAME(), s = n.s; n.ls.forEach((l, k) => row(l, 0, BX.y + (k - (n.ls.length - 1) / 2) * s * .98 + s * .35, s, col, 900)); }
  function item(t) {
    const im = img(); if (!im) return;
    let kick = 0; for (let i = 1; i <= last; i++) { const u = t - at(i); if (u > 0) kick += dir(i) * .018 * Math.exp(-4.2 * u) * Math.sin(u * 13); }
    const c = ctx(), e = E.out(seg(t, -.35, 1)), s0 = (1 + .012 * Math.sin(t * 2.1)) * lerp(.94, 1, e), rot = -.004 + .007 * Math.sin(t * 1.4) + kick;
    if (IT.cut) {
      const k = Math.min(BX.w / im.width, BX.h / im.height), w = im.width * k, h = im.height * k, base = BX.y + BX.h / 2;
      c.save(); c.globalAlpha *= .2; c.fillStyle = '#120c04'; c.beginPath(); c.ellipse(BX.x + 14, base - 4 * K, w * .47 * s0, 24 * K, 0, 0, TAU); c.fill(); c.restore();
      c.save(); c.translate(BX.x, base); c.rotate(rot); c.scale(s0 * (1 + .01 * Math.cos(t * 1.4)), s0); c.drawImage(im, -w / 2, -h, w, h); c.restore();
    } else {
      const w = tall ? 960 : 900, h = tall ? 800 : 610, y = tall ? 250 : 205, z = Math.max(w / im.width, h / im.height) * (1.03 + .02 * Math.sin(t * .8)), [fx, fy] = IT.focus || [.5, .5];
      c.save(); c.translate(0, y); c.rotate(rot * .7); c.scale(s0, s0);
      c.save(); c.globalAlpha *= .17; c.fillStyle = '#120c04'; c.beginPath(); SK.rrPath(-w / 2 + 18 * K, -h / 2 + 26 * K, w, h, 56 * K); c.fill(); c.restore();
      SK.rrPath(-w / 2, -h / 2, w, h, 56 * K); c.clip();
      const dx = clamp(fx * im.width * z, w / 2, im.width * z - w / 2), dy = clamp(fy * im.height * z, h / 2, im.height * z - h / 2); c.drawImage(im, -dx, -dy, im.width * z, im.height * z); c.restore();
    }
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const im = img();
      const c = ctx(), paint = (i) => { c.fillStyle = g(i); c.fillRect(-W, -H, 2 * W, 2 * H); if (!im) nameType(on(g(i), B.ink)); };
      let from = 0; for (let i = 1; i <= last; i++) if (t > at(i) + .55) from = i;
      paint(from);
      for (let i = from + 1; i <= last; i++) { // the string drags the next ground across
        const u = io(seg(t, at(i) - .14, .62)); if (u <= 0) continue;
        const d = dir(i), th = theta(t), x = lerp(-W * .62 - 160, W * .62 + 160, u) * d, lean = Math.tan(clamp(th, -.5, .5)) * H * .5 + d * 70 * Math.sin(u * PI);
        c.save(); c.beginPath(); c.moveTo(x - lean, -H * .55); c.quadraticCurveTo(x - lean * .3 - d * 60 * Math.sin(u * PI), 0, x + lean, H * .55); c.lineTo(-d * W * 1.5, H * .55); c.lineTo(-d * W * 1.5, -H * .55); c.closePath(); c.clip(); paint(i); c.restore();
      }
      if (im) {
        const b = block(D.name, W * .88, tall ? 480 : 250, tall ? 250 : 150, tall ? 3 : 2), y = tall ? -470 : -350, out = at(1) - .34;
        b.ls.forEach((l, k) => type(l, 0, y + (k - (b.ls.length - 1) / 2) * b.s * .98 + b.s * .35, b.s, -1.2 + k * .1, out + k * .04, on(g(0), B.ink), 900, -.03));
      }
      item(t);
      tag(t);
    },
    sound: {
      score() { // a light three-beat shuffle: plucked guitar, bass on one, a marimba that climbs to the price
        const ch = [['C2', 'E3+G3+B3'], ['A2', 'E3+G3+C4'], ['F2', 'E3+A3+C4'], ['G2', 'F3+B3+D4'], ['C2', 'E3+G3+C4'], ['C2', 'E3+G3+B3+D4']], k = [], b = [], m = [];
        ch.slice(0, last + 1).forEach(([r, v], i) => { const s = i * 3; b.push(`${s} ${r} 1.6`, `${s + 2.5} ${r} .4`); k.push(`${s + 1} ${v} .35`, `${s + 2} ${v} .35`); });
        const tune = ['G4 E5 G5', 'A5 G5 E5', 'F5 A5 C6', 'B5 D6 G5', 'C6 E6 G6', 'E6 G6 C7'];
        tune.slice(0, last + 1).forEach((p, i) => p.split(' ').forEach((n, j) => m.push(`${i * 3 + j} ${n} .7`)));
        const e = (last + 1) * 3; if (END * 2 > e) { b.push(`${e} C2 2`); k.push(`${e} E3+G3+C4 2`); m.push(`${e} C6 1.5`); }
        return { bpm: 120, drum_gain: .4, events: [{ inst: 'acoustic_guitar_nylon', vel: .52, notes: k.join('; ') }, { inst: 'acoustic_bass', vel: .64, notes: b.join('; ') }, { inst: 'marimba', vel: .4, notes: m.join('; ') }] };
      },
      sfx() {
        const o = [{ t: .05, fx: 'swoosh_soft', db: -30 }];
        for (let i = 1; i <= last; i++) { const big = i === PRICE; o.push({ t: at(i) - .12, fx: 'whoosh', db: big ? -20 : -23, args: { sec: big ? .7 : .5, f0: 260, f1: big ? 2000 : 1500 } }, { t: at(i) + .18, fx: 'crinkle', db: -28, args: { sec: .12 } }, { t: at(i) + .3, fx: 'tick', db: -24 }); }
        o.push({ t: at(PRICE) + .34, fx: 'clink', db: -20 }, { t: at(PRICE) + .42, fx: 'chime', db: -25 }, { t: at(REACH) + .45, fx: 'pop', db: -24 });
        return o;
      },
    },
  });
})();
