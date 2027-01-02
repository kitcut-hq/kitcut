/* cast/warrior.js -- SK.cast.warrior: the plain Clan warriors of "Warrior Cats" (first seen in the battle at
   Sunningrocks, the book's pages 4-5). Tigerclaw's own body and line (cast/tigerclaw.js: the rig of
   Graypaw's and Bluestar's files) worn in a plainer coat, and drawn smaller than him: he is the biggest cat.
   It borrows that file's drawing at draw time, so cast/tigerclaw.js must be in the cast (it is).
   Coats (o.coat):
     'grey'        ThunderClan: plain grey, lighter chest, green eyes (the one who calls to Tigerclaw)
     'cream'       ThunderClan: pale cream, amber eyes
     'blackginger' RiverClan: black with ginger patches on the chest, brows and tail, yellow eyes
     'silver'      RiverClan: a pale silver tabby, blue eyes
     'brown'       RiverClan: a plain brown tabby, amber eyes
     'dusk'        RiverClan: dark slate-blue with darker bars, yellow eyes
   SK.cast.warrior.pose(name, x, y, s, o): any of Tigerclaw's poses at (x, y), scale s -- 'sit' (front; origin
     between the front paws), 'stand' | 'walk' | 'leap' (side-on facing right, o.flip faces left; origin on the
     ground under the middle), 'flop', and 'head' / 'side' (a head alone, centred). Standing at s 1 a warrior is
     about 420 tall to the ear tips and 560 long with the tail; draw one at about .8 of Tigerclaw's scale.
   Options as Tigerclaw's: face (neutral fierce snarl cocky alarmed stern worried annoyed sad ...), talk (0..1:
     the mouth opens only with it; without it the mouth stays shut), earBack, crouch, puff, brace, lookBack,
     run, dist (ALWAYS give dist to a walking or running cat: the distance walked, in its own units), lx, ly,
     blink, tilt, up, lean.
   draw(x, y, o): sits the warrior on (x, y) at o.s. */
