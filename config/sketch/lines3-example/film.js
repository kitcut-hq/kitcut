/* The lines3 gallery (scripts/check-lines3.py): four subjects drawn with sketch/lines3.js, each
   for 3 s, in five looks one after the other -- crayon on paper, clean on white, crayon on the
   night ground, collage on kraft (moving on twos, nudged), and clean lines over a painting (here a
   backdrop painted in code, so the gallery needs no file). The film's camera rests on 0, 0, as a
   studio film's does, so every SK.view3 here is the header's own recipe. */
(function () {
  'use strict';
  const { E, clamp } = SK, L = SK.L3;
  const LOOKS = ['crayon', 'clean', 'night', 'collage', 'painted'];
  const SUBJECTS = ['globe', 'skyline', 'xray', 'product', 'shapes'];
  const PAGE = 3;

  function look(name) {
    if (name === 'crayon') { SK.setStyle('crayon'); SK.setGround('paper'); }
    else if (name === 'clean') { SK.setStyle('clean'); SK.setGround('white'); }
    else if (name === 'night') { SK.setStyle('crayon'); SK.setGround('night'); }
    else if (name === 'collage') { SK.setStyle('collage'); SK.setGround('kraft'); }
    else { SK.setStyle('clean', { grain: .2, vignette: .12, handheld: .3 }); SK.setGround('white'); }
  }

  // a stand-in for a painting: a dawn sky, a low sun and hills, soft-edged
  function painting() {
    SK.fx(() => {
      const g = SK.ctx().createLinearGradient(0, -540, 0, 540);
      g.addColorStop(0, '#f4b183'); g.addColorStop(.55, '#f7d9a8'); g.addColorStop(1, '#7fa37a');
      SK.ctx().fillStyle = g; SK.ctx().fillRect(-1100, -700, 2200, 1400);
      SK.wash(SK.S.ellC(520, -150, 120, 120), '#fff1c9', { dx: 0, dy: 0, tex: false });
      SK.wash([[-1100, 260], [-500, 120], [0, 230], [600, 90], [1100, 220], [1100, 700], [-1100, 700]], '#5d8a63', { dx: 0, dy: 0, tex: false });
      SK.wash([[-1100, 380], [-300, 300], [400, 400], [1100, 330], [1100, 700], [-1100, 700]], '#3f6b4c', { dx: 0, dy: 0, tex: false });
    }, { blur: 6 });
  }

  function label(text, lk) {
    if (lk === 'collage') SK.tape(text, 0, -440, { size: 44, col: '#f3ce4f', seed: 7 });
    else SK.txt(text, 0, -440, { size: 60, col: lk === 'painted' ? '#3a2a1c' : SK.C.text });
  }

  const TORUS = (() => {
    const R = 230, r = 95, nu = 28, nv = 14, P = (u, v) => [(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)];
    const tris = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const u0 = 2 * Math.PI * i / nu, u1 = 2 * Math.PI * (i + 1) / nu, v0 = 2 * Math.PI * j / nv, v1 = 2 * Math.PI * (j + 1) / nv;
      tris.push([P(u0, v0), P(u1, v0), P(u1, v1)], [P(u0, v0), P(u1, v1), P(u0, v1)]);
    }
    return tris;
  })();

  const SUBJECT = {
    globe(u, C) {
      SK.view3({ x: 0, y: 0, z: 0, sx: 0, sy: 0, d: 1500 });
      const pose = { x: 0, y: 30, z: 0, spin: -.45 - .25 * u, rx: .35 };
      SK.lines3([
        L.sphere({ r: 320, lat: 8, lng: 16, fill: C.globe, ...pose }),
        L.path(L.arc([38.7, -9.1], [40.7, -74], 320, { lift: .14 }), { ...pose, col: C.route, lw: 7, p: E.inOut(clamp(u / 2.2)) }),
      ]);
    },
    skyline(u, C) {
      SK.view3({ x: 0, y: 60, z: 0, sx: 0, sy: 60, yaw: -.5 + .35 * u, pitch: -.42, d: 1700 });
      const H = [240, 400, 310, 500, 280, 360, 220, 440, 330], items = [];
      H.forEach((h, i) => {
        const gx = (i % 3 - 1) * 220, gz = (Math.floor(i / 3) - 1) * 220;
        items.push(L.box({ x: gx, y: 260 - h / 2, z: gz, w: 140, h, d: 140, cols: 2, rows: Math.round(h / 70), fill: C.building, seed: 10 + i }));
      });
      items.push(L.cylinder({ x: -220, y: 260 - 500 - 35, z: 0, r: 42, h: 70, rings: 1, fill: C.tank, seed: 60 }));
      SK.lines3(items, { w: 4 });
    },
    xray(u) {
      SK.view3({ x: 0, y: 0, z: 0, sx: 0, sy: 0, d: 1400 });
      SK.lines3([L.mesh({ tris: TORUS, crease: 25, x: 0, y: 30, z: 0, rx: .9 + u * .25, rz: u * .35 })], { w: 4, hidden: .3 });
    },
    shapes(u, C) {
      SK.view3({ x: 0, y: 40, z: 0, sx: 0, sy: 40, pitch: -.32, d: 1600 });
      SK.lines3([
        L.lathe({ profile: VASE, rings: false, ribs: 0, fill: C.can, x: -380, y: 40, spin: u * .4, seed: 90 }),
        L.extrude({ shape: GEAR, d: 50, fill: C.box, x: 0, y: 40, ry: .5 + u * .3, rx: -.2, rz: u * .5, seed: 91 }),
        L.extrude({ shape: HOUSE, d: 140, fill: C.building, x: 380, y: 40, ry: -.6 + u * .25, seed: 92 }),
      ], { w: 5 });
    },
    product(u, C) {
      SK.view3({ x: 0, y: 40, z: 0, sx: 0, sy: 40, pitch: -.3, d: 1600 });
      SK.lines3([
        L.cylinder({ x: -170, y: 60, z: 0, r: 110, h: 300, rings: 2, ribs: 0, fill: C.can, ry: u * .4, seed: 70 }),
        L.box({ x: 220, y: 110, z: 40, w: 260, h: 200, d: 180, fill: C.box, ry: .5 + u * .3, seed: 80 }),
      ], { w: 5 });
    },
  };

  const N = LOOKS.length * SUBJECTS.length, pageOf = (t) => Math.min(N - 1, Math.floor(t / PAGE));
  const lookOf = (t) => LOOKS[Math.floor(pageOf(t) / SUBJECTS.length)];

  // a gear's outline: teeth round a rim (L.extrude takes any outline, concave too)
  const GEAR = (() => {
    const out = [], teeth = 12;
    for (let i = 0; i < teeth; i++) {
      const a = 2 * Math.PI * i / teeth, w = Math.PI / teeth;
      for (const [da, r] of [[-w * .55, 95], [-w * .35, 125], [w * .35, 125], [w * .55, 95]]) out.push([r * Math.sin(a + da), -r * Math.cos(a + da)]);
    }
    return out;
  })();
  const HOUSE = [[-110, 110], [-110, -20], [0, -120], [110, -20], [110, 110], [35, 110], [35, 30], [-35, 30], [-35, 110]];
  const VASE = [[0, -170], [38, -170], [34, -140], [44, -110], [96, -40], [104, 30], [80, 120], [56, 170], [0, 170]];

  SK.film({
    duration: N * PAGE,
    camera: SK.camera([[0, [0, 0, 1]]]),
    // the look is set here, before the engine lays the paper down: set in draw(), every look's
    // first page would come out on the paper of the look before it
    ground: (t) => { look(lookOf(t)); return SK.ground.name; },
    draw(t) {
      const k = pageOf(t), lk = lookOf(t), sub = SUBJECTS[k % SUBJECTS.length];
      if (lk === 'painted') painting();
      if (lk === 'collage') SK.sheet(0, 40, 1500, 900, { col: '#f3ead8', seed: 5 + k });
      const C = SK.C, dark = lk === 'night';
      const pal = {
        globe: dark ? '#2f6f8f' : C.teal, route: C.accent,
        building: dark ? '#2b3557' : lk === 'collage' ? '#efe4cf' : C.cream, tank: C.wood,
        can: lk === 'collage' ? '#d9533f' : C.heart, box: dark ? '#2b3557' : C.yellow,
      };
      // the collage look moves on twos, like the paper round it
      const local = t - k * PAGE, u = lk === 'collage' ? SK.step(local) : local;
      SUBJECT[sub](u, pal);
      label(lk + ': ' + sub, lk);
    },
  });
})();
