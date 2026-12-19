// Tower Bridge, London, a December night in 1952: the two Gothic towers, the high walkways, the suspension chains,
// the two bascules that lift (each its own pivot group), the river far below, both banks lit, the watchman's bell,
// the gates and the traffic light, a tall ship for the "let ships through" beat, and the number 78 double-decker.
// Built in metres: road along z (north = -z, south = +z), bridge centre at z = 0, road surface y = 0, river y = -9.
import * as THREE from "three";
import { Batch, V, lam } from "../engine/build";
import { ctex, rng } from "../engine/paint";
import { NOINK } from "../engine/post/ink";
import { BuiltSet, SetModule } from "./types";
import { box } from "./room";
import { AtmoBuilder } from "./atmosphere";
import * as C from "./cidade";

const PI = Math.PI;
const M4 = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s: [number, number, number] = [1, 1, 1]) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(...s));
const col = (c: string) => lam("pt" + c, () => ({ color: c }));
export const HINGE = 30.5, RIVER = -9;

// ------------------------------------------------------------------ textures
const pedraTex = () => ctex("pt_pedra", 512, 512, (g, r) => {
  g.fillStyle = "#d9cdb4"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 512; x += 64) {
    const t = ["#d9cdb4", "#cfc2a6", "#e2d7bf", "#c9bb9d", "#d4c7ab"][Math.floor(r() * 5)];
    g.fillStyle = t; g.fillRect(x + 2, y + 2, 60, 28);
    for (let k = 0; k < 6; k++) { g.fillStyle = r() < .5 ? "rgba(255,248,230,.25)" : "rgba(90,70,60,.12)"; g.fillRect(x + 4 + r() * 50, y + 4 + r() * 20, 4 + r() * 12, 2); }
  }
  g.strokeStyle = "rgba(80,60,70,.55)"; g.lineWidth = 3;
  for (let y = 0; y <= 512; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let y = 0; y < 512; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); }
});
const asfaltoTex = () => ctex("pt_asf", 512, 512, (g, r) => {
  g.fillStyle = "#4a4658"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() < .5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.12)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let i = 0; i < 18; i++) { g.strokeStyle = "rgba(30,28,40,.35)"; g.lineWidth = 2; g.beginPath(); const x = r() * 512; g.moveTo(x, 0); for (let y = 0; y < 512; y += 40) g.lineTo(x + (r() - .5) * 20, y); g.stroke(); }
});
const lajeTex = () => ctex("pt_laje", 256, 256, (g, r) => {
  g.fillStyle = "#a9a3a8"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { g.fillStyle = ["#a9a3a8", "#b3adb0", "#9f99a0"][Math.floor(r() * 3)]; g.fillRect(x + 2, y + 2, 60, 60); }
});
const treliTex = () => ctex("pt_treli", 256, 128, (g) => {
  g.clearRect(0, 0, 256, 128); g.strokeStyle = "#4f86c6"; g.lineWidth = 12;
  g.strokeRect(6, 6, 244, 116);
  for (let x = 0; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x + 64, 122); g.moveTo(x + 64, 6); g.lineTo(x, 122); g.stroke(); }
  g.strokeStyle = "#f3f1ea"; g.lineWidth = 4; g.strokeRect(10, 10, 236, 108);
});
const janelaGotica = () => ctex("pt_jan", 128, 256, (g) => {
  g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, 128, 256);
  g.fillStyle = "#ffcf7a"; g.beginPath(); g.moveTo(24, 250); g.lineTo(24, 90); g.quadraticCurveTo(64, 10, 104, 90); g.lineTo(104, 250); g.closePath(); g.fill();
  g.strokeStyle = "#5a4436"; g.lineWidth = 8; g.stroke(); g.beginPath(); g.moveTo(64, 40); g.lineTo(64, 250); g.moveTo(24, 150); g.lineTo(104, 150); g.stroke();
});
const ceuTex = () => ctex("pt_ceu", 1024, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, "#0c1030"); gr.addColorStop(.45, "#1d2156"); gr.addColorStop(.72, "#3a2f6e"); gr.addColorStop(.86, "#6a4a84"); gr.addColorStop(1, "#b0708a");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 700; i++) { const y = r() * 600; g.fillStyle = `rgba(255,250,230,${.3 + r() * .6})`; g.fillRect(r() * 1024, y, r() < .1 ? 3 : 2, r() < .1 ? 3 : 2); }
  for (let i = 0; i < 1800; i++) { const y = 380 + r() * 560, x = r() * 1024, w = 20 + r() * 90; g.strokeStyle = r() < .5 ? "rgba(160,130,200,.12)" : "rgba(20,16,50,.14)"; g.lineWidth = 1.6; g.beginPath(); for (const o of [-1024, 0, 1024]) { g.moveTo(x + o, y); g.lineTo(x + o + w, y); } g.stroke(); }
});
const rioTex = () => ctex("pt_rio", 512, 512, (g, r) => {
  g.fillStyle = "#1c2350"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const y = r() * 512, x = r() * 512, w = 10 + r() * 60; g.strokeStyle = r() < .6 ? "rgba(120,140,220,.22)" : "rgba(10,10,30,.3)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 3, x + w, y); g.stroke(); }
});
const reflexoTex = () => ctex("pt_refl", 64, 256, (g) => {
  for (let y = 0; y < 256; y += 6) { const a = 1 - y / 256; g.fillStyle = `rgba(255,210,140,${a * .8})`; g.fillRect(20 + Math.sin(y * .3) * 10, y, 24 - y / 20, 3); }
});

