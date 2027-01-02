/* cast/smudge.js -- Smudge, Rusty's neighbour in "Warrior Cats" (Warriors: The Prophecies Begin): a
   plump round house tom, dark slate grey and white, drawn after the graphic novel's panels in the
   series' crayon style. A grey cap over his head and ears and a grey mask round both eyes with a
   wavy lower edge, split by a white blaze; a white face below, white chest, belly and paws (white
   socks), round orange-yellow eyes with round pupils, a small brown nose, pink inner ears, a grey
   tail with a white tip, and a green collar with a big green bow tie. A gossip and a worrier.

   The same poses and options as cast/rusty.js (sit, stand, walk, head, side; faces neutral,
   happy, bored, bliss, annoyed, worried, alarmed, plus gleeful and spooky for telling a scary
   story; up, lx, ly, talk, blink, tilt, earBack); his mouth follows his own voice
   (SK.talk('smudge')). draw(x, y, o) sits him on (x, y) at scale o.s. 
   walk(o): ALWAYS pass o.dist when the cat travels: the distance it has walked so far, in its own units
     (world distance / its scale). The stride follows it, so every paw on the ground stays planted; with
     no dist the legs run on a clock and the cat skates over the ground. o.run 0..1 with dist is a gallop.
   */
(function () {
  'use strict';
  const SK = window.SK;
  SK.cast = SK.cast || {};
  // the body is cast/body_cat.js: here, this cat's sheet and the pieces that are its own
  SK.cast.smudge = SK.cast.body_cat.make({
    name: 'smudge',
    about: 'Smudge, Rusty\'s neighbour: a plump round slate-grey and white tom (grey cap and eye mask with a wavy edge split by a white blaze, white face, chest, belly and socks, round orange-yellow eyes, small brown nose, green collar with a big green bow tie, white tail tip); sit (front, can look up), stand and walk (side, flip for left), head/side; faces neutral, happy, bored, bliss, annoyed, worried, alarmed, gleeful, spooky; his mouth follows his own voice',
    tail: [28, 17, 0],
    headSide: 1.22,
    clawsIn: true,
    collar: 'bow',
    socks: [150, 130],
    pawFar: '#d9d6cf',
    belly: 'plump',
    shag: 0,
    headSit: 1.14,
    perchShag: 0,
    tailTip: 'cream',
    sitTail: 42,
    tailLine: false,
    legs: 'cream',
    brow: 'line',
    muzzleCol: false,
    nose: 'round',
    eyeHappy: 1.08,
    eyeRy: 24,
    pupil: 'round',
    eyeSeed: 11,
    faceCol: 'cream',
    skull: [[0, -84], [44, -80], [78, -64], [100, -38], [112, -12], [124, 4], [112, 12], [120, 24], [110, 36], [108, 50], [100, 64], [86, 76], [66, 86], [42, 92], [18, 95], [0, 96]],
    manner: { stride: 0.85, bounce: 0.8, tailLow: 0.4, tailSway: 0.6, tailSpeed: 0.6, headLow: 0.2, blinkEvery: 1.3, restFace: 'bored', speak: 1.2 },
    browSide: 4,
    jawSide: [['L', -30, 66], ['L', -42, 54], ['L', -64, 60], ['L', -72, 40]],
    col: {
      fur: '#525a68', furLt: '#6b7381', shade: '#3a404b', shadeDk: '#262a31', cream: '#f7f5f0',
      stripe: '#3a404b', earIn: '#ec9eab', eye: '#f4b437', eyeDk: '#dd8c1c', nose: '#a7765e',
      mouth: '#5a1f22', tongue: '#ee8a93', collar: '#4e9a5c', buckle: '#3e7d48', bell: '#4e9a5c',
      blush: '#f4a8a8',
    },
    own(K) {
      const { S, clamp, TAU, NAME, COL, sheet, M, ink, wash, flat, shape, tube, furTuft, pawC, blinking, mouthOpen, skull, eyes, muzzle, head, side, collar, sit, bez, bushy, STRIDE, GAIT, body4, leap, flop, stand, walk, backHead, back, BACKPATCH, mane, backMarks, flankMarks, chestMarks, faceOf, bridgeMarks, backHeadMarks, wetDo, shine, backPatch } = K;
      function ears(o) {
        const back = clamp(o.earBack ?? (o.face === 'alarmed' ? .7 : 0));
        for (const sd of [-1, 1]) {
          SK.at(sd * 60, -62, sd * back * .95, [1, 1 - back * .35], () => {
            const outer = S.path([['M', sd * 40, 16], ['L', sd * 10, -70], ['Q', sd * 4, -80, -sd * 4, -72], ['L', -sd * 34, -2], ['Z']]);
            wash(outer, COL.fur, { seed: 10 + sd, dx: 0, dy: 0 });
            wash(S.poly([[sd * 26, 8], [sd * 6, -56], [-sd * 20, 0]], true), COL.earIn, { seed: 12 + sd, dx: 0, dy: 0, tex: false });
            for (let k = 0; k < 2; k++) ink(S.line(-sd * (8 - k * 10), 4, sd * (2 + k * 6), -24 - k * 10, sd * 4), { w: 2.6, col: COL.cream, seed: 14 + k + sd, dbl: false });
            ink(outer, { w: 5, seed: 18 + sd });
          });
        }
      }
      /* the big green bow tie: two loops and a knot (s: its size) */
      function bow(x, y, s, seed) {
        for (const sd of [-1, 1]) {
          const lp = S.path([['M', x, y], ['Q', x + sd * 30 * s, y - 26 * s, x + sd * 46 * s, y - 14 * s], ['Q', x + sd * 52 * s, y + 4 * s, x + sd * 44 * s, y + 20 * s], ['Q', x + sd * 26 * s, y + 24 * s, x, y]]);
          wash(lp, COL.collar, { seed: seed + sd, dx: 0, dy: 0 }); ink(lp, { w: 4, seed: seed + 2 + sd, dbl: false });
          ink(S.line(x + sd * 12 * s, y - 2 * s, x + sd * 34 * s, y - 6 * s, 2), { w: 2.6, col: COL.buckle, seed: seed + 4 + sd, dbl: false });
        }
        wash(S.rrect(x - 10 * s, y - 11 * s, 20 * s, 22 * s, 6 * s), COL.buckle, flat); ink(S.rrect(x - 10 * s, y - 11 * s, 20 * s, 22 * s, 6 * s), { w: 3.6, seed: seed + 7, dbl: false });
      }
      function tailMarks(tlw) { const tp = tlw[tlw.length - 1]; wash(S.ellC(tp[0], tp[1] + 4, 24, 22), COL.cream, { seed: 318, dx: 0, dy: 0 }); } // the white tip
      function charmSide() { bow(214, -206, .6, 358); }
      function sitTailMarks(sw) { wash(S.ellC(-58 + sw * .4, 12, 24, 18), COL.cream, { seed: 206, dx: 0, dy: 0 }); } // the white tip
      function bibSit() { const bib = S.path([['M', -48, -244], ['Q', -92, -150, -70, -40], ['Q', 0, -14, 70, -40], ['Q', 92, -150, 48, -244], ['Q', 0, -254, -48, -244]]); wash(bib, COL.cream, { seed: 213, dx: 0, dy: 0 }); } // his white front, wide and round
      // the grey over his white face: over the crown and round each eye, down to a wavy edge
      function cheekMarks() {
        for (const sd of [-1, 1]) {
          const cap = [[sd * 8, -86], [sd * 42, -82], [sd * 78, -68], [sd * 100, -42], [sd * 110, -14], [sd * 114, 4],
            [sd * 96, 12], [sd * 82, 4], [sd * 68, 16], [sd * 52, 8], [sd * 36, 14], [sd * 20, 2], [sd * 16, -30]];
          wash(S.poly(cap, true), COL.fur, { seed: 41 + sd, dx: 0, dy: 0 });
          for (let k = 0; k < 3; k++) ink(S.line(sd * (70 + k * 8), -60 + k * 18, sd * (88 + k * 6), -50 + k * 18, sd * -3), { w: 3.6, col: COL.shade, seed: 45 + k + sd * 4, dbl: false, alpha: .7 });
        }
      }
      function crownMarks() {}
      function charmFront(cx, cy, rx, ry, seed) { bow(cx, cy + ry + 4, 1, seed + 2); }
      function sideMarks() { // his white lower face and the white up his nose
        wash(S.path([['M', 40, 6], ['Q', 10, 30, -40, 40], ['Q', -60, 50, -40, 60], ['Q', 20, 64, 60, 40], ['Q', 70, 20, 40, 6]]), COL.cream, { seed: 151, dx: 0, dy: 0 });
        wash(S.path([['M', 96, -2], ['Q', 72, -40, 40, -72], ['Q', 56, -80, 66, -36], ['Q', 86, -18, 96, -2]]), COL.cream, { seed: 159, dx: 0, dy: 0 });
      }
      return { pieces: { ears, tailMarks, charmSide, sitTailMarks, bibSit, cheekMarks, crownMarks, charmFront, sideMarks }, cast: {  } };
    },
  });
})();
