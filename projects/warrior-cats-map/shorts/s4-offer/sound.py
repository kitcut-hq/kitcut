"""Write score.json and sfx.json for Short 4 of the map films ("The real reason Rusty left home") from its voice timeline.

Every cue sits on the word film.js hangs its picture on, so a re-recorded line moves its sound too. The music is the
series' own, played quietly under the narrator: the garden theme for his fence and the goodbye, the Bluestar hush when
she makes her offer, a music box for the dream, tiptoe strings in the woods, at the series' 96 bpm; its kept sounds
(Rusty's bell, the leaves, the dream's pop, the crickets, the fight) are cued by name from sounds.json.

Invoke as: python projects/warrior-cats-map/shorts/s4-offer/sound.py          (after sketch-vo.py)
           python projects/warrior-cats-map/shorts/s4-offer/sound.py --list   (print the cues, write nothing)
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

    st = lambda i: by_i[i]["start"]  # noqa: E731
    T = dict(
        adv=w(0, "adventure"),
        ran=w(0, "ran"),
        cutter0=w(0, "Cutter"),
        l1=st(1),
        fought=w(1, "fought"),
        ferns=w(1, "ferns"),
        lionheart=w(1, "Lionheart"),
        l2=st(2),
        sent=w(2, "sent"),
        home=w(2, "home"),
        wrong=w(2, "wrong"),
        prey=w(2, "prey"),
        l3=st(3),
        blaze=w(3, "blaze"),
        never=w(3, "never"),
        spring=w(3, "spring"),
        scarce=w(3, "scarce"),
        clan=w(3, "Clan"),
        rusty=w(3, "Rusty"),
        fun=w(3, "fun"),
        l4=st(4),
        spoiled=w(4, "spoiled"),
        argue=w(4, "argue"),
        thinks=w(4, "thinks"),
        sorry=w(4, "sorry"),
        waiting=w(4, "waiting"),
        l5=st(5),
        watched=w(5, "watched"),
        offer=w(5, "offer"),
        join=w(5, "join"),
        l6=st(6),
        sunning=w(6, "Sunningrocks"),
        lost=w(6, "lost"),
        outnumbered=w(6, "outnumbered"),
        needs=w(6, "needs"),
        proud=w(6, "proud"),
        l7=st(7),
        cutter7=w(7, "Cutter"),
        different=w(7, "different"),
        l8=st(8),
        vet=w(8, "vet"),
        seen=w(8, "seen"),
        tabby=w(8, "tabby"),
        leaves=w(8, "leaves"),
        l9=st(9),
        paw=w(9, "paw"),
        world=w(9, "world"),
        sunhigh9=w(9, "sunhigh"),
        l10=st(10),
        dream=w(10, "dream"),
        yellow=w(10, "yellow"),
        l11=st(11),
        smudge=w(11, "Smudge"),
        begs=w(11, "begs"),
        tells=w(11, "tells"),
        cutter11=w(11, "Cutter"),
        same=w(11, "same"),
        l12=st(12),
        touch=w(12, "touch"),
        last=w(12, "last"),
        sunhigh12=w(12, "sunhigh"),
        jumps=w(12, "jumps"),
        good=w(12, "good"),
        l13=st(13),
        ten=w(13, "ten"),
        meet=w(13, "meet"),
        smell=w(13, "smell"),
        cutter13=w(13, "Cutter"),
        l14=st(14),
        nobody=w(14, "nobody"),
        sub=w(14, "Subscribe"),
        end=by_i[14]["end"],
    )
    T["step"] = T["ferns"] + 0.15
    T["leap"] = T["jumps"] - 0.05
    dur = T["end"] + 1.5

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

    def theme(name, t0, t1, only=None, every=8):
        at, t = [], t0
        while t < t1 - 1.0:
            at.append(b(t))
            t += every * 60.0 / BPM
        if at:
            ev.append(
                {"type": "theme", "theme": name, "at": at, **({"only": only} if only else {})}
            )

    beat = 60.0 / BPM
    # the claim over his fence: a harp run up to it, the garden theme under it
    notes(
        "orchestral_harp",
        0.6,
        [(0.1 + k * 0.08, n, 2, 0.6) for k, n in enumerate(["D3", "A3", "D4", "F4", "A4", "D5"])],
    )
    notes("contrabass", 0.5, [(0.1, "D1", hold(0.1, T["ran"]), 0.7)])
    theme("garden", 0.2, T["ran"], only=["clarinet", "pizzicato_strings"])
    notes("tremolo_strings", 0.3, [(T["ran"] - 0.1, "D3+F3+Ab3", hold(T["ran"], T["l1"]), 0.5)])
    notes("timpani", 0.8, [(T["ran"] - 0.1, "D2", 2, 0.9)])
    # the woods: tiptoe strings; the two step out
    tip, t, i = [], T["l1"] + 0.1, 0
    while t < T["step"] - 0.2:
        tip.append((t, ["D3", "F3", "A3", "F3"][i % 4], 0.3, 0.5))
        t += beat / 2
        i += 1
    notes("pizzicato_strings", 0.5, tip)
    notes("french_horn", 0.55, [(T["step"] - 0.1, "D3+A3", hold(T["step"], T["l2"]), 0.7)])
    ev.append({"type": "theme", "theme": "bluestar_hush", "at": [b(T["step"] + 0.2)]})
    # send him home; the wrong thing; "never enough"
    notes("pizzicato_strings", 0.6, [(T["sent"], "D3+Ab3", 1, 0.7)])
    notes(
        "xylophone",
        0.45,
        [(T["prey"] + k * 0.12, n, 0.25, 0.5) for k, n in enumerate(["A5", "C6", "E6", "A6"])],
    )
    notes("timpani", 1.0, [(T["never"], "D2", 3, 1.0)])
    notes(
        "tremolo_strings",
        0.35,
        [(T["blaze"], "D3+F3+Ab3+B3", hold(T["blaze"], T["spring"] - 0.2), 0.6)],
    )
    notes(
        "xylophone",
        0.5,
        [(T["scarce"] + k * 0.16, n, 0.25, 0.5) for k, n in enumerate(["D6", "B5", "G5", "E5"])],
    )
    notes(
        "string_ensemble_1", 0.4, [(T["clan"] - 0.2, "D2+A2+D3", hold(T["clan"], T["rusty"]), 0.45)]
    )
    notes(
        "pizzicato_strings",
        0.55,
        [
            (T["rusty"] + k * beat / 2, n, 0.3, 0.55)
            for k, n in enumerate(["D4", "F#4", "A4", "D5", "A4", "F#4"])
            if T["rusty"] + k * beat / 2 < T["l4"] - 0.2
        ],
    )
    # sorry, and what she was waiting for
    notes("clarinet", 0.45, [(T["thinks"], "A3", hold(T["thinks"], T["sorry"]), 0.5)])
    notes("string_ensemble_1", 0.45, [(T["sorry"], "D3+F#3+A3", hold(T["sorry"], T["l5"]), 0.5)])
    notes(
        "orchestral_harp",
        0.6,
        [
            (T["waiting"] - 0.2 + k * 0.07, n, 2, 0.6)
            for k, n in enumerate(["D4", "F#4", "A4", "D5"])
        ],
    )
    # she has watched him; the offer
    ev.append({"type": "theme", "theme": "bluestar_hush", "at": [b(T["l5"] + 0.1)]})
    notes(
        "french_horn", 0.6, [(T["join"] - 0.1, "D3+F#3+A3+D4", hold(T["join"], T["l6"] - 0.1), 0.8)]
    )
    notes(
        "orchestral_harp",
        0.7,
        [
            (T["join"] - 0.2 + k * 0.07, n, 3, 0.7)
            for k, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"])
        ],
    )
    # why a kittypet: Sunningrocks, the many against the few
    notes("timpani", 0.8, [(T["sunning"], "A1", 2, 0.8), (T["outnumbered"], "D2", 2, 0.9)])
    notes(
        "tremolo_strings", 0.35, [(T["lost"], "D3+F3+A3", hold(T["lost"], T["needs"] - 0.3), 0.55)]
    )
    notes(
        "string_ensemble_1", 0.4, [(T["needs"] - 0.3, "G2+D3+Bb3", hold(T["needs"], T["l7"]), 0.45)]
    )
    # what staying would cost: the Cutter, low and plain
    notes("contrabass", 0.55, [(T["l7"], "D1", hold(T["l7"], T["l8"] - 0.2), 0.7)])
    notes(
        "tremolo_strings",
        0.3,
        [(T["cutter7"] - 0.1, "D3+Eb3+Ab3", hold(T["cutter7"], T["l8"] - 0.2), 0.55)],
    )
    notes("timpani", 0.9, [(T["cutter7"] - 0.1, "D2", 3, 0.9)])
    # the vet, and Henry asleep in his cone: a lazy tuba-ish bass and a snoring clarinet
    snore, t, i = [], T["seen"] - 0.2, 0
    while t < T["l9"] - 0.4:
        snore.append((t, ["D2", "A1"][i % 2], 0.9, 0.6))
        t += beat * 1.5
        i += 1
    notes("contrabass", 0.55, snore)
    notes(
        "clarinet",
        0.4,
        [
            (T["seen"] + k * beat * 3, n, 1.6, 0.5)
            for k, n in enumerate(["F3", "E3", "F3", "E3"])
            if T["seen"] + k * beat * 3 < T["l9"] - 0.6
        ],
    )
    # a paw in each world; until sunhigh
    notes("pizzicato_strings", 0.6, [(T["paw"], "D3", 0.5, 0.7), (T["paw"] + 0.2, "A3", 0.5, 0.7)])
    notes("timpani", 0.7, [(T["world"], "A1", 1.5, 0.8)])
    notes(
        "orchestral_harp",
        0.6,
        [
            (T["sunhigh9"] - 0.2 + k * 0.08, n, 2, 0.6)
            for k, n in enumerate(["D4", "F#4", "A4", "D5", "F#5"])
        ],
    )
    # the dream: a music box; eyes in the trees
    box, t, i = [], T["l10"] + 0.2, 0
    while t < T["l11"] - 0.3:
        box.append((t, ["F5", "A5", "C6", "A5", "F5", "C5", "F5", "A5"][i % 8], 1.2, 0.5))
        t += beat * 0.75
        i += 1
    notes("music_box", 0.5, box)
    notes(
        "tremolo_strings", 0.3, [(T["yellow"] - 0.1, "F3+Ab3+C4", hold(T["yellow"], T["l11"]), 0.5)]
    )
    # the goodbye: the garden theme, then his reason
    theme("garden", T["l11"] + 0.1, T["cutter11"], only=["clarinet", "pizzicato_strings"])
    notes(
        "string_ensemble_1",
        0.4,
        [(T["cutter11"] - 0.2, "D3+F3+A3", hold(T["cutter11"], T["touch"] - 0.2), 0.5)],
    )
    notes(
        "music_box",
        0.5,
        [(T["touch"] + k * 0.25, n, 1.5, 0.5) for k, n in enumerate(["A5", "D6", "F#6", "A6"])],
    )
    notes(
        "string_ensemble_1",
        0.45,
        [(T["touch"], "D3+F#3+A3", hold(T["touch"], T["jumps"] - 0.2), 0.5)],
    )
    # sunhigh: the jump
    notes("french_horn", 0.6, [(T["leap"], "D3+A3+D4", hold(T["leap"], T["l13"] - 0.1), 0.8)])
    notes(
        "orchestral_harp",
        0.7,
        [
            (T["leap"] - 0.1 + k * 0.07, n, 3, 0.7)
            for k, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"])
        ],
    )
    notes("timpani", 0.8, [(T["leap"] + 0.55, "D2", 2, 0.8)])
    # chapter 10: he does not know his friend; the Cutter
    notes("timpani", 0.8, [(T["l13"], "A1", 2, 0.8)])
    notes(
        "tremolo_strings", 0.28, [(T["meet"], "D3+A3", hold(T["meet"], T["cutter13"] - 0.2), 0.45)]
    )
    notes(
        "clarinet",
        0.5,
        [
            (T["cutter13"] - 0.1, "D4", 1.2, 0.6),
            (T["cutter13"] + 0.5, "C4", 1.2, 0.55),
            (T["cutter13"] + 1.1, "Bb3", 2.4, 0.55),
        ],
    )
    notes(
        "string_ensemble_1",
        0.45,
        [(T["cutter13"] - 0.1, "G2+D3+Bb3", hold(T["cutter13"], T["l14"] - 0.1), 0.55)],
    )
    # next, and the ask
    notes("contrabass", 0.5, [(T["l14"], "Bb1", hold(T["l14"], T["sub"] - 0.3), 0.7)])
    notes(
        "tremolo_strings",
        0.3,
        [(T["l14"] + 0.4, "Bb3+Db4", hold(T["l14"] + 0.4, T["sub"] - 0.3), 0.5)],
    )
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
        0.5,
        [(T["sub"] - 0.2, "D2+A2+D3+F#3", hold(T["sub"] - 0.2, dur - 0.3), 0.6)],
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
        add(t - 0.12, "whoosh", -22, sec=0.3, f0=220, f1=2200, curve=0.8)

    def crickets(t0, t1):
        if t1 > t0 + 0.9:
            cues.append(
                {
                    "t": round(t0, 3),
                    "sound": "garden_cricket",
                    "times": [
                        round(t0 + k * 0.9 + (k % 3) * 0.13, 3) for k in range(int((t1 - t0) / 0.9))
                    ],
                }
            )

    sound(0.12, "rusty_bell", db=-19)
    add(T["cutter0"] - 0.05, "boom", -18, sec=0.9)
    add(T["cutter0"] - 0.1, "pop", -22, f0=420, f1=260, sec=0.1)
    crickets(0.3, T["ran"] - 0.2)
    for t in (
        T["adv"] - 0.15,
        T["ran"] - 0.15,
        T["l1"],
        T["step"] - 0.35,
        T["l2"],
        T["wrong"] - 0.25,
        T["l3"],
        T["spring"] - 0.25,
        T["clan"] - 0.25,
        T["l4"],
        T["waiting"] - 0.25,
        T["l5"],
        T["offer"] - 0.25,
        T["l6"],
        T["sunning"] - 0.25,
        T["needs"] - 0.3,
        T["l7"],
        T["l8"],
        T["l9"],
        T["l10"],
        T["l11"],
        T["touch"] - 0.25,
        T["sunhigh12"] - 0.35,
        T["l13"],
        T["meet"] - 0.35,
        T["l14"],
        T["sub"] - 0.25,
    ):
        cut(t)
    # the woods: the fight remembered, the leaves as the two step out
    for k in range(4):
        add(
            T["fought"] + k * 0.22,
            "pop",
            -22,
            (0.3 if k % 2 else -0.3),
            f0=300 + k * 90,
            f1=160,
            sec=0.09,
        )
    sound(T["fought"] + 0.1, "fight_hit", db=-20)
    sound(T["step"] - 0.3, "leaves_rustle", pan=-0.4)
    sound(T["lionheart"] - 0.4, "leaves_rustle", pan=0.4)
    crickets(T["l1"] + 0.3, T["l2"] - 0.2)
    add(T["sent"] - 0.1, "pop", -20, f0=420, f1=260, sec=0.1)
    for k in range(8):
        add(T["prey"] - 0.3 + k * 0.06, "pop", -26, f0=1200 + k * 60, f1=900, sec=0.05)
    add(T["never"], "boom", -15, sec=1.0)
    for k in range(8):
        add(T["never"] + k * 0.05, "pop", -24, f0=800, f1=400, sec=0.06)
    for k in range(7):
        add(T["scarce"] + k * 0.08, "pop", -24, f0=900 - k * 40, f1=500, sec=0.06)
    add(T["argue"] - 0.05, "zip", -22, sec=0.16, f0=1800, f1=600)
    for k in range(3):
        add(T["thinks"] + k * 0.16, "pop", -26, f0=700 + k * 120, f1=500, sec=0.06)
    add(T["sorry"] + 0.5, "pop", -20, f0=700, f1=380, sec=0.08)  # the paw print of SAID SORRY
    add(T["watched"] - 0.3, "swoosh_soft", -26, sec=0.6)
    add(T["join"] - 0.1, "boom", -19, sec=0.9)
    add(T["join"], "crinkle", -24, sec=0.8, dens=60, seed=5)
    for k in range(12):
        add(
            T["lost"] + k * 0.1,
            "pop",
            -25,
            (0.3 if k % 2 else -0.3),
            f0=500 + (k % 4) * 80,
            f1=300,
            sec=0.07,
        )
    add(T["cutter7"] - 0.1, "boom", -17, sec=1.0)
    add(T["vet"] - 0.15, "pop", -22, f0=420, f1=260, sec=0.1)
    add(T["l9"] + 0.1, "swoosh_soft", -26, sec=0.5)
    add(T["paw"] - 0.3, "pop", -20, f0=500, f1=300, sec=0.08)
    add(T["paw"] - 0.1, "pop", -20, f0=540, f1=320, sec=0.08)
    add(T["world"], "zip", -20, sec=0.18, f0=2200, f1=500)
    sound(T["l10"] + 0.1, "dream_pop", db=-19)
    crickets(T["l10"] + 0.4, T["l11"] - 0.3)
    add(T["yellow"] - 0.1, "crinkle", -26, sec=0.7, dens=40, seed=9)
    add(T["cutter11"] - 0.3, "pop", -22, f0=760, f1=340, sec=0.09)
    add(T["touch"] + 0.1, "crinkle", -26, sec=0.6, dens=40, seed=13)
    sound(T["leap"] - 0.05, "rusty_bell", db=-14)
    add(T["leap"], "whoosh", -17, sec=0.5, f0=300, f1=2400, curve=0.7)
    add(T["leap"] + 0.55, "boom", -20, sec=0.5)
    sound(T["leap"] + 0.6, "leaves_rustle", pan=-0.3)
    add(T["l13"], "boom", -17, sec=0.9)
    sound(T["smell"] - 0.6, "leaves_rustle", pan=0.3)
    add(T["smell"] - 0.1, "swoosh_soft", -25, sec=0.5)
    add(T["cutter13"] - 0.1, "boom", -20, sec=0.8)
    add(T["sub"] - 0.25, "pop", -22, f0=700, f1=380, sec=0.08)
    add(T["end"] - 0.45, "pop", -18, f0=500, f1=300, sec=0.07)
    sound(T["end"] - 0.3, "rusty_bell", db=-12)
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
