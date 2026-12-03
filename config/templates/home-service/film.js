/* A home-service ad, one scene: one flat house. On the beat one thing about it is put right, the way the
   trade does it (clean | lights | leak | boxes | garden | roof | paint), while three short promises stand in
   the sky; each new sky grows out of the house's own outline; then the house comes close, its door opens
   out into the panel with the name and the phone number, and the door knob becomes the action.
   120 bpm: skies turn on 2 and 4 s, the door on 6. Every word and colour is content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, TAU = Math.PI * 2;
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.sky[0] }); SK.KIT.font = 'Oswald';
  const F = 'Oswald', END = SK.LENGTH || 9, tall = H > W * 1.2, Z = tall ? 1 : .6, ctx = () => SK.ctx(), cr = SK.contrast, mix = SK.mix;
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(u * 8.4) * (1 - u));
  const rnd = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const DARK = '#14161c', LIGHT = '#fffdf8';
  const on = (g, want, min = 4.5) => (cr(want, g) >= min ? want : cr(DARK, g) > cr(LIGHT, g) ? DARK : LIGHT);
  // ---- colours that keep the house apart from every sky it stands in
  const SKY = [0, 1, 2].map((i) => B.sky[i % B.sky.length]);
  const apart = (col, gs, min) => { for (let k = 0; k <= 10; k++) for (const to of [DARK, LIGHT]) { const q = mix(col, to, k * .08); if (gs.every((g) => cr(q, g) >= min)) return q; } return col; };
  const HOUSE = apart(B.house, [SKY[2]], 1.2), ROOF = apart(B.roof, [HOUSE, SKY[1], SKY[2]], 1.25), DOOR = apart(B.door, [HOUSE], 1.5), INK = B.ink;
  const DARKINK = cr(INK, LIGHT) > 4 ? INK : DARK, GLOW = B.glow || '#ffe27a', GLASS = '#aee3ff', WATER = B.water || '#2f9bff', GRASS = B.grass || '#2c9b55';
  const OFF = mix(DARKINK, HOUSE, .3), SOIL = mix(HOUSE, mix(DARKINK, SKY[0], .45), .4), NIGHT = mix(HOUSE, DARKINK, .7);
  const EDGE = SKY.some((g) => cr(HOUSE, g) < 1.12);
  const TRADE = ['clean', 'lights', 'leak', 'boxes', 'garden', 'roof', 'paint'].includes(D.trade) ? D.trade : 'clean';
  const YARD = TRADE === 'garden' ? mix(GRASS, DARKINK, .12) : mix(ROOF, DARKINK, .55);
  // ---- the clock: three bars of a promise, six changes, the door
  const CH = [.5, 1, 2.5, 3, 4.5, 5], OPEN = 6, did = (t, i, d = .5) => spring(seg(t, CH[i] - .03, d)), sweep = (t, i, d = .42) => E.inOut(seg(t, CH[i] - .05, d));
  // ---- the house, base at y 0, every part measured from it
  const G0 = tall ? { bw: 850, bh: 610, rh: 350, rw: 500, base: 800 } : { bw: 760, bh: 330, rh: 205, rw: 445, base: 440 };
  const G1 = tall ? { bw: 1010, bh: 1250, rh: 400, rw: 600, base: 850 } : { bw: 1020, bh: 760, rh: 230, rw: 620, base: 540 };
  const DW = tall ? { w: 190, h: 350 } : { w: 130, h: 220 };
  const WIN = tall ? [[-270, -464, 200, 180], [-270, -192, 200, 250], [0, -464, 170, 180], [270, -464, 200, 180], [270, -192, 200, 250]]
    : [[-298, -178, 118, 200], [-158, -178, 118, 200], [158, -178, 118, 200], [298, -178, 118, 200]];
  const ORDER = tall ? [0, 1, 3, 4, 2] : [0, 1, 2, 3], rr = (x, y, w, h, r) => SK.rrPath(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)));
  const roofPath = (g) => { const c = ctx(); c.beginPath(); c.moveTo(0, -g.bh - g.rh); c.lineTo(g.rw, -g.bh + 2); c.lineTo(-g.rw, -g.bh + 2); c.closePath(); };
  const chim = (g) => [g.rw * .42, -g.bh - g.rh * .98, 92 * Z, g.rh * .7]; // x, y, w, h
  function outline(g) { const c = ctx(), C = chim(g); c.beginPath(); c.moveTo(0, -g.bh - g.rh); [[C[0], C[1] + C[3] * .6], [C[0], C[1]], [C[0] + C[2], C[1]], [C[0] + C[2], C[1] + C[3] * .8], [g.rw, -g.bh], [g.bw / 2, -g.bh], [g.bw / 2, 0], [-g.bw / 2, 0], [-g.bw / 2, -g.bh], [-g.rw, -g.bh]].forEach((p) => c.lineTo(...p)); c.closePath(); }
  const star = (x, y, r, col) => { if (r <= .5) return; const c = ctx(); c.beginPath(); for (let k = 0; k < 4; k++) { const a = k * TAU / 4 - TAU / 4, b = a + TAU / 4; if (!k) c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.quadraticCurveTo(x, y, x + Math.cos(b) * r, y + Math.sin(b) * r); } c.fillStyle = col; c.fill(); };
  const box = (x, y, w, h, col) => { const c = ctx(); c.fillStyle = col; c.fillRect(x, y, w, h); };
  /** the part of a box a slanting sweep has passed; [the edge's middle, its half lean] */
  function diag(x0, x1, y0, y1, u) { const c = ctx(), k = (y1 - y0) * .3, x = lerp(x0 - k, x1 + k, u); c.beginPath(); c.moveTo(x0 - 3 * k, y0); c.lineTo(x + k, y0); c.lineTo(x - k, y1); c.lineTo(x0 - 3 * k, y1); c.closePath(); return [x, k]; }
  /** paint a colour over a box (already clipped) behind a bright slanting edge */
  function wipe(x0, x1, y0, y1, u, col, w) {
    const c = ctx(); if (u <= 0) return; const [e, k] = diag(x0, x1, y0, y1, u); c.fillStyle = col; c.fill();
    if (u < 1) { c.strokeStyle = LIGHT; c.lineWidth = w; c.beginPath(); c.moveTo(e + k, y0); c.lineTo(e - k, y1); c.stroke(); c.strokeStyle = WATER; c.globalAlpha *= .5; c.lineWidth = w * .4; c.beginPath(); c.moveTo(e + k + w, y0); c.lineTo(e - k + w, y1); c.stroke(); c.globalAlpha *= 2; }
  }
  function pane(i, t, o, s) {
    const c = ctx(), [x, y, w, h] = WIN[i], lit = o.lit ?? 1; if (s <= .01) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    rr(-w / 2, -h / 2, w, h, 10 * Z); c.save(); c.clip(); box(-w, -h, 2 * w, 2 * h, o.off || OFF);
    if (o.wipe) wipe(-w / 2, w / 2, -h / 2, h / 2, lit, o.col, 22 * Z);
    else if (lit > 0) { c.save(); c.globalAlpha *= clamp(lit); box(-w, -h, 2 * w, 2 * h, o.col); c.restore(); }
    if (o.shine && lit > 0) {
      c.fillStyle = 'rgba(255,255,255,.8)';
      const sh = (q) => { for (const [a, b] of [[0, .2], [.3, .07]]) { c.beginPath(); c.moveTo(q + a * w, -h / 2); c.lineTo(q + (a + b) * w, -h / 2); c.lineTo(q + (a + b) * w - h * .5, h / 2); c.lineTo(q + a * w - h * .5, h / 2); c.fill(); } };
      sh(lerp(-w * 1.2, w * .18, E.out(clamp(lit * 1.1 - .1))));
      for (const b of [1.5, 3.5, 5.5]) { const u = seg(t, b - .05 + i * .05, .4); if (u > 0 && u < 1) sh(lerp(-w * 1.2, w * 1.8, E.inOut(u))); }
    }
    c.restore();
    box(-6 * Z, -h / 2, 12 * Z, h, o.frame || HOUSE); box(-w / 2, -6 * Z, w, 12 * Z, o.frame || HOUSE);
    c.restore();
  }
  // ---- the trades: what the wall, the windows and the roof look like at t, and what each adds
  const q5 = (i) => ORDER.indexOf(i);
  const T = {
    clean: {
      wall(t, g) { box(-g.bw / 2, -g.bh, g.bw, g.bh, SOIL); const c = ctx(); c.save(); c.beginPath(); c.rect(-g.bw / 2, -g.bh, g.bw, g.bh); c.clip(); const u = (sweep(t, 2) + sweep(t, 3)) / 2; wipe(-g.bw / 2, g.bw / 2, -g.bh, 0, u, HOUSE, 44 * Z); c.restore(); },
      roof(t, g) { const c = ctx(); c.fillStyle = mix(ROOF, SOIL, .4); roofPath(g); c.fill(); c.save(); roofPath(g); c.clip(); wipe(-g.rw, g.rw, -g.bh - g.rh, -g.bh, sweep(t, 4, .5), ROOF, 40 * Z); c.restore(); },
      win(t, i) { const q = q5(i), u = (sweep(t, 2) + sweep(t, 3)) / 2; return { lit: sweep(t - (q % 2 ? .12 : 0) - (q === 4 ? .22 : 0), q < 2 ? 0 : 1, .36), wipe: true, col: GLASS, shine: true, off: mix(SOIL, DARKINK, .42), frame: mix(SOIL, HOUSE, clamp((u * 1.3 - (WIN[i][0] / G0.bw + .5)) * 8)) }; },
      front(t, g, s) { [[-.45, -1.28, 84], [.47, -1.2, 104], [.3, -1.5, 60], [-.52, -.42, 62], [.5, -.3, 74]].forEach(([a, b, r], k) => { const u = spring(seg(t, CH[5] - .03 + k * .07, .5)); star(a * g.bw, b * g.bh, r * Math.max(Z, .75) * u * s * (1 + .13 * Math.sin(t * 7 + k * 2)), k % 2 ? LIGHT : GLOW); }); },
    },
    lights: {
      col: (t) => mix(NIGHT, HOUSE, clamp(did(t, 5, .6))),
      wall(t, g) { box(-g.bw / 2, -g.bh, g.bw, g.bh, T.lights.col(t)); },
      win(t, i) { const u = t - CH[Math.min(q5(i), 4)]; return { lit: u < 0 ? 0 : u < .05 ? 1 : u < .11 ? .2 : 1, col: GLOW, off: mix(DARKINK, HOUSE, .06), frame: T.lights.col(t) }; },
      attic: (t) => mix(mix(DARKINK, HOUSE, .06), GLOW, clamp(did(t, 4))),
      over(t) {
        const c = ctx();
        WIN.forEach(([x, y, w, h], i) => { if (!T.lights.win(t, i).lit) return; const u = E.out(seg(t, CH[Math.min(q5(i), 4)], .4)); c.save(); c.globalAlpha *= .22 * u * (1 - .7 * clamp(did(t, 5))); c.fillStyle = GLOW; c.beginPath(); c.moveTo(x - w / 2, y + h / 2); c.lineTo(x + w / 2, y + h / 2); c.lineTo(x + w * (.5 + .4 * u), y + h * (.5 + .9 * u)); c.lineTo(x - w * (.5 + .4 * u), y + h * (.5 + .9 * u)); c.fill(); c.restore(); });
        const u = did(t, 4); if (u > 0) { c.fillStyle = GLOW; c.beginPath(); c.arc(DW.w / 2 + 36 * Z, -DW.h + 40 * Z, 22 * Z * u, 0, TAU); c.fill(); }
      },
    },
    leak: {
      win: (t, i) => ({ lit: did(t, i % 2 ? 4 : 5), col: GLOW, off: mix(OFF, HOUSE, .25) }),
      over(t, g) {
        const c = ctx(), fill = .56 + .06 * Math.min(t, 1) - .32 * E.inOut(seg(t, CH[2] - .05, .6)) - .38 * E.inOut(seg(t, CH[3] - .05, .6)), lv = -g.bh * fill, amp = (14 + 18 * Math.max(0, 1 - Math.abs(t - 2.9))) * Z, px = tall ? 136 : 222, gy = -g.bh + 66 * Z;
        c.save(); c.beginPath(); c.rect(-g.bw / 2, -g.bh, g.bw, g.bh); c.clip();
        if (fill > -.05) for (const [o, al] of [[-18 * Z, .45], [0, .92]]) { c.save(); c.globalAlpha *= al; c.fillStyle = WATER; c.beginPath(); c.moveTo(-g.bw / 2, 4); for (let x = -g.bw / 2; x <= g.bw / 2 + 12; x += 12) c.lineTo(x, lv + o + Math.sin(x * .016 / Z + t * 6 + o) * amp); c.lineTo(g.bw / 2 + 12, 4); c.fill(); c.restore(); }
        for (let k = 0; k < 7; k++) { const t0 = -.45 + k * .25, u = (t - t0) / .36; if (t0 > CH[1] - .1 || u <= 0 || u >= 1) continue; const y = lerp(gy + 120 * Z, lv, u * u); c.fillStyle = WATER; c.beginPath(); c.arc(px, y, 30 * Z, 0, Math.PI); c.quadraticCurveTo(px - 28 * Z, y - 24 * Z, px, y - 76 * Z); c.quadraticCurveTo(px + 28 * Z, y - 24 * Z, px + 30 * Z, y); c.fill(); }
        c.restore();
        box(-g.bw / 2, gy - 18 * Z, g.bw / 2 + px + 18 * Z, 36 * Z, ROOF); box(px - 18 * Z, gy, 36 * Z, 80 * Z, ROOF); c.fillStyle = ROOF; rr(px - 30 * Z, gy + 60 * Z, 60 * Z, 24 * Z, 6 * Z); c.fill();
        c.save(); c.translate(tall ? -136 : -222, gy); c.rotate((did(t, 0) + did(t, 1)) * Math.PI * .75); c.strokeStyle = DOOR; c.lineWidth = 20 * Z; c.beginPath(); c.arc(0, 0, 52 * Z, 0, TAU); c.moveTo(-52 * Z, 0); c.lineTo(52 * Z, 0); c.moveTo(0, -52 * Z); c.lineTo(0, 52 * Z); c.stroke(); c.restore();
      },
    },
    boxes: {
      ajar: (t) => 1 - clamp(did(t, 5)),
      win: (t, i) => ({ lit: did(t - .3, Math.min(q5(i), 4), .4), col: GLOW }),
      front(t, g, s) {
        const c = ctx(), P = tall ? [[-400, 0, 200], [400, 0, 210], [-230, 0, 150], [235, 0, 160], [-400, 200, 150]] : [[-440, 0, 130], [440, 0, 130], [-330, 0, 96], [330, 0, 104], [-440, 130, 96]];
        [0, 1, 3, 2, 4].forEach((b) => {
          const n = [4, 3, 1, 2, 0][b], [x, st, z] = P[b], u = E.inOut(seg(t, CH[n] - .1, .46)); if (u >= 1) return;
          const sq = Math.sin(Math.PI * seg(t, CH[n] - .28, .2)) * .14, k = lerp(1, .5, u) * s;
          c.save(); c.translate(lerp(x, 0, u), lerp(-st, -10, u) - Math.sin(u * Math.PI) * 300 * Z); c.rotate((x < 0 ? 1 : -1) * Math.sin(u * Math.PI) * .5); c.scale(k * (1 + sq), k * (1 - sq));
          c.fillStyle = ['#d79a5b', '#c98a4c', '#e2ab70'][b % 3]; rr(-z / 2, -z, z, z, 8); c.fill(); c.fillStyle = 'rgba(90,50,15,.38)'; rr(-z * .1, -z, z * .2, z * .4, 3); c.fill(); box(-z * .34, -z * .26, z * .3, z * .1, 'rgba(90,50,15,.38)'); c.restore();
        });
      },
    },
    garden: {
      win: () => ({ lit: 1, col: GLASS, shine: true }),
      front(t, g, s) {
        const c = ctx(), x0 = -W / 2 - 60, ex = lerp(x0, -x0, (sweep(t, 0, .5) + sweep(t, 1, .5)) / 2), N = tall ? 60 : 64;
        c.save(); c.beginPath(); c.rect(-W, -H, 2 * W, H + 2); c.clip();
        [[-1, 2], [1, 3]].forEach(([d, i]) => {
          const u = did(t, i, .55), x = d * g.bw * .5, r = (tall ? 150 : 92) * s; c.fillStyle = mix(GRASS, DARKINK, .34); c.beginPath();
          for (let k = 0; k <= 72; k++) { const a = k / 72 * TAU, q = r * (1 + (1 - u) * (.26 * Math.sin(a * 5 + d) + .2 * Math.sin(a * 11 + 2) - .04)); c.lineTo(x + Math.cos(a) * q, -r * .75 + Math.sin(a) * q); } c.fill();
        }); c.restore();
        for (let p = 0; p < 2; p++) {
          const w = -2 * x0 / N; c.fillStyle = p ? YARD : mix(GRASS, LIGHT, .22); c.beginPath();
          for (let k = 0; k <= N; k++) { const x = x0 + (k + p * .5) * w, done = E.out(clamp((ex - x) / 70 + .2)), h = lerp((.5 + .5 * rnd(k + p * 70)) * (tall ? 380 : 190), (tall ? 30 : 18), done), sw = Math.sin(t * 3 + k * .7) * 20 * Z * (1 - done); c.moveTo(x - w * .62, 10); c.quadraticCurveTo(x - w * .2, -h * .6, x + sw + w * .3, -h); c.quadraticCurveTo(x + w * .3, -h * .5, x + w * .62, 10); } c.fill();
        }
        for (let k = 0; k < 46; k++) { const x = lerp(x0, -x0, (k + .5) / 46), th = k < 23 ? CH[0] + .05 + k / 23 * .35 : CH[1] + .05 + (k - 23) / 23 * .35, u = (t - th) / .7; if (u <= 0 || u >= 1) continue; c.save(); c.translate(x + 60 + (rnd(k) - .2) * 200 * u, (-190 - 380 * rnd(k + 9) * Math.sin(u * 2.2) + 330 * u * u) * Z); c.rotate(u * 9 * (rnd(k + 3) - .5)); box(-7 * Z, -34 * Z, 14 * Z, 68 * Z * (1 - u * .5), k % 2 ? GRASS : mix(GRASS, LIGHT, .3)); c.restore(); }
        const M = tall ? 8 : 10; for (let k = 0; k < M; k++) { const n = k * 3 % M, u = spring(seg(t, (n < M / 2 ? CH[4] : CH[5] - M * .03) - .03 + n * .06, .5)) * s; if (u <= 0) continue; const x = lerp(-W * .44, W * .44, k / (M - 1)), y = (30 - 100 * u - 40 * rnd(k + 5)) * Z, r = 34 * Z * u; c.strokeStyle = mix(GRASS, DARKINK, .34); c.lineWidth = 9 * Z; c.beginPath(); c.moveTo(x, 20); c.lineTo(x, y); c.stroke(); c.fillStyle = k % 2 ? DOOR : LIGHT; for (let p = 0; p < 5; p++) { const a = p / 5 * TAU + t * .6; c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * .68, 0, TAU); c.fill(); } c.fillStyle = GLOW; c.beginPath(); c.arc(x, y, r * .6, 0, TAU); c.fill(); }
      },
    },
    roof: {
      noAttic: true, win: () => ({ lit: 1, col: GLASS, shine: true }),
      roof(t, g) {
        const c = ctx(), n = 6, rh = g.rh / n, w = g.rw / 5, tri = (dy, lip) => { c.beginPath(); c.moveTo(0, -g.bh - g.rh + dy); c.lineTo(g.rw, -g.bh + dy); c.lineTo(g.rw, -g.bh + lip + dy); c.lineTo(-g.rw, -g.bh + lip + dy); c.lineTo(-g.rw, -g.bh + dy); c.closePath(); };
        c.fillStyle = mix(DARKINK, ROOF, .2); roofPath(g); c.fill();
        c.save(); roofPath(g); c.clip(); for (let r = 1; r < n; r++) box(-g.rw, -g.bh - r * rh - 4 * Z, 2 * g.rw, 8 * Z, mix(HOUSE, DARKINK, .5)); c.restore();
        for (let r = 0; r < n; r++) { // laid from the eaves up, the top course over the one below
          const half = g.rw * (1 - r / n), y = -g.bh - r * rh, m = Math.ceil(half / w) + 1;
          for (let k = -m; k <= m; k++) {
            const x = (k + (r % 2) * .5) * w; if (Math.abs(x) - w / 2 > half) continue;
            const u = seg(t, CH[r] - .25 + (k + m) * .022, .42), old = u <= 0; if (old && rnd(r * 31 + k * 7) < .45) continue;
            const grow = old ? 1 : spring(u), fall = old ? 0 : -(1 - E.out(u)) * 130 * Z, al = old ? 1 : clamp(u * 8);
            c.save(); tri(0, 24 * Z); c.clip(); c.globalAlpha *= al; c.translate(x, y + fall); c.translate(0, -rh / 2); c.scale(grow, grow); c.translate(0, rh / 2); if (old) c.rotate((rnd(r + k * 3) - .5) * .5);
            c.fillStyle = old ? mix(mix(ROOF, HOUSE, .2), DARKINK, .4) : (k + r * 2) % 3 ? ROOF : mix(ROOF, LIGHT, .16);
            c.beginPath(); c.moveTo(-w / 2 + 2, -rh - 2); c.lineTo(w / 2 - 2, -rh - 2); c.lineTo(w / 2 - 2, -4); c.quadraticCurveTo(0, 30 * Z, -w / 2 + 2, -4); c.closePath(); c.fill(); c.restore();
          }
        }
      },
    },
    paint: {
      wall(t, g) {
        const c = ctx(), n = 6, w = g.bw / n; box(-g.bw / 2, -g.bh, g.bw, g.bh, SOIL);
        c.save(); c.beginPath(); c.rect(-g.bw / 2, -g.bh, g.bw, g.bh); c.clip(); c.fillStyle = mix(SOIL, DARKINK, .15); for (let k = 0; k < 11; k++) { c.beginPath(); c.ellipse((rnd(k) - .5) * g.bw, -rnd(k + 20) * g.bh, (30 + 46 * rnd(k + 8)) * Z, (14 + 22 * rnd(k + 5)) * Z, rnd(k) * 3, 0, TAU); c.fill(); }
        for (let i = 0; i < n; i++) { const u = E.inOut(seg(t, CH[i] - .1, .5)); if (u <= 0) continue; const x = -g.bw / 2 + i * w; box(x - 1, -g.bh, w + 2, u * g.bh + 1, HOUSE); }
        c.restore();
      },
      win: () => ({ lit: 1, col: GLASS, shine: true }),
      over(t, g) {
        const c = ctx(), w = g.bw / 6; for (let i = 0; i < 6; i++) { const u = E.inOut(seg(t, CH[i] - .1, .5)), lift = seg(t, CH[i] + .34, .2); if (u <= 0 || lift >= 1) continue; const x = -g.bw / 2 + (i + .5) * w, y = -g.bh + u * g.bh + lift * 60 * Z; c.save(); c.globalAlpha *= 1 - lift; c.strokeStyle = DARKINK; c.lineWidth = 13 * Z; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + w * .5 + 4 * Z, y); c.lineTo(x + w * .5 + 34 * Z, y); c.lineTo(x + w * .5 + 34 * Z, y + 64 * Z); c.lineTo(x, y + 64 * Z); c.lineTo(x, y + 190 * Z); c.stroke(); c.fillStyle = DOOR; rr(x - w * .5 - 8 * Z, y - 36 * Z, w + 16 * Z, 72 * Z, 36 * Z); c.fill(); c.restore(); }
      },
    },
  };
  const TR = T[TRADE];
  // ---- type that rises letter by letter out of its own baseline, and leaves upward the same way
  const CAP = .81; // Oswald's capitals, of its size
  const tw = (s, size, wt, ls) => SK.measure(s, { size: 100, font: F, wt }) * size / 100 + [...s].length * size * ls;
  const fitW = (arr, max, size, wt = 700, ls = -.01) => Math.min(size, ...arr.filter(Boolean).map((s) => size * Math.min(1, max / tw(s, size, wt, ls))));
  function type(str, x, y, size, t0, t1, col, o = {}) {
    const c = ctx(), t = SK.T; if (t < t0 || t > t1 + .7) return; const wt = o.wt ?? 700, ls = size * (o.ls ?? -.01), ch = [...str];
    c.save(); c.font = `${wt} ${size}px ${F}`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.letterSpacing = '0px';
    const w = ch.map((s) => c.measureText(s).width + ls), tot = w.reduce((a, b) => a + b, 0) - ls, st = o.st ?? Math.min(.03, .32 / ch.length);
    c.beginPath(); c.rect(x - tot / 2 - size, y - size * 1.1, tot + 2 * size, size * 1.35); c.clip(); c.fillStyle = col; let px = x - tot / 2;
    ch.forEach((s, i) => { const u = seg(t, t0 + i * st, .6), a = 1 - E.out(u), b = seg(t, t1 + i * st * .5, .3) ** 3; c.fillText(s, px, y + a * size * 1.35 - b * size * 1.5); px += w[i]; });
    c.restore();
  }
  function two(str, max, size) { // a long name takes two lines rather than shrinking
    const w = String(str).split(' '); if (w.length < 2 || fitW([str], max, size, 600, 0) > size * .8) return [str];
    let best = 1e9, out = [str]; for (let k = 1; k < w.length; k++) { const a = w.slice(0, k).join(' '), b = w.slice(k).join(' '), m = Math.max(tw(a, 100, 600, 0), tw(b, 100, 600, 0)); if (m < best) { best = m; out = [a, b]; } } return out;
  }
  const plain = (q) => String(q || '').trim().replace(/[()]/g, '').replace(/\s+/g, ' ');
  function rowsOf(str) { // a number is read in two pieces (its brackets go: they hang below the line); a web address breaks before its ending
    const s = plain(str); if (!s) return []; const n = s.replace(/\D/g, '').length;
    if (n < 6) { const p = s.lastIndexOf('.'); return s.length > 14 && p > 2 ? [s.slice(0, p), s.slice(p)] : [s]; }
    if (n < 8) return [s];
    const cut = []; [...s].forEach((q, i) => { if (/[\s\-.\/]/.test(q) && i > 1 && i < s.length - 2) cut.push([s.slice(0, i).trim(), s.slice(i + 1).trim()]); });
    if (!cut.length) return [s.slice(0, Math.floor(s.length / 2)), s.slice(Math.floor(s.length / 2))];
    const d = s.split(/[\s\-.\/]+/); if (cut.length && d.length === 3 && d.map((q) => q.length).join('') === '334') return cut[0];
    return cut.sort((a, b) => Math.max(a[0].length, a[1].length) - Math.max(b[0].length, b[1].length) || a[0].length - b[0].length)[0];
  }
  const PR = (D.promises || []).slice(0, 3).map((p) => [].concat(p).filter(Boolean).slice(0, 2));
  function promise(i, t) {
    const ln = PR[i]; if (!ln || !ln.length) return;
    const top = tall ? -820 : -500, bot = tall ? -268 : -156, n = ln.length, s = Math.min(fitW(ln, W * .86, tall ? 330 : 225), (bot - top) / (n * 1.0)), hh = (n - 1) * s + s * CAP, y0 = (top + bot) / 2 - hh / 2 + s * CAP, t0 = i ? i * 2 + .22 : -1.2, t1 = (i + 1) * 2 - (i === 2 ? .5 : .24);
    ln.forEach((l, k) => type(l, 0, y0 + k * s, s, t0 + k * .12, t1 + k * .05, on(SKY[i], INK)));
  }
  /** where the name, the number and the action stand on the opened door */
  const P1 = tall ? { w: 930, top: -356 } : { w: 950, top: -180 };
  let memo = null;
  function endLayout() {
    if (memo) return memo;
    const z = tall ? 1 : .62, maxW = P1.w - 90 * z, top = P1.top + 60 * z, bot = tall ? 600 : 505, gap = 60 * z, logo = D.logo && SK.IMG[D.logo] ? D.logo : null;
    const showName = D.name && !(logo && D.name_in_logo), N0 = (tall ? 104 : 108) * z, nm = showName ? two(D.name, maxW, N0) : [], ns = nm.length ? fitW(nm, maxW, N0, 600, 0) : 0, nh = nm.length ? ns * CAP + (nm.length - 1) * ns * 1.15 : 0;
    const lg = logo ? (() => { const im = SK.IMG[logo], pad = D.logo_panel === false ? 0 : 28 * z, k = Math.min(680 * z / im.width, 200 * z / im.height); return { w: im.width * k + 2 * pad, h: im.height * k + 2 * pad, pad }; })() : null;
    const act = D.action || '', as = act ? fitW([act], maxW - 60 * z, (tall ? 72 : 76) * z, 600, 0) : 0, foot = act ? as * 1.8 : 0, parts = (lg ? lg.h + gap : 0) + (nm.length ? nh + gap : 0) + (foot ? foot + gap * .4 : 0);
    const room = bot - top - parts, G = gap * .7, size = (rows) => { const each = rows.map((r) => fitW([r], maxW, 1200, 700, -.015)), m = Math.min(...each); let ss = each.map((s) => Math.min(s, m * 1.45)); const h = ss.reduce((a, b) => a + b * CAP, 0) + (rows.length - 1) * G; if (h > room) { const k = (room - (rows.length - 1) * G) / (h - (rows.length - 1) * G); ss = ss.map((s) => s * k); } return ss; };
    let ph = rowsOf(D.contact), ps = ph.length ? size(ph) : []; if (ph.length === 2) { const one = size([plain(D.contact)]); if (one[0] > Math.min(...ps) * .92) { ph = [plain(D.contact)]; ps = one; } }
    const used = parts + ps.reduce((a, b) => a + b * CAP, 0) + Math.max(0, ps.length - 1) * G; let y = top + Math.max(0, bot - top - used) * .5;
    const ly = y; if (lg) y += lg.h + gap; const ny = y + ns * CAP; if (nm.length) y += nh + gap;
    const py = ps.map((s) => { const b = y + s * CAP; y = b + G; return b; });
    return (memo = { logo, lg, ly, nm, ns, ny, ph, ps, py, act, as, ay: y + (gap * .4 + (foot ? 0 : 0)) + foot / 2 - G * .3 });
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx(), z = spring(seg(t, OPEN - .2, 1.25) ** 1.35), zd = spring(seg(t, OPEN - .14, 1.3) ** 1.35), zi = io(seg(t, OPEN - .16, .7)), g = {}; for (const k in G0) g[k] = lerp(G0[k], G1[k], z);
      // the house jumps a little at every change, and steps closer with every promise
      let hop = 0; for (const b of [...CH, 2, 4]) { const u = t - b; if (u > 0 && u < 1) hop += Math.exp(-7 * u) * Math.sin(u * 22) * .032; }
      const near = 1 + .035 * spring(seg(t, 1.95, .9)) + .035 * spring(seg(t, 3.95, .9)), k0 = lerp(near, 1, clamp(z)), breathe = 1 + .004 * Math.sin(t * 2.4);
      const place = (fn) => { c.save(); c.translate(0, g.base); c.scale(k0 * (1 - hop * .5), k0 * (1 + hop) * breathe); fn(); c.restore(); };
      box(-W, -H, 2 * W, 2 * H, SKY[0]);
      // each sky grows out of the house's own outline, one lighter echo ahead of it
      [1, 2].forEach((i) => [[0, mix(SKY[i], LIGHT, .5)], [.1, SKY[i]]].forEach(([dl, col]) => {
        const u = io(seg(t, i * 2 - .14 + dl, .8)); if (u <= 0) return; const s = lerp(.97, tall ? 5.2 : 5.6, u), cy = -(G0.bh + G0.rh) * .36;
        c.save(); c.translate(0, G0.base + cy); c.scale(s, s); c.translate(0, -cy); outline(G0); c.fillStyle = col; c.fill(); c.restore();
      }));
      for (let i = 0; i < 3; i++) if (t < (i + 1) * 2 + .5) promise(i, t);
      box(-W, g.base - 1, 2 * W, H, YARD);
      const si = 1 - io(seg(t, OPEN - .2, .3)); // what belongs to the trade steps aside for the door
      place(() => {
        { const [x, y, w, h] = chim(g); box(x, y, w, h, mix(ROOF, HOUSE, .18)); box(x - 12 * Z, y, w + 24 * Z, 26 * Z, ROOF); }
        if (TR.wall) TR.wall(t, g); else box(-g.bw / 2, -g.bh, g.bw, g.bh, HOUSE);
        if (EDGE) { c.strokeStyle = 'rgba(128,128,140,.35)'; c.lineWidth = 6 * Z; c.strokeRect(-g.bw / 2, -g.bh, g.bw, g.bh); }
        WIN.forEach((_, i) => pane(i, t, TR.win(t, i), si));
        if (TR.over && si > .01) { c.save(); c.globalAlpha *= si; TR.over(t, g); c.restore(); }
        box(-g.bw / 2, -g.bh, g.bw, 20 * Z, 'rgba(10,12,20,.14)'); // the eaves' one flat shadow
        if (TR.roof) TR.roof(t, g); else { c.fillStyle = ROOF; roofPath(g); c.fill(); }
        const r = TR.noAttic ? 0 : (tall ? 66 : 40) * si; if (r > 1) { const y = -g.bh - g.rh * .36; c.fillStyle = TR.attic ? TR.attic(t) : HOUSE; c.beginPath(); c.arc(0, y, r, 0, TAU); c.fill(); box(-r, y - 5 * Z, 2 * r, 10 * Z, ROOF); box(-5 * Z, y - r, 10 * Z, 2 * r, ROOF); }
      });
      // the door, which opens out into the panel
      const ant = Math.sin(Math.PI * seg(t, OPEN - .42, .34)) * .14, ajar = TR.ajar ? TR.ajar(t) : 0, dw = lerp(DW.w * k0, P1.w, zd) * (1 - ant), dTop = lerp(G0.base - DW.h * k0 * (1 + hop) * (1 + ant * .6), P1.top, zd), dBot = lerp(G0.base, G1.base + 60, z);
      c.save(); c.beginPath(); c.rect(-W, -H, 2 * W, H + g.base); c.clip(); rr(-dw / 2, dTop, dw, dBot - dTop + 40, lerp(14 * Z, 34 * Z, clamp(zd))); c.fillStyle = ajar > .01 ? mix(DARKINK, DOOR, .12) : DOOR; c.fill(); if (ajar > .01 && ajar < .99) { c.clip(); box(-dw / 2, dTop, dw * (1 - ajar), dBot - dTop, DOOR); } c.restore();
      const R = endLayout(), dInk = on(DOOR, INK);
      // the knob runs down to the foot of the panel and draws out into the action
      if (ajar < .05) {
        const g1 = R.act ? 1 : 1 - zi, out = io(seg(t, OPEN + .52, .45)), hw = lerp(lerp(13 * Z, 26 * Z, zi), R.as * .9, out) * g1, ww = lerp(hw, R.act ? tw(R.act, R.as, 600, 0) / 2 + R.as * .8 : 0, spring(seg(t, OPEN + .62, .7)) * (R.act ? 1 : 0));
        const kx = lerp(DW.w * .31 * k0, 0, zi), ky = lerp(G0.base - DW.h * k0 * .46, R.act ? R.ay : 0, zi); if (hw > .5) { c.fillStyle = dInk; rr(kx - ww, ky - hw, 2 * ww, 2 * hw, hw); c.fill(); }
        if (R.act) type(R.act, 0, R.ay + R.as * .39, R.as, OPEN + .8, END + 1, on(dInk, DOOR), { wt: 600, ls: 0 });
      }
      place(() => { if (TR.front && si > .01) TR.front(t, g, si); });
      if (t > OPEN) {
        if (D.area) { const s = fitW([D.area], G1.rw * .82, tall ? 136 : 84, 700, .01); type(D.area, 0, G1.base - G1.bh - (tall ? 52 : 30), s, OPEN + .35, END + 1, on(ROOF, LIGHT), { ls: .01 }); }
        if (R.lg) SK.alpha(E.out(seg(t, OPEN + .3, .45)), () => { if (D.logo_panel !== false) { rr(-R.lg.w / 2, R.ly, R.lg.w, R.lg.h, 24 * Z); c.fillStyle = D.logo_panel || LIGHT; c.fill(); } SK.logo(R.logo, 0, R.ly + R.lg.h / 2, { w: R.lg.w - 2 * R.lg.pad, h: R.lg.h - 2 * R.lg.pad }); });
        R.nm.forEach((l, k) => type(l, 0, R.ny + k * R.ns * 1.15, R.ns, OPEN + .3 + k * .08, END + 1, dInk, { wt: 600, ls: 0 }));
        R.ph.forEach((l, k) => type(l, 0, R.py[k], R.ps[k], OPEN + .42 + k * .2, END + 1, dInk, { st: .035, ls: -.015 }));
      }
    },
    sound: {
      score() { // a walking, whistling tune: piano on the off beat, upright bass, marimba
        const ch = [['G2', 'B3+D4+G4'], ['E2', 'B3+E4+G4'], ['C2', 'C4+E4+G4'], ['D2', 'C4+D4+F#4+A4'], ['G2', 'B3+D4+G4']], k = [], b = [], m = [];
        ch.forEach(([r, v], i) => { const s = i * 4; if (s >= 16) { b.push(`${s} ${r} 1.6`); k.push(`${s} ${v} 1.6`); return; } b.push(`${s} ${r} .8`, `${s + 2} ${r} .8`, `${s + 3.5} ${r} .35`); for (const q of [.5, 1.5, 2.5, 3.5]) k.push(`${s + q} ${v} .3`); });
        'D5 .5 G5 .5 B5 1 A5 .5 G5 .5 E5 1|G5 .5 B5 .5 E6 1 D6 .5 B5 .5 G5 1|E5 .5 G5 .5 C6 1 B5 .5 A5 .5 G5 1|F#5 .5 A5 .5 D6 1 C6 .5 A5 .5 F#5 .5 A5 .5'.split('|').forEach((p, i) => { let s = i * 4; const q = p.split(' '); for (let j = 0; j < q.length; j += 2) { m.push(`${s} ${q[j]} ${+q[j + 1] * .85}`); s += +q[j + 1]; } });
        m.push('16 G5 .5', '16.5 D6 .5', '17 G6 1');
        return { bpm: 120, drum_gain: .4, events: [{ inst: 'acoustic_grand_piano', vel: .42, notes: k.join('; ') }, { inst: 'acoustic_bass', vel: .66, notes: b.join('; ') }, { inst: 'marimba', vel: .46, notes: m.join('; ') }, { type: 'drums', from: 0, bars: 4, kit: { kick: 'o.......o.......', shaker: '..o...o...o...oo' }, vel: .5 }] };
      },
      sfx() {
        const o = [], [fx, db, late] = { clean: ['swoosh_soft', -23, -.04], lights: ['tick', -17, 0], leak: ['pop', -22, .1], boxes: ['thunk', -20, .3], garden: ['crinkle', -23, 0], roof: ['thunk', -21, .1], paint: ['swoosh_soft', -23, -.04] }[TRADE];
        CH.forEach((b, i) => { o.push({ t: b + late, fx, db }); if (TRADE === 'clean' && i < 5) o.push({ t: b + .22, fx: 'shimmer', db: -34, args: { sec: .4, f0: 900, f1: 2600 } }); });
        [2, 4].forEach((b) => o.push({ t: b - .12, fx: 'whoosh', db: -23, args: { sec: .6, f0: 220, f1: 1400 } }));
        o.push({ t: OPEN - .14, fx: 'whoosh', db: -19, args: { sec: .6, f0: 180, f1: 1000 } }, { t: OPEN + .24, fx: 'thunk', db: -19 });
        for (let k = 0; k < 6; k++) o.push({ t: OPEN + .5 + k * .085, fx: 'tick', db: -25 });
        o.push({ t: OPEN + .72, fx: 'pop', db: -23 }, { t: OPEN + 1.02, fx: 'chime', db: -26 });
        return o;
      },
    },
  });
})();
