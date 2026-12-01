#!/usr/bin/env python
"""Score, sound design and mix for a sketch film -> a mastered soundtrack.

Reads `projects/<id>/sketch.json`: its `audio.score` (sampled-instrument score, see
_sketchaudio.py for the notation), `audio.sfx` (timed sound cues), the VO timeline written by
sketch-vo.py, and optional plane/object automation written by sketch-render.py --automation.
Renders music, SFX and voice, ducks the music under speech, holds it at least
`voice_margin_db` under the voice wherever the voice speaks (the voice gate: a score written too
loud cannot bury the narration), mixes, and masters to EBU R128 (-14 LUFS, -1.5 dBTP by default)
with a two-pass loudnorm. A score with a volume outside 0..1.5 is refused before anything renders.
A score's `"tracks"` lay recordings from the film's folder into the music (a song its owner
supplied: `{"file", "at", "from", "sec", "gain", "fade_in", "fade_out", "db"}`, see
_sketchaudio.check_tracks); each is levelled on its own loudest second, then ducked and held
under the voice like the score.

Every stage is timed into the project's run log (run-log.py reads it), and the stage table is
printed at the end -- the answer to "how long does the audio for a film take".

Outputs, in projects/<id>/audio/:
    mix_pre.wav     the un-mastered mix          stem_music/sfx/vo.wav   (--stems)
    final.wav       mastered, 24-bit             final.mp3               for the HTML player
    balance.json    music / ducked / heard / sfx / voice per 2 s, and what the voice gate did

A manifest `tail` ({secs, audio}: a closing after the film) adds its recording after the film's
sound, which still ends at the film's end. `--from-mix <mix_pre.wav>` goes the other way for a
film already mixed: it cuts that mix to the manifest's length and masters it again, with nothing
synthesised -- how a film loses its closing and keeps its sound (the studio's unbrand.py).

Manifest keys (audio block), all optional except score:
    score, sfx, automation ("temp/automation.json"), vo_timeline ("audio/vo/timeline.json")
    music: false -- a film with no music: the score's events are not played, whatever it holds,
          and neither are the pitched cues (_sketchaudio.TONAL_FX: a sampled note, a chime);
          the voice and the unpitched sounds are mixed and mastered as ever
    mix: {music_db: 6, sfx_db: 3, vo_db: -17, duck: .62, reverb_sec: 2.3, music_reverb: .9,
          sfx_reverb: .8, fade_out: .6, voice_margin_db: 8 (null: no voice gate)}
    master: {lufs: -14, tp: -1.5}
The voice takes a touch of the music's reverb, unless the film's vo.json says "dry": true.

Invoke as:
    python scripts/sketch-audio.py --manifest projects/<id>/sketch.json --plan
    python scripts/sketch-audio.py --manifest projects/<id>/sketch.json
    python scripts/sketch-audio.py --manifest projects/<id>/sketch.json --levels --stems
    python scripts/sketch-audio.py --manifest projects/<id>/sketch.clean.json --from-mix audio/mix_pre.wav
"""

import sys
import os
import json
import argparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _env  # noqa: E402 -- re-execs into .venv; before any 3rd-party import

import numpy as np  # noqa: E402

import _project  # noqa: E402
import _sketch  # noqa: E402
import _sketchaudio as A  # noqa: E402

SR = _sketch.SR


