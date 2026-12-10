// The kit's own motion check (hand-written, not a film Claude made): every new tool once.
const C = SK.DATA.content, F = 'Sofia Sans Condensed', B = RK.box;
const R = RK.roles({ accent: '#7c5cff', pop: '#ffd166' }, 'dark', 'split');
const G = [R.bg, R.accent, R.pop, RK.on(R, 'pop').ink];
const L = RK.once(() => ({
  hook: RK.block(C.hook, { fam: F, wt: 900, maxW: B.w, max: 210 }),
  product: RK.block(C.product, { fam: F, wt: 900, maxW: B.w, max: 220, mark: 'block' }),
  face: RK.block(C.face, { fam: F, wt: 900, maxW: 520, max: 110, track: .2 }),
  proof: RK.block(C.proof, { fam: F, wt: 900, maxW: B.w, max: 260 }),
  turn: RK.block(C.turn, { fam: F, wt: 900, maxW: B.w, max: 200 }),
  cta: RK.block(C.cta, { fam: F, wt: 900, maxW: B.w, max: 150 }),
}));
const card = (x, y, col) => RK.fill(RK.rr(x, y, 620, 760, 60), col, { label: 'card' });
function draw(t) {
  const c = SK.ctx(), l = L();
  c.fillStyle = G[0]; c.fillRect(-SK.W / 2, -SK.H / 2, SK.W, SK.H);
  // 0-2: the hook arrives broken and fixes itself; the card floats; a sheet sweeps in the next ground from the bottom
  RK.sheet(RK.io(RK.seg(t, 1.55, .5)), 'bottom', G[1]);
  if (t < 2.05) {
    RK.text(l.hook, B.x0, B.y0 + l.hook.h / 2, t, { how: 'fix', col: R.ink, em: R.pop, out: 1.5 });
    RK.around(0, 300, RK.idle(t, 'float'), () => card(0, 300, R.pop));
  }
  // 2-4: the product rolls in (middle); the card flips to its back face; the next ground grows out of the card
  if (t >= 1.95 && t < 4.1) {
    const on = RK.on(R, 'accent'), u = RK.flipT(RK.seg(t, 2.4, .7));
    RK.text(l.product, B.x0, -120, t, { t0: 2, how: 'roll', col: on.ink, mark: 'block', markCol: on.ink, markInk: on.bg, out: 3.45, outHow: 'drop' });
    RK.flip(u, 0, 480, () => RK.fill(RK.rr(0, 0, 620, 560, 60), R.pop, { label: 'card' }), () => { RK.fill(RK.rr(0, 0, 620, 560, 60), R.bg, { label: 'card' }); RK.text(l.face, -l.face.w / 2, 0, t, { t0: 2.75, how: 'flap', col: R.bg, tile: R.ink, from: 'left' }); });
    RK.grow(RK.io(RK.seg(t, 3.55, .55)), RK.rr(0, 480, 620, 560, 60), G[2]);
  }
  // 4-6: the proof stamps in (bottom); the card is thrown off and the next one lands; a band opens through it
  if (t >= 4.05 && t < 6.1) {
    c.fillStyle = G[2]; c.fillRect(-SK.W / 2, -SK.H / 2, SK.W, SK.H);
    const on = RK.on(R, 'pop');
    RK.around(0, -150, RK.land(t, 4.6), () => card(0, -150, on.ink === R.ink ? R.accent : R.bg));
    RK.around(0, -150, RK.throwOff(t, 4.4, -2.3), () => card(0, -150, R.accent));
    RK.text(l.proof, B.x0, B.y1 - l.proof.h / 2, t, { t0: 4.1, how: 'roll', col: on.ink, em: on.accentText, out: 5.5, outHow: 'slide', to: 'left' });
    RK.band(RK.io(RK.seg(t, 5.55, .5)), 0, -150, -.5, G[3]);
  }
  // 6-8: the turn: a disc turns a notch on each beat and hops; the name drops in on it
  if (t >= 6.05) {
    c.fillStyle = G[3]; c.fillRect(-SK.W / 2, -SK.H / 2, SK.W, SK.H);
    const on = RK.on(R, G[3] === R.ink ? 'ink' : G[3]), k = RK.steps(t, [6.5, 7, 7.5], .45), y = RK.lerp(80, -260, RK.io(RK.seg(t, 7.6, .5)));
    RK.around(0, y, { ...RK.hop(t, [6.5, 7, 7.5], .5), r: k * Math.PI / 2 }, () => RK.fill(RK.rr(0, y, 420, 420, 90), R.accent, { label: 'plate' }));
    RK.text(l.turn, -l.turn.w / 2, y, t, { t0: 6.2, how: 'drop', col: RK.inkOn(R, R.accent) });
    RK.text(l.cta, B.x0, 250, t, { t0: 8, how: 'slide', from: 'left', col: on.ink, em: R.accent });
    RK.button(C.button, 0, 560, t, { t0: 8.4, press: 9, fill: R.accent, ink: RK.inkOn(R, R.accent), fam: F, wt: 900, size: 92 });
  }
}
SK.film({ duration: 10, camera: SK.camera([[0, [0, 0, 1]], [10, [0, 0, 1]]]), handheld: false, speedLines: false, fadeOut: 0, draw,
  sound: RK.sound({ accent: R.accent, dark: true, groove: 'broken', palette: 'mallets', chords: 3, quiet: [3], lick: 4, cues: [[0, 'type'], [1.55, 'swoosh'], [2, 'tick'], [2.4, 'flap'], [3.55, 'whoosh'], [4.1, 'hit'], [4.4, 'whoosh'], [4.6, 'land'], [5.55, 'swoosh'], [6.5, 'tick'], [7, 'tick'], [7.5, 'tick'], [8, 'whoosh'], [8.4, 'pop'], [9, 'press']] }) });
