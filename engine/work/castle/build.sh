#!/bin/bash
# The Castle in the Air: set library (millcanal + valley) + cast + story. Writes castle_short.js (load with ?src=castle_short).
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js; echo; cat work/cast.js; echo; cat work/sets/lib.js; echo; cat work/sets/props.js; echo; cat work/sets/shots.js; echo; cat work/sets/millcanal.js; echo; echo "{"; cat work/castle/story.js; echo "}") > castle_short.js && echo built castle_short.js
