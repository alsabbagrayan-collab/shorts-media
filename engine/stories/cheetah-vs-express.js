import * as THREE from './node_modules/three/build/three.module.js';
import {makeKit} from './kit.js';
// TEMPLATE: every new story starts as a copy of this file (cp template.js main.js). Core engine + set kit + a 9 second demo.
const W=1080,H=1920,PI=Math.PI,QS=new URLSearchParams(location.search),FLAT=!!QS.get('flat');
const words=await (await fetch('words.json')).json();
await document.fonts.load('100px Anton');await document.fonts.load('900 100px Mont');
const clean=w=>w.toLowerCase().replace(/[^a-z0-9']/g,'');
const ph=(s,nth=0)=>{const q=s.split(' ').map(clean);for(let i=0;i<words.length;i++){if(q.every((x,j)=>words[i+j]&&clean(words[i+j].w)===x)){if(nth--===0)return words[i].s;}}throw new Error('phrase '+s);};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=x=>x*x*(3-2*x),k=(t,a,b)=>ez(cl((t-a)/(b-a))),lerp=(a,b,x)=>a+(b-a)*x;
const pop=(t,a,d=.28)=>{const x=cl((t-a)/d);if(x<=0)return 0;const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
const bump=(t,a,b)=>k(t,a,a+(b-a)*.35)*(1-k(t,b-(b-a)*.35,b));

// ---------- renderer
const TWO=!QS.get('one'),HS=+(QS.get('bg')||.55);
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:!QS.get('noaa'),preserveDrawingBuffer:true,alpha:true});
renderer.setSize(W,H,false);renderer.shadowMap.enabled=!TWO;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
// second, cheap renderer for the soft background pass (no MSAA, reduced size, owns the shadows)
const rA=TWO?new THREE.WebGLRenderer({canvas:document.createElement('canvas'),antialias:!!QS.get('bgaa'),preserveDrawingBuffer:true}):renderer;
if(TWO){rA.setSize(Math.round(W*HS),Math.round(H*HS),false);rA.shadowMap.enabled=true;rA.shadowMap.type=THREE.PCFSoftShadowMap;rA.toneMapping=THREE.ACESFilmicToneMapping;rA.toneMappingExposure=1.05;}
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(40,W/H,.1,300);
const hemi=new THREE.HemisphereLight(0xdcecff,0x9a7650,1.15);scene.add(hemi);hemi.layers.enableAll();
const sun=new THREE.DirectionalLight(0xfff1d6,2.3);sun.position.set(-6.5,7.2,7.5);sun.shadow.radius=3;sun.castShadow=true;
sun.shadow.mapSize.set(+(QS.get('sm')||2048),+(QS.get('sm')||2048));Object.assign(sun.shadow.camera,{left:-9,right:9,top:12,bottom:-6,near:1,far:40});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;scene.add(sun,sun.target);sun.layers.enableAll();

// golden-hour rig: warm low key (sun), cool sky fill, warm rim from behind so every character has a bright edge
const rim=new THREE.DirectionalLight(0xffc98a,FLAT?0:2.2);rim.position.set(5,5.5,-8);scene.add(rim);rim.layers.enableAll();
const fill=new THREE.DirectionalLight(0x9fc4ff,FLAT?0:.55);fill.position.set(6,3,6);scene.add(fill);fill.layers.enableAll();
function grad(stops,w=4,h=512){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,h);stops.forEach(([p,col])=>g.addColorStop(p,col));x.fillStyle=g;x.fillRect(0,0,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const SKY={day:FLAT?grad([[0,'#2a82e4'],[.26,'#63b4f5'],[.42,'#bfe2fa'],[.54,'#ffe8c2'],[1,'#ffd9a6']]):grad([[0,'#1d5cc6'],[.28,'#3a84de'],[.46,'#78b4ee'],[.56,'#b9dcf6'],[1,'#e4f0f4']]),dusk:grad([[0,'#141a44'],[.45,'#4a3672'],[.75,'#c8607a'],[1,'#f6a45c']]),space:grad([[0,'#060b24'],[1,'#12305e']])};
const FOG=new THREE.Fog(0xcfe2ee,24,85);
function env(m){scene.background=SKY[m];scene.fog=m==='day'?FOG:null;if(m==='day'){hemi.intensity=.82;hemi.color.set(0xd4e8ff);hemi.groundColor.set(0xc9a066);sun.intensity=3.1;sun.color.set(0xffe2b0);if(!FLAT){sun.position.set(-7.5,5.2,6.5);sun.color.set(0xffd09a);sun.intensity=3.4;hemi.intensity=.7;}}else if(m==='dusk'){hemi.intensity=.5;hemi.color.set(0x8f9bff);sun.intensity=.55;sun.color.set(0xff9a66);}else{hemi.intensity=1.2;hemi.color.set(0xffffff);sun.intensity=2;sun.color.set(0xffffff);}}

// ---------- helpers
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o});
// 3D look (default): characters, animals and props are lit and shaded. ?flat=1 gives the old flat 2D look.
const BM=(c,o={})=>(FLAT||o.side||o.transparent||o.map||o.unlit)?(({unlit,...r})=>new THREE.MeshBasicMaterial({color:c,...r}))(o):new THREE.MeshStandardMaterial({color:c,roughness:.62,metalness:0,...o});
// toon look (Dec 4): characters are flat cartoons, one soft shadow tone, thick outline, in the lit 3D world. ?shaded=1 = old look.
const TOON=!QS.get('shaded'),TGR=(()=>{const t=new THREE.DataTexture(new Uint8Array([150,150,150,255,255,255,255,255]),2,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
const TBM=(c,o={})=>(!TOON||o.side||o.transparent||o.map||o.unlit)?BM(c,o):new THREE.MeshToonMaterial({color:c,gradientMap:TGR});
const G=(P,p=[0,0,0])=>{const g=new THREE.Group();g.position.set(...p);P&&P.add(g);return g;};
const OUTM=BM(0x1a1410,{side:THREE.BackSide}),OD=FLAT?.016:.008;
function add(P,geo,mat,p=[0,0,0],og){const m=new THREE.Mesh(geo,mat);m.position.set(...p);m.castShadow=m.receiveShadow=true;if(og)m.add(new THREE.Mesh(og,OUTM));P&&P.add(m);return m;}
const box=(P,w,h,d,mat,p,ol=1)=>add(P,new THREE.BoxGeometry(w,h,d),mat,p,ol&&new THREE.BoxGeometry(w+2*OD,h+2*OD,d+2*OD));
const cyl=(P,r,h,mat,p,ol=1,rt)=>add(P,new THREE.CylinderGeometry(rt??r,r,h,20),mat,p,ol&&new THREE.CylinderGeometry((rt??r)+OD,r+OD,h+2*OD,20));
const sph=(P,r,mat,p,ol=1)=>add(P,new THREE.SphereGeometry(r,24,18),mat,p,ol&&new THREE.SphereGeometry(r+OD,24,18));
const cap=(P,r,l,mat,p,ol=1)=>add(P,new THREE.CapsuleGeometry(r,l,6,16),mat,p,ol&&new THREE.CapsuleGeometry(r+OD,l,6,16));
function ctex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep);}t.anisotropy=4;return t;}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const glowT=ctex(256,256,(x)=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);});
function glow(P,col,size,p=[0,0,0],top=true){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:col,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:!top,transparent:true,fog:false}));s.scale.setScalar(size);s.position.set(...p);s.renderOrder=20;s.base=size;P.add(s);return s;}
const ADD=(c,o=.6)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false});
function ray(P,a,b,r=.022,col=0xffe27a,o=.85){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),len=A.distanceTo(B);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),ADD(col,o));m.renderOrder=21;m.geometry.translate(0,len/2,0);m.position.copy(A);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());m.o=o;m.set=(p,op=1)=>{m.scale.y=Math.max(p,.0001);m.visible=p>.001;m.material.opacity=o*op;};P.add(m);return m;}
function textPlane(P,txt,hgt,col='#fff',p=[0,0,0],bg){const t=ctex(512,256,(x)=>{if(bg){x.fillStyle=bg;x.fillRect(0,0,512,256);}x.font='190px Anton';x.textAlign='center';x.textBaseline='middle';x.lineWidth=26;x.lineJoin='round';x.strokeStyle='#111';if(!bg)x.strokeText(txt,256,138);x.fillStyle=col;x.fillText(txt,256,138);});const m=new THREE.Mesh(new THREE.PlaneGeometry(hgt*2,hgt),new THREE.MeshBasicMaterial({map:t,transparent:!bg}));m.position.set(...p);P.add(m);return m;}