// ------------------------------------------------------------------ the bus (RT double-decker, route 78)
const busLado = (ld: number) => ctex("pt_buslado" + ld, 1024, 512, (g, r) => {
  // windows of both decks with warm light and passenger heads
  g.clearRect(0, 0, 1024, 512);
  const fila = (y: number, h: number, n: number, x0: number, x1: number) => {
    const w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * w;
      const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "#ffe6a8"); gr.addColorStop(1, "#f0a860");
      g.fillStyle = gr; g.fillRect(x + 6, y, w - 12, h);
      if (r() < .62) {   // a passenger: round white head, coat shoulders
        const cx = x + w / 2 + (r() - .5) * 20, cy = y + h * .62;
        g.fillStyle = ["#3a3f6e", "#6a3a4a", "#3a5a4a", "#5a4a3a"][Math.floor(r() * 4)]; g.beginPath(); g.ellipse(cx, cy + 40, 34, 30, 0, PI, 0); g.fill();
        g.fillStyle = "#fbf6ee"; g.strokeStyle = "#2a1e2e"; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, 24, 0, 7); g.fill(); g.stroke();
        if (r() < .5) { g.fillStyle = ["#2a2030", "#6a4022", "#8a8a8a"][Math.floor(r() * 3)]; g.beginPath(); g.ellipse(cx, cy - 14, 26, 12, 0, PI, 0); g.fill(); }
        g.fillStyle = "#2a1e2e"; g.fillRect(cx - 9, cy - 3, 5, 5); g.fillRect(cx + 5, cy - 3, 5, 5);
      }
      g.strokeStyle = "#3a1214"; g.lineWidth = 10; g.strokeRect(x + 6, y, w - 12, h);
    }
  };
  fila(40, 150, 6, 40, 1000); fila(300, 150, 6, ld ? 40 : 150, ld ? 880 : 1000);
});
const destinoTex = () => ctex("pt_destino", 512, 128, (g) => {
  g.fillStyle = "#141218"; g.fillRect(0, 0, 512, 128);
  g.fillStyle = "#fff6e0"; g.font = "900 84px Montserrat, sans-serif"; g.textBaseline = "middle"; g.fillText("78", 20, 66);
  g.font = "800 54px Montserrat, sans-serif"; g.fillText("DULWICH", 160, 68);
});
const ladoNumTex = () => ctex("pt_lt", 512, 128, (g) => {
  g.clearRect(0, 0, 512, 128); g.fillStyle = "#f2d27a"; g.font = "900 64px Montserrat, sans-serif"; g.textBaseline = "middle"; g.fillText("LONDON TRANSPORT", 10, 64);
});

