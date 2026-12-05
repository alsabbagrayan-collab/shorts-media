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
  B.body.rotation.set(d.lean,d.tw,0);B.body.position.y=.78+d.y;B.head.rotation.set(d.hx,d.hy,d.hz);}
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

// =================== characters (same outfit in every shot) ===================
const hero=man({shirt:GRN,belt:0x6b4226,glasses:1,tie:GOLD,hair:0x3a2414,pants:0x2b3346,shoes:0x6b3a1e});
const clerk=man({shirt:RED,belt:0x3a2414,hat:'straw',hatC:0xe8d9a0,must:1,pants:0x3d4a66});
const f1=man({shirt:0x1e88e5,hair:0x1a1a1a,pants:0x4a4a52}),f2=man({shirt:0x8e44ad,hat:'bun',hatC:0x5a3a1a,pants:0x3d4a66}),
      f3=man({shirt:0xf39c12,hat:'cap',hatC:0x1e63c9,pants:0x2b3346}),f4=man({shirt:0x16a085,hair:0xb5651d,pants:0x4a3a2a});
const agA=man({shirt:0x2a2f38,pants:0x2a2f38,glasses:1,tie:0x111111,hair:0x111111,shoes:0x111111}),agB=man({shirt:0x2a2f38,pants:0x2a2f38,tie:0x111111,hat:'cap',hatC:0x111111,shoes:0x111111});
const people=[hero,clerk,f1,f2,f3,f4,agA,agB];
// held props
const hTk=ticket(hero.B.hR,1.1,[0,-.12,.1]),hFan=G(hero.B.hL);for(let i=0;i<8;i++){const t2=ticket(hFan,1,[0,-.12,.08]);t2.rotation.z=(i-3.5)*.16;t2.position.x=(i-3.5)*.02;t2.position.z=.08+i*.004;}
const hBun=bundle(hero.B.hR,[0,-.18,.12],1.2);const hCase=suitcase(hero.B.hL);const hWin=ticket(hero.B.hR,1.2,[0,-.14,.1]);const winGlow=glow(hWin,0xfff0a0,1.4,[0,0,.05],false);
const f1Tk=ticket(f1.B.hR,1,[0,-.12,.1]),f2Tk=ticket(f2.B.hL,1,[0,-.12,.1]);const f3Crate=KIT.prop.crate(f3.B.hR,{s:.45}),f4Crate=KIT.prop.crate(f4.B.hL,{s:.45});
const mag=magnifier(agA.B.hR);const rule=sign(clerk.B.hR,['NEW','RULES']);rule.rotation.z=PI;rule.position.set(0,.25,.06);
const heldAll=[hTk,hFan,hBun,hCase,hWin,f1Tk,f2Tk,f3Crate,f4Crate,mag,rule];
// story props
const BIG=pile(scene,7),MID=pile(scene,4),KI=kiosk(scene),BD=board(scene),COIN=coins(scene,120),BALL=balls(scene,[0,0,0]),PR=printer(scene,[0,0,0]);
const DESKS=[];for(let i=0;i<6;i++)DESKS.push(desk(scene,[0,0,0]));
const WH=G(scene);box(WH,18,5,.3,M(0xb9884c,{map:KIT.tex.plank}),[0,2.5,-4.2]);for(let i=0;i<7;i++)box(WH,.3,5,.3,M(0x7a4a22),[-8+i*2.67,2.5,-4]);
for(let i=0;i<10;i++){const c=KIT.prop.crate(WH,{s:.55+rnd()*.2});c.position.set(-7+i*1.55+(rnd()-.5)*.4,0,-3.4+(rnd()-.5)*.4);c.rotation.y=rnd()*.6;}
for(let i=0;i<5;i++){const c=KIT.prop.crate(WH,{s:.5});c.position.set(-6.2+i*3.1,.6,-3.5);}
const sparks=G(scene);for(let i=0;i<10;i++){const s=glow(sparks,0xfff2a8,.25,[0,0,0]);s.u=[rnd(),rnd()];}
const crates2=[];for(let i=0;i<3;i++){const c=KIT.prop.crate(scene,{s:.5});crates2.push(c);}
const props=[BIG,MID,KI,BD,COIN,BALL,PR,...DESKS,WH,sparks,bills,...crates2];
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
  mk(new THREE.PlaneGeometry(w,h),[0,h/2,-4],0);mk(new THREE.PlaneGeometry(d,h),[-w/2,h/2,-4+d/2],PI/2);mk(new THREE.PlaneGeometry(d,h),[w/2,h/2,-4+d/2],-PI/2);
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
  g.chalk=f=>{const n=Math.floor(f*60);if(n===lastN)return;lastN=n;cx.fillStyle='#24443a';cx.fillRect(0,0,1024,448);speck(cx,1024,448,300,['rgba(255,255,255,.06)'],4,30,.3,.6);cx.fillStyle='#f4f4ee';cx.font='bold 50px Mont';cx.textAlign='left';
    let left=n;lines.forEach((L,i)=>{const k2=Math.min(L.length,Math.max(0,left));left-=L.length;cx.fillText(L.slice(0,k2),250,70+i*66);});ct.needsUpdate=true;};g.chalk(0);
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
  box(g,2.8,1.6,.12,TBM(0x1c1c1c),[-.9,2.85,-3.9]);g.tv=screen(g,2.6,1.4,[-.9,2.85,-3.83]);box(g,2.4,.5,.5,TBM(0x6b4226),[-.9,.25,-3.6]);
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
const MK=.25,mx=l=>l*MK,mz=b=>-b*MK;
PL.map=G(scene);PL.map.visible=false;{const g=PL.map;
  const oT=ctex(512,512,(x,w,h)=>{x.fillStyle='#4aa3d8';x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=3;for(let i=0;i<24;i++){const y=rnd()*h,x0=rnd()*w;x.beginPath();x.moveTo(x0,y);x.quadraticCurveTo(x0+20,y-8,x0+40,y);x.stroke();}});
  const oc=add(g,new THREE.PlaneGeometry(420,260),LM(0xffffff,oT,[40,25]),[0,-.02,0]);oc.rotation.x=-PI/2;oc.castShadow=false;
  const grid=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.08});for(let l=-180;l<=180;l+=15){const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(mx(l),.0,mz(-85)),new THREE.Vector3(mx(l),.0,mz(85))]);g.add(new THREE.Line(geo,grid));}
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


