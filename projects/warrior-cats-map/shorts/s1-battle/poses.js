/* Pose sheets for Short 1's cats, at the sizes the film shows them. Page 1 (t 0): which moment of the stride to freeze on,
   for Tigerclaw, Oakheart and a warrior, low (crouch .6) and upright. Page 2 (t 1.2): the held and moving poses the film uses.
   Run: sketch-render.py --manifest poses.json --stills 0,1.2 */
(function () {
  'use strict';
  const W = SK.W, H = SK.H, TG = SK.cast.tigerclaw, OK = SK.cast.oakheart, WR = SK.cast.warrior;
  Object.assign(WR.COATS, {
    redtail: { fur: '#3b2a22', furLt: '#5a3f30', shade: '#24170f', shadeDk: '#110a06', cream: '#d8612b', stripe: '#d9552a', earIn: '#c08a80', eye: '#e9c23c', eyeDk: '#a8861a', nose: '#1d120c', brow: '#d0602e' },
    mousefur: { fur: '#7a5c48', furLt: '#987a64', shade: '#5b4333', shadeDk: '#35271c', cream: '#cbb59c', stripe: '#6b4f3c', earIn: '#d9a294', eye: '#e3a63a', eyeDk: '#a06e18', nose: '#4a3226', brow: '#4d3626' },
    slate: { fur: '#5f6b74', furLt: '#7f8b94', shade: '#46515a', shadeDk: '#262e34', cream: '#b6c0c8', stripe: '#38424a', earIn: '#d0a6ac', eye: '#d8c24c', eyeDk: '#98841a', nose: '#30363c', brow: '#333b42' },
  });
  SK.setStyle('clean', {}); SK.C.paper = '#23303a';
  const label = (s, x, y) => { const c = SK.ctx(); c.save(); c.font = '600 28px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, x, y); c.restore(); };
  const ground = (x, y, w = 340) => { const c = SK.ctx(); c.fillStyle = '#3d4d5a'; c.fillRect(x - w / 2, y, w, 5); };
  SK.film({
    duration: 2.4, fadeOut: 0, speedLines: false, camera: SK.camera([[0, [W / 2, H / 2, 1], SK.E.lin], [2.4, [W / 2, H / 2, 1], SK.E.lin]], []),
    overlay(t) {
      const c = SK.ctx(); c.fillStyle = '#23303a'; c.fillRect(0, 0, W, H);
      if (t < 1) {
        // six rows: Tigerclaw low, Tigerclaw up, Oakheart low (facing left), Oakheart up, warrior low, warrior up; five distances each
        const rows = [['TG', .6], ['TG', 0], ['OK', .6], ['OK', 0], ['WR', .6], ['WR', 0]];
        rows.forEach(([who, cr], r) => { for (let k = 0; k < 5; k++) {
          const d = 600 + k * 30, x = 110 + k * 215, y = 250 + r * 300, s = .36;
          ground(x, y, 200);
          const o = { crouch: cr, dist: d, face: 'neutral', lx: 1, blink: false };
          if (who === 'TG') SK.at(x, y, 0, s, () => TG.walk(o));
          else if (who === 'OK') SK.at(x, y, 0, s, () => OK.walk(Object.assign({ flip: true }, o)));
          else WR.pose('walk', x, y, s, Object.assign({ coat: 'silver' }, o));
          label(who + ' ' + (cr ? 'low ' : 'up ') + d, x, y + 36);
        } });
        return;
      }
      // page 2
      let x = 190, y = 330, s = .5;
      ground(x, y); SK.at(x, y, 0, s, () => TG.leap({ face: 'fierce' })); label('TG leap', x, y + 40);
      x = 540; ground(x, y); WR.pose('leap', x, y, s * .9, { coat: 'dusk', flip: true, face: 'fierce' }); label('dusk leap, flip', x, y + 40);
      x = 890; ground(x, y); WR.pose('flop', x, y, s * .9, { coat: 'silver', face: 'alarmed', kicking: .8 }); label('silver flop', x, y + 40);
      y = 700;
      x = 190; ground(x, y); WR.pose('walk', x, y, s * .9, { coat: 'silver', run: .9, dist: 640, wet: 1, face: 'fierce', lx: 1 }); label('silver run wet', x, y + 40);
      x = 540; ground(x, y); SK.at(x, y, 0, s, () => TG.walk({ flip: true, dist: 660, lookBack: true, face: 'blaze', blink: false })); label('TG lookBack, flip', x, y + 40);
      x = 890; ground(x, y); WR.pose('walk', x, y, s * .9, { coat: 'redtail', dist: 660, face: 'stern', talk: .7, lx: 1 }); label('redtail walk', x, y + 40);
      y = 1090;
      // the pin on Mousefur: the RiverClan tom behind and over her, her flat on her belly
      x = 300; ground(x, y, 480);
      WR.pose('walk', x + 60, y - 30, s * .9, { coat: 'silver', flip: true, crouch: .35, dist: 660, face: 'snarl', talk: .5, lx: -1, ly: .8 });
      WR.pose('stand', x - 40, y, s * .72, { coat: 'mousefur', crouch: 1, face: 'alarmed', earBack: .8, lx: -1, blink: false });
      label('pin: silver over mousefur (crouch 1)', x, y + 40);
      x = 820; ground(x, y); WR.pose('walk', x, y, s * .72, { coat: 'mousefur', dist: 660, face: 'worried', lx: 1 }); label('mousefur walk', x, y + 40);
      y = 1500;
      x = 280; SK.at(x, y - 120, -1.15, .9, () => OK.head({ face: 'annoyed', lx: .4, ly: -.6, blink: false })); label('OK head on its side', x, y + 40);
      x = 760; SK.at(x, y - 150, .2, .95, () => TG.head({ face: 'snarl', talk: .6, lx: -.6, ly: .6, blink: false })); label('TG head snarl', x, y + 40);
      y = 1820;
      x = 190; ground(x, y); SK.at(x, y, 0, s, () => TG.walk({ dist: 660, face: 'blaze', puff: .5, lx: 1, talk: .6 })); label('TG walk blaze puff', x, y + 40);
      x = 540; ground(x, y); SK.at(x, y, 0, s, () => OK.walk({ flip: true, dist: 660, crouch: .35, face: 'snarl', puff: .4 })); label('OK crouch .35 snarl', x, y + 40);
      x = 890; ground(x, y); WR.pose('walk', x, y, s * .9, { coat: 'grey', dist: 660, crouch: .6, face: 'fierce', lx: 1 }); label('grey low', x, y + 40);
    },
    draw() {},
  });
})();
