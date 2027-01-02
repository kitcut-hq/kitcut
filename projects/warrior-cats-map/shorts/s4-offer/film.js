/* Warriors: Into the Wild, told by the map -- Short 4 of the map films as vertical Shorts (1080 x 1920):
   "The real reason Rusty left home" (place 2, Twolegplace: the wide film's lines 14-21, and what it left out).

   Built to be a hit (shorts/SCRIPTS.md): the claim on frame 0 over Rusty on his fence with his lit house behind;
   an open loop ("what staying would cost") set in the first line and paid twice: by Bluestar's warning about the
   Cutter, and by chapter 10, where he does not know his best friend's smell. All the wide film's beats between,
   tightened; a silent joke in the picture for the comments (Henry's cone, never mentioned); the next Short; the ask.

   The illustrated territory map (images/map.jpg, 4417 x 2475) is the backdrop, always travelling: the woods behind
   the gardens, Sunningrocks for the flashback, the houses, the fence, the camp. In front of it, large, the series'
   own cats: Bluestar, Lionheart, Rusty (his collar round his neck, the bell at his throat, until chapter 10, where he
   is Firepaw and bare-necked; bare inside his dream, as the book has it), Smudge; Henry is the warrior body in a
   plump brown tabby coat. One narrator; his words are burned in by the captions module (its band at about
   y 1330-1530 is its own). The place stays on top as a strap; Rusty's tests are counted under it on the right
   (FOUGHT BACK already ticked, SAID SORRY ticks here). Every cue hangs on a spoken word; every frame is a pure
   function of t. Nothing to read sits in the bottom fifth. */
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
  const R = SK.cast.rusty, BL = SK.cast.bluestar, LH = SK.cast.lionheart, SM = SK.cast.smudge, GP = SK.cast.graypaw, WR = SK.cast.warrior;
  Object.assign(WR.COATS, { // Henry, the fat old tabby of the gardens
    henry: { fur: '#8c6c4a', furLt: '#a98a66', shade: '#6c5034', shadeDk: '#46321e', cream: '#dcc6a4', stripe: '#3e2c1a', earIn: '#e6b2a8', eye: '#d8b040', eyeDk: '#8a6a10', nose: '#b07a6a', brow: '#3e2c1a' },
  });
  const CHIPY = 446, GOLD = '#f1c24b', BLUE = '#3f72b5', CREAM = '#fff3e2', AMBER = '#ffb347', RED = '#ff6a55', GREEN = '#bff0b0', ICE = '#9fd6ff';
  const FY = 1236; // the floor the cats stand on, over the captions' band

  /* ---------------------------------------------------------------- the clock, on the narrator's words */
  const L = (i) => SK.line(i) || { start: 0, end: 0 };
  const w = (li, word, n = 0) => SK.w(li, word, L(li).start, 's', n);
  const T = {
    adv: w(0, 'adventure'), ran: w(0, 'ran'), cutter0: w(0, 'cutter'),
    l1: L(1).start, fought: w(1, 'fought'), garden: w(1, 'garden'), ferns: w(1, 'ferns'), bluestar: w(1, 'bluestar'), lionheart: w(1, 'lionheart'),
    l2: L(2).start, sent: w(2, 'sent'), home: w(2, 'home'), wrong: w(2, 'wrong'), surely: w(2, 'surely'), prey: w(2, 'prey'), around: w(2, 'around'),
    l3: L(3).start, blaze: w(3, 'blaze'), never: w(3, 'never'), enough: w(3, 'enough'), spring: w(3, 'spring'), scarce: w(3, 'scarce'), clan3: w(3, 'clan'), survive: w(3, 'survive'), rusty3: w(3, 'rusty'), fun: w(3, 'fun'),
    l4: L(4).start, spoiled: w(4, 'spoiled'), argue: w(4, 'argue'), thinks: w(4, 'thinks'), sorry: w(4, 'sorry'), waiting: w(4, 'waiting'),
    l5: L(5).start, watched: w(5, 'watched'), fence5: w(5, 'fence'), offer: w(5, 'offer'), gets: w(5, 'gets'), join: w(5, 'join'), l5end: L(5).end,
    l6: L(6).start, sunning: w(6, 'sunningrocks'), lost: w(6, 'lost'), outnumbered: w(6, 'outnumbered'), needs: w(6, 'needs'), proud: w(6, 'proud'),
    l7: L(7).start, cost7: w(7, 'cost'), twolegs: w(7, 'twolegs'), cutter7: w(7, 'cutter'), different: w(7, 'different'), l7end: L(7).end,
    l8: L(8).start, vet: w(8, 'vet'), seen: w(8, 'seen'), tabby: w(8, 'tabby'), leaves: w(8, 'leaves'),
    l9: L(9).start, paw: w(9, 'paw'), world: w(9, 'world'), sunhigh9: w(9, 'sunhigh'),
    l10: L(10).start, dream: w(10, 'dream'), yellow: w(10, 'yellow'),
    l11: L(11).start, smudge: w(11, 'smudge'), begs: w(11, 'begs'), tells: w(11, 'tells'), cant: w(11, 'why'), stay2: w(11, 'stay', 1), cutter11: w(11, 'cutter'), same: w(11, 'same'), l11end: L(11).end,
    l12: L(12).start, touch: w(12, 'touch'), last: w(12, 'last'), sunhigh12: w(12, 'sunhigh'), jumps: w(12, 'jumps'), good: w(12, 'good'),
    l13: L(13).start, ten: w(13, 'ten'), meet: w(13, 'meet'), edge: w(13, 'edge'), smell: w(13, 'smell'), cutter13: w(13, 'cutter'), l13end: L(13).end,
    l14: L(14).start, camp: w(14, 'camp'), nobody: w(14, 'nobody'), sub: w(14, 'subscribe'), end: L(14).end,
  };
  T.step = T.ferns + .15;            // Bluestar and Lionheart step out of the ferns
  T.scarceCut = T.spring - .25;      // from her fury to the forest's prey
  T.splitCut = T.clan3 - .25;        // two kinds of hunter
  T.sorryTick = T.sorry + .5;        // SAID SORRY is ticked
  T.offerCut = T.offer - .25;
  T.proudCut = T.needs - .3;
  T.nosesCut = T.touch - .25;
  T.jumpCut = T.sunhigh12 - .35;
  T.leap = T.jumps - .05;
  T.sniff = T.smell - .6;
  const DUR = T.end + 1.5;

  /* ---------------------------------------------------------------- places on the map (map pixels) */
  const SUNROCKS = [1690, 735], CAMP = [2420, 1460];

  /* ---------------------------------------------------------------- the map behind, always travelling */
  const cz = (x, y, z) => {
    const hw = (W / 2 + 14) / z, hh = (H / 2 + 12) / z;
    return [clamp((x - hw) / (MW - 2 * hw)) * (MW - 2 * hw) + hw, clamp((y - hh) / (MH - 2 * hh)) * (MH - 2 * hh) + hh, z];
  };
  const K = (t, x, y, z, e) => [t, cz(x, y, Math.max(z, .8)), e];
  const camera = SK.camera([
    K(0, 3700, 1330, 1.7), K(T.adv - .17, 3690, 1334, 1.85, E.lin),                            // his fence, his house behind
    K(T.adv - .15, 3520, 1390, 1.6), K(T.ran - .17, 3480, 1400, 1.8, E.lin),                 // the forest that pulls
    K(T.ran - .15, 3700, 1300, 2.2), K(T.l1 - .02, 3690, 1305, 2.45, E.lin),                   // a garden at night: the Cutter                 // her, in the ferns
    K(T.l1, 3560, 1390, 1.6), K(T.step - .02, 3520, 1405, 1.9, E.lin),                          // after the fight
    K(T.step, 3460, 1420, 1.75), K(T.l2 - .02, 3440, 1425, 2.0, E.lin),                         // the two step out
    K(T.l2, 3500, 1410, 2.2), K(T.wrong - .27, 3520, 1405, 2.4, E.lin),
    K(T.wrong - .25, 3440, 1400, 2.0), K(T.l3 - .02, 3420, 1396, 2.25, E.lin),
    K(T.l3, 3450, 1410, 2.6), K(T.scarceCut - .02, 3455, 1410, 2.9, E.lin),                     // her fury, close
    K(T.scarceCut, 3200, 1400, 1.0), K(T.splitCut - .02, 3150, 1395, 1.12, E.lin),              // ThunderClan's forest: prey is scarce
    K(T.splitCut, 3450, 1400, 1.9), K(T.l4 - .02, 3500, 1405, 2.1, E.lin),
    K(T.l4, 3470, 1420, 2.2), K(T.waiting - .27, 3455, 1420, 2.45, E.lin),
    K(T.waiting - .25, 3470, 1415, 1.9), K(T.l5 - .02, 3460, 1418, 2.05, E.lin),
    K(T.l5, 3560, 1350, 1.55), K(T.offerCut - .02, 3600, 1345, 1.8, E.lin),                     // the fence, from her patrol
    K(T.offerCut, 3460, 1410, 2.3), K(T.l6 - .02, 3450, 1410, 2.55, E.lin),
    K(T.l6, 3420, 1400, 1.8), K(T.sunning - .2, 3380, 1380, 1.6, E.lin),
    K(T.sunning + .9, SUNROCKS[0], SUNROCKS[1] + 40, 1.15, E.inOut), K(T.proudCut - .02, SUNROCKS[0] + 20, SUNROCKS[1] + 50, 1.35, E.lin), // Sunningrocks
    K(T.proudCut, 3460, 1410, 2.2), K(T.l7 - .02, 3455, 1410, 2.4, E.lin),
    K(T.l7, 3470, 1415, 2.1), K(T.l8 - .02, 3450, 1415, 2.5, E.lin),                            // what staying would cost
    K(T.l8, 3860, 1464, 2.6), K(T.l9 - .02, 3866, 1470, 2.85, E.lin),                          // the garden next door: the leaf bed Henry dozes in                           // the gardens: Henry
    K(T.l9, 3700, 1340, 1.35), K(T.l10 - .02, 3760, 1330, 1.55, E.lin),                         // the border: the wild, and home
    K(T.l10, 3985, 1340, 1.9), K(T.l11 - .02, 3960, 1340, 2.2, E.lin),                          // his house, asleep
    K(T.l11, 3620, 1300, 2.4), K(T.nosesCut - .02, 3614, 1304, 2.6, E.lin),                    // his fence by the stepping stones, in the morning                    // the garden by day
    K(T.nosesCut, 3600, 1320, 2.5), K(T.jumpCut - .02, 3596, 1322, 2.7, E.lin),
    K(T.jumpCut, 3470, 1250, 2.2), K(T.l13 - .02, 3462, 1254, 2.35, E.lin),                    // the wood's edge behind the gardens                     // the fence; the jump
    K(T.l13, 3480, 1300, 1.9), K(T.l14 - .02, 3470, 1306, 2.1, E.lin),                          // chapter 10: the forest edge
    K(T.l14, CAMP[0], CAMP[1], 1.5), K(DUR, CAMP[0] - 40, CAMP[1] - 20, 1.7, E.lin),          // the camp
  ], [{ t: T.never + .02, w: .22, amp: 14 }, { t: T.step + .02, w: .2, amp: 8 }, { t: T.cutter7 + .02, w: .22, amp: 10 }, { t: T.leap + .45, w: .2, amp: 9 }, { t: T.cutter13 + .02, w: .2, amp: 9 }]);

  // day for the morning, the jump and the meeting in chapter 10; red for her fury
  const dayOf = (t) => ease(t, T.l11 - .2, T.l11 + .4) * (1 - ease(t, T.l14 - .3, T.l14 + .2));
  function grade(t) {
    const c = g(), v = SK.view, cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2, r = (v.y1 - v.y0) * .62, d = dayOf(t);
    const fury = ease(t, T.blaze - .1, T.blaze + .2) * (1 - ease(t, T.scarceCut - .2, T.scarceCut + .2));
    const mid = [lerp(lerp(176, 250, d), 255, fury), lerp(lerp(196, 236, d), 150, fury), lerp(lerp(236, 204, d), 140, fury)];
    const edge = [lerp(lerp(50, 150, d), 120, fury), lerp(lerp(70, 124, d), 30, fury), lerp(lerp(132, 92, d), 40, fury)];
    const gr = c.createRadialGradient(cx, cy, r * .1, cx, cy, r);
    gr.addColorStop(0, `rgb(${mid.map(Math.round).join(',')})`); gr.addColorStop(1, `rgb(${edge.map(Math.round).join(',')})`);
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
    let cx = o.align === 'left' ? x : o.align === 'right' ? x - tot : x - tot / 2;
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
    const c = g(), k = E.out(ramp(t, t0, t0 + .16)), p = k * (1 - ramp(t, t1 - .25, t1)), s = 1.6 - .6 * k + (t - t0) * .05, size = o.size ?? 200;
    c.save(); c.translate(o.x ?? CX, o.y ?? 600); c.rotate(o.rot ?? 0); c.scale(s, s); c.globalAlpha = p;
    c.font = `${o.italic ? 'italic ' : ''}900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.shadowColor = o.glow ?? 'rgba(0,0,0,.85)'; c.shadowBlur = 44; c.lineWidth = 18; c.strokeStyle = 'rgba(6,10,14,.92)'; c.strokeText(str, 0, 0);
    c.shadowBlur = o.glow ? 36 : 0; c.fillStyle = o.col ?? CREAM; c.fillText(str, 0, 0);
    c.restore();
  }
  const dim = (a, rgb = '5,10,14') => { if (a <= 0) return; const c = g(); c.fillStyle = `rgba(${rgb},${a})`; c.fillRect(0, 0, W, H); };
  function shade(y0, y1, a, up) {
    const c = g(), gr = c.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(up ? 1 : 0, `rgba(4,9,13,${a})`); gr.addColorStop(up ? 0 : 1, 'rgba(4,9,13,0)'); c.fillStyle = gr; c.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
  }
  const flash = (tc, col = '255,236,200', d = .07) => { const k = Math.abs(SK.T - tc); if (k < d) { const c = g(); c.fillStyle = `rgba(${col},${(1 - k / d) * .5})`; c.fillRect(0, 0, W, H); } };
  function floor(x, y, rx, col, a = 1) {
    const c = g(); c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(x, y + 8, rx, rx * .13, 0, 0, TAU); c.fill(); c.restore();
    glow(x, y - rx * .35, rx * 1.5, col, .5 * a);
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
  function puff(x, y, t0, n = 7, s = 1) { // a mouse gone in a puff
    const c = g(), d = SK.T - t0; if (d < 0 || d > .6) return;
    for (let i = 0; i < n; i++) { const an = rnd(i + t0 * 7) * TAU, r = (14 + d * 110) * s; c.save(); c.globalAlpha *= (1 - d / .6) * .7; c.fillStyle = '#cfd6c6'; c.beginPath(); c.arc(x + Math.cos(an) * r, y + Math.sin(an) * r * .7, (9 + d * 18) * s, 0, TAU); c.fill(); c.restore(); }
  }
  function bowl(x, y, s, a, heap = 1) {
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#7b5232'; for (let i = 0; i < 9 + 6 * heap; i++) { const row = i < 5 ? 0 : i < 9 ? 1 : i < 12 ? 2 : 3, k = [0, 5, 9, 12][row]; c.beginPath(); c.arc(-20 + (i - k) * 10 + row * 5, -8 - row * 7, 5, 0, TAU); c.fill(); }
    c.fillStyle = '#d6453a'; c.beginPath(); c.moveTo(-30, -6); c.lineTo(30, -6); c.quadraticCurveTo(26, 16, 0, 16); c.quadraticCurveTo(-26, 16, -30, -6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-26, -6, 52, 3); c.restore();
  }
  function house(x, y, s, a, lit = 1) {
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    if (lit > 0) glow(0, 10, 150, 'rgba(255,170,70,.9)', .5 * lit);
    c.fillStyle = '#d9c2a0'; c.fillRect(-58, -20, 116, 84);
    c.fillStyle = '#8c3f2c'; c.beginPath(); c.moveTo(-76, -18); c.lineTo(0, -82); c.lineTo(76, -18); c.closePath(); c.fill();
    c.fillStyle = lit > .5 ? '#ffd27a' : '#3a4452'; c.fillRect(-36, 2, 30, 30); c.fillStyle = '#6a4630'; c.fillRect(12, 14, 26, 50);
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-21, 2); c.lineTo(-21, 32); c.moveTo(-36, 17); c.lineTo(-6, 17); c.stroke();
    c.restore();
  }
  // a fern, rooted at (x, y), leaning `lean` (radians), swaying; `part` 0..1 throws it aside
  function fern(x, y, len, lean, seed, part = 0, col = '#10261a') {
    const c = g(), t = SK.T, sw = Math.sin(t * 1.4 + seed) * .05 + part * (lean > 0 ? .55 : -.55) * (1 + .15 * Math.sin(t * 9 + seed));
    c.save(); c.translate(x, y); c.rotate(lean + sw); c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round';
    c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .12, -len * .55, len * .32, -len); c.stroke();
    for (let i = 1; i < 14; i++) { const u = i / 14, px = len * .32 * u * u, py = -len * u, l = (1 - u) * len * .3 + 18;
      for (const sd of [-1, 1]) { c.save(); c.translate(px, py); c.rotate(sd * (1.05 - u * .35) + .2); c.beginPath(); c.ellipse(l * .5, 0, l * .5, 9 - u * 4, 0, 0, TAU); c.fill(); c.restore(); } }
    c.restore();
  }
  function ferns(part = 0, a = 1) { // fronds at both edges of the frame, in front of the floor, clear of the captions
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a;
    fern(-30, FY + 90, 640, .35, 1, part); fern(70, FY + 110, 520, .12, 2, part, '#173624'); fern(-60, FY + 40, 420, .75, 3, part);
    fern(W + 30, FY + 90, 640, -.35, 4, part); fern(W - 70, FY + 110, 520, -.12, 5, part, '#173624'); fern(W + 60, FY + 40, 420, -.75, 6, part);
    c.restore();
  }
  function fence(y, a = 1) { // his garden fence: a rail and its posts
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a;
    for (let i = -1; i < 9; i++) { const x = i * 150 + 40; c.fillStyle = i % 2 ? '#6b4a2f' : '#75522f'; c.fillRect(x, y + 6, 120, 700); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x + 108, y + 6, 12, 700); c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x + 60, y - 30); c.lineTo(x + 120, y + 6); c.closePath(); c.fillStyle = i % 2 ? '#6b4a2f' : '#75522f'; c.fill(); }
    c.fillStyle = '#8a6238'; c.fillRect(0, y - 2, W, 30); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, y - 2, W, 5); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, y + 22, W, 6);
    c.restore();
  }
  function farFence(y) { // his fence, far off: small posts and a thin rail
    const c = g(); c.save();
    for (let i = 0; i < 18; i++) { const x = i * 64 + 6; c.fillStyle = i % 2 ? '#6b4a2f' : '#75522f'; c.fillRect(x, y + 4, 52, 200); c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x + 26, y - 12); c.lineTo(x + 52, y + 4); c.closePath(); c.fill(); }
    c.fillStyle = '#8a6238'; c.fillRect(0, y - 2, W, 14); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, y + 204, W, 30); c.restore();
  }
  function fenceRun(x0, x1, top, base, a = 1) {
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a;
    c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse((x0 + x1) / 2, base + 6, (x1 - x0) / 2 + 40, 24, 0, 0, TAU); c.fill(); // its shadow on the grass
    const pw = 112, gap = 150; let k = 0;
    for (let x = x0 + 18; x < x1 - 30; x += gap, k++) {
      c.beginPath(); c.moveTo(x, base); c.lineTo(x, top + 8); c.lineTo(x + pw / 2, top - 26); c.lineTo(x + pw, top + 8); c.lineTo(x + pw, base); c.closePath();
      c.fillStyle = k % 2 ? '#6b4a2f' : '#75522f'; c.fill(); c.strokeStyle = '#2a1c10'; c.lineWidth = 4; c.stroke();
      c.fillStyle = 'rgba(0,0,0,.26)'; c.fillRect(x + pw - 12, top + 8, 10, base - top - 10);
    }
    c.fillStyle = '#8a6238'; c.fillRect(x0, top - 2, x1 - x0, 28); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x0, top - 2, x1 - x0, 5); c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(x0, top + 22, x1 - x0, 6);
    c.fillStyle = '#7c5834'; c.fillRect(x0, base - 74, x1 - x0, 20); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x0, base - 56, x1 - x0, 5);
    c.strokeStyle = '#2f5a2c'; c.lineWidth = 5; c.lineCap = 'round'; // grass along its foot, in the map's own greens
    for (let i = 0; i < (x1 - x0) / 13; i++) { const x = x0 + i * 13 + rnd(i) * 8, h = 14 + rnd(i + 5) * 24; c.beginPath(); c.moveTo(x, base + 6); c.lineTo(x + (rnd(i + 9) - .5) * 12, base - h); c.stroke(); }
    c.restore();
  }
  function postAt(x, top, base, a = 1) { // one post of his fence with its rail, standing in the grass
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a;
    c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x, base + 6, 110, 20, 0, 0, TAU); c.fill();
    c.fillStyle = '#6b4a2f'; c.fillRect(x - 55, top + 10, 110, base - top - 10); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + 40, top + 10, 15, base - top - 10);
    c.strokeStyle = '#2a1c10'; c.lineWidth = 4; c.strokeRect(x - 55, top + 10, 110, base - top - 10);
    c.fillStyle = '#8a6238'; c.fillRect(x - 75, top, 150, 26); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x - 75, top, 150, 5);
    c.strokeStyle = '#2f5a2c'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const gx = x - 80 + i * 12 + rnd(i) * 6, h = 14 + rnd(i + 3) * 20; c.beginPath(); c.moveTo(gx, base + 6); c.lineTo(gx + (rnd(i + 7) - .5) * 10, base - h); c.stroke(); }
    c.restore();
  }
  const noCollar = (fn) => { SK.NO_COLLAR = true; try { fn(); } finally { SK.NO_COLLAR = false; } };
  /** his collar in side view, in the pose's own units (inside the same SK.at as the pose): round his neck, the bell at his throat */
  function sideCollar(cr, swing) {
    const c = g(), rx = 66, ry = 24, tilt = .2 + cr * .12;
    c.save(); c.translate(168 + 30 * cr, -252 + 96 * cr); c.rotate(tilt); c.lineCap = 'round';
    c.strokeStyle = '#1b2530'; c.lineWidth = 30; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, Math.PI * .04, Math.PI * .96); c.stroke();
    c.strokeStyle = BLUE; c.lineWidth = 21; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -3, rx, ry, 0, Math.PI * .1, Math.PI * .9); c.stroke();
    c.translate(rx * .45, ry * .9 + 8); c.rotate(swing - tilt);
    c.strokeStyle = '#8a6414'; c.lineWidth = 4; c.beginPath(); c.arc(0, 4, 6, 0, TAU); c.stroke();
    c.fillStyle = GOLD; c.beginPath(); c.arc(0, 28, 20, 0, TAU); c.fill(); c.lineWidth = 4.5; c.strokeStyle = '#1b2530'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-7, 21, 5, 0, TAU); c.fill();
    c.fillStyle = '#5a3e0a'; c.fillRect(-11, 31, 22, 4); c.beginPath(); c.arc(0, 39, 4, 0, TAU); c.fill();
    c.restore();
  }
  // Rusty side-on with his collar round his neck, every paw on the ground (o.flip faces him left)
  function rustySide(x, y, s, o) {
    SK.at(x, y, o.rot ?? 0, [o.flip ? -s : s, s], () => { noCollar(() => R.walk(Object.assign({ blink: false }, o, { flip: false }))); sideCollar(o.crouch ?? 0, o.swing ?? Math.sin(SK.T * 5) * .2); });
  }
  /** the sleeper's collar (his curled-up drawing has none): a blue band across the neck and the gold bell by it */
  function neckBell(x, y, k, rot, swing, a = 1) {
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(k, k); c.lineCap = 'round';
    c.save(); c.rotate(rot); c.strokeStyle = '#1b2530'; c.lineWidth = 36; c.beginPath(); c.moveTo(-54, 0); c.quadraticCurveTo(0, 18, 54, 0); c.stroke();
    c.strokeStyle = BLUE; c.lineWidth = 26; c.stroke(); c.restore();
    c.translate(0, 14); c.rotate(swing);
    c.strokeStyle = '#8a6414'; c.lineWidth = 5; c.beginPath(); c.arc(0, 9, 8, 0, TAU); c.stroke();
    c.fillStyle = GOLD; c.beginPath(); c.arc(0, 42, 27, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = '#1b2530'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-9, 32, 7, 0, TAU); c.fill();
    c.fillStyle = '#5a3e0a'; c.fillRect(-15, 46, 30, 5); c.beginPath(); c.arc(0, 57, 5, 0, TAU); c.fill();
    c.restore();
  }
  function eyes(list, t0, a = 1, sz = 1) { // pairs of yellow eyes opening in the dark
    const c = g(), t = SK.T;
    list.forEach(([x, y], i) => {
      const o = E.out(ramp(t, t0 + i * .09, t0 + i * .09 + .25)) * a * (.75 + .25 * Math.sin(t * 2 + i)); if (o <= 0) return;
      glow(x, y, 70 * sz, 'rgba(255,210,60,.9)', .45 * o);
      const blink = (Math.floor(t * 1.3 + i * .37) % 5 === 0) && ((t * 1.3 + i * .37) % 1) < .12 ? .15 : 1;
      for (const k of [-1, 1]) { c.save(); c.translate(x + k * 14 * sz, y); c.rotate(k * -.2); c.globalAlpha *= Math.min(1, o * 1.3); c.fillStyle = '#ffe14a'; c.beginPath(); c.ellipse(0, 0, 10 * sz, 6.5 * sz * o * blink, 0, 0, TAU); c.fill(); c.fillStyle = '#10161a'; c.beginPath(); c.ellipse(0, 0, 2.2 * sz, 6 * sz * o * blink, 0, 0, TAU); c.fill(); c.restore(); }
    });
  }
  function cross(x, y, r, t0) { // a red cross stamped on
    const p = E.back(ramp(SK.T, t0, t0 + .2)); if (p <= 0) return; const c = g();
    c.save(); c.translate(x, y); c.scale(p, p); c.lineCap = 'round'; c.strokeStyle = '#1b2530'; c.lineWidth = 40; c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, r); c.moveTo(r, -r); c.lineTo(-r, r); c.stroke(); c.strokeStyle = '#ff5a4a'; c.lineWidth = 26; c.stroke(); c.restore();
  }
  function pawPrint(x, y, s, col, a = 1, rot = 0) {
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = col;
    c.beginPath(); c.ellipse(0, 5, 11, 9, 0, 0, TAU); c.fill(); for (const [dx, dy] of [[-12, -7], [-4.5, -13], [4.5, -13], [12, -7]]) { c.beginPath(); c.arc(dx, dy, 4.6, 0, TAU); c.fill(); }
    c.restore();
  }
  function tag(name, role, x, y, a, col = AMBER) { // a name tag, just above the captions' band
    if (a <= 0) return; const c = g(); c.save(); c.font = '700 46px "Oswald"'; const tw = Math.max(c.measureText(name).width + 46 * .12 * name.length, 0); c.restore();
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, x - tw / 2 - 26, y - 44, tw + 52, 88, 12); c.fill(); c.fillStyle = col; c.fillRect(x - tw / 2 - 26, y - 44, 8, 88); c.restore();
    caps(name, x + 4, y - 10, 46, { a, col: '#ffe7b0', wt: 700, ls: 5.5 });
    if (role) caps(role, x + 4, y + 26, 24, { a, col, wt: 500, ls: 3.5 }); // a small role line (not needed to follow)
  }
  function sun(x, y, r, a) { // the sun at sunhigh
    if (a <= 0) return; const c = g(), t = SK.T;
    glow(x, y, r * 4, 'rgba(255,220,130,.95)', a * .6);
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(t * .25); c.strokeStyle = '#ffd36a'; c.lineWidth = 10; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(r * 1.25, 0); c.lineTo(r * (1.55 + .08 * Math.sin(t * 3 + i)), 0); c.stroke(); }
    c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore();
  }
  function hearts(x, y, t0, n = 4) {
    const c = g(); for (let k = 0; k < n; k++) { const d = SK.T - t0 - k * .35; if (d < 0 || d > 1.6) continue; c.save(); c.globalAlpha *= (1 - d / 1.6) * .95; c.fillStyle = '#ff8fa3'; c.font = `700 ${56 + d * 30}px "Caveat"`; c.textAlign = 'center'; c.fillText('♥', x + Math.sin(d * 4 + k) * 30 + (k % 2 ? 30 : -30), y - d * 190); c.restore(); }
  }

  /* ---------------------------------------------------------------- the cats' walks: every paw planted, and they stop on a
     moment of the stride where all four legs are apart (phase 0: shorts/s4-offer/poses.js) */
  const STR = { bluestar: 250, lionheart: 275, smudge: 250, rusty: 250 };
  // x along a walk from x0 to x1 between t0 and t1; dist counted so the walk ends on a whole stride
  function walkAt(t, t0, t1, x0, x1, s, who, e = E.out) {
    const u = ease(t, t0, t1, e), x = lerp(x0, x1, u), total = Math.abs(x1 - x0) / s, n = Math.max(1, Math.round(total / STR[who])), dist = u * n * STR[who];
    return { x, dist, moving: u > 0 && u < 1 };
  }

  // Henry, the fat old tabby next door, asleep on his back in his garden: the warrior body in a plump brown tabby coat,
  // made hugely round by a belly of fur under it, and a vet's cone round his neck. Nothing in the film says a word about
  // the cone. (The flop's head sits at (-150, -70) x 1.1 in its own units, turned on its side by -1.25.)
  // Henry, the fat old tabby next door, asleep on his back in his garden: the warrior body in a plump brown tabby coat,
  // made hugely round by a belly of fur under it, and a vet's cone round his neck. Nothing in the film says a word about
  // the cone. (The flop's head sits at (-150, -70) x 1.1 in its own units, turned on its side by -1.25.)
  function henry(x, y, s, t) {
    const B = 1.1, br = 1 + .03 * Math.sin(t * 1.6), col = WR.COATS.henry, S = SK.S;
    const HX = -150 * B, HY = -70 * B, HR = -1.25, HS = .95 * B;
    // the cone, in his head's own units: the shell from the ring at his neck (behind his head) out to the rim, which stands
    // forward of his face; the rim is a little off the neck ring's centre, toward his crown, so it reads as a lampshade
    const NECK = [0, 30, 100, 96], RIM = [-10, -18, 232, 216];
    const coneShell = () => SK.at(HX, HY, HR, HS, () => { // the funnel's wall, behind his head: plastic, darker toward his neck
      const c = SK.ctx(); c.save();
      const gr = c.createRadialGradient(NECK[0], NECK[1], NECK[2] * .9, RIM[0], RIM[1], RIM[2]);
      gr.addColorStop(0, 'rgba(150,180,206,.96)'); gr.addColorStop(.55, 'rgba(206,224,240,.94)'); gr.addColorStop(1, 'rgba(236,245,252,.94)');
      c.beginPath(); c.ellipse(RIM[0], RIM[1], RIM[2], RIM[3], 0, 0, TAU); c.ellipse(NECK[0], NECK[1], NECK[2], NECK[3], 0, 0, TAU, true);
      c.fillStyle = gr; c.fill('evenodd');
      c.strokeStyle = 'rgba(110,146,178,.7)'; c.lineWidth = 4;
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.beginPath(); c.moveTo(NECK[0] + Math.cos(a) * NECK[2], NECK[1] + Math.sin(a) * NECK[3]); c.lineTo(RIM[0] + Math.cos(a) * (RIM[2] - 16), RIM[1] + Math.sin(a) * (RIM[3] - 16)); c.stroke(); }
      c.lineWidth = 10; c.strokeStyle = '#7f9fbd'; c.beginPath(); c.ellipse(NECK[0], NECK[1], NECK[2] + 4, NECK[3] + 4, 0, 0, TAU); c.stroke(); // its edge at his neck
      for (let i = 0; i < 7; i++) { // the lacing tabs that tie it to a collar
        const a = i / 7 * TAU + .3, tx = NECK[0] + Math.cos(a) * (NECK[2] + 20), ty = NECK[1] + Math.sin(a) * (NECK[3] + 20);
        c.save(); c.translate(tx, ty); c.rotate(a); c.fillStyle = '#eef4fa'; rr(c, -16, -12, 32, 24, 8); c.fill(); c.strokeStyle = '#1b2530'; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#5d7893'; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); c.restore();
      }
      c.restore();
    });
    const coneRim = () => SK.at(HX, HY, HR, HS, () => { // the rim, standing forward of his face: a plain plastic band
      const c = SK.ctx(); c.save();
      c.lineWidth = 22; c.strokeStyle = '#f2f7fc'; c.beginPath(); c.ellipse(RIM[0], RIM[1], RIM[2] - 10, RIM[3] - 10, 0, 0, TAU); c.stroke();
      c.lineWidth = 6; c.strokeStyle = '#1b2530'; c.beginPath(); c.ellipse(RIM[0], RIM[1], RIM[2] + 2, RIM[3] + 2, 0, 0, TAU); c.stroke();
      c.lineWidth = 4; c.strokeStyle = '#7f9fbd'; c.beginPath(); c.ellipse(RIM[0], RIM[1], RIM[2] - 22, RIM[3] - 22, 0, 0, TAU); c.stroke();
      c.restore();
    });
    SK.at(x, y, 0, s, () => {
      const c = SK.ctx();
      c.save(); c.beginPath(); c.rect(-2000, -2000, 4000, 2006); c.clip(); coneShell(); c.restore(); // the cone rests on the grass: nothing below it
      SK.at(20 * B, -66 * B, 0, [B, B * br], () => { // the round belly, under the body
        SK.wash(S.ellC(0, -60, 178, 122), col.fur, { seed: 7100 });
        SK.wash(S.ellC(6, -104, 122, 64), col.cream, { seed: 7101, dx: 0, dy: 0 });
        for (let i = 0; i < 4; i++) SK.ink(S.line(-160 + i * 20, -80 - i * 16, -128 + i * 24, -36 - i * 8, 3), { w: 7, col: col.stripe, seed: 7110 + i, dbl: false });
        for (let i = 0; i < 4; i++) SK.ink(S.line(160 - i * 20, -80 - i * 16, 128 - i * 24, -36 - i * 8, 3), { w: 7, col: col.stripe, seed: 7120 + i, dbl: false });
        SK.ink(S.ell(0, -60, 178, 122), { w: 5.5, seed: 7102 });
      });
      WR.pose('flop', 0, 0, 1, { coat: 'henry', face: 'bliss', blink: 1, kicking: .06, kick: 1.1, collar: false });
      c.save(); c.beginPath(); c.rect(-2000, -2000, 4000, 2006); c.clip(); coneRim(); c.restore();
    });
  }

  /* ================================================================ the scenes (screen space, over the map) */
  const night = (a = .42) => dim(a, '4,8,16');
  function carrier(x, y, s, a = 1) { // a Twoleg cat carrier: a plastic box with a grille door and a handle
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 96, 190, 22, 0, 0, TAU); c.fill();
    c.fillStyle = '#c9ced6'; rr(c, -170, -70, 340, 160, 28); c.fill(); c.lineWidth = 8; c.strokeStyle = '#1b2530'; c.stroke();
    c.fillStyle = '#9aa3b0'; rr(c, -170, 30, 340, 60, 20); c.fill(); c.stroke();
    c.fillStyle = '#e8ebf0'; rr(c, -60, -118, 120, 40, 18); c.fill(); c.stroke(); c.fillStyle = '#c9ced6'; c.fillRect(-34, -96, 68, 20);
    c.fillStyle = '#1b2530'; rr(c, 60, -46, 96, 112, 14); c.fill();
    c.strokeStyle = '#d7dbe2'; c.lineWidth = 6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(72 + i * 24, -40); c.lineTo(72 + i * 24, 60); c.stroke(); }
    c.fillStyle = '#1b2530'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-120 + i * 46, -18, 9, 0, TAU); c.fill(); }
    c.restore();
  }
  function zzz(x, y, t0, a = 1) {
    const c = g(); for (let k = 0; k < 3; k++) { const d = ((SK.T - t0) * .6 + k / 3) % 1; c.save(); c.globalAlpha *= a * (1 - d) * .95; c.font = `700 ${46 + d * 40}px "Caveat"`; c.fillStyle = '#fff3cf'; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = 'rgba(6,10,14,.8)'; const zx = x - d * 60 + Math.sin(d * 6) * 10, zy = y - d * 190; c.strokeText('z', zx, zy); c.fillText('z', zx, zy); c.restore(); }
  }
  function headline(rows) { // very large type on top: [[text, colour], ...] per row
    const c = g(); shade(0, 660, .92);
    caps('WARRIORS · INTO THE WILD', CX, 112, 44, { col: AMBER, ls: 7, wt: 600 });
    c.save(); c.textBaseline = 'middle'; c.textAlign = 'left'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 30;
    rows.forEach((parts, ri) => {
      c.font = '900 132px "Playfair Display"';
      const ws = parts.map(p => c.measureText(p[0]).width), tot = ws.reduce((a, b) => a + b, 0), kk = Math.min(1, 1000 / tot);
      c.save(); c.translate(CX, 250 + ri * 146); c.scale(kk, kk); let x = -tot / 2;
      parts.forEach((p, i) => { c.fillStyle = p[1]; c.fillText(p[0], x, 0); x += ws[i]; });
      c.restore();
    });
    c.restore();
  }
  function fencePost(x, top, a = 1) { // one post of his fence and its rail, from the forest side
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a;
    c.fillStyle = '#6b4a2f'; c.fillRect(x - 55, top + 10, 110, H - top); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + 40, top + 10, 15, H - top);
    c.fillStyle = '#8a6238'; c.fillRect(x - 75, top, 150, 26); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x - 75, top, 150, 5); c.restore();
  }

  // frame 0: the claim, over Rusty on his fence with his lit house behind; the forest that pulls him; her, who told him
  function hook(t) {
    if (t >= T.l1) return;
    const c = g(), cutA = T.adv - .15, cutB = T.ran - .15;
    if (t < cutA) {
      night(.36);
      const k = ramp(t, 0, cutA), top = 1110;
      glow(230, 700, 170, 'rgba(244,236,200,.8)', .55); c.save(); c.fillStyle = '#f4ecc8'; c.beginPath(); c.arc(230, 700, 50, 0, TAU); c.fill(); c.restore();
      house(810, 880, 2.3, 1, 1); glow(790, 890, 260, 'rgba(255,190,90,.9)', .35 + .08 * Math.sin(t * 4));
      fence(top + 60, 1);
      SK.at(CX - 110, top + 60, 0, 1.08 + .05 * k, () => R.sit({ face: 'neutral', perch: true, lx: -.75, ly: .05 }));
      headline([[['He ran from', CREAM]], [['the ', CREAM], ['Cutter', '#ff7a66']]]);
    } else if (t < cutB) { // the forest, green and close, pulling him
      night(.34);
      const d = ramp(t, cutA, cutB);
      glow(250, 900, 520, 'rgba(110,220,130,.85)', .45 + .1 * Math.sin(t * 5));
      ferns(0, 1);
      postAt(760, 1030, 1290);
      SK.at(760, 1030, 0, 1.0 + .06 * d, () => R.sit({ face: 'happy', perch: true, lx: -.95, ly: .1 }));
      c.save(); c.setLineDash([26, 18]); c.lineDashOffset = -t * 90; c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = GREEN; c.globalAlpha = ease(t, cutA, cutA + .3); c.beginPath(); c.moveTo(640, 900); c.quadraticCurveTo(420, 860, 160, 1000); c.stroke(); c.restore();
      chip('NOT FOR ADVENTURE', CX, CHIPY, cutA + .05, cutB - .05, { size: 58, col: GREEN });
    } else { // he ran from the Cutter: a Twoleg carrier on the grass, its door open; Rusty up on his fence, fur on end
      night(.4);
      const d = ramp(t, cutB, T.l1), door = ease(t, T.cutter0 - .2, T.cutter0 + .2);
      fenceRun(560, W + 30, 1000, 1260);
      glow(300, 1130, 330, 'rgba(255,70,50,.9)', .22 * door * (.8 + .2 * Math.sin(t * 7)));
      carrier(300, 1170, 1.45 + .08 * d, 1);
      SK.at(840, 1000, 0, .92, () => R.sit({ face: 'alarmed', perch: true, lx: -.9, ly: .3, earBack: .6 * door, puff: .6 * door }));
      chip('WHAT IS THE CUTTER?', CX, CHIPY, T.cutter0 - .2, T.l1 - .05, { size: 58, col: RED });
    }
  }

  // in the woods: he has just fought an apprentice; then Bluestar and Lionheart step out of the ferns
  function meeting(t) {
    if (t < T.l1 || t >= T.l2) return;
    const c = g(), stepped = t >= T.step - .35;
    night(.42); floor(CX, FY, 500, 'rgba(110,140,220,.5)');
    ferns(Math.max(ease(t, T.step - .5, T.step - .1) * (1 - ease(t, T.step + 1, T.step + 2)), ease(t, T.lionheart - .6, T.lionheart - .2) * (1 - ease(t, T.lionheart + .9, T.lionheart + 1.8))), 1); // behind the cats
    if (!stepped) { // after the fight: he sits, breathing hard, his fur still up; the fight, remembered, in a bubble
      const s = 1.2 + .06 * ramp(t, T.l1, T.step);
      SK.at(CX + 180, FY, 0, s, () => R.sit({ face: t < T.garden ? 'alarmed' : 'happy', lx: -.5, ly: -.2, tired: .35, puff: .5 * (1 - ramp(t, T.l1, T.garden + .5)) }));
      const p = E.back(ramp(t, T.l1 + .1, T.l1 + .45)) * (1 - ease(t, T.step - .6, T.step - .35)), bx = 265, by = 760, r = 220 * p;
      if (p > 0) {
        c.save(); c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fillStyle = '#12261b'; c.fill(); c.lineWidth = 12; c.strokeStyle = '#fff3cf'; c.stroke(); c.clip();
        const an = (t - T.l1) * 5.5, d = 70 * p;
        for (let i = 0; i < 6; i++) { const a2 = an * .7 + i; c.save(); c.globalAlpha = .45; c.fillStyle = '#9b8a6a'; c.beginPath(); c.arc(bx + Math.cos(a2) * 150 * p, by + 90 * p + Math.sin(a2 * 1.3) * 30, 30 * p, 0, TAU); c.fill(); c.restore(); }
        SK.at(bx + Math.cos(an) * d, by + Math.sin(an) * d * .6, Math.sin(an * 2) * .25, .62 * p, () => GP.head({ face: 'snarl', lx: -Math.cos(an), blink: false }));
        SK.at(bx - Math.cos(an) * d, by - Math.sin(an) * d * .6, -Math.sin(an * 2) * .25, .6 * p, () => R.head({ face: 'alarmed', lx: Math.cos(an), blink: false }));
        c.restore();
        c.save(); c.globalAlpha = p; c.fillStyle = '#fff3cf'; for (const [x, y, rr2] of [[500, 930, 20], [536, 986, 13]]) { c.beginPath(); c.arc(x, y, rr2, 0, TAU); c.fill(); } c.restore();
      }
      chip('HIS FIRST FIGHT: A CLAN CAT', CX, CHIPY, T.fought - .1, T.garden + .1, { size: 48, col: RED });
      chip('BEHIND HIS OWN GARDEN', CX, CHIPY, T.garden + .25, T.step - .5, { size: 52, col: GREEN });
    } else { // the two step out of the ferns, one from each side, and stop: four legs on the ground
      const bw = walkAt(t, T.step - .3, T.step + 1.3, -480, 105, .86, 'bluestar');
      const lw = walkAt(t, T.lionheart - .45, T.lionheart + 1.05, W + 500, 1005, .92, 'lionheart');
      const startled = ease(t, T.step - .3, T.step);
      SK.at(CX, FY, 0, .78, () => R.sit({ face: 'alarmed', lx: t < T.lionheart ? -.8 : .8, ly: -.3, earBack: .5 * startled, puff: .4 * startled * (1 - ramp(t, T.step + 1.5, T.step + 2.5)) }));
      SK.at(bw.x, FY, 0, .86, () => BL.walk({ dist: bw.dist, face: 'stern', lx: 1, ly: .2, blink: false }));
      if (t >= T.lionheart - .45) SK.at(lw.x, FY, 0, .92, () => LH.walk({ dist: lw.dist, flip: true, face: 'stern', lx: 1, ly: .2, blink: false }));
      tag('BLUESTAR', null, 185, 780, ease(t, T.bluestar - .1, T.bluestar + .2) * (1 - ease(t, T.l2 - .3, T.l2)));
      tag('LIONHEART', null, 905, 780, ease(t, T.lionheart + .1, T.lionheart + .4) * (1 - ease(t, T.l2 - .3, T.l2)));
      chip('OUT OF THE FERNS', CX, CHIPY, T.step - .2, T.lionheart + 1.2, { size: 56, col: AMBER });
    }
  }

  // Lionheart wants him sent home; Rusty says the wrong thing
  function sendHome(t) {
    if (t < T.l2 || t >= T.l3) return;
    const c = g(), wrongCut = t >= T.wrong - .25;
    night(.42);
    ferns(0, 1); // behind the cats
    if (!wrongCut) {
      floor(CX + 160, FY, 460, 'rgba(255,170,80,.45)');
      const s = 1.38 + .06 * ramp(t, T.l2, T.wrong);
      SK.at(760, FY, 0, s, () => LH.sit({ face: ramp(t, T.sent - .2, T.sent + .1) > .5 ? 'blaze' : 'stern', lx: -.8, ly: .35, talk: t > T.sent - .2 && t < T.home + .4 ? .25 + .55 * Math.abs(Math.sin(t * 13)) : 0, bristle: ease(t, T.sent - .2, T.sent + .2) * .6 }));
      SK.at(230, FY, 0, .8, () => R.sit({ face: 'worried', lx: .8, ly: -.5, up: .5, earBack: .45 }));
      const p = ease(t, T.home - .4, T.home + .2), hx = 220, hy = 680;
      house(hx, hy, 1.5, p);
      if (p > 0) { c.save(); c.globalAlpha = p; c.setLineDash([26, 18]); c.lineDashOffset = -t * 80; c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = '#ffd59a'; c.beginPath(); c.moveTo(230, FY - 440); c.quadraticCurveTo(140, 920, hx, hy + 96); c.stroke(); c.restore(); }
      chip('“SEND HIM HOME”', CX, CHIPY, T.sent - .35, T.wrong - .35, { size: 60, col: RED });
    } else { // "surely there's enough": mice all round him, in his head
      floor(CX, FY, 460, 'rgba(120,200,120,.45)');
      const s = 1.3 + .08 * ramp(t, T.wrong, T.l3);
      SK.at(CX, FY, 0, s, () => R.sit({ face: t > T.surely - .2 ? 'happy' : 'neutral', lx: Math.sin(t * 2.4) * .6, ly: -.3, talk: t > T.surely - .1 && t < T.around + .3 ? .2 + .5 * Math.abs(Math.sin(t * 14)) : 0 }));
      for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * .5, p = E.back(ramp(t, T.prey - .3 + i * .06, T.prey + i * .06)), x = CX + Math.cos(an) * 390, y = 820 + Math.sin(an) * 240; mouse(x, y, 2.6 * p, p, Math.cos(an) > 0 ? -1 : 1); }
      chip('THE WRONG THING TO SAY', CX, CHIPY, T.wrong - .2, T.l3 - .15, { size: 54, col: RED });
    }
  }

  // her eyes blaze: there is never enough
  function fury(t) {
    if (t < T.l3 || t >= T.scarceCut) return;
    const d = ramp(t, T.l3, T.scarceCut), s = 2.0 + .12 * d, shake = t > T.never ? Math.sin(t * 60) * 6 * (1 - ramp(t, T.never, T.never + .4)) : 0;
    dim(.5, '30,4,4');
    glow(CX, 760, 560, 'rgba(255,60,40,.9)', .35 + .2 * Math.sin(t * 9));
    SK.at(CX + shake, FY + 330, 0, s, () => BL.sit({ face: 'blaze', lx: 0, ly: .25, talk: t > T.never - .1 && t < T.enough + .35 ? .3 + .6 * Math.abs(Math.sin(t * 12)) : .15, blink: false, earBack: .4 }));
    const MICE = [[90, 640], [200, 820], [110, 1000], [230, 1150], [990, 640], [880, 820], [970, 1000], [850, 1150]]; // at the sides, clear of her face
    MICE.forEach(([x, y], i) => { if (t < T.never + i * .05) mouse(x, y, 2.2, 1, x < CX ? 1 : -1); puff(x, y, T.never + i * .05, 6, .8); });
    big('NEVER ENOUGH', T.never - .05, T.scarceCut, { size: 118, col: '#ff7a66', y: 470 });
  }

  // spring is late, prey is scarce; her Clan hunts to survive, Rusty for fun
  function scarce(t) {
    if (t < T.scarceCut || t >= T.l4) return;
    const c = g();
    if (t < T.splitCut) { // over ThunderClan's forest: the prey counted, then most of it gone
      dim(.18);
      for (let i = 0; i < 10; i++) {
        const x = 170 + (i % 5) * 185, y = 760 + Math.floor(i / 5) * 210, p = E.back(ramp(t, T.scarceCut + .05 + i * .05, T.scarceCut + .3 + i * .05)), gone = i >= 3 && t > T.scarce + (i - 3) * .08;
        if (!gone) { glow(x, y, 80, 'rgba(255,240,200,.8)', .3 * p); mouse(x + Math.sin(t * 3 + i) * 6, y, 2.6 * p, p, i % 2 ? 1 : -1); }
        else puff(x, y, T.scarce + (i - 3) * .08, 7, 1);
      }
      chip('SPRING IS LATE', CX, CHIPY, T.spring - .2, T.scarce - .2, { size: 60, col: ICE });
      chip('PREY IS SCARCE', CX, CHIPY, T.scarce - .05, T.splitCut - .05, { size: 60, col: RED });
    } else { // two lives side by side: a warrior with one mouse; a house cat with a full bowl, batting a mouse about
      night(.44);
      const fun = ease(t, T.rusty3 - .3, T.rusty3 + .1);
      c.save(); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(CX - 3, 600, 6, FY - 560); c.restore();
      floor(280, FY, 240, 'rgba(110,140,220,.45)'); floor(800, FY, 240, 'rgba(255,180,90,.5)');
      SK.at(270, FY, 0, .98, () => WR.pose('sit', 0, 0, 1, { coat: 'grey', face: 'worried', lx: .4, ly: .7, blink: false }));
      mouse(440, FY - 20, 2.4, 1, -1);
      bowl(960, FY - 10, 3.4, 1, 1);
      SK.at(760, FY, 0, .9, () => R.sit({ face: fun > .5 ? 'happy' : 'neutral', lx: fun > .5 ? -.7 : -.5, ly: .6, wave: fun * (.5 + .5 * Math.sin(t * 9)) }));
      if (fun > 0) { const d = t - T.rusty3; mouse(610 + Math.sin(d * 5) * 50, FY - 60 - Math.abs(Math.sin(d * 6)) * 150, 2.3, fun, Math.sin(d * 5) > 0 ? 1 : -1); }
      caps('THEY HUNT TO LIVE', 280, 640, 46, { col: ICE, wt: 700, ls: 4, a: ease(t, T.survive - .4, T.survive) });
      caps('HE HUNTS FOR FUN', 800, 640, 46, { col: AMBER, wt: 700, ls: 4, a: ease(t, T.fun - .35, T.fun) });
      chip('TWO KINDS OF HUNTER', CX, CHIPY, T.splitCut + .05, T.l4 - .1, { size: 54, col: GOLD });
    }
  }

  // a spoiled cat would argue; he thinks; he says sorry; what she was waiting for
  function sorry(t) {
    if (t < T.l4 || t >= T.l5) return;
    const c = g(), wait = t >= T.waiting - .25;
    night(.42); floor(CX, FY, 480, 'rgba(110,140,220,.5)');
    ferns(0, 1); // behind the cats
    if (!wait) {
      const arg = ease(t, T.spoiled - .2, T.spoiled + .1) * (1 - ease(t, T.thinks - .4, T.thinks - .1)), think = t >= T.thinks - .1 && t < T.sorry - .2, sad = t >= T.sorry - .25;
      const s = 1.35 + .1 * ramp(t, T.l4, T.waiting);
      if (arg > 0) { // what a spoiled cat would do: a ghost of him, hissing back, crossed out
        c.save(); c.globalAlpha = arg * .45; SK.at(CX - 260, FY, 0, 1.0, () => R.sit({ face: 'annoyed', lx: .6, talk: .6, earBack: .6, puff: .6, blink: false })); c.restore();
        if (t > T.argue - .1) cross(CX - 260, FY - 300, 110, T.argue - .05);
      }
      SK.at(CX + 170 * arg, FY, 0, s, () => R.sit({ face: sad ? 'sad' : think ? 'puzzled' : 'worried', lx: think ? .3 : 0, ly: sad ? .85 : think ? -.6 : -.2, earBack: sad ? .65 : .2, chin: think ? 1 : 0, tilt: think ? .08 : 0 }));
      if (think) for (let i = 0; i < 3; i++) { const p = E.back(ramp(t, T.thinks + i * .16, T.thinks + .2 + i * .16)); if (p > 0) { c.save(); c.fillStyle = '#fff3cf'; c.globalAlpha = .9; c.beginPath(); c.arc(CX + 200 + i * 60, 680 - i * 50, (12 + i * 6) * p, 0, TAU); c.fill(); c.restore(); } }
      chip('A SPOILED CAT WOULD ARGUE', CX, CHIPY, T.spoiled - .2, T.thinks - .3, { size: 50, col: RED });
      chip('HE THINKS…', CX, CHIPY, T.thinks - .15, T.sorry - .35, { size: 58, col: ICE });
      chip('“I’M SORRY”', CX, CHIPY, T.sorry - .2, T.waiting - .3, { size: 62, col: GOLD });
    } else { // her face softens; a look to Lionheart
      const s = ramp(t, T.waiting, T.l5);
      SK.at(235, FY, 0, 1.02 + .04 * s, () => BL.sit({ face: 'warm', lx: t < T.waiting + .7 ? .8 : .9, ly: .3, blink: false }));
      SK.at(CX + 10, FY, 0, .8, () => R.sit({ face: 'sad', lx: -.5, ly: .4, earBack: .4 }));
      SK.at(875, FY, 0, 1.02, () => LH.sit({ face: 'stern', lx: -.8, ly: .3 }));
      glow(235, FY - 420, 240, 'rgba(255,220,150,.9)', .35 * ease(t, T.waiting - .2, T.waiting + .3));
      chip('WHAT SHE WAS WAITING FOR', CX, CHIPY, T.waiting - .2, T.l5 - .1, { size: 52, col: GOLD });
    }
  }

  // she has often watched him on his fence; an offer no house cat ever gets
  function offer(t) {
    if (t < T.l5 || t >= T.l6) return;
    const c = g(), made = t >= T.offerCut;
    if (!made) { // from behind her, in the ferns: him on his fence post, far off, under the moon
      night(.5);
      const d = ramp(t, T.l5, T.offerCut), fy = 900;
      glow(870, 600, 160, 'rgba(244,236,200,.8)', .6); c.save(); c.fillStyle = '#f4ecc8'; c.beginPath(); c.arc(870, 600, 56, 0, TAU); c.fill(); c.restore();
      house(900, 760, 1.3, 1, 1);
      farFence(fy);
      SK.at(700, fy - 4, 0, .5 + .04 * d, () => R.sit({ face: 'neutral', perch: true, lx: -.6, ly: .1 }));
      glow(700, fy - 130, 160, 'rgba(255,170,80,.9)', .4);
      ferns(0, 1); // in front of the far fence, behind her
      SK.at(330 - 20 * d, FY + 180, 0, 1.25 + .08 * d, () => BL.back({ up: .25, turn: 0, tailSide: 1 }));
      const p = ease(t, T.watched - .3, T.watched + .3);
      if (p > 0) { c.save(); c.globalAlpha = p; c.setLineDash([22, 18]); c.lineDashOffset = -t * 60; c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = ICE; c.beginPath(); c.moveTo(340, 920); c.quadraticCurveTo(500, 800, 690, fy - 160); c.stroke(); c.restore(); }
      chip('SHE HAS BEEN WATCHING HIM', CX, CHIPY, T.watched - .25, T.offerCut - .1, { size: 50, col: ICE });
    } else { // "join ThunderClan"
      night(.4); floor(CX, FY, 480, 'rgba(255,180,90,.55)');
      const s = 1.2 + .06 * ramp(t, T.offerCut, T.l6);
      SK.at(CX - 120, FY + 40, 0, s, () => BL.sit({ face: 'warm', lx: .6, ly: .3, talk: t > T.join - .1 && t < T.l5end + .2 ? .2 + .45 * Math.abs(Math.sin(t * 12)) : 0, blink: false }));
      SK.at(900, FY + 40, 0, .95, () => R.sit({ face: 'alarmed', lx: -.7, ly: -.4, up: .5 }));
      if (t > T.join) for (let i = 0; i < 14; i++) { const u = ((t - T.join) * .8 + rnd(i)) % 1; c.save(); c.globalAlpha = (1 - u) * .8; c.fillStyle = [GOLD, AMBER, '#fff3cf'][i % 3]; c.beginPath(); c.arc(CX + (rnd(i + 3) - .5) * 900, 960 - u * 520, 6 + rnd(i) * 6, 0, TAU); c.fill(); c.restore(); }
      chip('NO HOUSE CAT EVER GETS THIS', CX, CHIPY, T.offerCut + .05, T.join - .2, { size: 50, col: GOLD });
      big('JOIN', T.join - .1, T.l6, { size: 140, col: GOLD, y: 430, glow: 'rgba(255,170,60,.9)' });
      big('THUNDERCLAN', T.join + .25, T.l6, { size: 104, col: AMBER, y: 555, glow: 'rgba(255,170,60,.9)' });
    }
  }

  // why a kittypet: Sunningrocks, lost to more cats; she needs warriors; no room for pride
  function whyKit(t) {
    if (t < T.l6 || t >= T.l7) return;
    const c = g(), atRocks = t >= T.sunning - .25 && t < T.proudCut;
    if (t < T.sunning - .25) { // the question
      night(.5); floor(CX, FY, 480, 'rgba(110,140,220,.5)');
    ferns(0, 1); // behind the cats
      SK.at(CX, FY, 0, 1.22, () => R.sit({ face: 'worried', lx: Math.sin(t * 3) * .7, ly: -.4 }));
      for (const [x, y, d] of [[180, 760, 0], [900, 700, .15], [250, 1020, .3], [860, 1000, .45]]) { const p = E.back(ramp(t, T.l6 + d, T.l6 + d + .25)); if (p > 0) { c.save(); c.translate(x, y - (t - T.l6) * 16); c.scale(p, p); c.font = '700 150px "Caveat"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 14; c.strokeStyle = 'rgba(6,10,14,.9)'; c.strokeText('?', 0, 0); c.fillStyle = CREAM; c.fillText('?', 0, 0); c.restore(); } }
      chip('WHY A KITTYPET?', CX, CHIPY, T.l6 - .1, T.sunning - .3, { size: 66, col: GOLD });
    } else if (atRocks) { // the map is the picture: Sunningrocks; RiverClan's many against ThunderClan's few
      dim(.1);
      const pin = E.back(ramp(t, T.sunning - .1, T.sunning + .25));
      glow(CX, 900, 420, 'rgba(120,180,255,.9)', .45 * pin);
      c.save(); c.globalAlpha = pin; c.font = '700 120px "Caveat"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 18; c.strokeStyle = '#0c1a22'; c.strokeText('Sunningrocks', CX, 610); c.fillStyle = '#fff3cf'; c.fillText('Sunningrocks', CX, 610); c.restore();
      // RiverClan came out of the river, which runs down the left of this shot: three still swimming, six climbing out onto
      // the bank, dripping; ThunderClan's few stand on the forest side, to the right
      const many = ['blackginger', 'silver', 'brown', 'dusk', 'silver', 'blackginger', 'brown', 'dusk', 'silver'], few = ['grey', 'cream', 'grey'];
      const RIVER = [[112, 1140], [92, 1015], [74, 895], [300, 1120], [360, 990], [270, 875], [455, 1060], [430, 915], [510, 1170]]; // the first three in the water
      many.forEach((coat, i) => {
        const p = E.back(ramp(t, T.lost + i * .1, T.lost + .25 + i * .1)); if (p <= 0) return;
        const [x, y0] = RIVER[i], swim = i < 3, y = y0 + Math.sin(t * 3 + i) * (swim ? 7 : 4);
        WR.pose('head', x, y, .5 * p, { coat, face: 'snarl', lx: .6, blink: false });
        if (swim) { // the water over his chin, and rings spreading from him
          c.save(); c.globalAlpha = .82 * p; c.fillStyle = '#3f8fa8'; c.beginPath(); c.ellipse(x, y + 42, 74, 20, 0, 0, TAU); c.fill(); c.restore();
          for (let k = 0; k < 2; k++) { const u = ((t - T.lost) * .8 + k * .5 + i * .3) % 1; c.save(); c.globalAlpha = (1 - u) * .8 * p; c.strokeStyle = '#d8f2fa'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y + 42, 62 + u * 36, 17 + u * 10, 0, 0, TAU); c.stroke(); c.restore(); }
        }
        for (let k = 0; k < 3; k++) { const u = ((t - T.lost) * 1.6 + k / 3 + i * .17) % 1; c.save(); c.globalAlpha = (1 - u) * .9 * p; c.fillStyle = '#bfe8f5'; c.beginPath(); c.ellipse(x - 30 + k * 30, y + 30 + u * 60, 5, 8, 0, 0, TAU); c.fill(); c.restore(); } // drips
      });
      few.forEach((coat, i) => { const p = E.back(ramp(t, T.lost + .15 + i * .15, T.lost + .4 + i * .15)); if (p <= 0) return; const x = [800, 950, 870][i], y = [930, 1010, 1120][i]; WR.pose('head', x, y + Math.sin(t * 2.6 + i) * 5, .5 * p, { coat, face: 'worried', lx: -.6, blink: false }); });
      caps('RIVERCLAN', 300, 770, 46, { col: ICE, wt: 700, ls: 5, a: ease(t, T.lost, T.lost + .3) });
      caps('THUNDERCLAN', 860, 830, 46, { col: AMBER, wt: 700, ls: 5, a: ease(t, T.lost + .2, T.lost + .5) });
      chip('REMEMBER SUNNINGROCKS', CX, CHIPY, T.sunning - .15, T.outnumbered - .4, { size: 54, col: ICE });
      chip('OUTNUMBERED', CX, CHIPY, T.outnumbered - .2, T.proudCut - .05, { size: 66, col: RED });
    } else { // back on her: she needs warriors, and cannot afford to be proud
      night(.44); floor(CX, FY, 480, 'rgba(110,140,220,.5)');
      const s = 1.5 + .08 * ramp(t, T.proudCut, T.l7);
      SK.at(CX, FY + 40, 0, s, () => BL.sit({ face: t < T.proud - .3 ? 'stern' : 'sad', lx: .2, ly: t < T.proud - .3 ? .3 : .8, blink: false, tilt: -.05 }));
      chip('SHE NEEDS WARRIORS', CX, CHIPY, T.proudCut + .05, T.proud - .35, { size: 58, col: AMBER });
      chip('NO ROOM FOR PRIDE', CX, CHIPY, T.proud - .25, T.l7 - .1, { size: 60, col: GOLD });
    }
  }

  // what staying would cost: the Cutter; you would be very different then
  function cost(t) {
    if (t < T.l7 || t >= T.l8) return;
    const d = ramp(t, T.l7, T.l8), cut = ease(t, T.cutter7 - .2, T.cutter7 + .2);
    night(.46 + .2 * cut); floor(CX, FY, 480, 'rgba(110,140,220,.5)');
    if (cut > 0) glow(CX, 700, 560, 'rgba(255,60,40,.9)', .22 * cut * (.8 + .2 * Math.sin(t * 7)));
    const quote = t > T.twolegs - .6 && t < T.l7end + .1;
    SK.at(300, FY, 0, 1.3 + .06 * d, () => BL.sit({ face: 'stern', lx: .8, ly: .45, lean: .25, talk: quote ? .2 + .4 * Math.abs(Math.sin(t * 12)) : 0, blink: false }));
    SK.at(820, FY, 0, .95, () => R.sit({ face: t > T.cutter7 ? 'alarmed' : 'worried', lx: -.8, ly: -.35, up: .4, earBack: .3 + .4 * cut, puff: .35 * ease(t, T.different - .3, T.different + .2) }));
    chip('WHAT STAYING WOULD COST', CX, CHIPY, T.l7 + .05, T.cutter7 - .4, { size: 54, col: RED });
    big('THE CUTTER', T.cutter7 - .12, T.different - .3, { size: 128, col: '#ff7a66', y: 560 });
    chip('“YOU WOULD BE VERY DIFFERENT”', CX, CHIPY, T.different - .3, T.l8 - .1, { size: 46, col: RED });
  }

  // the Cutter is the vet; the old tabby next door, who hardly leaves his garden now: Henry, hugely round, asleep on his
  // back in a vet's cone, held for the whole line. Nothing says a word about the cone.
  // the Cutter is the vet; the old tabby next door, who hardly leaves his garden now: Henry, hugely round, asleep on his
  // back in his leaf bed in a vet's cone, held for the whole line. Nothing says a word about the cone.
  function cutter(t) {
    if (t < T.l8 || t >= T.l9) return;
    const k = ramp(t, T.l8, T.l9), gy = 1248;
    dim(.1, '10,8,4');
    fenceRun(690, W + 30, 880, 1150);
    SK.at(905, 880, 0, .58, () => R.sit({ face: 'worried', perch: true, lx: -.9, ly: .7 }));
    floor(560, gy, 380, 'rgba(255,220,140,.5)');
    henry(585, gy, 1.28 + .06 * k, t);
    zzz(395, 1000, T.l8, 1);
    chip('THE CUTTER', CX, CHIPY, T.l8 - .05, T.vet - .2, { size: 62, col: RED });
    chip('THE CUTTER = THE VET', CX, CHIPY, T.vet - .15, T.seen - .25, { size: 60, col: ICE });
    chip('THE OLD TABBY NEXT DOOR', CX, CHIPY, T.seen - .1, T.leaves - .3, { size: 52, col: AMBER });
    chip('HARDLY LEAVES HIS GARDEN', CX, CHIPY, T.leaves - .15, T.l9 - .1, { size: 52, col: ICE });
  }

  // a paw in each world; until sunhigh
  function twoWorlds(t) {
    if (t < T.l9 || t >= T.l10) return;
    const c = g(), sunA = ease(t, T.sunhigh9 - .4, T.sunhigh9);
    c.save(); const gl = c.createLinearGradient(0, 0, CX, 0); gl.addColorStop(0, 'rgba(20,70,36,.75)'); gl.addColorStop(1, 'rgba(20,70,36,.25)'); c.fillStyle = gl; c.fillRect(0, 0, CX, H); c.restore();
    c.save(); const gr2 = c.createLinearGradient(CX, 0, W, 0); gr2.addColorStop(0, 'rgba(120,70,20,.3)'); gr2.addColorStop(1, 'rgba(120,70,20,.75)'); c.fillStyle = gr2; c.fillRect(CX, 0, CX, H); c.restore();
    house(850, 880, 1.7, 1, 1);
    postAt(CX, 1000, 1290);
    SK.at(CX, 996, 0, .82, () => R.sit({ face: t > T.world ? 'worried' : 'neutral', perch: true, lx: Math.sin(t * 1.6) * .9, ly: .2 }));
    caps('THE WILD', 250, 560, 60, { col: GREEN, wt: 700, ls: 7, a: ease(t, T.l9 + .1, T.l9 + .4) });
    caps('HOME', 850, 560, 60, { col: AMBER, wt: 700, ls: 7, a: ease(t, T.l9 + .25, T.l9 + .55) });
    pawPrint(250, 800, 4.2, GREEN, E.back(ramp(t, T.paw - .3, T.paw)), -.2);
    pawPrint(850, 1130, 4.2, AMBER, E.back(ramp(t, T.paw - .1, T.paw + .2)), .2);
    if (t > T.world) { cross(250, 800, 80, T.world); cross(850, 1130, 80, T.world + .12); }
    if (sunA > 0) { const u = ease(t, T.sunhigh9 - .4, T.l10 - .2, E.out), an = Math.PI * (1 - .5 * u); sun(CX + Math.cos(an) * 400, 1020 - Math.sin(an) * 420, 60, sunA); }
    chip('A PAW IN EACH WORLD?', CX, CHIPY, T.l9 - .05, T.world + .35, { size: 56, col: GOLD });
    chip('UNTIL SUNHIGH', CX, CHIPY, T.sunhigh9 - .3, T.l10 - .1, { size: 62, col: GOLD });
  }

  // the dream comes back as he sleeps; and now yellow eyes watch him from the trees
  function dreamBubble(t, bx, cy, rx, ry, p, eyesA) {
    if (p <= 0) return; const c = g(), k = rx / 455;
    c.save(); c.beginPath(); c.ellipse(bx, cy, rx * p, ry * p, 0, 0, TAU); c.fillStyle = '#16233c'; c.fill(); c.lineWidth = 14 * k; c.strokeStyle = '#fff3cf'; c.stroke(); c.clip();
    c.translate(bx, cy); c.scale(k, k);
    c.fillStyle = '#f4ecc8'; c.beginPath(); c.arc(250, -130, 52, 0, TAU); c.fill(); glow(250, -130, 190, 'rgba(244,236,200,.8)', .5);
    c.fillStyle = '#0d1a14'; for (let i = 0; i < 9; i++) { const x = -460 + i * 118, hh = 150 + rnd(i) * 150; c.beginPath(); c.moveTo(x - 70, 190); c.lineTo(x, 190 - hh); c.lineTo(x + 70, 190); c.closePath(); c.fill(); }
    if (eyesA > 0) eyes([[-380, 60], [-250, 100], [-120, 40], [40, 80], [170, 20], [330, 90], [-310, -20], [110, -40]], T.yellow, eyesA, 1.4);
    c.fillStyle = '#1d3526'; c.fillRect(-460, 150, 920, 200);
    const creep = ((t - T.l10) * 34) % 330, rx0 = -250 + creep, gy = 168;
    noCollar(() => SK.at(rx0, gy, 0, .74, () => R.walk({ crouch: .55, dist: creep / .74, face: 'happy', lx: .8 })));
    mouse(300 + Math.sin(t * 3) * 6, gy - 22, 2.5, 1, -1);
    c.restore();
  }
  function dream(t) {
    if (t < T.l10 || t >= T.l11) return;
    const c = g(), k = ramp(t, T.l10, T.l11), by = 1262, s = 1.5 * (1 + .04 * k), x0 = CX - 10;
    dim(.5, '14,8,8'); floor(CX, by, 470, 'rgba(255,170,90,.5)');
    c.save(); c.fillStyle = '#7c3b34'; c.beginPath(); c.ellipse(CX, by - 6, 470, 74, 0, 0, TAU); c.fill(); c.fillStyle = '#a65a48'; c.beginPath(); c.ellipse(CX, by - 26, 430, 56, 0, 0, TAU); c.fill(); c.restore();
    SK.at(x0, by - 24, 0, s, () => R.curl({ twitch: .5 + .5 * Math.sin(t * 5) }));
    neckBell(x0 + 52 * s, by - 24 - 62 * s, s * .82, 1.15, .5 + Math.sin(t * 2.4) * .1);
    c.save(); c.fillStyle = '#7c3b34'; c.beginPath(); c.ellipse(CX, by + 22, 470, 46, 0, 0, Math.PI); c.fill(); c.restore();
    const a = ease(t, T.l10 + .1, T.dream + .1);
    [[CX + 300, 1010, 20], [CX + 250, 955, 30]].forEach(([x, y, r2], i) => { const p = E.back(clamp(a * 3 - i)); if (p > 0) { c.save(); c.fillStyle = '#fff3cf'; c.globalAlpha = .93; c.beginPath(); c.arc(x, y - Math.sin(t * 2 + i) * 4, r2 * p, 0, TAU); c.fill(); c.restore(); } });
    dreamBubble(t, CX - 10, 720, 470, 270, E.back(clamp(a * 3 - 2)), ease(t, T.yellow - .2, T.yellow + .3));
    chip('THE DREAM AGAIN', CX, CHIPY - 60, T.dream - .2, T.yellow - .35, { size: 56, col: ICE });
    chip('NOW THE CLAN IS IN IT', CX, CHIPY - 60, T.yellow - .2, T.l11 - .1, { size: 54, col: GOLD });
  }

  // morning: Smudge begs him to stay; his reason, in his own words
  // morning: the two of them up on his fence, by the stepping stones; Smudge begs him to stay; his reason, in his own words
  function goodbye(t) {
    if (t < T.l11 || t >= T.nosesCut) return;
    const c = g(), k = ramp(t, T.l11, T.nosesCut), top = 1040;
    dim(.1, '10,8,4');
    fenceRun(40, W - 40, top, 1290);
    SK.at(270, top, 0, .96 + .03 * k, () => R.sit({ face: t > T.tells ? (t > T.same - .5 ? 'sad' : 'worried') : 'neutral', perch: true, lx: .75, ly: -.1, talk: t > T.stay2 - .4 && t < T.l11end + .1 ? .2 + .45 * Math.abs(Math.sin(t * 13)) : 0 }));
    SK.at(830, top, 0, .96 + .03 * k, () => SM.sit({ face: t > T.tells ? 'sad' : 'worried', perch: true, lx: -.75, ly: .1, talk: t > T.begs - .1 && t < T.tells - .2 ? .2 + .5 * Math.abs(Math.sin(t * 13)) : 0 }));
    // the Cutter, in his head: a carrier in a thought bubble between them
    const th = E.back(ramp(t, T.cutter11 - .3, T.cutter11)) * (1 - ease(t, T.l11end, T.l11end + .3));
    if (th > 0) { c.save(); c.globalAlpha = th; c.fillStyle = '#fff3cf'; for (const [x, y, r2] of [[430, 724, 10], [452, 694, 14]]) { c.beginPath(); c.arc(x, y, r2, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(CX, 610, 106 * th, 70 * th, 0, 0, TAU); c.fill(); c.restore(); carrier(CX, 616, .38 * th, th); }
    chip('“PLEASE DON’T GO”', CX, CHIPY, T.begs - .2, T.tells - .25, { size: 60, col: ICE });
    chip('HIS REASON', CX, CHIPY, T.tells - .15, T.same - .6, { size: 60, col: GOLD });
    chip('“I WON’T BE THE SAME”', CX, CHIPY, T.same - .5, T.nosesCut - .1, { size: 56, col: RED });
  }

  // they touch noses, one last time: side-on, close; their noses meet, their heads do not (henry.js sheet, gap 0)
  function noses(t) {
    if (t < T.nosesCut || t >= T.jumpCut) return;
    const d = ramp(t, T.nosesCut, T.jumpCut), lean = ease(t, T.touch - .1, T.touch + .3) * (1 - ease(t, T.last + .4, T.last + .9));
    dim(.18, '10,8,4');
    floor(CX, FY + 60, 540, 'rgba(255,200,170,.6)');
    glow(CX, FY - 380, 260, 'rgba(255,170,190,.9)', .5 * lean);
    const s = 1.06 + .04 * d, gap = 46 * (1 - lean);
    rustySide(CX - 305 * s - gap, FY + 60, s, { dist: 0, face: 'sad', lx: 1, ly: .2, swing: 0 });
    SK.at(CX + 322 * s + gap, FY + 60, 0, s, () => SM.walk({ dist: 0, flip: true, face: 'sad', lx: 1, ly: .2, blink: false }));
    hearts(CX, FY - 470, T.touch + .1, 4);
    chip('ONE LAST TIME', CX, CHIPY, T.nosesCut + .05, T.jumpCut - .1, { size: 60, col: '#ff9fb2' });
  }

  // at sunhigh, he jumps down from his fence for good
  // at sunhigh he jumps down from his fence for good: the fence stands in the grass at the wood's edge; he lands on the
  // map's own ground in front of it and walks slowly into the trees, still in view for "for good"
  function jump(t) {
    if (t < T.jumpCut || t >= T.l13) return;
    const c = g(), top = 900, base = 1170, gy = 1292, lp = ramp(t, T.leap, T.leap + .55), land = T.leap + .55;
    dim(.08, '10,8,4');
    sun(CX + 250, 640, 56, 1);
    fenceRun(0, W + 30, top, base);
    floor(430, gy, 300, 'rgba(255,220,140,.4)');
    if (t < T.leap) SK.at(760, top - 4, 0, .9, () => R.sit({ face: 'neutral', perch: true, lx: -.9, ly: .3 }));
    else if (t < land) { // the leap: an arc from the rail down to the grass
      const x = lerp(760, 560, lp), y = lerp(top - 120, gy, lp) - Math.sin(lp * Math.PI) * 160;
      const ph = .06 + .12 * lp, ext = .5 + .5 * Math.cos(ph * TAU), bob = (26 * (1 - ext) - 30 * ext) * 1.25; // a stretched gallop: forelegs reaching, hind legs pushing off, all four showing (leap.js)
      SK.at(x, y, .28 - .8 * lp, [-.9, .9], () => { noCollar(() => R.walk({ run: 1, phase: ph, face: 'happy', lx: 1, blink: false })); SK.at(0, bob, .07 * Math.sin(ph * TAU), 1, () => sideCollar(0, .4)); }); // nose up as he springs, nose down as he drops (he faces left)
    } else { // he lands and walks into the trees
      const ww = walkAt(t, land, T.l13 + .6, 560, 250, .9, 'rusty', E.lin);
      rustySide(ww.x, gy, .9, { flip: true, dist: ww.dist, face: 'happy', lx: 1 });
      if (t < land + .4) { const d = t - land; for (let i = 0; i < 5; i++) { c.save(); c.globalAlpha = (1 - d / .4) * .5; c.fillStyle = '#9b8a6a'; c.beginPath(); c.arc(560 + (i - 2) * 50, gy + 10 - d * 60, 18 + d * 30, 0, TAU); c.fill(); c.restore(); } }
    }
    chip('SUNHIGH', CX, CHIPY, T.jumpCut + .05, T.jumps - .3, { size: 62, col: GOLD });
    chip('FOR GOOD', CX, CHIPY, T.good - .3, T.l13 - .1, { size: 66, col: AMBER });
  }

  // chapter 10: at the edge of the forest he does not know his best friend's smell
  function chapter10(t) {
    if (t < T.l13 || t >= T.l14) return;
    const c = g(), gy = FY + 10, card = 1 - ease(t, T.meet - .35, T.meet - .05);
    dim(.2, '10,8,4');
    floor(CX, gy, 500, 'rgba(255,220,140,.5)');
    // the fallen tree Smudge cowers by
    c.save(); c.fillStyle = '#5d4027'; rr(c, 560, gy - 110, 620, 110, 50); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2a1c10'; c.stroke(); c.fillStyle = '#7a5636'; c.beginPath(); c.ellipse(570, gy - 55, 30, 52, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
    // Smudge: softer, rounder, trembling
    const trem = Math.sin(t * 38) * 2.5 * (1 - ease(t, T.cutter13, T.cutter13 + .6));
    SK.at(800 + trem, gy, 0, [1.08 * 1.22, 1.08], () => SM.sit({ face: t > T.cutter13 ? 'neutral' : 'alarmed', lx: -.8, ly: -.1, earBack: .5 * (1 - ramp(t, T.cutter13, T.cutter13 + .5)) }));
    // Firepaw (no collar now): creeps in low, stops with all four paws down, and sniffs
    const ww = walkAt(t, T.l13 + .2, T.sniff, -380, 300, .98, 'rusty'), cr = .45 * (1 - ease(t, T.cutter13 - .2, T.cutter13 + .3));
    SK.at(ww.x, gy, 0, .98, () => noCollar(() => R.walk({ dist: ww.dist, crouch: cr, face: t > T.cutter13 ? 'sad' : t > T.smell - .3 ? 'puzzled' : 'neutral', lx: 1, ly: .2, blink: false })));
    if (t > T.sniff) { // the scent: wisps from Smudge to his nose, and a question
      for (let i = 0; i < 4; i++) { const u = ((t - T.sniff) * .9 + i / 4) % 1; c.save(); c.globalAlpha = (1 - u) * .8 * (1 - ease(t, T.cutter13 + .2, T.cutter13 + .6)); c.strokeStyle = '#e8f2d8'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); const x0 = 700 - u * 110, y0 = gy - 300 + Math.sin(u * 8 + i) * 16; c.moveTo(x0, y0); c.quadraticCurveTo(x0 - 30, y0 - 24, x0 - 60, y0 + 4); c.stroke(); c.restore(); }
      const q = E.back(ramp(t, T.smell - .2, T.smell + .1)) * (1 - ease(t, T.cutter13 - .1, T.cutter13 + .2));
      if (q > 0) { c.save(); c.translate(430, 760); c.scale(q, q); c.font = '700 190px "Caveat"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 16; c.strokeStyle = 'rgba(6,10,14,.9)'; c.strokeText('?', 0, 0); c.fillStyle = CREAM; c.fillText('?', 0, 0); c.restore(); }
    }
    chip('THEY MEET AGAIN', CX, CHIPY, T.meet - .2, T.smell - .6, { size: 60, col: GOLD });
    chip('HE DOESN’T KNOW HIS SMELL', CX, CHIPY, T.smell - .45, T.cutter13 - .3, { size: 50, col: ICE });
    chip('SMUDGE HAS BEEN TO THE CUTTER', CX, CHIPY, T.cutter13 - .2, T.l14 - .1, { size: 46, col: RED });
    if (card > 0) { // the card: CHAPTER 10
      dim(.55 * card);
      big('CHAPTER', T.l13, T.meet - .05, { size: 110, col: CREAM, y: 700 });
      big('10', T.l13 + .1, T.meet - .05, { size: 300, col: GOLD, y: 930 });
    }
  }

  // next, and the ask
  function outro(t) {
    if (t < T.l14) return;
    const c = g(), S0 = T.sub - .25;
    dim(.66);
    if (t < S0) {
      caps('NEXT', CX, 470, 60, { col: AMBER, ls: 12, wt: 700 });
      const row = (str, y, col, t0, size = 100) => { const p = E.out(ramp(t, t0, t0 + .25)); if (p <= 0) return; c.save(); c.globalAlpha = p; c.translate(CX, y + (1 - p) * 40); c.font = `900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 30; c.fillStyle = col; c.fillText(str, 0, 0); c.restore(); };
      row('The ThunderClan camp', 600, CREAM, T.l14 + .4, 88); row('Nobody wants him', 730, RED, T.nobody - .2, 92);
      ['grey', 'cream', 'dusk', 'brown', 'silver'].forEach((coat, i) => { const p = E.back(ramp(t, T.nobody - .1 + i * .08, T.nobody + .2 + i * .08)); if (p <= 0) return; const x = 140 + i * 200, y = 990 + (i % 2) * 40; WR.pose('head', x, y + Math.sin(t * 2.2 + i) * 6, .62 * p, { coat, face: i % 2 ? 'cocky' : 'annoyed', lx: (CX - x) / 500, ly: .6, blink: false }); });
      SK.at(CX, FY + 10, 0, .58, () => R.sit({ face: 'worried', lx: Math.sin(t * 3) * .8, ly: -.3, earBack: .5 })); // he walks into the camp still wearing his collar
      return;
    }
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

  /* ---------------------------------------------------------------- the place on top, and Rusty's tests under it */
  function strap(t) {
    const a = ease(t, T.adv - .15, T.adv + .15, E.out) * (1 - ease(t, T.l14 - .2, T.l14 + .1)); if (a <= 0) return;
    const c = g(), y = 118 - (1 - a) * 30;
    c.save(); c.globalAlpha = a; shade(0, 330, .8); c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, CX - 440, y - 50, 880, 100, 16); c.fill(); c.fillStyle = AMBER; c.fillRect(CX - 440, y - 50, 9, 100); c.restore();
    caps('INTO THE WILD MAP · TWOLEGPLACE', CX + 4, y + 2, 44, { a, col: '#fff7e6', wt: 700, ls: 4 });
  }
  const TESTS = [[-1, 'FOUGHT BACK'], [T.sorryTick, 'SAID SORRY'], [Infinity, 'KEPT UP'], [Infinity, 'STOOD HIS GROUND']];
  function tally(t) {
    const a = ease(t, T.l1 - .1, T.l1 + .2) * (1 - ease(t, T.l6 - .3, T.l6)); if (a <= 0) return;
    const c = g(), x = W - 36, y = 236;
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(6,13,18,.86)'; rr(c, x - 460, y - 50, 460, 150, 16); c.fill(); c.fillStyle = AMBER; c.fillRect(x - 7, y - 50, 7, 150); c.restore();
    caps('RUSTY’S TESTS', x - 24, y - 8, 44, { align: 'right', col: AMBER, a, ls: 4, wt: 700 });
    let last = null, lastT = -1;
    TESTS.forEach(([tt, label], i) => {
      const on = t >= tt, p = on ? (tt < 0 ? 1 : E.back(ramp(t, tt, tt + .35))) : 0, px = x - 420 + i * 44, py = y + 56;
      pawPrint(px, py, on ? .95 + .3 * p : .95, on ? AMBER : 'rgba(255,243,226,.26)', a);
      if (on && tt >= 0 && t < tt + .6) glow(px, py, 90, 'rgba(255,190,80,.9)', a * (1 - ramp(t, tt, tt + .6)));
      if (on) { last = label; lastT = tt; }
    });
    if (last) caps(last, x - 24, y + 58, 44, { align: 'right', col: '#fff7e6', a: a * (lastT < 0 ? 1 : E.out(ramp(t, lastT, lastT + .3))), wt: 700, ls: 2 });
  }

  function overlay(t) {
    hook(t); meeting(t); sendHome(t); fury(t); scarce(t); sorry(t); offer(t); whyKit(t); cost(t); cutter(t); twoWorlds(t); dream(t); goodbye(t); noses(t); jump(t); chapter10(t); outro(t);
    strap(t); tally(t);
    for (const tc of [T.adv - .15, T.ran - .15, T.l1, T.step - .35, T.l2, T.wrong - .25, T.l3, T.scarceCut, T.splitCut, T.l4, T.waiting - .25, T.l5, T.offerCut, T.l6, T.sunning - .25, T.proudCut, T.l7, T.l8, T.l9, T.l10, T.l11, T.nosesCut, T.jumpCut, T.l13, T.meet - .35, T.l14, T.sub - .25]) flash(tc);
  }

  SK.film({
    duration: DUR, camera, speedLines: false, fadeOut: .5, overlay,
    draw(t) { SK.image('map', MW / 2, MH / 2, MW, MH); grade(t); },
  });
})();
