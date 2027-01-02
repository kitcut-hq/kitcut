/* Warriors: Into the Wild, told by the map -- vertical Short 5 of the map films (place 2, part 3 of 3):
   "A fight, a new name, and a death". Rusty's first hour in ThunderClan: the run to the camp (one more test),
   the camp hidden in its ravine, Bluestar's announcement from the Highrock, Longtail's jeer, the fight and the
   snapped collar left in Longtail's mouth, why it matters, StarClan's sign, the shaft of sunlight and the new
   name, the prophecy behind it; then Ravenpaw staggers in alone and bleeding, Graypaw asks where Tigerclaw is,
   Ravenpaw's three words, and Tigerclaw walks in through the gorse carrying Redtail's body. The next Short, the ask.

   Planted, never spoken (the owner's comment trigger, 2027-01-01): while Bluestar announces the outsider and
   Longtail jeers, RiverClan's deputy Oakheart sits calmly among the ThunderClan cats below the Highrock. He is
   gone before Ravenpaw's news.

   The illustrated territory map (images/map.jpg, 4417 x 2475) is the backdrop, always travelling (the route of
   the run, then the camp, then Sunningrocks). In front of it, the series' own cats, large, on four legs. One
   narrator; his words are burned in by the captions module (the band at about y 1330-1530 is its own). The
   headline is frame 0; the strap stays on top with Rusty's four tests counted under it. Every cue hangs on a
   spoken word (the T table is the only place the words are named); every frame is a pure function of t.
   Nothing to read sits in the bottom fifth. */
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
  const R = SK.cast.rusty, BL = SK.cast.bluestar, LH = SK.cast.lionheart, WR = SK.cast.warrior, TC = SK.cast.tigerclaw, SP = SK.cast.spottedleaf, GP = SK.cast.graypaw, OH = SK.cast.oakheart;
  Object.assign(WR.COATS, { // Whitestorm, Longtail (a pale tabby, dark stripes), Ravenpaw (black)
    white: { fur: '#e9ecef', furLt: '#ffffff', shade: '#c4cad3', shadeDk: '#8e96a2', cream: '#ffffff', stripe: '#d4d9df', earIn: '#efb7bc', eye: '#e8c040', eyeDk: '#a88418', nose: '#d99aa0', brow: '#b9bfc8' },
    paletabby: { fur: '#d6c9a6', furLt: '#ebe2c6', shade: '#b4a37c', shadeDk: '#857450', cream: '#f1e9d4', stripe: '#262019', earIn: '#e6b2a8', eye: '#e0c25a', eyeDk: '#9a8020', nose: '#b98474', brow: '#2c251c' },
    raven: { fur: '#1d1d23', furLt: '#2e2e37', shade: '#121216', shadeDk: '#060608', cream: '#26262e', stripe: '#1d1d23', earIn: '#86656c', eye: '#f2c443', eyeDk: '#a88018', nose: '#0a0a0c', brow: '#050506' }, // jet black (the book)
    redtail: { fur: '#a8461c', furLt: '#c25a28', shade: '#70290e', shadeDk: '#3c1406', cream: '#d8b08a', stripe: '#5c1e08', earIn: '#c88878', eye: '#e0b030', eyeDk: '#a07010', nose: '#3a1a10', brow: '#3a1808' }, // Redtail: fox-red, nothing like Tigerclaw's dark brown
  });
  // Oakheart is Short 1's (cast/oakheart.js copied from ../s1-battle: his bracken coat), with RiverClan's blue light under him
  const RVC = '#58b9f0';
  const CHIPY = 380, GOLD = '#f1c24b', BLUE = '#3f72b5', CREAM = '#fff3e2', AMBER = '#ffb347', RED = '#ff6a5a';
  const FY = 1236; // the ground every cat stands on (the captions' band starts under it)

  /* ---------------------------------------------------------------- the words on screen (one place) */
  const TXT = {
    kicker: 'WARRIORS · INTO THE WILD MAP',
    head: [['A FIGHT.', '#ff8a6a'], ['A NAME.', GOLD], ['A DEATH.', '#ff5a4a']],
    strap: 'THUNDERCLAN CAMP',
  };

  /* ---------------------------------------------------------------- the clock, on the narrator's words */
  const L = (i) => SK.line(i) || { start: 0, end: 0 };
  const w = (li, word, n = 0) => SK.w(li, word, L(li).start, 's', n);
  const T = {
    hFight: w(0, 'fight'), hName: w(0, 'name'), hDead: w(0, 'deputy'),
    meet: L(1).start, lion: w(1, 'lionheart'), white: w(1, 'whitestorm'), slow: w(1, 'slow'), test: w(1, 'test'),
    fallen: w(2, 'fallen'), pines: w(2, 'pines'), ruts: w(2, 'ruts'), eater: w(2, 'tree'), foul: w(2, 'foul'), never: w(2, 'never'), wades: w(2, 'wades'),
    ravine: L(3).start, ravineW: w(3, 'ravine'), gorse: w(3, 'gorse'), from: w(3, 'from'), tells: w(3, 'tells'), outsider: w(3, 'outsider'),
    hates: L(4).start, long: w(4, 'longtail'), once: w(4, 'once'), always: w(4, 'always'), hungry: w(4, 'hungry'),
    leaps: w(5, 'leaps'), roll: w(5, 'roll'), bites: w(5, 'bites'), pulls: w(5, 'pulls'), breathe: w(5, 'breathe'),
    throws: L(6).start, weight: w(6, 'weight'), snap: w(6, 'snap'), holding: w(6, 'holding'),
    why: L(7).start, mark: w(7, 'mark'), choke: w(7, 'choke'), free: w(7, 'free'),
    clever: L(8).start, sign: w(8, 'sign'), argues: w(8, 'argues'),
    shaft: w(9, 'shaft'), blazes: w(9, 'blazes'), named: w(9, 'firepaw'), fire2: w(9, 'fire', 1), flash: w(9, 'flash'), weKnow: w(9, 'know'), proph: w(9, 'fire', 2),
    calling: L(10).start, staggers: w(10, 'staggers'), bleeding: w(10, 'bleeding'), raven: w(10, 'ravenpaw'), gray: w(10, 'graypaws'), whyAlone: w(10, 'why'), where: w(10, 'wheres'),
    climbs: w(11, 'climbs'), three: w(11, 'three'), deadW: [w(11, 'redtail'), w(11, 'is'), w(11, 'dead')], deadEnd: L(11).end,
    tiger: L(12).start, carrying: w(12, 'carrying'), body: w(12, 'body'), already: w(12, 'already'), story: w(12, 'story'),
    next: L(13).start, sunning: w(13, 'sunningrocks'), sub: w(13, 'subscribe'), end: L(13).end,
  };
  // the shots, and the moments that follow from the words
  T.run = T.slow - .15;              // the cut to the gallop
  T.water = T.foul - .45;            // the cut to the flooded rut
  T.down = T.ravine - .05;           // down into the ravine
  T.wall = T.gorse - .35;            // the gorse
  T.camp = T.from - .15;             // through the gorse, into the camp: the Highrock
  T.name = T.shaft - .35;            // the shaft of sunlight
  T.close = T.blazes - .2;           // closer: he sits, blazing
  T.eyes = T.fire2 - .1;             // Bluestar, close
  T.sky = T.weKnow + .2;             // the prophecy's sky
  T.rav = T.calling - .05;
  T.tig = T.tiger - .1;              // Tigerclaw through the gorse
  T.test3 = T.wades + 1.5; T.test4 = T.snap + .9;
  const DUR = T.end + 1.5;

  /* ---------------------------------------------------------------- the map behind, always travelling */
  const cz = (x, y, z) => {
    const hw = (W / 2 + 14) / z, hh = (H / 2 + 12) / z;
    return [clamp((x - hw) / (MW - 2 * hw)) * (MW - 2 * hw) + hw, clamp((y - hh) / (MH - 2 * hh)) * (MH - 2 * hh) + hh, z];
  };
  const K = (t, x, y, z, e) => [t, cz(x, y, Math.max(z, .8)), e];
  const CAMP = [2420, 1460], ENTRY = [2528, 1500], MEET = [3470, 1420], SUNNING = [1720, 760];
  const ROUTE = [[3500, 1418], [3390, 1478], [3270, 1560], [3160, 1640], [3040, 1700], [2920, 1665], [2790, 1590], [2690, 1520], [2620, 1480], [2575, 1500], ENTRY];
  const RL = [0]; for (let i = 1; i < ROUTE.length; i++) RL.push(RL[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
  const along = (u) => { const d = clamp(u) * RL[RL.length - 1]; for (let i = 1; i < ROUTE.length; i++) if (d <= RL[i]) { const k = (d - RL[i - 1]) / (RL[i] - RL[i - 1]); return [lerp(ROUTE[i - 1][0], ROUTE[i][0], k), lerp(ROUTE[i - 1][1], ROUTE[i][1], k)]; } return ROUTE[ROUTE.length - 1]; };
  // the run: the camera travels west over the painted woods (through the painted pines, to the painted sawmill by the
  // Thunderpath), close in; the cats trot on that ground, their strides tied to how fast it goes by (runX)
  const RUNZ = 2.8, RP = [[3900, 1450], [3650, 1500], [3400, 1550], [3150, 1600], [2870, 1640]];
  const RPL = [0]; for (let i = 1; i < RP.length; i++) RPL.push(RPL[i - 1] + Math.hypot(RP[i][0] - RP[i - 1][0], RP[i][1] - RP[i - 1][1]));
  const runAt = (d) => { for (let i = 1; i < RP.length; i++) if (d <= RPL[i]) { const k = (d - RPL[i - 1]) / (RPL[i] - RPL[i - 1]); return [lerp(RP[i - 1][0], RP[i][0], k), lerp(RP[i - 1][1], RP[i][1], k)]; } return RP[RP.length - 1]; };
  const runD = (t) => RPL[RPL.length - 1] * clamp((t - T.run) / (T.foul - .45 - T.run));   // map px travelled
  const runKeys = []; for (let k = 0; k <= 8; k++) { const t = lerp(T.run, T.foul - .45, k / 8), p = runAt(runD(t)); runKeys.push(K(t, p[0], p[1], RUNZ, E.lin)); }
  const camera = SK.camera([
    K(0, 2440, 1440, 1.6), K(T.meet - .02, 2425, 1452, 1.9, E.lin),                        // the camp: the headline
    K(T.meet, MEET[0] + 60, MEET[1] - 30, 1.7), K(T.run - .02, MEET[0] + 20, MEET[1] - 10, 1.95, E.lin), // the forest edge
    ...runKeys,                                                                              // west over the painted woods
    K(T.foul - .43, 2712, 1462, RUNZ - .08), K(T.ravine - .07, 2690, 1458, RUNZ + .06, E.lin),  // the flooded rut, down on the painted forest floor (open ground, a dirt path)
    K(T.ravine - .05, 2520, 1420, 1.55), K(T.camp - .02, 2470, 1440, 2.35, E.inOut),           // the painted camp hollow, pushed in on
    K(T.camp, 2470, 1430, 2.1), K(T.leaps - .14, 2430, 1445, 2.45, E.lin),                  // the Highrock, the Clan
    K(T.leaps - .12, 2390, 1478, 2.5), K(T.why - .02, 2370, 1484, 2.8, E.lin),              // the fight
    K(T.why, 2345, 1490, 2.9), K(T.clever - .02, 2352, 1488, 3.1, E.lin),                   // why it matters
    K(T.clever, 2440, 1450, 2.3), K(T.name - .02, 2430, 1460, 2.5, E.lin),                  // Bluestar's sign
    K(T.name, 2440, 1480, 2.4), K(T.eyes - .02, 2450, 1488, 2.8, E.lin),                    // the shaft of sunlight
    K(T.eyes, 2460, 1420, 2.2), K(T.sky - .02, 2460, 1400, 2.5, E.lin),
    K(T.sky, 2420, 1300, 1.3), K(T.rav - .02, 2420, 1330, 1.5, E.lin),                      // the sky over the camp
    K(T.rav, 2480, 1430, 2.1), K(T.tig - .02, 2470, 1410, 2.6, E.lin),                      // Ravenpaw
    K(T.tig, ENTRY[0] - 20, ENTRY[1] - 30, 2.2), K(T.next - .02, ENTRY[0] - 60, ENTRY[1] - 40, 2.6, E.lin), // the gorse: Tigerclaw
    K(T.next + .6, SUNNING[0] + 30, SUNNING[1] + 20, 1.3, E.inOut), K(DUR, SUNNING[0], SUNNING[1], 1.5, E.lin), // Sunningrocks
  ], [{ t: T.hFight + .02, w: .2, amp: 10 }, { t: T.hDead + .02, w: .22, amp: 12 }, { t: T.leaps + .05, w: .2, amp: 10 }, { t: T.snap + .02, w: .32, amp: 18 }, { t: T.deadW[0] + .02, w: .3, amp: 12 }, { t: T.tig + .8, w: .3, amp: 8 }]);

  function grade(t) { // day over the camp; red and dark from Ravenpaw's news to Tigerclaw
    const c = g(), v = SK.view, cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2, r = (v.y1 - v.y0) * .62;
    let mid = [250, 236, 204], edge = [150, 124, 92];
    const k = ease(t, T.deadW[0] - .2, T.deadW[0] + .6) * (1 - ease(t, T.next, T.next + .8));
    mid = mid.map((m, i) => lerp(m, [150, 156, 170][i], k)); edge = edge.map((m, i) => lerp(m, [40, 44, 58][i], k)); // cold and dark, not red
    const gr = c.createRadialGradient(cx, cy, r * .1, cx, cy, r);
    gr.addColorStop(0, `rgb(${mid.map(Math.round).join(',')})`); gr.addColorStop(1, `rgb(${edge.map(Math.round).join(',')})`);
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = gr; c.fillRect(v.x0 - 50, v.y0 - 50, v.x1 - v.x0 + 100, v.y1 - v.y0 + 100); c.restore();
  }
  function name(str, x, y, size, t0, o = {}) { // hand-lettered on the map (world space)
    const p = ramp(SK.T, t0, t0 + (o.d ?? .55)); if (p <= 0) return;
    const c = g(); c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = size * .35;
    SK.txt(str, x, y, { size, font: 'Caveat', wt: 700, col: o.col ?? '#fff3cf', p, mode: 'pop', stroke: size * .16, strokeCol: '#0c1a22', wob: 0, ls: size * .02 });
    c.restore();
  }
  function onMap(t) { // what is drawn on the map itself
    const rt = 0; // (the route line is not drawn: the run is the camera itself travelling over the painted woods)
    if (rt > 0) { // the route, drawn as they run it
      const c = g(), p = ease(t, T.run, T.down, E.lin), n = 40;
      c.save(); c.globalAlpha *= rt; c.setLineDash([22, 16]); c.lineDashOffset = -t * 60; c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = AMBER; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 10;
      c.beginPath(); for (let i = 0; i <= n; i++) { const q = along(p * i / n); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); } c.stroke(); c.restore();
    }
    if (t >= T.next) {
      const a = ease(t, T.next + .2, T.next + .9);
      const c = g(), gr = c.createRadialGradient(SUNNING[0], SUNNING[1], 0, SUNNING[0], SUNNING[1], 380); gr.addColorStop(0, 'rgba(255,60,50,.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a * (.35 + .1 * Math.sin(t * 4)); c.fillStyle = gr; c.fillRect(SUNNING[0] - 380, SUNNING[1] - 380, 760, 760); c.restore();
    }
  }

  /* ---------------------------------------------------------------- small pieces (the collar video's) */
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
    const t = SK.T, a = E.out(ramp(t, t0, t0 + .18)) * (1 - ease(t, t1, t1 + .12)); if (a <= 0 || t1 <= t0) return;
    const c = g(); let size = o.size ?? 54; c.save(); c.font = `700 ${size}px "Oswald"`; let tw = c.measureText(str).width + size * .12 * str.length; c.restore();
    if (tw > 900) { size *= 900 / tw; tw = 900; } // never wider than the frame allows
    c.save(); c.translate(x, y); c.rotate(o.rot ?? 0); c.scale(1.3 - .3 * a, 1.3 - .3 * a); c.globalAlpha = a; c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, -tw / 2 - 30, -size * .82, tw + 60, size * 1.64, 14); c.fill(); c.fillStyle = o.col ?? AMBER; c.fillRect(-tw / 2 - 30, -size * .82, 8, size * 1.64); c.restore();
    SK.at(x, y, o.rot ?? 0, 1.3 - .3 * a, () => caps(str, 6, 2, size, { a, col: o.txt ?? '#fff7e6', wt: 700, ls: size * .12 }));
  }
  const say = (str, t0, t1, col, size) => chip(str, CX, CHIPY, t0, t1, { col, size });
  function big(str, t0, t1, o = {}) { // a big word, stamped in: it fits the frame at every moment of its entrance and hold
    const t = SK.T; if (t < t0 || t >= t1) return;
    const c = g(); let size = o.size ?? 230;
    c.save(); c.font = `${o.italic ? 'italic ' : ''}900 ${size}px "Playfair Display"`; const tw = c.measureText(str).width + 40; c.restore();
    const grow = Math.min(.06, (t1 - t0) * .03); let w1 = tw;          // its width at scale 1, and how much it drifts larger while it holds
    if (w1 * (1 + grow) > 1000) { size *= 1000 / (w1 * (1 + grow)); w1 = 1000 / (1 + grow); } // never wider than 1000 px
    const k0 = Math.max(1, Math.min(1.6, 1000 / w1));                   // the entrance starts no wider than the frame
    const k = E.out(ramp(t, t0, t0 + .16)), p = k * (1 - ramp(t, t1 - .25, t1)), sc = (k0 - (k0 - 1) * k) * (1 + grow * ramp(t, t0, t1));
    c.save(); c.translate(o.x ?? CX, o.y ?? H * .36); c.rotate(o.rot ?? 0); c.scale(sc, sc); c.globalAlpha = p;
    c.font = `${o.italic ? 'italic ' : ''}900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 44; c.lineWidth = 18; c.strokeStyle = 'rgba(6,10,14,.92)'; c.strokeText(str, 0, 0);
    c.shadowBlur = 0; c.fillStyle = o.col ?? CREAM; c.fillText(str, 0, 0);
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
  function day(a = .3) { dim(a, '12,9,4'); }
  const zoomAt = (px, py, z, fn) => { const c = g(); c.save(); c.translate(px, py); c.scale(z, z); c.translate(-px, -py); fn(); c.restore(); };
  function qmark(str, x, y, t0, size = 150, col = CREAM) {
    const t = SK.T, p = E.back(ramp(t, t0, t0 + .25)); if (p <= 0) return; const c = g();
    c.save(); c.translate(x, y - (t - t0) * 14); c.rotate(Math.sin(t * 3 + x) * .12); c.scale(p, p); c.font = `700 ${size}px "Caveat"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = 'rgba(6,10,14,.9)'; c.strokeText(str, 0, 0); c.fillStyle = col; c.fillText(str, 0, 0); c.restore();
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
  function house(x, y, s, a) { // his owners' house: a small house with a lit window
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    glow(0, 10, 150, 'rgba(255,170,70,.9)', .5);
    c.fillStyle = '#d9c2a0'; c.fillRect(-58, -20, 116, 84);
    c.fillStyle = '#8c3f2c'; c.beginPath(); c.moveTo(-76, -18); c.lineTo(0, -82); c.lineTo(76, -18); c.closePath(); c.fill();
    c.fillStyle = '#ffd27a'; c.fillRect(-36, 2, 30, 30); c.fillStyle = '#6a4630'; c.fillRect(12, 14, 26, 50);
    c.restore();
  }
  function dust(x, y, t0, n = 7, s = 1) {
    const c = g(), d = SK.T - t0; if (d < 0 || d > .8) return;
    for (let i = 0; i < n; i++) { const an = Math.PI + rnd(i + 3) * Math.PI, r = (20 + d * 120) * s; c.save(); c.globalAlpha *= (1 - d / .8) * .55; c.fillStyle = '#b7a27c'; c.beginPath(); c.arc(x + Math.cos(an) * r, y - 6 + Math.sin(an) * r * .35, (9 + d * 18) * s, 0, TAU); c.fill(); c.restore(); }
  }

  /* ---------------------------------------------------------------- the cats (all four legs, always) */
  /** his collar in the side view, in the pose's own units (inside the same SK.at as the pose, facing right) */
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
  /** Rusty side-on at (x, y), scale s, facing left (dir -1) or right (dir 1); his collar round his neck while he has it */
  function rusty(x, y, s, dir, o, collar, swing = 0, pose = 'walk', rot = 0) {
    SK.at(x, y, rot, [dir * s, s], () => {
      if (pose === 'leap') { noCollar(() => R.leap(Object.assign({}, o))); if (collar) SK.at(0, 0, -.16, 1, () => sideCollar(0, swing)); return; }
      noCollar(() => R.walk(Object.assign({ blink: false }, o))); if (collar) sideCollar(o.crouch ?? 0, swing, o.noBell);
    });
  }
  const lion = (x, y, s, dir, o, pose = 'walk', rot = 0) => SK.at(x, y, rot, [dir * s, s], () => (pose === 'leap' ? LH.leap(o) : LH.walk(Object.assign({ blink: false }, o))));
  const warrior = (coat, x, y, s, dir, o, pose = 'walk', rot = 0) => SK.at(x, y, rot, [dir * s, s], () => WR.pose(pose, 0, 0, 1, Object.assign({ coat, blink: false }, o)));
  function plate(str, x, a, col = AMBER) { // a name plate, above the captions' band
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha = a; c.font = '700 46px "Oswald"'; const tw = c.measureText(str).width + 46 * .14 * str.length;
    c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, x - tw / 2 - 26, 1258, tw + 52, 66, 12); c.fill(); c.fillStyle = col; c.fillRect(x - tw / 2 - 26, 1258, tw + 52, 5); c.restore();
    caps(str, x, 1292, 46, { a, col: '#ffe7b0', wt: 700, ls: 6 });
  }
  function highrock(x, y) { // the Highrock: a solid grey boulder, lit from the left, its flat top at y, on its own shadow
    const c = g(); c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(70, 470, 380, 46, 0, 0, TAU); c.fill();      // its shadow on the ground, thrown right
    const outline = [[-260, 470], [-236, 150], [-150, 18], [40, -8], [230, 30], [300, 200], [330, 470]];
    const body = () => { c.beginPath(); outline.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath(); };
    const gr = c.createLinearGradient(-260, 0, 330, 120); gr.addColorStop(0, '#9aa6b0'); gr.addColorStop(.45, '#6a7782'); gr.addColorStop(1, '#343d46');
    body(); c.fillStyle = gr; c.fill();
    c.save(); body(); c.clip();
    const lo = c.createLinearGradient(0, 240, 0, 470); lo.addColorStop(0, 'rgba(20,26,32,0)'); lo.addColorStop(1, 'rgba(20,26,32,.55)'); c.fillStyle = lo; c.fillRect(-300, 200, 700, 300); // darker toward the ground
    for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.1)'; c.beginPath(); c.arc(-250 + rnd(i + 11) * 570, rnd(i + 31) * 470, 3 + rnd(i) * 6, 0, TAU); c.fill(); } // grain
    c.fillStyle = '#4f6a3a'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(-250 + rnd(i + 51) * 560, 440 + rnd(i + 61) * 30, 22 + rnd(i) * 26, 10 + rnd(i + 5) * 8, 0, 0, TAU); c.fill(); } // moss at the foot
    c.restore();
    c.fillStyle = '#aab5be'; c.beginPath(); c.moveTo(-150, 18); c.lineTo(40, -8); c.lineTo(230, 30); c.lineTo(150, 74); c.lineTo(-90, 70); c.closePath(); c.fill(); // the flat top, in the light
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-250, 420); c.lineTo(-230, 160); c.lineTo(-150, 24); c.stroke();       // the lit edge
    c.strokeStyle = '#1b2530'; c.lineWidth = 6; c.lineJoin = 'round'; body(); c.stroke();
    c.strokeStyle = 'rgba(20,28,36,.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-90, 70); c.lineTo(-120, 230); c.lineTo(-70, 330); c.moveTo(150, 74); c.lineTo(190, 250); c.moveTo(20, 150); c.lineTo(60, 300); c.stroke();
    c.restore();
  }
  // the Clan, watching from the foot of the frame (picture only: nothing to read down here)
  const CLAN = ['grey', 'cream', 'white', 'brown', 'silver'];
  function clanBelow(t, t0, o = {}) {
    const a = ease(t, t0, t0 + .5); if (a <= 0) return;
    shade(1900, 1560, .75, true);
    CLAN.forEach((coat, i) => {
      const x = 112 + i * 214, y = 1742 + (1 - E.back(clamp(a * 2 - i * .2))) * 300 + Math.sin(t * 2.2 + i * 1.7) * (o.stir ? 12 : 5);
      WR.pose('head', x, y, .86, { coat, face: o.face ? o.face(i) : 'neutral', lx: o.lx ?? (x < CX ? .4 : -.4), ly: -.75, tilt: Math.sin(t * 1.3 + i) * .05, earBack: o.ear ?? 0, talk: o.talk ? o.talk(i) : 0 });
    });
  }
  function brokenCollar(x, y, s, a = 1, rot = 0) { // the collar, snapped: two ends of the band and the bell
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineCap = 'round';
    for (const [w0, col] of [[17, '#1b2530'], [11, BLUE]]) { c.strokeStyle = col; c.lineWidth = w0; c.beginPath(); c.moveTo(-34, -4); c.quadraticCurveTo(-14, 24, 4, 26); c.stroke(); c.beginPath(); c.moveTo(16, 24); c.quadraticCurveTo(34, 12, 38, -8); c.stroke(); }
    c.fillStyle = GOLD; c.beginPath(); c.arc(8, 40, 11, 0, TAU); c.fill(); c.strokeStyle = '#1b2530'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#5a3e0a'; c.fillRect(2, 42, 12, 2.5);
    c.restore();
  }
  /** the broken collar in Longtail's teeth: a bit of band across his mouth, both ends hanging forward of his chin, the bell
   *  on the long end (mx, my: his mouth; dir -1: he faces left, so "forward" is to the left) */
  function heldCollar(mx, my, s, dir, swing) {
    const c = g(); c.save(); c.translate(mx, my); c.scale(s * dir, s); c.lineCap = 'round';
    const ex = 14 + swing * 18, ey = 70; // the long end's tip
    for (const [w0, col] of [[15, '#1b2530'], [9, BLUE]]) {
      c.strokeStyle = col; c.lineWidth = w0;
      c.beginPath(); c.moveTo(-10, -2); c.lineTo(14, 2); c.stroke();                                                  // clenched across his jaws
      c.beginPath(); c.moveTo(14, 2); c.quadraticCurveTo(24 + swing * 8, 34, ex, ey); c.stroke();                    // the long end, with the bell
      c.beginPath(); c.moveTo(-10, -2); c.quadraticCurveTo(-8 + swing * 6, 20, -2 + swing * 10, 36); c.stroke();     // the short end
    }
    c.translate(ex, ey); c.rotate(swing * .6);
    c.fillStyle = GOLD; c.beginPath(); c.arc(0, 11, 12, 0, TAU); c.fill(); c.strokeStyle = '#1b2530'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#5a3e0a'; c.fillRect(-6, 13, 12, 2.5);
    c.restore();
  }
  const RS = 1.02, TL = .86, TR = .92, LS = .98;
  function oakSits(x, y, s, t) { // Oakheart, sitting calmly on a pool of RiverClan's blue light (the series' Clan sign); he never reacts
    const c = g(); c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, y + 6, 170 * s, 24 * s, 0, 0, TAU); c.fill();
    c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(88,185,240,.55)'; c.beginPath(); c.ellipse(x, y + 4, 200 * s, 30 * s, 0, 0, TAU); c.fill(); c.restore();
    glow(x, y - 60 * s, 260 * s, 'rgba(88,185,240,.9)', .35 + .06 * Math.sin(t * 2.2));
    SK.at(x, y, 0, s, () => OH.sit({ face: 'neutral', lx: .3, ly: -.3, blink: true }));
  }
  const LT = (name, x, y, s, o) => WR.pose(name, x, y, s, Object.assign({ coat: 'paletabby' }, o));

  /* ================================================================ 0: the headline, over the camp: Longtail facing Rusty */
  function hook(t) {
    if (t >= T.meet) return;
    const c = g();
    day(.2); floor(CX, FY, 540, 'rgba(255,200,120,.5)');
    highrock(880, 700);
    const fight = ease(t, T.hFight - .1, T.hFight + .15), nm = ease(t, T.hName - .1, T.hName + .2), dead = ease(t, T.hDead - .1, T.hDead + .25);
    const sh = fight > 0 && t < T.hFight + .4 ? Math.sin((t - T.hFight) * 60) * 10 * (1 - ramp(t, T.hFight, T.hFight + .4)) : 0;
    // the stand-off: Rusty (collar on) and Longtail, face to face, fur up
    const step = 30 * ease(t, 0, T.hFight); // they edge toward each other
    rusty(215 + step + sh, FY, .9, 1, { dist: 875 + step / .9, crouch: .3 + .15 * fight, face: dead > .3 ? 'alarmed' : 'annoyed', lx: 1, ly: -.1, earBack: .5 + .3 * fight, puff: .3 + .3 * fight }, true, Math.sin(t * 5) * .2);
    LT('walk', 915 - step - sh, FY, .92, { flip: true, dist: 110 + step / .92, crouch: .2, face: 'snarl', talk: fight > 0 && fight < 1 ? .6 : .2, lx: 1, earBack: .5, puff: .3 + .3 * fight, blink: false });
    if (nm > 0) { glow(250, FY - 200, 360, 'rgba(255,140,40,.9)', nm * (1 - dead) * .45); embers(250, FY - 40, nm * (1 - dead * .8), 12); }
    if (fight > 0 && t < T.hName) { // claw marks between them
      const d = t - T.hFight; c.save(); c.globalAlpha = 1 - ramp(d, .5, 1.1); c.strokeStyle = '#fff3e6'; c.lineCap = 'round'; c.shadowColor = '#ff6a4a'; c.shadowBlur = 18;
      for (let k = 0; k < 3; k++) { const u = clamp(d / .16 - k * .2); if (u <= 0) continue; const x1 = 420 + k * 60, y1 = 760 + k * 24; c.lineWidth = 18 - k * 3; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 + 260 * u, y1 + 300 * u); c.stroke(); }
      c.restore();
    }
    if (dead > 0) { const gr = c.createRadialGradient(CX, 960, 300, CX, 960, 1100); gr.addColorStop(0, 'rgba(120,0,0,0)'); gr.addColorStop(1, `rgba(150,10,10,${dead * (.5 + .15 * Math.sin(t * 8))})`); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
    // the headline: on frame 0, each line lit as it is said
    shade(0, 700, .9);
    caps(TXT.kicker, CX, 104, 46, { col: AMBER, ls: 7, wt: 600 });
    const at = [T.hFight, T.hName, T.hDead];
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    TXT.head.forEach(([str, col], i) => {
      const on = ease(t, at[i] - .12, at[i] + .1), y = 250 + i * 160, k = 1 + .08 * on * Math.max(0, 1 - (t - at[i]) / .5);
      c.save(); c.translate(CX, y); c.scale(k, k); c.font = '900 150px "Playfair Display"'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 30;
      c.lineWidth = 16; c.strokeStyle = 'rgba(6,10,14,.92)'; c.strokeText(str, 0, 0); c.shadowBlur = 0;
      c.fillStyle = on > 0 ? SK.mix(CREAM, col, on) : CREAM; c.fillText(str, 0, 0); c.restore();
    });
    c.restore();
  }

  /* ================================================================ 1: at sunhigh, Lionheart and Whitestorm are waiting */
  function meet(t) {
    if (t < T.meet || t >= T.run) return;
    const k = ramp(t, T.meet, T.run);
    day(.22); floor(CX, FY, 540, 'rgba(255,220,140,.5)');
    glow(880, 420, 300, 'rgba(255,236,170,.95)', .45); glow(880, 420, 90, 'rgba(255,250,230,1)', .8); // the noon sun
    // Lionheart waits in the middle (a moment of his stride with all four legs apart); Whitestorm walks up behind him
    // from the left and stops short of him; Rusty comes down from his fence on the right, his collar on
    const lx = 470 + 12 * k, wx = lerp(-260, 112, ease(t, T.white - 1.0, T.white + .2, E.out));
    lion(lx, FY, .64, 1, { dist: 875, face: 'stern', lx: 1, ly: .1 });
    if (t > T.white - 1.05) warrior('white', wx, FY, .52, 1, { dist: (wx - 112) / .52 + 875, face: 'neutral', lx: 1 });
    const rx = lerp(1300, 920, ease(t, T.meet + .1, T.lion + .4, E.out));
    rusty(rx, FY, .6, -1, { dist: (1300 - rx) / .6 + 162, face: t > T.slow - .6 ? 'worried' : 'neutral', lx: 1, ly: .1 }, true, Math.sin(t * 6) * .25);
    plate('LIONHEART', 470, ease(t, T.lion - .2, T.lion + .2) * (1 - ease(t, T.white - .4, T.white - .1)));
    plate('WHITESTORM', 205, ease(t, T.white - .1, T.white + .2));
    say('AT SUNHIGH', T.meet + .05, T.lion - .25, GOLD);
    say('LIONHEART IS WAITING', T.lion - .1, T.white - .35, AMBER);
    say('AND WHITESTORM', T.white - .2, T.run, '#e6f0ff');
  }

  /* ================================================================ 2: the run: they never slow down */
  const LX = 110, WX = 470, RX = 860;
  const runX = (t) => runD(t) * RUNZ; // screen px the painted ground has gone by
  const place = (tw, x) => runX(tw) - x;              // an obstacle that reaches screen x at time tw
  const OB = { log: place(T.fallen + .25, WX), rut1: place(T.ruts + .3, WX), rut2: place(T.eater + .35, WX) }; // each reaches the middle cat on its word
  const sx = (ob, t) => runX(t) - ob;
  // each cat's shadow on the painted ground, and a puff where its paws strike
  function shadowOn(x, y, w, a = 1) { const c = g(); c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(x, y + 6, w, w * .14, 0, 0, TAU); c.fill(); c.restore(); }
  function log(x) { // a fallen trunk across the way, seen end-on, lying on the painted ground
    shadowOn(x + 40, FY, 150, .9);
    const c = g(); c.save(); c.translate(x, FY);
    c.fillStyle = '#4a3322'; c.beginPath(); c.moveTo(-70, -8); c.lineTo(40, -150); c.lineTo(200, -150); c.lineTo(110, -8); c.closePath(); c.fill();
    c.fillStyle = '#6b4a2f'; c.beginPath(); c.ellipse(-16, -74, 78, 74, 0, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2a1c12'; c.stroke();
    c.strokeStyle = 'rgba(40,26,16,.6)'; c.lineWidth = 4; for (const r of [52, 32, 14]) { c.beginPath(); c.ellipse(-16, -74, r, r * .95, 0, 0, TAU); c.stroke(); }
    c.restore();
  }
  function rut(x) { // a gully the tree-eater tore across the way
    const c = g(); c.save(); c.translate(x, FY);
    c.fillStyle = '#1e150d'; c.beginPath(); c.ellipse(0, 10, 120, 26, 0, 0, TAU); c.fill();
    c.fillStyle = '#2b1f14'; c.beginPath(); c.ellipse(0, 14, 104, 18, 0, 0, TAU); c.fill();
    c.fillStyle = '#5a4430'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 128, -4, 30, 12, 0, 0, TAU); c.fill(); }
    c.restore();
  }
  const overArc = (catX, obX, span) => { const d = (catX - obX) / span; return Math.abs(d) < 1 ? Math.cos(d * Math.PI / 2) : 0; };
  function runScene(t) {
    if (t < T.run || t >= T.water) return;
    const scroll = runX(t), k = ease(t, T.run, T.run + .35);
    day(.22);
    const obs = [['log', OB.log], ['rut', OB.rut1], ['rut', OB.rut2]];
    for (const [kind, ob] of obs) { const x = sx(ob, t); if (x > -300 && x < W + 300) { if (kind === 'log') log(x); else rut(x); } }
    for (const [x0, who, s] of [[LX, 'lion', .52], [WX, 'white', .48], [RX, 'rusty', .52]]) {
      let up = 0, near = false;
      for (const [kind, ob] of obs) { const a = overArc(x0, sx(ob, t), kind === 'log' ? 135 : 110); if (a > 0) { up = Math.max(up, a * (kind === 'log' ? 150 : 95)); near = true; } }
      const bob = Math.abs(Math.sin(scroll / (s * 340) * Math.PI)) * 10, y = FY - up - (near ? 0 : bob * k);
      const o = { run: .5 * k, dist: scroll / s + 150, face: who === 'rusty' ? (near ? 'alarmed' : 'worried') : 'stern', lx: 1 };
      const pose = up > 30 ? 'leap' : 'walk';
      shadowOn(x0, FY, 130 * s / .5 * (1 - up / 380), 1 - up / 300);
      if (who === 'lion') lion(x0, y, s, -1, o, pose);
      else if (who === 'white') warrior('white', x0, y - 30, s, -1, Object.assign(o, { face: 'neutral' }), pose);
      else rusty(x0, y, s, -1, o, true, Math.sin(t * 12) * .45, pose);
    }
    say('THEY NEVER SLOW DOWN', T.run, T.test - .25, AMBER);
    say('ONE MORE TEST', T.test - .1, T.fallen - .2, GOLD);
    say('OVER FALLEN TREES', T.fallen - .05, T.pines - .2, '#e6c48a');
    say('THROUGH THE PINES', T.pines - .05, T.ruts - .2, '#bff0b0');
    say('THE TREE-EATER’S RUTS', T.ruts - .05, T.water, '#ffd59a');
  }

  /* the flooded rut: the two warriors wade straight through; Rusty stops at the edge, then wades in */
  const WL = 250, WRt = 800, WTOP = FY - 24, WBED = FY + 46;
  function water(t, front) { // the flooded rut: a gully gouged into the forest floor by the tree-eater, half full of foul water
    const c = g();
    if (!front) {
      c.save(); c.shadowColor = 'rgba(30,20,10,.9)'; c.shadowBlur = 24;   // the churned mud round it, soft into the painted ground
      c.fillStyle = '#4a3420'; c.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30, x = lerp(WL - 170, WRt + 170, u), y = FY - 22 - Math.sin(u * Math.PI) * 14 + (rnd(i + 40) - .5) * 16; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
      for (let i = 30; i >= 0; i--) { const u = i / 30; c.lineTo(lerp(WL - 150, WRt + 150, u), FY + 50 + Math.sin(u * Math.PI) * 34 + (rnd(i + 70) - .5) * 14); } c.closePath(); c.fill(); c.restore();
      c.fillStyle = 'rgba(26,16,8,.75)'; for (const yy of [FY - 18, FY + 44]) for (let k = 0; k < 16; k++) { const x = WL - 120 + k * ((WRt - WL + 240) / 16); c.save(); c.translate(x, yy + Math.sin(k) * 3); c.rotate(-.35); c.fillRect(-14, -4, 28, 8); c.restore(); } // the machine's tread, pressed along both rims
      const gr = c.createLinearGradient(0, FY - 20, 0, WBED + 40); gr.addColorStop(0, '#2c1c0e'); gr.addColorStop(1, '#0e0804');    // the gully itself, dark inside
      c.fillStyle = gr; c.beginPath(); c.moveTo(WL - 70, FY - 10); for (let i = 0; i <= 20; i++) { const u = i / 20; c.lineTo(lerp(WL - 70, WRt + 70, u), FY - 12 + (rnd(i + 90) - .5) * 8); }
      c.quadraticCurveTo(WRt + 20, WBED + 40, (WL + WRt) / 2, WBED + 44); c.quadraticCurveTo(WL - 20, WBED + 40, WL - 70, FY - 10); c.fill();
      for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? '#5c4228' : '#3e2c1a'; c.beginPath(); c.ellipse(WL - 90 + rnd(k + 5) * (WRt - WL + 180), FY - 24 + rnd(k + 8) * 10, 10 + rnd(k) * 12, 6 + rnd(k + 2) * 5, rnd(k) * 3, 0, TAU); c.fill(); } // clods thrown up on the rim
      const wg = c.createLinearGradient(0, WTOP, 0, WBED + 30); wg.addColorStop(0, 'rgba(94,92,48,.97)'); wg.addColorStop(1, 'rgba(48,46,22,.97)');  // the water, brown-green and slimy
      c.fillStyle = wg; c.beginPath(); c.moveTo(WL - 30, WTOP); c.lineTo(WRt + 30, WTOP); c.quadraticCurveTo(WRt, WBED + 30, (WL + WRt) / 2, WBED + 34); c.quadraticCurveTo(WL, WBED + 30, WL - 30, WTOP); c.closePath(); c.fill();
      c.fillStyle = 'rgba(190,200,110,.45)'; for (let k = 0; k < 26; k++) { c.beginPath(); c.arc(WL + rnd(k + 20) * (WRt - WL), WTOP + 4 + rnd(k + 21) * 12, 2 + rnd(k) * 4, 0, TAU); c.fill(); } // scum
      return;
    }
    // in front: the water over the legs of whatever is in it, see-through, so legs still show; ripples of light on top
    c.save(); c.globalAlpha = .52; c.fillStyle = '#4f4d26'; c.beginPath(); c.moveTo(WL - 30, WTOP); c.lineTo(WRt + 30, WTOP); c.quadraticCurveTo(WRt, WBED + 30, (WL + WRt) / 2, WBED + 34); c.quadraticCurveTo(WL, WBED + 30, WL - 30, WTOP); c.closePath(); c.fill(); c.restore();
    c.save(); c.strokeStyle = 'rgba(214,220,160,.6)'; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const x = WL + 30 + ((i * 97 + t * 40) % (WRt - WL - 60)); c.beginPath(); c.moveTo(x, WTOP + 2); c.lineTo(x + 40, WTOP); c.stroke(); }
    for (let i = 0; i < 5; i++) { const ph = (t * .7 + i * .2) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(WL + 60 + i * 110, WTOP - ph * 10, 6 + ph * 4, 0, TAU); c.stroke(); }
    c.restore();
  }
  function ripples(x, t0) { const c = g(); for (let k = 0; k < 3; k++) { const d = SK.T - t0 - k * .25; if (d < 0 || d > 1.2) continue; c.save(); c.globalAlpha = (1 - d / 1.2) * .7; c.strokeStyle = '#eef4dc'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, WTOP + 4, 40 + d * 120, 8 + d * 14, 0, 0, TAU); c.stroke(); c.restore(); } }
  function stink(x, y, t0, a) { // wavy lines rising: it smells
    if (a <= 0) return; const c = g(), t = SK.T; c.save(); c.strokeStyle = '#a8b86a'; c.lineWidth = 7; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const ph = ((t - t0) * .8 + i * .33) % 1; c.globalAlpha = a * Math.sin(ph * Math.PI) * .8; const bx = x + (i - 1) * 60; c.beginPath(); for (let k = 0; k <= 8; k++) { const yy = y - ph * 120 - k * 14; c.lineTo(bx + Math.sin(k * 1.2 + t * 4 + i) * 12, yy); } c.stroke(); }
    c.restore();
  }
  function waterScene(t) {
    if (t < T.water || t >= T.down) return;
    day(.24);
    water(t, false);
    const depth = (x) => clamp((x - (WL - 50)) / 90) * clamp((WRt + 50 - x) / 90); // 0 on the banks, 1 in the middle: they walk down into it
    const wade = (x0) => { const x = x0 - 640 * Math.max(0, t - (T.water - .1)), d = depth(x); return [x, FY + d * (WBED - 10 - FY), d > .3]; };
    const [lx, lyy, lin] = wade(1010), [wx, wy, win] = wade(1430); // Whitestorm 420 px behind Lionheart, all the way
    shadowOn(lx, lyy, 120, lin ? .3 : 1); shadowOn(wx, wy, 110, win ? .3 : 1);
    if (lx > -300) lion(lx, lyy, .64, -1, { dist: (1010 - lx) / .64 + 150, run: lin ? 0 : .6, face: 'stern', lx: 1 });
    if (wx > -300 && wx < 1330) warrior('white', wx, wy - 30, .56, -1, { dist: (1430 - wx) / .56 + 150, run: win ? 0 : .6, face: 'neutral', lx: 1 });
    const stopX = WRt + 150, arrive = ease(t, T.water + .75, T.never - .1, E.out), inAt = T.wades - .05; // after Whitestorm is clear
    let x, y = FY, face = 'worried', ly = .2, cr = 0, wet = 0, ear = 0;
    if (t < inAt) { x = lerp(W + 280, stopX, arrive); if (t > T.never - .2) { ly = .95; cr = .25; ear = .55; } }
    else { const u = ease(t, inAt, T.down - .1, E.lin); x = lerp(stopX, WL - 120, u); const d = depth(x); y = FY + d * (WBED - 10 - FY); wet = clamp((stopX - x) / 300) * .8; face = d > .3 ? 'alarmed' : 'neutral'; ly = d > .3 ? .3 : 0; }
    const dist = t < inAt ? (W + 280 - x) / .62 + 162 : (W + 280 - stopX) / .62 + 162 + (stopX - x) / .62;
    shadowOn(x, y, 120, y > FY + 5 ? .3 : 1);
    rusty(x, y, .62, -1, { dist, crouch: cr, face, lx: 1, ly, earBack: ear, wet, puff: t > inAt && t < inAt + .6 ? .4 : 0 }, true, t < inAt ? Math.sin(t * 7) * .3 * (1 - arrive) : Math.sin(t * 9) * .2);
    water(t, true);
    stink(WL + 120, WTOP - 30, T.foul, ease(t, T.foul - .2, T.foul + .3) * (1 - ease(t, T.never - .3, T.never + .1)));
    ripples(lx, T.water + .35); ripples(wx, T.water + 1.0); if (t >= inAt) ripples(x, inAt);
    say('FULL OF FOUL WATER', T.water, T.never - .2, '#c9d98a');
    say('HE HAS NEVER TOUCHED WATER', T.never - .05, T.wades - .2, '#cfe3ff');
    say('HE WADES STRAIGHT IN', T.wades - .05, T.test3 - .15, GOLD);
    say('TEST 3 · HE KEPT UP', T.test3 - .05, T.down, GOLD);
  }

  /* ================================================================ 3: the ravine, the gorse */
  function gorse(x, y, s, t, seed) { // a gorse bush: a dense mound of spiky sprigs, yellow flowers, on its own shadow
    const c = g(); c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(0, -6, 240, 32, 0, 0, TAU); c.fill();
    const dome = (r0) => { c.beginPath(); for (let i = 0; i <= 30; i++) { const a = Math.PI + i / 30 * Math.PI, r = r0 + (i % 2 ? -14 : 12) + rnd(seed + i) * 18; c.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * .95); } c.closePath(); };
    dome(185); c.fillStyle = '#16301a'; c.fill();
    c.lineCap = 'round';
    for (let i = 0; i < 150; i++) { // the sprigs: short spiky strokes all over it, darker low, lighter on top
      const a = Math.PI + rnd(seed + i * 3) * Math.PI, rr0 = Math.sqrt(rnd(seed + i * 7)) * 175, px = Math.cos(a) * rr0 * 1.3, py = Math.sin(a) * rr0 * .95;
      const top = -py / 175, ang = a + (rnd(i + seed) - .5) * 1.2 + Math.sin(t * 1.4 + i) * .04, L = 16 + rnd(i * 5 + seed) * 20;
      c.strokeStyle = top > .6 ? '#5a8a3c' : top > .3 ? '#3f6f31' : '#2a5226'; c.lineWidth = 4.5;
      c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(ang) * L, py + Math.sin(ang) * L); c.stroke();
      c.lineWidth = 3; c.beginPath(); c.moveTo(px + Math.cos(ang) * L * .5, py + Math.sin(ang) * L * .5); c.lineTo(px + Math.cos(ang + .7) * L * .8, py + Math.sin(ang + .7) * L * .8); c.stroke();
    }
    for (let i = 0; i < 34; i++) { // the flowers, in little clusters, mostly on top
      const a = Math.PI + (.1 + .8 * rnd(seed + i * 11)) * Math.PI, rr0 = (.35 + .6 * rnd(seed + i * 13)) * 170, px = Math.cos(a) * rr0 * 1.3, py = Math.sin(a) * rr0 * .95;
      c.fillStyle = '#f6d23c'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(px + Math.cos(k * 1.57) * 5, py + Math.sin(k * 1.57) * 5, 4.5, 0, TAU); c.fill(); }
      c.fillStyle = '#d8901a'; c.beginPath(); c.arc(px, py, 2.6, 0, TAU); c.fill();
    }
    c.strokeStyle = 'rgba(8,20,10,.85)'; c.lineWidth = 5; dome(190); c.stroke();
    c.restore();
  }
  /** a wall of gorse along the ground, with the camp's tunnel through it at tx (a dark opening low in the bushes) */
  function gorseWall(t, yb, a, tx, s = 1.2) {
    if (a <= 0) return;
    SK.alpha(a, () => {
      for (let i = -1; i < 6; i++) gorse(i * 210 + 60, yb + 90, s * (.95 + .12 * rnd(i + 3)), t, 20 + i * 11);
      const c = g(), tw = 190 * s, th = 170 * s; // the tunnel: a low arch of darkness into the bushes
      c.save(); c.translate(tx, yb + 60); const gr = c.createRadialGradient(0, -th * .35, 10, 0, -th * .35, tw * .8); gr.addColorStop(0, 'rgba(4,8,4,1)'); gr.addColorStop(1, 'rgba(10,26,12,.92)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(-tw / 2, 0); c.quadraticCurveTo(-tw / 2, -th, 0, -th); c.quadraticCurveTo(tw / 2, -th, tw / 2, 0); c.closePath(); c.fill();
      c.strokeStyle = '#3f6f31'; c.lineWidth = 4; c.lineCap = 'round'; for (let k = 0; k < 18; k++) { const u = k / 17, px = lerp(-tw / 2, tw / 2, u), py = -Math.sin(u * Math.PI) * th; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (rnd(k) - .5) * 20, py + 16 + rnd(k + 4) * 14); c.stroke(); } // sprigs hanging over the opening
      c.restore();
    });
  }
  function ravineScene(t) {
    if (t < T.down || t >= T.camp) return;
    const c = g();
    day(.2);
    const wall = ease(t, T.wall - .2, T.wall + .4, E.out), part = ease(t, T.camp - .5, T.camp, E.in);
    // the three of them walk in along the painted floor of the hollow, Lionheart first, Rusty last (still wet), and on
    // out of the frame to the left before the gorse rises
    if (t < T.wall - .2) { // at a canter (they never slow down), all three out of the frame before the gorse rises
      const u = ease(t, T.down - .2, T.wall - .25, E.lin);
      [[1250 - u * 2350, 'lion', .5], [1250 - u * 2350 + 300, 'white', .46], [1250 - u * 2350 + 600, 'rusty', .48]].forEach(([x, who, s]) => {
        if (x < -300 || x > 1350) return; const dist = (1250 - x) / s + 150; shadowOn(x, FY, 120);
        if (who === 'lion') lion(x, FY, s, -1, { dist, run: .55, face: 'stern', lx: 1, ly: .3 });
        else if (who === 'white') warrior('white', x, FY, s, -1, { dist, run: .55, face: 'neutral', lx: 1, ly: .3 });
        else rusty(x, FY, s, -1, { dist, run: .55, face: 'worried', lx: 1, ly: .3, wet: .4 }, true, Math.sin(t * 7) * .25);
      });
    }
    // the gorse wall along the floor of the hollow; you could walk right past it; then the camera pushes in through its tunnel
    if (wall > 0) zoomAt(CX, FY - 20, 1 + 5 * part * part, () => gorseWall(t, FY - 40 + (1 - wall) * 160, wall, CX, 1.25));
    if (part > .55) dim((part - .55) / .45, '4,8,4');
    if (wall > .6 && t < T.camp - .55) qmark('?', 540, 700, T.gorse + .25, 150);
    say('THE CAMP HIDES IN A RAVINE', T.down + .05, T.gorse - .3, '#e6d2b0');
    say('BEHIND A WALL OF GORSE', T.gorse - .15, T.camp, '#d9f0a0');
  }

  /* ================================================================ 3-4: the Highrock; an outsider; the Clan hates it; Longtail.
     OAKHEART sits among them, calm (the planted comment trigger: nothing says so) */
  // back row first (smaller, higher), then the front row; nobody overlaps anybody's body; Oakheart front and centre
  const CROWD = [[390, 1040, .48, 'silver'], [470, 1000, .42, 'cream'], [650, 1000, .42, 'grey'], [735, 1040, .48, 'white'], [555, 1165, .8, 'OAK']];
  function crowd(t, cheer) {
    CROWD.forEach(([x, y, s, coat], i) => {
      const bob = Math.sin(t * 2.1 + i * 1.3) * 3, hate = t > T.hates - .2;
      { const c = g(); c.save(); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x, y + 6, 100 * s / .5, 14 * s / .5, 0, 0, TAU); c.fill(); c.restore(); }
      if (coat === 'OAK') { oakSits(x, y + bob * .3, s, t); return; } // calm, looking up at Bluestar, in front of them all
      SK.at(x, y + bob, 0, s, () => WR.pose('sit', 0, 0, 1, { coat, face: hate ? (i % 2 ? 'annoyed' : 'snarl') : 'neutral', lx: hate ? -.7 : .4, ly: hate ? 0 : -.4, earBack: hate ? .5 : 0, talk: hate && cheer ? .3 + .5 * Math.abs(Math.sin(t * 11 + i)) : 0, blink: false }));
    });
  }
  function campScene(t) {
    if (t < T.camp || t >= T.leaps - .12) return;
    const c = g();
    day(.26); floor(CX, FY, 540, 'rgba(255,200,120,.5)');
    highrock(880, 700);
    const bTalk = t > T.tells - .1 && t < T.hates - .1 ? .2 + .6 * Math.abs(Math.sin(t * 12)) : 0;
    SK.at(890, 708, 0, .6 * E.back(ramp(t, T.camp + .05, T.camp + .4)), () => BL.sit({ face: 'stern', lx: -.6, ly: .6, talk: bTalk, blink: false }));
    if (t > T.tells && t < T.hates) for (let k = 0; k < 3; k++) { const ph = ((t - T.tells) * 1.2 + k / 3) % 1; c.save(); c.globalAlpha = (1 - ph) * .6; c.strokeStyle = '#ffd59a'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(890, 520, 90 + ph * 330, Math.PI * .22, Math.PI * .78); c.stroke(); c.restore(); }
    crowd(t, t > T.always);
    // Rusty: the newcomer, still wet from the water, his collar on (front left)
    const lt = t >= T.long - .35, s = .98;
    SK.at(150, FY, 0, s, () => R.sit({ face: lt ? (t > T.once ? 'annoyed' : 'worried') : 'worried', lx: lt ? .8 : .3, ly: lt ? -.1 : -.35, earBack: lt ? .7 : .25, puff: t > T.always ? .35 : 0, wet: .3, blink: false }));
    if (t > T.hates - .2 && t < T.long) { qmark('!', 400, 760, T.hates - .1, 130, '#ffb0a0'); qmark('?', 740, 750, T.hates + .15, 120, '#ffb0a0'); }
    if (lt) { glow(150, FY - 232 * s + 24, 150, 'rgba(120,180,255,.95)', .35 + .2 * Math.sin(t * 8)); } // the collar: what gives him away
    if (lt) { // Longtail stands up from the crowd and says it
      const x = lerp(1380, 985, ease(t, T.long - .35, T.long + .45, E.out)), talk = t > T.once - .1 ? .25 + .6 * Math.abs(Math.sin(t * 13)) : 0;
      LT('walk', x, FY, .8, { flip: true, dist: (1380 - x) / .8 + 110, face: t > T.once - .2 ? 'snarl' : 'cocky', talk, lx: 1, earBack: t > T.once - .2 ? .4 : 0, blink: false });
      plate('LONGTAIL', 850, ease(t, T.long - .1, T.long + .2) * (1 - ease(t, T.once - .4, T.once - .1)));
    }
    say('BLUESTAR, ON THE HIGHROCK', T.camp + .1, T.outsider - .6, '#cfe3ff');
    say('“WE WILL TRAIN AN OUTSIDER”', T.outsider - .45, T.hates - .1, '#cfe3ff', 50);
    say('THE CLAN HATES IT', T.hates, T.once - .35, '#ff7a66');
    say('“ONCE A KITTYPET…”', T.once - .2, T.always - .1, '#ff7a66');
    say('“…ALWAYS A KITTYPET”', T.always - .05, T.hungry - .2, '#ff7a66');
    say('“ANOTHER MOUTH TO FEED”', T.hungry - .05, T.leaps - .12, '#ff7a66');
  }

  /* ================================================================ 5-6: he leaps; the ball of fur; the collar in Longtail's teeth; snap */
  function tugPose(t, u, shake) {
    const c = g(), rot = -(.05 + .15 * u), xr = 262 - 52 * u + shake, xl = 900 + 8 * Math.sin(t * 23) * u;
    LT('walk', xl, FY, TL, { flip: true, dist: 110, crouch: .28, face: 'snarl', talk: .5, lx: 1, earBack: .7, blink: false, puff: .5 });
    SK.at(xr, FY, rot, TR, () => { noCollar(() => R.walk({ dist: 875, face: 'alarmed', lx: 1, ly: -.2, earBack: .45, puff: .5, blink: false })); sideCollar(0, 0, true); });
    const ca = Math.cos(rot), sa = Math.sin(rot), px = 232 * TR, py = -236 * TR, a = [xr + px * ca - py * sa, FY + px * sa + py * ca], b = [xl - 322 * TL, FY - 276 * TL], jig = Math.sin(t * 60) * 3 * (.4 + u);
    c.save(); c.lineCap = 'round'; for (const [w0, col] of [[28 - 6 * u, '#1b2530'], [19 - 6 * u, BLUE]]) { c.strokeStyle = col; c.lineWidth = w0; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (1 - u) * 30 + jig, b[0], b[1]); c.stroke(); }
    const mx = lerp(a[0], b[0], .45), my = lerp(a[1], b[1], .45) + (1 - u) * 16 + jig + 8;
    c.translate(mx, my); c.rotate(Math.sin(t * 40) * .5); c.fillStyle = GOLD; c.beginPath(); c.arc(0, 26, 22, 0, TAU); c.fill(); c.lineWidth = 4.5; c.strokeStyle = '#1b2530'; c.stroke(); c.fillStyle = '#5a3e0a'; c.fillRect(-12, 29, 24, 4); c.restore();
  }
  const LTX = 930, mouthOf = (xl) => [xl - 331 * TL, FY - 286 * TL];            // Longtail, crouched at .28: his jaws (measured on a full-size frame)
  function longtailHolding(t, a = 1, face = 'annoyed', swing = 0) {
    SK.alpha(a, () => { LT('walk', LTX, FY, TL, { flip: true, dist: 110, crouch: .28, face, talk: .22, lx: 1, earBack: .6, blink: false });
      const [mx, my] = mouthOf(LTX); heldCollar(mx + 6, my, 1.5, -1, swing); });
  }
  function fightScene(t) {
    if (t < T.leaps - .12 || t >= T.why) return;
    const c = g(), tugAt = T.bites - .3, ballAt = T.leaps + .5;
    day(.32); floor(CX, FY, 540, 'rgba(255,190,110,.5)');
    if (t < ballAt) { // the spring
      const u = ramp(t, T.leaps - .12, ballAt), x = lerp(230, 620, u), y = FY - Math.sin(u * Math.PI) * 300;
      LT('walk', 900, FY, TL, { flip: true, dist: 110, face: 'alarmed', lx: 1, earBack: .6, blink: false });
      SK.at(x, y, 0, TR, () => { noCollar(() => R.leap({})); SK.at(0, 0, -.16, 1, () => sideCollar(0, Math.sin(t * 30) * .5)); });
    } else if (t < tugAt) { // a screeching ball of fur, rolling across the clearing
      const d = t - ballAt, cx = CX + Math.sin(d * 2.1) * 150, cy = 1040 + Math.sin(d * 3.7) * 40, an = d * 9;
      for (let i = 0; i < 11; i++) { const a = an * .4 + i * TAU / 11, r = 150 + 40 * Math.sin(d * 11 + i * 2); c.fillStyle = i % 2 ? '#cbb994' : '#e07b39'; c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8, 95 + 22 * Math.sin(d * 9 + i), 0, TAU); c.fill(); }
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
    } else { // snapped: they fly apart; Longtail, three tail-lengths off, left holding the collar in his mouth
      const d = t - T.snap, u = ease(t, T.snap, T.snap + .45, E.out), hop = Math.sin(clamp(d / .45) * Math.PI) * 90, xl = lerp(900, LTX, u);
      SK.at(0, -hop * .5, 0, 1, () => { LT('walk', xl, FY, TL, { flip: true, dist: 110 - 50 * u / TL, crouch: .28, face: d < .9 ? 'alarmed' : 'annoyed', talk: .22, lx: 1, earBack: .6, blink: false });
        const [mx, my] = mouthOf(xl); heldCollar(mx + 6, my, 1.5, -1, Math.sin(t * 6) * .4 * Math.exp(-d)); });
      SK.at(250 - 40 * u, FY - hop, -.2 * (1 - u), TR, () => noCollar(() => R.walk({ dist: 875 - 40 * u / TR, face: d < .8 ? 'alarmed' : 'neutral', lx: 1, ly: -.2, earBack: .45 * (1 - ramp(d, .6, 1.2)), puff: .5 * (1 - ramp(d, .4, 1.4)), blink: false })));
      for (let i = 0; i < 9; i++) { const ph = d * 1.5 - i * .03; if (ph > 0 && ph < 1) { c.save(); c.globalAlpha = 1 - ph; c.fillStyle = i % 2 ? '#9fd0ff' : GOLD; c.beginPath(); c.arc(560 + (rnd(i) - .5) * 700 * ph, 930 - ph * 300 * rnd(i + 4) + ph * ph * 330, 11, 0, TAU); c.fill(); c.restore(); } }
      big('SNAP!', T.snap, T.snap + 1.0, { size: 250, col: GOLD, y: 640, italic: true, rot: -.06 });
      const [mx, my] = mouthOf(LTX); glow(mx - 40, my + 60, 140, 'rgba(120,180,255,.95)', ease(t, T.holding - .2, T.holding + .2) * (.5 + .2 * Math.sin(t * 7)));
    }
    clanBelow(t, T.leaps - 5, { face: (i) => (t >= T.snap ? 'alarmed' : i % 2 ? 'cocky' : 'neutral'), stir: true, ear: t >= T.snap ? .5 : 0, talk: (i) => (t > T.roll && t < T.snap ? .3 + .5 * Math.abs(Math.sin(t * 12 + i)) : 0) });
    say('RUSTY ATTACKS', T.leaps - .1, T.bites - .45, '#ff7a66');
    say('THE COLLAR, IN HIS TEETH', T.bites - .25, T.breathe - .35, '#8fc4ff');
    say('HE CAN’T BREATHE', T.breathe - .2, T.weight - .45, '#ff7a66');
    say('HIS WHOLE WEIGHT BACK', T.weight - .3, T.snap - .05, GOLD);
    say('LEFT HOLDING A BROKEN COLLAR', T.holding - .3, T.why, '#8fc4ff', 50);
  }

  /* ================================================================ 7: why it matters */
  function whyScene(t) {
    if (t < T.why || t >= T.clever) return;
    const c = g(), A = T.choke - .35, B = T.free - .35;
    day(.3); floor(CX, FY, 540, 'rgba(255,200,120,.5)');
    if (t < A) { // the mark of his owners, in Longtail's mouth: the line from it back to the house
      const z = 1.3 + .1 * ramp(t, T.why, A), [mx, my] = mouthOf(LTX);
      zoomAt(mx, my, z, () => { longtailHolding(t); SK.at(260, FY, 0, TR, () => noCollar(() => R.walk({ dist: 875, face: 'annoyed', lx: 1, ly: -.1, earBack: .3, blink: false }))); });
      const p = ease(t, T.mark - .3, T.mark + .3), hx = 260, hy = 560; house(hx, hy, 1.5, p);
      if (p > 0) { c.save(); c.globalAlpha = p; c.setLineDash([26, 18]); c.lineDashOffset = -t * 70; c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = '#9fd0ff'; c.shadowColor = '#3f8cff'; c.shadowBlur = 20; c.beginPath(); c.moveTo(mx - 30, my + 90); c.quadraticCurveTo(560, 600, hx + 40, hy + 96); c.stroke(); c.restore(); }
      glow(mx - 30, my + 80, 160, 'rgba(120,180,255,.95)', .5 + .2 * Math.sin(t * 7));
    } else if (t < B) { // he used it to choke him
      zoomAt(590, 1000, 1.18, () => tugPose(t, 1, Math.sin(t * 47) * 6));
      const gr = c.createRadialGradient(CX, 960, 260, CX, 960, 1100); gr.addColorStop(0, 'rgba(160,0,0,0)'); gr.addColorStop(1, `rgba(170,10,10,${.4 + .15 * Math.sin(t * 9)})`); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    } else { // instead, he set him free: bare-necked, in the light; the house falls away
      const free = ease(t, T.free - .2, T.free + .4), s = 1.22;
      sunShaft(CX - 80, FY, free);
      noCollar(() => SK.at(CX - 80, FY, 0, s, () => R.sit({ face: free > .3 ? 'happy' : 'neutral', lx: 0, ly: -.3, up: .3 * free, blink: false })));
      glow(CX - 80, FY - 232 * s + 20, 210, 'rgba(255,210,110,.95)', free * (.5 + .2 * Math.sin(t * 6)));
      const fall = ramp(t, T.free, T.free + .8); house(880, 560 - fall * 60, 1.2, 1 - fall);
      big('FREE', T.free - .05, T.clever, { size: 250, col: GOLD, y: 545 });
    }
    say('WHY DOES IT MATTER?', T.why + .05, T.mark - .45, GOLD);
    say('THE MARK OF HIS OWNERS', T.mark - .3, A - .1, '#8fc4ff');
    say('HE USED IT TO CHOKE HIM', A, B - .1, '#ff7a66');
    say('IT SET HIM FREE', B, T.clever - .1, GOLD);
  }

  /* ================================================================ 8: Bluestar leaps down: a sign from StarClan */
  function cleverScene(t) {
    if (t < T.clever || t >= T.name) return;
    // Bluestar hops down off the Highrock (behind them, left of centre) and lands between them, facing Longtail; the collar
    // goes from his mouth to the ground at her paws; nobody touches anybody.
    const land = T.clever + .7, bx = 360, LX2 = 955, top = [420, 690], BS = .78, LS2 = .76;
    day(.26); floor(CX, FY, 540, 'rgba(255,200,120,.5)');
    highrock(top[0], top[1]);
    if (t < land) { const u = ramp(t, T.clever - .05, land), x = lerp(top[0] - 40, bx, u), y = lerp(top[1] - 10, FY, E.in(u)) - Math.sin(u * Math.PI) * 40; // nose first off the rock; the last of the drop as a landing crouch, so her reach never touches Longtail
      if (u < .72) SK.at(x, y, .85 * (1 - u), [BS, BS], () => BL.leap({ face: 'stern' })); else SK.at(x, y, 0, [BS, BS], () => BL.walk({ dist: 875, crouch: .5 * (1 - ramp(u, .72, 1)), face: 'stern', lx: 1, ly: .3, blink: false })); }
    else { dust(bx, FY, land - .05, 7); SK.at(bx, FY, 0, [BS, BS], () => BL.walk({ dist: 875, face: 'stern', lx: 1, ly: .3, talk: t > T.sign - .4 && t < T.argues + .3 ? .15 + .5 * Math.abs(Math.sin(t * 12)) : 0, blink: false })); }
    const take = ease(t, land + .1, land + .6), mx = LX2 - 331 * LS2, my = FY - 286 * LS2; // Longtail at .76 here: his jaws
    SK.alpha(1, () => { LT('walk', LX2, FY, LS2, { flip: true, dist: 110, crouch: .28, face: 'annoyed', talk: take < 1 ? .22 : 0, lx: take < 1 ? 1 : -.2, ly: take < 1 ? 0 : .6, earBack: take < 1 ? .6 : .8, blink: false }); if (take <= 0) heldCollar(mx + 6, my, 1.35, -1, 0); });
    if (take > 0) brokenCollar(lerp(mx - 20, 655, take), lerp(my + 30, FY - 50, take) - Math.sin(take * Math.PI) * 90, 1.5, 1, .1);
    // Rusty is not in this shot: it is Bluestar's; he steps into the light in the next
    const st = ease(t, T.sign - .3, T.sign + .4);
    if (st > 0) { for (let i = 0; i < 18; i++) SK.sparkle(70 + rnd(i + 80) * 940, 480 + rnd(i + 90) * 360, 30 + rnd(i) * 26, st * (.5 + .5 * Math.sin(t * 3 + i)), i + 70, '#e6f0ff'); glow(CX, 560, 520, 'rgba(200,220,255,.9)', st * .3); }
    clanBelow(t, T.clever - 9, { face: () => (t > T.argues - .3 ? 'neutral' : 'alarmed'), ear: 0 });
    say('BLUESTAR IS CLEVER', T.clever + .05, T.sign - .35, '#cfe3ff');
    say('“A SIGN FROM STARCLAN”', T.sign - .2, T.argues - .5, '#e6f0ff');
    say('NO CAT ARGUES', T.argues - .35, T.name, GOLD);
  }

  /* ================================================================ 9: the shaft of sunlight; Firepaw; her eyes flash; the prophecy */
  function stars(a) { const c = g(), t = SK.T; for (let i = 0; i < 80; i++) { const x = rnd(i + 200) * W, y = rnd(i + 300) * H * .62, tw = .35 + .65 * Math.abs(Math.sin(t * (1 + rnd(i) * 2.4) + i)); c.save(); c.globalAlpha = Math.min(1, a * tw * .85); c.fillStyle = '#f4f8ff'; c.shadowColor = '#cfe3ff'; c.shadowBlur = 10; c.beginPath(); c.arc(x, y, 1.6 + rnd(i + 5) * 2.6, 0, TAU); c.fill(); c.restore(); } }
  function shootingStar(t0, d, from, to) {
    const t = SK.T, u = (t - t0) / d; if (u < 0 || u > 1.25) return;
    const c = g(), e = E.out(clamp(u)), x = lerp(from[0], to[0], e), y = lerp(from[1], to[1], e), tu = clamp(e - .3 - Math.max(0, u - 1) * 2.2), tx = lerp(from[0], to[0], tu), ty = lerp(from[1], to[1], tu), fade = 1 - clamp((u - .9) / .35);
    const gr = c.createLinearGradient(tx, ty, x, y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,246,214,.95)');
    c.save(); c.globalAlpha = fade; c.lineCap = 'round'; c.strokeStyle = gr; c.lineWidth = 16; c.shadowColor = '#ffe9b0'; c.shadowBlur = 44; c.beginPath(); c.moveTo(tx, ty); c.lineTo(x, y); c.stroke();
    c.fillStyle = '#fffdf2'; c.shadowBlur = 70; c.beginPath(); c.arc(x, y, 19, 0, TAU); c.fill(); c.restore();
    SK.sparkle(x, y, 110, fade, 5, '#fff6d0');
  }
  function nameScene(t) {
    if (t < T.name || t >= T.rav) return;
    const c = g();
    if (t < T.close) { // he steps into the light, on four legs
      day(.22); const x = lerp(140, 470, ease(t, T.name, T.close - .25, E.out)), s = .95;
      sunShaft(470, FY, ease(t, T.name, T.name + .5));
      noCollar(() => SK.at(x, FY, 0, s, () => R.walk({ dist: (x - 470) / s + 875, face: 'neutral', lx: 1, ly: -.3, blink: false })));
      brokenCollar(800, FY - 60, 1.6, 1, .1);
      SK.at(960, FY, 0, [-.6, .6], () => BL.walk({ dist: 875, face: 'warm', lx: 1, blink: false }));
    } else if (t < T.eyes) { // closer: he sits in it and his fur blazes; his new name
      day(.14); sunShaft(CX, 1290, 1); embers(CX, 1300, 1);
      const s = 1.3 * (1 + .05 * ramp(t, T.close, T.eyes));
      noCollar(() => SK.at(CX, 1292, 0, s, () => R.sit({ face: t > T.named - .2 ? 'happy' : 'neutral', lx: 0, ly: -.15, up: .3, blink: false })));
      glow(CX, 1000, 520, 'rgba(255,140,40,.9)', .32 + .1 * Math.sin(t * 5));
      big('FIREPAW', T.named - .05, T.eyes + .05, { size: 140, col: AMBER, y: 530 });
    } else if (t < T.sky) { // Bluestar, close: "Fire." Her eyes flash
      day(.2); glow(CX, 900, 560, 'rgba(255,150,60,.9)', .3);
      const s = 2.1 * (1 + .05 * ramp(t, T.eyes, T.sky)), fl = ease(t, T.flash - .1, T.flash + .1) * (1 - ease(t, T.flash + .6, T.flash + 1.2));
      SK.at(CX, 1075, Math.sin(t * 1.3) * .03, s, () => BL.head({ face: 'stern', lx: -.2, ly: .1, blink: false }));
      if (fl > 0) { SK.sparkle(CX - 80, 1030, 120, fl, 11, '#e6f4ff'); SK.sparkle(CX + 80, 1030, 120, fl, 12, '#e6f4ff'); glow(CX, 1030, 300, 'rgba(200,230,255,.9)', fl * .5); }
      big('FIRE', T.fire2 - .05, T.flash + .2, { size: 240, col: AMBER, y: 560 });
    } else { // the sky: the night StarClan sent it
      dim(.82, '4,8,20'); stars(ease(t, T.sky, T.sky + .4));
      shootingStar(T.sky + .05, 1.1, [W * .05, 240], [W * .85, 760]);
      const p = ease(t, T.proph - .2, T.proph + .3), words = ['Fire', 'alone', 'can save', 'our Clan.'];
      c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 700 112px "Playfair Display"'; c.shadowColor = 'rgba(255,200,120,.8)'; c.shadowBlur = 30;
      words.forEach((wd, i) => { const q = ease(t, T.proph - .15 + i * .26, T.proph + .1 + i * .26); if (q <= 0) return; c.globalAlpha = q; c.fillStyle = i ? CREAM : AMBER; c.fillText(wd, CX, 620 + i * 124 + (1 - q) * 30); });
      c.restore();
      SK.alpha(p * .95, () => { SK.at(350, 1200, 0, .9, () => SP.head({ face: 'neutral', lx: .3, ly: -.6, blink: false })); SK.at(730, 1200, 0, .9, () => BL.head({ face: 'stern', lx: -.3, ly: -.6, blink: false })); });
    }
    say('A SHAFT OF SUNLIGHT', T.name + .05, T.blazes - .3, GOLD);
    say('HIS FUR BLAZES LIKE FIRE', T.blazes - .15, T.named - .25, AMBER);
    say('HIS NEW NAME', T.named - .1, T.eyes, GOLD, 48);
    say('HER EYES FLASH', T.flash - .05, T.weKnow - .2, '#cfe3ff');
    say('WE KNOW WHY', T.weKnow - .05, T.proph - .3, GOLD);
    say('THE PROPHECY', T.proph - .2, T.rav, AMBER);
  }

  /* ================================================================ 10-11: Ravenpaw, alone; "Where's Tigerclaw?"; three words */
  const HRX = 770, HRY = 830; // the Highrock right of centre; he climbs its face from the ground in front of it
  function ravenScene(t) {
    if (t < T.rav || t >= T.tig) return;
    const c = g(), dead = ease(t, T.deadW[0] - .15, T.deadW[0] + .3);
    day(.24 + .25 * dead);
    c.save(); const z = 1 + .065 * ease(t, T.rav, T.tig, E.lin), zx = CX + 60; c.translate(zx, FY); c.scale(z, z); c.translate(-zx, -FY); // a slow push in; everyone stays in frame
    floor(CX, FY, 540, 'rgba(255,200,120,.5)');
    highrock(HRX, HRY);
    SK.at(HRX - 130, HRY + 8, 0, .58, () => BL.sit({ face: dead > .3 ? 'sad' : t > T.staggers ? 'worried' : 'stern', lx: t > T.climbs ? .9 : .6, ly: t > T.climbs ? 0 : .6, blink: false }));
    // Firepaw, happy, then not; Graypaw beside him asks the question
    SK.at(130, FY, 0, .8, () => noCollar(() => R.sit({ face: t > T.staggers + .3 ? 'alarmed' : 'happy', lx: t > T.staggers ? .9 : .2, ly: t > T.climbs ? -.6 : -.1, earBack: dead * .6, blink: false })));
    const gTalk = t > T.whyAlone - .05 && t < T.where + .5 ? .25 + .65 * Math.abs(Math.sin(t * 14)) : 0;
    oakSits(575, FY, .7, t);
    SK.at(350, FY, 0, .6, () => GP.sit({ face: t > T.staggers ? 'alarmed' : 'happy', lx: t > T.staggers ? .8 : -.3, ly: t > T.climbs ? -.6 : -.1, talk: gTalk, earBack: dead * .5, blink: false }));
    // the Clan still calling his new name
    const call = 1 - ease(t, T.staggers - .3, T.staggers + .2);
    if (call > 0) for (let i = 0; i < 5; i++) { const ph = ((t - T.rav) * .8 + i * .37) % 1.4; if (ph < 1) { c.save(); c.globalAlpha = Math.sin(ph * Math.PI) * call; c.fillStyle = '#fff3cf'; c.strokeStyle = '#0c1a22'; c.lineWidth = 8; c.lineJoin = 'round'; c.font = '700 66px "Caveat"'; c.textAlign = 'center'; const x = 170 + ((i * 230) % 760), y = 1080 - ph * 330; c.strokeText('Firepaw!', x, y); c.fillText('Firepaw!', x, y); c.restore(); } }
    // Ravenpaw: in from the right, alone, staggering, bleeding; then up the Highrock in two scrambling bounds
    const va = ease(t, T.staggers - .35, T.staggers);
    if (va > 0) {
      const s = .5, A0 = T.staggers - .35, A1 = T.climbs - .1, B1 = T.climbs + .45, C1 = T.climbs + 1.0, X1 = 860;
      const topX = HRX + 150, topY = HRY + 20, midX = HRX + 120, midY = HRY + 230;
      let x, y, rot = 0, pose = 'walk', cr = .2;
      if (t < A1) { x = lerp(1250, X1, ease(t, A0, A0 + 2.2, E.out)); y = FY; rot = Math.sin(t * 6) * .05; }
      else if (t < B1) { const u = ramp(t, A1, B1); x = lerp(X1, midX, u); y = lerp(FY, midY, u) - Math.sin(u * Math.PI) * 90; pose = u > .15 && u < .85 ? 'leap' : 'walk'; rot = .45; cr = .5; }
      else if (t < C1) { const u = ramp(t, B1, C1); x = lerp(midX, topX, u); y = lerp(midY, topY, u) - Math.sin(u * Math.PI) * 90; pose = u > .15 && u < .85 ? 'leap' : 'walk'; rot = .55; cr = .5; }
      else { x = topX; y = topY; }
      const talk = t > T.deadW[0] - .05 && t < T.deadEnd ? .25 + .7 * Math.abs(Math.sin(t * 15)) : 0;
      for (let k = 0; k < 9; k++) { const tk = A0 + k * .28; if (tk > t || tk > A1) continue; const px = lerp(1250, X1, ease(tk, A0, A0 + 2.2, E.out)); c.save(); c.globalAlpha *= .85; c.fillStyle = '#a3171b'; c.beginPath(); c.ellipse(px + (k % 2 ? 14 : -10), FY + 6, 11, 5, 0, 0, TAU); c.fill(); c.restore(); }
      SK.TAIL_TIP = '#f2f2ee'; try { SK.alpha(va, () => warrior('raven', x, y, s, -1, { dist: (1250 - x) / s + 150, crouch: cr, face: dead > .3 ? 'sad' : 'alarmed', talk, lx: 1, ly: t > C1 ? .5 : 0, puff: .2 }, pose, rot)); } finally { SK.TAIL_TIP = null; } // rot > 0: nose up the rock; jet black with a white tail tip
      glow(x - 60, y - 120, 110, 'rgba(210,20,30,.8)', va * (.35 + .1 * Math.sin(t * 6)));
      plate('RAVENPAW', 830, ease(t, T.raven - .1, T.raven + .2) * (1 - ease(t, T.gray - .3, T.gray)), '#c0c0d0');
    }
    c.restore();
    // three words: three empty slots, filled as he says them
    const sl = ease(t, T.three - .1, T.three + .3);
    if (sl > 0) {
      const xs = [CX - 300, CX + 60, CX + 310], ws = ['REDTAIL', 'IS', 'DEAD'], wd = [330, 120, 260];
      ws.forEach((wrd, i) => { const on = ease(t, T.deadW[i] - .05, T.deadW[i] + .12), x = xs[i];
        c.save(); c.globalAlpha = sl; c.fillStyle = on > 0 ? 'rgba(90,8,10,.88)' : 'rgba(6,13,18,.85)'; rr(c, x - wd[i] / 2, 300, wd[i], 120, 14); c.fill(); c.strokeStyle = '#ff5a4a'; c.lineWidth = 4; c.stroke(); c.restore();
        if (on > 0) caps(wrd, x, 362, 74 * (1 + .12 * (1 - on)), { a: on, col: '#ffe3dd', wt: 700, ls: 5 }); }); // fits its box at every size
    }
    clanBelow(t, T.rav - 9, { face: () => (dead > .3 ? 'sad' : t > T.staggers ? 'alarmed' : 'happy'), stir: t < T.staggers, talk: (i) => (call > 0 && i % 2 ? .3 + .5 * Math.abs(Math.sin(t * 9 + i)) : 0), ear: dead * .5 });
    say('THE CLAN CALLS HIS NAME', T.rav + .05, T.staggers - .3, GOLD);
    say('ALONE, AND BLEEDING', T.staggers - .15, T.gray - .25, '#ff7a66');
    say('WHY IS HE ALONE?', T.whyAlone - .1, T.where - .2, '#cfe3ff');
    say('WHERE’S TIGERCLAW?', T.where - .1, T.climbs - .1, '#ff9a5a', 60);
  }

  /* ================================================================ 12: Tigerclaw walks in through the gorse, carrying Redtail's body */
  /** Redtail's body, limp, hanging horizontally from the jaws at (jx, jy) by the scruff: the head dropped below the jaws, the body
   *  stretched out ahead, legs hanging, the long fox-red tail curving down to drag on the ground behind him. Eyes shut, no smile.
   *  In the series' ink and wash, in his own colours (nothing washed over him). sw: a little swing as he is carried. */
  function limpRedtail(jx, jy, sw) {
    const S = SK.S, ink = SK.ink, wash = SK.wash, flat = { dx: 0, dy: 0, tex: false }, G = FY;
    const FUR = '#7a3c22', DARK = '#2a1a14', PATCH = '#a4521f', CREAMC = '#d9b894', TAIL = '#e0621e', TIP = '#80300c';
    const tube = (pts, wd, col, seed) => { ink(pts, { w: wd + 9, seed, jit: .6, taper: false, dbl: false }); ink(pts, { w: wd, col, seed: seed + 1, jit: .6, taper: false, dbl: false }); };
    const curve = (a, b, c2, n = 10) => { const out = []; for (let i = 0; i <= n; i++) { const u = i / n; out.push([(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c2[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c2[1]]); } return out; };
    // dragged: the front half lifted by the scruff, the body on its side sloping down to the rump on the ground; the pale belly
    // shows; the hind legs and the tail trail flat along the ground behind; the front legs dangle, bent, paws curled
    const sh = [jx - 30, jy + 44], rump = [jx - 205, G - 44 + sw * .3];
    const tl = curve([rump[0] - 10, rump[1] + 18], [rump[0] - 60, G - 4], [rump[0] - 118 + sw, G - 10], 12);     // the fox-red tail along the ground
    tube(tl, 22, TAIL, 901); tube(tl.slice(-4), 19, TIP, 903);
    tube(curve([rump[0] + 14, rump[1] + 22], [rump[0] - 24, G - 10], [rump[0] - 62, G - 8]), 18, FUR, 905); wash(S.ellC(rump[0] - 66, G - 8, 13, 8), CREAMC, flat);     // hind legs, trailing flat
    tube(curve([rump[0] + 34, rump[1] + 28], [rump[0] + 4, G - 6], [rump[0] - 30, G - 4]), 18, PATCH, 907); wash(S.ellC(rump[0] - 34, G - 4, 13, 8), CREAMC, flat);
    const bd = [[jx + 6, jy + 16], [sh[0] - 40, sh[1] - 4], [rump[0] + 70, rump[1] - 38], [rump[0] + 4, rump[1] - 24], [rump[0] - 14, rump[1] + 4], [rump[0] + 10, rump[1] + 26], [rump[0] + 80, rump[1] + 20], [sh[0] - 30, sh[1] + 56], [jx - 8, jy + 66]];
    wash(bd, FUR, { seed: 913, dx: 3, dy: 2 });
    wash([[sh[0] - 24, sh[1] + 50], [rump[0] + 78, rump[1] + 16], [rump[0] + 60, rump[1] + 2], [sh[0] - 20, sh[1] + 30]], CREAMC, flat); // the pale belly, turned up a little
    wash(S.ellC((sh[0] + rump[0]) / 2 + 10, (sh[1] + rump[1]) / 2 - 12, 30, 15, .6), DARK, flat); wash(S.ellC(rump[0] + 34, rump[1] - 16, 24, 14, .6), PATCH, flat); wash(S.ellC(sh[0] - 14, sh[1] + 8, 16, 12), DARK, flat); // tortoiseshell patches
    ink(bd.concat([bd[0]]), { w: 4, seed: 915, dbl: false });
    // the front legs, dangling limp: bent at the wrist, paws curled under, not standing on anything
    tube(curve([sh[0] - 10, sh[1] + 44], [sh[0] + 4 + sw * .3, sh[1] + 86], [sh[0] + 26 + sw * .5, sh[1] + 100]), 15, FUR, 909); wash(S.ellC(sh[0] + 30 + sw * .5, sh[1] + 100, 11, 8, .4), CREAMC, flat);
    tube(curve([sh[0] - 34, sh[1] + 50], [sh[0] - 26 + sw * .3, sh[1] + 94], [sh[0] - 6 + sw * .5, sh[1] + 110]), 15, PATCH, 911); wash(S.ellC(sh[0] - 2 + sw * .5, sh[1] + 110, 11, 8, .4), CREAMC, flat);
    // the head, dropped below the jaws, nose down: an ear limp, eyes shut (a flat line), no mouth line
    SK.at(jx - 18, jy + 70, -1.35, .9, () => {
      wash(S.ellC(0, 0, 44, 38), FUR, { seed: 921, dx: 2, dy: 2 }); wash(S.ellC(-16, -16, 18, 14), DARK, flat);
      wash(S.poly([[10, -30], [34, -50], [30, -18]], true), FUR, flat); ink(S.poly([[10, -30], [34, -50], [30, -18]], true), { w: 3, seed: 923, dbl: false });
      wash(S.ellC(-36, 16, 24, 18), CREAMC, flat); ink(S.ell(-36, 16, 24, 18), { w: 3, seed: 925, dbl: false });
      ink(S.ell(0, 0, 44, 38), { w: 4, seed: 927, dbl: false });
      ink(S.line(-18, -2, 2, 0), { w: 4, seed: 929, dbl: false });
      wash(S.poly([[-58, 14], [-50, 10], [-52, 20]], true), '#3a1a10', flat);
    });
  }
  function tigerScene(t) {
    if (t < T.tig || t >= T.next) return;
    const c = g();
    day(.42); { const gr = c.createRadialGradient(CX, 960, 300, CX, 960, 1150); gr.addColorStop(0, 'rgba(8,10,18,0)'); gr.addColorStop(1, 'rgba(8,10,18,.62)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); } // the background goes cold and dark; the cats keep their colours
    floor(CX - 60, FY, 560, 'rgba(230,220,200,.3)');
    // the tunnel through the gorse he comes out of, at the far right
    for (let i = 0; i < 2; i++) gorse(1060 + i * 170, FY - 80 - i * 30, .8, t, 40 + i * 9);
    { const tw = 170, th = 150, tx = 1180; c.save(); c.translate(tx, FY - 70); c.fillStyle = 'rgba(4,10,4,.95)'; c.beginPath(); c.moveTo(-tw / 2, 0); c.quadraticCurveTo(-tw / 2, -th, 0, -th); c.quadraticCurveTo(tw / 2, -th, tw / 2, 0); c.closePath(); c.fill(); c.restore(); }
    // Oakheart, sitting calmly a little further back, on RiverClan's blue light: Tigerclaw walks right past him
    oakSits(995, FY - 150, .52, t);
    // Tigerclaw, the biggest cat here, out of the gorse and walking left with Redtail's body hanging from his jaws
    const S = .86, cr = .3, x = lerp(1330, 592, ease(t, T.tig, T.already - .2, E.out)), moving = t < T.already - .4;
    const jx = x - 292 * S / .92, jy = FY - 236 * S / .92, sw = moving ? Math.sin(t * 5.5) * 5 : 0;
    shadowOn(jx - 120, FY, 170, .7); shadowOn(x, FY, 220);
    limpRedtail(jx, jy, sw);
    SK.at(x, FY, 0, [-S, S], () => TC.walk({ dist: (1330 - x) / S + 875 - 738 / S, crouch: cr, face: t > T.story - .3 ? 'cocky' : 'stern', lx: 1, ly: .2, blink: false }));
    clanBelow(t, T.tig - 9, { face: () => 'alarmed', ear: .5 });
    plate('TIGERCLAW', 600, ease(t, T.tig + .3, T.tig + .6) * (1 - ease(t, T.already - .4, T.already - .1)), '#ff9a5a');
    say('TIGERCLAW', T.tig + .05, T.carrying - .2, '#ff9a5a');
    say('CARRYING REDTAIL’S BODY', T.carrying - .1, T.already - .25, '#ff7a66');
    big('HE ALREADY', T.already - .05, T.next, { size: 120, col: CREAM, y: 560 });
    big('HAS A STORY', T.story - .25, T.next, { size: 120, col: '#ff9a5a', y: 700 });
  }

  /* ================================================================ 13: next, and the ask */
  function outro(t) {
    if (t < T.next) return;
    const c = g(), S0 = T.sub - .25;
    if (t < S0) {
      dim(.45);
      caps('NEXT', CX, 470, 60, { col: AMBER, ls: 12, wt: 700 });
      const row = (str, y, col, t0, size = 100) => { const p = E.out(ramp(t, t0, t0 + .25)); if (p <= 0) return; c.save(); c.globalAlpha = p; c.translate(CX, y + (1 - p) * 40); c.font = `900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 30; c.fillStyle = col; c.fillText(str, 0, 0); c.restore(); };
      row('Tigerclaw’s story', 590, CREAM, T.next + .2, 92); row('at Sunningrocks', 710, GOLD, T.sunning - .3, 92);
      const ta = ease(t, T.next + .1, T.next + .5);
      if (ta > 0) { glow(CX, 1040, 380, 'rgba(255,90,60,.9)', ta * .4); SK.alpha(ta, () => SK.at(CX, 1060 + (1 - ta) * 60, Math.sin(t * 1.4) * .04, 1.55, () => TC.head({ face: 'cocky', lx: -.3, blink: false }))); }
      return;
    }
    // the ask: the channel's card, and the button pressed as the sentence ends
    dim(.66);
    const p = E.back(ramp(t, S0, S0 + .3)), press = ramp(t, T.end - .45, T.end - .3), done = t >= T.end - .3, cy = 800 + Math.sin(t * 2.6) * 12;
    c.save(); c.translate(CX, cy); c.scale(p, p);
    c.fillStyle = 'rgba(8,15,21,.94)'; rr(c, -440, -330, 880, 700, 44); c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,179,71,.6)'; c.stroke();
    c.save(); c.beginPath(); c.arc(0, -150, 132, 0, TAU); c.fillStyle = '#2b4a3a'; c.fill(); c.clip(); noCollar(() => SK.at(0, -128, 0, .92, () => R.head({ face: 'happy', blink: false, tilt: Math.sin(t * 3) * .12, lx: Math.sin(t * 2) * .6 }))); c.restore();
    c.lineWidth = 8; c.strokeStyle = AMBER; c.beginPath(); c.arc(0, -150, 132, 0, TAU); c.stroke();
    c.restore();
    SK.at(CX, cy, 0, p, () => caps('Warrior Cats Animated', 0, 60, 66, { col: '#fff7e6', wt: 700, ls: 2 }));
    const bs = p * (1 - .07 * Math.sin(press * Math.PI));
    c.save(); c.translate(CX, cy + 220); c.scale(bs, bs); c.fillStyle = done ? '#3a444d' : '#e0332b'; rr(c, -250, -62, 500, 124, 62); c.fill(); c.restore();
    SK.at(CX, cy + 220, 0, bs, () => caps(done ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 3, done ? 50 : 58, { col: '#fff', wt: 700, ls: 5 }));
  }

  /* ---------------------------------------------------------------- the strap on top, and Rusty's four tests */
  const TESTS = [[-1, 'FOUGHT BACK'], [-1, 'SAID SORRY'], [T.test3, 'KEPT UP'], [T.test4, 'STOOD HIS GROUND']];
  function strap(t) {
    const a = ease(t, T.meet - .02, T.meet + .28, E.out) * (1 - ease(t, T.sub - .3, T.sub)); if (a <= 0) return;
    const c = g(), y = 118 - (1 - a) * 30;
    c.save(); c.globalAlpha = a; shade(0, 330, .8); c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, CX - 482, y - 50, 964, 100, 16); c.fill(); c.fillStyle = AMBER; c.fillRect(CX - 482, y - 50, 9, 100); c.restore();
    caps(TXT.strap, CX + 4, y + 2, 56, { a, col: '#fff7e6', wt: 700, ls: 8 });
    // the four tests: a paw print each, lit once passed; the count gives way to the name
    const ta = a * (1 - ease(t, T.named - .6, T.named - .1)); if (ta <= 0) return;
    caps('RUSTY’S TESTS', 290, 244, 44, { a: ta, col: AMBER, wt: 700, ls: 5 });
    TESTS.forEach(([tt, label], i) => {
      const on = t >= tt, p = on ? (tt < 0 ? 1 : E.back(ramp(t, tt, tt + .35))) : 0, px = 580 + i * 110, py = 244, s = on ? 1.5 + .4 * p * Math.max(0, 1 - (t - tt) / .6) : 1.5;
      if (on && tt > 0) glow(px, py, 110, 'rgba(255,180,70,.9)', .5 * Math.max(0, 1 - (t - tt) / .8) * ta);
      c.save(); c.globalAlpha = ta; c.translate(px, py); c.scale(s, s); c.fillStyle = on ? AMBER : 'rgba(255,243,226,.26)';
      c.beginPath(); c.ellipse(0, 6, 12, 10, 0, 0, TAU); c.fill(); for (const [dx, dy] of [[-13, -8], [-5, -15], [5, -15], [13, -8]]) { c.beginPath(); c.arc(dx, dy, 5, 0, TAU); c.fill(); }
      c.restore();
    });
  }
  function overlay(t) {
    hook(t); meet(t); runScene(t); waterScene(t); ravineScene(t); campScene(t); fightScene(t); whyScene(t); cleverScene(t); nameScene(t); ravenScene(t); tigerScene(t); outro(t);
    strap(t);
    say('TEST 4 · HE STOOD HIS GROUND', T.test4 - .05, T.holding - .35, GOLD, 50);
    for (const tc of [T.meet, T.run, T.water, T.down, T.camp, T.leaps - .12, T.bites - .3, T.snap, T.why, T.choke - .35, T.free - .35, T.clever, T.name, T.close, T.eyes, T.sky, T.rav, T.deadW[0], T.tig, T.next, T.sub - .25]) flash(tc);
  }

  SK.film({
    duration: DUR, camera, speedLines: false, fadeOut: .5, overlay,
    draw(t) { SK.image('map', MW / 2, MH / 2, MW, MH); grade(t); onMap(t); },
  });
})();
