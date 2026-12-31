/* Warriors: Into the Wild -- one why, one video, vertical (1080 x 1920).
   "Why Rusty's collar had to break": THE PILOT, the opening only (the hook, warning one, warning two).

   The illustrated territory map (images/map.jpg, 4417 x 2475) is the backdrop, always travelling; the
   picture in front of it is the series' own Rusty, large: the close-up of his bell, sitting on his
   fence, curled asleep with his dream over him, stalking in the woods. One narrator; his words are
   burned in by the captions module (the band at about y 1330-1530 is its own). The question stays on
   top as a strap, and three bells under it count the book's three warnings. Every cue hangs on a
   spoken word; every frame is a pure function of t. Nothing to read sits in the bottom fifth. */
(function () {
  'use strict';
  const { E, clamp } = SK;
  SK.setStyle('clean', { handheld: .5, grain: .3, vignette: .32, vignetteRGB: '4,8,14' });
  SK.C.paper = '#070d12';
  SK.CAPTIONS = { font: "'Oswald', sans-serif", weight: 600, said: '#ffc65a' };
  const W = SK.W, H = SK.H, MW = 4417, MH = 2475, TAU = Math.PI * 2, CX = W / 2;
  const g = () => SK.ctx();
  const ramp = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (t, a, b, e = E.inOut) => e(ramp(t, a, b));
  const lerp = (a, b, u) => a + (b - a) * u;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const R = SK.cast.rusty;
  const CHIPY = 356, GOLD = '#f1c24b', BLUE = '#3f72b5', CREAM = '#fff3e2', AMBER = '#ffb347';

  /* ---------------------------------------------------------------- the clock, on the narrator's words */
  const L = (i) => SK.line(i) || { start: 0, end: 0 };
  const w = (li, word, n = 0) => SK.w(li, word, L(li).start, 's', n);
  const T = {
    it: L(1).start, house: w(1, 'house'), three: w(1, 'three'), snaps: w(1, 'snaps'),
    one: L(2).start, dreaming: w(2, 'dreaming'), neck: w(2, 'neck'), bare: w(2, 'bare'),
    wakes: w(3, 'wakes'), pinches: w(3, 'pinches'), first: w(3, 'first'), fit: w(3, 'fit'),
    two: L(4).start, woods: w(4, 'woods'), mouse: w(4, 'mouse'), breath: w(4, 'breath'), rings: w(4, 'rings'),
    gone: L(5).start, own: w(5, 'own'), bell: w(5, 'bell'), hunter: w(5, 'hunter'), end: L(5).end,
  };
  T.sit = T.own - .4;            // the cut to him sitting, looking at his bell
  const DUR = T.end + 1.3;

  /* ---------------------------------------------------------------- the map behind, always travelling */
  const cz = (x, y, z) => {
    const hw = (W / 2 + 14) / z, hh = (H / 2 + 12) / z;
    return [clamp((x - hw) / (MW - 2 * hw)) * (MW - 2 * hw) + hw, clamp((y - hh) / (MH - 2 * hh)) * (MH - 2 * hh) + hh, z];
  };
  const K = (t, x, y, z, e) => [t, cz(x, y, Math.max(z, .8)), e];
  const camera = SK.camera([
    K(0, 3600, 1300, 1.5), K(T.it - .02, 3640, 1320, 1.62, E.lin),            // Twolegplace, from the forest side
    K(T.it, 3690, 1340, 1.9), K(T.one - .02, 3650, 1330, 2.12, E.lin),        // his fence
    K(T.one, 3985, 1352, 2.05), K(T.two - .02, 3940, 1340, 2.4, E.lin),       // his house
    K(T.two, 3560, 1400, 1.7), K(T.rings, 3500, 1418, 2.0, E.lin), K(T.sit - .02, 3480, 1422, 2.1, E.lin), // the woods
    K(T.sit, 3330, 1470, 2.5), K(DUR, 3300, 1478, 2.8, E.lin),                                                // closer: he sits
  ], [{ t: T.snaps + .02, w: .22, amp: 12 }, { t: T.rings + .02, w: .2, amp: 9 }]);

  function grade(t) { // night over the map; warmer inside the house
    const c = g(), v = SK.view, cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2, r = (v.y1 - v.y0) * .62;
    const home = t >= T.one && t < T.two, mid = home ? [214, 190, 160] : [176, 196, 236], edge = home ? [92, 64, 60] : [50, 70, 132];
    const gr = c.createRadialGradient(cx, cy, r * .1, cx, cy, r);
    gr.addColorStop(0, `rgb(${mid.join(',')})`); gr.addColorStop(1, `rgb(${edge.join(',')})`);
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = gr; c.fillRect(v.x0 - 50, v.y0 - 50, v.x1 - v.x0 + 100, v.y1 - v.y0 + 100); c.restore();
  }

  /* ---------------------------------------------------------------- small pieces */
  function glow(x, y, r, col, a) {
    if (a <= 0) return;
    const c = g(), gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a; c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }
  function rr(c, x, y, ww, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + ww, y, x + ww, y + hh, r); c.arcTo(x + ww, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + ww, y, r); c.closePath(); }
  function caps(str, x, y, size, o = {}) {
    const c = g(); c.save(); c.globalAlpha *= o.a ?? 1;
    c.font = `${o.wt ?? 600} ${size}px "Oswald"`; c.textBaseline = 'middle';
    const ls = o.ls ?? size * .14, ch = [...str], ws = ch.map(k => c.measureText(k).width + ls), tot = ws.reduce((a, b) => a + b, 0) - ls;
    let cx = o.align === 'left' ? x : x - tot / 2;
    c.textAlign = 'left'; c.lineJoin = 'round';
    for (let i = 0; i < ch.length; i++) {
      if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = '#0c1a22'; c.strokeText(ch[i], cx, y); }
      c.fillStyle = o.col ?? '#fff'; c.fillText(ch[i], cx, y); cx += ws[i];
    }
    c.restore(); return tot;
  }
  function chip(str, x, y, t0, t1, o = {}) {
    const t = SK.T, a = E.out(ramp(t, t0, t0 + .18)) * (1 - ease(t, t1, t1 + .12)); if (a <= 0) return; // out in .12 s: the next chip takes its place
    const c = g(), size = o.size ?? 50; c.save(); c.font = `700 ${size}px "Oswald"`; const tw = c.measureText(str).width + size * .12 * str.length; c.restore();
    c.save(); c.translate(x, y); c.rotate(o.rot ?? 0); c.scale(1.3 - .3 * a, 1.3 - .3 * a); c.globalAlpha = a; c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, -tw / 2 - 30, -size * .82, tw + 60, size * 1.64, 14); c.fill(); c.fillStyle = o.col ?? AMBER; c.fillRect(-tw / 2 - 30, -size * .82, 8, size * 1.64); c.restore();
    SK.at(x, y, o.rot ?? 0, 1.3 - .3 * a, () => caps(str, 6, 2, size, { a, col: o.txt ?? '#fff7e6', wt: 700, ls: size * .12 }));
  }
  function big(str, t0, t1, o = {}) {
    const t = SK.T; if (t < t0 || t >= t1) return;
    const c = g(), k = E.out(ramp(t, t0, t0 + .16)), p = k * (1 - ramp(t, t1 - .25, t1)), s = 1.6 - .6 * k + (t - t0) * .05, size = o.size ?? 230;
    c.save(); c.translate(o.x ?? CX, o.y ?? H * .36); c.rotate(o.rot ?? 0); c.scale(s, s); c.globalAlpha = p;
    c.font = `${o.italic ? 'italic ' : ''}900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 44; c.lineWidth = 18; c.strokeStyle = 'rgba(6,10,14,.92)'; c.strokeText(str, 0, 0);
    c.shadowBlur = 0; c.fillStyle = o.col ?? CREAM; c.fillText(str, 0, 0);
    c.restore();
  }
  const dim = (a, rgb = '5,10,14') => { if (a <= 0) return; const c = g(); c.fillStyle = `rgba(${rgb},${a})`; c.fillRect(0, 0, W, H); };
  function shade(y0, y1, a, up) { // a dark band fading out, from the top down (or from the bottom up)
    const c = g(), gr = c.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(up ? 1 : 0, `rgba(4,9,13,${a})`); gr.addColorStop(up ? 0 : 1, 'rgba(4,9,13,0)'); c.fillStyle = gr; c.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
  }
  const flash = (tc, col = '255,236,200', d = .07) => { const k = Math.abs(SK.T - tc); if (k < d) { const c = g(); c.fillStyle = `rgba(${col},${(1 - k / d) * .5})`; c.fillRect(0, 0, W, H); } };
  function mouse(x, y, s, a, dir = 1) {
    if (a <= 0) return; const c = g(), t = SK.T; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * dir, s);
    c.strokeStyle = '#8a7a6e'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-16, 2); c.quadraticCurveTo(-34, -2 + Math.sin(t * 9) * 4, -44, 8); c.stroke();
    c.fillStyle = '#a3917f'; c.beginPath(); c.ellipse(0, 0, 18, 11, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(15, -3, 9, 7, .3, 0, TAU); c.fill();
    c.fillStyle = '#e0b4ae'; c.beginPath(); c.arc(9, -12, 5.5, 0, TAU); c.fill();
    c.fillStyle = '#1b1414'; c.beginPath(); c.arc(19, -5, 1.8, 0, TAU); c.fill(); c.beginPath(); c.arc(24, -1, 1.6, 0, TAU); c.fill();
    c.restore();
  }
  function bowl(x, y, s, a) {
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#7b5232'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-20 + (i % 5) * 10 + (i > 4 ? 5 : 0), -8 - (i > 4 ? 7 : 0), 5, 0, TAU); c.fill(); }
    c.fillStyle = '#d6453a'; c.beginPath(); c.moveTo(-30, -6); c.lineTo(30, -6); c.quadraticCurveTo(26, 16, 0, 16); c.quadraticCurveTo(-26, 16, -30, -6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-26, -6, 52, 3); c.restore();
  }
  function rings(x, y, t0, n = 4, s = 1) { // the bell's sound, spreading out in gold arcs to either side
    const c = g(); for (let k = 0; k < n; k++) { const d = SK.T - t0 - k * .14; if (d < 0 || d > .9) continue; const r = (60 + d * 330) * s; c.save(); c.globalAlpha *= (1 - d / .9) * .95; c.strokeStyle = GOLD; c.lineWidth = 15 * s; c.lineCap = 'round'; for (const a0 of [-.55, Math.PI - .55]) { c.beginPath(); c.arc(x, y, r, a0, a0 + 1.1); c.stroke(); } c.restore(); }
  }
  // the floor a figure stands on: a soft dark ellipse and a pool of light
  function floor(x, y, rx, col, a = 1) {
    const c = g(); c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(x, y + 8, rx, rx * .13, 0, 0, TAU); c.fill(); c.restore();
    glow(x, y - rx * .35, rx * 1.5, col, .5 * a);
  }
  /** the sleeper's collar (his curled-up drawing has none): a blue band across the neck and the gold bell lying by it (k: size, rot: the band's lie) */
  function neckBell(x, y, k, rot, swing, a = 1) {
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(k, k); c.lineCap = 'round';
    c.save(); c.rotate(rot); c.strokeStyle = '#1b2530'; c.lineWidth = 36; c.beginPath(); c.moveTo(-54, 0); c.quadraticCurveTo(0, 18, 54, 0); c.stroke();
    c.strokeStyle = BLUE; c.lineWidth = 26; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(-46, -3); c.quadraticCurveTo(0, 13, 46, -3); c.stroke(); c.restore();
    c.translate(0, 14); c.rotate(swing);
    c.strokeStyle = '#8a6414'; c.lineWidth = 5; c.beginPath(); c.arc(0, 9, 8, 0, TAU); c.stroke();
    c.fillStyle = GOLD; c.beginPath(); c.arc(0, 42, 27, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = '#1b2530'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-9, 32, 7, 0, TAU); c.fill();
    c.fillStyle = '#5a3e0a'; c.fillRect(-15, 46, 30, 5); c.beginPath(); c.arc(0, 57, 5, 0, TAU); c.fill();
    c.restore();
  }
  /** his collar in the side view, in the pose's own units (draw it inside the same SK.at as the pose): the end of the band under
   *  his cheek and the bell on his chest, where his own drawing has them, but large enough to read. cr: how low he crouches */
  function sideCollar(cr, swing) {
    const c = g(); c.save(); c.translate(0, cr * 62); c.lineCap = 'round';
    c.strokeStyle = '#1b2530'; c.lineWidth = 28; c.beginPath(); c.moveTo(184, -264); c.quadraticCurveTo(203, -246, 211, -224); c.stroke();
    c.strokeStyle = BLUE; c.lineWidth = 20; c.stroke();
    c.translate(211, -216); c.rotate(swing);
    c.strokeStyle = '#8a6414'; c.lineWidth = 4; c.beginPath(); c.arc(0, 6, 6, 0, TAU); c.stroke();
    c.fillStyle = GOLD; c.beginPath(); c.arc(0, 30, 20, 0, TAU); c.fill(); c.lineWidth = 4.5; c.strokeStyle = '#1b2530'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-7, 23, 5, 0, TAU); c.fill();
    c.fillStyle = '#5a3e0a'; c.fillRect(-11, 33, 22, 4); c.beginPath(); c.arc(0, 41, 4, 0, TAU); c.fill();
    c.restore();
  }
  const noCollar = (fn) => { SK.NO_COLLAR = true; try { fn(); } finally { SK.NO_COLLAR = false; } };

  /* ---------------------------------------------------------------- the scenes (screen space, over the map) */
  // the series' close-up of the bell: his throat fills the frame, the bell swings
  function bellShot(t, swing, k) {
    SK.at(CX, 900, 0, 1.32 + .12 * k, () => R.bell({ swing, bob: Math.sin(t * 2.2) * 9 }));
  }
  function hook(t) { // 0 .. T.it: the bell, and the question
    if (t >= T.it) return;
    bellShot(t, Math.sin(t * 4.4) * .3, ramp(t, 0, T.it));
    shade(0, 620, .93);
    const c = g();
    caps('WARRIORS · INTO THE WILD', CX, 118, 46, { col: AMBER, ls: 7, wt: 600 });
    c.save(); c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 30;
    const row = (parts, y, size) => {
      c.font = `900 ${size}px "Playfair Display"`;
      const ws = parts.map(p => c.measureText(p[0]).width), tot = ws.reduce((a, b) => a + b, 0), k = Math.min(1, 980 / tot);
      c.save(); c.translate(CX, y); c.scale(k, k); let x = -tot / 2;
      parts.forEach((p, i) => { c.fillStyle = p[1]; c.fillText(p[0], x, 0); x += ws[i]; });
      c.restore();
    };
    row([['Why Rusty’s ', CREAM], ['collar', '#8fc4ff']], 250, 124);
    row([['had to ', CREAM], ['break', GOLD]], 392, 124);
    c.restore();
  }
  function fence(y) { // his garden fence: a rail and its posts, seen from the forest
    const c = g(); c.save();
    for (let i = -1; i < 9; i++) { const x = i * 150 + 40; c.fillStyle = i % 2 ? '#6b4a2f' : '#75522f'; c.fillRect(x, y + 6, 120, 420); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x + 108, y + 6, 12, 420); c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x + 60, y - 30); c.lineTo(x + 120, y + 6); c.closePath(); c.fillStyle = i % 2 ? '#6b4a2f' : '#75522f'; c.fill(); }
    c.fillStyle = '#8a6238'; c.fillRect(0, y - 2, W, 30); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, y - 2, W, 5); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, y + 22, W, 6);
    c.restore();
  }
  function house(x, y, s, a) { // home: a small house with a lit window
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    glow(0, 10, 150, 'rgba(255,170,70,.9)', .5);
    c.fillStyle = '#d9c2a0'; c.fillRect(-58, -20, 116, 84);
    c.fillStyle = '#8c3f2c'; c.beginPath(); c.moveTo(-76, -18); c.lineTo(0, -82); c.lineTo(76, -18); c.closePath(); c.fill();
    c.fillStyle = '#ffd27a'; c.fillRect(-36, 2, 30, 30); c.fillStyle = '#6a4630'; c.fillRect(12, 14, 26, 50);
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-21, 2); c.lineTo(-21, 32); c.moveTo(-36, 17); c.lineTo(-6, 17); c.stroke();
    c.restore();
  }
  function onTheFence(t) { // T.it .. T.one: what the collar is; the three warnings promised; the snap, foretold
    if (t < T.it || t >= T.one) return;
    const c = g(), k = ramp(t, T.it, T.one), s = 1.4 * (1 + .07 * k), fy = 1196;
    const sh = t > T.snaps ? Math.sin((t - T.snaps) * 70) * 12 * (1 - ramp(t, T.snaps, T.snaps + .35)) : 0;
    dim(.34); floor(CX - 150, fy, 340, 'rgba(120,150,220,.55)');
    const hx = 880, hy = 640, ha = ease(t, T.house - .5, T.house - .1, E.out);
    house(hx, hy, 1.5, ha);
    fence(fy);
    const x0 = CX - 150 + sh, nx = x0, ny = fy - 232 * s; // the collar, under his chin
    const tug = ease(t, T.house - .1, T.house + .2) * (1 - ease(t, T.three - .3, T.three)) * .1;
    SK.at(x0, fy, 0, s, () => R.sit({ face: t > T.snaps ? 'alarmed' : t > T.house ? 'worried' : 'neutral', lx: t > T.house ? .7 : .1, ly: t > T.house ? -.5 : 0, tilt: tug, earBack: t > T.snaps ? .8 : 0 }));
    glow(nx, ny + 10, 150, 'rgba(120,180,255,.9)', .35 + .2 * Math.sin(t * 6));
    // the tether: from the collar to the house, drawn over him
    const p = ease(t, T.house - .35, T.house + .25);
    if (p > 0) {
      const a = [nx + 52 * s / 1.4, ny + 14], b = [hx - 20, hy + 96], m = [lerp(a[0], b[0], .45), Math.max(a[1], b[1]) + 190 + Math.sin(t * 3) * 16];
      c.save(); c.setLineDash([30, 20]); c.lineDashOffset = -t * 70; c.lineCap = 'round'; c.lineWidth = 13; c.strokeStyle = '#9fd0ff'; c.shadowColor = '#3f8cff'; c.shadowBlur = 22;
      c.beginPath(); c.moveTo(a[0], a[1]);
      for (let i = 1; i <= 28; i++) { const u = i / 28 * p; c.lineTo(lerp(lerp(a[0], m[0], u), lerp(m[0], b[0], u), u), lerp(lerp(a[1], m[1], u), lerp(m[1], b[1], u), u)); }
      c.stroke(); c.restore();
    }
    // "before it snaps": a crack of light across the collar
    const d = t - T.snaps;
    if (d > 0 && d < .5) { c.save(); c.globalAlpha = 1 - d / .5; c.strokeStyle = '#fff'; c.lineWidth = 10; c.lineJoin = 'round'; c.shadowColor = '#bfe0ff'; c.shadowBlur = 30; c.beginPath(); c.moveTo(nx - 36, ny - 44); c.lineTo(nx + 10, ny - 6); c.lineTo(nx - 14, ny + 12); c.lineTo(nx + 40, ny + 56); c.stroke(); c.restore(); }
    chip('IT KEEPS HIM A HOUSE CAT', CX, CHIPY, T.house - .2, T.three - .25, { size: 54, col: '#8fc4ff' });
    chip('THE BOOK WARNS YOU 3 TIMES', CX, CHIPY, T.three - .1, T.one - .15, { size: 54, col: GOLD });
  }
  // the dream: a night forest in a bubble, and the hunter in it with a bare neck
  function dreamBubble(t, bx, cy, rx, ry, p, hl) {
    if (p <= 0) return; const c = g(), k = rx / 455;
    c.save(); c.beginPath(); c.ellipse(bx, cy, rx * p, ry * p, 0, 0, TAU); c.fillStyle = '#16233c'; c.fill(); c.lineWidth = 14 * k; c.strokeStyle = '#fff3cf'; c.stroke(); c.clip();
    c.translate(bx, cy); c.scale(k, k);
    c.fillStyle = '#f4ecc8'; c.beginPath(); c.arc(250, -130, 52, 0, TAU); c.fill(); glow(250, -130, 190, 'rgba(244,236,200,.8)', .5);
    c.fillStyle = '#0d1a14'; for (let i = 0; i < 9; i++) { const x = -460 + i * 118, hh = 150 + rnd(i) * 150; c.beginPath(); c.moveTo(x - 70, 190); c.lineTo(x, 190 - hh); c.lineTo(x + 70, 190); c.closePath(); c.fill(); }
    c.fillStyle = '#1d3526'; c.fillRect(-460, 150, 920, 200);
    const creep = ((t - T.one) * 34) % 330, rx0 = -250 + creep, gy = 168;
    noCollar(() => SK.at(rx0, gy, 0, .74, () => R.walk({ crouch: .55, dist: creep / .74, face: 'happy', lx: .8 })));
    mouse(300 + Math.sin(t * 3) * 6, gy - 22, 2.5, 1, -1);
    glow(rx0 + 146, gy - 150, 105, 'rgba(255,220,120,.95)', hl * (.6 + .3 * Math.sin(t * 9))); // his bare neck
    c.restore();
  }
  function dreamScene(t) { // T.one .. T.wakes: asleep in his bed, the collar on him; in the dream he wears none
    if (t < T.one || t >= T.wakes) return;
    const c = g(), k = ramp(t, T.one, T.wakes), by = 1262, s = 1.5 * (1 + .04 * k), x0 = CX - 10;
    dim(.46, '14,8,8'); floor(CX, by, 470, 'rgba(255,170,90,.5)');
    c.save(); c.fillStyle = '#7c3b34'; c.beginPath(); c.ellipse(CX, by - 6, 470, 74, 0, 0, TAU); c.fill(); c.fillStyle = '#a65a48'; c.beginPath(); c.ellipse(CX, by - 26, 430, 56, 0, 0, TAU); c.fill(); c.restore();
    SK.at(x0, by - 24, 0, s, () => R.curl({ twitch: .5 + .5 * Math.sin(t * 5) }));
    neckBell(x0 + 52 * s, by - 24 - 62 * s, s * .82, 1.15, .5 + Math.sin(t * 2.4) * .1);
    c.save(); c.fillStyle = '#7c3b34'; c.beginPath(); c.ellipse(CX, by + 22, 470, 46, 0, 0, Math.PI); c.fill(); c.restore();
    const a = ease(t, T.one + .1, T.dreaming + .1);
    [[CX + 300, 1010, 20], [CX + 250, 955, 30]].forEach(([x, y, r2], i) => { const p = E.back(clamp(a * 3 - i)); if (p > 0) { c.save(); c.fillStyle = '#fff3cf'; c.globalAlpha = .93; c.beginPath(); c.arc(x, y - Math.sin(t * 2 + i) * 4, r2 * p, 0, TAU); c.fill(); c.restore(); } });
    dreamBubble(t, CX - 10, 706, 455, 262, E.back(clamp(a * 3 - 2)), ease(t, T.neck - .2, T.neck + .15));
    chip('IN HIS DREAM: NO COLLAR', CX, CHIPY, T.neck - .15, T.wakes - .1, { size: 54, col: GOLD });
  }
  function awake(t) { // T.wakes .. T.two: he wakes to his bowl, the collar pinches; what that means
    if (t < T.wakes || t >= T.two) return;
    const c = g(), k = ramp(t, T.wakes, T.two), fy = 1250, pin = ease(t, T.pinches - .25, T.pinches + .05), why = ease(t, T.fit - .5, T.fit - .1);
    const s = 1.36 * (1 + .07 * k + .08 * pin), x0 = CX - 90 - 60 * why, ny = fy - 232 * s;
    dim(.46, '14,8,8'); floor(CX - 40, fy, 420, 'rgba(255,170,90,.55)');
    const wob = pin * (1 - why) * Math.sin(t * 34) * .035;
    SK.at(x0, fy, 0, s, () => R.sit({ face: why > .5 ? 'worried' : pin > .3 ? (t < T.pinches + .55 ? 'alarmed' : 'worried') : 'neutral', lx: why > .5 ? .7 : pin > .3 ? 0 : .8, ly: why > .5 ? -.7 : pin > .3 ? .2 : .7, tilt: wob, earBack: pin * .7 * (1 - why * .5), up: why * .5 }));
    bowl(880, fy - 8, 3.1, 1 - why);
    for (let i = 0; i < 14; i++) { const d = t - T.wakes - i * .05; if (d > 0 && d < .45) { c.fillStyle = '#7b5232'; c.beginPath(); c.arc(880 + (rnd(i) - .5) * 110, fy - 330 + d * d * 1500, 12, 0, TAU); c.fill(); } }
    if (pin > 0) { // the pinch: red marks squeezing in on the collar from both sides
      const q = .5 + .5 * Math.sin(t * 13);
      c.save(); c.globalAlpha = pin * (1 - why * .6); c.strokeStyle = '#ff5a4a'; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = '#ff5a4a'; c.shadowBlur = 16;
      for (const side of [-1, 1]) for (let j = 0; j < 3; j++) { const x = x0 + side * (150 + j * 46 - q * 26) * (s / 1.36), y = ny + 8; c.beginPath(); c.moveTo(x + side * 24, y - 34); c.lineTo(x, y); c.lineTo(x + side * 24, y + 34); c.stroke(); }
      c.restore();
    }
    // "the cat he wants to be": the hunter of his dream comes back, bare-necked, and he looks up at him
    dreamBubble(t, 835, 545, 225, 135, E.back(why), why);
    chip('AWAKE: IT PINCHES', CX, CHIPY, T.pinches - .2, T.first - .2, { size: 56, col: '#ff7a66' });
    chip('THE FIRST THING WE LEARN', CX, CHIPY, T.first - .05, T.fit - .5, { size: 54, col: GOLD });
    chip('IT DOES NOT FIT HIM', CX, CHIPY, T.fit - .35, T.two - .12, { size: 58, col: '#ff7a66' });
  }
  function inTheWoods(t) { // T.two .. the end: his first real mouse; he holds his breath; the bell rings; what it cost
    if (t < T.two) return;
    const c = g(), ring = t >= T.rings && t < T.gone, fy = 1236;
    if (ring) { // the cut to the bell
      const d = t - T.rings;
      bellShot(t, Math.sin(d * 17) * .62 * Math.exp(-d * 1.5), .6 + .4 * ramp(d, 0, 1));
      rings(CX, 1090, T.rings, 5, 1.25); rings(CX, 1090, T.rings + .42, 4, 1.25);
      shade(0, 520, .9);
      big('DING!', T.rings, T.gone, { size: 250, col: GOLD, y: 600, italic: true, rot: -.07 });
      return;
    }
    const k = ramp(t, T.two, T.rings), s = 1.08, sitAt = T.sit;
    dim(.4, '4,8,16'); floor(430, fy, 400, 'rgba(110,140,220,.5)');
    const grass = (n, base, h0, h1, col, seed) => { c.save(); c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = i * (W / n) + rnd(i + seed) * 12, hgt = h0 + rnd(i + seed + 9) * h1, sw = Math.sin(t * 2 + i) * 6; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + sw * .5, base - hgt * .6, x + sw, base - hgt); c.stroke(); } c.restore(); };
    grass(46, fy + 6, 50, 70, '#132a1b', 0);                                  // the grass behind him
    // he walks in on four legs, drops into a stalk, creeps up, and freezes: every paw stays planted (dist follows x)
    const xAt = (u) => u < T.woods + .2 ? lerp(-330, 300, ease(u, T.two, T.woods + .2, E.out)) : lerp(300, 440, ease(u, T.woods + .2, T.breath - .2, E.lin));
    const x = xAt(Math.min(t, T.breath - .2)), dist = (x + 330) / s + 162; // + 162: he stops at 875, a moment of the stride with all four legs apart (poses-stride.js)
    if (t < sitAt) { // side view: the stalk, then the start when the bell rings
      const up = ease(t, T.gone, T.gone + .25, E.out), cr = (ease(t, T.woods - .35, T.woods + .3) * .55 + ease(t, T.breath - .4, T.breath) * .15) * (1 - up);
      const held = ease(t, T.breath - .25, T.breath + .05), after = t >= T.gone;
      SK.at(x - (after ? 26 * up : 0), fy, 0, s, () => {
        noCollar(() => R.walk({ crouch: cr, dist, face: after ? 'alarmed' : 'neutral', lx: 1, ly: after ? 0 : .3, earBack: after ? .45 : held * .4, puff: after ? .6 * (1 - ramp(t, T.gone + .5, T.gone + 1.2)) : 0 }));
        sideCollar(cr, after ? Math.sin((t - T.gone) * 15) * .5 * Math.exp(-(t - T.gone) * 2.2) : Math.sin(t * 6.5) * .34 * (1 - held)); // it swings as he creeps, and hangs still while he holds his breath
      });
    } else { // he sits down, and looks at his own bell
      const own = ease(t, T.own - .1, T.own + .5), s2 = 1.34 * (1 + .12 * own + .05 * ramp(t, sitAt, DUR)), sx = CX - 30, by = fy - 232 * s2;
      SK.at(sx, fy, 0, s2, () => R.sit({ face: 'worried', lx: 0, ly: .95 * own, earBack: .6, lean: .15 * own }));
      glow(sx, by + 40, 190, 'rgba(255,210,90,.95)', own * (.45 + .25 * Math.sin(t * 7)));
      rings(sx, by + 40, T.own, 3, .55); rings(sx, by + 40, T.bell, 3, .55);
    }
    grass(34, fy + 34, 26, 34, '#1d4027', 77);                                // and the grass his paws stand in
    if (t < T.gone) {
      const ma = ease(t, T.mouse - .35, T.mouse - .05, E.out);
      mouse(930, fy - 30 + Math.sin(t * 7) * 3, 3.5, ma, -1);
      glow(930, fy - 40, 180, 'rgba(255,240,200,.9)', ma * .42);
      chip('HIS FIRST REAL MOUSE', CX, CHIPY, T.mouse - .15, T.breath - .25, { size: 56, col: '#bff0b0' });
      chip('HE HOLDS HIS BREATH…', CX, CHIPY, T.breath - .1, T.rings - .05, { size: 56, col: '#cfe3ff' });
    } else { // the mouse has gone
      const d = t - T.gone;
      for (let i = 0; i < 7; i++) { const u = d * 1.6 - i * .1; if (u > 0 && u < 1) { c.save(); c.globalAlpha = (1 - u) * .7; c.fillStyle = '#cfd6c6'; c.beginPath(); c.arc(930 + i * 26 + u * 60, fy - 20 - rnd(i) * 30 - u * 30, 16 + u * 22, 0, TAU); c.fill(); c.restore(); } }
      mouse(930 + d * 900, fy - 30 - Math.abs(Math.sin(d * 20)) * 16, 3.5, 1 - ramp(d, .1, .32), 1);
      chip('THE MOUSE IS GONE', CX, CHIPY, T.gone + .05, T.own - .35, { size: 58, col: '#ff7a66' });
      chip('HIS OWN COLLAR WARNED IT', CX, CHIPY, T.own - .2, T.bell - .4, { size: 54, col: GOLD });
      chip('WITH THE BELL: NEVER A HUNTER', CX, CHIPY, T.bell - .25, DUR, { size: 50, col: '#ff7a66' });
    }
  }

  /* ---------------------------------------------------------------- the question on top, and the count */
  function strap(t) {
    const a = ease(t, T.it - .02, T.it + .28, E.out); if (a <= 0) return;
    const c = g(), y = 132 - (1 - a) * 30;
    c.save(); c.globalAlpha = a; shade(0, 330, .8); c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, CX - 482, y - 50, 964, 100, 16); c.fill(); c.fillStyle = AMBER; c.fillRect(CX - 482, y - 50, 9, 100); c.restore();
    caps('WHY THE COLLAR HAD TO BREAK', CX + 4, y + 2, 50, { a, col: '#fff7e6', wt: 700, ls: 5.5 });
    // three bells: one for each warning; a bell lights as the narrator counts it
    const done = [T.one, T.two, Infinity];
    for (let i = 0; i < 3; i++) {
      const p = E.back(ramp(t, T.three + i * .13, T.three + i * .13 + .28)); if (p <= 0) continue;
      const x = CX + (i - 1) * 132, yy = 252, on = ramp(t, done[i], done[i] + .2), pulse = on > 0 ? 1 + .35 * Math.max(0, 1 - (t - done[i]) / .5) : 1, r = 36 * p * pulse;
      c.save(); c.translate(x, yy);
      if (on > 0) glow(0, 0, 110, 'rgba(255,200,80,.9)', .5 * on);
      c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = on > 0 ? GOLD : 'rgba(10,18,24,.85)'; c.fill(); c.lineWidth = 6; c.strokeStyle = GOLD; c.stroke();
      c.fillStyle = on > 0 ? '#5a3e0a' : GOLD; c.font = '700 44px "Oswald"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), 0, 3);
      c.restore();
    }
  }
  function overlay(t) {
    hook(t); onTheFence(t); dreamScene(t); awake(t); inTheWoods(t);
    strap(t);
    big('ONE', T.one, T.one + .75, { col: GOLD, y: 560, size: 260 });
    big('TWO', T.two, T.two + .75, { col: GOLD, y: 560, size: 260 });
    for (const tc of [T.it, T.one, T.wakes, T.two, T.rings, T.gone, T.sit]) flash(tc);
  }

  SK.film({
    duration: DUR, camera, speedLines: false, fadeOut: .5, overlay,
    draw(t) { SK.image('map', MW / 2, MH / 2, MW, MH); grade(t); },
  });
})();
