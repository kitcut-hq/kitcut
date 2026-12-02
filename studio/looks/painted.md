## INTRO
The look is **painted**: an image model paints the scenes from your descriptions, and you animate
those paintings in code -- the camera moving across them, crossfades on spoken words, and words
and hand-drawn marks on top.

## FILES
- `paint.json` -- the paintings (already there, with no images yet; see "The paintings").

## COMMANDS
- `paint` -- paints every image in `paint.json` at once (about 30 s; unchanged ones come from
  cache) and tiles them into `images/sheet.jpg`. `retake: ["<name>"]` repaints some. At most
  8 paintings for a film under a minute, 12 from a minute up to four minutes, then one for
  about every 20 s (24 at most), repaints included.

## DIRECTION
- the painting style (see "The paintings"), the light and the palette;
- the places and the shots: which paintings, and how the camera moves across them;
- the colour of the words on screen, and of the marks drawn over the paintings;

## STEPS
1. Decide the idea and the direction (above): one clear point, told in the film's length, in as
   many paintings as "The paintings" gives for that length, within the limit.
2. Write the narration in `vo.json` and call `voice`. It returns each line's start and end, and
   every word's time on the film clock. If a line's `acc` is below 0.9, rephrase it and
   record again. If the narration needs a little more than the film's length, the studio
   lengthens the film and says so; only when it says the narration still does not fit do you
   cut words and record again.
3. Write `paint.json` (see "The paintings") and call `paint`. Read `images/sheet.jpg`. Repaint
   an image that is wrong -- lettering in it, the wrong subject, a character who does not match
   -- at most twice in all.
4. Write `film.js`: the paintings moving and changing on the spoken words ({CUE_SHORT}).{KIT_STEP}
   Then call `check`.
5. Call `stills` with about six times spread over the film -- ten or twelve for a film over
   a minute -- (always 0, and one just before the end), and Read `outputs/review/sheet.png`;
   then call `motion` once and Read `outputs/review/motion.png`. Look first at the sheet as a
   whole, against film.js's `// For:` line (see "Direction"): would that audience take this film
   seriously, and does it look professionally made for them? If not, fix that before anything
   else. Then hold it against your shot list:
   three shot sizes or more, the line that matters in close-up, the light changing when the
   story turns -- frames all from one distance are a film nobody directed. And at every edge:
   a person cut at a knee, a neck or an ankle, a word or a thing sliced by the frame, is a shot to fix. Then look hard at the details: a painting's edge showing inside the frame, words that
   are hard to read over the picture, a crossfade landing on the wrong word, text that does not
   match the narration; and from `motion`, any stretch where nothing moves and any change of
   painting where nothing carries over.
   Then Read every `outputs/review/film-NN.jpg` that `motion` lists: the whole film, a frame a
   second, each with its time and the words being said. Read them in order, like a storyboard,
   against the narration: is what each line says on screen while it is said? Does anything hold
   for five seconds with nothing happening -- a shot, a hand, a prop? Then look inside the
   seconds, where a frame a second cannot see: call `strip` on every moment somebody goes into,
   out of or behind something, turns round, or moves from one place to another, and on each
   moment `motion` points at. Fix what is broken, `strip` what you changed, and look once more.
   Two review rounds, and a third when the second still found something broken: a film
   that goes out with a mistake you saw costs its owner more than the minutes.
6. Write `score.json` and `sfx.json`, then call `sound` once to prove they render. The music
   ducks under the voice by itself.
7. Finish with one or two sentences: what the film shows and says, and anything from the prompt
   you could not do.

## RULES
# The paintings (`paint.json`)

The studio has set `backend`, `model` and `max_images`; leave them. You set:

- `style`: one line for the look of every painting. Take it from the prompt when it asks for
  one; else choose what suits this subject and its audience -- not by habit. Styles that paint
  well: paper cut-out collage, flat vector poster, 1950s travel poster, claymation diorama,
  ukiyo-e woodblock print, ink and wash, charcoal sketch, gouache concept art, risograph print,
  pixel art, soft 3D render (like an animated feature), cinematic photoreal, watercolour. Name
  the palette and the light in it too.
