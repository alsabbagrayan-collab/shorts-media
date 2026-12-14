# How "The Train That Never Stopped" was made (the gold standard)

Recovered on Dec 14 from the session that built it (Dec 8-9). The code is in `work/slip/` (a_head.js, c_world.js, d_train.js, e_story.js, build.sh) and the built page is `stories/slip-coach.js` (+ words, script). It renders frame-for-frame like the posted video.

Build: `bash work/slip/build.sh` (= a_head.js + work/puppet.js + c_world.js + d_train.js + e_story.js into main.js). index.html needs the three importmap:
`<script type="importmap">{"imports":{"three":"./node_modules/three/build/three.module.js"}}</script>` (the build imports BufferGeometryUtils and RoomEnvironment).
Render: in the cloud with `shot.py` at full quality (two or more parallel parts, about 20 minutes), NOT the Mac quick path and NOT template.js / man().

What makes it look good (copy the method, not the train):
1. A "real camera" core (a_head.js): one WebGL pass into a 4x MSAA render target, then a post shader with real depth of field from the depth buffer (focus = camera-to-target distance, 18-tap bokeh), a whip blur along camera moves, soft highlight roll-off, saturation x1.18 and a gentle S-curve. This is why the subject is crisp and everything else melts away.
2. Glossy materials lit by a RoomEnvironment env map (GL(): roughness about .28, envMapIntensity .75): paint and brass catch real highlights.
3. Ink outlines on every built model: models are made from many primitives with the Bld builder, merged into one mesh per material, plus an inverted-hull "ink" copy. Clean cartoon edges, few draw calls.
4. Flat cartoon characters from work/puppet.js (pup/prun/pupExtra), never the 3D man() stickmen. Faces always read; characters sit on or beside the star prop, often small.
5. One big world that never runs out: an 80 m countryside tile repeated along the line (c_world.js) with instanced grass tufts (darker roots, light tips), flowers, noise-shaped tree canopies with vertex shading, fences, telegraph poles, sheep, houses; a gradient sky shader with a sun glow, 22 cloud billboards far away, three rings of far hills fading to blue, long fog.
6. The star prop is hand-built in detail (d_train.js): glossy paint, brass, spoked wheels, lettering, lamps, people leaning out of windows.
7. Camera: CAM(position, look, fov, {blur}) with mixA() glides between keyed positions, cuts with whip blur, low and close to the prop, then wide; a mood() function swaps the whole lighting set (day, evening) for the sunset ending.
8. Process: about 2-3 hours, contact sheets after every change, fresh-eyes review, re-rendered only the broken segments.
