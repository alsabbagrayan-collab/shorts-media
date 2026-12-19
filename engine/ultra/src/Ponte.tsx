// "The bus that jumped Tower Bridge" (London, 30 Dec 1952): one continuous night world, the course engine's look
// (ink pass, ambient occlusion, bloom, neutral tone map, grade, two-tone cards), driven by our own timeline.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { aplicarAcabamento, passeDeBloom, passesDeOclusao } from "./engine/post/acabamento";
import { InkPass, noInkFallback } from "./engine/post/ink";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeUse } from "./engine/post/grade";
import { aplicarCine, aplicarPreset } from "./teatro/luz";
import { carregarReceitas } from "./teatro/realismo";
import { Cartao, nivelPara } from "./elenco/cartao3d";
import { proporcoesDe, W_METROS, type Personagem, type Pose } from "./elenco/personagem";
import { ponte, HINGE, RIVER } from "./sets/ponte";
import { ctex } from "./engine/paint";
import { NOINK } from "./engine/post/ink";
import words from "../stories/ponte/words.json";

export const PONTE_FPS = 30, PONTE_S = 68.6;
const W = 1080, H = 1920;
const D2R = Math.PI / 180;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const k = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const ez = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const mix = (a: number[], b: number[], u: number) => a.map((v, i) => lerp(v, b[i], u));
const pop = (t: number, a: number, d = .3) => { const x = cl((t - a) / d); return x <= 0 ? 0 : 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2); };
const hit = (t: number, a: number, s = .06, r = 6) => (t > a ? s * Math.exp(-(t - a) * r) : 0);

// ------------------------------------------------------------------ the cast (course chassis: white heads, ink, two-tone)
const GUNTER: Personagem = { id: "gunter", corpo: "adulto", roupa: { cor: "#1f2a48", botoes: "#d8b04a", cinto: "#121624" }, chapeu: { tipo: "bone", cor: "#18203a" }, pelos: { bigode: "#5a3a22" } };
const CONDUTOR: Personagem = { id: "barton", corpo: "adulto", roupa: { cor: "#24304f", botoes: "#d8b04a" }, chapeu: { tipo: "bone", cor: "#18203a" }, bolsa: { cor: "#6a4426" } };
const VIGIA: Personagem = { id: "vigia", corpo: "robusto", roupa: { cor: "#4a4636", botoes: "#c8a24a" }, chapeu: { tipo: "coco", cor: "#1a1a1e" }, pelos: { bigode: "#d8d4cc" } };
const ESPOSA: Personagem = { id: "esposa", corpo: "adulto", feminino: true, roupa: { cor: "#9a3a5a", vestido: true }, cabelo: { estilo: "coque", cor: "#6a4426" } };
const CHEFE: Personagem = { id: "chefe", corpo: "robusto", roupa: { cor: "#3a3a44", botoes: "#d8d8d8" }, chapeu: { tipo: "coco", cor: "#141418" }, pelos: { bigode: "#3a2a22" } };