// ---------- reusable surface textures (use these so no surface is a flat colour)
const speck=(x,w,h,n,cols,r0,r1,a0,a1)=>{for(let i=0;i<n;i++){x.fillStyle=cols[Math.floor(rnd()*cols.length)];x.globalAlpha=a0+rnd()*(a1-a0);x.beginPath();x.ellipse(rnd()*w,rnd()*h,r0+rnd()*(r1-r0),(r0+rnd()*(r1-r0))*.7,rnd()*3,0,7);x.fill();}x.globalAlpha=1;};
const TEX={
  sand:(rep=[7,7])=>ctex(1024,1024,(x,w,h)=>{x.fillStyle='#e6bd78';x.fillRect(0,0,w,h);speck(x,w,h,70,['#f1cf93','#d9a960','#eac587'],60,170,.10,.22);speck(x,w,h,900,['#c79552','#f7ddb0','#b98848'],1.5,5,.25,.6);speck(x,w,h,40,['#a8b55a','#93a548'],18,46,.10,.2);x.strokeStyle='rgba(150,105,60,.18)';x.lineWidth=3;for(let i=0;i<26;i++){const px=rnd()*w,py=rnd()*h;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+30+rnd()*40,py+(rnd()-.5)*14,px+70+rnd()*60,py+(rnd()-.5)*10);x.stroke();}},rep),
  leaves:()=>ctex(512,512,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);speck(x,w,h,260,['#cfe8b0','#9fc878','#e9f7cf'],8,26,.25,.55);speck(x,w,h,160,['#5f8f3c','#7fae4f'],5,16,.2,.45);},[3,2]),
  bark:()=>ctex(256,512,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.fillStyle=`rgba(${rnd()<.5?70:150},${rnd()<.5?45:105},40,${.2+.3*rnd()})`;x.fillRect(rnd()*w,rnd()*h,3+rnd()*7,40+rnd()*140);}},[2,2]),
  wood:()=>ctex(256,256,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(90,55,25,${.12+.2*rnd()})`;x.fillRect(0,rnd()*h,w,1+rnd()*3);}speck(x,w,h,8,['#6b4226'],4,9,.3,.5);},[1,1]),
  rock:()=>ctex(256,256,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);speck(x,w,h,120,['#8f8475','#d9cfbd','#6f665a'],3,14,.2,.5);},[1,1])};
// ---------- stickman
function man(o){const BM=TBM;const g=G(scene),B={},W=BM(0xffffff),K=BM(0x141414),col=BM(o.shirt),OL=FLAT?.05:TOON?.03:.017,LR=FLAT?.03:.04;
  B.body=G(g,[0,.78,0]);
  const bd=add(B.body,new THREE.SphereGeometry(.24,28,20),col,[0,.33,0],new THREE.SphereGeometry(.24+OL,28,20));bd.scale.set(1,1.5,.8);
  const dec=(geo,c,p)=>{const m=add(B.body,geo,BM(c),p);m.castShadow=false;return m;};
  if(o.bib){dec(new THREE.BoxGeometry(.2,.15,.02),0x1b56ad,[0,.36,.185]);dec(new THREE.CircleGeometry(.026,12),0xffd24a,[-.1,.52,.185]);dec(new THREE.CircleGeometry(.026,12),0xffd24a,[.1,.52,.185]);}
  if(o.vest){dec(new THREE.BoxGeometry(.38,.055,.02),0xf2f2f2,[0,.28,.185]);dec(new THREE.BoxGeometry(.33,.055,.02),0xf2f2f2,[0,.46,.175]);}
  const D=!o.plain,dark=c=>new THREE.Color(c).multiplyScalar(.72).getHex(),pantC=o.pants||0x3d4a66,ring=(r,a,b,c)=>{const m=add(B.body,new THREE.SphereGeometry(r,28,10,0,2*PI,PI*a,PI*b),BM(c),[0,.33,0]);m.scale.set(1,1.5,.8);m.castShadow=false;return m;};
  if(D){ring(.2425,.64,.36,pantC);ring(.245,.6,.05,o.belt||0x6b4226);dec(new THREE.BoxGeometry(.06,.05,.02),0xf2c84b,[0,.175,.19]);
    if(!o.bib&&!o.vest){for(const s of[-1,1]){const c=dec(new THREE.CircleGeometry(.062,3),0xffffff,[s*.052,.615,.128]);c.rotation.set(-.45,0,s*.5+PI/2);c.scale.set(1,.8,1);}
      for(const[y,z]of[[.52,.168],[.43,.186],[.34,.194]])dec(new THREE.CircleGeometry(.017,10),dark(o.shirt),[0,y,z]);
      dec(new THREE.BoxGeometry(.09,.012,.01),dark(o.shirt),[.105,.47,.172]);}}
  else if(o.belt){dec(new THREE.BoxGeometry(.36,.05,.02),o.belt,[0,.16,.175]);}
  if(o.tie){dec(new THREE.BoxGeometry(.06,.05,.02),o.tie,[0,.6,.15]).rotation.x=-.4;const ti=dec(new THREE.CylinderGeometry(.045,.012,.26,4),o.tie,[0,.44,.19]);ti.rotation.set(-.12,PI/4,PI);}
  // detail options (Dec 5): vshirt = suit jacket over a white shirt, badge = gold star, lanyard = ID card, pockets = chest pockets
  if(o.vshirt){const v=dec(new THREE.CircleGeometry(.1,3),0xffffff,[0,.53,.188]);v.rotation.z=-PI/2;v.scale.set(1.9,1,1);for(const sd of[-1,1]){const l=dec(new THREE.BoxGeometry(.03,.24,.012),dark(o.shirt),[sd*.06,.52,.192]);l.rotation.z=sd*.42;}
    for(const y of[.3,.2])dec(new THREE.CircleGeometry(.014,10),0x222222,[.035,y,.198]);}
  if(o.badge){const sh=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.022:.05,a2=i*PI/5-PI/2;i?sh.lineTo(Math.cos(a2)*r,-Math.sin(a2)*r):sh.moveTo(Math.cos(a2)*r,-Math.sin(a2)*r);}dec(new THREE.ShapeGeometry(sh),0xf2c84b,[-.1,.5,.186]);dec(new THREE.BoxGeometry(.07,.012,.01),0x222222,[.1,.53,.18]);}
  if(o.lanyard){for(const sd of[-1,1]){const st=dec(new THREE.BoxGeometry(.016,.2,.01),o.lanyard,[sd*.05,.55,.19]);st.rotation.z=sd*.35;}const cd=dec(new THREE.BoxGeometry(.07,.09,.012),0xffffff,[0,.43,.198]);dec(new THREE.BoxGeometry(.05,.025,.006),o.lanyard,[0,.455,.206]);}
  if(o.pockets){for(const sd of[-1,1])dec(new THREE.BoxGeometry(.075,.06,.012),dark(o.shirt),[sd*.1,.45,.183]);}
  if(o.collar){dec(new THREE.BoxGeometry(.075,.06,.02),0xffffff,[0,.63,.15]).rotation.x=-.45;}
  B.head=G(B.body,[0,.92,0]);add(B.head,new THREE.SphereGeometry(.3,32,24),W,[0,0,0],new THREE.SphereGeometry(.3+OL,32,24));
  const F=G(B.head);F.scale.setScalar(1.2);const fa=(geo,mat,p,P=F)=>{const m=add(P,geo,mat,p);m.castShadow=false;return m;};
  const e=x=>{const m=fa(new THREE.CircleGeometry(.036,18),K,[x,.035,.252]);fa(new THREE.CircleGeometry(.011,8),W,[.012,.014,.002],m);return m;};B.eL=e(-.09);B.eR=e(.09);
  fa(new THREE.CircleGeometry(.03,14),BM(0xff8fa3),[-.155,-.055,.25]);fa(new THREE.CircleGeometry(.03,14),BM(0xff8fa3),[.155,-.055,.25]);
  B.arL=fa(new THREE.TorusGeometry(.04,.013,8,14,PI),K,[-.09,.03,.253]);B.arR=fa(new THREE.TorusGeometry(.04,.013,8,14,PI),K,[.09,.03,.253]);
  B.bL=fa(new THREE.BoxGeometry(.1,.03,.01),K,[-.09,.13,.253]);B.bR=fa(new THREE.BoxGeometry(.1,.03,.01),K,[.09,.13,.253]);
  const my=o.must?-.045:0;
  B.smile=fa(new THREE.TorusGeometry(.075,.016,8,20,PI),K,[0,-.06+my,.254]);B.smile.rotation.z=PI;
  B.frown=fa(new THREE.TorusGeometry(.06,.016,8,20,PI),K,[0,-.16+my,.254]);
  B.open=fa(new THREE.CircleGeometry(.055,20),K,[0,-.115+my,.254]);
  B.flat=fa(new THREE.BoxGeometry(.11,.024,.01),K,[0,-.11+my,.254]);
  B.laugh=fa(new THREE.CircleGeometry(.1,24,PI,PI),BM(0x8a2222),[0,-.055+my,.254]);fa(new THREE.CircleGeometry(.05,16,PI,PI),BM(0xff8a8a),[0,-.04,.002],B.laugh);
  if(o.glasses){for(const x of[-.09,.09])fa(new THREE.TorusGeometry(.062,.012,8,20),K,[x,.035,.258]);fa(new THREE.BoxGeometry(.06,.012,.01),K,[0,.045,.258]);}
  if(o.must)fa(new THREE.BoxGeometry(.2,.05,.01),BM(0x3a2414),[0,-.04,.256]);
  if(D){for(const s of[-1,1]){const e=add(B.head,new THREE.SphereGeometry(.06,14,10),W,[s*.3,-.01,-.02],new THREE.SphereGeometry(.06+OL*.8,14,10));e.scale.set(.6,1,1);}
    if(!o.hat||o.hair){const hc=BM(o.hair||0x4a2f1a);const hh=add(B.head,new THREE.SphereGeometry(.318,28,12,0,2*PI,0,PI*.36),hc,[0,.005,-.035]);hh.castShadow=false;for(const[x,y,r]of[[-.1,.27,.07],[.02,.3,.08],[.13,.26,.065]]){add(B.head,new THREE.SphereGeometry(r,12,10),hc,[x,y,.1]).castShadow=false;}}}
  const hm=BM(o.hatC||0xd62828),hs=(r,tl=PI/2)=>new THREE.SphereGeometry(r,24,12,0,2*PI,0,tl);
  if(o.hat==='cap'){const c=add(F,hs(.262),hm,[0,.1,0],hs(.262+.04));c.scale.y=.75;const br=add(F,new THREE.CylinderGeometry(.14,.14,.03,20),hm,[0,.115,.25]);br.scale.z=.7;}
  if(o.hat==='police'){const c=add(F,new THREE.CylinderGeometry(.27,.24,.16,24),hm,[0,.2,0],new THREE.CylinderGeometry(.29,.26,.2,24));add(F,new THREE.CylinderGeometry(.3,.3,.04,24),hm,[0,.29,.01]);const vz=add(F,new THREE.CylinderGeometry(.2,.2,.02,20,1,false,-PI/2,PI),BM(0x111111),[0,.13,.13]);vz.rotation.y=PI;
    add(F,new THREE.CylinderGeometry(.245,.245,.03,24),BM(0x111111),[0,.14,0]);const bs=add(F,new THREE.CircleGeometry(.04,6),BM(0xf2c84b),[0,.22,.265]);bs.castShadow=false;}
  if(o.hat==='straw'){add(F,new THREE.CylinderGeometry(.38,.38,.03,24),hm,[0,.12,0],new THREE.CylinderGeometry(.402,.402,.074,24));add(F,new THREE.CylinderGeometry(.21,.21,.17,20),hm,[0,.2,0],new THREE.CylinderGeometry(.232,.232,.21,20));add(F,new THREE.CylinderGeometry(.215,.215,.04,20),BM(0x7a3b1d),[0,.15,0]);}
  if(o.hat==='hard'){add(F,hs(.245),hm,[0,.12,0],hs(.267));add(F,new THREE.CylinderGeometry(.3,.3,.028,24),hm,[0,.125,.03],new THREE.CylinderGeometry(.322,.322,.07,24));}
  if(o.hat==='bun'){add(F,hs(.268,PI*.42),hm,[0,.03,-.01]);add(F,new THREE.SphereGeometry(.13,16,12),hm,[0,.3,-.04],new THREE.SphereGeometry(.17,16,12));fa(new THREE.CircleGeometry(.03,10),BM(0xffd24a),[-.235,-.06,.1]);fa(new THREE.CircleGeometry(.03,10),BM(0xffd24a),[.235,-.06,.1]);}
  const lim=(P,len,mat,r)=>{if(!D||!mat){add(P,new THREE.CylinderGeometry(LR,LR,len,14),K,[0,-len/2,0]);add(P,new THREE.SphereGeometry(LR,14,10),K,[0,-len,0]);return;}
    const o=OL*.62;add(P,new THREE.CylinderGeometry(r,r*.92,len,14),mat,[0,-len/2,0],new THREE.CylinderGeometry(r+o,r*.92+o,len,14));add(P,new THREE.SphereGeometry(r*.92,14,10),mat,[0,-len,0],new THREE.SphereGeometry(r*.92+o,14,10));add(P,new THREE.SphereGeometry(r,14,10),mat,[0,0,0],new THREE.SphereGeometry(r+o,14,10));};
  const pantM=BM(o.pants||0x3d4a66);
  for(const[s,n]of[[-1,'L'],[1,'R']]){
    B['a'+n]=G(B.body,[s*.2,.56,0]);lim(B['a'+n],.3,col,.05);B['f'+n]=G(B['a'+n],[0,-.3,0]);lim(B['f'+n],.3,o.long?col:W,.043);B['h'+n]=G(B['f'+n],[0,-.32,0]);if(D){add(B['h'+n],new THREE.SphereGeometry(.058,14,10),W,[0,0,0],new THREE.SphereGeometry(.058+OL*.7,14,10));}else add(B['h'+n],new THREE.SphereGeometry(.052,12,10),K);
    B['l'+n]=G(B.body,[s*.09,.03,0]);lim(B['l'+n],.41,pantM,.06);B['k'+n]=G(B['l'+n],[0,-.41,0]);lim(B['k'+n],.38,pantM,.055);if(D){{const sm=BM(o.shoes||0x8a4b2a),so=BM(0x2a1a10);const sh=add(B['k'+n],new THREE.SphereGeometry(.07,20,14),sm,[0,-.385,.065],new THREE.SphereGeometry(.07+OL*.5,20,14));sh.scale.set(1,.62,1.75);add(B['k'+n],new THREE.CylinderGeometry(.068,.068,.02,18),so,[0,-.42,.075]).scale.set(1,1,1.85);add(B['k'+n],new THREE.BoxGeometry(.1,.035,.06),so,[0,-.41,-.03]);add(B['k'+n],new THREE.BoxGeometry(.09,.008,.05),W,[0,-.355,.1]).castShadow=false;}}else add(B['k'+n],new THREE.BoxGeometry(.06,.05,.17),K,[0,-.375,.05]);}
  const m={g,B,o};expr(m,'happy');pose(m);return m;}
function pose(m,p={}){const d={aL:[.14,0,0,0],aR:[.14,0,0,0],lL:[0,0],lR:[0,0],lean:0,tw:0,hx:0,hy:0,hz:0,y:0,...p},B=m.B;
  B.aL.rotation.set(-d.aL[1],0,-d.aL[0]);B.fL.rotation.set(-(d.aL[2]||0),0,-(d.aL[3]||0));B.aR.rotation.set(-d.aR[1],0,d.aR[0]);B.fR.rotation.set(-(d.aR[2]||0),0,(d.aR[3]||0));
  B.lL.rotation.x=-d.lL[0];B.kL.rotation.x=d.lL[1];B.lR.rotation.x=-d.lR[0];B.kR.rotation.x=d.lR[1];
  B.body.rotation.set(d.lean,d.tw,0);B.body.position.y=.83+d.y;B.head.rotation.set(d.hx,d.hy,d.hz);}
function expr(m,n){const B=m.B,v=(o,x)=>o.visible=x;v(B.smile,n==='happy'||n==='neutral');v(B.frown,n==='sad');v(B.open,n==='wow');v(B.flat,n==='focus');v(B.laugh,n==='laugh'||n==='joy');
  const closed=n==='laugh';v(B.arL,closed);v(B.arR,closed);v(B.eL,!closed);v(B.eR,!closed);const s=n==='wow'?1.45:1;B.eL.scale.set(s,1.35*s,.5);B.eR.scale.set(s,1.35*s,.5);
  const by=n==='wow'||n==='joy'?.165:n==='happy'?.14:.125,bz=n==='sad'||n==='focus'?.35:n==='wow'?-.15:0;B.bL.position.y=B.bR.position.y=by;B.bL.rotation.z=-bz;B.bR.rotation.z=bz;}
function put(m,x,y,z,ry=0){m.g.visible=true;m.g.position.set(x,y,z);m.g.rotation.y=ry;}
const V=new THREE.Vector3();
function reach(m,obj,ty,p,keys){let lo=-.2,hi=2.7;for(let i=0;i<14;i++){const mid=(lo+hi)/2;keys.forEach(q=>p[q][1]=mid);pose(m,p);m.g.updateMatrixWorld(true);obj.getWorldPosition(V);if(V.y<ty)lo=mid;else hi=mid;}}
function snap(m,obj,tx,tz){m.g.updateMatrixWorld(true);obj.getWorldPosition(V);m.g.position.x+=tx-V.x;m.g.position.z+=tz-V.z;}

// =================== WHY PERFECT RAILS FAIL (Dec 6 2026) ===================
// One long railway through green hills. Camera travels along it (path()), whips carry motion blur (MB).
const KIT=makeKit({FLAT,THREE,scene,G,add,box,cyl,sph,M,BM,ctex,rnd,glow,TEX,speck,textPlane});
const XA=-8,XB=8,XK=15,XW=-25,XT=-31,RZ=.55,RTOP=.44;
const SET=KIT.set({ground:'grass',hills:'green',far:'tree.round',pieces:[
  ['house',-12.5,-9.5,{wall:0xf2e3c2,roof:0xb5553a,shutter:0x2f7fbf}],['barn',-3.5,-11],['silo',-6.2,-11.8],['windmill',3.5,-15],['house',11.5,-10,{wall:0xd9c7a6,map:'brick',roof:0x5b5f66}],
  ['house',22,-11,{wall:0xf0c36a,roof:0x7a4a3a,shutter:0x43a047}],['house',-24,-10.5,{wall:0xc98f7a,map:'brick',roof:0x6b4a3a,shutter:0xfff4dc}],['barn',-33,-12],['windmill',-18,-16],['windmill',28,-16],
  ['tree.round',-9.5,-6.5,1.2],['tree.round',6.5,-7,1.3],['tree.round',-16,-7.5,1.4],['tree.round',16,-6.6,1.2],['tree.gold',1,-8,1.1],['tree.round',-21,-6.4,1.2],['tree.round',-29,-7.2,1.4],['tree.round',25.5,-7,1.3],['tree.autumn',19.5,-8,1.1],['tree.pine',-36,-8,1.5],['tree.pine',31,-8,1.5],['tree.round',12,-14,1.5],['tree.round',-28,-15,1.6],
  ['fence',[-40,-4.6],[-20,-4.6]],['fence',[-19,-4.6],[-1.2,-4.6]],['fence',[1.2,-4.6],[19,-4.6]],['fence',[20,-4.6],[38,-4.6]],
  ['prop.hay',-5,-6],['prop.hay',-4.1,-6.5],['prop.cart',4.6,-6.2,{ry:.5}],['prop.barrel',13,-5.6],['prop.crate',-14,-5.6],['prop.hay',18,-6.2],['prop.barrel',-26,-5.6],['prop.cart',-31,-6.4,{ry:-.4}],['prop.crate',24,-5.6],['prop.lamp',-19.5,-5],['prop.lamp',19.5,-5]],
  scatter:{grass:50,flowers:70,rocks:10,bushes:6}});
// wide world: more hills, grass and flowers far left and right so the camera can travel
{const hm=[0x8fc45a,0x7fb650,0x9ccc66];for(const[x,y,z,s,i]of[[-40,-3,-38,14,0],[-58,-4,-44,16,1],[40,-3,-37,13,2],[58,-4,-45,17,0],[-30,-5,-50,17,2],[34,-6,-52,18,1]]){const h=add(SET,new THREE.SphereGeometry(s,32,16),M(hm[i]),[x,y,z]);h.scale.set(1.7,.6,1);h.castShadow=false;}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0, .5,0,0,-.5,0,0,0,1,0],3));bg.setAttribute('normal',new THREE.Float32BufferAttribute(Array(6).fill([0,1,0]).flat(),3));bg.setAttribute('color',new THREE.Float32BufferAttribute([.8,.8,.8,.8,.8,.8,1.18,1.18,1.18,.8,.8,.8,.8,.8,.8,1.18,1.18,1.18],3));
  const n=64000,im=new THREE.InstancedMesh(bg,new THREE.MeshLambertMaterial({vertexColors:true}),n),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color(),pal=[0x8fca4a,0x7ab83e,0xa6d95a,0x6aa636,0xb9e06a];
  for(let i=0;i<n;i++){const sg=rnd()<.5?-1:1,x=sg*(10+rnd()*30),z=6-22*Math.pow(rnd(),1.6),near=Math.abs(z)<1.5,h=near?0:(.1+rnd()*.2)*(.7+.6*Math.sin(x*1.7+z*.9)*Math.sin(z*1.3-x*.6));e.set((rnd()-.5)*.5,rnd()*PI,(rnd()-.5)*.5);q.setFromEuler(e);m.compose(new THREE.Vector3(x,0,z),q,new THREE.Vector3(.022+rnd()*.022,h,1));im.setMatrixAt(i,m);im.setColorAt(i,col.set(pal[Math.floor(rnd()*5)]).multiplyScalar(.85+.3*rnd()));}
  im.receiveShadow=true;im.castShadow=false;im.frustumCulled=false;SET.add(im);
  const fg=new THREE.IcosahedronGeometry(1,0),fm=new THREE.InstancedMesh(fg,new THREE.MeshBasicMaterial(),900),fp=[0xffffff,0xffe45c,0xff9ec4,0xfff3a0,0xc9b6ff];for(let i=0;i<900;i++){const sg=rnd()<.5?-1:1,x=sg*(9+rnd()*30);let z=6-20*Math.pow(rnd(),1.5);if(Math.abs(z)<1.6)z=2+rnd()*3;const r=.045+rnd()*.03;m.compose(new THREE.Vector3(x,.13+rnd()*.1,z),q,new THREE.Vector3(r,r*.7,r));fm.setMatrixAt(i,m);fm.setColorAt(i,col.set(fp[Math.floor(rnd()*5)]));}fm.castShadow=false;fm.frustumCulled=false;SET.add(fm);}
{const m=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3();SET.traverse(o=>{if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.decompose(p,q,sc);if(Math.abs(p.z)<1.45){sc.set(0,0,0);m.compose(p,q,sc);o.setMatrixAt(i,m);}}o.instanceMatrix.needsUpdate=true;}});}
const dust=G(scene);for(let i=0;i<30;i++){const d=glow(dust,0xfff3d0,.05+rnd()*.07,[0,0,0],false);d.material.opacity=.25+rnd()*.3;d.u=[rnd(),rnd(),rnd(),rnd()];}

// ---------- glossy materials (reflect a painted sky so steel, brass and paint catch highlights)
const ENVT=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#2f6fd0');g.addColorStop(.38,'#9cc8f2');g.addColorStop(.5,'#fff2d0');g.addColorStop(.54,'#7a8f4a');g.addColorStop(1,'#3a3a24');x.fillStyle=g;x.fillRect(0,0,512,256);
  const s=x.createRadialGradient(150,70,0,150,70,60);s.addColorStop(0,'#ffffff');s.addColorStop(.3,'rgba(255,250,220,.9)');s.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=s;x.fillRect(60,0,200,160);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(330,50,80,34);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.mapping=THREE.EquirectangularReflectionMapping;return t;})();
const GL=(c,o={})=>new THREE.MeshStandardMaterial({color:c,metalness:.55,roughness:.28,envMap:ENVT,envMapIntensity:1.25,...o});
const PAINT=(c,o={})=>GL(c,{metalness:.15,roughness:.22,envMapIntensity:.9,...o});
const STEEL=()=>GL(0x5d6b7d,{metalness:.85,roughness:.34,envMapIntensity:1.0,emissive:0xff2200,emissiveIntensity:0});
const BRASS=GL(0xe9b23a,{metalness:.95,roughness:.2,envMapIntensity:1.5});
const txt=(P,str,h,p=[0,0,0],o={})=>{const fs=150,pad=30;const mc=document.createElement('canvas').getContext('2d');mc.font=`${fs}px Anton`;const w=Math.ceil(mc.measureText(str).width)+pad*2,hh=fs+pad*2;
  const t=ctex(w,hh,(x)=>{if(o.bg){x.fillStyle=o.bg;x.fillRect(0,0,w,hh);}x.font=`${fs}px Anton`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=o.col||'#1c1c1c';x.fillText(str,w/2,hh/2+8);});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(h*w/hh,h),new THREE.MeshBasicMaterial({map:t,transparent:!o.bg}));m.position.set(...p);P.add(m);return m;};

// ---------- TRACK
const TR=G(scene);
const gravT=ctex(512,512,(x,w,h)=>{x.fillStyle='#9a9ea6';x.fillRect(0,0,w,h);speck(x,w,h,1500,['#7c8088','#b4b8c0','#cfd3d9','#666a72','#a4a8b0'],5,13,.55,.95);},[40,1.2]);const gravS=M(0x8a8e96);
{const gm=M(0xffffff,{map:gravT}),gms=[gravS,gravS,gm,gravS,gravS,gravS];const b=add(TR,new THREE.BoxGeometry(92,.16,2.5),gms,[0,.08,0]);b.castShadow=false;const b2=add(TR,new THREE.BoxGeometry(92,.1,1.9),gms,[0,.2,0]);b2.castShadow=false;
  const pg=new THREE.IcosahedronGeometry(.045,0),pm=new THREE.InstancedMesh(pg,new THREE.MeshLambertMaterial(),1400),m=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();for(let i=0;i<1400;i++){const x=(rnd()-.5)*90,s=rnd()<.5?-1:1,z=s*(.95+rnd()*.45);m.compose(new THREE.Vector3(x,.17+rnd()*.03-(Math.abs(z)>1.2?.07:0),z),q.setFromEuler(new THREE.Euler(rnd()*3,rnd()*3,0)),new THREE.Vector3(.7+rnd(),.5+rnd()*.5,.7+rnd()));pm.setMatrixAt(i,m);pm.setColorAt(i,c.set([0xc4c8ce,0xa9aeb6,0xdfe2e6,0x8d929a][i%4]));}pm.frustumCulled=false;pm.castShadow=false;TR.add(pm);}
const woodT=ctex(256,64,(x,w,h)=>{x.fillStyle='#6b4a30';x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.fillStyle=`rgba(40,22,10,${.15+.3*rnd()})`;x.fillRect(0,rnd()*h,w,1+rnd()*3);}speck(x,w,h,6,['#3a2414'],3,7,.4,.7);});
const slM=M(0xffffff,{map:woodT}),slG=new THREE.BoxGeometry(.26,.1,1.7);
const sleepB=[];for(let x=-45.75;x<46;x+=.5){const s=add(TR,slG,slM,[x,.28,0]);s.x0=x;if(x>2&&x<30)sleepB.push(s);}
const mA=STEEL(),mB=STEEL(),mC=STEEL(),mTop=GL(0xdfe6ee,{metalness:1,roughness:.12,envMapIntensity:1.8});
function railSeg(P,len,mat,x,z){const g=G(P,[x,.33,z]);add(g,new THREE.BoxGeometry(len,.03,.2),mat,[0,.015,0]);add(g,new THREE.BoxGeometry(len,.09,.05),mat,[0,.07,0]);add(g,new THREE.BoxGeometry(len,.05,.11),mat,[0,.135,0]);const tp=add(g,new THREE.BoxGeometry(len,.008,.07),mTop,[0,.163,0]);tp.castShadow=false;g.len=len;return g;}
// zone A (x -17..2): 3 m rails with real gaps and bolted joint plates
const GAP0=.14,segA=[],plates=[];for(const z of[RZ,-RZ]){for(let x=-17;x<2;x+=3){const s=railSeg(TR,3-GAP0,mA,x+1.5,z);s.x0=x+1.5;segA.push(s);}
  for(let x=-17;x<=2;x+=3){const sg=z>0?1:-1;const p=G(TR,[x,.4,z-sg*.04]);box(p,.56,.08,.02,GL(0x2c3138,{metalness:.8,roughness:.4}),[0,0,0],0);for(const bx of[-.2,-.11,.11,.2]){const b=add(p,new THREE.CylinderGeometry(.024,.024,.03,6),BRASS,[bx,0,sg*.075]);b.rotation.x=PI/2;}plates.push(p);}}
function setGap(g){for(const s of segA)s.scale.x=(3-g)/(3-GAP0);}
// zone B (x 2..30): "perfect" track, a chain of short pieces so it can buckle; zone C and the far right are plain long rails
const chB=[];for(const z of[RZ,-RZ]){for(let x=2;x<30;x+=.25){const s=railSeg(TR,.262,mB,x+.125,z);s.x0=x+.125;s.z0=z;chB.push(s);}railSeg(TR,16,mC,38,z);railSeg(TR,29,mC,-31.5,z);}
const seamB=box(TR,.012,.17,.13,BM(0x15181c,{unlit:1}),[XB,.42,RZ],0);
{const p=G(TR,[XB,.4,RZ+.04]);box(p,.5,.075,.02,GL(0x4a4f57,{metalness:.8,roughness:.4}),[0,0,0],0);for(const bx of[-.18,-.07,.07,.18]){const b=add(p,new THREE.CylinderGeometry(.022,.022,.03,6),BRASS,[bx,0,.02]);b.rotation.x=PI/2;}TR.plateB=p;}
const kz=(x,A)=>A*Math.exp(-Math.pow((x-XK)/4.6,2))*Math.sin((x-XK)*1.05);
let lastA=-1,lastD=-1;function setBuckle(A,d=0){if(A===lastA&&d===lastD)return;lastA=A;lastD=d;for(const s of chB){const off=(s.x0>XB&&s.x0<XB+3.2)?d:0;const z=kz(s.x0,A),z2=kz(s.x0+.05,A);s.position.set(s.x0+off,.33,s.z0+z);s.rotation.y=-Math.atan2(z2-z,.05);}
  for(const s of sleepB){const z=kz(s.x0,A),z2=kz(s.x0+.05,A);s.position.z=z;s.rotation.y=-Math.atan2(z2-z,.05);}seamB.position.z=RZ+kz(XB,A);seamB.visible=d<.02;TR.plateB.visible=false;TR.plateB.position.z=RZ+.04+kz(XB,A);}
// weld bead in the modern zone, white paint that rolls on, telegraph poles and a signal
const weld=G(TR,[XW,.42,RZ]);{const m=GL(0xc9853a,{metalness:.7,roughness:.35,emissive:0xff6a00,emissiveIntensity:0});for(let i=0;i<5;i++){const b=add(weld,new THREE.SphereGeometry(.035,10,8),m,[0,-.07+i*.035,.03]);b.scale.set(.6,.8,1);}weld.m=m;}
const paintW=[];for(const z of[RZ,-RZ]){const p=G(TR,[-23.5,.33,z]);const b=add(p,new THREE.BoxGeometry(1,.172,.125),PAINT(0xffffff),[.5,.085,0]);b.castShadow=false;p.scale.x=.001;p.visible=false;paintW.push(p);}
const poles=G(scene);for(let x=-44;x<=44;x+=8){if(x===12)continue;const p=G(poles,[x,0,-3.4]);cyl(p,.07,3.6,M(0x6b4a30,{map:woodT}),[0,1.8,0],0);box(p,1.1,.08,.08,M(0x5a3d26),[0,3.3,0],0);for(const s of[-.42,0,.42])cyl(p,.035,.1,BM(0xe8eef2),[s,3.4,0],0);}
{const wm=new THREE.LineBasicMaterial({color:0x2a2a2a});for(const s of[-.42,0,.42]){const pts=[];for(let x=-44;x<=44;x+=.5){const u=((x+44)%8)/8;pts.push(new THREE.Vector3(x,3.42-.35*Math.sin(u*PI),-3.4+s));}poles.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),wm));}}
const signal=G(scene,[-3.2,0,-1.9]);{cyl(signal,.06,3.2,PAINT(0xf4f4f4),[0,1.6,0]);box(signal,.34,.34,.3,PAINT(0x22262c),[0,.17,0]);signal.arm=G(signal,[0,2.9,.08]);box(signal.arm,.9,.2,.04,PAINT(0xd62828),[.36,0,0]);box(signal.arm,.14,.2,.045,PAINT(0xffffff),[.6,0,0],0);sph(signal,.07,PAINT(0x2ecc71,{emissive:0x2ecc71,emissiveIntensity:.6}),[-.16,2.9,.1]);}

// ---------- TRAIN (the star prop): glossy black engine, brass dome and bell, red spoked wheels, gold trim, two coaches
const TRAIN=G(scene);TRAIN.wheels=[];TRAIN.rods=[];
{const BLK=PAINT(0x16181d),RED=PAINT(0xd62828),GRN=PAINT(0x1f6b4a),CRM=PAINT(0xf3e6c4);
  const wheel=(P,x,r,z)=>{const w=G(P,[x,r+RTOP-.03,z]);const tire=add(w,new THREE.TorusGeometry(r-.045,.05,10,28),GL(0xcfd6dd,{metalness:1,roughness:.2}),[0,0,0],new THREE.TorusGeometry(r-.045,.075,10,28));add(w,new THREE.CylinderGeometry(r-.06,r-.06,.05,24),RED,[0,0,0]).rotation.x=PI/2;for(let i=0;i<8;i++){const s=add(w,new THREE.BoxGeometry((r-.08)*2,.035,.065),PAINT(0xa81c1c),[0,0,0]);s.rotation.z=i*PI/8;}const hub=add(w,new THREE.CylinderGeometry(.07,.07,.1,14),BRASS,[0,0,0]);hub.rotation.x=PI/2;w.r=r;TRAIN.wheels.push(w);return w;};
  const L=G(TRAIN);TRAIN.loco=L;
  box(L,3.5,.16,1.25,RED,[0,.98,0]);                                   // frame
  const bo=add(L,new THREE.CylinderGeometry(.56,.56,2.3,32),BLK,[.45,1.62,0],new THREE.CylinderGeometry(.585,.585,2.34,32));bo.rotation.z=PI/2;
  for(const x of[-.5,.25,1.0]){const r=add(L,new THREE.TorusGeometry(.565,.022,8,40),BRASS,[x,1.62,0]);r.rotation.y=PI/2;}
  const sb=add(L,new THREE.CylinderGeometry(.6,.6,.36,32),BLK,[1.72,1.62,0],new THREE.CylinderGeometry(.625,.625,.4,32));sb.rotation.z=PI/2;
  const face=add(L,new THREE.CylinderGeometry(.5,.5,.04,32),GL(0x2a2e36,{metalness:.8,roughness:.25}),[1.92,1.62,0]);face.rotation.z=PI/2;const fr=add(L,new THREE.TorusGeometry(.5,.03,8,36),BRASS,[1.93,1.62,0]);fr.rotation.y=PI/2;sph(L,.07,BRASS,[1.96,1.62,0],0);
  cyl(L,.17,.62,BLK,[1.5,2.42,0],1,.24);cyl(L,.27,.1,BRASS,[1.5,2.76,0],1);                    // funnel with brass cap
  const dome=add(L,new THREE.SphereGeometry(.27,24,16),BRASS,[.55,2.2,0],new THREE.SphereGeometry(.29,24,16));dome.scale.y=1.1;cyl(L,.2,.2,BRASS,[.55,2.12,0],0);
  const sand=add(L,new THREE.SphereGeometry(.2,20,14),BLK,[-.25,2.18,0],new THREE.SphereGeometry(.22,20,14));
  TRAIN.bell=G(L,[1.02,2.3,0]);add(TRAIN.bell,new THREE.CylinderGeometry(.05,.13,.2,16),BRASS,[0,-.06,0]);box(L,.04,.3,.36,BRASS,[1.02,2.25,0],0);
  const lamp=box(L,.26,.3,.26,BLK,[1.9,2.38,0]);TRAIN.lamp=add(L,new THREE.CircleGeometry(.1,18),BM(0xfff2b0,{unlit:1}),[2.04,2.38,0]);TRAIN.lamp.rotation.y=PI/2;
  box(L,1.15,1.5,1.3,BLK,[-1.25,1.8,0]);box(L,1.4,.1,1.5,RED,[-1.25,2.6,0]);                    // cab + roof
  for(const z of[.66,-.66]){const w=add(L,new THREE.PlaneGeometry(.5,.5),BM(0xbfe6ff,{unlit:1}),[-1.2,2.05,z]);w.rotation.y=z>0?0:PI;box(L,.6,.05,.02,BRASS,[-1.2,1.74,z],0);box(L,.6,.05,.02,BRASS,[-1.2,2.34,z],0);txt(L,'No. 7',.24,[-1.22,1.45,z*1.005],{col:'#f2c84b'}).rotation.y=z>0?0:PI;
    box(L,2.2,.05,.02,BRASS,[.45,1.2,z*.95],0);                                                   // gold running-board trim
    const cy=add(L,new THREE.CylinderGeometry(.17,.17,.6,16),BLK,[1.45,.92,z*.9],new THREE.CylinderGeometry(.19,.19,.63,16));cy.rotation.z=PI/2;
    wheel(L,-.55,.42,z*.87);wheel(L,.35,.42,z*.87);wheel(L,1.35,.26,z*.87);wheel(L,-1.45,.26,z*.87);
    const rod=box(L,1.05,.06,.04,GL(0xcfd6dd,{metalness:1,roughness:.2}),[-.1,.83,z*.98],0);rod.z0=z;TRAIN.rods.push(rod);}
  {const cw=G(L,[2.0,.72,0]);for(let i=-3;i<=3;i++){const b=box(cw,.62,.05,.05,RED,[.22,-.1,i*.17],0);b.rotation.z=-.75;b.rotation.y=-i*.12;}box(cw,.08,.1,1.25,RED,[.0,.18,0]);box(cw,.08,.08,1.1,RED,[.44,-.32,0],0);}
  // tender
  const TD=G(TRAIN,[-3.0,0,0]);box(TD,1.6,.14,1.2,RED,[0,.98,0]);box(TD,1.5,.8,1.2,BLK,[0,1.45,0]);box(TD,1.56,.05,1.24,BRASS,[0,1.86,0],0);for(let i=0;i<16;i++)sph(TD,.12+rnd()*.08,M(0x1c1c1f,{roughness:.5}),[(rnd()-.5)*1.1,1.9+rnd()*.08,(rnd()-.5)*.8],0);for(const z of[.58,-.58]){wheel(TD,-.4,.26,z);wheel(TD,.4,.26,z);}
  box(TRAIN,.5,.07,.1,BLK,[-2.0,1.0,0],0);
  // coaches
  for(const[cx,c1]of[[-5.7,GRN],[-9.3,PAINT(0x8a2a2a)]]){const C=G(TRAIN,[cx,0,0]);box(C,3.3,.14,1.2,BLK,[0,.98,0]);box(C,3.2,1.25,1.25,c1,[0,1.68,0]);box(C,3.2,.42,1.27,CRM,[0,1.95,0],0);const rf=add(C,new THREE.CylinderGeometry(.72,.72,3.4,24,1,false,-PI*.28,PI*.56),BLK,[0,1.7,0]);rf.rotation.z=PI/2;rf.rotation.x=PI/2;
    for(const z of[.64,-.64]){for(let i=-2;i<=2;i++){const w=add(C,new THREE.PlaneGeometry(.42,.36),BM(0xbfe6ff,{unlit:1}),[i*.6,1.95,z]);w.rotation.y=z>0?0:PI;}box(C,3.2,.04,.02,BRASS,[0,1.72,z*.985],0);box(C,3.2,.04,.02,BRASS,[0,1.25,z*.985],0);wheel(C,-1.1,.26,z*.9);wheel(C,-.6,.26,z*.9);wheel(C,.6,.26,z*.9);wheel(C,1.1,.26,z*.9);}
    box(TRAIN,.5,.07,.1,BLK,[cx+1.85,1.0,0],0);}
}
const puffs=G(scene);for(let i=0;i<12;i++){const p=add(puffs,new THREE.SphereGeometry(.3,14,10),BM(0xffffff,{unlit:1}),[0,0,0],new THREE.SphereGeometry(.325,14,10));p.i=i;}
function train(x,t,o={}){TRAIN.visible=true;TRAIN.position.set(x,(o.y||0)+.004*Math.sin(t*40),o.z||0);TRAIN.rotation.set(0,o.ry||0,0);const L=TRAIN.loco;L.rotation.set(o.roll||0,o.yaw||0,o.pitch||0);L.position.y=o.hop||0;
  for(const w of TRAIN.wheels)w.rotation.z=-x/w.r;for(const r of TRAIN.rods){const a=-x/.42;r.position.set(-.1+.2*Math.cos(a),.83+.2*Math.sin(a),r.z0*.98);}
  TRAIN.bell.rotation.z=.4*Math.sin(t*9);puffs.visible=true;const sp=o.v||0;puffs.children.forEach(p=>{const a=((t*1.1+p.i/12)%1);const s=(.35+1.5*a)*(1-Math.pow(a,3))*(o.smoke??1);p.scale.setScalar(Math.max(.001,s));p.position.set(x+1.5-sp*a*1.3+.1*Math.sin(p.i*7),2.95+a*2.3+.15*Math.sin(p.i*3+a*6),(o.z||0)+.15*Math.sin(p.i*5));});}

// ---------- in-world signs and gauges
const dynTxt=(P,w,h,p,o={})=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:!o.bg}));m.position.set(...p);P.add(m);let last=null;
  m.set=s=>{if(s===last)return;last=s;x.clearRect(0,0,c.width,c.height);if(o.bg){x.fillStyle=o.bg;x.fillRect(0,0,c.width,c.height);}x.font=`${Math.round(c.height*.78)}px Anton`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=o.col||'#1c1c1c';x.fillText(s,c.width/2,c.height/2+c.height*.05);t.needsUpdate=true;};return m;};
// big air thermometer on a post
const THA=G(scene,[XB+2.6,0,-1.55]);{cyl(THA,.07,1.5,M(0x6b4a30,{map:woodT}),[0,.75,0]);box(THA,1.0,2.3,.1,PAINT(0xffffff),[0,2.6,0]);box(THA,1.0,.34,.11,PAINT(0xd62828),[0,3.58,.0]);txt(THA,'AIR',.3,[0,3.58,.065],{col:'#fff'});
  box(THA,.16,1.3,.04,BM(0xdde6ee),[-.26,2.62,.06],0);sph(THA,.15,BM(0xe53935),[-.26,1.88,.08]);THA.col=G(THA,[-.26,1.95,.085]);box(THA.col,.1,1,.03,BM(0xe53935,{unlit:1}),[0,.5,0],0);for(let i=0;i<7;i++)box(THA,.1,.018,.01,BM(0x222222,{unlit:1}),[-.1,2.08+i*.19,.06],0);
  THA.num=dynTxt(THA,.62,.4,[.2,2.75,.06]);THA.num.set('18°C');}
// small rail thermometer (dial clamped beside the rail)
const THR=G(scene,[XB+1.5,0,RZ+.5]);{box(THR,.08,.5,.08,PAINT(0x22262c),[0,.42,0]);const d=add(THR,new THREE.CylinderGeometry(.42,.42,.1,32),PAINT(0xd62828),[0,1.0,0],new THREE.CylinderGeometry(.445,.445,.13,32));d.rotation.x=PI/2;const f=add(THR,new THREE.CircleGeometry(.36,32),BM(0xffffff,{unlit:1}),[0,1.0,.056]);
  txt(THR,'RAIL',.14,[0,1.2,.06]);THR.num=dynTxt(THR,.56,.26,[0,.95,.06],{col:'#d62828'});THR.num.set('+0°');THR.rotation.y=-.35;}
// 1,800 ft: two marker posts and a ruler at the far end
const mkPost=(x,s)=>{const g=G(scene,[x,0,-1.45]);cyl(g,.06,1.5,PAINT(0xffffff),[0,.75,0]);box(g,1.5,.56,.08,PAINT(0xf2c84b),[0,1.7,0]);txt(g,s,.42,[0,1.7,.05]);return g;};
const P0=mkPost(XB+7,'0 FT'),P18=mkPost(XB+18,'1,800 FT');
const RUL=G(scene,[XB+21.2,0,RZ+.42]);{const rt=ctex(512,128,(x,w,h)=>{x.fillStyle='#f2c84b';x.fillRect(0,0,w,h);x.fillStyle='#1c1c1c';for(let i=0;i<=16;i++){const X=16+i*30;x.fillRect(X-2,0,4,i%4?34:60);}x.font='54px Anton';x.textAlign='center';x.fillText('0',136,112);x.fillText('1 IN',376,112);});
  const r=add(RUL,new THREE.BoxGeometry(1.5,.36,.04),M(0xf2c84b),[0,.5,0],new THREE.BoxGeometry(1.53,.39,.05));const fp=add(RUL,new THREE.PlaneGeometry(1.5,.36),new THREE.MeshBasicMaterial({map:rt}),[0,.5,.022]);RUL.ptr=G(RUL,[-.35,.75,.03]);const a=add(RUL.ptr,new THREE.ConeGeometry(.09,.2,3),BM(0xd62828,{unlit:1}),[0,0,0]);a.rotation.z=PI;a.scale.z=.3;box(RUL.ptr,.03,.5,.02,BM(0xd62828,{unlit:1}),[0,-.2,-.05],0);RUL.rotation.x=-.25;}
// rail tensor (the machine that stretches rail before it is fixed down) with a temperature dial
const TEN=G(scene,[XT,0,RZ]);{const Y=PAINT(0xf2b61c);for(const s of[-1,1]){box(TEN,.34,.5,.5,Y,[s*.9,.52,0]);box(TEN,.36,.1,.56,PAINT(0x22262c),[s*.9,.3,0],0);}
  for(const z of[.2,-.2]){const c=add(TEN,new THREE.CylinderGeometry(.09,.09,1.0,16),Y,[-.25,.62,z],new THREE.CylinderGeometry(.105,.105,1.02,16));c.rotation.z=PI/2;const r=add(TEN,new THREE.CylinderGeometry(.04,.04,1.5,12),GL(0xdfe6ee,{metalness:1,roughness:.1}),[.15,.62,z]);r.rotation.z=PI/2;}
  const d=add(TEN,new THREE.CylinderGeometry(.34,.34,.08,32),PAINT(0x22262c),[0,1.25,.3],new THREE.CylinderGeometry(.36,.36,.1,32));d.rotation.x=PI/2;add(TEN,new THREE.CircleGeometry(.3,32),BM(0xffffff,{unlit:1}),[0,1.25,.345]);box(TEN,.07,.5,.07,PAINT(0x22262c),[0,.9,.3],0);
  TEN.num=dynTxt(TEN,.5,.22,[0,1.2,.35],{col:'#d62828'});TEN.num.set('27°C');TEN.nd=G(TEN,[0,1.33,.352]);box(TEN.nd,.02,.13,.005,BM(0x1c1c1c,{unlit:1}),[0,.06,0],0);txt(TEN,'PRE-STRESS',.11,[0,.56,.255]).position.x=-.25;}
const arrows=G(scene);{const mk=()=>{const g=G(arrows);box(g,.5,.09,.03,BM(0xd62828,{unlit:1}),[-.25,0,0],0);const h=add(g,new THREE.ConeGeometry(.15,.26,3),BM(0xd62828,{unlit:1}),[.06,0,0]);h.rotation.z=-PI/2;h.scale.z=.2;return g;};arrows.a=[mk(),mk(),mk(),mk()];}
function arrow(i,x,y,z,dir,s=1){const a=arrows.a[i];a.visible=true;a.position.set(x,y,z);a.rotation.z=dir>0?0:PI;a.scale.setScalar(s);}
// Britain on a real map (Natural Earth outline), shown high above the world
const MAP=G(scene,[0,80,-20]);{const D=await (await fetch('stories/lottery-14.map.json')).json();const uk=D.world.find(c=>/United Kingdom/i.test(c.n)),ie=D.world.filter(c=>/Ireland|France|Belgium|Netherlands/i.test(c.n));
  const W2=1024,H2=1400,pj=([lo,la])=>[(lo+12)/16*W2,H2-(Math.log(Math.tan(PI/4+la*PI/360))-.985)/(1.33-.985)*H2];
  const mt=ctex(W2,H2,(x)=>{x.fillStyle='#4aa3d8';x.fillRect(0,0,W2,H2);x.strokeStyle='rgba(255,255,255,.2)';x.lineWidth=3;for(let i=0;i<60;i++){const y=rnd()*H2,x0=rnd()*W2;x.beginPath();x.moveTo(x0,y);x.quadraticCurveTo(x0+20,y-8,x0+40,y);x.stroke();}
    const dr=(rs,f)=>{x.fillStyle=f;x.strokeStyle='#1c2a1c';x.lineWidth=6;x.lineJoin='round';rs.forEach(r=>{x.beginPath();r.forEach((p,i)=>{const[a,b]=pj(p);i?x.lineTo(a,b):x.moveTo(a,b);});x.closePath();x.fill();x.stroke();});};ie.forEach(c=>dr(c.r,'#9fd17a'));if(uk)dr(uk.r,'#ffd91a');});
  add(MAP,new THREE.PlaneGeometry(10.24,14),new THREE.MeshBasicMaterial({map:mt}),[0,0,0]);MAP.pin=G(MAP,[.9,-.2,.3]);sph(MAP.pin,.3,BM(0xe5484d,{unlit:1}),[0,.9,0]);const cn=add(MAP.pin,new THREE.ConeGeometry(.16,.7,14),BM(0xe5484d,{unlit:1}),[0,.4,0]);cn.rotation.x=PI;MAP.pj=pj;}

// ---------- effects
const sparks=G(scene);for(let i=0;i<26;i++){const s=add(sparks,new THREE.SphereGeometry(.035,6,5),BM(i%3?0xffd24a:0xffffff,{unlit:1}),[0,0,0]);s.u=[rnd(),rnd(),rnd(),rnd()];}
function spray(t,t0,x,y,z,pw=1,dir=0){sparks.visible=true;sparks.children.forEach((s,i)=>{const life=.5+.4*s.u[3],a=((t-t0)*1.6+s.u[0])%1,tt=a*life;const an=s.u[1]*6.28,v=(1.2+2.2*s.u[2])*pw;s.position.set(x+Math.cos(an)*v*tt*.6+dir*tt*2,y+Math.abs(Math.sin(an))*v*tt+1.2*tt-4.5*tt*tt,z+.3+.5*s.u[0]*tt);s.scale.setScalar(Math.max(.01,1.3*(1-a)));});}
const flash=glow(scene,0xbfe0ff,2.2,[0,0,0],true),heatG=glow(scene,0xff7a2a,3,[0,0,0],true);
const dpuff=G(scene);for(let i=0;i<8;i++){const p=add(dpuff,new THREE.SphereGeometry(.22,12,9),BM(0xe9dcc0,{unlit:1}),[0,0,0],new THREE.SphereGeometry(.24,12,9));p.u=[rnd(),rnd(),rnd()];}
function puff(t,t0,x,y,z,sp=1){const a=cl((t-t0)/.55);dpuff.visible=a>0&&a<1;dpuff.children.forEach((p,i)=>{const an=i/8*6.28+p.u[0];p.position.set(x+Math.cos(an)*a*sp*(.5+p.u[1]),y+.15+a*.5*p.u[2],z+Math.sin(an)*a*sp*.5+.2);p.scale.setScalar(Math.max(.001,(.3+.6*a)*(1-a*a)*Math.min(1,sp)));});}
const snow=G(scene);for(let i=0;i<170;i++){const d=glow(snow,0xffffff,.12+rnd()*.12,[0,0,0],false);d.material.opacity=.95;d.u=[rnd(),rnd(),rnd(),rnd()];}
const snowT=ctex(512,512,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#f4f8ff';x.fillRect(0,0,w,h);speck(x,w,h,60,['#dfe9f7','#ffffff'],30,90,.3,.6);});
const blanket=add(scene,new THREE.PlaneGeometry(70,40),new THREE.MeshLambertMaterial({map:snowT,transparent:true,opacity:0}),[XB+3,.2,-8]);blanket.rotation.x=-PI/2;blanket.castShadow=false;blanket.receiveShadow=true;
const bedSnow=add(scene,new THREE.BoxGeometry(60,.05,2.45),new THREE.MeshLambertMaterial({color:0xf4f8ff,transparent:true,opacity:0}),[XB+3,.275,0]);bedSnow.castShadow=false;
const frost=document.createElement('div');frost.style.cssText='position:absolute;inset:0;background:linear-gradient(#dfeeff,#ffffff);mix-blend-mode:screen;opacity:0;pointer-events:none';document.getElementById('stage').insertBefore(frost,document.getElementById('ui'));
const sunDisk=glow(scene,0xfff1b0,9,[0,0,0],false),sunCore=glow(scene,0xffffff,4,[0,0,0],false);
const stress=G(scene);for(let i=0;i<6;i++){const s=box(stress,.22,.035,.01,BM(0xd62828,{unlit:1}),[0,0,0],0);s.i=i;}
function strain(t,x,y,z,on=1){stress.visible=on>0;stress.children.forEach(s=>{const an=(s.i/6)*PI+.2,r=.28+.07*Math.sin(t*22+s.i);s.position.set(x+Math.cos(an)*r,y+Math.sin(an)*r,z+.1);s.rotation.z=an;s.scale.setScalar(on);});}

// ---------- hand props
const hammer=G(null);{const h=cyl(hammer,.022,.75,M(0x9a6b3c,{map:woodT}),[0,-.3,0]);const hd=box(hammer,.24,.13,.13,GL(0x5c636c,{metalness:.9,roughness:.3}),[0,-.68,0]);}
const torch=G(null);{cyl(torch,.03,.34,PAINT(0x22262c),[0,-.14,0]);cyl(torch,.015,.2,BRASS,[0,-.4,0],0);}
const roller=G(null);{cyl(roller,.016,.8,M(0x9a6b3c),[0,-.36,0],0);const r=add(roller,new THREE.CylinderGeometry(.07,.07,.3,16),PAINT(0xffffff),[0,-.8,0],new THREE.CylinderGeometry(.085,.085,.31,16));r.rotation.x=PI/2;}
const mug=G(null);{cyl(mug,.06,.12,PAINT(0xffffff),[0,-.03,.05]);}

// =================== characters ===================
const hero=man({shirt:0xf2b61c,bib:1,hat:'cap',hatC:0x1b56ad,pants:0x1b56ad,long:1,shoes:0x5a3a22,hair:0x4a2f1a});
const rival=man({shirt:0x2b3346,vshirt:1,tie:0xd62828,hat:'police',hatC:0x8a1c1c,must:1,pants:0x2b3346,long:1,shoes:0x1c1c1c});
const crew=man({shirt:0xf57c00,vest:1,hat:'hard',hatC:0xf2c21c,pants:0x3d4a66,long:1,shoes:0x3a2a1a});
hero.B.hR.add(hammer);crew.B.hR.add(torch);crew.B.hR.add(roller);hero.B.hL.add(mug);
const people=[hero,rival,crew];
// feelings drawn on: sweat drops and a "?" / "!" mark
const sweat=G(scene);for(let i=0;i<3;i++){const s=add(sweat,new THREE.SphereGeometry(.05,10,8),BM(0x6fc3ff,{unlit:1}),[0,0,0],new THREE.SphereGeometry(.062,10,8));s.scale.y=1.5;}
function sweatOn(m,t){sweat.visible=true;m.B.head.getWorldPosition(V);sweat.children.forEach((s,i)=>{const a=(t*1.4+i/3)%1;s.position.set(V.x+(i-1)*.3,V.y+.25-a*.5,V.z+.25);s.scale.set(1,1.5,1).multiplyScalar(1-a*.6);});}
const markQ=txt(scene,'?',.6,[0,0,0],{col:'#ffd91a'}),markE=txt(scene,'!',.6,[0,0,0],{col:'#e5484d'});
function mark(mk,m,t,t0){mk.visible=true;m.B.head.getWorldPosition(V);const s=pop(t,t0,.25);mk.position.set(V.x+.38,V.y+.5,V.z+.1);mk.scale.setScalar(Math.max(.001,s));mk.rotation.z=-.2+.1*Math.sin(t*8);}

// =================== UI ===================
const ui=document.getElementById('ui'),fade=document.getElementById('fade');
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:62%;font-size:74px;-webkit-text-stroke:11px #1a1410;text-shadow:0 6px 10px rgba(0,0,0,.45);letter-spacing:0;';ui.appendChild(capEl);
// captions: short phrases of two or three words, the word being spoken in yellow
const CH=[];{let cur=[];words.forEach((w,i)=>{cur.push(i);const endS=/[.,?!]$/.test(w.w),n=words[i+1];if(cur.length>=3||endS||!n||n.s-w.e>.35){CH.push(cur);cur=[];}});if(cur.length)CH.push(cur);}
function caption(t){let c=null;for(let j=0;j<CH.length;j++){const a=words[CH[j][0]],b=words[CH[j][CH[j].length-1]],nx=CH[j+1]?words[CH[j+1][0]].s:1e9,end=Math.min(nx,b.e+.3);if(t>=a.s-.03&&t<end){c=CH[j];break;}}
  if(!c&&t<words[0].s)c=CH[0];if(!c&&t>words[words.length-1].e)c=CH[CH.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.innerHTML=c.map(i=>{const w=words[i],on=t>=w.s-.03&&t<(words[i+1]?Math.max(w.e,Math.min(words[i+1].s,w.e+.25)):w.e+.3);return `<span style="color:${on?'#ffd91a':'#fff'}">${w.w}</span>`;}).join(' ');
  capEl.style.top=CAPY+'%';const s=.9+.1*pop(t,words[c[0]].s-.03,.12);capEl.style.transform=`translate(-50%,-50%) scale(${s})`;}
const L=[];function label(txt,x,y,size,a,b,col='#222',rot=-3){const e=document.createElement('div');e.className='lb';e.textContent=txt;const c=col==='red'?'#d62828':col==='green'?'#178a48':'#1c1c1c';e.style.cssText+=`left:${x}%;top:${y}%;font-size:${Math.round(size*.6)}px;color:${c};`;
  if(col==='badge'||col==='gbadge')e.style.cssText+=`background:${col==='badge'?'#e53935':'#1faa59'};color:#fff;border-top:none;border:8px solid #141414;border-radius:26px;padding:14px 34px 18px;`;
  if(col==='ha')e.style.cssText+='background:none;border:none;box-shadow:none;color:#ffd91a;-webkit-text-stroke:14px #141414;paint-order:stroke fill;font-family:Anton;letter-spacing:2px;padding:30px;';
  ui.appendChild(e);const o={e,a,b,rot:rot||-3};L.push(o);return o;}
