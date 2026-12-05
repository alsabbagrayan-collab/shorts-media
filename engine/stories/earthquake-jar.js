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
const SKY={day:FLAT?grad([[0,'#2a82e4'],[.26,'#63b4f5'],[.42,'#bfe2fa'],[.54,'#ffe8c2'],[1,'#ffd9a6']]):grad([[0,'#3d76c8'],[.24,'#7fb0e6'],[.40,'#e8cfd0'],[.52,'#ffd3a4'],[1,'#ffc084']]),dusk:grad([[0,'#141a44'],[.45,'#4a3672'],[.75,'#c8607a'],[1,'#f6a45c']]),space:grad([[0,'#060b24'],[1,'#12305e']])};
const FOG=new THREE.Fog(0xf3d8a8,22,80);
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

// =================== LOTTERY 14 TIMES: sets ===================
const KIT=makeKit({FLAT,THREE,scene,G,add,box,cyl,sph,M,BM,ctex,rnd,glow,TEX,speck,textPlane});
const SETS={ro:KIT.set(KIT.presets.town),au:KIT.set(KIT.presets.market),va:KIT.set(KIT.presets.farm)};
let SET=SETS.ro;const useSet=n=>{for(const k in SETS)SETS[k].visible=k===n;for(const k in PL)PL[k].visible=k===n;if(SETS[n])SET=SETS[n];};
const dust=G(scene);for(let i=0;i<30;i++){const d=glow(dust,0xfff3d0,.05+rnd()*.07,[0,0,0],false);d.material.opacity=.25+rnd()*.3;d.u=[rnd(),rnd(),rnd(),rnd()];}
// palette: lottery red, gold, money green
const RED=0xd62828,GOLD=0xf2b61c,GRN=0x2e9d5b;
// ---------- the key prop: lottery tickets (single, bundles, piles)
const tkT=ctex(256,384,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#d62828';x.fillRect(0,0,w,70);x.fillStyle='#f2b61c';x.fillRect(0,70,w,10);
  x.fillStyle='#fff';x.font='bold 46px Mont';x.textAlign='center';x.fillText('LOTTO',w/2,52);x.font='bold 26px Mont';
  for(let r=0;r<7;r++)for(let q=0;q<5;q++){const n=r*5+q+1,cx=36+q*46,cy=118+r*38;x.fillStyle='#c9302c';x.fillText(n,cx,cy+9);if((n*7)%11<2){x.strokeStyle='#1c1c1c';x.lineWidth=4;x.beginPath();x.arc(cx,cy,17,0,7);x.stroke();}}});
const tkT2=tkT.clone();tkT2.wrapS=tkT2.wrapT=THREE.RepeatWrapping;tkT2.repeat.set(-1,-1);tkT2.offset.set(1,1);tkT2.needsUpdate=true;const tkM=new THREE.MeshBasicMaterial({map:tkT}),tkM2=new THREE.MeshBasicMaterial({map:tkT2}),tkB=TBM(0xfffaf0);
function ticket(P,s=1,p=[0,0,0]){const g=G(P,p);const m=box(g,.3*s,.45*s,.012,[tkB,tkB,tkB,tkB,tkM,tkM2]);return g;}
const bdT=ctex(128,128,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='rgba(120,100,80,.35)';for(let i=4;i<h;i+=7)x.fillRect(0,i,w,2);x.fillStyle='#d62828';x.fillRect(w*.42,0,w*.16,h);});
const bdM=new THREE.MeshBasicMaterial({map:bdT}),bdTop=new THREE.MeshBasicMaterial({map:tkT});
function bundle(P,p=[0,0,0],s=1){const g=G(P,p);box(g,.32*s,.18*s,.46*s,[bdM,bdM,bdTop,bdM,bdM,bdM],[0,.09*s,0]);return g;}
function pile(P,rows,s=1){const g=G(P);g.items=[];for(let r=0;r<rows;r++){const n=rows-r;for(let i=0;i<n;i++)for(let j=0;j<Math.max(1,n-1);j++){const b=bundle(g,[(i-(n-1)/2)*.36*s+(rnd()-.5)*.04,r*.185*s,(j-(Math.max(1,n-1)-1)/2)*.5*s],s);b.rotation.y=(rnd()-.5)*.25;g.items.push(b);}}g.show=f=>{const n=Math.round(g.items.length*cl(f));g.items.forEach((b,i)=>b.visible=i<n);};return g;}
// ---------- coins (the jackpot) and bills
const coinM=TBM(GOLD);
function coins(P,n){const g=G(P);g.items=[];for(let i=0;i<n;i++){const r=Math.sqrt(i/n)*1.1,a=i*2.4,h=Math.max(0,.9*(1-r/1.1))*rnd();const c=cyl(g,.09,.03,coinM,[Math.cos(a)*r,.015+h,Math.sin(a)*r*.7],1);c.rotation.set((rnd()-.5)*.8,0,(rnd()-.5)*.8);g.items.push(c);}g.show=f=>{const k2=Math.round(n*cl(f));g.items.forEach((c,i)=>c.visible=i<k2);};return g;}
const billT=ctex(128,64,(x,w,h)=>{x.fillStyle='#7cc47f';x.fillRect(0,0,w,h);x.strokeStyle='#2e7d32';x.lineWidth=5;x.strokeRect(5,5,w-10,h-10);x.fillStyle='#2e7d32';x.font='bold 40px Mont';x.textAlign='center';x.fillText('$',w/2,h/2+14);});
const bills=G(scene);for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.PlaneGeometry(.34,.17),new THREE.MeshBasicMaterial({map:billT,side:THREE.DoubleSide}));b.u=[rnd(),rnd(),rnd()];bills.add(b);}
function flyBills(t,a,cx,cy,cz,spread=1.4){bills.visible=t>=a;const u=t-a;bills.children.forEach((b,i)=>{const q=b.u,ang=q[0]*6.28,v=1.4+q[1]*1.4;b.position.set(cx+Math.cos(ang)*v*u*spread*.6,cy+(2.2+q[2]*1.5)*u-1.6*u*u,cz+Math.sin(ang)*.3*u);b.rotation.set(u*5*q[1],u*4*q[2],u*3);});}
// ---------- jackpot screen (in-world number that counts up)
function board(P){const g=G(P),c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
  cyl(g,.07,2.2,TBM(0x3a3f46),[-.9,1.1,0]);cyl(g,.07,2.2,TBM(0x3a3f46),[.9,1.1,0]);box(g,2.3,1.25,.16,TBM(RED),[0,2.6,0]);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(2.05,1.02),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));scr.position.set(0,2.6,.085);g.add(scr);
  let last='';g.set=(v,top='JACKPOT')=>{const s=top+'|'+v;if(s===last)return;last=s;x.fillStyle='#14100c';x.fillRect(0,0,512,256);x.fillStyle='#f2b61c';x.font='900 52px Mont';x.textAlign='center';x.fillText(top,256,72);
    x.fillStyle='#fff3c4';x.font='900 '+(v.length>9?72:92)+'px Mont';x.fillText(v,256,182);x.strokeStyle='#f2b61c';x.lineWidth=6;x.strokeRect(10,10,492,236);tx.needsUpdate=true;};g.set('$0');return g;}
const money=v=>'$'+Math.round(v).toLocaleString('en-US');
// ---------- kiosk, desks, computers, printer, ball machine, crates, suitcase, magnifier
function kiosk(P){const g=G(P);box(g,1.9,1.05,.7,TBM(RED),[0,.525,0]);box(g,2.0,.08,.8,TBM(0xfff3e0),[0,1.09,0]);box(g,1.9,.12,.72,TBM(GOLD),[0,.86,.01]);
  for(const x of[-.9,.9])cyl(g,.05,1.4,TBM(0x6b4226),[x,1.8,-.3]);const aw=box(g,2.2,.1,1.1,TBM(0xfff3e0),[0,2.5,-.05]);aw.rotation.x=-.18;for(let i=0;i<5;i++){const st=box(g,.22,.11,1.11,TBM(RED),[-.88+i*.44,2.505,-.05],0);st.rotation.x=-.18;}
  for(let i=0;i<5;i++)ticket(g,.8,[-.7+i*.35,1.32,-.18]).rotation.x=-.2;return g;}
function desk(P,p){const g=G(P,p);box(g,1.3,.08,.7,TBM(0x9b6a3c),[0,.75,0]);for(const x of[-.58,.58])box(g,.08,.75,.6,TBM(0x7a4a22),[x,.375,0]);
  box(g,.55,.4,.06,TBM(0x2a2e35),[0,1.08,-.18]);const s=new THREE.Mesh(new THREE.PlaneGeometry(.47,.32),new THREE.MeshBasicMaterial({color:0x7fd8ff,toneMapped:false}));s.position.set(0,1.08,-.145);g.add(s);g.scr=s;
  box(g,.08,.1,.08,TBM(0x2a2e35),[0,.85,-.2]);box(g,.4,.03,.14,TBM(0xe8e8e8),[0,.8,.12]);return g;}
function printer(P,p){const g=G(P,p);box(g,.9,.55,.7,TBM(0xdfe3e8),[0,.85,0]);box(g,.92,.08,.72,TBM(0x3a3f46),[0,1.15,0]);box(g,.6,.04,.06,TBM(0x1c1c1c),[0,.95,.36]);box(g,.08,.08,.02,TBM(0x3ddc84),[.32,1.02,.36]);
  for(const x of[-.38,.38])box(g,.08,.6,.6,TBM(0x7a4a22),[x,.3,0]);g.fly=[];for(let i=0;i<8;i++)g.fly.push(ticket(g,.7));return g;}
function balls(P,p){const g=G(P,p);cyl(g,.35,.5,TBM(0x3a3f46),[0,.25,0]);cyl(g,.12,.3,TBM(GOLD),[0,.62,0]);const gl=new THREE.Mesh(new THREE.SphereGeometry(.62,32,24),new THREE.MeshStandardMaterial({color:0xdff3ff,transparent:true,opacity:.22,roughness:.05,metalness:.1}));gl.position.y=1.35;g.add(gl);
  g.b=[];const cols=[RED,GOLD,0x1e88e5,GRN,0xff7043,0x8e44ad,0xffffff,RED,GOLD,0x1e88e5,GRN,0xff7043];for(let i=0;i<12;i++){const b=sph(g,.1,TBM(cols[i]),[0,1.35,0]);b.u=[rnd()*6,rnd()*6,rnd()*6];g.b.push(b);}
  g.out=sph(g,.13,TBM(GOLD),[0,0,0]);g.upd=(t,mix=1,outT=-1)=>{g.b.forEach((b,i)=>{const q=b.u,r=.42*mix;b.position.set(Math.sin(t*5.1+q[0])*r,1.35+Math.sin(t*6.3+q[1])*r,Math.cos(t*4.7+q[2])*r);});
    g.out.visible=outT>=0;if(outT>=0){const u=cl(outT/.5);g.out.position.set(.75*u,1.35+.4*Math.sin(u*PI)-.9*u*u,.3*u);}};return g;}
function suitcase(P){const g=G(P);box(g,.5,.36,.16,TBM(0x8a4b2a),[0,-.2,0]);box(g,.5,.04,.17,TBM(GOLD),[0,-.2,0],0);const h=new THREE.Mesh(new THREE.TorusGeometry(.07,.018,8,14,PI),TBM(0x3a2414));h.position.y=-.02;g.add(h);return g;}
function magnifier(P){const g=G(P);const r=new THREE.Mesh(new THREE.TorusGeometry(.13,.022,10,24),TBM(0x1c1c1c));r.position.set(0,-.25,0);g.add(r);const gl=new THREE.Mesh(new THREE.CircleGeometry(.12,24),new THREE.MeshBasicMaterial({color:0xcfeeff,transparent:true,opacity:.35}));gl.position.copy(r.position);g.add(gl);cyl(g,.022,.2,TBM(0x6b4226),[0,-.04,0]);return g;}
function sign(P,txt){const g=G(P);const c=ctex(256,160,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#d62828';x.fillRect(0,0,w,34);x.fillStyle='#1c1c1c';x.font='900 40px Mont';x.textAlign='center';x.fillText(txt[0],w/2,88);x.fillText(txt[1],w/2,134);});
  box(g,.75,.47,.02,[tkB,tkB,tkB,tkB,new THREE.MeshBasicMaterial({map:c}),tkB]);return g;}

const people=[],props=[],heldAll=[];const hide=()=>{};const show=(...a)=>a.forEach(o=>o.visible=true);
// =================== PLACES (v2): every beat gets its own place. Built at the origin, one shown at a time.
const PL={};const MAPD=await (await fetch('stories/lottery-14.map.json')).json();
function rep(t,a,b){const c=t.clone();c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(a,b);c.needsUpdate=true;return c;}
const TX={
  tiles:ctex(256,256,(x,w,h)=>{for(let r=0;r<4;r++)for(let q=0;q<4;q++){x.fillStyle=(r+q)%2?'#f3ead8':'#c94a3a';x.fillRect(q*64,r*64,64,64);}speck(x,w,h,300,['#00000014','#ffffff22'],1,3,.3,.6);}),
  wood:ctex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=['#b07a45','#a26d3b','#bb8550','#9a6535'][i%4];x.fillRect(0,i*32,w,32);x.fillStyle='rgba(60,35,15,.35)';x.fillRect(0,i*32,w,2);x.fillRect((i*97)%w,i*32,2,32);}speck(x,w,h,200,['rgba(70,40,20,.25)'],1,6,.2,.5);}),
  carpet:ctex(256,256,(x,w,h)=>{x.fillStyle='#8c3b3b';x.fillRect(0,0,w,h);speck(x,w,h,1500,['#7a3030','#a24a48','#6e2a2a'],1,2.5,.4,.8);x.strokeStyle='#e0b45a';x.lineWidth=6;x.strokeRect(14,14,w-28,h-28);}),
  steel:ctex(256,256,(x,w,h)=>{x.fillStyle='#9aa3ad';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){x.fillStyle='rgba(40,50,60,.35)';x.fillRect(0,i*64,w,3);x.fillRect(i*64,0,3,h);}for(let r=0;r<4;r++)for(let q=0;q<4;q++){x.fillStyle='#6d7680';x.beginPath();x.arc(q*64+10,r*64+10,4,0,7);x.fill();}speck(x,w,h,400,['rgba(255,255,255,.15)','rgba(0,0,0,.1)'],1,4,.3,.6);}),
  concrete:ctex(256,256,(x,w,h)=>{x.fillStyle='#8d9196';x.fillRect(0,0,w,h);speck(x,w,h,900,['#7c8085','#a1a5aa','#6f7378'],1,5,.2,.5);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,126,w,3);}),
  paper:(c1,c2)=>ctex(256,256,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);x.fillStyle=c2;for(let i=0;i<8;i++)x.fillRect(i*32+10,0,12,h);speck(x,w,h,200,['rgba(0,0,0,.05)'],2,8,.3,.6);}),
  navy:ctex(256,256,(x,w,h)=>{x.fillStyle='#16224a';x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.fillStyle='rgba(255,230,160,'+(.3+rnd()*.6)+')';x.beginPath();x.arc(rnd()*w,rnd()*h,1.5+rnd()*2.5,0,7);x.fill();}}),
};
const LM=(c,map,r=[1,1])=>new THREE.MeshStandardMaterial({color:c,roughness:.85,map:map?rep(map,...r):null});
function room(o={}){const g=G(scene),{w=12,d=12,h=7,wall=0xffffff,wallMap=TX.paper('#f3d9a4','#ecc98a'),floor=0xffffff,floorMap=TX.wood,fr=[6,6],wr=[4,1.5]}=o;
  const f=add(g,new THREE.PlaneGeometry(w,d),LM(floor,floorMap,fr),[0,0,-4+d/2]);f.rotation.x=-PI/2;f.castShadow=false;
  const wm=LM(wall,wallMap,wr),mk=(geo,p,ry)=>{const m=add(g,geo,wm,p);m.rotation.y=ry;m.castShadow=false;return m;};
  mk(new THREE.PlaneGeometry(w,h),[0,h/2,-4],0);mk(new THREE.PlaneGeometry(d,h),[-w/2,h/2,-4+d/2],PI/2);mk(new THREE.PlaneGeometry(d,h),[w/2,h/2,-4+d/2],-PI/2);mk(new THREE.PlaneGeometry(w,h),[0,h/2,-4+d],PI);const ce=add(g,new THREE.PlaneGeometry(w,d),M(0xf5efe0),[0,h,-4+d/2]);ce.rotation.x=PI/2;ce.castShadow=false;   // closed room: back, sides, front and ceiling
  const bm=M(0x5a3a22);box(g,w,.22,.06,bm,[0,.11,-3.97],0);for(const s of[-1,1]){const b=box(g,.06,.22,d,bm,[s*(w/2-.03),.11,-4+d/2],0);}
  box(g,w,.14,.08,M(0xf5efe0),[0,h-.07,-3.96],0);g.visible=false;return g;}
