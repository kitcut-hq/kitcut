/* An app ad, one scene: one rounded square. It is a button under the need, is pressed on 1.5 s and opens into a
   phone on the bar (2 s) whose rows fan out of it, then folds shut on 5 s into the app's icon, and the name slides
   out from behind it. 120 bpm. Every word, colour and picture is content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, ctx = () => SK.ctx();
  const FONT = 'Sofia Sans';
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.a }); SK.KIT.font = FONT;
  const END = SK.LENGTH || 8, P = 1.5, O = 2, F = 5, N = 5.5, tall = H > W * 1.2, K = tall ? 1 : .66;
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const spring = (u, k = 6.4, w = 9) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-k * u) * Math.cos(u * w) * (1 - u));
  const on = (g, want, min = 4) => (want && SK.contrast(want, g) >= min ? want : SK.contrast('#17161c', g) > SK.contrast('#ffffff', g) ? '#17161c' : '#ffffff');
  // the tile must show on every ground it stands on
  const worst = (c) => Math.min(...[B.a, B.b, B.c].map((g) => SK.contrast(c, g)));
  const TILE = worst(B.tile) >= 1.5 ? B.tile : worst('#17161c') >= worst('#ffffff') ? '#17161c' : '#ffffff';
  const GLY = on(TILE, B.glyph, 2.2), LIP = SK.mix(TILE, SK.contrast(TILE, '#000000') < 1.6 ? '#ffffff' : '#000000', .24);
  const SCR = B.screen, TXT = on(SCR, B.ink, 4.5), SOFT = SK.mix(SCR, TXT, .62), CARD = SK.mix(SCR, TXT, .11);
  const ACC = [B.glyph, B.a, B.b, TILE].find((c) => c && SK.contrast(c, CARD) >= 1.28) || TXT;
  const rr = (x, y, w, h, r, f) => { if (w <= 0 || h <= 0) return; SK.rrPath(x - w / 2, y - h / 2, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); if (f) { const c = ctx(); c.fillStyle = f; c.fill(); } };
  const fo = (wt) => ({ font: FONT, wt });
  const fit = (arr, max, size, wt = 800) => Math.min(size, ...arr.filter(Boolean).map((s) => SK.fit(s, max, { ...fo(wt), size })));
  /** a line of type that rises out of its own baseline and leaves upward */
  function type(str, x, y, size, t0, t1, col, o = {}) {
    const c = ctx(), t = SK.T; if (!str || t < t0 || t > t1 + .6) return;
    c.save(); c.font = `${o.wt ?? 800} ${size}px "${FONT}"`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.letterSpacing = `${size * (o.ls ?? -.022)}px`;
    const ch = [...str], at = ch.map((_, i) => c.measureText(ch.slice(0, i).join('')).width), tot = c.measureText(str).width, x0 = o.left ? x : x - tot / 2;
    c.beginPath(); c.rect(x0 - size, y - size * .98, tot + 2 * size, size * 1.25); c.clip(); c.fillStyle = col;
    const st = Math.min(.028, .34 / ch.length);
    ch.forEach((s, i) => { const a = 1 - E.out(seg(t, t0 + i * st, .55)), b = seg(t, t1 + i * st * .4, .28) ** 3; c.fillText(s, x0 + at[i], y + a * size * 1.3 - b * size * 1.35); });
    c.restore();
  }
  /** small still type inside the screen */
  function label(s, x, y, size, col, max, o = {}) { const c = ctx(); if (!s) return; const z = SK.fit(s, max, { ...fo(o.wt ?? 700), size }); c.font = `${o.wt ?? 700} ${z}px "${FONT}"`; c.textAlign = o.align || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y + z * .06); }
  function block(arr, box, size, t0, t1, col) { // one to three lines, centred in the box (tall) or left in it (square)
    let a = (arr || []).filter(Boolean).slice(0, 3); const ws = a.join(' ').split(' '), n = ws.length;
    if (!tall) { let z0 = fit(a, box.w, size) * 1.12; for (let i = 1; i < n; i++) for (let j = i; j < n; j++) { const b = [ws.slice(0, i), ws.slice(i, j), ws.slice(j)].map((q) => q.join(' ')).filter(Boolean), z = fit(b, box.w, size); if (z > z0) { z0 = z; a = b; } } }
    const lh = 1.0, s = Math.min(fit(a, box.w, size), box.h / (a.length * lh)), y0 = box.y - ((a.length - 1) * lh * s) / 2 + s * .35;
    a.forEach((l, i) => type(l, tall ? box.x : box.x - box.w / 2, y0 + i * s * lh, s, t0 + i * .1, t1 + i * .05, col, { left: !tall }));
  }
  // the three shapes of the one square: [x, y, w, h, r]
  const S0 = tall ? [0, 200, 620, 620, 150] : [236, 0, 440, 440, 106];
  const S1 = tall ? [0, 250, 640, 1240, 92] : [262, 0, 440, 880, 66];
  const ICON = tall ? 340 : 250;
  const BOX0 = tall ? { x: 0, y: -520, w: W * .86, h: 520 } : { x: -252, y: 0, w: 456, h: 460 };
  const BOX1 = tall ? { x: 0, y: -650, w: W * .86, h: 390 } : { x: -242, y: 0, w: 470, h: 480 };
  // the lockup: the name beside the icon, or under it when it is long
  let LOCK = null; const lockup = () => {
    const gap = 44 * K, room = W * .84 - ICON - gap, big = 210 * K, w = String(D.name || '').split(' ').filter(Boolean);
    const two = () => { let best = 1e9, out = [w.join(' ')]; for (let k = 1; k < w.length; k++) { const a = w.slice(0, k).join(' '), b = w.slice(k).join(' '), m = Math.max(a.length, b.length); if (m < best) { best = m; out = [a, b]; } } return out; };
    const one = [w.join(' ')], s1 = fit(one, room, big), t2 = two(), s2 = fit(t2, room, big * .72), y = tall ? -70 : -50;
    if (s1 >= 104 * K || (w.length < 2 && s1 >= 84 * K) || s2 >= 84 * K) {
      const nm = s1 >= s2 * 1.25 ? one : t2, s = nm === one ? s1 : s2, nw = Math.max(...nm.map((l) => SK.measure(l, { ...fo(800), size: s, ls: -.022 * s }))), tot = ICON + gap + nw;
      return { side: 1, nm, s, nw, ix: -tot / 2 + ICON / 2, iy: y, nx: -tot / 2 + ICON + gap, ny: y };
    }
    const nm = fit(one, W * .84, big) >= 120 * K ? one : t2, s = fit(nm, W * .84, nm.length > 1 ? 140 * K : 170 * K);
    return { side: 0, nm, s, ix: 0, iy: tall ? -230 : -190, ny: (tall ? -230 : -190) + ICON / 2 + 60 * K + s };
  };
  const FE = D.feature || {}, ROWS = (FE.rows || []).slice(0, 4);
  /** what the screen shows, in a w x h box whose top-left is the origin. u(i): row i is out (springs); k(i): row i is done */
  function screen(w, h, t) {
    const c = ctx(), m = w * .075, q = w / 590, im = FE.image && SK.IMG[FE.image];
    const shut = io(seg(t, F - .42, .42)), out = (i) => spring(seg(t, O + .22 + i * .09, .75)) * (1 - shut), done = (i) => (t < F - .4 ? spring(seg(t, O + .75 + i * .5, .42)) : 1 - io(seg(t, F - .4, .25)));
    c.fillStyle = SCR; c.fillRect(0, 0, w, h);
    if (FE.kind === 'screenshot' && im) {
      const s = Math.max(w / im.width, im.height / im.width > 1.3 ? h / im.height : 0), ih = im.height * s, go = Math.max(0, Math.min(ih - h, h * .55)) * io(seg(t, O + 1.1, 1.6));
      c.drawImage(im, (w - im.width * s) / 2, -go + (1 - out(0)) * h * .25, im.width * s, ih); return;
    }
    const ty = h * .115, hd = E.out(seg(t, O + .15, .4)) * (1 - shut);
    c.save(); c.globalAlpha *= hd; label(FE.title, m, ty + (1 - hd) * 40, 64 * q, TXT, w - 2 * m, { wt: 800 }); c.restore();
    const top = h * .175;
    if (FE.kind === 'chart') {
      const v = ROWS.map((r) => Math.max(0, +r.value || 0)), mx = Math.max(1e-9, ...v), n = Math.max(1, v.length), best = v.indexOf(mx), base = h * .82, full = h * .5, g = 22 * q, bw = (w - 2 * m - g * (n - 1)) / n;
      ROWS.forEach((r, i) => {
        const p = spring(seg(t, O + .4 + i * .25, .8)) * (1 - shut), bh = Math.max(bw * .34, (v[i] / mx) * full) * p, x = m + i * (bw + g) + bw / 2, hi = i === best ? done(1) : 0;
        rr(x, base - full / 2, bw, full, bw * .24, CARD); if (bh > 2) rr(x, base - bh / 2, bw, bh, bw * .24, SK.mix(SK.mix(SCR, TXT, .3), ACC, clamp(hi)));
        c.save(); c.globalAlpha *= clamp(p); label(r.text, x, base + 46 * q, 36 * q, SOFT, bw + g * .7, { align: 'center', wt: 600 });
        label(r.note, x, base - bh - 32 * q + (bh > full * .9 ? -4 * q : 0), 40 * q, TXT, bw + g * .8, { align: 'center', wt: 800 }); c.restore();
      });
      return;
    }
    if (FE.kind === 'map') {
      const mh = h - top, p = out(0); c.save(); c.translate(0, top + (1 - p) * mh * .4);
      c.beginPath(); c.rect(0, 0, w, mh); c.clip(); c.fillStyle = SK.mix(SCR, TXT, .05); c.fillRect(0, 0, w, mh);
      c.save(); c.translate(w * .5, mh * .4); c.rotate(-.2); // blocks, each of them the same rounded square
      const s = w * .27, gp = w * .052; for (let a = -4; a <= 4; a++) for (let b = -5; b <= 6; b++) { const f = (a * 7 + b * 13 + 70) % 6 === 0; const z = spring(seg(t, O + .25 + Math.hypot(a, b) * .05, .6)); rr((a + .5) * (s + gp), (b + .5) * (s + gp), s * z, s * z, s * .13, f ? SK.mix(SCR, B.b, .55) : SK.mix(SCR, TXT, .13)); }
      const st = s + gp, pts = [[-st * 1.0, st * 2], [-st, st], [0, st], [0, -st], [st, -st]], L = 5, u = io(seg(t, O + .7, 1.3)) * L; // the way, along the streets
      c.beginPath(); c.moveTo(...pts[0]); let acc = 0, hx = pts[0]; for (let i = 1; i < pts.length; i++) { const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], l = Math.hypot(dx, dy) / st, f = clamp((u - acc) / l); if (f <= 0) break; hx = [pts[i - 1][0] + dx * f, pts[i - 1][1] + dy * f]; c.lineTo(...hx); acc += l; }
      c.strokeStyle = ACC; c.lineWidth = w * .036; c.lineCap = c.lineJoin = 'round'; if (t > O + .7) c.stroke();
      if (t > O + .7) rr(pts[0][0], pts[0][1], w * .06, w * .06, w * .02, ACC);
      const d = spring(seg(t, O + 1.85, .6)); if (d > 0) { const z = w * .15 * d, [x, y] = pts[4]; c.save(); c.translate(x, y); c.rotate(.2); c.save(); c.translate(0, -z * .72); c.rotate(Math.PI / 4); rr(0, 0, z, z, z * .3, ACC); c.beginPath(); c.rect(0, 0, z / 2, z / 2); c.fillStyle = ACC; c.fill(); c.restore(); rr(0, -z * .72, z * .4, z * .4, z * .12, on(ACC, SCR, 3)); c.restore(); }
      c.restore(); c.restore();
      if (ROWS.length) { const r = ROWS[0], e = spring(seg(t, O + 2.1, .7)) * (1 - shut), ch = 170 * q, y = h - ch / 2 - m * .7 + (1 - e) * ch * 1.6; rr(w / 2, y, w - m * 1.4, ch, 40 * q, TXT); label(r.text, m * 1.2, y - (r.note ? 28 * q : 0), 48 * q, SCR, w - m * 2.4, { wt: 800 }); label(r.note, m * 1.2, y + 34 * q, 38 * q, SK.mix(TXT, SCR, .75), w - m * 2.4, { wt: 600 }); }
      return;
    }
    // a list: the rows lie on one another under the title and fan out of it, each with a small tile that is pressed in turn
    const n = Math.max(1, ROWS.length), rh = Math.min(h * .18, (h * .78) / n), gp = h * .02, rs = ROWS.map((r) => SK.fit(r.text, w - 2 * m - rh * 1.12, { ...fo(800), size: 52 * q })), rz = Math.min(52 * q, ...rs);
    for (let i = n - 1; i >= 0; i--) {
      const r = ROWS[i]; if (!r) continue; const p = out(i), y = top + rh / 2 + i * (rh + gp) * p, d = done(i), hit = Math.sin(Math.PI * seg(t, O + .7 + i * .5, .22));
      c.save(); c.globalAlpha *= clamp(seg(t, O + .1 + i * .05, .12)); c.translate(w / 2, y); const sc = lerp(.9, 1, clamp(p)) * (1 - hit * .035); c.scale(sc, sc);
      rr(0, 0, w - m * 1.3, rh, rh * .26, CARD); c.globalAlpha *= clamp(p * 1.6 - .6);
      const b = rh * .46, bx = -(w - m * 1.3) / 2 + rh * .5; rr(bx, 0, b, b, b * .28, SK.mix(CARD, TXT, .16)); if (d > 0) rr(bx, 0, b * d, b * d, b * d * .28, ACC);
      if (d > .3) { const u = clamp((d - .3) / .6); c.strokeStyle = on(ACC, SCR, 2.6); c.lineWidth = b * .12; c.lineCap = c.lineJoin = 'round'; const pt = [[-.2, .01], [-.05, .16], [.22, -.16]].map(([a, e]) => [bx + a * b, e * b]); c.beginPath(); c.moveTo(...pt[0]); const a = clamp(u * 2.5), e = clamp((u - .4) / .6); c.lineTo(lerp(pt[0][0], pt[1][0], a), lerp(pt[0][1], pt[1][1], a)); if (e > 0) c.lineTo(lerp(pt[1][0], pt[2][0], e), lerp(pt[1][1], pt[2][1], e)); c.stroke(); }
      const tx = bx + rh * .46, tw = w / 2 - m * .95 - tx; label(r.text, tx, r.note ? -rh * .14 : 0, rz, TXT, tw, { wt: 800 }); label(r.note, tx, rh * .22, 36 * q, SOFT, tw, { wt: 600 }); c.restore();
    }
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx(); LOCK = LOCK || lockup();
      c.fillStyle = B.a; c.fillRect(-W, -H, 2 * W, 2 * H);
      // where the square is
      const beg = [0, .5, 1].reduce((a, b) => a + Math.sin(Math.PI * seg(t, b, .34)) * (b ? 1 : .6), 0); // it asks, on the beat
      const down = E.out(seg(t, P - .06, .1)) * (1 - spring(seg(t, P + .22, .4))), lipH = lerp(46 * K, 0, io(seg(t, O - .1, .3)));
      const oh = spring(seg(t, O - .12, 1.0)), ow = spring(seg(t, O - .04, 1.0)), fh = io(seg(t, F - .08, .5)), fs = spring(seg(t, F + .34, .95), 6.8, 8), go = spring(seg(t, N + .1, .9), 6.6, 7.5);
      const A = S0, Z = S1, mid = Z[2] * 1.02; // folding: first its height shuts to a square, then that square becomes the icon
      let x = lerp(A[0], Z[0], ow), y = lerp(A[1], Z[1], oh), w = lerp(A[2], Z[2], ow), h = lerp(A[3], Z[3], oh), r = lerp(A[4], Z[4], oh);
      h = lerp(h, mid, fh); r = lerp(r, mid * .24, fh);
      x = lerp(x, 0, fs); y = lerp(y, lerp(0, LOCK.iy, 1), fs); w = lerp(w, ICON, fs); h = lerp(h, ICON, fs); r = lerp(r, ICON * .24, fs);
      x = lerp(x, LOCK.ix, go);
      const lift = beg * 20 * K, sink = down * 40 * K; y += -lift + sink; const sq = 1 + beg * .012 - down * .03; w *= sq; h *= sq;
      if (t > O + 1 && t < F) y -= 8 * K * Math.sin((t - O - 1) * 1.6);
      // the ground opens out in the same square
      const wipe = (t0, col, cx, cy) => { const g = io(seg(t, t0, .7)); if (g <= 0) return; const s = lerp(S0[2] * .6, H * 2.3, g); rr(cx, cy, s, s, s * .24 * (1 - g * .5), col); };
      // the same square, over and over, in the ground's own tone: it answers the press and breathes behind the name
      const tiers = (cx, cy, s0, g, txt, grow) => { const lightTxt = SK.contrast(txt, '#000000') > SK.contrast(txt, '#ffffff'), pale = !lightTxt && SK.contrast(g, '#ffffff') < 1.12, deep = SK.contrast(g, '#ffffff') > 9, col = (lightTxt && !deep) || pale ? '#000000' : '#ffffff', a = pale ? .025 : deep ? .03 : lightTxt ? .07 : SK.contrast(g, '#ffffff') < 1.35 ? .22 : .13; for (let i = 4; i >= 1; i--) { const z = s0 * (1 + i * .42 + grow(i)); c.save(); c.globalAlpha *= a; rr(cx, cy, z, z, z * .24, col); c.restore(); } };
      if (t < O + .6 && t < O - .28 + .5) tiers(S0[0], S0[1], S0[2], B.a, on(B.a, B.ink), (i) => [.06, .56, 1.06, P + .02].reduce((q, b, k) => q + (k === 3 ? .22 : .09) * Math.sin(Math.PI * seg(t, b + i * .05, .5)), 0));
      if (t < F + .9) wipe(O - .28, B.b, S0[0], S0[1]);
      wipe(F - .1, B.c, S1[0], lerp(S1[1], 0, .5));
      if (t > N - .4) tiers(0, LOCK.iy, ICON * 1.15, B.c, on(B.c, B.ink), (i) => lerp(-1 - i * .42, i * .34, E.out(seg(t, N - .4 + i * .07, .9))) + .05 * Math.sin((t - N) * 3 - i * .6));
      block(D.need, BOX0, tall ? 270 : 150, -1.4, O - .42, on(B.a, B.ink));
      block(D.promise, BOX1, tall ? 200 : 130, O + .16, F - .3, on(B.b, B.ink));
      if (t > N - .1) { // the name slides out from behind the icon
        const col = on(B.c, B.ink), s = LOCK.s, nm = LOCK.nm;
        if (LOCK.side) {
          c.save(); c.beginPath(); c.rect(x + w / 2 - r * .25, LOCK.ny - s * 2, W, s * 4); c.clip();
          nm.forEach((l, i) => { const e = E.out(seg(t, N + .16 + i * .09, .75)); c.font = `800 ${s}px "${FONT}"`; c.letterSpacing = `${-.022 * s}px`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.globalAlpha = e > 0 ? 1 : 0; c.fillText(l, LOCK.nx - (1 - e) * (LOCK.nw + 60), LOCK.ny + s * .35 + (i - (nm.length - 1) / 2) * s * .98); });
          c.restore();
        } else nm.forEach((l, i) => type(l, 0, LOCK.ny + i * s * 1.0, s, N + .2 + i * .1, END + 1, col));
        const st = (D.store || []).filter(Boolean).slice(0, 2), z = fit(st, W * .84, 72 * K * (tall ? 1 : 1.1), 650), y0 = LOCK.side ? LOCK.iy + ICON / 2 + 120 * K + z * .5 : LOCK.ny + (nm.length - 1) * s + 70 * K + z;
        st.forEach((l, i) => type(l, 0, y0 + i * z * 1.28, z, N + .55 + i * .14, END + 1, col, { wt: 650, ls: -.005 }));
      }
      // the square itself
      if (t < O + .3 && lipH > 1) rr(x, y + Math.max(0, lipH - sink + lift * .5) / 2 + 1, w, h + Math.max(0, lipH - sink + lift * .5), r, LIP);
      rr(x, y, w, h, r, TILE);
      const op = io(seg(t, O - .14, .5)) * (1 - io(seg(t, F + .02, .4))), bez = Math.min(w, Z[2]) * .034;
      if (op > 0) {
        const sw = lerp(0, w - 2 * bez, op), sh = lerp(0, h - 2 * bez, op), pr = Math.max(8, r - bez);
        c.save(); rr(x, y, sw, sh, lerp(sw * .3, pr, op), SCR); c.clip(); c.globalAlpha *= seg(op, .4, .4);
        const k = (w - 2 * bez) / (Z[2] - 2 * Z[2] * .034); c.translate(x - (w - 2 * bez) / 2, y - (h - 2 * bez) / 2); c.scale(k, k); screen(Z[2] * .932, Z[3] - Z[2] * .068, t); c.restore();
        rr(x, y - h / 2 + bez + 30 * (Z[2] / 640), w * .25 * op, 34 * (Z[2] / 640) * clamp(op * 2 - 1), 40, TILE);
      }
      // its sign before, its icon after (still, once the square has come to rest)
      const gs = (1 - io(seg(t, O - .08, .2)));
      if (gs > 0) { const s = S0[2] * .23 * gs * sq; c.save(); SK.icon(D.sign || 'plus', x, y, s, { col: GLY, w: Math.max(2, s * .24) }); c.restore(); }
      const im = D.icon && D.icon.image && SK.IMG[D.icon.image], sh = io(seg(t, N + .5, .45));
      if (sh > 0) {
        const s = w * sh; c.save(); rr(x, y, s, s, s * .24); c.clip();
        if (im && D.icon.full) { const z = Math.max(w / im.width, h / im.height); c.drawImage(im, x - im.width * z / 2, y - im.height * z / 2, im.width * z, im.height * z); }
        else { rr(x, y, w, h, r, (im && D.icon.ground) || TILE); if (im) { const z = Math.min((w * .66) / im.width, (h * .66) / im.height); c.drawImage(im, x - im.width * z / 2, y - im.height * z / 2, im.width * z, im.height * z); } else SK.icon(D.sign || 'plus', x, y, w * .23, { col: GLY, w: w * .055 }); }
        c.restore();
      }
    },
    sound: {
      score() { // a bright two-chord bounce, four bars
        const ch = [['F2', 'A3+C4+E4+G4'], ['D2', 'F3+A3+C4+E4'], ['A#1', 'D4+F4+A4+C5'], ['F2', 'A3+C4+E4+G4']], k = [], b = [];
        ch.forEach(([r, v], i) => { const s = i * 4; k.push(`${s + .5} ${v} .25`, `${s + 1.5} ${v} .25`, `${s + 2.5} ${v} .4`); if (i < 3) k.push(`${s + 3.5} ${v} .25`); b.push(`${s} ${r} .7`, `${s + 1.5} ${r} .4`, `${s + 2} ${r} .7`); if (i < 3) b.push(`${s + 3} ${r} .4`); });
        const m = '0 C5 .4; 1 E5 .4; 2 G5 .4; 4 A5 .4; 4.5 G5 .4; 5 E5 .4; 5.5 C5 .4; 6.5 A5 .4; 7.5 C6 .4; 8.5 D6 .4; 9 C6 .4; 9.5 A5 .4; 10 F5 .4; 12 G5 .4; 12.5 C6 .4; 13 E6 1; 14 C6 .4; 15 F5 1';
        return { bpm: 120, drum_gain: .4, events: [{ inst: 'electric_piano_1', vel: .44, notes: k.join('; ') }, { inst: 'electric_bass_finger', vel: .62, notes: b.join('; ') }, { inst: 'marimba', vel: .42, notes: m }, { type: 'drums', from: 4, bars: 2, kit: { kick: 'o...o...o...o...', clap: '....o.......o...', hat: '..o...o...o...o.' }, vel: .5 }, { type: 'drums', from: 12, bars: 1, kit: { kick: 'o...o...o.......', clap: '....o...........', hat: '..o...o.........' }, vel: .45 }] };
      },
      sfx() {
        const o = [{ t: P - .02, fx: 'thunk', db: -19, args: { sec: .2 } }, { t: P + .22, fx: 'click', db: -20 }, { t: O - .2, fx: 'whoosh', db: -22, args: { sec: .5, f0: 260, f1: 1700 } }, { t: F - .15, fx: 'whoosh', db: -22, args: { sec: .5, f0: 1600, f1: 260 } }, { t: F + .45, fx: 'pop', db: -20 }, { t: N + .12, fx: 'swoosh_soft', db: -24 }, { t: N + .6, fx: 'chime', db: -27 }];
        if (!FE.kind || FE.kind === 'list') ROWS.forEach((_, i) => o.push({ t: O + .75 + i * .5, fx: 'pop', db: -23, args: { f0: 700 + i * 110, f1: 420 + i * 60 } }));
        return o;
      },
    },
  });
})();
