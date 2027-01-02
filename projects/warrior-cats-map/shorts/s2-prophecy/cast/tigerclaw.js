/* cast/tigerclaw.js -- Tigerclaw, deputy of ThunderClan: a huge muscular dark-brown tabby tom with black stripes, amber eyes and a pale chest, in Graypaw's vision of the four Clans (Warrior Cats, page 19). Built by make_elders.py from cast/graypaw.js: every pose and face of Bluestar's file.
   His own: two healed claw scratches across the bridge of his nose (front and profile; no red), and he is drawn 10% bigger than the
   other cats in every pose (BIG below), about his own origin: call him exactly as before (o.dist, o.reach stay in
   the caller's units). */
(function () {
  'use strict';
  const SK = window.SK;
  SK.cast = SK.cast || {};
  // the body is cast/body_cat.js: here, this cat's sheet and the pieces that are its own
  SK.cast.tigerclaw = SK.cast.body_cat.make({
    name: 'tigerclaw',
    about: 'Tigerclaw, deputy of ThunderClan: a huge muscular dark-brown tabby tom with black stripes, amber eyes and a pale chest',
    tail: [34, 20, 4],
    bibCol: 'cream',
    shag: .3,
    ruff: true,
    brow: 'bold',
    muzzleCol: 'cream',
    cheeks: 'shaggy',
    earTuft: 'furLt',
    manner: { stride: 1.15, bounce: 0.6, tailLow: 0.65, tailSway: 0.4, tailSpeed: 0.6, headLow: 0.55, blinkEvery: 1.9, restFace: 'stern', feel: 1.1 },
    browSide: 7,
    col: {
      fur: '#5a3c28', furLt: '#7a5638', shade: '#2e1e14', shadeDk: '#140c08', cream: '#cdb89a',
      stripe: '#100a06', earIn: '#c89888', eye: '#f4a020', eyeDk: '#b86a10', nose: '#3a2418',
      mouth: '#5a1f22', tongue: '#e57e88', collar: '#5a3c28', buckle: '#5a3c28', bell: '#5a3c28',
      blush: '#e8a0a0', brow: '#100a06', star: '#cdb89a',
    },
    own(K) {
      const { S, clamp, TAU, NAME, COL, sheet, M, ink, wash, flat, shape, tube, furTuft, pawC, blinking, mouthOpen, skull, ears, eyes, muzzle, head, side, collar, sit, bez, bushy, STRIDE, GAIT, body4, leap, flop, stand, walk, backHead, back, BACKPATCH, mane, bibSit, tailMarks, charmSide, sitTailMarks, chestMarks, faceOf, bridgeMarks, cheekMarks, backHeadMarks, wetDo, shine, charmFront, backPatch, sideMarks } = K;
      function backMarks(w) { for (let k = 0; k < 7; k++) ink(w(S.path([['M', 120 - k * 46, -252], ['Q', 112 - k * 46, -226, 122 - k * 46, -200]])), { w: 8, col: COL.stripe, seed: 324 + k, dbl: false }); } // tabby bars across his back
      function flankMarks() { for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) ink(S.path([['M', sd * (98 - k * 2), -190 + k * 40], ['Q', sd * (74 - k * 2), -184 + k * 40, sd * (60 - k * 2), -168 + k * 40]]), { w: 7, col: COL.stripe, seed: 330 + k + sd * 9, dbl: false }); } // tabby bars on his flanks
      function crownMarks() { for (const [x, h] of [[-18, 26], [0, 34], [18, 26]]) ink(S.line(x, -80, x * 1.2, -80 + h, 2), { w: 6, col: COL.stripe, seed: 45 + x, dbl: false }); } // the tabby bars on his forehead
      // a claw scratch, healed: a pale bare-skin edge with a dark brown line inside (no red)
      const cut = (x0, y0, x1, y1, seed) => {
        ink(S.line(x0, y0, x1, y1, 2), { w: 7, col: '#e2cdb6', seed, dbl: false });
        ink(S.line(x0, y0, x1, y1, 2), { w: 3, col: '#3a2418', seed: seed + 1, dbl: false });
      };
      // the wounds on his nose, from the front: two scratches slanting across the bridge and over the nose
      function muzzleOwn(o) { muzzle(o); if (SK.CLEAN_FACE) return; cut(-22, -16, 6, 10, 760); cut(-8, -22, 20, 4, 764); } // SK.CLEAN_FACE: a plain warrior wearing this body (warrior.js) has no scratches
      // and in profile: the same two scratches over the bridge of the nose
      function sideMarksOwn() { sideMarks(); if (SK.CLEAN_FACE) return; cut(80, -24, 70, 0, 770); cut(90, -14, 80, 8, 774); }
      return { pieces: { backMarks, flankMarks, crownMarks, muzzle: muzzleOwn, sideMarks: sideMarksOwn }, cast: {  } };
    },
  });
  // a warrior: 10% bigger than the body's own size, in every pose, about the pose's origin
  const BIG = 1.1, c = SK.cast.tigerclaw;
  const fit = (o = {}) => { const q = Object.assign({}, o); if (typeof q.dist === 'number') q.dist /= BIG; if (Array.isArray(q.reach)) q.reach = q.reach.map((v) => v / BIG); return q; };
  for (const pose of ['sit', 'stand', 'walk', 'back', 'flop', 'leap', 'head', 'side']) { const f = c[pose]; c[pose] = (o = {}) => SK.at(0, 0, 0, BIG, () => f(fit(o))); }
  const draw0 = c.draw;
  c.draw = (x, y, o = {}) => draw0(x, y, Object.assign(fit(o), { s: (o.s ?? 1) * BIG }));
})();
