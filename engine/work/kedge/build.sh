#!/bin/bash
# The Ship That Escaped by Dropping Anchor: set library (harbor, open sea) + cast + story. Writes kedge.js (load with ?src=kedge).
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js; echo; cat work/cast.js; echo; cat work/sets/lib.js; echo; cat work/sets/props.js; echo; cat work/sets/shots.js; echo; cat work/sets/harbor.js; echo; echo "{"; cat work/kedge/story.js; echo "}") > kedge.js && cp work/kedge/words.json words.json && echo built kedge.js
