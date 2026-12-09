"""Recipes: templates that hold craft only -- rules and a kit, no film to remake (kitcut.ai "skills").

    studio/recipes/<id>/            shipped with the release (committed files only)
        recipe.json                 what it makes: length, frames, narration, word limits, the
                                    faces it may use, and the style the studio draws per film
        recipe.md                   the rules Claude follows: the skill file
        craft.js                    the kit (window.RK), loaded before the film's own film.js

A template is a finished film that is remade; a recipe has no film. Claude writes the whole
film.js from the recipe's rules, the kit and a brief made from the request -- the product, what
the film should achieve, the approved words, the pictures, the colours -- and draws its own
objects, scenes and cuts from the content, so two products never get the same film.

A film made from a recipe (Film.create(recipe=...), then seed) gets in its folder:
    recipe/recipe.md recipe/craft.js    the recipe as shipped (craft.js runs as a head script)
    recipe/brief.md                     this film's brief, the drawn style at its end
    recipe/audit.json                   {"on": true}: the spacing check's switch (recipe_check)
and the person's pictures under the names the brief gives them (logo, shot...).

Who may ask for one: STUDIO_RECIPES in the machine's .env -- "*" for everyone, else the
workspaces ("o:<id>" or "u:<id>", comma separated) -- and always this machine.
"""

import os
import re
import json
import random
import shutil

from film import EFFORTS, HERE, _write_json

ROOT = os.path.join(HERE, "recipes")
ID = re.compile(r"^[a-z0-9][a-z0-9-]{2,40}$")
HEX = re.compile(r"^#[0-9a-fA-F]{6}$")
# a reference is a picture the person likes the look of: its colours and feel, never shown (a
# recipe led by its references, type and all, is another recipe -- the owner, 2026-12-09);
# several can be given, up to the recipe's own number of pictures
REFS = ("reference", "reference2", "reference3", "reference4", "reference5")
ROLES = ("logo", "logo_dark", "shot", "shot2", "shot3") + REFS
STYLE = ("ground", "harmony", "font", "align", "mark", "groove")


class RecipeError(ValueError):
    pass


def load(rid):
    """The recipe with this id, its folder as _dir; None if there is none (or it is incomplete)."""
    if not isinstance(rid, str) or not ID.match(rid):
        return None
    d = os.path.join(ROOT, rid)
    try:
        with open(os.path.join(d, "recipe.json"), encoding="utf-8") as f:
            r = json.load(f)
    except (OSError, ValueError):
        return None
    if not all(os.path.isfile(os.path.join(d, n)) for n in ("recipe.md", "craft.js")):
        return None
    return {**r, "_dir": d}


def listing():
    if not os.path.isdir(ROOT):
        return []
    return [public(r) for r in (load(n) for n in sorted(os.listdir(ROOT))) if r]


def public(r):
    """What a recipe is, for the site and assistants: never its rules or its kit."""
    keys = ("id", "title", "what", "seconds", "frames", "words")
    return {k: r.get(k) for k in keys} | {"images": (r.get("limits") or {}).get("images")}


def allowed(client, canon=lambda c: c):
    """Whether this workspace may ask for recipe films (STUDIO_RECIPES)."""
    said = (os.environ.get("STUDIO_RECIPES") or "").strip()
    if said == "*":
        return True
    return canon(client) in {canon(c.strip()) for c in said.split(",") if c.strip()}


def _text(v, cap):
    return re.sub(r"[ \t]+", " ", str(v)).strip()[:cap] if isinstance(v, str) else ""


