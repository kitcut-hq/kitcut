"""Faces in a film's own pictures, for the motion check's words over a face (studio/motion.py).

A painted film's people live in its paintings, and a collage film's in its cut-outs: no drawing
call says where their faces are, so the probe alone never saw one (of nine films whose reader
found a title on a face, 2026-10/11, seven were painted). sketch-render --probe therefore adds to
the probe's report, for every named picture the film drew (probe.js `pp`):

    report.faces = {name: [[x0, y0, x1, y1, score, eyes], ...]}

the faces YuNet finds in the picture's own file (the clean picture, before any words are laid on
it): brows to chin and a little past each eye (features()), and the line of its eyes, in
thousandths of the picture.
motion.py puts them on the frame through `pp`. A report with no `faces` (no OpenCV, no model)
leaves the check as it was: the model is head-rig.py's (--fetch-models), which a studio release
links in from the machine's repo.

SCORE: YuNet on 56 paintings of nine films (2026-12-03) found every person's face the reader had
named, a monkey god's and a cartoon bunny's; it missed a tiger. What else it found (bottles,
string lights, an emu's head in a flock behind a title) scored under 0.7; the faces a title really
covered scored 0.88 and more. A few small real faces at 0.6-0.7 are let go with them.

Not an entry script: imported by sketch-render.py after `_env`.
"""

import os

import _env

YUNET = "models/face/face_detection_yunet_2023mar.onnx"  # head-rig.py's
SCORE = 0.7
LONG = 1280  # px: the picture's long side is brought down to this to look for faces
MIN_FACE = 0.02  # of the picture's long side: a smaller find is a speck, not a face
BROW, CHIN = 0.6, 0.25  # of eyes-to-mouth: the face above the eyes (the brows) and under the mouth
# (to the top of the chin: a message bubble across a boy's chin, his mouth clear, is not one hidden)
BROW_W = 0.4  # of eye-to-eye: the face beside each eye (the temple, the cheek)


def features(lm, fw, fh):
    """The face a viewer reads -- brows, eyes, nose, mouth -- round YuNet's five landmarks
    (eyes, nose tip, mouth corners; x, y each): YuNet's own box runs up to the hairline, so a title
    across the top of a close-up touched it over her hair (mzbcel, 2026-12-03)."""
    xs, ys = lm[0::2], lm[1::2]
    eye_y, mouth_y = (ys[0] + ys[1]) / 2, (ys[3] + ys[4]) / 2
    d = max(mouth_y - eye_y, 0.25 * fh)  # eyes to mouth
    e = max(abs(xs[1] - xs[0]), 0.3 * fw)  # eye to eye
    return min(xs) - BROW_W * e, eye_y - BROW * d, max(xs) + BROW_W * e, mouth_y + CHIN * d


def find(paths):
    """{key: [[x0, y0, x1, y1, score, eyes], ...]} (thousandths of each picture) for {key: file path};
    None when there is nothing to look with (no OpenCV, no model)."""
    try:
        import cv2  # noqa: PLC0415
        import numpy as np  # noqa: PLC0415
    except ImportError:
        return None
    model = _env.resolve(YUNET)
    if not os.path.exists(model):
        return None
    det, out = None, {}
    for key, p in paths.items():
        im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
        if im is None or im.ndim < 2:
            continue
        if im.ndim == 2:
            im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
        elif im.shape[2] == 4:  # a cut-out: its see-through part as white paper, not black
            a = im[:, :, 3:4].astype(np.float32) / 255
            im = (im[:, :, :3].astype(np.float32) * a + 255 * (1 - a)).astype(np.uint8)
        h, w = im.shape[:2]
        k = min(1.0, LONG / max(h, w))
        small = cv2.resize(im, (max(1, round(w * k)), max(1, round(h * k))), interpolation=cv2.INTER_AREA) if k < 1 else im
        if det is None:
            det = cv2.FaceDetectorYN_create(model, "", (small.shape[1], small.shape[0]), SCORE)
        det.setInputSize((small.shape[1], small.shape[0]))
        _, found = det.detect(small)
        rows = []
        for f in [] if found is None else found:
            fw, fh, sc = float(f[2]) / k, float(f[3]) / k, float(f[14])
            if sc < SCORE or max(fw, fh) < MIN_FACE * max(w, h):
                continue
            lm = [float(v) / k for v in f[4:14]]
            x0, y0, x1, y1 = features(lm, fw, fh)
            rows.append(
                [
                    round(max(0.0, x0) / w * 1000),
                    round(max(0.0, y0) / h * 1000),
                    round(min(w, x1) / w * 1000),
                    round(min(h, y1) / h * 1000),
                    round(sc, 3),
                    round((lm[1] + lm[3]) / 2 / h * 1000),
                ]
            )
        out[key] = rows
    return out


def add(m, rep, rel):
    """report.faces for the named pictures a probe report says the film drew; rel(m, path) makes a
    manifest's path absolute. Never fails the probe: a failure is noted as report.faces_error."""
    if not isinstance(rep, dict):
        return
    try:
        names = {r[12] for f in rep.get("frames") or () for r in f.get("pp") or () if len(r) > 12}
        imgs = m.get("images") or {}
        paths = {n: rel(m, imgs[n]) for n in sorted(names) if n in imgs}
        got = find(paths) if paths else {}
        if got is not None:
            rep["faces"] = got
    except Exception as e:  # noqa: BLE001 -- a pointer the check can do without
        rep["faces_error"] = repr(e)[:300]
