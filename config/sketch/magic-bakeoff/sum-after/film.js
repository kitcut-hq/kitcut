/* Magic-move bakeoff, "sum", after: three dots and four dots become seven, on SK.magic.
   Same layouts and times as sum-before; the only change is that each thing travels to its next
   place instead of fading out and popping in again. */
(function () {
  'use strict';
  const { S } = SK;
  SK.setStyle('crayon');
  SK.setGround('paper');
  const RED = '#e8665a', TEAL = '#7cc4b8', SUN = '#f6cd4b';
  const dot = S.ellC(0, 0, 40, 40);
  const T = { a: .3, b: 3.0, c: 5.8 };
  const big = { size: 170 };

  // where the dots are in each layout
  const row = (i, n, y, gap = 118) => [(i - (n - 1) / 2) * gap, y];
  const groups = (xa, xb, y) => {
    const out = {};
    for (let i = 0; i < 3; i++) { const [x] = row(i, 3, 0, 96); out['d' + i] = { pts: dot, fill: RED, x: xa + x, y }; }
    for (let i = 0; i < 4; i++) { const [x] = row(i, 4, 0, 96); out['d' + (3 + i)] = { pts: dot, fill: TEAL, x: xb + x, y }; }
    return out;
  };

  const show = SK.magic(() => {
    const one = SK.tokens('3 + 4', 0, 170, { ...big, gap: 260 });
    const sum = { '7': { text: '7', x: 0, y: 170, size: 220, from: ['3', '+', '4'] } };
    const all = SK.tokens('3 + 4 = 7', 0, 170, { ...big, gap: 150 });
    const seven = {};
    for (let i = 0; i < 7; i++) { const [x, y] = row(i, 7, -150); seven['d' + i] = { pts: dot, fill: SUN, x, y }; }
    return [
      { t: T.a, items: { ...groups(one['3'].x, one['4'].x, -150), ...one } },
      { t: T.b, items: { ...seven, ...sum } },
      { t: T.c, items: { ...groups(all['3'].x, all['4'].x, -150), ...all } },
    ];
  }, { d: 1.1, stagger: .05 });

  SK.film({
    duration: 8.5,
    camera: SK.camera([[0, [0, 0, 1]]]),
    draw(t) { show(t); },
  });
})();
