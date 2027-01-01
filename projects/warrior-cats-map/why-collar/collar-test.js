/* His collar in the side view, tried at full size before the film uses it: upright, low, lower, startled.
   Run: sketch-render.py --manifest collar-test.json --stills 0 */
(function () {
  'use strict';
  const R = SK.cast.rusty, W = SK.W, H = SK.H, TAU = Math.PI * 2, GOLD = '#f1c24b', BLUE = '#3f72b5';
  SK.setStyle('clean', {}); SK.C.paper = '#23303a';
  const g = () => SK.ctx();
  function sideCollar(cr, swing) {
    const c = g(), hx = 168 + 30 * cr, hy = -252 + 102 * cr, rx = 66, ry = 24, tilt = .2 + cr * .12;
    c.save(); c.translate(hx, hy); c.rotate(tilt); c.lineCap = 'round';
    c.strokeStyle = '#1b2530'; c.lineWidth = 30; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, Math.PI * .04, Math.PI * .96); c.stroke();
    c.strokeStyle = BLUE; c.lineWidth = 21; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -3, rx, ry, 0, Math.PI * .1, Math.PI * .9); c.stroke();
    c.translate(rx * .45, ry * .9 + 8); c.rotate(swing - tilt);
    c.strokeStyle = '#8a6414'; c.lineWidth = 4; c.beginPath(); c.arc(0, 4, 6, 0, TAU); c.stroke();
    c.fillStyle = GOLD; c.beginPath(); c.arc(0, 28, 20, 0, TAU); c.fill(); c.lineWidth = 4.5; c.strokeStyle = '#1b2530'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-7, 21, 5, 0, TAU); c.fill();
    c.fillStyle = '#5a3e0a'; c.fillRect(-11, 31, 22, 4); c.beginPath(); c.arc(0, 39, 4, 0, TAU); c.fill();
    c.restore();
  }
  SK.film({
    duration: 2, fadeOut: 0, speedLines: false, camera: SK.camera([[0, [W / 2, H / 2, 1], SK.E.lin], [2, [W / 2, H / 2, 1], SK.E.lin]], []),
    overlay() {
      const c = g(); c.fillStyle = '#23303a'; c.fillRect(0, 0, W, H);
      [[0, 'neutral', 0], [.55, 'neutral', 0], [.7, 'neutral', .4], [0, 'alarmed', .45]].forEach(([cr, face, eb], i) => {
        const x = 300 + (i % 2) * 520, y = 820 + Math.floor(i / 2) * 800;
        c.fillStyle = '#3d4d5a'; c.fillRect(x - 280, y, 520, 5);
        SK.at(x, y, 0, 1.08, () => { SK.NO_COLLAR = true; R.walk({ crouch: cr, dist: 875, face, lx: 1, blink: false, earBack: eb }); SK.NO_COLLAR = false; sideCollar(cr, 0); });
      });
    },
    draw() {},
  });
})();
