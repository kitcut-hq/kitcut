/* Warriors: Into the Wild, told by the map -- the pilot: the opening and place 1 of 12 (Sunningrocks).

   The whole film is one picture, the illustrated territory map (images/map.jpg, 4417 x 2475), and
   the world is the map's own pixels: a place's world position is its pixel on the map. The camera
   travels over it; names are lettered by the film (the map has none), cats are medallions that
   walk, swim and fight on it, night is a grade laid over the map. Every cue hangs on a spoken word. */
(function () {
  'use strict';
  const { E, clamp } = SK;
  SK.setStyle('clean', { handheld: .55, grain: .3, vignette: .34, vignetteRGB: '4,8,14' });
  SK.C.paper = '#070d12';
  const W = SK.W, H = SK.H, MW = 4417, MH = 2475, TAU = Math.PI * 2;
  const g = () => SK.ctx();
  const w = (li, word, fb, n = 0, edge = 's') => SK.w(li, word, fb, edge, n);
  const ramp = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (t, a, b, e = E.inOut) => e(ramp(t, a, b));
  const lerp = (a, b, u) => a + (b - a) * u;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const DUR = 72;

  /* ---------------------------------------------------------------- the clock, on the narrator's words */
  const T = {
    murder: w(1, 'a', 2.67), kits: w(2, 'a', 3.71), proph: w(3, 'and', 5.75), title: w(4, 'this', 8.89),
    titleEnd: SK.line(4).end || 12.88,
    four: w(5, 'four', 13.53), thunder: w(5, 'thunderclan', 16.97), river: w(5, 'riverclan', 17.67), wind: w(5, 'windclan', 18.45), shadow: w(5, 'shadowclan', 19.09),
    fly: w(6, 'and', 20.57), here: w(6, 'here', 21.97), sunName: w(6, 'sunningrocks', 22.75),
    boulders: w(7, 'boulders', 24.91), riverName: w(7, 'river', 26.04), hunts: w(7, 'thunderclan', 26.75), says: w(7, 'riverclan', 28.25), theirs: w(7, 'theirs', 29.71),
    night: w(8, 'so', 30.93), moon: w(8, 'half', 32.35), oak: w(8, 'oakheart', 34.11), take: w(8, 'take', 35.35),
    red: w(9, 'redtail', 37.36), fights: w(9, 'fights', 37.94), tiger: w(9, 'tigerclaw', 39.84),
    more: w(10, 'more', 41.78), swim: w(10, 'swimming', 43.74),
    outnum: w(11, 'outnumbered', 45.02), retreat: w(11, 'redtail', 46.12), lostW: w(11, 'sunningrocks', 47.70), lost: w(11, 'lost', 48.32),
    camp: w(12, 'back', 50.06), spot: w(12, 'spottedleaf', 51.48), star: w(12, 'shooting', 52.54), msg: w(12, 'message', 53.78),
    fire: w(13, 'fire', 55.43), fireEnd: SK.line(13).end || 57.63,
    but: w(14, 'but', 58.88), forest: w(14, 'forest', 60.42), rusty: w(14, 'rusty', 62.42), asleep: w(14, 'asleep', 62.96), hereB: w(14, 'here', 64.00),
    next: w(15, 'next', 65.61), jumps: w(15, 'jumps', 66.85), fence: w(15, 'fence', 67.33),
  };
  const CUT = { a: T.murder - .05, b: T.kits - .05, c: T.proph - .05, d: T.title - .06 };

  /* ---------------------------------------------------------------- places (map pixels) */
  const P = {
    sun: [1680, 725], camp: [2420, 1420], shadow: [3320, 630], house: [4150, 1325], fence: [3655, 1338], garden: [3760, 1330],
  };
  const CLAN = {
    thunder: { col: '#ffab45', name: 'THUNDERCLAN', at: [2450, 1760] },
    river: { col: '#58b9f0', name: 'RIVERCLAN', at: [900, 2020] },
    wind: { col: '#d9e8b0', name: 'WINDCLAN', at: [900, 700] },
    shadow: { col: '#b592f2', name: 'SHADOWCLAN', at: [3380, 560] },
  };
  const PINS = [[1680, 725], [2420, 1420], [3900, 1300], [2175, 2150], [2893, 1900], [2190, 470], [3200, 1090], [3313, 620], [983, 640], [600, 860], [900, 200], [1560, 1820]];

  /* ---------------------------------------------------------------- camera: always inside the map */
  const cz = (x, y, z) => {
    const hw = (W / 2 + 14) / z, hh = (H / 2 + 12) / z;
    return [clamp((x - hw) / (MW - 2 * hw)) * (MW - 2 * hw) + hw, clamp((y - hh) / (MH - 2 * hh)) * (MH - 2 * hh) + hh, z];
  };
  const K = (t, x, y, z, e) => [t, cz(x, y, Math.max(z, .447)), e];
  const camera = SK.camera([
    K(0, 2330, 1210, .64), K(CUT.a, 2208, 1237, .5, E.out),
    K(CUT.a + .01, 1700, 735, 1.34), K(CUT.b, 1690, 728, 1.5, E.lin),
    K(CUT.b + .01, 3345, 650, 1.18), K(CUT.c, 3310, 625, 1.33, E.lin),
    K(CUT.c + .01, 2420, 1395, 1.04), K(CUT.d, 2420, 1418, 1.2, E.lin),
    K(CUT.d + .01, 2208, 1237, .52), K(T.four, 2208, 1237, .47, E.out), K(T.fly, 2208, 1237, .452, E.lin),
    K(T.sunName + .1, 1640, 740, 1.16, E.inOut), K(T.night, 1590, 745, 1.28, E.sine),
    K(T.take + .5, 1480, 705, 1.34, E.inOut), K(T.fights + .15, 1640, 745, 1.82, E.inOut), K(T.more - .3, 1650, 770, 1.94, E.sine),
    K(T.more + 1.0, 1420, 775, 1.42, E.inOut), K(T.outnum, 1470, 775, 1.48, E.sine),
    K(T.retreat + .5, 1760, 800, 1.2, E.inOut), K(T.camp - .75, 1740, 790, 1.27, E.sine),
    K(T.camp + .75, 2420, 1410, 1.42, E.inOut), K(T.fire - .1, 2425, 1420, 1.6, E.sine), K(T.but, 2425, 1424, 1.74, E.sine),
    K(T.but + .75, 2520, 1390, 1.02, E.inOut), K(T.forest + .7, 3790, 1300, 1.5, E.inOut), K(T.next, 3770, 1310, 1.6, E.sine),
    K(T.fence + .4, 3690, 1318, 1.72, E.inOut), K(DUR, 3660, 1318, 1.8, E.sine),
  ], [
    { t: T.murder + .12, w: .16, amp: 9 }, { t: T.fights + .05, w: .2, amp: 12 }, { t: T.tiger + .3, w: .2, amp: 12 },
    { t: T.fights + 1.1, w: .14, amp: 6 }, { t: T.tiger + 1.0, w: .14, amp: 6 }, { t: T.lost + .05, w: .2, amp: 11 },
  ]);

  /* ---------------------------------------------------------------- night: a grade over the map
     n 0..1; the light pools round the camera's middle so the action sits in moonlight. */
  function grade(t) {
    let n = .07, edge = [72, 96, 166], mid = [198, 214, 246];
    if (t >= CUT.a && t < CUT.b) { n = 1; edge = [70, 14, 22]; mid = [226, 120, 110]; }
    else if (t >= CUT.b && t < CUT.c) { n = 1; edge = [26, 40, 96]; mid = [130, 160, 214]; }
    else if (t >= CUT.c && t < CUT.d) { n = 1; }
    else if (t >= CUT.d && t < T.fly) n = .34;
    else if (t >= T.fly && t < T.night) n = lerp(.34, 0, ease(t, T.fly + .4, T.sunName));
    else if (t >= T.night) { n = ease(t, T.night, T.night + 1.7); if (t > T.fire - .4) { const f = ease(t, T.fire - .4, T.fire + .5) * (1 - ease(t, T.but, T.but + 1)); edge = [lerp(72, 84, f), lerp(96, 44, f), lerp(166, 66, f)]; } }
    if (n <= 0) return;
    const c = g(), v = SK.view, cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2, r = (v.x1 - v.x0) * .62;
    const mix = (a) => `rgb(${a.map(k => Math.round(lerp(255, k, n))).join(',')})`;
    const gr = c.createRadialGradient(cx, cy, r * .12, cx, cy, r);
    gr.addColorStop(0, mix(mid)); gr.addColorStop(1, mix(edge));
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = gr; c.fillRect(v.x0 - 50, v.y0 - 50, v.x1 - v.x0 + 100, v.y1 - v.y0 + 100); c.restore();
  }
  /** a pool of coloured light on the map (a territory, a lit window, the rocks changing hands) */
  function glow(x, y, r, col, a) {
    if (a <= 0) return;
    const c = g(), gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a; c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }

  /* ---------------------------------------------------------------- lettering on the map */
  function name(str, x, y, size, t0, o = {}) {
    const p = ramp(SK.T, t0, t0 + (o.d ?? .55));
    if (p <= 0) return;
    const c = g();
    c.save(); if (o.rot) { c.translate(x, y); c.rotate(o.rot); c.translate(-x, -y); }
    c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = size * .35;
    SK.txt(str, x, y, { size, font: 'Caveat', wt: 700, col: o.col ?? '#fff3cf', p, mode: 'pop', stroke: size * .16, strokeCol: '#0c1a22', wob: 0, ls: size * .02 });
    c.restore();
  }
  /** spaced capitals (Oswald), in whatever space the context is in */
  function caps(str, x, y, size, o = {}) {
    const c = g(); c.save(); c.globalAlpha *= o.a ?? 1;
    c.font = `${o.wt ?? 600} ${size}px "Oswald"`; c.textBaseline = 'middle';
    const ls = o.ls ?? size * .14, ch = [...str], ws = ch.map(k => c.measureText(k).width + ls), tot = ws.reduce((a, b) => a + b, 0) - ls;
    let cx = o.align === 'left' ? x : o.align === 'right' ? x - tot : x - tot / 2;
    c.textAlign = 'left'; c.lineJoin = 'round';
    for (let i = 0; i < ch.length; i++) {
      if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.strokeCol ?? '#0c1a22'; c.strokeText(ch[i], cx, y); }
      c.fillStyle = o.col ?? '#fff'; c.fillText(ch[i], cx, y); cx += ws[i];
    }
    c.restore(); return tot;
  }
  function rr(c, x, y, ww, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + ww, y, x + ww, y + hh, r); c.arcTo(x + ww, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + ww, y, r); c.closePath(); }

  /* ---------------------------------------------------------------- a cat on the map: a medallion with a face
     o: ring (clan colour), pelt, eye, a, s (extra scale), tag, role, tagA, stripes, spots, fire, sleep, dir */
  function cat(x, y, r, o = {}) {
    const a = o.a ?? 1; if (a <= 0) return;
    const c = g(), t = SK.T, s = (o.s ?? 1);
    r *= s;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(x + r * .12, y + r * 1.02, r * .95, r * .3, 0, 0, TAU); c.fill();
    if (o.fire) glow(x, y, r * 3.4, 'rgba(255,150,40,.85)', .55 + .2 * Math.sin(t * 5.1));
    glow(x, y, r * 2.3, o.ring, .32);
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#0d1820'; c.fill();
    c.lineWidth = r * .17; c.strokeStyle = o.ring; c.stroke();
    c.beginPath(); c.arc(x, y, r * .8, 0, TAU); c.lineWidth = r * .03; c.strokeStyle = 'rgba(255,255,255,.22)'; c.stroke();
    // the face, drawn at r = 34
    c.translate(x, y + r * .1); c.scale(r / 34, r / 34);
    const pelt = o.pelt ?? '#b9794a', dark = o.dark ?? 'rgba(0,0,0,.34)';
    c.fillStyle = pelt; c.lineJoin = 'round';
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 21, -6); c.lineTo(k * 18, -27); c.lineTo(k * 3, -16); c.closePath(); c.fill(); }
    c.beginPath(); c.ellipse(0, 1, 21.5, 17, 0, 0, TAU); c.fill();
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 19, 4); c.lineTo(k * 27, 9); c.lineTo(k * 18, 12); c.closePath(); c.fill(); }
    c.fillStyle = dark; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 17.5, -9); c.lineTo(k * 16.5, -21); c.lineTo(k * 8, -15); c.closePath(); c.fill(); }
    if (o.stripes) { c.strokeStyle = 'rgba(20,10,4,.6)'; c.lineWidth = 2.6; c.lineCap = 'round'; for (const k of [-6, 0, 6]) { c.beginPath(); c.moveTo(k, -15); c.lineTo(k * .6, -8); c.stroke(); } for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 20, 0); c.lineTo(k * 13, 2); c.stroke(); } }
    if (o.spots) { c.fillStyle = o.spots; for (const [sx, sy, sr] of [[-11, -9, 5.5], [9, 9, 5], [13, -5, 3.6], [-6, 11, 3.2]]) { c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill(); } }
    // eyes: they blink now and then (a pure function of t), and stay shut when asleep
    const bl = o.sleep ? 0 : 1 - Math.max(0, 1 - Math.abs(((t * .37 + (o.seed ?? 0) * .61) % 1) - .5) * 40);
    for (const k of [-1, 1]) {
      c.save(); c.translate(k * 8.6, -.5); c.rotate(k * -.22);
      if (bl > .15) { c.fillStyle = o.eye ?? '#ffd65a'; c.beginPath(); c.ellipse(0, 0, 4.9, 3.5 * bl, 0, 0, TAU); c.fill(); c.fillStyle = '#10161a'; c.beginPath(); c.ellipse(0, 0, 1.25, 3.1 * bl, 0, 0, TAU); c.fill(); }
      else { c.strokeStyle = '#10161a'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4.5, 0); c.quadraticCurveTo(0, 2.6, 4.5, 0); c.stroke(); }
      c.restore();
    }
    c.fillStyle = '#2a1512'; c.beginPath(); c.moveTo(-2.6, 6); c.lineTo(2.6, 6); c.lineTo(0, 9); c.closePath(); c.fill();
    c.restore();
    if (o.tag && (o.tagA ?? 1) > 0) {
      const ta = (o.tagA ?? 1) * a, fs = Math.max(20, r * .6), y0 = y + r + fs * .95 + (o.tagDy ?? 0); x += o.tagDx ?? 0;
      c.save(); c.globalAlpha *= ta;
      c.font = `600 ${fs}px "Oswald"`; const tw1 = c.measureText(o.tag).width + fs * .14 * o.tag.length;
      c.font = `500 ${fs * .62}px "Oswald"`; const tw2 = o.role ? c.measureText(o.role).width + fs * .05 * o.role.length : 0;
      const bw = Math.max(tw1, tw2) + fs * 1.1, bh = o.role ? fs * 2.15 : fs * 1.45;
      c.fillStyle = 'rgba(8,16,22,.86)'; rr(c, x - bw / 2, y0 - fs * .72, bw, bh, fs * .32); c.fill();
      c.fillStyle = o.ring; c.fillRect(x - bw / 2 + fs * .32, y0 - fs * .72, bw - fs * .64, Math.max(2.5, fs * .09));
      c.restore();
      caps(o.tag, x, y0 + fs * .02, fs, { a: ta, col: '#fff7e6' });
      if (o.role) caps(o.role, x, y0 + fs * .9, fs * .62, { a: ta, col: o.ring, wt: 500, ls: fs * .05 });
    }
  }
  /** where a thing is at t: keys [[t, [x, y]], ...], eased between */
  const track = (keys, e = E.inOut) => (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const u = e(ramp(t, keys[i - 1][0], keys[i][0])), a = keys[i - 1][1], b = keys[i][1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; }
    return keys[keys.length - 1][1];
  };
  /** the little hop of a walk, while a track is moving */
  const moving = (tr, t) => { const a = tr(t - .06), b = tr(t + .06); return Math.hypot(b[0] - a[0], b[1] - a[1]) > .6; };
  const hop = (tr, t, seed = 0) => moving(tr, t) ? -Math.abs(Math.sin(t * 13 + seed)) * 7 : 0;

  /* ---------------------------------------------------------------- effects */
  function ring(x, y, r, col, a, lw = 4) { if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.restore(); }
  function ripple(x, y, t0, o = {}) { // rings widening on water
    const c = g(), d = SK.T - t0, life = o.life ?? 1.3; if (d < 0 || d > life) return;
    for (let k = 0; k < 2; k++) { const u = clamp(d / life - k * .22); if (u <= 0) continue; c.save(); c.globalAlpha *= (1 - u) * .7; c.strokeStyle = '#d6f6ff'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 10 + u * (o.r ?? 46), (10 + u * (o.r ?? 46)) * .55, 0, 0, TAU); c.stroke(); c.restore(); }
  }
  function slash(x, y, t0, s = 1, rot = -.55) { // three claw marks, then they fade
    const c = g(), d = SK.T - t0; if (d < 0 || d > .6) return;
    const p = E.out(clamp(d / .12)), a = 1 - clamp((d - .22) / .38);
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha *= a; c.lineCap = 'round';
    for (let k = -1; k <= 1; k++) {
      const y0 = k * 20, x0 = -64 + Math.abs(k) * 8, x1 = x0 + (128 - Math.abs(k) * 16) * p;
      c.strokeStyle = 'rgba(214,40,40,.9)'; c.lineWidth = 8; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 - 16, x1, y0 + 5); c.stroke();
      c.strokeStyle = '#fff4ea'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 - 16, x1, y0 + 5); c.stroke();
    }
    c.restore();
  }
  function clash(x, y, t0, s = 1) { // an impact: a flash, a shock ring, spikes of light
    const c = g(), d = SK.T - t0; if (d < 0 || d > .6) return;
    const u = d / .6;
    glow(x, y, 190 * s, 'rgba(255,236,190,.95)', (1 - u) * .8);
    ring(x, y, (26 + u * 150) * s, '#fff1cf', (1 - u) * .9, 5 * s);
    c.save(); c.translate(x, y); c.globalAlpha *= 1 - u; c.strokeStyle = '#fff6dc'; c.lineCap = 'round';
    for (let i = 0; i < 11; i++) { const an = i / 11 * TAU + rnd(i + t0) * .5, r0 = (30 + u * 70) * s, r1 = r0 + (26 + rnd(i * 3 + t0) * 44) * s * (1 - u * .5); c.lineWidth = (3 + rnd(i * 7) * 3) * s; c.beginPath(); c.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); c.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); c.stroke(); }
    c.restore();
  }
  function dashed(pts, col, p, lw = 6) { // a route drawn along its points up to p
    if (p <= 0) return; const c = g(); let tot = 0; const L = [0];
    for (let i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(tot); }
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.setLineDash([2, lw * 2.6]); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6;
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { if (L[i] <= tot * p) c.lineTo(pts[i][0], pts[i][1]); else { const u = (tot * p - L[i - 1]) / (L[i] - L[i - 1]); c.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); break; } }
    c.stroke(); c.restore();
  }
  function pin(x, y, t0, col = '#ffd98a', s = 1) { // a marker that drops and keeps pulsing
    const d = SK.T - t0; if (d < 0) return; const c = g(), p = E.back(clamp(d / .32)), pu = (d * .9) % 1;
    ring(x, y, (16 + pu * 60) * s, col, (1 - pu) * .7 * clamp(d / .2), 4 * s);
    glow(x, y, 120 * s, col, .5 * p);
    c.save(); c.translate(x, y); c.scale(p * s, p * s);
    c.fillStyle = col; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.fillStyle = '#0d1820'; c.beginPath(); c.arc(0, 0, 6.5, 0, TAU); c.fill();
    c.restore();
  }

  /* ---------------------------------------------------------------- the cast of the battle */
  const TH = { ring: CLAN.thunder.col }, RV = { ring: CLAN.river.col };
  const CAT = {
    redtail: { ...TH, pelt: '#5a3b2c', spots: '#c8652c', eye: '#ffc34a', seed: 1 },
    tiger: { ...TH, pelt: '#4a3524', stripes: true, eye: '#ffb52e', seed: 2 },
    mouse: { ...TH, pelt: '#8d7460', eye: '#ffe07a', seed: 3 },
    oak: { ...RV, pelt: '#9b5a34', eye: '#ffd65a', seed: 4 },
    rv: (i) => ({ ...RV, pelt: ['#8f9aa3', '#5b6670', '#c9c2b4', '#6f5a4a', '#a9adb2'][i % 5], eye: ['#9fe0a0', '#ffd65a'][i % 2], seed: 5 + i }),
    spot: { ...TH, pelt: '#6b4a3a', spots: '#e79a52', eye: '#f6c56a', seed: 11 },
    rusty: { ring: '#ff8a2a', pelt: '#f2913a', eye: '#7fe08a', seed: 12, stripes: true },
  };
  // ThunderClan's patrol: out of the trees onto the rocks, the fight, the retreat into the trees
  const RET = T.retreat + .15;
  const thunder = [
    { who: 'redtail', tr: track([[T.hunts, [2120, 640]], [T.hunts + 1.3, [1790, 655]], [T.red - .2, [1790, 655]], [T.fights, [1668, 690]], [RET, [1690, 700]], [RET + 1.5, [2040, 930]]]) },
    { who: 'tiger', tr: track([[T.hunts + .2, [2150, 800]], [T.hunts + 1.6, [1830, 790]], [T.tiger - .5, [1830, 790]], [T.tiger + .3, [1700, 792]], [RET + .15, [1720, 800]], [RET + 1.6, [2075, 985]]]) },
    { who: 'mouse', tr: track([[T.hunts + .4, [2080, 930]], [T.hunts + 1.9, [1760, 880]], [T.fights + .5, [1760, 880]], [T.fights + 1.3, [1640, 868]], [RET + .3, [1680, 880]], [RET + 1.75, [2010, 1010]]]) },
  ];
  // RiverClan: three on the far bank, then across the stepping stones; Oakheart leads
  const river = [
    { who: 'oak', tr: track([[T.says, [1150, 800]], [T.oak - .75, [1215, 800]], [T.oak - .1, [1325, 782]], [T.oak + .55, [1395, 812]], [T.take + .15, [1500, 730]], [T.fights, [1612, 690]]]) },
    { who: 0, tr: track([[T.says + .15, [1105, 905]], [T.oak - .3, [1200, 850]], [T.oak + .5, [1330, 790]], [T.take + .5, [1440, 820]], [T.tiger + .3, [1640, 792]]]) },
    { who: 1, tr: track([[T.says + .3, [1185, 975]], [T.oak, [1215, 900]], [T.oak + .9, [1345, 800]], [T.take + .9, [1450, 880]], [T.fights + 1.3, [1582, 868]]]) },
  ];
  // the swimmers: off the far bank, through the water, up the shore below the rocks
  const swimmers = [0, 1, 2, 3, 4].map(i => {
    // the river runs at a slant: each swimmer enters and leaves it at its own bank
    const y0 = 650 + i * 64, t0 = T.more - .25 + i * .16, xin = 1266 + (y0 - 650) * .42, xout = 1408 + (y0 - 650) * .26, t1 = T.swim + .55 + i * .16;
    return { i, t0, t1, tw: t0 + .45, tr: track([[t0, [xin - 62, y0]], [t0 + .45, [xin, y0 + 4]], [t1, [xout, y0 + 20]], [t1 + .8, [1500 + (i % 2) * 70, y0 + 30 - i * 10]]], E.sine) };
  });
  const FIGHT = [[1640, 690], [1670, 792], [1611, 868]];

  function battle(t) {
    const c = g();
    // the contested ground, by day: each Clan's light on its own bank
    const dayA = ease(t, T.hunts - .2, T.hunts + .6) * (1 - ease(t, T.night, T.night + 1.2));
    glow(1960, 760, 560, 'rgba(255,165,60,.55)', dayA * .5);
    glow(1080, 880, 520, 'rgba(70,170,240,.6)', ease(t, T.says - .2, T.says + .6) * (1 - ease(t, T.night, T.night + 1.2)) * .5);
    // "the rocks are theirs?" -- a ring round the rocks that flickers between the two colours
    const q = ease(t, T.theirs - .9, T.theirs - .3) * (1 - ease(t, T.night + .4, T.night + 1.2));
    if (q > 0) { c.save(); c.globalAlpha *= q; c.setLineDash([26, 18]); c.lineDashOffset = -t * 60; c.lineWidth = 7; c.strokeStyle = Math.floor(t * 3.2) % 2 ? CLAN.river.col : CLAN.thunder.col; c.beginPath(); c.ellipse(1690, 745, 318, 200, -.12, 0, TAU); c.stroke(); c.restore(); }
    // the rocks change hands
    const lostA = ease(t, T.lostW, T.lost + .2);
    glow(1690, 735, 470, 'rgba(60,160,255,.85)', lostA * (.55 + .12 * Math.sin(t * 4)));
    if (lostA > 0) { c.save(); c.globalAlpha *= lostA; c.lineWidth = 8; c.strokeStyle = CLAN.river.col; c.shadowColor = CLAN.river.col; c.shadowBlur = 26; c.beginPath(); c.ellipse(1690, 735, 330, 215, -.12, 0, TAU); c.stroke(); c.restore(); }

    // the retreat's route into the trees
    dashed([[1700, 720], [1820, 800], [1930, 880], [2050, 950]], CLAN.thunder.col, ease(t, RET, RET + 1.3) * (t < T.camp + 1 ? 1 : 0), 7);

    // water: the stones Oakheart crosses, then the swimmers
    for (const s of swimmers) {
      if (t < s.t0 || t > s.t1 + 1.6) continue;
      const inWater = t > s.tw + .05 && t < s.t1;
      for (let k = 0; k < 7; k++) { const tk = s.tw + .2 + k * .36; if (tk < s.t1 - .05) { const [rx, ry] = s.tr(tk); ripple(rx, ry + 12, tk, { r: 40 }); } }
      const [x, y] = s.tr(t), a = ramp(t, s.t0, s.t0 + .3);
      if (inWater) { // a wake behind the head
        const [bx, by] = s.tr(t - .1), an = Math.atan2(y - by, x - bx);
        c.save(); c.translate(x, y + 6); c.rotate(an); c.globalAlpha *= .55 * a; c.strokeStyle = '#e4fbff'; c.lineWidth = 3; c.lineCap = 'round';
        for (const k of [-1, 1]) { c.beginPath(); c.moveTo(-20, k * 12); c.lineTo(-50, k * 25); c.stroke(); }
        c.restore();
      }
      cat(x, y + (inWater ? Math.sin(t * 9 + s.i) * 3 : hop(s.tr, t, s.i)), inWater ? 23 : 28, { ...CAT.rv(s.i + 2), a });
    }
    for (const [k, tk] of [[0, T.oak - .1], [0, T.oak + .5], [1, T.oak + .45], [2, T.oak + .85]]) { const [rx, ry] = river[k].tr(tk); ripple(rx, ry + 16, tk, { r: 34, life: 1 }); }

    // RiverClan
    const rvA = ramp(t, T.says - .05, T.says + .35);
    river.forEach((m, i) => {
      if (t < T.says - .05) return;
      let [x, y] = m.tr(t);
      const fp = FIGHT[i], inFight = t > (i === 0 ? T.fights : i === 1 ? T.tiger + .3 : T.fights + 1.3) && t < RET;
      if (inFight) { x = fp[0] - 34 + Math.sin(t * 17 + i) * 7; y = fp[1] + Math.cos(t * 13 + i * 2) * 6; }
      if (t >= RET) { x = fp[0] - 10 + i * 6; y = fp[1]; }
      const o = m.who === 'oak' ? { ...CAT.oak, tag: 'OAKHEART', role: 'RiverClan deputy', tagDx: -128 * ease(t, T.red - .3, T.red + .1), tagDy: -80 * ease(t, T.red - .3, T.red + .1), tagA: ramp(t, T.oak - .1, T.oak + .3) * (1 - ramp(t, T.more - .2, T.more + .3)) } : CAT.rv(m.who);
      cat(x, y + (inFight ? 0 : hop(m.tr, t, i)), m.who === 'oak' ? 35 : 29, { ...o, a: rvA * (i > 0 ? ramp(t, T.says + i * .15, T.says + i * .15 + .35) : 1) });
    });
    // ThunderClan
    thunder.forEach((m, i) => {
      const t0 = T.hunts + i * .2; if (t < t0) return;
      let [x, y] = m.tr(t);
      const fp = FIGHT[i], inFight = t > (i === 0 ? T.fights : i === 1 ? T.tiger + .3 : T.fights + 1.3) && t < RET;
      if (inFight) { x = fp[0] + 34 + Math.sin(t * 16 + i * 3) * 7; y = fp[1] + Math.cos(t * 12 + i) * 6; }
      const gone = 1 - ramp(t, RET + 1.0, RET + 1.7);
      const named = m.who === 'redtail' ? { tag: 'REDTAIL', role: 'ThunderClan deputy', tagDx: 132, tagDy: -80, tagA: ramp(t, T.red - .1, T.red + .3) * (1 - ramp(t, T.more - .1, T.more + .3)) }
        : m.who === 'tiger' ? { tag: 'TIGERCLAW', role: 'ThunderClan warrior', tagDx: 142, tagDy: -84, tagA: ramp(t, T.tiger - .1, T.tiger + .3) * (1 - ramp(t, T.more + .2, T.more + .6)) } : {};
      cat(x, y + (inFight ? 0 : hop(m.tr, t, i + 4)), m.who === 'tiger' ? 40 : m.who === 'redtail' ? 35 : 29, { ...CAT[m.who], ...named, a: ramp(t, t0, t0 + .35) * gone });
    });

    // blows: the first on "fights", Tigerclaw's, and a scuffle that keeps going until the retreat
    clash(FIGHT[0][0], FIGHT[0][1], T.fights + .02, 1.15); slash(FIGHT[0][0], FIGHT[0][1] - 4, T.fights + .05, .95);
    clash(FIGHT[1][0], FIGHT[1][1], T.tiger + .3, 1.25); slash(FIGHT[1][0], FIGHT[1][1], T.tiger + .33, 1.0, .5);
    clash(FIGHT[2][0], FIGHT[2][1], T.fights + 1.3, .9);
    for (let k = 0; k < 16; k++) { const tk = T.fights + .75 + k * .47; if (tk > RET - .2) break; const f = FIGHT[k % 3]; if (k % 3 === 1 && tk < T.tiger + .5) continue; if (k % 3 === 2 && tk < T.fights + 1.5) continue; clash(f[0] + (rnd(k) - .5) * 30, f[1] + (rnd(k + 9) - .5) * 24, tk, .55 + rnd(k + 3) * .25); if (k % 4 === 1) slash(f[0], f[1], tk, .7, rnd(k) > .5 ? .5 : -.55); }
  }

  /* ---------------------------------------------------------------- scenes on the map */
  function opening(t) {
    if (t < CUT.a) PINS.forEach(([x, y], i) => pin(x, y, .0 + i * .13 - .3, i % 3 === 0 ? '#ff7a52' : '#ffd98a', 2.1));
    if (t >= CUT.a && t < CUT.b) { // a murder
      glow(P.sun[0], P.sun[1], 560, 'rgba(255,60,50,.8)', .35 + .1 * Math.sin(t * 9));
      slash(1700, 735, T.murder + .1, 3.2);
    }
    if (t >= CUT.b && t < CUT.c) { // stolen kits: eyes open in the pines
      const c = g();
      [[3020, 560], [3170, 690], [3420, 500], [3560, 640], [3660, 760], [3110, 800], [3290, 420], [3480, 820], [2960, 700], [3700, 540]].forEach(([x, y], i) => {
        const o = E.out(ramp(t, T.kits + i * .13, T.kits + i * .13 + .25)); if (o <= 0) return;
        glow(x, y, 70, 'rgba(255,210,60,.9)', .5 * o);
        for (const k of [-1, 1]) { c.save(); c.translate(x + k * 13, y); c.rotate(k * -.2); c.fillStyle = '#ffe14a'; c.beginPath(); c.ellipse(0, 0, 9, 6 * o, 0, 0, TAU); c.fill(); c.fillStyle = '#10161a'; c.beginPath(); c.ellipse(0, 0, 2, 5.4 * o, 0, 0, TAU); c.fill(); c.restore(); }
      });
    }
    if (t >= CUT.c && t < CUT.d) glow(P.camp[0], P.camp[1], 520, 'rgba(255,170,70,.8)', .25 + .3 * ease(t, T.proph + .5, T.proph + 1.6));
    // the four Clans
    if (t >= T.four - .5 && t < T.sunName) {
      const out = 1 - ease(t, T.fly + .1, T.fly + .8);
      for (const k of ['thunder', 'river', 'wind', 'shadow']) {
        const C = CLAN[k], t0 = T[k], a = E.out(ramp(t, t0, t0 + .35)) * out, i4 = ['thunder', 'river', 'wind', 'shadow'].indexOf(k);
        const pre = ease(t, T.four + i4 * .45, T.four + i4 * .45 + .9) * out;
        glow(C.at[0], C.at[1] - 60, 820, C.col, .2 * pre * (.8 + .2 * Math.sin(t * 2.4 + i4)) + .3 * a);
        if (pre > 0 && a < 1) ring(C.at[0], C.at[1] - 60, 120 + ((t * .8 + i4 * .25) % 1) * 420, C.col, (1 - ((t * .8 + i4 * .25) % 1)) * .55 * pre * (1 - a), 9);
        if (a <= 0) continue;
        const s = 1 + (1 - E.out(ramp(t, t0, t0 + .28))) * .5;
        SK.at(C.at[0], C.at[1], 0, s, () => {
          cat(0, -215, 124, { ring: C.col, pelt: { thunder: '#c9793a', river: '#8f9aa3', wind: '#b9a487', shadow: '#3b3440' }[k], eye: { thunder: '#ffd65a', river: '#a6e6b0', wind: '#ffe07a', shadow: '#ffb52e' }[k], a, seed: 20 + k.length });
          caps(C.name, 0, 0, 168, { a, col: '#fff7e6', stroke: 22, strokeCol: '#0b161d', wt: 700, ls: 12 });
        });
      }
    }
  }
  function sunning(t) {
    if (t < T.fly || t > T.camp + 1.2) return;
    pin(P.sun[0], P.sun[1] - 10, T.here, '#ffd98a', 1.5 * (1 - ease(t, T.boulders - .3, T.boulders + .3)));
    const nameOut = 1 - ease(t, T.oak - .6, T.oak - .1);
    SK.alpha(nameOut, () => name('Sunningrocks', 1700, 470, 112, T.sunName));
    SK.alpha(1 - ease(t, T.night + .3, T.night + 1.1), () => name('River', 1262, 900, 76, T.riverName - .15, { rot: 1.2, col: '#d8f3f2' }));
    // sun on the boulders
    if (t > T.boulders - .2 && t < T.night + 1) [[1560, 600], [1760, 632], [1500, 690], [1650, 700], [1720, 770], [1520, 800], [1880, 760]].forEach(([x, y], i) => { const d = (t - T.boulders + .1 - i * .11); if (d > 0) SK.sparkle(x, y - 14, 30, (.55 + .45 * Math.sin(t * 5 + i * 2)) * clamp(d / .2) * (1 - ease(t, T.night, T.night + 1)), i + 3, '#fff6d0'); });
    battle(t);
  }
  function campScene(t) {
    if (t < T.camp - .9 || t > T.forest + 1.2) return;
    SK.alpha(1 - ease(t, T.fire - .5, T.fire - .1), () => name('ThunderClan Camp', 2420, 1225, 96, T.camp + .25));
    glow(P.camp[0], P.camp[1] + 10, 380, 'rgba(255,190,110,.8)', .25 * ease(t, T.camp, T.camp + 1) + .5 * ease(t, T.star + .3, T.star + .9) * (1 - ease(t, T.fire, T.fire + 1.2)));
    const ba = ramp(t, T.camp + .35, T.camp + .7);
    cat(2545, 1400, 46, { ring: CLAN.thunder.col, pelt: '#7d8fa6', eye: '#8fd0ff', seed: 9, a: ba, s: 1 + (1 - E.out(ba)) * .4, tag: 'BLUESTAR', role: 'ThunderClan leader', tagA: ramp(t, T.camp + .5, T.camp + .9) * (1 - ramp(t, T.fire - .5, T.fire - .1)) });
    const sa = ramp(t, T.spot - .35, T.spot);
    cat(2325, 1462, 46, { ...CAT.spot, a: sa, s: 1 + (1 - E.out(sa)) * .4, tag: 'SPOTTEDLEAF', role: 'medicine cat', tagA: ramp(t, T.spot - .1, T.spot + .3) * (1 - ramp(t, T.fire - .5, T.fire - .1)) });
    // the fire she reads in the star
    const f = ease(t, T.fire - .1, T.fire + .6) * (1 - ease(t, T.but + .2, T.but + 1.1));
    glow(2430, 1440, 620, 'rgba(255,120,30,.9)', f * (.5 + .12 * Math.sin(t * 7)));
  }
  function twoleg(t) {
    if (t < T.forest) return;
    name('Twolegplace', 3960, 1118, 96, T.forest + .75);
    for (const [wx, wy, k] of [[4150, 1322, 0], [4085, 1398, 1], [4240, 1398, 2], [4170, 1490, 3], [4130, 1052, 4]]) glow(wx, wy, 90, 'rgba(255,214,120,.9)', ease(t, T.forest + .5, T.forest + 1.1) * (.28 + .16 * Math.sin(t * 2.6 + k * 1.7)));
    const lit = ease(t, T.rusty - .5, T.rusty + .2);
    glow(4150, 1322, 230, 'rgba(255,205,110,.95)', lit * (.6 + .15 * Math.sin(t * 3.3)));
    // Rusty: asleep by the house, then up on the fence post that looks into the forest
    const a = E.out(ramp(t, T.rusty - .15, T.rusty + .2));
    const u = ease(t, T.next + .55, T.jumps + .15), [x0, y0] = [3985, 1352], [x1, y1] = P.fence;
    const x = lerp(x0, x1, u), y = lerp(y0, y1, u) - (u > 0 && u < 1 ? Math.abs(Math.sin(u * Math.PI * 4)) * 16 : 0);
    
    cat(x, y, 37, { ...CAT.rusty, fire: true, a, s: 1 + (1 - a) * .5, sleep: t < T.next + .35, tag: 'RUSTY', role: 'house cat', tagA: ramp(t, T.rusty, T.rusty + .3) });
    if (t > T.asleep - .1 && t < T.next + .3) { const c = g(); for (let k = 0; k < 3; k++) { const ph = ((t * .55 + k / 3) % 1); c.save(); c.globalAlpha *= (1 - ph) * a; c.font = `700 ${30 + ph * 26}px "Caveat"`; c.fillStyle = '#fff3cf'; c.fillText('z', x0 + 44 + ph * 46, y0 - 46 - ph * 80); c.restore(); } }
    // the way into the forest, from the fence
    const ar = ease(t, T.fence + .1, T.fence + 1.1);
    dashed([[3545, 1338], [3460, 1345], [3370, 1380], [3290, 1440], [3230, 1520]], '#ffd98a', ar, 7);
    SK.alpha(ease(t, T.fence + .7, T.fence + 1.2), () => name('the forest', 3330, 1300, 70, T.fence + .7, { col: '#ffd98a' }));
    if (ar > .95) ring(3572, 1338, 50 + ((t * 1.1) % 1) * 46, '#ff9a3c', 1 - ((t * 1.1) % 1), 4);
  }

  /* ---------------------------------------------------------------- over the picture, in screen space */
  function big(str, t0, t1, o = {}) { // one of the opening's three words
    const t = SK.T; if (t < t0 || t >= t1) return;
    const c = g(), p = E.out(ramp(t, t0, t0 + .16)), s = 1.5 - .5 * p + (t - t0) * .035, size = o.size ?? 176;
    c.save(); c.translate(W / 2, H * .5); c.scale(s, s); c.globalAlpha = p;
    c.font = `900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 44; c.lineWidth = 16; c.strokeStyle = 'rgba(6,10,14,.9)'; c.strokeText(str, 0, 0);
    c.shadowBlur = 0; c.fillStyle = o.col ?? '#fff3e2'; c.fillText(str, 0, 0);
    c.restore();
  }
  function band(y0, y1, a) { const c = g(), gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(4,9,13,0)'); gr.addColorStop(.5, `rgba(4,9,13,${a})`); gr.addColorStop(1, 'rgba(4,9,13,0)'); c.fillStyle = gr; c.fillRect(0, y0, W, y1 - y0); }
  function star(t0, d, from, to) { // a shooting star across the frame
    const t = SK.T, u = (t - t0) / d; if (u < 0 || u > 1.25) return;
    const c = g(), e = E.out(clamp(u)), x = lerp(from[0], to[0], e), y = lerp(from[1], to[1], e), tu = clamp(e - .3 - Math.max(0, u - 1) * 2.2), tx = lerp(from[0], to[0], tu), ty = lerp(from[1], to[1], tu), fade = 1 - clamp((u - .9) / .35);
    const gr = c.createLinearGradient(tx, ty, x, y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,246,214,.95)');
    const fl = Math.max(0, 1 - Math.abs(u - .55) / .45); c.save(); c.globalAlpha = fl * .16; c.fillStyle = '#fff1cf'; c.fillRect(0, 0, W, H); c.restore();
    c.save(); c.globalAlpha = fade; c.lineCap = 'round'; c.strokeStyle = gr; c.lineWidth = 16; c.shadowColor = '#ffe9b0'; c.shadowBlur = 44; c.beginPath(); c.moveTo(tx, ty); c.lineTo(x, y); c.stroke();
    c.fillStyle = '#fffdf2'; c.shadowBlur = 70; c.beginPath(); c.arc(x, y, 19, 0, TAU); c.fill();
    c.restore();
    SK.sparkle(x, y, 110, fade, 5, '#fff6d0');
  }
  function overlay(t) {
    const c = g();
    // the cuts: a dip to black two frames wide, so each word lands with a blink
    for (const k of [CUT.a, CUT.b, CUT.c, CUT.d]) { const d = Math.abs(t - k - .005); if (d < .07) { c.fillStyle = `rgba(3,6,9,${1 - d / .07})`; c.fillRect(0, 0, W, H); } }
    // 0: the hook, in type, from the first frame
    if (t < CUT.a) {
      band(H * .5, H * 1.1, .82);
      const words = [['EVERY', 0], ['PLACE', .51], ['HIDES', 1.35], ['A', 1.69], ['STORY', 1.85]];
      c.save(); c.font = '900 112px "Playfair Display"'; c.textBaseline = 'middle'; c.textAlign = 'left';
      const sp = 32, ws = words.map(([s]) => c.measureText(s).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
      let x = W / 2 - tot / 2;
      words.forEach(([s, tw0], i) => {
        const p = E.out(ramp(t, tw0 - .1, tw0 + .14)); // the sentence stands on frame 0, dim; each word lights as it is said
        c.globalAlpha = .34 + .66 * p; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 30; c.fillStyle = s === 'STORY' && p > .5 ? '#ffb347' : '#fff3e2'; c.save(); c.translate(x + ws[i] / 2, H * .8); c.scale(1 + .1 * Math.sin(p * Math.PI), 1 + .1 * Math.sin(p * Math.PI)); c.fillText(s, -ws[i] / 2, 0); c.restore();
        x += ws[i] + sp;
      });
      c.restore();
    }
    big('A MURDER', T.murder, CUT.b, { col: '#ffe6df' });
    big('STOLEN KITS', T.kits + .12, CUT.c, { size: 160 });
    big('A PROPHECY', T.proph + .4, CUT.d, { size: 164, col: '#ffe2b0' });
    star(T.proph + .15, 1.0, [W * .08, H * .1], [W * .8, H * .34]);

    // the title
    if (t >= CUT.d && t < T.four + .6) {
      const a = ease(t, CUT.d + .05, CUT.d + .5) * (1 - ease(t, T.four - .1, T.four + .5));
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(4,9,13,.5)'; c.fillRect(0, 0, W, H); c.restore();
      const k = ease(t, T.title, T.title + .5, E.out);
      caps('WARRIORS', W / 2, H * .34 + (1 - k) * 20, 54, { a: a * k, col: '#ffb347', ls: 26 });
      const k2 = ease(t, w(4, 'into', 10.09) - .15, w(4, 'into', 10.09) + .4, E.out);
      c.save(); c.globalAlpha = a * k2; c.font = '900 190px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 40; c.fillStyle = '#fff3e2';
      c.translate(W / 2, H * .5); c.scale(1.08 - .08 * k2 + (t - T.title) * .006, 1.08 - .08 * k2 + (t - T.title) * .006); c.fillText('Into the Wild', 0, 0); c.restore();
      const k3 = ease(t, w(4, 'told', 11.33) - .1, w(4, 'told', 11.33) + .45, E.out);
      c.save(); c.globalAlpha = a * k3; c.font = 'italic 400 62px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 24; c.fillStyle = '#ffe2b0'; c.fillText('told one place at a time', W / 2, H * .665 + (1 - k3) * 18); c.restore();
      // twelve places: the row the whole film walks along
      const kk = ease(t, w(4, 'place', 11.77), w(4, 'place', 11.77) + .9);
      for (let i = 0; i < 12; i++) { const p = E.back(clamp(kk * 12 - i)); if (p <= 0) continue; c.save(); c.globalAlpha = a; c.translate(W / 2 + (i - 5.5) * 46, H * .775); c.scale(p, p); c.fillStyle = i === 0 ? '#ffb347' : 'rgba(255,243,226,.5)'; c.beginPath(); c.arc(0, 0, i === 0 ? 11 : 7, 0, TAU); c.fill(); c.restore(); }
    }

    // where we are: place 1 of 12
    const chipIn = ease(t, T.sunName - .1, T.sunName + .4, E.out), toNext = ease(t, T.forest + .55, T.forest + 1.05);
    if (chipIn > 0) {
      const x = 64 - (1 - chipIn) * 40, y = 62;
      c.save(); c.globalAlpha = chipIn; c.fillStyle = 'rgba(6,13,18,.8)'; rr(c, x - 22, y - 34, 478, 124, 16); c.fill(); c.fillStyle = '#ffb347'; c.fillRect(x - 22, y - 34, 7, 124); c.restore();
      const label = toNext > .5 ? 'NEXT  ·  PLACE 2 OF 12' : 'PLACE 1 OF 12  ·  PROLOGUE';
      const place = toNext > .5 ? 'TWOLEGPLACE' : 'SUNNINGROCKS';
      const sw = toNext > .5 ? ease(t, T.forest + .8, T.forest + 1.2, E.out) : 1;
      caps(label, x + 6, y - 6, 25, { align: 'left', col: '#ffb347', a: chipIn, ls: 4.5 });
      caps(place, x + 6 + (1 - sw) * 22, y + 37, 43, { align: 'left', col: '#fff7e6', a: chipIn * sw, wt: 700, ls: 4 });
      for (let i = 0; i < 12; i++) { c.save(); c.globalAlpha = chipIn; c.fillStyle = i === 0 || (i === 1 && toNext > .5 && Math.floor(t * 3) % 2) ? '#ffb347' : 'rgba(255,243,226,.36)'; c.beginPath(); c.arc(x + 12 + i * 22, y + 74, i === 0 ? 6 : 4.5, 0, TAU); c.fill(); c.restore(); }
    }
    // the half moon
    const mo = ease(t, T.moon - .25, T.moon + .35, E.out) * (1 - ease(t, T.forest + .2, T.forest + .9));
    if (mo > 0) {
      const mx = W - 150, my = 140 - (1 - mo) * 40, r = 58;
      c.save(); c.globalAlpha = mo; const gr = c.createRadialGradient(mx, my, r * .5, mx, my, r * 3.4); gr.addColorStop(0, 'rgba(210,228,255,.5)'); gr.addColorStop(1, 'rgba(210,228,255,0)'); c.fillStyle = gr; c.fillRect(mx - r * 3.5, my - r * 3.5, r * 7, r * 7);
      c.fillStyle = 'rgba(30,44,66,.92)'; c.beginPath(); c.arc(mx, my, r, 0, TAU); c.fill();
      c.fillStyle = '#f3f6ff'; c.beginPath(); c.arc(mx, my, r, -Math.PI / 2, Math.PI / 2); c.fill();
      c.restore();
    }
    // "outnumbered" and "lost"
    const on = E.out(ramp(t, T.outnum, T.outnum + .18)) * (1 - ease(t, T.retreat - .1, T.retreat + .3));
    if (on > 0) { c.save(); c.translate(W / 2, H * .845); c.scale(1.35 - .35 * on, 1.35 - .35 * on); c.globalAlpha = on; c.fillStyle = 'rgba(6,13,18,.84)'; rr(c, -330, -52, 660, 104, 14); c.fill(); c.restore(); SK.at(W / 2, H * .845, 0, 1.35 - .35 * on, () => caps('OUTNUMBERED', 0, 2, 70, { a: on, col: '#58b9f0', wt: 700, ls: 13 })); }
    const lo = E.out(ramp(t, T.lost, T.lost + .16)) * (1 - ease(t, T.camp - .9, T.camp - .5));
    if (lo > 0) {
      c.save(); c.translate(W / 2, H * .82); c.rotate(-.035); c.scale(1.6 - .6 * lo, 1.6 - .6 * lo); c.globalAlpha = lo;
      c.fillStyle = 'rgba(6,13,18,.86)'; rr(c, -500, -70, 1000, 140, 16); c.fill(); c.lineWidth = 5; c.strokeStyle = '#58b9f0'; rr(c, -486, -56, 972, 112, 10); c.stroke(); c.restore();
      SK.at(W / 2, H * .82, -.035, 1.6 - .6 * lo, () => caps('SUNNINGROCKS IS LOST', 0, 3, 76, { a: lo, col: '#eaf6ff', wt: 700, ls: 11 }));
    }
    // the shooting star, and the words she reads in it
    star(T.star - .05, 1.15, [W * .1, H * .06], [W * .86, H * .4]);
    if (t > T.fire - .5 && t < T.but + 1) {
      const a = ease(t, T.fire - .4, T.fire) * (1 - ease(t, T.but + .1, T.but + .8));
      c.save(); c.globalAlpha = a; band(H * .5, H * 1.02, .9); c.restore();
      // embers
      for (let i = 0; i < 46; i++) { const ph = (t * (.1 + rnd(i) * .12) + rnd(i + 50)) % 1, x = rnd(i + 9) * W + Math.sin(t * 1.3 + i) * 30, y = H * 1.02 - ph * H * .62; c.save(); c.globalAlpha = a * (1 - ph) * .9; c.fillStyle = ['#ffb347', '#ff7a2a', '#ffe2a0'][i % 3]; c.shadowColor = '#ff8a2a'; c.shadowBlur = 12; c.beginPath(); c.arc(x, y, 2 + rnd(i + 3) * 3.2, 0, TAU); c.fill(); c.restore(); }
      const wd = [['Fire', 'fire'], ['alone', 'alone'], ['can', 'can'], ['save', 'save'], ['our', 'our'], ['Clan.', 'clan']];
      c.save(); c.font = 'italic 700 124px "Playfair Display"'; c.textBaseline = 'middle'; c.textAlign = 'left';
      const sp = 34, ws = wd.map(([s]) => c.measureText(s).width), tot = ws.reduce((x, y) => x + y, 0) + sp * (wd.length - 1);
      let x = W / 2 - tot / 2;
      wd.forEach(([s, k], i) => {
        const t0 = w(13, k, T.fire + i * .35), p = E.out(ramp(t, t0 - .06, t0 + .22));
        if (p > 0) { c.globalAlpha = a * p; c.shadowColor = 'rgba(255,120,20,.95)'; c.shadowBlur = 34 + 10 * Math.sin(t * 6 + i); c.fillStyle = i === 0 ? '#ffb347' : '#fff0d6'; c.fillText(s, x, H * .8 + (1 - p) * 26); c.shadowBlur = 0; c.fillText(s, x, H * .8 + (1 - p) * 26); }
        x += ws[i] + sp;
      });
      c.restore();
      const cr = ease(t, T.fireEnd - .2, T.fireEnd + .3) * a;
      caps('SPOTTEDLEAF’S PROPHECY', W / 2, H * .915, 30, { a: cr, col: '#ffb347', ls: 9 });
    }
    // the close: what comes next, and a question for the comments
    const q = ease(t, T.fence + .9, T.fence + 1.5, E.out);
    if (q > 0) {
      c.save(); c.globalAlpha = q; band(H * .66, H * 1.04, .86); c.restore();
      c.save(); c.globalAlpha = q; c.font = '900 84px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 26; c.fillStyle = '#fff3e2'; c.fillText('Which Clan would you join?', W / 2, H * .835 + (1 - q) * 22); c.restore();
      caps('TELL US IN THE COMMENTS', W / 2, H * .925, 30, { a: ease(t, T.fence + 1.3, T.fence + 1.8), col: '#ffb347', ls: 9 });
    }
  }

  SK.film({
    duration: DUR, camera, speedLines: false, fadeOut: .9, overlay,
    draw(t) {
      SK.image('map', MW / 2, MH / 2, MW, MH);
      grade(t);
      opening(t); sunning(t); campScene(t); twoleg(t);
    },
  });
})();
