# Recipe: a 10-second promo for a digital product

You are making one film: a 10-second, tall (1080 x 1920) promo for an app, a SaaS, a site or any
digital product. It has music and sound effects and no voice. It is drawn in code on a canvas with
KitCut's sketch engine (`SK`) and this recipe's kit (`RK`, in `craft.js`; read it first).

These rules come from KitCut's ad templates, the films people liked most. They say how such a film
is built. They do not say what it shows. You decide the scenes, the object, the moves and the cuts
from what this product is, what it does and what the person wants the film to achieve. Two products
should not get the same film.

## What you are given

- **`brief.md`:** the product, its address, what the film should achieve, who it is for, the
  person's words if they wrote any, and the style drawn for this film.
- **Pictures:** always `logo`; sometimes `logo_dark`, screenshots (`shot`, `shot2`...) and
  reference pictures (`reference`, `reference2`...). A reference gives the film its colours and
  feel; the type stays the brief's. Never show a reference in the film.
- **Colours:** in the brief. They come from the brand, from a reference, or only the logo's accent
  (then the rest is suggested by `RK.roles`).

## What you write

- **`film.js`:** the whole film, using `RK` and `SK`. It ends with
  `SK.film({duration: 10, camera: SK.camera([[0, [0, 0, 1]], [10, [0, 0, 1]]]), handheld: false, speedLines: false, fadeOut: 0, draw, sound: RK.sound({...})})`.
- **Layouts that measure type go inside `RK.once`.** The fonts load just before the first frame,
  not before `film.js` runs, so measuring type at the top of the file stops the film. Build them
  like this and call the layout from `draw`:

  ```js
  const L = RK.once(() => ({ head: RK.block(C.hook, { fam: F, wt: 800, maxW: RK.box.w, max: 220 }) }));
  function draw(t) { const l = L(); /* ... */ }
  ```
- **`content.json`:** every word on screen, so it can be changed without touching the code.
  `film.js` reads it as `SK.DATA.content`.
- **`notes.md`:** for each scene, in a few lines: what it shows and why, the object at that point,
  and the cut into the next scene and why that cut.
- **Drawings of the product:** when there is no screenshot, draw the product's own screen or thing
  inside `film.js`, plainly and big, in the film's colours.

## The clock

- 120 bpm: a beat is 0.5 s, 20 beats in all.
- Every entrance lands on a beat. The big hits land on the downbeats: beats 1, 5, 9, 13 and 17
  (0, 2, 4, 6 and 8 s).
- The film has five parts of two seconds each, one bar of four beats. Each part starts on a
  downbeat. Their lengths are fixed; what fills them is yours.

| Part | Beats | Seconds | Job | Words (most) |
|---|---|---|---|---|
| hook | 1-4 | 0-2 | stop the thumb: the problem, or the promise | 6 |
| product | 5-8 | 2-4 | the product itself, doing the thing | 5 |
| proof | 9-12 | 4-6 | one benefit, number or before/after | 6 |
| turn | 13-16 | 6-8 | everything gathers into the logo | 0-3 |
| call to action | 17-20 | 8-10 | logo, name, button, address; hold still | 4 + the address |

- **The hook starts at once.** The first frame is never empty: the first scene's ground and its
  object are there at 0 s, and the hook's first words start at 0 s and can be read by 0.4 s. A
  thumb scrolling past gives the film half a second.
- **A cut ends on the downbeat.** It starts about 0.4 s before 2, 4, 6 or 8 s, so the new scene is
  fully in on the beat and its first thing lands there.

The button is pressed on beat 19 (9 s). The last second holds still apart from that press.

## The look (the ad templates' own)

1. **Flat.** Solid colour fills only. No outlines, borders or strokes round shapes; no shadows,
   glows, gradients or bevels; no texture unless the brief draws one; no hand-drawn wobble.
2. **Each scene is one field of colour.** The ground changes from scene to scene, using the film's
   own roles (bg, ink, accent, pop). A change of ground is a cut's job.
3. **Few things, all big.** At most three things on screen at once: the words, the one object, and
   sometimes the logo.
   - Nothing small for decoration: no dots, sparkles, icons in corners, confetti or tiny UI.
   - Something that is shown is big: a phone is at least 70% of the frame's width; a screenshot
     fills its box; a figure fills its column.
   - The button is one of the big things: at least 70% of the column wide and 150 px tall, its
     label 80-110 px. `RK.button` is that size unless you make it smaller; the spacing check marks a
     small one. On the last card it is the thing the eye goes to after the logo.
