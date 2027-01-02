/* cast/rusty.js -- Rusty, the hero of "Warrior Cats" (Warriors: The Prophecies Begin): a young slim
   ginger tabby house cat, drawn after the graphic novel's panels in the series' crayon style.
   Bright orange fur, a deep burgundy-red shade over his back, his far side and the backs of his
   legs, a cream muzzle, chin and chest bib, a dark red swirl of stripes on his forehead, spiky
   tufted cheeks, tall ears pink inside with dark tufted tips, big green eyes with black slit pupils,
   a blue collar with a dark buckle and a little gold bell. A real cat: four legs, never upright.

   Poses, each around its own origin (place with SK.at(x, y, rot, scale, () => R.sit(o))):
     R.sit(o)    sitting, facing us (origin: on the floor between his front paws; ~430 tall)
     R.stand(o)  standing on four legs in side view, facing right (origin: on the floor under his
                 middle; ~330 tall, ~470 long). o.flip faces him left.
     R.walk(o)   the same, walking: o.phase (0..1, one stride; default from the clock at o.pace
                 strides a second, 1.6)
     ALWAYS pass o.dist when the cat travels: the distance it has walked so far, in its own units
     (world distance / its scale). The stride follows it, so every paw on the ground stays planted; with
     no dist the legs run on a clock and the cat skates over the ground. o.run 0..1 with dist is a gallop.
     R.head(o)   the front head alone (origin: the face's middle; ~260 wide with the cheek tufts)
     R.side(o)   the profile head alone (origin: the eye; facing right)
   o (the face, for every pose):
     face   'neutral' | 'happy' | 'bored' | 'bliss' | 'annoyed' | 'worried' | 'alarmed'
     lx, ly (-1..1) where the pupils look; up (0..1, sit: the head lifted to look up at someone)
     talk   0..1 how open the mouth is; left out, his own voice opens it (SK.talk('rusty'))
     blink  false to keep the eyes open; left out, he blinks on his own clock
     tilt   the head's tilt (radians); earBack (0..1) the ears flatten back
     tongue (0..1, front head) the tongue stuck out over the chin: 'bleh', disgust
     perch  (sit) on a rail or a post: the tail hangs down over the edge
     lean   (sit, 0..1) leaning forward and down toward someone below
     wave   (sit, 0..1) the viewer's-right front paw up beside the face, waving
     lookBack (walk) the head turned back over the shoulder
     lick / chin (sit) a paw up at the mouth, a little tongue licking it / resting at the chin; face 'puzzled' (one brow up)
     run    (walk, 0..1) a bounding gallop, ears back, tail streaming; brace (0..1) skidding, front legs forward, claws out
     flop(o) flat on his back, legs up and kicking (o.kicking 0..1; o.thrust 0..1 one hard kick, all
             four legs shoved straight up), the head on its side
     crouch (stand/walk, 0..1) low and stalking: legs bent, paws on the ground, tail low behind
     puff   (0..1) frightened: the fur standing out along the body, the tail bristling
   R.bell(o)   the close-up of his collar and gold bell: his throat and chest fill the frame, the bell swings
               (o.swing radians, o.bob the chest's rise and fall); origin the bell's ring (episode 2)
   R.draw(x, y, o) sits him on (x, y) at scale o.s: the library's picture of him. */
