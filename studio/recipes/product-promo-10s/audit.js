/* The recipe's check: the spacing check (RK.audit), the whole-film check and what they write on the stills.
   Loaded only by the check's own manifest (recipes.audit_manifest), after craft.js, whose hooks record what
   the kit draws. A film never loads it, and Claude never needs to read it. */
(function () {
  'use strict';
  const RK = window.RK, { AUD, TL, W, H, PI, ctx, frameBox } = RK.__k;
  const inPoly = (x, y, P) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) k = !k; } return k; };
  const rectDist = (r, x, y) => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h));
  RK.audit = function () {
    const out = [], X0 = -W / 2, X1 = W / 2, Y0 = -H / 2, Y1 = H / 2, M = RK.SAFE.side;
    const items = AUD.items.filter((i) => i.settled), shapes = items.filter((i) => i.kind === 'shape' && i.w < W * 2 && i.h < H * 2);
    for (const s of shapes) { // edges
      if (s.w >= W * .98 && s.h >= H * .98) continue; // a field, not a thing
      const near = (d, size) => d > -size / 8 && d < M; // d: how far inside the edge (negative: past it)
      const sides = [['left', s.x - X0, s.w], ['right', X1 - (s.x + s.w), s.w], ['top', s.y - Y0, s.h], ['bottom', Y1 - (s.y + s.h), s.h]];
      for (const [side, d, size] of sides) if (!(side === 'left' || side === 'right' ? s.w >= W * .98 : s.h >= H * .98) && near(d, size)) out.push({ box: s, msg: `${s.label} is ${d >= 0 ? Math.round(d) + ' px from' : Math.round(-d) + ' px past'} the ${side} edge: keep it ${M} px in, or run it off by ${Math.round(size / 8)} px or more` });
    }
    const words = items.filter((i) => i.kind === 'text' || i.kind === 'button' || i.kind === 'logo');
    for (const w of words) {
      const b = RK.box;
      if (w.kind !== 'logo' && (w.x < b.x0 - 2 || w.x + w.w > b.x1 + 2 || w.y < b.y0 - 2 || w.y + w.h > b.y1 + 2)) out.push({ box: w, msg: `"${w.label}" is outside the safe area` });
      const gap = Math.max(40, .4 * (w.size || 100));
      for (const s of shapes) {
        if ((s.w >= W * .98 && s.h >= H * .98) || s.mayTouch) continue;
        const corners = [[w.x, w.y], [w.x + w.w, w.y], [w.x, w.y + w.h], [w.x + w.w, w.y + w.h]], inside = corners.filter(([x, y]) => inPoly(x, y, s.pts)).length;
        const pad = .3 * (w.size || 60), on = inside === 4 && [[w.x - pad, w.y - pad * .6], [w.x + w.w + pad, w.y - pad * .6], [w.x - pad, w.y + w.h + pad * .6], [w.x + w.w + pad, w.y + w.h + pad * .6]].every(([x, y]) => inPoly(x, y, s.pts));
        if (on) continue; // the words sit on the shape, with room round them
        let d = Math.min(...s.pts.map(([x, y]) => rectDist(w, x, y)));
        if (inside || s.pts.some(([x, y]) => rectDist(w, x, y) === 0)) d = 0;
        if (inside === 4) { out.push({ box: w, msg: `"${w.label}" sits on ${s.label} without room round it (${Math.round(pad)} px each side)` }); continue; }
        if (d < gap) out.push({ box: w, msg: `"${w.label}" ${d === 0 ? 'overlaps' : 'is ' + Math.round(d) + ' px from'} ${s.label}: keep ${Math.round(gap)} px apart, or put the words on it` });
      }
    }
    const texts = items.filter((i) => i.kind === 'text');
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j], gap = .25 * Math.max(a.size, b.size), dx = Math.max(a.x - b.x - b.w, b.x - a.x - a.w, 0), dy = Math.max(a.y - b.y - b.h, b.y - a.y - a.h, 0);
      if (Math.hypot(dx, dy) < gap) out.push({ box: b, msg: `"${a.label}" and "${b.label}" are too close: keep ${Math.round(gap)} px apart` });
    }
    for (const sh of shapes) { // a curve drawn with too few points shows its cuts: a corner turning a little at a time over long sides
      const q = sh.pts || []; if (q.length < 6) continue; let cuts = 0;
      for (let i = 0; i < q.length; i++) { const p = q[(i - 1 + q.length) % q.length], m = q[i], nx = q[(i + 1) % q.length];
        const l1 = Math.hypot(m[0] - p[0], m[1] - p[1]), l2 = Math.hypot(nx[0] - m[0], nx[1] - m[1]); if (l1 < 14 || l2 < 14) continue;
        const turn = Math.abs(Math.atan2((m[0] - p[0]) * (nx[1] - m[1]) - (m[1] - p[1]) * (nx[0] - m[0]), (m[0] - p[0]) * (nx[0] - m[0]) + (m[1] - p[1]) * (nx[1] - m[1]))) * 180 / PI;
        if (turn > 6 && turn < 50) cuts++; }
      if (cuts >= 2) out.push({ box: sh, msg: `${sh.label}'s curves show their cuts (${cuts} corners): draw it with RK.rr / RK.circle, or put its curve's points about 4 px apart` });
    }
    for (const b of items.filter((i) => i.kind === 'button')) if (b.w < RK.box.w * .68 || b.h < 150) out.push({ box: b, msg: `the "${b.label}" button is small (${Math.round(b.w)} x ${Math.round(b.h)} px): make it at least ${Math.round(RK.box.w * .7)} px wide and 150 px tall` });
    return out;
  };
  /* ---------------------------------------------------------------- the whole-film check
     Three rules only show across time. Before the stills, the film is drawn at twenty frames a second (and the
     canvas put back as it was), and what breaks them is written on every still:
     - words stay readable: every line, once settled, stays for RK.readFor(words) before it leaves or changes,
       unless it holds to the end;
     - a product in a photo never rests cut by the frame's edge (crossing it as it moves is fine);
     - nothing appears from nothing: a patch of flat colour that shows up small, inside the frame, with no
       colour like it beside it a moment before, popped in from nowhere. Words, buttons, the logo and marks
       arrive in their own ways and are left out; a cut drawn with the kit's tools is not checked. */
  function wholeFilm(draw, dur) {
    const c = ctx(), cv = c.canvas, snap = document.createElement('canvas'); snap.width = cv.width; snap.height = cv.height;
    snap.getContext('2d').drawImage(cv, 0, 0);
    const sw = 54, sh = 96, sm = document.createElement('canvas'); sm.width = sw; sm.height = sh;
    const g = sm.getContext('2d', { willReadFrequently: true });
    const dt = .05, n = Math.floor(dur / dt + 1e-6), open = new Map(), issues = [], pops = [], rest = new Map(), cutAt = new Set();
    // photos are drawn as one flat stand-in colour while the pass runs: a photo sliding, folding or opening is
    // never taken for a shape popping up, and a shape drawn over a photo is still seen
    const img = SK.image; TL.running = true;
    SK.image = function (name, x, y, w, h, o2) { if (name === 'logo' || name === 'logo_dark') return img.apply(this, arguments); const g2 = ctx(); g2.save(); g2.fillStyle = TL.SENT; g2.fillRect(x - w / 2, y - h / 2, w, h); g2.restore(); };
    const toS = (b, pad) => ({ x0: Math.floor((b.x + W / 2) * sw / W) - pad, y0: Math.floor((b.y + H / 2) * sh / H) - pad, x1: Math.ceil((b.x + b.w + W / 2) * sw / W) + pad, y1: Math.ceil((b.y + b.h + H / 2) * sh / H) + pad });
    const close = (key, r, ends) => { if (ends) return; const len = (r.last - r.first + 1) * dt, need = RK.readFor(r.words);
      if (len < need - 1e-6) issues.push({ t: r.first * dt, box: r.box, msg: `"${key.slice(0, 24)}" can be read for ${len.toFixed(1)} s (${(r.first * dt).toFixed(1)}-${((r.last + 1) * dt).toFixed(1)} s): hold it ${need.toFixed(1)} s before it leaves or changes` }); };
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const t = +(i * dt).toFixed(3);
      AUD.items = []; AUD.all = []; AUD.cut = false;
      c.save(); draw(t); c.restore();
      const seen = new Set();
      for (const it of AUD.items) if ((it.kind === 'text' || it.kind === 'button') && it.readable && it.full) {
        seen.add(it.full); const r = open.get(it.full);
        if (r && r.last === i - 1) r.last = i; else { if (r) close(it.full, r, false); open.set(it.full, { first: i, last: i, words: it.words || 1, box: it }); }
      }
      for (const [key, r] of open) if (!seen.has(key) && r.last === i - 1) { close(key, r, false); open.delete(key); }
      for (const p of AUD.all.filter((it) => it.kind === 'photo')) { // a product cut by the frame's edge while it rests (not as it moves past)
        const past = [['left', -W / 2 - p.x], ['right', p.x + p.w - W / 2], ['top', -H / 2 - p.y], ['bottom', p.y + p.h - H / 2]].filter(([, dd]) => dd > .02 * Math.max(p.w, p.h));
        const was = rest.get(p.label), still = was && Math.abs(was.x - p.x) < 4 && Math.abs(was.y - p.y) < 4 && Math.abs(was.w - p.w) < 4;
        const since = still ? was.since : i; rest.set(p.label, { x: p.x, y: p.y, w: p.w, since });
        if (past.length && i - since >= 6 && !cutAt.has(p.label)) { cutAt.add(p.label);
          issues.push({ t: since * dt, box: p, msg: `the product in ${p.label} rests cut by the ${past.map((q) => q[0]).join(' and ')} edge of the frame (from ${(since * dt).toFixed(1)} s): keep it whole inside the frame` }); }
      }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, sw, sh); g.drawImage(cv, 0, 0, sw, sh);
      const cur = g.getImageData(0, 0, sw, sh).data;
      if (prev && !AUD.cut && t > .15) {
        const skip = new Uint8Array(sw * sh);
        for (const it of AUD.all) if (it.kind !== 'shape' && it.kind !== 'photo') { const b = toS(it, 2); for (let y = Math.max(0, b.y0); y < Math.min(sh, b.y1); y++) for (let x = Math.max(0, b.x0); x < Math.min(sw, b.x1); x++) skip[y * sw + x] = 1; }
        const d = (A, a, B, b) => Math.hypot(A[a] - B[b], A[a + 1] - B[b + 1], A[a + 2] - B[b + 2]);
        const cand = new Uint8Array(sw * sh);
        for (let y = 1; y < sh - 1; y++) for (let x = 1; x < sw - 1; x++) { const p = y * sw + x, q = p * 4;
          if (skip[p] || d(cur, q, prev, q) < 48 || Math.hypot(cur[q] - 255, cur[q + 1], cur[q + 2] - 255) < 90) continue;
          if ([-1, 1, -sw, sw].every((o2) => d(cur, q, cur, (p + o2) * 4) < 12)) cand[p] = 1; }
        const seenP = new Uint8Array(sw * sh);
        for (let p0 = 0; p0 < sw * sh; p0++) { if (!cand[p0] || seenP[p0]) continue;
          const comp = [p0]; seenP[p0] = 1;
          for (let k = 0; k < comp.length; k++) { const p = comp[k]; for (const o2 of [-1, 1, -sw, sw]) { const q2 = p + o2; if (q2 >= 0 && q2 < sw * sh && cand[q2] && !seenP[q2]) { seenP[q2] = 1; comp.push(q2); } } }
          if (comp.length < 3 || comp.length > sw * sh * .012) continue; // small at birth: a pop, not a ground arriving
          const xs = comp.map((p) => p % sw), ys = comp.map((p) => Math.floor(p / sw)), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
          if (x0 <= 1 || y0 <= 1 || x1 >= sw - 2 || y1 >= sh - 2) continue; // in across the frame's edge
          const col = [0, 1, 2].map((ch) => comp.reduce((s, p) => s + cur[p * 4 + ch], 0) / comp.length), r = Math.max(3, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          let src = false;
          for (let y = Math.max(0, y0 - r); y <= Math.min(sh - 1, y1 + r) && !src; y++) for (let x = Math.max(0, x0 - r); x <= Math.min(sw - 1, x1 + r); x++) { const q = (y * sw + x) * 4; if (Math.hypot(prev[q] - col[0], prev[q + 1] - col[1], prev[q + 2] - col[2]) < 36) { src = true; break; } }
          if (src) continue;
          const box = { x: x0 * W / sw - W / 2, y: y0 * H / sh - H / 2, w: (x1 - x0 + 1) * W / sw, h: (y1 - y0 + 1) * H / sh }, cx = box.x + box.w / 2, cy = box.y + box.h / 2;
          if (pops.some((q) => Math.abs(q.t - t) < .6 && Math.hypot(q.cx - cx, q.cy - cy) < 160)) continue;
          const hex = '#' + col.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
          pops.push({ t, cx, cy });
          issues.push({ t, box, msg: `at ${t.toFixed(1)} s a ${hex} shape pops up at (${Math.round(cx)}, ${Math.round(cy)}) from nothing: let it come out of something on screen, or in across the frame's edge` });
        }
      }
      prev = cur;
    }
    for (const [key, r] of open) close(key, r, r.last === n);
    SK.image = img; TL.running = false;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'copy'; c.drawImage(snap, 0, 0); c.restore();
    TL.issues = issues.sort((a, b) => a.t - b.t); TL.done = true;
  }
  /** the whole-film check's findings (run it with the audit on): [{t, box, msg}] */
  RK.timeline = () => TL.issues.slice();

  RK.__check = {
    // before the first frame: play the whole film once
    before(draw, o) { if (!TL.done) { wholeFilm(draw, o.duration || 10); AUD.items = []; AUD.all = []; AUD.cut = false; } },
    // after each frame: what breaks a rule, drawn on the still
    after(t) {
      const c = ctx();
      const bad = AUD.cut ? [] : RK.audit();
      // the whole-film findings: each on the stills within a second of it, and the times of the rest on every still
      const near = TL.issues.filter((i) => Math.abs(i.t - t) <= 1), far = TL.issues.filter((i) => Math.abs(i.t - t) > 1);
      const across = near.slice(0, 4).map((i) => ({ box: Math.abs(i.t - t) <= .35 ? i.box : null, msg: 'across the film: ' + i.msg }));
      if (far.length) across.push({ box: null, msg: `across the film: ${far.length} more at ${[...new Set(far.map((i) => i.t.toFixed(1)))].slice(0, 8).join(', ')} s: check stills at those times` });
      if (!AUD.cut && t >= .45 && t <= 1.2 && !AUD.items.some((i) => i.kind === 'text')) bad.push({ box: { x: -W / 2 + 6, y: -H / 2 + 6, w: W - 12, h: H - 12 }, msg: `no words on screen at ${t.toFixed(1)} s: the hook's first words are readable by 0.4 s` });
      c.save(); c.setTransform(AUD.base.inverse());
      c.lineWidth = 6; c.strokeStyle = '#ff1f3d'; c.fillStyle = '#ff1f3d'; c.font = '700 46px sans-serif'; c.textBaseline = 'top';
      [...bad, ...across].forEach((b) => { if (b.box) c.strokeRect(b.box.x, b.box.y, b.box.w, b.box.h); });
      const lines = [...(AUD.cut ? ['(mid-cut: not checked)'] : bad.length ? bad.map((b, i) => `${i + 1}. ${b.msg}`) : ['spacing: all clear']), ...across.map((b) => b.msg)];
      c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(-W / 2, -H / 2, W, 24 + lines.length * 112);
      c.fillStyle = bad.length || across.length ? '#ff1f3d' : '#118844';
      lines.forEach((l, i) => { const words = l.split(' '); let ln = '', y = -H / 2 + 14 + i * 112; const rows = []; for (const w of words) { if (c.measureText(ln + w).width > W - 40) { rows.push(ln); ln = ''; } ln += w + ' '; } rows.push(ln); rows.slice(0, 2).forEach((r, k) => c.fillText(r, -W / 2 + 20, y + k * 52)); });
      c.restore();
    },
  };
})();