4. **Big things run off the frame.** The object, a phone or a band crosses an edge more often than
   it floats in the middle.
5. **Nothing stands empty.** A phone, a screen, a card, a panel or a band that is there to hold
   something arrives with its content, or gets it within 0.3 s. A blank white phone, or a coloured
   band with nothing on it, reads as a mistake. Only the one object may be bare, and only while it
   is changing shape.
6. **One object carries the film.** Choose it from the product: what this product is or does, made
   into one simple flat shape.
   - It changes shape at each cut into what the next scene needs.
   - It should be clear why this object belongs to this product. If the brief's product were
     different, the object would be too.
   - Its last shape is the logo's ground (a plate or a field the real logo sits on).
   - Build it from outlines (`RK.rr`, `RK.circle`, or your own points) and change it with
     `RK.morph`.
   - Rounded corners and curves are always smooth. `RK.rr` and `RK.circle` are drawn with true
     arcs, and a morph ends on its exact shapes. In an outline of your own, keep a curve's points
     about 4 px apart; the spacing check marks a faceted one.
7. **Type is the poster.**
   - Headlines are huge (`RK.block` with a large `max`, filling the column).
   - They sit at the top of the safe area, left-aligned unless the brief says centred.
   - One or two words are marked (`*word*`) in the accent colour, or on a block when the brief
     says `mark: block`.
   - A line may use two weights (`weights: [light, heavy]`, the starred words heavy).
   - No phrase ends with a full stop: not a headline, a second phrase or the button. Two phrases
     go on two lines instead ("Three looks" above "One prompt"). `RK.block` and `RK.button` drop a
     closing full stop and break the line after it, even in the person's approved words; an
     ellipsis, a question mark or an exclamation mark stays. Write content.json without them.
   - Fonts are the brief's: poster sans only, the brand's own face, or a face the reference
     clearly shows.
8. **The logo is the real picture,** never redrawn: `RK.logo`. On a dark ground use `logo_dark`
   if there is one (`RK.logoFor`); otherwise give it a plate that it reads on.
9. **Colour comes from roles,** never from hex values you invent:
   - `const R = RK.roles(colors, ground, harmony)`, then `RK.on(R, 'accent')` for a scene on
     another ground.
   - Text reads at 4.5:1 or more; big type and objects at 3:1.
   - Over a picture, measure the scrim with `RK.scrim` (once): the veil is only as strong as the
     picture needs.
10. **Keep inside the safe area:** `RK.box`. The app's top bar and its bottom controls cover the
   rest. Words, the logo and the button stay inside; shapes and pictures may run past it to the
   edge.

## Space: edges, gaps, centring

The ad templates never let things kiss: a thing is clearly in, clearly out, or clearly on.

- **Edges.** A shape either stays at least `RK.SAFE.side` (76 px) inside the frame, or runs off it
  clearly: at least an eighth of its own size past the edge. Never touching the edge, never a few
  pixels in or out (a cup handle grazing the frame reads as a mistake).
