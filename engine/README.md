# Shorts engine (fixed house style)

Gold standard: the clay pot video. Look at `reference/claypot_01..12.jpg` before building; every new video must sit next to those frames and look like the same series.

Every Short starts from this folder so the look never changes. Do not rebuild these parts; only swap the story.

## Keep as is (the style)
- `man()`, `pose()`, `expr()`, `put()`, `reach()`, `snap()`: shaded 3D stickmen (round white head, egg body, rounded limbs, thin dark outline, blush, dot eyes), lit by a golden-hour rig (warm low sun, cool fill, warm rim light). Animals and props are shaded the same way. `?flat=1` gives the old flat 2D look; do not use it for new videos. Look reference: `reference/look3d_*.jpg`.
- Pace: a new shot about every 1.5-2 seconds. `cam(from,to,x,t,drift,shake)` with `hit(t,moment)` for a shake on every impact and `pop(t,start,.3)` for a punch-in. `stories/pace-test.js` is the example (10 shots in 16 seconds).
- `man()`, `pose()`, `expr()`, `put()`, `reach()`, `snap()`: cartoon people (white head with ears, thick black outline, egg body, blush, dot eyes) dressed by default: shirt with collar, buttons and sleeves, trousers with belt, shoes, white gloves, hair when there is no hat. Options: `shirt, pants, shoes, belt, hair, long:1` (long sleeves), plus the old `bib, vest, must, hat, hatC`. `plain:1` gives the old thin-limbed stickman.
- `draw()`: soft background pass + sharp pass for characters and key props. `both(...)` = objects that must be sharp (characters, animals, held props, anything that passes in front of them). `only(...)` = effects drawn on top (glows, arrows, bubbles).
- Captions: `.t` in index.html + `caption()`: one word at a time, written exactly as spoken (capital letters and punctuation kept), Montserrat 900, white, black outline, at `CAPY` (62% default; move per scene so it never covers a face or the key prop).
- Cards: `label(text,x%,y%,size,start,end,colour)`; colour `'red'`/`'green'` text, `'badge'`/`'gbadge'` solid badge, `'ha'` floating yellow shout.
- Grade: `#warm` and `#grade` overlays. 1080x1920, 30 fps.
- Rich picture, built in: warm low sun with long soft shadows, sky that turns warm at the horizon, distance haze (`FOG`), a sun glow overlay (`#leak`), and `TEX.sand() / leaves() / bark() / wood() / rock()` surface textures. Give every surface in a new set one of these textures (or a `ctex` of its own); no flat-colour grounds, walls or trees. Add small life to every set: drifting clouds, birds, flowers or tufts, a path.

## Replace per story
Sets, props, characters' colours/hats, `S`/`T` timings, labels and the scene blocks inside `update(t)`; `script.txt` + `words.json`.

