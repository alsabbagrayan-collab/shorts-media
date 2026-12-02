# Shorts engine (fixed house style)

Gold standard: the clay pot video. Look at `reference/claypot_01..12.jpg` before building; every new video must sit next to those frames and look like the same series.

Every Short starts from this folder so the look never changes. Do not rebuild these parts; only swap the story.

Keep as is (the style):
- `man()`, `pose()`, `expr()`, `put()`, `reach()`, `snap()`: flat 2D stickmen (white head, thick black outline, egg body, thin black limbs, blush, dot eyes).
- `draw()` two-pass render: blurred 3D background layer + sharp characters/props layer. `both()` = sharp objects, `only()` = effects.
- Captions: `.t` in index.html + `caption()`: one word, lowercase as spoken, Montserrat 900, white, black outline, at CAPY (62% default; move per scene so it never covers a face or the key prop).
- Labels: `label()` white card with red top strip.
- Grade: `#warm` and `#grade` overlays. 1080x1920, 30 fps.

Replace per story: the sets, props, characters' colours/hats, `S`/`T` timings, labels and the scene blocks inside `update(t)`; `script.txt` + `words.json` (word timings from `align.py`).

Run: `npm i three`, `python3 -m http.server 8123 --bind 127.0.0.1`, stills: `python3 shot.py stills 1 2 3`, video: `python3 shot.py video 0 25.3 a.mp4` and `... 25.3 50.6 b.mp4` in parallel, then concat and add voice.
Voice mix: gain to about -16.5 LUFS with a light limiter (no heavy boost).

Speed: `shot.py` renders in fast mode by default (half-size blurred background pass, 1024 shadow map, no MSAA), about 3x faster: roughly 8-9 minutes for a 65 s video in two parallel halves. Set `SLOW=1` for the old full-quality mode. Stills and video use the same mode, so what you check is what renders.
Saved sets and characters in main.js: savanna cattle post (`SV`), `cow()`, `lion()`, plus `arrow()`, thought bubble, sparkles and dust puffs. Reuse them before building anything new.
