/* Short 4's pose sheet, at the sizes the film shows each cat: look at it before using a pose.
   t 0: Bluestar, Lionheart and Smudge walking, four moments of the stride (phase 0, .25, .5, .75), and Rusty with his
        side-view collar at the same four moments.
   t 1: the sits the film holds: Bluestar stern / blaze / warm, seen from behind; Lionheart stern; Rusty sitting, perched,
        sad; Smudge worried; Rusty curled asleep with his collar.
   t 2: the nose touch (Rusty and Smudge side-on, nose to nose) and Rusty's leap down, with his collar.
   Run: sketch-render.py --manifest ../shorts/s4-offer/poses.json --stills 0,1,2 */
(function () {
  'use strict';
  const R = SK.cast.rusty, BL = SK.cast.bluestar, LH = SK.cast.lionheart, SM = SK.cast.smudge, W = SK.W, H = SK.H, TAU = Math.PI * 2;
  const BLUE = '#3f72b5', GOLD = '#f1c24b';
  SK.setStyle('clean', {}); SK.C.paper = '#23303a';
  const label = (s, x, y) => { const c = SK.ctx(); c.save(); c.font = '600 30px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, x, y); c.restore(); };
  const noCollar = (fn) => { SK.NO_COLLAR = true; try { fn(); } finally { SK.NO_COLLAR = false; } };
  function sideCollar(cr, swing) {
    const c = SK.ctx(), rx = 66, ry = 24, tilt = .2 + cr * .12;
    c.save(); c.translate(168 + 30 * cr, -252 + 96 * cr); c.rotate(tilt); c.lineCap = 'round';
    c.strokeStyle = '#1b2530'; c.lineWidth = 30; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, Math.PI * .04, Math.PI * .96); c.stroke();
    c.strokeStyle = BLUE; c.lineWidth = 21; c.stroke();
    c.translate(rx * .45, ry * .9 + 8); c.rotate(swing - tilt);
    c.strokeStyle = '#8a6414'; c.lineWidth = 4; c.beginPath(); c.arc(0, 4, 6, 0, TAU); c.stroke();
    c.fillStyle = GOLD; c.beginPath(); c.arc(0, 28, 20, 0, TAU); c.fill(); c.lineWidth = 4.5; c.strokeStyle = '#1b2530'; c.stroke();
    c.restore();
  }
  const rustySide = (o) => { noCollar(() => R.walk(o)); sideCollar(o.crouch ?? 0, 0); };
  SK.film({
    duration: 3, fadeOut: 0, speedLines: false, camera: SK.camera([[0, [W / 2, H / 2, 1], SK.E.lin], [3, [W / 2, H / 2, 1], SK.E.lin]], []),
    overlay(t) {
      const c = SK.ctx(); c.fillStyle = '#23303a'; c.fillRect(0, 0, W, H);
      const floor = (x, y, w = 340) => { c.fillStyle = '#3d4d5a'; c.fillRect(x - w / 2, y, w, 5); };
      if (t < 1) {
        const rows = [['bluestar', BL, 250, .5], ['lionheart', LH, 275, .5], ['smudge', SM, 250, .5], ['rusty', null, 250, .5]];
        rows.forEach(([nm, cat, st, s], r) => [0, .25, .5, .75].forEach((ph, k) => {
          const x = 150 + k * 260, y = 380 + r * 420; floor(x, y, 250);
          SK.at(x, y, 0, s, () => (cat ? cat.walk({ dist: ph * st, face: 'neutral', lx: 1, blink: false }) : rustySide({ dist: ph * st, face: 'neutral', lx: 1, blink: false })));
          label(nm + ' ' + ph, x, y + 40);
        }));
      } else if (t < 2) {
        const put = (x, y, s, fn, l) => { floor(x, y, 300); SK.at(x, y, 0, s, fn); label(l, x, y + 40); };
        put(180, 560, .9, () => BL.sit({ face: 'stern', lx: .6, blink: false }), 'BL stern');
        put(540, 560, .9, () => BL.sit({ face: 'blaze', lx: .6, talk: .6, blink: false }), 'BL blaze');
        put(900, 560, .9, () => BL.sit({ face: 'warm', lx: .6, blink: false }), 'BL warm');
        put(180, 1100, .9, () => BL.back({ up: .3, turn: 0 }), 'BL back');
        put(540, 1100, .9, () => LH.sit({ face: 'stern', lx: -.6, blink: false }), 'LH stern');
        put(900, 1100, .9, () => R.sit({ face: 'sad', lx: 0, ly: .8, earBack: .6, blink: false }), 'R sad');
        put(180, 1640, .9, () => R.sit({ face: 'neutral', perch: true, lx: -.6, blink: false }), 'R perch');
        put(540, 1640, .9, () => SM.sit({ face: 'worried', lx: .6, blink: false }), 'SM worried');
        put(900, 1640, .9, () => R.curl({ twitch: .5 }), 'R curl');
      } else {
        floor(540, 700, 1000);
        SK.at(300, 700, 0, 1.1, () => rustySide({ dist: 125, face: 'happy', lx: 1, blink: false }));
        SK.at(780, 700, 0, 1.1, () => SM.walk({ dist: 125, flip: true, face: 'sad', lx: 1, blink: false }));
        label('nose touch', 540, 760);
        floor(540, 1500, 1000);
        SK.at(540, 1300, .3, 1.0, () => { noCollar(() => R.leap({ face: 'happy', lx: 1 })); SK.at(0, 0, -.16, 1, () => sideCollar(0, .3)); });
        label('leap (rot .3)', 540, 1560);
      }
    },
    draw() {},
  });
})();
