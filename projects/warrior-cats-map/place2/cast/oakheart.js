/* cast/oakheart.js -- Oakheart, deputy of RiverClan: a lean dark reddish-brown tom with yellow-amber eyes and a long tail, in Graypaw's vision of the four Clans (Warrior Cats, page 19). Built by make_elders.py from cast/graypaw.js: every pose and face of Bluestar's file. */
(function () {
  'use strict';
  const SK = window.SK;
  SK.cast = SK.cast || {};
  // the body is cast/body_cat.js: here, this cat's sheet and the pieces that are its own
  SK.cast.oakheart = SK.cast.body_cat.make({
    name: 'oakheart',
    about: 'Oakheart, deputy of RiverClan: a lean dark reddish-brown tom with yellow-amber eyes and a long tail',
    manner: { stride: 1.05, bounce: 0.8, tailLow: 0.3, tailSway: 0.6, headLow: -0.3, restFace: 'cocky' },
    col: {
      fur: '#4e3428', furLt: '#644434', shade: '#3a261c', shadeDk: '#22140e', cream: '#6e4e3e',
      stripe: '#3a261c', earIn: '#c89a90', eye: '#f2cc30', eyeDk: '#b8901a', nose: '#2a1a14',
      mouth: '#5a1f22', tongue: '#e57e88', collar: '#4e3428', buckle: '#4e3428', bell: '#4e3428',
      blush: '#e8a0a0', brow: '#22140e', star: '#6e4e3e',
    },
    own(K) {
      const { S, clamp, TAU, NAME, COL, sheet, M, ink, wash, flat, shape, tube, furTuft, pawC, blinking, mouthOpen, skull, ears, eyes, muzzle, head, side, collar, sit, bez, bushy, STRIDE, GAIT, body4, leap, flop, stand, walk, backHead, back, BACKPATCH, mane, bibSit, backMarks, tailMarks, charmSide, sitTailMarks, flankMarks, chestMarks, faceOf, bridgeMarks, cheekMarks, crownMarks, backHeadMarks, wetDo, shine, charmFront, backPatch, sideMarks } = K;
      return { pieces: {  }, cast: {  } };
    },
  });
})();
