#!/bin/bash
# Host a finished video for posting WITHOUT growing the main branch.
#   ./publish.sh up final.mp4 slug  -> replaces everything on branch "media" with this one file, prints the raw link
#   ./publish.sh down               -> empties branch "media" once every post is live (old videos drop out of the repo)
set -e; R=alsabbagrayan-collab/shorts-media
# THE GATE: nothing is hosted unless gate.py passed this exact file (see gate.py). Do not bypass, edit or skip this check.
if [ "$1" = up ]; then
  E="$(cd "$(dirname "$0")" && pwd)"; P="$2.pass.json"
  [ -f "$2" ] || { echo "BLOCKED: $2 does not exist"; exit 1; }
  [ -f "$P" ] || { echo "BLOCKED: no gate pass for $2. Run: python3 gate.py --title \"<FRESH IDEAS title>\" --dir work/<story> $2"; exit 1; }
  python3 - "$2" "$P" "$E/gate.py" <<'PY' || exit 1
import hashlib,json,sys
h=lambda p:hashlib.sha256(open(p,'rb').read()).hexdigest();v,p,g=sys.argv[1:];j=json.load(open(p));bad=[]
if j.get('mp4_sha256')!=h(v): bad.append('the video changed after the gate passed (or the pass is for another file)')
if j.get('gate_sha256')!=h(g): bad.append('gate.py changed since this pass was written; run the gate again')
if bad: print('BLOCKED: '+'; '.join(bad)); sys.exit(1)
print('gate pass OK for',v)
PY
fi
T=$(mktemp -d)
if [ "$1" = up ]; then cp "$2" "$T/$3.mp4"; else echo "empty: videos are removed after posting" > "$T/README.md"; fi
cd "$T"; git init -q -b media; git add .; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -m "media"
git push -q -f "https://github.com/$R" media
if [ "$1" = up ]; then echo "https://raw.githubusercontent.com/$R/$(git rev-parse HEAD)/$3.mp4"; else echo "media branch emptied"; fi