function labels(t){for(const o of L){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(${o.rot+(o.wob?4*Math.sin(t*9+o.a):0)}deg)`;}}
// motion blur for fast camera moves: a sideways blur on the picture, strength MB (px)
{const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('width','0');sv.setAttribute('height','0');sv.style.position='absolute';sv.innerHTML='<filter id="mbf" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur id="mbg" stdDeviation="0 0"/></filter>';document.body.appendChild(sv);}
const mbg=document.getElementById('mbg'),cvs=[document.getElementById('bg'),document.getElementById('c')];let MB=0;
function motionBlur(){const v=Math.round(MB);if(v>0){mbg.setAttribute('stdDeviation',v+' 0');cvs.forEach(c=>c.style.filter='url(#mbf)');}else cvs.forEach(c=>c.style.filter='none');}

// =================== CHEETAH vs EXPRESS (Dec 13): made-up "Animal powers" story in the train-video world ===================
// Real facts used: a cheetah reaches about 60 mph in about 3 seconds, sprints only a few hundred metres, and stalks to within
// about 50 m before it runs (World Atlas; Better Planet Education; National Geographic 2013 collar study).
const FX=24;                                    // finish line x
// extra coaches so "Ten" can be ten
{const src=TRAIN.children.find(c=>Math.abs(c.position.x+9.3)<.01);const wi=[];src.children.forEach((c,i)=>{if(c.r)wi.push(i);});
  for(let n=0;n<8;n++){const c=src.clone(true);c.position.x=-12.9-3.6*n;TRAIN.add(c);wi.forEach(i=>{c.children[i].r=src.children[i].r;TRAIN.wheels.push(c.children[i]);});box(TRAIN,.5,.07,.1,M(0x16181d),[c.position.x+1.85,1.0,0],0);}}
// finish line: two striped posts, a checkered banner high over the track, a painted line on the ground
const FINL=G(scene,[FX,0,0]);{const chk=ctex(512,128,(x,w,h)=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#141414':'#ffffff';x.fillRect(i*32,j*32,32,32);}});
  const ban=ctex(1024,200,(x,w,h)=>{x.fillStyle='#d62828';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='150px Anton';x.textAlign='center';x.textBaseline='middle';x.fillText('FINISH',w/2,h/2+10);});
  for(const z of[-2.1,4.2]){cyl(FINL,.09,4.2,PAINT(0xffffff),[0,2.1,z]);for(let i=0;i<5;i++)cyl(FINL,.095,.3,PAINT(0xd62828),[0,.4+i*.8,z],0);sph(FINL,.16,BRASS,[0,4.25,z]);}
  const b=add(FINL,new THREE.BoxGeometry(.06,.9,6.3),[PAINT(0xd62828),PAINT(0xd62828),PAINT(0xd62828),PAINT(0xd62828),M(0xffffff,{map:ban}),M(0xffffff,{map:ban})],[0,3.7,1.05]);
  const st=add(FINL,new THREE.BoxGeometry(.06,.18,6.3),M(0xffffff,{map:chk}),[0,3.17,1.05]);
  const ln=add(FINL,new THREE.PlaneGeometry(.35,5.2),M(0xffffff,{map:chk}),[0,.23,.4]);ln.rotation.x=-PI/2;ln.castShadow=false;
  FINL.flag=G(FINL,[0,4.25,4.2]);{const f=add(FINL.flag,new THREE.PlaneGeometry(.8,.55,8,4),M(0xffffff,{map:chk,side:THREE.DoubleSide}),[.42,-.3,0]);FINL.flagM=f;}}
// start line by the little station: white line and a station sign
const STX=-20;const STL=G(scene,[STX,0,0]);{const ln=add(STL,new THREE.PlaneGeometry(.25,1.6),M(0xffffff),[0,.23,1.75]);ln.rotation.x=-PI/2;ln.castShadow=false;
  cyl(STL,.06,2,PAINT(0x22262c),[-.6,1,2.7]);box(STL,1.3,.4,.06,PAINT(0x1f6b4a),[-.6,2.05,2.7]);txt(STL,'START',.3,[-.6,2.05,2.735],{col:'#fff'});}
// a cheetah (the real animal, for the "secret" beat): gold, black spots, long tail
const CHT=KIT.animal('lion',{mane:null,pattern:'spots',pc:0x2a1a10,col:0xe8b24a,len:1.75,hgt:.78,wid:.7,leg:.62,size:1.15,snout:0xfff1d0});scene.add(CHT.g);
// tall grass clump Max hides in near the finish
const TALL=G(scene);{const gm=new THREE.ConeGeometry(.05,1,4);for(let i=0;i<70;i++){const m=add(TALL,gm,M([0x8fca4a,0x7ab83e,0xa6d95a,0x6aa636][i%4]),[FX-7.5+(rnd()-.5)*2.4,0,2.3+(rnd()-.5)*1.4]);const h=.6+rnd()*.5;m.scale.set(1,h,1);m.position.y=h/2;m.rotation.set((rnd()-.5)*.4,0,(rnd()-.5)*.4);m.castShadow=false;}}
// running dust behind Max
const RDU=G(scene);for(let i=0;i<14;i++){const p=add(RDU,new THREE.SphereGeometry(.16,10,8),BM(0xeadcbc,{unlit:1}),[0,0,0],new THREE.SphereGeometry(.175,10,8));p.i=i;}
function rdust(t,m,f=1){RDU.visible=f>0;RDU.children.forEach(p=>{const a=((t*2.2+p.i/14)%1);p.position.set(m.g.position.x-.3-a*2.2*f,.12+a*.5,m.g.position.z+.25*Math.sin(p.i*5));p.scale.setScalar(Math.max(.001,(.4+1.1*a)*(1-a)*f));});}
// speed streaks beside a fast runner
const STK=G(scene);for(let i=0;i<10;i++){const s=box(STK,1.2,.02,.02,BM(0xffffff,{unlit:1}),[0,0,0],0);s.i=i;}
function streaks(t,m,f=1){STK.visible=f>0;STK.children.forEach(s=>{const a=((t*3+s.i*.37)%1);s.position.set(m.g.position.x-.4-a*3,.35+(s.i%5)*.28,m.g.position.z+(s.i%2?.35:-.35));s.scale.x=Math.max(.01,f*(1-a)*1.4);});}
// tea: brown drops flying out of the driver's mug
const TEA=G(scene);for(let i=0;i<14;i++){const s=add(TEA,new THREE.SphereGeometry(.07,8,6),BM(0xc07a3a,{unlit:1}),[0,0,0]);s.u=[rnd(),rnd(),rnd()];}
// =================== characters ===================
const max=man({shirt:0xf2a81e,hat:'cap',hatC:0xe8532a,pants:0x2b2b2b,long:1,shoes:0xfafafa,hair:0x4a2f1a});
const driver=rival;driver.B.lL.visible=driver.B.lR.visible=false;driver.B.hR.add(mug);mug.scale.setScalar(2.2);
const fan1=crew,fan2=man({shirt:0xd84a8a,hat:'cap',hatC:0x2f7fbf,pants:0x3d4a66,long:1,shoes:0x3a2a1a,hair:0x2a1a12});
people.push(max,fan2);hero.g.visible=false;
// spots on Max's shirt (he runs like a cheetah)
{const sp=BM(0x2a1a10);for(let i=0;i<9;i++){const a=i*2.3,y=.2+.07*(i%5);const s=add(max.B.body,new THREE.SphereGeometry(.035,8,6),sp,[Math.sin(a)*.2,y+.1,Math.cos(a)*.17]);s.scale.set(1,1.3,.4);s.lookAt(0,y+.1,0);}}
function run(m,t,f=1,sp=11){const s=Math.sin(t*sp);pose(m,{lL:[1.0*s*f,.25+1.1*Math.max(0,-s)*f],lR:[-1.0*s*f,.25+1.1*Math.max(0,s)*f],aL:[.25,-1.1*s*f,1.3*f],aR:[.25,1.1*s*f,1.3*f],lean:.32*f,y:.07*Math.abs(Math.cos(t*sp))*f-.04*f,hx:-.2*f});}
function drv(x,t,ex='happy',p={}){put(driver,x-1.15,1.12,.72,0);driver.g.scale.setScalar(.75);expr(driver,ex);pose(driver,{aL:[.3,.2,.3],aR:[.45,1.3,.25,0],...p});}
// =================== timeline ===================
const FIN=words[words.length-1].e+.7,FOV=44;
const S={hook:0,foot:ph('on foot')-.08,took:ph('but then he')-.08,because:ph('because in')-.1,starts:ph('the race starts')-.1,launch:ph('max launches')-.1,blast:ph('he blasts')-.1,spill:ph('the driver spills')-.1,winning:ph('max is winning')-.1,
  burn:ph('but then his')-.1,slows:ph('max slows')-.1,rumbles:ph('the train rumbles')-.1,drops:ph('max drops')-.1,secret:ph("that's the cheetah's")-.1,creeps:ph('so it creeps')-.1,again:ph('so max tries')-.1,closer:ph('the train gets')-.1,now:ph('now')-.12,
  nose:ph('he wins')-.1,end:ph("max didn't")-.1,would:ph('would you')-.1};
const T={laugh:ph('laughed'),passed:ph('passed'),whistle:ph('whistle'),zero:ph('zero'),coal:ph('coal'),engine2:ph('engine',1),window:ph('window'),spills:ph('spills'),stop:ph('stop'),one:ph('one carriage'),two:ph('two'),ten:ph('ten'),sprint:ph('sprint',1),nose:ph('nose'),now:ph('now')};
label('0 TO 60 MPH IN 3 SEC',50,12,96,T.zero-.05,S.blast-.1,'badge');
label('ONLY A FEW HUNDRED METERS',50,12,80,ph('few hundred')-.05,S.slows-.1,'badge');
// camera helpers
function path(P,u){u=cl(u)*(P.length-1);const i=Math.min(P.length-2,Math.floor(u)),f=u-i,p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];return p1.map((_,j)=>{const a=p0[j],b=p1[j],c=p2[j],d=p3[j];return .5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f*f*f);});}
let FOC=[0,0,0];function cam6(c,t=0,dr=.03,sh=0){camera.position.set(c[0]+Math.sin(t*.7)*dr+sh*Math.sin(t*71),c[1]+Math.cos(t*.55)*dr*.7+sh*Math.cos(t*83),c[2]);camera.lookAt(c[3]+sh*.6*Math.sin(t*67),c[4],c[5]);FOC=[c[3],c[4],c[5]];}
const hit=(t,a,d=.35)=>t<a?0:.07*Math.exp(-(t-a)/d*4);
const idle=(t,p=0)=>.012*Math.sin(t*3+p);
const whip=(t,a,d=.22)=>{const x=(t-a)/d;return Math.abs(x)<1?Math.pow(1-Math.abs(x),1.5):0;};
const skyDusk=grad([[0,'#3f63b8'],[.34,'#8d82cf'],[.5,'#f3a070'],[.58,'#ffcf8f'],[1,'#ffe3b0']]),FOGD=new THREE.Fog(0xf2c59a,22,80);
const MZ=1.75;   // Max's running lane (camera side of the track)
function update(t){
  people.forEach(p=>{p.g.visible=false;p.g.scale.setScalar(1);p.g.rotation.x=0;});TRAIN.visible=false;puffs.visible=false;sparks.visible=false;dpuff.visible=false;flash.visible=false;heatG.visible=false;snow.visible=false;sweat.visible=false;markQ.visible=false;markE.visible=false;stress.visible=false;
  arrows.a.forEach(a=>a.visible=false);hammer.visible=false;torch.visible=false;roller.visible=false;mug.visible=false;MAP.visible=false;sunDisk.visible=false;sunCore.visible=false;
  THA.visible=THR.visible=P0.visible=P18.visible=RUL.visible=TEN.visible=false;blanket.visible=bedSnow.visible=false;paintW.forEach(p=>p.visible=false);weld.m.emissiveIntensity=0;frost.style.opacity=0;
  RDU.visible=STK.visible=TEA.visible=false;CHT.g.visible=false;setGap(GAP0);setBuckle(0,0);mA.emissiveIntensity=mB.emissiveIntensity=mC.emissiveIntensity=0;signal.arm.rotation.z=-.7;
  env('day');camera.fov=FOV;BLUR=1.4;CAPY=66;MB=0;SET.update(t);
  const late=k(t,S.end-.3,S.end+.6);if(late>0){scene.background=skyDusk;scene.fog=FOGD;sun.color.set(0xffb070);sun.intensity=3.8;hemi.intensity=.85;hemi.color.set(0xb9a8e8);}
  const U=(a,b)=>cl((t-a)/(b-a)),E=(a,b)=>k(t,a,b);FINL.flag.rotation.z=.15*Math.sin(t*4);FINL.flagM.rotation.y=.2*Math.sin(t*6);
  // ============ shots ============
  if(t<S.foot){ // 1. Max beside the tracks points at the express coming over the plain: "I'll race you"
    const u=U(0,S.foot),x=lerp(-30,-12,u);train(x,t,{v:9});put(max,STX+2.2,0,MZ+.75,1.25);expr(max,t<1.6?'happy':'focus');
    pose(max,{aL:[1.2,.2,0,1.9],aR:[1.2,.2,0,1.9],hy:t>1.8?.5:0,y:idle(t)});
    cam6(path([[STX+7.4,1.35,3.0,STX-10,1.5,-.2],[STX+6.6,1.3,2.95,STX-10,1.5,-.2]],ez(u)),t,.012,.006);MB=2;BLUR=1.6;CAPY=72;
  }else if(t<S.took){ // 2. "On foot. Everyone laughed." the driver leans out laughing, two fans at the fence laugh
    const u=U(S.foot,S.took),x=lerp(STX-4.5,STX-1.8,u);train(x,t,{v:2});drv(x,t,t>T.laugh-.2?'laugh':'happy',{y:t>T.laugh?.03*Math.abs(Math.sin(t*12)):0});
    put(fan1,STX+2.6,0,-2.5,-.3);expr(fan1,t>T.laugh-.2?'laugh':'happy');pose(fan1,{aR:[.5,.4,1.5],aL:[.5,.2,1.4],lean:.15+.1*Math.abs(Math.sin(t*11)),y:.03*Math.abs(Math.sin(t*12))});
    put(fan2,STX+3.6,0,-2.3,-.5);expr(fan2,t>T.laugh-.1?'laugh':'happy');pose(fan2,{aR:[2.6,.1,.3],aL:[.6,.3,1.5],lean:.1,y:.04*Math.abs(Math.sin(t*13))});
    
    cam6(path([[STX+3.7,1.6,5.6,STX+2.6,1.5,-1.0],[STX+3.5,1.55,5.1,STX+2.8,1.5,-1.0]],E(S.foot,S.took)),t,.015,hit(t,T.laugh,.3)*.4);BLUR=1.6;CAPY=82;
  }else if(t<S.because){ // 3. HOOK: he takes off and passes the engine; low tracking beside the wheels
    const u=U(S.took,S.because),tk=T.passed-.9,x=lerp(STX-1.5,STX+12,u),mx=STX+2.2+(t<tk?0:Math.pow(cl((t-tk)/2.2),1.3)*14.5);train(x,t,{v:6});
    put(max,mx,0,MZ,.75);expr(max,'focus');if(t<tk)pose(max,{...{lL:[.6,.9],lR:[-.5,.3],aL:[.25,1.0,1.2],aR:[.25,-1.0,1.2],lean:.5,y:-.18}});else{run(max,t,1);rdust(t,max);streaks(t,max,cl((t-tk)/.5));}
    const cx=mx>x+2?mx-.3:x+.8;cam6([cx+1.4,1.15,MZ+4.6,cx-.2,1.2,.3],t,.01,hit(t,tk,.3)*.8);MB=t>tk?6:0;BLUR=2.0;CAPY=80;
  }else if(t<S.starts){ // 4. "Max can run like a cheetah": punch-in on Max grinning to the lens, sparkles
    put(max,STX+1,0,MZ-.4,.15);expr(max,'happy');pose(max,{aR:[.5,2.2,.2,2.0],aL:[1.2,.2,0,1.9],hz:.1,hy:.15,y:idle(t)});const p=pop(t,ph('max can')-.1,.3);
    cam6(path([[STX+1.6,1.45,MZ+3.2,STX+1,1.3,MZ-.4],[STX+1.4,1.42,MZ+2.4-p*.3,STX+1,1.35,MZ-.4]],E(S.because,S.starts)),t,.01,hit(t,ph('cheetah'),.3)*.4);MB=30*whip(t,S.because,.2);
    sparks.visible=true;sparks.children.forEach((s,i)=>{const a=i/26*6.28+t*1.5;s.position.set(STX+1+Math.cos(a)*(.55+.1*s.u[0]),1.2+Math.sin(a*2)*.35,MZ-.2);s.scale.setScalar(i<12&&t>ph('cheetah')-.1?.8+.5*Math.sin(t*9+i):.001);});BLUR=2.2;CAPY=86;
  }else if(t<S.launch){ // 5. "The race starts. The whistle blows." both at the start line: Max in a sprint crouch, the train waiting, whistle steam
    const x=STX-3.2;train(x,t,{v:0,smoke:t>T.whistle?1.6:.6});put(max,STX+.2,0,MZ,PI/2);expr(max,'focus');pose(max,{lL:[.7,1.1],lR:[-.6,.5],aL:[.3,.9,1.2],aR:[.3,-.9,1.2],lean:.55,y:-.2});
    if(t>T.whistle){flash.visible=true;flash.position.set(x+1.02,2.6,0);flash.scale.setScalar(1.2+.3*Math.sin(t*30));flash.material.opacity=.5;}
    cam6(path([[STX+6,5.5,MZ+7,STX-1,.8,.4],[STX+5.2,1.2,MZ+3.2,STX-.6,1.1,.6]],E(S.starts,S.launch-.2)),t,.012,hit(t,T.whistle,.3)*.6);BLUR=1.6;CAPY=80;
  }else if(t<S.blast){ // 6. Max launches: zero to sixty in three seconds; whip-track, dust, streaks
    const tl=S.launch+.35,mx=STX+.2+(t<tl?0:Math.pow(cl((t-tl)/3),1.6)*3*14),x=STX-3.2+Math.pow(cl((t-tl)/5),1.5)*10;train(x,t,{v:3});
    put(max,mx,0,MZ,.75);expr(max,'focus');if(t<tl)pose(max,{lL:[.7,1.1],lR:[-.6,.5],aL:[.3,.9,1.2],aR:[.3,-.9,1.2],lean:.55,y:-.2});else{run(max,t,1,10+4*cl((t-tl)/2));rdust(t,max);streaks(t,max,cl((t-tl)/1.2));}
    const lead=Math.min(1,cl((t-tl)/.6));cam6([mx+.5+.4*lead,1.0,MZ+4.0-.4*lead,mx+.1,1.05,MZ-1.0],t,.01,hit(t,tl,.3));MB=t>tl?4+6*cl((t-tl)/2):0;BLUR=2.0;CAPY=80;
  }else if(t<S.spill){ // 7. he blasts past the coal car, the engine, the driver's window: camera locked to Max, the train slides back past him
    const u=U(S.blast,S.spill),x=-4+u*8,mx=x-3.6+u*7;train(x,t,{v:7});put(max,mx,0,MZ,.75);expr(max,'happy');run(max,t,1,15);rdust(t,max);streaks(t,max,1);
    cam6([mx+.5,1.2,MZ+4.0,mx,1.15,.2],t,.008);MB=8;BLUR=2.0;CAPY=82;
  }else if(t<S.winning){ // 8. the driver spills his tea: close on the cab window, tea flies
    const x=lerp(-10,-8,U(S.spill,S.winning));train(x,t,{v:7});const ts=T.spills-.1;drv(x,t,t>ts?'wow':'focus',{aR:t>ts?[1.4,1.8,.2,0]:[.45,1.3,.25,0],hy:-.6,y:t>ts?.05:0});mug.visible=true;
    if(t>ts){TEA.visible=true;TEA.children.forEach((s,i)=>{const a=cl((t-ts)/.8),[p,q,r]=s.u;s.position.set(x-1.15+.3+(.5+p)*a*1.2,2.15+(1+q)*a*1.2-3.5*a*a,.95+r*a);s.scale.setScalar(Math.max(.001,1-a*.4));});}
    cam6(path([[x+1.4,2.2,4.4,x-1.0,2.0,.6],[x+1.0,2.15,3.9,x-1.0,2.0,.6]],E(S.spill,S.winning)),t,.008,hit(t,ts,.3)*.6);MB=25*whip(t,S.spill,.2);BLUR=2.4;CAPY=86;
  }else if(t<S.burn){ // 9. "Max is winning": low in front, Max running at the lens with the engine behind him
    const u=U(S.winning,S.burn),mx=lerp(4,9,u),x=mx-6;train(x,t,{v:7});put(max,mx,0,MZ,.75);expr(max,'joy');run(max,t,1,15);rdust(t,max);
    cam6([mx+5.2,.75,MZ+1.6,mx-1,1.1,MZ-.6],t,.01);MB=3;BLUR=2.2;CAPY=82;
  }else if(t<S.slows){ // 10. legs start to burn: strain marks, sweat; Max slows while the train holds its speed
    const u=U(S.burn,S.slows),mx=lerp(-8,-1,u)-1.5*u*u,x=mx-4+4*u;train(x,t,{v:7});put(max,mx,0,MZ,.75);expr(max,t>ph('legs')?'sad':'happy');run(max,t,1-.4*u,15-5*u);rdust(t,max,1-u*.5);sweatOn(max,t);
    if(t>ph('legs'))strain(t,mx+.05,.45,MZ+.25,1);cam6([mx+.4,1.05,MZ+3.2,mx,.95,MZ-.2],t,.01,hit(t,ph('burn'),.3)*.5);MB=3;BLUR=2.2;CAPY=80;
  }else if(t<S.rumbles){ // 11. Max slows. Slower. Slower. side view, the engine pulls level, then ahead
    const u=U(S.slows,S.rumbles),mx=lerp(2,4.5,1-Math.pow(1-u,2)),x=lerp(-2,8,u);train(x,t,{v:6});put(max,mx,0,MZ,.75);expr(max,'sad');run(max,t,.6-.45*u,10-6*u);sweatOn(max,t);
    cam6(path([[mx+3,1.3,MZ+4.6,mx,1.2,0],[mx+1.8,1.2,MZ+4.0,mx,1.15,0]],u),t,.012);MB=1;CAPY=80;
  }else if(t<S.drops){ // 12. the train rumbles past: one carriage, two, ten
    const u=U(S.rumbles,S.drops),x=lerp(10,48,u);train(x,t,{v:6});put(max,10,0,MZ,.5);expr(max,'wow');pose(max,{aR:[.35,.9,.6],aL:[.35,.9,.6],lL:[.3,.5],lR:[.3,.5],lean:.55,hy:-.4,hx:-.3,y:-.12+.03*Math.sin(t*9)});sweatOn(max,t);
    let b=0;[T.one,T.two,T.ten].forEach(c=>b+=hit(t,c,.2));cam6([12.2,.65,MZ+2.4,8,1.3,0],t,.008,b*.4);MB=2;BLUR=2.0;CAPY=80;
  }else if(t<S.secret){ // 13. Max drops in the grass, gasping; the train shrinks into the distance with its smoke
    const u=U(S.drops,S.secret),x=lerp(48,70,u);train(x,t,{v:6});const fall=E(S.drops,S.drops+.6);put(max,10.5,0,MZ+1.5,.3);expr(max,'wow');
    pose(max,{lL:[.2*fall,.3*fall],lR:[-.1*fall,.2*fall],aL:[1.3*fall+.2,.2,.3],aR:[1.3*fall+.2,.2,.3],y:.04*Math.sin(t*10)*fall,hx:.2*fall});max.g.rotation.order='YXZ';max.g.rotation.x=-1.45*fall;max.g.position.y=.2*fall;sweatOn(max,t);
    cam6(path([[12.8,1.7,MZ+4.6,10.6,.35,MZ+.9],[12.3,1.9,MZ+4.0,10.6,.3,MZ+.9]],u),t,.01);BLUR=2.4;CAPY=78;
  }else if(t<S.creeps){ // 14a. the cheetah's secret: Max sits up in the grass, the idea lands (eureka sparkle)
    put(max,10.5,0,MZ+.3,.3);expr(max,t<ph('secret')?'focus':'wow');const up=E(S.secret,S.secret+.6);
    pose(max,{lL:[1.4,1.4],lR:[1.2,1.6],aL:[.3,.2,.2],aR:t<ph('secret')?[.4,1.6,.4,2.2]:[.3,2.6,.1,0],lean:-.1*(1-up),y:-.55,hx:-.1});
    cam6(path([[13.2,1.0,MZ+3.8,10.5,.75,MZ+.3],[12.6,.95,MZ+3.2,10.5,.8,MZ+.3]],E(S.secret,S.creeps)),t,.01,hit(t,ph('secret'),.3)*.4);if(t>ph('secret'))mark(markE,max,t,ph('secret'));BLUR=2.4;CAPY=80;
  }else if(t<S.again){ // 14b. "so it creeps through the grass until it's close, and only then does it sprint": Max practises, low, then bursts
    const ts=T.sprint-.15,mx=t<ts?lerp(4,6.2,E(S.creeps,ts)):6.2+Math.pow(cl((t-ts)/1.2),1.5)*7;put(max,mx,0,MZ+.4,.75);expr(max,'focus');
    if(t<ts)pose(max,{lL:[.9+.25*Math.sin(t*5),1.6],lR:[.4-.25*Math.sin(t*5),1.9],aL:[.3,1.1+.3*Math.sin(t*5),1.2],aR:[.3,.9-.3*Math.sin(t*5),1.2],lean:.7,y:-.26,hx:-.2});else{run(max,t,1,16);rdust(t,max);streaks(t,max,1);}
    cam6([mx+.8,1.0,MZ+4.4,mx+.1,.85,MZ],t,.01,hit(t,ts,.3)*.8);MB=t>ts?5:0;BLUR=2.2;CAPY=80;
  }else if(t<S.closer){ // 15. Max tries again: he hides low in the tall grass near the finish line
    const u=U(S.again,S.closer);put(max,FX-7.5,0,2.3,.9);expr(max,'focus');pose(max,{lL:[.9,1.6],lR:[.4,1.9],aL:[.3,1.1,1.2],aR:[.3,.9,1.2],lean:.6,y:-.22,hx:-.1});
    cam6(path([[FX-3.5,2.4,7.8,FX-7,.8,1.4],[FX-5.6,1.3,5.6,FX-7.4,.6,2.1]],ez(u)),t,.015);BLUR=1.8;CAPY=78;
  }else if(t<S.now){ // 16. the train gets closer: grass-level behind Max, the engine growing in the frame
    const u=U(S.closer,S.now),x=lerp(FX-24,FX-12.5,u);train(x,t,{v:6});drv(x,t,'happy');put(max,FX-7.5,0,2.3,.9);expr(max,'focus');pose(max,{lL:[.9,1.6],lR:[.4,1.9],aL:[.3,1.1,1.2],aR:[.3,.9,1.2],lean:.6,y:-.22,hx:.2});
    cam6([FX-5.6,1.1,6.0,FX-7.9,.8,1.9],t,.008,hit(t,ph('closer',1),.3)*.5);BLUR=2.4;CAPY=80;
  }else if(t<S.nose){ // 17. Now! Max bursts out of the grass, three seconds to the finish
    const tn=T.now,u=U(S.now,S.nose),x=lerp(FX-12.5,FX-6.2,u),mx=FX-7.5+Math.pow(cl((t-tn)/1.9),1.3)*6.6;train(x,t,{v:6});drv(x,t,'wow');put(max,mx,0,lerp(2.3,MZ,cl((t-tn)/.4)),.75);expr(max,'focus');
    if(t<tn)pose(max,{lL:[.9,1.6],lR:[.4,1.9],aL:[.3,1.1,1.2],aR:[.3,.9,1.2],lean:.6,y:-.22});else{run(max,t,1,16);rdust(t,max);streaks(t,max,1);}
    cam6([mx+.7,1.05,MZ+4.4,mx+.1,1.1,.3],t,.01,hit(t,tn,.35)*1.2);MB=t>tn?6:0;BLUR=2.0;CAPY=80;
  }else if(t<S.end){ // 18. he wins by a nose: low at the finish line, Max's nose crosses a hair before the engine's
    const u=U(S.nose,S.end),tc=T.nose+.15,mx=FX-.9+lerp(0,2.4,u),x=mx-2.6;train(x,t,{v:4});drv(x,t,t>tc?'wow':'focus');put(max,mx,0,MZ,.75);expr(max,t>tc?'joy':'focus');
    if(t<tc)run(max,t,1,16);else pose(max,{aR:[2.9,0,.15],aL:[2.9,0,.15],y:.06*Math.abs(Math.sin(t*8))});rdust(t,max,t<tc?1:0);
    cam6(path([[mx+1.4,1.0,6.6,mx-.5,1.3,.8],[mx+1.4,1.2,7.2,mx-.4,1.4,.8]],E(tc,S.end)),t,.008,hit(t,tc,.35)*.9);camera.fov=40;
    if(t>tc){sparks.visible=true;sparks.children.forEach((s,i)=>{const a=i/26*6.28+t*1.2;s.position.set(mx+Math.cos(a)*(.6+.1*s.u[0]),1.4+Math.sin(a*2)*.4,MZ);s.scale.setScalar(i<14?.8+.5*Math.sin(t*9+i):.001);});}BLUR=1.8;CAPY=82;
  }else{ // 19. sunset: Max at the finish, the engine stopped behind him, turns to the viewer
    const u=E(S.end,FIN-.5);train(FX-1.6,t,{v:0,smoke:.7});drv(FX-1.6,t,'happy',{aR:[2.6,.1,.3]});put(max,FX+2.0,0,MZ,.1);expr(max,t<S.would?'happy':'joy');
    pose(max,t<S.would?{aR:[.4,1.9,.2,2.3],aL:[1.2,.2,0,1.9],hz:-.08,y:idle(t)}:{aR:[.5,1.4,.1,.3],aL:[.5,1.4,.1,.3],y:idle(t)});
    cam6(path([[FX+4.6,1.4,MZ+5.2,FX+1.2,1.3,.4],[FX+3.6,1.35,MZ+4.0,FX+1.6,1.3,.6]],u),t,.012);sunDisk.visible=true;sunDisk.position.set(FX-6,3.4,-30);sunDisk.scale.setScalar(14);sunDisk.material.color.set(0xffb060);BLUR=1.8;CAPY=80;
  }
  if(t<S.end)sunDisk.material.color.set(0xfff1b0);
  camera.updateProjectionMatrix();
  sun.target.position.set(FOC[0],0,FOC[2]);if(late>0)sun.position.set(FOC[0]-9,3.2,FOC[2]+3.5);else sun.position.set(FOC[0]-7.5,5.2,FOC[2]+6.5);
  rim.position.set(FOC[0]+5,5.5,FOC[2]-8);rim.target.position.set(FOC[0],0,FOC[2]);fill.position.set(FOC[0]+6,3,FOC[2]+6);fill.target.position.set(FOC[0],0,FOC[2]);
  const fr=x=>x-Math.floor(x);dust.children.forEach((d,i)=>{d.position.set(camera.position.x-2.6+5.2*fr(d.u[0]+t*.012*(i%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),-1.2+4*d.u[2]);});
  fade.style.opacity=0;motionBlur();caption(t);labels(t);
}
scene.add(rim.target,fill.target);
const bgc=document.getElementById('bg').getContext('2d'),DEPTH=new THREE.MeshBasicMaterial({colorWrite:false});let BLUR=.8,CAPY=62,NIGHT=0;
let bgMeshes=null;const sharpRoots=[],olMap=new Map();const bothMats=new Set(),both=(...a)=>a.flat().forEach(o=>{sharpRoots.push(o);o.traverse(x=>{x.layers.enable(1);if(x.material){if(x.material.side===THREE.BackSide){if(!olMap.has(x.material))olMap.set(x.material,x.material.clone());x.material=olMap.get(x.material);}bothMats.add(x.material);}});}),only=(...a)=>a.flat().forEach(o=>o.traverse(x=>x.layers.set(1)));
renderer.shadowMap.autoUpdate=false;rA.shadowMap.autoUpdate=false;
const GLOW=+(QS.get('glow')??0),glc=document.getElementById('glow'),GW=glc?glc.width:270,GH=glc?glc.height:480,gl2=glc?glc.getContext('2d',{willReadFrequently:false}):null;if(!glc&&GLOW>0)console.warn('no #glow canvas');
function draw(){const bgS=scene.background;camera.layers.set(0);
  if(TWO){bothMats.forEach(m=>{m.colorWrite=false;m.depthWrite=false;});rA.shadowMap.needsUpdate=true;rA.render(scene,camera);bothMats.forEach(m=>{m.colorWrite=true;m.depthWrite=true;});bgc.imageSmoothingQuality='high';bgc.filter=BLUR>0?`blur(${BLUR*.6}px)`:'none';bgc.drawImage(rA.domElement,0,0,W,H);}
  else{renderer.shadowMap.needsUpdate=true;renderer.autoClear=true;renderer.setClearColor(0x000000,1);renderer.render(scene,camera);bgc.filter='none';bgc.drawImage(renderer.domElement,0,0);if(BLUR>0){bgc.filter=`blur(${BLUR}px)`;bgc.drawImage(renderer.domElement,0,0);}}
  scene.background=null;renderer.setClearColor(0x000000,0);renderer.clear();renderer.autoClear=false;
  const hid=[];scene.traverse(o=>{if((o.isMesh||o.isSprite)&&o.visible&&(o.material.transparent||o.material.side===THREE.BackSide)){hid.push(o);o.visible=false;}});
  // depth prepass: skip background meshes that sit wholly behind every sharp object (they cannot hide a character)
  {camera.updateMatrixWorld();const cp=camera.position,cd=camera.getWorldDirection(new THREE.Vector3());let far=0;const v=new THREE.Vector3();
   sharpRoots.forEach(o=>{if(!o.visible)return;let p=o.parent,ok=true;while(p){if(!p.visible){ok=false;break;}p=p.parent;}if(!ok)return;o.getWorldPosition(v);far=Math.max(far,v.sub(cp).dot(cd)+2.2);});
   if(!bgMeshes){bgMeshes=[];scene.updateMatrixWorld(true);scene.traverse(o=>{if(o.isMesh&&!o.layers.isEnabled(1)){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const c=o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld),sc=o.matrixWorld.getMaxScaleOnAxis();bgMeshes.push([o,c,o.geometry.boundingSphere.radius*sc]);}});}
   for(const[o,c,r]of bgMeshes){if(o.visible&&v.copy(c).sub(cp).dot(cd)-r>far){hid.push(o);o.visible=false;}}}
  // cut-out cards (grass tufts, leaves, petals) write depth only where their texture is solid, so they never slice a character with an invisible rectangle
  const cards=[];scene.traverse(o=>{if(o.isMesh&&o.visible&&o.material.alphaTest>0&&o.material.map){cards.push([o,o.material]);o.visible=false;}});
  scene.overrideMaterial=DEPTH;renderer.render(scene,camera);scene.overrideMaterial=null;hid.forEach(o=>o.visible=true);
  if(cards.length){cards.forEach(([o,m])=>{o.visible=true;o.layers.enable(2);o.material=m._dm||(m._dm=new THREE.MeshBasicMaterial({map:m.map,alphaTest:m.alphaTest,side:m.side,colorWrite:false}));});
    camera.layers.set(2);renderer.render(scene,camera);cards.forEach(([o,m])=>{o.material=m;o.layers.disable(2);});}
  camera.layers.set(1);renderer.render(scene,camera);renderer.autoClear=true;scene.background=bgS;camera.layers.set(0);
  // glow: bright parts of the frame bleed soft light (sun, sky, highlights, glowing windows), done at quarter size so it costs almost nothing
  if(GLOW>0&&gl2){gl2.globalCompositeOperation='copy';gl2.filter='brightness(.75) contrast(2.2) saturate(1.4)';gl2.drawImage(document.getElementById('bg'),0,0,GW,GH);gl2.globalCompositeOperation='source-over';gl2.drawImage(renderer.domElement,0,0,GW,GH);
    gl2.globalCompositeOperation='copy';gl2.filter='blur(5px)';gl2.drawImage(glc,0,0);gl2.filter='none';gl2.globalCompositeOperation='source-over';glc.style.opacity=GLOW;}}
both(people.map(p=>p.g),TRAIN,TR,puffs,dpuff,signal,sweat,FINL,STL,CHT.g,TEA);
only(dust,snow,flash,heatG,arrows,markQ,markE,sparks,stress,RDU,STK);
window.renderAt=t=>{update(t);draw();};
window.CUES=[...L.map(o=>[+o.a.toFixed(2),'pop']),
  ...[S.foot,S.took,S.because,S.starts,S.launch,S.blast,S.spill,S.winning,S.burn,S.slows,S.rumbles,S.drops,S.secret,S.again,S.closer,S.now,S.nose,S.end].map(v=>[+(v-.06).toFixed(2),'whoosh']),
  ...[T.one,T.two,T.ten,ph('burn'),T.now].map(v=>[+v.toFixed(2),'thud']),[+(T.spills).toFixed(2),'splash'],[+(T.nose+.15).toFixed(2),'ding'],[+(ph('cheetah')).toFixed(2),'sparkle']].sort((a,b)=>a[0]-b[0]);
window.S=S;window.T=T;window.ready=true;
