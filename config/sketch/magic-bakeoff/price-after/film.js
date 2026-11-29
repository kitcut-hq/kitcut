/* Magic-move bakeoff, "price", after: a $10 price tag splits into what it costs and what is kept,
   then the words line up as the sentence -- on SK.magic. Same layouts and times as price-before. */
(function () {
  'use strict';
  const { S } = SK;
  SK.setStyle('crayon');
  SK.setGround('butter');
  const CARD = '#fffaf0', TEAL = '#7cc4b8', SUN = '#f6cd4b';
  const T = { a: .3, b: 3.0, c: 5.8 };
  const box = (w, h) => S.rrect(-w / 2, -h / 2, w, h, 34);
  const W = 720, H = 300, GAP = 36, wc = W * .7, wm = W * .3;
  const xc = -(W + GAP) / 2 + wc / 2, xm = (W + GAP) / 2 - wm / 2;

  const show = SK.magic(() => [
    { t: T.a, items: {
      tag: { pts: box(560, H), fill: CARD, x: 0, y: -60 },
      ten: { text: '$10', size: 170, x: 0, y: -60 },
      price: { text: 'price', size: 90, x: -470, y: -60 },
    } },
    { t: T.b, items: {
      cost: { pts: box(wc, H), fill: TEAL, x: xc, y: -60, from: 'tag' },
      margin: { pts: box(wm, H), fill: SUN, x: xm, y: -60, from: 'tag' },
      seven: { text: '$7', size: 150, x: xc, y: -60, from: 'ten' },
      three: { text: '$3', size: 110, x: xm, y: -60, from: 'ten' },
      price: { text: 'price', size: 90, x: -640, y: -60 },
      costW: { text: 'cost', size: 80, x: xc, y: 170 },
      marginW: { text: 'margin', size: 80, x: xm, y: 170 },
    } },
    { t: T.c, items: (() => {
      const line = SK.tokens([['price', 'price'], '=', ['costW', 'cost'], '+', ['marginW', 'margin']], 0, 290, { size: 90 });
      return {
        cost: { pts: box(wc, H), fill: TEAL, x: xc, y: -60 },
        margin: { pts: box(wm, H), fill: SUN, x: xm, y: -60 },
        seven: { text: '$7', size: 150, x: xc, y: -60 },
        three: { text: '$3', size: 110, x: xm, y: -60 },
        ...line,
      };
    })(), stagger: 0 }, // a line of words moves as one
  ], { d: 1.1, stagger: .05 });

  SK.film({
    duration: 8.5,
    camera: SK.camera([[0, [0, 0, 1]]]),
    draw(t) { show(t); },
  });
})();
