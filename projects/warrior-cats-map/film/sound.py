"""Write score.json and sfx.json for the map film's pilot from the voice timeline.

Every cue sits on the word film.js hangs its picture on, so a re-recorded line moves its sound
too. The score is in D minor at 90 bpm: a drone and timpani under the three teases, strings for
the title and the four Clans, harp by day at Sunningrocks, drums and low strings for the battle,
a held chord for the prophecy and a music box for Rusty.

Invoke as: python projects/warrior-cats-map/film/sound.py          (after sketch-vo.py)
           python projects/warrior-cats-map/film/sound.py --list   (print the cues, write nothing)
"""

import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BPM = 90
DUR = 72.0


def main():
    with open(os.path.join(HERE, "audio", "vo", "timeline.json"), encoding="utf-8") as f:
        lines = json.load(f)["lines"]

    def norm(s):
        return re.sub(r"[^\w$]", "", s.lower().replace("'", "").replace("’", ""))

    def w(li, word, n=0):
        return [x["s"] for x in lines[li]["words"] if norm(x["text"]) == norm(word)][n]

    def b(t):  # seconds -> beats
        return round(t * BPM / 60.0, 3)

    T = dict(
        murder=w(1, "a"),
        kits=w(2, "a"),
        proph=w(3, "and"),
        title=w(4, "this"),
        into=w(4, "into"),
        four=w(5, "four"),
        thunder=w(5, "thunderclan"),
        river=w(5, "riverclan"),
        wind=w(5, "windclan"),
        shadow=w(5, "shadowclan"),
        fly=w(6, "and"),
        here=w(6, "here"),
        sun=w(6, "sunningrocks"),
        boulders=w(7, "boulders"),
        hunts=w(7, "thunderclan"),
        says=w(7, "riverclan"),
        theirs=w(7, "theirs"),
        night=w(8, "so"),
        moon=w(8, "half"),
        oak=w(8, "oakheart"),
        take=w(8, "take"),
        red=w(9, "redtail"),
        fights=w(9, "fights"),
        tiger=w(9, "tigerclaw"),
        more=w(10, "more"),
        swim=w(10, "swimming"),
        outnum=w(11, "outnumbered"),
        retreat=w(11, "redtail"),
        lostw=w(11, "sunningrocks"),
        lost=w(11, "lost"),
        camp=w(12, "back"),
        spot=w(12, "spottedleaf"),
        star=w(12, "shooting"),
        fire=w(13, "fire"),
        clan=w(13, "clan"),
        but=w(14, "but"),
        forest=w(14, "forest"),
        rusty=w(14, "rusty"),
        hereb=w(14, "here"),
        next=w(15, "next"),
        jumps=w(15, "jumps"),
        fence=w(15, "fence"),
    )

    # ------------------------------------------------------------------ the score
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

    def hold(t0, t1):  # a note's length in beats
        return round((t1 - t0) * BPM / 60.0, 2)

    # a drone under everything, changing root with the story
    notes(
        "pad_2_warm",
        0.6,
        [
            (0.0, "D2+A2", hold(0, T["title"]), 0.5),
            (T["title"], "D2+A2+F3", hold(T["title"], T["four"]), 0.55),
            (T["four"], "Bb1+F2+D3", hold(T["four"], T["fly"]), 0.5),
            (T["fly"], "F2+C3+A3", hold(T["fly"], T["night"]), 0.42),
            (T["night"], "D2+A2", hold(T["night"], T["camp"]), 0.62),
            (T["camp"], "G2+D3+Bb3", hold(T["camp"], T["fire"]), 0.45),
            (T["fire"], "D2+A2+F3", hold(T["fire"], T["but"]), 0.6),
            (T["but"], "Bb1+F2+D3", hold(T["but"], T["rusty"]), 0.45),
            (T["rusty"], "F2+C3+A3", hold(T["rusty"], DUR - 0.4), 0.5),
        ],
    )
    notes(
        "sub_bass",
        0.5,
        [
            (0.0, "D1", hold(0, T["title"]), 0.5),
            (T["night"], "D1", hold(T["night"], T["camp"] - 1), 0.55),
        ],
    )
    # the three teases and the title: timpani on each cut, strings rising into the title
    notes(
        "timpani",
        0.9,
        [
            (T["murder"] - 0.03, "D2", 2, 1.0),
            (T["kits"] - 0.03, "A1", 2, 0.85),
            (T["proph"] - 0.03, "F2", 2, 0.85),
            (T["title"] - 0.04, "D2", 4, 1.1),
        ],
    )
    ev.append(
        {
            "type": "roll",
            "inst": "timpani",
            "note": "D2",
            "from": b(T["proph"] + 1.2),
            "to": b(T["title"] - 0.1),
            "v0": 0.1,
            "v1": 0.7,
        }
    )
    notes(
        "string_ensemble_1",
        0.7,
        [
            (0.1, "D3+A3", hold(0.1, T["murder"]), 0.45),
            (T["murder"], "D3+F3+A3", hold(T["murder"], T["kits"]), 0.6),
            (T["kits"], "D3+F3+Bb3", hold(T["kits"], T["proph"]), 0.6),
            (T["proph"], "E3+A3+C#4", hold(T["proph"], T["title"]), 0.75),
            # the theme, as the title lands and the Clans are named
            (T["title"], "D3+A3+D4+F4", hold(T["title"], T["into"] + 1.2), 0.9),
            (T["into"] + 1.2, "Bb2+F3+Bb3+D4", hold(T["into"] + 1.2, T["four"]), 0.8),
            (T["four"], "F3+A3+C4+F4", hold(T["four"], T["thunder"]), 0.7),
            (T["thunder"], "D3+F3+A3+D4", hold(T["thunder"], T["river"]), 0.8),
            (T["river"], "Bb2+D3+F3+Bb3", hold(T["river"], T["wind"]), 0.8),
            (T["wind"], "C3+E3+G3+C4", hold(T["wind"], T["shadow"]), 0.8),
            (T["shadow"], "A2+E3+A3+C#4", hold(T["shadow"], T["fly"] + 0.3), 0.9),
        ],
    )
    notes(
        "french_horn",
        0.7,
        [
            (T["title"], "D3", 1.5, 0.8),
            (T["title"] + 1.0, "A3", 1.5, 0.8),
            (T["into"] + 0.2, "D4", 3, 0.95),
            (T["into"] + 2.2, "C4", 1, 0.7),
            (T["into"] + 2.9, "Bb3", 2.5, 0.7),
        ],
    )
    notes(
        "timpani",
        0.7,
        [
            (T[k] - 0.02, n, 1.5, 0.75)
            for k, n in (("thunder", "D2"), ("river", "Bb1"), ("wind", "C2"), ("shadow", "A1"))
        ],
    )
    # day at Sunningrocks: harp and pizzicato, bright
    t = T["sun"]
    harp, piz = [], []
    chords = [
        ("F3", "A3", "C4", "F4"),
        ("D3", "F3", "A3", "D4"),
        ("Bb2", "D3", "F3", "Bb3"),
        ("C3", "E3", "G3", "C4"),
    ]
    i = 0
    while t < T["night"] - 0.4:
        ch = chords[(i // 4) % 4]
        harp.append((t, ch[i % 4], 1.5, 0.55 if i % 4 else 0.75))
        if i % 2 == 0:
            piz.append((t, ch[0].replace("3", "2").replace("2", "2"), 0.5, 0.5))
        t += 60.0 / BPM / 2
        i += 1
    notes("orchestral_harp", 0.7, harp)
    notes("pizzicato_strings", 0.5, piz)
    notes(
        "flute",
        0.5,
        [
            (T["boulders"], "A4", 2, 0.5),
            (T["boulders"] + 1.4, "C5", 1, 0.5),
            (T["hunts"], "D5", 2.5, 0.55),
            (T["says"], "Bb4", 1.5, 0.5),
            (T["theirs"] - 0.3, "A4", 2.5, 0.5),
        ],
    )
    # night: low strings, a heartbeat, then the battle
    notes(
        "string_ensemble_1",
        0.7,
        [
            (T["night"], "D2+A2+D3", hold(T["night"], T["oak"]), 0.7),
            (T["oak"], "D2+A2+Eb3", hold(T["oak"], T["red"] - 0.4), 0.85),
            (T["red"] - 0.4, "D2+A2+F3", hold(T["red"] - 0.4, T["tiger"]), 0.9),
            (T["tiger"], "Bb1+F2+D3", hold(T["tiger"], T["more"]), 0.95),
            (T["more"], "G2+D3+Bb3", hold(T["more"], T["outnum"]), 0.9),
            (T["outnum"], "A2+E3+A3+C#4", hold(T["outnum"], T["lost"]), 1.0),
            (T["lost"], "D2+A2+D3+F3", hold(T["lost"], T["camp"] + 0.6), 0.9),
        ],
    )
    notes("timpani", 0.8, [(T["night"] + k * (60.0 / BPM) * 2, "D2", 1, 0.45) for k in range(0, 4)])
    osti, t, i = [], T["red"] - 0.4, 0
    pat = ["D3", "D3", "F3", "D3", "A3", "D3", "F3", "E3"]
    while t < T["lost"] - 0.15:
        osti.append((t, pat[i % 8], 0.4, 0.75 if i % 4 == 0 else 0.5))
        t += 60.0 / BPM / 2
        i += 1
    notes("pizzicato_strings", 0.75, osti)
    bars = int((T["lost"] - T["fights"]) * BPM / 60.0 / 4)
    ev.append(
        {
            "type": "drums",
            "from": b(T["fights"]),
            "bars": max(1, bars),
            "kit": {
                "kick": "x.....x...x.....",
                "rim": "....x.......x...",
                "shaker": "x.x.x.x.x.x.x.x.",
            },
        }
    )
    notes(
        "french_horn",
        0.8,
        [
            (T["fights"], "D3+A3", 2, 0.9),
            (T["tiger"] + 0.3, "F3+Bb3", 2, 1.0),
            (T["outnum"], "E3+A3", 2.5, 0.9),
        ],
    )
    ev.append(
        {
            "type": "roll",
            "inst": "timpani",
            "note": "A1",
            "from": b(T["retreat"]),
            "to": b(T["lost"] - 0.05),
            "v0": 0.15,
            "v1": 0.9,
        }
    )
    notes(
        "timpani",
        1.0,
        [(T["fights"], "D2", 2, 1.0), (T["tiger"] + 0.3, "Bb1", 2, 1.0), (T["lost"], "D2", 4, 1.2)],
    )
    # the camp, the star, the prophecy
    notes(
        "celesta",
        0.6,
        [(T["star"] + k * 0.16, n, 2, 0.6) for k, n in enumerate(["D6", "A5", "F5", "D5", "A4"])],
    )
    notes(
        "string_ensemble_1",
        0.7,
        [
            (T["camp"] + 0.6, "G3+Bb3+D4", hold(T["camp"] + 0.6, T["fire"] - 0.3), 0.6),
            (T["fire"] - 0.3, "D3+A3+D4+F4+A4", hold(T["fire"] - 0.3, T["but"] + 0.3), 1.0),
        ],
    )
    ev.append(
        {
            "type": "roll",
            "inst": "timpani",
            "note": "D2",
            "from": b(T["fire"] - 1.3),
            "to": b(T["fire"] - 0.05),
            "v0": 0.1,
            "v1": 0.8,
        }
    )
    notes("timpani", 1.0, [(T["fire"] - 0.03, "D2", 4, 1.1)])
    notes(
        "french_horn",
        0.8,
        [(T["fire"], "D3", 1.2, 0.9), (T["fire"] + 0.8, "A3", 1.2, 0.9), (T["clan"], "D4", 3, 1.0)],
    )
    # Rusty: warm, small, a question left open
    notes(
        "string_ensemble_1",
        0.6,
        [
            (T["but"] + 0.3, "Bb2+F3+D4", hold(T["but"] + 0.3, T["rusty"]), 0.55),
            (T["rusty"], "F3+A3+C4", hold(T["rusty"], T["next"]), 0.6),
            (T["next"], "C3+G3+E4", hold(T["next"], T["fence"]), 0.7),
            (T["fence"], "F3+C4+F4+A4", hold(T["fence"], DUR - 0.5), 0.8),
        ],
    )
    notes(
        "music_box",
        0.7,
        [
            (T["rusty"] + k * 0.3, n, 1.5, 0.7)
            for k, n in enumerate(["F5", "A5", "C6", "A5", "F5", "C6", "A5"])
        ],
    )
    notes(
        "orchestral_harp",
        0.7,
        [
            (T["next"] + k * 0.22, n, 2, 0.65)
            for k, n in enumerate(["C3", "G3", "C4", "E4", "G4", "C5"])
        ]
        + [
            (T["fence"] + k * 0.16, n, 3, 0.7)
            for k, n in enumerate(["F3", "C4", "F4", "A4", "C5", "F5"])
        ],
    )
    notes("timpani", 0.9, [(T["fence"], "F2", 3, 0.9)])
    score = {"bpm": BPM, "drum_gain": 0.5, "events": ev}

    # ------------------------------------------------------------------ the effects
    cues = []

    def add(t, fx, db, pan=0.0, **args):
        c = {"t": round(max(0.0, t), 3), "fx": fx, "db": db}
        if pan:
            c["pan"] = pan
        if args:
            c["args"] = args
        cues.append(c)

    def cut(t, db=-15):  # a hard cut onto a word
        add(t - 0.22, "whoosh", db - 6, sec=0.3, f0=300, f1=3200)
        add(t, "boom", db, sec=1.1)
        add(t, "thunk", db - 2, sec=0.4)

    def travel(t, sec, db=-22, pan=0.0):  # the camera crossing the map
        add(t, "whoosh", db, pan, sec=sec, f0=180, f1=1500, curve=0.8)

    def hit(t, s=1.0, pan=0.0):  # a blow
        add(t, "thunk", -15 + (s - 1) * 6, pan, sec=0.3)
        add(t + 0.02, "zip", -21 + (s - 1) * 6, pan, sec=0.16, f0=2400, f1=500)
        add(t, "crash", -27 + (s - 1) * 6, pan, sec=0.7)

    # 0: the pins, the three teases, the title
    add(0.0, "swoosh_soft", -24, sec=0.7)
    for k in range(12):
        add(
            max(0.0, 0.13 * k - 0.3),
            "pop",
            -27,
            (k % 5 - 2) * 0.25,
            f0=700 + 40 * k,
            f1=320,
            sec=0.07,
        )
    cut(T["murder"] - 0.05, -13)
    add(T["murder"] + 0.1, "zip", -17, sec=0.2, f0=3200, f1=500)
    cut(T["kits"] - 0.05)
    for k in range(6):
        add(T["kits"] + 0.13 * k, "blip", -31, (k % 3 - 1) * 0.5, f=1400 + 170 * k, sec=0.07)
    cut(T["proph"] - 0.05)
    add(T["proph"] + 0.15, "shimmer", -19, sec=1.2, f0=900, f1=5200)
    cut(T["title"] - 0.06, -12)
    add(T["into"] - 0.1, "swoosh_soft", -24, sec=0.6)
    for k in range(12):
        add(w(4, "place") + k * 0.075, "tick", -30, (k - 5.5) / 8)
    for k, pan in (("thunder", 0.1), ("river", -0.6), ("wind", -0.6), ("shadow", 0.6)):
        add(T[k], "thunk", -17, pan, sec=0.35)
        add(T[k], "pop", -24, pan, f0=520, f1=200, sec=0.09)
    # into Sunningrocks
    travel(T["fly"], 1.7, -19)
    add(T["here"], "thunk", -19, sec=0.3)
    add(T["here"] + 0.05, "chime", -24, sec=1.2)
    add(T["sun"], "scribble", -27, sec=0.55, seed=3)
    add(T["boulders"], "shimmer", -27, sec=1.0, f0=1500, f1=6000)
    for k in range(3):
        add(T["hunts"] + k * 0.2, "pop", -25, 0.35, f0=640, f1=300, sec=0.08)
        add(T["says"] + k * 0.15, "pop", -25, -0.5, f0=480, f1=220, sec=0.08)
    add(T["theirs"] - 0.8, "swoosh_soft", -25, sec=0.7)
    # night
    add(T["night"], "rumble", -20, sec=1.6)
    add(T["night"] + 0.1, "whoosh", -26, sec=1.5, f0=1400, f1=200, curve=1.2)
    add(T["moon"] - 0.1, "chime", -24, 0.6, sec=1.6, freqs=[1175, 1760, 2637])
    for dt in (-0.1, 0.5, 0.45, 0.85, 1.3):  # paws on the stepping stones
        add(T["oak"] + dt, "swoosh_soft", -27, -0.35, sec=0.35)
    hit(T["fights"] + 0.02, 1.3)
    hit(T["tiger"] + 0.3, 1.4, 0.1)
    hit(T["fights"] + 1.3, 0.9, -0.15)
    k, t = 0, T["fights"] + 0.75
    while t < T["retreat"] - 0.05:
        if not (k % 3 == 1 and t < T["tiger"] + 0.5):
            hit(t, 0.55 + (k % 3) * 0.1, ((k % 3) - 1) * 0.2)
        t += 0.47
        k += 1
    travel(T["more"] - 0.3, 1.2, -23, -0.3)
    for i in range(5):  # the swimmers
        for j in range(5):
            add(T["more"] + i * 0.22 + 0.5 + j * 0.42, "swoosh_soft", -29, -0.5 + j * 0.05, sec=0.4)
    add(T["outnum"], "thunk", -15, sec=0.4)
    add(T["outnum"], "boom", -19, sec=0.8)
    travel(T["retreat"], 1.0, -23, 0.3)
    add(T["lostw"], "whoosh", -22, sec=0.6, f0=300, f1=1600)
    add(T["lost"], "boom", -11, sec=1.4)
    add(T["lost"], "thunk", -12, sec=0.5)
    add(T["lost"] + 0.02, "crash", -22, sec=1.6)
    # the camp, the star, the prophecy
    travel(T["camp"] - 0.75, 1.5, -20, 0.3)
    add(T["camp"] + 0.25, "scribble", -28, sec=0.55, seed=5)
    add(T["spot"] - 0.3, "pop", -24, f0=600, f1=280, sec=0.08)
    add(T["camp"] + 0.35, "pop", -24, 0.2, f0=520, f1=260, sec=0.08)
    add(T["star"] - 0.05, "shimmer", -15, sec=1.5, f0=700, f1=6500)
    add(T["star"] + 0.3, "chime", -20, 0.3, sec=1.8)
    add(T["fire"] - 0.5, "whoosh", -21, sec=0.5, f0=200, f1=1800)
    add(T["fire"], "boom", -13, sec=1.6)
    add(T["fire"], "rumble", -21, sec=2.4)
    for k in ("fire", "clan"):
        add(T[k], "thunk", -19, sec=0.3)
    # to Twolegplace, and Rusty
    travel(T["but"], 0.8, -24)
    travel(T["forest"] - 0.75, 1.5, -18, 0.5)
    add(T["rusty"] - 0.15, "pop", -21, 0.2, f0=760, f1=340, sec=0.09)
    add(T["rusty"] - 0.1, "chime", -21, 0.3, sec=1.6, freqs=[1568, 2349, 3136])
    add(T["forest"] + 0.75, "scribble", -28, sec=0.5, seed=7)
    add(T["next"] + 0.55, "boing", -27, -0.2, f0=260, f1=560, sec=0.3)
    add(T["jumps"] + 0.15, "thunk", -20, -0.3, sec=0.25)
    add(T["fence"] + 0.1, "swoosh_soft", -24, -0.4, sec=1.0)
    add(T["fence"] + 0.9, "chime", -23, sec=2.0)
    cues.sort(key=lambda c: c["t"])

    if "--list" in sys.argv:
        for c in cues:
            print("%7.2f  %-12s %5.1f dB" % (c["t"], c["fx"], c["db"]))
        print(len(cues), "cues,", len(ev), "score events; nothing written")
        return
    with open(os.path.join(HERE, "score.json"), "w", encoding="utf-8") as f:
        json.dump(score, f, indent=1)
    with open(os.path.join(HERE, "sfx.json"), "w", encoding="utf-8") as f:
        json.dump(cues, f, indent=1)
    print("score.json: %d events at %d bpm; sfx.json: %d cues" % (len(ev), BPM, len(cues)))


if __name__ == "__main__":
    main()