## Start here: template + set kit (a new set is a 3-5 minute job, never a build)
`cp template.js main.js` to start a story. `template.js` is the core engine plus the kit plus a 9 second demo; replace the demo blocks with the story's shots.
`kit.js` has ready, fully dressed pieces. Never model a building, tree, prop or animal by hand if the kit has one.
- Ready sets: `KIT.set(KIT.presets.farm)` and `savanna`, `market`, `town`, `desert`, `snow`. Preview any of them: `Q='src=template&set=market' OUT=pv python3 shot.py stills 0.2 4 7.5`.
- A new place = copy the nearest preset and change a few lines: `KIT.set({ground:'grass'|'sand'|'dirt'|'cobble'|'snow', hills:'green'|'sand'|'dirt'|'snow'|'rock', far:'tree.pine', pieces:[['barn',x,z,{options}], ['fence',[x1,z1],[x2,z2]], ['ring',x,z,radius], ['tree.palm',x,z,scale], ['prop.sign',x,z,{text:'MILL'}]], scatter:{grass:40,flowers:50,rocks:14,bushes:5}})`. Keep every piece behind z = -4.5 so the acting area stays open. Hills, haze, clouds, birds, sun, pebbles, grass and flowers come with every set; call `SET.update(t)` each frame.
- Buildings: `hut house barn stall silo windmill well tent` (options: `wall`, `roof`, `shutter`, `map:'plaster'|'brick'|'plank'`, `w h d`, `s` scale, `ry` turn). Trees: `acacia round pine palm bush cactus`. Props: `barrel crate sack hay trough can bucket rock mound sign cart lamp bench pot basket grass`.
- Animals: `KIT.animal('cow'|'bull'|'zebra'|'horse'|'goat'|'sheep'|'pig'|'dog'|'deer'|'lion', {col, pc, pattern:'patch'|'stripes'|'spots'|'plain', size})`, moved with `KIT.bset(a,x,z,ry,{walk,ph,graze,look,brow,t})`. For a lion that needs expressions, copy `lion()`/`lset()` from `stories/cow-eyes.js`; rump eyes for cows are there too.
- A story-specific prop (a clay pot, a bottle, a machine) is the only thing built by hand: one prop, simple shapes, 5 minutes at most.
- `SHOT.wide / two / single / close / low` are camera setups that keep breathing room; start from them.

## Saved stories (sets and characters to reuse)
Each past video is kept whole in `stories/`, with its script and word timings. Copy the set and character code you need from there; never rebuild something that is already in one of these files.
- `stories/cow-eyes.js`: savanna cattle post `SV` (huts, kraal fence, acacias, termite mounds, trough, tall grass), `cow()` + `cset()`, `lion()` + `lset()`, `arrow()`, thought bubble, sparkles, dust puffs, night tint.
- `stories/bottle-light.js`: dollhouse workshop `IN` with street behind, hillside town `EX`, bench close-up `BEN`, globe `GL`, `bottle()`, `bulb()`, light rays. (Older draw code: copy the sets, keep the current `draw()`.)
- `stories/zebra-cows.js`: research farm pasture `SV` (red barn, silo, pen, rail fence, hay bales, round trees, pines, snow mountain; `farmOnly` hides the buildings for an imagined cutaway with the white `dream` vignette), dark study cows with paint `bands()` (`st` white, `sb` black) and tail flick/stamp, `zeb` zebra, `swarm()` flies, big diagram fly `bf` with dizzy eyes, spray cans `mkcan()` + `mist()`, trophy, milk can, hay. Keep final files under 100 MB for hosting (re-encode at crf 21 if needed).
- - `stories/lottery-14.js`: lottery story, Dec 4 (first video in the flat toon look): town/market/farm presets switched per place with `useSet`, `ticket()`, `bundle()`, `pile()` (grows with `show(f)`), `coins()`, flying `bills`, jackpot `board()` with a live counting screen, red `kiosk()`, `desk()` with glowing monitor, `printer()` spitting tickets, lottery `balls()` machine, `suitcase()`, `magnifier()`, warehouse wall `WH`; hero with `glasses` + `tie`, clerk, 4 extras, 2 agents. v2 adds reusable places, copy them for any story: `room({wallMap,floorMap,...})` interior builder (shop, chalkboard class with live chalk writing, kitchen, living room with TV `screen()`, bank vault, warehouse inside, TV draw studio, interrogation room, office), a real world map from Natural Earth data (`stories/lottery-14.map.json`, `mapShot()` zooms into a highlighted country or US state with a pin, and flies a plane along an arc between places), `rain()` (1,600 instanced objects falling and piling up) and `mountain()` (2,600 instanced bundles) for huge numbers, a balance `SCL` scale, a delivery `VAN`.
The clay pot market street was never saved as code; only its reference frames exist.
After posting, save the new story the same way: `cp main.js stories/<slug>.js` plus its script and words, and add a line here.

## Hooks and story ideas
Read `HOOKS.md` before offering stories or writing a script: the hook formula from the Dec 4 reel study (cold open on a weird action, a spoken reaction, "You see...", a rival who does the normal thing and loses, an everyday-object "Why..." title), stories competitors already made, and a sourced idea bank.

