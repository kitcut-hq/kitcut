# Recipe: product-promo-10s

A recipe is a template that holds craft only: rules and tools, no fixed colours, shapes, layouts or
objects. Claude writes each film itself from the brand and the content. In public it is a "skill".
This one makes a 10-second, tall (1080 x 1920), music-only promo for any digital product.

| File | What it is |
|---|---|
| `recipe.md` | the rules Claude follows (the skill file) |
| `craft.js` | the kit, `window.RK`: tools on top of the sketch engine (`sketch/kit.js`), and the spacing check |
| `render.sh` | the check Claude runs: stills plus an audit sheet that marks broken rules in red (renders on kc-local) |
| `run.sh` | a test: one fresh Claude per brief, given only the files above |
| `bakeoff.sh` | after a test: the films with sound and a page to compare them (`bakeoff_page.py`) |
| `tests/` | briefs to test with (real brands), and `kit-check/`, a hand-written film that exercises the kit |
| `PLAN.md` | the plan: packing as a skill, MCP tools, the examples page, and the owner's decisions |

Every fix goes into `recipe.md` or `craft.js`, never into a brief: a test only shows whether the recipe
and the kit are right.

## Testing with a new brand

1. Make `tests/<brand>/` with `brief.md` (see `tests/misterblocks/brief.md`), `pics/` (the logo,
   and a screenshot if there is one) and `sketch.json` (copy one, change the slug, the font and the
   pictures).
2. `./run.sh tests/<brand>`
3. Look at `tests/<brand>/review/sheet.png` and `audit-sheet.png`, and read `notes.md`.

4. `./bakeoff.sh tests/<brand> [...]` renders each film with sound and builds `bakeoff/index.html`
   (films, stills, spacing checks, briefs and notes), and archives it on kc-local under
   `/srv/kitcut/kitcut-studio-bakeoff/recipe-b0/`.

Fonts: a test's `sketch.json` names a font in `../fonts/`, which is `~/cafe/projects/recipe-v2/fonts/`
on kc-local (copied from the studio's fonts).
