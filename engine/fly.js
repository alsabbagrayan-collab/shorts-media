import * as THREE from './node_modules/three/build/three.module.js';
// FLY ENGINE (Dec 6): one continuous outdoor world, a camera that travels instead of cutting,
// glossy materials with real reflections, dense grass, depth of field and motion blur.
// Built from work/fly-head.js + the character code of the old engine + work/fly-body.js (see work/build-fly.sh).
const W=1080,H=1920,PI=Math.PI,QS=new URLSearchParams(location.search),FLAT=false;
const words=await (await fetch(QS.get('words')||'words.json')).json();
await document.fonts.load('100px Anton');await document.fonts.load('900 100px Mont');
const clean=w=>w.toLowerCase().replace(/[^a-z0-9']/g,'');
const ph=(s,nth=0)=>{const q=s.split(' ').map(clean);for(let i=0;i<words.length;i++){if(q.every((x,j)=>words[i+j]&&clean(words[i+j].w)===x)){if(nth--===0)return words[i].s;}}throw new Error('phrase '+s);};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=x=>x*x*(3-2*x),k=(t,a,b)=>ez(cl((t-a)/(b-a))),lerp=(a,b,x)=>a+(b-a)*x;
const pop=(t,a,d=.28)=>{const x=cl((t-a)/d);if(x<=0)return 0;const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
const bump=(t,a,b)=>k(t,a,a+(b-a)*.35)*(1-k(t,b-(b-a)*.35,b));
const SS=+(QS.get('ss')||1);   // render scale (1 = full 1080x1920)
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:false,preserveDrawingBuffer:true,alpha:true});
renderer.setSize(W,H,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=.82;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(44,W/H,.15,900);
const hemi=new THREE.HemisphereLight(0xcfe4ff,0x7a8a4a,.75);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d2,2.6);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
const TOON_ON=true;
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
    if(!o.hat||o.hair){const hc=BM(o.hair||0x4a2f1a);const hh=add(B.head,new THREE.SphereGeometry(.337,48,24,0,2*PI,0,PI*.37),hc,[0,.0,-.022]);hh.castShadow=false;for(const[x,y,r]of[[-.1,.27,.07],[.02,.3,.08],[.13,.26,.065]]){add(B.head,new THREE.SphereGeometry(r,12,10),hc,[x,y,.1]).castShadow=false;}}}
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
// =================== FLY TEST: the earthquake jar, opening 10 seconds, in the new look ===================
let NOW=0;const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const JADE=0x2a9d7c,IRED=0xb5332b,IGOLD=0xf2b61c;
// ---------- sky, sun, haze, reflections
const SUNDIR=V3(-.55,.62,.56).normalize();
const skyT=grad([[0,'#1552c4'],[.3,'#2f7fe6'],[.45,'#7fb8f5'],[.5,'#cfe6fb'],[.56,'#b9d6f0'],[1,'#a9c8e6']],4,1024);
const sky=new THREE.Mesh(new THREE.SphereGeometry(820,32,24),new THREE.MeshBasicMaterial({map:skyT,side:THREE.BackSide,fog:false,toneMapped:false}));scene.add(sky);
scene.fog=new THREE.Fog(0xb4d2f0,80,600);
sun.position.copy(SUNDIR).multiplyScalar(70);sun.target.position.set(0,0,-3);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:5,far:160});sun.shadow.camera.updateProjectionMatrix();
{const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(100,32,24),new THREE.MeshBasicMaterial({map:skyT,side:THREE.BackSide})));
  const sd=new THREE.Mesh(new THREE.SphereGeometry(9,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(30,26,20)}));sd.position.copy(SUNDIR).multiplyScalar(90);es.add(sd);
  const gd=new THREE.Mesh(new THREE.CircleGeometry(100,24),new THREE.MeshBasicMaterial({color:0xb9a67a}));gd.rotation.x=-PI/2;gd.position.y=-2;es.add(gd);
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,.02).texture;scene.environmentIntensity=.9;}
const sunSprite=glow(scene,0xfff1c8,150,SUNDIR.clone().multiplyScalar(700).toArray(),false);sunSprite.material.fog=false;
// ---------- materials: glossy paint, polished metal, stone, wood
const PH=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.35,metalness:0,...o});
const lacquer=(c)=>PH(c,{roughness:.22,clearcoat:1,clearcoatRoughness:.08});
const jarB=ctex(512,256,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);x.strokeStyle='#3a3a3a';x.lineWidth=6;for(const y of[24,232]){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();}
  for(let i=0;i<8;i++){const cx=32+i*64;for(const cy of[78,172]){x.beginPath();for(let a=0;a<9;a+=.2){const r=3+a*2.6;const px=cx+Math.cos(a+i)*r,py=cy+Math.sin(a+i)*r;a?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();}}
  x.lineWidth=4;for(let i=0;i<16;i++)x.strokeRect(6+i*32,112,20,26);},[3,1]);jarB.colorSpace=THREE.NoColorSpace;
const jarC=ctex(256,256,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);speck(x,w,h,90,['rgba(60,150,120,.5)','rgba(70,40,10,.35)'],4,22,.2,.5);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,240,200,.0)');g.addColorStop(1,'rgba(60,120,95,.35)');x.fillStyle=g;x.fillRect(0,0,w,h);},[3,1]);
const bMat=()=>PH(0xd39a3c,{metalness:.9,roughness:.34,bumpMap:jarB,bumpScale:.5,envMapIntensity:1.0,emissive:0x2a1a04}),dMat=()=>PH(0xe6b04a,{metalness:1,roughness:.22,envMapIntensity:1.3}),tMat=()=>PH(0x7fa878,{metalness:.85,roughness:.38}),gMat=()=>PH(0xffd35a,{metalness:1,roughness:.16,envMapIntensity:1.4}),ballM=()=>PH(0xffc93a,{metalness:.85,roughness:.3,emissive:0x7a4a00,envMapIntensity:1.0});
// a proper toad: squat body, wide hinged mouth open to the sky (red inside, pink tongue), eyes on top of the head
function mkToad(P,phi,rt){const g=G(P,[Math.sin(phi)*rt,0,Math.cos(phi)*rt]);g.rotation.y=phi;const tm=tMat(),K=BM(0x141414),b=G(g),R=.19,SX=1.3,SZ=1.25;
  const bd=sph(b,.2,tm,[0,.15,-.16]);bd.scale.set(1.3,.78,1.3);
  const hd=G(b,[0,.2,.1]);hd.rotation.x=-.3;
  const lo=add(hd,new THREE.SphereGeometry(R,28,14,0,PI*2,PI/2,PI/2),tm,[0,0,0],new THREE.SphereGeometry(R+.014,28,14,0,PI*2,PI/2,PI/2));lo.scale.set(SX,.75,SZ);
  const inL=new THREE.Mesh(new THREE.CircleGeometry(R*.93,28),new THREE.MeshBasicMaterial({color:0x9a1f1f}));inL.rotation.x=-PI/2;inL.scale.set(SX,SZ,1);inL.position.y=-.004;hd.add(inL);
  const tg=new THREE.Mesh(new THREE.CircleGeometry(R*.5,20),new THREE.MeshBasicMaterial({color:0xff8f9a}));tg.rotation.x=-PI/2;tg.scale.set(SX*.9,SZ*1.1,1);tg.position.set(0,-.002,.03);hd.add(tg);
  const up=G(hd,[0,0,-R*SZ*.8]);const uj=G(up,[0,0,R*SZ*.8]);
  const top=add(uj,new THREE.SphereGeometry(R,28,14,0,PI*2,0,PI/2),tm,[0,0,0],new THREE.SphereGeometry(R+.014,28,14,0,PI*2,0,PI/2));top.scale.set(SX,.7,SZ);
  const inU=new THREE.Mesh(new THREE.CircleGeometry(R*.93,28),new THREE.MeshBasicMaterial({color:0xb52a2a}));inU.rotation.x=PI/2;inU.scale.set(SX,SZ,1);inU.position.y=.004;uj.add(inU);
  for(const s of[-1,1]){sph(uj,.062,BM(0xffffff),[s*.125,.125,-.03]);sph(uj,.03,K,[s*.132,.14,.022],0);sph(uj,.014,K,[s*.045,.09,.2],0);
    const l1=sph(b,.075,tm,[s*.25,.05,.12]);l1.scale.set(1,.65,1.6);const l2=sph(b,.1,tm,[s*.27,.07,-.26]);l2.scale.set(1,.8,1.5);}
  for(let i=0;i<6;i++)sph(b,.024,M(0x5f8a55),[(rnd()-.5)*.3,.29+rnd()*.015,-.16-rnd()*.14],0);
  up.rotation.x=-.5;return{g,b,mo:G(g),up};}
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
function mkToadOld(P,phi,rt){const g=G(P,[Math.sin(phi)*rt,0,Math.cos(phi)*rt]);g.rotation.y=phi;const tm=tMat(),K=BM(0x141414);const b=G(g);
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
  for(let i=0;i<8;i++){const phi=i*PI/4,p=new THREE.Vector3();g.D[i].an.getWorldPosition(p);g.A0.push(p.clone());const ra=Math.hypot(p.x,p.z),t=mkToad(g,phi,ra-.1);g.Tt.push(t);g.A1.push(new THREE.Vector3(Math.sin(phi)*ra,.36,Math.cos(phi)*ra));
    const b=sph(g,.088,ballM(),[p.x,p.y,p.z]);g.balls.push(b);}
  g.ball=(i,f)=>{const a=g.A0[i],b=g.A1[i];g.balls[i].position.set(lerp(a.x,b.x,f),lerp(a.y,b.y,f),lerp(a.z,b.z,f));g.balls[i].visible=true;};
  g.jaw=(i,o)=>g.D[i].jw.rotation.x=o+.24;g.toad=(i,sq)=>{g.Tt[i].b.scale.set(1+.25*sq,1-.3*sq,1+.25*sq);};g.visible=false;return g;}