def load_json(m, key, default=None):
    p = m.get("audio", {}).get(key, default)
    if not p:
        return None, None
    path = _sketch.rel(m, p)
    if not os.path.exists(path):
        return None, path
    with open(path, encoding="utf-8") as f:
        return json.load(f), path


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--manifest", required=True)
    ap.add_argument(
        "--plan",
        action="store_true",
        help="validate score/cues, list what would be fetched and rendered; render nothing",
    )
    ap.add_argument(
        "--levels",
        action="store_true",
        help="print the per-2s balance table of music / sfx / voice",
    )
    ap.add_argument(
        "--stems", action="store_true", help="also write the music, sfx and voice stems"
    )
    ap.add_argument("--no-vo", action="store_true", help="mix without the voice (music + sfx only)")
    ap.add_argument(
        "--from-mix",
        metavar="WAV",
        help="master this un-mastered mix (a mix_pre.wav, manifest-relative) cut to the "
        "manifest's length, instead of mixing: the same film with its closing gone",
    )
    args = ap.parse_args()

    m = _sketch.load(args.manifest)
    dur = float(m["duration"])
    au = m.get("audio", {})
    if args.from_mix:
        return remaster(m, args, {"lufs": -14.0, "tp": -1.5, **au.get("master", {})})
    mix = {
        "music_db": 6.0,
        "sfx_db": 3.0,
        "vo_db": -17.0,
        "duck": 0.62,
        "reverb_sec": 2.3,
        "music_reverb": 0.9,
        "sfx_reverb": 0.8,
        "fade_out": 0.6,
        "voice_margin_db": 8.0,
        **au.get("mix", {}),
    }
    master = {"lufs": -14.0, "tp": -1.5, **au.get("master", {})}

    score, score_p = load_json(m, "score")
    if score is None:
        sys.exit("no score: set audio.score in %s (missing: %s)" % (m["_path"], score_p))
    cues, _ = load_json(m, "sfx")
    kit, _ = load_json(m, "sounds", "sounds.json")  # a series' kept sounds, played by name
    try:
        score, cues = A.expand_sounds(score, cues or [], kit)
    except ValueError as e:
        sys.exit(str(e))
    bad = A.check_score(score)
    if bad:
        sys.exit("%s: volumes that cannot be right\n  %s" % (score_p, "\n  ".join(bad)))
    bad = A.check_tracks(score, m["_dir"])
    if bad:
        sys.exit("%s: recorded tracks that cannot play\n  %s" % (score_p, "\n  ".join(bad)))
    quiet = None
    if au.get("music") is False:  # a film with no music: said once, in the manifest
        score, cues, quiet = A.no_music(score, cues)
    autom, _ = load_json(m, "automation", "temp/automation.json")
    tl_path = _sketch.rel(m, au.get("vo_timeline", "audio/vo/timeline.json"))
    timeline = None
    if not args.no_vo and os.path.exists(tl_path):
        with open(tl_path, encoding="utf-8") as f:
            timeline = json.load(f)

    events = A.score_events(score)
    need = A.needed_samples(events)
    for c in cues:
        if c["fx"] == "sample":
            for nt in c.get("notes") or [c["note"]]:
                need.add((c["inst"], A.M(nt)))
        elif c["fx"] not in A.FX and c["fx"] not in ("air",):
            sys.exit(
                "sfx cue at %.2fs: unknown fx %r (have: %s)"
                % (c.get("t", -1), c["fx"], ", ".join(sorted(A.FX)))
            )
    missing = [p for p in need if not os.path.exists(A.sample_path(*p))]
    last = max((e[2] for e in events), default=0) * 60.0 / score.get("bpm", 120)

    print("%s  (%.1fs @ %s bpm)" % (m["_id"], dur, score.get("bpm", 120)))
    print(
        "  score:  %d note events, %d instruments, last note at %.1fs"
        % (len(events), len({e[0] for e in events}), last)
    )
    print(
        "  sfx:    %d cues (%s)" % (len(cues), ", ".join(sorted({c["fx"] for c in cues})) or "none")
    )
    print(
        "  voice:  %s"
        % (
            "%d lines from %s" % (len(timeline["lines"]), os.path.relpath(tl_path, _env.ROOT))
            if timeline
            else "none"
        )
    )
    for t in score.get("tracks") or []:
        print(
            "  track:  %s from %gs%s, in the film at %gs"
            % (
                t["file"],
                t.get("from", 0),
                " for %gs" % t["sec"] if "sec" in t else "",
                t.get("at", 0),
            )
        )
    if quiet is not None:
        print(
            "  no music (audio.music: false): %d score events and %d pitched cues not played%s"
            % (
                quiet["events"],
                len(quiet["cues"]),
                " (%s)" % ", ".join(quiet["cues"]) if quiet["cues"] else "",
            )
        )
    print("  samples: %d needed, %d to fetch into %s" % (len(need), len(missing), A.SOUNDFONT))
    print("  master: %s LUFS, %s dBTP" % (master["lufs"], master["tp"]))
    if args.plan:
        print("\n  --plan: nothing rendered")
        return

    stages = ["samples", "music", "sfx", "voice", "mix", "master"]
    with _sketch.Stages(m, "sketch-audio", stages, argv=sys.argv[1:]) as st:
        with st("samples"):
            n_miss, got = A.fetch_samples(need)
            print("  fetched %d of %d missing notes" % (got, n_miss))
        with st("music"):
            dry, mwet, _ = A.render_score(score, dur)
            dry = dry + A.render_tracks(score, dur, m["_dir"])  # recordings, in the music
            ir = A.make_ir(mix["reverb_sec"])
            music = A.hp(dry + A.reverb(mwet, ir) * mix["music_reverb"], 35)
        with st("sfx"):
            sfx, swet = A.render_sfx(cues, dur, autom)
            sfx = sfx + A.reverb(swet, ir) * mix["sfx_reverb"]
        with st("voice"):
            if timeline:
                vo = A.build_vo(timeline, dur, mix["vo_db"], base=m["_dir"])
                vo_st = A.vo_stereo(vo, ir, dry=(m.get("vo") or {}).get("dry") is True)
                gain = A.duck_gain(vo, mix["duck"])
            else:
                vo_st, gain = np.zeros((2, int(dur * SR))), np.ones(int(dur * SR))
        with st("mix"):
            Mg, Sg = 10 ** (mix["music_db"] / 20), 10 ** (mix["sfx_db"] / 20)
            ducked = music * gain * Mg
            gate = None
            if timeline and mix["voice_margin_db"] is not None:
                vgate, gate = A.voice_gate(ducked, vo_st, float(mix["voice_margin_db"]))
                heard = ducked * vgate
            else:
                heard = ducked
            print("  " + gate_line(gate))
            out = heard + sfx * Sg + vo_st
            k = int(mix["fade_out"] * SR)
            if k:
                out[:, -k:] *= np.linspace(1, 0, k) ** 1.5
            out = with_tail(m, out, dur, mix["vo_db"])
            out = out / (np.abs(out).max() + 1e-9) * 0.89
            pre = os.path.join(m["_audio"], "mix_pre.wav")
            _sketch.write_wav(pre, out)
            if args.stems:
                for name, x in (("music", music * Mg), ("sfx", sfx * Sg), ("vo", vo_st)):
                    _sketch.write_wav(os.path.join(m["_audio"], "stem_%s.wav" % name), x * 0.5)
            # the film's balance (the closing after it is the studio's, not the film's), kept
            # beside the mix: the studio's sound tool shows it to Claude, who cannot listen
            names, rows = A.levels_table(
                {
                    "music": music * Mg,
                    "ducked": ducked,
                    "heard": heard,
                    "sfx": sfx * Sg,
                    "voice": vo_st,
                }
            )
            bal = os.path.join(m["_audio"], "balance.json")
            with open(bal, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "step": 2.0,
                        "columns": ["sec"] + names,
                        "rows": [[round(float(v), 1) for v in r] for r in rows],
                        "voice_gate": gate,
                    },
                    f,
                )
            if args.levels:
                print("\n  %5s " % "sec" + " ".join("%8s" % n for n in names))
                for r in rows:
                    print("  %5.0f " % r[0] + " ".join("%8.1f" % v for v in r[1:]))
        with st("master"):
            final, mp3, lufs = write_master(m, pre, master)

    _project.record(
        m["_id"],
        "sketch soundtrack mastered (%s LUFS)" % lufs,
        out=final,
        script=__file__,
        argv=sys.argv[1:],
        kind="audio",
        manifest=m["_path"],
        sidecars={"mp3": mp3, "mix_pre": pre, "balance": bal},
    )


