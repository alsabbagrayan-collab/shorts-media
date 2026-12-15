# Set library (work/sets/)

Every set is a full 3D world with its own sky, light, palette, weather and camera moves. Build any mix with `bash work/sets/build.sh NAME work/sets/<set>.js ...`, switch with `useSet(name)`, tick with `setTick(t)`, film with `setCam(S,S.cams.<cam>,u)`. Characters stand on `S.spots.<spot>` (world positions). Ink outlines: `mood.ink` (post pass) plus Bld ink hulls. Preview: `CHROME=/tmp/chromium python3 work/sets/sheet.py <name>`.

Pick the set whose story fits, and never use the same set two videos in a row.

## harbor
Morning fishing harbour: cobbled quay with a fish market, cafe and benches, wooden pier, bobbing boats, lighthouse on the point, a colourful village climbing a lush hill.
- **Time:** Morning
- **Palette:** #2f8f9d teal sea, #d9472b red roofs, #f3d27a warm sand, lush green
- **Mood:** Fresh, busy, sunny
- **Weather/life:** light breeze, gulls
- **Good for:** boats, fishing, sea rescue, lighthouses, coastal towns
- **Cams:** lowQuay, marketWalk, boatsGlide, pierWalk, lighthouseRise, fromSea, village
- **Spots:** quay, market, cafe, pierEnd, lighthouse, boatDeck, village

## city
Rainy night downtown crossroads: neon shopfronts, wet mirror streets, traffic lights, cars with headlights, lit towers, moon behind cloud.
- **Time:** Night
- **Palette:** #ff2e88 magenta, #21e6ff cyan, #1a1433 violet, #ffb84d sodium amber
- **Mood:** Neon, moody, cinematic
- **Weather/life:** rain
- **Good for:** crime, inventions, traffic, nightlife, chase scenes
- **Cams:** wetStreet, neonWalk, redLight, traffic, towerRise, rooftop, highWide
- **Spots:** crossing, crosswalk, sidewalk, busStop, shopDoor, corner, roof, midRoad

## school
Crisp autumn morning at a red-brick school: enterable classroom behind a big window wall, asphalt yard with court, yellow bus, flagpole, orange maples, falling leaves.
- **Time:** Autumn morning
- **Palette:** #b5432c brick, #ffcc1a bus yellow, #e8772e maple orange, #2f5d3a chalkboard green
- **Mood:** Crisp, cheerful
- **Weather/life:** falling leaves
- **Good for:** kids, teachers, science tricks, exams, sports
- **Cams:** busFront, windowPush, classroom, desksLow, hoopLow, flagRise, mapleWalk, highWide
- **Spots:** yard, court, board, desk, teacher, classDoor, steps, busDoor, flag, sidewalk, swings

## supermarket
Bright midday supermarket: long aisles packed with colourful boxes, cans, bottles and snack bags, glass-door fridges, fruit and veg market, bakery, checkout lanes, trolleys, satin tiled floor, sunny car park through the glass front.
- **Time:** Midday (interior)
- **Palette:** clean white, produce greens and reds, trolley red, fluorescent blue-white
- **Mood:** Bright, busy, colourful
- **Weather/life:** none (indoors)
- **Good for:** shopping hacks, food science, prices, stores
- **Cams:** aisleLow, shelfSlide, produceGlide, fridgeWalk, checkouts, doorsIn, highStore, carPark
- **Spots:** entrance, aisle, produce, checkout, fridges, bakery, carPark, trolleys

## hospital
Modern hospital: sunlit glass-roofed atrium lobby with honey wood, terrazzo floor and coral/teal accents, ward with patterned curtains, balloons and live monitors, nurses station, corridor, shaped ambulance in the bay outside under a soft afternoon sky.
- **Time:** Afternoon (interior)
- **Palette:** #9fd8c8 mint, warm honey wood, coral #f07a55 and teal accents, terrazzo cream
- **Mood:** Calm, clean, sunlit atrium
- **Weather/life:** soft overcast outside
- **Good for:** medicine, doctors, health discoveries, rescues
- **Cams:** wardWide, bedside, monitorPush, corridor, atrium, waiting, lookOut, ambulanceBay, highWide
- **Spots:** bedside, bed, nurses, corridor, reception, waiting, lobbyDoor, ambulanceBay, ambulanceRear, planter, cafe