(function () {
  'use strict';
  const SK = window.SK;
  SK.cast = SK.cast || {};
  // the body is cast/body_cat.js: here, this cat's sheet and the pieces that are its own
  SK.cast.rusty = SK.cast.body_cat.make({
    name: 'rusty',
    about: 'Rusty, the hero: a young slim ginger tabby tom (orange, burgundy shading on his back, cream muzzle and bib, forehead swirl, tufted cheeks and ear tips, green slit eyes, blue collar with a gold bell); sit (front, can look up), stand and walk (side, flip for left), head/side, bell (the collar-and-bell close-up); faces neutral, happy, bored, bliss, annoyed, worried, alarmed; his mouth follows his own voice',
    tail: [26, 15, 4],
    headSide: 1.22,
    clawsIn: true,
    collar: 'bell',
    bibCol: 'cream',
    shag: 0,
    ruff: true,
    headSit: 1.14,
    brow: 'line',
    muzzleCol: 'cream',
    eyeSeed: 7,
    earInner: 'earIn',
    earFluff: 'fine',
    earTuft: 'shadeDk',
    skull: [[0, -86], [40, -84], [72, -72], [92, -50], [101, -24], [128, -16], [106, -2], [134, 12], [108, 22], [128, 38], [100, 42], [110, 58], [82, 58], [62, 74], [32, 84], [0, 88]],
    manner: { stride: 0.92, bounce: 1.25, tailSway: 1.3, tailSpeed: 1.3, headLow: -0.15, blinkEvery: 0.85, feel: 1.15, speak: 1.1 },
    leap: [.5, 'fierce'],
    wet: { fur: '#8a3f1e', furLt: '#9a4a24', shade: '#5a1f20', cream: '#b9a48c' },
    browSide: 4,
    col: {
      fur: '#ec7a33', furLt: '#f39a52', shade: '#9a3b36', shadeDk: '#7a2b2c', cream: '#f8e6cb',
      stripe: '#8f2f2b', earIn: '#f2a3a0', eye: '#84c94a', eyeDk: '#4f9a2c', nose: '#c4706d',
      mouth: '#5a1f22', tongue: '#ee8a93', collar: '#3f72b5', buckle: '#3b3f4a', bell: '#f1c24b',
      blush: '#f4a088',
    },
    own(K) {
      const { S, clamp, TAU, NAME, COL, sheet, M, ink, wash, flat, shape, tube, furTuft, pawC, blinking, mouthOpen, skull, ears, eyes, muzzle, head, side, collar, sit, bez, bushy, STRIDE, GAIT, body4, leap, flop, stand, walk, backHead, back, BACKPATCH, mane, bibSit, tailMarks, charmSide, flankMarks, chestMarks, faceOf, backHeadMarks, wetDo, shine, charmFront, backPatch, sideMarks } = K;
      /* ------------------------------------------------------------------ the bell close-up (episode 2's first shot)
         R.bell(o): his throat and chest filling a 16:9 frame, the blue collar curving across under his chin and the
         gold bell hanging from its ring, swinging. Origin: the ring; it covers x -1200..1200, y -800..800, so it
         fills a 1920 x 1080 frame at scale 1 with the ring a little above the frame's middle.
         o.swing (radians) the bell's swing about its ring; o.bob (units) the chest rising and falling as he walks */
      function bell(o = {}) {
        const sw = o.swing ?? 0;
        SK.at(0, o.bob ?? 0, 0, 1, () => {
          wash(S.poly([[-1200, -800], [1200, -800], [1200, 800], [-1200, 800]], true), COL.fur, { seed: 4000, dx: 0, dy: 0 });
          wash(S.path([['M', -1200, -800], ['L', -640, -800], ['Q', -520, -260, -720, 800], ['L', -1200, 800], ['Z']]), COL.shade, { seed: 4001, dx: 0, dy: 0, alpha: .75 });
          wash(S.path([['M', 1200, -800], ['L', 840, -800], ['Q', 730, -260, 920, 800], ['L', 1200, 800], ['Z']]), COL.shade, { seed: 4002, dx: 0, dy: 0, alpha: .45 });
          wash(S.ellC(60, -520, 380, 150), COL.furLt, { seed: 4003, dx: 0, dy: 0, tex: false, alpha: .5 });
          for (let k = 0; k < 16; k++) { const x = -720 + k * 96 + Math.sin(k * 2.1) * 30, y = -560 + Math.sin(k * 1.3) * 110; ink(S.line(x, y, x + 16, y + 80, 6), { w: 5, col: COL.stripe, seed: 4010 + k, dbl: false, alpha: .5 }); }
          // the cream ruff below the collar, spiky along its top
          const ruff = [[-1200, 800], [-1200, 200]];
          for (let i = 0; i <= 24; i++) { const x = -1200 + i * 100; ruff.push([x, (i % 2 ? 200 : 110) + Math.sin(i * 1.9) * 16 - Math.pow(Math.abs(x) / 1200, 2) * 120]); }
          ruff.push([1200, 800]);
          wash(ruff, COL.cream, { seed: 4020, dx: 0, dy: 0 }); ink(ruff.slice(1, -1), { w: 5, seed: 4021, dbl: false });
          for (let k = 0; k < 14; k++) { const x = -700 + k * 108, y = 380 + Math.sin(k * 1.7) * 90; ink(S.line(x, y, x + 12, y + 70, 4), { w: 4, col: '#d9b894', seed: 4030 + k, dbl: false }); }
          // the collar: a broad blue band dipping under his chin, stitched, the buckle off to one side
          const cy = (x) => -60 - Math.pow(Math.abs(x) / 1200, 2) * 170, top = [], bot = [];
          for (let i = 0; i <= 24; i++) { const x = -1200 + i * 100; top.push([x, cy(x) - 62]); bot.push([x, cy(x) + 58]); }
          const band = top.concat(bot.slice().reverse());
          wash(band, COL.collar, { seed: 4040, dx: 0, dy: 0 });
          wash(top.concat(top.slice().reverse().map(([x, y]) => [x, y + 26])), '#5b8fd0', { seed: 4041, dx: 0, dy: 0, tex: false, alpha: .7 });
          SK.dashes(top.map(([x, y]) => [x, y + 16]).flatMap((p, i, a) => i ? S.line(a[i - 1][0], a[i - 1][1], p[0], p[1]).slice(1) : [p]), { on: 3, off: 3, w: 4, col: '#a9c8ee' });
          SK.dashes(bot.map(([x, y]) => [x, y - 16]).flatMap((p, i, a) => i ? S.line(a[i - 1][0], a[i - 1][1], p[0], p[1]).slice(1) : [p]), { on: 3, off: 3, w: 4, col: '#a9c8ee' });
          ink(top, { w: 6, seed: 4042 }); ink(bot, { w: 6, seed: 4043 });
          SK.at(-640, cy(-640), .22, 1, () => { // the buckle
            const bk = S.rrect(-58, -84, 116, 168, 16); wash(bk, COL.buckle, { seed: 4044, dx: 0, dy: 0 }); ink(bk, { w: 6, seed: 4045 });
            ink(S.rrect(-34, -58, 68, 116, 10), { w: 5, col: '#8d93a0', seed: 4046, dbl: false }); ink(S.line(-34, 0, 40, 0), { w: 8, col: '#c9ccd4', seed: 4047, dbl: false });
          });
          // the ring, and the bell hanging from it, swinging
          ink(S.ell(0, 22, 22, 28), { w: 15, seed: 4048, dbl: false }); ink(S.ell(0, 22, 22, 28), { w: 8, col: '#c99a2e', seed: 4049, dbl: false });
          SK.at(0, 46, sw, 1, () => {
            wash(S.ellC(34, 176, 142, 136), COL.shadeDk, { seed: 4050, dx: 0, dy: 0, tex: false, alpha: .35 }); // its shadow on the ruff
            const b = S.ellC(0, 146, 140, 140);
            wash(b, COL.bell, { seed: 4051, dx: 0, dy: 0 });
            wash(S.ellC(22, 172, 112, 106), '#d6a232', { seed: 4052, dx: 0, dy: 0, alpha: .7 });
            wash(S.ellC(-46, 92, 56, 36, -.5), '#fbe39a', { seed: 4053, dx: 0, dy: 0, tex: false, alpha: .9 });
            ink(S.arc(0, 112, 136, Math.PI * .08, Math.PI * .92, 70), { w: 7, col: '#8a6418', seed: 4054, dbl: false }); // the seam round its middle
            wash(S.ellC(0, 214, 20, 20), '#3a2a10', { dx: 0, dy: 0, tex: false }); ink(S.line(0, 222, 0, 284), { w: 14, col: '#3a2a10', seed: 4055, dbl: false, taper: false }); // the slot
            ink(S.ell(0, 146, 140, 140), { w: 7, seed: 4056 });
            const ctx = SK.ctx(); ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.arc(-62, 80, 13, 0, TAU); ctx.fill();
          });
        });
      }
      function backMarks(w) { for (let k = 0; k < 5; k++) ink(w(S.path([['M', -150 + k * 52, -238], ['Q', -138 + k * 52, -214, -150 + k * 52, -192]])), { w: 5, col: COL.stripe, seed: 324 + k, dbl: false }); } // the stripes over the back
      function sitTailMarks() { for (let k = 0; k < 4; k++) { const tx = 120 - k * 46, ty = 10 + Math.sin(k) * 4; ink(S.line(tx, ty - 18, tx - 8, ty + 16, 3), { w: 6, col: COL.stripe, seed: 202 + k, dbl: false }); } } // the stripes round the tail
      function bridgeMarks() { wash(S.poly([[-7, -30], [7, -30], [6, 6], [-6, 6]], true), COL.fur, { seed: 51, dx: 0, dy: 0, tex: false }); } // the orange running down between his eyes to his nose
      // the book's shading: burgundy strokes at the temples and along the outer cheeks, not patches
      function cheekMarks() {
        for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) {
          const x0 = sd * (86 - k * 3), y0 = -44 + k * 16;
          ink(S.line(x0, y0, x0 - sd * 22, y0 + 12, sd * -3), { w: 4.4, col: COL.shade, seed: 41 + k + sd * 5, dbl: false, alpha: sd < 0 ? .85 : .6 });
        }
      }
      function crownMarks() {
        // a lighter glow on the brow, where the moon catches him
        wash(S.ellC(0, -50, 46, 22), COL.furLt, { seed: 49, dx: 0, dy: 0, tex: false, alpha: .6 });
        // the forehead swirl: the tabby "M" curling up from between his eyes
        for (const [pts, s] of [
          [S.path([['M', 0, -36], ['Q', -4, -62, 6, -74]]), 70],
          [S.path([['M', -16, -40], ['Q', -24, -62, -14, -72]]), 71],
          [S.path([['M', 16, -40], ['Q', 26, -60, 20, -70]]), 72],
          [S.path([['M', -30, -66], ['Q', -44, -78, -54, -66]]), 73],
          [S.path([['M', 30, -66], ['Q', 44, -78, 54, -66]]), 74],
        ]) ink(pts, { w: 5, col: COL.stripe, seed: s, dbl: false });
      }
      return { pieces: { backMarks, sitTailMarks, bridgeMarks, cheekMarks, crownMarks }, cast: { bell } };
    },
  });
})();

