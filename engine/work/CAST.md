# CAST — 3D character cast (work/cast.js)

Real 3D, ink-outlined (inverted hull, 0x140f0c) cartoon characters with a big round head, 3D eyes with
highlights and lids, and a painted face decal (brows, mouth, blush, tears, sweat, freckles). Every body
part is real geometry, so the characters read correctly from any angle. Arms and legs are two-bone IK
with fixed pole directions, so elbows and knees never bend backwards. Feet use heel/toe pivots and are
planted on the ground. Built only on page-scope engine helpers (THREE, scene, G, GL, ...);
`work/puppet.js` is not used.

Build: `bash work/cast_build.sh` → `cast_main.js` (a_head, puppet, c_world, cast, sets/lib, sets/harbor, cast_preview).

## Cast (16 people + dog + cat)

| id | name | look |
|---|---|---|
| `pip` | Pip | The channel hero: 10-year-old adventurer. Brown leather aviator cap with brass goggles, teal zip jacket, long yellow scarf, brown gloves, khaki trousers, laced brown boots. |
| `ada` | Dr. Ada Volt | Scientist: tall woman, deep brown skin, big black afro puff, round glasses, white lab coat over a purple shirt, dark trousers, black shoes. |
| `rose` | Granny Rose | Grandma: short and round, white hair in a bun, half-moon glasses, pink cardigan over a cream blouse, pearl necklace, lavender skirt, brown shoes. |
| `hank` | Farmer Hank | Farmer: big, tan, ginger beard, straw hat, red plaid shirt rolled at the elbow, blue denim overalls, brown work boots. |
| `marco` | Chef Marco | Chef: olive skin, round belly, black curly moustache, tall white toque, white double-breasted chef jacket, red neckerchief, grey check trousers, black clogs. |
| `kim` | Officer Kim | Police officer: East Asian woman, black hair in a low bun, navy uniform shirt with gold badge, navy peaked cap, black duty belt, navy trousers, black shoes. |
| `sam` | Dr. Sam | Doctor: brown-skinned man, short black hair, teal scrubs top and trousers, stethoscope round the neck, white sneakers. |
| `bruno` | Bruno | Construction worker: big, light skin, brown beard, yellow hard hat, orange hi-vis vest with silver stripes over a grey T-shirt, jeans, tan work boots, tan gloves. |
| `harper` | Ms. Harper | Teacher: freckled woman with an auburn bob, mustard sweater with a white collar, brown pleated skirt, dark tights, red shoes. |
| `cosmo` | Cosmo | Astronaut: white puffy spacesuit with orange shoulder stripes, chest control panel, blue flag patch, life-support backpack, white gloves, chunky white boots, clear bubble helmet. |
| `redbeard` | Captain Redbeard | Pirate captain: big red beard, black eyepatch, black tricorn hat with a skull, long red coat with gold trim, white shirt, black trousers, tall black boots. |
| `gareth` | Sir Gareth | Knight: shining steel armour with pauldrons, blue tabard with a gold emblem, open-face helmet with a red plume, steel gauntlets and sabatons, kind face. |
| `val` | Valeria Cruz | Businesswoman: Latina, long dark-brown hair, charcoal blazer over a white blouse, pencil skirt, gold earrings, red heels. |
| `lily` | Lily | Little girl: dark skin, black pigtails with pink ties, pink T-shirt, blue denim dungarees with rolled cuffs, yellow sneakers. |
| `grumble` | Mr. Grumble | Grumpy old man: bald with white side hair, huge white walrus moustache, bushy white brows, white shirt with brown tweed waistcoat, grey trousers, brown shoes. |
| `jay` | Jay | Sporty teen: tan skin, swoopy dark hair, red hoodie with kangaroo pocket, black joggers, white-and-blue sneakers, headphones round the neck. |
| `biscuit` | Biscuit | Dog: golden-orange beagle-ish pup with cream muzzle and chest, brown floppy ears, red collar, white-tipped tail. |
| `mochi` | Mochi | Cat: soft grey tabby with white muzzle and paws, pointy ears with pink insides, green eyes, long tail. |

