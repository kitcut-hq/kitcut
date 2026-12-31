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

## The film: Into the Wild, told by the map

`film/` is a sketch film (the `video-sketch` skill): the map is its one picture, the camera travels
over it, and names, cat medallions, the battle and the night are drawn by `film/film.js` on the
narrator's words. It is the opening and place 1 of 12 (Sunningrocks, the prologue), 3:32. The cats'
faces are the series' own drawings from its two wide episodes (`film/cast/`, the manifest's `"cast"`).

    python -c "from PIL import Image; Image.open('master/warrior-cats-map-clean-4.png').convert('RGB').save('film/images/map.jpg', quality=93, subsampling=0)"
    python scripts/sketch-vo.py     --manifest projects/warrior-cats-map/film/sketch.json     # Gemini voice, ~$0.40
    python projects/warrior-cats-map/film/sound.py                                            # score.json + sfx.json from the voice timeline
    python scripts/sketch-audio.py  --manifest projects/warrior-cats-map/film/sketch.json --levels
    python scripts/sketch-render.py --manifest projects/warrior-cats-map/film/sketch.json --web

Run the voice, sound and render on kc-local (the first run was in `/srv/kitcut/scratch/wcm`).

`place2/` is place 2 of 12, Twolegplace (chapters 1 to 3), 5:22, built the same way from its own
`film.js`, `sketch.json` and `sound.py`. Its cats speak in the series' own ElevenLabs voices beside
the Gemini narrator (`vo.cast.<who>.tts`), and 36 of their 42 lines are the recordings of the
series' two wide episodes, filed before the voice run:

    python scripts/sketch-approved.py --manifest projects/warrior-cats-map/place2/sketch.json \
        --from <studio>/projects/studio-20261124-113531-mnjbdq --from <studio>/projects/studio-20261124-085956-ch7tno

Its music is the series' own four themes and named sounds (`place2/sounds.json`, from "Fire Alone"),
played by name from `sound.py`; the series' duck paddles on the garden pond.
`REVIEW.md` is the review sheet a fresh reviewer gets (the `video-review` skill). The map's own
geography differs from the book in three places (the Thunderpath, the road before Highstones, the
river beside WindClan); the pilot keeps its routes off them.
