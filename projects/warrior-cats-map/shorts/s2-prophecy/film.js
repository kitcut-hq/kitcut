/* Warriors: Into the Wild, told by the map -- place 1 (Sunningrocks) as a vertical Short, part 2 of 2:
   "Only two cats heard the prophecy" (1080 x 1920, 30 fps). Only Bluestar and Spottedleaf heard it, and one
   of them gives Rusty his name. First the naming, by day, in a shaft of sunlight, "for his flame-colored
   coat", her eyes flashing; "It does." Then back to the night ThunderClan lost Sunningrocks (a flashback):
   the three reasons it may not survive (the lost battle, the late spring, fewer kits); Spottedleaf;
   StarClan; the shooting star; the prophecy; "Fire?"; she does not know, and has never been wrong; the
   fire is a ginger house cat asleep in Twolegplace; chapter 19, where Spottedleaf tells him, and soon
   after she is killed. The next Short, the ask. (Reordered after the first review: the channel already
   has the prophecy scene as a Short, so the naming leads and the night answers it.)

   Built to be a hit (shorts/SCRIPTS.md): frame 0 is the claim over the two cats lit in a sleeping camp;
   an open loop (which of them names him, and why) paid by a detail from chapter 19; no spoken comment
   question (the owner: "cringe"). The comment trigger is in the picture: under the stars, round the
   shooting star, Bluestar has TWO tails (the series' earlier videos drew her that way by mistake and it
   drew ~100 comments; here it is on purpose, in that one held shot only: DOUBLE_TAIL below).

   The illustrated territory map (images/map.jpg, 4417 x 2475) is the ground, always travelling, at night
   (by day at the naming, at dusk in chapter 19); over it, the series' own cats large (cast/, why-collar's
   copy). Rusty wears his collar asleep (a house cat) and none once named (SK.NO_COLLAR). The narrator's
   words are burned in by the captions module (its band is y 1330-1530); the strap on top, and under it a
   bar of the book's chapters with a flame at the place the story has reached. Every cue hangs on a spoken
   word (the table T is the only place that names words); every frame is a pure function of t. */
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
  const R = SK.cast.rusty, BL = SK.cast.bluestar, SP = SK.cast.spottedleaf, OK = SK.cast.oakheart, WR = SK.cast.warrior, GP = SK.cast.graypaw;
  const GOLD = '#f1c24b', BLUE = '#3f72b5', CREAM = '#fff3e2', AMBER = '#ffb347', FLAME = '#ff9a3c', STARC = '#cfe3ff', RIVER = '#58b9f0', RED = '#ff6a55', LEAF = '#b9f5a6';
  const CHIPY = 362, FY = 1236; // the chips' line; the ground the big cats sit on, just above the captions' band

  /* ---------------------------------------------------------------- the clock, on the narrator's words (the only place words are named) */
  const L = (i) => SK.line(i) || { start: 0, end: 0 };
  const w = (li, word, n = 0) => SK.w(li, word, L(li).start, 's', n);
  const wAny = (li, words) => { for (const k of words) { const v = SK.w(li, k, -1, 's'); if (v >= 0) return v; } return L(li).start; };
  const T = {
    two0: w(0, 'two'), heard0: w(0, 'heard'), proph0: w(0, 'prophecy'), one0: w(0, 'one'), rusty0: w(0, 'rusty'), name0: w(0, 'name'),
    watch: L(1).start, joins: w(1, 'joins'), steps: w(1, 'steps'), shaft: w(1, 'shaft'), blazes8: w(1, 'blazes'),
    names: L(2).start, firepaw: w(2, 'firepaw'), flame: wAny(2, ['flamecolored', 'flame']), tells: w(2, 'tells'), but9: w(2, 'but'), flash9: w(2, 'flash'), means: w(2, 'means'),
    does: L(3).start, goback: w(3, 'go'), lost3: w(3, 'lost'), sunning: w(3, 'sunningrocks'), blue3: w(3, 'bluestar'), awake: w(3, 'awake'),
    since: L(4).start, never: w(4, 'never'), until: w(4, 'until'),
    worse: L(5).start, lostB: w(5, 'lost'), spring: w(5, 'spring'), fewer: w(5, 'fewer'), without: w(5, 'without'), survive: w(5, 'survive'),
    beside: L(6).start, spot: w(6, 'spottedleaf'), treating: w(6, 'treating'), together: w(6, 'together'), starclan: w(6, 'starclan'),
    shooting: L(7).start, treetops: w(7, 'treetops'), spot5: wAny(7, ['spottedleafs', 'spottedleaf']), bristles: w(7, 'bristles'), itis: w(7, 'its'), says: w(7, 'says'),
    fire: w(7, 'fire'), save: w(7, 'save'), clan: w(7, 'clan'), l5end: L(7).end,
    fireQ: L(8).start, every: w(8, 'every'), how: w(8, 'how'), dunno: w(8, 'spottedleaf'), butS: w(8, 'but'), wrong: w(8, 'wrong'),
    here: L(9).start, forest: w(9, 'forest'), ginger: w(9, 'ginger'), rusty: w(9, 'rusty'), asleep: w(9, 'asleep'), twoleg: w(9, 'twolegplace'), dreaming: w(9, 'dreaming'),
    wont: L(10).start, hear: w(10, 'hear'), moons: w(10, 'moons'), chapter: w(10, 'chapter'), spot10: w(10, 'spottedleaf'), soon: w(10, 'soon'), killed: w(10, 'killed'), l10end: L(10).end,
    last: L(11).start, two11: w(11, 'two'), only11: w(11, 'only'), left11: w(11, 'left'), named11: w(11, 'named'), l11end: L(11).end,
    next: L(12).start, jumps: w(12, 'jumps'), sub: w(12, 'subscribe'), end: L(12).end,
  };
  // the beats: where each scene starts (the picture cuts on these)
  const B = {
    day: T.watch - .05, steps: T.steps - .25, named: T.names - .05, eyes: T.but9 - .1, back: T.goback - .12,
    camp: T.blue3 - .25, spring: T.spring - .2, kits: T.fewer - .2, warriors: T.without - .15, beside: T.beside - .05,
    sky: T.together - .1, star: T.shooting - .2, msg: T.spot5 - .2, fireQ: T.fireQ - .05, fears: T.every - .15, dunno: T.dunno - .15, wrong: T.butS - .05,
    answer: T.here - .05, rusty: T.ginger - .35, moons: T.wont - .05, ch19: T.chapter - .25, killed: T.soon - .1, last: T.last - .45, next: T.next - .05, sub: T.sub - .25,
  };
  const DUR = T.end + 1.5;
  // the comment trigger: Bluestar's second tail, in the held shot under the stars round the shooting star (and nowhere else)
  const DOUBLE_TAIL = [B.sky, B.msg];

  /* ---------------------------------------------------------------- the map below, always travelling */
  const cz = (x, y, z) => {
    const hw = (W / 2 + 14) / z, hh = (H / 2 + 12) / z;
    return [clamp((x - hw) / (MW - 2 * hw)) * (MW - 2 * hw) + hw, clamp((y - hh) / (MH - 2 * hh)) * (MH - 2 * hh) + hh, z];
  };
  const K = (t, x, y, z, e) => [t, cz(x, y, Math.max(z, .8)), e];
  const camera = SK.camera([
    K(0, 2420, 1250, 1.05), K(B.day - .02, 2440, 1300, 1.22, E.lin),             // the camp, asleep under the sky
    K(B.day, 2420, 1430, 1.7), K(B.back - .02, 2440, 1440, 2.0, E.lin),           // the camp by day: the naming
    K(B.back, 1760, 800, 1.3), K(B.camp - .02, 1700, 750, 1.7, E.lin),            // back to the night: Sunningrocks, lost
    K(B.camp, 2420, 1400, 1.55), K(B.spring - .02, 2430, 1410, 1.8, E.lin),       // the ThunderClan camp
    K(B.spring, 2300, 1300, 1.3), K(B.beside - .02, 2420, 1380, 1.5, E.lin),
    K(B.beside, 2440, 1420, 1.7), K(B.sky - .02, 2430, 1410, 1.9, E.lin),
    K(B.sky, 2420, 1290, 1.2), K(B.msg - .02, 2400, 1190, 1.32, E.lin),           // looking up
    K(B.msg, 2425, 1420, 1.75), K(B.answer - .02, 2430, 1424, 2.05, E.lin),
    K(B.answer, 2600, 1390, 1.25), K(B.rusty - .02, 3900, 1330, 1.35, E.inOut),   // out of the forest, east
    K(B.rusty, 4120, 1330, 1.8), K(B.moons - .02, 4100, 1320, 2.1, E.lin),        // Twolegplace
    K(B.moons, 2200, 1200, .95), K(B.ch19 - .02, 2600, 1300, 1.05, E.lin),        // moons go by over the forest
    K(B.ch19, 2380, 1440, 1.8), K(B.last - .02, 2380, 1440, 2.1, E.lin),          // the camp at dusk
    K(B.last, 2420, 1300, 1.3), K(B.next - .02, 2430, 1340, 1.9, E.lin),          // the last of the two
    K(B.next, 3700, 1330, 1.7), K(DUR, 3660, 1320, 1.95, E.lin),                  // his fence
  ], [{ t: T.until + .02, w: .2, amp: 10 }, { t: T.shooting + .6, w: .3, amp: 9 }, { t: T.fire + .02, w: .3, amp: 14 }, { t: T.firepaw + .02, w: .25, amp: 10 }, { t: T.lost3 + .02, w: .2, amp: 9 }]);

  function grade(t) { // night over the map; warm round Twolegplace; daylight at the naming; dusk in chapter 19
    const c = g(), v = SK.view, cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2, r = (v.y1 - v.y0) * .62;
    let mid = [176, 196, 236], edge = [50, 70, 132];
    if (t >= B.day && t < B.back + 1.0) { // daylight at the naming, dissolving into the night of the flashback
      const k = ease(t, B.back, B.back + 1.0), D1 = [250, 236, 204], D2 = [150, 124, 92], N1 = [150, 180, 230], N2 = [30, 50, 110];
      mid = D1.map((v, i) => Math.round(lerp(v, N1[i], k))); edge = D2.map((v, i) => Math.round(lerp(v, N2[i], k)));
    }
    else if (t >= B.back + 1.0 && t < B.camp) { mid = [150, 180, 230]; edge = [30, 50, 110]; }
    else if (t >= B.rusty && t < B.moons) { mid = [214, 190, 160]; edge = [92, 64, 60]; }
    else if (t >= B.moons && t < B.ch19) { mid = [220, 214, 200]; edge = [110, 100, 110]; }
    else if (t >= B.ch19 && t < B.last) { mid = [214, 170, 190]; edge = [70, 44, 90]; }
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
    const t = SK.T, a = E.out(ramp(t, t0, t0 + .18)) * (1 - ease(t, t1, t1 + .12)); if (a <= 0) return;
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
  /** a word of fire: Playfair in a flame gradient with a hot glow (p 0..1 how far it has come in); o.fit: the widest it may be */
  function fireWord(str, x, y, size, p, o = {}) {
    if (p <= 0) return; const c = g(), t = SK.T;
    c.save(); c.font = `${o.italic ? 'italic ' : ''}900 ${size}px "Playfair Display"`; const fit = Math.min(1, (o.fit ?? 980) / c.measureText(str).width); c.restore();
    c.save(); c.translate(x, y + (1 - p) * 40); const s = (o.s ?? 1) * fit * (1.25 - .25 * E.out(p)); c.scale(s, s); c.globalAlpha *= clamp(p * 1.4);
    c.font = `${o.italic ? 'italic ' : ''}900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.shadowColor = 'rgba(255,110,30,.9)'; c.shadowBlur = 40 + 14 * Math.sin(t * 9 + x); c.lineWidth = 16; c.strokeStyle = 'rgba(20,6,2,.9)'; c.strokeText(str, 0, 0);
    const gr = c.createLinearGradient(0, -size * .5, 0, size * .5); gr.addColorStop(0, '#fff2b8'); gr.addColorStop(.45, '#ffb347'); gr.addColorStop(1, '#ff5a1f');
    c.shadowBlur = 0; c.fillStyle = gr; c.fillText(str, 0, 0);
    c.restore();
  }
  /** a headline row in Playfair, fitted to a width; parts: [[text, colour or 'fire'], ...] */
  function headRow(parts, y, size, a, maxW = 980) {
    if (a <= 0) return; const c = g();
    c.save(); c.globalAlpha *= a; c.font = `900 ${size}px "Playfair Display"`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
    const ws = parts.map(p => c.measureText(p[0]).width), tot = ws.reduce((x, b) => x + b, 0), k = Math.min(1, maxW / tot);
    c.translate(CX, y); c.scale(k, k); let x = -tot / 2;
    parts.forEach((p, i) => {
      c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 36; c.lineWidth = 16; c.strokeStyle = 'rgba(6,10,14,.92)'; c.strokeText(p[0], x, 0); c.shadowBlur = 0;
      if (p[1] === 'fire') { const gr = c.createLinearGradient(0, -size * .5, 0, size * .5); gr.addColorStop(0, '#fff2b8'); gr.addColorStop(.45, '#ffb347'); gr.addColorStop(1, '#ff5a1f'); c.fillStyle = gr; } else c.fillStyle = p[1];
      c.fillText(p[0], x, 0); x += ws[i];
    });
    c.restore();
  }
  const dim = (a, rgb = '5,10,14') => { if (a <= 0) return; const c = g(); c.fillStyle = `rgba(${rgb},${a})`; c.fillRect(0, 0, W, H); };
  function shade(y0, y1, a, up) { // a dark band fading out, from the top down (or from the bottom up)
    const c = g(), gr = c.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(up ? 1 : 0, `rgba(4,9,13,${a})`); gr.addColorStop(up ? 0 : 1, 'rgba(4,9,13,0)'); c.fillStyle = gr; c.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
  }
  function spot(x, y, rx, a) { // everything dark but a soft pool of light round (x, y)
    if (a <= 0) return; const c = g(), gr = c.createRadialGradient(x, y, rx * .35, x, y, rx);
    gr.addColorStop(0, 'rgba(3,6,12,0)'); gr.addColorStop(1, `rgba(3,6,12,${a})`); c.fillStyle = gr; c.fillRect(0, 0, W, H);
  }
  const flash = (tc, col = '255,236,200', d = .07) => { const k = Math.abs(SK.T - tc); if (k < d) { const c = g(); c.fillStyle = `rgba(${col},${(1 - k / d) * .5})`; c.fillRect(0, 0, W, H); } };
  function floor(x, y, rx, col, a = 1) {
    const c = g(); c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(x, y + 8, rx, rx * .13, 0, 0, TAU); c.fill(); c.restore();
    glow(x, y - rx * .35, rx * 1.5, col, .5 * a);
  }
  function qmark(str, x, y, t0, size = 150, col = CREAM) {
    const t = SK.T, p = E.back(ramp(t, t0, t0 + .25)); if (p <= 0) return; const c = g();
    c.save(); c.translate(x, y + Math.sin(t * 3 + x) * 10); c.rotate(Math.sin(t * 2 + x) * .12); c.scale(p, p); c.font = `900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 14; c.strokeStyle = 'rgba(6,10,14,.9)'; c.strokeText(str, 0, 0); c.fillStyle = col; c.fillText(str, 0, 0); c.restore();
  }
  function cross(x, y, r, t0, col = RED) { // a cross stamped on
    const c = g(), p = ramp(SK.T, t0, t0 + .22); if (p <= 0) return;
    c.save(); c.lineCap = 'round'; c.lineWidth = 22; c.strokeStyle = col; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 12;
    c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x - r + 2 * r * Math.min(1, p * 2), y - r + 2 * r * Math.min(1, p * 2)); c.stroke();
    if (p > .5) { const q = (p - .5) * 2; c.beginPath(); c.moveTo(x + r, y - r); c.lineTo(x + r - 2 * r * q, y - r + 2 * r * q); c.stroke(); }
    c.restore();
  }
  function stamp(str, x, y, t0, o = {}) { // a word stamped on, like ink
    const t = SK.T, p = ramp(t, t0, t0 + .14); if (p <= 0) return; const c = g(), size = o.size ?? 150, s = 1.8 - .8 * E.out(p);
    c.save(); c.translate(x, y); c.rotate(o.rot ?? -.12); c.scale(s, s); c.globalAlpha = clamp(p * 2) * (o.a ?? 1);
    c.font = `700 ${size}px "Oswald"`; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(str).width + size * .5;
    c.lineWidth = 12; c.strokeStyle = o.col ?? RED; rr(c, -tw / 2, -size * .62, tw, size * 1.24, 16); c.stroke();
    c.fillStyle = o.col ?? RED; c.fillText(str, 0, 4); c.restore();
  }
  /** a speech bubble with a quote, its tail pointing down at (tx, ty) */
  function bubble(str, y, a, tx, o = {}) {
    if (a <= 0) return; const c = g(), size = o.size ?? 60;
    c.save(); c.globalAlpha *= a; c.font = `italic 700 ${size}px "Playfair Display"`; const tw = Math.min(1000, c.measureText(str).width + 80), x0 = clamp((tx ?? CX) - tw / 2, 40, W - 40 - tw), y0 = y - (1 - a) * 14;
    c.fillStyle = 'rgba(255,247,230,.97)'; rr(c, x0, y0, tw, size * 1.9, 30); c.fill();
    const ax = clamp(tx ?? CX, x0 + 50, x0 + tw - 50); c.beginPath(); c.moveTo(ax - 22, y0 + size * 1.86); c.lineTo(ax + 22, y0 + size * 1.86); c.lineTo(ax + (o.lean ?? 0), y0 + size * 1.86 + 46); c.closePath(); c.fill();
    c.fillStyle = '#16222b'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(str, x0 + tw / 2, y0 + size * .97, tw - 40); c.restore();
  }

  /* ---------------------------------------------------------------- the night sky (screen space, over the map) */
  function sky(a, o = {}) { // a tall night sky over the upper frame, fading into the map below the treeline
    if (a <= 0) return; const c = g(), t = SK.T, yb = o.yb ?? 1250;
    const gr = c.createLinearGradient(0, 0, 0, yb); gr.addColorStop(0, `rgba(3,7,18,${.97 * a})`); gr.addColorStop(.7, `rgba(8,16,36,${.9 * a})`); gr.addColorStop(1, 'rgba(8,16,36,0)');
    c.fillStyle = gr; c.fillRect(0, 0, W, yb);
    for (let i = 0; i < 110; i++) {
      const x = rnd(i + 200) * W, y = 30 + rnd(i + 300) * (yb - 330), tw = .35 + .65 * Math.abs(Math.sin(t * (1 + rnd(i) * 2.4) + i));
      c.save(); c.globalAlpha = a * tw * (1 - y / yb) * .95; c.fillStyle = '#f4f8ff'; c.shadowColor = STARC; c.shadowBlur = 10; c.beginPath(); c.arc(x, y, 1.5 + rnd(i + 5) * 2.6, 0, TAU); c.fill(); c.restore();
    }
    if (o.moon !== false) { // the half moon of the battle, still up
      const mx = o.mx ?? 960, my = (o.my ?? 800) + Math.sin(t * .4) * 6; c.save(); c.globalAlpha = a; glow(mx, my, 190, 'rgba(244,236,200,.7)', .45);
      c.fillStyle = '#f4ecc8'; c.beginPath(); c.arc(mx, my, 46, -Math.PI / 2, Math.PI / 2); c.closePath(); c.fill(); c.restore();
    }
  }
  function treeline(y, a = 1) { // the forest's pines against the sky: their tops sway a little
    if (a <= 0) return; const c = g(), t = SK.T; c.save(); c.globalAlpha *= a;
    for (let layer = 0; layer < 2; layer++) {
      c.fillStyle = layer ? '#050c09' : '#0b1a16';
      for (let i = -1; i < 14; i++) {
        const x = i * 88 + (layer ? 44 : 0) + rnd(i + layer * 30) * 30, hh = 150 + rnd(i + 11 + layer * 7) * 170 - layer * 40, sw = Math.sin(t * .9 + i) * 5;
        c.beginPath(); c.moveTo(x - 64, y + 40); c.lineTo(x + sw, y - hh); c.lineTo(x + 64, y + 40); c.closePath(); c.fill();
      }
      c.fillRect(0, y + 30, W, 60 - layer * 10);
    }
    c.restore();
  }
  function shootingStar(t0, d, from, to) { // a shooting star across the tall sky
    const t = SK.T, u = (t - t0) / d; if (u < 0 || u > 1.3) return;
    const c = g(), e = E.out(clamp(u)), x = lerp(from[0], to[0], e), y = lerp(from[1], to[1], e), tu = clamp(e - .32 - Math.max(0, u - 1) * 2.2), tx = lerp(from[0], to[0], tu), ty = lerp(from[1], to[1], tu), fade = 1 - clamp((u - .9) / .4);
    const gr = c.createLinearGradient(tx, ty, x, y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,246,214,.97)');
    const fl = Math.max(0, 1 - Math.abs(u - .55) / .45); c.save(); c.globalAlpha = fl * .14; c.fillStyle = '#fff1cf'; c.fillRect(0, 0, W, H); c.restore();
    c.save(); c.globalAlpha = fade; c.lineCap = 'round'; c.strokeStyle = gr; c.lineWidth = 18; c.shadowColor = '#ffe9b0'; c.shadowBlur = 48; c.beginPath(); c.moveTo(tx, ty); c.lineTo(x, y); c.stroke();
    c.fillStyle = '#fffdf2'; c.shadowBlur = 80; c.beginPath(); c.arc(x, y, 21, 0, TAU); c.fill();
    c.restore();
    SK.sparkle(x, y, 120, fade, 5, '#fff6d0');
  }
  /** StarClan in the sky: a cat's head traced in stars (ears, crown, cheeks, chin) with faint lines between them */
  function starCat(x, y, s, a, seed, form = 1) {
    if (a <= 0) return; const c = g(), t = SK.T, f = E.inOut(clamp(form));
    const P = [[-52, 30], [-62, -18], [-44, -70], [-22, -34], [0, -40], [22, -34], [44, -70], [62, -18], [52, 30], [24, 58], [0, 64], [-24, 58]].map(([px, py], i) => [lerp(rnd(i + seed * 17) * W, x + px * s, f), lerp(60 + rnd(i + seed * 23) * 900, y + py * s, f)]);
    c.save(); c.globalAlpha *= a * .55 * clamp((f - .82) / .18); c.strokeStyle = STARC; c.lineWidth = 2.2; c.shadowColor = STARC; c.shadowBlur = 8; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.stroke();
    for (const sd of [-1, 1]) { c.beginPath(); c.arc(x + sd * 22 * s, y + 4 * s, 7 * s, 0, TAU); c.stroke(); } c.restore();
    P.forEach((p, i) => { const tw = .55 + .45 * Math.sin(t * 2.6 + i + seed); c.save(); c.globalAlpha *= a * tw; c.fillStyle = '#ffffff'; c.shadowColor = STARC; c.shadowBlur = 16; c.beginPath(); c.arc(p[0], p[1], 4.2 * Math.max(.7, s), 0, TAU); c.fill(); c.restore(); });
    for (const sd of [-1, 1]) { c.save(); c.globalAlpha *= a * clamp((f - .82) / .18); c.fillStyle = '#e9f3ff'; c.shadowColor = STARC; c.shadowBlur = 18; c.beginPath(); c.arc(x + sd * 22 * s, y + 4 * s, 4 * s, 0, TAU); c.fill(); c.restore(); }
  }
  /** a fire: flickering tongues, hot at the core (pure function of t) */
  function flame(x, y, s, a) {
    if (a <= 0) return; const c = g(), t = SK.T;
    glow(x, y - 90 * s, 330 * s, 'rgba(255,120,30,.95)', a * (.55 + .12 * Math.sin(t * 7)));
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
    const cols = ['rgba(255,70,20,.75)', 'rgba(255,140,40,.7)', 'rgba(255,200,90,.7)', 'rgba(255,245,200,.8)'];
    cols.forEach((col, layer) => {
      const k = 1 - layer * .22;
      for (let i = 0; i < 5; i++) {
        const off = (i - 2) * 34 * s * k, h = (210 + rnd(i + layer * 9) * 90) * s * k * (1 + .14 * Math.sin(t * (8 + i) + i * 2 + layer)), sw = Math.sin(t * 5 + i * 1.7 + layer) * 22 * s, wd = (44 + rnd(i + 3) * 20) * s * k;
        c.fillStyle = col; c.beginPath(); c.moveTo(x + off - wd, y); c.quadraticCurveTo(x + off - wd * 1.1, y - h * .45, x + off + sw, y - h); c.quadraticCurveTo(x + off + wd * 1.1, y - h * .45, x + off + wd, y); c.closePath(); c.fill();
      }
    });
    c.restore();
    c.save(); c.globalAlpha *= a; c.fillStyle = '#3a2416'; for (const [dx, r0] of [[-60, -.3], [60, .3], [0, 0]]) { c.save(); c.translate(x + dx * s, y + 6 * s); c.rotate(r0); c.fillRect(-70 * s, -10 * s, 140 * s, 20 * s); c.restore(); } c.restore();
  }
  function embers(x, y, a, n = 18, spread = 520, rise = 700) {
    const c = g(), t = SK.T; if (a <= 0) return;
    for (let i = 0; i < n; i++) { const ph = (t * (.3 + rnd(i) * .3) + rnd(i + 7)) % 1; c.save(); c.globalAlpha *= a * (1 - ph) * .9; c.fillStyle = ['#ffb347', '#ff7a2a', '#ffe2a0'][i % 3]; c.beginPath(); c.arc(x + (rnd(i + 3) - .5) * spread + Math.sin(t * 2 + i) * 14, y - ph * rise, 4 + rnd(i) * 7, 0, TAU); c.fill(); c.restore(); }
  }
  function sunShaft(x, y, a) { // a shaft of sunlight slanting down onto (x, y) (from why-collar)
    if (a <= 0) return; const c = g(); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a * .6;
    const gr = c.createLinearGradient(x + 360, y - 900, x, y); gr.addColorStop(0, 'rgba(255,236,170,0)'); gr.addColorStop(1, 'rgba(255,224,150,.95)'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(x + 240, y - 980); c.lineTo(x + 640, y - 980); c.lineTo(x + 250, y + 40); c.lineTo(x - 250, y + 40); c.closePath(); c.fill(); c.restore();
    glow(x, y - 200, 380, 'rgba(255,200,110,.9)', a * .4);
  }
  /** the sleeper's collar (his curled-up drawing has none): a blue band across the neck and the gold bell by it (from why-collar) */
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
  function brokenCollar(x, y, s, a = 1, rot = 0) { // the collar, snapped: two ends of the band and the bell (from why-collar)
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineCap = 'round';
    for (const [w0, col] of [[17, '#1b2530'], [11, BLUE]]) { c.strokeStyle = col; c.lineWidth = w0; c.beginPath(); c.moveTo(-34, -4); c.quadraticCurveTo(-14, 24, 4, 26); c.stroke(); c.beginPath(); c.moveTo(16, 24); c.quadraticCurveTo(34, 12, 38, -8); c.stroke(); }
    c.fillStyle = GOLD; c.beginPath(); c.arc(8, 40, 11, 0, TAU); c.fill(); c.strokeStyle = '#1b2530'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#5a3e0a'; c.fillRect(2, 42, 12, 2.5);
    c.restore();
  }
  function mouse(x, y, s, a, dir = 1) {
    if (a <= 0) return; const c = g(), t = SK.T; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * dir, s);
    c.strokeStyle = '#8a7a6e'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-16, 2); c.quadraticCurveTo(-34, -2 + Math.sin(t * 9) * 4, -44, 8); c.stroke();
    c.fillStyle = '#a3917f'; c.beginPath(); c.ellipse(0, 0, 18, 11, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(15, -3, 9, 7, .3, 0, TAU); c.fill();
    c.fillStyle = '#e0b4ae'; c.beginPath(); c.arc(9, -12, 5.5, 0, TAU); c.fill();
    c.fillStyle = '#1b1414'; c.beginPath(); c.arc(19, -5, 1.8, 0, TAU); c.fill(); c.beginPath(); c.arc(24, -1, 1.6, 0, TAU); c.fill();
    c.restore();
  }
  const noCollar = (fn) => { SK.NO_COLLAR = true; try { fn(); } finally { SK.NO_COLLAR = false; } };
  // his dream: a night forest in a bubble, and the hunter in it, creeping (in the dream he wears no collar: the book)
  function dreamBubble(t, t0, bx, cy, rx, ry, p) {
    if (p <= 0) return; const c = g(), k = rx / 455;
    c.save(); c.beginPath(); c.ellipse(bx, cy, rx * p, ry * p, 0, 0, TAU); c.fillStyle = '#16233c'; c.fill(); c.lineWidth = 14 * k; c.strokeStyle = '#fff3cf'; c.stroke(); c.clip();
    c.translate(bx, cy); c.scale(k, k);
    c.fillStyle = '#f4ecc8'; c.beginPath(); c.arc(250, -130, 52, 0, TAU); c.fill(); glow(250, -130, 190, 'rgba(244,236,200,.8)', .5);
    c.fillStyle = '#0d1a14'; for (let i = 0; i < 9; i++) { const x = -460 + i * 118, hh = 150 + rnd(i) * 150; c.beginPath(); c.moveTo(x - 70, 190); c.lineTo(x, 190 - hh); c.lineTo(x + 70, 190); c.closePath(); c.fill(); }
    c.fillStyle = '#1d3526'; c.fillRect(-460, 150, 920, 200);
    const creep = ((t - t0) * 34) % 330, rx0 = -250 + creep, gy = 168;
    noCollar(() => SK.at(rx0, gy, 0, .74, () => R.walk({ crouch: .55, dist: creep / .74, face: 'happy', lx: .8 })));
    mouse(300 + Math.sin(t * 3) * 6, gy - 22, 2.5, 1, -1);
    c.restore();
  }
  function fence(y) { // his garden fence: a rail and its posts, seen from the forest (from why-collar)
    const c = g(); c.save();
    for (let i = -1; i < 9; i++) { const x = i * 150 + 40; c.fillStyle = i % 2 ? '#6b4a2f' : '#75522f'; c.fillRect(x, y + 6, 120, 420); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x + 108, y + 6, 12, 420); c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x + 60, y - 30); c.lineTo(x + 120, y + 6); c.closePath(); c.fillStyle = i % 2 ? '#6b4a2f' : '#75522f'; c.fill(); }
    c.fillStyle = '#8a6238'; c.fillRect(0, y - 2, W, 30); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, y - 2, W, 5); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, y + 22, W, 6);
    c.restore();
  }
  function house(x, y, s, a) { // a small house with a lit window
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    glow(0, 10, 150, 'rgba(255,170,70,.9)', .5);
    c.fillStyle = '#d9c2a0'; c.fillRect(-58, -20, 116, 84);
    c.fillStyle = '#8c3f2c'; c.beginPath(); c.moveTo(-76, -18); c.lineTo(0, -82); c.lineTo(76, -18); c.closePath(); c.fill();
    c.fillStyle = '#ffd27a'; c.fillRect(-36, 2, 30, 30); c.fillStyle = '#6a4630'; c.fillRect(12, 14, 26, 50);
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-21, 2); c.lineTo(-21, 32); c.moveTo(-36, 17); c.lineTo(-6, 17); c.stroke();
    c.restore();
  }
  function highrock(x, y) { // the Highrock: a grey boulder, its flat top at y (from why-collar)
    const c = g(); c.save(); c.translate(x, y);
    c.fillStyle = '#4b5762'; c.beginPath(); c.moveTo(-260, 470); c.lineTo(-236, 150); c.lineTo(-150, 18); c.lineTo(40, -8); c.lineTo(230, 30); c.lineTo(300, 200); c.lineTo(330, 470); c.closePath(); c.fill();
    c.fillStyle = '#6d7b87'; c.beginPath(); c.moveTo(-150, 18); c.lineTo(40, -8); c.lineTo(230, 30); c.lineTo(150, 74); c.lineTo(-90, 70); c.closePath(); c.fill();
    c.strokeStyle = '#1b2530'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-260, 470); c.lineTo(-236, 150); c.lineTo(-150, 18); c.lineTo(40, -8); c.lineTo(230, 30); c.lineTo(300, 200); c.lineTo(330, 470); c.stroke();
    c.strokeStyle = 'rgba(20,28,36,.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-90, 70); c.lineTo(-120, 230); c.lineTo(-70, 330); c.moveTo(150, 74); c.lineTo(190, 250); c.moveTo(20, 150); c.lineTo(60, 300); c.stroke();
    c.restore();
  }
  // the Clan, watching from the foot of the frame (picture only: nothing to read down here) (from why-collar)
  const CLAN = ['grey', 'cream', 'dusk', 'brown', 'silver'];
  function clanBelow(t, t0, o = {}) {
    const a = ease(t, t0, t0 + .5); if (a <= 0) return;
    shade(1900, 1560, .75, true);
    CLAN.forEach((coat, i) => {
      const x = 112 + i * 214, y = 1742 + (1 - E.back(clamp(a * 2 - i * .2))) * 300 + Math.sin(t * 2.2 + i * 1.7) * 5;
      WR.pose('head', x, y, .86, { coat, face: o.face ? o.face(i) : 'neutral', lx: x < CX ? .4 : -.4, ly: -.75, tilt: Math.sin(t * 1.3 + i) * .05 });
    });
  }
  const kb = (t, t0, t1, amt, fn, px = CX, py = 1050, dx = 0) => { const u = ease(t, t0, t1, E.sine), c = g(); c.save(); c.translate(px + dx * u, py); c.scale(1 + amt * u, 1 + amt * u); c.translate(-px, -py); fn(); c.restore(); };
  const zoomAt = (px, py, z, fn) => { const c = g(); c.save(); c.translate(px, py); c.scale(z, z); c.translate(-px, -py); fn(); c.restore(); };
  function hand(str, x, y, size, a, o = {}) { // a name lettered by hand, as the map films letter places
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(o.rot ?? -.03);
    c.font = `700 ${size}px "Caveat"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = 'rgba(6,10,14,.85)'; c.strokeText(str, 0, 0);
    c.fillStyle = o.col ?? '#fff3cf'; c.fillText(str, 0, 0); c.restore();
  }

  /* ---------------------------------------------------------------- the two of them, seen from behind under the sky */
  const BACK_X = [340, 740], BS = 1.0;
  /** Bluestar's second tail, the comment trigger: the same tail as her own (body_cat back(): its path, width and
      fur), curling out to the other side from the same root, swaying on its own beat. Drawn before her, so it
      grows from behind her body exactly where the first one does. */
  function secondTail(x, y, s) {
    const S = SK.S, t = SK.T, sw = Math.sin(t * 1.3 + 1.9) * 8, tl = 1;
    const col = BL.col ? BL.col.fur : '#7d93ac';
    SK.at(x, y, 0, s, () => {
      const tail = S.path([['M', 0, -24], ['Q', tl * 80, 26, tl * (170 + sw), 14], ['Q', tl * (232 + sw), 4, tl * (236 + sw), -34]]);
      SK.ink(tail, { w: 48, seed: 1260, jit: .6, taper: false, dbl: false });
      SK.ink(tail, { w: 38, col, seed: 1261, jit: .6, taper: false, dbl: false });
    });
  }
  function pairFromBehind(t, up, o = {}) { // Bluestar and Spottedleaf side by side, tails outward
    floor(CX, FY, 440, 'rgba(150,180,240,.55)', .9);
    glow(CX, FY - 260, 560, 'rgba(200,215,255,.8)', o.lit ?? .35); // moonlight on them
    if (o.twoTails) secondTail(BACK_X[0], FY, BS);
    SK.alpha(o.blA ?? 1, () => SK.at(BACK_X[0], FY, 0, BS, () => BL.back({ up, tailSide: -1 })));
    SK.alpha(o.spA ?? 1, () => SK.at(BACK_X[1], FY, 0, BS * .96, () => SP.back({ up, tailSide: 1 })));
  }
  function sleepers(a) { // the rest of the camp asleep in the dark
    if (a <= 0) return; SK.alpha(a, () => { WR.pose('lie', 170, 1680, .6, { coat: 'grey', seed: 3 }); WR.pose('lie', 910, 1700, .6, { coat: 'cream', seed: 4, flip: true }); WR.pose('lie', 540, 1850, .56, { coat: 'brown', seed: 5 }); });
  }

  /* ---------------------------------------------------------------- the scenes (screen space, over the map) */
  function hook(t) { // 0 .. B.day: ONLY TWO CATS HEARD THIS, over the two of them lit in a sleeping camp
    if (t >= B.day) return;
    const one = ease(t, T.one0 - .3, T.one0 + .2);
    sky(1);
    kb(t, 0, B.day, .16, () => {
      treeline(1130); sleepers(1);
      { const c = g(); for (let i = 0; i < 26; i++) { const ph = (t * (.1 + rnd(i) * .08) + rnd(i + 9)) % 1, x = 60 + rnd(i + 4) * 960 + Math.sin(t * .8 + i) * 26, y = 1120 - ph * 560; c.save(); c.globalAlpha = Math.sin(ph * Math.PI) * .75; c.fillStyle = '#e8efff'; c.shadowColor = STARC; c.shadowBlur = 12; c.beginPath(); c.arc(x, y, 3 + rnd(i) * 3, 0, TAU); c.fill(); c.restore(); } }
      pairFromBehind(t, .7 + .25 * ease(t, 0, B.day), { lit: .45 + .2 * one, spA: 1 - .45 * one });
      spot(CX, FY - 250, 700, .72); // the sleeping camp stays dark; only the two of them are lit
      if (one > 0) glow(BACK_X[0], FY - 300, 300, 'rgba(255,200,120,.9)', .45 * one);
    }, CX, FY - 200, -20);
    shootingStar(T.proph0 - .2, 1.2, [1060, 640], [120, 960]);
    shade(0, 300, .7);
    caps('INTO THE WILD · TOLD BY THE MAP', CX, 118, 40, { col: AMBER, ls: 6, wt: 600 });
    const out = ease(t, T.one0 - .35, T.one0), k = 1 + t * .015;
    headRow([['ONLY ', CREAM], ['TWO', 'fire'], [' CATS', CREAM]], 400, 170 * k, 1 - out, 1000);
    headRow([['HEARD THIS', CREAM]], 570, 170 * k, 1 - out, 900);
    // one of them gives Rusty his name: a line from Bluestar to a house cat, and a question
    const rk = E.back(ramp(t, T.rusty0 - .35, T.rusty0 - .05));
    if (rk > 0) {
      const c = g(), rx = 800, ry = 560, d = ease(t, T.one0, T.rusty0);
      c.save(); c.setLineDash([24, 16]); c.lineDashOffset = -t * 60; c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = 'rgba(255,200,120,.9)'; c.beginPath(); c.moveTo(BACK_X[0] + 10, 740);
      for (let i = 1; i <= 20; i++) { const u = i / 20 * d; c.lineTo(lerp(BACK_X[0] + 10, rx - 60, u), lerp(740, ry + 60, u) - Math.sin(u * Math.PI) * 180); } c.stroke(); c.restore();
      glow(rx, ry, 190, 'rgba(255,170,70,.9)', .5 * rk);
      SK.at(rx, ry, 0, .62 * rk, () => R.head({ face: 'neutral', lx: -.5, blink: false }));
      qmark('?', rx + 150, ry - 110, T.name0 - .2, 130, GOLD);
    }
    chip('ONE OF THEM NAMES RUSTY', CX, 330, T.one0 - .1, B.day - .1, { size: 52, col: GOLD });
  }

  function flashbackScene(t) { // B.back .. B.camp: go back to the night ThunderClan lost Sunningrocks (the day dissolves into the night)
    if (t < B.back || t >= B.camp) return;
    const c = g(), d = ease(t, B.back, B.back + 1.0), rw = 1 - ramp(t, B.back, B.back + .7);
    dim(.18 + .3 * d, '6,10,22');
    if (rw > 0) for (let i = 0; i < 16; i++) { // a rewind: streaks of light rushing up the frame
      const x = 40 + rnd(i + 60) * 1000, ph = ((t - B.back) * (2.2 + rnd(i) * 1.4) + rnd(i + 70)) % 1, y = 1900 - ph * 2100;
      c.save(); c.globalAlpha = rw * .5; const gr = c.createLinearGradient(x, y, x, y + 260); gr.addColorStop(0, 'rgba(255,240,210,.9)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = gr; c.fillRect(x - 3, y, 6, 260); c.restore();
    }
    sky(d, { yb: 900, moon: true, mx: 960, my: 900 });
    glow(CX, 920, 560 * d, 'rgba(88,185,240,.95)', .45 * ease(t, T.lost3 - .1, T.lost3 + .6)); // RiverClan's blue over the rocks
    headRow([['THE NIGHT THEY LOST', CREAM]], 520, 104, ease(t, B.back + .1, B.back + .4), 960);
    headRow([['SUNNINGROCKS', RIVER]], 650, 140, ease(t, T.sunning - .35, T.sunning - .05), 980);
    stamp('LOST', CX, 880, T.lost3, { size: 130 });
    chip('FLASHBACK', CX, CHIPY, B.back + .05, B.camp - .1, { size: 60, col: STARC });
  }

  function campScene(t) { // B.camp .. B.spring: Bluestar awake under the stars; never beaten, until tonight; the first reason
    if (t < B.camp || t >= B.spring) return;
    const c = g(), k = ramp(t, B.camp, B.spring), s = 1.28 * (1 + .05 * k), nv = ease(t, T.never - .3, T.never + .2), un = ease(t, T.until - .1, T.until + .3);
    sky(.75, { yb: 900, moon: false }); dim(.18);
    glow(CX, 900, 560, 'rgba(255,171,69,.9)', (.22 + .28 * nv) * (1 - .6 * un)); // ThunderClan's land, unbeaten
    floor(CX, FY, 430, 'rgba(255,190,120,.5)');
    const p = E.back(ramp(t, B.camp + .05, B.camp + .4)), behind = t >= T.since - .05;
    if (!behind) kb(t, B.camp, T.since, .16, () => SK.at(CX, FY, 0, s * p, () => BL.sit({ face: 'sad', up: .55, lx: Math.sin(t * .9) * .3, ly: -.6, blink: false })), CX, FY - 200, 30);
    else if (t < T.worse - .05) kb(t, T.since - .05, T.worse, .2, () => {
      sky(.6, { yb: 1000, moon: false }); treeline(1130, .8);
      SK.at(CX, FY, 0, 1.2, () => BL.back({ up: .95 * (1 - un), tailSide: -1 }));
      // every moon she has led them, a win: a ring of claw marks round her; tonight one breaks
      for (let i = 0; i < 9; i++) {
        const a = ease(t, T.never - .5 + i * .09, T.never - .25 + i * .09); if (a <= 0) continue;
        const an = -Math.PI * .95 + i / 8 * Math.PI * .9, x = CX + Math.cos(an) * 400, y = 860 + Math.sin(an) * 330, last = i === 8;
        c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(an + Math.PI / 2); const pk = 1 + .4 * Math.max(0, 1 - (t - (T.never - .25 + i * .09)) / .3); c.scale(pk, pk); c.strokeStyle = last && un > 0 ? RED : GOLD; c.lineWidth = 9; c.lineCap = 'round';
        for (let j = -1; j <= 1; j++) { c.beginPath(); c.moveTo(j * 14 - 12, -26); c.lineTo(j * 14 + 12, 26); c.stroke(); } c.restore();
      }
      if (un > 0) cross(CX + Math.cos(-Math.PI * .05) * 400, 860 + Math.sin(-Math.PI * .05) * 330, 50, T.until + .05);
    }, CX, FY - 250, -30);
    if (t >= T.worse - .05) { // worse than one lost battle: the three reasons, the first lit
      dim(.42);
            for (let i = 0; i < 3; i++) {
        const x = CX + (i - 1) * 300, y = 900, pp = E.back(ramp(t, T.worse + i * .12, T.worse + .3 + i * .12)); if (pp <= 0) continue;
        const lit = i === 0 ? ease(t, T.lostB - .2, T.lostB + .1) : 0;
        c.save(); c.translate(x, y); c.scale(pp, pp); glow(0, 0, 200, 'rgba(255,110,90,.85)', .5 * lit); c.beginPath(); c.arc(0, 0, 118, 0, TAU); c.fillStyle = lit > 0 ? 'rgba(120,30,24,.92)' : 'rgba(10,18,24,.88)'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#ff8a70'; c.stroke(); c.restore();
        if (pp > .6) { if (i === 0 && lit > 0) stamp('LOST', x, y, T.lostB - .1, { size: 54 }); else if (i > 0) qmark('?', x, y, T.worse + .25 + i * .12, 130, '#ff8a70'); }
        caps(String(i + 1), x, y + 160, 56, { a: pp, col: '#ff8a70', wt: 700 });
      }
    }
    chip('AWAKE UNDER THE STARS', CX, CHIPY, B.camp + .05, T.never - .5, { size: 56, col: STARC });
    chip('NEVER BEATEN ON HER OWN LAND', CX, CHIPY, T.never - .35, T.until - .2, { size: 48, col: GOLD });
    chip('UNTIL TONIGHT', CX, CHIPY, T.until - .05, T.worse - .2, { size: 60, col: RED });
    chip('THREE REASONS', CX, CHIPY, T.worse - .05, T.lostB - .3, { size: 60, col: RED });
    chip('1 · A LOST BATTLE', CX, CHIPY, T.lostB - .2, B.spring - .1, { size: 58, col: RED });
  }

  function springScene(t) { // B.spring .. B.kits: spring is late: a bare branch, its buds shut, frost
    if (t < B.spring || t >= B.kits) return;
    const c = g(), p = ease(t, B.spring, B.spring + .4, E.out), sw = Math.sin(t * 1.3) * .02;
    sky(.55, { yb: 1000, moon: false }); dim(.36, '10,16,26');
    c.save(); c.translate(-60 - (1 - p) * 300, 700); c.rotate(-.08 + sw); c.scale(1.35, 1.35); c.lineCap = 'round'; c.strokeStyle = '#2a1e16';
    const twigs = [[0, 0, 900, 40, 34], [260, 14, 380, -110, 16], [520, 24, 660, -140, 14], [700, 30, 820, 150, 13], [420, 20, 520, 170, 12], [820, 36, 1000, -40, 12]];
    for (const [x0, y0, x1, y1, lw] of twigs) { c.lineWidth = lw + 8; c.strokeStyle = '#140e0a'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 20, x1, y1); c.stroke(); c.lineWidth = lw; c.strokeStyle = '#5a4634'; c.stroke(); c.lineWidth = Math.max(3, lw * .3); c.strokeStyle = 'rgba(235,245,255,.8)'; c.beginPath(); c.moveTo(x0, y0 - lw * .3); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 20 - lw * .3, x1, y1 - lw * .3); c.stroke(); }
    const buds = [[380, -110], [660, -140], [820, 150], [520, 170], [1000, -40], [180, -6], [610, 28]];
    buds.forEach(([bx, by], i) => { const sz = 1 + .06 * Math.sin(t * 3 + i); c.save(); c.translate(bx, by); c.scale(sz, sz); c.fillStyle = '#4d6a3a'; c.beginPath(); c.ellipse(0, 0, 14, 22, i % 2 ? .3 : -.3, 0, TAU); c.fill(); c.strokeStyle = '#1e2a16'; c.lineWidth = 4; c.stroke(); c.fillStyle = 'rgba(235,245,255,.75)'; c.beginPath(); c.arc(-4, -12, 6, 0, TAU); c.fill(); c.restore(); });
    c.restore();
    for (let i = 0; i < 26; i++) { const ph = (t * (.08 + rnd(i) * .06) + rnd(i + 40)) % 1, x = rnd(i + 50) * W + Math.sin(t * .8 + i) * 30, y = 440 + ph * 880; c.save(); c.globalAlpha = .8 * Math.sin(ph * Math.PI); c.fillStyle = '#eaf3ff'; c.beginPath(); c.arc(x, y, 4 + rnd(i) * 5, 0, TAU); c.fill(); c.restore(); }
    for (let i = 0; i < 10; i++) SK.sparkle(120 + rnd(i + 70) * 840, 580 + rnd(i + 80) * 420, 22, .6 + .4 * Math.sin(t * 4 + i), i + 60, '#eaf3ff');
    chip('2 · SPRING IS LATE', CX, CHIPY, B.spring + .05, B.kits - .1, { size: 58, col: '#bfe3ff' });
  }

  function kitsScene(t) { // B.kits .. B.warriors: fewer kits: a nursery with empty places
    if (t < B.kits || t >= B.warriors) return;
    const c = g(), p = E.back(ramp(t, B.kits, B.kits + .35)), cy = 1010;
    dim(.36);
    c.save(); c.translate(CX, cy); c.scale(p, p);
    c.fillStyle = '#2e3a22'; c.beginPath(); c.ellipse(0, 40, 470, 170, 0, 0, TAU); c.fill();
    c.strokeStyle = '#4b3a28'; c.lineWidth = 16; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(0, 120, 440 - (i % 3) * 20, Math.PI * (1.05 + i * .02), Math.PI * (1.95 - (i % 2) * .04)); c.stroke(); } // the bramble arch
    c.fillStyle = '#5c7a3e'; c.beginPath(); c.ellipse(0, 70, 400, 90, 0, 0, TAU); c.fill(); // moss
    c.restore();
    const KIT = [{ who: GP }, null, { who: SP }, null, null];
    KIT.forEach((kk, i) => {
      const x = CX + (i - 2) * 160, y = cy + 40, a = E.back(ramp(t, B.kits + .15 + i * .07, B.kits + .4 + i * .07)); if (a <= 0) return;
      if (kk) { SK.at(x, y + Math.sin(t * 1.6 + i) * 3, 0, .34 * a, () => kk.who.head({ face: 'neutral', blink: 1 })); glow(x, y, 90, 'rgba(255,230,180,.8)', .25 * a); }
      else { const pu = .5 + .5 * Math.sin(t * 4 + i); c.save(); c.globalAlpha = a * (.5 + .4 * pu); c.setLineDash([12, 10]); c.lineDashOffset = -t * 20; c.lineWidth = 6; c.strokeStyle = '#d8e6f4'; c.beginPath(); c.arc(x, y, 46, 0, TAU); c.stroke(); c.restore(); }
    });
    chip('3 · FEWER KITS', CX, CHIPY, B.kits + .05, B.warriors - .1, { size: 60, col: '#ffd0a8' });
  }

  function warriorsScene(t) { // B.warriors .. B.beside: without new warriors, ThunderClan may not survive
    if (t < B.warriors || t >= B.beside) return;
    const sv = ease(t, T.survive - .3, T.survive + .3), coats = ['grey', 'cream', 'grey', 'cream', 'grey'];
    dim(.32); glow(CX, 1000, 600 * (1 - .45 * sv), 'rgba(255,171,69,.9)', .35 * (1 - .5 * sv));
    coats.forEach((coat, i) => {
      const x = 140 + i * 200, p = E.back(ramp(t, B.warriors + i * .06, B.warriors + .3 + i * .06)), fade = i % 2 ? ease(t, T.survive - .6 + i * .12, T.survive - .2 + i * .12) : 0;
      if (p <= 0) return;
      SK.alpha(1 - fade * .85, () => WR.pose('sit', x, FY - 30, .44 * p, { coat, face: 'worried', lx: (CX - x) / 700, blink: false }));
    });
    chip('NOT ENOUGH WARRIORS', CX, CHIPY, B.warriors + .05, T.survive - .35, { size: 56, col: AMBER });
    chip('THUNDERCLAN MAY NOT SURVIVE', CX, CHIPY, T.survive - .2, B.beside - .1, { size: 50, col: RED });
  }

  function besideScene(t) { // B.beside .. B.sky: Spottedleaf beside her, back from the wounded
    if (t < B.beside || t >= B.sky) return;
    const c = g(), k = ramp(t, B.beside, B.sky), sp = E.back(ramp(t, T.spot - .35, T.spot + .05));
    sky(.6, { yb: 820, moon: false }); dim(.16);
    floor(CX, FY, 480, 'rgba(255,190,120,.45)');
    SK.at(300, FY, 0, 1.05 * (1 + .03 * k), () => BL.sit({ face: 'sad', lx: sp > .5 ? .7 : .2, ly: .1, blink: false }));
    if (sp > 0) { glow(780, 1000, 260, 'rgba(190,245,170,.8)', .3 * sp); SK.at(780, FY, 0, 1.0 * sp * (1 + .03 * k), () => SP.sit({ face: 'warm', lx: -.6, ly: .1, blink: false })); }
    const wa = ease(t, T.treating - .4, T.treating); // the wounded, asleep below the captions, herbs on them
    if (wa > 0) { shade(1920, 1560, .5 * wa, true); [['grey', 280, 1790, false, 1], ['cream', 800, 1800, true, 2]].forEach(([coat, x, y, fl, seed]) => { SK.alpha(wa, () => WR.pose('lie', x, y, .62, { coat, seed, flip: fl })); for (let i = 0; i < 4; i++) SK.sparkle(x + (i - 1.5) * 50, y - 120 - (i % 2) * 20, 18, wa * (.5 + .5 * Math.sin(t * 3 + i + seed)), i + seed * 10, LEAF); }); }
    chip('SPOTTEDLEAF · MEDICINE CAT', CX, CHIPY, T.spot - .1, T.treating - .45, { size: 50, col: LEAF });
    chip('BACK FROM THE WOUNDED', CX, CHIPY, T.treating - .3, B.sky - .1, { size: 54, col: LEAF });
  }

  const STARCATS = [[220, 560, 1.2, 1], [540, 470, 1.5, 2], [820, 640, 1.1, 3]];
  function skyScene(t) { // B.sky .. B.msg: they look to StarClan; a shooting star blazes over the treetops (Bluestar's two tails)
    if (t < B.sky || t >= B.msg) return;
    sky(1); treeline(1130);
    const sc = ease(t, T.starclan - .3, T.starclan + .6);
    STARCATS.forEach(([x, y, s, i]) => starCat(x, y + Math.sin(t * .7 + i) * 8, s, sc * (1 - .5 * ease(t, B.star, B.star + .6)), i, ramp(t, T.starclan - .3 + i * .15, T.starclan + 1.1 + i * .15)));
    shootingStar(T.shooting - .05, 1.5, [1090, 330], [60, 1010]);
    const lit = Math.max(0, 1 - Math.abs(t - T.shooting - .8) / .7);
    glow(CX, 1100, 600, 'rgba(255,240,200,.9)', .35 * lit); // the treetops lit
    kb(t, B.sky, B.msg, .12, () => pairFromBehind(t, lerp(.45, 1, ease(t, B.sky, B.sky + .8)), { lit: .5 + .3 * lit, twoTails: t >= DOUBLE_TAIL[0] && t < DOUBLE_TAIL[1] }), CX, FY, 0);
    chip('THEY ASK STARCLAN', CX, CHIPY, B.sky + .05, T.starclan - .4, { size: 58, col: STARC });
    chip('STARCLAN · WARRIORS OF LONG AGO', CX, CHIPY, T.starclan - .25, B.star - .1, { size: 48, col: STARC });
    chip('A SHOOTING STAR', CX, CHIPY, B.star + .05, B.msg - .1, { size: 60, col: GOLD });
  }

  function msgScene(t) { // B.msg .. B.fireQ: her fur bristles; "It's a message"; the prophecy
    if (t < B.msg || t >= B.fireQ) return;
    const k = ramp(t, B.msg, B.fireQ), br = ease(t, T.bristles - .15, T.bristles + .25), fi = ease(t, T.fire - .2, T.fire + .3);
    sky(.7, { yb: 860, moon: false }); dim(.15);
    glow(CX, 960, 600, 'rgba(255,120,30,.95)', fi * (.45 + .1 * Math.sin(t * 7)));
    floor(CX, FY, 430, fi > 0 ? 'rgba(255,150,60,.55)' : 'rgba(150,180,230,.45)');
    const talking = (t > T.itis && t < T.says - .1) || (t > T.fire && t < T.l5end - .1), s = lerp(1.25, .94, fi) * (1 + .05 * k + .05 * br);
    SK.at(CX, FY, 0, s, () => SP.sit({ face: fi > .3 ? 'neutral' : br > .2 ? 'alarmed' : 'neutral', puff: br * (1 - .6 * fi), up: .45 * (1 - fi), ly: fi > .3 ? .1 : -.6, talk: talking ? .25 + .45 * Math.abs(Math.sin(t * 13)) : 0, blink: false }));
    if (br > 0 && fi < 1) { const c = g(); for (let i = 0; i < 3; i++) { const ph = ((t * 1.4 + i / 3) % 1); c.save(); c.globalAlpha = (1 - ph) * .7 * br * (1 - fi); c.strokeStyle = '#fff1cf'; c.lineWidth = 6; c.beginPath(); c.arc(CX, FY - 300 * s, 160 + ph * 260, 0, TAU); c.stroke(); c.restore(); } }
    bubble('\u201cIt is a message.\u201d', 450, E.out(ramp(t, T.itis - .1, T.itis + .15)) * (1 - ramp(t, T.fire - .35, T.fire - .1)), CX);
    fireWord('Fire alone', CX, 448, 124, ease(t, T.fire - .05, T.fire + .25), { italic: true });
    fireWord('can save', CX, 564, 124, ease(t, T.save - .25, T.save + .05), { italic: true });
    fireWord('our Clan', CX, 680, 124, ease(t, T.clan - .2, T.clan + .1), { italic: true });
    embers(CX, 900, fi, 24, 800, 640);
    chip('HER FUR BRISTLES', CX, CHIPY, T.bristles - .3, T.itis - .3, { size: 58, col: '#fff1cf' });
    chip('A MESSAGE FROM STARCLAN', CX, CHIPY, T.itis - .15, T.fire - .35, { size: 52, col: STARC });
  }

  function fireQScene(t) { // B.fireQ .. B.fears: "Fire?"
    if (t < B.fireQ || t >= B.fears) return;
    sky(.6, { yb: 820, moon: false }); dim(.15);
    floor(CX, FY, 430, 'rgba(150,180,230,.5)');
    SK.at(CX, FY, 0, 1.3, () => BL.sit({ face: 'puzzled', tilt: .12 * Math.sin(t * 2.2), lx: .3, ly: -.2, talk: t < B.fireQ + .5 ? .4 + .3 * Math.abs(Math.sin(t * 12)) : 0, blink: false }));
    bubble('\u201cFire?\u201d', 470, E.back(ramp(t, B.fireQ, B.fireQ + .25)), CX, { size: 80 });
    flame(850, 1020, .3, 1);
  }

  const CLANS = [ // every Clan fears fire: their faces round a fire
    { name: 'THUNDERCLAN', col: '#ffab45', x: 250, y: 720, draw: (o) => BL.head(o) },
    { name: 'RIVERCLAN', col: RIVER, x: 830, y: 720, draw: (o) => OK.head(o) },
    { name: 'WINDCLAN', col: '#d9e8b0', x: 250, y: 1090, coat: 'cream' },
    { name: 'SHADOWCLAN', col: '#b592f2', x: 830, y: 1090, coat: 'dusk' },
  ];
  function fearScene(t) { // B.fears .. B.dunno: every Clan fears fire; how could it save them?
    if (t < B.fears || t >= B.dunno) return;
    dim(.45);
    const flare = ease(t, T.every, T.every + .4) * (1 - ease(t, T.how - .2, T.how + .3)), shrink = ease(t, T.how - .2, T.how + .3);
    flame(CX, 1080, .9 + .35 * flare - .4 * shrink, 1);
    CLANS.forEach((kk, i) => {
      const p = E.back(ramp(t, B.fears + .02 + i * .08, B.fears + .3 + i * .08)); if (p <= 0) return;
      const away = Math.sign(kk.x - CX), dx = away * 40 * flare, dy = Math.sign(kk.y - 900) * 14 * flare;
      glow(kk.x + dx, kk.y + dy + 20, 190, kk.col, .45 * p);
      const o = { face: 'alarmed', earBack: .4 + .5 * flare, lx: -away * .5, ly: .2, blink: false, tilt: away * .08 * flare };
      if (kk.coat) WR.pose('head', kk.x + dx, kk.y + dy, .72 * p, Object.assign({ coat: kk.coat }, o));
      else SK.at(kk.x + dx, kk.y + dy, 0, .72 * p, () => kk.draw(o));
      caps(kk.name, kk.x + dx, kk.y + dy + 132, 44, { a: p, col: kk.col, wt: 700, ls: 4, stroke: 8 });
    });
    if (shrink > .5) qmark('?', CX, 860, T.how + .1, 230, GOLD);
    chip('EVERY CLAN FEARS FIRE', CX, CHIPY, B.fears + .05, T.how - .35, { size: 56, col: FLAME });
    chip('HOW COULD IT SAVE THEM?', CX, CHIPY, T.how - .2, B.dunno - .1, { size: 54, col: GOLD });
  }

  function dunnoScene(t) { // B.dunno .. B.wrong: "I do not know"
    if (t < B.dunno || t >= B.wrong) return;
    const k = ramp(t, B.dunno, B.wrong);
    sky(.6, { yb: 820, moon: false }); dim(.15);
    floor(CX, FY, 430, 'rgba(190,245,170,.4)');
    SK.at(CX, FY, 0, 1.28 * (1 + .04 * k), () => SP.sit({ face: 'sad', tilt: .1 * Math.sin(t * 6) * (1 - k), lx: Math.sin(t * 5) * .5 * (1 - k), ly: .3, blink: false }));
    bubble('\u201cI do not know.\u201d', 440, E.back(ramp(t, B.dunno + .05, B.dunno + .3)), CX);
    chip('SHE DOESN\u2019T KNOW', CX, CHIPY, B.dunno + .05, B.wrong - .1, { size: 58, col: LEAF });
  }

  function wrongScene(t) { // B.wrong .. B.answer: but she has never been wrong
    if (t < B.wrong || t >= B.answer) return;
    const k = ramp(t, B.wrong, B.answer), nw = ease(t, T.wrong - .3, T.wrong + .2);
    sky(.6, { yb: 820, moon: false }); dim(.15);
    floor(CX, FY, 480, 'rgba(190,245,170,.4)');
    SK.at(300, FY, 0, 1.05 * (1 + .03 * k), () => BL.sit({ face: nw > .5 ? 'stern' : 'puzzled', lx: .8, ly: .1, blink: false }));
    glow(780, 1000, 300, 'rgba(255,240,190,.9)', .25 + .3 * nw);
    for (let i = 0; i < 8; i++) SK.sparkle(640 + rnd(i + 20) * 290, 640 + rnd(i + 30) * 330, 22, nw * (.5 + .5 * Math.sin(t * 3 + i)), i + 40, '#fff6d0');
    SK.at(780, FY, 0, 1.0 * (1 + .03 * k), () => SP.sit({ face: 'warm', lx: -.5, blink: false }));
    chip('SHE HAS NEVER BEEN WRONG', CX, CHIPY, B.wrong + .05, B.answer - .1, { size: 54, col: '#fff1cf' });
  }

  function answerScene(t) { // B.answer .. B.rusty: the fire is not in the forest at all
    if (t < B.answer || t >= B.rusty) return;
    const c = g(), d = ramp(t, B.answer, B.rusty);
    dim(.22);
    const x = lerp(140, 980, E.inOut(d)), y = 880 - Math.sin(d * Math.PI) * 180; // the prophecy's fire, a spark flying east
    glow(x, y, 260, 'rgba(255,140,40,.95)', .7); embers(x, y + 40, 1, 14, 160, 260);
    c.save(); c.fillStyle = '#fff2c0'; c.shadowColor = '#ff9a3c'; c.shadowBlur = 40; c.beginPath(); c.arc(x, y, 24, 0, TAU); c.fill(); c.restore();
    const fa = ease(t, T.forest - .4, T.forest);
    hand('the forest', 330, 1060, 110, fa, { col: '#cfeec0' }); if (fa > 0) cross(330, 1060, 90, T.forest + .15);
    chip('NOT IN THE FOREST', CX, CHIPY, B.answer + .05, B.rusty - .1, { size: 58, col: RED });
  }

  function rustyScene(t) { // B.rusty .. B.moons: a ginger house cat, asleep in Twolegplace, dreaming of the woods
    if (t < B.rusty || t >= B.moons) return;
    const c = g(), k = ramp(t, B.rusty, B.moons), by = 1262, s = 1.32 * (1 + .04 * k), x0 = CX - 20;
    dim(.4, '14,8,8');
    const top = 1 - ease(t, T.dreaming - .5, T.dreaming - .1);
    house(150, 830, 1.3, ease(t, B.rusty, B.rusty + .4) * top);
    hand('Twolegplace', CX, 620, 110, ease(t, T.twoleg - .4, T.twoleg) * top, { col: '#ffd98a' });
    const fire = ease(t, T.ginger - .2, T.ginger + .4);
    glow(x0, by - 120, 420, 'rgba(255,130,40,.95)', fire * (.4 + .14 * Math.sin(t * 6)));
    embers(x0, by - 160, fire * .8, 16, 520, 480);
    floor(CX, by, 470, 'rgba(255,170,90,.5)');
    c.save(); c.fillStyle = '#7c3b34'; c.beginPath(); c.ellipse(CX, by - 6, 470, 74, 0, 0, TAU); c.fill(); c.fillStyle = '#a65a48'; c.beginPath(); c.ellipse(CX, by - 26, 430, 56, 0, 0, TAU); c.fill(); c.restore();
    SK.at(x0, by - 24, 0, s, () => R.curl({ twitch: .5 + .5 * Math.sin(t * 5) }));
    neckBell(x0 + 52 * s, by - 24 - 62 * s, s * .82, 1.15, .5 + Math.sin(t * 2.4) * .1);
    c.save(); c.fillStyle = '#7c3b34'; c.beginPath(); c.ellipse(CX, by + 22, 470, 46, 0, 0, Math.PI); c.fill(); c.restore();
    const zz = ease(t, T.asleep - .2, T.asleep + .2) * (1 - ease(t, T.dreaming - .3, T.dreaming));
    for (let i = 0; i < 3; i++) { const ph = ((t * .55 + i / 3) % 1); c.save(); c.globalAlpha = (1 - ph) * zz; c.font = `700 ${46 + ph * 40}px "Caveat"`; c.fillStyle = '#fff3cf'; c.fillText('z', x0 + 280 + ph * 80, by - 330 - ph * 160); c.restore(); }
    const dr = ease(t, T.dreaming - .3, T.dreaming + .2);
    [[CX + 280, 1010, 20], [CX + 230, 950, 30]].forEach(([x, y, r2], i) => { const p = E.back(clamp(dr * 3 - i)); if (p > 0) { c.save(); c.fillStyle = '#fff3cf'; c.globalAlpha = .93; c.beginPath(); c.arc(x, y - Math.sin(t * 2 + i) * 4, r2 * p, 0, TAU); c.fill(); c.restore(); } });
    dreamBubble(t, T.dreaming, CX - 20, 700, 420, 240, E.back(clamp(dr * 3 - 2)));
    if (t >= T.rusty - .15 && t < T.asleep) big('Rusty', T.rusty - .15, T.asleep, { size: 200, col: AMBER, y: 640 });
    chip('A GINGER HOUSE CAT', CX, CHIPY, T.ginger - .3, T.rusty - .25, { size: 58, col: AMBER });
    chip('THE FIRE IS HIM', CX, CHIPY, T.rusty - .1, T.asleep - .3, { size: 60, col: FLAME });
    chip('ASLEEP IN TWOLEGPLACE', CX, CHIPY, T.asleep - .15, T.dreaming - .35, { size: 56, col: '#ffd98a' });
    chip('DREAMING OF THE WOODS', CX, CHIPY, T.dreaming - .2, B.moons - .1, { size: 56, col: '#bff0b0' });
  }

  function dayScene(t) { // B.day .. B.named: watch Bluestar on the day he joins; he steps into a shaft of sunlight and blazes
    if (t < B.day || t >= B.named) return;
    const c = g();
    if (t < B.steps) { // Bluestar on the Highrock, the Clan below
      const k = ramp(t, B.day, B.steps); dim(.28, '12,9,4');
      zoomAt(CX, 1000, 1 + .2 * E.sine(k), () => { highrock(CX, 760); SK.at(CX + 10, 768, 0, .72, () => BL.sit({ face: 'stern', lx: -.2, ly: .6, blink: false })); });
      clanBelow(t, B.day - .2);
      chip('WATCH BLUESTAR', CX, CHIPY, B.day + .05, T.joins - .4, { size: 60, col: STARC });
      chip('THE DAY RUSTY JOINS', CX, CHIPY, T.joins - .25, B.steps - .1, { size: 58, col: AMBER });
      return;
    }
    const inL = ease(t, T.shaft - .3, T.shaft + .3), bl = ease(t, T.blazes8 - .2, T.blazes8 + .3), k = ramp(t, B.steps, B.named), s = lerp(1.15, 1.42, ease(t, B.steps, T.shaft + .2, E.out)) * (1 + .03 * k);
    dim(.36 - .2 * inL, '12,9,4');
    sunShaft(CX, FY, inL);
    glow(CX, FY - 260, 460, 'rgba(255,120,30,.95)', bl * (.45 + .12 * Math.sin(t * 6)));
    embers(CX, FY - 200, bl, 22, 560, 700);
    floor(CX, FY, 420, 'rgba(255,200,120,.55)');
    brokenCollar(CX - 270, FY - 12, 1.6, 1, -.2); // the shredded collar, on the ground before him (the book), clear of his tail
    noCollar(() => SK.at(CX, FY, 0, s, () => R.sit({ face: bl > .3 ? 'happy' : 'neutral', lx: 0, ly: -.2, up: .2 + .2 * inL, blink: false })));
    clanBelow(t, B.steps - 9);
    chip('A SHAFT OF SUNLIGHT', CX, CHIPY, B.steps + .05, T.blazes8 - .35, { size: 58, col: GOLD });
    chip('HIS FUR BLAZES LIKE FIRE', CX, CHIPY, T.blazes8 - .2, B.named - .1, { size: 54, col: FLAME });
  }

  function namedScene(t) { // B.named .. B.eyes: Firepaw; "for his flame-colored coat", she tells the Clan
    if (t < B.named || t >= B.eyes) return;
    const k = ramp(t, B.named, B.eyes), fp = ease(t, T.firepaw - .15, T.firepaw + .25);
    dim(.16, '12,9,4'); sunShaft(CX, FY, 1);
    glow(CX, FY - 260, 520, 'rgba(255,120,30,.95)', .5 + .12 * Math.sin(t * 6));
    embers(CX, FY - 200, 1, 24, 600, 760);
    floor(CX, FY, 420, 'rgba(255,200,120,.55)');
    noCollar(() => SK.at(CX, FY, 0, lerp(1.42, 1.12, ease(t, B.named, B.named + .35)) * (1 + .04 * k), () => R.sit({ face: 'happy', lx: 0, ly: -.15, up: .35, blink: false })));
    fireWord('Firepaw', CX, 560, 210, fp);
    clanBelow(t, B.named - 9, { face: () => 'neutral' });
    chip('HIS NEW NAME', CX, CHIPY, B.named + .05, T.flame - .3, { size: 60, col: GOLD });
    chip('\u201cFOR HIS FLAME-COLORED COAT\u201d', CX, CHIPY, T.flame - .15, B.eyes - .1, { size: 50, col: FLAME });
  }

  function eyesScene(t) { // B.eyes .. B.back: but her eyes flash, as if the word means more to her. It does.
    if (t < B.eyes || t >= B.back) return;
    const c = g(), k = ramp(t, B.eyes, B.back), fl = ease(t, T.flash9 - .1, T.flash9 + .15), yes = ease(t, T.does - .1, T.does + .2), s = 1.75 * (1 + .16 * E.sine(k)), hy = 940 - 30 * k;
    dim(.55, '8,8,14');
    // the prophecy she alone (with one other) heard, coming back behind her eyes
    SK.alpha(lerp(.55 * ease(t, T.means - .5, T.means + .3), 1, yes), () => { fireWord('Fire alone can save', CX, 458, 90, 1, { italic: true, fit: 940, s: 1 + .08 * yes }); fireWord('our Clan', CX, 556, 90, 1, { italic: true, s: 1 + .08 * yes }); });
    if (yes > 0) embers(CX, 640, yes, 20, 700, 360);
    glow(CX, hy, 520, 'rgba(120,170,255,.85)', .35 + .25 * fl);
    SK.at(CX, hy, Math.sin(t * .8) * .03, s, () => BL.head({ face: 'stern', lx: .05, ly: 0, blink: false }));
    if (fl > 0) for (const sd of [-1, 1]) { // the flash in both eyes (and again on "It does.")
      const ex = CX + sd * 40 * s, ey = hy - 10 * s, pk = Math.max(0, 1 - Math.abs(t - T.flash9 - .1) / .35, 1 - Math.abs(t - T.does - .05) / .35);
      glow(ex, ey, 120, 'rgba(255,255,255,.95)', pk * .9); SK.sparkle(ex + 6, ey - 8, 60, pk, 80 + sd, '#ffffff');
    }
    chip('HER EYES FLASH', CX, CHIPY, B.eyes + .05, T.means - .35, { size: 60, col: STARC });
    chip('THE WORD MEANS MORE TO HER', CX, CHIPY, T.means - .2, T.does - .2, { size: 50, col: GOLD });
    chip('IT DOES', CX, CHIPY, T.does - .05, B.back - .1, { size: 62, col: FLAME });
  }

  function moonsScene(t) { // B.moons .. B.ch19: he won't hear those words for moons
    if (t < B.moons || t >= B.ch19) return;
    const c = g(), d = ramp(t, B.moons, B.ch19);
    dim(.3);
    // moons going by, one after another, across the sky
    const mv = ease(t, B.moons, B.moons + .3);
    if (mv > 0) for (let i = 0; i < 7; i++) {
      const ph = ramp(d * 7 - i, 0, 1), x = 110 + i * 143, y = 700 + Math.sin(i * .9) * 40; if (d * 7 < i - .2) continue;
      const lit = .5 + .5 * Math.cos(i * 1.3 + 1), r = 48; c.save(); c.globalAlpha = mv * clamp(ph * 3); glow(x, y, 120, 'rgba(244,236,200,.7)', .35);
      c.fillStyle = '#f4ecc8'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(10,16,30,.92)'; c.beginPath(); c.arc(x + r * 2 * lit - r * .2, y - 4, r * 1.02, 0, TAU); c.fill(); c.restore();
    }
    noCollar(() => { const x = lerp(-200, 1280, d); if (d > 0 && d < 1) SK.at(x, FY, 0, .8, () => R.walk({ dist: (x + 200) / .8, face: 'neutral', lx: 1, blink: false })); });
    chip('HE WON\u2019T HEAR IT FOR MOONS', CX, CHIPY, B.moons + .05, B.ch19 - .1, { size: 52, col: STARC });
  }

  function ch19Scene(t) { // B.ch19 .. B.killed: chapter nineteen: Spottedleaf tells him, her words as a card
    if (t < B.ch19 || t >= B.killed) return;
    const c = g(), title = ease(t, B.ch19, B.ch19 + .2) * (1 - ease(t, T.spot10 - .35, T.spot10 - .05)), k = ramp(t, B.ch19, B.last);
    dim(.22, '20,10,26');
    if (title > 0) { c.save(); c.globalAlpha = title; c.translate(CX, 700); const s = 1.15 - .15 * E.out(ramp(t, B.ch19, B.ch19 + .3)); c.scale(s, s); c.font = '900 190px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 40; c.lineWidth = 18; c.strokeStyle = 'rgba(6,10,14,.92)'; c.strokeText('Chapter 19', 0, 0); c.shadowBlur = 0; c.fillStyle = CREAM; c.fillText('Chapter 19', 0, 0); c.restore(); }
    const two = E.back(ramp(t, T.spot10 - .06, T.spot10 + .24));
    if (two > 0) { pairCh19(t, k, two, 0); wordsCard(t, E.out(ramp(t, T.spot10 + .1, T.spot10 + .4))); }
    chip('CHAPTER 19', CX, CHIPY, B.ch19 + .05, T.spot10 - .35, { size: 60, col: CREAM });
    chip('SPOTTEDLEAF TELLS HIM', CX, CHIPY, T.spot10 - .2, B.killed - .1, { size: 56, col: LEAF });
  }
  // Firepaw and Spottedleaf at dusk, chapter 19; gone 0..1: she turns to a silhouette and out (drawn on her own layer)
  let LAYER = null;
  function pairCh19(t, k, two, gone) {
    const c = g();
    floor(CX, FY, 480, 'rgba(230,170,220,.45)', 1 - .6 * gone);
    noCollar(() => SK.at(300, FY, 0, 1.02 * two * (1 + .03 * k), () => R.sit({ face: 'worried', lx: .8 + .1 * gone, ly: -.1 + .3 * gone, blink: false })));
    const talk = gone <= 0 && t > T.spot10 + .3 && t < T.soon - .2 ? .25 + .4 * Math.abs(Math.sin(t * 12)) : 0;
    if (gone <= 0) { glow(780, 980, 280, 'rgba(190,245,170,.8)', .3 * two); SK.at(780, FY, 0, 1.0 * two * (1 + .03 * k), () => SP.sit({ face: 'neutral', lx: -.7, talk, blink: false })); return; }
    if (gone >= 1) return;
    darkOut(() => SK.at(780, FY, 0, 1.0 * (1 + .03 * k), () => SP.sit({ face: 'warm', lx: -.6, blink: 1 })), gone);
  }
  /** draw fn on its own layer, darken it to a silhouette (gone 0 .. .5) and fade the silhouette out (.5 .. 1) */
  function darkOut(fn, gone) {
    if (gone >= 1) return; const c = g();
    if (!LAYER) { LAYER = document.createElement('canvas'); LAYER.width = W; LAYER.height = H; }
    const lc = LAYER.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.globalAlpha = 1; lc.clearRect(0, 0, W, H);
    SK.drawInto(lc, fn);
    const sil = clamp(gone * 2), out = clamp(gone * 2 - 1);
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-atop'; lc.fillStyle = `rgba(6,4,12,${.92 * sil})`; lc.fillRect(0, 0, W, H); lc.globalCompositeOperation = 'source-over';
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= 1 - out; c.drawImage(LAYER, 0, 0); c.restore();
  }
  function wordsCard(t, a) { // "ONLY FIRE CAN SAVE OUR CLAN": the book's words in chapter 19, as a card
    if (a <= 0) return; const c = g(), y = 470 - (1 - a) * 20;
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(8,13,18,.94)'; rr(c, CX - 440, y, 880, 250, 26); c.fill(); c.fillStyle = FLAME; c.fillRect(CX - 440, y, 10, 250);
    c.beginPath(); c.moveTo(760, y + 250); c.lineTo(810, y + 250); c.lineTo(790, y + 300); c.closePath(); c.fillStyle = 'rgba(8,13,18,.94)'; c.fill(); c.restore();
    caps('\u201cONLY FIRE CAN', CX + 6, y + 82, 72, { a, col: '#ffd9a8', wt: 700, ls: 6 });
    caps('SAVE OUR CLAN\u201d', CX + 6, y + 172, 72, { a, col: '#ffd9a8', wt: 700, ls: 6 });
  }

  function killedScene(t) { // B.killed .. B.last: soon after, she is killed: she goes dark and out, the star above her goes out; a beat of silence
    if (t < B.killed || t >= B.last) return;
    const k = ramp(t, B.ch19, B.last), go = ease(t, T.killed - .1, T.killed + 1.0, E.lin);
    dim(.3 + .4 * go, '6,4,10');
    wordsCard(t, 1 - ease(t, T.soon, T.soon + .3));
    // her star: it shone over her while she spoke; it dims and goes out as she does
    const st = (1 - ease(t, T.killed, T.killed + .9)) * (.75 + .25 * Math.sin(t * 3));
    if (st > 0) { glow(780, 560, 170, 'rgba(210,230,255,.9)', st * .55); SK.sparkle(780, 560, 80, st, 90, '#ffffff'); }
    pairCh19(t, k, 1, go);
    chip('SOON AFTER, SHE IS KILLED', CX, CHIPY, T.soon - .05, B.last - .1, { size: 52, col: '#d8dde6' });
  }

  function lastScene(t) { // B.last .. B.next: of the two who heard it, only one is left: the one who named him
    if (t < B.last || t >= B.next) return;
    const c = g(), d = ramp(t, B.last, B.next), one = ease(t, T.only11 - .2, T.left11 + .3), nm = ease(t, T.named11 - .4, T.named11 + .2);
    sky(.9, { yb: 1000, moon: false }); dim(.25, '6,8,16');
    // the two faces, as on the first frame; hers goes dark and away, Bluestar's comes to the middle and closer
    const sp = 1 - one;
    if (sp > 0) { glow(720, 860, 200, 'rgba(190,245,170,.6)', .25 * clamp(1 - one * 2)); darkOut(() => SK.at(720, 860, 0, .9, () => SP.head({ face: 'warm', lx: -.5, blink: 1 })), ease(t, B.last + .2, T.left11 + .2, E.lin)); }
    const bx = lerp(360, CX, one), by = lerp(860, 900, one), bs = lerp(.9, 1.9, ease(t, T.only11 - .2, B.next, E.sine));
    glow(bx, by, 300 + 200 * one, 'rgba(120,170,255,.85)', .3 + .25 * nm);
    SK.at(bx, by, Math.sin(t * .8) * .02, bs, () => BL.head({ face: 'stern', lx: lerp(.4, .05, one), ly: 0, blink: false }));
    if (nm > 0) for (const sd of [-1, 1]) { // her eyes catch the light, as they did at the naming
      const ex = bx + sd * 40 * bs, ey = by - 10 * bs, pk = Math.max(0, 1 - Math.abs(t - T.named11 - .05) / .4);
      glow(ex, ey, 120, 'rgba(255,255,255,.95)', pk * .9); SK.sparkle(ex + 6, ey - 8, 60, pk, 95 + sd, '#ffffff');
    }
    dim(1 - ease(t, B.last, B.last + .45), '4,3,8'); // up from the dark of the silent beat
    chip('ONLY TWO CATS HEARD IT', CX, CHIPY, B.last + .05, T.only11 - .3, { size: 54, col: GOLD });
    chip('ONLY ONE IS LEFT', CX, CHIPY, T.only11 - .15, T.named11 - .5, { size: 60, col: STARC });
    chip('THE ONE WHO NAMED HIM', CX, CHIPY, T.named11 - .35, B.next - .1, { size: 56, col: FLAME });
  }

  function outro(t) { // B.next .. the end: the next Short, and the ask
    if (t < B.next) return;
    const c = g(), S0 = B.sub;
    if (t < S0) {
      const k = ramp(t, B.next, S0), fy = 1196;
      dim(.3); sky(.7, { yb: 900, moon: true, mx: 880, my: 520 });
      house(880, 900, 1.2, 1);
      fence(fy);
      const look = ease(t, T.jumps - .4, T.jumps);
      SK.at(CX - 150, fy, 0, .92 * (1 + .04 * k), () => R.sit({ face: look > .5 ? 'happy' : 'neutral', perch: true, lx: -.9, ly: -.3, up: .2 * look, blink: false }));
      glow(230, 900, 300, 'rgba(120,220,140,.7)', .3 * look); // the forest he looks at
      caps('NEXT', CX, 430, 60, { col: AMBER, ls: 12, wt: 700 });
      const row = (str, y, col, t0) => { const p = E.out(ramp(t, t0, t0 + .25)); if (p <= 0) return; c.save(); c.globalAlpha = p; c.translate(CX, y + (1 - p) * 40); c.font = '900 96px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 30; c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = 'rgba(6,10,14,.9)'; c.strokeText(str, 0, 0); c.fillStyle = col; c.fillText(str, 0, 0); c.restore(); };
      row('The night he', 530, CREAM, B.next + .3); row('jumps the fence', 640, GOLD, T.jumps - .3);
      return;
    }
    // the ask: the channel's card, and the button pressed as the sentence ends (from why-collar)
    dim(.66);
    const p = E.back(ramp(t, S0, S0 + .3)), press = ramp(t, T.end - .45, T.end - .3), done = t >= T.end - .3, cy = 800 + Math.sin(t * 2.6) * 12;
    c.save(); c.translate(CX, cy); c.scale(p, p);
    c.fillStyle = 'rgba(8,15,21,.94)'; rr(c, -440, -330, 880, 700, 44); c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,179,71,.6)'; c.stroke();
    c.save(); c.beginPath(); c.arc(0, -150, 132, 0, TAU); c.fillStyle = '#2b4a3a'; c.fill(); c.clip(); SK.at(0, -128, 0, .92, () => R.head({ face: 'happy', blink: false, tilt: Math.sin(t * 3) * .12, lx: Math.sin(t * 2) * .6 })); c.restore();
    c.lineWidth = 8; c.strokeStyle = AMBER; c.beginPath(); c.arc(0, -150, 132, 0, TAU); c.stroke();
    c.restore();
    SK.at(CX, cy, 0, p, () => caps('Warrior Cats Animated', 0, 60, 66, { col: '#fff7e6', wt: 700, ls: 2 }));
    const bs = p * (1 - .07 * Math.sin(press * Math.PI));
    c.save(); c.translate(CX, cy + 220); c.scale(bs, bs); c.fillStyle = done ? '#3a444d' : '#e0332b'; rr(c, -250, -62, 500, 124, 62); c.fill(); c.restore();
    SK.at(CX, cy + 220, 0, bs, () => caps(done ? 'SUBSCRIBED' : 'SUBSCRIBE', done ? -36 : 0, 3, done ? 50 : 58, { col: '#fff', wt: 700, ls: 5 }));
    if (done) { const d = t - (T.end - .3); c.save(); c.translate(CX + 200, cy + 206); c.rotate(Math.sin(d * 22) * .5 * Math.exp(-d * 2.4)); c.fillStyle = GOLD; c.beginPath(); c.arc(0, 4, 24, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = '#1b2530'; c.stroke(); c.fillStyle = '#5a3e0a'; c.fillRect(-13, 8, 26, 4); c.restore(); }
  }

  /* ---------------------------------------------------------------- the strap, and the book's chapters under it */
  const CH = 25; // the novel's chapters (after its prologue)
  const chx = (ch) => 150 + 780 * ch / CH;
  function bookAt(t) { // where the story is in the book: [chapter, label] (the flashback runs the flame back to the prologue)
    if (t < B.back) return [3, 'CHAPTER 3'];
    if (t < B.camp) return [lerp(3, 0, ease(t, B.back, B.back + 1.0)), 'GOING BACK'];
    if (t < B.rusty) return [0, 'PROLOGUE'];
    if (t < B.moons) return [1, 'CHAPTER 1'];
    if (t < B.ch19) return [lerp(1, 19, ease(t, B.moons + .2, B.ch19 - .1)), 'MOONS LATER'];
    if (t < B.killed) return [19, 'CHAPTER 19'];
    return [20, 'CHAPTER 20'];
  }
  function strap(t) {
    const a = ease(t, B.day - .02, B.day + .28, E.out) * (1 - ease(t, B.next - .3, B.next)); if (a <= 0) return;
    const c = g(), y = 132 - (1 - a) * 30;
    c.save(); c.globalAlpha = a; shade(0, 330, .8); c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, CX - 482, y - 50, 964, 100, 16); c.fill(); c.fillStyle = FLAME; c.fillRect(CX - 482, y - 50, 9, 100); c.restore();
    caps('THE PROPHECY', CX + 4, y + 2, 54, { a, col: '#fff7e6', wt: 700, ls: 9 });
    // the book: prologue to the last chapter, the chapters this Short visits marked, a flame where the story is now
    const by = 226, [ch, label] = bookAt(t), fx = chx(ch);
    c.save(); c.globalAlpha = a; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,240,220,.35)'; c.lineWidth = 8; c.beginPath(); c.moveTo(chx(0), by); c.lineTo(chx(CH), by); c.stroke();
    c.strokeStyle = FLAME; c.lineWidth = 8; c.beginPath(); c.moveTo(chx(0), by); c.lineTo(fx, by); c.stroke();
    for (const m of [0, 1, 3, 19, 20]) { c.fillStyle = m <= ch + .01 ? FLAME : 'rgba(255,240,220,.55)'; c.beginPath(); c.arc(chx(m), by, 9, 0, TAU); c.fill(); }
    c.restore();
    glow(fx, by, 70, 'rgba(255,150,50,.95)', .7 * a);
    c.save(); c.globalAlpha = a; c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(fx, by, 14, 0, TAU); c.fill(); c.restore();
    c.save(); c.font = '700 44px "Oswald"'; const lw = c.measureText(label).width + 44 * .1 * label.length; c.restore();
    caps(label, clamp(fx, 40 + lw / 2, W - 40 - lw / 2), by + 48, 44, { a, col: '#ffd9a8', wt: 700, ls: 4.4, stroke: 8 });
  }
  function overlay(t) {
    hook(t); dayScene(t); namedScene(t); eyesScene(t); flashbackScene(t); campScene(t); springScene(t); kitsScene(t); warriorsScene(t);
    besideScene(t); skyScene(t); msgScene(t); fireQScene(t); fearScene(t); dunnoScene(t); wrongScene(t); answerScene(t); rustyScene(t);
    moonsScene(t); ch19Scene(t); killedScene(t); lastScene(t); outro(t);
    strap(t);
    for (const tc of [B.day, B.back, T.lost3, B.camp, T.until, B.spring, B.kits, B.warriors, B.beside, B.sky, B.msg, T.fire - .02, B.fireQ, B.fears, B.dunno, B.wrong, B.answer, B.rusty, B.steps, T.firepaw - .1, B.eyes, T.flash9, T.does, B.moons, B.ch19, B.next, B.sub]) flash(tc); // no flash into or inside the last shot: it comes up from the dark, and only her eyes catch the light
  }

  SK.film({
    duration: DUR, camera, speedLines: false, fadeOut: .5, overlay,
    draw(t) { SK.image('map', MW / 2, MH / 2, MW, MH); grade(t); },
  });
})();
