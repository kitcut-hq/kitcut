# Why the recipe's films move alike, and what the ad templates do instead

Analysed 2026-12-09: the 17 ads at kitcut.ai/templates/ads (each template's live `film.js` and its tall
preview film) against the recipe's 12 show-window films (`film.js` for 8 of them, frames for all).
The measurements are in `motion-ads.json` and `motion-recipe.json` (`measure.py` in the session
scratchpad: 30 fps, the share of the picture that changes each frame).

## The numbers

| | 17 ads | 12 recipe films |
|---|---|---|
| Length | 5-12 s | 10 s, every one |
| Hard cuts (45 %+ of the frame changes in one frame) | 1 in all 17 | 1-4 each, always near 1.7, 3.7, 5.7, 7.8 s |
| Motion energy | 0.004 (offer) to 0.092 (before-after) | 0.027-0.036 |
| Whole-picture moves | 0 to 0.23 | 0.03-0.07 |
| Still frames | 0.22 (for-sale) to 0.83 (offer) | 0.33-0.52 |

## What the ads share: the rails worth keeping

- Flat colour, few big things.
- A beat clock: every event lands on a beat, its move starting 0.1-0.16 s before it.
- One invented object or mechanism carries the whole film.
- The end card is born from that object.
- The type is huge.

## What makes each ad different

1. **Its own motion verb, the "device".**
   - Bar: a pen draws one unbroken line (candle, glass, dish, then the rule under the name).
   - Shop: a stack of prints thrown off one by one; the last flips to show the card.
   - Fresh: a fruit sliced; its face becomes a wheel, then the page.
   - Holiday: a sign on a nail flips per date.
   - Game: a finger plays a board; the pieces fly into the name.
   - Café: a circle is the sun, then a cup, then the coffee you dive into.
   - Restaurant: a plate turns a quarter per bar.
   - For sale: a tag swings on a string (a real pendulum).
   - Service: a broken word fixes itself.
   - Tips: one stroke morphs 3, 1, 2, 3, then becomes the underline.
   - App: a button becomes a phone, then the icon.
   - Book: a week of tiles; one day takes over the frame, then closes into the button.
   - Home: a house fixed one thing per beat.
   - Product: a label typeset on the beat, then pulled back onto the bottle.
   - Flip board: a split-flap board.
   - Before-after: a slider bar.
   - Offer: a photo alone, then a giant figure.
2. **Rhythm.**
   - Bars of 1.5, 2, 2.4 or 2.5 s, even or uneven.
   - Stillness from 0.22 to 0.83.
   - Some loop seamlessly (service, book, before-after, game), others hold an end card.
3. **The ground changes without a cut.** A mask grows from the object:
   - a disc from the plate or cup;
   - the house's own outline scaled past the frame;
   - a rotated square from under a print;
   - a band along the slice;
   - a bowed sheet from a different side each time;
   - a curve dragged by the string;
   - the slider bar widening;
   - an iris from the touched cell.
4. **Type motion.** Letter rise is the default in most, but every film adds its own:
   - odometer roll;
   - split-flap scramble;
   - stretch-to-box;
   - letters shoved on the beat;
   - a broken word springing home;
   - a label morphing into the headline;
   - words printed on the object, moving with it;
   - a whole line sliding from off-frame;
   - a stamp.
5. **Life between moves.**
   - Idle motion: breathe, sway, slow spin, flicker, glints, drifting bits.
   - Beat accents: squash-hop, jolt, knock, press ring.
   - Anticipation before a big move.
   - Physics: a pendulum, a throw with spin, a bounce, ballistic drops.
   - Nothing is dead still for long except the final hold.
6. **The camera** is still in almost all, but zooms happen in geometry: a dive into the cup, a log-scale pull-back onto the bottle, one pan.

## What makes the recipe's films alike (the causes in `recipe.md` and `craft.js`)

1. **Five fixed 2 s parts.** "A change of ground is a cut's job", and the object "changes shape at each cut". The result is a full-frame change at the same four moments in every film.
2. **One headline entrance.** "Letters rise out of a mask": 34 of 44 `RK.text` calls. The kit's timings are fixed, `slide` comes only from the right, and every exit is the same rise.
3. **One composition.** The headline is always top-left in the safe area, with the object below, running off the bottom.
4. **The same pattern inside every part.** The headline lands on the downbeat, the second line a beat later, the mark block at +1 beat, a hold, the exit, then a 0.4 s cut.
5. **A short cut menu that repeats.** The rule "not the same kind twice", plus iris tied to the morph, gives iris, then slice or flap, then wipe, in film after film.
6. **A fixed end.** The logo lands on a plate at 6.0 s; the name, button and address stack in at 8-8.5 s; the button is pressed at 9 s. The last 4 s match across all 12.
7. **A literal locked camera** in `recipe.md`.
8. **One score shape:** the same progression, the bar-4 drop, and the end melody.

Claude already varies the object and what it does. It never varies timing, entrances, camera or structure, because the recipe states each as one way, and the kit has no options for them.
