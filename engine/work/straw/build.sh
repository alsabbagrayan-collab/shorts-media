#!/bin/bash
# Straw squares Short: set-library build (core + cast + lib + props + shots + tengger set) + story. Writes straw.js
cd "$(dirname "$0")/../.." || exit 1
(cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js; echo; cat work/cast.js; echo; cat work/sets/lib.js; echo; cat work/sets/props.js; echo; cat work/sets/shots.js; echo; cat work/straw/tengger.js; echo; cat work/straw/story.js) > straw.js
echo "built straw.js"