// ------------------------------------------------------------------ the event clock (bridge, bus) for the real night
// north leaf angle (deg), south leaf angle, bus distance along the road (centre), flight state
const thN = (t: number) => (t < 25.8 ? 0 : 6.2 * ez(k(t, 25.8, 45.6)) + 5 * ez(k(t, 45.8, 48.5)) * (t > 45.8 ? 1 : 0));
const thS = (t: number) => (t < 27 ? 0 : 4.2 * ez(k(t, 27, 45.4)));
// the bus centre: z before the leaf, then distance along the north leaf from its hinge, then the jump, then the south leaf
type BusState = { pos: THREE.Vector3; pitch: number; speed: number; air: number };
const busAt = (t: number): BusState => {
  const N = thN(t) * D2R, S = thS(t) * D2R;
  const onN = (d: number) => new THREE.Vector3(0, d * Math.sin(N), -HINGE + d * Math.cos(N));
  const onS = (d: number) => new THREE.Vector3(0, d * Math.sin(S), HINGE - d * Math.cos(S));
  if (t < 25.8) { const z = lerp(-112, -36, ez(k(t, 21.7, 25.8)) * .4 + k(t, 21.7, 25.8) * .6); return { pos: new THREE.Vector3(0, 0, z), pitch: 0, speed: 1, air: 0 }; }
  if (t < 39.1) { const d = lerp(-5.5, 7.5, ez(k(t, 25.8, 39.1))); return d < 0 ? { pos: new THREE.Vector3(0, 0, -HINGE + d), pitch: 0, speed: .4, air: 0 } : { pos: onN(d), pitch: -N, speed: .3, air: 0 }; }
  if (t < 45.8) { const u = k(t, 39.1, 45.8), d = lerp(7.5, 25.2, u * u); return { pos: onN(d), pitch: -N, speed: 1 + u * 2, air: 0 }; }
  if (t < 47.13) {   // the flight: from the tip of the north leaf onto the south leaf
    const u = k(t, 45.8, 47.13), a = onN(25.2), b = onS(24.2), p = new THREE.Vector3().lerpVectors(a, b, u);
    p.y += Math.sin(u * Math.PI) * 1.3;
    return { pos: p, pitch: lerp(-N, S, ez(u)) - .08 * Math.sin(u * Math.PI), speed: 2, air: 1 };
  }
  const u = k(t, 47.13, 50.8), d = lerp(24.2, 13.5, 1 - Math.pow(1 - u, 2.2)), p = onS(d);
  const b = t - 47.13; p.y += Math.abs(Math.sin(b * 9)) * .38 * Math.exp(-b * 3.2);
  return { pos: p, pitch: S + Math.sin(b * 9) * .03 * Math.exp(-b * 3), speed: 1 - u, air: 0 };
};

