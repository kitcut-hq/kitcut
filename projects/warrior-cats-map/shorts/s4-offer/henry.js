/* Short 4's second pose sheet: Henry (the warrior body in a plump brown tabby coat, asleep on his back, hugely round,
   in a vet's cone) at the size the film shows him, against his garden; the nose touch with the gap closed; Firepaw (no
   collar) crouched, stopped on all four paws, beside a rounder Smudge by the fallen tree.
   Run: sketch-render.py --manifest ../shorts/s4-offer/henry.json --stills 0.5,1.5 */
(function () {
  'use strict';
  const R = SK.cast.rusty, SM = SK.cast.smudge, WR = SK.cast.warrior, W = SK.W, H = SK.H, TAU = Math.PI * 2, S = SK.S;
  Object.assign(WR.COATS, { henry: { fur: '#8c6c4a', furLt: '#a98a66', shade: '#6c5034', shadeDk: '#46321e', cream: '#dcc6a4', stripe: '#3e2c1a', earIn: '#e6b2a8', eye: '#d8b040', eyeDk: '#8a6a10', nose: '#b07a6a', brow: '#3e2c1a' } });
  SK.setStyle('clean', {}); SK.C.paper = '#2c4a2a';
  const label = (s, x, y) => { const c = SK.ctx(); c.save(); c.font = '600 30px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, x, y); c.restore(); };
  function rr(c, x, y, ww, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + ww, y, x + ww, y + hh, r); c.arcTo(x + ww, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + ww, y, r); c.closePath(); }
  const noCollar = (fn) => { SK.NO_COLLAR = true; try { fn(); } finally { SK.NO_COLLAR = false; } };
  // Henry, the fat old tabby next door, asleep on his back in his garden: the warrior body in a plump brown tabby coat,
  // made hugely round by a belly of fur under it, and a vet's cone round his neck. Nothing in the film says a word about
  // the cone. (The flop's head sits at (-150, -70) x 1.1 in its own units, turned on its side by -1.25.)
  // Henry, the fat old tabby next door, asleep on his back in his garden: the warrior body in a plump brown tabby coat,
  // made hugely round by a belly of fur under it, and a vet's cone round his neck. Nothing in the film says a word about
  // the cone. (The flop's head sits at (-150, -70) x 1.1 in its own units, turned on its side by -1.25.)
  function henry(x, y, s, t, NECK0, RIM0) {
    const B = 1.1, br = 1 + .03 * Math.sin(t * 1.6), col = WR.COATS.henry, S = SK.S;
    const HX = -150 * B, HY = -70 * B, HR = -1.25, HS = .95 * B;
    // the cone, in his head's own units: the shell from the ring at his neck (behind his head) out to the rim, which stands
    // forward of his face; the rim is a little off the neck ring's centre, toward his crown, so it reads as a lampshade
    const NECK = NECK0 || [0, 30, 100, 96], RIM = RIM0 || [-10, -18, 232, 216];
    const coneShell = () => SK.at(HX, HY, HR, HS, () => { // the funnel's wall, behind his head: plastic, darker toward his neck
      const c = SK.ctx(); c.save();
      const gr = c.createRadialGradient(NECK[0], NECK[1], NECK[2] * .9, RIM[0], RIM[1], RIM[2]);
      gr.addColorStop(0, 'rgba(150,180,206,.96)'); gr.addColorStop(.55, 'rgba(206,224,240,.94)'); gr.addColorStop(1, 'rgba(236,245,252,.94)');
      c.beginPath(); c.ellipse(RIM[0], RIM[1], RIM[2], RIM[3], 0, 0, TAU); c.ellipse(NECK[0], NECK[1], NECK[2], NECK[3], 0, 0, TAU, true);
      c.fillStyle = gr; c.fill('evenodd');
      c.strokeStyle = 'rgba(110,146,178,.7)'; c.lineWidth = 4;
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.beginPath(); c.moveTo(NECK[0] + Math.cos(a) * NECK[2], NECK[1] + Math.sin(a) * NECK[3]); c.lineTo(RIM[0] + Math.cos(a) * (RIM[2] - 16), RIM[1] + Math.sin(a) * (RIM[3] - 16)); c.stroke(); }
      c.lineWidth = 10; c.strokeStyle = '#7f9fbd'; c.beginPath(); c.ellipse(NECK[0], NECK[1], NECK[2] + 4, NECK[3] + 4, 0, 0, TAU); c.stroke(); // its edge at his neck
      for (let i = 0; i < 7; i++) { // the lacing tabs that tie it to a collar
        const a = i / 7 * TAU + .3, tx = NECK[0] + Math.cos(a) * (NECK[2] + 20), ty = NECK[1] + Math.sin(a) * (NECK[3] + 20);
        c.save(); c.translate(tx, ty); c.rotate(a); c.fillStyle = '#eef4fa'; rr(c, -16, -12, 32, 24, 8); c.fill(); c.strokeStyle = '#1b2530'; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#5d7893'; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); c.restore();
      }
      c.restore();
    });
    const coneRim = () => SK.at(HX, HY, HR, HS, () => { // the rim, standing forward of his face: a plain plastic band
      const c = SK.ctx(); c.save();
      c.lineWidth = 22; c.strokeStyle = '#f2f7fc'; c.beginPath(); c.ellipse(RIM[0], RIM[1], RIM[2] - 10, RIM[3] - 10, 0, 0, TAU); c.stroke();
      c.lineWidth = 6; c.strokeStyle = '#1b2530'; c.beginPath(); c.ellipse(RIM[0], RIM[1], RIM[2] + 2, RIM[3] + 2, 0, 0, TAU); c.stroke();
      c.lineWidth = 4; c.strokeStyle = '#7f9fbd'; c.beginPath(); c.ellipse(RIM[0], RIM[1], RIM[2] - 22, RIM[3] - 22, 0, 0, TAU); c.stroke();
      c.restore();
    });
    SK.at(x, y, 0, s, () => {
      const c = SK.ctx();
      c.save(); c.beginPath(); c.rect(-2000, -2000, 4000, 2006); c.clip(); coneShell(); c.restore(); // the cone rests on the grass: nothing below it
      SK.at(20 * B, -66 * B, 0, [B, B * br], () => { // the round belly, under the body
        SK.wash(S.ellC(0, -60, 178, 122), col.fur, { seed: 7100 });
        SK.wash(S.ellC(6, -104, 122, 64), col.cream, { seed: 7101, dx: 0, dy: 0 });
        for (let i = 0; i < 4; i++) SK.ink(S.line(-160 + i * 20, -80 - i * 16, -128 + i * 24, -36 - i * 8, 3), { w: 7, col: col.stripe, seed: 7110 + i, dbl: false });
        for (let i = 0; i < 4; i++) SK.ink(S.line(160 - i * 20, -80 - i * 16, 128 - i * 24, -36 - i * 8, 3), { w: 7, col: col.stripe, seed: 7120 + i, dbl: false });
        SK.ink(S.ell(0, -60, 178, 122), { w: 5.5, seed: 7102 });
      });
      WR.pose('flop', 0, 0, 1, { coat: 'henry', face: 'bliss', blink: 1, kicking: .06, kick: 1.1, collar: false });
      c.save(); c.beginPath(); c.rect(-2000, -2000, 4000, 2006); c.clip(); coneRim(); c.restore();
    });
  }
  function sideCollar(cr, swing) {
    const c = SK.ctx(), rx = 66, ry = 24, tilt = .2 + cr * .12;
    c.save(); c.translate(168 + 30 * cr, -252 + 96 * cr); c.rotate(tilt); c.lineCap = 'round';
    c.strokeStyle = '#1b2530'; c.lineWidth = 30; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, Math.PI * .04, Math.PI * .96); c.stroke();
    c.strokeStyle = '#3f72b5'; c.lineWidth = 21; c.stroke(); c.restore();
  }
  SK.film({
    duration: 2, fadeOut: 0, speedLines: false, camera: SK.camera([[0, [W / 2, H / 2, 1], SK.E.lin], [2, [W / 2, H / 2, 1], SK.E.lin]], []),
    overlay(t) {
      const c = SK.ctx(); c.fillStyle = '#2c4a2a'; c.fillRect(0, 0, W, H);
      if (t < 1) {
        henry(600, 820, 1.28, t); label('the cone, film size', 560, 870);
        henry(600, 1700, 2.0, t); label('the same at 2x', 560, 1750);
      } else {
        const gy = 700, s = 1.06, gap = 0;
        c.fillStyle = '#3d4d5a'; c.fillRect(0, gy, W, 5);
        SK.at(540 - 305 * s - gap, gy, 0, s, () => { noCollar(() => R.walk({ dist: 0, face: 'sad', lx: 1, ly: .2, blink: false })); sideCollar(0, 0); });
        SK.at(540 + 322 * s + gap, gy, 0, s, () => SM.walk({ dist: 0, flip: true, face: 'sad', lx: 1, ly: .2, blink: false }));
        label('noses (gap 0)', 540, gy + 40);
        const g2 = 1500; c.fillStyle = '#3d4d5a'; c.fillRect(0, g2, W, 5);
        c.fillStyle = '#5d4027'; c.fillRect(560, g2 - 110, 620, 110);
        SK.at(800, g2, 0, [1.08 * 1.12, 1.08], () => SM.sit({ face: 'alarmed', lx: -.8, ly: -.1, earBack: .5 }));
        SK.at(300, g2, 0, .98, () => noCollar(() => R.walk({ dist: 0, crouch: .45, face: 'puzzled', lx: 1, ly: .2, blink: false })));
        label('firepaw crouch .45, smudge round', 540, g2 + 40);
      }
    },
    draw() {},
  });
})();
