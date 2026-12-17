#!/bin/bash
# What If You Could Hear Everyone's Thoughts (part 1): city set + cast + story. Writes mind_short.js (?src=mind_short).
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js; echo; cat work/cast.js; echo; cat work/sets/lib.js; echo; cat work/sets/props.js; echo; cat work/sets/shots.js; echo; cat work/sets/city.js; echo "{"; cat work/mind/story.js; echo "}") > mind_short.js && echo built mind_short.js