// ------------------------------------------------------------------ camera
type Cam = { p: number[]; l: number[]; fov?: number; roll?: number };
const C = (p: number[], l: number[], fov = 40, roll = 0): Cam => ({ p, l, fov, roll });
const mixCam = (a: Cam, b: Cam, u: number): Cam => ({ p: mix(a.p, b.p, u), l: mix(a.l, b.l, u), fov: lerp(a.fov ?? 40, b.fov ?? 40, u), roll: lerp(a.roll ?? 0, b.roll ?? 0, u) });
const busPt = (s: BusState, x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyEuler(new THREE.Euler(s.pitch, 0, 0)).add(s.pos);
const arr = (v: THREE.Vector3) => [v.x, v.y, v.z];

// what each moment of the film shows: world state (story clock), camera, cast, labels
type Plano = { t0: number; mundo: (t: number) => number; cam: (t: number, u: number, s: BusState) => Cam; demo?: "navio" | "vigia" | "vazio" | "hoje" };
const SH: Plano[] = [
  // 0 hook: the road tilts under his wheels (a flash-forward of the climb)
  { t0: 0, mundo: (t) => 40.2 + t * .55, cam: (t, u, s) => C([lerp(3.2, 2.6, u), lerp(.9, 1.3, u), lerp(-44, -41, u)], [s.pos.x, s.pos.y + 2.4, s.pos.z + 6], 40) },
  // 1 any sane driver would slam the brakes: Gunter in his cab, through the windscreen
  { t0: 3.34, mundo: (t) => 41.6 + (t - 3.34) * .3, cam: (t, u, s) => { const f = busPt(s, .68, 1.75, 3.5); return C(arr(busPt(s, 1.9 - u * .3, 1.8, 8.6 - u * .6)), arr(busPt(s, .68, 1.95, 3.5)), 38); } },
  // 2 Albert Gunter floored it.
  { t0: 5.68, mundo: (t) => 42.4 + (t - 5.68) * .6, cam: (t, u, s) => { const f = busPt(s, .68, 1.75, 3.5), c = pop(t, 5.75, .35); return C(arr(busPt(s, lerp(2.0, 1.3, c), lerp(1.8, 1.85, c), lerp(9.0, 7.0, c))), arr(busPt(s, .68, 1.95, 3.5)), lerp(40, 34, c)); } },
  // 3 On purpose. Wide: the bus climbing toward the gap, the towers above
  { t0: 7.31, mundo: (t) => 43.4 + (t - 7.31) * .8, cam: (t, u) => C([lerp(34, 32, u), 6, -8], [0, 9, -8], 42) },
  // 4 London, December 1952. Tower Bridge. A flight down the river toward the bridge
  { t0: 8.27, mundo: () => 21, cam: (t, u) => { const a = ez(u); return C([lerp(-60, -30, a), lerp(34, 12, a), lerp(-190, -120, a)], [0, lerp(24, 18, a), 0], 46); } },
  // 5 two halves that swing up to let ships through (the leaves lift, a ship passes)
  { t0: 11.05, mundo: () => 21, demo: "navio", cam: (t, u) => C([lerp(52, 46, u), -3, lerp(-80, -72, u)], [0, 8, 0], 50) },
  // 6 the watchman rings the bells, closes the gates, turns the lights red
  { t0: 14.62, mundo: () => 21, demo: "vigia", cam: (t, u) => { const zb = -HINGE - 5.8 - 8; return C([lerp(1.4, 1.9, u), 1.75, zb - lerp(6.5, 5.4, u)], [6.0, 1.7, zb + 1.6], 44); } },
  // 7 That night, nobody rang the bell.
  { t0: 19.53, mundo: () => 21, demo: "vazio", cam: (t, u) => { const zb = -HINGE - 5.8 - 8; return C([lerp(2.4, 4.2, ez(u)), lerp(2.2, 2.8, u), zb - lerp(4.8, 2.2, ez(u))], [6.4, 2.6, zb + 2.2], lerp(44, 34, u)); } },
  // 8 Gunter's number 78 bus rolled onto the bridge with passengers on board (tracking beside the windows)
  { t0: 21.7, mundo: (t) => t, cam: (t, u, s) => { const a = busPt(s, 0, 2.4, 0); return C([lerp(7.6, 6.2, u), 2.6, a.z + lerp(-6, 3, u)], [0, 2.3, a.z + lerp(1, 4, u)], 44); } },
  // 9 Then the road ahead split open: low at the seam, the crack of light opening toward the bus
  { t0: 25.81, mundo: (t) => t, cam: (t, u) => C([3.2, 2.6, -9 + u * 2], [0, 0, 2.5], 46) },
  // 10 The half he was on began to rise: side wide, the leaf lifting with the bus on it
  { t0: 27.81, mundo: (t) => t, cam: (t, u) => C([lerp(22, 19, u), lerp(7, 8, u), -14], [0, 2.2, -27], 46) },
  // 11 If he braked...: down into the gap to the river far below, then up the slope to the bus
  { t0: 30.19, mundo: (t) => t, cam: (t, u, s) => { const a = ez(k(t, 32.2, 35.6)), tip = -HINGE + 30 * Math.cos(thN(t) * D2R), ty = 30 * Math.sin(thN(t) * D2R);
      return mixCam(C([2.4, ty + 3.2, tip + 3.4], [.4, RIVER, tip - 14], 56), C([3.2, ty + 1.2, tip + 2.2], arr(busPt(s, 0, 2.2, 0)), 46), a); } },
  // 12 So he did the one thing nobody expected: Gunter, close, choosing
  { t0: 36.39, mundo: (t) => t, cam: (t, u, s) => { const f = busPt(s, .68, 1.75, 3.5); return C(arr(busPt(s, 1.8 - u * .4, 1.8, 8.6 - u * .9)), arr(busPt(s, .68, 1.95, 3.5)), 38); } },
  // 13 He put his foot down: low behind the rear wheels, exhaust, the bus surges away up the slope
  { t0: 39.07, mundo: (t) => t, cam: (t, u, s) => { const r = busPt(s, 0, 1.2, -4.1); return C([2.3, r.y + .4, r.z - 5.2 + u * 1.2], [0, r.y + 1.6, r.z + 8], 48, 3 * D2R * Math.sin(t * 30) * cl(1 - u)); } },
  // 14 The double-decker climbed the rising road. Faster. Steeper. The gap grew wider. (chase beside, punch-ins)
  { t0: 40.63, mundo: (t) => t, cam: (t, u, s) => {
      const a = busPt(s, 0, 2.0, 1), sp = pop(t, 42.94, .25), st = pop(t, 43.66, .25), gp = ez(k(t, 44.38, 45.2));
      let c = C(arr(busPt(s, 7.5 - sp * 2.2, 2.4 + st * 1.2, -3 + sp * 2)), [a.x, a.y + .5, a.z + 4], 46, -st * 7 * D2R);
      const tip = -HINGE + 30 * Math.cos(thN(t) * D2R), ty = 30 * Math.sin(thN(t) * D2R);
      return mixCam(c, C([5.5, ty + 2.6, tip + 6], [0, ty, tip - 2], 50), gp); } },
  // 15 And the bus flew: profile, slow, the towers and the city lights behind
  { t0: 45.8, mundo: (t) => 45.8 + (t - 45.8) * 1.0, cam: (t, u) => C([lerp(26, 24, u), lerp(2.2, 3.0, u), lerp(-4, 2, u)], [0, 3.2, lerp(-2, 3, u)], 40) },
  // 16 It dropped about three feet... bounced to a stop. Still on its wheels.
  { t0: 47.13, mundo: (t) => t, cam: (t, u, s) => { const a = ez(k(t, 51.6, 53.6)); return mixCam(C([2.6, 2.4, 24], [0, 2.6, s.pos.z - 1], 48), C([9.5, 5.2, 27.5], [0, 2.4, s.pos.z], 42), a); } },
  // 17 Ten people went to hospital. The conductor broke his leg. Nobody died.
  { t0: 53.81, mundo: () => 53.81, cam: (t, u, s) => { const r = busPt(s, -.6, .4, -4.6), a = ez(k(t, 55.4, 56.2)); return mixCam(C([4.5, 2.6, r.z - 7.5], [0, 2.6, s.pos.z], 44), C([-1.6 + u, r.y + 1.3, r.z - 3.6], [r.x, r.y + .6, r.z], 40), a); } },
  // 18 His reward? A day off work. And ten pounds.
  { t0: 58.4, mundo: () => 53.81, demo: "hoje", cam: (t, u) => C([lerp(3.2, 2.6, u), 1.6, 21.5 - u * .5], [-1.4, 1.35, 18.0], 40) },
  // 19 Five for him. Five for his wife.
  { t0: 61.77, mundo: () => 53.81, demo: "hoje", cam: (t, u) => C([lerp(2.2, 1.9, u), 1.55, 21.0], [-1.2, 1.3, 18.2], 38) },
  // 20 So be honest. Would you have floored it, or hit the brakes? Hero wide, the bridge at night
  { t0: 64.19, mundo: () => 53.81, cam: (t, u) => C([lerp(58, 66, u), lerp(16, 22, u), lerp(64, 76, u)], [0, 16, 4], 46) },
];
const CUTS = SH.map((s) => s.t0).slice(1);

// captions: 2-3 word phrases, yellow on the words that matter
type Wd = { w: string; s: number; e: number };
const PHR: { txt: string; s: number; e: number }[] = [];
{ let cur: { txt: string; s: number; e: number; n: number } | null = null;
  for (const w of words as Wd[]) {
    if (cur && (cur.n >= 3 || cur.txt.length + w.w.length > 15 || /[.,!?]$/.test(cur.txt) || w.s - cur.e > .3)) { PHR.push(cur); cur = null; }
    if (!cur) cur = { txt: w.w, s: w.s, e: w.e, n: 1 }; else { cur.txt += " " + w.w; cur.e = w.e; cur.n++; }
  }
  if (cur) PHR.push(cur); }
const KEYW = /floored|purpose|1952|nobody|split|rise|foot down|Faster|Steeper|flew|three feet|wheels|Nobody died|ten pounds|wife|brakes/i;

const notaTex = () => ctex("pt_nota", 256, 128, (g) => {
  g.fillStyle = "#e8e2c8"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#7a5a3a"; g.lineWidth = 6; g.strokeRect(8, 8, 240, 112);
  g.fillStyle = "#4a3a2a"; g.font = "900 54px Montserrat, sans-serif"; g.textBaseline = "middle"; g.fillText("£5", 26, 66);
  g.beginPath(); g.arc(190, 64, 28, 0, 7); g.strokeStyle = "#7a5a3a"; g.lineWidth = 4; g.stroke();
});

const Mundo: React.FC = () => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  const frame = useCurrentFrame();
  const t = frame / PONTE_FPS;
  const set = useMemo(() => ponte.build({}), []);
  const P = set.props!;
  const cast = useMemo(() => {
    const g = new THREE.Group(); scene.add(g);
    const mk = () => new Cartao(g);
    const notas = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.34, .17), new THREE.MeshBasicMaterial({ map: notaTex(), side: THREE.DoubleSide })); m.layers.set(NOINK); m.visible = false; scene.add(m); return m; });
    const faisca = Array.from({ length: 40 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ color: "#ffd27a", blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.layers.set(NOINK); s.visible = false; scene.add(s); return s; });
    const fumo = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ color: "#8a86a0", transparent: true, depthWrite: false, fog: false })); s.layers.set(NOINK); s.visible = false; scene.add(s); return s; });
    return { g, gunter: mk(), condutor: mk(), vigia: mk(), esposa: mk(), chefe: mk(), notas, faisca, fumo };
  }, [scene]);
  const L = useMemo(() => aplicarPreset("night"), []);
  const look = useMemo(() => aplicarCine("rua-casas", "night"), []);
  const fx = useMemo(() => {
    const ink = new InkPass(scene, camera);
    const grade = new GradeEffect(GRADES.night, GRADE_STRENGTH.night);
    const composer = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    composer.addPass(new RenderPass(scene, camera));
    const ssao = passesDeOclusao(composer, scene, camera);
    composer.addPass(ink);
    const bloom = passeDeBloom(composer, camera);
    composer.addPass(new EffectPass(camera, new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade));
    composer.setSize(W, H);
    return { composer, grade, ssao, bloom };
  }, [scene, camera, gl]);
  useEffect(() => () => fx.composer.dispose(), [fx]);
  gradeUse(fx.grade, "ponte|night", look?.grade ?? GRADES.night);
  aplicarAcabamento(fx.ssao, fx.bloom, look?.acabamento);
  noInkFallback(set.root);

  // ---------------- which shot, the world clock
  let i = 0; while (i + 1 < SH.length && t >= SH[i + 1].t0) i++;
  const sh = SH[i], t1 = i + 1 < SH.length ? SH[i + 1].t0 : PONTE_S, u = cl((t - sh.t0) / (t1 - sh.t0));
  const tw = sh.mundo(t);
  // bridge leaves
  let aN = thN(tw), aS = thS(tw);
  const navio = P.navio as THREE.Group; navio.visible = false;
  if (sh.demo === "navio") { const q = ez(k(t, 11.1, 12.4)) * (1 - ez(k(t, 13.9, 14.6))); aN = aS = 78 * q; navio.visible = true; navio.position.x = lerp(-80, 30, k(t, 11.05, 14.62)); }
  if (sh.demo === "vigia" || sh.demo === "vazio" || sh.demo === "hoje") { aN = aS = 0; }
  (P.north as THREE.Group).rotation.x = -aN * D2R;
  (P.south as THREE.Group).rotation.x = aS * D2R;
  // the bus
  const bs = busAt(tw);
  const bus = P.bus as THREE.Group;
  bus.visible = !(sh.demo === "navio" || sh.demo === "vigia" || sh.demo === "vazio" || sh.demo === "hoje");
  bus.position.copy(bs.pos); bus.rotation.set(bs.pitch, 0, 0);
  // the watchman's bell, gates and signal
  const vig = sh.demo === "vigia";
  const sino = P.sino as THREE.Group; sino.rotation.z = vig && t > 15.4 && t < 17.2 ? Math.sin((t - 15.4) * 14) * .5 * (1 - k(t, 16.6, 17.2)) : 0;
  const fecha = vig ? ez(k(t, 16.6, 17.8)) : 0;
  (P.gateL as THREE.Group).rotation.y = -fecha * Math.PI / 2; (P.gateR as THREE.Group).rotation.y = fecha * Math.PI / 2;
  const red = vig && t > 18.4;
  ((P.verm as unknown) as THREE.MeshBasicMaterial).color.set(red ? "#ff3a2a" : "#3a0a0a").multiplyScalar(red ? 2.4 : 1);
  ((P.verd as unknown) as THREE.MeshBasicMaterial).color.set(red ? "#0a3a1a" : "#3aff8a").multiplyScalar(red ? 1 : 2.0);
  (((P.haloVerm as unknown) as THREE.Sprite).material as THREE.SpriteMaterial).opacity = red ? .9 : 0;
  (((P.haloVerd as unknown) as THREE.Sprite).material as THREE.SpriteMaterial).opacity = red ? 0 : .7;
  // river drift
  const rio = set.root.userData.rio as THREE.Texture; if (rio) rio.offset.set(t * .004, t * .01);

  // ---------------- camera
  const cm = sh.cam(t, u, bs);
  let shk = 0; for (const [a, s] of [[5.75, .05], [7.4, .02], [39.1, .06], [45.85, .03], [47.13, .09], [43.0, .025], [43.7, .025]] as const) shk += hit(t, a, s, 7);
  camera.position.set(cm.p[0] + Math.sin(t * 61) * shk, cm.p[1] + Math.cos(t * 73) * shk, cm.p[2]);
  camera.up.set(0, 1, 0); camera.lookAt(cm.l[0], cm.l[1], cm.l[2]); camera.rotateZ(cm.roll ?? 0);
  camera.fov = cm.fov ?? 40; camera.near = .05; camera.far = 2400; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  scene.background = new THREE.Color("#1d2156");
  const hz = set.atmo?.haze; scene.fog = hz ? new THREE.Fog(new THREE.Color(hz.color), hz.near, hz.far) : null;
  const { lit } = set.atmo?.animate(t, [], "night") ?? { lit: 1 };

  // ---------------- the cast
  const tanMeia = Math.tan((camera.fov * D2R) / 2);
  const ator = (c: Cartao, Pp: Personagem, pose: Pose, pos: THREE.Vector3 | null) => {
    c.mesh.visible = c.sombra.visible = c.duble.visible = !!pos;
    if (!pos) return;
    const esc = proporcoesDe(Pp).escala, olhos = pos.clone(); olhos.y += 1.4 * esc;
    const d = Math.max(.2, olhos.sub(camera.position).dot(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 2).negate()));
    c.desenhar(Pp, pose, 1, [0, 0], nivelPara(((W_METROS * esc) / (2 * d * tanMeia)) * H));
    c.colocar([pos.x, pos.y, pos.z], camera.position, esc);
  };
  // Gunter in the cab (sitting), only while the bus is on screen in the real night or the hook
  const cabOn = bus.visible && sh.demo !== "hoje" && i <= 16;
  const humor = i <= 0 ? "susto" : i === 1 ? "apavorado" : i === 2 ? "determinado" : i === 12 ? (t < 37.9 ? "preocupado" : "determinado") : i >= 13 && i <= 15 ? "determinado" : i === 16 ? (t < 52.4 ? "choque" : "alegre") : "calmo";
  ator(cast.gunter, GUNTER, { vista: "tres_quartos", lado: -1, rosto: humor as Pose["rosto"], senta: 1, fx: i === 1 || i === 12 ? { gota: 1 } : undefined, gestos: i === 2 || i === 13 ? [{ nome: "punhos", k: 1 }] : undefined },
    cabOn ? busPt(bs, .7, .95, 3.4) : sh.demo === "hoje" ? null : null);
  // the conductor on the rear platform; after the landing, sitting on the road holding his leg
  if (i >= 8 && i <= 16 && bus.visible) ator(cast.condutor, CONDUTOR, { vista: "tres_quartos", lado: 1, rosto: i >= 15 ? "susto" : i >= 10 ? "preocupado" : "calmo", gestos: [{ nome: "segura", k: 1 }] }, busPt(bs, -.9, .5, -4.35));
  else if (i === 17) ator(cast.condutor, CONDUTOR, { vista: "frente", rosto: "esforco", senta: 1, gestos: [{ nome: "mao_baixa", k: 1 }], fx: { gota: 1 } }, busPt(bs, -.9, .02 - bs.pos.y + bs.pos.y, -5.8));
  else ator(cast.condutor, CONDUTOR, {}, null);
  // the watchman: rings the bell, closes the gates; gone in "nobody rang the bell"
  { const zb = -HINGE - 5.8 - 8;
    if (vig) ator(cast.vigia, VIGIA, { vista: "tres_quartos", lado: 1, rosto: "firme", gestos: t > 15.3 && t < 17.2 ? [{ nome: "ergue", k: 1 }] : t > 18.1 ? [{ nome: "aponta", k: 1 }] : [] }, new THREE.Vector3(5.6, .2, zb + 1.9));
    else ator(cast.vigia, VIGIA, {}, null); }
  // the reward: the boss hands him the notes; then five for him, five for his wife
  const hoje = sh.demo === "hoje";
  ator(cast.gunter.constructor === Cartao && hoje ? cast.chefe : cast.chefe, CHEFE, { vista: "tres_quartos", lado: 1, rosto: "simpatico", gestos: t < 61.5 ? [{ nome: "oferece", k: 1 }] : [] }, hoje && i === 18 ? new THREE.Vector3(-2.3, .2, 17.7) : null);
  ator(cast.esposa, ESPOSA, { vista: "tres_quartos", lado: 1, rosto: "alegre", gestos: t > 62.9 ? [{ nome: "estende", k: 1 }] : [] }, hoje && i === 19 ? new THREE.Vector3(-2.2, .2, 17.6) : null);
  if (hoje) ator(cast.gunter, GUNTER, { vista: "tres_quartos", lado: -1, rosto: t > 60.6 ? "euforico" : "surpreso", gestos: [{ nome: i === 19 ? "oferece" : "estende", k: 1 }] }, new THREE.Vector3(-.4, .2, 18.6));
  // the notes
  cast.notas.forEach((n, j) => {
    n.visible = hoje && (i === 18 ? t > 60.6 : true);
    if (!n.visible) return;
    const x = i === 18 ? -1.35 : j === 0 ? -.55 : lerp(-.9, -1.75, ez(k(t, 62.8, 63.6)));
    n.position.set(x + j * .06, 1.05 + j * .02, 18.3 - j * .05); n.lookAt(camera.position); n.rotateZ(.2 - j * .4);
  });
  // sparks on the landing, exhaust when he floors it
  cast.faisca.forEach((s, j) => {
    const a = t - 47.13 - (j % 4) * .05; s.visible = i === 16 && a > 0 && a < .8;
    if (!s.visible) return;
    const an = (j / 40) * Math.PI * 2, v = 3 + (j % 7);
    const base = busPt(bs, (j % 2 ? 1 : -1) * 1.2, .1, 2.6);
    s.position.set(base.x + Math.cos(an) * v * a * .5, base.y + Math.abs(Math.sin(an)) * v * a * .6 - 4.9 * a * a, base.z + Math.sin(an) * v * a * .4);
    s.scale.setScalar(.12 * (1 - a));
  });
  cast.fumo.forEach((s, j) => {
    const on = (i === 2 || i === 13 || i === 0) && bus.visible;
    const a = ((t * 1.6 + j / 14) % 1); s.visible = on;
    if (!on) return;
    const ex = busPt(bs, -.9, .4, -4.3);
    s.position.set(ex.x - a * .6, ex.y + a * 1.2, ex.z - a * 2.2); s.scale.setScalar(.4 + a * 1.4);
    (s.material as THREE.SpriteMaterial).opacity = (1 - a) * .55;
  });

  useEffect(() => {
    const espera = delayRender(`quadro ${frame}`);
    fx.composer.render();
    continueRender(espera);
  });
  void lit;
  const key: [number, number, number] = [-.4, .7, -.6];
  return (
    <>
      <primitive object={set.root} />
      <directionalLight castShadow color={L.sunCol} intensity={L.sunI * 1.1} position={[camera.position.x + key[0] * 40, camera.position.y + key[1] * 40, camera.position.z + key[2] * 40]}
        target-position={[camera.position.x, camera.position.y - 2, camera.position.z]}
        shadow-bias={L.bias} shadow-normalBias={L.normalBias} shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={140} />
      <hemisphereLight args={[L.sky, L.ground, L.hemiI * 1.15]} />
    </>
  );
};

