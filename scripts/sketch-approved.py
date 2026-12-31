#!/usr/bin/env python
"""File a film's lines that other films already recorded as its approved recordings.

A series' characters often say again what they once said (a recap, a callback, a film that retells
an episode), and a new take of the same words in the same voice is a different performance from the
one the owner already heard and kept. This finds every line of a manifest's narration whose words,
service, voice and model match a line one of the given films recorded -- the key sketch-vo.py looks
approved recordings up by (_sketch.voice_line_key: the spoken words with [tags] out, the service, the
voice, the model) -- and copies that film's chosen take into the film's audio/vo/approved/ with an
index, so sketch-vo.py plays it instead of recording the line again. Nothing is recorded or spent.

A source is a film folder: its sketch.json (the voice inline or in "vo": "vo.json") and its
audio/vo/timeline.json, whose lines name the take that film used. Copy the line's text from the
source as it was written (its [tags] may differ: they are not part of the key); a speaker on another
service than the narrator is cast.<who>.tts in the manifest (see sketch-vo.py).

Invoke as: python scripts/sketch-approved.py --manifest projects/<id>/sketch.json --from <film> --list
           python scripts/sketch-approved.py --manifest projects/<id>/sketch.json --from <film> [--from <film> ...]
"""

import _env  # noqa: F401 -- re-execs into .venv with a clean environment

import argparse
import json
import os
import shutil
import sys
from importlib import import_module

import _sketch

vo_tool = import_module("sketch-vo")


def recorded(folder):
    """{key: {text, file, dur, who}} for every line a film recorded, by the key of its own voice."""
    m = _sketch.load(os.path.join(folder, "sketch.json"))
    vo = m.get("vo") or {}
    tl = os.path.join(folder, "audio", "vo", "timeline.json")
    if not os.path.exists(tl):
        sys.exit("%s has no audio/vo/timeline.json: its voice was never recorded" % folder)
    with open(tl, encoding="utf-8") as f:
        placed = json.load(f).get("lines", [])
    out = {}
    for row in placed:
        i = row["i"]
        if i >= len(vo.get("lines", [])):
            continue
        ln = vo["lines"][i]
        lvo = vo_tool.line_vo(vo, ln)
        key = _sketch.voice_line_key(ln["text"], lvo, vo_tool.line_tts(vo, ln))
        path = os.path.join(folder, row["file"])
        if os.path.exists(path):
            out[key] = {
                "text": ln["text"],
                "file": path,
                "dur": row.get("dur"),
                "who": ln.get("who"),
                "tts": vo_tool.line_tts(vo, ln),
                "voice": lvo.get("voice"),
                "model": lvo.get("model"),
                "from": os.path.basename(os.path.normpath(folder)),
            }
    return out


def main():
    """File the lines the given films already recorded; --list only says which."""
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--manifest", required=True, help="the film's sketch.json")
    ap.add_argument(
        "--from",
        dest="sources",
        action="append",
        required=True,
        help="a film folder that already recorded some of these lines (repeat for several)",
    )
    ap.add_argument("--list", action="store_true", help="say what would be filed; copy nothing")
    args = ap.parse_args()

    m = _sketch.load(args.manifest)
    vo = m.get("vo") or {}
    have = {}
    for src in args.sources:
        for k, e in recorded(src).items():
            have.setdefault(k, e)  # the first source given wins
    d = os.path.join(m["_audio"], "vo", _sketch.APPROVED)
    index, found, missing = {}, [], []
    for i, ln in enumerate(vo.get("lines", [])):
        if not ln.get("who"):
            continue
        lvo = vo_tool.line_vo(vo, ln)
        key = _sketch.voice_line_key(ln["text"], lvo, vo_tool.line_tts(vo, ln))
        if key in have:
            found.append((i, key, have[key]))
        else:
            missing.append(i)
    for i, _key, e in found:
        print(
            "  %2d  %-11s %5.2fs  %-8s %s"
            % (i, e["who"], e["dur"] or 0, e["from"][-8:], e["text"][:70])
        )
    for i in missing:
        ln = vo["lines"][i]
        print("  %2d  %-11s   new  %s" % (i, ln["who"], ln["text"][:80]))
    print(
        "%d of %d spoken lines already recorded; %d to record"
        % (len(found), len(found) + len(missing), len(missing))
    )
    if args.list:
        print("  --list: nothing copied")
        return
    os.makedirs(d, exist_ok=True)
    for _, key, e in found:
        shutil.copyfile(e["file"], os.path.join(d, key + ".wav"))
        index[key] = {k: e[k] for k in ("text", "tts", "voice", "model", "dur", "from")}
    if index:
        with open(os.path.join(d, "index.json"), "w", encoding="utf-8") as f:
            json.dump(index, f, indent=1, ensure_ascii=False)
        print("  %d recordings filed in %s" % (len(index), d))


if __name__ == "__main__":
    main()