Looks are fixed per id: same build, colours, outfit, hair, hat and accessories every time.
`CAST_NAMES` lists the ids. `CAST[id].title` / `.desc` hold the display name and description.

## API

```js
const c = mkChar('pip', parent=scene);   // returns the character
c.g                       // root Group: origin between the feet on the ground, faces +z
c.g.position / rotation.y // place and turn it (or use faceToward / walkTo)
c.set(action, t, opts)    // pose for time t (seconds). Stateless: any t, any order.
c.set({a:'walk', b:'run', u:.4}, t, opts)   // blend two actions (u: 0→a, 1→b); same as c.blend(a,b,u,t,opts)
c.set('walk+carry', t)    // lower body from the first action, arms from the second (also 'walk+hold', 'walk+wave', ...)
c.face(expr, {look:[x,y,z], blink:true})    // expression; eyes (and head, in set) turn toward a world point
c.set(act, t, {look:[x,y,z]})               // head + eyes look at a world point for this pose
c.hold(obj, 'R'|'L')      // parent obj to the hand grip (grip axes: +y up the handle, +z forward)
c.hold(obj, 'C')          // carry with both hands in front of the chest (size taken from its box); use with 'carry'
c.drop(side)              // re-parent back to the world (keeps its world transform)
c.handPos('R')            // world position of the hand grip
c.footY                   // lowest sole point in world y (should equal the ground)
c.hatR                    // brim radius of a wide hat (straw, tricorn, toque, helmets), else undefined;
                          // cheer, wave and lie keep hands and the brim clear of it
c.skR                     // skirt / long-coat flare {y0, L, r0, r1, cd}; castAvoid keeps hands outside it
faceToward(c, [x,y,z])    // turn c.g toward a point
walkTo(c, t, path, speed=1.25, groundFn=null, {start, end, gait:'walk'|'run'|'sneak', accel})
   // path [[x,z],...] — moves + turns c along the path with world-planted feet (no sliding),
   // starts and ends in idle; speed > 2.6 m/s runs. groundFn(x,z) → ground y (optional).
climbTo(c, t, {base:[x,y,z], yaw, height, speed, rung})  // climb a ladder whose foot is at base
```

Actions (`c.set`): `idle, talk, walk, run, sneak, jump, fall, crawl, climb, push, carry, hold, sit, lie,
fight, wave, point, cheer, stand`. Dog and cat: `idle, talk, walk, run, sit, lie`.

Common opts: `speed` (m/s, for walk/run/sneak/crawl/push), `phase`, `ground` (fn x,z→y),
`intensity` (talk, cheer), `side:'R'|'L'` (wave, point, hold), `target:[x,y,z]` (point), `both` and
`high` 0..1 (hold), `size:[w,h,d]` (carry), `dist` (push: hand-to-root distance to the pushed face),
`seat` (sit: seat height; default = knee height), `rung`, `h`, `wall` (climb), `height`, `loop` (jump).
Push contact: put the pushed face at `dist` in front of `c.g`.
Sitting: put the seat top at `opts.seat` (default `c.d.sh + c.d.an`), with the seat's front edge just in front of the root.

Expressions (`c.face`): `neutral, happy, laugh, sad, cry, angry, shocked, scared, think, smug, tired,
determined, confused, love, sleepy, talk` (talk animates the mouth with t from `set`).

Sizes: `c.d.H` total height, `c.d.legL`, `c.d.armL`, `c.d.hr` head radius, `c.d.sh` shin length.

## Preview (`cast_preview.js`)

`?src=cast_main&mode=...`
- `lineup[&who=a,b]` — all characters in staggered rows (shortest in front, back-row neighbours in the
  gaps), each turning on the spot (turntable) under a fixed camera for t<8, then a top view. Spacing is
  computed from the real bounding boxes, so nobody overlaps on screen at any turn angle.
- `act&who=pip&act=walk[&r=dist]` — one action, camera steps 45° each second.
  Extra acts: `walkpath`, `runpath` (walkTo on a curved path), `sword`.