const JAR=mkJar(),WI=6,JS=1.25,GY=.04;JAR.visible=true;JAR.position.set(0,GY,0);JAR.scale.setScalar(JS);JAR.updateMatrixWorld(true);
JAR.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
// ---------- terrain: palace plateau, slope, valley of fields, far mountains
const hsh=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s);};
const vn=(x,z)=>{const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);return lerp(lerp(hsh(xi,zi),hsh(xi+1,zi),u),lerp(hsh(xi,zi+1),hsh(xi+1,zi+1),u),v);};
const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.1,z*2.1)*.28+vn(x*4.3,z*4.3)*.17;
const PC=[0,-3],PR=22;
function hgt(x,z){const r=Math.hypot(x-PC[0],z-PC[1]);let h=-15*ez(cl((r-PR)/34));h+=(fbm(x*.03+7,z*.03+3)-.5)*5*cl((r-PR-10)/40)*(1-cl((r-70)/60)*.6);
  const m=cl((r-300)/230);h+=m*m*210*(.3+fbm(x*.011+11,z*.011+5));h+=cl((r-70)/200)*10*fbm(x*.02,z*.02+9);return h;}
const TS=1100,TN=300,tg=new THREE.PlaneGeometry(TS,TS,TN,TN);tg.rotateX(-PI/2);{const p=tg.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color(),c2=new THREE.Color();
  const FC=[0x7fb548,0x9cc24e,0xd9c45a,0x6aa23f,0xb89a5c,0x8fbf52,0xe2cf6a];
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=hgt(x,z),r=Math.hypot(x-PC[0],z-PC[1]);p.setY(i,h);
    c.set(0x6fae3e).lerp(c2.set(0x5a9a36),fbm(x*.08,z*.08));
    if(r>PR+30&&h<-9){const cx=Math.floor((x+.35*z)/26),cz=Math.floor(z/17);c.set(FC[Math.floor(hsh(cx,cz)*FC.length)]);if(((x+.35*z)/26-cx)<.07||(z/17-cz)<.09)c.set(0x5a8f3a);c.lerp(c2.set(0x6aa23f),.25*fbm(x*.2,z*.2));}
    const rv=Math.abs(z-150-28*Math.sin(x*.012)-x*.12);if(rv<9&&r>60){c.set(0x4f93c9);}else if(rv<12&&r>60)c.set(0xcdbb8a);
    const rd=Math.abs(x-4*Math.sin(z*.045));if(rd<1.7&&z>17&&z<150&&!(rv<9))c.set(0xc9b083);
    if(h>8)c.lerp(c2.set(0x6f8296),cl((h-8)/40));if(h>80)c.lerp(c2.set(0xf2f6fa),cl((h-80)/25));
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  tg.setAttribute('color',new THREE.BufferAttribute(col,3));tg.computeVertexNormals();}
const gdT=ctex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,2600,['#dfe8cf','#f4f8ea','#c9d6b4','#b9c9a0'],1.5,5,.3,.7);},[260,260]);
const terrain=new THREE.Mesh(tg,new THREE.MeshLambertMaterial({vertexColors:true,map:gdT}));terrain.receiveShadow=true;scene.add(terrain);
{const rvr=new THREE.Mesh(new THREE.PlaneGeometry(1100,60,60,1),PH(0x3f86c4,{roughness:.08,metalness:.2,transparent:true,opacity:.0}));}
// ---------- courtyard, wall, gate, palace hall
const stoneT=ctex(512,512,(x,w,h)=>{x.fillStyle='#d9cfb9';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=0;q<8;q++){const v=200+Math.floor(rnd()*40);x.fillStyle=`rgb(${v},${v-8},${v-26})`;x.fillRect(q*64+2,r*64+2,60,60);}speck(x,w,h,500,['rgba(90,80,60,.25)','rgba(255,255,255,.2)'],1,4,.3,.6);},[7,7]);
const stone=()=>new THREE.MeshLambertMaterial({color:0xb4aa96,map:stoneT});
const sh=(m)=>{m.castShadow=true;m.receiveShadow=true;return m;};
const mk=(P,geo,mat,p=[0,0,0])=>{const m=sh(new THREE.Mesh(geo,mat));m.position.set(...p);P.add(m);return m;};
const CY=G(scene);mk(CY,new THREE.CylinderGeometry(9.6,9.8,.34,72),stone(),[0,GY-.17,0]);{const t=mk(CY,new THREE.TorusGeometry(9.6,.16,8,72),new THREE.MeshStandardMaterial({color:0x8f8674,roughness:.8}),[0,GY-.02,0]);t.rotation.x=PI/2;}
mk(CY,new THREE.BoxGeometry(3.4,.3,9),stone(),[0,GY-.15,13.8]);mk(CY,new THREE.BoxGeometry(3.4,.3,3.2),stone(),[0,GY-.15,-8.3]);
// stone base under the jar
mk(CY,new THREE.CylinderGeometry(2.7,2.9,.22,48),new THREE.MeshStandardMaterial({color:0xb9ad94,roughness:.7}),[0,GY-.02,0]);
// ring wall with tiled cap
{const n=64,wg=new THREE.BoxGeometry(2.25,1.7,.5),cg=new THREE.BoxGeometry(2.4,.22,.9),wm=new THREE.MeshStandardMaterial({color:0xb5403a,roughness:.8}),cm=PH(0x3d4a52,{roughness:.4,clearcoat:.4});
  const wi=new THREE.InstancedMesh(wg,wm,n),ci=new THREE.InstancedMesh(cg,cm,n),bi=new THREE.InstancedMesh(new THREE.BoxGeometry(2.3,.35,.56),new THREE.MeshStandardMaterial({color:0xe9dfc8,roughness:.8}),n),o=new THREE.Object3D();let c=0;
  for(let i=0;i<n;i++){const a=i/n*PI*2,x=Math.sin(a)*21.5,z=PC[1]+Math.cos(a)*21.5;if(Math.abs(x)<4.3&&z>0)continue;o.position.set(x,.85+hgt(x,z),z);o.rotation.set(0,a,0);o.updateMatrix();wi.setMatrixAt(c,o.matrix);o.position.y+=.96;o.updateMatrix();ci.setMatrixAt(c,o.matrix);o.position.y-=1.63;o.updateMatrix();bi.setMatrixAt(c,o.matrix);c++;}
  for(const m of[wi,ci,bi]){m.count=c;sh(m);scene.add(m);}}