/** the bus: group origin on the road under the middle of the body, facing +z (front at z = +4.1) */
export const onibus = () => {
  const g = new THREE.Group(), b = new Batch();
  const VERM = lam("pt_bus_verm", () => ({ color: "#c8231c" })), CREME = col("#efe2bf"), PRETO = col("#1b1820"), CROMO = col("#d8dbe0");
  const L = 8.2, W = 2.5;
  // lower deck, cream band, upper deck, roof
  const corpo = (y0: number, y1: number, m: THREE.Material, enc = 0) => {
    const s = new THREE.Shape(); const r = .35, hw = W / 2 - enc, h = y1 - y0;
    s.moveTo(-hw + r, 0); s.lineTo(hw - r, 0); s.quadraticCurveTo(hw, 0, hw, r); s.lineTo(hw, h - r); s.quadraticCurveTo(hw, h, hw - r, h); s.lineTo(-hw + r, h); s.quadraticCurveTo(-hw, h, -hw, h - r); s.lineTo(-hw, r); s.quadraticCurveTo(-hw, 0, -hw + r, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: L - .4, bevelEnabled: true, bevelSize: .2, bevelThickness: .2, bevelSegments: 4, curveSegments: 8 });
    geo.translate(0, y0, -(L - .4) / 2); b.add(geo, m);
  };
  const corpoC = (y0: number, y1: number, m: THREE.Material, z0: number, z1: number) => {
    const s = new THREE.Shape(); const r = .35, hw = W / 2, h = y1 - y0;
    s.moveTo(-hw + r, 0); s.lineTo(hw - r, 0); s.quadraticCurveTo(hw, 0, hw, r); s.lineTo(hw, h - r); s.quadraticCurveTo(hw, h, hw - r, h); s.lineTo(-hw + r, h); s.quadraticCurveTo(-hw, h, -hw, h - r); s.lineTo(-hw, r); s.quadraticCurveTo(-hw, 0, -hw + r, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - .4, bevelEnabled: true, bevelSize: .2, bevelThickness: .2, bevelSegments: 4, curveSegments: 8 });
    geo.translate(0, y0, z0 + .2); b.add(geo, m);
  };
  corpoC(.55, 2.35, VERM, -4.1, 2.95); corpo(2.35, 2.62, CREME); corpo(2.62, 4.15, VERM, .03);
  // the nose: bonnet on the left, the open half-cab on the right (Gunter sits in it, seen through the front and side)
  box(b, "#c8231c", [-1.25, .55, 2.9], [.12, 1.95, 4.12]); box(b, "#a81c16", [-1.27, 1.95, 2.9], [.14, 2.02, 4.14]);
  box(b, "#c8231c", [.12, .55, 2.9], [1.25, 1.22, 4.12]);
  box(b, "#c8231c", [.12, 2.08, 2.9], [1.25, 2.35, 4.12]);
  box(b, "#8a1612", [.12, 1.22, 2.92], [1.25, 2.08, 2.98]);
  for (const x of [.12, 1.19]) box(b, "#c8231c", [x, 1.22, 4.02], [x + .06, 2.08, 4.12]);
  box(b, "#2a1e24", [.3, 1.22, 3.1], [1.1, 1.55, 3.6]);
  // roof dome
  { const geo = new THREE.CylinderGeometry(1.15, 1.15, L - .3, 24, 1, false, -PI / 2, PI); geo.rotateX(PI / 2); geo.scale(1.05, .28, 1); geo.translate(0, 4.15, 0); b.add(geo, VERM); }
  // wheels (front single, rear dual) with red hubs
  for (const z of [2.6, -2.2]) for (const s of [-1, 1]) {
    const tg = new THREE.CylinderGeometry(.52, .52, z < 0 ? .55 : .32, 28); tg.rotateZ(PI / 2); b.add(tg, PRETO, M4(s * (W / 2 - .05), .52, z));
    const hg = new THREE.CylinderGeometry(.26, .26, .05, 20); hg.rotateZ(PI / 2); b.add(hg, VERM, M4(s * (W / 2 + .2), .52, z));
    b.add(new THREE.CylinderGeometry(.08, .08, .06, 10).rotateZ(PI / 2), CROMO, M4(s * (W / 2 + .23), .52, z));
  }
  // mudguards
  for (const z of [2.6, -2.2]) for (const s of [-1, 1]) { const mg = new THREE.TorusGeometry(.62, .07, 8, 20, PI); mg.rotateY(PI / 2); b.add(mg, PRETO, M4(s * (W / 2 + .06), .52, z)); }
  // front: radiator, bumper, headlamps, half-cab window frame
  box(b, "#1b1820", [-1.15, .35, 4.02], [1.15, .55, 4.25]);
  box(b, "#d8dbe0", [-.75, .7, 4.05], [.15, 1.75, 4.2]);
  for (let i = 0; i < 9; i++) box(b, "#2a2630", [-.7 + i * .095, .78, 4.19], [-.66 + i * .095, 1.68, 4.22]);
  for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(.16, .16, .14, 20).rotateX(PI / 2), CROMO, M4(s * .85, 1.05, 4.18)); }
  // rear open platform pole
  b.add(new THREE.CylinderGeometry(.04, .04, 1.8, 10), CROMO, M4(-1.05, 1.45, -3.95));
  b.build(g);
  // glowing parts (no ink): headlamps, windows, destination blind, cab
  const brilho = (m: THREE.Material, geo: THREE.BufferGeometry, p: [number, number, number], ry = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(...p); me.rotation.y = ry; me.layers.set(NOINK); g.add(me); return me; };
  const farol = new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff1c8").multiplyScalar(2.2) });
  for (const s of [-1, 1]) brilho(farol, new THREE.CircleGeometry(.13, 20), [s * .85, 1.05, 4.26]);
  const lado = (ld: number) => new THREE.MeshBasicMaterial({ map: busLado(ld), transparent: true, alphaTest: .05 });
  // side windows: right side faces +x
  brilho(lado(0), new THREE.PlaneGeometry(L - .6, 3.4), [W / 2 + .21, 2.45, 0], PI / 2);
  brilho(lado(1), new THREE.PlaneGeometry(L - .6, 3.4), [-W / 2 - .21, 2.45, 0], -PI / 2);
  // front upper windows + the cab window (right) with the driver's lit cab
  const vid = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd08a").multiplyScalar(1.1) });
  for (const s of [-1, 1]) brilho(vid, new THREE.PlaneGeometry(.95, .9), [s * .55, 3.35, 4.36]);
  brilho(new THREE.MeshBasicMaterial({ map: destinoTex() }), new THREE.PlaneGeometry(1.7, .42), [0, 2.82, 4.37]);
  const cab = brilho(new THREE.MeshBasicMaterial({ color: "#dfefff", transparent: true, opacity: .06, depthWrite: false }), new THREE.PlaneGeometry(1.0, .8), [.68, 1.65, 4.13]);
  const ltx = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .32), new THREE.MeshBasicMaterial({ map: ladoNumTex(), transparent: true }));
  ltx.position.set(W / 2 + .22, 1.2, -.4); ltx.rotation.y = PI / 2; g.add(ltx);
  // headlight beams (soft additive cones on the road)
  const feixe = new THREE.Mesh(new THREE.ConeGeometry(2.2, 14, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#ffe6b0", transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  void feixe;
  const luz = new THREE.SpotLight("#ffe2b0", 60, 40, .55, .6, 1.5); luz.position.set(0, 1.1, 4.3); luz.target.position.set(0, 0, 14); g.add(luz, luz.target);
  const dentro = new THREE.PointLight("#ffcf88", 6, 6, 2); dentro.position.set(0, 2.6, 0); g.add(dentro);
  const cabL = new THREE.PointLight("#ffd8a0", 1.0, 2.5, 2); cabL.position.set(.7, 2.0, 3.7); g.add(cabL);
  g.userData.cab = cab;
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh && !(o as THREE.Mesh).layers.isEnabled(NOINK)) o.castShadow = true; });
  return g;
};