const win=(P,x,y,z,w=1.3,hh=1.5,ry=0)=>{const g=G(P,[x,y,z]);g.rotation.y=ry;box(g,w+.16,hh+.16,.08,TBM(0xf5efe0),[0,0,0]);const gl=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshBasicMaterial({map:SKY.day,toneMapped:false}));gl.position.z=.05;g.add(gl);box(g,.05,hh,.1,TBM(0xf5efe0),[0,0,.05],0);box(g,w,.05,.1,TBM(0xf5efe0),[0,0,.05],0);return g;};
const shelf=(P,x,z,w,n=3,cols=[0xe53935,0xffd24a,0x43a047,0x1e88e5,0xff7043,0x8e44ad])=>{const g=G(P,[x,0,z]);for(let i=0;i<n;i++){box(g,w,.06,.45,TBM(0x8a5a2b),[0,.7+i*.62,0]);let cx=-w/2+.15;while(cx<w/2-.15){const bw=.14+rnd()*.14,bh=.22+rnd()*.25;box(g,bw,bh,.3,TBM(cols[Math.floor(rnd()*cols.length)]),[cx+bw/2,.73+i*.62+bh/2,0]);cx+=bw+.03;}}box(g,.06,2.2,.45,TBM(0x6b4226),[-w/2,1.1,0]);box(g,.06,2.2,.45,TBM(0x6b4226),[w/2,1.1,0]);return g;};
const lampH=(P,x,y,z,col=0xffe2a0)=>{const g=G(P,[x,y,z]);cyl(g,.015,1.2,TBM(0x222),[0,.6,0],0);const sh=add(g,new THREE.ConeGeometry(.35,.3,20,1,true),TBM(0x2e7d5b),[0,0,0]);sh.material.side=THREE.DoubleSide;glow(g,col,1.6,[0,-.2,0],false);return g;};
function screen(P,w,h,p){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));m.position.set(...p);P.add(m);let last='';
  m.set=(v,top='JACKPOT')=>{const s=top+v;if(s===last)return;last=s;const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#1d1450');g.addColorStop(1,'#0b0a1c');x.fillStyle=g;x.fillRect(0,0,512,256);x.fillStyle='#f2b61c';x.font='900 52px Mont';x.textAlign='center';x.fillText(top,256,72);x.fillStyle='#fff3c4';x.font='900 '+(v.length>9?70:90)+'px Mont';x.fillText(v,256,180);tx.needsUpdate=true;};m.set('$0');return m;}

// ---- lottery shop (inside)
PL.shop=room({wallMap:TX.paper('#f6d98c','#f0cc72'),floorMap:TX.tiles,fr:[8,8]});{const g=PL.shop;
  box(g,4.2,1.05,.8,TBM(RED),[0,.525,-1.6]);box(g,4.35,.08,.95,TBM(0xfff3e0),[0,1.09,-1.6]);box(g,4.2,.12,.82,TBM(GOLD),[0,.86,-1.59]);
  for(let i=0;i<10;i++)ticket(g,.75,[-1.8+i*.4,1.3,-1.75]).rotation.x=-.25;
  box(g,.5,.35,.4,TBM(0x2a2e35),[1.6,1.3,-1.7]);const s2=new THREE.Mesh(new THREE.PlaneGeometry(.38,.22),new THREE.MeshBasicMaterial({color:0x6fe0ff,toneMapped:false}));s2.position.set(1.6,1.35,-1.49);g.add(s2);
  shelf(g,-3.6,-3.7,2.6);shelf(g,3.6,-3.7,2.6);
  const disp=G(g,[0,2.4,-3.93]);box(disp,3.6,1.6,.08,TBM(0x6b4226),[0,0,0]);const cc=[RED,GOLD,0x1e88e5,GRN,0xff7043,0x8e44ad];for(let r=0;r<3;r++)for(let q=0;q<8;q++)box(disp,.36,.42,.04,TBM(cc[(r*3+q)%6]),[-1.5+q*.43,.5-r*.5,.06],0);
  win(g,-5.94,2.2,-.5,1.6,1.6,PI/2);lampH(g,-1.2,3.6,-1.2);lampH(g,1.2,3.6,-1.2);}
// ---- chalkboard room
PL.cls=room({wallMap:TX.paper('#cfe0c4','#c3d6b6'),floorMap:TX.wood});{const g=PL.cls;
  box(g,5.4,2.4,.08,TBM(0x6b4226),[0,2.1,-3.94]);const c=document.createElement('canvas');c.width=1024;c.height=448;const cx=c.getContext('2d'),ct=new THREE.CanvasTexture(c);ct.colorSpace=THREE.SRGBColorSpace;
  const bd=new THREE.Mesh(new THREE.PlaneGeometry(5.1,2.2),new THREE.MeshBasicMaterial({map:ct}));bd.position.set(0,2.1,-3.89);g.add(bd);
  const lines=['6 numbers','1 ... 40','C(40,6) =','3,838,380','cost < prize ?','x3 → profit!'];let lastN=-1;
  g.chalk=f=>{const n=Math.floor(f*60);if(n===lastN)return;lastN=n;cx.fillStyle='#24443a';cx.fillRect(0,0,1024,448);speck(cx,1024,448,300,['rgba(255,255,255,.06)'],4,30,.3,.6);cx.fillStyle='#f4f4ee';cx.font='bold 54px Mont';cx.textAlign='left';
    let left=n;lines.forEach((L,i)=>{const k2=Math.min(L.length,Math.max(0,left));left-=L.length;cx.fillText(L.slice(0,k2),i<3?40:540,90+(i%3)*130);});ct.needsUpdate=true;};g.chalk(0);
  box(g,1.8,.08,.8,TBM(0x8a5a2b),[2.6,.8,-2.2]);for(const x of[-.8,.8])box(g,.08,.8,.7,TBM(0x6b4226),[2.6+x,.4,-2.2]);for(let i=0;i<4;i++)box(g,.5,.08,.36,TBM([RED,0x1e88e5,GOLD,GRN][i]),[2.4,.88+i*.085,-2.2]);
  win(g,5.94,2.2,-1,1.6,1.6,-PI/2);shelf(g,-4.4,-3.7,2,2);}
// ---- kitchen (friends)
PL.kit=room({wallMap:TX.paper('#d9ecf2','#c7e1ea'),floorMap:TX.tiles,fr:[10,10]});{const g=PL.kit;
  box(g,2.6,.1,1.3,TBM(0x9b6a3c),[0,.85,-1.2]);for(const[x,z]of[[-1.15,-.6],[1.15,-.6],[-1.15,-1.8],[1.15,-1.8]])box(g,.1,.85,.1,TBM(0x6b4226),[x,.425,-1.2+z+1.2]);
  for(let i=0;i<5;i++){const b=bundle(g,[-.9+i*.45,.9,-1.25],1);b.rotation.y=(rnd()-.5)*.6;}for(let i=0;i<3;i++)bundle(g,[-.45+i*.45,1.09,-1.25]).rotation.y=rnd();
  for(let i=0;i<5;i++){box(g,1,.9,.6,TBM(0xffffff),[-4.4+i*1.05,.45,-3.65]);box(g,1.0,.06,.62,TBM(0xb07a45),[-4.4+i*1.05,.93,-3.65]);box(g,.9,.7,.4,TBM(0xe8f4f8),[-4.4+i*1.05,2.6,-3.75]);}
  win(g,2.6,2.3,-3.94,1.8,1.3);lampH(g,0,3.7,-1.2);}
// ---- living room with TV
PL.liv=room({wallMap:TX.paper('#efe2c8','#e6d4b2'),floorMap:TX.carpet,fr:[3,3]});{const g=PL.liv;
  box(g,2.8,1.6,.12,TBM(0x1c1c1c),[-.9,2.2,-3.9]);g.tv=screen(g,2.6,1.4,[-.9,2.2,-3.83]);box(g,2.4,.5,.5,TBM(0x6b4226),[-.9,.25,-3.6]);
  box(g,2.6,.5,.9,TBM(0x3f6fb5),[2.4,.45,-1.6]);box(g,2.6,.8,.25,TBM(0x3f6fb5),[2.4,.95,-2.0]);for(const s of[-1,1])box(g,.25,.65,.9,TBM(0x355f9e),[2.4+s*1.3,.55,-1.6]);
  win(g,4.5,2.3,-3.94,1.4,1.4);const pl=G(g,[-3.8,0,-3]);cyl(pl,.25,.5,TBM(0xc96f45),[0,.25,0]);sph(pl,.45,TBM(0x4f9a3a),[0,.9,0]);}
// ---- bank vault
PL.bank=room({wallMap:TX.steel,wall:0xc9d0d8,floorMap:TX.concrete,fr:[4,4],wr:[3,1]});{const g=PL.bank;
  const dr=G(g,[2.6,2.2,-3.7]);dr.rotation.x=PI/2;cyl(dr,1.6,.35,M(0xb7bec6,{metalness:.6,roughness:.35}),[0,0,0]);cyl(dr,1.25,.37,M(0x8f979f,{metalness:.6,roughness:.35}),[0,0,0],0);
  for(let i=0;i<6;i++){const sp=box(dr,.12,.4,1.9,M(GOLD,{metalness:.7,roughness:.3}),[0,-.25,0],0);sp.rotation.y=i*PI/6;}cyl(dr,.25,.5,M(GOLD,{metalness:.7,roughness:.3}),[0,-.25,0],0);
  const gm=M(0xf2b61c,{metalness:.75,roughness:.28,emissive:0x4a3000});for(let r=0;r<5;r++)for(let q=0;q<5-r;q++)box(g,.42,.16,.2,gm,[-3.9+q*.46+r*.23,.08+r*.16,-3.3],1);
  for(let r=0;r<4;r++)for(let q=0;q<4-r;q++)box(g,.42,.16,.2,gm,[-3.6+q*.46+r*.23,.08+r*.16,-2.6],1);
  for(let i=0;i<3;i++){box(g,1.6,.06,.5,M(0x8f979f),[-3.4,1.2+i*.7,-3.7]);for(let j=0;j<3;j++)box(g,.42,.16,.2,gm,[-3.9+j*.48,1.31+i*.7,-3.7],1);}}
// ---- warehouse (inside)
PL.wh=room({w:20,d:14,h:7,wallMap:tex2('plank'),wall:0xd6a36a,floorMap:TX.concrete,fr:[6,4],wr:[6,1.5]});{const g=PL.wh;
  for(let i=0;i<9;i++)box(g,.3,5.5,.3,M(0x7a4a22),[-9+i*2.25,2.75,-3.85]);box(g,20,.3,.3,M(0x7a4a22),[0,5.2,-3.85]);
  for(let i=0;i<8;i++){const c=KIT.prop.crate(g,{s:.6+rnd()*.2});c.position.set(-9+i*.7,0,-3.3+(i%2)*.5);}for(let i=0;i<4;i++){const c=KIT.prop.crate(g,{s:.55});c.position.set(-8.6+i*.75,.7,-3.4);}
  const pp=pile(g,4,.9);pp.position.set(6.8,0,-2.8);pp.show(1);for(let i=0;i<4;i++)lampH(g,-6+i*4,4.6,-1);}
function tex2(n){return KIT.tex[n];}
const WDESK=[];for(let r=0;r<2;r++)for(let i=0;i<5;i++){const d=desk(PL.wh,[-3.6+i*1.8,0,-1.6-r*1.4]);d.rotation.y=PI;WDESK.push(d);}
const PRS=[printer(PL.wh,[4.4,0,-1.2]),printer(PL.wh,[5.6,0,-2.0])];
// ---- TV draw studio
PL.std=room({wallMap:TX.navy,wall:0xffffff,floorMap:TX.concrete,floor:0x3b3f6b,wr:[3,1]});{const g=PL.std;
  cyl(g,2.2,.25,M(0x2b2f5e,{roughness:.3,metalness:.3}),[0,.125,-1.2]);cyl(g,2.25,.06,M(GOLD,{metalness:.6,roughness:.3}),[0,.25,-1.2],0);
  for(const s of[-1,1]){const st=G(g,[s*3.4,0,-2.6]);cyl(st,.05,2.6,TBM(0x222),[0,1.3,0]);const hd=cyl(st,.25,.45,TBM(0x333),[0,2.7,0]);hd.rotation.x=.9;hd.rotation.z=-s*.6;glow(st,0xfff1c0,2.2,[-s*.25,2.6,.25],false);}
  for(let i=0;i<14;i++)glow(g,i%2?0xff5a5a:0xffd24a,.5,[-5+i*.77,4.2,-3.8],false);}
// ---- interrogation room
PL.int=room({wallMap:TX.concrete,wall:0xb8bdc4,floorMap:TX.concrete,floor:0x80858c,wr:[3,1.5]});{const g=PL.int;
  box(g,2.2,.08,1.1,M(0x9aa3ad,{metalness:.5,roughness:.4}),[0,.85,-1.2]);for(const x of[-1,1])for(const z of[-.5,.5])cyl(g,.04,.85,M(0x6d7680),[x,.425,-1.2+z],0);
  box(g,.5,.04,.35,TBM(0xd9b77a),[.4,.91,-1.15]);box(g,2.8,1.3,.06,M(0x1d2733,{roughness:.1,metalness:.4}),[-2.6,2.1,-3.93]);
  const lp=G(g,[0,3.2,-1.2]);cyl(lp,.015,1.4,TBM(0x222),[0,.7,0],0);const sh=add(lp,new THREE.ConeGeometry(.45,.35,20,1,true),TBM(0x33383f),[0,0,0]);sh.material.side=THREE.DoubleSide;glow(lp,0xfff0c0,2.4,[0,-.25,0],false);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(1.6,3,24,1,true),ADD(0xfff3c8,.07));cone.position.set(0,-1.6,0);lp.add(cone);}
// ---- office (investors)
PL.off=room({wallMap:TX.paper('#dfe9f5','#d3e0ef'),floorMap:TX.carpet,floor:0x9fb3d6,fr:[3,3]});{const g=PL.off;
  for(let i=0;i<3;i++)win(g,-3.6+i*3.6,2.3,-3.94,2.4,1.6);box(g,4.6,.1,1.4,TBM(0x6b4226),[0,.85,-2.2]);for(const x of[-2,2])box(g,.12,.85,1.1,TBM(0x4a2f1a),[x,.425,-2.2]);
  for(let i=0;i<4;i++)bundle(g,[-1.5+i*1,.9,-2.2],.9);}

