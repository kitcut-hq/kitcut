const C = SK.DATA.content, F = 'Sofia Sans Condensed';
const R = RK.roles({ accent: '#ff7a59', pop: '#2d5bff' }, 'light', 'split');
const L = RK.once(() => ({ head: RK.block(C.hook, { fam: F, wt: 900, maxW: RK.box.w, max: 230, mark: 'block' }) }));
function draw(t) {
  const c = SK.ctx(), l = L(); c.fillStyle = R.bg; c.fillRect(-SK.W / 2, -SK.H / 2, SK.W, SK.H);
  RK.fill(RK.rr(0, 330, 860, 700, 90), R.accent, { label: 'panel' });
  RK.fill(RK.circle(0, 330, 200), R.bg, { label: 'dot' });
  RK.text(l.head, RK.box.x0, RK.box.y0 + l.head.h / 2, t, { t0: 0, col: R.ink, mark: 'block', markCol: R.pop, markInk: '#ffffff', out: 2 });
}
SK.film({ duration: 10, camera: SK.camera([[0, [0, 0, 1]], [10, [0, 0, 1]]]), handheld: false, speedLines: false, fadeOut: 0, draw, sound: RK.sound({ accent: '#ff7a59', groove: 'four', cues: [] }) });