## Tools
- `python3 align.py`: word timings from `script.txt` + `voice.raw` (16 kHz mono s16le). Works on any script; says so if the voice is not over 60 seconds.
- `python3 -m http.server 8123 --bind 127.0.0.1`, then `OUT=st1 python3 shot.py stills 1 2 3` (stills into folder `st1`), `python3 shot.py video 0 32.8 a.mp4` and `... 32.8 65.6 b.mp4` in parallel, then concat.
- `python3 shot.py cues` then `python3 mix.py voice_raw.mp3 cues.json [music/bed.mp3]`: voice at about -16.5 LUFS with a light limiter, plus quiet sound effects (a pop for every card, a soft whoosh for every scene change, your own `CUES.push([t,'ding'|'thud'|'sparkle'])`), plus a ducked music bed if a file is given. Writes `sound.m4a`.
- `python3 check.py final.mp4`: must print ALL CHECKS PASSED before posting (over 60 s, 1080x1920, no black or frozen frames, loudness, clipping). Also writes `review/r_*.jpg`, one frame a second, for the fresh-eyes look at the finished video.
- `./publish.sh up final.mp4 <slug>` prints the link to post from; `./publish.sh down` once every post is live. Videos go on the `media` branch only, so `main` never grows. Never commit an mp4 to `main`.

## Speed and quality
`shot.py` renders at full quality by default: smooth edges on characters, soft background, about 0.4 s a frame, so roughly 11-12 minutes for a 65 s video in two parallel halves. `FAST=1` is a rough draft mode (jagged edges); never post a video rendered with it.
Breathing room: the camera is `FOV` 44 (frame width about 0.45 x d). Keep scenery at least 4 units behind the acting area (the savanna set does this with `BACK`), at most two main subjects in a shot, a clear gap between them, and never two subjects overlapping. If a shot feels crowded, pull the camera back or stage one subject nearer and one further instead of side by side.
- `stories/pace-test.js`: 16 second look and pace test (savanna, cow with painted rump `eyes`, lion, paintbrush prop). Copy its shot rhythm, punch-ins and shakes.

## Toon look (Dec 4 2026)
- Characters are flat toon-shaded (`MeshToonMaterial`, one shadow tone) with thicker outlines; `?shaded=1` brings back the old shading. Shoes are real shoe shapes (rounded toe, sole, heel). New `man()` options: `glasses:1`, `tie:colour`.