def request(spec, n_images):
    """A film request's "recipe", checked and kept to what the studio uses:
        {"id", "brief"?: markdown, "product"?, "name"?, "address"?, "goal"?, "audience"?,
         "words"?: {"hook", "product", "proof", "button"}, "colors"?: {"bg", "accent", "pop"},
         "font"?: a face the recipe has, "style"?: {ground, harmony, font, align, mark, groove},
         "pictures"?: {"logo": 1, "shot": 2, ...} -- which attached picture (1-based) is which}
    Either a whole brief or the product and its address. The logo is the first picture unless
    pictures says otherwise. Raises RecipeError with what is wrong."""
    if not isinstance(spec, dict):
        raise RecipeError("recipe is {id, brief} or {id, product, address, ...}")
    r = load(spec.get("id"))
    if not r:
        raise RecipeError("no recipe %s" % str(spec.get("id"))[:40])
    brief = spec.get("brief")
    out = {"id": r["id"], "brief": brief.strip()[:12000] if isinstance(brief, str) else ""}
    for k, cap in (
        ("product", 600),
        ("name", 80),
        ("address", 120),
        ("goal", 300),
        ("audience", 300),
    ):
        out[k] = _text(spec.get(k), cap)
    words = spec.get("words") if isinstance(spec.get("words"), dict) else {}
    out["words"] = {k: _text(words.get(k), 120) for k in ("hook", "product", "proof", "button")}
    colors = spec.get("colors") if isinstance(spec.get("colors"), dict) else {}
    out["colors"] = {
        k: v
        for k, v in colors.items()
        if k in ("bg", "accent", "pop") and isinstance(v, str) and HEX.match(v)
    }
    if spec.get("font") is not None and spec.get("font") not in r["fonts"]:
        raise RecipeError(
            "font %s: this recipe has %s" % (str(spec.get("font"))[:40], ", ".join(r["fonts"]))
        )
    out["font"] = spec.get("font")
    style = spec.get("style") if isinstance(spec.get("style"), dict) else {}
    out["style"] = {
        k: style[k]
        for k in STYLE
        if isinstance(style.get(k), str)
        and style[k] in (r["draw"].get(k) or ()) + tuple(r["fonts"] if k == "font" else ())
    }
    if not out["brief"] and not (out["product"] and out["address"]):
        raise RecipeError("a recipe film needs its brief, or the product and its address")
    if n_images < 1:
        raise RecipeError("a recipe film needs the logo: attach it")
    pics = spec.get("pictures") if isinstance(spec.get("pictures"), dict) else {"logo": 1}
    out["pictures"] = {}
    for role, i in pics.items():
        if role not in ROLES or not isinstance(i, int) or not 1 <= i <= n_images:
            raise RecipeError("pictures: %s is not one of the %d attached" % (role, n_images))
        out["pictures"][role] = i
    if "logo" not in out["pictures"]:
        raise RecipeError("pictures: which one is the logo")
    if n_images > ((r.get("limits") or {}).get("images") or 6):
        raise RecipeError("a recipe film takes %d pictures at most" % r["limits"]["images"])
    return out


def _brief_font(brief, r):
    """The face a whole brief names in its drawn style ("font: DM Sans, weight 700"), if any."""
    m = re.search(r"^\s*-\s*font:\s*([^,\n(]+)", brief or "", re.M | re.I)
    if not m:
        return None
    fam = m.group(1).strip()
    if fam not in r["fonts"]:
        raise RecipeError("the brief's font %s: this recipe has %s" % (fam, ", ".join(r["fonts"])))
    return fam


def draw(r, fid, req):
    """The film's style: drawn from the recipe's sets, seeded by the film's id (the same film
    draws the same), with whatever the request fixed kept as it is. Variety is the point: plain
    Claude gives every product of a kind the same look."""
    rnd = random.Random("%s:%s" % (r["id"], fid))
    out = {k: rnd.choice(list(v)) for k, v in sorted(r["draw"].items())}
    out.update(req.get("style") or {})
    font = req.get("font") or _brief_font(req.get("brief"), r)
    if font:
        out["font"] = font
    return out


def style_md(r, style):
    f = r["fonts"][style["font"]]
    align = {"left": "left-aligned", "center": "centred"}.get(style["align"], style["align"])
    return "\n".join(
        [
            "**The style drawn for this film** (the studio's draw; keep it unless the content gives "
            "a real reason not to, and say the reason in notes.md):",
            "- ground: %s (`RK.roles(colors, '%s', '%s')`)"
            % (style["ground"], style["ground"], style["harmony"]),
            "- font: %s, weight %d (loaded; use it for everything)" % (style["font"], f["wt"]),
            "- type: %s; marked words: %s" % (align, style["mark"]),
            "- groove: %s" % style["groove"],
            "- texture: none",
        ]
    )


def brief_md(r, req, style, pictures):
    """The film's brief: the request's own when it wrote one (the drawn style added if it has
    none), else made from its fields."""
    if req.get("brief"):
        b = req["brief"].strip()
        return b + ("" if "style drawn" in b.lower() else "\n\n" + style_md(r, style)) + "\n"
    w = req.get("words") or {}
    name = req.get("name") or "the product"
    lines = ["# Brief: %s" % name, ""]
    lines.append("**The product:** %s" % (req.get("product") or name))
    lines.append("**Address:** %s" % req.get("address"))
    if req.get("goal"):
        lines.append("**What the film should achieve:** %s" % req["goal"])
    if req.get("audience"):
        lines.append("**Who it is for:** %s" % req["audience"])
    lines.append("")
    if any(w.values()):
        lines.append(
            "**The words the person approved** (use them as they are; `*word*` is marked):"
        )
        for k, label in (("hook", "hook"), ("product", "product"), ("proof", "proof")):
            if w.get(k):
                lines.append("- %s: %s" % (label, w[k]))
        if w.get("button"):
            lines.append(
                '- call to action: the button says "%s", the address is %s'
                % (w["button"], req.get("address"))
            )
    else:
        lines.append(
            "**Words:** none given. Write them within the recipe's limits (%s words), from what "
            "the product is and what the film should achieve, and put them in content.json."
            % ", ".join("%s %d" % kv for kv in (r.get("words") or {}).items())
        )
    lines.append("")
    lines.append(
        "**Pictures:** %s." % ", ".join("`%s` (%s)" % (role, desc) for role, desc in pictures)
    )
    lines.append("")
    if req.get("colors"):
        lines.append("**Colours:** %s, the brand's own colours." % json.dumps(req["colors"]))
    else:
        lines.append(
            "**Colours:** none given: take the logo's main colour as the accent (look at it), and "
            "let `RK.roles` suggest the rest."
        )
    lines.append("")
    lines.append(style_md(r, style))
    return "\n".join(lines) + "\n"


