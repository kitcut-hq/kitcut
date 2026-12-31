/* cast/graypaw.js -- Graypaw, the ThunderClan apprentice who ambushes Rusty in "Warrior Cats"
   (Warriors: The Prophecies Begin): a fluffy young tom, drawn after the graphic novel's panels in the
   series' crayon style. Slate blue-grey and shaggy all over, a lighter grey chest, a black stripe down
   his back and tail, a spiky black tuft on his head, thick bold black brows, big yellow eyes with slit
   pupils, dark ear tips with white fluff inside. A Clan cat: no collar. Cheeky and friendly.

   The same poses and options as cast/rusty.js (sit, stand, walk, head, side; up, lx, ly, talk, blink,
   tilt, earBack, perch, lean, wave, lookBack, crouch, puff), plus
     leap(o)  mid-air, stretched out: front legs reaching with claws out, hind legs thrown back, the
              tail streaming (origin under his middle; facing right, o.flip for left)
     paw(o)   the close-up of his near front leg coming down onto the forest floor (origin where the paw meets
              the ground; the leg rises ~1000 out of frame; o.lift its height, o.press 0..1 the weight on it;
              o.short: a short fluffy foreleg slanting in from the upper right, a round paw with three toe bumps)
   and the faces cocky (half-lidded, a lopsided smirk) and snarl (the ambush: mouth wide, fangs).
   reach [px, py] (sit) the viewer's-right front paw stretched out to that point in his own units: clapped
     over another cat's mouth (episode 6), pointing; mirror him (SK.at scale [-s, s]) to reach left.
   His mouth follows his own voice (SK.talk('graypaw')). draw(x, y, o) sits him on (x, y). 
   walk(o): ALWAYS pass o.dist when the cat travels: the distance it has walked so far, in its own units
     (world distance / its scale). The stride follows it, so every paw on the ground stays planted; with
     no dist the legs run on a clock and the cat skates over the ground. o.run 0..1 with dist is a gallop.
   */