// ---- MAP (land shapes from Natural Earth via world-atlas / us-atlas)
const MK=.25,mx=l=>l*MK,mz=b=>{const c=Math.max(-80,Math.min(80,b));return -MK*(180/Math.PI)*Math.log(Math.tan(Math.PI/4+c*Math.PI/360));};   // Mercator, so places keep their real shape
PL.map=G(scene);PL.map.visible=false;{const g=PL.map;
  const oT=ctex(512,512,(x,w,h)=>{x.fillStyle='#4aa3d8';x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=3;for(let i=0;i<24;i++){const y=rnd()*h,x0=rnd()*w;x.beginPath();x.moveTo(x0,y);x.quadraticCurveTo(x0+20,y-8,x0+40,y);x.stroke();}});
  const oc=add(g,new THREE.PlaneGeometry(420,260),LM(0xffffff,oT,[40,25]),[0,-.02,0]);oc.rotation.x=-PI/2;oc.castShadow=false;
  const grid=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.18});for(let l=-180;l<=180;l+=15){const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(mx(l),.0,mz(-85)),new THREE.Vector3(mx(l),.0,mz(85))]);g.add(new THREE.Line(geo,grid));}
  for(let b=-75;b<=75;b+=15){const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(mx(-180),0,mz(b)),new THREE.Vector3(mx(180),0,mz(b))]);g.add(new THREE.Line(geo,grid));}
  const lineM=new THREE.LineBasicMaterial({color:0x2a4a2a});
  const shapeOf=ring=>{const s=new THREE.Shape();ring.forEach(([a,b],i)=>i?s.lineTo(mx(a),-mz(b)):s.moveTo(mx(a),-mz(b)));return s;};
  const landM=TBM(0x9fd17a),land2=TBM(0xc8e49a);
  const mkLand=(rings,mat,dep,y)=>{const grp=G(g);rings.forEach(r=>{if(r.length<4)return;const geo=new THREE.ExtrudeGeometry(shapeOf(r),{depth:dep,bevelEnabled:false});geo.rotateX(-PI/2);const m=new THREE.Mesh(geo,mat);m.position.y=y;m.castShadow=false;m.receiveShadow=true;grp.add(m);
    const pts=r.map(([a,b])=>new THREE.Vector3(mx(a),y+dep+.003,mz(b)));grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),lineM));});return grp;};
  MAPD.world.forEach((c,i)=>mkLand(c.r,i%3?landM:land2,.06,0));
  const stM=new THREE.LineBasicMaterial({color:0x3d6b3d,transparent:true,opacity:.6});MAPD.states.forEach(rs=>rs.forEach(r=>g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(r.map(([a,b])=>new THREE.Vector3(mx(a),.065,mz(b)))),stM))));
  g.hi={ro:mkLand(MAPD.romania,TBM(RED),.12,.0),au:mkLand(MAPD.australia,TBM(RED),.12,.0),va:mkLand(MAPD.virginia,TBM(RED),.1,.0)};
  g.pin=G(g);sph(g.pin,.16,TBM(RED),[0,.62,0]);const cn=add(g.pin,new THREE.ConeGeometry(.08,.45,14),TBM(RED),[0,.3,0]);cn.rotation.x=PI;sph(g.pin,.05,BM(0xffffff),[-.05,.68,.12],0);
  g.plane=G(g);{const p=g.plane;const fu=cap(p,.07,.4,TBM(0xffffff),[0,0,0]);fu.rotation.z=PI/2;box(p,.12,.015,.7,TBM(0xffffff),[0,0,0]);box(p,.06,.12,.01,TBM(RED),[-.22,.07,0]);box(p,.05,.01,.26,TBM(0xffffff),[-.22,.02,0]);}
  g.trail=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0xffffff}));g.add(g.trail);}
const LL={ro:[25,46],au:[134,-25.5],va:[-78.6,37.6]};
let arcCache={};function arc(a,b){const k2=a+b;if(arcCache[k2])return arcCache[k2];const A=LL[a],B=LL[b];const p0=new THREE.Vector3(mx(A[0]),.2,mz(A[1])),p2=new THREE.Vector3(mx(B[0]),.2,mz(B[1]));const mid=p0.clone().add(p2).multiplyScalar(.5);mid.y=p0.distanceTo(p2)*.22;
  const cu=new THREE.QuadraticBezierCurve3(p0,mid,p2);const geo=new THREE.TubeGeometry(cu,120,.07,6,false);return arcCache[k2]={cu,geo};}
function mapShot(t,a,b,o){ // o: {from,to,hiTo,arc:[a,b]}
  const g=PL.map;for(const k2 in g.hi){g.hi[k2].visible=k2===o.hi;}const u=cl((t-a)/(b-a));
  let fx,fz;const T2=LL[o.hi];if(o.arc){const A=arc(...o.arc);const pr=ez(cl(u/.62));const pt=A.cu.getPoint(pr);g.plane.visible=pr<1;g.plane.position.copy(pt);const tg=A.cu.getTangent(Math.min(pr,.999));g.plane.rotation.set(0,Math.atan2(-tg.z,tg.x),Math.atan2(tg.y,Math.hypot(tg.x,tg.z)));g.plane.scale.setScalar(2.4);
      g.trail.visible=true;g.trail.geometry=A.geo;A.geo.setDrawRange(0,Math.floor(A.geo.index.count*pr/6)*6);
      const z1=ez(cl((u-.55)/.45));const h=lerp(o.h0||34,4.2,z1);const c=pr<1?pt:A.cu.getPoint(1);fx=lerp(c.x,mx(T2[0]),z1);fz=lerp(c.z,mz(T2[1]),z1);camera.position.set(fx,h,fz+h*.62);camera.lookAt(fx,0,fz);}
  else{g.plane.visible=false;g.trail.visible=false;const z1=ez(cl(u/.8));const h=lerp(o.h0||40,4.2,z1),cx=lerp(o.c0?mx(o.c0[0]):mx(T2[0]),mx(T2[0]),z1),cz=lerp(o.c0?mz(o.c0[1]):mz(T2[1]),mz(T2[1]),z1);camera.position.set(cx,h,cz+h*.62);camera.lookAt(cx,0,cz);}
  const hs=1+.6*bump(t,b-(b-a)*.45,b+1);g.hi[o.hi].scale.y=hs;g.hi[o.hi].position.y=0;
  const pinT=a+(b-a)*(o.arc?.78:.6);g.pin.visible=t>pinT;g.pin.position.set(mx(T2[0]),Math.max(0,1.5*(1-pop(t,pinT,.35))),mz(T2[1]));g.pin.scale.setScalar(1.6);}

// ---- ticket flood: thousands of tickets raining down, and a mountain of bundles
const RAIN_N=1600,rainM=new THREE.InstancedMesh(new THREE.PlaneGeometry(.3,.45),new THREE.MeshBasicMaterial({map:tkT,side:THREE.DoubleSide}),RAIN_N);scene.add(rainM);rainM.frustumCulled=false;
const RU=[];for(let i=0;i<RAIN_N;i++)RU.push([rnd(),rnd(),rnd(),rnd(),rnd()]);const DM=new THREE.Object3D();
function rain(t,a,o={}){const{cx=0,cz=-2,w=9,dpt=10,top=9,rate=1}=o;rainM.visible=t>=a;if(t<a)return;const u=t-a;
  for(let i=0;i<RAIN_N;i++){const q=RU[i],d=q[0]*2.2/rate,fall=2.2+q[1]*1.6;let y=top+q[2]*3-fall*(u-d);const x=cx+(q[3]-.5)*w+.3*Math.sin(u*2+i),z=cz+(q[4]-.5)*dpt;
    if(u<d){DM.position.set(0,-50,0);}else if(y>0.01){DM.position.set(x,y,z);DM.rotation.set(u*3*q[1]+i,u*2.4*q[2],u*1.7);}else{DM.position.set(x,.012+.002*(i%5),z);DM.rotation.set(-PI/2,0,q[3]*6);}
    DM.scale.setScalar(1.1);DM.updateMatrix();rainM.setMatrixAt(i,DM.matrix);}rainM.instanceMatrix.needsUpdate=true;}
const MT_N=2600,mtn=new THREE.InstancedMesh(new THREE.BoxGeometry(.32,.18,.46),[bdM,bdM,bdTop,bdM,bdM,bdM],MT_N);scene.add(mtn);mtn.frustumCulled=false;mtn.castShadow=true;
const MTP=[];{for(let i=0;i<MT_N;i++){const r=Math.sqrt(rnd()),a2=rnd()*PI*2,R=5.5,H=5.2,hh=H*(1-r)*(.82+.18*rnd());MTP.push([Math.cos(a2)*r*R,hh,Math.sin(a2)*r*R*.8,rnd()*PI,rnd()]);}MTP.sort((p,q)=>p[1]-q[1]);}
function mountain(f,x0,z0,s=1){mtn.visible=f>0;const n=Math.floor(MT_N*cl(f));for(let i=0;i<MT_N;i++){const p=MTP[i];if(i<n){DM.position.set(x0+p[0]*s,p[1]*s*cl(.35+.65*f),z0+p[2]*s);DM.rotation.set((p[4]-.5)*.5,p[3],(p[4]-.5)*.4);DM.scale.setScalar(s*1.15);}else DM.position.set(0,-60,0);DM.updateMatrix();mtn.setMatrixAt(i,DM.matrix);}mtn.instanceMatrix.needsUpdate=true;}

// ---- balance scale (jackpot vs cost of every ticket)
const SCL=G(scene);{const g=SCL;cyl(g,.9,.25,TBM(0x6b4226),[0,.125,0]);cyl(g,.12,3.2,M(GOLD,{metalness:.6,roughness:.3}),[0,1.7,0]);sph(g,.22,M(GOLD,{metalness:.6,roughness:.3}),[0,3.35,0]);
  g.beam=G(g,[0,3.2,0]);box(g.beam,3.8,.12,.14,M(GOLD,{metalness:.6,roughness:.3}),[0,0,0]);g.pans=[];for(const s of[-1,1]){const p=G(g,[0,0,0]);cyl(p,.85,.08,M(0xc9a23a,{metalness:.6,roughness:.3}),[0,0,0]);for(let i=0;i<3;i++){const a2=i*2.09;const ch=cyl(p,.012,1.45,TBM(0x6d5a2a),[Math.cos(a2)*.6,.72,Math.sin(a2)*.6],0);ch.rotation.set(Math.sin(a2)*.4,0,-Math.cos(a2)*.4);}g.pans.push(p);}
  g.coin=coins(g.pans[0],70);g.coin.scale.setScalar(.6);g.coin.position.y=.05;g.tix=pile(g.pans[1],4,.6);g.tix.position.y=.05;g.tix.show(1);
  g.set=th=>{g.beam.rotation.z=th;g.pans.forEach((p,i)=>{const s=i?1:-1;p.position.set(s*1.8*Math.cos(th),3.2+s*1.8*Math.sin(th)-1.45,0);});};g.set(0);}
// ---- delivery van and a second kiosk
const VAN=G(scene);{const g=VAN;box(g,2.6,1.5,1.4,TBM(0xffffff),[-.2,1.05,0]);box(g,1,1.1,1.36,TBM(0xffffff),[1.55,.85,0]);box(g,.04,.5,1.1,BM(0x9fd4ff),[2.06,1.1,0]);box(g,2.62,.25,1.42,TBM(RED),[-.2,1.05,0],0);box(g,2.62,.08,1.42,TBM(GOLD),[-.2,.86,0],0);
  for(const x of[-1,1.4])for(const z of[-.72,.72]){const w2=cyl(g,.32,.2,TBM(0x1c1c1c),[x,.32,z]);w2.rotation.x=PI/2;cyl(g,.15,.22,TBM(0xcfcfcf),[x,.32,z],0).rotation.x=PI/2;}
  for(let i=0;i<4;i++)KIT.prop.crate(g,{s:.45}).position.set(-1.6+i*.5,.3,.9);}
