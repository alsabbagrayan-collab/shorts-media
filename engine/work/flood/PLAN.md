# Flood Short + look upgrade: team plan (lead owns everything not listed below)

Story: "They flooded their own country. On purpose." Dutch Water Line, 1672. Voice is done (64.7 s), words.json is in engine/.
Look target: the train video (engine/reference/train_*.jpg if present, else /tmp/trainref/*.jpg): bright saturated sunny world, puffy white clouds, clear blue sky,
glossy hand-built star prop with ink outlines, puppets small on/beside it, strong depth of field, golden sunset for the ending.

## Shared rules
- Base: work/slip/a_head.js (renderer, scene, camera, sun, hemi, fog, RT, PU, G, add, ctex, GL, LM, INK, INK1, INK2, Bld, cl, ez, k, lerp, fr, pop, rnd, R, words)
  then work/puppet.js (pup, pput, prun, phand, pidle, pupExtra, OUTFIT). Do not edit either. Copy small helpers you need into your own file.
- Units metres, y up. World is NOT a repeating tile: one fixed 1.2 km square, centred at origin.
- Layout: DIKE runs along z (z from -400 to +500), centred x=0: crest 4 m wide at y=2.4, grassy slopes down to y=0 at |x|=7, a gravel/dirt path on the crest.
  CANAL on the east side x in [7, 30]: water surface y=1.3 (higher than the fields, held back by the dike), reeds, a towpath.
  POLDER (the farmland that floods) on the west side x in [-110, -7]: flat ground y=0, green fields split by straight ditches (every ~25 m along z, ~1.2 m wide, water inside),
  rows of poplars, cows, fences, a hero farm: farmhouse at (-26,0,18), haystacks, and the STAR WINDMILL at (-16,0,52).
  WATER EDGE: a low far dike / road at x=-110; west of it (x < -110) is dry higher ground y=0.4 where the French army camps and marches.
  WOERDEN town: east of the canal at x in [35,90], z in [260,340]: gabled brick houses, church tower, town wall.
- Globals each file must expose are in the brief of that part. Names for one part never collide with another part (prefix W_ / X_ / LK_ for internals).
- Test pages: build into engine/<name>.js and render with
  cd /home/claude/shorts-media/engine && CHROME=/tmp/chromium PORT=<your port> Q='src=<name>' OUT=/tmp/<dir> python3 shot.py stills 1 2 3
  (each page must end with: document.getElementById('bg').remove();document.getElementById('glow').remove();window.renderAt=...;window.ready=true;)
- Never git commit/push, never touch voice, never post, never delete outside your own folder.

## Parts
- A World (opus, PORT 8131): owns work/flood/w_world.js, work/flood/t_world.js, work/flood/build_w.sh, /tmp/fw*. 
- B Cast (opus, PORT 8132): owns work/flood/x_cast.js, work/flood/t_cast.js, work/flood/build_x.sh, /tmp/fx*.
- C Look (opus, PORT 8133): owns work/look/* and /tmp/lk*.
- Lead: story shots (work/flood/s_story.js), build.sh, words/voice/mix, render, git, checks.

## Lead-only
work/slip/*, work/puppet.js, shot.py, check.py, mix.py, index.html, words.json, git, voice, posting, deleting.