const redL=lacquer(0xb3241c),goldM=()=>PH(0xf2c24a,{metalness:1,roughness:.25}),roofT=ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<16;i++){const g=x.createLinearGradient(i*16,0,i*16+16,0);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(.5,'rgba(255,255,255,.0)');g.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=g;x.fillRect(i*16,0,16,h);}for(let r=0;r<8;r++){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,r*32,w,3);}},[10,3]);
const roofM=()=>PH(0x3f5560,{roughness:.35,clearcoat:.6,map:roofT});
function roof(P,w,d,hh,y,z=0){const g=new THREE.CylinderGeometry(.16,1,1,4,1);g.rotateY(PI/4);const m=mk(P,g,roofM(),[0,y+hh/2,z]);m.scale.set(w/1.414,hh,d/1.414);mk(P,new THREE.BoxGeometry(w+.5,.16,d+.5),PH(0x8a1d18,{roughness:.4}),[0,y-.02,z]);
  mk(P,new THREE.BoxGeometry(w*.2,.28,.36),goldM(),[0,y+hh+.1,z]);for(const sx of[-1,1])for(const sz of[-1,1]){const c=mk(P,new THREE.ConeGeometry(.16,.9,8),goldM(),[sx*(w/2+.1),y+.25,z+sz*(d/2+.1)]);c.rotation.set(sz*.9,0,-sx*.9);}
  for(const sx of[-1,1])mk(P,new THREE.SphereGeometry(.22,12,10),goldM(),[sx*w*.1,y+hh+.3,z]);}
const scrT=ctex(256,256,(x,w,h)=>{x.fillStyle='#f2c24a';x.fillRect(0,0,w,h);x.strokeStyle='rgba(150,80,10,.6)';x.lineWidth=5;for(let r=0;r<4;r++)for(let q=0;q<4;q++){x.beginPath();x.arc(q*64+32,r*64+32,22,0,7);x.stroke();x.strokeRect(q*64+22,r*64+22,20,20);}});
const HALL=G(scene,[0,0,-12.5]);{const g=HALL,FY=1.1;
  mk(g,new THREE.BoxGeometry(17,FY,8.6),stone(),[0,FY/2,0]);for(let i=0;i<4;i++)mk(g,new THREE.BoxGeometry(7.5,FY-(i+1)*.22,.5),stone(),[0,(FY-(i+1)*.22)/2,4.55+i*.5]);
  for(let i=0;i<4;i++)mk(g,new THREE.BoxGeometry(2.4,.03,.52),new THREE.MeshStandardMaterial({color:0xa3231c,roughness:.9}),[0,FY-(i+1)*.22+.02,4.55+i*.5]);mk(g,new THREE.BoxGeometry(2.4,.03,6.2),new THREE.MeshStandardMaterial({color:0xa3231c,roughness:.9}),[0,FY+.02,1.2]);
  for(const z of[3.6,-3.6])for(let i=0;i<6;i++){const x=-7.5+i*3;mk(g,new THREE.CylinderGeometry(.3,.3,4.6,20),redL,[x,FY+2.3,z]);mk(g,new THREE.CylinderGeometry(.4,.44,.3,20),stone(),[x,FY+.15,z]);mk(g,new THREE.CylinderGeometry(.34,.34,.26,20),goldM(),[x,FY+4.3,z]);}
  mk(g,new THREE.BoxGeometry(16.4,4.6,.3),new THREE.MeshStandardMaterial({color:0xe9dcc0,roughness:.9}),[0,FY+2.3,-3.9]);for(const s of[-1,1])mk(g,new THREE.BoxGeometry(.3,4.6,7.6),new THREE.MeshStandardMaterial({color:0xe9dcc0,roughness:.9}),[s*8.2,FY+2.3,-.2]);
  mk(g,new THREE.BoxGeometry(17.4,.6,.6),redL,[0,FY+4.9,3.6]);mk(g,new THREE.BoxGeometry(17.4,.16,.64),goldM(),[0,FY+4.62,3.6]);mk(g,new THREE.BoxGeometry(17.4,.6,8.4),PH(0x7a1a14,{roughness:.6}),[0,FY+4.9,-.3]);
  roof(g,21,12.4,3.1,FY+5.25);
  mk(g,new THREE.BoxGeometry(5.2,3.8,.14),new THREE.MeshStandardMaterial({map:scrT,roughness:.5,metalness:.3}),[0,FY+2.2,-3.66]);
  mk(g,new THREE.BoxGeometry(5,.4,2.6),PH(0x6b2f1c,{roughness:.5}),[0,FY+.2,-2.2]);mk(g,new THREE.BoxGeometry(5.1,.06,2.7),goldM(),[0,FY+.41,-2.2]);
  const navy=()=>PH(0x14204a,{roughness:.65});mk(g,new THREE.BoxGeometry(1.9,.5,1.05),navy(),[0,FY+.65,-2.5]);mk(g,new THREE.BoxGeometry(2.5,3.3,.16),goldM(),[0,FY+2.2,-3.05]);mk(g,new THREE.BoxGeometry(2.2,3.0,.17),navy(),[0,FY+2.2,-3.03]);for(const s of[-1,1]){mk(g,new THREE.BoxGeometry(.18,.6,1.05),goldM(),[s*1.04,FY+1.1,-2.5]);mk(g,new THREE.SphereGeometry(.16,14,10),goldM(),[s*1.15,FY+3.95,-3.05]);}
  g.lan=[];for(let i=0;i<5;i++){const l=G(g,[-6+i*3,FY+3.75,3.75]);mk(l,new THREE.CylinderGeometry(.012,.012,.8,6),new THREE.MeshBasicMaterial({color:0x222222}),[0,.5,0]);const b=mk(l,new THREE.SphereGeometry(.34,20,14),new THREE.MeshStandardMaterial({color:0xe23a2a,emissive:0xc02a12,emissiveIntensity:.9,roughness:.5}),[0,-.1,0]);b.scale.y=1.2;mk(l,new THREE.CylinderGeometry(.16,.16,.09,14),goldM(),[0,.32,0]);mk(l,new THREE.CylinderGeometry(.16,.16,.09,14),goldM(),[0,-.52,0]);g.lan.push(l);}}
