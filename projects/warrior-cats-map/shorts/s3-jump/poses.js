/* The pose sheet for Short 3 (why Rusty jumped the fence): every pose the film holds a cat in, looked at
   before it is used. Rusty's side-view collar is the collar video's (round the neck, the bell at the throat).
   Run: sketch-render.py --manifest poses.json --stills 0,1 (t 0: sheet A; t 1: sheet B) */
(function () {
  'use strict';
  const R = SK.cast.rusty, G = SK.cast.graypaw, BL = SK.cast.bluestar, LH = SK.cast.lionheart, SM = SK.cast.smudge, W = SK.W, H = SK.H, TAU = Math.PI * 2;
  SK.setStyle('clean', {}); SK.C.paper = '#23303a';
  const GOLD = '#f1c24b', BLUE = '#3f72b5';
  const label = (s, x, y) => { const c = SK.ctx(); c.save(); c.font = '600 30px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, x, y); c.restore(); };
  function sideCollar(cr, swing, noBell) {
    const c = SK.ctx(), rx = 66, ry = 24, tilt = .2 + cr * .12;
    c.save(); c.translate(168 + 30 * cr, -252 + 96 * cr); c.rotate(tilt); c.lineCap = 'round';
    c.strokeStyle = '#1b2530'; c.lineWidth = 30; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, Math.PI * .04, Math.PI * .96); c.stroke();
    c.strokeStyle = BLUE; c.lineWidth = 21; c.stroke();
    if (!noBell) {
      c.translate(rx * .45, ry * .9 + 8); c.rotate(swing - tilt);
      c.fillStyle = GOLD; c.beginPath(); c.arc(0, 28, 20, 0, TAU); c.fill(); c.lineWidth = 4.5; c.strokeStyle = '#1b2530'; c.stroke();
    }
    c.restore();
  }
  const noCollar = (fn) => { SK.NO_COLLAR = true; try { fn(); } finally { SK.NO_COLLAR = false; } };
  const floorLine = (x, y, w = 340) => { const c = SK.ctx(); c.fillStyle = '#3d4d5a'; c.fillRect(x - w / 2, y, w, 6); };
  SK.film({
    duration: 2, fadeOut: 0, speedLines: false, camera: SK.camera([[0, [W / 2, H / 2, 1], SK.E.lin], [2, [W / 2, H / 2, 1], SK.E.lin]], []),
    overlay(t) {
      const c = SK.ctx(); c.fillStyle = '#23303a'; c.fillRect(0, 0, W, H);
      const s = .62;
      if (t < 1) {
        // row 1: Rusty galloping left, the body's own collar (top) and the film's collar (as drawn for the stalk)
        [0, 50, 100].forEach((d, k) => { const x = 185 + k * 355, y = 260; floorLine(x, y); SK.at(x, y, 0, [-s, s], () => R.walk({ run: 1, dist: d, face: 'alarmed', lx: 1, earBack: .5, blink: false })); label('run · own collar · ' + d, x, y + 40); });
        [0, 50, 100].forEach((d, k) => { const x = 185 + k * 355, y = 560; floorLine(x, y); SK.at(x, y, 0, [-s, s], () => { noCollar(() => R.walk({ run: 1, dist: d, face: 'alarmed', lx: 1, earBack: .5, blink: false })); sideCollar(0, .3); }); label('run · film collar · ' + d, x, y + 40); });
        // row 3: brace (skid), stalk at .6 (left), standing stride (right, puffed)
        { const x = 185, y = 860; floorLine(x, y); SK.at(x, y, 0, [-s, s], () => { noCollar(() => R.walk({ brace: 1, dist: 875, face: 'annoyed', lx: 1, earBack: .6, puff: .6, blink: false })); sideCollar(0, .2); }); label('brace, left', x, y + 40); }
        { const x = 540, y = 860; floorLine(x, y); SK.at(x, y, 0, [-s, s], () => { noCollar(() => R.walk({ crouch: .6, dist: 875, face: 'neutral', lx: 1, ly: .3, blink: false })); sideCollar(.6, .1); }); label('stalk .6, left', x, y + 40); }
        { const x = 895, y = 860; floorLine(x, y); SK.at(x, y, 0, s, () => { noCollar(() => R.walk({ dist: 875, face: 'annoyed', lx: 1, earBack: .6, puff: .6, blink: false })); sideCollar(0, .1); }); label('stride 875, right, puffed', x, y + 40); }
        // row 4: the leap (the collar video's), left; Rusty sitting on the rail looking left; sitting looking right
        { const x = 185, y = 1170; floorLine(x, y); SK.at(x, y - 120, 0, [-s, s], () => { noCollar(() => R.leap({})); SK.at(0, 0, -.16, 1, () => sideCollar(0, .4)); }); label('leap, left', x, y + 40); }
        { const x = 540, y = 1170; floorLine(x, y); SK.at(x, y, 0, s, () => R.sit({ face: 'neutral', lx: -.9, ly: -.1, blink: false })); label('sit, looks left', x, y + 40); }
        { const x = 895, y = 1170; floorLine(x, y); SK.at(x, y, 0, s, () => R.sit({ face: 'happy', lx: .9, ly: -.1, blink: false })); label('sit, looks right', x, y + 40); }
        // row 5: Rusty stand crouch .5 fierce facing right; sit worried up; walk dist 875 right
        { const x = 185, y = 1500; floorLine(x, y); SK.at(x, y, 0, s, () => { noCollar(() => R.walk({ crouch: .35, dist: 875, face: 'annoyed', lx: 1, earBack: .7, puff: .8, blink: false })); sideCollar(.35, .1); }); label('crouch .35 fierce, right', x, y + 40); }
        { const x = 540, y = 1500; floorLine(x, y); SK.at(x, y, 0, s, () => R.sit({ face: 'worried', lx: -.6, up: .5, blink: false })); label('sit, looks up', x, y + 40); }
        { const x = 895, y = 1500; floorLine(x, y); SK.at(x, y, 0, s, () => R.sit({ face: 'alarmed', lx: -.9, earBack: .5, blink: false })); label('sit, alarmed', x, y + 40); }
        { const x = 540, y = 1830; floorLine(x, y, 900); SK.at(x, y, 0, s, () => R.walk({ dist: 875, face: 'neutral', lx: 1, blink: false })); label('walk 875, body collar', x, y + 40); }
      } else {
        // sheet B: Graypaw, Smudge, Bluestar, Lionheart
        { const x = 185, y = 300; floorLine(x, y); SK.at(x, y - 110, 0, [-s, s], () => G.leap({ face: 'snarl' })); label('Graypaw leap, left', x, y + 40); }
        [0, 60].forEach((d, k) => { const x = 540 + k * 355, y = 300; floorLine(x, y); SK.at(x, y, 0, [-s, s], () => G.walk({ run: 1, dist: d, face: 'snarl', lx: 1, blink: false })); label('Graypaw run left ' + d, x, y + 40); });
        { const x = 185, y = 620; floorLine(x, y); SK.at(x, y, 0, s, () => G.flop({ kicking: .6 })); label('Graypaw flop', x, y + 40); }
        { const x = 540, y = 620; floorLine(x, y); SK.at(x, y, 0, s, () => G.sit({ face: 'cocky', lx: -.6, blink: false })); label('Graypaw sit cocky', x, y + 40); }
        { const x = 895, y = 620; floorLine(x, y); SK.at(x, y, 0, s, () => G.sit({ face: 'happy', lx: -.6, blink: false })); label('Graypaw sit happy', x, y + 40); }
        { const x = 185, y = 940; floorLine(x, y); SK.at(x, y, 0, [-s, s], () => G.walk({ dist: 875, face: 'snarl', lx: 1, blink: false })); label('Graypaw stride left', x, y + 40); }
        { const x = 540, y = 940; floorLine(x, y); SK.at(x, y, 0, s, () => SM.sit({ face: 'worried', lx: .6, blink: false })); label('Smudge worried', x, y + 40); }
        { const x = 895, y = 940; floorLine(x, y); SK.at(x, y, 0, s, () => SM.sit({ face: 'spooky', lx: .2, blink: false })); label('Smudge spooky', x, y + 40); }
        { const x = 185, y = 1260; floorLine(x, y); SK.at(x, y, 0, s, () => SM.sit({ face: 'alarmed', lx: -.6, earBack: .5, blink: false })); label('Smudge alarmed', x, y + 40); }
        { const x = 540, y = 1260; floorLine(x, y); SK.at(x, y, 0, s, () => BL.sit({ face: 'stern', lx: .5, ly: .5, blink: false })); label('Bluestar stern', x, y + 40); }
        { const x = 895, y = 1260; floorLine(x, y); SK.at(x, y, 0, s, () => LH.sit({ face: 'stern', lx: -.5, ly: .5, blink: false })); label('Lionheart stern', x, y + 40); }
        { const x = 185, y = 1600; floorLine(x, y); SK.at(x, y, 0, s, () => BL.stand({ face: 'stern', lx: 1, blink: false })); label('Bluestar stand', x, y + 40); }
        { const x = 540, y = 1600; floorLine(x, y); SK.at(x, y, 0, [-s, s], () => LH.walk({ dist: 875, face: 'stern', lx: 1, blink: false })); label('Lionheart stride left', x, y + 40); }
        { const x = 895, y = 1600; floorLine(x, y); SK.at(x, y, 0, s, () => G.sit({ face: 'worried', lx: -.6, earBack: .4, blink: false })); label('Graypaw worried', x, y + 40); }
      }
    },
    draw() {},
  });
})();
