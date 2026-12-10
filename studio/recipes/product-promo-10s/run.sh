#!/bin/zsh
# Tests the recipe the way a person's own AI chat would use it: one fresh Claude per test folder,
# with no settings, memory or MCP, given only this recipe (recipe.md), the kit (craft.js), the check
# (render.sh) and the folder's brief and pictures.
#   ./run.sh tests/misterblocks [tests/another ...]
# Each run starts clean: the folder gets the current recipe, kit and check, and the last run's film,
# notes and stills are removed. Output: film.js, content.json, notes.md, review/ and run.log there.
H=${0:a:h}
P="Make the film this folder's brief asks for. First read recipe.md, then craft.js, then brief.md, and look at the pictures in pics/. Write film.js, content.json and notes.md in this folder. Check your work with ./render.sh as recipe.md says, look at the stills, and fix what is wrong before you finish."
for d in "$@"; do
  F=${d:a}; [[ -f $F/brief.md ]] || { echo "$d: no brief.md"; continue; }
  rm -rf $F/review $F/film.js $F/content.json $F/notes.md $F/run.log $F/audit.json $F/sketch-audit.json
  cp $H/recipe.md $H/craft.js $H/audit.js $H/render.sh $F/
  ( cd $F && claude -p "$P" --model claude-opus-5-5 --setting-sources "" --strict-mcp-config --disable-slash-commands --no-session-persistence \
      --tools "Read,Write,Edit,Bash,Glob" --allowedTools "Read" "Write" "Edit" "Glob" "Bash(./render.sh:*)" "Bash(node --check:*)" \
      --output-format text > $F/run.log 2>&1; echo "$d exit $?" ) &
done
wait
