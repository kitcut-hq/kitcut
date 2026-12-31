/* Warriors: Into the Wild, told by the map -- place 2 of 12: Twolegplace (chapters 1 to 3), explained.

   The same film as place 1 (film/film.js): one picture, the illustrated territory map (images/map.jpg,
   4417 x 2475), whose pixels are the world; the camera travels over it; names are lettered by the film;
   cats are the series' own faces (cast/), alone on the map with a soft halo and their Clan's colour as a light under them; night is a grade laid over the map.
   One narrator tells it, and explains it: what happens, then why (the questions come up as chips, and
   Rusty's four tests are ticked off top right). A cat the narrator quotes gets its portrait card in a
   lower corner with the words, and its mouth moves. Every cue hangs on a spoken word. */
(function () {
  'use strict';
  const { E, clamp } = SK;
  SK.setStyle('clean', { handheld: .55, grain: .3, vignette: .34, vignetteRGB: '4,8,14' });
  SK.C.paper = '#070d12';
  const W = SK.W, H = SK.H, MW = 4417, MH = 2475, TAU = Math.PI * 2;
  const g = () => SK.ctx();
  const ramp = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (t, a, b, e = E.inOut) => e(ramp(t, a, b));
  const lerp = (a, b, u) => a + (b - a) * u;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------------------------------------------------------------- the clock, on the narrator's words */
  const L = (i) => SK.line(i) || { start: 0, end: 0 };
  const w = (li, word, n = 0) => SK.w(li, word, L(li).start, 's', n);
  const T = {
    proph: ['fire', 'alone', 'can', 'save', 'our', 'clan'].map(k => w(0, k)), l0end: L(0).end,
    house: w(1, 'house'), title: L(2).start, told: w(2, 'told'), place: w(2, 'place'), twoName: w(2, 'twolegplace'),
    look: L(3).start, edge: w(3, 'edge'), side1: w(3, 'one'), bed: w(3, 'bed'), bowl: w(3, 'bowl'), other: w(3, 'other'), dreams: w(3, 'dreams'),
    why1: L(4).start, unhappy: w(4, 'unhappy'), pushing: w(4, 'pushing'), pulling: w(4, 'pulling'),
    smudge: w(5, 'smudge'), wild: w(5, 'woods'), l5end: L(5).end,
    jumps: w(6, 'jumps'), bell: w(6, 'bell'), remBell: w(6, 'remember'), okay: L(6).end,
    past: L(7).start, smells: w(7, 'stalks'), jingles: w(7, 'bell'), gone: w(7, 'away'),
    hits: w(8, 'hits'), claws: w(8, 'claws'), teeth: w(8, 'teeth'), wriggles: w(8, 'wriggles'), runs: w(8, 'runs'),
    moment: w(9, 'moment'), spins: w(9, 'turns', 1), fights: w(9, 'fights'),
    crashes: w(10, 'crashes'), tumbles: w(10, 'tumbles'), kitty: w(10, 'grinning'), iam: w(10, 'graypaw'), l10end: L(10).end,
    why2: L(11).start, thief: w(11, 'thief'),
    alone: w(12, 'alone'), bluestar: w(12, 'bluestar'), lionheart: w(12, 'lionheart'), watching: w(12, 'watching'), test1: w(12, 'test'), l12end: L(12).end,
    wants: L(13).start, sent: w(13, 'sent'), home: w(13, 'home'), wrong: w(13, 'wrong'), surely: w(13, 'surely'), l13end: L(13).end,
    blaze: L(14).start, never: w(14, 'there'), neverEnd: L(14).end,
    spring: w(15, 'spring'), scarce: w(15, 'scarce'), survive: w(15, 'survive'), fun: w(15, 'fun'), argue: w(15, 'argue'), sorry: w(15, 'sorry'), l15end: L(15).end,
    waitFor: L(16).start, fence16: w(16, 'fence'), offer: w(16, 'offer'), join: w(16, 'join'), joinEnd: L(16).end,
    why3: L(17).start, sunW: w(17, 'sunningrocks'), outnum: w(17, 'outnumbered'), proud: w(17, 'proud'),
    worlds: L(18).start, paw18: w(18, 'paw'), gardens: w(18, 'gardens'), sunhigh: w(18, 'sunhigh'), l18end: L(18).end,
    night: L(19).start, dream: w(19, 'dream'), yellow: w(19, 'yellow'), l19end: L(19).end,
    morning: L(20).start, tells: w(20, 'smudge'), touch: w(20, 'touch'), sun2: w(20, 'sunhigh'), jumps2: w(20, 'jumps'), good: w(20, 'good'),
    waiting: L(21).start, white: w(21, 'whitestorm'), slow: w(21, 'slow'),
    fallen: w(22, 'fallen'), pines: w(22, 'pines'), ruts: w(22, 'ruts'), muddy: w(22, 'muddy'), touched: w(22, 'touched'), wades: w(22, 'wades'),
    campW: L(23).start, ravine: w(23, 'ravine'), gorse: w(23, 'gorse'), pastIt: w(23, 'past'),
    gather: L(24).start, outsider: w(24, 'outsider'), notE: w(24, 'not'), l24end: L(24).end,
    longtail: w(25, 'longtail'), once: w(25, 'once'), hungry: w(25, 'hungry'), l25end: L(25).end,
    leaps: w(26, 'leaps'),
    roll: w(27, 'roll'), bites: w(27, 'bites'), pulls: w(27, 'pulls'), breathe: w(27, 'breathe'), everything: w(27, 'everything'),
    snap: L(28).start, broken: w(28, 'broken'),
    why4: L(29).start, mark: w(29, 'mark'), choke: w(29, 'choke'), free: w(29, 'free'),
    clever: w(30, 'clever'), sign: w(30, 'sign'), argue30: w(30, 'argue'), l30end: L(30).end,
    shaft: w(31, 'shaft'), blazes: w(31, 'blazes'), fireW: w(31, 'fire'), named: w(31, 'firepaw'), namedEnd: L(31).end,
    fire2: L(32).start, flash: w(32, 'flash'), weKnow: w(32, 'we'), hey: L(32).end,
    calling: L(33).start, but: w(33, 'when'), staggers: w(33, 'staggers'), raven: w(33, 'ravenpaw'), climbs: w(33, 'climbs'), three: w(33, 'three'),
    dead: L(34).start, deadEnd: L(34).end, next: L(35).start, sunning: w(35, 'sunningrocks'), tiger: w(35, 'tigerclaw'), ask: L(36).start, askEnd: L(36).end,
  };
  // what follows from those: the leap before the blow and the rustle before the leap, the way down into the camp, the four tests
  T.yowl = T.hits - .4; T.paw = T.yowl - 1.0; T.crouches = T.smells + .2; T.what = T.kitty + .2; T.blue = T.bluestar - .5;
  T.rocks = T.ravine + .6; T.camp = T.gorse + .9; T.spoken = T.sign - .3;
  T.test2 = T.sorry + .5; T.test3 = T.wades + 1.3; T.test4 = T.snap + .9;
  const DUR = Math.max(T.askEnd + 4.2, 60);

  /* ---------------------------------------------------------------- places (map pixels) */
  const CAMP = [2420, 1460], HIGH = [2512, 1368], RAVEN_ROCK = [2420, 1384], ENTRY = [2528, 1500];
  const BED = [3985, 1352], POST = [3655, 1338], SMUDGE_POST = [3714, 1462], SMUDGE_BY = [3712, 1404], LAND = [3585, 1372];
  const CROUCH = [3538, 1410], MOUSE = [3478, 1428], FACE_R = [3648, 1386], FACE_G = [3548, 1404];
  const BLUE_AT = [3432, 1362], LION_AT = [3440, 1470], MEET = [3470, 1420], POND = [3735, 925];
  const TH = '#ffab45', HOUSE = '#ff8a2a';
  // the cats on the map are faces alone, with no disc or ring (owner, 2026-12-31: "Better without circles"); the portrait cards keep theirs
  const BARE = true;
  const ROUTE = [[3500, 1418], [3390, 1478], [3270, 1560], [3160, 1640], [3040, 1700], [2920, 1665], [2790, 1590], [2690, 1520], [2620, 1480], [2575, 1500], [ENTRY[0], ENTRY[1]]];

  /* ---------------------------------------------------------------- camera: always inside the map */
  const cz = (x, y, z) => {
    const hw = (W / 2 + 14) / z, hh = (H / 2 + 12) / z;
    return [clamp((x - hw) / (MW - 2 * hw)) * (MW - 2 * hw) + hw, clamp((y - hh) / (MH - 2 * hh)) * (MH - 2 * hh) + hh, z];
  };
  const K = (t, x, y, z, e) => [t, cz(x, y, Math.max(z, .447)), e];

  // the run through the pines: how far along the route, on the words
  const RL = [0]; for (let i = 1; i < ROUTE.length; i++) RL.push(RL[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
  const along = (u) => { const d = clamp(u) * RL[RL.length - 1]; for (let i = 1; i < ROUTE.length; i++) if (d <= RL[i]) { const k = (d - RL[i - 1]) / (RL[i] - RL[i - 1]); return [lerp(ROUTE[i - 1][0], ROUTE[i][0], k), lerp(ROUTE[i - 1][1], ROUTE[i][1], k)]; } return ROUTE[ROUTE.length - 1]; };
  const RUN = [[T.slow + .2, 0], [T.pines, .22], [T.ruts, .36], [T.muddy, .44], [T.wades + .3, .46], [T.wades + 1.6, .55], [T.ravine, .84], [T.rocks, .92], [T.gorse, .97], [T.camp, 1]];
  const runU = (t) => { if (t <= RUN[0][0]) return 0; for (let i = 1; i < RUN.length; i++) if (t <= RUN[i][0]) return lerp(RUN[i - 1][1], RUN[i][1], E.inOut(ramp(t, RUN[i - 1][0], RUN[i][0]))); return 1; };

  const runKeys = [];
  for (let k = 0; k <= 10; k++) { const t = lerp(T.slow + .2, T.ravine, k / 10), p = along(runU(t)); runKeys.push(K(t, p[0] - 40, p[1] - 10, 1.42, E.lin)); }

  const camera = SK.camera([
    // the cold open: the camp under the stars, then the fence
    K(0, 2420, 1395, 1.25), K(T.house - .05, 2428, 1402, 1.42, E.lin),
    K(T.house + .01, 3664, 1338, 1.95), K(T.title, 3672, 1338, 1.78, E.lin),
    K(T.place + .4, 3930, 1190, .92, E.inOut), K(T.look, 3925, 1195, .95, E.lin),
    // where the fence is: the border, the house side, the forest side
    K(T.edge + .2, 3560, 1300, 1.05, E.inOut), K(T.side1, 3570, 1305, 1.08, E.lin),
    K(T.bed + .3, 3900, 1340, 1.35, E.inOut), K(T.other - .2, 3900, 1340, 1.38, E.lin),
    K(T.other + .8, 3500, 1300, 1.2, E.inOut), K(T.why1 - .1, 3510, 1302, 1.22, E.lin),
    // why he jumps: on Rusty at his post; Smudge; the jump
    K(T.why1 + .8, 3640, 1345, 1.75, E.inOut), K(T.pulling, 3620, 1350, 1.8, E.lin), K(T.smudge - .3, 3625, 1352, 1.8, E.lin),
    K(T.smudge + .5, 3700, 1470, 1.72, E.inOut), K(T.jumps, 3690, 1462, 1.75, E.lin),
    K(T.jumps + .9, 3600, 1385, 1.95, E.inOut), K(T.past, 3570, 1395, 2.0, E.lin), K(T.smells + .6, 3520, 1412, 2.2, E.inOut), K(T.gone + .3, 3528, 1410, 2.3, E.lin),
    // the ambush, the run, the moment he turns
    K(T.yowl + .3, 3560, 1405, 1.9, E.out), K(T.runs + .6, 3590, 1395, 1.9, E.inOut),
    K(T.moment + .4, 3625, 1390, 2.2, E.inOut), K(T.spins, 3630, 1390, 2.32, E.lin),
    K(T.crashes, 3605, 1392, 2.05, E.inOut), K(T.kitty + .4, 3595, 1395, 1.95, E.inOut), K(T.why2 - .1, 3595, 1396, 2.0, E.lin),
    // why he attacked: back, to see whose land this is; then the two in the ferns
    K(T.why2 + 1.0, 3300, 1400, .95, E.inOut), K(T.alone - .2, 3320, 1400, .98, E.lin),
    K(T.alone + .9, 3520, 1410, 1.55, E.inOut), K(T.test1, 3515, 1412, 1.62, E.lin),
    K(T.wants + .3, 3530, 1412, 1.65, E.lin), K(T.home + .5, 3700, 1330, 1.08, E.inOut), K(T.surely + .5, 3545, 1408, 1.7, E.inOut),
    K(T.never - .2, 3500, 1405, 1.95, E.inOut), K(T.spring - .1, 3505, 1405, 2.0, E.lin),
    K(T.spring + 1.0, 3180, 1410, .95, E.inOut), K(T.survive + .2, 3200, 1412, .98, E.lin),
    K(T.fun + .6, 4010, 1345, 1.5, E.inOut), K(T.argue + .7, 3560, 1402, 1.75, E.inOut), K(T.sorry + .5, 3560, 1400, 1.8, E.lin),
    K(T.fence16 + .3, 3570, 1375, 1.4, E.inOut), K(T.offer, 3568, 1378, 1.45, E.lin), K(T.join + .6, 3550, 1402, 1.75, E.inOut), K(T.why3 - .1, 3550, 1403, 1.78, E.lin),
    // why a kittypet: the whole of it, Sunningrocks to Twolegplace
    K(T.why3 + 1.1, 2620, 1080, .5, E.inOut), K(T.proud + .5, 2640, 1090, .52, E.lin),
    K(T.worlds + .9, 3650, 1350, 1.1, E.inOut), K(T.l18end, 3660, 1345, 1.15, E.lin),
    K(T.night + .9, 3930, 1300, 1.3, E.inOut), K(T.yellow + .3, 3650, 1330, 1.0, E.inOut), K(T.l19end + .2, 3700, 1330, 1.08, E.lin),
    K(T.morning + 1, 3770, 1200, 1.05, E.inOut), K(T.tells + .6, 3880, 1380, 1.7, E.inOut), K(T.sun2, 3870, 1382, 1.72, E.lin),
    K(T.good + .4, 3600, 1395, 1.7, E.inOut), K(T.waiting + 1, 3500, 1420, 1.75, E.inOut), ...runKeys,
    K(T.rocks + .2, 2560, 1480, 1.6, E.inOut), K(T.camp + .6, 2440, 1455, 1.55, E.inOut),
    K(T.gather + .6, 2455, 1440, 1.6, E.inOut), K(T.outsider, 2430, 1465, 1.45, E.inOut), K(T.longtail + .5, 2380, 1468, 1.8, E.inOut),
    K(T.leaps + .2, 2390, 1478, 1.95, E.inOut), K(T.roll + .3, 2380, 1482, 2.05, E.inOut), K(T.snap - .1, 2380, 1482, 2.2, E.lin), K(T.snap + .5, 2385, 1482, 1.95, E.out),
    // why the collar matters: close on it
    K(T.why4 + .7, 2345, 1492, 2.3, E.inOut), K(T.free, 2352, 1492, 2.36, E.lin),
    K(T.clever + .6, 2450, 1440, 1.7, E.inOut), K(T.shaft, 2450, 1470, 1.75, E.lin), K(T.blazes + .4, 2440, 1490, 2.1, E.inOut), K(T.namedEnd, 2445, 1488, 2.0, E.lin),
    K(T.hey, 2440, 1480, 1.9, E.lin), K(T.but + .4, 2470, 1455, 1.5, E.inOut), K(T.climbs + .3, 2465, 1420, 1.85, E.inOut), K(T.dead + .3, 2470, 1410, 2.15, E.inOut),
    K(T.deadEnd + .5, 2470, 1405, 2.2, E.lin), K(T.sunning + .1, 1760, 770, 1.15, E.inOut), K(DUR, 1740, 760, 1.25, E.lin),
  ], [
    { t: T.yowl + .05, w: .22, amp: 13 }, { t: T.hits + .05, w: .2, amp: 10 }, { t: T.crashes + .05, w: .18, amp: 9 },
    { t: T.never + .05, w: .2, amp: 8 }, { t: T.roll + .1, w: .2, amp: 9 }, { t: T.snap + .02, w: .24, amp: 14 }, { t: T.dead + .05, w: .22, amp: 10 },
  ]);

  /* ---------------------------------------------------------------- night and day: a grade over the map */
  function grade(t) {
    let n = 1, edge = [72, 96, 166], mid = [198, 214, 246];
    if (t >= T.morning) {
      const d = ease(t, T.morning, T.morning + 2.2); n = lerp(.95, .12, d); edge = [lerp(72, 150, d), lerp(96, 110, d), lerp(166, 70, d)]; mid = [lerp(198, 255, d), lerp(214, 236, d), lerp(246, 200, d)];
      if (t > T.but - .3) { const k = ease(t, T.but - .3, T.but + 1.2); n = lerp(n, .42, k); edge = [lerp(edge[0], 96, k), lerp(edge[1], 40, k), lerp(edge[2], 44, k)]; }
      if (t > T.sunning - .6) { const k = ease(t, T.sunning - .6, T.sunning + .8); n = lerp(n, .8, k); edge = [lerp(edge[0], 80, k), lerp(edge[1], 30, k), lerp(edge[2], 46, k)]; mid = [lerp(mid[0], 236, k), lerp(mid[1], 170, k), lerp(mid[2], 170, k)]; }
    }
    if (t > T.why3 && t < T.worlds + 1.2) n = lerp(n, .62, ease(t, T.why3 + .3, T.why3 + 1.2) * (1 - ease(t, T.worlds + .2, T.worlds + 1.1)));
    if (n <= 0) return;
    const c = g(), v = SK.view, cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2, r = (v.x1 - v.x0) * .62;
    const mix = (a) => `rgb(${a.map(k => Math.round(lerp(255, k, n))).join(',')})`;
    const gr = c.createRadialGradient(cx, cy, r * .12, cx, cy, r);
    gr.addColorStop(0, mix(mid)); gr.addColorStop(1, mix(edge));
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = gr; c.fillRect(v.x0 - 50, v.y0 - 50, v.x1 - v.x0 + 100, v.y1 - v.y0 + 100); c.restore();
  }
  function glow(x, y, r, col, a) {
    if (a <= 0) return;
    const c = g(), gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a; c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }

  /* ---------------------------------------------------------------- lettering */
  function name(str, x, y, size, t0, o = {}) {
    const p = ramp(SK.T, t0, t0 + (o.d ?? .55)); if (p <= 0) return;
    const c = g(); c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = size * .35;
    SK.txt(str, x, y, { size, font: 'Caveat', wt: 700, col: o.col ?? '#fff3cf', p, mode: 'pop', stroke: size * .16, strokeCol: '#0c1a22', wob: 0, ls: size * .02 });
    c.restore();
  }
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

  /* ---------------------------------------------------------------- the cast: plain warriors in coats of their own */
  const COATS = SK.cast.warrior.COATS;
  Object.assign(COATS, {
    white: { fur: '#e9ecef', furLt: '#ffffff', shade: '#c4cad3', shadeDk: '#8e96a2', cream: '#ffffff', stripe: '#d4d9df', earIn: '#efb7bc', eye: '#e8c040', eyeDk: '#a88418', nose: '#d99aa0', brow: '#b9bfc8' },
    paletabby: { fur: '#d6c9a6', furLt: '#ebe2c6', shade: '#b4a37c', shadeDk: '#857450', cream: '#f1e9d4', stripe: '#262019', earIn: '#e6b2a8', eye: '#e0c25a', eyeDk: '#9a8020', nose: '#b98474', brow: '#2c251c' },
    raven: { fur: '#22222a', furLt: '#383842', shade: '#15151b', shadeDk: '#08080b', cream: '#2c2c35', stripe: '#16161c', earIn: '#86656c', eye: '#f2c443', eyeDk: '#a88018', nose: '#101013', brow: '#0b0b0e' },
  });
  const CAT = {
    rusty: { ring: HOUSE, who: 'rusty' }, gray: { ring: TH, who: 'graypaw' }, blue: { ring: TH, who: 'bluestar' }, lion: { ring: TH, who: 'lionheart' },
    smudge: { ring: '#9fd27a', who: 'smudge' }, spot: { ring: TH, who: 'spottedleaf' }, long: { ring: TH, coat: 'paletabby' }, white: { ring: TH, coat: 'white' },
    raven: { ring: TH, coat: 'raven' }, tiger: { ring: TH, who: 'tigerclaw' },
  };
  // while the narrator quotes a cat (a card's "says", below), its mouth moves and its face is its card's
  const quoteOf = (who, t, pad = 0) => { for (const p of CARDS) if (p.who === who) for (const s of p.says) if (t > s.t0 - pad && t < s.t1 + pad) return p; return null; };
  const talkOf = (who, t) => (quoteOf(who, t) ? .2 + .8 * Math.abs(Math.sin(t * 15)) : 0);
  const sayFace = (who, t, fallback) => { const p = quoteOf(who, t, .25); return p ? p.face(t) : fallback; };

  /* a cat on the map: a medallion with a face. o: ring, who | coat, face, talk, a, s, tag, role, tagA, collar, fire, sleep, rot */
  function cat(x, y, r, o = {}) {
    const a = o.a ?? 1; if (a <= 0) return;
    const c = g(), t = SK.T; r *= (o.s ?? 1);
    c.save(); c.globalAlpha *= a;
    c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(x + r * .12, y + r * 1.02, r * .95, r * .3, 0, 0, TAU); c.fill();
    if (o.fire) glow(x, y, r * 3.4, 'rgba(255,150,40,.85)', (.55 + .2 * Math.sin(t * 5.1)) * o.fire);
    const bare = BARE && !o.card;
    if (bare) { // no disc, no ring: a soft dark halo so the face reads on the map, the Clan's colour as a light under it
      const gr = c.createRadialGradient(x, y, r * .45, x, y, r * 1.45); gr.addColorStop(0, 'rgba(6,12,16,.62)'); gr.addColorStop(1, 'rgba(6,12,16,0)'); c.fillStyle = gr; c.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3);
      glow(x, y + r * .25, r * 1.9, o.ring, .42);
    } else {
      glow(x, y, r * 2.3, o.ring, .32);
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#0d1820'; c.fill();
      c.lineWidth = r * .17; c.strokeStyle = o.ring; c.stroke();
      c.beginPath(); c.arc(x, y, r * .8, 0, TAU); c.lineWidth = r * .03; c.strokeStyle = 'rgba(255,255,255,.22)'; c.stroke();
    }
    c.restore();
    const ho = { face: o.sleep ? 'bliss' : o.face, talk: o.talk ?? 0, lx: o.lx ?? 0, ly: o.ly ?? 0, tilt: o.tilt ?? 0, earBack: o.earBack ?? 0 };
    if (o.sleep) ho.blink = false;
    SK.alpha(a, () => SK.at(x, y + r * .1, o.rot ?? 0, r / (o.big ?? (bare ? 122 : 150)), () => {
      if (o.coat) SK.cast.warrior.pose('head', 0, 0, 1, { coat: o.coat, ...ho }); else SK.cast[o.who || 'rusty'].head(ho);
    }));
    if (o.collar) collar(x, y, r, a, o.collar);
    if (o.tag && (o.tagA ?? 1) > 0) {
      const ta = (o.tagA ?? 1) * a, fs = Math.max(15, r * .4), y0 = y + r + fs * .95 + (o.tagDy ?? 0); x += o.tagDx ?? 0;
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
  /** Rusty's blue collar and gold bell, hung under his face (k: 0..1, how much of it is there) */
  function collar(x, y, r, a, k = 1) {
    const c = g(), t = SK.T; c.save(); c.globalAlpha *= a * k; c.lineCap = 'round';
    c.strokeStyle = '#3f72b5'; c.lineWidth = r * .15; c.beginPath(); c.arc(x, y, r * .99, Math.PI * .27, Math.PI * .73); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = r * .03; c.beginPath(); c.arc(x, y, r * .94, Math.PI * .3, Math.PI * .7); c.stroke();
    const sw = Math.sin(t * 5) * .12, bx = x + Math.sin(sw) * r * .2, by = y + r * 1.13;
    c.fillStyle = '#f1c24b'; c.beginPath(); c.arc(bx, by, r * .16, 0, TAU); c.fill(); c.strokeStyle = '#8a6414'; c.lineWidth = r * .035; c.stroke();
    c.fillStyle = '#5a3e0a'; c.fillRect(bx - r * .09, by + r * .03, r * .18, r * .035); c.beginPath(); c.arc(bx, by + r * .09, r * .035, 0, TAU); c.fill();
    c.restore();
  }
  /** the broken collar, hanging from Longtail's mouth or lying on the ground */
  function brokenCollar(x, y, s, a) {
    if (a <= 0) return; const c = g(), t = SK.T; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(Math.sin(t * 3) * .15); c.scale(s, s); c.lineCap = 'round';
    c.strokeStyle = '#3f72b5'; c.lineWidth = 9; c.beginPath(); c.moveTo(-30, -6); c.quadraticCurveTo(-10, 26, 6, 30); c.stroke();
    c.beginPath(); c.moveTo(14, 26); c.quadraticCurveTo(30, 12, 34, -10); c.stroke();
    c.fillStyle = '#f1c24b'; c.beginPath(); c.arc(8, 40, 9, 0, TAU); c.fill(); c.strokeStyle = '#8a6414'; c.lineWidth = 2; c.stroke();
    c.restore();
  }
  const track = (keys, e = E.inOut) => (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const u = e(ramp(t, keys[i - 1][0], keys[i][0])), a = keys[i - 1][1], b = keys[i][1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; }
    return keys[keys.length - 1][1];
  };
  const moving = (tr, t) => { const a = tr(t - .06), b = tr(t + .06); return Math.hypot(b[0] - a[0], b[1] - a[1]) > .6; };
  const hop = (tr, t, seed = 0) => moving(tr, t) ? -Math.abs(Math.sin(t * 13 + seed)) * 7 : 0;
  const jit = (p, t, i, k = 1) => [p[0] + Math.sin(t * 16 + i * 3) * 7 * k, p[1] + Math.cos(t * 12 + i) * 6 * k];

  /* ---------------------------------------------------------------- effects */
  function ring(x, y, r, col, a, lw = 4) { if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.restore(); }
  function ripple(x, y, t0, o = {}) {
    const c = g(), d = SK.T - t0, life = o.life ?? 1.3; if (d < 0 || d > life) return;
    for (let k = 0; k < 2; k++) { const u = clamp(d / life - k * .22); if (u <= 0) continue; c.save(); c.globalAlpha *= (1 - u) * .7; c.strokeStyle = o.col ?? '#d6f6ff'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 10 + u * (o.r ?? 46), (10 + u * (o.r ?? 46)) * .55, 0, 0, TAU); c.stroke(); c.restore(); }
  }
  function slash(x, y, t0, s = 1, rot = -.55) {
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
  function clash(x, y, t0, s = 1) {
    const c = g(), d = SK.T - t0; if (d < 0 || d > .6) return;
    const u = d / .6;
    glow(x, y, 190 * s, 'rgba(255,236,190,.95)', (1 - u) * .8);
    c.save(); c.translate(x, y); c.globalAlpha *= 1 - u; c.strokeStyle = '#fff6dc'; c.lineCap = 'round';
    for (let i = 0; i < 11; i++) { const an = i / 11 * TAU + rnd(i + t0) * .5, r0 = (30 + u * 70) * s, r1 = r0 + (26 + rnd(i * 3 + t0) * 44) * s * (1 - u * .5); c.lineWidth = (3 + rnd(i * 7) * 3) * s; c.beginPath(); c.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); c.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); c.stroke(); }
    c.restore();
  }
  function dashed(pts, col, p, lw = 6) {
    if (p <= 0) return; const c = g(); let tot = 0; const D = [0];
    for (let i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); D.push(tot); }
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.setLineDash([2, lw * 2.6]); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6;
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { if (D[i] <= tot * p) c.lineTo(pts[i][0], pts[i][1]); else { const u = (tot * p - D[i - 1]) / (D[i] - D[i - 1]); c.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); break; } }
    c.stroke(); c.restore();
  }
  function bells(x, y, t0, n = 3) { // the bell's ring, spreading out in gold
    const c = g(); for (let k = 0; k < n; k++) { const d = SK.T - t0 - k * .16; if (d < 0 || d > .9) continue; const r = 16 + d * 90; c.save(); c.globalAlpha *= (1 - d / .9) * .9; c.strokeStyle = '#f1c24b'; c.lineWidth = 4; c.lineCap = 'round'; for (const a0 of [-.6, Math.PI - .6]) { c.beginPath(); c.arc(x, y, r, a0, a0 + 1.2); c.stroke(); } c.restore(); }
  }
  /** a mouse: grey-brown body, ear, tail; dir 1 faces right */
  function mouse(x, y, s, a, dir = 1) {
    if (a <= 0) return; const c = g(), t = SK.T; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * dir, s);
    c.strokeStyle = '#8a7a6e'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-16, 2); c.quadraticCurveTo(-34, -2 + Math.sin(t * 9) * 4, -44, 8); c.stroke();
    c.fillStyle = '#a3917f'; c.beginPath(); c.ellipse(0, 0, 18, 11, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(15, -3, 9, 7, .3, 0, TAU); c.fill();
    c.fillStyle = '#e0b4ae'; c.beginPath(); c.arc(9, -12, 5.5, 0, TAU); c.fill();
    c.fillStyle = '#1b1414'; c.beginPath(); c.arc(19, -5, 1.8, 0, TAU); c.fill(); c.beginPath(); c.arc(24, -1, 1.6, 0, TAU); c.fill();
    c.restore();
  }
  /** a food bowl, heaped with pellets */
  function bowl(x, y, s, a) {
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#7b5232'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-20 + (i % 5) * 10 + (i > 4 ? 5 : 0), -8 - (i > 4 ? 7 : 0), 5, 0, TAU); c.fill(); }
    c.fillStyle = '#d6453a'; c.beginPath(); c.moveTo(-30, -6); c.lineTo(30, -6); c.quadraticCurveTo(26, 16, 0, 16); c.quadraticCurveTo(-26, 16, -30, -6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-26, -6, 52, 3); c.restore();
  }
  /** the series' duck (an easter egg from "Fire Alone"): a small mallard paddling, its V of a wake behind it */
  function duck(x, y, s, dir = 1) {
    const t = SK.T, S = SK.S, flat = { dx: 0, dy: 0, tex: false };
    SK.at(x, y, 0, 1, () => { const c = g(); c.scale(s * dir, s); duckAt(0, 0, t, S, flat); });
  }
  function duckAt(x, y, t, S, flat) {
    const b = 1.5 * Math.sin(t * 2.1), yy = y + b, wk = '#cfe9f3';
    for (const k of [0, 1]) { const ph = (t * .6 + k * .5) % 1; SK.ink(S.line(x - 18 - ph * 40, yy + 6, x - 60 - ph * 50, yy + 6 - (14 + ph * 10)), { w: 2.4, col: wk, alpha: .55 * (1 - ph), seed: 90 + k, dbl: false });
      SK.ink(S.line(x - 18 - ph * 40, yy + 7, x - 60 - ph * 50, yy + 7 + (12 + ph * 8)), { w: 2.4, col: wk, alpha: .55 * (1 - ph), seed: 92 + k, dbl: false }); }
    SK.ink(S.line(x - 22, yy + 7, x + 18, yy + 7), { w: 2.4, col: wk, alpha: .6, seed: 94, dbl: false });
    const body = S.path([['M', -24, -4], ['Q', -14, -12, 4, -10], ['Q', 20, -10, 20, 0], ['Q', 16, 8, 0, 8], ['L', -16, 8], ['Q', -24, 6, -24, -4]]).map(([px, py]) => [x + px, yy + py]);
    SK.wash(body, '#8a7663', { seed: 95, dx: 0, dy: 0, tex: false });
    SK.wash(S.ellC(x - 4, yy - 3, 8, 3), '#3d6fb8', flat);
    SK.wash(S.poly([[x - 24, yy - 4], [x - 32, yy - 10], [x - 22, yy - 8]], true), '#2a2622', flat);
    SK.ink(body, { w: 3, seed: 96, dbl: false });
    SK.ink(S.path([['M', x + 12, yy - 8], ['Q', x + 12, yy - 14, x + 14, yy - 18]]), { w: 6, col: '#2f7a4f', seed: 97, dbl: false, taper: false });
    SK.wash(S.ellC(x + 16, yy - 21, 7.5, 6.5), '#2f7a4f', flat); SK.ink(S.ell(x + 16, yy - 21, 7.5, 6.5), { w: 2.8, seed: 98, dbl: false });
    SK.ink(S.line(x + 10, yy - 11, x + 17, yy - 12), { w: 2.6, col: '#f4f1e6', seed: 99, dbl: false });
    const bill = S.poly([[x + 22, yy - 23], [x + 32, yy - 20], [x + 22, yy - 18]], true);
    SK.wash(bill, '#e8b23a', flat); SK.ink(bill, { w: 2.2, seed: 100, dbl: false });
    SK.wash(S.ellC(x + 18, yy - 23, 1.8, 1.8), '#111111', flat);
  }
  function eyes(list, t0, a = 1) { // pairs of yellow eyes opening in the dark
    const c = g(), t = SK.T;
    list.forEach(([x, y], i) => {
      const o = E.out(ramp(t, t0 + i * .11, t0 + i * .11 + .25)) * a * (.75 + .25 * Math.sin(t * 2 + i)); if (o <= 0) return;
      glow(x, y, 60, 'rgba(255,210,60,.9)', .45 * o);
      const blink = (Math.floor(t * 1.3 + i * .37) % 5 === 0) && ((t * 1.3 + i * .37) % 1) < .12 ? .15 : 1;
      for (const k of [-1, 1]) { c.save(); c.translate(x + k * 12, y); c.rotate(k * -.2); c.globalAlpha *= Math.min(1, o * 1.3); c.fillStyle = '#ffe14a'; c.beginPath(); c.ellipse(0, 0, 8, 5.5 * o * blink, 0, 0, TAU); c.fill(); c.fillStyle = '#10161a'; c.beginPath(); c.ellipse(0, 0, 1.8, 5 * o * blink, 0, 0, TAU); c.fill(); c.restore(); }
    });
  }

  /* ---------------------------------------------------------------- who is where, and when
     Rusty's one track through the whole film; the others' tracks for their scenes. */
  const RT = track([
    [T.house, POST], [T.jumps, POST], [T.jumps + .55, LAND], [T.past + .4, LAND], [T.smells + .5, CROUCH],
    [T.hits, CROUCH], [T.wriggles, CROUCH], [T.wriggles + .35, [3562, 1392]], [T.runs + .9, FACE_R], [T.night - .1, FACE_R], [T.night + .9, BED], [T.morning, BED], [T.morning + .05, POST],
    [T.jumps2, POST], [T.jumps2 + .5, LAND], [T.waiting + .9, [3512, 1415]],
  ]);
  const rustyAt = (t) => {
    if (t < T.slow + .2) return RT(t);
    if (t < T.camp + .1) return along(runU(t));
    return track([[T.camp, ENTRY], [T.leaps - .05, ENTRY], [T.leaps + .45, [2338, 1486]], [T.snap, [2338, 1486]], [T.snap + .25, [2400, 1495]], [T.shaft, [2400, 1495]], [T.blazes, [2440, 1510]]])(t);
  };
  const GT = track([[T.paw - .3, [3655, 1452]], [T.yowl - .05, [3610, 1440]], [T.yowl + .25, [CROUCH[0] + 24, CROUCH[1] - 18]], [T.wriggles, [CROUCH[0] + 24, CROUCH[1] - 18]], [T.wriggles + .5, [3530, 1430]],
    [T.runs + .3, [3545, 1412]], [T.runs + 1.1, [3556, 1404]], [T.spins + .2, [3562, 1402]], [T.crashes - .05, [FACE_R[0] - 44, FACE_R[1] + 4]], [T.tumbles + .6, FACE_G]]);
  // the scuffle: the two of them rolling round each other, Graypaw on top
  const tussle = (t, who) => { const k = ease(t, T.yowl + .15, T.yowl + .4) * (1 - ease(t, T.wriggles - .25, T.wriggles)); if (k <= 0) return null; const an = (t - T.yowl) * 6.5, cx = CROUCH[0] + 10, cy = CROUCH[1] - 4, sg = who === 'gray' ? 1 : -1; return [k, cx + sg * Math.cos(an) * 30, cy + sg * Math.sin(an) * 20]; };
  function dust(x, y, t0, n = 5) { const c = g(), d = SK.T - t0; if (d < 0 || d > .8) return; for (let i = 0; i < n; i++) { const an = rnd(i + t0) * TAU, r = 20 + d * 90; c.save(); c.globalAlpha *= (1 - d / .8) * .55; c.fillStyle = '#9b8a6a'; c.beginPath(); c.arc(x + Math.cos(an) * r, y + 26 + Math.sin(an) * r * .4, 8 + d * 14, 0, TAU); c.fill(); c.restore(); } }
  const LEAVE = T.l18end + .2; // the Clan cats slip back into the ferns
  const BT = track([[T.blue - .4, [3380, 1350]], [T.blue + .5, BLUE_AT], [LEAVE, BLUE_AT], [LEAVE + 1.2, [3330, 1360]]]);
  const LT = track([[T.lionheart - .4, [3390, 1480]], [T.lionheart + .4, LION_AT], [LEAVE, LION_AT], [LEAVE + 1.2, [3340, 1480]]]);

  // the Clan in the camp: where each sits, and its coat
  const CROWD = [[2232, 1440, 'grey'], [2240, 1545, 'cream'], [2300, 1625, 'silver'], [2395, 1650, 'dusk'], [2485, 1640, 'brown'], [2245, 1360, 'blackginger'], [2330, 1345, 'cream'], [2580, 1630, 'grey']];
  const LONG = [2300, 1480];

  /* ---------------------------------------------------------------- scenes on the map */
  function coldOpen(t) {
    if (t > T.house + .1) return;
    glow(CAMP[0], CAMP[1], 430, 'rgba(255,170,70,.85)', .25 + .35 * ease(t, T.proph[2], T.l0end));
    cat(2325, 1452, 50, { ...CAT.spot, face: 'alarmed', talk: t > T.proph[0] && t < T.l0end ? .2 + .8 * Math.abs(Math.sin(t * 15)) : 0, lx: .4, ly: -.6 });
    cat(2520, 1420, 52, { ...CAT.blue, face: 'alarmed', ly: -.8, lx: -.3 });
  }
  /** a dream: three bubbles rising from the dreamer to a cloud with a mouse running in it */
  function dreamBubble(a, dots, at) {
    if (a <= 0) return; const c = g(), t = SK.T;
    dots.forEach(([dx, dy, r2], i) => { const p = E.back(clamp(a * 3 - i)); if (p > 0) { c.save(); c.globalAlpha *= .9; c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(dx, dy - Math.sin(t * 2 + i) * 3, r2 * p, 0, TAU); c.fill(); c.restore(); } });
    const p = E.back(clamp(a * 3 - 2));
    if (p > 0) { c.save(); c.globalAlpha *= .92; c.fillStyle = '#fff3cf'; c.beginPath(); c.ellipse(at[0], at[1], 110 * p, 70 * p, 0, 0, TAU); c.fill(); c.restore(); mouse(at[0] + ((t * 40) % 120) - 60, at[1] + 6, 1.1 * p, p, 1); }
  }
  function twolegplace(t) {
    if (t < T.house - .05 || t > T.waiting + 2) return;
    // the gardens' lit windows
    const win = ease(t, T.house, T.house + .5) * (t > T.morning ? 1 - ease(t, T.morning, T.morning + 2) * .7 : 1);
    for (const [wx, wy, k] of [[4150, 1322, 0], [4085, 1398, 1], [4240, 1398, 2], [4170, 1490, 3], [4130, 1052, 4], [4380, 1180, 5]]) glow(wx, wy, 90, 'rgba(255,214,120,.9)', win * (.28 + .16 * Math.sin(t * 2.6 + k * 1.7)));
    SK.alpha(1 - ease(t, T.bed - .5, T.bed + .1), () => name('Twolegplace', 3990, 1105, 104, T.look + .1));
    // where the fence is: the edge of ThunderClan's forest, and the border that runs along the gardens
    const edge = ease(t, T.edge - .3, T.edge + .5) * (1 - ease(t, T.why1 + .2, T.why1 + .9));
    const lit = 1 - .7 * ease(t, T.side1, T.side1 + .6) * (1 - ease(t, T.other - .2, T.other + .5));
    glow(3300, 1420, 520, 'rgba(255,171,69,.8)', edge * .42 * lit);
    SK.alpha(edge * (1 - ease(t, T.side1 - .2, T.side1 + .4)), () => name("ThunderClan's forest", 3440, 1225, 74, T.edge - .1, { col: '#ffd59a' }));
    SK.alpha(edge, () => dashed([[3668, 1090], [3650, 1200], [3655, 1338], [3684, 1440], [3700, 1560], [3704, 1700]], TH, ease(t, T.edge, T.edge + 1.2), 8));
    // one side: the warm bed and the bowl that is never empty
    const home = ease(t, T.side1 - .1, T.side1 + .5) * (1 - ease(t, T.other - .1, T.other + .5));
    glow(4150, 1322, 300, 'rgba(255,205,110,.95)', home * (.55 + .12 * Math.sin(t * 3.3)));
    bowl(BED[0] + 62, BED[1] + 30, 1.25, ease(t, T.bowl - .2, T.bowl + .2) * (1 - ease(t, T.other, T.other + .5)));
    // the other: the forest he dreams about, from his post; and the dream itself, at home, the night before he goes
    const dr = ease(t, T.other + .2, T.other + .9) * (1 - ease(t, T.why1 + .2, T.why1 + .8));
    const dn = ease(t, T.dream - .1, T.dream + .5) * (1 - ease(t, T.l19end + .3, T.l19end + .9));
    glow(3420, 1380, 320, 'rgba(120,220,140,.7)', dr * .4);
    dreamBubble(dr, [[3628, 1268, 8], [3596, 1232, 12], [3556, 1196, 18]], [3450, 1150]);
    dreamBubble(dn, [[3925, 1290, 8], [3870, 1262, 12], [3800, 1232, 18]], [3700, 1190]);
    // why he jumps: nothing pushes him out, the forest pulls him in
    const pull = ease(t, T.pulling - .3, T.pulling + .5) * (1 - ease(t, T.smudge - .3, T.smudge + .3));
    glow(3400, 1390, 340, 'rgba(120,220,140,.75)', pull * (.4 + .12 * Math.sin(t * 4)));
    SK.alpha(pull, () => dashed([[3625, 1345], [3540, 1362], [3450, 1392], [3365, 1440]], '#bff0b0', ease(t, T.pulling - .2, T.pulling + .8), 7));
    const stare = ease(t, T.why1, T.why1 + .6) * (1 - ease(t, T.jumps, T.jumps + .4));
    glow(3420, 1380, 300, 'rgba(120,220,140,.7)', stare * .2);
    // the duck on the garden pond
    if (t < T.jumps + 1.5 || (t > T.morning && t < T.waiting + 1)) { const u = ((t * .035) % 2), dir = u < 1 ? 1 : -1, xx = POND[0] - 50 + 100 * (u < 1 ? u : 2 - u); duck(xx, POND[1] + Math.sin(t * .7) * 4, 1.0, dir); }
    // the jump, and the bell to remember
    bells(LAND[0], LAND[1] + 30, T.bell + .05, 4); bells(LAND[0], LAND[1] + 30, T.remBell + .2, 4);
    dust(POST[0], POST[1] - 6, T.jumps, 5); dust(LAND[0], LAND[1], T.jumps + .5, 6);
    // yellow eyes in the woods, the night of the dream
    if (t > T.yellow - .2 && t < T.morning + 1) eyes([[3420, 1300], [3300, 1360], [3480, 1480], [3220, 1450], [3360, 1550], [3150, 1340], [3530, 1260], [3260, 1250], [3120, 1520], [3440, 1600], [3580, 1560]], T.yellow, 1 - ease(t, T.morning, T.morning + 1));
    // Smudge on his own fence: he feels none of it
    const sa = ease(t, T.smudge - .35, T.smudge) * (1 - ease(t, T.okay, T.okay + .6));
    if (sa > 0) cat(SMUDGE_POST[0], SMUDGE_POST[1], 40, { ...CAT.smudge, a: sa, face: sayFace('smudge', t, 'worried'), talk: talkOf('smudge', t), lx: -.7, tag: 'SMUDGE', role: "Rusty's neighbour", tagA: ramp(t, T.smudge, T.smudge + .3) * (1 - ramp(t, T.jumps - .3, T.jumps)) });
    // the morning: two friends on the fence
    if (t > T.morning - .2 && t < T.waiting + 1) {
      const a = ease(t, T.tells - .3, T.tells + .3) * (1 - ease(t, T.jumps2 + .3, T.jumps2 + 1.2)), near = ease(t, T.touch - .2, T.touch + .5) * (1 - ease(t, T.sun2 - .3, T.sun2 + .3));
      cat(SMUDGE_BY[0] - 20 * near, SMUDGE_BY[1] - 6 * near, 40, { ...CAT.smudge, a, face: near > .5 ? 'sad' : 'worried', lx: -.7, tag: 'SMUDGE', tagA: ramp(t, T.tells, T.tells + .3) * (1 - ramp(t, T.touch, T.touch + .4)) });
      if (near > .3) { for (let k = 0; k < 3; k++) { const d = (t - T.touch - k * .3); if (d > 0 && d < 1.2) { const c = g(); c.save(); c.globalAlpha *= (1 - d / 1.2) * .9; c.fillStyle = '#ff8fa3'; c.font = `700 ${34 + d * 14}px "Caveat"`; c.fillText('♥', 3665 + k * 8, 1300 - d * 70); c.restore(); } } }
    }
  }
  function woods(t) {
    if (t < T.past - .3 || t > T.night + 1) return;
    const c = g();
    // the mouse; it runs when the bell jingles
    const ma = ease(t, T.smells - .2, T.smells + .3) * (1 - ease(t, T.gone + .3, T.gone + .8));
    const mx = t < T.jingles ? MOUSE[0] : MOUSE[0] - (t - T.jingles) * 240;
    mouse(mx, MOUSE[1], 1.1, ma, -1);
    if (t > T.smells - .1 && t < T.jingles) for (let k = 0; k < 3; k++) { const ph = (t * .8 + k / 3) % 1; c.save(); c.globalAlpha *= (1 - ph) * .6; c.strokeStyle = '#d9f0c2'; c.lineWidth = 3; c.beginPath(); c.moveTo(MOUSE[0] + 20, MOUSE[1] - 10); c.quadraticCurveTo(MOUSE[0] + 30 + ph * 20, MOUSE[1] - 30 - ph * 20, CROUCH[0] - 20 + ph * 10, CROUCH[1] - 20); c.stroke(); c.restore(); }
    bells(CROUCH[0], CROUCH[1] + 30, T.jingles + .05, 4);
    // the ambush, from behind
    if (t > T.paw - .2 && t < T.yowl) { for (let k = 0; k < 6; k++) { const ph = (t * 2.2 + k / 6) % 1; c.save(); c.globalAlpha *= .5 * (1 - ph); c.fillStyle = '#6f7a5a'; c.beginPath(); c.ellipse(3640 + Math.sin(k * 3 + t * 4) * 30, 1446 + Math.cos(k * 2 + t * 5) * 18, 6 + ph * 10, 4 + ph * 6, 0, 0, TAU); c.fill(); c.restore(); } }
    clash(CROUCH[0] + 10, CROUCH[1] - 10, T.yowl + .2, 1.2);
    slash(CROUCH[0] + 6, CROUCH[1] - 14, T.claws, .9, -.5); slash(CROUCH[0] + 12, CROUCH[1] - 2, T.teeth, .8, .45);
    clash(FACE_R[0] - 22, FACE_R[1] - 6, T.crashes, 1.0);
    for (let k = 0; k < 9; k++) { const tk = T.yowl + .3 + k * .45; if (tk < T.wriggles) { dust(CROUCH[0] + 10, CROUCH[1] - 4, tk, 4); if (k % 2) clash(CROUCH[0] + 10 + (rnd(k) - .5) * 50, CROUCH[1] - 4 + (rnd(k + 3) - .5) * 30, tk, .45); } }
    dust(FACE_R[0], FACE_R[1], T.spins - .05, 6); dust(FACE_R[0] - 40, FACE_R[1], T.crashes, 7); dust(FACE_G[0], FACE_G[1], T.tumbles + .5, 5);
    // the moment everything turns on: he should keep running, and he does not
    const mo = ease(t, T.moment - .1, T.moment + .3) * (1 - ease(t, T.spins + .1, T.spins + .5));
    glow(FACE_R[0], FACE_R[1], 300, 'rgba(255,241,207,.95)', mo * (.42 + .16 * Math.sin(t * 6)));
    // the tumble: dizzy stars over Graypaw
    if (t > T.tumbles && t < T.kitty + .6) for (let k = 0; k < 4; k++) { const an = t * 4 + k * TAU / 4; SK.sparkle(FACE_G[0] + Math.cos(an) * 46, FACE_G[1] - 62 + Math.sin(an) * 12, 18, (1 - ramp(t, T.kitty, T.kitty + .6)) * .9, k + 40, '#fff1a6'); }
    // why he attacked: all of this is ThunderClan's hunting ground
    const land = ease(t, T.why2 + .5, T.why2 + 1.3) * (1 - ease(t, T.alone - .2, T.alone + .5));
    glow(3150, 1420, 760, 'rgba(255,171,69,.85)', land * .42);
    SK.alpha(land, () => name("ThunderClan's hunting ground", 3110, 1235, 96, T.why2 + .8, { col: '#ffd59a' }));
    // more eyes in the ferns: he wasn't alone
    if (t > T.alone - .1 && t < T.blue + .6) eyes([[3410, 1350], [3420, 1470]], T.alone, 1 - ease(t, T.blue, T.blue + .5));
    // "watching from the ferns": the fight they saw, in rings
    const wa = ease(t, T.watching - .1, T.watching + .3) * (1 - ease(t, T.wants, T.wants + .4));
    if (wa > 0) { glow(CROUCH[0], CROUCH[1], 250, 'rgba(207,227,255,.9)', wa * .42); dashed([BLUE_AT, [CROUCH[0] - 46, CROUCH[1] - 14]], '#cfe3ff', wa, 5); dashed([LION_AT, [CROUCH[0] - 46, CROUCH[1] + 22]], '#cfe3ff', wa, 5); }
    // "sent home": the houses, so near
    const cl = ease(t, T.home - .5, T.home + .3) * (1 - ease(t, T.wrong, T.wrong + .5));
    dashed([[3470, 1420], [3620, 1380], [3800, 1330], [4080, 1330]], '#ffd98a', cl, 7);
    glow(4120, 1330, 360, 'rgba(255,214,120,.9)', cl * .5);
    // why she snaps: the forest, its prey thinning out as spring comes late; then the full bowl waiting at Rusty's house
    const hg = ease(t, T.spring + .3, T.spring + 1.1) * (1 - ease(t, T.fun, T.fun + .7));
    if (hg > 0) {
      glow(3150, 1420, 760, 'rgba(255,171,69,.85)', hg * .38);
      SK.alpha(hg, () => name("ThunderClan's hunting ground", 3110, 1215, 96, T.spring + .5, { col: '#ffd59a' }));
      [[2900, 1420], [3060, 1560], [3230, 1380], [3360, 1560], [3470, 1330], [2780, 1580], [3010, 1300], [3300, 1700]].forEach(([x, y], i) => {
        const goes = i < 6 ? ease(t, T.scarce - .2 + i * .22, T.scarce + .2 + i * .22) : 0; // six of the eight are gone when prey is scarce
        mouse(x, y + Math.sin(t * 3 + i) * 2, 2.2, hg * E.back(clamp((t - T.spring - .5) * 3 - i * .25)) * (1 - goes), i % 2 ? 1 : -1);
      });
    }
    const hb = ease(t, T.fun - .3, T.fun + .3) * (1 - ease(t, T.argue, T.argue + .6));
    glow(4150, 1322, 330, 'rgba(255,205,110,.95)', hb * (.6 + .12 * Math.sin(t * 3.3)));
    bowl(BED[0] + 40, BED[1] + 60, 2.0, hb);
    // she has often watched him on that fence
    const fz = ease(t, T.fence16 - .5, T.fence16 + .2) * (1 - ease(t, T.offer + .2, T.offer + .8));
    if (fz > 0) { SK.alpha(fz, () => dashed([BLUE_AT, [3545, 1338], POST], '#cfe3ff', 1, 5)); glow(POST[0], POST[1], 190, 'rgba(255,150,40,.9)', fz * (.55 + .12 * Math.sin(t * 4))); }
    // the offer
    const jn = ease(t, T.join - .1, T.join + .5) * (1 - ease(t, T.why3, T.why3 + .5));
    glow(FACE_R[0], FACE_R[1], 260, 'rgba(255,171,69,.9)', jn * (.5 + .15 * Math.sin(t * 5)));
    // why a kittypet: Sunningrocks, lost because ThunderClan was outnumbered
    const sr = ease(t, T.sunW - .4, T.sunW + .4) * (1 - ease(t, T.worlds - .2, T.worlds + .5));
    if (sr > 0) {
      glow(1690, 735, 560, 'rgba(60,160,255,.85)', sr * (.5 + .1 * Math.sin(t * 4)));
      SK.alpha(sr, () => { name('Sunningrocks', 1700, 960, 150, T.sunW - .2); name('ThunderClan Camp', CAMP[0], CAMP[1] - 250, 130, T.outnum + .3, { col: '#ffd59a' }); });
      glow(CAMP[0], CAMP[1], 460, 'rgba(255,171,69,.9)', sr * .5 * ease(t, T.outnum, T.outnum + .6));
      // RiverClan's many against ThunderClan's few
      for (let i = 0; i < 9; i++) { const p = E.back(clamp((t - T.outnum + .2) * 4 - i * .3)) * sr; if (p > 0) { c.save(); c.globalAlpha *= sr; c.fillStyle = '#58b9f0'; c.strokeStyle = '#0c1a22'; c.lineWidth = 6; c.beginPath(); c.arc(1500 + (i % 3) * 92, 660 + Math.floor(i / 3) * 86, 30 * p, 0, TAU); c.fill(); c.stroke(); c.restore(); } }
      for (let i = 0; i < 4; i++) { const p = E.back(clamp((t - T.outnum + .2) * 4 - i * .3)) * sr; if (p > 0) { c.save(); c.globalAlpha *= sr; c.fillStyle = TH; c.strokeStyle = '#0c1a22'; c.lineWidth = 6; c.beginPath(); c.arc(1860 + (i % 2) * 92, 700 + Math.floor(i / 2) * 86, 30 * p, 0, TAU); c.fill(); c.stroke(); c.restore(); } }
    }
    // two worlds: the forest one side, the house the other
    const two = ease(t, T.paw18 - .5, T.paw18 + .3) * (1 - ease(t, T.l18end + .2, T.l18end + .9));
    glow(3380, 1420, 420, 'rgba(110,220,130,.8)', two * .4); glow(4050, 1330, 420, 'rgba(255,200,110,.85)', two * .4);
    if (two > 0) { SK.alpha(two, () => { name('the wild', 3380, 1230, 84, T.paw18 - .3, { col: '#bff0b0' }); name('home', 4050, 1180, 84, T.paw18, { col: '#ffd98a' }); }); }
    // the cats
    const gone = 1 - ease(t, LEAVE + .2, LEAVE + 1.1);
    const ga = ease(t, T.paw + .1, T.yowl - .05) * gone;
    if (ga > 0) {
      let [gx, gy] = GT(t); const tg = tussle(t, 'gray'); if (tg) { gx = lerp(gx, tg[1], tg[0]); gy = lerp(gy, tg[2], tg[0]); }
      const roll = t > T.crashes && t < T.tumbles + .6 ? -TAU * ease(t, T.crashes, T.tumbles + .6) : 0;
      const cower = ease(t, T.blue, T.blue + .4) * (1 - ease(t, T.wants, T.wants + .6));
      cat(gx, gy + (t < T.yowl ? 0 : hop(GT, t, 2)) + cower * 10, 42, { ...CAT.gray, a: ga, rot: roll, s: 1 - cower * .12, face: t < T.kitty ? (t < T.tumbles + .6 && t > T.crashes ? 'alarmed' : 'snarl') : cower > .3 ? 'worried' : t < T.why2 ? 'happy' : 'cocky', earBack: cower, lx: .6,
        tag: 'GRAYPAW', role: 'apprentice', tagA: ramp(t, T.iam, T.iam + .3) * (1 - ramp(t, T.blue, T.blue + .4)) });
    }
    const ba = ease(t, T.blue - .4, T.blue + .2) * gone;
    if (ba > 0) { const [bx, by] = BT(t); cat(bx, by + hop(BT, t, 7), 50, { ...CAT.blue, a: ba, face: sayFace('blue', t, t > T.blaze && t < T.argue ? 'blaze' : t > T.sorry ? 'warm' : 'stern'), talk: talkOf('blue', t), lx: .6, tag: 'BLUESTAR', role: 'ThunderClan leader', tagA: ramp(t, T.bluestar, T.bluestar + .3) * (1 - ramp(t, T.watching, T.watching + .4)) }); }
    const la = ease(t, T.lionheart - .4, T.lionheart + .2) * gone;
    if (la > 0) { const [lx, ly] = LT(t); cat(lx, ly + hop(LT, t, 9), 48, { ...CAT.lion, a: la, face: sayFace('lion', t, 'stern'), talk: talkOf('lion', t), lx: .6, tag: 'LIONHEART', role: "Graypaw's mentor", tagA: ramp(t, T.lionheart, T.lionheart + .3) * (1 - ramp(t, T.test1, T.test1 + .4)) }); }
  }
  function rustyOnMap(t) {
    if (t < T.house - .1) return;
    if (t > T.camp + .1) return; // the camp draws him itself
    const [x, y] = rustyAt(t);
    // on his fence post from the cut; hidden for a moment while the night turns to morning
    let a = ease(t, T.house - .05, T.house + .2);
    a *= 1 - ease(t, T.morning - .35, T.morning) * (1 - ease(t, T.morning + .3, T.morning + .7));
    if (a <= 0) return;
    const asleep = t > T.night + .9 && t < T.morning;
    const crouch = ease(t, T.crouches - .1, T.crouches + .3) * (1 - ease(t, T.yowl, T.yowl + .2));
    const jumpArc = (u0, u1) => (t > u0 && t < u1 ? -Math.sin(ramp(t, u0, u1) * Math.PI) * 60 : 0);
    let yy = y + crouch * 8 + jumpArc(T.jumps, T.jumps + .55) + jumpArc(T.jumps2, T.jumps2 + .5);
    let xx = x; const tr = tussle(t, 'rusty'); if (tr) { xx = lerp(xx, tr[1], tr[0]); yy = lerp(yy, tr[2], tr[0]); }
    const inWater = t > T.wades - .1 && t < T.wades + 1.5;
    if (t > T.slow + .2) yy += inWater ? Math.sin(t * 9) * 3 : hop((tt) => along(runU(tt)), t, 1);
    else yy += hop(RT, t, 1) * (t > T.runs ? 1 : .6);
    const spun = t > T.spins - .1 && t < T.spins + .4 ? Math.sin(ramp(t, T.spins - .1, T.spins + .4) * Math.PI) * -.5 : 0;
    const face = asleep ? 'bliss' : t < T.jumps ? 'happy' : sayFace('rusty', t, t > T.paw && t < T.spins ? 'alarmed' : t >= T.spins && t < T.kitty ? 'annoyed' : t > T.wrong - .3 && t < T.argue ? 'worried' : t >= T.argue && t < T.waitFor ? 'sad' : t > T.join && t < T.night ? 'happy' : t > T.slow ? 'annoyed' : 'neutral');
    cat(xx, yy, 46, { ...CAT.rusty, a, sleep: asleep, face, talk: talkOf('rusty', t), rot: spun, s: 1 - crouch * .1, lx: t < T.jumps ? -.9 : t > T.kitty && t < T.night ? -.5 : 0, collar: 1,
      tag: 'RUSTY', role: 'house cat', tagA: ramp(t, T.house + .4, T.house + .7) * (1 - ramp(t, T.title - .3, T.title)) + ramp(t, T.look + .4, T.look + .7) * (1 - ramp(t, T.why1 + .5, T.why1 + .8)) + ramp(t, T.okay - .4, T.okay - .1) * (1 - ramp(t, T.past + .6, T.past + 1)) });
    if (t > T.house - .1 && t < T.title + .8) glow(xx, yy, 230, 'rgba(255,140,30,.95)', ease(t, T.house, T.house + .5) * (1 - ease(t, T.title, T.title + .7)) * (.6 + .2 * Math.sin(t * 5)));
    if (inWater) for (let k = 0; k < 5; k++) ripple(xx, yy + 30, T.wades - .1 + k * .3, { r: 42, col: '#d8c79a' });
    if (t > T.what - .05 && t < T.what + 1.2) { const c = g(), p = E.back(ramp(t, T.what - .05, T.what + .25)); c.save(); c.globalAlpha *= 1 - ramp(t, T.what + .9, T.what + 1.2); c.translate(xx + 40, yy - 70); c.scale(p, p); c.fillStyle = '#fff3cf'; c.font = '700 64px "Caveat"'; c.textAlign = 'center'; c.fillText('?', 0, 0); c.restore(); }
  }
  function theRun(t) {
    if (t < T.waiting - .3 || t > T.camp + .6) return;
    const drawCats = t <= T.camp;
    const a = ease(t, T.waiting - .3, T.waiting + .3);
    // the route, drawn as they run it
    dashed(ROUTE, TH, ease(t, T.slow, T.camp - .2, E.lin), 7);
    SK.alpha(ease(t, T.pines - .2, T.pines + .3) * (1 - ease(t, T.ravine, T.ravine + .5)), () => name('the pines', 3240, 1760, 78, T.pines, { col: '#d9f0c2' }));
    SK.alpha(ease(t, T.ruts, T.ruts + .3) * (1 - ease(t, T.ravine, T.ravine + .5)), () => name('Treecutplace', 2760, 1800, 74, T.ruts + .2, { col: '#ffd59a' }));
    // the tree-eater's ruts across the way, one of them full of water
    const ru = ease(t, T.ruts - .2, T.ruts + .4) * (1 - ease(t, T.camp, T.camp + .5));
    if (ru > 0) {
      const c = g(); c.save(); c.globalAlpha *= ru; c.lineCap = 'round';
      for (const [u, wet, dx] of [[.33, 0, -10], [.385, 0, 14], [.45, 1, 0], [.51, 0, -6]]) { // gouges in the mud, one full of water
        const p = along(u), x = p[0] + dx, y = p[1] + 26;
        c.fillStyle = 'rgba(52,36,22,.8)'; c.beginPath(); c.ellipse(x, y, 92, 20, -.12, 0, TAU); c.fill();
        c.fillStyle = wet ? 'rgba(122,108,72,.95)' : 'rgba(86,62,38,.85)'; c.beginPath(); c.ellipse(x, y + 2, 80, 13, -.12, 0, TAU); c.fill();
        if (wet) { c.strokeStyle = 'rgba(235,242,255,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 50, y - 1); c.lineTo(x + 10, y - 7); c.stroke(); }
      }
      c.restore();
    }
    glow(2760, 1860, 260, 'rgba(255,190,110,.8)', ru * .3 * (.8 + .2 * Math.sin(t * 6)));
    // the three of them: Lionheart leads, Whitestorm, and Rusty last, struggling to keep up
    const lead = (k) => (tt) => along(Math.min(1, runU(tt) + k));
    const la = a, wa = ease(t, T.white - .4, T.white + .2);
    const L1 = t < T.slow + .2 ? MEET : lead(.16)(t), W1 = t < T.slow + .2 ? [MEET[0] + 18, MEET[1] + 60] : lead(.08)(t);
    if (drawCats) cat(W1[0], W1[1] + (t > T.slow ? hop(lead(.08), t, 5) : 0), 46, { ...CAT.white, a: wa, face: 'neutral', lx: -.6, tag: 'WHITESTORM', role: 'senior warrior', tagA: ramp(t, T.white, T.white + .3) * (1 - ramp(t, T.fallen, T.fallen + .4)) });
    if (drawCats) cat(L1[0], L1[1] + (t > T.slow ? hop(lead(.16), t, 3) : 0), 48, { ...CAT.lion, a: la, face: t > T.slow ? 'stern' : 'neutral', lx: -.6, tag: 'LIONHEART', tagA: ramp(t, T.waiting, T.waiting + .3) * (1 - ramp(t, T.white, T.white + .3)) });
    if (t > T.fallen - .1 && t < T.pines) { const p = along(.12); SK.alpha(ease(t, T.fallen - .1, T.fallen + .2) * (1 - ease(t, T.pines - .4, T.pines)), () => { const c = g(); c.save(); c.strokeStyle = '#5b4026'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0] - 50, p[1] + 40); c.lineTo(p[0] + 40, p[1] - 30); c.stroke(); c.restore(); }); }
  }
  function camp(t) {
    if (t < T.ravine - .5 || t > T.sunning + .5) return;
    SK.alpha(ease(t, T.camp - .1, T.camp + .4) * (1 - ease(t, T.gather + 1, T.gather + 1.6)), () => name('ThunderClan Camp', 2420, 1262, 96, T.camp));
    // the gorse tunnel into the camp
    const gt = ease(t, T.gorse - .3, T.gorse + .2) * (1 - ease(t, T.camp + .6, T.camp + 1.2));
    glow(ENTRY[0] + 22, ENTRY[1] + 10, 170, 'rgba(201,216,112,.9)', gt * .5);
    // the shaft of sunlight, under every cat
    const sh = ease(t, T.shaft - .2, T.shaft + .6) * (1 - ease(t, T.but - .2, T.but + .4));
    if (sh > 0) { const c = g(), [sx, sy] = rustyAt(t); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= sh * .55; const gr = c.createLinearGradient(sx + 300, sy - 600, sx, sy); gr.addColorStop(0, 'rgba(255,236,170,0)'); gr.addColorStop(1, 'rgba(255,224,150,.9)'); c.fillStyle = gr; c.beginPath(); c.moveTo(sx + 200, sy - 640); c.lineTo(sx + 420, sy - 640); c.lineTo(sx + 70, sy + 50); c.lineTo(sx - 70, sy + 50); c.closePath(); c.fill(); c.restore(); }
    // the Clan gathers beneath the Highrock
    const ca = ease(t, T.camp - .2, T.camp + .6);
    const look = t > T.outsider - .2 ? .8 : 0;
    CROWD.forEach(([x, y, coat], i) => {
      const a = ca * (t < T.gather ? .55 : 1), up = t > T.notE && t < T.longtail ? (Math.floor(t * 3 + i) % 3 === 0 ? 1 : 0) : 0;
      const yy = y + (t > T.roll && t < T.snap + .3 ? Math.sin(t * 9 + i) * 3 : 0);
      cat(x, yy, 26, { ring: TH, coat, a, face: t > T.snap + .3 && t < T.but ? 'happy' : t > T.notE && t < T.snap ? (i % 2 ? 'annoyed' : 'cocky') : t > T.but ? 'alarmed' : 'neutral', lx: look * (x < rustyAt(t)[0] ? .7 : -.7), talk: t > T.notE && t < T.longtail && i % 3 === 0 ? .2 + .5 * Math.abs(Math.sin(t * 13 + i)) : 0 });
      if (up) { const c = g(); c.save(); c.globalAlpha *= .9; c.fillStyle = '#fff3cf'; c.font = '700 40px "Caveat"'; c.textAlign = 'center'; c.fillText(i % 2 ? '!' : '?', x + 30, y - 40); c.restore(); }
    });
    // Graypaw among them
    cat(2538, 1582, 32, { ...CAT.gray, a: ca * ease(t, T.gather, T.gather + .4), face: sayFace('gray', t, t > T.snap + .3 && t < T.but ? 'happy' : t > T.but ? 'alarmed' : 'neutral'), talk: talkOf('gray', t), lx: -.5 });
    // Bluestar on the Highrock
    const bA = ease(t, T.gather - .5, T.gather);
    cat(HIGH[0], HIGH[1], 48, { ...CAT.blue, a: bA, face: sayFace('blue', t, t > T.flash - .2 && t < T.hey ? 'blaze' : t > T.but ? 'alarmed' : 'stern'), talk: talkOf('blue', t), lx: -.5, ly: .3,
      tag: 'BLUESTAR', tagA: ramp(t, T.gather, T.gather + .3) * (1 - ramp(t, T.outsider, T.outsider + .3)) });
    if (t > T.gather + .3 && t < T.outsider) for (let k = 0; k < 3; k++) { const ph = ((t - T.gather) * 1.2 + k / 3) % 1, c = g(); c.save(); c.globalAlpha *= (1 - ph) * .6; c.strokeStyle = '#ffd59a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(HIGH[0], HIGH[1], 70 + ph * 260, Math.PI * .22, Math.PI * .78); c.stroke(); c.restore(); }
    if (t > T.flash - .1 && t < T.flash + .8) SK.sparkle(HIGH[0] - 14, HIGH[1] - 10, 40, 1 - ramp(t, T.flash + .3, T.flash + .8), 61, '#cfe3ff');
    // Lionheart and Whitestorm by the gorse, from where the run ended
    if (t > T.camp) {
    const lp = track([[T.camp, ENTRY], [T.camp + .8, [2618, 1462]]])(t), wp = track([[T.camp, ENTRY], [T.camp + 1, [2628, 1545]]])(t);
    cat(lp[0], lp[1], 40, { ...CAT.lion, a: 1, face: t > T.snap && t < T.but ? 'warm' : 'stern', lx: -.6 });
    cat(wp[0], wp[1], 38, { ...CAT.white, a: 1, face: t > T.snap && t < T.but ? 'happy' : 'neutral', lx: -.6 });
    }
    // Longtail, the fight and the collar
    const lA = ca, fighting = t > T.leaps + .35 && t < T.snap;
    let [lx, ly] = LONG; let [rx, ry] = rustyAt(t);
    if (fighting) { // a screeching ball of fur, rolling across the clearing
      const u = (t - T.leaps - .35), cx = lerp(2338, 2378, ease(t, T.roll, T.snap)), cy = 1486 + Math.sin(u * 1.3) * 6, an = u * 7.5;
      lx = cx + Math.cos(an) * 34; ly = cy + Math.sin(an) * 22; rx = cx - Math.cos(an) * 34; ry = cy - Math.sin(an) * 22;
      if (t > T.bites) { const pull = ease(t, T.bites, T.everything + .4); lx = lerp(lx, 2305, pull); ly = lerp(ly, 1482, pull); rx = lerp(rx, 2412, pull); ry = lerp(ry, 1497, pull); }
    }
    if (t >= T.snap) { lx = lerp(2305, 2282, ease(t, T.snap, T.snap + .4)); ly = 1482; }
    const longFace = t < T.once - .2 ? 'cocky' : t < T.snap + .4 ? 'snarl' : t < T.but ? 'annoyed' : 'alarmed';
    cat(lx, ly, 40, { ...CAT.long, a: lA, face: sayFace('long', t, longFace), talk: talkOf('long', t), lx: .6, tag: 'LONGTAIL', role: 'young warrior', tagA: ramp(t, T.longtail - .1, T.longtail + .3) * (1 - ramp(t, T.roll + 1, T.roll + 1.5)) });
    // the collar stretched between them, then snapped
    const stretch = ease(t, T.bites, T.bites + .4) * (t < T.snap ? 1 : 0);
    if (stretch > 0) { const c = g(); c.save(); c.globalAlpha *= stretch; c.strokeStyle = '#3f72b5'; c.lineWidth = 8 + Math.sin(t * 30) * 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx + 22, ly + 8); c.lineTo(rx - 10, ry + 30); c.stroke(); c.restore(); }
    if (t >= T.snap) brokenCollar(lx + 26, ly + 30, 1, 1 - ease(t, T.but, T.but + .6));
    if (t >= T.snap && t < T.snap + 1.2) { const d = t - T.snap; const c = g(); c.save(); c.globalAlpha *= 1 - d / 1.2; c.fillStyle = '#f1c24b'; c.beginPath(); c.arc(2350 + d * 60, 1486 - Math.sin(Math.min(1, d / .8) * Math.PI) * 90 + d * 30, 9, 0, TAU); c.fill(); c.restore(); }
    clash(2330, 1486, T.leaps + .4, 1.0); for (let k = 0; k < 14; k++) { const tk = T.roll + k * .42; if (tk > T.snap - .1) break; clash(2358 + (rnd(k) - .5) * 60, 1486 + (rnd(k + 5) - .5) * 30, tk, .55 + rnd(k + 2) * .2); if (k % 3 === 1) slash(2358, 1482, tk, .6, rnd(k) > .5 ? .5 : -.5); }
    clash(2360, 1490, T.snap, 1.5);
    // Rusty: the newcomer, then Firepaw
    const fire = ease(t, T.blazes - .2, T.blazes + .6);
    const named = t > T.named + .3;
    if (fighting) [rx, ry] = jit([rx, ry], t, 6, .5);
    if (t > T.leaps - .05 && t < T.leaps + .45) ry -= Math.sin(ramp(t, T.leaps - .05, T.leaps + .45) * Math.PI) * 70;
    if (t > T.camp + .1) cat(rx, ry, 44, { ring: named ? TH : HOUSE, who: 'rusty', a: 1, fire: fire * (t < T.but ? 1 : 1 - ease(t, T.but, T.but + 1)), collar: t < T.snap ? 1 : 0,
      face: sayFace('rusty', t, t > T.but ? 'alarmed' : t > T.snap + .2 ? (t > T.shaft ? 'happy' : 'neutral') : t > T.once ? 'annoyed' : 'worried'), lx: t > T.climbs ? .2 : t < T.leaps ? -.6 : 0, ly: t > T.climbs ? -.6 : 0,
      tag: named ? 'FIREPAW' : 'RUSTY', role: named ? 'ThunderClan apprentice' : 'house cat', tagA: ramp(t, T.named + .3, T.named + .7) * (1 - ramp(t, T.but, T.but + .4)) + (t < T.named ? ramp(t, T.camp + .4, T.camp + .8) * (1 - ramp(t, T.gather, T.gather + .4)) : 0) });
    if (fire > 0 && t < T.but) for (let i = 0; i < 18; i++) { const ph = (t * (.3 + rnd(i) * .3) + rnd(i + 7)) % 1, [sx, sy] = rustyAt(t); const c = g(); c.save(); c.globalAlpha *= fire * (1 - ph) * .9; c.fillStyle = ['#ffb347', '#ff7a2a', '#ffe2a0'][i % 3]; c.beginPath(); c.arc(sx + (rnd(i + 3) - .5) * 110 + Math.sin(t * 2 + i) * 10, sy + 40 - ph * 170, 2.5 + rnd(i) * 3, 0, TAU); c.fill(); c.restore(); }
    // StarClan has spoken
    if (t > T.spoken && t < T.shaft + .5) for (let i = 0; i < 12; i++) SK.sparkle(2280 + rnd(i + 80) * 300, 1250 + rnd(i + 90) * 100, 22, ease(t, T.spoken, T.spoken + .8) * (1 - ease(t, T.shaft, T.shaft + .5)) * (.5 + .5 * Math.sin(t * 3 + i)), i + 70, '#e6f0ff');
    // why the collar matters: the mark of his owners, in Longtail's teeth; and Rusty, free of it
    const wm = ease(t, T.why4, T.why4 + .5) * (1 - ease(t, T.clever - .3, T.clever + .2));
    if (wm > 0) { glow(lx + 28, ly + 40, 120, 'rgba(159,196,255,.95)', wm * (.6 + .15 * Math.sin(t * 5))); glow(rx, ry, 200, 'rgba(255,171,69,.9)', wm * ease(t, T.free - .2, T.free + .4) * .6); }
    // the Clan calls his new name
    if (t > T.calling - .2 && t < T.but + .4) CROWD.forEach(([x, y], i) => { const ph = ((t - T.calling) * .7 + i * .37) % 1.6; if (ph < 1 && i % 2 === 0) { const c = g(); c.save(); c.globalAlpha *= Math.sin(ph * Math.PI) * (1 - ease(t, T.but, T.but + .4)); c.fillStyle = '#fff3cf'; c.strokeStyle = '#0c1a22'; c.lineWidth = 6; c.lineJoin = 'round'; c.font = '700 34px "Caveat"'; c.textAlign = 'center'; c.strokeText('Firepaw!', x + 10, y - 40 - ph * 26); c.fillText('Firepaw!', x + 10, y - 40 - ph * 26); c.restore(); } });
    // Ravenpaw staggers in, bleeding, and climbs the Highrock
    const RV = track([[T.staggers - .3, [2720, 1600]], [T.raven, [2560, 1530]], [T.climbs, [2460, 1450]], [T.climbs + .9, RAVEN_ROCK]], E.sine);
    const va = ease(t, T.staggers - .4, T.staggers);
    if (va > 0) {
      const [vx, vy] = RV(t), wob = t < T.climbs + .9 ? Math.sin(t * 7) * 8 : 0;
      for (let k = 0; k < 10; k++) { const tk = T.staggers + k * .35; if (tk > t || tk > T.climbs + 1) continue; const p = RV(tk); const c = g(); c.save(); c.globalAlpha *= .8; c.fillStyle = '#a3171b'; c.beginPath(); c.ellipse(p[0] + (k % 2 ? 10 : -8), p[1] + 34, 7, 4, 0, 0, TAU); c.fill(); c.restore(); }
      cat(vx + wob, vy + hop(RV, t, 4), 42, { ...CAT.raven, a: va, face: 'alarmed', talk: t > T.dead - .05 && t < T.deadEnd ? .2 + .8 * Math.abs(Math.sin(t * 15)) : 0, lx: -.4, tilt: Math.sin(t * 5) * .08,
        tag: 'RAVENPAW', role: 'apprentice', tagA: ramp(t, T.raven, T.raven + .3) * (1 - ramp(t, T.dead + 1.2, T.dead + 1.6)) });
      glow(vx, vy, 140, 'rgba(200,20,30,.7)', va * .35);
    }
  }
  function sunningrocks(t) {
    if (t < T.next - .5) return;
    const a = ease(t, T.sunning - .3, T.sunning + .5);
    glow(1690, 735, 520, 'rgba(255,60,50,.8)', a * (.3 + .1 * Math.sin(t * 4)));
    SK.alpha(a, () => name('Sunningrocks', 1700, 470, 112, T.sunning));
    const ta = ease(t, T.tiger - .2, T.tiger + .4);
    if (ta > 0) cat(1760, 760, 60, { ...CAT.tiger, a: ta, s: 1 + (1 - E.out(ta)) * .4, face: 'blaze', lx: .5, tag: 'TIGERCLAW', tagA: ta });
  }

  /* ---------------------------------------------------------------- over the picture, in screen space */
  function band(y0, y1, a) { const c = g(), gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(4,9,13,0)'); gr.addColorStop(.5, `rgba(4,9,13,${a})`); gr.addColorStop(1, 'rgba(4,9,13,0)'); c.fillStyle = gr; c.fillRect(0, y0, W, y1 - y0); }
  function star(t0, d, from, to) {
    const t = SK.T, u = (t - t0) / d; if (u < 0 || u > 1.25) return;
    const c = g(), e = E.out(clamp(u)), x = lerp(from[0], to[0], e), y = lerp(from[1], to[1], e), tu = clamp(e - .3 - Math.max(0, u - 1) * 2.2), tx = lerp(from[0], to[0], tu), ty = lerp(from[1], to[1], tu), fade = 1 - clamp((u - .9) / .35);
    const gr = c.createLinearGradient(tx, ty, x, y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,246,214,.95)');
    c.save(); c.globalAlpha = fade; c.lineCap = 'round'; c.strokeStyle = gr; c.lineWidth = 16; c.shadowColor = '#ffe9b0'; c.shadowBlur = 44; c.beginPath(); c.moveTo(tx, ty); c.lineTo(x, y); c.stroke();
    c.fillStyle = '#fffdf2'; c.shadowBlur = 70; c.beginPath(); c.arc(x, y, 19, 0, TAU); c.fill(); c.restore();
    SK.sparkle(x, y, 110, fade, 5, '#fff6d0');
  }
  function stars(a) { const c = g(), t = SK.T; for (let i = 0; i < 70; i++) { const x = rnd(i + 200) * W, y = rnd(i + 300) * H * .42, tw = .35 + .65 * Math.abs(Math.sin(t * (1 + rnd(i) * 2.4) + i)); c.save(); c.globalAlpha = Math.min(1, a * tw * (1 - y / (H * .46)) * .8); c.fillStyle = '#f4f8ff'; c.shadowColor = '#cfe3ff'; c.shadowBlur = 10; c.beginPath(); c.arc(x, y, 1.6 + rnd(i + 5) * 2.4, 0, TAU); c.fill(); c.restore(); } }
  function wrap(c, text, maxW) { const out = []; let line = ''; for (const wd of text.split(' ')) { const tr = line ? line + ' ' + wd : wd; if (c.measureText(tr).width > maxW && line) { out.push(line); line = wd; } else line = tr; } if (line) out.push(line); return out; }
  /** a character's portrait card in a lower corner: the face large, the name, who they are, and what they say, word by word */
  function portrait(p) {
    const t = SK.T; if (t < p.t0 - .05 || t > p.t1 + .4) return;
    const c = g(), a = E.out(ramp(t, p.t0, p.t0 + .3)) * (1 - ramp(t, p.t1, p.t1 + .35)), Lf = p.side !== 'r';
    const k = p.big ? ease(t, p.big[0], p.big[0] + .35, E.out) * (1 - ease(t, p.big[1], p.big[1] + .4)) : 0;
    const r = 112 + 120 * k, cx = Lf ? 176 + 100 * k - (1 - a) * 70 : W - 176 - 100 * k + (1 - a) * 70, cy = H - 172 - 130 * k, col = p.cat.ring;
    const nm = typeof p.name === 'function' ? p.name(t) : p.name, ro = typeof p.role === 'function' ? p.role(t) : p.role;
    c.save(); c.font = '700 54px "Oswald"'; const tw = c.measureText(nm).width + 54 * .1 * nm.length; c.font = '500 28px "Oswald"'; const tw2 = c.measureText(ro.toUpperCase()).width + 4 * ro.length; c.restore();
    const bw = Math.max(tw, tw2) + r + 74, bx = Lf ? cx - 20 : cx + 20 - bw, tx = Lf ? cx + r + 30 : cx - r - 30;
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(6,13,18,.86)'; rr(c, bx, cy - 4, bw, 116, 18); c.fill(); c.fillStyle = col; c.fillRect(Lf ? bx + bw - 7 : bx, cy + 10, 7, 88); c.restore();
    caps(nm, tx, cy + 36, 54, { a, col: '#fff7e6', wt: 700, ls: 5.4, align: Lf ? 'left' : 'right' });
    caps(ro.toUpperCase(), tx, cy + 82, 28, { a, col, wt: 500, ls: 4, align: Lf ? 'left' : 'right' });
    for (const s of p.says || []) {
      const sa = E.out(ramp(t, s.t0 - .1, s.t0 + .15)) * (1 - ramp(t, s.t1, s.t1 + .22)) * a; if (sa <= 0) continue;
      const words = s.text.split(' '), n = Math.ceil(words.length * clamp((t - s.t0) / Math.max(.3, (s.t1 - s.t0) * .8) + .1));
      c.save(); c.font = 'italic 700 46px "Playfair Display"';
      const lines = wrap(c, s.text, 860), lw = Math.max(...lines.map(l => c.measureText(l).width)), bw2 = lw + 76, bh = 40 + lines.length * 56;
      const x0 = Lf ? cx + r * (.45 + .3 * k) : cx - r * (.45 + .3 * k) - bw2, y0 = cy - 40 - bh - r * .55 * (1 + k) - (1 - sa) * 14;
      c.globalAlpha = sa; c.fillStyle = 'rgba(255,247,230,.97)'; rr(c, x0, y0, bw2, bh, 26); c.fill();
      c.beginPath(); const ax = Lf ? x0 + 46 : x0 + bw2 - 46; c.moveTo(ax - 18, y0 + bh - 4); c.lineTo(ax + 18, y0 + bh - 4); c.lineTo(ax + (Lf ? -24 : 24), y0 + bh + 34); c.closePath(); c.fill();
      c.fillStyle = '#16222b'; c.textBaseline = 'middle'; c.textAlign = 'left';
      let shown = 0; lines.forEach((l, li) => { const ws = l.split(' '), take = Math.max(0, Math.min(ws.length, n - shown)); shown += ws.length; if (take > 0) c.fillText(ws.slice(0, take).join(' '), x0 + 38, y0 + 48 + li * 56); });
      c.restore();
    }
    cat(cx, cy, r, { ...p.cat, card: true, a, face: p.face(t), talk: p.talk(t), collar: p.collar ? p.collar(t) : 0, lx: (Lf ? .5 : -.5) * (p.talk(t) > 0 ? 1 : .4 + .4 * Math.sin(t * .8)) });
  }
  // the cards: a cat the narrator names or quotes, in the corner of the frame it stands on
  const WHO = {
    rusty: { cat: CAT.rusty, name: (t) => (t > T.named + .3 ? 'FIREPAW' : 'RUSTY'), role: (t) => (t > T.named + .3 ? 'apprentice' : 'house cat'), collar: (t) => (t < T.snap ? 1 : 0) },
    smudge: { cat: CAT.smudge, name: 'SMUDGE', role: "Rusty's neighbour" },
    gray: { cat: CAT.gray, name: 'GRAYPAW', role: 'ThunderClan apprentice' },
    blue: { cat: CAT.blue, name: 'BLUESTAR', role: 'ThunderClan leader' },
    lion: { cat: CAT.lion, name: 'LIONHEART', role: "Graypaw's mentor" },
    long: { cat: CAT.long, name: 'LONGTAIL', role: 'young warrior' },
    raven: { cat: CAT.raven, name: 'RAVENPAW', role: 'apprentice' },
  };
  const card = (who, side, t0, t1, face, says, big) => ({ who, ...WHO[who], side, t0, t1, big: big || null, says: says || [],
    face: typeof face === 'function' ? face : () => face, talk: (t) => talkOf(who, t) });
  const CARDS = [
    card('rusty', 'l', T.why1 + .5, T.smudge - .5, 'happy'),
    card('smudge', 'r', T.smudge - .1, T.l5end + .3, (t) => (t > T.wild - .3 ? 'alarmed' : 'worried'), [{ text: '“Those woods are full of wildcats!”', t0: T.wild - .3, t1: T.l5end + .1 }]),
    card('gray', 'l', T.kitty - .1, T.l10end + .2, (t) => (t > T.iam ? 'cocky' : 'happy')),
    card('blue', 'l', T.bluestar - .1, T.l12end + .2, 'stern'),
    card('lion', 'r', T.lionheart - .1, T.l12end + .2, 'stern'),
    card('lion', 'l', T.wants, T.wrong - .1, (t) => (t > T.sent - .2 ? 'blaze' : 'stern'), [{ text: '“Send him home.”', t0: T.sent - .2, t1: T.wrong - .2 }]),
    card('rusty', 'r', T.wrong - .1, T.l13end + .25, 'worried', [{ text: '“Surely there’s enough to go around?”', t0: T.surely, t1: T.l13end + .1 }]),
    card('blue', 'l', T.blaze, T.spring + .6, 'blaze', [{ text: '“There is never enough.”', t0: T.never, t1: T.neverEnd + .5 }], [T.never - .1, T.neverEnd + .6]),
    card('rusty', 'r', T.argue - .2, T.l15end + .3, (t) => (t > T.sorry - .6 ? 'sad' : 'worried'), [{ text: '“I’m sorry.”', t0: T.sorry - .3, t1: T.l15end + .2 }]),
    card('blue', 'l', T.waitFor + .2, T.joinEnd + .3, 'warm', [{ text: '“Join ThunderClan.”', t0: T.join, t1: T.joinEnd + .2 }]),
    card('smudge', 'r', T.tells - .1, T.sun2 - .4, 'sad'),
    card('blue', 'r', T.gather + .3, T.notE - .2, 'stern'),
    card('long', 'l', T.longtail - .1, T.l25end + .2, 'snarl', [{ text: '“Once a kittypet, always a kittypet.”', t0: T.once, t1: T.hungry - .2 }], [T.once - .1, T.hungry - .1]),
    card('blue', 'r', T.clever - .3, T.l30end + .2, (t) => (t > T.sign - .3 ? 'stern' : 'warm'), [{ text: '“A sign from StarClan.”', t0: T.sign - .3, t1: T.argue30 - .3 }]),
    card('raven', 'l', T.raven - .1, T.dead - .4, 'alarmed'),
  ];

  function chip(str, x, y, t0, t1, o = {}) {
    const t = SK.T, a = E.out(ramp(t, t0, t0 + .18)) * (1 - ease(t, t1, t1 + .35)); if (a <= 0) return;
    const c = g(), size = o.size ?? 44; c.save(); c.font = `700 ${size}px "Oswald"`; const tw = c.measureText(str).width + size * .16 * str.length; c.restore();
    c.save(); c.translate(x, y); c.rotate(o.rot ?? 0); c.scale(1.3 - .3 * a, 1.3 - .3 * a); c.globalAlpha = a; c.fillStyle = 'rgba(6,13,18,.86)'; rr(c, -tw / 2 - 30, -size * .82, tw + 60, size * 1.64, 12); c.fill(); c.fillStyle = o.col ?? '#ffb347'; c.fillRect(-tw / 2 - 30, -size * .82, 7, size * 1.64); c.restore();
    SK.at(x, y, o.rot ?? 0, 1.3 - .3 * a, () => caps(str, 6, 2, size, { a, col: o.txt ?? '#fff7e6', wt: 700, ls: size * .16 }));
  }
  function big(str, t0, t1, o = {}) {
    const t = SK.T; if (t < t0 || t >= t1) return;
    const c = g(), p = E.out(ramp(t, t0, t0 + .16)) * (1 - ramp(t, t1 - .3, t1)), s = 1.5 - .5 * E.out(ramp(t, t0, t0 + .16)) + (t - t0) * .03, size = o.size ?? 176;
    c.save(); c.translate(W / 2, o.y ?? H * .5); c.scale(s, s); c.globalAlpha = p;
    c.font = `${o.italic ? 'italic ' : ''}900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.shadowColor = o.glow ?? 'rgba(0,0,0,.85)'; c.shadowBlur = 44; c.lineWidth = 16; c.strokeStyle = 'rgba(6,10,14,.9)'; c.strokeText(str, 0, 0);
    c.shadowBlur = o.glow ? 30 : 0; c.fillStyle = o.col ?? '#fff3e2'; c.fillText(str, 0, 0);
    c.restore();
  }

  // Rusty's four tests, ticked off top right as he passes them: a paw print each
  const TESTS = [[T.test1, 'FOUGHT BACK'], [T.test2, 'SAID SORRY'], [T.test3, 'KEPT UP'], [T.test4, 'STOOD HIS GROUND']];
  function tally(t) {
    const a = ease(t, T.test1 - .3, T.test1) * (1 - ease(t, T.named - .6, T.named - .1)); if (a <= 0) return;
    const c = g(), x = W - 64, y = 62;
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(6,13,18,.8)'; rr(c, x - 396, y - 34, 418, 124, 16); c.fill(); c.fillStyle = '#ffb347'; c.fillRect(x + 15, y - 34, 7, 124); c.restore();
    caps('RUSTY’S TESTS', x, y - 6, 25, { align: 'right', col: '#ffb347', a, ls: 4.5 });
    let last = null, lastT = 0;
    TESTS.forEach(([tt, label], i) => {
      const on = t >= tt, p = on ? E.back(ramp(t, tt, tt + .35)) : 0, px = x - 16 - (3 - i) * 46, py = y + 68, s = on ? .75 + .25 * p : .75;
      c.save(); c.globalAlpha = a; c.translate(px, py); c.scale(s, s); c.fillStyle = on ? '#ffb347' : 'rgba(255,243,226,.26)';
      c.beginPath(); c.ellipse(0, 5, 11, 9, 0, 0, TAU); c.fill(); for (const [dx, dy] of [[-12, -7], [-4.5, -13], [4.5, -13], [12, -7]]) { c.beginPath(); c.arc(dx, dy, 4.6, 0, TAU); c.fill(); }
      c.restore(); if (on) { last = label; lastT = tt; }
    });
    if (last) caps(last, x - 200, y + 70, 27, { align: 'right', col: '#fff7e6', a: a * E.out(ramp(t, lastT, lastT + .3)), wt: 700, ls: 3 });
  }
  /** a question the film stops to answer, large, under the top of the frame */
  const why = (str, t0, t1) => chip(str, W / 2, H * .2, t0, t1, { size: 56, col: '#ffd98a' });

  function overlay(t) {
    const c = g();
    // the cold open: the sky over the camp, the star, the prophecy
    const sky = 1 - ease(t, T.house - .1, T.house + .2);
    if (sky > 0) { stars(sky); star(T.proph[0] - .25, 1.1, [W * .08, H * .06], [W * .82, H * .36]); }
    if (t < T.house + .05) {
      const a = ease(t, T.proph[0] - .1, T.proph[0] + .3) * (1 - ease(t, T.house - .2, T.house));
      c.save(); c.globalAlpha = a; band(H * .6, H * 1.02, .9); c.restore();
      const wd = ['Fire', 'alone', 'can', 'save', 'our', 'Clan.'];
      c.save(); c.font = 'italic 700 118px "Playfair Display"'; c.textBaseline = 'middle'; c.textAlign = 'left';
      const sp = 32, ws = wd.map((s) => c.measureText(s).width), tot = ws.reduce((x, y) => x + y, 0) + sp * (wd.length - 1);
      let x = W / 2 - tot / 2;
      wd.forEach((s, i) => { const t0 = T.proph[i], p = E.out(ramp(t, t0 - .06, t0 + .22)); if (p > 0) { c.globalAlpha = a * p; c.shadowColor = 'rgba(255,120,20,.95)'; c.shadowBlur = 34 + 10 * Math.sin(t * 6 + i); c.fillStyle = i === 0 ? '#ffb347' : '#fff0d6'; c.fillText(s, x, H * .8 + (1 - p) * 26); c.shadowBlur = 0; c.fillText(s, x, H * .8 + (1 - p) * 26); } x += ws[i] + sp; });
      c.restore();
      caps('LAST TIME · SPOTTEDLEAF’S PROPHECY', W / 2, H * .68, 30, { a: a * ease(t, T.l0end - .2, T.l0end + .3), col: '#ffb347', ls: 9 });
    }
    // the cut to the fence: a flash
    { const d = Math.abs(t - T.house); if (d < .08) { c.fillStyle = `rgba(255,236,200,${(1 - d / .08) * .8})`; c.fillRect(0, 0, W, H); } }
    // the title
    if (t >= T.title - .2 && t < T.look + .6) {
      const a = ease(t, T.title - .1, T.title + .4) * (1 - ease(t, T.look - .25, T.look + .25));
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(4,9,13,.45)'; c.fillRect(0, 0, W, H); c.restore();
      caps('WARRIORS', W / 2, H * .3, 50, { a: a * ease(t, T.title, T.title + .4), col: '#ffb347', ls: 24 });
      const k = ease(t, T.title - .05, T.title + .4, E.out);
      c.save(); c.globalAlpha = a * k; c.font = '900 168px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 40; c.fillStyle = '#fff3e2';
      c.translate(W / 2, H * .44); c.scale(1.06 - .06 * k, 1.06 - .06 * k); c.fillText('Into the Wild', 0, 0); c.restore();
      const k3 = ease(t, T.told - .1, T.told + .4, E.out);
      c.save(); c.globalAlpha = a * k3; c.font = 'italic 400 56px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 24; c.fillStyle = '#ffe2b0'; c.fillText('told by the map', W / 2, H * .565 + (1 - k3) * 16); c.restore();
      const k4 = ease(t, T.place - .1, T.place + .35, E.out);
      for (let i = 0; i < 12; i++) { c.save(); c.globalAlpha = a * k4; c.translate(W / 2 + (i - 5.5) * 46, H * .67); const cur = i === 1; c.fillStyle = i === 0 ? 'rgba(255,179,71,.75)' : cur ? '#ffb347' : 'rgba(255,243,226,.45)'; c.beginPath(); c.arc(0, 0, cur ? 12 + Math.sin(t * 6) * 1.5 : 7, 0, TAU); c.fill(); c.restore(); }
      caps('PLACE 2 OF 12 · TWOLEGPLACE', W / 2, H * .75, 44, { a: a * ease(t, T.twoName - .1, T.twoName + .3), col: '#fff7e6', wt: 700, ls: 7 });
    }
    // where we are
    const chipIn = ease(t, T.look + .2, T.look + .6, E.out);
    if (chipIn > 0) {
      const x = 64 - (1 - chipIn) * 40, y = 62;
      const nextP = t > T.next - .1, atCamp = t > T.camp - .2, onRun = t > T.slow;
      const label = nextP ? 'NEXT  ·  PLACE 3 OF 12' : 'PLACE 2 OF 12';
      const place = nextP ? 'SUNNINGROCKS' : atCamp ? 'THUNDERCLAN CAMP' : onRun ? 'THE WAY TO CAMP' : 'TWOLEGPLACE';
      c.save(); c.globalAlpha = chipIn; c.fillStyle = 'rgba(6,13,18,.8)'; rr(c, x - 22, y - 34, 478, 124, 16); c.fill(); c.fillStyle = '#ffb347'; c.fillRect(x - 22, y - 34, 7, 124); c.restore();
      caps(label, x + 6, y - 6, 25, { align: 'left', col: '#ffb347', a: chipIn, ls: 4.5 });
      caps(place, x + 6, y + 37, 43, { align: 'left', col: '#fff7e6', a: chipIn, wt: 700, ls: 4 });
      for (let i = 0; i < 12; i++) { c.save(); c.globalAlpha = chipIn; const cur = nextP ? i === 2 && Math.floor(t * 3) % 2 : i === 1; c.fillStyle = i < 2 || cur ? '#ffb347' : 'rgba(255,243,226,.36)'; c.beginPath(); c.arc(x + 12 + i * 22, y + 74, i === 1 && !nextP ? 6.5 : 4.5, 0, TAU); c.fill(); c.restore(); }
    }
    // the night sky over Twolegplace
    const ns = ease(t, T.house, T.house + .6) * (1 - ease(t, T.morning, T.morning + 1.5));
    if (ns > 0) stars(ns * .7);
    tally(t);
    // the questions the film stops to answer
    why('WHY DOES HE JUMP?', T.why1, T.smudge - .6);
    why('WHY DID GRAYPAW ATTACK?', T.why2, T.alone - .4);
    why('WHY A KITTYPET?', T.why3, T.worlds - .4);
    why('WHY DOES THE COLLAR MATTER?', T.why4, T.clever - .4);
    // the turns, in a word each
    chip('HIS FENCE IS THUNDERCLAN’S BORDER', W / 2, H * .88, T.edge + .5, T.side1 - .2, { size: 44, col: TH });
    chip('NOTHING PUSHES HIM OUT', W * .66, H * .88, T.pushing - .2, T.pulling - .4, { size: 42, col: '#ffd98a' });
    chip('SOMETHING PULLS HIM IN', W * .66, H * .88, T.pulling - .2, T.smudge - .6, { size: 42, col: '#bff0b0' });
    chip('REMEMBER THAT BELL', W / 2, H * .88, T.remBell, T.past - .2, { size: 46, col: '#f1c24b' });
    chip('A KITTYPET SHOULD KEEP RUNNING', W / 2, H * .88, T.moment + .3, T.spins - .1, { size: 44, col: '#ffd98a' });
    chip('HE TURNS, AND FIGHTS', W / 2, H * .88, T.spins, T.crashes - .2, { size: 52, col: '#ff7a52' });
    chip('A THIEF ON CLAN LAND', W / 2, H * .88, T.thief - .5, T.alone - .4, { size: 46, col: '#ff7a52' });
    chip('A TEST · FOR BOTH OF THEM', W / 2, H * .2, T.test1 - .1, T.wants + .2, { size: 46, col: TH });
    chip('SPRING IS LATE', W * .34, H * .2, T.spring, T.fun - .4, { size: 42, col: '#ffb347' });
    chip('PREY IS SCARCE', W * .66, H * .2, T.scarce, T.fun - .4, { size: 42, col: '#ff7a52' });
    chip('HER CLAN HUNTS TO SURVIVE', W * .6, H * .88, T.survive - .5, T.fun - .4, { size: 44, col: TH });
    chip('RUSTY HUNTS FOR FUN', W / 2, H * .2, T.fun - .2, T.argue - .1, { size: 46, col: '#ffd98a' });
    chip('OUTNUMBERED', W * .27, H * .62, T.outnum, T.worlds - .4, { size: 48, col: '#58b9f0' });
    chip('SUNHIGH · TOMORROW', W / 2, H * .2, T.sunhigh - .2, T.l18end + .8, { size: 46, col: '#ffd59a' });
    chip('ONE MORE TEST', W / 2, H * .2, w(21, 'test') - .3, T.fallen - .3, { size: 46, col: TH });
    chip('THE WAY TO CAMP', W / 2, H * .2, T.fallen - .1, T.ravine - .2, { size: 46, col: TH });
    chip('AN OUTSIDER?', W / 2, H * .2, T.outsider, T.longtail - .3, { size: 50, col: '#ff7a52' });
    chip('THE MARK OF HIS OWNERS', W * .62, H * .86, T.mark - .2, T.choke - .2, { size: 42, col: '#9fc4ff' });
    chip('SET FREE', W * .62, H * .86, T.free - .2, T.clever - .4, { size: 54, col: TH });
    chip('NO CAT CAN ARGUE WITH STARCLAN', W / 2, H * .2, T.argue30 - .6, T.shaft - .5, { size: 42, col: '#cfe3ff' });
    // the words that land: snap, Firepaw, and the news
    big('SNAP!', T.snap, T.broken + .4, { size: 210, col: '#eaf6ff' });
    if (t > T.named - .3 && t < T.fire2 + 5.6) {
      const a = ease(t, T.named - .1, T.named + .3) * (1 - ease(t, T.fire2 + 4.6, T.fire2 + 5.2));
      if (a > 0) {
        c.save(); c.globalAlpha = a; band(H * .5, H * .95, .85); c.restore();
        for (let i = 0; i < 40; i++) { const ph = (t * (.1 + rnd(i) * .12) + rnd(i + 50)) % 1, x = rnd(i + 9) * W + Math.sin(t * 1.3 + i) * 30, y = H * 1.0 - ph * H * .5; c.save(); c.globalAlpha = a * (1 - ph) * .9; c.fillStyle = ['#ffb347', '#ff7a2a', '#ffe2a0'][i % 3]; c.shadowColor = '#ff8a2a'; c.shadowBlur = 12; c.beginPath(); c.arc(x, y, 2 + rnd(i + 3) * 3.2, 0, TAU); c.fill(); c.restore(); }
        const s = 1.25 - .25 * E.out(ramp(t, T.named - .1, T.named + .4));
        c.save(); c.globalAlpha = a; c.translate(W / 2, H * .7); c.scale(s, s); c.font = '900 168px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(255,120,20,.95)'; c.shadowBlur = 40; c.fillStyle = '#ffb347'; c.fillText('Firepaw', 0, 0); c.shadowBlur = 0; c.fillText('Firepaw', 0, 0); c.restore();
        caps('“FIRE ALONE CAN SAVE OUR CLAN”', W / 2, H * .82, 30, { a: a * ease(t, T.weKnow - .2, T.weKnow + .3), col: '#ffe2b0', ls: 8 });
      }
    }
    if (t > T.dead - .1 && t < T.next + .3) {
      const a = ease(t, T.dead - .05, T.dead + .2) * (1 - ease(t, T.next - .3, T.next + .2));
      const gr = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .95); gr.addColorStop(0, 'rgba(150,10,10,0)'); gr.addColorStop(1, `rgba(150,10,10,${.4 * a})`); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      c.save(); c.globalAlpha = a; band(H * .58, H * .98, .85); c.restore();
      big('Redtail is dead.', T.dead - .05, T.next + .3, { size: 150, col: '#ffd6cf', y: H * .78 });
    }
    CARDS.forEach(portrait);
    // the close: what comes next, and a question for the comments
    const q = ease(t, T.ask - .2, T.ask + .4, E.out);
    if (q > 0) {
      c.save(); c.globalAlpha = q; band(H * .62, H * 1.04, .88); c.restore();
      c.save(); c.globalAlpha = q; c.font = '900 84px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 26; c.fillStyle = '#fff3e2'; c.fillText('Would you have jumped the fence?', W / 2, H * .8 + (1 - q) * 22); c.restore();
      caps('TELL US IN THE COMMENTS', W / 2, H * .9, 30, { a: ease(t, T.ask + .4, T.ask + .9), col: '#ffb347', ls: 9 });
    }
  }

  SK.film({
    duration: DUR, camera, speedLines: false, fadeOut: .9, overlay,
    draw(t) {
      SK.image('map', MW / 2, MH / 2, MW, MH);
      grade(t);
      coldOpen(t); twolegplace(t); woods(t); theRun(t); rustyOnMap(t); camp(t); sunningrocks(t);
    },
  });
})();
