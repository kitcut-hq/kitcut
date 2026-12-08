#!/usr/bin/env python
"""People in a film (film.CAPS "people"): photos of real people drawn as talking characters,
end to end through the API with the drawing stubbed: no image model, no Claude, seconds.

    python studio/test_people.py

Covers: a film asked for with people and a character style, the photos landing in inputs/ and
the manifest's heads, the capability and its engine module, "auto" drawing them in the look's
own style, the requests refused (too many, the same photo twice, a voice note as a person, an
unknown style), the system prompt carrying the people only when there are people (every other
film's stays as it was), the first message naming them, vo.json's cast and who checked, and the
drawing step: a person drawn, a refused one tried again as a sticker, ready.json written, and the
picture tools telling Claude who could not be drawn. Everything in a throwaway STUDIO_HOME.
"""

import os
import io
import sys
import json
import asyncio
import tempfile

HOME = tempfile.mkdtemp(prefix="studio-people-test-")
os.environ["STUDIO_HOME"] = HOME
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import server  # noqa: E402 -- imports agent, which imports _env first
import agent  # noqa: E402
import procs  # noqa: E402
import store  # noqa: E402
import validate  # noqa: E402
import library  # noqa: E402
import film as films  # noqa: E402
from film import Film  # noqa: E402
from tools import Tools  # noqa: E402

from aiohttp.test_utils import TestClient, TestServer  # noqa: E402
from PIL import Image  # noqa: E402

TOKEN = "test-token"


def jpg(w, h, col=(180, 140, 110)):
    b = io.BytesIO()
    Image.new("RGB", (w, h), col).save(b, "JPEG")
    return b.getvalue()


