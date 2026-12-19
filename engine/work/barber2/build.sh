#!/bin/bash
# The Town With Two Barbers, rebuilt on the train video's engine (work/slip core + puppets + world). Writes barber2.js.
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/barber2/w.js work/barber2/story.js) > barber2.js && cp work/barber2/words.json words.json
