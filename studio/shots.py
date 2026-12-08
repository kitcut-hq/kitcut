"""A film's shot list, as data: the `// Shots:` comment block at the top of film.js that prompt.md
("Directing: every beat gets its shot") has the author write once the narration is recorded, one
line a beat:

    // Shots:
    // 0.0-3.1   "and one last star"   longing  wide, eye level; slow push towards the box
    // 6.2-7.7   "just out of reach"   want     close on leo, from the floor; hold  @leo
    // 9.0-11    "and off she goes"    relief   medium; she walks out of the frame  [meant]

parse(text) -> [{t0, t1, words, feeling, size, subject, meant}], in the film's order:

    size     the first size word on the line: wide, medium (a two-shot is one), close (a close-up),
             insert (a detail, an insert: a thing, not a person); None when the line names none.
             A move names where it lands ("push in to medium"): the motion check allows for that
    subject  the cast member an `@name` tag at the end of the line names (as the probe keys it:
             SK.cast.leo -> "leo"), or None
    meant    True when the line carries `[meant]` (or `[meant: why]`): what the frame cuts in this
             shot is cut on purpose -- an exit, a reveal, a detail. The motion check's framing
             events inside its window are set aside, listed as such, and never sent to the fix turn.

A film without a parsable block has no shots: nothing reads them, nothing changes.
"""

import re

_TIME = r"(\d+:\d{1,2}(?:\.\d+)?|\d+(?:\.\d+)?)"
_LINE = re.compile(
    r"^\s*//\s*" + _TIME + r"\s*(?:-|–|—|to)\s*(" + _TIME[1:-1] + r"|end)\s+(.*)$", re.I
)
_HEAD = re.compile(r"^\s*//\s*shots?\b[^:]{0,120}:", re.I)  # "// Shots:", "// Shots (one camera):"
# the first of these on a line is the shot's size; longer spellings first
_SIZES = (
    (r"two[- ]shot", "medium"),
    (r"close[- ]?ups?", "close"),
    (r"close", "close"),
    (r"medium", "medium"),
    (r"mid[- ]shot", "medium"),
    (r"wide(?:st|r)?", "wide"),
    (r"insert", "insert"),
    (r"detail", "insert"),
)
_SIZE = re.compile(r"\b(" + "|".join(p for p, _ in _SIZES) + r")\b", re.I)
_SUBJECT = re.compile(r"(?<![\w@])@([A-Za-z_$][\w$]*)")
_MEANT = re.compile(r"\[\s*meant\b[^\]]*\]", re.I)
STEPS = {"close": 0, "medium": 1, "wide": 2}  # how far apart two sizes are


def _seconds(v):
    if ":" in v:
        m, s = v.split(":", 1)
        return int(m) * 60 + float(s)
    return float(v)


def size_of(text):
    """The first size word in text -> wide / medium / close / insert, or None."""
    m = _SIZE.search(text or "")
    if not m:
        return None
    w = m.group(1).lower()
    return next(v for p, v in _SIZES if re.fullmatch(p, w, re.I))


def parse(text):
    """film.js's text -> its shot list (see the module's doc); [] when it has none."""
    out, on = [], False
    for line in (text or "").splitlines():
        if _HEAD.match(line):
            on = True
            continue
        if not on:
            continue
        if not line.strip().startswith("//"):
            if out:
                break  # the block ends at the first line of code after it
            continue
        m = _LINE.match(line)
        if not m:
            continue
        try:
            t0 = _seconds(m.group(1))
            t1 = float("inf") if m.group(2).lower() == "end" else _seconds(m.group(2))
        except ValueError:
            continue
        if t1 <= t0:
            continue
        rest = m.group(3)
        q = re.match(r'\s*(["“«])(.*?)(["”»])\s*(.*)$', rest)
        words, after = (q.group(2), q.group(4)) if q else ("", rest)
        meant = bool(_MEANT.search(after))
        sub = _SUBJECT.findall(after)
        plain = _MEANT.sub(" ", _SUBJECT.sub(" ", after))
        cols = [c for c in re.split(r"\s{2,}", plain.strip()) if c]
        feeling = cols[0] if len(cols) > 1 else ""
        shot = "  ".join(cols[1:]) if len(cols) > 1 else plain.strip()
        out.append(
            {
                "t0": round(t0, 2),
                "t1": t1 if t1 == float("inf") else round(t1, 2),
                "words": words,
                "feeling": feeling,
                "size": size_of(shot),
                "subject": sub[-1] if sub else None,
                "meant": meant,
            }
        )
    return out


def of_file(path):
    """The shot list of the film.js at path; [] when it cannot be read."""
    try:
        with open(path, encoding="utf-8") as f:
            return parse(f.read(200_000))
    except (OSError, ValueError):
        return []


def meant_at(shots, t0, t1):
    """The [meant] shot whose window holds the middle of t0..t1, or None."""
    mid = (t0 + t1) / 2
    for s in shots or ():
        if s["meant"] and s["t0"] - 0.05 <= mid <= s["t1"] + 0.05:
            return s
    return None
