#!/bin/bash
# The guardrail end, train-video style: look-v2 head + puppets + LK captions + highway world + story. Writes rail.js (load with ?src=rail).
cd "$(dirname "$0")/../.." && (cat work/look/a_head2.js; echo; cat work/puppet.js; echo; cat work/look/captions.js; echo; cat work/rail/w.js work/rail/story.js) > rail.js && cp work/rail/words.json words.json && echo built
