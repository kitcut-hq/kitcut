"""Write score.json and sfx.json for the vertical "why" film about Rusty's collar from its voice timeline.

Every cue sits on the word film.js hangs its picture on, so a re-recorded line moves its sound too.
The music is the series' own: the garden theme under the fence, a music box over the dream, tiptoe
strings in the woods, at the series' 96 bpm; its kept sounds (Rusty's bell, the dream's pop, the
cricket, the leaves) are cued by name from sounds.json.

Invoke as: python projects/warrior-cats-map/why-collar/sound.py          (after sketch-vo.py)
           python projects/warrior-cats-map/why-collar/sound.py --list   (print the cues, write nothing)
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
        hits = [x["s"] for x in by_i[li].get("words") or [] if norm(x.get("text") or x.get("w") or "") == norm(word)]
        return hits[n] if len(hits) > n else by_i[li]["start"]

    def b(t):  # seconds -> beats
        return round(t * BPM / 60.0, 3)

    T = dict(
        it=by_i[1]["start"], house=w(1, "owners"), three=w(1, "three"), snaps=w(1, "free"),
        one=by_i[2]["start"], dreaming=w(2, "dreaming"), neck=w(2, "free"),
        wakes=w(3, "wakes"), pinches=w(3, "pinches"),
        two=by_i[4]["start"], woods=w(4, "woods"), mouse=w(4, "mouse"), breath=w(4, "breath"), rings=w(4, "rings"),
        first=w(3, "first"), fit=w(3, "fit"), gone=by_i[5]["start"], own=w(5, "own"), never=w(5, "never"),
        w3=by_i[6]["start"], camp=w(6, "camp"), tell=w(6, "tell"), spots=w(6, "spots"),
        long=w(7, "Longtail"), mark=w(7, "mark"), poor=w(7, "poor"), enemy=w(7, "enemy"), watched=w(8, "watched"),
        attacks=w(9, "attacks"), teeth=w(9, "teeth"), breathe=w(10, "breathe"), weight=w(11, "weight"), snap=w(11, "snaps"),
        blue=by_i[12]["start"], honor=w(12, "honor"), star=w(12, "StarClan"), released=w(12, "released"), free=w(12, "free"),
        why=by_i[13]["start"], slip=w(13, "slip"), home=w(13, "home"), torn=w(13, "torn"), whole=w(13, "whole"), freedom=w(13, "freedom"),
        next=by_i[14]["start"], dirt=w(14, "dirt"), bury2=w(14, "buries", 1),
        after=by_i[15]["start"], fire=w(15, "Firepaw"),
        luck=by_i[16]["start"], comments=w(16, "comments"),
        nextwhy=by_i[17]["start"], collapse=w(17, "collapse"), sub=w(17, "Subscribe"), end=by_i[17]["end"],
    )
    dur = T["end"] + 1.5

    ev = []

    def notes(inst, vel, items, **kw):
        ev.append({"inst": inst, "vel": vel, "notes": "; ".join("%g %s %g %g" % (b(t), n, d, v) for t, n, d, v in items), **kw})

    def hold(t0, t1):
        return round(max(0.25, (t1 - t0) * BPM / 60.0), 2)

    beat = 60.0 / BPM
    # the question: a harp run up to it, a low note under the bell
    notes("orchestral_harp", 0.6, [(0.1 + k * 0.08, n, 2, 0.6) for k, n in enumerate(["D3", "A3", "D4", "F4", "A4", "D5"])])
    notes("contrabass", 0.5, [(0.1, "D1", hold(0.1, T["it"]), 0.7)])
    # his fence: the series' garden theme, softly
    ev.append({"type": "theme", "theme": "garden", "at": [b(T["it"] + 0.05)], "only": ["clarinet", "pizzicato_strings"]})
    notes("timpani", 0.9, [(T["snaps"], "D2", 2, 1.0)])
    # one: the dream, a music box over warm strings; it stops when he wakes
    notes("french_horn", 0.5, [(T["one"], "D3", 1.2, 0.7)])
    box, t, i = [], T["one"] + 0.9, 0
    while t < T["wakes"] - 0.3:
        box.append((t, ["F5", "A5", "C6", "A5", "F5", "C5", "F5", "A5"][i % 8], 1.2, 0.55))
        t += beat * 0.75
        i += 1
    notes("music_box", 0.55, box)
    notes("string_ensemble_1", 0.45, [(T["one"] + 0.6, "F3+A3+C4", hold(T["one"] + 0.6, T["wakes"]), 0.5)])
    # awake: a sour note for the pinch
    notes("clarinet", 0.5, [(T["pinches"], "Eb4", 1.5, 0.6)])
    notes("pizzicato_strings", 0.6, [(T["pinches"] + 0.05, "D3+Ab3", 1, 0.7)])
    # what it means: the dream comes back for a moment
    notes("music_box", 0.5, [(T["fit"] - 0.4 + k * 0.28, n, 1.2, 0.5) for k, n in enumerate(["F5", "A5", "C6"])])
    notes("string_ensemble_1", 0.4, [(T["first"], "D3+F3+A3", hold(T["first"], T["two"]), 0.5)])
    # two: the woods, tiptoe strings; they stop while he holds his breath
    notes("french_horn", 0.5, [(T["two"], "D3", 1.2, 0.7)])
    tip, t, i = [], T["woods"], 0
    while t < T["breath"] - 0.1:
        tip.append((t, ["D3", "F3", "A3", "F3"][i % 4], 0.3, 0.55))
        t += beat / 2
        i += 1
    notes("pizzicato_strings", 0.55, tip)
    ev.append({"inst": "tremolo_strings", "vel": 0.16, "swell": [0.3, 1], "notes": "%g D3+A3 %g" % (b(T["mouse"]), hold(T["mouse"], T["rings"]))})
    # the mouse is gone: three falling notes and a drum
    notes("xylophone", 0.5, [(T["gone"] + k * 0.18, n, 0.25, 0.55) for k, n in enumerate(["D6", "B5", "G5"])])
    notes("timpani", 0.8, [(T["gone"] + 0.55, "A1", 2, 0.8)])
    # what it cost him: low strings, and a last low note on "never"
    notes("string_ensemble_1", 0.5, [(T["own"], "D2+A2+D3+F3", hold(T["own"], T["w3"] - 0.2), 0.6)])
    notes("contrabass", 0.5, [(T["never"], "D1", hold(T["never"], T["w3"] - 0.2), 0.7)])
    # three: the camp by day, a slow walking bass; it stops dead when the collar is seen
    notes("french_horn", 0.5, [(T["w3"], "D3", 1.2, 0.7)])
    walk, t, i = [], T["camp"] - 0.6, 0
    while t < T["spots"] - 0.2:
        walk.append((t, ["D2", "A2", "C3", "A2"][i % 4], 0.5, 0.55))
        t += beat
        i += 1
    notes("pizzicato_strings", 0.55, walk)
    notes("timpani", 0.8, [(T["spots"], "D2", 2, 0.9)])
    notes("tremolo_strings", 0.3, [(T["long"], "D3+F3+Ab3", hold(T["long"], T["attacks"] - 0.2), 0.5)])
    for k, key in enumerate(("mark", "poor", "enemy")):
        notes("pizzicato_strings", 0.6, [(T[key], ["D3+A3", "D3+Bb3", "D3+C4"][k], 1, 0.7)])
    # the fight: fast low strings and drums, rising into the snap
    fight, t, i = [], T["attacks"], 0
    while t < T["snap"] - 0.15:
        fight.append((t, ["D2", "D2", "F2", "D2", "Ab2", "D2", "F2", "E2"][i % 8], 0.3, 0.6 + 0.25 * min(1.0, (t - T["attacks"]) / 12.0)))
        t += beat / 2
        i += 1
    notes("string_ensemble_1", 0.55, fight)
    notes("timpani", 0.7, [(T["attacks"], "D2", 1, 0.9), (T["teeth"], "A1", 1, 0.8), (T["breathe"], "D2", 1, 0.7), (T["weight"], "A1", 1, 0.8)])
    ev.append({"inst": "tremolo_strings", "vel": 0.3, "swell": [0.3, 1.1], "notes": "%g D4+F4+Ab4 %g" % (b(T["breathe"]), hold(T["breathe"], T["snap"]))})
    notes("timpani", 1.0, [(T["snap"], "D2", 3, 1.0)])
    notes("orchestral_harp", 0.6, [(T["snap"] + 0.25 + k * 0.07, n, 2, 0.6) for k, n in enumerate(["D6", "A5", "F5", "D5", "A4"])])
    # what Bluestar says: still, then warm; a major chord and a harp run on "free"
    notes("string_ensemble_1", 0.4, [(T["blue"] + 0.3, "D3+A3", hold(T["blue"] + 0.3, T["star"]), 0.45)])
    notes("music_box", 0.5, [(T["star"] + k * 0.22, n, 1.5, 0.5) for k, n in enumerate(["A5", "D6", "F#6", "A6"])])
    notes("string_ensemble_1", 0.45, [(T["star"], "D3+F#3+A3", hold(T["star"], T["free"]), 0.5)])
    notes("orchestral_harp", 0.7, [(T["free"] - 0.1 + k * 0.07, n, 3, 0.7) for k, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"])])
    notes("french_horn", 0.6, [(T["free"], "D3+A3+D4", hold(T["free"], T["why"] - 0.1), 0.8)])
    notes("string_ensemble_1", 0.55, [(T["free"], "D2+A2+D3+F#3+A3", hold(T["free"], T["why"] - 0.1), 0.7)])
    # why it had to break: the garden theme's players, lightly; a beat on each answer
    notes("string_ensemble_1", 0.4, [(T["why"], "G2+D3+B3", hold(T["why"], T["torn"] - 0.2), 0.45), (T["torn"] - 0.2, "A2+E3+C#4", hold(T["torn"], T["freedom"] - 0.6), 0.5), (T["freedom"] - 0.7, "D3+A3+F#4", hold(T["freedom"] - 0.7, T["next"] - 0.1), 0.6)])
    notes("pizzicato_strings", 0.55, [(T["slip"], "G3", 0.5, 0.6), (T["home"], "G3", 0.5, 0.6), (T["torn"] - 0.2, "A2", 0.5, 0.8), (T["whole"] - 0.25, "A3", 0.5, 0.7)])
    notes("timpani", 0.7, [(T["torn"] - 0.2, "A1", 1, 0.8)])
    # the burial: tiptoe again, then his new name
    dig, t, i = [], T["dirt"] - 0.4, 0
    while t < T["after"] - 0.2:
        dig.append((t, ["D3", "F#3", "A3", "F#3"][i % 4], 0.3, 0.55))
        t += beat / 2
        i += 1
    notes("pizzicato_strings", 0.5, dig)
    notes("clarinet", 0.45, [(T["after"], "A3", hold(T["after"], T["fire"] - 0.4), 0.5)])
    notes("orchestral_harp", 0.7, [(T["fire"] - 0.3 + k * 0.07, n, 3, 0.7) for k, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5"])])
    notes("french_horn", 0.6, [(T["fire"] - 0.1, "D3+F#3+A3+D4", hold(T["fire"], T["luck"] - 0.1), 0.8)])
    notes("timpani", 0.8, [(T["fire"] - 0.1, "D2", 2, 0.9)])
    # the question, the next why, the ask
    notes("pizzicato_strings", 0.5, [(T["luck"] + k * beat, n, 0.5, 0.55) for k, n in enumerate(["D3", "A3", "D3", "A3", "E3", "A3", "E3", "A3", "D3", "A3", "D3"]) if T["luck"] + k * beat < T["nextwhy"] - 0.3])
    notes("contrabass", 0.5, [(T["nextwhy"], "Bb1", hold(T["nextwhy"], T["sub"] - 0.3), 0.7)])
    notes("tremolo_strings", 0.3, [(T["nextwhy"] + 0.4, "Bb3+Db4", hold(T["nextwhy"] + 0.4, T["sub"] - 0.3), 0.5)])
    notes("orchestral_harp", 0.6, [(T["sub"] - 0.25 + k * 0.08, n, 3, 0.6) for k, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5"])])
    notes("string_ensemble_1", 0.5, [(T["sub"] - 0.2, "D2+A2+D3+F#3", hold(T["sub"] - 0.2, dur - 0.3), 0.6)])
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
        cues.append({"t": round(t0, 3), "sound": "garden_cricket", "times": [round(t0 + k * 0.9 + (k % 3) * 0.13, 3) for k in range(int((t1 - t0) / 0.9))]})

    # the bell in the first frame
    sound(0.12, "rusty_bell", db=-18)
    sound(1.55, "rusty_bell", db=-22)
    for t in (T["it"], T["one"], T["two"], T["w3"], T["blue"], T["why"], T["torn"] - 0.2, T["whole"] - 0.25, T["freedom"] - 0.7, T["next"], T["fire"] - 0.3, T["luck"], T["nextwhy"], T["sub"] - 0.25):
        cut(t)
    crickets(T["it"] + 0.3, T["snaps"] - 0.2)
    add(T["house"] - 0.3, "swoosh_soft", -26, sec=0.5)
    for k in range(3):  # the three bells of the count
        add(T["three"] + k * 0.13, "pop", -24, f0=700 + k * 120, f1=380, sec=0.08)
    add(T["snaps"], "zip", -19, sec=0.16, f0=2600, f1=500)
    add(T["snaps"] + 0.02, "boom", -18, sec=0.8)
    # the dream, the pop, the pellets, the pinch
    add(T["dreaming"] - 0.6, "swoosh_soft", -26, sec=0.6)
    sound(T["wakes"], "dream_pop", db=-18)
    add(T["wakes"] + 0.08, "crinkle", -23, sec=0.5, dens=70, seed=7)
    add(T["pinches"], "pop", -20, f0=420, f1=260, sec=0.1)
    add(T["pinches"] + 0.2, "pop", -22, f0=760, f1=340, sec=0.08)
    # the woods: leaves, crickets, the bell, the mouse away through the grass
    sound(T["woods"], "leaves_rustle")
    crickets(T["two"] + 0.4, T["breath"] - 0.3)
    add(T["mouse"] - 0.2, "pop", -26, f0=1500, f1=1100, sec=0.05)
    sound(T["rings"], "rusty_bell", db=-9)
    sound(T["rings"] + 0.2, "rusty_bell", db=-13)
    sound(T["rings"] + 0.44, "rusty_bell", db=-16)
    add(T["gone"], "zip", -20, 0.4, sec=0.22, f0=900, f1=2800)
    sound(T["gone"] + 0.03, "leaves_rustle", pan=0.4)
    add(T["gone"] + 0.2, "pop", -22, f0=760, f1=340, sec=0.09)
    sound(T["own"], "rusty_bell", db=-17)
    add(T["fit"] - 0.45, "swoosh_soft", -26, sec=0.5)
    # the camp: the collar seen, what Longtail says, the fight, the snap
    sound(T["spots"], "rusty_bell", db=-14)
    add(T["tell"] - 0.4, "pop", -24, f0=900, f1=600, sec=0.07)
    add(T["tell"] - 0.15, "pop", -24, f0=1000, f1=650, sec=0.07)
    add(T["tell"] + 0.15, "pop", -24, f0=1100, f1=700, sec=0.07)
    add(T["long"] - 0.3, "swoosh_soft", -24, 0.4, sec=0.6)
    add(T["poor"] + 0.3, "pop", -20, f0=420, f1=260, sec=0.1)
    sound(T["enemy"] - 0.1, "rusty_bell", db=-15)
    sound(T["watched"] - 0.2, "rusty_bell", db=-17)
    add(T["attacks"] - 0.12, "whoosh", -16, sec=0.45, f0=300, f1=2600, curve=0.7)
    add(T["attacks"] + 0.5, "boom", -19, sec=0.5)
    k, t = 0, T["attacks"] + 0.6
    while t < T["teeth"] - 0.4:
        add(t, "pop", -19, (0.3 if k % 2 else -0.3), f0=300 + (k % 3) * 160, f1=160, sec=0.09)
        if k % 2:
            add(t + 0.1, "zip", -24, sec=0.12, f0=1800, f1=700)
        t += 0.27
        k += 1
    sound(T["teeth"] - 0.3, "rusty_bell", db=-13)
    add(T["teeth"] - 0.3, "zip", -22, sec=0.3, f0=400, f1=1400)
    add(T["breathe"] - 0.2, "boom", -22, sec=0.7)
    add(T["weight"], "zip", -22, sec=0.5, f0=500, f1=1900)
    add(T["snap"], "zip", -14, sec=0.16, f0=3000, f1=400)
    add(T["snap"] + 0.02, "boom", -13, sec=1.0)
    sound(T["snap"] + 0.1, "rusty_bell", db=-12)
    sound(T["snap"] + 0.45, "rusty_bell", db=-19)
    # Bluestar, free, the burial, the name, the ask
    add(T["released"], "crinkle", -24, sec=0.6, dens=50, seed=3)
    add(T["free"] - 0.05, "boom", -19, sec=0.9)
    add(T["slip"] + 0.3, "pop", -20, f0=420, f1=260, sec=0.1)
    add(T["home"] - 0.05, "pop", -20, f0=420, f1=260, sec=0.1)
    add(T["torn"] - 0.18, "boom", -17, sec=0.7)
    k, t = 0, T["dirt"] - 0.4
    while t < T["after"] - 0.3:
        add(t, "crinkle", -22, -0.3, sec=0.22, dens=90, seed=11 + k)
        t += 0.42
        k += 1
    add(T["fire"] - 0.28, "boom", -18, sec=0.9)
    add(T["comments"] - 0.7, "pop", -22, f0=760, f1=340, sec=0.09)
    add(T["collapse"] + 0.5, "boom", -19, sec=0.5)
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