## forest
Golden autumn afternoon in a deep forest clearing: winding dirt path, stream with a wooden bridge and stepping stones, mossy logs, ferns, mushrooms, sun shafts through red and gold trees.
- **Time:** Golden afternoon
- **Palette:** burnt orange, crimson, gold, moss green, blue shadows
- **Mood:** Warm, magical, sun shafts
- **Weather/life:** falling leaves
- **Good for:** nature, animals, survival, mushrooms, fairy tales
- **Cams:** lowPath, bridgeGlide, shaftsPush, logClose, streamStones, heroRise, sunCrane, pathWalk
- **Spots:** path, bridge, stones, log, clearing, heroTree, pathFar

## jungle
Humid overcast morning in a rainforest valley: tall waterfall into a jade pool, overgrown stone temple steps, giant leaves, palms, buttress-root trees, hanging vines, orchids, mist and light rain.
- **Time:** Overcast morning
- **Palette:** deep jungle green, lime, wet stone grey, orchid pink, mist white
- **Mood:** Humid, mysterious, ancient
- **Weather/life:** light rain, mist
- **Good for:** explorers, lost temples, wild animals, waterfalls
- **Cams:** waterfallPush, poolSide, templeSteps, leafGlide, orchidClose, streamWalk, highWide
- **Spots:** pool, poolBank, templeStairs, templeTop, clearing, stream, cliffTop

## desert
Blazing noon in an old-west canyon town: dusty main street of false-front wooden buildings, saloon, water tower, windmill, covered wagon, saguaro cacti, rolling tumbleweeds, red mesas and circling vultures.
- **Time:** Blazing noon
- **Palette:** rust red, sandy ochre, bleached wood, cactus green, cobalt sky
- **Mood:** Hot, dusty, wild west
- **Weather/life:** dust
- **Good for:** old west, heat survival, gold rush, mirages
- **Cams:** streetLow, saloonPush, wagonGlide, waterTowerRise, cactusClose, windmillLook, roadOut, canyonWide
- **Spots:** street, saloonDoor, porch, wagon, waterTower, windmill, cactus, roadOut, hotelBalcony

## snowpeak
Blue-hour dusk in the snowy mountains: log cabins with warm lit windows and chimney smoke beside a frozen lake, snow-laden pines, sled and fence, lanterns, jagged peaks glowing pink, moon and first stars, gentle snowfall.
- **Time:** Blue-hour dusk
- **Palette:** twilight blue, snow white, alpenglow pink, window amber, pine green
- **Mood:** Cosy, cold, quiet
- **Weather/life:** snowfall
- **Good for:** cold survival, avalanches, cabins, winter tricks
- **Cams:** cabinPush, lakeLow, sledClose, pinesGlide, smokeRise, lanternPath, highWide
- **Spots:** cabinDoor, porch, lakeIce, sled, path, snowman, lakeShore

## beach
Tropical sunset beach: curving sand bay, turquoise shallows, rolling foam, palms, stilt huts, a jetty to overwater bungalows, rocky headland, islands in haze.
- **Time:** Tropical sunset
- **Palette:** coral pink, sunset orange, lavender, turquoise, warm sand
- **Mood:** Dreamy, relaxed
- **Weather/life:** gentle waves
- **Good for:** islands, sea life, holidays, surfing, shipwrecks
- **Cams:** lowSand, jettyWalk, palmGlide, hutPush, fromSea, sunsetLow, bungalowRise, highWide
- **Spots:** shore, towels, jettyEnd, bungalow, hutDeck, headland, palmGrove

## underwater
Deep blue coral reef: rippled sand with dancing caustics, coral gardens, swaying kelp forest, a sunken ship half buried, fish schools, turtles, jellyfish, light shafts from the bright surface.
- **Time:** Sunlit deep (underwater)
- **Palette:** ocean blue, teal, coral pink/orange, purple, sunlit yellow
- **Mood:** Wonder, calm, discovery
- **Weather/life:** bubbles, caustics
- **Good for:** ocean science, divers, treasure, sea creatures
- **Cams:** reefLow, wreckPush, lookUp, kelpGlide, turtleSide, schoolUnder, chestClose, highWide
- **Spots:** reef, wreckDeck, chest, kelp, sandFlat, swimMid