const signT=ctex(1024,256,(x,w,h)=>{x.fillStyle='#7a1612';x.fillRect(0,0,w,h);x.strokeStyle='#f2c24a';x.lineWidth=14;x.strokeRect(14,14,w-28,h-28);x.fillStyle='#ffd866';x.font='900 150px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('YEAR 132',w/2,h/2+8);});
const GATE=G(scene,[0,0,18.5]);{const g=GATE;for(const s of[-1,1]){mk(g,new THREE.CylinderGeometry(.34,.34,6,20),redL,[s*3.6,3,0]);mk(g,new THREE.CylinderGeometry(.5,.55,.5,20),stone(),[s*3.6,.25,0]);mk(g,new THREE.CylinderGeometry(.38,.38,.26,20),goldM(),[s*3.6,5.5,0]);}
  mk(g,new THREE.BoxGeometry(9.4,.6,.7),redL,[0,5.9,0]);mk(g,new THREE.BoxGeometry(9.4,.14,.74),goldM(),[0,5.56,0]);roof(g,11,3,1.2,6.25);
  mk(g,new THREE.BoxGeometry(6.6,1.3,.5),lacquer(0x7a1612),[0,4.8,0]);mk(g,new THREE.BoxGeometry(6.7,.1,.56),goldM(),[0,4.12,0]);for(let i=0;i<7;i++)for(const fz of[.27,-.27])mk(g,new THREE.SphereGeometry(.13,12,10),goldM(),[-2.7+i*.9,4.8,fz]);}
// stone lanterns along the path, tall banners with waving flags
for(const[x,z]of[[-2.4,11],[2.4,11],[-2.4,15],[2.4,15],[-6.6,6.9],[6.6,6.9],[-6.6,-6.9],[6.6,-6.9]]){const l=G(scene,[x,hgt(x,z),z]);mk(l,new THREE.CylinderGeometry(.14,.2,.9,10),stone(),[0,.45,0]);mk(l,new THREE.BoxGeometry(.5,.42,.5),stone(),[0,1.1,0]);mk(l,new THREE.BoxGeometry(.3,.26,.52),new THREE.MeshStandardMaterial({color:0xffd27a,emissive:0xffa030,emissiveIntensity:1.2}),[0,1.1,0]);const c=mk(l,new THREE.ConeGeometry(.5,.34,4),PH(0x3f5560,{roughness:.4}),[0,1.48,0]);c.rotation.y=PI/4;}
const flagT=ctex(128,512,(x,w,h)=>{x.fillStyle='#c0261c';x.fillRect(0,0,w,h);x.strokeStyle='#f2c24a';x.lineWidth=12;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#f2c24a';for(let i=0;i<4;i++){x.beginPath();x.arc(w/2,80+i*115,26,0,7);x.fill();x.fillStyle='#c0261c';x.fillRect(w/2-10,70+i*115,20,20);x.fillStyle='#f2c24a';}});
const FLAGS=[];for(const[x,z]of[[-8.2,4.2],[8.2,4.2],[-8.2,-4.6],[8.2,-4.6],[-4.6,17.5],[4.6,17.5]]){const p=G(scene,[x,hgt(x,z),z]);mk(p,new THREE.CylinderGeometry(.07,.09,8,10),PH(0x5a3a22,{roughness:.6}),[0,4,0]);mk(p,new THREE.SphereGeometry(.16,12,10),goldM(),[0,8.05,0]);mk(p,new THREE.BoxGeometry(1.3,.08,.08),PH(0x5a3a22),[.6,7.7,0]);
  const fg=new THREE.PlaneGeometry(1.1,4,5,16);fg.translate(.62,-2,0);const f=mk(p,fg,new THREE.MeshStandardMaterial({map:flagT,side:THREE.DoubleSide,roughness:.8}),[0,7.66,0]);f.base=fg.attributes.position.array.slice();f.ph=x+z;FLAGS.push(f);}
// ---------- dense grass with wind, flowers
const TIME={value:0};
let GBG,GGM;
{const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.04,0,0,.04,0,0,-.028,.24,0,.028,.24,0,0,.5,0]),3));bg.setAttribute('color',new THREE.BufferAttribute(new Float32Array([.12,.3,.07,.12,.3,.07,.3,.58,.14,.3,.58,.14,.62,.86,.3]),3));bg.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0,0,1,0]),3));bg.setIndex([0,1,2,1,3,2,2,3,4]);
  const N=+(QS.get('grass')||150000),gm=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  gm.onBeforeCompile=s=>{s.uniforms.uT=TIME;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float ph=instanceMatrix[3].x*.45+instanceMatrix[3].z*.31;float bend=position.y*position.y*(.5*sin(uT*2.2+ph)+.25*sin(uT*3.7+ph*1.7)+.35);transformed.x+=bend;transformed.z+=bend*.4;');};
  GBG=bg;GGM=gm;  const gi=new THREE.InstancedMesh(bg,gm,N),o=new THREE.Object3D(),c=new THREE.Color();let n=0,tries=0;seed=11;
  while(n<N&&tries<N*6){tries++;const near=n<N*.62,a=rnd()*PI*2,rr=near?Math.sqrt(rnd())*23:23+Math.pow(rnd(),.8)*46,x=PC[0]+Math.sin(a)*rr,z=PC[1]+Math.cos(a)*rr;
    if(Math.hypot(x,z)<9.9)continue;if(Math.abs(x)<1.9&&z>9&&z<24)continue;if(Math.abs(x)<8.9&&z>-17.2&&z<-7.9)continue;if(Math.abs(x)<4&&z<-5&&z>-8.5)continue;const r2=Math.hypot(x-PC[0],z-PC[1]);if(Math.abs(r2-21.5)<.45)continue;
    const s=(near?.75:1.25)*(.6+rnd()*.9);o.position.set(x,hgt(x,z)-.02,z);o.rotation.set((rnd()-.5)*.5,rnd()*PI,(rnd()-.5)*.5);o.scale.set(s*(1+rnd()),s,s);o.updateMatrix();gi.setMatrixAt(n,o.matrix);
    c.setHSL(.24+rnd()*.07,.55+rnd()*.2,.42+rnd()*.16);gi.setColorAt(n,c);n++;}
  gi.count=n;gi.receiveShadow=true;gi.frustumCulled=false;scene.add(gi);
  const fl=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.075,0),new THREE.MeshLambertMaterial(),2600);const FCc=[0xffffff,0xff5a4a,0xffd84a,0xff9ec4,0xb48cff];for(let i=0;i<2600;i++){const a=rnd()*PI*2,rr=10.2+Math.sqrt(rnd())*36,x=Math.sin(a)*rr,z=PC[1]+Math.cos(a)*rr;if(Math.abs(x)<1.9&&z>9&&z<24){o.position.set(0,-50,0);}else o.position.set(x,hgt(x,z)+.3+rnd()*.15,z);o.rotation.set(0,0,0);o.scale.setScalar(.7+rnd()*.8);o.updateMatrix();fl.setMatrixAt(i,o.matrix);fl.setColorAt(i,c.set(FCc[i%5]));}scene.add(fl);}
// ---------- trees, valley villages, clouds
{const o=new THREE.Object3D(),c=new THREE.Color();const NP=150,tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.24,1.6,8),new THREE.MeshStandardMaterial({color:0x6b4a2a,roughness:.9}),NP);const cones=[0,1,2].map(i=>new THREE.InstancedMesh(new THREE.ConeGeometry(1.5-i*.36,2.2,9),new THREE.MeshStandardMaterial({color:[0x2f7a3a,0x38883f,0x449a48][i],roughness:.9,flatShading:true}),NP));seed=5;
  for(let i=0;i<NP;i++){let x,z;for(;;){const a=rnd()*PI*2,rr=i<34?12+rnd()*8.5:24+rnd()*70;x=PC[0]+Math.sin(a)*rr;z=PC[1]+Math.cos(a)*rr;if(Math.abs(x)<5&&z>0)continue;if(Math.abs(x)<10.5&&z<-6&&z>-19)continue;if(Math.hypot(x,z)<11)continue;if(z>8&&x>-34&&x<16)continue;break;}
    const s=.8+rnd()*.9,y=hgt(x,z);o.rotation.set(0,rnd()*6,0);o.scale.setScalar(s);o.position.set(x,y+.8*s,z);o.updateMatrix();tr.setMatrixAt(i,o.matrix);cones.forEach((m,j)=>{o.position.set(x,y+(2.2+j*1.15)*s,z);o.updateMatrix();m.setMatrixAt(i,o.matrix);});}
  [tr,...cones].forEach(m=>{sh(m);scene.add(m);});
  const NB=520,bl=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({roughness:.95,flatShading:true}),NB);for(let i=0;i<NB;i++){const a=rnd()*PI*2,rr=62+rnd()*230,x=Math.sin(a)*rr,z=PC[1]+Math.cos(a)*rr,s=1.6+rnd()*2.2;o.position.set(x,hgt(x,z)+s*.8,z);o.scale.set(s,s*1.15,s);o.rotation.set(0,rnd()*6,0);o.updateMatrix();bl.setMatrixAt(i,o.matrix);bl.setColorAt(i,c.setHSL(.27+rnd()*.06,.5,.3+rnd()*.12));}scene.add(bl);
  const NH=90,hb=new THREE.InstancedMesh(new THREE.BoxGeometry(4,2.4,3),new THREE.MeshStandardMaterial({color:0xefe6d2,roughness:.9}),NH),hr=new THREE.InstancedMesh((()=>{const g=new THREE.CylinderGeometry(.1,1,1,4,1);g.rotateY(PI/4);return g;})(),PH(0x46535c,{roughness:.5}),NH);
  for(let i=0;i<NH;i++){const cl2=i%6,ca=cl2*1.05+.4,cr=75+cl2*17,x=Math.sin(ca)*cr+(rnd()-.5)*26,z=PC[1]+Math.cos(ca)*cr+(rnd()-.5)*26,y=hgt(x,z),ry=rnd()*.6;o.rotation.set(0,ry,0);o.scale.set(1,1,1);o.position.set(x,y+1.2,z);o.updateMatrix();hb.setMatrixAt(i,o.matrix);o.position.y=y+3.2;o.scale.set(3.6,1.7,2.9);o.updateMatrix();hr.setMatrixAt(i,o.matrix);}scene.add(hb,hr);}
