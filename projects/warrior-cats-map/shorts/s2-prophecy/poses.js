/* The pose sheet for Short 2 (the prophecy), every cat at the size the film shows it: look at it at full
   size before using a pose. t 0: the two seen from behind, looking up at the sky, side by side as the film
   places them; then each sitting to face us (Bluestar sad, then puzzled; Spottedleaf bristling, then warm).
   t 1: Rusty asleep in his bed with his collar, the wounded warriors resting, the nursery's kits, the four
   Clans' faces, Rusty on his fence. Run: sketch-render.py --manifest poses.json --stills 0,1 */
(function () {
  'use strict';
  const { clamp } = SK;
  const R = SK.cast.rusty, BL = SK.cast.bluestar, SP = SK.cast.spottedleaf, OK = SK.cast.oakheart, WR = SK.cast.warrior, W = SK.W, H = SK.H;
  SK.setStyle('clean', {}); SK.C.paper = '#23303a';
  const label = (s, x, y) => { const c = SK.ctx(); c.save(); c.font = '600 32px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, x, y); c.restore(); };
  const ground = (y) => { const c = SK.ctx(); c.fillStyle = '#3d4d5a'; c.fillRect(0, y, W, 6); };
  SK.film({
    duration: 2, fadeOut: 0, speedLines: false, camera: SK.camera([[0, [W / 2, H / 2, 1], SK.E.lin], [2, [W / 2, H / 2, 1], SK.E.lin]], []),
    overlay(t) {
      const c = SK.ctx(); c.fillStyle = '#23303a'; c.fillRect(0, 0, W, H);
      if (t < 1) {
        let y = 640; ground(y);
        SK.at(360, y, 0, 1.15, () => BL.back({ up: .8, tailSide: -1 }));
        SK.at(720, y, 0, 1.15, () => SP.back({ up: .8, tailSide: 1 }));
        label('back, up .8 (Bluestar, tail left · Spottedleaf, tail right) s 1.15', W / 2, y + 44);
        y = 1180; ground(y);
        SK.at(290, y, 0, 1.15, () => BL.sit({ face: 'sad', up: .55, lx: .2, blink: false }));
        SK.at(790, y, 0, 1.15, () => SP.sit({ face: 'alarmed', up: .5, puff: 1, blink: false }));
        label('Bluestar sit sad up .55 · Spottedleaf sit alarmed puff 1', W / 2, y + 44);
        y = 1760; ground(y);
        SK.at(290, y, 0, 1.15, () => BL.sit({ face: 'puzzled', tilt: .12, lx: .7, blink: false }));
        SK.at(790, y, 0, 1.15, () => SP.sit({ face: 'warm', lx: -.6, blink: false }));
        label('Bluestar puzzled · Spottedleaf warm', W / 2, y + 44);
        return;
      }
      // Rusty asleep in his bed, the collar the film draws on his curled drawing (as in why-collar)
      let y = 470; const s = 1.2, x0 = 420;
      c.save(); c.fillStyle = '#7c3b34'; c.beginPath(); c.ellipse(x0 + 10, y - 6, 380, 60, 0, 0, Math.PI * 2); c.fill(); c.restore();
      SK.at(x0, y - 24, 0, s, () => R.curl({ twitch: .5 }));
      label('Rusty curl s 1.2 (collar drawn by film)', 420, y + 70);
      SK.at(870, y - 30, 0, .9, () => R.sit({ face: 'happy', perch: true, lx: -.8, blink: false }));
      label('sit perch .9', 870, y + 70);
      y = 760; ground(y);
      WR.pose('lie', 280, y, .62, { coat: 'grey', seed: 1 });
      WR.pose('lie', 760, y, .62, { coat: 'cream', seed: 2, flip: true, stir: .5 });
      label('warrior lie .62 (grey · cream flip)', W / 2, y + 44);
      y = 1020;
      [['cream', 180], ['grey', 380], ['brown', 580]].forEach(([coat, x]) => WR.pose('head', x, y, .34, { coat, face: 'neutral', blink: 1 }));
      label('kits: warrior head .34, eyes shut', 380, y + 110);
      y = 1400;
      SK.at(150, y, 0, .8, () => BL.head({ face: 'alarmed', earBack: .6, blink: false }));
      SK.at(410, y, 0, .8, () => OK.head({ face: 'alarmed', earBack: .6, blink: false }));
      WR.pose('head', 670, y, .8, { coat: 'cream', face: 'alarmed', earBack: .6, blink: false });
      WR.pose('head', 930, y, .8, { coat: 'dusk', face: 'alarmed', earBack: .6, blink: false });
      label('four Clans: Bluestar · Oakheart · cream · dusk, head .8', W / 2, y + 170);
      y = 1760;
      SK.at(300, y, 0, .92, () => R.head({ face: 'happy', blink: false }));
      SK.at(760, y, 0, .9, () => R.sit({ face: 'neutral', lx: -.9, ly: -.2, perch: true, blink: false }));
      label('Rusty head .92 · sit perch', W / 2, y + 60);
      void clamp;
    },
    draw() {},
  });
})();
