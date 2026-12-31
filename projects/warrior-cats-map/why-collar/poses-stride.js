/* Which moment of his stride to freeze on: the same pose at nine distances walked, low (top three rows) and
   upright (bottom three). Pick one where all four legs are apart. Run: sketch-render.py --manifest poses-stride.json --stills 0 */
(function () {
  'use strict';
  const R = SK.cast.rusty, W = SK.W, H = SK.H;
  SK.setStyle('clean', {}); SK.C.paper = '#23303a';
  const label = (s, x, y) => { const c = SK.ctx(); c.save(); c.font = '600 34px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, x, y); c.restore(); };
  SK.film({
    duration: 2, fadeOut: 0, speedLines: false, camera: SK.camera([[0, [W / 2, H / 2, 1], SK.E.lin], [2, [W / 2, H / 2, 1], SK.E.lin]], []),
    overlay() {
      const c = SK.ctx(); c.fillStyle = '#23303a'; c.fillRect(0, 0, W, H);
      [.7, 0].forEach((cr, b) => { for (let k = 0; k < 9; k++) {
        const d = 700 + k * 25, x = 170 + (k % 3) * 360, y = 260 + (b * 3 + Math.floor(k / 3)) * 300;
        c.fillStyle = '#3d4d5a'; c.fillRect(x - 170, y, 340, 5);
        SK.at(x, y, 0, .52, () => R.walk({ crouch: cr, dist: d, face: 'neutral', lx: 1, blink: false }));
        label((cr ? 'low ' : 'up ') + d, x, y + 42);
      } });
    },
    draw() {},
  });
})();
