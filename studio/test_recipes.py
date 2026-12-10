#!/usr/bin/env python
"""Recipes (studio/recipes.py): a film written from a recipe's rules and kit, end to end through the
API with the film itself stubbed -- no Claude; one real render (the spacing check), seconds.

    python studio/test_recipes.py

Covers: a recipe as shipped (studio/recipes/<id>/) and what anyone sees of it (never its rules);
who may ask for one (STUDIO_RECIPES, this machine); a request checked (the brief or the product
and its address, the logo, which picture is which, faces it has); the style drawn per film (the
same film draws the same, what was asked kept); a film asked for with a brief and pictures (its
length, frame, capabilities, no narration, the recipe's rules and kit and the brief in its folder,
the kit as a head script, the face, the pictures under their names); what Claude may write; the
first message; its tools (recipe_check, no voice); what the site is told; and the spacing check
rendered from a side manifest, the film's own manifest untouched.
"""

import os
import re
import io
import sys
import json
import shutil
import asyncio
import tempfile

HOME = tempfile.mkdtemp(prefix="studio-recipes-test-")
os.environ["STUDIO_HOME"] = HOME
os.environ.pop("STUDIO_RECIPES", None)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import server  # noqa: E402 -- imports agent, which imports _env first
import agent  # noqa: E402
import store  # noqa: E402
import recipes  # noqa: E402
from film import Film  # noqa: E402
import tools as tools_mod  # noqa: E402
from tools import Tools  # noqa: E402

from aiohttp.test_utils import TestClient, TestServer  # noqa: E402
from PIL import Image  # noqa: E402

TOKEN = "test-token"
RID = "product-promo-10s"
BRIEF = """# Brief: Test app

**The product:** A notes app that finds any note by one word.
**Address:** test.example

**The words the person approved** (use them as they are; `*word*` is marked):
- hook: Lost a note *again?*
- call to action: the button says "Try it", the address is test.example

**Style drawn for this film:**
- font: DM Sans, weight 700
"""
KIT_CHECK = os.path.join(
    os.path.dirname(os.path.abspath(__file__)), "recipes", RID, "tests", "kit-check"
)


def png(w, h, bg=(20, 30, 200, 255)):
    b = io.BytesIO()
    Image.new("RGBA", (w, h), bg).save(b, "PNG")
    return b.getvalue()


