/* Magic-move bakeoff, "chart", after: a month's spending as bars; the bars stack into one whole;
   the whole curls into a pie, each label and number travelling with its part; then the pie steps
   aside and the biggest slice comes forward. On SK.magic; same layouts and times as chart-before. */
(function () {
  'use strict';
  const { S, TAU } = SK;
  SK.setStyle('clean');
  SK.setGround('white');
  const T = { a: .3, b: 2.6, c: 3.9, d: 5.8 };
  const CATS = [['rent', 40, '#2f6fdb', '#ffffff'], ['food', 30, '#e0703a', '#ffffff'], ['travel', 20, '#2f8f83', '#ffffff'], ['fun', 10, '#f6cd4b', '#1d2330']];
  const R = 290, TOT = 100, COL = 600; // the pie's radius; the stacked column's height

  function bars() {
    const out = {};
    CATS.forEach(([name, v, col], i) => {
      const x = (i - 1.5) * 250, h = v * 12;
      out[name] = { pts: S.rrect(-80, -h / 2, 160, h, 14), fill: col, x, y: 300 - h / 2 };
      out['v_' + name] = { text: String(v), size: 60, wt: 700, col: SK.C.text, x, y: 300 - h - 50 };
      out['l_' + name] = { text: name, size: 50, wt: 600, col: SK.C.textSoft, x, y: 355 };
    });
    return out;
  }
  function stack() { // one column, the parts on top of each other: the whole
    const out = {};
    let y = -COL / 2 - 20;
    CATS.forEach(([name, v, col, on]) => {
      const h = v / TOT * COL, cy = y + h / 2;
      out[name] = { pts: S.rrect(-90, -h / 2, 180, h, 8), fill: col, x: 0, y: cy };
      out['v_' + name] = { text: v + '%', size: v > 15 ? 52 : 40, wt: 700, col: on, x: 0, y: cy };
      out['l_' + name] = { text: name, size: 50, wt: 600, col: SK.C.textSoft, x: 200, y: cy };
      y += h;
    });
    return out;
  }
  function pie(cx, cy, pull = {}) {
    const out = {};
    let a0 = -Math.PI / 2 - CATS[0][1] / TOT * TAU / 2; // the first slice centred at the top: the column's order around the pie
    CATS.forEach(([name, v, col, on]) => {
      const a1 = a0 + v / TOT * TAU, mid = (a0 + a1) / 2, d = pull[name] ?? 0;
      const ox = cx + Math.cos(mid) * d, oy = cy + Math.sin(mid) * d;
      // anchored at the slice's own middle, so each part travels to its own place (anchored at
      // the pie's centre, all four would gather at one point on the way)
      const mx = Math.cos(mid) * R * .55, my = Math.sin(mid) * R * .55;
      out[name] = { pts: [[0, 0], ...S.arc(0, 0, R, a0, a1)].map(([x, y]) => [x - mx, y - my]), fill: col, x: ox + mx, y: oy + my };
      out['v_' + name] = { text: v + '%', size: d ? 72 : 60, wt: 700, col: on, x: ox + Math.cos(mid) * R * .62, y: oy + Math.sin(mid) * R * .62 };
      out['l_' + name] = { text: name, size: 50, wt: 600, col: SK.C.textSoft, x: ox + Math.cos(mid) * (R + 80), y: oy + Math.sin(mid) * (R + 70) };
      a0 = a1;
    });
    return out;
  }

  const show = SK.magic(() => [
    { t: T.a, items: bars() },
    { t: T.b, items: stack(), stagger: .06 },  // four bars, each on its own way
    { t: T.c, items: pie(0, -40) },            // the column curls as one
    { t: T.d, items: { ...pie(-400, -20, { rent: 40 }), note: { text: 'rent is the biggest slice', size: 58, wt: 700, col: SK.C.text, x: 480, y: -20 } } },
  ], { d: 1.1 });

  SK.film({
    duration: 8.5,
    camera: SK.camera([[0, [0, 0, 1]]]),
    draw(t) { show(t); },
  });
})();