- `faces[&who=a,b,c]` — three stacked head panels, one expression per second (16), then 3/4 views.
- `moves&who=pip` — every action for 3 s each with props (box, lantern, crate, bench, ladder).
- `views&who=val[&act=sit]` — 5 stacked panels of one action: 0°, 90°, 180°, 270° and from above.
  Without `act`, still t = action index (idle,talk,walk,run,sneak,jump,fall,crawl,climb,push,carry,hold,
  sit,lie,fight,wave,point,cheer), pose time 0.4 s + fraction of t × 2.
- `dbg&who=a` — no picture; prints `DBG` lines (right-hand IK targets before/after castAvoid, joints).
- `probe&who=a,b` — no picture; prints `PROBE {...}` lines (console.error): carry palm centres in
  box space and min/max footY per action over 2 s. Use to check contact numerically.
- `&set=harbor` shows the harbour set instead of the studio floor.

Render: `CHROME=/tmp/chromium Q='src=cast_main&mode=lineup' OUT=/tmp/cast/lineup PORT=8701 python3 shot.py stills 0 1 2`

## Notes
- Engine `INK()` materials share one compiled program (three.js caches by the onBeforeCompile text),
  so every INK thickness becomes the first one compiled. The cast uses its own `CAST_ink` with a uniform thickness.
- Skirts and long coats are two halves (`B.skL`, `B.skR`) that pivot at hip-joint height and each follow
  their own thigh, so legs never poke through in walk, run, sit, crawl or climb. Under a coat the belt is
  skipped and the pelvis is coat-coloured outside the front opening.
- Beards (`CAST_ACC.beard`, `castBeard`) are one smooth displaced volume on the jaw with a scalloped top edge
  below the mouth, lumps and a strand texture, plus a two-lobe moustache above the lip. `big:true` (Redbeard)
  hangs to the chest. The mouth stays visible in every expression.
- The knight helmet is a shell with the face opening cut out and a rolled rim; its gold band is a tube loop on the shell.
- Hair (`castHair`, `castHairShell`, `castLock`): a shell grown from the head surface whose sphere pole sits at
  the crown, so the texture strands and the lock ridges (cos(N·φ) thickness) radiate from the crown; the hairline
  is scalloped into pointed lock tips; a parting groove; per-style volume. Strand colour map `CAST_TX.hairC` +
  normal map `CAST_TX.hairN`. Styles add real locks: swoop (front tufts), bob (fringe + flared bell), long
  (tucked behind the ears, 7 tapered back locks), pigtails (centre parting, root puff, 5-lock bunches, tie + bobbles),
  puff (curl-textured cloud), bun/lowbun (spiral coil), bald (side bands + wispy tufts), cap (thin under hats).
- Noses are rosier and sit forward of the face; with a beard they are bigger and higher so they stay visible.
- Eyepatch: a flat displaced patch on the face surface with a strap that wraps the head over the hair.
- Wide hats store `c.hatO` {p: brim centre, tilt}. In `lie` the hat comes off and lies crown-up on the floor beside
  the head; in `climb` a very wide hat tips back so the brim clears the ladder.
- `lie` is on the back, face up, resting on the ground (backpack adds clearance); skirts and coats drape flat.
- Sitting folds the skirt/coat halves over the thighs (hug + shortened by thigh length) and a fixed back panel
  covers the seat; in sneak coat halves widen (`P.skx`). Internal pose flags: `P.hug`, `P.drape`, `P.skx`, `P.elb`
  (walk arm elbow pole outward amount, lower = elbows stay by the body).
- Held props: `hold` keeps the prop's top below the chin and outside the head silhouette (height read from
  the prop's box in `c.hold`). Carry accounts for belly size.
- Known limits: a long coat still hangs like a stiff tube when crawling and sticks out behind when climbing;
  in sneak a boot can show at the coat's front hem; a lying coat is flattened, not cloth-simulated. Very large carried props (wider than the shoulders) push the arms straight.
- Checks run: feet stay planted during walkTo (average contact slide under 1 mm per frame for pip, hank,
  jay running and the dog), carry hands touch the box sides (probe: palms 4 mm off the box sides, centred), feet never go below
  the ground in any action (probe: min footY 0 for pip, hank, lily, ada, marco, rose), and the seat contact is exact when sitting
  (hips rest at seat + buttock radius, feet on the ground).
