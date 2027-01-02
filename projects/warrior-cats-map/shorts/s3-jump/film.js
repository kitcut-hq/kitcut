/* Warriors: Into the Wild, told by the map -- the map films as vertical Shorts, Short 3 (1080 x 1920, 30 fps).
   "The attack that saved Rusty's life": place 2 (Twolegplace), chapters 1 and 2, with the payoff from chapter 6.

   Frame 0 is the ambush, held: Graypaw in mid-leap at Rusty's back, and the claim in very large type. Then the
   wide film's beats, told again for the tall frame: the fence between the warm house and the forest (and, on the
   map, the border it runs along), the pull of the woods, Smudge and his wildcats, the jump, the bell and the
   mouse, and the open loop: a red bushy tail with a white tip slipping through the ferns, which Rusty creeps
   after. The ambush, the run, the turn (Rusty's first test ticks), Graypaw grinning, the thief (on the map),
   the watchers in the ferns -- where a third pair of eyes glows for two seconds and nobody mentions it. Then
   chapter 6: the fox across the stream, what Graypaw says, and the ambush held again with the fox ahead of him.

   The illustrated territory map (images/map.jpg, 4417 x 2475) is always there, travelling; the series' own
   full-body cats act large in front of it. One narrator; the captions module burns his words in (its band is
   about y 1330-1530). Every cue hangs on a spoken word (T below); every frame is a pure function of t.
   Nothing to read sits in the bottom fifth or in the right strip of the lower half. */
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
  const R = SK.cast.rusty, G = SK.cast.graypaw, BL = SK.cast.bluestar, LH = SK.cast.lionheart, SM = SK.cast.smudge, WR = SK.cast.warrior;
  Object.assign(WR.COATS, {
    wild: { fur: '#2c2a30', furLt: '#3c3940', shade: '#1c1a1f', shadeDk: '#0c0b0e', cream: '#4a4650', stripe: '#141216', earIn: '#7a4a52', eye: '#ff5a3a', eyeDk: '#b02a14', nose: '#141216', brow: '#08070a' },
  });
  const CHIPY = 372, GOLD = '#f1c24b', BLUE = '#3f72b5', CREAM = '#fff3e2', AMBER = '#ffb347', TH = '#ffab45', GREEN = '#bff0b0', FOXR = '#d4561f';
  const FENCE = 1196, FY = 1236;

  /* ---------------------------------------------------------------- the clock, on the narrator's words */
  const L = (i) => SK.line(i) || { start: 0, end: 0 };
  const w = (li, word, n = 0) => SK.w(li, word, L(li).start, 's', n);
  const T = {
    ambushed: w(0, 'ambushed'), forest0: w(0, 'forest'), probably: w(0, 'probably'), saved: w(0, 'saved'), life: w(0, 'life'),
    l1: L(1).start, bed: w(1, 'bed'), bowl: w(1, 'bowl'), never: w(1, 'never'), but1: w(1, 'but'), edge: w(1, 'edge'), every: w(1, 'every'), dreams: w(1, 'dreams'), woods1: w(1, 'woods'),
    why1: L(2).start, jumpQ: w(2, 'jump'), pushing: w(2, 'pushing'), out2: w(2, 'out'), pulling: w(2, 'pulling'), in2: w(2, 'in'),
    smudge: w(3, 'smudge'), none: w(3, 'none'), woods3: w(3, 'woods'), wildcats: w(3, 'wildcats'),
    jumps: w(4, 'jumps'), finds: w(4, 'finds'), mouse: w(4, 'mouse'), holds: w(4, 'holds'), bell: w(4, 'bell'), scares: w(4, 'scares'),
    l5: L(5).start, stranger: w(5, 'stranger'), red: w(5, 'red'), tip: w(5, 'tip'), slipping: w(5, 'slipping'), notCat: w(5, 'cat'), notDog: w(5, 'dog'), creeps: w(5, 'creeps'),
    remember: L(6).start, l6end: L(6).end,
    hits: w(7, 'hits'), claws: w(7, 'claws'), teeth: w(7, 'teeth'), wriggles: w(7, 'wriggles'), runs: w(7, 'runs'),
    kitty: w(8, 'kittypet'), rusty8: w(8, 'rusty'), turns: w(8, 'turns'), fights: w(8, 'fights'),
    tumbles: w(9, 'tumbles'), sits: w(9, 'sits'), grinning: w(9, 'grinning'), graypaw: w(9, 'graypaw'), apprentice: w(9, 'apprentice'), first9: w(9, 'first'), clan9: w(9, 'clan'), stranger9: w(9, 'stranger'), thief: w(9, 'thief'),
    alone: w(10, 'alone'), bluestar: w(10, 'bluestar'), lionheart: w(10, 'lionheart'), watching: w(10, 'watching'), test: w(10, 'test'), both: w(10, 'both'),
    now: L(11).start, red11: w(11, 'red'), chapter: w(11, 'chapter'), sees: w(11, 'sees'), fox11: w(11, 'fox'), says: w(11, 'says'), following: w(11, 'following'), met: w(11, 'met'),
    answer: L(12).start, more: w(12, 'more'), foxes: w(12, 'foxes'), kits: w(12, 'kits'), glad: w(12, 'glad'), catch: w(12, 'catch'),
    payoff: L(13).start, stopped: w(13, 'stopped'), only: w(13, 'only'), alive: w(13, 'alive'),
    next: L(14).start, leader: w(14, 'leader'), sub: w(14, 'subscribe'), end: L(14).end,
  };
  T.hit = T.fights + .13; T.l12end = L(12).end; T.third = T.lionheart + .35; T.thirdEnd = L(10).end + .3; // the third pair of eyes in the ferns: on for about two seconds, and never named
  const DUR = T.end + 1.5;
  const FIGHT = T.rusty8 - .25; // the run ends and the fight begins (no cut)
  // scene boundaries (a cut on each)
  const S = {
    house: T.l1, bowl: T.bowl - .35, border: T.but1 - .1, dream: T.every - .15, pull: T.why1, push: T.pushing - .45, tug: T.pulling - .45, smudge: T.smudge - .3, eyes: T.woods3 - .35, jump: T.jumps - .15, mouse: T.finds - .1,
    tail: T.l5 - .05, ambush: T.hits - .5, run: T.wriggles, thief: T.clan9 - .25, watch: T.alone - .25,
    recall: T.now - .05, card: T.chapter - .2, stream: T.sees - .15, payoff: T.payoff - .1, next: T.next - .1,
  };

  /* ---------------------------------------------------------------- places on the map (map pixels) */
  const POST = [3655, 1338], CROUCH = [3538, 1410], POND = [3735, 925];
  const BORDER = [[3668, 1090], [3650, 1200], [3655, 1338], [3684, 1440], [3700, 1560], [3704, 1700]];

  /* ---------------------------------------------------------------- the map behind, always travelling */
  const cz = (x, y, z) => {
    const hw = (W / 2 + 14) / z, hh = (H / 2 + 12) / z;
    return [clamp((x - hw) / (MW - 2 * hw)) * (MW - 2 * hw) + hw, clamp((y - hh) / (MH - 2 * hh)) * (MH - 2 * hh) + hh, z];
  };
  const K = (t, x, y, z, e) => [t, cz(x, y, Math.max(z, .8)), e];
  const camera = SK.camera([
    K(0, 3480, 1410, 2.2), K(S.house - .02, 3470, 1415, 2.45, E.lin),                        // the ambush, held
    K(S.house, 3990, 1340, 2.2), K(S.bowl - .02, 4000, 1345, 2.35, E.lin),                   // in the house: his bed
    K(S.bowl, 3960, 1360, 2.3), K(S.border - .02, 3950, 1362, 2.45, E.lin),                  // his bowl
    K(S.border, 3660, 1120, 1.0), K(S.dream - .02, 3690, 1500, 1.08, E.lin),                 // the border, south along the gardens
    K(S.dream, 3320, 1470, 2.5), K(S.pull - .02, 3260, 1500, 3.0, E.lin),                   // the woods he dreams of, pushed in
    K(S.pull, 3640, 1340, 1.8), K(S.push - .02, 3650, 1340, 1.9, E.lin),                    // his fence
    K(S.push, 3770, 1340, 1.9), K(S.tug - .02, 3790, 1340, 2.0, E.lin),                     // swing to the house
    K(S.tug, 3530, 1360, 1.9), K(S.smudge - .02, 3480, 1370, 2.1, E.lin),                   // swing to the woods
    K(S.smudge, 3700, 1430, 1.7), K(S.eyes - .02, 3690, 1440, 1.85, E.lin),                 // Smudge's garden
    K(S.eyes, 3450, 1400, 2.0), K(S.jump - .02, 3420, 1410, 2.3, E.lin),                    // the woods, full of eyes
    K(S.jump, 3590, 1380, 1.9), K(S.mouse - .02, 3570, 1390, 2.0, E.lin),                    // into the woods
    K(S.mouse, 3530, 1405, 2.1), K(S.tail - .02, 3510, 1412, 2.3, E.lin),
    K(S.tail, 3500, 1410, 2.15), K(S.ambush - .02, 3450, 1418, 2.45, E.lin),                 // after the tail, west
    K(S.ambush, 3470, 1415, 2.3), K(S.run - .02, 3455, 1418, 2.5, E.lin),
    K(S.run, 3450, 1418, 2.3), K(FIGHT, 3330, 1425, 2.35, E.lin),                           // the run
    K(S.thief - .02, 3355, 1418, 2.55, E.lin),                                               // the fight
    K(S.thief, 3260, 1400, .95), K(T.thief - .1, 3430, 1410, 1.35, E.inOut), K(S.watch - .02, 3470, 1410, 1.45, E.lin), // ThunderClan's hunting ground
    K(S.watch, 3440, 1420, 1.85), K(S.recall - .02, 3430, 1400, 2.1, E.lin),                // the ferns
    K(S.recall, 3470, 1416, 2.3), K(S.stream - .02, 3460, 1412, 2.45, E.lin),
    K(S.stream, 1330, 1600, 2.0), K(T.foxes - .4, 1322, 1596, 2.12, E.lin), K(T.foxes + .5, 1300, 1575, 2.35, E.inOut), K(S.payoff - .02, 1296, 1572, 2.4, E.lin), // chapter 6: the river below the Falls, by day; the push toward the fox
    K(S.payoff, 3480, 1410, 2.2), K(S.next - .02, 3470, 1415, 2.5, E.lin),                  // the ambush, again
    K(S.next, 2420, 1440, 1.1), K(DUR, 2400, 1420, 1.3, E.lin),                              // the camp
  ], [{ t: T.bell + .02, w: .2, amp: 9 }, { t: T.hits + .02, w: .26, amp: 16 }, { t: T.hit + .02, w: .24, amp: 15 }, { t: T.hit + .37, w: .2, amp: 8 }, { t: T.thief + .02, w: .2, amp: 9 }, { t: T.kits + .02, w: .2, amp: 8 }]);

  const dayAt = (t) => ease(t, S.stream, S.stream + .3) * (1 - ease(t, S.payoff - .2, S.payoff));
  function grade(t) { // night over the map; chapter 6 by day
    const c = g(), v = SK.view, cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2, r = (v.y1 - v.y0) * .62, d = dayAt(t);
    const mid = [lerp(176, 252, d), lerp(196, 240, d), lerp(236, 214, d)], edge = [lerp(48, 170, d), lerp(66, 140, d), lerp(126, 96, d)];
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
    const c = g(), k = E.out(ramp(t, t0, t0 + .16)), p = k * (1 - ramp(t, t1 - .25, t1)), s = 1.6 - .6 * k + (t - t0) * .05, size = o.size ?? 230;
    c.save(); c.translate(o.x ?? CX, o.y ?? H * .36); c.rotate(o.rot ?? 0); c.scale(s, s); c.globalAlpha = p;
    c.font = `${o.italic ? 'italic ' : ''}900 ${size}px "Playfair Display"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 44; c.lineWidth = 18; c.strokeStyle = 'rgba(6,10,14,.92)'; c.strokeText(str, 0, 0);
    c.shadowBlur = 0; c.fillStyle = o.col ?? CREAM; c.fillText(str, 0, 0);
    c.restore();
  }
  // a name tag beside a cat: the name, and under it what the cat is
  function tag(name, role, x, y, a, col = TH) {
    if (a <= 0) return; const c = g();
    c.save(); c.font = '700 50px "Oswald"'; const w1 = c.measureText(name).width + 50 * .12 * name.length; c.font = '600 44px "Oswald"'; const w2 = role ? c.measureText(role).width + 44 * .08 * role.length : 0; c.restore();
    const bw = Math.max(w1, w2) + 60, bh = role ? 132 : 76, dy = (1 - a) * 20;
    c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, x - bw / 2, y - 38 + dy, bw, bh, 14); c.fill(); c.fillStyle = col; c.fillRect(x - bw / 2 + 14, y - 38 + dy, bw - 28, 6); c.restore();
    caps(name, x, y + dy, 50, { a, col: '#fff7e6', wt: 700, ls: 6 });
    if (role) caps(role, x, y + 58 + dy, 44, { a, col, wt: 600, ls: 3.5 });
  }
  function hand(str, x, y, size, a, col = CREAM, rot = 0) { // hand lettering (Caveat), over a picture
    if (a <= 0) return; const c = g();
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.font = `700 ${size}px "Caveat"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = size * .16; c.strokeStyle = 'rgba(6,10,14,.9)'; c.strokeText(str, 0, 0); c.fillStyle = col; c.fillText(str, 0, 0); c.restore();
  }
  const dim = (a, rgb = '5,10,14') => { if (a <= 0) return; const c = g(); c.fillStyle = `rgba(${rgb},${a})`; c.fillRect(0, 0, W, H); };
  function shade(y0, y1, a, up) {
    const c = g(), gr = c.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(up ? 1 : 0, `rgba(4,9,13,${a})`); gr.addColorStop(up ? 0 : 1, 'rgba(4,9,13,0)'); c.fillStyle = gr; c.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
  }
  const flash = (tc, col = '255,236,200', d = .07) => { const k = Math.abs(SK.T - tc); if (k < d) { const c = g(); c.fillStyle = `rgba(${col},${(1 - k / d) * .5})`; c.fillRect(0, 0, W, H); } };
  const zoomAt = (px, py, z, fn) => { const c = g(); c.save(); c.translate(px, py); c.scale(z, z); c.translate(-px, -py); fn(); c.restore(); };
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
  function floor(x, y, rx, col, a = 1) {
    const c = g(); c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(x, y + 8, rx, rx * .13, 0, 0, TAU); c.fill(); c.restore();
    glow(x, y - rx * .35, rx * 1.5, col, .5 * a);
  }
  /** his collar in the side view, in the pose's own units (inside the same SK.at as the pose): a band round his neck and
   *  the bell at his throat (the collar video's; tried on why-collar/collar-test.js). cr: how low he crouches */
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
  // Rusty in side view with his collar round his neck; dir -1 faces him left (into the forest); every paw on the ground (dist)
  function rustySide(x, y, s, o, dir = 1, swing = 0, bare = false) {
    SK.at(x, y, o.rot ?? 0, [s * dir, s], () => { noCollar(() => R.walk(Object.assign({ dist: 875, lx: 1, blink: false }, o))); if (!bare) sideCollar(o.crouch ?? 0, swing, o.noBell); });
  }
  function rustyLeap(x, y, s, dir, rot, swing) {
    SK.at(x, y, rot * dir, [s * dir, s], () => { noCollar(() => R.leap({})); SK.at(0, 0, -.16, 1, () => sideCollar(0, swing)); });
  }

  /* ---------------------------------------------------------------- the fox (drawn here: nothing in the series' cast is one) */
  const FOX = { fur: '#c2381a', furLt: '#dc5a2c', shade: '#82240e', white: '#f7efe4', black: '#231510', ink: '#24140e', eye: '#f2b233' };
  /** the fox's tail: big, bushy, red, a white tip. Origin at its root, it streams back to the left (len units long);
   *  k 0..1 how much of it shows from the root out (a tail slipping out of the ferns), sway its wave */
  function foxTail(x, y, s, rot, sway, o = {}) {
    const c = g(), t = SK.T, len = o.len ?? 430, n = 28, top = [], bot = [];
    const P = (u) => [-len * u, -70 * Math.sin(Math.PI * u * .9) + 40 * u * u + Math.sin(t * 3.2 - u * 4) * sway * 26 * u];
    const Wd = (u) => (40 + 96 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.12)), .7)) * (u > .93 ? Math.sqrt(Math.max(0, 1 - (u - .93) / .07)) : 1);
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = P(u), q = P(Math.min(1, u + .01)), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, fl = 1 + .09 * Math.sin(u * 46 + 1.3) + .05 * Math.sin(u * 91);
      top.push([p[0] + nx * Wd(u) / 2 * fl, p[1] + ny * Wd(u) / 2 * fl]); bot.push([p[0] - nx * Wd(u) / 2 * (2 - fl), p[1] - ny * Wd(u) / 2 * (2 - fl)]);
    }
    const shape = () => { c.beginPath(); c.moveTo(top[0][0], top[0][1]); for (const p of top) c.lineTo(p[0], p[1]); for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath(); };
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * (o.dir ?? 1), s); c.globalAlpha *= o.a ?? 1;
    if (o.reveal !== undefined) { c.beginPath(); c.rect(-len * o.reveal - 80, -400, len * o.reveal + 200, 800); c.clip(); }
    shape(); c.fillStyle = FOX.fur; c.fill();
    c.save(); shape(); c.clip();
    const tipX = P(.74)[0];
    c.fillStyle = FOX.shade; c.beginPath(); for (let i = 0; i <= n; i++) { const p = P(i / n); c.lineTo(p[0], p[1] + Wd(i / n) * .18); } for (let i = n; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1] + 30); c.closePath(); c.fill();
    c.fillStyle = FOX.furLt; c.beginPath(); for (let i = 0; i <= n; i++) { const p = P(i / n); c.lineTo(p[0], p[1] - Wd(i / n) * .18); } for (let i = n; i >= 0; i--) c.lineTo(top[i][0], top[i][1] - 30); c.closePath(); c.fill();
    const gw = c.createLinearGradient(tipX + 40, 0, tipX - 30, 0); gw.addColorStop(0, 'rgba(247,239,228,0)'); gw.addColorStop(1, FOX.white); c.fillStyle = gw; c.fillRect(-len - 100, -400, tipX + 40 + len + 100, 800);
    c.strokeStyle = 'rgba(120,40,12,.5)'; c.lineWidth = 3.5; c.lineCap = 'round';
    for (let i = 2; i < n - 2; i += 1) { const u = i / n, p = P(u); if (p[0] < tipX - 20) continue; for (const sd of [-.28, 0, .28]) { c.beginPath(); c.moveTo(p[0] + 6, p[1] + sd * Wd(u)); c.lineTo(p[0] - 18, p[1] + sd * Wd(u) + 5); c.stroke(); } }
    c.restore();
    shape(); c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = FOX.ink; c.stroke();
    c.restore();
  }
  /** a fox in side view, facing right: low red body, black legs, white chest and jaw, a long narrow snout, tall black-tipped ears.
   *  Origin on the ground under its middle (about 560 long with the tail). o: snarl 0..1 (lips back, fangs), look (-1..1 the eye), crouch 0..1 */
  function fox(x, y, s, o = {}) {
    const c = g(), t = SK.T, cr = o.crouch ?? 0, sn = o.snarl ?? 0, inkW = 5.5;
    c.save(); c.translate(x, y); c.scale(s * (o.dir ?? 1), s); c.globalAlpha *= o.a ?? 1; c.lineJoin = 'round'; c.lineCap = 'round';
    const bob = Math.sin(t * 2.2) * 3, by = -118 + 34 * cr + bob;
    const leg = (x0, x1, yTop, far) => { c.strokeStyle = FOX.ink; c.lineWidth = 30; c.beginPath(); c.moveTo(x0, yTop); c.lineTo(x1, -6); c.stroke(); c.strokeStyle = far ? '#2e1c14' : FOX.black; c.lineWidth = 21; c.stroke(); c.strokeStyle = far ? '#8a3212' : FOX.fur; c.lineWidth = 21; c.beginPath(); c.moveTo(x0, yTop); c.lineTo(lerp(x0, x1, .45), lerp(yTop, -6, .45)); c.stroke(); c.fillStyle = FOX.black; c.beginPath(); c.ellipse(x1 + 8, -4, 18, 9, 0, 0, TAU); c.fill(); };
    leg(-150, -168 - 10 * cr, by + 20, true); leg(104, 96, by + 18, true);          // the far legs
    foxTail(-178, by - 6, 1, .15 - .2 * cr, .6, { len: 330 });
    // the body
    c.beginPath(); c.moveTo(150, by - 58); c.bezierCurveTo(40, by - 86, -120, by - 82, -200, by - 40); c.bezierCurveTo(-222, by, -190, by + 40, -140, by + 44); c.bezierCurveTo(-60, by + 56, 60, by + 52, 130, by + 40); c.bezierCurveTo(170, by + 20, 178, by - 30, 150, by - 58); c.closePath();
    c.fillStyle = FOX.fur; c.fill();
    c.save(); c.clip(); c.fillStyle = FOX.furLt; c.beginPath(); c.ellipse(-30, by - 76, 200, 34, 0, 0, TAU); c.fill(); c.fillStyle = FOX.white; c.beginPath(); c.ellipse(150, by + 10, 60, 60, 0, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = FOX.ink; c.lineWidth = inkW; c.beginPath(); c.moveTo(150, by - 58); c.bezierCurveTo(40, by - 86, -120, by - 82, -200, by - 40); c.bezierCurveTo(-222, by, -190, by + 40, -140, by + 44); c.bezierCurveTo(-60, by + 56, 60, by + 52, 130, by + 40); c.bezierCurveTo(170, by + 20, 178, by - 30, 150, by - 58); c.stroke();
    leg(-128, -140 - 10 * cr, by + 26, false); leg(126, 124, by + 22, false);      // the near legs
    // the head: neck up and forward, a long narrow snout
    const lift = o.lift ?? 0, hx = 196 + 10 * lift, hy = by - 96 + 40 * cr - 46 * lift;
    c.fillStyle = FOX.fur; c.beginPath(); c.moveTo(108, by - 50); c.quadraticCurveTo(150, hy + 10, hx - 20, hy - 18); c.lineTo(hx + 20, hy + 40); c.quadraticCurveTo(170, by + 10, 150, by + 20); c.closePath(); c.fill();
    const ear = (ex, ey, far) => { c.fillStyle = far ? '#8a3212' : FOX.fur; c.beginPath(); c.moveTo(ex - 26, ey + 6); c.lineTo(ex - 6, ey - 92); c.lineTo(ex + 30, ey + 2); c.closePath(); c.fill(); c.strokeStyle = FOX.ink; c.lineWidth = inkW; c.stroke(); c.fillStyle = FOX.black; c.beginPath(); c.moveTo(ex - 15, ey - 46); c.lineTo(ex - 6, ey - 92); c.lineTo(ex + 11, ey - 44); c.closePath(); c.fill(); if (!far) { c.fillStyle = '#f0d2bd'; c.beginPath(); c.moveTo(ex - 14, ey + 2); c.lineTo(ex - 5, ey - 50); c.lineTo(ex + 16, ey); c.closePath(); c.fill(); } };
    ear(hx - 6, hy - 40, true);
    // skull and snout
    const jaw = sn * .32;
    c.save(); c.translate(hx, hy); c.rotate(-.16 * lift);
    const head = () => { c.beginPath(); c.moveTo(-46, -30); c.bezierCurveTo(-30, -62, 30, -64, 54, -38); c.lineTo(150, -8); c.quadraticCurveTo(162, -2, 154, 8); c.lineTo(70, 20); c.bezierCurveTo(40, 44, -20, 50, -48, 24); c.quadraticCurveTo(-62, 0, -46, -30); c.closePath(); };
    head(); c.fillStyle = FOX.fur; c.fill();
    c.save(); head(); c.clip(); c.fillStyle = FOX.white; c.beginPath(); c.moveTo(-50, 8); c.quadraticCurveTo(40, 0, 156, 2); c.lineTo(156, 60); c.lineTo(-60, 60); c.closePath(); c.fill(); c.restore();
    head(); c.strokeStyle = FOX.ink; c.lineWidth = inkW; c.stroke();
    if (jaw > 0) { // the mouth open: lips back, fangs
      c.save(); c.rotate(jaw); c.fillStyle = FOX.white; c.beginPath(); c.moveTo(0, 20); c.lineTo(128, 12); c.quadraticCurveTo(134, 20, 124, 28); c.lineTo(10, 40); c.closePath(); c.fill(); c.strokeStyle = FOX.ink; c.lineWidth = inkW; c.stroke(); c.restore();
      c.fillStyle = '#5a1418'; c.beginPath(); c.moveTo(20, 18); c.lineTo(134, 6); c.lineTo(Math.cos(jaw) * 124 - Math.sin(jaw) * 24, Math.sin(jaw) * 124 + Math.cos(jaw) * 24); c.lineTo(Math.cos(jaw) * 14 - Math.sin(jaw) * 36, Math.sin(jaw) * 14 + Math.cos(jaw) * 36); c.closePath(); c.fill();
      c.fillStyle = '#fffdf6'; for (const fx of [104, 66]) { c.beginPath(); c.moveTo(fx, 12); c.lineTo(fx + 6, 34 * sn); c.lineTo(fx + 12, 11); c.closePath(); c.fill(); }
    }
    c.fillStyle = FOX.black; c.beginPath(); c.ellipse(152, 0, 13, 10, .2, 0, TAU); c.fill();
    // the eye: narrow, amber, a slit
    const ey = -22, ex = 18, lk = o.look ?? 1;
    c.fillStyle = FOX.eye; c.beginPath(); c.moveTo(ex - 20, ey + 2); c.quadraticCurveTo(ex, ey - 14, ex + 24, ey - 6); c.quadraticCurveTo(ex + 4, ey + 10, ex - 20, ey + 2); c.closePath(); c.fill();
    c.fillStyle = FOX.black; c.beginPath(); c.ellipse(ex + 3 + 5 * lk, ey - 2, 3.2, 8, .3, 0, TAU); c.fill();
    c.strokeStyle = FOX.ink; c.lineWidth = 4; c.beginPath(); c.moveTo(ex - 26, ey + 4); c.quadraticCurveTo(ex, ey - 16, ex + 30, ey - 8); c.stroke();
    if (o.glowEye) glow(ex, ey, 60, 'rgba(255,200,60,.95)', o.glowEye);
    c.strokeStyle = 'rgba(36,20,14,.55)'; c.lineWidth = 2.5; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(122, 10 + k * 3); c.lineTo(176, 4 + k * 12); c.stroke(); }
    c.restore();
    ear(hx + 14, hy - 44, false);
    c.restore();
  }

  /* ---------------------------------------------------------------- the sets (screen space, over the map) */
  function fence(y) { // his garden fence, seen from the forest: the rail at y, the boards hanging below it
    const c = g(); c.save();
    for (let i = -1; i < 9; i++) { const x = i * 150 + 40; c.fillStyle = i % 2 ? '#6b4a2f' : '#75522f'; c.fillRect(x, y + 6, 120, 700); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x + 108, y + 6, 12, 700); c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x + 60, y - 30); c.lineTo(x + 120, y + 6); c.closePath(); c.fillStyle = i % 2 ? '#6b4a2f' : '#75522f'; c.fill(); }
    c.fillStyle = '#8a6238'; c.fillRect(0, y - 2, W, 30); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, y - 2, W, 5); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, y + 22, W, 6);
    c.restore();
  }
  function house(x, y, s, a, lit = 1) { // home: a small house with a lit window
    if (a <= 0) return; const c = g(); c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    glow(0, 10, 150, 'rgba(255,170,70,.9)', .5 * lit);
    c.fillStyle = '#d9c2a0'; c.fillRect(-58, -20, 116, 84);
    c.fillStyle = '#8c3f2c'; c.beginPath(); c.moveTo(-76, -18); c.lineTo(0, -82); c.lineTo(76, -18); c.closePath(); c.fill();
    c.fillStyle = lit > .3 ? '#ffd27a' : '#4a5260'; c.fillRect(-36, 2, 30, 30); c.fillStyle = '#6a4630'; c.fillRect(12, 14, 26, 50);
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-21, 2); c.lineTo(-21, 32); c.moveTo(-36, 17); c.lineTo(-6, 17); c.stroke();
    c.restore();
  }
  function stars(a, y1 = H * .42) { const c = g(), t = SK.T; if (a <= 0) return; for (let i = 0; i < 70; i++) { const x = rnd(i + 200) * W, y = rnd(i + 300) * y1, tw = .35 + .65 * Math.abs(Math.sin(t * (1 + rnd(i) * 2.4) + i)); c.save(); c.globalAlpha = Math.min(1, a * tw * (1 - y / (y1 * 1.1)) * .8); c.fillStyle = '#f4f8ff'; c.shadowColor = '#cfe3ff'; c.shadowBlur = 10; c.beginPath(); c.arc(x, y, 1.6 + rnd(i + 5) * 2.4, 0, TAU); c.fill(); c.restore(); } }
  function trunk(x, w0, col, lean = 0) { const c = g(); c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(x - w0 / 2 + lean, -20); c.lineTo(x + w0 / 2 + lean, -20); c.lineTo(x + w0 * .62, FY + 60); c.lineTo(x - w0 * .62, FY + 60); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x - w0 * .3, 0, w0 * .12, FY); c.restore(); }
  function fern(x, y, s, rot, sway, col = '#1f3d27') { // a fern frond from (x, y), curving up and over
    const c = g(); c.save(); c.translate(x, y); c.rotate(rot + sway); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(20, -160, 110, -230); c.stroke();
    for (let i = 1; i < 11; i++) { const u = i / 11, px = 2 * (1 - u) * u * 20 + u * u * 110, py = 2 * (1 - u) * u * -160 + u * u * -230, L0 = 70 * (1 - u * .8);
      for (const sd of [-1, 1]) { c.save(); c.translate(px, py); c.rotate(-.9 + u * .6 + sd * 1.1); c.beginPath(); c.ellipse(L0 / 2, 0, L0 / 2, 9 * (1 - u * .5), 0, 0, TAU); c.fill(); c.restore(); } }
    c.restore();
  }
  function ferns(y, n, s, col, seed, t, shake = 0, x0 = 0, x1 = W) { for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * ((x1 - x0) / n) + (rnd(i + seed) - .5) * 60; fern(x, y + rnd(i + seed + 3) * 30, s * (.8 + rnd(i + seed + 7) * .4), (rnd(i + seed + 9) - .5) * .9 - .4, Math.sin(t * 1.4 + i) * .04 + shake * Math.sin(t * 38 + i) * .08, col); fern(x, y + 10, s * .9, .4 + (rnd(i + seed) - .5) * .5, Math.sin(t * 1.2 + i * 2) * .04 - shake * Math.sin(t * 41 + i) * .08, col); } }
  function clump(x, y, s, t) { for (let i = 0; i < 5; i++) fern(x + (i - 2) * 34 * s, y + (i % 2) * 14, s * (.9 + rnd(i + 3) * .3), -.9 + i * .42, Math.sin(t * 1.6 + i) * .05, i % 2 ? '#183322' : '#12291a'); }
  function grass(n, base, h0, h1, col, seed, off = 0) { const c = g(), t = SK.T; c.save(); c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < n + 2; i++) { const x = ((i * (W / n) + rnd(i + seed) * 12 + off) % (W + 80) + W + 80) % (W + 80) - 40, hgt = h0 + rnd(i + seed + 9) * h1, sw = Math.sin(t * 2 + i) * 6; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + sw * .5, base - hgt * .6, x + sw, base - hgt); c.stroke(); } c.restore(); }
  /** the woods at night, behind a figure: trunks at both sides (off scrolls them, for the run), a floor */
  function woods(t, off = 0, a = .42) {
    const c = g(); dim(a, '4,8,16');
    const P = (x, k) => ((x + off * k) % 1500 + 1500) % 1500 - 210;
    [[120, 150, '#0b1510'], [470, 90, '#0e1a13'], [800, 170, '#0b1510'], [1140, 120, '#0e1a13'], [1380, 140, '#0b1510']].forEach(([x, w0, col], i) => trunk(P(x, .55), w0, col, (i % 2 ? 1 : -1) * 18));
    { const gr = c.createLinearGradient(0, FY, 0, H); gr.addColorStop(0, 'rgba(8,16,11,.5)'); gr.addColorStop(1, 'rgba(6,12,8,.72)'); c.fillStyle = gr; c.fillRect(0, FY + 10, W, H - FY); }
    grass(40, FY + 6, 50, 70, '#132a1b', 0, off * .9);
    c.save(); for (let i = 0; i < 26; i++) { const x = ((rnd(i + 90) * (W + 200) + off * 1.2) % (W + 200) + W + 200) % (W + 200) - 100, y = FY + 120 + rnd(i + 91) * 560; c.fillStyle = ['#5a3a1e', '#6e4a22', '#3d2a16'][i % 3]; c.beginPath(); c.ellipse(x, y, 16 + rnd(i) * 10, 7, rnd(i + 5) * 3, 0, TAU); c.fill(); } c.restore();
    const P2 = (x) => ((x + off * 1.5) % 1500 + 1500) % 1500 - 200;
    [[60, 1.9, -.3], [420, 2.2, .25], [760, 1.8, -.15], [1150, 2.1, .3], [1420, 1.9, -.2]].forEach(([x, s, r], i) => { fern(P2(x), H + 60, s, r - .3, Math.sin(SK.T * 1.2 + i) * .03, '#0b1a10'); fern(P2(x) + 40, H + 60, s * .9, r + .5, -Math.sin(SK.T * 1.1 + i) * .03, '#0d1f13'); });
  }
  function eyes(list, t0, a = 1, col = '#ffe14a', narrow = 1) { // pairs of eyes opening in the dark
    const c = g(), t = SK.T;
    list.forEach(([x, y, s = 1], i) => {
      const o = E.out(ramp(t, t0 + i * .11, t0 + i * .11 + .25)) * a * (.78 + .22 * Math.sin(t * 2 + i)); if (o <= 0) return;
      glow(x, y, 100 * s, col === '#ffe14a' ? 'rgba(255,210,60,.9)' : 'rgba(255,150,30,.95)', .5 * o);
      const blink = (Math.floor(t * 1.3 + i * .37) % 5 === 0) && ((t * 1.3 + i * .37) % 1) < .12 ? .15 : 1;
      for (const k of [-1, 1]) { c.save(); c.translate(x + k * 24 * s, y); c.rotate(k * -.22 * narrow); c.scale(s, s); c.globalAlpha *= Math.min(1, o * 1.3); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 16, 10 * o * blink / narrow, 0, 0, TAU); c.fill(); c.fillStyle = '#10161a'; c.beginPath(); c.ellipse(0, 0, 3.4, 9 * o * blink / narrow, 0, 0, TAU); c.fill(); c.restore(); }
    });
  }
  function cross(x, y, r, t0) {
    const p = E.back(ramp(SK.T, t0, t0 + .2)); if (p <= 0) return; const c = g();
    c.save(); c.translate(x, y); c.scale(p, p); c.lineCap = 'round'; c.strokeStyle = '#1b2530'; c.lineWidth = 40; c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, r); c.moveTo(r, -r); c.lineTo(-r, r); c.stroke(); c.strokeStyle = '#ff5a4a'; c.lineWidth = 26; c.stroke(); c.restore();
  }
  function dust(x, y, t0, n = 6, s = 1) { const c = g(), d = SK.T - t0; if (d < 0 || d > .8) return; for (let i = 0; i < n; i++) { const an = rnd(i + t0) * TAU, r = (30 + d * 160) * s; c.save(); c.globalAlpha *= (1 - d / .8) * .6; c.fillStyle = '#8a7a5c'; c.beginPath(); c.arc(x + Math.cos(an) * r, y - 10 + Math.sin(an) * r * .35, (14 + d * 26) * s, 0, TAU); c.fill(); c.restore(); } }
  function clash(x, y, t0, s = 1) {
    const c = g(), d = SK.T - t0; if (d < 0 || d > .6) return;
    const u = d / .6;
    glow(x, y, 300 * s, 'rgba(255,236,190,.95)', (1 - u) * .8);
    c.save(); c.translate(x, y); c.globalAlpha *= 1 - u; c.strokeStyle = '#fff6dc'; c.lineCap = 'round';
    for (let i = 0; i < 11; i++) { const an = i / 11 * TAU + rnd(i + t0) * .5, r0 = (50 + u * 110) * s, r1 = r0 + (40 + rnd(i * 3 + t0) * 70) * s * (1 - u * .5); c.lineWidth = (5 + rnd(i * 7) * 5) * s; c.beginPath(); c.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); c.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); c.stroke(); }
    c.restore();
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
  function dashLine(pts, col, p, lw = 8, off = 0) {
    if (p <= 0) return; const c = g(); let tot = 0; const D = [0];
    for (let i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); D.push(tot); }
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.setLineDash([lw * 2.4, lw * 2]); c.lineDashOffset = off; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 8;
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { if (D[i] <= tot * p) c.lineTo(pts[i][0], pts[i][1]); else { const u = (tot * p - D[i - 1]) / (D[i] - D[i - 1]); c.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); break; } }
    c.stroke(); c.restore();
  }

  /* ---------------------------------------------------------------- the map's own pieces (world space, drawn under the camera) */
  function mapName(str, x, y, size, a, col = '#fff3cf') {
    if (a <= 0) return; const c = g(); c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = size * .35;
    SK.txt(str, x, y, { size, font: 'Caveat', wt: 700, col, p: a, mode: 'pop', stroke: size * .16, strokeCol: '#0c1a22', wob: 0, ls: size * .02 }); c.restore();
  }
  /** a cat on the map: its face alone, a soft halo, its Clan's colour as a light under it (owner: "Better without circles") */
  function face(x, y, r, o = {}) {
    const a = o.a ?? 1; if (a <= 0) return; const c = g();
    c.save(); c.globalAlpha *= a; const gr = c.createRadialGradient(x, y, r * .45, x, y, r * 1.45); gr.addColorStop(0, 'rgba(6,12,16,.62)'); gr.addColorStop(1, 'rgba(6,12,16,0)'); c.fillStyle = gr; c.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3); c.restore();
    glow(x, y + r * .25, r * 1.9, o.ring ?? TH, .42 * a);
    SK.alpha(a, () => SK.at(x, y + r * .1, 0, r / 122, () => SK.cast[o.who || 'rusty'].head({ face: o.face ?? 'neutral', lx: o.lx ?? 0, ly: o.ly ?? 0, blink: false })));
    if (o.collar) { c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.strokeStyle = BLUE; c.lineWidth = r * .15; c.beginPath(); c.arc(x, y, r * .99, Math.PI * .27, Math.PI * .73); c.stroke(); c.fillStyle = GOLD; c.beginPath(); c.arc(x, y + r * 1.13, r * .16, 0, TAU); c.fill(); c.strokeStyle = '#8a6414'; c.lineWidth = r * .035; c.stroke(); c.restore(); }
  }
  function duck(x, y, s, dir = 1) { // the series' duck on the garden pond, its V of a wake behind it
    const t = SK.T, Sx = SK.S, flat = { dx: 0, dy: 0, tex: false };
    SK.at(x, y, 0, 1, () => {
      const c = g(); c.scale(s * dir, s); const b = 1.5 * Math.sin(t * 2.1), yy = b, wk = '#cfe9f3';
      for (const k of [0, 1]) { const ph = (t * .6 + k * .5) % 1; SK.ink(Sx.line(-18 - ph * 40, yy + 6, -60 - ph * 50, yy + 6 - (14 + ph * 10)), { w: 2.4, col: wk, alpha: .55 * (1 - ph), seed: 90 + k, dbl: false }); SK.ink(Sx.line(-18 - ph * 40, yy + 7, -60 - ph * 50, yy + 7 + (12 + ph * 8)), { w: 2.4, col: wk, alpha: .55 * (1 - ph), seed: 92 + k, dbl: false }); }
      const body = Sx.path([['M', -24, -4], ['Q', -14, -12, 4, -10], ['Q', 20, -10, 20, 0], ['Q', 16, 8, 0, 8], ['L', -16, 8], ['Q', -24, 6, -24, -4]]).map(([px, py]) => [px, yy + py]);
      SK.wash(body, '#8a7663', { seed: 95, dx: 0, dy: 0, tex: false }); SK.wash(Sx.ellC(-4, yy - 3, 8, 3), '#3d6fb8', flat);
      SK.ink(body, { w: 3, seed: 96, dbl: false });
      SK.ink(Sx.path([['M', 12, yy - 8], ['Q', 12, yy - 14, 14, yy - 18]]), { w: 6, col: '#2f7a4f', seed: 97, dbl: false, taper: false });
      SK.wash(Sx.ellC(16, yy - 21, 7.5, 6.5), '#2f7a4f', flat); SK.ink(Sx.ell(16, yy - 21, 7.5, 6.5), { w: 2.8, seed: 98, dbl: false });
      const bill = Sx.poly([[22, yy - 23], [32, yy - 20], [22, yy - 18]], true); SK.wash(bill, '#e8b23a', flat); SK.ink(bill, { w: 2.2, seed: 100, dbl: false });
      SK.wash(Sx.ellC(18, yy - 23, 1.8, 1.8), '#111111', flat);
    });
  }
  // chapter 6 by the river below the Falls, drawn on the map itself (world pixels), so the camera's push toward the fox carries them
  const FOX6 = [1155, 1590], GRAY6 = [1465, 1610], FIRE6 = [1430, 1745];
  function chapter6Figures(t) {
    const k = ramp(t, S.stream, S.payoff), fa = ease(t, S.stream + .05, S.stream + .5);
    const bare = ease(t, T.foxes - .35, T.foxes + .1) * (1 - ease(t, T.glad + .3, T.glad + .9));     // it lifts its head and bares its teeth
    const flat = ease(t, T.foxes - .2, T.foxes + .25), fur = ease(t, T.foxes - .25, T.foxes + .2);  // Graypaw flattens; Firepaw's fur lifts
    const fx = FOX6[0] + 45 * k, fy = FOX6[1] + Math.sin(t * 1.6) * 2;
    clump(fx - 75, fy + 20, .5, t);
    fox(fx, fy, .525, { a: fa, snarl: .12 + .88 * bare, lift: bare, look: 1, crouch: (.3 + .2 * Math.sin(t * .8)) * (1 - bare), glowEye: .25 + .6 * bare });
    clump(fx + 30, fy + 25, .55, t); clump(fx - 165, fy + 25, .45, t);
    const gTalk = t > T.more - .1 && t < T.l12end ? .25 + .6 * Math.abs(Math.sin(t * 13)) : 0, fTalk = t > T.says && t < T.answer - .1 ? .2 + .6 * Math.abs(Math.sin(t * 13)) : 0;
    SK.at(GRAY6[0], GRAY6[1], 0, [-.31, .31], () => G.walk({ crouch: .55 + .25 * flat, dist: 875, face: flat > .3 ? 'worried' : 'alarmed', talk: gTalk, lx: 1, ly: -.3, earBack: .4 + .6 * flat, blink: false }));
    ferns(GRAY6[1] + 20, 4, .4, '#1f4a2a', 101, t, 0, GRAY6[0] - 100, GRAY6[0] + 100);
    rustySide(FIRE6[0], FIRE6[1], .375, { crouch: .55, dist: 875, face: 'alarmed', lx: 1, ly: -.4, earBack: .3 + .4 * fur, puff: .85 * fur, talk: fTalk }, -1, 0, true);
    ferns(FIRE6[1] + 25, 5, .5, '#1a4226', 113, t, 0, FIRE6[0] - 140, FIRE6[0] + 150);
  }
  function onTheMap(t) {
    const c6 = ease(t, S.stream, S.stream + .25) * (1 - ease(t, S.payoff - .15, S.payoff));
    if (c6 > 0) SK.alpha(c6, () => chapter6Figures(t));
    // the border along the gardens: ThunderClan's forest on one side, Twolegplace (and its pond, and the duck) on the other
    const bo = ease(t, S.border, S.border + .4) * (1 - ease(t, S.dream - .2, S.dream));
    if (bo > 0) {
      glow(3350, 1400, 520, 'rgba(255,171,69,.8)', bo * .4);
      for (const [wx, wy, k] of [[4150, 1322, 0], [4085, 1398, 1], [4240, 1398, 2], [4170, 1490, 3], [4130, 1052, 4]]) glow(wx, wy, 90, 'rgba(255,214,120,.9)', bo * (.3 + .16 * Math.sin(t * 2.6 + k * 1.7)));
      SK.alpha(bo, () => dashLine(BORDER, TH, ease(t, T.edge - .4, T.edge + .8), 10, -t * 40));
      mapName("ThunderClan's", 3440, 1205, 70, bo * ease(t, T.edge - .1, T.edge + .3), '#ffd59a'); mapName('forest', 3440, 1282, 70, bo * ease(t, T.edge, T.edge + .4), '#ffd59a');
      mapName('Twolegplace', 3965, 1160, 70, bo * ease(t, S.border + .1, S.border + .5));
      const u = ((t * .05) % 2), dir = u < 1 ? 1 : -1; duck(POND[0] - 60 + 120 * (u < 1 ? u : 2 - u), POND[1] + Math.sin(t * .7) * 4, 2.6, dir);
      face(POST[0], POST[1] - 10, 50, { a: bo, collar: true, face: 'neutral', lx: -.7, ring: '#ff8a2a' });
    }
    // to a Clan, a stranger hunting on their land is a thief
    const hg = ease(t, S.thief, S.thief + .4) * (1 - ease(t, S.watch - .2, S.watch));
    if (hg > 0) {
      glow(3150, 1420, 760, 'rgba(255,171,69,.85)', hg * .45);
      mapName("ThunderClan's", 3450, 1155, 60, hg * ease(t, S.thief + .2, S.thief + .6), '#ffd59a'); mapName('hunting ground', 3450, 1220, 60, hg * ease(t, S.thief + .3, S.thief + .7), '#ffd59a');
      SK.alpha(hg, () => dashLine(BORDER, TH, 1, 9, -t * 40));
      const st = ease(t, T.stranger9 - .3, T.stranger9 + .2);
      face(CROUCH[0], CROUCH[1], 46, { a: hg, collar: true, face: t > T.thief - .1 ? 'alarmed' : 'neutral', lx: -.7, ring: st > .5 ? '#ff5a4a' : '#ff8a2a' });
      mouse(CROUCH[0] - 90, CROUCH[1] + 30, 1.3, hg * ease(t, T.stranger9, T.stranger9 + .3), -1);
    }
  }

  /* ================================================================ the scenes */
  // the ambush, held: Rusty creeping left after the tail, Graypaw in mid-leap at his back; with the fox ahead of him (payoff)
  function heldAmbush(t, o) {
    const c = g(), k = o.k, rx = o.rx ?? 600;
    woods(t, 0, .44);
    floor(430, FY, 380, 'rgba(110,140,220,.42)');
    ferns(FY + 30, 4, 1.2, '#15301f', 5, t, 0, -40, 360);
    if (o.fox > 0) { // what he was walking into: the fox, turned, low in the ferns ahead of him
      const f = o.fox; glow(110, FY - 130, 300, 'rgba(255,120,40,.8)', f * .35);
      fox(-10, FY + 20, .95, { a: f, crouch: .55, snarl: ease(t, o.snarlAt ?? 0, (o.snarlAt ?? 0) + .4) * f, glowEye: .8 * f, look: 1 });
    } else if (o.tailHint) foxTail(-200, FY - 110, .7, .08, .5, { a: o.tailHint, dir: -1 }); // a flick of red and white at the edge of the ferns, if you look
    rustySide(rx - 24 * k, FY, 1.0, { crouch: .6, dist: 875 + 24 * k, face: (o.ear ?? 0) > .6 ? 'worried' : 'neutral', lx: 1, ly: .2, earBack: o.ear ?? 0 }, -1, Math.sin(t * 5) * .2);
    const cl = o.close ?? 0, gx = 850 - 40 * k - 70 * cl, gy = 940 - 20 * k + 55 * cl; SK.at(gx, gy, -.3 - .12 * cl, [-.9, .9], () => G.leap({ face: 'snarl' }));
    ferns(FY + 60, 6, 1.0, '#1d3a26', 17, t, 0, 0, W);
    grass(34, FY + 34, 26, 34, '#1d4027', 77);
  }
  function kicker(a) { caps('WARRIORS · INTO THE WILD', CX, 116, 46, { col: AMBER, ls: 7, wt: 600, a }); }
  // 0. the hook: the ambush held, and the claim
  function hook(t) {
    if (t >= S.house) return;
    const c = g(), cut = t >= 2.5, z = (cut ? 1.16 : 1.0) + .04 * ramp(t, 0, S.house);
    zoomAt(cut ? 620 : CX, 1050, z, () => heldAmbush(t, { k: 0, close: (u => .35 * u + .65 * u * u)(ramp(t, 0, S.house)), ear: .75 * ease(t, 1.6, 4.6), tailHint: .9 }));
    shade(0, 640, .94);
    kicker(1);
    c.save(); c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 30;
    const sv = ease(t, T.saved - .15, T.saved + .2), pul = 1 + .04 * sv * Math.sin(t * 7);
    c.font = '900 136px "Playfair Display"'; c.fillStyle = CREAM; c.fillText('This attack', CX, 252);
    c.save(); c.translate(CX, 394); c.scale(pul, pul); c.font = '900 132px "Playfair Display"'; c.fillStyle = sv > 0 ? `rgb(${Math.round(lerp(255, 241, sv))},${Math.round(lerp(243, 194, sv))},${Math.round(lerp(226, 75, sv))})` : CREAM; c.fillText('saved his life', 0, 0); c.restore();
    c.restore();
    if (t > T.ambushed - .1) glow(900, FY - 400, 260, 'rgba(255,120,80,.9)', .25 * (1 - ramp(t, T.ambushed, T.ambushed + 1)));
  }
  /** the sleeper's collar (his curled-up drawing has none): a blue band across the neck and the gold bell by it (the collar video's) */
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
  /** a window onto the night forest: the woods he can see from his own bed */
  function nightWindow(x, y, ww, hh, t, pull = 0) {
    const c = g(); c.save();
    c.fillStyle = '#4a2e22'; rr(c, x - ww / 2 - 18, y - hh / 2 - 18, ww + 36, hh + 36, 10); c.fill();
    c.beginPath(); c.rect(x - ww / 2, y - hh / 2, ww, hh); c.clip();
    const sky = c.createLinearGradient(0, y - hh / 2, 0, y + hh / 2); sky.addColorStop(0, '#142242'); sky.addColorStop(1, '#22384a'); c.fillStyle = sky; c.fillRect(x - ww / 2, y - hh / 2, ww, hh);
    c.fillStyle = '#f4ecc8'; c.beginPath(); c.arc(x + ww * .22, y - hh * .25, 26, 0, TAU); c.fill(); glow(x + ww * .22, y - hh * .25, 110, 'rgba(244,236,200,.8)', .5);
    c.fillStyle = '#0c1a13'; for (let i = 0; i < 7; i++) { const tx = x - ww / 2 + i * ww / 6, th = hh * (.45 + rnd(i + 3) * .3); c.beginPath(); c.moveTo(tx - 40, y + hh / 2); c.lineTo(tx, y + hh / 2 - th); c.lineTo(tx + 40, y + hh / 2); c.closePath(); c.fill(); }
    if (pull > 0) eyes([[x - ww * .22, y + hh * .2, .55], [x + ww * .1, y + hh * .28, .5]], 0, pull);
    c.restore();
    c.save(); c.strokeStyle = '#4a2e22'; c.lineWidth = 12; c.beginPath(); c.moveTo(x, y - hh / 2); c.lineTo(x, y + hh / 2); c.moveTo(x - ww / 2, y); c.lineTo(x + ww / 2, y); c.stroke(); c.restore();
  }
  function indoors(t) { dim(.5, '20,11,8'); glow(CX, 900, 900, 'rgba(255,170,90,.6)', .25); const c = g(); c.save(); c.fillStyle = 'rgba(60,34,22,.9)'; c.fillRect(0, FY + 20, W, H - FY); c.fillStyle = 'rgba(255,200,140,.08)'; for (let i = 0; i < 8; i++) c.fillRect(0, FY + 40 + i * 80, W, 6); c.restore(); }
  // 1a. a house cat with a warm bed: curled up in it, the night forest in the window over him
  function bedScene(t) {
    if (t < S.house || t >= S.bowl) return;
    const c = g(), k = ramp(t, S.house, S.bowl), by = 1250, s = 1.45 * (1 + .05 * k), x0 = CX - 40;
    zoomAt(CX, 1000, 1 + .06 * k, () => {
      indoors(t); nightWindow(790, 620, 300, 360, t, 0);
      floor(CX, by, 470, 'rgba(255,170,90,.5)');
      c.save(); c.fillStyle = '#7c3b34'; c.beginPath(); c.ellipse(CX, by - 6, 470, 74, 0, 0, TAU); c.fill(); c.fillStyle = '#a65a48'; c.beginPath(); c.ellipse(CX, by - 26, 430, 56, 0, 0, TAU); c.fill(); c.restore();
      SK.at(x0, by - 24, 0, s, () => R.curl({ twitch: .5 + .5 * Math.sin(t * 5) }));
      neckBell(x0 + 52 * s, by - 24 - 62 * s, s * .82, 1.15, .5 + Math.sin(t * 2.4) * .1);
      c.save(); c.fillStyle = '#7c3b34'; c.beginPath(); c.ellipse(CX, by + 22, 470, 46, 0, 0, Math.PI); c.fill(); c.restore();
      for (let i = 0; i < 3; i++) { const p = (t * .5 + i / 3) % 1; c.save(); c.globalAlpha = (1 - p) * .9; c.fillStyle = '#fff3cf'; c.font = `700 ${50 + p * 30}px "Caveat"`; c.fillText('z', CX + 120 + p * 60 + i * 10, by - 330 - p * 160); c.restore(); }
    });
    chip('A HOUSE CAT', CX, CHIPY, S.house + .05, T.bed - .3, { size: 60, col: AMBER });
    chip('A WARM BED', CX, CHIPY, T.bed - .15, S.bowl - .05, { size: 60, col: AMBER });
  }
  // 1b. and a bowl that's never empty: he sits over it, and it fills again
  function bowlScene(t) {
    if (t < S.bowl || t >= S.border) return;
    const c = g(), k = ramp(t, S.bowl, S.border), fill = ease(t, T.never - .15, T.never + .5);
    zoomAt(700, 1100, 1.04 + .1 * k, () => {
      indoors(t); nightWindow(260, 640, 260, 320, t, 0);
      floor(620, FY, 460, 'rgba(255,170,90,.5)');
      SK.at(430, FY + 4, 0, 1.3, () => R.sit({ face: t > T.never + .3 ? 'bored' : 'neutral', lx: .6, ly: .9, lean: .2, blink: false }));
      bowl(820, FY - 20, 3.4, 1);
      for (let i = 0; i < 22; i++) { const d = t - (T.never - .15) - i * .04; if (d > 0 && d < .5) { c.fillStyle = '#7b5232'; c.beginPath(); c.arc(820 + (rnd(i) - .5) * 120, FY - 520 + d * d * 1900, 12, 0, TAU); c.fill(); } }
      if (fill > 0) { c.save(); c.fillStyle = '#7b5232'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(820 + (i - 5.5) * 14, FY - 56 - Math.abs(i - 5.5) * -2 - fill * (22 - Math.abs(i - 5.5) * 2.4), 13, 0, TAU); c.fill(); } c.restore(); }
    });
    chip('A BOWL THAT’S NEVER EMPTY', CX, CHIPY, S.bowl + .05, S.border - .05, { size: 54, col: AMBER });
  }
  // 1c. (on the map) but his fence sits right on the edge of ThunderClan's forest
  function borderScene(t) {
    if (t < S.border || t >= S.dream) return;
    dim(.08);
    chip('HIS FENCE: THUNDERCLAN’S BORDER', CX, CHIPY, T.edge - .25, S.dream - .05, { size: 50, col: TH });
  }
  // 1d. and every night he dreams of those woods: the map's own painted woods, close, by moonlight, and him in them
  function dreamWoods(t) {
    if (t < S.dream || t >= S.pull) return;
    const c = g(), k = ramp(t, S.dream, S.pull);
    const gr = c.createRadialGradient(CX, 900, 260, CX, 900, 1050); gr.addColorStop(0, 'rgba(210,225,255,0)'); gr.addColorStop(1, 'rgba(200,215,255,.55)'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    glow(820, 520, 360, 'rgba(230,236,255,.85)', .35);
    for (let i = 0; i < 16; i++) { const x = rnd(i + 40) * W, y = 600 + rnd(i + 60) * 700 + Math.sin(t * 1.5 + i) * 24; glow(x, y, 24, 'rgba(210,255,150,.95)', .4 + .4 * Math.sin(t * 3 + i * 2)); }
    // the dream: he runs through them, hunting, the way he never has
    const x = lerp(1250, -200, k), d = (1250 - x) / .9;
    noCollar(() => SK.at(x, FY - 20, 0, [-.9, .9], () => R.walk({ run: 1, dist: d, face: 'happy', lx: 1, earBack: .3, blink: false })));
    mouse(x - 330 - Math.sin(t * 9) * 8, FY - 40 - Math.abs(Math.sin(t * 12)) * 14, 3.0, 1, -1);
    ferns(FY + 60, 6, 1.0, '#1d3a26', 71, t, 0);
    chip('EVERY NIGHT, HE DREAMS OF THE WOODS', CX, CHIPY, S.dream + .05, S.pull - .05, { size: 46, col: GREEN });
  }
  // 2. why does he jump? On the rail he turns from the house to stare into the woods; the camera swings to each side
  const PULLX = (t) => lerp(0, 380, ease(t, S.push - .1, S.push + .5)) + lerp(0, -680, ease(t, S.tug - .15, S.tug + .6));
  function fenceSwing(t) {
    if (t < S.pull || t >= S.smudge) return;
    const c = g(), pan = PULLX(t), X = (sx) => sx - pan, pl = ease(t, T.pulling - .2, T.pulling + .4), turned = t >= T.jumpQ;
    dim(.34); stars(.6, H * .3);
    // the forest side
    glow(X(-250), 900, 520, 'rgba(110,220,130,.75)', .2 + .35 * pl);
    [[-620, 150, '#0a140e'], [-420, 110, '#0d1912'], [-220, 140, '#0a140e'], [-40, 90, '#0f1d15'], [130, 70, '#0d1912']].forEach(([x, w0, col], i) => trunk(X(x), w0, col, i % 2 ? 14 : -10));
    for (let i = 0; i < 10; i++) { const x = X(-700 + rnd(i + 40) * 820), y = 620 + rnd(i + 60) * 500 + Math.sin(t * 1.5 + i) * 20; glow(x, y, 26, 'rgba(210,255,150,.9)', .35 + .4 * Math.sin(t * 3 + i * 2)); }
    // the house side
    glow(X(1350), 900, 420, 'rgba(255,205,110,.95)', .4 + .08 * Math.sin(t * 3.3));
    house(X(1350), 880, 2.0, 1, 1);
    bowl(X(1180), FENCE - 30, 3, 1);
    fence(FENCE);
    // the push that is not there: arrows from the house, crossed out
    const pu = ease(t, T.pushing - .3, T.pushing + .1) * (1 - ease(t, T.pulling - .5, T.pulling - .2));
    if (pu > 0) { c.save(); c.globalAlpha = pu; for (let i = 0; i < 3; i++) { const y = 840 + i * 90, x = X(1120) - ((t * 120 + i * 40) % 90); c.strokeStyle = '#ff8a6a'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 120, y); c.lineTo(x - 20, y); c.stroke(); c.fillStyle = '#ff8a6a'; c.beginPath(); c.moveTo(x - 50, y); c.lineTo(x - 10, y - 26); c.lineTo(x - 10, y + 26); c.closePath(); c.fill(); } c.restore(); cross(X(1060), 930, 110, T.out2 - .05); }
    // the pull: green threads from the woods, winding to him
    if (pl > 0) for (let i = 0; i < 4; i++) { const y0 = 720 + i * 110; c.save(); c.globalAlpha = pl; c.strokeStyle = GREEN; c.lineWidth = 9; c.setLineDash([26, 18]); c.lineDashOffset = t * 90; c.lineCap = 'round'; c.shadowColor = '#5fe07a'; c.shadowBlur = 18; c.beginPath(); c.moveTo(X(-500), y0); c.bezierCurveTo(X(-250), y0 - 60 + Math.sin(t * 3 + i) * 30, X(150), 900 + Math.cos(t * 2 + i) * 30, X(400), 1000 + i * 14); c.stroke(); c.restore(); }
    // Rusty on the rail: facing home, then turning to the woods, then leaning into them
    const tq = ease(t, T.jumpQ - .1, T.jumpQ + .12), sq = 1 - .14 * Math.sin(tq * Math.PI), dir = turned ? -1 : 1;
    SK.at(X(540), FENCE + 2, 0, [sq, 1], () => rustySide(0, 0, 1.0, { crouch: .45 * pl, dist: 875, face: pl > .3 ? 'happy' : (turned ? 'neutral' : 'neutral'), lx: 1, ly: pl > .3 ? -.2 : 0, earBack: 0 }, dir, Math.sin(t * 5) * .2));
    if (pl > 0) glow(X(420), FENCE - 240, 240, 'rgba(160,255,170,.9)', pl * (.3 + .12 * Math.sin(t * 5)));
    chip('WHY DOES HE JUMP?', CX, CHIPY, S.pull + .05, T.pushing - .3, { size: 60, col: GOLD });
    chip('NOTHING PUSHES HIM OUT', CX, CHIPY, T.pushing - .2, T.pulling - .3, { size: 56, col: '#ff8a6a' });
    chip('SOMETHING PULLS HIM IN', CX, CHIPY, T.pulling - .15, S.smudge - .05, { size: 56, col: GREEN });
    big('PULLED', T.pulling + .25, S.smudge - .05, { size: 150, col: GREEN, y: 520 });
  }
  // 3a. his neighbour Smudge, on the same fence: he feels none of it
  function smudge(t) {
    if (t < S.smudge || t >= S.eyes) return;
    const k = ramp(t, S.smudge, S.eyes);
    dim(.36); stars(.6, H * .3);
    glow(120, 900, 380, 'rgba(110,220,130,.7)', .3);
    [[50, 110, '#0a140e'], [200, 70, '#0d1912']].forEach(([x, w0, col], i) => trunk(x, w0, col, i ? 12 : -8));
    house(980, 840, 1.2, 1, .8);
    zoomAt(CX, 1100, 1 + .05 * k, () => {
      fence(FENCE);
      rustySide(330, FENCE + 2, .95, { dist: 875, face: 'happy', lx: 1, ly: -.2 }, -1, Math.sin(t * 5) * .2);
      const sm = t < T.none - .1 ? 'worried' : 'bored';
      SK.at(800, FENCE + 4, 0, .95, () => SM.sit({ face: sm, lx: t < T.none ? -.7 : .3, ly: 0, tilt: t > T.none ? Math.sin(t * 7) * .08 : 0, blink: false }));
    });
    tag('SMUDGE', 'RUSTY’S NEIGHBOUR', 800, 1262, ease(t, T.smudge - .1, T.smudge + .25));
    chip('HE FEELS NONE OF IT', CX, CHIPY, T.none - .2, S.eyes - .05, { size: 56, col: '#cfe3ff' });
  }
  // 3b. to him, those woods are full of wildcats: pairs of eyes opening all through the trees
  const WILD = [[160, 700, 1.0], [820, 640, .9], [430, 880, 1.2], [930, 980, 1.05], [250, 1080, .85], [640, 560, .75], [110, 470, .7], [980, 440, .65], [560, 1060, 1.3], [760, 820, .8], [330, 580, .7]];
  function wildEyes(t) {
    if (t < S.eyes || t >= S.jump) return;
    const k = ramp(t, S.eyes, S.jump);
    zoomAt(CX, 900, 1 + .08 * k, () => {
      woods(t, 0, .62);
      [[70, 160, '#071009'], [360, 120, '#09130c'], [700, 190, '#071009'], [1010, 130, '#09130c']].forEach(([x, w0, col], i) => trunk(x, w0, col, (i % 2 ? 1 : -1) * 16));
      WILD.forEach(([x, y, s], i) => eyes([[x, y, s * 1.7]], S.eyes + .15 + i * .22, 1, i % 3 === 2 ? '#ff7a3a' : '#ffe14a', 1.25));
      ferns(FY + 30, 7, 1.15, '#142c1c', 83, t, 0);
    });
    SK.at(880, 1210, -.08, .8, () => SM.head({ face: 'spooky', lx: -.6, ly: -.5, earBack: .6, blink: false }));
    chip('TO HIM: WILDCATS', CX, CHIPY, T.woods3 - .2, S.jump - .05, { size: 58, col: '#ff7a66' });
  }
  // 4a. Rusty jumps anyway
  function jump(t) {
    if (t < S.jump || t >= S.mouse) return;
    const c = g(), j0 = T.jumps - .12, j1 = j0 + .6, u = ramp(t, j0, j1);
    woods(t, 0, .46);
    c.save(); for (let i = 0; i < 4; i++) { const x = 650 + i * 120; c.fillStyle = i % 2 ? '#5a3e27' : '#644529'; c.fillRect(x, 690, 110, FY - 690 + 20); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + 98, 690, 12, FY - 670); } c.fillStyle = '#7a5532'; c.fillRect(640, 680, 460, 26); c.restore();
    floor(430, FY, 360, 'rgba(110,140,220,.45)');
    if (t < j0) SK.at(860, 690, 0, .95, () => R.sit({ face: 'happy', lx: -.9, ly: .4, blink: false }));
    else if (t < j1) { const x = lerp(860, 430, E.inOut(u)), y = lerp(560, FY - 150, u) - Math.sin(u * Math.PI) * 180; rustyLeap(x, y, .95, -1, -.2 + .45 * u, Math.sin(t * 30) * .5); }
    else rustySide(430, FY, 1.02, { face: 'happy', lx: 1, ly: .1, crouch: .25 * (1 - ramp(t - j1, 0, .3)) }, -1, Math.sin(t * 6) * .3);
    dust(430, FY, j1, 8, 1.2);
    grass(34, FY + 34, 26, 34, '#1d4027', 77);
    chip('HE JUMPS ANYWAY', CX, CHIPY, T.jumps - .15, S.mouse - .05, { size: 60, col: GREEN });
  }
  // 4b. he finds a mouse, holds his breath, and his collar bell scares it away
  function mouseScene(t) {
    if (t < S.mouse || t >= S.tail) return;
    const c = g(), gone = t >= T.scares - .05;
    woods(t, 0, .44);
    floor(560, FY, 380, 'rgba(110,140,220,.45)');
    c.save(); c.fillStyle = '#2a1d14'; c.beginPath(); c.moveTo(-20, FY - 90); c.quadraticCurveTo(120, FY - 170, 240, FY + 8); c.lineTo(-20, FY + 8); c.closePath(); c.fill(); c.fillStyle = '#05080a'; c.beginPath(); c.ellipse(120, FY - 18, 56, 34, 0, Math.PI, TAU); c.fill(); c.restore();
    const creep = ease(t, S.mouse, T.bell - .1, E.lin), x = lerp(760, 610, creep), up = ease(t, T.scares - .05, T.scares + .25, E.out), held = ease(t, T.holds - .1, T.holds + .3);
    const cr = (.55 + .12 * held) * (1 - up);
    rustySide(x, FY, 1.02, { dist: 875 + (760 - x) / 1.02, crouch: cr, face: gone ? 'alarmed' : 'neutral', lx: 1, ly: gone ? 0 : .3, earBack: gone ? .45 : .2 + .2 * held, puff: gone ? .5 * (1 - ramp(t, T.scares + .4, T.scares + 1.2)) : 0 }, -1, t >= T.bell - .1 ? Math.sin((t - T.bell) * 15) * .55 * Math.exp(-Math.max(0, t - T.bell) * 2) : Math.sin(t * 6.5) * .3 * (1 - held));
    grass(34, FY + 34, 26, 34, '#1d4027', 77);
    if (!gone) { const ma = ease(t, T.mouse - .4, T.mouse - .05); mouse(300, FY - 24 + Math.sin(t * 7) * 3, 3.4, ma, 1); glow(300, FY - 40, 170, 'rgba(255,240,200,.9)', ma * .4); }
    else { const d = t - T.scares; mouse(300 - d * 700, FY - 24 - Math.abs(Math.sin(d * 20)) * 14, 3.4, 1 - ramp(d, .15, .3), -1); for (let i = 0; i < 6; i++) { const q = d * 1.6 - i * .1; if (q > 0 && q < 1) { c.save(); c.globalAlpha = (1 - q) * .6; c.fillStyle = '#cfd6c6'; c.beginPath(); c.arc(300 - i * 30 - q * 60, FY - 20 - rnd(i) * 30, 14 + q * 20, 0, TAU); c.fill(); c.restore(); } } }
    rings(x - 190, FY - 230 + 60 * cr, T.bell - .05, 5, 1); rings(x - 190, FY - 230 + 60 * cr, T.bell + .4, 4, 1);
    big('DING!', T.bell, T.bell + .9, { size: 220, col: GOLD, y: 620, italic: true, rot: -.07 });
    chip('A MOUSE', CX, CHIPY, T.mouse - .2, T.holds - .2, { size: 60, col: GREEN });
    chip('HE HOLDS HIS BREATH…', CX, CHIPY, T.holds - .1, T.bell - .1, { size: 56, col: '#cfe3ff' });
    chip('THE BELL SCARES IT AWAY', CX, CHIPY, T.bell + .5, S.tail - .05, { size: 54, col: GOLD });
  }
  // 5 and 6. something stranger: a red bushy tail with a white tip, slipping through the ferns; he creeps after it. Remember that tail.
  function tailScene(t) {
    if (t < S.tail || t >= S.ambush) return;
    const c = g(), see = ease(t, T.red - .4, T.red + .1), hold = ease(t, T.remember - .2, T.remember + .2) * (1 - ease(t, T.l6end + .1, T.l6end + .4));
    const slide = (t - T.red) * (1 - .8 * hold) , tx = lerp(-40, -330, clamp((t - T.red + .3) / ((T.l6end + .4) - (T.red - .3)))), creep = ease(t, T.creeps - .2, T.creeps + .3);
    woods(t, 0, .46);
    if (hold > 0) { const hx = clamp(tx + 300, 160, 900), gr = c.createRadialGradient(hx, FY - 160, 140, hx, FY - 160, 900); gr.addColorStop(0, 'rgba(4,8,12,0)'); gr.addColorStop(1, `rgba(4,8,12,${.55 * hold})`); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
    floor(CX, FY, 420, 'rgba(110,140,220,.42)');
    ferns(FY - 10, 7, 1.05, '#12291a', 41, t, 0);
    // the tail, slipping through the ferns from right to left (the rest of the animal hidden)
    const tipX = tx + 362, ty = FY - 185 + Math.sin(slide * 3) * 8;
    if (see > 0) { foxTail(tx, ty, 1.0, .05, .9, { a: see, dir: -1 }); clump(tx - 10, FY - 40, 1.05, t); glow(tipX, ty, 160, 'rgba(255,250,235,.9)', see * (.3 + .6 * hold) * (.8 + .2 * Math.sin(t * 6))); }
    if (hold > 0) { const rx = tipX, q = .5 + .5 * Math.sin(t * 6); c.save(); c.globalAlpha = hold; c.strokeStyle = '#ff7a52'; c.lineWidth = 10; c.setLineDash([24, 14]); c.lineDashOffset = t * 60; c.beginPath(); c.arc(rx, FY - 150, 120 + 10 * q, 0, TAU); c.stroke(); c.restore(); }
    ferns(FY + 50, 6, 1.0, '#1b3824', 53, t, see * (1 - hold) * .6);
    // Rusty: he sees it, then creeps after it
    const x = lerp(760, 600, creep);
    rustySide(x, FY, 1.0, { crouch: .6 * creep + .15 * (1 - creep), dist: 875 + (760 - x), face: creep > .3 ? 'neutral' : (see > .3 ? 'alarmed' : 'worried'), lx: 1, ly: -.1, earBack: .2 }, -1, Math.sin(t * 5) * .2);
    grass(34, FY + 34, 26, 34, '#1d4027', 77);
    chip('SOMETHING STRANGER', CX, CHIPY, T.stranger - .15, T.red - .1, { size: 56, col: '#cfe3ff' });
    chip('A RED TAIL, A WHITE TIP', CX, CHIPY, T.red, T.notCat - .25, { size: 56, col: '#ff8a52' });
    chip('NOT A CAT', CX - 250, CHIPY + 130, T.notCat - .1, T.creeps - .1, { size: 52, col: '#ff7a66' });
    chip('NOT A DOG', CX + 250, CHIPY + 130, T.notDog - .1, T.creeps - .1, { size: 52, col: '#ff7a66' });
    chip('HE CREEPS AFTER IT', CX, CHIPY, T.creeps - .1, T.remember - .2, { size: 56, col: '#cfe3ff' });
    chip('REMEMBER THAT TAIL', CX, CHIPY, T.remember - .1, S.ambush - .05, { size: 62, col: '#ff7a52' });
  }
  // 7. something hits him from behind: claws in his back, teeth at his neck; he wriggles free, and runs
  function ambush(t) {
    if (t < S.ambush || t >= S.run) return;
    const c = g(), hit = T.hits, lp = hit - .32, ballAt = hit + .12;
    woods(t, 0, .46);
    floor(CX, FY, 420, 'rgba(110,140,220,.45)');
    const rustle = ease(t, S.ambush, lp) * (t < hit ? 1 : 0);
    if (t < ballAt) {
      if (t < hit) rustySide(600, FY, 1.0, { crouch: .6, dist: 875 + (t - S.ambush) * 30, face: 'neutral', lx: 1, ly: .1, earBack: .25 * rustle }, -1, Math.sin(t * 5) * .2);
      if (t >= lp) { const u = ramp(t, lp, hit), x = lerp(1200, 800, E.in(u)), y = lerp(760, 960, u) - Math.sin(u * Math.PI) * 60; SK.at(x, y, -.3, [-.9, .9], () => G.leap({ face: 'snarl' })); }
    } else if (t < T.wriggles) { // a screeching ball of fur
      const d = t - ballAt, cx = CX - 30 + Math.sin(d * 2.4) * 90, cy = 1040 + Math.sin(d * 3.7) * 30, an = d * 9;
      for (let i = 0; i < 11; i++) { const a = an * .4 + i * TAU / 11, r = 150 + 40 * Math.sin(d * 11 + i * 2); c.fillStyle = i % 2 ? '#d9743a' : '#6f7a86'; c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8, 95 + 22 * Math.sin(d * 9 + i), 0, TAU); c.fill(); }
      c.fillStyle = '#8f8276'; c.beginPath(); c.arc(cx, cy, 170, 0, TAU); c.fill();
      SK.at(cx + Math.cos(an) * 150, cy + Math.sin(an) * 110, Math.sin(an) * .5, .62, () => R.head({ face: 'alarmed', earBack: .5, blink: false }));
      SK.at(cx - Math.cos(an) * 150, cy - Math.sin(an) * 110, -Math.sin(an) * .5, .64, () => G.head({ face: 'snarl', talk: .7, earBack: .6, blink: false }));
      for (let i = 0; i < 6; i++) { const a = an * 1.3 + i * 1.05, r = 250 + 30 * Math.sin(d * 14 + i); c.save(); c.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8); c.rotate(a); c.fillStyle = i % 2 ? '#fff3cf' : GOLD; c.beginPath(); for (let k = 0; k < 8; k++) { const rr2 = k % 2 ? 12 : 34, aa = k * TAU / 8; c.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); } c.closePath(); c.fill(); c.restore(); }
      for (let i = 0; i < 5; i++) { const ph = (d * 1.4 + i * .2) % 1; c.fillStyle = i % 2 ? '#ef7b32' : '#8a96a2'; c.save(); c.globalAlpha = 1 - ph; c.beginPath(); c.ellipse(cx + (rnd(i) - .5) * 520 * ph, cy - 120 - ph * 260 + ph * ph * 240, 16, 8, ph * 6 + i, 0, TAU); c.fill(); c.restore(); }
      slash(cx - 40, cy - 60, T.claws, 1.7, -.5); slash(cx + 50, cy + 10, T.teeth, 1.6, .45);
    }
    ferns(FY + 30, 7, 1.15, '#183322', 11, t, rustle);
    grass(34, FY + 34, 26, 34, '#1d4027', 77);
    clash(640, FY - 250, hit, 1.3);
    chip('FROM BEHIND!', CX, CHIPY, hit - .05, T.claws - .2, { size: 62, col: '#ff7a66' });
    chip('CLAWS IN HIS BACK', CX, CHIPY, T.claws - .1, T.teeth - .15, { size: 58, col: '#ff7a66' });
    chip('TEETH AT HIS NECK', CX, CHIPY, T.teeth - .05, T.wriggles - .05, { size: 58, col: '#ff7a66' });
  }
  // 7 and 8. he runs; a kittypet should keep running; Rusty turns, and fights
  const slow = (t) => 1 - .8 * ease(t, T.kitty - .3, T.kitty + .2) * (1 - ease(t, T.rusty8 - .3, T.rusty8));
  const RUNV = 520;
  const runDist = (t) => { let d = 0; const t0 = T.wriggles, n = 60; if (t <= t0) return 0; const h = (t - t0) / n; for (let i = 0; i < n; i++) d += slow(t0 + (i + .5) * h) * h; return d * RUNV; };
  function run(t) {
    if (t < S.run || t >= FIGHT) return;
    const c = g(), d = runDist(t), off = d, m = ease(t, T.kitty - .3, T.kitty + .2);
    woods(t, off, .46);
    if (m > 0) { const gr = c.createRadialGradient(430, FY - 160, 160, 430, FY - 160, 900); gr.addColorStop(0, 'rgba(4,8,12,0)'); gr.addColorStop(1, `rgba(4,8,12,${.6 * m})`); c.fillStyle = gr; c.fillRect(0, 0, W, H); glow(340, FY - 180, 340, 'rgba(255,241,207,.9)', m * (.35 + .1 * Math.sin(t * 6))); }
    floor(340, FY, 330, 'rgba(110,140,220,.45)');
    const burst = ease(t, T.wriggles, T.wriggles + .35, E.out), rx = lerp(CX - 20, 340, burst);
    rustySide(rx, FY, 1.0, { run: 1, dist: d + 20, face: 'alarmed', lx: 1, earBack: .6 }, -1, Math.sin(t * 14) * .4);
    const gx = lerp(1340, 1110, ease(t, T.wriggles + .2, T.wriggles + 1.0));
    if (t > T.wriggles + .2) SK.at(gx, FY, 0, [-.98, .98], () => G.walk({ run: 1, dist: d * .95 / .98 + 300, face: 'snarl', lx: 1, blink: false }));
    grass(34, FY + 34, 26, 34, '#1d4027', 77, off * 1.3);
    chip('HE RUNS', CX, CHIPY, T.runs - .1, T.kitty - .3, { size: 62, col: '#cfe3ff' });
    chip('A KITTYPET SHOULD KEEP RUNNING', CX, CHIPY, T.kitty - .15, FIGHT - .05, { size: 50, col: '#cfe3ff' });
  }
  // 8 and 9. Rusty brakes, turns and lunges with his claws out, and the swipe knocks Graypaw onto his back; Graypaw tumbles
  //          over and sits up, grinning: a ThunderClan apprentice, on his first night out
  function fight(t) {
    if (t < FIGHT || t >= S.thief) return;
    const off = runDist(FIGHT), HIT = T.hit, up = T.sits, turnAt = T.turns, sp0 = HIT - .25;
    woods(t, off, .46);
    floor(CX, FY, 440, 'rgba(110,140,220,.45)');
    // Rusty
    if (t < turnAt) { // he brakes: front legs out, claws in the ground, sliding to a stop
      const br = ease(t, FIGHT, turnAt - .05), x = lerp(340, 300, E.out(ramp(t, FIGHT, turnAt)));
      rustySide(x, FY, 1.0, { brace: br, dist: runDist(FIGHT) + 20, face: 'annoyed', lx: 1, earBack: .6, puff: .4 * br }, -1, .3);
      dust(x + 80, FY, FIGHT + .05, 8, 1.1);
    } else if (t < sp0) { // he turns to face it, and gathers himself, fur up
      const f = ease(t, turnAt, turnAt + .12), sq = 1 - .12 * Math.sin(f * Math.PI), gth = ease(t, turnAt + .1, sp0);
      SK.at(300, FY, 0, [sq, 1], () => rustySide(0, 0, 1.0, { crouch: .35 + .25 * gth, dist: 875, face: 'annoyed', lx: 1, earBack: .75, puff: .8 }, 1, Math.sin(t * 9) * .2));
    } else if (t < HIT + .22) { // the lunge: his weight forward, forepaws up, claws out
      const u = ramp(t, sp0, HIT + .22), x = lerp(300, 385, E.out(u)), y = FY - 135 - Math.sin(u * Math.PI) * 45;
      rustyLeap(x, y, .95, 1, -.04 + .1 * u, Math.sin(t * 30) * .5);
    } else { // he lands, and stands over the spot, bristling
      const land = ease(t, HIT + .22, HIT + .4);
      rustySide(385, FY, 1.0, { crouch: .32 * (1 - land * .3) * (1 - ease(t, up, up + .6)), dist: 875, face: t < up + .4 ? 'annoyed' : 'worried', lx: 1, ly: t > up ? .1 : 0, earBack: .6 * (1 - ease(t, T.grinning, T.grinning + .8)), puff: .75 * (1 - ease(t, up, up + 1.2)) }, 1, Math.sin((t - HIT) * 14) * .4 * Math.exp(-Math.max(0, t - HIT) * 2));
      dust(415, FY, HIT + .22, 7, 1.0);
    }
    // Graypaw
    if (t < HIT) { // he charges in
      const gx = t < turnAt ? 1110 + Math.sin(t * 2) * 10 : lerp(1110, 905, ease(t, turnAt, HIT, E.in));
      SK.at(gx, FY, 0, [-.98, .98], () => G.walk({ run: 1, dist: runDist(FIGHT) * .95 / .98 + 300 + (t - FIGHT) * 520, face: 'snarl', lx: 1, blink: false }));
    } else if (t < T.tumbles) { // the swipe knocks him back onto his back, legs kicking
      const d = t - HIT, u = ease(t, HIT, HIT + .35, E.out), x = lerp(905, 975, u), hop = Math.sin(clamp(d / .35) * Math.PI) * 80;
      SK.at(x, FY - 120 - hop, -.25 * (1 - u), .9, () => SK.at(0, 120, 0, 1, () => G.flop({ kicking: .9 })));
    } else if (t < up - .05) { // he tumbles over
      const u = ramp(t, T.tumbles, up - .05), x = lerp(1015, 958, E.out(u)), spin = -TAU * .9 * E.out(u), hop = Math.sin(u * Math.PI) * 90;
      SK.at(x, FY - 120 - hop, spin, .85, () => SK.at(0, 120, 0, 1, () => G.flop({ kicking: .9 })));
    } else { const p = E.back(ramp(t, up - .05, up + .3)); SK.at(940, FY, 0, [.98 * (.7 + .3 * p), .98 * p], () => G.sit({ face: t < T.grinning - .1 ? 'happy' : 'cocky', lx: -.7, ly: 0, tilt: Math.sin(t * 2.2) * .04, blink: false })); }
    if (t < HIT + .25) SK.alpha(1 - ramp(t, HIT + .08, HIT + .22), () => { clash(680, FY - 260, HIT, 1.3); slash(670, FY - 290, HIT - .03, 1.6, -.65); }); // gone before he lands
    dust(950, FY, HIT + .3, 8, 1.2); dust(940, FY, up - .1, 7, 1.1);
    if (t > HIT + .35 && t < T.grinning + .6) for (let k = 0; k < 4; k++) { const an = t * 4 + k * TAU / 4; SK.sparkle(935 + Math.cos(an) * 80, FY - 480 + Math.sin(an) * 24, 30, (1 - ramp(t, T.grinning, T.grinning + .6)) * .9, k + 40, '#fff1a6'); }
    grass(34, FY + 34, 26, 34, '#1d4027', 77, off * 1.3);
    tag('GRAYPAW', t > T.apprentice - .15 ? 'THUNDERCLAN APPRENTICE' : null, 760, 600, ease(t, T.graypaw - .15, T.graypaw + .2), TH);
    chip('RUSTY TURNS…', CX, CHIPY, T.rusty8, T.fights - .15, { size: 60, col: '#ff7a66' });
    big('AND FIGHTS!', T.fights - .05, T.tumbles - .3, { size: 132, col: '#ff8a52', y: 640, italic: true, rot: -.05 });
    chip('…AND GRINS', CX, CHIPY, T.grinning - .15, T.graypaw - .1, { size: 58, col: GOLD });
    chip('HIS FIRST NIGHT OUT', CX, CHIPY, T.first9 - .15, S.thief - .05, { size: 56, col: TH });
  }
  // 9. (on the map) to a Clan, a stranger hunting on their land is a thief
  function thief(t) {
    if (t < S.thief || t >= S.watch) return;
    dim(.06);
    const c = g(), p = E.back(ramp(t, T.thief - .05, T.thief + .2));
    if (p > 0) {
      c.save(); c.translate(CX, 900); c.rotate(-.14); c.scale(p * (1 + .05 * Math.sin(t * 3)), p * (1 + .05 * Math.sin(t * 3))); c.globalAlpha = Math.min(1, p);
      c.lineJoin = 'round'; c.strokeStyle = '#ff4a3a'; c.lineWidth = 16; rr(c, -330, -120, 660, 240, 26); c.stroke();
      c.font = '700 210px "Oswald"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff4a3a'; c.fillText('THIEF', 0, 10); c.restore();
    }
    chip('A STRANGER, HUNTING ON CLAN LAND', CX, CHIPY, S.thief + .05, S.watch - .05, { size: 46, col: TH });
  }
  // 10. Graypaw wasn't alone: Bluestar and Lionheart, watching from the ferns; a test, for both of them.
  //     A third pair of eyes glows in the ferns between them for two seconds (Tigerclaw's); nobody says a word about it.
  function watch(t) {
    if (t < S.watch || t >= S.recall) return;
    const c = g(), k = ramp(t, S.watch, S.recall), ba = ease(t, T.bluestar - .3, T.bluestar + .2), la = ease(t, T.lionheart - .3, T.lionheart + .2), tst = ease(t, T.test - .2, T.test + .2);
    woods(t, runDist(T.rusty8), .5);
    zoomAt(CX, 1100, 1 + .05 * k, () => {
      c.save(); c.fillStyle = '#0c1a11'; c.beginPath(); c.moveTo(0, 700); c.quadraticCurveTo(CX, 650, W, 700); c.lineTo(W, 860); c.lineTo(0, 860); c.closePath(); c.fill(); c.restore();
      ferns(740, 7, .85, '#10261a', 61, t, 0);
      eyes([[280, 600, 1.1], [660, 600, 1.1]], T.alone - .1, 1 - ease(t, T.bluestar - .3, T.bluestar));
      // the third pair: big, amber, narrowed, in the ferns between and behind them
      const th = ease(t, T.third - .15, T.third + .1) * (1 - ramp(t, T.thirdEnd - .12, T.thirdEnd));
      if (th > 0) eyes([[470, 545, 1.9]], T.third - .15, th, '#ffb020', 1.9);
      if (ba > 0) SK.at(280, 770 - 60 * (1 - ba), 0, .6, () => BL.sit({ face: 'stern', lx: .3, ly: .7, blink: false }));
      if (la > 0) SK.at(660, 770 - 60 * (1 - la), 0, .6, () => LH.sit({ face: 'stern', lx: -.3, ly: .7, blink: false }));
      ferns(830, 8, .8, '#1a3a24', 31, t, t < T.bluestar ? ease(t, T.alone, T.alone + .3) * .6 : 0);
      floor(CX, FY, 440, 'rgba(110,140,220,.4)');
      rustySide(230, FY, .78, { dist: 875, face: 'worried', lx: 1, ly: -.4, earBack: .2 }, 1, Math.sin(t * 2) * .1);
      SK.at(850, FY, 0, .78, () => G.sit({ face: tst > .5 ? 'worried' : 'happy', lx: -.5, ly: -.3, earBack: tst * .3, blink: false }));
      const wa = ease(t, T.watching - .2, T.watching + .2);
      if (wa > 0) { dashLine([[300, 640], [330, FY - 300]], '#cfe3ff', wa, 9, t * 50); dashLine([[680, 640], [820, FY - 360]], '#cfe3ff', wa, 9, t * 50); }
      if (tst > 0) for (const [x, ph] of [[250, 0], [850, 1.5]]) { const q = .5 + .5 * Math.sin(t * 5 + ph); c.save(); c.globalAlpha = tst * (.5 + .4 * q); c.strokeStyle = GOLD; c.lineWidth = 8; c.beginPath(); c.ellipse(x, FY - 170, 200 + 12 * q, 200 + 12 * q, 0, 0, TAU); c.stroke(); c.restore(); }
      grass(34, FY + 34, 26, 34, '#1d4027', 77, runDist(T.rusty8) * 1.3);
    });
    tag('BLUESTAR', null, 280, 812, ba * (1 - ease(t, T.watching + .3, T.watching + .6)), '#9fc4ff');
    tag('LIONHEART', null, 660, 812, la * (1 - ease(t, T.watching + .3, T.watching + .6)), TH);
    chip('HE WASN’T ALONE', CX, CHIPY, T.alone - .15, T.bluestar - .3, { size: 58, col: '#cfe3ff' });
    chip('WATCHING FROM THE FERNS', CX, CHIPY, T.watching - .15, T.test - .25, { size: 54, col: '#cfe3ff' });
    chip('A TEST · FOR BOTH OF THEM', CX, CHIPY, T.test - .15, S.recall - .05, { size: 54, col: GOLD });
  }
  // 11 and 12. now, that red tail: chapter 6, the fox across the stream, and what Graypaw says about it
  function chapter6(t) {
    if (t < S.recall || t >= S.payoff) return;
    const c = g();
    if (t < S.card) { // that red tail, once more
      woods(t, 0, .5); ferns(FY - 10, 7, 1.05, '#12291a', 41, t, 0);
      const p = E.out(ramp(t, S.recall, S.recall + .4)), rx0 = lerp(420, 300, p), tip = rx0 + 416; foxTail(rx0, FY - 150, 1.15, .05, .9, { dir: -1 }); clump(rx0 - 10, FY - 40, 1.1, t);
      glow(tip, FY - 150, 220, 'rgba(255,250,235,.9)', .5 + .2 * Math.sin(t * 6));
      const q = .5 + .5 * Math.sin(t * 6); c.save(); c.strokeStyle = '#ff7a52'; c.lineWidth = 10; c.setLineDash([24, 14]); c.lineDashOffset = t * 60; c.beginPath(); c.arc(tip, FY - 150, 140 + 10 * q, 0, TAU); c.stroke(); c.restore();
      ferns(FY + 50, 6, 1.0, '#1b3824', 53, t, 0);
      chip('NOW, THAT RED TAIL', CX, CHIPY, S.recall + .05, S.card - .05, { size: 58, col: '#ff7a52' });
      return;
    }
    if (t < S.stream) { // the chapter card: a page turning over, a few moons on
      dim(.62);
      const p = E.back(ramp(t, S.card, S.card + .35)), wob = Math.sin(t * 2.2) * .02;
      c.save(); c.translate(CX, 860); c.rotate(-.04 + wob); c.scale(p, p);
      c.fillStyle = '#f1e6cf'; rr(c, -360, -230, 720, 460, 18); c.fill(); c.strokeStyle = 'rgba(60,40,20,.5)'; c.lineWidth = 4; rr(c, -336, -206, 672, 412, 12); c.stroke();
      c.fillStyle = '#5a3a1a'; c.font = '600 46px "Oswald"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('INTO THE WILD', 0, -120);
      c.fillStyle = '#1b1410'; c.font = '900 150px "Playfair Display"'; c.fillText('Chapter 6', 0, 30);
      c.strokeStyle = '#a8461c'; c.lineWidth = 6; c.beginPath(); c.moveTo(-160, 130); c.lineTo(160, 130); c.stroke();
      c.restore();
      foxTail(600, 1240, .6, -.08, .8, { dir: -1, a: p }); clump(596, 1300, .8, t);
      return;
    }
    // by day, by the river below the Falls: the fox and the two apprentices are drawn on the map (chapter6Figures), so the
    // camera's push toward the fox carries them; the words are the captions'
    tag('RUSTY, NOW FIREPAW', null, 330, 1180, ease(t, S.stream + .2, S.stream + .5) * (1 - ease(t, T.says - .4, T.says - .1)), TH);
    const fk = E.back(ramp(t, T.foxes - .1, T.foxes + .2)) * (1 - ease(t, T.glad - .3, T.glad - .1));
    if (fk > 0) { c.save(); c.translate(CX, 500); c.rotate(-.05); c.scale(fk, fk); c.fillStyle = 'rgba(120,10,10,.94)'; rr(c, -470, -80, 940, 160, 22); c.fill(); c.strokeStyle = '#ffd0c0'; c.lineWidth = 6; rr(c, -470, -80, 940, 160, 22); c.stroke(); c.restore(); SK.at(CX, 500, -.05, fk, () => caps('FOXES KILL YOUNG KITS', 0, 2, 76, { col: '#fff1e6', wt: 700, ls: 4 })); }
    chip('HIS FIRST FOX', CX, CHIPY, S.stream + .05, T.says - .3, { size: 58, col: '#ff8a52' });
  }
  // 13. the ambush that stopped him may be the only reason he's alive: the ambush held again, and what lay ahead of him
  function payoff(t) {
    if (t < S.payoff || t >= S.next) return;
    const c = g(), k = ramp(t, S.payoff, S.next), f = ease(t, S.payoff + .1, T.stopped);
    zoomAt(CX, 1050, 1.0 + .05 * k, () => heldAmbush(t, { k: .4 + .3 * k, fox: f, snarlAt: T.only - .2, rx: 650 }));
    { const gr = c.createRadialGradient(300, FY - 200, 200, 300, FY - 200, 1100); gr.addColorStop(0, 'rgba(4,8,12,0)'); gr.addColorStop(1, 'rgba(4,8,12,.55)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
    shade(0, 500, .8);
    if (f > .3) { c.save(); c.globalAlpha = ease(t, T.stopped, T.stopped + .4); c.strokeStyle = '#ff5a4a'; c.lineWidth = 10; c.setLineDash([26, 16]); c.lineDashOffset = t * 80; c.beginPath(); c.moveTo(360, FY - 330); c.quadraticCurveTo(300, FY - 470, 230, FY - 360); c.stroke(); c.restore(); }
    chip('WHAT HE WAS WALKING INTO', CX, CHIPY, S.payoff + .1, T.alive - .3, { size: 52, col: '#ff7a52' });
    big('ALIVE', T.alive - .05, S.next - .02, { size: 200, col: GOLD, y: 470 });
  }
  // 14. the next Short, and the ask
  function outro(t) {
    if (t < S.next) return;
    const c = g(), S0 = T.sub - .25;
    dim(.66);
    if (t < S0) {
      caps('NEXT', CX, 470, 60, { col: AMBER, ls: 12, wt: 700 });
      const row = (str, y, col, t0) => { const p = E.out(ramp(t, t0, t0 + .25)); if (p <= 0) return; c.save(); c.globalAlpha = p; c.translate(CX, y + (1 - p) * 40); c.font = '900 84px "Playfair Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 30; c.fillStyle = col; c.fillText(str, 0, 0); c.restore(); };
      row('Why does ThunderClan’s', 590, CREAM, S.next + .5); row('leader want a house cat?', 700, GOLD, T.leader - .1);
      glow(CX, 1030, 460, 'rgba(160,200,255,.9)', .45);
      SK.at(CX - 170, 1030 + Math.sin(t * 2) * 10, .05, 1.15, () => BL.head({ face: 'stern', lx: .8, ly: .3, blink: false }));
      SK.at(CX + 230, 1120 + Math.sin(t * 2.4 + 1) * 8, -.05, .8, () => R.head({ face: 'worried', lx: -.8, ly: -.3, blink: false }));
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

  /* ---------------------------------------------------------------- where we are, on top, and Rusty's tests */
  function strap(t) {
    const show = ease(t, S.house + .1, S.house + .4, E.out) * (1 - ease(t, S.next - .2, S.next));
    if (show <= 0) return;
    const c = g(), y = 132 - (1 - show) * 30, ch6 = t >= S.card && t < S.payoff, q = ch6 ? 'CHAPTER 6' : t >= S.payoff ? 'BACK TO THAT NIGHT' : 'TWOLEGPLACE';
    c.save(); c.globalAlpha = show; shade(0, 330, .8); c.fillStyle = 'rgba(6,13,18,.9)'; rr(c, CX - 482, y - 50, 964, 100, 16); c.fill(); c.fillStyle = AMBER; c.fillRect(CX - 482, y - 50, 9, 100); c.restore();
    c.save(); c.globalAlpha = show; c.fillStyle = AMBER; c.beginPath(); c.arc(CX - 410, y, 32, 0, TAU); c.fill(); c.restore();
    caps('2', CX - 410, y + 2, 44, { a: show, col: '#1b2530', wt: 700, ls: 0 });
    caps(q, CX + 30, y + 2, 48, { a: show, col: '#fff7e6', wt: 700, ls: 4 });
  }
  const TESTS = [[() => T.hit, 'FOUGHT BACK'], [null, 'SAID SORRY'], [null, 'KEPT UP'], [null, 'STOOD HIS GROUND']];
  function tally(t) {
    const a = ease(t, S.ambush - .1, S.ambush + .3) * (1 - ease(t, S.recall - .2, S.recall)); if (a <= 0) return;
    const c = g(), y = 258, pulse = ease(t, T.test - .2, T.test + .1) * (1 - ease(t, T.test + 1.4, T.test + 1.8));
    caps('RUSTY’S TESTS', 400, y, 44, { align: 'right', col: AMBER, a, ls: 4, wt: 700 });
    TESTS.forEach(([tf, label], i) => {
      const tt = tf ? tf() : 1e9, on = t >= tt, p = on ? E.back(ramp(t, tt, tt + .35)) : 0, px = 470 + i * 150, s = (on ? 1 + .25 * p * Math.max(0, 1 - (t - tt) / .6) : .9) * (1 + .12 * pulse * Math.sin(t * 8 + i));
      c.save(); c.globalAlpha = a; c.translate(px, y); c.scale(s, s);
      if (on) glow(0, 0, 90, 'rgba(255,200,80,.9)', .45);
      c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.fillStyle = on ? AMBER : 'rgba(10,18,24,.85)'; c.fill(); c.lineWidth = 5; c.strokeStyle = on ? AMBER : 'rgba(255,179,71,.55)'; c.stroke();
      c.fillStyle = on ? '#3a2208' : 'rgba(255,243,226,.5)'; c.beginPath(); c.ellipse(0, 9, 14, 11, 0, 0, TAU); c.fill(); for (const [dx, dy] of [[-15, -7], [-5.5, -15], [5.5, -15], [15, -7]]) { c.beginPath(); c.arc(dx, dy, 5.6, 0, TAU); c.fill(); }
      c.restore();
    });
    chip('TEST 1 · FOUGHT BACK', CX, CHIPY + 120, T.hit + .3, T.tumbles - .2, { size: 52, col: AMBER });
  }
  function overlay(t) {
    hook(t); bedScene(t); bowlScene(t); borderScene(t); dreamWoods(t); fenceSwing(t); smudge(t); wildEyes(t); jump(t); mouseScene(t); tailScene(t); ambush(t); run(t); fight(t); thief(t); watch(t); chapter6(t); payoff(t); outro(t);
    strap(t); tally(t);
    for (const k of Object.keys(S)) flash(S[k]);
    flash(2.5); flash(T.hits, '255,220,200', .09); flash(T.hit, '255,236,200', .09); flash(T.thief, '255,120,100', .08); flash(T.foxes, '255,140,110', .08);
  }

  SK.film({
    duration: DUR, camera, speedLines: false, fadeOut: .5, overlay,
    draw(t) { SK.image('map', MW / 2, MH / 2, MW, MH); grade(t); onTheMap(t); },
  });
})();