## Look upgrade (Dec 2026)
- Grounds grow real blades of grass that sway in the wind (dense on `grass`, dry tufts on `sand`/`dirt`), plus wildflowers or pebbles. `KIT.set({...,blades:'grass'|'dirt'|'sand'|'cobble'})` overrides the kind.
- Trees and bushes are leaf-card canopies; `tree.autumn` and `tree.gold` are colour variants of `tree.round`.
- Sky: sun-lit 3D clouds at many depths, soft sun glow, far blue mountains, sun rays. No text signs in the ready sets (the user does not want background text like FARM).
- Houses and the barn have trim, awnings, glowing windows with flower boxes, ivy and bushes.
- `KIT.animal('cow')` is a proper black-and-white cow (thick legs, hooves, muzzle, udder); `bull` shares the build. Other animals still use thin legs; pass `legC, legR, muzzle, neck, udder` to give one the same build.
- Cost: a frame renders about 1.25x slower than before, so a 65 s video takes roughly 15 minutes in two halves instead of 12. The soft background pass now runs at `bg=0.55`.
- `stories/earthquake-jar.js`: Zhang Heng's earthquake jar, Dec 5: bronze seismoscope `mkJar()` (8 dragons with jaws, 8 toads, balls that drop with `JAR.ball(i,f)`), cutaway `CUT` with swinging weight and lever, Han court room `PL.court` (throne, pillars, lanterns), workshop `PL.work`, plain diagram room `PL.cut`, lab `PL.lab`, countryside set `SETS.cn` with houses that collapse (`EQ`), capital `GATE`, rider on `HORSE`, China map highlight with tremor rings, compass `COMP`, robed characters with caps and crown. Story part alone is in `work/jar-story.js` (head = first 413 lines of `stories/forger.js`).
- Fossil dig batch (Dec 6): `LIB.scene_fossil(P)` (returns `cam`, `fov`, `update`), props `strata dinoSkull ribcage ammonite geode sieveTable drillRig digTent bone`, outfit `digger`, poses `eureka` / `spade`, eyes `'star'`, hand props `bone brush shovel`. Preview: `work/fossiltest.js`.
- `stories/time-lock.js`: James Sargent's time lock, Dec 6: round vault door `mkVault()` (wheel centre, dial on top, keyhole under it, bolts, hinged open, time-lock box with two `mkClock()` clocks + red blocking bar on the back), vault room `PL.vault` (deposit-box walls, cash shelves, emptied version), workshop `PL.work`, 1870s parlour `PL.home`, town with columned `BANKB`, Massachusetts map highlight, characters: top-hat boss, cashier with green visor, bowler-hat hero, 5 masked robbers, wife + kid; props key, lantern, newspaper, dynamite, rope, instanced pile of time locks. Story parts in `work/lock-a/b/c.js` (head = first 413 lines of stories/forger.js).
- Pirate cove batch (Dec 7): `LIB.scene_pirate(P)` (returns `cam`, `fov`, `update`), props `chest gold cannon barrel anchor parrot galleon skullRock wreck` + `LIB.jollyFlag` (for `LIB.flag`), outfits `pirate` / `deckhand`, outfit fields `sash eyepatch`, caps `tricorn bandana`, poses `lookout cutlass mapread`, eyes `'coin'`, hand props `spyglass cutlass map`. Preview: `work/piratetest.js`.
- Cake festival batch (Dec 8): `LIB.scene_bakery(P)` (returns `cam`, `fov`, `update`), props `bread` (kind loaf/baguette/croissant/pretzel/donut/cupcake) `flourSack mixer churn doughTable breadRack pastryStall breadOven bigCake`, outfits `baker` / `pastry`, cap `baker`, outfit field `wheat`, poses `rollpin whisk cakeshow`, eyes `'heart'`, hand props `rollpin whisk cake`. Preview: `work/bakerytest.js`.

- Rocket launch batch (Dec 9): `LIB.scene_launch(P)` (returns `cam`, `fov`, `update`, `rocket`; `rocket.flame.visible=true` lights the engine), props `rocket gantry launchPad console fuelSphere radarDish toolbox windsock`, outfits `mission` (flight controller) / `groundcrew` (orange coverall), cap `headset`, poses `checklist liftoff`, hand prop `clipboard`. Preview: `work/launchtest.js`.
## Fast path (Dec 9): shot library + Mac GPU render
- `work/shots.js`: 13 ready, bug-checked shots (wide, talk, close, react, laugh, walkin, run, point, reveal, eureka, think, whip, cheer). A story's update(t) is just `SHOTS(t,[[start,end,'shot',{pA:[...poses],t:[target]}],...],{A,B,cast:[A,B]})` on a LIB.scene_* set. Demo: `work/shotdemo.js`. No back views (puppets are flat cards).
- Mac render (about 1 minute for a full Short): `python3 tools/buildS.py work/lib.js work/puppet.js work/shots.js <story>.js`, then `bash tools/macpush.sh` (prints SHA), then in the built-in browser open https://example.com/ and run `tools/macload.js` with that SHA via Claude_Browser javascript_tool. The mp4 lands in ~/Downloads (device_bash ~/mnt/Downloads; stage it). example.com is approved for the browser. The overlay "rays" layer is not drawn on this path; captions and labels are. Needs the Mac awake with the Claude app open; otherwise use shot.py in the cloud.
