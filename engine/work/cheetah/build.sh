#!/bin/bash
# Cheetah vs the express, built on the train video's engine (work/slip core + world + train). Writes main.js.
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js work/slip/d_train.js work/cheetah/h.js work/cheetah/story.js) > main.js
