# Recipe: a 10-second promo for a digital product

You are making one film: a 10-second, tall (1080 x 1920) promo for an app, a SaaS, a site or any
digital product. It has music and sound effects and no voice. It is drawn in code on a canvas with
KitCut's sketch engine (`SK`) and this recipe's kit (`RK`, in `craft.js`; read it first).

These rules come from KitCut's ad templates, the films people liked most. They say how such a film
is built. They do not say what it shows or how it moves. Seventeen ad templates follow the same rails
and no two move alike: each invents its own way of moving, its own rhythm and its own way of changing
colour. Do the same. You decide the scenes, the object, how it moves and how one picture becomes the
next, from what this product is, what it does and what the person wants the film to achieve. The
rules below are the structure and the craft; how the film moves is yours to decide for this brand.
Two products should never get the same film, and two films should never move the same way.

## What you are given

- **`brief.md`:** the product, its address, what the film should achieve, who it is for, the
  person's words if they wrote any, and the style drawn for this film.
- **The examples:** `examples.md` and `examples.png`, seventeen ads people liked (How it moves).
- **Pictures:** always `logo`; sometimes `logo_dark`, screenshots (`shot`, `shot2`...), photos
  of the product (`photo`, `photo2`...) and reference pictures (`reference`, `reference2`...). A reference gives the film its colours and
  feel; the type stays the brief's. Never show a reference in the film.
- **Colours:** in the brief. They come from the brand, from a reference, or only the logo's accent
  (then the rest is suggested by `RK.roles`).

## What you write

- **`film.js`:** the whole film, using `RK` and `SK`. It ends with
  `SK.film({duration: 10, camera: SK.camera([[0, [0, 0, 1]], [10, [0, 0, 1]]]), handheld: false, speedLines: false, fadeOut: 0, draw, sound: RK.sound({...})})`.
  The engine's camera stays still; a zoom, a dive or a pull-back happens in your drawing (`RK.zoom`).
- **Layouts that measure type go inside `RK.once`.** The fonts load just before the first frame,
  not before `film.js` runs, so measuring type at the top of the file stops the film. Build them
  like this and call the layout from `draw`:

  ```js
  const L = RK.once(() => ({ head: RK.block(C.hook, { fam: F, wt: 800, maxW: RK.box.w, max: 220 }) }));
  function draw(t) { const l = L(); /* ... */ }
  ```
- **`content.json`:** every word on screen, so it can be changed without touching the code.
  `film.js` reads it as `SK.DATA.content`.
- **`notes.md`:** first, the film's motion idea in two or three sentences: how this film moves and
  why that fits this product (a scheduling app might tick into place; a launcher might snap open).
  Then for each part, in a few lines: what it shows and why, the object at that point, how it
  becomes the next part and why.
- **Drawings of the product:** when there is no screenshot, draw the product's own screen or thing
  inside `film.js`, plainly and big, in the film's colours.

## The clock

- 120 bpm: a beat is 0.5 s, 20 beats in all. Every entrance and every hit lands on a beat; a move
  starts about 0.1-0.15 s before its beat, so it lands on it.
- The film does five jobs, in this order. How long each takes, and what fills it, is yours.

| Job | Does | Words (most) |
|---|---|---|
| hook | stop the thumb: the offer, the problem, or the promise | 6 |
| product | the product itself, doing the thing | 5 |
| proof | one benefit, number or before/after | 6 |
| turn | everything gathers into the logo | 0-3 |
| call to action | logo, name, button, address | 4 + the address |

- **When the brief says how the film goes** (a **How the film goes:** line, or steps the person
  wrote), that is the plan: its steps in its order, with its words. The jobs above fit round it,
  and your invention goes into everything the steps leave open: the object, how each step moves,
  the rhythm and the end's layout.
- **The rhythm is yours.** Equal parts, a long hook then quick ones, quick ones then a long end:
  choose what this product's story needs. Jobs may share a picture: the turn can happen inside the
  proof, the product can arrive inside the hook. Lengths are counted in beats; none shorter than
  1.5 s, except the turn.
- **The hook starts at once.** The first frame is never empty: the first ground and the object are
  there at 0 s, and the hook's first words start at 0 s and can be read by 0.6 s. A thumb scrolling
  past gives the film half a second.
- **The call to action is complete by 8.5 s,** the button is pressed on a beat after it lands, and
  the film then holds, or returns to its first frame (a loop: the last half second brings everything
  back to how the film began, so it plays round without a jump).

## The look (the ad templates' own)

