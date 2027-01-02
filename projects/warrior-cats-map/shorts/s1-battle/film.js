/* Warriors: Into the Wild, told by the map -- place 1 as a vertical Short, part 1 of 2 (1080 x 1920):
   "The first battle hides a murder". Watch two cats, Redtail and Tigerclaw: the four Clans, Sunningrocks, the night
   raid, Tigerclaw pinning Oakheart, the RiverClan swimmers, Mousefur saved and Tigerclaw's slashed nose, Redtail's
   retreat and his promise of "another chance", Tigerclaw overruled in front of the patrol, the look back, and the
   payoff from chapter 3: a sunrise patrol back near Sunningrocks, Redtail and Tigerclaw side by side, and Redtail
   never comes home. Then the next Short and the ask.

   The illustrated territory map (images/map.jpg, 4417 x 2475) is the backdrop, always travelling; on it the cats are
   faces alone (no circles, the owner's call), their Clan's colour as a light under them; Redtail and Tigerclaw carry a
   gold ring and their names all through the battle, so they stay findable. Where a cat acts, the series' own
   full-body cats (cast/) stand on the map's own painted ground (the boulders of Sunningrocks, the river bank, the trees, the picket fence), the camera pushed in on them. One narrator, words burned in
   by the captions module (its band, about y 1330-1530, is its own). The strap stays on top; under it, through the
   battle, a bar of ThunderClan against RiverClan that tips as the swimmers climb out.

   ON PURPOSE: the narrator says "under a half moon" (the book's words) and the sky shows a big FULL moon for the whole
   night battle -- a mistake for viewers to point out in the comments (the owner, 2027-01-01, after the series'
   accidental double tail on Bluestar drew about a hundred comments). Do not "fix" it.

   Every cue hangs on a spoken word (the T table is the only place that knows the words); every frame is a pure function
   of t. Nothing to read sits below 80% of the height or in the right-hand strip of the lower half. */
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
  const TG = SK.cast.tigerclaw, OK = SK.cast.oakheart, WR = SK.cast.warrior, R = SK.cast.rusty;
  Object.assign(WR.COATS, {
    // Redtail: a slimmer dark ginger tom, his tail as red as fox fur (the novel's prologue); lighter and warmer than Tigerclaw
    redtail: { fur: '#a9532a', furLt: '#c66d3a', shade: '#7e3a1a', shadeDk: '#48200c', cream: '#e6b486', stripe: '#d2401a', earIn: '#e0a08c', eye: '#e9c23c', eyeDk: '#a8861a', nose: '#5a2a18', brow: '#7e3a1a' },
    // Mousefur: a small dusky brown she-cat
    mousefur: { fur: '#7a5c48', furLt: '#987a64', shade: '#5b4333', shadeDk: '#35271c', cream: '#cbb59c', stripe: '#6b4f3c', earIn: '#d9a294', eye: '#e3a63a', eyeDk: '#a06e18', nose: '#4a3226', brow: '#4d3626' },
    // a third RiverClan coat: slate grey with darker bars
    slate: { fur: '#5f6b74', furLt: '#7f8b94', shade: '#46515a', shadeDk: '#262e34', cream: '#b6c0c8', stripe: '#38424a', earIn: '#d0a6ac', eye: '#d8c24c', eyeDk: '#98841a', nose: '#30363c', brow: '#333b42' },
  });
  const THC = '#ffab45', RVC = '#58b9f0', GOLD = '#f1c24b', CREAM = '#fff3e2', AMBER = '#ffb347', RED = '#ff6a55';
  const STRAPY = 132, BARY = 252, CHIPY = 356, FY = 1236;
  const MOON = [872, 585, 96];            // the full moon: well above the captions, clear of the strap and chips
  // where a cat stops so all four legs show (pose sheet, poses.js page 1)
  const STOP = { tg: 690, ok: 660, wr: 690 };

  /* ---------------------------------------------------------------- the clock, on the narrator's words */
  const L = (i) => SK.line(i) || { start: 0, end: 0 };
  const w = (li, word, n = 0) => SK.w(li, word, L(li).start, 's', n);
  const T = {
    murder: w(0, 'murder'), watch: w(0, 'watch'), redName: w(0, 'redtail'), tigName: w(0, 'tigerclaw'),
    four: L(1).start, thunder: w(1, 'thunderclan'), river: w(1, 'riverclan'), wind: w(1, 'windclan'), shadow: w(1, 'shadowclan'),
    l2: L(2).start, sunName: w(2, 'sunningrocks'), granite: w(2, 'granite'), both: w(2, 'both'), theirs: w(2, 'theirs'),
    night: L(3).start, moon: w(3, 'half'), oak: w(3, 'oakheart'), onto: w(3, 'onto'), patrol: w(3, 'patrol'), waiting: w(3, 'waiting'), explode: w(3, 'explode'),
    l4: L(4).start, pins: w(4, 'pins'), tsay: w(4, 'these'), growls: w(4, 'growls'), after: w(4, 'after'), spits: w(4, 'spits'), l4end: L(4).end,
    why: L(5).start, look: w(5, 'look'), more: w(5, 'more'), otters: w(5, 'otters'), charge: w(5, 'charge'),
    l6: L(6).start, mouse: w(6, 'mousefur'), pinned: w(6, 'pinned'), lets: w(6, 'lets'), save: w(6, 'save'), nose: w(6, 'nose'), slashed: w(6, 'slashed'),
    l7: L(7).start, red7: w(7, 'redtail'), sees: w(7, 'sees'), there: w(7, 'there'), many: w(7, 'many'),
    afford: L(8).start, another: w(8, 'another'), chance: w(8, 'chance'), retreat: w(8, 'retreat'), l8end: L(8).end,
    l9: L(9).start, overruled: w(9, 'overruled'), whole: w(9, 'whole'),
    l10: L(10).start, lost: w(10, 'lost'), outnum: w(10, 'outnumbered'), weakness: w(10, 'weakness'), house: w(10, 'house'),
    last: L(11).start, edge: w(11, 'edge'), looks: w(11, 'looks'), furious: w(11, 'furious'),
    rem: L(12).start, promise: w(12, 'promise'), another2: w(12, 'another'), chapter: w(12, 'chapter'), sunrise: w(12, 'sunrise'), near: w(12, 'near'), side: w(12, 'side'), l12end: L(12).end,
    never: L(13).start, home: w(13, 'home'), l13end: L(13).end,
    next: L(14).start, prophecy: w(14, 'prophecy'), two: w(14, 'two'), heard: w(14, 'heard'), sub: w(14, 'subscribe'), end: L(14).end,
  };
  const DUR = T.end + 1.5;
  // scene boundaries that are not a line's start
  T.fight = T.explode - .05;          // the raid cuts to the fight, in full
  T.leapTG = T.pins - .45;            // Tigerclaw springs at Oakheart
  T.headsAt = T.tsay - .1;            // the pin, in close-up, for their words
  T.chargeAt = T.charge - .15;        // the swimmers, up the rocks in full
  T.mapMany = T.there - .1;           // "there are too many of them": the battle on the map
  T.mapLost = T.l10;                  // "Sunningrocks is lost": on the map
  T.bar = T.outnum - .35;             // outnumbered: the balance
  T.rusty = T.weakness + .1;          // a house cat on his fence
  T.card3 = T.chapter - .2;           // the chapter 3 card
  T.dawn = T.sunrise - .25;           // the sunrise patrol, on the map
  T.fade = T.never + .15;             // Redtail fades
  // the night battle, under the full moon: the hook, then the raid to the look back (reported with the render)
  const NIGHT = [[0, T.four], [T.night, T.rem]];
  const isNight = (t) => NIGHT.some(([a, b]) => t >= a && t < b);

  /* ---------------------------------------------------------------- places (map pixels) */
  const P = { sun: [1690, 745], camp: [2420, 1420] };
  const CLAN = {
    thunder: { col: THC, name: 'THUNDERCLAN', sub: 'in the woods', at: [2450, 1760], face: { who: 'bluestar' } },
    river: { col: RVC, name: 'RIVERCLAN', sub: 'along the river', at: [1000, 2020], face: { who: 'oakheart' } },
    wind: { col: '#d9e8b0', name: 'WINDCLAN', sub: 'on the open moor', at: [1000, 720], face: { coat: 'cream' } },
    shadow: { col: '#b592f2', name: 'SHADOWCLAN', sub: 'in the darkest forest', at: [3380, 620], face: { coat: 'dusk' } },
  };

  /* ---------------------------------------------------------------- the map behind, always travelling
     K aims the subject a little above the frame's middle, where the picture sits (the strap above, the captions below) */
  const cz = (x, y, z) => {
    const hw = (W / 2 + 14) / z, hh = (H / 2 + 12) / z;
    return [clamp((x - hw) / (MW - 2 * hw)) * (MW - 2 * hw) + hw, clamp((y - hh) / (MH - 2 * hh)) * (MH - 2 * hh) + hh, z];
  };
  const K = (t, x, y, z, e) => { z = Math.max(z, .8); return [t, cz(x, y + 110 / z, z), e]; };
  const camera = SK.camera([
    K(0, 1700, 572, 2.1), K(T.four - .02, 1706, 578, 2.3, E.lin),                    // the hook: on the painted rocks, at night
    K(T.four, 2300, 1350, .85), K(T.thunder + .05, 2450, 1660, .95, E.out),            // one fast sweep: each territory lit as it is named
    K(T.river + .05, 1060, 1920, .95, E.inOut), K(T.wind + .05, 1000, 760, .95, E.inOut), K(T.shadow + .05, 3340, 690, .95, E.inOut),
    K(T.l2 - .02, 1680, 770, 1.18, E.inOut),                                           // and back onto Sunningrocks, the two of them in view
    K(T.l2, 1660, 770, 1.2), K(T.night - .02, 1690, 760, 1.38, E.lin),                // Sunningrocks by day
    K(T.night, 1480, 800, 1.22), K(T.oak + .3, 1420, 810, 1.42, E.inOut), K(T.patrol + .3, 1860, 740, 1.38, E.inOut), K(T.fight - .02, 1720, 720, 1.6, E.inOut), // the raid
    K(T.fight, 1700, 690, 2.3), K(T.l4 - .02, 1700, 690, 2.5, E.lin),                 // the fight over the rocks
    K(T.l4, 1660, 640, 2.2), K(T.pins - .02, 1690, 650, 2.35, E.inOut), K(T.pins + .4, 1745, 660, 2.6, E.inOut), K(T.why - .02, 1752, 664, 2.9, E.lin), // the standoff; the pin, pushing in for their words
    K(T.why, 1600, 790, 1.55), K(T.look + .3, 1520, 800, 1.5, E.inOut), K(T.more, 1515, 800, 1.52, E.lin), K(T.chargeAt - .02, 1480, 790, 1.8, E.inOut), // the river
    K(T.chargeAt, 1460, 800, 2.1), K(T.l6 - .02, 1480, 800, 2.3, E.lin),              // out of the river, up the bank
    K(T.l6, 1590, 830, 2.5), K(T.lets - .3, 1594, 834, 2.7, E.lin), K(T.save - .1, 1720, 845, 2.35, E.inOut), K(T.l7 - .02, 1730, 850, 2.5, E.lin), // Mousefur pinned on the grass; the save
    K(T.l7, 1790, 690, 2.5), K(T.mapMany - .02, 1792, 692, 2.9, E.lin),               // Redtail on the big rock
    K(T.mapMany, 1690, 770, 1.45), K(T.afford - .02, 1700, 765, 1.6, E.lin),          // too many of them
    K(T.afford, 1790, 690, 2.7), K(T.l9 - .02, 1792, 692, 3.0, E.lin),                // his order
    K(T.l9, 1860, 786, 2.05), K(T.mapLost - .02, 1862, 788, 2.25, E.lin),               // overruled, the patrol watching
    K(T.mapLost, 1840, 840, 1.3), K(T.bar - .02, 1880, 860, 1.36, E.inOut),           // lost
    K(T.bar, 1700, 790, 1.2), K(T.rusty - .02, 2100, 950, 1.0, E.inOut),              // outnumbered
    K(T.rusty, 3800, 1270, 2.4), K(T.last - .02, 3800, 1274, 2.62, E.lin),            // a house cat on his own fence
    K(T.last, 2040, 880, 2.2), K(T.looks - .2, 2080, 900, 2.4, E.inOut), K(T.looks + .3, 2120, 880, 3.0, E.out), K(T.rem - .02, 2140, 885, 3.15, E.lin), // to the trees; pushed in on the look back                 // Tigerclaw to the trees
    K(T.rem, 2420, 1420, 1.3), K(T.dawn - .02, 2420, 1410, 1.42, E.lin),              // behind the promise and the chapter card
    K(T.dawn, 2330, 1330, 1.2), K(T.never, 1980, 1020, 1.3, E.inOut), K(T.next - .02, 1880, 920, 1.36, E.lin), // the sunrise patrol
    K(T.next, 2420, 1380, 1.2), K(DUR, 2420, 1360, 1.5, E.lin),                       // the camp, under the stars
  ], [{ t: T.fight + .62, w: .22, amp: 12 }, { t: T.pins + .05, w: .24, amp: 15 }, { t: T.save - .05, w: .22, amp: 13 },
    { t: T.slashed + .05, w: .16, amp: 9 }, { t: T.retreat + .05, w: .2, amp: 9 }, { t: T.overruled + .05, w: .18, amp: 8 }, { t: T.lost + .05, w: .26, amp: 12 }, { t: T.never + .05, w: .2, amp: 7 }]);

  /* night over the map; day from the four Clans to the raid; the warm light of sunrise on the chapter 3 patrol */
  function grade(t) {
    const day = ease(t, T.four - .1, T.four + .4) * (1 - ease(t, T.night, T.night + 1.4)), dawn = ease(t, T.dawn, T.dawn + .6) * (1 - ease(t, T.next - .3, T.next));
    const c = g(), v = SK.view, cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2, r = (v.y1 - v.y0) * .62;
    const mix = (a, b, u) => a.map((k, i) => Math.round(lerp(k, b[i], u)));
    let mid = mix([176, 196, 236], [252, 246, 232], day), edge = mix([46, 64, 124], [170, 160, 140], day);
    mid = mix(mid, [255, 214, 168], dawn); edge = mix(edge, [150, 86, 96], dawn);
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
    let cx = o.align === 'left' ? x : o.align === 'right' ? x - tot : x - tot / 2;
    c.textAlign = 'left'; c.lineJoin = 'round';
    for (let i = 0; i < ch.length; i++) {
      if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.strokeCol ?? '#0c1a22'; c.strokeText(ch[i], cx, y); }
      c.fillStyle = o.col ?? '#fff'; c.fillText(ch[i], cx, y); cx += ws[i];
    }
    c.restore(); return tot;
  }
  function name(str, x, y, size, t0, o = {}) { // hand lettering on the map (Caveat)
    const p = ramp(SK.T, t0, t0 + (o.d ?? .5)); if (p <= 0) return;
    const c = g(); c.save(); if (o.rot) { c.translate(x, y); c.rotate(o.rot); c.translate(-x, -y); }
    c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = size * .35;
    SK.txt(str, x, y, { size, font: 'Caveat', wt: 700, col: o.col ?? '#fff3cf', p, mode: 'pop', stroke: size * .16, strokeCol: '#0c1a22', wob: 0, ls: size * .02 });
    c.restore();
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
    c.save(); c.translate(o.x ?? CX, o.y ?? 820); c.rotate(o.rot ?? 0); c.globalAlpha = p;
    c.font = `${o.italic ? 'italic ' : ''}900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const mw = c.measureText(str).width + 40, room = 2 * Math.min(o.x ?? CX, W - (o.x ?? CX)) - 40, k2 = Math.min(s, room / mw); c.scale(k2, k2); // never wider than the frame
    c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 44; c.lineWidth = 18; c.strokeStyle = 'rgba(6,10,14,.92)'; c.strokeText(str, 0, 0);
    c.shadowBlur = 0; c.fillStyle = o.col ?? CREAM; c.fillText(str, 0, 0);
    c.restore();
  }
  // a line of big serif type whose parts take their own colours, shrunk to fit the frame
  function row(parts, y, size, a = 1) {
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
    c.font = `900 ${size}px "Playfair Display"`;
    const ws = parts.map(p => c.measureText(p[0]).width), tot = ws.reduce((q, b) => q + b, 0), k = Math.min(1, 990 / tot);
    c.translate(CX, y); c.scale(k, k); let x = -tot / 2;
    parts.forEach((p, i) => { c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = 34; c.lineWidth = 16; c.strokeStyle = 'rgba(6,10,14,.9)'; c.strokeText(p[0], x, 0); c.shadowBlur = 0; c.fillStyle = p[1]; c.fillText(p[0], x, 0); x += ws[i]; });
    c.restore();
  }
  // a rubber stamp slammed on, tilted (words from the film, in capitals)
  function stamp(str, x, y, t0, t1, o = {}) {
    const t = SK.T; if (t < t0 || t >= t1) return;
    const c = g(), k = ramp(t, t0, t0 + .14), s = (o.s ?? 1) * (1.9 - .9 * E.out(k)), a = clamp(k * 3) * (1 - ramp(t, t1 - .2, t1)), col = o.col ?? RED, size = o.size ?? 84;
    c.save(); c.translate(x, y); c.rotate(o.rot ?? -.12); c.scale(s, s); c.globalAlpha = a;
    c.font = `700 ${size}px "Oswald"`; const tw = c.measureText(str).width + size * .1 * str.length;
    c.fillStyle = 'rgba(10,8,8,.55)'; rr(c, -tw / 2 - 34, -size * .78, tw + 68, size * 1.56, 12); c.fill();
    c.strokeStyle = col; c.lineWidth = 9; rr(c, -tw / 2 - 34, -size * .78, tw + 68, size * 1.56, 12); c.stroke(); c.lineWidth = 3; rr(c, -tw / 2 - 22, -size * .64, tw + 44, size * 1.28, 8); c.stroke();
    c.restore();
    SK.at(x, y, o.rot ?? -.12, s, () => caps(str, 0, 3, size, { a, col, wt: 700, ls: size * .1 }));
    if (k < 1) glow(x, y, 240, 'rgba(255,200,160,.9)', (1 - k) * .6);
  }
  const dim = (a, rgb = '5,10,14') => { if (a <= 0) return; const c = g(); c.fillStyle = `rgba(${rgb},${a})`; c.fillRect(0, 0, W, H); };
  function shade(y0, y1, a, up) {
    const c = g(), gr = c.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(up ? 1 : 0, `rgba(4,9,13,${a})`); gr.addColorStop(up ? 0 : 1, 'rgba(4,9,13,0)'); c.fillStyle = gr; c.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
  }
  const flash = (tc, col = '255,236,200', d = .07) => { const k = Math.abs(SK.T - tc); if (k < d) { const c = g(); c.fillStyle = `rgba(${col},${(1 - k / d) * .5})`; c.fillRect(0, 0, W, H); } };
  function ring(x, y, r, col, a, lw = 4) { if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.restore(); }
  function ripple(x, y, t0, o = {}) {
    const c = g(), d = SK.T - t0, life = o.life ?? 1.3; if (d < 0 || d > life) return;
    for (let k = 0; k < 2; k++) { const u = clamp(d / life - k * .22); if (u <= 0) continue; c.save(); c.globalAlpha *= (1 - u) * .7; c.strokeStyle = '#d6f6ff'; c.lineWidth = o.lw ?? 3; c.beginPath(); c.ellipse(x, y, 10 + u * (o.r ?? 46), (10 + u * (o.r ?? 46)) * .55, 0, 0, TAU); c.stroke(); c.restore(); }
  }
  function slash(x, y, t0, s = 1, rot = -.55, life = .6) { // three claw marks, then they fade
    const c = g(), d = SK.T - t0; if (d < 0 || d > life) return;
    const p = E.out(clamp(d / .12)), a = 1 - clamp((d - life * .37) / (life * .63));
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
    c.save(); c.translate(x, y); c.globalAlpha *= 1 - u; c.strokeStyle = '#fff6dc'; c.lineCap = 'round';
    for (let i = 0; i < 11; i++) { const an = i / 11 * TAU + rnd(i + t0) * .5, r0 = (30 + u * 70) * s, r1 = r0 + (26 + rnd(i * 3 + t0) * 44) * s * (1 - u * .5); c.lineWidth = (3 + rnd(i * 7) * 3) * s; c.beginPath(); c.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); c.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); c.stroke(); }
    c.restore();
  }
  function dashed(pts, col, p, lw = 6) {
    if (p <= 0) return; const c = g(); let tot = 0; const Ls = [0];
    for (let i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); Ls.push(tot); }
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.setLineDash([2, lw * 2.6]); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6;
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { if (Ls[i] <= tot * p) c.lineTo(pts[i][0], pts[i][1]); else { const u = (tot * p - Ls[i - 1]) / (Ls[i] - Ls[i - 1]); c.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); break; } }
    c.stroke(); c.restore();
  }
  function pin(x, y, t0, col = '#ffd98a', s = 1) {
    const d = SK.T - t0; if (d < 0) return; const c = g(), p = E.back(clamp(d / .32)), pu = (d * .9) % 1;
    ring(x, y, (16 + pu * 60) * s, col, (1 - pu) * .7 * clamp(d / .2), 4 * s);
    glow(x, y, 120 * s, col, .5 * p);
    c.save(); c.translate(x, y); c.scale(p * s, p * s);
    c.fillStyle = col; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.fillStyle = '#0d1820'; c.beginPath(); c.arc(0, 0, 6.5, 0, TAU); c.fill();
    c.restore();
  }
  function qmark(str, x, y, t0, size = 150, col = CREAM) {
    const p = E.back(ramp(SK.T, t0, t0 + .3)); if (p <= 0) return; const c = g();
    c.save(); c.translate(x, y + Math.sin(SK.T * 3 + x) * 8); c.scale(p, p); c.font = `900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = 'rgba(6,10,14,.9)'; c.strokeText(str, 0, 0); c.fillStyle = col; c.fillText(str, 0, 0); c.restore();
  }
  // THE FULL MOON (on purpose: the narrator says "half moon"). Big, bright, craters, a halo: unmistakably full.
  function fullMoon(a = 1, at = MOON) {
    if (a <= 0) return; const [x, y, r] = at, c = g(), t = SK.T;
    glow(x, y, r * 3.6, 'rgba(210,226,255,.95)', .42 * a);
    glow(x, y, r * 1.8, 'rgba(255,252,236,.95)', .5 * a);
    c.save(); c.globalAlpha *= a;
    const gr = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); gr.addColorStop(0, '#fffef6'); gr.addColorStop(.75, '#f1f0e2'); gr.addColorStop(1, '#d9dccd');
    c.fillStyle = gr; c.beginPath(); c.arc(x, y + Math.sin(t * .6) * 3, r, 0, TAU); c.fill();
    c.fillStyle = 'rgba(170,176,165,.45)';
    [[-.32, -.18, .24], [.28, .12, .2], [-.05, .42, .16], [.4, -.38, .12], [-.45, .3, .1], [.08, -.05, .09]].forEach(([dx, dy, rs]) => { c.beginPath(); c.arc(x + dx * r, y + dy * r + Math.sin(t * .6) * 3, rs * r, 0, TAU); c.fill(); });
    c.restore();
  }
  function motes(t, a = 1, n = 26) { // dust and moths catching the moonlight, always drifting
    if (a <= 0) return; const c = g();
    for (let i = 0; i < n; i++) {
      const sp = .25 + rnd(i) * .5, x = ((rnd(i + 40) * W + t * 38 * sp + Math.sin(t * .9 + i) * 40) % (W + 60)) - 30, y = 380 + ((rnd(i + 80) * 900 - t * 22 * sp) % 900 + 900) % 900;
      c.save(); c.globalAlpha = a * (.35 + .45 * Math.abs(Math.sin(t * 1.7 + i * 2.1))); c.fillStyle = i % 3 ? '#dfe9ff' : '#ffe9b8'; c.beginPath(); c.arc(x, y, 2.2 + rnd(i + 9) * 3.2, 0, TAU); c.fill(); c.restore();
    }
  }
  /* ---------------------------------------------------------------- the cats
     on the map: a face alone (no disc, no ring), a soft dark halo so it reads, its Clan's colour as a light under it */
  function face(x, y, r, o = {}) {
    const a = o.a ?? 1; if (a <= 0) return;
    const c = g(); c.save(); c.globalAlpha *= a;
    c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(x + r * .12, y + r * 1.02, r * .95, r * .3, 0, 0, TAU); c.fill();
    const gr = c.createRadialGradient(x, y, r * .45, x, y, r * 1.45); gr.addColorStop(0, 'rgba(6,12,16,.62)'); gr.addColorStop(1, 'rgba(6,12,16,0)'); c.fillStyle = gr; c.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3);
    c.restore();
    glow(x, y + r * .25, r * (o.mark ? 2.7 : 1.9), o.ring, (o.mark ? .8 : .42) * a);
    const ho = { face: o.face, talk: o.talk ?? 0, lx: o.lx ?? 0, ly: o.ly ?? 0, tilt: o.tilt ?? 0, earBack: o.earBack ?? 0 };
    SK.alpha(a, () => SK.at(x, y + r * .1, o.rot ?? 0, r / 122, () => {
      if (o.coat) WR.pose('head', 0, 0, 1, { coat: o.coat, ...ho }); else SK.cast[o.who].head(ho);
    }));
    if (o.mark) { // Redtail and Tigerclaw: bigger, a warm light pooled under them, and the name (no ring: the owner, "Better without circles")
      const v = SK.view, zz = W / (v.x1 - v.x0 - 200), ma = a * o.mark;
      const fs = 40 / zz, tw = o.tag.length * fs * .62 + fs;
      c.save(); c.globalAlpha *= ma; c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, x - tw / 2, y + r * 1.45, tw, fs * 1.45, fs * .3); c.fill(); c.fillStyle = GOLD; c.fillRect(x - tw / 2 + fs * .3, y + r * 1.45, tw - fs * .6, fs * .1); c.restore();
      caps(o.tag, x, y + r * 1.45 + fs * .74, fs, { a: ma, col: '#fff7e6', wt: 700, ls: fs * .08 });
    }
  }
  // a whole cat in front: who is {who} (its own drawing) or {coat} (the warrior body in that coat)
  function body(who, pose, x, y, s, o = {}) {
    if (who.coat) SK.at(x, y, o.rot ?? 0, 1, () => WR.pose(pose, 0, 0, s, Object.assign({ coat: who.coat }, o)));
    else SK.at(x, y, o.rot ?? 0, s, () => SK.cast[who.who][pose](o));
  }
  const CAT = { tiger: { who: 'tigerclaw' }, oak: { who: 'oakheart' }, red: { coat: 'redtail' }, mouse: { coat: 'mousefur' }, grey: { coat: 'grey' }, cream: { coat: 'cream' }, rv: [{ coat: 'silver' }, { coat: 'dusk' }, { coat: 'slate' }] };
  const talkAt = (t, a, b) => (t > a && t < b ? .2 + .7 * Math.abs(Math.sin(t * 14)) : 0);
  // Tigerclaw's nose, fresh from the fight: three red claw lines on his side-view head (x, y: his origin, s: his scale);
  // where the nose is was measured on stills of the walk pose held at STOP.tg
  const noseAt = (x, y, s, flip) => [x + (flip ? -296 : 290) * s, y - (flip ? 348 : 325) * s];
  function noseCut(x, y, s, a = 1, flip = false) {
    if (a <= 0) return; const c = g(), [nx, ny] = noseAt(x, y, s, flip), k = s / .84, d = flip ? -1 : 1;
    c.save(); c.globalAlpha *= a; c.strokeStyle = '#c8202a'; c.lineCap = 'round'; c.lineWidth = 5 * k;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(nx - d * (26 - i * 9) * k, ny - 20 * k); c.lineTo(nx - d * (14 - i * 9) * k, ny + 4 * k); c.stroke(); }
    c.restore();
  }
  // a name card over a cat in front, left of the like/comment strip and above the captions
  function nameCard(str, role, x, y, a, col) {
    if (a <= 0) return; const c = g(); c.save(); c.font = '700 46px "Oswald"'; const w1 = c.measureText(str).width + 46 * .12 * str.length; c.font = '500 30px "Oswald"'; const w2 = role ? c.measureText(role).width + 30 * .06 * role.length : 0; c.restore();
    const bw = Math.max(w1, w2) + 60, bh = role ? 112 : 74; x = clamp(x, bw / 2 + 24, 880 - bw / 2);
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, x - bw / 2, y - 37, bw, bh, 14); c.fill(); c.fillStyle = col; c.fillRect(x - bw / 2 + 16, y - 37, bw - 32, 5); c.restore();
    caps(str, x, y + 2, 46, { a, col: '#fff7e6', wt: 700, ls: 5 });
    if (role) caps(role, x, y + 46, 30, { a, col, wt: 500, ls: 2 });
  }
  // a quote card for words a cat says: high in the frame, left of the moon
  function quote(str, t0, t1, col, y = 590) {
    const t = SK.T, a = E.out(ramp(t, t0, t0 + .2)) * (1 - ease(t, t1, t1 + .15)); if (a <= 0) return;
    const c = g(); c.save(); c.font = 'italic 700 54px "Playfair Display"';
    const words = str.split(' '), lines = []; let ln = '';
    for (const wd of words) { const tr = ln ? ln + ' ' + wd : wd; if (c.measureText(tr).width > 640 && ln) { lines.push(ln); ln = wd; } else ln = tr; } if (ln) lines.push(ln);
    const hh = lines.length * 66 + 46; c.translate(400, y + (1 - a) * 30); c.globalAlpha = a;
    c.fillStyle = 'rgba(8,15,21,.93)'; rr(c, -360, -hh / 2, 720, hh, 22); c.fill(); c.fillStyle = col; c.fillRect(-360, -hh / 2, 10, hh);
    c.fillStyle = '#fff7e6'; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach((l, i) => c.fillText(l, 6, -hh / 2 + 23 + 33 + i * 66));
    c.restore();
  }
  const track = (keys, e = E.inOut) => (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const u = e(ramp(t, keys[i - 1][0], keys[i][0])), a = keys[i - 1][1], b = keys[i][1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; }
    return keys[keys.length - 1][1];
  };
  const moving = (tr, t) => { const a = tr(t - .06), b = tr(t + .06); return Math.hypot(b[0] - a[0], b[1] - a[1]) > .6; };
  const hop = (tr, t, seed = 0) => moving(tr, t) ? -Math.abs(Math.sin(t * 13 + seed)) * 7 : 0;
  const jit = (p, t, i) => [p[0] + Math.sin(t * 16 + i * 3) * 7, p[1] + Math.cos(t * 12 + i) * 6];

  /* ================================================================ the scenes
     Every full-body cat stands on the map's own painted ground: the boulders of Sunningrocks, the grass below them, the
     river's bank, the trees east of the rocks, the picket fence in Twolegplace. They are drawn in map space (draw()),
     at a map scale S, while the camera pushes in on them; the overlays carry only words, close-ups and cards.
     The painted boulders (map pixels): ROCK.big's flat top is where Redtail keeps watch. */
  const ROCK = { big: [1765, 768], upper: [1615, 612], left: [1552, 690], mid: [1735, 716], small: [1552, 812] };
  const S = .3, SM = .24, ST = .39, SR = .27;   // map scales: a warrior; Mousefur; Tigerclaw, huge (his own drawing adds 10% more); Redtail, slimmer
  function mapSpot(x, y, a) { // a gold light falling on a cat, in map space
    if (a <= 0) return; const c = g(); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a * .45;
    const gr = c.createLinearGradient(x, y - 260, x, y); gr.addColorStop(0, 'rgba(255,220,140,0)'); gr.addColorStop(1, 'rgba(255,214,120,.9)'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(x - 20, y - 260); c.lineTo(x + 20, y - 260); c.lineTo(x + 100, y); c.lineTo(x - 100, y); c.closePath(); c.fill(); c.restore();
    glow(x, y - 30, 130, 'rgba(255,200,110,.9)', .45 * a);
  }
  const shadowOn = (x, y, rx, a = 1) => { const c = g(); c.save(); c.globalAlpha *= a * .5; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, y + 2, rx, rx * .16, 0, 0, TAU); c.fill(); c.restore(); };
  // the moon behind everything at night: where the screen would have it, in map space, so cats and faces stand in front of it
  // the camera's zoom and middle, read off SK.view (the engine pads its view box by 200 world units)
  const camNow = () => { const v = SK.view; return { z: W / (v.x1 - v.x0 - 200), cx: (v.x0 + v.x1) / 2, cy: (v.y0 + v.y1) / 2 }; };
  function moonBehind(t) {
    if (!isNight(t)) return; const { z, cx, cy } = camNow();
    fullMoon(t < T.four ? 1 : ease(t, T.night, T.night + .6), [cx + (MOON[0] - W / 2) / z, cy + (MOON[1] - H / 2) / z, MOON[2] / z]);
  }

  // the hook: Redtail on the big flat rock, Tigerclaw on the rock above and behind him, looking down at his back
  function hookMap(t) {
    if (t >= T.four) return;
    const rs = ease(t, T.redName - .15, T.redName + .2), ts = ease(t, T.tigName - .15, T.tigName + .2), k = ramp(t, 0, T.four);
    const [tx, ty] = ROCK.upper, rx = ROCK.big[0] + 8 * k, ry = ROCK.big[1];
    mapSpot(tx, ty, ts); shadowOn(tx, ty, 80);
    body(CAT.tiger, 'walk', tx, ty, ST, { dist: STOP.tg, face: 'stern', lx: 1, ly: .55, blink: false, earBack: .15, tilt: Math.sin(t * 1.1) * .04 });
    mapSpot(rx, ry, rs); shadowOn(rx, ry, 64);
    body(CAT.red, 'walk', rx, ry, SR, { dist: STOP.wr - 30 + 8 * k / SR, face: 'stern', lx: 1, blink: false }); // a slow step forward, every paw planted
  }
  function hook(t) {
    if (t >= T.four) return;
    const c = g(), k = ramp(t, 0, T.four);
    const rs = ease(t, T.redName - .15, T.redName + .2), ts = ease(t, T.tigName - .15, T.tigName + .2);
    motes(t, .9);
    shade(0, 620, .92);
    caps('WARRIORS · INTO THE WILD', CX, 112, 44, { col: AMBER, ls: 7, wt: 600 });
    row([['The first fight', CREAM]], 250, 140 * (1 + .02 * k)); row([['hides a ', CREAM], ['murder.', RED]], 398, 140 * (1 + .02 * k));
    nameCard('REDTAIL', 'THUNDERCLAN’S DEPUTY', 700, 1290, rs * (1 - ts), GOLD);
    nameCard('TIGERCLAW', 'THUNDERCLAN’S BIGGEST WARRIOR', 330, 1000, ts, GOLD);
    chip('WATCH THESE TWO', 430, 522, T.watch - .1, T.four - .1, { size: 52, col: GOLD });
  }
  // the four Clans, flown over on the map itself: their lights across the forest, then each territory in turn (map space)
  function clansMap(t) {
    if (t < T.four - .1 || t >= T.l2 + .2) return;
    const KS = ['thunder', 'river', 'wind', 'shadow'];
    KS.forEach((k, i) => {
      const C = CLAN[k], on = ease(t, T[k] - .1, T[k] + .3), now = t >= T[k] - .1 && (i === 3 ? t < T.l2 : t < T[KS[i + 1]] - .1);
      glow(C.at[0], C.at[1] - 60, 760, C.col, .22 * ease(t, T.four, T.four + .4) + .4 * on * (now ? 1 : .35) * (.85 + .15 * Math.sin(t * 2.4 + i)));
      if (now) face(C.at[0], C.at[1] - 150, 88, { ring: C.col, ...C.face, a: on, face: k === 'shadow' ? 'fierce' : k === 'river' ? 'cocky' : 'neutral', lx: Math.sin(t * .9 + i) * .5 });
    });
  }
  function clans(t) {
    if (t < T.four || t >= T.l2) return;
    const KS = ['thunder', 'river', 'wind', 'shadow'];
    KS.forEach((k, i) => { // the one being named, in big type over its own land
      const C = CLAN[k], t0 = T[k], t1 = i < 3 ? T[KS[i + 1]] : Math.min(T.l2, T[k] + 1.1); if (t < t0 - .02 || t >= t1 - .04) return; // one name at a time: it is gone before the next comes
      const p = E.back(ramp(t, t0 - .02, t0 + .16)), q = 1 - ramp(t, t1 - .16, t1 - .04);
      shade(1300, 980, .6 * p * q, true);
      caps(C.name, CX, 1130, 96, { col: C.col, wt: 700, ls: 8, a: p * q, stroke: 12 });
      SK.alpha(p * q, () => { const cc = g(); cc.save(); cc.font = '700 68px "Caveat"'; cc.textAlign = 'center'; cc.textBaseline = 'middle'; cc.fillStyle = '#fff3cf'; cc.shadowColor = 'rgba(0,0,0,.85)'; cc.shadowBlur = 16; cc.fillText(C.sub, CX, 1222); cc.restore(); });
    });
    chip('FOUR CLANS · ONE FOREST', CX, CHIPY, T.four + .05, T.l2 - .1, { size: 52, col: GOLD });
  }
  // Sunningrocks by day (map space): the names, the granite catching the sun, then: whose rocks?
  function rocksDay(t) {
    if (t < T.l2 - .5 || t >= T.night + 1.4) return;
    const day = 1 - ease(t, T.night, T.night + 1.2);
    SK.alpha(day, () => { name('Sunningrocks', 1700, 540, 96, T.sunName - .1); name('River', 1300, 940, 70, T.l2 + .3, { rot: 1.15, col: '#d8f3f2' }); });
    if (t > T.granite - .2) [[1580, 640], [1770, 665], [1520, 720], [1660, 725], [1730, 800], [1540, 820], [1860, 770]].forEach(([x, y], i) => { const d = t - T.granite + .1 - i * .1; if (d > 0) SK.sparkle(x, y - 10, 26, (.55 + .45 * Math.sin(t * 5 + i * 2)) * clamp(d / .2) * day, i + 3, '#fff6d0'); });
    const th = ease(t, T.l2 + .1, T.l2 + .6) * day, rv = ease(t, T.l2 + .5, T.l2 + 1.0) * day;
    glow(1940, 760, 420, 'rgba(255,165,60,.6)', .55 * th); glow(1330, 860, 400, 'rgba(70,170,240,.6)', .55 * rv);
    const two = ease(t, T.l2 - .45, T.l2 - .05) * day;
    face(1905, 650 + Math.sin(t * 2) * 4, 62, { ring: THC, who: 'tigerclaw', a: two, face: 'stern', lx: -.6, mark: 1, tag: 'TIGERCLAW' });
    face(1890, 835 + Math.sin(t * 2 + 2) * 4, 48, { ring: THC, coat: 'redtail', a: two, face: 'neutral', lx: -.6, mark: 1, tag: 'REDTAIL' });
    face(1400, 820 + Math.sin(t * 2 + 1) * 4, 46, { ring: RVC, coat: 'silver', a: rv, face: 'cocky', lx: .6 });
    const q = ease(t, T.both - .3, T.both + .2) * day;
    if (q > 0) { const c = g(); c.save(); c.globalAlpha *= q; c.setLineDash([24, 16]); c.lineDashOffset = -t * 60; c.lineWidth = 7; c.strokeStyle = Math.floor(t * 3.2) % 2 ? RVC : THC; c.beginPath(); c.ellipse(1690, 745, 250, 170, -.12, 0, TAU); c.stroke(); c.restore(); }
  }
  function rocksDayFront(t) {
    if (t < T.l2 || t >= T.night) return;
    chip('SUNNINGROCKS', CX, CHIPY, T.sunName - .15, T.both - .25, { size: 58, col: GOLD });
    chip('BOTH CLANS SAY: OURS', CX, CHIPY, T.both - .1, T.night - .1, { size: 54, col: '#cfe3ff' });
  }

  /* the battle on the map (map space): the raid across the river, the patrol, the fight, the swimmers, the retreat */
  const A = [1640, 660], B = [1700, 900], C2 = [1440, 960], D = [1900, 740];
  const off = (p, dx, dy = 0) => [p[0] + dx, p[1] + dy], GAP = 70; // each pair fights a clear step apart
  const TRK = {
    oak: track([[T.night, [1150, 800]], [T.oak - .2, [1215, 800]], [T.oak + .5, [1325, 782]], [T.oak + 1.2, [1395, 812]], [T.onto + .4, [1545, 705]], [T.fight, off(A, -GAP)]]),
    r0: track([[T.night + .2, [1110, 905]], [T.oak + .2, [1200, 850]], [T.oak + 1.0, [1330, 790]], [T.oak + 1.7, [1420, 830]], [T.onto + .8, [1575, 815]], [T.fight, off(B, -GAP)]]),
    r1: track([[T.night + .35, [1190, 975]], [T.oak + .5, [1215, 900]], [T.oak + 1.4, [1345, 800]], [T.oak + 2.1, [1440, 880]], [T.onto + 1.1, [1505, 895]], [T.fight, off(C2, -GAP)]]),
    tiger: track([[T.patrol - .5, [2150, 740]], [T.patrol + .6, [1830, 600]], [T.fight, off(A, GAP)], [T.mapLost + .2, off(A, GAP)], [T.mapLost + 1.5, [1960, 885]]]),
    red: track([[T.patrol - .5, [2170, 880]], [T.patrol + .6, [2000, 830]], [T.fight, off(B, GAP)], [T.mapLost, off(B, GAP)], [T.mapLost + 1.0, [2120, 1010]]]),
    mouse: track([[T.patrol - .3, [2080, 920]], [T.patrol + .8, [1850, 870]], [T.fight, off(C2, GAP)], [T.mapLost, off(C2, GAP)], [T.mapLost + 1.1, [1820, 1010]]]),
    grey: track([[T.patrol - .2, [2170, 960]], [T.patrol + .9, [1780, 940]], [T.fight, off(D, GAP)], [T.mapLost, off(D, GAP)], [T.mapLost + .9, [2100, 810]]]),
  };
  const SPOT = [[1450, 780], [1660, 1030], [1380, 860], [2010, 880], [1520, 560]];
  const swimmers = [0, 1, 2, 3, 4].map(i => {
    const y0 = 650 + i * 64, t0 = T.more - .1 + i * .18, xin = 1266 + (y0 - 650) * .42, xout = 1408 + (y0 - 650) * .26, t1 = T.otters + .1 + i * .15;
    return { i, t0, t1, tw: t0 + .4, tr: track([[t0, [xin - 62, y0]], [t0 + .4, [xin, y0 + 4]], [t1, [xout, y0 + 20]], [T.chargeAt, [xout + 30, y0 + 22]], [T.chargeAt + 1.2, SPOT[i]]], E.sine) };
  });
  const onMap = (t) => (t >= T.night && t < T.fight) || (t >= T.why && t < T.chargeAt) || (t >= T.mapMany && t < T.afford) || (t >= T.mapLost && t < T.bar);
  function burst(x, y, t0, s = 1) { // a blow on the map: a flash and spikes, no ring
    const c = g(), d = SK.T - t0; if (d < 0 || d > .5) return; const u = d / .5;
    glow(x, y, 120 * s, 'rgba(255,236,190,.95)', (1 - u) * .7);
    c.save(); c.translate(x, y); c.globalAlpha *= 1 - u; c.strokeStyle = '#fff6dc'; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + rnd(i + t0) * .5, r0 = (18 + u * 40) * s, r1 = r0 + (16 + rnd(i * 3 + t0) * 24) * s; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); c.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); c.stroke(); }
    c.restore();
  }
  function battleMap(t) {
    if (!onMap(t)) return;
    const c = g(), fightOn = t >= T.fight && t < T.mapLost;
    const lostA = ease(t, T.mapLost, T.lost + .3);
    glow(1690, 745, 420, 'rgba(60,160,255,.85)', lostA * (.55 + .12 * Math.sin(t * 4)));
    if (lostA > 0) { c.save(); c.globalAlpha *= lostA; c.lineWidth = 8; c.strokeStyle = RVC; c.shadowColor = RVC; c.shadowBlur = 26; c.beginPath(); c.ellipse(1690, 745, 260, 180, -.12, 0, TAU); c.stroke(); c.restore(); }
    dashed([[1700, 740], [1820, 810], [1930, 880], [2060, 950]], THC, ease(t, T.mapLost, T.mapLost + .9), 8);
    for (const s of swimmers) {
      if (t < s.t0) continue;
      const inWater = t > s.tw + .05 && t < s.t1;
      for (let k = 0; k < 7; k++) { const tk = s.tw + .2 + k * .35; if (tk < s.t1 - .05) { const [rx, ry] = s.tr(tk); ripple(rx, ry + 12, tk, { r: 44 }); } }
      let [x, y] = s.tr(t); const a = ramp(t, s.t0, s.t0 + .3);
      if (inWater) { const [bx, by] = s.tr(t - .1), an = Math.atan2(y - by, x - bx); c.save(); c.translate(x, y + 6); c.rotate(an); c.globalAlpha *= .6 * a; c.strokeStyle = '#e4fbff'; c.lineWidth = 3.5; c.lineCap = 'round'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(-22, k * 13); c.lineTo(-56, k * 28); c.stroke(); } c.restore(); }
      if (fightOn && t > T.chargeAt + 1.2) [x, y] = jit([x, y], t, s.i + 5);
      const win = t > T.lost - .3 ? -Math.abs(Math.sin(t * 7 + s.i)) * 12 : 0;
      face(x, y + win + (inWater ? Math.sin(t * 9 + s.i) * 3 : 0), inWater ? 30 : 36, { ring: RVC, ...CAT.rv[(s.i + 1) % 3], a, face: t > T.lost - .3 ? 'happy' : 'fierce' });
      if (t > T.mapMany && t < T.afford) glow(x, y + 10, 110, 'rgba(70,170,255,.95)', .55 + .25 * Math.sin(t * 6 + s.i)); // too many: each one lit
    }
    for (const [k, tk] of [['oak', T.oak + .5], ['oak', T.oak + 1.2], ['r0', T.oak + 1.0], ['r1', T.oak + 1.4], ['r0', T.oak + 1.7], ['r1', T.oak + 2.1]]) { const [rx, ry] = TRK[k](tk); ripple(rx, ry + 16, tk, { r: 36, life: 1 }); }
    [['r1', 2], ['r0', 0], ['oak', -1]].forEach(([k, ci], i) => {
      const t0 = T.night + (k === 'oak' ? 0 : .2 + i * .15); if (t < t0) return;
      let [x, y] = TRK[k](t); if (fightOn) [x, y] = jit([x, y], t, i);
      let fc = t < T.fight ? (k === 'oak' ? 'cocky' : 'neutral') : 'fierce'; if (t > T.lost - .3) { fc = 'happy'; y -= Math.abs(Math.sin(t * 7 + i * 1.3)) * 12; }
      face(x, y + (fightOn ? 0 : hop(TRK[k], t, i)), k === 'oak' ? 48 : 38, { ring: RVC, ...(k === 'oak' ? CAT.oak : CAT.rv[ci]), face: fc, a: ramp(t, t0, t0 + .35) });
      if (t > T.mapMany && t < T.afford) glow(x, y + 10, 110, 'rgba(70,170,255,.95)', .55 + .25 * Math.sin(t * 6 + i)); // too many: each one lit
    });
    [['grey', CAT.grey], ['mouse', CAT.mouse], ['red', CAT.red], ['tiger', CAT.tiger]].forEach(([k, who], i) => {
      const t0 = T.patrol - .5 + i * .1; if (t < t0) return;
      let [x, y] = TRK[k](t); const a = ramp(t, t0, t0 + .35) * (k === 'red' || k === 'tiger' ? 1 : 1 - ramp(t, T.mapLost + 1.0, T.mapLost + 1.4));
      if (fightOn) [x, y] = jit([x, y], t, i + 4);
      const fc = t < T.fight ? 'neutral' : k === 'red' && t > T.mapMany ? 'worried' : t >= T.mapLost ? 'sad' : 'fierce';
      const marked = k === 'red' || k === 'tiger';
      face(x, y + (fightOn ? 0 : hop(TRK[k], t, i + 4)), k === 'tiger' ? 66 : k === 'red' ? 50 : 40, { ring: THC, ...who, a, face: k === 'tiger' && t >= T.mapLost ? 'blaze' : fc, mark: marked ? 1 : 0, tag: k === 'red' ? 'REDTAIL' : 'TIGERCLAW' });
    });
    if (fightOn) {
      for (let k = 0; k < 90; k++) { const tk = T.why + .2 + k * .5; if (tk > T.mapLost - .2) break; if (!onMap(tk)) continue; const f = [A, B, C2, D][k % 4]; burst(f[0] + (rnd(k) - .5) * 20, f[1] - 30 + (rnd(k + 9) - .5) * 16, tk, .8); } // the blows land between each pair, on no face
    }
  }
  function mapFront(t) { // over the map scenes: chips, big words
    chip('ONE NIGHT · A HALF MOON', CX, CHIPY, T.night + .05, T.oak - .3, { size: 48, col: '#cfe3ff' });
    chip('OAKHEART · RIVERCLAN’S DEPUTY', CX, CHIPY, T.oak - .2, T.patrol - .3, { size: 46, col: RVC });
    chip('A THUNDERCLAN PATROL IS WAITING', CX, CHIPY, T.patrol - .2, T.fight - .05, { size: 46, col: THC });
    chip('WHY IS HE SO SURE?', CX, CHIPY, T.why + .05, T.look - .1, { size: 56, col: GOLD });
    chip('LOOK AT THE RIVER', CX, CHIPY, T.look - .05, T.otters - .3, { size: 56, col: RVC });
    chip('THEY SWIM LIKE OTTERS', CX, CHIPY, T.otters - .2, T.chargeAt - .1, { size: 52, col: RVC });
    chip('TOO MANY OF THEM', CX, CHIPY, T.mapMany + .05, T.afford - .1, { size: 58, col: RED });
    chip('SUNNINGROCKS IS LOST', CX, CHIPY, T.mapLost + .05, T.bar - .1, { size: 56, col: RVC });
    if (t >= T.why && t < T.more) qmark('?', 640, 760, T.why + .2, 170, GOLD);
    big('LOST', T.lost - .05, T.bar, { size: 250, col: '#bfe4ff', y: 830 });
  }

  // the fight: both spring from their rocks and meet in the air over the big rock; a screeching ball of fur on its top (over the painted rocks)
  function fight(t) {
    if (t < T.fight || t >= T.l4) return;
    const c = g(), hit = T.fight + .55;
    dim(.1); motes(t, .7);
    if (t < hit) {
      const u = ease(t, T.fight, hit, E.in), y = 980 - Math.sin(u * Math.PI) * 260;
      body(CAT.tiger, 'leap', lerp(160, 450, u), y, .98, { face: 'fierce' });
      body(CAT.oak, 'leap', lerp(920, 660, u), y + 30, .68, { flip: true, face: 'fierce' });
    } else {
      const d = t - hit, cx = CX + Math.sin(d * 2.3) * 90, cy = 930 + Math.sin(d * 3.6) * 30, an = d * 8;
      for (let i = 0; i < 11; i++) { const a = an * .4 + i * TAU / 11, r = 150 + 40 * Math.sin(d * 11 + i * 2); c.fillStyle = i % 2 ? '#5a3c28' : '#4a2e22'; c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8, 90 + 20 * Math.sin(d * 9 + i), 0, TAU); c.fill(); }
      c.fillStyle = '#6a4832'; c.beginPath(); c.arc(cx, cy, 165, 0, TAU); c.fill();
      SK.at(cx + Math.cos(an) * 140, cy + Math.sin(an) * 100, Math.sin(an) * .5, .76, () => TG.head({ face: 'fierce', talk: .6, earBack: .5, blink: false }));
      SK.at(cx - Math.cos(an) * 140, cy - Math.sin(an) * 100, -Math.sin(an) * .5, .52, () => OK.head({ face: 'snarl', talk: .6, earBack: .6, blink: false }));
      for (let i = 0; i < 6; i++) { const a = an * 1.3 + i * 1.05, r = 250 + 30 * Math.sin(d * 14 + i); c.save(); c.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8); c.rotate(a); c.fillStyle = i % 2 ? '#fff3cf' : GOLD; c.beginPath(); for (let k = 0; k < 8; k++) { const r2 = k % 2 ? 12 : 34, aa = k * TAU / 8; c.lineTo(Math.cos(aa) * r2, Math.sin(aa) * r2); } c.closePath(); c.fill(); c.restore(); }
      clash(cx, cy, hit, 1.6);
    }
    big('FIGHT!', T.explode + .2, T.l4 - .05, { size: 210, col: RED, italic: true, rot: -.06, y: 700 });
  }
  // Tigerclaw on the left rock, huge; Oakheart on the upper right one, a rock apart; Tigerclaw springs; Oakheart thrown on his back on the
  // big rock and pinned there, Tigerclaw standing over him (map space)
  const OAKR = [1852, 660], PIN = [1770, 762];
  function pinMap(t) {
    if (t < T.l4 || t >= T.why) return;
    const [lx0, ly0] = ROCK.left, lp = ease(t, T.leapTG, T.pins, E.in);
    if (t < T.pins) { shadowOn(OAKR[0], OAKR[1], 56); body(CAT.oak, 'walk', OAKR[0], OAKR[1], S, { flip: true, dist: STOP.ok, face: t > T.leapTG ? 'alarmed' : 'snarl', puff: .4, lx: 1, blink: false, tilt: Math.sin(t * 2) * .05 }); }
    if (t < T.leapTG) { shadowOn(lx0, ly0, 80); body(CAT.tiger, 'walk', lx0, ly0, ST, { dist: STOP.tg, face: 'snarl', puff: .4, lx: 1, blink: false, talk: .2 }); return; }
    if (t < T.pins) { body(CAT.tiger, 'leap', lerp(lx0, PIN[0] - 60, lp), lerp(ly0, PIN[1], lp) - Math.sin(lp * Math.PI) * 90, ST, { face: 'fierce' }); return; }
    // pinned: Oakheart flat on his back on the rock, legs kicking; Tigerclaw over him, forepaws on his chest
    const d = t - T.pins, kick = 1 - ramp(d, 0, 1.6) * .6;
    shadowOn(PIN[0], PIN[1], 90);
    body(CAT.oak, 'flop', PIN[0] + 20, PIN[1] - 4, S, { face: t > T.spits - .1 ? 'cocky' : 'alarmed', talk: talkAt(t, T.after - .05, T.l4end - .1), kicking: kick, flip: true });
    body(CAT.tiger, 'walk', PIN[0] - 70, PIN[1], ST, { dist: STOP.tg, crouch: .3, face: 'snarl', talk: talkAt(t, T.tsay - .05, T.growls - .1) || .2, puff: .4, lx: .6, ly: .9, blink: false, tilt: .12 + Math.sin(t * 5) * .02 });
    clash(PIN[0] + 10, PIN[1] - 40, T.pins, .7);
  }
  // the pin, close: Oakheart's head on its side on the big rock's top, Tigerclaw's over him; their words
  function pinScene(t) {
    if (t < T.l4 || t >= T.why) return;
    const c = g();
    motes(t, .8);
    if (t < T.headsAt) { nameCard('TIGERCLAW', 'THUNDERCLAN’S BIGGEST WARRIOR', 330, 470, ease(t, T.l4 - .1, T.l4 + .2) * (1 - ease(t, T.leapTG - .2, T.leapTG)), GOLD); chip('PINNED', CX, CHIPY, T.pins, T.headsAt, { size: 60, col: THC }); return; }
    quote('“These rocks are ThunderClan’s!”', T.tsay - .1, T.after - .2, THC, 560);
    quote('“After tonight, they’ll be RiverClan’s.”', T.after - .1, T.why - .1, RVC, 560);
    chip('PINNED', CX, CHIPY, T.headsAt, T.why - .1, { size: 60, col: THC });
  }
  // up out of the real river, dripping, and straight up the bank toward the rocks (map space)
  function chargeMap(t) {
    if (t < T.chargeAt || t >= T.l6) return;
    const c = g(), d = t - T.chargeAt;
    [[1, CAT.rv[1], .7, -95], [0, CAT.rv[0], 0, 0], [2, CAT.rv[2], 1.4, 85]].forEach(([i, who, dt, dy]) => { // back to front, a body's height apart in depth
      const u = d - dt; if (u < 0) return;
      const x = 1300 + u * 230, y = lerp(880, 800, clamp((x - 1380) / 260)) + dy, s = S * (dy < 0 ? .84 : dy > 0 ? 1.06 : 1); // further back, smaller
      if (x > 1760) return;
      for (let k = 0; k < 4; k++) { const tk = dt + k * .25; if (d > tk && d < tk + 1) ripple(1300 + (tk - dt) * 230, 880 + dy + 6, T.chargeAt + tk, { r: 30 }); }
      shadowOn(x, y, 50 * s / S, x > 1390 ? 1 : 0);
      body(who, 'walk', x, y, s, { run: .9, dist: (x - 1300) / s, wet: 1, face: 'fierce', lx: 1, blink: false });
      for (let k = 0; k < 6; k++) { const ph = (u * 2 + k * .16) % 1; c.save(); c.globalAlpha = (1 - ph) * .8; c.fillStyle = '#d6f6ff'; c.beginPath(); c.ellipse(x - 40 - ph * 50 + rnd(k + i) * 20, y - 48 + ph * ph * 60, 2.4, 3.6, 0, 0, TAU); c.fill(); c.restore(); }
    });
  }
  function charge(t) {
    if (t < T.chargeAt || t >= T.l6) return;
    motes(t, .6);
    chip('STRAIGHT UP THE ROCKS', CX, CHIPY, T.chargeAt + .05, T.l6 - .05, { size: 54, col: RVC });
  }
  // Mousefur pinned on the grass below the rocks, flat on her belly with the RiverClan tom standing over her; Tigerclaw jumps down from
  // his rock, knocks the tom flying, lands in front; she slips away behind; a second RiverClan warrior slashes his nose (all in full, map space)
  const MF = [1560, 878], SAVE = [1800, 930];
  function mousefurMap(t) {
    if (t < T.l6 || t >= T.l7) return;
    const hitAt = T.save - .1, [mx0, my0] = MF, [sx, sy] = SAVE;
    // Mousefur: flat on her belly while pinned; up and away, behind, once she is free
    const up = ease(t, hitAt - .05, hitAt + .15), run = ease(t, hitAt + .1, hitAt + .9, E.in), mx = lerp(mx0, 1300, run), my = lerp(my0, my0 - 30, run); // she bolts at once, left, before he is down
    // the tom first: he stands behind her and over her, his head above hers, looking down at her neck
    if (t < hitAt) { body(CAT.rv[0], 'walk', mx0 + 64, my0 - 22, S, { flip: true, crouch: .22, dist: STOP.wr, face: 'snarl', talk: .4 + .3 * Math.abs(Math.sin(t * 9)), lx: 1, ly: .95, blink: false, tilt: .16 + Math.sin(t * 14) * .03 }); }
    if (mx > 1285) { shadowOn(mx, my, 44); if (up < 1) body(CAT.mouse, 'stand', mx, my, [SM, SM * (.7 + .3 * up)], { flip: true, crouch: 1 - .6 * up, face: t < hitAt ? 'alarmed' : 'worried', earBack: .9 * (1 - up), lx: 1, ly: .8 * (1 - up), blink: false }); // flat on her belly, head down
      else body(CAT.mouse, 'walk', mx, my, SM, { flip: true, run: .8, dist: (mx0 - mx) / SM + STOP.wr, face: 'worried', lx: 1, blink: false }); }
    // the tom over her, then thrown
    const thrown = ease(t, hitAt, hitAt + .55, E.out);
    if (t >= hitAt && thrown < 1) body(CAT.rv[0], 'flop', lerp(mx0 + 60, mx0 + 200, thrown), lerp(my0, my0 - 330, thrown) - 60 * Math.sin(thrown * Math.PI), S, { rot: thrown * 2.4, face: 'alarmed', kicking: 1 }); // flung up and away behind him
    // Tigerclaw: on his rock, then the jump down, then in front of her, facing the next attacker
    const rx0 = 1430, ry0 = 660, lIn = T.lets - .25; // from the rocks, above and left of the frame
    if (t < lIn) { /* he is still on Oakheart, off the frame */ }
    else if (t < hitAt + .05) { const u = ease(t, lIn, hitAt + .05, E.inOut); body(CAT.tiger, 'leap', lerp(rx0, sx - 20, u), lerp(ry0, sy, u) - Math.sin(u * Math.PI) * 110, ST, { face: 'fierce' }); }
    else {
      const rec = ease(t, T.slashed - .02, T.slashed + .15) * (1 - ease(t, T.slashed + .5, T.slashed + 1.1)), tx = sx - 10 * rec;
      shadowOn(tx, sy, 84);
      body(CAT.tiger, 'walk', tx, sy, ST, { dist: STOP.tg, rot: -.08 * rec, face: t > T.slashed ? 'blaze' : 'snarl', puff: .45, lx: 1, earBack: .5 * rec, blink: false });
      noseCut(tx, sy, ST, ease(t, T.slashed + .05, T.slashed + .2));
      clash(mx0 + 60, my0 - 50, hitAt, .6);
    }
    const ra = T.nose - .5;
    if (t >= ra) { const u = ease(t, ra, T.slashed, E.out), dx = lerp(sx + 330, sx + 182, u); if (u >= 1) shadowOn(dx, sy, 54); body(CAT.rv[1], u < 1 ? 'leap' : 'walk', dx, sy - Math.sin(u * Math.PI) * 60, S * .92, u < 1 ? { flip: true, face: 'fierce' } : { flip: true, dist: STOP.wr, face: 'snarl', talk: .5, lx: 1, blink: false }); }
    const [nx, ny] = noseAt(sx - 10, sy, ST, false);
    slash(nx - 4, ny, T.slashed, .32, .5, .8);
  }
  function mousefur(t) {
    if (t < T.l6 || t >= T.l7) return;
    const hitAt = T.save - .1;
    motes(t, .6);
    nameCard('MOUSEFUR', 'A YOUNG WARRIOR', 330, 1255, ease(t, T.mouse - .3, T.mouse + .1) * (1 - ease(t, T.lets - .3, T.lets)), THC);
    chip('PINNED DOWN', CX, CHIPY, T.pinned - .2, T.lets - .2, { size: 58, col: RED });
    chip('HE LETS GO TO SAVE HER', CX, CHIPY, T.lets - .05, T.nose - .35, { size: 52, col: THC });
    chip('HIS NOSE, SLASHED OPEN', CX, CHIPY, T.nose - .2, T.l7 - .05, { size: 54, col: RED });
  }
  // now watch Redtail, on the big rock's flat top: he sees what Tigerclaw won't; his order and his promise (map space)
  function redtailMap(t) {
    if (!((t >= T.l7 && t < T.mapMany) || (t >= T.afford && t < T.l9))) return;
    const [x, y] = ROCK.big, turn = t > T.retreat - .1 && t >= T.afford;
    if (t < T.mapMany) mapSpot(x, y, ease(t, T.red7 - .2, T.red7 + .2));
    shadowOn(x, y, 64);
    body(CAT.red, 'walk', x, y, SR, { flip: turn, dist: STOP.wr, face: t >= T.afford ? 'stern' : t > T.sees ? 'worried' : 'stern', talk: t >= T.afford ? talkAt(t, T.afford, T.another - .3) + talkAt(t, T.another - .05, T.chance + .5) + talkAt(t, T.retreat - .05, T.retreat + .6) : 0, lx: 1, ly: t >= T.afford ? (turn ? 0 : .2) : .2 + .25 * Math.sin(t * 1.4), tilt: Math.sin(t * 1.2) * .05, blink: false });
  }
  function redtailSees(t) {
    if (t < T.l7 || t >= T.mapMany) return;
    motes(t, .9);
    nameCard('REDTAIL', 'THUNDERCLAN’S DEPUTY', 540, 1255, ease(t, T.red7 - .2, T.red7 + .1), GOLD);
    chip('NOW WATCH REDTAIL', CX, CHIPY, T.l7 + .05, T.sees - .2, { size: 56, col: GOLD });
    chip('HE SEES WHAT TIGERCLAW WON’T', CX, CHIPY, T.sees - .1, T.mapMany - .05, { size: 48, col: GOLD });
  }
  function order(t) {
    if (t < T.afford || t >= T.l9) return;
    motes(t, .9);
    quote('“We cannot afford to lose any more warriors.”', T.afford - .05, T.another - .3, THC);
    stamp('ANOTHER CHANCE', 420, 560, T.another - .05, T.retreat - .1, { size: 76, col: GOLD, rot: -.1 });
    big('RETREAT!', T.retreat - .05, T.l9, { size: 190, col: GOLD, italic: true, rot: -.05, y: 1180 });
  }
  // Tigerclaw wants to fight on; overruled from the rock, in front of the whole patrol (map space: the patrol watches from the grass)
  function overruledMap(t) {
    if (t < T.l9 || t >= T.mapLost) return;
    const ov = ease(t, T.overruled - .1, T.overruled + .3), [rx, ry] = ROCK.big, tx = 2000, ty = 812;
    shadowOn(rx - 20, ry, 56); body(CAT.red, 'walk', rx - 20, ry, SR, { dist: STOP.wr, face: 'stern', lx: 1, ly: .35, blink: false, talk: talkAt(t, T.overruled - .2, T.overruled + .4) });
    shadowOn(tx, ty, 84); body(CAT.tiger, 'walk', tx, ty, ST, { flip: true, dist: STOP.tg, face: ov > .5 ? 'annoyed' : 'blaze', puff: .5 * (1 - ov * .5), earBack: .6 * ov, talk: talkAt(t, T.l9, T.overruled - .25), lx: 1, ly: -.35, tilt: Math.sin(t * 2.2) * .05, blink: false });
    noseCut(tx, ty, ST, 1, true);
    [[CAT.grey, 1665, 945, .26], [CAT.mouse, 1755, 960, .22], [CAT.cream, 1845, 950, .26]].forEach(([who, x, y, sc], i) => { shadowOn(x, y, 40); SK.alpha(ease(t, T.l9 + i * .1, T.l9 + .4 + i * .1), () => body(who, 'sit', x, y, sc, { face: ov > .5 ? 'alarmed' : 'neutral', lx: .7, ly: -.5, up: .3, tilt: Math.sin(t * 2.4 + i * 1.7) * .04, blink: false })); });
  }
  function overruled(t) {
    if (t < T.l9 || t >= T.mapLost) return;
    motes(t, .9);
    chip('TIGERCLAW: FIGHT ON!', CX, CHIPY, T.l9 + .05, T.overruled - .2, { size: 56, col: THC });
    stamp('OVERRULED', 470, 498, T.overruled - .05, T.mapLost, { size: 80, col: RED, rot: .08 });
    chip('IN FRONT OF THE WHOLE PATROL', CX, CHIPY, T.whole - .25, T.mapLost - .05, { size: 48, col: RED });
  }
  // outnumbered (the balance, over the map); then a house cat on his own picket fence in Twolegplace (map space)
  function weakness(t) {
    if (t < T.bar || t >= T.last) return;
    const c = g();
    if (t < T.rusty) {
      dim(.52);
      const a = ease(t, T.bar, T.bar + .35), tip = ease(t, T.bar + .2, T.bar + 1.0);
      row([['Outnumbered', CREAM]], 800, 130, ease(t, T.outnum - .2, T.outnum + .15));
      const y = 1040, bw = 900, xs = CX - bw / 2, split = lerp(.5, .24, tip);
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(8,15,21,.9)'; rr(c, xs - 20, y - 60, bw + 40, 120, 60); c.fill();
      c.fillStyle = THC; rr(c, xs, y - 40, bw * split, 80, 40); c.fill(); c.fillStyle = RVC; rr(c, xs + bw * split, y - 40, bw * (1 - split), 80, 40); c.fill(); c.restore();
      face(xs + 60, y + 150, 76, { ring: THC, who: 'tigerclaw', a, face: 'annoyed' }); face(xs + bw - 60, y + 150, 64, { ring: RVC, who: 'oakheart', a, face: 'cocky' });
      caps('THUNDERCLAN', xs + 140, y + 150, 44, { align: 'left', col: THC, wt: 700, a, ls: 4 }); caps('RIVERCLAN', xs + bw - 140, y + 150, 44, { align: 'right', col: RVC, wt: 700, a, ls: 4 });
      chip('THE ONE WEAKNESS', CX, CHIPY, T.bar + .05, T.rusty - .1, { size: 58, col: GOLD });
      return;
    }
    motes(t, .6);
    chip('…A HOUSE CAT', CX, CHIPY, T.rusty + .05, T.last - .1, { size: 60, col: '#8fc4ff' });
  }
  const FENCE = [3792, 1322];
  function rustyMap(t) {
    if (t < T.rusty || t >= T.last) return;
    const [fx, fy] = FENCE, rs = ease(t, T.rusty, T.rusty + .35);
    glow(4030, 1380, 160, 'rgba(255,180,90,.9)', .5 * rs);
    SK.alpha(rs, () => SK.at(fx, fy, 0, S * 1.05, () => R.sit({ face: 'neutral', lx: -.6, ly: -.35, perch: true, tilt: Math.sin(t * 1.5) * .04 })));
  }
  // Tigerclaw leaves last: across the grass to the trees east of the rocks; at their edge he stops and looks back over his shoulder at the
  // rocks, eyes burning, held; then he leaps into the trees (all in full, map space)
  const EDGE = [2112, 988];
  function lookBackMap(t) {
    if (t < T.last || t >= T.rem) return;
    const stopAt = T.looks - .2, leapAt = T.rem - .6;
    if (t < stopAt) {
      const u = ease(t, T.last, stopAt, E.out), x = lerp(1930, EDGE[0], u), y = lerp(880, EDGE[1], u);
      shadowOn(x, y, 80);
      body(CAT.tiger, 'walk', x, y, ST, { dist: STOP.tg - Math.hypot(EDGE[0] - 1930, EDGE[1] - 880) / ST + Math.hypot(x - 1930, y - 880) / ST, face: 'stern', lx: 1, blink: false });
      noseCut(x, y, ST, 1);
    } else if (t < leapAt) {
      const k = ease(t, stopAt, stopAt + .3);
      shadowOn(EDGE[0], EDGE[1], 80);
      body(CAT.tiger, 'walk', EDGE[0], EDGE[1], ST, { dist: STOP.tg, lookBack: k > .5, face: k > .5 ? 'blaze' : 'stern', earBack: .3 * k, puff: .25 * k, lx: 1, blink: false, tilt: -.05 * k });
    } else {
      const u = ease(t, leapAt, T.rem - .05, E.in);
      SK.alpha(1 - ramp(t, T.rem - .3, T.rem - .05), () => body(CAT.tiger, 'leap', lerp(EDGE[0], 2300, u), lerp(EDGE[1], 940, u) - Math.sin(u * Math.PI) * 70, ST, { face: 'fierce' }));
    }
  }
  function lookBack(t) {
    if (t < T.last || t >= T.rem) return;
    motes(t, .8);
    chip('TIGERCLAW LEAVES LAST', CX, CHIPY, T.last + .05, T.looks - .3, { size: 54, col: THC });
    chip('HE LOOKS BACK', CX, CHIPY, T.looks - .2, T.rem - .1, { size: 58, col: RED });
    big('FURIOUS', T.furious - .05, T.rem - .5, { size: 130, col: RED, y: 480, x: 420, italic: true, rot: -.04 });
  }
  // the payoff: the promise, chapter three, the sunrise patrol
  function promise(t) {
    if (t < T.rem || t >= T.dawn) return;
    const c = g();
    dim(.62);
    if (t < T.card3) {
      const p = E.back(ramp(t, T.rem, T.rem + .35)), gr2 = lerp(150, 215, E.inOut(ramp(t, T.rem, T.card3)));
      motes(t, .7);
      SK.alpha(p, () => face(CX + Math.sin(t * .9) * 30, 930, gr2 * p, { ring: THC, coat: 'redtail', face: 'stern', lx: .3 * Math.sin(t * 1.2), tilt: Math.sin(t * 1.1) * .08 }));
      stamp('ANOTHER CHANCE', CX, 640, T.another2 - .1, T.card3, { size: 92, col: GOLD, rot: -.08 });
      chip('REDTAIL’S PROMISE', CX, CHIPY, T.rem + .05, T.card3 - .05, { size: 58, col: GOLD });
      return;
    }
    // the chapter card, like a page of the book
    const p = E.back(ramp(t, T.card3, T.card3 + .3)) * (1 + .08 * ramp(t, T.card3, T.dawn)), rot = -.03 + .04 * Math.sin((t - T.card3) * 1.5);
    c.save(); c.translate(CX, 860); c.rotate(rot); c.scale(p, p);
    c.fillStyle = '#efe4c8'; rr(c, -330, -420, 660, 840, 14); c.fill(); c.strokeStyle = 'rgba(70,52,30,.5)'; c.lineWidth = 4; c.stroke();
    c.fillStyle = 'rgba(90,70,40,.18)'; for (let i = 0; i < 9; i++) c.fillRect(-250, 40 + i * 38, 500 - (i % 3) * 60, 10);
    c.restore();
    SK.at(CX, 860, rot, p, () => { caps('CHAPTER', 0, -250, 70, { col: '#5a3e22', wt: 700, ls: 14 }); const cc = g(); cc.save(); cc.font = '900 300px "Playfair Display"'; cc.textAlign = 'center'; cc.textBaseline = 'middle'; cc.fillStyle = '#8c2a1e'; cc.fillText('3', 0, -60); cc.restore(); });
  }
  function patrolMap(t) { // map space: at sunrise, Redtail and Tigerclaw side by side, back toward Sunningrocks; then Tigerclaw alone
    if (t < T.dawn || t >= T.next) return;
    const route = [[2400, 1380], [2250, 1220], [2100, 1080], [1950, 960], [1830, 860]];
    dashed(route, THC, ease(t, T.dawn, T.never + 1.2), 8);
    pin(P.sun[0], P.sun[1], T.near - .2, '#ffd98a', 1.4);
    const along = track([[T.dawn, route[0]], [T.never + .2, route[3]], [T.next, route[4]]], E.lin);
    const [x, y] = along(t), gone = ease(t, T.fade, T.fade + 1.2);
    // side by side, level: Redtail on the left, Tigerclaw on the right, so each name sits under its own face
    if (gone > 0) { // his place beside Tigerclaw, empty: a cold light where his warm one was, and the faint print of where he stood
      const ga = gone * (1 - ramp(t, T.next - .5, T.next)), c = g();
      glow(x - 130, y + 14, 120, 'rgba(160,185,220,.95)', .55 * ga);
      c.save(); c.globalAlpha *= .5 * ga; c.fillStyle = 'rgba(20,30,45,.9)'; c.beginPath(); c.ellipse(x - 130, y + 52, 46, 9, 0, 0, TAU); c.fill(); c.restore();
    }
    face(x - 130, y - Math.abs(Math.sin(t * 7)) * 6, 50, { ring: THC, coat: 'redtail', face: gone > .2 ? 'sad' : 'neutral', lx: -.5, a: 1 - gone, mark: 1, tag: 'REDTAIL' });
    face(x + 130, y - Math.abs(Math.sin(t * 7 + 1.4)) * 6, 68, { ring: THC, who: 'tigerclaw', face: 'stern', lx: -.5, mark: 1, tag: 'TIGERCLAW' });
  }
  function patrolFront(t) {
    if (t < T.dawn || t >= T.next) return;
    const c = g(), sun = ease(t, T.dawn, T.dawn + .8);
    glow(980, 420, 420, 'rgba(255,190,120,.95)', .5 * sun);
    c.save(); c.globalAlpha = sun; c.fillStyle = '#ffd89a'; c.beginPath(); c.arc(980, 470 - 40 * sun, 70, Math.PI, TAU); c.fill(); c.restore();
    chip('SUNRISE · A PATROL', CX, CHIPY, T.dawn + .05, T.near - .2, { size: 56, col: AMBER });
    chip('BACK NEAR SUNNINGROCKS', CX, CHIPY, T.near - .1, T.side - .4, { size: 52, col: AMBER });
    chip('TIGERCLAW AT HIS SIDE', CX, CHIPY, T.side - .3, T.never - .1, { size: 54, col: GOLD });
    big('NEVER COMES HOME', T.home - .2, T.next, { size: 116, col: CREAM, y: 570 }); // held through the pause after the line
  }
  // next: the same night, a prophecy only two cats ever heard; then the ask
  function outro(t) {
    if (t < T.next) return;
    const c = g(), S0 = T.sub - .25;
    dim(.6);
    if (t < S0) {
      for (let i = 0; i < 60; i++) { const x = rnd(i + 200) * W, y = 420 + rnd(i + 300) * 700, tw = .35 + .65 * Math.abs(Math.sin(t * (1 + rnd(i) * 2.4) + i)); c.save(); c.globalAlpha = tw * .8; c.fillStyle = '#f4f8ff'; c.beginPath(); c.arc(x, y, 1.6 + rnd(i + 5) * 2.6, 0, TAU); c.fill(); c.restore(); }
      caps('NEXT', CX, 470, 60, { col: AMBER, ls: 12, wt: 700 });
      const ln = (str, y, col, t0) => { const p = E.out(ramp(t, t0, t0 + .25)); if (p <= 0) return; c.save(); c.globalAlpha = p; c.translate(CX, y + (1 - p) * 40); c.font = '900 96px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 30; c.fillStyle = col; c.fillText(str, 0, 0); c.restore(); };
      ln('A prophecy only', 600, CREAM, T.prophecy - .3); ln('two cats heard', 720, GOLD, T.two - .2);
      const u = ramp(t, T.prophecy - .2, T.prophecy + 1.2); if (u > 0 && u < 1) { const x = lerp(1120, -60, u), y = lerp(860, 1020, u); c.save(); c.globalAlpha = 1 - u * .5; const gr = c.createLinearGradient(x, y, x + 360, y - 60); gr.addColorStop(0, 'rgba(255,250,230,1)'); gr.addColorStop(1, 'rgba(255,250,230,0)'); c.strokeStyle = gr; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 360, y - 60); c.stroke(); c.restore(); glow(x, y, 90, 'rgba(255,240,200,.95)', .8); }
      SK.alpha(ease(t, T.two - .3, T.two + .1), () => { face(380, 1130, 84, { ring: THC, who: 'bluestar', face: 'worried', ly: -.9, lx: .3 }); face(700, 1130, 84, { ring: THC, who: 'spottedleaf', face: 'neutral', ly: -.9, lx: -.3 }); });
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
    SK.at(CX, cy + 220, 0, bs, () => caps(done ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 3, done ? 50 : 58, { col: '#fff', wt: 700, ls: 5 }));
  }

  /* ---------------------------------------------------------------- the strap on top, and the battle's balance under it */
  function strap(t) {
    const a = ease(t, T.four - .02, T.four + .28, E.out) * (1 - ease(t, T.next - .2, T.next + .1)); if (a <= 0) return;
    const c = g(), y = STRAPY - (1 - a) * 30;
    c.save(); c.globalAlpha = a; shade(0, 320, .8); c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, CX - 482, y - 50, 964, 100, 16); c.fill(); c.fillStyle = AMBER; c.fillRect(CX - 482, y - 50, 9, 100); c.restore();
    caps('THE FIRST BATTLE HIDES A MURDER', CX + 4, y + 2, 46, { a, col: '#fff7e6', wt: 700, ls: 4 });
  }
  // ThunderClan against RiverClan: even when they meet, tipping to RiverClan as the swimmers climb out, all blue when the rocks are lost
  function balance(t) {
    const a = ease(t, T.night - .2, T.night + .3) * (1 - ease(t, T.bar - .3, T.bar)); if (a <= 0) return;
    const sw = ease(t, T.more, T.chargeAt + 1.0) * .22 + ease(t, T.mapMany - .3, T.many + .4) * .08 + ease(t, T.mapLost, T.lost + .2) * .2, split = .5 - sw;
    const c = g(), y = BARY, bw = 620, xs = CX - bw / 2;
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(6,13,18,.88)'; rr(c, xs - 150, y - 30, bw + 300, 60, 30); c.fill();
    c.fillStyle = THC; rr(c, xs, y - 14, bw * split, 28, 14); c.fill(); c.fillStyle = RVC; rr(c, xs + bw * split, y - 14, bw * (1 - split), 28, 14); c.fill();
    c.fillStyle = '#fff'; c.fillRect(xs + bw * split - 3, y - 20, 6, 40); c.restore();
    caps('THUNDER', xs - 20, y + 1, 30, { align: 'right', col: THC, wt: 700, a, ls: 2 }); caps('RIVER', xs + bw + 20, y + 1, 30, { align: 'left', col: RVC, wt: 700, a, ls: 2 });
  }

  function overlay(t) {
    hook(t); clans(t); rocksDayFront(t);
    mapFront(t); fight(t); pinScene(t); charge(t); mousefur(t); redtailSees(t); order(t); overruled(t); weakness(t); lookBack(t); promise(t); patrolFront(t); outro(t);
    strap(t); balance(t);
    for (const tc of [T.four, T.l2, T.night, T.fight, T.l4, T.headsAt, T.why, T.chargeAt, T.l6, T.save - .1, T.slashed, T.l7, T.mapMany, T.afford, T.another - .05, T.l9, T.overruled - .05, T.mapLost, T.bar, T.rusty, T.last, T.looks - .2, T.rem, T.card3, T.dawn, T.never, T.next, T.sub - .25]) flash(tc);
  }

  SK.film({
    duration: DUR, camera, speedLines: false, fadeOut: .5, overlay,
    draw(t) { SK.image('map', MW / 2, MH / 2, MW, MH); grade(t); moonBehind(t); clansMap(t); rocksDay(t); battleMap(t); hookMap(t); pinMap(t); chargeMap(t); mousefurMap(t); redtailMap(t); overruledMap(t); rustyMap(t); lookBackMap(t); patrolMap(t); },
  });
})();
