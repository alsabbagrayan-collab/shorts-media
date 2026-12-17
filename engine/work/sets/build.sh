#!/bin/bash
# Build a set-library page. Usage: bash work/sets/build.sh [OUTNAME] [set files...]   (default OUTNAME=sets_main, all sets; props.js + shots.js always load after lib.js; prop showroom: build.sh props work/sets/props_test.js)
# Then: CHROME=/tmp/chromium Q='src=OUTNAME&set=harbor' OUT=dir python3 shot.py stills 1 5 ...   or   python3 work/sets/sheet.py harbor
cd "$(dirname "$0")/../.." || exit 1
OUTN=${1:-sets_main};shift
FILES=${@:-$(ls work/sets/*.js | grep -v -E '/(lib|preview|props|props_test|shots)\.js$')}
(cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js; echo; [ -f work/cast.js ] && cat work/cast.js; echo; cat work/sets/lib.js; echo; cat work/sets/props.js; echo; cat work/sets/shots.js; for f in $FILES; do echo; echo "// ---- $f"; cat $f; done; echo; cat work/sets/preview.js) > $OUTN.js
echo "built $OUTN.js"
