/* cast/spottedleaf.js -- Spottedleaf, medicine cat of ThunderClan: a small tortoiseshell-and-white she-cat (black, red-orange and white patches) with a white chest and amber eyes, in Graypaw's vision of the four Clans (Warrior Cats, page 19). Built by make_elders.py from cast/graypaw.js: every pose and face of Bluestar's file. */
(function () {
  'use strict';
  const SK = window.SK;
  SK.cast = SK.cast || {};
  // the body is cast/body_cat.js: here, this cat's sheet and the pieces that are its own
  SK.cast.spottedleaf = SK.cast.body_cat.make({
    name: 'spottedleaf',
    about: 'Spottedleaf, medicine cat of ThunderClan: a small tortoiseshell-and-white she-cat (black, red-orange and white patches) with a white chest and amber eyes; sit, back (sitting seen from behind; up, turn), stand, walk, head/side',
    lashes: 'flick',
    manner: { stride: 0.9, bounce: 0.9, tailSway: 0.7, tailSpeed: 0.85, restFace: 'warm', feel: 0.9, speak: 0.85 },
    backLine: '#4a4242',
    backLineA: .6,
    col: {
      fur: '#2e2828', furLt: '#f6f2ea', shade: '#1c1818', shadeDk: '#0e0c0c', cream: '#f6f2ea',
      stripe: '#e8806a', earIn: '#f0b8b0', eye: '#d8e048', eyeDk: '#9aa82a', nose: '#c8807a',
      mouth: '#5a1f22', tongue: '#e57e88', collar: '#2e2828', buckle: '#2e2828', bell: '#2e2828',
      blush: '#e8a0a0', brow: '#1c1818', star: '#f6f2ea',
    },
    own(K) {
      const { S, clamp, TAU, NAME, COL, sheet, M, ink, wash, flat, shape, tube, furTuft, pawC, blinking, mouthOpen, skull, ears, eyes, muzzle, head, side, collar, sit, bez, bushy, STRIDE, GAIT, body4, leap, flop, stand, walk, backHead, back, BACKPATCH, mane, bibSit, backMarks, tailMarks, charmSide, sitTailMarks, flankMarks, chestMarks, faceOf, bridgeMarks, cheekMarks, wetDo, shine, charmFront, sideMarks } = K;
      // her tortoiseshell: salmon-orange patches on the cheek and over the brow (the book's pages 6-7)
      function crownMarks() {
        wash(S.path([['M', -50, -74], ['Q', 0, -96, 50, -74], ['Q', 26, -60, 0, -54], ['Q', -26, -60, -50, -74]]), COL.shade, { seed: 45, dx: 0, dy: 0, tex: false, alpha: .7 });
        wash(S.path([['M', 34, -64], ['Q', 74, -60, 82, -26], ['Q', 88, 6, 72, 26], ['Q', 58, 6, 54, -16], ['Q', 46, -44, 34, -64]]), '#e8806a', { seed: 47, dx: 0, dy: 0, tex: false });
        wash(S.path([['M', -78, 14], ['Q', -92, 30, -82, 44], ['Q', -64, 38, -60, 22], ['Q', -66, 10, -78, 14]]), '#e8806a', { seed: 48, dx: 0, dy: 0, tex: false });
      }
      // her tortoiseshell from behind: the salmon patch over her right cheek and crown, a dab low on the left
      function backHeadMarks() {
        wash(S.path([['M', -34, -64], ['Q', -74, -60, -82, -26], ['Q', -88, 6, -72, 26], ['Q', -58, 6, -54, -16], ['Q', -46, -44, -34, -64]]), '#e8806a', { seed: 280, dx: 0, dy: 0, tex: false });
        wash(S.path([['M', 78, 14], ['Q', 92, 30, 82, 44], ['Q', 64, 38, 60, 22], ['Q', 66, 10, 78, 14]]), '#e8806a', { seed: 281, dx: 0, dy: 0, tex: false });
      }
      // her tortoiseshell patches across her back and haunch (the book's pages 6-7)
      function backPatch() {
        for (const [pts, s] of [[[[-70, -200], [-20, -214], [10, -180], [-24, -150], [-80, -140]], 291], [[[30, -120], [86, -112], [96, -60], [60, -40], [36, -76]], 292], [[[-90, -90], [-56, -96], [-50, -50], [-84, -30]], 293]]) {
          const p = S.poly(pts, true); wash(p, '#e8806a', { seed: s, dx: 0, dy: 0 });
        }
      }
      return { pieces: { crownMarks, backHeadMarks, backPatch }, cast: {  } };
    },
  });
})();
