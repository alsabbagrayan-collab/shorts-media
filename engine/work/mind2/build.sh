#!/bin/bash
# What If You Could Hear Everyone's Thoughts (part 1), on the train video's engine. Writes mind2.js (?src=mind2).
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js work/slip/d_train.js work/cheetah/h.js; echo "{"; cat work/mind2/story.js; echo "}") > mind2.js && echo built mind2.js
