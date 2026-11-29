/* Magic-move bakeoff, "sum", before: the same three layouts at the same times, made the way a
   film does it with today's engine: each layout fades out and the next one pops and writes in. */
(function () {
  'use strict';
  const { S } = SK;
  SK.setStyle('crayon');
  SK.setGround('paper');
  const RED = '#e8665a', TEAL = '#7cc4b8', SUN = '#f6cd4b';
  const dot = S.ellC(0, 0, 40, 40);
  const T = { a: .3, b: 3.0, c: 5.8 }, ARRIVE = .5; // the next layout comes in once the last has gone
  const F = 'Balsamiq Sans';

  const disc = (x, y, fill, tin, tout, seed) => SK.place({ x, y, nudge: 0, in: { t: tin, type: 'pop' }, out: tout ? { t: tout, type: 'fade' } : undefined }, 100, 100, () => {
    SK.wash(dot, fill, { seed }); SK.ink([...dot, dot[0]], { w: 5, col: SK.C.ink, seed: seed + 1 });
  });
  const words = (str, x, y, size, tin, tout, seed) => SK.place({ x, y, nudge: 0, out: tout ? { t: tout, type: 'fade' } : undefined }, 600, 200, () => {
    SK.txt(str, 0, 0, { size, font: F, wt: 700, col: SK.C.text, seed, p: SK.clamp((SK.T - tin) / Math.max(.4, .07 * str.length)) });
  });
  const width = (str, size) => { const c = SK.ctx(); c.font = `700 ${size}px "${F}"`; let w = 0; for (const ch of str) w += c.measureText(ch).width; return w; };

  SK.film({
    duration: 8.5,
    camera: SK.camera([[0, [0, 0, 1]]]),
    draw(t) {
      // 1: three red dots over the 3, four teal over the 4
      const xs = (n, x0, gap) => Array.from({ length: n }, (_, i) => x0 + (i - (n - 1) / 2) * gap);
      const lay = (str, x0, g) => { // x of the 3 and the 4 in a centred line, as the words are drawn
        const parts = str.split(' '), ws = parts.map((p) => width(p, 170));
        let x = x0 - (ws.reduce((a, b) => a + b, 0) + g * (parts.length - 1)) / 2;
        return parts.map((p, i) => { const c = x + ws[i] / 2; x += ws[i] + g; return c; });
      };
      if (t < T.b + .4) {
        const [x3, , x4] = lay('3 + 4', 0, 260);
        xs(3, x3, 96).forEach((x, i) => disc(x, -150, RED, T.a + i * .05, T.b, 11 + i * 7));
        xs(4, x4, 96).forEach((x, i) => disc(x, -150, TEAL, T.a + (3 + i) * .05, T.b, 32 + i * 7));
        ['3', '+', '4'].forEach((w, i) => words(w, lay('3 + 4', 0, 260)[i], 170, 170, T.a + i * .12, T.b, 5 + i));
      }
      // 2: seven yellow dots in a row, and 7
      if (t >= T.b && t < T.c + .4) {
        xs(7, 0, 118).forEach((x, i) => disc(x, -150, SUN, T.b + ARRIVE + i * .05, T.c, 60 + i * 7));
        words('7', 0, 170, 220, T.b + ARRIVE, T.c, 9);
      }
      // 3: the groups again, under the whole sum
      if (t >= T.c) {
        const [x3, , x4] = lay('3 + 4 = 7', 0, 150);
        xs(3, x3, 96).forEach((x, i) => disc(x, -150, RED, T.c + ARRIVE + i * .05, null, 11 + i * 7));
        xs(4, x4, 96).forEach((x, i) => disc(x, -150, TEAL, T.c + ARRIVE + (3 + i) * .05, null, 32 + i * 7));
        ['3', '+', '4', '=', '7'].forEach((w, i) => words(w, lay('3 + 4 = 7', 0, 150)[i], 170, 170, T.c + ARRIVE + i * .12, null, 13 + i));
      }
    },
  });
})();
