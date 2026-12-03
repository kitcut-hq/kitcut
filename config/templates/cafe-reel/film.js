/* A café reel, 9:16: one trip straight down with the coffee -- beans, grinder, pour, cup, and where
   the café is. Every word, colour and picture comes from content.json (SK.DATA.content). */
(function () {
  'use strict';
  const { S, E, clamp } = SK, D = SK.DATA.content, B = D.brand;
  SK.setStyle('clean', { paper: 'flat', grain: .3, vignette: .16, handheld: 0 });
  SK.setGround('white', { paper: B.paper });
  SK.KIT.font = 'Inter';
  const W = SK.W, H = SK.H, STEP = H, TAU = Math.PI * 2, HW = W / 2 + 60;
  const CREAM = '#f3ece0', TAUPE = '#7b6a59', R = (n) => SK.rnd(n * 37 + 5);
  const T = [0, 1, 2, 3, 4, 5].map((i) => SK.line(i).start);
  const CUT = T.slice(1, 5).map((s) => s - .3);           // the camera leaves for the next stop
  const END = SK.LENGTH || 20;
  const keys = [[0, [0, 0, 1]]];
  CUT.forEach((c, i) => { keys.push([c, [0, i * STEP - 14, 1.035], E.lin], [c + .62, [0, (i + 1) * STEP, 1], E.inOut]); });
  keys.push([END, [0, 4 * STEP, 1], E.lin]);
  const camera = SK.camera(keys);
  const y0 = (i) => i * STEP;
  const ctx = () => SK.ctx();
  const inn = (t, at, d = .45) => E.out(clamp((t - at) / d));
  function grad(y1, y2, stops) { const g = ctx().createLinearGradient(0, y1, 0, y2); stops.forEach(([k, c]) => g.addColorStop(k, c)); return g; }
  function hgrad(x1, x2, stops) { const g = ctx().createLinearGradient(x1, 0, x2, 0); stops.forEach(([k, c]) => g.addColorStop(k, c)); return g; }
  function poly(p, fill) { const c = ctx(); c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fillStyle = fill; c.fill(); }
  function rr(x, y, w, h, r, fill) { SK.rrPath(x, y, w, h, r); ctx().fillStyle = fill; ctx().fill(); }
  function ell(x, y, a, b, fill) { const c = ctx(); c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fillStyle = fill; c.fill(); }
  /** stacked headline lines, each rising from its own baseline; big, tracked, upper case */
  function head(lines, y, at, col, size = 132) {
    const f = { font: 'Inter', wt: 640, ls: 3 };
    const up = lines.filter(Boolean).map((s) => s.toUpperCase());
    const sz = Math.min(size, ...up.map((s) => SK.fit(s, W - 150, { ...f, size })));
    up.forEach((s, i) => {
      const a = Array.isArray(at) ? at[i] : at + i * .16, k = inn(SK.T, a, .4);
      if (k > 0) SK.alpha(k, () => SK.label(s, 0, y + i * sz * 1.12 + (1 - k) * 46, { ...f, size: sz, col }));
    });
  }
  function bean(x, y, r, rot, seed, dark = 0) {
    const c = ctx(), m = R(seed);
    c.save(); c.translate(x, y); c.rotate(rot);
    const g = c.createRadialGradient(-r * .3, -r * .28, r * .1, 0, 0, r * 1.1);
    g.addColorStop(0, SK.mix('#a5673c', '#7d4726', m)); g.addColorStop(.55, SK.mix('#6a3a1f', '#4b2714', m)); g.addColorStop(1, '#25110a');
    c.beginPath(); c.ellipse(0, 0, r, r * .68, 0, 0, TAU); c.fillStyle = g; c.fill();
    c.beginPath(); c.moveTo(-r * .9, r * .05); c.bezierCurveTo(-r * .35, -r * .34, r * .3, r * .36, r * .92, -r * .04);
    c.lineWidth = r * .13; c.lineCap = 'round'; c.strokeStyle = '#1c0c06'; c.stroke();
    c.beginPath(); c.ellipse(-r * .2, -r * .4, r * .42, r * .1, -.12, 0, TAU); c.fillStyle = 'rgba(255,225,190,.22)'; c.fill();
    if (dark) { c.beginPath(); c.ellipse(0, 0, r, r * .68, 0, 0, TAU); c.fillStyle = `rgba(10,6,3,${dark})`; c.fill(); }
    c.restore();
  }
  function steam(x, y, h, t, n = 3, a = .3, w = 80) { // soft puffs, no ribbons
    for (let i = 0; i < n * 26; i++) {
      const u = (R(i + 500) + t * .22) % 1, k = i % n;
      SK.glow(x + (k - (n - 1) / 2) * w + Math.sin(u * 4 + i * 1.3 + t) * (14 + 60 * u), y - u * h, 46 + 120 * u, '#fff6e6', { alpha: a * .2 * Math.sin(Math.PI * u) });
    }
  }
  const bg = (i, f) => { ctx().fillStyle = f; ctx().fillRect(-HW, y0(i) - H / 2 - 2, 2 * HW, H + 4); };

  /* ---- stops ---- */
  const PILE = []; for (let r = 0; r < 12; r++) for (let k = 0; k < 13; k++) PILE.push([(k - 6) * 96 + (r % 2) * 48 + (R(r * 20 + k) - .5) * 40, 420 + r * 50 + (R(r * 33 + k * 7) - .5) * 26, 58 + R(k + r * 9) * 14, R(r + k * 13) * TAU, r * 17 + k]);
  function beans(t) {
    bg(0, grad(-H / 2, H / 2, [[0, '#14160c'], [.5, B.dark], [1, '#0d0c07']]));
    SK.glow(0, 150, 760, '#8a5a2c', { alpha: .34 });
    const fall = (i, near) => { // beans raining, already in the air on frame 0
      const v = near ? 1150 + 350 * R(i) : 620 + 260 * R(i), span = 2300;
      const y = ((R(i + 60) * span + t * v) % span) - 1250, x = (R(i + 120) - .5) * 1120;
      bean(x, y, near ? 66 + 26 * R(i + 9) : 34 + 12 * R(i + 9), R(i + 4) * TAU + t * (R(i + 8) - .5) * 9, i, near ? 0 : .38);
    };
    for (let i = 0; i < 16; i++) fall(i, false);
    PILE.forEach(([x, y, r, a, s], i) => { const jump = 10 * Math.exp(-((t * 3.1 + R(i) * 3) % 1.5) * 6); bean(x, y - jump, r, a, s, clamp((y - 420) / 1100)); });
    steam(0, 480, 700, t, 4, .26 * inn(t, SK.w(0, 'smell', 1), .6), 190);
    for (let i = 40; i < 46; i++) fall(i, true);
    head(D.hook, -560, -1, CREAM, 168);
    head([D.hook2], -90, SK.w(0, 'smell', 1), B.main, 168);
  }
  function grinder(t) {
    const y = y0(1), at = T[1] - .05, run = clamp((t - SK.w(1, 'into', at + 1)) / .35), tt = Math.max(0, t - at);
    bg(1, grad(y - H / 2, y + H / 2, [[0, '#8b7966'], [1, '#5c4d3f']]));
    SK.glow(-120, y - 40, 800, '#d8bfa0', { alpha: .3 });
    head([D.steps[0][0], D.steps[0][1]], y - 700, [T[1], SK.w(1, 'into', at + 1)], CREAM, 106);
    const sh = run * Math.sin(t * 90) * 2.5, c = ctx();
    c.save(); c.translate(sh, 0);
    ell(0, y + 806, 440, 40, 'rgba(25,16,8,.4)');
    // back column and foot: one machine, not two pieces
    rr(-105, y + 300, 210, 480, 20, hgrad(-105, 105, [[0, '#3a3c32'], [.5, '#23241c'], [1, '#12130d']]));
    rr(-300, y + 770, 600, 40, 20, hgrad(-300, 300, [[0, '#2b2c25'], [.25, '#63655a'], [.6, '#34362c'], [1, '#14150f']]));
    // canister
    rr(-190, y + 480, 380, 300, 36, hgrad(-190, 190, [[0, '#e9e2d6'], [.25, '#ffffff'], [.7, '#cfc6b8'], [1, '#9d9384']]));
    rr(-160, y + 480, 320, 46, 10, '#2a1a10');
    const lvl = clamp(tt / 3) * 30; ell(0, y + 506, 150, 10 + lvl * .6, '#4a2a17');
    // grounds falling
    if (run > 0) for (let i = 0; i < 70; i++) { const u = (R(i) + t * 1.9) % 1; ell((R(i + 90) - .5) * (70 + 60 * u), y + 356 + u * 140, 5 + 4 * R(i + 5), 5, SK.mix('#5f371f', '#2c1509', R(i + 7))); }
    // body
    poly([[-250, y + 60], [250, y + 60], [210, y + 330], [90, y + 360], [-90, y + 360], [-210, y + 330]], hgrad(-250, 250, [[0, '#2b2c25'], [.22, '#63655a'], [.5, '#34362c'], [1, '#14150f']]));
    rr(-275, y + 20, 550, 60, 22, hgrad(-275, 275, [[0, '#77796f'], [.3, '#d9dad2'], [.6, '#8b8d82'], [1, '#494b41']]));
    // dial turning with the motor
    c.save(); c.translate(0, y + 205); c.rotate(run * t * 5); ell(0, 0, 78, 78, '#d9dad2'); ell(0, 0, 60, 60, '#1c1d15'); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); rr(-5, -56, 10, 22, 4, B.main); } c.restore();
    // hopper
    const hop = [[-330, y - 360], [330, y - 360], [190, y + 24], [-190, y + 24]];
    poly(hop, 'rgba(255,255,255,.16)');
    c.save(); c.beginPath(); hop.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.clip();
    const drop = run * Math.max(0, t - SK.w(1, 'into', at + 1)) * 46;
    for (let r = 0; r < 8; r++) for (let k = 0; k < 11; k++) { const s = r * 11 + k; bean((k - 5) * 64 + (r % 2) * 32 + (R(s) - .5) * 20 + run * Math.sin(t * 24 + s) * 4, y - 230 + r * 38 + drop * .7 + (R(s + 3) - .5) * 16, 40, R(s + 8) * TAU + run * Math.sin(t * 8 + s) * .25, s, clamp((r - 1) / 14)); }
    c.restore();
    poly([[-300, y - 350], [-240, y - 350], [-165, y + 10], [-190, y + 10]], 'rgba(255,255,255,.2)');
    rr(-345, y - 384, 690, 30, 15, 'rgba(255,255,255,.42)');
    c.restore();
    for (let i = 0; i < 9; i++) { const u = (((i * 7) % 9) / 9 + t * .9) % 1; if (u < .85) bean((((i * 5) % 9) / 8 - .5) * 430, y - 520 + u * 330, 36, t * 5 + i, i + 70); }
  }
  function pour(t) {
    const y = y0(2), at = T[2] - .05, on = clamp((t - at + .2) / .3), fill = clamp((t - at) / 2.7);
    bg(2, grad(y - H / 2, y + H / 2, [[0, '#f4efe5'], [1, '#d9cdbc']]));
    head([D.steps[1][0], D.steps[1][1]], y - 700, [T[2], SK.w(2, 'slow', at + 1)], B.dark, 136);
    const c = ctx(), sw = Math.sin(t * 3.2) * 70, ink = '#2a1509';
    ell(0, y + 800, 400, 44, 'rgba(70,50,30,.25)');
    // server
    const g0 = y + 340, g1 = y + 790;
    const glass = [[-130, g0], [130, g0], [150, g0 + 70], [290, g1 - 60], [270, g1], [-270, g1], [-290, g1 - 60], [-150, g0 + 70]];
    c.save(); c.beginPath(); glass.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.clip();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-300, g0, 600, 460);
    const top = g1 - 40 - fill * 240; c.fillStyle = grad(top, g1, [[0, '#7a3f1c'], [.3, '#3c1b0b'], [1, '#1d0c05']]); c.fillRect(-300, top, 600, 600);
    ell(0, top, 300, 12 + 3 * Math.sin(t * 9), '#8c4d25');
    c.restore();
    poly([[-120, g0 + 20], [-96, g0 + 20], [-200, g1 - 70], [-240, g1 - 70]], 'rgba(255,255,255,.35)');
    // drips
    if (on) for (let i = 0; i < 5; i++) { const u = (t * 2.2 + i / 5) % 1, yy = y + 320 + u * (top - y - 320); ell(0, yy, 7, 15, ink); }
    c.fillStyle = ink; c.fillRect(-4, y + 310, 8, Math.max(0, (top - y - 330) * on));
    // dripper
    poly([[-330, y - 60], [330, y - 60], [80, y + 300], [-80, y + 300]], hgrad(-330, 330, [[0, '#dcd6cc'], [.28, '#ffffff'], [.72, '#e7e1d7'], [1, '#b5ac9e']]));
    for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 66, y - 40); c.lineTo(i * 17, y + 290); c.lineWidth = 3; c.strokeStyle = 'rgba(80,60,40,.1)'; c.stroke(); }
    rr(-200, y + 290, 400, 40, 18, hgrad(-200, 200, [[0, '#d5cec3'], [.3, '#fff'], [1, '#b5ac9e']]));
    ell(0, y - 60, 330, 62, '#e9e3d8'); ell(0, y - 56, 300, 52, '#fffdf8');
    ell(0, y - 46, 262, 40, '#2c170b'); ell(sw * .4, y - 46, 150 + 26 * Math.sin(t * 5), 24, '#6b3d20');
    for (let i = 0; i < 26; i++) { const a = R(i) * TAU, r = 60 + 170 * R(i + 4); ell(Math.cos(a + t * .5) * r, y - 46 + Math.sin(a + t * .5) * r * .15, 7 + 7 * R(i + 9) * (1 + Math.sin(t * 6 + i) * .3), 4, '#a9774d'); }
    // kettle spout and water
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.save(); c.translate(sw, (1 - on) * -300);
    c.beginPath(); c.moveTo(640, y - 250); c.bezierCurveTo(380, y - 250, 360, y - 470, 190, y - 450); c.quadraticCurveTo(90, y - 440, 60, y - 385); c.lineWidth = 46; c.strokeStyle = '#26271f'; c.stroke();
    c.lineWidth = 12; c.strokeStyle = 'rgba(255,255,255,.28)'; c.stroke();
    c.restore();
    if (on > .9) { c.beginPath(); c.moveTo(60 + sw, y - 372); c.quadraticCurveTo(42 + sw, y - 240, sw * .4, y - 48); c.lineWidth = 17; c.strokeStyle = 'rgba(150,196,214,.85)'; c.stroke(); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(); }
    steam(0, y - 80, 360, t, 2, .34, 200);
  }
  /** the cup from above: black coffee, a light moving on it, rings from the last drops */
  function cupAt(x, cy, z, t, drops) {
    const c = ctx(); c.save(); c.translate(x, cy); c.scale(z, z);
    ell(26, 60, 470, 455, 'rgba(0,0,0,.35)');
    ell(0, 0, 470, 470, grad(-470, 470, [[0, '#dfe0dd'], [.5, '#8f918b'], [1, '#50524b']])); ell(0, 0, 440, 440, grad(-440, 440, [[0, '#6b6d66'], [1, '#b9bab4']]));
    c.save(); c.rotate(-.5); rr(290, -42, 180, 84, 42, '#f4f1ea'); rr(310, -18, 110, 36, 18, '#8f918b'); c.restore();
    ell(0, 0, 345, 345, grad(-345, 345, [[0, '#ffffff'], [1, '#d3cec3']])); ell(0, 0, 312, 312, grad(-312, 312, [[0, '#b9b2a5'], [1, '#f2eee6']]));
    const g = c.createRadialGradient(0, 0, 60, 0, 0, 300); g.addColorStop(0, '#2a1308'); g.addColorStop(.72, '#3d1d0c'); g.addColorStop(.93, '#6d3a19'); g.addColorStop(1, '#a5652f');
    ell(0, 0, 300, 300, g);
    c.beginPath(); c.ellipse(0, 0, 298, 298, 0, 0, TAU); c.clip();
    for (let i = 0; i < 5; i++) { const a = t * .55 + i * 1.26; SK.glow(Math.cos(a) * 110, Math.sin(a) * 90 - 40, 190, '#c98a4d', { alpha: .16 }); }
    for (let i = 0; i < 12; i++) { const u = t * .9 - i * .45; const v = u - Math.floor(u / 5.4) * 5.4; if (v < 1.6) { c.beginPath(); c.ellipse(0, 0, v * 190, v * 190, 0, 0, TAU); c.lineWidth = 7; c.strokeStyle = `rgba(230,170,110,${drops * .4 * (1 - v / 1.6)})`; c.stroke(); } }
    c.beginPath(); c.ellipse(-20, -20, 235, 235, 0, 3.5 + Math.sin(t) * .12, 4.5 + Math.sin(t) * .12); c.lineWidth = 34; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,240,215,.22)'; c.stroke();
    c.restore();
  }
  function cup(t) {
    const y = y0(3), at = T[3] - .05, cy = y + 150, z = SK.kf(t, [[at - .2, 1], [CUT[3] + .3, 1.2]], E.sine);
    bg(3, grad(y - H / 2, y + H / 2, [[0, '#2c2413'], [.55, B.dark], [1, '#17170c']]));
    SK.glow(0, cy, 900, '#b98a52', { alpha: .34 });
    head([D.steps[2][0], D.steps[2][1]], y - 660, T[3], CREAM, 124);
    cupAt(0, cy, z, t, 1);
    steam(0, cy + 40, 820, t, 3, .34, 130);
  }
  function place(t) {
    const y = y0(4), at = T[4] - .25, c = ctx(), own = D.name_in_logo;
    bg(4, grad(y - H / 2, y + H / 2, [[0, '#17170c'], [.5, B.dark], [1, '#2c2413']]));
    SK.glow(0, y + 700, 800, '#b98a52', { alpha: .4 });
    cupAt(0, y + 830, .78, t, .6); steam(0, y + 800, 620, t, 3, .3, 120);
    // one paper panel: the logo flat on it, the real map, the address and the hours
    const px = -450, py = y - 730, pw = 900, ph = 1240, mh = 440, my = py + 400;
    rr(px, py, pw, ph, 36, B.paper);
    c.save(); SK.rrPath(px, py, pw, ph, 36); c.clip();
    SK.logo('logo', 0, py + 205, { w: 560, h: own ? 320 : 220 });
    if (!own) SK.label(D.name.toUpperCase(), 0, py + 350, { size: 58, maxW: pw - 90, wt: 640, ls: 4, col: B.dark });
    c.beginPath(); c.rect(px, my, pw, mh); c.clip();
    const s = SK.kf(t, [[at, 1.0], [END, 1.2]], E.sine), P = SK.DATA.place, cy = my + mh * .62;
    SK.map(0, cy, { s, names: 9, nameSize: 30, font: 'Inter', credit: false, clear: [[px + pw - 40, my - 300, 400, 1100], [px - 360, my - 300, 400, 1100], [px, my + mh - 30, pw, 300], [px, my - 270, pw, 300]], own: { col: B.main, w: 16, p: 1 } });
    SK.label(P.credit || '© OpenStreetMap', px + pw - 18, my + 26, { size: 20, wt: 500, col: '#4a5563', align: 'right', stroke: 5, strokeCol: '#fff' });
    c.restore();
    SK.mapPin(0, cy, { t: at + .5, col: B.main, s: 1.4, pulse: true });
    D.address.forEach((a, i) => { const q = inn(t, at + .75 + i * .15, .4); SK.alpha(q, () => SK.label(a, 0, my + mh + 100 + i * 72 + (1 - q) * 24, { size: i ? 50 : 66, maxW: pw - 90, wt: i ? 450 : 660, col: B.dark })); });
    const o = inn(t, T[5] - .05, .4); if (o > 0 && D.hours) SK.alpha(o, () => SK.pill(D.hours, 0, my + mh + 292 + (1 - o) * 24, { size: 54, fill: B.dark, col: '#ffffff', padX: 44 }));
  }
  const stops = [beans, grinder, pour, cup, place];
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      stops.forEach((fn, i) => { const a = i ? CUT[i - 1] : -1, b = i < 4 ? CUT[i] + .65 : 1e9; if (t >= a && t <= b) fn(t); });
    },
    sound: {
      score() {
        const bpm = 92, bars = Math.ceil(END / (240 / bpm)), ch = [['F2', 'A3+C4+E4'], ['D2', 'F3+A3+C4'], ['Bb1', 'D3+F3+A3'], ['C2', 'E3+G3+Bb3']], bass = [], keys_ = [];
        for (let b = 0; b < bars; b++) { const [r, v] = ch[b % 4], k = b * 4; bass.push(`${k} ${r} 1.4`, `${k + 2.5} ${r} 1`); keys_.push(`${k} ${v} 1.5`, `${k + 1.5} ${v} .4`, `${k + 2.5} ${v} 1.2`); }
        return { bpm, drum_gain: .3, events: [
          { inst: 'electric_piano_1', vel: .42, notes: keys_.join('; ') }, { inst: 'acoustic_bass', vel: .6, notes: bass.join('; ') },
          { type: 'drums', from: 0, bars, kit: { kick: 'o.......o.o.....', shaker: '..o...o...o...o.' }, vel: .55 }] };
      },
      sfx() {
        const g = SK.w(1, 'into', T[1] + 1), out = [
          { t: 0, fx: 'crinkle', db: -20, args: { sec: 1.4, dens: 420, seed: 3 } },
          { t: g, fx: 'rumble', db: -20, args: { sec: Math.max(.6, CUT[1] - g) } },
          { t: g, fx: 'crinkle', db: -25, args: { sec: Math.max(.6, CUT[1] - g), dens: 900, seed: 8 } },
          { t: T[2] - .05, fx: 'swoosh_soft', db: -22, args: { sec: 2.2 } },
          { t: T[3] + .1, fx: 'clink', db: -25 }, { t: T[4] + .55, fx: 'pop', db: -20 }, { t: T[4] + .6, fx: 'chime', db: -27 }, { t: T[5], fx: 'pop', db: -24 }];
        CUT.forEach((c) => out.push({ t: c + .05, fx: 'whoosh', db: -23, args: { sec: .5, f0: 260, f1: 1800 } }));
        for (let i = 0; i < 6; i++) out.push({ t: T[2] + .5 + i * .33, fx: 'blip', db: -34, args: { f: 620 + 40 * (i % 3), sec: .05 } });
        return out;
      },
    },
  });
})();