def write_master(m, pre, master):
    """final.wav and final.mp3 from an un-mastered mix: (final, mp3, its measured LUFS)."""
    import subprocess

    final = os.path.join(m["_audio"], "final.wav")
    A.loudnorm(pre, final, master["lufs"], master["tp"], lowpass=master.get("lowpass"))
    mp3 = os.path.join(m["_audio"], "final.mp3")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", final, "-c:a", "libmp3lame", "-b:a", "192k", mp3],
        check=True,
    )
    lufs, peak = A.measure(final)
    print("  final: %s LUFS integrated, %s dBTP" % (lufs, peak))
    return final, mp3, lufs


def remaster(m, args, master):
    """--from-mix: a mix already made, cut to the manifest's length and mastered again. Nothing is
    synthesised and no voice is asked for, so a film whose manifest lost its tail (the Free
    plan's closing) sounds exactly as it did, and ends where the film does."""
    src = _sketch.rel(m, args.from_mix)
    if not os.path.isfile(src):
        sys.exit("--from-mix: no such mix: %s" % src)
    x = _sketch.decode(src, SR, mono=False)
    n = int(round(_sketch.total(m) * SR))
    if x.shape[1] < n - SR // 10:
        sys.exit(
            "--from-mix: %s is %.2f s, shorter than the film's %.2f s"
            % (args.from_mix, x.shape[1] / SR, n / SR)
        )
    x = x[:, :n]
    if x.shape[1] < n:
        x = np.concatenate([x, np.zeros((x.shape[0], n - x.shape[1]))], axis=1)
    x = x / (np.abs(x).max() + 1e-9) * 0.89
    print("%s  (%.1fs, from %s)" % (m["_id"], n / SR, os.path.relpath(src, m["_dir"])))
    with _sketch.Stages(m, "sketch-audio", ["mix", "master"], argv=sys.argv[1:]) as st:
        with st("mix"):
            pre = os.path.join(m["_audio"], "mix_pre.wav")
            _sketch.write_wav(pre, x)
        with st("master"):
            final, mp3, lufs = write_master(m, pre, master)
    _project.record(
        m["_id"],
        "sketch soundtrack mastered again from its mix (%s LUFS)" % lufs,
        out=final,
        script=__file__,
        argv=sys.argv[1:],
        kind="audio",
        manifest=m["_path"],
        sidecars={"mp3": mp3, "mix_pre": pre},
    )


