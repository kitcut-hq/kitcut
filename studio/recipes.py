"""Recipes: templates that hold craft only -- rules and a kit, no film to remake (kitcut.ai "skills").

    studio/recipes/<id>/            shipped with the release (committed files only)
        recipe.json                 what it makes: length, frames, narration, word limits, the
                                    faces it may use, and the style the studio draws per film
        recipe.md                   the rules Claude follows: the skill file
        craft.js                    the kit (window.RK), loaded before the film's own film.js
        audit.js                    the check (RK.audit, the whole-film pass): loaded only when it runs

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
PHOTOS = ("photo", "photo2", "photo3", "photo4", "photo5")
ROLES = ("logo", "logo_dark", "shot", "shot2", "shot3") + PHOTOS + REFS
# what each picture is, as the brief tells Claude
DESCRIBED = {
    "logo": "the brand's logo",
    "logo_dark": "the logo made for dark grounds",
    "shot": "a screenshot of the product",
    "shot2": "another screenshot",
    "shot3": "another screenshot",
} | {k: "a photo of the product, shown in the film as it is" for k in PHOTOS} | {
    k: "a picture whose look they like: its colours and feel, never shown" for k in REFS
}
# what the studio draws per film (recipe.json "draw"): the ground, the marks and the music. The motion
# and the face are never drawn: Claude decides them per brand (the owner, 2026-12-09; recipe.md)
STYLE = ("ground", "harmony", "align", "mark", "groove", "palette", "chords")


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
         "font"?: the brand's own face (any family), "style"?: {any of STYLE: a value from the draw},
         "pictures"?: {"logo": 1, "shot": 2, "photo": 3, ...} -- which attached picture (1-based) is which}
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
    out["font"] = _text(spec.get("font"), 60) or None
    style = spec.get("style") if isinstance(spec.get("style"), dict) else {}
    out["style"] = {
        k: style[k]
        for k in STYLE
        if isinstance(style.get(k), str)
        and style[k] in (r["draw"].get(k) or ())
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
    """The face a whole brief names: "**Font:** DM Sans (the brand's own)", or a drawn style's
    "- font: DM Sans, weight 700". None if it names none."""
    m = re.search(r"^\s*(?:-\s*font:|\*\*font:\*\*)\s*([^,\n(]+)", brief or "", re.M | re.I)
    if not m:
        return None
    return m.group(1).strip()[:60] or None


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


def style_md(r, style, skip=()):
    """The drawn style (the look and the music, never the motion) as the brief's last section: one
    line per choice. skip: the choices the brief already states."""
    fam, f = style.get("font"), r["fonts"].get(style.get("font") or "")
    line = {
        "ground": "- ground: %s (`RK.roles(colors, '%s', '%s')`)"
        % (style["ground"], style["ground"], style["harmony"]),
        "font": (
            "- font: %s, weight %d (the brand's own; loaded)" % (fam, f["wt"])
            if f
            else "- font: %s (the brand's own: add it with the font tool)" % fam
            if fam
            else "- font: yours to choose for this brand: any face that fits it, added with the font "
            "tool (never a system font)"
        ),
        "align": "- align: %s" % style["align"],
        "mark": "- mark: %s (the marked words)" % style["mark"],
        "groove": "- music: groove %s, palette %s, chords %s (`RK.sound`)"
        % (style["groove"], style["palette"], style["chords"]),
    }
    keys = [k for k in line if k not in skip and not (k == "groove" and "music" in skip)]
    if not keys:
        return ""
    return "\n".join(
        [
            "**The style drawn for this film** (the studio's draw; keep it unless the content gives "
            "a real reason not to, and say the reason in notes.md):"
        ]
        + [line[k] for k in keys]
    )


def _stated(brief):
    """The drawn choices a whole brief already states, as "- key:" lines (or its **Font:**)."""
    got = {m.lower() for m in re.findall(r"^\s*-\s*([a-z]+):", brief or "", re.M | re.I)}
    if re.search(r"^\s*\*\*font:\*\*", brief or "", re.M | re.I):
        got.add("font")
    return got


def brief_md(r, req, style, pictures):
    """The film's brief: the request's own when it wrote one (the drawn choices it does not state
    added at its end), else made from its fields."""
    if req.get("brief"):
        b = req["brief"].strip()
        more = style_md(r, style, skip=_stated(b))
        return b + ("\n\n" + more if more else "") + "\n"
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


def photo_info(path):
    """Where the product sits in a photo, found before anything frames it: {"w", "h", "kind",
    "subject": {"x", "y", "w", "h"} in the photo's own pixels, "ground": "#rrggbb"}.
    A product photo stands on a plain ground, often lit unevenly: each row's ground runs from the
    colour of its left edge to the colour of its right edge (so a wall above a table, lit from one
    side, is still ground). The edges must fit that ground closely and change only rarely down the
    picture (one horizon, not a room's furniture). A soft shadow (the ground darker, its hue kept) is
    set aside, and the product is what differs from the ground: kind "object". A photo whose edges
    are not a plain ground (a room, a street) is a "scene", its subject the whole picture. None when
    the file cannot be read."""
    try:
        import numpy as np  # noqa: PLC0415
        from PIL import Image  # noqa: PLC0415

        im = Image.open(path).convert("RGB")
    except Exception:  # noqa: BLE001 -- an unreadable picture just has no finding
        return None
    w0, h0 = im.size
    k = 256 / max(w0, h0)
    a = np.asarray(im.resize((max(8, round(w0 * k)), max(8, round(h0 * k)))), dtype=np.float32)
    h, w, _ = a.shape
    b = max(2, round(min(h, w) * 0.04))
    left, right = np.median(a[:, :b], axis=1), np.median(a[:, -b:], axis=1)  # one colour a row, each side
    xs = (np.arange(w) / (w - 1))[None, :, None]
    ground = left[:, None, :] * (1 - xs) + right[:, None, :] * xs
    dist = lambda x, g: np.sqrt(((x - g) ** 2).sum(-1))  # noqa: E731
    d = dist(a, ground)
    info = {"w": w0, "h": h0, "kind": "scene", "subject": {"x": 0, "y": 0, "w": w0, "h": h0}}
    info["ground"] = "#%02x%02x%02x" % tuple(int(v) for v in ground.reshape(-1, 3).mean(axis=0))
    fits = min((d[:, :b] < 22).mean(), (d[:, -b:] < 22).mean())
    ends = min((d[:b] < 30).mean(), (d[-b:] < 30).mean())
    jumps = max((dist(left[1:], left[:-1]) > 10).mean(), (dist(right[1:], right[:-1]) > 10).mean())
    if fits < 0.92 or ends < 0.9 or jumps > 0.08:
        return info
    lum = lambda x: x @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)  # noqa: E731
    ratio = lum(a) / np.maximum(lum(ground), 1)
    chroma = lambda x: x / np.maximum(x.sum(-1, keepdims=True), 1)  # noqa: E731
    shadow = (ratio > 0.5) & (ratio < 0.985) & (dist(chroma(a), chroma(ground)) < 0.025)
    edges = np.concatenate([d[:, :b].ravel(), d[:, -b:].ravel(), d[:b].ravel(), d[-b:].ravel()])
    thr = max(28.0, 3 * float(np.percentile(edges, 90)))
    mask = (d > thr) & ~shadow
    cols, rows = np.where(mask.mean(axis=0) > 0.02)[0], np.where(mask.mean(axis=1) > 0.02)[0]
    if not len(cols) or not len(rows):
        return info
    x0, x1, y0, y1 = cols[0], cols[-1] + 1, rows[0], rows[-1] + 1
    if (x1 - x0) * (y1 - y0) > 0.92 * w * h:
        return info
    s = 1 / k
    info["kind"] = "object"
    info["subject"] = {
        "x": max(0, int((x0 - 0.5) * s)), "y": max(0, int((y0 - 0.5) * s)),
        "w": min(w0, int((x1 - x0 + 1) * s)), "h": min(h0, int((y1 - y0 + 1) * s)),
    }
    return info


def photo_note(info):
    """What the studio found in a photo, as the brief and the first message say it."""
    if not info:
        return ""
    if info["kind"] != "object":
        return "a scene, no single product: RK.cover crops it lightly from its centre"
    s, w, h = info["subject"], info["w"], info["h"]
    pc = lambda v, n: round(100 * v / n)  # noqa: E731
    return (
        "the product sits at x %d-%d %%, y %d-%d %% of it, on a plain ground: RK.cover keeps it "
        "whole and centred" % (pc(s["x"], w), pc(s["x"] + s["w"], w), pc(s["y"], h), pc(s["y"] + s["h"], h))
    )


def seed(film, r, req):
    """Lay the recipe into a new film's folder (Film.create made it, recipe=r): the rules, the
    kit as a head script, the brief, the face it is set in, and the pictures under their names."""
    rec = film.record()
    d = film.path("recipe")
    os.makedirs(d, exist_ok=True)
    for name in ("recipe.md", "craft.js", "audit.js", "examples.md", "examples.png"):
        if os.path.isfile(os.path.join(r["_dir"], name)):  # the examples: the ads it learns its range from
            shutil.copyfile(os.path.join(r["_dir"], name), os.path.join(d, name))
    _write_json(os.path.join(d, "audit.json"), {"on": True})
    with open(film.manifest, encoding="utf-8") as f:
        m = json.load(f)
    images = [a for a in rec.get("attachments") or () if a.get("kind") == "image"]
    pictures, photos = [], {}
    for role, i in sorted(req["pictures"].items(), key=lambda kv: ROLES.index(kv[0])):
        a = images[i - 1]
        m.setdefault("images", {})[role] = a["file"]
        size = ", %s x %s" % (a["w"], a["h"]) if a.get("w") and a.get("h") else ""
        if role in PHOTOS:  # find the product before anything frames it: the kit keeps it whole
            photos[role] = photo_info(film.path(a["file"]))
            size += "; " + photo_note(photos[role]) if photos[role] else ""
        pictures.append((role, DESCRIBED[role] + size))
    photos = {k: v for k, v in photos.items() if v}
    _write_json(os.path.join(d, "photos.json"), photos)
    style = draw(r, rec["id"], req)
    # the brand's own face, when the studio holds it as a file; any other face Claude adds itself
    f = r["fonts"].get(style.get("font") or "")
    m["fonts"] = (
        [{"file": f["file"], "family": style["font"], "weight": f["weight"], "load": f["load"]}]
        if f
        else []
    )
    m["head"] = {**(m.get("head") or {}), "scripts": ["recipe/craft.js"]}
    m["cover"] = False
    m["data"] = {**(m.get("data") or {}), "content": "content.json", "photos": "recipe/photos.json"}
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
    # the check's own code (audit.js): loaded after the kit, only here, so the film and Claude never carry it
    m["head"] = {**(m.get("head") or {}), "scripts": [*(m.get("head") or {}).get("scripts", []), "recipe/audit.js"]}
    p = film.path("sketch.audit.json")
    _write_json(p, m)
    return p


DRAFT = False  # bakeoff --draft: one pass and one check, no fixing (a cheap look at the plan)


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
        "the colours and the style drawn for it), then recipe/examples.md with recipe/examples.png "
        "(seventeen ads people liked, each moving its own way: the range to reach, never a film to "
        "copy). Then look at the pictures: %s (SK.image and "
        "the kit's RK.logo take them by these names)." % (names or "none"),
        *(
            ["Where the product sits in each photo (the studio found it; recipe/photos.json has "
             "the boxes, and RK.cover keeps it whole and centred): "
             + "; ".join("`%s`: %s" % (k, photo_note(v)) for k, v in found.items()) + "."]
            if (found := _photos(film))
            else []
        ),
        "Write film.js (the whole film, ending with SK.film({... sound: RK.sound({...})})), "
        "content.json (every word on screen, read as SK.DATA.content) and notes.md (each scene, "
        "the object, each cut and why), as recipe.md says. The sound is written by the film "
        "itself: the studio works out score.json and sfx.json from it, so never write those two "
        "by hand.",
        *(["This is a first draft, to look at its plan and composition (bakeoff --draft): write "
           "notes.md, content.json and film.js once, then call recipe_check once with about ten "
           "times across the film, Read the sheet and stop. Fix only what stops the film from "
           "drawing; leave the rest as it is and list in notes.md what the check found and what "
           "you would change. Stop with one sentence: what you made."] if DRAFT else []),
        "Checking: where recipe.md says to run ./render.sh, call recipe_check with the settled "
        "moment of each of your jobs and a few between (times), and Read "
        "outputs/review/audit/sheet.png: the stills, each with a red box and a line of text on "
        'every rule a settled frame breaks, or "spacing: all clear". Finish only when every '
        "settled still is clear, or a red line is a choice you explain in notes.md.",
        "When it is right, stop with one or two sentences: what you made.",
    ]
    if DRAFT:  # the draft's own line stands for the usual checking and finishing
        parts = [x for x in parts if not x.startswith(("Checking:", "When it is right"))]
    return "\n\n".join(parts)


# A recipe film's system prompt, in place of the studio's general one (agent.system_prompt). The
# general one is ~100k tokens: narration, people, directing, the engine and props in full,
# line-drawn 3D, two example films, music notation -- none of it used by a recipe film, whose
# recipe.md carries its own clock, look, sound, check and engine calls. In the first studio bakeoff (2026-12-08) it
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
- `recipe/`: the recipe, the brief, and the examples (seventeen ads, `examples.md` and
  `examples.png`). Read them; never edit them.
- `inputs/`: the person's pictures as they sent them. The film shows them by the names the brief
  gives (`logo`, `shot`...), not by these files.

You write `film.js`, `content.json` and `notes.md`, as recipe.md says, and nothing else: no
vo.json, words.json, score.json or sfx.json (the studio works the sound out from the film's own
`RK.sound`).

# Your tools

There is no shell. Besides Read, Write and Edit you have WebSearch and WebFetch (the public web),
and the studio's tools:
- `check`: syntax-checks film.js.
- `recipe_check`: the recipe's check (recipe.md's `./render.sh`): stills at the times you give (the
  settled moment of each of your jobs, and a few between), each with the spacing check drawn on
  it, into
  `outputs/review/audit/sheet.png`. One call is a look at the film and its check at once.
- `stills`: frames at other times, without the check, into `outputs/review/sheet.png`.
- `strip`: a close look at up to 6 moments, 8 frames a tenth of a second apart round each, for
  what happens inside a cut or an arrival.
- `sound`: renders the soundtrack from the film's `RK.sound`, to prove it works.
- `font`: adds any Google Fonts family to the film. The face is yours to choose for this brand,
  unless the brief names the brand's own.
- `page`, `picture`: a web page photographed with its fonts and colours measured, a picture saved
  from the web. Only when the brief lacks something.

The tools share this machine with other films, so one may wait its turn; that time is not counted
against you. You cannot render the final video: the studio does that after you finish.

# Rules the renderer depends on

- Every frame is a pure function of `t`: no state kept between frames, no `Math.random` (use
  `SK.rnd(seed)`), no timers, no DOM, no network (the renderer is offline).
- Never name a system font: only a family `sketch.json` loads, or one you added with `font`.

# How to work

Keep it moving: about 15-20 tool calls. Read the recipe, the kit and the brief, and look at the
pictures. Decide the whole film before you write: the object and how it changes, the five jobs and
their lengths, how the ground changes, how each line arrives, the words.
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


def _photos(film):
    """The photos' findings recipes.seed wrote, by name."""
    try:
        with open(film.path("recipe", "photos.json"), encoding="utf-8") as f:
            return json.load(f) or {}
    except (OSError, ValueError):
        return {}


def _images(film):
    try:
        with open(film.manifest, encoding="utf-8") as f:
            return (json.load(f).get("images") or {}).keys()
    except (OSError, ValueError):
        return ()
