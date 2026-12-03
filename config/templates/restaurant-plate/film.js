/* A restaurant ad, one scene: a plate seen from above. It turns a quarter on every bar (96 bpm, 2.5 s),
   and each turn wipes the ground to the next brand colour behind it while one line of the sentence lands;
   then it rolls up out of the way of the name. Words, colours and pictures are content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, TAU = Math.PI * 2;
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.a }); SK.KIT.font = 'Inter';
  const END = SK.LENGTH || 10, BAR = 2.5, tall = H > W * 1.2, K = tall ? 1 : .64, ctx = () => SK.ctx();
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(u * 8) * (1 - u));
  const on = (g, want) => (SK.contrast(want, g) >= 4 ? want : SK.contrast('#1a1714', g) > SK.contrast('#fffaf2', g) ? '#1a1714' : '#fffaf2');
  const lite = (g) => (SK.contrast(B.paper, g) >= 3 ? B.paper : on(g, B.ink)); // large type: cream where it reads
  const G = [B.a, B.b, B.c, B.c], SERIF = 'Playfair Display';
  const fit = (arr, max, size, font = SERIF, wt = 800) => Math.min(size, ...arr.filter(Boolean).map((s) => SK.fit(s, max, { size, font, wt })));
  const disc = (x, y, r, f) => { if (r <= 0) return; const c = ctx(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
  /** a line that swings up out of its own baseline, word by word, with the plate's own turn */
  function type(str, x, y, size, t0, t1, col, o = {}) {
    const c = ctx(), t = SK.T; if (t < t0 || t > t1 + .6) return;
    c.save(); c.font = `${o.wt ?? 800} ${size}px "${o.font ?? SERIF}"`; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    const ls = size * (o.ls ?? -.012), ch = [...str], w = ch.map((s) => c.measureText(s).width + ls), tot = w.reduce((a, b) => a + b, 0) - ls;
    c.beginPath(); c.rect(x - tot / 2 - size, y - size * 1.0, tot + 2 * size, size * 1.32); c.clip(); c.fillStyle = col;
    let px = x - tot / 2; const st = Math.min(.03, .35 / ch.length);
    ch.forEach((s, i) => {
      const a = 1 - E.out(seg(t, t0 + i * st, .6)), b = seg(t, t1 + i * st * .5, .32) ** 3;
      c.save(); c.translate(px, y + a * size * 1.35 - b * size * 1.45); c.rotate(a * .22 - b * .12); c.fillText(s, 0, 0); c.restore(); px += w[i];
    });
    c.restore();
  }
  function plate(x, y, r, rot, sh) {
    const c = ctx(), P = D.plate || {}, im = P.image && SK.IMG[P.image];
    c.save(); c.globalAlpha *= .2; c.fillStyle = '#100a05'; // one flat shadow, long to the lower right
    const a = .9, L = sh * r; c.beginPath(); c.arc(x, y, r * .985, a + Math.PI / 2, a - Math.PI / 2 + TAU); c.arc(x + Math.cos(a) * L, y + Math.sin(a) * L, r * .985, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); c.fill(); c.restore();
    c.save(); c.translate(x, y); c.rotate(rot);
    if (im && P.cut) c.drawImage(im, -r, -r, 2 * r, 2 * r);
    else { // a drawn plate: the person's own photo inside it, or the menu line on it
      disc(0, 0, r, '#fdfcf9'); disc(0, 0, r * .8, '#efece5'); disc(0, 0, r * .775, '#fdfcf9');
      if (im) { const iw = im.width, ih = im.height, s = (2 * r * .77) / Math.min(iw, ih), fx = (P.focus || [.5, .5])[0], fy = (P.focus || [.5, .5])[1]; c.beginPath(); c.arc(0, 0, r * .77, 0, TAU); c.clip(); const dx = clamp(fx * iw * s, r * .77, iw * s - r * .77), dy = clamp(fy * ih * s, r * .77, ih * s - r * .77); c.drawImage(im, -dx, -dy, iw * s, ih * s); }
      else if (P.words) { c.rotate(-rot); const s = fit([P.words], r * 1.2, r * .3); c.font = `italic 700 ${s}px "${SERIF}"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3a342c'; c.fillText(P.words, 0, 0); }
    }
    c.restore();
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  const R = (tall ? 600 : 372), Y = (tall ? 330 : 250);
  // keys of the plate at each bar: [x, y, r]
  const KEY = tall ? [[0, 620, 640], [0, 380, 560], [0, 350, 600], [0, -430, 470]] : [[0, 400, 420], [0, 300, 372], [0, 290, 390], [0, -250, 235]];
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx();
      let pos = KEY[0].slice(), rot = -.5 + t * .1;
      for (let i = 1; i < 4; i++) { const u = spring(seg(t, i * BAR - .14, i === 3 ? 1.25 : 1.05)); pos = pos.map((v, k) => lerp(v, KEY[i][k], u)); rot += u * Math.PI * (i === 3 ? .75 : .5); }
      const rise = 1 - E.out(seg(t, -.5, 1.7)); pos[1] += rise * 420 * K;
      pos[2] *= 1 + .012 * Math.sin(t * 2.5);
      c.fillStyle = G[0]; c.fillRect(-W, -H, 2 * W, 2 * H);
      for (let i = 1; i < 3; i++) { const g = io(seg(t, i * BAR - .1, .75)); if (g > 0) disc(pos[0], pos[1], lerp(pos[2] * .95, H * 1.5, g), G[i]); }
      const tops = tall ? -560 : -300, size = tall ? 250 : 165;
      D.lines.slice(0, 3).forEach((ln, i) => {
        const s = fit(ln, W * .86, size), t0 = i ? i * BAR + .12 : -1.2, t1 = (i + 1) * BAR - .42;
        ln.forEach((l, k) => type(l, 0, tops + k * s * 1.02, s, t0 + k * .13, t1 + k * .05, i ? lite(G[i]) : on(G[i], B.ink)));
      });
      plate(pos[0], pos[1], pos[2], rot, lerp(.16, .34, seg(t, 1, 3)));
      if (t > 3 * BAR) {
        const T = 3 * BAR + .12, col = on(B.c, B.paper), y0 = tall ? 160 : 100, x = 0;
        if (D.news) { const p = E.out(seg(t, T, .4)); SK.alpha(p, () => SK.pill(D.news, 0, y0 - (tall ? 60 : 40) + (1 - p) * 30, { size: tall ? 56 : 36, fill: B.b, col: lite(B.b), padX: tall ? 40 : 28 })); }
        const big = tall ? 250 : 140, ad = D.address || [];
        if (D.logo) { const p = E.out(seg(t, T + .12, .5)); SK.alpha(p, () => { SK.rrPath(-330 * K, y0 + 40 * K, 660 * K, 330 * K, 30 * K); c.fillStyle = B.paper; c.fill(); SK.logo(D.logo, 0, y0 + 205 * K, { w: 560 * K, h: 250 * K }); }); }
        else { let nm = [D.name]; const w = D.name.split(' '); if (w.length > 1 && fit(nm, W * .86, big) < big * .62) { const h = Math.ceil(w.length / 2); nm = [w.slice(0, h).join(' '), w.slice(h).join(' ')]; } const s = fit(nm, W * .86, nm.length > 1 ? big * .62 : big); nm.forEach((l, k) => type(l, x, y0 + (tall ? 230 : 130) + (k - (nm.length - 1) * .6) * s * 1.02, s, T + .15 + k * .1, END + 1, col)); }
        const as = fit(ad, W * .84, tall ? 70 : 48, 'Inter', 560);
        ad.forEach((a, k) => type(a, 0, y0 + (tall ? 400 : 235) + (D.logo ? 60 * K : 0) + k * as * 1.35, as, T + .5 + k * .12, END + 1, col, { font: 'Inter', wt: 560, ls: -.01 }));
      }
    },
    sound: {
      score() { // a lazy evening swing: guitar, bass, brushes
        const ch = [['D2', 'F#3+A3+C#4+E4'], ['G2', 'F3+B3+D4+E4'], ['C2', 'E3+G3+B3+D4'], ['A2', 'G3+C#4+E4+F#4']], k = [], b = [], m = [];
        ch.forEach(([r, v], i) => { const s = i * 4; k.push(`${s} ${v} .9`, `${s + 1.5} ${v} .35`, `${s + 2.5} ${v} .35`, `${s + 3} ${v} .8`); b.push(`${s} ${r} 1.3`, `${s + 1.5} ${r} .4`, `${s + 2} ${r} 1`, `${s + 3.5} ${r} .4`); });
        ['F#5 1 E5 .5 D5 .5 A4 2', 'B4 1 D5 .5 F5 .5 E5 2', 'G5 1 E5 .5 D5 .5 B4 2', 'C#5 1 E5 1 A5 2'].forEach((p, i) => { let s = i * 4; const q = p.split(' '); for (let j = 0; j < q.length; j += 2) { m.push(`${s} ${q[j]} ${+q[j + 1] * .9}`); s += +q[j + 1]; } });
        return { bpm: 96, drum_gain: .35, events: [{ inst: 'acoustic_guitar_nylon', vel: .5, notes: k.join('; ') }, { inst: 'acoustic_bass', vel: .62, notes: b.join('; ') }, { inst: 'vibraphone', vel: .34, notes: m.join('; ') }, { type: 'drums', from: 0, bars: 4, kit: { kick: 'o.....o.o.......', shaker: 'o.oo.o.oo.oo.o.o' }, vel: .45 }] };
      },
      sfx() { const o = []; [1, 2, 3].forEach((i) => { o.push({ t: i * BAR - .1, fx: 'whoosh', db: -23, args: { sec: .5, f0: 220, f1: 1300 } }, { t: i * BAR + .22, fx: 'clink', db: -24, args: { freqs: [1980, 2960, 4200], sec: .6, tau: .12 } }); }); o.push({ t: 3 * BAR + .3, fx: 'pop', db: -22 }, { t: 3 * BAR + .5, fx: 'chime', db: -28 }); return o; },
    },
  });
})();