const cloudT=ctex(512,256,(x,w,h)=>{for(let i=0;i<26;i++){const cx=70+rnd()*370,cy=120+rnd()*60,r=34+rnd()*46;const g=x.createRadialGradient(cx,cy-r*.3,r*.1,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.6,'rgba(244,248,252,.8)');g.addColorStop(1,'rgba(220,230,244,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}});
const CLOUDS=[];for(let i=0;i<18;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudT,fog:false,transparent:true,depthWrite:false,opacity:.95}));const a=-2.2+i*.26+rnd()*.2,r=380+rnd()*220;s.position.set(Math.sin(a)*r,95+rnd()*120,-Math.cos(a)*r+60);s.scale.set(190+rnd()*130,80+rnd()*50,1);s.x0=s.position.x;scene.add(s);CLOUDS.push(s);}
const hallL=new THREE.PointLight(0xffd9a0,11,22,1.6);hallL.position.set(0,4.6,-12.2);scene.add(hallL);const hallL2=new THREE.PointLight(0xffe6c0,6,14,1.6);hallL2.position.set(0,3.2,-9.4);scene.add(hallL2);
// ---------- people
const robe=(c,c2,o={})=>man({shirt:c,pants:c2,long:1,belt:o.belt||IGOLD,hair:0x1c1c1c,...o});
const hero=robe(JADE,0x1f6f5c),emp=robe(0xffc928,0xe0a418,{belt:IRED,must:1}),off1=robe(IRED,0x8f2620,{belt:0x1c1c1c,must:1}),off2=robe(0x3b5ba5,0x2c4680,{belt:0x1c1c1c}),gd1=man({shirt:0x8a1d18,pants:0x2a2a2a,hat:'hard',hatC:0x9aa3ad,belt:0x1c1c1c}),gd2=man({shirt:0x8a1d18,pants:0x2a2a2a,hat:'hard',hatC:0x9aa3ad,belt:0x1c1c1c});
{const K=()=>TBM(0x1c1c1c);const hh=hero.B.head;sph(hh,.11,K(),[0,.36,-.04]);box(hh,.34,.035,.035,TBM(JADE),[0,.37,-.04]);
  for(const m of[off1,off2]){const h=m.B.head;box(h,.36,.13,.34,K(),[0,.33,-.02]);box(h,.22,.2,.1,K(),[0,.44,-.13]);box(h,.62,.03,.06,K(),[0,.3,-.1]);}
  const eh=emp.B.head;cyl(eh,.2,.12,K(),[0,.33,0]);const bd=box(eh,.44,.03,.8,K(),[0,.42,0]);bd.rotation.x=.08;for(const z of[-.38,.38])for(const x of[-.15,0,.15])for(let j=0;j<3;j++)sph(eh,.022,TBM(j%2?IRED:IGOLD),[x,.38-j*.05-(z>0?.03:0),z],0);
  for(const g of[gd1,gd2]){const sp=G(g.B.hR);cyl(sp,.025,2.6,TBM(0x6b4226),[0,.5,0]);const tip=add(sp,new THREE.ConeGeometry(.07,.3,8),PH(0xdfe6ee,{metalness:1,roughness:.2}),[0,1.95,0]);}}
const vil1=man({shirt:0x8a9a6a,pants:0x6b5a3a,hair:0x1c1c1c}),vil2=man({shirt:0xc98f5a,pants:0x4a5a7a,hair:0x3a2414,hat:'straw',hatC:0xd9b25a});
const people=[hero,emp,off1,off2,gd1,gd2,vil1,vil2];people.forEach(p=>p.g.traverse(o=>{if(o.isMesh){o.receiveShadow=false;o.castShadow=o.material.side!==THREE.BackSide;}}));
// ---------- a village far to the west, used to show "the earth is shaking"
const VCX=-80,VCZ=-8,VIL=G(scene),VH=[];{seed=23;const wallM=()=>new THREE.MeshLambertMaterial({color:0xefe4cc}),beam=()=>new THREE.MeshLambertMaterial({color:0x6b4226});
  for(const[dx,dz,s,ry]of[[-4.5,-2.5,1.1,.3],[1.2,-4.6,1.25,-.15],[5.6,-1.2,1,-.5],[-6.8,2.6,.9,.6],[-1.4,.6,1.05,.1],[3.4,3.4,.95,-.3],[8.4,3.8,.85,.2]]){const x=VCX+dx,z=VCZ+dz,h=G(VIL,[x,hgt(x,z),z]);h.rotation.y=ry;h.scale.setScalar(s);
    mk(h,new THREE.BoxGeometry(3.4,2.1,2.6),wallM(),[0,1.05,0]);mk(h,new THREE.BoxGeometry(3.6,.3,2.8),stone(),[0,.15,0]);for(const sx of[-1,1])mk(h,new THREE.BoxGeometry(.16,2.1,.16),beam(),[sx*1.65,1.05,1.3]);mk(h,new THREE.BoxGeometry(3.5,.16,.16),beam(),[0,2.05,1.3]);
    mk(h,new THREE.BoxGeometry(.75,1.3,.08),PH(0x8a1d18,{roughness:.5}),[-.6,.95,1.32]);mk(h,new THREE.BoxGeometry(.7,.6,.08),new THREE.MeshStandardMaterial({color:0xffd27a,emissive:0xffa030,emissiveIntensity:.5}),[.75,1.3,1.32]);
    const rg=new THREE.CylinderGeometry(.12,1,1,4,1);rg.rotateY(PI/4);const rf=mk(h,rg,roofM(),[0,2.1+.65,0]);rf.scale.set(4.4/1.414,1.3,3.5/1.414);mk(h,new THREE.BoxGeometry(1.1,.14,.2),PH(0x8a1d18),[0,3.42,0]);h.b=[x,hgt(x,z),z,ry,rnd()*6];VH.push(h);}
  for(const[dx,dz]of[[-9,-5],[9.5,-4],[-10,6],[11,7],[0,-8]]){const x=VCX+dx,z=VCZ+dz,t3=G(VIL,[x,hgt(x,z),z]);mk(t3,new THREE.CylinderGeometry(.18,.26,1.6,8),beam(),[0,.8,0]);for(let j=0;j<3;j++)mk(t3,new THREE.ConeGeometry(1.5-j*.36,2.2,9),new THREE.MeshLambertMaterial({color:[0x2f7a3a,0x38883f,0x449a48][j],flatShading:true}),[0,2.2+j*1.15,0]);VH.push(Object.assign(t3,{b:[x,hgt(x,z),z,0,rnd()*6],tree:1}));}
  mk(VIL,new THREE.CylinderGeometry(14,14,.08,40),new THREE.MeshLambertMaterial({color:0xc9b083}),[VCX,hgt(VCX,VCZ)+.02,VCZ]).castShadow=false;
  const N=26000,gi=new THREE.InstancedMesh(GBG,GGM,N),o=new THREE.Object3D(),c=new THREE.Color();let n=0;while(n<N){const a=rnd()*PI*2,rr=5+Math.sqrt(rnd())*30,x=VCX+Math.sin(a)*rr,z=VCZ+Math.cos(a)*rr;if(rr<14&&VH.some(h=>Math.hypot(h.b[0]-x,h.b[2]-z)<2.6))continue;if(rr<14&&rnd()<.75)continue;
    const s=(.8+rnd()*.9);o.position.set(x,hgt(x,z)-.02,z);o.rotation.set((rnd()-.5)*.5,rnd()*PI,(rnd()-.5)*.5);o.scale.set(s*(1+rnd()),s,s);o.updateMatrix();gi.setMatrixAt(n,o.matrix);c.setHSL(.22+rnd()*.08,.55+rnd()*.2,.42+rnd()*.16);gi.setColorAt(n,c);n++;}gi.frustumCulled=false;scene.add(gi);
  VIL.dust=[];for(let i=0;i<12;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudT,color:0xd9c39a,transparent:true,depthWrite:false,opacity:0}));sp.u=[rnd(),rnd(),rnd()];VIL.add(sp);VIL.dust.push(sp);}
  VIL.rings=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.035,6,64),new THREE.MeshBasicMaterial({color:0xfff2a8,transparent:true,depthWrite:false}));m.rotation.x=PI/2;m.position.set(VCX,hgt(VCX,VCZ)+.25,VCZ+1);VIL.add(m);VIL.rings.push(m);}}
