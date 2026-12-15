#!/bin/bash
# Could You Stop a Runaway Train? (sand drag), built on the train video's engine. Writes main.js.
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/slip/c_world.js work/slip/d_train.js work/grain/h.js work/grain/story.js) > main.js
