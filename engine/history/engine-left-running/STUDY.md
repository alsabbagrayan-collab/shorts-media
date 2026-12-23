# Why key_015.6 looks so good (the Christmas coaches)

Measured with `python3 study.py history/engine-left-running/key_015.6.jpg`. Scene code: `work/kettle/story.js`, the "there was only one Christmas train" shot.

| What works | Seen or measured | How it was made | Do this next time |
|---|---|---|---|
| **One big dark shape on a pale background** | Blur it or cut it to 5 greys and the train is still one clear wedge: dark train, pale sky, mid-blue snow | Deep red and green coach against a hazy sunrise sky | Before adding detail, check the squint view: one subject, clearly darker or lighter than what is behind it |
| **Every line points to one spot** | Roof, lights, gold trim, windows, sleepers and the snow edge all run to the horizon at the right | Camera at about window height, close to the near end, looking down the length (52 degree lens) | Put the camera near one end of the star prop, never square-on to its side |
| **The same thing, smaller and smaller** | Windows, bulbs, wreaths and sleepers repeat and shrink; that is what gives the depth | Four identical coaches in a row | Give each world one repeating thing (posts, lamps, windows, barrels) running away from the camera |
| **Strong colour is rare** | Only 3.5% of the picture is very strong colour: the bulbs, the gold and the caption. Over half is quiet blue | Muted world, saturated accents | Save the strongest colours for the story object. If everything is bright, nothing is |
| **Warm against cool** | 54% cool, 16% warm. Snow and shade are blue; windows, gold and the horizon are warm | `mood('gold','dusk',.35)`, warm light inside the coach | Pick which side is warm (the thing we care about) and make the rest cool |
| **Sharp where the story is** | The detailed part is about 28 times sharper than the calm part; the far coaches and trees melt | Focus 9 units away, blur 8 | Focus on the faces, and let at least two layers behind go soft |
| **Room to breathe** | 51% of the frame is calm: sky on top, plain snow at lower right | Nothing placed there | Keep about half the frame quiet. The caption sits near the quiet part |
| **Small stories inside the big shape** | Glasses and a mug, a bun and a letter, a waving Santa hat: every window is a different person | Real 3D people, curtains and lamps behind real glass with holes cut in the wall | Give the star prop an inside, and give each person there a different thing to do |
| **Many materials up close** | Glossy paint, gold, glass, pine needles, rivets, snow on stone, steel springs | Blender models with baked soft shading, bump and roughness maps | At least five different materials in the near third of the frame |
| **Soft contact shadows** | Dark under the roof edge, between boards, under the coach | Cycles ambient occlusion baked into the model | Never use a model without baked occlusion |

## What is still weak in it (fix these next time)
- Thin dashed lines on the snow and roof (about 1430 and 1760 px down).
- The wreath bows are plain red cubes, not bows.
- The faces are a little grey; they need more warm light than the walls behind them.
- The snow at lower right is calm but a bit empty: a few footprints or a lamp shadow would help.
- "one" in the caption sits on top of a wheel.

## Compared with the other saved frames
- `key_005.6` (close on her): 16% strong colour, because one red coat fills a quiet frame. Works for a single hero.
- `key_009.0` (night): 75% cool with small warm lamps. The lamps are what make it feel like night.
- `key_039.2` (water): 61% calm, contrast only 17. Soft and misty, so the white jet is what you look at.
- `key_072.5` (sunset): the reverse balance, 46% warm, with the blue coat and navy stripe as the accent.
Different scenes, same pattern: one side of warm or cool clearly wins, the other is the accent, and under 1% is blown out to white.