const Legenda: React.FC = () => {
  const t = useCurrentFrame() / PONTE_FPS;
  let c: { txt: string; s: number; e: number } | null = null;
  for (let j = 0; j < PHR.length; j++) { const p = PHR[j], n = PHR[j + 1], e = n && n.s - p.e < .35 ? n.s : p.e + .2; if (t >= p.s - .02 && t < e) c = p; }
  const lbl = (txt: string, a: number, b: number) => { const s = pop(t, a, .25) * (1 - k(t, b - .12, b)); return s > 0 ? (
    <div style={{ position: "absolute", left: "50%", top: "14%", transform: `translate(-50%,-50%) scale(${s}) rotate(-3deg)`, background: "#fff", color: "#d62828", fontFamily: "Mont", fontWeight: 900, fontSize: 96, padding: "10px 34px", borderRadius: 14, boxShadow: "0 8px 0 #1c1c1c", border: "6px solid #1c1c1c", whiteSpace: "nowrap" }}>{txt}</div>) : null; };
  return (
    <AbsoluteFill>
      <style>{`@font-face{font-family:Mont;src:url(${staticFile("Montserrat.ttf")});font-weight:100 900;}`}</style>
      {lbl("LONDON, 1952", 8.5, 11.0)}{lbl("£10", 60.7, 61.7)}
      {c ? <div style={{ position: "absolute", left: "50%", top: "70%", transform: `translate(-50%,-50%) scale(${.88 + .12 * pop(t, c.s - .02, .14)})`, fontFamily: "Mont", fontWeight: 900, fontSize: 84,
        color: KEYW.test(c.txt) ? "#ffd91a" : "#fff", WebkitTextStroke: "13px #15100c", paintOrder: "stroke fill", whiteSpace: "nowrap", textShadow: "0 6px 0 rgba(0,0,0,.35)" }}>{c.txt}</div> : null}
    </AbsoluteFill>
  );
};

export const Ponte: React.FC = () => {
  const [pronto, setPronto] = useState(false);
  const [espera] = useState(() => delayRender("carregando"));
  useEffect(() => {
    Promise.all([carregarReceitas(staticFile), document.fonts.load("900 40px Mont").catch(() => null)])
      .then(() => { setPronto(true); continueRender(espera); })
      .catch((e) => cancelRender(e instanceof Error ? e : new Error(String(e))));
  }, [espera]);
  void CUTS;
  return (
    <AbsoluteFill style={{ backgroundColor: "#101018" }}>
      <ThreeCanvas width={W} height={H} shadows camera={{ fov: 40, near: .05, far: 2400 }}>
        {pronto ? <Mundo /> : null}
      </ThreeCanvas>
      <Legenda />
    </AbsoluteFill>
  );
};