1. **Flat.** Solid colour fills only. No outlines, borders or strokes round shapes; no shadows,
   glows, gradients or bevels; no texture unless the brief draws one; no hand-drawn wobble.
2. **One field of colour at a time.** The ground is one of the film's own roles (bg, ink, accent,
   pop). How it changes is yours, but never by a cut: the film is one continuous scene, as every one
   of the ad templates is. The next colour grows out of the object, sweeps in, or opens along a line
   the object makes; the object carries the film from its first frame to its last.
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
   is changing: once it stops, what it holds (the logo, a screen, words) is on it within a quarter
   of a second. A plate that waits empty for the logo reads as a mistake too.
6. **One object carries the film.** Choose it from the product: what this product is or does, made
   into one simple flat shape.
   - It changes, the way your motion idea says, into what the next job needs.
   - It should be clear why this object belongs to this product. If the brief's product were
     different, the object would be too.
   - Its last shape is the logo's ground (a plate or a field the real logo sits on).
   - Build it from outlines (`RK.rr`, `RK.circle`, or your own points).
   - Rounded corners and curves are always smooth. `RK.rr` and `RK.circle` are drawn with true
     arcs, and a morph ends on its exact shapes. In an outline of your own, keep a curve's points
     about 4 px apart; the spacing check marks a faceted one.
7. **Type is large, sized for this film.**
   - When the words are the picture (a figure, an offer, a short sharp line), they are giant and
     fill the column. When the object or a picture is the hero, the headline is a confident one or
     two lines that leave it the room (`RK.block` with the `max` that does that).
   - Where they sit is yours (top, middle, bottom, or printed on the object), always inside
     `RK.box`; aligned as the brief says.
   - One or two words are marked (`*word*`) in the accent colour, or on a block when the brief
     says `mark: block`.
   - A line may use two weights (`weights: [light, heavy]`, the starred words heavy).
   - No phrase ends with a full stop: not a headline, a second phrase or the button. Two phrases
     go on two lines instead ("Three looks" above "One prompt"). `RK.block` and `RK.button` drop a
     closing full stop and break the line after it, even in the person's approved words; an
     ellipsis, a question mark or an exclamation mark stays. Write content.json without them.
   - The face: the brand's own when the brief names one; otherwise yours to choose for this brand,
     any family that fits it (the `font` tool adds any Google Fonts family): a poster sans, a
     condensed face, a display serif, a rounded face, a mono, whatever this brand and this film
     call for. Choose it for this brand, not the first that comes to mind: the warm serif you
     would reach for in every shop, kitchen or wellness film makes them all look alike. A
     reference gives colour and feel, never the type.
   - Every line stays long enough to read (`RK.readFor(words)`); the line the offer builds to holds
     longest.
   - Words keep the case they are written in: never a line in capitals. Sentence case on screen;
     a brand name or an acronym keeps its own spelling.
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
box and a line of text on every rule a settled frame breaks, or "spacing: all clear". Frames in the
middle of a change (a cut, a growing ground, a sheet, a band, a flip) are not checked. It also says when no words are on screen in the hook.
- The check knows what you draw with `RK.text`, `RK.fill`, `RK.logo`, `RK.button` and `RK.cover`,
  and plays the whole film: it also names a line that leaves before it can be read, a shape that
  pops up from nothing and a product resting cut by the frame.
- A shape you draw any other way (your own path, a phone, a picture) has to be told to it with
  `RK.shape(points, 'its name')`, using its outline's points.
- Finish only when every settled still is clear, or when a red line is a choice you explain in
  notes.md.
- For a rounded box changing into another, `RK.boxTween(a, b, u)` keeps its corners clean
  (`RK.morph` is for different shapes).

## How it moves: yours to decide

Decide the film's motion from this product: what it does, how it feels to use, what the person wants
people to do. Write that idea first in `notes.md`, then build the film from it.

**`examples.md` and `examples.png`** show seventeen ads people liked: the same craft as this recipe,
and no two moving alike, because each found its idea in its own subject's world (a cafe's sun
becomes its cup; a for-sale tag swings on its string). They show how far to go. Never copy one: if
this product is in one of their categories, that idea is taken.

**What made every film alike, so avoid it unless your idea needs it:**
- a scene change every two seconds, at the same four moments in every film;
- every headline rising letter by letter, always at the top left;
- the same end card: the logo on a plate in the middle, the name, the button and the address stacked
  under it.

