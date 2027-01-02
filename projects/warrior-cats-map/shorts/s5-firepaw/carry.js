/* A pose sheet for Short 5: Tigerclaw dragging Redtail's body, facing left, at the size the film shows him; and Oakheart
   sitting among ThunderClan cats. Tries three ways to hold the body; a red dot marks where the film puts his jaws.
   Run: sketch-render.py --manifest carry.json --stills 0.5 */
(function () {
  'use strict';
  const TC = SK.cast.tigerclaw, WR = SK.cast.warrior, OH = SK.cast.oakheart, W = SK.W, TAU = Math.PI * 2;
  SK.setStyle('clean', {}); SK.C.paper = '#23303a';
  const label = (s, x, y) => { const c = SK.ctx(); c.save(); c.font = '600 30px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, x, y); c.restore(); };
  const dot = (x, y) => { const c = SK.ctx(); c.fillStyle = '#ff3030'; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); };
  const S = .92;
  Object.assign(WR.COATS, { redtail: { fur: '#9a4f28', furLt: '#b9683a', shade: '#6e3418', shadeDk: '#3e1c0c', cream: '#e0b894', stripe: '#5a2810', earIn: '#e0a090', eye: '#e0b030', eyeDk: '#a07010', nose: '#4a2418', brow: '#4a2010' } });
  function carry(x, y, cr, th, bs, dx, dy, lbl) {
    const c = SK.ctx(); c.fillStyle = '#3d4d5a'; c.fillRect(x - 520, y, 1040, 6);
    const mx = x - 300 * S;
    c.save(); c.fillStyle = 'rgba(120,10,14,.75)'; c.beginPath(); c.ellipse(mx + dx - 20, y + 4, 120, 12, 0, 0, TAU); c.fill(); c.restore(); // blood under him
    SK.at(mx + dx, y + dy, th, bs, () => WR.pose('lie', 0, 0, 1, { coat: 'redtail', breath: 0, stir: 0 }));
    SK.at(x, y, 0, [-S, S], () => TC.walk({ dist: 875, crouch: cr, face: 'stern', lx: 1, ly: .3, blink: false }));
    label(lbl, 540, y + 46);
  }
  SK.film({
    duration: 1, fadeOut: 0, speedLines: false, camera: SK.camera([[0, [W / 2, SK.H / 2, 1], SK.E.lin], [1, [W / 2, SK.H / 2, 1], SK.E.lin]], []),
    overlay() {
      const c = SK.ctx(); c.fillStyle = '#23303a'; c.fillRect(0, 0, W, SK.H);
      carry(720, 420, .3, -.55, .64, -100, -75, 'A: rot -.55, up 75');
      carry(720, 880, .45, -.6, .64, -95, -70, 'B: crouch .45, rot -.6, up 70');
      carry(720, 1340, .55, -.5, .64, -90, -55, 'C: crouch .55, rot -.5, up 55');
      // Oakheart in a ThunderClan crowd at the film's size
      const y = 1780; c.fillStyle = '#3d4d5a'; c.fillRect(0, y, W, 6);
      [[220, 'grey'], [380, 'OAK'], [540, 'white'], [700, 'cream'], [860, 'silver']].forEach(([x, coat]) => {
        if (coat === 'OAK') SK.at(x, y, 0, .56, () => OH.sit({ face: 'neutral', lx: .5, ly: -.4, blink: false }));
        else SK.at(x, y, 0, .5, () => WR.pose('sit', 0, 0, 1, { coat, face: 'annoyed', lx: -.6, blink: false }));
      });
      label('Oakheart (2nd) among ThunderClan cats', 540, y + 46);
    },
    draw() {},
  });
})();
