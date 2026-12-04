/* A product launch, one line: an accent line is the caret that waits, then does the one thing the product does
   (types and is answered, aligns a column and rules its total, wires two blocks, climbs a curve), and lies down at
   the end as the underline (or the full stop) of the product's name. One scene, 12 s, 120 bpm: it acts on 3.5 s,
   lands on 6, folds on 8.5 and the name is out on 9.5. Every word, figure, colour and picture is content.json's. */
(function () {
  'use strict';
  const { E, clamp } = SK, D = SK.DATA.content, B = D.brand, W = SK.W, H = SK.H, ctx = () => SK.ctx(), FONT = 'Inter';
  SK.setStyle('clean', { paper: 'flat', grain: 0, vignette: 0, handheld: 0 });
  SK.setGround('white', { paper: B.ground }); SK.KIT.font = FONT;
  const END = SK.LENGTH || 12, A = 3.5, L = 6, C = 8.5, Z = 9.5;
  const tall = H > W * 1.2, wide = W > H * 1.2, pick = (w, s, t) => (wide ? w : tall ? t : s);
  const seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };
  const io3 = (u) => { u = clamp(u); return u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; };
  const spring = (u, k = 6.6, w = 8.4) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-k * u) * Math.cos(u * w) * (1 - u));
  const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const on = (g, want, min = 4.5) => (want && SK.contrast(want, g) >= min ? want : SK.contrast('#15151a', g) > SK.contrast('#ffffff', g) ? '#15151a' : '#ffffff');
  const PAN = B.panel, INK = on(PAN, B.ink), SOFT = SK.mix(PAN, INK, .62), HAIR = SK.mix(PAN, INK, .14);
  const ACC = on(PAN, B.accent, 1.9), GOOD = on(PAN, B.good, 2.6);
  const G0 = B.ground, G1 = B.win, G2 = B.end, I0 = on(G0, B.ink), I1 = on(G1, B.ink), I2 = on(G2, B.ink);
  const A0 = on(G0, B.accent, 1.9), A2 = on(G2, B.accent, 1.9), EDGE = SK.contrast(PAN, G0) < 1.25 || SK.contrast(PAN, G1) < 1.25;
  // ---- type
  const face = (size, wt = 600, ls = -.03) => { const c = ctx(); c.font = `${wt} ${size}px "${FONT}"`; c.letterSpacing = `${size * ls}px`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; return c; };
  const wid = (s, size, wt, ls) => { const c = ctx(); c.save(); face(size, wt, ls); const w = c.measureText(String(s)).width; c.restore(); return w; };
  const fit = (arr, max, size, wt = 600, ls) => { arr = [].concat(arr).filter(Boolean); return arr.length ? Math.min(size, ...arr.map((s) => (size * max) / Math.max(1, wid(s, size, wt, ls)))) : size; };
  function put(s, x, y, size, col, o = {}) { if (s === '' || s == null) return; const c = ctx(); c.save(); face(size, o.wt, o.ls); const w = c.measureText(String(s)).width; c.fillStyle = col; c.globalAlpha *= o.a ?? 1; c.fillText(String(s), o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x, y); c.restore(); }
  /** a line of type that rises letter by letter out of its own baseline and leaves upward */
  function type(str, x, y, size, t0, t1, col, o = {}) {
    const t = SK.T; if (!str || t < t0 || t > t1 + .7) return; const c = ctx(); c.save(); face(size, o.wt ?? 650, o.ls ?? -.035);
    const ch = [...str], at = ch.map((q, i) => c.measureText(ch.slice(0, i + 1).join('')).width - c.measureText(q).width), tot = c.measureText(str).width, x0 = o.left ? x : x - tot / 2;
    c.beginPath(); c.rect(x0 - size, y - size * 1.02, tot + 2 * size, size * 1.28); c.clip(); c.fillStyle = col;
    const st = Math.min(.024, .3 / ch.length);
    ch.forEach((s, i) => { const a = 1 - E.out(seg(t, t0 + i * st, .7)), b = seg(t, t1 + i * st * .4, .3) ** 3; c.fillText(s, x0 + at[i], y + a * size * 1.32 - b * size * 1.38); });
    c.restore();
  }
  /** the largest size, up to `size`, at which the words stand on maxN lines */
  function wrap(str, max, size, maxN, wt = 600, ls) {
    const words = String(str || '').split(/\s+/).filter(Boolean); let keep = null;
    for (let z = size; z > 14; z *= .96) {
      const out = []; let cur = [], ok = true;
      for (const w of words) { const tr = [...cur, w]; if (cur.length && wid(tr.join(' '), z, wt, ls) > max) { out.push(cur); cur = [w]; } else cur = tr; if (wid(w, z, wt, ls) > max) ok = false; }
      if (cur.length) out.push(cur); if (!ok || out.length > maxN) continue;
      if (out.length < 2) return { z, lines: out };
      let best = out; for (let m = max * .97; m > max * .4; m *= .97) { const o2 = []; let k = []; for (const w of words) { if (k.length && wid([...k, w].join(' '), z, wt, ls) > m) { o2.push(k); k = [w]; } else k = [...k, w]; } o2.push(k); if (o2.length > out.length) break; best = o2; }
      const ws = best.map((l) => wid(l.join(' '), z, wt, ls)), alone = ws[ws.length - 1] < .34 * Math.max(...ws); if (!alone) return keep && z < keep.z * .8 ? keep : { z, lines: best };
      keep = keep || { z, lines: best }; if (z < keep.z * .78) return keep; // even lines; a lone last word only when nothing near the size avoids it
    }
    return keep || { z: 14, lines: [words] };
  }
  /** figures in equal cells, right-aligned at x, so a running number never shivers */
  function figs(s, x, y, size, col, o = {}) {
    const c = ctx(); c.save(); face(size, o.wt ?? 600, 0); c.fillStyle = col; const cell = c.measureText('0').width * .97;
    const ch = [...String(s)], ws = ch.map((q) => (/\d/.test(q) ? cell : c.measureText(q).width * .98)), w = ws.reduce((a, b) => a + b, 0);
    let px = o.left ? x : x - w; ch.forEach((q, i) => { const d = /\d/.test(q) ? (cell - c.measureText(q).width) / 2 : 0; c.fillText(q, px + d, y); px += ws[i]; }); c.restore(); return w;
  }
  const figw = (s, size, wt = 600) => { const c = ctx(); c.save(); face(size, wt, 0); const cell = c.measureText('0').width * .97, w = [...String(s)].reduce((a, q) => a + (/\d/.test(q) ? cell : c.measureText(q).width * .98), 0); c.restore(); return w; };
  const num = (v, f = {}) => { const d = f.dec || 0, n = Math.abs(v).toFixed(d).split('.'); n[0] = n[0].replace(/\B(?=(\d{3})+(?!\d))/g, f.sep ?? ','); return (v < 0 ? '−' : '') + (f.pre || '') + n.join(f.point || '.') + (f.post || ''); };
  // ---- shapes
  const rr = (x, y, w, h, r, f) => { if (w <= 0 || h <= 0) return; SK.rrPath(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); if (f) { const c = ctx(); c.fillStyle = f; c.fill(); } };
  function card(x, y, w, h, r, up = 1) {
    if (w <= 1 || h <= 1) return; const c = ctx(); c.save(); c.shadowColor = `rgba(0,0,0,${.2 * up})`; c.shadowBlur = 90 * up; c.shadowOffsetY = 34 * up; rr(x, y, w, h, r, PAN); c.restore();
    if (EDGE) { rr(x, y, w, h, r); c.strokeStyle = HAIR; c.lineWidth = 2; c.stroke(); }
  }
  function tick(x, y, r, p, col) {
    if (p <= 0) return; const c = ctx(), s = spring(clamp(p)); c.beginPath(); c.arc(x, y, r * s, 0, 7); c.fillStyle = col; c.fill();
    const u = clamp(p * 1.6 - .45), q = [[-.42, .02], [-.1, .34], [.44, -.3]].map(([a, b]) => [x + a * r, y + b * r]); if (u <= 0) return;
    c.strokeStyle = on(col, '#ffffff', 2.6); c.lineWidth = r * .22; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...q[0]); const a = clamp(u * 2.4), e = clamp((u - .42) / .58); c.lineTo(lerp(q[0][0], q[1][0], a), lerp(q[0][1], q[1][1], a)); if (e > 0) c.lineTo(lerp(q[1][0], q[2][0], e), lerp(q[1][1], q[2][1], e)); c.stroke();
  }
  // ---- the line: 49 points, so that any of its states can become any other
  const N = 48, flat = (x0, y0, x1, y1) => Array.from({ length: N + 1 }, (_, i) => [lerp(x0, x1, i / N), lerp(y0, y1, i / N)]);
  const mixL = (a, b, u) => a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]);
  const blink = (t) => (t % 1 < .56 ? 1 : 0);
  // the piece's place: (x, y) top-left, and the room
  const R = { w: pick(1620, 980, 980), h: pick(700, 640, 960), y: pick(-228, -190, -400) }; R.x = -R.w / 2;
  const FULL = { x: -W / 2 - 4, y: -H / 2 - 4, w: W + 8, h: H + 8 }, MX = -W / 2 + pick(130, 76, 84), lerpB = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), w: lerp(a.w, b.w, u), h: lerp(a.h, b.h, u) });
  const pull = (t) => spring(seg(t, A + .06, 1.0), 6.6, 6.2); // the whole frame draws back into the card
  const RAD = pick(44, 40, 48), PAD = pick(72, 56, 60), HY = pick(-386, -366, -630), HZ = pick(132, 112, 136), bottom = R.y + R.h;

  // ---------------------------------------------------------------- command: typed, answered
  const command = () => {
    const q = D.command || {}, txt = String(q.text || ''), ans = q.answer || {}, pics = (ans.pictures || []).filter((k) => SK.IMG[k]), rows = (ans.rows || []).filter((r) => r && r.text).slice(0, 4), steps = (q.steps || []).filter(Boolean).slice(0, 4);
    const btn = pick(170, 128, 160), top0 = -H / 2 + pick(290, 280, 480), btnY = H / 2 - pick(90, 70, 430) - btn; let lay;
    for (let z = pick(224, 138, 150); z > 30; z *= .96) { lay = wrap(txt, -2 * MX, z, pick(3, 4, 6), 600, -.04); const n = lay.lines.length; if (!n || top0 + n * lay.z * 1.14 < btnY - 20 || (top0 + n * lay.z * 1.14 < H / 2 - pick(60, 50, 400) && lay.lines.slice(-2).every((l, i, a) => top0 + (n - a.length + i + 1) * lay.z * 1.14 < btnY - 10 || wid(l.join(' '), lay.z, 600, -.04) < -2 * MX - btn - 70))) break; }
    const lh = lay.z * 1.14, strip = pick(120, 100, 120);
    const R2 = pics.length ? { w: pick(1240, 980, 980), h: pick(790, 660, 960), y: pick(-276, -196, -400) } : R; R2.x = -R2.w / 2;
    const rawSmall = pick(58, 44, 52) / lay.z, maxBlock = Math.max(...lay.lines.map((l) => wid(l.join(' '), lay.z, 600, -.04))), small = Math.min(rawSmall, (R.w - 2 * PAD) / maxBlock, (R.h * .27) / (lay.lines.length * lay.z * 1.14));
    // every character's moment: an even hand with small breaths at the spaces, the first words there already at 0
    const chars = [...lay.lines.map((l) => l.join(' ')).join(' ')], T = []; let acc = 0; chars.forEach((ch, i) => { acc += ch === ' ' ? 1.7 : .75 + hash(i) * .55; T.push(acc); });
    const t0 = -1.4, t1 = 2.85; T.forEach((v, i) => { T[i] = t0 + (v / (acc || 1)) * (t1 - t0); });
    const ln = []; { let n = 0; lay.lines.forEach((l, i) => { const str = l.join(' '); ln.push({ ch: [...str], n, y: lay.z * .86 + i * lh }); n += [...str].length + 1; }); }
    const box = (t) => lerpB(lerpB(FULL, R, pull(t)), R2, spring(seg(t, L - .16, .85), 6.4, 6.4));
    const s0 = A + .52, stepD = (L - .12 - s0) / Math.max(1, steps.length), sy = (t) => { const b = box(t); return b.y + b.h - strip / 2; };
    const prog = (t) => { const n = Math.max(1, steps.length); let v = 0; for (let i = 0; i < n; i++) v += io3(seg(t, s0 + i * stepD, stepD * .94)) / n; return v; };
    const tail = pics.length && ans.note ? pick(150, 118, 130) : 0, X0 = (t) => box(t).x + PAD + (pics.length ? pick(70, 58, 64) * io(seg(t, L - .15, .4)) : 0), X1 = (t) => { const b = box(t); return b.x + b.w - PAD - tail * io(seg(t, L - .15, .4)); };
    const org = (t) => { const u = pull(t), b = box(t); return { x: lerp(MX, b.x + PAD, u), y: lerp(top0, b.y + PAD * .9, u), k: lerp(1, small, u) }; };
    return {
      full: true, wipeY: () => R2.y + R2.h - strip / 2,
      under(t) {
        const c = ctx(), b = box(t), shut = io(seg(t, C, .46)), sY = sy(t), u = pull(t); if (shut >= 1) return;
        const top = lerp(b.y, sY - 1, shut), bot = lerp(b.y + b.h, sY + 1, shut), r = RAD * clamp(u * 4);
        card(b.x, top, b.w, bot - top, r, 1 - shut);
        c.save(); rr(b.x, top, b.w, bot - top, r); c.clip();
        const res = io(seg(t, L - .2, .6)), o = org(t);
        // the words, typed the size of the frame; the frame draws back and they stand small in the card
        c.save(); c.translate(o.x, o.y - res * R.h * .6); c.scale(o.k, o.k); ln.forEach((l) => { let k = 0; while (k < l.ch.length && t >= T[l.n + k]) k++; if (k) put(l.ch.slice(0, k).join(''), 0, l.y, lay.z, SK.mix(INK, SOFT, clamp(u)), { wt: 600, ls: -.04 }); }); c.restore();
        // the send button, pressed on the beat
        const bp = Math.sin(Math.PI * seg(t, A - .12, .3)), gone = E.out(seg(t, A + .14, .22)), bs = btn * (1 - bp * .16) * (1 - gone), bx = -MX - btn / 2, bY = btnY + btn / 2, bc = SK.mix(HAIR, ACC, seg(t, 2.85, .2));
        if (bs > 2) { c.beginPath(); c.arc(bx, bY, bs / 2, 0, 7); c.fillStyle = bc; c.fill(); c.strokeStyle = on(bc, '#ffffff', 2); c.lineWidth = bs * .075; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(bx, bY + bs * .2); c.lineTo(bx, bY - bs * .2); c.moveTo(bx - bs * .17, bY - bs * .03); c.lineTo(bx, bY - bs * .2); c.lineTo(bx + bs * .17, bY - bs * .03); c.stroke(); }
        // what it is doing: one word at a time, rolling, and how far it is
        if (t > s0 - .1 && t < L + .3) {
          const n = steps.length, CW = R.w - 2 * PAD, pz = pick(200, 132, 150), beside = wide && fit(steps, CW * .66, pz, 660, -.045) > pz * .74, z = n ? fit(steps, beside ? CW * .66 : CW, beside ? pz : pz * pick(.8, 1, 1), 660, -.045) : pz, base = b.y + b.h - strip - pick(60, 50, 60), dy = -res * R.h * .5;
          const pb = beside || !n ? base : wide ? b.y + PAD * .75 + 84 : base - z * 1.12, pc = clamp(prog(t)), pa = E.out(seg(t, s0 - .05, .4));
          c.save(); c.beginPath(); c.rect(b.x, base + dy - z * 1.0, b.w, z * 1.3); c.clip();
          steps.forEach((s, i) => { const a = 1 - E.out(seg(t, s0 - .06 + i * stepD, .5)), e = i < n - 1 ? io3(seg(t, s0 - .06 + (i + 1) * stepD, .34)) : 0; if (a < 1 && e < 1) put(s, b.x + PAD, base + dy + a * z * 1.35 - e * z * 1.35, z, INK, { wt: 660, ls: -.045 }); });
          c.restore();
          c.save(); c.globalAlpha = pa; if (wide) figs(Math.round(pc * 100) + '%', b.x + b.w - PAD, pb + dy, beside || !n ? z : 116, SK.mix(PAN, INK, .3), { wt: 600 }); else figs(Math.round(pc * 100) + '%', b.x + PAD, pb + dy, z * .9, SK.mix(PAN, INK, .3), { wt: 600, left: true }); c.restore();
        }
        // the answer opens up out of the line
        if (res > 0) {
          const full = b.h - strip, y1 = b.y + full, hgt = full * res;
          c.save(); c.beginPath(); c.rect(b.x, y1 - hgt, b.w, hgt); c.clip();
          if (pics.length) {
            const len = (C - L) / pics.length, k = Math.min(pics.length - 1, Math.floor(Math.max(0, t - L) / len)), cut = L + k * len, im = SK.IMG[pics[k]], sc = Math.max(b.w / im.width, full / im.height) * (1.0 + .03 * Math.max(0, t - cut));
            c.drawImage(im, -im.width * sc / 2, b.y + full / 2 - im.height * sc / 2 + (1 - res) * full * .25, im.width * sc, im.height * sc);
          } else {
            c.fillStyle = PAN; c.fillRect(b.x, y1 - hgt, b.w, hgt);
            const n = Math.max(1, rows.length), rh = full / (n + .2), CW = b.w - 2 * PAD, z = Math.min(rh * .5, fit(rows.map((r) => r.text), CW * (rows.some((r) => r.note) ? .58 : .84), pick(112, 76, 88), 640, -.04));
            rows.forEach((r, i) => {
              const p2 = spring(seg(t, L + .02 + i * .12, .8)), cy = b.y + rh * (i + .62) + (1 - p2) * rh * 1.6; if (i) { c.fillStyle = HAIR; c.fillRect(b.x + PAD, cy - rh * .5, CW * E.out(seg(t, L + .1 + i * .13, .6)), 2); }
              tick(b.x + PAD + z * .42, cy, z * .42, seg(t, L + .35 + i * .25, .5), GOOD); put(r.text, b.x + PAD + z * 1.18, cy + z * .36, z, INK, { wt: 640, ls: -.04 });
              if (r.note) put(r.note, b.x + b.w - PAD, cy + z * .36, fit(r.note, CW * .3, z * .7, 500), SOFT, { wt: 500, align: 'right' });
            });
          }
          c.restore();
        }
        // the strip under it: a player's bar for pictures
        const sz = pick(40, 34, 38);
        if (t > A + .3) {
          c.globalAlpha = E.out(seg(t, A + .5, .4)) * (1 - seg(t, C, .15)); const x0 = b.x + PAD; rr(X0(t), sY - 5, X1(t) - X0(t), 10, 5, HAIR);
          if (pics.length && t > L - .15) { put(ans.note, b.x + b.w - PAD, sY + sz * .36, sz, SOFT, { wt: 560, align: 'right', a: seg(t, L, .2) }); const z = sz * .52 * spring(seg(t, L - .05, .5)); c.fillStyle = c.strokeStyle = INK; c.lineJoin = 'round'; c.lineWidth = z * .2; c.beginPath(); c.moveTo(x0 + z * .1, sY - z * .82); c.lineTo(x0 + z * 1.4, sY); c.lineTo(x0 + z * .1, sY + z * .82); c.closePath(); c.fill(); c.stroke(); }
        }
        c.restore();
      },
      line(t) {
        let n = 0; while (n < T.length && t >= T[n]) n++; // where the caret is
        let f = ln[0] || { ch: [], n: 0, y: lay.z * .86 }; for (const g of ln) if (n > g.n) f = g;
        const k = Math.max(0, n - f.n), o = org(t), th = lay.z * .075 * o.k, cx = o.x + (wid(f.ch.slice(0, k).join(''), lay.z, 600, -.04) + lay.z * .075) * o.k, cy = o.y + f.y * o.k;
        const car = flat(cx, cy - lay.z * .84 * o.k, cx, cy + lay.z * .14 * o.k), x0 = X0(t), x1 = X1(t), sY = sy(t);
        const scrub = pics.length ? lerp(1, .03 + .97 * clamp((t - L - .1) / (C - L)), io(seg(t, L - .05, .35))) : 1, head = lerp(x0 + 10, x1, t < L ? prog(t) : scrub), u = io(seg(t, A + .1, .6));
        return { pts: mixL(car, flat(x0, sY, Math.max(head, lerp(x0 + 160, x0 + 10, seg(t, A + .5, .3))), sY), u), w: lerp(th, pick(15, 13, 15), clamp(u * 2)), a: t < A && t > T[T.length - 1] + .2 ? blink(t + .02) : 1, col: pics.length || t < L ? ACC : SK.mix(ACC, GOOD, E.out(seg(t, L, .3))), knob: pics.length ? spring(seg(t, L, .5)) * (1 - seg(t, C, .2)) : 0 };
      },
      sfx: () => [{ t: 0, fx: 'keys', db: -25, args: { sec: 2.85, rate: 12 } }, { t: A - .02, fx: 'thunk', db: -20, args: { sec: .2 } }, { t: A + .06, fx: 'whoosh', db: -23, args: { sec: .6, f0: 1300, f1: 260 } }, ...steps.map((_, i) => ({ t: s0 + i * stepD, fx: 'tick', db: -22 })), ...(pics.length ? [] : rows.map((_, i) => ({ t: L + .4 + i * .25, fx: 'pop', db: -25, args: { f0: 720 + i * 90, f1: 440 + i * 50 } })))],
    };
  };

  // ---------------------------------------------------------------- rows: a messy column aligns, is ruled off and totalled
  const rowsPiece = () => {
    const q = D.rows || {}, F = q.format || {}, rows = (q.items || []).filter((r) => r && r.text).slice(0, 5), n = Math.max(1, rows.length), tot = q.total || {}, sum = tot.value != null && tot.value !== '' ? +tot.value : rows.reduce((a, r) => a + (+r.value || 0), 0), CW = R.w - 2 * PAD;
    const vals = rows.map((r) => num(+r.value || 0, F)), rh = R.h / (n + 1.8), z = Math.min(rh * .64, pick(88, 72, 88)), lz = fit(rows.map((r) => r.text), CW * .5, z, 520, -.03), vz = Math.min(z, fit(vals, CW * .42, z, 600, 0));
    const tz = Math.min(rh * 1.02, pick(140, 100, 116), fit(num(sum, F), CW * .54, 200, 680, 0)), xl = R.x + PAD, xr = R.x + R.w - PAD, yR = R.y + rh * (n + .2), ty = (yR + bottom) / 2 + tz * .35, rowY = (i) => R.y + rh * (i + .62);
    // the mess: labels and figures loose over the whole room, large, tilted, each in a slot of its own so that all can be read
    const cols = pick(3, 2, 2), items = []; rows.forEach((r, i) => { items.push({ s: vals[i], i, v: 1 }); items.push({ s: r.text, i, v: 0 }); });
    const cells = Math.ceil(items.length / cols), order = items.map((_, i) => i).sort((a, b) => hash(a + 3.3) - hash(b + 3.3)), top = pick(-270, -270, -450), ch = (pick(520, 520, 590) - top) / cells, cw = (W * .9) / cols;
    items.forEach((it, k) => {
      const s = order[k], cx = s % cols, cy = Math.floor(s / cols), wt = it.v ? 600 : 520;
      it.mz = Math.min(it.v ? z * (1.5 + hash(k) * .7) : z * (1.0 + hash(k) * .45), fit(it.s, cw * .88, 400, wt, -.01), ch * .74); if (it.v) it.mz = Math.min(it.mz, (it.mz * cw * .9) / figw(it.s, it.mz)); it.ww = it.v ? figw(it.s, it.mz) : wid(it.s, it.mz, wt, -.02);
      it.mx = -W * .48 + cw * (cx + .5) - it.ww / 2 + (hash(k + 9) - .5) * Math.max(0, cw * .96 - it.ww) * .85; it.my = top + ch * (cy + .5) + (hash(k + 5) - .5) * ch * .14; it.rot = (hash(k + 1) - .5) * .22; it.ph = hash(k + 2) * 6;
    });
    const at = (i) => A + .1 + i * .13;
    return {
      wipeY: () => yR,
      under(t) {
        const c = ctx(), g = spring(seg(t, A - .05, .9), 6.4, 6.4), shut = io(seg(t, C, .46)); if (shut >= 1) return;
        const x = lerp(xr, R.x, g), top = lerp(R.y, yR - 1, shut), bot = lerp(bottom, yR + 1, shut);
        if (g > 0) card(x, top, xr + lerp(0, PAD, clamp(g * 3)) - x, bot - top, RAD, 1 - shut);
        c.save(); if (shut > 0) { rr(R.x, top, R.w, bot - top, RAD); c.clip(); }
        rows.forEach((r, i) => { if (i) { c.fillStyle = HAIR; const p = io(seg(t, at(i) + .1, .6)); c.fillRect(xr - CW * p, R.y + rh * (i + .12), CW * p, 2); } });
        items.forEach((it) => {
          const u0 = seg(t, at(it.i) + (it.v ? 0 : .07), .8), u = spring(u0, 7, 7.2), fz = it.v ? vz : lz, wt = it.v ? 600 : 520, sz = lerp(it.mz, fz, Math.min(1, u)), drift = (1 - clamp(u)) * 10;
          const ww = it.v ? figw(it.s, sz) : wid(it.s, sz, wt, -.02), x2 = lerp(it.mx + it.ww / 2, it.v ? xr - figw(it.s, fz) / 2 : xl + wid(it.s, fz, 520, -.02) / 2, u) + Math.sin(t * .9 + it.ph) * drift, y2 = lerp(it.my + it.mz * .3, rowY(it.i) + fz * .36, u) + Math.cos(t * 1.1 + it.ph) * drift;
          const col = SK.mix(it.v ? I0 : SK.mix(G0, I0, .72), it.v ? INK : SK.mix(PAN, INK, .78), clamp(u * 1.4));
          c.save(); c.translate(x2, y2); c.rotate(it.rot * (1 - u)); if (it.v) figs(it.s, ww / 2, 0, sz, col); else put(it.s, -ww / 2, 0, sz, col, { wt, ls: -.02 }); c.restore();
        });
        // the total: rolls up, and turns green when it lands
        const p = E.out(seg(t, L - .75, .5)), roll = io3(seg(t, L - .72, .95)), col = SK.mix(INK, GOOD, E.out(seg(t, L + .12, .3)));
        if (p > 0) {
          c.save(); c.beginPath(); c.rect(R.x, yR + 4, R.w, bottom - yR); c.clip(); const dy = (1 - p) * rh * 1.4, bump = 1 + Math.sin(Math.PI * seg(t, L + .1, .35)) * .05, k = spring(seg(t, L + .1, .7));
          const lab = String(tot.text || ''), lw = fit(lab, CW * .42 - tz * .84, tz * .62, 600, -.03); put(lab, xl + tz * .84 * k, ty + dy, lw, col, { wt: 600, ls: -.03 }); tick(xl + tz * .3, ty - lw * .36, tz * .3, seg(t, L + .1, .6), GOOD);
          c.translate(xr, ty + dy); c.scale(bump, bump); figs(num(sum * roll, F), 0, 0, tz, col, { wt: 680 }); c.restore();
        }
        c.restore();
      },
      line(t) { // the caret grows into the rule the figures line up against, then falls about its foot and rules them off
        const h0 = pick(220, 150, 180), up = spring(seg(t, A - .3, .75), 6.4, 6), fall = seg(t, L - 1.3, .62), bx = lerp(W / 2 - pick(70, 34, 36), xr + PAD * .42, up);
        const f = fall < .55 ? (fall / .55) ** 2.4 : 1 - Math.abs(Math.sin(((fall - .55) / .45) * Math.PI * 2)) * .1 * (1 - fall), g = clamp(f);
        const ang = -Math.PI / 2 - (Math.PI / 2) * f, len = lerp(lerp(h0, R.h - PAD * .9, up), CW, g), px = lerp(bx, xr, g), py = lerp(lerp(bottom - PAD - h0 * .1, bottom - PAD * .45, up), yR, g);
        return { pts: flat(px, py, px + Math.cos(ang) * len, py + Math.sin(ang) * len).reverse(), w: lerp(pick(16, 14, 16), pick(10, 9, 10), clamp(up)), a: t < A - .3 ? blink(t) : 1, col: SK.mix(SK.mix(A0, ACC, seg(t, A, .2)), GOOD, E.out(seg(t, L + .1, .3))) };
      },
      sfx: () => [{ t: A - .28, fx: 'zip', db: -25 }, ...rows.map((_, i) => ({ t: at(i) + .22, fx: 'tick', db: -21 })), { t: L - 1, fx: 'thunk', db: -22, args: { sec: .25 } }, { t: L - .7, fx: 'keys', db: -31, args: { sec: .8, rate: 18 } }],
    };
  };

  // ---------------------------------------------------------------- connect: one line wires two blocks and what is in one fills the other
  const connect = () => {
    const q = D.connect || {}, a = q.from || {}, b = q.to || {}, rows = (q.fields || []).filter(Boolean).slice(0, 4), n = Math.max(1, rows.length);
    const gap = pick(220, 130, 120), bw = tall ? R.w : (R.w - gap) / 2, bh = tall ? (R.h - gap) / 2 : pick(R.h - 60, 560, 0), p = pick(60, 34, 56), ic = a.icon || b.icon, rh = (bh - p * 1.6) / (n + 1.15), hz = Math.min(fit([a.name, b.name], bw - 2 * p - (ic ? pick(120, 64, 100) : 0), pick(76, 48, 62), 660, -.035), rh * .8), fz = Math.min(fit(rows, bw - 2 * p - rh * .9, pick(54, 36, 46), 540, -.02), rh * .6);
    const ys = R.y + (R.h - bh) / 2, joined = (t) => spring(seg(t, L - .12, .75), 6.4, 6.6);
    const pos = (k, t) => { // k 0 left (or top), 1 right (or bottom)
      const fl = 1 - spring(seg(t, A + .75, .9), 6, 6.6), g2 = lerp(gap, 0, joined(t)), s = k ? 1 : -1, bob = Math.sin(t * 1.3 + k * 2) * 9 * fl;
      return tall ? { x: R.x + s * 34 * fl, y: R.y + R.h / 2 + (k ? g2 / 2 : -g2 / 2 - bh) + bob, r: s * .026 * fl } : { x: (k ? g2 / 2 : -g2 / 2 - bw) + s * 10 * fl, y: ys + s * pick(46, 40, 0) * fl + bob, r: -s * .022 * fl };
    };
    const port = (k, t) => { const o = pos(k, t), ca = Math.cos(o.r), sa = Math.sin(o.r), dx = tall ? 0 : (k ? -1 : 1) * bw / 2, dy = tall ? (k ? -1 : 1) * bh / 2 : 0; return [o.x + bw / 2 + dx * ca - dy * sa, o.y + bh / 2 + dx * sa + dy * ca]; };
    const move = (i) => A + 1.1 + i * .25, baseY = (tall ? R.y + R.h / 2 + bh : ys + bh) + pick(30, 26, 30);
    return {
      wipeY: () => R.y + R.h / 2,
      under(t) {
        const c = ctx(), shut = io(seg(t, C, .46)); if (shut >= 1) return;
        c.save(); if (shut > 0) { const top = (tall ? R.y + R.h / 2 - bh : ys) - 160; c.beginPath(); c.rect(-W / 2, lerp(top, baseY, shut), W, baseY - lerp(top, baseY, shut)); c.clip(); }
        const jn = clamp(joined(t)) > .5;
        [0, 1].forEach((k) => {
          const o = pos(k, t), it = k ? b : a, lit = k ? E.out(seg(t, A + .75, .3)) : 1, bump = 1 - (k ? Math.sin(Math.PI * seg(t, A + .72, .3)) * .02 : 0); c.save(); c.translate(o.x + bw / 2, o.y + bh / 2); c.rotate(o.r); c.scale(bump, bump); c.translate(-bw / 2, -bh / 2);
          card(0, 0, bw, bh, RAD, jn ? .5 : 1);
          let hx = p; const hy = p * .8 + rh * .5; if (it.icon) { const s = hz * .62, f = SK.mix(HAIR, ACC, lit); rr(p, hy - s, s * 2, s * 2, s * .5, f); SK.icon(it.icon, p + s, hy, s * .54, { col: on(f, '#ffffff', 1.9), w: s * .15 }); hx += s * 2 + hz * .4; }
          put(it.name, hx, hy + hz * .36, hz, INK, { wt: 660, ls: -.035 });
          rows.forEach((s, i) => {
            const y = p * .8 + rh * (1.15 + i), yc = y + rh * .5, arr = seg(t, move(i) + .5, .3); c.fillStyle = HAIR; c.fillRect(p, y, bw - 2 * p, 2);
            if (k) rr(p, yc - fz * .32, (bw - 2 * p) * (.5 + hash(i) * .3) * (1 - E.out(arr)), fz * .64, fz * .32, SK.mix(PAN, INK, .1));
            if (!k) put(s, p, yc + fz * .36, fz, SK.mix(PAN, INK, .88), { wt: 540, ls: -.02 });
            else if (arr > 0) { c.save(); c.beginPath(); c.rect(p - 6, yc - fz * .7, (bw - 2 * p) * E.out(arr) + 6, fz * 1.4); c.clip(); put(s, p, yc + fz * .36, fz, SK.mix(PAN, INK, .88), { wt: 540, ls: -.02 }); c.restore(); tick(bw - p - fz * .4, yc, fz * .36, seg(t, move(i) + .55, .5), GOOD); }
          });
          c.restore();
        });
        c.restore();
      },
      over(t) { // each field on its way along the line, and the two ports
        const c = ctx(); rows.forEach((s, i) => { const u = seg(t, move(i), .52); if (u <= 0 || u >= 1) return; const e = io3(u), P0 = port(0, t), P1 = port(1, t); c.beginPath(); c.arc(lerp(P0[0], P1[0], e), lerp(P0[1], P1[1], e), pick(24, 18, 24) * Math.sin(Math.PI * u) ** .4, 0, 7); c.fillStyle = A0; c.fill(); });
        [0, 1].forEach((k) => { const P = port(k, t), r = pick(19, 15, 18) * (1 - io(seg(t, L - .2, .25))); if (r <= .5) return; c.beginPath(); c.arc(P[0], P[1], r, 0, 7); c.fillStyle = PAN; c.fill(); c.lineWidth = r * .46; c.strokeStyle = k && t < A + .72 ? SK.mix(G0, I0, .4) : A0; c.stroke(); });
      },
      line(t) {
        const P0 = port(0, t), P1 = port(1, t), g = io(seg(t, A, .78)), d = Math.max(0, t - A - .75), wob = Math.exp(-5 * d) * Math.sin(d * 22) * 26, stub = pick(120, 72, 70) * lerp(.75, 1, .5 + .5 * Math.sin(t * Math.PI * 2));
        const S = tall ? [P0[0], P0[1] + stub] : [P0[0] + stub, P0[1]], e = [lerp(S[0], P1[0], g), lerp(S[1], P1[1], g)];
        const pts = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, bow = Math.sin(Math.PI * u) * wob, s = u * u * (3 - 2 * u); return tall ? [lerp(P0[0], e[0], s) + bow, lerp(P0[1], e[1], u)] : [lerp(P0[0], e[0], u), lerp(P0[1], e[1], s) + bow]; });
        const dn = io(seg(t, L - .16, .6)), bs = flat(R.x + RAD, baseY, R.x + R.w - RAD, baseY);
        return { pts: mixL(pts, bs, dn), w: pick(15, 12, 14), a: 1, col: SK.mix(A0, on(G1, SK.contrast(GOOD, G1) >= 1.9 ? GOOD : B.accent, 1.9), E.out(seg(t, L, .3))) };
      },
      sfx: () => [{ t: A, fx: 'zip', db: -25, args: { sec: .5, f0: 260, f1: 1400 } }, { t: A + .74, fx: 'click', db: -18 }, { t: A + .76, fx: 'thunk', db: -23, args: { sec: .2 } }, ...rows.map((_, i) => ({ t: move(i) + .5, fx: 'pop', db: -24, args: { f0: 700 + i * 110, f1: 420 + i * 60 } }))],
    };
  };

  // ---------------------------------------------------------------- number: it climbs (or falls) on the line's own curve
  const number = () => {
    const q = D.number || {}, F = q.format || {}, v0 = +q.from || 0, v1 = +q.to || 0, s = (v) => num(v, F), lz = pick(54, 42, 52), az = pick(42, 34, 40), CW = R.w - 2 * PAD, rise = v1 >= v0, K0 = .2;
    const nzC = Math.min(pick(300, 210, 290), fit([s(v0), s(v1)], CW * (wide ? .8 : .96), 400, 680, 0)), nzF = Math.min(pick(620, 420, 520), fit([s(v0)], -2 * MX * .98, 900, 680, 0));
    const nw = Math.max(wid(s(v1), nzC, 680, 0), wid(s(v0), nzC, 680, 0)), beside = wide && q.label && CW - nw - nzC * .3 > R.w * .24;
    // the same layout in the whole frame (0) and in the card (1)
    const at = (t) => { const u = pull(t), b = lerpB(FULL, R, u), m = lerp(MX + W / 2, PAD, u), nz = lerp(nzF, nzC, u), by = lerp(pick(160, 90, -60), R.y + PAD * .7 + nzC * .8, u), yb = lerp(H / 2 - pick(130, 110, 440), bottom - PAD * .8 - az * 1.5, u), yt = lerp(by + 90, by + (beside || !q.label ? 0 : lz * 1.3) + pick(64, 44, 80), u); return { u, b, x0: b.x + m, x1: b.x + b.w - m, nz, by, yb, yt }; };
    const shape = (u) => { const w = clamp((u - K0) / (1 - K0)); return w * w * w * (w * (w * 6 - 15) + 10); }, head = (t) => lerp(K0, 1, io3(seg(t, A, L - A))), GC = (t) => SK.mix(ACC, GOOD, E.out(seg(t, L, .3))), mid = (R.y + bottom) / 2;
    const yAt = (u, o) => { const g = shape(u), w = Math.sin(u * 17) * 9 * (1 - g); return (rise ? lerp(o.yb - 30, o.yt + 10, g) : lerp(o.yt + 10, o.yb - 30, g)) + w; };
    return {
      full: true, wipeY: () => yAt(1, at(L)),
      under(t) {
        const c = ctx(), shut = io(seg(t, C, .46)); if (shut >= 1) return; const o = at(t), b = o.b, top = lerp(b.y, mid - 1, shut), bot = lerp(b.y + b.h, mid + 1, shut), r = RAD * clamp(o.u * 4);
        card(b.x, top, b.w, bot - top, r, 1 - shut); c.save(); rr(b.x, top, b.w, bot - top, r); c.clip();
        const u = head(t), gz = clamp(o.u); for (let i = 0; i <= 3; i++) { c.fillStyle = HAIR; c.globalAlpha = (i === 3 ? 1 : .6) * gz; c.fillRect(o.x0, lerp(o.yt, o.yb, i / 3), o.x1 - o.x0, 2); }
        c.beginPath(); for (let i = 0; i <= 90; i++) { const k = (u * i) / 90, X = lerp(o.x0, o.x1, k), Y = yAt(k, o); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.lineTo(lerp(o.x0, o.x1, u), o.yb); c.lineTo(o.x0, o.yb); c.closePath(); c.fillStyle = GC(t); c.globalAlpha = .14 * gz; c.fill(); c.globalAlpha = 1;
        const bp = 1 + Math.sin(Math.PI * seg(t, L - .02, .35)) * .04; c.save(); c.translate(o.x0, o.by); c.scale(bp, bp); figs(s(t >= L ? v1 : t <= A ? v0 : lerp(v0, v1, shape(u))), 0, 0, o.nz, SK.mix(INK, GOOD, E.out(seg(t, L, .3))), { left: true, wt: 680 }); c.restore();
        if (q.label) { c.globalAlpha = E.out(seg(t, A + .55, .4)); if (beside) { const w = wrap(q.label, CW - nw - nzC * .3, lz, 2, 520, -.02); w.lines.forEach((l, i) => put(l.join(' '), o.x1, o.by - (w.lines.length - 1 - i) * w.z * 1.2, w.z, SOFT, { wt: 520, align: 'right', ls: -.02 })); } else { const z = fit(q.label, CW, lz, 520); put(q.label, o.x0, o.by + z * 1.35, z, SOFT, { wt: 520 }); } c.globalAlpha = 1; }
        put(q.from_label, o.x0, o.yb + az * 1.4, az, SOFT, { wt: 500, a: gz }); put(q.to_label, o.x1, o.yb + az * 1.4, az, SK.mix(SOFT, INK, seg(t, L, .3)), { wt: 560, align: 'right', a: E.out(seg(t, L - .5, .5)) });
        c.restore();
      },
      over(t) { const c = ctx(), o = at(t), u = head(t), X = lerp(o.x0, o.x1, u), Y = yAt(u, o), z = 1 - io(seg(t, C - .05, .2)), r = pick(22, 18, 20) * lerp(1.5, 1, clamp(o.u)) * z * (t < A ? .85 + .3 * Math.max(0, Math.sin(t * Math.PI * 2)) ** 2 : 1 + .35 * Math.sin(Math.PI * seg(t, L - .02, .4))); if (r < 1) return; c.fillStyle = GC(t); c.globalAlpha = .22; c.beginPath(); c.arc(X, Y, r * 2.2, 0, 7); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); c.beginPath(); c.arc(X, Y, r * .42, 0, 7); c.fillStyle = PAN; c.fill(); },
      line(t) { const o = at(t), u = head(t), pts = Array.from({ length: N + 1 }, (_, i) => { const k = (u * i) / N; return [lerp(o.x0, o.x1, k), yAt(k, o)]; }); return { pts: mixL(pts, flat(R.x + PAD, mid, R.x + R.w - PAD, mid), io(seg(t, C, .5))), w: pick(15, 13, 15) * lerp(1.4, 1, clamp(o.u)), a: 1, col: GC(t) }; },
      sfx: () => [{ t: A + .06, fx: 'whoosh', db: -24, args: { sec: .6, f0: 1300, f1: 260 } }, { t: A + .2, fx: 'shimmer', db: -29, args: { sec: 2.2, f0: 220, f1: 1800 } }, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ t: A + .6 + i * .2, fx: 'tick', db: -27 + i * .6 }))],
    };
  };

  const kinds = { command, rows: rowsPiece, connect, number }, kind = kinds[D.piece] ? D.piece : 'command';
  let PX = null, LK = null;
  // ---- the ending: the logo, the name on the line, one line and the address
  const NL = -.045, nwid = (s, z) => wid(s, z, 700, NL);
  function lockup() {
    const im = D.logo && SK.IMG[D.logo], own = im && D.name_in_logo, mw = W * .84, name = String(D.name || ''), big = pick(250, 172, 200), cy = pick(-90, -100, -150);
    let lw = 0, lh = 0, gap = 0, s = big, nm = [name], stack = false;
    if (own) { const k = Math.min((W * .66) / im.width, pick(260, 240, 300) / im.height); lw = im.width * k; lh = im.height * k; } else {
      const ar = im ? Math.min(1.9, im.width / im.height) : 0; s = fit(name, mw, big, 700, NL); // a mark stands beside a short name and above a long one
      if (im) { let z = big; while (z > 20 && nwid(name, z) + z * 1.22 * ar + z * .26 > mw) z *= .97; stack = z < big * .52; s = stack ? fit(name, mw, big * .86, 700, NL) : z; }
      const ws = name.split(/\s+/); if (s < big * .56 && ws.length > 1) { let best = 1e9; for (let k = 1; k < ws.length; k++) { const p = [ws.slice(0, k).join(' '), ws.slice(k).join(' ')], m = Math.max(nwid(p[0], 100), nwid(p[1], 100)); if (m < best) { best = m; nm = p; } } s = fit(nm, mw, big * .8, 700, NL); stack = !!im; }
      if (im) { const h = stack ? pick(180, 180, 230) : s * 1.22, k = Math.min((h * 1.9) / im.width, h / im.height); lw = im.width * k; lh = im.height * k; gap = stack ? pick(26, 26, 40) : s * .26; }
    }
    const n = nm.length, nw = own ? lw : nwid(nm[n - 1], s), side = !own && im && !stack, tot = side ? lw + gap + nw : nw, nx = tot / 2 - nw, blockTop = stack ? lh + gap : 0;
    const base = own ? cy + lh / 2 : cy + s * .36 + blockTop * .5 + ((n - 1) * s * 1.02) / 2, ul = base + (own ? pick(46, 40, 48) : s * (/[gjpqy,Qруфцщ]/.test(nm[n - 1]) ? .31 : .24));
    return { im, own, nm, s, nw, nx, n, base, ul, side, lx: side ? -tot / 2 + lw / 2 : 0, ly: own ? cy : stack ? base - (n - 1) * s * 1.02 - s * .8 - gap - lh / 2 : base - s * .36, lw, lh };
  }
  const camera = SK.camera([[0, [0, 0, 1]], [END, [0, 0, 1]]]);
  SK.film({
    duration: END, camera, speedLines: false, handheld: false, fadeOut: 0,
    draw(t) {
      const c = ctx(); PX = PX || kinds[kind](); LK = LK || lockup();
      c.fillStyle = G0; c.fillRect(-W, -H, 2 * W, 2 * H);
      // the ground opens out from the line, as from a horizon
      const wipe = (t0, y, col) => { const u = io(seg(t, t0, .72)); if (u <= 0) return; c.fillStyle = col; c.fillRect(-W, lerp(y, -H, u), 2 * W, lerp(0, 2 * H, u)); };
      wipe(L - .12, PX.wipeY(), G1);
      { const go = io(seg(t, C + .34, .62)); if (t > C + .4) wipe(C + .42, lerp(PX.line(t).pts[N / 2][1] * 1.028, LK.ul, go), G2); }
      const head = (str, t0, t1, col) => { const r = wrap(str, W * (wide ? .9 : .88), HZ, pick(1, 1, 2), 650, -.035); r.lines.forEach((l, i) => type(l.join(' '), 0, HY + r.z * .36 + (i - (r.lines.length - 1) / 2) * r.z * 1.06, r.z, t0 + i * .1, t1 + i * .04, col)); };
      const push = 1 + .012 * io3(seg(t, 0, A)) + .016 * seg(t, L, C - L); // the piece, on a slow push
      if (!PX.full) head(D.before, -1.5, L - .55, I0); head(D.after, L + .12, C - .12, I1);
      c.save(); c.scale(push, push); PX.under(t); c.restore();
      if (PX.full && D.before && t < L) { // the first words stand small over the piece, and grow into the headline as the frame draws back
        const u = pull(t), out = seg(t, L - .5, .34) ** 3, r = wrap(D.before, W * .88, HZ, pick(1, 1, 2), 650, -.035), z0 = fit(D.before, -2 * MX, pick(76, 60, 72), 600, -.03), y0 = -H / 2 + pick(156, 150, 300);
        r.lines.forEach((l, i) => { const str = l.join(' '), pre = r.lines.slice(0, i).map((q) => q.join(' ') + ' ').join(''), z = lerp(z0, r.z, u), yF = HY + r.z * .36 + (i - (r.lines.length - 1) / 2) * r.z * 1.06; c.save(); c.beginPath(); c.rect(-W, yF - r.z * 1.1 - 2000 * (1 - clamp(u * 1.2 - .2)), 2 * W, r.z * 1.4 + 4000 * (1 - clamp(u * 1.2 - .2))); c.clip(); put(str, lerp(MX + wid(pre, z0, 600, -.03), -wid(str, r.z, 620, -.035) / 2, u), lerp(y0, yF, u) - out * r.z * 1.5, z, SK.mix(SK.mix(PAN, INK, .55), I0, clamp(u)), { wt: 620, ls: -.035 }); c.restore(); });
      }
      const st = PX.line(t), go = io(seg(t, C + .34, .62)), dot = D.mark === 'dot' && !LK.own, w2 = pick(20, 16, 18);
      let { pts, w, a, col } = st;
      if (t > C) {
        pts = mixL(st.pts, flat(LK.nx, LK.ul, LK.nx + LK.nw, LK.ul), go); w = lerp(st.w, w2, go); col = SK.mix(SK.mix(st.col, on(G1, SK.contrast(st.col, G1) >= 1.9 ? st.col : B.end, 1.9), seg(t, C + .3, .2)), A2, seg(t, C + .57, .04)); a = 1;
        if (dot) { const u = io(seg(t, Z + .3, .5)), v = seg(t, Z + .72, .5), dx = LK.nx + LK.nw + LK.s * .1, dy = LK.base - LK.s * .085 - Math.abs(Math.sin(v * Math.PI * 2)) * (1 - v) * LK.s * .14; pts = mixL(pts, flat(dx - .01, dy, dx, dy), u); w = lerp(w2, LK.s * .17, u); }
      }
      const p2 = lerp(push, 1, t > C ? go : 0); c.save(); c.scale(p2, p2);
      if (a > 0) { c.save(); c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); if (st.knob > 0 && t < C + .3) { c.beginPath(); c.arc(...pts[N], pick(19, 17, 18) * st.knob, 0, 7); c.fillStyle = col; c.fill(); } c.restore(); }
      if (PX.over && t < C + .1) PX.over(t); c.restore();
      if (t > Z - .5) { // the ending
        const K = LK; if (K.im) SK.alpha(E.out(seg(t, Z - .02, .4)), () => SK.logo(D.logo, K.lx, K.ly, { w: K.lw, h: K.lh }));
        if (!K.own) K.nm.forEach((l, i) => type(l, K.side ? K.nx : 0, K.base - (K.n - 1 - i) * K.s * 1.02, K.s, Z - .26 + i * .1, END + 1, I2, { left: K.side, wt: 700, ls: NL }));
        let y = K.ul + pick(126, 104, 128); const r = D.line ? wrap(D.line, W * .84, pick(72, 56, 68), pick(1, 2, 3), 520, -.025) : null;
        if (r) { r.lines.forEach((l, i) => type(l.join(' '), 0, y + i * r.z * 1.22, r.z, Z + .4 + i * .1, END + 1, I2, { wt: 520, ls: -.025 })); y += r.lines.length * r.z * 1.22 + pick(34, 30, 40); }
        if (D.url) { const z = fit(D.url, W * .8, pick(64, 54, 64), 650, -.02); type(D.url, 0, y + z * .3, z, Z + .7, END + 1, SK.contrast(A2, G2) >= 3 ? A2 : I2, { wt: 650, ls: -.02 }); }
      }
    },
    sound: {
      score() { // a soft pulse that waits, acts, lands; a closing chord under the name
        const ch = [['D2', 'A3+D4+F#4'], ['D2', 'A3+D4+E4'], ['B1', 'A3+B3+D4+F#4'], ['G1', 'G3+B3+D4+F#4'], ['A1', 'G3+A3+C#4+E4']], k = [], b = [], pad = [];
        ch.forEach(([r, v], i) => { const s = i * 4; pad.push(`${s} ${v} 4`); if (i >= 1 && i < 5) { b.push(`${s} ${r} .8`, `${s + 1.5} ${r} .4`); k.push(`${s + .5} ${v} .3`, `${s + 1.5} ${v} .3`); if (i < 4) { b.push(`${s + 2.5} ${r} .8`); k.push(`${s + 3} ${v} .5`); } } });
        pad.push('19 A3+D4+F#4+A4 5'); b.push('19 D2 4'); k.push('19 A3+D4+F#4+A4 3');
        const m = '0 D5 .3; 1 A5 .3; 2 D5 .3; 2.5 F#5 .3; 3.5 A5 .3; 4 D5 .3; 5 A5 .3; 6 E5 .3; 7 F#5 .3; 7.5 A5 .3; 8 B5 .3; 8.5 D6 .3; 9 F#5 .3; 9.5 B5 .3; 10 D6 .3; 10.5 E6 .3; 11 F#6 .3; 11.5 A6 .3; 12 F#6 .8; 13 D6 .3; 13.5 B5 .3; 14 D6 .6; 15 G5 .3; 15.5 A5 .3; 16 E6 .6; 17 C#6 .3; 18 E6 .4; 19 F#6 1; 20 A5 .5; 20.5 D6 .5; 21 F#6 2';
        return { bpm: 120, drum_gain: .42, events: [{ inst: 'pad_2_warm', vel: .3, notes: pad.join('; ') }, { inst: 'electric_piano_1', vel: .36, notes: k.join('; ') }, { inst: 'electric_bass_finger', vel: .56, notes: b.join('; ') }, { inst: 'marimba', vel: .34, notes: m },
          { type: 'drums', from: 8, bars: 1, kit: { kick: 'o...o...o...o...', shaker: 'o.o.o.o.o.o.o.o.' }, vel: .45 }, { type: 'drums', from: 12, bars: 1, kit: { kick: 'o...o...o...o...', clap: '....o.......o...', hat: '..o...o...o...o.' }, vel: .5 }, { type: 'drums', from: 16, bars: 1, kit: { kick: 'o...o...........', clap: '....o...........', hat: '..o.............' }, vel: .42 }] };
      },
      sfx() {
        PX = PX || kinds[kind](); const dot = D.mark === 'dot';
        return [...PX.sfx(), { t: L - .14, fx: 'whoosh', db: -22, args: { sec: .6, f0: 220, f1: 1500 } }, { t: L + .1, fx: 'chime', db: -27 }, { t: C, fx: 'whoosh', db: -24, args: { sec: .55, f0: 1500, f1: 260 } }, { t: C + .5, fx: 'swoosh_soft', db: -26 }, { t: Z, fx: 'pop', db: -25 }, { t: Z + (dot ? .74 : .4), fx: dot ? 'clink' : 'shimmer', db: dot ? -25 : -32 }];
      },
    },
  });
})();
