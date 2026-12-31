"""Write score.json and sfx.json for the map film's place 2 (Twolegplace) from the voice timeline.

Every cue sits on the word film.js hangs its picture on, so a re-recorded line moves its sound too.
The music is the series' own: its four themes, kept in sounds.json beside this file (copied from
the wide episode "Fire Alone") and played by name -- the garden theme in Twolegplace, Graypaw's
theme while he chatters, the hush when Bluestar speaks, the prophecy for the star and for "Firepaw"
-- at the series' 96 bpm, with place 1's drone, drums and strings around them. Its kept sounds
(Rusty's bell, the cricket, the fight's hits, StarClan's shimmer) are cued by name too.

Invoke as: python projects/warrior-cats-map/place2/sound.py          (after sketch-vo.py)
           python projects/warrior-cats-map/place2/sound.py --list   (print the cues, write nothing)
"""

import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BPM = 96


def main():
    with open(os.path.join(HERE, "audio", "vo", "timeline.json"), encoding="utf-8") as f:
        lines = json.load(f)["lines"]
    with open(os.path.join(HERE, "sketch.json"), encoding="utf-8") as f:
        dur = json.load(f)["duration"]
    by_i = {ln["i"]: ln for ln in lines}

    def norm(s):
        return re.sub(r"[^\w$]", "", s.lower().replace("'", "").replace("’", ""))

    def start(li):
        return by_i[li]["start"]

    def end(li):
        return by_i[li]["end"]

    def w(li, word, n=0):
        hits = [
            x["s"]
            for x in by_i[li].get("words") or []
            if norm(x.get("text") or x.get("w") or x.get("word") or "") == norm(word)
        ]
        return hits[n] if len(hits) > n else start(li)

    def b(t):  # seconds -> beats
        return round(t * BPM / 60.0, 3)

    T = dict(
        star=start(0) - 0.5,
        fire=start(0),
        clan=start(1),
        house=w(2, "house"),
        title=start(3),
        place=w(3, "place"),
        houses=w(4, "houses"),
        rusty=w(4, "rusty"),
        bowl=w(4, "bowl"),
        dreams=w(4, "dreams"),
        mice=start(5),
        post=w(7, "post"),
        smudge=start(8),
        wild=start(10),
        jumps=w(11, "jumps"),
        bell=w(11, "bell"),
        okay=start(12),
        past=start(13),
        smells=w(13, "smells"),
        crouches=w(13, "crouches"),
        jingles=w(13, "jingles"),
        gone=w(13, "gone"),
        paw=start(14),
        yowl=start(15),
        hits=w(16, "hits"),
        claws=w(16, "claws"),
        teeth=w(16, "teeth"),
        runs=w(16, "runs"),
        fight=start(17),
        spins=w(18, "spins"),
        crashes=w(18, "crashes"),
        tumbles=w(18, "tumbles"),
        kitty=start(19),
        what=start(20),
        iam=start(24),
        clancat=w(26, "clan"),
        alone=w(26, "alone"),
        blue=start(27),
        ferns=w(29, "ferns"),
        lion=w(29, "lionheart"),
        close=start(30),
        watching=w(31, "watching"),
        wits=start(32),
        still=start(34),
        mouse=start(35),
        never=start(36),
        dare=start(37),
        thought=start(38),
        home=w(38, "home"),
        sorry=start(39),
        hoping=start(40),
        wellr=start(41),
        join=start(42),
        cant=start(43),
        needs=start(44),
        remember=w(45, "remember"),
        answer=w(45, "answer"),
        worlds=start(46),
        sunhigh=start(47),
        night=start(48),
        yellow=w(48, "yellow"),
        heart=start(49),
        knew=start(50),
        morning=start(51),
        please=start(52),
        touch=w(53, "touch"),
        jumps2=w(53, "jumps"),
        waiting=start(54),
        slow=w(54, "slow"),
        fallen=w(55, "fallen"),
        pines=w(55, "pines"),
        ruts=w(55, "ruts"),
        muddy=w(55, "muddy"),
        wades=w(55, "wades"),
        ravine=w(56, "ravine"),
        gorse=w(56, "gorse"),
        camp=w(56, "camp"),
        gather=start(57),
        outsider=w(58, "outsider"),
        jeer=start(59),
        leaps=w(60, "leaps"),
        roll=w(61, "roll"),
        bites=w(61, "bites"),
        breathe=w(61, "breathe"),
        snap=start(62),
        spoken=start(63),
        shaft=w(64, "shaft"),
        blazes=w(64, "blazes"),
        named=start(65),
        named_end=end(65),
        fire2=start(66),
        hey=start(67),
        but=start(68),
        staggers=w(68, "staggers"),
        climbs=w(68, "climbs"),
        dead=start(69),
        next=start(70),
        sunning=w(70, "sunningrocks"),
        tiger=w(70, "tigerclaw"),
        ask=start(71),
    )

    # ------------------------------------------------------------------ the score
    ev = []

    def notes(inst, vel, items, **kw):
        # a sampled note dies away after a few seconds, so a long hold is struck again every 8 beats
        out = []
        for t, n, d, v in items:
            k = 0
            while d - k * 8 > 9.5:
                out.append((t + k * 8 * 60.0 / BPM, n, 8.6, v if k == 0 else v * 0.9))
                k += 1
            out.append((t + k * 8 * 60.0 / BPM, n, round(d - k * 8, 2), v if k == 0 else v * 0.9))
        ev.append(
            {
                "inst": inst,
                "vel": vel,
                "notes": "; ".join("%g %s %g %g" % (b(t), n, d, v) for t, n, d, v in out),
                **kw,
            }
        )

    def hold(t0, t1):  # a note's length in beats
        return round(max(0.25, (t1 - t0) * BPM / 60.0), 2)

    def theme(name, t0, t1, only=None, every=8):
        """The series' theme from t0, again every 8 beats while it still fits before t1."""
        at, t = [], t0
        while t + every * 60.0 / BPM <= t1 + 0.6:
            at.append(b(t))
            t += every * 60.0 / BPM
        if at:
            ev.append({"type": "theme", "theme": name, "at": at, **({"only": only} if only else {})})

    # the drone under everything, changing with the story
    notes(
        "pad_2_warm",
        0.55,
        [
            (0.0, "D2+A2", hold(0, T["house"]), 0.55),
            (T["house"], "F2+C3+A3", hold(T["house"], T["past"]), 0.4),
            (T["past"], "D2+A2", hold(T["past"], T["kitty"]), 0.55),
            (T["kitty"], "G2+D3", hold(T["kitty"], T["blue"]), 0.35),
            (T["blue"], "E2+B2", hold(T["blue"], T["wits"]), 0.5),
            (T["wits"], "F2+C3+A3", hold(T["wits"], T["never"]), 0.4),
            (T["never"], "D2+A2", hold(T["never"], T["thought"]), 0.55),
            (T["thought"], "Bb1+F2+D3", hold(T["thought"], T["remember"]), 0.42),
            (T["remember"], "D2+A2+F3", hold(T["remember"], T["night"]), 0.5),
            (T["night"], "F2+C3+A3", hold(T["night"], T["waiting"]), 0.42),
            (T["waiting"], "D2+A2", hold(T["waiting"], T["camp"]), 0.5),
            (T["camp"], "F2+C3+A3", hold(T["camp"], T["leaps"]), 0.45),
            (T["leaps"], "D2+A2", hold(T["leaps"], T["spoken"]), 0.55),
            (T["spoken"], "D2+A2+F3", hold(T["spoken"], T["but"]), 0.5),
            (T["but"], "D1+A1", hold(T["but"], T["next"]), 0.6),
            (T["next"], "D2+Ab2", hold(T["next"], T["ask"]), 0.55),
            (T["ask"], "F2+C3+A3", hold(T["ask"], dur - 0.3), 0.5),
        ],
    )
    notes(
        "sub_bass",
        0.5,
        [
            (0.0, "D1", hold(0, T["house"]), 0.45),
            (T["yowl"], "D1", hold(T["yowl"], T["kitty"]), 0.5),
            (T["but"], "D1", hold(T["but"], T["next"]), 0.6),
        ],
    )

    # 0: the star and the prophecy, in the series' own chord; a hit on the cut to the fence
    notes("celesta", 0.6, [(T["star"] + k * 0.16, n, 2, 0.6) for k, n in enumerate(["D6", "A5", "F5", "D5", "A4"])])
    ev.append({"type": "theme", "theme": "prophecy", "at": b(T["fire"] - 0.15)})
    notes("timpani", 1.0, [(T["house"] - 0.03, "D2", 3, 1.0), (T["title"] - 0.03, "F2", 3, 0.9)])
    ev.append({"type": "roll", "inst": "timpani", "note": "D2", "from": b(T["house"] - 1.0), "to": b(T["house"] - 0.06), "v0": 0.1, "v1": 0.6})
    notes(
        "string_ensemble_1",
        0.7,
        [
            (T["house"], "F3+A3+C4+F4", hold(T["house"], T["title"]), 0.7),
            (T["title"], "D3+A3+D4+F4", hold(T["title"], T["place"]), 0.85),
            (T["place"], "Bb2+F3+Bb3+D4", hold(T["place"], T["houses"] + 0.4), 0.75),
        ],
    )
    notes(
        "french_horn",
        0.7,
        [(T["title"], "D3", 1.5, 0.8), (T["title"] + 1.0, "A3", 1.5, 0.8), (T["place"], "D4", 3, 0.9)],
    )

    # Twolegplace at night: the garden theme, softly under the talk, whole between the lines
    theme("garden", T["houses"], T["smudge"])
    theme("garden", T["smudge"], T["jumps"], only=["pizzicato_strings"])
    notes("orchestral_harp", 0.6, [(T["jumps"] + k * 0.07, n, 2, 0.6) for k, n in enumerate(["F3", "A3", "C4", "F4", "A4", "C5", "F5"])])
    notes("music_box", 0.55, [(T["dreams"] + k * 0.3, n, 1.5, 0.6) for k, n in enumerate(["F5", "A5", "C6", "A5", "F5"])])

    # the hunt: tiptoe pizzicato over trembling strings; the bell gives him away
    tip, t, i = [], T["past"] + 0.3, 0
    while t < T["paw"] - 0.2:
        tip.append((t, ["D3", "F3", "A3", "F3"][i % 4], 0.3, 0.5))
        t += 60.0 / BPM
        i += 1
    notes("pizzicato_strings", 0.5, tip)
    ev.append({"inst": "tremolo_strings", "vel": 0.16, "swell": [0.3, 1], "notes": "%g D3+A3 %g" % (b(T["smells"]), hold(T["smells"], T["yowl"]))})
    notes("contrabass", 0.5, [(T["paw"], "D1", hold(T["paw"], T["yowl"]), 0.7)])

    # the ambush and the scuffle: drums until he spins round
    notes("timpani", 1.0, [(T["yowl"], "D2", 2, 1.1), (T["crashes"], "A1", 2, 1.0)])
    bars = max(1, int((T["crashes"] - T["yowl"]) * BPM / 60.0 / 4))
    ev.append({"type": "drums", "from": b(T["yowl"]), "bars": bars, "kit": {"kick": "x.....x...x.....", "rim": "....x.......x...", "shaker": "x.x.x.x.x.x.x.x."}})
    osti, t, i = [], T["yowl"], 0
    while t < T["crashes"]:
        osti.append((t, ["D3", "D3", "F3", "D3", "A3", "D3", "F3", "E3"][i % 8], 0.4, 0.75 if i % 4 == 0 else 0.5))
        t += 60.0 / BPM / 2
        i += 1
    notes("pizzicato_strings", 0.75, osti)

    # Graypaw chatters: his own theme
    theme("graypaw", T["kitty"] + 0.2, T["clancat"], only=["pizzicato_strings", "xylophone"])
    theme("graypaw", T["clancat"] - 2.6, T["clancat"] + 2.6)

    # Bluestar: the hush when she speaks, warm strings for her praise, her fury
    ev.append({"type": "theme", "theme": "bluestar_hush", "at": [b(T["blue"] - 0.1), b(T["close"])]})
    notes(
        "string_ensemble_1",
        0.6,
        [
            (T["wits"], "F3+A3+C4", hold(T["wits"], T["still"]), 0.55),
            (T["still"], "D3+F3+Bb3", hold(T["still"], T["never"]), 0.55),
            (T["thought"], "Bb2+F3+D4", hold(T["thought"], T["wellr"]), 0.5),
            (T["wellr"], "F3+A3+C4+F4", hold(T["wellr"], T["cant"]), 0.7),
            (T["needs"], "D3+F3+A3", hold(T["needs"], T["remember"]), 0.55),
        ],
    )
    ev.append({"type": "theme", "theme": "bluestar_hush", "at": b(T["never"] - 0.05)})
    notes("timpani", 1.0, [(T["never"], "D2", 2, 1.0), (T["dare"], "A1", 2, 0.8)])
    notes("orchestral_harp", 0.65, [(T["join"] + k * 0.12, n, 2, 0.6) for k, n in enumerate(["F3", "C4", "F4", "A4", "C5", "F5"])])
    notes("french_horn", 0.6, [(T["join"], "F3+C4", 2.5, 0.7)])
    notes("xylophone", 0.45, [(T["cant"] + k * 0.2, n, 0.25, 0.5) for k, n in enumerate(["D6", "B5", "G5"])])
    # "remember Bluestar's worry": the prophecy, again
    ev.append({"type": "theme", "theme": "prophecy", "at": b(T["remember"] - 0.1)})
    notes("flute", 0.5, [(T["worlds"], "A4", 2, 0.5), (T["worlds"] + 1.2, "F4", 2, 0.45)])
    notes("celesta", 0.5, [(T["sunhigh"] + k * 0.25, n, 2, 0.5) for k, n in enumerate(["C6", "A5", "F5"])])

    # the night of the dream, the morning, the goodbye
    notes("celesta", 0.55, [(T["night"] + 0.3 + k * 0.3, n, 3, 0.5) for k, n in enumerate(["F5", "A5", "C6", "F6"])])
    ev.append({"inst": "tremolo_strings", "vel": 0.12, "swell": [0.2, 1], "notes": "%g D3+Ab3 %g" % (b(T["yellow"]), hold(T["yellow"], T["heart"]))})
    notes("string_ensemble_1", 0.6, [(T["knew"], "F3+A3+C4+F4", hold(T["knew"], T["morning"]), 0.6)])
    theme("garden", T["morning"] + 0.2, T["please"], only=["clarinet", "pizzicato_strings"])
    notes("cello", 0.55, [(T["please"], "A3", 2, 0.6), (T["please"] + 1.3, "G3", 2, 0.55), (T["please"] + 2.6, "F3", 3, 0.55)])
    notes("orchestral_harp", 0.55, [(T["touch"] + k * 0.1, n, 2, 0.55) for k, n in enumerate(["F3", "A3", "C4", "F4"])])
    ev.append({"type": "gliss", "from": b(T["jumps2"] - 0.2), "to": b(T["jumps2"] + 0.5), "lo": "C4", "hi": "C6", "v0": 0.15, "v1": 0.4, "root": "F", "scale": "major"})

    # the run through the pines: drums, a driving ostinato, horn calls
    run0, run1 = T["slow"], T["camp"]
    bars = max(1, int((run1 - run0) * BPM / 60.0 / 4))
    ev.append({"type": "drums", "from": b(run0), "bars": bars, "kit": {"kick": "x...x...x...x...", "rim": "..x...x...x...x.", "shaker": "xxxxxxxxxxxxxxxx"}})
    osti, t, i = [], run0, 0
    while t < run1:
        osti.append((t, ["D3", "A3", "F3", "A3", "D3", "Bb3", "F3", "A3"][i % 8], 0.35, 0.7 if i % 4 == 0 else 0.45))
        t += 60.0 / BPM / 2
        i += 1
    notes("pizzicato_strings", 0.55, osti)
    notes(
        "french_horn",
        0.7,
        [(T["fallen"], "D3+A3", 2, 0.65), (T["pines"], "F3+C4", 2, 0.65), (T["muddy"], "G3+Bb3", 2, 0.6), (T["ravine"], "A3+C#4", 3, 0.8)],
    )
    notes("string_ensemble_1", 0.6, [(run0, "D3+A3", hold(run0, T["ravine"]), 0.6), (T["ravine"], "A2+E3+C#4", hold(T["ravine"], run1), 0.7)])

    # the camp: arrival, the gathering, the jeers, the fight, the snap
    notes("french_horn", 0.8, [(T["camp"], "F3+C4", 2, 0.9), (T["gather"], "F3", 1, 0.8), (T["gather"] + 0.6, "C4", 1, 0.8), (T["gather"] + 1.2, "F4", 2.5, 0.9)])
    notes("timpani", 0.9, [(T["gather"], "F2", 2, 0.9), (T["jeer"], "D2", 2, 0.8)])
    notes("contrabass", 0.45, [(T["outsider"], "D2", 1, 0.6), (T["outsider"] + 0.6, "Eb2", 1, 0.6), (T["jeer"], "D2", 2, 0.7)])
    fb0, fb1 = T["leaps"], T["snap"]
    bars = max(1, int((fb1 - fb0) * BPM / 60.0 / 4))
    ev.append({"type": "drums", "from": b(fb0), "bars": bars, "kit": {"kick": "x.....x...x.....", "rim": "....x.......x...", "shaker": "x.x.x.x.x.x.x.x."}})
    ev.append({"type": "roll", "inst": "timpani", "note": "D2", "from": b(T["breathe"]), "to": b(T["snap"] - 0.05), "v0": 0.15, "v1": 0.9})
    notes("tremolo_strings", 0.18, [(T["bites"], "D3+Eb3", hold(T["bites"], T["snap"]), 0.8)])
    notes("timpani", 1.0, [(T["snap"], "D2", 4, 1.2)])
    # StarClan has spoken; the shaft of sunlight; Firepaw
    notes("choir_aahs", 0.3, [(T["spoken"] + 1.0, "D4+A4", hold(T["spoken"] + 1.0, T["shaft"]), 0.5)], swell=[0.3, 1])
    notes("orchestral_harp", 0.6, [(T["shaft"] + k * 0.18, n, 2, 0.55) for k, n in enumerate(["D3", "A3", "D4", "F4", "A4", "D5"])])
    ev.append({"type": "roll", "inst": "timpani", "note": "D2", "from": b(T["blazes"]), "to": b(T["named_end"] - 0.6), "v0": 0.1, "v1": 0.7})
    ev.append({"type": "theme", "theme": "prophecy", "at": b(T["named_end"] - 0.7)})
    notes("timpani", 1.0, [(T["named_end"] - 0.72, "D2", 4, 1.1)])
    notes("french_horn", 0.8, [(T["named_end"] - 0.7, "D3", 1.2, 0.9), (T["named_end"], "A3", 1.2, 0.9), (T["fire2"] + 0.4, "D4", 3, 1.0)])
    theme("graypaw", T["hey"] - 0.1, T["hey"] + 5.1, only=["clarinet", "xylophone"])
    # the news
    ev.append({"type": "roll", "inst": "timpani", "note": "A1", "from": b(T["staggers"]), "to": b(T["dead"] - 0.05), "v0": 0.05, "v1": 0.6})
    notes("contrabass", 0.6, [(T["but"] + 0.3, "D1", hold(T["but"] + 0.3, T["next"]), 0.8)])
    notes("timpani", 1.0, [(T["dead"], "D2", 4, 1.2)])
    notes("choir_aahs", 0.32, [(T["dead"], "D4+Eb4+A4", hold(T["dead"], T["next"] + 0.5), 0.6)], swell=[0.4, 1])
    notes("french_horn", 0.7, [(T["tiger"], "D2+Ab2", 4, 0.9)])
    notes("string_ensemble_1", 0.6, [(T["next"], "D2+A2+F3", hold(T["next"], T["ask"]), 0.7)])
    # the close: the garden theme, once more, as a question
    theme("garden", T["ask"], dur, only=["clarinet", "pizzicato_strings"])
    notes("string_ensemble_1", 0.6, [(T["ask"], "F3+A3+C4+F4", hold(T["ask"], dur - 0.3), 0.6)])
    score = {"bpm": BPM, "drum_gain": 0.4, "events": ev}

    # ------------------------------------------------------------------ the effects
    cues = []

    def add(t, fx, db, pan=0.0, **args):
        c = {"t": round(max(0.0, t), 3), "fx": fx, "db": db}
        if pan:
            c["pan"] = pan
        if args:
            c["args"] = args
        cues.append(c)

    def sound(t, name, **over):  # one of the series' kept sounds (sounds.json), by name
        cues.append({"t": round(max(0.0, t), 3), "sound": name, **over})

    def travel(t, sec, db=-22, pan=0.0):
        add(t, "whoosh", db, pan, sec=sec, f0=180, f1=1500, curve=0.8)

    def hit(t, s=1.0, pan=0.0):
        sound(t, "fight_hit", db=round(-15 + (s - 1) * 6, 1), pan=pan)
        add(t + 0.02, "zip", -21 + (s - 1) * 6, pan, sec=0.16, f0=2400, f1=500)

    def card(t):  # a portrait card slides in
        add(t - 0.1, "swoosh_soft", -27, sec=0.35)

    # the star, the prophecy, the cut to the fence, the title
    sound(T["star"], "starclan_sign")
    add(T["house"] - 0.2, "whoosh", -20, sec=0.3, f0=300, f1=3200)
    add(T["house"], "boom", -15, sec=1.1)
    add(T["house"] + 0.1, "chime", -22, 0.3, sec=1.6, freqs=[1568, 2349, 3136])
    add(T["title"] - 0.1, "swoosh_soft", -24, sec=0.6)
    for k in range(12):
        add(T["place"] + k * 0.075, "tick", -30, (k - 5.5) / 8)
    # Twolegplace at night: crickets, the bowl, the dream, the post, the jump and the bell
    cues.append({"t": round(T["houses"], 3), "sound": "garden_cricket", "times": [round(T["houses"] + k * 0.9 + (k % 3) * 0.13, 3) for k in range(int((T["past"] - T["houses"]) / 0.9))]})
    add(T["rusty"] - 0.15, "pop", -23, 0.2, f0=760, f1=340, sec=0.09)
    add(T["bowl"], "clink", -25, 0.3, sec=0.4, freqs=[900, 1350, 2100], tau=0.08)
    sound(T["dreams"] + 0.6, "dream_pop", db=-24)
    sound(T["post"] - 0.1, "rusty_bell")
    add(T["post"] + 0.4, "thunk", -24, -0.2, sec=0.2)
    for k in (8, 10, 52):
        card(start(k))
    sound(T["jumps"] + 0.1, "rusty_bell", db=-18)
    sound(T["bell"] + 0.05, "rusty_bell", db=-16)
    add(T["jumps"] + 0.55, "thunk", -21, -0.3, sec=0.25)
    sound(T["okay"] + 0.4, "leaves_rustle")
    # the hunt
    sound(T["crouches"], "leaves_rustle", db=-30)
    sound(T["jingles"] + 0.05, "rusty_bell", db=-15)
    add(T["jingles"] + 0.15, "swoosh_soft", -26, 0.4, sec=0.4)
    for dt in (0.0, 0.25, 0.55, 0.8):
        sound(T["paw"] + dt, "leaves_rustle", db=-27, pan=0.5)
    # the ambush
    add(T["yowl"] - 0.15, "whoosh", -20, 0.4, sec=0.3, f0=400, f1=2600)
    hit(T["yowl"] + 0.2, 1.4)
    add(T["claws"], "zip", -17, sec=0.2, f0=3200, f1=500)
    add(T["teeth"], "zip", -18, sec=0.2, f0=2800, f1=600)
    sound(T["runs"], "claw_skid", db=-22)
    sound(T["spins"], "claw_skid")
    hit(T["crashes"], 1.2)
    add(T["tumbles"], "boing", -24, f0=420, f1=180, sec=0.4)
    add(T["what"] + 0.05, "pop", -24, 0.3, f0=900, f1=500, sec=0.08)
    # the Clan cats step out
    sound(T["alone"], "leaves_rustle", db=-24, pan=-0.4)
    sound(T["ferns"], "leaves_rustle", db=-24, pan=-0.4)
    for k in (27, 30, 32, 34, 36, 41, 43, 57, 59, 63, 65, 67):
        card(start(k))
    add(T["never"], "boom", -16, sec=0.9)
    travel(T["close"] + 0.4, 1.0, -24, 0.4)
    travel(T["home"], 0.9, -25, 0.5)
    travel(T["remember"], 1.4, -21)
    add(T["answer"], "shimmer", -24, sec=1.2, f0=900, f1=4200)
    add(T["sunhigh"] + 0.8, "chime", -24, sec=1.4, freqs=[1175, 1760, 2637])
    # the dream, the morning
    sound(T["yellow"], "starclan_sign", db=-30)
    add(T["morning"], "swoosh_soft", -22, sec=1.2)
    cues.append({"t": round(T["morning"] + 0.5, 3), "fx": "blip", "db": -32, "args": {"f": 3800, "sec": 0.05}, "times": [round(T["morning"] + 0.5 + k * 0.21, 3) for k in range(5)]})
    add(T["touch"] + 0.2, "chime", -26, sec=1.2, freqs=[1568, 2093])
    sound(T["jumps2"], "rusty_bell", db=-19)
    add(T["jumps2"] + 0.5, "thunk", -22, sec=0.25)
    # the run
    travel(T["slow"], 1.0, -21, -0.3)
    for k in range(int((T["camp"] - T["slow"]) / 0.32)):
        sound(T["slow"] + k * 0.32, "leaves_rustle", db=-31, pan=((k % 3) - 1) * 0.3)
    add(T["fallen"] + 0.2, "thunk", -22, sec=0.25)
    add(T["ruts"], "rumble", -24, sec=1.4)
    for k in range(4):
        add(T["wades"] + k * 0.3, "swoosh_soft", -24, sec=0.35)
    add(T["ravine"], "swoosh_soft", -23, sec=0.5)
    add(T["gorse"], "scribble", -27, sec=0.5, seed=5)
    # the camp
    add(T["camp"] + 0.3, "scribble", -28, sec=0.55, seed=7)
    cues.append({"t": round(T["outsider"], 3), "fx": "crinkle", "db": -26, "args": {"sec": 1.6, "dens": 60, "seed": 4}})
    add(T["jeer"], "thunk", -20, sec=0.3)
    add(T["leaps"], "whoosh", -19, sec=0.35, f0=500, f1=2600)
    hit(T["leaps"] + 0.4, 1.3)
    k, t = 0, T["roll"]
    while t < T["snap"] - 0.2:
        hit(t, 0.5 + (k % 3) * 0.08, ((k % 3) - 1) * 0.3)
        t += 0.42
        k += 1
    add(T["bites"], "zip", -18, sec=0.3, f0=600, f1=200)
    add(T["snap"], "boom", -11, sec=1.4)
    add(T["snap"], "clink", -14, sec=0.8, freqs=[3100, 4650, 6200], tau=0.2)
    add(T["snap"] + 0.03, "crash", -22, sec=1.2)
    sound(T["snap"] + 0.4, "rusty_bell", db=-20)
    sound(T["spoken"] + 1.0, "starclan_sign", db=-22)
    add(T["shaft"], "shimmer", -21, sec=1.6, f0=700, f1=5200)
    add(T["blazes"], "rumble", -22, sec=2.0)
    add(T["named_end"] - 0.7, "boom", -13, sec=1.6)
    add(T["named_end"] - 0.7, "shimmer", -20, sec=1.8, f0=900, f1=6000)
    # the news
    add(T["but"], "whoosh", -22, sec=0.4, f0=1500, f1=200)
    for k in range(6):
        add(T["staggers"] + k * 0.45, "thunk", -27, 0.3, sec=0.2)
    add(T["dead"], "boom", -11, sec=1.8)
    add(T["dead"], "thunk", -13, sec=0.5)
    travel(T["next"] + 0.1, 1.6, -19, -0.4)
    add(T["tiger"] - 0.05, "boom", -17, sec=1.2)
    add(T["ask"], "chime", -23, sec=2.0)
    cues.sort(key=lambda c: c["t"])

    if "--list" in sys.argv:
        for c in cues:
            print("%7.2f  %-14s %s" % (c["t"], c.get("sound") or c.get("fx"), c.get("db", "")))
        print(len(cues), "cues,", len(ev), "score events; nothing written")
        return
    with open(os.path.join(HERE, "score.json"), "w", encoding="utf-8") as f:
        json.dump(score, f, indent=1)
    with open(os.path.join(HERE, "sfx.json"), "w", encoding="utf-8") as f:
        json.dump(cues, f, indent=1)
    print("score.json: %d events at %d bpm; sfx.json: %d cues" % (len(ev), BPM, len(cues)))


if __name__ == "__main__":
    main()