function quake(t){const a=bump(t,T.q0,T.q1),gy=hgt(VCX,VCZ);VH.forEach((h,i)=>{const b=h.b;h.position.set(b[0]+a*.13*Math.sin(t*46+b[4]),b[1]+a*.05*Math.abs(Math.sin(t*39+b[4])),b[2]);h.rotation.set(0,b[3],a*(h.tree?.14:.1)*Math.sin(t*33+b[4]*2));});
  VIL.dust.forEach((d,i)=>{const f=((t-T.q0)*.55+d.u[0])%1,on=t>T.q0&&t<T.q1+.6;d.material.opacity=on?.3*a*(1-f):0;d.position.set(VCX+(d.u[1]-.5)*20,gy+.3+f*2.6,VCZ+(d.u[2]-.5)*10+2);d.scale.set(2+f*2.5,1.1+f*1.3,1);});
  VIL.rings.forEach((m,i)=>{const f=((t-T.q0)*.9+i/4)%1;m.visible=t>T.q0&&t<T.q1;m.scale.setScalar(2+f*20);m.material.opacity=.8*(1-f)*a;});
  const j=a*.06*Math.sin(t*50);put(vil1,VCX+1.2+j,gy,VCZ+6.2,.45);act(vil1,t>T.q0?'shock':'idle',Math.max(0,t-T.q0));expr(vil1,t>T.q0?'wow':'happy');put(vil2,VCX+4.6-j,gy,VCZ+7.4,-.2);act(vil2,t>T.q0+.15?'shock':'idle',Math.max(0,t-T.q0-.15));expr(vil2,t>T.q0+.15?'wow':'happy');}
// ---------- steam of incense + sparkle
const sparks=G(scene);for(let i=0;i<8;i++){const s=glow(sparks,0xfff2a8,.2,[0,0,0]);s.u=[rnd(),rnd()];}
// =================== captions: short phrases, smaller ===================
const ui=document.getElementById('ui');for(const id of['leak','rays','night'])document.getElementById(id).style.display='none';document.getElementById('warm').style.opacity=.6;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:74%;font-size:74px;-webkit-text-stroke:13px #111;letter-spacing:0;';ui.appendChild(capEl);
const ttl=document.createElement('div');ttl.style.cssText='position:absolute;left:50%;top:15%;transform:translate(-50%,-50%);text-align:center;font-family:Anton;white-space:nowrap;';ttl.innerHTML='<div id="t1" style="font-size:64px;letter-spacing:26px;margin-right:-26px;color:#fff;-webkit-text-stroke:9px #141414;paint-order:stroke fill">CHINA</div><div id="t2" style="font-size:210px;line-height:1.05;color:#ffd24a;-webkit-text-stroke:16px #141414;paint-order:stroke fill;text-shadow:0 10px 0 rgba(0,0,0,.35)">132 AD</div>';ui.appendChild(ttl);const tt1=ttl.querySelector('#t1'),tt2=ttl.querySelector('#t2');
const CH=[];{let cur=[];const flush=()=>{if(cur.length){CH.push({s:cur[0].s,e:cur[cur.length-1].e,t:cur.map(w=>w.w).join(' ')});cur=[];}};words.forEach((w,i)=>{if(cur.length&&w.s-cur[cur.length-1].e>.28)flush();cur.push(w);const nx=words[i+1];if(cur.length>=3||/[.,?!:]$/.test(w.w)||(cur.length>=2&&nx&&/^(and|the|a|an|in|to|of|that|it|its|is)$/i.test(nx.w)))flush();});flush();}
function caption(t){let c=null;for(let i=0;i<CH.length;i++){const n=CH[i+1],end=n&&n.s-CH[i].e<.35?n.s:CH[i].e+.25;if(t>=CH[i].s-.03&&t<end){c=CH[i];break;}}
  if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.t;const s=.9+.1*pop(t,c.s-.03,.12);capEl.style.transform=`translate(-50%,-50%) scale(${s})`;}
// =================== camera path: keys are [time, position, look-at, fov, aperture] ===================
const WA=JAR.localToWorld(JAR.A0[WI].clone()),TM=JAR.localToWorld(JAR.A1[WI].clone());
// arm poses solved once (not every frame), so elbows move smoothly
put(hero,-2.38,GY,.5,.6);pose(hero,REST);const ARM_A=(()=>{const q={...REST};reachTo(hero,'R',WA.clone().add(V3(-.1,-.02,.05)),1,q);return q.aR;})();
put(hero,-3.2,GY,.2,1.3);pose(hero,REST);const ARM_B=(()=>{const q={...REST};reachTo(hero,'L',WA.clone().add(V3(-.3,-.06,.12)),1,q);return q.aL;})();
const MAPY=3000;
const VC=[-80,-8],VY=hgt(VC[0],VC[1]);
const KEYS=[[0,[-2.05,1.98,3.3],[WA.x-.22,WA.y-.05,WA.z],50,.9],[1.5,[-2.15,1.96,3.6],[WA.x-.22,WA.y-.05,WA.z],50,.9],[2.55,[-5.2,2.3,8.4],[0,1.9,-.6],46,.7],[3.3,[4.8,2.5,5.2],[0,2.8,-12],42,.5],[4.05,[0,3.0,-6.0],[0,2.9,-15],38,.5],
  [4.3,[.5,3.9,1.2],[-1.2,2.5,-4],46,.6],[4.55,[-2.9,2.0,4.3],[WA.x-.75,WA.y-.22,WA.z],46,.7],[4.78,[-2.95,1.97,4.2],[WA.x-.75,WA.y-.26,WA.z],46,.7],[5.18,[-2.6,1.15,3.4],[TM.x+.05,TM.y+.2,TM.z],46,.9],[5.42,[-2.65,1.15,3.45],[TM.x+.05,TM.y+.2,TM.z],46,.9],[5.68,[-26,11,2],[-60,-6,-6],50,.3],[6.05,[VC[0]+10.5,hgt(VC[0]+10.5,VC[1]+16.5)+5.5,VC[1]+16.5],[VC[0],VY+1.3,VC[1]],46,.3],[7.35,[VC[0]+9.2,hgt(VC[0]+10.5,VC[1]+16.5)+5.2,VC[1]+15],[VC[0],VY+1.3,VC[1]],46,.3],[8.0,[VC[0]+3,VY+34,VC[1]+16],[VC[0],VY,VC[1]],44,.2],[8.5,[VC[0],VY+175,VC[1]+34],[VC[0],VY,VC[1]],44,.05]];
