#!/bin/bash
# Copper-bottomed Short: set-library build (core + cast + lib + props + shots + harbor) + work/copper/story.js, WITHOUT preview.js. Writes copper.js
cd "$(dirname "$0")/../.." || exit 1
(cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js; echo; cat work/cast.js; echo; cat work/sets/lib.js; echo; cat work/sets/props.js; echo; cat work/sets/shots.js; echo; cat work/sets/harbor.js; echo; cat work/copper/story.js) > copper.js
echo "built copper.js"