const KI2=kiosk(scene);
// =================== ACTION LIBRARY (Dec 5 rebuild) ===================
// Every action returns a pose for pose(). Characters move like people: anticipation, follow-through, overlap,
// weight shift, blinks, and real two-hand holds. Use act(m,name,t,o) to pose + face a character; grip() puts a prop in the hands.
const AX={};const EZ=x=>x<0?0:x>1?1:x*x*(3-2*x),BK=x=>{x=cl(x);const c=1.6;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
function mix(a,b,w){const o={};for(const k2 of new Set([...Object.keys(a),...Object.keys(b)])){const A=a[k2]??(Array.isArray(b[k2])?b[k2].map(()=>0):0),B=b[k2]??(Array.isArray(a[k2])?a[k2].map(()=>0):0);
  o[k2]=Array.isArray(A)||Array.isArray(B)?[0,1,2,3].slice(0,Math.max((A||[]).length,(B||[]).length)).map(i=>lerp((A||[])[i]||0,(B||[])[i]||0,w)):lerp(A,B,w);}return o;}
const REST={aL:[.12,.02,.12,0],aR:[.12,.02,.12,0],lL:[0,0],lR:[0,0],lean:0,tw:0,hx:0,hy:0,hz:0,y:0};
// small life on top of any pose: breathing, weight shift, a little arm sway
function life(t,ph=0){const b=Math.sin(t*2.1+ph);return{y:.004*b,lean:.012*Math.sin(t*.9+ph),hz:.03*Math.sin(t*.7+ph*2),hy:.06*Math.sin(t*.45+ph)};}
function add2(p,q){const o={...p};for(const k2 in q){if(Array.isArray(q[k2]))o[k2]=(o[k2]||[0,0,0,0]).map((v,i)=>v+(q[k2][i]||0));else o[k2]=(o[k2]||0)+q[k2];}return o;}
AX.idle=(t)=>REST;
AX.walk=(t,o={})=>{const sp=o.sp||1,w=o.dist!=null?o.dist*5.2:t*5.6*sp,s=Math.sin(w),c=Math.cos(w),kn=x=>.5*Math.pow(Math.max(0,x),1.5);   // smooth stride: soft knees, small bob, arms follow
  return{lL:[.42*s,kn(-s)+.08],lR:[-.42*s,kn(s)+.08],aL:[.12,-.32*s,.3+.12*Math.max(0,s)],aR:[.12,.32*s,.3+.12*Math.max(0,-s)],y:.022*c*c-.012,lean:.05,tw:.05*s,hz:.02*s};};
AX.run=(t)=>{const w=t*11,s=Math.sin(w),c=Math.cos(w);return{lL:[.9*s,1.3*Math.max(0,-s)+.3],lR:[-.9*s,1.3*Math.max(0,s)+.3],aL:[.2,-.8*s,1.4],aR:[.2,.8*s,1.4],y:.09*Math.abs(c)-.03,lean:.2,tw:.12*s};};
// two hands together in front of the chest (holding a painting, a box, a mug)
AX.hold=(t)=>({aL:[.42,.85,.85,-.45],aR:[.42,.85,.85,-.45],lean:.02});
AX.holdWalk=(t,o)=>{const w=AX.walk(t,o);return{...w,aL:AX.hold(t).aL,aR:AX.hold(t).aR};};
// give: hold, then push both arms out with a small lean (offer)
AX.give=(t)=>{const g=EZ(t/.6);return mix(AX.hold(t),{aL:[.42,1.25,.35,-.3],aR:[.42,1.25,.35,-.3],lean:.1,hx:.06},g);};
// receive: hands come up and forward, open, surprised
AX.receive=(t)=>{const g=EZ((t-.1)/.5);return mix(REST,{aL:[.42,1.15,.45,-.3],aR:[.42,1.15,.45,-.3],lean:-.03,hx:-.05},g);};
AX.point=(t,o={})=>{const g=BK(t/.4),side=o.left?'aL':'aR',other=o.left?'aR':'aL',sp=o.spread??1.25;const p={...REST,[side]:[sp,1.5-sp*.55,.05,0],[other]:[.55,-.3,1.55,-.9],lean:.04,tw:(o.left?1:-1)*.25,hy:(o.left?1:-1)*.5};return mix(REST,p,g);};
AX.shrug=(t)=>{const g=BK(t/.35);return mix(REST,{aL:[.5,.35,1.45,-.9],aR:[.5,.35,1.45,-.9],y:.035,hz:.16,hx:-.05},g);};
AX.clap=(t)=>{const s=.5+.5*Math.sin(t*14);return{aL:[lerp(.06,.32,s),1.0,1.2,-.3],aR:[lerp(.06,.32,s),1.0,1.2,-.3],lean:.03};};
AX.cross=(t)=>{const g=BK(t/.45);return mix(REST,{aL:[-.05,.95,1.75,-1.2],aR:[-.05,.85,1.75,-1.2],lean:-.06,hx:-.06},g);};
AX.think=(t)=>{const g=BK(t/.45);return mix(REST,{aR:[-.2,1.25,2.3,-.5],aL:[-.05,.7,1.6,-1.1],hz:.14,hy:-.2,hx:-.1},g);};
AX.facepalmOld=(t)=>{const g=BK(t/.35);return mix(REST,{aR:[-.25,1.55,2.45,-.6],lean:.08,hx:.32,hy:.15,y:-.02},g);};
AX.cheer=(t)=>{const g=BK(t/.35),s=Math.sin(t*6);return mix(REST,{aR:[.35,2.4+.25*s,1.0+.4*s,-.3],aL:[.3,.3,1.4,-.5],tw:-.12,hx:-.1,lean:-.03},g);};   // one fist pump, feet stay down
AX.wave=(t)=>{const g=BK(t/.3);return mix(REST,{aR:[2.3,.25,.35,.5*Math.sin(t*12)],tw:-.08,hz:.08},g);};
AX.laugh=(t)=>{const s=Math.sin(t*14);return{aL:[.35,.45,1.6,-.5],aR:[.35,.45,1.6,-.5],lean:-.12+.04*s,hx:-.22+.05*s};};
AX.shock=(t)=>{const j=Math.exp(-t*4)*Math.sin(Math.min(t*9,PI));return{aL:[.9,.8,.6,0],aR:[.9,.8,.6,0],lean:-.12,y:.15*j,hx:-.18,lL:[-.15,.2],lR:[.2,.3]};};
AX.sad=(t)=>({aL:[.05,0,.1,0],aR:[.05,0,.1,0],lean:.1,hx:.25,y:-.02});
AX.sit=(t)=>({lL:[1.55,1.55],lR:[1.55,1.55],y:-.34,aL:[.1,.6,.9,.2],aR:[.1,.6,.9,.2]});
AX.type=(t)=>{const a=Math.sin(t*23),b=Math.cos(t*19);return{...AX.sit(t),aL:[.22,1.0,1.0+.06*a,-.25],aR:[.22,1.0,1.0+.06*b,-.25],lean:.08,hx:.12};};
AX.talk=(t)=>{const k2=Math.floor(t/1.1)%3,g=EZ((t%1.1)/.3);const P=[{aR:[.3,.7,1.3,-.4]},{aL:[.3,.7,1.3,-.4]},{aR:[.35,.6,1.2,-.6],aL:[.35,.6,1.2,-.6]}][k2];return mix(REST,{...REST,...P,hz:.08*Math.sin(t*2)},g);};
AX.reachUp=(t)=>{const g=BK(t/.5);return mix(REST,{aL:[.1,2.5,.35,.1],aR:[.1,2.5,.35,.1],hx:-.3,y:.03},g);};
AX.dig=(t)=>{const s=Math.sin(t*14);return{aL:[.1,1.0+.35*s,1.1-.3*s,.2],aR:[.1,1.0-.35*s,1.1+.3*s,.2],lean:.45,hx:.25,y:-.04};};
AX.pour=(t)=>{const g=BK(t/.6);return mix(AX.hold(0),{aR:[.25,1.8,.5,.2],aL:[.35,-.1,.2,0],lean:.06,hx:.12},g);};
AX.paint=(t)=>{const s=Math.sin(t*9),c=Math.cos(t*6);return{aR:[.25,1.25+.15*c,.55+.25*s,.25*s],aL:[.4,.6,1.6,-.4],lean:.08,hz:.06*s,hy:-.1};};
// smooth switch between two actions: from an earlier action to this one over dur seconds
function act(m,name,t,o={}){const p=AX[name](t,o);let q=p;if(o.from){q=mix(AX[o.from](o.fromT??t,o),p,BK(t/(o.dur||.3)));}
  if(o.life!==false)q=add2(q,life(NOW,(m.seedPh||(m.seedPh=Math.random()*9))));
  if(o.y)q.y=(q.y||0)+o.y;q={...REST,...q};pose(m,q);noClip(m,q);blink(m,NOW);return q;}
// hands never go inside the head: if a hand ends up in it, straighten that elbow a little at a time until it rests on the surface
const _hc=new THREE.Vector3(),_hh=new THREE.Vector3();
function noClip(m,q){for(const sd of['L','R']){const key='a'+sd;for(let i=0;i<14;i++){m.g.updateMatrixWorld(true);m.B.head.getWorldPosition(_hc);m.B['h'+sd].getWorldPosition(_hh);const R=.43*m.g.scale.y;
  if(_hc.distanceTo(_hh)>=R)break;q[key]=[...q[key]];q[key][2]=Math.max(0,q[key][2]-.09);q[key][1]=q[key][1]-.03;pose(m,q);}}}
// blinks: eyes squash shut for a moment every few seconds
function blink(m,t){const ph=m.seedPh||0,per=3.1+(ph%1.3),x=(t+ph)%per,cl2=x<.12?.12:1;if(m.B.eL.visible){m.B.eL.scale.y*=cl2;m.B.eR.scale.y*=cl2;}}
// hand positions in the world, and holding a prop in both hands (or one)
const _hl=new THREE.Vector3(),_hr=new THREE.Vector3();
function hands(m){m.g.updateMatrixWorld(true);m.B.hL.getWorldPosition(_hl);m.B.hR.getWorldPosition(_hr);return[_hl,_hr];}
function grip(m,prop,o={}){const[l,r]=hands(m);prop.visible=true;if(o.one==='R'){prop.position.copy(r);prop.position.y-=o.drop??.25;}else if(o.one==='L'){prop.position.copy(l);prop.position.y-=o.drop??.25;}
  else{prop.position.set((l.x+r.x)/2,(l.y+r.y)/2+(o.up??.12),(l.z+r.z)/2);if(prop.baseW){const d=Math.hypot(l.x-r.x,l.z-r.z);prop.scale.set(cl((d-.02)/prop.baseW,.55,1.6),1,1);}}   // frame width matches the hands, so the hands sit on its edges
  const ry=m.g.rotation.y;prop.rotation.set(o.tilt||0,ry+(o.ry||0),0);
  const f=(o.fwd??0)-.05;prop.position.x+=Math.sin(ry)*f;prop.position.z+=Math.cos(ry)*f;}
// turn the head toward a point
function look(m,x,z,amt=1){const ry=m.g.rotation.y,a=Math.atan2(x-m.g.position.x,z-m.g.position.z)-ry;m.B.head.rotation.y=cl(Math.atan2(Math.sin(a),Math.cos(a)),-1,1)*amt;}

// hand-off: a prop moves smoothly from one person's hands to another's while both hold it, then the giver lets go
function handoff(a,b,prop,u,o={}){const s=o.start??.55,e=o.end??1.25,w=EZ((u-s)/(e-s));
  act(a,'give',u,{life:o.life});act(b,'receive',u);if(u>e){act(a,'idle',0,{life:false});pose(a,{...mix(AX.give(9),REST,EZ((u-e)/.45))});act(b,'hold',u-e,{from:'receive',fromT:9,dur:.45});}
  const pa=new THREE.Vector3(),pb=new THREE.Vector3();grip(a,prop,{up:.05});pa.copy(prop.position);const sa=prop.scale.x;grip(b,prop,{up:.05});pb.copy(prop.position);const sb=prop.scale.x;prop.position.lerpVectors(pa,pb,w);prop.scale.x=lerp(sa,sb,w);
  prop.rotation.y=lerp(a.g.rotation.y,0,.4);}   // the picture keeps facing the viewer the whole way

// =================== HAND TARGETS (IK) ===================
// reachTo(m,'L'|'R',worldPoint,w): bends that arm so the hand lands on the point (w = how much, for smooth blends).
// The body is solid: a hand that would end up inside the torso or head costs extra, so arms go around, not through.
const _ht=new THREE.Vector3(),_hw=new THREE.Vector3(),_bc=new THREE.Vector3(),_hd=new THREE.Vector3();
function armSet(m,sd,p){const B=m.B;if(sd==='L'){B.aL.rotation.set(-p[1],0,-p[0]);B.fL.rotation.set(-p[2],0,-p[3]);}else{B.aR.rotation.set(-p[1],0,p[0]);B.fR.rotation.set(-p[2],0,p[3]);}}
function handAt(m,sd,out){m.g.updateMatrixWorld(true);m.B['h'+sd].getWorldPosition(out);return out;}
function reachTo(m,sd,target,w=1,q){if(w<=0)return;const key='a'+sd;let p=[...(q&&q[key]||[.12,.02,.12,0])];while(p.length<4)p.push(0);
  m.g.updateMatrixWorld(true);handAt(m,sd,_hw);_ht.copy(_hw).lerp(target,cl(w));m.B.body.getWorldPosition(_bc);m.B.head.getWorldPosition(_hd);const s=m.g.scale.y;
  const cost=()=>{armSet(m,sd,p);m.B['a'+sd].updateMatrixWorld(true);handAt(m,sd,_hw);let c=_hw.distanceTo(_ht);
    const dx=_hw.x-_bc.x,dz=_hw.z-_bc.z,dy=_hw.y-(_bc.y+.4*s);const inBody=Math.hypot(dx,dz)/(.27*s)+Math.abs(dy)/(.5*s);if(inBody<1.15)c+=(1.15-inBody)*.6;
    const dh=_hw.distanceTo(_hd);if(dh<.42*s)c+=(.42*s-dh)*2;if(p[2]<0)c+=-p[2];if(p[2]>2.6)c+=p[2]-2.6;return c;};
  let best=cost();for(const st of[.4,.2,.1,.05,.025,.012]){for(let rep=0;rep<3;rep++){let moved=false;for(let i=0;i<4;i++){for(const dv of[st,-st]){p[i]+=dv;const c=cost();if(c<best-1e-5){best=c;moved=true;}else p[i]-=dv;}}if(!moved)break;}}
  armSet(m,sd,p);if(q)q[key]=p;return best;}
// a point in a character's own space (x right, y up, z forward), in the world
function local(m,x,y,z){m.g.updateMatrixWorld(true);return m.g.localToWorld(new THREE.Vector3(x,y,z));}
// a prop held in front of the chest, both hands on its side edges
function holdProp(m,prop,o={}){const h=prop.baseW?prop.baseW/2:.35;prop.visible=true;const P=local(m,o.x||0,o.y??.95,o.z??.42);prop.position.copy(P);prop.rotation.set(o.tilt||0,m.g.rotation.y+(o.ry||0),0);prop.scale.setScalar(1);
  prop.updateMatrixWorld(true);holdEdges(m,prop,o.w??1,o.q);}
// hands wrap the frame's side edges, just in front of it, so they are always seen holding it
function holdEdges(m,prop,w=1,q,y=-.05){const h=prop.baseW?prop.baseW/2:.35;prop.updateMatrixWorld(true);reachTo(m,'L',prop.localToWorld(new THREE.Vector3(-h+.02,y,.07)),w,q);reachTo(m,'R',prop.localToWorld(new THREE.Vector3(h-.02,y,.07)),w,q);}
// two people pass a prop: it glides from A's hold point to B's; both hold it in the middle; A lets go after
function pass(a,b,prop,u,o={}){const s=o.start??.3,e=o.end??1.3,w=EZ((u-s)/(e-s));const h=prop.baseW?prop.baseW/2:.35;
  const PA=local(a,0,.95,.45),PB=local(b,0,.95,.45);prop.visible=true;prop.position.lerpVectors(PA,PB,w);prop.rotation.set(0,o.ry0??0,0);prop.scale.setScalar(1);
  const qa=act(a,'idle',u,{noFace:1}),qb=act(b,'idle',u,{noFace:1});const aHold=1-EZ((u-e)/.5),bHold=EZ((u-s)/.45);
  a.B.body.rotation.x=.08*Math.sin(PI*cl(w));b.B.body.rotation.x=.06*Math.sin(PI*cl(w));holdEdges(a,prop,aHold,qa,-.28);holdEdges(b,prop,bHold,qb,.12);}
// talking: mouth opens and closes, head nods, hands gesture
function talkFace(m,t,on=true){if(!on){expr(m,'happy');return;}const s=Math.sin(t*17)+Math.sin(t*11);expr(m,s>.3?'wow':'happy');m.B.eL.scale.y=1.35;m.B.eR.scale.y=1.35;}
AX.sitDown=(t)=>{const g=EZ(t/.7);return mix(REST,{...AX.sit(0),lean:.12*Math.sin(PI*cl(t/.7))},g);};
AX.standUp=(t)=>{const g=EZ(t/.7);return mix(AX.sit(0),{...REST,lean:.15*Math.sin(PI*cl(t/.7))},g);};
AX.turn=(t,o={})=>{const s=Math.sin(t*12);return{lL:[.25*Math.max(0,s),.4*Math.max(0,s)],lR:[.25*Math.max(0,-s),.4*Math.max(0,-s)],y:.01*Math.abs(s)};};
AX.windup=(t)=>{const g=EZ(t/.35);return mix(REST,{aR:[.4,-.9,1.6,-.3],aL:[.4,.9,.4,0],tw:.4,lean:-.08,lL:[.2,.1]},g);};
AX.throw=(t)=>{const g=EZ(t/.18);return mix(AX.windup(1),{aR:[.25,1.6,.15,0],aL:[.3,-.3,.3,0],tw:-.35,lean:.15,lR:[.3,.1]},g);};
AX.catch=(t)=>{const g=EZ(t/.25);return mix(REST,{aL:[.35,1.3,.6,-.3],aR:[.35,1.3,.6,-.3],lean:.06,hx:-.05},g);};
AX.grab=(t)=>{const b=Math.sin(PI*cl(t/.85)),h=.75*b;return{...REST,lean:.5*b,lL:[h,2*h],lR:[h,2*h],y:-.79*(1-Math.cos(h))-.02*b,hx:-.25*b,aL:[.2,.4*b,.3,0]};};   // squat and bend to pick something up, then rise

AX.facepalm=(t)=>({...REST,lean:.06,hx:.3,hy:.12,y:-.01});   // the hand is placed on the forehead with reachTo in facepalmAt
function facepalmAt(m,t,q){m.g.updateMatrixWorld(true);const f=m.B.head.localToWorld(new THREE.Vector3(.02,.3,.3));reachTo(m,'R',f,EZ(t/.35),q);}
function lookSafe(m,x,z,amt=.5){look(m,x,z,amt);m.B.head.rotation.y=cl(m.B.head.rotation.y,-.6,.6);}
// =================== THE EARTHQUAKE JAR (Zhang Heng's seismoscope, AD 132) ===================
// palette: bronze gold, imperial red, jade green
const BRZ=0xc58a3a,IRED=0xb5332b,JADE=0x2a9d7c,IGOLD=0xf2b61c;
const jarT=ctex(512,256,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.strokeStyle='rgba(90,50,10,.2)';x.lineWidth=5;
  for(const y of[26,230]){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();}
  for(let i=0;i<8;i++){const cx=32+i*64;for(const cy of[80,170]){x.beginPath();for(let a=0;a<9;a+=.2){const r=3+a*2.6;const px=cx+Math.cos(a+i)*r,py=cy+Math.sin(a+i)*r;a?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();}}
  x.lineWidth=4;for(let i=0;i<16;i++){x.strokeRect(6+i*32,112,20,26);}
  speck(x,w,h,160,['rgba(70,150,120,.35)','rgba(60,35,10,.25)'],3,14,.2,.5);},[3,1]);
const bMat=()=>M(0xd69a3e,{metalness:.62,roughness:.3,map:jarT,emissive:0x2a1600}),dMat=()=>M(0xe0a63c,{metalness:.5,roughness:.3}),tMat=()=>M(0x8fa05a,{metalness:.35,roughness:.45}),gMat=()=>M(0xffd24a,{metalness:.6,roughness:.25,emissive:0x4a3000}),ballM=()=>M(0xfff1a0,{metalness:.3,roughness:.2,emissive:0xb07a00});
const JPTS=[[.5,0],[.62,.05],[.7,.2],[.9,.7],[.95,1.0],[.9,1.35],[.72,1.62],[.5,1.8],[.46,1.9],[.56,1.96],[.5,2.02],[.3,2.14],[.1,2.2],[.001,2.22]];
const lathe=(d=0,ps,pl)=>new THREE.LatheGeometry(JPTS.map(p=>new THREE.Vector2(Math.max(.001,p[0]+d),p[1]+(p[0]<.2?d:0))),40,ps??0,pl??PI*2);
function mkDragon(P,phi,r=.78,y=1.52){const h=G(P,[Math.sin(phi)*r,y,Math.cos(phi)*r]);h.rotation.y=phi;const n=G(h);n.rotation.x=.38;const dm=dMat(),K=BM(0x141414),Wt=BM(0xffffff),jd=M(JADE,{roughness:.4});
  const nk=cap(n,.085,.2,dm,[0,0,.06]);nk.rotation.x=PI/2;const sk=sph(n,.125,dm,[0,.03,.25]);sk.scale.set(1,.9,1.2);const sn=cap(n,.07,.15,dm,[0,.012,.43]);sn.rotation.x=PI/2;
  for(const s of[-1,1]){sph(n,.03,dm,[s*.04,.065,.555],0);const hn=add(n,new THREE.ConeGeometry(.034,.26,10),jd,[s*.075,.19,.13],new THREE.ConeGeometry(.048,.29,10));hn.rotation.set(-1.0,0,-s*.25);
    const ey=sph(n,.05,Wt,[s*.095,.085,.33]);sph(n,.026,K,[s*.115,.09,.368],0);const br=box(n,.11,.03,.03,K,[s*.095,.145,.35],0);br.rotation.set(.2,0,-s*.5);
    const tu=add(n,new THREE.ConeGeometry(.017,.055,8),Wt,[s*.045,-.07,.56]);tu.rotation.x=PI;
    const wk=add(n,new THREE.CylinderGeometry(.008,.013,.3,6),jd,[s*.14,-.02,.56]);wk.rotation.set(.5,0,-s*1.05);
    const er=add(n,new THREE.ConeGeometry(.05,.12,8),dm,[s*.125,.1,.17],new THREE.ConeGeometry(.063,.14,8));er.rotation.set(-.6,0,-s*1.0);}
  for(const[z,hh]of[[-.06,.1],[.04,.13],[.14,.12]]){const f=add(n,new THREE.ConeGeometry(.035,hh,8),jd,[0,.1+hh/2,z],new THREE.ConeGeometry(.048,hh+.03,8));f.rotation.x=-.3;}
  const jw=G(n,[0,-.055,.2]);const jm=cap(jw,.05,.2,dm,[0,-.025,.17]);jm.rotation.x=PI/2;for(const s of[-1,1])add(jw,new THREE.ConeGeometry(.015,.045,8),Wt,[s*.035,.035,.3]);const bd=add(jw,new THREE.ConeGeometry(.03,.12,8),jd,[0,-.1,.12]);bd.rotation.x=PI;
  const an=G(n,[0,-.1,.53]);return{h,jw,an};}
function mkToad(P,phi,rt){const g=G(P,[Math.sin(phi)*rt,0,Math.cos(phi)*rt]);g.rotation.y=phi;const tm=tMat(),K=BM(0x141414);const b=G(g);
  const bd=sph(b,.2,tm,[0,.14,-.1]);bd.scale.set(1.2,.72,1.25);const hd=sph(b,.16,tm,[0,.22,.08]);hd.scale.set(1.2,.85,1.1);
  const mo=G(b,[0,.3,.13]);mo.rotation.x=-PI/2+.7;const mm=new THREE.Mesh(new THREE.CircleGeometry(.12,24),new THREE.MeshBasicMaterial({color:0x7a1818}));mo.add(mm);const tg=new THREE.Mesh(new THREE.CircleGeometry(.06,16),new THREE.MeshBasicMaterial({color:0xf08a8a}));tg.position.set(0,-.045,.002);mo.add(tg);add(mo,new THREE.TorusGeometry(.12,.028,10,24),tm,[0,0,0]);
  for(const s of[-1,1]){sph(b,.058,BM(0xffffff),[s*.135,.345,-.03]);sph(b,.03,K,[s*.14,.362,.014],0);const l1=sph(b,.075,tm,[s*.22,.05,.1]);l1.scale.set(1,.7,1.5);const l2=sph(b,.095,tm,[s*.24,.06,-.22]);l2.scale.set(1,.75,1.4);}
  for(let i=0;i<6;i++)sph(b,.024,M(0x6f8a45),[(rnd()-.5)*.3,.26+rnd()*.02,-.1-rnd()*.18],0);
  return{g,b,mo};}
function mkJar(){const g=G(scene);g.D=[];g.Tt=[];g.balls=[];g.A0=[];g.A1=[];
  add(g,lathe(),bMat(),[0,0,0],lathe(.013));sph(g,.09,gMat(),[0,2.27,0]);
  for(const[r,y]of[[.71,.2],[.955,1.0],[.725,1.62],[.56,1.96]]){const t=add(g,new THREE.TorusGeometry(r,.03,10,48),dMat(),[0,y,0]);t.rotation.x=PI/2;}
  for(let i=0;i<8;i++){const phi=i*PI/4,d=mkDragon(g,phi);g.D.push(d);}
  g.updateMatrixWorld(true);
  for(let i=0;i<8;i++){const phi=i*PI/4,p=new THREE.Vector3();g.D[i].an.getWorldPosition(p);g.A0.push(p.clone());const ra=Math.hypot(p.x,p.z),t=mkToad(g,phi,ra-.13);g.Tt.push(t);g.A1.push(new THREE.Vector3(Math.sin(phi)*ra,.36,Math.cos(phi)*ra));
    const b=sph(g,.088,ballM(),[p.x,p.y,p.z]);g.balls.push(b);}
  g.ball=(i,f)=>{const a=g.A0[i],b=g.A1[i];g.balls[i].position.set(lerp(a.x,b.x,f),lerp(a.y,b.y,f),lerp(a.z,b.z,f));g.balls[i].visible=true;};
  g.jaw=(i,o)=>g.D[i].jw.rotation.x=o+.24;g.toad=(i,sq)=>{g.Tt[i].b.scale.set(1+.25*sq,1-.3*sq,1+.25*sq);};g.visible=false;return g;}
const JAR=mkJar(),WI=6;   // dragon 6 points west (-x)
// cutaway: the back half of the jar, a hanging weight, a lever to the west dragon
const CUT=G(scene);{const g=CUT;const side=THREE.DoubleSide;add(g,lathe(0,PI/2,PI),M(BRZ,{metalness:.4,roughness:.4,map:jarT,side}),[0,0,0]);add(g,lathe(-.045,PI/2,PI),M(0x8a6238,{roughness:.8,side}),[0,0,0]);for(const sd of[-1,1]){const cu=new THREE.CatmullRomCurve3(JPTS.map(p=>new THREE.Vector3(sd*p[0],p[1],0)));add(g,new THREE.TubeGeometry(cu,60,.03,8,false),dMat(),[0,0,0]);}
  for(const[r,y]of[[.71,.2],[.955,1.0],[.725,1.62]]){const t=add(g,new THREE.TorusGeometry(r,.03,10,24,PI),dMat(),[0,y,0]);t.rotation.set(PI/2,0,0);t.rotation.z=0;t.rotation.x=-PI/2;}
  g.dW=mkDragon(g,-PI/2);g.dE=mkDragon(g,PI/2);g.updateMatrixWorld(true);const p=new THREE.Vector3();g.dW.an.getWorldPosition(p);g.a0=p.clone();const ra=Math.abs(p.x);g.tW=mkToad(g,-PI/2,ra-.13);g.tE=mkToad(g,PI/2,ra-.13);g.a1=new THREE.Vector3(-ra,.345,0);
  g.bW=sph(g,.088,ballM(),[p.x,p.y,p.z]);g.bE=sph(g,.088,ballM(),[-p.x,p.y,p.z]);
  g.pv=G(g,[0,2.02,0]);cyl(g.pv,.016,1.0,M(0x3a3f46,{metalness:.5,roughness:.4}),[0,-.5,0]);cyl(g.pv,.17,.34,M(0x4a5058,{metalness:.6,roughness:.35}),[0,-1.12,0]);cyl(g.pv,.175,.06,gMat(),[0,-1.12,0],0);sph(g,.05,gMat(),[0,2.02,0]);
  g.lv=[];for(const s of[-1,1]){const l=G(g,[s*.66,1.5,0]);const arm=box(l,.5,.035,.035,M(0x3a3f46,{metalness:.5,roughness:.4}),[-s*.25,-.2,0]);arm.rotation.z=s*.75;sph(l,.04,gMat(),[0,0,0]);g.lv.push(l);}
  g.visible=false;}
// ---------- people (Han court; neutral names in code)
const robe=(c,c2,o={})=>man({shirt:c,pants:c2,long:1,belt:o.belt||IGOLD,hair:0x1c1c1c,...o});
const hero=robe(JADE,0x1f6f5c),emp=robe(0xf2b61c,0xd99a12,{belt:IRED,must:1}),off1=robe(IRED,0x8f2620,{belt:0x1c1c1c,must:1}),off2=robe(0x3b5ba5,0x2c4680,{belt:0x1c1c1c}),
  mess=man({shirt:0x9b6a3c,pants:0x6b4a2a,hat:'straw',hatC:0xd9b25a,belt:0x3a2414}),vil=man({shirt:0x8a9a6a,pants:0x6b5a3a,hair:0x1c1c1c}),vil2=man({shirt:0xc98f5a,pants:0x4a5a7a,hair:0x3a2414}),
  sci1=man({shirt:0xffffff,pants:0x2b3346,glasses:1,lanyard:0x1e88e5,hair:0x1c1c1c,long:1}),sci2=man({shirt:0xffffff,pants:0x3d4a66,pockets:1,hair:0x3a2414,long:1});
{const K=()=>TBM(0x1c1c1c);const hh=hero.B.head;sph(hh,.11,K(),[0,.36,-.04]);box(hh,.34,.035,.035,TBM(JADE),[0,.37,-.04]);
  for(const m of[off1,off2]){const h=m.B.head;box(h,.36,.13,.34,K(),[0,.33,-.02]);box(h,.22,.2,.1,K(),[0,.44,-.13]);box(h,.62,.03,.06,K(),[0,.3,-.1]);}
  const eh=emp.B.head;cyl(eh,.2,.12,K(),[0,.33,0]);const bd=box(eh,.44,.03,.8,K(),[0,.42,0]);bd.rotation.x=.08;for(const z of[-.38,.38])for(const x of[-.15,0,.15])for(let j=0;j<3;j++)sph(eh,.022,TBM(j%2?IRED:IGOLD),[x,.38-j*.05-(z>0?.03:0),z],0);}
const jpeople=[hero,emp,off1,off2,mess,vil,vil2,sci1,sci2];
// ---------- places
PL.court=room({w:16,d:16,h:7,wallMap:TX.paper('#a3342b','#962a20'),floorMap:TX.wood,fr:[5,5],wr:[5,1.5]});{const g=PL.court;
  for(const x of[-6.6,-3.3,0,5.2,7.4]){cyl(g,.3,7,TBM(0x8a1d18),[x,3.5,-3.55]);cyl(g,.34,.3,TBM(IGOLD),[x,.5,-3.55],0);cyl(g,.34,.3,TBM(IGOLD),[x,6.2,-3.55],0);}
  const scr=ctex(256,256,(x,w,h)=>{x.fillStyle='#f2c24a';x.fillRect(0,0,w,h);x.strokeStyle='rgba(150,80,10,.6)';x.lineWidth=5;for(let r=0;r<4;r++)for(let q=0;q<4;q++){x.beginPath();x.arc(q*64+32,r*64+32,22,0,7);x.stroke();x.strokeRect(q*64+22,r*64+22,20,20);}});
  box(g,3.8,3.6,.1,M(0xffffff,{map:scr}),[1.9,2.4,-3.85]);box(g,4.0,.14,.14,TBM(0x8a1d18),[1.9,4.25,-3.82]);
  box(g,5.6,.14,3.4,TBM(0x4a2418),[1.9,.07,-2.8]);box(g,4.6,.3,2.6,TBM(0x6b2f1c),[1.9,.15,-3.0]);box(g,4.7,.05,2.7,TBM(IGOLD),[1.9,.3,-3.0],0);
  box(g,1.3,.5,.9,TBM(IRED),[1.9,.55,-3.3]);box(g,1.5,2.0,.14,TBM(IGOLD),[1.9,1.6,-3.72]);box(g,1.2,1.5,.15,TBM(IRED),[1.9,1.55,-3.71],0);for(const s of[-1,1]){box(g,.14,.5,.9,TBM(IGOLD),[1.9+s*.72,.95,-3.3]);sph(g,.1,TBM(IGOLD),[1.9+s*.72,2.68,-3.72]);}
  for(const x of[-5,-1.7,5.6]){const l=G(g,[x,5.0,-1.6]);cyl(l,.012,2,TBM(0x222),[0,1,0],0);const b=sph(l,.34,TBM(0xd62828),[0,-.2,0]);b.scale.y=1.2;cyl(l,.16,.08,TBM(IGOLD),[0,.22,0],0);cyl(l,.16,.08,TBM(IGOLD),[0,-.62,0],0);glow(l,0xffb060,2.4,[0,-.2,0],false);}
  const rn=add(g,new THREE.PlaneGeometry(3,11),LM(0xffffff,TX.carpet,[1,4]),[1.9,.012,3.6]);rn.rotation.x=-PI/2;rn.castShadow=false;
  for(const x of[-5,-1.65,6.3])box(g,.9,2.6,.04,TBM(IGOLD),[x,3.4,-3.9]);
  for(const x of[-7.2,7.3]){cyl(g,.3,.9,TBM(JADE),[x,.45,-2.6],1,.2);sph(g,.3,TBM(JADE),[x,.9,-2.6]);}}
PL.work=room({w:11,d:14,h:7,wallMap:tex2('plank'),wall:0xd6a36a,floorMap:TX.wood,fr:[5,6],wr:[5,1.5]});{const g=PL.work;
  shelf(g,-3.9,-3.7,2.4,3,[BRZ,0xe0a63c,0x8fa05a,0x6b4226,0x9aa3ad]);shelf(g,3.7,-3.7,2.4,2,[BRZ,0xe0a63c,0x6b4226,0x9aa3ad]);win(g,0,3.6,-3.94,1.8,1.4);lampH(g,-3.2,4.4,-1.6);lampH(g,3.2,4.4,-1.2);
  box(g,1.4,1.2,1.2,M(0x7f766a,{map:TEX.rock()}),[4.6,.6,-2.2]);box(g,.8,.5,.1,BM(0xff7a1a,{unlit:1}),[4.6,.5,-1.58],0);glow(g,0xff8a2a,2.6,[4.6,.6,-1.4],false);
  const bn=G(g,[-3.2,0,-1.5]);box(bn,2,.1,.8,TBM(0x8a5a2b),[0,.9,0]);for(const x of[-.9,.9])box(bn,.1,.9,.7,TBM(0x6b4226),[x,.45,0]);
  const dh=mkDragon(bn,0,0,1.05);dh.h.rotation.y=.5;dh.h.position.set(.35,1.06,.1);sph(bn,.062,gMat(),[-.5,1.01,.2]);sph(bn,.062,gMat(),[-.7,1.01,.05]);box(bn,.3,.06,.2,TBM(0x9aa3ad),[-.2,.98,-.2]);}
PL.cut=room({w:14,d:16,h:7,wallMap:TX.paper('#f1e2bd','#ead6a8'),floorMap:TX.wood,fr:[5,5]});
PL.lab=room({w:14,d:16,h:7,wallMap:TX.paper('#e6eef5','#d9e5f0'),floorMap:TX.concrete,floor:0xe4eaf0,fr:[4,4]});{const g=PL.lab;
  win(g,-3.6,2.6,-3.94,2.4,1.6);win(g,3.6,2.6,-3.94,2.4,1.6);shelf(g,0,-3.7,2.2,3,[0x1e88e5,0xffffff,0x9aa3ad,0x43a047]);const dk=desk(g,[-5,0,-2.4]);const d2=desk(g,[5,0,-2.4]);
  cyl(g,1.5,.14,TBM(0xffffff),[0,.07,-.5]);cyl(g,1.52,.04,TBM(0x1e88e5),[0,.15,-.5],0);lampH(g,-2.4,4.6,-1);lampH(g,2.4,4.6,-1);}
// outdoors: Han countryside + town that falls, and the capital gate
SETS.cn=KIT.set({ground:'dirt',hills:'green',far:'tree.pine',pieces:[['tree.round',-7,-9,1.3],['tree.pine',7,-10,1.4],['tree.round',6,-15,1.4],['prop.rock',-3.4,-4.8],['prop.sack',-5.2,-5.6],['prop.pot',4.6,-5.2],['prop.basket',-4.6,-5]],scatter:{grass:40,flowers:30,rocks:14,bushes:5}});
const EQ=G(scene),EQH=[];for(const[x,z,s,d]of[[-2.9,-7.2,1,-1],[2.7,-7.8,1,1],[0,-11.5,1.25,1]]){const h=KIT.build.house(EQ,{wall:0xefe6d2,roof:0x4a4f57,shutter:IRED,door:0x8f2620});h.position.set(x,0,z);h.scale.setScalar(s);h.b=[x,z,d];EQH.push(h);}
const GATE=G(scene);{const g=GATE,wm=M(0xb8483a,{map:KIT.tex.plaster}),rm=M(0x4a4f57,{map:KIT.tex.shingle});box(g,22,3.4,1,wm,[0,1.7,-7]);box(g,23,.3,1.9,rm,[0,3.55,-7]);
  box(g,2.4,2.7,1.06,M(0x2a1a12),[2.6,1.35,-6.98]);for(const s of[-1,1])box(g,.3,2.9,1.1,M(0x8a1d18),[2.6+s*1.35,1.45,-6.96]);box(g,3.6,1.5,1.5,wm,[2.6,4.45,-7]);box(g,4.8,.3,2.4,rm,[2.6,5.35,-7]);box(g,3.2,.3,1.9,rm,[2.6,5.75,-7]);
  for(let i=0;i<9;i++)box(g,.7,.5,1.02,wm,[-9.6+i*2.4+(i>4?1.2:0),3.95,-7],0);for(const x of[-5,-1.5,6.5]){box(g,.7,1.6,.04,TBM(IGOLD),[x,2.2,-6.48]);}}
const HORSE=KIT.animal('horse',{legC:0x8a4f26,legR:.05,neck:true,muzzle:1.3,size:1.1});
const DP=G(scene);for(let i=0;i<9;i++){const d=glow(DP,0xe6cfa6,1.2,[0,0,0],false);d.material.blending=THREE.NormalBlending;d.material.opacity=.5;}
// small props
const HAM=G(scene);{cyl(HAM,.02,.36,TBM(0x6b4226),[0,.1,0]);box(HAM,.16,.09,.09,M(0x9aa3ad,{metalness:.6,roughness:.3}),[0,.3,0]);}
const SCROLL=G(scene);{const g=SCROLL;g.baseW=.8;box(g,.74,.9,.012,TBM(0xf6ecd0),[0,0,0]);for(const y of[.47,-.47]){const r=cyl(g,.035,.84,TBM(0x8a5a2b),[0,y,0]);r.rotation.z=PI/2;}const q=textPlane(g,'?',.5,'#d62828',[0,0,.012]);}
const TBL=G(scene);{const g=TBL;box(g,.9,.06,.55,TBM(0x6b2f1c),[0,.42,0]);for(const x of[-.38,.38])for(const z of[-.2,.2])box(g,.06,.42,.06,TBM(0x4a2418),[x,.21,z]);cyl(g,.075,.11,TBM(JADE),[0,.505,0],1,.09);cyl(g,.078,.01,BM(0x8a5a2b,{unlit:1}),[0,.555,0],0);cyl(g,.1,.16,TBM(0xf6ecd0),[.28,.53,0],1,.07);}
const SW=G(scene);for(let i=0;i<3;i++)sph(SW,.035,BM(0x7fd0ff,{unlit:1}),[0,0,0]).scale.set(1,1.5,1);
const COMP=G(scene);{const g=COMP;const D=['N','NE','E','SE','S','SW','W','NW'];g.it=[];for(let i=0;i<8;i++){const phi=PI-i*PI/4;const p=G(g);const tp=textPlane(p,D[i],i%2?.45:.7,i%2?'#ffffff':'#ffd91a',[Math.sin(phi)*2.65,.03,Math.cos(phi)*2.65]);tp.rotation.x=-PI/2;
    const ar=add(p,new THREE.PlaneGeometry(.1,.62),new THREE.MeshBasicMaterial({color:0xd62828}),[Math.sin(phi)*2.05,.025,Math.cos(phi)*2.05]);ar.rotation.set(-PI/2,0,phi);ar.castShadow=false;g.it.push(p);}}
const WAV=G(scene);for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.035,6,40,PI*.5),new THREE.MeshBasicMaterial({color:0xd62828,transparent:true}));m.rotation.set(-PI/2,0,-PI/4);WAV.add(m);}
const ARW=G(scene);{const mk=(c)=>{const g=G(ARW);box(g,.5,.07,.03,BM(c,{unlit:1}),[-.25,0,0],0);const h=add(g,new THREE.ConeGeometry(.11,.22,3),BM(c,{unlit:1}),[0,0,0]);h.rotation.z=-PI/2;h.scale.z=.2;return g;};ARW.a=[mk(0xd62828),mk(0xd62828),mk(0x1faa59)];}
// map: China highlighted, pin on Luoyang, tremor rings to the west
{const g=PL.map;const grp=G(g);MAPD.world.find(c=>c.n==='China').r.forEach(r=>{if(r.length<4)return;const s=new THREE.Shape();r.forEach(([a,b],i)=>i?s.lineTo(mx(a),-mz(b)):s.moveTo(mx(a),-mz(b)));const geo=new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false});geo.rotateX(-PI/2);const m=new THREE.Mesh(geo,TBM(IRED));m.castShadow=false;grp.add(m);});g.hi.cn=grp;grp.visible=false;
  g.rings=G(g);for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.07,6,48),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true}));m.rotation.x=PI/2;g.rings.add(m);}
  g.mk=G(g);cyl(g.mk,.16,.05,BM(0xffffff,{unlit:1}),[0,.2,0],0);cyl(g.mk,.11,.06,BM(0xffd91a,{unlit:1}),[0,.21,0],0);const cp=textPlane(g.mk,'CAPITAL',.22,'#ffffff',[.0,.22,.42]);cp.rotation.x=-PI/2;g.dash=G(g);for(let i=0;i<9;i++)box(g.dash,.1,.02,.035,BM(0xffffff,{unlit:1}),[0,0,0],0);}