**Words have something to move with.** However words arrive (rising, dropping, sliding, stamping,
breaking and mending, on a board), they read by the time their part settles, and a scramble needs
something you can see doing it: a board, a counter, a machine. Words scrambling on their own read as
a mistake.

**The end is this film's own, as much as its motion.** It is where your object finishes its move,
and its layout follows from that: the object huge with the logo on it, the logo where the object
came to rest, the name set into the object, the button on it, the logo and the name side by side.
Never the stock card (a logo tile, the name under it, a round button under that) unless your idea
leads there. The logo, the name, the button and the address are always there.

**The kit is a toolbox, not a recipe for the motion:** `RK.morph`, `RK.boxTween`, `RK.flip` (eased
with `RK.flipT`), `RK.grow`, `RK.sheet`, `RK.band`, `RK.zoom`, `RK.throwOff`, `RK.land`, `RK.steps`,
and `RK.text`'s arrivals. Use them, combine them, or write your own motion in `film.js` when your idea
needs something they don't do.

**The music** (`RK.sound`): the drawn `groove`, `palette` and `chords`. The palette is the band:
`keys` (electric piano and marimba), `mallets` (vibraphone and glockenspiel) or `pluck` (pizzicato
strings and xylophone). Put the closing tune in the bar where the logo lands (`lick`), and the drums
quiet in the bar of the turn (`quiet`).

## Photos are shown as they are

When the brief gives photos of the product (`photo`, `photo2`...), they are the person's real
product and the film's hero:

- Show each one as it is: drawn with `RK.cover`, which finds the product and keeps it whole and
  centred in any window; framed, moving, breathing, handed from one to the next. Never redrawn,
  traced, recoloured, filtered, cut out of its background or covered by drawn things; under words,
  only a measured scrim (`RK.scrim`).
- Your object carries the photos instead of replacing them: something from this product's world
  that holds, frames, opens onto or passes them. The flat colour and drawn shapes stay around them.
- Show every photo given, each long enough to see (about a second or more), at a size that reads.
- With no photos, draw your object, as always. Never invent a photo.

## Motion

- One move leads at a time. A job's parts arrive one after another, a beat or half a beat apart,
  never all at once.
- Nothing appears from nothing: a shape grows out of something on screen or comes in across the
  frame's edge.
- Arrivals ease out (`RK.out`); moves ease in and out (`RK.io`); departures ease in. Overshoot
  (`RK.spring`, `RK.back`) on the hits.
- **Nothing stands dead still.** Except the final hold, nothing waits frozen for more than about
  0.6 s:
  - a thing that waits breathes, sways, bobs or floats (`RK.idle`, drawn with `RK.around`);
  - a thing that lands or is hit on a beat squashes and hops (`RK.hop`) or kicks (`RK.kick`);
  - a big move starts with a small pull the other way (`RK.anti`);
  - many small things move as a wave, not all at once (`RK.wave`).
- A picture is never quite still: it breathes (`RK.breathe`) or pans slowly (`RK.cover` pan).
- A figure counts up fast and settles (`RK.count`), or rolls (`how: 'roll'`).

## Sound

`RK.sound({accent, dark, groove, palette, chords, quiet, lick, cues})`. The music comes from the clock.
`cues` lists every moment that moves, `[time, kind]`, taken from the same numbers your drawing uses.
Give a cue to:
- each change of ground;
- each landing, flip, throw or step of the object;
- each headline;
- the count;
- the logo arriving (`shine`);
- the button press (`press`).

## Do not

- No fake video-player bar, browser window or phone status-bar furniture unless it is the product.
- No gradients, glows or drop shadows.
- No emoji.
- No stock icons drawn small.
- No centred small text under a big title.
- No words outside `RK.box`.
- No brown and cream "coffee" palette, no slate and amber "explainer" palette, no navy night sky:
  colours come from the roles.
- Don't put the same thing in every scene, and don't fill the frame with many small things.

## Check before you finish

Run `./render.sh` with the settled moment of each of your jobs and a few moments in between (for
example `./render.sh 0.5,1.4,2.6,3.8,5.1,6.4,7.3,8.6,9.6`) and look at `review/sheet.png` and
`review/audit-sheet.png`. Then check each of these:
- Is anything outside the safe area?
- Does any text read badly?
- Is there an outline?
- Is anything small?
- Are there words on screen at 0.5 s?
- Is any scene empty, or crowded? Does any shape stand empty, waiting for its content?
- Does the object read as the same thing changing, the way your motion idea says?
- Does anything stand dead still (apart from the final hold)?
- Does this film move like its idea, and unlike a film of the same kind?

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
