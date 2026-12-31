/* Warriors: Into the Wild, told by the map -- place 2 of 12: Twolegplace (chapters 1 to 3).

   The same film as place 1 (film/film.js): one picture, the illustrated territory map (images/map.jpg,
   4417 x 2475), whose pixels are the world; the camera travels over it; names are lettered by the film;
   cats are the series' own faces (cast/), alone on the map with a soft halo and their Clan's colour as a light under them; night is a grade laid over the map.
   The characters speak in their own voices (lines with a "who" in sketch.json): each one's portrait
   card comes up in a lower corner with what they say, and their medallion's mouth moves on their line.
   Every cue hangs on a spoken word. */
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

  /* ---------------------------------------------------------------- the clock, on the spoken words */
  const L = (i) => SK.line(i) || { start: 0, end: 0 };
  const w = (li, word, n = 0) => SK.w(li, word, L(li).start, 's', n);
  // who speaks each character line (sketch.json's "who"); a line not here is the narrator
  const SPEAK = { 0: 'spot', 1: 'spot', 5: 'rusty', 6: 'rusty', 8: 'smudge', 9: 'rusty', 10: 'smudge', 12: 'rusty', 14: 'rusty', 15: 'gray', 17: 'rusty',
    19: 'gray', 20: 'rusty', 21: 'gray', 22: 'gray', 23: 'rusty', 24: 'gray', 25: 'gray', 27: 'blue', 28: 'blue', 30: 'lion', 32: 'blue', 33: 'blue', 34: 'lion',
    35: 'rusty', 36: 'blue', 37: 'blue', 39: 'rusty', 41: 'blue', 42: 'blue', 43: 'gray', 44: 'blue', 46: 'blue', 47: 'blue', 49: 'rusty', 50: 'rusty',
    52: 'smudge', 57: 'blue', 59: 'long', 63: 'blue', 65: 'blue', 67: 'gray' };
  const T = {
    house: w(2, 'house'), fence0: w(2, 'fence'), title: L(3).start, told: w(3, 'told'), place: w(3, 'place'), twoName: w(3, 'twolegplace'),
    houses: w(4, 'houses'), edge: w(4, 'edge'), rustyIn: w(4, 'rusty'), bowl: w(4, 'bowl'), every: w(4, 'every'), dreams: w(4, 'dreams'), woods: w(4, 'woods'),
    tonight: L(7).start, post: w(7, 'post'), staring: w(7, 'staring'),
    smudge: L(8).start, jumps: w(11, 'jumps'), bell: w(11, 'bell'), rings: w(11, 'rings'), okay: L(12).start,
    past: L(13).start, smells: w(13, 'smells'), crouches: w(13, 'crouches'), jingles: w(13, 'jingles'), gone: w(13, 'gone'),
    paw: L(14).start, yowl: L(15).start, hits: w(16, 'hits'), claws: w(16, 'claws'), teeth: w(16, 'teeth'), wriggles: w(16, 'wriggles'), runs: w(16, 'runs'), behind: w(16, 'behind'),
    fight: L(17).start, spins: w(18, 'spins'), crashes: w(18, 'crashes'), tumbles: w(18, 'tumbles'),
    kitty: L(19).start, what: L(20).start, tame: L(21).start, danger: L(22).start, handle: L(23).start, iam: L(24).start, training: L(25).start,
    clancat: w(26, 'clan'), wildcats: w(26, 'wildcats'), alone: w(26, 'alone'),
    blue: L(27).start, enough0: L(28).start, ferns: w(29, 'ferns'), bluestar: w(29, 'bluestar'), lionheart: w(29, 'lionheart'),
    close: L(30).start, watching: w(31, 'watching'), wits: L(32).start, well: L(33).start, still: L(34).start, mouse: L(35).start,
    never: L(36).start, dare: L(37).start, thought: L(38).start, home: w(38, 'home'), bowl2: w(38, 'bowl'), sorry: L(39).start,
    hoping: L(40).start, wellR: L(41).start, join: L(42).start, cant: L(43).start, needs: L(44).start,
    remember: w(45, 'remember'), proph: w(45, 'prophecy'), few: w(45, 'too'), answer: w(45, 'answer'), worlds: L(46).start, sunhigh: L(47).start,
    night: L(48).start, dream: w(48, 'dream'), yellow: w(48, 'yellow'), heart: L(49).start, knew: L(50).start,
    morning: L(51).start, tells: w(51, 'smudge'), please: L(52).start, touch: w(53, 'touch'), sun2: w(53, 'sunhigh'), jumps2: w(53, 'jumps'), good: w(53, 'good'),
    waiting: L(54).start, white: w(54, 'whitestorm'), slow: w(54, 'slow'),
    fallen: w(55, 'fallen'), pines: w(55, 'pines'), ruts: w(55, 'ruts'), muddy: w(55, 'muddy'), touched: w(55, 'touched'), wades: w(55, 'wades'),
    ravine: w(56, 'ravine'), rocks: w(56, 'rocks'), gorse: w(56, 'gorse'), camp: w(56, 'camp'),
    gather: L(57).start, outsider: w(58, 'outsider'), notE: w(58, 'not'), jeer: L(59).start, longtail: w(60, 'longtail'), leaps: w(60, 'leaps'),
    roll: w(61, 'roll'), bites: w(61, 'bites'), pulls: w(61, 'pulls'), breathe: w(61, 'breathe'), everything: w(61, 'everything'),
    snap: L(62).start, broken: w(62, 'broken'), spoken: L(63).start, shaft: w(64, 'shaft'), blazes: w(64, 'blazes'), fireW: w(64, 'fire'),
    named: L(65).start, namedEnd: L(65).end, fire2: L(66).start, flash: w(66, 'flash'), hey: L(67).start,
    but: L(68).start, staggers: w(68, 'staggers'), raven: w(68, 'ravenpaw'), climbs: w(68, 'climbs'), three: w(68, 'three'),
    dead: L(69).start, deadEnd: L(69).end, next: L(70).start, sunning: w(70, 'sunningrocks'), tiger: w(70, 'tigerclaw'), ask: L(71).start, askEnd: L(71).end,
  };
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
    K(T.place + .4, 3930, 1190, .92, E.inOut), K(T.houses, 3925, 1195, .95, E.lin),
    K(T.edge + .3, 3600, 1260, 1.0, E.inOut), K(T.rustyIn - .5, 3615, 1265, 1.03, E.lin), K(T.rustyIn + .4, 3960, 1345, 1.62, E.inOut), K(T.dreams, 3930, 1345, 1.6, E.sine),
    K(T.woods + .2, 3780, 1340, 1.35, E.inOut), K(T.tonight, 3790, 1345, 1.4, E.lin),
    K(T.post + .6, 3690, 1365, 1.85, E.inOut), K(T.smudge + .2, 3700, 1470, 1.72, E.inOut), K(T.jumps, 3690, 1462, 1.75, E.lin),
    K(T.jumps + .9, 3600, 1385, 1.95, E.inOut), K(T.past, 3570, 1395, 2.0, E.lin), K(T.smells + .6, 3520, 1412, 2.2, E.inOut), K(T.paw, 3528, 1410, 2.3, E.lin),
    K(T.yowl + .3, 3560, 1405, 1.9, E.out), K(T.runs + .6, 3590, 1395, 1.9, E.inOut), K(T.crashes, 3580, 1392, 2.05, E.inOut),
    K(T.kitty + .4, 3568, 1395, 1.95, E.inOut), K(T.training + 1, 3560, 1398, 2.02, E.lin),
    K(T.alone + .5, 3510, 1410, 1.55, E.inOut), K(T.lionheart + .5, 3500, 1412, 1.6, E.lin),
    K(T.close + 1.4, 3700, 1330, 1.08, E.inOut), K(T.watching + .2, 3530, 1412, 1.62, E.inOut),
    K(T.still, 3528, 1410, 1.72, E.lin), K(T.never - .2, 3500, 1405, 1.95, E.inOut), K(T.thought - .2, 3505, 1405, 2.0, E.lin),
    K(T.home + .5, 4000, 1335, 1.5, E.inOut), K(T.sorry + .2, 3545, 1405, 1.72, E.inOut), K(T.cant, 3540, 1405, 1.8, E.lin),
    K(T.remember + .6, 3020, 1360, .6, E.inOut), K(T.answer, 3060, 1370, .64, E.lin),
    K(T.worlds + .7, 3650, 1350, 1.1, E.inOut), K(T.sunhigh + 2.5, 3660, 1345, 1.15, E.lin),
    K(T.night + .9, 3930, 1300, 1.3, E.inOut), K(T.yellow + .3, 3650, 1330, 1.0, E.inOut), K(T.knew + 1, 3700, 1330, 1.1, E.lin),
    K(T.morning + 1, 3770, 1200, 1.05, E.inOut), K(T.please, 3880, 1380, 1.7, E.inOut), K(T.sun2, 3870, 1382, 1.72, E.lin),
    K(T.good + .4, 3600, 1395, 1.7, E.inOut), K(T.waiting + 1, 3500, 1420, 1.75, E.inOut), ...runKeys,
    K(T.rocks, 2560, 1480, 1.6, E.inOut), K(T.camp + .4, 2440, 1455, 1.55, E.inOut),
    K(T.gather + .3, 2455, 1440, 1.6, E.inOut), K(T.outsider, 2430, 1465, 1.45, E.inOut), K(T.jeer + .2, 2380, 1468, 1.8, E.inOut),
    K(T.leaps + .2, 2410, 1475, 1.95, E.inOut), K(T.roll + .3, 2400, 1480, 2.05, E.inOut), K(T.snap - .1, 2400, 1478, 2.2, E.lin), K(T.snap + .5, 2405, 1478, 1.95, E.out),
    K(T.spoken + .4, 2450, 1450, 1.7, E.inOut), K(T.shaft, 2450, 1470, 1.75, E.lin), K(T.blazes + .4, 2440, 1480, 2.1, E.inOut), K(T.namedEnd, 2445, 1478, 2.0, E.lin),
    K(T.hey + .5, 2440, 1475, 1.9, E.lin), K(T.but + .4, 2470, 1455, 1.5, E.inOut), K(T.climbs + .3, 2465, 1420, 1.85, E.inOut), K(T.dead + .3, 2470, 1410, 2.15, E.inOut),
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
  const talkOf = (who, t) => { for (const k in SPEAK) if (SPEAK[k] === who) { const l = L(+k); if (t > l.start && t < l.end - .05) return .2 + .8 * Math.abs(Math.sin(t * 15)); } return 0; };
  const sayFace = (who, t, fallback) => { for (const k in SPEAK) if (SPEAK[k] === who) { const l = L(+k); if (t > l.start - .2 && t < l.end + .3) return FACE[k] || fallback; } return fallback; };
  // each character line's face
  const FACE = { 0: 'alarmed', 1: 'alarmed', 5: 'bored', 6: 'bored', 8: 'worried', 9: 'happy', 10: 'alarmed', 12: 'happy', 14: 'alarmed', 15: 'snarl', 17: 'annoyed',
    19: 'happy', 20: 'bored', 21: 'cocky', 22: 'spooky', 23: 'annoyed', 24: 'happy', 25: 'cocky', 27: 'stern', 28: 'stern', 30: 'stern', 32: 'warm', 33: 'warm',
    34: 'blaze', 35: 'worried', 36: 'blaze', 37: 'blaze', 39: 'sad', 41: 'warm', 42: 'warm', 43: 'alarmed', 44: 'stern', 46: 'stern', 47: 'neutral',
    49: 'bliss', 50: 'happy', 52: 'sad', 57: 'stern', 59: 'snarl', 63: 'stern', 65: 'warm', 67: 'gleeful' };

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
    ring(x, y, (26 + u * 150) * s, '#fff1cf', (1 - u) * .9, 5 * s);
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
    for (let k = 0; k < n; k++) { const d = SK.T - t0 - k * .16; if (d < 0 || d > .9) continue; ring(x, y, 16 + d * 90, '#f1c24b', (1 - d / .9) * .9, 4); }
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
    [T.house, POST], [T.place + .4, POST], [T.place + .45, BED], [T.post - .2, BED], [T.post + .6, POST], [T.jumps, POST], [T.jumps + .55, LAND], [T.past + .4, LAND], [T.smells + .5, CROUCH],
    [T.hits, CROUCH], [T.wriggles, CROUCH], [T.wriggles + .35, [3562, 1392]], [T.runs + .9, FACE_R], [T.night - .1, FACE_R], [T.night + .9, BED], [T.morning, BED], [T.morning + .05, POST],
    [T.jumps2, POST], [T.jumps2 + .5, LAND], [T.waiting + .9, [3512, 1415]],
  ]);
  const rustyAt = (t) => {
    if (t < T.slow + .2) return RT(t);
    if (t < T.camp + .1) return along(runU(t));
    return track([[T.camp, ENTRY], [T.leaps - .05, ENTRY], [T.leaps + .45, [2338, 1486]], [T.snap, [2338, 1486]], [T.snap + .25, [2400, 1495]], [T.shaft, [2400, 1495]], [T.blazes, [2440, 1510]]])(t);
  };
  const GT = track([[T.paw - .3, [3655, 1452]], [T.yowl - .05, [3610, 1440]], [T.yowl + .25, [CROUCH[0] + 24, CROUCH[1] - 18]], [T.wriggles, [CROUCH[0] + 24, CROUCH[1] - 18]], [T.wriggles + .5, [3530, 1430]],
    [T.runs + .3, [3545, 1412]], [T.behind, [3556, 1404]], [T.spins + .2, [3562, 1402]], [T.crashes - .05, [FACE_R[0] - 44, FACE_R[1] + 4]], [T.tumbles + .6, FACE_G]]);
  // the scuffle: the two of them rolling round each other, Graypaw on top
  const tussle = (t, who) => { const k = ease(t, T.yowl + .15, T.yowl + .4) * (1 - ease(t, T.wriggles - .25, T.wriggles)); if (k <= 0) return null; const an = (t - T.yowl) * 6.5, cx = CROUCH[0] + 10, cy = CROUCH[1] - 4, sg = who === 'gray' ? 1 : -1; return [k, cx + sg * Math.cos(an) * 30, cy + sg * Math.sin(an) * 20]; };
  function dust(x, y, t0, n = 5) { const c = g(), d = SK.T - t0; if (d < 0 || d > .8) return; for (let i = 0; i < n; i++) { const an = rnd(i + t0) * TAU, r = 20 + d * 90; c.save(); c.globalAlpha *= (1 - d / .8) * .55; c.fillStyle = '#9b8a6a'; c.beginPath(); c.arc(x + Math.cos(an) * r, y + 26 + Math.sin(an) * r * .4, 8 + d * 14, 0, TAU); c.fill(); c.restore(); } }
  const BT = track([[T.blue - .4, [3380, 1350]], [T.blue + .5, BLUE_AT], [T.sunhigh + 1.2, BLUE_AT], [T.sunhigh + 2.6, [3330, 1360]]]);
  const LT = track([[T.lionheart - .4, [3390, 1480]], [T.lionheart + .4, LION_AT], [T.sunhigh + 1.2, LION_AT], [T.sunhigh + 2.6, [3340, 1480]]]);

  // the Clan in the camp: where each sits, and its coat
  const CROWD = [[2232, 1440, 'grey'], [2240, 1545, 'cream'], [2300, 1625, 'silver'], [2395, 1650, 'dusk'], [2485, 1640, 'brown'], [2245, 1360, 'blackginger'], [2330, 1345, 'cream'], [2580, 1630, 'grey']];
  const LONG = [2300, 1480];

  /* ---------------------------------------------------------------- scenes on the map */
  function coldOpen(t) {
    if (t > T.house + .1) return;
    glow(CAMP[0], CAMP[1], 430, 'rgba(255,170,70,.85)', .25 + .35 * ease(t, L(1).start, L(1).end));
    cat(2325, 1452, 50, { ...CAT.spot, face: 'alarmed', talk: talkOf('spot', t), lx: .4, ly: -.6 });
    cat(2520, 1420, 52, { ...CAT.blue, face: 'alarmed', ly: -.8, lx: -.3 });
  }
  function twolegplace(t) {
    if (t < T.house - .05 || t > T.waiting + 2) return;
    // the gardens' lit windows, and the forest's edge
    const win = ease(t, T.house, T.house + .5) * (t > T.morning ? 1 - ease(t, T.morning, T.morning + 2) * .7 : 1);
    for (const [wx, wy, k] of [[4150, 1322, 0], [4085, 1398, 1], [4240, 1398, 2], [4170, 1490, 3], [4130, 1052, 4], [4380, 1180, 5]]) glow(wx, wy, 90, 'rgba(255,214,120,.9)', win * (.28 + .16 * Math.sin(t * 2.6 + k * 1.7)));
    SK.alpha(1 - ease(t, T.rustyIn, T.rustyIn + .6), () => name('Twolegplace', 3990, 1105, 104, L(4).start + .1));
    const edge = ease(t, T.edge - .2, T.edge + .6) * (1 - ease(t, T.rustyIn, T.rustyIn + .8));
    glow(3300, 1420, 520, 'rgba(255,171,69,.8)', edge * .45);
    SK.alpha(edge, () => name("ThunderClan's forest", 3470, 1235, 74, T.edge, { col: '#ffd59a' }));
    // the duck on the garden pond
    if (t < T.jumps + 1.5 || (t > T.morning && t < T.waiting + 1)) { const u = ((t * .035) % 2), dir = u < 1 ? 1 : -1, xx = POND[0] - 50 + 100 * (u < 1 ? u : 2 - u); duck(xx, POND[1] + Math.sin(t * .7) * 4, 1.0, dir); }
    // Rusty's bowl, and his dreams of the woods
    const bw = ease(t, T.bowl - .1, T.bowl + .3) * (1 - ease(t, T.every, T.every + .6)) + ease(t, T.bowl2 - .1, T.bowl2 + .3) * (1 - ease(t, T.sorry, T.sorry + .5));
    bowl(BED[0] + 62, BED[1] + 30, 1.1, bw);
    const dr = ease(t, T.dreams - .1, T.dreams + .5) * (1 - ease(t, T.tonight, T.tonight + .6));
    const dn = ease(t, T.dream - .1, T.dream + .5) * (1 - ease(t, T.knew + 1, T.knew + 2));
    const bub = Math.max(dr, dn);
    if (bub > 0) {
      const c = g();
      [[3925, 1290, 8], [3870, 1262, 12], [3800, 1232, 18]].forEach(([dx, dy, r2], i) => { const p = E.back(clamp(bub * 3 - i)); if (p > 0) { c.save(); c.globalAlpha *= .9; c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(dx, dy - Math.sin(t * 2 + i) * 3, r2 * p, 0, TAU); c.fill(); c.restore(); } });
      const p = E.back(clamp(bub * 3 - 2));
      if (p > 0) { c.save(); c.globalAlpha *= .92; c.fillStyle = '#fff3cf'; c.beginPath(); c.ellipse(3700, 1190, 110 * p, 70 * p, 0, 0, TAU); c.fill(); c.restore(); mouse(3700 + ((t * 40) % 120) - 60, 1196, 1.1 * p, p, 1); }
    }
    // the fence post: Rusty's gaze into the woods
    const st = ease(t, T.staring - .1, T.staring + .8) * (1 - ease(t, T.jumps, T.jumps + .4));
    glow(3420, 1380, 300, 'rgba(120,220,140,.7)', st * .35);
    // the jump, the bell
    bells(LAND[0], LAND[1] + 30, T.bell + .05, 4);
    if (t > T.jumps && t < T.jumps + .6) ring(POST[0], POST[1], 40 + (t - T.jumps) * 160, '#ff9a3c', 1 - (t - T.jumps) / .6, 4);
    // yellow eyes in the woods, the night of the dream
    if (t > T.yellow - .2 && t < T.morning + 1) eyes([[3420, 1300], [3300, 1360], [3480, 1480], [3220, 1450], [3360, 1550], [3150, 1340], [3530, 1260], [3260, 1250], [3120, 1520], [3440, 1600], [3580, 1560]], T.yellow, 1 - ease(t, T.morning, T.morning + 1));
    // Smudge on his own fence, warning
    const sa = ease(t, T.smudge - .35, T.smudge) * (1 - ease(t, T.okay, T.okay + .6));
    if (sa > 0) cat(SMUDGE_POST[0], SMUDGE_POST[1], 40, { ...CAT.smudge, a: sa, face: sayFace('smudge', t, 'worried'), talk: talkOf('smudge', t), lx: -.7, tag: 'SMUDGE', role: "Rusty's neighbour", tagA: ramp(t, T.smudge, T.smudge + .3) * (1 - ramp(t, L(10).start, L(10).start + .3)) });
    // the morning: two friends on the fence
    if (t > T.morning - .2 && t < T.waiting + 1) {
      const a = ease(t, T.tells - .3, T.tells + .3) * (1 - ease(t, T.jumps2 + .3, T.jumps2 + 1.2)), near = ease(t, T.touch - .2, T.touch + .5) * (1 - ease(t, T.sun2 - .3, T.sun2 + .3));
      cat(SMUDGE_BY[0] - 20 * near, SMUDGE_BY[1] - 6 * near, 40, { ...CAT.smudge, a, face: sayFace('smudge', t, near > .5 ? 'sad' : 'worried'), talk: talkOf('smudge', t), lx: -.7, tag: 'SMUDGE', tagA: ramp(t, T.tells, T.tells + .3) * (1 - ramp(t, T.touch, T.touch + .4)) });
      if (near > .3) { for (let k = 0; k < 3; k++) { const d = (t - T.touch - k * .3); if (d > 0 && d < 1.2) { const c = g(); c.save(); c.globalAlpha *= (1 - d / 1.2) * .9; c.fillStyle = '#ff8fa3'; c.font = `700 ${34 + d * 14}px "Caveat"`; c.fillText('♥', 3665 + k * 8, 1300 - d * 70); c.restore(); } } }
    }
  }
  function woods(t) {
    if (t < T.past - .3 || t > T.night + 1) return;
    // the mouse under the brambles; it runs when the bell jingles
    const ma = ease(t, T.smells - .2, T.smells + .3) * (1 - ease(t, T.gone + .3, T.gone + .8));
    const mx = t < T.jingles ? MOUSE[0] : MOUSE[0] - (t - T.jingles) * 240;
    mouse(mx, MOUSE[1], 1.1, ma, -1);
    if (t > T.smells - .1 && t < T.jingles) for (let k = 0; k < 3; k++) { const ph = (t * .8 + k / 3) % 1; const c = g(); c.save(); c.globalAlpha *= (1 - ph) * .6; c.strokeStyle = '#d9f0c2'; c.lineWidth = 3; c.beginPath(); c.moveTo(MOUSE[0] + 20, MOUSE[1] - 10); c.quadraticCurveTo(MOUSE[0] + 30 + ph * 20, MOUSE[1] - 30 - ph * 20, CROUCH[0] - 20 + ph * 10, CROUCH[1] - 20); c.stroke(); c.restore(); }
    bells(CROUCH[0], CROUCH[1] + 30, T.jingles + .05, 3);
    // the ambush
    if (t > T.paw - .2 && t < T.yowl) { const c = g(); for (let k = 0; k < 6; k++) { const ph = (t * 2.2 + k / 6) % 1; c.save(); c.globalAlpha *= .5 * (1 - ph); c.fillStyle = '#6f7a5a'; c.beginPath(); c.ellipse(3640 + Math.sin(k * 3 + t * 4) * 30, 1446 + Math.cos(k * 2 + t * 5) * 18, 6 + ph * 10, 4 + ph * 6, 0, 0, TAU); c.fill(); c.restore(); } }
    clash(CROUCH[0] + 10, CROUCH[1] - 10, T.yowl + .2, 1.2);
    slash(CROUCH[0] + 6, CROUCH[1] - 14, T.claws, .9, -.5); slash(CROUCH[0] + 12, CROUCH[1] - 2, T.teeth, .8, .45);
    clash(FACE_R[0] - 22, FACE_R[1] - 6, T.crashes, 1.0);
    for (let k = 0; k < 9; k++) { const tk = T.yowl + .3 + k * .45; if (tk < T.wriggles) { dust(CROUCH[0] + 10, CROUCH[1] - 4, tk, 4); if (k % 2) clash(CROUCH[0] + 10 + (rnd(k) - .5) * 50, CROUCH[1] - 4 + (rnd(k + 3) - .5) * 30, tk, .45); } }
    dust(FACE_R[0], FACE_R[1], T.spins - .05, 6); dust(FACE_R[0] - 40, FACE_R[1], T.crashes, 7); dust(FACE_G[0], FACE_G[1], T.tumbles + .5, 5);
    // the tumble: dizzy stars over Graypaw
    if (t > T.tumbles && t < T.kitty + .6) for (let k = 0; k < 4; k++) { const an = t * 4 + k * TAU / 4; SK.sparkle(FACE_G[0] + Math.cos(an) * 46, FACE_G[1] - 62 + Math.sin(an) * 12, 18, (1 - ramp(t, T.kitty, T.kitty + .6)) * .9, k + 40, '#fff1a6'); }
    // more eyes in the ferns: he isn't alone
    if (t > T.alone - .1 && t < T.blue + .6) eyes([[3410, 1350], [3420, 1470]], T.alone, 1 - ease(t, T.blue, T.blue + .5));
    // "so close to Twolegplace": the houses, so near
    const cl = ease(t, T.close + .3, T.close + 1) * (1 - ease(t, T.watching - .3, T.watching + .2));
    dashed([[3470, 1420], [3620, 1380], [3800, 1330], [4080, 1330]], '#ffd98a', cl, 7);
    glow(4120, 1330, 360, 'rgba(255,214,120,.9)', cl * .5);
    // "watching the whole fight": the fight they saw, in rings
    const wa = ease(t, T.watching - .1, T.watching + .3) * (1 - ease(t, T.wits, T.wits + .4));
    if (wa > 0) { ring(CROUCH[0], CROUCH[1], 70 + Math.sin(t * 4) * 6, '#fff1cf', wa * .8, 4); dashed([BLUE_AT, CROUCH], '#cfe3ff', wa, 5); }
    // her answer: the way to the camp, lit for a moment
    const fw = ease(t, T.answer - .3, T.answer + .9) * (1 - ease(t, T.worlds + .2, T.worlds + .8));
    if (fw > 0) { dashed([FACE_R, ...ROUTE], TH, fw, 9); glow(CAMP[0], CAMP[1], 420, 'rgba(255,171,69,.9)', fw * .55); SK.alpha(fw, () => name('ThunderClan Camp', CAMP[0], CAMP[1] - 200, 96, T.answer - .2)); }
    // two worlds: the forest one side, the house the other
    const two = ease(t, T.worlds - .1, T.worlds + .6) * (1 - ease(t, T.sunhigh + 1, T.sunhigh + 2));
    glow(3380, 1420, 420, 'rgba(110,220,130,.8)', two * .4); glow(4050, 1330, 420, 'rgba(255,200,110,.85)', two * .4);
    if (two > 0) { SK.alpha(two, () => { name('the wild', 3380, 1230, 84, T.worlds + .2, { col: '#bff0b0' }); name('home', 4050, 1180, 84, T.worlds + .5, { col: '#ffd98a' }); }); }
    // the cats
    const ga = ease(t, T.paw + .1, T.yowl - .05) * (1 - ease(t, T.sunhigh + 1.6, T.sunhigh + 2.6));
    if (ga > 0) {
      let [gx, gy] = GT(t); const tg = tussle(t, 'gray'); if (tg) { gx = lerp(gx, tg[1], tg[0]); gy = lerp(gy, tg[2], tg[0]); }
      const roll = t > T.crashes && t < T.tumbles + .6 ? -TAU * ease(t, T.crashes, T.tumbles + .6) : 0;
      const cower = ease(t, T.blue, T.blue + .4) * (1 - ease(t, T.close, T.close + .6));
      cat(gx, gy + (t < T.yowl ? 0 : hop(GT, t, 2)) + cower * 10, 42, { ...CAT.gray, a: ga, rot: roll, s: 1 - cower * .12, face: t < T.kitty ? (t < T.tumbles + .6 && t > T.crashes ? 'alarmed' : 'snarl') : sayFace('gray', t, cower > .3 ? 'worried' : 'cocky'), talk: talkOf('gray', t), earBack: cower, lx: .6,
        tag: 'GRAYPAW', role: 'apprentice', tagA: ramp(t, T.iam, T.iam + .3) * (1 - ramp(t, T.blue, T.blue + .4)) });
    }
    const ba = ease(t, T.blue - .4, T.blue + .2) * (1 - ease(t, T.sunhigh + 1.6, T.sunhigh + 2.6));
    if (ba > 0) { const [bx, by] = BT(t); cat(bx, by + hop(BT, t, 7), 50, { ...CAT.blue, a: ba, face: sayFace('blue', t, t > T.wellR ? 'warm' : 'stern'), talk: talkOf('blue', t), lx: .6, tag: 'BLUESTAR', role: 'ThunderClan leader', tagA: ramp(t, T.bluestar, T.bluestar + .3) * (1 - ramp(t, T.watching, T.watching + .4)) }); }
    const la = ease(t, T.lionheart - .4, T.lionheart + .2) * (1 - ease(t, T.sunhigh + 1.6, T.sunhigh + 2.6));
    if (la > 0) { const [lx, ly] = LT(t); cat(lx, ly + hop(LT, t, 9), 48, { ...CAT.lion, a: la, face: sayFace('lion', t, 'stern'), talk: talkOf('lion', t), lx: .6, tag: 'LIONHEART', role: "Graypaw's mentor", tagA: ramp(t, T.lionheart, T.lionheart + .3) * (1 - ramp(t, T.watching, T.watching + .4)) }); }
  }
  function rustyOnMap(t) {
    if (t < T.house - .1) return;
    if (t > T.camp + .1) return; // the camp draws him itself
    const [x, y] = rustyAt(t);
    // on the fence at the cut, gone under the title, then at home; hidden while the night turns to morning
    let a = t < T.place + .45 ? ease(t, T.house - .05, T.house + .2) * (1 - ease(t, T.place, T.place + .4)) : E.out(ramp(t, T.rustyIn - .3, T.rustyIn + .1));
    a *= 1 - ease(t, T.morning - .35, T.morning) * (1 - ease(t, T.morning + .3, T.morning + .7));
    if (a <= 0) return;
    const asleep = (t > T.place && t < T.dreams + .6) || (t > T.night + .9 && t < T.morning);
    const crouch = ease(t, T.crouches - .1, T.crouches + .3) * (1 - ease(t, T.yowl, T.yowl + .2));
    const jumpArc = (u0, u1) => (t > u0 && t < u1 ? -Math.sin(ramp(t, u0, u1) * Math.PI) * 60 : 0);
    let yy = y + crouch * 8 + jumpArc(T.post - .2, T.post + .6) + jumpArc(T.jumps, T.jumps + .55) + jumpArc(T.jumps2, T.jumps2 + .5);
    let xx = x; const tr = tussle(t, 'rusty'); if (tr) { xx = lerp(xx, tr[1], tr[0]); yy = lerp(yy, tr[2], tr[0]); }
    const inWater = t > T.wades - .1 && t < T.wades + 1.5;
    if (t > T.slow + .2) yy += inWater ? Math.sin(t * 9) * 3 : hop((tt) => along(runU(tt)), t, 1);
    else yy += hop(RT, t, 1) * (t > T.runs ? 1 : .6);
    const spun = t > T.spins - .1 && t < T.spins + .4 ? Math.sin(ramp(t, T.spins - .1, T.spins + .4) * Math.PI) * -.5 : 0;
    const face = asleep ? 'bliss' : t < T.place ? 'happy' : sayFace('rusty', t, t > T.paw && t < T.kitty ? 'alarmed' : t > T.never && t < T.sorry ? 'worried' : t > T.join && t < T.night ? 'happy' : t > T.slow ? 'annoyed' : 'neutral');
    cat(xx, yy, 46, { ...CAT.rusty, a, sleep: asleep, face, talk: talkOf('rusty', t), rot: spun, s: 1 - crouch * .1, lx: (t < T.place || (t > T.staring && t < T.jumps)) ? -.9 : t > T.kitty && t < T.night ? -.5 : 0, collar: 1,
      tag: 'RUSTY', role: 'house cat', tagA: ramp(t, T.rustyIn, T.rustyIn + .3) * (1 - ramp(t, T.smudge - .2, T.smudge + .2)) + ramp(t, T.okay + .2, T.okay + .5) * (1 - ramp(t, T.past + .6, T.past + 1)) });
    if (t > T.house - .1 && t < T.place + .6) glow(xx, yy, 230, 'rgba(255,140,30,.95)', ease(t, T.house, T.house + .5) * (1 - ease(t, T.place, T.place + .6)) * (.6 + .2 * Math.sin(t * 5)));
    if (inWater) for (let k = 0; k < 5; k++) ripple(xx, yy + 30, T.wades - .1 + k * .3, { r: 42, col: '#d8c79a' });
    if (t > T.past && t < T.night && t > T.what - .05 && t < T.what + 1.2) { const c = g(), p = E.back(ramp(t, T.what - .05, T.what + .25)); c.save(); c.globalAlpha *= 1 - ramp(t, T.what + .9, T.what + 1.2); c.translate(xx + 40, yy - 70); c.scale(p, p); c.fillStyle = '#fff3cf'; c.font = '700 64px "Caveat"'; c.textAlign = 'center'; c.fillText('?', 0, 0); c.restore(); }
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
    if (gt > 0) { ring(ENTRY[0] + 22, ENTRY[1] + 10, 62, '#c9d870', gt * .8, 7); }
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
    if (t > T.gather && t < L(57).end) for (let k = 0; k < 3; k++) { const ph = ((t - T.gather) * 1.2 + k / 3) % 1; ring(HIGH[0], HIGH[1], 60 + ph * 260, '#ffd59a', (1 - ph) * .6, 5); }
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
    const longFace = t < T.jeer - .2 ? 'cocky' : t < T.snap + .4 ? 'snarl' : t < T.but ? 'annoyed' : 'alarmed';
    cat(lx, ly, 40, { ...CAT.long, a: lA, face: sayFace('long', t, longFace), talk: talkOf('long', t), lx: .6, tag: 'LONGTAIL', role: 'young warrior', tagA: ramp(t, T.longtail - .1, T.longtail + .3) * (1 - ramp(t, T.roll + 1, T.roll + 1.5)) });
    // the collar stretched between them, then snapped
    const stretch = ease(t, T.bites, T.bites + .4) * (t < T.snap ? 1 : 0);
    if (stretch > 0) { const c = g(); c.save(); c.globalAlpha *= stretch; c.strokeStyle = '#3f72b5'; c.lineWidth = 8 + Math.sin(t * 30) * 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx + 22, ly + 8); c.lineTo(rx - 10, ry + 30); c.stroke(); c.restore(); }
    if (t >= T.snap) brokenCollar(lx + 26, ly + 30, 1, 1 - ease(t, T.but, T.but + .6));
    if (t >= T.snap && t < T.snap + 1.2) { const d = t - T.snap; const c = g(); c.save(); c.globalAlpha *= 1 - d / 1.2; c.fillStyle = '#f1c24b'; c.beginPath(); c.arc(2350 + d * 60, 1486 - Math.sin(Math.min(1, d / .8) * Math.PI) * 90 + d * 30, 9, 0, TAU); c.fill(); c.restore(); }
    clash(2330, 1486, T.leaps + .4, 1.0); for (let k = 0; k < 14; k++) { const tk = T.roll + k * .42; if (tk > T.snap - .1) break; clash(2358 + (rnd(k) - .5) * 60, 1486 + (rnd(k + 5) - .5) * 30, tk, .55 + rnd(k + 2) * .2); if (k % 3 === 1) slash(2358, 1482, tk, .6, rnd(k) > .5 ? .5 : -.5); }
    clash(2360, 1490, T.snap, 1.5);
    // the shaft of sunlight
    const sh = ease(t, T.shaft - .2, T.shaft + .6) * (1 - ease(t, T.but - .2, T.but + .4));
    if (sh > 0) { const c = g(), [sx, sy] = rustyAt(t); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= sh * .55; const gr = c.createLinearGradient(sx + 300, sy - 600, sx, sy); gr.addColorStop(0, 'rgba(255,236,170,0)'); gr.addColorStop(1, 'rgba(255,224,150,.9)'); c.fillStyle = gr; c.beginPath(); c.moveTo(sx + 200, sy - 640); c.lineTo(sx + 420, sy - 640); c.lineTo(sx + 70, sy + 50); c.lineTo(sx - 70, sy + 50); c.closePath(); c.fill(); c.restore(); }
    // Rusty: the newcomer, then Firepaw
    const fire = ease(t, T.blazes - .2, T.blazes + .6);
    const named = t > T.named + .3;
    if (fighting) [rx, ry] = jit([rx, ry], t, 6, .5);
    if (t > T.leaps - .05 && t < T.leaps + .45) ry -= Math.sin(ramp(t, T.leaps - .05, T.leaps + .45) * Math.PI) * 70;
    if (t > T.camp + .1) cat(rx, ry, 44, { ring: named ? TH : HOUSE, who: 'rusty', a: 1, fire: fire * (t < T.but ? 1 : 1 - ease(t, T.but, T.but + 1)), collar: t < T.snap ? 1 : 0,
      face: sayFace('rusty', t, t > T.but ? 'alarmed' : t > T.snap + .2 ? (t > T.shaft ? 'happy' : 'neutral') : t > T.jeer ? 'annoyed' : 'worried'), lx: t > T.climbs ? .2 : t < T.leaps ? -.6 : 0, ly: t > T.climbs ? -.6 : 0,
      tag: named ? 'FIREPAW' : 'RUSTY', role: named ? 'ThunderClan apprentice' : 'house cat', tagA: ramp(t, T.named + .3, T.named + .7) * (1 - ramp(t, T.but, T.but + .4)) + (t < T.named ? ramp(t, T.camp + .4, T.camp + .8) * (1 - ramp(t, T.gather, T.gather + .4)) : 0) });
    if (fire > 0 && t < T.but) for (let i = 0; i < 18; i++) { const ph = (t * (.3 + rnd(i) * .3) + rnd(i + 7)) % 1, [sx, sy] = rustyAt(t); const c = g(); c.save(); c.globalAlpha *= fire * (1 - ph) * .9; c.fillStyle = ['#ffb347', '#ff7a2a', '#ffe2a0'][i % 3]; c.beginPath(); c.arc(sx + (rnd(i + 3) - .5) * 110 + Math.sin(t * 2 + i) * 10, sy + 40 - ph * 170, 2.5 + rnd(i) * 3, 0, TAU); c.fill(); c.restore(); }
    // StarClan has spoken
    if (t > T.spoken + 1 && t < T.shaft + .5) for (let i = 0; i < 12; i++) SK.sparkle(2280 + rnd(i + 80) * 300, 1250 + rnd(i + 90) * 100, 22, ease(t, T.spoken + 1, T.spoken + 1.8) * (1 - ease(t, T.shaft, T.shaft + .5)) * (.5 + .5 * Math.sin(t * 3 + i)), i + 70, '#e6f0ff');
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
  // the cards, built from the character lines: consecutive lines of one speaker share a card
  const WHO = {
    spot: { cat: CAT.spot, name: 'SPOTTEDLEAF', role: 'medicine cat', side: 'r' },
    rusty: { cat: CAT.rusty, name: (t) => (t > T.named + .3 ? 'FIREPAW' : 'RUSTY'), role: (t) => (t > T.named + .3 ? 'apprentice' : 'house cat'), collar: (t) => (t < T.snap ? 1 : 0) },
    smudge: { cat: CAT.smudge, name: 'SMUDGE', role: "Rusty's neighbour", side: 'r' },
    gray: { cat: CAT.gray, name: 'GRAYPAW', role: 'ThunderClan apprentice', side: 'l' },
    blue: { cat: CAT.blue, name: 'BLUESTAR', role: 'ThunderClan leader', side: 'l' },
    lion: { cat: CAT.lion, name: 'LIONHEART', role: "Graypaw's mentor", side: 'l' },
    long: { cat: CAT.long, name: 'LONGTAIL', role: 'young warrior', side: 'l' },
  };
  // which corner each speaker's card takes, by scene: the side of the frame they are on
  const sideOf = (who, i) => {
    if (who === 'rusty') return i >= 8 && i <= 12 ? 'l' : i >= 14 && i <= 50 ? 'r' : 'l';
    if (who === 'blue' && i >= 57) return 'r';
    if (who === 'gray' && i >= 60) return 'r';
    return WHO[who].side;
  };
  const BIG = { 15: true, 36: true, 37: true, 59: true }, NOBUBBLE = {}, NOCARD = { 0: true, 1: true };
  const strip = (s) => s.replace(/\[[^\]]*\]\s*/g, '').trim();
  const CARDS = [];
  {
    const keys = Object.keys(SPEAK).map(Number).sort((a, b) => a - b);
    for (const i of keys) {
      if (NOCARD[i]) continue;
      const who = SPEAK[i], l = L(i), side = sideOf(who, i), text = strip(l.text || (l.words || []).map(x => x.text ?? x.w ?? x.word ?? '').join(' '));
      const prev = CARDS[CARDS.length - 1];
      const say = NOBUBBLE[i] ? null : { text: '“' + text + '”', t0: l.start, t1: l.end + .1 };
      if (prev && prev.who === who && prev.side === side && l.start - prev.t1 < 1.6) { prev.t1 = l.end + .3; if (say) prev.says.push(say); if (BIG[i]) prev.big = [l.start - .1, l.end + .2]; continue; }
      CARDS.push({ who, ...WHO[who], side, t0: l.start - .25, t1: l.end + .3, big: BIG[i] ? [l.start - .1, l.end + .2] : null, says: say ? [say] : [],
        face: (t) => sayFace(who, t, 'neutral'), talk: (t) => talkOf(who, t) });
    }
    // a card's own bubble only while its line is said; the previous one goes first
    for (const p of CARDS) p.says.forEach((s, j) => { if (j + 1 < p.says.length) s.t1 = Math.min(s.t1, p.says[j + 1].t0 - .05); });
    CARDS.forEach((p, j) => { const nx = CARDS.slice(j + 1).find(q => q.side === p.side); if (nx && nx.t0 < p.t1 + .35) p.t1 = Math.min(p.t1, nx.t0 + .05); });
  }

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

  function overlay(t) {
    const c = g();
    // the cold open: the sky over the camp, the star, the prophecy in her voice
    const sky = 1 - ease(t, T.house - .1, T.house + .2);
    if (sky > 0) { stars(sky); star(L(0).start - .5, 1.1, [W * .08, H * .06], [W * .82, H * .36]); }
    if (t < T.house + .05) {
      const a = ease(t, L(0).start - .1, L(0).start + .3) * (1 - ease(t, T.house - .2, T.house));
      c.save(); c.globalAlpha = a; band(H * .6, H * 1.02, .9); c.restore();
      const wd = [['Fire', L(0).start], ['alone', L(0).start + .4], ['can', L(1).start], ['save', L(1).start + .3], ['our', L(1).start + .6], ['Clan.', L(1).start + .85]];
      c.save(); c.font = 'italic 700 118px "Playfair Display"'; c.textBaseline = 'middle'; c.textAlign = 'left';
      const sp = 32, ws = wd.map(([s]) => c.measureText(s).width), tot = ws.reduce((x, y) => x + y, 0) + sp * (wd.length - 1);
      let x = W / 2 - tot / 2;
      wd.forEach(([s, t0], i) => { const p = E.out(ramp(t, t0 - .06, t0 + .22)); if (p > 0) { c.globalAlpha = a * p; c.shadowColor = 'rgba(255,120,20,.95)'; c.shadowBlur = 34 + 10 * Math.sin(t * 6 + i); c.fillStyle = i === 0 ? '#ffb347' : '#fff0d6'; c.fillText(s, x, H * .8 + (1 - p) * 26); c.shadowBlur = 0; c.fillText(s, x, H * .8 + (1 - p) * 26); } x += ws[i] + sp; });
      c.restore();
      caps('LAST TIME · SPOTTEDLEAF’S PROPHECY', W / 2, H * .68, 30, { a: a * ease(t, L(1).end - .3, L(1).end + .2), col: '#ffb347', ls: 9 });
    }
    // the cut to the fence: a flash
    { const d = Math.abs(t - T.house); if (d < .08) { c.fillStyle = `rgba(255,236,200,${(1 - d / .08) * .8})`; c.fillRect(0, 0, W, H); } }
    // the title
    if (t >= T.title - .2 && t < L(4).start + .6) {
      const a = ease(t, T.title - .1, T.title + .4) * (1 - ease(t, L(4).start - .25, L(4).start + .25));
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
    const chipIn = ease(t, T.houses + .2, T.houses + .6, E.out);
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
    // the night sky over Twolegplace, and the moon
    const ns = ease(t, T.house, T.house + .6) * (1 - ease(t, T.morning, T.morning + 1.5));
    if (ns > 0) stars(ns * .7);
    // the turns, in a word each
    chip('A CLAN CAT', W * .5, H * .14, T.clancat, T.blue - .3, { size: 48, col: TH });
    chip('“TOO FEW WARRIORS”', W * .5, H * .86, T.few, T.worlds - .2, { size: 50, col: '#ff7a52' });
    chip('SUNHIGH · TOMORROW', W * .5, H * .14, T.sunhigh + .8, T.sunhigh + 3.2, { size: 46, col: '#ffd59a' });
    chip('THE WAY TO CAMP', W * .5, H * .14, T.fallen - .2, T.ravine - .2, { size: 46, col: TH });
    chip('AN OUTSIDER?', W * .5, H * .14, T.outsider, T.jeer - .2, { size: 50, col: '#ff7a52' });
    if (t > T.remember - .2 && t < T.worlds) {
      const a = ease(t, T.remember - .1, T.remember + .4) * (1 - ease(t, T.worlds - .4, T.worlds));
      caps('THE NIGHT OF THE PROPHECY', W / 2, H * .14, 32, { a, col: '#ffb347', ls: 9 });
      ['SPRING IS LATE', 'FEWER KITS'].forEach((s, i) => chip(s, W * .3 + i * W * .4, H * .28, T.proph + i * .25, T.worlds - .4, { size: 40, col: '#ffb347' }));
    }
    // the words that land: snap, Firepaw, and the news
    big('SNAP!', T.snap, T.broken + .4, { size: 210, col: '#eaf6ff' });
    if (t > T.named - .2 && t < T.fire2 + 5.2) {
      const a = ease(t, T.namedEnd + .05, T.namedEnd + .4) * (1 - ease(t, T.fire2 + 4.4, T.fire2 + 5));
      if (a > 0) {
        c.save(); c.globalAlpha = a; band(H * .5, H * .95, .85); c.restore();
        for (let i = 0; i < 40; i++) { const ph = (t * (.1 + rnd(i) * .12) + rnd(i + 50)) % 1, x = rnd(i + 9) * W + Math.sin(t * 1.3 + i) * 30, y = H * 1.0 - ph * H * .5; c.save(); c.globalAlpha = a * (1 - ph) * .9; c.fillStyle = ['#ffb347', '#ff7a2a', '#ffe2a0'][i % 3]; c.shadowColor = '#ff8a2a'; c.shadowBlur = 12; c.beginPath(); c.arc(x, y, 2 + rnd(i + 3) * 3.2, 0, TAU); c.fill(); c.restore(); }
        const s = 1.25 - .25 * E.out(ramp(t, T.namedEnd + .05, T.namedEnd + .5));
        c.save(); c.globalAlpha = a; c.translate(W / 2, H * .7); c.scale(s, s); c.font = '900 168px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(255,120,20,.95)'; c.shadowBlur = 40; c.fillStyle = '#ffb347'; c.fillText('Firepaw', 0, 0); c.shadowBlur = 0; c.fillText('Firepaw', 0, 0); c.restore();
        caps('“FIRE ALONE CAN SAVE OUR CLAN”', W / 2, H * .82, 30, { a: a * ease(t, T.fire2, T.fire2 + .5), col: '#ffe2b0', ls: 8 });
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
