"""Write score.json and sfx.json for vertical Short 5 of the map films ("A fight, a new name, and a death")
from its voice timeline.

Every cue sits on the word film.js hangs its picture on, so a re-recorded line moves its sound too. The
music is the series' own, quietly under the narrator (sounds.json, from the episode "Fire Alone"): a
driving gallop under the run, the hush when Bluestar speaks from the Highrock, the collar video's fight
strings into the snap, the prophecy's chord for the name and the star, and a low drone from Ravenpaw's
news to Tigerclaw. Its kept sounds (Rusty's bell, the fight hits, claws on earth, StarClan's shimmer) are
cued by name.

Invoke as: python projects/warrior-cats-map/shorts/s5-firepaw/sound.py          (after sketch-vo.py)
           python projects/warrior-cats-map/shorts/s5-firepaw/sound.py --list   (print the cues, write nothing)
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
        fight=w(0, "fight"), name=w(0, "name"), deputy=w(0, "deputy"),
        meet=by_i[1]["start"], lion=w(1, "lionheart"), white=w(1, "whitestorm"), slow=w(1, "slow"), test=w(1, "test"),
        fallen=w(2, "fallen"), pines=w(2, "pines"), ruts=w(2, "ruts"), tree=w(2, "tree"), foul=w(2, "foul"), never=w(2, "never"), wades=w(2, "wades"),
        ravine=by_i[3]["start"], gorse=w(3, "gorse"), frm=w(3, "from"), tells=w(3, "tells"), outsider=w(3, "outsider"),
        hates=by_i[4]["start"], longtail=w(4, "longtail"), once=w(4, "once"), always=w(4, "always"), hungry=w(4, "hungry"),
        leaps=w(5, "leaps"), roll=w(5, "roll"), bites=w(5, "bites"), breathe=w(5, "breathe"),
        throws=by_i[6]["start"], weight=w(6, "weight"), snap=w(6, "snap"), holding=w(6, "holding"),
        why=by_i[7]["start"], mark=w(7, "mark"), choke=w(7, "choke"), free=w(7, "free"),
        clever=by_i[8]["start"], sign=w(8, "sign"), argues=w(8, "argues"),
        shaft=w(9, "shaft"), blazes=w(9, "blazes"), named=w(9, "firepaw"), fire2=w(9, "fire", 1), flash=w(9, "flash"), know=w(9, "know"), proph=w(9, "fire", 2),
        calling=by_i[10]["start"], staggers=w(10, "staggers"), where=w(10, "wheres"),
        climbs=w(11, "climbs"), three=w(11, "three"), dead=w(11, "redtail"), deadend=by_i[11]["end"],
        tiger=by_i[12]["start"], carrying=w(12, "carrying"), already=w(12, "already"), story=w(12, "story"),
        nxt=by_i[13]["start"], sub=w(13, "subscribe"), end=by_i[13]["end"],
    )
    run = T["slow"] - 0.15
    water = T["foul"] - 0.45
    camp = T["frm"] - 0.15
    dur = T["end"] + 1.5
    beat = 60.0 / BPM

    ev = []

    def notes(inst, vel, items, **kw):
        ev.append({"inst": inst, "vel": vel, "notes": "; ".join("%g %s %g %g" % (b(t), n, d, v) for t, n, d, v in items), **kw})

    def hold(t0, t1):
        return round(max(0.25, (t1 - t0) * BPM / 60.0), 2)

    def pulse(inst, vel, t0, t1, pat, step, v=0.55, dur_=0.3):
        items, t, i = [], t0, 0
        while t < t1 - 0.05:
            items.append((t, pat[i % len(pat)], dur_, v))
            t += step
            i += 1
        if items:
            notes(inst, vel, items)

    # 0: the headline: a hit for the fight, a harp for the name, the floor drops for the death
    notes("timpani", 0.9, [(0.05, "D2", 2, 0.8), (T["fight"], "D2", 2, 1.0)])
    notes("orchestral_harp", 0.6, [(T["name"] + k * 0.07, n, 2, 0.6) for k, n in enumerate(["D4", "F4", "A4", "D5"])])
    notes("contrabass", 0.55, [(T["deputy"], "D1", hold(T["deputy"], T["meet"] + 0.3), 0.8)])
    notes("tremolo_strings", 0.3, [(T["deputy"], "D3+F3+Ab3", hold(T["deputy"], T["meet"]), 0.5)])
    # 1: at sunhigh: Graypaw's bright theme, lightly, while they wait
    ev.append({"type": "theme", "theme": "graypaw", "at": [b(T["meet"] + 0.05)], "only": ["pizzicato_strings", "xylophone"]})
    # 2: the run: a galloping bass and drums, a hit on every leap; the strings stop at the foul water
    pulse("pizzicato_strings", 0.55, run, water, ["D2", "D2", "A2", "D2", "F2", "D2", "A2", "C3"], beat / 2, 0.6)
    pulse("timpani", 0.5, run, water, ["D2", "A1"], beat, 0.55, 0.5)
    notes("string_ensemble_1", 0.45, [(run, "D3+A3+D4", hold(run, T["pines"]), 0.55), (T["pines"], "F3+A3+D4", hold(T["pines"], T["ruts"]), 0.55), (T["ruts"], "G3+Bb3+D4", hold(T["ruts"], water), 0.6)])
    notes("clarinet", 0.45, [(T["foul"], "Eb4", 1.5, 0.55), (T["never"], "D4", hold(T["never"], T["wades"]), 0.45)])
    notes("tremolo_strings", 0.22, [(T["never"], "D4+F4", hold(T["never"], T["wades"]), 0.5)])
    notes("orchestral_harp", 0.6, [(T["wades"] + 1.5 + k * 0.07, n, 2, 0.6) for k, n in enumerate(["D4", "F4", "A4", "D5", "F5"])])
    # 3: the ravine, the gorse; then the hush when Bluestar speaks
    notes("contrabass", 0.5, [(T["ravine"], "D1", hold(T["ravine"], camp), 0.6)])
    notes("french_horn", 0.45, [(T["gorse"], "D3", 1.5, 0.6)])
    ev.append({"type": "theme", "theme": "bluestar_hush", "at": [b(camp + 0.1)]})
    # 4: the Clan hates it; Longtail: a stab on each jeer
    notes("tremolo_strings", 0.3, [(T["hates"], "D3+F3+Ab3", hold(T["hates"], T["leaps"] - 0.2), 0.5)])
    for k, key in enumerate(("once", "always", "hungry")):
        notes("pizzicato_strings", 0.6, [(T[key], ["D3+A3", "D3+Bb3", "D3+C4"][k], 1, 0.7)])
    # 5-6: the fight: fast low strings and drums, rising into the snap
    fight, t, i = [], T["leaps"], 0
    while t < T["snap"] - 0.15:
        fight.append((t, ["D2", "D2", "F2", "D2", "Ab2", "D2", "F2", "E2"][i % 8], 0.3, 0.6 + 0.25 * min(1.0, (t - T["leaps"]) / 6.0)))
        t += beat / 2
        i += 1
    notes("string_ensemble_1", 0.42, fight)
    notes("timpani", 0.55, [(T["leaps"], "D2", 1, 0.9), (T["bites"], "A1", 1, 0.8), (T["breathe"], "D2", 1, 0.7), (T["weight"], "A1", 1, 0.8)])
    ev.append({"inst": "tremolo_strings", "vel": 0.3, "swell": [0.3, 1.1], "notes": "%g D4+F4+Ab4 %g" % (b(T["breathe"]), hold(T["breathe"], T["snap"]))})
    notes("timpani", 1.0, [(T["snap"], "D2", 3, 1.0)])
    notes("orchestral_harp", 0.6, [(T["snap"] + 0.25 + k * 0.07, n, 2, 0.6) for k, n in enumerate(["D6", "A5", "F5", "D5", "A4"])])
    # 7: why it matters: still, then warm on "free"
    notes("string_ensemble_1", 0.4, [(T["why"], "D3+A3", hold(T["why"], T["choke"] - 0.3), 0.45), (T["choke"] - 0.35, "D3+F3+Ab3", hold(T["choke"], T["free"] - 0.3), 0.5)])
    notes("orchestral_harp", 0.7, [(T["free"] - 0.1 + k * 0.07, n, 3, 0.7) for k, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"])])
    notes("french_horn", 0.55, [(T["free"], "D3+A3+D4", hold(T["free"], T["clever"] - 0.1), 0.75)])
    # 8: StarClan's sign
    notes("music_box", 0.5, [(T["sign"] + k * 0.22, n, 1.5, 0.5) for k, n in enumerate(["A5", "D6", "F#6", "A6"])])
    notes("string_ensemble_1", 0.45, [(T["clever"] + 0.3, "D3+F#3+A3", hold(T["clever"] + 0.3, T["shaft"] - 0.3), 0.5)])
    # 9: the name; her eyes; the prophecy's own chord on its words
    notes("orchestral_harp", 0.7, [(T["named"] - 0.2 + k * 0.07, n, 3, 0.7) for k, n in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5"])])
    notes("french_horn", 0.6, [(T["named"] - 0.1, "D3+F#3+A3+D4", hold(T["named"], T["flash"]), 0.75)])
    notes("celesta", 0.5, [(T["flash"] + k * 0.12, n, 1.5, 0.55) for k, n in enumerate(["A5", "E6", "A6"])])
    ev.append({"type": "theme", "theme": "prophecy", "at": [b(T["proph"] - 0.15)]})
    # 10-11: the Clan's cheer breaks off; Ravenpaw; three words
    ev.append({"type": "theme", "theme": "graypaw", "at": [b(T["calling"])], "only": ["pizzicato_strings"]})
    notes("tremolo_strings", 0.32, [(T["staggers"], "D3+Eb3+Ab3", hold(T["staggers"], T["dead"] - 0.1), 0.5)])
    notes("timpani", 0.8, [(T["staggers"], "D2", 2, 0.8), (T["where"], "A1", 2, 0.8)])
    ev.append({"type": "roll", "inst": "timpani", "note": "D2", "from": b(T["three"]), "to": b(T["dead"] - 0.06), "v0": 0.1, "v1": 0.6})
    notes("contrabass", 0.6, [(T["dead"], "D1", hold(T["dead"], T["nxt"]), 0.85)])
    # 12: Tigerclaw: a slow heartbeat under a low drone
    notes("string_ensemble_1", 0.4, [(T["tiger"], "D2+Ab2+D3", hold(T["tiger"], T["nxt"]), 0.5)])
    notes("timpani", 0.6, [(T["tiger"] + k * beat * 1.5, "D2", 1, 0.55 + 0.05 * k) for k in range(int((T["nxt"] - T["tiger"]) / (beat * 1.5)))])
    # 13: next, and the ask
    notes("tremolo_strings", 0.3, [(T["nxt"] + 0.2, "Bb3+Db4", hold(T["nxt"] + 0.2, T["sub"] - 0.3), 0.5)])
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

    for t in (T["meet"], run, water, T["ravine"], camp, T["leaps"] - 0.12, T["snap"], T["why"], T["clever"], T["shaft"] - 0.35, T["blazes"] - 0.2, T["know"] + 0.2, T["calling"], T["tiger"] - 0.1, T["nxt"], T["sub"] - 0.25):
        cut(t)
    # the headline
    sound(T["fight"], "fight_hit", db=-16)
    add(T["fight"] + 0.05, "zip", -22, sec=0.18, f0=2400, f1=600)
    add(T["deputy"], "boom", -16, sec=1.0)
    # the run: paws, a whoosh on each leap, leaves, the bell jingling, a splash, the foul water
    k, t = 0, run
    while t < water - 0.1:
        add(t, "thunk", -30, (0.2 if k % 2 else -0.2), sec=0.12)
        t += 0.31
        k += 1
    for t in (T["fallen"] + 0.2, T["fallen"] + 0.5, T["fallen"] + 0.85, T["tree"], T["tree"] + 0.6):
        add(t, "whoosh", -24, sec=0.35, f0=400, f1=1800, curve=0.7)
    sound(T["pines"], "leaves_rustle")
    for k in range(3):
        sound(run + 0.4 + k * 1.6, "rusty_bell", db=-24)
    add(T["foul"] - 0.2, "crinkle", -24, sec=0.6, dens=40, seed=5)
    add(water + 0.1, "crinkle", -20, sec=0.5, dens=120, seed=9)  # the two warriors splash into it
    add(T["wades"], "crinkle", -18, sec=0.7, dens=140, seed=13)
    add(T["wades"] + 0.6, "crinkle", -22, sec=0.6, dens=110, seed=14)
    sound(T["wades"] + 1.5, "rusty_bell", db=-20)
    # the ravine, the gorse parting
    sound(T["gorse"], "leaves_rustle", db=-20)
    sound(camp - 0.3, "leaves_rustle", db=-18)
    # the camp: the Clan's noise on "hates"; Longtail steps out
    add(T["hates"], "crinkle", -26, sec=0.8, dens=60, seed=21)
    add(T["longtail"] - 0.3, "swoosh_soft", -24, 0.4, sec=0.6)
    # the fight, the snap
    add(T["leaps"] - 0.12, "whoosh", -16, sec=0.45, f0=300, f1=2600, curve=0.7)
    sound(T["leaps"] + 0.5, "fight_hit", db=-15)
    k, t = 0, T["leaps"] + 0.6
    while t < T["bites"] - 0.4:
        add(t, "pop", -19, (0.3 if k % 2 else -0.3), f0=300 + (k % 3) * 160, f1=160, sec=0.09)
        if k % 3 == 1:
            sound(t + 0.05, "fight_hit", db=-20, pan=0.2)
        t += 0.27
        k += 1
    sound(T["bites"] - 0.3, "rusty_bell", db=-13)
    add(T["breathe"] - 0.2, "boom", -22, sec=0.7)
    sound(T["weight"], "claw_skid", db=-18)
    add(T["snap"], "zip", -14, sec=0.16, f0=3000, f1=400)
    add(T["snap"] + 0.02, "boom", -13, sec=1.0)
    sound(T["snap"] + 0.1, "rusty_bell", db=-12)
    sound(T["snap"] + 0.45, "rusty_bell", db=-19)
    # why, the sign, the name
    add(T["free"] - 0.05, "boom", -19, sec=0.9)
    add(T["clever"] + 0.05, "whoosh", -20, sec=0.5, f0=300, f1=1500, curve=0.7)
    add(T["clever"] + 0.75, "thunk", -20, sec=0.2)
    sound(T["sign"] - 0.2, "starclan_sign", db=-18)
    add(T["named"] - 0.1, "boom", -18, sec=0.9)
    sound(T["know"] + 0.25, "starclan_sign", db=-16)
    # Ravenpaw, three words; Tigerclaw
    add(T["staggers"], "thunk", -20, sec=0.3)
    add(T["dead"], "boom", -11, sec=1.8)
    add(T["dead"], "thunk", -13, sec=0.5)
    sound(T["tiger"], "leaves_rustle", db=-16)
    add(T["story"] - 0.1, "boom", -17, sec=1.2)
    # the ask
    add(T["sub"] - 0.25, "pop", -22, f0=700, f1=380, sec=0.08)
    add(T["end"] - 0.45, "pop", -18, f0=500, f1=300, sec=0.07)
    sound(T["end"] - 0.3, "rusty_bell", db=-14)
    cues.sort(key=lambda c: c["t"])

    # every word clear: an effect that sounds under a spoken word is ducked 8 dB (its hit between words stays full). The
    # fight clatter had masked line 5 ("leaps" heard as "leave", "pulls" as "fools")
    with open(os.path.join(HERE, "sounds.json"), encoding="utf-8") as f:
        kit = {k: v["cue"] for k, v in json.load(f)["sounds"].items()}
    words = sorted((x["s"], x.get("e", x["s"] + 0.3)) for ln in by_i.values() for x in ln.get("words") or [])
    hit_at = lambda t0, t1: next(((s0, e0) for s0, e0 in words if s0 < t1 and e0 > t0), None)
    ducked = moved = 0
    for c in cues:
        base = kit.get(c.get("sound"), {}) if c.get("sound") else c
        fx = base.get("fx") if c.get("sound") else c.get("fx")
        sec = float((c.get("args") or base.get("args") or {}).get("sec", 0.5))
        w = hit_at(c["t"], c["t"] + min(sec, 1.2))
        if not w:
            continue
        if fx in ("boom", "zip", "thunk") and sec <= 1.8:  # a hit on a word: moved to the next pause in the speech, if one comes soon ("Snap!" is said, then the crack)
            k = words.index(w)
            while k + 1 < len(words) and words[k + 1][0] - words[k][1] < 0.22 and words[k][1] - c["t"] < 1.2:
                k += 1
            if k + 1 >= len(words) or words[k + 1][0] - words[k][1] >= 0.22:
                c["t"] = round(words[k][1] + 0.02, 3)
                moved += 1
                if not hit_at(c["t"], c["t"] + .3):
                    continue
        c["db"] = round(float(c.get("db", base.get("db", -20))) - (14.0 if sec > 1.0 or fx == "boom" else 9.0), 1)
        ducked += 1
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
    print("score.json: %d events at %d bpm; sfx.json: %d cues, %d moved off words, %d ducked under words" % (len(ev), BPM, len(cues), moved, ducked))


if __name__ == "__main__":
    main()