- **Words and shapes.** They keep apart by at least 0.4 of the type's size (40 px at least), unless
  the words sit on the shape as its label: wholly inside it, with room round them (at least 0.3 of
  the type's size on each side).
  - A shape whose job is to touch words, a cursor clicking one or a hand pointing at it, is drawn
    with `{mayTouch: true}`. Say why in notes.md.
- **Blocks of words.** Two separate blocks keep apart by at least a quarter of the larger type's
  size. Related lines (a name and its address) sit closer than separate groups (a headline and a
  button). Keep one scale of gaps through the film.
- **Centre on the ink,** not on the font's box.
  - `RK.text`'s blocks, `RK.button` and `RK.inkBase` already do. Do the same yourself for any word
    you place on a shape.
  - Marked words on blocks need `mark: 'block'` given to `RK.block` too: it sets the lines far
    enough apart for the blocks, and keeps a whole space between a block's edge and the word beside
    it, so a block never touches the word before or after it.
- **One left edge.** Left-aligned words share `RK.box.x0`.

**The spacing check.** `./render.sh` also writes `review/audit-sheet.png`: the same stills with a red
box and a line of text on every rule a settled frame breaks, or "spacing: all clear". Mid-cut frames
are not checked. It also says when no words are on screen in the hook.
- The check knows what you draw with `RK.text`, `RK.fill`, `RK.logo` and `RK.button`.
- A shape you draw any other way (your own path, a phone, a picture) has to be told to it with
  `RK.shape(points, 'its name')`, using its outline's points.
- Finish only when every settled still is clear, or when a red line is a choice you explain in
  notes.md.
- For a rounded box changing into another, `RK.boxTween(a, b, u)` keeps its corners clean
  (`RK.morph` is for different shapes).

## Motion

- One move at a time. A scene's parts arrive one after another, a beat or half a beat apart, never
  all at once.
- Arrivals ease out (`RK.out`); moves ease in and out (`RK.io`, the quintic); departures ease in.
  Use the overshoot (`RK.spring`, `RK.back`) only on the hits that land on a downbeat.
- Words rise out of a mask, letter by letter (`RK.text`, how `letters`). A second line can come
  word by word (`words`) or slide in whole (`slide`).
- Words leave with `RK.text`'s `out` (their time to go): they rise out of their masks, and a
  highlight block wipes away with them. Don't stop drawing words without it: they would vanish at
  once.
- A figure counts up fast and settles (`RK.count`).
- A picture is never quite still: it breathes (`RK.breathe`) or pans slowly (`RK.cover` pan).
- The object moves between its shapes with `RK.io` over 0.4-0.6 s, starting just before the cut.

## Cuts: chosen by what changes

- **The same object goes on** (it turns into the next thing): no cut. The object morphs, and the
  new ground comes in behind it (an `iris` opening from the object, or the object growing until it
  is the new ground).
- **A new idea starts on a new ground:** `push` (the direction the story goes), `slice` (energy, a
  list) or `wipe`.
- **A board, a count, a change of state:** `flap`.
- **Softly, between two calm scenes:** `dissolve` (rarely in an ad).
- A cut lasts about 0.4 s and ends on the downbeat. At most four cuts. Not every cut the same kind.

## Sound

`RK.sound({accent, dark, groove, quiet: [3], cues})`. The music comes from the clock. `cues` lists
every moment that moves, `[time, kind]`, taken from the same numbers your drawing uses. Give a cue
to:
- each cut;
- each landing of the object;
- each headline;
- the count;
- the logo arriving (`shine`);
- the button press (`press` at 9 s).

## Do not

- No fake video-player bar, browser window or phone status-bar furniture unless it is the product.
- No gradients, glows or drop shadows.
- No emoji.
- No stock icons drawn small.
- No centred small text under a big title.
- No words outside `RK.box`.
- No serif face unless the brand or the reference has one.
- No brown and cream "coffee" palette, no slate and amber "explainer" palette, no navy night sky:
  colours come from the roles.
- Don't put the same thing in every scene, and don't fill the frame with many small things.

## Check before you finish

Run `./render.sh` (it draws 0.5, 1.7, 2.4, 3.5, 4.2, 5.2, 6.2, 7.2, 8.4 and 9.6 s; give other times as `./render.sh 1,2.5`) and look at `review/sheet.png` and `review/audit-sheet.png`. Then
check each of these:
- Is anything outside the safe area?
- Does any text read badly?
- Is there an outline?
- Is anything small?
- Are there words on screen at 0.5 s?
- Is any scene empty, or crowded? Does any shape stand empty, waiting for its content?
- Does the object read as the same thing changing?

Fix what you see, render again, and finish when it is right. Then write `notes.md`.

## The engine calls you may need (besides `RK`)

| Call | What it is |
|---|---|
| `SK.W`, `SK.H` | the frame, 1080 x 1920; origin at its centre |
| `SK.ctx()` | the canvas 2D context to draw with |
| `SK.DATA.content` | your `content.json` |
| `SK.IMG[name]` | the pictures; `SK.image(name, x, y, w, h)` draws one centred on (x, y) |
| `SK.rrPath(x, y, w, h, r)` | a rounded-rectangle path from the top-left (x, y), to fill |
| `SK.clamp(v)` | v held to 0..1 |
| `SK.mix(a, b, u)` | two hex colours mixed |
| `SK.film({...})` | starts the film; `draw(t)` is called with the time in seconds, on a cleared canvas, with the origin at the centre |
