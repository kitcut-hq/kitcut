#!/bin/bash
# Draws this film's stills on the studio machine and brings them back: ./render.sh [times]
#   review/sheet.png        the stills, as they are
#   review/audit-sheet.png  the same stills with the spacing check drawn on them: a red box and a line of
#                           text for every rule a frame breaks (edges, words and shapes, safe area);
#                           "spacing: all clear" when none
set -e
cd "$(dirname "$0")"; N=$(basename "$PWD"); T=${1:-0.5,1.7,2.4,3.5,4.2,5.2,6.2,7.2,8.4,9.6}
node --check film.js
echo '{"on": true}' > audit.json
python3 -c "import json; m=json.load(open('sketch.json')); m['data']['audit']='audit.json'; m.setdefault('head',{}).setdefault('scripts',[]).append('audit.js'); m['slug']+='-audit'; json.dump(m, open('sketch-audit.json','w'))"
rsync -a --exclude review ./ kc-local:cafe/projects/recipe-v2/$N/
ssh kc-local "cd /srv/kitcut/repo && for m in sketch sketch-audit; do .venv/bin/python scripts/sketch-render.py --manifest ~/cafe/projects/recipe-v2/$N/\$m.json --stills $T --sheet --into review-\$m 2>&1 | grep -iE 'error|warn|exception|uncaught' | head -20; done"
rm -rf review; mkdir -p review; scp -q "kc-local:cafe/projects/recipe-v2/$N/review-sketch/*.png" review/
scp -q "kc-local:cafe/projects/recipe-v2/$N/review-sketch-audit/sheet.png" review/audit-sheet.png
echo "stills: $(ls review | tr '\n' ' ')"
