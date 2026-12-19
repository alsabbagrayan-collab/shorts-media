# Shorts on the course engine (Ultra-Qualidade kit, bought Dec 19)
The kit itself is not in this repo (118 MB; MIT code, CC0 assets). Unzip it, run `npm ci --ignore-scripts`, set
`Config.setConcurrency(2)` in remotion.config.ts on a 2-core box, then copy these files in:
- `src/sets/ponte.ts` (Tower Bridge set + RT bus), `src/Ponte.tsx` (our timeline: shots, cast, captions)
- register in `src/Root.tsx`: `<Composition id="Ponte" component={Ponte} durationInFrames={Math.round(PONTE_S*PONTE_FPS)} fps={PONTE_FPS} width={1080} height={1920} />`
- `stories/ponte/words.json` from `work/busjump/words.json`; `public/Montserrat.ttf` from engine/.
Render: `npx remotion render Ponte out.mp4 --concurrency=1 --browser-executable=/usr/bin/google-chrome --gl=swiftshader` (concurrency 2 runs out of memory).