(function () {
  'use strict';
  const SK = window.SK;
  SK.cast = SK.cast || {};
  const COATS = {
    grey: { fur: '#7d838c', furLt: '#a2a8b0', shade: '#5a5f69', shadeDk: '#343841', cream: '#c6cbd2', stripe: '#6b717a', earIn: '#e2b4b4', eye: '#9fd05a', eyeDk: '#5d9428', nose: '#3a3d44', brow: '#4b5059' },
    cream: { fur: '#d6c096', furLt: '#ecdcb8', shade: '#b39a70', shadeDk: '#83704e', cream: '#f5ecd8', stripe: '#c4a97c', earIn: '#ecb8ae', eye: '#f0a830', eyeDk: '#b06a14', nose: '#c07a6a', brow: '#a3875c' },
    blackginger: { fur: '#302927', furLt: '#4c413c', shade: '#1d1816', shadeDk: '#0e0b0a', cream: '#d07a3c', stripe: '#c96a30', earIn: '#b88078', eye: '#ecc63a', eyeDk: '#a8861a', nose: '#1a1210', brow: '#cf7434' },
    silver: { fur: '#aab5be', furLt: '#cdd6dc', shade: '#7f8b96', shadeDk: '#56606a', cream: '#e9eef1', stripe: '#56626e', earIn: '#e6b8bc', eye: '#62b8e6', eyeDk: '#2a7ab8', nose: '#5a5058', brow: '#4c5762' },
    dusk: { fur: '#4d586b', furLt: '#6b778a', shade: '#38414f', shadeDk: '#1f252e', cream: '#9aa6b6', stripe: '#2c3440', earIn: '#c9a0a8', eye: '#e8d050', eyeDk: '#a08a20', nose: '#2a2f38', brow: '#262c36' },
    brown: { fur: '#8c6b4b', furLt: '#a98b69', shade: '#6a4e35', shadeDk: '#41301f', cream: '#dcc7a6', stripe: '#46311f', earIn: '#d9a294', eye: '#e4b432', eyeDk: '#a07418', nose: '#3a281c', brow: '#3c2a1a' },
  };
  function wear(coat, fn) {
    const T = SK.cast.tigerclaw; if (!T) return;
    const C = T.COL, keep = Object.assign({}, C);
    // a plain warrior wears Tigerclaw's body, not his manner: it moves as the body does by itself
    const M = T.sheet && T.sheet.manner, keepM = M && Object.assign({}, M);
    Object.assign(C, COATS[coat] || COATS.grey);
    if (M) Object.assign(M, SK.cast.body_cat.neutral);
    try { fn(T); } finally { Object.assign(C, keep); if (M) Object.assign(M, keepM); }
  }
  /* lie(o): a warrior resting (asleep or wounded) on a moss bed, curled loaf-wise on its side, head on its
     tucked front paws, eyes shut, breathing slowly; no wounds shown (folded in from the prophecy episode's
     copy). Origin on the ground under its middle, faces right (o.flip: left); about 400 long and 190 high at
     s 1. o: fur, shade, light (muzzle, chest, paws), stripe (tabby bars, or null), earIn, breath (speed, 1.5),
     seed (de-syncs the breathing), stir (0..1: an ear twitches, the head lifts a little). pose('lie', ..., {coat})
     takes the coat's colours for these. */
  const ink = (p, o) => SK.ink(p, o), wash = (p, c, o) => SK.wash(p, c, o);
  const flat = { dx: 0, dy: 0, tex: false };
  const tube = (pts, wd, col, seed) => { ink(pts, { w: wd + 10, seed, jit: .6, taper: false, dbl: false }); ink(pts, { w: wd, col, seed: seed + 1, jit: .6, taper: false, dbl: false }); };
  function lie(o = {}) {
    const { S, clamp } = SK, T = SK.T, sd = o.seed ?? 0, fur = o.fur ?? '#8a7a68', shade = o.shade ?? '#5e5244', light = o.light ?? '#e8dcc8';
    const br = Math.sin(T * (o.breath ?? 1.5) + sd), k = 1 + .035 * br, stir = clamp(o.stir ?? 0);
    const tail = S.path([['M', -150, -30], ['Q', -230, -6, -160, 10], ['Q', 0, 26, 120, 8]]);
    tube(tail, 30, fur, 4000 + sd);
    SK.at(0, 0, 0, [1, k], () => {
      const bd = S.path([['M', -190, -40], ['Q', -200, -150, -60, -160], ['Q', 90, -168, 150, -110], ['Q', 190, -60, 160, -4], ['L', -150, -2], ['Q', -196, -6, -190, -40]]);
      wash(bd, fur, { seed: 4010 + sd });
      wash(S.path([['M', -186, -70], ['Q', -170, -150, -60, -158], ['Q', 60, -164, 130, -126], ['Q', 40, -138, -60, -132], ['Q', -150, -124, -186, -70]]), shade, { seed: 4011 + sd, dx: 0, dy: 0, alpha: .9 });
      if (o.stripe) for (let i = 0; i < 5; i++) ink(S.line(-140 + i * 55, -150 + Math.abs(i - 2) * 4, -128 + i * 55, -100, 3), { w: 7, col: o.stripe, seed: 4020 + i + sd, dbl: false });
      ink(S.path([['M', -150, -20], ['Q', -150, -110, -70, -100], ['Q', -20, -80, -40, -10]]), { w: 4.6, seed: 4030 + sd, dbl: false });
      ink(bd, { w: 5.5, seed: 4031 + sd });
    });
    for (const [x, i] of [[150, 0], [196, 1]]) { wash(S.ellC(x, -14, 26, 15), light, flat); ink(S.ell(x, -14, 26, 15), { w: 4.2, seed: 4040 + i + sd, dbl: false }); }
    SK.at(176, -82 - stir * 10 + br * 1.5, -.08 + stir * .05, .9, () => {
      for (const s of [-1, 1]) {
        const tw = s > 0 ? Math.max(0, Math.sin(T * 9 + sd)) * stir * .3 : 0;
        SK.at(s * 46, -46, s * .22 + tw, 1, () => {
          const e = S.poly([[s * 30, 12], [s * 4, -58], [-s * 26, 4]], true);
          wash(e, fur, flat); wash(S.poly([[s * 18, 6], [s * 4, -38], [-s * 14, 2]], true), o.earIn ?? '#e8b8b0', flat); ink(e, { w: 4.6, seed: 4050 + s + sd });
        });
      }
      const hd = S.path([['M', -80, 0], ['Q', -84, -64, 0, -66], ['Q', 84, -64, 80, 0], ['Q', 92, 18, 80, 30], ['Q', 50, 62, 0, 62], ['Q', -50, 62, -80, 30], ['Q', -92, 18, -80, 0]]);
      wash(hd, fur, { seed: 4060 + sd, dx: 0, dy: 0 });
      wash(S.path([['M', -50, -64], ['Q', 0, -78, 50, -64], ['Q', 24, -48, 0, -44], ['Q', -24, -48, -50, -64]]), shade, { seed: 4061 + sd, dx: 0, dy: 0, tex: false, alpha: .8 });
      const mz = S.path([['M', -34, 18], ['Q', 0, 4, 34, 18], ['Q', 40, 46, 0, 54], ['Q', -40, 46, -34, 18]]);
      wash(mz, light, { seed: 4062 + sd, dx: 0, dy: 0 });
      ink(hd, { w: 5, seed: 4063 + sd });
      for (const s of [-1, 1]) ink(S.arc(s * 32, -2, 17, Math.PI * .1, Math.PI * .9, 7), { w: 4.6, seed: 4064 + s + sd, dbl: false });
      const nose = S.poly([[-8, 14], [8, 14], [0, 23]], true); wash(nose, o.nose ?? '#c8807a', flat); ink(nose, { w: 3, seed: 4066 + sd, dbl: false });
      ink(S.arc(-6, 28, 6, .3, Math.PI - .3), { w: 3, seed: 4067 + sd, dbl: false }); ink(S.arc(6, 28, 6, .3, Math.PI - .3), { w: 3, seed: 4068 + sd, dbl: false });
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) ink(S.line(s * 40, 24 + i * 8, s * 100, 18 + i * 16, 2), { w: 2, seed: 4069 + i + s * 3 + sd, dbl: false, alpha: .6 });
    });
  }
  function pose(name, x, y, s, o = {}) {
    if (name === 'lie') {
      const c = COATS[o.coat] || null;
      const oo = c ? Object.assign({ fur: c.fur, shade: c.shade, light: c.cream, earIn: c.earIn, nose: c.nose }, o) : o;
      SK.at(x, y, 0, [s * (o.flip ? -1 : 1), s], () => lie(oo));
      return;
    }
    const oo = Object.assign({}, o, { talk: typeof o.talk === 'number' ? o.talk : 0 });
    // Tigerclaw's own scars (the two healed scratches on his nose) are his alone: a warrior wearing his body has a clean face
    SK.CLEAN_FACE = true;
    try { wear(o.coat, (T) => SK.at(x, y, 0, s, () => T[name](oo))); } finally { SK.CLEAN_FACE = false; }
  }
  SK.cast.warrior = {
    about: "the plain Clan warriors: Tigerclaw's body and line in a plainer coat (grey, cream: ThunderClan; blackginger, silver, brown: RiverClan), drawn at about .8 of his scale; every pose of his file through pose(name, x, y, s, o), and pose('lie', ...) resting asleep on a moss bed, eyes shut, breathing",
    COATS, pose, lie,
    draw(x, y, o = {}) { pose('sit', x, y, o.s ?? 1, o); },
  };
})();
