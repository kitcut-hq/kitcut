# Recipes: craft-only templates, packed as skills

## The owner's brief (2026-12-07)

> Create another type of template instead of changing the general engine. It contains only the
> backend craft. No fixed colours: they come from the reference or are suggested. No object
> descriptions. A base that gives a quality result on any topic, not tied to fixed UI.
>
> First one: any digital product, a 10-second promo. The person gives their logo, colours,
> references and what they want to achieve. We suggest the text and the call to action, then send
> back shot images for review. They give feedback. Pack it as a skill they attach to their own AI
> chat with the KitCut connector. On our side, a web page per skill: download it, plus 10 example
> videos made with it.

The owner's direction after the first bakeoff: a recipe defines **no shapes, layouts or
transitions**. It is general rules and a kit of tools, and Claude draws each film from its content.
Nothing goes into `sketch/` or `prompt.md`: a recipe applies only when someone chooses it, so the walls
round kids' films and stories stay as they are.

## 1. What a recipe is

| | Template | Recipe |
|---|---|---|
| Starts from | a finished film, remade | no film: rules (`recipe.md`) and a kit (`craft.js`) |
| Per film, Claude writes | changes to the remade film | the whole `film.js`, `content.json` (every word on screen) and `notes.md` (each scene, its object, each cut and why) |
| Colours | fixed in the code | the brand's, a reference's, or suggested from the logo, put into roles |
| Objects | drawn in the code | one object chosen from the product, drawn flat by Claude, changing shape at each cut and ending as the logo's ground; plus the person's pictures |
| Review before the film | none | shot stills, free (section 4) |
| Name in public | template | **skill**; "recipe" in the studio and the MCP |

## 2. The first recipe: `product-promo-10s`

**Where it lives:** kitcut repo, branch `recipes`, `studio/recipes/product-promo-10s/`.

| File | What it is |
|---|---|
| `recipe.md` | the rules: the source of truth for how these films are made |
| `craft.js` | the kit, `window.RK`, on top of the engine (`sketch/kit.js`): clock, eases, colour roles, type fitting, shapes and morphs (smooth corners), cuts, pictures, logo, button, sound from the clock, and the spacing check (`RK.audit`) |
| `render.sh`, `run.sh`, `bakeoff.sh`, `bakeoff_page.py` | the check Claude runs, a fresh-Claude test per brief, and films plus a comparison page |
| `tests/<brand>/` | real brands to test with (`brief.md`, `pics/`, `sketch.json`); `kit-check/` and `motion-check/`, hand-written films that exercise the kit |
| `MOTION.md`, `motion-*.json` | why the films moved alike: the 17 ad templates against the recipe's films, measured (2026-12-09) |

**Its settings:**
- tall (1080 x 1920);
- 10 s at 120 bpm: five jobs in order (hook, product, proof, turn, call to action), their lengths
  the drawn rhythm, every move landing on a beat;
- music and sound effects only, no voice.

**What `recipe.md` covers:**
- what Claude is given and what it writes;
- the clock;
- the look: flat; one colour field at a time; few, big things; big things run off the frame; nothing
  stands empty; one object; poster type; the real logo; colour from roles; the safe area;
- space: things are clearly in, clearly out or clearly on; centred on the ink; highlights with room
  beside them;
- the drawn choices (how the object changes, how the type arrives, where it sits, the rhythm, how the
  ground changes, the ending, the music), motion (nothing dead still), sound, the do-nots, the check.

**The rule for fixes:** every fix goes into `recipe.md` or `craft.js`, never into a brief. A test only
shows whether the recipe and the kit are right.

## 3. Variety

Plain Claude converges on one look per genre, so the studio draws each film's style and puts it
in the brief, where Claude keeps it unless the content gives a written reason:
- **ground:** dark or light;
- **colour harmony:** for a suggested pop;
- **font:** the brand's own, or the poster-sans shelf (Oswald, Sofia Sans, Rubik, Inter Tight,
  Montserrat); a reference never sets the type;
- **type alignment;**
- **marked words:** colour or block;
- **music:** groove (four, half, broken), palette (keys, mallets, pluck), chord order (1-4).

The motion is never drawn (the owner, 2026-12-09): Claude decides how each film moves from its brand
and writes the idea first in `notes.md`. `recipe.md` ("How it moves") shows the range the ad
templates used, names the defaults that made the films alike, and offers the kit as a toolbox.

The draw is seeded by the film's id. A brief keeps whatever it states (a brand's **Font:**, any
"- key: value" line), and the studio adds the rest. Still to do: leave out the account's last few
values of each choice.

## 4. The flow: words, shots, then the film

1. **Ask.** The skill collects:

   | Input | Required |
   |---|---|
   | logo | yes |
   | product name and address | yes |
   | what the film should achieve | yes |
   | who it is for | no |
   | colours | no |
   | references | no |
   | screenshots | no |

2. **Words.** Claude suggests the words for each part (three hooks, three calls to action), within
   the recipe's word limits. The person picks or edits.
3. **Shots.** The studio has Claude write the film, then renders one still per part (the settled
   moment of each), plus the spacing check. No full render and no sound yet.
4. **Feedback.** Another round with what to change. Shot rounds are free: 5 per film and 15 a day
   per person, given once per person (`lib/sameperson.js`).
5. **The film.** The approved `film.js` rendered with its sound. Its frames at the shot times must
   match the approved stills.
