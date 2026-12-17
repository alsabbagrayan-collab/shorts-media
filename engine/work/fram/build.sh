#!/bin/bash
# The Ship Built to Get Trapped: set library (polar) + cast + story. Writes fram_short.js (load with ?src=fram_short).
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js; echo; cat work/cast.js; echo; cat work/sets/lib.js; echo; cat work/sets/props.js; echo; cat work/sets/shots.js; echo; cat work/sets/polar.js; echo; echo "{"; cat work/fram/story.js; echo "}") > fram_short.js && echo built fram_short.js