const KEYS2=[[8.5,[0,MAPY+56,26],[0,MAPY,0],40,.05],[9.3,[.2,MAPY+31,15.5],[.3,MAPY,.2],38,.1],[10.9,[-.1,MAPY+21,11.5],[-.1,MAPY,.3],36,.16]];const TCUT=8.5;
const _p=V3(),_q=V3();
// time-aware spline through the keys; where two neighbouring keys are (almost) the same the camera truly rests there
const kd=(a,b)=>Math.hypot(a[1][0]-b[1][0],a[1][1]-b[1][1],a[1][2]-b[1][2])+Math.hypot(a[2][0]-b[2][0],a[2][1]-b[2][1],a[2][2]-b[2][2]);
const held=(K,i)=>(i>0&&kd(K[i],K[i-1])<.6)||(i+1<K.length&&kd(K[i],K[i+1])<.6);
function herm(K,i,u,get){const n=K.length,k0=K[Math.max(0,i-1)],k1=K[i],k2=K[Math.min(n-1,i+1)],k3=K[Math.min(n-1,i+2)],dt=k2[0]-k1[0],h1=held(K,i),h2=held(K,i+1);
  const a=get(k0),b=get(k1),c=get(k2),d=get(k3),out=[];for(let j=0;j<b.length;j++){const m1=h1?0:i>0?(c[j]-a[j])/(k2[0]-k0[0]):(c[j]-b[j])/dt,m2=h2?0:i+2<n?(d[j]-b[j])/(k3[0]-k1[0]):(c[j]-b[j])/dt;
    const u2=u*u,u3=u2*u;out.push((2*u3-3*u2+1)*b[j]+(u3-2*u2+u)*dt*m1+(-2*u3+3*u2)*c[j]+(u3-u2)*dt*m2);}return out;}
function camAt(t,cam){const K=t<TCUT?KEYS:KEYS2;t=cl(t,K[0][0],K[K.length-1][0]-1e-4);let i=0;while(i+2<K.length&&t>=K[i+1][0])i++;const u=(t-K[i][0])/(K[i+1][0]-K[i][0]);
  const p=herm(K,i,u,k2=>k2[1]),q=herm(K,i,u,k2=>k2[2]),f=herm(K,i,u,k2=>[k2[3],k2[4]]);cam.position.set(p[0],K===KEYS?Math.max(p[1],hgt(p[0],p[2])+.5):p[1],p[2]);cam.lookAt(q[0],q[1],q[2]);cam.fov=f[0];cam.updateProjectionMatrix();cam.updateMatrixWorld();
  return{focus:Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),aper:f[1]};}
// =================== map view (far above the world): East Asia, China raised in red lacquer, a pin on the capital ===================
const MAPD=await (await fetch('stories/lottery-14.map.json')).json();const MK=.25,mzr=b=>-MK*(180/PI)*Math.log(Math.tan(PI/4+cl(b,-80,80)*PI/360)),MX=l=>(l-105)*MK,MZ=b=>mzr(b)-mzr(35);
const MAP=G(scene,[0,MAPY,0]);const PIN=G(MAP,[MX(112.45),.34,MZ(34.62)]);{const g=MAP;
  const oc=new THREE.Mesh(new THREE.PlaneGeometry(600,400),PH(0x2f86d6,{roughness:.2,metalness:.1}));oc.rotation.x=-PI/2;g.add(oc);
  const LC=[0xa9cf7c,0xc9dc92,0xb8d488,0xd9cf9a,0x9cc774],edge=PH(0xf2c24a,{metalness:1,roughness:.3});
  MAPD.world.forEach((c,ci)=>{const cn=c.n==='China';c.r.forEach(r=>{if(r.length<4)return;const[l0,b0]=r[0];if(!cn&&(l0<40||l0>165||b0<-12||b0>62))return;const sh2=new THREE.Shape();r.forEach(([a2,b2],i)=>i?sh2.lineTo(MX(a2),-MZ(b2)):sh2.moveTo(MX(a2),-MZ(b2)));
    const geo=new THREE.ExtrudeGeometry(sh2,{depth:cn?.3:.1,bevelEnabled:cn,bevelSize:.035,bevelThickness:.04,bevelSegments:2});geo.rotateX(-PI/2);
    const m=new THREE.Mesh(geo,cn?[lacquer(0xc0261c),edge]:new THREE.MeshLambertMaterial({color:LC[ci%LC.length]}));m.receiveShadow=false;g.add(m);});});
  const lt=ctex(1024,256,(x,w,h)=>{x.font='220px Anton';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=30;x.strokeStyle='#3a0d08';x.strokeText('C H I N A',w/2,h/2+6);x.fillStyle='#ffe9b0';x.fillText('C H I N A',w/2,h/2+6);});
  const lb=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.6),new THREE.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false}));lb.rotation.x=-PI/2;lb.position.set(MX(98.2),.5,MZ(36.2));lb.renderOrder=5;g.add(lb);
  const cn2=mk(PIN,new THREE.ConeGeometry(.16,.7,16),goldM(),[0,.35,0]);cn2.rotation.x=PI;mk(PIN,new THREE.SphereGeometry(.26,20,14),lacquer(0xffd24a),[0,.9,0]);mk(PIN,new THREE.SphereGeometry(.1,12,10),PH(0x7a1612),[0,.9,.2]);
  g.cl=[];for(let i=0;i<6;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudT,fog:false,transparent:true,depthWrite:false,opacity:.8}));sp.position.set((i%2?1:-1)*(9+rnd()*6),3+rnd()*3,-9+i*3.4);sp.scale.set(5+rnd()*3,2.2+rnd(),1);sp.x0=sp.position.x;g.add(sp);g.cl.push(sp);}}