## space
Moon base: cratered grey plains, a habitat of panelled modules with lit portholes and a greenhouse dome, solar arrays, a rover leaving tracks, a rocket on its pad, radar dish, a blue Earth and a ringed planet over the milky way.
- **Time:** Lunar night
- **Palette:** moon grey, space black, module white, safety orange, Earth blue
- **Mood:** Epic, lonely, high-tech
- **Weather/life:** none (vacuum), hard shadows
- **Good for:** astronauts, rockets, planets, what-if space stories
- **Cams:** lowRegolith, rocketRise, habitatPush, cratesAirlock, solarGlide, earthRise, roverSide, highWide
- **Spots:** airlock, padEdge, solar, dish, craterRim, greenhouse, crates

## themepark
Festive night fair: bulb-lit ferris wheel turning, carousel horses rising and falling, a looping roller coaster, drop tower, striped food stalls, string lights, balloons, candy gate, fireworks over a violet starry sky.
- **Time:** Festive night
- **Palette:** violet night, bulb gold, candy pink, mint, red-white stripes
- **Mood:** Exciting, festive, loud
- **Weather/life:** fireworks
- **Good for:** rides, physics of fun, fairs, fireworks
- **Cams:** gateWalk, carouselLow, wheelUp, loopSide, stallsGlide, towerRise, fireworksWide
- **Spots:** gate, fountain, carousel, wheelBase, coasterStation, stalls, dropTower

## castle
Stormy twilight medieval castle on a rocky crag: keep and towers with conical slate roofs and crimson banners, crenellated walls, drawbridge over the moat, portcullis, torch-lit courtyard with well, carts and hay, a winding road down past a stone bridge to a village of lit windows; heavy storm clouds, pale moon, jagged peaks in mist.
- **Time:** Stormy twilight
- **Palette:** storm teal, slate violet, torch orange, mossy stone grey, banner crimson
- **Mood:** Dramatic, epic, ominous
- **Weather/life:** embers, lightning
- **Good for:** history, kings, sieges, knights, legends
- **Cams:** villageStreet, bridgeLow, roadClimb, drawbridgePush, courtyardLow, keepRise, wallWalk, moatGlide, stormWide
- **Spots:** gate, drawbridge, courtyard, well, keepDoor, wallWalk, roadBend, bridge, village

## farm
Bright spring morning on a family farm: big red barn with white trim and hay loft, silo, white farmhouse with porch and picket fence, Dutch windmill on a knoll, green tractor, duck pond, vegetable patch with scarecrow, golden wheat and a sunflower field, blossom orchard, cows, rolling patchwork hills to the horizon.
- **Time:** Spring morning
- **Palette:** barn red, sunflower yellow, spring green, sky blue, white trim
- **Mood:** Sunny, pastoral, happy
- **Weather/life:** petals
- **Good for:** farming tricks, animals, crops, weather
- **Cams:** laneArrive, tractorLow, barnPush, pondGlide, sunflowerRow, windmillRise, porchView, skyWide
- **Spots:** yard, barnDoor, tractor, pondBank, porch, vegPatch, sunflowerRow, windmill, lane, orchard

## airport
Sunrise airport: a jet parked at a glass terminal on its jet bridge with tug, baggage carts and fuel truck; another jet taxiing, a third taking off into the dawn; lit control tower, runway lights, windsock, city and hills on the horizon.
- **Time:** Early sunrise
- **Palette:** dawn peach, steel blue, runway amber, jet white, safety yellow
- **Mood:** Fresh start, travel, scale
- **Weather/life:** clear, light haze
- **Good for:** flights, travel, planes, pilots, lost luggage
- **Cams:** gateLow, apronGlide, takeoff, towerRise, hallView, sunriseWide, taxiPass, windsock
- **Spots:** gate, apron, jetBridge, tug, bags, runwayEdge, windsock, tower

## house
Cosy rainy-evening family house: living room with fireplace, sofa and full bookshelves, open kitchen with island, stairs to a gallery landing and a kid bedroom with a night light; rain streams past the windows onto a lamp-lit street.
- **Time:** Rainy evening (interior)
- **Palette:** lamp amber, cocoa brown, cream walls, rainy navy outside, teal kitchen
- **Mood:** Cosy, safe, family
- **Weather/life:** rain outside the windows
- **Good for:** family stories, home hacks, kids at night, cooking
- **Cams:** livingCosy, windowRain, fireClose, kitchenGlide, islandLow, stairsUp, kidRoom, galleryDown
- **Spots:** living, fireside, sofa, window, kitchen, island, dining, stairsFoot, landing, kidRoom, kidBed
