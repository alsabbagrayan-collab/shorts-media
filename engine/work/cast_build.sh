#!/bin/bash
# Build the cast preview page: cast_main.js (same concat order as work/sets/build.sh)
cd "$(dirname "$0")/.." || exit 1
(cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js; echo; cat work/cast.js; echo; cat work/sets/lib.js; echo; cat work/sets/harbor.js; echo; cat work/cast_preview.js) > cast_main.js
echo "built cast_main.js"