const LUO=[112.45,34.62],EPI=[104.6,35.0];
// =================== UI ===================
const ui=document.getElementById('ui'),fade=document.getElementById('fade'),nightEl=document.getElementById('night');
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:62%;font-size:108px;';ui.appendChild(capEl);
const KEYW=new Set(["dragon's","falls,","shaking.","132.","earthquakes","messenger","jar.","eight","direction.","ball.","toad,","open.","ridiculous.","clang.","western","toad.","still.","wrong.","days","earthquake","west.","exactly","how?","weight.","swing,","jaw.","2005,","works.","thousand","could."]);
function caption(t){let cur=null;for(let i=0;i<words.length;i++){const w=words[i],n=words[i+1],end=n&&n.s-w.e<.3?n.s:w.e+.22;if(t>=w.s-.02&&t<end){cur=w;break;}}
  if(!cur){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=cur.w;capEl.style.color=KEYW.has(cur.w.toLowerCase())?'#ffd91a':'#fff';
  capEl.style.top=CAPY+'%';const s=.86+.14*pop(t,cur.s-.02,.1);capEl.style.transform=`translate(-50%,-50%) scale(${s})`;}
const L=[];function label(txt,x,y,size,a,b,col='#222',rot=-3){const e=document.createElement('div');e.className='lb';e.textContent=txt;const c=col==='red'?'#d62828':col==='green'?'#178a48':'#1c1c1c';e.style.cssText+=`left:${x}%;top:${y}%;font-size:${Math.round(size*.6)}px;color:${c};`;
  if(col==='badge'||col==='gbadge')e.style.cssText+=`background:${col==='badge'?'#e53935':'#1faa59'};color:#fff;border-top:none;border:8px solid #141414;border-radius:26px;padding:14px 34px 18px;`;
  if(col==='ha')e.style.cssText+='background:none;border:none;box-shadow:none;color:#ffd91a;-webkit-text-stroke:14px #141414;paint-order:stroke fill;font-family:Anton;letter-spacing:2px;padding:30px;';
  ui.appendChild(e);const o={e,a,b,rot:rot||-3};L.push(o);return o;}
function labels(t){for(const o of L){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(${o.rot}deg)`;}}
// =================== timeline ===================
const FIN=words[words.length-1].e+.9,FOV=44;const S={},T={};const P=s=>ph(s)-.06;
function cam(a,b=a,x=0,t=0,dr=.04,sh=0){const c=a.map((v,i)=>lerp(v,b[i],x));camera.position.set(c[0]+Math.sin(t*.7)*dr+sh*Math.sin(t*71),c[1]+Math.cos(t*.55)*dr*.7+sh*Math.cos(t*83),c[2]);camera.lookAt(c[3]+sh*.6*Math.sin(t*67),c[4],c[5]);}
const hit=(t,a,d=.35)=>t<a?0:.07*Math.exp(-(t-a)/d*4);
const SHL=[['he put','court'],['and told','court'],['when this','court'],['the earth','court'],['you see','map'],['earthquakes flatten','cn'],['and the capital','court'],['until a','court'],['so an','work'],['builds','work'],['eight dragons','work'],['one for','work'],['each dragon','work'],['under each','work'],['mouth wide','work'],
  ['the court is','court'],['a jar that','court'],['it sounded','court'],['then one','court'],['clang','court'],['the western','court'],['straight','court'],['everyone','court'],['but the floor','court'],['nobody feels','court'],['so the jar','court'],['right','court'],
  ['days later','cn'],['a rider','cn'],['a serious','court'],['hundreds','map'],['to the west','map'],['exactly','court'],['how','court'],['nobody wrote','court'],['the best','cut'],['a tremor','cut'],['makes it','cut'],['and it knocks','cut'],['in 2005','lab'],['scientists','lab'],['they say','lab'],['almost','court'],['a bronze jar','court'],['that no','court']];
const SH=SHL.map(([p],i)=>[i===0?0:P(p),p]);const PLMAP=Object.fromEntries(SHL);
SH.forEach(([s,p],i)=>{if(i&&PLMAP[p]!==PLMAP[SH[i-1][1]])S['s'+i]=s;});
const SEnd=i=>i+1<SH.length?SH[i+1][0]:FIN;const SI=p=>SH[SH.findIndex(x=>x[1]===p)][0];
T.clang=ph('clang');T.drop=ph('drops')-.05;T.flat=ph('flatten');T.giant=ph('giant');T.exact=ph('exactly');T.knock=ph('knocks');T.kdrop=ph("dragon's jaw")+.25;T.works=ph('works');T.toad2=ph('toad',1)-.02;T.wdrop=ph('drops')-.05;T.arr=ph('arrives');T.hit=ph('hit');
// cards (facts match the sources)
label('?',50,14,260,ph('shaking')-.1,SI('you see'),'ha',-6);label('CHINA',50,13,150,ph('china'),SI('earthquakes flatten'));label('YEAR 132',50,21,170,ph('year'),SI('earthquakes flatten'),'badge',-4);
label('NO IDEA',50,14,150,ph('no idea'),SI('until a'),'badge',-5);label('ZHANG HENG',50,13,130,ph('zhang')-.1,SI('builds'));label('8 DRAGONS',50,13,150,ph('eight'),SI('one for'),'badge',-4);
label('8 TOADS',50,13,150,ph('toad'),SI('the court is'),'gbadge',-4);label('HA!',30,16,220,ph('feels earthquakes'),SI('it sounded'),'ha',-10);label('HA! HA!',66,14,170,ph('ridiculous')-.1,SI('then one'),'ha',8);
label('ONE DAY...',50,13,130,ph('one day')-.1,SI('clang'));label('CLANG!',50,16,240,T.clang,SI('the western'),'ha',-7);label('WEST',50,13,170,ph('western'),SI('straight'),'badge',-4);
label('NO SHAKING',50,13,140,ph('still')-.3,SI('nobody feels'));label('WRONG?',50,13,170,ph('wrong')-.1,SI('right'),'badge',-5);label('DAYS LATER',50,13,140,ph('days')-.05,SI('a rider'));
label('EARTHQUAKE!',50,13,140,ph('serious'),SI('hundreds'),'badge',-4);label('HUNDREDS OF MILES',50,13,105,ph('hundreds'),SI('exactly'));label('← WEST',50,21,170,ph('west')-.1,SI('exactly'),'badge',-4);
label('WEST ✓',50,13,170,T.exact+.3,SI('how'),'gbadge',-4);label('BEST GUESS',50,13,140,ph('best'),SI('a tremor'));
label('TOO FAINT TO FEEL',50,13,105,ph('too faint')-.1,SI('makes it'));label('2005',50,13,190,ph('2005'),SI('scientists'),'badge',-4);label('“IT WORKS”',60,13,150,T.works-.2,SI('almost'),'gbadge',-4);
label('ALMOST 2,000 YEARS AGO',50,13,95,ph('two thousand')-.1,SI('a bronze jar'));
const XC=[[T.clang,'thud'],[T.clang+.02,'ding'],[T.flat,'thud'],[T.flat+.45,'thud'],[T.giant+.2,'sparkle'],[T.toad2,'thud'],[T.toad2+.02,'ding'],[T.exact+.3,'ding'],[T.kdrop+.42,'ding'],[T.works,'sparkle'],[T.arr,'thud'],[ph('holds a ball')+.9,'ding']];
let NOW=0,SHOT0=0,FV=44;
const sparks=G(scene);for(let i=0;i<10;i++){const s=glow(sparks,0xfff2a8,.25,[0,0,0]);s.u=[rnd(),rnd()];}
function sparkle(t,cx,cy,cz,r=.8){sparks.visible=true;sparks.children.forEach((s,i)=>{const q=s.u,a=q[0]*6.28+t*.8;s.position.set(cx+Math.cos(a)*r*(.5+q[1]),cy+Math.sin(a*1.3)*r*.6,cz+.2);s.scale.setScalar(.12+.2*Math.abs(Math.sin(t*6+i)));});}
const spd=document.createElement('canvas');spd.width=540;spd.height=960;spd.style.cssText='position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;mix-blend-mode:screen';document.getElementById('stage').insertBefore(spd,ui);const sx=spd.getContext('2d');
const BIGM=[T.clang,T.exact+.3,T.kdrop+.42,T.works];
function fx(t,a,i){sx.clearRect(0,0,540,960);let m=-9;for(const v of BIGM)if(v<=t&&t-v<.6)m=v;const d=t-m;if(d>=0&&d<.6){const o=(1-d/.6);sx.save();sx.translate(270,420);for(let j=0;j<46;j++){const an=j*.1366*PI*2/.99+(j%3)*.07,r0=170+((j*53)%90),r1=900;sx.fillStyle=`rgba(255,255,255,${.38*o*(.5+((j*31)%10)/20)})`;sx.beginPath();sx.moveTo(Math.cos(an-.012)*r0,Math.sin(an-.012)*r0);sx.lineTo(Math.cos(an)*r1,Math.sin(an)*r1);sx.lineTo(Math.cos(an+.012)*r0,Math.sin(an+.012)*r0);sx.fill();}sx.restore();}
  fade.style.opacity=d>=0&&d<.15?(.45*(1-d/.15)).toFixed(3):0;
  const cv=[document.getElementById('c'),document.getElementById('bg')],dt=t-a,dir=i%2?1:-1;let tx=0,bl=0;if(i>0&&dt<.16){const f=1-dt/.16;tx=dir*f*f*160;bl=f*9;}cv.forEach(c=>{c.style.transform=`translateX(${tx}px) scale(${(1+Math.abs(tx)/700).toFixed(3)})`;c.style.filter=bl>.2?`blur(${bl.toFixed(1)}px)`:'none';});}
function A(m,x,z,ry,e,name,tt,o){put(m,x,0,z,ry);const q=act(m,name,Math.max(0,tt),o||{});if(e)expr(m,e);return q;}
function AY(m,x,y,z,ry,e,name,tt,o){put(m,x,y,z,ry);const q=act(m,name,Math.max(0,tt),o||{});if(e)expr(m,e);return q;}
function sitP(m,x,y,z,ry,e,arms={}){put(m,x,y,z,ry);const q={...REST,...AX.sit(0),...arms};pose(m,add2(q,{hz:.03*Math.sin(NOW*.7),hy:.05*Math.sin(NOW*.5)}));expr(m,e);blink(m,NOW);}
const JX=-1.6,JS=1.25,_v=new THREE.Vector3();
function jarAt(x=JX,z=0,s=JS,ry=0){JAR.visible=true;JAR.position.set(x,0,z);JAR.scale.setScalar(s);JAR.rotation.y=ry;JAR.updateMatrixWorld(true);}
const anchorW=(i)=>JAR.localToWorld(JAR.A0[i].clone());
const fall=(t,t0,d=.42)=>{const x=cl((t-t0)/d);return x*x;};
const THR=[1.9,.3,-3.2];
function throne(e,arms){sitP(emp,THR[0],THR[1],THR[2],0,e,arms);}
function hookShot(t,u,placing){jarAt();const wa=anchorW(WI);const w=EZ(u/1.15)*(1-EZ((u-1.5)/.6));
  const q=A(hero,-3.8,.45,.6,u>1.3?'joy':'happy','idle',u);reachTo(hero,'L',wa.clone().add(_v.set(-.07,-.02,.03)),w,q);look(hero,-3.2,0,.35);
  JAR.jaw(WI,u<1.25?.5:.5-.38*EZ((u-1.25)/.2));if(u<1.2){handAt(hero,'L',_v);_v.x+=.07;_v.y+=.03;JAR.balls[WI].position.copy(JAR.worldToLocal(_v.clone()));}else JAR.ball(WI,0);
  {const z=pop(t,SHOT0+.75,.4);cam([-2.75,2.0,6.0,-2.75,1.75,0],[-3.56,1.93,2.9,-3.44,1.86,0],Math.min(z,1.04)+.03*cl((u-1.2)/1.3),t,.01,hit(t,SHOT0+1.22)*.4);FV=lerp(54,46,cl(z));}CAPY=80;}
function mapCam(lon,lat,h){camera.position.set(mx(lon),h,mz(lat)+h*.62);camera.lookAt(mx(lon),0,mz(lat));}
function update(t){
  people.forEach(p=>{p.g.visible=false;});jpeople.forEach(p=>{p.g.visible=false;p.g.scale.setScalar(1);});rainM.visible=false;mtn.visible=false;SCL.visible=false;VAN.visible=false;KI2.visible=false;sparks.visible=false;bills.visible=false;
  for(const k2 in PL.map.hi)PL.map.hi[k2].visible=false;PL.map.pin.visible=false;PL.map.plane.visible=false;PL.map.trail.visible=false;PL.map.rings.visible=false;PL.map.mk.visible=false;PL.map.dash.visible=false;
  JAR.visible=false;CUT.visible=false;EQ.visible=false;GATE.visible=false;HORSE.g.visible=false;DP.visible=false;HAM.visible=false;SCROLL.visible=false;TBL.visible=false;SW.visible=false;COMP.visible=false;WAV.visible=false;ARW.a.forEach(o=>o.visible=false);
  env('day');FV=FOV;BLUR=.8;CAPY=62;nightEl.style.opacity=0;
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=SEnd(i),u=t-a,x=k(t,a,b),key=SH[i][1];NOW=t;SHOT0=a;
  const PLACE=PLMAP[key];useSet(PLACE);
  // default state of the jar: jaws lightly closed on their balls; the west ball has dropped after T.drop
  for(let j=0;j<8;j++){JAR.jaw(j,.12);JAR.ball(j,0);JAR.toad(j,0);JAR.Tt[j].mo.scale.setScalar(1);}
  const wf=t<T.drop?0:t<SI('straight')?Math.min(fall(t,T.drop,.75),.8):lerp(.55,1,fall(t,T.toad2-.3,.3));if(t>=T.drop-.25){JAR.ball(WI,wf);JAR.jaw(WI,.5*EZ((t-T.drop+.25)/.2));}
  switch(key){
  case 'he put':hookShot(t,u);break;
  case 'and told':{throne(u>.8?'wow':'happy',u>.8?{aR:[-.2,1.25,2.3,-.5]}:{});A(off1,.95,-2.3,.35,'focus','cross',u);A(off2,2.85,-2.3,-.35,'neutral','idle',u);look(off1,-3,0,.5);look(off2,-3,0,.5);
    cam([1.9,2.0,5.2,1.9,1.75,-3],[1.9,1.95,4.2,1.9,1.75,-3],pop(t,a,.35),t,.02);CAPY=80;break;}
  case 'when this':{jarAt();const q=A(hero,-3.85,.5,.45,null,'point',u,{spread:1.1});talkFace(hero,t);JAR.balls[WI].position.y+=.012*Math.sin(t*30)*bump(t,ph('falls')-.1,ph('falls')+.5);
    cam([-3.0,1.95,5.1,-3.0,1.8,0],[-3.0,1.95,4.7,-3.0,1.8,0],x,t,.02);FV=50;CAPY=80;break;}
  case 'the earth':{throne('focus',{});A(off1,1.2,.6,.25,'focus','shrug',u);A(off2,2.55,.5,-.25,'sad','think',u-.2);look(off1,2.55,.5,.35);look(off2,1.2,.6,.35);
    cam([1.87,1.75,6.3,1.87,1.6,0],[1.87,1.75,5.8,1.87,1.6,0],x,t,.02);CAPY=74;break;}
  case 'you see':{const g=PL.map;g.hi.cn.visible=true;const z1=ez(cl(u/1.6)),z3=cl((u-1.4)/2.4);mapCam(lerp(95,106,z1)+2.5*z3,lerp(25,36,z1)-.6*z3,lerp(46,13,z1)-2.6*z3);const pt=ph('china')+.25;g.mk.visible=t>pt;g.mk.position.set(mx(LUO[0]),0,mz(LUO[1]));g.mk.scale.setScalar(3.2*pop(t,pt,.35));
    g.hi.cn.scale.y=1+.8*bump(t,ph('china')-.1,ph('china')+.9);CAPY=74;break;}
  case 'earthquakes flatten':{EQ.visible=true;const sk=(t<T.flat+1.1?1:Math.max(0,1-(t-T.flat-1.1)*3));EQH.forEach((h,j)=>{const f=EZ((t-(T.flat+j*.16))/.55);h.position.set(h.b[0]+.09*sk*Math.sin(t*47+j*2)*(1-f),-1.25*f,h.b[1]);h.rotation.z=h.b[2]*.5*f+.03*sk*Math.sin(t*39+j);});
    DP.visible=t>T.flat;DP.children.forEach((d,j)=>{const h=EQH[j%3],f=cl((t-T.flat-(j%3)*.16)/.9);d.position.set(h.b[0]+(j-4)*.35,.5+f*1.4+(j%2)*.5,h.b[1]+1.2);d.scale.setScalar(1+f*3.5);d.material.opacity=.55*(1-f*.5);});
    A(vil,-.75,1.2,.35,'wow','shock',u);vil.g.position.x+=.03*sk*Math.sin(t*40);A(vil2,.8+Math.max(0,u-1.0)*.5,.3,u>1.0?1.2:-.3,'wow',u>1.0?'run':'shock',u>1.0?u:u-.2);
    cam([0,1.7,6.6,0,1.7,-3],[0,1.7,6.0,0,1.7,-3],x,t,.03,.05*sk+hit(t,T.flat)*1.6+hit(t,T.flat+.45));CAPY=74;break;}
  case 'and the capital':{throne('happy',u>ph('no idea')-a?{aL:[.5,.35,1.45,-.9],aR:[.5,.35,1.45,-.9]}:{aR:[.2,1.0,1.9,-.3]});if(u>ph('no idea')-a)expr(emp,'neutral');
    A(off2,3.6,-2.2,-.5,'happy','idle',u);cam([1.9,2.15,1.9,1.9,2.0,-3.2],[1.9,2.15,1.3,1.9,2.0,-3.2],x,t,.02);CAPY=78;break;}
  case 'until a':{const D=Math.min(1.0,(b-a)*.6),w=cl(u/D),px=lerp(-2.4,.35,EZ(w)),pz=lerp(.2,-1.2,EZ(w));if(u<D)A(mess,px,pz,1.6,'wow','run',u);else{const q=A(mess,px,pz,.5,'wow','talk',u-D);pose(mess,{...q,lL:[1.3,1.9],lR:[.2,1.5],y:-.42,lean:.1});expr(mess,'wow');}
    throne(u>D?'wow':'happy',u>D?{aL:[.9,.8,.6,0],aR:[.9,.8,.6,0]}:{});cam([1.0,1.75,3.4,1.15,1.45,-2.4],[1.1,1.75,3.0,1.2,1.45,-2.4],x,t,.02,hit(t,T.arr));CAPY=80;break;}
  case 'so an':{const hm=.5+.5*Math.sin(u*13);const q=A(hero,-3.2,-2.35,.0,'focus','idle',u);pose(hero,{...REST,aR:[.25,1.0+1.0*hm,1.3-.5*hm,-.1],aL:[.3,.8,.9,-.3],lean:.12,hx:.15});HAM.visible=true;handAt(hero,'R',_v);HAM.position.copy(_v);HAM.rotation.set(-.3-1.2*hm,0,0);
    if(hm<.12)sparkle(t,-2.85,1.2,-1.4,.25);cam([-3.2,1.85,2.9,-3.2,1.6,-1.8],[-3.2,1.85,2.3,-3.2,1.6,-1.8],x,t,.02,hm<.1?.012:0);CAPY=80;break;}
  case 'builds':{const s=pop(t,a+.1,.45);jarAt(.6,-1.2,JS*Math.max(.001,Math.min(s,1.08)));A(hero,2.35,.3,-.5,'joy','cheer',u-.5);look(hero,.6,-1.2,.7);if(t>T.giant)sparkle(t,.6,2.4,-.2,1.5);
    const x2=ez(k(t,a+.35,b-.25));cam([2.3,1.6,3.2,2.3,1.65,.3],[1.05,2.1,9.6,1.05,1.75,-1],x2,t,.02,hit(t,a+.3)*.6);FV=lerp(56,40,x2);CAPY=80;break;}
  case 'eight dragons':{jarAt(.6,-1.2);const ph2=lerp(-.75,.75,x);camera.position.set(.6+4.6*Math.sin(ph2),2.7,-1.2+4.6*Math.cos(ph2));camera.lookAt(.6,2.0,-1.2);FV=50;CAPY=80;break;}
  case 'one for':{jarAt(.6,-1.2);COMP.visible=true;COMP.position.set(.6,0,-1.2);COMP.it.forEach((p,j)=>{const s=pop(t,a+.1+j*.09,.25);p.scale.setScalar(Math.max(.001,s));});
    cam([.6,11.5,.3,.6,.5,-1.2],[.6,10.8,.2,.6,.5,-1.2],x,t,.01);FV=56;CAPY=88;break;}
  case 'each dragon':{jarAt(.6,-1.2);const p=anchorW(1);JAR.balls[1].scale.setScalar(1+.25*bump(t,ph('holds a ball')+.7,ph('holds a ball')+1.3));cam([p.x+1.5,p.y+.25,p.z+1.9,p.x-.15,p.y+.05,p.z-.1],[p.x+1.2,p.y+.2,p.z+1.5,p.x-.15,p.y+.05,p.z-.1],x,t,.01);FV=46;CAPY=82;break;}
  case 'under each':{jarAt(.6,-1.2);const p=anchorW(1);const x2=ez(cl(u/1.3));cam([p.x+1.5,lerp(p.y+.2,.75,x2),p.z+2.1,p.x-.1,lerp(p.y,.3,x2),p.z-.05],undefined,0,t,.01);FV=46;CAPY=84;break;}
  case 'mouth wide':{jarAt(.6,-1.2);const p=JAR.localToWorld(JAR.A1[1].clone());const o=1+.22*pop(t,ph('wide')-.1,.3);JAR.Tt[1].mo.scale.setScalar(o);JAR.toad(1,-.25*Math.sin(Math.min(PI,Math.max(0,(t-ph('wide')+.1)*8))));
    cam([p.x+1.5,.95,p.z+1.3,p.x,.3,p.z],[p.x+1.3,.9,p.z+1.1,p.x,.3,p.z],x,t,.01);FV=46;CAPY=84;break;}
  case 'the court is':{throne('sad',{aL:[-.05,.95,1.75,-1.2],aR:[-.05,.85,1.75,-1.2]});A(off1,.95,-2.4,.3,'sad','cross',u);A(off2,2.85,-2.4,-.3,'focus','cross',u-.15);
    cam([1.9,1.95,3.9,1.9,1.8,-2.6],[1.9,1.95,3.3,1.9,1.8,-2.6],x,t,.02);CAPY=80;break;}
  case 'a jar that':{jarAt();A(off1,1.25,1.0,-.15,'laugh','point',u,{left:1,spread:1.2});const jy=.05*Math.abs(Math.sin(u*10));off1.g.position.y=jy;A(off2,2.45,.4,-.5,'laugh','laugh',u);
    cam([.75,1.8,6.0,.7,1.65,0],[.85,1.8,5.4,.8,1.65,0],x,t,.02);CAPY=76;break;}
  case 'it sounded':{A(hero,1.3,1.7,0,'sad','sad',u);A(off1,.2,.3,.35,'laugh','laugh',u);A(off2,2.4,.3,-.35,'laugh','laugh',u+.4);
    cam([1.3,1.85,5.6,1.3,1.6,.6],[1.3,1.85,4.6,1.3,1.68,1.2],x,t,.02);CAPY=80;break;}
  case 'then one':{jarAt();const wx=lerp(3.2,1.2,x);A(off2,wx,-1.8,-PI/2,'happy','walk',u,{dist:(3.2-wx)});throne('happy',{});
    cam([-1.2,1.9,9.6,-1.2,1.7,0],[-1.6,1.9,7.4,-1.8,1.7,0],ez(x),t,.02);CAPY=80;break;}
  case 'clang':{throne(t>=T.clang?'wow':'happy',t>=T.clang?{aL:[.9,.8,.6,0],aR:[.9,.8,.6,0]}:{});const d=t-T.clang;A(off1,1.2,.6,d>=0?-.75:.3,d>=0?'wow':'happy',d>=0?'shock':'talk',d>=0?d:u);A(off2,2.6,.5,d>=0?-.95:-.3,d>=0?'wow':'happy',d>=0?'shock':'idle',d>=0?d:u);if(d>=0){look(off1,-3,0,.4);look(off2,-3,0,.4);}
    cam([1.87,1.75,6.4,1.87,1.6,0],[1.87,1.75,5.6,1.87,1.6,0],pop(t,T.clang,.3),t,.01,hit(t,T.clang)*1.5);CAPY=76;break;}
  case 'the western':{jarAt();const f=fall(t,T.drop,.75);const by=lerp(JAR.A0[WI].y,JAR.A1[WI].y,Math.min(f,.8))*JS;
    cam([-3.0,2.05,3.6,-3.0,1.9,0],[-3.0,lerp(2.0,1.3,f),3.5,-3.0,lerp(1.9,by,f*.9),0],1,t,.01);FV=48;CAPY=84;break;}
  case 'straight':{jarAt();const d=t-T.toad2;JAR.toad(WI,d>=0?Math.exp(-d*6)*Math.cos(d*26):0);const p=JAR.localToWorld(JAR.A1[WI].clone());
    cam([p.x-1.6,.9,2.2,p.x,.4,0],[p.x-1.3,.8,1.8,p.x,.38,0],x,t,.01,hit(t,T.toad2));FV=48;CAPY=84;break;}
  case 'everyone':{throne('wow',{aL:[.9,.8,.6,0],aR:[.9,.8,.6,0]});A(off1,.9,.3,.75,'wow','shock',u);A(off2,2.8,.1,-.2,'wow','shock',u);look(off1,-3,0,.3);look(off2,-3,0,.6);
    const x2=ez(cl(u/.9));cam([1.8,1.8,7.2,1.8,1.6,-1],[1.8,1.8,5.0,1.8,1.6,-1],x2,t,.004);FV=lerp(40,56,x2);CAPY=78;break;}
  case 'but the floor':{TBL.visible=true;TBL.position.set(4.3,0,.9);cam([4.3,.85,3.0,4.3,.55,.9],[4.3,.8,2.6,4.3,.55,.9],x,t,0);FV=44;CAPY=80;break;}
  case 'nobody feels':{throne('focus',{aL:[.5,.35,1.45,-.9],aR:[.5,.35,1.45,-.9]});A(off2,2.75,-.4,-.75,'focus','shrug',u);A(off1,1.15,-.5,.75,'focus','shrug',u-.25);
    cam([2.1,1.85,5.2,1.95,1.7,-1],[2.0,1.85,4.7,1.95,1.7,-1],x,t,.02);CAPY=80;break;}
  case 'so the jar':{jarAt();A(hero,.75,1.3,.9,'sad','sad',u);look(hero,-3,0,.5);A(off1,2.15,.9,-.25,'laugh','point',u,{left:1,spread:1.2});
    cam([1.45,1.8,6.9,1.45,1.6,.6],[1.45,1.8,6.4,1.45,1.6,.6],x,t,.02);CAPY=78;break;}
  case 'right':{A(hero,.75,1.3,.25,'focus','think',u);SW.visible=true;hero.B.head.getWorldPosition(_v);SW.children.forEach((d,j)=>{const f=((t*.9+j*.37)%1);d.position.set(_v.x+(j-1)*.3+(j===1?.42:0),_v.y+.28-f*.35,_v.z+.3);d.scale.set(1,1.5,1).multiplyScalar(1-f*.5);});
    cam([.8,1.9,4.0,.8,1.75,1.3],[.8,1.88,3.4,.8,1.75,1.3],pop(t,a,.3),t,.01);CAPY=84;break;}
  case 'days later':{GATE.visible=true;HORSE.g.visible=false;cam([0,1.8,11,.8,2.4,-6],[.6,1.8,9.4,1.2,2.4,-6],x,t,.03);CAPY=74;break;}
  case 'a rider':{GATE.visible=true;const hx=lerp(-5.2,1.4,x),hz=lerp(-3.6,.9,x),hr=.97;KIT.bset(HORSE,hx,hz,hr,{walk:1.6,ph:t*15,t});const by=.09*Math.abs(Math.sin(t*15));HORSE.g.position.y=by;
    put(mess,hx+.08,.84+by,hz+.05,hr);pose(mess,{...REST,lL:[.7,1.1],lR:[.7,1.1],lean:.35,hx:-.2,aL:[.3,1.05,.7,0],aR:[.3,1.05,.7,0]});expr(mess,'wow');
    DP.visible=true;DP.children.forEach((d,j)=>{const f=((t*1.6+j/9)%1);d.position.set(hx-.9-f*1.8,.25+f*.7,hz-.6-f*1.2+(j%3-1)*.3);d.scale.setScalar(.5+f*1.6);d.material.opacity=.5*(1-f);});
    cam([hx*.5+.6,1.7,6.6,hx*.7+.2,1.55,hz*.6],undefined,0,t,.02,.012);FV=48;CAPY=82;break;}
  case 'a serious':{const q=A(mess,.45,-1.2,.45,null,'talk',u);pose(mess,{...q,lL:[1.3,1.9],lR:[.2,1.5],y:-.42,lean:.05,hx:-.3});expr(mess,Math.sin(t*15)>0?'wow':'sad');
    throne('wow',{aL:[.9,.8,.6,0],aR:[.9,.8,.6,0]});cam([.95,1.45,3.3,1.05,1.4,-2.4],[1.0,1.45,2.9,1.1,1.4,-2.4],x,t,.02,hit(t,T.hit));CAPY=82;break;}
  case 'hundreds':case 'to the west':{const g=PL.map;g.hi.cn.visible=true;g.mk.visible=true;g.mk.position.set(mx(LUO[0]),0,mz(LUO[1]));g.mk.scale.setScalar(1.5);const t0=SI('hundreds'),w=ez(cl((t-t0)/1.2));
    const z2=key==='to the west'?ez(x):0;mapCam(lerp(lerp(LUO[0],108.5,w),107,z2),35.4,lerp(lerp(4.5,9,w),7.5,z2));
    g.rings.visible=true;g.rings.children.forEach((m,j)=>{const f=((t*.8+j/4)%1);m.position.set(mx(EPI[0]),.2,mz(EPI[1]));m.scale.setScalar(.15+f*.95);m.material.opacity=1-f*f;});
    g.dash.visible=true;g.dash.children.forEach((d,j)=>{const f=(j+.5)/9;d.position.set(lerp(mx(LUO[0])-.2,mx(EPI[0])+.25,f),.22,lerp(mz(LUO[1]),mz(EPI[1]),f));d.visible=f<cl((t-t0-.3)/1.0);});CAPY=76;break;}
  case 'exactly':{jarAt();JAR.ball(WI,1);const q=A(hero,-4.35,.9,.5,'joy','cheer',u);
    const x2=ez(k(t,a,a+.9));cam([-3.2,1.95,3.0,-3.3,1.9,0],[-3.65,1.8,6.0,-3.65,1.45,0],x2,t,.02,hit(t,T.exact+.3));FV=lerp(50,44,x2);CAPY=80;break;}
  case 'how':{jarAt();A(off1,.7,1.0,-.2,'focus','think',u);look(off1,-1.6,0,.6);cam([.2,1.8,5.6,.1,1.65,0],[.3,1.8,5.0,.2,1.65,0],x,t,.02);CAPY=76;break;}
  case 'nobody wrote':{const q=A(off2,1.5,1.0,0,'sad','idle',u);off2.B.head.rotation.y=.45*Math.sin(u*3.2);SCROLL.visible=true;holdProp(off2,SCROLL,{q,y:.78,z:.44,tilt:-.1+.06*Math.sin(u*5)});cam([1.5,1.65,4.4,1.5,1.45,1],[1.5,1.6,3.6,1.5,1.4,1],x,t,.01);CAPY=88;break;}
  case 'the best':case 'a tremor':case 'makes it':case 'and it knocks':{CUT.visible=true;CUT.position.set(0,0,-1);const sw=t<ph('swing')-.35?.0:1;const ang=sw*(-.2*Math.sin((t-ph('swing')+.35)*5.2))*(t<T.knock?1:1);
    const kn=EZ((t-T.knock)/.3);CUT.pv.rotation.z=t<T.knock?ang:lerp(ang,-.34,kn);CUT.lv[0].rotation.z=-.35*kn;CUT.dW.jw.rotation.x=.28+.5*EZ((t-T.kdrop+.1)/.2);const f=fall(t,T.kdrop,.42);CUT.bW.position.lerpVectors(CUT.a0,CUT.a1,f);
    const d=t-T.kdrop-.42;CUT.tW.b.scale.setScalar(1);if(d>=0){const s=Math.exp(-d*6)*Math.cos(d*26);CUT.tW.b.scale.set(1+.25*s,1-.3*s,1+.25*s);}
    if(key==='the best'){A(hero,1.8,.6,-.3,'happy','point',u,{left:1,spread:1.25});cam([.35,1.9,9.6,.35,1.6,-1],[.35,1.85,8.9,.35,1.55,-1],x,t,.02);CAPY=80;}
    else if(key==='a tremor'){WAV.visible=true;WAV.position.set(-4.6,.04,-1);WAV.children.forEach((m,j)=>{const f2=((t*.7+j/5)%1);m.scale.setScalar(.5+f2*3.6);m.material.opacity=.9*(1-f2);});cam([-.9,1.5,7.2,-.9,1.3,-1],[-.6,1.5,6.2,-.6,1.3,-1],x,t,.01);CAPY=82;}
    else if(key==='makes it'){cam([0,1.75,4.6,0,1.45,-1],[0,1.7,4.0,0,1.4,-1],x,t,.01);CAPY=84;}
    else{const x2=ez(cl(u/.8));cam([0,1.7,4.0,0,1.4,-1],[-.75,1.45,4.3,-.75,1.15,-1],x2,t,.01,hit(t,T.kdrop+.42));CAPY=84;}break;}
  case 'in 2005':{jarAt(0,-.5,.62);JAR.position.y=.15;JAR.updateMatrixWorld(true);JAR.ball(WI,0);JAR.jaw(WI,.12);put(sci1,-5,0,-1.6,0);A(sci1,-3.3,.9,.9,'happy','walk',u,{});sci1.g.position.x=lerp(-2.3,-1.6,x);A(sci2,1.4,.9,-.6,'happy','think',u);
    cam([0,2.0,9.6,0,1.5,-.5],[0,1.9,8.4,0,1.45,-.5],x,t,.02);CAPY=80;break;}
  case 'scientists':{jarAt(0,-.5,.62);JAR.position.y=.15;JAR.updateMatrixWorld(true);JAR.ball(WI,0);JAR.jaw(WI,.12);A(sci1,-1.8,-.3,.6,'happy','point',u);A(sci2,1.8,-.3,-.6,'joy','clap',u);
    cam([0,1.7,9.6,0,1.3,-.5],[0,1.65,9.0,0,1.3,-.5],x,t,.02);CAPY=80;break;}
  case 'they say':{jarAt(0,-.5,.62);JAR.position.y=.15;JAR.updateMatrixWorld(true);const dT=T.works-.5;JAR.jaw(WI,.12+.5*EZ((t-dT+.15)/.15));const f=fall(t,dT,.4);JAR.ball(WI,f);const d=t-dT-.4;JAR.toad(WI,d>=0?Math.exp(-d*6)*Math.cos(d*26):0);
    A(sci1,-1.75,.3,.3,d>0?'joy':'happy',d>0?'clap':'idle',d>0?d:u);cam([-1.1,1.3,5.9,-1.1,1.0,-.5],[-1.1,1.25,5.4,-1.1,.98,-.5],x,t,.01,hit(t,dT+.4));CAPY=84;break;}
  case 'almost':{jarAt();JAR.ball(WI,1);nightEl.style.opacity=.18;A(hero,-3.9,1.6,.7,'happy','idle',u);throne('happy',{});cam([-1.4,1.5,6.4,-1.5,1.6,0],[-1.2,3.3,10.6,-1.3,1.5,0],ez(x),t,.02);CAPY=84;break;}
  case 'a bronze jar':{jarAt();JAR.ball(WI,1);A(hero,-3.0,2.6,.5,'joy','cheer',u);A(off1,.0,2.6,-.5,'wow','shock',u-.15);look(off1,-1.6,0,.9);sparkle(t,-1.6,2.6,1.2,1.6);
    cam([-1.5,1.9,11.6,-1.5,1.65,0],[-1.5,1.9,11.1,-1.5,1.65,0],x,t,.02);CAPY=84;break;}
  case 'that no':hookShot(t,u);break;
  }
  camera.fov=FV;camera.updateProjectionMatrix();if(SETS[PLACE])SET.update(t);if(PLACE==='map'||!SETS[PLACE])scene.fog=null;
  const fr=x2=>x2-Math.floor(x2);dust.visible=PLACE!=='map';dust.children.forEach((d,j)=>{d.position.set(camera.position.x-2.6+5.2*fr(d.u[0]+t*.012*(j%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),camera.position.z-6+4*d.u[2]);});
  fx(t,a,i);caption(t);labels(t);
}
const bgc=document.getElementById('bg').getContext('2d'),DEPTH=new THREE.MeshBasicMaterial({colorWrite:false});let BLUR=.8,CAPY=62,NIGHT=0;
let bgMeshes=null;const sharpRoots=[],olMap=new Map();const bothMats=new Set(),both=(...a)=>a.flat().forEach(o=>{sharpRoots.push(o);o.traverse(x=>{x.layers.enable(1);if(x.material){if(x.material.side===THREE.BackSide){if(!olMap.has(x.material))olMap.set(x.material,x.material.clone());x.material=olMap.get(x.material);}bothMats.add(x.material);}});}),only=(...a)=>a.flat().forEach(o=>o.traverse(x=>x.layers.set(1)));
renderer.shadowMap.autoUpdate=false;rA.shadowMap.autoUpdate=false;
function draw(){const bgS=scene.background;camera.layers.set(0);
  if(TWO){bothMats.forEach(m=>{m.colorWrite=false;m.depthWrite=false;});rA.shadowMap.needsUpdate=true;rA.render(scene,camera);bothMats.forEach(m=>{m.colorWrite=true;m.depthWrite=true;});bgc.imageSmoothingQuality='high';bgc.filter=BLUR>0?`blur(${BLUR*.6}px)`:'none';bgc.drawImage(rA.domElement,0,0,W,H);}
  else{renderer.shadowMap.needsUpdate=true;renderer.autoClear=true;renderer.setClearColor(0x000000,1);renderer.render(scene,camera);bgc.filter='none';bgc.drawImage(renderer.domElement,0,0);if(BLUR>0){bgc.filter=`blur(${BLUR}px)`;bgc.drawImage(renderer.domElement,0,0);}}
  scene.background=null;renderer.setClearColor(0x000000,0);renderer.clear();renderer.autoClear=false;
  const hid=[];scene.traverse(o=>{if((o.isMesh||o.isSprite)&&o.visible&&(o.material.transparent||o.material.side===THREE.BackSide)){hid.push(o);o.visible=false;}});
  {camera.updateMatrixWorld();const cp=camera.position,cd=camera.getWorldDirection(new THREE.Vector3());let far=0;const v=new THREE.Vector3();
   sharpRoots.forEach(o=>{if(!o.visible)return;let p=o.parent,ok=true;while(p){if(!p.visible){ok=false;break;}p=p.parent;}if(!ok)return;o.getWorldPosition(v);far=Math.max(far,v.sub(cp).dot(cd)+2.2);});
   if(!bgMeshes){bgMeshes=[];scene.updateMatrixWorld(true);scene.traverse(o=>{if(o.isMesh&&!o.layers.isEnabled(1)){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const c=o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld),sc=o.matrixWorld.getMaxScaleOnAxis();bgMeshes.push([o,c,o.geometry.boundingSphere.radius*sc]);}});}
   for(const[o,c,r]of bgMeshes){if(o.visible&&v.copy(c).sub(cp).dot(cd)-r>far){hid.push(o);o.visible=false;}}}
  scene.overrideMaterial=DEPTH;renderer.render(scene,camera);scene.overrideMaterial=null;hid.forEach(o=>o.visible=true);
  camera.layers.set(1);renderer.render(scene,camera);renderer.autoClear=true;scene.background=bgS;camera.layers.set(0);}
both(jpeople.map(p=>p.g),JAR,CUT,HORSE.g,HAM,SCROLL,TBL,SW,rainM,mtn);
only(dust,sparks,WAV,ARW);
window.renderAt=t=>{update(t);draw();};
window.CUES=[...L.map(o=>[+o.a.toFixed(2),'pop']),...Object.values(S).map(v=>[+v.toFixed(2),'whoosh']),...XC.map(([v,n])=>[+v.toFixed(2),n])];
window.S=S;window.T=T;window.SH=SH;window.ready=true;