/* Two more poses, built from his own colours and his own head (episode 1, "Fire Alone"):
   away(o) -- Rusty from BEHIND, origin between his hind feet on the ground. On four feet about 370 tall
              (o.phase 0..1 steps the walk; leave it out and he stands); o.sit: sitting, about 400 tall,
              tail curled on the grass; o.look (-1..1) leans his head to one side; o.up lifts it.
   curl(o) -- curled up asleep on the floor, head toward +x resting on his paws, about 200 tall and 500 long,
              origin under the middle of him; o.twitch (0..1) twitches paws, ear and tail tip; o.talk as elsewhere. */
(function () {
  'use strict';
  const SK = window.SK, { S } = SK, R = SK.cast.rusty, COL = R.COL, TAU = Math.PI * 2;
  const shape = (pts, col, seed, w = 5.5) => { SK.wash(pts, col, { seed, dx: 0, dy: 0 }); SK.ink(pts, { w, seed: seed + 1 }); };
  const tube = (pts, wd, col, seed) => { SK.ink(pts, { w: wd + 10, seed, dbl: false, taper: false }); SK.ink(pts, { w: wd, col, seed: seed + 1, dbl: false, taper: false }); };
  const stripe = (pts, seed, w = 9) => SK.ink(pts, { w, col: COL.stripe, seed, dbl: false });
  function headBack(hx, hy, tilt) { // the back of his head: ears, the stripes running down from his forehead, cheek tufts
    SK.at(hx, hy, tilt, 1, () => {
      for (const sd of [-1, 1]) {
        shape(S.poly([[sd * 86, -18], [sd * 80, -112], [sd * 20, -66]], true), COL.fur, 5200 + sd * 3);
        shape(S.poly([[sd * 84, 20], [sd * 122, 44], [sd * 76, 58]], true), COL.fur, 5206 + sd * 3, 4.5);
      }
      shape(S.ellC(0, 0, 96, 84), COL.fur, 5212);
      for (const sx of [-30, 0, 30]) stripe(S.line(sx, -74 + Math.abs(sx) * .3, sx * 1.15, -34), 5216 + sx, 8);
    });
  }
  function away(o = {}) {
    const t = o.t ?? SK.T, look = o.look ?? 0, up = o.up ?? 0, sway = Math.sin(t * 2.1);
    if (o.sit) {
      tube(S.path([['M', 80, -30], ['C', 170, -4, 236, -22, 214 + sway * 8, -84]]), 30, COL.fur, 5220);
      const body = S.path([['M', -66, -236], ['C', -118, -170, -150, -62, -120, -14], ['Q', 0, 8, 120, -14], ['C', 150, -62, 118, -170, 66, -236], ['Q', 0, -262, -66, -236]]);
      shape(body, COL.fur, 5224);
      SK.wash(S.ellC(0, -150, 46, 78), COL.shade, { seed: 5226, dx: 0, dy: 0, alpha: .45 });
      for (let i = 0; i < 4; i++) stripe(S.arc(0, -214 + i * 44, 52 + i * 15, Math.PI * .22, Math.PI * .78, 26), 5230 + i);
      SK.ink(S.arc(0, -246, 60, Math.PI * .12, Math.PI * .88, 20), { w: 13, col: COL.collar, seed: 5236, dbl: false, taper: false });
      headBack(look * 30, -318 - up * 16, look * .16);
      return;
    }
    const walking = o.phase !== undefined && o.walk !== false, ph = (o.phase ?? 0) * TAU, bob = walking ? -7 * Math.abs(Math.sin(ph)) : 0;
    const lift = (k) => (walking ? -24 * Math.max(0, Math.sin(ph + k * Math.PI)) : 0), sw = walking ? Math.sin(ph) : sway * .4;
    SK.at(0, bob, 0, 1, () => headBack(look * 26 + sw * 5, -292 - up * 14, look * .16 + sw * .03));
    for (const [sd, k] of [[-1, 0], [1, 1]]) { // the forelegs, further off, then the hind legs
      tube(S.line(sd * 82, -150 + bob, sd * 86, -30 + lift(k + 1) * .7), 26, COL.fur, 5240 + k * 2);
    }
    for (const [sd, k] of [[-1, 0], [1, 1]]) {
      tube(S.line(sd * 50, -130 + bob, sd * 54, -18 + lift(k)), 36, COL.fur, 5246 + k * 2);
      shape(S.ellC(sd * 56, -10 + lift(k), 27, 14), COL.furLt, 5250 + k * 3, 4.5);
    }
    SK.at(0, bob, 0, 1, () => {
      shape(S.ellC(0, -182, 106, 96), COL.fur, 5256);
      SK.wash(S.ellC(0, -214, 50, 54), COL.shade, { seed: 5258, dx: 0, dy: 0, alpha: .45 });
      for (let i = 0; i < 3; i++) stripe(S.arc(0, -236 + i * 38, 58 + i * 16, Math.PI * .22, Math.PI * .78, 24), 5260 + i);
      const tail = S.path([['M', 4, -176], ['C', 70 + sw * 26, -196, 150 + sw * 40, -236, 138 + sw * 60, -330]]);
      tube(tail, 28, COL.fur, 5266);
      for (const u of [.45, .65, .85]) { const i = Math.floor(u * (tail.length - 1)), [x, y] = tail[i]; stripe(S.line(x - 13, y + 3, x + 13, y - 3), 5270 + i, 7); }
    });
  }
  function curl(o = {}) {
    const t = o.t ?? SK.T, br = 1 + .035 * Math.sin(t * 1.9), tw = o.twitch ?? 0;
    const body = S.path([['M', -200, -40], ['C', -216, -150 * br, -90, -198 * br, 20, -174 * br], ['C', 110, -158 * br, 172, -120, 190, -50], ['Q', 196, -6, 150, 0], ['L', -150, 0], ['Q', -196, -6, -200, -40]]);
    shape(body, COL.fur, 5300);
    SK.wash(S.path([['M', -150, -120 * br], ['C', -90, -186 * br, 20, -168 * br, 110, -140], ['C', 20, -130, -70, -120, -150, -120 * br]]), COL.shade, { seed: 5304, dx: 0, dy: 0, alpha: .45 });
    for (let i = 0; i < 5; i++) { const x = -132 + i * 54; stripe(S.path([['M', x, -164 * br + Math.abs(i - 2) * 12], ['Q', x + 14, -128, x + 2, -98]]), 5310 + i); }
    SK.ink(S.arc(-96, -66, 90, -Math.PI * .92, Math.PI * .05, 76), { w: 5, seed: 5320, dbl: false });
    const tail = S.path([['M', -186, -58], ['C', -262, -40, -252, 4, -150, -6], ['C', -60, 2, 10, -4, 74 + tw * 12, -16 - tw * 10]]);
    tube(tail, 30, COL.fur, 5324);
    for (const u of [.5, .68, .86]) { const i = Math.floor(u * (tail.length - 1)), [x, y] = tail[i]; stripe(S.line(x - 2, y - 14, x + 2, y + 14), 5330 + i, 7); }
    for (const [px, k] of [[104, 0], [158, 1]]) shape(S.ellC(px + tw * 7 * k, -14 - tw * 6 * k, 36, 17), COL.furLt, 5340 + k * 3, 4.5);
    SK.at(150, -100 - (br - 1) * 60, .2 + tw * .03, 1, () => R.head({ face: 'bliss', blink: 1, talk: o.talk ?? 0, earBack: Math.max(.15, tw * .7), tilt: 0 }));
  }
  R.away = away; R.curl = curl;
})();
