/* A mobile game ad, one scene: the player's own kind of board fills the frame. A finger makes a move that
   just misses (1 s), then the right one (3 s): the whole board goes off in a chain from that spot, every piece
   breaks and flies, and the pieces lock letter by letter into the game's name (4.5-5.5 s). The Play button
   is pressed and the board deals itself back in from it, which is frame 0. 120 bpm. All of it is content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, TAU = Math.PI * 2, ctx = () => SK.ctx();
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.ground }); SK.KIT.font = 'Rubik';
  const F = 'Rubik', END = SK.LENGTH || 9, tall = H > W * 1.2, K = tall ? 1 : .66;
  const MISS = 1, WIN = 3, LOCK = 4.5, PRESS = 8.2, DEAL = 8.26;
  const DARK = '#17141f', LIGHT = '#fffdf8', cr = SK.contrast;
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const ease = (u) => { u = clamp(u); return u * u * u * (u * (6 * u - 15) + 10); };
  const spring = (u, k = 5.6, w = 9) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-k * u) * Math.cos(u * w) * (1 - u));
  const drop = (u) => { u = clamp(u); const n = 7.5625, d = 2.75; return u < 1 / d ? n * u * u : u < 2 / d ? n * (u -= 1.5 / d) * u + .75 : u < 2.5 / d ? n * (u -= 2.25 / d) * u + .9375 : n * (u -= 2.625 / d) * u + .984375; };
  const bump = (t, t0, d) => { const u = (t - t0) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u); };
  const rnd = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const on = (g, want, min = 4.5) => (want && cr(want, g) >= min ? want : cr(DARK, g) > cr(LIGHT, g) ? DARK : LIGHT);
  /** a colour moved as little as it takes to show on a ground */
  const show = (col, g, min) => { const to = cr(LIGHT, g) > cr(DARK, g) ? LIGHT : DARK; for (let k = 0; k <= 10; k++) { const q = SK.mix(col, to, k / 10); if (cr(q, g) >= min) return q; } return to; };
  const PAL = (B.colors || []).slice(0, 6), NP = PAL.length, INKG = on(B.ground, B.ink), INKE = on(B.end, B.ink);
  const CB = PAL.map((q) => show(q, B.ground, 1.35)), CE = PAL.map((q) => show(q, B.end, 2.8));
  const BTN = cr(B.button, B.end) >= 1.5 ? B.button : INKE, WARN = [...CB, B.button].find((q) => cr(q, B.ground) >= 2 && cr(q, INKG) >= 1.5) || CB[0], HI = [B.button, B.end, LIGHT, DARK].find((q) => cr(q, B.ground) >= 1.2 && CB.every((v) => cr(q, v) >= 1.5)) || WARN;
  const KIND = { flood: 1, swap: 1, word: 1, runner: 1, shot: 1 }[D.kind] ? D.kind : 'flood';
  const bd = D.board || {}, IMG = () => (bd.image ? SK.IMG[bd.image] : null);

  /* ---- the board: cells on a grid, and what each kind's two moves are */
  const COLS = tall ? 6 : 8, ROWS = tall ? 9 : 6, G = (tall ? 1004 : 1000) / COLS, BX = -G * COLS / 2, BY = tall ? H / 2 - 56 - G * ROWS : H / 2 - 40 - G * ROWS;
  const X = (c) => BX + (c + .5) * G, Y = (r) => BY + (r + .5) * G, cells = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) cells.push({ r, c, i: r * COLS + c, k: 0, x: X(c), y: Y(r) });
  const at = (r, c) => cells[r * COLS + c];
  let P0, P1, OR; // the finger's first and second spot (world), and the cell the chain starts from
  let word = null, swapA = null, swapB = null, odd = null, FLOODK = 0;
  if (KIND === 'flood') {
    const S = tall ? [[.5, 1, 0], [4.6, .6, 1], [2.6, 3, 2], [5.2, 3.4, 3], [.4, 4.6, 1], [3.4, 5.6, 0], [.8, 7.6, 3], [4.7, 7.8, 2], [2.6, 8.2, 1]] : [[.5, .8, 0], [3, .4, 1], [6.6, .7, 2], [1.4, 3, 3], [4.2, 2.6, 0], [7, 3.2, 1], [.6, 5, 2], [3.4, 5, 1], [6, 5.2, 3]];
    for (const a of cells) { let b = 1e9; S.forEach((s, j) => { const d = Math.hypot(a.c - s[0], a.r - s[1]) + rnd(a.i + 5) * .35; if (d < b) { b = d; a.blob = j; a.k = s[2] % NP; } }); }
    odd = tall ? 7 : 8; const A = tall ? at(3, 2) : at(2, 4), Z = tall ? at(7, 4) : at(5, 6); P0 = [A.x, A.y]; P1 = [Z.x, Z.y]; OR = Z; Z.blob = odd; FLOODK = (Z.k + 1) % NP;
    for (const a of cells) { a.d0 = Math.hypot(a.c - A.c, a.r - A.r); a.d1 = Math.hypot(a.c - Z.c, a.r - Z.r); }
  } else if (KIND === 'swap') {
    for (const a of cells) { let k = Math.floor(rnd(a.i * 3 + 2) * NP), n = 0; const bad = () => (a.c > 1 && at(a.r, a.c - 1).k === k && at(a.r, a.c - 2).k === k) || (a.r > 1 && at(a.r - 1, a.c).k === k && at(a.r - 2, a.c).k === k); while (bad() && n++ < NP) k = (k + 1) % NP; a.k = k; }
    const R = tall ? 4 : 2, c0 = tall ? 0 : 2, m = c0 + 2; // two, a gap, two: the piece below the gap completes five
    for (let j = 0; j < 5; j++) at(R, c0 + j).k = j === 2 ? 1 % NP : 0;
    at(R + 1, m).k = 0;
    for (let j = 0; j < 5; j++) { const u = at(R - 1, c0 + j), v = at(R + 1, c0 + j); if (u.k === 0) u.k = 2 % NP; if (j !== 2 && v.k === 0) v.k = 2 % NP; }
    swapA = [at(R - 2, m), at(R - 2, m + 1)];
    const K0 = (r, c) => (r < 0 || c < 0 || r >= ROWS || c >= COLS ? -1 : at(r, c).k), run = (a) => [[0, 1], [1, 0]].some(([y, x]) => { let n = 1; for (const d of [1, -1]) for (let j = 1; K0(a.r + y * d * j, a.c + x * d * j) === a.k; j++) n++; return n > 2; });
    const keep = (a) => (a.r === R && a.c >= c0 && a.c < c0 + 5) || a === at(R + 1, m), trade = () => { const q = swapA[0].k; swapA[0].k = swapA[1].k; swapA[1].k = q; };
    const clean = () => { for (let n = 0; n < 12; n++) for (const a of cells) if (!keep(a) && run(a)) for (let j = 0; j < NP; j++) { a.k = (a.k + 1) % NP; if (!run(a)) break; } };
    clean(); // no three stand in a row before the move, and the first swap makes none either
    for (let n = 0; n < NP * NP; n++) { const same = swapA[0].k === swapA[1].k; trade(); const bad = same || swapA.some(run); trade(); if (!bad && !swapA.some(run)) break; swapA[0].k = n % NP; swapA[1].k = Math.floor(n / NP); }
    swapB = [at(R + 1, m), at(R, m)]; P0 = [swapA[0].x, swapA[0].y]; P1 = [swapB[0].x, swapB[0].y]; OR = at(R, m); for (let j = 0; j < 5; j++) if (j !== 2) at(R, c0 + j).line = 1;
  } else if (KIND === 'word') {
    const up = (s) => [...String(s || '').toLocaleUpperCase()], win = up((bd.words || [])[1]).slice(0, 8), miss = up((bd.words || [])[0]).slice(0, 8);
    const PATH = tall ? [[2, 0], [2, 1], [3, 2], [3, 3], [4, 3], [5, 2], [6, 2], [6, 3]] : [[1, 0], [1, 1], [2, 2], [2, 3], [3, 4], [3, 5], [2, 6], [1, 6]];
    let same = 0; while (same < Math.min(win.length, miss.length) && win[same] === miss[same]) same++;
    const all = [...new Set([...win, ...miss])], pool = up(bd.fill).length ? up(bd.fill) : all; cells.forEach((a) => { a.ch = pool[Math.floor(rnd(a.i * 7 + 3) * pool.length)]; a.k = Math.floor(rnd(a.i * 5 + 1) * NP); });
    const wp = win.map((ch, j) => { const a = at(...PATH[j]); a.ch = ch; return a; }), used = new Set(wp), mp = wp.slice(0, same);
    for (let j = same; j < miss.length; j++) { // where it goes wrong it leaves by a free neighbour
      const l = mp[mp.length - 1] || at(1, 1); let n = null; for (const [dr, dc] of [[1, 0], [1, -1], [0, 1], [1, 1], [0, -1], [-1, 1], [-1, 0]]) { const r = l.r + dr, c = l.c + dc; if (r < 0 || c < 0 || r >= ROWS || c >= COLS) continue; const q = at(r, c); if (!used.has(q)) { n = q; break; } }
      if (!n) break; n.ch = miss[j]; used.add(n); mp.push(n);
    }
    wp.forEach((a) => { a.win = 1; }); word = { wp, mp: mp.length ? mp : wp.slice(0, 1) }; P0 = [wp[0].x, wp[0].y]; P1 = P0; OR = wp[wp.length - 1];
  } else if (KIND === 'runner') {
    const g = ROWS - 3, c1 = Math.floor(COLS / 2); OR = at(g, COLS - 2); P0 = [X(COLS / 2 - .5), Y(ROWS - 1.75)]; P1 = P0;
    for (const a of cells) { a.air = a.r < g; a.k = a.r === g ? 0 : 1 % NP; }
    for (const r of [g - 1, g - 2]) { const a = at(r, c1); a.air = false; a.k = 2 % NP; a.block = 1; }
  } else { // the person's own screenshot, cut into the same cells
    const m = bd.miss || [.35, .4], w = bd.tap || [.6, .62], p = (q) => at(Math.min(ROWS - 1, Math.floor(q[1] * ROWS)), Math.min(COLS - 1, Math.floor(q[0] * COLS)));
    const A = p(m); OR = p(w); cells.forEach((a) => { a.k = Math.floor(rnd(a.i + 11) * NP); a.d0 = Math.hypot(a.c - A.c, a.r - A.r); });
    P0 = [BX + m[0] * G * COLS, BY + m[1] * G * ROWS]; P1 = [BX + w[0] * G * COLS, BY + w[1] * G * ROWS];
  }
  const BLOW = { flood: 3.62, swap: 3.42, word: 3.5, runner: 3.5, shot: 3.2 }[KIND]; // the chain's first break
  let DM = 1; for (const a of cells) { a.d = Math.hypot(a.c - OR.c, a.r - OR.r); DM = Math.max(DM, a.d); }
  for (const a of cells) a.t = BLOW + (a.d / DM) * .78 + rnd(a.i) * .03;
  if (swapB) swapB[0].t = swapB[1].t; // they have traded places by then
  const FL = tall ? [3, 1, 1, 2, 2, 3] : [2, 0, 0, 0, 0, 0, 0, 2]; // the pieces that stay: the floor under the name
  for (let c = 0; c < COLS; c++) for (let j = 0; j < FL[c]; j++) at(ROWS - 1 - j, c).floor = j + 1;
  const kAt = (a) => (KIND === 'flood' ? Math.floor(a.d1 / 1.5) % NP : swapB && a === swapB[0] ? swapB[1].k : swapB && a === swapB[1] ? swapB[0].k : a.k);

  function cover(im) { const w = G * COLS, h = G * ROWS, k = Math.max(w / im.width, h / im.height), [fx, fy] = bd.focus || [.5, .5]; return { k, x: clamp(fx * im.width - w / k / 2, 0, im.width - w / k), y: clamp(fy * im.height - h / k / 2, 0, im.height - h / k) }; }
  /** one piece, centred; s its side */
  function shape(x, y, s, col, o = {}) {
    const c = ctx(); if (s <= .5) return; c.save(); c.translate(x, y); if (o.r) c.rotate(o.r); if (o.sx !== undefined) c.scale(Math.max(.02, Math.abs(o.sx)), 1);
    const h = s / 2, im = o.img;
    if (im) { SK.rrPath(-h, -h, s, s, (o.rad ?? .04) * s); c.clip(); const b = cover(im); c.drawImage(im, b.x + o.a.c * G / b.k, b.y + o.a.r * G / b.k, G / b.k, G / b.k, -h, -h, s, s); }
    else if (bd.cell === 'circle') { c.beginPath(); c.arc(0, 0, h, 0, TAU); c.fillStyle = col; c.fill(); }
    else { SK.rrPath(-h, -h, s, s, (bd.cell === 'square' ? .05 : .2) * s); c.fillStyle = col; c.fill(); }
    if (o.mark !== undefined && bd.marks) { // a sign per colour, so the pieces read without it
      c.fillStyle = c.strokeStyle = SK.mix(col, cr(LIGHT, col) > 1.9 ? LIGHT : DARK, .5); const q = s * .22, m = o.mark % 5; c.lineWidth = s * .09; c.beginPath();
      if (m === 0) { c.arc(0, 0, q, 0, TAU); c.fill(); } else if (m === 1) { c.moveTo(0, -q * 1.3); c.lineTo(q * 1.3, 0); c.lineTo(0, q * 1.3); c.lineTo(-q * 1.3, 0); c.closePath(); c.fill(); }
      else if (m === 2) { c.arc(0, 0, q * .95, 0, TAU); c.stroke(); } else if (m === 3) { c.moveTo(0, -q * 1.2); c.lineTo(q * 1.2, q * .9); c.lineTo(-q * 1.2, q * .9); c.closePath(); c.fill(); } else { c.rect(-q, -q, 2 * q, 2 * q); c.fill(); }
    }
    if (o.ch) { c.font = `800 ${s * .56}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = on(col, LIGHT, 2.6); c.fillText(o.ch, 0, s * .2); }
    c.restore();
  }
  const GAP = KIND === 'shot' ? 0 : Math.max(5, G * .05);

  /* ---- the runner: the ground and its block stand still, the hero jumps */
  function hero(t) {
    const g = ROWS - 3, y0 = Y(g) - G * .95, xs = X(.35), xb = X(Math.floor(COLS / 2)) - G * .95; let x = xs, y = y0, r = 0, sx = 1, sy = 1;
    const jump = (u, x0, x1, h) => [lerp(x0, x1, u), y0 - h * 4 * u * (1 - u)];
    if (t < MISS) { const u = bump(t, .5, .5); sy = 1 - .16 * u; sx = 1 + .16 * u; } else if (t < 1.5) { const u = seg(t, MISS, .5); [x, y] = jump(u, xs, xb, G * .8); r = u * 1.4; }
    else if (t < 2.35) { const u = seg(t, 1.5, .4); [x, y] = jump(u, xb, xs, G * .8); r = 1.4 - u * 1.4 - Math.PI * 2 * u; sx = 1 - .2 * bump(t, 1.48, .2); }
    else if (t < WIN) { const u = bump(t, 2.6, .4); sy = 1 - .22 * u; sx = 1 + .22 * u; } else { const u = seg(t, WIN, .5); [x, y] = jump(u, xs, X(COLS - 2), G * 3.2); r = u * Math.PI * 2; sy = 1 - .3 * bump(t, 3.5, .25); sx = 1 + .3 * bump(t, 3.5, .25); }
    return { x, y, r, sx, sy };
  }
  function drawHero(t) {
    if (t > BLOW + .06) return; const h = hero(t), c = ctx(), col = CB[NP - 1]; c.save(); c.translate(h.x, h.y + G * .42); c.scale(h.sx, h.sy); c.translate(0, -G * .42);
    c.rotate(h.r); shape(0, 0, G * .84, col); c.fillStyle = on(col, DARK, 2); for (const q of [.06, .28]) { c.beginPath(); c.arc(G * q, -G * .1, G * .07, 0, TAU); c.fill(); } c.restore();
  }
  function coins(t, u0) { for (let j = 0; j < 5; j++) { const u = (j + 2) / 7, s = u0 * (1 - ease(seg(t, WIN + u * .5 - .04, .14))); shape(lerp(X(.35), X(COLS - 2), u), Y(ROWS - 3) - G * .95 - G * 3.2 * 4 * u * (1 - u), G * .36 * s, CB[3 % NP], { r: Math.sin(t * TAU / 1.5 + j) * .5 }); } }

  function track(t) { // the letters the finger runs over
    const second = t > 2.2, list = second ? word.wp : word.mp, t0 = second ? 2.35 : .55, t1 = second ? WIN : 1.4, n = Math.max(2, list.length), st = (t1 - t0) / (n - 1);
    return { list, at: (j) => t0 + j * st, bad: !second && t > 1.48, off: second ? ease(seg(t, WIN + .1, .3)) : ease(seg(t, 1.85, .3)), st, t0 };
  }
  /** the board as it stands at t, up to its chain; deal: coming back in from the button */
  function board(t, deal) {
    const c = ctx(), im = KIND === 'shot' ? IMG() : null, list = [], T = word && !deal ? track(t) : null;
    c.save(); if (!deal && t > 1.5) c.translate(16 * K * Math.exp(-(t - 1.5) * 8) * Math.sin((t - 1.5) * 46), 0);
    for (const a of cells) {
      if (a.air) continue;
      let x = a.x, y = a.y, s = G - GAP, k = a.k, sx = 1, r = 0, up = 0, col = null;
      if (deal) { const u = spring(seg(t, DEAL + .04 + Math.hypot(a.x, a.y - layout().btnY) / H * .34, .34), 6, 8); if (u > 0) list.push([a, x, y, s * u, k, 1, 0, null, 0]); continue; }
      if (t >= a.t) continue;
      const pre = seg(t, a.t - .16, .16); // it draws breath, then goes
      if (KIND === 'flood') {
        if (t > WIN - .05) { const u = seg(t, WIN + a.d1 * .055, .3); sx = Math.cos(Math.PI * ease(u)); s *= 1 + .16 * Math.sin(Math.PI * u); if (u > .5) k = kAt(a); }
        else if (a.blob !== odd) { const f = seg(t, MISS + a.d0 * .045, .26), b = seg(t, 2 + Math.max(0, 7 - a.d0) * .03, .26), u = b > 0 ? b : f; sx = Math.cos(Math.PI * ease(u)); if (b > 0 ? b < .5 : f > .5) k = FLOODK; s *= 1 + .1 * Math.sin(Math.PI * u); }
        else if (t > 1.5) { const w = Math.exp(-(t - 1.5) * 4) * Math.sin((t - 1.5) * 22); r = w * .16; s *= 1 + .06 * Math.abs(w); }
      } else if (KIND === 'swap') {
        const go = (p, u) => { if (a === p[0] || a === p[1]) { const q = p[a === p[0] ? 1 : 0]; x = lerp(a.x, q.x, u); y = lerp(a.y, q.y, u); if (a === p[0]) { up = 1; s *= 1 + .12 * Math.sin(Math.PI * clamp(u)); } } };
        if (t < 2.4) go(swapA, ease(seg(t, MISS - .2, .28)) - spring(seg(t, 1.42, .5))); else go(swapB, ease(seg(t, WIN - .18, .26)));
        if (t > WIN && (a.line || a === swapB[0])) { const f = bump(t, WIN + .08, .36); s *= 1 + .14 * f; col = SK.mix(CB[k], LIGHT, .55 * f); }
      } else if (KIND === 'word') {
        const j = T.list.indexOf(a); if (j >= 0) { const u = spring(seg(t, T.at(j), .3)) * (1 - T.off); s *= 1 + .1 * u; col = SK.mix(CB[k], T.bad ? WARN : HI, clamp(u)); if (T.bad) r = .1 * Math.sin((t - 1.5) * 40) * Math.exp(-(t - 1.5) * 5) * u; }
        if (a.win && t > WIN + .1) y -= G * .22 * bump(t, WIN + .12 + word.wp.indexOf(a) * .03, .24);
      } else if (KIND === 'runner') { if (a.block && t > 1.48) r = .22 * Math.exp(-(t - 1.48) * 6) * Math.sin((t - 1.48) * 24); }
      else { if (a.d0 < 3.6) s *= 1 - .1 * bump(t, MISS + a.d0 * .05, .3); s -= 10 * K * ease(seg(t, WIN + a.d * .03, .25)); }
      s *= 1 + .13 * Math.sin(pre * Math.PI * .5); r += pre * .1 * (a.i % 2 ? 1 : -1);
      list.push([a, x, y, s, k, sx, r, col, up]);
    }
    list.sort((p, q) => p[8] - q[8]);
    for (const [a, x, y, s, k, sx, r, col] of list) { if (im) shape(x, y, s + (s >= G ? .6 : 0), '', { img: im, a, r, rad: s >= G - .5 ? 0 : .08 }); else shape(x, y, s, col || CB[k], { sx, r, mark: KIND === 'runner' ? undefined : k, ch: a.ch }); }
    if (T && T.off < 1 && t >= T.at(0)) { // the line the finger drags through them
      const p = fing(t); c.save(); c.globalAlpha *= (1 - T.off) * .3; c.lineJoin = c.lineCap = 'round'; c.lineWidth = G * .12; c.strokeStyle = INKG; c.beginPath(); T.list.forEach((a, j) => { if (t >= T.at(j)) { if (j) c.lineTo(a.x, a.y); else c.moveTo(a.x, a.y); } }); if (t < T.at(T.list.length - 1)) c.lineTo(p[0], p[1]); c.stroke(); c.restore();
    }
    c.restore();
    if (KIND === 'runner') { const h = hero(0), u = deal ? spring(seg(t, DEAL + .3, .36)) : 1; coins(deal ? 0 : t, u); if (u > 0) { c.save(); c.translate(h.x, h.y); c.scale(u, u); c.translate(-h.x, -h.y); drawHero(deal ? 0 : t); c.restore(); } }
  }

  /* ---- the name, cut into the pieces it will be made of */
  let L = null;
  const longest = (a) => Math.max(...a.map((s) => s.length));
  const breaks = (str, n) => { const w = String(str).split(' '); if (n < 2 || w.length < 2) return [String(str)]; let out = null; for (let k = 1; k < w.length; k++) { const ls = [w.slice(0, k).join(' '), ...breaks(w.slice(k).join(' '), n - 1)]; if (!out || longest(ls) < longest(out)) out = ls; } return out; };
  const meas = (s, size, wt = 900) => SK.measure(s, { size, font: F, wt });
  const fitW = (arr, max, size, wt = 800) => Math.min(size, ...arr.filter(Boolean).map((s) => size * Math.min(1, max / Math.max(1, meas(s, size, wt)))));
  function layout() {
    if (L) return L; const maxW = tall ? 910 : 880, logo = D.logo && SK.IMG[D.logo] ? SK.IMG[D.logo] : null, whole = !!(logo && D.name_in_logo), maxH = tall ? 600 : 330;
    let lines = [String(D.name || '')], size = 0;
    for (let n = 1; n <= 3; n++) { const ls = breaks(D.name || '', n), s = Math.min(fitW(ls, maxW, 420, 900), (maxH * (logo ? .62 : 1)) / (ls.length * .94)); if (s > size * 1.08) { size = s; lines = ls; } }
    const dare = [].concat(D.dare || []).filter(Boolean).slice(0, 2), ds = fitW(dare, maxW, tall ? 100 : 70, 600), bs = fitW([D.play], tall ? 520 : 420, tall ? 130 : 88, 800), bh = bs * 1.9, bw = Math.max(meas(D.play || '', bs, 800) + bs * 1.9, bs * 4.4), ws = D.where ? fitW([D.where], tall ? 690 : 760, tall ? 50 : 42, 500) : 0;
    const nameH = whole ? (tall ? 420 : 300) : lines.length * size * .94, lg = logo && !whole ? (tall ? 210 : 130) : 0, g1 = tall ? 92 : 52, g2 = tall ? 76 : 46;
    const tot = (lg ? lg + 40 * K : 0) + nameH + g1 + dare.length * ds * 1.16 + g2 + bh + (ws ? 44 * K + ws : 0), top = tall ? -760 : -H / 2 + 60, bot = tall ? 560 : H / 2 - 56; let y = top + Math.max(0, (bot - top - tot) * .5);
    const o = { maxW, logo, whole, lines, size, dare, ds, bs, bh, bw, ws, lg, nameH }; o.logoY = y + lg / 2; if (lg) y += lg + 40 * K;
    o.nameY = y; y += nameH + g1; o.dareY = y; y += dare.length * ds * 1.16 + g2; o.btnY = y + bh / 2; y += bh + 44 * K; o.whereY = y + ws * .75;
    const lets = []; // each letter: where it stands and the squares that fill it
    if (!whole) {
      const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }); g.font = `900 ${size}px ${F}`;
      lines.forEach((l, li) => { const w = g.measureText(l).width, ch = [...l]; ch.forEach((s, j) => { const pre = g.measureText(ch.slice(0, j).join('')).width, cw = g.measureText(ch.slice(0, j + 1).join('')).width - pre; if (s.trim()) lets.push({ s, x: -w / 2 + pre, w: cw, y: o.nameY + size * (.79 + li * .94), n: lets.length }); }); });
      const q = Math.max(9, Math.sqrt(lets.reduce((a, l) => a + l.w, 0) * size * .42 / 430)); o.q = q;
      for (const l of lets) {
        cv.width = Math.ceil(l.w + 4); cv.height = Math.ceil(size * 1.3); g.font = `900 ${size}px ${F}`; g.fillStyle = '#000'; g.fillText(l.s, 2, size); const px = g.getImageData(0, 0, cv.width, cv.height).data; l.p = [];
        for (let yy = 0; yy < cv.height; yy += q) for (let xx = 0; xx < cv.width; xx += q) { let a = 0; for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) { const ix = Math.floor(xx + (u + .5) * q / 4), iy = Math.floor(yy + (v + .5) * q / 4); if (ix < cv.width && iy < cv.height) a += px[(iy * cv.width + ix) * 4 + 3]; } if (a / 16 > 105) l.p.push([l.x - 2 + xx + q / 2, l.y - size + yy + q / 2]); }
        if (!l.p.length) l.p.push([l.x + l.w / 2, l.y - size * .3]);
      }
    } else { // the frame the pieces build round the logo
      const k = Math.min(maxW * .86 / logo.width, nameH * .7 / logo.height), w = logo.width * k + 130 * K, h = logo.height * k + 130 * K, cy = o.nameY + nameH / 2, q = 30 * K, nx = Math.max(4, Math.round(w / q)), ny = Math.max(3, Math.round(h / q)), per = []; o.box = { w, h, cy, k }; o.q = q;
      for (let j = 0; j < nx; j++) per.push([-w / 2 + (j + .5) * w / nx, cy - h / 2]);
      for (let j = 0; j < ny; j++) per.push([w / 2, cy - h / 2 + (j + .5) * h / ny]);
      for (let j = 0; j < nx; j++) per.push([w / 2 - (j + .5) * w / nx, cy + h / 2]);
      for (let j = 0; j < ny; j++) per.push([-w / 2, cy + h / 2 - (j + .5) * h / ny]);
      for (let j = 0; j < 8; j++) lets.push({ n: j, p: per.slice(Math.floor(j * per.length / 8), Math.floor((j + 1) * per.length / 8)) });
    }
    lets.forEach((l, i) => { l.k = i % NP; l.t = LOCK + (lets.length > 1 ? i / (lets.length - 1) : 1); });
    // every square comes out of a board piece, in the order the chain reaches them
    const src = cells.filter((a) => !a.floor && !a.air).sort((p, r) => p.t - r.t), all = []; if (src.length < 8) src.push(...cells.filter((a) => !a.air && a.floor)); lets.forEach((l) => l.p.forEach((p, j) => all.push({ l, p, j })));
    all.sort((a, b) => a.l.n - b.l.n || rnd(a.j * 3.3 + a.l.n) - rnd(b.j * 3.3 + b.l.n));
    const per = all.length / src.length, gr = Math.max(2, Math.ceil(Math.sqrt(per))), seen = new Map(); o.gr = gr;
    all.forEach((s, i) => { const a = src[Math.min(src.length - 1, Math.floor(i / per))], n = seen.get(a) || 0; seen.set(a, n + 1); s.a = a; s.gx = (n % gr + .5) / gr - .5; s.gy = (Math.floor(n / gr) % gr + .5) / gr - .5; s.t0 = a.t + rnd(i + 3) * .05; s.t1 = Math.max(s.t0 + .55, Math.min(s.l.t - rnd(i + 8) * .16, s.t0 + 1.5)); s.l.t = Math.max(s.l.t, s.t1); s.h = rnd(i + 21); });
    for (let i = 1; i < lets.length; i++) lets[i].t = Math.max(lets[i].t, lets[i - 1].t);
    o.lets = lets; o.all = all; o.done = Math.max(...lets.map((l) => l.t)); return (L = o);
  }
  function pieces(t) {
    const o = layout(), c = ctx(), s0 = (G - GAP) / o.gr, im = KIND === 'shot' ? IMG() : null;
    for (const s of o.all) {
      if (t < s.t0 || (t >= s.l.t && !o.whole)) continue;
      const u = seg(t, s.t0, s.t1 - s.t0), e = io(u), a = s.a, x0 = a.x + s.gx * (G - GAP), y0 = a.y + s.gy * (G - GAP);
      const dx = a.x - OR.x, dy = a.y - OR.y, m = Math.hypot(dx, dy) || 1, b = Math.sin(Math.PI * Math.pow(u, .62)) * (1 - u * .25), out = (90 + 170 * s.h) * K, sw = (s.h - .5) * 360 * K;
      const x = lerp(x0, s.p[0], e) + (dx / m * out - dy / m * sw * .6 + s.gx * 190 * K) * b, y = lerp(y0, s.p[1], e) + (dy / m * out + dx / m * sw * .6 + s.gy * 190 * K - 60 * K) * b;
      const q = lerp(s0, o.q, ease(u * 1.1)) * (1 + .5 * bump(t, s.t1 - .02, .16)), r = (1 - e) * (s.h - .5) * 5 * Math.min(1, u * 6), col = SK.mix(CB[kAt(a)], CE[s.l.k], ease(seg(u, .2, .6)));
      c.save(); c.translate(x, y); c.rotate(r); SK.rrPath(-q / 2, -q / 2, q + .4, q + .4, lerp(.2, o.whole ? .22 : .06, u) * q); c.fillStyle = col; c.fill();
      if (im && u < .6) { const b = cover(im), z = s0 / b.k; c.clip(); c.globalAlpha *= 1 - ease(seg(u, .25, .35)); c.drawImage(im, b.x + (x0 - BX) / b.k - z / 2, b.y + (y0 - BY) / b.k - z / 2, z, z, -q / 2, -q / 2, q, q); }
      c.restore();
    }
    if (!o.whole) for (const l of o.lets) { // the letter, whole as its last piece lands
      if (t < l.t) continue; const v = t - l.t, pop = 1 + .2 * Math.exp(-v * 7) * Math.cos(v * 19), hop = -10 * K * (bump(t, 6.5 + l.n * .05, .36) + bump(t, 7.5 + l.n * .05, .36));
      c.save(); c.translate(l.x + l.w / 2, l.y - o.size * .35 + hop); c.scale(pop, pop); c.font = `900 ${o.size}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = SK.mix(CE[l.k], LIGHT, .7 * Math.exp(-v * 8)); c.fillText(l.s, 0, o.size * .35); c.restore();
    }
    const lo = o.logo; if (!lo) return; const lu = E.out(seg(t, o.whole ? 4.9 : o.done - .1, .4));
    if (lu > 0) SK.alpha(lu, () => {
      if (o.whole) { const b = o.box; if (D.logo_panel) { c.fillStyle = D.logo_panel; c.fillRect(-b.w / 2 + o.q * .5, b.cy - b.h / 2 + o.q * .5, b.w - o.q, b.h - o.q); } c.drawImage(lo, -lo.width * b.k / 2, b.cy - lo.height * b.k / 2, lo.width * b.k, lo.height * b.k); return; }
      const k = Math.min(o.lg / lo.height, o.maxW * .7 / lo.width), w = lo.width * k, h = lo.height * k; if (D.logo_panel) { const p = 22 * K; SK.rrPath(-w / 2 - p, o.logoY - h / 2 - p, w + 2 * p, h + 2 * p, 30 * K); c.fillStyle = D.logo_panel; c.fill(); } c.drawImage(lo, -w / 2, o.logoY - h / 2, w, h);
    });
  }
  function floor(t) { // the pieces nothing needed fall and make the ground the name stands over
    const g = W / COLS, c = ctx(); for (const a of cells) {
      if (!a.floor || a.air || t < a.t) continue; const u = seg(t, a.t, .75), w = ease(u * 1.4), sq = 1 - .12 * bump(t, a.t + .26, .16);
      const x = lerp(a.x, -W / 2 + (a.c + .5) * g, w), y = lerp(a.y, H / 2 - (a.floor - .5) * g, drop(u)); c.save(); c.translate(x, y + g / 2); c.scale(2 - sq, sq); c.translate(0, -g / 2);
      shape(0, 0, lerp(G - GAP, g - 8 * K, w), SK.mix(CB[kAt(a)], CE[(a.c + a.floor) % NP], w)); c.restore();
    }
  }

  /** type that rises letter by letter out of its own baseline and leaves upward */
  function type(str, x, y, size, t0, t1, col, o = {}) {
    const c = ctx(), t = SK.T; if (!str || t < t0 || t > t1 + .6) return; const wt = o.wt ?? 800, ls = size * (o.ls ?? -.025), ch = [...String(str)];
    c.save(); c.font = `${wt} ${size}px ${F}`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.letterSpacing = `${ls}px`;
    const tot = c.measureText(str).width, x0 = o.al === 'c' ? x - tot / 2 : x, pos = ch.map((_, i) => c.measureText(ch.slice(0, i).join('')).width);
    c.beginPath(); c.rect(x0 - size, y - size * .98, tot + 2 * size, size * 1.24); c.clip(); c.fillStyle = col; const st = Math.min(.026, .26 / ch.length);
    ch.forEach((s, i) => { const a = 1 - E.out(seg(t, t0 + i * st, .48)), b = seg(t, t1 + i * st * .5, .26) ** 3; c.fillText(s, x0 + pos[i], y + a * size * 1.3 - b * size * 1.36); });
    c.restore(); c.letterSpacing = '0px';
  }
  const TOPY = tall ? -H / 2 + 96 : -H / 2 + 44, TOPH = BY - TOPY - (tall ? 46 : 26), HUD = D.hud && D.hud.start !== undefined && D.hud.start !== '' ? D.hud : null;
  function head(arr, t0, t1) {
    if (!arr.length) return; const room = G * COLS - (HUD ? (tall ? 240 : 200) : 0), s = Math.min(fitW(arr, room, tall ? 168 : 116, 900), TOPH / (arr.length * .98)), h = arr.length * s * .98;
    arr.forEach((l, i) => type(l, BX + 4, TOPY + (TOPH - h) / 2 + s * (.82 + i * .98), s, t0 + i * .07, t1 + i * .04, INKG, { wt: 900 }));
  }
  function hud(t, deal) {
    const c = ctx(), bye = deal ? 1 - ease(seg(t, DEAL + .1, .4)) : io(seg(t, WIN + .3, .4)), sz = tall ? 190 : 158, x1 = BX + G * COLS - GAP / 2, y0 = TOPY + (TOPH - sz) / 2 - bye * 520 * K;
    if (HUD && bye < 1) {
      const st = deal || t < 1.5 ? 0 : t < 2.05 ? 1 : t < WIN ? 2 : 3, vals = [HUD.start, HUD.miss, HUD.start, HUD.win].map((v) => String(v ?? '')), tt = [0, 1.5, 2.05, WIN][st], u = st && vals[st] !== vals[st - 1] ? spring(seg(t, tt, .45), 6, 8) : 1, hit = deal || t < 1.5 ? 0 : Math.exp(-(t - 1.5) * 5);
      const bg = st === 1 ? WARN : INKG, ink = on(bg, B.ground, 3); c.save(); c.translate(x1 - sz / 2 + hit * 10 * Math.sin((t - 1.5) * 44), y0 + sz / 2); c.scale(1 + .08 * hit, 1 + .08 * hit);
      SK.rrPath(-sz / 2, -sz / 2, sz, sz, sz * .22); c.fillStyle = bg; c.fill(); c.clip();
      const lab = String(HUD.label || ''), big = fitW(vals, sz * .8, sz * (lab ? .56 : .7), 900), yb = lab ? sz * .03 + big * .3 : big * .36; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = ink; c.save(); c.beginPath(); c.rect(-sz / 2, yb - big * .84, sz, big * .98); c.clip(); c.font = `900 ${big}px ${F}`; c.fillText(vals[st], 0, yb + (1 - u) * big * 1.1); if (u < 1 && st) c.fillText(vals[st - 1], 0, yb - u * big * 1.1); c.restore();
      if (lab) { const l = Math.max(sz * .11, fitW([lab], sz * .8, sz * .18, 600)); c.font = `600 ${l}px ${F}`; c.fillText(lab, 0, sz * .39); }
      c.restore();
    }
    if (D.timer) {
      const w = G * COLS - GAP, hh = tall ? 20 : 14, yy = BY - hh - (tall ? 12 : 6), left = deal ? 1 : lerp(1, .05, seg(t, 0, WIN)), g = deal ? ease(seg(t, DEAL + .1, .4)) : 1 - ease(seg(t, WIN + .1, .3));
      if (g > 0) for (const [al, ww, col] of [[.16, w, INKG], [1, Math.max(hh, w * left), left < .45 ? WARN : INKG]]) { c.save(); c.globalAlpha *= al * g; SK.rrPath(BX + GAP / 2, yy, ww, hh, hh / 2); c.fillStyle = col; c.fill(); c.restore(); }
    }
  }

  /* ---- the finger: a flat hand; its tip is the touch. [x, y, pressed] */
  const AWAY = [W * .5 + 220, H * .5 + 280], REST = [Math.min(P0[0] + 130 * K, W * .36), Math.min(P0[1] + 160 * K, H * .33)];
  function fing(t) {
    const o = layout(), BT = [o.bw * .34, o.btnY + o.bh * .26], mv = (a, b, t0, d) => { const u = ease(seg(t, t0, d)); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; }, run = (l, t0, st) => { if (l.length < 2) return [l[0].x, l[0].y]; const p = clamp((t - t0) / st, 0, l.length - 1), j = Math.min(l.length - 2, Math.floor(p)), u = ease(p - j); return [lerp(l[j].x, l[j + 1].x, u), lerp(l[j].y, l[j + 1].y, u)]; };
    const xy = (a) => [a.x, a.y]; let p, M1 = P0, W1 = P1, A = null, Z = null; // M1, W1: where each move ends
    if (swapA) { M1 = xy(swapA[1]); W1 = xy(swapB[1]); } if (word) { A = track(0); Z = track(2.5); M1 = xy(A.list[A.list.length - 1]); W1 = xy(Z.list[Z.list.length - 1]); }
    const s1 = swapA ? MISS - .2 : 0, s2 = swapA ? WIN - .18 : 0;
    if (t < .5) p = mv(REST, P0, .04, .46); else if (t < 1.75) p = word ? run(A.list, A.t0, A.st) : swapA ? mv(P0, M1, s1, .28) : P0; else if (t < (word ? 2.35 : 2.6)) p = mv(M1, P1, 1.75, word ? .55 : .75);
    else if (t < 3.3) p = word ? run(Z.list, Z.t0, Z.st) : swapA ? mv(P1, W1, s2, .26) : P1; else if (t < 7) p = mv(W1, AWAY, 3.25, .9); else if (t < 8.44) p = mv(AWAY, BT, 7.3, .72); else p = mv(BT, REST, 8.44, .54);
    const hold = (a, b, i = .12, e = .18) => Math.min(ease(seg(t, a - i, i)), 1 - ease(seg(t, b, e)));
    return [...p, Math.max(swapA ? Math.max(hold(.78, 1.5), hold(2.8, 3.2)) : word ? Math.max(hold(.55, 1.5), hold(2.35, 3.1)) : Math.max(hold(MISS, 1.12), hold(WIN, 3.12)), hold(PRESS, PRESS + .1))];
  }
  function finger(t) {
    const [x, y, p] = fing(t), c = ctx(); if (x > W / 2 + 180 && y > H / 2 + 200) return; const s = (tall ? 1.22 : .86) * (1 - .06 * p), bob = (1 - p) * (12 + 6 * Math.sin(t * TAU / END * 6)) * K, hop = (1 - p) * 26 * K;
    const ring = (t0) => { const u = seg(t, t0, .5); if (u <= 0 || u >= 1) return; c.save(); c.globalAlpha *= 1 - u; c.lineWidth = 12 * K * (1 - u) + 2; c.strokeStyle = LIGHT; c.beginPath(); c.arc(x, y, (30 + 130 * E.out(u)) * K, 0, TAU); c.stroke(); c.restore(); };
    if (!word) { ring(swapA ? .78 : MISS); ring(swapA ? 2.8 : WIN); } ring(PRESS);
    const P = [[-33, -14, 66, 236, 33], [-33, 122, 194, 176, 62], [30, 108, 58, 110, 29], [78, 116, 56, 110, 28], [120, 130, 46, 100, 23]];
    const hand = (g) => { P.forEach(([a, b, w, h, r]) => { SK.rrPath(a - g, b - g, w + 2 * g, h + 2 * g, r + g); c.fill(); }); c.save(); c.translate(-20, 196); c.rotate(-.72); SK.rrPath(-34 - g, -82 - g, 60 + 2 * g, 150 + 2 * g, 30 + g); c.fill(); c.restore(); };
    c.save(); c.translate(x + bob * .5 + hop * .4, y + bob + hop); c.rotate(-.42); c.scale(s, s);
    c.fillStyle = DARK; hand(8); c.fillStyle = LIGHT; hand(0);
    c.strokeStyle = DARK; c.lineWidth = 7; c.lineCap = 'round'; for (const q of [34, 80, 124]) { c.beginPath(); c.moveTo(q, 138); c.lineTo(q, 188); c.stroke(); }
    c.restore();
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  const disc = (x, y, r, f) => { if (r <= 0) return; const c = ctx(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx(), o = layout(); c.fillStyle = B.ground; c.fillRect(-W, -H, 2 * W, 2 * H);
      disc(OR.x, OR.y, io(seg(t, BLOW - .1, 1)) * H * 1.3, B.end);
      if (t < WIN + .8) { head([].concat(D.hook || []), -2, 1.42); head([].concat(D.miss || []), 1.56, 2.86); hud(t); }
      if (t < BLOW + 1.2) board(t);
      if (t > BLOW) { floor(t); pieces(t); }
      if (t > 5.2) {
        const b0 = Math.max(6, o.done + .28); o.dare.forEach((l, i) => type(l, 0, o.dareY + o.ds * (.86 + i * 1.16), o.ds, b0 - .32 + i * .1, END + 1, INKE, { wt: 600, al: 'c', ls: -.015 }));
        const u = spring(seg(t, b0, .6), 5.5, 9), z = (.6 + .4 * u) * (1 - .07 * bump(t, PRESS - .08, .3)) * (1 + .035 * (bump(t, 6.97, .22) + bump(t, 7.47, .22)));
        if (u > 0) { c.save(); c.translate(0, o.btnY); c.scale(z, z); const w = lerp(o.bh, o.bw, clamp(u, 0, 1.06)); SK.rrPath(-w / 2, -o.bh / 2, w, o.bh, o.bh / 2); c.fillStyle = BTN; c.globalAlpha *= clamp(u * 4); c.fill(); c.clip(); c.font = `800 ${o.bs}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = on(BTN, B.ink, 4.5); c.fillText(D.play || '', 0, o.bs * .355 + (1 - E.out(seg(t, b0 + .08, .4))) * o.bh); c.restore(); }
        if (D.where) type(D.where, 0, o.whereY, o.ws, b0 + .3, END + 1, INKE, { wt: 500, al: 'c', ls: -.01 });
      }
      if (t > DEAL) { disc(0, o.btnY, 1 + E.inOut(seg(t, DEAL, .5)) * H * 1.2, B.ground); board(t, true); hud(t, true); head([].concat(D.hook || []), DEAL + .12, END + 2); } // the press deals the board back in
      finger(t);
    },
    sound: {
      score() { // two bars on tiptoe, a wrong note; then a run up the chain and a bright groove under the name
        const m = [], k = [], b = [], put = (a, s) => a.push(...s.split('; '));
        put(m, '0 E5 .2; .5 G5 .2; 1 E5 .2; 1.5 A5 .2; 2 C5+C#5 .3; 3 F4+F#4 .5; 4 E5 .2; 4.5 G5 .2; 5 A5 .2; 5.5 B5 .2'); put(b, '0 C2 .3; 1 C2 .3; 2 C#2 .4; 3 B1 .7; 4 G2 .3; 5 G2 .3; 5.5 G2 .3');
        'C5 E5 G5 C6 E6 G6 C7 G6'.split(' ').forEach((n, i) => m.push(`${6 + i * .25} ${n} .2`)); 'C6 D6 E6 G6 A6 C7'.split(' ').forEach((n, i) => m.push(`${9 + i * .4} ${n} .35`));
        [[6, 'C2', 'E4+G4+C5'], [8, 'A1', 'E4+A4+C5'], [10, 'F2', 'F4+A4+C5'], [12, 'C2', 'E4+G4+D5'], [14, 'A1', 'E4+A4+C5'], [16, 'G2', 'D4+G4+B4']].forEach(([s, r, v]) => { b.push(`${s} ${r} .7`, `${s + 1} ${r} .3`, `${s + 1.5} ${r} .4`); if (s >= 8) k.push(`${s} ${v} .4`, `${s + .75} ${v} .25`, `${s + 1.5} ${v} .3`); });
        put(m, '12 E6 .4; 12.5 G6 .4; 13 C7 .6; 14 A6 .4; 14.5 G6 .4; 15 E6 .6; 16.4 G6 .2; 16.75 A6 .2; 17 B6 .2; 17.5 G6 .2');
        return { bpm: 120, drum_gain: .42, events: [{ inst: 'marimba', vel: .5, notes: m.join('; ') }, { inst: 'electric_piano_1', vel: .36, notes: k.join('; ') }, { inst: 'acoustic_bass', vel: .62, notes: b.join('; ') }, { type: 'drums', from: 8, bars: 2, kit: { kick: 'o...o...o...o...', clap: '....o.......o...', shaker: 'o.o.o.o.o.o.o.o.' }, vel: .5 }] };
      },
      sfx() {
        const o = [{ t: MISS, fx: 'click', db: -20 }, { t: 1.5, fx: 'thunk', db: -20 }, { t: 2.05, fx: 'whoosh', db: -28, args: { sec: .4, f0: 900, f1: 300 } }, { t: WIN, fx: 'click', db: -18 }];
        for (let i = 0; i < 9; i++) o.push({ t: BLOW + i * .085, fx: 'pop', db: -24 + i * .5 });
        o.push({ t: BLOW, fx: 'whoosh', db: -20, args: { sec: 1.1, f0: 240, f1: 1900 } }); for (let i = 0; i < 6; i++) o.push({ t: LOCK + i * .2, fx: 'tick', db: -21 });
        o.push({ t: 5.5, fx: 'chime', db: -24 }, { t: 6, fx: 'pop', db: -22 }, { t: PRESS, fx: 'click', db: -18 }, { t: DEAL, fx: 'whoosh', db: -23, args: { sec: .5, f0: 1500, f1: 300 } }); return o;
      },
    },
  });
})();
