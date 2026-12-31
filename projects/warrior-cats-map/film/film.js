/* Warriors: Into the Wild, told by the map -- the opening and place 1 of 12 (Sunningrocks), the longer cut.

   The whole film is one picture, the illustrated territory map (images/map.jpg, 4417 x 2475), and
   the world is the map's own pixels: a place's world position is its pixel on the map. The camera
   travels over it; names are lettered by the film (the map has none), cats are medallions carrying
   the series' own faces (cast/) that walk, swim and fight on it, night is a grade laid over the map. Every cue hangs on a spoken word. */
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

  const DUR = 212;

  /* ---------------------------------------------------------------- the clock, on the narrator's words */
  const L = (i) => SK.line(i) || { start: 0, end: 0 };
  const w = (li, word, n = 0) => SK.w(li, word, L(li).start, 's', n);
  const T = {
    murder: w(1, 'a'), kits: w(2, 'a'), proph: w(3, 'and'), title: w(4, 'this'), titleEnd: L(4).end,
    four: w(5, 'four'), guards: w(5, 'guards'),
    thunder: w(6, 'thunderclan'), river: w(6, 'riverclan'), wind: w(6, 'windclan'), shadow: w(6, 'shadowclan'),
    fly: w(7, 'our'), meet: w(7, 'meet'), sunName: w(7, 'sunningrocks'),
    boulders: w(8, 'boulders'), riverName: w(8, 'river'), forestB: w(8, 'forest'),
    hunts: w(9, 'thunderclan'), says: w(9, 'riverclan'), theirs: w(9, 'theirs'),
    night: w(10, 'so'), moon: w(10, 'half'), oak: w(10, 'oakheart'), onto: w(10, 'onto'),
    patrol: w(11, 'thunderclan'), shapes: w(11, 'dark'), claws: w(11, 'claws'), explode: w(11, 'explode'),
    middle: w(12, 'in'), tiger: w(12, 'tigerclaw'), pins: w(12, 'pins'),
    tsay: w(13, 'these'), growls: w(13, 'growls'), spits: w(13, 'oakheart'), osay: w(13, 'after'), oEnd: L(13).end,
    reason: w(14, 'and'), shore: w(14, 'shore'), more: w(14, 'more'), sliding: w(14, 'sliding'),
    otters: w(15, 'otters'), charge: w(15, 'charge'), shaking: w(15, 'shaking'),
    young: w(16, 'a'), mouse: w(16, 'mousefur'), pinned: w(16, 'pinned'), lets: w(16, 'lets'), save: w(16, 'save'), slashed: w(16, 'slashed'),
    wants: w(17, 'tigerclaw'), red: w(17, 'redtail'), truth: w(17, 'truth'), many: w(17, 'too'),
    afford: w(18, 'we'), hesays: w(18, 'he'), order: w(18, 'order'), retreat: w(18, 'retreat'),
    melts: w(19, 'melts'), trees: w(19, 'trees'), behind: w(19, 'behind'), yowls: w(19, 'yowls'), lostW: w(19, 'sunningrocks'), lost: w(19, 'lost'),
    last: w(20, 'tigerclaw'), stops: w(20, 'stops'), looks: w(20, 'looks'), furious: w(20, 'furious'), remember: w(20, 'remember'),
    camp: w(21, 'back'), blue: w(21, 'bluestar'), stars: w(21, 'stars'),
    since: w(22, 'since'), never: w(22, 'never'), until: w(22, 'until'),
    spring: w(23, 'spring'), fewer: w(23, 'fewer'), without: w(23, 'without'),
    beside: w(24, 'beside'), spot: w(24, 'spottedleaf'), treating: w(24, 'treating'),
    together: w(25, 'together'), starclan: w(25, 'starclan'),
    star: w(26, 'shooting'),
    bristles: w(27, 'bristles'), msg: w(27, 'it'), msgEnd: L(27).end,
    fire: w(28, 'fire'), fireEnd: L(28).end,
    bdoes: w(29, 'bluestar'), every: w(29, 'every'), how: w(29, 'how'), howEnd: L(29).end,
    butS: w(30, 'but'), wrong: w(30, 'wrong'),
    but: w(31, 'and'), ginger: w(31, 'ginger'), rusty: w(31, 'rusty'), asleep: w(31, 'asleep'), twoleg: w(31, 'twolegplace'), dreaming: w(31, 'dreaming'),
    next: w(32, 'next'), jumps: w(32, 'jumps'), fence: w(32, 'fence'),
  };
  const CUT = { a: T.murder - .05, b: T.kits - .05, c: T.proph - .05, d: T.title - .06 };
  const RET = T.retreat + .25;

  /* ---------------------------------------------------------------- places (map pixels) */
  const P = { sun: [1680, 725], camp: [2420, 1420], house: [4150, 1325], fence: [3655, 1338] };
  const CLAN = {
    thunder: { col: '#ffab45', name: 'THUNDERCLAN', at: [2450, 1760], sub: 'in the woods', cat: { who: 'bluestar' } },
    river: { col: '#58b9f0', name: 'RIVERCLAN', at: [1000, 2020], sub: 'along the river', cat: { who: 'oakheart' } },
    wind: { col: '#d9e8b0', name: 'WINDCLAN', at: [1000, 720], sub: 'on the open moor', cat: { coat: 'cream' } },
    shadow: { col: '#b592f2', name: 'SHADOWCLAN', at: [3380, 620], sub: 'in the darkest forest', cat: { coat: 'dusk' } },
  };
  const PINS = [[1680, 725], [2420, 1420], [3900, 1300], [2175, 2150], [2893, 1900], [2190, 470], [3200, 1090], [3313, 620], [983, 640], [600, 860], [900, 200], [1560, 1820]];
  // where each pair fights on the rocks
  const A = [1640, 690], B = [1705, 800], C = [1600, 885], D = [1775, 640];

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
    K(CUT.d + .01, 2208, 1237, .52), K(T.four, 2208, 1237, .47, E.out), K(T.thunder - .35, 2208, 1237, .452, E.lin),
    // the four territories, one at a time
    K(T.thunder + .7, 2450, 1620, .74, E.inOut), K(T.river - .3, 2430, 1630, .77, E.lin),
    K(T.river + .75, 1150, 1800, .74, E.inOut), K(T.wind - .3, 1160, 1790, .77, E.lin),
    K(T.wind + .75, 1150, 760, .74, E.inOut), K(T.shadow - .35, 1160, 770, .77, E.lin),
    K(T.shadow + .85, 3250, 720, .74, E.inOut), K(T.fly, 3230, 730, .77, E.lin),
    K(T.fly + 1.3, 2208, 1237, .46, E.inOut), K(T.meet + .1, 2180, 1220, .5, E.lin),
    // Sunningrocks by day
    K(T.sunName + .35, 1640, 740, 1.12, E.inOut), K(T.boulders, 1650, 735, 1.22, E.sine), K(T.hunts, 1700, 745, 1.3, E.sine),
    K(T.says + .6, 1500, 780, 1.2, E.inOut), K(T.night, 1600, 760, 1.22, E.sine),
    // the night of the battle
    K(T.oak + .4, 1400, 775, 1.46, E.inOut), K(T.onto + .6, 1500, 745, 1.5, E.sine),
    K(T.shapes + .3, 1700, 740, 1.42, E.inOut), K(T.explode - .1, 1690, 750, 1.5, E.sine), K(T.explode + .5, 1690, 760, 1.66, E.out),
    K(T.middle + 1.2, 1645, 705, 2.05, E.inOut), K(T.tsay, 1648, 700, 2.15, E.sine), K(T.oEnd, 1640, 705, 2.3, E.sine),
    K(T.shore + .2, 1400, 800, 1.5, E.inOut), K(T.otters, 1420, 800, 1.58, E.sine), K(T.charge + .9, 1570, 790, 1.5, E.inOut),
    K(T.young + 1.0, 1615, 870, 2.0, E.inOut), K(T.lets, 1612, 868, 2.1, E.sine), K(T.slashed + .3, 1625, 872, 2.2, E.sine),
    K(T.wants + .8, 1660, 820, 1.85, E.inOut), K(T.red + .5, 1740, 790, 1.95, E.inOut), K(T.truth, 1735, 792, 2.0, E.sine),
    K(T.many + .5, 1640, 780, 1.32, E.inOut), K(T.afford, 1650, 780, 1.36, E.sine),
    K(T.order + .5, 1860, 760, 1.7, E.inOut), K(T.retreat + .3, 1870, 765, 1.78, E.sine),
    K(T.melts + .9, 1820, 830, 1.2, E.inOut), K(T.lostW, 1740, 790, 1.24, E.sine), K(T.last - .2, 1720, 780, 1.3, E.sine),
    K(T.last + 1.2, 2000, 895, 1.85, E.inOut), K(T.remember, 2012, 902, 2.2, E.sine), K(T.camp - .5, 2016, 904, 2.36, E.sine),
    // the camp
    K(T.camp + 1.0, 2420, 1410, 1.4, E.inOut), K(T.since, 2428, 1414, 1.5, E.sine),
    K(T.never + .5, 2080, 1090, .8, E.inOut), K(T.spring - .2, 2090, 1096, .84, E.sine),
    K(T.spring + 1.1, 2440, 1430, 1.44, E.inOut), K(T.beside, 2436, 1432, 1.52, E.sine), K(T.together, 2425, 1440, 1.6, E.sine),
    K(T.together + 1.2, 2425, 1380, 1.3, E.inOut), K(T.star, 2425, 1385, 1.34, E.sine), K(T.bristles + .6, 2400, 1430, 1.56, E.inOut),
    K(T.fire - .1, 2425, 1420, 1.62, E.sine), K(T.bdoes, 2430, 1424, 1.72, E.sine), K(T.butS, 2440, 1424, 1.8, E.sine), K(T.but, 2430, 1426, 1.86, E.sine),
    // to Twolegplace
    K(T.but + .9, 2520, 1390, 1.0, E.inOut), K(T.ginger + .4, 3790, 1300, 1.5, E.inOut), K(T.next, 3770, 1310, 1.6, E.sine),
    K(T.fence + .4, 3690, 1318, 1.72, E.inOut), K(DUR, 3660, 1318, 1.8, E.sine),
  ], [
    { t: T.murder + .12, w: .16, amp: 9 }, { t: T.explode + .05, w: .22, amp: 13 }, { t: T.pins + .1, w: .2, amp: 11 },
    { t: T.save + .05, w: .2, amp: 12 }, { t: T.slashed + .05, w: .16, amp: 9 }, { t: T.lost + .05, w: .2, amp: 11 },
    { t: T.explode + 1.0, w: .14, amp: 6 }, { t: T.charge + 1.2, w: .14, amp: 6 },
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
    else if (t >= T.night) { n = ease(t, T.night, T.night + 1.7); if (t > T.fire - .4) { const f = ease(t, T.fire - .4, T.fire + .5) * (1 - ease(t, T.bdoes, T.bdoes + 1)); edge = [lerp(72, 84, f), lerp(96, 44, f), lerp(166, 66, f)]; } }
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
    c.restore();
    // the face: the series' own drawing of this cat (cast/<who>.js, the head alone), ears over the ring
    const ho = { face: o.sleep ? 'bliss' : o.face, talk: o.talk ?? 0, lx: o.lx ?? 0, ly: o.ly ?? 0, tilt: o.tilt ?? 0, earBack: o.earBack ?? 0 };
    if (o.sleep) ho.blink = false;
    SK.alpha(a, () => SK.at(x, y + r * .1, o.rot ?? 0, r / (o.big ?? 150), () => {
      if (o.coat) SK.cast.warrior.pose('head', 0, 0, 1, { coat: o.coat, ...ho }); else SK.cast[o.who || 'rusty'].head(ho);
    }));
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

  /* ---------------------------------------------------------------- the cast: the series' own cats
     Each named cat is its drawing from the two wide episodes (cast/<who>.js). Redtail and Mousefur
     have no drawing of their own there: they are the series' plain warrior in their own coats. */
  const TH = { ring: CLAN.thunder.col }, RV = { ring: CLAN.river.col };
  const CAT = {
    tiger: { ...TH, who: 'tigerclaw' }, redtail: { ...TH, coat: 'blackginger' }, mouse: { ...TH, coat: 'brown' }, grey: { ...TH, coat: 'grey' },
    oak: { ...RV, who: 'oakheart' }, rv: (i) => ({ ...RV, coat: ['silver', 'dusk', 'cream'][i % 3] }),
    blue: { ...TH, who: 'bluestar' }, spot: { ...TH, who: 'spottedleaf' }, rusty: { ring: '#ff8a2a', who: 'rusty' },
  };
  const talk = (t, a, b) => (t > a && t < b ? .2 + .8 * Math.abs(Math.sin(t * 15)) : 0);
  const jit = (p, t, i) => [p[0] + Math.sin(t * 16 + i * 3) * 7, p[1] + Math.cos(t * 12 + i) * 6];
  const off = (p, dx, dy = 0) => [p[0] + dx, p[1] + dy];

  const TR = {
    tiger: track([[T.hunts + .2, [2150, 780]], [T.hunts + 1.6, [1850, 650]], [T.shapes, [1850, 650]], [T.explode, off(A, 36)], [T.pins - .2, off(A, 36)], [T.pins + .15, off(A, 12, -40)],
      [T.lets, off(A, 12, -40)], [T.save, off(C, 14, -44)], [T.wants + .3, off(C, 14, -44)], [T.red, off(B, 104, -44)], [T.behind, off(B, 104, -44)], [T.stops, [2030, 915]]]),
    redtail: track([[T.hunts, [2120, 650]], [T.hunts + 1.4, [1870, 760]], [T.shapes, [1870, 760]], [T.explode, off(B, 36)], [T.order - .25, off(B, 36)], [T.order + .3, [1935, 735]], [T.melts, [1935, 735]], [T.trees + .7, [2090, 960]]]),
    mouse: track([[T.hunts + .4, [2080, 900]], [T.hunts + 1.9, [1840, 860]], [T.shapes, [1840, 860]], [T.explode + .3, off(C, 36)], [T.pinned, off(C, 36)], [T.pinned + .2, off(C, 6, 8)], [T.save + .3, off(C, 6, 8)], [T.save + 1.8, [2060, 1000]]]),
    grey: track([[T.hunts + .6, [2160, 540]], [T.hunts + 2.0, [1900, 570]], [T.shapes, [1900, 570]], [T.explode + .15, off(D, 36)], [RET, off(D, 36)], [RET + 1.5, [2070, 870]]]),
    oak: track([[T.says, [1150, 800]], [T.oak - .3, [1215, 800]], [T.oak + .4, [1325, 782]], [T.oak + 1.1, [1395, 812]], [T.onto + .5, [1540, 700]], [T.shapes, [1540, 700]], [T.explode, off(A, -36)], [T.pins, off(A, -36)], [T.pins + .15, off(A, -8, 6)]]),
    r0: track([[T.says + .15, [1105, 905]], [T.oak, [1200, 850]], [T.oak + .9, [1330, 790]], [T.oak + 1.6, [1420, 830]], [T.onto + .9, [1570, 810]], [T.shapes, [1570, 810]], [T.explode, off(B, -36)]]),
    r1: track([[T.says + .3, [1185, 975]], [T.oak + .4, [1215, 900]], [T.oak + 1.3, [1345, 800]], [T.oak + 2.0, [1440, 880]], [T.onto + 1.2, [1500, 890]], [T.shapes, [1500, 890]], [T.explode + .3, off(C, -36)],
      [T.pinned, off(C, -36)], [T.pinned + .2, off(C, -10, -32)], [T.save, off(C, -10, -32)], [T.save + .25, [1480, 930]], [T.save + .9, off(C, -64, -40)]]),
    r2: track([[T.says + .45, [1230, 720]], [T.oak + .2, [1260, 730]], [T.oak + 1.0, [1350, 740]], [T.oak + 1.8, [1450, 660]], [T.onto + .8, [1600, 610]], [T.shapes, [1600, 610]], [T.explode + .15, off(D, -36)]]),
  };
  // the swimmers: off the far bank, through the water, up the shore below the rocks, into the fight
  const SPOT = [[1560, 770], [1690, 905], [1505, 830], [1770, 735], [1650, 600]];
  const swimmers = [0, 1, 2, 3, 4].map(i => {
    const y0 = 650 + i * 64, t0 = T.more - .2 + i * .22, xin = 1266 + (y0 - 650) * .42, xout = 1408 + (y0 - 650) * .26, t1 = T.otters + .4 + i * .22, t2 = T.charge + .5 + i * .3;
    return { i, t0, t1, t2, tw: t0 + .45, tr: track([[t0, [xin - 62, y0]], [t0 + .45, [xin, y0 + 4]], [t1, [xout, y0 + 20]], [T.charge + i * .12, [xout + 26, y0 + 22]], [t2, SPOT[i]]], E.sine) };
  });

  function battle(t) {
    const c = g(), day = 1 - ease(t, T.night, T.night + 1.2);
    // by day: each Clan's light on its own bank, and the question over the rocks
    glow(1960, 760, 560, 'rgba(255,165,60,.55)', ease(t, T.hunts - .2, T.hunts + .6) * day * .5);
    glow(1080, 880, 520, 'rgba(70,170,240,.6)', ease(t, T.says - .2, T.says + .6) * day * .5);
    const q = ease(t, T.theirs - 1.2, T.theirs - .5) * (1 - ease(t, T.night + .4, T.night + 1.2));
    if (q > 0) { c.save(); c.globalAlpha *= q; c.setLineDash([26, 18]); c.lineDashOffset = -t * 60; c.lineWidth = 7; c.strokeStyle = Math.floor(t * 3.2) % 2 ? CLAN.river.col : CLAN.thunder.col; c.beginPath(); c.ellipse(1690, 745, 318, 200, -.12, 0, TAU); c.stroke(); c.restore(); }
    // the rocks change hands
    const lostA = ease(t, T.lostW, T.lost + .2);
    glow(1690, 735, 470, 'rgba(60,160,255,.85)', lostA * (.55 + .12 * Math.sin(t * 4)));
    if (lostA > 0) { c.save(); c.globalAlpha *= lostA; c.lineWidth = 8; c.strokeStyle = CLAN.river.col; c.shadowColor = CLAN.river.col; c.shadowBlur = 26; c.beginPath(); c.ellipse(1690, 735, 330, 215, -.12, 0, TAU); c.stroke(); c.restore(); }
    // the retreat's route into the trees
    dashed([[1700, 720], [1820, 800], [1930, 880], [2050, 950]], CLAN.thunder.col, ease(t, T.melts - .2, T.trees + .5) * (t < T.camp + 1 ? 1 : 0), 7);
    // the way home, and what it cost (the camp looks back at the rocks)
    const home = ease(t, T.never, T.never + 1.6) * (1 - ease(t, T.spring + .2, T.spring + 1));
    dashed([[2050, 950], [2180, 1090], [2300, 1240], [2400, 1380]], CLAN.thunder.col, home, 8);
    if (home > 0) { caps('LOST TONIGHT', 1690, 1010, 74, { a: ease(t, T.until, T.until + .35) * (1 - ease(t, T.spring + .2, T.spring + .8)), col: '#bfe4ff', stroke: 12, wt: 700, ls: 9 }); }

    // the swimmers
    for (const s of swimmers) {
      if (t < s.t0) continue;
      const inWater = t > s.tw + .05 && t < s.t1;
      for (let k = 0; k < 9; k++) { const tk = s.tw + .2 + k * .4; if (tk < s.t1 - .05) { const [rx, ry] = s.tr(tk); ripple(rx, ry + 12, tk, { r: 40 }); } }
      let [x, y] = s.tr(t); const a = ramp(t, s.t0, s.t0 + .3);
      if (inWater) {
        const [bx, by] = s.tr(t - .1), an = Math.atan2(y - by, x - bx);
        c.save(); c.translate(x, y + 6); c.rotate(an); c.globalAlpha *= .55 * a; c.strokeStyle = '#e4fbff'; c.lineWidth = 3; c.lineCap = 'round';
        for (const k of [-1, 1]) { c.beginPath(); c.moveTo(-20, k * 12); c.lineTo(-50, k * 25); c.stroke(); }
        c.restore();
      }
      if (t > s.t2 && t < RET) [x, y] = jit([x, y], t, s.i + 5);
      const win = t > T.yowls ? -Math.abs(Math.sin(t * 7 + s.i)) * 12 : 0;
      cat(x, y + win + (inWater ? Math.sin(t * 9 + s.i) * 3 : t < s.t2 ? hop(s.tr, t, s.i) : 0), inWater ? 25 : 33, { ...CAT.rv(s.i + 1), a, face: t > T.yowls ? 'happy' : 'fierce', talk: talk(t, T.yowls, T.last) });
      if (t > T.many - .1 && t < T.afford) ring(x, y, 44 + ((t * 1.6 + s.i * .2) % 1) * 30, CLAN.river.col, (1 - ((t * 1.6 + s.i * .2) % 1)) * .8, 4);
    }
    for (const [k, tk] of [['oak', T.oak + .4], ['oak', T.oak + 1.1], ['r0', T.oak + .9], ['r1', T.oak + 1.3], ['r2', T.oak + 1.0], ['r0', T.oak + 1.6], ['r1', T.oak + 2.0]]) { const [rx, ry] = TR[k](tk); ripple(rx, ry + 16, tk, { r: 34, life: 1 }); }

    // RiverClan's first four
    ['r2', 'r0', 'r1', 'oak'].forEach((k, i) => {
      const t0 = T.says + (k === 'oak' ? 0 : .15 + i * .15); if (t < t0) return;
      let [x, y] = TR[k](t), rot = 0, face = 'fierce', tk = 0;
      const fighting = k === 'oak' ? t > T.explode && t < T.pins : k === 'r1' ? (t > T.explode + .3 && t < T.pinned) || (t > T.save + .9 && t < T.wants + .3) : t > T.explode + .15 && t < RET;
      if (fighting) [x, y] = jit([x, y], t, i);
      if (k === 'oak') {
        const down = ease(t, T.pins, T.pins + .2) * (1 - ease(t, T.lets + .1, T.lets + .6));
        rot = -1.15 * down; face = t < T.shapes ? 'cocky' : down > .5 && t < T.spits ? 'annoyed' : t > T.spits ? 'cocky' : 'fierce'; tk = talk(t, T.osay, T.oEnd);
      }
      if (t < T.shapes && k !== 'oak') face = 'neutral';
      if (t > T.yowls) { face = 'happy'; tk = talk(t, T.yowls, T.last); y -= Math.abs(Math.sin(t * 7 + i * 1.3)) * 12; }
      const named = k === 'oak' ? { tag: 'OAKHEART', tagDx: -118, tagDy: -92, tagA: (ramp(t, T.oak - .1, T.oak + .3) * (1 - ramp(t, T.shapes - .3, T.shapes)) + ramp(t, T.pins, T.pins + .3) * (1 - ramp(t, T.shore - .3, T.shore))) } : {};
      cat(x, y + (fighting || t > T.explode ? 0 : hop(TR[k], t, i)), k === 'oak' ? 44 : 34, { ...(k === 'oak' ? CAT.oak : CAT.rv(i)), ...named, rot, face, talk: tk, a: ramp(t, t0, t0 + .35) });
      if (t > T.many - .1 && t < T.afford) ring(x, y, 46 + ((t * 1.6 + i * .25) % 1) * 30, CLAN.river.col, (1 - ((t * 1.6 + i * .25) % 1)) * .8, 4);
    });
    // ThunderClan's patrol
    ['grey', 'mouse', 'redtail', 'tiger'].forEach((k, i) => {
      const t0 = T.hunts + [.6, .4, 0, .2][i]; if (t < t0) return;
      let [x, y] = TR[k](t), rot = 0, face = t < T.shapes ? 'neutral' : 'fierce', tk = 0, a = ramp(t, t0, t0 + .35), named = {};
      let fighting = false;
      if (k === 'grey') { fighting = t > T.explode + .15 && t < RET; a *= 1 - ramp(t, RET + .9, RET + 1.5); }
      if (k === 'mouse') {
        fighting = t > T.explode + .3 && t < T.pinned; const down = ease(t, T.pinned, T.pinned + .2) * (1 - ease(t, T.save + .1, T.save + .4));
        rot = 1.2 * down; if (down > .3) face = 'alarmed'; a *= 1 - ramp(t, T.save + 1.2, T.save + 1.8);
        named = { tag: 'MOUSEFUR', tagDx: 116, tagDy: -20, tagA: ramp(t, T.mouse - .1, T.mouse + .3) * (1 - ramp(t, T.save + .9, T.save + 1.3)) };
      }
      if (k === 'redtail') {
        fighting = t > T.explode && t < T.truth - .2; a *= 1 - ramp(t, T.trees + .2, T.trees + .8);
        face = t > T.order - .3 ? 'stern' : t > T.truth - .2 ? 'worried' : face; tk = talk(t, T.afford, T.hesays - .1) + talk(t, T.retreat, T.retreat + .7);
        if (t > T.order - .25 && t < T.order + .3) y -= Math.sin(ramp(t, T.order - .25, T.order + .3) * Math.PI) * 46;
        named = { tag: 'REDTAIL', tagA: ramp(t, T.red - .1, T.red + .3) * (1 - ramp(t, T.trees, T.trees + .4)) };
      }
      if (k === 'tiger') {
        fighting = (t > T.explode && t < T.pins - .2) || (t > T.save + .1 && t < T.wants + .3);
        face = t > T.furious - .2 ? 'blaze' : t > T.pins && t < T.reason ? 'snarl' : face; tk = talk(t, T.tsay, T.growls - .15);
        if (t > T.pins + .15 && t < T.lets) y += Math.sin(t * 5) * 3;
        a *= 1 - ramp(t, T.camp + .2, T.camp + .8);
        named = { tag: 'TIGERCLAW', tagDx: 126, tagDy: -96, tagA: ramp(t, T.tiger - .1, T.tiger + .3) * (1 - ramp(t, T.shore - .3, T.shore)) + ramp(t, T.lets, T.lets + .3) * (1 - ramp(t, T.many - .3, T.many)) + ramp(t, T.last, T.last + .3) };
      }
      if (fighting) [x, y] = jit([x, y], t, i + 4);
      cat(x, y + (fighting ? 0 : hop(TR[k], t, i + 4)), k === 'tiger' ? 50 : k === 'grey' ? 34 : 44, { ...CAT[k], ...named, rot, face, talk: tk, a });
    });

    // claws in the moonlight, then the blows
    if (t > T.claws - .1 && t < T.explode) [A, B, C, D].forEach((p, i) => { for (const k of [-1, 1]) SK.sparkle(p[0] + k * (150 - 110 * ease(t, T.shapes, T.explode)), p[1] + 26, 26, clamp((t - T.claws - i * .12) / .15) * (.5 + .5 * Math.sin(t * 9 + i * 2 + k)), i * 2 + k + 9, '#eaf4ff'); });
    [[A, 1.25, 0], [B, 1.05, .08], [C, .95, .3], [D, .95, .15]].forEach(([p, s, d], i) => { clash(p[0], p[1], T.explode + d, s); slash(p[0], p[1] - 4, T.explode + d + .04, s * .8, i % 2 ? .5 : -.55); });
    clash(A[0], A[1], T.pins + .1, 1.2);
    clash(C[0], C[1], T.pinned + .15, .9);
    clash(C[0] - 10, C[1] - 20, T.save, 1.35); slash(C[0] + 14, C[1] - 52, T.slashed, 1.0, .4);
    for (let k = 0; k < 110; k++) { // the scuffle keeps going until the retreat
      const tk = T.explode + .8 + k * .52; if (tk > RET - .2) break;
      const f = [B, D, C, SPOT[k % 5]][k % 4]; if (k % 4 === 2 && (tk > T.pinned - .5 && tk < T.save + 1)) continue;
      clash(f[0] + (rnd(k) - .5) * 30, f[1] + (rnd(k + 9) - .5) * 24, tk, .5 + rnd(k + 3) * .25); if (k % 5 === 1) slash(f[0], f[1], tk, .65, rnd(k) > .5 ? .5 : -.55);
    }
  }

  /* ---------------------------------------------------------------- scenes on the map */
  function opening(t) {
    if (t < CUT.a) PINS.forEach(([x, y], i) => pin(x, y, .0 + i * .13 - .3, i % 3 === 0 ? '#ff7a52' : '#ffd98a', 2.1));
    if (t >= CUT.a && t < CUT.b) { glow(P.sun[0], P.sun[1], 560, 'rgba(255,60,50,.8)', .35 + .1 * Math.sin(t * 9)); slash(1700, 735, T.murder + .1, 3.2); }
    if (t >= CUT.b && t < CUT.c) { // stolen kits: eyes open in the pines
      const c = g();
      [[3020, 560], [3170, 690], [3420, 500], [3560, 640], [3660, 760], [3110, 800], [3290, 420], [3480, 820], [2960, 700], [3700, 540]].forEach(([x, y], i) => {
        const o = E.out(ramp(t, T.kits + i * .13, T.kits + i * .13 + .25)); if (o <= 0) return;
        glow(x, y, 70, 'rgba(255,210,60,.9)', .5 * o);
        for (const k of [-1, 1]) { c.save(); c.translate(x + k * 13, y); c.rotate(k * -.2); c.fillStyle = '#ffe14a'; c.beginPath(); c.ellipse(0, 0, 9, 6 * o, 0, 0, TAU); c.fill(); c.fillStyle = '#10161a'; c.beginPath(); c.ellipse(0, 0, 2, 5.4 * o, 0, 0, TAU); c.fill(); c.restore(); }
      });
    }
    if (t >= CUT.c && t < CUT.d) glow(P.camp[0], P.camp[1], 520, 'rgba(255,170,70,.8)', .25 + .3 * ease(t, T.proph + .5, T.proph + 1.6));
    // the four Clans: first their lights on the whole map, then each one in turn
    if (t >= T.four - .5 && t < T.sunName) {
      const out = 1 - ease(t, T.meet - .4, T.meet + .5), KS = ['thunder', 'river', 'wind', 'shadow'];
      KS.forEach((k, i4) => {
        const C = CLAN[k], t0 = T[k], a = E.out(ramp(t, t0, t0 + .35)) * out;
        const pre = ease(t, T.four + i4 * .5, T.four + i4 * .5 + .9) * out;
        glow(C.at[0], C.at[1] - 60, 820, C.col, .2 * pre * (.8 + .2 * Math.sin(t * 2.4 + i4)) + .3 * a);
        if (pre > 0 && a < 1) ring(C.at[0], C.at[1] - 60, 120 + ((t * .8 + i4 * .25) % 1) * 420, C.col, (1 - ((t * .8 + i4 * .25) % 1)) * .55 * pre * (1 - a), 9);
        if (a <= 0) return;
        const s = 1 + (1 - E.out(ramp(t, t0, t0 + .28))) * .5;
        SK.at(C.at[0], C.at[1], 0, s, () => {
          cat(0, -235, 132, { ring: C.col, ...C.cat, a, face: k === 'shadow' ? 'fierce' : k === 'river' ? 'cocky' : 'neutral', lx: Math.sin(t * .9 + i4) * .5 });
          caps(C.name, 0, 0, 168, { a, col: '#fff7e6', stroke: 22, strokeCol: '#0b161d', wt: 700, ls: 12 });
        });
        SK.alpha(out, () => name(C.sub, C.at[0], C.at[1] + 138, 104, t0 + .75, { col: C.col }));
      });
    }
  }
  function sunning(t) {
    if (t < T.fly || t > T.beside) return;
    pin(P.sun[0], P.sun[1] - 10, T.sunName - .25, '#ffd98a', 1.5 * (1 - ease(t, T.boulders - .6, T.boulders)));
    SK.alpha(1 - ease(t, T.oak - .6, T.oak - .1), () => name('Sunningrocks', 1700, 470, 112, T.sunName));
    SK.alpha(1 - ease(t, T.night + .3, T.night + 1.1), () => { name('River', 1262, 900, 76, T.riverName - .15, { rot: 1.2, col: '#d8f3f2' }); name('the forest', 2080, 600, 70, T.forestB - .1, { col: '#d9f0c2' }); });
    if (t > T.boulders - .2 && t < T.night + 1) [[1560, 600], [1760, 632], [1500, 690], [1650, 700], [1720, 770], [1520, 800], [1880, 760]].forEach(([x, y], i) => { const d = (t - T.boulders + .1 - i * .11); if (d > 0) SK.sparkle(x, y - 14, 30, (.55 + .45 * Math.sin(t * 5 + i * 2)) * clamp(d / .2) * (1 - ease(t, T.night, T.night + 1)), i + 3, '#fff6d0'); });
    battle(t);
  }
  function campScene(t) {
    if (t < T.camp - .9 || t > T.ginger + 1.4) return;
    SK.alpha(1 - ease(t, T.since - .5, T.since), () => name('ThunderClan Camp', 2420, 1225, 96, T.camp + .4));
    glow(P.camp[0], P.camp[1] + 10, 380, 'rgba(255,190,110,.8)', .25 * ease(t, T.camp, T.camp + 1) + .5 * ease(t, T.star + .3, T.star + .9) * (1 - ease(t, T.fire, T.fire + 1.2)));
    // the wounded, asleep
    [['brown', 2290, 1606], ['grey', 2392, 1640], ['cream', 2492, 1618]].forEach(([coat, x, y], i) => {
      const a = ramp(t, T.treating - .5 + i * .2, T.treating - .2 + i * .2); if (a <= 0) return;
      cat(x, y + Math.sin(t * 1.4 + i) * 1.5, 30, { ...TH, coat, sleep: true, a: a * .95 });
      SK.sparkle(x + 30, y - 30, 16, a * (.5 + .5 * Math.sin(t * 3 + i * 2)), i + 30, '#b9f5a6');
    });
    const up = ease(t, T.together, T.together + .6) * (1 - ease(t, T.msg - .3, T.msg + .1));
    const ba = ramp(t, T.blue - .45, T.blue - .1);
    cat(2545, 1400, 54, { ...CAT.blue, a: ba, s: 1 + (1 - E.out(ba)) * .4, ly: -up, lx: t > T.bdoes ? -.7 : 0, face: t > T.wrong ? 'stern' : t > T.bdoes ? 'puzzled' : t > T.fire - .3 ? 'alarmed' : t > T.since ? 'sad' : 'stern', talk: talk(t, T.every, T.howEnd),
      tag: 'BLUESTAR', tagA: ramp(t, T.blue, T.blue + .3) * (1 - ramp(t, T.fire - .5, T.fire - .1)) });
    const sa = ramp(t, T.spot - .45, T.spot - .1);
    cat(2325, 1462, 52, { ...CAT.spot, a: sa, s: 1 + (1 - E.out(sa)) * .4, ly: -up, lx: up > 0 ? 0 : .6, face: t > T.butS ? 'warm' : t > T.bristles - .2 ? 'alarmed' : 'warm', talk: talk(t, T.msg, T.msgEnd - .9) + talk(t, T.fire, T.fireEnd),
      tag: 'SPOTTEDLEAF', tagA: ramp(t, T.spot, T.spot + .3) * (1 - ramp(t, T.fire - .5, T.fire - .1)) });
    if (t > T.bristles - .1 && t < T.fire) ring(2325, 1462, 60 + ((t * 1.4) % 1) * 50, '#fff1cf', (1 - ((t * 1.4) % 1)) * .8, 4);
    // the fire she reads in the star
    const f = ease(t, T.fire - .1, T.fire + .6) * (1 - ease(t, T.bdoes + .2, T.bdoes + 1.1));
    glow(2430, 1440, 620, 'rgba(255,120,30,.9)', f * (.5 + .12 * Math.sin(t * 7)));
  }
  function twoleg(t) {
    if (t < T.but + .5) return;
    name('Twolegplace', 3960, 1118, 96, T.ginger + .2);
    for (const [wx, wy, k] of [[4150, 1322, 0], [4085, 1398, 1], [4240, 1398, 2], [4170, 1490, 3], [4130, 1052, 4]]) glow(wx, wy, 90, 'rgba(255,214,120,.9)', ease(t, T.ginger - .2, T.ginger + .5) * (.28 + .16 * Math.sin(t * 2.6 + k * 1.7)));
    const lit = ease(t, T.rusty - .5, T.rusty + .2);
    glow(4150, 1322, 230, 'rgba(255,205,110,.95)', lit * (.6 + .15 * Math.sin(t * 3.3)));
    // Rusty: asleep by the house, then up on the fence post that looks into the forest
    const a = E.out(ramp(t, T.ginger + .45, T.ginger + .8));
    const u = ease(t, T.next + .55, T.jumps + .15), [x0, y0] = [3985, 1352], [x1, y1] = P.fence;
    const x = lerp(x0, x1, u), y = lerp(y0, y1, u) - (u > 0 && u < 1 ? Math.abs(Math.sin(u * Math.PI * 4)) * 16 : 0);
    const asleep = t < T.next + .35;
    glow(x, y, 170, 'rgba(255,150,40,.85)', a * (.5 + .2 * Math.sin(t * 5.1)));
    cat(x, y, 50, { ...CAT.rusty, a, s: 1 + (1 - a) * .5, sleep: asleep, face: 'happy', lx: -.8, tag: 'RUSTY', tagA: ramp(t, T.rusty - .1, T.rusty + .2) });
    if (t > T.asleep - .1 && asleep) { const c = g(); for (let k = 0; k < 3; k++) { const ph = ((t * .55 + k / 3) % 1); c.save(); c.globalAlpha *= (1 - ph) * a; c.font = `700 ${30 + ph * 26}px "Caveat"`; c.fillStyle = '#fff3cf'; c.fillText('z', x0 + 58 + ph * 46, y0 - 58 - ph * 80); c.restore(); } }
    // what he dreams of, and the way into it from the fence
    const dr = ease(t, T.dreaming - .1, T.dreaming + .5);
    [[3890, 1290, 8], [3800, 1262, 12], [3700, 1248, 17]].forEach(([dx, dy, rr2], i) => { const p = E.back(clamp(dr * 3 - i)) * (asleep ? 1 : 1 - ramp(t, T.next + .35, T.next + .7)); if (p > 0) { const c = g(); c.save(); c.globalAlpha *= .85; c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(dx, dy - Math.sin(t * 2 + i) * 3, rr2 * p, 0, TAU); c.fill(); c.restore(); } });
    SK.alpha(ease(t, T.dreaming + .3, T.dreaming + .7), () => name('the forest', 3330, 1300, 78, T.dreaming + .3, { col: '#ffd98a' }));
    glow(3330, 1400, 420, 'rgba(120,220,140,.7)', dr * (.25 + .08 * Math.sin(t * 2.2)));
    const ar = ease(t, T.fence + .1, T.fence + 1.1);
    dashed([[3545, 1338], [3460, 1345], [3370, 1380], [3290, 1440], [3230, 1520]], '#ffd98a', ar, 7);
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
  /** a character's portrait card, in a lower corner: the series' face large, the name, who they are,
      and what they say. p: cat, name, role, t0, t1, side 'l'|'r', face (or t => face), says [{text, t0, t1}] */
  function portrait(p) {
    const t = SK.T; if (t < p.t0 - .05 || t > p.t1 + .4) return;
    const c = g(), a = E.out(ramp(t, p.t0, p.t0 + .3)) * (1 - ramp(t, p.t1, p.t1 + .35)), Lf = p.side !== 'r';
    const k = p.big ? ease(t, p.big[0], p.big[0] + .35, E.out) * (1 - ease(t, p.big[1], p.big[1] + .4)) : 0; // the face fills a third of the frame when the moment is theirs
    const r = 112 + 150 * k, cx = Lf ? 176 + 120 * k - (1 - a) * 70 : W - 176 - 120 * k + (1 - a) * 70, cy = H - 172 - 160 * k, col = p.cat.ring;
    c.save(); c.font = '700 54px "Oswald"'; const tw = c.measureText(p.name).width + 54 * .1 * p.name.length; c.font = '500 28px "Oswald"'; const tw2 = c.measureText(p.role.toUpperCase()).width + 4 * p.role.length; c.restore();
    const bw = Math.max(tw, tw2) + r + 74, bx = Lf ? cx - 20 : cx + 20 - bw, tx = Lf ? cx + r + 30 : cx - r - 30;
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(6,13,18,.86)'; rr(c, bx, cy - 4, bw, 116, 18); c.fill(); c.fillStyle = col; c.fillRect(Lf ? bx + bw - 7 : bx, cy + 10, 7, 88); c.restore();
    caps(p.name, tx, cy + 36, 54, { a, col: '#fff7e6', wt: 700, ls: 5.4, align: Lf ? 'left' : 'right' });
    caps(p.role.toUpperCase(), tx, cy + 82, 28, { a, col, wt: 500, ls: 4, align: Lf ? 'left' : 'right' });
    let saying = 0;
    for (const s of p.says || []) {
      const sa = E.out(ramp(t, s.t0 - .1, s.t0 + .15)) * (1 - ramp(t, s.t1, s.t1 + .3)) * a; if (sa <= 0) continue;
      saying = Math.max(saying, talk(t, s.t0, s.t1 - .5));
      const words = s.text.split(' '), n = Math.ceil(words.length * clamp((t - s.t0) / Math.max(.3, (s.t1 - s.t0) * .7) + .12));
      c.save(); c.font = 'italic 700 50px "Playfair Display"'; const full = c.measureText(s.text).width, bw2 = full + 76, x0 = Lf ? cx + r * (.55 + .4 * k) : cx - r * (.55 + .4 * k) - bw2, y0 = cy - 122 - (1 - sa) * 14;
      c.globalAlpha = sa; c.fillStyle = 'rgba(255,247,230,.97)'; rr(c, x0, y0, bw2, 96, 26); c.fill();
      c.beginPath(); const ax = Lf ? x0 + 40 : x0 + bw2 - 40; c.moveTo(ax - 18, y0 + 92); c.lineTo(ax + 18, y0 + 92); c.lineTo(ax + (Lf ? -26 : 26), y0 + 128); c.closePath(); c.fill();
      c.fillStyle = '#16222b'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(words.slice(0, n).join(' '), x0 + 38, y0 + 50); c.restore();
    }
    const face = typeof p.face === 'function' ? p.face(t) : p.face;
    cat(cx, cy, r, { ...p.cat, a, face, talk: Math.max(saying, p.talk ? p.talk(t) : 0), sleep: typeof p.sleep === 'function' ? p.sleep(t) : p.sleep, lx: (Lf ? .5 : -.5) * (saying ? 1 : .4 + .4 * Math.sin(t * .8)) });
  }
  const CARDS = [
    { cat: CAT.oak, name: 'OAKHEART', role: 'RiverClan deputy', t0: T.oak - .1, t1: T.patrol - .3, face: 'cocky' },
    { cat: CAT.tiger, name: 'TIGERCLAW', role: 'ThunderClan warrior', t0: T.tiger - .1, t1: T.shore - .5, face: (t) => (t > T.pins ? 'snarl' : 'fierce'), big: [T.pins - .1, T.spits - .2], says: [{ text: '“These rocks belong to ThunderClan!”', t0: T.tsay, t1: T.spits + .2 }] },
    { cat: CAT.oak, name: 'OAKHEART', role: 'RiverClan deputy', side: 'r', t0: T.spits - .2, t1: T.shore - .3, face: 'cocky', says: [{ text: '“After tonight, they’ll be RiverClan’s.”', t0: T.osay, t1: T.reason + 1.6 }] },
    { cat: CAT.mouse, name: 'MOUSEFUR', role: 'ThunderClan warrior', t0: T.mouse - .1, t1: T.lets - .2, face: (t) => (t > T.pinned ? 'alarmed' : 'fierce') },
    { cat: CAT.tiger, name: 'TIGERCLAW', role: 'ThunderClan warrior', side: 'r', t0: T.lets, t1: T.many - .4, face: (t) => (t > T.wants ? 'snarl' : 'fierce') },
    { cat: CAT.redtail, name: 'REDTAIL', role: 'ThunderClan deputy', t0: T.red - .1, t1: T.trees + .3, face: (t) => (t > T.order - .3 ? 'stern' : 'worried'), big: [T.retreat - .15, T.melts + .5],
      says: [{ text: '“We cannot afford to lose more warriors.”', t0: T.afford, t1: T.order - .2 }, { text: '“Retreat!”', t0: T.retreat - .05, t1: T.melts + .6 }] },
    { cat: CAT.tiger, name: 'TIGERCLAW', role: 'the last to leave', side: 'r', t0: T.last + .2, t1: T.camp - .6, face: (t) => (t > T.furious - .2 ? 'blaze' : 'fierce'), big: [T.furious - .3, T.camp - .9] },
    { cat: CAT.blue, name: 'BLUESTAR', role: 'ThunderClan leader', t0: T.blue - .1, t1: T.beside - .4, face: (t) => (t > T.since ? 'sad' : 'stern') },
    { cat: CAT.spot, name: 'SPOTTEDLEAF', role: 'medicine cat', side: 'r', t0: T.spot - .1, t1: T.star - .4, face: 'warm' },
    { cat: CAT.spot, name: 'SPOTTEDLEAF', role: 'medicine cat', side: 'r', t0: T.bristles - .1, t1: T.fire - .5, face: 'alarmed', says: [{ text: '“It is a message.”', t0: T.msg, t1: T.fire - .6 }] },
    { cat: CAT.blue, name: 'BLUESTAR', role: 'ThunderClan leader', t0: T.bdoes + .3, t1: T.butS + .2, face: 'puzzled', says: [{ text: '“Fire? Every Clan fears fire.”', t0: T.every, t1: T.butS }] },
    { cat: CAT.spot, name: 'SPOTTEDLEAF', role: 'never wrong before', side: 'r', t0: T.butS + .2, t1: T.but + .5, face: 'warm' },
    { cat: CAT.rusty, name: 'RUSTY', role: 'house cat', t0: T.rusty - .1, t1: T.fence + .7, face: 'happy', sleep: (t) => t < T.next + .35 },
  ];

  function chip(str, x, y, t0, t1, o = {}) { // a short fact, stamped in
    const t = SK.T, a = E.out(ramp(t, t0, t0 + .18)) * (1 - ease(t, t1, t1 + .35)); if (a <= 0) return;
    const c = g(), size = o.size ?? 44; c.save(); c.font = `700 ${size}px "Oswald"`; const tw = c.measureText(str).width + size * .16 * str.length; c.restore();
    c.save(); c.translate(x, y); c.rotate(o.rot ?? 0); c.scale(1.3 - .3 * a, 1.3 - .3 * a); c.globalAlpha = a; c.fillStyle = 'rgba(6,13,18,.86)'; rr(c, -tw / 2 - 30, -size * .82, tw + 60, size * 1.64, 12); c.fill(); c.fillStyle = o.col ?? '#ffb347'; c.fillRect(-tw / 2 - 30, -size * .82, 7, size * 1.64); c.restore();
    SK.at(x, y, o.rot ?? 0, 1.3 - .3 * a, () => caps(str, 6, 2, size, { a, col: o.txt ?? '#fff7e6', wt: 700, ls: size * .16 }));
  }

  function overlay(t) {
    const c = g();
    for (const k of [CUT.a, CUT.b, CUT.c, CUT.d]) { const d = Math.abs(t - k - .005); if (d < .07) { c.fillStyle = `rgba(3,6,9,${1 - d / .07})`; c.fillRect(0, 0, W, H); } }
    // 0: the hook, in type, from the first frame
    if (t < CUT.a) {
      band(H * .5, H * 1.1, .82);
      const words = [['EVERY', w(0, 'every')], ['PLACE', w(0, 'place')], ['HIDES', w(0, 'hides')], ['A', w(0, 'a')], ['STORY', w(0, 'story')]];
      c.save(); c.font = '900 112px "Playfair Display"'; c.textBaseline = 'middle'; c.textAlign = 'left';
      const sp = 32, ws = words.map(([s]) => c.measureText(s).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
      let x = W / 2 - tot / 2;
      words.forEach(([s, tw0], i) => {
        const p = E.out(ramp(t, tw0 - .1, tw0 + .14));
        c.globalAlpha = .34 + .66 * p; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 30; c.fillStyle = s === 'STORY' && p > .5 ? '#ffb347' : '#fff3e2'; c.save(); c.translate(x + ws[i] / 2, H * .8); c.scale(1 + .1 * Math.sin(p * Math.PI), 1 + .1 * Math.sin(p * Math.PI)); c.fillText(s, -ws[i] / 2, 0); c.restore();
        x += ws[i] + sp;
      });
      c.restore();
    }
    big('A MURDER', T.murder, CUT.b, { col: '#ffe6df' });
    big('STOLEN KITS', T.kits + .12, CUT.c, { size: 160 });
    big('A PROPHECY', T.proph + .3, CUT.d, { size: 164, col: '#ffe2b0' });
    star(T.proph + .15, 1.0, [W * .08, H * .1], [W * .8, H * .34]);

    // the title
    if (t >= CUT.d && t < T.four + .6) {
      const a = ease(t, CUT.d + .05, CUT.d + .5) * (1 - ease(t, T.four - .1, T.four + .5));
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(4,9,13,.5)'; c.fillRect(0, 0, W, H); c.restore();
      const k = ease(t, T.title, T.title + .5, E.out);
      caps('WARRIORS', W / 2, H * .34 + (1 - k) * 20, 54, { a: a * k, col: '#ffb347', ls: 26 });
      const k2 = ease(t, w(4, 'into') - .15, w(4, 'into') + .4, E.out);
      c.save(); c.globalAlpha = a * k2; c.font = '900 190px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 40; c.fillStyle = '#fff3e2';
      c.translate(W / 2, H * .5); c.scale(1.08 - .08 * k2 + (t - T.title) * .006, 1.08 - .08 * k2 + (t - T.title) * .006); c.fillText('Into the Wild', 0, 0); c.restore();
      const k3 = ease(t, w(4, 'told') - .1, w(4, 'told') + .45, E.out);
      c.save(); c.globalAlpha = a * k3; c.font = 'italic 400 62px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 24; c.fillStyle = '#ffe2b0'; c.fillText('told one place at a time', W / 2, H * .665 + (1 - k3) * 18); c.restore();
      const kk = ease(t, w(4, 'place'), w(4, 'place') + .9);
      for (let i = 0; i < 12; i++) { const p = E.back(clamp(kk * 12 - i)); if (p <= 0) continue; c.save(); c.globalAlpha = a; c.translate(W / 2 + (i - 5.5) * 46, H * .775); c.scale(p, p); c.fillStyle = i === 0 ? '#ffb347' : 'rgba(255,243,226,.5)'; c.beginPath(); c.arc(0, 0, i === 0 ? 11 : 7, 0, TAU); c.fill(); c.restore(); }
    }
    chip('FOUR CLANS · ONE FOREST', W / 2, H * .88, T.four + .3, T.thunder - .4, { size: 50 });

    // where we are: place 1 of 12
    const chipIn = ease(t, T.sunName - .1, T.sunName + .4, E.out), toNext = ease(t, T.ginger + .2, T.ginger + .7);
    if (chipIn > 0) {
      const x = 64 - (1 - chipIn) * 40, y = 62;
      c.save(); c.globalAlpha = chipIn; c.fillStyle = 'rgba(6,13,18,.8)'; rr(c, x - 22, y - 34, 478, 124, 16); c.fill(); c.fillStyle = '#ffb347'; c.fillRect(x - 22, y - 34, 7, 124); c.restore();
      const atCamp = t > T.camp + .6 && toNext <= .5;
      const label = toNext > .5 ? 'NEXT  ·  PLACE 2 OF 12' : atCamp ? 'PLACE 1 OF 12  ·  THAT NIGHT' : 'PLACE 1 OF 12  ·  PROLOGUE';
      const place = toNext > .5 ? 'TWOLEGPLACE' : atCamp ? 'THUNDERCLAN CAMP' : 'SUNNINGROCKS';
      const sw = toNext > .5 ? ease(t, T.ginger + .45, T.ginger + .85, E.out) : atCamp ? ease(t, T.camp + .6, T.camp + 1.0, E.out) : 1;
      caps(label, x + 6, y - 6, 25, { align: 'left', col: '#ffb347', a: chipIn, ls: 4.5 });
      caps(place, x + 6 + (1 - sw) * 22, y + 37, 43, { align: 'left', col: '#fff7e6', a: chipIn * sw, wt: 700, ls: 4 });
      for (let i = 0; i < 12; i++) { c.save(); c.globalAlpha = chipIn; c.fillStyle = i === 0 || (i === 1 && toNext > .5 && Math.floor(t * 3) % 2) ? '#ffb347' : 'rgba(255,243,226,.36)'; c.beginPath(); c.arc(x + 12 + i * 22, y + 74, i === 0 ? 6 : 4.5, 0, TAU); c.fill(); c.restore(); }
    }
    // the night sky: stars over the camp, StarClan, the half moon
    const sky = ease(t, T.stars - .4, T.stars + .8) * (1 - ease(t, T.but + .2, T.but + 1.1));
    if (sky > 0) {
      const lift = 1 + .9 * ease(t, T.together + .3, T.together + 1.3) * (1 - ease(t, T.bristles, T.bristles + 1));
      for (let i = 0; i < 70; i++) { const x = rnd(i + 200) * W, y = rnd(i + 300) * H * .42, tw = .35 + .65 * Math.abs(Math.sin(t * (1 + rnd(i) * 2.4) + i)); c.save(); c.globalAlpha = Math.min(1, sky * tw * (1 - y / (H * .46)) * .8 * lift); c.fillStyle = '#f4f8ff'; c.shadowColor = '#cfe3ff'; c.shadowBlur = 10; c.beginPath(); c.arc(x, y, 1.6 + rnd(i + 5) * 2.4, 0, TAU); c.fill(); c.restore(); }
      const sc = ease(t, T.starclan - .1, T.starclan + .5, E.out) * (1 - ease(t, T.star - .5, T.star));
      if (sc > 0) { c.save(); c.globalAlpha = sc; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#bcd8ff'; c.shadowBlur = 34; c.fillStyle = '#f4f8ff'; c.font = '700 132px "Caveat"'; c.fillText('StarClan', W / 2, H * .15 + (1 - sc) * 16); c.shadowBlur = 0; c.restore(); caps('THE WARRIORS OF LONG AGO', W / 2, H * .245, 28, { a: sc * ease(t, T.starclan + .7, T.starclan + 1.2), col: '#cfe3ff', ls: 9 }); }
    }
    const mo = ease(t, T.moon - .25, T.moon + .35, E.out) * (1 - ease(t, T.but + .2, T.but + .9));
    if (mo > 0) {
      const mx = W - 150, my = 140 - (1 - mo) * 40, r = 58;
      c.save(); c.globalAlpha = mo; const gr = c.createRadialGradient(mx, my, r * .5, mx, my, r * 3.4); gr.addColorStop(0, 'rgba(210,228,255,.5)'); gr.addColorStop(1, 'rgba(210,228,255,0)'); c.fillStyle = gr; c.fillRect(mx - r * 3.5, my - r * 3.5, r * 7, r * 7);
      c.fillStyle = 'rgba(30,44,66,.92)'; c.beginPath(); c.arc(mx, my, r, 0, TAU); c.fill();
      c.fillStyle = '#f3f6ff'; c.beginPath(); c.arc(mx, my, r, -Math.PI / 2, Math.PI / 2); c.fill();
      c.restore();
    }
    // the battle's turns, in a word each
    chip('MORE ARE COMING', W * .7, H * .86, T.more, T.otters + .6, { col: '#58b9f0', size: 50 });
    chip('TOO MANY', W * .72, H * .84, T.many, T.afford + .2, { col: '#58b9f0', size: 70 });
    const lo = E.out(ramp(t, T.lost, T.lost + .16)) * (1 - ease(t, T.last + .1, T.last + .5));
    if (lo > 0) {
      c.save(); c.translate(W / 2, H * .82); c.rotate(-.035); c.scale(1.6 - .6 * lo, 1.6 - .6 * lo); c.globalAlpha = lo;
      c.fillStyle = 'rgba(6,13,18,.86)'; rr(c, -500, -70, 1000, 140, 16); c.fill(); c.lineWidth = 5; c.strokeStyle = '#58b9f0'; rr(c, -486, -56, 972, 112, 10); c.stroke(); c.restore();
      SK.at(W / 2, H * .82, -.035, 1.6 - .6 * lo, () => caps('SUNNINGROCKS IS LOST', 0, 3, 76, { a: lo, col: '#eaf6ff', wt: 700, ls: 11 }));
    }
    // "remember that look"
    const rem = ease(t, T.remember - .1, T.remember + .3) * (1 - ease(t, T.camp - .7, T.camp - .3));
    if (rem > 0) { const gr = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95); gr.addColorStop(0, 'rgba(150,10,10,0)'); gr.addColorStop(1, `rgba(150,10,10,${.3 * rem})`); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
    chip('REMEMBER THIS LOOK', W * .36, H * .82, T.remember, T.camp - .7, { col: '#ff5a4a', size: 40 });
    // Bluestar's worries
    ['SPRING IS LATE', 'FEWER KITS', 'TOO FEW WARRIORS'].forEach((s, i) => chip(s, W - 330, H * .36 + i * 104, [T.spring, T.fewer, T.without][i] + .1, T.beside - .5 + i * .08, { size: 44, col: i === 2 ? '#ff7a52' : '#ffb347' }));
    chip('TENDING THE WOUNDED', W * .36, H * .9, T.treating - .2, T.together - .2, { size: 38, col: '#b9f5a6' });

    // the shooting star, and the words she reads in it
    star(T.star - .05, 1.25, [W * .1, H * .06], [W * .86, H * .4]);
    if (t > T.fire - .5 && t < T.bdoes + 1) {
      const a = ease(t, T.fire - .4, T.fire) * (1 - ease(t, T.bdoes - .2, T.bdoes + .5));
      c.save(); c.globalAlpha = a; band(H * .5, H * 1.02, .9); c.restore();
      for (let i = 0; i < 46; i++) { const ph = (t * (.1 + rnd(i) * .12) + rnd(i + 50)) % 1, x = rnd(i + 9) * W + Math.sin(t * 1.3 + i) * 30, y = H * 1.02 - ph * H * .62; c.save(); c.globalAlpha = a * (1 - ph) * .9; c.fillStyle = ['#ffb347', '#ff7a2a', '#ffe2a0'][i % 3]; c.shadowColor = '#ff8a2a'; c.shadowBlur = 12; c.beginPath(); c.arc(x, y, 2 + rnd(i + 3) * 3.2, 0, TAU); c.fill(); c.restore(); }
      const wd = [['Fire', 'fire'], ['alone', 'alone'], ['can', 'can'], ['save', 'save'], ['our', 'our'], ['Clan.', 'clan']];
      c.save(); c.font = 'italic 700 124px "Playfair Display"'; c.textBaseline = 'middle'; c.textAlign = 'left';
      const sp = 34, ws = wd.map(([s]) => c.measureText(s).width), tot = ws.reduce((x, y) => x + y, 0) + sp * (wd.length - 1);
      let x = W / 2 - tot / 2;
      wd.forEach(([s, k], i) => {
        const t0 = w(28, k), p = E.out(ramp(t, t0 - .06, t0 + .22));
        if (p > 0) { c.globalAlpha = a * p; c.shadowColor = 'rgba(255,120,20,.95)'; c.shadowBlur = 34 + 10 * Math.sin(t * 6 + i); c.fillStyle = i === 0 ? '#ffb347' : '#fff0d6'; c.fillText(s, x, H * .8 + (1 - p) * 26); c.shadowBlur = 0; c.fillText(s, x, H * .8 + (1 - p) * 26); }
        x += ws[i] + sp;
      });
      c.restore();
      caps('SPOTTEDLEAF’S PROPHECY', W / 2, H * .915, 30, { a: ease(t, T.fireEnd - .2, T.fireEnd + .3) * a, col: '#ffb347', ls: 9 });
    }
    CARDS.forEach(portrait);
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
