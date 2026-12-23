#!/bin/bash
# The engine left running all night (user-picked reel, own script): look-v2 head + puppets + LK captions + snow yard + story. Writes kettle.js (load with ?src=kettle).
cd "$(dirname "$0")/../.." && (cat work/look/a_head3.js; echo; cat work/puppet.js; echo; cat work/look/captions.js; echo; cat work/kettle/w.js; echo; cat work/look/surf.js; echo; cat work/kettle/story.js) > kettle.js && cp work/kettle/words.json words.json && echo built