def gate_line(gate):
    """What the voice gate did, in one line."""
    if gate is None:
        return "voice gate: off (no narration, or voice_margin_db is null)"
    if gate["max_cut_db"] <= 1.0:
        return "voice gate: the music stays %g dB or more under the voice" % gate["margin_db"]
    spans = gate["spans"]
    where = ", ".join("%.1f-%.1f s" % tuple(s) for s in spans[:6])
    more = " and %d more" % (len(spans) - 6) if len(spans) > 6 else ""
    return (
        "voice gate: the music came within %g dB of the voice; pulled down up to %.1f dB "
        "over %.1f s (%s%s)" % (gate["margin_db"], gate["max_cut_db"], gate["seconds"], where, more)
    )


def with_tail(m, out, dur, vo_db):
    """The film's sound, then the closing's (the manifest's tail): its own recording, as loud as
    the narration, after the film has ended as it always does."""
    tail = m.get("tail") or {}
    n = int(round(_sketch.total(m) * SR)) - out.shape[1]
    if n <= 0:
        return out
    out = np.concatenate([out, np.zeros((2, n))], axis=1)
    if tail.get("audio"):
        x = A.hp(_sketch.decode(_sketch.rel(m, tail["audio"]), SR, mono=True), 70)
        a = np.abs(x)
        x = x / (np.sqrt(np.mean(x[a > a.max() * 0.05] ** 2)) + 1e-9) * 10 ** (vo_db / 20)
        i0 = int(dur * SR)
        x = x[: out.shape[1] - i0]
        out[:, i0 : i0 + len(x)] += x
    return out


if __name__ == "__main__":
    main()
