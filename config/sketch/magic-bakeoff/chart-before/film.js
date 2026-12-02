/* Magic-move bakeoff, "chart", before: the same bars, stacked column, pie and closing layout at
   the same times, made with today's engine: each picture fades and the next one pops in (the kit's
   SK.bars and SK.donut do the same: one chart out, the other grows in). */
(function () {
  'use strict';
  const { S, TAU, clamp } = SK;
  SK.setStyle('clean');
  SK.setGround('white');
  const T = { a: .3, b: 2.6, c: 3.9, d: 5.8 }, ARRIVE = .5;
  const CATS = [['rent', 40, '#2f6fdb', '#ffffff'], ['food', 30, '#e0703a', '#ffffff'], ['travel', 20, '#2f8f83', '#ffffff'], ['fun', 10, '#f6cd4b', '#1d2330']];
  const R = 290, TOT = 100, COL = 600;

  const shape = (pts, fill, x, y, tin, tout) => SK.place({ x, y, nudge: 0, in: { t: tin, type: 'pop' }, out: tout ? { t: tout, type: 'fade' } : undefined }, 400, 400, (c) => {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts) c.lineTo(p[0], p[1]); c.closePath(); c.fillStyle = fill; c.fill();
  });
  const words = (str, x, y, size, wt, col, tin, tout) => SK.place({ x, y, nudge: 0, out: tout ? { t: tout, type: 'fade' } : undefined }, 600, 200, () => {
    SK.txt(str, 0, 0, { size, font: 'Inter', wt, col, p: clamp((SK.T - tin) / Math.max(.4, .07 * str.length)) });
  });
  function bars(tin, tout) {
    CATS.forEach(([name, v, col], i) => {
      const x = (i - 1.5) * 250, h = v * 12, k = tin + i * .06;
      shape(S.rrect(-80, -h / 2, 160, h, 14), col, x, 300 - h / 2, k, tout);
      words(String(v), x, 300 - h - 50, 60, 700, SK.C.text, k, tout);
      words(name, x, 355, 50, 600, SK.C.textSoft, k, tout);
    });
  }
  function stack(tin, tout) {
    let y = -COL / 2 - 20;
    CATS.forEach(([name, v, col, on], i) => {
      const h = v / TOT * COL, cy = y + h / 2, k = tin + i * .06;
      shape(S.rrect(-90, -h / 2, 180, h, 8), col, 0, cy, k, tout);
      words(v + '%', 0, cy, v > 15 ? 52 : 40, 700, on, k, tout);
      words(name, 200, cy, 50, 600, SK.C.textSoft, k, tout);
      y += h;
    });
  }
  function pie(cx, cy, pull, tin, tout) {
    let a0 = -Math.PI / 2 - CATS[0][1] / TOT * TAU / 2; // the first slice centred at the top: the column's order around the pie
    CATS.forEach(([name, v, col, on], i) => {
      const a1 = a0 + v / TOT * TAU, mid = (a0 + a1) / 2, d = pull[name] ?? 0, k = tin + i * .06;
      const ox = cx + Math.cos(mid) * d, oy = cy + Math.sin(mid) * d;
      shape([[0, 0], ...S.arc(0, 0, R, a0, a1)], col, ox, oy, k, tout);
      words(v + '%', ox + Math.cos(mid) * R * .62, oy + Math.sin(mid) * R * .62, d ? 72 : 60, 700, on, k, tout);
      words(name, ox + Math.cos(mid) * (R + 80), oy + Math.sin(mid) * (R + 70), 50, 600, SK.C.textSoft, k, tout);
      a0 = a1;
    });
  }

  SK.film({
    duration: 8.5,
    camera: SK.camera([[0, [0, 0, 1]]]),
    draw(t) {
      if (t < T.b + .4) bars(T.a, T.b);
      if (t >= T.b && t < T.c + .4) stack(T.b + ARRIVE, T.c);
      if (t >= T.c && t < T.d + .4) pie(0, -40, {}, T.c + ARRIVE, T.d);
      if (t >= T.d) {
        pie(-400, -20, { rent: 40 }, T.d + ARRIVE, null);
        words('rent is the biggest slice', 480, -20, 58, 700, SK.C.text, T.d + ARRIVE, null);
      }
    },
  });
})();
