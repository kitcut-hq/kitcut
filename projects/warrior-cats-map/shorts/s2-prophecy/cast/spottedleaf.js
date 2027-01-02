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
    ruff: true, // the spiky white ruff at the top of her chest, as Rusty and Bluestar have
    bibHairs: false,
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
      // her tortoiseshell patches on the body, soft-edged (a halo under each core), the same three seen from
      // behind and from the front: high on her left shoulder, over her right haunch, low on her left side.
      // (They were hard-edged blocks from behind, which read as wounds, and absent from the front.)
      const PATCH = '#e8806a';
      function softPatch(parts, seed) {
        for (const [cx, cy, rx, ry] of parts) wash(S.ellC(cx, cy, rx * 1.18, ry * 1.18), PATCH, { seed, dx: 0, dy: 0, tex: false, alpha: .35 });
        for (const [cx, cy, rx, ry] of parts) wash(S.ellC(cx, cy, rx, ry), PATCH, { seed: seed + 1, dx: 0, dy: 0, tex: false, alpha: .92 });
      }
      function backPatch() { // from behind: her left is the viewer's left
        softPatch([[-38, -188, 30, 22], [-58, -160, 20, 18]], 291);
        softPatch([[60, -88, 26, 32], [48, -54, 20, 16]], 293);
        softPatch([[-78, -60, 14, 20]], 295);
      }
      function flankOwn() { // sitting, facing us: her left is the viewer's right (clear of the bib and the front legs)
        softPatch([[66, -170, 15, 28], [76, -140, 14, 20]], 297);
        softPatch([[-76, -90, 18, 30], [-64, -52, 16, 16]], 299);
        softPatch([[84, -56, 12, 18]], 301);
      }
      // her white chest as fur, like Rusty's and Bluestar's: ragged down both sides and along its foot (the shared
      // bib read as a flat white block on her black coat, and its long tip went grey where the shade between her
      // front legs lies over it: "a napkin and a knife"). It stops above that shade.
      function bibOwn() {
        const side = [[-44, -248], [-57, -238], [-42, -229], [-59, -217], [-42, -207], [-55, -194], [-39, -186], [-51, -173], [-35, -166], [-43, -157]];
        const foot = [[-31, -158], [-25, -170], [-19, -156], [-11, -168], [-4, -155], [3, -167], [10, -156], [17, -169], [24, -157], [31, -166]];
        const bib = side.concat(foot, side.map(([x, y]) => [-x, y]).reverse());
        wash(S.poly(bib, true), COL.furLt, { seed: 213 });
        const inner = bib.map(([x, y]) => [x * .72, y + (y > -175 ? -6 : 2)]);
        wash(S.poly(inner, true), '#ffffff', { seed: 214, dx: 0, dy: 0, alpha: .45 });
        for (let k = 0; k < 6; k++) ink(S.line(-25 + k * 10, -222 + (k % 2) * 10, -22 + k * 10, -196 + (k % 2) * 8), { w: 2.2, col: '#cfc7bb', seed: 215 + k, dbl: false });
      }
      return { pieces: { crownMarks, backHeadMarks, backPatch, flankMarks: flankOwn, bibSit: bibOwn }, cast: {  } };
    },
  });
})();
