/* A fresh food ad, one cut: a giant flat fruit fills the frame, one stroke slices it (and the words on it,
   and the ground behind it) on the beat, the halves turn their cut faces up, one face rolls in as a wheel
   whose wedges bring three lines, and then its wedges draw back to the rim and the cut face is the page
   the name, the offer and the address stand on. 120 bpm, 9 s. Words and colours are content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, PI = Math.PI, TAU = PI * 2;
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.paper }); SK.KIT.font = 'Rubik';
  const END = SK.LENGTH || 9, tall = H > W * 1.2, ctx = () => SK.ctx(), cr = SK.contrast, DARK = '#1d1512', LIGHT = '#fffcf5';
  const on = (g, want, min = 4) => (want && cr(want, g) >= min ? want : cr(B.ink, g) >= min ? B.ink : cr(B.paper, g) >= min ? B.paper : cr(DARK, g) > cr(LIGHT, g) ? DARK : LIGHT);
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u, io = (u) => { u = clamp(u); return u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2; };
  const spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6.6 * u) * Math.cos(u * 8.6) * (1 - u));
  const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7 + 3.3) * 43758.5453; return s - Math.floor(s); };
  // ---- the clock
  const CUT = 1.5, OPEN = 2, LINE = [3, 4, 5], PAGE = 6;
  // ---- what is being cut: skin, marks on it, rind, wedge, its grain, seeds, the core the last page stands on
  const P = {
    orange: { skin: '#f47b12', mark: '#e06405', lit: '#ff9a3d', rind: '#fff1d3', flesh: '#ff9416', grain: '#ffb24a', core: '#fff1d3', n: 8, d: .018, wet: 1 },
    lemon: { skin: '#ffd012', mark: '#efb800', lit: '#ffe469', rind: '#fff9df', flesh: '#ffdd3c', grain: '#fff08f', core: '#fff9df', n: 8, d: .018, seed: '#e9cf7a', tall: 1.16, tip: [.17, .17], wet: 1 },
    tomato: { skin: '#dc2a1c', mark: '#bd1c12', lit: '#f0564a', rind: '#f4553f', flesh: '#c21f17', grain: '#d8382b', core: '#ffe3cf', n: 6, d: .05, seed: '#ffd58a', tall: .88, calyx: '#2f8a3c', wet: 1 },
    avocado: { skin: '#28481f', mark: '#1b3515', lit: '#3d6630', rind: '#86b23a', flesh: '#e3e88f', grain: '#eef2b4', core: '#6f3f1e', n: 8, d: .006, pear: 1, wet: 0 },
    kiwi: { skin: '#96642f', mark: '#774a1f', lit: '#b58148', rind: '#a8d848', flesh: '#74b928', grain: '#a0d653', core: '#f2f5cf', n: 8, d: .008, seed: '#1f1a14', tall: 1.14, wet: 1 },
    watermelon: { skin: '#2a8c43', mark: '#176230', lit: '#4fae62', rind: '#dff3c6', flesh: '#f23f4f', grain: '#ff6a73', core: '#ffe1da', n: 8, d: .014, seed: '#2a1512', tall: 1.08, wet: 1 },
    beet: { skin: '#701334', mark: '#560b26', lit: '#8f2a4d', rind: '#8e1743', flesh: '#b3225a', grain: '#c83f74', core: '#5d0b2b', n: 8, d: .006, tip: [0, .3], calyx: '#3d8a3f', wet: .7 },
  };
  const F = P[D.piece] || P.orange, KIND = P[D.piece] ? D.piece : 'orange', N = F.n, STEP = TAU / N;
  const G1 = [B.ground, B.second, B.main, B.ink, B.paper, LIGHT, DARK].find((g) => g && cr(g, F.skin) >= 1.45) || B.ground; // the fruit stands off its ground
  const G2 = [B.second, B.main, B.paper, B.ink, LIGHT].find((g) => g && cr(g, F.skin) >= 1.35 && cr(g, F.rind) >= 1.12 && cr(g, G1) >= 1.12) || B.ink;
  const FONT = 'Rubik', WT = 800;
  const fit = (arr, max, size) => Math.min(size, ...arr.filter(Boolean).map((s) => SK.fit(s, max, { size, font: FONT, wt: WT })));
  /** type that rises letter by letter out of its own baseline */
  function type(str, x, y, size, t0, col, o = {}) {
    const c = ctx(), t = SK.T; if (t < t0 || !str) return;
    c.save(); c.font = `${o.wt ?? WT} ${size}px ${FONT}`; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    const ls = size * (o.ls ?? -.025), ch = [...str], w = ch.map((s) => c.measureText(s).width + ls), tot = w.reduce((a, b) => a + b, 0) - ls;
    let px = o.left ? x : x - tot / 2; c.beginPath(); c.rect(px - size, y - size, tot + 2 * size, size * 1.27); c.clip(); c.fillStyle = col;
    const st = Math.min(.028, .34 / ch.length);
    ch.forEach((s, i) => { const a = 1 - E.out(seg(t, t0 + i * st, .55)); c.save(); c.translate(px, y + a * size * 1.3); c.rotate(a * .18); c.fillText(s, 0, 0); c.restore(); px += w[i]; });
    c.restore();
  }
  // ---- outlines, in fruit units (radius 1; x runs along the cut). pr: how much of the pear is left
  const edge = (a, pr) => { const x = Math.cos(a), y = Math.sin(a); return F.pear ? [lerp(x, x * 1.16 - .08, pr), lerp(y, y * (.9 - .2 * x - .05 * Math.cos(2 * a)), pr)] : [x, y]; };
  const ring = (k, pr, ys = 1, a0 = 0, a1 = TAU) => { const c = ctx(); c.beginPath(); for (let i = 0; i <= 96; i++) { const [x, y] = edge(lerp(a0, a1, i / 96), pr); i ? c.lineTo(x * k, y * k * ys) : c.moveTo(x * k, y * k * ys); } c.closePath(); };
  const depth = (a, s) => ((s < 0 ? (F.tip || [0])[0] : (F.tip || [0, 0])[1]) || 0) * Math.exp(-(((a - PI / 2) / .2) ** 2));
  /** half the fruit from outside; s = -1 above the cut, 1 below; q 0..1 how far its face has turned up */
  function half(s, q) {
    const c = ctx(), d = lerp(F.tall || 1, 1, q);
    c.beginPath(); for (let i = 0; i <= 72; i++) { const a = (PI * i) / 72, [x, y] = edge(a, 1); const yy = s * (y * d + depth(a, s) * (1 - q)); i ? c.lineTo(x, yy) : c.moveTo(x, yy); }
    c.closePath();
  }
  function skin() { // the marks on the whole fruit, clipped by each half
    const c = ctx(), far = F.tall || 1; c.lineCap = 'round';
    c.fillStyle = F.mark;
    if (KIND === 'watermelon') {
      for (let k = -4; k <= 4; k++) { // stripes run from pole to pole and bulge with the form
        const pts = (o) => { for (let i = 0; i <= 30; i++) { const v = -1 + (2 * i) / 30, f = Math.sqrt(Math.max(0, 1 - v * v)), z = (i % 2 ? .035 : -.02) * f; c.lineTo(Math.sin((k + o) * .36) * f * 1.02 + z, v * far); } };
        c.beginPath(); pts(-.16); for (let i = 30; i >= 0; i--) { const v = -1 + (2 * i) / 30, f = Math.sqrt(Math.max(0, 1 - v * v)), z = (i % 2 ? .03 : -.035) * f; c.lineTo(Math.sin((k + .16) * .36) * f * 1.02 + z, v * far); } c.closePath(); c.fill();
      }
    } else if (KIND === 'beet') {
      c.strokeStyle = F.mark; c.lineWidth = .014; for (let k = 0; k < 9; k++) { const y = -.75 + k * .2, f = Math.sqrt(1 - Math.min(.98, y * y)); c.beginPath(); const x0 = (rnd(k) - .75) * f; c.moveTo(x0, y); c.quadraticCurveTo(x0 + .2, y + .05, x0 + .3 + rnd(k, 2) * .4, y + .01); c.stroke(); }
    } else if (KIND !== 'tomato') { // pores, fuzz, bumps: a sunflower lattice, denser and flatter to the rim
      const m = KIND === 'avocado' ? 260 : 190;
      for (let i = 0; i < m; i++) {
        const r = Math.sin(Math.sqrt((i + .5) / m) * PI / 2 * .98), a = i * 2.39996, x = r * Math.cos(a) * (F.pear ? 1.16 : 1), y = r * Math.sin(a) * far, q = .45 + .55 * Math.sqrt(1 - r * r); if (i < 2) continue;
        if (KIND === 'kiwi') { c.strokeStyle = F.mark; c.lineWidth = .007; c.beginPath(); c.moveTo(x, y); c.lineTo(x + .012, y + .04 * q); c.stroke(); }
        else { c.fillStyle = KIND === 'avocado' && i % 3 === 0 ? F.lit : F.mark; c.beginPath(); c.ellipse(x, y, (KIND === 'avocado' ? .017 : .011) * q, .011 * (KIND === 'avocado' ? 2 : 1), a, 0, TAU); c.fill(); }
      }
    }
    c.save(); c.globalAlpha *= .5; c.fillStyle = F.mark; c.beginPath(); c.ellipse(0, 0, 1.3, 1.3 * far, 0, 0, TAU); c.ellipse(-.13, -.15, .98, .98 * far, 0, 0, TAU, true); c.fill(); c.restore();
    // one flat light on the upper left, one flat shade on the lower right
    c.strokeStyle = F.lit; c.lineWidth = .055; c.beginPath(); c.ellipse(0, 0, .86, .86 * far, 0, PI * 1.08, PI * 1.32); c.stroke(); c.beginPath(); c.ellipse(0, 0, .86, .86 * far, 0, PI * 1.365, PI * 1.385); c.stroke();
  }
  /** what grows out of the top: a stem and leaf, a tomato's star, a beet's stalks */
  function top(q) {
    const c = ctx(), y = -(F.tall || 1) - ((F.tip || [0])[0] || 0); c.save(); c.translate(0, y * (1 - q) + -q); c.rotate(-TH * .7); c.scale(1 - q, 1 - q); if (q >= 1) { c.restore(); return; }
    const leaf = (a, l, w, f) => { c.save(); c.rotate(a); c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * .25, -w, l * .75, -w, l, 0); c.bezierCurveTo(l * .75, w, l * .25, w, 0, 0); c.fill(); c.restore(); };
    if (KIND === 'tomato') { for (let k = 0; k < 6; k++) leaf(.2 + k * .55, k % 2 ? .42 : .5, .07, F.calyx); SK.rrPath(-.035, -.2, .07, .26, .03); c.fillStyle = '#256e30'; c.fill(); }
    else if (KIND === 'beet') { [-.5, -.22, .08, .36].forEach((a, k) => { c.save(); c.rotate(a); SK.rrPath(-.035, -.55, .07, .6, .03); c.fillStyle = '#c03a6a'; c.fill(); c.translate(0, -.42); leaf(-PI / 2, .5, .16, k % 2 ? F.calyx : '#2c6d33'); c.restore(); }); }
    else if (KIND === 'orange' || KIND === 'lemon') { SK.rrPath(-.03, -.12, .06, .16, .025); c.fillStyle = '#5c4a1e'; c.fill(); leaf(-.35, .52, .17, '#3f9142'); c.save(); c.rotate(-.35); c.strokeStyle = '#2c7434'; c.lineWidth = .014; c.beginPath(); c.moveTo(.03, 0); c.lineTo(.46, 0); c.stroke(); c.restore(); }
    else if (KIND === 'watermelon') { SK.rrPath(-.03, -.15, .06, .2, .03); c.fillStyle = '#6b7a2c'; c.fill(); }
    c.restore();
  }
  /** the cut face. o: open 0..1 (wedges draw back to r=o.to), gap 0..1 (slices apart), lift(i), pear, words(i, r0, r1) */
  function face(o = {}) {
    const c = ctx(), pr = F.pear ? o.pear ?? 0 : 0, op = o.open || 0, RO = .9, rc = KIND === 'avocado' ? lerp(.22, .33, pr) : KIND === 'kiwi' ? .16 : KIND === 'beet' ? .1 : KIND === 'watermelon' ? 0 : .07;
    ring(1, pr); c.fillStyle = F.skin; c.fill(); ring(.965, pr); c.fillStyle = F.rind; c.fill();
    if (KIND === 'avocado') { ring(.9, pr); c.fillStyle = SK.mix(F.rind, F.flesh, .55); c.fill(); }
    const base = KIND === 'avocado' || KIND === 'kiwi' || KIND === 'beet' ? RO - .03 : 0;
    if (base && !op && !o.gap) { ring(.87, pr); c.fillStyle = F.flesh; c.fill(); }
    if (op > 0) { c.beginPath(); c.arc(0, 0, lerp(.1, .935, E.out(clamp(op * 2.4))), 0, TAU); c.fillStyle = F.core; c.fill(); }
    c.save(); ring(.925, pr); c.clip();
    const tight = base ? (op ? 1 : clamp((o.gap || 0) / .5)) : 1, d = F.d * tight + (o.gap || 0) * .012, rw = .022, h = STEP / 2;
    for (let i = 0; i < N; i++) {
      const opi = op > 0 ? (KIND === 'avocado' ? io(op) : io(clamp(op * 1.45 - (i / N) * .45))) : 0, said = i < (o.said || 0);
      const r0 = Math.max((d + rw) / Math.sin(h), lerp(rc ? rc + (KIND === 'orange' || KIND === 'lemon' || KIND === 'tomato' ? .02 : -.04) : 0, o.to || .62, opi)), r1 = RO - rw + (pr ? .4 : 0), lift = (o.lift ? o.lift(i) : 0);
      if (o.only && !o.only(i)) continue;
      c.save(); c.rotate(i * STEP); c.translate(lift, 0);
      const hw = (r) => h - Math.asin(Math.min(.99, (d + rw) / r));
      const shape = () => { c.beginPath(); c.arc(0, 0, r1, -hw(r1), hw(r1)); c.lineTo(r0 * Math.cos(hw(r0)), r0 * Math.sin(hw(r0))); c.arc(0, 0, r0, hw(r0), -hw(r0), true); c.closePath(); }; shape();
      c.fillStyle = F.flesh; c.strokeStyle = F.flesh; c.lineWidth = rw * 2; c.lineJoin = 'round';
      const solid = KIND !== 'avocado' && KIND !== 'beet'; if (solid || op || o.gap) { c.fill(); c.stroke(); }
      if (KIND === 'beet') { c.save(); c.strokeStyle = F.grain; c.lineWidth = .024; [.2, .36, .52, .68, .82].forEach((r) => { if (r > r0 - .01) { const e = h - Math.asin(Math.min(.99, d / r)); c.beginPath(); c.arc(0, 0, r, -e, e); c.stroke(); } }); c.restore(); }
      shape(); c.clip(); c.fillStyle = F.grain; c.strokeStyle = F.grain;
      if (KIND === 'kiwi') { for (let k = 0; k < 7; k++) { const a = -h + ((k + .5) / 7) * 2 * h; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); const e = .62 + .2 * rnd(k); c.lineTo(Math.cos(a - .028) * lerp(r0, r1, .35), Math.sin(a - .028) * lerp(r0, r1, .35)); c.lineTo(Math.cos(a) * lerp(r0, r1, e), Math.sin(a) * lerp(r0, r1, e)); c.lineTo(Math.cos(a + .028) * lerp(r0, r1, .35), Math.sin(a + .028) * lerp(r0, r1, .35)); c.fill(); } }
      else if (KIND !== 'avocado' && KIND !== 'beet') { // juice sacs: slim drops pointing at the core
        const q = KIND === 'watermelon' ? 9 : KIND === 'tomato' ? 16 : 15;
        for (let k = 0; k < q; k++) { const r = .2 + .66 * Math.sqrt(rnd(k, i % 4)), a = (rnd(k, 9 + (i % 4)) - .5) * 2 * hw(Math.max(r, .2)) * .86, l = KIND === 'tomato' ? .02 : .045 + .05 * rnd(k, 5); if (r < r0 + .05 || (said && !op && Math.abs(r * Math.sin(a)) < .1 && r > .18)) continue; c.save(); c.rotate(a); c.beginPath(); c.moveTo(r - l, 0); c.quadraticCurveTo(r + l * .4, -l * .34, r + l, 0); c.quadraticCurveTo(r + l * .4, l * .34, r - l, 0); c.fill(); c.restore(); }
      }
      if (F.seed) { c.fillStyle = F.seed; const S = KIND === 'kiwi' ? [[.25, -.28], [.275, -.17], [.24, -.06], [.28, .05], [.245, .17], [.27, .28]] : KIND === 'tomato' ? [[.5, -.3], [.62, -.36], [.74, -.3], [.8, -.1], [.78, .16], [.68, .33], [.55, .3], [.44, .12]] : KIND === 'watermelon' ? [[.5, -.17], [.66, .2], [.76, -.2], [.4, .12], [.79, .03]] : [[.2, (i % 3 ? .05 : 9)]]; const z = KIND === 'kiwi' ? .019 : KIND === 'lemon' ? .04 : .026;
        S.forEach(([r, a]) => { r = Math.max(r, r0 + z * 1.6 + (r - .3) * .42 * opi); if (a > 2 || r > r1 || (said && r > .3 && !op && Math.abs(r * Math.sin(a)) < .16)) return; c.save(); c.rotate(a); c.beginPath(); c.moveTo(r - z * 1.3, 0); c.quadraticCurveTo(r, -z * 1.25, r + z, 0); c.quadraticCurveTo(r, z * 1.25, r - z * 1.3, 0); c.fill(); c.restore(); }); }
      if (o.words) o.words(i);
      c.restore();
    }
    c.restore();
    if (KIND === 'avocado') { // the stone, or the hollow it leaves as it becomes the page
      const r = lerp(lerp(.25, .36, pr), o.to ? o.to - .035 : .6, io(op)), x = -.24 * pr; c.beginPath(); c.arc(x, 0, r + .022, 0, TAU); c.fillStyle = '#c9cf6a'; c.fill(); c.beginPath(); c.arc(x, 0, r, 0, TAU); c.fillStyle = F.core; c.fill();
      if (op < .6) { c.globalAlpha *= 1 - op / .6; c.strokeStyle = '#95602f'; c.lineWidth = .04; c.lineCap = 'round'; c.beginPath(); c.arc(x, 0, r * .72, PI * 1.1, PI * 1.45); c.stroke(); c.globalAlpha /= Math.max(.001, 1 - op / .6); }
    } else if (!op && rc) { c.beginPath(); c.arc(0, 0, rc * (KIND === 'beet' ? .9 : .8), 0, TAU); c.fillStyle = KIND === 'tomato' ? '#ff8468' : F.core; c.fill(); }
  }
  // ---- places
  const TURN = F.pear ? 0 : -.5, TH = tall ? -.5 : -.36, cs = Math.cos(TH), sn = Math.sin(TH), NX = sn, NY = -cs; // the cut's angle and its upward normal
  const R0 = (tall ? 740 : 520) / (F.tall > 1.1 ? 1.06 : 1), RF = tall ? 590 : 425, AP = tall ? 560 : 395;
  const HUB = tall ? [-470, -60, 1230] : [-500, 0, 960], FIN = tall ? [0, -120, 985, .64] : [0, 0, 742, .655];
  const lines = (D.lines || []).slice(0, 3), hello = (D.hello || []).slice(0, 2);
  const split = (s) => { const w = String(s).split(' '); if (w.length < 2 || s.length < 9) return [String(s)]; let b = 1e9, r; for (let k = 1; k < w.length; k++) { const a = [w.slice(0, k).join(' '), w.slice(k).join(' ')], m = Math.max(a[0].length, a[1].length); if (m < b) { b = m; r = a; } } return r; };
  const rowsOf = (str, n) => { const w = String(str).split(' '); if (n < 2 || w.length < n) return [w.join(' ')]; let best; for (let k = 1; k <= w.length - n + 1; k++) { const a = [w.slice(0, k).join(' '), ...rowsOf(w.slice(k).join(' '), n - 1)], m = Math.max(...a.map((l) => l.length)); if (!best || m < best.m) best = { a, m }; } return best.a; };
  const xf = (x, y, a, s, fn) => { const c = ctx(); c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); fn(c); c.restore(); };
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx(), fill = (f) => { c.fillStyle = f; c.fillRect(-W, -H, 2 * W, 2 * H); };
      const cutp = seg(t, CUT - .07, .16), slip = E.out(seg(t, CUT + .05, .4)), q = io(seg(t, OPEN - .26, .84)), sep = spring(seg(t, OPEN - .2, 1.3));
      const go = io(seg(t, LINE[0] - .42, .85));
      // the ground is cut too: its halves part along the stroke and the next colour is under it
      fill(G1);
      const band = slip * 10 + io(seg(t, OPEN - .22, .56)) * H * 1.1; if (t > CUT && band > 0) xf(0, 0, TH, 1, (k) => { k.fillStyle = G2; k.fillRect(-2 * W, -band, 4 * W, 2 * band); });
      if (t < LINE[0] + .6) {
        const brace = Math.sin(PI * seg(t, CUT - .34, .3)), R = lerp(R0 * (1 + .012 * Math.sin(t * 3)) * (1 - .035 * brace + .03 * Math.sin(PI * seg(t, CUT, .3))), RF, sep);
        const roll = -.1 * (1 - E.out(seg(t, -.3, 1.6))), hs = fit(hello, (tall ? .9 * W : .78 * W), tall ? 300 : 210), hc = on(F.skin, B.paper, 2.6);
        [1, -1].forEach((s) => {
          const idle = F.pear ? 0 : .2 * Math.max(0, t - OPEN);
          if (s < 0 && go > .02) return; // from here it is the wheel, drawn below
          const up = -s, off = (sep * AP + slip * 5) * up, al = slip * (1 - sep) * (tall ? 34 : 24) * s, away = s > 0 ? go : 0;
          const x = NX * off + cs * al + away * W * 1.0, y = NY * off + sn * al + away * H * .7;
          xf(x, y, TH + roll * (1 - slip) + up * -.34 * Math.sin(PI * q), R, (k) => {
            if (s < 0) top(q);
            half(s, q); k.fillStyle = F.skin; k.fill();
            k.save(); half(s, q); k.clip(); k.scale(1, 1 - .6 * q); skin();
            if (hello.length) { k.rotate(-TH); k.scale(1 / R, 1 / R); hello.forEach((l, i) => type(l, 0, (i - (hello.length - 1) / 2) * hs + hs * .34, hs, -2, hc)); }
            k.restore();
            if (t > CUT && q > .004) { k.save(); k.scale(1, q); k.rotate(TURN * q + away * 1.2 - idle); face({ pear: 1 }); k.restore(); } // the face turning up: an ellipse of itself
          });
        });
      }
      // the stroke
      if (cutp > 0 && t < CUT + .5) {
        const L = Math.hypot(W, H) * .62, a = seg(t, CUT - .07, .13), b = E.out(seg(t, CUT - .01, .3)), w = (tall ? 13 : 10) * (1 - seg(t, CUT + .08, .34));
        xf(0, 0, TH, 1, (k) => { const x0 = lerp(-L, L, b * .999), x1 = lerp(-L, L, a); k.fillStyle = '#fff'; k.beginPath(); k.moveTo(Math.min(x0, x1), 0); k.quadraticCurveTo((x0 + x1) / 2, -w, x1, -w * .2); k.lineTo(x1, w * .2); k.quadraticCurveTo((x0 + x1) / 2, w, Math.min(x0, x1), 0); k.fill(); });
      }
      // juice, flat drops off the stroke
      if (F.wet && t > CUT && t < CUT + 1.3) for (let i = 0; i < 16; i++) {
        const u = t - CUT - .02 - i * .006, d = 2 * (i % 2) - 1, p0 = (i / 15 - .5) * 1.7 * R0; if (u < 0) continue;
        const v = (560 + 900 * rnd(i)) * (tall ? 1 : .72), dr = (1 - Math.exp(-2.2 * u)) / 2.2, vx = cs * 500 * (rnd(i, 2) - .2) + NX * d * v, vy = sn * 500 * (rnd(i, 2) - .2) + NY * d * v;
        const x = cs * p0 + vx * dr, y = sn * p0 + vy * dr + 620 * u * u, r = (tall ? 1 : .75) * (9 + 22 * rnd(i, 4)) * (1 - seg(u, .5, .6)) * F.wet, an = Math.atan2(vy * Math.exp(-2.2 * u) + 1240 * u, vx * Math.exp(-2.2 * u));
        if (r > 0) xf(x, y, an, r, (k) => { k.fillStyle = i % 3 ? F.flesh : F.grain; k.beginPath(); k.arc(0, 0, 1, -PI * .62, PI * .62); k.quadraticCurveTo(-1.1, .55, -2.1, 0); k.quadraticCurveTo(-1.1, -.55, Math.cos(PI * .62), -Math.sin(PI * .62)); k.fill(); });
      }
      // the wheel
      if (go > .02) {
        const st1 = spring(seg(t, LINE[1] - .16, .95)), st2 = spring(seg(t, LINE[2] - .16, .95)), op = seg(t, PAGE - .3, 1.15), mv = io(seg(t, PAGE - .32, 1.0));
        const ox = NX * (AP + 5) , oy = NY * (AP + 5);
        const x = lerp(lerp(ox, HUB[0], go), FIN[0], mv), y = lerp(lerp(oy, HUB[1], go), FIN[1], mv), R = lerp(lerp(RF, HUB[2], go), FIN[2], mv);
        const rot = (TH + TURN + (F.pear ? 0 : 4 * STEP - .2 * Math.max(0, t - OPEN))) * (1 - go) - STEP * (st1 + st2) - mv * STEP * 1.5 - Math.max(0, t - PAGE - .4) * .055 - .012 * Math.sin(t * 3) * go;
        const kick = (T) => Math.sin(PI * seg(t, T - .1, .5));
        const cur = t < LINE[1] - .05 ? 0 : t < LINE[2] - .05 ? 1 : 2, gap = go * (1 - mv) * (.6 + 1.2 * (kick(LINE[0]) + kick(LINE[1]) + kick(LINE[2])));
        const act = (k) => (k === 0 ? go * (1 - clamp(st1)) : k === 1 ? clamp(st1) * (1 - clamp(st2)) : clamp(st2)) * (1 - mv);
        xf(x, y, rot, R, (k) => {
          face({
            pear: 1 - go, open: op, to: FIN[3], gap, said: t > LINE[0] - .3 ? lines.length : 0, lift: (i) => (i < lines.length ? act(i) * .022 : 0) + mv * .012 * Math.sin(PI * seg(t, 7 + (i % 2), .4)),
            words: (i) => { // a wedge carries its line from the core to the rim
              if (i >= lines.length || t > PAGE + .3) return;
              const T = LINE[i] - (i ? .12 : .18); if (t < T) return;
              const rows = split(lines[i]), near = KIND === 'avocado' ? .285 : KIND === 'kiwi' ? .315 : .216, r0 = HUB[2] * near, col = on(F.flesh, B.ink, 3);
              // the biggest size at which the block clears both walls of its wedge where it starts
              const far = tall ? 950 : 800, tn = Math.tan(STEP / 2), wall = (F.d + .052) * HUB[2], two = rows.length > 1;
              let s = two ? (tall ? 168 : 135) : (tall ? 240 : 190), start = r0;
              for (; s > 30; s -= 2) { start = Math.max(r0, (s * (two ? .84 : .42) + wall) / tn); if (fit(rows, far - start, s) >= s) break; }
              k.save(); k.scale(1 / R, 1 / R); k.translate(seg(t, PAGE - .42 + .05 * (2 - i), .36) ** 3 * R * .95, 0); // the lines leave over the rim
              rows.forEach((l, j) => type(l, start, (j - (rows.length - 1) / 2) * s * .96 + s * .35, s, T + j * .09, col, { left: 1 })); k.restore();
            },
          });
        });
        if (t > PAGE) page(t);
      }
    },
    sound: {
      score() {
        const ch = [['C2', 'E4+G4+B4'], ['A1', 'E4+G4+C5'], ['F2', 'E4+A4+C5'], ['G2', 'F4+A4+D5'], ['C2', 'E4+G4+D5']], p = [], b = [], m = [];
        ch.forEach(([r, v], i) => { const s = i * 4; if (s >= 18) return; [0, 1.5, 2.5, 3.5].forEach((o) => { if (s + o < 17.6) p.push(`${s + o} ${v} .3`); }); [0, .75, 2, 2.75, 3.5].forEach((o) => { if (s + o < 17.5) b.push(`${s + o} ${r} .5`); }); });
        'E5 G5 . C6 B5 . G5 E5 . A5 C6 E6 . C6 A5 G5 F5 A5 C6 . E6 . D6 C6 B5 . D6 G6 . F6 D6 B5 C6 . G5'.split(' ').forEach((n, i) => { if (n !== '.') m.push(`${i * .5} ${n} .4`); });
        return { bpm: 120, drum_gain: .5, events: [
          { inst: 'marimba', vel: .5, notes: m.join('; ') }, { inst: 'acoustic_guitar_nylon', vel: .4, notes: p.join('; ') }, { inst: 'acoustic_bass', vel: .66, notes: b.join('; ') },
          { type: 'drums', from: 4, bars: 3, kit: { kick: 'o.....o.o.......', clap: '....o.......o...', shaker: 'o.ooo.ooo.ooo.oo' }, vel: .5 }] };
      },
      sfx() {
        const o = [{ t: CUT - .1, fx: 'whoosh', db: -15, args: { sec: .28, f0: 900, f1: 5200 } }, { t: CUT + .02, fx: 'pop', db: -16 }, { t: CUT + .06, fx: 'clink', db: -25, args: { freqs: [2400, 3900], sec: .4, tau: .08 } }, { t: OPEN - .15, fx: 'whoosh', db: -22, args: { sec: .6, f0: 240, f1: 1200 } }];
        LINE.forEach((T) => o.push({ t: T - .18, fx: 'whoosh', db: -24, args: { sec: .4, f0: 320, f1: 1700 } }, { t: T + .1, fx: 'pop', db: -23 }));
        o.push({ t: PAGE - .2, fx: 'whoosh', db: -22, args: { sec: .7, f0: 260, f1: 1400 } }, { t: PAGE + .75, fx: 'chime', db: -27 }); return o;
      },
    },
  });
  /** the cut face is the page */
  function page(t) {
    const c = ctx(), g = F.core, ink = on(g, B.ink), T = PAGE + .25, own = D.logo && D.name_in_logo, k = tall ? 1 : .74, [cx, cy, R, to] = FIN, half = (y) => Math.sqrt(Math.max(0, (R * (to - .05)) ** 2 - (y - cy) ** 2));
    const wide = (y) => Math.min(W * .86, 2 * half(y) * .95);
    const blocks = []; // laid out as a stack, then centred on the face
    if (D.logo) blocks.push({ h: (own ? 400 : 270) * k, draw: (y, h) => { const p = E.out(seg(t, T, .5)); SK.alpha(p, () => { const w = (own ? 780 : 640) * k; if (D.logo_panel) { SK.rrPath(-w / 2, y, w, h, 34 * k); c.fillStyle = D.logo_panel; c.fill(); } const pad = D.logo_panel ? 34 * k : 0; SK.logo(D.logo, 0, y + h / 2, { w: w - 2 * pad, h: h - 2 * pad }); }); } });
    if (!own) { let nm = [D.name]; const big = (D.logo ? 104 : 250) * k, mw = W * .84; let s = fit(nm, mw, big); [2, 3].forEach((n) => { const a = rowsOf(D.name, n), z = a.length === n ? fit(a, n > 2 ? W * .78 : mw, big * (n > 2 ? .62 : 1)) : 0; if (z > s * 1.2 && s < big * .8) { nm = a; s = z; } }); nm.forEach((l, i) => blocks.push({ h: s * (i < nm.length - 1 ? .96 : .88), gap: i ? 0 : 40 * k, draw: (y) => type(l, 0, y + s * .74, s, T + i * .1, ink) })); }
    if (D.offer) { const tc = on(B.main, B.paper, 3), s = fit([D.offer], W * .72, 84 * k), h = s * 1.75; blocks.push({ h, gap: 44 * k, draw: (y) => { const p = spring(seg(t, T + .35, .7)); if (p <= 0) return; c.save(); c.font = `${WT} ${s}px ${FONT}`; const w = c.measureText(D.offer).width + s * 1.3; c.beginPath(); c.rect(-w / 2 - 20, y - 20, w + 40, h + 40); SK.rrPath(-w * p / 2, y, w * p, h, h / 2); c.fillStyle = cr(B.main, g) >= 1.35 ? B.main : ink; c.fill(); c.clip(); c.restore(); type(D.offer, 0, y + h / 2 + s * .35, s, T + .5, cr(B.main, g) >= 1.35 ? tc : on(ink, B.paper), { ls: -.015 }); } }); }
    const wh = (D.where || []).filter(Boolean).slice(0, 2); if (wh.length) { const s = fit(wh, W * .74, 66 * k); wh.forEach((l, i) => blocks.push({ h: s * 1.2, gap: i ? 0 : 44 * k, draw: (y) => type(l, 0, y + s * .85, s, T + .7 + i * .13, ink, { wt: i ? 560 : 680, ls: -.01 }) })); }
    const tot = blocks.reduce((a, b, i) => a + b.h + (i ? b.gap || 0 : 0), 0), room = (R * (to - .05)) * 1.62, z = Math.min(1, room / tot);
    c.save(); c.translate(0, cy); c.scale(z, z); let y = -tot / 2; blocks.forEach((b, i) => { y += i ? b.gap || 0 : 0; b.draw(y, b.h); y += b.h; }); c.restore();
  }
})();
