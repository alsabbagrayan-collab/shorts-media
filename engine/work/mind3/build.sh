#!/bin/bash
# What If You Could Hear Everyone's Thoughts (part 1, remake) on the train engine. Writes mind3.js (?src=mind3).
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js work/slip/d_train.js work/cheetah/h.js; echo "{"; cat work/mind3/story.js; echo "}") > mind3.js && echo built mind3.js