async def main():
    agent.STORE = store.MemoryStore()
    server.start = lambda f, finish_only=False: None  # the film itself is test_server.py's job
    bad = []

    def check(ok, what, detail=""):
        print("%s  %s%s" % ("ok  " if ok else "FAIL", what, "" if ok else "  -- %s" % detail))
        if not ok:
            bad.append(what)

    # ---- the recipe as shipped, and what anyone sees of it
    r = recipes.load(RID)
    check(
        r and r["seconds"] == 10 and r["frames"] == ["9:16"] and r["narration"] is False,
        "the recipe loads: 10 s, tall, music only",
        r,
    )
    pub = recipes.public(r)
    check(
        "draw" not in pub and "fonts" not in pub and "_dir" not in pub,
        "what anyone sees of it: never its rules, its faces or its draw",
        sorted(pub),
    )
    check([x["id"] for x in recipes.listing()] == [RID], "the recipes listed")
    check(
        recipes.load("../film") is None and recipes.load("nope-nope") is None,
        "an id is never a path, and an unknown one is none",
    )
    for fam, f in r["fonts"].items():
        here = os.path.join(
            os.path.dirname(os.path.dirname(os.path.abspath(__file__))), *f["file"].split("/")
        )
        check(os.path.isfile(here), "the face %s is in the repo" % fam, here)

    # ---- a request, checked
    def refused(spec, n, what):
        try:
            recipes.request(spec, n)
            check(False, what, "taken")
        except recipes.RecipeError as e:
            check(True, what + " (%s)" % e)

    refused({"id": RID}, 1, "no brief and no product is refused")
    refused({"id": RID, "brief": BRIEF}, 0, "no logo is refused")
    refused(
        {"id": RID, "brief": BRIEF, "pictures": {"logo": 3}},
        2,
        "a picture that is not attached is refused",
    )
    refused(
        {"id": RID, "brief": BRIEF, "pictures": {"shot": 1}}, 1, "pictures with no logo is refused"
    )
    refs = {"logo": 1} | {k: i + 2 for i, k in enumerate(recipes.REFS)}
    check(
        recipes.request({"id": RID, "brief": BRIEF, "pictures": refs}, 6)["pictures"] == refs,
        "the logo and five references are taken",
    )
    check(
        recipes.request({"id": RID, "brief": BRIEF, "font": "Fraunces"}, 1)["font"] == "Fraunces",
        "any face is taken: there is no fixed shelf of faces",
    )
    q = recipes.request(
        {
            "id": RID,
            "product": "A budgeting app",
            "address": "p.example",
            "colors": {"accent": "#1fb57a", "bg": "nope"},
        },
        1,
    )
    check(
        q["pictures"] == {"logo": 1} and q["colors"] == {"accent": "#1fb57a"},
        "the product and its address will do; the logo is the first picture; "
        "a colour that is no colour is dropped",
        q,
    )

    # ---- the style drawn
    a1 = recipes.draw(r, "studio-1", {"brief": ""})
    a2 = recipes.draw(r, "studio-1", {"brief": ""})
    many = {
        json.dumps(recipes.draw(r, "studio-%d" % i, {"brief": ""}), sort_keys=True)
        for i in range(40)
    }
    check(
        a1 == a2 and len(many) > 20, "the same film draws the same style; films differ", len(many)
    )
    kept = recipes.draw(r, "studio-1", {"brief": BRIEF, "style": {"ground": "light"}})
    check(
        kept["font"] == "DM Sans" and kept["ground"] == "light",
        "the brief's face and the style asked for are kept",
        kept,
    )
    st = recipes.draw(r, "x", {"brief": ""})
    check("font" not in st and "font" not in r["draw"], "the face is never drawn", st)
    check(
        "yours to choose" in recipes.style_md(r, st),
        "a brief with no face of its own leaves the face to Claude",
    )
    check(set(st) == set(recipes.STYLE), "every drawn choice is one of STYLE", sorted(st))
    own = "# Brief: A\n\n**Font:** Inter (the brand's own)\n\n- mark: block\n"
    check(recipes._brief_font(own, r) == "Inter", "a brief's **Font:** line is the brand's face")
    out = recipes.brief_md(r, {"brief": own}, {**st, "font": "Inter"}, [])
    check(
        out.count("- mark:") == 1 and "- mark: block" in out and "- ground:" in out
        and "- font:" not in out and "- music:" in out,
        "a whole brief keeps the choices it states; the rest are drawn and added",
        out,
    )
    check(
        not {"verb", "type", "place", "rhythm", "change", "ending", "end"} & set(r["draw"]),
        "the motion is never drawn: Claude decides it per brand",
        sorted(r["draw"]),
    )
    rmd = open(os.path.join(r["_dir"], "recipe.md"), encoding="utf-8").read()
    kit = open(os.path.join(r["_dir"], "craft.js"), encoding="utf-8").read()
    named = sorted(set(re.findall(r"`?(RK\.[a-zA-Z]+)", rmd)) - {"RK.BEAT", "RK.SAFE"})
    missing = [n for n in named if not re.search(r"\b%s = " % re.escape(n), kit)]
    check(not missing, "every RK tool recipe.md names is in the kit", missing)
    unexplained = [v for v in r["draw"]["palette"] if "`%s`" % v not in rmd]
    check(not unexplained, "recipe.md explains every drawn music palette", unexplained)
    hows = [v for v in ("rise", "drop", "slide", "flap", "fix", "stamp", "roll") if "'%s'" % v not in kit]
    check(not hows, "every arrival recipe.md offers is one RK.text can draw", hows)
    check(
        "How it moves: yours to decide" in rmd
        and "drawn `" not in rmd.replace("drawn `groove`", "")
        and not re.search(r"five parts of two seconds|cut's job|Words rise out of a mask, letter by letter", rmd),
        "recipe.md leaves the motion to Claude: no fixed 2 s parts, no cut per part, no drawn motion",
    )
    check(
        "upper" not in kit and "toUpperCase" not in kit.replace("ch.toUpperCase()", "")
        and not re.search(r"(?i)\bcapitals spaced|in capitals,|all caps", rmd)
        and "never a line in capitals" in rmd,
        "no line is ever set in capitals: the kit has no upper, recipe.md says so",
    )
    check(set(recipes.DESCRIBED) == set(recipes.ROLES), "every picture role is described to Claude")
    ph = recipes.request({"id": RID, "brief": BRIEF, "pictures": {"logo": 1, "photo": 2, "photo2": 3}}, 3)
    check(ph["pictures"] == {"logo": 1, "photo": 2, "photo2": 3}, "product photos are taken", ph["pictures"])
    check(
        "## Photos are shown as they are" in rmd and "Never redrawn" in rmd and "Never invent a photo" in rmd,
        "recipe.md shows the person's photos as they are and never invents one",
    )
    check("The end is this film's own" in rmd, "recipe.md leaves the end's layout to the film")
    check("**How the film goes:**" in rmd, "recipe.md follows the steps a brief lays out")
    # a product photo: a wall lit from one side above a lighter table, a product off centre, a soft shadow
    import tempfile  # noqa: PLC0415
    from PIL import Image as _I, ImageDraw as _D  # noqa: PLC0415

    tmp = tempfile.mkdtemp()
    im = _I.new("RGB", (600, 900))
    px = im.load()
    for y in range(900):
        for x in range(600):
            base = (205, 188, 168) if y < 600 else (225, 212, 196)
            px[x, y] = tuple(int(v * (1.04 - 0.08 * x / 600)) for v in base)
    dr = _D.Draw(im)
    dr.ellipse([140, 700, 460, 760], fill=(185, 170, 152))  # its shadow: the ground, darker
    dr.rectangle([160, 420, 440, 720], fill=(245, 245, 240))
    dr.rectangle([200, 470, 400, 560], fill=(30, 30, 30))
    im.save(os.path.join(tmp, "product.jpg"), quality=92)
    pi = recipes.photo_info(os.path.join(tmp, "product.jpg"))
    sb = pi and pi["subject"]
    check(
        pi and pi["kind"] == "object" and abs(sb["x"] - 160) < 16 and abs(sb["y"] - 420) < 16
        and abs(sb["x"] + sb["w"] - 440) < 16 and abs(sb["y"] + sb["h"] - 720) < 20,
        "the studio finds the product in a photo, its shadow left out",
        pi,
    )
    import random  # noqa: PLC0415

    rnd = random.Random(3)
    noisy = _I.new("RGB", (400, 500))
    dn = _D.Draw(noisy)
    for _ in range(400):
        x, y = rnd.randrange(400), rnd.randrange(500)
        dn.rectangle([x, y, x + rnd.randrange(10, 80), y + rnd.randrange(10, 80)], fill=tuple(rnd.randrange(256) for _ in range(3)))
    noisy.save(os.path.join(tmp, "room.jpg"))
    check(recipes.photo_info(os.path.join(tmp, "room.jpg"))["kind"] == "scene", "a busy picture is a scene: no single product")
    check(recipes.photo_info(os.path.join(tmp, "missing.jpg")) is None, "an unreadable picture has no finding")
    check("whole and centred" in recipes.photo_note(pi), "the brief tells Claude where the product sits", recipes.photo_note(pi))
    aud = open(os.path.join(r["_dir"], "audit.js"), encoding="utf-8").read()
    check(
        all(k in kit for k in ("RK.photoInfo = ", "RK.readFor = ", "TL.SENT", "RK.__check.before"))
        and all(k in aud for k in ("RK.audit = ", "RK.timeline = ", "function wholeFilm", "RK.__check = "))
        and "function wholeFilm" not in kit and "RK.audit = " not in kit,
        "the kit keeps products whole; the check (audit.js, never read by Claude) plays the whole film",
    )
    check(
        "keeps it whole and\n  centred in any window" in rmd and "`RK.readFor(words)`" in rmd
        and "Nothing appears from nothing:" in rmd and "plays the whole film" in rmd
        and "frame of its own" not in rmd and "**The window is big.**" not in rmd,
        "recipe.md: round 1's rules and one line each for whole products, reading time and no pops",
    )
    check(
        "rec('window'" not in kit and "nothing is drawn from y" not in aud,
        "no photo-size, frame-per-photo or empty-band checks (dropped after round 3)",
    )
    md = recipes.brief_md(r, q, recipes.draw(r, "x", q), [("logo", "the brand's logo")])
    check(
        "**Address:** p.example" in md and "style drawn" in md.lower() and "none given" in md,
        "a brief made from the fields, its style drawn, its colours to suggest",
        md,
    )

    # ---- through the API
    async with TestClient(TestServer(server.make_app(TOKEN))) as c:
        me = {"Authorization": "Bearer " + TOKEN, "X-Client-Ip": "u:alice"}
        out = {**me, "X-Forwarded-For": "203.0.113.9", "Cf-Connecting-Ip": "203.0.113.9"}
        server.from_this_machine = lambda req: req.headers.get("X-Test-Local") == "1"

        async def up(data, ctype="image/png"):
            r = await c.post("/api/uploads", data=data, headers={**me, "Content-Type": ctype})
            return (await r.json())["id"]

        logo, shot = await up(png(400, 400)), await up(png(780, 1688, (240, 240, 240, 255)))
        body = {
            "recipe": {"id": RID, "brief": BRIEF, "pictures": {"logo": 1, "shot": 2}},
            "attachments": [logo, shot],
        }
        rr = await c.post("/api/films", json=body, headers=out)
        check(rr.status == 403, "a workspace STUDIO_RECIPES does not name is refused", rr.status)
        os.environ["STUDIO_RECIPES"] = "u:bob, u:alice"
        rr = await c.post("/api/films", json={**body, "recipe": {"id": "nope-nope"}}, headers=out)
        check(rr.status == 404, "an unknown recipe is not found", rr.status)
        rr = await c.post("/api/films", json={**body, "frame": "16:9"}, headers=out)
        check(rr.status == 400, "a frame the recipe does not make is refused", rr.status)
        rr = await c.post("/api/films", json={**body, "attachments": []}, headers=out)
        check(rr.status == 400, "a recipe film without its logo is refused", await rr.json())
        rr = await c.post("/api/films", json={**body, "seconds": 60}, headers=out)
        j = await rr.json()
        check(
            rr.status == 202 and j.get("recipe") == {"id": RID},
            "a named workspace gets a recipe film",
            j,
        )
        f = Film.open(j.get("id"))
        rec = f.record()
        with open(f.manifest, encoding="utf-8") as fh:
            m = json.load(fh)
        check(
            rec.get("length") == 10
            and rec.get("frame") == "9:16"
            and rec.get("narration") is False
            and "recipe" in rec.get("caps"),
            "its length and frame are the recipe's, it is music only",
            {k: rec.get(k) for k in ("length", "frame", "narration", "caps")},
        )
        check(
            rec["recipe"]["id"] == RID and rec["recipe"]["style"]["font"] == "DM Sans",
            "its record names the recipe and the style drawn",
            rec.get("recipe"),
        )
        check(
            m["frame"] == [1080, 1920]
            and m["cover"] is False
            and "vo" not in m
            and "captions" not in m
            and m["data"] == {"content": "content.json", "photos": "recipe/photos.json"},
            "its manifest: tall, the whole frame, no narration, its words in content.json, its photos' findings",
            m,
        )
        check(
            m["head"]["scripts"] == ["recipe/craft.js"]
            and json.load(open(recipes.audit_manifest(f), encoding="utf-8"))["head"]["scripts"]
            == ["recipe/craft.js", "recipe/audit.js"]
            and m["fonts"]
            == [
                {
                    "file": "fonts/DMSans-VF.ttf",
                    "family": "DM Sans",
                    "weight": "100 1000",
                    "load": "400 700",
                }
            ],
            "the kit runs before film.js (the check's audit.js only in the check's manifest); the face is the brief's",
            (m.get("head"), m.get("fonts")),
        )
        check(
            m["images"].get("logo", "").startswith("inputs/upload1")
            and m["images"].get("shot", "").startswith("inputs/upload2"),
            "the pictures under the names the brief gives them",
            m.get("images"),
        )
        check(
            all(
                os.path.isfile(f.path("recipe", n))
                for n in ("recipe.md", "craft.js", "audit.js", "brief.md", "audit.json", "examples.md", "examples.png")
            ),
            "the recipe's rules, kit and the brief are in its folder",
        )
        with open(f.path("recipe", "brief.md"), encoding="utf-8") as fh:
            brief = fh.read()
        check(
            brief.startswith("# Brief: Test app") and "Style drawn" in brief,
            "the brief is the request's own",
        )
        check(
            not os.path.exists(f.path("vo.json")) and not os.path.exists(f.path("words.json")),
            "no narration and no words.json",
        )
        import validate  # noqa: PLC0415

        with open(f.path("notes.md"), "w", encoding="utf-8") as fh:
            fh.write("# Notes\n\n- hook: the note runs off the edge\n")
        check(
            validate.problems(f, "notes.md") == [],
            "notes.md is read as text, never as JSON",
            validate.problems(f, "notes.md"),
        )
        os.remove(f.path("notes.md"))
        ed = f.editable()
        check(
            "content.json" in ed and "notes.md" in ed and "vo.json" not in ed,
            "Claude writes its words and notes, never a narration",
            ed,
        )
        first = agent.ask(f)
        check(
            "recipe/recipe.md" in first and "recipe_check" in first and "10 seconds" in first,
            "the first message points at the recipe, the kit, the brief and the check",
            first[:200],
        )
        recipes.DRAFT = True
        try:
            draft = agent.ask(f)
        finally:
            recipes.DRAFT = False
        check(
            "first draft" in draft and "recipe_check once" in draft and "Finish only when" not in draft
            and "Finish only when" in first,
            "a draft (bakeoff --draft) writes once, checks once and stops; a film checks until clear",
        )
        tl = Tools(f, server.SCHED, lambda ev: None)
        made = tools_mod.create_sdk_mcp_server
        tools_mod.create_sdk_mcp_server = lambda name, tools: [t.name for t in tools]
        names = tl.server()
        tools_mod.create_sdk_mcp_server = made
        check(
            "recipe_check" in names and "voice" not in names and "template_pictures" not in names,
            "its tools: the spacing check, no voice",
            names,
        )
        check(
            "map" not in names and "motion" not in names and "stills" in names,
            "no map or motion: recipe_check is its look",
            names,
        )
        sp = recipes.system(f)
        full = agent.system_prompt(f.look, f.caps)
        check(
            len(sp) * 10 < len(full)
            and "recipe/recipe.md" in sp
            and "recipe_check" in sp
            and "SK.rnd" in sp
            and "props.js" not in sp,
            "its system prompt is the recipe's own, a tenth of the general one or less",
            "%d vs %d chars" % (len(sp), len(full)),
        )
        here = os.path.dirname(os.path.abspath(__file__))
        with open(os.path.join(here, "agent.py"), encoding="utf-8") as fh:
            src = fh.read()
        check(
            "recipes.system(film) if rcp else system_prompt(" in src
            and "effort or recipes.effort(film) or EFFORT" in src,
            "run_claude gives a recipe film its own system prompt and effort",
        )
        check(
            recipes.effort(f) == r.get("effort") == "high",
            "it thinks at the recipe's effort (high), not the studio's xhigh",
            recipes.effort(f),
        )
        fr = agent.first_record(f, "web", "u:alice")
        check(fr.get("effort") == "high", "the run's record says that effort", fr.get("effort"))
        check(
            fr.get("recipe") == {"id": RID, "title": r["title"]} and fr.get("frame") == "9:16",
            "the run's record names the recipe, for the site",
            fr.get("recipe"),
        )
        st = await (await c.get("/api/films/%s" % f.id, headers=out)).json()
        check(
            st.get("recipe", {}).get("id") == RID and st.get("frame") == "9:16",
            "the film's status says what it was made from",
            st.get("recipe"),
        )

        # ---- the spacing check, rendered (the kit's own test film stands in for Claude's)
        shutil.copyfile(os.path.join(KIT_CHECK, "film.js"), f.path("film.js"))
        shutil.copyfile(os.path.join(KIT_CHECK, "content.json"), f.path("content.json"))
        try:
            said = await tl.recipe_check([1.5, 9.6])
            sheet = f.path("outputs", "review", "audit", "sheet.png")
            check(
                os.path.isfile(sheet) and "sheet.png" in said,
                "recipe_check renders the spacing check",
                said,
            )
        except Exception as e:  # noqa: BLE001
            check(False, "recipe_check renders the spacing check", e)
        with open(f.manifest, encoding="utf-8") as fh:
            check(
                "audit" not in (json.load(fh).get("data") or {}),
                "the film's own manifest never has the check on",
            )
    if os.name != "nt":
        fake = os.path.join(HOME, "fakehome")
        os.makedirs(os.path.join(fake, ".local", "bin"), exist_ok=True)
        exe = os.path.join(fake, ".local", "bin", "claude")
        with open(exe, "w", encoding="utf-8") as fh:
            fh.write("#!/bin/sh\necho '99.0.0 (Claude Code)'\n")
        os.chmod(exe, 0o755)
        was = {k: os.environ.get(k) for k in ("HOME", "PATH")}
        os.environ.update(HOME=fake, PATH="/usr/bin:/bin")
        try:
            got = agent.claude_cli()
        except RuntimeError as e:
            got = str(e)
        finally:
            for k, v in was.items():
                if v is None:
                    os.environ.pop(k, None)
                else:
                    os.environ[k] = v
        check(got == exe, "the login's CLI is found in ~/.local/bin off a bare PATH", got)
    os.environ.pop("STUDIO_RECIPES", None)
    shutil.rmtree(HOME, ignore_errors=True)
    print("\n%s" % ("all passed" if not bad else "%d failed: %s" % (len(bad), "; ".join(bad))))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