(function () {
  'use strict';
  const SK = window.SK;
  SK.cast = SK.cast || {};
  // the body is cast/body_cat.js: here, this cat's sheet and the pieces that are its own
  SK.cast.graypaw = SK.cast.body_cat.make({
    name: 'graypaw',
    about: 'Graypaw, the ThunderClan apprentice: a fluffy slate-grey young tom (shaggy fur, lighter grey chest, black stripe down his back and tail, black tuft on his head, thick black brows, big yellow eyes, no collar); sit, stand, walk, leap (mid-air, claws out), head/side, paw (the front paw coming down, a close-up); faces incl. cocky and snarl; his mouth follows his own voice',
    tail: [32, 18, 0],
    headSide: 1.22,
    bibCol: 'cream',
    shag: .35,
    ruff: true,
    headSit: 1.14,
    brow: 'bold',
    browCol: 'shadeDk',
    cheeks: 'shaggy',
    earTuft: 'shadeDk',
    skull: [[0, -86], [36, -84], [66, -74], [88, -56], [100, -34], [118, -26], [104, -14], [126, 0], [106, 10], [124, 24], [100, 32], [114, 48], [88, 54], [96, 70], [66, 70], [56, 86], [30, 84], [16, 96], [0, 88]],
    manner: { stride: 0.9, bounce: 1.5, tailSway: 1.6, tailSpeed: 1.5, headLow: -0.25, blinkEvery: 0.8, restFace: 'happy', feel: 1.2, speak: 1.25 },
    browSide: 4,
    col: {
      fur: '#6e7987', furLt: '#8a95a2', shade: '#525c69', shadeDk: '#1f2329', cream: '#a3adb7',
      stripe: '#1f2329', earIn: '#d9dde3', eye: '#f2c83a', eyeDk: '#d39b1c', nose: '#3e444d',
      mouth: '#5a1f22', tongue: '#e57e88', collar: '#6e7987', buckle: '#6e7987', bell: '#6e7987',
      blush: '#c99aa3',
    },
    own(K) {
      const { S, clamp, TAU, NAME, COL, sheet, M, ink, wash, flat, shape, tube, furTuft, pawC, blinking, mouthOpen, skull, ears, eyes, muzzle, head, side, collar, sit, bez, bushy, STRIDE, GAIT, body4, leap, flop, stand, walk, backHead, back, BACKPATCH, mane, bibSit, charmSide, sitTailMarks, flankMarks, chestMarks, faceOf, bridgeMarks, cheekMarks, backHeadMarks, wetDo, shine, charmFront, backPatch } = K;
      /* the paw close-up (episode 2, the ambush's first sign): his near front leg alone, shaggy, coming down out of
         the top of the frame onto the forest floor. Origin: where the paw meets the ground; the leg rises ~1000 up,
         the paw ~240 wide. o.lift (units) the paw's height off the ground; o.press (0..1) it squashes into the leaves */
      /* o.short: the same step as a cat's paw seen close and plainly: a short, thick, fluffy foreleg slanting down from
         the upper right (its top, ~470 right and ~490 up, is meant to be hidden in ferns), a rounded paw ~230 wide
         with three toe bumps, fur hanging over it and a little tuft behind the wrist. lift brings it down along the slant */
      function shortPaw(o) {
        const lift = o.lift ?? 0, pr = clamp(o.press ?? 0), soft = { dx: 0, dy: 0, texCol: 'rgba(255,255,255,.08)' };
        SK.at(lift * .5, -lift, 0, 1, () => {
          const ax = bez([16, -92], [150, -300], [470, -490], 14), Lf = [], Rt = [], In = [], D = [];
          ax.forEach(([x, y], i) => {
            const [px, py] = ax[Math.max(0, i - 1)], [nx, ny] = ax[Math.min(ax.length - 1, i + 1)];
            let dx = nx - px, dy = ny - py; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
            const hw = 72 + 30 * (i / 14) + (i % 2 ? 7 : 0);
            Lf.push([x + dy * hw, y - dx * hw]); Rt.push([x - dy * hw, y + dx * hw]); In.push([x - dy * hw * .3, y + dx * hw * .3]); D.push([dx, dy]);
          });
          wash(Lf.concat(Rt.slice().reverse()), COL.fur, { seed: 5100, ...soft });
          wash(Rt.concat(In.slice().reverse()), COL.shade, { seed: 5101, ...soft, alpha: .9 }); // the underside, in shade
          for (let k = 0; k < 6; k++) { const i = 2 + k * 2, [x, y] = ax[i], [dx, dy] = D[i], ox = dy * 30 * (k % 2 ? 1 : .2), oy = -dx * 30 * (k % 2 ? 1 : .2); ink(S.line(x + ox, y + oy, x + ox - dx * 46, y + oy - dy * 46, 4), { w: 4, col: COL.shade, seed: 5110 + k, dbl: false, alpha: .7 }); }
          ink(Lf, { w: 5.5, seed: 5103 }); ink(Rt, { w: 5.5, seed: 5104 });
          for (let k = 0; k < 6; k++) { const i = 2 + k * 2, [dx, dy] = D[i]; furTuft(Lf[i][0] - dy * 10, Lf[i][1] + dx * 10, Math.atan2(-dy, -dx) + .7, 44 + (k % 2) * 12, COL.fur, 5120 + k * 3); } // shaggy along its back
          for (let k = 0; k < 4; k++) { const i = 3 + k * 3, [dx, dy] = D[i]; furTuft(Rt[i][0] + dy * 10, Rt[i][1] - dx * 10, Math.atan2(-dy, -dx) - .7, 34, COL.shade, 5140 + k * 3); }
          // the paw: round, pale, its front edge three toe bumps; it spreads a little as his weight comes down
          SK.at(0, 0, 0, [1 + pr * .06, 1 - pr * .08], () => {
            const pd = S.path([['M', -124, -50], ['Q', -132, -124, -40, -134], ['Q', 62, -140, 100, -92], ['Q', 114, -52, 100, -22],
              ['Q', 94, 6, 62, 4], ['Q', 36, 6, 30, -24], ['Q', 26, 6, -12, 6], ['Q', -50, 6, -54, -24], ['Q', -58, 6, -90, 4], ['Q', -122, 2, -124, -50]]);
            wash(pd, COL.cream, { seed: 5180, dx: 0, dy: 0 }); ink(pd, { w: 5.5, seed: 5181 });
            ink(S.path([['M', 30, -24], ['Q', 24, -42, 28, -62]]), { w: 4.5, seed: 5182, dbl: false }); ink(S.path([['M', -54, -24], ['Q', -58, -42, -52, -62]]), { w: 4.5, seed: 5183, dbl: false });
            for (const [x, k] of [[-90, 0], [-12, 1], [64, 2]]) ink(S.arc(x, -22, 20, Math.PI * 1.15, Math.PI * 1.6), { w: 3, col: '#c9d0d8', seed: 5184 + k, dbl: false, alpha: .8 }); // a soft light on each toe
          });
          // the leg's fur hanging over the top of the paw, and the little tuft behind the wrist
          const cuff = [[-40, -146], [-50, -104], [-30, -122], [-16, -80], [8, -102], [26, -60], [48, -84], [70, -42], [84, -68], [100, -72], [100, -112], [40, -172]];
          wash(S.poly(cuff, true), COL.fur, { seed: 5190, dx: 0, dy: 0, tex: false }); ink(S.poly(cuff.slice(0, 10)), { w: 4.5, seed: 5191, dbl: false });
          furTuft(98, -92, .95, 58, COL.fur, 5194);
        });
      }
      function paw(o = {}) {
        if (o.short) return shortPaw(o);
        const lift = o.lift ?? 0, pr = clamp(o.press ?? 0);
        SK.at(0, -lift, 0, 1, () => {
          // the leg: slanting in from above, narrowing to the wrist, the back edge in shade, shaggy tufts down its back
          const L = [], R = [], soft = { dx: 0, dy: 0, texCol: 'rgba(255,255,255,.08)' };
          for (let i = 0; i <= 12; i++) { const u = i / 12, y = -1000 + u * 900, half = 74 - 20 * u, lean = -70 * (1 - u); L.push([lean - half + Math.sin(u * 5) * 5, y]); R.push([lean + half + Math.sin(u * 4 + 1) * 5, y]); }
          wash(L.concat(R.slice().reverse()), COL.fur, { seed: 5000, ...soft });
          wash(L.concat(L.slice().reverse().map(([x, y]) => [x + 44, y])), COL.shade, { seed: 5001, ...soft, alpha: .9 });
          wash(R.concat(R.slice().reverse().map(([x, y]) => [x - 30, y])), COL.furLt, { seed: 5002, dx: 0, dy: 0, tex: false, alpha: .7 });
          for (let k = 0; k < 8; k++) { const u = (k + .5) / 9, y = -1000 + u * 900, x = -70 * (1 - u) + Math.sin(k * 2.3) * 24; ink(S.line(x, y, x + 8, y + 64, 4), { w: 4, col: COL.shade, seed: 5010 + k, dbl: false, alpha: .7 }); }
          for (let k = 0; k < 7; k++) { const i = 2 + k; furTuft(L[i][0] + 6, L[i][1], Math.PI * .7, 38 + (k % 2) * 14, COL.fur, 5020 + k * 3); }
          ink(L, { w: 5.5, seed: 5003 }); ink(R, { w: 5.5, seed: 5004 });
          // the paw: a broad pad of pale grey fur, toes parted, squashing a little as his weight comes down
          SK.at(0, 0, 0, [1 + pr * .08, 1 - pr * .1], () => {
            const pd = S.path([['M', -118, -8], ['Q', -132, -112, -46, -122], ['Q', 4, -128, 54, -120], ['Q', 140, -108, 124, -8], ['Q', 96, 6, 60, 0], ['Q', 30, 8, 0, 2], ['Q', -30, 8, -60, 2], ['Q', -96, 8, -118, -8]]);
            wash(pd, COL.cream, { seed: 5080 }); ink(pd, { w: 5.5, seed: 5081 });
            for (const [x, k] of [[-60, 0], [0, 1], [60, 2]]) ink(S.path([['M', x, 2], ['Q', x - 4, -24, x + 2, -48]]), { w: 4.5, seed: 5082 + k, dbl: false });
          });
          // the shaggy fur hanging over the top of the paw
          const cuff = S.path([['M', -66, -150], ['L', 58, -150], ['Q', 72, -122, 60, -100], ['Q', 46, -112, 34, -94], ['Q', 18, -110, 4, -92], ['Q', -12, -110, -28, -94], ['Q', -44, -112, -58, -98], ['Q', -76, -118, -66, -150]]);
          wash(cuff, COL.fur, { seed: 5090, dx: 0, dy: 0, tex: false }); ink(cuff.slice(10), { w: 4.5, seed: 5091, dbl: false }); // the fur hanging over the paw
        });
      }
      function backMarks(w) { ink(w(S.path([['M', 150, -258], ['Q', 0, -252, -186, -226]])), { w: 16, col: COL.stripe, seed: 324, dbl: false }); } // the black stripe down his back
      function tailMarks(tlw) { ink(tlw, { w: 12, col: COL.stripe, seed: 317, dbl: false }); } // and down his shaggy tail
      // the black tuft on his crown: a spiky crest
      function crownMarks() {
        const tuft = [[-26, -78], [-34, -116], [-14, -96], [-8, -130], [6, -100], [18, -124], [20, -94], [36, -108], [26, -78]];
        wash(S.poly(tuft, true), COL.shadeDk, { seed: 45, dx: 0, dy: 0, tex: false }); ink(S.poly(tuft, true), { w: 3, seed: 46, dbl: false });
      }
      function sideMarks() {
        for (const [p, s] of [[S.path([['M', -4, -66], ['Q', 4, -48, 0, -34]]), 151], [S.path([['M', -22, -64], ['Q', -16, -48, -20, -36]]), 152]]) ink(p, { w: 5, col: COL.stripe, seed: s, dbl: false });
        const crest = [[-34, -66], [-40, -104], [-22, -84], [-14, -116], [-2, -86], [10, -110], [12, -76]]; // his black crest, in profile
        wash(S.poly(crest, true), COL.shadeDk, { seed: 158, dx: 0, dy: 0, tex: false }); ink(S.poly(crest, true), { w: 3, seed: 159, dbl: false });
      }
      return { pieces: { backMarks, tailMarks, crownMarks, sideMarks }, cast: { paw } };
    },
  });
})();
