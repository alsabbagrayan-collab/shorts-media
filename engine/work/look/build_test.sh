#!/bin/bash
# before/after look test: cheetah story on the look-v2 head + LK captions. Writes engine/lk_new.js (does not touch main.js).
cd "$(dirname "$0")/../.." && (cat work/look/a_head2.js; echo; cat work/puppet.js; echo; cat work/look/captions.js; echo; cat work/slip/c_world.js work/slip/d_train.js work/cheetah/h.js; \
 sed -e 's/^const CAPY=\(.*\)$/const CAPY=\1\ncapEl.style.display="none";LK_capInit(words,{});/' \
     -e 's/^  caption(t);/  LK_capTick(t,{key:KEYW,yAt:t=>CAPY(t)===30?30:null});/' \
     -e 's/^window.renderAt=t=>{/window.renderAt=t=>{PU.time.value=t;/' work/cheetah/story.js) > lk_new.js
cat >> lk_new.js <<'JS'
for(const k of ['BLM','BLT','BLN','BLF','GRN','VIG','WRM','EXP'])if(QS.has(k))PU[k].value=+QS.get(k);
window.__post=()=>{renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
JS
grep -c "LK_capTick(t,\|LK_capInit(words\|PU.time.value=t" lk_new.js