def seed(film, r, req):
    """Lay the recipe into a new film's folder (Film.create made it, recipe=r): the rules, the
    kit as a head script, the brief, the face it is set in, and the pictures under their names."""
    rec = film.record()
    d = film.path("recipe")
    os.makedirs(d, exist_ok=True)
    for name in ("recipe.md", "craft.js"):
        shutil.copyfile(os.path.join(r["_dir"], name), os.path.join(d, name))
    _write_json(os.path.join(d, "audit.json"), {"on": True})
    with open(film.manifest, encoding="utf-8") as f:
        m = json.load(f)
    images = [a for a in rec.get("attachments") or () if a.get("kind") == "image"]
    described = {
        "logo": "the brand's logo",
        "logo_dark": "the logo made for dark grounds",
        "shot": "a screenshot of the product",
        "shot2": "another screenshot",
        "shot3": "another screenshot",
    } | {
        k: "a picture whose look they like: its colours and feel, never shown"
        for k in REFS
    }
    pictures = []
    for role, i in sorted(req["pictures"].items(), key=lambda kv: ROLES.index(kv[0])):
        a = images[i - 1]
        m.setdefault("images", {})[role] = a["file"]
        size = ", %s x %s" % (a["w"], a["h"]) if a.get("w") and a.get("h") else ""
        pictures.append((role, described[role] + size))
    style = draw(r, rec["id"], req)
    f = r["fonts"][style["font"]]
    m["fonts"] = [
        {"file": f["file"], "family": style["font"], "weight": f["weight"], "load": f["load"]}
    ]
    m["head"] = {**(m.get("head") or {}), "scripts": ["recipe/craft.js"]}
    m["cover"] = False
    m["data"] = {**(m.get("data") or {}), "content": "content.json"}
    _write_json(film.manifest, m)
    with open(os.path.join(d, "brief.md"), "w", encoding="utf-8") as fh:
        fh.write(brief_md(r, req, style, pictures))
    if not os.path.exists(film.path("content.json")):
        _write_json(film.path("content.json"), {})
    film.update(recipe={**rec["recipe"], "style": style})


def audit_manifest(film):
    """A side manifest that draws the film with the spacing check on (SK.DATA.audit): the
    recipe_check tool renders it; the film's own manifest never has it."""
    with open(film.manifest, encoding="utf-8") as f:
        m = json.load(f)
    m["data"] = {**(m.get("data") or {}), "audit": "recipe/audit.json"}
    p = film.path("sketch.audit.json")
    _write_json(p, m)
    return p


