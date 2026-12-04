#!/bin/bash
# Sets the test tools up in a work folder outside the repository.
#   bash tools/tests/restore.sh <work-folder>
# The scripts here carry the placeholder __TESTDIR__ where they need the work folder's path;
# this copies them there with the real path filled in and makes the folders they write to.
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="${1:?usage: restore.sh <work-folder>}"
mkdir -p "$DEST" && DEST="$(cd "$DEST" && pwd)"
cp "$SRC"/*.js "$SRC"/*.py "$SRC"/*.sh "$SRC"/*.json "$SRC"/blank.html "$DEST"/
for k in wood stone plant; do mkdir -p "$DEST/$k"; cp "$SRC/keying/${k}_proc.py" "$DEST/$k/proc.py"; done
cp "$SRC/keying/plant_src.example.json" "$DEST/plant/src.json"
grep -rl "__TESTDIR__" "$DEST" --include='*.js' --include='*.py' --include='*.sh' | xargs -r sed -i "s#__TESTDIR__#$DEST#g"
mkdir -p "$DEST"/{site3,sitev/site3,nvroot/site3,siteold,out,art2,art3}
echo "restored to $DEST — next: bash $DEST/build.sh && bash $DEST/runs3.sh"
