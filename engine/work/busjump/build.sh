#!/bin/bash
# The bus that jumped Tower Bridge: look-v3 head + puppets + LK captions + river world + surface pass + story. Writes busjump.js (load with ?src=busjump).
cd "$(dirname "$0")/../.." && (cat work/look/a_head3.js; echo; cat work/puppet.js; echo; cat work/look/captions.js; echo; cat work/busjump/w.js; echo; cat work/look/surf.js; echo; cat work/busjump/story.js) > busjump.js && cp work/busjump/words.json words.json && echo built
