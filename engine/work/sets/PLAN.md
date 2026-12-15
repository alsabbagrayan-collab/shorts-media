# Set library + cast build plan (team build, Dec 15)

Goal (user): every future Short, on any story, looks amazing and no two look alike. Train video = minimum bar, aim higher.
Engine: work/slip/a_head.js real camera (DOF, whip), glossy GL() materials with env map, ink outlines (Bld.done(P,INK1)), c_world.js textures/trees.

## Parts and owners
| Part | Owner | Files it owns | Build name |
|---|---|---|---|
| Lib, harness, harbor, castle, farm, airport, house interiors, join, docs, git | lead | work/sets/lib.js, preview.js, build.sh, sheet.py, harbor.js, castle.js, farm.js, airport.js, house.js, SETS.md, PLAN.md | sets_main |
| City, school, supermarket, hospital | H1 | work/sets/city.js, school.js, supermarket.js, hospital.js | h1 |
| Forest, jungle, desert, snow mountain | H2 | work/sets/forest.js, jungle.js, desert.js, snowpeak.js | h2 |
| Beach, underwater, space, theme park | H3 | work/sets/beach.js, underwater.js, space.js, themepark.js | h3 |
| Cast (3D characters, expressions, full move set) | H4 | work/cast.js, work/cast_preview.js, work/cast_build.sh | cast_main |

## Looks (no two alike)
harbor: bright clear morning, teal sea, white walls, terracotta roofs, navy/red boats
castle: dramatic late afternoon, heavy purple-grey clouds with gold breaks, grey stone, royal blue/gold banners, green moat
farm: misty sunrise, peach/lilac sky, low fog, dew, red barn, golden wheat, soft greens
airport: hazy hot noon, white/silver jets, grey concrete, orange markings, heat haze, pale washed sky
house: cosy evening interiors (living room, kitchen, bedroom), warm lamp light, dusk blue windows
city: rainy night downtown, neon magenta/cyan, wet reflective streets, lit windows, rain
school: crisp autumn morning, brick red, chalkboard green, yellow bus, falling orange leaves
supermarket: bright fluorescent interior, colourful shelves, white floor, sunny car park through glass front
hospital: cool clean mint/white interior, overcast soft afternoon outside, chrome and pale blue
forest: golden autumn afternoon, orange/red/yellow canopy, light shafts, falling leaves, mossy logs
jungle: humid overcast morning, deep greens, mist layers, waterfall, light rain, vivid flowers
desert: blazing noon, red-orange canyon and mesas, deep blue sky, dust, cacti, old-west town
snowpeak: blue-hour dusk, snowfall, frozen lake, pines, cabins with warm windows, pink alpenglow peaks
beach: tropical sunset, pink/orange/purple sky, turquoise shallows, palms, beach huts
underwater: deep blue reef, light shafts, caustics, bubbles, coral in coral/purple/yellow
space: moon surface base at night, black starfield, earth in the sky, cold white light, metal and orange suits
themepark: festive night, string lights, ferris wheel and carousel lit, starry violet sky, fireworks colours

## Shared rules (every set)
- One file per set: `defSet('name',{title,desc,pal:[5 'hex name'],mood:{},sky:{},weather},(S,P)=>{...})`. Put ALL code inside the build callback (files are concatenated into one module scope; any top-level name must be prefixed with the set name).
- Seeded randomness only (R(), rnd()); never Math.random.
- 1 unit = 1 metre. A person is 1.7 tall. Ground at y=0 near the action unless the set says otherwise. S.spots = named standing places [x,y,z] with the real ground height.
- S.cams: at least 6 moves [p0,p1,look0,look1,fov,blur]: low/close beside things, a glide, a push-in, a high/wide; S.orbit={c,r,h} for the 360 check; S.tick(t) animates life (wind, water, lights, vehicles, birds, smoke).
- Real sky every time (skyDome via info.sky: gradient, sun or moon, stars at night, two moving cloud layers, far ranges in haze). Interiors show it through real window holes (room()).
- Dense: foreground, mid, background; no empty or flat areas; textures on every surface; ground and scenery reach the horizon in all directions; no holes, seams or edges from ANY angle (orbit and top view included).
- Ink outlines on built models (Bld.done(P,INK1)); glossy GL() for paint/metal/plastic, LM() + texture for matte.
- No words or readable text in the scenery.
- Load under 40 s, renders under ~3 s a frame.
- Done-check: `bash work/sets/build.sh <buildname> work/sets/<file>.js` then `CHROME=/tmp/chromium python3 work/sets/sheet.py <name> <buildname>`; open /tmp/sets/<name>/sheet.jpg and the full-size stills; every still passes the bar (train video and harbor or better).

## Lead-only
lib.js, preview.js, build.sh, sheet.py, harbor.js, git, pushes, memory, anything that deletes. Need a lib change? Report it.

## Learn (failed done-checks)
