"""Write score.json and sfx.json for Short 2, "Only two cats heard the prophecy", from its voice timeline.

Every cue sits on the word film.js hangs its picture on, so a re-recorded line moves its sound too.
The music is the series' own and plays quietly: the prophecy theme when the prophecy is spoken (the
hook, "It does." and the star), a harp over the night camp, Bluestar's hush when her eyes flash, the garden theme
in Twolegplace and at the fence, a music box over Rusty's dream, at the series' 96 bpm. Its kept
sounds (the StarClan sign, Rusty's bell, the cricket) are cued by name from sounds.json. When
Spottedleaf is killed everything stops but one low note.

Invoke as: python projects/warrior-cats-map/shorts/s2-prophecy/sound.py          (after sketch-vo.py)
           python projects/warrior-cats-map/shorts/s2-prophecy/sound.py --list   (print the cues, write nothing)
"""

import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BPM = 96


def main():
    with open(os.path.join(HERE, "audio", "vo", "timeline.json"), encoding="utf-8") as f:
        by_i = {ln["i"]: ln for ln in json.load(f)["lines"]}

    def norm(s):
        return re.sub(r"[^\w$]", "", s.lower().replace("'", "").replace("’", ""))

    def w(li, word, n=0):
        hits = [
            x["s"]
            for x in by_i[li].get("words") or []
            if norm(x.get("text") or x.get("w") or "") == norm(word)
        ]
        return hits[n] if len(hits) > n else by_i[li]["start"]

    def b(t):  # seconds -> beats
        return round(t * BPM / 60.0, 3)

    T = dict(
        proph0=w(0, "prophecy"),
        one0=w(0, "one"),
        rusty0=w(0, "rusty"),
        watch=by_i[1]["start"],
        steps=w(1, "steps"),
        shaft=w(1, "shaft"),
        blazes=w(1, "blazes"),
        names=by_i[2]["start"],
        firepaw=w(2, "firepaw"),
        but9=w(2, "but"),
        flash=w(2, "flash"),
        means=w(2, "means"),
        does=by_i[3]["start"],
        night=w(3, "go"),
        lost1=w(3, "lost"),
        leader1=w(3, "bluestar"),
        never=w(4, "never"),
        until=w(4, "until"),
        worse=by_i[5]["start"],
        lostB=w(5, "lost"),
        spring=w(5, "spring"),
        fewer=w(5, "fewer"),
        without=w(5, "without"),
        survive=w(5, "survive"),
        beside=by_i[6]["start"],
        spot=w(6, "spottedleaf"),
        treating=w(6, "treating"),
        together=w(6, "together"),
        starclan=w(6, "starclan"),
        shooting=by_i[7]["start"],
        bristles=w(7, "bristles"),
        itis=w(7, "its"),
        fire=w(7, "fire"),
        clan=w(7, "clan"),
        fireQ=by_i[8]["start"],
        every=w(8, "every"),
        how=w(8, "how"),
        dunno=w(8, "spottedleaf"),
        but6=w(8, "but"),
        wrong=w(8, "wrong"),
        here=by_i[9]["start"],
        forest=w(9, "forest"),
        ginger=w(9, "ginger"),
        rusty=w(9, "rusty"),
        asleep=w(9, "asleep"),
        dreaming=w(9, "dreaming"),
        wont=by_i[10]["start"],
        hear=w(10, "hear"),
        chapter=w(10, "chapter"),
        spot10=w(10, "spottedleaf"),
        soon=w(10, "soon"),
        killed=w(10, "killed"),
        last=by_i[11]["start"],
        only=w(11, "only"),
        named=w(11, "named"),
        next=by_i[12]["start"],
        jumps=w(12, "jumps"),
        sub=w(12, "subscribe"),
        end=by_i[12]["end"],
    )
    dur = T["end"] + 1.5
    beat = 60.0 / BPM

    ev = []

    def notes(inst, vel, items, **kw):
        ev.append(
            {
                "inst": inst,
                "vel": vel,
                "notes": "; ".join("%g %s %g %g" % (b(t), n, d, v) for t, n, d, v in items),
                **kw,
            }
        )

    def hold(t0, t1):
        return round(max(0.25, (t1 - t0) * BPM / 60.0), 2)

    def theme(name, t, only=None):
        e = {"type": "theme", "theme": name, "at": [b(t)]}
        if only:
            e["only"] = only
        ev.append(e)

    # the hook: a low pedal under the two of them; the prophecy's chord as it is named
    notes("contrabass", 0.45, [(0.05, "D1", hold(0.05, T["watch"]), 0.6)])
    notes(
        "orchestral_harp",
        0.5,
        [(0.1 + k * 0.09, n, 2, 0.55) for k, n in enumerate(["D3", "A3", "D4", "F4", "A4"])],
    )
    theme("prophecy", T["proph0"] - 0.1)
    notes("timpani", 0.7, [(T["rusty0"] - 0.05, "D2", 2, 0.8)])
    # "It does.": the prophecy's chord under her flashing eyes; then back to the night (a rewind), Sunningrocks lost, the night camp
    theme("prophecy", T["does"] - 0.05)
    ev.append(
        {
            "inst": "string_ensemble_1",
            "vel": 0.3,
            "swell": [1.0, 0.2],
            "notes": "%g D4+A4+D5 %g" % (b(T["night"] - 0.1), hold(T["night"] - 0.1, T["lost1"])),
        }
    )
    notes("timpani", 0.8, [(T["night"], "A1", 2, 0.9), (T["lost1"], "D2", 2, 0.9)])
    notes(
        "string_ensemble_1", 0.4, [(T["night"], "D2+A2+D3", hold(T["night"], T["leader1"]), 0.55)]
    )
    arp, t, i = [], T["leader1"], 0
    seq = [
        "D3",
        "A3",
        "D4",
        "F4",
        "A4",
        "F4",
        "D4",
        "A3",
        "Bb2",
        "F3",
        "Bb3",
        "D4",
        "F4",
        "D4",
        "Bb3",
        "F3",
    ]
    while t < T["until"] - 0.2:
        arp.append((t, seq[i % 16], 2, 0.45))
        t += beat / 2
        i += 1
    notes("orchestral_harp", 0.45, arp)
    notes(
        "string_ensemble_1",
        0.35,
        [(T["leader1"], "D3+F3+A3", hold(T["leader1"], T["until"]), 0.45)],
    )
    # until tonight: a drum and a cold tremolo; the three reasons, one sour pluck each; may not survive
    notes("timpani", 0.9, [(T["until"], "D2", 3, 1.0)])
    ev.append(
        {
            "inst": "tremolo_strings",
            "vel": 0.22,
            "swell": [0.3, 1],
            "notes": "%g D3+F3+Ab3 %g" % (b(T["until"]), hold(T["until"], T["survive"])),
        }
    )
    for k, key in enumerate(("lostB", "spring", "fewer")):
        notes("pizzicato_strings", 0.6, [(T[key], ["D3+A3", "D3+Bb3", "D3+C4"][k], 1, 0.7)])
    notes(
        "string_ensemble_1",
        0.5,
        [(T["survive"], "D2+A2+D3+F3", hold(T["survive"], T["beside"] + 0.4), 0.6)],
    )
    notes("contrabass", 0.5, [(T["survive"], "D1", hold(T["survive"], T["beside"] + 0.4), 0.7)])
    # Spottedleaf, StarClan: warm strings, a music box as the stars come out
    notes(
        "string_ensemble_1",
        0.35,
        [(T["beside"] + 0.3, "F3+A3+C4", hold(T["beside"] + 0.3, T["together"]), 0.45)],
    )
    notes(
        "string_ensemble_1",
        0.35,
        [(T["together"], "Bb2+F3+Bb3+D4", hold(T["together"], T["shooting"]), 0.5)],
    )
    notes(
        "music_box",
        0.5,
        [(T["starclan"] + k * 0.3, n, 2, 0.5) for k, n in enumerate(["D5", "F5", "A5", "D6"])],
    )
    # the shooting star, the bristling fur, the prophecy
    notes(
        "orchestral_harp",
        0.6,
        [
            (T["shooting"] + 0.1 + k * 0.08, n, 2, 0.6)
            for k, n in enumerate(["D6", "A5", "F5", "D5", "A4", "F4"])
        ],
    )
    notes(
        "string_ensemble_1",
        0.4,
        [(T["shooting"], "A2+E3+A3+C#4", hold(T["shooting"], T["fire"] - 0.2), 0.55)],
    )
    ev.append(
        {
            "inst": "tremolo_strings",
            "vel": 0.25,
            "swell": [0.3, 1.1],
            "notes": "%g D4+F4+A4 %g" % (b(T["bristles"]), hold(T["bristles"], T["fire"] - 0.1)),
        }
    )
    theme("prophecy", T["fire"] - 0.1)
    notes("timpani", 1.0, [(T["fire"] - 0.03, "D2", 4, 1.0)])
    # "Fire?": questions, plucked; she doesn't know; never wrong: a warm chord
    notes(
        "pizzicato_strings",
        0.55,
        [
            (T["fireQ"], "A3", 0.5, 0.6),
            (T["every"], "D3+A3", 0.5, 0.6),
            (T["how"], "E3+Bb3", 1, 0.6),
        ],
    )
    notes("tremolo_strings", 0.25, [(T["every"], "D3+A3", hold(T["every"], T["dunno"]), 0.45)])
    notes("clarinet", 0.4, [(T["dunno"], "F4", hold(T["dunno"], T["but6"]), 0.5)])
    notes("string_ensemble_1", 0.45, [(T["but6"], "D3+F#3+A3", hold(T["but6"], T["here"]), 0.55)])
    # the answer: a rising harp out of the forest; the garden theme in Twolegplace; a music box over the dream
    notes(
        "orchestral_harp",
        0.55,
        [
            (T["here"] + k * 0.12, n, 2, 0.55)
            for k, n in enumerate(["D3", "F3", "A3", "D4", "F4", "A4", "D5"])
        ],
    )
    theme("garden", T["ginger"] - 0.05, ["clarinet", "pizzicato_strings"])
    box, t, i = [], T["dreaming"], 0
    while t < T["watch"] - 0.2:
        box.append((t, ["F5", "A5", "C6", "A5", "F5", "C5", "F5", "A5"][i % 8], 1.2, 0.5))
        t += beat * 0.75
        i += 1
    notes("music_box", 0.5, box)
    notes(
        "string_ensemble_1",
        0.35,
        [(T["dreaming"], "F3+A3+C4", hold(T["dreaming"], T["watch"]), 0.45)],
    )
    # the naming by day: a horn, a walking bass, the sunlight swelling, the blaze
    notes("french_horn", 0.5, [(T["watch"], "D3", 1.2, 0.7)])
    walk, t, i = [], T["watch"] + 0.2, 0
    while t < T["shaft"] - 0.3:
        walk.append((t, ["D2", "A2", "C3", "A2"][i % 4], 0.5, 0.55))
        t += beat
        i += 1
    notes("pizzicato_strings", 0.5, walk)
    ev.append(
        {
            "inst": "string_ensemble_1",
            "vel": 0.35,
            "swell": [0.3, 1.2],
            "notes": "%g D3+A3+D4 %g" % (b(T["shaft"] - 0.2), hold(T["shaft"] - 0.2, T["blazes"])),
        }
    )
    notes(
        "orchestral_harp",
        0.65,
        [
            (T["blazes"] - 0.1 + k * 0.07, n, 3, 0.65)
            for k, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"])
        ],
    )
    notes(
        "french_horn",
        0.6,
        [(T["firepaw"] - 0.05, "D3+F#3+A3+D4", hold(T["firepaw"], T["but9"] - 0.1), 0.8)],
    )
    notes(
        "string_ensemble_1",
        0.5,
        [(T["firepaw"] - 0.05, "D2+A2+D3+F#3+A3", hold(T["firepaw"], T["but9"] - 0.1), 0.65)],
    )
    notes("timpani", 0.85, [(T["firepaw"] - 0.05, "D2", 2, 0.9)])
    # her eyes flash: Bluestar's hush, everything else stops
    theme("bluestar_hush", T["but9"])
    notes("timpani", 0.7, [(T["does"], "A1", 2, 0.8)])
    # moons go by (one soft note a moon); chapter 19; she is killed: one low note, then nothing
    notes(
        "music_box",
        0.45,
        [
            (T["wont"] + 0.3 + k * 0.42, n, 1.5, 0.45)
            for k, n in enumerate(["A5", "F5", "D5", "A4", "F5", "D5", "A4"])
            if T["wont"] + 0.3 + k * 0.42 < T["chapter"] - 0.2
        ],
    )
    notes("string_ensemble_1", 0.3, [(T["wont"], "D3+A3", hold(T["wont"], T["chapter"]), 0.4)])
    notes("french_horn", 0.45, [(T["chapter"], "A2+E3", hold(T["chapter"], T["spot10"]), 0.55)])
    notes(
        "string_ensemble_1",
        0.35,
        [(T["spot10"], "D3+F3+A3", hold(T["spot10"], T["soon"] - 0.1), 0.45)],
    )
    # then a beat of silence; the last line under Bluestar's hush and a low pedal; the flash in her eyes
    theme("bluestar_hush", T["last"] - 0.05)
    notes("contrabass", 0.45, [(T["last"] - 0.05, "D1", hold(T["last"], T["next"] - 0.1), 0.6)])
    notes(
        "orchestral_harp",
        0.5,
        [(T["named"] - 0.05 + k * 0.07, n, 2, 0.5) for k, n in enumerate(["D4", "A4", "D5"])],
    )
    # the next Short, at his fence: the garden theme; the ask
    theme("garden", T["next"] + 0.15, ["clarinet", "pizzicato_strings"])
    notes(
        "orchestral_harp",
        0.6,
        [
            (T["sub"] - 0.25 + k * 0.08, n, 3, 0.6)
            for k, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5"])
        ],
    )
    notes(
        "string_ensemble_1",
        0.45,
        [(T["sub"] - 0.2, "D2+A2+D3+F#3", hold(T["sub"] - 0.2, dur - 0.3), 0.55)],
    )
    score = {"bpm": BPM, "drum_gain": 0.4, "events": ev}

    cues = []

    def add(t, fx, db, pan=0.0, **args):
        c = {"t": round(max(0.0, t), 3), "fx": fx, "db": db}
        if pan:
            c["pan"] = pan
        if args:
            c["args"] = args
        cues.append(c)

    def sound(t, name, **over):
        cues.append({"t": round(max(0.0, t), 3), "sound": name, **over})

    def cut(t):
        add(t - 0.12, "whoosh", -23, sec=0.3, f0=220, f1=2200, curve=0.8)

    def crickets(t0, t1):
        cues.append(
            {
                "t": round(t0, 3),
                "sound": "garden_cricket",
                "times": [
                    round(t0 + k * 0.9 + (k % 3) * 0.13, 3) for k in range(int((t1 - t0) / 0.9))
                ],
            }
        )

    beats = [
        T["watch"],
        T["steps"],
        T["names"],
        T["but9"],
        T["leader1"],
        T["spring"],
        T["fewer"],
        T["without"],
        T["beside"],
        T["together"],
        T["bristles"],
        T["fireQ"],
        T["every"],
        T["dunno"],
        T["but6"],
        T["here"],
        T["ginger"],
        T["wont"],
        T["chapter"],
        T["next"],
        T["sub"] - 0.25,
    ]
    for t in beats:
        cut(t)
    crickets(0.3, T["watch"] - 0.2)
    add(T["proph0"] - 0.2, "shimmer", -22, sec=1.4, f0=800, f1=6000)
    add(T["rusty0"] - 0.35, "pop", -22, f0=700, f1=380, sec=0.08)
    # back to the night: a rewind, then Sunningrocks lost
    add(T["night"] - 0.12, "whoosh", -17, sec=0.9, f0=2600, f1=200, curve=0.6)
    add(T["lost1"], "boom", -17, sec=0.7)
    add(T["lost1"] + 0.02, "pop", -19, f0=420, f1=200, sec=0.12)
    # the camp: the claw marks, until tonight, the reasons
    for k in range(9):
        add(T["never"] - 0.4 + k * 0.08, "pop", -28, f0=900 + k * 40, f1=600, sec=0.05)
    crickets(T["leader1"] + 0.3, T["until"] - 0.2)
    add(T["until"], "zip", -19, sec=0.18, f0=2600, f1=500)
    add(T["until"] + 0.02, "boom", -17, sec=0.8)
    for key in ("lostB", "spring", "fewer", "survive"):
        add(T[key] - 0.2, "pop", -23, f0=760, f1=340, sec=0.08)
    add(T["treating"], "crinkle", -26, sec=0.5, dens=60, seed=5)
    # StarClan, the star, the fur, the prophecy
    add(T["starclan"] - 0.2, "shimmer", -25, sec=1.6, f0=1200, f1=6000)
    sound(T["shooting"], "starclan_sign")
    add(T["bristles"], "scribble", -24, sec=0.5, seed=4, dens=1.4)
    add(T["fire"] - 0.5, "whoosh", -20, sec=0.5, f0=200, f1=1800)
    add(T["fire"], "boom", -14, sec=1.6)
    add(T["fire"], "rumble", -22, sec=2.4)
    # "Fire?", the Clans' fire crackling, the question
    add(T["fireQ"] + 0.05, "pop", -22, f0=600, f1=900, sec=0.08)
    k, t = 0, T["every"]
    while t < T["dunno"] - 0.3:
        add(t, "crinkle", -27, sec=0.22, dens=120, seed=20 + k)
        t += 0.31
        k += 1
    add(T["how"] + 0.1, "pop", -21, f0=420, f1=700, sec=0.1)
    add(T["dunno"] + 0.05, "pop", -24, f0=500, f1=300, sec=0.08)
    # out of the forest; Rusty asleep, his bell; the dream
    add(T["here"], "whoosh", -21, sec=0.9, f0=300, f1=2400, curve=0.6)
    add(T["forest"] + 0.15, "zip", -21, sec=0.2, f0=1800, f1=600)
    sound(T["ginger"] + 0.3, "rusty_bell", db=-24)
    sound(T["asleep"], "rusty_bell", db=-26)
    add(T["dreaming"] - 0.4, "swoosh_soft", -26, sec=0.6)
    # the naming: the sunlight, the blaze, the name; her eyes flash
    add(T["shaft"] - 0.2, "shimmer", -22, sec=1.4, f0=600, f1=4000)
    add(T["blazes"] - 0.1, "whoosh", -19, sec=0.6, f0=200, f1=2600)
    add(T["blazes"], "crinkle", -24, sec=1.0, dens=140, seed=9)
    add(T["firepaw"] - 0.05, "boom", -16, sec=1.0)
    add(T["flash"], "blip", -26, f=5200, sec=0.05)
    add(T["flash"] + 0.07, "blip", -28, f=6400, sec=0.05)
    # the moons; chapter 19; she is killed
    add(T["does"], "boom", -19, sec=0.8)
    add(T["does"] + 0.02, "blip", -26, f=5200, sec=0.05)
    for k in range(7):
        if T["wont"] + 0.3 + k * 0.42 < T["chapter"] - 0.2:
            add(T["wont"] + 0.3 + k * 0.42, "pop", -28, f0=900, f1=700, sec=0.05)
    add(T["chapter"] - 0.2, "swoosh_soft", -23, sec=0.6)
    add(T["killed"] + 0.15, "boom", -27, sec=1.4)
    add(T["last"] - 0.12, "whoosh", -24, sec=0.4, f0=220, f1=2200, curve=0.8)
    add(T["named"] + 0.02, "blip", -26, f=5200, sec=0.05)
    add(T["named"] + 0.09, "blip", -28, f=6400, sec=0.05)
    # the fence; the ask
    sound(T["jumps"], "rusty_bell", db=-20)
    add(T["sub"] - 0.25, "pop", -22, f0=700, f1=380, sec=0.08)
    add(T["end"] - 0.45, "pop", -18, f0=500, f1=300, sec=0.07)
    sound(T["end"] - 0.3, "rusty_bell", db=-14)
    cues.sort(key=lambda c: c["t"])

    if "--list" in sys.argv:
        for c in cues:
            print("%7.2f  %-14s %s" % (c["t"], c.get("sound") or c.get("fx"), c.get("db", "")))
        print(len(cues), "cues,", len(ev), "score events, %.1f s; nothing written" % dur)
        return
    with open(os.path.join(HERE, "score.json"), "w", encoding="utf-8") as f:
        json.dump(score, f, indent=1)
    with open(os.path.join(HERE, "sfx.json"), "w", encoding="utf-8") as f:
        json.dump(cues, f, indent=1)
    print("score.json: %d events at %d bpm; sfx.json: %d cues" % (len(ev), BPM, len(cues)))


if __name__ == "__main__":
    main()
