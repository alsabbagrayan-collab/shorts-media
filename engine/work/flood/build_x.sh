#!/bin/bash
# cast test page -> engine/fx.js
cd "$(dirname "$0")/../.." && (cat work/slip/a_head.js; echo; cat work/puppet.js; echo; cat work/flood/x_cast.js; echo; cat work/flood/t_cast.js) > fx.js
