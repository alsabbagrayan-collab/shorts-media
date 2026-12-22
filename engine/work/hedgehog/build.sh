#!/bin/bash
# The tank trap (Czech hedgehog), train-video style: look-v2 head + puppets + LK captions + border world + tank. Writes hedgehog.js.
cd "$(dirname "$0")/../.." && (cat work/look/a_head2.js; echo; cat work/puppet.js; echo; cat work/look/captions.js; echo; cat work/hedgehog/w.js work/hedgehog/${STORY:-story.js}) > hedgehog.js && cp work/hedgehog/words.json words.json 2>/dev/null; echo built