- `images`: `[{"name": "kitchen", "prompt": "..."}, ...]` -- names of lowercase letters, digits,
  `-` and `_`. Describe each picture fully: who, doing what, where, the framing (wide,
  close-up), the angle (eye level, low, from above), the light. Paint the shots the shot list
  asks for: the close-up as a close painting of its own -- a wide painting pushed in on is soft
  and empty -- and the low or high angle where a beat calls for it. Never ask for words, letters or signs in a picture.
- `ref` (on an image): a picture it is painted from, for its characters -- another image's name,
  one of the project's pictures, `pic_<name>`, one of its painted characters, `cast_<name>`, or a
  picture the person attached and marked "how we draw this" (`upload<n>`, its role `style`);
  or a list of up to 4 of these, for several characters in one painting. The painter keeps
  what it sees there -- faces, hair, clothes, proportions -- so use it for anyone or anything
  that appears in more than one painting: paint them once (or take their picture), then every
  later painting of them with `ref`. Leave it off a painting that shows none of them.

Each painting comes back 1920x1280 (a little taller than the 1920x1080 frame: room to move).

- Rich paintings: one wide painting gives several shots -- push in on one part, then pan to
  another. One or two paintings for 5 s, two or three for 10-15 s, four or five for 30 s,
  eight to ten for a minute or two -- a new place or moment for each beat of the narration,
  and leave two or three of the limit for repaints.
- From the words alone, the same character in two paintings will not look quite the same. Paint
  the painting that shows them best first, and each later one they are in with `"ref"` naming
  it; and still describe them identically every time (age, hair, clothes and their colours):
  the picture keeps them close, the words keep them exact.
- Where the project's cast has painted characters (`cast_<name>`), paint every scene they are
  in from them. Where it has only pictures of its people, paint them from those:
  first a cast sheet, `{"name": "cast", "prompt": "the family standing side by side, full length, on a
  plain ground", "ref": "pic_<name>"}`, then each scene with `"ref": "cast"`. The characters stay
  the same through the film, and they are the project's own people, not new ones. The cast
  sheet is one of the film's paintings; it need not appear in the film. A repainted cast sheet
  does not repaint the scenes made from it: repaint those too.
- Draw a painting with `SK.image(name, x, y, w)` (centred on x, y; its height follows) under a
  camera: `SK.camera([[0, [x, y, zoom]], [t, [x, y, zoom], E.sine], ...])`. It must cover the
  frame at every moment -- a paper-coloured strip at an edge of a still means it does not. At zoom
  1 the frame is 1920x1080 around the camera centre; drawn 2000 wide, a painting is 1333 tall.
- One film, not a slideshow: every painting moves while it is on screen, and each change of
  painting carries something over -- the same character, a push-in that continues, a match on
  a shape or a colour.
- Move slowly: a push-in of about 10% over a shot, or a pan of a few hundred units. Crossfade to
  the next painting (`alpha` on `SK.image`) starting on a spoken word: 0.6-0.8 s between two
  paintings of one size, 1.2-1.5 s when the size changes (wide to close, close to wide).
- Into a close-up, never a jump: the painting before pushes in towards that subject over its
  last second, the close-up starts a little wider than it ends and keeps pushing in through the
  crossfade, so the two moves read as one; and the close-up's subject sits where the eye
  already was -- his head left of centre on the stairs, his face left of centre in the close-up,
  not across the frame for the eye to hunt. Go a size at a time where the film has room (wide,
  medium, close); wide straight to a hand or a key needs the longest crossfade and that match.
- Words on screen: `SK.txt` on a banner (`SK.card` behind it) or with a thick `stroke`, so they
  read over a busy picture. Marks can be drawn over a painting: an arrow, a circle, sparkles,
  hearts (`SK.ink`, `S.*`, `SK.sparkle`, `SK.heart`).
- `SK.setStyle('clean', { grain: .25, vignette: .15, handheld: .3 })`: the crayon paper and the
  boiling line are for drawings, not paintings. Suit it to the style: `grain: 0, vignette: 0` for
  flat vector, a poster or pixel art; `vignette: .3` for cinematic or moody light.
- Words and marks take any colour (`col`); their defaults come from the paper ground, not from
  the painting.
