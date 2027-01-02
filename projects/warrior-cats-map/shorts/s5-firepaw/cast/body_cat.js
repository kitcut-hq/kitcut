/* cast/body_cat.js -- SK.cast.body_cat: the one cat body of "Warrior Cats". Every cat of the series
   is this body in its own sheet: SK.cast.<name> = SK.cast.body_cat.make({name, col, ..., own}).
   What is here is shared by all of them, so a fix or a new ability made here reaches every cat and
   every episode. A cat's own file holds only what is its own: its sheet (colours, build, what it
   can do) and the pieces it draws itself (own(K) returns them by the same names: they take the
   shared pieces' place).
   Pieces: ink, flat, shape, tube, furTuft, pawC, blinking, mouthOpen, skull, ears, eyes, muzzle, head, side, collar, sit, bez, bushy, STRIDE, GAIT, body4, leap, flop, stand, walk, backHead, back, BACKPATCH, mane, bibSit, backMarks, tailMarks, charmSide, sitTailMarks, flankMarks, chestMarks, faceOf, bridgeMarks, cheekMarks, crownMarks, backHeadMarks, wetDo, shine, charmFront, backPatch, sideMarks. */
(function () {
  'use strict';
  const SK = window.SK;
  const { S, clamp, TAU } = SK;
  SK.cast = SK.cast || {};
  // a manner that changes nothing: the body as it moves by itself
  const NEUTRAL = { stride: 1, bounce: 1, pace: 1, tailSway: 1, tailSpeed: 1, tailLow: 0, headLow: 0, blinkEvery: 1, restFace: null, feel: 1, speak: 1 };
  function make(sheet) {
    const NAME = sheet.name, COL = sheet.col;
    // its manner: how this cat uses the body (hand_manner.py); kept on the sheet, so it can be read
    const M = sheet.manner = Object.assign({}, NEUTRAL, sheet.manner);

    let ink = (p, o) => SK.ink(p, o), wash = (p, c, o) => SK.wash(p, c, o);
    let flat = { dx: 0, dy: 0, tex: false };
    /* a filled shape with its crayon outline */
    let shape = (pts, col, seed, w = 5) => { wash(pts, col, { seed }); ink(pts, { w, seed: seed + 1 }); };
    /* a leg or tail: outline tube, then fur over it */
    let tube = (pts, wd, col, seed) => {
      ink(pts, { w: wd + 10, seed, jit: .6, taper: false, dbl: false });
      ink(pts, { w: wd, col, seed: seed + 1, jit: .6, taper: false, dbl: false });
    };
    /* a clump of bristling fur: three spikes in the fur's own colour, outlined, pointing along ang */
    let furTuft = (x, y, ang, len, col, seed) => {
      const c = Math.cos(ang), s = Math.sin(ang), n = -s, m = c, w = len * .5;
      const pts = [[x + n * w, y + m * w], [x + c * len * .7 + n * w * .5, y + s * len * .7 + m * w * .5], [x + n * w * .2, y + m * w * .2], [x + c * len, y + s * len], [x - n * w * .2, y - m * w * .2], [x + c * len * .7 - n * w * .5, y + s * len * .7 - m * w * .5], [x - n * w, y - m * w]];
      wash(pts, col, { seed, dx: 0, dy: 0 }); ink(pts.slice(0), { w: 3.4, seed: seed + 1, dbl: false });
    };
    let pawC = (x, y, r, seed, col = COL.cream) => { wash(S.ellC(x, y, r * 1.35, r), col, flat); ink(S.ell(x, y, r * 1.35, r), { w: 4.5, seed, dbl: false }); };
    /* the clock: a blink every ~3.4 s, closed for 0.13 s (seeded so cats never blink together) */
    function blinking(o, seed) {
      if (o.blink === false) return 0;
      if (typeof o.blink === 'number') return clamp(o.blink);
      const per = (3.4 + (seed % 7) * .17) * M.blinkEvery, ph = ((SK.T + seed * .37) % per) / per * per;
      return ph < .13 ? Math.sin(ph / .13 * Math.PI) : 0;
    }
    /* how open the mouth is: o.talk, else the cat's own voice (SK.talk(name)); a tired cat pants */
    function mouthOpen(o) {
      if (typeof o.talk === 'number') return { open: clamp(o.talk), wide: 0 };
      if (SK.talk) { const k = SK.talk(NAME); if (k && k.on) return { open: clamp(k.open * M.speak), wide: k.wide || 0 }; }
      if (o.tired > .05) return { open: clamp(o.tired) * (.28 + .16 * Math.sin(SK.T * 13)), wide: .2 }; // panting
      return { open: 0, wide: 0 };
    }
    /* the head's outline from the front: a round crown, and on each side the cheek tufts sticking
       out below the eyes, then the jaw. A cat's sheet may give its own (skull: the right half, top to chin) */
    function skull() {
      const R = sheet.skull || [[0, -84], [36, -82], [64, -72], [86, -54], [98, -32], [110, -20], [100, -8], [112, 8], [98, 18], [104, 34], [86, 46], [84, 62], [60, 68], [44, 82], [20, 86], [0, 88]];
      return R.concat(R.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
    }
    /* the ears, from the front. A cat's sheet: earInner (the inside's colour: a key of col), earFluff
       'fine' (thin pale hairs, not the thick fluff), earTuft (a tuft at the tip: a key of col) */
    function ears(o) {
      const back = clamp(o.earBack ?? (o.face === 'alarmed' ? .7 : 0));
      for (const sd of [-1, 1]) {
        // the ear turns back by rotating down and outward about its base, and shortens as it does
        SK.at(sd * 58, -64, sd * back * .95, [1, 1 - back * .35], () => {
          const tip = [sd * 6, -88];
          const outer = S.poly([[sd * 40, 16], tip, [-sd * 34, -2]], true);
          wash(outer, COL.fur, { seed: 10 + sd, dx: 0, dy: 0 });
          wash(S.poly([[sd * 26, 8], [sd * 6, -66], [-sd * 20, 0]], true), COL[sheet.earInner || 'shade'], { seed: 12 + sd, dx: 0, dy: 0, tex: false });
          // fluff curling out of the ear
          if (sheet.earFluff === 'fine') for (let k = 0; k < 3; k++) ink(S.line(-sd * (10 - k * 9), 4, sd * (2 + k * 6), -30 - k * 10, sd * 4), { w: 2.8, col: COL.cream, seed: 14 + k + sd, dbl: false });
          else for (let k = 0; k < 4; k++) ink(S.line(-sd * (14 - k * 9), 4, sd * (k * 6), -24 - k * 9, sd * 4), { w: 4, col: COL.earIn, seed: 14 + k + sd, dbl: false });
          ink(outer, { w: 5, seed: 18 + sd });
          if (sheet.earTuft) { // the tuft at the tip: a small soft flame of fur
            const tuft = S.poly([[sd * -2, -78], [sd * 2, -106], [sd * 6, -86], [sd * 12, -100], [sd * 12, -78]], true);
            wash(tuft, COL[sheet.earTuft], { seed: 20 + sd, dx: 0, dy: 0, tex: false }); ink(tuft, { w: 2.6, seed: 22 + sd, dbl: false });
          }
        });
      }
    }
    /* the eyes and brows, from the front: every face of every cat.
       Faces: neutral happy sad worried alarmed annoyed bored puzzled fierce snarl cocky stern warm blaze
       bliss gleeful spooky fond. o.lx, o.ly (-1..1) where the cat looks; o.gaze > 1 pushes the pupils
       further, so a look reads in a wide shot; o.blink; o.tired 0..1 heavy lids.
       A cat's sheet: eyeRy (how tall the eye: 21, 24 round), pupil 'round' (not a slit), eyeHappy (how
       much a happy eye widens), lashes 'flick' | 'two', brow 'pale' | 'bold' | 'line', browCol. */
    function eyes(o, seed) {
      const f = faceOf(o), bl = blinking(o, seed);
      const gz = o.gaze ?? 1; // o.gaze > 1: the pupils go further toward the eye's edge, so a look reads in a wide shot
      const lx = clamp(o.lx ?? 0, -1, 1) * 6 * gz, ly = clamp(o.ly ?? (f === 'sad' ? .8 : 0), -1, 1) * 5 * Math.min(gz, 1.25);
      const round = sheet.pupil === 'round';
      for (const sd of [-1, 1]) {
        const ex = sd * 40, ey = -8;
        if (f === 'bliss') { // squeezed shut in happy upturned arcs
          ink(S.arc(ex, ey + 8, 20, Math.PI * 1.1, Math.PI * 1.9), { w: 5, seed: 30 + sd, dbl: false });
          continue;
        }
        const big = f === 'alarmed' ? 1.18 : f === 'happy' ? (sheet.eyeHappy ?? 1.05) : f === 'gleeful' ? 1.08 : 1;
        let lid = f === 'fierce' ? .32 : f === 'bored' ? .5 : f === 'annoyed' ? .38 : f === 'cocky' ? .42 : f === 'snarl' ? .25 : f === 'stern' ? .3 : f === 'warm' ? .32 : f === 'spooky' ? .45 : f === 'fond' ? .42 : 0; // how much of the eye the upper lid hides
        lid = Math.max(Math.min(.9, lid * M.feel), bl, .5 * clamp(o.tired ?? 0));
        const rx = 25 * big, ry = (sheet.eyeRy ?? 21) * big;
        if (lid > .96) { ink(S.arc(ex, ey + ry * .2, rx * .9, Math.PI * .05, Math.PI * .95, ry * .25), { w: 5, seed: 32 + sd, dbl: false }); continue; }
        if (f === 'blaze') wash(S.ellC(ex, ey, rx * 1.9, ry * 1.9), COL.eye, { dx: 0, dy: 0, tex: false, alpha: .35 }); // the eyes burn
        wash(S.ellC(ex, ey, rx, ry, sd * .12), COL.eye, flat);
        wash(S.ellC(ex, ey + ry * .35, rx * .9, ry * .45, sd * .12), COL.eyeDk, { dx: 0, dy: 0, tex: false });
        // the pupil: a black slit (or a round one), a small dot when alarmed
        if (f === 'alarmed') wash(S.ellC(ex + lx, ey + ly, 5, round ? 5 : 6), SK.C.ink, flat);
        else wash(S.ellC(ex + lx, ey + ly, round ? 10 : 5.5, round ? 12 : 15), SK.C.ink, flat);
        const ctx = SK.ctx(); ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(ex + lx + 7, ey + ly - 8, f === 'happy' ? 5.5 : 4.2, 0, TAU); ctx.fill();
        if (f === 'happy') { ctx.beginPath(); ctx.arc(ex + lx - 8, ey + ly + 7, 2.6, 0, TAU); ctx.fill(); }
        if (lid > 0) { // the upper lid, in fur, coming down flat
          const ly0 = ey - ry - 2, ly1 = ey - ry + lid * ry * 2;
          wash(S.poly([[ex - rx - 3, ly0], [ex + rx + 3, ly0], [ex + rx + 3, ly1], [ex - rx - 3, ly1]], true), COL.fur, flat);
          ink(S.line(ex - rx, ly1, ex + rx, ly1 - sd * 2), { w: 5, seed: 34 + sd, dbl: false });
        }
        ink(S.ell(ex, ey, rx, ry, -2.3, .32, sd * .12), { w: 4.5, seed: 36 + sd, dbl: false });
        if (sheet.lashes === 'flick') ink(S.path([['M', ex + sd * (rx - 2), ey - ry * .5], ['Q', ex + sd * (rx + 10), ey - ry * .8, ex + sd * (rx + 16), ey - ry * 1.1]]), { w: 4, seed: 37 + sd, dbl: false }); // a flick of lash
        else if (sheet.lashes === 'two') for (let k = 0; k < 2; k++) ink(S.line(ex + sd * rx * .92, ey - ry * (.45 - k * .3), ex + sd * (rx + 13), ey - ry * (.7 - k * .3) - 4), { w: 3.4, seed: 37 + sd + k * 3, dbl: false }); // two lashes
      }
      // the brows: short strokes whose slant says the mood
      const B = { stern: [.36, 6], warm: [-.12, -3], blaze: [.66, 13], fierce: [.6, 12], cocky: [.18, 2], snarl: [.5, 10], neutral: [0, 0], sad: [-.4, -2], happy: [-.15, -4], bored: [.05, 4], annoyed: [.42, 8], worried: [-.45, -6], alarmed: [-.25, -14], bliss: [-.2, -4], gleeful: [-.3, -16], spooky: [.3, 2], fond: [-.1, -2] }[f] || [0, 0];
      for (const sd of [-1, 1]) {
        const bx = sd * 40, by = -44 + B[1] * M.feel + (f === 'puzzled' && sd > 0 ? -18 : 0), a = B[0] * M.feel * sd + (f === 'puzzled' && sd > 0 ? -.25 : 0);
        if (sheet.brow === 'line') ink(S.line(bx - 18 * Math.cos(a), by + 18 * Math.sin(a) * sd * sd, bx + 18 * Math.cos(a), by - 18 * Math.sin(a), -2), { w: 4.2, seed: 38 + sd, dbl: false });
        else if (sheet.brow === 'bold') { // thick and bold
          const br = S.path([['M', bx - 28 * Math.cos(a), by + 24 * Math.sin(a) + 2], ['Q', bx, by - 16 - 3 * Math.abs(a), bx + 28 * Math.cos(a), by - 24 * Math.sin(a) - 2], ['Q', bx + 4, by + 16, bx - 28 * Math.cos(a), by + 24 * Math.sin(a) + 2]]);
          wash(br, COL[sheet.browCol || 'brow'], { seed: 38 + sd, dx: 0, dy: 0, tex: false }); ink(br, { w: 2.4, seed: 39 + sd, dbl: false });
        } else { // slim and pale: fur over the eye, no outline
          const br = S.path([['M', bx - 24 * Math.cos(a), by + 20 * Math.sin(a) + 4], ['Q', bx, by - 10 - 3 * Math.abs(a), bx + 24 * Math.cos(a), by - 20 * Math.sin(a)], ['Q', bx + 2, by + 8, bx - 24 * Math.cos(a), by + 20 * Math.sin(a) + 4]]);
          wash(br, COL[sheet.browCol || 'brow'], { seed: 38 + sd, dx: 0, dy: 0, tex: false });
        }
      }
    }
    /* the muzzle, nose and mouth, from the front: every face of every cat. The mouth follows the cat's
       own voice (mouthOpen); o.tongue 0..1 sticks the tongue out ('bleh').
       A cat's sheet: muzzleCol (the patch round the mouth: a key of col, or false for none), nose
       'round'. The open mouth is a cat's: the lip drawn up in a soft M, the corners pulled back, fangs
       in a snarl -- never a round O. Its own mark: bridgeMarks() on the bridge of the nose. */
    function muzzle(o) {
      const f = faceOf(o), m = mouthOpen(o);
      if (sheet.muzzleCol !== false) {
        const mz = S.path([['M', -40, 22], ['Q', -28, 4, -8, 12], ['Q', 0, 8, 8, 12], ['Q', 28, 4, 40, 22], ['Q', 46, 52, 0, 70], ['Q', -46, 52, -40, 22]]);
        wash(mz, COL[sheet.muzzleCol || 'furLt'], { seed: 50, dx: 0, dy: 0 });
      }
      if (f === 'bliss' || f === 'happy' || f === 'fond') for (const sd of [-1, 1]) wash(S.ellC(sd * 56, 16, 14, 8), COL.blush, { dx: 0, dy: 0, tex: false, alpha: .7 });
      bridgeMarks();
      const nose = sheet.nose === 'round' ? S.path([['M', -11, 4], ['Q', 0, 0, 11, 4], ['Q', 8, 16, 0, 18], ['Q', -8, 16, -11, 4]]) : S.poly([[-10, 6], [10, 6], [0, 17]], true);
      wash(nose, COL.nose, flat); ink(nose, { w: 3.5, seed: 52, dbl: false });
      ink(S.line(0, 17, 0, 26), { w: 3.2, seed: 53, dbl: false });
      if (f === 'snarl') m.open = Math.max(m.open, .9); // the ambush: mouth wide open
      if (m.open > .06) { // the open mouth as a cat's snarl, wide and low: the upper lip drawn up in a soft M under
        // the nose, the corners pulled back, the jaw dropping in a shallow curve; fangs top and bottom, the tongue low
        // (a round O read as unnatural: owner, 2026-11-24)
        const sn = f === 'snarl' || m.wide > .5, w = (17 + m.wide * 9) * (sn ? 1.2 : 1), h = (3 + m.open * 18) * (sn ? 1.15 : 1);
        const top = 26, cy = top + 3 + h * .12, bot = top + h + 2;
        const mo = S.path([['M', -w, cy], ['Q', -w * .5, top - 4, 0, top + 1], ['Q', w * .5, top - 4, w, cy], ['Q', w * .72, bot, 0, bot], ['Q', -w * .72, bot, -w, cy]]);
        wash(mo, COL.mouth, flat);
        if (h > 9) SK.at(0, 0, 0, 1, () => { const c = SK.ctx(); c.save(); c.beginPath(); mo.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip(); wash(S.ellC(0, bot - 1, w * .55, Math.min(9, h * .3)), COL.tongue, flat); c.restore(); });
        if (sn && h > 7) for (const sd of [-1, 1]) {
          const ux = sd * w * .52, uy = top - 1, fl = Math.min(13, 4 + h * .35);
          const up = S.poly([[ux - 4.5, uy + 1], [ux + 4.5, uy + 1], [ux + sd * 1, uy + fl]], true); wash(up, '#fbfaf6', flat); ink(up, { w: 2, seed: 54 + sd, dbl: false });
          const lx2 = sd * w * .42, ly2 = bot - 2 - Math.abs(lx2) / w * 3;
          const lo = S.poly([[lx2 - 3.5, ly2], [lx2 + 3.5, ly2], [lx2, ly2 - Math.min(9, 3 + h * .22)]], true); wash(lo, '#fbfaf6', flat); ink(lo, { w: 1.8, seed: 56 + sd, dbl: false });
        }
        ink(mo, { w: 3.6, seed: 54, dbl: false });
      } else if (f === 'cocky') { // the smirk
        ink(S.path([['M', -14, 28], ['Q', 4, 36, 22, 22]]), { w: 4, seed: 55, dbl: false });
        // no fang: on screen a lone tooth under the lip read as a broken face (owner, 2026-11-19)
      } else if (f === 'gleeful') { // the storyteller's big grin
        ink(S.path([['M', -26, 26], ['Q', 0, 50, 26, 26]]), { w: 4, seed: 55, dbl: false });
      } else if (f === 'spooky') { // a slow sly smile to one side
        ink(S.path([['M', -12, 30], ['Q', 6, 34, 20, 22]]), { w: 3.8, seed: 55, dbl: false });
      } else if (f === 'happy' || f === 'bliss' || f === 'fond') {
        ink(S.arc(-9, 24, 10, .2, Math.PI - .4), { w: 3.6, seed: 55, dbl: false });
        ink(S.arc(9, 24, 10, .4, Math.PI - .2), { w: 3.6, seed: 56, dbl: false });
      } else if (f === 'sad') { // the corners of the mouth turned down
        ink(S.arc(0, 40, 13, Math.PI * 1.15, Math.PI * 1.85), { w: 3.6, seed: 57, dbl: false });
      } else if (f === 'fierce' || f === 'blaze') { // teeth bared, gritted
        const tb = S.rrect(-22, 26, 44, 16, 5); wash(tb, '#fbfaf6', flat); ink(tb, { w: 3.6, seed: 57, dbl: false });
        for (let k = -1; k <= 1; k++) ink(S.line(k * 11, 27, k * 11, 41), { w: 2.2, seed: 58 + k, dbl: false });
        ink(S.line(-22, 34, 22, 34), { w: 2, seed: 61, dbl: false });
      } else if (f === 'stern') { // a firm mouth, the corners a touch down
        ink(S.path([['M', -15, 36], ['Q', 0, 31, 15, 36]]), { w: 3.8, seed: 57, dbl: false });
      } else if (f === 'warm') { // a soft closed smile
        ink(S.arc(-8, 25, 9, .25, Math.PI - .35), { w: 3.6, seed: 55, dbl: false }); ink(S.arc(8, 25, 9, .35, Math.PI - .25), { w: 3.6, seed: 56, dbl: false });
      } else if (f === 'annoyed') {
        ink(S.line(-14, 34, 14, 34, 4), { w: 3.8, seed: 57, dbl: false });
      } else if (f === 'worried' || f === 'bored' || f === 'puzzled') { // a small wavy mouth
        ink(S.poly([[-13, 32], [-6, 28], [0, 32], [6, 28], [13, 32]]), { w: 3.4, seed: 58, dbl: false });
      } else if (f === 'alarmed') {
        ink(S.ell(0, 34, 6, 7), { w: 3.4, seed: 59, dbl: false });
      } else {
        ink(S.arc(-7, 25, 7, .3, Math.PI - .3), { w: 3.4, seed: 60, dbl: false });
        ink(S.arc(7, 25, 7, .3, Math.PI - .3), { w: 3.4, seed: 61, dbl: false });
      }
      const tg = clamp(o.tongue ?? 0); // 'bleh': the tongue stuck out and down over the chin (disgust)
      if (tg > 0) {
        const L = 10 + tg * 30, tp = S.path([['M', -13, 30], ['Q', -16, 30 + L, 0, 34 + L], ['Q', 16, 30 + L, 13, 30], ['Z']]);
        wash(S.ellC(0, 31, 16, 6), COL.mouth, flat); wash(tp, COL.tongue, flat); ink(tp, { w: 3.4, seed: 67, dbl: false });
        ink(S.line(0, 34, 0, 26 + L * .8), { w: 2.2, col: '#c25a68', seed: 68, dbl: false });
      }
      // whisker dots and whiskers
      const ctx = SK.ctx(); ctx.fillStyle = SK.C.ink;
      for (const sd of [-1, 1]) for (const [x, y] of [[16, 26], [24, 20], [26, 30]]) { ctx.beginPath(); ctx.arc(sd * x, y, 2, 0, TAU); ctx.fill(); }
      for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) ink(S.line(sd * 46, 20 + k * 7, sd * 128, 6 + k * 16, 3), { w: 2.2, seed: 62 + k + sd * 4, dbl: false, alpha: .7 });
      if (f === 'worried') { // the bead of sweat at the temple
        const dp = S.path([['M', 78, -56], ['Q', 90, -36, 80, -30], ['Q', 70, -36, 78, -56]]);
        wash(dp, '#cfe8f6', flat); ink(dp, { w: 3, seed: 66, dbl: false });
      }
    }
    /* ------------------------------------------------------------------ the front head */
    /* the head from the front, centred. A cat's sheet: mane, faceCol (the face's ground colour: a key
       of col), cheeks 'shaggy', eyeSeed (so cats never blink together). Its own marks are the cat's:
       cheekMarks() on the cheeks and crownMarks() over the crown and brow. o.bristle 0..1: the mane up */
    function head(o = {}) {
      if (sheet.mane) mane(470, clamp(o.bristle ?? 0));
      ears(o);
      const sk = skull();
      wash(sk, COL[sheet.faceCol || 'fur'], { seed: 40, dx: 0, dy: 0 });
      cheekMarks();
      crownMarks();
      ink(sk, { w: 5.5, seed: 43 });
      muzzle(o);
      eyes(o, sheet.eyeSeed ?? 13);
    }
    /* ------------------------------------------------------------------ the profile head (facing right) */
    /* the head from the side, centred, facing right: every face of every cat (as the front head knows
       them). A cat's sheet: earTuft, mane, jawSide (the jaw's own tufts: path segments), pupil 'round',
       browSide (the brow's weight: 6; 7 bold; 4 a plain ink line). Its own marks: sideMarks(). */
    function side(o = {}) {
      const f = faceOf(o), m = mouthOpen(o), bl = blinking(o, 9);
      if (f === 'snarl') m.open = Math.max(m.open, 1); // the leap's roar, in profile too
      const back = clamp(o.earBack ?? (f === 'alarmed' ? .6 : 0));
      // the far ear, then the near ear
      const ear = (bx, s, seed) => SK.at(bx, -62, -back * .9, 1, () => {
        const tx = -4 + back * -30, ty = -78 + back * 40; // the tip: broad ears, as in front
        const out = S.poly([[-36, 16], [tx, ty], [34, 8]], true);
        wash(out, s ? COL.fur : COL.shade, { seed, dx: 0, dy: 0 });
        if (s) wash(S.poly([[-20, 8], [tx * .9, ty * .78], [18, 4]], true), COL.earIn, { seed: seed + 1, dx: 0, dy: 0, tex: false });
        ink(out, { w: 5, seed: seed + 2 });
        if (sheet.earTuft) {
          const tuft = S.poly([[tx - 7, ty + 8], [tx - 2, ty - 18], [tx + 3, ty], [tx + 9, ty - 12], [tx + 8, ty + 8]], true);
          wash(tuft, COL[sheet.earTuft], { seed: seed + 3, dx: 0, dy: 0, tex: false }); ink(tuft, { w: 2.4, seed: seed + 4, dbl: false });
        }
      });
      if (sheet.mane) { const P = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * .35 + i / 18 * Math.PI * 1.15, r = i % 2 ? 108 : 138; P.push([-20 + Math.cos(a) * r, 4 + Math.sin(a) * r * .9]); } // the mane, behind the jaw
        wash(P, COL.fur, { seed: 480, dx: 0, dy: 0 }); ink(P, { w: 5, seed: 481 }); }
      ear(20, 0, 140); ear(-22, 1, 144);
      // the skull and the muzzle reaching right; tufts at the back of the jaw
      const hd = S.path([['M', -80, -6], ['Q', -88, -74, -16, -84], ['Q', 52, -86, 70, -34], ['Q', 94, -22, 100, 4], ['Q', 100, 30, 68, 36], ['Q', 40, 60, -4, 58]]
        .concat(sheet.jawSide || [['L', -26, 78], ['L', -38, 56], ['L', -64, 74], ['L', -62, 46], ['L', -98, 54], ['L', -80, 28]], [['Q', -76, 16, -80, -6]]));
      wash(hd, COL.fur, { seed: 148, dx: 0, dy: 0 });
      for (let k = 0; k < 4; k++) ink(S.line(-70 + k * 4, -22 + k * 16, -50 + k * 4, -10 + k * 16, 3), { w: 4.4, col: COL.shade, seed: 149 + k * 7, dbl: false, alpha: .8 });
      const mz = S.path([['M', 50, 4], ['Q', 84, -8, 97, 6], ['Q', 98, 28, 68, 34], ['Q', 44, 51, 22, 53], ['Q', 14, 36, 26, 20], ['Q', 34, 6, 50, 4]]); // inside the jaw line: the old patch hung below it (owner, 2026-11-20)
      wash(mz, COL.cream, { seed: 150, dx: 0, dy: 0 });
      sideMarks();
      ink(hd, { w: 5.5, seed: 153 });
      // the nose at the tip, the mouth under it
      const nose = S.poly([[90, -8], [102, -4], [96, 6]], true); wash(nose, COL.nose, flat); ink(nose, { w: 3.4, seed: 154, dbl: false });
      if (m.open > .06) {
        const h = 4 + m.open * 18;
        const mo = S.path([['M', 96, 14], ['L', 58, 22], ['Q', 66, 22 + h, 92, 18 + h * .5], ['Z']]);
        wash(mo, COL.mouth, flat); ink(mo, { w: 3.4, seed: 155, dbl: false });
      } else if (f === 'fierce' || f === 'blaze') { const tb = S.poly([[94, 12], [62, 18], [64, 30], [92, 24]], true); wash(tb, '#fbfaf6', flat); ink(tb, { w: 3.2, seed: 156, dbl: false }); for (let k = 0; k < 3; k++) ink(S.line(70 + k * 8, 18, 70 + k * 8, 28), { w: 2, seed: 170 + k, dbl: false }); }
      else ink(S.path([['M', 96, 12], ['Q', 86, 24, 70, 22]]), { w: 3.4, seed: 156, dbl: false });
      for (let k = 0; k < 3; k++) ink(S.line(70, 16 + k * 6, 150, 4 + k * 14, 2), { w: 2.2, seed: 157 + k, dbl: false, alpha: .7 });
      // the eye: an almond seen from the side, the pupil looking ahead
      const ex = 34, ey = -18, round = sheet.pupil === 'round';
      if (f === 'bliss') ink(S.arc(ex, ey + 6, 15, Math.PI * 1.1, Math.PI * 1.9), { w: 5, seed: 160, dbl: false });
      else {
        let lid = Math.max(f === 'stern' ? .3 : f === 'warm' ? .32 : f === 'fierce' ? .32 : f === 'bored' ? .5 : f === 'annoyed' ? .38 : 0, bl, .5 * clamp(o.tired ?? 0));
        if (lid > .96) ink(S.arc(ex, ey + 4, 15, Math.PI * .05, Math.PI * .95, 5), { w: 5, seed: 161, dbl: false });
        else {
          const big = f === 'alarmed' ? 1.15 : 1;
          wash(S.ellC(ex, ey, 20 * big, 21 * big, .2), COL.eye, flat);
          wash(S.ellC(ex + 5 + (o.lx ?? 0) * 3, ey + (o.ly ?? 0) * 4, f === 'alarmed' ? 4 : round ? 8 : 4.5, f === 'alarmed' ? 5 : round ? 11 : 12), SK.C.ink, flat);
          const ctx = SK.ctx(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 9, ey - 7, 3.6, 0, TAU); ctx.fill();
          if (lid > 0) { const y1 = ey - 18 + lid * 36; wash(S.poly([[ex - 20, ey - 20], [ex + 20, ey - 20], [ex + 20, y1], [ex - 20, y1]], true), COL.fur, flat); ink(S.line(ex - 16, y1, ex + 18, y1 - 2), { w: 4.6, seed: 162, dbl: false }); }
          ink(S.ell(ex, ey, 20 * big, 21 * big, -2.3, .32, .2), { w: 4.4, seed: 163, dbl: false });
        }
        const B = { stern: .36, blaze: .66, warm: -.1, fierce: .6, neutral: 0, happy: -.15, bored: .05, annoyed: .4, worried: -.4, alarmed: -.25 }[f] || 0;
        const bw = sheet.browSide ?? 6;
        ink(S.line(ex - 14, ey - 30 - B * 14, ex + 14, ey - 30 + B * 14, -2), bw === 4 ? { w: 4, seed: 164, dbl: false } : { w: bw, col: COL.brow, seed: 164, dbl: false });
      }
    }
    /* ------------------------------------------------------------------ the collar */
    /* a house cat's collar (a cat whose sheet says collar: 'bell' -- a buckle and a bell -- or anything
       else, and then charmFront draws what hangs from it); a Clan cat has none */
    function collar(cx, cy, rx, ry, seed, front = true) {
      if (!sheet.collar || SK.NO_COLLAR) return; // SK.NO_COLLAR: a film draws him without it (a dream, or after it snaps)
      ink(S.arc(cx, cy, rx, Math.PI * .08, Math.PI * .92, ry), { w: 15, col: SK.C.ink, seed, dbl: false, taper: false });
      ink(S.arc(cx, cy, rx, Math.PI * .1, Math.PI * .9, ry), { w: 10, col: COL.collar, seed: seed + 1, dbl: false, taper: false });
      if (!front) return;
      if (sheet.collar !== 'bell') return charmFront(cx, cy, rx, ry, seed);
      const bx = cx - rx * .62, by = cy + ry * .78;
      shape(S.rrect(bx - 11, by - 9, 22, 16, 4), COL.buckle, seed + 2, 3);
      const bly = cy + ry + 14;
      ink(S.line(cx, cy + ry, cx, bly - 9), { w: 3, seed: seed + 4, dbl: false });
      wash(S.ellC(cx, bly, 12, 12), COL.bell, flat); ink(S.ell(cx, bly, 12, 12), { w: 3.4, seed: seed + 5, dbl: false });
      ink(S.line(cx - 7, bly + 3, cx + 7, bly + 3), { w: 2.6, seed: seed + 6, dbl: false });
      const ctx = SK.ctx(); ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(cx - 4, bly - 5, 3, 0, TAU); ctx.fill();
    }
    /* ------------------------------------------------------------------ sit (front) */
    /* sitting, facing us; the origin is on the ground between the front paws. One for every cat.
       What a cat's sheet says of it: shag (how shaggy its sides are at rest, 0..1), ruff (a spiky ruff
       at the top of the chest), bibCol / bibHairs (the bib down the chest), legs (the front legs'
       colour: a key of col), headSit (the head's size), belly 'plump', sitTail (the tail's width),
       tailLine (false: no dark line at the tail's tip), tailTip (the hanging tail's tip: a key of col),
       perchShag. Its own marks are the cat's: sitTailMarks(sw) on the tail, flankMarks() on the sides,
       chestMarks() on the chest; bibSit() is the bib itself, for a cat whose bib is its own shape.
       o.reach [x, y]: the paw stretched out to that point. */
    function sit(o = {}) {
      const T = SK.T, sw = Math.sin(T * 1.3 * M.tailSpeed + (SK.LIVE_ON ? (sheet.eyeSeed ?? 13) * .9 : 0)) * 10 * M.tailSway * (SK.LIVE_ON ? 2.6 : 1), br = (Math.sin(T * 2.1) + 1) * .5, up = clamp(o.up ?? 0);
      const plump = sheet.belly === 'plump', legCol = COL[sheet.legs || 'fur'];
      if (o.perch) { // perched: the tail hangs down over the edge, swinging a little
        const hs = Math.sin(T * 1.1 * (SK.LIVE_ON ? M.tailSpeed + .3 : 1) + (SK.LIVE_ON ? (sheet.eyeSeed ?? 13) * .9 : 0)) * 14 * (SK.LIVE_ON ? 2.6 : 1);
        const hang = bez([76, -24], [134, 40], [112 + hs * .4, 140]).concat(bez([112 + hs * .4, 140], [100 + hs, 210], [122 + hs, 250]).slice(1));
        bushy(hang, 30, 18, COL.fur, 200, sheet.perchShag ?? 3);
        const tp = hang[hang.length - 1]; wash(S.ellC(tp[0] + 2, tp[1] + 12, 19, 22), COL[sheet.tailTip || 'shadeDk'], { seed: 205, dx: 0, dy: 0 }); ink(S.ell(tp[0] + 2, tp[1] + 12, 19, 22, -.4, .5), { w: 4, seed: 206, dbl: false });
      } else {
        // the tail behind, curling round to lie in front of the paws
        const tail = S.path([['M', 70, -40], ['Q', 168 + sw, -30, 140, 2], ['Q', 90, 26, -60 + sw * .4, 12]]);
        tube(tail, sheet.sitTail ?? 40, COL.fur, 200);
        sitTailMarks(sw);
        if (sheet.tailLine !== false) ink(S.line(-50 + sw * .4, 2, -66 + sw * .4, 22), { w: 10, col: COL.shadeDk, seed: 207, dbl: false });
      }
      // the haunches and body: a slim pear (a plump cat's is wider), shade over the back and the far side
      const body = S.path(plump
        ? [['M', -58, -246], ['Q', -138, -150, -126, -40], ['Q', -116, 6, -46, 6], ['L', 46, 6], ['Q', 116, 6, 126, -40], ['Q', 138, -150, 58, -246], ['Q', 0, -266, -58, -246]]
        : [['M', -50, -250], ['Q', -112, -150, -104, -40], ['Q', -96, 4, -40, 6], ['L', 40, 6], ['Q', 96, 4, 104, -40], ['Q', 112, -150, 50, -250], ['Q', 0, -268, -50, -250]])
        .map(([x, y]) => [x * (1 + br * (plump ? .025 : .02)), y * (1 + br * .02)]);
      wash(body, COL.fur, { seed: 210 });
      wash(S.path([['M', -60, -236], ['Q', -112, -150, -104, -40], ['Q', -96, 0, -66, 4], ['Q', -78, -120, -44, -230]]), COL.shade, { seed: 211, dx: 0, dy: 0, alpha: .85 });
      wash(S.path([['M', 66, -200], ['Q', 108, -130, 104, -40], ['Q', 98, -4, 76, 2], ['Q', 92, -110, 62, -190]]), COL.shade, { seed: 212, dx: 0, dy: 0, alpha: .55 });
      bibSit();
      flankMarks();
      ink(body, { w: 5.5, seed: 218 });
      const puffS = Math.max(sheet.shag ?? .1, clamp(o.puff ?? 0));
      if (puffS > 0) for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) { const y = -226 + k * 28, x = sd * (52 + Math.sin(k / 7 * Math.PI) * 54); furTuft(x - sd * 6, y, sd > 0 ? -.3 : Math.PI + .3, 16 + puffS * 22 * (k % 2 ? .75 : 1), sd < 0 ? COL.shade : COL.fur, 250 + k * 3 + (sd + 1) * 20); }
      // the front legs: two rounded legs, each outlined, the shade between them where they part; the
      // viewer's-right one is up beside the face when the cat waves (o.wave)
      const reach = Array.isArray(o.reach) ? o.reach : null; // the paw stretched out to a point (clapped over another cat's mouth)
      const raise = !!(o.lick || o.chin || reach), wave = raise ? 1 : clamp(o.wave ?? 0), lean = clamp(o.lean ?? 0); // lick/chin: the paw up at the face
      wash(S.poly([[-13, -150], [13, -150], [9, -8], [-9, -8]], true), COL.shadeDk, { seed: 219, dx: 0, dy: 0, tex: false, alpha: .5 });
      for (const [x, s, sd] of [[-31, 220, -1], [31, 222, 1]]) {
        if (sd > 0 && wave > 0) continue;
        const lg = S.path([['M', x - 20, -150], ['Q', x - 21 - sd * 3, -80, x - 15, -8], ['L', x + 15, -8], ['Q', x + 20 - sd * 3, -80, x + 19, -150], ['Z']]);
        wash(lg, legCol, { seed: s, dx: 0, dy: 0 }); ink(S.path([['M', x - 20, -130], ['Q', x - 21 - sd * 3, -80, x - 15, -10]]), { w: 4.6, seed: s + 1, dbl: false }); ink(S.path([['M', x + 19, -130], ['Q', x + 20 - sd * 3, -80, x + 15, -10]]), { w: 4.6, seed: s + 2, dbl: false });
      }
      pawC(-31, -6, 19, 226); if (!wave) pawC(31, -6, 19, 227);
      // the fluffy cream ruff at the top of the chest, spiking out over the body's line
      if (sheet.ruff) {
        const ruff = [[-54, -236], [-66, -214], [-46, -212], [-58, -190], [-34, -196], [-30, -172], [-12, -186], [0, -164], [12, -186], [30, -172], [34, -196], [58, -190], [46, -212], [66, -214], [54, -236]];
        wash(S.poly(ruff, true), COL.cream, { seed: 228, dx: 0, dy: 0 }); ink(S.poly(ruff.slice(1, -1)), { w: 3.6, seed: 229, dbl: false });
      }
      chestMarks();
      // the neck: fur that stretches up to the head, so lifting it to look up never leaves a gap
      const nt = -300 - up * 22 + lean * 48;
      const neck = S.path([['M', -50, -236], ['Q', -54, (nt - 236) / 2, -44, nt], ['L', 44, nt], ['Q', 54, (nt - 236) / 2, 50, -236], ['Z']]);
      wash(neck, COL.cream, { seed: 231, dx: 0, dy: 0 });
      ink(S.path([['M', -50, -236], ['Q', -54, (nt - 236) / 2, -44, nt]]), { w: 5, seed: 232, dbl: false });
      ink(S.path([['M', 50, -236], ['Q', 54, (nt - 236) / 2, 44, nt]]), { w: 5, seed: 233, dbl: false });
      collar(0, -232 + lean * 44 + br * -3, 52, 15, 230); // a leaning head brings the collar down with it, under the chin
      // the head, big as the book draws it, settled into the collar; lifted and tilted back when the
      // cat looks up at someone
      SK.at(0, -342 - up * 20 + lean * 50 + br * -3, (o.tilt ?? 0) - up * .12, (sheet.headSit ?? 1.0) * (1 + lean * .1), () => head(Object.assign({}, o, { ly: o.ly ?? (lean ? lean : -up) })));
      if (wave > 0) { // the paw up beside the face, waving
        const wv = raise ? 0 : Math.sin(T * 9) * 14 * wave;
        const px = reach ? reach[0] : o.lick ? 44 + Math.sin(T * 5) * 6 : o.chin ? 58 : 142 + wv, py = reach ? reach[1] : o.lick ? -300 + Math.sin(T * 5) * 4 : o.chin ? -262 : -262 - wave * 60;
        const cx = reach ? 26 + (px - 26) * .55 : 112, cy = reach ? Math.max(-178, py) + 10 : -176; // a long reach bends at the elbow, below the line
        tube(S.path([['M', 26, -178], ['Q', cx, cy, px, py]]), 30, legCol, 240); pawC(px, py, reach ? 21 : 18, 242, COL.cream);
        if (reach) for (let k = -1; k <= 1; k++) ink(S.line(px + 14, py + k * 9, px + 26, py + k * 10), { w: 2.4, seed: 245 + k, dbl: false, alpha: .7 }); // the toes
        if (o.lick) { const tg = S.path([['M', 10, -306], ['Q', 18, -296, 30, -300], ['Q', 22, -312, 10, -306]]); wash(tg, COL.tongue, flat); ink(tg, { w: 2.4, seed: 244, dbl: false }); } // the little tongue
      }
    }
    /* ------------------------------------------------------------------ fur shapes */
    let bez = (p0, p1, p2, n = 18) => { const out = []; for (let i = 0; i <= n; i++) { const u = i / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; out.push([a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]]); } return out; };
    /* a bushy tail along a centre line: wide at the base, tapering, its edges broken into tufts */
    function bushy(line, w0, w1, col, seed, stripes = 0) {
      const L = [], R = [];
      for (let i = 0; i < line.length; i++) {
        const [x, y] = line[i], [px, py] = line[Math.max(0, i - 1)], [nx, ny] = line[Math.min(line.length - 1, i + 1)];
        let dx = nx - px, dy = ny - py; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
        const u = i / (line.length - 1), w = (w0 + (w1 - w0) * u) * (1 + (i % 2 ? .18 : 0) * (u > .08 && u < .96 ? 1 : 0));
        L.push([x - dy * w, y + dx * w]); R.push([x + dy * w, y - dx * w]);
      }
      const tip = line[line.length - 1], [ax, ay] = line[line.length - 2];
      const outline = L.concat([[tip[0] + (tip[0] - ax) * 1.4, tip[1] + (tip[1] - ay) * 1.4]], R.reverse());
      wash(outline, col, { seed, dx: 0, dy: 0 });
      for (let k = 0; k < stripes; k++) {
        const i = Math.round((k + 1) / (stripes + 1) * (line.length - 2)), [x, y] = line[i], [nx, ny] = line[i + 1];
        let dx = nx - x, dy = ny - y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const w = (w0 + (w1 - w0) * i / (line.length - 1)) * .85;
        ink(S.line(x - dy * w, y + dx * w, x + dy * w, y - dx * w, 3), { w: 6, col: COL.stripe, seed: seed + 2 + k, dbl: false });
      }
      ink(outline, { w: 5, seed: seed + 1 });
    }
    /* the length of a stride at this run (0 walk ... 1 gallop), as this cat steps */
    let STRIDE = (run) => (250 + run * 430) * M.stride;
    function GAIT(u, run, legLen, bob) {
      const duty = .62 - run * .27, A = STRIDE(run) * duty / 2, L = 188 * legLen;
      let px, lift = 0;
      if (u < duty) px = A - 2 * A * (u / duty);
      else { const v = (u - duty) / (1 - duty), e = v * v * (3 - 2 * v); px = -A + 2 * A * e; lift = Math.sin(Math.PI * v) * (22 + run * 26); }
      const h = L - bob; // the hip's height over the ground: the paw lands exactly on it
      return { sw: Math.atan2(px, h), lift, ky: Math.hypot(px, h) / 188 };
    }
    /* the body on four legs, side-on, facing right: standing (phase null) or walking. One for every cat.
       What a cat's sheet says of it: tail [width at the root, at the tip, shag], headSide (the head's
       size), gallop (false: never; else at run > .5 the spine flexes and the legs gather and stretch), socks [hind,
       fore] (white lower legs, from that height down), pawFar (the far paws' colour), belly 'plump',
       collar 'bell' | 'bow' | none, clawsIn. Its own marks are the cat's: backMarks(w) over the back
       and tailMarks(tlw, tl, K) on the tail (w bends a shape with the spine: always draw through it),
       charmSide() what hangs from a collar that is not a bell. Its manner (M) sets how it moves: the
       bounce of its step, how its tail sways and how low it is carried, how low it carries its head. */
    function body4(o, phase) {
      const T = SK.T, walk = phase !== null, br = (Math.sin(T * 2.1) + 1) * .5;
      const cr = clamp(o.crouch ?? 0), puff = clamp(o.puff ?? 0);
      // a cat's gallop (run > .5): the spine flexes -- gathered (back arched, hind legs swung under the belly,
      // forelegs tucked back) then stretched long (forelegs reaching far ahead, hind legs kicked out behind)
      const gallop = sheet.gallop !== false && walk && clamp(o.run ?? 0) > .5 && !o.brace, ext = gallop ? .5 + .5 * Math.cos(phase * TAU) : 0;
      const kx = gallop ? SK.lerp(.86, 1.1, ext) : 1, arch = gallop ? 1 - ext : 0;
      const bob = gallop ? (26 * (1 - ext) - 30 * ext) * M.bounce : (walk ? -Math.abs(Math.cos(phase * TAU)) * (4 + clamp(o.run ?? 0) * 22) * M.bounce * (1 - cr * .6) : 0) + cr * 62; // a crouch lowers him; a run bounds
      const archY = (x) => -arch * 34 * Math.cos(clamp(x / 220, -1.4, 1.4)), wp = (pts) => pts.map(([x, y]) => [x * kx, y + archY(x)]);
      const legK = (hy) => Math.max(.55, -hy / 190); // a leg's squash: from its (lowered) hip down to the ground
      const far = sheet.pawFar || '#e3c9aa', socks = sheet.socks, tail = sheet.tail || [24, 12, 0];
      /* a leg drawn in its own frame, swung about its hip or shoulder: a hind leg has a big thigh, the
         knee forward and the hock back; a front leg is straight with an elbow */
      const leg = (hx, hy, off, near, hind, seed) => {
        const run = clamp(o.run ?? 0), gal = run > .5, offG = gal ? (hind ? (near ? 0 : .08) : (near ? .5 : .58)) : off;
        let gg = walk ? GAIT(((phase + offG) % 1 + 1) % 1, run, legK(hy), bob) : null;
        if (gallop) { const e = .5 + .5 * Math.cos((phase + (near ? 0 : .07)) * TAU); gg = { sw: hind ? SK.lerp(.85, -1.05, e) : SK.lerp(-.6, 1.05, e), lift: 0, ky: hind ? SK.lerp(.78, 1.02, e) : SK.lerp(.84, 1.04, e) }; }
        const swing = o.leapPose ? (hind ? -1.05 : 1.15) : !hind && o.brace ? .75 * o.brace : (gg ? gg.sw : 0);
        const lift = gg ? gg.lift : 0; // the paw rises as it swings forward
        const col = near ? COL.fur : COL.shade, pawCol = near ? COL.cream : far;
        SK.at(hx, hy, -swing, [1, gg ? gg.ky : legK(hy)], () => {
          if (hind) {
            const th = S.ellC(-6, 34, 54, 72, .32); wash(th, col, { seed, dx: 0, dy: 0 }); ink(S.path([['M', -54, -10], ['Q', -70, 60, -20, 100]]), { w: 5, seed: seed + 1, dbl: false });
            tube(S.path([['M', 10, 80], ['Q', -34, 130 - lift * .5, -26, 150 - lift], ['L', -6, 186 - lift]]), 32, col, seed + 2);
            if (socks) tube(S.line(-10, socks[0] - lift, -4, 184 - lift), 28, near ? COL.cream : far, seed + 6);
            pawC(4, 188 - lift, 15, seed + 4, pawCol);
          } else {
            tube(S.path([['M', 0, 10], ['Q', -8, 70, -2, 100], ['L', 6, 184 - lift]]), 33, col, seed + 2);
            if (socks) tube(S.line(2, socks[1] - lift, 6, 182 - lift), 29, near ? COL.cream : far, seed + 6);
            pawC(14, 188 - lift, 15, seed + 4, pawCol);
            if (o.leapPose || o.brace) for (let k = -1; k <= 1; k++) ink(S.path(sheet.clawsIn ? [['M', 22 + k * 7, 196], ['Q', 32 + k * 8, 210, 26 + k * 9, 220]] : [['M', 22 + k * 7, 196], ['Q', 30 + k * 8, 214, 22 + k * 9, 222]]), { w: 3.4, col: '#f4f1ea', seed: seed + 8 + k, dbl: false }); // claws out
          }
        });
      };
      SK.at(0, bob, gallop ? .07 * Math.sin(phase * TAU) : 0, 1, () => {
        const K = .84, hip = [-112 * kx, -190 + archY(-112)], sh = [92 * kx, -196 + archY(92)]; // K: the torso's length, squeezed (v1 read as a dachshund)
        // far legs, darker, behind everything
        SK.at(0, -cr * 62, 0, 1, () => { leg(hip[0] + 14, hip[1] + 4 + cr * 62, .5, false, true, 300); leg(sh[0] + 14, sh[1] + 8 + cr * 62, .25, false, false, 306); });
        // the tail: up from the rump and curling forward at the tip, swaying
        const ts = Math.sin(T * 2.2 * M.tailSpeed) * 18 * M.tailSway * (1 - cr * .7);
        const tlUp = bez([-196, -214], [-300, -236], [-286 + ts * .5, -350]).concat(bez([-286 + ts * .5, -350], [-276 + ts, -410], [-222 + ts * 1.3, -414]).slice(1));
        const tlLow = bez([-196, -214], [-290, -200], [-370 + ts * .4, -170]).concat(bez([-370 + ts * .4, -170], [-430 + ts, -150], [-470 + ts, -168]).slice(1));
        const tb = o.leapPose ? 1 : Math.max(cr, clamp(o.run ?? 0), M.tailLow); const tl = tlUp.map(([x, y], i) => [x + (tlLow[i][0] - x) * tb, y + (tlLow[i][1] - y) * tb]); // a leap streams it straight back
        const tlw = tl.map(([x, y]) => [x * K + (kx - 1) * -165, y + archY(-165)]);
        bushy(tlw, tail[0] + puff * 16, tail[1] + puff * 12, COL.fur, 310, tail[2]);
        tailMarks(tlw, tl, K);
        if (SK.TAIL_TIP) bushy(tlw.slice(-4), tail[1] + 4 + puff * 8, tail[1] * .8, SK.TAIL_TIP, 318, 0); // a tail tip of another colour (Ravenpaw's white), set by the film
        // the body: deep chest, tucked belly (a plump cat's hangs lower), round rump, shade along the back, cream at the chest
        const bd = S.path([['M', 150, -264], ['Q', 40, -250, -60, -244], ['Q', -150, -244, -186, -222], ['Q', -214, -196, -200, -156]].concat(sheet.belly === 'plump'
          ? [['Q', -186, -100, -130, -94], ['Q', -70, -96, -20, -98], ['Q', 50, -94, 104, -96], ['Q', 184, -104, 192, -186], ['Q', 190, -238, 150, -264]]
          : [['Q', -186, -118, -130, -112], ['Q', -70, -128, -20, -130], ['Q', 50, -118, 104, -112], ['Q', 178, -116, 188, -186], ['Q', 190, -238, 150, -264]]))
          .map(([x, y]) => [x * K, y * (1 + br * .012)]);
        const bdw = gallop ? wp(bd) : bd, kp = (pts) => { const q = pts.map(([x, y]) => [x * K, y]); return gallop ? wp(q) : q; };
        wash(bdw, COL.fur, { seed: 320, dx: 0, dy: 0 });
        if (!gallop) SK.at(0, 0, 0, [K, 1], () => {
          wash(S.path([['M', 150, -264], ['Q', 40, -250, -60, -244], ['Q', -150, -244, -186, -222], ['Q', -204, -204, -204, -186], ['Q', -150, -214, -60, -218], ['Q', 40, -224, 136, -236]]), COL.shade, { seed: 321, dx: 0, dy: 0 });
          wash(S.path([['M', 150, -228], ['Q', 190, -214, 186, -170], ['Q', 176, -118, 120, -114], ['Q', 112, -160, 150, -228]]), COL.cream, { seed: 322, dx: 0, dy: 0 });
          backMarks((p) => p);
        });
        else { // the same, bent with the spine
          wash(kp(S.path([['M', 150, -264], ['Q', 40, -250, -60, -244], ['Q', -150, -244, -186, -222], ['Q', -204, -204, -204, -186], ['Q', -150, -214, -60, -218], ['Q', 40, -224, 136, -236]])), COL.shade, { seed: 321, dx: 0, dy: 0 });
          wash(kp(S.path([['M', 150, -228], ['Q', 190, -214, 186, -170], ['Q', 176, -118, 120, -114], ['Q', 112, -160, 150, -228]])), COL.cream, { seed: 322, dx: 0, dy: 0 });
          backMarks(kp);
        }
        ink(bdw, { w: 5.5, seed: 330 });
        if (puff > 0) for (let k = 0; k < 12; k++) { const x0 = (-176 + k * 30) * K, x = x0 * kx, y = -244 - Math.sin(k / 11 * Math.PI) * 6 + archY(x0); furTuft(x, y + 6, -Math.PI / 2 - .25, 18 + puff * 26 * (k % 2 ? .75 : 1), COL.fur, 360 + k * 3); }
        // near legs over the body
        SK.at(0, -cr * 62, 0, 1, () => { leg(hip[0], hip[1] + cr * 62, 0, true, true, 340); leg(sh[0], sh[1] + cr * 62, .75, true, false, 346); });
        SK.at(-26 + (kx - 1) * 170, archY(170), 0, 1, () => {
          // the neck rising into the head; a house cat's collar round it, its bell or charm under the chin
          const nk = S.path([['M', 120, -258], ['Q', 168, -300, 214, -322], ['Q', 256, -300, 244, -254], ['Q', 228, -210, 186, -196], ['Q', 150, -214, 120, -258]]);
          wash(nk, COL.fur, { seed: 352, dx: 0, dy: 0 });
          wash(S.path([['M', 214, -280], ['Q', 246, -268, 240, -240], ['Q', 226, -210, 190, -200], ['Q', 206, -240, 214, -280]]), COL.cream, { seed: 353, dx: 0, dy: 0 });
          ink(S.path([['M', 186, -196], ['Q', 228, -210, 244, -254]]), { w: 5, seed: 354, dbl: false });
          if (sheet.collar && !SK.NO_COLLAR) {
            ink(S.path([['M', 170, -304], ['Q', 196, -268, 210, -222]]), { w: 16, col: SK.C.ink, seed: 355, dbl: false, taper: false });
            ink(S.path([['M', 170, -304], ['Q', 196, -268, 210, -222]]), { w: 10, col: COL.collar, seed: 356, dbl: false, taper: false });
            if (sheet.collar === 'bell') {
              ink(S.line(212, -220, 214, -206), { w: 3, seed: 357, dbl: false });
              wash(S.ellC(214, -196, 10, 10), COL.bell, flat); ink(S.ell(214, -196, 10, 10), { w: 3, seed: 358, dbl: false });
            } else charmSide();
          }
          SK.at(214 + cr * 30, -312 + cr * 40 + br * -2 + M.headLow * 34, (o.tilt ?? 0) + cr * .12 + M.headLow * .16, sheet.headSide ?? 1.1, () => (o.lookBack ? SK.at(-30, 0, -.06, [-1, 1], () => side(o)) : side(o)));
        });
      });
    }
    /* mid-air, stretched out: front legs reaching, hind legs thrown back, the tail streaming.
       A cat's sheet: leap [how far the fur stands up, the face it leaps with] */
    function leap(o = {}) {
      const lp = sheet.leap || [.6, 'snarl'];
      SK.at(0, 0, -.16, [o.flip ? -1 : 1, 1], () => body4(Object.assign({}, o, { leapPose: true, puff: Math.max(lp[0], o.puff ?? 0), face: o.face || lp[1] }), null));
    }
    /* flat on its back (origin on the ground under its middle; facing right: the head at the left end),
       the legs up and kicking, the belly pale, the head on its side with the face as o.face.
       o.kick (speed), o.kicking 0..1, o.thrust 0..1: a hard kick, all four legs shoved straight up and
       out at whoever is over it. A cat with a collar wears it (o.collar false: not) */
    function flop(o = {}) {
      const T = SK.T, kick = (k) => Math.sin(T * (o.kick ?? 7) + k * 1.7) * .35 * clamp(o.kicking ?? 1), th = clamp(o.thrust ?? 0);
      SK.at(0, 0, 0, [o.flip ? -1 : 1, 1], () => {
        const lg = (sx, a, L, k, col) => { a += (-1.4 - a) * th * .75; L *= 1 + .3 * th; const ex = sx + Math.cos(a + kick(k)) * L, ey = -80 + Math.sin(a + kick(k)) * L;
          tube(S.path([['M', sx, -80], ['Q', sx + Math.cos(a + kick(k) - .5) * L * .6, -80 + Math.sin(a + kick(k) - .5) * L * .6, ex, ey]]), 26, col, 3500 + k * 3); pawC(ex, ey, 16, 3510 + k, COL.cream); };
        lg(-40, -1.95, 120, 0, COL.shade); lg(70, -1.25, 125, 1, COL.shade); // the far legs
        tube(S.path([['M', 150, -60], ['Q', 230, -20, 290, -40]]), 32, COL.fur, 3520); // the tail along the ground
        const bd = S.ellC(20, -66, 150, 62);
        wash(bd, COL.fur, { seed: 3530 }); wash(S.ellC(26, -92, 104, 26), COL.cream, { seed: 3531, dx: 0, dy: 0 });
        ink(S.ell(20, -66, 150, 62, -2.2, .2), { w: 5.5, seed: 3532 });
        lg(-70, -2.2, 125, 2, COL.fur); lg(40, -1.5, 130, 3, COL.fur); // the near legs
        if (o.collar !== false) SK.at(-150, -70, -1.25, .95, () => collar(0, 82, 50, 15, 3540)); // the collar at the neck, under the head
        SK.at(-150, -70, -1.25, .95, () => head(Object.assign({ face: 'alarmed' }, o)));
      });
    }
    function stand(o = {}) { SK.at(0, 0, 0, [o.flip ? -1 : 1, 1], () => body4(o, null)); }
    /* walking or running (o.run 0..1), side-on. ALWAYS pass o.dist when the cat travels: the distance
       it has walked so far, in its own units (world distance / its scale). The stride follows it, so
       every paw on the ground stays planted; with no dist the legs run on a clock and the cat skates */
    function walk(o = {}) {
      if (o.run) o = Object.assign({ earBack: .55, pace: 2.7 }, o);
      const ph = o.phase ?? (o.dist != null ? ((o.dist / STRIDE(clamp(o.run ?? 0))) % 1 + 1) % 1 : (SK.T * (o.pace ?? 1.6 * M.pace)) % 1);
      SK.at(0, 0, 0, [o.flip ? -1 : 1, 1], () => body4(o, ph));
    }
    /* the head from behind: the ears' backs, the skull, a few strokes of fur. Its own marks:
       backHeadMarks(). A cat's sheet: backLine (the colour of the fine dark lines), backLineA */
    function backHead(o) {
      const up = clamp(o.up ?? 0);
      for (const sd of [-1, 1]) SK.at(sd * 58, -64 + up * 6, sd * .05, [1, 1 - up * .12], () => { // the ears' backs, in fur
        const e = S.poly([[sd * 40, 16], [sd * 6, -88], [-sd * 34, -2]], true);
        wash(e, COL.shade, { seed: 270 + sd, dx: 0, dy: 0 }); ink(S.line(sd * 4, -70, sd * 2, -10, 2), { w: 3, col: COL.shadeDk, seed: 272 + sd, dbl: false, alpha: .6 }); ink(e, { w: 5, seed: 274 + sd });
      });
      const sk = skull();
      wash(sk, COL.fur, { seed: 276, dx: 0, dy: 0 });
      backHeadMarks();
      for (let k = 0; k < 4; k++) ink(S.line(-30 + k * 20, 20 + (k % 2) * 12, -26 + k * 20, 50 + (k % 2) * 10, 2), { w: 2.6, col: sheet.backLine || COL.shadeDk, seed: 278 + k, dbl: false, alpha: sheet.backLineA ?? .5 });
      ink(sk, { w: 5.5, seed: 283 });
    }
    /* sitting, seen from behind (origin on the ground under its middle). o.up 0..1 the head lifted,
       o.turn -1 | 1 the head turned to that side (in profile), o.tailSide -1 | 1. Its own marks:
       backPatch() over the back */
    function back(o = {}) {
      const T = SK.T, sw = Math.sin(T * 1.3) * 8, br = (Math.sin(T * 2.1) + 1) * .5, up = clamp(o.up ?? 0), turn = o.turn ?? 0, tl = o.tailSide ?? 1;
      const tail = S.path([['M', 0, -24], ['Q', tl * 80, 26, tl * (170 + sw), 14], ['Q', tl * (232 + sw), 4, tl * (236 + sw), -34]]);
      tube(tail, 38, COL.fur, 260);
      const body = S.path([['M', -50, -250], ['Q', -112, -150, -104, -40], ['Q', -96, 4, -40, 6], ['L', 40, 6], ['Q', 96, 4, 104, -40], ['Q', 112, -150, 50, -250], ['Q', 0, -268, -50, -250]])
        .map(([x, y]) => [x * (1 + br * .02), y * (1 + br * .02)]);
      wash(body, COL.fur, { seed: 262 });
      wash(S.path([['M', -60, -236], ['Q', -112, -150, -104, -40], ['Q', -96, 0, -66, 4], ['Q', -78, -120, -44, -230]]), COL.shade, { seed: 263, dx: 0, dy: 0, alpha: .85 });
      wash(S.path([['M', 60, -236], ['Q', 112, -150, 104, -40], ['Q', 96, 0, 66, 4], ['Q', 78, -120, 44, -230]]), COL.shade, { seed: 264, dx: 0, dy: 0, alpha: .6 });
      backPatch();
      ink(S.path([['M', 0, -246], ['Q', -6, -150, 0, -60]]), { w: 3, col: sheet.backLine || COL.shadeDk, seed: 266, dbl: false, alpha: .55 }); // the spine
      for (const sd of [-1, 1]) { // the haunches folded under, the hind paws peeking out
        ink(S.path([['M', sd * 100, -120], ['Q', sd * 50, -96, sd * 30, -8]]), { w: 4.4, seed: 267 + sd, dbl: false });
        pawC(sd * 82, -4, 15, 285 + sd, COL.cream);
      }
      ink(body, { w: 5.5, seed: 269 });
      const nt = -300 - up * 22;
      const neck = S.path([['M', -50, -236], ['Q', -54, (nt - 236) / 2, -44, nt], ['L', 44, nt], ['Q', 54, (nt - 236) / 2, 50, -236], ['Z']]);
      wash(neck, COL.fur, { seed: 288, dx: 0, dy: 0 });
      ink(S.path([['M', -50, -236], ['Q', -54, (nt - 236) / 2, -44, nt]]), { w: 5, seed: 289, dbl: false }); ink(S.path([['M', 50, -236], ['Q', 54, (nt - 236) / 2, 44, nt]]), { w: 5, seed: 290, dbl: false });
      SK.at(0, -342 - up * 22 + br * -3, 0, 1, () => (Math.abs(turn) > .5
        ? SK.at(turn * 10, 4, -up * .3 * Math.sign(turn), [Math.sign(turn), 1], () => side(Object.assign({}, o, { ly: o.ly ?? -up })))
        : backHead(o)));
    }
    let BACKPATCH = null; // Bluestar's back is plain blue-grey
    /* a mane: a full ring of spikes behind the head, longer at the cheeks and under the chin (a cat whose
       sheet says mane). k 0..1: bristling -- longer spikes, quivering */
    function mane(seed, k = 0) {
      const P = [];
      for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, crown = Math.max(0, -Math.sin(a)), q = i % 2 ? 0 : k * (34 + 6 * Math.sin(SK.T * 26 + i * 1.7)), r = (i % 2 ? 122 + k * 8 : 150 + 12 * (1 - crown) + q) - crown * 18 * (1 - k * .5); P.push([Math.cos(a) * r * 1.04, 8 + Math.sin(a) * r * .95]); }
      wash(P, COL.fur, { seed, dx: 0, dy: 0 }); ink(P, { w: 5, seed: seed + 1 });
      const bib = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * .2 + i / 14 * Math.PI * .6, r = i % 2 ? 118 : 150; bib.push([Math.cos(a) * r, 10 + Math.sin(a) * r * .9]); }
      wash(bib.concat([[0, 40]]), COL.cream, { seed: seed + 2, dx: 0, dy: 0 }); ink(bib, { w: 3.6, seed: seed + 3, dbl: false });
      for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) ink(S.line(sd * (110 + (k % 2) * 14), -60 + k * 30, sd * (138 + (k % 2) * 10), -50 + k * 30, sd * 3), { w: 3.2, col: COL.shade, seed: seed + 4 + k + sd * 7, dbl: false, alpha: .8 });
    }
    /* the bib down the chest of a sitting cat, spiky at its edges, with a few fine hairs */
    function bibSit() {
      const bib = [[-40, -240], [-52, -200], [-36, -190], [-46, -150], [-30, -146], [-34, -100], [-16, -110], [0, -70], [16, -110], [34, -100], [30, -146], [46, -150], [36, -190], [52, -200], [40, -240]];
      wash(S.poly(bib, true), COL[sheet.bibCol || 'furLt'], { seed: 213 });
      if (sheet.bibHairs !== false) for (let k = 0; k < 4; k++) ink(S.line(-20 + k * 13, -176 + (k % 2) * 12, -16 + k * 13, -150 + (k % 2) * 10), { w: 2.4, col: '#d9b894', seed: 214 + k, dbl: false });
    }
    /* a cat's own marks, drawn by its own file (nothing here): over its back, on its tail, at its collar */
    function backMarks(w) {}
    function tailMarks(tlw, tl, K) {}
    function charmSide() {}
    function sitTailMarks(sw) {}
    function flankMarks() {}
    function chestMarks() {}
    /* the face a cat is asked for (o.face); asked for none, the face it rests in (its manner) */
    function faceOf(o) {
      return o.face || M.restFace || 'neutral';
    }
    function bridgeMarks() {}
    /* fur strokes on the cheeks: soft, or shaggy */
    function cheekMarks() {
      if (sheet.cheeks === 'shaggy') for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) {
        const x0 = sd * (80 - k * 4), y0 = -20 + k * 18;
        ink(S.line(x0, y0, x0 - sd * 20, y0 + 10, sd * -3), { w: 3.4, col: COL.shade, seed: 41 + k + sd * 5, dbl: false, alpha: .8 });
      }
      else for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
        const x0 = sd * (78 - k * 4), y0 = -10 + k * 20;
        ink(S.line(x0, y0, x0 - sd * 18, y0 + 10, sd * -3), { w: 3, col: COL.shade, seed: 41 + k + sd * 5, dbl: false, alpha: .7 });
      }
    }
    /* the darker fur over the crown, fading down between the ears */
    function crownMarks() {
      wash(S.path([['M', -50, -74], ['Q', 0, -96, 50, -74], ['Q', 26, -60, 0, -54], ['Q', -26, -60, -50, -74]]), COL.shade, { seed: 45, dx: 0, dy: 0, tex: false, alpha: .7 });
    }
    /* the darker fur over the crown, seen from behind */
    function backHeadMarks() {
      wash(S.path([['M', -66, -66], ['Q', 0, -100, 66, -66], ['Q', 40, -20, 0, -10], ['Q', -40, -20, -66, -66]]), COL.shade, { seed: 277, dx: 0, dy: 0, tex: false, alpha: .7 });
    }
    /* o.wet (0..1): soaked -- the fur darker with a wet shine, drops running off. drops: [[x, y], ...]
       where drops fall from, in the pose's own units. A cat's sheet may say what its fur darkens to
       (wet: {fur, furLt, shade, cream}) */
    function wetDo(o, drops, fn) {
      const w = clamp(o.wet ?? 0);
      if (w <= .01) return fn();
      const keep = { ...COL }, to = sheet.wet || { fur: SK.mix(keep.fur, '#1c1612', .55), furLt: SK.mix(keep.furLt, '#1c1612', .5), shade: SK.mix(keep.shade, '#120e0c', .5), cream: SK.mix(keep.cream, '#8f8478', .6) };
      COL.fur = SK.mix(keep.fur, to.fur, .5 * w); COL.furLt = SK.mix(keep.furLt, to.furLt, .5 * w);
      COL.shade = SK.mix(keep.shade, to.shade, .45 * w); COL.cream = SK.mix(keep.cream, to.cream, .5 * w);
      try { fn(); } finally { Object.assign(COL, keep); }
      drops.forEach(([x, y], i) => { // each spot drips: a drop swells, falls and is gone, on its own clock
        const per = .9 + (i % 3) * .23, u = ((SK.T + i * .37) % per) / per, fall = u < .35 ? 0 : (u - .35) * 150, r = 7 + 6 * Math.min(1, u / .35);
        SK.alpha(w * (u < .85 ? 1 : (1 - u) / .15), () => { const p = S.path([['M', x, y + fall - r * 1.6], ['Q', x + r, y + fall, x, y + fall + r], ['Q', x - r, y + fall, x, y + fall - r * 1.6]]); wash(p, '#cfe8f6', flat); ink(p, { w: 2.4, seed: 900 + i, dbl: false }); });
      });
    }
    function shine(pts, w) { if (w > .01) SK.alpha(.55 * w, () => pts.forEach(([x0, y0, x1, y1], i) => ink(S.line(x0, y0, x1, y1, 4), { w: 4, col: '#fff3e6', seed: 950 + i, dbl: false }))); }
    function charmFront(cx, cy, rx, ry, seed) {}
    function backPatch() {}
    /* the marks on the head in profile: two dark strokes down the forehead */
    function sideMarks() {
      for (const [p, s] of [[S.path([['M', -4, -66], ['Q', 4, -48, 0, -34]]), 151], [S.path([['M', -22, -64], ['Q', -16, -48, -20, -36]]), 152]]) ink(p, { w: 5, col: COL.stripe, seed: s, dbl: false });
    }

    // the cat's own pieces take the shared ones' place, and it says what it is in the cast
    const K = { SK, S, clamp, TAU, NAME, COL, sheet, M, ink, wash, flat, shape, tube, furTuft, pawC, blinking, mouthOpen, skull, ears, eyes, muzzle, head, side, collar, sit, bez, bushy, STRIDE, GAIT, body4, leap, flop, stand, walk, backHead, back, BACKPATCH, mane, bibSit, backMarks, tailMarks, charmSide, sitTailMarks, flankMarks, chestMarks, faceOf, bridgeMarks, cheekMarks, crownMarks, backHeadMarks, wetDo, shine, charmFront, backPatch, sideMarks };
    const own = sheet.own ? sheet.own(K) : {}, mine = own.pieces || {};
    if (mine.ink !== undefined) ink = mine.ink;
    if (mine.flat !== undefined) flat = mine.flat;
    if (mine.shape !== undefined) shape = mine.shape;
    if (mine.tube !== undefined) tube = mine.tube;
    if (mine.furTuft !== undefined) furTuft = mine.furTuft;
    if (mine.pawC !== undefined) pawC = mine.pawC;
    if (mine.blinking !== undefined) blinking = mine.blinking;
    if (mine.mouthOpen !== undefined) mouthOpen = mine.mouthOpen;
    if (mine.skull !== undefined) skull = mine.skull;
    if (mine.ears !== undefined) ears = mine.ears;
    if (mine.eyes !== undefined) eyes = mine.eyes;
    if (mine.muzzle !== undefined) muzzle = mine.muzzle;
    if (mine.head !== undefined) head = mine.head;
    if (mine.side !== undefined) side = mine.side;
    if (mine.collar !== undefined) collar = mine.collar;
    if (mine.sit !== undefined) sit = mine.sit;
    if (mine.bez !== undefined) bez = mine.bez;
    if (mine.bushy !== undefined) bushy = mine.bushy;
    if (mine.STRIDE !== undefined) STRIDE = mine.STRIDE;
    if (mine.GAIT !== undefined) GAIT = mine.GAIT;
    if (mine.body4 !== undefined) body4 = mine.body4;
    if (mine.leap !== undefined) leap = mine.leap;
    if (mine.flop !== undefined) flop = mine.flop;
    if (mine.stand !== undefined) stand = mine.stand;
    if (mine.walk !== undefined) walk = mine.walk;
    if (mine.backHead !== undefined) backHead = mine.backHead;
    if (mine.back !== undefined) back = mine.back;
    if (mine.BACKPATCH !== undefined) BACKPATCH = mine.BACKPATCH;
    if (mine.mane !== undefined) mane = mine.mane;
    if (mine.bibSit !== undefined) bibSit = mine.bibSit;
    if (mine.backMarks !== undefined) backMarks = mine.backMarks;
    if (mine.tailMarks !== undefined) tailMarks = mine.tailMarks;
    if (mine.charmSide !== undefined) charmSide = mine.charmSide;
    if (mine.sitTailMarks !== undefined) sitTailMarks = mine.sitTailMarks;
    if (mine.flankMarks !== undefined) flankMarks = mine.flankMarks;
    if (mine.chestMarks !== undefined) chestMarks = mine.chestMarks;
    if (mine.faceOf !== undefined) faceOf = mine.faceOf;
    if (mine.bridgeMarks !== undefined) bridgeMarks = mine.bridgeMarks;
    if (mine.cheekMarks !== undefined) cheekMarks = mine.cheekMarks;
    if (mine.crownMarks !== undefined) crownMarks = mine.crownMarks;
    if (mine.backHeadMarks !== undefined) backHeadMarks = mine.backHeadMarks;
    if (mine.wetDo !== undefined) wetDo = mine.wetDo;
    if (mine.shine !== undefined) shine = mine.shine;
    if (mine.charmFront !== undefined) charmFront = mine.charmFront;
    if (mine.backPatch !== undefined) backPatch = mine.backPatch;
    if (mine.sideMarks !== undefined) sideMarks = mine.sideMarks;
    const cast = {
      about: sheet.about, sheet, COL, head, side, back, flop, leap,
      // o.wet (0..1) soaked and dripping, o.tired (0..1) heavy lids and panting: for sit, stand and walk
      sit: (o = {}) => wetDo(o, [[-150, -318], [150, -322], [0, -262], [-104, -70], [104, -86], [-40, 4]], () => { sit(o); shine([[-74, -190, -66, -130], [62, -210, 76, -160], [-30, -432, 16, -440]], clamp(o.wet ?? 0)); }),
      stand: (o = {}) => SK.at(0, 0, 0, [o.flip ? -1 : 1, 1], () => wetDo(o, [[-110, -112], [10, -126], [112, -112], [196, -252], [-170, -150]], () => { body4(o, null); shine([[-130, -236, -10, -244], [40, -246, 120, -254]], clamp(o.wet ?? 0)); })),
      walk: (o = {}) => o.wet > .01 ? wetDo(o, [], () => walk(o)) : walk(o),
      draw(x, y, o = {}) { SK.at(x, y, 0, o.s ?? 1, () => sit(o)); },
    };
    return Object.assign(cast, own.cast || {});
  }
  SK.cast.body_cat = { about: 'The cat body every cat of the series is drawn with: not a character. Poses sit, back, stand, walk, leap, flop, head, side.', kind: 'body', make, neutral: NEUTRAL };
})();
