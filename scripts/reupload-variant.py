#!/usr/bin/env python
"""A re-upload variant of a finished film: the same film, a different file.

Putting a film that is already on one YouTube channel onto another one as the very same file reads
to YouTube as reused content. This makes a copy nobody watching would tell apart, in one encode:
the picture zoomed a few percent and cropped back to its frame, its brightness, saturation, gamma
and hue nudged; the whole film a few percent faster; the sound pitched a little and given a gentle
presence lift; the container's metadata dropped. Every number is in the config
(default config/reupload/variant.json), so the next move uses the same recipe or a stated other.

The output folder is a sketch-film folder that `studio/import_film.py` takes as it is
(sketch.json, outputs/film.mp4, outputs/film_poster.png, outputs/film.vtt retimed to the new
speed when the source has captions), so the variant becomes a kitcut.ai film of a project and is
published through the site's queue like any episode.

Invoke as:
    python scripts/reupload-variant.py --src film.mp4 --out <dir> --plan        (filters, length)
    python scripts/reupload-variant.py --src film.mp4 --out <dir> --title "..." \\
        [--vtt film.vtt] [--film studio-...] [--project <id>] [--config <json>]
"""

import os
import re
import sys
import json
import argparse
import subprocess

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _env  # noqa: E402 -- re-execs into .venv; before any 3rd-party import
import _encode  # noqa: E402
import _project  # noqa: E402

CONFIG = os.path.join("config", "reupload", "variant.json")


def probe(path):
    """(width, height, fps, seconds, audio sample rate) of the source."""
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path],
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    j = json.loads(out)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    a = next((s for s in j["streams"] if s["codec_type"] == "audio"), None)
    num, den = (int(x) for x in v["r_frame_rate"].split("/"))
    return (
        int(v["width"]),
        int(v["height"]),
        num / den,
        float(j["format"]["duration"]),
        int(a["sample_rate"]) if a else None,
    )


def filters(cfg, w, h, rate):
    """The video and audio filter chains the config asks for."""
    z, sp, p = float(cfg["zoom"]), float(cfg["speed"]), float(cfg["pitch"])
    zw, zh = 2 * round(w * z / 2), 2 * round(h * z / 2)
    vf = (
        "scale=%d:%d:flags=lanczos,crop=%d:%d:(iw-%d)/2:(ih-%d)/2,"
        "eq=brightness=%s:saturation=%s:gamma=%s,hue=h=%s,setpts=PTS/%s"
        % (zw, zh, w, h, w, h, cfg["brightness"], cfg["saturation"], cfg["gamma"], cfg["hue"], sp)
    )
    eq = cfg.get("audio_eq") or {}
    af = None
    if rate:
        af = "asetrate=%d,aresample=%d,atempo=%.6f" % (round(rate * p), rate, sp / p)
        if eq:
            af += ",equalizer=f=%s:t=q:w=%s:g=%s" % (eq["freq"], eq["width_q"], eq["gain_db"])
    return vf, af


def stamp(t):
    h, rest = divmod(t, 3600)
    m, s = divmod(rest, 60)
    return "%02d:%02d:%06.3f" % (h, m, s)


def retime_vtt(src, dst, speed):
    """The captions on the new clock: every cue time divided by the speed."""

    def one(m):
        hh, mm, ss = m.group(1), m.group(2), m.group(3)
        t = (int(hh or 0) * 3600 + int(mm) * 60 + float(ss)) / speed
        return stamp(t)

    pat = re.compile(r"(?:(\d+):)?(\d{2}):(\d{2}\.\d{3})")
    with open(src, encoding="utf-8") as f:
        text = f.read()
    with open(dst, "w", encoding="utf-8") as f:
        f.write(pat.sub(one, text))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    ap.add_argument("--src", required=True, help="the finished film (mp4)")
    ap.add_argument("--out", required=True, help="the import folder to write")
    ap.add_argument("--config", default=CONFIG)
    ap.add_argument("--title", help="the film's title in sketch.json")
    ap.add_argument("--vtt", help="the source's captions, retimed into outputs/film.vtt")
    ap.add_argument("--film", help="the source film's id, for the record")
    ap.add_argument("--project", help="a projects/<id> to record the render in")
    ap.add_argument("--plan", action="store_true", help="print the filters and length; no encode")
    args = ap.parse_args()

    cfg = json.load(open(_env.resolve(args.config), encoding="utf-8"))
    w, h, fps, secs, rate = probe(args.src)
    vf, af = filters(cfg, w, h, rate)
    new = secs / float(cfg["speed"])
    render = _encode.resolve(dict(cfg.get("render") or {}))
    print("source  %dx%d %.3f fps %.2fs  audio %s Hz" % (w, h, fps, secs, rate))
    print("video   %s" % vf)
    print("audio   %s" % af)
    print("encode  %s" % _encode.describe(render))
    print("result  %.2fs (%+.2fs)" % (new, new - secs))
    if args.plan:
        return

    outs = os.path.join(args.out, "outputs")
    os.makedirs(outs, exist_ok=True)
    mp4 = os.path.join(outs, "film.mp4")
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", args.src, "-map", "0:v:0", "-vf", vf]
    cmd += _encode.video_args(render) + ["-r", "%.6f" % fps]
    if af:
        cmd += ["-map", "0:a:0", "-af", af] + _encode.audio_args(cfg, rate=rate)
    cmd += ["-map_metadata", "-1", "-movflags", "+faststart", mp4]
    subprocess.run(cmd, check=True)

    got = probe(mp4)[3]
    if abs(got - new) > 0.5:
        sys.exit("rendered %.2fs, expected %.2fs" % (got, new))
    poster = os.path.join(outs, "film_poster.png")
    at = new * float(cfg.get("poster_at", 0.25))
    subprocess.run(
        [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-y",
            "-ss",
            "%.3f" % at,
            "-i",
            mp4,
            "-frames:v",
            "1",
            poster,
        ],
        check=True,
    )
    if args.vtt and os.path.isfile(args.vtt):
        retime_vtt(args.vtt, os.path.join(outs, "film.vtt"), float(cfg["speed"]))
    sk = {
        "title": args.title or os.path.basename(os.path.normpath(args.out)),
        "slug": "film",
        "duration": round(got, 3),
        "fps": round(fps, 3),
        "frame": [w, h],
        "cover": False,
        "from_film": args.film,
        "variant": {k: cfg[k] for k in ("zoom", "speed", "pitch", "hue")},
    }
    with open(os.path.join(args.out, "sketch.json"), "w", encoding="utf-8") as f:
        json.dump(sk, f, indent=2)
    if args.project:
        _project.record(
            args.project,
            "re-upload variant",
            out=mp4,
            script="scripts/reupload-variant.py",
            argv=sys.argv,
            kind="variant",
            manifest=args.config,
        )
    print("%s  %.2fs" % (mp4, got))


if __name__ == "__main__":
    main()