// ------------------------------------------------------------------ one bascule leaf (pivot at its hinge)
const folha = (dir: 1 | -1) => {
  // dir = +1: north leaf, hinge at z = -HINGE, deck runs toward +z; -1: south leaf
  const piv = new THREE.Group(); piv.position.set(0, 0, -dir * HINGE);
  const b = new Batch(), len = HINGE - .06;
  const ASF = lam("pt_asf", () => { const t = asfaltoTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 8); return { map: t }; });
  const LAJE = lam("pt_laje", () => { const t = lajeTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 14); return { map: t }; });
  const z0 = 0, z1 = dir * len, zmin = Math.min(z0, z1), zmax = Math.max(z0, z1);
  box(b, "#3a3550", [-6.8, -1.3, zmin], [6.8, -.06, zmax]);                       // the leaf's body
  b.add(new THREE.BoxGeometry(9, .06, len).translate(0, -.03, (z0 + z1) / 2), ASF);  // road
  for (const s of [-1, 1]) {
    b.add(new THREE.BoxGeometry(2.1, .22, len).translate(s * 5.6, .08, (z0 + z1) / 2), LAJE);        // pavements
    box(b, "#e9e6dc", [s * 4.5 - .08, 0, zmin], [s * 4.5 + .08, .2, zmax]);                           // kerb
    // the girder parapet: blue painted plate with white rivet strip and a top rail
    box(b, "#3f74b8", [s * 6.75 - .12, -1.3, zmin], [s * 6.75 + .12, 1.15, zmax]);
    box(b, "#f3f1ea", [s * 6.75 - .16, 1.1, zmin], [s * 6.75 + .16, 1.22, zmax]);
    for (let z = zmin + 1; z < zmax; z += 2) box(b, "#2f5c98", [s * 6.75 - .16, -1.2, z - .08], [s * 6.75 + .16, 1.1, z + .08]);
  }
  // white centre line dashes
  for (let z = zmin + 1; z < zmax - 1; z += 4) box(b, "#f2efe6", [-.08, 0, z], [.08, .012, z + 2]);
  // underside girders (seen when the leaf is up)
  for (let x = -6; x <= 6; x += 2) box(b, "#2a4f86", [x - .15, -2.4, zmin], [x + .15, -1.3, zmax]);
  // the counterweight end behind the hinge (inside the tower pier)
  box(b, "#2a2840", [-6.5, -6, -dir * 6 - 0.0 + (dir > 0 ? 0 : 0)], [6.5, -1.3, 0]);
  b.build(piv);
  piv.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.matrixAutoUpdate = true; } });
  return piv;
};

