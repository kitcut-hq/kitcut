/* Short 4's leap sheet: Rusty's gallop (run 1) at six moments of the stride, with his side-view collar drawn in the
   body's own frame (the gallop lifts and tilts the body: bob, tilt). Pick the moment(s) where all four legs show.
   Run: sketch-render.py --manifest ../shorts/s4-offer/leap.json --stills 0.5 */
(function () {
  'use strict';
  const R = SK.cast.rusty, W = SK.W, H = SK.H, TAU = Math.PI * 2;
  SK.setStyle('clean', {}); SK.C.paper = '#23303a';
  const label = (s, x, y) => { const c = SK.ctx(); c.save(); c.font = '600 30px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, x, y); c.restore(); };
  const noCollar = (fn) => { SK.NO_COLLAR = true; try { fn(); } finally { SK.NO_COLLAR = false; } };
  function sideCollar(cr, swing) {
    const c = SK.ctx(), rx = 66, ry = 24, tilt = .2 + cr * .12;
    c.save(); c.translate(168 + 30 * cr, -252 + 96 * cr); c.rotate(tilt); c.lineCap = 'round';
    c.strokeStyle = '#1b2530'; c.lineWidth = 30; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, Math.PI * .04, Math.PI * .96); c.stroke();
    c.strokeStyle = '#3f72b5'; c.lineWidth = 21; c.stroke(); c.restore();
  }
  const gallop = (ph) => { const ext = .5 + .5 * Math.cos(ph * TAU), bob = (26 * (1 - ext) - 30 * ext) * 1.25; noCollar(() => R.walk({ run: 1, phase: ph, face: 'happy', lx: 1, blink: false })); SK.at(0, bob, .07 * Math.sin(ph * TAU), 1, () => sideCollar(0, .3)); };
  SK.film({
    duration: 2, fadeOut: 0, speedLines: false, camera: SK.camera([[0, [W / 2, H / 2, 1], SK.E.lin], [2, [W / 2, H / 2, 1], SK.E.lin]], []),
    overlay() {
      const c = SK.ctx(); c.fillStyle = '#23303a'; c.fillRect(0, 0, W, H);
      [0, .12, .25, .4, .55, .75].forEach((ph, k) => { const x = 280 + (k % 2) * 520, y = 470 + Math.floor(k / 2) * 560; c.fillStyle = '#3d4d5a'; c.fillRect(x - 250, y, 500, 5); SK.at(x, y, 0, .85, () => gallop(ph)); label('gallop phase ' + ph, x, y + 44); });
    },
    draw() {},
  });
})();