def ask(film):
    """The first message of a recipe film: what it is, where its rules, kit and brief are, and how
    the studio's tools stand in for the recipe's own check."""
    rec = film.record()
    rr = rec.get("recipe") or {}
    r = load(rr.get("id")) or {}
    from film import limits  # noqa: PLC0415

    n = film.length
    names = ", ".join(
        "`%s`" % k
        for k in ROLES
        if k in _images(film)
    )
    parts = [
        'Make the film: the recipe "%s", for the product its brief describes.'
        % r.get("title", rr.get("id")),
        "Length: %d seconds (fixed), tall (1080 x 1920). No narration: music and sound effects "
        "only -- there is no vo.json and no voice tool. Your working time: about %d minutes "
        "(waiting for the machine is not counted)." % (n, limits(n)["claude_s"] // 60),
        "The recipe is this film's guide. Read, in this order: recipe/recipe.md (its rules), "
        "recipe/craft.js (its kit, window.RK, already loaded before your film.js), and "
        "recipe/brief.md (what this film is for: the product, the approved words, the pictures, "
        "the colours and the style drawn for it). Then look at the pictures: %s (SK.image and "
        "the kit's RK.logo take them by these names)." % (names or "none"),
        "Write film.js (the whole film, ending with SK.film({... sound: RK.sound({...})})), "
        "content.json (every word on screen, read as SK.DATA.content) and notes.md (each scene, "
        "the object, each cut and why), as recipe.md says. The sound is written by the film "
        "itself: the studio works out score.json and sfx.json from it, so never write those two "
        "by hand.",
        "Checking: where recipe.md says to run ./render.sh, call recipe_check and Read "
        "outputs/review/audit/sheet.png: the stills, each with a red box and a line of text on "
        'every rule a settled frame breaks, or "spacing: all clear". Finish only when every '
        "settled still is clear, or a red line is a choice you explain in notes.md.",
        "When it is right, stop with one or two sentences: what you made.",
    ]
    return "\n\n".join(parts)


# A recipe film's system prompt, in place of the studio's general one (agent.system_prompt). The
# general one is ~100k tokens: narration, people, directing, the engine and props in full,
# line-drawn 3D, two example films, music notation -- none of it used by a recipe film, whose recipe.md carries
# its own clock, look, sound, check and engine calls. In the first studio bakeoff (2026-12-08) it
# was half of what each film cost: written to the cache at the start, and again whole when the turn
# that wrote film.js outlived the 5-minute cache. What stays is what recipe.md takes for granted:
# the folder, the tools, and the rules the renderer depends on.
SYSTEM = """You are the animator inside KitCut's studio. This film is made from a recipe: its rules
(`recipe/recipe.md`), its kit (`recipe/craft.js`, `window.RK`, loaded before your film.js) and this
film's brief (`recipe/brief.md`). The recipe is the whole guide to how the film is made; the first
message says what to read. Nobody will answer questions: decide, build, check, finish.

# Your folder

Your working directory is this film's own folder, and every path here is relative to it.
- `sketch.json`: the film's settings (length, frame, fps, fonts, pictures). Not yours to edit.
- `recipe/`: the recipe and the brief. Read them; never edit them.
- `inputs/`: the person's pictures as they sent them. The film shows them by the names the brief
  gives (`logo`, `shot`...), not by these files.

You write `film.js`, `content.json` and `notes.md`, as recipe.md says, and nothing else: no
vo.json, words.json, score.json or sfx.json (the studio works the sound out from the film's own
`RK.sound`).

# Your tools

There is no shell. Besides Read, Write and Edit you have WebSearch and WebFetch (the public web),
and the studio's tools:
- `check`: syntax-checks film.js.
- `recipe_check`: the recipe's check (recipe.md's `./render.sh`): stills at the recipe's ten times,
  or the ones you give, each with the spacing check drawn on it, into
  `outputs/review/audit/sheet.png`. One call is a look at the film and its check at once.
- `stills`: frames at other times, without the check, into `outputs/review/sheet.png`.
- `strip`: a close look at up to 6 moments, 8 frames a tenth of a second apart round each, for
  what happens inside a cut or an arrival.
- `sound`: renders the soundtrack from the film's `RK.sound`, to prove it works.
- `page`, `picture`, `font`: a web page photographed with its fonts and colours measured, a picture
  saved from the web, a Google Fonts family added. Only when the brief lacks something.

The tools share this machine with other films, so one may wait its turn; that time is not counted
against you. You cannot render the final video: the studio does that after you finish.

# Rules the renderer depends on

- Every frame is a pure function of `t`: no state kept between frames, no `Math.random` (use
  `SK.rnd(seed)`), no timers, no DOM, no network (the renderer is offline).
- Never name a system font: only the brief's font, or a family you added with `font`.

# How to work

Keep it moving: about 15-20 tool calls. Read the recipe, the kit and the brief, and look at the
pictures. Decide the whole film before you write: the object, the five parts, the cuts, the words.
Write film.js in one Write and content.json, call `check`, then `recipe_check` and Read its sheet.
Fix what is wrong with Edit, and check again. Write notes.md. Finish with one or two sentences: what
you made.
"""


def system(film):
    """The system prompt of a recipe film (SYSTEM): the same for every film, so films made close
    together share Claude's prompt cache."""
    return SYSTEM


def effort(film):
    """How hard Claude thinks on a recipe film: the recipe's own `effort` (recipe.json), else None
    (the studio's). The studio's xhigh is for films up to 8 minutes; a 10-second film from a recipe
    spent 37-49% of its cost on thinking at it (bakeoff 2026-12-08)."""
    r = load((film.record().get("recipe") or {}).get("id")) or {}
    e = r.get("effort")
    return e if e in EFFORTS else None


def _images(film):
    try:
        with open(film.manifest, encoding="utf-8") as f:
            return (json.load(f).get("images") or {}).keys()
    except (OSError, ValueError):
        return ()
