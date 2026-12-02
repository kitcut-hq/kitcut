/* Magic-move bakeoff, "price", before: the same layouts at the same times with today's engine.
   The tag fades and the two parts pop in; then the labels fade and the sentence writes in, while
   the parts (which would not move in a film made this way) stay where they are. */
(function () {
  'use strict';
  const { S, clamp } = SK;
  SK.setStyle('crayon');
  SK.setGround('butter');
  const CARD = '#fffaf0', TEAL = '#7cc4b8', SUN = '#f6cd4b';
  const T = { a: .3, b: 3.0, c: 5.8 }, ARRIVE = .5;
  const F = 'Balsamiq Sans';
  const box = (w, h) => S.rrect(-w / 2, -h / 2, w, h, 34);
  const W = 720, H = 300, GAP = 36, wc = W * .7, wm = W * .3;
  const xc = -(W + GAP) / 2 + wc / 2, xm = (W + GAP) / 2 - wm / 2;

  const shape = (pts, fill, x, y, tin, tout, seed) => SK.place({ x, y, nudge: 0, in: { t: tin, type: 'pop' }, out: tout ? { t: tout, type: 'fade' } : undefined }, 400, 300, () => {
    SK.wash(pts, fill, { seed }); SK.ink([...pts, pts[0]], { w: 5, col: SK.C.ink, seed: seed + 1 });
  });
  const words = (str, x, y, size, tin, tout, seed) => SK.place({ x, y, nudge: 0, out: tout ? { t: tout, type: 'fade' } : undefined }, 600, 200, () => {
    SK.txt(str, 0, 0, { size, font: F, wt: 700, col: SK.C.text, seed, p: clamp((SK.T - tin) / Math.max(.4, .07 * str.length)) });
  });
  const width = (str, size) => { const c = SK.ctx(); c.font = `700 ${size}px "${F}"`; let w = 0; for (const ch of str) w += c.measureText(ch).width; return w; };
  const line = (parts, size, gap) => { const ws = parts.map((p) => width(p, size)); let x = -(ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1)) / 2; return parts.map((p, i) => { const c = x + ws[i] / 2; x += ws[i] + gap; return c; }); };

  SK.film({
    duration: 8.5,
    camera: SK.camera([[0, [0, 0, 1]]]),
    draw(t) {
      if (t < T.b + .4) {
        shape(box(560, H), CARD, 0, -60, T.a, T.b, 3);
        words('$10', 0, -60, 170, T.a, T.b, 5);
        words('price', -470, -60, 90, T.a, T.b, 7);
      }
      if (t >= T.b) {
        shape(box(wc, H), TEAL, xc, -60, T.b + ARRIVE, null, 11);
        shape(box(wm, H), SUN, xm, -60, T.b + ARRIVE + .05, null, 13);
        words('$7', xc, -60, 150, T.b + ARRIVE, null, 15);
        words('$3', xm, -60, 110, T.b + ARRIVE + .05, null, 17);
      }
      if (t >= T.b && t < T.c + .4) {
        words('price', -640, -60, 90, T.b + ARRIVE, T.c, 19);
        words('cost', xc, 170, 80, T.b + ARRIVE + .1, T.c, 21);
        words('margin', xm, 170, 80, T.b + ARRIVE + .15, T.c, 23);
      }
      if (t >= T.c) {
        const parts = ['price', '=', 'cost', '+', 'margin'], xs = line(parts, 90, 90 * .32);
        parts.forEach((p, i) => words(p, xs[i], 290, 90, T.c + ARRIVE + i * .05, null, 31 + i));
      }
    },
  });
})();
