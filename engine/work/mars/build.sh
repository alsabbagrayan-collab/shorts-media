#!/bin/bash
# The Lander That Crashed On Purpose: set library (mars) + cast + story. Writes mars_short.js (load with ?src=mars_short).
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js; echo; cat work/cast.js; echo; cat work/sets/lib.js; echo; cat work/sets/props.js; echo; cat work/sets/shots.js; echo; cat work/sets/mars.js; echo; echo "{"; cat work/mars/story.js; echo "}") > mars_short.js && echo built mars_short.js