// ------------------------------------------------------------------ a tower (pier, body, arch, turrets, roofs)
const torre = (b: Batch, c: C.Ctx, zc: number) => {
  const PEDRA = lam("pt_pedra", () => { const t = pedraTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 6); return { map: t }; });
  const ESC = col("#3a3550"), TELHA = col("#4a5a7a"), OURO = col("#e8b84a");
  const zw = 5.8;   // half depth along z
  // pier in the river with a granite cutwater
  b.add(new THREE.BoxGeometry(22, -RIVER + 1, zw * 2 + 6).translate(0, RIVER / 2 - .5, zc), col("#8a8494"));
  b.add(new THREE.CylinderGeometry(11, 11, -RIVER + 1, 6, 1, false, 0, PI).translate(0, RIVER / 2 - .5, 0).rotateY(PI / 2).translate(-11, 0, zc), col("#8a8494"));
  b.add(new THREE.CylinderGeometry(11, 11, -RIVER + 1, 6, 1, false, 0, PI).translate(0, RIVER / 2 - .5, 0).rotateY(-PI / 2).translate(11, 0, zc), col("#8a8494"));
  // the two legs either side of the road arch, joined above it
  for (const s of [-1, 1]) {
    b.add(new THREE.BoxGeometry(5.8, 45, zw * 2).translate(s * 9.6, 22.5, zc), PEDRA);
    // corner turrets
    for (const tz of [-1, 1]) {
      const tx = s * 12.3, tzz = zc + tz * (zw - .6);
      b.add(new THREE.CylinderGeometry(1.3, 1.45, 52, 8).translate(tx, 26, tzz), PEDRA);
      b.add(new THREE.ConeGeometry(1.7, 6.5, 8).translate(tx, 55.2, tzz), TELHA);
      b.add(new THREE.CylinderGeometry(.08, .08, 2.2, 6).translate(tx, 59.4, tzz), OURO);
      b.add(new THREE.SphereGeometry(.22, 10, 8).translate(tx, 60.5, tzz), OURO);
    }
  }
  b.add(new THREE.BoxGeometry(25.4, 37, zw * 2).translate(0, 26.5 + 4.5, zc), PEDRA);      // over the arch (y 8 .. 45)
  // pointed road arch frame
  box(b, "#cfc2a6", [-6.8, 7.2, zc - zw - .2], [6.8, 8.2, zc + zw + .2]);
  // central spire roof
  b.add(new THREE.ConeGeometry(8.5, 12, 4).rotateY(PI / 4).translate(0, 51, zc), TELHA);
  b.add(new THREE.CylinderGeometry(.12, .12, 4, 6).translate(0, 58.5, zc), OURO);
  box(b, "#cfc2a6", [-13.6, 44.6, zc - zw - .3], [13.6, 45.6, zc + zw + .3]);
  // string courses
  for (const y of [12, 22, 32]) box(b, "#c9bb9d", [-12.6, y, zc - zw - .15], [12.6, y + .5, zc + zw + .15]);
  // gothic windows (glowing, no ink) on both river faces and the road-facing faces
  const jm = C.brilhoDe(c, "pt_jan", { "*": ["#ffffff", 1.25] }, { map: janelaGotica(), transp: true });
  for (const y of [14, 24, 35]) for (const x of [-9.6, 0, 9.6]) for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2), jm);
    m.position.set(x, y + 1.6, zc + s * (zw + .02)); m.rotation.y = s > 0 ? 0 : PI; m.layers.set(NOINK); c.root.add(m);
  }
  for (const y of [14, 24, 35]) for (const s of [-1, 1]) for (const zz of [-2.5, 2.5]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2), jm);
    m.position.set(s * 12.52, y + 1.6, zc + zz); m.rotation.y = s * PI / 2; m.layers.set(NOINK); c.root.add(m);
  }
};

