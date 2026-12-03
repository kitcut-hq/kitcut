/* A café loop, one scene: a single circle is the rising sun, fills into a cup, swallows the frame for
   the opening hour, and settles under the logo as the cup. 120 bpm: the turns are on 2, 4 and 6 s.
   Every word and colour is content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, TAU = Math.PI * 2;
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.paper }); SK.KIT.font = 'Inter';
  const COF = '#3a1c0d', COF2 = '#54290f', CREMA = '#a8642c', WHITE = '#fffdf9';
  const A = 2, M = 4, Z = 6, END = SK.LENGTH || 9, ctx = () => SK.ctx();
  const tall = H > W * 1.2, K = Math.min(W, H / (tall ? 1.6 : 1)) / 1080;
  // a weighted spring: leaves fast, arrives with one small overshoot
  const spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6.2 * u) * Math.cos(u * 8.2) * (1 - u));
  const io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const disc = (x, y, r, f) => { if (r <= 0) return; const c = ctx(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
  /** type that rises letter by letter out of its own baseline, and leaves upward the same way */
  function type(str, x, y, size, t0, t1, col, o = {}) {
    const c = ctx(), t = SK.T; if (t < t0 || t > t1 + .7) return;
    c.save(); c.font = `${o.wt ?? 700} ${size}px Inter`; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    const ls = size * (o.ls ?? -.03), w = [...str].map((s) => c.measureText(s).width + ls), tot = w.reduce((a, b) => a + b, 0) - ls;
    c.beginPath(); c.rect(x - tot / 2 - size, y - size * .98, tot + 2 * size, size * 1.27); c.clip();
    let px = x - tot / 2; c.fillStyle = col;
    [...str].forEach((s, i) => {
      const a = 1 - E.out(seg(t, t0 + i * Math.min(.032, .4 / str.length), .62)), b = E.in ? E.in(seg(t, t1 + i * .016, .34)) : seg(t, t1 + i * .016, .34) ** 3;
      c.fillText(s, px, y + a * size * 1.3 - b * size * 1.4); px += w[i];
    });
    c.restore();
  }
  const fitSize = (arr, max, size) => Math.min(size, ...arr.map((s) => SK.fit(s, max, { size, font: 'Inter', wt: 700 })));
  function lines(arr, y, size, t0, t1, col) { const s = fitSize(arr, W * .86, size); arr.forEach((l, i) => type(l, 0, y + i * s * 1.0, s, t0 + i * .12, t1 + i * .05, col)); }
  /** the circle's flat shadow, cast long and turning through the morning */
  function shadow(x, y, r, ang, len, a) {
    const c = ctx(), dx = Math.cos(ang), dy = Math.sin(ang);
    c.save(); c.globalAlpha *= a; c.fillStyle = B.ink; c.beginPath();
    c.arc(x, y, r, ang + Math.PI / 2, ang - Math.PI / 2 + TAU * 0, false); c.arc(x + dx * len, y + dy * len, r, ang - Math.PI / 2, ang + Math.PI / 2, false); c.closePath(); c.fill(); c.restore();
  }
  /** the cup from above: p 0..1 how far the sun has turned into it */
  function cup(x, y, r, p, t, o = {}) {
    const c = ctx(), h = spring(seg(p, .45, .55)), fill = io(seg(p, .0, .72));
    if (h > 0) { // the handle slides out from under the rim
      c.save(); c.translate(x, y); c.rotate(-.62); const L = r * (.96 + .42 * h);
      SK.rrPath(0, -r * .15, L, r * .3, r * .15); c.fillStyle = WHITE; c.fill();
      SK.rrPath(r * 1.04, -r * .065, Math.max(0, L - r * 1.14), r * .13, r * .065); c.fillStyle = o.ground || B.ground; if (L > r * 1.2) c.fill(); c.restore();
    }
    disc(x, y, r, SK.mix(B.main, WHITE, E.out(seg(p, .05, .5))));
    const ri = r * lerp(1, .84, E.out(seg(p, .02, .5)));
    c.save(); c.beginPath(); c.arc(x, y, ri, 0, TAU); c.clip();
    disc(x, y, ri + 2, B.main);
    if (fill > 0) { // coffee rises as a wave
      const lv = y + ri - fill * ri * 2.14, wave = ri * .075 * Math.sin(Math.PI * fill) + .001;
      for (const [off, col] of [[-.035, CREMA], [0, COF]]) {
        c.beginPath(); c.moveTo(x - ri, y + ri + 4);
        for (let k = 0; k <= 40; k++) { const xx = x - ri + (2 * ri * k) / 40; c.lineTo(xx, lv + off * ri + wave * Math.sin(k * .26 + t * 9 + off * 30)); }
        c.lineTo(x + ri, y + ri + 4); c.closePath(); c.fillStyle = col; c.fill();
      }
      const q = seg(p, .7, .3);
      if (q > 0) {
        c.globalAlpha *= q;
        c.lineWidth = ri * .05; c.strokeStyle = CREMA; c.beginPath(); c.arc(x, y, ri * .975, 0, TAU); c.stroke();
        
        c.lineCap = 'round'; c.lineWidth = ri * .06; c.strokeStyle = 'rgba(255,240,220,.5)'; const a0 = 3.65 + Math.sin(t * .9) * .12;
        c.beginPath(); c.arc(x, y, ri * .8, a0, a0 + .75); c.stroke(); c.beginPath(); c.arc(x, y, ri * .8, a0 + .93, a0 + 1.0); c.stroke();
      }
    }
    c.restore();
  }
  function steam(x, y, r, t, t0, t1) {
    const c = ctx(), p = io(seg(t, t0, .9)), q = io(seg(t, t1, .4)); if (p <= q) return;
    c.save(); c.lineCap = 'round'; c.strokeStyle = WHITE; c.lineWidth = r * .045;
    [-1, 0, 1].forEach((k) => {
      const n = 40, h = r * (k ? .62 : .84), i0 = Math.round(q * n), i1 = Math.round(clamp(p * 1.15 - Math.abs(k) * .12) * n);
      c.beginPath(); for (let i = i0; i <= i1; i++) { const u = i / n, xx = x + k * r * .3 + Math.sin(u * 6.5 - t * 3.2 + k) * r * .075 * (.35 + u), yy = y - u * h; i === i0 ? c.moveTo(xx, yy) : c.lineTo(xx, yy); }
      if (i1 > i0) c.stroke();
    });
    c.restore();
  }
  const R0 = 600 * K, RC = 372 * K, LOW = H / 2 + 60 * K, CUPY = tall ? 250 * K : 150 * K, RE = 470 * K, YE = H / 2 - 20 * K;
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx(), fillFrame = (f) => { c.fillStyle = f; c.fillRect(-W, -H, 2 * W, 2 * H); };
      fillFrame(B.paper);
      // where the circle is
      const rise = E.out(seg(t, -.5, 2.4)), go = spring(seg(t, A - .12, .95)), dive = io(seg(t, M - .18, .72)), back = io(seg(t, Z - .3, 1.0)), settle = Math.exp(-5 * Math.max(0, t - Z - .75)) * Math.sin(Math.max(0, t - Z - .75) * 11) * 16 * K;
      let x = 0, y = lerp(lerp(LOW + 260 * K, LOW - 150 * K, rise), CUPY, go), r = lerp(R0, RC, go);
      const ang = lerp(2.5, .75, seg(t, 1.6, 2.6));
      // the ground opens out from behind the sun
      const gr = io(seg(t, A - .05, .7)); if (gr > 0 && t < Z + .6) disc(0, y, lerp(r * .9, H * 1.25, gr), B.ground);
      if (t < M + .7) {
        const p = seg(t, A + .02, 1.15);
        if (t < A + .5) lines(D.hello, tall ? -420 * K : -250 * K, 236 * K, -1.2, A - .42, B.ink); // the sun rises in front of nothing: the words stay clear of it
        const rr = r + Math.sin(t * 3.1) * 2.5 * K * (1 - dive);
        shadow(x, y, rr, ang, lerp(0, 900 * K, io(seg(t, A + .25, .8))), .1 * seg(t, A + .25, .5));
        cup(x, y, rr, p, t);
        steam(x, y - r * .35, r, t, A + .9, M - .45);
        lines(D.ready, tall ? -560 * K : -360 * K, 190 * K, A + .3, M - .5, B.ink);
      }
      // the coffee swallows the frame
      if (dive > 0 && t < Z + 1.3) {
        const rin = back > 0 ? lerp(H * .72, RE * .84, Math.min(1, back)) : lerp(RC * .84, H * .95, dive);
        const yy = back > 0 ? lerp(0, YE, back) : lerp(CUPY, 0, dive);
        if (back <= 0) SK.alpha(clamp(dive * 25), () => disc(0, yy, rin, COF));
        if (back <= 0 && t > M + .1) {
          const s = 740 * K, hr = D.open.hour, t0 = M + .28, c2 = io(seg(t, t0 - .06, 1.0)) * 3, inn = 1 - E.out(seg(t, M + .16, .4));
          type(D.open.label, 0, -s * .6, 88 * K, M + .12, Z - .38, WHITE, { wt: 560, ls: -.01 });
          c.save(); c.beginPath(); c.rect(-W / 2, -s * .46, W, s * .94); c.clip(); // the hour rolls in like a clock
          const out = seg(t, Z - .34, .34) ** 3; c.font = `700 ${s}px Inter`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = B.main;
          for (let k = 0; k <= 3; k++) { const v = ((hr - 3 + k - 1 + 24) % 12) + 1; if (Math.abs(k - c2) < 1.02) c.fillText(String(v), 0, (k - c2) * s * .95 + inn * s - out * s * 1.1 + s * .03); }
          c.restore();
          type(D.open.suffix, 0, s * .78, 130 * K, M + .85, Z - .36, WHITE, { ls: .02 });
        }
      }
      if (back > 0) {
        fillFrame(B.ground);
        const rr = Math.exp(lerp(Math.log(H * 1.1), Math.log(RE), back)) + Math.sin(t * 3.1) * 2 * K, yy = lerp(0, YE, back) - settle;
        shadow(0, yy, rr, .35, 900 * K * io(seg(t, Z + .5, .9)), .1 * seg(t, Z + .5, .5));
        cup(0, yy, rr, 1, t, {});
        steam(0, yy - rr * .3, rr * .86, t, Z + .9, END + 1);
        const lg = E.out(seg(t, Z + .4, .55)), ly = tall ? -560 * K : -300 * K;
        SK.alpha(lg, () => SK.logo('logo', 0, ly + (1 - lg) * 40, { w: 680 * K, h: (D.name_in_logo ? 500 : 340) * K }));
        if (!D.name_in_logo) type(D.name, 0, ly + 250 * K, fitSize([D.name], W * .84, 76 * K), Z + .7, END + 1, B.ink);
        D.address.forEach((a, i) => type(a, 0, ly + (392 + i * 78) * K, (i ? 54 : 74) * K, Z + .55 + i * .14, END + 1, B.ink, { wt: i ? 450 : 660, ls: -.015 }));
      }
    },
    sound: {
      score() {
        const ch = [['D2', 'F#3+A3+C#4+E4'], ['G2', 'F#3+B3+D4'], ['E2', 'G3+B3+D4+F#4'], ['A2', 'G3+C#4+E4'], ['D2', 'F#3+A3+C#4+E4']], k = [], b = [], m = [];
        ch.forEach(([r, v], i) => { const s = i * 4; if (s < 18) { k.push(`${s} ${v} 1.2`, `${s + 1.5} ${v} .4`); b.push(`${s} ${r} 1.2`); if (s + 2.5 < 18) { k.push(`${s + 2.5} ${v} 1`); b.push(`${s + 2.5} ${r} 1`); } } });
        'F#5 A5 C#6 E6 D6 B5 A5 F#5 G5 B5 D6 F#6 E6 C#6 A5 E5 D5 F#5'.split(' ').forEach((n, i) => m.push(`${i * 1} ${n} .6`));
        return { bpm: 120, drum_gain: .35, events: [
          { inst: 'electric_piano_1', vel: .42, notes: k.join('; ') }, { inst: 'acoustic_bass', vel: .62, notes: b.join('; ') }, { inst: 'marimba', vel: .34, notes: m.join('; ') },
          { type: 'drums', from: 4, bars: 3, kit: { kick: 'o.......o.o.....', shaker: 'o.o.o.o.o.o.o.o.' }, vel: .5 }] };
      },
      sfx() {
        return [
          { t: A - .1, fx: 'whoosh', db: -24, args: { sec: .55, f0: 240, f1: 1500 } }, { t: A + .1, fx: 'shimmer', db: -32, args: { sec: .9, f0: 300, f1: 1400 } },
          { t: A + .72, fx: 'clink', db: -24 }, { t: M - .12, fx: 'whoosh', db: -22, args: { sec: .6, f0: 180, f1: 900 } },
          { t: M + .45, fx: 'tick', db: -22 }, { t: M + .7, fx: 'tick', db: -22 }, { t: M + 1.0, fx: 'tick', db: -18 },
          { t: Z - .05, fx: 'whoosh', db: -23, args: { sec: .5, f0: 1400, f1: 260 } }, { t: Z + .35, fx: 'clink', db: -22 }, { t: Z + .6, fx: 'chime', db: -28 }];
      },
    },
  });
})();