async def main():
    agent.STORE = store.MemoryStore()
    server.start = lambda f, finish_only=False: None  # the film itself is test_server.py's job
    drawn = []
    agent.draw_people_soon = lambda f: drawn.append(f.id)  # the drawing is tested below
    bad = []

    def check(ok, what, detail=""):
        print("%s  %s%s" % ("ok  " if ok else "FAIL", what, "" if ok else "  -- %s" % (detail,)))
        if not ok:
            bad.append(what)

    async with TestClient(TestServer(server.make_app(TOKEN))) as c:
        me = {"Authorization": "Bearer " + TOKEN, "X-Client-Ip": "u:alice"}

        async def up(data, ctype="image/jpeg"):
            r = await c.post("/api/uploads", data=data, headers={**me, "Content-Type": ctype})
            return (await r.json())["id"]

        a, b, c3 = (
            await up(jpg(900, 1200)),
            await up(jpg(800, 800, (90, 60, 40))),
            await up(jpg(600, 600)),
        )
        body = {
            "prompt": "The two of us introduce our bakery",
            "seconds": 10,
            "people": [{"upload": a, "name": "  Alex   Baker "}, {"upload": b}],
            "character_style": "felt",
        }
        r = await c.post("/api/films", json=body, headers=me)
        j = await r.json()
        check(r.status == 202 and j.get("people") == 2, "a film with two people", j)
        f = Film.open(j.get("id"))
        with open(f.manifest, encoding="utf-8") as fh:
            m = json.load(fh)
        rec = f.record()
        check(
            m.get("heads")
            == {
                "p1": {"photo": "inputs/person1.jpg", "look": "felt", "rig": "rigs/p1"},
                "p2": {"photo": "inputs/person2.jpg", "look": "felt", "rig": "rigs/p2"},
            },
            "their photos are the manifest's heads, in the style asked for",
            m.get("heads"),
        )
        check(
            all(os.path.exists(f.path("inputs", "person%d.jpg" % i)) for i in (1, 2))
            and m.get("images", {}).get("p1") == "inputs/person1.jpg",
            "photos in inputs/, and each an image to fall back on",
            m.get("images"),
        )
        check(
            [(p["id"], p["name"], p["style"]) for p in rec.get("people", [])]
            == [("p1", "Alex Baker", "felt"), ("p2", "", "felt")],
            "the record names them",
            rec.get("people"),
        )
        check(
            "people" in f.caps
            and m.get("modules") == ["kit", "space", "lines3", "heads"]
            and os.path.exists(f.path("engine", "heads.js"))
            and "heads.js" in f.engine_files(),
            "the people capability brings sketch/heads.js into the film's engine",
            (f.caps, m.get("modules")),
        )
        check(drawn == [f.id], "drawing them starts with the film", drawn)
        check(
            agent.first_record(f, "web", "u:alice").get("people") == 2,
            "the run record counts them (never their photos)",
        )

        # "auto": the look's own style
        r = await c.post(
            "/api/films",
            json={
                "prompt": "hello there",
                "seconds": 10,
                "look": "collage",
                "people": [{"upload": c3}],
            },
            headers=me,
        )
        f2 = Film.open((await r.json()).get("id"))
        with open(f2.manifest, encoding="utf-8") as fh:
            m2 = json.load(fh)
        check(
            m2["heads"]["p1"]["look"] == films.PEOPLE_AUTO["collage"] == "papercut"
            and m2.get("modules") == ["kit", "collage", "space", "lines3", "heads"],
            "auto draws them in the look's own style",
            m2.get("heads"),
        )

        # refused
        four = [{"upload": await up(jpg(400, 400, (i * 40, 90, 90)))} for i in range(5)]
        for what, extra in (
            ("more than four people", {"people": four}),
            ("the same photo twice", {"people": [{"upload": four[0]["upload"]}] * 2}),
            ("an unknown style", {"people": [four[0]], "character_style": "hologram"}),
            ("a look kept for local films", {"people": [four[0]], "character_style": "brick"}),
            ("a person that is not a list of objects", {"people": "Alex"}),
        ):
            r = await c.post(
                "/api/films", json={"prompt": "hi there", "seconds": 10, **extra}, headers=me
            )
            check(r.status == 400, "refused: " + what, await r.json())

        r = await c.get("/people-row.js")
        page = await (await c.get("/", headers=me)).text()
        check(
            r.status == 200
            and "const PeopleRow" in await r.text()
            and '<script src="/people-row.js"></script>' in page,
            "the page's People row is served beside it (index.html needs /people-row.js)",
            r.status,
        )

        lim = server.limits_doc()["people"]
        check(
            lim["per_film"] == 4
            and lim["styles"][0] == "auto"
            and "felt" in lim["styles"]
            and "brick" not in lim["styles"]
            and set(lim["auto"].values()) <= set(lim["styles"]),
            "/api/limits publishes the people's styles (the site's list is held to it)",
            lim,
        )

        # the system prompt: the people only when there are people
        plain = agent.system_prompt("drawn")
        withp = agent.system_prompt("drawn", f.caps)
        check(
            "# The people (`SK.head`)" in withp and "# The people" not in plain,
            "the brief carries the people only for a film with people",
        )
        check("{PEOPLE}" not in plain and "{PEOPLE}" not in withp, "no placeholder left")
        check(
            withp.replace(
                open(os.path.join(agent.KIT, "studio", "people.md"), encoding="utf-8").read(), ""
            )
            == plain,
            "otherwise the brief is byte for byte a film's without people",
        )
        brief = agent.ask(f)
        check(
            "SK.head('p1'" in brief and '"Alex Baker"' in brief and "inputs/person2.jpg" in brief,
            "the first message names them and how to put them on screen",
            brief[-900:],
        )
        check(
            "SK.head(" not in agent.ask(f2).split("People in this film")[0], "only in its own note"
        )

        # vo.json: cast and who
        def vo(**over):
            d = {**films.VO_PINNED, "model": "m", "voice": "Kore", "style": "", "language": "en"}
            return {**d, **over}

        ok = vo(
            cast={"p1": {"voice": "Puck", "style": "warm"}, "p2": {"voice": "Kore"}},
            lines=[
                {"who": "p1", "text": "Hi."},
                {"who": "p2", "text": "Hello."},
                {"text": "They bake."},
            ],
        )
        check(validate._vo(ok, 6, 10, ["p1", "p2"]) == [], "a cast and its speakers pass")
        for what, d, ppl in (
            (
                "a speaker not in the film",
                vo(cast={"p9": {"voice": "Puck"}}, lines=[{"who": "p9", "text": "x"}]),
                ["p1"],
            ),
            ("a speaker with no voice", vo(cast={}, lines=[{"who": "p1", "text": "x"}]), ["p1"]),
            ("a voice that is not one", vo(cast={"p1": {"voice": "Bob"}}, lines=[]), ["p1"]),
            ("a cast in a film without people", vo(cast={"p1": {"voice": "Puck"}}, lines=[]), []),
        ):
            check(validate._vo(d, 6, 10, ppl) != [], "refused: " + what)
        check("cast" in validate.VO_KEYS, "the guard keeps cast when it pins vo.json")
        # ElevenLabs voices the prompt names (film.prompt_voices): characters by name, those ids
        R, S = "S0ypc51SmsvcKXTWvjqJ", "mrQhZWGbb2k9qWJb5qeA"
        got = films.prompt_voices(
            "Warriors fence scene. Voices on ElevenLabs: Rusty %s, Smudge %s, and Rusty again %s."
            " Characterisations everywhere." % (R, S, R)
        )
        check(
            got == {"ids": [R, S], "model": films.EL_MODEL},
            "the prompt's voice ids, once each, in the newest model: %r" % got,
        )
        check(films.prompt_voices("Rusty %s" % R) is None, "no ElevenLabs in the prompt: none")
        check(
            films.prompt_voices("ElevenLabs, but characterisationsxx only") is None,
            "a long word is not a voice id",
        )
        check(
            films.prompt_voices("ElevenLabs %s in eleven_v3" % R)["model"] == "eleven_v3",
            "a model the prompt names",
        )
        check(
            films.prompt_voices("ElevenLabs %s in eleven_v9" % R)["model"] == films.EL_MODEL,
            "a model ElevenLabs does not have is not taken",
        )
        el = {**films._prompt_pins({"model": films.EL_MODEL}), "voice": R, "language": "en"}
        cats = {
            **el,
            "cast": {"rusty": {"voice": R}, "smudge": {"voice": S}},
            "lines": [
                {"who": "smudge", "text": "[alarmed] You're not going into those woods?"},
                {"who": "rusty", "text": "Just for a look!"},
                {"text": "He went anyway."},
            ],
        }
        check(validate._vo(cats, 6, 10, [], voices=[R, S]) == [], "painted characters cast by name")
        for what, d in (
            ("a narrator voice the prompt did not name", {**cats, "voice": "Kore"}),
            ("a cast voice it did not name", {**cats, "cast": {"rusty": {"voice": "Kore"}}}),
            ("a speaker name that is not one", {**cats, "cast": {"Rusty!": {"voice": R}}}),
            (
                "a line whose speaker has no voice",
                {**cats, "lines": [{"who": "princess", "text": "x"}]},
            ),
        ):
            check(validate._vo(d, 6, 10, [], voices=[R, S]) != [], "refused: " + what)
        check(
            validate._vo({**cats, "voice": "Kore", "tts": "gemini"}, 6, 10, []) != [],
            "without the prompt's voices a character is not cast by name",
        )
        # a person's own ElevenLabs voice speaks for nobody else: in its film the people are seen,
        # not heard (its grant speaks in that one voice, and a voice is never put in another's mouth)
        own = {**ok, "tts": "elevenlabs", "voice": "a1B2c3D4e5F6g7H8i9J0", "model": "eleven_v3"}
        said = validate._vo(own, 6, 10, ["p1", "p2"])
        check(
            len(said) == 1 and "speaks for nobody else" in said[0],
            "an own-voice film refuses cast and who, once, in words",
            said,
        )
        plain = {**own, "lines": [{"text": "They bake."}]}
        plain.pop("cast")
        check(validate._vo(plain, 6, 10, ["p1", "p2"]) == [], "and takes the narrator's lines")

        # a series character (the project's cast, drawn or painted) speaks in a voice of its own:
        # a storyteller in Leda while the narrator, in Sadachbia, reads the greeting
        story = vo(
            voice="Sadachbia",
            cast={"olenka": {"voice": "Leda", "style": "a girl telling a story"}},
            lines=[{"text": "Hello."}, {"who": "olenka", "text": "I have a habit."}],
        )
        check(validate._vo(story, 6, 10, [], ["girl", "olenka"]) == [], "a character speaks")
        check(
            validate._vo(story, 6, 10, ["p1"], ["olenka"]) == [], "beside the film's people too"
        )
        said = validate._vo(story, 6, 10, [], ["girl"])
        check(
            said and all("olenka" in x for x in said), "a name not in the cast is still refused", said
        )
        own = {**story, "tts": "elevenlabs", "voice": "a1B2c3D4e5F6g7H8i9J0", "model": "eleven_v3"}
        said = validate._vo(own, 6, 10, [], ["olenka"])
        check(
            len(said) == 1 and "speaks for nobody else" in said[0],
            "an own-voice film refuses a character's voice too",
            said,
        )
        # an approved line is filed under the voice that said it: a character's under its own
        check(library._voice_of(story)["voice"] == "Sadachbia", "a narrator's line: the narrator")
        check(library._voice_of(story, "olenka")["voice"] == "Leda", "a character's: its voice")
        check(library._voice_of(story, "nobody")["voice"] == "Sadachbia", "an unknown: narrator")

    # the drawing step, head-rig stubbed: p1 draws; p2 is refused, then refused as a sticker too
    calls = []

    async def fake_run(argv, cwd, env, timeout, on_line=None, jobs=None):
        with open(os.path.join(cwd, "sketch.json"), encoding="utf-8") as fh:
            heads = json.load(fh)["heads"]
        calls.append({k: v["look"] for k, v in heads.items()})
        os.makedirs(os.path.join(cwd, "rigs", "p1"), exist_ok=True)
        with open(os.path.join(cwd, "rigs", "p1", "rig.json"), "w") as fh:
            fh.write("{}")
        return 1, [
            "  p2           %s: NOT BUILT -- the image model refused to draw gen_base.png"
            % heads["p2"]["look"]
        ]

    procs.run = fake_run
    got = await agent.draw_people(f)
    check(
        got["p1"]["state"] == "ready"
        and got["p2"]["state"] == "failed"
        and "refused" in got["p2"]["why"]
        and calls == [{"p1": "felt", "p2": "felt"}, {"p1": "felt", "p2": "sticker"}],
        "a refused person is tried once more as a sticker, then reported",
        (got, calls),
    )
    check(os.path.exists(f.path("rigs", "ready.json")), "ready.json written")
    t = Tools(f, server.SCHED, lambda ev: None)
    note = await t.people_ready()
    check(
        "p2 could not be drawn" in note
        and "SK.image('p2'" in note
        and "p1" not in note.split("p2")[0][-5:],
        "the picture tools tell Claude who could not be drawn, once",
        note,
    )
    check(await t.people_ready() == "", "and only once")

    print("\n%d failed" % len(bad) if bad else "\nall passed")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
