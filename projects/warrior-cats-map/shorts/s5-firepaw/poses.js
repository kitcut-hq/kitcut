/* A pose sheet for Short 5 (How Rusty became Firepaw), at about the size the film shows each cat: look at it
   before using a pose. Facing left (the run goes west, toward the camp): Lionheart, Whitestorm and Rusty
   galloping (two moments of the stride), leaping; Rusty at the water's edge and wading; Ravenpaw staggering
   and scrambling up a slope; Longtail crouched with the broken collar in his mouth; Bluestar leaping down and
   standing. Run: sketch-render.py --manifest poses.json --stills 0,1 */
(function () {
  'use strict';
  const R = SK.cast.rusty, LH = SK.cast.lionheart, BL = SK.cast.bluestar, WR = SK.cast.warrior, W = SK.W, TAU = Math.PI * 2;
  Object.assign(WR.COATS, {
    white: { fur: '#e9ecef', furLt: '#ffffff', shade: '#c4cad3', shadeDk: '#8e96a2', cream: '#ffffff', stripe: '#d4d9df', earIn: '#efb7bc', eye: '#e8c040', eyeDk: '#a88418', nose: '#d99aa0', brow: '#b9bfc8' },
    paletabby: { fur: '#d6c9a6', furLt: '#ebe2c6', shade: '#b4a37c', shadeDk: '#857450', cream: '#f1e9d4', stripe: '#262019', earIn: '#e6b2a8', eye: '#e0c25a', eyeDk: '#9a8020', nose: '#b98474', brow: '#2c251c' },
    raven: { fur: '#40404e', furLt: '#5a5a6a', shade: '#2a2a35', shadeDk: '#14141a', cream: '#56566a', stripe: '#40404e', earIn: '#86656c', eye: '#f2c443', eyeDk: '#a88018', nose: '#101013', brow: '#0b0b0e' },
  });
  SK.setStyle('clean', {}); SK.C.paper = '#23303a';
  const GOLD = '#f1c24b', BLUE = '#3f72b5';
  const noCollar = (fn) => { SK.NO_COLLAR = true; try { fn(); } finally { SK.NO_COLLAR = false; } };
  function sideCollar(cr, swing) { // the collar film's: a band round his neck, the bell at his throat (pose units, facing right)
    const c = SK.ctx(), rx = 66, ry = 24, tilt = .2 + cr * .12;
    c.save(); c.translate(168 + 30 * cr, -252 + 96 * cr); c.rotate(tilt); c.lineCap = 'round';
    c.strokeStyle = '#1b2530'; c.lineWidth = 30; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, Math.PI * .04, Math.PI * .96); c.stroke();
    c.strokeStyle = BLUE; c.lineWidth = 21; c.stroke();
    c.translate(rx * .45, ry * .9 + 8); c.rotate(swing - tilt);
    c.fillStyle = GOLD; c.beginPath(); c.arc(0, 28, 20, 0, TAU); c.fill(); c.lineWidth = 4.5; c.strokeStyle = '#1b2530'; c.stroke();
    c.restore();
  }
  const label = (s, x, y) => { const c = SK.ctx(); c.save(); c.font = '600 30px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, x, y); c.restore(); };
  const ground = (x, y) => { const c = SK.ctx(); c.fillStyle = '#3d4d5a'; c.fillRect(x - 250, y, 500, 6); };
  const L = (x, y, s, fn) => SK.at(x, y, 0, [-s, s], fn); // facing left: the pose mirrored
  const sheets = [
    [ // 0: the run
      ['Lionheart gallop 0', (x, y) => L(x, y, .62, () => LH.walk({ run: 1, dist: 0, face: 'stern', lx: 1, blink: false }))],
      ['Lionheart gallop 1', (x, y) => L(x, y, .62, () => LH.walk({ run: 1, dist: 150, face: 'stern', lx: 1, blink: false }))],
      ['Whitestorm gallop 0', (x, y) => L(x, y, .56, () => WR.pose('walk', 0, 0, 1, { coat: 'white', run: 1, dist: 0, face: 'neutral', lx: 1, blink: false }))],
      ['Whitestorm gallop 1', (x, y) => L(x, y, .56, () => WR.pose('walk', 0, 0, 1, { coat: 'white', run: 1, dist: 160, face: 'neutral', lx: 1, blink: false }))],
      ['Rusty gallop 0', (x, y) => L(x, y, .62, () => { noCollar(() => R.walk({ run: 1, dist: 0, face: 'worried', lx: 1, blink: false })); sideCollar(0, .3); })],
      ['Rusty gallop 1', (x, y) => L(x, y, .62, () => { noCollar(() => R.walk({ run: 1, dist: 150, face: 'worried', lx: 1, blink: false })); sideCollar(0, -.3); })],
      ['Lionheart leap', (x, y) => L(x, y, .62, () => LH.leap({ face: 'stern' }))],
      ['Whitestorm leap', (x, y) => L(x, y, .56, () => WR.pose('leap', 0, 0, 1, { coat: 'white', face: 'neutral' }))],
    ],
    [ // 1: the water, Ravenpaw, Longtail, Bluestar
      ['Rusty at the edge', (x, y) => L(x, y, .66, () => { noCollar(() => R.stand({ crouch: .3, face: 'worried', lx: .6, ly: .9, earBack: .5, blink: false })); sideCollar(.3, 0); })],
      ['Rusty wading, wet', (x, y) => L(x, y, .66, () => { noCollar(() => R.walk({ dist: 120, crouch: .1, wet: .7, face: 'worried', lx: 1, blink: false })); sideCollar(.1, .2); })],
      ['Rusty leap', (x, y) => L(x, y, .62, () => { noCollar(() => R.leap({ face: 'alarmed' })); SK.at(0, 0, -.16, 1, () => sideCollar(0, .4)); })],
      ['Ravenpaw stagger', (x, y) => L(x, y, .5, () => WR.pose('walk', 0, 0, 1, { coat: 'raven', dist: 90, crouch: .2, face: 'alarmed', lx: 1, blink: false }))],
      ['Ravenpaw climb (rot)', (x, y) => SK.at(x, y, .55, [-.5, .5], () => WR.pose('walk', 0, 0, 1, { coat: 'raven', dist: 60, crouch: .5, face: 'alarmed', lx: 1, ly: -.5, blink: false }))],
      ['Longtail crouch, collar', (x, y) => L(x, y, .8, () => WR.pose('walk', 0, 0, 1, { coat: 'paletabby', dist: 110, crouch: .28, face: 'annoyed', talk: .25, lx: 1, earBack: .6, blink: false }))],
      ['Bluestar leap', (x, y) => L(x, y, .7, () => BL.leap({ face: 'stern' }))],
      ['Bluestar stand', (x, y) => L(x, y, .7, () => BL.stand({ face: 'stern', lx: 1, blink: false }))],
    ],
  ];
  SK.film({
    duration: 2, fadeOut: 0, speedLines: false, camera: SK.camera([[0, [W / 2, SK.H / 2, 1], SK.E.lin], [2, [W / 2, SK.H / 2, 1], SK.E.lin]], []),
    overlay(t) {
      const c = SK.ctx(); c.fillStyle = '#23303a'; c.fillRect(0, 0, W, SK.H);
      const sh = sheets[t < 1 ? 0 : 1];
      sh.forEach(([name, fn], i) => {
        const x = 270 + (i % 2) * 540, y = 380 + Math.floor(i / 2) * 430;
        ground(x, y); fn(x, y); label(name, x, y + 44);
      });
    },
    draw() {},
  });
})();
