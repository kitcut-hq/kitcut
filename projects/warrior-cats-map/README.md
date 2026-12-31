# Warrior Cats territory map

An illustrated map, 4417 x 2475 pixels, for the "Warrior Cats Animated" episode.

- `master/warrior-cats-map-final.png`: the finished map with handwritten place names.
- `master/warrior-cats-map-clean-4.png`: the same map without names. **Edit this one.**
- `names/`: every name with its position and size, and the scripts that write them.
- `master/areas.py`: cuts one area out of the map and blends a redrawn one back in.

Run everything from this folder with the repo's `.venv` Python.

## Change a name

Edit the list in `names/make_names.py` (positions are on a 2000 px wide copy), then:

    python names/make_names.py
    python names/draw_names.py master/warrior-cats-map-clean-4.png master/warrior-cats-map-final.png hand

The other lettering styles are `paper` and `classic`.

## Redraw an area

`areas.py` works on `master/map-current.png`, so start from a copy:

    cp master/warrior-cats-map-clean-4.png master/map-current.png
    mkdir -p master/areas
    python master/areas.py cut farm          # writes master/areas/farm-src.png
    python master/areas.py fit farm new.png  # blends the redrawn picture in

The area names are in the `A` table in `areas.py`; `KEEP` lists the parts of the map each area
leaves alone, so change it to redraw one of those. Afterwards, save `map-current.png` as the new
clean map and write the names again.

## The book

`book-summary.md` is a guide to the first novel in our own words: what happens in each chapter and
where, every place with what the book says it looks like, and where the places sit relative to each
other (the "Map check" section, for checking the map). The full texts of the novel and the graphic
novel are kept only on the machine, in the gitignored `sources/book/`, because this repo is public.
