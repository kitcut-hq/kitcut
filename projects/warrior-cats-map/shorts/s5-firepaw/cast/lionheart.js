/* cast/lionheart.js -- Lionheart, ThunderClan warrior and Graypaw's mentor, in "Warrior Cats"
   (Warriors: The Prophecies Begin): a big golden tabby tom drawn after the graphic novel's panels in the
   series' crayon style. A thick shaggy mane round his face like a lion's, a cream muzzle, chin and chest,
   heavy dark brows, green eyes, tabby bars on his forehead, back and tail, fluffy ear tips. Gruff,
   protective, proud. A Clan cat: no collar.

   The poses and options of cast/graypaw.js (sit, stand, walk, head, side, flop, leap; up, lx, ly, talk,
   blink, tilt, earBack, perch, lean, wave, lick, chin, lookBack, crouch, puff, run, brace), and the faces
   stern, warm, blaze. His mouth follows his own voice (SK.talk('lionheart')). draw(x, y, o) sits him on (x, y).
   bristle (0..1, front head: sit, head) the mane bristling out, quivering: the snarl (episode 6).
   walk(o): ALWAYS pass o.dist when the cat travels: the distance it has walked so far, in its own units
     (world distance / its scale). The stride follows it, so every paw on the ground stays planted; with
     no dist the legs run on a clock and the cat skates over the ground. o.run 0..1 with dist is a gallop.
   */
(function () {
  'use strict';
  const SK = window.SK;
  SK.cast = SK.cast || {};
  // the body is cast/body_cat.js: here, this cat's sheet and the pieces that are its own
  SK.cast.lionheart = SK.cast.body_cat.make({
    name: 'lionheart',
    about: 'Lionheart, ThunderClan warrior and mentor of Graypaw: a big golden tabby tom (a shaggy lion mane, cream muzzle and chest, heavy dark brows, green eyes, tabby bars, no collar); sit, stand, walk, head/side; faces incl. stern, warm, blaze; his mouth follows his own voice',
    tail: [36, 20, 5],
    bibCol: 'cream',
    shag: .22,
    ruff: true,
    brow: 'bold',
    muzzleCol: 'cream',
    mane: true,
    cheeks: 'shaggy',
    earTuft: 'furLt',
    skull: [[0, -86], [36, -84], [66, -74], [88, -56], [100, -34], [118, -26], [104, -14], [126, 0], [106, 10], [124, 24], [100, 32], [114, 48], [88, 54], [96, 70], [66, 70], [56, 86], [30, 84], [16, 96], [0, 88]],
    manner: { stride: 1.1, bounce: 0.75, tailSway: 0.6, tailSpeed: 0.8, blinkEvery: 1.2, restFace: 'warm' },
    browSide: 7,
    col: {
      fur: '#cf9d5b', furLt: '#e2b77c', shade: '#a2703a', shadeDk: '#5a3a1c', cream: '#f4e6c8',
      stripe: '#8e5a2a', earIn: '#f2d7c4', eye: '#86c64c', eyeDk: '#4e8f2a', nose: '#b97468',
      mouth: '#5a1f22', tongue: '#e57e88', collar: '#cf9d5b', buckle: '#cf9d5b', bell: '#cf9d5b',
      blush: '#e2a08a', brow: '#5a3a1c', star: '#f4e6c8',
    },
    own(K) {
      const { S, clamp, TAU, NAME, COL, sheet, M, ink, wash, flat, shape, tube, furTuft, pawC, blinking, mouthOpen, skull, ears, eyes, muzzle, head, side, collar, sit, bez, bushy, STRIDE, GAIT, body4, leap, flop, stand, walk, backHead, back, BACKPATCH, mane, bibSit, tailMarks, charmSide, sitTailMarks, chestMarks, faceOf, bridgeMarks, cheekMarks, backHeadMarks, wetDo, shine, charmFront, backPatch, sideMarks } = K;
      function backMarks(w) { for (let k = 0; k < 7; k++) ink(w(S.path([['M', 120 - k * 46, -252], ['Q', 112 - k * 46, -226, 122 - k * 46, -200]])), { w: 8, col: COL.stripe, seed: 324 + k, dbl: false }); } // tabby bars across his back
      function flankMarks() { for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) ink(S.path([['M', sd * (98 - k * 2), -190 + k * 40], ['Q', sd * (74 - k * 2), -184 + k * 40, sd * (60 - k * 2), -168 + k * 40]]), { w: 7, col: COL.stripe, seed: 330 + k + sd * 9, dbl: false }); } // tabby bars on his flanks
      function crownMarks() { for (const [x, h] of [[-18, 26], [0, 34], [18, 26]]) ink(S.line(x, -80, x * 1.2, -80 + h, 2), { w: 6, col: COL.stripe, seed: 45 + x, dbl: false }); } // the tabby bars on his forehead
      return { pieces: { backMarks, flankMarks, crownMarks }, cast: {  } };
    },
  });
})();