export const ponte: SetModule = {
  id: "ponte-torre", name: "Tower Bridge, 1952",
  build: () => {
    const root = new THREE.Group(), at = new AtmoBuilder(), c = C.contexto(root, at), b = c.b;
    // sky dome
    { const s = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.MeshBasicMaterial({ map: ceuTex(), side: THREE.BackSide, fog: false }));
      s.layers.set(NOINK); root.add(s);
      const lua = new THREE.Mesh(new THREE.CircleGeometry(22, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff3d6").multiplyScalar(1.6), fog: false }));
      lua.position.set(-260, 260, -620); lua.lookAt(0, 0, 0); lua.layers.set(NOINK); root.add(lua);
      C.halo(c, [-260, 260, -618], 180, "#b8b0ff", { "*": .5 }); }
    // the river
    { const t = rioTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30);
      const rio = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({ map: t, color: "#9aa6e0" }));
      rio.rotation.x = -PI / 2; rio.position.y = RIVER; rio.receiveShadow = true; root.add(rio);
      root.userData.rio = t;
      // light reflections under the lamps and towers
      const rm = new THREE.MeshBasicMaterial({ map: reflexoTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      const r = rng(5);
      for (let i = 0; i < 70; i++) {
        const x = (r() - .5) * 200, z = (r() - .5) * 280;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6 + r() * 2, 10 + r() * 16), rm); m.rotation.x = -PI / 2; m.position.set(x, RIVER + .05, z); m.layers.set(NOINK); root.add(m);
      }
    }
    // towers at z = -(HINGE + 5.8) and +(HINGE + 5.8)
    const TZ = HINGE + 5.8;
    torre(b, c, -TZ); torre(b, c, TZ);
    // the high walkways between the towers (lattice, blue and white)
    { const tm = new THREE.MeshLambertMaterial({ map: treliTex(), transparent: true, alphaTest: .4, side: THREE.DoubleSide });
      tm.map!.wrapS = THREE.RepeatWrapping; tm.map!.repeat.set(10, 1);
      for (const s of [-1, 1]) {
        const x = s * 4.5;
        for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * HINGE, 4.5), tm); m.position.set(x + sx * 1.6, 42, 0); m.rotation.y = PI / 2; m.castShadow = true; root.add(m); }
        box(b, "#3f74b8", [x - 1.7, 39.6, -HINGE], [x + 1.7, 40, HINGE]); box(b, "#3f74b8", [x - 1.7, 44.1, -HINGE], [x + 1.7, 44.5, HINGE]);
      }
    }
    // the side spans: road deck from the towers to the banks, with the suspension chains
    const ASF2 = lam("pt_asf2", () => { const t = asfaltoTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 22); return { map: t }; });
    const LAJE2 = lam("pt_laje2", () => { const t = lajeTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 40); return { map: t }; });
    for (const s of [-1, 1]) {
      const za = s * (TZ + 5.8), zb = s * 140, zmin = Math.min(za, zb), zmax = Math.max(za, zb), L = zmax - zmin, zc = (za + zb) / 2;
      // road under the tower arch too
      b.add(new THREE.BoxGeometry(9, .06, 2 * 5.8 + .2).translate(0, -.03, s * TZ), ASF2);
      for (const p of [-1, 1]) b.add(new THREE.BoxGeometry(2.1, .22, 2 * 5.8 + .2).translate(p * 5.6, .08, s * TZ), LAJE2);
      b.add(new THREE.BoxGeometry(9, .06, L).translate(0, -.03, zc), ASF2);
      box(b, "#3a3550", [-6.8, -1.6, zmin], [6.8, -.06, zmax]);
      for (const p of [-1, 1]) {
        b.add(new THREE.BoxGeometry(2.1, .22, L).translate(p * 5.6, .08, zc), LAJE2);
        box(b, "#e9e6dc", [p * 4.5 - .08, 0, zmin], [p * 4.5 + .08, .2, zmax]);
        box(b, "#3f74b8", [p * 6.75 - .1, -1.6, zmin], [p * 6.75 + .1, 1.1, zmax]);
        box(b, "#f3f1ea", [p * 6.75 - .14, 1.05, zmin], [p * 6.75 + .14, 1.16, zmax]);
        // chain: from the tower top (y 38) sagging to the deck mid-span and up to the shore tower at z = 140
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k <= 40; k++) { const u = k / 40, z = za + (zb - za) * u, y = 38 - 34 * (1 - Math.pow(Math.abs(u - .55) / .55, 2)) + (u > .55 ? (u - .55) * 30 : 0); pts.push(V(p * 6.9, Math.max(1.3, y), z)); }
        const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, .45, 10, false);
        b.add(tube, col("#4f86c6"));
        for (let k = 2; k < 40; k += 2) { const q = pts[k]; if (q.y > 1.6) b.add(new THREE.CylinderGeometry(.06, .06, q.y - 1.1, 6).translate(q.x, (q.y + 1.1) / 2, q.z), col("#f3f1ea")); }
      }
      // shore abutment towers (smaller) at z = ±140
      b.add(new THREE.BoxGeometry(16, 20, 8).translate(0, 4, s * 144), lam("pt_pedra_s", () => { const t = pedraTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 3); return { map: t }; }));
      // river piers under the side spans
      for (const zz of [s * 75, s * 108]) b.add(new THREE.BoxGeometry(14, -RIVER + 1, 4).translate(0, RIVER / 2 - .5, zz), col("#8a8494"));
    }
    // street lamps along the bridge (lit, with pools and halos)
    for (const z of [-130, -110, -90, -70, -50, 50, 70, 90, 110, 130]) for (const s of [-1, 1]) {
      const x = s * 6.2, h = 4.6;
      b.add(new THREE.CylinderGeometry(.07, .12, h, 10).translate(x, h / 2, z), col("#2a3a5e"));
      const glob = new THREE.Mesh(new THREE.SphereGeometry(.26, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe0a8").multiplyScalar(2.6) }));
      glob.position.set(x, h + .2, z); glob.layers.set(NOINK); root.add(glob);
      C.halo(c, [x, h + .2, z], 2.6, "#ffc27a", { "*": .55 });
      C.poca(c, [x * .85, .25, z], 4.2, "#ffc27a", { "*": .28 });
    }
    // both banks: embankment walls and rows of lit buildings (warm windows), the far city fading in the haze
    { const r = rng(9), CORES = ["#4a3f7a", "#5a4a8a", "#6a4a6e", "#3f4a7a", "#7a5a6a", "#55456e"];
      for (const s of [-1, 1]) {
        box(b, "#6a6276", [-400, RIVER, s * 150 - (s > 0 ? 0 : 12)], [400, 1, s * 150 + (s > 0 ? 12 : 0)]);
        for (let row = 0; row < 4; row++) {
          const z0 = s * (166 + row * 26);
          for (let x = -320; x < 320; x += 10 + r() * 14) {
            if (Math.abs(x) < 16 && row < 2) continue;    // the road leaves the bridge here
            const w = 8 + r() * 12, d = 10 + r() * 8, h = 12 + r() * 16 + row * 7;
            C.predio(c, { x0: x, x1: x + w, z0: s > 0 ? z0 : z0 - d, z1: s > 0 ? z0 + d : z0, h, cor: CORES[Math.floor(r() * CORES.length)], estilo: Math.floor(r() * 3) as 0 | 1 | 2,
              acesas: .5 + r() * .25, faces: [s > 0 ? "-z" : "+z"], semente: Math.floor(r() * 999) });
          }
        }
      }
      // the Tower of London's keep on the north bank, floodlit
      box(b, "#d9cdb4", [-80, 1, -200], [-50, 26, -174]);
      for (const [x, z] of [[-80, -200], [-50, -200], [-80, -174], [-50, -174]] as const) { b.add(new THREE.CylinderGeometry(2.2, 2.2, 32, 10).translate(x, 16, z), col("#d9cdb4")); b.add(new THREE.SphereGeometry(2.4, 12, 8, 0, PI * 2, 0, PI / 2).translate(x, 32, z), col("#4a5a7a")); }
    }
    // the watchman's booth, the bell and the gates at the north tower (z = -TZ - 7)
    const zb = -TZ - 8;
    box(b, "#5a3a2e", [6.9, 0, zb - 1.3], [8.6, 2.6, zb + 1.3]);
    box(b, "#3a2a24", [6.7, 2.6, zb - 1.5], [8.8, 2.8, zb + 1.5]);
    C.painel(c, C.brilhoDe(c, "pt_guarita", { "*": ["#ffcf8a", 1.8] }), "x", 6.88, zb - .7, zb + .7, 1.1, 2.0, -1);
    const sino = new THREE.Group(); sino.position.set(6.3, 3.0, zb + 2.2); root.add(sino);
    { const sb = new Batch(); sb.add(new THREE.CylinderGeometry(.05, .05, 3, 8).translate(0, -1.5, 0), col("#2a2a30"));
      sb.add(new THREE.BoxGeometry(.8, .06, .06).translate(.4, 0, 0), col("#2a2a30"));
      const bell = new THREE.LatheGeometry([V(0, 0, 0), V(.12, 0, 0), V(.16, -.1, 0), V(.2, -.32, 0), V(.27, -.42, 0), V(0, -.42, 0)].map((p) => new THREE.Vector2(p.x, p.y)), 24);
      sb.add(bell.translate(.75, -.02, 0), lam("pt_bronze", () => ({ color: "#d29a3a" }))); sb.build(sino); }
    // the iron gates across both pavements (each a pivot that swings shut)
    const portao = (x: number, s: 1 | -1) => {
      const p = new THREE.Group(); p.position.set(x, 0, zb + 3.5); const gb = new Batch();
      for (let i = 0; i <= 8; i++) gb.add(new THREE.CylinderGeometry(.03, .03, 1.6, 6).translate(s * i * .25, .8, 0), col("#22222a"));
      for (const y of [.15, .8, 1.5]) gb.add(new THREE.BoxGeometry(2.05, .06, .06).translate(s * 1.0, y, 0), col("#22222a"));
      for (let i = 0; i <= 8; i++) gb.add(new THREE.ConeGeometry(.06, .18, 6).translate(s * i * .25, 1.68, 0), col("#d2a23a"));
      gb.build(p); root.add(p); return p;
    };
    const gateL = portao(4.6, 1), gateR = portao(-4.6, -1);
    // the traffic signal at the north approach: red and green lenses
    { box(b, "#22222a", [5.0, 0, zb - 4.04], [5.12, 3.2, zb - 3.92]); box(b, "#22222a", [4.85, 2.4, zb - 4.18], [5.27, 3.4, zb - 3.78]); }
    const verm = new THREE.MeshBasicMaterial({ color: "#3a0a0a" }), verd = new THREE.MeshBasicMaterial({ color: "#0a3a1a" });
    for (const [m, y] of [[verm, 3.15], [verd, 2.65]] as const) { const l = new THREE.Mesh(new THREE.CircleGeometry(.14, 20), m); l.position.set(5.06, y, zb - 3.76); l.layers.set(NOINK); root.add(l); }
    const haloVerm = C.halo(c, [5.06, 3.15, zb - 3.7], 1.6, "#ff3a2a", { "*": 0 });
    const haloVerd = C.halo(c, [5.06, 2.65, zb - 3.7], 1.6, "#3aff8a", { "*": .7 });
    // the bascule leaves
    const north = folha(1), south = folha(-1); root.add(north, south);
    // the tall ship (for "to let ships through")
    const navio = new THREE.Group(); { const nb = new Batch();
      const casco = new THREE.Shape(); casco.moveTo(-14, 0); casco.lineTo(14, 0); casco.lineTo(17, 3.5); casco.lineTo(-16, 3.5); casco.closePath();
      nb.add(new THREE.ExtrudeGeometry(casco, { depth: 6, bevelEnabled: false }).translate(0, 0, -3), col("#2a2a3a"));
      box(nb, "#e9e2cc", [-10, 3.5, -2], [8, 6, 2]); box(nb, "#c8231c", [-2, 6, -1], [1.5, 13, 1]); box(nb, "#1b1820", [-2, 12.2, -1.02], [1.5, 13, 1.02]);
      for (const x of [-11, 10]) nb.add(new THREE.CylinderGeometry(.18, .25, 26, 8).translate(x, 16, 0), col("#5a3a2a"));
      nb.build(navio); navio.rotation.y = PI / 2; navio.position.set(-120, RIVER, 0); navio.visible = false; root.add(navio);
      const ll = new THREE.PointLight("#ffd08a", 20, 30, 2); ll.position.set(0, 8, 0); navio.add(ll); }
    // the bus
    const bus = onibus(); root.add(bus);
    C.fecha(c);
    at.haze = { color: "#3a3466", near: 90, far: 620 };
    const atmo = at.build(); root.add(atmo.group);
    const anchors = { "centro": { pos: [0, 0, 0], yaw: 0 } } as BuiltSet["anchors"];
    return { root, anchors, key: [-.4, .7, -.6], outside: "#1d2156", atmo, sombraSegue: true,
      props: { north, south, bus, sino, gateL, gateR, navio, haloVerm: haloVerm as unknown as THREE.Object3D, haloVerd: haloVerd as unknown as THREE.Object3D, verm: verm as unknown as THREE.Object3D, verd: verd as unknown as THREE.Object3D } };
  },
};
