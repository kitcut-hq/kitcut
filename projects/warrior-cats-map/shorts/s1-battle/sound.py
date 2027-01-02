"""Write score.json and sfx.json for Short 1 ("The first battle hides a murder") from its voice timeline.

Every cue sits on the word film.js hangs its picture on, so a re-recorded line moves its sound too. The music
follows the place 1 film's score (D minor, 90 bpm): a low drone under the hook, strings for the four Clans, harp by
day at Sunningrocks, drums and low strings for the battle, a held chord for the retreat; a music-box figure on
Redtail's promise, warm strings at sunrise, and everything dropping away on "Redtail never comes home"; the series'
own prophecy chord (sounds.json, from "Fire Alone") under the next Short's teaser. Sounds are synthesised (the
series' named sounds where they exist).

Invoke as: python projects/warrior-cats-map/shorts/s1-battle/sound.py          (after sketch-vo.py)
           python projects/warrior-cats-map/shorts/s1-battle/sound.py --list   (print the cues, write nothing)
"""

import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BPM = 90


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
        murder=w(0, "murder"),
        watch=w(0, "watch"),
        red0=w(0, "Redtail"),
        tig0=w(0, "Tigerclaw"),
        four=by_i[1]["start"],
        thunder=w(1, "ThunderClan"),
        river=w(1, "RiverClan"),
        wind=w(1, "WindClan"),
        shadow=w(1, "ShadowClan"),
        l2=by_i[2]["start"],
        sun=w(2, "Sunningrocks"),
        granite=w(2, "granite"),
        both=w(2, "both"),
        night=by_i[3]["start"],
        moon=w(3, "half"),
        oak=w(3, "Oakheart"),
        patrol=w(3, "patrol"),
        explode=w(3, "explode"),
        l4=by_i[4]["start"],
        pins=w(4, "pins"),
        tsay=w(4, "These"),
        after=w(4, "After"),
        why=by_i[5]["start"],
        look=w(5, "Look"),
        more=w(5, "More"),
        otters=w(5, "otters"),
        charge=w(5, "charge"),
        l6=by_i[6]["start"],
        pinned=w(6, "pinned"),
        lets=w(6, "lets"),
        save=w(6, "save"),
        slashed=w(6, "slashed"),
        l7=by_i[7]["start"],
        red7=w(7, "Redtail"),
        there=w(7, "There"),
        afford=by_i[8]["start"],
        another=w(8, "another"),
        retreat=w(8, "Retreat"),
        l9=by_i[9]["start"],
        overruled=w(9, "overruled"),
        l10=by_i[10]["start"],
        lost=w(10, "lost"),
        outnum=w(10, "outnumbered"),
        weakness=w(10, "weakness"),
        last=by_i[11]["start"],
        looks=w(11, "looks"),
        furious=w(11, "furious"),
        rem=by_i[12]["start"],
        another2=w(12, "another"),
        chapter=w(12, "chapter"),
        sunrise=w(12, "sunrise"),
        side=w(12, "side"),
        never=by_i[13]["start"],
        home=w(13, "home"),
        next=by_i[14]["start"],
        prophecy=w(14, "prophecy"),
        sub=w(14, "Subscribe"),
        end=by_i[14]["end"],
    )
    T["fight"] = T["explode"] - 0.05
    T["chargeat"] = T["charge"] - 0.15
    T["dawn"] = T["sunrise"] - 0.25
    T["card3"] = T["chapter"] - 0.2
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

    # the hook: a low drone, a heartbeat, a sting on "murder", a note for each of the two names
    notes("contrabass", 0.55, [(0.05, "D1", hold(0.05, T["four"]), 0.8)])
    notes("tremolo_strings", 0.3, [(0.05, "D3+F3+Ab3", hold(0.05, T["four"]), 0.5)])
    notes(
        "timpani",
        0.9,
        [(0.05, "D2", 1, 0.8), (0.05 + beat, "D2", 1, 0.55), (T["murder"], "D2", 3, 1.1)],
    )
    notes("french_horn", 0.6, [(T["red0"], "A3", 1.5, 0.7), (T["tig0"], "Ab3", 2, 0.8)])
    # the four Clans: strings and a harp stroke on each name
    notes("string_ensemble_1", 0.55, [(T["four"], "D3+A3+D4", hold(T["four"], T["l2"]), 0.6)])
    for k, n in zip(("thunder", "river", "wind", "shadow"), ("D4", "F4", "A4", "C5")):
        notes(
            "orchestral_harp", 0.6, [(T[k] + i * 0.07, m, 2, 0.6) for i, m in enumerate([n, "A3"])]
        )
    # Sunningrocks by day: harp arpeggios
    arp, t, i = [], T["l2"], 0
    while t < T["night"] - 0.2:
        arp.append((t, ["D4", "F4", "A4", "D5", "A4", "F4"][i % 6], 1.2, 0.5))
        t += beat / 2
        i += 1
    notes("orchestral_harp", 0.5, arp)
    notes("string_ensemble_1", 0.45, [(T["l2"], "F3+A3+C4", hold(T["l2"], T["night"]), 0.5)])
    # the night and the raid: low strings rising, a pizzicato ostinato, then the battle drums
    notes(
        "string_ensemble_1",
        0.7,
        [
            (T["night"], "D2+A2+D3", hold(T["night"], T["oak"]), 0.7),
            (T["oak"], "D2+A2+Eb3", hold(T["oak"], T["fight"]), 0.85),
        ],
    )
    osti, t, i = [], T["oak"], 0
    while t < T["fight"] - 0.1:
        osti.append(
            (
                t,
                ["D3", "D3", "F3", "D3", "A3", "D3", "F3", "E3"][i % 8],
                0.4,
                0.75 if i % 4 == 0 else 0.5,
            )
        )
        t += beat / 2
        i += 1
    notes("pizzicato_strings", 0.7, osti)
    bars = max(1, int((T["l10"] - T["fight"]) * BPM / 60.0 / 4))
    ev.append(
        {
            "type": "drums",
            "from": b(T["fight"]),
            "bars": bars,
            "kit": {
                "kick": "x.....x...x.....",
                "rim": "....x.......x...",
                "shaker": "x.x.x.x.x.x.x.x.",
            },
        }
    )
    fightstr, t, i = [], T["fight"], 0
    while t < T["afford"] - 0.2:
        fightstr.append(
            (
                t,
                ["D2", "D2", "F2", "D2", "Ab2", "D2", "F2", "E2"][i % 8],
                0.3,
                0.55 + 0.2 * min(1.0, (t - T["fight"]) / 25.0),
            )
        )
        t += beat / 2
        i += 1
    notes("string_ensemble_1", 0.5, fightstr)
    notes(
        "french_horn",
        0.8,
        [
            (T["fight"], "D3+A3", 2, 0.9),
            (T["pins"] + 0.1, "F3+Bb3", 2, 1.0),
            (T["more"], "G3+Bb3", 2, 0.8),
            (T["save"], "D3+A3", 2, 1.0),
            (T["slashed"], "Eb3+Bb3", 2, 0.9),
            (T["there"], "E3+A3", 2.5, 0.9),
        ],
    )
    notes(
        "timpani",
        1.0,
        [(T["fight"], "D2", 2, 1.0), (T["pins"] + 0.1, "Bb1", 2, 1.0), (T["save"], "D2", 2, 1.0)],
    )
    # Redtail's order and promise: the drums thin, a held chord; a music-box figure on "another chance"
    notes(
        "string_ensemble_1", 0.6, [(T["afford"], "D3+F3+A3", hold(T["afford"], T["retreat"]), 0.6)]
    )
    notes(
        "music_box",
        0.55,
        [(T["another"] + k * 0.2, n, 1.5, 0.55) for k, n in enumerate(["A5", "F5", "D5"])],
    )
    ev.append(
        {
            "type": "roll",
            "inst": "timpani",
            "note": "A1",
            "from": b(T["retreat"] - 0.6),
            "to": b(T["retreat"]),
            "v0": 0.2,
            "v1": 0.9,
        }
    )
    notes("timpani", 1.0, [(T["retreat"], "D2", 2, 1.0), (T["overruled"], "Ab1", 2, 0.9)])
    notes("tremolo_strings", 0.35, [(T["l9"], "D3+F3+Ab3", hold(T["l9"], T["l10"]), 0.55)])
    # lost; the weakness; a house cat: the garden theme's clarinet, once
    notes("timpani", 1.0, [(T["lost"], "D2", 4, 1.1)])
    notes("string_ensemble_1", 0.6, [(T["l10"], "D2+A2+D3+F3", hold(T["l10"], T["weakness"]), 0.7)])
    notes(
        "clarinet",
        0.5,
        [
            (T["weakness"] + 0.2 + k * beat / 2, n, 0.5, 0.55)
            for k, n in enumerate(["F4", "A4", "C5", "A4", "F4"])
        ],
    )
    # the look back: a low horn, a held dissonance
    notes("french_horn", 0.7, [(T["looks"], "D2+Ab2", 4, 0.9)])
    notes("contrabass", 0.5, [(T["last"], "D1", hold(T["last"], T["rem"]), 0.7)])
    # the promise again, the chapter card, sunrise: the music box, then warm strings; all of it drops away on "never"
    notes(
        "music_box",
        0.55,
        [(T["another2"] + k * 0.2, n, 1.5, 0.55) for k, n in enumerate(["A5", "F5", "D5"])],
    )
    notes("timpani", 0.8, [(T["card3"], "A1", 2, 0.8)])
    notes(
        "string_ensemble_1",
        0.5,
        [(T["dawn"], "F3+A3+C4+F4", hold(T["dawn"], T["never"] - 0.1), 0.55)],
    )
    notes(
        "orchestral_harp",
        0.55,
        [
            (T["dawn"] + k * 0.09, n, 2, 0.55)
            for k, n in enumerate(["F3", "C4", "F4", "A4", "C5", "F5"])
        ],
    )
    notes("contrabass", 0.6, [(T["never"] + 0.05, "D1", hold(T["never"], T["next"]), 0.9)])
    notes("timpani", 0.9, [(T["home"], "D2", 3, 0.9)])
    # next: the prophecy's chord; the ask
    ev.append({"type": "theme", "theme": "prophecy", "at": [b(T["next"] + 0.1)]})
    notes(
        "orchestral_harp",
        0.6,
        [
            (T["sub"] - 0.25 + k * 0.08, n, 3, 0.6)
            for k, n in enumerate(["D3", "A3", "D4", "F4", "A4", "D5"])
        ],
    )
    notes(
        "string_ensemble_1",
        0.5,
        [(T["sub"] - 0.2, "D2+A2+D3+F3", hold(T["sub"] - 0.2, dur - 0.3), 0.6)],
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

    def hit(t, s=1.0, pan=0.0):
        add(t, "thunk", -15 + (s - 1) * 6, pan, sec=0.3)
        add(t + 0.02, "zip", -21 + (s - 1) * 6, pan, sec=0.16, f0=2400, f1=500)
        add(t, "crash", -27 + (s - 1) * 6, pan, sec=0.7)

    for t in (
        T["four"],
        T["l2"],
        T["night"],
        T["l4"],
        T["why"],
        T["chargeat"],
        T["l6"],
        T["l7"],
        T["there"],
        T["afford"],
        T["l9"],
        T["l10"],
        T["last"],
        T["rem"],
        T["card3"],
        T["dawn"],
        T["next"],
        T["sub"] - 0.25,
    ):
        cut(t)
    # the hook
    add(0.0, "rumble", -22, sec=2.0)
    add(T["murder"], "boom", -14, sec=1.4)
    add(T["murder"] + 0.02, "zip", -20, sec=0.2, f0=3200, f1=500)
    add(T["red0"] - 0.05, "swoosh_soft", -24, sec=0.4)
    add(T["tig0"] - 0.05, "swoosh_soft", -24, sec=0.4)
    add(T["tig0"], "thunk", -20, sec=0.3)
    # the four Clans and Sunningrocks
    for k, pan in (("thunder", 0.2), ("river", -0.5), ("wind", -0.5), ("shadow", 0.5)):
        add(T[k], "thunk", -19, pan, sec=0.3)
        add(T[k], "pop", -25, pan, f0=520, f1=200, sec=0.09)
    add(T["l2"] + 0.1, "whoosh", -20, sec=0.8, f0=180, f1=1500, curve=0.8)
    add(T["granite"], "shimmer", -27, sec=1.0, f0=1500, f1=6000)
    add(T["both"], "thunk", -20, sec=0.3)
    # night: the wind, the full moon's shimmer, paws on the stones, the patrol
    add(T["night"], "rumble", -20, sec=1.6)
    add(T["moon"], "shimmer", -23, 0.5, sec=1.6, f0=900, f1=4200)
    for dt in (-0.1, 0.5, 0.9, 1.3):
        add(T["oak"] + dt, "swoosh_soft", -27, -0.35, sec=0.35)
    sound(T["patrol"], "leaves_rustle", pan=0.4)
    # the fight
    add(T["fight"] - 0.2, "whoosh", -16, sec=0.45, f0=300, f1=2600, curve=0.7)
    sound(T["fight"] + 0.55, "fight_hit")
    hit(T["fight"] + 0.56, 1.3)
    k, t = 0, T["fight"] + 0.85
    while t < T["l4"] - 0.2:
        add(t, "pop", -20, (0.3 if k % 2 else -0.3), f0=300 + (k % 3) * 160, f1=160, sec=0.09)
        t += 0.27
        k += 1
    add(T["pins"] - 0.45, "whoosh", -18, sec=0.45, f0=300, f1=2600, curve=0.7)
    sound(T["pins"] + 0.05, "fight_hit")
    hit(T["pins"] + 0.05, 1.4)
    add(T["tsay"] - 0.1, "swoosh_soft", -25, sec=0.35)
    add(T["after"] - 0.1, "swoosh_soft", -25, sec=0.35)
    # the river: ripples, the swimmers, the charge
    for i in range(6):
        add(T["more"] + 0.2 + i * 0.35, "swoosh_soft", -28, -0.5 + i * 0.1, sec=0.4)
    add(T["chargeat"], "crash", -24, sec=0.9)
    for i in range(6):
        add(T["chargeat"] + 0.1 + i * 0.22, "thunk", -24, 0.3 - i * 0.1, sec=0.2)
    # Mousefur, the save, the nose
    add(T["pinned"], "thunk", -19, sec=0.3)
    add(T["lets"] + 0.05, "whoosh", -17, sec=0.45, f0=300, f1=2600, curve=0.7)
    sound(T["save"] - 0.1, "fight_hit")
    hit(T["save"] - 0.1, 1.5)
    add(T["slashed"], "zip", -14, sec=0.22, f0=3200, f1=500)
    sound(T["slashed"] + 0.02, "claw_skid")
    # Redtail: too many; the order; the promise; retreat; overruled
    add(T["red7"], "shimmer", -25, sec=0.8, f0=1200, f1=4200)
    add(T["there"], "boom", -19, sec=0.8)
    add(T["another"] - 0.05, "thunk", -14, sec=0.4)
    add(T["another"] - 0.05, "boom", -18, sec=0.8)
    add(T["retreat"], "boom", -15, sec=1.0)
    add(T["overruled"] - 0.05, "thunk", -13, sec=0.4)
    add(T["overruled"] - 0.05, "boom", -17, sec=0.9)
    # lost, the weakness, the house cat
    add(T["lost"], "boom", -11, sec=1.4)
    add(T["lost"] + 0.02, "crash", -22, sec=1.6)
    add(T["outnum"] - 0.3, "zip", -22, sec=0.4, f0=500, f1=1900)
    sound(
        T["weakness"] + 0.3,
        "garden_cricket",
        times=[round(T["weakness"] + 0.3 + k * 0.9, 3) for k in range(4)],
    )
    # the look back
    add(T["looks"] - 0.15, "whoosh", -20, sec=0.4, f0=1200, f1=200)
    add(T["furious"], "boom", -15, sec=1.6)
    # the promise, chapter three, sunrise, never home
    add(T["another2"] - 0.1, "thunk", -14, sec=0.4)
    add(T["card3"], "crinkle", -20, sec=0.5, dens=60, seed=4)
    add(T["card3"] + 0.05, "thunk", -16, sec=0.35)
    add(T["dawn"] + 0.1, "shimmer", -22, sec=2.0, f0=600, f1=3600)
    add(T["never"] + 0.15, "swoosh_soft", -22, sec=1.2)
    add(T["home"], "boom", -16, sec=2.0)
    # the next Short and the ask
    sound(T["prophecy"], "starclan_sign", db=-22)
    add(T["sub"] - 0.25, "pop", -22, f0=700, f1=380, sec=0.08)
    add(T["end"] - 0.45, "pop", -18, f0=500, f1=300, sec=0.07)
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
