# Viral formula (from our own numbers, Nov 1 - Dec 17 2026)

Train (36.6k YouTube views, 88% avg viewed, 35k Instagram) and Pudding (24.1k, 83.5%) beat every other Short.
They win in seconds 3-12: retention at 10-20% in was 0.70 (train) and 0.61 (pudding) vs 0.30-0.58 for the rest.
Weakest openers started with a year or a question.

1. Line 1 = a person doing a crazy, specific act, stated plainly ("A man swung his axe into the dike...").
2. Make it worse for ~8 s (2-3 beats), then the turn ("On purpose.") by 10-12 s. `python3 check.py words.json` enforces <=12 s.
3. Context (year, place, who) only AFTER the turn.
4. One bright outdoor world (median brightness >= 100) with one big moving thing (train, flood, army, ice).
5. One tension beat in short lines ("Closer. Closer.").
6. Escalating payoff, time-of-day change for the ending (dusk/gold), last line flips the title.
7. Viewer question only at the very end; last shot mirrors the first so it loops.
8. 10-16 cuts a minute, 62-70 s, no music, subtle SFX on every cut and hit.

## Look v2 (engine/work/look)
- `a_head2.js`: drop-in for `work/slip/a_head.js`: bloom, film grain, warm grade, vignette, exposure (PU.BLM/BLT/BLN/BLF/GRN/VIG/WRM/EXP; set `PU.time.value=t` in renderAt). Lower BLM on snow/ice (~.4).
- `captions.js`: word-by-word captions: `LK_capInit(words,{size:84})` once, `LK_capTick(t,{key:/regex/,y:68,yAt})` each frame. The spoken word turns yellow, keywords orange.
- Reference build: `work/flood/` (world `w_world.js`, cast `x_cast.js`, shots `s_story.js`, `build.sh` -> `flood.js`).
