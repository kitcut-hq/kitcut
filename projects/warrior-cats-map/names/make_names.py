"""Write names.json: every place name with its centre x, y on the 4417x2475 map."""

import json
import pathlib

K = 4417 / 2000  # positions were read off a 2000 px wide copy
# name, kind, x, y, letter height, curve/angle in degrees
P = [
    ("Highstones", "land", 445, 62, 34, 0),
    ("Mothermouth", "place", 330, 163, 25, 0),
    ("WindClan Camp", "camp", 445, 264, 27, 0),
    ("Barley's Farm", "place", 262, 440, 26, 0),
    ("Fourtrees", "land", 1035, 258, 34, 0),
    ("Sunningrocks", "place", 765, 418, 26, 0),
    ("ShadowClan Camp", "camp", 1500, 268, 27, 0),
    ("Carrionplace", "place", 1885, 252, 26, 0),
    ("Thunderpath", "road", 1500, 500, 26, 9),
    ("River", "water", 647, 440, 27, 70),
    ("Falls", "place", 548, 640, 26, 0),
    ("ThunderClan Camp", "camp", 1085, 750, 27, 0),
    ("Owl Tree", "place", 700, 893, 27, 0),
    ("RiverClan Camp", "camp", 500, 1000, 25, 0),
    ("Twolegplace", "land", 1800, 832, 30, 0),
    ("Treecutplace", "place", 1310, 950, 27, 0),
    ("Tallpines", "land", 985, 1010, 32, 0),
]
out = {
    "map_size": [4417, 2475],
    "note": "x, y = centre of the name",
    "names": [
        dict(name=n, kind=k, x=round(x * K), y=round(y * K), size=round(s * K), angle=a)
        for n, k, x, y, s, a in P
    ],
}
pathlib.Path(__file__).with_name("names.json").write_text(json.dumps(out, indent=1))
