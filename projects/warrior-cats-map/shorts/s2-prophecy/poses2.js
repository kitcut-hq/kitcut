/* The cast fixes at full size: Spottedleaf from behind and from the front (the same tortoiseshell, soft-edged),
   the plain warriors' faces (no scratches: SK.CLEAN_FACE in warrior.js), Tigerclaw himself (his two scratches).
   Run: sketch-render.py --manifest poses2.json --stills 0 */
(function () {
  'use strict';
  const SP = SK.cast.spottedleaf, WR = SK.cast.warrior, TC = SK.cast.tigerclaw, W = SK.W, H = SK.H;
  SK.setStyle('clean', {}); SK.C.paper = '#5a6a78';
  const label = (s, x, y) => { const c = SK.ctx(); c.save(); c.font = '600 32px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, x, y); c.restore(); };
  SK.film({
    duration: 1, fadeOut: 0, speedLines: false, camera: SK.camera([[0, [W / 2, H / 2, 1], SK.E.lin], [1, [W / 2, H / 2, 1], SK.E.lin]], []),
    overlay() {
      const c = SK.ctx(); c.fillStyle = '#5a6a78'; c.fillRect(0, 0, W, H);
      SK.at(290, 700, 0, 1.2, () => SP.back({ up: .8, tailSide: 1 }));
      SK.at(790, 700, 0, 1.2, () => SP.sit({ face: 'warm', blink: false }));
      SK.at(540, 1450, 0, 1.6, () => SP.sit({ face: 'neutral', puff: 1, blink: false }));
      label('Spottedleaf: behind · front', W / 2, 750);
      ['grey', 'cream', 'dusk', 'brown', 'silver'].forEach((coat, i) => WR.pose('head', 120 + i * 210, 980, .86, { coat, face: 'neutral', blink: false }));
      label('plain warriors (no scratches)', W / 2, 1110);
      label('Spottedleaf front, large, fur bristling', W / 2, 1500);
    },
    draw() {},
  });
})();