const fadeEl=document.getElementById('fade');
// =================== the action ===================
const FIN=+(QS.get('fin')||10.9);const T={ball:1.2,drop:4.8,land:5.18,q0:5.75,q1:7.6};const _v=V3();
function update(t){NOW=t;TIME.value=t;
  CLOUDS.forEach((c,i)=>c.position.x=c.x0+t*1.2);FLAGS.forEach(f=>{const a=f.geometry.attributes.position,b=f.base;for(let i=0;i<a.count;i++){const x=b[i*3],y=b[i*3+1];a.setZ(i,.16*x*Math.sin(y*2.2-t*4.2+f.ph)+.08*x*Math.sin(y*5-t*6));a.setX(i,x*(1-.04*Math.sin(y*2.2-t*4.2+f.ph)));}a.needsUpdate=true;f.geometry.computeVertexNormals();});
  HALL.lan.forEach((l,i)=>l.rotation.z=.07*Math.sin(t*1.6+i));
  for(let j=0;j<8;j++){JAR.jaw(j,.12);JAR.ball(j,0);JAR.toad(j,0);}
  // hero puts the ball in the west dragon's mouth, then turns to the court, then points at it
  const w=EZ(t/1.15)*(1-EZ((t-1.6)/.6));{const wk=EZ((t-2.3)/1.0);put(hero,lerp(-2.38,-3.2,wk),GY,lerp(.5,.2,wk),.6);}const q=act(hero,t<2.2?'idle':t<3.3?'walk':t<4.3?'talk':'idle',t<2.2?t:t<3.3?t-2.2:t<4.3?t-3.3:t-4.3);expr(hero,t>1.3?'joy':'happy');if(t>3.3&&t<6.8)talkFace(hero,t);
  if(t<2.3){armSet(hero,'R',q.aR.map((v,j)=>lerp(v,ARM_A[j],w)));look(hero,WA.x,WA.z,.4);}
  if(t>2.3&&t<4.3){hero.g.rotation.y=lerp(.6,2.6,EZ((t-2.3)/.5));}
  if(t>=4.3){hero.g.rotation.y=lerp(2.6,1.3,EZ((t-4.3)/.3));const wp=EZ((t-4.36)/.3);armSet(hero,'L',q.aL.map((v,j)=>lerp(v,ARM_B[j],wp)));hero.B.head.rotation.y=-.55*wp;}
  JAR.jaw(WI,t<T.ball+.05?.5:t<T.drop-.12?.5-.38*EZ((t-T.ball-.05)/.2):.12+.5*EZ((t-T.drop+.12)/.12));if(t<T.ball){handAt(hero,'R',_v);_v.x+=.1;_v.y+=.03;JAR.balls[WI].position.copy(JAR.worldToLocal(_v.clone()));}else{const f=cl((t-T.drop)/(T.land-T.drop));JAR.ball(WI,f*f);}
  {const d=t-T.land;JAR.toad(WI,d>=0?Math.exp(-d*6)*Math.cos(d*26):0);if(d>=0&&d<.7){sparks.visible=true;sparks.children.forEach((s,i)=>{const a=i/8*6.28+t*3,r=.15+.7*d;s.position.set(TM.x+Math.cos(a)*r,TM.y+.1+Math.sin(a)*r*.6,TM.z+.2);s.scale.setScalar(.24*(1-d/.7));});}}
  sparks.visible=t>T.ball&&t<T.ball+.9;if(sparks.visible)sparks.children.forEach((s,i)=>{const a=i/8*6.28+t*3,r=.12+.5*(t-T.ball);s.position.set(WA.x+Math.cos(a)*r,WA.y+Math.sin(a)*r,WA.z+.15);s.scale.setScalar(.22*(1-(t-T.ball)/.9));});
  JAR.Tt[WI].up.rotation.x=-.5-.28*k(t,T.drop-.2,T.drop+.1)+.42*k(t,T.land,T.land+.12);
  quake(t);
  // the court in the open hall
  put(emp,0,1.33,-14.95,0);emp.g.scale.setScalar(1.35);pose(emp,add2({...REST,...AX.sit(0),aR:[-.2,1.25,2.3,-.5]},life(t,1)));expr(emp,t>3?'wow':'happy');blink(emp,t);
  put(off1,-1.75,1.1,-12.6,.3);act(off1,'cross',t-2.6);expr(off1,'focus');put(off2,1.75,1.1,-12.6,-.3);act(off2,t>3.2?'think':'idle',t-3.2);expr(off2,'neutral');
  put(gd1,-2.6,hgt(-2.6,17.2),17.2,0);pose(gd1,add2({...REST,aR:[.25,.9,1.3,0]},life(t,2)));expr(gd1,'focus');put(gd2,2.6,hgt(2.6,17.2),17.2,0);pose(gd2,add2({...REST,aR:[.25,.9,1.3,0]},life(t,4)));expr(gd2,'focus');
  {const a2=pop(t,ph('year')+.35,.3);tt1.style.opacity=0;tt2.style.opacity=cl(a2);tt2.style.transform=`scale(${Math.max(.001,a2)})`;}
  fadeEl.style.opacity=(k(t,TCUT-.32,TCUT)*(1-k(t,TCUT,TCUT+.4))).toFixed(3);MAP.cl.forEach((c,i)=>c.position.x=c.x0+(t-TCUT)*.5*(i%2?1:-.6));{const pt=ph('china')+.55,s2=pop(t,pt,.35);PIN.scale.setScalar(Math.max(.001,s2)*2.3);PIN.position.y=.34+2.5*(1-cl(s2));}
  caption(t);}
// =================== render: scene -> depth of field -> motion blur ===================
const RW=Math.round(W*SS),RH=Math.round(H*SS);renderer.setSize(RW,RH,false);renderer.domElement.style.width=W+'px';renderer.domElement.style.height=H+'px';
const RT=new THREE.WebGLRenderTarget(RW,RH,{type:THREE.HalfFloatType,samples:+(QS.get('msaa')??4),depthTexture:new THREE.DepthTexture(RW,RH)});RT.depthTexture.type=THREE.UnsignedIntType;
const dof=new THREE.ShaderMaterial({uniforms:{tC:{value:RT.texture},tD:{value:RT.depthTexture},near:{value:camera.near},far:{value:camera.far},focus:{value:5},aper:{value:1},maxb:{value:+(QS.get('maxb')||15)*SS},px:{value:new THREE.Vector2(1/RW,1/RH)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`#include <common>
#include <packing>
uniform sampler2D tC;uniform sampler2D tD;uniform float near,far,focus,aper,maxb;uniform vec2 px;varying vec2 vUv;
float vz(vec2 uv){return -perspectiveDepthToViewZ(texture2D(tD,uv).x,near,far);}
float coc(float z){return clamp(abs(z-focus)/max(z,.05)*aper*13.,0.,maxb);}
void main(){float z=vz(vUv),c=coc(z);vec3 acc=texture2D(tC,vUv).rgb;float w=1.;
 for(int i=0;i<26;i++){float fi=float(i)+.5,r=sqrt(fi/26.),a=fi*2.39996323;float d=r*maxb;vec2 uv=vUv+vec2(cos(a),sin(a))*d*px;float zs=vz(uv),cs=coc(zs);if(zs>z)cs=min(cs,c);float ww=smoothstep(d-1.,d+1.,cs);acc+=texture2D(tC,uv).rgb*ww;w+=ww;}
 gl_FragColor=vec4(acc/w,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,depthTest:false,depthWrite:false});
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),dof),qs=new THREE.Scene(),qc=new THREE.Camera();quad.frustumCulled=false;qs.add(quad);
const bgc=document.getElementById('bg').getContext('2d');const camB=camera.clone();
function one(t){update(t);const f=camAt(t,camera);{const sk=.05*bump(t,T.q0,T.q1)+.012*Math.exp(-Math.max(0,t-T.land)*9)*(t>=T.land?1:0);if(sk>0){camera.position.x+=sk*Math.sin(t*61);camera.position.y+=sk*.7*Math.sin(t*83+1);camera.updateMatrixWorld();}}sky.position.copy(camera.position);sunSprite.position.copy(SUNDIR).multiplyScalar(700).add(camera.position);dof.uniforms.focus.value=f.focus;dof.uniforms.aper.value=QS.get('nodof')?0:f.aper;
  renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(qs,qc);}
const MB=+(QS.get('mb')??6),SHUT=1/60;
function frame(t){ // motion blur: more sub-frames the faster the camera moves
  camAt(t,camera);camAt(t+SHUT,camB);const ang=camera.getWorldDirection(_p).angleTo(camB.getWorldDirection(_q)),lin=camera.position.distanceTo(camB.position),pxm=(ang+lin/6)*H/(camera.fov*PI/180);
  const K=cl(Math.ceil(pxm/7),1,MB);bgc.globalAlpha=1;
  for(let i=0;i<K;i++){one(t+SHUT*i/K);bgc.globalAlpha=1/(i+1);bgc.drawImage(renderer.domElement,0,0,W,H);}
  renderer.setClearColor(0,0);renderer.clear();window.lastK=K;}
window.renderAt=frame;window.CUES=[[T.ball,'ding'],[2.5,'whoosh'],[4.4,'whoosh'],[T.land,'thud'],[T.land+.02,'ding'],[5.55,'whoosh'],[6.0,'thud'],[6.4,'thud'],[6.8,'thud'],[7.2,'thud'],[8.3,'whoosh'],[ph('china')+.75,'thud']];window.ready=true;
