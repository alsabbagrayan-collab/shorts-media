import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';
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

const KIT=makeKit({FLAT,THREE,scene,G,add,box,cyl,sph,M,BM,ctex,rnd,glow,TEX,speck,textPlane});
// =================== UI ===================
const ui=document.getElementById('ui'),fade=document.getElementById('fade');
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:62%;font-size:108px;';ui.appendChild(capEl);
function caption(t){let cur=null;for(let i=0;i<words.length;i++){const w=words[i],n=words[i+1],end=n&&n.s-w.e<.3?n.s:w.e+.22;if(t>=w.s-.02&&t<end){cur=w;break;}}
  if(!cur){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=cur.w;
  capEl.style.top=CAPY+'%';const s=.86+.14*pop(t,cur.s-.02,.1);capEl.style.transform=`translate(-50%,-50%) scale(${s})`;}
const L=[];function label(txt,x,y,size,a,b,col='#222',rot=-3){const e=document.createElement('div');e.className='lb';e.textContent=txt;const c=col==='red'?'#d62828':col==='green'?'#178a48':'#1c1c1c';e.style.cssText+=`left:${x}%;top:${y}%;font-size:${Math.round(size*.6)}px;color:${c};`;
  if(col==='badge'||col==='gbadge')e.style.cssText+=`background:${col==='badge'?'#e53935':'#1faa59'};color:#fff;border-top:none;border:8px solid #141414;border-radius:26px;padding:14px 34px 18px;`;
  if(col==='ha')e.style.cssText+='background:none;border:none;box-shadow:none;color:#ffd91a;-webkit-text-stroke:14px #141414;paint-order:stroke fill;font-family:Anton;letter-spacing:2px;padding:30px;';
  ui.appendChild(e);const o={e,a,b,rot:rot||-3};L.push(o);return o;}
function labels(t){for(const o of L){const s=pop(t,o.a,.25)*(1-.35*k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.opacity=Math.min(1,1-k(t,o.b-.12,o.b)*1.0);o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(${o.rot+(o.wob?4*Math.sin(t*9+o.a):0)}deg)`;}}


// =================== timeline (S = scene starts, T = moments; always from word timings) ===================
const FIN=words[words.length-1].e+.7,FOV=44;
const S={},T={};   // e.g. S.hook2=ph('by painting')-.06
// cam(from,to,progress,t,drift,shake): pass hit(t,momentTime) as shake on every impact; use pop(t,start,.3) as progress for a punch-in.
function cam(a,b=a,x=0,t=0,dr=.04,sh=0){const c=a.map((v,i)=>lerp(v,b[i],x));camera.position.set(c[0]+Math.sin(t*.7)*dr+sh*Math.sin(t*71),c[1]+Math.cos(t*.55)*dr*.7+sh*Math.cos(t*83),c[2]);camera.lookAt(c[3]+sh*.6*Math.sin(t*67),c[4],c[5]);}
const hit=(t,a,d=.35)=>t<a?0:.07*Math.exp(-(t-a)/d*4);        // camera shake that dies out
const idle=(t,p=0)=>.012*Math.sin(t*3+p);
// Shots that never feel cramped (frame is about 0.45 x distance wide; subject of the line near the middle, a gap between subjects):
const SHOT={wide:[0,1.8,8.6,0,1.65,0],two:[0,1.5,6.6,0,1.4,0],single:[0,1.6,5.4,0,1.45,0],close:[0,1.75,4.2,0,1.75,0],low:[0,1.0,6.2,0,1.0,0]};
// ===== asset library: dense, detailed set dressing (toon-shaded, ink outlines). Every piece: origin on the ground. =====
const LIB={};{
const R=(a,b)=>a+(b-a)*rnd(),TM=c=>TBM(c),OLM=OUTM;
const ol=(m,g,k=1.06)=>{const o=new THREE.Mesh(g,OLM);o.scale.setScalar(k);m.add(o);return m;};
// canvas textures
const barkT=ctex(256,256,(x,w,h)=>{x.fillStyle='#7a5532';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.strokeStyle=`rgba(${40+rnd()*30},${25+rnd()*20},10,.55)`;x.lineWidth=2+rnd()*4;x.beginPath();const sx=rnd()*w;x.moveTo(sx,0);x.bezierCurveTo(sx+R(-8,8),h*.3,sx+R(-8,8),h*.7,sx+R(-6,6),h);x.stroke();}},[1,1]);
const ringT=ctex(256,256,(x,w,h)=>{x.fillStyle='#e8c690';x.fillRect(0,0,w,h);for(let r=12;r<128;r+=9+rnd()*6){x.strokeStyle=`rgba(150,95,45,${.35+rnd()*.3})`;x.lineWidth=2+rnd()*2;x.beginPath();x.arc(128+R(-3,3),128+R(-3,3),r,0,2*PI);x.stroke();}x.strokeStyle='rgba(120,70,30,.6)';x.lineWidth=3;x.beginPath();x.moveTo(128,128);x.lineTo(200,60);x.stroke();});
const sackT=ctex(128,128,(x,w,h)=>{x.fillStyle='#cdb27a';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,95,50,.35)';x.lineWidth=2;for(let i=0;i<w;i+=6){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke();}},[1,1]);
const soilT=ctex(256,256,(x,w,h)=>{const L=['#8a5a32','#a86c3a','#7a4a28','#b8814a','#6e4224','#9c6236'];let y=0;while(y<h){const t=10+rnd()*30;x.fillStyle=L[Math.floor(rnd()*L.length)];x.fillRect(0,y,w,t);y+=t;}for(let i=0;i<300;i++){x.fillStyle=rnd()<.5?'rgba(255,240,210,.35)':'rgba(40,20,10,.35)';x.fillRect(rnd()*w,rnd()*h,2+rnd()*4,2+rnd()*3);}},[2,1]);
const hayT=ctex(128,256,(x,w,h)=>{x.fillStyle='#e0b85a';x.fillRect(0,0,w,h);for(let i=0;i<120;i++){x.strokeStyle=rnd()<.5?'rgba(170,120,40,.6)':'rgba(255,230,140,.7)';x.lineWidth=1.5;const sx=rnd()*w;x.beginPath();x.moveTo(sx,rnd()*h);x.lineTo(sx+R(-6,6),rnd()*h);x.stroke();}},[2,1]);
const grassT=ctex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<40;i++){const bx=rnd()*w,hh=h*(.45+rnd()*.55);x.fillStyle=`hsl(${85+rnd()*30},${45+rnd()*25}%,${28+rnd()*22}%)`;x.beginPath();x.moveTo(bx-5,h);x.quadraticCurveTo(bx+R(-25,25),h-hh*.6,bx+R(-30,30),h-hh);x.quadraticCurveTo(bx+R(-10,10),h-hh*.5,bx+5,h);x.fill();}});
// red poppy: cupped petals, black centre, bent stem
LIB.poppy=(P,x,z,s=1)=>{const g=G(P,[x,0,z]);const hgt=R(.28,.55)*s,lean=R(-.25,.25);const st=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(lean*.3,hgt*.5,0),new THREE.Vector3(lean,hgt,R(-.03,.03))]);
  add(g,new THREE.TubeGeometry(st,8,.008*s,5),TM(0x4f8a2e));const hd=G(g,[lean,hgt,0]);hd.rotation.set(R(-.5,.3),R(0,6),R(-.3,.3));const pm=TM(0xe0241b);
  for(let i=0;i<5;i++){const a=i*2*PI/5+R(-.2,.2),pg=new THREE.SphereGeometry(.055*s,10,8);const p=add(hd,pg,pm,[Math.cos(a)*.04*s,.02*s,Math.sin(a)*.04*s]);p.scale.set(1,.25,.75);p.rotation.set(0,-a,.6);ol(p,pg,1.12);}
  const c=add(hd,new THREE.SphereGeometry(.022*s,10,8),TM(0x141414),[0,.035*s,0]);c.scale.y=.6;return g;};
LIB.poppies=(P,cx,cz,w,d,n,s=1)=>{for(let i=0;i<n;i++)LIB.poppy(P,cx+R(-w/2,w/2),cz+R(-d/2,d/2),s*R(.75,1.2));};
// rubble: faceted chunks, chalk white / cream / orange
const RC=[0xf2ede0,0xe8dcc2,0xf5f1e8,0xe0a85a,0xd98a3a,0xcbb896];
LIB.rubble=(P,cx,cz,n,spread,s=1,cols=RC)=>{for(let i=0;i<n;i++){const r=R(.025,.09)*s,gm=new THREE.IcosahedronGeometry(r,0);const m=add(P,gm,new THREE.MeshToonMaterial({color:cols[Math.floor(rnd()*cols.length)],gradientMap:TGR}),[cx+R(-spread,spread)*(.3+rnd()*.7),r*.5,cz+R(-spread,spread)*(.3+rnd()*.7)]);
  m.scale.set(R(.8,1.4),R(.5,.9),R(.8,1.3));m.rotation.set(R(0,6),R(0,6),R(0,6));if(r>.04*s)ol(m,gm,1.1);}};
LIB.pile=(P,cx,cz,rad,hgt,n=60)=>{for(let i=0;i<n;i++){const u=rnd(),a=rnd()*2*PI,rr=rad*Math.sqrt(u),y=hgt*(1-u),r=R(.04,.11);const gm=new THREE.IcosahedronGeometry(r,0);const m=add(P,gm,new THREE.MeshToonMaterial({color:RC[Math.floor(rnd()*RC.length)],gradientMap:TGR}),[cx+Math.cos(a)*rr,y,cz+Math.sin(a)*rr]);m.rotation.set(R(0,6),R(0,6),R(0,6));m.scale.set(R(.8,1.4),R(.6,1),R(.8,1.3));ol(m,gm,1.08);}};
// tree stump with ring top, bark sides, rope band
LIB.stump=(P,x,z,s=1)=>{const g=G(P,[x,0,z]);const r=.28*s,h=.42*s;const sg=new THREE.CylinderGeometry(r*.95,r*1.12,h,22,1,true);const side=add(g,sg,new THREE.MeshToonMaterial({map:barkT,gradientMap:TGR}),[0,h/2,0]);ol(side,new THREE.CylinderGeometry(r*.95,r*1.12,h,22),1.05);
  const tp=add(g,new THREE.CircleGeometry(r*.95,22),new THREE.MeshToonMaterial({map:ringT,gradientMap:TGR}),[0,h+.001,0]);tp.rotation.x=-PI/2;
  const rp=add(g,new THREE.TorusGeometry(r*1.03,.018*s,6,30),TM(0xc9a35e),[0,h*.55,0]);rp.rotation.x=PI/2;return g;};
// sandbags + a sandbag wall
LIB.sandbag=(P,x,y,z,ry=0,s=1)=>{const gm=new THREE.SphereGeometry(.22*s,16,10);const m=add(P,gm,new THREE.MeshToonMaterial({map:sackT,gradientMap:TGR}),[x,y,z]);m.scale.set(1,.42,.6);m.rotation.y=ry;ol(m,gm,1.06);return m;};
LIB.bagWall=(P,x,z,len,rows=3,ry=0,s=1)=>{const g=G(P,[x,0,z]);g.rotation.y=ry;const n=Math.floor(len/(.4*s));for(let r=0;r<rows;r++)for(let i=0;i<n-(r%2);i++)LIB.sandbag(g,(i-(n-1)/2+(r%2)*.5)*.4*s,.09*s+r*.17*s,0,R(-.08,.08),s);return g;};
// fence posts with sagging barbed wire
LIB.wire=(P,ax,az,bx,bz,n=5)=>{const g=G(P);const posts=[];for(let i=0;i<n;i++){const u=i/(n-1),px=lerp(ax,bx,u),pz=lerp(az,bz,u);const pg=new THREE.CylinderGeometry(.035,.045,1.1,7);const p=add(g,pg,TM(0x8a6a48),[px,.55,pz]);p.rotation.set(R(-.12,.12),0,R(-.12,.12));ol(p,pg,1.15);posts.push([px,pz]);}
  for(const hy of[.45,.75,1.0])for(let i=0;i<n-1;i++){const [x0,z0]=posts[i],[x1,z1]=posts[i+1],pts=[];for(let j=0;j<=12;j++){const u=j/12;pts.push(new THREE.Vector3(lerp(x0,x1,u),hy-.08*Math.sin(PI*u),lerp(z0,z1,u)));}
    add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.006,4),TM(0x3a3a3a));for(let j=1;j<6;j++){const u=j/6;const b=add(g,new THREE.OctahedronGeometry(.02,0),TM(0x3a3a3a),[lerp(x0,x1,u),hy-.08*Math.sin(PI*u),lerp(z0,z1,u)]);b.rotation.set(R(0,3),R(0,3),0);}}return g;};
// bare dead tree
LIB.deadTree=(P,x,z,s=1)=>{const g=G(P,[x,0,z]);const bm=TM(0x6e6258);const br=(par,len,rad,dep,p,ang)=>{const gm=new THREE.CylinderGeometry(rad*.6,rad,len,7);gm.translate(0,len/2,0);const m=add(par,gm,bm,p);m.rotation.set(ang[0],ang[1],ang[2]);ol(m,gm,1.12);if(dep>0)for(let i=0;i<2;i++)br(m,len*R(.5,.7),rad*.6,dep-1,[0,len*R(.6,.95),0],[R(-.7,.7),R(0,6),R(-.8,.8)]);};
  br(g,2.2*s,.12*s,3,[0,0,0],[R(-.08,.08),0,R(-.08,.08)]);return g;};
// haystack / sheaf
LIB.hay=(P,x,z,s=1)=>{const g=G(P,[x,0,z]);const gm=new THREE.ConeGeometry(.42*s,1.1*s,14,1,true);const m=add(g,gm,new THREE.MeshToonMaterial({map:hayT,gradientMap:TGR,side:THREE.DoubleSide}),[0,.55*s,0]);ol(m,new THREE.ConeGeometry(.42*s,1.1*s,14),1.04);
  const b=add(g,new THREE.TorusGeometry(.26*s,.022*s,6,20),TM(0xa8742c),[0,.55*s,0]);b.rotation.x=PI/2;return g;};
// tall grass tuft (crossed cards)
LIB.tuft=(P,x,z,s=1)=>{const g=G(P,[x,0,z]);const mt=new THREE.MeshBasicMaterial({map:grassT,alphaTest:.5,side:THREE.DoubleSide});for(let i=0;i<3;i++){const pl=add(g,new THREE.PlaneGeometry(.5*s,.45*s),mt,[0,.225*s,0]);pl.rotation.y=i*PI/3+R(0,1);pl.castShadow=false;}return g;};
LIB.tufts=(P,cx,cz,w,d,n,s=1)=>{for(let i=0;i<n;i++)LIB.tuft(P,cx+R(-w/2,w/2),cz+R(-d/2,d/2),s*R(.6,1.3));};
// trench wall: layered soil bank with a grassy lip
LIB.bank=(P,x,z,w,h,ry=0)=>{const g=G(P,[x,0,z]);g.rotation.y=ry;const t=soilT.clone();t.repeat.set(w/2,1);t.needsUpdate=true;add(g,new THREE.BoxGeometry(w,h,.6),new THREE.MeshToonMaterial({map:t,gradientMap:TGR}),[0,h/2,-.3]);
  for(let i=0;i<w*5;i++)LIB.tuft(g,R(-w/2,w/2),R(-.55,-.05),.7).position.y=h;return g;};
// waving cloth flag on a pole (call LIB.wave(t) each frame)
const FLAGS=[];LIB.flag=(P,x,z,tex,s=1)=>{const g=G(P,[x,0,z]);cyl(g,.03*s,3.2*s,TM(0x7a5a3a),[0,1.6*s,0],1);const gm=new THREE.PlaneGeometry(1.3*s,.8*s,20,8);gm.translate(.65*s,0,0);const f=add(g,gm,new THREE.MeshToonMaterial({map:tex,gradientMap:TGR,side:THREE.DoubleSide}),[.03,2.75*s,0]);f.castShadow=false;FLAGS.push([f,gm.attributes.position.array.slice(),s]);return g;};
LIB.wave=t=>{for(const[f,b,s]of FLAGS){const a=f.geometry.attributes.position;for(let i=0;i<a.count;i++){const u=b[i*3]/(1.3*s);a.setZ(i,Math.sin(t*5-u*6+b[i*3+1]*2)*.12*s*u);a.setY(i,b[i*3+1]-u*u*.12*s);}a.needsUpdate=true;f.geometry.computeVertexNormals();}};
LIB.stripeFlag=ctex(256,160,(x,w,h)=>{const c=['#1f6fbf','#f4efe4','#e8b62a'];for(let i=0;i<3;i++){x.fillStyle=c[i];x.fillRect(0,i*h/3,w,h/3);}x.fillStyle='#c62828';x.beginPath();x.arc(w*.3,h*.5,h*.22,0,2*PI);x.fill();});
// wooden bowling pin / skittle and a basket — small readable props
LIB.pin=(P,x,z,s=1)=>{const pts=[[0,0],[.05,0],[.075,.08],[.06,.2],[.035,.27],[.045,.33],[.03,.38],[0,.4]].map(([a,b])=>new THREE.Vector2(a*s,b*s));const gm=new THREE.LatheGeometry(pts,18);const m=add(P,gm,TM(0xf4efe4),[x,0,z]);ol(m,gm,1.06);const b=add(m,new THREE.CylinderGeometry(.037*s,.04*s,.018*s,16),TM(0xc62828),[0,.29*s,0]);return m;};
LIB.basket=(P,x,z,s=1)=>{const g=G(P,[x,0,z]);const t=ctex(128,64,(c,w,h)=>{c.fillStyle='#c99a52';c.fillRect(0,0,w,h);c.strokeStyle='rgba(110,70,30,.6)';c.lineWidth=3;for(let i=0;i<w;i+=8){c.beginPath();c.moveTo(i,0);c.lineTo(i+4,h);c.stroke();}for(let j=0;j<h;j+=8){c.beginPath();c.moveTo(0,j);c.lineTo(w,j+2);c.stroke();}},[3,1]);
  const gm=new THREE.CylinderGeometry(.3*s,.22*s,.32*s,20,1,true);add(g,gm,new THREE.MeshToonMaterial({map:t,gradientMap:TGR,side:THREE.DoubleSide}),[0,.16*s,0]);ol(g.children[0],new THREE.CylinderGeometry(.3*s,.22*s,.32*s,20),1.05);return g;};
}
// ===== props library v2: street / office / diner / beach. Every piece: LIB.name(P,x,z,o) -> group, origin on the ground (o.y lifts it onto a surface), o.ry turn, o.s scale, o.col colour.
{
const R=(a,b)=>a+(b-a)*rnd(),PK=a=>a[Math.floor(rnd()*a.length)],O=.016,UP=new THREE.Vector3(0,1,0);
const MC={},TT=(c,map,o)=>{if(c&&c.isMaterial)return c;const k=c+'|'+(map?map.uuid:'')+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=new THREE.MeshToonMaterial({color:c,map:map||null,gradientMap:TGR,...(o||{})}));};
const E=(c,ei=.9)=>TT(c,null,{emissive:c,emissiveIntensity:ei});
const N=(P,x,z,o={})=>{const g=G(P,[x,o.y||0,z]);g.rotation.y=o.ry||0;if(o.s)g.scale.setScalar(o.s);return g;};
// primitives with ink outlines (p = centre)
const B=(P,w,h,d,c,p,map,ol=O)=>add(P,new THREE.BoxGeometry(w,h,d),TT(c,map),p,ol&&new THREE.BoxGeometry(w+2*ol,h+2*ol,d+2*ol));
const C=(P,rt,rb,h,c,p,map,ol=O,seg=18,open=false)=>add(P,new THREE.CylinderGeometry(rt,rb,h,seg,1,open),TT(c,map),p,ol&&new THREE.CylinderGeometry(rt+ol,rb+ol,h+2*ol,seg));
const S=(P,r,c,p,map,ol=O,sc)=>{const m=add(P,new THREE.SphereGeometry(r,18,12),TT(c,map),p,ol&&new THREE.SphereGeometry(r+ol,18,12));if(sc)m.scale.set(...sc);return m;};
const TO=(P,r,t,c,p,ol=O,arc=2*PI)=>add(P,new THREE.TorusGeometry(r,t,8,28,arc),TT(c),p,ol&&new THREE.TorusGeometry(r,t+ol,8,28,arc));
const LA=(P,pts,c,p,map,ol=O,seg=20)=>{const m=add(P,new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),seg),TT(c,map),p);if(ol)m.add(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a+ol,b)),seg),OUTM));return m;};
const rod=(P,a,b,r,c,ol=O,r2=r,seg=10,map)=>{const A=new THREE.Vector3(...a),Bv=new THREE.Vector3(...b),d=Bv.clone().sub(A),l=d.length();const m=C(P,r2,r,l,c,[0,0,0],map,ol,seg);m.position.copy(A).add(Bv).multiplyScalar(.5);m.quaternion.setFromUnitVectors(UP,d.normalize());return m;};
const XO=(P,geo,c,p,map,k=1.03)=>{geo.center();const m=add(P,geo,TT(c,map),p);const o=new THREE.Mesh(geo,OUTM);o.scale.setScalar(k);m.add(o);return m;};
const D=(P,w,h,map,p,ry=0,lit=1)=>{const m=add(P,new THREE.PlaneGeometry(w,h),lit?TT(0xffffff,map):new THREE.MeshBasicMaterial({map}),p);m.rotation.y=ry;m.castShadow=false;return m;};
const card=(P,w,h,map,p,mat)=>{const m=add(P,new THREE.PlaneGeometry(w,h),mat||new THREE.MeshToonMaterial({map,gradientMap:TGR,alphaTest:.5,side:THREE.DoubleSide}),p);m.castShadow=false;return m;};
LIB.mat=TT;LIB.box=B;LIB.cyl=C;LIB.sph=S;LIB.rod=rod;LIB.decal=D;
// ---------- canvas textures (white-based ones are tinted by the material colour)
const T={};const tx=(w,h,fn,rep)=>ctex(w,h,fn,rep);
T.grain=tx(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.strokeStyle=`rgba(110,70,35,${.08+rnd()*.2})`;x.lineWidth=1+rnd()*2.5;x.beginPath();const y=rnd()*h;x.moveTo(0,y);x.bezierCurveTo(w*.3,y+R(-6,6),w*.6,y+R(-6,6),w,y+R(-4,4));x.stroke();}for(let i=0;i<4;i++){x.strokeStyle='rgba(90,50,20,.35)';x.lineWidth=2;x.beginPath();x.ellipse(rnd()*w,rnd()*h,8,3,0,0,7);x.stroke();}});
T.plank=tx(256,256,(x,w,h)=>{x.drawImage(T.grain.image,0,0);for(let i=0;i<4;i++){x.fillStyle='rgba(60,32,12,.55)';x.fillRect(0,i*64,w,4);for(const nx of[14,w-14]){x.fillStyle='rgba(50,40,30,.6)';x.beginPath();x.arc(nx,i*64+32,3,0,7);x.fill();}}});
T.metal=tx(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<50;i++){x.fillStyle=`rgba(${rnd()<.5?90:255},${rnd()<.5?95:255},${rnd()<.5?105:255},${.05+rnd()*.12})`;x.fillRect(rnd()*w,0,1+rnd()*3,h);}for(let i=0;i<8;i++){x.strokeStyle='rgba(60,60,70,.25)';x.beginPath();const a=rnd()*w,b=rnd()*h;x.moveTo(a,b);x.lineTo(a+R(-20,20),b+R(-8,8));x.stroke();}});
T.grime=tx(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,60,['#d8d0c0','#c9bfae','#efe9df'],10,40,.15,.35);speck(x,w,h,300,['#8f8676','#b0a796'],1,3,.2,.5);});
T.fabric=tx(64,64,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='rgba(0,0,0,.08)';for(let i=0;i<w;i+=3){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke();}},[4,4]);
T.brick=tx(256,256,(x,w,h)=>{x.fillStyle='#f4efe6';x.fillRect(0,0,w,h);for(let r=0;r<10;r++)for(let q=-1;q<5;q++){const v=.72+rnd()*.28;x.fillStyle=`rgba(${Math.round(255*v)},${Math.round(235*v)},${Math.round(225*v)},1)`;x.fillRect(q*60+(r%2)*30+3,r*25.6+3,54,20);}speck(x,w,h,120,['#7a6a5a'],1,3,.2,.4);});
T.tile=tx(256,256,(x,w,h)=>{x.fillStyle='#d9d4cc';x.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let q=0;q<4;q++){const v=230+Math.floor(rnd()*25);x.fillStyle=`rgb(${v},${v},${v-4})`;x.fillRect(q*64+3,r*64+3,58,58);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(q*64+8,r*64+8,20,4);}});
T.slab=tx(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let r=0;r<2;r++)for(let q=0;q<2;q++){const v=.86+rnd()*.14;x.fillStyle=`rgba(${215*v|0},${212*v|0},${205*v|0},1)`;x.fillRect(q*128+3,r*128+3,122,122);}speck(x,w,h,200,['#9a948a','#ffffff'],1,3,.2,.5);x.strokeStyle='rgba(80,75,70,.35)';x.lineWidth=2;for(let i=0;i<3;i++){let a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);for(let j=0;j<4;j++){a+=R(-14,14);b+=R(4,14);x.lineTo(a,b);}x.stroke();}});
T.asph=tx(512,512,(x,w,h)=>{x.fillStyle='#5d6068';x.fillRect(0,0,w,h);speck(x,w,h,1500,['#4a4d55','#767982','#3f4249','#8a8c92'],1,3,.3,.7);speck(x,w,h,20,['#4e5159','#6b6e76'],30,80,.15,.3);x.strokeStyle='rgba(30,30,35,.5)';x.lineWidth=2;for(let i=0;i<6;i++){let a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);for(let j=0;j<6;j++){a+=R(-20,20);b+=R(-20,20);x.lineTo(a,b);}x.stroke();}});
T.floor=tx(512,512,(x,w,h)=>{for(let r=0;r<8;r++){let q=-rnd()*200;while(q<w){const l=120+rnd()*160,v=.8+rnd()*.2;x.fillStyle=`rgb(${200*v|0},${140*v|0},${85*v|0})`;x.fillRect(q,r*64,l,64);x.globalAlpha=.6;x.drawImage(T.grain.image,0,0,256,64,q,r*64,l,64);x.globalAlpha=1;x.fillStyle='rgba(70,40,20,.6)';x.fillRect(q,r*64,3,64);q+=l;}x.fillStyle='rgba(70,40,20,.6)';x.fillRect(0,r*64,w,3);}});
T.checker=tx(256,256,(x,w,h)=>{for(let r=0;r<4;r++)for(let q=0;q<4;q++){x.fillStyle=(r+q)%2?'#2a2c33':'#f2efe6';x.fillRect(q*64,r*64,64,64);}speck(x,w,h,200,['#8a8a8a','#ffffff'],1,3,.15,.4);x.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<6;i++)x.fillRect(rnd()*w,rnd()*h,40,3);});
T.carpet=tx(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,2500,['#c8ccd6','#e6e9ef','#b8bdc9'],1,2.2,.4,.8);x.strokeStyle='rgba(120,125,140,.2)';x.lineWidth=6;for(let i=0;i<w;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();}});
T.plaster=tx(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,80,['#e9e2d4','#f7f3ea','#ddd4c2'],8,30,.2,.4);speck(x,w,h,200,['#c9bfae'],1,2,.2,.4);});
T.wallpaper=tx(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle=i%2?'rgba(0,0,0,.05)':'rgba(255,255,255,0)';x.fillRect(i*32,0,32,h);}for(let r=0;r<4;r++)for(let q=0;q<4;q++){x.fillStyle='rgba(120,90,60,.12)';x.beginPath();x.arc(q*64+32+(r%2)*32,r*64+32,6,0,7);x.fill();}});
T.glass=tx(128,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#bfe6ff');g.addColorStop(1,'#5aa0d8');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.moveTo(w*.15,h);x.lineTo(w*.45,h);x.lineTo(w*.85,0);x.lineTo(w*.55,0);x.fill();x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.moveTo(w*.55,h);x.lineTo(w*.62,h);x.lineTo(w*1,h*.2);x.lineTo(w*1,0);x.fill();});
T.leaf=TEX.leaves();T.bark=TEX.bark();T.rock=TEX.rock();T.sand=TEX.sand([1,1]);
// painterly pass: soft colour blotches, brush strokes, stains and hairline cracks drawn tileably over a texture
const paintOver=(t,k=1,o={})=>{const c=t.image,x=c.getContext('2d'),w=c.width,h=c.height;const wrap=f=>{for(const dx of[-w,0,w])for(const dy of[-h,0,h])f(dx,dy);};
  for(let i=0;i<14*k;i++){const cx=rnd()*w,cy=rnd()*h,r=(.15+rnd()*.35)*w,dark=rnd()<.5,a=(.05+rnd()*.07)*k,cc=dark?(o.dark||'80,55,40'):(o.light||'255,248,230');wrap((dx,dy)=>{const g=x.createRadialGradient(cx+dx,cy+dy,0,cx+dx,cy+dy,r);g.addColorStop(0,`rgba(${cc},${a})`);g.addColorStop(1,`rgba(${cc},0)`);x.fillStyle=g;x.fillRect(cx+dx-r,cy+dy-r,2*r,2*r);});}
  x.lineCap='round';for(let i=0;i<70*k;i++){const sx=rnd()*w,sy=rnd()*h,l=(.04+rnd()*.12)*w,a=o.dir!==undefined?o.dir+R(-.3,.3):rnd()*PI,lw=(.008+rnd()*.022)*w,lt=rnd()<.5;x.strokeStyle=lt?`rgba(255,253,240,${.07*k})`:`rgba(70,45,30,${.06*k})`;x.lineWidth=lw;
    const bx=R(-.15,.15)*l,by=R(-.15,.15)*l;wrap((dx,dy)=>{x.beginPath();x.moveTo(sx+dx,sy+dy);x.quadraticCurveTo(sx+dx+Math.cos(a)*l*.5+bx,sy+dy+Math.sin(a)*l*.5+by,sx+dx+Math.cos(a)*l,sy+dy+Math.sin(a)*l);x.stroke();});}
  for(let i=0;i<(o.stains??3)*k;i++){const cx=rnd()*w,cy=rnd()*h,r=(.03+rnd()*.06)*w;wrap((dx,dy)=>{x.fillStyle=`rgba(110,80,50,${.07+rnd()*.06})`;x.beginPath();for(let j=0;j<10;j++){const an=j/10*2*PI,rr=r*(.6+rnd()*.6);x.lineTo(cx+dx+Math.cos(an)*rr,cy+dy+Math.sin(an)*rr);}x.fill();});}
  for(let i=0;i<(o.cracks??2);i++){let ax=rnd()*w,ay=rnd()*h;const pts=[[ax,ay]];for(let j=0;j<6;j++){ax+=R(-.06,.06)*w;ay+=R(.02,.07)*h;pts.push([ax,ay]);}x.strokeStyle='rgba(60,40,30,.35)';x.lineWidth=1.2;wrap((dx,dy)=>{x.beginPath();pts.forEach(([a,b],j)=>j?x.lineTo(a+dx,b+dy):x.moveTo(a+dx,b+dy));x.stroke();});}
  t.needsUpdate=true;return t;};
LIB.paintOver=paintOver;const wear=t=>paintOver(t,.6,{stains:4,cracks:3});
for(const[k,v,o]of[['grain',.6,{dir:0,cracks:0}],['plank',.7,{dir:0}],['grime',1,{}],['brick',1,{}],['tile',.7,{}],['slab',1,{}],['asph',.8,{dark:'30,30,35',light:'150,150,160',stains:5}],['floor',.8,{dir:0,cracks:0}],['checker',.6,{cracks:1}],['carpet',.7,{cracks:0,stains:4}],['plaster',1.2,{}],['wallpaper',.9,{}],['metal',.5,{cracks:0,stains:1}],['fabric',.5,{cracks:0,stains:0}]])paintOver(T[k],v,o);for(const k of['plaster','slab','tile','brick','floor','wallpaper','asph'])wear(T[k]);
// fake ambient occlusion: gradient decal (dark at the contact edge, fading out); dir 'up' = dark at bottom
const aoT={};const AOT=(soft=1)=>aoT[soft]||(aoT[soft]=tx(16,128,(x,w,h)=>{const g=x.createLinearGradient(0,h,0,0);g.addColorStop(0,'rgba(40,25,15,.55)');g.addColorStop(.35*soft,'rgba(40,25,15,.18)');g.addColorStop(1,'rgba(40,25,15,0)');x.fillStyle=g;x.fillRect(0,0,w,h);}));
LIB.ao=(P,w,h,p,o={})=>{const m=add(P,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:AOT(o.soft||1),transparent:true,depthWrite:false,fog:false}),p);m.castShadow=m.receiveShadow=false;m.renderOrder=2;if(o.rx!==undefined)m.rotation.x=o.rx;if(o.ry!==undefined)m.rotation.y=o.ry;if(o.rz!==undefined)m.rotation.z=o.rz;return m;};
const vigT={};const VIG=(k=1)=>vigT[k]||(vigT[k]=tx(256,256,(x,w,h)=>{const g=x.createRadialGradient(w/2,h*.45,w*.18,w/2,h/2,w*.75);g.addColorStop(0,'rgba(40,25,15,0)');g.addColorStop(.6,`rgba(40,25,15,${.12*k})`);g.addColorStop(1,`rgba(30,18,10,${.42*k})`);x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){x.fillStyle=`rgba(${rnd()<.5?'255,250,235':'60,40,25'},${.04+rnd()*.05})`;x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(8,30),R(4,14),rnd()*3,0,7);x.fill();}}));
// big-surface light falloff: soft darker edges + colour noise over a whole wall / floor / facade face
LIB.vignette=(P,w,h,p,o={})=>{const m=add(P,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:VIG(o.k||1),transparent:true,depthWrite:false,fog:false}),p);m.castShadow=m.receiveShadow=false;m.renderOrder=1;if(o.rx!==undefined)m.rotation.x=o.rx;if(o.ry!==undefined)m.rotation.y=o.ry;return m;};
const streakT=tx(64,128,(x,w,h)=>{for(let i=0;i<6;i++){const sx=R(8,w-8),l=R(.4,1)*h;const g=x.createLinearGradient(0,0,0,l);g.addColorStop(0,'rgba(70,50,35,.35)');g.addColorStop(1,'rgba(70,50,35,0)');x.fillStyle=g;x.fillRect(sx,0,R(2,6),l);}});
// ---------- rich toon trees: leafy clumps (light top / dark bottom), leaf-edge cards on the silhouette, visible branches
const clusterT=tx(256,256,(x,w,h)=>{const L=[];for(let i=0;i<70;i++){const a=rnd()*2*PI,r=Math.sqrt(rnd())*100;L.push([w/2+Math.cos(a)*r,h/2+Math.sin(a)*r*.9,rnd()*2*PI,R(14,24)]);}L.sort((a,b)=>a[1]-b[1]);
  for(const[px,py,an,sz]of L){x.save();x.translate(px,py);x.rotate(an);x.beginPath();x.moveTo(0,-sz);x.quadraticCurveTo(sz*.75,0,0,sz);x.quadraticCurveTo(-sz*.75,0,0,-sz);x.fillStyle=`hsl(${95+rnd()*25},${50+rnd()*20}%,${40+rnd()*22}%)`;x.fill();x.strokeStyle='#18240f';x.lineWidth=3;x.stroke();x.strokeStyle='rgba(255,255,220,.35)';x.lineWidth=1.5;x.beginPath();x.moveTo(0,-sz*.8);x.lineTo(0,sz*.8);x.stroke();x.restore();}});
const clumpGeo=(r)=>{const g=new THREE.IcosahedronGeometry(r,3),a=g.attributes.position,col=[];for(let i=0;i<a.count;i++){const v=new THREE.Vector3().fromBufferAttribute(a,i),n=1+.05*Math.sin(v.x/r*5+v.y/r*3)*Math.cos(v.z/r*4);v.multiplyScalar(n);a.setXYZ(i,v.x,v.y,v.z);const u=(v.y/r+1)/2;col.push(.55+.5*u,.62+.45*u,.42+.3*u);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;};
const leafMat={};const LM=(c)=>leafMat[c]||(leafMat[c]=new THREE.MeshToonMaterial({color:c,map:T.leaf,vertexColors:true,gradientMap:TGR}));
const cardMat={};const CM=(c)=>cardMat[c]||(cardMat[c]=new THREE.MeshToonMaterial({color:c,map:clusterT,gradientMap:TGR,alphaTest:.5,side:THREE.DoubleSide}));
LIB.canopy=(P,clumps,o={})=>{const base=o.col||PK([0x6fb84a,0x5fae44,0x7cc255,0x5a9e3c]);for(const[cx,cy,cz,r]of clumps){const m=add(P,clumpGeo(r),LM(base),[cx,cy,cz]);m.add(new THREE.Mesh(m.geometry,OUTM));m.children[0].scale.setScalar(1+.05/r*.6);
    const nc=o.cards??Math.round(9+r*14);for(let i=0;i<nc;i++){const th=rnd()*2*PI,ph=i%3?PI/2+R(-.55,.35):Math.acos(R(-.3,1)),n=new THREE.Vector3(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th));const up=(n.y+1)/2;
      const cd=add(P,new THREE.PlaneGeometry(r*1.1,r*1.1),CM(new THREE.Color(base).multiplyScalar(.7+.55*up).getHex()),[cx+n.x*r*.92,cy+n.y*r*.92,cz+n.z*r*.92]);cd.lookAt(cd.position.x+n.x,cd.position.y+n.y,cd.position.z+n.z);cd.rotateZ(rnd()*6);cd.castShadow=false;}}};
LIB.tree=(P,x,z,o={})=>{const g=N(P,x,z,o),s=o.ts||1,h=(o.h||2.2)*s;const tr=C(g,.08*s,.14*s,h,0x8a6a48,[0,h/2,0],T.bark);C(g,.2*s,.25*s,.12*s,0x7a5a3a,[0,.06*s,0],T.bark,O,8);const cl=[];
  const nb=o.branches||5;for(let i=0;i<nb;i++){const a=i*2*PI/nb+R(-.3,.3),y0=h*R(.55,.9),L=R(.5,.9)*s,end=[Math.cos(a)*L,y0+L*R(.4,.8),Math.sin(a)*L];rod(g,[0,y0,0],end,.045*s,0x8a6a48,O,.025*s,7,T.bark);cl.push([end[0],end[1]+.15*s,end[2],R(.38,.55)*s]);}
  cl.push([0,h+.35*s,0,.62*s]);for(let i=0;i<(o.extra??8);i++){const a=rnd()*2*PI,rr=R(.3,.6);cl.push([Math.cos(a)*rr*s,h+R(.0,.85)*s,Math.sin(a)*rr*s,R(.28,.42)*s]);}LIB.canopy(g,cl,o);return g;};
LIB.bush=(P,x,z,o={})=>{const g=N(P,x,z,o),s=o.bs||1,cl=[];const n=o.n||5;for(let i=0;i<n;i++)cl.push([R(-.35,.35)*s*(o.w||1),R(.22,.4)*s,R(-.2,.2)*s,R(.22,.32)*s]);LIB.canopy(g,cl,{...o,cards:o.cards??6});if(o.flowers)for(let i=0;i<10;i++){const c=cl[i%n];const a=rnd()*2*PI;S(g,.03*s,PK([0xff5d73,0xffd24a,0xffffff,0xff9ec4]),[c[0]+Math.cos(a)*c[3]*.9,c[1]+R(0,.2)*s,c[2]+Math.sin(a)*c[3]*.9],null,.006);}return g;};
LIB.hedge=(P,x,z,o={})=>{const g=N(P,x,z,o),L=o.l||3,cl=[];for(let i=0;i<L/.35;i++)cl.push([-L/2+i*.35+R(-.05,.05),R(.35,.5),R(-.1,.1),R(.25,.33)]);LIB.canopy(g,cl,{col:o.col||0x4f9a3a,cards:5});return g;};
const stripeT={};const STR=(a,b,n=8,hz=0)=>stripeT[a+b+n+hz]||(stripeT[a+b+n+hz]=tx(256,256,(x,w,h)=>{for(let i=0;i<n;i++){x.fillStyle=i%2?b:a;if(hz)x.fillRect(0,i*h/n,w,h/n);else x.fillRect(i*w/n,0,w/n,h);}x.globalCompositeOperation='multiply';x.drawImage(T.fabric.image,0,0,w,h);x.globalCompositeOperation='source-over';}));
const TXT=(w,h,bg,lines,ink='#fff',font='Anton')=>tx(w,h,(x)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';for(const[t,y,s,c]of lines){x.font=`${s}px ${font}`;x.fillStyle=c||ink;x.fillText(t,w/2,y);}});
T.screen=[0,1,2].map(v=>tx(256,192,(x,w,h)=>{x.fillStyle=['#14304f','#1d2433','#0f3d3a'][v];x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(0,0,w,16);for(const[c,dx]of[['#ff5f56',8],['#ffbd2e',20],['#27c93f',32]]){x.fillStyle=c;x.beginPath();x.arc(dx,8,4,0,7);x.fill();}
  if(v===1){x.strokeStyle='#4fd1ff';x.lineWidth=4;x.beginPath();for(let i=0;i<10;i++)x.lineTo(20+i*24,150-i*10-rnd()*30);x.stroke();for(let i=0;i<8;i++){x.fillStyle=PK(['#ffcc4d','#ff6b8b','#7ee081']);const bh=20+rnd()*60;x.fillRect(24+i*28,180-bh,16,bh);}}
  else for(let i=0;i<14;i++){let px=12+(i%4?16:0);for(let j=0;j<3+rnd()*4;j++){const l=10+rnd()*40;x.fillStyle=PK(['#7ee081','#ffcc4d','#ff6b8b','#9ecbff','#ffffff']);x.fillRect(px,24+i*11,l,6);px+=l+6;}}}));
T.keys=tx(256,96,(x,w,h)=>{x.fillStyle='#3a3d44';x.fillRect(0,0,w,h);for(let r=0;r<5;r++)for(let q=0;q<15;q++){x.fillStyle='#e9e9ee';x.fillRect(4+q*16.8,4+r*18,13,14);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(4+q*16.8,15+r*18,13,3);}x.fillStyle='#e9e9ee';x.fillRect(60,94-18,130,14);});
T.board=tx(512,320,(x,w,h)=>{x.fillStyle='#fbfbf8';x.fillRect(0,0,w,h);x.lineCap='round';x.lineJoin='round';const pen=(c,lw)=>{x.strokeStyle=c;x.lineWidth=lw;};
  pen('#1f5fbf',5);x.strokeRect(30,40,110,60);x.strokeRect(220,40,110,60);x.strokeRect(125,170,120,60);x.beginPath();x.moveTo(140,70);x.lineTo(215,70);x.moveTo(85,100);x.lineTo(160,165);x.moveTo(275,100);x.lineTo(215,165);x.stroke();
  for(const[a,b]of[[208,64],[208,76]]){x.beginPath();x.moveTo(215,70);x.lineTo(a,b);x.stroke();}
  pen('#d23a3a',6);x.beginPath();x.ellipse(185,200,90,46,.05,0,7);x.stroke();pen('#222',4);for(let i=0;i<4;i++){x.beginPath();let px=370;x.moveTo(px,50+i*28);for(let j=0;j<10;j++){px+=11;x.lineTo(px,50+i*28+(j%2?-5:4));}x.stroke();}
  pen('#2a8a3a',5);x.beginPath();x.moveTo(360,290);x.lineTo(360,180);x.moveTo(360,290);x.lineTo(490,290);x.stroke();x.beginPath();x.moveTo(365,280);x.bezierCurveTo(400,270,430,230,485,190);x.stroke();
  pen('#222',4);for(let i=0;i<3;i++){x.beginPath();x.moveTo(40,260+i*20);x.lineTo(40+R(40,90),260+i*20);x.stroke();}x.fillStyle='#222';x.font='bold 34px sans-serif';x.fillText('?!',150,150);});
T.news=tx(256,320,(x,w,h)=>{x.fillStyle='#f3efe4';x.fillRect(0,0,w,h);x.fillStyle='#222';x.font='bold 30px serif';x.textAlign='center';x.fillText('DAILY NEWS',w/2,34);x.fillRect(10,42,w-20,3);x.font='bold 24px sans-serif';x.fillText('BIG STORY!',w/2,74);
  x.fillStyle='#9aa0a8';x.fillRect(14,88,110,80);x.fillStyle='#6f7680';x.beginPath();x.arc(70,140,22,0,7);x.fill();for(let c=0;c<2;c++)for(let i=0;i<9;i++){x.fillStyle='rgba(40,40,40,.55)';x.fillRect(134+c*0,92+i*9,R(70,110),4);}for(let c=0;c<3;c++)for(let i=0;i<14;i++){x.fillStyle='rgba(40,40,40,.5)';x.fillRect(14+c*80,180+i*9,R(50,70),4);}});
T.menu=tx(384,512,(x,w,h)=>{x.fillStyle='#24302b';x.fillRect(0,0,w,h);speck(x,w,h,60,['#ffffff'],10,40,.02,.05);x.fillStyle='#fff';x.textAlign='center';x.font='64px Anton';x.fillText('MENU',w/2,70);x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=3;x.beginPath();x.moveTo(60,92);x.lineTo(w-60,92);x.stroke();
  const it=[['BURGER','4.50'],['FRIES','2.00'],['PIE','3.25'],['SHAKE','3.00'],['COFFEE','1.00'],['PANCAKES','4.00']];x.font='34px Anton';it.forEach(([a,b],i)=>{x.textAlign='left';x.fillStyle=['#fff','#ffd36b','#ff9a8a'][i%3];x.fillText(a,30,150+i*56);x.textAlign='right';x.fillStyle='#fff';x.fillText(b,w-30,150+i*56);x.fillStyle='rgba(255,255,255,.35)';for(let d=170;d<w-110;d+=12)x.fillRect(d,146+i*56,4,4);});
  x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(w/2,h-50,22,0,PI);x.stroke();x.beginPath();x.moveTo(w/2-30,h-50);x.lineTo(w/2+30,h-50);x.stroke();x.beginPath();x.arc(w/2+28,h-44,8,-PI/2,PI/2);x.stroke();});
T.spine=tx(64,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,20,w,8);x.fillRect(0,h-30,w,8);x.fillStyle='rgba(255,255,255,.7)';x.fillRect(14,70,w-28,90);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,0,6,h);});
T.label=tx(128,64,(x,w,h)=>{x.fillStyle='#f6efd9';x.fillRect(0,0,w,h);x.strokeStyle='#8a3a2a';x.lineWidth=4;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#8a3a2a';x.fillRect(30,26,68,8);x.fillRect(40,40,48,5);});
T.clock=tx(128,128,(x,w,h)=>{x.fillStyle='#fffdf6';x.fillRect(0,0,w,h);x.fillStyle='#222';for(let i=0;i<12;i++){const a=i*PI/6;x.fillRect(64+Math.cos(a)*50-3,64+Math.sin(a)*50-3,6,6);}x.strokeStyle='#222';x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(64,64);x.lineTo(64,28);x.moveTo(64,64);x.lineTo(92,74);x.stroke();x.strokeStyle='#d23a3a';x.lineWidth=2;x.beginPath();x.moveTo(64,64);x.lineTo(40,100);x.stroke();});
const posterT=[['#ffcc4d','#1f5fbf','GO!'],['#ff6b8b','#fff','TEAM'],['#7ee081','#1d3b2a','IDEAS'],['#9ecbff','#d23a3a','SALE']].map(([a,b,t])=>tx(192,256,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.fillStyle=b;x.beginPath();x.arc(w/2,110,60,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(w/2+18,95,18,0,7);x.fill();x.fillStyle=b;x.font='54px Anton';x.textAlign='center';x.fillText(t,w/2,226);}));
LIB.T=T;LIB.stripes=STR;LIB.text=TXT;
// ink-edged plant leaves / palm fronds drawn on canvas (cards)
const frondT=tx(512,160,(x,w,h)=>{x.lineJoin='round';const n=26;for(let i=0;i<n;i++){const u=i/n,px=20+u*470,l=(60-46*u*u)*(i<2?.6:1);for(const s of[-1,1]){x.beginPath();x.moveTo(px,h/2);x.quadraticCurveTo(px+l*.5,h/2+s*l*.55,px+l*.95,h/2+s*l*.85);x.quadraticCurveTo(px+l*.4,h/2+s*l*.3,px+16,h/2);x.closePath();x.fillStyle=`hsl(${105+rnd()*20},${55+rnd()*15}%,${32+rnd()*14}%)`;x.fill();x.strokeStyle='#1a2a12';x.lineWidth=3;x.stroke();}}
  x.strokeStyle='#3d5a1e';x.lineWidth=7;x.beginPath();x.moveTo(10,h/2);x.lineTo(500,h/2);x.stroke();});
const leafT=tx(128,256,(x,w,h)=>{x.beginPath();x.moveTo(w/2,h-4);x.bezierCurveTo(0,h*.6,w*.1,h*.15,w/2,4);x.bezierCurveTo(w*.9,h*.15,w,h*.6,w/2,h-4);x.fillStyle='#4f9a3a';x.fill();x.lineWidth=6;x.strokeStyle='#1a2a12';x.stroke();x.strokeStyle='#8fcf6a';x.lineWidth=4;x.beginPath();x.moveTo(w/2,h-8);x.lineTo(w/2,20);x.stroke();});
const dgrassT=tx(256,256,(x,w,h)=>{for(let i=0;i<34;i++){const bx=20+rnd()*(w-40),hh=h*(.4+rnd()*.58),c=`hsl(${70+rnd()*30},${40+rnd()*25}%,${38+rnd()*22}%)`;x.beginPath();x.moveTo(bx-5,h);x.quadraticCurveTo(bx+R(-20,20),h-hh*.6,bx+R(-34,34),h-hh);x.quadraticCurveTo(bx+R(-8,8),h-hh*.5,bx+5,h);x.fillStyle=c;x.fill();x.strokeStyle='rgba(30,40,15,.8)';x.lineWidth=2;x.stroke();}});
// ---------- STREET
LIB.lampPost=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x2f4a3a,gold=0xd9b54a;C(g,.17,.22,.3,c,[0,.15,0],T.metal,O,8);C(g,.12,.17,.16,c,[0,.38,0],T.metal,O,8);C(g,.055,.08,3.1,c,[0,1.98,0],T.metal);C(g,.09,.09,.07,gold,[0,1.3,0]);C(g,.07,.07,.06,gold,[0,3.35,0]);
  C(g,.07,.17,.12,c,[0,3.5,0],T.metal,O,6);const gl=C(g,.21,.14,.42,E(0xffe39a,.8),[0,3.77,0],null,O,6);for(let i=0;i<6;i++){const a=i*PI/3+PI/6;rod(g,[Math.cos(a)*.145,3.56,Math.sin(a)*.145],[Math.cos(a)*.215,3.98,Math.sin(a)*.215],.012,c,0,.012,5);}
  C(g,.02,.3,.22,c,[0,4.1,0],T.metal,O,6);S(g,.045,gold,[0,4.25,0]);if(o.arm!==false){rod(g,[0,3.0,0],[.42,3.05,0],.025,c);C(g,.11,.11,.36,0x8a2a2a,[.33,2.75,.0],T.fabric).scale.set(1,1,.15);}return g;};
LIB.mailbox=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x2456a8;for(const sx of[-.16,.16])for(const sz of[-.14,.14])B(g,.05,.38,.05,0x1c3d7a,[sx,.19,sz]);B(g,.5,.58,.46,c,[0,.67,0],T.metal);const top=C(g,.25,.25,.46,c,[0,.96,0],T.metal);top.rotation.x=PI/2;top.scale.set(1,1,.92);
  B(g,.34,.05,.06,0x1a1a1a,[0,.98,.225],null,.008);B(g,.5,.04,.48,0x1c3d7a,[0,.39,0]);D(g,.26,.2,TXT(128,96,'#2456a8',[['US MAIL',50,30,'#fff']]),[0,.66,.231]);B(g,.06,.12,.04,0xd9d9d9,[.18,.8,.24],null,.006);return g;};
LIB.bench=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.6,iron=0x2a2e33,wood=o.col||0xb97a45;for(const sx of[-1,1]){const k=sx*(w/2-.12);rod(g,[k,0,.18],[k,.42,.12],.03,iron);rod(g,[k,0,-.18],[k,.42,-.14],.03,iron);rod(g,[k,.42,-.17],[k,.95,-.3],.03,iron);rod(g,[k,.42,.2],[k,.62,.22],.025,iron);B(g,.06,.04,.42,iron,[k,.63,0]);}
  for(let i=0;i<4;i++)B(g,w,.04,.09,wood,[0,.44,.15-i*.1],T.grain);for(let i=0;i<3;i++){const s=B(g,w,.09,.035,wood,[0,.6+i*.13,-.2-i*.04],T.grain);s.rotation.x=-.3;}return g;};
LIB.hydrant=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xd8322a,cap=o.cap||0xf2c230,nut=0x8a8f96;const pt=tx(128,128,(q,w,h)=>{q.fillStyle='#fff';q.fillRect(0,0,w,h);for(let i=0;i<w;i+=16){q.fillStyle='rgba(0,0,0,.10)';q.fillRect(i,0,6,h);q.fillStyle='rgba(255,255,255,.35)';q.fillRect(i+8,0,2,h);}speck(q,w,h,40,['#5a4a40','#b0a090'],1,4,.3,.6);q.fillStyle='rgba(90,60,40,.35)';for(let i=0;i<6;i++)q.fillRect(rnd()*w,h-20-rnd()*30,4+rnd()*8,3);});
  B(g,.36,.04,.36,0x9a948a,[0,.02,0],T.grime,.01);C(g,.16,.17,.06,c,[0,.07,0],pt);for(let i=0;i<6;i++){const a=i*PI/3;C(g,.018,.018,.03,nut,[Math.cos(a)*.15,.11,Math.sin(a)*.15],null,.005,6);}
  C(g,.115,.125,.36,c,[0,.28,0],pt);TO(g,.122,.018,c,[0,.18,0],.008).rotation.x=PI/2;TO(g,.118,.018,c,[0,.42,0],.008).rotation.x=PI/2;C(g,.14,.13,.05,c,[0,.48,0],pt);for(let i=0;i<8;i++){const a=i*PI/4;C(g,.014,.014,.025,nut,[Math.cos(a)*.13,.51,Math.sin(a)*.13],null,.004,6);}
  LA(g,[[0,0],[.125,0],[.12,.05],[.09,.1],[.04,.13],[0,.135]],cap,[0,.505,0],pt);C(g,.022,.03,.04,nut,[0,.655,0],null,.006,5);C(g,.035,.035,.012,nut,[0,.64,0],null,.004,5);
  for(const s of[-1,1]){const n=C(g,.05,.055,.09,c,[s*.15,.34,0],pt);n.rotation.z=PI/2;const cp=C(g,.058,.058,.05,cap,[s*.21,.34,0]);cp.rotation.z=PI/2;const hx=C(g,.03,.03,.04,nut,[s*.25,.34,0],null,.006,5);hx.rotation.z=PI/2;}
  const f=C(g,.07,.075,.08,c,[0,.32,.13],pt);f.rotation.x=PI/2;const fc=C(g,.08,.08,.05,cap,[0,.32,.19]);fc.rotation.x=PI/2;C(g,.035,.035,.04,nut,[0,.32,.23],null,.006,5).rotation.x=PI/2;
  const ch=[];for(let i=0;i<=10;i++){const u=i/10;ch.push(new THREE.Vector3(.21-u*.21,.31-Math.sin(u*PI)*.08,u*.19));}add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ch),20,.006,4),TT(0x6a6f76));return g;};
const bagT=tx(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.lineCap='round';for(let i=0;i<14;i++){const sx=rnd()*w,sy=rnd()*h,l=R(15,45);x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=R(1.5,3);x.beginPath();x.moveTo(sx,sy);x.quadraticCurveTo(sx+R(-10,10),sy+l/2,sx+R(-6,6),sy+l);x.stroke();x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=R(1.5,3.5);x.beginPath();x.moveTo(sx+4,sy+3);x.quadraticCurveTo(sx+4+R(-10,10),sy+l/2,sx+R(-2,8),sy+l-4);x.stroke();}});
LIB.trashBag=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x2e3038,s=o.bs||1;const body=G(g,[0,0,0]);body.rotation.y=R(0,6);
  const lump=(r,p,sc)=>{const m=add(body,clumpGeo(r),TT(c,bagT),p);m.geometry.deleteAttribute('color');m.scale.set(...sc);m.add(new THREE.Mesh(m.geometry,OUTM));m.children[0].scale.setScalar(1.05);return m;};
  lump(.24*s,[0,.19*s,0],[1.05,.78,.95]);lump(.15*s,[.12*s,.14*s,.08*s],[1,.8,1]);lump(.14*s,[-.1*s,.12*s,-.06*s],[1,.85,1]);
  LA(body,[[0,0],[.08*s,0],[.035*s,.06*s],[.025*s,.09*s],[0,.1*s]],c,[0,.34*s,0],bagT);S(body,.03*s,c,[0,.43*s,0],bagT,.006);for(const sg of[-1,1]){const e=S(body,.035*s,c,[sg*.04*s,.47*s,0],bagT,.006,[1.4,.5,.6]);e.rotation.z=sg*.6;}return g;};
LIB.trashCan=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x7c8a96;LA(g,[[0,0],[.24,0],[.28,.78],[.3,.8],[.3,.83],[0,.83]],c,[0,0,0],T.metal);for(const y of[.18,.4,.62])TO(g,.255+y*.05,.012,0x5f6b75,[0,y,0],0).rotation.x=PI/2;
  if(o.bag!==false){const b=S(g,.3,0x26272c,[0,.86,0],T.grime,O,[1,.55,1]);for(let i=0;i<5;i++)S(g,R(.04,.08),PK([0xf2efe4,0xe0a85a,0x8fbf4f,0xd8322a]),[R(-.15,.15),.98,R(-.12,.12)],null,.008);LA(g,[[0,0],[.06,0],[.03,.07],[.07,.14],[0,.14]],0x26272c,[.05,.99,.05]);}
  else{const l=C(g,.33,.33,.05,c,[.05,.86,0],T.metal);l.rotation.z=.25;}for(const s of[-1,1]){const h=TO(g,.06,.012,0x5f6b75,[s*.29,.66,0],O,PI);h.rotation.y=PI/2;}return g;};
LIB.newsStand=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xc62f2f;for(const sx of[-.16,.16])B(g,.04,.42,.04,0x333,[sx,.21,0]);B(g,.46,.06,.4,0x333,[0,.42,0]);B(g,.44,.5,.38,c,[0,.7,0],T.metal);B(g,.46,.05,.4,c,[0,.97,0]);B(g,.36,.3,.02,0x222,[0,.73,.19],null,.006);
  D(g,.3,.26,T.news,[0,.73,.202]);B(g,.08,.04,.03,0xd9d9d9,[.12,.92,.2],null,.005);B(g,.3,.12,.02,0xe0e0e0,[0,.53,.195],null,.005);D(g,.36,.08,TXT(256,64,'#ffffff',[['NEWS',34,44,'#c62f2f']]),[0,.53,.206]);
  if(o.bundle!==false){const p=G(g,[.32,0,.15]);for(let i=0;i<4;i++){const s=B(p,.26,.04,.34,0xf0ece0,[0,.02+i*.04,0],T.news,.006);s.rotation.y=R(-.15,.15);}rod(p,[-.13,.17,0],[.13,.17,0],.008,0xc9a35e,0);}return g;};
LIB.cone=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xff6a1a;B(g,.36,.04,.36,c,[0,.02,0]);C(g,.025,.13,.56,c,[0,.32,0]);C(g,.068,.096,.1,0xffffff,[0,.3,0],null,0);C(g,.045,.062,.07,0xffffff,[0,.45,0],null,0);return g;};
LIB.bicycle=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x2aa1a8,k=0x1c1c1c,ch=0xc9ced6,r=.33;const H=[[-.52,r,0],[.52,r,0]];
  for(const h of H){TO(g,r,.03,k,h);TO(g,r-.04,.012,ch,h,0);for(let i=0;i<8;i++){const a=i*PI/8;rod(g,[h[0]+Math.cos(a)*(r-.04),r+Math.sin(a)*(r-.04),0],[h[0]-Math.cos(a)*(r-.04),r-Math.sin(a)*(r-.04),0],.004,ch,0,.004,4);}C(g,.03,.03,.08,ch,h,null,.008).rotation.x=PI/2;}
  const bb=[-.06,.3,0],st=[-.2,.82,0],ht=[.36,.86,0],hb=[.41,.7,0];rod(g,bb,st,.025,c);rod(g,st,ht,.022,c);rod(g,bb,hb,.026,c);rod(g,ht,hb,.028,c);rod(g,bb,H[0],.018,c);rod(g,st,H[0],.016,c);rod(g,hb,[.52,r,.03],.016,c);rod(g,hb,[.52,r,-.03],.016,c);
  rod(g,st,[-.23,.95,0],.014,ch);const sa=S(g,.08,0x3a2a20,[-.22,.98,0],null,O,[1.4,.35,.8]);rod(g,ht,[.33,1.02,0],.016,ch);rod(g,[.33,1.02,-.24],[.33,1.02,.24],.014,ch);for(const s of[-1,1])C(g,.022,.022,.1,0x3a2a20,[.33,1.02,s*.26],null,.008).rotation.x=PI/2;
  TO(g,.1,.012,ch,[-.06,.3,.04],0);rod(g,[-.06,.3,.06],[-.1,.18,.1],.01,ch,0);B(g,.08,.02,.05,k,[-.1,.17,.12],null,.006);rod(g,[-.06,.3,-.06],[-.02,.42,-.1],.01,ch,0);B(g,.08,.02,.05,k,[-.02,.43,-.12],null,.006);
  if(o.basket!==false){const bk=G(g,[.6,.92,0]);B(bk,.26,.18,.32,0xc99a52,[0,0,0],T.plank);S(bk,.06,0xe0241b,[.04,.11,.05],null,.008);S(bk,.05,0xf2c230,[-.05,.11,-.06],null,.008);rod(g,[.52,r,0],[.55,.84,0],.008,ch,0);}
  rod(g,[-.52,r,-.04],[-.62,0,-.18],.01,ch,0);g.rotation.x=0;return g;};
LIB.awning=(P,x,y,z,w=2.4,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const t=STR(o.a||'#e53935',o.b||'#fff6e6',Math.round(w*4));const d=o.d||.9,dr=.45;const sl=add(g,new THREE.PlaneGeometry(w,Math.hypot(d,dr)),TT(0xffffff,t,{side:THREE.DoubleSide}),[0,-dr/2,d/2]);sl.rotation.x=-PI/2+Math.atan2(dr,d);
  B(g,w+.04,.05,.06,0x3a3a3a,[0,0,0]);const n=Math.round(w*5);for(let i=0;i<n;i++){const s=add(g,new THREE.CircleGeometry(w/n/2,12,PI,PI),TT(i%2?(o.b?+('0x'+o.b.slice(1)):0xfff6e6):(o.a?+('0x'+o.a.slice(1)):0xe53935),null,{side:THREE.DoubleSide}),[-w/2+(i+.5)*w/n,-dr,d+.002]);s.castShadow=false;}
  const ln=add(g,new THREE.BoxGeometry(w,.015,.015),OUTM,[0,-dr,d+.004]);for(const s of[-1,1])rod(g,[s*w/2,0,0],[s*w/2,-dr,d],.012,0x3a3a3a,0);return g;};
LIB.pottedPlant=(P,x,z,o={})=>{const g=N(P,x,z,o),k=o.kind||'bush',pc=o.pot||0xc0643a,s=o.ps||1;LA(g,[[0,0],[.15*s,0],[.2*s,.3*s],[.23*s,.31*s],[.23*s,.37*s],[0,.37*s]],pc,[0,0,0],T.grime);C(g,.19*s,.19*s,.02,0x4a2e1c,[0,.36*s,0],null,0);
  if(k==='bush'){const cl=[];for(let i=0;i<5;i++){const a=rnd()*2*PI,rr=rnd()*.1*s;cl.push([Math.cos(a)*rr,.47*s+rnd()*.22*s,Math.sin(a)*rr,R(.11,.15)*s]);}LIB.canopy(g,cl,{cards:4});if(o.flowers!==false)for(let i=0;i<7;i++){const a=rnd()*2*PI;S(g,.035*s,o.fc||PK([0xff5d73,0xffd24a,0xffffff]),[Math.cos(a)*.18*s,.5*s+rnd()*.25*s,Math.sin(a)*.18*s],null,.008);}}
  else if(k==='tall'){const n=12;for(let i=0;i<n;i++){const m=card(g,.22*s,R(.6,1.0)*s,leafT,[0,0,0]);m.geometry.translate(0,m.geometry.parameters.height/2,0);m.position.y=.35*s;m.rotation.set(R(-.35,.35),i*PI/n*2+R(0,.4),R(-.35,.35));}}
  else if(k==='fern'){for(let i=0;i<10;i++){const m=card(g,.7*s,.22*s,frondT,[0,.36*s,0]);m.geometry.translate(.35*s,0,0);m.rotation.set(0,i*.63,0);m.rotateZ(R(.35,.8));}}
  else{for(let i=0;i<6;i++){const m=add(g,new THREE.ConeGeometry(.05*s,R(.5,.9)*s,4),TT(0x3f8a34,T.leaf),[R(-.08,.08)*s,.36*s,R(-.08,.08)*s]);m.geometry.translate(0,m.geometry.parameters.height/2,0);m.rotation.set(R(-.2,.2),R(0,3),R(-.2,.2));m.add(new THREE.Mesh(m.geometry,OUTM));m.children[0].scale.set(1.2,1.02,1.2);}}return g;};
LIB.crate=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||.55,h=o.h||.42,c=o.col||0xc4914f;for(let i=0;i<3;i++)B(g,w,h/3-.012,w,c,[0,h/6+i*h/3,0],T.grain,.008);for(const sx of[-1,1])for(const sz of[-1,1])B(g,.05,h,.05,0x8a5a2b,[sx*(w/2-.02),h/2,sz*(w/2-.02)],T.grain,.008);
  if(o.fruit){for(let i=0;i<9;i++)S(g,.075,o.fruit,[(i%3-1)*.15+R(-.02,.02),h+.03,(Math.floor(i/3)-1)*.15+R(-.02,.02)],null,.01);}if(o.label)D(g,w*.6,w*.3,TXT(128,64,'#d9b98a',[[o.label,36,36,'#8a3a2a']]),[0,h*.55,w/2+.03]);return g;};
LIB.cardboard=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||.5,h=o.h||.36,d=o.d||.4;B(g,w,h,d,o.col||0xc9a06a,[0,h/2,0],T.grime);B(g,w+.002,.04,.1,0xd9c49a,[0,h,0],null,0);B(g,.1,h*.5,.002,0xd9c49a,[0,h*.75,d/2+.001],null,0);if(o.flap){for(const s of[-1,1]){const f=B(g,w,.01,d/2,o.col||0xc9a06a,[0,h,s*d/2],T.grime,.006);f.geometry.translate(0,0,s*d/4);f.rotation.x=s*.9;}}return g;};
LIB.trafficLight=(P,x,z,o={})=>{const g=N(P,x,z,o),c=0x3a3f46;C(g,.07,.09,3.2,c,[0,1.6,0],T.metal);B(g,.3,.86,.26,0xe7b416,[0,2.9,0],T.metal);for(let i=0;i<3;i++){const L=C(g,.09,.09,.03,i===o.on?E([0xff3b30,0xffcc00,0x34c759][i],1.2):TT([0x5a2222,0x5a4a1a,0x1f3a24][i]),[0,3.16-i*.26,.14]);L.rotation.x=PI/2;const vis=C(g,.11,.11,.1,c,[0,3.2-i*.26,.17],null,.006,12,true);vis.rotation.x=PI/2;vis.scale.z=.5;}
  B(g,.34,.18,.04,0xffffff,[0,2.2,.06],null,.008);D(g,.32,.16,TXT(128,64,'#2f6fbf',[['MAIN ST',34,30,'#fff']]),[0,2.2,.082]);return g;};
LIB.streetSign=(P,x,z,o={})=>{const g=N(P,x,z,o);C(g,.03,.03,2.4,0x8a9099,[0,1.2,0],T.metal);const s=add(g,new THREE.CircleGeometry(.24,24),TT(0xffffff,TXT(128,128,o.bg||'#d8322a',[[o.text||'STOP',66,40,'#fff']])),[0,2.2,.035]);C(g,.24,.24,.02,0xb0b4ba,[0,2.2,.02],T.metal,0,24).rotation.x=PI/2;const ring=TO(g,.24,.02,0xffffff,[0,2.2,.036],O);return g;};
LIB.car=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xe8533a;const sh=new THREE.Shape();sh.moveTo(-1,.18);sh.lineTo(-1,.55);sh.quadraticCurveTo(-.98,.62,-.85,.64);sh.lineTo(-.55,.66);sh.lineTo(-.38,.98);sh.quadraticCurveTo(-.3,1.04,-.15,1.04);sh.lineTo(.3,1.04);sh.quadraticCurveTo(.42,1.03,.5,.92);sh.lineTo(.66,.68);sh.lineTo(.92,.62);sh.quadraticCurveTo(1.02,.6,1.02,.48);sh.lineTo(1.02,.18);sh.closePath();
  const bg=new THREE.ExtrudeGeometry(sh,{depth:.86,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:3,curveSegments:8});const body=XO(g,bg,c,[0,0,0],T.metal,1.025);bg.computeBoundingBox();body.position.set(0,.6,0);
  const ws=new THREE.Shape();ws.moveTo(-.48,.69);ws.lineTo(-.34,.96);ws.quadraticCurveTo(-.28,1.0,-.16,1.0);ws.lineTo(.28,1.0);ws.quadraticCurveTo(.38,.99,.44,.9);ws.lineTo(.58,.69);ws.closePath();const wg=new THREE.ExtrudeGeometry(ws,{depth:.99,bevelEnabled:false});wg.translate(0,0,-.495+.43);const win=add(g,wg,TT(0xffffff,T.glass),[0,0,-.43]);
  B(g,.025,.33,1.0,c,[.07,.84,0],null,0);for(const[wx,wz]of[[-.62,.47],[.62,.47],[-.62,-.47],[.62,-.47]]){const w=C(g,.21,.21,.16,0x1f1f22,[wx,.21,wz]);w.rotation.x=PI/2;const hc=C(g,.11,.11,.17,0xd9dde3,[wx,.21,wz],T.metal,.006);hc.rotation.x=PI/2;}
  for(const s of[-1,1]){B(g,.08,.1,.98,0xd9dde3,[s*1.07,.3,0],T.metal);S(g,.07,s>0?E(0xfff4c0,.6):E(0xe53935,.6),[s*1.04,.55,.32],null,.01);S(g,.07,s>0?E(0xfff4c0,.6):E(0xe53935,.6),[s*1.04,.55,-.32],null,.01);}B(g,.12,.03,.03,0x222,[-.05,.7,.49],null,0);return g;};
LIB.streetTree=(P,x,z,o={})=>{const g=N(P,x,z,o),s=o.ts||1;B(g,.8,.03,.8,0x3a3d44,[0,.015,0],T.metal);C(g,.2,.2,.02,0x5a3a22,[0,.031,0],null,0);for(const a of[0,PI/2])for(const sg of[-1,1]){const p=[Math.cos(a)*.38*sg,0,Math.sin(a)*.38*sg];}LIB.tree(g,0,0,{ts:s*.9,h:1.9,cols:o.cols,col:o.col});return g;};
LIB.manhole=(P,x,z,o={})=>{const g=N(P,x,z,o);const m=add(g,new THREE.CircleGeometry(.32,24),TT(0x55585e,tx(128,128,(c,w,h)=>{c.fillStyle='#6a6d74';c.fillRect(0,0,w,h);c.strokeStyle='#3e4046';c.lineWidth=5;for(let r=16;r<64;r+=14){c.beginPath();c.arc(64,64,r,0,7);c.stroke();}for(let i=0;i<8;i++){c.beginPath();c.moveTo(64,64);c.lineTo(64+Math.cos(i*PI/4)*62,64+Math.sin(i*PI/4)*62);c.stroke();}})),[0,.006,0]);m.rotation.x=-PI/2;m.castShadow=false;return g;};
// ---------- OFFICE / LAB
LIB.mug=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||PK([0xffffff,0xd8322a,0x2f6fbf,0xf2c230]);LA(g,[[0,0],[.045,0],[.05,.11],[.042,.11],[.042,.02],[0,.02]],c,[0,0,0],null,.006);C(g,.042,.042,.005,0x4a2a14,[0,.095,0],null,0);const h=TO(g,.03,.008,c,[.05,.055,0],.005);return g;};
LIB.papers=(P,x,z,o={})=>{const g=N(P,x,z,o),n=o.n||6;for(let i=0;i<n;i++){const s=B(g,.3,.012,.4,PK([0xfbfaf5,0xf3f0e6,0xfff6c9,0xe9f2ff]),[R(-.02,.02),.006+i*.013,R(-.02,.02)],T.news,.004);s.rotation.y=R(-.25,.25);}return g;};
LIB.pens=(P,x,z,o={})=>{const g=N(P,x,z,o);C(g,.045,.04,.12,o.col||0x3a3d44,[0,.06,0],T.metal,.006);for(let i=0;i<5;i++)rod(g,[R(-.02,.02),.05,R(-.02,.02)],[R(-.05,.05),.2,R(-.05,.05)],.007,PK([0xd8322a,0x2f6fbf,0x222222,0xf2c230]),.004);return g;};
LIB.keyboard=(P,x,z,o={})=>{const g=N(P,x,z,o);B(g,.46,.025,.16,0x2a2c33,[0,.0125,0],null,.006);D(g,.44,.14,T.keys,[0,.026,0]).rotation.x=-PI/2;g.children[1].rotation.set(-PI/2,0,0);const m=S(g,.035,0x2a2c33,[.32,.015,.02],null,.006,[1,.5,1.4]);return g;};
LIB.monitor=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||.62,h=w*.6;B(g,.2,.02,.15,0x2a2c33,[0,.01,0],T.metal);B(g,.05,.28,.03,0x2a2c33,[0,.15,-.03],T.metal);B(g,w,h,.04,0x23252b,[0,.26+h/2,0],T.metal);D(g,w-.04,h-.04,T.screen[o.v??Math.floor(rnd()*3)],[0,.26+h/2,.021],0,0);
  if(o.notes!==false)for(let i=0;i<2;i++){const n=D(g,.06,.06,null,[w/2-.05-i*.07,.3+h,.022]);n.material=TT(PK([0xfff17a,0xff9ec4,0x9ef0ff]));n.rotation.z=R(-.2,.2);n.position.y=.24+h-.03;}return g;};
LIB.deskLamp=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x2aa1a8;C(g,.09,.1,.03,c,[0,.015,0]);const j1=[0,.03,0],j2=[.08,.32,0],j3=[.26,.42,0];rod(g,j1,j2,.012,c);rod(g,j2,j3,.012,c);S(g,.022,0x3a3d44,j2,null,.006);
  const sh=C(g,.03,.1,.13,c,[.3,.38,0],null,O,14,true);sh.rotation.z=-2.2;sh.material=TT(c,null,{side:THREE.DoubleSide});S(g,.03,E(0xfff4c0,1),[.33,.34,0],null,0);return g;};
LIB.desk=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.4,d=o.d||.7,h=.76,top=o.col||0xc99a62;B(g,w,.04,d,top,[0,h-.02,0],T.grain);for(const s of[-1,1])B(g,.04,h-.04,d-.06,0x8a9099,[s*(w/2-.04),(h-.04)/2,0],T.metal);B(g,w-.1,.3,.02,0x8a9099,[0,h-.2,-d/2+.06],T.metal);
  const dr=G(g,[w/2-.25,0,0]);B(dr,.38,h-.06,d-.1,0xa8aeb6,[0,(h-.06)/2,0],T.metal);for(let i=0;i<3;i++){B(dr,.34,.18,.01,0xbcc2ca,[0,.16+i*.22,(d-.1)/2+.005],null,.006);B(dr,.1,.02,.02,0x3a3d44,[0,.2+i*.22,(d-.1)/2+.02],null,.004);}
  if(o.clutter!==false){const y=h;LIB.monitor(g,-.1,-.15,{y});LIB.keyboard(g,-.1,.15,{y,ry:R(-.1,.1)});LIB.mug(g,.28,.2,{y});LIB.papers(g,-.5,.05,{y,ry:.3,n:4});LIB.pens(g,.4,-.1,{y});if(o.lamp!==false)LIB.deskLamp(g,-w/2+.12,-.2,{y,ry:-.4});}return g;};
LIB.filingCabinet=(P,x,z,o={})=>{const g=N(P,x,z,o),n=o.n||4,c=o.col||0x9aa4ae,h=n*.33+.06;B(g,.48,h,.6,c,[0,h/2,0],T.metal);for(let i=0;i<n;i++){const y=.05+.165+i*.33;B(g,.42,.29,.02,0xb8c0c9,[0,y,.305],T.metal,.007);B(g,.16,.025,.03,0x3a3d44,[0,y+.04,.325],null,.005);D(g,.1,.05,T.label,[0,y+.1,.317]);}
  if(o.top!==false){LIB.pottedPlant(g,-.08,-.05,{y:h,ps:.55});LIB.papers(g,.1,.05,{y:h,n:3,s:.6});}return g;};
LIB.officeChair=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x2a2f3a;for(let i=0;i<5;i++){const a=i*2*PI/5;rod(g,[0,.08,0],[Math.cos(a)*.3,.06,Math.sin(a)*.3],.02,0x3a3d44,.006);S(g,.035,0x1c1c1c,[Math.cos(a)*.3,.035,Math.sin(a)*.3],null,.006);}
  C(g,.03,.03,.36,0x8a9099,[0,.26,0],T.metal);B(g,.1,.04,.1,0x3a3d44,[0,.44,0]);const st=B(g,.5,.09,.48,c,[0,.5,0],T.fabric,O);rod(g,[0,.46,-.2],[0,.65,-.27],.02,0x3a3d44);const bk=B(g,.46,.56,.08,c,[0,.92,-.28],T.fabric);bk.rotation.x=-.12;
  for(const s of[-1,1]){rod(g,[s*.24,.5,-.05],[s*.26,.68,-.05],.015,0x3a3d44,.006);B(g,.06,.03,.26,0x1c1c1c,[s*.26,.69,0],null,.006);}return g;};
LIB.waterCooler=(P,x,z,o={})=>{const g=N(P,x,z,o);B(g,.34,.95,.34,0xeef0f2,[0,.475,0],T.metal);B(g,.36,.04,.36,0xd9dde3,[0,.97,0]);B(g,.2,.1,.12,0x3a3d44,[0,.6,.17]);for(const[s,c]of[[-1,0x2f6fbf],[1,0xd8322a]])B(g,.04,.05,.05,c,[s*.05,.68,.2],null,.006);B(g,.2,.02,.14,0x9aa4ae,[0,.44,.15]);
  LA(g,[[0,0],[.05,0],[.06,.04],[.15,.08],[.15,.38],[.11,.44],[.05,.46],[0,.46]],TT(0x8fd0ff,null,{emissive:0x2b6fa0,emissiveIntensity:.25}),[0,.99,0],null,O,18).scale.set(1,1,1);for(const y of[1.15,1.3])TO(g,.152,.008,0x6fb8f0,[0,y,0],0).rotation.x=PI/2;
  C(g,.04,.04,.3,0xffffff,[.2,.7,0],null,.006);return g;};
LIB.whiteboard=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.6,h=w*.62,y0=o.wall?0:.9;if(!o.wall){for(const s of[-1,1]){rod(g,[s*w/2,0,.25],[s*w/2,1.9,0],.02,0x8a9099);rod(g,[s*w/2,0,-.25],[s*w/2,1.9,0],.02,0x8a9099);}}
  B(g,w+.06,h+.06,.04,0xb8c0c9,[0,y0+h/2,0],T.metal);D(g,w,h,T.board,[0,y0+h/2,.021]);B(g,w*.6,.03,.07,0xb8c0c9,[0,y0+.02,.05]);for(let i=0;i<3;i++){const m=C(g,.012,.012,.12,[0x2f6fbf,0xd8322a,0x222222][i],[-.2+i*.15,y0+.05,.06],null,.004);m.rotation.z=PI/2;}return g;};
LIB.bookshelf=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.0,h=o.h||1.9,d=.32,n=o.n||5,c=o.col||0x9a6a3c;for(const s of[-1,1])B(g,.04,h,d,c,[s*(w/2-.02),h/2,0],T.grain);B(g,w,h,.02,c,[0,h/2,-d/2+.01],T.grain,0);
  for(let i=0;i<=n;i++)B(g,w-.04,.03,d,c,[0,.04+i*(h-.06)/n,0],T.grain,.008);const bc=[0xd8322a,0x2f6fbf,0xf2c230,0x3f8a34,0x7a3fa0,0xe8833a,0x2a2c33,0xf3efe4];
  for(let i=0;i<n;i++){const y=.055+i*(h-.06)/n,sh=(h-.06)/n-.04;let px=-w/2+.06;while(px<w/2-.1){if(rnd()<.12){px+=.12;continue;}const bw=R(.035,.07),bh=sh*R(.6,.92);if(px+bw>w/2-.05)break;const lean=rnd()<.08&&px+bh<w/2-.05;const b=B(g,bw,bh,R(.18,.24),PK(bc),[px+bw/2,y+bh/2,.02],T.spine,.006);if(lean){b.rotation.z=-.35;b.position.x+=.07;px+=.1;}px+=bw+.004;}}return g;};
LIB.printer=(P,x,z,o={})=>{const g=N(P,x,z,o);B(g,.46,.24,.38,0xe6e8eb,[0,.12,0],T.metal);B(g,.36,.03,.1,0x9aa4ae,[0,.2,.22]);B(g,.3,.01,.2,0xfbfaf5,[0,.24,.18],null,.004).rotation.x=-.2;B(g,.12,.04,.04,0x3a3d44,[.14,.22,.17]);S(g,.012,E(0x34c759,1),[.12,.245,.16],null,0);return g;};
LIB.wallClock=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const r=o.r||.22;const b=C(g,r,r,.05,o.col||0x2a2c33,[0,0,0]);b.rotation.x=PI/2;add(g,new THREE.CircleGeometry(r*.88,28),TT(0xffffff,T.clock),[0,0,.027]);return g;};
LIB.poster=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const w=o.w||.5,h=w*1.33;B(g,w+.05,h+.05,.03,o.frame||0x2a2c33,[0,0,0]);D(g,w,h,o.map||PK(posterT),[0,0,.016]);return g;};
LIB.ceilingLight=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);const w=o.w||1.2;B(g,w,.05,.32,0xd9dde3,[0,-.025,0]);B(g,w-.06,.012,.26,E(0xfffbe6,1.1),[0,-.055,0],null,0);return g;};
LIB.binSmall=(P,x,z,o={})=>{const g=N(P,x,z,o);LA(g,[[0,0],[.14,0],[.17,.34],[.15,.34],[.12,.02],[0,.02]],o.col||0x3a3d44,[0,0,0],T.metal);for(let i=0;i<3;i++)S(g,.05,0xfbfaf5,[R(-.06,.06),.3+i*.03,R(-.06,.06)],null,.006,[1,.8,1]);return g;};
LIB.plantTall=(P,x,z,o={})=>{const g=N(P,x,z,o);LA(g,[[0,0],[.18,0],[.24,.42],[0,.42]],o.pot||0xf3efe4,[0,0,0],T.grime);C(g,.22,.22,.02,0x4a2e1c,[0,.41,0],null,0);C(g,.03,.035,.9,0x7a5a3a,[0,.85,0],T.bark,.008);for(let i=0;i<24;i++){const m=card(g,.22,.42,leafT,[0,0,0]);m.geometry.translate(0,.21,0);m.position.set(0,R(.6,1.4),0);m.rotation.set(R(.5,1.3),i*2.4,0,'YXZ');}return g;};
// ---------- DINER / KITCHEN
LIB.stool=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xd8322a,ch=0xd9dde3;C(g,.17,.2,.04,ch,[0,.02,0],T.metal);C(g,.035,.035,.62,ch,[0,.33,0],T.metal);TO(g,.15,.012,ch,[0,.28,0],.006).rotation.x=PI/2;for(let i=0;i<4;i++){const a=i*PI/2;rod(g,[0,.28,0],[Math.cos(a)*.15,.28,Math.sin(a)*.15],.008,ch,0);}
  C(g,.2,.18,.04,ch,[0,.65,0],T.metal);C(g,.21,.21,.1,c,[0,.72,0],T.fabric);S(g,.21,c,[0,.77,0],T.fabric,O,[1,.18,1]);TO(g,.205,.012,0xffffff,[0,.72,0],0).rotation.x=PI/2;return g;};
LIB.counter=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||3,h=1.0,d=.6,c=o.col||0x2aa1a8;B(g,w,h-.06,d-.06,c,[0,(h-.06)/2,.02],T.grime);B(g,w+.06,.06,d+.06,o.top||0xf2efe6,[0,h-.03,0],T.grime);B(g,w+.08,.03,.02,0xd9dde3,[0,h-.05,d/2+.04],T.metal,.006);
  B(g,w,.07,.02,0xd9dde3,[0,h*.55,d/2-.03],T.metal,.006);B(g,w,.08,.03,0x2a2c33,[0,.04,d/2-.02],null,.006);const np=Math.floor(w/.6);for(let i=0;i<np;i++){B(g,.5,.28,.01,0x24898f,[-w/2+.3+i*w/np+.0,.25,d/2-.02],null,.006);}
  if(o.stools!==false)for(let i=0;i<np;i++)LIB.stool(g,-w/2+.3+i*w/np,d/2+.42,{ry:R(0,6)});if(o.stuff!==false){LIB.napkins(g,-w/2+.5,0,{y:h});LIB.condiments(g,-w/2+.8,.05,{y:h});LIB.cakeStand(g,w/2-.5,0,{y:h});LIB.mug(g,0,.1,{y:h,col:0xffffff});LIB.mug(g,.25,.05,{y:h,col:0xffffff});}return g;};
LIB.napkins=(P,x,z,o={})=>{const g=N(P,x,z,o);B(g,.14,.02,.08,0xd9dde3,[0,.01,0],T.metal,.005);for(const s of[-1,1])B(g,.14,.11,.01,0xd9dde3,[0,.07,s*.035],T.metal,.005);B(g,.12,.1,.05,0xffffff,[0,.07,0],null,0);return g;};
LIB.condiments=(P,x,z,o={})=>{const g=N(P,x,z,o);LA(g,[[0,0],[.03,0],[.032,.12],[.02,.15],[.008,.17],[0,.17]],0xd8322a,[0,0,0],null,.005);LA(g,[[0,0],[.03,0],[.032,.12],[.02,.15],[.008,.17],[0,.17]],0xf2c230,[.08,0,0],null,.005);
  for(const[px,c]of[[.15,0xffffff],[.2,0x3a3d44]]){LA(g,[[0,0],[.022,0],[.025,.07],[0,.07]],TT(0xdff2ff),[px,0,.02],null,.004);C(g,.024,.02,.025,0xd9dde3,[px,.082,.02],T.metal,.004);C(g,.02,.02,.04,c,[px,.03,.02],null,0);}return g;};
LIB.cakeStand=(P,x,z,o={})=>{const g=N(P,x,z,o);C(g,.06,.08,.02,0xe9f2ff,[0,.01,0],null,.005);C(g,.015,.015,.12,0xe9f2ff,[0,.08,0],null,.004);C(g,.17,.17,.015,0xe9f2ff,[0,.14,0],null,.005);const w=add(g,new THREE.CylinderGeometry(.14,.14,.09,24,1,false,0,PI*1.6),TT(0xf6d9a8),[0,.195,0]);
  w.add(new THREE.Mesh(new THREE.CylinderGeometry(.146,.146,.1,24,1,false,0,PI*1.6),OUTM));C(g,.142,.142,.02,0xffffff,[0,.25,0],null,.005);for(let i=0;i<5;i++)S(g,.016,0xd8322a,[Math.cos(i)*.09,.265,Math.sin(i)*.09],null,.004);
  const dome=add(g,new THREE.SphereGeometry(.19,20,10,0,2*PI,0,PI/2),new THREE.MeshToonMaterial({color:0xdff2ff,gradientMap:TGR,transparent:true,opacity:.28,depthWrite:false}),[0,.15,0]);dome.castShadow=false;S(g,.02,0xd9dde3,[0,.345,0],null,.005);return g;};
LIB.pot=(P,x,z,o={})=>{const g=N(P,x,z,o),r=o.r||.16,h=o.h||.22,c=o.col||0xc9ced6;LA(g,[[0,0],[r,0],[r,h],[r+.01,h+.01],[r-.01,h+.01],[r-.01,.01],[0,.01]],c,[0,0,0],T.metal);for(const s of[-1,1]){const hh=TO(g,.04,.01,0x2a2c33,[s*(r+.02),h*.8,0],.006,PI);hh.rotation.set(0,s>0?-PI/2:PI/2,0);hh.rotation.z=PI/2;}
  if(o.lid!==false){LA(g,[[0,0],[r+.01,0],[r*.4,.06],[0,.07]],c,[0,h+.005,0],T.metal);S(g,.025,0x2a2c33,[0,h+.085,0],null,.005);}else{C(g,r-.01,r-.01,.01,o.soup||0xe8833a,[0,h*.8,0],null,0);}if(o.steam){for(let i=0;i<3;i++){const s=S(g,R(.04,.07),0xffffff,[R(-.05,.05),h+.15+i*.12,R(-.05,.05)],null,0);s.material=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.45,depthWrite:false});s.castShadow=false;}}return g;};
LIB.pan=(P,x,z,o={})=>{const g=N(P,x,z,o),r=o.r||.15;LA(g,[[0,0],[r,0],[r+.03,.05],[r+.02,.055],[r-.01,.012],[0,.012]],o.col||0x2a2c33,[0,0,0],T.metal);B(g,.32,.025,.04,0x3a2a20,[r+.18,.04,0],T.grain,.006).rotation.z=.12;if(o.egg){C(g,.07,.07,.01,0xffffff,[0,.016,0],null,.004);S(g,.03,0xffc21a,[0,.022,0],null,.004,[1,.5,1]);}return g;};
LIB.stove=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||.9,c=o.col||0xe8e6e0;B(g,w,.86,.62,c,[0,.43,0],T.metal);B(g,w+.02,.04,.64,0x2a2c33,[0,.88,0]);for(const[bx,bz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const px=bx*w/4,pz=bz*.15;C(g,.1,.1,.02,0x1c1c1c,[px,.91,pz],null,.006);TO(g,.07,.008,0x5a5a5a,[px,.92,pz],0).rotation.x=PI/2;}
  B(g,w,.3,.06,c,[0,1.04,-.29],T.metal);for(let i=0;i<4;i++){const k=C(g,.035,.035,.03,0x2a2c33,[-w/2+.15+i*(w-.3)/3,.78,.32],null,.005);k.rotation.x=PI/2;}B(g,w*.8,.42,.02,0x2a2c33,[0,.42,.31],null,.008);B(g,w*.6,.24,.02,E(0xff9a3a,.35),[0,.44,.322],null,0);B(g,w*.6,.03,.04,0xd9dde3,[0,.68,.34],T.metal,.005);
  if(o.pots!==false){LIB.pot(g,-w/4,-.15,{y:.92,steam:true});LIB.pan(g,w/4-.05,.15,{y:.92,ry:-.6,egg:true});LIB.pot(g,w/4,-.15,{y:.92,r:.12,h:.16,col:0xd8322a,lid:false});}return g;};
LIB.fridge=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x9fd8d0,h=1.85;const sh=new THREE.Shape();const w=.78,d=.7,r=.12;sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(w/2,h-r);sh.quadraticCurveTo(w/2,h,w/2-r,h);sh.lineTo(-w/2+r,h);sh.quadraticCurveTo(-w/2,h,-w/2,h-r);sh.closePath();
  const bg=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2});const b=XO(g,bg,c,[0,h/2,0],T.metal,1.02);B(g,w-.02,.015,.02,0x6a8f8a,[0,h*.66,d/2+.02],null,0);
  for(const[y0,y1]of[[1.32,1.62],[.6,1.05]]){const hd=B(g,.04,y1-y0,.05,0xd9dde3,[w/2-.08,(y0+y1)/2,d/2+.05],T.metal,.006);}B(g,.26,.06,.01,0xd9dde3,[0,h-.1,d/2+.02],T.metal,.004);for(let i=0;i<5;i++)B(g,.06,.06,.015,PK([0xd8322a,0xf2c230,0x2f6fbf,0x3f8a34]),[R(-.25,.15),R(.9,1.5),d/2+.03],null,.004);
  const nt=D(g,.14,.18,TXT(64,96,'#fffbe6',[['LIST',24,16,'#d8322a'],['milk',50,14,'#333'],['eggs',72,14,'#333']]),[-.15,1.15,d/2+.04]);nt.rotation.z=.08;return g;};
LIB.jar=(P,x,z,o={})=>{const g=N(P,x,z,o),h=o.h||R(.14,.24),r=o.r||R(.05,.075),c=o.col||PK([0xe8833a,0xd8322a,0xf2c230,0x8fbf4f,0x7a3fa0,0xf3efe4,0xb5713d]);C(g,r,r,h*.8,c,[0,h*.4,0],T.grime,.006);C(g,r*1.02,r*1.02,h*.95,TT(0xe9f6ff,null,{transparent:true,opacity:.3,depthWrite:false}),[0,h*.475,0],null,0);
  C(g,r*.9,r*.9,.03,o.lid||PK([0xd8322a,0xd9b54a,0x2f6fbf,0xffffff]),[0,h,0],T.metal,.006);const lb=C(g,r*1.04,r*1.04,h*.35,0xffffff,[0,h*.45,0],T.label,0,16,true);return g;};
LIB.wallShelf=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const w=o.w||1.4;B(g,w,.035,.24,o.col||0x9a6a3c,[0,0,0],T.grain);for(const s of[-1,1]){const br=B(g,.03,.16,.03,0x2a2c33,[s*(w/2-.15),-.09,-.1]);rod(g,[s*(w/2-.15),-.16,-.11],[s*(w/2-.15),-.02,.08],.01,0x2a2c33,.004);}
  let px=-w/2+.08;while(px<w/2-.08){if(o.kind==='cans'||rnd()<.25){const c=C(g,.04,.04,.11,PK([0xd8322a,0xf2c230,0x2f6fbf,0xd9dde3]),[px,.075,R(-.03,.03)],T.label,.006);px+=.1;}else{const r=R(.045,.07);LIB.jar(g,px+r,R(-.03,.03),{y:.017,r});px+=2*r+.025;}}return g;};
LIB.menuBoard=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const w=o.w||.9,h=w*1.33;B(g,w+.08,h+.08,.04,o.frame||0x8a5a2b,[0,0,0],T.grain);D(g,w,h,T.menu,[0,0,.021],0,0);if(o.hang){for(const s of[-1,1])rod(g,[s*w/3,h/2+.04,0],[s*w/3,h/2+.5,0],.006,0x2a2c33,0);}return g;};
LIB.pendant=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]),l=o.l||.8;rod(g,[0,0,0],[0,-l,0],.006,0x1c1c1c,0);C(g,.04,.04,.06,0x1c1c1c,[0,-l-.02,0],null,.006);const sh=C(g,.04,.22,.2,o.col||0xd8322a,[0,-l-.12,0],null,O,20,true);sh.material=TT(o.col||0xd8322a,null,{side:THREE.DoubleSide});S(g,.07,E(0xfff4c0,1.4),[0,-l-.17,0],null,0);return g;};
LIB.coffeeMachine=(P,x,z,o={})=>{const g=N(P,x,z,o);B(g,.4,.5,.34,0xc9ced6,[0,.25,0],T.metal);B(g,.4,.08,.34,0x2a2c33,[0,.54,0]);B(g,.3,.18,.04,0x2a2c33,[0,.16,.17],null,.006);for(let i=0;i<2;i++){LA(g,[[0,0],[.06,0],[.07,.04],[.07,.16],[.05,.18],[.02,.2],[0,.2]],TT(0xdff2ff,null,{transparent:true,opacity:.5,depthWrite:false}),[-.09+i*.18,0,.24],null,.006);C(g,.055,.06,.08,0x4a2a14,[-.09+i*.18,.045,.24],null,0);C(g,.072,.072,.03,0x2a2c33,[-.09+i*.18,.21,.24],null,.005);}
  for(let i=0;i<3;i++)S(g,.018,i?0x2a2c33:E(0xff3b30,1),[-.1+i*.1,.45,.175],null,.004);return g;};
LIB.dinerTable=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||.9,d=o.d||.7;C(g,.25,.28,.03,0xd9dde3,[0,.015,0],T.metal);C(g,.04,.04,.7,0xd9dde3,[0,.38,0],T.metal);B(g,w,.04,d,o.col||0xd8322a,[0,.74,0],T.grime);B(g,w+.01,.02,d+.01,0xd9dde3,[0,.73,0],T.metal,.006);
  if(o.stuff!==false){const y=.76;LIB.napkins(g,-w/2+.15,-d/2+.12,{y});LIB.condiments(g,-w/2+.28,-d/2+.12,{y});LIB.mug(g,.15,.12,{y,col:0xffffff});const pl=C(g,.14,.11,.02,0xffffff,[-.12,y+.01,.12],null,.006);S(g,.07,0xc98a4e,[-.12,y+.05,.12],null,.006,[1,.45,1]);S(g,.05,0xf2c230,[-.1,y+.08,.11],null,.004,[1,.3,1]);}return g;};
LIB.booth=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.2,c=o.col||0xd8322a;B(g,w,.4,.55,0x8a5a2b,[0,.2,0],T.grain);const s=B(g,w,.14,.55,c,[0,.47,0],T.fabric);for(let i=0;i<4;i++)B(g,w/4-.02,.85,.16,c,[-w/2+w/8+i*w/4,.95,-.22],T.fabric,.01);B(g,w+.04,.06,.2,0x8a5a2b,[0,1.4,-.22],T.grain);return g;};
// ---------- BEACH / SEA
LIB.palm=(P,x,z,o={})=>{const g=N(P,x,z,o),h=o.h||R(3.2,4.4),bend=o.bend??R(.5,1.1),n=12;const pt=u=>[bend*u*u,u*h,0];let prev=pt(0);
  for(let i=1;i<=n;i++){const p=pt(i/n),r0=.17-.07*(i-1)/n,r1=.17-.07*i/n;rod(g,prev,p,r0,0xa8834f,O,r1*1.12,10,T.bark);prev=p;}const top=pt(1);S(g,.16,0x6b4a2a,top,T.bark);
  for(let i=0;i<3;i++)S(g,.09,0x6b4a2a,[top[0]+Math.cos(i*2.1)*.13,top[1]-.12,Math.sin(i*2.1)*.13],T.bark,.01);
  const nf=o.fronds||9;for(let i=0;i<nf;i++){const L=R(1.5,2.1),gm=new THREE.PlaneGeometry(L,.48,10,2);const a=gm.attributes.position;for(let j=0;j<a.count;j++){const u=(a.getX(j)+L/2)/L,v=a.getY(j);a.setXYZ(j,u*L*.95,-(u*u)*R(.9,1.1)*L*.55+Math.abs(v)*.25,v*(1-u*.4));}gm.computeVertexNormals();
    const m=add(g,gm,new THREE.MeshToonMaterial({map:frondT,gradientMap:TGR,alphaTest:.5,side:THREE.DoubleSide}),top);m.castShadow=true;m.rotation.set(0,i*2*PI/nf+R(-.2,.2),R(.15,.55),'YXZ');}return g;};
LIB.umbrella=(P,x,z,o={})=>{const g=N(P,x,z,o),r=o.r||1.1,ht=o.h||2.1,t=STR(o.a||'#ff5d73',o.b||'#fff6e6',8);const pole=rod(g,[0,0,0],[0,ht+.1,0],.025,0xf3efe4);const tilt=G(g,[0,0,0]);tilt.rotation.z=o.tilt??.12;tilt.add(pole);
  const cn=add(tilt,new THREE.ConeGeometry(r,.42,8,1,true),TT(0xffffff,t,{side:THREE.DoubleSide}),[0,ht-.1,0],new THREE.ConeGeometry(r+.02,.44,8));const fr=add(tilt,new THREE.CylinderGeometry(r,r,.09,8,1,true),TT(0xffffff,t,{side:THREE.DoubleSide}),[0,ht-.34,0]);fr.castShadow=false;S(tilt,.05,0xf3efe4,[0,ht+.13,0]);for(let i=0;i<8;i++){const a=i*PI/4;rod(tilt,[0,ht-.1,0],[Math.cos(a)*r*.95,ht-.3,Math.sin(a)*r*.95],.006,0xd9d4cc,0);}return g;};
LIB.deckChair=(P,x,z,o={})=>{const g=N(P,x,z,o),w=.56,c=0xd9b07a,t=STR(o.a||'#2f6fbf',o.b||'#fff6e6',6,0);for(const s of[-1,1]){const k=s*w/2;rod(g,[k,0,.45],[k,.95,-.45],.022,c,O,.022,8,T.grain);rod(g,[k,0,-.25],[k,.42,.5],.022,c,O,.022,8,T.grain);rod(g,[k,.33,.15],[k,.36,.55],.02,c,O,.02,8,T.grain);}
  rod(g,[-w/2,.95,-.45],[w/2,.95,-.45],.02,c,O,.02,8,T.grain);rod(g,[-w/2,.42,.5],[w/2,.42,.5],.02,c,O,.02,8,T.grain);
  const gm=new THREE.PlaneGeometry(w-.04,1.15,1,10),a=gm.attributes.position;for(let j=0;j<a.count;j++){const v=(a.getY(j)+.575)/1.15;a.setXYZ(j,a.getX(j),.42+v*.53-Math.sin(v*PI)*.18,.5-v*.95);}gm.computeVertexNormals();const sl=add(g,gm,TT(0xffffff,t,{side:THREE.DoubleSide}),[0,0,0]);return g;};
LIB.lifebuoy=(P,x,z,o={})=>{const g=N(P,x,z,o),t=STR('#e53935','#ffffff',8);const tor=add(g,new THREE.TorusGeometry(.28,.085,12,32),TT(0xffffff,t),[0,0,0],new THREE.TorusGeometry(.28,.085+O,12,32));
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;const rp=TO(tor,.09,.01,0xe8d9b0,[Math.cos(a)*.28,Math.sin(a)*.28,0],.004);rp.rotation.z=a;rp.rotation.y=PI/2;}
  if(o.post){C(g,.06,.07,1.6,0x9a6a3c,[0,.8,-.1],T.grain);tor.position.set(0,1.2,0);}else if(o.lean){tor.position.set(0,.34,0);tor.rotation.x=-.25;}else{tor.rotation.x=PI/2;tor.position.y=.09;}return g;};
LIB.dock=(P,x,z,o={})=>{const g=N(P,x,z,o),L=o.l||6,w=o.w||1.4,y=o.h||.5,c=o.col||0xa8794a;const n=Math.round(L/.2);for(let i=0;i<n;i++){const p=B(g,w+R(-.04,.04),.06,.18,PK([c,0x9a6a3c,0xb5874f]),[R(-.02,.02),y,-i*.2],T.grain,.008);p.rotation.y=R(-.02,.02);}
  for(let i=0;i<=L/1.5;i++)for(const s of[-1,1]){C(g,.08,.09,y+.6,0x7a5232,[s*(w/2+.02),(y+.6)/2-.4,-i*1.5],T.bark);TO(g,.09,.012,0xe8d9b0,[s*(w/2+.02),y+.12,-i*1.5],.004).rotation.x=PI/2;}
  for(const s of[-1,1])B(g,.08,.08,L,0x7a5232,[s*(w/2-.02),y-.06,-L/2+.1],T.grain,.01);return g;};
LIB.boat=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xf3efe4,st=o.stripe||0x2f6fbf,L=o.l||1.0;const hull=add(g,new THREE.SphereGeometry(.5,24,12,0,2*PI,PI/2,PI/2),TT(c,T.grain,{side:THREE.DoubleSide}),[0,.32,0],new THREE.SphereGeometry(.52,24,12,0,2*PI,PI/2,PI/2));hull.scale.set(L*1.6,.7,.62);
  const rim=TO(g,.5,.03,st,[0,.32,0],O);rim.rotation.x=PI/2;rim.scale.set(L*1.6,.62,1);const band=add(g,new THREE.CylinderGeometry(.5,.47,.07,24,1,true),TT(st,null,{side:THREE.DoubleSide}),[0,.28,0]);band.scale.set(L*1.6,1,.62);
  for(const sx of[-.2,.25])B(g,.16,.03,.58,0xb5874f,[sx*L,.26,0],T.grain,.008);for(const s of[-1,1]){const oar=rod(g,[-.2,.34,s*.22],[.7,.36,s*.28],.015,0xc99a52,.006);const bl=B(g,.3,.012,.1,0xc99a52,[.72,.36,s*.29],T.grain,.006);}if(o.rope){const r=[];for(let i=0;i<=10;i++){const u=i/10;r.push(new THREE.Vector3(-.8*L-u*1.2,.3-Math.sin(u*PI)*.25,0));}add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(r),20,.012,5),TT(0xe8d9b0));}return g;};
LIB.buoy=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xe53935;if(o.kind==='ball'){S(g,.18,c,[0,.08,0]);C(g,.185,.185,.05,0xffffff,[0,.08,0],null,0);return g;}C(g,.3,.34,.2,c,[0,.05,0],T.metal);C(g,.04,.26,.7,c,[0,.5,0],T.metal);C(g,.135,.18,.16,0xffffff,[0,.42,0],null,0);C(g,.05,.05,.12,0x3a3d44,[0,.9,0]);S(g,.06,E(0xffe39a,1),[0,1.0,0],null,.008);return g;};
LIB.sandCastle=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xe6c07e,m=T.sand,s=o.cs||1;const tw=(px,pz,r,h)=>{C(g,r,r*1.12,h,c,[px,h/2,pz],m);for(let i=0;i<6;i++){const a=i*PI/3;B(g,r*.4,r*.35,r*.4,c,[px+Math.cos(a)*r*.82,h+r*.15,pz+Math.sin(a)*r*.82],m,.008).rotation.y=-a;}};
  B(g,.6*s,.22*s,.5*s,c,[0,.11*s,0],m);for(const[px,pz]of[[-.3,-.25],[.3,-.25],[-.3,.25],[.3,.25]])tw(px*s,pz*s,.1*s,.32*s);tw(0,0,.14*s,.52*s);const cn=C(g,.0,.12*s,.18*s,c,[0,.72*s,0],m);
  rod(g,[0,.8*s,0],[0,1.05*s,0],.006,0x5a3a22,0);const f=add(g,new THREE.PlaneGeometry(.12,.07),TT(0xe53935,null,{side:THREE.DoubleSide}),[.06,1.01*s,0]);B(g,.08*s,.12*s,.01,0x7a5232,[0,.06*s,.255*s],null,.004);
  for(let i=0;i<3;i++)S(g,.02,PK([0xffffff,0xf7c6d0]),[R(-.25,.25)*s,.23*s,.26*s],null,.004,[1,.5,1]);return g;};
LIB.shell=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||PK([0xffd6c2,0xfff1e0,0xf7b6a8,0xf3d9a0]),s=o.ss||1;const gm=new THREE.SphereGeometry(.07*s,12,8,0,PI,0,PI/2);const m=add(g,gm,TT(c,STR('#ffffff','#e8c0b0',10)),[0,0,0],new THREE.SphereGeometry(.075*s,12,8,0,PI,0,PI/2));m.rotation.set(0,R(0,6),0);m.scale.set(1,.5,1.1);return g;};
LIB.conch=(P,x,z,o={})=>{const g=N(P,x,z,o),s=o.ss||1;const m=LA(g,[[0,0],[.05,.02],[.07,.06],[.06,.1],[.04,.14],[.02,.17],[0,.19]].map(([a,b])=>[a*s,b*s]),o.col||0xf7c6a8,[0,0,0],STR('#ffffff','#d9a07a',6,1),.008);m.rotation.set(PI/2-.3,0,R(0,6));m.position.y=.05*s;return g;};
LIB.starfish=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xff8a5b,s=o.ss||1;for(let i=0;i<5;i++){const a=i*2*PI/5;const arm=add(g,new THREE.ConeGeometry(.04*s,.14*s,6),TT(c),[Math.cos(a)*.065*s,.015,Math.sin(a)*.065*s],new THREE.ConeGeometry(.04*s+.008,.14*s+.01,6));arm.rotation.set(0,-a,-PI/2);arm.rotation.order='YXZ';arm.rotation.set(0,-a,-PI/2);arm.scale.set(1,1,.45);}S(g,.045*s,c,[0,.015,0],null,.008,[1,.4,1]);for(let i=0;i<8;i++)S(g,.008,0xffd8b0,[R(-.08,.08)*s,.03,R(-.08,.08)*s],null,0);g.rotation.y=o.ry??R(0,6);return g;};
LIB.towel=(P,x,z,o={})=>{const g=N(P,x,z,o);const m=add(g,new THREE.PlaneGeometry(.8,1.6,1,1),TT(0xffffff,STR(o.a||'#2aa1a8',o.b||'#ffd24a',6,1)),[0,.012,0]);m.rotation.x=-PI/2;m.castShadow=false;return g;};
LIB.beachBall=(P,x,z,o={})=>{const g=N(P,x,z,o),r=o.r||.2;const t=tx(256,128,(c,w,h)=>{const cols=['#e53935','#ffffff','#2f6fbf','#ffd24a','#ffffff','#43a047'];for(let i=0;i<6;i++){c.fillStyle=cols[i];c.fillRect(i*w/6,0,w/6+1,h);}});S(g,r,0xffffff,[0,r,0],t).rotation.set(.4,.3,.2);return g;};
LIB.bucket=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x2f6fbf;LA(g,[[0,0],[.09,0],[.12,.18],[.11,.18],[.08,.01],[0,.01]],c,[0,0,0],null,.008);C(g,.1,.1,.01,0xe6c07e,[0,.14,0],T.sand,0);TO(g,.12,.006,0xd9d4cc,[0,.18,0],0,PI).rotation.y=0;if(o.spade!==false){rod(g,[.2,.02,0],[.28,.35,0],.012,0xffd24a,.006);B(g,.1,.12,.012,0xffd24a,[.18,.05,0],null,.006).rotation.z=.2;}return g;};
LIB.cooler=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x2f6fbf;B(g,.6,.34,.38,c,[0,.17,0],T.metal);B(g,.62,.08,.4,0xffffff,[0,.38,0]);rod(g,[-.24,.42,0],[-.24,.5,0],.012,0x3a3d44,.006);rod(g,[.24,.42,0],[.24,.5,0],.012,0x3a3d44,.006);rod(g,[-.24,.5,0],[.24,.5,0],.012,0x3a3d44,.006);return g;};
LIB.dune=(P,x,z,o={})=>{const g=N(P,x,z,o),n=o.n||1;const mt=new THREE.MeshToonMaterial({map:dgrassT,gradientMap:TGR,alphaTest:.5,side:THREE.DoubleSide});for(let i=0;i<3*n;i++){const pl=add(g,new THREE.PlaneGeometry(.6,.6),mt,[R(-.1,.1)*n,.3,R(-.1,.1)*n]);pl.rotation.y=i*PI/3+R(0,1);pl.castShadow=false;}return g;};
LIB.rock=(P,x,z,o={})=>{const g=N(P,x,z,o),s=o.rs||1;for(let i=0;i<(o.n||3);i++){const r=R(.15,.35)*s,gm=new THREE.DodecahedronGeometry(r,0);const m=add(g,gm,TT(o.col||PK([0x9a9488,0x8a857a,0xaaa498]),T.rock),[R(-.3,.3)*s,r*.4,R(-.2,.2)*s],new THREE.DodecahedronGeometry(r+O,0));m.rotation.set(R(0,3),R(0,3),R(0,3));m.scale.y=R(.6,.9);}return g;};
LIB.lighthouse=(P,x,z,o={})=>{const g=N(P,x,z,o),t=STR('#e53935','#ffffff',6,1);LIB.rock(g,0,0,{rs:3,n:5});const tw=add(g,new THREE.CylinderGeometry(.7,1.1,6,20),TT(0xffffff,t),[0,3.4,0],new THREE.CylinderGeometry(.7+.04,1.1+.04,6.08,20));
  C(g,1,1,.15,0x2a2c33,[0,6.45,0]);C(g,.55,.55,.8,E(0xfff1b0,.9),[0,6.9,0]);for(let i=0;i<8;i++){const a=i*PI/4;rod(g,[Math.cos(a)*.56,6.5,Math.sin(a)*.56],[Math.cos(a)*.56,7.3,Math.sin(a)*.56],.025,0x2a2c33,0);}C(g,.0,.75,.6,0xd8322a,[0,7.6,0]);S(g,.1,0x2a2c33,[0,7.95,0]);
  for(let i=0;i<12;i++){const a=i*PI/6;rod(g,[Math.cos(a)*.95,6.55,Math.sin(a)*.95],[Math.cos(a)*.95,6.85,Math.sin(a)*.95],.02,0x2a2c33,0);}TO(g,.95,.02,0x2a2c33,[0,6.85,0],0).rotation.x=PI/2;B(g,.5,1,.1,0x2a4a6a,[0,1.3,1.02]);return g;};
LIB.sailboat=(P,x,z,o={})=>{const g=N(P,x,z,o);const h=add(g,new THREE.SphereGeometry(.5,16,8,0,2*PI,PI/2,PI/2),TT(o.col||0xffffff,null,{side:THREE.DoubleSide}),[0,.15,0],new THREE.SphereGeometry(.53,16,8,0,2*PI,PI/2,PI/2));h.scale.set(2.2,.6,.6);rod(g,[0,.1,0],[0,2.4,0],.03,0x7a5232);
  const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(0,2.1);sh.lineTo(.95,0);sh.closePath();add(g,new THREE.ShapeGeometry(sh),TT(o.sail||0xfff6e6,null,{side:THREE.DoubleSide}),[.05,.3,0]);const s2=new THREE.Shape();s2.moveTo(0,0);s2.lineTo(0,1.8);s2.lineTo(-.7,0);s2.closePath();add(g,new THREE.ShapeGeometry(s2),TT(o.sail2||0xe53935,null,{side:THREE.DoubleSide}),[-.05,.35,0]);return g;};
LIB.beachHut=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x2aa1a8,t=STR('#ffffff',o.st||'#2aa1a8',10);B(g,1.6,1.8,1.4,0xffffff,[0,1.1,0],t);for(const s of[-1,1]){const r=B(g,1.1,.08,1.6,o.roof||0xe53935,[s*.42,2.2,0],T.plank);r.rotation.z=-s*.6;}B(g,.7,1.3,.04,c,[0,.85,.71],T.plank);S(g,.03,0xd9b54a,[.25,.85,.74],null,.005);B(g,1.8,.1,1.8,0xa8794a,[0,.15,.1],T.plank);for(const s of[-1,1])for(const t2 of[-1,1])C(g,.05,.05,.2,0x7a5232,[s*.8,.05,t2*.75]);B(g,.5,.06,.4,0xa8794a,[0,.05,1.15],T.plank);return g;};
LIB.lifeguard=(P,x,z,o={})=>{const g=N(P,x,z,o);for(const s of[-1,1])for(const t of[-1,1])rod(g,[s*.7,0,t*.7],[s*.5,1.8,t*.5],.05,0xffffff);B(g,1.3,.1,1.3,0xa8794a,[0,1.85,0],T.plank);B(g,1.3,.9,.06,0xe53935,[0,2.35,-.62],T.plank);for(const s of[-1,1])B(g,.06,.5,1.3,0xe53935,[s*.62,2.15,0],T.plank);
  B(g,1.5,.08,1.5,0xffffff,[0,2.85,0]);const rf=add(g,new THREE.ConeGeometry(1.1,.5,4),TT(0xe53935,T.plank),[0,3.12,0],new THREE.ConeGeometry(1.15,.53,4));rf.rotation.y=PI/4;for(let i=0;i<6;i++)B(g,.9,.04,.08,0xa8794a,[0,.3+i*.28,.95-i*.1],T.grain,.008);LIB.lifebuoy(g,.66,.66,{y:1.2,lean:1,ry:.3});B(g,.7,.25,.04,0xffffff,[0,2.45,-.58],null,.006);D(g,.66,.22,TXT(256,96,'#ffffff',[['LIFEGUARD',52,54,'#e53935']]),[0,2.45,-.555]);return g;};
LIB.seagull=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;S(g,.08,0xffffff,[0,0,0],null,.008,[1.6,.8,.8]);S(g,.05,0xffffff,[.12,.05,0],null,.008);B(g,.05,.015,.015,0xf2c230,[.18,.05,0],null,.004);for(const s of[-1,1]){const w=B(g,.1,.012,.3,0xd9dde3,[0,.03,s*.15],null,.006);w.rotation.x=s*-.4;}if(o.stand){for(const s of[-1,1])rod(g,[0,-.04,s*.03],[0,-.16,s*.03],.006,0xf2c230,0);g.position.y+=.16;}return g;};
// ---------- BUILDINGS / ROOM PARTS
// window with frame, cross bars, sill, optional shutters / flower box / blind. Origin = window centre on a wall facing +z.
LIB.window=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const w=o.w||.8,h=o.h||1.1,fc=o.frame||0xf3efe4;B(g,w,h,.04,0xffffff,[0,0,-.01],T.glass,0);
  for(const s of[-1,1]){B(g,.07,h+.07,.08,fc,[s*w/2,0,0]);B(g,w+.07,.07,.08,fc,[0,s*h/2,0]);}B(g,.04,h,.05,fc,[0,0,0],null,.006);B(g,w,.04,.05,fc,[0,h*.1,0],null,.006);B(g,w+.2,.06,.16,fc,[0,-h/2-.06,.06]);
  if(o.shutter)for(const s of[-1,1]){B(g,w*.42,h+.04,.04,o.shutter,[s*(w/2+w*.24),0,.02],T.plank);}
  if(o.box){B(g,w+.06,.16,.18,o.box,[0,-h/2-.15,.12],T.plank);for(let i=0;i<7;i++)S(g,.06,i%2?0x4f9a3a:PK([0xff5d73,0xffd24a,0xffffff,0xff9ec4]),[-w/2+.08+i*(w-.16)/6,-h/2-.04+R(0,.05),.14],null,.008);}
  if(o.curtain)for(const s of[-1,1])B(g,w*.22,h*.9,.02,o.curtain,[s*w*.36,h*.03,-.03],T.fabric,0);if(o.streak!==false){const st=add(g,new THREE.PlaneGeometry(w+.1,.5),new THREE.MeshBasicMaterial({map:streakT,transparent:true,depthWrite:false}),[0,-h/2-.35,.003]);st.castShadow=false;}if(o.lit)B(g,w-.02,h-.02,.01,E(0xffd98a,.5),[0,0,-.03],null,0);return g;};
// street building facade: o.w width, o.fl floors, o.col wall colour, o.brick, o.shop {sign, a,b (awning colours)}; origin = centre of the front face on the ground
LIB.facade=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||4,fl=o.fl||3,fh=o.fh||2.4,H=fl*fh+(o.shop!==false?.4:0),c=o.col||0xc96a4a,map=o.brick?T.brick:T.plaster;const tm=map.clone();tm.repeat.set(w/2,H/2);tm.needsUpdate=true;
  B(g,w,H,1.2,c,[0,H/2,-.6],tm,.02);B(g,w+.2,.25,1.4,o.trim||0xf3efe4,[0,H+.12,-.55],T.grime,.02);B(g,w+.3,.12,1.5,o.trim||0xf3efe4,[0,H+.3,-.55],null,.02);for(let i=0;i<w/.5;i++)B(g,.18,.1,.12,o.trim||0xf3efe4,[-w/2+.25+i*.5,H-.02,.06],null,.008);
  LIB.ao(g,w,1.1,[0,.55,.005],{soft:1.4});LIB.vignette(g,w,H,[0,H/2,.004],{k:.9});LIB.ao(g,w,.6,[0,H-.3,.005],{rz:PI});const g0=o.shop!==false?1:0;if(g0){const sp=o.shop||{},sw=w-.5;B(g,w,.18,.12,o.trim||0xf3efe4,[0,fh+.3,.06],null,.012);
    B(g,sw*.55,1.6,.05,0xffffff,[-sw*.2,1.0,.02],T.glass,0);B(g,sw*.55+.1,.08,.12,o.frame||0x2a2c33,[-sw*.2,1.84,.04]);B(g,sw*.55+.1,.08,.12,o.frame||0x2a2c33,[-sw*.2,.18,.04]);for(let i=0;i<3;i++)B(g,.06,1.6,.1,o.frame||0x2a2c33,[-sw*.2-sw*.275+i*sw*.275,1.0,.04],null,.01);B(g,sw*.55+.1,.24,.16,o.frame||0x2a2c33,[-sw*.2,.12,.06],T.metal);
    for(let i=0;i<6;i++)S(g,.1,PK([0xd8322a,0xf2c230,0x8fbf4f,0xe8833a]),[-sw*.2-sw*.2+i*sw*.08,.33,.0],null,.01);
    const dx=sw*.33;B(g,.8,1.95,.06,o.door||0x2f6f5a,[dx,.98,.0],T.plank);B(g,.5,.7,.07,0xffffff,[dx,1.4,.01],T.glass,.006);S(g,.035,0xd9b54a,[dx+.28,.95,.05],null,.006);B(g,1.0,.08,.14,o.frame||0x2a2c33,[dx,2.0,.04]);
    const sg=B(g,sw*.7,.42,.08,sp.signCol||0x2a2c33,[0,fh+.02,.12]);D(g,sw*.68,.38,TXT(512,96,sp.signBg||'#2a2c33',[[sp.sign||'SHOP',52,70,sp.ink||'#ffd24a']]),[0,fh+.02,.165]);
    LIB.awning(g,-sw*.2,1.95,.05,sw*.6,{a:sp.a||'#e53935',b:sp.b||'#fff6e6',d:.8});}
  const nw=Math.max(1,Math.floor(w/1.3));for(let f=g0;f<fl;f++)for(let i=0;i<nw;i++){const wx=-w/2+(i+.5)*w/nw,wy=f*fh+(g0?.4:0)+fh*.55;LIB.window(g,wx,wy,.02,{w:.75,h:1.15,frame:o.frame2||0xf3efe4,shutter:o.shutter,box:rnd()<.5?0x8a5a2b:0,curtain:rnd()<.6?PK([0xffd24a,0xff9ec4,0xf3efe4,0x9ecbff]):0,lit:rnd()<(o.lit??.3)});}
  if(o.fireEscape){const fx=o.fireEscape;for(let f=1;f<fl;f++){const y=f*fh+(g0?.4:0)-.05;B(g,1.6,.04,.6,0x2a2c33,[fx,y,.3],T.metal,.008);for(let i=0;i<9;i++)rod(g,[fx-.8+i*.2,y,.6],[fx-.8+i*.2,y+.7,.6],.01,0x2a2c33,0);rod(g,[fx-.8,y+.7,.6],[fx+.8,y+.7,.6],.015,0x2a2c33,0);rod(g,[fx-.6,y,.4],[fx+.5,y+fh,.4],.015,0x2a2c33,0);}}
  if(o.roof){const r=G(g,[R(-w/4,w/4),H+.36,-.6]);for(const s of[-1,1])for(const t of[-1,1])rod(r,[s*.3,0,t*.3],[s*.3,.8,t*.3],.03,0x5a3a22);C(r,.5,.5,.9,0x9a6a3c,[0,1.25,0],T.plank);C(r,.05,.55,.35,0x6b4a2a,[0,1.87,0]);}
  if(o.ac)for(let i=0;i<2;i++)B(g,.5,.35,.3,0xd9dde3,[R(-w/3,w/3),(1+Math.floor(rnd()*(fl-1)))*fh+(g0?.4:0)+.1,.15],T.metal,.012);return g;};
// painted view for behind interior windows (sky, clouds, skyline or trees); unlit
LIB.backdrop=(P,w,h,p,kind='city')=>{const t=tx(1024,512,(x,W2,H2)=>{const gr=x.createLinearGradient(0,0,0,H2);gr.addColorStop(0,'#4a9be8');gr.addColorStop(.6,'#a9d6f7');gr.addColorStop(1,'#ffe7c2');x.fillStyle=gr;x.fillRect(0,0,W2,H2);
    for(let c=0;c<5;c++){const cx=rnd()*W2,cy=40+rnd()*120;for(let i=0;i<9;i++){const r=20+rnd()*34;const g2=x.createRadialGradient(cx+i*18-60,cy-r*.3,2,cx+i*18-60,cy,r);g2.addColorStop(0,'#ffffff');g2.addColorStop(1,'#dbe7f5');x.fillStyle=g2;x.beginPath();x.arc(cx+i*18-60+R(-8,8),cy+R(-10,6),r,0,7);x.fill();}}
    if(kind==='city'){for(let L=0;L<2;L++){let px=-20;while(px<W2){const bw=50+rnd()*90,bh=(L?120:200)+rnd()*170;x.fillStyle=L?PK(['#e0a080','#d9c7a6','#c98f7a','#9fb3c8','#f0d9a0']):PK(['#a9b8cc','#b8c4d6','#c3cddc']);x.fillRect(px,H2-bh,bw,bh);x.strokeStyle='#2a2420';x.lineWidth=L?4:0;if(L)x.strokeRect(px,H2-bh,bw,bh);
      if(L)for(let r=H2-bh+14;r<H2-20;r+=26)for(let q=px+8;q<px+bw-16;q+=20){x.fillStyle=rnd()<.25?'#ffe39a':'#5a7ea8';x.fillRect(q,r,11,15);}px+=bw+(L?4:-10);}}}
    else{for(let i=0;i<40;i++){const cx=rnd()*W2,cy=H2-60-rnd()*140,r=40+rnd()*50;x.fillStyle=PK(['#5fae44','#4f9a3a','#7cc255','#3f8a34']);x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.strokeStyle='#1a2a12';x.lineWidth=3;x.stroke();}x.fillStyle='#8fbf4f';x.fillRect(0,H2-70,W2,70);}});
  const m=add(P,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,fog:false}),p);m.castShadow=m.receiveShadow=false;return m;};
// a wall (in the x-y plane, facing +z) from x0..x1, height h, with rectangular window holes [{x,w,y0,y1}] ; thickness t
LIB.wall=(P,x0,x1,h,z,holes=[],o={})=>{const g=G(P,[0,0,z]);const c=o.col||0xf3e6cf,map=o.map||T.plaster,t=o.t||.2;const seg=(a,b,y0,y1)=>{if(b-a<.01||y1-y0<.01)return;const m=map.clone();m.repeat.set((b-a)/2,(y1-y0)/2);m.needsUpdate=true;const w2=B(g,b-a,y1-y0,t,c,[(a+b)/2,(y0+y1)/2,-t/2],m,0);w2.castShadow=false;};
  const hs=[...holes].sort((a,b)=>a.x-b.x);let px=x0;for(const hl of hs){const a=hl.x-hl.w/2,b=hl.x+hl.w/2;seg(px,a,0,h);seg(a,b,0,hl.y0);seg(a,b,hl.y1,h);px=b;}seg(px,x1,0,h);
  if(o.base!==false)B(g,x1-x0,.12,.04,o.baseCol||0x8a5a2b,[(x0+x1)/2,.06,.02],T.grain,.008);return g;};

// ---------- extra small props for foreground framing
LIB.wetFloor=(P,x,z,o={})=>{const g=N(P,x,z,o),t=TXT(128,192,'#ffd21a',[['!',60,80,'#222'],['WET',125,40,'#222'],['FLOOR',165,36,'#222']]);for(const s of[-1,1]){const p=G(g,[0,0,s*.09]);p.rotation.x=s*.2;B(p,.34,.62,.02,0xffd21a,[0,.31,0],null,.012);D(p,.3,.45,t,[0,.33,s*.012],s>0?0:PI);}B(g,.12,.05,.24,0x2a2c33,[0,.64,0],null,.008);return g;};
LIB.crab=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xe8432a;S(g,.07,c,[0,.06,0],null,.01,[1.3,.6,1]);for(const s of[-1,1]){S(g,.018,0xffffff,[.035*s,.11,.05],null,.006);S(g,.009,0x111111,[.035*s,.115,.065],null,0);const cl=S(g,.035,c,[s*.13,.07,.06],null,.008,[1.2,.8,.8]);for(let i=0;i<3;i++)rod(g,[s*.07,.05,-.03+i*.03],[s*.15,0,-.05+i*.04],.008,c,.005);}g.rotation.y=o.ry??R(0,6);return g;};
LIB.surfboard=(P,x,z,o={})=>{const g=N(P,x,z,o);const sh=new THREE.Shape();sh.moveTo(0,0);sh.bezierCurveTo(.26,.1,.28,1.4,0,2.0);sh.bezierCurveTo(-.28,1.4,-.26,.1,0,0);const gm=new THREE.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:2});
  const t=tx(64,256,(x2,w,h)=>{x2.fillStyle='#ffffff';x2.fillRect(0,0,w,h);x2.fillStyle='#2aa1a8';x2.fillRect(0,0,w,h*.3);x2.fillStyle='#ff5d73';x2.fillRect(0,h*.3,w,12);x2.fillStyle='#ffd24a';x2.fillRect(0,h*.3+12,w,8);});
  const m=XO(g,gm,o.col||0xffffff,[0,0,0],null,1.03);m.position.set(0,.95,0);m.rotation.set(-.12,0,o.tilt??.15);D(m,.07,1.7,t,[0,0,.045]);return g;};
LIB.soda=(P,x,z,o={})=>{const g=N(P,x,z,o);const c=C(g,.033,.033,.12,o.col||PK([0xd8322a,0x2f6fbf,0x43a047]),[0,.06,0],T.label,.006);if(o.lying){c.rotation.z=PI/2;c.position.y=.033;}return g;};
LIB.planter=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.2;B(g,w,.32,.34,o.col||0x9a6a3c,[0,.16,0],T.plank);B(g,w-.06,.02,.28,0x4a2e1c,[0,.31,0],null,0);const fc=o.fc||[0xff5d73,0xffd24a,0xffffff,0xff9ec4,0xe0241b];
  for(let i=0;i<w*16;i++){const px=R(-w/2+.05,w/2-.05),pz=R(-.12,.12),h=R(.25,.6);rod(g,[px,.3,pz],[px+R(-.05,.05),.3+h,pz+R(-.05,.05)],.008,0x4f8a2e,0);const top=[px,.3+h,pz];
    if(rnd()<.6){for(let k=0;k<5;k++){const a=k*2*PI/5;const pt=S(g,.03,PK(fc),[top[0]+Math.cos(a)*.03,top[1],top[2]+Math.sin(a)*.03],null,.006,[1,.4,1]);}S(g,.018,0xf2c230,[top[0],top[1]+.01,top[2]],null,0);}else{const l=card(g,.12,.22,leafT,[px,.3+h*.6,pz]);l.rotation.set(R(-.4,.4),R(0,6),R(-.4,.4));}}return g;};
LIB.flipflops=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||PK([0xff5d73,0x2aa1a8,0xf2c230]);for(const s of[-1,1]){const f=G(g,[s*.07,0,s*.03]);f.rotation.y=s*.15;const sole=S(f,.1,c,[0,.012,0],null,.008,[.45,.12,1]);rod(f,[0,.025,.05],[-.035,.03,-.02],.006,0xffffff,0);rod(f,[0,.025,.05],[.035,.03,-.02],.006,0xffffff,0);}return g;};

// ---------- hanging decor (fills the upper frame)
const cat=(a,b,sag,n=16)=>{const pts=[];for(let i=0;i<=n;i++){const u=i/n;pts.push(new THREE.Vector3(lerp(a[0],b[0],u),lerp(a[1],b[1],u)-Math.sin(u*PI)*sag,lerp(a[2],b[2],u)));}return pts;};
LIB.stringLights=(P,a,b,o={})=>{const g=G(P),pts=cat(a,b,o.sag??.35,24);add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.008,4),TT(0x222222)).castShadow=false;const n=o.n||Math.round(pts[0].distanceTo(pts[24])/.3);const cu=new THREE.CatmullRomCurve3(pts);
  for(let i=1;i<n;i++){const p=cu.getPoint(i/n);const b2=S(g,.035,E(PK(o.cols||[0xfff1a0,0xffc86a,0xff8a7a,0x9ef0ff]),1.3),[p.x,p.y-.05,p.z],null,0);b2.castShadow=false;B(g,.02,.03,.02,0x333333,[p.x,p.y-.015,p.z],null,0).castShadow=false;}return g;};
LIB.bunting=(P,a,b,o={})=>{const g=G(P),pts=cat(a,b,o.sag??.3,24),cu=new THREE.CatmullRomCurve3(pts);add(g,new THREE.TubeGeometry(cu,40,.006,4),TT(0x333333)).castShadow=false;const n=o.n||Math.round(pts[0].distanceTo(pts[24])/.28),cols=o.cols||[0xe53935,0xffd24a,0x2f6fbf,0x43a047,0xff9ec4,0xffffff];
  for(let i=0;i<n;i++){const p=cu.getPoint((i+.5)/n),sh=new THREE.Shape();sh.moveTo(-.1,0);sh.lineTo(.1,0);sh.lineTo(0,-.2);sh.closePath();const f=add(g,new THREE.ShapeGeometry(sh),TT(cols[i%cols.length],null,{side:THREE.DoubleSide}),[p.x,p.y,p.z]);f.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2])-PI/2;f.castShadow=false;const ol2=add(f,new THREE.ShapeGeometry(sh),OUTM,[0,0,-.004]);ol2.scale.setScalar(1.12);ol2.position.y=.008;}return g;};
LIB.hangingSign=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const w=o.w||.8,h=o.h||.32,l=o.l||.3;for(const s of[-1,1])rod(g,[s*w*.35,0,0],[s*w*.35,-l,0],.005,0x333333,0);B(g,w,h,.04,o.col||0x2a2c33,[0,-l-h/2,0],T.grain);for(const s of[-1,1])D(g,w*.92,h*.8,TXT(256,96,o.bg||'#2a2c33',[[o.text||'OPEN',52,62,o.ink||'#ffd24a']]),[0,-l-h/2,s*.021],s>0?0:PI);return g;};
LIB.hangingPlant=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);const l=o.l||.5;for(let i=0;i<3;i++){const a=i*2*PI/3;rod(g,[0,0,0],[Math.cos(a)*.14,-l,Math.sin(a)*.14],.004,0x8a6a48,0);}LA(g,[[0,0],[.1,0],[.16,.14],[0,.14]],o.pot||0xc0643a,[0,-l-.14,0],T.grime);
  for(let i=0;i<8;i++)S(g,R(.07,.11),PK([0x4f9a3a,0x5fae44,0x3f8a34]),[R(-.1,.1),-l+.02+R(0,.06),R(-.1,.1)],T.leaf,.01);for(let i=0;i<7;i++){const a=rnd()*2*PI,len=R(.25,.6);const vp=[[Math.cos(a)*.14,-l-.02,Math.sin(a)*.14],[Math.cos(a)*.2,-l-.02-len*.5,Math.sin(a)*.2],[Math.cos(a)*.22,-l-.02-len,Math.sin(a)*.22]];
    add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vp.map(v=>new THREE.Vector3(...v))),8,.006,4),TT(0x3f8a34));for(let k=0;k<4;k++){const u=k/4;S(g,.03,0x5fae44,[lerp(vp[0][0],vp[2][0],u),lerp(vp[0][1],vp[2][1],u),lerp(vp[0][2],vp[2][2],u)],null,.005,[1,.5,1]);}}return g;};
LIB.beam=(P,y,z,w,o={})=>B(P,w,o.h||.22,o.d||.18,o.col||0x8a5a2b,[o.x||0,y,z],T.grain,.012);
LIB.corkboard=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const w=o.w||1.0,h=o.h||.7;const ct=tx(256,192,(q,W2,H2)=>{q.fillStyle='#c99a5e';q.fillRect(0,0,W2,H2);speck(q,W2,H2,500,['#a87a40','#e0b878','#8a5a2b'],1,2.5,.4,.8);});B(g,w+.05,h+.05,.03,0x8a5a2b,[0,0,0],T.grain);D(g,w,h,ct,[0,0,.016]);
  for(let i=0;i<10;i++){const n=D(g,R(.1,.2),R(.1,.18),PK([null,null,T.news,T.label]),[R(-w/2+.1,w/2-.1),R(-h/2+.1,h/2-.1),.02+i*.0015]);n.material=TT(PK([0xfff17a,0xff9ec4,0x9ef0ff,0xffffff,0xb7f28a]),n.material.map);n.rotation.z=R(-.25,.25);S(g,.012,PK([0xd8322a,0x2f6fbf,0x43a047]),[n.position.x,n.position.y+.05,.03],null,0);}return g;};
const partT=tx(128,128,(q,W2,H2)=>{q.fillStyle='#fff';q.fillRect(0,0,W2,H2);for(let i=0;i<W2;i+=2){q.fillStyle=`rgba(0,0,0,${i%4?.05:.1})`;q.fillRect(i,0,1,H2);q.fillRect(0,i,W2,1);}});paintOver(partT,.5,{cracks:0,stains:1});
LIB.partition=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.6,h=o.h||1.25,c=o.col||0x4f86c6;const pt=partT.clone();pt.repeat.set(w*2,h*2);pt.wrapS=pt.wrapT=THREE.RepeatWrapping;pt.needsUpdate=true;B(g,w-.04,h-.04,.05,c,[0,h/2,0],pt,.008);
  B(g,w+.04,.05,.09,0x9aa4ae,[0,h,0],T.metal,.01);for(const s2 of[-1,1])B(g,.05,h,.09,0x9aa4ae,[s2*w/2,h/2,0],T.metal,.01);B(g,w,.1,.08,0x6a737d,[0,.05,0],T.metal,.008);B(g,w-.08,.03,.06,0xd9dde3,[0,h*.62,.035],T.metal,.005);
  for(let i=0;i<6;i++){const n=D(g,R(.12,.2),R(.14,.24),PK([T.news,null,T.label,T.board]),[R(-w/2+.15,w/2-.15),R(h*.5,h-.15),.03+i*.001]);n.material=TT(PK([0xffffff,0xfff17a,0xff9ec4,0x9ef0ff,0xb7f28a]),n.material.map);n.rotation.z=R(-.15,.15);S(g,.012,PK([0xd8322a,0x2f6fbf]),[n.position.x,n.position.y+.08,.035],null,0);}
  LIB.ao(g,w,.25,[0,.12,.03],{});return g;};
LIB.binders=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const w=o.w||1.0;B(g,w,.03,.28,o.col||0xd9dde3,[0,0,0],T.metal);let px=-w/2+.04;while(px<w/2-.07){const bw=.07,c=PK([0xd8322a,0x2f6fbf,0xf2c230,0x43a047,0x2a2c33]);B(g,bw-.006,.3,.24,c,[px+bw/2,.165,0],T.spine,.006);px+=bw;}return g;};
// ---------- MUSEUM
const paintT=[0,1,2,3,4,5].map(v=>tx(256,320,(q,w,h)=>{const pal=[['#f2c14e','#2b6cb0','#e8543d','#f6efe0'],['#1d3557','#a8dadc','#f1faee','#e63946'],['#355e3b','#8fbf4f','#f6d365','#5b8bd8'],['#3d2c5e','#e08ab8','#f7d08a','#5bc0be'],['#7a4a26','#e9c46a','#2a9d8f','#264653'],['#0f4c81','#ffbe0b','#fb5607','#ff006e']][v];
  q.fillStyle=pal[3];q.fillRect(0,0,w,h);if(v===0||v===2){const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,pal[1]);gr.addColorStop(.6,pal[3]);q.fillStyle=gr;q.fillRect(0,0,w,h*.6);q.fillStyle=pal[0];q.beginPath();q.arc(w*.7,h*.25,30,0,7);q.fill();q.fillStyle=pal[2];for(let i=0;i<3;i++){q.beginPath();q.moveTo(-20+i*90,h*.65);q.lineTo(60+i*90,h*.3);q.lineTo(140+i*90,h*.65);q.fill();}q.fillStyle=v?'#4f9a3a':'#c98f4a';q.fillRect(0,h*.62,w,h*.4);}
  else if(v===1){q.fillStyle=pal[0];q.fillRect(0,0,w,h);q.fillStyle='#f3d2b0';q.beginPath();q.ellipse(w/2,h*.42,60,78,0,0,7);q.fill();q.fillStyle=pal[2];q.fillRect(w/2-90,h*.68,180,h*.4);q.fillStyle='#3a2414';q.beginPath();q.ellipse(w/2,h*.3,66,50,0,PI,2*PI);q.fill();q.fillStyle='#222';q.fillRect(w/2-28,h*.4,10,10);q.fillRect(w/2+18,h*.4,10,10);q.strokeStyle='#a33';q.lineWidth=4;q.beginPath();q.arc(w/2,h*.5,18,.2,PI-.2);q.stroke();}
  else{for(let i=0;i<14;i++){q.fillStyle=pal[i%3];const t2=rnd();if(t2<.4)q.fillRect(rnd()*w,rnd()*h,20+rnd()*90,20+rnd()*90);else{q.beginPath();q.arc(rnd()*w,rnd()*h,10+rnd()*50,0,7);q.fill();}}q.strokeStyle='#111';q.lineWidth=6;for(let i=0;i<4;i++){q.beginPath();q.moveTo(rnd()*w,0);q.lineTo(rnd()*w,h);q.stroke();}}
  q.globalAlpha=.12;for(let i=0;i<500;i++){q.fillStyle=rnd()<.5?'#000':'#fff';q.fillRect(rnd()*w,rnd()*h,3,1);}q.globalAlpha=1;}));
LIB.painting=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const w=o.w||.8,h=o.h||w*1.25,f=o.fw||.09,fc=o.frame||0xd9a83a;for(const s of[-1,1]){B(g,f,h+2*f,.06,fc,[s*(w/2+f/2),0,.03],T.metal);B(g,w+2*f,f,.06,fc,[0,s*(h/2+f/2),.03],T.metal);}B(g,w,h,.02,0x222,[0,0,.01],null,0);D(g,w,h,o.map||PK(paintT),[0,0,.022]);
  if(o.label!==false){B(g,.18,.1,.01,0xf3efe4,[w/2+f+.2,-h/2+.1,.005],null,.004);}if(o.light!==false){rod(g,[0,h/2+f,.03],[0,h/2+f+.06,.25],.012,0x2a2c33,0);const sp=C(g,.04,.06,.12,0x2a2c33,[0,h/2+f+.04,.28],null,.006);sp.rotation.x=-1.9;}return g;};
LIB.ropePost=(P,x,z,o={})=>{const g=N(P,x,z,o),br=0xd9a83a;C(g,.12,.14,.04,br,[0,.02,0],T.metal);C(g,.025,.03,.9,br,[0,.47,0],T.metal);S(g,.05,br,[0,.95,0],T.metal);TO(g,.035,.01,br,[0,.9,0],.005).rotation.y=PI/2;return g;};
LIB.velvetRope=(P,a,b,o={})=>{const g=G(P);LIB.ropePost(g,a[0],a[1]);LIB.ropePost(g,b[0],b[1]);const pts=cat([a[0],.88,a[1]],[b[0],.88,b[1]],.22);const cu=new THREE.CatmullRomCurve3(pts);add(g,new THREE.TubeGeometry(cu,24,.022,8),TT(o.col||0xb8202a,T.fabric)).add(new THREE.Mesh(new THREE.TubeGeometry(cu,24,.022+O,8),OUTM));return g;};
LIB.plinth=(P,x,z,o={})=>{const g=N(P,x,z,o),h=o.h||.9,w=o.w||.45;const mt=tx(128,128,(q,W2,H2)=>{q.fillStyle='#fff';q.fillRect(0,0,W2,H2);q.strokeStyle='rgba(120,120,130,.35)';q.lineWidth=1.5;for(let i=0;i<6;i++){let a=rnd()*W2,b=0;q.beginPath();q.moveTo(a,b);while(b<H2){a+=R(-12,12);b+=R(8,20);q.lineTo(a,b);}q.stroke();}});
  B(g,w+.08,.06,w+.08,0xe9e6df,[0,.03,0],mt);B(g,w,h-.12,w,o.col||0xf3f0ea,[0,h/2,0],mt);B(g,w+.08,.06,w+.08,0xe9e6df,[0,h-.03,0],mt);const k=o.kind||PK(['bust','vase','abstract','gem']);const top=G(g,[0,h,0]);
  if(k==='bust'){const st=0xd9d4c8;C(top,.1,.13,.08,st,[0,.04,0],mt);S(top,.17,st,[0,.18,0],mt,O,[1.2,.7,.75]);C(top,.05,.06,.1,st,[0,.3,0],mt);S(top,.11,st,[0,.43,0],mt,O,[.9,1.1,1]);S(top,.025,st,[0,.43,.105],mt,.006);S(top,.1,st,[0,.5,-.02],mt,O,[1,.6,1]);}
  else if(k==='vase'){LA(top,[[0,0],[.08,0],[.12,.08],[.15,.22],[.1,.36],[.06,.42],[.08,.46],[0,.46]],o.vc||0x2f6fbf,[0,0,0],STR('#ffffff','#e8c070',8,1));}
  else if(k==='gem'){add(top,new THREE.OctahedronGeometry(.15,0),TT(0x9ef0ff,null,{emissive:0x2b8fd6,emissiveIntensity:.4}),[0,.2,0],new THREE.OctahedronGeometry(.165,0));C(top,.1,.12,.04,0xd9a83a,[0,.02,0],T.metal);}
  else{add(top,new THREE.TorusKnotGeometry(.12,.035,64,8),TT(o.vc||0xe8833a,T.metal),[0,.24,0],new THREE.TorusKnotGeometry(.12,.035+O,64,8));C(top,.04,.05,.08,0x2a2c33,[0,.04,0]);}
  B(g,.12,.06,.01,0x2a2c33,[0,h*.6,w/2+.006],null,0);return g;};
LIB.museumBench=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.5;B(g,w,.12,.45,o.col||0x2f4a6a,[0,.44,0],T.fabric);for(let i=0;i<4;i++)S(g,.015,0x1c2a3a,[-w/2+w*(i+.5)/4,.505,0],null,0);for(const s of[-1,1])B(g,.06,.38,.4,0x2a2c33,[s*(w/2-.1),.19,0],T.metal);B(g,w-.2,.04,.06,0x2a2c33,[0,.1,0]);return g;};
LIB.guardDesk=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.2;B(g,w,.95,.5,o.col||0x6b4226,[0,.475,0],T.grain);B(g,w+.08,.05,.58,0xd9c9a6,[0,.97,0],T.grime);for(let i=0;i<3;i++)B(g,w/3-.05,.6,.01,0x5a361e,[-w/3+i*w/3,.48,.255],T.grain,.006);LIB.monitor(g,-.2,-.05,{y:1.0,w:.4});LIB.mug(g,.25,.05,{y:1.0});LIB.papers(g,.35,-.1,{y:1.0,n:3});
  const cap=G(g,[.1,1.0,.1]);S(cap,.08,0x1c2a4a,[0,.03,0],null,.006,[1,.4,1]);C(cap,.09,.09,.01,0x111,[0,.01,.05],null,.004);B(g,.4,.18,.02,0xd9a83a,[0,.75,.27],T.metal,.006);D(g,.36,.14,TXT(192,64,'#d9a83a',[['SECURITY',36,34,'#2a2c33']]),[0,.75,.282]);return g;};
LIB.column=(P,x,z,o={})=>{const g=N(P,x,z,o),h=o.h||3;B(g,.5,.2,.5,0xe9e6df,[0,.1,0],T.grime);const c=C(g,.17,.19,h-.4,0xf3f0ea,[0,h/2,0],STR('#ffffff','#e2ded4',16),O,16);B(g,.5,.2,.5,0xe9e6df,[0,h-.1,0],T.grime);return g;};
// ---------- FARM
LIB.cornRow=(P,x,z,o={})=>{const g=N(P,x,z,o),L=o.l||3,n=Math.round(L/.3);const ct=tx(128,256,(q,w,h)=>{for(let i=0;i<7;i++){q.save();q.translate(w/2,h-30-i*28);q.rotate((i%2?1:-1)*.7);q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(30,-10,60,8);q.quadraticCurveTo(30,4,0,6);q.fillStyle=`hsl(${80+rnd()*20},55%,${35+rnd()*12}%)`;q.fill();q.strokeStyle='#1a2a12';q.lineWidth=2;q.stroke();q.restore();}q.fillStyle='#6a8a2a';q.fillRect(w/2-3,10,6,h-10);q.fillStyle='#e8c14a';q.beginPath();q.ellipse(w/2+12,110,8,22,.3,0,7);q.fill();q.strokeStyle='#1a2a12';q.stroke();q.fillStyle='#d9b27a';q.fillRect(w/2-2,0,4,20);});
  const mt=new THREE.MeshToonMaterial({map:ct,gradientMap:TGR,alphaTest:.5,side:THREE.DoubleSide});for(let i=0;i<n;i++){const h=R(1.3,1.8);for(let k=0;k<2;k++){const m=add(g,new THREE.PlaneGeometry(.55,h),mt,[i*.3-L/2+R(-.05,.05),h/2,R(-.05,.05)]);m.rotation.y=k*PI/2+R(-.3,.3);m.castShadow=false;}}return g;};
LIB.cabbageRow=(P,x,z,o={})=>{const g=N(P,x,z,o),L=o.l||3,n=Math.round(L/.35);const sl=add(g,new THREE.BoxGeometry(L+.2,.08,.45),TT(0x7a4a28,T.grime),[0,.0,0]);sl.castShadow=false;for(let i=0;i<n;i++){const px=i*.35-L/2+.17;if(o.kind==='pumpkin'){const p=S(g,R(.13,.2),0xf08a24,[px,.12,R(-.05,.05)],STR('#ffffff','#d9701a',10),O,[1.2,.8,1.2]);C(g,.015,.02,.08,0x4f6a2a,[px,.27,0],null,.005);}else{S(g,.14,0x8fcf5a,[px,.12,0],T.leaf,.01);for(let k=0;k<5;k++){const a=k*1.25;S(g,.1,0x5fae44,[px+Math.cos(a)*.09,.08,Math.sin(a)*.09],T.leaf,.008,[1,.4,1]);}}}return g;};
LIB.fence=(P,a,b,o={})=>{const g=G(P),A=new THREE.Vector3(a[0],0,a[1]),Bv=new THREE.Vector3(b[0],0,b[1]),L=A.distanceTo(Bv),n=Math.max(1,Math.round(L/1.3)),c=o.col||0xb5874f,ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
  for(let i=0;i<=n;i++){const p=A.clone().lerp(Bv,i/n);const po=B(g,.11,1.05,.11,0x8a5a2b,[p.x,.52,p.z],T.grain,.012);po.rotation.y=-ang+R(-.06,.06);C(g,.0,.08,.08,0x8a5a2b,[p.x,1.09,p.z],null,.008,4);}
  const sg=G(g,[A.x,0,A.z]);sg.rotation.y=-ang;for(let i=0;i<n;i++){const x0=i*L/n,x1=(i+1)*L/n;for(const y of[.35,.8]){const r=B(sg,L/n+.04,.09,.04,PK([c,0xa8794a,0xc4914f]),[(x0+x1)/2,y+R(-.02,.02),.07],T.grain,.01);r.rotation.z=R(-.03,.03);}const br=B(sg,Math.hypot(L/n,.45),.07,.035,c,[(x0+x1)/2,.575,.1],T.grain,.008);br.rotation.z=Math.atan2(.45,L/n)*(i%2?1:-1);}
  if(o.base!==false){LIB.tufts(sg,L/2,.05,L,.25,Math.round(L*7),.45);for(let i=0;i<L*3;i++)S(sg,.03,PK([0xffffff,0xffe45c,0xff9ec4,0xc9b6ff]),[R(0,L),R(.08,.2),R(-.05,.15)],null,.005);}
  if(o.sign){const sgn=G(sg,[L*.5,.6,.11]);B(sgn,.6,.3,.03,0x8a5a2b,[0,0,0],T.plank);D(sgn,.56,.26,TXT(256,128,'#8a5a2b',[[o.sign,70,56,'#fff3d6']]),[0,0,.017]);}return g;};
// ---------- LAB
LIB.flask=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||PK([0x7ee081,0x4fd1ff,0xff6b8b,0xffcc4d,0xb07cff]),k=o.kind||PK(['flask','beaker','bottle']),s=o.fs||1,gl=TT(0xdff2ff,null,{transparent:true,opacity:.35,depthWrite:false}),liq=E(c,.55);
  if(k==='flask'){LA(g,[[0,0],[.08*s,0],[.085*s,.02*s],[.03*s,.14*s],[.025*s,.22*s],[0,.22*s]],gl,[0,0,0],null,.005);LA(g,[[0,0],[.075*s,0],[.08*s,.02*s],[.045*s,.08*s],[0,.08*s]],liq,[0,.003,0],null,0);}
  else if(k==='beaker'){C(g,.05*s,.05*s,.14*s,gl,[0,.07*s,0],null,.005,14,true);C(g,.047*s,.047*s,.08*s,liq,[0,.042*s,0],null,0,14);for(let i=0;i<3;i++)B(g,.012,.003,.002,0x333,[.035*s,(.04+i*.03)*s,.04*s],null,0);}
  else{C(g,.04*s,.04*s,.16*s,liq,[0,.08*s,0],null,.005,12);C(g,.015*s,.02*s,.04*s,gl,[0,.18*s,0],null,.004,8);C(g,.017*s,.017*s,.025*s,0x2a2c33,[0,.21*s,0],null,.004,8);C(g,.041*s,.041*s,.06*s,0xffffff,[0,.08*s,0],T.label,0,12,true);}
  if(o.bub)for(let i=0;i<3;i++){const b=S(g,.012,0xffffff,[R(-.02,.02),R(.03,.1)*s,R(-.02,.02)],null,0);b.castShadow=false;}return g;};
LIB.tubeRack=(P,x,z,o={})=>{const g=N(P,x,z,o);B(g,.3,.02,.08,0xd9dde3,[0,.01,0],T.metal,.005);B(g,.3,.02,.08,0xd9dde3,[0,.1,0],T.metal,.005);for(const s of[-1,1])B(g,.02,.1,.08,0xd9dde3,[s*.14,.055,0],null,.005);for(let i=0;i<6;i++){C(g,.012,.012,.16,TT(0xdff2ff,null,{transparent:true,opacity:.4,depthWrite:false}),[-.12+i*.048,.1,0],null,.004,8);C(g,.011,.011,R(.04,.11),E(PK([0x7ee081,0x4fd1ff,0xff6b8b,0xffcc4d]),.5),[-.12+i*.048,.05,0],null,0,8).position.y=.06;}return g;};
LIB.microscope=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xf3efe4;B(g,.18,.03,.24,c,[0,.015,0],T.metal);rod(g,[0,.03,-.08],[0,.3,-.06],.03,c);B(g,.14,.015,.12,0x2a2c33,[0,.13,.02]);rod(g,[0,.32,-.04],[0,.2,.06],.025,0x2a2c33);rod(g,[0,.32,-.04],[0,.42,-.08],.018,0x2a2c33);C(g,.04,.04,.03,0x8a8f96,[.05,.2,-.06],null,.005).rotation.z=PI/2;C(g,.03,.02,.04,0x8a8f96,[0,.19,.07],null,.004);return g;};
LIB.machine=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||.9,h=o.h||1.6,c=o.col||0xb8c0c9;B(g,w,h,.6,c,[0,h/2,0],T.metal);B(g,w*.8,h*.32,.02,0x14304f,[0,h*.72,.31],null,.008);D(g,w*.76,h*.28,T.screen[1],[0,h*.72,.322],0,0);
  for(let i=0;i<3;i++){const d=add(g,new THREE.CircleGeometry(.07,20),TT(0xffffff,T.clock),[-w/3+i*w/3,h*.45,.31]);TO(g,.07,.012,0x2a2c33,[-w/3+i*w/3,h*.45,.31],.004);}for(let i=0;i<6;i++){S(g,.025,i%2?E(0xff3b30,1.2):E(0x34c759,1.2),[-w/2+.1+i*(w-.2)/5,h*.32,.31],null,.005);}
  for(let i=0;i<4;i++)B(g,.05,.1,.04,0x2a2c33,[-w/2+.15+i*.12,h*.2,.32],null,.005).rotation.x=R(-.4,.4);B(g,w*.9,.06,.06,0xf2c230,[0,.05,.3],STR('#f2c230','#222222',10),.006);for(let i=0;i<3;i++)rod(g,[w/2-.1-i*.1,h,0],[w/2-.1-i*.1,h+.6,-.2],.03,PK([0xd8322a,0x2f6fbf,0x2a2c33]),.008);return g;};
LIB.labBench=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||2,d=.7,h=.9;B(g,w,h-.05,d-.05,o.col||0xe6e8eb,[0,(h-.05)/2,0],T.metal);B(g,w+.04,.05,d,0x2a2c33,[0,h-.025,0],T.grime);const nd=Math.floor(w/.5);for(let i=0;i<nd;i++){B(g,w/nd-.04,h*.38,.01,0xd9dde3,[-w/2+(i+.5)*w/nd,h*.62,d/2-.02],null,.006);B(g,.12,.02,.02,0x2a2c33,[-w/2+(i+.5)*w/nd,h*.72,d/2],null,.004);B(g,w/nd-.04,h*.38,.01,0xd9dde3,[-w/2+(i+.5)*w/nd,h*.22,d/2-.02],null,.006);}
  if(o.stuff!==false){const y=h;let px=-w/2+.15;while(px<w/2-.15){const r=rnd();if(r<.5)LIB.flask(g,px,R(-.2,.15),{y,bub:1});else if(r<.65)LIB.tubeRack(g,px+.05,R(-.15,.1),{y});else if(r<.75)LIB.microscope(g,px,R(-.2,0),{y,ry:R(-.5,.5)});else if(r<.85)LIB.papers(g,px,0,{y,n:3,s:.7});else LIB.flask(g,px,R(-.2,.15),{y,fs:1.5});px+=R(.15,.3);}}return g;};
LIB.fumeHood=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.4;B(g,w,.9,.75,0xe6e8eb,[0,.45,0],T.metal);B(g,w,1.1,.08,0xe6e8eb,[0,1.45,-.33],T.metal);for(const s of[-1,1])B(g,.08,1.1,.75,0xe6e8eb,[s*(w/2-.04),1.45,0],T.metal);B(g,w,.4,.75,0xd9dde3,[0,2.2,0],T.metal);B(g,w-.16,.6,.02,TT(0xdff2ff,null,{transparent:true,opacity:.3,depthWrite:false}),[0,1.45,.36],null,0);B(g,w-.16,.04,.05,0x2a2c33,[0,1.15,.37],null,.006);
  LIB.flask(g,-.3,0,{y:.9,fs:1.6,bub:1});LIB.flask(g,.1,-.1,{y:.9,kind:'beaker',fs:1.5});LIB.tubeRack(g,.4,0,{y:.9});C(g,.15,.15,.5,0xd9dde3,[0,2.65,0],T.metal);B(g,.5,.12,.02,0xf2c230,[0,2.2,.38],null,.006);D(g,.46,.1,TXT(256,64,'#f2c230',[['CAUTION',34,44,'#222']]),[0,2.2,.392]);return g;};
LIB.warnSign=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const sh=new THREE.Shape();sh.moveTo(-.2,-.17);sh.lineTo(.2,-.17);sh.lineTo(0,.18);sh.closePath();add(g,new THREE.ShapeGeometry(sh),TT(0x222222),[0,0,0]).scale.setScalar(1.12);add(g,new THREE.ShapeGeometry(sh),TT(0xf2c230),[0,0,.005]);B(g,.03,.12,.005,0x222,[0,0,.01],null,0);B(g,.03,.03,.005,0x222,[0,-.11,.01],null,0);return g;};
LIB.cable=(P,a,b,o={})=>{const pts=[];for(let i=0;i<=12;i++){const u=i/12;pts.push(new THREE.Vector3(lerp(a[0],b[0],u)+Math.sin(u*9)*.15,.02,lerp(a[1],b[1],u)+Math.cos(u*7)*.1));}return add(P,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.018,6),TT(o.col||PK([0x2a2c33,0xd8322a,0x2f6fbf,0xf2c230])));};
LIB.pipe=(P,a,b,o={})=>rod(P,a,b,o.r||.06,o.col||0xb8c0c9,O,o.r||.06,12,T.metal);
// ---------- FARM (Dec 5): tractor, chicken, coop, scarecrow, wheelbarrow, pumpkin, sunflower, rail fence
const dkc=(c,k=.82)=>new THREE.Color(c).multiplyScalar(k).getHex();
T.tread=tx(256,64,(x,w,h)=>{x.fillStyle='#2a2c33';x.fillRect(0,0,w,h);x.strokeStyle='#15161a';x.lineWidth=7;for(let i=0;i<w;i+=16){x.beginPath();x.moveTo(i,4);x.lineTo(i+10,h/2);x.lineTo(i,h-4);x.stroke();}speck(x,w,h,80,['#5a4a3a','#7a6248'],1,4,.3,.6);},[3,1]);
T.grille=tx(64,64,(x,w,h)=>{x.fillStyle='#2a2c33';x.fillRect(0,0,w,h);x.fillStyle='#9aa0a8';for(let i=4;i<w;i+=8)x.fillRect(i,4,4,h-8);});
T.plaid=tx(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.28)';for(let i=0;i<w;i+=32){x.fillRect(i,0,12,h);x.fillRect(0,i,w,12);}x.fillStyle='rgba(255,230,120,.5)';for(let i=20;i<w;i+=32){x.fillRect(i,0,3,h);x.fillRect(0,i,w,3);}},[2,2]);
T.burlap=tx(128,128,(x,w,h)=>{x.fillStyle='#d8bf86';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,90,45,.4)';x.lineWidth=2;for(let i=0;i<w;i+=5){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke();}},[2,2]);
T.seeds=tx(128,128,(x,w,h)=>{x.fillStyle='#5a3414';x.fillRect(0,0,w,h);for(let i=0;i<260;i++){const a=i*2.4,r=Math.sqrt(i)*3.8;x.fillStyle=i%3?'#3a200c':'#8a5a24';x.beginPath();x.arc(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r,2.2,0,7);x.fill();}});
T.mesh=tx(64,64,(x,w,h)=>{x.fillStyle='#2a1a10';x.fillRect(0,0,w,h);x.strokeStyle='#c9c9c9';x.lineWidth=1.5;for(let i=-64;i<128;i+=10){x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.stroke();x.beginPath();x.moveTo(i,64);x.lineTo(i+64,0);x.stroke();}x.strokeStyle='#6b4423';x.lineWidth=6;x.strokeRect(0,0,w,h);});
const scareT=tx(128,128,(x,w,h)=>{x.lineCap='round';for(const s of[-1,1]){x.beginPath();x.arc(64+s*26,48,13,0,7);x.fillStyle='#1a1210';x.fill();x.strokeStyle='#e8e0c8';x.lineWidth=2;x.beginPath();x.moveTo(64+s*26-5,48-5);x.lineTo(64+s*26+5,48+5);x.moveTo(64+s*26+5,48-5);x.lineTo(64+s*26-5,48+5);x.stroke();}
  x.strokeStyle='#1a1210';x.lineWidth=5;x.beginPath();x.moveTo(30,84);x.quadraticCurveTo(64,108,98,82);x.stroke();x.lineWidth=3;for(let i=0;i<6;i++){const u=36+i*12,v=84+Math.sin((i+.5)/6*PI)*12;x.beginPath();x.moveTo(u,v-8);x.lineTo(u,v+8);x.stroke();}x.fillStyle='#e8822a';x.beginPath();x.moveTo(64,58);x.lineTo(56,74);x.lineTo(72,74);x.closePath();x.fill();});
const petalT=tx(64,128,(x,w,h)=>{x.beginPath();x.moveTo(w/2,h-2);x.bezierCurveTo(2,h*.55,10,8,w/2,2);x.bezierCurveTo(w-10,8,w-2,h*.55,w/2,h-2);x.fillStyle='#ffc61a';x.fill();x.lineWidth=5;x.strokeStyle='#1a1210';x.stroke();x.strokeStyle='#ffe27a';x.lineWidth=3;x.beginPath();x.moveTo(w/2,h-10);x.lineTo(w/2,16);x.stroke();});
const wheel=(g,px,py,pz,r,w,hub)=>{const wg=G(g,[px,py,pz]);C(wg,r,r,w,0x2a2c33,[0,0,0],T.tread,O,28).rotation.x=PI/2;const n=Math.round(r*28);for(let i=0;i<n;i++){const a=i*2*PI/n,l=B(wg,.05,.045,w*.92,0x1e2026,[Math.cos(a)*(r+.012),Math.sin(a)*(r+.012),0],null,.006);l.rotation.z=a;}
  C(wg,r*.58,r*.58,w+.02,hub,[0,0,0],T.metal,O,20).rotation.x=PI/2;C(wg,r*.2,r*.24,w+.06,0x3a3d44,[0,0,0],T.metal,.008).rotation.x=PI/2;for(let i=0;i<6;i++){const a=i*PI/3;for(const s of[-1,1])S(wg,.018*r/.3,0xe8e8e8,[Math.cos(a)*r*.38,Math.sin(a)*r*.38,s*(w/2+.012)],null,.004);}return wg;};
LIB.tractor=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xd8322a,hub=o.hub||0xf2c230,dk=0x2a2c33;
  for(const s of[-1,1]){wheel(g,-.55,.52,s*.52,.52,.3,hub);wheel(g,.78,.28,s*.42,.28,.17,hub);const f=TO(g,.6,.05,c,[-.55,.52,s*.52],O,PI);f.scale.z=3.4;}
  B(g,1.9,.14,.34,dk,[.1,.4,0],T.metal);B(g,1.05,.5,.52,c,[.38,.72,0],T.metal);C(g,.26,.26,1.05,c,[.38,.97,0],T.metal,O,20,false).rotation.z=PI/2;const tp=G(g);tp.children;
  B(g,.04,.42,.44,dk,[.92,.72,0],T.grille);B(g,1.06,.05,.53,hub,[.38,.62,0],null,.008);for(const s of[-1,1]){S(g,.06,E(0xfff3c0,.6),[.9,.92,s*.2],null,.01);C(g,.075,.075,.04,dk,[.88,.92,s*.2],null,.008).rotation.z=PI/2;
    for(let i=0;i<4;i++)B(g,.12,.025,.01,dk,[.55+i*.08,.82,s*.265],null,0);}
  rod(g,[.62,1.1,.14],[.62,1.75,.14],.035,dk);C(g,.05,.04,.06,dk,[.62,1.78,.14]);C(g,.06,.06,.06,dk,[.62,1.12,.14]);
  C(g,.14,.14,.5,dkc(c),[-.15,.95,0],T.metal,O,16).rotation.x=PI/2;S(g,.04,0xaab3bd,[-.15,1.1,.2],null,.006);
  B(g,.72,.06,.86,dk,[-.55,.86,0],T.metal);B(g,.32,.09,.3,0x3a2a20,[-.62,1.02,0],T.fabric);B(g,.08,.36,.32,0x3a2a20,[-.8,1.2,0],T.fabric);
  rod(g,[-.05,.95,0],[-.3,1.32,0],.022,dk);const sw=TO(g,.13,.018,dk,[-.32,1.34,0]);sw.rotation.set(0,PI/2,0);sw.rotation.x=0;sw.rotateY(0);sw.rotation.z=.9;sw.rotation.y=PI/2;
  for(const a of[-.9,-.22])for(const s of[-1,1])rod(g,[a,.88,s*.38],[a,1.96,s*.38],.025,dk);B(g,.92,.07,1.0,o.roof||0xf3efe4,[-.56,2.0,0],T.metal);B(g,.94,.04,1.02,hub,[-.56,1.95,0],null,.008);
  B(g,.1,.12,.5,dk,[-1.0,.45,0],T.metal);rod(g,[-1.02,.45,0],[-1.25,.42,0],.03,0x9aa0a8);return g;};
LIB.chicken=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||PK([0xffffff,0xffffff,0xb5652e]),c2=dkc(c,.86),yel=0xffb31a,red=0xe53935;if(o.ry==null)g.rotation.y=R(0,6);const b=G(g,[0,0,0]);
  S(b,.11,c,[0,.19,0],null,.01,[1.25,1,.95]);S(b,.06,c,[.06,.15,0],null,.008,[1.2,1,1]);for(let i=0;i<3;i++){const tf=S(b,.055,i===1?c2:c,[-.13,.27+i*.02,(i-1)*.03],null,.008,[.45,1.25,.35]);tf.rotation.z=.6;}
  for(const s of[-1,1]){const wg=S(b,.07,c2,[-.01,.2,s*.095],null,.008,[1.3,.75,.3]);wg.rotation.z=.25;}
  const hg=G(b,[.11,.27,0]);if(o.peck){hg.position.set(.17,.15,0);hg.rotation.z=-1.1;}rod(hg,[-.02,-.06,0],[0,.02,0],.045,c,.008);S(hg,.058,c,[0,.05,0],null,.01);
  for(let i=0;i<3;i++)S(hg,.022+.004*(i===1),red,[-.025+i*.024,.105+(i===1?.012:0),0],null,.006,[1,1.2,.6]);
  const bk=C(hg,0,.022,.055,yel,[.075,.04,0],null,.006,8);bk.rotation.z=-PI/2;S(hg,.016,red,[.05,-.005,0],null,.005,[1,1.6,.8]);
  for(const s of[-1,1]){S(hg,.013,0x111111,[.035,.06,s*.042],null,0);S(hg,.004,0xffffff,[.04,.066,s*.052],null,0);}
  for(const s of[-1,1]){rod(g,[0,.11,s*.035],[.01,.0,s*.035],.009,yel,.005);for(const a of[-.5,0,.5])rod(g,[.01,.004,s*.035],[.01+Math.cos(a)*.05,.004,s*.035+Math.sin(a)*.04],.006,yel,.004);}
  return g;};
LIB.coop=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xc0392b,wd=0xa8794a,wh=0xf3efe4,rc=o.roof||0x5b5f66;
  for(const sx of[-1,1])for(const sz of[-1,1])C(g,.045,.05,.47,0x7a5232,[sx*.5,.235,sz*.33],T.grain,O,8);B(g,1.2,.08,.86,wd,[0,.47,0],T.plank);
  B(g,1.1,.74,.8,c,[0,.88,0],T.plank);for(const sx of[-1,1])for(const sz of[-1,1])B(g,.06,.76,.06,wh,[sx*.55,.88,sz*.4],T.grain,.008);B(g,1.14,.06,.84,wh,[0,1.25,0],T.grain,.008);
  const gb=C(g,.635,.635,.8,c,[0,1.31,0],T.plank,O,3);gb.rotation.x=-PI/2;gb.scale.z=.295;
  for(const s of[-1,1]){const r=B(g,.74,.06,1.02,rc,[s*.31,1.39,0],T.plank);r.rotation.z=-s*.47;}C(g,.04,.04,1.04,wh,[0,1.52,0],null,.008).rotation.x=PI/2;
  B(g,.32,.4,.02,0x2a1a10,[-.22,.74,.41],null,.01);for(const s of[-1,1])B(g,.04,.44,.03,wh,[-.22+s*.18,.74,.415],null,.006);B(g,.4,.04,.03,wh,[-.22,.96,.415],null,.006);
  D(g,.3,.24,T.mesh,[.25,.98,.405]);B(g,.36,.04,.03,wh,[.25,.84,.415],null,.006);B(g,.36,.04,.03,wh,[.25,1.12,.415],null,.006);
  const rp=B(g,.3,.03,.86,wd,[-.22,.24,.78],T.plank);rp.rotation.x=.6;for(let i=0;i<6;i++)B(rp,.3,.025,.025,0x7a5232,[0,.025,-.33+i*.13],null,.005);
  B(g,.34,.34,.56,c,[.72,.78,0],T.plank);const ld=B(g,.42,.04,.62,rc,[.73,.98,0],T.plank);ld.rotation.z=-.3;for(let i=0;i<9;i++)rod(g,[.58,.9+R(-.02,.03),R(-.25,.25)],[.54+R(-.05,.03),.82+R(-.05,.12),R(-.3,.3)],.008,0xe8c66a,0);
  for(let i=0;i<14;i++)rod(g,[R(-.5,.5),0,R(.3,.9)],[R(-.55,.55),R(.02,.08),R(.25,1)],.007,0xe8c66a,0);return g;};
LIB.scarecrow=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xc0392b,straw=0xe8c66a,pant=o.pant||0x3d6fa8;
  rod(g,[0,0,0],[0,2.05,0],.04,0x7a5232,O,.045,8,T.bark);rod(g,[-.62,1.52,0],[.62,1.52,0],.035,0x7a5232,O,.035,8,T.bark);
  C(g,.2,.27,.62,c,[0,1.3,0],T.plaid,O,12);rod(g,[-.55,1.52,0],[.55,1.52,0],.075,c,O,.075,10,T.plaid);C(g,.1,.1,.08,dkc(c),[0,1.62,0],null,.008);
  for(const s of[-1,1]){for(let i=0;i<7;i++){const a=R(-.7,.7);rod(g,[s*.56,1.52,0],[s*(.68+R(0,.06)),1.52+Math.sin(a)*.1,Math.cos(a)*.08],.008,straw,0);}
    const lg=C(g,.09,.1,.48,pant,[s*.1,.82,0],T.fabric,O,10);lg.rotation.z=s*.06;for(let i=0;i<6;i++)rod(g,[s*.1,.6,0],[s*(.1+R(-.08,.08)),.48+R(-.03,.03),R(-.07,.07)],.008,straw,0);}
  B(g,.1,.1,.02,0xf2c230,[-.1,.9,.1],T.fabric,.006);B(g,.42,.08,.24,0x5a3a22,[0,1.04,0],null,.008);for(let i=0;i<4;i++)S(g,.013,0xf3efe4,[.0,1.42-i*.08,.27-i*.01],null,.004);
  S(g,.18,0xffffff,[0,1.86,0],T.burlap,O,[1,1.1,.95]);card(g,.27,.27,scareT,[0,1.85,.172]);rod(g,[-.12,1.7,.08],[.12,1.7,.08],.012,0x8a5a24,.005);
  const h=G(g,[.02,2.02,0]);h.rotation.z=-.15;h.rotation.x=-.1;C(h,.34,.34,.025,straw,[0,0,0],T.burlap,O,20);C(h,.14,.17,.2,straw,[0,.1,0],T.burlap,O,16);C(h,.172,.172,.05,0xd23b30,[0,.03,0],null,.006,16);
  if(o.crow!==false){const cw=G(g,[.48,1.6,0]);S(cw,.07,0x22242a,[0,.06,0],null,.008,[1.3,1,.9]);S(cw,.045,0x22242a,[.07,.12,0],null,.008);const bk=C(cw,0,.018,.05,0xf2a01a,[.12,.12,0],null,.005,6);bk.rotation.z=-PI/2;S(cw,.009,0xffffff,[.095,.135,.03],null,0);const tl=S(cw,.04,0x22242a,[-.1,.07,0],null,.006,[1.4,.4,.7]);tl.rotation.z=.4;}
  return g;};
LIB.wheelbarrow=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x2f8f6a,dk=0x2a2c33;const tg=G(g,[0,.5,0]);tg.scale.set(1.35,1,.85);
  const tr=C(tg,.38,.24,.28,c,[0,0,0],T.metal,O,4);tr.rotation.y=PI/4;const fl=C(tg,.33,.33,.02,(o.load==='soil'||o.load==null&&o.fill!==false)?0x5a3a22:0x3a3d44,[0,.1,0],null,0,4);fl.rotation.y=PI/4;
  wheel(g,.68,.18,0,.18,.09,0xf2c230);rod(g,[.66,.18,0],[.3,.42,.12],.016,dk,.006);rod(g,[.66,.18,0],[.3,.42,-.12],.016,dk,.006);
  for(const s of[-1,1]){rod(g,[.45,.36,s*.15],[-.95,.6,s*.22],.025,0x8a5a2b,O,.025,8,T.grain);C(g,.035,.035,.14,0x3a2a20,[-.98,.61,s*.22],null,.006).rotation.z=PI/2+.17;rod(g,[-.3,.42,s*.18],[-.36,0,s*.2],.02,dk,.006);}
  if((o.load??(o.fill===false?0:'pumpkins'))==='pumpkins'){LIB.pumpkin(g,-.05,0,{y:.6,ps:.55});LIB.pumpkin(g,.18,.1,{y:.58,ps:.45,ry:1});LIB.pumpkin(g,.1,-.12,{y:.6,ps:.4,ry:2});}
  return g;};
LIB.pumpkin=(P,x,z,o={})=>{const g=N(P,x,z,o),r=.25*(o.ps||1),c=o.col||0xf07a1a;for(let i=0;i<9;i++){const a=i*2*PI/9;S(g,r*.55,i%2?c:dkc(c,.92),[Math.cos(a)*r*.42,r*.62,Math.sin(a)*r*.42],null,.008,[.8,1,.8]);}
  S(g,r*.55,c,[0,r*.66,0],null,0,[1,.95,1]);rod(g,[0,r*1.05,0],[r*.12,r*1.4,.02],r*.09,0x5a6a2a,.008,r*.13);
  if(o.vine!==false){const v=[];for(let i=0;i<10;i++)v.push([r*.1+Math.cos(i*.9)*r*.35*(1-i/14),r*1.1+i*r*.04,Math.sin(i*.9)*r*.35*(1-i/14)]);for(let i=0;i<9;i++)rod(g,v[i],v[i+1],.006,0x4f8a2e,0);
    const lf=card(g,r*.9,r*1.4,leafT,[-r*.6,r*.9,r*.2]);lf.rotation.set(-.9,R(0,3),.4);}return g;};
LIB.sunflower=(P,x,z,o={})=>{const g=N(P,x,z,o),h=o.h||1.6;rod(g,[0,0,0],[.04,h,0],.022,0x4f8a2e,.008,.03);
  for(let i=0;i<3;i++){const l=card(g,.18,.34,leafT,[0,h*(.3+i*.2),0]);l.rotation.set(-.9+R(-.2,.2),i*2.1+R(0,1),.5);}
  const hd=G(g,[.04,h,.04]);hd.rotation.x=-(o.nod??.35);hd.rotation.y=o.face||0;C(hd,.17,.19,.05,0x4f8a2e,[0,0,-.03],null,.008,20).rotation.x=PI/2;
  const pm=new THREE.MeshToonMaterial({map:petalT,gradientMap:TGR,alphaTest:.5,side:THREE.DoubleSide});for(let k=0;k<2;k++)for(let i=0;i<14;i++){const a=(i+k*.5)*2*PI/14,pl=add(hd,new THREE.PlaneGeometry(.1,.2),pm,[Math.cos(a)*.2,Math.sin(a)*.2,.005+k*.008]);pl.rotation.z=a-PI/2;pl.castShadow=false;}
  C(hd,.12,.12,.05,0xffffff,[0,0,.03],T.seeds,.01,24).rotation.x=PI/2;hd.children[hd.children.length-1].rotation.y=PI/2;return g;};
LIB.railFence=(P,x0,z0,x1,z1,o={})=>{const g=G(P),dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),n=Math.max(1,Math.round(l/(o.gap||1.3))),c=o.col||0x9a7a58;
  for(let i=0;i<=n;i++){const u=i/n,px=x0+dx*u,pz=z0+dz*u;const p=B(g,.1,.95,.1,c,[px,.475,pz],T.grain);p.rotation.y=-Math.atan2(dz,dx)+R(-.1,.1);p.rotation.z=R(-.05,.05);B(g,.13,.03,.13,dkc(c,.8),[px,.96,pz],null,.008);if(o.tufts!==false)LIB.tuft(g,px+R(-.1,.1),pz+.05,.6);}
  for(const y of[.38,.75])for(let i=0;i<n;i++){const a=[x0+dx*i/n,y+R(-.03,.03),z0+dz*i/n],b=[x0+dx*(i+1)/n,y+R(-.03,.03),z0+dz*(i+1)/n];rod(g,a,b,.035,c,O,.035,6,T.grain);}return g;};
// ---------- FARM SET: dirt yard acting area, coop + scarecrow left, tractor right, fence + sunflowers, barn/silo/windmill/house behind
LIB.scene_farm=P=>{const K=KIT.set({ground:'grass',hills:'green',far:'tree.round',pieces:[['barn',-4.6,-11],['silo',-7.4,-11.6],['house',5.2,-12,{wall:0xf2e3c2,roof:0x7a4a3a}],['windmill',1.2,-17],['tree.round',-1.8,-13,1.3],['tree.autumn',8,-10,1.2],['tree.round',-10,-9,1.4],['tree.pine',3,-14,1.2]],scatter:{grass:30,flowers:40,rocks:6,bushes:4}});P.add(K);
  const yardT=TEX.sand([3,3]);const yd=add(P,new THREE.CircleGeometry(3.2,40),TT(0xc8a070,yardT),[0,.012,.3]);yd.rotation.x=-PI/2;yd.scale.set(1.3,.9,1);yd.castShadow=false;
  // background: fence line with sunflowers, hay, far pumpkin patch
  LIB.railFence(P,-7,-4.2,-.9,-4.2);LIB.railFence(P,.9,-4.2,7,-4.2);LIB.railFence(P,-.9,-4.2,-.6,-5.2,{tufts:false});LIB.railFence(P,.9,-4.2,.6,-5.2,{tufts:false});
  for(let i=0;i<14;i++){const x=-6.4+i*.95+R(-.2,.2);if(Math.abs(x)<1.1)continue;LIB.sunflower(P,x,-4.55+R(-.15,.15),{h:R(1.5,2.1),face:R(-.3,.3)});}
  for(const[x,z,s]of[[-3,-6,1],[-2.2,-6.6,.85],[3.4,-6.4,1.1],[4.3,-7,.9],[-5.5,-7.5,1.2]])LIB.hay(P,x,z,s);
  for(let i=0;i<22;i++)LIB.pumpkin(P,R(-6,6),R(-8.5,-5.6),{ps:R(.6,1.1),ry:R(0,6)});
  // midground: coop, scarecrow, tractor, wheelbarrow, chickens, crates, milk/bucket
  LIB.coop(P,-2.45,-2.3,{ry:.35});LIB.scarecrow(P,-.9,-3.3,{ry:.15});LIB.tractor(P,1.75,-3.0,{ry:-2.55});LIB.hay(P,2.9,-2.2,.8);LIB.crate(P,2.7,-1.4,{ry:-.4});LIB.pumpkin(P,2.4,-1.1,{ps:1.2});LIB.wheelbarrow(P,1.45,-1.4,{ry:-.5,load:'pumpkins'});
  LIB.crate(P,-1.5,-1.3,{ry:.3});LIB.crate(P,-1.55,-1.3,{y:.42,s:.8,ry:.8});LIB.basket(P,-1.05,-1.0,.7);LIB.bucket(P,1.1,-.8,{spade:false,col:0x9aa0a8});
  for(const[x,z,k]of[[-1.2,-2.0,0],[-.4,-1.6,1],[.5,-2.1,0],[.95,-1.0,1],[-1.75,-.6,0],[2.0,-.4,1],[-2.6,-.9,0],[1.6,-3.0,1]])LIB.chicken(P,x,z,{ry:R(0,6),peck:k,col:rnd()<.4?0xb5652e:0xffffff});
  for(let i=0;i<10;i++)LIB.pumpkin(P,R(-3.4,3.4),R(-3.6,-2.6),{ps:R(.5,.9),ry:R(0,6)});
  LIB.tufts(P,0,-3,8,1.4,40,1.1);LIB.poppies(P,0,-3.4,9,1.2,50,.9);LIB.poppies(P,-3.2,-.5,1.4,2.6,24,.9);LIB.poppies(P,3.2,-.5,1.4,2.6,24,.9);
  LIB.tufts(P,-3,0,1.2,3,20,1.1);LIB.tufts(P,3,0,1.2,3,20,1.1);LIB.rubble(P,0,-.4,60,2.2,.6,[0xa8794a,0x8a5a32,0xc8a070,0x9a9488]);
  for(let i=0;i<30;i++)rod(P,[R(-2,2),.01,R(-1.5,1.5)],[R(-2,2),.015,R(-1.5,1.5)],.004,0xe8c66a,0);
  // foreground frame: pumpkins, chicken, hay, tall grass, poppies, sunflower in the corners
  LIB.pumpkin(P,-.75,1.75,{ps:1.1,ry:.4});LIB.pumpkin(P,-.45,1.95,{ps:.7,ry:2});LIB.pumpkin(P,.75,1.85,{ps:.9,ry:1.2});LIB.chicken(P,.4,1.55,{ry:-2.4,col:0xb5652e});
  LIB.sunflower(P,-1.45,1.9,{h:1.15,nod:.2,face:.4});LIB.sunflower(P,1.6,1.6,{h:1.0,nod:.1,face:-.5});LIB.hay(P,1.3,1.7,.6);LIB.basket(P,-.2,2.2,.6);
  for(const s of[-1,1]){LIB.tufts(P,s*1.0,2.2,1.1,1.0,18,1.1);LIB.poppies(P,s*1.0,2.1,1.0,1.0,12,.85);}LIB.tufts(P,0,2.3,.9,.6,8,.7);LIB.rubble(P,0,1.9,24,.9,.5,[0xa8794a,0x8a5a32,0x9a9488]);
  return{cam:[0,.85,3.4,0,1.0,0],fov:58,update:t=>K.update(t)};};

// ---------- ceiling detail, wall finishes, extra lab kit, 3D tiki bar
LIB.vent=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);const w=o.w||.6;B(g,w,.04,w,0xd9dde3,[0,-.02,0],T.metal,.008);for(let i=0;i<6;i++)B(g,w-.08,.012,.03,0x8a8f96,[0,-.045,-w/2+.08+i*(w-.16)/5],null,0);return g;};
LIB.duct=(P,a,b,o={})=>{const r=o.r||.18,g=G(P);const m=rod(g,a,b,r,o.col||0xc9ced6,O,r,16,T.metal);const A=new THREE.Vector3(...a),Bv=new THREE.Vector3(...b),L=A.distanceTo(Bv);for(let i=1;i<L/.8;i++){const p=A.clone().lerp(Bv,i*.8/L);const rg=rod(g,[p.x,p.y,p.z].map((v,k)=>v-(Bv.toArray()[k]-A.toArray()[k])/L*.02),[p.x,p.y,p.z].map((v,k)=>v+(Bv.toArray()[k]-A.toArray()[k])/L*.02),r+.015,0x9aa4ae,.006,r+.015,16);}
  for(let i=0;i<L/1.6;i++){const p=A.clone().lerp(Bv,(i+.5)*1.6/L);rod(g,[p.x,p.y+r,p.z],[p.x,p.y+r+.35,p.z],.01,0x5a5f66,0);}return g;};
const damaskT=(bg,fg)=>{const t=tx(256,256,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;for(const[cx,cy]of[[64,64],[192,192],[192,-64],[-64,192],[192,64+256],[64+256,192]]){x.save();x.translate(cx,cy);for(let k=0;k<4;k++){x.rotate(PI/2);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(20,-10,30,-40,0,-58);x.bezierCurveTo(-30,-40,-20,-10,0,0);x.fill();x.beginPath();x.arc(26,-26,8,0,7);x.fill();}x.beginPath();x.arc(0,0,10,0,7);x.fill();x.restore();}
  for(let i=0;i<w;i+=128){x.fillRect(i+126,0,2,h);}});paintOver(t,.8,{cracks:0});return t;};
LIB.damask=damaskT;
LIB.wainscot=(P,x0,x1,z,o={})=>{const g=G(P,[0,0,z]),h=o.h||1.0,c=o.col||0x6b4226,w=x1-x0;B(g,w,h,.05,c,[(x0+x1)/2,h/2,.025],T.grain,0);const n=Math.round(w/.7);for(let i=0;i<n;i++){const px=x0+(i+.5)*w/n;B(g,w/n-.16,h-.3,.02,new THREE.Color(c).multiplyScalar(1.15).getHex(),[px,h/2,.06],T.grain,.006);}
  B(g,w,.06,.09,new THREE.Color(c).multiplyScalar(.8).getHex(),[(x0+x1)/2,h,.05],T.grain,.008);B(g,w,.14,.07,new THREE.Color(c).multiplyScalar(.7).getHex(),[(x0+x1)/2,.07,.05],T.grain,.008);LIB.ao(g,w,.5,[(x0+x1)/2,.25,.1],{});return g;};
const labPosterT=[tx(256,320,(x,w,h)=>{x.fillStyle='#f6f1e4';x.fillRect(0,0,w,h);x.fillStyle='#222';x.font='28px Anton';x.textAlign='center';x.fillText('PERIODIC TABLE',w/2,34);const cols=['#ff8a7a','#ffd36b','#9ef0a0','#9ecbff','#d6a8ff'];for(let r=0;r<7;r++)for(let q=0;q<9;q++){if(r<2&&q>0&&q<8)continue;x.fillStyle=cols[(r+q)%5];x.fillRect(10+q*26,50+r*30,23,27);x.fillStyle='#333';x.font='12px sans-serif';x.fillText(String.fromCharCode(65+(r*9+q)%26),22+q*26,68+r*30);}}),
  tx(256,320,(x,w,h)=>{x.fillStyle='#16324f';x.fillRect(0,0,w,h);x.lineWidth=5;for(let i=0;i<24;i++){const y=30+i*11,a=Math.sin(i*.5)*60;x.strokeStyle='#ff6b8b';x.beginPath();x.arc(w/2+a,y,6,0,7);x.stroke();x.strokeStyle='#4fd1ff';x.beginPath();x.arc(w/2-a,y,6,0,7);x.stroke();x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=2;x.beginPath();x.moveTo(w/2+a,y);x.lineTo(w/2-a,y);x.stroke();x.lineWidth=5;}x.fillStyle='#ffd24a';x.font='34px Anton';x.textAlign='center';x.fillText('DNA',w/2,h-12);}),
  tx(256,320,(x,w,h)=>{x.fillStyle='#ffd21a';x.fillRect(0,0,w,h);x.fillStyle='#222';x.font='40px Anton';x.textAlign='center';x.fillText('SAFETY',w/2,50);x.fillText('FIRST',w/2,95);x.beginPath();x.arc(w/2,190,60,0,7);x.lineWidth=12;x.strokeStyle='#222';x.stroke();x.beginPath();x.ellipse(w/2-22,180,18,12,0,0,7);x.ellipse(w/2+22,180,18,12,0,0,7);x.fill();x.font='26px Anton';x.fillText('WEAR GOGGLES',w/2,290);})];
LIB.labPoster=(P,x,y,z,o={})=>LIB.poster(P,x,y,z,{...o,map:labPosterT[o.v??Math.floor(rnd()*3)]});
LIB.gasTank=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||PK([0x2f8f5a,0x2f6fbf,0xd8322a,0x8a8f96]);C(g,.11,.11,1.1,c,[0,.55,0],T.metal);S(g,.11,c,[0,1.1,0],T.metal,O,[1,.6,1]);C(g,.03,.035,.1,0x9aa4ae,[0,1.2,0],null,.006);S(g,.04,0xd9b54a,[.05,1.25,0],null,.006);C(g,.115,.115,.08,0xffffff,[0,.9,0],T.label,0,16,true);
  rod(g,[-.12,.5,0],[-.12,.8,0],.008,0x2a2c33,0);TO(g,.12,.01,0x2a2c33,[0,.7,0],.004).rotation.x=PI/2;return g;};
LIB.centrifuge=(P,x,z,o={})=>{const g=N(P,x,z,o);B(g,.45,.32,.45,0xe6e8eb,[0,.16,0],T.metal);C(g,.18,.18,.04,0x9ecbff,[0,.33,0],T.glass,.008);B(g,.2,.06,.02,0x14304f,[0,.2,.23],null,.005);S(g,.02,E(0x34c759,1.2),[.15,.25,.23],null,0);return g;};
LIB.tank=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x7ee081,h=o.h||1.5;C(g,.38,.4,.15,0x2a2c33,[0,.075,0],T.metal);C(g,.33,.33,h,E(c,.55),[0,.15+h/2,0],null,0,24);C(g,.35,.35,h,TT(0xdff2ff,null,{transparent:true,opacity:.25,depthWrite:false}),[0,.15+h/2,0],null,O,24);
  for(let i=0;i<8;i++)S(g,R(.02,.05),0xffffff,[R(-.2,.2),R(.3,h),R(-.2,.2)],null,0);C(g,.38,.36,.15,0x2a2c33,[0,.22+h,0],T.metal);for(let i=0;i<3;i++)rod(g,[-.15+i*.15,.3+h,0],[-.15+i*.15,.7+h,-.1],.025,PK([0xd8322a,0x2f6fbf,0xf2c230]),.006);return g;};
LIB.bottle=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||PK([0x3f8a34,0x8a3a1a,0xd9b54a,0x2f6fbf,0xf3efe4]);LA(g,[[0,0],[.04,0],[.042,.14],[.03,.18],[.014,.2],[.014,.26],[0,.26]],TT(c,null,{emissive:c,emissiveIntensity:.15}),[0,0,0],null,.006);C(g,.043,.043,.06,0xfff6e6,[0,.08,0],T.label,0,12,true);C(g,.016,.016,.02,0xd9b54a,[0,.265,0],null,.004);return g;};
LIB.tikiBar=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||2.4,bam=0xd9b06a;const node=(a,b,r)=>{rod(g,a,b,r,bam,O,r,10,T.grain);const L=b[1]-a[1];for(let k=1;k<L/.3;k++)C(g,r+.01,r+.01,.025,0x9a7a3a,[a[0],a[1]+k*.3,a[2]],null,.004,10);};
  for(const sx of[-1,1])for(const sz of[-1,1])node([sx*w/2,0,sz*.75-.3],[sx*w/2,2.3,sz*.75-.3],.06);
  const bw=w-.3;B(g,bw,.95,.45,0x8a5a2b,[0,.48,.25],T.plank);for(let i=0;i<bw/.09;i++)C(g,.04,.04,.95,PK([bam,0xc99a52,0xe0be7a]),[-bw/2+.045+i*.09,.48,.49],T.grain,.006,8);B(g,bw+.2,.07,.6,0x6b4226,[0,.98,.28],T.plank);
  B(g,bw,.04,.25,0x6b4226,[0,1.45,-.95],T.plank);B(g,bw,.04,.25,0x6b4226,[0,1.8,-.95],T.plank);B(g,bw,1.9,.05,0x8a5a2b,[0,.95,-1.08],T.plank);for(let i=0;i<9;i++){LIB.bottle(g,-bw/2+.15+i*bw/9,-.95,{y:1.47});if(i%2)LIB.bottle(g,-bw/2+.2+i*bw/9,-.95,{y:1.82});}
  for(let i=0;i<4;i++)LIB.mug(g,-.6+i*.4,.3,{y:1.015,col:PK([0xf2c230,0x2aa1a8,0xff5d73])});for(let i=0;i<3;i++){const cn=S(g,.07,0x6b4a2a,[.8+i*.16,1.08,.3],T.bark,.008);}LIB.stringLights(g,[-w/2,2.15,.45],[w/2,2.15,.45],{sag:.2});
  // thatch: layered rings of straw fringe cards + cone cap
  const thT=tx(256,64,(x2,W2,H2)=>{for(let i=0;i<120;i++){const sx=rnd()*W2;x2.strokeStyle=`hsl(${38+rnd()*12},${55+rnd()*20}%,${45+rnd()*25}%)`;x2.lineWidth=R(2,4);x2.beginPath();x2.moveTo(sx,0);x2.lineTo(sx+R(-4,4),H2*R(.7,1));x2.stroke();}x2.strokeStyle='#3a2a10';x2.lineWidth=1;for(let i=0;i<40;i++){const sx=rnd()*W2;x2.beginPath();x2.moveTo(sx,0);x2.lineTo(sx+R(-3,3),H2*R(.6,1));x2.stroke();}});
  const thM=new THREE.MeshToonMaterial({map:thT,gradientMap:TGR,alphaTest:.4,side:THREE.DoubleSide});for(let r=0;r<4;r++){const rad=1.75-r*.35,y=2.35+r*.25;const ring=add(g,new THREE.CylinderGeometry(rad-.25,rad,.45,24,1,true),thM,[0,y,-.3]);ring.scale.z=.75;}
  const cap=add(g,new THREE.ConeGeometry(.6,.6,16),TT(0xd9a84a,KIT.tex.thatch),[0,3.45,-.3],new THREE.ConeGeometry(.63,.62,16));cap.scale.z=.75;B(g,w+.4,.1,.1,0x8a5a2b,[0,2.3,.4],T.grain);
  if(!o.noSign)LIB.hangingSign(g,0,2.3,.42,{text:o.text||'TIKI BAR',w:1.1,h:.3,col:0x6b4226,bg:'#6b4226',ink:'#ffd24a',l:.03});for(const sx of[-1,1]){const lf=card(g,.9,.3,frondT,[sx*1.5,2.4,.3]);lf.rotation.set(0,0,sx*-.6);}
  for(const sx of[-.8,0,.8])LIB.stool(g,sx,.85,{col:PK([0x2aa1a8,0xff5d73,0xf2c230])});return g;};

// ---------- NIGHT CITY
LIB.neon=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const t=o.text||'OPEN',c=o.col||'#ff4fd8',w=o.w||1.2,h=o.h||.4;const tt=tx(512,170,(q,W2,H2)=>{q.clearRect(0,0,W2,H2);q.font=`${o.font||110}px Anton`;q.textAlign='center';q.textBaseline='middle';q.shadowColor=c;q.shadowBlur=26;q.strokeStyle=c;q.lineWidth=10;q.strokeText(t,W2/2,H2/2+6);q.shadowBlur=10;q.strokeStyle='#ffffff';q.lineWidth=3;q.strokeText(t,W2/2,H2/2+6);});
  B(g,w+.1,h+.1,.05,0x1c1d24,[0,0,-.03],T.metal,.01);const m=add(g,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tt,transparent:true,depthWrite:false,fog:false}),[0,0,.005]);m.castShadow=false;glow(g,new THREE.Color(c).getHex(),w*1.6,[0,0,.05],false).material.opacity=.45;return g;};
LIB.puddle=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.2,d=o.d||.6;const pt=tx(256,128,(q,W2,H2)=>{q.fillStyle='#0d1530';q.beginPath();q.ellipse(W2/2,H2/2,W2/2-4,H2/2-4,0,0,7);q.fill();for(const c of o.refl||['#ffcf6a','#ff4fd8','#4fd8ff']){const gx=R(.2,.8)*W2,gy=R(.3,.7)*H2;const gr=q.createRadialGradient(gx,gy,0,gx,gy,R(18,40));gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(0,0,W2,H2);q.fillStyle=c;q.globalAlpha=.4;for(let i=0;i<5;i++)q.fillRect(gx-20+R(-10,10),gy+i*6-10,R(20,40),2);q.globalAlpha=1;}
  q.strokeStyle='rgba(180,200,255,.5)';q.lineWidth=2;for(let i=0;i<3;i++){q.beginPath();q.ellipse(R(.3,.7)*W2,R(.3,.7)*H2,R(10,30),R(4,10),0,0,7);q.stroke();}});
  const m=add(g,new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:pt,transparent:true,depthWrite:false,fog:false,opacity:.92}),[0,.006,0]);m.rotation.x=-PI/2;m.castShadow=false;m.receiveShadow=false;return g;};
LIB.skyDome=(P,o={})=>{const t=tx(1024,512,(q,W2,H2)=>{const gr=q.createLinearGradient(0,0,0,H2);gr.addColorStop(0,o.top||'#060a24');gr.addColorStop(.55,o.mid||'#16245a');gr.addColorStop(1,o.bot||'#3a3f7a');q.fillStyle=gr;q.fillRect(0,0,W2,H2);for(let i=0;i<500;i++){q.fillStyle=`rgba(255,255,${200+rnd()*55},${.3+rnd()*.7})`;const r=rnd()<.92?1:2.2;q.fillRect(rnd()*W2,rnd()*H2*.62,r,r);}});
  const m=add(P,new THREE.SphereGeometry(140,32,16),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,depthWrite:false}),[0,0,0]);m.castShadow=m.receiveShadow=false;m.renderOrder=-5;
  if(o.moon!==false){const mn=G(P,o.moon||[-14,26,-70]);const mt=tx(128,128,(q,W2,H2)=>{q.fillStyle='#fff6d8';q.beginPath();q.arc(64,64,60,0,7);q.fill();q.fillStyle='rgba(200,190,160,.5)';for(const[a,b,r]of[[44,50,12],[80,72,9],[60,90,7],[86,40,6]]){q.beginPath();q.arc(a,b,r,0,7);q.fill();}});
    const d=add(mn,new THREE.PlaneGeometry(6,6),new THREE.MeshBasicMaterial({map:mt,transparent:true,fog:false,depthWrite:false}),[0,0,0]);d.lookAt(0,0,0);d.castShadow=false;glow(mn,0xfff2c0,18,[0,0,.1],false).material.opacity=.5;}return m;};
LIB.lampLight=(P,x,y,z,o={})=>{const L=new THREE.PointLight(o.col||0xffc070,o.i??6,o.d||7,1.6);L.position.set(x,y,z);P.add(L);glow(P,o.col||0xffc070,o.gs||1.6,[x,y,z],false).material.opacity=.7;return L;};
// ---------- CLASSROOM
LIB.chalkboard=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.y=o.ry||0;const w=o.w||2.6,h=o.h||1.15;const ct=tx(768,340,(q,W2,H2)=>{q.fillStyle='#2c4a3a';q.fillRect(0,0,W2,H2);speck(q,W2,H2,80,['#ffffff'],20,70,.02,.05);q.strokeStyle='rgba(255,255,255,.85)';q.fillStyle='rgba(255,255,255,.9)';q.lineWidth=4;q.lineCap='round';
  q.font='44px Anton';q.fillText('2 + 2 = 4',40,70);q.fillText('ABC',40,150);q.font='30px Anton';q.fillText('a² + b² = c²',40,220);q.beginPath();q.arc(420,150,60,0,7);q.stroke();q.beginPath();q.ellipse(420,150,100,22,-.3,0,7);q.stroke();q.strokeStyle='#ffd36b';q.beginPath();q.arc(560,90,26,0,7);q.stroke();for(let i=0;i<8;i++){q.beginPath();q.moveTo(560+Math.cos(i*.8)*34,90+Math.sin(i*.8)*34);q.lineTo(560+Math.cos(i*.8)*46,90+Math.sin(i*.8)*46);q.stroke();}
  q.strokeStyle='#9ef0a0';q.beginPath();q.moveTo(640,300);q.lineTo(640,220);q.stroke();q.beginPath();q.arc(640,200,34,0,7);q.stroke();q.strokeStyle='#ff9ec4';q.beginPath();q.moveTo(300,290);q.bezierCurveTo(280,260,250,280,300,320);q.bezierCurveTo(350,280,320,260,300,290);q.stroke();q.strokeStyle='rgba(255,255,255,.6)';q.beginPath();q.moveTo(40,280);q.lineTo(200,280);q.moveTo(40,300);q.lineTo(160,300);q.stroke();});
  B(g,w+.12,h+.12,.05,0x8a5a2b,[0,0,0],T.grain);D(g,w,h,ct,[0,0,.027]);B(g,w,.04,.1,0x8a5a2b,[0,-h/2-.04,.06],T.grain,.008);for(let i=0;i<4;i++)B(g,.07,.015,.015,PK([0xffffff,0xffd36b,0xff9ec4]),[-w/3+i*.1,-h/2-.01,.07],null,.003);B(g,.16,.04,.06,0x3a3a3a,[w/3,-h/2,.07],null,.006);return g;};
LIB.schoolDesk=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xd9a060;B(g,.7,.04,.5,c,[0,.72,0],T.grain);B(g,.66,.14,.44,0x7a8a96,[0,.63,0],T.metal,.008);for(const sx of[-1,1])for(const sz of[-1,1])rod(g,[sx*.3,0,sz*.2],[sx*.3,.56,sz*.2],.016,0x5a6068,.006);
  const ch=G(g,[0,0,.5]);B(ch,.42,.04,.4,o.seat||PK([0x2f6fbf,0xd8322a,0x43a047,0xf2c230]),[0,.44,0],T.grime);B(ch,.42,.32,.04,o.seat||PK([0x2f6fbf,0xd8322a,0x43a047,0xf2c230]),[0,.72,.2],T.grime);for(const sx of[-1,1])for(const sz of[-1,1])rod(ch,[sx*.18,0,sz*.17],[sx*.18,.44,sz*.17],.014,0x5a6068,.005);rod(ch,[-.18,.44,.19],[-.18,.72,.2],.014,0x5a6068,.005);rod(ch,[.18,.44,.19],[.18,.72,.2],.014,0x5a6068,.005);
  if(o.stuff!==false){B(g,.22,.03,.3,PK([0xd8322a,0x2f6fbf,0x43a047]),[R(-.2,.1),.755,R(-.05,.05)],T.spine,.006).rotation.y=R(-.4,.4);rod(g,[.15,.745,.1],[.28,.745,.05],.007,0xf2c230,.003);if(rnd()<.5)S(g,.04,0xd8322a,[.2,.78,-.12],null,.006);}return g;};
LIB.globe=(P,x,z,o={})=>{const g=N(P,x,z,o);const gt=tx(256,128,(q,W2,H2)=>{q.fillStyle='#3d8fd8';q.fillRect(0,0,W2,H2);q.fillStyle='#7cc255';for(let i=0;i<9;i++){q.beginPath();const cx=rnd()*W2,cy=R(.2,.8)*H2;for(let j=0;j<10;j++){const a=j/10*2*PI,r=R(10,28);q.lineTo(cx+Math.cos(a)*r*1.4,cy+Math.sin(a)*r);}q.fill();}q.strokeStyle='rgba(255,255,255,.3)';for(let i=1;i<6;i++){q.beginPath();q.moveTo(0,i*H2/6);q.lineTo(W2,i*H2/6);q.stroke();}});
  C(g,.1,.12,.03,0x8a5a2b,[0,.015,0],T.grain);rod(g,[0,.03,0],[0,.14,0],.012,0xd9b54a,.004);const s=S(g,.16,0xffffff,[0,.32,0],gt);s.rotation.z=.4;const ar=TO(g,.18,.008,0xd9b54a,[0,.32,0],.004,PI);ar.rotation.set(0,PI/2,.4);return g;};
LIB.backpack=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||PK([0xd8322a,0x2f6fbf,0xf2c230,0x7a3fa0,0x43a047]);const b=S(g,.17,c,[0,.2,0],T.fabric,O,[1,1.25,.6]);B(g,.22,.14,.08,new THREE.Color(c).multiplyScalar(.85).getHex(),[0,.14,.1],T.fabric,.008);TO(g,.06,.012,0x2a2c33,[0,.42,0],.004,PI);B(g,.1,.01,.01,0xd9b54a,[0,.2,.11],null,0);g.rotation.z=o.lean??.15;return g;};
LIB.cubbies=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.6,c=o.col||0xd9a060;B(g,w,.9,.4,c,[0,.45,0],T.grain);const nx=Math.round(w/.4);for(let r=0;r<2;r++)for(let i=0;i<nx;i++){B(g,w/nx-.06,.36,.04,PK([0xd8322a,0x2f6fbf,0xf2c230,0x43a047,0xff9ec4]),[-w/2+(i+.5)*w/nx,.24+r*.42,.2],T.fabric,.006);}
  if(o.top!==false){LIB.globe(g,-w/2+.25,0,{y:.9});for(let i=0;i<5;i++)B(g,.05,R(.18,.26),.18,PK([0xd8322a,0x2f6fbf,0xf2c230,0x43a047]),[.1+i*.06,1.0,0],T.spine,.005);LIB.pottedPlant(g,w/2-.2,0,{y:.9,ps:.6});}return g;};
// ---------- HOSPITAL
LIB.bed=(P,x,z,o={})=>{const g=N(P,x,z,o),fr=o.col||0xd9dde3;for(const sx of[-1,1])for(const sz of[-1,1]){rod(g,[sx*.42,.08,sz*.95],[sx*.42,.5,sz*.95],.02,fr,.006);S(g,.04,0x2a2c33,[sx*.42,.04,sz*.95],null,.006);}B(g,.9,.08,2.0,fr,[0,.5,0],T.metal);
  B(g,.86,.18,1.95,0xf6f6f2,[0,.63,0],T.fabric);B(g,.88,.06,1.3,o.blanket||0x7fb7d9,[0,.74,.3],STR('#ffffff','#e6eef4',12,1));B(g,.55,.12,.32,0xffffff,[0,.78,-.75],T.fabric).rotation.x=.25;
  const hb=B(g,.92,.55,.05,o.head||0x2aa1a8,[0,.8,-1.0],T.grime);B(g,.92,.32,.05,o.head||0x2aa1a8,[0,.68,1.0],T.grime);for(const sx of[-1,1]){B(g,.03,.2,.9,fr,[sx*.45,.82,.1],T.metal,.006);}B(g,.3,.2,.02,0xffffff,[0,.75,1.03],null,.005);D(g,.28,.18,T.label,[0,.75,1.042]);return g;};
LIB.curtain=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||2,h=o.h||2.2,top=o.top||2.6,c=o.col||0x9ed8d0;rod(g,[-w/2-.1,top,0],[w/2+.1,top,0],.015,0xd9dde3,.005);const gm=new THREE.PlaneGeometry(w,h,40,1),a=gm.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(a.getX(i)*14)*.05);gm.computeVertexNormals();
  const ct=STR('#ffffff','#e2f0ee',8);const m=add(g,gm,TT(c,ct,{side:THREE.DoubleSide}),[0,top-h/2-.05,0]);for(let i=0;i<w/.15;i++)TO(g,.03,.006,0xd9dde3,[-w/2+i*.15,top,0],0).rotation.y=PI/2;return g;};
LIB.vitalMonitor=(P,x,z,o={})=>{const g=N(P,x,z,o);const vt=tx(256,192,(q,W2,H2)=>{q.fillStyle='#06140e';q.fillRect(0,0,W2,H2);const line=(y,c,f)=>{q.strokeStyle=c;q.lineWidth=3;q.beginPath();for(let i=0;i<W2;i+=2){q.lineTo(i,y+f(i));}q.stroke();};line(50,'#34ff7a',i=>(i%64>40&&i%64<48)?((i%64-44)*-6):0);line(110,'#4fd8ff',i=>Math.sin(i*.1)*10);line(160,'#ffd24a',i=>Math.sin(i*.05)*6);
  q.font='34px Anton';q.fillStyle='#34ff7a';q.fillText('72',200,40);q.fillStyle='#4fd8ff';q.fillText('98',200,100);});
  if(!o.y){for(let i=0;i<5;i++){const a=i*2*PI/5;rod(g,[0,.06,0],[Math.cos(a)*.25,.03,Math.sin(a)*.25],.012,0x5a6068,.004);}rod(g,[0,0,0],[0,1.2,0],.018,0xb8c0c9,.006);}
  const hy=o.y?0:1.2;B(g,.45,.34,.12,0xe6e8eb,[0,hy+.17,0],T.metal);B(g,.38,.27,.02,0x06140e,[0,hy+.18,.06],null,.005);D(g,.36,.25,vt,[0,hy+.18,.072],0,0);S(g,.015,E(0x34ff7a,1.2),[.18,hy+.04,.062],null,0);return g;};
LIB.ivStand=(P,x,z,o={})=>{const g=N(P,x,z,o);for(let i=0;i<5;i++){const a=i*2*PI/5;rod(g,[0,.06,0],[Math.cos(a)*.25,.03,Math.sin(a)*.25],.012,0x9aa4ae,.004);S(g,.025,0x2a2c33,[Math.cos(a)*.25,.025,Math.sin(a)*.25],null,.004);}rod(g,[0,0,0],[0,1.85,0],.014,0xd9dde3,.005);rod(g,[-.15,1.85,0],[.15,1.85,0],.01,0xd9dde3,.004);
  const bag=S(g,.09,TT(0xe9f6ff,null,{transparent:true,opacity:.6,depthWrite:false}),[.12,1.68,0],null,.006,[.8,1.3,.4]);C(g,.06,.07,.1,E(0xffe39a,.2),[.12,1.62,0],null,0).scale.z=.4;const tb=[];for(let i=0;i<=10;i++){const u=i/10;tb.push(new THREE.Vector3(.12+Math.sin(u*3)*.1,1.55-u*1.0,Math.sin(u*2)*.08));}add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tb),20,.005,4),TT(0xdff2ff));return g;};
LIB.wheelchair=(P,x,z,o={})=>{const g=N(P,x,z,o);for(const s of[-1,1]){TO(g,.3,.02,0x2a2c33,[s*.27,.3,0],.006).rotation.y=PI/2;TO(g,.27,.008,0xd9dde3,[s*.27,.3,0],0).rotation.y=PI/2;S(g,.05,0x2a2c33,[s*.22,.05,.4],null,.006);rod(g,[s*.22,.5,-.05],[s*.22,.95,-.18],.014,0xd9dde3,.005);rod(g,[s*.22,.5,-.05],[s*.22,.08,.4],.012,0xd9dde3,.005);}
  B(g,.44,.05,.42,o.col||0x2f6fbf,[0,.5,.08],T.fabric);B(g,.44,.38,.04,o.col||0x2f6fbf,[0,.75,-.15],T.fabric).rotation.x=-.15;return g;};
LIB.medCart=(P,x,z,o={})=>{const g=N(P,x,z,o);B(g,.6,.8,.45,0xe6e8eb,[0,.48,0],T.metal);for(let i=0;i<4;i++){B(g,.55,.16,.01,PK([0x2aa1a8,0xd8322a,0xf2c230,0x2f6fbf]),[0,.2+i*.19,.23],null,.006);}for(const sx of[-1,1])for(const sz of[-1,1])S(g,.04,0x2a2c33,[sx*.26,.04,sz*.18],null,.005);
  for(let i=0;i<4;i++)LIB.flask(g,-.2+i*.13,0,{y:.88,kind:'bottle',fs:.8,col:PK([0xffffff,0xd8322a,0x2f6fbf])});B(g,.2,.08,.15,0xffffff,[.15,.92,-.08],null,.006);B(g,.05,.03,.01,0xd8322a,[.15,.95,.0],null,0);return g;};
// ---------- TRENCH
LIB.duckboard=(P,x,z,o={})=>{const g=N(P,x,z,o),L=o.l||3;for(const s of[-1,1])B(g,L,.06,.06,0x6b4a2a,[0,.05,s*.22],T.grain,.008);for(let i=0;i<L/.16;i++){const sl=B(g,.1,.04,.6,PK([0x8a6a48,0x7a5a3a,0x9a7a52]),[-L/2+.08+i*.16,.1,R(-.02,.02)],T.grain,.006);sl.rotation.y=R(-.05,.05);}return g;};
LIB.revetment=(P,x,z,o={})=>{const g=N(P,x,z,o),L=o.l||3,h=o.h||1.4;for(let i=0;i<=L/1.0;i++){const p=B(g,.12,h+.2,.12,0x5a3a22,[-L/2+i,h/2,0],T.grain,.01);p.rotation.z=R(-.05,.05);}for(let i=0;i<h/.16;i++){const pl=B(g,L,.14,.04,PK(o.cols||[0x5e4c3c,0x524236,0x6a5844]),[0,.08+i*.16,-.06],T.plank,.008);pl.rotation.z=R(-.012,.012);}
  for(let i=0;i<4;i++)B(g,.3,.15,.05,0x3a2a1a,[R(-L/2,L/2),R(.2,h),-.03],T.grime,0);return g;};
LIB.crater=(P,x,z,o={})=>{const g=N(P,x,z,o),r=o.r||1.2;const rim=add(g,new THREE.TorusGeometry(r,r*.22,8,28),TT(0x6b4a2a,T.grime),[0,0,0],new THREE.TorusGeometry(r,r*.22+O,8,28));rim.rotation.x=PI/2;rim.scale.z=.6;const c=add(g,new THREE.CircleGeometry(r,24),TT(0x2f3a3a,null),[0,.01,0]);c.rotation.x=-PI/2;c.castShadow=false;
  const w2=add(g,new THREE.CircleGeometry(r*.6,24),TT(0x5a6a6a,null,{emissive:0x1a2a3a,emissiveIntensity:.2}),[R(-.1,.1),.015,R(-.1,.1)]);w2.rotation.x=-PI/2;w2.castShadow=false;for(let i=0;i<8;i++){const a=rnd()*2*PI;LIB.rubble(g,Math.cos(a)*r,Math.sin(a)*r,4,.2,1,[0x6b4a2a,0x8a6a48,0x4a3a2a]);}return g;};
LIB.ladder=(P,x,z,o={})=>{const g=N(P,x,z,o),h=o.h||2;const t=o.tilt??.25;const sg=G(g);sg.rotation.x=-t;for(const s of[-1,1])B(sg,.06,h,.05,0x8a6a48,[s*.2,h/2,0],T.grain,.008);for(let i=1;i<h/.3;i++)B(sg,.4,.04,.04,0x7a5a3a,[0,i*.3,0],T.grain,.006);return g;};
LIB.helmet=(P,x,z,o={})=>{const g=N(P,x,z,o);const h=add(g,new THREE.SphereGeometry(.14,16,8,0,2*PI,0,PI/2),TT(o.col||0x5a6a4a,T.metal),[0,o.yy||0,0],new THREE.SphereGeometry(.15,16,8,0,2*PI,0,PI/2));h.scale.y=.6;const b=C(g,.2,.2,.012,o.col||0x5a6a4a,[0,(o.yy||0)+.005,0],T.metal,.006);return g;};
LIB.lantern=(P,x,z,o={})=>{const g=N(P,x,z,o);C(g,.07,.08,.03,0x2a2c33,[0,.015,0],T.metal);C(g,.05,.05,.14,E(0xffc870,1.1),[0,.1,0],null,.006,8);for(let i=0;i<4;i++){const a=i*PI/2;rod(g,[Math.cos(a)*.06,.03,Math.sin(a)*.06],[Math.cos(a)*.06,.18,Math.sin(a)*.06],.005,0x2a2c33,0);}C(g,.03,.08,.05,0x2a2c33,[0,.2,0],T.metal,.005);TO(g,.04,.005,0x2a2c33,[0,.25,0],0);return g;};
// ---------- SNOW VILLAGE
const snowM=()=>TT(0xf4f8ff,T.plaster);
LIB.pine=(P,x,z,o={})=>{const g=N(P,x,z,o),s=o.ts||1,n=o.n||5;C(g,.08*s,.12*s,.6*s,0x6b4a2a,[0,.3*s,0],T.bark);for(let i=0;i<n;i++){const u=i/n,r=(1-u*.75)*.9*s,y=(.45+u*2.1)*s,hh=.9*s*(1-u*.3);const c=add(g,new THREE.ConeGeometry(r,hh,10),TT(PK([0x2f6a4a,0x2a5e42,0x357552]),T.leaf),[0,y+hh/2,0],new THREE.ConeGeometry(r+O,hh+O,10));
  const sn=add(g,new THREE.ConeGeometry(r*.7,hh*.45,10),snowM(),[0,y+hh*.78,0],new THREE.ConeGeometry(r*.7+O,hh*.45+O,10));for(let k=0;k<5;k++){const a=k*2*PI/5+R(0,1);S(g,r*.16,0xf4f8ff,[Math.cos(a)*r*.75,y+.06*s,Math.sin(a)*r*.75],null,.008,[1.4,.5,1]);}}return g;};
LIB.snowman=(P,x,z,o={})=>{const g=N(P,x,z,o);S(g,.32,0xf4f8ff,[0,.28,0],T.plaster);S(g,.23,0xf4f8ff,[0,.72,0],T.plaster);S(g,.16,0xf4f8ff,[0,1.04,0],T.plaster);for(let i=0;i<3;i++)S(g,.025,0x222,[0,.62+i*.1,.22-i*.005],null,0);for(const s of[-1,1])S(g,.022,0x222,[s*.055,1.08,.145],null,0);
  const n=C(g,0,.03,.16,0xf08a24,[0,1.03,.21]);n.rotation.x=PI/2;for(let i=0;i<5;i++)S(g,.012,0x222,[-.06+i*.03,.97-Math.sin(i/4*PI)*.02,.15],null,0);TO(g,.15,.04,o.scarf||0xd8322a,[0,.9,0],O).rotation.x=PI/2;B(g,.09,.25,.03,o.scarf||0xd8322a,[.08,.76,.18],STR('#d8322a','#ffffff',6,1));
  C(g,.17,.17,.02,0x222,[0,1.17,0]);C(g,.11,.11,.18,0x222,[0,1.27,0]);C(g,.112,.112,.04,0xd8322a,[0,1.2,0],null,0);for(const s of[-1,1])rod(g,[s*.2,.75,0],[s*.45,.95,.05],.012,0x6b4a2a,.005);return g;};
LIB.sled=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xd8322a;for(const s of[-1,1]){const pts=[];for(let i=0;i<=10;i++){const u=i/10;pts.push(new THREE.Vector3(-.5+u*1.0,.04+(u>.8?(u-.8)*1.2:0),s*.2));}pts.push(new THREE.Vector3(.58,.3,s*.2));add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.015,6),TT(0x9aa4ae)).add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.015+.006,6),OUTM));for(const px of[-.35,0,.35])rod(g,[px,.04,s*.2],[px,.16,s*.2],.012,0x9aa4ae,.004);}
  for(let i=0;i<6;i++)B(g,.13,.03,.5,c,[-.38+i*.15,.18,0],T.grain,.006);rod(g,[.55,.3,-.2],[.55,.3,.2],.01,0x6b4a2a,.004);return g;};
LIB.drift=(P,x,z,o={})=>{const g=N(P,x,z,o),s=o.ds||1;for(let i=0;i<(o.n||4);i++)S(g,R(.3,.6)*s,0xf4f8ff,[R(-.5,.5)*s,0,R(-.3,.3)*s],T.plaster,O,[1.4,R(.35,.55),1]);return g;};
LIB.cabin=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||3,d=o.d||2.6,h=o.h||1.9,lc=o.col||0x8a5a32;for(let i=0;i<h/.2;i++){const l=C(g,.1,.1,w+.3,PK([lc,new THREE.Color(lc).multiplyScalar(.85).getHex()]),[0,.1+i*.2,d/2],T.bark,O,10);l.rotation.z=PI/2;const l2=C(g,.1,.1,d,lc,[w/2,.1+i*.2,0],T.bark,O,10);l2.rotation.x=PI/2;const l3=l2.clone();l3.position.x=-w/2;g.add(l3);}
  B(g,w-.1,h,d-.1,lc,[0,h/2,0],T.plank,0);const sh=new THREE.Shape();sh.moveTo(-w/2-.3,0);sh.lineTo(w/2+.3,0);sh.lineTo(0,1.1);sh.closePath();const gb=new THREE.ExtrudeGeometry(sh,{depth:d-.1,bevelEnabled:false});gb.translate(0,h,-(d-.1)/2);add(g,gb,TT(lc,T.plank));
  for(const s of[-1,1]){const r=B(g,Math.hypot(w/2+.4,1.15),.12,d+.4,0x5a3a22,[s*(w/4+.1),h+.58,0],T.plank);r.rotation.z=-s*Math.atan2(1.15,w/2+.4);const sn=B(g,Math.hypot(w/2+.4,1.15),.12,d+.42,0xf4f8ff,[s*(w/4+.08),h+.66,0],T.plaster);sn.rotation.z=r.rotation.z;for(let i=0;i<6;i++){const ic=C(g,.0,.025,R(.08,.2),0xdff2ff,[s*(w/2+.3)-s*i*.05,h-.02-R(0,.05),-d/2-.15+i*(d+.3)/5],null,.004,5);ic.rotation.x=PI;}}
  B(g,.4,1.0,.4,0x8a8a8a,[w/4,h+1.0,-.2],T.brick);B(g,.44,.1,.44,0xf4f8ff,[w/4,h+1.52,-.2],T.plaster);for(let i=0;i<4;i++){const sm=S(g,.12+i*.06,0xdde3ea,[w/4+i*.12,h+1.7+i*.3,-.2-i*.05],null,0);sm.material=new THREE.MeshBasicMaterial({color:0xe6ebf2,transparent:true,opacity:.6-i*.1,depthWrite:false});sm.castShadow=false;}
  B(g,.7,1.4,.08,0x6b3a1a,[0,.7,d/2+.12],T.plank);S(g,.04,0xd9b54a,[.25,.7,d/2+.18],null,.006);TO(g,.17,.05,0x2f6a4a,[0,1.2,d/2+.18],O);S(g,.04,0xd8322a,[0,1.05,d/2+.22],null,.005);
  for(const s of[-1,1]){LIB.window(g,s*w/3.2,1.05,d/2+.12,{w:.6,h:.6,frame:0xf3efe4,lit:1,curtain:0xd8322a,streak:false});B(g,.75,.08,.2,0xf4f8ff,[s*w/3.2,1.42,d/2+.18],T.plaster,.008);}
  for(let i=0;i<9;i++){const l=C(g,.08,.08,.5,0x9a7a52,[-w/2-.3,.08+Math.floor(i/3)*.16,-.6+(i%3)*.17],T.ringT||T.bark,.008,8);l.rotation.z=PI/2;}B(g,.6,.08,.6,0xf4f8ff,[-w/2-.3,.5,-.43],T.plaster,.008);
  if(o.light!==false){const L=new THREE.PointLight(0xffb060,2.5,3.5,1.5);L.position.set(0,1.2,d/2+.8);g.add(L);}return g;};
LIB.snowfall=(P,n=900,box=[12,6,12],c=[0,0,-2])=>{const gm=new THREE.BufferGeometry(),pos=new Float32Array(n*3),U=[];for(let i=0;i<n;i++)U.push([rnd(),rnd(),rnd(),rnd()]);gm.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const st=tx(32,32,(q)=>{const gr=q.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.8)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.fillRect(0,0,32,32);});
  const pts=new THREE.Points(gm,new THREE.PointsMaterial({map:st,size:.07,transparent:true,depthWrite:false,fog:false}));pts.frustumCulled=false;P.add(pts);
  pts.update=t=>{for(let i=0;i<n;i++){const u=U[i],y=box[1]-((u[1]*box[1]+t*(.5+u[3]*.5))%box[1]);pos[i*3]=c[0]+(u[0]-.5)*box[0]+Math.sin(t*.8+u[2]*9)*.25;pos[i*3+1]=y;pos[i*3+2]=c[2]+(u[2]-.5)*box[2];}gm.attributes.position.needsUpdate=true;};pts.update(0);return pts;};
// ---------- FOSSIL DIG (Dec 6): cutaway strata wall, dino skull, rib cage, ammonite, geode, sieve table, drill rig, dig tent
const BONE=0xf3e6c4,boneT=tx(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,60,['#d8c08e','#e6d3a6'],4,14,.15,.35);speck(x,w,h,120,['#a8875a'],1,2,.2,.5);x.strokeStyle='rgba(120,85,45,.4)';x.lineWidth=1.4;for(let i=0;i<9;i++){let a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);for(let j=0;j<4;j++){a+=R(-8,8);b+=R(3,9);x.lineTo(a,b);}x.stroke();}});
const tube=(P,pts,r,c,map,ol=.01)=>{const cv=new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a))),m=add(P,new THREE.TubeGeometry(cv,18,r,7),TT(c,map));if(ol)m.add(new THREE.Mesh(new THREE.TubeGeometry(cv,18,r+ol,7),OUTM));return m;};
// ground cut open: wavy rock layers with pebbles, shells, bones and roots drawn in; grassy top. origin = foot of the cut face (faces +z); o.w o.h o.d
const STRATA=[['#5b3a22',.13],['#a9622f',.15],['#e0a24c',.13],['#b4472f',.17],['#efdcae',.1],['#7d8794',.17],['#4d4f68',.15]];
const strataT=()=>tx(2048,768,(x,w,h)=>{const f=(i,u)=>(i?Math.sin(u*6+i*1.7)*14+Math.sin(u*17+i*4)*7+Math.sin(u*41+i)*3:0);let acc=0;const tops=STRATA.map(([,k])=>{const y=acc*h;acc+=k;return y;});
  STRATA.forEach(([c],i)=>{const y0=tops[i],y1=tops[i+1]??h;x.fillStyle=c;x.beginPath();x.moveTo(0,h);for(let a=0;a<=w;a+=8)x.lineTo(a,y0+f(i,a/w*6));x.lineTo(w,h);x.fill();
    for(let k=0;k<16;k++){const yy=y0+rnd()*(y1-y0),sx=rnd()*w;x.strokeStyle=rnd()<.5?'rgba(255,240,205,.28)':'rgba(40,20,15,.28)';x.lineWidth=2+rnd()*4;x.beginPath();for(let a=0;a<R(120,360);a+=10)x.lineTo(sx+a,yy+f(i,(sx+a)/w*6)*.8);x.stroke();}
    for(let k=0;k<34;k++){const r=R(4,15),px=rnd()*w,py=R(y0+24,y1-6);x.fillStyle=PK(['#d9c9a5','#8d7a68','#c98a4c','#6a6470','#f0e4c4']);x.beginPath();for(let j=0;j<7;j++){const an=j/7*2*PI,q=r*R(.75,1.1);x.lineTo(px+Math.cos(an)*q*1.3,py+Math.sin(an)*q);}x.closePath();x.fill();x.lineWidth=3;x.strokeStyle='#2a1a14';x.stroke();x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.ellipse(px-r*.3,py-r*.35,r*.4,r*.2,-.3,0,7);x.fill();}
    if(i){x.strokeStyle='#2a1a14';x.lineWidth=5;x.beginPath();for(let a=0;a<=w;a+=8)x.lineTo(a,y0+f(i,a/w*6));x.stroke();const g=x.createLinearGradient(0,y0,0,y0+46);g.addColorStop(0,'rgba(30,12,10,.4)');g.addColorStop(1,'rgba(30,12,10,0)');x.fillStyle=g;x.fillRect(0,y0+4,w,46);}});
  // small drawn fossils: spiral shells, bones, fish
  const ink=()=>{x.strokeStyle='#2a1a14';x.lineWidth=4;};for(let k=0;k<9;k++){const px=(k+.5)/9*w+R(-60,60),py=PK([.36,.5,.63,.78,.9])*h;x.save();x.translate(px,py);x.rotate(R(-.5,.5));x.fillStyle='#f6ead0';ink();
    if(k%3===0){x.beginPath();x.arc(0,0,30,0,7);x.fill();x.stroke();x.beginPath();for(let a=0;a<15;a+=.2)x.lineTo(Math.cos(a)*a*1.9,Math.sin(a)*a*1.9);x.stroke();for(let a=0;a<6.2;a+=.45){x.beginPath();x.moveTo(Math.cos(a)*20,Math.sin(a)*20);x.lineTo(Math.cos(a)*29,Math.sin(a)*29);x.stroke();}}
    else if(k%3===1){for(const[fs,wd]of[['#2a1a14',22],['#f6ead0',14]]){x.lineCap='round';x.strokeStyle=fs;x.fillStyle=fs;x.lineWidth=wd;x.beginPath();x.moveTo(-42,0);x.lineTo(42,0);x.stroke();for(const[a,b]of[[-48,-9],[-48,9],[48,-9],[48,9]]){x.beginPath();x.arc(a,b,wd*.62,0,7);x.fill();}}}
    else{x.beginPath();x.moveTo(-64,0);x.lineTo(54,0);x.stroke();x.beginPath();x.moveTo(50,0);x.lineTo(84,-24);x.lineTo(76,0);x.lineTo(84,24);x.closePath();x.fill();x.stroke();for(let j=0;j<8;j++){const l=26-j*2.5;x.beginPath();x.moveTo(-34+j*11,-l);x.lineTo(-40+j*11,0);x.lineTo(-34+j*11,l);x.stroke();}x.beginPath();x.ellipse(-66,0,26,19,0,0,7);x.fill();x.stroke();x.fillStyle='#2a1a14';x.beginPath();x.arc(-74,-5,4,0,7);x.fill();}x.restore();}
  x.strokeStyle='#d9b98a';x.lineCap='round';for(let k=0;k<26;k++){let a=rnd()*w,b=0;const n=4+Math.floor(rnd()*7);for(let j=0;j<n;j++){const a2=a+R(-18,18),b2=b+R(12,26);x.lineWidth=Math.max(1.5,7-j*.8);x.beginPath();x.moveTo(a,b);x.lineTo(a2,b2);x.stroke();a=a2;b=b2;}}});
let STX;LIB.strata=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||9,h=o.h||2.3,d=o.d||3;STX=STX||strataT();const t=STX.clone();t.wrapS=THREE.RepeatWrapping;t.repeat.set(w/9,1);t.offset.x=o.off||0;t.needsUpdate=true;
  const gm=new THREE.PlaneGeometry(w,h,Math.round(w*6),16),a=gm.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),v=a.getY(i)/h+.5;a.setZ(i,.1*Math.sin(X*2.3+v*3)+.06*Math.sin(X*6.1-v*9)+.14*(Math.floor((1-v)*7)%2)*(v<.97?1:0)+(1-v)*.3);}gm.computeVertexNormals();add(g,gm,new THREE.MeshToonMaterial({map:t,gradientMap:TGR}),[0,h/2,0]);
  const bx=add(g,new THREE.BoxGeometry(w,h,d),TT(0x5b3a22,T.grime),[0,h/2-.02,-d/2-.16]);const top=add(g,new THREE.BoxGeometry(w+.06,.12,d+.3),TT(0x7cb83f,T.leaf),[0,h+.02,-d/2+.05]);
  for(let i=0;i<w*7;i++)LIB.tuft(g,R(-w/2,w/2),R(-.5,.16),R(.6,1.1)).position.y=h+.04;for(let i=0;i<w*3;i++)LIB.poppy(g,R(-w/2,w/2),R(-.7,.1),.9).position.y=h+.05;
  for(let i=0;i<w*2.2;i++){const r=R(.06,.17),y=R(.1,h-.4),gg=new THREE.DodecahedronGeometry(r,0),m=add(g,gg,TT(PK([0xd9c9a5,0x8d7a68,0xc98a4c,0x6a6470]),T.rock),[R(-w/2,w/2),y,.12+(1-y/h)*.3],new THREE.DodecahedronGeometry(r+.014,0));m.rotation.set(R(0,3),R(0,3),0);}
  for(let i=0;i<w*1.2;i++){const X=R(-w/2,w/2),l=R(.25,.6);tube(g,[[X,h,.16],[X+R(-.1,.1),h-l*.5,.3],[X+R(-.2,.2),h-l,.24]],.014,0xb98d5a,null,.008);}return g;};
// big theropod skull, side-on, snout to +x, jaw resting open; length ~1.3 (o.s scales)
LIB.dinoSkull=(P,x,z,o={})=>{const g=N(P,x,z,o);const ex=(sh,dp,bv)=>{const e=k=>{const q=new THREE.ExtrudeGeometry(sh,{depth:dp,bevelEnabled:true,bevelThickness:bv+k,bevelSize:bv*.6+k,bevelSegments:3,curveSegments:10});q.translate(0,0,-dp/2);return q;};const m=add(g,e(0),TT(BONE,boneT));m.add(new THREE.Mesh(e(.02),OUTM));return m;};
  boneT.wrapS=boneT.wrapT=THREE.RepeatWrapping;
  const s=new THREE.Shape();s.moveTo(.0,.42);s.quadraticCurveTo(-.08,.78,.14,.9);s.quadraticCurveTo(.3,.96,.46,.86);s.quadraticCurveTo(.62,.8,.8,.78);s.quadraticCurveTo(1.2,.76,1.28,.6);s.quadraticCurveTo(1.32,.42,1.2,.38);s.quadraticCurveTo(.8,.42,.5,.36);s.quadraticCurveTo(.3,.3,.22,.26);s.quadraticCurveTo(.06,.26,0,.42);
  const hole=(a,b,r1,r2,rt)=>{const q=new THREE.Path();q.absellipse(a,b,r1,r2,0,2*PI,true,rt||0);s.holes.push(q);};hole(.34,.66,.105,.1);hole(.68,.6,.14,.085,.2);hole(1.1,.62,.05,.035);hole(.12,.5,.06,.09,.2);ex(s,.3,.06);
  B(g,1.0,.3,.2,0x2a1812,[.62,.57,0],null,0);const br=S(g,.09,BONE,[.34,.82,.16],boneT,.014,[1.6,.5,.8]);br.rotation.z=.15;
  const j=new THREE.Shape();j.moveTo(.04,.3);j.quadraticCurveTo(.0,.08,.2,.05);j.quadraticCurveTo(.7,-.0,1.1,.04);j.quadraticCurveTo(1.24,.08,1.2,.16);j.quadraticCurveTo(.7,.13,.36,.18);j.quadraticCurveTo(.2,.24,.14,.34);j.closePath();ex(j,.24,.04);
  for(const sz of[-1,1]){for(let i=0;i<10;i++){const l=.07+.06*Math.sin(i/9*PI)+R(0,.02),u=i/9;const a=C(g,.03,.002,l,0xfffaf0,[.46+u*.76,.37-l/2+u*.01,sz*.15],null,.007,8);a.rotation.z=.12;}for(let i=0;i<9;i++){const l=R(.06,.09);C(g,.002,.026,l,0xfffaf0,[.48+i*.078,.145+l/2,sz*.12],null,.007,8);}}return g;};
// rib cage lying along x, spine up, ribs in the ground; o.n ribs, tail trails off to -x
LIB.ribcage=(P,x,z,o={})=>{const g=N(P,x,z,o),n=o.n||8,gap=.24;for(let i=0;i<n+8;i++){const tail=i>=n,u=tail?(i-n)/8:0,y=tail?lerp(.92,.06,Math.pow(u,.8)):.92+.1*Math.sin(i/(n-1)*PI),k=tail?1-u*.65:1,X=-i*gap*(tail?1:1);
    C(g,.075*k,.075*k,.17*k,BONE,[X,y,0],boneT,.012,10).rotation.z=PI/2;const sp=C(g,.02,.05*k,.2*k,BONE,[X-.03,y+.14*k,0],boneT,.01,7);sp.rotation.z=.35;
    if(!tail){const q=.55+.45*Math.sin((i+.6)/n*PI);for(const s of[-1,1])tube(g,[[X,y,s*.06],[X+.04,y+.02,s*.3*q],[X+.06,y*.6,s*.52*q],[X+.02,.22,s*.46*q],[X-.02,-.06,s*.3*q]],.034,BONE,boneT,.012);}}return g;};
// ridged spiral shell standing on edge, facing +z; radius ~.3
LIB.ammonite=(P,x,z,o={})=>{const g=N(P,x,z,o),q=G(g,[0,.3,0]);q.rotation.z=o.rz??R(0,6);q.rotation.x=-.25;const c=o.col||PK([0xe8c48a,0xc98a5a,0xb9a0c8,0x8fb3b8]),c2=new THREE.Color(c).multiplyScalar(.72).getHex();for(let i=0;i<46;i++){const u=i/45,a=u*2*PI*2.6,r=.035*Math.exp(u*1.9),t=.018*Math.exp(u*1.75);const m=S(q,t*1.25,i%2?c:c2,[Math.cos(a)*r,Math.sin(a)*r,0],boneT,i%2?.006:0,[1.1,.55,1]);m.rotation.z=a;}
  return g;};
// cracked-open geode: rough rock bowl, banded rim, glowing crystals; opens toward +z
LIB.geode=(P,x,z,o={})=>{const g=N(P,x,z,o),q=G(g,[0,.26,0]);q.rotation.x=-.5;const c=o.col||PK([0xa04be0,0x35b6e8,0xf0558a,0x3fcf8a]),hs=new THREE.SphereGeometry(.3,14,8,0,2*PI,0,PI/2),a=hs.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i);if(y>.02){const k=1+.1*Math.sin(a.getX(i)*31+a.getZ(i)*23);a.setXYZ(i,a.getX(i)*k,y*k,a.getZ(i)*k);}}hs.rotateX(-PI/2);hs.computeVertexNormals();
  const sh=add(q,hs,TT(0x8a7f78,T.rock));const o2=new THREE.Mesh(hs,OUTM);o2.scale.setScalar(1.06);sh.add(o2);for(const[r,cl,zz]of[[.3,0x8a7f78,0],[.265,0xf6efe2,.006],[.225,new THREE.Color(c).multiplyScalar(.55).getHex(),.012]])add(q,new THREE.CircleGeometry(r,26),TT(cl),[0,0,zz]);
  for(let i=0;i<26;i++){const u=Math.sqrt(i/26),an=i*2.4,l=R(.1,.2)*(1.15-u*.55),cr=new THREE.CylinderGeometry(0,.034,l,6);cr.translate(0,l/2,0);const m=add(q,cr,TT(i%3?c:new THREE.Color(c).lerp(new THREE.Color(0xffffff),.45).getHex(),null,{emissive:c,emissiveIntensity:.35}),[Math.cos(an)*u*.2,Math.sin(an)*u*.2,.01]);m.rotation.set(PI/2-Math.sin(an)*u*-.5,0,-Math.cos(an)*u*.5);const oo=new THREE.Mesh(cr,OUTM);oo.scale.set(1.18,1.05,1.18);m.add(oo);}return g;};
// sieve table: wire screen in a wooden frame on trestle legs, dirt heap with finds, spill cone + bucket below
const meshT=tx(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#4a4f57';x.lineWidth=5;for(let i=0;i<=w;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.moveTo(0,i);x.lineTo(w,i);x.stroke();}},[3,2]);
LIB.sieveTable=(P,x,z,o={})=>{const g=N(P,x,z,o);for(const s of[-1,1]){rod(g,[s*.52,0,.32],[s*.42,.8,0],.03,0x9a6a3a,.01,.03,8,T.grain);rod(g,[s*.52,0,-.32],[s*.42,.8,0],.03,0x9a6a3a,.01,.03,8,T.grain);rod(g,[s*.49,.3,-.22],[s*.49,.3,.22],.018,0x7a5230,.008);}
  const f=G(g,[0,.82,0]);f.rotation.x=.14;for(const s of[-1,1]){B(f,1.15,.14,.05,0xc4914f,[0,0,s*.33],T.grain,.01);B(f,.05,.14,.62,0xc4914f,[s*.55,0,0],T.grain,.01);rod(f,[s*.58,.02,.33],[s*.58,.02,.62],.024,0x8a5a2b,.008);}const ms=add(f,new THREE.PlaneGeometry(1.08,.62),new THREE.MeshToonMaterial({map:meshT,alphaTest:.4,side:THREE.DoubleSide,gradientMap:TGR}),[0,-.05,0]);ms.rotation.x=-PI/2;
  S(f,.26,0xa8693a,[-.12,-.04,-.02],T.grime,O,[1.3,.55,.9]);for(let i=0;i<22;i++){const r=R(.02,.045),m=add(f,new THREE.IcosahedronGeometry(r,0),TT(PK([0xd9c9a5,0x8a5a32,0xc98a4c])),[R(-.48,.48),R(0,.05),R(-.24,.26)],new THREE.IcosahedronGeometry(r+.006,0));m.rotation.set(R(0,3),R(0,3),0);}
  for(const[a,b,r]of[[.28,.1,.4],[-.1,.14,1.2],[.36,-.12,2]]){const k=LIB.bone(f,a,b,{y:.06,s:.55,ry:r});}add(g,new THREE.ConeGeometry(.36,.3,16),TT(0x9c5f32,T.grime),[0,.15,0],new THREE.ConeGeometry(.38,.33,16));return g;};
LIB.bone=(P,x,z,o={})=>{const g=N(P,x,z,o);const b=C(g,.04,.04,.36,BONE,[0,.06,0],boneT,.012,10);b.rotation.z=PI/2;for(const s of[-1,1])for(const k of[-1,1])S(g,.06,BONE,[s*.2,.06,k*.04],boneT,.012);return g;};
// drilling rig: lattice derrick, crown pulley, cable, spiral drill pipe (g.drill spins), engine with fly-wheel and exhaust
LIB.drillRig=(P,x,z,o={})=>{const g=N(P,x,z,o),h=o.h||3.6,c=o.col||0xe8432e,at=(sx,sz,y)=>{const k=lerp(.62,.14,y/h);return[sx*k,y,sz*k];},Q=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const[a,b]of Q)rod(g,at(a,b,0),at(a,b,h),.04,c,.014,.03,8,T.metal);
  const lv=6;for(let l=0;l<lv;l++){const y0=h*(l+.6)/(lv+.6),y1=h*(l+1.6)/(lv+.6);for(let i=0;i<4;i++){const[a,b]=Q[i],[e,f]=Q[(i+1)%4];rod(g,at(a,b,y0),at(e,f,y0),.02,0xf2c230,.008);if(l<lv-1)rod(g,at(a,b,y0),at(e,f,y1),.014,0xf2c230,.007);}}
  B(g,.42,.1,.42,0x3a3d44,[0,h+.04,0],T.metal);const pw=TO(g,.17,.035,0x3a3d44,[0,h+.22,0]);B(g,.34,.03,.04,0x9aa0a8,[0,h+.22,0],null,.006);rod(g,[.17,h+.2,0],[.17,.5,0],.01,0x2a2c33,0);
  const d=g.drill=G(g);C(d,.05,.05,h*.8,0x9aa0a8,[0,h*.4+.1,0],T.metal);const pts=[];for(let i=0;i<=90;i++){const a=i*.55;pts.push(new THREE.Vector3(Math.cos(a)*.09,.05+i*.017,Math.sin(a)*.09));}add(d,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),180,.026,5),TT(0x6a6f78));C(d,.13,.13,.2,0xf2c230,[0,h*.62,0],T.metal);
  B(g,.8,.5,.55,c,[1.15,.4,0],T.metal);B(g,.86,.07,.6,0x2a2c33,[1.15,.12,0]);for(let i=0;i<4;i++)B(g,.03,.28,.02,0x2a2c33,[.95+i*.12,.42,.28],null,0);const fw=TO(g,.26,.04,0x2a2c33,[1.15,.42,.36]);for(let i=0;i<3;i++){const s=B(g,.5,.03,.03,0x9aa0a8,[1.15,.42,.36],null,0);s.rotation.z=i*PI/3;}rod(g,[1.35,.65,-.1],[1.35,1.25,-.1],.045,0x3a3d44);for(let i=0;i<4;i++){const m=S(g,.09+i*.05,0xffffff,[1.38+i*.1,1.4+i*.22,-.1],null,0);m.material=new THREE.MeshBasicMaterial({color:0xe9e4da,transparent:true,opacity:.55-i*.1,depthWrite:false});m.castShadow=false;}return g;};
// dig tent: striped ridge canopy on poles with scalloped edge and guy ropes, finds table inside
LIB.digTent=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||2.4,d=o.d||1.7,h=1.55,st=STR(o.a||'#f7ecd2',o.b||'#2a9a98',10);const sl=Math.hypot(d/2+.15,.6);for(const s of[-1,1]){const r=B(g,w+.2,.03,sl,0xffffff,[0,h+.3,s*(d/4+.04)],st,.014);r.rotation.x=s*Math.atan2(.6,d/2+.15);
    for(let i=0;i<10;i++){const f=add(g,new THREE.CircleGeometry((w+.2)/20,14,PI,PI),TT(i%2?0x2a9a98:0xf7ecd2,null,{side:2}),[-w/2-.1+(i+.5)*(w+.2)/10,h+.0,s*(d/2+.13)]);f.castShadow=false;}
    for(const q of[-1,1]){rod(g,[q*w/2,0,s*d/2],[q*w/2,h+.04,s*d/2],.03,0x9a6a3a,.01,.03,8,T.grain);rod(g,[q*w/2,h,s*d/2],[q*(w/2+.55),0,s*(d/2+.5)],.008,0xf0e2c0,0);C(g,.01,.03,.16,0x7a5230,[q*(w/2+.55),.06,s*(d/2+.5)],null,.006,6);}}
  rod(g,[-w/2-.1,h+.62,0],[w/2+.1,h+.62,0],.03,0x9a6a3a,.01);B(g,w,h-.1,.02,0xf7ecd2,[0,h/2+.05,-d/2],st,0);B(g,1.6,.05,.6,0xc4914f,[0,.72,0],T.plank);for(const a of[-1,1])for(const b of[-1,1])rod(g,[a*.72,0,b*.24],[a*.72,.7,b*.24],.025,0x8a5a2b,.008);
  LIB.bone(g,-.5,.05,{y:.75,s:.9,ry:.5});LIB.ammonite(g,-.05,0,{y:.74,s:.7});LIB.papers(g,.4,.05,{y:.75,s:.7});LIB.geode(g,.66,-.08,{y:.75,s:.5});LIB.lantern(g,0,-.1,{y:h+.2,s:1});LIB.crate(g,-.5,.0,{s:.9});return g;};
// ---------- FOSSIL DIG SET: sunken pit, cutaway wall behind, dinosaur half dug out, tent + drill rig up on the grass
LIB.scene_fossil=P=>{const K=KIT.set({ground:'sand',hills:'green',far:'tree.round',pieces:[],scatter:{grass:0,flowers:0,rocks:0,bushes:0}});P.add(K);const H=2.15;
  // background: strata walls and everything standing on top
  LIB.strata(P,0,-3.1,{w:9,h:H,d:9});LIB.strata(P,-4.0,-.9,{w:4.5,h:H,d:5,ry:1.0,off:.3});LIB.strata(P,4.0,-.9,{w:4.5,h:H,d:5,ry:-1.0,off:.65});
  LIB.drillRig(P,1.75,-5.0,{y:H,h:3.3});const rig=P.children[P.children.length-1];LIB.digTent(P,-1.45,-4.6,{y:H,ry:.25});
  for(const[x,z,s]of[[-4.2,-6,1.2],[4.6,-6.6,1.3],[-.1,-8.5,1.1],[-2.6,-8.6,1.3],[3.3,-9,1.2],[-5.6,-9,1.4]])LIB.tree(P,x,z,{y:H,ts:s});for(const[x,z]of[[.35,-4.1],[3.5,-4.4],[-3.4,-4.1],[-.2,-5.5],[2.9,-6]])LIB.bush(P,x,z,{y:H,bs:.8,flowers:1});LIB.crate(P,.3,-3.65,{y:H+.06,ry:.3});LIB.bucket(P,.75,-3.5,{y:H+.06,spade:false});
  // midground: the dinosaur, work stations, ladder
  LIB.ribcage(P,.55,-2.0,{n:8,ry:.1});LIB.dinoSkull(P,.75,-1.75,{s:1.05,ry:-.2,y:.12});LIB.pile(P,1.3,-1.75,.7,.22,70);LIB.pile(P,-1.2,-2.3,.9,.2,60);LIB.ladder(P,2.45,-2.3,{h:2.7,tilt:.2,ry:-.2});LIB.sieveTable(P,-1.75,-1.0,{ry:.45});
  LIB.crate(P,2.05,-1.1,{ry:-.4});LIB.bone(P,2.05,-1.1,{y:.42,s:.9,ry:.5});LIB.bone(P,2.1,-1.0,{y:.5,s:.8,ry:-.7});LIB.geode(P,1.75,-.55,{s:.9,ry:-.4,col:0x35b6e8});LIB.lantern(P,1.35,-.75,{s:1.3});LIB.bucket(P,-1.2,-.5,{spade:false,col:0xd8322a});
  // dig grid: pegs and red string
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){const a=-1.6+i*.8,b=-1.3+j*.75;C(P,.012,.02,.2,0xc99a5a,[a,.1,b],null,.006,6);if(i<4)rod(P,[a,.15,b],[a+.8,.15,b],.005,0xe8352a,0);if(j<2)rod(P,[a,.15,b],[a,.15,b+.75],.005,0xe8352a,0);}
  for(let i=0;i<9;i++)LIB.bone(P,R(-2,2),R(-1.4,.9),{s:R(.5,.8),ry:R(0,6),y:-.03});LIB.rubble(P,0,-.6,90,2.4,.8,[0xd9c9a5,0x8a5a32,0xc98a4c,0x7d8794]);for(const[x,z]of[[-2.3,-.2],[2.4,-.1],[-2.6,-1.8],[2.8,-1.5]]){LIB.rock(P,x,z,{rs:.9});LIB.tufts(P,x,z+.3,.9,.7,8,.9);LIB.poppies(P,x,z+.3,.9,.7,8,.8);}
  // foreground frame: small skull, ammonites, geodes, bones, poppies and grass in the corners (kept low + small: the camera sits right behind them)
  LIB.dinoSkull(P,-.12,1.15,{s:.27,ry:-.15});LIB.ammonite(P,-.75,1.15,{s:.62,rz:.6,ry:.3,col:0xe8a860});LIB.geode(P,.66,1.2,{s:.6,ry:-.3,col:0xa04be0});LIB.geode(P,-1.05,.7,{s:.7,ry:.4,col:0xf0558a});LIB.ammonite(P,1.05,.7,{s:.7,col:0x8fb3b8,ry:-.3});LIB.ammonite(P,.42,1.4,{s:.35,col:0xb9a0c8,ry:-.2});LIB.bone(P,.3,1.0,{s:.6,ry:.6});LIB.bone(P,-.5,1.45,{s:.4,ry:-.5});
  for(const q of[-1,1]){LIB.poppies(P,q*.95,.95,.45,.6,9,.65);LIB.tufts(P,q*.95,1.1,.5,.7,14,.6);LIB.rubble(P,q*.55,1.3,24,.4,.5);}LIB.rubble(P,0,1.4,40,.8,.35);
  // extra clouds high over the pit
  let cs=[];K.traverse(q=>{if(q.isSprite&&q.material.map.image.width===1024)cs.push(q);});[[-5,12.5,9],[3.5,15,11],[8,11,8],[-1.5,18.5,10],[-9,17,9]].forEach(([x,y,k],i)=>{const c=cs[i%4].clone();c.position.set(x,y,-24);c.scale.set(k,k/2,1);P.add(c);});
  return{cam:[.1,.72,2.95,0,1.12,-.2],fov:58,update:t=>{K.update(t);rig.drill.rotation.y=t*6;}};};
// ---------- PIRATE COVE (Dec 7): gold heap, treasure chest, cannon, barrel, anchor, parrot, galleon, skull rock, ship wreck
const GOLD=0xffc928,coinT=tx(64,64,(x,w,h)=>{x.fillStyle='#ffc928';x.fillRect(0,0,w,h);x.strokeStyle='#a86a08';x.lineWidth=4;x.beginPath();x.arc(32,32,24,0,7);x.stroke();x.fillStyle='#fff0a0';x.beginPath();x.arc(32,32,21,PI*.9,PI*1.5);x.lineTo(32,32);x.fill();x.fillStyle='#b87a10';x.font='900 30px sans-serif';x.textAlign='center';x.fillText('✦',32,43);});
const coinM=[TT(0xe0a51a),TT(0xffffff,coinT,{emissive:0x6a4200,emissiveIntensity:.35}),TT(0xe0a51a)],coinG=new THREE.CylinderGeometry(.042,.042,.014,14),coinO=new THREE.CylinderGeometry(.05,.05,.026,14);
const coin=(g,p,r)=>{const m=add(g,coinG,coinM,p,coinO);m.rotation.set(...r);return m;};
const gem=(g,r,p,c)=>{const m=add(g,new THREE.OctahedronGeometry(r,0),TT(c,null,{emissive:c,emissiveIntensity:.4}),p,new THREE.OctahedronGeometry(r+.012,0));m.rotation.set(R(-.5,.5),R(0,3),R(-.5,.5));return m;};
const GEMS=[0xe8243c,0x22b86a,0x2f7fe8,0xb04be0];
// heap of coins: o.r radius, o.h height, o.n coins (a gold mound with loose coins and gems on it)
LIB.gold=(P,x,z,o={})=>{const g=N(P,x,z,o),r=o.r||.4,h=o.h??.18,n=o.n||60;if(h>.02){const m=S(g,r*.92,0xe0a51a,[0,0,0],null,0,[1,h/r*.95,1]);}
  for(let i=0;i<n;i++){const u=Math.sqrt(rnd()),a=rnd()*2*PI,y=h*Math.sqrt(Math.max(0,1-u*u));coin(g,[Math.cos(a)*u*r,y+.01,Math.sin(a)*u*r],[Math.sin(a)*u*(h/r)+R(-.35,.35),R(0,3),-Math.cos(a)*u*(h/r)+R(-.35,.35)]);}
  for(let i=0;i<n/14;i++){const u=rnd()*.7,a=rnd()*2*PI;gem(g,R(.03,.05),[Math.cos(a)*u*r,h*Math.sqrt(1-u*u)+.03,Math.sin(a)*u*r],PK(GEMS));}return g;};
// wooden chest, iron straps and rivets, domed lid open, overflowing with coins, gems, a crown and pearls; faces +z, ~.9 wide
LIB.chest=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x9a5a2a,w=.9,h=.42,d=.56;for(let i=0;i<3;i++)B(g,w,h/3-.012,d,i%2?c:new THREE.Color(c).multiplyScalar(.88).getHex(),[0,h/6+i*h/3,0],T.grain,.012);
  for(const X of[-w/2+.04,-.2,.2,w/2-.04]){B(g,.07,h+.02,d+.03,0x3d4048,[X,h/2,0],T.metal,.008);for(const y of[.08,.22,.36])S(g,.016,0xd9b54a,[X,y,d/2+.02],null,.005);}B(g,w+.04,.06,d+.05,GOLD,[0,h-.03,0],null,.01);
  B(g,.17,.2,.05,GOLD,[0,h-.1,d/2+.03],null,.012);C(g,.026,.026,.02,0x2a1a10,[0,h-.07,d/2+.06],null,0).rotation.x=PI/2;B(g,.018,.06,.02,0x2a1a10,[0,h-.12,d/2+.06],null,0);for(const q of[-1,1]){const t=TO(g,.08,.018,0x3d4048,[q*(w/2+.03),h*.6,0],.008);t.rotation.y=PI/2;}
  const L=G(g,[0,h,-d/2]);L.rotation.x=-(o.open??1.2);const lg=k=>{const q=new THREE.CylinderGeometry(d/2+k,d/2+k,w+2*k,16,1,false,0,PI);q.rotateZ(PI/2);q.rotateX(0);return q;};const dm=G(L,[0,0,d/2]);const lid=add(dm,lg(0),TT(c,T.plank,{side:2}));lid.scale.y=.8;
  for(const X of[-w/2+.04,-.2,.2,w/2-.04]){const s=add(dm,new THREE.CylinderGeometry(d/2+.018,d/2+.018,.07,16,1,true,0,PI),TT(0x3d4048,T.metal,{side:2}),[X,0,0]);s.rotation.z=PI/2;s.scale.x=.8;}
  const inn=add(dm,new THREE.BoxGeometry(w-.06,.02,d-.06),TT(0x7a1a2a,T.fabric),[0,-.005,0]);const rim=add(dm,new THREE.BoxGeometry(w+.04,.045,d+.04),TT(GOLD),[0,.012,0],new THREE.BoxGeometry(w+.065,.07,d+.065));
  LIB.gold(g,0,0,{y:h-.03,r:.27,h:.2,n:70}).scale.x=1.5;
  const cr=G(g,[-.18,h+.17,.02]);cr.rotation.set(.15,.2,.25);C(cr,.13,.12,.07,GOLD,[0,0,0],null,.012,20);for(let i=0;i<7;i++){const a=i/7*2*PI,k=add(cr,new THREE.ConeGeometry(.04,.12,5),TT(GOLD),[Math.cos(a)*.12,.08,Math.sin(a)*.12],new THREE.ConeGeometry(.052,.15,5));S(cr,.02,GEMS[i%4],[Math.cos(a)*.12,.15,Math.sin(a)*.12],null,.006);}
  gem(g,.09,[.17,h+.24,.06],0xe8243c);gem(g,.06,[.33,h+.12,.14],0x22b86a);gem(g,.055,[-.36,h+.1,.16],0x2f7fe8);for(let i=0;i<13;i++){const u=i/12;S(g,.024,0xfff4ea,[.02+u*.26,h+.1-u*.28+.08*Math.sin(u*PI),d/2-.06+Math.sin(u*PI*.6)*.14],null,.006);}return g;};
// naval gun on a stepped wooden carriage, barrel to +x; ~1.2 long
LIB.cannon=(P,x,z,o={})=>{const g=N(P,x,z,o),ir=0x3b3f49;const b=G(g,[-.05,.5,0]);b.rotation.z=-PI/2+(o.up??.18);LA(b,[[0,-.62],[.05,-.6],[.06,-.55],[.04,-.5],[.15,-.47],[.16,-.4],[.13,-.36],[.135,-.1],[.15,-.08],[.15,-.03],[.12,0],[.1,.5],[.13,.54],[.14,.62],[.12,.66],[.075,.66],[.07,.5],[0,.5]],ir,[0,0,0],T.metal,.014,24);C(b,.072,.072,.01,0x08080a,[0,.655,0],null,0);
  for(const y of[-.42,-.06,.34])add(b,new THREE.TorusGeometry(y>.2?.112:.146,.016,6,24),TT(0xd9a53a),[0,y,0]).rotation.x=PI/2;const tr=C(b,.045,.045,.46,ir,[0,0,0],T.metal);tr.rotation.x=PI/2;
  for(const s of[-1,1]){const sh=new THREE.Shape();[[-.55,.14],[.35,.14],[.35,.5],[.1,.5],[.1,.44],[-.1,.44],[-.1,.36],[-.3,.36],[-.3,.28],[-.55,.28]].forEach(([a,c],i)=>i?sh.lineTo(a,c):sh.moveTo(a,c));const e=k=>{const q=new THREE.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:true,bevelThickness:.008+k,bevelSize:.008+k,bevelSegments:1});q.translate(0,0,s*.2-.04);return q;};const m=add(g,e(0),TT(o.col||0xb5432e,T.grain));m.add(new THREE.Mesh(e(.014),OUTM));
    for(const X of[-.4,.22]){const wh=C(g,.14,.14,.09,0x8a5a2b,[X,.14,s*.31],T.ringT||T.grain,.012,20);wh.rotation.x=PI/2;const hb=C(g,.04,.04,.12,0x3d4048,[X,.14,s*.32],null,.008);hb.rotation.x=PI/2;}for(const[a,c]of[[-.48,.2],[-.2,.28],[.0,.36],[.27,.42]])S(g,.016,0x3d4048,[a,c,s*.25],null,.004);}
  for(const X of[-.4,.22]){const a=C(g,.035,.035,.6,0x6b4423,[X,.14,0]);a.rotation.x=PI/2;}B(g,.14,.08,.3,0x8a5a2b,[-.4,.3,0],T.grain);tube(g,[[-.5,.2,.26],[-.75,.06,.35],[-.95,.03,.1],[-.7,.04,-.2],[-.5,.2,-.26]],.022,0xd9b878,null,.009);
  if(o.balls!==false)for(const[a,y,c]of[[.6,.1,.42],[.81,.1,.4],[.7,.1,.58],[.7,.26,.46]])S(g,.1,0x2c2f38,[a,y,c],T.metal,.014);return g;};
// bulging cask with iron hoops; o.lie = on its side with a tap, o.open = top open full of o.fill colour
const staveT=tx(256,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<12;i++){const a=i*w/12;x.fillStyle=`rgba(120,70,30,${.05+rnd()*.22})`;x.fillRect(a,0,w/12,h);x.fillStyle='rgba(50,25,10,.75)';x.fillRect(a,0,3,h);for(let j=0;j<5;j++){x.fillStyle='rgba(80,40,15,.25)';x.fillRect(a+R(3,18),rnd()*h,1.6,R(10,50));}}});
LIB.barrel=(P,x,z,o={})=>{const g=N(P,x,z,o),q=G(g),c=o.col||PK([0xb87a42,0xa66a36,0xc98a4e]);const pf=k=>[[0,0],[.22+k,0],[.265+k,.14],[.285+k,.33],[.265+k,.52],[.22+k,.66]];LA(q,pf(0),c,[0,0,0],staveT,.014,24);
  for(const[y,r]of[[.06,.242],[.19,.275],[.47,.275],[.6,.242]])C(q,r+.012,r+.012,.05,0x454852,[0,y,0],T.metal,.007,24);C(q,.205,.205,.02,o.open?(o.fill||0x3a2a1a):c,[0,o.open?.6:.64,0],o.open?null:T.plank,o.open?0:.006,20);TO(q,.212,.016,c,[0,.66,0],.006).rotation.x=PI/2;
  if(o.lie){q.rotation.z=PI/2;q.position.set(.33,.29,0);for(const X of[-.2,.2])B(g,.08,.14,.5,0x7a4f28,[X,.07,0],T.grain);}if(o.mark)card(q,.26,.26,skullT(),[0,.33,.3]);return g;};
let _sk;const skull2=(x,cx,cy,k,c='#f6efe0',ink='#1a1210')=>{x.save();x.translate(cx,cy);x.scale(k,k);x.lineCap='round';for(const[cl2,w]of[[ink,22],[c,14]]){x.strokeStyle=cl2;x.lineWidth=w;for(const s of[-1,1]){x.beginPath();x.moveTo(-72*s,18);x.lineTo(72*s,86);x.stroke();for(const[a,b]of[[-76*s,8],[-84*s,24],[76*s,78],[70*s,96]]){x.beginPath();x.fillStyle=cl2;x.arc(a,b,w*.62,0,7);x.fill();}}}
  x.fillStyle=c;x.strokeStyle=ink;x.lineWidth=6;x.beginPath();x.moveTo(-28,46);x.lineTo(-30,24);x.bezierCurveTo(-76,6,-70,-70,0,-72);x.bezierCurveTo(70,-70,76,6,30,24);x.lineTo(28,46);x.quadraticCurveTo(0,56,-28,46);x.closePath();x.fill();x.stroke();x.fillStyle=ink;for(const s of[-1,1]){x.beginPath();x.ellipse(s*26,-16,17,19,s*.2,0,7);x.fill();}x.beginPath();x.moveTo(0,2);x.lineTo(-8,17);x.lineTo(8,17);x.fill();x.lineWidth=4;for(const a of[-12,0,12]){x.beginPath();x.moveTo(a,32);x.lineTo(a,50);x.stroke();}x.restore();};
const skullT=()=>_sk||(_sk=tx(128,128,(x)=>{x.clearRect(0,0,128,128);skull2(x,64,60,.6);}));
LIB.jollyFlag=ctex(256,160,(x,w,h)=>{x.fillStyle='#1d1a22';x.fillRect(0,0,w,h);speck(x,w,h,30,['#2c2834','#14121a'],8,26,.3,.5);skull2(x,w/2,h/2-8,.78);x.strokeStyle='rgba(255,255,255,.12)';x.setLineDash([6,5]);x.lineWidth=2;x.strokeRect(6,6,w-12,h-12);});
// big iron anchor leaning back, rope coiled round the shank; ~1.3 tall
LIB.anchor=(P,x,z,o={})=>{const g=N(P,x,z,o),q=G(g,[0,.04,0]);q.rotation.set(-.22,0,o.lean??.35);const c=o.col||0x515866;rod(q,[0,.1,0],[0,1.2,0],.06,c,O,.045,10,T.metal);const st=rod(q,[-.36,1.02,0],[.36,1.02,0],.05,0x8a5a2b,O,.05,10,T.grain);for(const s of[-1,1]){S(q,.06,0x8a5a2b,[s*.38,1.02,0],T.grain);C(q,.06,.06,.04,0x3d4048,[s*.2,1.02,0],null,.006).rotation.z=PI/2;}TO(q,.11,.026,c,[0,1.31,0]);
  tube(q,[[-.5,.46,0],[-.42,.22,0],[-.2,.08,0],[0,.05,0],[.2,.08,0],[.42,.22,0],[.5,.46,0]],.06,c,T.metal,.016);for(const s of[-1,1]){const f=add(q,new THREE.ConeGeometry(.16,.3,4),TT(c,T.metal),[s*.49,.46,0],new THREE.ConeGeometry(.18,.35,4));f.rotation.set(0,PI/4,0);f.rotation.z=s*.35;f.scale.z=.6;}
  const pts=[];for(let i=0;i<=50;i++){const a=i*.62,u=i/50;pts.push([Math.cos(a)*.085,.3+u*.5,Math.sin(a)*.085]);}tube(q,pts,.02,0xd9b878,null,.008).geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a))),160,.026,6);q.children[q.children.length-1].children.forEach(m=>m.visible=false);
  for(let i=0;i<3;i++)add(g,new THREE.TorusGeometry(.2-i*.03,.028,6,24),TT(0xd9b878),[.5,.03+i*.045,.2],new THREE.TorusGeometry(.2-i*.03,.038,6,24)).rotation.x=PI/2;for(let i=0;i<6;i++)S(q,R(.02,.035),PK([0x7fb84a,0xe8ded0,0x4f9a5a]),[R(-.4,.4),R(.06,.2),.06],null,.005);return g;};
// fat macaw, faces +z; origin at its feet, ~.42 tall
LIB.parrot=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xe8322a,q=g.body=G(g);S(q,.12,c,[0,.2,0],T.fabric,.012,[.9,1.25,.9]);S(q,.085,o.belly||0xffc928,[0,.18,.05],null,0,[.85,1.2,.8]);const h=g.head=G(q,[0,.36,.02]);S(h,.1,c,[0,0,0],null,.012);for(const s of[-1,1]){S(h,.05,0xffffff,[s*.052,.015,.066],null,.006,[.9,1,.6]);S(h,.018,0x111111,[s*.052,.015,.1],null,0);const ld=B(h,.085,.026,.03,c,[s*.052,.05,.085],null,.006);ld.rotation.z=s*.12;}
  const bk=add(h,new THREE.SphereGeometry(.05,14,10),TT(0x2f3038),[0,-.025,.105],new THREE.SphereGeometry(.058,14,10));bk.scale.set(.75,1.15,1);const hk=add(h,new THREE.ConeGeometry(.026,.07,8),TT(0x2f3038),[0,-.085,.135],new THREE.ConeGeometry(.034,.085,8));hk.rotation.x=PI+.3;for(let i=0;i<3;i++){const f=S(h,.03,[0xffc928,0xff8a1e,c][i],[(i-1)*.03,.11,-.03-i*.005],null,.007,[.5,1.7,.5]);f.rotation.z=-(i-1)*.4;}
  for(const s of[-1,1]){const w=G(q,[s*.105,.26,-.01]);w.rotation.z=s*.12;for(const[k,cl2,y]of[[1,c,0],[.85,0xffc928,-.07],[.7,0x2f7fe8,-.14]])S(w,.07*k,cl2,[0,y,-.01*(1-k)*5],null,.009,[.45,1.3,1]);}for(let i=0;i<3;i++){const t=S(q,.05,[0xe8322a,0x2f7fe8,0x22a05a][i],[(i-1)*.035,-.02,-.12],null,.009,[.5,3.2,.4]);t.rotation.x=.35;t.rotation.z=(i-1)*.12;}for(const s of[-1,1]){rod(q,[s*.04,.0,.03],[s*.04,.08,.02],.013,0x8a8f99,.005);for(const k of[-.02,0,.02])S(q,.014,0x8a8f99,[s*.04+k,.008,.055],null,.004,[.7,.7,1.6]);}return g;};
const sailT=(bg,em)=>tx(256,256,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);speck(x,w,h,40,['#b59a6a','#ffffff'],8,40,.05,.14);x.strokeStyle='rgba(90,60,30,.4)';x.lineWidth=3;for(let i=1;i<5;i++){x.beginPath();x.moveTo(i*w/5,0);x.lineTo(i*w/5,h);x.stroke();}x.setLineDash([8,6]);x.beginPath();x.moveTo(0,h*.8);x.lineTo(w,h*.8);x.stroke();x.setLineDash([]);if(em)skull2(x,w/2,h*.46,1.05,'#2a2028',bg);});
const SAIL={};const sail=(P,w,h,p,o={})=>{const k=(o.bg||'#f4e6c4')+(o.em?1:0),t=SAIL[k]||(SAIL[k]=sailT(o.bg||'#f4e6c4',o.em)),gm=new THREE.PlaneGeometry(w,h,12,10),a=gm.attributes.position;for(let i=0;i<a.count;i++){const u=a.getX(i)/w+.5,v=.5-a.getY(i)/h;a.setX(i,a.getX(i)*(.86+.14*v));a.setZ(i,Math.sin(PI*u)*Math.sin(PI*Math.min(1,v*.8+.1))*h*.3);a.setY(i,a.getY(i)+(v>.5?Math.sin(PI*u)*(v-.5)*h*.2:0));}gm.computeVertexNormals();const m=add(P,gm,TT(0xffffff,t,{side:2}),p);const e=new THREE.Mesh(gm,new THREE.MeshBasicMaterial({color:0x1a1210,side:2}));e.position.z=-.03;e.scale.set(1.03,1.03,1);m.add(e);return m;};
// three-masted galleon seen from its side (bow to +x, sails billow to +z), ~5 long, waterline y=0
LIB.galleon=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x9a5a2a;const ex=(pts,dp,cl2,map,zz=0)=>{const sh=new THREE.Shape();pts.forEach((p,i)=>p.length>2?sh.quadraticCurveTo(...p):i?sh.lineTo(...p):sh.moveTo(...p));const e=k=>{const q=new THREE.ExtrudeGeometry(sh,{depth:dp,bevelEnabled:true,bevelThickness:.06+k,bevelSize:.02+k,bevelSegments:2});q.translate(0,0,zz-dp/2);return q;};const m=add(g,e(0),TT(cl2,map));m.add(new THREE.Mesh(e(.035),OUTM));return m;};
  ex([[-2,-.3],[1.4,-.3],[1.9,0,2.3,.85],[1.5,.72],[.3,.5,-.7,.62],[-.75,1.0],[-1.4,1.02],[-1.45,1.4],[-2.3,1.5],[-2.15,.4,-2,-.3]],1.0,c,T.grain);
  ex([[-2.2,.36],[-.6,.28],[.8,.2,2.05,.5],[2.12,.6],[.8,.32,-.6,.4],[-2.22,.5]],1.16,GOLD);ex([[-2.28,1.36],[-1.4,1.26],[-1.4,1.34],[-2.3,1.48]],1.14,GOLD);ex([[-2.1,-.1],[1.65,-.1],[1.72,.02],[-2.12,.02]],1.14,0x5a2f18);
  if(!o.merchant)for(let i=0;i<6;i++){const X=-1.5+i*.5;B(g,.22,.2,.05,0xc8352a,[X,.16,.6],null,.02);B(g,.14,.12,.06,0x120c0a,[X,.16,.61],null,0);const k=C(g,.045,.05,.26,0x2c2f38,[X,.16,.72],null,.015,10);k.rotation.x=PI/2;}for(let i=0;i<4;i++){B(g,.16,.22,.04,0xffd86a,[-2.1+i*.22,.8,.6],null,.025);}
  for(let i=0;i<9;i++)rod(g,[-.6+i*.24,.6+.02*Math.abs(i-4),.5],[-.6+i*.24,.82+.02*Math.abs(i-4),.5],.02,GOLD,.01);rod(g,[2.1,.8,0],[3.3,1.35,0],.06,0x7a4a24,.02,.04);
  if(o.funnel){C(g,.17,.19,1.5,0x1d1a22,[.55,1.25,.3],T.metal,.02,16);C(g,.195,.195,.2,0xc8352a,[.55,1.75,.3],null,.015,16);C(g,.21,.21,.05,0x1d1a22,[.55,2.0,.3],null,.012,16);g.funnel=[.55,1.25,.3];}
  const bg=o.sail||'#f4e6c4';[[1.15,3.2,1.5],[-.1,3.8,1.8],[-1.45,3.0,1.3]].forEach(([X,h,w],i)=>{rod(g,[X,.5,0],[X,.6+h,0],.07,0x7a4a24,.02,.04);for(const[y,k]of[[.5,1],[.95,.72]]){rod(g,[X-w*k*.56,.5+h*y,.06],[X+w*k*.56,.5+h*y,.06],.04,0x7a4a24,.015);sail(g,w*k,h*.4,[X,.5+h*y-h*.21,.1],{bg,em:!o.plain&&i===1&&y<.9});}for(const s of[-1,1])rod(g,[X+s*.45,.7,.5],[X,.5+h*.85,.02],.012,0x2a1a12,0);
    C(g,.2,.15,.16,0x7a4a24,[X,.5+h*.98,0],T.grain,.02);const f=sail(g,.7,.4,[X-.38,.75+h,0],{bg:o.plain?(o.flag||'#c8352a'):i===1?'#1d1a22':'#c8352a'});});return g;};
// skull-shaped sea cliff: eye caves, glowing mouth with a waterfall, grass, bushes and palms on top; faces +z, ~5 wide x 5.5 tall
LIB.skullRock=(P,x,z,o={})=>{const g=N(P,x,z,o),gm=new THREE.SphereGeometry(2.4,96,72),a=gm.attributes.position,col=new Float32Array(a.count*3),v=new THREE.Vector3(),cA=new THREE.Color(o.col||0xcdb892),cB=new THREE.Color(0x8d7660),cD=new THREE.Color(0x1c1220),cG=new THREE.Color(0x6aa83a),cc=new THREE.Color();
  const bump=(px,py,cx,cy,rx,ry)=>{const d=((px-cx)/rx)**2+((py-cy)/ry)**2;return 1/(1+Math.pow(d,4));};
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const f=v.z>0?1:0,X=v.x,Y=v.y;let dz=0,dark=0;if(f){for(const s of[-1,1]){const e=bump(X,Y,s*.86,.12,.6,.56);dz-=e*1.15;dark+=e;dz+=.28*Math.exp(-(((X-s*.9)/.7)**2+((Y-.86)/.22)**2));dz+=.3*Math.exp(-(((X-s*1.35)/.45)**2+((Y+.62)/.25)**2));}const n=bump(X,Y,0,-.78,.15+.17*cl((-.5-Y)/.5),.34);dz-=n*.7;dark+=n;}
    const jaw=cl((-Y-.9)/1.2);let k=1-.3*jaw*(1-jaw*.3);const no=.07*Math.sin(X*4+Y*3)+.05*Math.sin(Y*9+X*2)+.04*Math.sin(X*11-v.z*7);v.x*=k;v.z=v.z*(1-.1*jaw)+dz;v.multiplyScalar(1+no*.35);a.setXYZ(i,v.x,v.y,v.z);
    cc.copy(cA).lerp(cB,cl(.5+.5*Math.sin(Y*7+X*.8+Math.sin(X*3)))*.55+cl(-Y/3)*.3).lerp(cD,cl(dark*1.1));if(Y>1.5+.22*Math.sin(X*5+v.z*4))cc.copy(cG);cc.toArray(col,i*3);}
  gm.setAttribute('color',new THREE.BufferAttribute(col,3));gm.computeVertexNormals();const q=G(g,[0,2.75,0]);const m=add(q,gm,new THREE.MeshToonMaterial({vertexColors:true,map:T.grime,gradientMap:TGR}));const ol=new THREE.Mesh(gm,OUTM);ol.scale.setScalar(1.025);m.add(ol);
  for(const s of[-1,1])S(q,.13,E(0xffb030,1.4),[s*.86,.05,1.5],null,0);const mc=add(q,new THREE.CircleGeometry(.95,24),TT(0x1c1220),[0,-1.72,1.93]);mc.scale.y=.55;
  for(const[y,n,sg]of[[-1.28,7,1],[-2.2,6,-1]])for(let i=0;i<n;i++){const u=(i-(n-1)/2)/n;const t=B(q,.22,.4,.22,0xf0e4c8,[u*1.75,y+sg*Math.abs(u)*-.2,2.1-u*u*.9],T.rock,.025);t.rotation.set(0,u*.7,R(-.06,.06));}
  const ft=tx(128,256,(c,w,h)=>{const gr=c.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#7fd4f2');gr.addColorStop(.5,'#c8f1ff');gr.addColorStop(1,'#6ac6ea');c.fillStyle=gr;c.fillRect(0,0,w,h);for(let i=0;i<46;i++){c.fillStyle=rnd()<.6?'rgba(255,255,255,.75)':'rgba(40,140,200,.4)';c.fillRect(rnd()*w,rnd()*h,R(2,6),R(20,90));}},[1,1]);
  const fg2=new THREE.PlaneGeometry(.75,2.0,1,12),fa=fg2.attributes.position;for(let i=0;i<fa.count;i++){const u=.5-fa.getY(i)/2;fa.setZ(i,Math.sqrt(u)*.55);fa.setX(i,fa.getX(i)*(1+u*.5));}fg2.computeVertexNormals();add(g,fg2,TT(0xffffff,ft,{side:2,emissive:0x2a5a70,emissiveIntensity:.3}),[0,.35,2.05]);g.flow=ft;for(let i=0;i<12;i++)S(g,R(.15,.3),0xf4fcff,[R(-.8,.8),.08,R(2.3,2.9)],null,.015,[1.3,.7,1]);
  for(let i=0;i<20;i++){const an=rnd()*PI*2,r=R(2,3.1);LIB.rock(g,Math.cos(an)*r,Math.abs(Math.sin(an))*r*.75,{rs:R(1.2,2.4),n:2,col:PK([0xbfa888,0xa08c72,0x8d7660])});}
  for(const[X,Y,Z,s]of[[-1.2,4.55,.9,1.1],[-.4,4.9,.9,1.3],[.5,4.9,.9,1.2],[1.3,4.5,.8,1.1],[0,5.0,.2,1.5],[-1.9,3.7,.6,.8],[1.9,3.7,.7,.8]])LIB.bush(g,X,Z,{y:Y-.35,bs:s,flowers:1});LIB.palm(g,-.5,.2,{y:4.8,h:2.8,bend:-.8});LIB.palm(g,.8,0,{y:4.7,h:2.3,bend:.8});
  for(let i=0;i<9;i++){const s=R(-1,1)*1.9,l=R(.3,.6),zz=Math.sqrt(Math.max(.2,5.2-s*s))-1.0;tube(g,[[s,4.55,zz+.2],[s+R(-.1,.1),4.4-l*.4,zz+.75],[s+R(-.15,.15),4.4-l,zz+.8]],.035,0x4f9a3a,null,.015);}return g;};
// half a ship run aground: broken planked hull with gun ports, bare ribs, snapped mast with torn sail and rigging; bow to -x, ~4.4 long, side faces +z
LIB.wreck=(P,x,z,o={})=>{const g=N(P,x,z,o),q=G(g);q.rotation.set(-.12,0,o.list??.1);T.plank.wrapS=T.plank.wrapT=THREE.RepeatWrapping;const c=o.col||0x9a6436;const sh=new THREE.Shape();sh.moveTo(-2.4,1.75);sh.quadraticCurveTo(-1.6,1.28,-.4,1.2);sh.lineTo(.5,1.22);for(const p of[[.62,.98],[.95,1.04],[.8,.78],[1.25,.72],[1.0,.5],[1.4,.36],[1.15,.1],[1.5,-.2]])sh.lineTo(...p);sh.lineTo(-1.5,-.3);sh.quadraticCurveTo(-2.15,.5,-2.4,1.75);
  const hl=new THREE.Path();[[.0,.55],[.2,.7],[.42,.62],[.55,.4],[.38,.18],[.1,.24]].forEach((p,i)=>i?hl.lineTo(...p):hl.moveTo(...p));sh.holes.push(hl);const e=k=>{const r=new THREE.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:true,bevelThickness:.02+k,bevelSize:.015+k,bevelSegments:1});const a=r.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i);a.setZ(i,a.getZ(i)+.45*Math.sqrt(cl((X+2.4)/1.6))*(.6+.4*Math.sin(cl(Y/1.3)*PI*.8)));}r.computeVertexNormals();return r;};
  const pt=T.plank.clone();pt.repeat.set(.9,1.15);pt.needsUpdate=true;const m=add(q,e(0),new THREE.MeshToonMaterial({color:c,map:pt,gradientMap:TGR}));m.add(new THREE.Mesh(e(.02),OUTM));const zz=(X,Y)=>.14+.45*Math.sqrt(cl((X+2.4)/1.6))*(.6+.4*Math.sin(cl(Y/1.3)*PI*.8));
  B(q,3.2,1.1,.04,0x2a1810,[-.5,.4,-.12],null,0);for(const[dy,cl2,r]of[[0,GOLD,.035],[-.32,0xb5432e,.05]])tube(q,[[-2.4,1.75+dy*.9,.2],[-1.7,1.38+dy,zz(-1.7,1.2)+.02],[-.9,1.22+dy,zz(-.9,1.1)+.03],[-.2,1.19+dy,zz(-.2,1.1)+.03],[.5,1.21+dy,zz(.5,1.1)+.03]],r,cl2,null,.014);
  for(const X of[-1.5,-.95,-.4]){const zf=zz(X,.62)+.01;B(q,.3,.28,.05,0xb5432e,[X,.62,zf],T.grain,.014);B(q,.2,.18,.06,0x120c0a,[X,.62,zf+.005],null,0);const ld=B(q,.3,.03,.26,0xb5432e,[X,.8,zf+.12],T.grain,.012);ld.rotation.x=-.5;}const k1=C(q,.07,.08,.5,0x3b3f49,[-.95,.62,zz(-.95,.6)+.2],T.metal);k1.rotation.x=PI/2;
  for(let i=0;i<5;i++){const X=1.0+i*.36,h=1.35-i*.16+R(-.1,.1);for(const s of[1,-1])tube(q,[[X,-.1,0],[X,.15,s*.45],[X+.02,h*.6,s*.62],[X+.03,h,s*.5]],.06,0x7a4a28,T.bark,.016);}rod(q,[-1.8,-.05,0],[2.9,-.02,0],.1,0x6b4022,O,.07,10,T.bark);for(let i=0;i<3;i++){const b=B(q,1.5,.05,.2,c,[1.7+i*.1,.45+i*.25,.6-.02*i],T.grain,.012);b.rotation.set(0,.05,R(-.12,.12));}
  for(const[X,y,r]of[[-1.9,1.0,.3],[-.1,.95,-.5],[-1.1,.28,.1]]){const b=B(q,.45,.13,.03,0xc08a50,[X,y,zz(X,y)+.02],T.grain,.01);b.rotation.z=r;for(const s of[-1,1])S(q,.015,0x3d4048,[X+s*.17*Math.cos(r),y+s*.17*Math.sin(r),zz(X,y)+.05],null,.004);}
  const M=G(q,[-.5,1.1,.1]);M.rotation.z=-.14;rod(M,[0,-.6,0],[0,2.9,0],.12,0x8a5a2e,O,.085,12,T.bark);for(let i=0;i<5;i++){const s=add(M,new THREE.ConeGeometry(.03,R(.15,.35),5),TT(0xd9a86a),[Math.cos(i*1.26)*.05,2.98,Math.sin(i*1.26)*.05]);}rod(M,[-1.15,2.25,.1],[1.0,2.45,.1],.055,0x7a4a28,O,.04);
  const tt=tx(256,256,(x2,w,h)=>{x2.fillStyle='#f0deb4';x2.beginPath();x2.moveTo(0,0);x2.lineTo(w,0);for(const[a,b]of[[.97,.5],[.86,.42],[.8,.78],[.7,.62],[.6,.95],[.5,.7],[.4,.88],[.3,.5],[.2,.72],[.1,.4],[.03,.56]])x2.lineTo(a*w,b*h);x2.closePath();x2.fill();x2.lineWidth=7;x2.strokeStyle='#1a1210';x2.stroke();x2.clip();speck(x2,w,h,40,['#c9a868','#fff6dc'],8,36,.15,.3);x2.strokeStyle='rgba(110,75,35,.5)';x2.lineWidth=3;for(let i=1;i<6;i++){x2.beginPath();x2.moveTo(i*w/6,0);x2.lineTo(i*w/6,h);x2.stroke();}x2.fillStyle='#b5432e';x2.fillRect(w*.3,h*.1,44,40);x2.setLineDash([6,4]);x2.strokeStyle='#fff';x2.strokeRect(w*.3+4,h*.1+4,36,32);x2.globalCompositeOperation='destination-out';x2.beginPath();x2.arc(w*.7,h*.3,17,0,7);x2.fill();});
  const sg=new THREE.PlaneGeometry(2.0,1.5,10,6),sa=sg.attributes.position;for(let i=0;i<sa.count;i++)sa.setZ(i,.22*Math.sin((sa.getX(i)/2+.5)*PI)*(.75-sa.getY(i)));const sl=card(M,2,1.5,tt,[-.06,1.6,.16],new THREE.MeshToonMaterial({map:tt,gradientMap:TGR,alphaTest:.5,side:2}));sl.geometry=sg;sl.rotation.z=.09;
  for(const s of[-1,0,1]){rod(M,[s*.12,2.7,0],[s*.8-.1,.1,.4],.014,0x3a2418,0);}for(let i=0;i<7;i++){const u=.15+i*.11;rod(M,[-.12+(-.78)*u,2.7-2.6*u,.4*u],[.12+.58*u,2.7-2.6*u,.4*u],.01,0x3a2418,0);}rod(q,[-2.3,1.6,.1],[-3.2,2.15,.1],.08,0x7a4a28,O,.05,10,T.bark);LIB.lantern(q,-2.35,.3,{y:1.75,s:1.5});
  for(let i=0;i<22;i++)S(q,R(.02,.045),PK([0xe8ded0,0x7fb84a,0x4f9a5a,0xd9cbb5]),[R(-1.5,1.1),R(.02,.22),zz(0,.15)+.02],null,.006);for(let i=0;i<7;i++){const X=R(-2,.4);tube(q,[[X,1.25,zz(X,1.2)+.02],[X+R(-.05,.05),1.05,zz(X,1)+.1],[X+R(-.08,.08),R(.5,.9),zz(X,.8)+.06]],.02,0x4f9a3a,null,.009);}return g;};
// ---------- PIRATE COVE SET: dug-up treasure on the beach, wreck behind, skull cliff and a galleon out at sea
LIB.scene_pirate=P=>{const K=KIT.set({ground:'sand',hills:'green',far:'',scatter:{grass:0,flowers:0,rocks:0,bushes:0}});P.add(K);
  const sT=tx(512,512,(x,w,h)=>{x.fillStyle='#19b3c9';x.fillRect(0,0,w,h);speck(x,w,h,50,['#2cc9d6','#0f98b8','#45dbe0'],40,120,.25,.5);x.strokeStyle='rgba(255,255,255,.8)';x.lineCap='round';for(let i=0;i<80;i++){x.lineWidth=2+rnd()*3;const a=rnd()*w,b=rnd()*h,l=10+rnd()*34;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+l/2,b-6,a+l,b);x.stroke();}},[40,20]);
  const fT=tx(512,64,(x,w,h)=>{x.fillStyle='#fff';x.beginPath();x.moveTo(0,0);for(let i=0;i<=64;i++)x.lineTo(i*w/64,h*.6+Math.sin(i/64*PI*6)*h*.22+Math.sin(i/64*PI*22)*h*.1);x.lineTo(w,0);x.fill();},[9,1]);
  const flat=(w,d,mt,p)=>{const m=add(P,new THREE.PlaneGeometry(w,d),mt,p);m.rotation.x=-PI/2;m.castShadow=false;return m;};flat(400,190,new THREE.MeshToonMaterial({map:sT,gradientMap:TGR}),[0,.03,-101]);flat(60,1.6,TT(0xb98a4e,T.sand),[0,.014,-5.3]);const foam=flat(60,.7,new THREE.MeshBasicMaterial({map:fT,transparent:true,depthWrite:false}),[0,.045,-5.85]);
  // background: skull cliff, galleon, sea stacks, gulls
  const SR=LIB.skullRock(P,-.15,-11.5,{ry:.04,s:1.05});LIB.galleon(P,-5.4,-17,{s:1.2,ry:.25,y:.1});LIB.sailboat(P,-1.2,-34,{s:1.6,sail2:0xc8352a});for(const[x,z,s]of[[6,-12,2.6],[-7,-13,3],[2.0,-13,1.6],[9,-24,4]]){LIB.rock(P,x,z,{rs:s,n:5,col:0xa08c72});LIB.bush(P,x,z,{y:s*.35,bs:s*.5});}
  const gulls=G(P);for(let i=0;i<6;i++)LIB.seagull(gulls,R(-2.5,3),R(3.6,5.6),R(-6,-10),{ry:R(0,6),s:1.3});
  // midground: wreck, palms, jungle corners, flag
  LIB.wreck(P,2.75,-4.3,{ry:-.3});LIB.palm(P,-2.3,-2.7,{h:3.9,bend:1.1,ry:.2});LIB.palm(P,-3.2,-3.8,{h:4.6,bend:.6,ry:-.3});LIB.palm(P,3.6,-2.6,{h:4.2,bend:1.3,ry:PI-.2});LIB.palm(P,-4.4,-5.2,{h:3.8});
  for(const[x,z,s]of[[-2.5,-2.2,1.2],[-3.1,-1.4,1.2],[-2.2,-3.4,1],[2.75,-1.7,1.1],[3.3,-2.6,1.4],[2.5,-.8,.7],[-2.2,-.8,.7]])LIB.bush(P,x,z,{bs:s,flowers:1});for(const[x,z,s]of[[-2.1,-2.1,1],[2.4,-2.0,1],[-1.7,-4.6,1.3],[-3.1,-5,1.4],[3.4,-5.2,1.3],[.1,-5.3,.6]])LIB.rock(P,x,z,{rs:s,n:4,col:0xb09a7c});
  LIB.flag(P,-2.15,-3.2,LIB.jollyFlag,1.0);LIB.cannon(P,-1.35,-1.25,{ry:-.75,s:.95});LIB.anchor(P,-1.15,-3.0,{ry:.2,s:1.15});LIB.cannon(P,-.82,.85,{ry:.35,s:.42,balls:false});
  // barrels, crates, parrot, second treasure
  LIB.barrel(P,1.15,-.95,{mark:1,ry:-.2});LIB.barrel(P,1.75,-1.2,{});LIB.barrel(P,1.4,-1.5,{});LIB.barrel(P,1.45,-1.25,{y:.66,s:.9,mark:1});LIB.barrel(P,1.4,-.1,{lie:1,ry:-.5,s:.6});LIB.barrel(P,-1.95,-1.9,{});LIB.barrel(P,-1.55,-2.1,{open:1,fill:GOLD});LIB.gold(P,-1.55,-2.1,{y:.58,r:.2,h:.12,n:26});const PR=LIB.parrot(P,-.02,-.7,{y:.76,s:.95,col:0x2fae4a});LIB.crate(P,2.2,-.7,{ry:.4});LIB.lantern(P,2.2,-.7,{y:.43,s:1.3});LIB.bottle(P,1.1,-.9,{y:.67});LIB.crate(P,.75,-2.3,{ry:.5});LIB.barrel(P,.3,-2.6,{});LIB.bucket(P,.85,-1.8,{spade:false,col:0x7a5230});LIB.crate(P,-.75,-2.5,{ry:-.3});LIB.barrel(P,-1.05,-2.8,{s:.9});
  // the dig: heap of sand behind the treasure, chest, gold everywhere
  for(const[x,z,r]of[[-.15,-.95,.5],[.35,-1.05,.45],[-.6,-.9,.35],[.75,-.95,.32]])S(P,r,0xe0b468,[x,0,z],T.sand,.012,[1.3,.5,.8]);LIB.chest(P,.05,-.55,{ry:.0,s:.8});LIB.gold(P,.05,-.02,{r:.42,h:.1,n:70});LIB.gold(P,.75,-.6,{r:.35,h:.16,n:50});LIB.gold(P,-.72,-.55,{r:.3,h:.12,n:40});LIB.chest(P,-2.0,-.25,{s:.6,ry:.8,col:0x7a3a2a});
  for(let i=0;i<50;i++){const x=R(-2.4,2.4),z=R(-4,1.6);if(Math.abs(x)<.8&&z>-.3&&z<.6)continue;PK([LIB.shell,LIB.shell,LIB.conch,LIB.starfish])(P,x,z,{});}for(const[x,z,n]of[[-1.75,-.4,1],[1.75,.05,1],[-2.9,-.6,2],[2.8,-.3,2],[-1.2,-3.6,1],[.4,-3.2,1],[2.1,-2.6,1]])LIB.dune(P,x,z,{n,s:1});LIB.rubble(P,0,-1.2,70,2.6,.5,[0xd9c7a6,0xb8a88a,0xf3efe4,0xc79a5c]);
  LIB.crab(P,-.95,.45,{ry:.5,s:1.3});LIB.crab(P,1.05,.3,{ry:-.5,s:1.2});LIB.crab(P,.5,-2.0,{});
  // foreground frame, low: coins, shells, map with a red X, cannonballs, flowers and grass at the edges
  LIB.gold(P,-.55,1.3,{r:.26,h:.07,n:34,s:.8});LIB.gold(P,.62,1.25,{r:.3,h:.09,n:44,s:.8});const mp=D(P,.3,.22,tx(256,192,(x,w,h)=>{x.fillStyle='#ecd49a';x.fillRect(0,0,w,h);speck(x,w,h,40,['#c99f5a','#f7e7bb'],6,26,.2,.4);x.fillStyle='#8fb86a';x.strokeStyle='#4a2e16';x.lineWidth=5;x.beginPath();x.moveTo(40,120);x.bezierCurveTo(20,40,110,20,150,40);x.bezierCurveTo(230,40,230,140,170,160);x.bezierCurveTo(120,180,60,170,40,120);x.fill();x.stroke();x.setLineDash([10,8]);x.beginPath();x.moveTo(60,120);x.bezierCurveTo(90,60,130,130,178,92);x.stroke();x.setLineDash([]);x.strokeStyle='#d8241b';x.lineWidth=11;x.beginPath();x.moveTo(166,78);x.lineTo(196,108);x.moveTo(196,78);x.lineTo(166,108);x.stroke();x.strokeStyle='#4a2e16';x.lineWidth=8;x.strokeRect(3,3,w-6,h-6);}),[.06,.045,1.0]);mp.rotation.set(-PI/2+.22,0,.12);
  for(const[x,z]of[[-.98,1.0],[-.86,1.1],[-.9,.92]])S(P,.07,0x2c2f38,[x,.07,z],T.metal,.01);LIB.conch(P,.95,1.0,{ss:1.4});LIB.starfish(P,-.28,1.5,{ss:.8});LIB.starfish(P,-.3,.75,{ss:1.1,col:0xe83a6a});LIB.conch(P,.42,.8,{ss:1.1});LIB.crab(P,.38,1.15,{s:.8,ry:-.4});LIB.shell(P,-.15,.65,{});LIB.gold(P,-.2,1.2,{r:.16,h:.03,n:14,s:.8});LIB.bone(P,-.42,1.1,{s:.5,ry:.6});LIB.shell(P,.2,.75,{ss:1.2,col:0xf7b6a8});LIB.starfish(P,1.0,.75,{ss:1.2,col:0xe83a6a});LIB.shell(P,.3,1.55,{ss:.8});LIB.bottle(P,-.72,.8,{s:.9,col:0x3f8a34});LIB.rubble(P,0,1.3,50,.9,.3,[0xd9c7a6,0xf3efe4,0xc79a5c,0xb8a88a]);for(const q of[-1,1]){LIB.tufts(P,q*1.05,1.1,.4,.8,12,.5);LIB.poppies(P,q*1.1,.95,.3,.6,6,.55);}for(let i=0;i<46;i++)coin(P,[R(-1.1,1.1),.012,R(.1,1.7)],[R(-.2,.2),R(0,3),R(-.2,.2)]);
  let cs=[];K.traverse(q=>{if(q.isSprite&&q.material.map.image.width===1024)cs.push(q);});[[-4,13,11],[5,16,13],[1,20,12],[-9,18,10],[9,11,9]].forEach(([x,y,k],i)=>{const c=cs[i%4].clone();c.position.set(x,y*.85,-24);c.scale.set(k,k*.5,1);P.add(c);});
  return{cam:[.1,.72,2.95,0,1.12,-.2],fov:58,update:t=>{K.update(t);LIB.wave(t);sT.offset.set(t*.01,t*.005);SR.flow.offset.y=t*.8;foam.position.z=-5.85+.12*Math.sin(t*1.2);PR.head.rotation.y=.5*Math.sin(t*1.3);PR.body.rotation.z=.06*Math.sin(t*3);gulls.children.forEach((g,i)=>{g.children.slice(-2).forEach((w,j)=>w.rotation.x=(j?1:-1)*(.4+.5*Math.sin(t*6+i)));});}};};
// ---------- CAKE FESTIVAL (Dec 8): bread and pastries, flour sack, stand mixer, milk churn, dough table, bread rack, pastry stall, brick oven, giant cake
const crustT=tx(128,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f2bd62');g.addColorStop(.45,'#d98a35');g.addColorStop(1,'#a85c20');x.fillStyle=g;x.fillRect(0,0,w,h);speck(x,w,h,50,['#fff1cf','#f7cf85','#b5691f'],1,7,.2,.5);}),CREAM=0xfff2dc,ICE=[0xff86b5,0x7fd6c9,0xfff2dc,0x6b3a20,0xc79cf0,0xffd24a];
const ring=(n,r,f)=>{for(let i=0;i<n;i++){const a=i/n*2*PI;f(Math.cos(a)*r,Math.sin(a)*r,a,i);}};
// kind: 'loaf' | 'baguette' | 'croissant' | 'pretzel' | 'donut' | 'cupcake' (~.2-.5 wide, lying on the ground)
LIB.bread=(P,x,z,o={})=>{const g=N(P,x,z,o),k=o.kind||PK(['loaf','baguette','croissant','pretzel','donut','cupcake']),q=.008;
  if(k==='loaf'){S(g,.15,0xffffff,[0,.085,0],crustT,q,[1,.68,.85]);for(const s of[-.06,0,.06])tube(g,[[s-.03,.165,-.06],[s,.188-Math.abs(s)*.1,0],[s+.03,.165,.06]],.015,CREAM,null,.003);}
  else if(k==='baguette'){S(g,.07,0xffffff,[0,.06,0],crustT,.007,[3.9,.85,1]);for(let i=-2;i<3;i++){const u=i*.085;rod(g,[u-.03,.118-u*u*.35,-.028],[u+.03,.118-u*u*.35,.028],.011,CREAM,.004);}}
  else if(k==='croissant')for(let i=-3;i<4;i++){const a=i*.36,r=.075-Math.abs(i)*.014,m=S(g,r,i%2?0xe8a24a:0xd48432,[Math.sin(a)*.14,r*.85,.1-Math.cos(a)*.14],T.grain,.007,[.75,1,1.15]);m.rotation.y=-a;}
  else if(k==='pretzel'){tube(g,[[-.02,.04,.09],[-.12,.035,.03],[-.14,.035,-.07],[-.06,.035,-.1],[.03,.05,0],[.07,.04,.1],[.0,.06,.06],[-.07,.04,.1],[-.03,.05,0],[.06,.035,-.1],[.14,.035,-.07],[.12,.035,.03],[.02,.04,.09]],.026,0xa85a22,null,.007).geometry;for(let i=0;i<10;i++)B(g,.012,.012,.012,0xffffff,[PK([-.13,.13])+R(-.01,.01),.066,R(-.08,.04)],null,0);}
  else if(k==='donut'){const c=o.col||PK(ICE);TO(g,.09,.05,0xe0a052,[0,.05,0],q).rotation.x=PI/2;const i=TO(g,.09,.052,c,[0,.062,0],0);i.rotation.x=PI/2;i.scale.z=.85;for(let j=0;j<12;j++){const a=rnd()*7,m=B(g,.026,.009,.009,PK([0xffffff,0xff3b5c,0x2f9fe8,0xffe04a,0x5ccf5c]),[Math.cos(a)*(.09+R(-.02,.02)),.109,Math.sin(a)*(.09+R(-.02,.02))],null,0);m.rotation.y=a*2;}}
  else{const c=o.col||PK(ICE);C(g,.08,.055,.1,PK([0xff5d73,0x2f9fe8,0xffd24a,0x8a5a2b]),[0,.05,0],T.grain,q,14);[[.09,.115],[.07,.165],[.045,.21]].forEach(([r,y])=>S(g,r,c,[0,y,0],null,q,[1,.5,1]));S(g,.03,0xe8162c,[0,.25,0],null,.006);}return g;};
// tall paper flour sack, rolled top with flour heaped inside, wheat drawn on the front; ~.6 tall
const wheatT=tx(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#b5752a';x.fillStyle='#e0a03a';x.lineWidth=5;for(const a of[-.45,0,.45]){x.save();x.translate(64,118);x.rotate(a);x.beginPath();x.moveTo(0,0);x.lineTo(0,-92);x.stroke();for(let i=0;i<5;i++)for(const s of[-1,1]){x.save();x.translate(s*8,-48-i*12);x.rotate(s*.5);x.beginPath();x.ellipse(0,0,6,11,0,0,7);x.fill();x.lineWidth=2;x.stroke();x.restore();}x.restore();}});
LIB.flourSack=(P,x,z,o={})=>{const g=N(P,x,z,o);LA(g,[[0,0],[.2,0],[.25,.08],[.245,.3],[.21,.44],[.22,.5]],0xead3a0,[0,0,0],T.fabric,.014);TO(g,.215,.03,0xd9bd84,[0,.5,0],.008).rotation.x=PI/2;S(g,.2,0xffffff,[0,.48,0],null,0,[1,.5,1]);card(g,.3,.3,wheatT,[0,.25,.262]);for(let i=0;i<5;i++)S(g,R(.02,.05),0xffffff,[R(-.25,.25),.01,R(.22,.34)],null,0,[1.4,.4,1]);return g;};
// retro stand mixer with a steel bowl of batter, whisk and dial; ~.6 tall, head to +x
LIB.mixer=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xe8394a;B(g,.6,.06,.3,c,[.05,.03,0],null,.012);S(g,.12,c,[-.17,.18,0],null,.012,[.8,1.6,.9]);const h=S(g,.15,c,[.06,.44,0],null,.014,[1.9,.8,.85]);TO(g,.118,.014,0xe6eaf0,[.06,.44,0],.004).rotation.y=PI/2;C(g,.055,.055,.03,0xe6eaf0,[.345,.44,0],T.metal,.008).rotation.z=PI/2;S(g,.035,0xffd24a,[-.12,.45,.12],null,.008);
  LA(g,[[0,.06],[.09,.06],[.09,.08],[.15,.14],[.175,.26],[.185,.265]],0xdfe5ec,[.17,0,0],T.metal,.01);C(g,.165,.16,.02,0xffe6b0,[.17,.25,0],null,0);ring(5,.1,(a,b)=>S(g,.04,0xffeec4,[.17+a,.262,b],null,0,[1,.5,1]));rod(g,[.17,.4,0],[.17,.28,0],.018,0xe6eaf0,.006);for(let i=0;i<3;i++){const w=TO(g,.055,.006,0xb8c0c9,[.17,.28,0],.003);w.rotation.y=i*PI/3;w.scale.y=1.2;}for(let i=0;i<4;i++)S(g,.013,0xffeec4,[.17+R(-.19,.19),R(.1,.22),.16],null,.004);return g;};
// dented steel milk churn with lid and handles, milk dripping; ~.75 tall
LIB.churn=(P,x,z,o={})=>{const g=N(P,x,z,o),c=0xc3ccd6;LA(g,[[0,0],[.21,0],[.22,.03],[.21,.05],[.21,.42],[.2,.47],[.12,.56],[.12,.64],[.15,.67]],c,[0,0,0],T.metal,.013,24);for(const y of[.08,.38])TO(g,.212,.012,0x99a3af,[0,y,0],.004).rotation.x=PI/2;C(g,.14,.15,.05,c,[0,.69,0],T.metal,.01);TO(g,.05,.012,0x99a3af,[0,.73,0],.005,PI);for(const s of[-1,1]){const t=TO(g,.07,.015,0x99a3af,[s*.17,.54,0],.006);t.scale.x=.8;}for(const[a,l]of[[-.4,.2],[0,.12],[.35,.26]])rod(g,[Math.sin(a)*.16,.6,Math.cos(a)*.13],[Math.sin(a)*.215,.6-l,Math.cos(a)*.215],.018,0xffffff,0);return g;};
// floury worktable: dough with a rolling pin, mixing bowl, whisk, eggs, butter, jars and a tray of pastries; 1.3 wide, top at .8
LIB.doughTable=(P,x,z,o={})=>{const g=N(P,x,z,o),w=1.3,d=.7,wd=0xb07840;B(g,w,.07,d,0xd9a565,[0,.765,0],T.plank);B(g,w-.12,.12,d-.1,wd,[0,.68,0],T.grain);for(const a of[-1,1])for(const b of[-1,1])B(g,.09,.64,.09,wd,[a*(w/2-.1),.32,b*(d/2-.09)],T.grain);B(g,w-.12,.04,d-.1,wd,[0,.18,0],T.grain);B(g,.4,.1,.02,0xc98f52,[0,.68,d/2-.04],T.grain,.006);S(g,.022,0xffd24a,[0,.68,d/2],null,.006);
  const t=G(g,[0,.8,0]);C(t,.3,.3,.006,0xffffff,[-.12,.004,.05],null,0);S(t,.2,0xfbe3b4,[-.2,.02,.05],null,.01,[1.15,.28,.9]);rod(t,[-.42,.11,.15],[.06,.11,-.02],.05,0xd99a55,.01,.05,14,T.grain);rod(t,[-.53,.11,.19],[-.42,.11,.15],.022,0xe8394a,.008);rod(t,[.06,.11,-.02],[.17,.11,-.06],.022,0xe8394a,.008);
  LA(t,[[0,0],[.08,0],[.16,.12],[.18,.14],[.17,.145]],0x7fc6e8,[.42,0,-.12],null,.01);S(t,.14,0xffeec4,[.42,.12,-.12],null,0,[1,.4,1]);rod(t,[.44,.12,-.1],[.6,.36,-.16],.016,0x8a5a2b,.006);for(let i=0;i<4;i++)S(t,.04,PK([0xfff4e2,0xe8b88a]),[.2+i*.085,.045,.2+(i%2)*.06],null,.007,[.9,1.15,.9]);B(t,.16,.07,.1,0xffe27a,[-.5,.035,-.2],null,.008);for(let i=0;i<3;i++)LIB.jar(t,-.2+i*.15,-.26,{});LIB.bread(g,-.35,.05,{y:.2,kind:'loaf',s:1.2});LIB.bread(g,0,.08,{y:.2,kind:'loaf',s:1.2,ry:1});LIB.flourSack(g,.38,0,{y:.2,s:.75});return g;};
// wooden baker's rack: 4 slanted shelves packed with loaves, pastries and upright baguettes; ~1.1 wide, 2.0 tall, faces +z
LIB.breadRack=(P,x,z,o={})=>{const g=N(P,x,z,o),w=1.1,c=0x9a6636;B(g,w,1.95,.04,0x7a4c26,[0,.98,-.22],T.plank);for(const s of[-1,1])B(g,.07,2,.5,c,[s*w/2,1,0],T.grain);B(g,w+.2,.1,.58,c,[0,2.02,0],T.grain);B(g,w,.3,.05,c,[0,.15,.22],T.grain);
  ['loaf','donut','croissant','cupcake'].forEach((k,i)=>{const y=.35+i*.42,sh=G(g,[0,y,0]);sh.rotation.x=.2;B(sh,w-.05,.04,.46,0xc48e50,[0,0,0],T.grain,.01);B(sh,w-.05,.09,.03,c,[0,.04,.23],T.grain,.008);const n=k==='loaf'?3:4;for(let r=0;r<2;r++)for(let j=0;j<n;j++)LIB.bread(sh,(j-(n-1)/2)*(w-.16)/n,-.1+r*.2,{y:.02,kind:k,ry:R(-.3,.3),s:k==='loaf'?1:1.05});});
  for(let i=0;i<5;i++){const b=LIB.bread(g,-.4+i*.2,.06,{y:2.3,kind:'baguette'});b.rotation.set(0,R(-.4,.4),PI/2+R(-.15,.15));}LIB.basket(g,0,0,.9).position.y=2.06;return g;};
// market stall: striped scalloped awning on turned posts, planked counter, tiered cake stands and trays of pastries; ~2 wide, 2.5 tall, faces +z
LIB.pastryStall=(P,x,z,o={})=>{const g=N(P,x,z,o),w=2,a=o.col||'#ff6f9f',aw=tx(256,128,(c,W2,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#fff8ec':a;c.fillRect(i*32,0,32,h-20);c.beginPath();c.arc(i*32+16,h-20,16,0,PI);c.fill();}c.strokeStyle='rgba(60,20,30,.35)';c.lineWidth=3;c.beginPath();c.moveTo(0,h-34);c.lineTo(W2,h-34);c.stroke();});
  for(const s of[-1,1])for(const q of[-.4,.45]){rod(g,[s*.95,0,q],[s*.95,2.2,q],.04,0xfff2dc,O);S(g,.06,0xffd24a,[s*.95,1.0,q],null,.01);}const A=G(g,[0,2.12,.12]);const top=add(A,new THREE.PlaneGeometry(w+.3,1.25),new THREE.MeshToonMaterial({map:aw,gradientMap:TGR,side:2,alphaTest:.5}),[0,.2,0]);top.rotation.x=-.95;S(g,.09,0xffd24a,[0,2.55,-.4],null,.012);rod(g,[-1.1,2.5,-.4],[1.1,2.5,-.4],.04,0xfff2dc);
  B(g,w,.9,.6,0x8fd9cf,[0,.45,.1],T.plank);B(g,w+.14,.07,.76,0xd9a565,[0,.93,.1],T.grain);for(let i=0;i<8;i++)add(g,new THREE.CircleGeometry(.125,16,PI,PI),TT(0xfff8ec,null,{side:2}),[-.875+i*.25,.9,.49]);
  for(const[X,n]of[[-.65,3],[.62,3]])for(let k=0;k<n;k++){const r=.32-k*.09,y=.98+k*.24;C(g,.02,.02,.24,0xffd24a,[X,y+.1,.1],null,.005);C(g,r,r,.025,0xfff8ec,[X,y,.1],null,.008,24);ring(7-k*2,r-.08,(u,v)=>LIB.bread(g,X+u,.1+v,{y:y+.012,s:.75,kind:k%2?'donut':'cupcake'}));}for(let i=0;i<5;i++)LIB.bread(g,-.2+(i%3)*.17,.05+(i>2?.22:0),{y:.97,kind:PK(['croissant','pretzel'])});return g;};
// domed brick bread oven: fire in an arched mouth, log store, steaming loaves on the ledge, long peel, tall chimney (g.smoke = puffs); ~2 wide, 3.6 tall, faces +z
const brickA=T.brick.clone();brickA.wrapS=brickA.wrapT=THREE.RepeatWrapping;brickA.repeat.set(2.5,1.2);brickA.needsUpdate=true;
LIB.breadOven=(P,x,z,o={})=>{const g=N(P,x,z,o),br=0xd9784e;B(g,2,.8,1.6,0xd8cbb4,[0,.4,0],T.rock);B(g,2.14,.09,1.8,0xefe3cc,[0,.83,.05],T.rock);const arch=(r,h)=>{const s=new THREE.Shape();s.moveTo(-r,0);s.lineTo(-r,h);s.absarc(0,h,r,PI,0,true);s.lineTo(r,0);s.lineTo(-r,0);return s;};
  S(g,.95,br,[0,.85,-.08],brickA,.02,[1,1.05,.85]);const f=arch(.72,.25);f.holes.push(arch(.44,.18));const eg=k=>{const q=new THREE.ExtrudeGeometry(f,{depth:.26,bevelEnabled:true,bevelThickness:.015+k,bevelSize:.015+k,bevelSegments:1});return q;};const m=add(g,eg(0),TT(0xc9623c,T.brick),[0,.87,.6]);m.add(new THREE.Mesh(eg(.016),OUTM));
  for(let i=0;i<11;i++){const a=i/10*PI,b=B(g,.13,.2,.08,i%2?0xf0c9a0:0xe8a878,[Math.cos(a)*.57,1.12+Math.sin(a)*.57,.86],T.rock,.012);b.rotation.z=a-PI/2;}add(g,new THREE.ShapeGeometry(arch(.46,.18)),TT(0x2a0f0a),[0,.87,.75]);for(const[X,h,c,Z]of[[-.2,.36,0xff5a1a,.78],[.18,.4,0xff6a1a,.78],[0,.52,0xff8a1e,.79],[-.08,.3,0xffc928,.82],[.1,.26,0xffe27a,.83]]){const q=add(g,new THREE.ConeGeometry(h*.3,h,9),E(c,1),[X,.9+h/2,Z]);q.scale.z=.2;}for(const r of[-.3,.35])rod(g,[-.28,.93,.86+r*.1],[.28,.93,.86-r*.1],.05,0x5a3018,.01);glow(g,0xff8a2a,1.5,[0,1.1,1.0],false).material.opacity=.55;
  add(g,new THREE.ShapeGeometry(arch(.5,.18)),TT(0x2c1a12),[0,.02,.815]);for(let i=0;i<9;i++){const l=C(g,.1,.1,.2,0xffffff,[-.34+(i%4)*.22+(i>3?.1:0),.12+(i>3?.18:0)+(i>6?.18:0)-(i>6?0:0),.84],T.rock,.012,12);l.material=[TT(0x6b4022,T.bark),TT(0xffffff,LIB.ringTex),TT(0xffffff,LIB.ringTex)];l.rotation.x=PI/2;if(i>6)l.position.x=-.1+(i-7)*.22;}
  B(g,.62,1.7,.56,br,[0,2.5,-.35],T.brick);B(g,.78,.14,.72,0xefe3cc,[0,3.38,-.35],T.rock);for(const s of[-1,1])C(g,.1,.12,.28,0xb5552e,[s*.16,3.56,-.35],null,.014);g.smoke=[];for(let i=0;i<6;i++)g.smoke.push(S(g,.2+i*.07,0xf6f3ee,[i*.1,3.8+i*.42,-.35],null,.02));
  for(const[X,k]of[[-.8,'loaf'],[.8,'loaf'],[.55,'croissant']])LIB.bread(g,X,.78,{y:.875,kind:k,s:1.2});rod(g,[1.05,.05,.95],[.86,2.2,.65],.028,0xb5793f);const pl=B(g,.34,.42,.03,0xc98f52,[.845,2.38,.62],T.grain);pl.rotation.x=-.15;return g;};
LIB.ringTex=tx(64,64,(x)=>{x.fillStyle='#e8c690';x.fillRect(0,0,64,64);x.strokeStyle='#a86f38';x.lineWidth=3;for(const r of[7,15,23])x.beginPath(),x.arc(32,32,r,0,7),x.stroke();});
// giant festival cake: 5 tiers of icing with drips, piped pearls, strawberries, candles and a star on top; ~2.6 wide, 4.1 tall
LIB.bigCake=(P,x,z,o={})=>{const g=N(P,x,z,o);C(g,1.5,1.55,.12,0xfff8ec,[0,.06,0],null,.02,40);TO(g,1.5,.05,0xffd24a,[0,.12,0],.012).rotation.x=PI/2;let y=.12;
  [[1.25,.82,0xff9cc2,0xfff6ea],[1.0,.74,0xfff2dc,0x6b3620],[.76,.66,0x86dccf,0xfff6ea],[.54,.56,0xffd86a,0xff7fae],[.34,.44,0xff9cc2,0x6b3620]].forEach(([r,h,c,d],k)=>{const t=tx(256,64,(q,w,hh)=>{q.fillStyle='#fff';q.fillRect(0,0,w,hh);q.fillStyle=['rgba(255,255,255,0)','#ff9cc2','#fff','#ffb03a','#fff'][k];if(k%2)for(let i=0;i<16;i++){q.beginPath();q.ellipse(i*16+8,30+(i%2)*18,2.6,4.5,0,0,7);q.fill();}else{q.fillStyle='rgba(230,60,120,.22)';for(let i=0;i<16;i++)q.fillRect(i*16,0,7,hh);}});
    C(g,r,r,h,c,[0,y+h/2,0],t,.022,40);C(g,r+.03,r+.03,.07,d,[0,y+h-.01,0],null,.014,40);const n=Math.round(r*20);ring(n,r+.015,(a,b,_,i)=>{const l=h*R(.12,.45);rod(g,[a,y+h,b],[a,y+h-l,b],.055,d,.012,.055,8);S(g,.062,d,[a,y+h-l,b],null,.012);});ring(n,r+.06,(a,b)=>S(g,.085,k%2?0xffffff:0xfff2dc,[a,y+.05,b],null,.012));
    ring(Math.max(4,Math.round(r*9)),r-.11,(a,b,_,i)=>{const Y=y+h+.04;if(i%2){S(g,.1,0xe8162c,[a,Y+.09,b],null,.014,[.95,1.15,.95]);ring(4,.05,(u,v)=>S(g,.035,0x4fae3a,[a+u,Y+.2,b+v],null,0,[1.3,.5,1]));}else S(g,.1,0xfffaf0,[a,Y+.03,b],null,.012,[1,.9,1]);});y+=h;});
  ring(5,.2,(a,b)=>{C(g,.025,.025,.3,0x7fd6ff,[a,y+.18,b],LIB.T.grain,.008);S(g,.04,E(0xffb030,1.2),[a,y+.38,b],null,0,[.7,1.4,.7]);});const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.14:.3,a=i*PI/5+PI/2;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r);}s.closePath();const e=k=>new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:true,bevelSize:.03+k,bevelThickness:.03+k,bevelSegments:2}).translate(0,0,-.04);rod(g,[0,y,0],[0,y+.4,0],.03,0xffffff,.01);const st=add(g,e(0),TT(0xffd024,null,{emissive:0xa06a00,emissiveIntensity:.4}),[0,y+.65,0]);st.add(new THREE.Mesh(e(.025),OUTM));g.star=st;return g;};
// ---------- CAKE FESTIVAL SET: bakers on the village green, oven and stall either side, a giant cake behind
LIB.scene_bakery=P=>{const K=KIT.set({ground:'grass',scatter:{rocks:0,grass:0,flowers:0,bushes:0},blades:'cobble',hills:'green',far:'tree.round',pieces:[['house',-4.6,-13,{wall:0xf6d9a8,roof:0xb5553a,shutter:0x43a047,h:3}],['house',4.4,-13.5,{wall:0xf2b8a0,roof:0x5b6f86,shutter:0xfff4dc}],['house',-.4,-16,{wall:0xcfe3d4,roof:0x8a4a3a,h:3.2}],['windmill',-8.5,-20,{s:1.2}]]});P.add(K);
  const pv=new THREE.PlaneGeometry(4.2,6.6),pT=tx(256,256,(x,w,h)=>{x.fillStyle='#a98f74';x.fillRect(0,0,w,h);for(let r=0;r<6;r++)for(let q=-1;q<5;q++){x.fillStyle=PK(['#e6cfae','#d9bd98','#f0dcc0','#cfae8a','#e0b896']);x.beginPath();x.roundRect(q*60+(r%2)*30+3,r*43+3,52,36,10);x.fill();}speck(x,w,h,120,['#fff6e6','#9a7a5a'],1,3,.3,.5);},[4,6.5]);const fl=add(P,pv,TT(0xffffff,pT),[0,.02,.3]);fl.rotation.x=-PI/2;
  // background
  const CK=LIB.bigCake(P,.02,-6.6,{s:1.28});for(const[x,z]of[[-3.6,-8],[3.7,-8.5],[-5.5,-10],[5.6,-10]])LIB.tree(P,x,z,{});for(let i=0;i<9;i++)LIB.bush(P,-4.4+i*1.1,-7.9-R(0,1),{bs:R(.8,1.3),flowers:1});
  // midground: oven, stall, racks, bunting
  const OV=LIB.breadOven(P,-1.75,-3.1,{ry:.28});LIB.pastryStall(P,1.75,-3.2,{ry:-.25,s:1.1});LIB.doughTable(P,-1.45,-1.05,{ry:.35,s:.9});LIB.mixer(P,-1.72,-1.1,{y:.72,s:.75,ry:-.3});LIB.breadRack(P,1.5,-1.35,{ry:-.4,s:.92});LIB.lampPost(P,-2.6,-2.2,{});LIB.lampPost(P,2.75,-2.4,{});
  for(const[a,b]of[[[-3,3.3,-3.6],[0,3.9,-4.6]],[[0,3.9,-4.6],[3.2,3.2,-3.6]],[[-2.6,2.75,-1.9],[2.75,2.85,-2]]])LIB.bunting(P,a,b,{sag:.35});LIB.stringLights(P,[-2.6,3.1,-2.4],[2.75,3.1,-2.5],{sag:.4});
  for(const[x,z,s]of[[-.2,-1.7,1],[.2,-1.95,1.1],[-.55,-2.1,1],[.85,-1.75,.9],[-2.1,-1.8,1],[-.95,-1.75,.85]])LIB.flourSack(P,x,z,{s,ry:R(-.3,.3)});LIB.flourSack(P,-.12,-1.85,{y:.5,s:.85});LIB.churn(P,.55,-1.65,{});LIB.churn(P,-1.05,-.45,{s:.75});LIB.churn(P,.82,-2.3,{});LIB.crate(P,0,-1.05,{ry:.2,s:.9});LIB.mixer(P,-.03,-1.05,{y:.38,s:.8,col:0x35b5b0,ry:-.3});LIB.crate(P,1.1,-.75,{ry:.3,s:.8});for(let i=0;i<5;i++)LIB.bread(P,1.1+R(-.12,.12),-.75+R(-.12,.12),{y:.33,kind:'loaf',s:.75,ry:R(0,3)});LIB.barrel(P,-2.3,-.9,{});LIB.barrel(P,2.2,-.9,{s:.9});for(const[x,z]of[[-1.95,-.35],[1.9,-.35],[-2.4,-2.6],[2.6,-1.7],[-.6,-3.6],[.6,-3.7],[-.2,-4],[.2,-4.1],[1.1,-4.4],[-1.1,-4.4]])LIB.bush(P,x,z,{bs:R(.5,.8),flowers:1});
  LIB.chicken(P,-.1,-.45,{ry:.5,s:.7});LIB.chicken(P,1.05,.0,{ry:-.7,s:.8});LIB.chicken(P,-2.0,.0,{ry:.9});LIB.pumpkin(P,1.5,-.35,{});
  // foreground: spilled flour, pastries, eggs, rolling pin, flowers at the edges
  for(const[x,z,r]of[[-.45,1.05,.2],[.35,.75,.14],[.75,1.25,.12],[-.05,1.35,.1]]){S(P,r,0xffffff,[x,0,z],T.grime,.008,[1.5,.25,1]);}LIB.flourSack(P,-.86,.82,{s:.5,ry:.4});LIB.mixer(P,.9,.85,{s:.48,ry:-2.6+PI,col:0xffc928});
  [['donut',-.25,1.2,0xff86b5],['croissant',.15,1.05],['cupcake',.55,1.05,0xff86b5],['loaf',-.6,1.3],['pretzel',.02,.75],['donut',.38,1.4,0x7fd6c9],['cupcake',-.82,1.15,0x7fd6c9],['baguette',.72,.62],['croissant',-.1,1.55],['donut',.1,.4,0xc79cf0],['cupcake',.76,1.38,0xfff2dc],['loaf',.98,.35]].forEach(([kind,x,z,col])=>LIB.bread(P,x,z,{kind,col,s:z>1.2?.8:1,ry:R(-.5,.5)}));
  rod(P,[-.16,.06,.93],[.16,.06,.85],.045,0xd99a55,.009,.045,14,T.grain);rod(P,[-.25,.06,.955],[-.16,.06,.93],.02,0xe8394a,.007);rod(P,[.16,.06,.85],[.25,.06,.825],.02,0xe8394a,.007);for(let i=0;i<9;i++)S(P,.04,PK([0xfff4e2,0xe8b88a]),[R(-.8,.8),.04,R(.5,1.4)],null,.006,[.9,1.1,.9]);for(let i=0;i<26;i++)LIB.bread(P,R(-2,2),R(-3.2,-.5),{s:.9});LIB.rubble(P,0,.7,50,1.2,.22,[0xffffff,0xf2bd62,0xfff1cf,0xd98a35]);
  for(const q of[-1,1]){LIB.poppies(P,q*.82,1.0,.3,.5,8,.5);LIB.tufts(P,q*.85,1.05,.3,.5,6,.4);LIB.poppies(P,q*1.05,-.35,.4,.5,7,.7);}for(const q of[-1,1]){LIB.tufts(P,q*1.15,1.1,.5,.9,14,.5);LIB.poppies(P,q*1.12,.95,.35,.9,9,.6);LIB.tufts(P,q*2.2,-.6,.7,2,16,.8);LIB.poppies(P,q*2.1,-.5,.8,2,16,.8);}
  let cs=[];K.traverse(q=>{if(q.isSprite&&q.material.map.image.width===1024)cs.push(q);});[[-5,13,12],[3,16,12],[-2,22.5,13],[7,24,12],[9,10,9]].forEach(([x,y,k],i)=>{const c=cs[i%4].clone();c.position.set(x,y*.85,-26);c.scale.set(k,k*.5,1);P.add(c);});
  LIB.poppies(P,0,-.75,.9,.3,10,.6);LIB.tufts(P,0,-.7,.9,.3,8,.4);return{cam:[.1,.72,2.95,0,1.12,-.2],fov:58,update:t=>{K.update(t);LIB.wave(t);CK.star.rotation.y=Math.sin(t)*.5;OV.smoke.forEach((s,i)=>{const u=(i/6+t*.12)%1;s.position.set(u*.7+.08*Math.sin(t+i),3.75+u*2.6,-.35);s.scale.setScalar((.35+u*.8)*(1-k(u,.75,1)));});}};};
// ---------- ROCKET LAUNCH (Dec 9): retro rocket, launch gantry, launch pad, control console, fuel sphere, radar dish, toolbox, windsock
const hazT=tx(256,32,(x,w,h)=>{x.fillStyle='#ffc61a';x.fillRect(0,0,w,h);x.fillStyle='#23252b';for(let i=-2;i<18;i++){x.beginPath();x.moveTo(i*16,h);x.lineTo(i*16+8,h);x.lineTo(i*16+8+h,0);x.lineTo(i*16+h,0);x.closePath();x.fill();}speck(x,w,h,40,['#fff6d0','#6b5a2a'],1,3,.2,.5);});
const rocketT=tx(256,512,(x,w,h)=>{x.fillStyle='#f6f2ea';x.fillRect(0,0,w,h);for(const y0 of[70,400])for(let q=0;q<8;q++)for(let r=0;r<2;r++)if((q+r)%2){x.fillStyle='#d8322a';x.fillRect(q*32,y0+r*30,32,30);}
  x.fillStyle='#2f6fbf';x.fillRect(0,250,w,14);x.strokeStyle='rgba(60,60,75,.4)';x.lineWidth=2;for(let y=20;y<h;y+=56){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();x.fillStyle='rgba(60,60,75,.45)';for(let q=6;q<w;q+=14){x.beginPath();x.arc(q,y+6,1.8,0,7);x.fill();}}
  for(let q=0;q<w;q+=64){x.beginPath();x.moveTo(q,0);x.lineTo(q,h);x.stroke();}speck(x,w,h,160,['#c9c2b4','#ffffff'],1,3,.2,.5);});paintOver(rocketT,.5,{cracks:0,stains:3});
const radarT=tx(128,128,(x,w,h)=>{x.fillStyle='#0b2a1a';x.fillRect(0,0,w,h);x.strokeStyle='#3cff8a';x.globalAlpha=.6;x.lineWidth=2;for(const r of[14,28,42,56]){x.beginPath();x.arc(64,64,r,0,7);x.stroke();}x.beginPath();x.moveTo(64,4);x.lineTo(64,124);x.moveTo(4,64);x.lineTo(124,64);x.stroke();x.globalAlpha=1;
  const g=x.createLinearGradient(64,64,120,20);g.addColorStop(0,'rgba(120,255,170,.9)');g.addColorStop(1,'rgba(120,255,170,0)');x.fillStyle=g;x.beginPath();x.moveTo(64,64);x.arc(64,64,60,-1.2,-.6);x.fill();x.fillStyle='#d6ffe4';for(const[a,b]of[[90,40],[40,86],[78,96]]){x.beginPath();x.arc(a,b,3.5,0,7);x.fill();}});
const scopeT=tx(128,96,(x,w,h)=>{x.fillStyle='#08201f';x.fillRect(0,0,w,h);x.strokeStyle='rgba(80,255,220,.25)';x.lineWidth=1;for(let i=0;i<w;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();}for(let i=0;i<h;i+=16){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke();}
  x.strokeStyle='#5cffe0';x.lineWidth=3;x.beginPath();for(let i=0;i<=w;i+=2)x.lineTo(i,h/2+Math.sin(i*.12)*22*Math.sin(i*.02+1));x.stroke();});
// tall retro rocket: checkered roll bands, red nose, 4 swept fins, porthole, nozzle; o.fire adds a flame (g.flame); ~4.6 tall, stands on its fins
LIB.rocket=(P,x,z,o={})=>{const g=N(P,x,z,o),q=G(g,[0,.5,0]),red=o.col||0xd8322a;LA(q,[[0,0],[.3,0],[.44,.12],[.46,.4],[.46,2.6],[0,2.6]],0xffffff,[0,0,0],rocketT,.02,28);LA(q,[[0,2.58],[.47,2.58],[.43,3.1],[.3,3.55],[.13,3.9],[0,3.98]],red,[0,0,0],T.metal,.02,28);
  for(const y of[.4,1.5,2.6])TO(q,.465,.025,0x8a9099,[0,y,0],.008).rotation.x=PI/2;rod(q,[0,3.95,0],[0,4.3,0],.018,0x8a9099,.008);S(q,.04,E(0xff3b30,1),[0,4.32,0],null,.008);
  const pt=G(q,[0,2.05,.43]);C(pt,.17,.17,.06,0xd9b54a,[0,0,0],T.metal,.012,24).rotation.x=PI/2;add(pt,new THREE.CircleGeometry(.12,24),TT(0x9ecbff,T.glass),[0,0,.035]);for(let i=0;i<8;i++){const a=i*PI/4;S(pt,.014,0x8a6a2a,[Math.cos(a)*.145,Math.sin(a)*.145,.035],null,0);}
  for(const[y,a]of[[1.1,.6],[1.1,-.6]]){const h=G(q,[Math.sin(a)*.455,y,Math.cos(a)*.455]);h.rotation.y=a;B(h,.22,.3,.02,0xe6e2d8,[0,0,0],T.metal,.008);for(const s of[-1,1])S(h,.012,0x5a5f66,[s*.08,.11,.012],null,0);}
  const fs=new THREE.Shape();fs.moveTo(0,1.25);fs.quadraticCurveTo(.25,1.0,.55,.25);fs.lineTo(.66,-.5);fs.lineTo(.46,-.5);fs.quadraticCurveTo(.3,-.05,0,0);fs.closePath();const fg=k=>new THREE.ExtrudeGeometry(fs,{depth:.05,bevelEnabled:true,bevelThickness:.012+k,bevelSize:.012+k,bevelSegments:1}).translate(0,0,-.025);
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4,f=G(q,[0,0,0]);f.rotation.y=a;const m=add(f,fg(0),TT(red,T.metal),[.4,0,0]);m.add(new THREE.Mesh(fg(.014),OUTM));B(f,.04,.04,.12,0x5a5f66,[1.02,-.48,0],null,.008);}
  LA(q,[[.14,.02],[.2,-.06],[.3,-.36],[.33,-.42],[.31,-.42],[.18,-.08],[.12,0]],0x4a4f57,[0,0,0],T.metal,.012,20);g.flame=G(q,[0,-.42,0]);g.flame.visible=!!o.fire;
  for(const[r,h,c,ei]of[[.3,1.4,0xff5a1a,1],[.22,1.1,0xffb028,1.2],[.12,.8,0xfff2b0,1.4]]){const f=add(g.flame,new THREE.ConeGeometry(r,h,14),E(c,ei),[0,-h/2,0]);f.rotation.x=PI;f.castShadow=false;}glow(g.flame,0xff9a3a,2.4,[0,-.6,0],false).material.opacity=.6;return g;};
// lattice launch gantry: 4 red posts with X-bracing, grated decks, ladder, swing arm (+x, o.arm long) at o.armY, blinking beacon (g.beacon); ~.9 square, 5.6 tall
LIB.gantry=(P,x,z,o={})=>{const g=N(P,x,z,o),H=o.h||5.6,w=.45,c=o.col||0xe0552a,n=Math.round(H/.7);for(const a of[-w,w])for(const b of[-w,w]){rod(g,[a,0,b],[a,H,b],.045,c,O,.045,8,T.metal);B(g,.2,.06,.2,0x8a9099,[a,.03,b],T.metal,.01);}
  for(let i=0;i<n;i++){const y0=i*H/n,y1=(i+1)*H/n;for(const[a0,b0,a1,b1]of[[-w,w,w,w],[-w,-w,w,-w],[-w,-w,-w,w],[w,-w,w,w]]){rod(g,[a0,y0,b0],[a1,y1,b1],.016,c,.008,.016,6);rod(g,[a1,y0,b1],[a0,y1,b0],.016,c,.008,.016,6);}rod(g,[-w,y1,w],[w,y1,w],.022,c,.008,.022,6);rod(g,[-w,y1,-w],[w,y1,-w],.022,c,.008,.022,6);}
  for(let i=1;i<=Math.floor(H/1.4);i++){const y=i*1.4;B(g,1.1,.05,1.1,0x8a9099,[0,y,0],LIB.T.metal,.01);for(const s of[-1,1])rod(g,[s*.55,y,.55],[s*.55,y+.45,.55],.012,0xffc61a,.006);rod(g,[-.55,y+.45,.55],[.55,y+.45,.55],.012,0xffc61a,.006);}
  for(const s of[-1,1])rod(g,[s*.16,0,w+.06],[s*.16,H,w+.06],.012,0xb8c0c9,.006);for(let y=.2;y<H;y+=.25)rod(g,[-.16,y,w+.06],[.16,y,w+.06],.01,0xb8c0c9,.004);
  const L=o.arm||1.2,ay=o.armY||H*.72,A=G(g,[w,ay,0]);B(A,L,.1,.35,c,[L/2,0,0],T.metal,.01);B(A,L,.03,.4,0x8a9099,[L/2,.065,0],T.metal,.008);for(const s of[-1,1]){rod(A,[0,.08,s*.18],[L,.08,s*.18],.01,0xffc61a,.005);rod(A,[0,.45,s*.18],[L,.45,s*.18],.012,0xffc61a,.005);for(let k2=0;k2<=4;k2++)rod(A,[k2*L/4,.08,s*.18],[k2*L/4,.45,s*.18],.01,0xffc61a,.005);}rod(A,[0,1.1,0],[L*.8,.1,0],.02,c,.008);
  tube(g,[[-w,H*.95,-w],[-w-.2,H*.7,-w-.1],[-w-.12,H*.3,-w-.2],[-w-.3,.02,-w-.3]],.035,0x2a2c33,null,.008);B(g,1.2,.12,1.2,0x9aa4ae,[0,H+.06,0],LIB.T.metal,.012);C(g,.03,.03,.5,0x8a9099,[.3,H+.35,.3],null,.008,6);g.beacon=S(g,.08,E(0xff3b30,1.2),[0,H+.22,0],null,.01);g.bglow=glow(g,0xff4030,.9,[0,H+.22,0],false);return g;};
// concrete launch pad: 8-sided plinth, hazard band, flame trench, hold-down clamps, pipes and steps; ~3.4 wide, top at .3
LIB.launchPad=(P,x,z,o={})=>{const g=N(P,x,z,o);C(g,1.6,1.75,.3,0xd6d0c4,[0,.15,0],LIB.T.slab,O,8);C(g,1.615,1.615,.07,0xffffff,[0,.26,0],hazT,0,8,true);B(g,.7,.02,1.6,0x2a2522,[0,.305,0],null,0);for(let i=0;i<4;i++){const a=i*PI/2+PI/4,cx=Math.cos(a)*.62,cz=Math.sin(a)*.62;B(g,.2,.16,.2,0x5a5f66,[cx,.38,cz],LIB.T.metal,.01);rod(g,[cx,.46,cz],[cx*.82,.62,cz*.82],.03,0xffc61a,.008);}
  for(let i=0;i<3;i++)B(g,.5,.1,.14,0xc9c2b4,[0,.05+i*.1,1.75+.28-i*.14],LIB.T.slab,.01);for(const s of[-1,1]){rod(g,[s*1.2,.1,-1.1],[s*2.6,.1,-1.9],.07,0xb8c0c9,O,.07,10);C(g,.11,.11,.06,0xd8322a,[s*1.9,.18,-1.5],null,.01,10);}
  for(let i=0;i<10;i++){const a=rnd()*7,r=R(.6,1.4);LIB.ao(g,R(.2,.5),R(.2,.4),[Math.cos(a)*r,.302,Math.sin(a)*r],{rx:-PI/2,soft:.6});}return g;};
// mission control console: desk with a slanted panel of dials, glowing buttons, switches and a big red button; two monitors (radar + scope); ~1.6 wide, faces +z
LIB.console=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.6,c=o.col||0x8fa3a8;B(g,w,.72,.62,c,[0,.36,0],LIB.T.metal);B(g,w+.06,.05,.7,0x4a4f57,[0,.745,.02],LIB.T.grime);for(let i=0;i<3;i++)B(g,w/3-.08,.5,.02,new THREE.Color(c).multiplyScalar(.9).getHex(),[-w/3+i*w/3,.36,.315],LIB.T.metal,.006);
  const pn=G(g,[0,.98,-.12]);pn.rotation.x=-.7;B(pn,w,.5,.12,c,[0,0,0],LIB.T.metal);B(pn,w-.08,.44,.01,0x2a2f36,[0,0,.065],null,0);for(let i=0;i<4;i++){const d=add(pn,new THREE.CircleGeometry(.075,20),TT(0xffffff,LIB.T.clock),[-w/2+.22+i*.17,.1,.072]);TO(pn,.075,.012,0xb8c0c9,[-w/2+.22+i*.17,.1,.072],.004);}
  for(let i=0;i<10;i++)S(pn,.022,E(PK([0xff3b30,0x34c759,0xffcc00,0x4fd1ff]),1.1),[.02+(i%5)*.09,.13-Math.floor(i/5)*.08,.075],null,.005);for(let i=0;i<6;i++){B(pn,.03,.03,.02,0xd9dde3,[-w/2+.2+i*.09,-.12,.075],null,.004);rod(pn,[-w/2+.2+i*.09,-.12,.08],[-w/2+.2+i*.09,-.1+(i%2?.03:-.01),.13],.007,0xd9dde3,.003);}
  B(pn,.16,.16,.02,0xffffff,[w/2-.18,-.1,.075],hazT,.004);C(pn,.05,.055,.04,0xe8162c,[w/2-.18,-.1,.1],null,.006).rotation.x=PI/2;const lid=B(pn,.12,.12,.006,TT(0xdff2ff,null,{transparent:true,opacity:.45}),[w/2-.18,-.02,.14],null,.004);lid.rotation.x=-.9;
  for(const[X,t]of[[-w/4-.05,radarT],[w/4+.05,scopeT]]){const m=G(g,[X,.77,-.18]);B(m,.5,.42,.38,0xd9d2c0,[0,.21,0],LIB.T.grime);B(m,.42,.32,.02,0x23252b,[0,.22,.19],null,.008);D(m,.36,.27,t,[0,.22,.201],0,0);for(let i=0;i<3;i++)S(m,.016,0x3a3d44,[.14,.03+i*.035,.2],null,0);}
  rod(g,[w/2+.03,.5,.1],[w/2+.08,.95,.2],.018,0xb8c0c9,.006);S(g,.04,0xe8162c,[w/2+.08,.97,.2],null,.008);LIB.mug(g,-w/2+.12,.18,{y:.77,col:0xffffff});LIB.papers(g,.05,.22,{y:.77,n:3,s:.55});return g;};
// spherical fuel tank on legs with an equator band, ladder, gauge, valve wheel and pipes; ~1.9 wide, 2.9 tall
LIB.fuelSphere=(P,x,z,o={})=>{const g=N(P,x,z,o),r=.9,y=1.95,c=o.col||0xf2efe8;S(g,r,c,[0,y,0],LIB.T.metal,.02);TO(g,r+.01,.04,o.band||0xd8322a,[0,y,0],.01).rotation.x=PI/2;TO(g,r*.75,.02,0xb8c0c9,[0,y+r*.66,0],.006).rotation.x=PI/2;
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4,cx=Math.cos(a),cz=Math.sin(a);rod(g,[cx*.62,y-.3,cz*.62],[cx*.75,0,cz*.75],.05,0x8a9099,O,.05,8,LIB.T.metal);B(g,.2,.05,.2,0x8a9099,[cx*.75,.025,cz*.75],null,.008);const b=(i+1)*PI/2+PI/4;rod(g,[cx*.7,.5,cz*.7],[Math.cos(b)*.7,.9,Math.sin(b)*.7],.02,0x8a9099,.006);}
  for(const s of[-1,1])rod(g,[s*.12,0,r*.9],[s*.12,y+.5,r*.62],.014,0xb8c0c9,.005);for(let k2=0;k2<9;k2++){const u=k2/9;rod(g,[-.12,u*(y+.5),r*.9-u*.28],[.12,u*(y+.5),r*.9-u*.28],.01,0xb8c0c9,.004);}
  const gp=G(g,[.55,y-.2,.68]);gp.lookAt(gp.position.x*3,gp.position.y,gp.position.z*3);add(gp,new THREE.CircleGeometry(.1,20),TT(0xffffff,LIB.T.clock),[0,0,.02]);TO(gp,.1,.015,0x3a3d44,[0,0,.02],.004);
  rod(g,[-.3,y-r+.05,.2],[-.3,.25,.6],.06,0xb8c0c9,O,.06,10,LIB.T.metal);rod(g,[-.3,.25,.6],[-.3,.25,1.4],.06,0xb8c0c9,O,.06,10,LIB.T.metal);const vw=TO(g,.12,.018,0xd8322a,[-.3,.42,1.0],.006);for(let i=0;i<3;i++){const sp=B(vw,.22,.02,.02,0xd8322a,[0,0,0],null,.004);sp.rotation.z=i*PI/3;}rod(g,[-.3,.25,1.0],[-.3,.42,1.0],.02,0x5a5f66,.005);return g;};
// tracking radar dish on a pedestal: parabolic dish with ribs, feed horn on 3 struts; g.dish turns (y) in update; ~1.8 tall
LIB.radarDish=(P,x,z,o={})=>{const g=N(P,x,z,o),s=o.ds||1;C(g,.22,.3,.5,0x8a9099,[0,.25,0],LIB.T.metal);C(g,.14,.18,.6,0xd9dde3,[0,.8,0],LIB.T.metal);const d=G(g,[0,1.15,0]);g.dish=d;for(const sx of[-1,1])B(d,.05,.35,.1,0x8a9099,[sx*.2,.08,0],LIB.T.metal,.008);
  const t=G(d,[0,.25,0]);t.rotation.x=o.tilt??-.9;const pts=[[0,0],[.25*s,.02*s],[.5*s,.08*s],[.75*s,.19*s],[.95*s,.3*s],[1*s,.33*s]];LA(t,pts,TT(0xf6f3ee,null,{side:2}),[0,0,0],null,.014,28);for(let i=0;i<8;i++){const a=i*PI/4;rod(t,[0,.02,0],[Math.cos(a)*.98*s,.33*s,Math.sin(a)*.98*s],.012,0xb8c0c9,0);}
  for(let i=0;i<3;i++){const a=i*2*PI/3;rod(t,[Math.cos(a)*.9*s,.3*s,Math.sin(a)*.9*s],[0,.8*s,0],.014,0x8a9099,.005);}C(t,.06*s,.04*s,.18*s,0xffc61a,[0,.85*s,0],null,.008);C(t,.12,.12,.06,0x5a5f66,[0,.0,0],null,.008);return g;};
// open red toolbox: hinged lid, cantilever tray, wrenches, screwdrivers and a hammer; ~.55 wide
LIB.toolbox=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0xd8322a;B(g,.55,.24,.28,c,[0,.12,0],LIB.T.metal,.01);B(g,.56,.025,.29,new THREE.Color(c).multiplyScalar(.8).getHex(),[0,.2,0],null,.006);for(const s of[-1,1])B(g,.04,.03,.03,0xb8c0c9,[s*.2,.12,.145],null,.004);
  const L=G(g,[0,.24,-.14]);L.rotation.x=-1.9;B(L,.55,.08,.28,c,[0,.04,.14],LIB.T.metal,.01);const T2=G(g,[0,.3,.03]);T2.rotation.x=.25;B(T2,.5,.05,.2,0xb8c0c9,[0,0,0],LIB.T.metal,.006);
  for(let i=0;i<4;i++){const X=-.18+i*.11;rod(g,[X,.2,-.05],[X+.02,.42,-.02],.012,0xc9ced6,.004);TO(g,.025,.008,0xc9ced6,[X+.02,.44,-.02],.004);}for(let i=0;i<3;i++){const X=.05+i*.06;rod(g,[X,.24,.08],[X-.03,.42,.12],.016,PK([0xffc61a,0x2f6fbf,0xd8322a]),.005);rod(g,[X-.03,.42,.12],[X-.04,.5,.13],.005,0xc9ced6,.003);}
  rod(g,[-.3,.02,.25],[.1,.02,.3],.018,0x8a5a2b,.005,.018,8,LIB.T.grain);B(g,.06,.05,.16,0x5a5f66,[.12,.03,.3],LIB.T.metal,.006).rotation.y=-.12;rod(g,[.35,.01,.2],[.5,.01,.1],.01,0xc9ced6,.004);TO(g,.025,.008,0xc9ced6,[.52,.01,.09],.004).rotation.x=PI/2;return g;};
// striped windsock on a pole: g.sock swings in update; ~2.6 tall
LIB.windsock=(P,x,z,o={})=>{const g=N(P,x,z,o);C(g,.035,.05,2.5,0xd9dde3,[0,1.25,0],LIB.T.metal);C(g,.14,.18,.1,0x8a9099,[0,.05,0],null,.01);S(g,.05,E(0xff3b30,1),[0,2.53,0],null,.008);const k=G(g,[0,2.35,0]);g.sock=k;TO(k,.17,.015,0xd9dde3,[.04,0,0],.005).rotation.y=PI/2;
  const sg=new THREE.CylinderGeometry(.07,.17,1.1,18,6,true);sg.translate(0,-.55,0);const m=add(k,sg,TT(0xffffff,STR('#ff6a1a','#fff6e6',5,1),{side:2}),[.04,0,0]);m.rotation.z=PI/2;m.add(new THREE.Mesh(new THREE.CylinderGeometry(.085,.185,1.1,18,1,true).translate(0,-.55,0),OUTM));rod(k,[0,0,0],[.06,0,0],.012,0xd9dde3,.004);return g;};
// ---------- LAUNCH SET: concrete apron with a console, toolboxes and tanks around the actors; rocket on its pad + gantry behind, fuel spheres, radar dish, palms
LIB.scene_launch=P=>{const K=KIT.set({ground:'grass',blades:'cobble',hills:'green',far:'tree.palm',scatter:{rocks:0,grass:0,flowers:0,bushes:0},pieces:[['barn',-8.5,-17,{wall:0xd9dde3,roof:0x8a9099}],['silo',8,-16],['house',5,-19,{wall:0xf2efe8,roof:0x5b6f86}]]});P.add(K);
  const apT=tx(256,256,(x,w,h)=>{x.fillStyle='#cfc9bd';x.fillRect(0,0,w,h);for(let r=0;r<2;r++)for(let q=0;q<2;q++){const v=.9+rnd()*.1;x.fillStyle=`rgb(${214*v|0},${208*v|0},${196*v|0})`;x.fillRect(q*128+2,r*128+2,124,124);}speck(x,w,h,400,['#a8a296','#f2eee6','#8a8478'],1,3,.2,.5);x.fillStyle='rgba(60,50,40,.12)';for(let i=0;i<5;i++){x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(10,30),R(6,16),rnd()*3,0,7);x.fill();}},[3,3]);
  const ap=add(P,new THREE.PlaneGeometry(5.6,5.2),TT(0xffffff,apT),[0,.018,-.8]);ap.rotation.x=-PI/2;ap.castShadow=false;for(const X of[-2.1,2.1]){const st=add(P,new THREE.PlaneGeometry(.18,5.2),TT(0xffffff,hazT),[X,.021,-.8]);st.rotation.set(-PI/2,0,PI/2);st.castShadow=false;}const ln=add(P,new THREE.PlaneGeometry(.1,4),TT(0xffc61a),[0,.022,-1.4]);ln.rotation.x=-PI/2;ln.castShadow=false;
  // background: rocket on its pad with the gantry, fuel spheres, radar, palms
  LIB.launchPad(P,.9,-8,{s:1.1});const RK=LIB.rocket(P,.9,-8,{y:.33,s:1.15,ry:.3});const GT=LIB.gantry(P,2.55,-8.2,{ry:PI,arm:1.05,armY:3.7,s:1.1});const FS1=LIB.fuelSphere(P,-3.4,-9.2,{});LIB.fuelSphere(P,-5.6,-10.4,{band:0x2f6fbf});const RD=LIB.radarDish(P,-1.9,-6.6,{ry:.4});const RD2=LIB.radarDish(P,4.6,-9.5,{ds:1.3});
  for(const[x,z,s]of[[-6.5,-8,1.2],[6.2,-7.5,1.1],[-8,-11,1.4],[7.8,-11,1.3],[3.6,-12,1]])LIB.palm(P,x,z,{s});for(let i=0;i<12;i++)LIB.bush(P,-6+i*1.1,-10.5-R(0,1.2),{bs:R(.8,1.3)});LIB.railFence(P,-6,-5.6,-2.6,-5.2);LIB.railFence(P,3.2,-5.4,6.5,-5.8);
  // midground: consoles, gas bottles, crates, windsock, cones, lamps, cables
  LIB.console(P,-1.75,-2.35,{ry:.45});LIB.console(P,-2.9,-3.4,{ry:.6,w:1.2,col:0xa8b8a0});LIB.officeChair(P,-1.45,-1.75,{ry:PI+.45});for(let i=0;i<4;i++)LIB.gasTank(P,1.6+i*.24,-2.9-(i%2)*.15,{col:PK([0x2f8f5a,0x2f6fbf,0xd8322a])});LIB.crate(P,2.35,-2.3,{ry:.3});LIB.crate(P,2.35,-2.3,{y:.42,ry:-.1,s:.8});LIB.crate(P,2.9,-2.7,{ry:-.2});
  const WS=LIB.windsock(P,2.75,-3.6,{});LIB.lampPost(P,-2.75,-1.6,{});LIB.lampPost(P,3.0,-1.7,{});LIB.radarDish(P,1.85,-4.4,{ds:.55,ry:-.6});LIB.barrel(P,1.2,-3.6,{col:0x2f6fbf});LIB.barrel(P,1.5,-3.9,{col:0xd8322a,s:.9});LIB.machine(P,-.9,-4.2,{w:.8,h:1.4});LIB.machine(P,-.1,-4.4,{w:.7,h:1.2,col:0xd9d2c0});
  for(const[x,z]of[[-1.05,-2.95],[-.8,-3.2],[.95,-3.25],[1.2,-3.45],[-.2,-5.6],[.3,-5.7]])LIB.cone(P,x,z,{});for(const[a,b]of[[[-1.5,-2.2],[.3,-3.5]],[[1.6,-2.8],[.6,-4.3]],[[-2.7,-3.2],[-1.2,-4.0]],[[-.4,-1.6],[1.4,-2.2]]])LIB.cable(P,a,b,{});
  LIB.toolbox(P,1.25,-1.95,{ry:-.5});LIB.toolbox(P,-.55,-2.2,{ry:.3,col:0x2f6fbf});LIB.cardboard(P,-2.2,-1.5,{ry:.4});LIB.cardboard(P,-2.25,-1.5,{y:.36,ry:.1,s:.8,flap:1});LIB.stringLights(P,[-2.75,3.2,-1.6],[3.0,3.2,-1.7],{sag:.5});LIB.bunting(P,[-2.75,2.9,-1.6],[-.1,3.5,-4.4],{sag:.3});LIB.bunting(P,[-.1,3.5,-4.4],[3.0,2.9,-1.7],{sag:.3});
  for(const[x,z]of[[-3.3,-1.0],[3.3,-1.2],[-3.6,-2.4],[3.7,-2.6],[-.6,-5.2],[.8,-5.4],[-2.4,-5],[2.6,-5.1]])LIB.bush(P,x,z,{bs:R(.6,.9),flowers:1});
  // foreground: toolbox, wrenches, bolts, clipboard papers, cone, grass and poppies at the edges
  LIB.toolbox(P,-.82,.75,{ry:.5,s:.85});for(const s2 of[-1,1]){const bg=G(P,[s2*1.3,0,.15]);bg.rotation.y=s2*-.5;B(bg,.9,.14,.04,0xffffff,[0,.62,0],hazT,.01);B(bg,.9,.1,.04,0xffffff,[0,.36,0],hazT,.01);for(const e of[-.38,.38]){rod(bg,[e,0,.15],[e,.7,0],.02,0xd9dde3,.006);rod(bg,[e,0,-.15],[e,.7,0],.02,0xd9dde3,.006);}S(bg,.05,E(0xffa020,1.2),[.38,.74,0],null,.008);}const hz=TO(P,.16,.035,0xffc61a,[.55,.035,.45],.008);hz.rotation.x=PI/2;TO(P,.1,.035,0xffc61a,[.55,.07,.45],.008).rotation.x=PI/2;rod(P,[.7,.03,.45],[1.1,.03,.2],.03,0xffc61a,.008);const lt=LIB.gasTank(P,-.6,.95,{col:0xd8322a,s:.4,ry:.5});lt.rotation.z=PI/2;lt.position.y=.045;LIB.cone(P,.92,.62,{s:.8});LIB.cone(P,1.05,.25,{s:.9,ry:.5});LIB.gasTank(P,-1.15,-.1,{col:0x2f8f5a,s:.8});LIB.papers(P,.4,.95,{n:3,s:.7,ry:.4});LIB.mug(P,.62,1.05,{col:0xd8322a});
  for(let i=0;i<9;i++){const X=R(-.7,.7),Z=R(.5,1.4);rod(P,[X,.02,Z],[X+R(-.15,.15),.02,Z+.14],.012,0xc9ced6,.004);TO(P,.028,.009,0xc9ced6,[X,.02,Z],.004).rotation.x=PI/2;}LIB.rubble(P,0,.4,90,1.6,.3,[0x8a9099,0xb8c0c9,0x5a5f66,0xffc61a,0xd8322a]);LIB.toolbox(P,.08,-1.35,{ry:-.2,col:0xffc61a});LIB.bucket(P,-.35,-1.55,{});LIB.crate(P,.5,-1.7,{s:.7,ry:.4});LIB.cardboard(P,.22,-2.0,{ry:-.3,s:.8});LIB.gasTank(P,-.15,-2.1,{col:0x2f6fbf,s:.85});const oil=new THREE.MeshBasicMaterial({color:0x2a2420,transparent:true,opacity:.35,depthWrite:false});for(const[x,z,r]of[[-.3,.6,.25],[.7,-.6,.35],[-.9,-1.1,.3],[.2,1.3,.18],[1.3,-1.4,.22]]){const m=add(P,new THREE.CircleGeometry(r,20),oil,[x,.024,z]);m.rotation.x=-PI/2;m.scale.y=.6;m.castShadow=false;}
  for(const q of[-1,1]){LIB.tufts(P,q*1.15,1.1,.5,.9,14,.5);LIB.poppies(P,q*1.12,.95,.35,.9,9,.6);LIB.tufts(P,q*2.3,-.6,.6,2,16,.8);LIB.poppies(P,q*2.2,-.5,.7,2,14,.8);LIB.tufts(P,q*1.3,-.3,.3,.6,8,.5);}LIB.poppies(P,0,-5,6,.8,30,.9);LIB.tufts(P,0,-5.1,7,1,30,1);
  let cs=[];K.traverse(q=>{if(q.isSprite&&q.material.map&&q.material.map.image.width===1024)cs.push(q);});if(cs.length)[[-5,13,12],[3,16,12],[-2,22.5,13],[7,24,12],[9,10,9]].forEach(([x,y,k2],i)=>{const c=cs[i%cs.length].clone();c.position.set(x,y*.85,-26);c.scale.set(k2,k2*.5,1);P.add(c);});
  const vap=[];for(let i=0;i<7;i++)vap.push(S(P,.25,0xf6f3ee,[0,0,0],null,.02));
  return{cam:[.1,.7,2.95,0,1.15,-.2],fov:58,rocket:RK,update:t=>{K.update(t);LIB.wave(t);const on=(t*1.5)%1<.5;GT.beacon.material=on?E(0xff3b30,1.4):TT(0x7a1a14);GT.bglow.visible=on;RD.dish.rotation.y=Math.sin(t*.4)*.8;RD2.dish.rotation.y=-.5+t*.25;WS.sock.rotation.set(0,-.5+Math.sin(t*1.3)*.25,-.15+Math.sin(t*2.1)*.06);
    vap.forEach((s,i)=>{const u=(i/7+t*.08)%1;s.position.set(.9+.5+u*1.2,.5+u*1.6,-8+.6);s.scale.setScalar((.6+u*1.6)*(1-k(u,.7,1)));});if(RK.flame.visible)RK.flame.scale.set(1+.08*Math.sin(t*40),1+.2*Math.sin(t*33),1);}};};

// ---------- ICE TRADE (Dec 9): ice blocks, frozen pond with cut channel, sea, newspaper, prison cell, double-walled ice house, sawdust, dock board
const iceT=tx(128,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#f2fcff');g.addColorStop(.5,'#bfeaf8');g.addColorStop(1,'#8fd2ee');x.fillStyle=g;x.fillRect(0,0,w,h);speck(x,w,h,30,['#ffffff','#d8f4ff'],1,4,.4,.8);x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=5;x.beginPath();x.moveTo(8,10);x.lineTo(60,10);x.moveTo(8,10);x.lineTo(8,50);x.stroke();x.strokeStyle='rgba(90,170,210,.5)';x.lineWidth=2;x.beginPath();x.moveTo(70,30);x.lineTo(96,62);x.lineTo(88,100);x.stroke();});
const ICEM=new THREE.MeshToonMaterial({color:0xc4ecff,map:iceT,gradientMap:TGR,emissive:0x3f9fd0,emissiveIntensity:.22});
// one ice block ~.42 x .3 x .32; g.blk is the mesh (scale it to melt), g.pud a meltwater puddle (scale with melt)
LIB.iceBlock=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||.42,h=o.h||.3,d=o.d||.32;const q=G(g);g.blk=q;const m=add(q,new THREE.BoxGeometry(w,h,d),ICEM,[0,h/2,0],new THREE.BoxGeometry(w+.024,h+.024,d+.024));
  const pd=add(g,new THREE.CircleGeometry(w*.9,24),TT(0x8fd2ee,null,{transparent:true,opacity:.75}),[0,.012,0]);pd.rotation.x=-PI/2;pd.castShadow=false;pd.visible=!!o.pud;g.pud=pd;
  g.melt=f=>{q.scale.set(1-f*.55,Math.max(.04,1-f*.92),1-f*.55);pd.visible=f>.02;pd.scale.setScalar(.6+f*2.2);};return g;};
// a neat stack of blocks laid like bricks (rows offset); returns the group with .blocks in build order
LIB.iceStack=(P,x,z,o={})=>{const g=N(P,x,z,o),nx=o.nx||4,ny=o.ny||3,nz=o.nz||1,w=.44,h=.31,d=.34;g.blocks=[];for(let j=0;j<ny;j++)for(let k=0;k<nz;k++)for(let i=0;i<nx-(j%2?1:0);i++){const b=LIB.iceBlock(g,(i-(nx-1)/2+(j%2?.5:0))*w,-k*d,{y:j*h,w:w-.02,h:h-.01,d:d-.02});g.blocks.push(b);}return g;};
// frozen pond: ice sheet with saw-cut grid, an open channel of dark water with floating blocks; ~w x d, top at y .03
const pondT=tx(1024,1024,(x,w,h)=>{x.fillStyle='#d7eef8';x.fillRect(0,0,w,h);speck(x,w,h,60,['#eaf8ff','#c2e2f2','#ffffff'],40,160,.25,.5);x.strokeStyle='rgba(140,190,215,.55)';x.lineWidth=3;for(let i=0;i<26;i++){let a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);for(let j=0;j<5;j++){a+=R(-60,60);b+=R(-60,60);x.lineTo(a,b);}x.stroke();}x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2;for(let i=0;i<120;i++){const a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R(20,70),b+R(-6,6));x.stroke();}});
const gridT=tx(512,512,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='rgba(60,120,160,.75)';x.lineWidth=5;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.stroke();x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke();}});
LIB.icePond=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||8,d=o.d||5;const t=pondT.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/4,d/4);
  const sh=add(g,new THREE.BoxGeometry(w,.06,d),TT(0xffffff,t),[0,0,0]);sh.castShadow=false;
  const gm=add(g,new THREE.PlaneGeometry(o.gw||2.4,o.gd||1.6),new THREE.MeshBasicMaterial({map:gridT,transparent:true,depthWrite:false}),[o.gx||-.6,.034,o.gz||-.4]);gm.rotation.x=-PI/2;gm.castShadow=false;
  const wat=add(g,new THREE.PlaneGeometry(o.cw||1.1,o.cd||d*.8),TT(0x1d5f86,null,{emissive:0x0a2a40,emissiveIntensity:.3}),[o.cx??1.4,.033,o.cz??-.2]);wat.rotation.x=-PI/2;wat.castShadow=false;g.blocks=[];
  for(let i=0;i<(o.nf??5);i++){const b=LIB.iceBlock(g,(o.cx??1.4)+R(-.25,.25),(o.cz??-.2)-1.4+i*.62,{y:-.17,ry:R(-.3,.3)});g.blocks.push(b);}
  for(let i=0;i<10;i++)S(g,R(.15,.35),0xf4f8ff,[PK([-1,1])*R(w*.42,w*.5),0,R(-d/2,d/2)],T.plaster,O,[1.6,.35,1]);return g;};
// sea surface (animated by LIB.seaT offset) and a sea plane helper
LIB.seaT=tx(512,512,(x,w,h)=>{x.fillStyle='#1fa8c4';x.fillRect(0,0,w,h);speck(x,w,h,50,['#36c0d4','#138fb0','#4fd2de'],40,120,.25,.5);x.strokeStyle='rgba(255,255,255,.75)';x.lineCap='round';for(let i=0;i<80;i++){x.lineWidth=2+rnd()*3;const a=rnd()*w,b=rnd()*h,l=10+rnd()*34;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+l/2,b-6,a+l,b);x.stroke();}},[40,20]);
LIB.seaTcold=tx(512,512,(x,w,h)=>{x.fillStyle='#2b6f96';x.fillRect(0,0,w,h);speck(x,w,h,50,['#3a86ad','#1f5a80','#5aa2c4'],40,120,.25,.5);x.strokeStyle='rgba(235,245,255,.6)';x.lineCap='round';for(let i=0;i<70;i++){x.lineWidth=2+rnd()*3;const a=rnd()*w,b=rnd()*h,l=10+rnd()*30;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+l/2,b-5,a+l,b);x.stroke();}},[40,20]);
LIB.sea=(P,w,d,p,t=LIB.seaT)=>{const m=add(P,new THREE.PlaneGeometry(w,d),new THREE.MeshToonMaterial({map:t,gradientMap:TGR}),p);m.rotation.x=-PI/2;m.castShadow=false;return m;};
// newspaper page standing in the world (or held up): masthead, date, headline + body; w wide
LIB.newspaper=(P,x,y,z,o={})=>{const g=G(P,[x,y,z]);g.rotation.set(o.rx||0,o.ry||0,o.rz||0);const w=o.w||1,h=w*1.3;const nt=tx(768,1000,(q,W2,H2)=>{q.fillStyle='#f3ecd8';q.fillRect(0,0,W2,H2);speck(q,W2,H2,40,['#e6dcc0','#fbf6e8'],20,80,.3,.5);q.fillStyle='#1a1612';q.textAlign='center';
  q.font='92px Anton';q.fillText(o.mast||'BOSTON GAZETTE',W2/2,110);q.fillRect(30,132,W2-60,6);q.font='30px Anton';q.fillText(o.date||'BOSTON, FEBRUARY 1806',W2/2,172);q.fillRect(30,190,W2-60,3);
  q.font='120px Anton';q.fillStyle='#b3261e';q.fillText(o.head||'NO JOKE.',W2/2,330);q.fillStyle='#1a1612';q.font='52px Anton';(o.lines||['A vessel has cleared','for Martinique','with a cargo of ICE.']).forEach((l,i)=>q.fillText(l,W2/2,420+i*66));
  q.fillStyle='rgba(30,25,20,.45)';for(let c=0;c<3;c++)for(let r=0;r<12;r++)q.fillRect(40+c*240,640+r*26,200-(r%4)*18,9);q.strokeStyle='#1a1612';q.lineWidth=3;q.strokeRect(14,14,W2-28,H2-28);});
  const m=add(g,new THREE.PlaneGeometry(w,h),TT(0xffffff,nt,{side:THREE.DoubleSide}),[0,0,0]);m.castShadow=false;return g;};
// prison cell: stone walls, high barred window with a light shaft, plank bench, straw, bucket, chain; open toward +z. LIB.cellBars(P,z) = bars in front
LIB.cell=(P,o={})=>{const g=G(P);const st=T.brick.clone();st.repeat.set(3,2);st.needsUpdate=true;const wc=0x9a8f80;
  B(g,6,4,.3,wc,[0,2,-1.6],st,0);for(const s of[-1,1])B(g,.3,4,4,wc,[s*2.4,2,.3],st,0);const fl=T.slab.clone();fl.repeat.set(4,3);fl.needsUpdate=true;B(g,6,.1,5,0x8a8276,[0,-.05,.4],fl,0);B(g,6,.3,5,0x5a544c,[0,4.1,.4],null,0);
  const win=G(g,[.9,2.55,-1.44]);B(win,.9,.7,.05,0xfff6d8,[0,0,-.02],null,0).material=new THREE.MeshBasicMaterial({color:0xfff2c8});for(let i=-1;i<=1;i++)rod(win,[i*.25,-.36,.03],[i*.25,.36,.03],.03,0x2a2c33,.01);rod(win,[-.46,0,.03],[.46,0,.03],.025,0x2a2c33,.01);
  B(g,1.5,.12,.45,0x8a5a2b,[-1.2,.55,-1.15],T.plank);for(const s of[-1,1])B(g,.1,.5,.4,0x6b4226,[-1.2+s*.6,.27,-1.15],T.grain);for(let i=0;i<30;i++)rod(g,[R(-2,-.4),.02,R(-1.3,-.6)],[R(-2,-.4),.04,R(-1.3,-.6)],.012,PK([0xe0b85a,0xc99a40,0xf2d27a]),0);
  LIB.bucket(g,1.7,-1.1,{spade:false,col:0x6b6f76});for(let i=0;i<7;i++)TO(g,.05,.014,0x5a5e66,[-2.2,1.8-i*.09,-1.3+i*.02],.005).rotation.y=i%2?PI/2:0;
  const ray=add(g,new THREE.CylinderGeometry(.45,.9,3.4,4,1,true),new THREE.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide}),[.5,1.3,-.5]);ray.rotation.set(.62,PI/4,.3);ray.castShadow=false;g.ray=ray;return g;};
LIB.cellBars=(P,z,o={})=>{const g=G(P,[0,0,z]);for(let i=-6;i<=6;i++)rod(g,[i*.28,0,0],[i*.28,3.8,0],.035,0x2a2c33,.012);for(const y of[.15,3.6])B(g,3.8,.09,.08,0x2a2c33,[0,y,0],T.metal,.012);return g;};
// sawdust: textured heaps and a pile in a barrow; LIB.sawdustT
LIB.sawdustT=tx(256,256,(x,w,h)=>{x.fillStyle='#d9a860';x.fillRect(0,0,w,h);speck(x,w,h,900,['#b9853e','#f0c987','#a06a2a','#f7dca4'],1,4,.4,.9);},[2,2]);
LIB.sawdust=(P,x,z,o={})=>{const g=N(P,x,z,o),s=o.ss||1;for(let i=0;i<(o.n||5);i++)S(g,R(.25,.45)*s,0xffffff,[R(-.4,.4)*s,0,R(-.25,.25)*s],LIB.sawdustT,O,[1.5,R(.4,.6),1.1]);return g;};
// double-walled ice house, cut open on the front: outer planks, a thick sawdust layer, inner planks, ice stacked inside, steep roof; ~2.6 wide, 2.2 tall to the eaves
LIB.iceHouse=(P,x,z,o={})=>{const g=N(P,x,z,o),W2=o.w||2.6,D2=o.d||2,H2=o.h||2.1,t1=.12,ts=.3;const pl=T.plank.clone();pl.repeat.set(2,2);pl.needsUpdate=true;
  const wallRing=(off,th,c,map)=>{B(g,W2-2*off,H2,th,c,[0,H2/2,-D2/2+off+th/2],map,.012);for(const s of[-1,1])B(g,th,H2,D2-off,c,[s*(W2/2-off-th/2),H2/2,-off/2],map,.012);};
  wallRing(0,t1,0x9a5a34,pl);const sd=LIB.sawdustT.clone();sd.repeat.set(1,3);sd.needsUpdate=true;wallRing(t1,ts,0xffffff,sd);wallRing(t1+ts,t1,0xc4914f,pl);
  B(g,W2,.12,D2,0x7a4a24,[0,.06,0],T.plank,.012);const inn=W2-2*(2*t1+ts);g.stack=LIB.iceStack(g,0,-D2/2+2*t1+ts+.5,{nx:Math.floor(inn/.44),ny:5,nz:3});
  const rf=new THREE.Shape();rf.moveTo(-W2/2-.25,0);rf.lineTo(0,1.1);rf.lineTo(W2/2+.25,0);rf.lineTo(W2/2+.1,0);rf.lineTo(0,.9);rf.lineTo(-W2/2-.1,0);rf.closePath();
  for(const zz of[-D2/2-.1,.08]){const m=add(g,new THREE.ExtrudeGeometry(rf,{depth:.05,bevelEnabled:false}),TT(0x6b3f22,T.grain),[0,H2,zz]);m.add(new THREE.Mesh(new THREE.ExtrudeGeometry(rf,{depth:.05,bevelEnabled:false}),OUTM)).scale.setScalar(1.02);}
  for(const s of[-1,1]){const r=B(g,Math.hypot(W2/2+.25,1.1)+.05,.08,D2+.35,0x8a3a2a,[s*(W2/4+.06),H2+.56,-D2/2+.05+D2/2-.1],T.plank,.012);r.rotation.z=-s*Math.atan2(1.1,W2/2+.25);}
  return g;};
// wooden dock board on two posts with chalk lettering (lines = [[text,size,colour]])
LIB.board=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||1.3,h=o.h||.8;for(const s of[-1,1])B(g,.07,1.3+h,.07,0x6b4226,[s*(w/2-.08),(1.3+h)/2,-.02],T.grain);B(g,w+.08,h+.08,.05,0x6b4226,[0,1.2+h/2,0],T.grain);
  const bt=tx(512,Math.round(512*h/w),(q,W2,H2)=>{q.fillStyle='#2f3a34';q.fillRect(0,0,W2,H2);speck(q,W2,H2,60,['#ffffff'],10,40,.02,.05);q.textAlign='center';q.textBaseline='middle';const L=o.lines||[['180 TONS',110,'#fff']];L.forEach(([t,sz,c],i)=>{q.font=`${sz}px Anton`;q.fillStyle=c||'#fff';q.fillText(t,W2/2,H2*(i+.5)/L.length);});});
  const m=add(g,new THREE.PlaneGeometry(w,h),TT(0xffffff,bt),[0,1.2+h/2,.03]);m.castShadow=false;return g;};
// gold crown-shaped heap of coins handled by LIB.gold; a gangplank
LIB.plank=(P,a,b,o={})=>{const g=G(P),A=new THREE.Vector3(...a),Bv=new THREE.Vector3(...b),l=A.distanceTo(Bv);const m=B(g,o.w||.45,.05,l,0xa8794a,[0,0,0],T.plank,.01);m.position.copy(A).add(Bv).multiplyScalar(.5);m.lookAt(Bv);return g;};
LIB.H={B,C,S,TT,add,N,T,tx,rod,O};
// ---------- VOLCANO FIELD STATION (Dec 10): volcano with lava + smoke, seismograph, lava rocks, cooling lava field, fumarole, weather station, sample case, theodolite
const volcT=tx(256,512,(x,w,h)=>{const L=['#7a5a48','#8e6a52','#6a4a3c','#9c7a5e','#5e4438','#86624c'];let y=0;while(y<h){const t=8+rnd()*26;x.fillStyle=PK(L);x.fillRect(0,y,w,t);y+=t;}speck(x,w,h,500,['#4a3a30','#a8876a','#3a2c26','#b89a7a'],1,5,.2,.6);x.globalAlpha=1;x.strokeStyle='rgba(40,25,20,.35)';x.lineWidth=2;for(let i=0;i<20;i++){const yy=rnd()*h;x.beginPath();for(let q=0;q<=w;q+=16)x.lineTo(q,yy+Math.sin(q*.05+i)*4);x.stroke();}});
const lavaT=tx(256,256,(x,w,h)=>{x.fillStyle='#ff6a14';x.fillRect(0,0,w,h);speck(x,w,h,90,['#ffd25a','#fff09a','#ff9a2a'],6,22,.5,.9);speck(x,w,h,40,['#b8260a','#7a1a08'],4,14,.4,.8);x.globalAlpha=1;});
const lavaM=new THREE.MeshBasicMaterial({map:lavaT});
const basaltT=tx(256,256,(x,w,h)=>{x.fillStyle='#2e2a2c';x.fillRect(0,0,w,h);speck(x,w,h,400,['#3e383a','#1f1c1e','#4a4244','#5a3a30'],2,9,.3,.8);x.globalAlpha=1;});
const crackT=tx(256,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.lineCap='round';x.lineJoin='round';for(let i=0;i<16;i++){let px=rnd()*w,py=rnd()*h;x.beginPath();x.moveTo(px,py);for(let j=0;j<6;j++){px+=R(-30,30);py+=R(-30,30);x.lineTo(px,py);}x.strokeStyle='#ff4a10';x.lineWidth=7;x.stroke();x.strokeStyle='#ffd25a';x.lineWidth=2.5;x.stroke();}});
const hotM=new THREE.MeshToonMaterial({color:0xffffff,map:basaltT,gradientMap:TGR,emissive:0xffffff,emissiveMap:crackT,emissiveIntensity:1.1}),coldM=TT(0xffffff,basaltT);
// volcano: strata-banded cone with a crater lava lake, lava rivers (o.flows = angles, 0 faces +z), slope boulders, rising smoke (g.tick(t)); ~12 wide, 5.2 tall at s 1
LIB.volcano=(P,x,z,o={})=>{const g=N(P,x,z,o),pr=[[6,0],[5.2,.7],[4.1,2],[2.9,3.4],[2,4.4],[1.4,5.05],[1.2,5.2]],rAt=y=>{for(let i=1;i<pr.length;i++)if(y<=pr[i][1])return lerp(pr[i-1][0],pr[i][0],(y-pr[i-1][1])/(pr[i][1]-pr[i-1][1]));return 1.2;};
  const vt=volcT.clone();vt.wrapS=vt.wrapT=THREE.RepeatWrapping;vt.repeat.set(6,1);vt.needsUpdate=true;LA(g,[[0,0],...pr,[1.05,5.15],[.95,4.85],[0,4.8]],0xffffff,[0,0,0],vt,.05,48);
  LA(g,[[6.35,0],[5.9,.25],[5.3,.55],[4.95,.75],[0,.75]],0x5fae44,[0,0,0],T.grime,.04,48);
  const lk=add(g,new THREE.CircleGeometry(1,28),lavaM,[0,4.86,0]);lk.rotation.x=-PI/2;lk.castShadow=false;glow(g,0xff7a2a,4.5,[0,5.3,0],false).material.opacity=.7;
  for(const a0 of o.flows||[.15,-.55,.8]){const pts=[];let a=a0;for(let i=0;i<=9;i++){const y=5.05-i*.48;a+=Math.sin(i*1.7+a0*3)*.05;const r=rAt(y)+.05;pts.push([Math.sin(a)*r,y,Math.cos(a)*r]);}const tb=tube(g,pts,.17,lavaM,null,.035);tb.castShadow=false;const e=pts[pts.length-1];const fan=S(g,.5,lavaM,[e[0]*1.06,.55,e[2]*1.06],null,.03,[1.3,.25,1]);fan.castShadow=false;}
  for(let i=0;i<16;i++){const a=rnd()*2*PI,y=R(.9,4),r=rAt(y),b=R(.1,.22);add(g,new THREE.DodecahedronGeometry(b,0),TT(0x7a5a48,T.rock),[Math.sin(a)*r,y,Math.cos(a)*r],new THREE.DodecahedronGeometry(b+.04,0)).rotation.set(R(0,3),R(0,3),0);}
  const sm=[];if(o.smoke!==0)for(let i=0;i<10;i++)sm.push(S(g,.5,PK([0xf2efea,0xd9d5d0,0xbcb7b2,0xffffff]),[0,5.4,0],null,.025));
  g.tick=t=>sm.forEach((s,i)=>{const u=(i/sm.length+t*.04)%1;s.position.set(Math.sin(i*2.3)*.4+u*2.6,5.2+u*5.5,Math.cos(i*1.7)*.4);s.scale.setScalar((.5+u*1.5)*k(u,0,.12)*(1-k(u,.82,1)));});return g;};
const seisT=tx(512,128,(x,w,h)=>{x.fillStyle='#fbf8ef';x.fillRect(0,0,w,h);x.strokeStyle='rgba(80,140,200,.35)';x.lineWidth=1;for(let i=0;i<w;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();}for(let j=0;j<h;j+=16){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke();}
  x.strokeStyle='#d8322a';x.lineWidth=2.5;x.lineJoin='round';for(const yy of[34,94]){x.beginPath();for(let i=0;i<=w;i+=3){const b=Math.exp(-Math.pow((i-260)/50,2))*(yy<64?1:.6),a=(2+b*24)*Math.sin(i*1.3)*(.6+rnd()*.4);x.lineTo(i,yy+a);}x.stroke();}});
// drum seismograph on a small table: dials, lamps, switches, spinning paper drum with a red quake trace (g.drum, spin on x), stylus arm and weight, mug; ~.8 wide, 1.35 tall
LIB.seismograph=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x4f7a6a;for(const sx of[-1,1])for(const sz of[-1,1])rod(g,[sx*.34,0,sz*.2],[sx*.32,.56,sz*.18],.025,0x3a3d44,.008);B(g,.82,.05,.5,0x9a6a3c,[0,.585,0],T.grain);
  B(g,.7,.3,.42,c,[0,.76,0],T.metal);B(g,.72,.03,.44,0x2a2c33,[0,.925,0]);for(const X of[-.22,-.06]){add(g,new THREE.CircleGeometry(.06,20),TT(0xffffff,T.clock),[X,.77,.212]);TO(g,.06,.01,0xb8c0c9,[X,.77,.212],.004);}
  for(let i=0;i<3;i++){S(g,.016,E(PK([0xff3b30,0x34c759,0xffcc00]),1.1),[.12+i*.07,.84,.214],null,.004);B(g,.025,.03,.02,0xd9dde3,[.12+i*.07,.72,.215],null,.004);}
  for(const s of[-1,1])B(g,.04,.18,.08,0x8a9099,[s*.29,1.0,0],T.metal,.006);const dr=G(g,[0,1.05,0]);g.drum=dr;C(dr,.1,.1,.52,0xffffff,[0,0,0],seisT,.008,28).rotation.z=PI/2;C(dr,.025,.025,.64,0x8a9099,[0,0,0],T.metal,.005).rotation.z=PI/2;C(g,.05,.05,.03,0xd8322a,[.34,1.05,0],null,.006).rotation.z=PI/2;
  rod(g,[-.15,.94,-.16],[-.15,1.36,-.16],.014,0x3a3d44,.005);rod(g,[-.15,1.32,-.16],[.06,1.17,.03],.008,0xb8c0c9,.004);C(g,.012,.004,.05,0xd8322a,[.06,1.15,.04],null,.003);S(g,.06,0xd9b54a,[-.15,1.24,-.16],T.metal,.008);
  B(g,.3,.006,.22,0xfbf8ef,[.18,.615,.1],seisT,.003).rotation.y=-.3;LIB.mug(g,-.3,.12,{y:.61,col:0xf2c230});tube(g,[[.35,.7,-.15],[.5,.4,-.2],[.55,.02,-.1],[.9,.02,.1]],.015,0x2a2c33,null,.005);return g;};
// basalt lava rocks: o.n lumpy dark stones with glowing orange cracks (o.cold: no glow), o.rs scale
LIB.lavaRock=(P,x,z,o={})=>{const g=N(P,x,z,o),s=o.rs||1,M=o.cold?coldM:hotM;for(let i=0;i<(o.n||3);i++){const r=R(.12,.3)*s,gm=new THREE.DodecahedronGeometry(r,1),a=gm.attributes.position;for(let j=0;j<a.count;j++){const X=a.getX(j),Y=a.getY(j),Z=a.getZ(j),f=1+.14*Math.sin(X*31/s+Y*17/s)*Math.cos(Z*23/s);a.setXYZ(j,X*f,Y*f*.72,Z*f);}gm.computeVertexNormals();
    const m=add(g,gm,M,[i?R(-.3,.3)*s:0,r*.45,i?R(-.25,.25)*s:0]);m.rotation.y=R(0,6);const ol=new THREE.Mesh(gm,OUTM);ol.scale.setScalar(1.07);m.add(ol);}if(!o.cold&&o.glow!==false)glow(g,0xff6a20,.9*s,[0,.15*s,0],false).material.opacity=.45;return g;};
const JJ=[...Array(8)].map(()=>[...Array(8)].map(()=>[R(-18,18),R(-18,18)])),cor=(i,j)=>[i*64+JJ[i&7][j&7][0],j*64+JJ[i&7][j&7][1]];
const plates=(x,col,bg)=>{x.fillStyle=bg;x.fillRect(0,0,512,512);x.fillStyle=col;for(let i=-1;i<9;i++)for(let j=-1;j<9;j++){const q=[cor(i,j),cor(i+1,j),cor(i+1,j+1),cor(i,j+1)],cx=q.reduce((s,p)=>s+p[0],0)/4,cy=q.reduce((s,p)=>s+p[1],0)/4;x.beginPath();q.forEach(([a,b],n)=>{const ax=a+(cx-a)*.12,by=b+(cy-b)*.12;n?x.lineTo(ax,by):x.moveTo(ax,by);});x.closePath();x.fill();}};
const fieldT=tx(512,512,x=>{plates(x,'#35302f','#ff6a1a');speck(x,512,512,500,['#4a4244','#221e1f','#5a4a44'],2,8,.3,.7);x.globalAlpha=1;}),fieldG=tx(512,512,x=>plates(x,'#000','#ffb040'));
// cooling lava field: oval of dark crust plates with glowing seams, cold basalt rim and a few hot rocks; o.w x o.d
LIB.lavaField=(P,x,z,o={})=>{const g=N(P,x,z,o),w=o.w||6,d=o.d||2.4;const t1=fieldT.clone(),t2=fieldG.clone();for(const t of[t1,t2]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/2.5,d/2.5);t.needsUpdate=true;}
  const m=add(g,new THREE.CircleGeometry(.5,40),new THREE.MeshToonMaterial({color:0xffffff,map:t1,gradientMap:TGR,emissive:0xffffff,emissiveMap:t2,emissiveIntensity:1}),[0,.025,0]);m.rotation.x=-PI/2;m.scale.set(w,d,1);m.castShadow=false;
  const n=Math.round((w+d)*2.2);for(let i=0;i<n;i++){const a=i/n*2*PI;LIB.lavaRock(g,Math.cos(a)*w/2*R(.95,1.05),Math.sin(a)*d/2*R(.95,1.05),{cold:1,rs:R(.5,.8),n:2});}for(let i=0;i<(o.hot??5);i++){const a=rnd()*7,r=Math.sqrt(rnd())*.75;LIB.lavaRock(g,Math.cos(a)*r*w/2,Math.sin(a)*r*d/2,{rs:R(.5,.9),n:2});}
  for(let i=0;i<3;i++)glow(g,0xff7020,1.8,[R(-w/3,w/3),.15,R(-d/4,d/4)],false).material.opacity=.35;return g;};
const sulfT=tx(128,128,(x,w,h)=>{x.fillStyle='#b8a888';x.fillRect(0,0,w,h);speck(x,w,h,160,['#f2d23a','#e8c020','#fff07a','#9a8a6a','#d9c79a'],2,10,.4,.9);x.globalAlpha=1;});
// fumarole: ring of sulfur-crusted rocks round a dark vent, yellow crystals, steam puffs (g.tick(t)); o.fs scale
LIB.fumarole=(P,x,z,o={})=>{const g=N(P,x,z,o),s=o.fs||1;const st=add(g,new THREE.CircleGeometry(.7*s,24),TT(0xf2d23a,null,{transparent:true,opacity:.55,depthWrite:false}),[0,.02,0]);st.rotation.x=-PI/2;st.castShadow=false;
  for(let i=0;i<9;i++){const a=i/9*2*PI+R(-.2,.2),r=R(.26,.4)*s;S(g,R(.14,.24)*s,0xffffff,[Math.cos(a)*r,.05*s,Math.sin(a)*r],sulfT,.014,[1,.62,1]);}C(g,.15*s,.22*s,.14*s,0x3a3230,[0,.06*s,0],sulfT,.012);const h=add(g,new THREE.CircleGeometry(.11*s,18),TT(0x120e0c),[0,.132*s,0]);h.rotation.x=-PI/2;
  for(let i=0;i<12;i++){const a=rnd()*7,r=R(.2,.55)*s,c0=R(.025,.05)*s;add(g,new THREE.OctahedronGeometry(c0,0),TT(0xffe03a,null,{emissive:0x6a5a00,emissiveIntensity:.4}),[Math.cos(a)*r,R(.05,.13)*s,Math.sin(a)*r],new THREE.OctahedronGeometry(c0+.01,0)).rotation.set(R(0,3),R(0,3),0);}
  const pf=[];for(let i=0;i<7;i++)pf.push(S(g,.12*s,0xf6f3ee,[0,0,0],null,.012));const ph=o.ph||rnd()*3;
  g.tick=t=>pf.forEach((p,i)=>{const u=(i/7+t*.22+ph)%1;p.position.set((Math.sin(u*4+i)*.08+u*.35)*s,(.16+u*1.5)*s,0);p.scale.setScalar((.4+u*2.6)*k(u,0,.1)*(1-k(u,.7,1)));});return g;};
const solarT=tx(128,128,(x,w,h)=>{x.fillStyle='#1c3f8a';x.fillRect(0,0,w,h);x.strokeStyle='#9ecbff';x.lineWidth=2;for(let i=0;i<=w;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();}for(let j=0;j<=h;j+=21){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke();}x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.moveTo(0,0);x.lineTo(56,0);x.lineTo(0,56);x.fill();});
// weather station mast: tripod feet, guy wires, spinning anemometer cups (g.cups), wind vane (g.vane), solar panel, louvered screen box, logger, rain gauge (g.tick(t)); ~2.5 tall
LIB.weatherStation=(P,x,z,o={})=>{const g=N(P,x,z,o),H=o.h||2.4;C(g,.03,.035,H,0xd9dde3,[0,H/2,0],T.metal,O,10);for(let i=0;i<3;i++){const a=i*2*PI/3,c=Math.cos(a),s=Math.sin(a);rod(g,[0,.6,0],[c*.45,0,s*.45],.02,0xb8c0c9,.006);B(g,.08,.03,.08,0x8a9099,[c*.45,.015,s*.45],null,.005);const b=a+.5;rod(g,[0,H*.8,0],[Math.cos(b),.02,Math.sin(b)],.004,0x3a3d44,0);C(g,.015,.015,.16,0xffc61a,[Math.cos(b),.07,Math.sin(b)],null,.004,6);}
  const cu=G(g,[0,H+.06,0]);g.cups=cu;C(cu,.03,.03,.1,0x3a3d44,[0,0,0],null,.006);for(let i=0;i<3;i++){const a=i*2*PI/3,c=Math.cos(a),s=Math.sin(a);rod(cu,[0,.03,0],[c*.22,.03,s*.22],.008,0x8a9099,.004);const cp=S(cu,.055,0xd8322a,[c*.22,.03,s*.22],null,.008,[.6,1,1]);cp.rotation.y=-a+PI/2;}
  const vn=G(g,[0,H-.2,0]);g.vane=vn;rod(vn,[-.32,0,0],[.3,0,0],.008,0x3a3d44,.004);C(vn,0,.045,.12,0xd8322a,[.35,0,0],null,.006).rotation.z=-PI/2;B(vn,.15,.11,.012,0xd8322a,[-.3,0,0],null,.005);C(vn,.02,.02,.06,0x3a3d44,[0,0,0],null,.004);
  const sp=G(g,[0,1.45,.1]);sp.rotation.x=-.75;B(sp,.52,.38,.025,0x8a9099,[0,0,0],T.metal,.008);D(sp,.48,.34,solarT,[0,0,.014]);rod(g,[0,1.4,0],[0,1.42,.1],.012,0x8a9099,.004);
  B(g,.34,.34,.3,0xffffff,[.26,1.0,0],T.plaster,.008);B(g,.4,.03,.36,0xffffff,[.26,1.18,0],null,.006);for(let i=0;i<6;i++){const sl=B(g,.3,.012,.03,0xe6e8eb,[.26,.86+i*.05,.16],null,.003);sl.rotation.x=.5;}rod(g,[0,1.0,0],[.1,1.0,0],.015,0x8a9099,.004);
  B(g,.2,.26,.12,0x8fa3a8,[0,.42,.1],T.metal,.008);S(g,.015,E(0x34c759,1.3),[.05,.5,.165],null,.003);S(g,.015,E(0xff3b30,1.3),[.0,.5,.165],null,.003);tube(g,[[0,.3,.12],[.05,.1,.25],[.3,.02,.35]],.01,0x2a2c33,null,.004);
  rod(g,[-.45,0,.25],[-.45,.35,.25],.02,0x8a9099,.005);C(g,.07,.07,.24,0xd9dde3,[-.45,.47,.25],T.metal,.008);C(g,.09,.07,.04,0x2a2c33,[-.45,.6,.25],null,.006,18,true);
  g.tick=t=>{cu.rotation.y=t*7;vn.rotation.y=.4+Math.sin(t*.7)*.5;};return g;};
// open aluminium sample case: ridged shell, black foam, 10 vials of rock and ash with coloured caps, label in the lid, rock hammer and a basalt sample beside it; ~.62 wide
LIB.sampleCase=(P,x,z,o={})=>{const g=N(P,x,z,o),w=.62,d=.42;B(g,w,.14,d,0xc9ced6,[0,.07,0],T.metal,.01);for(const s of[-1,1])B(g,w+.01,.012,.012,0x9aa4ae,[0,.07+s*.035,d/2],null,.003);B(g,w-.04,.01,d-.04,0x23252b,[0,.141,0],null,0);
  const L=G(g,[0,.14,-d/2]);L.rotation.x=-1.95;B(L,w,.06,d,0xc9ced6,[0,.03,d/2],T.metal,.01);B(L,w-.04,.01,d-.04,0x3a3d44,[0,.065,d/2],null,0);D(L,.3,.12,T.label,[0,.072,d/2],0).rotation.x=-PI/2;for(const s of[-1,1])B(g,.06,.04,.025,0x5a5f66,[s*.2,.1,d/2+.01],null,.004);
  const gl=TT(0xdff2ff,null,{transparent:true,opacity:.5});for(let i=0;i<5;i++)for(let j=0;j<2;j++){const X=-.22+i*.11,Z=-.08+j*.15;C(g,.03,.03,.16,gl,[X,.22,Z],null,.006,12);C(g,.026,.026,.08,PK([0xd8322a,0x2a2420,0xf2c230,0x8a6a4a,0xe8743a,0x5a5f66]),[X,.18,Z],null,0,10);C(g,.034,.034,.03,PK([0x2f6fbf,0xd8322a,0xffffff,0x34c759]),[X,.31,Z],null,.005,12);}
  const hm=G(g,[-.5,0,.18]);hm.rotation.y=.5;rod(hm,[0,.02,-.2],[0,.02,.15],.018,0x8a5a2b,.005,.018,8,T.grain);B(hm,.18,.04,.05,0x5a5f66,[.03,.03,.18],T.metal,.006);LIB.lavaRock(g,.45,.12,{cold:1,rs:.35,n:1});return g;};
// survey theodolite on a wooden tripod: brass clamps, levelling screws, yellow standards, telescope with lens (g.head turns), bubble vial, plumb bob; ~1.55 tall
LIB.theodolite=(P,x,z,o={})=>{const g=N(P,x,z,o),H=1.25;for(let i=0;i<3;i++){const a=i*2*PI/3+.3,fx=Math.cos(a)*.42,fz=Math.sin(a)*.42;rod(g,[Math.cos(a)*.06,H,Math.sin(a)*.06],[fx,0,fz],.022,0xc98a4a,.007,.016,8,T.grain);rod(g,[fx*.9,.09,fz*.9],[fx*1.02,-.02,fz*1.02],.012,0x8a9099,.004);B(g,.05,.03,.05,0xd9b54a,[Math.cos(a)*.17,.85,Math.sin(a)*.17],null,.004);}
  C(g,.11,.11,.04,0xffc61a,[0,H,0],T.metal,.008);for(let i=0;i<3;i++){const a=i*2*PI/3;C(g,.022,.022,.05,0x2a2c33,[Math.cos(a)*.08,H+.045,Math.sin(a)*.08],null,.004,8);}
  const hd=G(g,[0,H+.07,0]);hd.rotation.y=o.aim??.4;g.head=hd;C(hd,.09,.1,.06,0x2a2c33,[0,.03,0],T.metal,.008);for(const s of[-1,1])B(hd,.04,.2,.1,0xffc61a,[s*.1,.16,0],T.metal,.008);B(hd,.08,.02,.02,0x7ee081,[0,.08,.08],null,.004);
  const sc=G(hd,[0,.2,0]);sc.rotation.x=-.08;C(sc,.045,.05,.34,0xf3efe4,[0,0,0],T.metal,.008).rotation.x=PI/2;C(sc,.058,.058,.05,0x2a2c33,[0,0,.17],null,.006).rotation.x=PI/2;add(sc,new THREE.CircleGeometry(.045,18),TT(0x9ecbff,T.glass),[0,0,.196]);C(sc,.022,.028,.07,0x2a2c33,[0,0,-.2],null,.005).rotation.x=PI/2;for(const s of[-1,1])C(hd,.035,.035,.03,0x2a2c33,[s*.135,.2,0],null,.004).rotation.z=PI/2;
  rod(g,[0,H-.02,0],[0,.2,0],.003,0x3a3d44,0);C(g,.025,0,.07,0xd9b54a,[0,.17,0],T.metal,.004);return g;};
// ---------- VOLCANO SET: field station on dark ash ground: seismograph, theodolite, weather mast, sample cases and tent round the actors; lava field, fumaroles and a smoking volcano behind
LIB.scene_volcano=P=>{const K=KIT.set({ground:'dirt',hills:'green',far:'tree.round',scatter:{rocks:0,grass:0,flowers:0,bushes:0},pieces:[]});P.add(K);
  const ashT=tx(256,256,(x,w,h)=>{x.fillStyle='#5a4e48';x.fillRect(0,0,w,h);speck(x,w,h,900,['#463c38','#6e625a','#3a322e','#7a6a5e','#8a5a40'],1,5,.3,.8);x.globalAlpha=1;},[6,6]);const ash=add(P,new THREE.CircleGeometry(1,40),TT(0xffffff,ashT),[0,.012,-3]);ash.rotation.x=-PI/2;ash.scale.set(9,7,1);ash.castShadow=false;
  // background: smoking volcano with lava rivers, a second dormant cone, tree line and bushes
  const V=LIB.volcano(P,1.2,-24,{s:1.9});LIB.volcano(P,-15,-32,{s:.85,flows:[],smoke:0});for(let i=0;i<16;i++){const X=-12+i*1.6+R(-.3,.3);if(Math.abs(X)>3.2)LIB.tree(P,X,-12.5-R(0,2),{ts:R(.9,1.4)});}for(let i=0;i<14;i++)LIB.bush(P,-8+i*1.2,-11.5-R(0,1),{bs:R(.9,1.4)});
  // midground: cooling lava field, fumaroles, tent, radar, crates and barrels
  LIB.lavaField(P,.2,-5.9,{w:8,d:2.6});const FU=[LIB.fumarole(P,-2.5,-4.8,{}),LIB.fumarole(P,3.1,-5.2,{fs:1.2}),LIB.fumarole(P,-.6,-9.6,{fs:1.4}),LIB.fumarole(P,4.6,-8.6,{})];
  LIB.digTent(P,-3.3,-3.6,{ry:.5,a:'#ff8a2a',b:'#f7ecd2'});LIB.radarDish(P,4.2,-4.3,{ds:.6,ry:-.5});LIB.crate(P,-2.1,-3.0,{ry:.3});LIB.crate(P,-2.1,-3.0,{y:.42,ry:-.1,s:.8});LIB.barrel(P,-1.5,-3.4,{col:0xd8322a});LIB.barrel(P,-1.2,-3.7,{col:0xffc61a,s:.9});LIB.gasTank(P,3.4,-3.0,{col:0x2f8f5a});LIB.gasTank(P,3.6,-3.2,{col:0x2f6fbf});
  for(const[x,z]of[[-3.6,-6],[3.8,-6.4],[-1.8,-6.1],[2.2,-6.3]])LIB.lavaRock(P,x,z,{cold:1,rs:1.3,n:4});for(let i=0;i<7;i++)LIB.cone(P,-3+i,-4.3+Math.sin(i)*.15,{s:.8});for(let i=0;i<6;i++)rod(P,[-3+i,.34,-4.3+Math.sin(i)*.15],[-2+i,.34,-4.3+Math.sin(i+1)*.15],.008,0xd8322a,0);
  // around the actors: seismograph, theodolite, weather mast, sample cases, toolbox, lanterns, cables, bunting
  const SG=LIB.seismograph(P,-1.05,-2.5,{ry:.3});LIB.theodolite(P,.15,-2.9,{ry:-.3,aim:-2.6});const WS=LIB.weatherStation(P,1.8,-3.4,{ry:-.4});LIB.seismograph(P,-2.4,-1.6,{ry:.7,col:0x8a5a3a});LIB.theodolite(P,1.85,-1.4,{aim:.9});LIB.sampleCase(P,-1.25,-.95,{ry:.35});LIB.toolbox(P,.95,-2.3,{ry:-.3});LIB.lantern(P,-1.5,-1.35,{s:1.3});LIB.lantern(P,1.25,-1.0,{s:1.2});
  LIB.officeChair(P,-1.45,-1.35,{ry:PI+.4});LIB.papers(P,-.9,-1.9,{n:4,ry:.3,s:.8});LIB.bucket(P,2.1,-1.9,{});LIB.cardboard(P,2.45,-1.3,{ry:-.4});LIB.cardboard(P,2.45,-1.3,{y:.36,ry:-.2,s:.8,flap:1});for(const[a,b]of[[[-1.5,-1.7],[-.3,-2.8]],[[2.4,-2.4],[1.0,-2.1]],[[-2.0,-2.4],[-3,-3.2]]])LIB.cable(P,a,b,{});
  LIB.bunting(P,[-2.9,2.6,-2.9],[0,3.1,-4.2],{sag:.3});LIB.bunting(P,[0,3.1,-4.2],[2.7,2.4,-2.6],{sag:.3});for(const[x,z]of[[-.2,-3.2],[.7,-3.6],[-.9,-4.2],[1.6,-4.4],[-.3,-2.4]])LIB.lavaRock(P,x,z,{rs:R(.6,1),n:3});
  for(const[x,z]of[[-3.3,-1.0],[3.4,-1.3],[-3.0,-2.2],[3.6,-2.0],[-3.9,-4.6],[4.3,-5.0]])LIB.bush(P,x,z,{bs:R(.6,.9),flowers:1});
  // foreground: hot rocks, a small steaming vent, a sample case, basalt rubble, poppies and grass at the edges
  const FF=LIB.fumarole(P,-1.05,.75,{fs:.45});LIB.sampleCase(P,.95,.9,{ry:-.4,s:.8});LIB.lavaRock(P,.2,1.25,{rs:.45,n:2});LIB.lavaRock(P,-.55,1.3,{rs:.35,n:2,cold:1});LIB.lavaRock(P,1.35,.25,{rs:.6,n:3});LIB.lavaRock(P,-1.4,-.1,{rs:.55,n:3,cold:1});
  LIB.rubble(P,0,.4,110,1.8,.45,[0x2e2a2c,0x4a4244,0x6e625a,0x8a5a40,0xffc61a]);for(const q of[-1,1]){LIB.tufts(P,q*1.15,1.1,.5,.9,14,.5);LIB.poppies(P,q*1.12,.95,.35,.9,9,.6);LIB.tufts(P,q*2.3,-.6,.6,2,16,.8);LIB.poppies(P,q*2.2,-.5,.7,2,14,.8);}LIB.poppies(P,0,-10.6,9,1,40,1);LIB.tufts(P,0,1.1,2.6,.9,22,.45);LIB.poppies(P,0,1.3,2.4,.5,10,.5);for(const[x,z]of[[-.5,.55],[.55,.5],[1.5,1.2],[-1.6,1.0]])LIB.lavaRock(P,x,z,{rs:.3,n:2});LIB.tufts(P,0,-10.6,10,1,40,1.1);
  let cs=[];K.traverse(q=>{if(q.isSprite&&q.material.map&&q.material.map.image.width===1024)cs.push(q);});if(cs.length)[[-6,13,12],[-1,17,12],[-9,21,13],[8,22,12],[10,12,9]].forEach(([x,y,k2],i)=>{const c=cs[i%cs.length].clone();c.position.set(x,y*.85,-28);c.scale.set(k2,k2*.5,1);P.add(c);});
  return{cam:[.1,.7,2.95,0,1.15,-.2],fov:58,volcano:V,update:t=>{K.update(t);LIB.wave(t);V.tick(t);FU.forEach(f=>f.tick(t));FF.tick(t);WS.tick(t);SG.drum.rotation.x=-t*.6;}};};
}

// ===== 2D cut-out puppets (flat ink-outlined characters standing in the 3D world, redrawn every frame) =====
// pup(o) makes one (o = an OUTFIT preset or your own fields), pput(P,x,z,o) stands it in the world, prun(P,t,beats,o) animates + draws it.
// Beat extras (3rd item of a beat): eyes:'open'|'smug'|'happy'|'wide'|'angry'|'sad'|'closed'|'star'|'coin'|'heart', brow:'angry'|'sad'|'up', brows:n (raise),
//   mouth:0..1 (open), mouthS:'D'|'O'|'teeth'|'flat'|'wavy', smile:-1..1 (negative = frown), smirk, look:[dx,dy], turn:-1..1 (3/4 face),
//   sweat, tears, blush (0..1), walk:speed | run:speed with dir:-1|0|1 (0 = toward camera), sit:1 (+dir for side-on), crouch:px,
//   jump:1 (one hop starting at the beat, jdur seconds, jh metres), clap:1, wave:1, prop:'phone'|'cup'|'paper'|'glass'|'money'|'wrench'|'pitchfork'|'carrot'|'egg'|'bone'|'brush'|'shovel'|'spyglass'|'cutlass'|'map'|'rollpin'|'whisk'|'cake'|'clipboard'|'drink'|'ice'|'saw'|'probe'|'hammer', propHand:'R'|'L'
const PINK='#1a1210';let LW=1;const K=n=>n*LW;
const OUTFIT={
  forger:{coat:'#9a5a2e',shirt:'#f4efe4',tie:'#c62828',lapel:1,pocketSq:'#e8c14a',buttons:'#4a2a16',flaps:1,hairS:'side',hair:'#d9d4cc',glasses:1,glove:'#3a2a20',boot:'#4a2e1c',stitch:1},
  police:{coat:'#26375f',collar:'point',collarC:'#26375f',tie:'#11182a',chestPockets:1,badge:'#e8c14a',nameBar:1,belt:'#151515',pouch:1,patch:'#e8c14a',cap:'police',capC:'#1c2a4a',hairS:'short',hair:'#3a2a20',glove:'#111',boot:'#111',stitch:1},
  chef:{coat:'#f6f3ec',collar:'mandarin',dbl:'#f6f3ec',kerchief:'#d23b30',apron:'#ffffff',stains:1,cap:'chef',hairS:'short',hair:'#5a3a22',glove:'#ffffff',boot:'#2a2a2a',blushS:.7},
  doctor:{coat:'#f8f8f6',shirt:'#3fa7a0',labcoat:1,lapel:1,pens:1,tag:1,stetho:1,hairS:'short',hair:'#2a1a12',glove:'#ffffff',boot:'#3a3a44',flaps:1},
  scientist:{coat:'#f8f8f6',shirt:'#cfe3f4',tie:'#6b3fa0',labcoat:1,lapel:1,pens:1,goggles:1,hairS:'messy',hair:'#e07b39',glove:'#9fd08a',boot:'#3a3a44',flaps:1,glasses:0},
  worker:{coat:'#5b6b7a',vest:'#ff8a1e',collar:'point',collarC:'#5b6b7a',zip:1,belt:'#6b4423',pouch:1,cap:'hard',capC:'#ffc61a',hairS:'short',hair:'#3a2a20',glove:'#c99a4a',boot:'#8a5a2a',stubble:1},
  captain:{coat:'#1d2b4f',shirt:'#ffffff',tie:'#111',lapel:1,dbl:'#e8c14a',rings:'#e8c14a',cap:'captain',beard:'#e9e5dc',must:'#e9e5dc',hairS:'short',hair:'#e9e5dc',glove:'#ffffff',boot:'#111',stitch:1},
  farmer:{coat:'#c0392b',plaid:1,overalls:'#3d6fa8',collar:'point',collarC:'#c0392b',cap:'straw',hairS:'short',hair:'#8a5a2a',glove:'#c99a4a',boot:'#5a3a1e',freckles:1},
  woman:{coat:'#2f8f6a',blouse:'#fbf3e4',collar:'round',collarC:'#fbf3e4',skirt:1,beltThin:'#1f5a42',hairS:'long',hair:'#a4472b',lash:1,lips:'#c23a3a',glove:'#ffffff',boot:'#6a2a1a',buttons:'#fbf3e4',earring:'#e8c14a'},
  kid:{coat:'#2f7fd8',stripes:'#ffd23a',collar:'round',collarC:'#1d5aa8',shortSleeve:1,shorts:'#c8a878',cap:'ball',capC:'#e53935',hairS:'short',hair:'#6a3a1a',freckles:1,glove:'#ffffff',boot:'#d23b30',h:1.45,headS:1.12},
  soldier:{coat:'#5d6b3a',collar:'point',collarC:'#55623a',chestPockets:1,webbing:'#3f4a26',belt:'#3f4a26',pouch:1,patch:'#c9a33a',cap:'helmet',capC:'#56643a',hairS:'short',hair:'#3a2a20',glove:'#3a2e20',boot:'#2e2418',stitch:1,stubble:1},
  astronaut:{coat:'#eef0f2',panel:1,flagPatch:1,ring:1,zip:1,belt:'#9aa4ae',cap:'bubble',hairS:'short',hair:'#3a2a20',glove:'#c9d0d8',boot:'#e4e7ea',sole:'#7a838c',cuff:'#ff8a1e',stitch:1},
  businesswoman:{coat:'#2f3f5e',shirt:'#f5f1ea',lapel:1,buttons:'#c9a33a',pencil:'#2f3f5e',hairS:'bun',hair:'#3a2418',lash:1,lips:'#b8323a',earring:'#e8c14a',glove:'#ffffff',boot:'#1a1a1a',flaps:1},
  oldwoman:{coat:'#9c7bb5',knit:1,buttons:'#f1e6d0',blouse:'#fbf6ee',collar:'round',collarC:'#fbf6ee',skirt:1,skirtC:'#5e4f7a',hairS:'bun',hair:'#dcdad6',glasses:1,lash:1,lips:'#c0607a',glove:'#ffffff',boot:'#4a2e1c',browAlways:1},
  nurse:{coat:'#5fb3c9',shirt:'#3e8fa5',chestPockets:0,pens:1,tag:1,cap:'nurse',hairS:'bun',hair:'#6a3a1a',lash:1,glove:'#ffffff',boot:'#f4f4f4',stitch:1,watch:1},
  pilot:{coat:'#1f2a44',shirt:'#ffffff',tie:'#111',lapel:1,dbl:'#e8c14a',rings:'#e8c14a',wings:'#e8c14a',cap:'pilot',hairS:'short',hair:'#5a3a22',glove:'#ffffff',boot:'#111',stitch:1,must:'#5a3a22'},
  hoodie:{coat:'#7b5cd6',hood:1,strings:1,kangaroo:1,hairS:'spiky',hair:'#2a1a12',glove:'#ffffff',boot:'#e8e8e8',stitch:1},
  digger:{coat:'#2a9a98',collar:'point',collarC:'#23817f',shortSleeve:0,chestPockets:1,kerchief:'#e5533d',belt:'#6b4423',pouch:1,cap:'pith',capC:'#f3e3b8',must:'#c8642a',freckles:1,hairS:'short',hair:'#c8642a',glasses:1,glove:'#c99a4a',boot:'#6b4423',stitch:1},
  pirate:{coat:'#b3262e',shirt:'#f6ead2',lapel:1,buttons:'#e8c14a',rings:'#e8c14a',cuff:'#e8c14a',sash:'#2f7f8f',flaps:1,cap:'tricorn',capC:'#2b2430',eyepatch:1,beard:'#5a2e18',must:'#5a2e18',earring:'#e8c14a',hairS:'short',hair:'#5a2e18',glove:'#f1e6d0',boot:'#3a2418',stitch:1},
  deckhand:{coat:'#f6efe0',stripes:'#2f6fbf',sash:'#d8322a',cap:'bandana',capC:'#d8322a',shortSleeve:1,stubble:1,earring:'#e8c14a',glove:'#ffffff',boot:'#5a3a1e'},
  baker:{coat:'#4f86c6',stripes:'#f4f8ff',kerchief:'#e8394a',apron:'#fff8ec',wheat:1,stains:1,cap:'baker',capC:'#fff8ec',must:'#8a4a22',hairS:'short',hair:'#8a4a22',glove:'#ffffff',boot:'#6b4423',blushS:.7},
  mission:{coat:'#f4f6fb',collar:'point',collarC:'#f4f6fb',tie:'#1f3a66',shortSleeve:1,pens:1,tag:1,belt:'#2a2a2a',cap:'headset',capC:'#2a2c33',hairS:'side',hair:'#3a2a20',glasses:1,glove:'#ffffff',boot:'#2a2a2a'},   // flight controller: short sleeves, tie, pocket pens, headset
  groundcrew:{coat:'#ff7a1a',zip:1,collar:'point',collarC:'#e5651a',chestPockets:1,patch:'#2f6fbf',belt:'#2a2c33',pouch:1,cap:'hard',capC:'#f4f6fb',must:'#3a2a20',stubble:1,hairS:'short',hair:'#3a2a20',glove:'#c99a4a',boot:'#3a2a1a',stitch:1},   // orange coverall pad crew
  volcano:{coat:'#c9cfd6',foil:1,zip:1,collar:'mandarin',collarC:'#aeb5bd',belt:'#3a3d44',pouch:1,cap:'heathood',capC:'#c9cfd6',glove:'#e0a030',boot:'#3a3d44',stitch:1,hairS:'short',hair:'#3a2a20'},   // volcanologist: silver heat suit, hood with gold visor flipped up
  geologist:{coat:'#2f7fbf',plaid:1,vest:'#e8a030',chestPockets:1,belt:'#6b4423',pouch:1,cap:'hard',capC:'#e8322a',beard:'#8a4a22',must:'#8a4a22',hairS:'short',hair:'#8a4a22',glasses:1,glove:'#c99a4a',boot:'#6b4423',stitch:1},   // field geologist: plaid shirt, safety vest, red hard hat
  pastry:{coat:'#ff8fb8',collar:'mandarin',dbl:'#fff8ec',apron:'#7fd6c9',wheat:1,cap:'baker',capC:'#ffd24a',freckles:1,hairS:'messy',hair:'#c8642a',glove:'#ffffff',boot:'#8a4a3a',stitch:1},
};OUTFIT.suit=OUTFIT.forger;OUTFIT.grandma=OUTFIT.oldwoman;OUTFIT.astro=OUTFIT.astronaut;OUTFIT.sailor=OUTFIT.captain;OUTFIT.builder=OUTFIT.worker;
function ppat(x){if(x._pat)return x._pat;const c=document.createElement('canvas');c.width=c.height=48;const q=c.getContext('2d');q.strokeStyle='#000';q.lineWidth=1.4;
  for(let i=-48;i<96;i+=7){q.beginPath();q.moveTo(i,0);q.lineTo(i+48,48);q.stroke();}q.lineWidth=1;for(let i=0;i<90;i++){const a=(i*37)%48,b=(i*61)%48;q.fillRect(a,b,1.6,1.6);}
  return x._pat=x.createPattern(c,'repeat');}
function pup(o){o={...o};const W=720,H=1200,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const g=G(scene),HT=o.h||1.9,pl=add(g,new THREE.PlaneGeometry(HT*W/H,HT),new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.35,side:THREE.DoubleSide}),[0,HT/2,0]);pl.castShadow=false;
  const sh=add(g,new THREE.CircleGeometry(.36*HT/1.9,28),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.25,depthWrite:false}),[0,.015,0]);sh.rotation.x=-PI/2;sh.scale.set(1,.42,1);
  const P={o,g,pl,sh,c,x,tex,HT,W,H,pose:null,flip:1};return P;}
// hand targets in canvas px (600x1200, standing feet at y~1150, head centre 300,418)
const POSE={
  hips:{hL:[208,768],hR:[392,768],armK:.9},
  down:{hL:[205,880],hR:[395,880]},
  point:{hL:[196,790],hR:[612,540]},
  pointL:{hL:[-12,540],hR:[404,790]},
  wave:{hL:[196,790],hR:[475,300]},
  fist:{hL:[196,790],hR:[455,330]},
  think:{hL:[250,720],hR:[345,560],touch:1},
  shrug:{hL:[110,610],hR:[490,610]},
  present:{hL:[120,640],hR:[480,640]},
  hold:{hL:[200,705],hR:[400,705]},
  cross:{hL:[350,690],hR:[250,690]},
  face:{hL:[196,790],hR:[414,372],eR:[510,520],touch:1},
  cheer:{hL:[90,330],hR:[510,330]},
  chin:{hL:[196,790],hR:[330,535],touch:1},
  clap:{hL:[272,680],hR:[328,680],clap:1},
  knees:{hL:[232,890],hR:[368,890]},
  phone:{hL:[205,860],hR:[352,690],look:[.2,.7],prop:'phone'},
  show:{hL:[205,860],hR:[430,640]},
  salute:{hL:[205,860],hR:[410,352],eR:[505,478],touch:1},
  scared:{hL:[110,420],hR:[490,420],act:'scared',eyes:'wide',mouthS:'O',mouth:.8,brows:1,mark:'shock'},
  laugh:{hL:[215,870],hR:[330,800],act:'laugh',eyes:'happy',mouth:1,smile:1},
  facepalm:{hL:[205,860],hR:[404,392],eR:[500,500],touch:1,act:'facepalm',eyes:'closed',smile:-.5},
  shout:{hL:[170,850],hR:[430,850],act:'shout',eyes:'angry',mouth:1,smile:-.3,mark:'lines'},
  sneak:{hL:[250,700],hR:[330,690],act:'sneak',eyes:'open',look:[.7,0],mouthS:'flat',noSwing:1},
  faint:{hL:[150,700],hR:[450,700],act:'faint',eyes:'x',mouthS:'O',mouth:.4},
  fork:{hL:[205,860],hR:[478,720],prop:'pitchfork',noSwing:1},   // farmer stance: pitchfork planted upright beside him
  eureka:{hL:[208,768],hR:[530,350],prop:'bone',eyes:'star',mouth:.9,smile:1},   // found it! bone held high, star eyes
  spade:{hL:[205,860],hR:[478,720],prop:'shovel',noSwing:1},   // shovel planted upright beside the body
  lookout:{hL:[208,768],hR:[440,440],eR:[520,560],touch:1,prop:'spyglass',look:[.8,0],noSwing:1},   // spyglass to the eye
  cutlass:{hL:[208,768],hR:[520,420],prop:'cutlass',eyes:'angry',mouth:.8,smile:.4},   // sword held high
  mapread:{hL:[205,860],hR:[400,640],prop:'map',look:[.3,.7]},   // treasure map held out
  rollpin:{hL:[208,768],hR:[520,430],prop:'rollpin'},   // rolling pin raised
  whisk:{hL:[205,860],hR:[430,620],prop:'whisk'},
  cakeshow:{hL:[205,860],hR:[462,640],prop:'cake',eyes:'heart',mouth:.8,smile:1,noSwing:1},   // cake on a plate, in love with it
  checklist:{hL:[205,860],hR:[400,640],prop:'clipboard',look:[.3,.7]},   // reading the clipboard checklist
  liftoff:{hL:[110,330],hR:[490,330],eyes:'wide',mouthS:'O',mouth:.9,look:[0,-.8],brows:1},   // both arms up, staring up at the launch
  probe:{hL:[205,860],hR:[470,700],prop:'probe',look:[.6,.6],noSwing:1},   // heat probe pushed down into the lava, reading the dial
  rockhammer:{hL:[208,768],hR:[520,430],prop:'hammer',eyes:'angry',mouth:.6,smile:.3},   // rock hammer raised to split a sample
  hot:{hL:[205,860],hR:[430,430],eyes:'wide',mouthS:'teeth',mouth:.6,brows:1,sweat:1,look:[.4,0]},   // hand up, shielding the face from the heat
  offer:{hL:[205,860],hR:[400,610]},   // hold a small thing (egg, carrot) out toward the viewer
};
let IKD=[],IKNK=0,IKWN=null;function ik(S,T,l1,l2,side){const L1=l1,L2=l2,d0=Math.hypot(T[0]-S[0],T[1]-S[1])||1;
  // normal two-bone solve; when both elbow choices score close, blend them (no sudden elbow flip)
  const kk=cl(d0/(.66*(l1+l2)),.74,1);l1*=kk;l2*=kk;let dx=T[0]-S[0],dy=T[1]-S[1],d=Math.hypot(dx,dy);const m=l1+l2-2;if(d>.85*m){const d2=.85*m+.15*m*Math.tanh((d-.85*m)/(.15*m));dx*=d2/d;dy*=d2/d;d=d2;}d=Math.max(d,Math.abs(l1-l2)+2);
  const a=Math.atan2(dy,dx),b=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),C=[1,-1].map(sg=>{const ex=S[0]+Math.cos(a+b*sg)*l1,ey=S[1]+Math.sin(a+b*sg)*l1;return[ex,ey,1.5*ey+side*(ex-S[0])];});   // elbow always down / out
  const sep=Math.hypot(C[0][0]-C[1][0],C[0][1]-C[1][1]),wq=ez(cl(.5+(C[0][2]-C[1][2])/(3*sep+60)));IKD=[+wq.toFixed(2),0,0];let E=[lerp(C[1][0],C[0][0],wq),lerp(C[1][1],C[0][1],wq)];
  // close targets (holding things in front): upper arm hangs down/out by the body, forearm comes toward camera (foreshortened) -> never a folded 'chicken wing'. Blended in, never switched.
  const wn=IKWN!=null?Math.max(IKWN,1-ez(cl((d0/(L1+L2)-.22)/.3))):(1-ez(cl((d0/(L1+L2)-.5)/.32)));   // IKNK: arm is in fast motion (gait, jump, pose change) -> plain IK only
  if(wn>0){let ux=side*.26*.7+(T[0]-S[0])/d0*.3,uy=.97*.7+(T[1]-S[1])/d0*.3;const ul=Math.hypot(ux,uy);ux/=ul;uy/=ul;const bq=ux*(S[0]-T[0])+uy*(S[1]-T[1]),cq=(S[0]-T[0])**2+(S[1]-T[1])**2-L2*L2,dq=bq*bq-cq,sl=cl(dq>=0?-bq+Math.sqrt(dq):L1,.55*L1,L1);
    const N=[S[0]+ux*sl,S[1]+uy*sl],fl=Math.hypot(T[0]-N[0],T[1]-N[1]);if(fl<58)N[0]+=side*(58-fl);const w2=wn*(1-ez(cl((fl/L2-.8)/.8)));IKD[1]=+wn.toFixed(2);IKD[2]=+w2.toFixed(2);
    E=[lerp(E[0],N[0],w2),lerp(E[1],N[1],w2)];if(w2>.5)return[E[0],E[1],T[0],T[1]];
    return[E[0],E[1],lerp(S[0]+dx,T[0],w2*2),lerp(S[1]+dy,T[1],w2*2)];}
  return [E[0],E[1],S[0]+dx,S[1]+dy];}
// leg IK: knee bends toward kd (x sign); straight when fully reached
function lik(S,T,l,kd){let dx=T[0]-S[0],dy=T[1]-S[1],d=Math.hypot(dx,dy);if(d>=2*l-.5)return[S[0]+dx/2,S[1]+dy/2,T[0],T[1]];   // fully reached: straight (sticks may stretch a hair)
  const a=Math.atan2(dy,dx),b=Math.acos(cl(d/(2*l),-1,1));const c1=[S[0]+Math.cos(a+b)*l,S[1]+Math.sin(a+b)*l],c2=[S[0]+Math.cos(a-b)*l,S[1]+Math.sin(a-b)*l];
  const kn=(c1[0]-c2[0])*kd>0?c1:c2;return[kn[0],kn[1],T[0],T[1]];}
function olf(x,f,w=9){x.fillStyle=f;x.fill();x.lineWidth=K(w);x.strokeStyle=PINK;x.lineJoin='round';x.stroke();}
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();}
function dash(x,pts,col='rgba(255,255,255,.55)',w=3){x.save();x.setLineDash([9,7]);x.lineWidth=w;x.strokeStyle=col;x.lineCap='butt';x.beginPath();x.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)x.lineTo(pts[i],pts[i+1]);x.stroke();x.restore();}
// one silhouette from several circles: thick ink first, then fill on top (no inner lines)
function blob(x,cs,f,w=9){x.fillStyle=PINK;for(const[a,b,r]of cs){x.beginPath();x.arc(a,b,r+K(w)/2,0,2*PI);x.fill();}x.fillStyle=f;for(const[a,b,r]of cs){x.beginPath();x.arc(a,b,r-K(w)/2,0,2*PI);x.fill();}}
const dk=(hex,f=.7)=>{let r,g2,b;if(hex[0]==='#'&&hex.length===4)hex='#'+hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3];if(hex[0]==='#'){const n=parseInt(hex.slice(1),16);r=n>>16;g2=(n>>8)&255;b=n&255;}else[r,g2,b]=hex.match(/[\d.]+/g).map(Number);r*=f;g2*=f;b*=f;return `rgb(${r|0},${g2|0},${b|0})`;};
function pocket(x,X,Y,w,h,col,o){rr(x,X,Y,w,h,8);olf(x,col,5);dash(x,[X+7,Y+h-8,X+w-7,Y+h-8],o.stitchC||'rgba(255,255,255,.5)',2.5);
  x.beginPath();x.moveTo(X-3,Y);x.lineTo(X+w+3,Y);x.lineTo(X+w+3,Y+h*.32);x.quadraticCurveTo(X+w/2,Y+h*.46,X-3,Y+h*.32);x.closePath();olf(x,dk(col,.9),5);
  x.beginPath();x.arc(X+w/2,Y+h*.3,5,0,2*PI);olf(x,o.buttons||dk(col,.55),2.5);}
function boot(x,cx,cy,f,col,tilt,sole){x.save();x.translate(cx,cy);x.rotate(tilt);const e=f*30;
  x.beginPath();x.moveTo(-20,-24);x.lineTo(20,-24);x.lineTo(22+Math.max(0,e)*.2,14);x.quadraticCurveTo(32+Math.max(e,0),14,34+Math.max(e,0),38);x.lineTo(-34+Math.min(e,0),38);x.quadraticCurveTo(-32+Math.min(e,0),14,-22+Math.min(e,0)*.2,14);x.closePath();olf(x,col,7);
  x.save();x.clip();x.fillStyle='rgba(0,0,0,.16)';x.fillRect(f>=0?6:-40,-30,34,80);x.restore();
  rr(x,-38+Math.min(e,0),34,76+Math.abs(e),12,5);olf(x,sole||'#2a1a10',5);
  x.strokeStyle='#f1e6d0';x.lineWidth=3;x.lineCap='round';const lx=e*.25;for(let i=0;i<3;i++){const y0=-17+i*10;x.beginPath();x.moveTo(lx-9,y0);x.lineTo(lx+9,y0+8);x.moveTo(lx+9,y0);x.lineTo(lx-9,y0+8);x.stroke();}
  x.restore();}
function ptorso(x,tt,tb){x.beginPath();x.moveTo(232,tt);x.lineTo(368,tt);x.quadraticCurveTo(392,tt,394,tt+30);x.lineTo(410,tb-30);x.quadraticCurveTo(412,tb,384,tb);x.lineTo(216,tb);x.quadraticCurveTo(188,tb,190,tb-30);x.lineTo(206,tt+30);x.quadraticCurveTo(208,tt,232,tt);x.closePath();}
function pprop(P,x,name,hx,hy,ang,s){const o=P.o;x.save();x.translate(hx,hy);if(name!=='phone')x.scale(.72,.72);   // props stay small: about a head wide at most

  if(name==='phone'){x.rotate(-.12*s);rr(x,-20,-78,40,72,9);olf(x,'#23232b',6);rr(x,-14,-71,28,54,4);const g=x.createLinearGradient(0,-71,0,-17);g.addColorStop(0,'#8fe0ff');g.addColorStop(1,'#3b7bd8');x.fillStyle=g;x.fill();
    x.fillStyle='rgba(255,255,255,.6)';x.fillRect(-10,-64,14,4);x.fillRect(-10,-56,20,4);x.fillRect(-10,-48,10,4);}
  else if(name==='cup'){x.beginPath();x.moveTo(-24,-86);x.lineTo(24,-86);x.lineTo(18,-6);x.lineTo(-18,-6);x.closePath();olf(x,'#ffffff',6);
    x.beginPath();x.moveTo(-23,-58);x.lineTo(23,-58);x.lineTo(20,-30);x.lineTo(-20,-30);x.closePath();olf(x,'#b5793f',4);rr(x,-29,-98,58,14,6);olf(x,'#4a3428',5);
    x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=3;x.beginPath();x.moveTo(-6,-112);x.bezierCurveTo(-14,-122,4,-130,-4,-142);x.stroke();}
  else if(name==='paper'){x.rotate(-.18*s);x.beginPath();x.rect(-44,-118,88,112);olf(x,'#fbf8ef',5);x.fillStyle='rgba(30,30,60,.45)';for(let i=0;i<6;i++)x.fillRect(-34,-104+i*14,i===0?44:60-(i%3)*10,4);
    x.beginPath();x.moveTo(30,-118);x.lineTo(44,-118);x.lineTo(44,-104);x.closePath();x.fillStyle='#d9d2bf';x.fill();}
  else if(name==='glass'){x.rotate(ang);x.lineCap='round';x.lineWidth=K(22);x.strokeStyle=PINK;x.beginPath();x.moveTo(-6,0);x.lineTo(54,0);x.stroke();x.lineWidth=12;x.strokeStyle='#7a4a24';x.stroke();
    x.beginPath();x.arc(92,0,40,0,2*PI);x.fillStyle='rgba(190,230,255,.55)';x.fill();x.lineWidth=K(10);x.strokeStyle=PINK;x.stroke();x.lineWidth=5;x.strokeStyle='#c9a33a';x.stroke();
    x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=5;x.beginPath();x.arc(92,0,26,PI*1.1,PI*1.45);x.stroke();}
  else if(name==='drink'||name==='warm'){x.rotate(-.08*s);x.beginPath();x.moveTo(-30,-126);x.lineTo(30,-126);x.lineTo(24,-4);x.lineTo(-24,-4);x.closePath();x.fillStyle='rgba(200,240,255,.55)';x.fill();
    x.save();x.clip();x.fillStyle='#f2b84b';x.fillRect(-40,-92,80,92);if(name==='drink')for(const[a,b,r]of[[-10,-96,.3],[10,-84,-.2],[-4,-70,.1]]){x.save();x.translate(a,b);x.rotate(r);rr(x,-13,-13,26,26,5);x.fillStyle='rgba(235,250,255,.95)';x.fill();x.lineWidth=3;x.strokeStyle='rgba(90,160,200,.9)';x.stroke();x.restore();}x.restore();
    x.lineWidth=K(7);x.strokeStyle=PINK;x.beginPath();x.moveTo(-30,-126);x.lineTo(-24,-4);x.lineTo(24,-4);x.lineTo(30,-126);x.stroke();x.fillStyle='rgba(255,255,255,.85)';x.fillRect(-22,-116,5,70);for(const[a,b]of[[18,-40],[-14,-24],[22,-70]]){x.beginPath();x.arc(a,b,3.5,0,2*PI);x.fill();}}
  else if(name==='ice'){x.rotate(-.05*s);x.lineCap='round';x.lineWidth=K(7)+5;x.strokeStyle='#3a3f48';for(const d of[-1,1]){x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(d*70,-10,d*62,-60);x.stroke();}
    rr(x,-74,-150,148,104,12);olf(x,'#cdeffc',7);x.save();x.clip();x.fillStyle='rgba(120,200,240,.45)';x.beginPath();x.moveTo(-74,-46);x.lineTo(74,-150);x.lineTo(74,-46);x.fill();x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=7;x.beginPath();x.moveTo(-58,-134);x.lineTo(-20,-134);x.moveTo(-58,-134);x.lineTo(-58,-100);x.stroke();x.restore();}
  else if(name==='saw'){x.rotate(ang*.3+.25*s);rr(x,-60,-34,120,24,8);olf(x,'#b5793f',6);x.beginPath();x.moveTo(-14,-10);x.lineTo(14,-10);x.lineTo(10,330);x.lineTo(-10,330);x.closePath();olf(x,'#c9d2da',5);
    x.fillStyle='#8f979f';for(let i=0;i<14;i++){x.beginPath();x.moveTo(10,10+i*22);x.lineTo(24,20+i*22);x.lineTo(10,30+i*22);x.fill();}}
  else if(name==='money'){for(const[r,dx]of[[-.35,-14],[0,0],[.35,14]]){x.save();x.translate(dx,-30);x.rotate(r);x.beginPath();x.rect(-22,-60,44,74);olf(x,'#7cc46a',5);
    x.strokeStyle='#3f7d34';x.lineWidth=2.5;x.strokeRect(-15,-53,30,60);x.beginPath();x.arc(0,-23,9,0,2*PI);x.fillStyle='#3f7d34';x.fill();x.restore();}}
  else if(name==='pitchfork'){x.rotate(-.04*s);x.lineCap='round';x.lineWidth=K(13)+12;x.strokeStyle=PINK;x.beginPath();x.moveTo(0,420);x.lineTo(0,-300);x.stroke();x.lineWidth=12;x.strokeStyle='#b5793f';x.stroke();
    x.strokeStyle='rgba(90,50,20,.45)';x.lineWidth=3;for(let i=-280;i<400;i+=46){x.beginPath();x.moveTo(-3,i);x.lineTo(2,i+22);x.stroke();}
    rr(x,-36,-322,72,22,8);olf(x,'#8f979f',6);for(const dx of[-28,0,28]){x.beginPath();x.moveTo(dx-5,-316);x.lineTo(dx-4,-420);x.quadraticCurveTo(dx,-436,dx+4,-420);x.lineTo(dx+5,-316);x.closePath();olf(x,'#aab3bd',5);}
    x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=3;x.beginPath();x.moveTo(-30,-330);x.lineTo(-30,-400);x.stroke();}
  else if(name==='carrot'){x.rotate(ang-PI/2+.5*s);x.beginPath();x.moveTo(-17,-10);x.quadraticCurveTo(-12,-80,0,-120);x.quadraticCurveTo(12,-80,17,-10);x.closePath();olf(x,'#f2801e',6);
    x.strokeStyle='rgba(120,50,10,.6)';x.lineWidth=3;for(const v of[-40,-62,-84]){x.beginPath();x.moveTo(-9,v);x.lineTo(3,v+4);x.stroke();}
    for(const[a,l]of[[-.5,48],[0,60],[.5,48]]){x.save();x.translate(0,8);x.rotate(a);x.beginPath();x.ellipse(0,l/2,10,l/2,0,0,2*PI);olf(x,'#58a83a',5);x.restore();}}
  else if(name==='egg'){x.translate(Math.cos(ang)*50,Math.sin(ang)*50);x.beginPath();x.ellipse(0,-34,24,31,0,0,2*PI);olf(x,o.eggC||'#fbf3e4',6);x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(-8,-46,6,10,-.3,0,2*PI);x.fill();
    x.fillStyle='rgba(150,110,60,.35)';for(const[a,b]of[[8,-24],[12,-40],[2,-14]]){x.beginPath();x.arc(a,b,2.5,0,7);x.fill();}}
  else if(name==='bone'){x.rotate(.35*s);x.translate(0,-62);for(const[c,w]of[[PINK,K(12)],[ '#f6ead0',0]]){x.fillStyle=c;x.strokeStyle=c;x.lineCap='round';x.lineWidth=26+w;x.beginPath();x.moveTo(0,40);x.lineTo(0,-110);x.stroke();for(const[a,b]of[[-17,-122],[17,-122],[-17,52],[17,52]]){x.beginPath();x.arc(a,b,21+w/2,0,2*PI);x.fill();}}
    x.strokeStyle='rgba(140,100,50,.5)';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(7,-96);x.lineTo(7,-40);x.moveTo(-6,-20);x.lineTo(-6,10);x.stroke();}
  else if(name==='brush'){x.rotate(ang+PI/2+.3*s);x.lineCap='round';x.lineWidth=K(12)+16;x.strokeStyle=PINK;x.beginPath();x.moveTo(0,34);x.lineTo(0,-70);x.stroke();x.lineWidth=16;x.strokeStyle='#c8642a';x.stroke();rr(x,-26,-92,52,28,5);olf(x,'#aab3bd',6);x.beginPath();x.moveTo(-26,-92);x.quadraticCurveTo(-36,-130,-24,-150);x.lineTo(24,-150);x.quadraticCurveTo(36,-130,26,-92);x.closePath();olf(x,'#e8c98a',6);x.strokeStyle='rgba(110,70,30,.6)';x.lineWidth=3;for(const k of[-14,-2,10]){x.beginPath();x.moveTo(k,-98);x.lineTo(k*1.2,-142);x.stroke();}}
  else if(name==='shovel'){x.rotate(-.04*s);x.lineCap='round';x.lineWidth=K(13)+14;x.strokeStyle=PINK;x.beginPath();x.moveTo(0,400);x.lineTo(0,-150);x.stroke();x.lineWidth=14;x.strokeStyle='#b5793f';x.stroke();rr(x,-38,-190,76,50,18);x.lineWidth=K(8)+14;x.strokeStyle=PINK;x.stroke();x.lineWidth=14;x.strokeStyle='#d8322a';x.stroke();
    x.beginPath();x.moveTo(-50,390);x.lineTo(50,390);x.lineTo(50,480);x.quadraticCurveTo(44,540,0,566);x.quadraticCurveTo(-44,540,-50,480);x.closePath();olf(x,'#aab3bd',8);x.beginPath();x.moveTo(0,400);x.lineTo(0,500);x.lineWidth=5;x.strokeStyle='rgba(40,45,55,.5)';x.stroke();x.fillStyle='rgba(255,255,255,.55)';x.fillRect(-36,402,9,70);}
  else if(name==='spyglass'){x.rotate(-.1*s);x.scale(s,1);x.translate(10,-14);for(const[a,w,h,c]of[[-92,34,40,'#4a2e1c'],[-58,60,32,'#d9a53a'],[2,64,44,'#4a2e1c'],[66,64,56,'#d9a53a']]){rr(x,a,-h/2,w,h,5);olf(x,c,6);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(a+6,-h/2+6,w-12,5);}rr(x,122,-34,18,68,6);olf(x,'#f2cf6a',6);x.beginPath();x.ellipse(140,0,9,28,0,0,2*PI);olf(x,'#9fdcff',5);}
  else if(name==='cutlass'){x.rotate(.25*s);x.scale(s,1);x.beginPath();x.moveTo(-13,-34);x.bezierCurveTo(-20,-120,-6,-200,52,-262);x.bezierCurveTo(44,-180,30,-110,15,-34);x.closePath();olf(x,'#dfe6ee',7);x.strokeStyle='rgba(80,95,115,.55)';x.lineWidth=4;x.beginPath();x.moveTo(-3,-44);x.bezierCurveTo(-6,-120,6,-180,34,-226);x.stroke();rr(x,-11,-30,22,64,8);olf(x,'#5a2e18',6);x.beginPath();x.arc(6,4,36,-PI*.45,PI*.45);x.lineWidth=K(8)+8;x.strokeStyle=PINK;x.stroke();x.lineWidth=8;x.strokeStyle='#e8c14a';x.stroke();rr(x,-40,-42,80,16,8);olf(x,'#e8c14a',6);x.beginPath();x.arc(0,40,13,0,2*PI);olf(x,'#e8c14a',5);}
  else if(name==='map'){x.rotate(-.08*s);x.beginPath();x.moveTo(-80,-140);x.quadraticCurveTo(0,-152,80,-140);x.lineTo(84,0);x.quadraticCurveTo(0,-10,-84,0);x.closePath();olf(x,'#efd9a0',7);x.beginPath();x.moveTo(-50,-50);x.bezierCurveTo(-64,-110,0,-128,40,-110);x.bezierCurveTo(76,-80,50,-24,0,-26);x.bezierCurveTo(-30,-22,-46,-30,-50,-50);x.closePath();olf(x,'#9cc46e',4);x.setLineDash([9,7]);x.lineWidth=4;x.strokeStyle='#6b3a1a';x.beginPath();x.moveTo(-36,-56);x.bezierCurveTo(-20,-96,0,-40,24,-74);x.stroke();x.setLineDash([]);x.lineWidth=8;x.strokeStyle='#d8241b';x.beginPath();x.moveTo(16,-88);x.lineTo(38,-64);x.moveTo(38,-88);x.lineTo(16,-64);x.stroke();for(const yy of[-146,-2]){rr(x,-92,yy-9,184,18,9);olf(x,'#d9bb78',6);}}
  else if(name==='rollpin'){x.rotate(.3*s);for(const y of[-34,-250]){rr(x,-12,y,24,62,11);olf(x,'#e8394a',6);}rr(x,-34,-212,68,186,16);olf(x,'#dca05c',7);x.strokeStyle='rgba(110,60,25,.45)';x.lineWidth=4;for(const[a,b]of[[-14,-180],[4,-120],[16,-190]]){x.beginPath();x.moveTo(a,b);x.lineTo(a+3,b+70);x.stroke();}x.fillStyle='rgba(255,255,255,.75)';for(const[a,b,r]of[[-12,-60,11],[14,-90,7],[10,-196,9]]){x.beginPath();x.arc(a,b,r,0,7);x.fill();}}
  else if(name==='whisk'){x.rotate(.25*s);for(const w of[46,24,3]){x.beginPath();x.ellipse(0,-112,w,68,0,0,2*PI);x.lineWidth=K(8)+5;x.strokeStyle=PINK;x.stroke();x.lineWidth=5;x.strokeStyle='#dfe6ee';x.stroke();}blob(x,[[-14,-158,24],[16,-166,26],[2,-182,18]],'#fff2dc',6);rr(x,-13,-56,26,92,11);olf(x,'#8a5a2b',6);}
  else if(name==='cake'){x.translate(0,-30);x.beginPath();x.ellipse(0,6,96,18,0,0,2*PI);olf(x,'#eaf4ff',6);rr(x,-74,-76,148,82,14);olf(x,'#f2c98a',7);x.fillStyle='#e8394a';x.fillRect(-70,-34,140,10);x.beginPath();x.moveTo(-78,-70);x.quadraticCurveTo(-78,-104,-40,-104);x.lineTo(40,-104);x.quadraticCurveTo(78,-104,78,-70);for(let i=0;i<5;i++){const a=78-i*31.2;x.quadraticCurveTo(a-2,-40+(i%2)*-14,a-15.6,-42+(i%2)*-14);x.quadraticCurveTo(a-29,-40,a-31.2,-66);}x.closePath();olf(x,'#ff8fb8',7);for(const a of[-46,0,46]){x.beginPath();x.arc(a,-114,20,0,2*PI);olf(x,'#fff8ec',5);x.beginPath();x.arc(a,-132,14,0,2*PI);olf(x,'#e8162c',5);x.fillStyle='#fff';x.beginPath();x.arc(a-4,-137,4,0,7);x.fill();}}
  else if(name==='clipboard'){x.rotate(-.12*s);rr(x,-62,-176,124,168,10);olf(x,'#b5793f',6);x.beginPath();x.rect(-50,-158,100,140);olf(x,'#fbf8ef',4);rr(x,-26,-190,52,26,6);olf(x,'#aab3bd',5);
    for(let i=0;i<5;i++){const y=-130+i*24;rr(x,-42,y-8,16,16,3);olf(x,'#ffffff',3);if(i<4){x.strokeStyle='#2f9e44';x.lineWidth=5;x.beginPath();x.moveTo(-40,y);x.lineTo(-34,y+6);x.lineTo(-22,y-10);x.stroke();}x.fillStyle='rgba(30,30,60,.45)';x.fillRect(-16,y-3,52-(i%2)*14,5);}}
  else if(name==='probe'){x.rotate(-.6*s);x.lineCap='round';x.lineWidth=K(12)+12;x.strokeStyle=PINK;x.beginPath();x.moveTo(0,30);x.lineTo(0,430);x.stroke();x.lineWidth=12;x.strokeStyle='#c9d2da';x.stroke();x.lineWidth=12;x.strokeStyle='#ff6a1a';x.beginPath();x.moveTo(0,395);x.lineTo(0,430);x.stroke();
    rr(x,-17,-40,34,80,12);olf(x,'#2a2c33',6);x.beginPath();x.arc(0,-78,40,0,2*PI);olf(x,'#ffc61a',7);x.beginPath();x.arc(0,-78,29,0,2*PI);olf(x,'#fffdf6',4);x.strokeStyle='#2a2c33';x.lineWidth=3;for(let i=0;i<9;i++){const a=PI*.8+i*PI*1.4/8;x.beginPath();x.moveTo(Math.cos(a)*22,-78+Math.sin(a)*22);x.lineTo(Math.cos(a)*27,-78+Math.sin(a)*27);x.stroke();}
    x.strokeStyle='#e8162c';x.lineWidth=4;x.beginPath();x.moveTo(0,-78);x.lineTo(19,-92);x.stroke();x.beginPath();x.arc(0,-78,4,0,2*PI);x.fillStyle='#2a2c33';x.fill();}
  else if(name==='hammer'){x.rotate(.3*s);x.lineCap='round';x.lineWidth=K(12)+18;x.strokeStyle=PINK;x.beginPath();x.moveTo(0,40);x.lineTo(0,-170);x.stroke();x.lineWidth=18;x.strokeStyle='#b5793f';x.stroke();x.strokeStyle='rgba(90,50,20,.45)';x.lineWidth=3;x.beginPath();x.moveTo(-3,-150);x.lineTo(-3,-40);x.stroke();
    x.beginPath();x.moveTo(-44,-212);x.lineTo(34,-212);x.lineTo(96,-196);x.lineTo(34,-174);x.lineTo(-44,-174);x.closePath();olf(x,'#8a949e',7);rr(x,-58,-218,22,50,5);olf(x,'#6b747e',6);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(-36,-208,60,6);rr(x,-12,-60,24,70,8);olf(x,'#2f6fbf',5);}
  else if(name==='wrench'){x.rotate(ang-PI/2);x.lineCap='round';x.lineWidth=K(26);x.strokeStyle=PINK;x.beginPath();x.moveTo(0,10);x.lineTo(0,-80);x.stroke();x.lineWidth=14;x.strokeStyle='#aab3bd';x.stroke();
    x.beginPath();x.arc(0,-94,24,PI*.62,PI*2.38);x.lineTo(9,-104);x.lineTo(9,-122);x.lineTo(-9,-122);x.lineTo(-9,-104);x.closePath();olf(x,'#aab3bd',7);}
  x.restore();}
function pdraw(P,p){const {x,W,H,o}=P;x.clearRect(0,0,W,H);x.save();x.lineCap='round';x.lineJoin='round';
  const FOOT=34,OX=60;x.translate(OX,FOOT);const sq=p.sq||0;x.translate(300,1170);x.rotate(p.lean||0);x.scale(1+sq*.5,1-sq);x.translate(-300,-1170);
  const gt=p._g,sit=cl(p.sit||0),dir=p.dir||0,UY=(p.crouch||0)+sit*26+(p.bob||0),tt=545,tb=900,coat=o.coat||'#777';
  const hs=o.headS||1,pw=p.profile!=null?1:(p._pw||0),prof0=p.profile!=null?p.profile:(pw>0?p._pd:0),turn=cl(p.turn??(prof0*.8*pw),-1,1);
  const torsoRef=()=>ptorso(x,tt,tb);
  const prof=prof0;   // side-on: -1|1 (pw = how far turned, 0..1, so turning is never a snap)
  // ---- arm: IK (elbow down/out), kept clear of head + hat unless a deliberate touch (then only the hand touches)
  const hcy=555+UY-137*hs,hrx=136*hs,hry=136*.93*hs,hatT=({chef:240,police:80,captain:95,hard:115,headset:30,heathood:70,straw:95,pith:110,tricorn:105,baker:105,ball:85,beret:60}[o.cap]||(o.hairS==='spiky'?55:22))*hs,hatW=({straw:1.62,pith:1.4,tricorn:1.5,captain:1.2,hard:1.24,heathood:1.3}[o.cap]||1);
  const inHeadV=(X,Y,m)=>{const up=Y<hcy,dx=(X-300)/(hrx*(up&&Y<hcy-50*hs?hatW:1)+m),dy=(Y-hcy)/((up?hry+hatT:hry)+m);return dx*dx+dy*dy;},inHead=(X,Y,m)=>inHeadV(X,Y,m)<1;
  const pen=(S,E,H,m,skip)=>{let q=9;for(let i=0;i<=12;i++){const u=i/12;q=Math.min(q,inHeadV(lerp(S[0],E[0],u),lerp(S[1],E[1],u),m));}const L=Math.hypot(H[0]-E[0],H[1]-E[1])||1,n=Math.max(0,1-skip/L);for(let i=0;i<=12;i++){const u=i/12*n;q=Math.min(q,inHeadV(lerp(E[0],H[0],u),lerp(E[1],H[1],u),m));}return q;};
  const hits=(S,E,H,m,skip)=>{for(let i=0;i<=12;i++){const u=i/12;if(inHead(lerp(S[0],E[0],u),lerp(S[1],E[1],u),m))return true;}const L=Math.hypot(H[0]-E[0],H[1]-E[1])||1,n=Math.max(0,1-skip/L);for(let i=0;i<=12;i++){const u=i/12*n;if(inHead(lerp(E[0],H[0],u),lerp(E[1],H[1],u),m))return true;}return false;};
  const solveArm=(S,T,s2)=>{const ak=p.armK||1,l1=130*ak,l2=125*ak;let r=ik(S,T,l1,l2,s2);
    if(!p.touch){if(hits(S,r,[r[2],r[3]],20,0)){const a0=Math.atan2(T[1]-S[1],T[0]-S[0]),d0=Math.hypot(T[0]-S[0],T[1]-S[1]);let best=null;
        const out=-(S[0]<300?-1:1)*(Math.sign(Math.sin(a0))||1);   // always swing the hand outward, away from the head (no side flips)
        for(const sg of[out,-out])for(let k=1;k<=24&&!best;k++){const a=a0+sg*k*.06,T2=[S[0]+Math.cos(a)*d0,S[1]+Math.sin(a)*d0],r2=ik(S,T2,l1,l2,s2);if(!hits(S,r2,[r2[2],r2[3]],20,0)){best=r2;break;}}
        if(best)r=best;}}
    else{const q1=pen(S,r,[r[2],r[3]],8,46),wf=ez(cl((1.25-q1)/.35));if(wf>0){const r2=ik(S,T,l1,l2,-s2);if(pen(S,r2,[r2[2],r2[3]],8,46)>q1)r=[lerp(r[0],r2[0],wf),lerp(r[1],r2[1],wf),r[2],r[3]];}}   // touch: elbow swings to the other side as the arm nears the head (blended, never a flip)
    return r;};
  IKNK=cl(p._nk||0);
  const drawArm=(s2,key,S,dark)=>{IKWN=p._wn?p._wn[key]:null;let T=[p[key][0],p[key][1]+UY];
    if(!p.touch){const cx=300,cy=hcy,rx=136*hs+44,ry=136*.93*hs+44,nx=(T[0]-cx)/rx,ny=(T[1]-cy)/ry,dd=Math.hypot(nx,ny);const wy=1-ez(cl((T[1]-(cy+ry*.55))/(ry*.45)));if(dd<1&&wy>0){const r2=lerp(dd,1,wy)/(dd||1);T=[cx+nx*r2*rx,cy+ny*r2*ry];}}   // hands never inside the head (pushed out smoothly, fading out below the chin)
    if(!p.touch&&T[1]<S[1]){const dx=T[0]-S[0],dy=T[1]-S[1],dl=Math.hypot(dx,dy)||1,rch=.95*255*(p.armK||1),u=ez(cl((S[1]-T[1])/160));if(dl<rch)T=[lerp(T[0],S[0]+dx/dl*rch,u),lerp(T[1],S[1]+dy/dl*rch,u)];}   // raised arms reach out: long, gently bent
    const eh=p['e'+key.slice(1)];let[exx,eyy,hx2,hy2]=eh&&pw<.5?[eh[0],eh[1]+UY,T[0],T[1]]:solveArm(S,T,s2);
    const sa=p._sa&&p._sa[key];P['dbg'+key]=[T[0]|0,T[1]|0,exx|0,eyy|0,hx2|0,hy2|0,sa?+sa.w.toFixed(2):-1,pw,+dark];if(sa&&sa.w>0){// side-view swing (forward kinematics), blended with the pose by joint angle so nothing snaps
      const dd=p._pd||1,an=(vx,vy)=>{const q=Math.atan2(vx*dd,vy);return q<-PI*.8?q+2*PI:q;},la=(a0,b0,u)=>a0+(b0-a0)*u,ak=p.armK||1;
      const U=sa.u,F=sa.f,q1=130*ak,q2=125*ak,ex1=S[0]+dd*Math.sin(U)*q1,ey1=S[1]+Math.cos(U)*q1,hx1=ex1+dd*Math.sin(F)*q2,hy1=ey1+Math.cos(F)*q2;
      // blend joint positions (not angles): a blend can never flip the arm to the other side
      exx=lerp(exx,ex1,sa.w);eyy=lerp(eyy,ey1,sa.w);hx2=lerp(hx2,hx1,sa.w);hy2=lerp(hy2,hy1,sa.w);}
    {const st=P._es||(P._es={}),tt=P._t??0;let q=st[key];if(q&&tt===q.t)q=q.pv;else if(q)q={t:q.t,x:q.x,y:q.y};   // elbow follows its target over ~2 frames (shoulder-relative): IK branch blends can't snap
      let vx=exx-S[0],vy=eyy-S[1];if(q&&tt>q.t&&tt-q.t<.1){const k=1-Math.exp(-(tt-q.t)/.05);vx=lerp(q.x,vx,k);vy=lerp(q.y,vy,k);}st[key]={t:tt,x:vx,y:vy,pv:q};exx=S[0]+vx;eyy=S[1]+vy;}
    const ang=Math.atan2(hy2-eyy,hx2-exx),cuL=24,cx2=hx2-Math.cos(ang)*cuL,cy2=hy2-Math.sin(ang)*cuL;
    const dn=+dark||0;dark=dn>=.5;const sleeve=dn?dk(sleeve0,1-.28*dn):sleeve0,glove=dn?dk(gloveC,1-.28*dn):gloveC;
    // tapered sleeve: wide at the shoulder, narrow at the wrist; one ink silhouette, then colour, underside shadow, top rim, elbow folds, cuff band
    const E=[exx,eyy],Hd=[hx2,hy2],nrm=(A,B)=>{const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1;let nx=-dy/l,ny=dx/l;if(ny<0){nx=-nx;ny=-ny;}return[nx,ny,dx/l,dy/l];};
    const seg=(A,B,wa,wb,f0=-1,f1=1)=>{const[nx,ny]=nrm(A,B);x.beginPath();x.moveTo(A[0]+nx*wa*f0,A[1]+ny*wa*f0);x.lineTo(B[0]+nx*wb*f0,B[1]+ny*wb*f0);x.lineTo(B[0]+nx*wb*f1,B[1]+ny*wb*f1);x.lineTo(A[0]+nx*wa*f1,A[1]+ny*wa*f1);x.closePath();};
    const dot=(P2,r)=>{x.beginPath();x.arc(P2[0],P2[1],r,0,2*PI);};
    const ss=o.shortSleeve,wS=18,wE=ss?10:14.5,wW=ss?9:12.5,skin=o.skin||'#fff',sh2=dark?.22:.16;
    const parts=ss?[[()=>seg(E,Hd,wE,wW),skin],[()=>dot(E,wE),skin],[()=>seg(S,[lerp(S[0],E[0],.8),lerp(S[1],E[1],.8)],wS,16),sleeve],[()=>dot(S,wS),sleeve]]
      :[[()=>seg(S,E,wS,wE),sleeve],[()=>dot(E,wE),sleeve],[()=>seg(E,Hd,wE,wW),sleeve],[()=>dot(S,wS),sleeve]];
    x.lineJoin='round';for(const[f]of parts){f();x.lineWidth=K(13);x.strokeStyle=PINK;x.stroke();x.fillStyle=PINK;x.fill();}
    for(const[f,c]of parts){f();x.fillStyle=c;x.fill();}
    if(o.plaid||o.stripes){x.save();x.setLineDash(o.plaid?[10,14]:[12,14]);x.lineCap='butt';x.lineWidth=ss?30:26;x.strokeStyle=o.plaid?'rgba(0,0,0,.22)':o.stripes;x.beginPath();x.moveTo(S[0],S[1]);x.lineTo(ss?lerp(S[0],E[0],.8):E[0],ss?lerp(S[1],E[1],.8):E[1]);if(!ss)x.lineTo(Hd[0],Hd[1]);x.stroke();x.restore();}
    // underside shadow + light rim on top
    x.fillStyle=`rgba(30,15,40,${sh2})`;if(!ss){seg(S,E,wS,wE,.15,1);x.fill();seg(E,Hd,wE,wW,.15,1);x.fill();dot(E,wE*.85);x.fill();}else{seg(S,[lerp(S[0],E[0],.8),lerp(S[1],E[1],.8)],wS,16,.15,1);x.fill();}
    x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=3;x.lineCap='round';for(const[A,B,wa,wb]of ss?[[S,[lerp(S[0],E[0],.75),lerp(S[1],E[1],.75)],wS,16]]:[[S,E,wS,wE],[E,Hd,wE,wW]]){const[nx,ny,ux,uy]=nrm(A,B);x.beginPath();x.moveTo(A[0]-nx*wa*.62+ux*8,A[1]-ny*wa*.62+uy*8);x.lineTo(B[0]-nx*wb*.62-ux*6,B[1]-ny*wb*.62-uy*6);x.stroke();}
    if(!ss){// fabric folds on the inside of the elbow
      const u1=nrm(E,S),u2=nrm(E,Hd),bx=-(u1[2]+u2[2]),by=-(u1[3]+u2[3]),bl=Math.hypot(bx,by);
      if(bl>.35){const qx=bx/bl,qy=by/bl,px2=-qy,py2=qx;x.strokeStyle='rgba(26,18,16,.55)';x.lineWidth=K(3);
        for(const[o2,ln]of[[-2,9],[5,6]]){const cx=exx-qx*o2,cy=eyy-qy*o2;x.beginPath();x.moveTo(cx-px2*ln,cy-py2*ln);x.quadraticCurveTo(cx-qx*3,cy-qy*3,cx+px2*ln,cy+py2*ln);x.stroke();}}
      // cuff band
      const C=[hx2-Math.cos(ang)*26,hy2-Math.sin(ang)*26];seg(C,Hd,13.5,13);x.fillStyle=o.cuff||dk(sleeve,.84);x.fill();x.lineWidth=K(4);x.strokeStyle=PINK;x.stroke();
      if(o.rings){const[nx,ny]=nrm(C,Hd);x.lineWidth=4;x.strokeStyle=o.rings;for(const dd of[-6,-13]){const qx=C[0]+Math.cos(ang)*dd,qy=C[1]+Math.sin(ang)*dd;x.beginPath();x.moveTo(qx-nx*13,qy-ny*13);x.lineTo(qx+nx*13,qy+ny*13);x.stroke();}}
      if(o.patch&&s2<0&&!dark){const qx=lerp(S[0],exx,.4),qy=lerp(S[1],eyy,.4);x.beginPath();x.moveTo(qx-11,qy-12);x.lineTo(qx+11,qy-12);x.lineTo(qx+11,qy+4);x.lineTo(qx,qy+14);x.lineTo(qx-11,qy+4);x.closePath();olf(x,o.patch,3);}}
    else{const M=[lerp(S[0],E[0],.8),lerp(S[1],E[1],.8)],[nx,ny]=nrm(S,M);x.lineWidth=K(5);x.strokeStyle=PINK;x.beginPath();x.moveTo(M[0]-nx*16,M[1]-ny*16);x.lineTo(M[0]+nx*16,M[1]+ny*16);x.stroke();}
    const hk=key.slice(1),pr=p.prop&&(p.propHand||'R')===hk?p.prop:null;
    if(pr&&!dark)pprop(P,x,pr,hx2,hy2,ang,s2);
    // mitten: rounded palm, separated thumb, finger split, light rim; outlined in a slightly lighter ink so hands pop on dark coats
    const HI='#3d2f2b';x.save();x.translate(hx2,hy2);x.rotate(ang);x.lineJoin='round';
    rr(x,-4,-19,50,38,19);x.fillStyle=glove;x.fill();x.lineWidth=K(6);x.strokeStyle=HI;x.stroke();
    x.save();rr(x,-4,-19,50,38,19);x.clip();x.fillStyle='rgba(30,15,40,.18)';x.fillRect(-6,s2>0?4:-24,56,20);x.restore();
    x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=4;x.beginPath();x.moveTo(6,-s2*12);x.quadraticCurveTo(24,-s2*16,38,-s2*10);x.stroke();
    x.strokeStyle=HI;x.lineWidth=K(3);x.beginPath();x.moveTo(26,s2*4);x.quadraticCurveTo(36,s2*3,45,s2*3);x.stroke();
    x.beginPath();x.ellipse(10,-s2*21,10,14,s2*.75,0,2*PI);x.fillStyle=glove;x.fill();x.lineWidth=K(5);x.strokeStyle=HI;x.stroke();
    x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=3;x.beginPath();x.arc(8,-s2*23,5,PI*1.1,PI*1.7);x.stroke();x.restore();
    P['dbgE'+hk]=[...IKD,exx|0,eyy|0];P['hand'+hk]=[hx2+OX,hy2+FOOT];P['elb'+hk]=[exx+OX,eyy+FOOT];P['sh'+hk]=[S[0]+OX,S[1]+FOOT];};
  const sleeve0=typeof o.sleeve==='string'?o.sleeve:coat;
  const rgb=h=>{if(h[0]==='#'&&h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];return h[0]==='#'?[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]:h.match(/[\d.]+/g).map(Number);},lum=h=>{const[r,g2,b]=rgb(h);return(.3*r+.59*g2+.11*b)/255;};
  let gloveC=o.glove||'#5a3a22';{const lg=lum(gloveC),ls=lum(sleeve0);if(Math.abs(lg-ls)<.2){const[r,g2,b]=rgb(gloveC),m=lg<.55?.42:-.35;gloveC=m>0?`rgb(${r+(255-r)*m|0},${g2+(255-g2)*m|0},${b+(255-b)*m|0})`:dk(gloveC,.65);}}   // gloves always contrast with the sleeve
  const SHL=[lerp(222,300+prof*6,pw),lerp(585,592,pw)],SHR=[lerp(378,300-prof*4,pw),lerp(585,588,pw)];   // shoulders (profile: both near the middle)
  const backKey=prof>0?'hL':'hR',armsList=[[-1,'hL',SHL],[1,'hR',SHR]];
  // ---- long hair behind everything
  const headT=()=>{x.translate(300,555+UY+(p.hdrop||0));x.rotate(p.tilt||0);x.scale(hs,hs);x.translate(-300,-555);};
  if(o.hairS==='long'){x.save();headT();const hx=300+turn*10,hy=418,R=136;x.beginPath();x.moveTo(hx-R-12,hy-10);x.bezierCurveTo(hx-R-30,hy+150,hx-R-6,hy+250,hx-R+30,hy+300);x.lineTo(hx+R-30,hy+300);x.bezierCurveTo(hx+R+6,hy+250,hx+R+30,hy+150,hx+R+12,hy-10);x.ellipse(hx,hy-10,R+12,R+10,0,0,PI,true);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=4;for(const s of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.moveTo(hx+s*(R-10-i*16),hy+40);x.quadraticCurveTo(hx+s*(R+8-i*14),hy+170,hx+s*(R-18-i*18),hy+290);x.stroke();}x.restore();}
  if(o.hood){x.save();x.translate(0,UY);blob(x,[[240,560,62],[360,560,62],[300,580,70]],dk(coat,.85),10);x.restore();}
  // ---- legs (stick + knee) and boots
  const legs=()=>{for(const s of[-1,1]){const hipX=300+s*lerp(28,10,pw),hipY=888+UY;let ax=300+s*38,ay=1112,kd=s,tilt=0,f=s*.35,lift=0;
    if(gt){const ph=gt.ph+(s>0?PI:0),fw=Math.sin(ph);lift=Math.max(0,Math.cos(ph))*gt.lift;ax+=gt.d?gt.d*fw*gt.sw:s*6*fw*(gt.w??1);ay-=lift;if(gt.d){kd=gt.d;f=gt.d;tilt=gt.d*(-lift*.006+fw*.08);}else{kd=s;tilt=s*lift*.004;}}
    let [kx,ky,fx,fy]=lik([hipX,hipY],[ax,ay],113,kd);
    if(sit>0){const skx=dir?hipX+dir*96:hipX+s*34,sky=dir?hipY+24:hipY+44,sax=dir?skx+dir*10:hipX+s*42;kx=lerp(kx,skx,sit);ky=lerp(ky,sky,sit);fx=lerp(fx,sax,sit);fy=lerp(fy,1112,sit);if(dir)f=dir;}
    x.lineWidth=K(13);x.strokeStyle=PINK;x.beginPath();x.moveTo(hipX,hipY);x.lineTo(kx,ky);x.lineTo(fx,fy);x.stroke();
    const cs=1-cl(lift/70)*.5-(P._jh||0)*1.4;if(cs>.15){x.fillStyle=`rgba(20,12,10,${.42*cs})`;x.beginPath();x.ellipse(fx+f*10,1158+(P._jh||0)*0,40*cs+6,9*cs+2,0,0,2*PI);x.fill();}
    boot(x,fx,fy,f,o.boot||'#5a3a22',tilt,o.sole);}};
  if(!(sit>.5))legs();
  // ---- torso + clothes (upper body moves with UY)
  if(prof&&pw>=.5){const bk=armsList.find(a=>a[1]===backKey);drawArm(bk[0],bk[1],[bk[2][0],bk[2][1]+UY],pw);}   // far arm: darker, behind the body
  x.save();x.translate(0,UY);if(pw>0){x.translate(300,0);x.scale(1-.16*pw,1);x.translate(-300,0);}
  if(o.shorts){for(const s of[-1,1]){rr(x,300+s*4-(s<0?84:0),tb-30,84,90,14);olf(x,o.shorts,8);}dash(x,[226,tb+48,290,tb+48],'rgba(0,0,0,.25)',2.5);dash(x,[310,tb+48,374,tb+48],'rgba(0,0,0,.25)',2.5);}
  if(o.pencil){rr(x,206,tb-40,188,112,14);olf(x,o.pencil,8);x.fillStyle='rgba(30,15,40,.18)';x.fillRect(340,tb-36,50,104);dash(x,[300,tb+20,300,tb+68],'rgba(0,0,0,.3)',2.5);}
  if(o.skirt){x.beginPath();x.moveTo(214,tb-60);x.lineTo(386,tb-60);x.quadraticCurveTo(440,tb+40,452,tb+92);x.quadraticCurveTo(300,tb+122,148,tb+92);x.quadraticCurveTo(160,tb+40,214,tb-60);x.closePath();olf(x,o.skirtC||coat,9);
    x.save();x.clip();x.fillStyle='rgba(0,0,0,.14)';x.beginPath();x.moveTo(330,tb-60);x.quadraticCurveTo(380,tb+20,400,tb+130);x.lineTo(470,tb+130);x.lineTo(470,tb-60);x.fill();
    x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=4;for(const fx2 of[-80,-30,30,80]){x.beginPath();x.moveTo(300+fx2*.4,tb-10);x.quadraticCurveTo(300+fx2*.9,tb+60,300+fx2*1.25,tb+110);x.stroke();}x.restore();}
  torsoRef();x.fillStyle=coat;x.fill();x.save();x.clip();
  // fabric texture
  x.globalAlpha=.07;x.fillStyle=ppat(x);x.fillRect(150,tt-10,300,tb-tt+20);x.globalAlpha=1;
  if(o.plaid){x.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<9;i++){x.fillRect(180+i*34,tt,12,tb-tt);}for(let j=0;j<12;j++)x.fillRect(180,tt+8+j*34,240,12);x.fillStyle='rgba(255,240,200,.25)';for(let i=0;i<9;i++)x.fillRect(195+i*34,tt,3,tb-tt);}
  if(o.stripes){x.fillStyle=o.stripes;for(let j=0;j<6;j++)x.fillRect(180,tt+70+j*56,240,22);}
  if(o.foil){x.fillStyle='rgba(255,255,255,.45)';for(const[a,w2]of[[150,26],[214,10],[300,34],[376,12]]){x.beginPath();x.moveTo(a,tt);x.lineTo(a+w2,tt);x.lineTo(a+w2+90,tb);x.lineTo(a+90,tb);x.closePath();x.fill();}x.strokeStyle='rgba(60,70,85,.3)';x.lineWidth=4;for(let j=0;j<5;j++){x.beginPath();x.moveTo(190,tt+90+j*60);x.quadraticCurveTo(300,tt+70+j*60,410,tt+92+j*60);x.stroke();}x.fillStyle='#ffc61a';x.fillRect(180,tb-120,240,14);}
  if(o.blouse){x.fillStyle=o.blouse;x.beginPath();x.moveTo(206,tt+30);x.quadraticCurveTo(208,tt,232,tt);x.lineTo(368,tt);x.quadraticCurveTo(392,tt,394,tt+30);x.lineTo(398,tt+170);x.lineTo(202,tt+170);x.closePath();x.fill();
    x.fillStyle=coat;x.beginPath();x.moveTo(206,tt+120);x.quadraticCurveTo(250,tt+150,262,tt+100);x.lineTo(338,tt+100);x.quadraticCurveTo(350,tt+150,394,tt+120);x.lineTo(420,tb);x.lineTo(180,tb);x.closePath();x.fill();x.lineWidth=K(6);x.strokeStyle=PINK;x.stroke();
    x.strokeStyle='rgba(0,0,0,.2)';x.lineWidth=3;for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*20,tt+30);x.lineTo(300+s*28,tt+96);x.stroke();}}
  if(o.shirt&&!o.labcoat){x.beginPath();x.moveTo(255,tt);x.lineTo(300,tt+110);x.lineTo(345,tt);x.closePath();x.fillStyle=o.shirt;x.fill();}
  if(o.labcoat){x.beginPath();x.moveTo(250,tt);x.lineTo(300,tt+170);x.lineTo(350,tt);x.closePath();x.fillStyle=o.shirt;x.fill();
    x.lineWidth=K(6);x.strokeStyle=PINK;x.beginPath();x.moveTo(300,tt+170);x.lineTo(300,tb);x.stroke();x.fillStyle='rgba(0,0,0,.08)';x.fillRect(300,tt+170,8,tb);
    if(o.shirt&&!o.tie){x.beginPath();x.moveTo(272,tt);x.quadraticCurveTo(300,tt+40,328,tt);x.lineWidth=K(5);x.stroke();}}
  if(o.overalls){x.fillStyle=o.overalls;x.beginPath();x.moveTo(236,tt+130);x.lineTo(364,tt+130);x.lineTo(366,tt+230);x.quadraticCurveTo(420,tt+226,430,tt+240);x.lineTo(430,tb+10);x.lineTo(170,tb+10);x.lineTo(170,tt+240);x.quadraticCurveTo(180,tt+226,234,tt+230);x.closePath();x.fill();x.lineWidth=K(6);x.strokeStyle=PINK;x.stroke();
    x.globalAlpha=.12;x.fillStyle=ppat(x);x.fill();x.globalAlpha=1;dash(x,[246,tt+142,354,tt+142,354,tt+220,246,tt+220,246,tt+142],'rgba(255,215,120,.85)',3);
    pocket(x,262,tt+160,76,52,dk(o.overalls,.92),{stitchC:'rgba(255,215,120,.85)',buttons:'#d9d4cc'});
    for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*92,tt-6);x.lineTo(300+s*92+s*14,tt-6);x.lineTo(300+s*62+s*14,tt+140);x.lineTo(300+s*62-s*12,tt+140);x.closePath();olf(x,o.overalls,6);
      x.beginPath();x.arc(300+s*60,tt+142,11,0,2*PI);olf(x,'#d9d4cc',4);}}
  if(o.vest){x.fillStyle=o.vest;x.beginPath();x.moveTo(206,tt+10);x.lineTo(262,tt);x.lineTo(286,tt+150);x.lineTo(314,tt+150);x.lineTo(338,tt);x.lineTo(394,tt+10);x.lineTo(430,tb+10);x.lineTo(170,tb+10);x.closePath();x.fill();x.lineWidth=K(6);x.strokeStyle=PINK;x.stroke();
    for(const yy of[tt+200,tt+272]){x.beginPath();x.rect(170,yy,260,24);x.fillStyle='#e3e8ee';x.fill();x.lineWidth=K(4);x.stroke();x.fillStyle='rgba(255,255,255,.7)';x.fillRect(170,yy+5,260,4);}
    for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*58,tt);x.lineTo(300+s*80,tt);x.lineTo(300+s*44,tt+200);x.lineTo(300+s*24,tt+200);x.closePath();x.fillStyle='#e3e8ee';x.fill();x.lineWidth=K(4);x.stroke();}}
  if(o.zip){x.lineWidth=K(5);x.strokeStyle=PINK;x.beginPath();x.moveTo(300,tt+150);x.lineTo(300,tb);x.stroke();x.strokeStyle='#c7c7c7';x.lineWidth=2;for(let yy=tt+156;yy<tb;yy+=9){x.beginPath();x.moveTo(295,yy);x.lineTo(305,yy);x.stroke();}
    rr(x,293,tt+176,14,24,4);olf(x,'#c7c7c7',3);}
  if(o.collar==='mandarin'){x.beginPath();x.rect(236,tt-6,128,34);olf(x,o.coat,6);}
  if(o.kerchief){x.beginPath();x.moveTo(250,tt+10);x.quadraticCurveTo(300,tt+60,350,tt+10);x.lineTo(350,tt+34);x.quadraticCurveTo(300,tt+80,250,tt+34);x.closePath();olf(x,o.kerchief,5);
    x.beginPath();x.moveTo(300,tt+56);x.lineTo(270,tt+130);x.lineTo(300,tt+116);x.lineTo(330,tt+130);x.closePath();olf(x,o.kerchief,5);x.beginPath();x.arc(300,tt+58,12,0,2*PI);olf(x,dk(o.kerchief,.85),4);}
  if(o.dbl){for(const s of[-1,1])for(const by of[tt+90,tt+160,tt+230]){x.beginPath();x.arc(300+s*44,by,10,0,2*PI);olf(x,o.dbl,4);x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.arc(300+s*44-3,by-3,3,0,2*PI);x.fill();}
    if(!o.lapel){x.lineWidth=K(5);x.strokeStyle='rgba(0,0,0,.35)';x.beginPath();x.moveTo(236,tt+28);x.quadraticCurveTo(330,tt+60,346,tt+290);x.stroke();}}
  if(o.tie){x.beginPath();x.moveTo(300,tt+8);x.lineTo(284,tt+30);x.lineTo(294,tt+124);x.lineTo(300,tt+136);x.lineTo(306,tt+124);x.lineTo(316,tt+30);x.closePath();olf(x,o.tie,5);
    x.beginPath();x.moveTo(288,tt+6);x.lineTo(312,tt+6);x.lineTo(306,tt+30);x.lineTo(294,tt+30);x.closePath();olf(x,dk(o.tie,.85),4);x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=4;x.beginPath();x.moveTo(292,tt+50);x.lineTo(308,tt+66);x.moveTo(294,tt+80);x.lineTo(306,tt+92);x.stroke();}
  if(o.collar==='point'){for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*58,tt-6);x.lineTo(300+s*6,tt+12);x.lineTo(300+s*34,tt+56);x.closePath();olf(x,o.collarC||o.shirt||'#fff',5);}}
  if(o.collar==='round'){for(const s of[-1,1]){x.beginPath();x.moveTo(300,tt+4);x.quadraticCurveTo(300+s*10,tt+52,300+s*50,tt+40);x.quadraticCurveTo(300+s*70,tt+20,300+s*62,tt-6);x.closePath();olf(x,o.collarC,5);}}
  if(o.lapel){const lc=o.labcoat?o.coat:dk(coat,.92),lb=o.labcoat?170:150;for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*62,tt-4);x.lineTo(300+s*4,tt+lb);x.lineTo(300+s*28,tt+lb-50);x.lineTo(300+s*58,tt+70);x.lineTo(300+s*76,tt+56);x.lineTo(300+s*90,tt);x.closePath();olf(x,lc,6);}}
  if(o.pocketSq){x.beginPath();x.rect(326,tt+100,48,10);olf(x,dk(coat,.85),4);x.beginPath();x.moveTo(330,tt+100);x.lineTo(340,tt+84);x.lineTo(352,tt+98);x.lineTo(362,tt+82);x.lineTo(370,tt+100);x.closePath();olf(x,o.pocketSq,4);}
  if(o.chestPockets)for(const s of[-1,1])pocket(x,300+s*58-30,tt+80,60,64,dk(coat,1.06),o);
  if(o.pens){for(const[i,c2]of[[0,'#2e6fd8'],[1,'#d23b30'],[2,'#222']]){x.beginPath();x.rect(330+i*12,tt+96-(i%2)*8,8,40);olf(x,c2,3);}x.beginPath();x.rect(322,tt+120,56,46);olf(x,dk(coat,.95),5);dash(x,[328,tt+130,372,tt+130],'rgba(0,0,0,.25)',2);}
  if(o.tag){rr(x,236,tt+130,50,24,4);olf(x,'#ffffff',4);x.fillStyle='#2e6fd8';x.fillRect(236,tt+130,50,7);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(244,tt+143,32,4);}
  if(o.flaps){for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*44,tt+262);x.lineTo(300+s*96,tt+262);x.lineTo(300+s*98,tt+284);x.lineTo(300+s*42,tt+284);x.closePath();olf(x,dk(coat,.9),5);}}
  if(o.kangaroo){x.beginPath();x.moveTo(236,tb-150);x.lineTo(364,tb-150);x.lineTo(392,tb-62);x.lineTo(208,tb-62);x.closePath();olf(x,dk(coat,.93),6);dash(x,[246,tb-138,354,tb-138],'rgba(255,255,255,.4)',2.5);
    x.beginPath();x.rect(170,tb-46,260,50);olf(x,dk(coat,.88),6);}
  if(o.strings){for(const s of[-1,1]){x.lineWidth=K(8);x.strokeStyle=PINK;x.beginPath();x.moveTo(300+s*22,tt+4);x.quadraticCurveTo(300+s*28,tt+70,300+s*20,tt+120);x.stroke();x.lineWidth=4;x.strokeStyle='#f4efe4';x.stroke();
    x.beginPath();x.rect(300+s*20-5,tt+116,10,16);olf(x,'#cfcfcf',3);}}
  if(o.buttons&&!o.dbl){const bs=o.blouse?[tt+50,tt+80]:[tt+170,tt+215,tt+260];for(const by of bs){x.beginPath();x.arc(300,by,o.blouse?6:9,0,2*PI);olf(x,o.buttons,3);}}
  if(o.badge){const bx=o.chestPockets?358:355,by=o.chestPockets?tt+70:tt+75;x.beginPath();for(let i=0;i<10;i++){const r=i%2?11:24,a=i*PI/5-PI/2;x.lineTo(bx+Math.cos(a)*r,by+Math.sin(a)*r);}x.closePath();olf(x,o.badge,4);x.beginPath();x.arc(bx,by,7,0,2*PI);x.fillStyle=dk(o.badge,.75);x.fill();}
  if(o.nameBar){rr(x,214,tt+60,52,14,3);olf(x,'#e8c14a',3);}
  if(o.stetho){x.lineWidth=K(12);x.strokeStyle=PINK;const st=()=>{x.beginPath();x.moveTo(256,tt+2);x.bezierCurveTo(240,tt+100,262,tt+170,300,tt+178);x.bezierCurveTo(338,tt+170,360,tt+100,344,tt+2);x.stroke();x.beginPath();x.moveTo(300,tt+178);x.quadraticCurveTo(318,tt+220,356,tt+226);x.stroke();};
    st();x.lineWidth=5;x.strokeStyle='#3b4a5a';st();x.beginPath();x.arc(362,tt+228,15,0,2*PI);olf(x,'#cfd6de',5);x.beginPath();x.arc(362,tt+228,6,0,2*PI);x.fillStyle='#8a96a3';x.fill();}
  if(o.knit){x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=3;for(let xx=196;xx<410;xx+=12){x.beginPath();x.moveTo(xx,tt+10);x.lineTo(xx,tb);x.stroke();}x.fillStyle=dk(coat,.88);x.fillRect(180,tb-34,240,34);x.strokeStyle='rgba(0,0,0,.18)';for(let xx=186;xx<420;xx+=9){x.beginPath();x.moveTo(xx,tb-32);x.lineTo(xx,tb);x.stroke();}
    x.lineWidth=K(5);x.strokeStyle=PINK;x.beginPath();x.moveTo(300,tt+110);x.lineTo(300,tb);x.stroke();for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*40,tt-2);x.lineTo(300,tt+110);x.stroke();}}
  if(o.webbing){for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*70,tt-6);x.lineTo(300+s*92,tt-6);x.lineTo(300-s*40,tb-60);x.lineTo(300-s*64,tb-60);x.closePath();olf(x,o.webbing,5);dash(x,[300+s*80,tt+4,300-s*52,tb-66],'rgba(255,255,255,.25)',2);}
    rr(x,284,tt+150,32,30,5);olf(x,'#8f979f',4);}
  if(o.panel){rr(x,248,tt+120,104,74,10);olf(x,'#cfd6de',6);for(const[i,c2]of[[0,'#e53935'],[1,'#ffc61a'],[2,'#2e6fd8']]){x.beginPath();x.arc(268+i*30,tt+142,9,0,2*PI);olf(x,c2,3);}x.fillStyle='#3b4a5a';x.fillRect(262,tt+164,76,14);x.fillStyle='#8fe0ff';x.fillRect(266,tt+167,40,8);
    for(const s of[-1,1]){x.lineWidth=K(10);x.strokeStyle=PINK;x.beginPath();x.moveTo(300+s*52,tt+160);x.quadraticCurveTo(300+s*96,tt+200,300+s*80,tt+260);x.stroke();x.lineWidth=5;x.strokeStyle='#9aa4ae';x.stroke();}}
  if(o.flagPatch){x.beginPath();x.arc(232,tt+70,20,0,2*PI);olf(x,'#2e6fd8',4);x.fillStyle='#fff';x.fillRect(216,tt+66,32,8);x.fillStyle='#e53935';x.beginPath();x.arc(232,tt+70,6,0,2*PI);x.fill();}
  if(o.wings){x.save();x.translate(240,tt+80);x.beginPath();x.moveTo(-44,-4);x.quadraticCurveTo(-20,-16,-6,-4);x.lineTo(6,-4);x.quadraticCurveTo(20,-16,44,-4);x.quadraticCurveTo(24,4,8,4);x.lineTo(-8,4);x.quadraticCurveTo(-24,4,-44,-4);x.closePath();olf(x,o.wings,3);x.beginPath();x.arc(0,0,7,0,2*PI);olf(x,'#1f2a44',3);x.restore();}
  if(o.sash){x.beginPath();x.rect(160,tb-104,280,50);olf(x,o.sash,6);x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=4;for(const k of[-90,-74]){x.beginPath();x.moveTo(170,tb+k);x.quadraticCurveTo(300,tb+k+14,430,tb+k);x.stroke();}for(const[a,b]of[[214,22],[238,-6]]){x.beginPath();x.moveTo(236,tb-76);x.lineTo(a-14,tb-18+b);x.lineTo(a+20,tb-12+b);x.lineTo(250,tb-72);x.closePath();olf(x,o.sash,5);}x.beginPath();x.arc(242,tb-80,17,0,2*PI);olf(x,dk(o.sash,.85),5);}   // tied waist sash
  if(o.belt){x.beginPath();x.rect(160,tb-72,280,28);olf(x,o.belt,5);dash(x,[170,tb-58,430,tb-58],'rgba(255,255,255,.2)',2);rr(x,282,tb-76,36,36,5);olf(x,'#d9b54a',4);x.fillStyle=o.belt;x.fillRect(292,tb-66,16,16);
    if(o.pouch){rr(x,206,tb-82,40,52,7);olf(x,dk(o.belt,1.15),5);rr(x,350,tb-90,30,60,8);olf(x,'#222',5);x.fillStyle='#d23b30';x.fillRect(360,tb-84,10,6);}}
  if(o.beltThin){x.beginPath();x.rect(160,tb-64,280,16);olf(x,o.beltThin,4);x.beginPath();x.rect(290,tb-68,20,24);olf(x,'#e8c14a',3);}
  if(o.stitch){dash(x,[200,tb-14,400,tb-14]);dash(x,[214,tt+40,206,tb-30],'rgba(255,255,255,.35)');}
  if(o.stains){for(const[a,b,r]of[[240,tt+250,9],[352,tt+210,6],[262,tt+300,5]]){x.fillStyle='rgba(160,110,60,.35)';x.beginPath();x.ellipse(a,b,r*1.4,r,.4,0,2*PI);x.fill();}}
  // cel shadow on the right side + soft hatching in it, light rim on the left
  if(o.shade!==false){const g1=x.createLinearGradient(318,0,412,0);g1.addColorStop(0,'rgba(30,15,40,0)');g1.addColorStop(.45,'rgba(30,15,40,.13)');g1.addColorStop(1,'rgba(30,15,40,.24)');x.fillStyle=g1;x.fillRect(318,tt-10,110,tb-tt+20);
    const g2=x.createLinearGradient(0,tt,0,tt+46);g2.addColorStop(0,'rgba(30,15,40,.2)');g2.addColorStop(1,'rgba(30,15,40,0)');x.fillStyle=g2;x.fillRect(170,tt,260,46);
    const g3=x.createLinearGradient(190,0,236,0);g3.addColorStop(0,'rgba(255,255,255,.3)');g3.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g3;x.fillRect(180,tt+20,56,tb-tt-40);
    x.strokeStyle='rgba(0,0,0,.07)';x.lineWidth=2;for(let yy=tt+20;yy<tb;yy+=12){x.beginPath();x.moveTo(370,yy);x.lineTo(420,yy+30);x.stroke();}
    const gg=x.createLinearGradient(0,tb-60,0,tb);gg.addColorStop(0,'rgba(0,0,0,0)');gg.addColorStop(1,'rgba(0,0,0,.14)');x.fillStyle=gg;x.fillRect(150,tb-60,300,60);}
  x.restore();torsoRef();x.lineWidth=K(12);x.strokeStyle=PINK;x.stroke();
  if(o.ring){rr(x,226,tt-22,148,34,14);olf(x,'#b8c0c8',7);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(240,tt-16,60,6);}
  if(o.apron){x.beginPath();x.moveTo(214,tt+190);x.lineTo(386,tt+190);x.lineTo(398,tb+90);x.quadraticCurveTo(300,tb+100,202,tb+90);x.closePath();olf(x,o.apron,8);x.save();x.clip();x.fillStyle='rgba(30,15,40,.1)';x.fillRect(350,tt+190,60,400);
    if(o.stains){x.fillStyle='rgba(170,110,60,.35)';x.beginPath();x.ellipse(270,tb+20,14,9,.3,0,2*PI);x.fill();x.beginPath();x.ellipse(340,tb-40,8,6,0,0,2*PI);x.fill();}x.restore();
    if(o.wheat){x.save();x.translate(300,tb-62);x.lineCap='round';x.lineWidth=4;x.strokeStyle='#b5752a';x.beginPath();x.moveTo(0,10);x.lineTo(0,-60);x.stroke();for(let i=0;i<4;i++)for(const s of[-1,1]){x.beginPath();x.ellipse(s*10,-14-i*14,6,11,s*.6,0,2*PI);olf(x,'#f0b23c',3);}x.restore();}   // wheat ear on the apron bib
    rr(x,256,tb-40,88,50,8);olf(x,o.apron,5);dash(x,[262,tb-30,338,tb-30],'rgba(0,0,0,.25)',2);
    x.lineWidth=K(7);x.strokeStyle=PINK;x.beginPath();x.moveTo(214,tt+194);x.quadraticCurveTo(196,tt+200,188,tt+232);x.stroke();}
  if(sit>.5){x.translate(0,-UY);legs();x.translate(0,UY);}   // seated legs come toward camera: in front of the torso
  x.restore();
  // ---- head
  x.save();headT();
  const hx=300,hy=418,R=136,skin=o.skin||'#ffffff';
  if(o.hairS==='side'){blob(x,[[hx-R+4,hy-40,34],[hx-R-6,hy-6,30],[hx-R+14,hy-74,26],[hx+R-4,hy-40,34],[hx+R+6,hy-6,30],[hx+R-14,hy-74,26]],o.hair,9);}
  if(o.hairS==='bun'){x.beginPath();x.arc(hx,hy-R-10,44,0,2*PI);olf(x,o.hair,9);}
  if(o.hairS!=='long'&&o.cap!=='hard')for(const s of[-1,1]){const ex0=hx+s*(R-6)-turn*12;x.beginPath();x.ellipse(ex0,hy+18,22,26,0,0,2*PI);olf(x,skin,8);x.strokeStyle='rgba(26,18,16,.45)';x.lineWidth=K(3);x.beginPath();x.arc(ex0+s*4,hy+18,11,s>0?-PI*.5:PI*.5,s>0?PI*.5:PI*1.5);x.stroke();}
  x.beginPath();x.ellipse(hx,hy,R,R*.93,0,0,2*PI);olf(x,skin,11);
  x.save();x.clip();x.filter='blur(6px)';x.fillStyle='rgba(40,30,60,.1)';x.beginPath();x.ellipse(hx-30+turn*40,hy-10,R,R*.98,0,0,2*PI);x.rect(-100,0,800,1200);x.fill('evenodd');x.filter='none';x.restore();
  const lk=p.look||[0,0],ex=hx+turn*40+lk[0]*16,ey=hy+6+lk[1]*10,eg=46*(1-.16*Math.abs(turn));
  // beard sits under the face features
  if(o.beard){x.beginPath();x.moveTo(ex-R*.78,ey+4);x.bezierCurveTo(ex-R*.8,ey+130,ex-50,hy+R+40,ex,hy+R+46);x.bezierCurveTo(ex+50,hy+R+40,ex+R*.8,ey+130,ex+R*.78,ey+4);x.bezierCurveTo(ex+R*.6,ey+70,ex+40,ey+96,ex,ey+96);x.bezierCurveTo(ex-40,ey+96,ex-R*.6,ey+70,ex-R*.78,ey+4);x.closePath();olf(x,o.beard,8);
    x.strokeStyle='rgba(0,0,0,.14)';x.lineWidth=3;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(ex+i*22,ey+110);x.quadraticCurveTo(ex+i*24,ey+130,ex+i*20,ey+150);x.stroke();}}
  if(o.stubble){x.fillStyle='rgba(60,50,60,.16)';x.beginPath();x.ellipse(ex,ey+80,72,34,0,0,PI);x.fill();}
  // eyes
  const eyes=p.eyes||'open',bl=p.blink&&eyes!=='heart'&&eyes!=='star'&&eyes!=='coin'&&eyes!=='happy'&&eyes!=='closed';
  for(const s of[-1,1]){const cx=ex+s*eg,es=1+s*turn*.08;x.save();x.translate(cx,ey);x.scale(es,es);
    x.lineWidth=K(8);x.strokeStyle=PINK;
    if(bl){x.beginPath();x.moveTo(-14,2);x.quadraticCurveTo(0,6,14,2);x.stroke();}
    else if(eyes==='happy'){x.beginPath();x.arc(0,8,15,PI*1.12,PI*1.88);x.stroke();}
    else if(eyes==='closed'){x.beginPath();x.arc(0,-6,15,PI*.15,PI*.85);x.stroke();}
    else if(eyes==='star'){x.beginPath();for(let i=0;i<10;i++){const r=i%2?12:28,a=i*PI/5-PI/2+.12*Math.sin((P._t||0)*6)*s;x.lineTo(Math.cos(a)*r,-2+Math.sin(a)*r);}x.closePath();olf(x,'#ffc928',5);x.fillStyle='#fff';x.beginPath();x.arc(-5,-9,4,0,2*PI);x.fill();}
    else if(eyes==='coin'){const w=Math.max(.25,Math.abs(Math.cos((P._t||0)*3+s)));x.scale(.6+.4*w,1);x.beginPath();x.arc(0,-3,27,0,2*PI);olf(x,'#ffc928',6);x.lineWidth=3.5;x.strokeStyle='#a86a08';x.beginPath();x.arc(0,-3,19,0,2*PI);x.stroke();x.fillStyle='#a86a08';x.font='900 28px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('$',0,-2);x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.ellipse(-11,-15,6,4,-.7,0,2*PI);x.fill();}   // greedy: gold coin eyes
    else if(eyes==='heart'){const k=1+.12*Math.sin((P._t||0)*9);x.scale(k,k);x.beginPath();x.moveTo(0,24);x.bezierCurveTo(-46,-6,-26,-40,0,-18);x.bezierCurveTo(26,-40,46,-6,0,24);x.closePath();olf(x,'#ff2d55',6);x.fillStyle='#fff';x.beginPath();x.ellipse(-11,-12,5,7,.6,0,2*PI);x.fill();}   // in love: beating hearts
    else if(eyes==='x'){x.beginPath();x.moveTo(-12,-12);x.lineTo(12,12);x.moveTo(12,-12);x.lineTo(-12,12);x.stroke();}
    else if(eyes==='wide'){x.beginPath();x.arc(0,-4,24,0,2*PI);olf(x,'#fff',6);x.fillStyle=PINK;x.beginPath();x.arc(lk[0]*5,-2+lk[1]*4,9,0,2*PI);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(lk[0]*5+3,-5,3,0,2*PI);x.fill();}
    else{const sad=eyes==='sad',ry=sad?12:14;x.fillStyle=PINK;x.beginPath();x.ellipse(lk[0]*3,lk[1]*3,10,ry,0,0,2*PI);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(3+lk[0]*3,-5+lk[1]*3,sad?4.5:3.5,0,2*PI);x.fill();
      if(eyes==='smug'){x.fillStyle=skin;x.fillRect(-17,-24,34,23);x.beginPath();x.moveTo(-20,-1);x.quadraticCurveTo(0,-5,20,-1);x.lineWidth=K(8);x.stroke();}
      if(o.lash){x.lineWidth=K(4);x.beginPath();x.moveTo(s*9,-12);x.lineTo(s*20,-20);x.stroke();}}
    x.restore();}
  // brows
  const brow=p.brow||(eyes==='angry'?'angry':eyes==='sad'?'sad':(p.brows?'up':(o.browAlways?'up':null)));
  if(brow){x.lineWidth=K(8);x.strokeStyle=PINK;x.lineCap='round';const ra=(p.brows||0)*10;
    for(const s of[-1,1]){const cx=ex+s*eg,by=ey-34-ra;x.beginPath();
      if(brow==='angry'){x.moveTo(cx+s*20,by-8);x.lineTo(cx-s*14,by+10);}
      else if(brow==='sad'){x.moveTo(cx+s*18,by+8);x.lineTo(cx-s*14,by-8);}
      else{x.moveTo(cx-16,by+2);x.quadraticCurveTo(cx,by-8,cx+16,by+2);}
      x.stroke();}}
  // cheeks: blush, freckles
  const bA=o.blush===false?0:.3+(p.blush||0)*.5+(o.blushS||0)*.2;
  if(bA>0){x.fillStyle=`rgba(255,110,120,${bA})`;for(const s of[-1,1]){x.beginPath();x.ellipse(ex+s*70*(1-.12*Math.abs(turn)),ey+38,20,11,0,0,2*PI);x.fill();}
    if(p.blush>.3){x.strokeStyle=`rgba(220,60,80,${p.blush*.7})`;x.lineWidth=3;for(const s of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.moveTo(ex+s*70-12+i*10,ey+30);x.lineTo(ex+s*70-18+i*10,ey+44);x.stroke();}}}
  if(o.freckles){x.fillStyle='rgba(150,80,40,.55)';for(const s of[-1,1])for(const[a,b]of[[60,26],[74,32],[66,40],[82,24]]){x.beginPath();x.arc(ex+s*a,ey+b,2.6,0,2*PI);x.fill();}}
  // mouth
  const mo=cl(p.mouth||0),smi=p.frown?-.8:(p.smile??.6),my=ey+62,mx=ex+turn*6,mw=(34+smi*8)*(1-.1*Math.abs(turn)),ms=p.mouthS||(mo<.08?'line':'D');
  x.lineCap='round';x.lineJoin='round';
  if(ms==='O'){const r=12+mo*16;x.beginPath();x.ellipse(mx,my+12,r*.8,r,0,0,2*PI);olf(x,'#6a1a1a',6);x.fillStyle='#e5646b';x.beginPath();x.ellipse(mx,my+12+r*.5,r*.45,r*.3,0,0,2*PI);x.fill();}
  else if(ms==='teeth'){const w2=40,h2=18+mo*10;rr(x,mx-w2,my-h2/2,w2*2,h2,8);olf(x,'#ffffff',6);x.lineWidth=K(3);x.strokeStyle=PINK;x.beginPath();x.moveTo(mx-w2+4,my);x.lineTo(mx+w2-4,my);for(let i=-2;i<=2;i++){x.moveTo(mx+i*14,my-h2/2+2);x.lineTo(mx+i*14,my+h2/2-2);}x.stroke();}
  else if(ms==='flat'){x.lineWidth=K(7);x.strokeStyle=PINK;x.beginPath();x.moveTo(mx-26,my+4);x.lineTo(mx+26,my+4);x.stroke();}
  else if(ms==='wavy'){x.lineWidth=K(7);x.strokeStyle=PINK;x.beginPath();x.moveTo(mx-30,my+8);for(let i=1;i<=6;i++)x.lineTo(mx-30+i*10,my+8+(i%2?-6:6));x.stroke();}
  else if(ms==='line'){x.lineWidth=K(o.lips?8:7);x.strokeStyle=o.lips||PINK;x.beginPath();x.moveTo(mx-mw,my-smi*6);x.quadraticCurveTo(mx,my+smi*22,mx+mw,my-smi*6-(p.smirk||0)*12);x.stroke();}
  else{if(smi<0){x.beginPath();x.moveTo(mx-mw,my+14+mo*20);x.quadraticCurveTo(mx,my-10-mo*30,mx+mw,my+14+mo*20);x.closePath();olf(x,'#7a1f1f',6);}
    else{const wd=mw*(1+smi*.25);x.beginPath();x.moveTo(mx-wd,my-4);x.quadraticCurveTo(mx,my-6,mx+wd,my-4-(p.smirk||0)*8);x.quadraticCurveTo(mx+wd*.8,my+16+mo*40,mx,my+18+mo*42);x.quadraticCurveTo(mx-wd*.8,my+16+mo*40,mx-wd,my-4);x.closePath();olf(x,'#7a1f1f',6);
    x.save();x.clip();x.fillStyle='#e5646b';x.beginPath();x.ellipse(mx,my+22+mo*42,wd*.55,14+mo*9,0,0,2*PI);x.fill();x.fillStyle='#fff';x.fillRect(mx-wd,my-8,wd*2,10+mo*3);x.restore();}}
  if(o.must){x.beginPath();x.moveTo(ex,my-14);x.bezierCurveTo(ex-30,my-30,ex-70,my-18,ex-74,my+6);x.bezierCurveTo(ex-46,my-2,ex-22,my-4,ex,my-8);x.bezierCurveTo(ex+22,my-4,ex+46,my-2,ex+74,my+6);x.bezierCurveTo(ex+70,my-18,ex+30,my-30,ex,my-14);olf(x,o.must,6);}
  if(o.glasses){x.lineWidth=K(7);x.strokeStyle=PINK;for(const s of[-1,1]){x.beginPath();x.arc(ex+s*eg,ey,30,0,2*PI);x.stroke();x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=3;x.beginPath();x.arc(ex+s*eg,ey,22,PI*1.15,PI*1.4);x.stroke();x.lineWidth=K(7);x.strokeStyle=PINK;}x.beginPath();x.moveTo(ex-16,ey-4);x.quadraticCurveTo(ex,ey-12,ex+16,ey-4);x.stroke();}
  if(o.eyepatch&&p.eyes!=='coin'){const cx=ex-eg;x.lineCap='round';x.lineWidth=K(8);x.strokeStyle=PINK;x.beginPath();x.moveTo(hx-R+6,hy-6);x.lineTo(cx,ey-16);x.lineTo(hx+R*.8,hy-84);x.stroke();x.beginPath();x.moveTo(cx-34,ey-22);x.quadraticCurveTo(cx,ey-36,cx+34,ey-26);x.quadraticCurveTo(cx+34,ey+26,cx,ey+32);x.quadraticCurveTo(cx-34,ey+24,cx-34,ey-22);x.closePath();olf(x,'#2a2430',6);x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=4;x.beginPath();x.moveTo(cx-20,ey-14);x.quadraticCurveTo(cx,ey-22,cx+18,ey-16);x.stroke();}
  // sweat drop, tears
  if(p.sweat>.05){const a=cl(p.sweat),sx=hx+R*.72,sy=hy-40+((P._t||0)*40%30);x.save();x.globalAlpha=a;x.beginPath();x.moveTo(sx,sy-24);x.quadraticCurveTo(sx+16,sy,sx,sy+10);x.quadraticCurveTo(sx-16,sy,sx,sy-24);olf(x,'#8fd3ff',5);x.fillStyle='#fff';x.beginPath();x.arc(sx-3,sy,3,0,2*PI);x.fill();x.restore();}
  if(p.tears>.05){const a=cl(p.tears);x.save();x.globalAlpha=a;for(const s of[-1,1]){const cx=ex+s*eg;x.fillStyle='#8fd3ff';x.strokeStyle=PINK;x.lineWidth=K(4);x.beginPath();x.moveTo(cx-6,ey+10);x.quadraticCurveTo(cx-10,ey+60,cx-4,ey+80*a+20);x.lineTo(cx+6,ey+80*a+20);x.quadraticCurveTo(cx+10,ey+60,cx+6,ey+10);x.closePath();x.fill();x.stroke();
    const dy2=((P._t||0)*90+s*20)%60;x.beginPath();x.arc(cx+s*16,ey+40+dy2,6,0,2*PI);x.fill();x.stroke();}x.restore();}
  if(o.earring){for(const s of[-1,1]){x.beginPath();x.arc(hx+s*(R-4),hy+40,7,0,2*PI);olf(x,o.earring,3);}}
  // hair (front) + hats
  const hX=hx+turn*8;
  if(o.hairS==='short'||o.hairS==='bun'||(o.hair&&!o.hairS)){x.beginPath();x.moveTo(hX-R+4,hy-30);x.bezierCurveTo(hX-R+10,hy-R-30,hX+R-10,hy-R-40,hX+R-2,hy-30);x.bezierCurveTo(hX+80,hy-80,hX+30,hy-70,hX,hy-88);x.bezierCurveTo(hX-40,hy-70,hX-80,hy-80,hX-R+4,hy-30);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=4;x.beginPath();x.moveTo(hX-60,hy-110);x.quadraticCurveTo(hX,hy-130,hX+60,hy-110);x.stroke();}
  if(o.hairS==='long'){x.beginPath();x.moveTo(hX-R-4,hy+10);x.bezierCurveTo(hX-R,hy-R-20,hX+R,hy-R-36,hX+R+4,hy+10);x.bezierCurveTo(hX+R-30,hy-50,hX+60,hy-80,hX+20,hy-100);x.bezierCurveTo(hX-20,hy-60,hX-90,hy-60,hX-R-4,hy+10);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=4;x.beginPath();x.moveTo(hX-70,hy-108);x.quadraticCurveTo(hX-10,hy-136,hX+50,hy-118);x.stroke();}
  if(o.hairS==='side'){x.strokeStyle=o.hair;x.lineWidth=5;for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(hx-80+i*6,hy-R+30+Math.abs(i)*3);x.quadraticCurveTo(hx+i*10,hy-R-6,hx+70+i*8,hy-R+34);x.stroke();}}
  if(o.hairS==='spiky'||o.hairS==='messy'){const n=o.hairS==='spiky'?11:9;x.beginPath();x.moveTo(hX-R+2,hy-24);for(let i=0;i<=n;i++){const a=PI*1.04+(i/n)*PI*.92,r1=R+(i%2?(o.hairS==='spiky'?46:30):6)+(o.hairS==='messy'?(i*13%17):0);x.lineTo(hX+Math.cos(a)*r1*1.02,hy-10+Math.sin(a)*r1*.95);}x.lineTo(hX+R-2,hy-24);x.bezierCurveTo(hX+70,hy-70,hX+20,hy-96,hX-10,hy-80);x.bezierCurveTo(hX-60,hy-100,hX-100,hy-60,hX-R+2,hy-24);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=4;x.beginPath();x.moveTo(hX-50,hy-120);x.quadraticCurveTo(hX,hy-140,hX+50,hy-122);x.stroke();}
  if(o.goggles){x.beginPath();x.rect(hx-R+2,hy-108,2*R-4,22);olf(x,'#3a3a44',6);rr(x,hX-96,hy-128,192,58,26);olf(x,'#bfe6f5',8);x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(hX-50,hy-112,26,7,-.2,0,2*PI);x.fill();
    x.lineWidth=K(5);x.strokeStyle=PINK;x.beginPath();x.moveTo(hX,hy-128);x.lineTo(hX,hy-70);x.stroke();}
  const cap=o.cap,cc=o.capC;
  if(cap==='helmet'){x.beginPath();x.moveTo(hX-R-14,hy-44);x.bezierCurveTo(hX-R-6,hy-240,hX+R+6,hy-240,hX+R+14,hy-44);x.quadraticCurveTo(hX,hy-64,hX-R-14,hy-44);x.closePath();olf(x,cc,9);
    x.save();x.clip();x.strokeStyle='rgba(30,30,10,.3)';x.lineWidth=3;for(let i=-10;i<10;i++){x.beginPath();x.moveTo(hX+i*26,hy-230);x.lineTo(hX+i*26+90,hy-40);x.moveTo(hX+i*26+90,hy-230);x.lineTo(hX+i*26,hy-40);x.stroke();}
    x.fillStyle='rgba(0,0,0,.16)';x.beginPath();x.ellipse(hX+80,hy-120,70,100,0,0,2*PI);x.fill();x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.ellipse(hX-60,hy-170,30,14,-.4,0,2*PI);x.fill();x.restore();
    x.beginPath();x.rect(hX-R-4,hy-92,2*R+8,18);olf(x,dk(cc,.85),5);x.lineWidth=K(6);x.strokeStyle=PINK;for(const s2 of[-1,1]){x.beginPath();x.moveTo(hX+s2*(R-8),hy-50);x.quadraticCurveTo(hX+s2*(R-22),hy+70,hX+s2*40,hy+R*.86);x.stroke();}}
  if(cap==='nurse'){x.beginPath();x.moveTo(hX-70,hy-112);x.lineTo(hX+70,hy-112);x.lineTo(hX+52,hy-176);x.quadraticCurveTo(hX,hy-190,hX-52,hy-176);x.closePath();olf(x,'#ffffff',7);x.fillStyle='#e53935';x.fillRect(hX-6,hy-170,12,40);x.fillRect(hX-20,hy-156,40,12);
    x.strokeStyle='rgba(0,0,0,.15)';x.lineWidth=3;x.beginPath();x.moveTo(hX-60,hy-124);x.lineTo(hX+60,hy-124);x.stroke();}
  if(cap==='pilot'){x.beginPath();x.moveTo(hX-R-2,hy-74);x.lineTo(hX-R-14,hy-140);x.quadraticCurveTo(hX,hy-170,hX+R+14,hy-140);x.lineTo(hX+R+2,hy-74);x.closePath();olf(x,'#1f2a44',9);
    x.beginPath();x.rect(hX-R,hy-98,2*R,28);olf(x,'#111522',6);x.lineWidth=4;x.strokeStyle='#e8c14a';x.beginPath();x.moveTo(hX-R+6,hy-84);x.lineTo(hX+R-6,hy-84);x.stroke();
    x.beginPath();x.moveTo(hX-R*.92,hy-70);x.quadraticCurveTo(hX,hy-28,hX+R*.92,hy-70);x.closePath();olf(x,'#0d0f16',7);x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.ellipse(hX-40,hy-60,40,5,0,0,2*PI);x.fill();
    x.save();x.translate(hX,hy-118);x.beginPath();x.moveTo(-50,-2);x.quadraticCurveTo(-22,-18,-8,-4);x.lineTo(8,-4);x.quadraticCurveTo(22,-18,50,-2);x.quadraticCurveTo(26,8,8,6);x.lineTo(-8,6);x.quadraticCurveTo(-26,8,-50,-2);x.closePath();olf(x,'#e8c14a',3);x.beginPath();x.arc(0,0,9,0,2*PI);olf(x,'#e8c14a',3);x.restore();}
  if(cap==='police'){x.beginPath();x.moveTo(hX-R-6,hy-70);x.lineTo(hX-R+20,hy-150);x.quadraticCurveTo(hX,hy-185,hX+R-20,hy-150);x.lineTo(hX+R+6,hy-70);x.closePath();olf(x,cc||'#1c2a4a',9);
    x.beginPath();x.rect(hX-R-4,hy-92,2*R+8,30);olf(x,'#111522',7);dash(x,[hX-R+4,hy-77,hX+R-4,hy-77],'#e8c14a',3);x.beginPath();x.ellipse(hX,hy-62,R*.9,22,0,0,PI);olf(x,'#0d0f16',7);
    x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.ellipse(hX-40,hy-58,40,5,0,0,2*PI);x.fill();
    x.beginPath();for(let i=0;i<10;i++){const r=i%2?9:20,a=i*PI/5-PI/2;x.lineTo(hX+Math.cos(a)*r,hy-130+Math.sin(a)*r);}x.closePath();olf(x,'#e8c14a',4);}
  if(cap==='baker'){blob(x,[[hX-84,hy-138,52],[hX-20,hy-164,66],[hX+62,hy-150,62],[hX+104,hy-124,42]],cc,9);x.strokeStyle='rgba(60,30,10,.22)';x.lineWidth=4;for(const[a,b]of[[-50,-64],[0,-4],[52,66]]){x.beginPath();x.moveTo(hX+a,hy-104);x.quadraticCurveTo(hX+b,hy-140,hX+b*1.1,hy-176);x.stroke();}rr(x,hX-R+6,hy-114,2*R-12,42,14);olf(x,dk(cc,.93),9);}   // floppy baker's cap
  if(cap==='headset'){const hc=cc||'#2a2c33';x.lineWidth=K(9)+16;x.strokeStyle=PINK;x.beginPath();x.arc(hX,hy-16,R+12,PI*1.06,PI*1.94);x.stroke();x.lineWidth=16;x.strokeStyle=hc;x.stroke();
    for(const s2 of[-1,1]){rr(x,hX+s2*(R+8)-24,hy-50,48,78,20);olf(x,hc,8);rr(x,hX+s2*(R+8)-14,hy-38,28,54,12);olf(x,'#e8394a',5);}
    x.lineWidth=K(9)+10;x.strokeStyle=PINK;x.beginPath();x.moveTo(hX+R+2,hy+14);x.quadraticCurveTo(hX+R-6,hy+92,hX+58,hy+100);x.stroke();x.lineWidth=10;x.strokeStyle=hc;x.stroke();rr(x,hX+34,hy+86,30,26,10);olf(x,'#3a3d44',6);}   // radio headset: band, red ear pads, boom mic
  if(cap==='tophat'){x.beginPath();x.ellipse(hX,hy-88,R*1.22,24,0,0,2*PI);olf(x,dk(cc||'#1d1a22',.85),8);rr(x,hX-R*.78,hy-262,R*1.56,178,10);olf(x,cc||'#1d1a22',9);
    x.save();x.clip();x.fillStyle='rgba(255,255,255,.12)';x.fillRect(hX-R*.6,hy-262,26,178);x.restore();rr(x,hX-R*.78,hy-128,R*1.56,30,4);olf(x,'#f2b84b',5);x.beginPath();x.ellipse(hX,hy-262,R*.78,14,0,0,2*PI);olf(x,dk(cc||'#1d1a22',1.25),6);}   // tall top hat with a gold band
  if(cap==='crown'){x.beginPath();x.moveTo(hX-R*.82,hy-90);x.lineTo(hX-R*.95,hy-200);x.lineTo(hX-R*.48,hy-140);x.lineTo(hX,hy-222);x.lineTo(hX+R*.48,hy-140);x.lineTo(hX+R*.95,hy-200);x.lineTo(hX+R*.82,hy-90);x.closePath();olf(x,'#ffc928',9);
    x.save();x.clip();x.fillStyle='rgba(160,90,0,.25)';x.fillRect(hX+R*.3,hy-230,140,150);x.restore();rr(x,hX-R*.86,hy-116,R*1.72,30,8);olf(x,'#f2a81e',6);for(const[dx,c]of[[-R*.5,'#7fd3f0'],[0,'#e53935'],[R*.5,'#7fd3f0']]){x.beginPath();x.arc(hX+dx,hy-101,10,0,2*PI);olf(x,c,4);}
    for(const dx of[-R*.95,0,R*.95]){x.beginPath();x.arc(hX+dx,hy-(dx?204:226),13,0,2*PI);olf(x,'#bdf0ff',4);}}   // gold crown with ice-blue gems
  if(cap==='turban'){blob(x,[[hX-60,hy-110,62],[hX,hy-140,74],[hX+60,hy-110,62]],cc||'#f2a81e',9);x.strokeStyle='rgba(120,60,0,.35)';x.lineWidth=6;for(const k of[0,1,2]){x.beginPath();x.moveTo(hX-R+10,hy-80-k*34);x.quadraticCurveTo(hX,hy-120-k*40,hX+R-6,hy-150-k*20);x.stroke();}
    x.beginPath();x.arc(hX,hy-128,14,0,2*PI);olf(x,'#e53935',4);}   // wrapped turban with a jewel
  if(cap==='heathood'){const hc=cc||'#c9cfd6';x.beginPath();x.moveTo(hX-R-26,hy+150);x.lineTo(hX-R-26,hy-30);x.bezierCurveTo(hX-R-26,hy-R-90,hX+R+26,hy-R-90,hX+R+26,hy-30);x.lineTo(hX+R+26,hy+150);x.quadraticCurveTo(hX,hy+200,hX-R-26,hy+150);x.closePath();x.moveTo(hX+R-10,hy+4);x.ellipse(hX,hy+4,R-10,R-16,0,0,2*PI,true);x.fillStyle=hc;x.fill('evenodd');x.lineWidth=K(9);x.strokeStyle=PINK;x.stroke();
    x.save();x.clip('evenodd');x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(hX-R+4,hy-60,18,90,-.2,0,2*PI);x.fill();x.fillStyle='rgba(40,50,60,.18)';x.beginPath();x.ellipse(hX+R+10,hy,30,140,0,0,2*PI);x.fill();x.restore();
    rr(x,hX-R+10,hy-R-62,2*R-20,58,26);olf(x,'#f2b81e',8);x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(hX-50,hy-R-44,40,8,-.1,0,2*PI);x.fill();for(const s2 of[-1,1]){x.beginPath();x.arc(hX+s2*(R-6),hy-R-34,11,0,2*PI);olf(x,'#8a949e',5);}}
  if(cap==='beret'){x.beginPath();x.ellipse(hX+10,hy-100,R*1.05,46,-.12,0,2*PI);olf(x,cc||'#b03a2e',9);x.beginPath();x.arc(hX+14,hy-150,9,0,2*PI);olf(x,cc||'#b03a2e',5);}
  if(cap==='chef'){blob(x,[[hX-70,hy-200,62],[hX,hy-232,72],[hX+70,hy-200,62],[hX-36,hy-150,56],[hX+36,hy-150,56]],'#ffffff',9);
    x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=4;for(const s of[-1,1]){x.beginPath();x.moveTo(hX+s*34,hy-110);x.quadraticCurveTo(hX+s*40,hy-170,hX+s*30,hy-210);x.stroke();}
    x.fillStyle='rgba(30,15,40,.08)';x.beginPath();x.ellipse(hX+70,hy-190,40,50,0,0,2*PI);x.fill();
    rr(x,hX-R+10,hy-122,2*R-20,60,10);olf(x,'#ffffff',9);x.strokeStyle='rgba(0,0,0,.15)';x.lineWidth=3;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(hX+i*30,hy-116);x.lineTo(hX+i*30,hy-68);x.stroke();}}
  if(cap==='hard'){x.beginPath();x.ellipse(hX,hy-82,R*1.22,28,0,0,2*PI);olf(x,dk(cc,.9),8);x.beginPath();x.moveTo(hX-R+4,hy-86);x.bezierCurveTo(hX-R+6,hy-230,hX+R-6,hy-230,hX+R-4,hy-86);x.closePath();olf(x,cc,9);
    x.save();x.clip();x.fillStyle='rgba(0,0,0,.12)';x.beginPath();x.ellipse(hX+70,hy-120,60,90,0,0,2*PI);x.fill();x.restore();
    rr(x,hX-18,hy-198,36,112,14);olf(x,dk(cc,1.08),6);x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(hX-70,hy-160,14,26,.5,0,2*PI);x.fill();
    x.beginPath();x.arc(hX+60,hy-128,16,0,2*PI);olf(x,'#2e6fd8',4);}
  if(cap==='captain'){x.beginPath();x.moveTo(hX-R+6,hy-80);x.lineTo(hX-R-28,hy-150);x.quadraticCurveTo(hX,hy-205,hX+R+28,hy-150);x.lineTo(hX+R-6,hy-80);x.closePath();olf(x,'#ffffff',9);
    x.beginPath();x.rect(hX-R+4,hy-104,2*R-8,30);olf(x,'#111522',7);x.beginPath();x.moveTo(hX-R*.95,hy-76);x.quadraticCurveTo(hX,hy-24,hX+R*.95,hy-76);x.closePath();olf(x,'#0d0f16',7);
    x.lineWidth=K(5);x.strokeStyle='#e8c14a';x.beginPath();x.moveTo(hX-R*.8,hy-66);x.quadraticCurveTo(hX,hy-30,hX+R*.8,hy-66);x.stroke();
    x.beginPath();x.ellipse(hX,hy-108,22,26,0,0,2*PI);olf(x,'#e8c14a',5);x.lineWidth=K(4);x.strokeStyle=PINK;x.beginPath();x.moveTo(hX,hy-124);x.lineTo(hX,hy-92);x.moveTo(hX-10,hy-98);x.quadraticCurveTo(hX,hy-88,hX+10,hy-98);x.moveTo(hX-8,hy-118);x.lineTo(hX+8,hy-118);x.stroke();}
  if(cap==='pith'){x.beginPath();x.moveTo(hX-R*.9,hy-84);x.bezierCurveTo(hX-R*.92,hy-200,hX-60,hy-236,hX,hy-238);x.bezierCurveTo(hX+60,hy-236,hX+R*.92,hy-200,hX+R*.9,hy-84);x.closePath();olf(x,cc,9);x.save();x.clip();x.fillStyle='rgba(120,70,30,.16)';x.fillRect(hX+44,hy-250,140,180);x.strokeStyle='rgba(90,55,20,.5)';x.lineWidth=4;for(const k of[-78,0,78]){x.beginPath();x.moveTo(hX,hy-238);x.quadraticCurveTo(hX+k,hy-200,hX+k*1.05,hy-84);x.stroke();}x.restore();
    rr(x,hX-14,hy-250,28,18,8);olf(x,dk(cc,.85),6);x.beginPath();x.moveTo(hX-R*.91,hy-120);x.quadraticCurveTo(hX,hy-142,hX+R*.91,hy-120);x.lineTo(hX+R*.92,hy-86);x.quadraticCurveTo(hX,hy-108,hX-R*.92,hy-86);x.closePath();olf(x,'#8a4a2a',6);
    x.beginPath();x.moveTo(hX-R*1.36,hy-52);x.quadraticCurveTo(hX-R*1.1,hy-104,hX,hy-110);x.quadraticCurveTo(hX+R*1.1,hy-104,hX+R*1.36,hy-52);x.quadraticCurveTo(hX,hy-92,hX-R*1.36,hy-52);x.closePath();olf(x,cc,9);
    x.beginPath();x.arc(hX,hy-122,24,0,2*PI);olf(x,'#9aa4ae',6);x.beginPath();x.arc(hX,hy-122,14,0,2*PI);olf(x,'#fff3a0',4);}   // sun helmet with a head lamp
  if(cap==='tricorn'){x.beginPath();x.moveTo(hX+52,hy-160);x.bezierCurveTo(hX+80,hy-262,hX+170,hy-280,hX+206,hy-226);x.bezierCurveTo(hX+170,hy-236,hX+130,hy-206,hX+92,hy-140);x.closePath();olf(x,'#f6ead2',7);x.lineWidth=4;x.strokeStyle='rgba(120,80,50,.55)';x.beginPath();x.moveTo(hX+78,hy-156);x.quadraticCurveTo(hX+110,hy-236,hX+188,hy-240);x.stroke();   // feather
    x.beginPath();x.moveTo(hX-R*.8,hy-96);x.bezierCurveTo(hX-R*.8,hy-236,hX+R*.8,hy-236,hX+R*.8,hy-96);x.closePath();olf(x,dk(cc,.8),9);
    x.beginPath();x.moveTo(hX-R*1.5,hy-92);x.quadraticCurveTo(hX-R*.95,hy-120,hX-R*.6,hy-176);x.quadraticCurveTo(hX,hy-214,hX+R*.6,hy-176);x.quadraticCurveTo(hX+R*.95,hy-120,hX+R*1.5,hy-92);x.quadraticCurveTo(hX+R*.8,hy-52,hX,hy-62);x.quadraticCurveTo(hX-R*.8,hy-52,hX-R*1.5,hy-92);x.closePath();olf(x,cc,9);
    x.lineWidth=7;x.strokeStyle='#e8c14a';x.beginPath();x.moveTo(hX-R*1.36,hy-95);x.quadraticCurveTo(hX-R*.88,hy-118,hX-R*.54,hy-166);x.quadraticCurveTo(hX,hy-200,hX+R*.54,hy-166);x.quadraticCurveTo(hX+R*.88,hy-118,hX+R*1.36,hy-95);x.stroke();
    x.save();x.translate(hX,hy-122);x.lineWidth=9;x.strokeStyle='#f6efe0';for(const s of[-1,1]){x.beginPath();x.moveTo(-34*s,2);x.lineTo(34*s,36);x.stroke();}x.beginPath();x.arc(0,-6,27,PI*.8,PI*2.2);x.lineTo(13,26);x.lineTo(-13,26);x.closePath();olf(x,'#f6efe0',5);x.fillStyle=PINK;for(const s of[-1,1]){x.beginPath();x.arc(s*10,-4,7,0,2*PI);x.fill();}x.fillRect(-2,8,4,6);x.restore();}
  if(cap==='bandana'){for(const[a,b]of[[44,26],[58,-12]]){x.beginPath();x.moveTo(hX+R-14,hy-58);x.lineTo(hX+R+a,hy-50+b);x.lineTo(hX+R+a-18,hy-24+b);x.closePath();olf(x,dk(cc,.85),7);}
    x.beginPath();x.moveTo(hX-R-4,hy-34);x.bezierCurveTo(hX-R-4,hy-190,hX+R+4,hy-190,hX+R+4,hy-34);x.quadraticCurveTo(hX,hy-92,hX-R-4,hy-34);x.closePath();olf(x,cc,9);x.save();x.clip();x.fillStyle='#fff';for(let i=0;i<5;i++)for(let j=0;j<3;j++){x.beginPath();x.arc(hX-104+i*50+(j%2)*25,hy-136+j*36,8,0,2*PI);x.fill();}x.fillStyle='rgba(60,0,10,.2)';x.fillRect(hX+52,hy-200,120,200);x.restore();
    x.lineWidth=K(5);x.strokeStyle=PINK;x.beginPath();x.moveTo(hX-R-2,hy-52);x.quadraticCurveTo(hX,hy-112,hX+R+2,hy-52);x.stroke();x.beginPath();x.arc(hX+R-2,hy-54,16,0,2*PI);olf(x,dk(cc,.9),7);}
  if(cap==='straw'){x.beginPath();x.ellipse(hX,hy-76,R*1.6,40,0,0,2*PI);olf(x,'#e8c66a',8);x.save();x.clip();x.strokeStyle='rgba(120,80,20,.3)';x.lineWidth=2;for(let i=-12;i<12;i++){x.beginPath();x.moveTo(hX+i*20,hy-120);x.lineTo(hX+i*20+30,hy-30);x.moveTo(hX+i*20+30,hy-120);x.lineTo(hX+i*20,hy-30);x.stroke();}x.restore();
    x.strokeStyle=PINK;x.lineWidth=K(4);for(let i=0;i<14;i++){const a=i/14*2*PI;x.beginPath();x.moveTo(hX+Math.cos(a)*R*1.6,hy-76+Math.sin(a)*40);x.lineTo(hX+Math.cos(a)*(R*1.6+8),hy-76+Math.sin(a)*44);x.stroke();}
    x.beginPath();x.moveTo(hX-R*.82,hy-80);x.bezierCurveTo(hX-R*.84,hy-210,hX+R*.84,hy-210,hX+R*.82,hy-80);x.closePath();olf(x,'#f0d27a',8);x.save();x.clip();x.strokeStyle='rgba(120,80,20,.28)';x.lineWidth=2;for(let yy=hy-200;yy<hy-80;yy+=12){x.beginPath();x.moveTo(hX-R,yy);x.lineTo(hX+R,yy+6);x.stroke();}
    x.fillStyle='rgba(0,0,0,.1)';x.fillRect(hX+40,hy-220,120,160);x.restore();x.beginPath();x.rect(hX-R*.83,hy-112,R*1.66,24);olf(x,'#c0392b',5);}
  if(cap==='ball'){const bd=turn>=0?1:-1;x.beginPath();x.moveTo(hX-R+2,hy-62);x.bezierCurveTo(hX-R+4,hy-215,hX+R-4,hy-215,hX+R-2,hy-62);x.closePath();olf(x,cc,9);
    x.save();x.clip();x.fillStyle='rgba(0,0,0,.12)';x.fillRect(hX+50,hy-220,120,170);x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=3;x.beginPath();x.moveTo(hX,hy-176);x.lineTo(hX,hy-62);x.moveTo(hX-70,hy-150);x.quadraticCurveTo(hX-40,hy-100,hX-50,hy-62);x.stroke();x.restore();
    x.beginPath();x.moveTo(hX-R+10,hy-66);x.quadraticCurveTo(hX+bd*40,hy-48,hX+bd*(R+70),hy-58);x.quadraticCurveTo(hX+bd*(R+60),hy-84,hX+R*.6*bd,hy-86);x.quadraticCurveTo(hX,hy-80,hX-R+10,hy-66);x.closePath();olf(x,dk(cc,.85),8);
    x.beginPath();x.arc(hX,hy-178,10,0,2*PI);olf(x,cc,5);x.beginPath();x.arc(hX-44,hy-120,22,0,2*PI);olf(x,'#ffffff',5);x.fillStyle=cc;x.font='bold 26px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('K',hX-44,hy-119);}
  if(cap==='bubble'){x.beginPath();x.arc(hx,hy-6,R*1.24,0,2*PI);x.fillStyle='rgba(190,225,255,.22)';x.fill();x.lineWidth=K(9);x.strokeStyle=PINK;x.stroke();x.lineWidth=6;x.strokeStyle='#d9dee4';x.beginPath();x.arc(hx,hy-6,R*1.24-6,0,2*PI);x.stroke();
    x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=10;x.beginPath();x.arc(hx,hy-6,R*1.05,PI*1.12,PI*1.4);x.stroke();x.lineWidth=6;x.beginPath();x.arc(hx,hy-6,R*1.05,PI*1.47,PI*1.55);x.stroke();}
  // emotion marks: '!' '?' anger vein, shock lines, flying sweat, shout lines (p.mark = name or list)
  const mk2=[].concat(p.mark||[]),age=p._bt||0,pop=age<.25?backOut(cl(age/.25)):1;
  for(const m of mk2){x.save();
    if(m==='!'||m==='?'){x.translate(hx+R*.75,hy-R-70);x.scale(pop,pop);x.rotate(.12);x.font='900 120px Anton, Impact, sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=K(16);x.strokeStyle=PINK;x.strokeText(m,0,0);x.fillStyle=m==='!'?'#ffd23a':'#ffffff';x.fillText(m,0,0);}
    else if(m==='vein'){x.translate(hx+R*.58,hy-R*.55);x.scale(pop*1.1,pop*1.1);x.lineWidth=K(7);x.strokeStyle='#e53935';x.lineCap='round';for(let i=0;i<4;i++){x.rotate(PI/2);x.beginPath();x.moveTo(6,-18);x.quadraticCurveTo(6,-6,18,-6);x.stroke();}}
    else if(m==='shock'){x.lineWidth=K(6);x.strokeStyle=PINK;x.lineCap='round';for(const s of[-1,1])for(let i=0;i<3;i++){const a=-PI/2+s*(.55+i*.32),r0=R+24+6*Math.sin((P._t||0)*30+i),r1=r0+34;x.beginPath();x.moveTo(hx+Math.cos(a)*r0,hy+Math.sin(a)*r0);x.lineTo(hx+Math.cos(a)*r1,hy+Math.sin(a)*r1);x.stroke();}}
    else if(m==='sweatfly'){for(let i=0;i<4;i++){const s=i%2?1:-1,ph2=((P._t||0)*1.8+i*.27)%1,a=-PI/2+s*(.7+i*.18),r=R+10+ph2*90;x.globalAlpha=1-ph2;x.save();x.translate(hx+Math.cos(a)*r,hy+Math.sin(a)*r);x.rotate(a+PI/2);x.beginPath();x.moveTo(0,-14);x.quadraticCurveTo(10,2,0,8);x.quadraticCurveTo(-10,2,0,-14);olf(x,'#8fd3ff',4);x.restore();}}
    else if(m==='lines'){const d=p.dir||1;x.lineWidth=K(6);x.strokeStyle=PINK;x.lineCap='round';for(let i=-1;i<=1;i++){const j=(P._t||0)*14%1,r0=40+j*30;x.beginPath();x.moveTo(ex+d*(48+r0),hy+70+i*30*(1+j*.4));x.lineTo(ex+d*(90+r0),hy+70+i*44*(1+j*.4));x.stroke();}}
    x.restore();}
  x.restore();
  // ---- arms in front (profile: only the near arm)
  for(const[s2,key,S]of armsList){if(prof&&pw>=.5&&key===backKey)continue;drawArm(s2,key,[S[0],S[1]+UY],prof&&key===backKey?pw:0);}
  x.restore();P.tex.needsUpdate=true;}
const PNUM=['armK','tilt','lean','bob','sq','mouth','smile','brows','smirk','turn','crouch','sit','sweat','tears','blush'];
function pmix(a,b,u){const r={...a,...b};for(const k2 of['hL','hR','look'])if(a[k2]&&b[k2])r[k2]=[lerp(a[k2][0],b[k2][0],u),lerp(a[k2][1],b[k2][1],u)];for(const k2 of PNUM)r[k2]=lerp(a[k2]||0,b[k2]||0,u);r.armK=lerp(a.armK||1,b.armK||1,u);for(const e of['eL','eR'])r[e]=a[e]&&b[e]?[lerp(a[e][0],b[e][0],u),lerp(a[e][1],b[e][1],u)]:(b[e]&&u>.6?b[e]:undefined);
  if(b.turn==null&&a.turn==null)delete r.turn;if(u<.5){r.eyes=a.eyes;r.mouthS=a.mouthS;r.brow=a.brow;}return r;}
// beats: [[time, poseName, extra], ...] -> eased blend between beats (.34 s), plus life: breathing, blinks, talking mouth, head bob, gaits, jump
const backOut=x2=>{const c1=1.6,c3=c1+1;return 1+c3*Math.pow(x2-1,3)+c1*Math.pow(x2-1,2);};
// Acting defaults (Dec 11): eyes move first, the head ~4 frames later, then the body; every pose holds at least 10 frames once it lands.
const ACT={head:4/30,body:6/30,dur:.34,hold:10/30};
// hands take longer for bigger moves (a full arm raise ~.6 s), ease in and out with a small overshoot, so they never snap
const HE=x=>{x=cl(x);return x*x*(3-2*x)+.08*Math.sin(PI*x)*x;};
const hdur=(a,b)=>{let m=ACT.dur;for(const k of['hL','hR'])if(a[k]&&b[k])m=Math.max(m,cl(.22+Math.hypot(b[k][0]-a[k][0],b[k][1]-a[k][1])/900,ACT.dur,.7));return m;};
const WNT=(h,k)=>h?1-ez(cl((Math.hypot(h[0]-(k==='hL'?222:378),h[1]-585)/255-.5)/.32)):0;   // how much a hand pose wants the 'held close in front' arm (from the pose target, so it never pops mid-move)
const mkp=bt=>({...POSE.hips,...POSE[bt[1]],...bt[2]});
function pbeats(beats){const r=beats.map(b=>[b[0],b[1],b[2]||{}]);for(let k=1;k<r.length;k++){const mn=r[k-1][0]+(k>1?ACT.body+hdur(mkp(r[k-2]),mkp(r[k-1])):0)+ACT.hold;if(r[k][0]<mn)r[k][0]=mn;}return r;}
// gait settings: walk and run mix smoothly; rate is steps (radians of leg phase) per second
const GAIT=G=>G.run?{rate:11.5*G.run,sw:62,lift:62,bob:16,lean:.11,tl:1.6,r:1}:{rate:7.4*(G.walk||1),sw:40,lift:30,bob:8,lean:.035,tl:1,r:0};
const gOf=q=>q&&(q.run||q.walk)?{run:q.run||0,walk:q.walk||0,d:q.dir||0}:null;
let PFROM=null;   // set by SHOTS during a camera glide: puppet -> {pose, t0, ph} from the previous shot, so poses blend across the join
function prun(P,t,beats,o={}){P._actJ=0;P._faint=0;beats=pbeats(beats);let i=0;while(i+1<beats.length&&t>=beats[i+1][0])i++;const b=beats[i],a=beats[Math.max(0,i-1)];P._t=t;
  const mk=bt=>({...POSE.hips,...POSE[bt[1]],...bt[2]});let p=mk(b);const P1=p;
  const FR=PFROM&&i===0?PFROM.get(P):null,t0=FR?FR.t0:b[0],pa=FR?FR.pose:(i>0?mk(a):null),dt=t-t0;
  const HD=pa?hdur(pa,p):0;
  if(pa&&dt<ACT.body+HD){const rb=cl((dt-ACT.body)/ACT.dur),ub=backOut(rb),rh=cl((dt-ACT.head)/ACT.dur),uh=backOut(rh);
    const r=pmix(pa,p,cl(ub,0,1.2)),q=pmix(pa,p,cl(uh,0,1.2));
    for(const k2 of['tilt','turn','mouth','smile','smirk','brows'])if(k2 in q)r[k2]=q[k2];   // the head follows the eyes, before the body
    r.eyes=p.eyes;r.brow=p.brow;r.mark=p.mark;r.mouthS=uh>.5?p.mouthS:pa.mouthS;   // eyes go first
    if(pa.look&&p.look){const e=ez(cl(dt/.1));r.look=[lerp(pa.look[0],p.look[0],e),lerp(pa.look[1],p.look[1],e)];}
    for(const k2 of['hL','hR']){const A=pa[k2],Bq=p[k2],dx=Bq[0]-A[0],dy=Bq[1]-A[1],d=Math.hypot(dx,dy)||1,x2=cl((dt-ACT.body)/cl(.22+d/900,ACT.dur,.7)),u2=HE(x2),arc=.22*d*Math.sin(PI*x2*x2*(3-2*x2));
      r[k2]=[A[0]+dx*u2+(k2==='hL'?-1:1)*arc*cl(Math.abs(dy)/(Math.abs(dx)+1)),A[1]+dy*u2-arc];(r._wn||(r._wn={}))[k2]=lerp(WNT(A,k2),WNT(Bq,k2),u2);}   // hands travel on an arc, ease in and out, overshoot a little and settle
    r.tilt=(r.tilt||0)+.05*Math.sin(PI*rh)*Math.sign((p.hR[0]-pa.hR[0])||1);p=r;p.sq=(p.sq||0)+.04*Math.sin(PI*rb);}
  const ph0=o.ph||0,br=Math.sin(t*2.4+ph0);p.bob=(p.bob||0)+br*3;p.sq=(p.sq||0)+br*.006;
  // idle life: slow weight shift (hip sway) and an occasional small head tilt
  p.lean=(p.lean||0)+.011*Math.sin(t*.85+ph0*1.7)+.005*Math.sin(t*2.1+ph0);p.tilt=(p.tilt||0)+.06*Math.pow(Math.sin(t*.55+ph0*2.3),7)+.012*Math.sin(t*1.3+ph0);
  if(p.prop&&!p.touch){const k2='h'+(p.propHand||'R'),pu=pa&&!pa.prop?ez(cl((dt-ACT.body)/.34)):1;p[k2]=[300+(p[k2][0]-300)*lerp(1,.8,pu),p[k2][1]];}   // held props stay close to the body
  p.hL=[p.hL[0],p.hL[1]+1.5*br];p.hR=[p.hR[0],p.hR[1]+1.5*br];   // hands settle: they ride the breath only, never drift
  // gaits: walk / run cycle (legs step with knees, arms swing opposite, body bobs twice per cycle)
  // gaits: walk / run cycle. Blends in and out over a quarter second (legs, arms, lean, bob), walk<->run mixes, phase never jumps.
  p._g=null;p._sa=null;p._pw=0;p._pd=0;p._nk=p._nk||0;
  {const G1=gOf(P1),G0=gOf(pa);let A=null,w=0,d=0;
    const sameDir=G0&&G1&&G0.d===G1.d;
    let wa=0;const AD=pa?cl(.25+Math.max(...['hL','hR'].map((k2,j)=>{const q=(G0?P1:pa)[k2];return q?Math.hypot(q[0]-(j?384:216),q[1]-770):0;}))/900,.45,.75):.45;   // arms blend slower than legs (a big arm move needs ~.45 s), so hands never snap into or out of a swing
    if(G1&&sameDir&&dt<.25){const u=ez(cl(dt/.25)),x=GAIT(G0),y=GAIT(G1);A={};for(const k2 in x)A[k2]=lerp(x[k2],y[k2],u);w=wa=1;d=G1.d;}
    else if(G1&&G0&&!sameDir&&dt<.4){const h=dt<.2;A=GAIT(h?G0:G1);w=wa=h?1-ez(dt/.2):ez((dt-.2)/.2);d=h?G0.d:G1.d;}
    else if(G1){A=GAIT(G1);w=G0?1:ez(cl(dt/.25));wa=G0?1:ez(cl(dt/AD));d=G1.d;}
    else if(G0&&dt<AD){A=GAIT(G0);w=1-ez(cl(dt/.25));wa=1-ez(cl(dt/AD));d=G0.d;}
    if(A&&(w>0||wa>0)){
      // leg phase is integrated beat by beat, so changing speed never makes the legs skip
      let ph=FR?FR.ph||0:0;for(let k=0;k<=i;k++){const Gk=gOf(mk(beats[k]));if(!Gk)continue;const e=k<i?beats[k+1][0]:t;ph+=GAIT(Gk).rate*Math.max(0,e-Math.max(beats[k][0],k===0&&FR?t0:-1e9));}
      if(!G1&&G0)ph+=A.rate*dt;   // gait fading out: legs keep stepping as they slow
      P._ph=ph;if(o.wph!=null)ph=o.wph;else ph+=ph0;
      p._g={ph,d,sw:(d?A.sw:0)*w,lift:A.lift*w,w};p._nk=Math.max(p._nk,wa);p.bob+=-A.bob*w*Math.abs(Math.cos(ph));
      p.lean=(p.lean||0)+(d?d*A.lean*w:0);p.tilt=(p.tilt||0)+.025*Math.sin(ph)*A.tl*w;
      if(d){p._pw=w;p._pd=d;}
      const hold=p.prop?(p.propHand||'R'):null;
      for(const[s,key]of[[-1,'hL'],[1,'hR']]){if(hold===key.slice(1)||p.noSwing)continue;const sf=-Math.sin(ph+(s>0?PI:0));   // arm swings against the leg on its side
        if(d){// side view: upper arm swings beside the body, the elbow always bends forward; angles from straight down, + = toward the way he faces
          const r=A.r,u=lerp(.42,.7,r)*sf+lerp(.05,.15,r),f=u+lerp(.28,1.15,r)+lerp(.3,0,r)*Math.max(0,sf)+lerp(0,.25,r)*sf;
          (p._sa||(p._sa={}))[key]={u,f,w:wa};}
        else{// facing camera: each arm stays on its own side and swings gently (never across the chest)
          const tgt=A.r?[300+s*92+s*sf*26,722-Math.max(0,sf)*30]:[300+s*84+s*sf*20,788-Math.abs(sf)*14];
          p[key]=[lerp(p[key][0],tgt[0],wa),lerp(p[key][1],tgt[1],wa)];}}}}
  p._bt=t-b[0];
  if(p.act){const bt=t-b[0],act=POSE[b[1]]&&POSE[b[1]].act||(b[2]&&b[2].act),dd=p.dir||-1;
    if(act==='scared'){const u=cl(bt/.35);p.lean=(p.lean||0)+dd*.13*Math.sin(u*PI/2)+.02*Math.sin(t*40)*(1-u*.5);p.crouch=(p.crouch||0)+30*Math.sin(cl(bt/.4)*PI);p.sq-= .06*Math.sin(cl(bt/.3)*PI);
      if(bt<.45){const h=Math.sin(cl(bt/.45)*PI)*.12;P._actJ=h;}p.hL=[p.hL[0]+6*Math.sin(t*38),p.hL[1]];p.hR=[p.hR[0]+6*Math.sin(t*41),p.hR[1]];}
    else if(act==='laugh'){const sh=Math.sin(t*22);p.crouch=(p.crouch||0)+12+5*sh;p.bob=(p.bob||0)+10*Math.abs(sh);p.hdrop=30+6*sh;p.tilt=(p.tilt||0)+.08+.05*Math.sin(t*11);p.lean=(p.lean||0)+.05;p.mouth=.75+.25*Math.abs(sh);p.sq+=.03*sh;}
    else if(act==='facepalm'){const u=cl(bt/.4);p.hdrop=26*u;p.tilt=(p.tilt||0)+.1*u;p.crouch=(p.crouch||0)+10*u;}
    else if(act==='shout'){const u=cl(bt/.25);p.lean=(p.lean||0)+(p.dir||1)*.1*u;p.sq-=.05*u;p.tilt=(p.tilt||0)+(p.dir||1)*.05+.025*Math.sin(t*36);p.bob=(p.bob||0)+3*Math.sin(t*44);}
    else if(act==='sneak'){p.crouch=(p.crouch||0)+58;p.lean=(p.lean||0)+(p.dir||1)*.06;}
    else if(act==='faint'){const u=cl((bt-.15)/.5),f=u<1?u*u:1;P._faint=f;if(bt<.15){p.tilt=(p.tilt||0)+.12*Math.sin(t*30);}}}
  if(p.clap){const c=Math.abs(Math.sin(t*9+ph0));p.hL=[p.hL[0]-c*34+6,p.hL[1]-c*8];p.hR=[p.hR[0]+c*34-6,p.hR[1]-c*8];}
  if(p.wave){p.hR=[p.hR[0]+Math.sin(t*12)*34,p.hR[1]+Math.abs(Math.cos(t*12))*-10];p.tilt=(p.tilt||0)+.05*Math.sin(t*6);}
  // jump: anticipation squash -> stretch up -> hang -> land squash
  let jh=0;const jb=b[2]&&b[2].jump?b:null;
  if(jb){const H=jb[2].jh||.45,TA=2*Math.sqrt(2*H/9.8),A0=.2,v0=Math.sqrt(2*9.8*H),dj=t-jb[0];
    if(dj>=0&&dj<A0){const v=ez(dj/A0);p._nk=Math.max(p._nk||0,v);p.crouch=(p.crouch||0)+50*Math.sin(v*PI/2);p.sq+=.12*v;p.hL=[p.hL[0]-20*v,p.hL[1]+30*v];p.hR=[p.hR[0]+20*v,p.hR[1]+30*v];}
    else if(dj>=A0&&dj<A0+TA){const tau=dj-A0,v=tau/TA;p._nk=1;jh=v0*tau-4.9*tau*tau;p.crouch=(p.crouch||0)+50*Math.max(0,1-v*6);p.sq+=-.13*Math.min(1,Math.abs(v0-9.8*tau)/v0)*(v<.5?1:.6);   // stretch with speed
      const up=ez(cl(v/.5))*(1-ez(cl((v-.42)/.58))),ao=1-ez(cl(v/.3));const ou=70*Math.sin(PI*up);p.hL=[lerp(p.hL[0]-20*ao,140,up)-ou,lerp(p.hL[1]+30*ao,430,up)];p.hR=[lerp(p.hR[0]+20*ao,460,up)+ou,lerp(p.hR[1]+30*ao,430,up)];
      p._g={ph:PI/2,d:0,sw:0,lift:22*Math.sin(v*PI),w:1};}
    else if(dj>=A0+TA&&dj<A0+TA+.3){const dl=dj-A0-TA,sqz=H>.3?1:.6;p._nk=Math.max(p._nk||0,1-ez(dl/.3));p.crouch=(p.crouch||0)+44*sqz*Math.pow(1-cl(dl/.2),2);p.sq+=.16*sqz*Math.pow(1-cl(dl/.1),2)-.03*sqz*Math.sin(cl((dl-.1)/.1)*PI);}}   // land: squash ~3 frames, settle 2-3 frames
  const sc=P.g.scale.y||1;P.g.position.y+=jh*sc;P._jh=jh;P.sh.position.y=.015-jh;const ss=1-cl(jh/1.2)*.6;P.sh.scale.set(ss,.42*ss,1);P.sh.material.opacity=.25*ss;
  if(o.talk){const m=.5+.5*Math.sin(t*15)*Math.sin(t*6.3+1);p.mouth=Math.max(p.mouth||0,m*.85);p.tilt=(p.tilt||0)+.035*Math.sin(t*4.2);p.bob+=Math.abs(Math.sin(t*7))*-5;
    const bt=Math.max(0,Math.sin(t*5.2+ph0))**3*14;if(p.hR[0]>300&&!p._g)p.hR=[p.hR[0]+bt*.4,p.hR[1]-bt];}
  const bk=(t+ph0*.7)%3.4;p.blink=bk<.12;
  // outline weight that reads at phone size: thicker ink when the puppet is small on screen
  P.g.position.y+=(P._actJ||0)*sc;{const f=P._faint||0,th=f*1.5,fd=(p.dir||1)*(P.pl.scale.x<0?-1:1);P.pl.rotation.set(-f*.3,0,-fd*th);P.pl.position.set(fd*Math.sin(th)*P.HT/2,P.HT/2*Math.cos(th)+f*.15,0);if(f>0){P.sh.scale.set(1+f*1.5,.42,1);P.sh.position.x=fd*f*P.HT*.4;}else P.sh.position.x=0;}   // faint: topple sideways in the picture plane, land flat
  if(P.lwFix)LW=P.lwFix;else if(typeof camera!=='undefined'){const d=camera.position.distanceTo(P.g.position)||1,sh=P.HT*sc/(2*d*Math.tan(camera.fov*PI/360))*1920,tgt=6.5+3*cl(sh/1500);LW=cl(tgt*1200/Math.max(sh,1)/9.5,.8,2.1);}
  {const wn=p._wn||{},g=1-cl(p._nk||0);p._wn={hL:(wn.hL??WNT(P1.hL,'hL'))*g,hR:(wn.hR??WNT(P1.hR,'hR'))*g};}
  {const q={};for(const k2 in p)if(k2[0]!=='_')q[k2]=p[k2];P._pose=q;}pdraw(P,p);LW=1;return p;}
// ---- background extras: frames baked once at half size, then only textures swap (no per-frame redraw)
// const E=pupExtra(OUTFIT.police);  pext(E,t,x0,z0,x1,z1,{sp:.9,t0:0,loop:1})  walks a path (faces its direction);  pidle(E,t,x,z,{ph}) stands
function pupExtra(o,opt={}){const oo={...(typeof o==='string'?OUTFIT[o]:o)};delete oo.prop;const P=pup(oo),NF=opt.frames||8,fr=[];P.lwFix=opt.lw||1.9;
  const bake=(beats,t,wph)=>{prun(P,t,beats,{wph});const c=document.createElement('canvas');c.width=P.W/2;c.height=P.H/2;c.getContext('2d').drawImage(P.c,0,0,c.width,c.height);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;return tx;};
  for(let i=0;i<NF;i++)fr.push(bake([[0,'down',{walk:1,dir:1,eyes:'open',smile:.5}]],0,i/NF*2*PI));
  const idle=[bake([[0,'down',{eyes:'open',smile:.5}]],0),bake([[0,'hips',{eyes:'open',smile:.6}]],1.3),bake([[0,'down',{eyes:'closed',smile:.5}]],2)];
  P.c.width=P.c.height=1;P.tex.dispose();P.frames=fr;P.idleF=idle;P.extra=1;P.pl.material.map=fr[0];P.g.visible=false;return P;}
function pext(P,t,x0,z0,x1,z1,o={}){const sp=o.sp||.9,L=Math.hypot(x1-x0,z1-z0)||1,d=Math.max(0,t-(o.t0||0))*sp;let u=d/L;u=o.loop===false?Math.min(u,1):u%1;
  const x=lerp(x0,x1,u),z=lerp(z0,z1,u);pput(P,x,z,{s:o.s});const cr=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0),fl=((x1-x0)*cr.x+(z1-z0)*cr.z)<0;P.pl.scale.x=fl?-1:1;
  const f=P.frames[Math.floor((d*13/(2*PI))*P.frames.length)%P.frames.length];if(P.pl.material.map!==f){P.pl.material.map=f;P.pl.material.needsUpdate=true;}P.sh.position.y=.015;}
function pidle(P,t,x,z,o={}){pput(P,x,z,o);const ph=o.ph||0,k2=(t+ph)%5.2,f=k2<.14?P.idleF[2]:(Math.floor((t+ph)/2.6)%2?P.idleF[1]:P.idleF[0]);if(P.pl.material.map!==f){P.pl.material.map=f;P.pl.material.needsUpdate=true;}}
// ---- dog: side-view cartoon dog.  const D=pdog({col:'#c98a4a',spot:'#7a4a24'}); pput(D,x,z,{flip}); pdrun(D,t,{walk:1|0,sit,bark})
function pdog(o={}){const W=600,H=400,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const g=G(scene),HT=o.h||.62,pl=add(g,new THREE.PlaneGeometry(HT*W/H,HT),new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.35,side:THREE.DoubleSide}),[0,HT/2,0]);pl.castShadow=false;
  const sh=add(g,new THREE.CircleGeometry(.4,24),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}),[0,.015,0]);sh.rotation.x=-PI/2;sh.scale.set(1,.3,1);
  return{o:{col:'#c98a4a',spot:'#7a4a24',ear:'#6a3a1a',collar:'#e53935',...o},g,pl,sh,c,x,tex,HT,W,H};}
function pdrun(D,t,o={}){const{x,o:c}=D;x.clearRect(0,0,D.W,D.H);x.save();x.lineCap='round';x.lineJoin='round';const ph=t*(o.walk?11*o.walk:0),bob=o.walk?-Math.abs(Math.sin(ph))*8:Math.sin(t*2.2)*2,sit=o.sit?1:0,ink=PINK;
  // legs (far pair darker, near pair in front), body, head
  const leg=(hx,hy,ph2,dark)=>{const sw=o.walk?Math.sin(ph2)*26:0,lift=o.walk?Math.max(0,Math.cos(ph2))*16:0,kx=hx+sw*.5,ky=hy+48-lift*.5,fx=hx+sw,fy=356-lift;x.lineWidth=K(26);x.strokeStyle=ink;x.beginPath();x.moveTo(hx,hy);x.lineTo(kx,ky);x.lineTo(fx,fy);x.stroke();x.lineWidth=16;x.strokeStyle=dark?dk(c.col,.72):c.col;x.stroke();
    x.beginPath();x.ellipse(fx+8,fy+4,17,10,0,0,2*PI);olf(x,dark?dk(c.col,.72):'#f4ead8',6);};
  x.translate(0,bob);
  leg(206,252+sit*30,ph+PI,1);leg(392,246,ph,1);
  // tail
  const wag=Math.sin(t*(o.walk?14:9))*.5;x.save();x.translate(176,212);x.rotate(-.9+wag);x.lineWidth=K(26);x.strokeStyle=ink;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(-30,-40,-12,-80);x.stroke();x.lineWidth=15;x.strokeStyle=c.col;x.stroke();x.restore();
  x.save();if(sit){x.translate(190,250);x.rotate(-.35);x.translate(-190,-250);}
  x.beginPath();x.ellipse(290,222,128,62,0,0,2*PI);olf(x,c.col,10);x.save();x.clip();x.fillStyle=c.spot;x.beginPath();x.ellipse(250,190,46,32,.3,0,2*PI);x.fill();x.fillStyle='rgba(30,15,40,.15)';x.fillRect(160,248,280,60);x.fillStyle='#f4ead8';x.beginPath();x.ellipse(330,268,70,26,0,0,2*PI);x.fill();x.restore();
  x.beginPath();x.ellipse(290,222,128,62,0,0,2*PI);x.lineWidth=K(10);x.strokeStyle=ink;x.stroke();x.restore();
  leg(230,262,ph,0);leg(376,256,ph+PI,0);
  // head
  const hx=418,hy=150-(o.bark?6*Math.abs(Math.sin(t*16)):0);x.save();x.translate(hx,hy);x.rotate(o.bark?-.12:Math.sin(t*1.7)*.05);
  x.beginPath();x.ellipse(-6,10,46,40,0,0,2*PI);olf(x,c.col,9);   // neck
  x.beginPath();x.arc(0,-20,56,0,2*PI);olf(x,c.col,10);x.beginPath();x.ellipse(58,0,40,28,0,0,2*PI);olf(x,'#f4ead8',8);
  x.beginPath();x.ellipse(94,-10,14,11,0,0,2*PI);olf(x,'#1a1210',5);x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(90,-14,4,0,2*PI);x.fill();
  const mo=o.bark?.5+.5*Math.abs(Math.sin(t*16)):0;if(mo>.1){x.beginPath();x.moveTo(44,16);x.quadraticCurveTo(70,24+mo*20,92,14);x.lineTo(44,16);olf(x,'#7a1f1f',5);}else{x.lineWidth=K(5);x.strokeStyle=ink;x.beginPath();x.moveTo(60,18);x.quadraticCurveTo(74,26,88,16);x.stroke();}
  if(o.tongue&&!o.bark){x.beginPath();x.ellipse(66,34,10,16,.2,0,2*PI);olf(x,'#e5646b',4);}
  x.fillStyle=ink;x.beginPath();x.ellipse(20,-34,9,12,0,0,2*PI);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(23,-38,3,0,2*PI);x.fill();
  x.save();x.translate(-26,-56);x.rotate(.5+Math.sin(t*(o.walk?11:3))*.12);x.beginPath();x.ellipse(-6,40,22,46,0,0,2*PI);olf(x,c.ear,8);x.restore();
  x.beginPath();x.moveTo(-40,30);x.quadraticCurveTo(0,50,32,30);x.lineWidth=K(20);x.strokeStyle=ink;x.stroke();x.lineWidth=12;x.strokeStyle=c.collar;x.stroke();x.beginPath();x.arc(0,48,9,0,2*PI);olf(x,'#e8c14a',4);
  x.restore();x.restore();D.tex.needsUpdate=true;}
// stand in the world at (x,z), turned to face the camera (billboard), optional flip
function pput(P,x,z,o={}){P.g.visible=true;P.g.position.set(x,o.y||0,z);P.g.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z)+(o.yaw||0);P.pl.scale.x=o.flip?-1:1;P.g.scale.setScalar(o.s||1);}
// world position of a hand (for props held by a puppet)
function phand(P,side,out=new THREE.Vector3()){const h=P['hand'+side];if(!h)return out.copy(P.g.position);const u=(h[0]/P.W-.5)*(P.pl.scale.x),v=1-h[1]/P.H;P.pl.updateMatrixWorld(true);return out.set(u*P.HT*P.W/P.H,(v-.5)*P.HT,.01).applyMatrix4(P.pl.matrixWorld);}

// Coffin ships re-cut (Dec 11): plimsoll-line.js with the train-formula hook (the crazy action first, the turn at about 9 s, 1870 only after it).
// The shots are plimsoll-line's, played on their old clock: OLD(t) maps the new voice's time to the old one (hook segments below, then word by word).
// build: python3 tools/buildS.py work/lib.js work/puppet.js stories/coffin-ships.js   (words: stories/coffin-ships.words.json)
const OLDW=[{"w":"In","s":0.0,"e":0.16},{"w":"1870,","s":0.16,"e":1.17},{"w":"a","s":1.35,"e":1.42},{"w":"sunk","s":1.42,"e":1.81},{"w":"ship","s":1.81,"e":2.13},{"w":"paid","s":2.13,"e":2.34},{"w":"its","s":2.34,"e":2.52},{"w":"owner","s":2.52,"e":2.73},{"w":"more","s":2.73,"e":3.07},{"w":"than","s":3.07,"e":3.22},{"w":"a","s":3.22,"e":3.26},{"w":"safe","s":3.26,"e":3.67},{"w":"one.","s":3.67,"e":3.94},{"w":"So","s":4.34,"e":4.65},{"w":"owners","s":4.65,"e":5.05},{"w":"loaded","s":5.05,"e":5.51},{"w":"rotten","s":5.51,"e":5.89},{"w":"ships","s":5.89,"e":6.28},{"w":"until","s":6.28,"e":6.56},{"w":"waves","s":6.56,"e":6.96},{"w":"washed","s":6.96,"e":7.45},{"w":"over","s":7.45,"e":7.61},{"w":"the","s":7.61,"e":7.72},{"w":"deck,","s":7.72,"e":8.11},{"w":"and","s":8.11,"e":8.29},{"w":"sent","s":8.29,"e":8.59},{"w":"them","s":8.59,"e":8.73},{"w":"out","s":8.73,"e":8.9},{"w":"anyway.","s":8.9,"e":9.39},{"w":"On","s":9.65,"e":9.8},{"w":"purpose.","s":9.8,"e":10.49},{"w":"The","s":10.84,"e":10.92},{"w":"trick","s":10.92,"e":11.39},{"w":"was","s":11.39,"e":11.61},{"w":"insurance.","s":11.61,"e":12.44},{"w":"Insure","s":12.83,"e":13.29},{"w":"a","s":13.29,"e":13.32},{"w":"leaky","s":13.32,"e":13.66},{"w":"ship","s":13.66,"e":13.98},{"w":"for","s":13.98,"e":14.13},{"w":"big","s":14.13,"e":14.53},{"w":"money.","s":14.53,"e":14.98},{"w":"If","s":15.21,"e":15.32},{"w":"it","s":15.32,"e":15.43},{"w":"sinks,","s":15.43,"e":15.92},{"w":"you","s":16.09,"e":16.22},{"w":"get","s":16.22,"e":16.38},{"w":"paid.","s":16.38,"e":16.8},{"w":"Sailors","s":17.25,"e":17.7},{"w":"called","s":17.7,"e":17.96},{"w":"them","s":17.96,"e":18.13},{"w":"coffin","s":18.13,"e":18.68},{"w":"ships.","s":18.68,"e":19.12},{"w":"Refuse","s":19.51,"e":19.91},{"w":"to","s":19.91,"e":19.99},{"w":"board","s":19.99,"e":20.29},{"w":"one,","s":20.29,"e":20.64},{"w":"and","s":20.73,"e":20.87},{"w":"you","s":20.87,"e":20.99},{"w":"could","s":20.99,"e":21.14},{"w":"go","s":21.14,"e":21.29},{"w":"to","s":21.29,"e":21.36},{"w":"jail.","s":21.36,"e":21.91},{"w":"Then","s":22.59,"e":22.9},{"w":"Samuel","s":22.9,"e":23.44},{"w":"Plimsoll","s":23.44,"e":24.0},{"w":"had","s":24.0,"e":24.17},{"w":"an","s":24.17,"e":24.28},{"w":"idea","s":24.28,"e":24.71},{"w":"that","s":24.71,"e":24.88},{"w":"sounded","s":24.88,"e":25.4},{"w":"too","s":25.4,"e":25.67},{"w":"simple.","s":25.67,"e":26.22},{"w":"Paint","s":26.75,"e":27.0},{"w":"a","s":27.0,"e":27.04},{"w":"line","s":27.04,"e":27.46},{"w":"on","s":27.46,"e":27.56},{"w":"the","s":27.56,"e":27.63},{"w":"side","s":27.63,"e":28.01},{"w":"of","s":28.01,"e":28.12},{"w":"every","s":28.12,"e":28.55},{"w":"ship.","s":28.55,"e":28.98},{"w":"Load","s":29.35,"e":29.61},{"w":"it,","s":29.61,"e":29.85},{"w":"and","s":29.95,"e":30.07},{"w":"the","s":30.07,"e":30.13},{"w":"ship","s":30.13,"e":30.4},{"w":"sinks","s":30.4,"e":30.7},{"w":"lower.","s":30.7,"e":31.21},{"w":"Water","s":31.53,"e":31.84},{"w":"over","s":31.84,"e":31.97},{"w":"the","s":31.97,"e":32.05},{"w":"line?","s":32.05,"e":32.49},{"w":"Too","s":32.82,"e":33.04},{"w":"heavy.","s":33.04,"e":33.43},{"w":"It","s":33.64,"e":33.76},{"w":"stays","s":33.76,"e":34.17},{"w":"in","s":34.17,"e":34.31},{"w":"port.","s":34.31,"e":34.69},{"w":"Ship","s":35.24,"e":35.58},{"w":"owners","s":35.58,"e":35.97},{"w":"fought","s":35.97,"e":36.38},{"w":"him.","s":36.38,"e":36.68},{"w":"In","s":37.01,"e":37.1},{"w":"1875,","s":37.1,"e":38.27},{"w":"the","s":38.27,"e":38.36},{"w":"government","s":38.36,"e":38.82},{"w":"dropped","s":38.82,"e":39.23},{"w":"his","s":39.23,"e":39.38},{"w":"law.","s":39.38,"e":39.83},{"w":"So","s":40.18,"e":40.34},{"w":"Plimsoll","s":40.34,"e":40.86},{"w":"stood","s":40.86,"e":41.21},{"w":"up","s":41.21,"e":41.36},{"w":"in","s":41.36,"e":41.48},{"w":"Parliament,","s":41.48,"e":42.01},{"w":"called","s":42.01,"e":42.39},{"w":"them","s":42.39,"e":42.56},{"w":"villains,","s":42.56,"e":43.32},{"w":"and","s":43.32,"e":43.48},{"w":"shook","s":43.48,"e":43.82},{"w":"his","s":43.82,"e":43.99},{"w":"fist","s":43.99,"e":44.37},{"w":"at","s":44.37,"e":44.46},{"w":"the","s":44.46,"e":44.54},{"w":"Speaker.","s":44.54,"e":45.18},{"w":"The","s":45.57,"e":45.64},{"w":"country","s":45.64,"e":46.05},{"w":"took","s":46.05,"e":46.25},{"w":"his","s":46.25,"e":46.38},{"w":"side.","s":46.38,"e":46.85},{"w":"In","s":47.27,"e":47.36},{"w":"1876,","s":47.36,"e":48.5},{"w":"his","s":48.64,"e":48.82},{"w":"line","s":48.82,"e":49.23},{"w":"became","s":49.23,"e":49.68},{"w":"law.","s":49.68,"e":50.2},{"w":"But","s":50.8,"e":51.01},{"w":"owners","s":51.01,"e":51.47},{"w":"got","s":51.47,"e":51.71},{"w":"sneaky.","s":51.71,"e":52.44},{"w":"Some","s":52.75,"e":53.04},{"w":"painted","s":53.04,"e":53.38},{"w":"it","s":53.38,"e":53.5},{"w":"up","s":53.5,"e":53.65},{"w":"on","s":53.65,"e":53.76},{"w":"the","s":53.76,"e":53.82},{"w":"smokestack.","s":53.82,"e":54.68},{"w":"So","s":54.98,"e":55.26},{"w":"the","s":55.26,"e":55.35},{"w":"law","s":55.35,"e":55.62},{"w":"fixed","s":55.62,"e":55.99},{"w":"the","s":55.99,"e":56.09},{"w":"spot,","s":56.09,"e":56.53},{"w":"with","s":56.67,"e":56.81},{"w":"extra","s":56.81,"e":57.23},{"w":"marks","s":57.23,"e":57.56},{"w":"for","s":57.56,"e":57.69},{"w":"fresh","s":57.69,"e":58.07},{"w":"water,","s":58.07,"e":58.53},{"w":"where","s":58.62,"e":58.73},{"w":"ships","s":58.73,"e":59.08},{"w":"float","s":59.08,"e":59.34},{"w":"lower.","s":59.34,"e":59.84},{"w":"Today,","s":60.17,"e":60.61},{"w":"ships","s":60.83,"e":61.13},{"w":"all","s":61.13,"e":61.52},{"w":"over","s":61.52,"e":61.67},{"w":"the","s":61.67,"e":61.75},{"w":"world","s":61.75,"e":62.13},{"w":"still","s":62.13,"e":62.55},{"w":"wear","s":62.55,"e":62.86},{"w":"it.","s":62.86,"e":63.05},{"w":"The","s":63.4,"e":63.47},{"w":"ships","s":63.47,"e":63.83},{"w":"sent","s":63.83,"e":64.09},{"w":"out","s":64.09,"e":64.25},{"w":"to","s":64.25,"e":64.34},{"w":"sink","s":64.34,"e":64.77},{"w":"were","s":64.77,"e":65.01},{"w":"saved","s":65.01,"e":65.51},{"w":"by","s":65.51,"e":65.71},{"w":"a","s":65.71,"e":65.75},{"w":"stripe","s":65.75,"e":66.2},{"w":"of","s":66.2,"e":66.33},{"w":"paint.","s":66.33,"e":66.78},{"w":"Would","s":67.27,"e":67.38},{"w":"you","s":67.38,"e":67.58},{"w":"have","s":67.58,"e":67.68},{"w":"boarded","s":67.68,"e":68.01},{"w":"a","s":68.01,"e":68.05},{"w":"coffin","s":68.05,"e":68.45},{"w":"ship?","s":68.45,"e":68.87}],OLDFIN=OLDW[OLDW.length-1].e+.7;   // plimsoll-line's word timings (its shots run on this clock)
const people=[],pets=[];const dust=G(scene);
const {B:hB,C:hC,S:hS,TT,N:hN,T:TX,tx,O}=LIB.H;
// ---------- palette: navy #1f3a5f, signal red #c8352a, brass gold #f2b84b (mark is white)
const PL={};const place=n=>{for(const k in PL)PL[k].visible=k===n;};
function R0(a,b){return a+(b-a)*rnd();}function PK0(a){return a[Math.floor(rnd()*a.length)];}
const fr=x=>x-Math.floor(x),_as=u=>ez(u)-.045*Math.sin(2*PI*u)*(1-u),V6=(x,y,z,a,b,c)=>[x,y,z,a,b,c];
// ---------- the load line mark (white paint): circle + bar + deck line; ladder version adds the fresh/tropical/winter ticks
function markTex(ladder){return tx(768,384,(q,w,h)=>{q.clearRect(0,0,w,h);q.strokeStyle='#ffffff';q.fillStyle='#ffffff';q.lineWidth=22;q.beginPath();q.arc(250,230,92,0,7);q.stroke();q.fillRect(110,219,280,24);q.fillRect(130,40,240,22);
  q.font='bold 64px Anton';q.textAlign='center';q.fillText('L',118,205);q.fillText('R',382,205);
  if(ladder){q.fillRect(540,70,18,300);for(const[y,l,x2]of[[82,'TF',0],[132,'F',0],[182,'T',1],[232,'S',1],[282,'W',1],[332,'WNA',1]]){const xs=x2?558:466;q.fillRect(xs,y,x2?100:74,16);q.font='bold 34px Anton';q.textAlign=x2?'left':'right';q.fillText(l,x2?670:458,y+16);}}});}
const MT0=markTex(0),MT1=markTex(1);
function addMark(ship,x,y,z,s=1){const g=G(ship,[x,y,z]);const m0=new THREE.Mesh(new THREE.PlaneGeometry(.62*s,.31*s),new THREE.MeshBasicMaterial({map:MT0,transparent:true,depthWrite:false}));const m1=new THREE.Mesh(new THREE.PlaneGeometry(.62*s,.31*s),new THREE.MeshBasicMaterial({map:MT1,transparent:true,depthWrite:false}));
  m0.position.x=.07*s;m1.position.x=.07*s;g.add(m0);g.add(m1);m1.visible=false;const red=new THREE.Mesh(new THREE.RingGeometry(.066*s,.095*s,40),new THREE.MeshBasicMaterial({color:0xff3a2a,transparent:true,opacity:0,depthWrite:false}));red.position.set(-.038*s,-.031*s,.002);g.add(red);
  const wipe=f=>{const c=cl(f);g.scale.set(Math.max(.001,c),1,1);g.position.x=x-(1-c)*.25*s;};g.m0=m0;g.m1=m1;g.red=red;g.wipe=wipe;return g;}
// ---------- rain (thin streaks)
function rain(P,n,box,c){const g=G(P),mt=new THREE.MeshBasicMaterial({color:0xcfd8e6,transparent:true,opacity:.55,depthWrite:false});const gm=new THREE.BoxGeometry(.008,.32,.008);for(let i=0;i<n;i++){const m=new THREE.Mesh(gm,mt);m.u=[rnd(),rnd(),rnd()];m.rotation.z=.25;g.add(m);}
  g.update=t=>g.children.forEach(m=>{const y=box[1]-((m.u[1]*box[1]+t*9)%box[1]);m.position.set(c[0]+(m.u[0]-.5)*box[0]-y*.25,y,c[2]+(m.u[2]-.5)*box[2]);});return g;}
// ---------- foam ring around a hull at the waterline
function foam(P,cx,cz,rx,rz,n=34){const g=G(P),mt=TT(0xf6fbff);for(let i=0;i<n;i++){const a=i/n*PI*2,m=hS(g,R0(.08,.16),0xf6fbff,[cx+Math.cos(a)*rx,.03,cz+Math.sin(a)*rz],null,0,[1.4,.45,1.1]);m.u=[rnd(),a];}g.set=(f,t)=>{g.visible=f>.01;g.children.forEach(m=>{const b=.6+.4*Math.sin(t*6+m.u[0]*9);m.scale.set(1.4*f*b+.001,.45*f*b+.001,1.1*f*b+.001);});};return g;}
// ---------- cargo crates on a ship's deck (local coords), dropped in one by one
function cargo(ship,n){const g=G(ship);const spots=[];for(let i=0;i<n;i++){const r=i%3,c=Math.floor(i/3)%4,l=Math.floor(i/12);spots.push([-.55+c*.42,.6+l*.3,-.22+r*.22]);}
  g.crates=spots.map((p,i)=>{const q=G(g,p);LIB.crate(q,0,0,{w:.3,h:.28,col:PK0([0xc4914f,0xb07a3e,0xd2a061])});q.base=p[1];return q;});
  g.load=(f,t0)=>g.crates.forEach((q,i)=>{const a=i/n,v=cl((f*(1+1.6/n)-a)*n/1.6);q.visible=v>0;q.position.y=q.base+(1-ez(v))*1.4;});return g;}
// ---------- splash drops
function splash(P,n,c,spread=1.2){const g=G(P);for(let i=0;i<n;i++){const m=hS(g,R0(.025,.05),0xeaf6ff,[0,0,0],null,0);m.u=[rnd(),rnd(),rnd()];g.add(m);}
  g.set=(t,on)=>{g.visible=on;g.children.forEach(m=>{const q=fr(m.u[0]+t*1.4);m.position.set(c[0]+(m.u[1]-.5)*spread*2,c[1]+Math.sin(q*PI)*.7*(.5+m.u[2]),c[2]+(m.u[2]-.5)*.5);});};return g;}
// ---------- leak jets from the hull (rotten planks)
function leaks(P,pts){const g=G(P);for(const p of pts)for(let i=0;i<22;i++){const m=hS(g,.016,0x9fd6ee,[0,0,0],null,0,[1,2.2,1]);m.u=[rnd(),p];g.add(m);}
  g.set=(t,on)=>{g.visible=on;g.children.forEach(m=>{const q=fr(m.u[0]+t*1.8),p=m.u[1];m.position.set(p[0]+(m.u[0]-.5)*.05,p[1]+.12*q-.9*q*q,p[2]+q*.55);});};return g;}
// ---------- modern cargo ship (prop, faces +z), ~9 long
function cargoShip(P,x,z,o={}){const g=hN(P,x,z,o);const sh=new THREE.Shape();sh.moveTo(-4.4,-.6);sh.lineTo(3.6,-.6);sh.quadraticCurveTo(4.4,-.5,4.8,.9);sh.lineTo(-4.5,.9);sh.lineTo(-4.4,-.6);
  const e=k=>{const q=new THREE.ExtrudeGeometry(sh,{depth:1.4,bevelEnabled:true,bevelThickness:.04+k,bevelSize:.03+k,bevelSegments:2});q.translate(0,0,-.7);return q;};const hm=add(g,e(0),TT(0x1f3a5f,TX.metal));hm.add(new THREE.Mesh(e(.03),OUTM));
  hB(g,9.2,.36,1.5,0xc8352a,[.1,-.42,0],TX.metal,.015);
  const cols=[0xc8352a,0x2f7fbf,0xf2b84b,0x3a9a5a,0xe8833a,0x8a4ab0,0xf3efe4];for(let i=0;i<9;i++)for(let l=0;l<(i%3===1?3:2);l++)for(const zz of[-.35,.35])hB(g,.8,.42,.66,PK0(cols),[-2.9+i*.82,1.13+l*.44,zz],TX.metal,.012);
  hB(g,1.1,1.8,1.3,0xf3efe4,[-3.85,1.8,0],TX.metal,.015);hB(g,1.5,.3,1.5,0xf3efe4,[-3.85,2.75,0],null,.015);for(let i=0;i<4;i++)hB(g,.2,.18,.02,0x2a3a5a,[-4.25+i*.27,2.35,.66],null,0);hC(g,.16,.2,.8,0x1d1a22,[-4.1,3.25,0],TX.metal,.015);
  g.mark=addMark(g,.6,.2,.76,3);return g;}

// ===== PORT: 1870s harbour, cobbled quay with a stone edge, brick town on the left, the ship moored along the quay
PL.port=G(scene);{const P=PL.port;const K=KIT.set({ground:'cobble',hills:'green',far:'',blades:'cobble',nopeb:1,pieces:[['house',-6.2,-4.6,{wall:0x9a5a44,map:'brick',roof:0x4a4a55}],['house',-8.8,-3.4,{wall:0x7a4a3a,map:'brick',roof:0x3f3f4a,shutter:0xf3efe4}],['house',-5.6,-8.2,{wall:0x3f6f8f,map:'plank',roof:0x4a4a55}],['house',-9.2,-7.4,{wall:0xc0392b,map:'brick',roof:0x3f3f4a}]],scatter:{grass:0,flowers:0,rocks:0,bushes:0}});P.add(K);P.K=K;
  P.sea=LIB.sea(P,60,50,[27,.03,-25.4],LIB.seaTcold);
  hB(P,63,.16,.4,0x8a8478,[27,.02,-.2],TX.rock,.012);hB(P,.4,.16,50,0x8a8478,[-3.2,.02,-25],TX.rock,.012);   // stone quay edge
  for(const bx of[-2.4,5.4])hC(P,.09,.11,.3,0x2a2c33,[bx,.15,-.15],TX.metal,.012,10);
  for(const[x,z]of[[-3.4,1.4],[5.6,1.6]])LIB.lampPost(P,x,z,{});
  P.ship=LIB.galleon(P,1.5,-2.35,{s:1.6,merchant:1,col:0x8a5530,sail:'#f1e8d2',plain:1,flag:'#1f3a5f'});P.ship.mark=addMark(P.ship,-.25,.1,.68,2.2);P.ship.cargo=cargo(P.ship,12);
  P.coff=LIB.galleon(P,1.5,-2.35,{s:1.6,merchant:1,col:0x4a3426,sail:'#8a8070',plain:1,flag:'#3a3a3a'});P.coff.cargo=cargo(P.coff,24);P.coff.leak=leaks(P.coff,[[-.6,.12,.7],[-.15,.1,.7],[.3,.13,.7]]);
  P.steam=LIB.galleon(P,1.5,-2.35,{s:1.6,merchant:1,funnel:1,col:0x8a5530,sail:'#f1e8d2',plain:1,flag:'#1f3a5f'});P.steam.fmark=addMark(P.steam,.55,1.45,.505,.8);P.steam.fmark2=addMark(P.steam,-.25,.1,.68,2.2);
  P.plank=LIB.plank(P,[.2,.12,-.25],[.2,.95,-1.75],{w:.4});
  for(const[x,z,r]of[[-2.6,.5,.2],[-2.2,.9,-.3],[5.6,.4,.5]])LIB.crate(P,x,z,{ry:r});for(const[x,z]of[[-2.9,1.4],[5.2,1.0],[6.0,1.4]])LIB.barrel(P,x,z,{});
  P.foam=foam(P,1.5,-2.35,3.7,1.1);P.spl=splash(P,40,[1.6,.05,-1.4],1.8);
  P.board=LIB.board(P,-1.9,-.05,{ry:.25,w:1.0,h:.55,lines:[['INSURED',96,'#ffd36b']]});P.board.visible=false;
  P.law=LIB.board(P,-.42,-.45,{ry:.1,w:1.05,h:.62,lines:[['1876',96,'#ffd36b'],['LOAD LINE LAW',52,'#ffffff']]});P.law.visible=false;
  P.gold=G(P);for(const[x,z,r]of[[-1.35,.75,.35],[-.75,.95,.28]])LIB.gold(P.gold,x,z,{r,h:.16,n:60});P.gold.visible=false;
  P.coins=G(P);for(let i=0;i<70;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.01,14),new THREE.MeshToonMaterial({color:0xf2b84b,gradientMap:TGR}));m.u=[rnd(),rnd(),rnd()];P.coins.add(m);}P.coins.visible=false;
  P.bunt=G(P);LIB.bunting(P.bunt,[-3.2,2.5,.2],[3.0,2.7,-.4],{sag:.5});P.bunt.visible=false;
  P.boat=LIB.boat(P,.55,-.95,{l:1.3,col:0xf3efe4,stripe:0xc8352a});P.boat.visible=false;}
// ===== PARLIAMENT: sandstone front with columns, steps and a clock tower
PL.parl=G(scene);{const P=PL.parl;const K=KIT.set({ground:'cobble',hills:'green',far:'tree.round',blades:'cobble',nopeb:1,pieces:[],scatter:{grass:0,flowers:0,rocks:0,bushes:4}});P.add(K);P.K=K;
  const st=0xd9c79f;hB(P,10,5.2,1.2,st,[0,2.6,-4.6],TX.plaster,.02);for(let i=0;i<9;i++){hB(P,.42,1.5,.05,0x2a3346,[-4+i,3.6,-3.99],TX.glass,.012);hB(P,.42,1.1,.05,0x2a3346,[-4+i,1.6,-3.99],TX.glass,.012);}
  for(let i=0;i<3;i++)hB(P,5.4-i*.3,.16,1.0-i*.25,0xcfc3a6,[0,.08+i*.16,-3.15-i*.25],TX.rock,.012);
  for(let i=0;i<6;i++)LIB.column(P,-2.25+i*.9,-3.55,{h:3.4,y:.48});
  {const sh=new THREE.Shape();sh.moveTo(-2.8,0);sh.lineTo(2.8,0);sh.lineTo(0,.9);sh.lineTo(-2.8,0);const q=new THREE.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:false});const m=add(P,q,TT(st,TX.plaster),[0,4.05,-4.0]);m.add(new THREE.Mesh(q,OUTM));hB(P,5.8,.25,.9,st,[0,3.95,-3.6],TX.plaster,.015);}
  {const tw=G(P,[4.2,0,-7.5]);hB(tw,1.7,9,1.7,st,[0,4.5,0],TX.plaster,.02);hB(tw,1.9,.3,1.9,0xcfc3a6,[0,9.1,0],null,.015);const cc=add(tw,new THREE.CylinderGeometry(.6,.6,.06,32),TT(0xfaf5e6),[0,7.6,.88]);cc.rotation.x=PI/2;add(tw,new THREE.TorusGeometry(.6,.05,8,32),TT(0xf2b84b),[0,7.6,.9]);
    hB(tw,.04,.45,.03,0x1d1a22,[0,7.75,.93],null,0).rotation.z=.6;hB(tw,.04,.32,.03,0x1d1a22,[.05,7.62,.94],null,0).rotation.z=-1.2;add(tw,new THREE.ConeGeometry(1.0,2.4,4),TT(0x4a5a5a,TX.metal),[0,10.4,0]).rotation.y=PI/4;}
  for(const x of[-3.3,3.3])LIB.lampPost(P,x,-2.2,{});
  P.board=LIB.board(P,2.3,-1.5,{ry:-.25,w:1.05,h:.62,lines:[['1875',96,'#ffd36b'],['LAW DROPPED',58,'#ffffff']]});}
// ===== OPEN SEA: storm (hook) and sunset (today)
PL.sea=G(scene);{const P=PL.sea;P.water=LIB.sea(P,400,300,[0,0,-100]);P.coff=LIB.galleon(P,0,-1,{s:1.6,merchant:1,col:0x4a3426,sail:'#8a8070',plain:1,flag:'#3a3a3a'});P.coff.cargo=cargo(P.coff,24);P.coff.cargo.load(1);
  P.foam=foam(P,0,-1,3.4,1.0,40);P.spl=splash(P,60,[0,.05,-.2],3);P.rain=rain(P,420,[12,7,10],[0,0,-1]);
  P.cs=[cargoShip(P,0,-2,{}),cargoShip(P,-14,-22,{ry:.3}),cargoShip(P,16,-30,{ry:-.4})];
  for(const[x,z,s]of[[-16,-50,6],[20,-60,8]])LIB.rock(P,x,z,{rs:s,n:5,col:0x6f8a5a});}
// ===== PRISON CELL
PL.cel=G(scene);{const P=PL.cel;P.cell=LIB.cell(P);const cl2=new THREE.PointLight(0xffe0b0,4,6,1.2);cl2.position.set(-.5,2.0,.6);P.add(cl2);P.bars=LIB.cellBars(P,1.15);}

const SUNSET=grad([[0,'#3b4a8f'],[.35,'#a86aa0'],[.6,'#f29a6a'],[.8,'#ffd08a'],[1,'#ffe8c2']]);
const STORM=grad([[0,'#232a38'],[.45,'#3e4658'],[.75,'#5d6676'],[1,'#7f8896']]);
function sunset(){scene.background=SUNSET;sun.color.set(0xffa060);sun.intensity=2.6;sun.position.set(-8,2.6,-4);hemi.color.set(0xffc8a0);hemi.groundColor.set(0x8a6a9a);hemi.intensity=.75;rim.color.set(0xff9a60);scene.fog=new THREE.Fog(0xf2b08a,18,70);}
function storm(t){scene.background=STORM;sun.intensity=.9;sun.color.set(0xb8c4d8);hemi.color.set(0x9aa8c0);hemi.groundColor.set(0x3a4050);const fl=t>.85&&t<1.05?1:0;hemi.intensity=.6+fl*1.6;scene.fog=new THREE.Fog(0x4a5262,8,40);}
// ---------- cast
const OUT={
  plim:{coat:'#1f3a5f',shirt:'#ffffff',lapel:1,buttons:'#f2b84b',tie:'#c8352a',flaps:1,hairS:'side',hair:'#5a3a22',beard:'#5a3a22',must:'#5a3a22',glove:'#ffffff',boot:'#2a1a12',stitch:1},
  owner:{coat:'#4a4a52',shirt:'#f4efe4',vest:'#f2b84b',tie:'#2a2a2a',lapel:1,buttons:'#f2b84b',cap:'tophat',capC:'#2a2a30',must:'#d9d4cc',hairS:'short',hair:'#d9d4cc',glove:'#ffffff',boot:'#1a1a1a',flaps:1},
  owner2:{coat:'#5a3a2a',shirt:'#f4efe4',tie:'#c8352a',lapel:1,cap:'tophat',capC:'#3a2a22',hairS:'short',hair:'#3a2a20',must:'#3a2a20',glasses:1,glove:'#ffffff',boot:'#1a1a1a'},
  sailor:{coat:'#f6efe0',stripes:'#1f3a5f',kerchief:'#c8352a',cap:'bandana',capC:'#1f3a5f',shortSleeve:1,stubble:1,glove:'#ffffff',boot:'#5a3a1e'},
  sailor2:{coat:'#2f4f7f',collar:'point',collarC:'#2f4f7f',kerchief:'#f2b84b',cap:'beret',capC:'#1d1a22',hairS:'short',hair:'#a4472b',freckles:1,glove:'#ffffff',boot:'#3a2418'},
  speaker:{coat:'#1d1a22',shirt:'#ffffff',kerchief:'#ffffff',hairS:'messy',hair:'#f4f1ea',must:'#f4f1ea',glasses:1,glove:'#ffffff',boot:'#1a1a1a',browAlways:1},
};
const PM=pup(OUT.plim),OW=pup(OUT.owner),O2=pup(OUT.owner2),SA=pup(OUT.sailor),S2=pup(OUT.sailor2),SP=pup(OUT.speaker);
const W1=pup({...OUTFIT.woman,coat:'#c8352a'}),K1=pup({...OUTFIT.kid,coat:'#1f3a5f'}),S3=pup({...OUT.sailor,stripes:'#c8352a',capC:'#c8352a',hairS:'short',beard:'#3a2a20'});
const CAST=[PM,OW,O2,SA,S2,SP,W1,K1,S3];let PINIT=0;const XC=[];
// ---------- helpers
const SH_Y=.025;function draft(s,d){s.position.y=SH_Y-d*1.6;}   // d = waterline height on the hull (local units): -.125 empty, .03 at the mark, .6 deck awash
function port(t,o={}){place('port');const P=PL.port;P.K.update(t);LIB.wave(t);LIB.seaTcold.offset.set(t*.006,t*.003);
  const sh=o.ship||'ship';for(const k of['ship','coff','steam'])P[k].visible=k===sh;const S=P[sh];S.rotation.z=.012*Math.sin(t*1.1);
  for(const k of['board','law','gold','coins','bunt','boat'])P[k].visible=!!o[k];P.plank.visible=o.plank!==false;P.foam.set(o.foam||0,t);P.spl.set(t,!!o.spl);
  if(P.coff.leak)P.coff.leak.set(t,!!o.leak);return S;}
function parl(t){place('parl');PL.parl.K.update(t);LIB.wave(t);}
function sea(t){place('sea');const P=PL.sea;LIB.wave(t);LIB.seaT.offset.set(t*.05,t*.01);}
const SL=[];const shot=(a,fn)=>SL.push([a,fn]);
const TW=(q,n=0)=>ph(q,n),WE=q=>{const i=words.findIndex(w=>w.s===TW(q));return words[i+q.split(' ').length-1].e;};
// hook: [new start, new end, old start, old end] (old = plimsoll-line's clock)
const HK=[[0,TW('until the'),4.3,6.3],[TW('until the'),TW('His sailors'),0,2.05],[TW('His sailors'),TW('so they'),17.2,20.2],[TW('so they'),TW('And he sent'),20.7,22.4],[TW('And he sent'),TW('On purpose'),8.0,9.55],
 [TW('On purpose'),TW('You see'),9.6,10.75],[TW('You see'),TW('The trick'),2.1,4.25],[TW('The trick'),TW('Sailors called'),10.8,17.15],[TW('Sailors called'),TW('Then Samuel'),0,2.05]];
// after the hook the script is word for word the old one: pair the words from "Then Samuel"
const _ow=OLDW,_i0=_ow.findIndex((w,i)=>w.w==='Then'&&_ow[i+1].w==='Samuel'),_j0=words.findIndex((w,i)=>w.w==='Then'&&words[i+1].w==='Samuel');
const PR=[];for(let k=0;_i0+k<_ow.length&&_j0+k<words.length;k++)PR.push([words[_j0+k].s,_ow[_i0+k].s]);PR.push([FIN,OLDFIN]);
function OLD(t){for(const[a,b,oa,ob]of HK)if(t<b)return oa+(ob-oa)*cl((t-a)/(b-a));if(t<PR[0][0])return PR[0][1];
  for(let i=1;i<PR.length;i++)if(t<PR[i][0]){const[a,oa]=PR[i-1],[b,ob]=PR[i];return oa+(ob-oa)*(t-a)/(b-a);}return OLDFIN;}
function NEW(o){if(o>=22.5){for(let i=1;i<PR.length;i++)if(o<PR[i][1]){const[a,oa]=PR[i-1],[b,ob]=PR[i];return a+(b-a)*(o-oa)/(ob-oa);}return FIN;}
  for(const[a,b,oa,ob]of HK)if(o>=oa&&o<=ob)return a+(b-a)*(o-oa)/(ob-oa);return null;}
const L0=label('SINKING PAID MORE',50,22,104,TW('a sunk ship')+.1,TW('The trick')-.1,'badge');const L1=label('COFFIN SHIPS',50,24,120,TW('coffin ships'),TW('Then Samuel')-.1,'badge');
const L2=label('Would you have boarded?',50,16,92,TW('Would you'),FIN,'#222');

// A (0) hook: storm at sea, an overloaded coffin ship goes down, waves over the deck
shot(0,(t,u)=>{sea(t);storm(t);const P=PL.sea;P.cs.forEach(c=>c.visible=false);P.coff.visible=true;P.water.material.color.set(0x56667a);P.rain.visible=true;P.rain.update(t);
  const s=P.coff;s.position.set(0,lerp(-.75,-1.55,ez(u)),-1);s.rotation.z=.08*Math.sin(t*1.6)+lerp(0,.12,u);s.rotation.x=.04*Math.sin(t*1.2);P.foam.set(1,t);P.spl.set(t,true);
  cam(V6(8.5,.8,10,0,1.0,-1),V6(7.0,.7,8.6,0,.9,-1),ez(u),t,.03,hit(t,.9,.4));});
// B (2.1) the owner on the quay: coin eyes, money in hand
shot(2.1,(t,u)=>{port(t,{gold:1,ship:'coff'});draft(PL.port.coff,.2);PL.port.coff.cargo.load(1);pput(OW,-1.05,.55);prun(OW,t,[[2.1,'hips',{prop:'money',eyes:'coin',smile:1,mouth:.4}],[3.0,'cheer',{prop:'money',eyes:'coin',smile:1,mouth:.9}]]);
  const p=pop(t,2.13,.3);cam(V6(-.7,1.05,2.6-p*.3,-1.05,1.15,0),V6(-.8,1.1,2.25-p*.3,-1.05,1.18,0),ez(u),t,.01,hit(t,2.13));});
// C (4.3) loading the rotten ship until the water comes over the deck; the owner waves it out
shot(4.3,(t,u)=>{const S=port(t,{ship:'coff',foam:cl((t-6.6)/.6),spl:t>6.9&&t<8.6});S.cargo.load(cl((t-4.35)/2.6));draft(S,lerp(-.05,.58,ez(cl((t-4.6)/2.9))));
  pput(OW,.25,.8);prun(OW,t,[[4.3,'point',{eyes:'smug',smirk:1}],[8.29,'wave',{eyes:'smug',smile:1,mouth:.5}]]);
  cam(V6(.7,.9,4.2,.6,.9,-1.6),V6(.9,1.3,4.9,.7,.8,-1.6),ez(u),t,.01,hit(t,6.98,.35));});
// D (9.6) "On purpose." smug close-up with a punch-in
shot(9.6,(t,u)=>{const S=port(t,{ship:'coff',foam:.6});CAPY=86;S.cargo.load(1);draft(S,.5);pput(OW,-.9,.6);prun(OW,t,[[9.6,'hips',{eyes:'smug',smirk:1,mouth:.2}]]);
  const p=pop(t,9.66,.3);cam(V6(-.75,1.2,2.05-p*.35,-.9,1.3,.6),V6(-.75,1.2,1.85-p*.35,-.9,1.3,.6),ez(u),t,.006,hit(t,9.66));});
// E (10.8) insurance: the INSURED board, the rotten hull leaking, then coins pour on "sinks, you get paid"
shot(10.8,(t,u)=>{const S=port(t,{ship:'coff',board:1,leak:t>12.9,gold:t>15.3,coins:t>15.2&&t<17.2});S.cargo.load(1);draft(S,-.05);
  pput(OW,-1.0,.55);prun(OW,t,[[10.8,'present',{eyes:'smug',smile:1,mouth:.5}],[12.85,'point',{eyes:'open',smirk:1}],[15.43,'cheer',{eyes:'coin',smile:1,mouth:.9}]]);
  const P=PL.port;P.gold.scale.set(1,.2+.8*ez(cl((t-15.4)/1.2)),1);P.coins.children.forEach(c=>{const q=fr(c.u[0]+t*1.3);c.position.set(-1.05+(c.u[1]-.5)*.9,2.4*(1-q),.8+(c.u[2]-.5)*.5);c.rotation.set(t*5+c.u[1]*9,0,t*3);});
  const w=ez(cl((t-12.7)/.7)),w2=ez(cl((t-15.0)/.5));
  cam(V6(lerp(-.6,.7,w),lerp(1.2,.6,w),lerp(3.2,1.5,w),lerp(-1.4,.6,w),lerp(1.1,.3,w),lerp(-.1,-1.3,w)),V6(-.85,1.25,3.0,-1.05,1.15,.3),w2,t,.01,hit(t,15.45));});
// F (17.2) sailors look up at the coffin ship; one folds his arms at the gangplank
shot(17.2,(t,u)=>{const S=port(t,{ship:'coff'});S.cargo.load(1);draft(S,.35);pput(SA,.0,.35);prun(SA,t,[[17.2,'scared',{sweat:1}],[19.5,'cross',{eyes:'angry',smile:-.6}]]);pput(S2,-1.15,.7);prun(S2,t,[[17.2,'hips',{eyes:'wide',sweat:1,mouth:.5}]],{ph:2});
  cam(V6(-.3,.45,3.3,.0,1.6,-2),V6(-.45,.6,2.9,-.1,1.35,-1),ez(u),t,.01);});
// G (20.7) jail: push in through the bars, a slam on "jail"
shot(20.7,(t,u)=>{place('cel');pput(SA,-.98,-.82,{y:.26});prun(SA,t,[[20.7,'knees',{sit:1,eyes:'sad',smile:-.6}],[21.4,'knees',{sit:1,eyes:'closed',smile:-.7,tears:1}]]);cam(V6(-.98,1.3,2.9,-.98,1.1,-1),V6(-.98,1.2,1.7,-.98,1.08,-1),ez(u),t,.004,hit(t,21.38));});
// H (22.5) Plimsoll walks onto the quay, thinks, star eyes on "idea"
shot(22.5,(t,u)=>{const S=port(t,{ship:'ship'});S.cargo.load(0);draft(S,-.12);const wk=ez(cl((t-22.5)/1.3));pput(PM,lerp(-2.4,-.6,wk),.45);
  prun(PM,t,wk<1?[[22.5,'hips',{walk:1,dir:1,eyes:'open'}]]:[[23.8,'think',{eyes:'open'}],[24.3,'fist',{eyes:'star',mouth:.9,smile:1}]]);
  const p=pop(t,24.3,.3);cam(V6(-1.6,1.0,3.3,-1.3,1.1,0),V6(-.45,1.1,2.95-p*.25,-.55,1.2,.2),ez(u),t,.008,hit(t,24.32));});
// I (26.7) painting the line on the hull from a rowboat
shot(26.7,(t,u)=>{const S=port(t,{ship:'ship',boat:1,plank:false});S.cargo.load(0);draft(S,-.125);const M=S.mark;M.m0.visible=true;M.m1.visible=false;M.red.material.opacity=0;M.wipe(cl((t-27.0)/1.6));
  pput(PM,.5,-.95,{y:.12});prun(PM,t,[[26.7,'point',{prop:'brush',eyes:'open',mouth:.3,smile:.5}],[28.6,'present',{eyes:'happy',smile:1,mouth:.6}]]);PM.g.position.y=.12+.02*Math.sin(t*2);
  cam(V6(.75,.85,2.4,.75,.6,-1.2),V6(.85,.85,2.1,.8,.58,-1.2),ez(u),t,.006);});
// J (29.3) the test: cargo goes in, the ship sinks to the line, then past it (red flash), then Plimsoll says no
shot(29.3,(t,u)=>{const S=port(t,{ship:'ship',foam:0});const M=S.mark;M.wipe(1);M.m0.visible=true;M.m1.visible=false;S.cargo.load(cl((t-29.35)/2.4));
  draft(S,t<31.5?lerp(-.125,.03,ez(cl((t-29.4)/1.6))):lerp(.03,.13,ez(cl((t-31.5)/.6))));M.red.material.opacity=t>32.0&&t<33.6?.6+.4*Math.sin(t*14):0;
  const w=ez(cl((t-33.5)/.5));pput(PM,.2,.4);prun(PM,t,[[29.3,'hips',{eyes:'open'}],[32.05,'scared',{}],[33.6,'present',{eyes:'angry',mouth:.6,smile:-.2}]]);pput(SA,1.0,.5);prun(SA,t,[[29.3,'hips',{eyes:'open'}],[33.9,'cheer',{eyes:'happy',smile:1,mouth:.8}]],{ph:2});
  PM.g.visible=SA.g.visible=t>33.3;cam(V6(1.2,.7,2.5,1.1,.45,-1.3),V6(.65,1.0,3.6,.55,1.0,-.3),w,t,.006,hit(t,32.07,.3));});
// K (35.15) owners fight him outside Parliament; 1875, the law dropped
shot(35.15,(t,u)=>{parl(t);pput(PM,-.45,.3);prun(PM,t,[[35.15,'hips',{eyes:'open',sweat:1}],[38.8,'facepalm',{}]]);pput(OW,.2,.15);prun(OW,t,[[35.15,'shout',{}],[37.0,'point',{eyes:'smug',smirk:1}]]);pput(O2,.75,-.6);prun(O2,t,[[35.15,'shout',{}],[37.2,'cross',{eyes:'smug'}]],{ph:2});
  const w=ez(cl((t-36.9)/.7));cam(V6(.15,1.0,4.4,.15,1.1,-.3),V6(1.9,1.35,2.9,2.3,1.55,-1.5),w,t,.008,hit(t,38.84,.3));});
// L (40.1) Plimsoll on the steps: "villains!", then whip to the Speaker as he shakes his fist
shot(40.1,(t,u)=>{parl(t);pput(PM,-.5,-.9,{y:.16});prun(PM,t,[[40.1,'point',{eyes:'angry',mouth:.4,smile:-.4}],[42.0,'shout',{}],[43.4,'fist',{eyes:'angry',mouth:.9,smile:-.5}]]);pput(SP,.75,-2.4,{y:.48});prun(SP,t,[[40.1,'hips',{eyes:'open'}],[44.6,'scared',{sweat:1}]],{ph:1});
  const w=ez(cl((t-44.35)/.35));cam(V6(-.3,.6,1.9,-.5,1.35,-.9),V6(.4,1.1,1.6,.6,1.4,-2.4),w,t,.01,hit(t,42.02,.3)+hit(t,43.45)+hit(t,44.62,.3));});
// M (45.5) the country takes his side: crowd cheering under bunting, then the 1876 board and the marked ship
shot(45.5,(t,u)=>{const S=port(t,{ship:'ship',bunt:1,law:t>48.4});S.cargo.load(1);draft(S,-.03);S.mark.wipe(1);S.mark.red.material.opacity=0;PL.port.law.scale.setScalar(Math.max(.001,pop(t,48.4,.3)));
  pput(PM,.45,.55);prun(PM,t,[[45.5,'cheer',{smile:1,mouth:.9,eyes:'happy'}],[47.4,'present',{smile:1,mouth:.6}]]);pput(SA,1.15,-.35);prun(SA,t,[[45.5,'cheer',{smile:1,mouth:.8}]],{ph:1});pput(W1,1.9,-.25);prun(W1,t,[[45.5,'clap',{smile:1,mouth:.7}]],{ph:2});
  pput(K1,-2.1,-.2);prun(K1,t,[[45.5,'cheer',{smile:1,mouth:.9}]],{ph:3});pput(S3,2.3,-.3);prun(S3,t,[[45.5,'wave',{smile:1,mouth:.6}]],{ph:4});
  cam(V6(.6,1.0,3.6,.6,1.1,-.4),V6(.3,2.0,5.0,.3,.8,-1.6),_as(u),t,.008,hit(t,48.45,.25));});
// N (50.7) sneaky owner with a brush, then tilt up the smokestack to the mark painted up there
shot(50.7,(t,u)=>{const S=port(t,{ship:'steam'});draft(S,-.05);S.fmark.wipe(cl((t-52.8)/.7));S.fmark2.visible=false;pput(OW,-.5,.4);prun(OW,t,[[50.7,'sneak',{prop:'brush'}],[51.7,'hips',{prop:'brush',eyes:'smug',smirk:1}]]);
  const w=ez(cl((t-52.5)/1.0));cam(V6(-.4,1.0,2.4,-.5,1.15,.3),V6(2.4,2.3,1.9,2.4,2.45,-1.5),w,t,.008);});
// O (54.9) the law fixes the spot: the full mark with the fresh / tropical / winter ladder; the ship settles lower in fresh water
shot(54.9,(t,u)=>{const S=port(t,{ship:'ship',plank:false});S.cargo.load(1);const M=S.mark;M.wipe(1);M.m0.visible=t<56.6;M.m1.visible=t>=56.6;M.red.material.opacity=0;draft(S,t<58.7?-.03:lerp(-.03,.02,ez(cl((t-58.7)/.8))));
  M.m1.scale.setScalar(t>=56.6?Math.max(.001,pop(t,56.6,.3)):1);cam(V6(1.3,.6,4.6,1.35,.35,-1.3),V6(1.4,.5,3.7,1.4,.32,-1.3),ez(u),t,.004,hit(t,56.65,.2));});
// P (60.1) today, golden sunset: modern cargo ships wearing the mark, camera flies along
shot(60.1,(t,u)=>{sea(t);sunset();const P=PL.sea;P.coff.visible=false;P.foam.set(0,t);P.spl.set(t,false);P.rain.visible=false;P.water.material.color.set(0xffffff);P.cs.forEach(c=>c.visible=true);
  const x=(t-60.1)*.4;P.cs[0].position.set(x,0,-2);cam(V6(x+10,3.0,12,x+.3,1.0,-2),V6(x+7,2.0,10,x+.5,.9,-2),ez(u),t,.012);return 1;});
// Q (63.35) back at the quay at sunset: the stripe of paint whole and centred, Plimsoll proud, the owner beaten
shot(63.35,(t,u)=>{const S=port(t,{ship:'ship',plank:false});sunset();S.cargo.load(1);draft(S,.03);const M=S.mark;M.wipe(1);M.m0.visible=true;M.m1.visible=false;M.red.material.opacity=0;
  pput(PM,.5,.3);prun(PM,t,[[63.35,'present',{smile:1,mouth:.6,eyes:'happy'}]]);pput(OW,1.7,.35);prun(OW,t,[[63.35,'cross',{eyes:'sad',smile:-.6}],[66.2,'facepalm',{}]]);
  cam(V6(1.1,.95,4.9,1.1,.8,-1.0),V6(1.1,1.1,5.9,1.1,.85,-.8),_as(u),t,.008);return 1;});
// R (67.2) the question: the gangplank up to the dark coffin ship, a sailor hesitating at the bottom
shot(67.2,(t,u)=>{const S=port(t,{ship:'coff',foam:.4});sunset();S.cargo.load(1);draft(S,.45);pput(SA,.2,.55);prun(SA,t,[[67.2,'chin',{eyes:'open',sweat:1}]]);
  cam(V6(.9,.8,3.9,.6,1.0,-.9),V6(.8,.85,3.5,.6,1.05,-.9),ez(u),t,.008);return 1;});
HK.slice(1).forEach(h=>XC.push([h[0]-.12,'whoosh']));for(let i=1;i<SL.length;i++)if(SL[i][0]>=22.5){const n=NEW(SL[i][0]);n!=null&&XC.push([n-.12,'whoosh']);}
[[.9,'thud'],[2.13,'ding'],[6.98,'thud'],[9.66,'thud'],[15.45,'ding'],[21.38,'thud'],[24.32,'sparkle'],[28.6,'sparkle'],[32.07,'thud'],[38.84,'thud'],[42.02,'thud'],[43.45,'thud'],[48.45,'ding'],[53.3,'sparkle'],[56.65,'pop'],[66.4,'sparkle']].forEach(([o,n])=>{const v=NEW(o);v!=null&&XC.push([v,n]);});
// 2-3 word caption groups (rulebook: short phrases, not single words)
const CG=[];{let g=[];for(let i=0;i<words.length;i++){const w=words[i],n=words[i+1];g.push(w);const brk=/[.,?!]$/.test(w.w)||g.length>=3||!n||n.s-w.e>.3||(g.map(x=>x.w).join(' ')+' '+n.w).length>15;if(brk){CG.push({s:g[0].s,e:g[g.length-1].e,w:g.map(x=>x.w).join(' ')});g=[];}}}
function caption2(t){let cur=null;for(let i=0;i<CG.length;i++){const w=CG[i],n=CG[i+1],end=n&&n.s-w.e<.3?n.s:w.e+.22;if(t>=w.s-.02&&t<end){cur=w;break;}}
  if(!cur){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=cur.w;capEl.style.top=CAPY+'%';const sc=.74+.08*pop(t,cur.s-.02,.1);capEl.style.transform=`translate(-50%,-50%) scale(${sc})`;}
const PV=QS.get('pv');
function update(t){
  if(!PINIT){both(CAST.map(p=>p.g));PINIT=1;}
  CAST.forEach(p=>p.g.visible=false);env('day');rim.color.set(0xffc98a);BLUR=1.2;CAPY=70;
  if(PV){place(PV);const P=PL[PV];P.K&&P.K.update(t);LIB.wave(t);camera.fov=50;camera.updateProjectionMatrix();
    const c=[[0,1.0,4.2,0,1.0,-1],[.4,.9,3.2,-.4,1.0,-.5],[2.2,2.2,6.5,0,.6,-3]][Math.floor(t)%3];cam(c,c,0,t,0);capEl.style.display='none';labels(t);return;}
  const T0=t,to=OLD(t);{const t=to;var sh=SL.filter(x=>t>=x[0]).pop()||SL[0],nx=SL[SL.indexOf(sh)+1],b=nx?nx[0]:OLDFIN,u=cl((t-sh[0])/(b-sh[0]));camera.fov=46;CAPY=70;var keep=sh[1](t,u,sh[0],b);}t=T0;camera.updateMatrixWorld();CAST.forEach(p=>{if(p.g.visible)p.g.rotation.y=Math.atan2(camera.position.x-p.g.position.x,camera.position.z-p.g.position.z);});if(!keep){camera.fov=46;}camera.updateProjectionMatrix();
  caption2(t);labels(t);
}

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
          // everything that must be sharp: characters, animals, held props
only(dust);                                           // effects drawn on top: glows, arrows, bubbles
window.renderAt=t=>{update(t);draw();};
window.CUES=[...L.map(o=>[+o.a.toFixed(2),'pop']),...Object.values(S).map(v=>[+v.toFixed(2),'whoosh']),...XC.map(([v,n])=>[+v.toFixed(2),n])];
window.S=S;window.T=T;window.ready=true;