6. **After.** `change_film` works on it as on any film.

## 5. Into the studio and the app (now)

Recipe films ride the template films' rails:
- **Studio:**
  - `studio/recipes.py` loads a recipe and seeds a film (`recipe.md`, the brief, `craft.js` as a
    head script, the font, the pictures as `logo` / `shot`, 9:16, 10 s, music only);
  - `agent.py` gives a recipe film the recipe as its instructions, and the stills tool renders the
    spacing check;
  - the sound is written in code, as a template film's is;
  - `server.py` takes `"recipe"` in a film request.
- **Site:**
  - the film request carries `recipe`;
  - `npm run film -- make --recipe product-promo-10s --brief-file ... --attach ...`;
  - gated to the accounts the owner names until the skill is public.
- **First run:** the four test brands, made through `npm run film`, seen in the app.
- **Order:** studio PR first, then site PR, both on the owner's go.

## 6. Then: the MCP, the skill and the page

- **MCP (site `lib/mcp/`, with docs and tests):**
  - `list_recipes` and `get_recipe`: what it makes, what it takes, the word limits, the method;
  - `preview_recipe`: the shots, round by round;
  - `make_film` gains `recipe` and `preview`.
  - No prices or plans in any answer; `isRussian` on every prompt.
- **The skill:** a thin zip (`SKILL.md`: when to use it, and "call `get_recipe` and follow its
  method"; `copy.md`: how to write the words). The method lives on the server, so an installed skill
  never goes stale. In ChatGPT, the connector alone reaches it through `get_recipe`.
- **The page:** kitcut.ai/skills and kitcut.ai/skills/product-promo-10s:
  - built like the template pages: what it makes, Download, how to install, the four steps with a
    real shot sheet, and 10 example films with what was given for each;
  - which brands the public examples use is still open: real brands tested so far are the owner's
    own (KitCut, Instafill, Mister Blocks);
  - docs: a Skills page, the Assistants page (no price, no /pricing), the MCP tools page, and
    `docs/src/changes.md`.

## 7. Bakeoffs (the owner checks each one; nothing ships before their go)

- **Rounds 0–7 (done):** the craft by hand, then fresh Claudes given only the recipe and the kit.
  - Each round's notes became rules or kit fixes.
  - The owner's notes, in order:
    - flat, no borders;
    - fewer and bigger things;
    - rules, not shapes;
    - spacing at edges and round words;
    - 2 s parts on the beat;
    - words at once;
    - nothing empty;
    - big buttons;
    - room beside highlights;
    - smooth corners.
  - Archive on kc-local: `/srv/kitcut/kitcut-studio-bakeoff/recipe-b0/`.
- **Repo bakeoff (2026-12-07):** KitCut, Instafill, Mister Blocks and Mister Blocks for business,
  made with `run.sh` and `bakeoff.sh`. Every settled still is clear.
  - Open kit fixes:
    - a highlight's gap shows before its block arrives;
    - a shape changing colour as it morphs passes through a muddy tone.
- **Studio bakeoff (2026-12-08):** the same four brands made by the studio itself
  (`bakeoff.py --mode recipe`). Every settled still clear, but Claude cost $3.11-4.09 a film: the
  studio's general system prompt (~100k tokens, unused by a recipe film) written to the cache twice,
  and thinking at effort xhigh.
- **Cost fixes, rerun the same day on the machine's login:** a recipe film gets the recipe's own
  short system prompt (`recipes.SYSTEM`), thinks at the recipe's `effort` (`high`), and has no map or
  motion tools. $1.45-1.84 a film (15-18 cents a second), about 6 minutes each instead of 10-15.
  Side by side in `bakeoff/compare.html`.
- **Next:** the owner's look at the side by side, then the PRs (section 5), then the shots flow, then
  the skill end to end with a fresh Claude, the zip and the connector.

## 8. The owner's decisions (from 2026-12-07)

1. **Shots are free:** 5 rounds per film and 15 a day per person, given once per person.
2. **Per film, Claude writes** `film.js`, `content.json` and `notes.md` (after the direction change;
   there is no `parts.js`).
3. **Frames are a recipe's own setting:** `product-promo-10s` is tall only.
4. **Voice is a recipe's own setting:** `product-promo-10s` is music only.
5. **Names:** "skill" on the site and the download, "recipe" in the studio and the MCP.
6. **Look:** minimal and flat; every basic from the ad templates; poster sans only.
7. **Testing:** with real brands, using only the skill file and the engine.
8. **References (2026-12-09):** in `product-promo-10s` a reference gives colours and feel only; the
   drawn style and the poster sans stay. A film led by its references, type and mood included, is
   another recipe, still to make. Tested with KitCut and five Instagram posts (`tests/kitcut-references/`):
   the colours came from them, the serif and the photo-led mood did not, as intended.
9. **Motion (2026-12-09):** the recipe keeps the structure (the jobs in order: the hook at once, the
   logo and its information at the end) and the craft rules (flat, few big things, spacing, the safe
   area, the real logo, nothing empty), and leaves the motion to Claude per brand: no fixed 2 s grid,
   no cut per part, no single type entrance or place, no fixed end card, and no drawn motion choices.
   The kit's new tools (flip, grow, sheet, band, throw and land, steps, zoom, more ways for words to
   arrive) are a toolbox, not a menu. Not limited to the 17 ad templates.
