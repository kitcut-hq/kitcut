/* Warriors: Into the Wild -- one why, one video, vertical (1080 x 1920).
   "Why Rusty's collar had to break": while it is on his neck he belongs to his owners; the day it
   breaks he is free. The hook, the book's three warnings (the dream, the bell, Longtail's words), the
   fight and the snap, what Bluestar says it means, why it had to be torn off, the burial, the new name,
   a question for the comments, the next why and the ask.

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
  const R = SK.cast.rusty, BL = SK.cast.bluestar, WR = SK.cast.warrior;
  Object.assign(WR.COATS, { // Longtail (a pale tabby, dark stripes), a white warrior, Ravenpaw
    white: { fur: '#e9ecef', furLt: '#ffffff', shade: '#c4cad3', shadeDk: '#8e96a2', cream: '#ffffff', stripe: '#d4d9df', earIn: '#efb7bc', eye: '#e8c040', eyeDk: '#a88418', nose: '#d99aa0', brow: '#b9bfc8' },
    paletabby: { fur: '#d6c9a6', furLt: '#ebe2c6', shade: '#b4a37c', shadeDk: '#857450', cream: '#f1e9d4', stripe: '#262019', earIn: '#e6b2a8', eye: '#e0c25a', eyeDk: '#9a8020', nose: '#b98474', brow: '#2c251c' },
    raven: { fur: '#40404e', furLt: '#5a5a6a', shade: '#2a2a35', shadeDk: '#14141a', cream: '#56566a', stripe: '#40404e', earIn: '#86656c', eye: '#f2c443', eyeDk: '#a88018', nose: '#101013', brow: '#0b0b0e' },
  });
  const CHIPY = 356, GOLD = '#f1c24b', BLUE = '#3f72b5', CREAM = '#fff3e2', AMBER = '#ffb347';

  /* ---------------------------------------------------------------- the clock, on the narrator's words */
  const L = (i) => SK.line(i) || { start: 0, end: 0 };
  const w = (li, word, n = 0) => SK.w(li, word, L(li).start, 's', n);
  const T = {
    it: L(1).start, house: w(1, 'owners'), three: w(1, 'three'), snaps: w(1, 'free'),
    one: L(2).start, dreaming: w(2, 'dreaming'), neck: w(2, 'free'),
    wakes: w(3, 'wakes'), pinches: w(3, 'pinches'), first: w(3, 'first'), fit: w(3, 'fit'),
    two: L(4).start, woods: w(4, 'woods'), mouse: w(4, 'mouse'), breath: w(4, 'breath'), rings: w(4, 'rings'),
    gone: L(5).start, own: w(5, 'own'), bell: w(5, 'bell'), hunter: w(5, 'hunter'),
    w3: L(6).start, camp: w(6, 'camp'), tell: w(6, 'tell'), spots: w(6, 'spots'),
    long: w(7, 'Longtail'), mark: w(7, 'mark'), poor: w(7, 'poor'), enemy: w(7, 'enemy'),
    right: w(8, 'right'), watched: w(8, 'watched'),
    attacks: w(9, 'attacks'), teeth: w(9, 'teeth'), pulls: w(9, 'pulls'),
    breathe: w(10, 'breathe'), choking: w(10, 'choking'), weight: w(11, 'weight'), snap: w(11, 'snaps'),
    blue: L(12).start, honor: w(12, 'honor'), star: w(12, 'StarClan'), released: w(12, 'released'), free: w(12, 'free'),
    why: L(13).start, slip: w(13, 'slip'), left: w(13, 'left'), home: w(13, 'home'), torn: w(13, 'torn'), whole: w(13, 'whole'), freedom: w(13, 'freedom'),
    next: L(14).start, dirt: w(14, 'dirt'), bury2: w(14, 'buries', 1),
    after: L(15).start, never: w(15, 'never'), gone2: w(15, 'gone'), fire: w(15, 'Firepaw'),
    luck: L(16).start, luckW: w(16, 'luck'), starW: w(16, 'StarClan'), which: w(16, 'Which'), comments: w(16, 'comments'),
    nextWhy: L(17).start, collapse: w(17, 'collapse'), sub: w(17, 'Subscribe'), end: L(17).end,
  };
  T.sit = T.own - .4;            // the cut to him sitting, looking at his bell
  const DUR = T.end + 1.5;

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
    K(T.sit, 3330, 1470, 2.5), K(T.w3 - .02, 3300, 1478, 2.8, E.lin),                                          // closer: he sits
    K(T.w3, 2560, 1480, 1.5), K(T.attacks - .14, 2440, 1455, 1.85, E.lin),     // the ThunderClan camp
    K(T.attacks - .12, 2390, 1486, 2.2), K(T.snap, 2340, 1486, 2.7, E.lin), K(T.blue - .02, 2330, 1484, 2.8, E.lin), // the fight
    K(T.blue, 2430, 1440, 2.0), K(T.why - .02, 2455, 1400, 2.35, E.lin),       // Bluestar
    K(T.why, 2400, 1470, 1.9), K(T.next - .02, 2370, 1480, 2.3, E.lin),
    K(T.next, 2330, 1500, 2.4), K(T.luck - .02, 2290, 1490, 2.8, E.lin),       // the burial
    K(T.luck, 2420, 1460, 1.3), K(T.nextWhy - .02, 2420, 1440, 1.5, E.lin),    // the whole camp
    K(T.nextWhy, 2200, 1300, 1.2), K(DUR, 2140, 1270, 1.4, E.lin),             // the forest
  ], [{ t: T.snaps + .02, w: .22, amp: 12 }, { t: T.rings + .02, w: .2, amp: 9 }, { t: T.spots + .02, w: .2, amp: 8 }, { t: T.snap + .02, w: .32, amp: 18 }]);

  function grade(t) { // night over the map; warmer inside the house
    const c = g(), v = SK.view, cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2, r = (v.y1 - v.y0) * .62;
    const home = t >= T.one && t < T.two, sun = t >= T.w3 && t < T.nextWhy, mid = sun ? [250, 236, 204] : home ? [214, 190, 160] : [176, 196, 236], edge = sun ? [150, 124, 92] : home ? [92, 64, 60] : [50, 70, 132]; // night; his house; the camp by day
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
  /** his collar in the side view, in the pose's own units (draw it inside the same SK.at as the pose): a band round his neck, under
   *  his head, and the bell hanging from it at his throat. cr: how low he crouches (the head comes down and forward with it) */
  function sideCollar(cr, swing, noBell) {
    const c = g(), rx = 66, ry = 24, tilt = .2 + cr * .12;
    c.save(); c.translate(168 + 30 * cr, -252 + 96 * cr); c.rotate(tilt); c.lineCap = 'round';
    c.strokeStyle = '#1b2530'; c.lineWidth = 30; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, Math.PI * .04, Math.PI * .96); c.stroke();
    c.strokeStyle = BLUE; c.lineWidth = 21; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -3, rx, ry, 0, Math.PI * .1, Math.PI * .9); c.stroke();
    if (!noBell) {
      c.translate(rx * .45, ry * .9 + 8); c.rotate(swing - tilt);
      c.strokeStyle = '#8a6414'; c.lineWidth = 4; c.beginPath(); c.arc(0, 4, 6, 0, TAU); c.stroke();
      c.fillStyle = GOLD; c.beginPath(); c.arc(0, 28, 20, 0, TAU); c.fill(); c.lineWidth = 4.5; c.strokeStyle = '#1b2530'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-7, 21, 5, 0, TAU); c.fill();
      c.fillStyle = '#5a3e0a'; c.fillRect(-11, 31, 22, 4); c.beginPath(); c.arc(0, 39, 4, 0, TAU); c.fill();
    }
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
    house(hx, hy, 1.5, ha * (1 - .65 * ease(t, T.snaps, T.snaps + .5)));
    fence(fy);
    const x0 = CX - 150 + sh, nx = x0, ny = fy - 232 * s; // the collar, under his chin
    const tug = ease(t, T.house - .1, T.house + .2) * (1 - ease(t, T.three - .3, T.three)) * .1;
    SK.at(x0, fy, 0, s, () => R.sit({ face: t > T.snaps + .15 ? 'happy' : t > T.house ? 'worried' : 'neutral', lx: t > T.snaps ? .1 : t > T.house ? .7 : .1, ly: t > T.snaps ? -.3 : t > T.house ? -.5 : 0, tilt: tug, earBack: 0 }));
    glow(nx, ny + 10, 150, 'rgba(120,180,255,.9)', .35 + .2 * Math.sin(t * 6));
    // the tether: from the collar to the house, drawn over him
    const p = ease(t, T.house - .35, T.house + .25), gone = ramp(t, T.snaps, T.snaps + .5);
    if (p > 0 && gone < 1) {
      const a = [nx + 52 * s / 1.4, ny + 14], b = [hx - 20, hy + 96], m = [lerp(a[0], b[0], .45), Math.max(a[1], b[1]) + 190 + Math.sin(t * 3) * 16];
      c.save(); c.globalAlpha = 1 - gone; c.translate(0, gone * gone * 420); c.setLineDash([30, 20 + gone * 90]); c.lineDashOffset = -t * 70; c.lineCap = 'round'; c.lineWidth = 13; c.strokeStyle = '#9fd0ff'; c.shadowColor = '#3f8cff'; c.shadowBlur = 22;
      c.beginPath(); c.moveTo(a[0], a[1]);
      for (let i = 1; i <= 28; i++) { const u = i / 28 * p; c.lineTo(lerp(lerp(a[0], m[0], u), lerp(m[0], b[0], u), u), lerp(lerp(a[1], m[1], u), lerp(m[1], b[1], u), u)); }
      c.stroke(); c.restore();
    }
    // "before it snaps": a crack of light across the collar
    const d = t - T.snaps;
    if (d > 0 && d < .5) { c.save(); c.globalAlpha = 1 - d / .5; c.strokeStyle = '#fff'; c.lineWidth = 10; c.lineJoin = 'round'; c.shadowColor = '#bfe0ff'; c.shadowBlur = 30; c.beginPath(); c.moveTo(nx - 36, ny - 44); c.lineTo(nx + 10, ny - 6); c.lineTo(nx - 14, ny + 12); c.lineTo(nx + 40, ny + 56); c.stroke(); c.restore(); }
    chip('ON HIS NECK: HE IS THEIRS', CX, CHIPY, T.house - 1.2, T.snaps - .5, { size: 54, col: '#8fc4ff' });
    chip('IT BREAKS: HE IS FREE', CX, CHIPY, T.snaps - .35, T.three - .45, { size: 58, col: GOLD });
    chip('THE BOOK WARNS YOU 3 TIMES', CX, CHIPY, T.three - .3, T.one - .15, { size: 54, col: GOLD });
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
    chip('IN HIS DREAM: FREE OF IT', CX, CHIPY, T.neck - .15, T.wakes - .1, { size: 54, col: GOLD });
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
    if (t < T.two || t >= T.w3) return;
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
      const own = ease(t, T.own - .1, T.own + .5), s2 = 1.34 * (1 + .12 * own + .05 * ramp(t, sitAt, T.w3)), sx = CX - 30, by = fy - 232 * s2;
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
      chip('WITH THE BELL: NEVER A HUNTER', CX, CHIPY, T.bell - .25, T.w3 - .1, { size: 50, col: '#ff7a66' });
    }
  }

  /* ================================================================ three: the camp; the fight; the snap; free */
  const FY = 1236, RS = 1.08, LS = .98;
  const LT = (name, x, y, s, o) => WR.pose(name, x, y, s, Object.assign({ coat: 'paletabby' }, o));
  const zoomAt = (px, py, z, fn) => { const c = g(); c.save(); c.translate(px, py); c.scale(z, z); c.translate(-px, -py); fn(); c.restore(); };
  function day(a = .3) { dim(a, '12,9,4'); }
  function highrock(x, y) { // the Highrock: a grey boulder, its flat top at y
    const c = g(); c.save(); c.translate(x, y);
    c.fillStyle = '#4b5762'; c.beginPath(); c.moveTo(-260, 470); c.lineTo(-236, 150); c.lineTo(-150, 18); c.lineTo(40, -8); c.lineTo(230, 30); c.lineTo(300, 200); c.lineTo(330, 470); c.closePath(); c.fill();
    c.fillStyle = '#6d7b87'; c.beginPath(); c.moveTo(-150, 18); c.lineTo(40, -8); c.lineTo(230, 30); c.lineTo(150, 74); c.lineTo(-90, 70); c.closePath(); c.fill();
    c.strokeStyle = '#1b2530'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-260, 470); c.lineTo(-236, 150); c.lineTo(-150, 18); c.lineTo(40, -8); c.lineTo(230, 30); c.lineTo(300, 200); c.lineTo(330, 470); c.stroke();
    c.strokeStyle = 'rgba(20,28,36,.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-90, 70); c.lineTo(-120, 230); c.lineTo(-70, 330); c.moveTo(150, 74); c.lineTo(190, 250); c.moveTo(20, 150); c.lineTo(60, 300); c.stroke();
    c.restore();
  }
  // the Clan, watching from the foot of the frame (picture only: nothing to read down here)
  const CLAN = ['grey', 'cream', 'dusk', 'brown', 'silver'];
  function clanBelow(t, t0, o = {}) {
    const c = g(), a = ease(t, t0, t0 + .5); if (a <= 0) return;
    shade(1900, 1560, .75, true);
    CLAN.forEach((coat, i) => {
      const x = 112 + i * 214, y = 1742 + (1 - E.back(clamp(a * 2 - i * .2))) * 300 + Math.sin(t * 2.2 + i * 1.7) * (o.stir ? 12 : 5);
      WR.pose('head', x, y, .86, { coat, face: o.face ? o.face(i) : 'neutral', lx: o.lx ?? (x < CX ? .4 : -.4), ly: -.75, tilt: Math.sin(t * 1.3 + i) * .05, earBack: o.ear ?? 0 });
    });
  }
  function brokenCollar(x, y, s, a = 1, rot = 0) { // the collar, snapped: two ends of the band and the bell
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineCap = 'round';
    for (const [w0, col] of [[17, '#1b2530'], [11, BLUE]]) { c.strokeStyle = col; c.lineWidth = w0; c.beginPath(); c.moveTo(-34, -4); c.quadraticCurveTo(-14, 24, 4, 26); c.stroke(); c.beginPath(); c.moveTo(16, 24); c.quadraticCurveTo(34, 12, 38, -8); c.stroke(); }
    c.fillStyle = GOLD; c.beginPath(); c.arc(8, 40, 11, 0, TAU); c.fill(); c.strokeStyle = '#1b2530'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#5a3e0a'; c.fillRect(2, 42, 12, 2.5);
    c.restore();
  }
  function qmark(str, x, y, t0, size = 150, col = CREAM) {
    const t = SK.T, p = E.back(ramp(t, t0, t0 + .25)); if (p <= 0) return; const c = g();
    c.save(); c.translate(x, y - (t - t0) * 14); c.rotate(Math.sin(t * 3 + x) * .12); c.scale(p, p); c.font = `700 ${size}px "Caveat"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = 'rgba(6,10,14,.9)'; c.strokeText(str, 0, 0); c.fillStyle = col; c.fillText(str, 0, 0); c.restore();
  }
  function cross(x, y, r, t0) { // a red cross stamped on
    const p = E.back(ramp(SK.T, t0, t0 + .2)); if (p <= 0) return; const c = g();
    c.save(); c.translate(x, y); c.scale(p, p); c.lineCap = 'round'; c.strokeStyle = '#1b2530'; c.lineWidth = 40; c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, r); c.moveTo(r, -r); c.lineTo(-r, r); c.stroke(); c.strokeStyle = '#ff5a4a'; c.lineWidth = 26; c.stroke(); c.restore();
  }
  function sunShaft(x, y, a) {
    if (a <= 0) return; const c = g(); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a * .6;
    const gr = c.createLinearGradient(x + 360, y - 900, x, y); gr.addColorStop(0, 'rgba(255,236,170,0)'); gr.addColorStop(1, 'rgba(255,224,150,.95)'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(x + 240, y - 980); c.lineTo(x + 640, y - 980); c.lineTo(x + 250, y + 40); c.lineTo(x - 250, y + 40); c.closePath(); c.fill(); c.restore();
    glow(x, y - 200, 380, 'rgba(255,200,110,.9)', a * .4);
  }
  function embers(x, y, a, n = 18) {
    const c = g(), t = SK.T; for (let i = 0; i < n; i++) { const ph = (t * (.3 + rnd(i) * .3) + rnd(i + 7)) % 1; c.save(); c.globalAlpha *= a * (1 - ph) * .9; c.fillStyle = ['#ffb347', '#ff7a2a', '#ffe2a0'][i % 3]; c.beginPath(); c.arc(x + (rnd(i + 3) - .5) * 520 + Math.sin(t * 2 + i) * 14, y - ph * 700, 5 + rnd(i) * 7, 0, TAU); c.fill(); c.restore(); }
  }
  // Rusty side-on with his collar round his neck (or bare), every paw on the ground
  function rustySide(x, y, s, o, collar = true, swing = 0) {
    SK.at(x, y, o.rot ?? 0, s, () => { noCollar(() => R.walk(Object.assign({ dist: 875, lx: 1, blink: false }, o))); if (collar) sideCollar(o.crouch ?? 0, swing, o.noBell); });
  }

  function camp3(t) { // T.w3 .. T.attacks: nobody knows what he is, until one cat spots the collar; what Longtail says it means
    if (t < T.w3 || t >= T.attacks - .12) return;
    const c = g(), inAt = T.camp + .45, seen = t >= T.spots - .05, lt = t >= T.long - .35;
    day(); floor(CX - 60, FY, 520, 'rgba(255,200,120,.5)');
    highrock(880, 730);
    SK.at(890, 738, 0, .62 * E.back(ramp(t, T.w3 + .1, T.w3 + .45)), () => BL.sit({ face: 'stern', lx: -.7, ly: .6, blink: false }));
    if (t < inAt) { // he comes in on four legs, behind Bluestar's word
      const x = lerp(-330, 300, ease(t, T.w3 + .15, inAt, E.out));
      rustySide(x, FY, RS, { dist: (x + 330) / RS + 190, face: 'worried', lx: .6, ly: -.3 }, true, Math.sin(t * 7) * .3);
    } else {
      const back = ease(t, T.long - .4, T.long + .2), s = 1.16 * (1 + .1 * ease(t, T.spots - .1, T.spots + .3)) * (1 - .17 * back), nx = 330 - 100 * back, ny = FY - 232 * s;
      const sp = ease(t, T.spots - .1, T.spots + .2);
      if (sp > 0) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = sp * .4; c.fillStyle = '#ffe9b0'; c.beginPath(); c.moveTo(nx - 40, 380); c.lineTo(nx + 40, 380); c.lineTo(nx + 230, ny + 120); c.lineTo(nx - 230, ny + 120); c.closePath(); c.fill(); c.restore(); }
      SK.at(nx, FY, 0, s, () => R.sit({ face: seen ? (t < T.spots + .7 ? 'alarmed' : 'worried') : 'worried', lx: lt ? .8 : Math.sin(t * 2.6) * .8, ly: lt ? -.1 : -.2, earBack: seen ? .6 : .2, tilt: Math.sin(t * 2.6) * .04 * (lt ? 0 : 1) }));
      if (seen) { glow(nx, ny + 24, 200, 'rgba(120,180,255,.95)', .5 + .25 * Math.sin(t * 8)); rings(nx, ny + 40, T.spots, 3, .6); }
      if (!seen) { qmark('?', 150, 640, T.tell - .45); qmark('?', 520, 560, T.tell - .2); qmark('?', 330, 470, T.tell + .1); qmark('?', 640, 690, T.tell + .4, 120); }
      // the three things Longtail says it means
      if (t >= T.mark - .3 && t < T.poor - .2) { // his owners' mark: the line back to the house
        const p = ease(t, T.mark - .3, T.mark + .2), hx = 560, hy = 560; house(hx, hy, 1.25, p);
        c.save(); c.globalAlpha = p; c.setLineDash([26, 18]); c.lineDashOffset = -t * 70; c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = '#9fd0ff'; c.shadowColor = '#3f8cff'; c.shadowBlur = 20; c.beginPath(); c.moveTo(nx + 40, ny + 10); c.quadraticCurveTo(nx + 260, ny + 60, hx - 10, hy + 96); c.stroke(); c.restore();
      }
      if (t >= T.poor - .2 && t < T.enemy - .2) { const d = t - (T.poor - .2), mx = 640 - Math.min(d, .9) * 330; mouse(mx, 600 - Math.abs(Math.sin(d * 18)) * 18, 4.6, 1, -1); cross(mx, 596, 84, T.poor + .3); rings(nx, ny + 40, T.poor - .1, 3, .6); }
      if (t >= T.enemy - .2 && t < T.right) { rings(nx, ny + 40, T.enemy - .1, 4, 1); rings(nx, ny + 40, T.enemy + .5, 4, 1);
        [[130, 500], [430, 470], [600, 620], [330, 600]].forEach(([ex, ey], i) => { const p = E.back(ramp(t, T.enemy + i * .16, T.enemy + i * .16 + .2)); if (p <= 0) return; const bl = Math.sin(t * 3 + i * 2) > .92 ? .15 : 1; c.save(); c.translate(ex, ey); c.scale(p, p * bl); c.shadowColor = '#ff3a2a'; c.shadowBlur = 24; c.fillStyle = '#ff5a4a'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 34, 0, 24, 13, sd * -.25, 0, TAU); c.fill(); } c.fillStyle = '#1a0606'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 34, 0, 5, 12, 0, 0, TAU); c.fill(); } c.restore(); });
      }
      if (t >= T.watched - .35) { // "we just watched it happen": the bell and the mouse again, in a bubble
        const p = E.back(ramp(t, T.watched - .35, T.watched - .05)), bx = 520, byy = 610, d = t - (T.watched - .2);
        c.save(); c.beginPath(); c.arc(bx, byy, 200 * p, 0, TAU); c.fillStyle = '#10221a'; c.fill(); c.lineWidth = 12; c.strokeStyle = '#fff3cf'; c.stroke(); c.clip();
        c.fillStyle = '#1d3526'; c.fillRect(bx - 220, byy + 70, 440, 160);
        c.save(); c.translate(bx - 70, byy - 30); c.rotate(Math.sin(d * 16) * .5 * Math.exp(-Math.max(0, d) * 1.2)); c.fillStyle = GOLD; c.beginPath(); c.arc(0, 40, 46, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = '#1b2530'; c.stroke(); c.fillStyle = '#5a3e0a'; c.fillRect(-24, 46, 48, 8); c.restore();
        rings(bx - 70, byy + 10, T.watched - .2, 3, .5);
        mouse(bx + 40 + Math.max(0, d) * 260, byy + 60, 3.2, 1, 1);
        c.restore();
      }
    }
    if (lt) { // Longtail steps out of the crowd
      const x = lerp(1400, 880, ease(t, T.long - .35, T.long + .45, E.out)), talk = t > T.long + .7 && t < T.right ? .25 + .6 * Math.abs(Math.sin(t * 13)) : 0;
      LT('walk', x, FY, LS, { flip: true, dist: (1400 - x) / LS + 110, face: t > T.mark - .4 ? 'snarl' : 'cocky', talk, lx: 1, earBack: t > T.mark - .4 ? .4 : 0, blink: false });
      const la = ease(t, T.long - .1, T.long + .2) * (1 - ease(t, T.mark - .5, T.mark - .2));
      if (la > 0) { c.save(); c.globalAlpha = la; c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, 700, 1252, 320, 70, 12); c.fill(); c.restore(); caps('LONGTAIL', 860, 1288, 46, { a: la, col: '#ffe7b0', wt: 700, ls: 6 }); }
    }
    clanBelow(t, T.camp - .2, { face: (i) => (seen ? (i % 2 ? 'cocky' : 'annoyed') : 'neutral'), stir: seen });
    chip('INTO THE THUNDERCLAN CAMP', CX, CHIPY, T.camp - .25, T.tell - .55, { size: 52, col: GOLD });
    chip('WHAT IS HE?', CX, CHIPY, T.tell - .4, T.spots - .2, { size: 60, col: '#cfe3ff' });
    chip('THE COLLAR GIVES HIM AWAY', CX, CHIPY, T.spots - .05, T.mark - .35, { size: 54, col: '#8fc4ff' });
    chip('1 · THE MARK OF HIS OWNERS', CX, CHIPY, T.mark - .2, T.poor - .35, { size: 52, col: '#8fc4ff' });
    chip('2 · A POOR HUNTER', CX, CHIPY, T.poor - .2, T.enemy - .35, { size: 56, col: '#ff7a66' });
    chip('3 · ENEMIES WILL HEAR HIM', CX, CHIPY, T.enemy - .2, T.right - .15, { size: 52, col: '#ff7a66' });
    chip('HE IS RIGHT', CX, CHIPY, T.right - .05, T.watched - .3, { size: 60, col: GOLD });
    chip('WE JUST WATCHED IT', CX, CHIPY, T.watched - .15, T.attacks - .2, { size: 56, col: GOLD });
  }

  // the two of them with the collar between them: Longtail's teeth in it, Rusty throwing himself back (u: 0 .. 1, how hard)
  const TR = .92, TL = .86;
  function tugPose(t, u, shake) {
    const c = g(), rot = -(.05 + .15 * u), xr = 262 - 52 * u + shake, xl = 900 + 8 * Math.sin(t * 23) * u;
    LT('walk', xl, FY, TL, { flip: true, dist: 110, crouch: .28, face: 'snarl', talk: .5, lx: 1, earBack: .7, blink: false, puff: .5 });
    rustySide(xr, FY, TR, { rot, dist: 875, face: 'alarmed', lx: 1, ly: -.2, earBack: .45, puff: .5, noBell: true }, true, 0);
    // the band pulled out from his neck to Longtail's teeth, and the bell shaking on it
    const ca = Math.cos(rot), sa = Math.sin(rot), px = 232 * TR, py = -236 * TR, a = [xr + px * ca - py * sa, FY + px * sa + py * ca], b = [xl - 268 * TL, FY - 250 * TL + 17], jig = Math.sin(t * 60) * 3 * (.4 + u);
    c.save(); c.lineCap = 'round'; for (const [w0, col] of [[28 - 6 * u, '#1b2530'], [19 - 6 * u, BLUE]]) { c.strokeStyle = col; c.lineWidth = w0; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (1 - u) * 30 + jig, b[0], b[1]); c.stroke(); }
    const mx = lerp(a[0], b[0], .45), my = lerp(a[1], b[1], .45) + (1 - u) * 16 + jig + 8;
    c.translate(mx, my); c.rotate(Math.sin(t * 40) * .5); c.fillStyle = GOLD; c.beginPath(); c.arc(0, 26, 22, 0, TAU); c.fill(); c.lineWidth = 4.5; c.strokeStyle = '#1b2530'; c.stroke(); c.fillStyle = '#5a3e0a'; c.fillRect(-12, 29, 24, 4); c.restore();
  }
  function fightScene(t) { // T.attacks .. T.blue: he springs; the ball of fur; the collar in Longtail's teeth; it snaps
    if (t < T.attacks - .12 || t >= T.blue) return;
    const c = g(), tugAt = T.teeth - .3, ballAt = T.attacks + .5;
    day(.34); floor(CX, FY, 540, 'rgba(255,190,110,.5)');
    if (t < ballAt) { // the spring
      const u = ramp(t, T.attacks - .12, ballAt), x = lerp(230, 600, u), y = FY - Math.sin(u * Math.PI) * 300;
      LT('walk', 900, FY, TL, { flip: true, dist: 110, face: 'alarmed', lx: 1, earBack: .6, blink: false });
      SK.at(x, y, 0, TR, () => { noCollar(() => R.leap({})); SK.at(0, 0, -.16, 1, () => sideCollar(0, Math.sin(t * 30) * .5)); });
    } else if (t < tugAt) { // a screeching ball of fur, rolling about the clearing
      const d = t - ballAt, cx = CX + Math.sin(d * 2.1) * 150, cy = 1040 + Math.sin(d * 3.7) * 40, an = d * 9;
      for (let i = 0; i < 11; i++) { const a = an * .4 + i * TAU / 11, r = 150 + 40 * Math.sin(d * 11 + i * 2); c.fillStyle = i % 2 ? '#cbb994' : '#b7a57f'; c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8, 95 + 22 * Math.sin(d * 9 + i), 0, TAU); c.fill(); }
      c.fillStyle = '#d9c9a4'; c.beginPath(); c.arc(cx, cy, 170, 0, TAU); c.fill();
      SK.at(cx + Math.cos(an) * 150, cy + Math.sin(an) * 110, Math.sin(an) * .5, .62, () => R.head({ face: 'alarmed', earBack: .5, blink: false }));
      WR.pose('head', cx - Math.cos(an) * 150, cy - Math.sin(an) * 110, .66, { coat: 'paletabby', face: 'snarl', talk: .7, earBack: .6, tilt: -Math.sin(an) * .5, blink: false });
      for (let i = 0; i < 6; i++) { const a = an * 1.3 + i * 1.05, r = 250 + 30 * Math.sin(d * 14 + i); c.save(); c.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8); c.rotate(a); c.fillStyle = i % 2 ? '#fff3cf' : GOLD; c.beginPath(); for (let k = 0; k < 8; k++) { const rr2 = k % 2 ? 12 : 34, aa = k * TAU / 8; c.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); } c.closePath(); c.fill(); c.restore(); }
      for (let i = 0; i < 5; i++) { const ph = (d * 1.4 + i * .2) % 1; c.fillStyle = i % 2 ? '#ef7b32' : '#d6c9a6'; c.save(); c.globalAlpha = 1 - ph; c.beginPath(); c.ellipse(cx + (rnd(i) - .5) * 520 * ph, cy - 120 - ph * 260 + ph * ph * 240, 16, 8, ph * 6 + i, 0, TAU); c.fill(); c.restore(); }
    } else if (t < T.snap) { // the collar in his teeth
      const u = ease(t, tugAt, T.pulls + .3) * .45 + ease(t, T.weight - .4, T.snap - .05) * .55;
      const choke = ease(t, T.breathe - .5, T.breathe + .1) * (1 - ease(t, T.weight - .5, T.weight - .1));
      zoomAt(590, 1000, 1 + .38 * choke, () => tugPose(t, u, Math.sin(t * 47) * 5 * (choke + u * .6)));
      if (choke > 0) { const gr = c.createRadialGradient(CX, 960, 260, CX, 960, 1100); gr.addColorStop(0, 'rgba(160,0,0,0)'); gr.addColorStop(1, `rgba(170,10,10,${(.45 + .2 * Math.sin(t * 9)) * choke})`); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
    } else { // snapped: they fly apart, and the collar hangs from Longtail's mouth
      const d = t - T.snap, u = ease(t, T.snap, T.snap + .45, E.out), hop = Math.sin(clamp(d / .45) * Math.PI) * 90;
      const xl = 900 + 50 * u;
      LT('walk', xl, FY - hop * .5, TL, { flip: true, dist: 110 - 50 * u / TL, face: d < .9 ? 'alarmed' : 'annoyed', lx: 1, earBack: .6, blink: false });
      { const f = ease(t, T.snap + .12, T.snap + .6, E.in), bnc = f >= 1 ? Math.abs(Math.sin((d - .6) * 9)) * 26 * Math.exp(-(d - .6) * 4) : 0; brokenCollar(lerp(xl - 268 * TL, 545, f), lerp(FY - hop * .5 - 226 * TL, FY - 96, f) - bnc, lerp(2.2, 1.9, f), 1, Math.sin(t * 5) * .2 * (1 - f) + .1 * f); } // it drops from his mouth to the ground
      rustySide(210 - 40 * u, FY - hop, TR, { rot: -.2 * (1 - u), dist: 875 - 40 * u / TR, face: d < .8 ? 'alarmed' : 'neutral', lx: 1, ly: -.2, earBack: .45 * (1 - ramp(d, .6, 1.2)), puff: .5 * (1 - ramp(d, .4, 1.4)) }, false);
      for (let i = 0; i < 9; i++) { const ph = d * 1.5 - i * .03; if (ph > 0 && ph < 1) { c.save(); c.globalAlpha = 1 - ph; c.fillStyle = i % 2 ? '#9fd0ff' : GOLD; c.beginPath(); c.arc(560 + (rnd(i) - .5) * 700 * ph, 930 - ph * 300 * rnd(i + 4) + ph * ph * 330, 11, 0, TAU); c.fill(); c.restore(); } }
      big('SNAP!', T.snap, T.snap + 1.1, { size: 250, col: GOLD, y: 600, italic: true, rot: -.06 });
    }
    clanBelow(t, T.attacks - 5, { face: (i) => (t >= T.snap ? 'alarmed' : i % 2 ? 'cocky' : 'neutral'), stir: true, ear: t >= T.snap ? .5 : 0 });
    chip('RUSTY ATTACKS', CX, CHIPY, T.attacks - .1, T.teeth - .45, { size: 60, col: '#ff7a66' });
    chip('THE COLLAR, IN HIS TEETH', CX, CHIPY, T.teeth - .25, T.breathe - .35, { size: 54, col: '#8fc4ff' });
    chip('HE CAN’T BREATHE', CX, CHIPY, T.breathe - .2, T.choking - .55, { size: 60, col: '#ff7a66' });
    chip('THE PET’S MARK IS CHOKING HIM', CX, CHIPY, T.choking - .4, T.weight - .4, { size: 50, col: '#ff7a66' });
    chip('ALL HIS WEIGHT AGAINST IT', CX, CHIPY, T.weight - .25, T.snap - .1, { size: 54, col: GOLD });
  }

  function turn(t) { // T.blue .. T.why: what Bluestar says it means: he is free
    if (t < T.blue || t >= T.why) return;
    const c = g(), free = ease(t, T.free - .15, T.free + .35), s = 1.0 * (1 + .06 * free), nx = 250, ny = FY - 232 * s;
    day(.3 - .12 * free); floor(CX, FY, 540, 'rgba(255,200,120,.5)');
    const st = ease(t, T.star - .3, T.star + .4) * (1 - ease(t, T.why - .6, T.why));
    if (st > 0) for (let i = 0; i < 16; i++) SK.sparkle(70 + rnd(i + 80) * 940, 440 + rnd(i + 90) * 330, 34 + rnd(i) * 26, st * (.5 + .5 * Math.sin(t * 3 + i)), i + 70, '#e6f0ff');
    sunShaft(nx, FY, free);
    // the line back to his owners: it shows once more, and falls away
    const ta = ease(t, T.released - 1.0, T.released - .6), fall = ramp(t, T.released, T.released + .7);
    if (ta > 0 && fall < 1) { const hx = 600, hy = 560; house(hx, hy - fall * 60, 1.2, ta * (1 - fall));
      c.save(); c.globalAlpha = ta * (1 - fall); c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = '#9fd0ff'; c.shadowColor = '#3f8cff'; c.shadowBlur = 20;
      for (let i = 0; i < 9; i++) { const u0 = i / 9, u1 = u0 + .06, P = (u) => [lerp(lerp(nx + 40, nx + 250, u), lerp(nx + 250, hx - 10, u), u), lerp(lerp(ny + 10, ny + 70, u), lerp(ny + 70, hy + 96, u), u)], p0 = P(u0), p1 = P(u1), dy = fall * fall * (500 + rnd(i) * 500), dx = fall * (rnd(i + 3) - .5) * 160; c.beginPath(); c.moveTo(p0[0] + dx, p0[1] + dy); c.lineTo(p1[0] + dx, p1[1] + dy); c.stroke(); }
      c.restore(); }
    noCollar(() => SK.at(nx, FY, 0, s, () => R.sit({ face: free > .3 ? 'happy' : 'worried', lx: free > .3 ? .3 : .8, ly: free > .3 ? -.5 : -.15, up: .45 * free, earBack: .3 * (1 - free), blink: false })));
    glow(nx, ny + 20, 190, 'rgba(255,210,110,.95)', free * (.5 + .2 * Math.sin(t * 6)));
    brokenCollar(545, FY - 96, 1.9, 1, .1);
    glow(545, FY - 50, 170, 'rgba(120,180,255,.95)', ease(t, T.honor - .6, T.honor) * (1 - free) * (.5 + .2 * Math.sin(t * 7)));
    const bx = lerp(1400, 900, ease(t, T.blue, T.blue + 1.25, E.out)), talk = t > T.honor - 1.4 && t < T.free + .7 ? .2 + .6 * Math.abs(Math.sin(t * 12)) : 0;
    SK.at(bx, FY, 0, [-.9, .9], () => BL.walk({ dist: (1400 - bx) / .9 + 120, face: free > .3 ? 'warm' : 'stern', talk, lx: 1, ly: .2, blink: false }));
    clanBelow(t, T.blue - 9, { face: (i) => (free > .3 ? 'neutral' : 'alarmed'), ear: 0 });
    chip('BLUESTAR STEPS IN', CX, CHIPY, T.blue + .05, T.honor - 1.5, { size: 56, col: '#cfe3ff' });
    chip('LOST FIGHTING FOR HIS HONOR', CX, CHIPY, T.honor - 1.35, T.star - .2, { size: 52, col: '#8fc4ff' });
    chip('STARCLAN HAS SPOKEN', CX, CHIPY, T.star - .05, T.released - .75, { size: 56, col: '#e6f0ff' });
    chip('RELEASED FROM HIS OWNERS', CX, CHIPY, T.released - .6, T.free - .3, { size: 54, col: '#8fc4ff' });
    chip('HE IS FREE', CX, CHIPY, T.free - .15, T.why - .1, { size: 66, col: GOLD });
    big('FREE', T.free - .05, T.free + 1.5, { size: 270, col: GOLD, y: 560 });
  }

  function whyScene(t) { // T.why .. T.next: why it had to be torn off, in front of them all
    if (t < T.why || t >= T.next) return;
    const c = g(), A = T.torn - .2, B = T.whole - .25, C = T.freedom - .7;
    if (t < A) { // not slipped off, not left at home
      day(.3); floor(CX, FY, 540, 'rgba(255,200,120,.5)'); sunShaft(330, FY, .8);
      noCollar(() => SK.at(330, FY, 0, 1.3, () => R.sit({ face: 'neutral', lx: .7, ly: -.5, up: .3, blink: false })));
      const p = E.back(ramp(t, T.why + .2, T.why + .5)), bx = 780, byy = 700;
      c.save(); c.beginPath(); c.arc(bx, byy, 215 * p, 0, TAU); c.fillStyle = '#16233c'; c.fill(); c.lineWidth = 12; c.strokeStyle = '#fff3cf'; c.stroke(); c.restore();
      if (t < T.left - .25) { const d = Math.max(0, t - T.slip + .2); neckBell(bx + Math.sin(d * 5) * 14, byy - 40 + d * 90, 1.5 * p, 0, Math.sin(t * 6) * .3); if (t > T.slip - .3) cross(bx, byy, 120, T.slip + .3); }
      else { house(bx - 50, byy - 10, 1.5, 1); neckBell(bx + 96, byy + 40, .8, .2, 0); cross(bx, byy, 120, T.home - .05); }
    } else if (t < B) { // torn off, in a fight
      day(.34); floor(CX, FY, 540, 'rgba(255,190,110,.5)');
      zoomAt(590, 1000, 1.1 + .1 * ramp(t, A, B), () => tugPose(t, 1, Math.sin(t * 47) * 6));
    } else if (t < C) { // the whole Clan saw it
      day(.3); const z = 1 + .08 * ramp(t, B, C);
      zoomAt(CX, 1000, z, () => {
        highrock(CX, 690); SK.at(CX + 10, 698, 0, .62, () => BL.sit({ face: 'stern', ly: .5, blink: false }));
        [[130, 960, 'grey'], [950, 960, 'cream'], [130, FY + 50, 'silver'], [400, FY + 60, 'dusk'], [680, FY + 60, 'brown'], [950, FY + 50, 'white']].forEach(([x, y, coat], i) => { const p = E.back(ramp(t, B + i * .07, B + i * .07 + .25)); if (p > 0) WR.pose('sit', x, y + Math.sin(t * 2 + i) * 3, .52 * p, { coat, face: 'neutral', lx: (CX - x) / 600, ly: .3, blink: false }); });
      });
    } else { // he earned it
      day(.16); sunShaft(CX, 1290, 1); const s = 1.62 * (1 + .06 * ramp(t, C, T.next));
      noCollar(() => SK.at(CX, 1292, 0, s, () => R.sit({ face: 'happy', lx: 0, ly: -.2, up: .3, blink: false })));
      glow(CX, 1292 - 232 * s + 20, 230, 'rgba(255,210,110,.95)', .55 + .2 * Math.sin(t * 6));
    }
    chip('WHY IT HAD TO BREAK', CX, CHIPY, T.why + .05, T.slip - .45, { size: 58, col: GOLD });
    chip('NOT SLIP OFF', CX, CHIPY, T.slip - .3, T.left - .45, { size: 60, col: '#ff7a66' });
    chip('NOT BE LEFT AT HOME', CX, CHIPY, T.left - .3, A - .1, { size: 56, col: '#ff7a66' });
    chip('TORN OFF, IN A FIGHT', CX, CHIPY, A, B - .12, { size: 58, col: '#bff0b0' });
    chip('THE WHOLE CLAN SAW IT', CX, CHIPY, B, C - .12, { size: 56, col: '#cfe3ff' });
    chip('HE EARNED HIS FREEDOM', CX, CHIPY, C, T.next - .1, { size: 58, col: GOLD });
  }

  function bury(t) { // T.next .. T.luck: he buries it; it is never named again; Firepaw
    if (t < T.next || t >= T.luck) return;
    const c = g(), F = T.fire - .3;
    if (t >= F) { // his new name
      day(.14); sunShaft(CX, 1290, 1); embers(CX, 1300, 1);
      const s = 1.6 * (1 + .06 * ramp(t, F, T.luck));
      noCollar(() => SK.at(CX, 1292, 0, s, () => R.sit({ face: 'happy', lx: 0, ly: -.1, up: .25, blink: false })));
      glow(CX, 1000, 520, 'rgba(255,140,40,.9)', .3 + .1 * Math.sin(t * 5));
      big('Firepaw', F + .1, T.luck, { size: 210, col: '#ffb347', y: 600 });
      chip('HIS NEW NAME', CX, CHIPY, F + .05, T.luck - .1, { size: 60, col: GOLD });
      return;
    }
    day(.3); floor(CX, FY, 540, 'rgba(255,200,120,.5)');
    const kick = ease(t, T.dirt - .5, T.dirt - .2) * (1 - ease(t, T.after - .3, T.after)), cover = ease(t, T.dirt - .2, T.bury2 + .6), off = ease(t, T.never - .2, T.gone2 + .5, E.in), mx = 300;
    brokenCollar(mx, FY - 96, 1.9, 1 - ramp(cover, .75, 1), .1);
    if (cover > 0) { c.save(); c.fillStyle = '#5b452c'; c.beginPath(); c.ellipse(mx, FY + 14, 200 * Math.sqrt(cover), 150 * cover, 0, Math.PI, TAU); c.fill(); c.fillStyle = '#74593a'; c.beginPath(); c.ellipse(mx - 30, FY + 6, 120 * Math.sqrt(cover), 84 * cover, 0, Math.PI, TAU); c.fill(); c.restore(); }
    const hs = ease(t, T.bury2 - .3, T.bury2 + .7); // the house cat goes under with it
    if (hs > 0 && hs < 1) house(mx, FY - 210 + hs * 190, 1.1 * (1 - hs * .5), 1 - hs);
    const x = 650 + off * 900, dist = 875 + (kick > 0 ? Math.sin(t * 15) * 46 * kick : 0) + off * 900 / RS;
    rustySide(x, FY, RS, { dist, face: off > 0 ? 'happy' : 'neutral', lx: 1, lookBack: t < T.dirt - .5 || (t > T.bury2 + .9 && off <= 0), ly: .2, rot: kick * .05 }, false);
    if (kick > 0) for (let i = 0; i < 16; i++) { const ph = ((t * 2.3 + i / 16) % 1), sx = x - 150, ex = mx + (rnd(i) - .5) * 160; c.save(); c.globalAlpha = kick * (1 - ph * .5); c.fillStyle = i % 3 ? '#6a5134' : '#8a6c46'; c.beginPath(); c.arc(lerp(sx, ex, ph), FY - 10 - Math.sin(ph * Math.PI) * (150 + rnd(i + 5) * 140), 13 + rnd(i) * 12, 0, TAU); c.fill(); c.restore(); }
    clanBelow(t, T.next - 9, { face: () => 'neutral' });
    chip('WATCH WHAT HE DOES NEXT', CX, CHIPY, T.next + .05, T.dirt - .5, { size: 54, col: '#cfe3ff' });
    chip('HE BURIES IT', CX, CHIPY, T.dirt - .35, T.bury2 - .4, { size: 62, col: GOLD });
    chip('HE BURIES THE HOUSE CAT', CX, CHIPY, T.bury2 - .25, T.after - .1, { size: 54, col: GOLD });
    chip('THE COLLAR: NEVER NAMED AGAIN', CX, CHIPY, T.after + .05, T.gone2 - .3, { size: 50, col: '#8fc4ff' });
    chip('THE HOUSE CAT IS GONE', CX, CHIPY, T.gone2 - .15, F - .05, { size: 56, col: '#8fc4ff' });
  }

  function question(t) { // T.luck .. T.nextWhy: luck, or StarClan? ask them
    if (t < T.luck || t >= T.nextWhy) return;
    const c = g(), a = ease(t, T.luckW - .4, T.luckW - .1, E.out), b = ease(t, T.starW - .4, T.starW - .1, E.out), wh = t >= T.which - .1 ? Math.sin((t - T.which) * 7) : 0;
    dim(.62);
    const word = (str, x, y, size, col, p) => { if (p <= 0) return; c.save(); c.translate(x, y); c.scale(.6 + .4 * E.back(p), .6 + .4 * E.back(p)); c.globalAlpha = p; c.font = `900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = 'rgba(6,10,14,.92)'; c.strokeText(str, 0, 0); c.fillStyle = col; c.fillText(str, 0, 0); c.restore(); };
    if (a > 0) { glow(275, 820, 300, 'rgba(255,240,200,.9)', .3 * a); c.save(); c.globalAlpha = a; WR.pose('head', 275, 820 + (1 - a) * 80 + Math.sin(t * 2.4) * 14, 1.45 * (1 + .06 * Math.max(0, wh)), { coat: 'dusk', face: 'cocky', lx: .5, tilt: -.08, blink: false }); c.restore(); word('Luck?', 275, 1100, 130, CREAM, a); }
    if (b > 0) { glow(805, 820, 300, 'rgba(160,200,255,.9)', .35 * b); for (let i = 0; i < 8; i++) SK.sparkle(640 + rnd(i + 20) * 340, 560 + rnd(i + 30) * 200, 26 + rnd(i) * 18, b * (.5 + .5 * Math.sin(t * 3 + i)), i + 40, '#e6f0ff');
      c.save(); c.globalAlpha = b; SK.at(805, 820 + (1 - b) * 80 + Math.sin(t * 2.4 + 2) * 14, .06 + Math.sin(t * 1.7) * .04, 1.45 * (1 + .06 * Math.max(0, -wh)), () => BL.head({ face: 'stern', lx: -.5, blink: false })); c.restore(); word('StarClan?', 805, 1100, 106, '#cfe3ff', b); }
    if (a > 0 && b > 0) word('or', CX, 980, 80, GOLD, b);
    const cm = ease(t, T.comments - .7, T.comments - .4);
    if (cm > 0) { const bob = Math.sin(t * 8) * 16; c.save(); c.globalAlpha = cm; c.translate(900 + bob, 1236); c.fillStyle = GOLD; c.strokeStyle = '#1b2530'; c.lineWidth = 8; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-90, -24); c.lineTo(0, -24); c.lineTo(0, -58); c.lineTo(76, 0); c.lineTo(0, 58); c.lineTo(0, 24); c.lineTo(-90, 24); c.closePath(); c.stroke(); c.fill(); c.restore(); }
    chip('A SIGN, OR JUST LUCK?', CX, CHIPY, T.luck + .05, T.comments - .85, { size: 58, col: GOLD });
    chip('TELL US IN THE COMMENTS', CX, CHIPY, T.comments - .7, T.nextWhy - .1, { size: 56, col: GOLD });
  }

  function outro(t) { // T.nextWhy .. the end: the next why, and the ask
    if (t < T.nextWhy) return;
    const c = g(), S0 = T.sub - .25;
    dim(.66);
    if (t < S0) {
      caps('NEXT', CX, 470, 60, { col: AMBER, ls: 12, wt: 700 });
      const row = (str, y, col, t0) => { const p = E.out(ramp(t, t0, t0 + .25)); if (p <= 0) return; c.save(); c.globalAlpha = p; c.translate(CX, y + (1 - p) * 40); c.font = '900 104px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 30; c.fillStyle = col; c.fillText(str, 0, 0); c.restore(); };
      row('Why does Ravenpaw', 600, CREAM, T.nextWhy + .5); row('collapse?', 726, GOLD, T.collapse - .2);
      c.save(); c.fillStyle = 'rgba(214,224,246,.26)'; c.beginPath(); c.arc(CX, 1060, 330, 0, TAU); c.fill(); c.restore(); glow(CX, 1060, 460, 'rgba(230,236,255,.9)', .5);
      const fall = ease(t, T.collapse + .1, T.collapse + .5, E.in);
      if (fall < 1) SK.at(CX + Math.sin(t * 5) * 14 * (1 - fall), FY, Math.sin(t * 5) * .07 + fall * .9, .92, () => WR.pose('sit', 0, 0, 1, { coat: 'raven', face: 'alarmed', lx: Math.sin(t * 4) * .5, blink: false }));
      else { WR.pose('flop', CX + 40, FY, 1.0, { coat: 'raven', face: 'sad', kicking: 0, collar: false }); const d = t - (T.collapse + .5); for (let i = 0; i < 8; i++) { const u = d * 1.8 - i * .04; if (u > 0 && u < 1) { c.save(); c.globalAlpha = (1 - u) * .7; c.fillStyle = '#cfd6c6'; c.beginPath(); c.arc(CX + (rnd(i) - .5) * 700 * u, FY - 10 - u * 60, 20 + u * 30, 0, TAU); c.fill(); c.restore(); } } }
      return;
    }
    // the ask: the channel's card, and the button pressed as the sentence ends
    const p = E.back(ramp(t, S0, S0 + .3)), press = ramp(t, T.end - .45, T.end - .3), done = t >= T.end - .3, cy = 800 + Math.sin(t * 2.6) * 12;
    c.save(); c.translate(CX, cy); c.scale(p, p);
    c.fillStyle = 'rgba(8,15,21,.94)'; rr(c, -440, -330, 880, 700, 44); c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,179,71,.6)'; c.stroke();
    c.save(); c.beginPath(); c.arc(0, -150, 132, 0, TAU); c.fillStyle = '#2b4a3a'; c.fill(); c.clip(); noCollar(() => SK.at(0, -128, 0, .92, () => R.head({ face: 'happy', blink: false, tilt: Math.sin(t * 3) * .12, lx: Math.sin(t * 2) * .6 }))); c.restore();
    c.lineWidth = 8; c.strokeStyle = AMBER; c.beginPath(); c.arc(0, -150, 132, 0, TAU); c.stroke();
    c.restore();
    SK.at(CX, cy, 0, p, () => caps('Warrior Cats Animated', 0, 60, 66, { col: '#fff7e6', wt: 700, ls: 2 }));
    const bs = p * (1 - .07 * Math.sin(press * Math.PI));
    c.save(); c.translate(CX, cy + 220); c.scale(bs, bs); c.fillStyle = done ? '#3a444d' : '#e0332b'; rr(c, -250, -62, 500, 124, 62); c.fill(); c.restore();
    SK.at(CX, cy + 220, 0, bs, () => caps(done ? 'SUBSCRIBED' : 'SUBSCRIBE', done ? -36 : 0, 3, done ? 50 : 58, { col: '#fff', wt: 700, ls: 5 }));
    if (done) { const d = t - (T.end - .3); c.save(); c.translate(CX + 200, cy + 206); c.rotate(Math.sin(d * 22) * .5 * Math.exp(-d * 2.4)); c.fillStyle = GOLD; c.beginPath(); c.arc(0, 4, 24, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = '#1b2530'; c.stroke(); c.fillStyle = '#5a3e0a'; c.fillRect(-13, 8, 26, 4); c.restore();  }
  }

  /* ---------------------------------------------------------------- the question on top, and the count */
  function strap(t) {
    const a = ease(t, T.it - .02, T.it + .28, E.out); if (a <= 0) return;
    const c = g(), y = 132 - (1 - a) * 30;
    c.save(); c.globalAlpha = a; shade(0, 330, .8); c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, CX - 482, y - 50, 964, 100, 16); c.fill(); c.fillStyle = AMBER; c.fillRect(CX - 482, y - 50, 9, 100); c.restore();
    caps('WHY THE COLLAR HAD TO BREAK', CX + 4, y + 2, 50, { a, col: '#fff7e6', wt: 700, ls: 5.5 });
    // three bells: one for each warning; a bell lights as the narrator counts it
    const done = [T.one, T.two, T.w3];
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
    camp3(t); fightScene(t); turn(t); whyScene(t); bury(t); question(t); outro(t);
    strap(t);
    big('ONE', T.one, T.one + .75, { col: GOLD, y: 560, size: 260 });
    big('TWO', T.two, T.two + .75, { col: GOLD, y: 560, size: 260 });
    big('THREE', T.w3, T.w3 + .75, { col: GOLD, y: 560, size: 230 });
    for (const tc of [T.it, T.one, T.wakes, T.two, T.rings, T.gone, T.sit, T.w3, T.camp + .45, T.spots, T.attacks - .12, T.teeth - .3, T.snap, T.blue, T.free, T.why, T.torn - .2, T.whole - .25, T.freedom - .7, T.next, T.fire - .3, T.luck, T.nextWhy, T.sub - .25]) flash(tc);
  }

  SK.film({
    duration: DUR, camera, speedLines: false, fadeOut: .5, overlay,
    draw(t) { SK.image('map', MW / 2, MH / 2, MW, MH); grade(t); },
  });
})();
