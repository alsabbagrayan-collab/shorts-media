#!/bin/bash
# Usage: bash tools/macpush.sh [BUILD.js]  (default main.js; pass a set-library build like NAME.js from work/sets/build.sh)
# Push the built main.js (and what it needs) to branch "mac-render" so the built-in browser on the Mac can load it from jsDelivr. Prints the commit.
set -e; E=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d)
cp "$E/kit.js" "$E/words.json" "$E/Anton-Regular.ttf" "$E/Montserrat.ttf" "$T/"; cp "$E/tools/macrec.js" "$T/rec.js"; cp "$E/tools/macmix.js" "$T/mix.js"; [ -f "$E/sound.m4a" ] && cp "$E/sound.m4a" "$T/"; for f in $(grep -o "work/[a-z]*/blend/" "${1:-$E/main.js}" | sort -u); do mkdir -p "$T/$f"; cp "$E/$f"*.bin "$T/$f"; done; mkdir -p "$T/stories"; cp "$E/stories/lottery-14.map.json" "$T/stories/"
sed -e 's#./node_modules/three/build/three.module.js#https://cdn.jsdelivr.net/npm/three@0.187.0/+esm#' -e 's#./node_modules/three/examples/jsm/\([A-Za-z/]*\.js\)#https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/\1/+esm#' "${1:-$E/main.js}" > "$T/main.js"
cd "$T"; git init -q -b mac-render; git add .; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm render
git -c push.negotiate=true push -q -f https://github.com/alsabbagrayan-collab/shorts-media mac-render 2>&1 | grep -v -e negotiat -e acknowledg -e '^remote:' || true
git rev-parse HEAD
