/* Three tips, one stroke: a giant numeral is a single thick wire. The 3 of the hook unbends into a 1,
   bends into a 2, then a 3, and straightens into the line under the name. 100 bpm: a bar is 2.4 s and a
   turn is on every bar. Every word, colour and picture is content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, ctx = () => SK.ctx(), FONT = 'Sofia Sans';
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.a }); SK.KIT.font = FONT;
  const BAR = 2.4, END = SK.LENGTH || 12, tall = H > W * 1.2;
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => { u = clamp(u); return u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2; };
  const spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(u * 8.2) * (1 - u));

  /* colours: five grounds, the stroke on each, and words that read on whatever a brand has */
  const best = (g, list) => list.reduce((a, b) => (SK.contrast(b, g) > SK.contrast(a, g) ? b : a));
  const words = (g) => { const c = best(g, [B.ink, B.paper]); return SK.contrast(c, g) >= 4.5 ? c : best(g, ['#111111', '#ffffff']); };
  const stroke = (g, want) => [want, B.b, B.c, B.a, B.paper, B.ink].find((c) => SK.contrast(c, g) >= 2) || best(g, ['#111111', '#ffffff']);
  const G = [B.a, B.b, B.c, B.ink, B.a], WORD = G.map(words), S = [B.b, B.a, B.paper, B.c, B.b].map((c, i) => stroke(G[i], c));

  /* the wire: a numeral is the direction its stroke heads in, along its length. A morph bends the wire */
  const N = 240, rad = Math.PI / 180;
  const arc = (r, a, b) => [r * Math.abs(b - a) * rad, a, b], go = (l, a) => [l, a, a];
  const make = (parts) => {
    const len = parts.reduce((s, p) => s + p[0], 0), th = [];
    for (let i = 0; i < N; i++) {
      let s = ((i + .5) / N) * len, k = 0; while (k < parts.length - 1 && s > parts[k][0]) s -= parts[k++][0];
      th.push(lerp(parts[k][1], parts[k][2], clamp(s / parts[k][0])) * rad);
    }
    return th;
  };
  const trace = (th) => { const p = [[0, 0]]; let x = 0, y = 0; for (const a of th) { x += Math.cos(a) / N; y += Math.sin(a) / N; p.push([x, y]); } return p; };
  const box = (p) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); } return [a, b, c, d]; };
  const THREE = make([arc(1, -62, 180), go(.34, 180), go(.42, 0), arc(1.16, 0, 238)]);
  const ONE = make([go(.36, -38), go(1.3, 90)]);
  const TWO = make([arc(1, -80, 124), go(2.05, 124), go(2.0, 0)]);
  const FLAT = make([go(1, 0)]);
  const L = tall ? { cx: 10, cy: -398, h: 750, sw: 222, tx: -452, ty: 138, tw: 850, th: 432, max: 168 } : { cx: -272, cy: 0, h: 690, nw: 496, sw: 158, tx: 40, ty: -400, tw: 464, th: 640, max: 128 };
  const hOf = (th) => { const b = box(trace(th)); return b[3] - b[1]; };

  /* words: the split into lines that lets them be largest, risen word by word out of their baselines */
  const wt = 850, width = (s, size, w = wt) => { const c = ctx(); c.save(); c.font = `${w} ${size}px "${FONT}"`; c.letterSpacing = `${-size * .018}px`; const m = c.measureText(s).width; c.restore(); return m; };
  const memo = {};
  function wrap(str, maxW, maxH, max, lh, w = wt) {
    const key = [str, maxW, maxH, max, w].join('|'); if (memo[key]) return memo[key];
    const ws = String(str).trim().split(/\s+/); let out = { size: 0, lines: [''] };
    const split = (n) => { // the split of ws into n lines with the least longest line
      let bst = null; const rec = (i, left, acc, mx) => {
        if (bst && mx >= bst.mx) return;
        if (left === 1) { const l = ws.slice(i).join(' '), m = Math.max(mx, width(l, 100, w)); if (!bst || m < bst.mx) bst = { mx: m, lines: [...acc, l] }; return; }
        for (let j = i + 1; j <= ws.length - left + 1; j++) { const l = ws.slice(i, j).join(' '); rec(j, left - 1, [...acc, l], Math.max(mx, width(l, 100, w))); }
      }; rec(0, n, [], 0); return bst;
    };
    for (let n = 1; n <= Math.min(6, ws.length); n++) { const b = split(n), s = Math.min(max, (maxW / b.mx) * 100, maxH / (n * lh)); if (s > out.size * (tall ? 1.04 : 1.12)) out = { size: s, lines: b.lines }; }
    return (memo[key] = out);
  }
  function type(str, x, y, size, t0, t1, col, o = {}) {
    const c = ctx(), t = SK.T; if (t < t0 || t > t1 + .6) return;
    c.save(); c.beginPath(); c.rect(x - size * .4, y - size * .98, W * 1.6, size * 1.25); c.clip();
    c.font = `${o.wt ?? wt} ${size}px "${FONT}"`; c.letterSpacing = `${-size * .018}px`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = col;
    let px = x; str.split(' ').forEach((s, i) => {
      const a = 1 - E.out(seg(t, t0 + i * .07, .55)), b = seg(t, t1 + i * .03, .26) ** 3;
      c.fillText(s, px, y + (o.down ? -1 : 1) * a * size * 1.28 - b * size * 1.4); px += c.measureText(s + ' ').width;
    });
    c.restore();
  }
  function block(str, t0, t1, col, icon) {
    const lh = 1.0, q = wrap(str, L.tw, L.th, L.max, lh), tot = q.lines.length * q.size * lh, y0 = tall ? L.ty : -tot / 2 + (icon ? 78 : 0);
    q.lines.forEach((l, i) => type(l, L.tx, y0 + (i + .8) * q.size * lh, q.size, t0 + i * .07, t1 + i * .03, col));
    return y0;
  }

  /* the new ground comes over as a sheet with a bowed edge, each time from another side */
  const SIDE = [null, 'b', 'l', 't', 'r'];
  function sheet(side, p) {
    const c = ctx(), bow = Math.sin(Math.PI * p) * .3, X = W / 2 + 6, Y = H / 2 + 6, v = side === 'b' || side === 't';
    const R = v ? Y : X, Q = v ? X : Y, e = R - p * (2 * R + bow * 2 * R), f = side === 'l' || side === 't' ? -1 : 1, P = (a, b) => (v ? [b, f * a] : [f * a, b]);
    c.beginPath(); c.moveTo(...P(R + 4, -Q)); c.lineTo(...P(e + bow * 2 * R, -Q)); c.quadraticCurveTo(...P(e - bow * R, 0), ...P(e + bow * 2 * R, Q)); c.lineTo(...P(R + 4, Q)); c.closePath();
  }
  const FORM = [THREE, ONE, TWO, THREE, FLAT], HT = FORM.map((f, i) => (i === 4 ? 0 : hOf(f)));
  const EX = tall ? -452 : -450;
  const own = !!(D.logo && D.name_in_logo), hasPic = !!(D.photo || D.logo);
  const nameBox = tall ? { w: 880, h: hasPic ? 400 : 640, max: hasPic ? 210 : 300 } : { w: 900, h: hasPic ? 190 : 430, max: hasPic ? 130 : 220 }, nameOf = () => (D.name && !own ? wrap(D.name, nameBox.w, nameBox.h, nameBox.max, .95) : null);
  const EY = tall ? (hasPic ? 130 : 60) : (hasPic ? 150 : 120);
  function wire(t) {
    let i = 0; while (i < 4 && t >= (i + 1) * BAR - .16) i++;
    const raw = i ? seg(t, i * BAR - .16, i === 4 ? 1.05 : .98) : 1, prev = FORM[Math.max(0, i - 1)], now = FORM[i];
    const th = now.map((a, k) => { const u = k / N, d = .26; const e = spring(clamp(raw * (1 + d) - u * d)); return lerp(prev[k], a, e) + Math.sin(t * 2.6 + u * 5) * .012 * (i === 4 ? 0 : 1); });
    const p = trace(th), e = io(clamp(raw * 1.25)), b = box(p);
    const q = nameOf(), lw = clamp(Math.max(q ? Math.max(...q.lines.map((l) => width(l, q.size))) : 0, tall ? 480 : 420), 0, nameBox.w);
    const at = (k) => (k === 4 ? { s: lw, x: EX + lw / 2, y: EY, w: tall ? 34 : 22 } : { s: L.h / HT[k], x: L.cx + (k === 1 ? L.h * .1 : 0), y: L.cy, w: L.sw });
    const A = at(Math.max(0, i - 1)), Z = at(i), x = lerp(A.x, Z.x, e), y = lerp(A.y, Z.y, e);
    const beat = (t % (BAR / 4)) / (BAR / 4), w = lerp(A.w, Z.w, i === 4 ? E.out(clamp(raw * 1.3)) : e) * (1 + (i === 4 ? .1 : .022) * Math.exp(-beat * 6)) * (1 - .16 * Math.sin(Math.PI * clamp(raw)) * (i > 0 && i < 4));
    const bw = b[2] - b[0], bh = b[3] - b[1];
    const full = W * .9 - w, s = i < 4 ? Math.min(L.h / bh, ((L.nw || full + w) - w) / bw) : Math.min(lerp(Math.min(A.s, full / bw), Z.s, e), full / bw);
    const sy = i < 4 ? Math.min(L.h / bh, s * 1.25) : s * lerp(Math.min(1.25, A.s / s), 1, e);
    const mx = Math.max(0, W / 2 - 36 - w / 2 - (bw * s) / 2), X = i === 4 ? clamp(x, -mx, mx) : x;
    return { i, raw, w, p: p.map(([a, c]) => [X + (a - (b[0] + b[2]) / 2) * s, y + (c - (b[1] + b[3]) / 2) * sy]) };
  }
  function draw1(w, col, u = 1, wd = w.w) {
    const c = ctx(), n = Math.max(1, Math.round((w.p.length - 1) * u));
    c.save(); c.lineJoin = c.lineCap = 'round'; c.lineWidth = wd; c.strokeStyle = col; c.beginPath(); w.p.slice(0, n + 1).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore();
  }
  const ICON = [null, [-.36, .17, .14], [-.25, .04, .08], [-.475, 0, .085]];
  const TIPS = (D.tips || []).slice(0, 3);
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx(), w = wire(t), i = w.i, fill = (f) => { c.fillStyle = f; c.fillRect(-W, -H, 2 * W, 2 * H); };
      const page = (k) => { fill(G[k]); draw1(w, S[k]); };
      const p = i ? io(seg(t, i * BAR - .16, .62)) : 1;
      if (p < 1) { page(i - 1); c.save(); sheet(SIDE[i], p); c.clip(); page(i); c.restore(); } else page(i);
      // a fine line runs the length of the numeral while its tip is up: the time left to read it
      if (i < 4) { const u = io(1) * seg(t, i * BAR + (i ? .75 : .15), i ? 1.35 : 1.7); if (u > 0) draw1(w, G[i], u, w.w * .075); }
      block(D.hook, -1.5, BAR - .42, WORD[0]);
      TIPS.forEach((tip, k) => {
        const n = k + 1, T = n * BAR; const top = block(tip.text, T + .16, T + BAR - .4, WORD[n], tip.icon);
        const a = spring(seg(t, T + .5, .7)), b = 1 - E.out(seg(t, T + BAR - .4, .25)), [dx, dy, rr] = ICON[n], r = tall ? rr : .085;
        if (tip.icon && a > 0 && t < T + BAR) { const y = tall ? L.cy + dy * L.h : top - 78, x = tall ? L.cx + dx * L.h : L.tx + r * L.h; SK.icon(tip.icon, x, y, r * L.h, { col: WORD[n], s: Math.max(.001, a * b), rot: (1 - a) * -.6 + Math.sin(t * 2.6) * .04, w: r * L.h * .17 }); }
      });
      if (i === 4) {
        const T = 4 * BAR, col = WORD[4], far = END + 1;
        let top = EY - (tall ? 52 : 36);
        if (nameOf()) { const q = nameOf(); top -= q.size * (/[gjpqy,ущрцф]/.test(q.lines[q.lines.length - 1]) ? .2 : .02); q.lines.forEach((l, k) => type(l, EX, top - (q.lines.length - 1 - k) * q.size * .95, q.size, T + .42 + k * .1, far, col)); top -= q.lines.length * q.size * .95; }
        if (hasPic) {
          const a = E.out(seg(t, T + .62, .6)), sz = (tall ? 340 : 230) * (own ? 1.5 : 1), y = top - (tall ? 70 : 46) - sz / 2;
          SK.alpha(a, () => {
            const yy = y + (1 - a) * 50;
            if (D.photo && SK.IMG[D.photo]) { const im = SK.IMG[D.photo], f = D.photo_focus || [.5, .35], s = sz / Math.min(im.width, im.height), dx = clamp(f[0] * im.width * s, sz / 2, im.width * s - sz / 2), dy = clamp(f[1] * im.height * s, sz / 2, im.height * s - sz / 2); c.save(); SK.rrPath(EX, yy - sz / 2, sz, sz, sz * .16); c.clip(); c.drawImage(im, EX + sz / 2 - dx, yy - dy, im.width * s, im.height * s); c.restore(); }
            else if (D.logo && SK.IMG[D.logo]) { // flat and still on its own panel
              const im = SK.IMG[D.logo], mw = tall ? 620 : 520, mh = sz * .72, s = Math.min(mw / im.width, mh / im.height), lw = im.width * s, lh = im.height * s, pad = sz * .14; SK.rrPath(EX, yy + sz / 2 - lh - 2 * pad, lw + 2 * pad, lh + 2 * pad, 28); c.fillStyle = D.logo_ground || '#ffffff'; c.fill(); SK.image(D.logo, EX + pad + lw / 2, yy + sz / 2 - pad - lh / 2, lw, lh);
            }
          });
        }
        let y = EY + (tall ? 40 : 28);
        [[D.role, tall ? 78 : 58, 560], [D.follow, tall ? 112 : 80, 850]].forEach(([s, size, ww], k) => {
          if (!s) return; const q = wrap(s, tall ? 860 : 900, size * 2.2, size, 1.06, ww);
          q.lines.forEach((l) => { y += q.size * 1.06; type(l, EX, y - q.size * .2, q.size, T + .6 + k * .3, far, col, { wt: ww, down: true }); }); y += size * .3;
        });
      }
    },
    sound: {
      score() { // a light pluck on 100 bpm: one bar a page
        const ch = [['C2', 'E4+G4+B4'], ['A1', 'E4+G4+C5'], ['F2', 'E4+A4+C5'], ['G2', 'D4+F4+B4'], ['C2', 'E4+G4+B4+D5']], k = [], b = [], m = [];
        ch.forEach(([r, v], i) => { const s = i * 4; k.push(`${s} ${v} .5`, `${s + 1.5} ${v} .3`, `${s + 2.5} ${v} .5`); b.push(`${s} ${r} .9`, `${s + 1.5} ${r} .4`, `${s + 2.5} ${r} .5`, `${s + 3.5} ${r} .4`); });
        ['G5 E5 B5 G5', 'A5 C6 E6 C6', 'C6 A5 F5 A5', 'B5 D6 G6 D6', 'E6 D6 B5 C6'].forEach((l, i) => l.split(' ').forEach((n, j) => m.push(`${i * 4 + j + (j ? .5 : 0)} ${n} .4`)));
        return { bpm: 100, drum_gain: .45, events: [{ inst: 'electric_piano_1', vel: .4, notes: k.join('; ') }, { inst: 'electric_bass_finger', vel: .6, notes: b.join('; ') }, { inst: 'marimba', vel: .42, notes: m.join('; ') }, { type: 'drums', from: 0, bars: 5, kit: { kick: 'o.....o.o.......', shaker: 'o.o.o.o.o.o.o.o.' }, vel: .5 }] };
      },
      sfx() { const o = []; [1, 2, 3, 4].forEach((i) => { o.push({ t: i * BAR - .14, fx: 'whoosh', db: -23, args: { sec: .5, f0: 260, f1: 1700 } }, { t: i * BAR + .3, fx: i < 4 ? 'boing' : 'zip', db: -29 }); if (i < 4) o.push({ t: i * BAR + .55, fx: 'pop', db: -23 }); }); o.push({ t: 4 * BAR + .62, fx: 'chime', db: -27 }); return o; },
    },
  });
})();
