/* cast/bluestar.js -- Bluestar, leader of ThunderClan, in "Warrior Cats" (Warriors: The Prophecies
   Begin): a she-cat drawn after the graphic novel's panels in the series' crayon style. Sleek blue-grey
   fur, a lighter muzzle, a white star-shaped patch on her chest, ice-blue eyes, pale fur over the brows, a
   small flick of lash. Calm, grave, kind under it. A Clan cat: no collar.

   The poses and options of cast/graypaw.js (sit, stand, walk, head, side, flop, leap; up, lx, ly, talk,
   blink, tilt, earBack, perch, lean, wave, lick, chin, lookBack, crouch, puff, run, brace), and the faces
   stern (level lids, a firm mouth), warm (a soft smile), blaze (eyes burning, teeth bared: "there is
   never enough!"). Her mouth follows her own voice (SK.talk('bluestar')). draw(x, y, o) sits her on (x, y). 
   walk(o): ALWAYS pass o.dist when the cat travels: the distance it has walked so far, in its own units
     (world distance / its scale). The stride follows it, so every paw on the ground stays planted; with
     no dist the legs run on a clock and the cat skates over the ground. o.run 0..1 with dist is a gallop.
   */
(function () {
  'use strict';
  const SK = window.SK;
  SK.cast = SK.cast || {};
  // the body is cast/body_cat.js: here, this cat's sheet and the pieces that are its own
  SK.cast.bluestar = SK.cast.body_cat.make({
    name: 'bluestar',
    about: 'Bluestar, leader of ThunderClan: a sleek blue-grey she-cat (lighter muzzle, white star on her chest, ice-blue eyes, pale brows, no collar); sit, back (sitting seen from behind; up, turn), stand, walk, head/side; faces incl. stern, warm, blaze; her mouth follows her own voice',
    tail: [28, 14, 0],
    shag: 0,
    ruff: true,
    lashes: 'flick',
    manner: { bounce: 0.7, tailSway: 0.5, tailSpeed: 0.7, blinkEvery: 1.5, restFace: 'stern', feel: 0.85, speak: 0.9 },
    col: {
      fur: '#7d93ac', furLt: '#a2b4c7', shade: '#5c7090', shadeDk: '#384660', cream: '#a9bacd',
      stripe: '#4a5a76', earIn: '#ead7dd', eye: '#5cc3f2', eyeDk: '#2a86cf', nose: '#3b4352',
      mouth: '#5a1f22', tongue: '#e57e88', collar: '#7d93ac', buckle: '#7d93ac', bell: '#7d93ac',
      blush: '#c9a3b0', brow: '#dfe7ef', star: '#f6f6f2',
    },
    own(K) {
      const { S, clamp, TAU, NAME, COL, sheet, M, ink, wash, flat, shape, tube, furTuft, pawC, blinking, mouthOpen, skull, ears, eyes, muzzle, head, side, collar, sit, bez, bushy, STRIDE, GAIT, body4, leap, flop, stand, walk, backHead, back, BACKPATCH, mane, bibSit, tailMarks, charmSide, sitTailMarks, flankMarks, faceOf, bridgeMarks, cheekMarks, crownMarks, backHeadMarks, wetDo, shine, charmFront, backPatch, sideMarks } = K;
      function backMarks(w) { const st = w(S.poly([[176, -196], [182, -178], [200, -176], [186, -166], [192, -148], [176, -158], [162, -148], [166, -166], [152, -176], [170, -178]], true)); wash(st, COL.star, flat); ink(st, { w: 2.6, seed: 325, dbl: false }); } // her star
      function chestMarks() { const st = S.poly([[0, -176], [11, -150], [40, -146], [17, -130], [26, -100], [0, -116], [-26, -100], [-17, -130], [-40, -146], [-11, -150]], true); wash(st, COL.star, flat); ink(st, { w: 3, seed: 234, dbl: false }); } // her white star
      return { pieces: { backMarks, chestMarks }, cast: {  } };
    },
  });
})();
