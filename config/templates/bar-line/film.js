/* A bar or fine dining ad, one scene: one gold line that never lifts. Along one table it draws a candle,
   a glass that fills and one more thing, then is pulled straight and becomes the rule the name stands on.
   100 bpm: the turns are on 2.4, 4.8 and 7.2 s. Words, colours and shapes are content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, TAU = Math.PI * 2;
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.ground }); SK.KIT.font = 'Playfair Display';
  const BAR = 2.4, END = SK.LENGTH || 10, tall = H > W * 1.2, ctx = () => SK.ctx();
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const soft = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
  // ---- colours that always read: the grounds may be any deep colour, the line and the words answer it
  const G = [B.ground, B.ground2 || SK.mix(B.ground, B.pour, .42), B.ground3 || B.ground].map((g) => { let d = g; for (let k = 0; k < 12 && SK.contrast('#ffffff', d) > 14; k++) d = SK.mix(d, B.line || '#e9b959', .035); return d; }); // a near-black brand still reads on a phone
  const worst = (c) => Math.min(...G.map((g) => SK.contrast(c, g)));
  const DARK = worst('#fff4e0') > 4; // a light ground has no glow
  const lift = (c, min) => { let k = 0, d = c; while (worst(d) < min && k < 1) { k += .06; d = SK.mix(c, DARK ? '#fff3d6' : '#22140c', k); } return d; };
  const LINE = lift(B.line || '#e9b959', 5.2), WORD = lift(B.paper || '#fff4e0', 7), HOT = SK.mix(LINE, '#fff8e2', DARK ? .62 : 0), GLOW = B.glow || '#ffb347';
  const POUR = B.pour || '#b3273f', CREAM = SK.contrast(B.paper || '#fff4e0', '#ffffff') < 2 ? B.paper || '#fff4e0' : '#fff4e0';
  const see = (c) => (worst(c) < 1.5 ? SK.mix(c, '#ffd9b0', .38) : c), WINE = see(POUR), FOOD = see(B.food || '#f2cf93');

  // ---- paths: M/L/C as in SVG, R = a spline through the points that follow, E cx cy rx ry a0 a1 = an arc
  function path(src, k) {
    const tk = src.match(/[A-Za-z]|-?\d*\.?\d+/g), out = []; let i = 0, x = 0, y = 0;
    const num = () => +tk[i++], put = (a, b) => { x = a; y = b; out.push([a * k, b * k]); }, more = () => i < tk.length && !/[A-Za-z]/.test(tk[i]);
    while (i < tk.length) {
      const c = tk[i++];
      if (c === 'M' || c === 'L') while (more()) {
        const a = num(), b = num(); if (c === 'M' || !out.length) { put(a, b); continue; }
        const x0 = x, y0 = y, n = Math.max(2, Math.ceil(Math.hypot(a - x0, b - y0) / 7)); for (let j = 1; j <= n; j++) put(lerp(x0, a, j / n), lerp(y0, b, j / n));
      } else if (c === 'C') while (more()) {
        const p = [x, y, num(), num(), num(), num(), num(), num()];
        for (let j = 1; j <= 44; j++) { const u = j / 44, v = 1 - u, f = (o) => v * v * v * p[o] + 3 * v * v * u * p[o + 2] + 3 * v * u * u * p[o + 4] + u * u * u * p[o + 6]; put(f(0), f(1)); }
      } else if (c === 'R') {
        const P = [[x, y]]; while (more()) P.push([num(), num()]);
        for (let j = 0; j < P.length - 1; j++) {
          const a = P[j - 1] || P[j], b = P[j], d = P[j + 1], e = P[j + 2] || d;
          for (let q = 1; q <= 26; q++) { const u = q / 26, f = (o) => .5 * (2 * b[o] + (d[o] - a[o]) * u + (2 * a[o] - 5 * b[o] + 4 * d[o] - e[o]) * u * u + (3 * b[o] - a[o] - 3 * d[o] + e[o]) * u ** 3); put(f(0), f(1)); }
        }
      } else if (c === 'E') { const [cx, cy, rx, ry, a0, a1] = [num(), num(), num(), num(), num(), num()], n = Math.ceil(Math.abs(a1 - a0) * 16); for (let j = 1; j <= n; j++) { const a = lerp(a0, a1, j / n); put(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); } }
    }
    return out;
  }
  // ---- the things the line draws: on the table (y = 0), up to 1000 high; fills = flat colour that rises in
  function stem(rim, belly, top, bot, straight, extra = '') { // a stemmed glass: foot, stem, bowl, rim and down again
    const my = lerp(top, bot, .45), q = rim + (belly - rim) * .3;
    const up = straight ? `L ${-rim} ${top}` : `C -60 ${bot - 40} ${-belly} ${bot - 60} ${-belly} ${my} C ${-belly} ${lerp(my, top, .5)} ${-q} ${top + 60} ${-rim} ${top}`;
    const down = straight ? `L 13 ${bot}` : `C ${q} ${top + 60} ${belly} ${lerp(my, top, .5)} ${belly} ${my} C ${belly} ${bot - 60} 60 ${bot - 40} 13 ${bot}`;
    return { line: `M -300 0 L -190 0 C -80 -6 -14 -26 -13 -120 L -13 ${bot} ${up} E 0 ${top} ${rim} ${rim * .13} 3.1416 -6.2832 ${extra} ${down} L 13 -120 C 14 -26 80 -6 190 0 L 300 0`,
      fills: [{ d: `M -13 ${bot} ${up} L ${rim} ${top} ${down}`, c: WINE, lv: top + (bot - top) * .28, top: true }] };
  }
  // a plate: the table runs on into its rim and out again; what is on it starts and ends at the rim's left
  const plate = (inner) => `M -640 0 L 0 0 E 0 -115 520 115 1.5708 -3.1416 ${inner} E 0 -115 520 115 -3.1416 -4.7124 L 640 0`;
  const FISH = 'R -380 -272 -320 -330 -240 -396 -110 -500 60 -548 220 -520 340 -440 396 -340', JAW = 'C 400 -318 376 -312 350 -318 C 362 -300 340 -272 300 -258', TAIL = 'R 120 -196 -40 -190 -160 -250 -240 -340 -330 -420 -440 -510 C -396 -430 -400 -320 -452 -230';
  const STEAK = 'R -330 -120 -120 -100 160 -110 360 -150 420 -260 400 -390 300 -470 140 -450 10 -400 -120 -440 -290 -420 -400 -310 -400 -170', MEAT = 'R -273 -160 -97 -146 138 -153 306 -182 357 -264 340 -360 256 -419 122 -404 12 -368 -97 -397 -240 -382 -332 -301 -332 -197', BONE = 'L 40 -205 L 70 -275 L -20 -335 L 30 -352 L 100 -300 L 210 -385 L 240 -350 L 130 -275 L 96 -205 L 40 -205';
  const SHELL = 'R -320 -270 -180 -380 0 -450 150 -500 240 -455 310 -505 370 -430 440 -420 430 -330 480 -270 410 -210 400 -140 270 -145 180 -100 -60 -104 -280 -116 -420 -150', BED = 'R -240 -260 -100 -335 80 -385 250 -375 340 -290 300 -190 120 -155 -120 -145 -330 -165', MEAT2 = 'R -60 -250 60 -310 190 -310 260 -250 200 -200 60 -190 -60 -200 -150 -190';
  const PIECES = {
    candle: { line: 'M -340 0 C -250 0 -290 -92 -222 -92 L -112 -92 C -118 -230 -104 -420 -108 -540 C -108 -588 0 -570 2 -596 C 4 -618 -4 -640 0 -664 C -160 -676 -120 -836 6 -1000 C 96 -850 160 -684 0 -664 C -6 -640 4 -618 2 -596 C 20 -570 108 -590 108 -540 C 108 -500 92 -470 96 -420 C 100 -380 124 -384 120 -420 C 117 -450 108 -440 110 -380 L 112 -92 L 222 -92 C 300 -170 392 -110 350 -54 C 310 -10 246 -44 236 -84 C 230 -30 190 0 130 0 L 340 0',
      fills: [{ d: 'M -112 -92 C -118 -230 -104 -420 -108 -540 C -80 -590 80 -590 108 -540 L 112 -92', c: CREAM, a: .2 }, { d: 'M 0 -664 C -160 -676 -120 -836 6 -1000 C 96 -850 160 -684 0 -664', c: GLOW, flame: 1 }, { d: 'M 0 -668 C -70 -680 -52 -760 4 -840 C 46 -764 70 -684 0 -668', c: SK.mix(GLOW, '#fffbe8', .72), flame: 1 }] },
    wine: { line: 'M -380 0 L -190 0 C -150 0 -150 -10 -150 -50 L -150 -560 C -150 -680 -54 -690 -54 -800 L -54 -930 C -70 -934 -70 -1000 -54 -1000 L 54 -1000 C 70 -1000 70 -934 54 -930 L -50 -930 L 54 -930 L 54 -800 C 54 -690 150 -680 150 -560 L 150 -190 L -150 -190 L -150 -450 L 150 -450 L 150 -50 C 150 -10 150 0 190 0 L 380 0',
      fills: [{ d: 'M -150 -6 L -150 -560 C -150 -680 -54 -690 -54 -800 L 54 -800 C 54 -690 150 -680 150 -560 L 150 -6', c: WINE }, { d: 'M -150 -190 L 150 -190 L 150 -450 L -150 -450', c: CREAM }] },
    cocktail: stem(330, 330, -900, -430, true, 'L 250 -876 L 80 -760 C 40 -850 -90 -800 -62 -700 C -40 -620 90 -640 92 -726 C 92 -744 86 -754 80 -760 L 270 -896 L 330 -900'),

    fish: { line: plate(`C -520 -190 -490 -200 -452 -230 ${FISH} ${JAW} C 180 -300 176 -420 236 -512 C 150 -430 160 -290 250 -240 ${TAIL} C -480 -170 -520 -170 -520 -115`),
      fills: [{ d: `M -452 -230 ${FISH} ${JAW} L 250 -240 ${TAIL}`, c: WINE }, { d: 'M 322 -418 E 300 -418 22 22 0 6.28', c: CREAM }] },
    steak: { line: plate(`C -520 -150 -460 -190 -400 -170 ${STEAK} C -380 -180 -350 -200 -332 -197 ${MEAT} C -250 -120 -100 -190 40 -205 ${BONE} C -120 -160 -300 -110 -420 -112 C -490 -118 -520 -130 -520 -115`),
      fills: [{ d: `M -400 -170 ${STEAK}`, c: CREAM }, { d: `M -332 -197 ${MEAT}`, c: WINE }, { d: `M 40 -205 ${BONE}`, c: CREAM }] },
    pasta: { line: plate('C -480 -150 -330 -60 -300 -150 C -330 -250 300 -250 296 -160 C 290 -80 -300 -110 -290 -220 C -260 -320 280 -310 270 -230 C 250 -150 -260 -180 -250 -290 C -220 -380 230 -370 222 -300 C 204 -220 -200 -250 -190 -350 C -160 -430 180 -420 168 -360 C 150 -300 -130 -310 -116 -400 C -96 -450 100 -450 92 -400 C 84 -370 0 -360 -64 -420 L -64 -520 C -60 -600 -14 -590 -16 -640 L -24 -960 C -22 -1010 26 -1010 24 -960 L 18 -640 C 16 -590 62 -600 64 -520 L 64 -430 L 64 -520 L 22 -520 L 22 -430 L 22 -520 L -20 -520 L -20 -430 C -60 -360 -220 -360 -320 -260 C -400 -180 -420 -120 -470 -120 C -500 -120 -520 -124 -520 -115'),
      fills: [{ d: 'M -300 -150 C -310 -260 -260 -300 -210 -360 C -170 -430 -80 -440 0 -440 C 90 -440 200 -400 220 -320 C 280 -260 310 -200 296 -160 C 270 -90 -270 -90 -300 -150', c: SK.mix(FOOD, G[2], .6) }] },
    oyster: { line: plate(`C -520 -150 -470 -150 -420 -150 ${SHELL} C -390 -160 -370 -170 -330 -165 ${BED} C -260 -175 -200 -190 -150 -190 ${MEAT2} C -240 -180 -400 -130 -520 -115`),
      fills: [{ d: `M -420 -150 ${SHELL}`, c: SK.mix(FOOD, G[2], .55) }, { d: `M -330 -165 ${BED}`, c: CREAM }, { d: `M -150 -190 ${MEAT2}`, c: SK.mix(FOOD, G[2], .22) }, { d: 'M 226 -268 E 186 -268 40 38 0 6.28', c: '#ffffff' }] },
    cake: { line: plate('C -520 -150 -420 -104 -360 -104 L -360 -390 L 280 -470 C 250 -530 160 -590 110 -588 C 180 -610 180 -712 100 -716 C 20 -720 10 -640 60 -590 C -60 -570 -260 -480 -360 -390 L -360 -290 C -200 -290 120 -330 280 -340 L 280 -230 C 120 -220 -200 -190 -360 -200 L -360 -104 L 280 -104 L 280 -470 L 280 -104 L -360 -104 C -420 -104 -520 -90 -520 -115'),
      fills: [{ d: 'M -360 -104 L -360 -390 L 280 -470 L 280 -104', c: FOOD, dim: 1 }, { d: 'M -360 -200 C -200 -190 120 -220 280 -230 L 280 -340 C 120 -330 -200 -290 -360 -290', c: WINE }, { d: 'M -360 -390 C -260 -480 -60 -570 60 -590 L 110 -588 C 160 -590 250 -530 280 -470', c: CREAM, dim: 1 }, { d: 'M 60 -590 C 10 -640 20 -720 100 -716 C 180 -712 180 -610 110 -588', c: WINE }] },
  };
  PIECES.cocktail.fills.push({ d: 'M 80 -760 C 40 -850 -90 -800 -62 -700 C -40 -620 90 -640 92 -726 C 92 -744 86 -754 80 -760', c: '#75803a' });
  const GLASS = { wine: () => stem(205, 255, -985, -390), coupe: () => stem(330, 330, -860, -520), flute: () => stem(118, 132, -1000, -330), martini: () => stem(330, 330, -900, -430, true),
    tumbler: () => ({ line: 'M -420 0 L -200 0 C -186 0 -190 -20 -196 -60 L -240 -560 E 0 -560 240 34 3.1416 -6.2832 L 196 -60 C 190 -20 186 0 200 0 L 420 0', fills: [{ d: 'M -196 -30 L -240 -560 L 240 -560 L 196 -30', c: WINE, lv: -330, top: true }] }) };
  const pieceKey = PIECES[D.piece] && D.piece !== 'candle' ? D.piece : 'wine';
  const THREE = [PIECES.candle, (GLASS[D.glass] || GLASS.wine)(), PIECES[pieceKey]];
  // ---- one table, one line through all three
  const P = W * (tall ? 1.25 : 1.1), TY = tall ? 540 : 410, stemmed = pieceKey === 'wine' || pieceKey === 'cocktail' || pieceKey === 'pasta';
  const KS = (i) => (tall ? .92 : .66) * (i === 2 && !stemmed ? (tall ? 1.02 : 1.18) : i === 1 && D.glass === 'tumbler' ? 1.25 : 1);
  let pts = [];
  const spans = THREE.map((o, i) => {
    const q = path(o.line, KS(i)).map(([x, y]) => [x + i * P, y]), last = pts[pts.length - 1], a = last || [q[0][0] - P, 0], n = Math.max(2, Math.ceil(Math.abs(q[0][0] - a[0]) / 7));
    if (q[0][0] > a[0]) for (let j = last ? 1 : 0; j < n; j++) { const u = j / n; pts.push([lerp(a[0], q[0][0], u), Math.sin(u * TAU) * 3]); }
    const at = pts.length; pts.push(...q); return [at, pts.length - 1];
  });
  { const e = pts[pts.length - 1]; for (let j = 1; j < 110; j++) pts.push([e[0] + j * 8, 0]); }
  // even steps along the line, so the hand's weight and speed are read off one ruler
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const STEP = 5, N = Math.floor(len[len.length - 1] / STEP), Q = [];
  for (let i = 0, j = 0; i <= N; i++) { const s = i * STEP; while (j < len.length - 2 && len[j + 1] < s) j++; const u = (s - len[j]) / (len[j + 1] - len[j] || 1); Q.push([lerp(pts[j][0], pts[j + 1][0], u), lerp(pts[j][1], pts[j + 1][1], u)]); }
  const iA = spans.map((s) => Math.round(len[s[0]] / STEP)), iB = spans.map((s) => Math.round(len[s[1]] / STEP));
  // weight: thick where a hand presses (down and across), thin on the way up and through tight turns
  const blur = (v, r) => { const o = [], pre = [0]; v.forEach((x, i) => pre.push(pre[i] + x)); for (let i = 0; i < v.length; i++) { const a = Math.max(0, i - r), b = Math.min(v.length, i + r + 1); o.push((pre[b] - pre[a]) / (b - a)); } return o; };
  const ang = Q.map((p, i) => { const a = Q[Math.max(0, i - 2)], b = Q[Math.min(N, i + 2)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); });
  const turn = ang.map((a, i) => { const b = ang[Math.min(N, i + 6)], d = Math.abs(b - a); return d > Math.PI ? TAU - d : d; });
  const slow = blur(turn, 14), wt = blur(blur(ang.map((a, i) => .62 + .62 * Math.max(0, Math.sin(a + .45)) + .12 * Math.sin(i * .021) + .1 * Math.sin(i * .0083 + 2)), 9), 9);
  // speed: the pen eases into every bend; time runs along a "cost" ruler, not along the length
  const cost = [0]; for (let i = 1; i <= N; i++) cost.push(cost[i - 1] + 1 + 5 * Math.min(1, slow[i] * 1.6));
  const keys = [[-2.6, 0], [-1.7, iA[0]], [1.2, iB[0]], [BAR - .1, iA[1]], [BAR + 1.5, iB[1]], [2 * BAR - .1, iA[2]], [2 * BAR + 1.65, iB[2]], [2 * BAR + 2.15, N]].map(([t, i]) => [t, cost[i]]);
  const mk = keys.map((k, i) => { if (!i || i === keys.length - 1) return 0; const a = (k[1] - keys[i - 1][1]) / (k[0] - keys[i - 1][0]), b = (keys[i + 1][1] - k[1]) / (keys[i + 1][0] - k[0]); return (2 * a * b) / (a + b || 1); });
  function headAt(t) { // a monotone curve through the keys, then cost -> index
    if (t <= keys[0][0]) return 0; if (t >= keys[keys.length - 1][0]) return N;
    let k = 0; while (keys[k + 1][0] < t) k++; const h = keys[k + 1][0] - keys[k][0], u = (t - keys[k][0]) / h, a = keys[k][1], b = keys[k + 1][1];
    const c = (2 * u ** 3 - 3 * u * u + 1) * a + (u ** 3 - 2 * u * u + u) * h * mk[k] + (-2 * u ** 3 + 3 * u * u) * b + (u ** 3 - u * u) * h * mk[k + 1];
    let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cost[m] <= c) lo = m; else hi = m; } return lo + (c - cost[lo]) / (cost[hi] - cost[lo] || 1);
  }
  const camX = (t) => P * (io(seg(t, BAR - .42, 1.05)) + io(seg(t, 2 * BAR - .42, 1.05))) + (seg(t, 0, 7) - .5) * 24;
  const WT = tall ? 14 : 9.5, ZP = 3 * BAR, RX = 400, RY = tall ? 110 : 90; // ZP: the pull; RX, RY: the rule

  // ---- type that rises out of its own baseline, in a slow italic
  function type(str, x, y, size, t0, t1, col, o = {}) {
    const c = ctx(), t = SK.T; if (!str || t < t0 || t > t1 + .7) return;
    c.save(); c.font = `${o.it === false ? '' : 'italic '}${o.wt ?? 500} ${size}px "${o.font || 'Playfair Display'}"`; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    const ls = size * (o.ls ?? -.012), ch = [...str], at = ch.map((_, i) => c.measureText(ch.slice(0, i).join('')).width + i * ls), tot = c.measureText(str).width + (ch.length - 1) * ls, st = Math.min(.034, .42 / ch.length);
    c.beginPath(); c.rect(x - tot / 2 - size, y - size * 1.1, tot + 2 * size, size * 1.4); c.clip(); c.fillStyle = col;
    ch.forEach((s, i) => { const a = 1 - E.out(seg(t, t0 + i * st, .75)), b = seg(t, t1 + i * st * .4, .36) ** 3; c.fillText(s, x - tot / 2 + at[i], y + a * size * 1.4 - b * size * 1.45); });
    c.restore();
  }
  const fitF = (s, max, size, o = {}) => Math.min(size, SK.fit(s, max, { size, font: o.font || 'Playfair Display', wt: o.wt || 500, italic: o.it !== false }) * .97);
  /** one phrase, or two lines when it would come out small */
  function broken(str, max, size, min, o) {
    const w = String(str).split(' '); let l = [String(str)], s = fitF(l[0], max, size, o), d = 1e9;
    if (s < min && w.length > 1) { for (let k = 1; k < w.length; k++) { const a = w.slice(0, k).join(' '), b = w.slice(k).join(' '), m = Math.max(a.length, b.length); if (m < d) { d = m; l = [a, b]; } } s = Math.min(...l.map((q) => fitF(q, max, size, o))); }
    return { l, s };
  }
  let LN = null, LS = 0;
  const ready = () => { if (LN) return; LN = (D.lines || []).slice(0, 3).map((s) => broken(s, W * .84, tall ? 196 : 150, tall ? 124 : 96)); LS = Math.min(...LN.map((q) => (q.l.length > 1 && !tall ? Math.min(q.s, 96) : q.s))); }; // the three lines share one size
  const flick = (t, y) => Math.sin(t * 7.1 + y * .006) * .6 + Math.sin(t * 11.7 + y * .011) * .4;
  /** the flame leans and breathes: anything above the wick on the first object */
  function sway(x, y, t) { const k = KS(0), v = clamp((-y - 664 * k) / (336 * k)); return v > 0 && Math.abs(x) < 220 * k ? [x * (1 + .05 * Math.sin(t * 9)) + flick(t, y) * 26 * k * v * v, y + v * 14 * k * Math.sin(t * 8.3)] : [x, y]; }
  function stroke(get, n0, n1, w, tA, tB, flat = 0) {
    const c = ctx(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = n0; i < n1; i += 3) {
      const j = Math.min(n1, i + 3), k = Math.min(1, (i - n0 + 1) / tA, .28 + (.72 * (n1 - i)) / tB), hot = clamp(1 - (n1 - i) / 110); c.beginPath();
      for (let q = i; q <= j; q++) { const p = get(q); if (q === i) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); }
      c.lineWidth = Math.max(1.5, w * lerp(wt[i], 1, flat) * Math.max(.2, k)); c.strokeStyle = hot > .02 ? SK.mix(LINE, HOT, hot) : LINE; c.stroke();
    }
  }
  const rgb = [1, 3, 5].map((i) => parseInt(GLOW.slice(i, i + 2), 16)).join(',');
  function glow(x, y, r, a, wide) {
    if (!DARK || a <= 0) return; const c = ctx(); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r);
    (wide ? [[0, .27], [.2, .22], [.45, .12], [.7, .04], [1, 0]] : [[0, .5], [.12, .3], [.35, .13], [.65, .04], [1, 0]]).forEach(([s, v]) => g.addColorStop(s, `rgba(${rgb},${v * a})`)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
  }
  /** a flat colour that rises into its shape like a drink being poured, and drains the same way */
  const FP = THREE.map((o, i) => o.fills.map((f) => { const p = path(f.d, KS(i)), ys = p.map((q) => q[1]), xs = p.map((q) => q[0]); return { ...f, p, b: Math.max(...ys), tp: Math.min(...ys), x0: Math.min(...xs), x1: Math.max(...xs) }; }));
  function fill(f, u, t, i, out) {
    if (u <= 0 || out >= 1) return; const c = ctx(), k = KS(i), top = f.lv != null ? f.lv * k : f.tp - 24, x0 = f.x0 - 60, x1 = f.x1 + 60, bot = f.b;
    const lv = lerp(lerp(bot + 20, top, u), bot + 30, io(out)), amp = (tall ? 15 : 10) * (Math.sin(Math.PI * u) + (f.top ? 1.1 * Math.exp(-1.7 * Math.max(0, t - BAR - 1.5)) * seg(u, .6, .4) + .12 : 0));
    c.save(); c.globalAlpha *= f.a ?? (f.dim ? .9 : 1); c.beginPath(); f.p.forEach((p, n) => { const [x, y] = f.flame ? sway(p[0], p[1], t) : p; if (n) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); c.clip();
    const wave = (o) => { c.beginPath(); c.moveTo(x0, bot + 40); for (let n = 0; n <= 40; n++) { const x = lerp(x0, x1, n / 40); c.lineTo(x, lv + o + amp * Math.sin(x * .016 + t * 6.5 + o * .05)); } c.lineTo(x1, bot + 40); c.closePath(); };
    if (f.top) { wave(-20 * k); c.fillStyle = SK.mix(f.c, '#ffffff', .24); c.fill(); }
    wave(0); c.fillStyle = f.c; c.fill();
    c.restore();
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      ready();
      const c = ctx(), X = camX(t), end = t > ZP - .5, ten = seg(t, ZP - .5, .66) ** 2.6, after = Math.max(0, t - ZP - .16), kk = KS(0);
      // the grounds: one table, three rooms; their edges pass with the camera
      c.fillStyle = G[0]; c.fillRect(-W, -H, 2 * W, 2 * H);
      [1, 2].forEach((i) => {
        const x = (i - .5) * P - X; if (x > W) return; const b = 150 * Math.sin(clamp((x + W / 2) / W) * Math.PI);
        c.beginPath(); c.moveTo(x + b, -H); c.quadraticCurveTo(x - 2 * b, 0, x + b, H); c.lineTo(4 * W, H); c.lineTo(4 * W, -H); c.closePath(); c.fillStyle = G[i]; c.fill();
      });
      const sx = -X, sy = lerp(TY - (stemmed ? 0 : tall ? 170 : 45) * io(seg(t, 2 * BAR - .42, 1.05)), RY, io(seg(t, ZP - .42, .78)));
      const n1 = Math.max(2, Math.floor(headAt(t))), hd = Q[Math.min(N, n1)], ph = sway(hd[0], hd[1], t), pen = 1 - soft(seg(t, 2 * BAR + 1.75, .4));
      // light: the flame's own, and the one that follows the pen
      if (X < P) glow(sx, TY - 780 * kk, (tall ? 1150 : 820) * (1 + .06 * flick(t, 0)), .55 + .4 * soft(seg(t, 0, .9)));
      [1, 2].forEach((i) => glow(i * P - X, sy - 400 * kk, tall ? 900 : 640, .55 * soft(seg(t, i * BAR - .2, 1.0)) * (i === 2 ? 1 - ten : 1), true));
      c.save(); c.translate(sx, sy);
      THREE.forEach((o, i) => {
        if (Math.abs(i * P - X) > W * 1.2) return;
        c.save(); c.translate(i * P, 0); const out = i === 2 ? seg(t, ZP - .6, .4) : 0;
        FP[i].forEach((f, n) => {
          if (i === 2 && out > 0) { c.save(); }
          const t0 = i === 0 ? (f.flame ? -.75 + n * .1 : .35) : i * BAR + (i === 1 ? .95 : 1.0) + n * .09, s = seg(t, t0, i === 1 ? 1.2 : .5);
          fill(f, i === 1 ? (E.out(s) + soft(s)) / 2 : soft(s), t, i, out); if (i === 2 && out > 0) c.restore();
        });
        c.restore();
      });
      // the line itself
      let i0 = 0; { const lo = X - W * .5 - 240; let i = n1; while (i > 0 && !(Q[i][0] < lo && i < iA[Math.round(clamp(X / P, 0, 2))])) i--; i0 = i; }
      let get = (i) => { const p = Q[Math.min(N, Math.max(0, i))]; return p[0] < P * .5 ? sway(p[0], p[1], t) : p; }, w = WT, tA = 24, tB = n1 >= N ? 1 : 30;
      if (end) { // pulled straight from both ends: the loops go taut, the string rings, and it is the rule
        const a = i0, sh = io(seg(t, ZP + .0, .62)), xl = lerp(X - W * .62, X - RX, sh), xr = lerp(X + W * .62, X + RX, sh), ring = after > 0 ? Math.exp(-4.4 * after) * (tall ? 38 : 26) : 0, o = get;
        get = (i) => { const u = (i - a) / (N - a), p = o(i); return [lerp(p[0], lerp(xl, xr, u), ten), p[1] * (1 - ten) + ring * Math.sin(u * Math.PI) * Math.cos(after * 44) + ring * .35 * Math.sin(u * TAU * 1.5) * Math.sin(after * 71)]; };
        w = lerp(WT, WT * .72, sh); tA = tB = lerp(8, 300, seg(t, ZP, .6));
      }
      if (n1 > i0 + 2) stroke(get, i0, n1, w, tA, tB, end ? ten : 0);
      c.restore();
      if (pen > 0) { const gx = ph[0] + sx, gy = ph[1] + sy; glow(gx, gy, tall ? 340 : 240, 1.15 * pen); if (DARK) SK.alpha(pen, () => { c.fillStyle = '#fffbe9'; c.beginPath(); c.arc(gx, gy, WT * .72, 0, TAU); c.fill(); }); }
      // the glow runs out along the rule and stays, breathing
      if (end) { glow(0, sy, (tall ? 760 : 560) * (1 + .04 * Math.sin(t * 2.2)), .85 * seg(t, ZP - .1, .5), true); const s = seg(t, ZP + .25, 1.6); glow(lerp(-RX, RX, soft(s)), sy, 220, Math.sin(Math.PI * s) * 1.3); }
      // the words
      const ly = tall ? -640 : -385;
      LN.forEach(({ l }, i) => { const t0 = i ? i * BAR + .06 : -1.6, t1 = (i + 1) * BAR - .44; l.forEach((q, k) => type(q, 0, ly + (k - (l.length - 1) / 2) * LS * 1.06 + LS * .3, LS, t0 + k * .1, t1 + k * .04, WORD)); });
      if (!end) return;
      const T0 = ZP + .04, logo = D.logo && SK.IMG[D.logo], own = logo && D.name_in_logo, nm = broken(D.name || '', W * .86, tall ? 248 : 168, tall ? 190 : 120, { it: false, wt: 600 }), gap = Math.max(tall ? 48 : 36, (own ? .2 : .33) * nm.s);
      let y = RY - gap;
      if (!own) { nm.l.forEach((q, k) => type(q, 0, y - (nm.l.length - 1 - k) * nm.s * 1.02, nm.s, T0 + k * .12, END + 1, WORD, { it: false, wt: 600, ls: -.008 })); y -= nm.l.length * nm.s * 1.02 + (tall ? 30 : 14); }
      if (logo) { // flat and still, on a ground it reads on
        const bw = tall ? 560 : 430, bh = own ? (tall ? 400 : 290) : (tall ? 240 : 170), u = E.out(seg(t, T0 + .05, .6)), lg = y - bh / 2;
        SK.alpha(u, () => { if (B.logo_ground) { SK.rrPath(-bw / 2 - 50, lg - bh / 2 - 10, bw + 100, bh + 10, 14); c.fillStyle = B.logo_ground; c.fill(); } SK.logo(D.logo, 0, lg - 5, { w: bw, h: bh - 40 }); });
      }
      const a = [D.news, ...(D.address || [])].filter(Boolean).slice(0, 3); let yy = RY + (tall ? 116 : 84);
      a.forEach((q, k) => { const big = D.news && !k, o = big ? { it: true, wt: 500 } : { it: false, font: 'Montserrat', wt: 500 }, s = fitF(q, W * .8, big ? (tall ? 84 : 62) : (tall ? 50 : 38), o); type(q, 0, yy, s, T0 + .2 + k * .13, END + 1, big ? LINE : WORD, { ...o, ls: big ? 0 : .02 }); yy += big ? (tall ? 98 : 72) : (tall ? 74 : 56); });
    },
    sound: {
      score() { // a slow bar trio: brushed time, walking bass, soft keys; 100 bpm, 4 beats a bar
        const ch = [['F3+A3+C4+E4', 'D2 A2 C3 A2'], ['F3+B3+D4+E4', 'G2 B2 D3 B2'], ['E3+G3+B3+D4', 'C2 G2 B2 G2']], k = [], b = [];
        ch.forEach(([v, w], i) => { const s = i * 4; k.push(`${s} ${v} 1.6`, `${s + 2.67} ${v} .9`); w.split(' ').forEach((n, j) => b.push(`${s + j} ${n} .9`)); });
        k.push('12 E3+G3+B3+D4+A4 4.2'); b.push('12 C2 4');
        const m = '0 A4 .6; .67 C5 .6; 1.67 E5 1.6; 4 D5 .6; 4.67 B4 .6; 5.67 A4 1.4; 8 G4 .6; 8.67 B4 .6; 9.67 D5 .6; 10.67 G5 1.2; 12 E5 1.2; 13.67 G5 .6; 14.67 B5 1.8';
        return { bpm: 100, drum_gain: .3, events: [{ inst: 'electric_piano_1', vel: .42, notes: k.join('; ') }, { inst: 'acoustic_bass', vel: .66, notes: b.join('; ') }, { inst: 'vibraphone', vel: .36, notes: m }, { type: 'drums', from: 0, bars: 3, kit: { shaker: 'o...o..oo...o..o', kick: 'o.......o.......' }, vel: .4 }] };
      },
      sfx() {
        return [{ t: .02, fx: 'shimmer', db: -33, args: { sec: 1.0, f0: 300, f1: 1800 } }, { t: BAR - .3, fx: 'swoosh_soft', db: -25 }, { t: BAR + .62, fx: 'whoosh', db: -31, args: { sec: 1.1, f0: 260, f1: 900 } }, { t: BAR + 1.5, fx: 'clink', db: -24, args: { freqs: [2093, 3136, 4186], sec: 1.0, tau: .22 } },
          { t: 2 * BAR - .3, fx: 'swoosh_soft', db: -25 }, { t: 2 * BAR + 1.45, fx: 'clink', db: -27, args: { freqs: [1760, 2637, 3520], sec: .9, tau: .2 } }, { t: ZP - .3, fx: 'whoosh', db: -23, args: { sec: .45, f0: 300, f1: 2200 } }, { t: ZP + .16, fx: 'chime', db: -25, args: { freqs: [1175, 1760, 2349], sec: 1.8, tau: .6 } }];
      },
    },
  });
})();
