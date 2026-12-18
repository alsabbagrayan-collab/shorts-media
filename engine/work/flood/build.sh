#!/bin/bash
# flood story -> engine/flood.js (load with Q='src=flood')
cd "$(dirname "$0")/../.." && (cat work/look/a_head2.js; echo; cat work/puppet.js; echo; cat work/flood/w_world.js; echo; cat work/flood/w_town.js; echo; cat work/flood/x_cast.js; echo; cat work/look/captions.js; echo; cat work/flood/s_story.js) > flood.js
