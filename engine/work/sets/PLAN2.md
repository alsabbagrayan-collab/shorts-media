# Set batch 2 + speed kit (team build, Dec 17)

Goal (user): many more sets and reusable pieces so each Short takes far less time. Same bar: train video or better. Shared rules = PLAN.md "Shared rules" (all still apply).

## What slows a Short down (from cheetah/cone/sand/grain/slip builds)
1. A new world per story (now: pick a set). 2. A hand-built star prop per story (now: props.js library). 3. Every camera move written by hand (now: shots.js recipes that work on any set and spot). 4. Picking the set (now: pick.py).

## Parts and owners
| Part | Owner | Files | Build name |
|---|---|---|---|
| props.js, shots.js, pick.py, old-set fixes, join, docs, git, reel | lead | work/sets/props.js, shots.js, pick.py, lib.js, preview.js, forest.js, jungle.js, SETS.md, README | sets_main |
| railyard, millcanal, minetown | H1 | work/sets/railyard.js, millcanal.js, minetown.js | b1 |
| nile, aqueduct, savanna | H2 | work/sets/nile.js, aqueduct.js, savanna.js | b2 |
| polar, fjord, terraces | H3 | work/sets/polar.js, fjord.js, terraces.js | b3 |
| dunes, dam, mars | H4 | work/sets/dunes.js, dam.js, mars.js | b4 |

## Looks (none like the 17 old sets or each other)
railyard: golden sunset, roundhouse + turntable, water tower, signal gantry, steam, warm orange/soot black/green paint
millcanal: overcast spring drizzle, brick mills, canal lock, narrowboat, waterwheel, wet slate, muted red/green/cream
minetown: smoky orange dusk, pit-head wheel, mine carts on rails, slag heaps, terraced cottages, glowing windows
nile: hazy pink-gold dawn, pyramid under construction with ramp, sledges with blocks, obelisk, palms, feluccas on river
aqueduct: hot cloudless afternoon, Roman aqueduct across a valley, terracotta town, olive groves, cypress, cream stone
savanna: late golden afternoon, acacias, baobab, waterhole, termite mounds, animals, far dark storm with rain veil
polar: polar night, green aurora, pack ice, ship frozen in, sled dogs, icebergs, tent with warm glow
fjord: crisp clear morning, mist on dark water, longships, turf-roof houses, waterfall cliffs, birch
terraces: misty sunrise, stepped rice terraces with water mirrors, stilt houses, bamboo, waterfall, pagoda
dunes: windy overcast blue-grey coast, tall sand dunes, sea grass, wooden shed, launch rail, bi-plane glider, surf
dam: misty canyon morning, giant curved concrete dam with spillway, cableway, scaffolds, construction camp
mars: dusty butterscotch afternoon, red rocks, rover, lander, habitat domes, dust devils, two small moons faint

## Learn (failed done-checks)
- H4 dam (opus): failed the look check (flat walls, streaked canyon, plain camp); redone by a fixer. Lesson: big flat surfaces need panel/block breakup and per-metre UVs from the start.
- H4 mars (opus): roverLow camera ended up inside the rover (its loop drove into the cam). Lesson: moving props stay clear of every cam path.
- H3 terraces (opus): mist planes showed hard-edged stripes. Lesson: soft-edged mist textures, never flat planes cutting through hills.
- H1 millcanal (opus): stretched cobble texture read as polka dots; sine water glint made a grid from above. Lesson: per-metre UVs, glint 0 on canals.
- H2 aqueduct (opus): close cams filled with flat stone. Lesson: close cams need texture and a near prop in frame.