// =================== UI ===================
const ui=document.getElementById('ui'),fade=document.getElementById('fade');
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:62%;font-size:108px;';ui.appendChild(capEl);
const KEYW=new Set(['seven','million.','crazy.','plan.','ten','math','first','bigger.','smaller','growing.','three','money.','australia','twelve','sixteen','thirty','1992,','twenty-seven','million','combinations.','investors.','pile.','fbi','cia','guilty.','rules,','again.','every']);
function caption(t){let cur=null;for(let i=0;i<words.length;i++){const w=words[i],n=words[i+1],end=n&&n.s-w.e<.3?n.s:w.e+.22;if(t>=w.s-.02&&t<end){cur=w;break;}}
  if(!cur){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=cur.w;capEl.style.color=KEYW.has(cur.w.toLowerCase())?'#ffd91a':'#fff';
  capEl.style.top=CAPY+'%';const s=.86+.14*pop(t,cur.s-.02,.1);capEl.style.transform=`translate(-50%,-50%) scale(${s})`;}
const L=[];function label(txt,x,y,size,a,b,col='#222',rot=-3){const e=document.createElement('div');e.className='lb';e.textContent=txt;const c=col==='red'?'#d62828':col==='green'?'#178a48':'#1c1c1c';e.style.cssText+=`left:${x}%;top:${y}%;font-size:${Math.round(size*.6)}px;color:${c};`;
  if(col==='badge'||col==='gbadge')e.style.cssText+=`background:${col==='badge'?'#e53935':'#1faa59'};color:#fff;border-top:none;border:8px solid #141414;border-radius:26px;padding:14px 34px 18px;`;
  if(col==='ha')e.style.cssText+='background:none;border:none;box-shadow:none;color:#ffd91a;-webkit-text-stroke:14px #141414;paint-order:stroke fill;font-family:Anton;letter-spacing:2px;padding:30px;';
  ui.appendChild(e);const o={e,a,b,rot:rot||-3};L.push(o);return o;}
function labels(t){for(const o of L){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(${o.rot+(o.wob?4*Math.sin(t*9+o.a):0)}deg)`;}}

// =================== timeline (all from word timings) ===================
const FIN=words[words.length-1].e+.9,FOV=44;
function cam(a,b=a,x=0,t=0,dr=.04,sh=0){const c=a.map((v,i)=>lerp(v,b[i],x));camera.position.set(c[0]+Math.sin(t*.7)*dr+sh*Math.sin(t*71),c[1]+Math.cos(t*.55)*dr*.7+sh*Math.cos(t*83),c[2]);camera.lookAt(c[3]+sh*.6*Math.sin(t*67),c[4],c[5]);}
const hit=(t,a,d=.35)=>t<a?0:.07*Math.exp(-(t-a)/d*4);
const idle=(t,p=0)=>.012*Math.sin(t*3+p);
const S={},T={};const P=s=>ph(s)-.06;
const SH=[['he tried'],['not one'],['not a hundred'],['all seven'],['it sounded'],['but he'],['he had'],['he grew'],['earning ten'],['everyone else'],['he did the'],['with four'],['he bought'],['and they hit'],['then he spotted'],['you see'],['the cost of every'],['but when nobody'],['it keeps'],['once'],['buying them'],['so he moved'],['did exactly'],['he won'],['then again'],['twelve'],['in a warehouse'],['sixteen'],['printed'],['then in'],['jackpot hit'],['seven million combinations'],['over two'],['couriers'],['rushing boxes'],['the numbers'],['the winning'],['the fbi'],['nobody found'],['so lotteries'],['so nobody could']].map(([p],i)=>[i===0?0:P(p),p]);
SH.forEach(([s,p],i)=>{if(i)S['s'+i]=s;});const SEnd=i=>i+1<SH.length?SH[i+1][0]:FIN;
T.guar=ph('guaranteed');T.first=ph('first prize');T.three=ph('three times');T.won=ph('he won');T.again=ph('then again');T.twelve=ph('twelve');T.k1992=ph('1992');T.va=ph('virginia');T.win=ph('winning');T.pile=ph('his pile');T.cia=ph('the cia');T.guilty=ph('guilty');T.rules=ph('rules');T.every=ph('every ticket again');T.wins=ph('nobody wins');T.combo=ph('seven million combinations');T.money=ph('makes money');
const sv=i=>SH[i][0];
// ---------- cards (number cards match the sources exactly)
const cnt7=label('0',50,15,150,sv(3)+.1,sv(4),'badge',-4);
label('✗ 1',72,26,110,sv(1)+.05,sv(2),'badge',6);label('✗ 100',70,22,110,sv(2)+.05,sv(3),'badge',5);
label('HA!',30,22,140,sv(4)+.15,sv(5),'ha',-10);label('HA HA!',68,16,120,sv(4)+.5,sv(5),'ha',8);
label('ROMANIA',50,14,130,sv(7)+.1,sv(8));label('$10 / MONTH',50,16,130,ph('ten dollars'),sv(9),'badge',-4);
label('6 NUMBERS',50,14,120,ph('six numbers'),sv(10));

label('+4 FRIENDS',50,14,120,sv(11)+.05,sv(12),'gbadge',-4);label('PRIZE GUARANTEED',50,15,105,T.guar,sv(13),'green',-3);
label('1ST PRIZE!',50,15,140,T.first,sv(14),'gbadge',-5);
label('JACKPOT',30,28,105,sv(15)+.3,sv(17),'green',-4);label('EVERY TICKET',72,24,105,sv(16)+.05,sv(17),'red',4);
label('NO WINNER',50,15,130,T.wins,sv(18),'badge',-4);label('3x',50,15,190,T.three,sv(20),'badge',-6);
label('AUSTRALIA',50,14,130,sv(21)+.15,sv(22));const winC=label('WIN #1',50,15,140,T.won,sv(26),'gbadge',-5);
label('16 WORKERS',32,14,105,ph('sixteen'),sv(28),'badge',-5);label('30 COMPUTERS',62,21,120,ph('thirty computers'),sv(28),'badge',4);
label('3 MONTHS',50,15,130,ph('three months'),sv(29),'red');
label('VIRGINIA',50,13,130,T.va-.1,sv(30));label('1992',50,21,120,T.k1992-.05,sv(30),'badge',4);
const cnt7b=label('7,000,000',50,15,140,T.combo,sv(32),'badge',-4);label('2,000+ INVESTORS',50,15,110,sv(32)+.1,sv(33),'gbadge',-3);
label('WINNER!',50,15,150,T.pile,sv(37),'gbadge',-5);label('FBI',28,16,140,sv(37)+.1,sv(39),'badge',-6);label('CIA',72,16,140,T.cia,sv(39),'badge',6);
label('NEW RULES',50,16,140,T.rules-.12,sv(40),'red',-4);label('NOT ALLOWED',50,15,130,T.every-.1,FIN,'badge',-5);label('NOT GUILTY',50,15,140,T.guilty,sv(39),'gbadge',-4);
// ---------- sound cues on the result moments
const XC=[[T.first,'ding'],[T.won,'ding'],[T.again,'ding'],[T.twelve,'sparkle'],[T.pile,'ding'],[T.guilty,'ding'],[ph('all seven'),'thud'],[T.rules,'thud'],[sv(36)+.9,'thud']];

// ---------- helpers for staging
const walkP=(t,sp=9,a=.5)=>{const w=Math.sin(t*sp);return{lL:[a*w,.45*Math.max(0,-w)],lR:[-a*w,.45*Math.max(0,w)],aL:[.15,-.5*w,.2],aR:[.15,.5*w,.2],y:.03*Math.abs(Math.cos(t*sp))};};
const jumpY=(t,sp=7)=>.22*Math.abs(Math.sin(t*sp));
function on(m,x,z,ry,e,p={}){put(m,x,0,z,ry);expr(m,e);pose(m,p);}
let FV=FOV;const hide=()=>{props.forEach(o=>o.visible=false);heldAll.forEach(o=>o.visible=false);};
const show=(...a)=>a.forEach(o=>o.visible=true);
function sparkle(t,cx,cy,cz,r=.8){sparks.visible=true;sparks.children.forEach((s,i)=>{const q=s.u,a=q[0]*6.28+t*.8;s.position.set(cx+Math.cos(a)*r*(.5+q[1]),cy+Math.sin(a*1.3)*r*.6,cz+.2);s.scale.setScalar(.12+.2*Math.abs(Math.sin(t*6+i)));});}
const I=s=>SH.findIndex(x=>x[1]===s);

function update(t){
  people.forEach(p=>{p.g.visible=false;p.g.scale.setScalar(1);});hide();rainM.visible=false;mtn.visible=false;SCL.visible=false;VAN.visible=false;KI2.visible=false;
  env('day');FV=FOV;BLUR=.8;CAPY=62;
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=SEnd(i),u=t-a,x=k(t,a,b),key=SH[i][1];
  const PLACE={'he tried':'ro','not one':'ro','not a hundred':'ro','all seven':'ro','it sounded':'shop','but he':'shop','he had':'shop','he grew':'map','earning ten':'ro','everyone else':'shop','he did the':'cls',
   'with four':'kit','he bought':'kit','and they hit':'kit','then he spotted':'liv','you see':'ro','the cost of every':'ro','but when nobody':'std','it keeps':'liv','once':'ro','buying them':'bank','so he moved':'map','did exactly':'au',
   'he won':'bank','then again':'bank','twelve':'bank','in a warehouse':'wh','sixteen':'wh','printed':'wh','then in':'map','jackpot hit':'va','seven million combinations':'va','over two':'off','couriers':'va','rushing boxes':'va',
   'the numbers':'std','the winning':'wh','the fbi':'int','nobody found':'int','so lotteries':'shop','so nobody could':'va'}[key];
  useSet(PLACE);const ID=idle(t);
  switch(key){
  case 'he tried':{show(hTk);on(hero,0,.6,0,t<1.2?'wow':'focus',{aR:[.5,1.9,.6],y:ID});mountain(.15+.45*k(t,.3,2.7),0,-5.5,.8);rain(t,.9,{cz:-1.5,rate:.6});
    cam([0,1.72,2.7,0,1.66,.6],[0,2.6,8.6,0,1.8,-1.5],ez(k(t,.5,2.7)),t,.02);FV=lerp(54,44,k(t,.5,2.7));CAPY=74;break;}
  case 'not one':{show(hTk);on(hero,.1,.6,-.15,'focus',{aR:[.35,2.2,.3+.15*Math.sin(t*14)],hy:.25*Math.sin(t*12),y:ID});cam([.55,1.85,2.5,.25,1.8,.6],[.45,1.85,2.25,.25,1.8,.6],x,t,.01,hit(t,a+.05));FV=52;CAPY=76;break;}
  case 'not a hundred':{show(hFan);on(hero,-.1,.6,.2,'focus',{aL:[.4,1.5,.5],aR:[.4,1.2,.9],hz:.15*Math.sin(t*10),y:ID});rain(t,a+.2,{cz:-1,rate:.25,w:5});cam([-.9,1.55,3.6,0,1.5,.6],[-.7,1.6,3.3,0,1.5,.6],x,t);CAPY=78;break;}
  case 'all seven':{ // crane up: a mountain of tickets and a storm of them falling
    mountain(lerp(.6,1,ez(x)),0,-5.2,1.15);rain(t,a-.4,{cz:-1,w:14,dpt:12,top:12,rate:1.6});on(hero,0,1.6,0,'wow',{aL:[2.3,0,.2],aR:[2.3,0,.2],y:jumpY(t,6)*.4});
    cam([0,.7,5.4,0,1.4,-1],[0,7.5,14,0,2.6,-4],ez(x),t,.02,hit(t,a+.05));cnt7.e.textContent=Math.round(7e6*ez(k(t,a+.1,b-.4))).toLocaleString('en-US');CAPY=66;break;}
  case 'it sounded':{on(clerk,0,-2.25,0,'laugh',{aR:[.4,.5,1.7],aL:[.9,1.4,.1],lean:.06*Math.sin(t*12),y:.04*Math.abs(Math.sin(t*11))});on(f2,-1.6,-.6,.5,'laugh',{aL:[.4,.5,1.7],aR:[.6,.8,.3],y:.04*Math.abs(Math.sin(t*10+1))});
    cam([0,1.75,3.6,-.2,1.6,-1.8],[0,1.8,3.0,-.2,1.65,-1.8],x,t,.02,hit(t,a+.15));CAPY=80;break;}
  case 'but he':{on(hero,0,-.6,-.3,'focus',{aR:[.3,2.4,.5,.6*Math.sin(t*9)],aL:[.14,0],hy:.2*Math.sin(t*8),y:ID});on(clerk,1.75,-2.25,-.4,'laugh',{aR:[.4,.5,1.7],y:ID});cam([-.9,1.78,1.9,-.1,1.7,-.6],[-.75,1.78,1.6,-.1,1.7,-.6],x,t);FV=50;CAPY=78;break;}
  case 'he had':{on(hero,0,-.6,-.2,'joy',{aR:[1.0,1.5,2.0],aL:[.14,0],hz:-.12,y:ID});sparkle(t,.35,2.05,-.6,.45);cam([.4,1.75,2.0,0,1.75,-.6],[.35,1.78,1.4,0,1.75,-.6],pop(t,a,.35),t);FV=52;CAPY=80;break;}
  case 'he grew':{BLUR=0;mapShot(t,a,b,{hi:'ro',h0:46,c0:[20,30]});break;}
  case 'earning ten':{on(hero,0,.6,.15,'sad',{aL:[.9,.5,.3],aR:[.9,.5,.3],hx:.12,lean:.05,y:ID});flyBills(t,ph('ten dollars'),0,2.8,.6,.25);cam([.6,1.55,4.1,0,1.4,.6],[.45,1.6,3.6,0,1.45,.6],x,t);CAPY=82;break;}
  case 'everyone else':{show(f1Tk,f2Tk);const hope=t>ph('hoped')-.1;on(f1,-.75,.3,.3,hope?'wow':'happy',{aR:[.3,hope?2.4:1.2,.3],aL:[.3,hope?2.2:.6,.4],hx:hope?-.25:0,y:ID});on(f2,.8,.1,-.3,hope?'wow':'happy',{aL:[.3,hope?2.4:1.2,.3],aR:[.3,hope?2.2:.6,.4],hx:hope?-.25:0,y:idle(t,2)});
    on(clerk,.2,-2.25,0,'happy',{y:ID});cam([0,1.55,5.4,0,1.45,-.6],[0,1.6,4.6,0,1.5,-.6],x,t);CAPY=80;break;}
  case 'he did the':{PL.cls.chalk(k(t,a,b-.2));on(hero,1.25,-2.5,-.55,'focus',{aR:[.5,2.0,.4+.25*Math.sin(t*14)],aL:[.14,0],hy:-.5,y:ID});cam([.2,2.0,5.2,.25,1.95,-3.4],[.35,2.0,4.6,.3,1.95,-3.4],x,t);FV=46;CAPY=86;break;}
  case 'with four':{on(hero,0,.4,0,'joy',{aR:[2.3,0,.4+.3*Math.sin(t*9)],y:ID});const fr=[[f1,-1.5,-1.2],[f2,1.5,-1.2],[f3,-.65,-2.5],[f4,.65,-2.5]];fr.forEach(([m,px,pz],j)=>on(m,px,pz,-px*.12,'happy',{aR:[2.2,0,.3+.3*Math.sin(t*8+j)],y:.05*Math.abs(Math.sin(t*7+j))}));
    cam([0,2.0,5.2,0,1.4,-1.2],[0,2.0,4.8,0,1.4,-1.2],x,t,.02);CAPY=84;break;}
  case 'he bought':{show(hFan);const g=t>T.guar;on(hero,0,.1,.15,g?'joy':'focus',{aL:[.35,1.45,.5],aR:[.3,g?2.4:.6,.3],y:ID});cam([.7,1.6,3.4,0,1.45,.1],[.35,1.68,2.5,0,1.5,.1],x,t,.02,hit(t,T.guar));CAPY=80;break;}
  case 'and they hit':{const ex=t>T.first;on(hero,0,.3,0,ex?'joy':'wow',{aL:[2.3,0,.2],aR:[2.3,0,.2],y:ex?jumpY(t):0});[[f1,-1.4,-.4],[f2,1.4,-.4],[f3,-.65,-2.5],[f4,.65,-2.5]].forEach(([m,px,pz],j)=>on(m,px,pz,-px*.15,ex?'joy':'wow',{aR:[2.3,0,.2],aL:[2.2,0,.3],y:ex?jumpY(t+.3*j+.3):0}));
    flyBills(t,T.first,0,1.6,-.3);cam([0,1.8,5.6,0,1.4,-.8],[0,1.8,5.1,0,1.45,-.8],x,t,.02,hit(t,T.first));CAPY=84;break;}
  case 'then he spotted':{PL.liv.tv.set(money(lerp(1e5,9e5,x)));on(hero,.45,-.9,-.5,t<a+.5?'happy':'wow',{hx:-.1,hy:-.45,aL:[.4,1.6,.2],y:ID});
    cam([.5,1.8,4.8,-.1,2.2,-2.6],[.3,1.9,3.8,-.2,2.3,-2.6],pop(t,a+.45,.4),t);FV=lerp(44,50,k(t,a+.5,a+1));CAPY=86;break;}
  case 'you see':{SCL.visible=true;SCL.position.set(0,0,-1.6);SCL.scale.setScalar(.85);SCL.set(-.22);SCL.coin.show(.25);on(hero,-1.3,.9,.4,'focus',{aR:[.3,1.7,.1],y:ID});
    cam([-.3,2.1,8.6,0,1.5,-1.6],[-.2,2.1,8.0,0,1.5,-1.6],x,t);CAPY=84;break;}
  case 'the cost of every':{SCL.visible=true;SCL.position.set(0,0,-1.6);SCL.scale.setScalar(.85);SCL.set(-.22);SCL.coin.show(.25);on(hero,-1.3,.9,.2,'focus',{aR:[.3,1.9,.1],y:ID});cam([.4,1.9,6.2,.9,1.4,-1.6],[.7,1.9,5.6,1.1,1.4,-1.6],x,t);CAPY=84;break;}
  case 'but when nobody':{show(BALL,f1Tk);BALL.position.set(.9,.25,-1.4);BALL.upd(t,1);on(f1,-.35,.4,.3,'sad',{aR:[.3,1.1,.6],aL:[.14,0],hx:.15,lean:.05,y:ID});cam([-.2,1.6,4.6,.1,1.5,-.6],[-.1,1.6,4.2,.1,1.5,-.6],x,t);CAPY=82;break;}
  case 'it keeps':{const f=ez(x);PL.liv.tv.set(money(lerp(9e5,6e6,f)));on(hero,.4,-.9,-.5,'wow',{hx:-.1,hy:-.45,aL:[1.0,.6],aR:[1.0,.6],y:jumpY(t,7)*.3});cam([-.3,2.0,2.4,-.6,2.5,-3.9],[.2,1.9,4.0,-.25,2.2,-3.0],f,t,.02);FV=lerp(52,46,f);CAPY=86;break;}
  case 'once':{SCL.visible=true;SCL.position.set(0,0,-1.6);SCL.scale.setScalar(.85);SCL.coin.show(1);SCL.coin.scale.setScalar(1.25);SCL.set(lerp(.05,.3,ez(k(t,T.three-.2,T.three+.4))));on(hero,1.0,.9,-.3,'wow',{aL:[1.2,.5],aR:[1.2,.5],y:ID});
    cam([0,2.1,8.8,0,1.5,-1.6],[0,2.1,8.2,0,1.5,-1.6],x,t,.02,hit(t,T.three+.3));CAPY=86;break;}
  case 'buying them':{on(hero,0,.4,0,'joy',{aL:[2.3,0,.2],aR:[2.3,0,.2],y:jumpY(t,6)*.6});flyBills(t,T.money,0,1.7,.4,1.6);show(COIN);COIN.position.set(1.8,0,-1.6);COIN.show(.8);
    cam([0,1.55,3.2,0,1.55,.2],[0,1.6,2.8,0,1.6,.2],x,t,.02,hit(t,T.money));FV=56;CAPY=82;break;}
  case 'so he moved':{BLUR=0;mapShot(t,a,b,{hi:'au',arc:['ro','au'],h0:40});break;}
  case 'did exactly':{mountain(lerp(.3,.9,ez(x)),.6,-5.5,.9);rain(t,a-.3,{cz:-2,w:11,rate:1.4});on(hero,-.6,.7,.35,'joy',{aR:[2.3,0,.4],y:jumpY(t,5)*.4});cam([-.4,1.7,5.6,0,1.6,-1.5],[-.2,2.6,7.2,0,1.9,-2],ez(x),t,.02,hit(t,a+.3));CAPY=82;break;}
  case 'he won':{winC.e.textContent='WIN #1';show(COIN);COIN.position.set(1.6,0,-1.2);COIN.show(.35);on(hero,0,.6,.2,'joy',{aL:[2.3,0,.2],aR:[2.3,0,.2],y:jumpY(t)});cam([.6,1.6,3.6,0,1.5,.6],[.5,1.6,3.3,0,1.5,.6],x,t,.02,hit(t,T.won));CAPY=82;break;}
  case 'then again':{winC.e.textContent='WIN #2';show(COIN);COIN.position.set(1.2,0,-.8);COIN.show(.55);on(hero,-.6,.6,-.2,'laugh',{aR:[2.3,0,.3],aL:[.4,.4],y:jumpY(t,8)*.6});cam([-1.1,1.4,4.3,-.2,1.4,.2],[-.9,1.45,4.0,-.2,1.4,.2],x,t,.02,hit(t,T.again));CAPY=82;break;}
  case 'twelve':{winC.e.textContent='WIN #'+Math.min(12,3+Math.round(9*k(t,a,a+.75)));show(COIN);COIN.position.set(0,0,-.9);COIN.scale.setScalar(lerp(1,1.9,ez(x)));COIN.show(lerp(.4,1,ez(x)));flyBills(t,a,0,2.2,-.6,1.4);
    on(hero,0,.7,0,'joy',{aL:[2.3,0,.2],aR:[2.3,0,.2],y:jumpY(t,6)});cam([0,1.4,4.8,0,1.4,0],[0,3.0,7.2,0,1.4,-.5],ez(x),t,.02,hit(t,T.twelve));sparkle(t,0,2.3,.7,.7);CAPY=84;break;}
  case 'in a warehouse':{on(hero,0,.9,0,'happy',{aR:[1.6,.6,.3],y:ID});cam([0,3.2,9.8,0,1.6,-2],[0,2.6,8.4,0,1.5,-2],x,t);CAPY=84;break;}
  case 'sixteen':{WDESK.forEach((d,j)=>d.scr.material.color.setHSL(.55,.8,.6+.15*Math.sin(t*8+j)));const typ=j=>({aL:[.25,1.2,.5+.25*Math.sin(t*22+j)],aR:[.25,1.2,.5+.25*Math.cos(t*22+j)],lean:.08,y:0});
    [[f1,-3.6],[f3,-1.8],[f2,0],[f4,1.8]].forEach(([m,px],j)=>on(m,px,-2.25,0,'focus',typ(j)));cam([-4.2,1.9,3.0,-3,1.2,-1.8],[2.6,1.9,3.0,1.6,1.2,-1.8],ez(x),t,.02);CAPY=84;break;}
  case 'printed':{const P0=PRS[0];P0.fly.forEach((f,j)=>{f.visible=true;const q=((t*1.6+j/8)%1);f.position.set(-.1+q*.15*Math.sin(j*3),1.0+q*1.4,.36+q*1.2);f.rotation.set(-1.2+q*2,q*3*(j%2?1:-1),q*2);});
    on(hero,3.55,0,.6,'joy',{aR:[.6,1.0,.3],y:ID});cam([4.0,1.55,3.4,4.05,1.3,-1.0],[4.1,1.6,3.0,4.1,1.35,-1.0],x,t);CAPY=82;break;}
  case 'then in':{BLUR=0;mapShot(t,a,b,{hi:'va',arc:['au','va'],h0:52});break;}
  case 'jackpot hit':{show(BD);BD.position.set(.4,1.4,-2.6);BD.scale.setScalar(1.35);BD.rotation.y=0;BD.set(money(lerp(2e7,27e6,ez(k(t,a,ph('million dollars'))))));on(hero,-.6,1.1,.3,'wow',{hx:-.4,hy:.12,aL:[1.0,.6],aR:[1.0,.6],y:ID});
    const dz=ez(x);cam([-.6,1.5,8.2-3.4*dz,0,2.9,-1.5],undefined,0,t,.01,hit(t,ph('twenty-seven')));FV=lerp(32,58,dz);CAPY=88;break;}
  case 'seven million combinations':{mountain(1,0,-6,1.35);rain(t,a-.5,{cz:-2,w:16,dpt:12,top:13,rate:1.8});on(hero,-.2,1.4,.1,'wow',{aL:[1.1,.4],aR:[1.1,.4],y:ID});cam([0,4.5,13,0,3,-4],[0,3.4,11,0,2.6,-4],x,t,.02,hit(t,T.combo));CAPY=66;break;}
  case 'over two':{const inv=[[f1,-1.05,-1.3],[f2,.35,-2.9],[f3,1.05,-1.3],[f4,-.45,-2.9]];inv.forEach(([m,px,pz],j)=>on(m,px,pz,-px*.15,'joy',{aR:[2.4,0,.3+.4*Math.sin(t*9+j)],aL:[.3,.3],y:.06*Math.abs(Math.sin(t*7+j))}));show(f1Tk);flyBills(t,a+.2,0,2.4,-1.6,1.2);
    cam([0,1.9,6.0,0,1.5,-1.6],[0,1.9,5.5,0,1.55,-1.6],x,t,.02);CAPY=84;break;}
  case 'couriers':{VAN.visible=true;VAN.position.set(-2.4,0,-2.6);VAN.rotation.y=.25;KI.visible=true;KI.position.set(2.0,0,-3.4);KI2.visible=true;KI2.position.set(4.4,0,-5.5);show(f3Crate,f4Crate);
    on(f3,lerp(-1.4,1.6,k(t,a,b)),-.6,PI/2-.4,'focus',{...walkP(t,13,.7),aR:[.3,1.3,.9]});on(f4,lerp(-2.6,.4,k(t,a+.25,b)),.6,PI/2-.4,'focus',{...walkP(t+.5,13,.7),aL:[.3,1.3,.9]});
    cam([-.4,1.9,7.4,0,1.2,-2],[.2,1.9,7.0,.3,1.2,-2],x,t);CAPY=86;break;}
  case 'rushing boxes':{KI.visible=true;KI.position.set(0,0,-1.6);crates2.forEach((c,j)=>{c.visible=true;c.position.set(-.75+j*.42,1.1,-1.55+(j%2)*.1);c.scale.setScalar(.8);});on(clerk,.55,-2.2,-.2,'wow',{aL:[.4,.8,.4],y:ID});show(f3Crate);
    {const wk=k(t,a,b-.6);on(f3,lerp(-1.6,-1.05,wk),.5,wk<1?PI/2-.5:.5,wk<1?'focus':'happy',{...(wk<1?walkP(t,12,.6):{}),aR:[.3,1.1,.9]});}cam([-.6,1.6,5.0,-.3,1.4,-1.2],[-.5,1.6,4.6,-.3,1.4,-1.2],x,t);CAPY=84;break;}
  case 'the numbers':{show(BALL);BALL.position.set(0,.25,-1.2);BALL.upd(t,1,t-(ph('drawn')));cam([0,1.7,2.4,0,1.55,-1.2],[0,1.65,1.8,0,1.55,-1.2],x,t,.01,hit(t,ph('drawn')+.3));FV=52;CAPY=86;break;}
  case 'the winning':{show(MID);MID.position.set(0,0,-.6);MID.show(1);const up=t>T.pile-.15;if(up)show(hWin);winGlow.material.opacity=up?.6+.3*Math.sin(t*10):0;
    on(hero,0,.4,0,up?'joy':'focus',up?{aR:[.3,2.6,.2],aL:[.6,.2],y:jumpY(t,5)*.4}:{aR:[.3,.9+.4*Math.sin(t*16),.6],aL:[.3,.9+.4*Math.cos(t*16),.6],lean:.25,y:0});if(up){sparkle(t,.2,2.6,.4,.6);flyBills(t,T.pile,0,1.2,-.2,1.3);}
    cam([0,1.5,4.2,0,1.4,-.2],[0,1.6,3.4,0,1.6,-.2],up?pop(t,T.pile-.1,.4):0,t,.02,hit(t,T.pile));CAPY=82;break;}
  case 'the fbi':{show(mag);on(hero,0,-1.95,0,'wow',{aL:[.3,.2],aR:[.3,.2],y:ID});on(agA,-.95,-.6,.7,'focus',{aR:[.4,1.6,.2],lean:.12,y:ID});on(agB,.95,-.6,-.7,'focus',{aL:[.3,.8,1.5],aR:[.3,.8,1.5],hy:.25*Math.sin(t*3),y:ID});
    cam([0,2.0,5.5,0,1.5,-1.2],[0,2.0,5.0,0,1.5,-1.2],x,t);CAPY=86;break;}
  case 'nobody found':{on(hero,0,-1.95,0,'joy',{aL:[.3,.2],aR:[2.2,0,.3],y:ID});on(agA,-.95,-.6,.5,'neutral',{aL:[.9,.8,1.2],aR:[.9,.8,1.2],y:.04*Math.abs(Math.sin(t*4))});on(agB,.95,-.6,-.5,'neutral',{aL:[.9,.8,1.2],aR:[.9,.8,1.2],y:.04*Math.abs(Math.sin(t*4+1))});
    cam([.5,1.8,5.3,0,1.5,-1.2],[.4,1.8,4.9,0,1.5,-1.2],x,t,.02,hit(t,T.guilty));CAPY=86;break;}
  case 'so lotteries':{const sl=pop(t,T.rules-.3,.35);on(clerk,0,-2.25,0,'sad',{aR:[.3,lerp(.2,1.6,sl),.2],aL:[.3,lerp(.2,1.6,sl),.2],y:ID});expr(clerk,'focus');clerk.B.bL.rotation.z=-.4;clerk.B.bR.rotation.z=.4;
    cam([0,1.75,2.6,0,1.55,-2],[0,1.7,2.2,0,1.5,-2],x,t,.02,hit(t,T.rules));CAPY=86;break;}
  case 'so nobody could':{mountain(1,0,-6,1.1);KI.visible=true;KI.position.set(2.3,0,-.9);KI.rotation.y=-.3;on(clerk,2.4,-1.5,-.3,'sad',{aL:[.6,1.2,1.2],aR:[.6,1.2,1.2],y:ID});
    on(hero,-.2,.6,0,'happy',{aR:[.3,.3],y:ID});const e2=k(t,b-1.1,b-.15);cam([.3,3.0,10,.4,2.2,-2],[0,1.72,2.7,0,1.66,.6],ez(e2),t,.02);FV=lerp(44,54,e2);CAPY=lerp(80,74,e2);break;}
  }
  if(key!=='so nobody could')KI.rotation.y=0;if(!['twelve'].includes(key))COIN.scale.setScalar(1);if(key!=='jackpot hit')BD.scale.setScalar(1);BD.position.y=key==='jackpot hit'?1.4:0;
  camera.fov=FV;camera.updateProjectionMatrix();if(SETS[PLACE])SET.update(t);if(PLACE==='map'||!SETS[PLACE])scene.fog=null;
  const fr=x2=>x2-Math.floor(x2);dust.visible=PLACE!=='map';dust.children.forEach((d,j)=>{d.position.set(camera.position.x-2.6+5.2*fr(d.u[0]+t*.012*(j%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),camera.position.z-6+4*d.u[2]);});
  fade.style.opacity=0;caption(t);labels(t);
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
  scene.overrideMaterial=DEPTH;renderer.render(scene,camera);scene.overrideMaterial=null;hid.forEach(o=>o.visible=true);
  camera.layers.set(1);renderer.render(scene,camera);renderer.autoClear=true;scene.background=bgS;camera.layers.set(0);
  // glow: bright parts of the frame bleed soft light (sun, sky, highlights, glowing windows), done at quarter size so it costs almost nothing
  if(GLOW>0&&gl2){gl2.globalCompositeOperation='copy';gl2.filter='brightness(.75) contrast(2.2) saturate(1.4)';gl2.drawImage(document.getElementById('bg'),0,0,GW,GH);gl2.globalCompositeOperation='source-over';gl2.drawImage(renderer.domElement,0,0,GW,GH);
    gl2.globalCompositeOperation='copy';gl2.filter='blur(5px)';gl2.drawImage(glc,0,0);gl2.filter='none';gl2.globalCompositeOperation='source-over';glc.style.opacity=GLOW;}}
both(people.map(p=>p.g),BIG,MID,KI,KI2,BD,COIN,BALL,PR,DESKS,crates2,bills,rainM,mtn,SCL,VAN,PRS,WDESK);
only(dust,sparks);
window.renderAt=t=>{update(t);draw();};
window.CUES=[...L.map(o=>[+o.a.toFixed(2),'pop']),...Object.values(S).map(v=>[+v.toFixed(2),'whoosh']),...XC.map(([v,n])=>[+v.toFixed(2),n])];
window.S=S;window.T=T;window.ready=true;
