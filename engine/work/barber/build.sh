#!/bin/bash
# The Town With Two Barbers: set library (desert main street) + cast + story. Writes barber.js (load with ?src=barber).
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js; echo; cat work/cast.js; echo; cat work/sets/lib.js; echo; cat work/sets/props.js; echo; cat work/sets/shots.js; echo; cat work/sets/desert.js; echo; echo "{"; cat work/barber/story.js; echo "}") > barber.js && cp work/barber/words.json words.json && echo built barber.js
