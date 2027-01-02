"""Write score.json and sfx.json for Short 3 (the attack that saved Rusty's life) from its voice.

Every cue sits on the word film.js hangs its picture on, so a re-recorded line moves its sound too.
The music is the series' own, played quietly: the garden theme at his fence, a music box over the
dream, tiptoe strings in the woods, a held, uneasy chord under the red tail, drums for the ambush,
Graypaw's theme when he grins, the hush when Bluestar is named, a lighter garden theme by day in
chapter 6, and a major chord on "alive"; its kept sounds (Rusty's bell, the leaves, the dream's pop,
the crickets, the fight hits, the claw skid) are cued by name from sounds.json.

Invoke as: python projects/warrior-cats-map/shorts/s3-jump/sound.py          (after sketch-vo.py)
           python projects/warrior-cats-map/shorts/s3-jump/sound.py --list   (print, write nothing)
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
        saved=w(0, "saved"),
        l1=by_i[1]["start"],
        bed=w(1, "bed"),
        never=w(1, "never"),
        but1=w(1, "but"),
        edge=w(1, "edge"),
        every=w(1, "every"),
        dreams=w(1, "dreams"),
        why1=by_i[2]["start"],
        pushing=w(2, "pushing"),
        pulling=w(2, "pulling"),
        smudge=w(3, "smudge"),
        none=w(3, "none"),
        wildcats=w(3, "wildcats"),
        jumps=w(4, "jumps"),
        finds=w(4, "finds"),
        holds=w(4, "holds"),
        bell=w(4, "bell"),
        scares=w(4, "scares"),
        l5=by_i[5]["start"],
        red=w(5, "red"),
        slipping=w(5, "slipping"),
        cat=w(5, "cat"),
        dog=w(5, "dog"),
        creeps=w(5, "creeps"),
        remember=by_i[6]["start"],
        l6end=by_i[6]["end"],
        hits=w(7, "hits"),
        claws=w(7, "claws"),
        teeth=w(7, "teeth"),
        wriggles=w(7, "wriggles"),
        runs=w(7, "runs"),
        kitty=w(8, "kittypet"),
        rusty8=w(8, "rusty"),
        turns=w(8, "turns"),
        fights=w(8, "fights"),
        tumbles=w(9, "tumbles"),
        grinning=w(9, "grinning"),
        graypaw=w(9, "graypaw"),
        clan9=w(9, "clan"),
        thief=w(9, "thief"),
        alone=w(10, "alone"),
        bluestar=w(10, "bluestar"),
        lionheart=w(10, "lionheart"),
        test=w(10, "test"),
        now=by_i[11]["start"],
        chapter=w(11, "chapter"),
        sees=w(11, "sees"),
        fox=w(11, "fox"),
        says=w(11, "says"),
        answer=by_i[12]["start"],
        foxes=w(12, "foxes"),
        glad=w(12, "glad"),
        payoff=by_i[13]["start"],
        stopped=w(13, "stopped"),
        alive=w(13, "alive"),
        next=by_i[14]["start"],
        sub=w(14, "subscribe"),
        end=by_i[14]["end"],
    )
    T["hit"] = T["fights"] + 0.13
    T["third"] = T["lionheart"] + 0.35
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

    def theme(name, t0, t1, only=None, every=8):
        """The series' theme from t0, again every 8 beats while it still fits before t1."""
        at, t = [], t0
        while t < t1 - 2.0:
            at.append(b(t))
            t += every * beat
        if at:
            ev.append(
                {"type": "theme", "theme": name, "at": at, **({"only": only} if only else {})}
            )

    # the hook: the ambush held, a held low note and a shiver of strings, a drum on "saved"
    notes("contrabass", 0.5, [(0.1, "D1", hold(0.1, T["l1"]), 0.7)])
    ev.append(
        {
            "inst": "tremolo_strings",
            "vel": 0.22,
            "swell": [0.4, 1],
            "notes": "0.1 D3+Ab3 %g" % hold(0.1, T["l1"]),
        }
    )
    notes("timpani", 0.9, [(T["saved"], "D2", 2, 1.0)])
    # his fence: the garden theme, softly; the dream, a music box over warm strings
    theme("garden", T["l1"] + 0.05, T["every"], only=["clarinet", "pizzicato_strings"])
    box, t, i = [], T["every"] + 0.3, 0
    while t < T["why1"] - 0.2:
        box.append((t, ["F5", "A5", "C6", "A5", "F5", "C5", "F5", "A5"][i % 8], 1.2, 0.5))
        t += beat * 0.75
        i += 1
    notes("music_box", 0.5, box)
    notes("string_ensemble_1", 0.4, [(T["every"], "F3+A3+C4", hold(T["every"], T["why1"]), 0.45)])
    # why he jumps: a sour note for the push that is not there, a swell for the pull
    notes("clarinet", 0.45, [(T["pushing"], "Eb4", 1.2, 0.55)])
    ev.append(
        {
            "inst": "string_ensemble_1",
            "vel": 0.45,
            "swell": [0.3, 1.1],
            "notes": "%g D3+A3+D4+F#4 %g"
            % (b(T["pulling"] - 0.1), hold(T["pulling"], T["smudge"] - 0.2)),
        }
    )
    # Smudge: a plodding bass; the wildcats, a low stab
    plod, t, i = [], T["smudge"] - 0.3, 0
    while t < T["wildcats"] - 0.2:
        plod.append((t, ["D2", "A2"][i % 2], 0.5, 0.5))
        t += beat
        i += 1
    notes("pizzicato_strings", 0.5, plod)
    notes(
        "tremolo_strings",
        0.3,
        [(T["wildcats"] - 0.1, "D3+F3+Ab3", hold(T["wildcats"], T["jumps"] - 0.2), 0.5)],
    )
    notes("french_horn", 0.5, [(T["wildcats"], "D2+Ab2", 1.5, 0.7)])
    # the jump; tiptoe strings after the mouse; they stop while he holds his breath; the bell
    notes(
        "orchestral_harp",
        0.55,
        [(T["jumps"] - 0.1 + k * 0.06, n, 2, 0.55) for k, n in enumerate(["D4", "A4", "D5", "F5"])],
    )
    tip, t, i = [], T["finds"], 0
    while t < T["holds"] - 0.1:
        tip.append((t, ["D3", "F3", "A3", "F3"][i % 4], 0.3, 0.55))
        t += beat / 2
        i += 1
    notes("pizzicato_strings", 0.55, tip)
    notes(
        "xylophone",
        0.5,
        [(T["scares"] + k * 0.18, n, 0.25, 0.55) for k, n in enumerate(["D6", "B5", "G5"])],
    )
    # the red tail: an uneasy held chord, and a low note under "Remember that tail"
    ev.append(
        {
            "inst": "tremolo_strings",
            "vel": 0.28,
            "swell": [0.2, 1],
            "notes": "%g D3+Eb3+A3 %g" % (b(T["red"] - 0.2), hold(T["red"], T["remember"])),
        }
    )
    notes("contrabass", 0.55, [(T["remember"], "D1", hold(T["remember"], T["hits"] - 0.3), 0.8)])
    notes(
        "music_box",
        0.5,
        [(T["remember"] + 0.02, "Ab5", 1.5, 0.55), (T["l6end"] - 0.2, "D5", 1.5, 0.5)],
    )
    # the ambush: fast low strings and drums until he turns
    fight, t, i = [], T["hits"], 0
    while t < T["kitty"] - 0.2:
        fight.append((t, ["D2", "D2", "F2", "D2", "Ab2", "D2", "F2", "E2"][i % 8], 0.3, 0.7))
        t += beat / 2
        i += 1
    notes("string_ensemble_1", 0.55, fight)
    notes(
        "timpani",
        0.9,
        [
            (T["hits"], "D2", 1, 1.0),
            (T["claws"], "A1", 1, 0.8),
            (T["teeth"], "D2", 1, 0.8),
            (T["runs"], "A1", 1, 0.7),
        ],
    )
    # the moment: everything thins to one held note; the turn; the fight
    notes("tremolo_strings", 0.3, [(T["kitty"], "A3+D4", hold(T["kitty"], T["fights"]), 0.5)])
    notes("timpani", 1.0, [(T["hit"], "D2", 2, 1.0)])
    notes("french_horn", 0.6, [(T["hit"], "D3+A3+D4", 2.5, 0.8)])
    # Graypaw grins: his own theme
    theme("graypaw", T["grinning"] + 0.1, T["clan9"], only=["pizzicato_strings", "xylophone"])
    notes("timpani", 0.8, [(T["thief"], "A1", 2, 0.9)])
    # the watchers: the hush when Bluestar is named; a low note for the third pair of eyes
    ev.append({"type": "theme", "theme": "bluestar_hush", "at": [b(T["bluestar"] - 0.1)]})
    notes("contrabass", 0.45, [(T["third"], "Db1", 2.2, 0.6)])
    notes("string_ensemble_1", 0.4, [(T["test"], "D3+A3+D4", hold(T["test"], T["now"] - 0.1), 0.5)])
    # chapter 6: a page turns (harp), the garden theme by day; the fox; the warning
    notes(
        "orchestral_harp",
        0.6,
        [
            (T["chapter"] - 0.2 + k * 0.05, n, 2, 0.55)
            for k, n in enumerate(["D4", "F#4", "A4", "D5", "F#5", "A5"])
        ],
    )
    theme("garden", T["sees"] - 0.1, T["foxes"], only=["pizzicato_strings"])
    notes("clarinet", 0.5, [(T["fox"], "D3", 1.2, 0.6), (T["fox"] + 0.6, "Eb3", 1.5, 0.55)])
    notes("timpani", 0.8, [(T["foxes"], "D2", 2, 0.9)])
    notes(
        "tremolo_strings",
        0.3,
        [(T["foxes"], "D3+F3+Ab3", hold(T["foxes"], T["payoff"] - 0.1), 0.5)],
    )
    # the payoff: the held ambush again, rising to a major chord on "alive"
    ev.append(
        {
            "inst": "string_ensemble_1",
            "vel": 0.5,
            "swell": [0.3, 1.2],
            "notes": "%g D2+A2+D3 %g" % (b(T["payoff"]), hold(T["payoff"], T["alive"])),
        }
    )
    notes(
        "orchestral_harp",
        0.7,
        [
            (T["alive"] - 0.1 + k * 0.07, n, 3, 0.7)
            for k, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"])
        ],
    )
    notes(
        "french_horn", 0.6, [(T["alive"], "D3+F#3+A3+D4", hold(T["alive"], T["next"] - 0.1), 0.8)]
    )
    # the next Short, the ask
    notes("contrabass", 0.5, [(T["next"], "Bb1", hold(T["next"], T["sub"] - 0.3), 0.7)])
    notes(
        "tremolo_strings",
        0.3,
        [(T["next"] + 0.4, "Bb3+Db4", hold(T["next"] + 0.4, T["sub"] - 0.3), 0.5)],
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
        cues.append(
            {
                "t": round(t0, 3),
                "sound": "garden_cricket",
                "times": [
                    round(t0 + k * 0.9 + (k % 3) * 0.13, 3) for k in range(int((t1 - t0) / 0.9))
                ],
            }
        )

    # the hook: leaves, a snarl's whoosh held in the air
    sound(0.1, "leaves_rustle", db=-24)
    add(0.15, "whoosh", -24, sec=0.9, f0=300, f1=900, curve=0.5)
    add(T["saved"] - 0.02, "boom", -18, sec=0.8)
    for t in (
        T["l1"],
        T["but1"] - 0.1,
        T["every"] - 0.15,
        T["why1"],
        T["smudge"] - 0.3,
        T["jumps"] - 0.15,
        T["finds"] - 0.1,
        T["l5"] - 0.05,
        T["hits"] - 0.5,
        T["wriggles"],
        T["hit"],
        T["clan9"] - 0.25,
        T["alone"] - 0.25,
        T["now"] - 0.05,
        T["chapter"] - 0.2,
        T["sees"] - 0.15,
        T["payoff"] - 0.1,
        T["next"] - 0.1,
        T["sub"] - 0.25,
    ):
        cut(t)
    crickets(T["l1"] + 0.3, T["why1"] - 0.2)
    add(T["never"] - 0.05, "crinkle", -23, sec=0.5, dens=70, seed=7)
    sound(T["dreams"] - 0.3, "dream_pop", db=-20)
    add(T["pushing"] + 0.45, "pop", -20, f0=420, f1=260, sec=0.1)
    add(T["pulling"] - 0.2, "swoosh_soft", -22, sec=0.9)
    crickets(T["smudge"] - 0.2, T["jumps"] - 0.2)
    # the jump, the landing, the mouse, the bell
    add(T["jumps"] - 0.1, "whoosh", -17, sec=0.5, f0=300, f1=2000, curve=0.7)
    add(T["jumps"] + 0.5, "boom", -24, sec=0.3)
    sound(T["jumps"] + 0.52, "leaves_rustle", db=-24)
    add(T["finds"] + 0.3, "pop", -26, f0=1500, f1=1100, sec=0.05)
    sound(T["bell"] - 0.05, "rusty_bell", db=-9)
    sound(T["bell"] + 0.2, "rusty_bell", db=-13)
    sound(T["bell"] + 0.44, "rusty_bell", db=-16)
    add(T["scares"], "zip", -20, -0.4, sec=0.22, f0=900, f1=2800)
    sound(T["scares"] + 0.05, "leaves_rustle", pan=-0.4)
    # the tail in the ferns
    sound(T["red"] - 0.3, "leaves_rustle", db=-22, pan=-0.5)
    sound(T["slipping"], "leaves_rustle", db=-22, pan=-0.6)
    add(T["cat"], "pop", -21, f0=520, f1=300, sec=0.09)
    add(T["dog"], "pop", -21, f0=460, f1=260, sec=0.09)
    sound(T["creeps"] + 0.2, "leaves_rustle", db=-27)
    add(T["remember"] - 0.05, "boom", -20, sec=1.0)
    # the ambush
    for k in range(3):
        sound(T["hits"] - 1.0 + k * 0.28, "leaves_rustle", db=-24, pan=0.5)
    add(T["hits"] - 0.3, "whoosh", -15, 0.4, sec=0.35, f0=300, f1=2600, curve=0.7)
    sound(T["hits"], "fight_hit", db=-10)
    add(T["hits"] + 0.02, "boom", -15, sec=0.6)
    k, t = 0, T["hits"] + 0.3
    while t < T["wriggles"] - 0.1:
        sound(t, "fight_hit", db=-16 - (k % 3), pan=(0.3 if k % 2 else -0.3))
        t += 0.31
        k += 1
    sound(T["claws"], "fight_hit", db=-11)
    sound(T["teeth"], "fight_hit", db=-11)
    sound(T["runs"], "claw_skid", db=-18)
    add(T["kitty"] - 0.2, "swoosh_soft", -22, sec=0.8)
    sound(T["rusty8"] - 0.1, "claw_skid")
    add(T["turns"], "whoosh", -18, sec=0.3, f0=400, f1=1800, curve=0.8)
    add(T["hit"] - 0.25, "whoosh", -16, sec=0.3, f0=300, f1=2400, curve=0.7)  # the lunge
    sound(T["hit"], "fight_hit", db=-8)
    add(T["hit"] + 0.02, "boom", -15, sec=0.7)
    # he lands on his back, he tumbles over, he grins; the thief
    add(T["hit"] + 0.37, "boom", -20, sec=0.4)
    sound(T["hit"] + 0.4, "leaves_rustle", db=-22)
    add(T["tumbles"], "swoosh_soft", -22, sec=0.6)
    add(T["tumbles"] + 0.9, "pop", -22, f0=700, f1=400, sec=0.08)
    add(T["thief"] - 0.02, "boom", -15, sec=0.6)
    add(T["thief"], "crinkle", -20, sec=0.3, dens=60, seed=4)
    # the watchers: the ferns part; the third pair of eyes: only a low note (score)
    sound(T["alone"] - 0.2, "leaves_rustle", db=-22, pan=-0.4)
    sound(T["bluestar"] - 0.3, "leaves_rustle", db=-25, pan=-0.3)
    sound(T["lionheart"] - 0.3, "leaves_rustle", db=-25, pan=0.3)
    # chapter 6
    add(T["chapter"] - 0.2, "crinkle", -20, sec=0.5, dens=40, seed=9)
    sound(T["sees"] + 0.2, "leaves_rustle", db=-24, pan=0.5)
    add(T["foxes"] - 0.02, "boom", -17, sec=0.7)
    # the payoff and the ask
    add(T["payoff"] - 0.1, "boom", -20, sec=1.0)
    add(T["stopped"] + 0.2, "zip", -22, sec=0.4, f0=500, f1=1800)
    add(T["alive"] - 0.05, "boom", -18, sec=0.9)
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
