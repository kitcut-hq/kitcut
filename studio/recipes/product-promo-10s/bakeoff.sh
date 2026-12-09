#!/bin/zsh
# After ./run.sh: renders each test's film with sound on kc-local, and builds bakeoff/index.html with the
# films, the stills, the spacing checks, the briefs and Claude's notes, side by side.
#   ./bakeoff.sh tests/kitcut tests/instafill ...
# The page and the films go to bakeoff/ (not committed) and to kc-local's bakeoff archive.
H=${0:a:h}; cd $H; mkdir -p bakeoff/films bakeoff/sheets
for d in "$@"; do
  N=${d:t}; F=${d:a}
  [[ -f $F/film.js ]] || { echo "$N: no film.js (run ./run.sh first)"; continue; }
  ( cd $F && ./render.sh >/dev/null 2>&1 ); cp $F/review/sheet.png bakeoff/sheets/$N.png; cp $F/review/audit-sheet.png bakeoff/sheets/$N-audit.png
  ssh kc-local "cd /srv/kitcut/repo && m=~/cafe/projects/recipe-v2/$N/sketch.json; nice .venv/bin/python scripts/sketch-render.py --manifest \$m --sound-data >/dev/null 2>&1; nice .venv/bin/python scripts/sketch-audio.py --manifest \$m >/dev/null 2>&1; nice .venv/bin/python scripts/sketch-render.py --manifest \$m --jobs 2 2>&1 | grep -iE 'error|exception'"
  slug=$(python3 -c "import json;print(json.load(open('$F/sketch.json'))['slug'])")
  scp -q kc-local:cafe/projects/recipe-v2/$N/outputs/$slug.mp4 bakeoff/films/$N-full.mp4 && \
    ffmpeg -loglevel error -y -i bakeoff/films/$N-full.mp4 -c:v libx264 -crf 22 -preset slow -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart bakeoff/films/$N.mp4 && rm bakeoff/films/$N-full.mp4
  mkdir -p bakeoff/$N && cp $F/brief.md $F/notes.md $F/film.js bakeoff/$N/ 2>/dev/null
  echo "$N done"
done
python3 bakeoff_page.py "$@"
D=$(date +%Y%m%d-%H%M); rsync -a bakeoff/ kc-local:/srv/kitcut/kitcut-studio-bakeoff/recipe-b0/repo-$D/ && echo "archived: kc-local:/srv/kitcut/kitcut-studio-bakeoff/recipe-b0/repo-$D/"
