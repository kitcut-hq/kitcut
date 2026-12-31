/* A pose sheet for the series' Rusty, at the size a film will show him: look at it before using a pose.
   Rows: how low he crouches (0 .. 1); columns: three moments of his stride. The collar is his own drawing.
   The last row: standing still, and sitting. Run: sketch-render.py --manifest poses.json --stills 0 */
(function () {
  'use strict';
  const R = SK.cast.rusty, W = SK.W, H = SK.H;
  SK.setStyle('clean', {}); SK.C.paper = '#23303a';
  const label = (s, x, y) => { const c = SK.ctx(); c.save(); c.font = '600 34px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, x, y); c.restore(); };
  SK.film({
    duration: 2, fadeOut: 0, speedLines: false, camera: SK.camera([[0, [W / 2, H / 2, 1], SK.E.lin], [2, [W / 2, H / 2, 1], SK.E.lin]], []),
    overlay() {
      const c = SK.ctx(); c.fillStyle = '#23303a'; c.fillRect(0, 0, W, H);
      const rows = [0, .3, .5, .7, 1], dists = [0, 70, 140], s = .68;
      rows.forEach((cr, r) => dists.forEach((d, k) => {
        const x = 185 + k * 355, y = 300 + r * 290;
        c.fillStyle = '#3d4d5a'; c.fillRect(x - 170, y, 340, 6);
        SK.at(x, y, 0, s, () => R.walk({ crouch: cr, dist: d, face: 'neutral', lx: 1, blink: false }));
        label('crouch ' + cr + ' · step ' + k, x, y + 46);
      }));
      const y = 300 + 5 * 290 + 60;
      c.fillStyle = '#3d4d5a'; c.fillRect(0, y, W, 6);
      SK.at(185, y, 0, s, () => R.stand({ face: 'neutral', lx: 1, blink: false })); label('stand', 185, y + 46);
      SK.at(540, y, 0, s, () => R.stand({ crouch: .5, face: 'neutral', lx: 1, blink: false })); label('stand, crouch .5', 540, y + 46);
      SK.at(895, y, 0, s * .8, () => R.sit({ face: 'worried', ly: .9, blink: false })); label('sit, looking down', 895, y + 46);
    },
    draw() {},
  });
})();
