#!/bin/bash
# The Castle in the Air: set library (millcanal) + cast + story. Writes barton.js (load with ?src=barton).
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js; echo; cat work/cast.js; echo; cat work/sets/lib.js; echo; cat work/sets/props.js; echo; cat work/sets/shots.js; echo; cat work/sets/millcanal.js; echo; echo "{"; cat work/barton/story.js; echo "}") > barton.js && cp work/barton/words.json words.json && echo built barton.js
