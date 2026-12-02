import * as THREE from './node_modules/three/build/three.module.js';
const W=1080,H=1920,PI=Math.PI,QS=new URLSearchParams(location.search);
const words=await (await fetch('words.json')).json();
await document.fonts.load('100px Anton');await document.fonts.load('900 100px Mont');
const clean=w=>w.toLowerCase().replace(/[^a-z0-9']/g,'');
const ph=(s,nth=0)=>{const q=s.split(' ').map(clean);for(let i=0;i<words.length;i++){if(q.every((x,j)=>words[i+j]&&clean(words[i+j].w)===x)){if(nth--===0)return words[i].s;}}throw new Error('phrase '+s);};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=x=>x*x*(3-2*x),k=(t,a,b)=>ez(cl((t-a)/(b-a))),lerp=(a,b,x)=>a+(b-a)*x;
const pop=(t,a,d=.28)=>{const x=cl((t-a)/d);if(x<=0)return 0;const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
const bump=(t,a,b)=>k(t,a,a+(b-a)*.35)*(1-k(t,b-(b-a)*.35,b));

// ---------- renderer
const TWO=!QS.get('one'),HS=+(QS.get('bg')||.8);
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:!QS.get('noaa'),preserveDrawingBuffer:true,alpha:true});
renderer.setSize(W,H,false);renderer.shadowMap.enabled=!TWO;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
// second, cheap renderer for the soft background pass (no MSAA, reduced size, owns the shadows)
const rA=TWO?new THREE.WebGLRenderer({canvas:document.createElement('canvas'),antialias:!!QS.get('bgaa'),preserveDrawingBuffer:true}):renderer;
if(TWO){rA.setSize(Math.round(W*HS),Math.round(H*HS),false);rA.shadowMap.enabled=true;rA.shadowMap.type=THREE.PCFSoftShadowMap;rA.toneMapping=THREE.ACESFilmicToneMapping;rA.toneMappingExposure=1.05;}
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(40,W/H,.1,300);
const hemi=new THREE.HemisphereLight(0xdcecff,0x9a7650,1.15);scene.add(hemi);hemi.layers.enableAll();
const sun=new THREE.DirectionalLight(0xfff1d6,2.3);sun.position.set(-6.5,7.2,7.5);sun.shadow.radius=3;sun.castShadow=true;
sun.shadow.mapSize.set(+(QS.get('sm')||1024),+(QS.get('sm')||1024));Object.assign(sun.shadow.camera,{left:-9,right:9,top:12,bottom:-6,near:1,far:40});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;scene.add(sun,sun.target);sun.layers.enableAll();

function grad(stops,w=4,h=512){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,h);stops.forEach(([p,col])=>g.addColorStop(p,col));x.fillStyle=g;x.fillRect(0,0,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const SKY={day:grad([[0,'#2a82e4'],[.26,'#63b4f5'],[.42,'#bfe2fa'],[.54,'#ffe8c2'],[1,'#ffd9a6']]),dusk:grad([[0,'#141a44'],[.45,'#4a3672'],[.75,'#c8607a'],[1,'#f6a45c']]),space:grad([[0,'#060b24'],[1,'#12305e']])};
const FOG=new THREE.Fog(0xf3d8a8,22,80);
function env(m){scene.background=SKY[m];scene.fog=m==='day'?FOG:null;if(m==='day'){hemi.intensity=.82;hemi.color.set(0xd4e8ff);hemi.groundColor.set(0xc9a066);sun.intensity=3.1;sun.color.set(0xffe2b0);}else if(m==='dusk'){hemi.intensity=.5;hemi.color.set(0x8f9bff);sun.intensity=.55;sun.color.set(0xff9a66);}else{hemi.intensity=1.2;hemi.color.set(0xffffff);sun.intensity=2;sun.color.set(0xffffff);}}

// ---------- helpers
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o});
const BM=(c,o={})=>new THREE.MeshBasicMaterial({color:c,...o});
const G=(P,p=[0,0,0])=>{const g=new THREE.Group();g.position.set(...p);P&&P.add(g);return g;};
const OUTM=BM(0x1a1410,{side:THREE.BackSide}),OD=.016;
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
function man(o){const g=G(scene),B={},W=BM(0xffffff),K=BM(0x141414),col=BM(o.shirt),OL=.05;
  B.body=G(g,[0,.78,0]);
  const bd=add(B.body,new THREE.SphereGeometry(.24,28,20),col,[0,.33,0],new THREE.SphereGeometry(.24+OL,28,20));bd.scale.set(1,1.5,.8);
  const dec=(geo,c,p)=>{const m=add(B.body,geo,BM(c),p);m.castShadow=false;return m;};
  if(o.bib){dec(new THREE.BoxGeometry(.2,.15,.02),0x1b56ad,[0,.36,.185]);dec(new THREE.CircleGeometry(.026,12),0xffd24a,[-.1,.52,.185]);dec(new THREE.CircleGeometry(.026,12),0xffd24a,[.1,.52,.185]);}
  if(o.vest){dec(new THREE.BoxGeometry(.38,.055,.02),0xf2f2f2,[0,.28,.185]);dec(new THREE.BoxGeometry(.33,.055,.02),0xf2f2f2,[0,.46,.175]);}
  if(o.belt){dec(new THREE.BoxGeometry(.36,.05,.02),o.belt,[0,.16,.175]);}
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
  if(o.must)fa(new THREE.BoxGeometry(.2,.05,.01),BM(0x3a2414),[0,-.04,.256]);
  const hm=BM(o.hatC||0xd62828),hs=(r,tl=PI/2)=>new THREE.SphereGeometry(r,24,12,0,2*PI,0,tl);
  if(o.hat==='cap'){const c=add(F,hs(.262),hm,[0,.1,0],hs(.262+.04));c.scale.y=.75;const br=add(F,new THREE.CylinderGeometry(.14,.14,.03,20),hm,[0,.115,.25]);br.scale.z=.7;}
  if(o.hat==='straw'){add(F,new THREE.CylinderGeometry(.38,.38,.03,24),hm,[0,.12,0],new THREE.CylinderGeometry(.402,.402,.074,24));add(F,new THREE.CylinderGeometry(.21,.21,.17,20),hm,[0,.2,0],new THREE.CylinderGeometry(.232,.232,.21,20));add(F,new THREE.CylinderGeometry(.215,.215,.04,20),BM(0x7a3b1d),[0,.15,0]);}
  if(o.hat==='hard'){add(F,hs(.245),hm,[0,.12,0],hs(.267));add(F,new THREE.CylinderGeometry(.3,.3,.028,24),hm,[0,.125,.03],new THREE.CylinderGeometry(.322,.322,.07,24));}
  if(o.hat==='bun'){add(F,hs(.268,PI*.42),hm,[0,.03,-.01]);add(F,new THREE.SphereGeometry(.13,16,12),hm,[0,.3,-.04],new THREE.SphereGeometry(.17,16,12));fa(new THREE.CircleGeometry(.03,10),BM(0xffd24a),[-.235,-.06,.1]);fa(new THREE.CircleGeometry(.03,10),BM(0xffd24a),[.235,-.06,.1]);}
  const lim=(P,len)=>{add(P,new THREE.CylinderGeometry(.03,.03,len,10),K,[0,-len/2,0]);add(P,new THREE.SphereGeometry(.03,10,8),K,[0,-len,0]);};
  for(const[s,n]of[[-1,'L'],[1,'R']]){
    B['a'+n]=G(B.body,[s*.2,.56,0]);lim(B['a'+n],.3);B['f'+n]=G(B['a'+n],[0,-.3,0]);lim(B['f'+n],.3);B['h'+n]=G(B['f'+n],[0,-.32,0]);add(B['h'+n],new THREE.SphereGeometry(.052,12,10),K);
    B['l'+n]=G(B.body,[s*.09,.03,0]);lim(B['l'+n],.41);B['k'+n]=G(B['l'+n],[0,-.41,0]);lim(B['k'+n],.38);add(B['k'+n],new THREE.BoxGeometry(.06,.05,.17),K,[0,-.375,.05]);}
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

// =================== RESEARCH FARM PASTURE (one rich location) ===================
const SV=G(scene),OLC=.045;FOG.color.set(0xeef0c4);
const blob=(P,r,c,p,s=[1,1,1],ol=1)=>{const m=add(P,new THREE.SphereGeometry(r,28,20),typeof c==='number'?BM(c):c,p,ol&&new THREE.SphereGeometry(r+OLC,28,20));m.scale.set(...s);return m;};
function grass(P,x,z,s=1,n=7,col=[0x5fa33c,0x86c456,0x4f8f34]){const g=G(P,[x,0,z]);g.scale.setScalar(s);for(let j=0;j<n;j++){const h=.3+rnd()*.35,c=add(g,new THREE.ConeGeometry(.05,h,5),M(col[j%3]),[(rnd()-.5)*.5,h/2,(rnd()-.5)*.3]);c.rotation.z=(rnd()-.5)*.5;c.castShadow=false;}return g;}
const leafT=TEX.leaves(),barkT=TEX.bark(),woodT=TEX.wood(),rockT=TEX.rock();
function tree(P,x,z,s=1,h=1.7){const g=G(P,[x,0,z]);g.scale.setScalar(s);cyl(g,.17,h,M(0x8a6238,{map:barkT}),[0,h/2,0],1,.12);
  for(const[dx,dy,r,c]of[[0,.75,1.0,0x4f9a3c],[-.65,.4,.72,0x62ae48],[.66,.45,.74,0x478a34],[.1,1.3,.7,0x74bd52]])add(g,new THREE.SphereGeometry(r,24,16),M(c,{map:leafT}),[dx,h+dy,0],new THREE.SphereGeometry(r+.03,24,16));return g;}
function pine(P,x,z,s=1){const g=G(P,[x,0,z]);g.scale.setScalar(s);cyl(g,.12,.7,M(0x7a5230,{map:barkT}),[0,.35,0]);for(const[y,r,hh]of[[1.2,.85,1.3],[1.95,.65,1.1],[2.6,.45,.95]])add(g,new THREE.ConeGeometry(r,hh,14),M(0x3f8a4a,{map:leafT}),[0,y,0],new THREE.ConeGeometry(r+.035,hh+.06,14));return g;}
function barn(P,x,z,s,ry=0,col='#c8402f'){const g=G(P,[x,0,z]);g.scale.setScalar(s);g.rotation.y=ry;
  const wall=ctex(256,256,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);for(let i=0;i<16;i++){c.fillStyle='rgba(60,15,10,.3)';c.fillRect(i*16,0,2,h);}speck(c,w,h,120,['#ffffff','#3a1510'],2,8,.06,.16);},[2,1]);
  box(g,3.4,2.2,2.6,M(0xffffff,{map:wall}),[0,1.1,0]);
  const sh=new THREE.Shape();sh.moveTo(-1.95,0);sh.lineTo(0,1.35);sh.lineTo(1.95,0);sh.closePath();
  add(g,new THREE.ExtrudeGeometry(sh,{depth:2.9,bevelEnabled:false}),M(0x5b6470),[0,2.2,-1.45]);
  for(const s2 of[-1,1]){const r=box(g,2.5,.1,3.0,M(0x4a525c,{map:woodT}),[s2*1.0,2.92,0]);r.rotation.z=-s2*.605;}
  box(g,1.2,1.5,.08,M(0xfff4e2),[0,.75,1.31]);for(const r of[.68,-.68]){const b=box(g,1.6,.09,.03,M(0xc8402f),[0,.75,1.37],0);b.rotation.z=r;}
  box(g,.5,.45,.06,M(0x23303a),[0,2.6,1.47]);box(g,.6,.06,.08,M(0xfff4e2),[0,2.33,1.48],0);return g;}
{const grs=ctex(1024,1024,(x,w,h)=>{x.fillStyle='#8fc65c';x.fillRect(0,0,w,h);speck(x,w,h,80,['#a5d670','#7db84e','#98cf64'],60,170,.12,.25);speck(x,w,h,1100,['#6aa640','#b9e384','#5b9836'],1.5,5,.25,.6);speck(x,w,h,30,['#c9b06a'],14,40,.08,.16);x.strokeStyle='rgba(60,110,40,.22)';x.lineWidth=3;for(let i=0;i<40;i++){const px=rnd()*w,py=rnd()*h;x.beginPath();x.moveTo(px,py);x.lineTo(px+(rnd()-.5)*10,py-14-rnd()*16);x.stroke();}},[7,7]);
 const gr=add(SV,new THREE.PlaneGeometry(90,70),M(0xffffff,{map:grs}),[0,0,0]);gr.rotation.x=-PI/2;gr.castShadow=false;
 const n0=SV.children.length;
 const KX=-2.5,KZ=-5.2,KR=2.3,wd=[0x8a5a2b,0x7a4a22,0x9b6a3c];
 for(let i=0;i<34;i++){const a=i/34*2*PI;if(a>.15&&a<.75)continue;const h=1.05+rnd()*.2,p=cyl(SV,.07,h,M(wd[i%3],{map:woodT}),[KX+Math.sin(a)*KR,h/2,KZ+Math.cos(a)*KR],1,.055);p.rotation.set((rnd()-.5)*.08,0,(rnd()-.5)*.08);}
 for(const y of[.45,.85]){const r=add(SV,new THREE.TorusGeometry(KR,.035,6,48,2*PI-.6),M(0x6b4226),[KX,y,KZ]);r.rotation.set(PI/2,0,PI/2-.75+PI);r.castShadow=false;}
 {const sg=G(SV,[KX+1.9,0,KZ+2.45]);cyl(sg,.05,1.5,M(0x6b4226),[0,.75,0],0);box(sg,1.35,.5,.06,M(0xfff4e2),[0,1.45,.02]);const tp=add(sg,new THREE.PlaneGeometry(1.25,.42),new THREE.MeshBasicMaterial({map:ctex(512,160,(x)=>{x.fillStyle='#fff4e2';x.fillRect(0,0,512,160);x.font='78px Anton';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#2a6f3c';x.fillText('RESEARCH FARM',256,86);})}),[0,1.45,.06]);tp.castShadow=false;sg.rotation.y=-.15;}
 barn(SV,3.3,-6.4,1,-.25);barn(SV,-6.6,-10.5,.85,.3,'#3f77b5');
 {const s=G(SV,[.4,0,-11.5]);cyl(s,.85,3.8,M(0xdfe5ea,{metalness:.3,roughness:.5}),[0,1.9,0]);sph(s,.85,M(0x9fb0c2,{metalness:.3,roughness:.5}),[0,3.8,0]).scale.y=.6;for(const y of[.9,1.9,2.9])cyl(s,.87,.07,M(0x8fa0b2),[0,y,0],0);}
 const n1=SV.children.length;tree(SV,-3.9,-8.8,1.25);tree(SV,5.9,-9.5,1.4,2.0);tree(SV,1.8,-15,1.5);pine(SV,-8.5,-15,1.7);pine(SV,9,-17,1.8);pine(SV,7.4,-12.5,1.3);tree(SV,3.6,-3.1,.8,1.4);pine(SV,-5.6,-5.2,1.1);
 const n2=SV.children.length;
 for(let i=0;i<15;i++){const x=-9+i*1.3;if(x>-5.2&&x<.4)continue;cyl(SV,.06,1.0,M(0xf4ead8,{map:woodT}),[x,.5,-3.6]);}
 for(const y of[.45,.85]){box(SV,3.8,.08,.05,M(0xf4ead8,{map:woodT}),[-7.1,y,-3.6]);box(SV,8.9,.08,.05,M(0xf4ead8,{map:woodT}),[4.9,y,-3.6]);}
 // hay bales, trough, milk cans, bushes
 const hayT=ctex(256,256,(c,w,h)=>{c.fillStyle='#e6c15a';c.fillRect(0,0,w,h);for(let i=0;i<500;i++){c.fillStyle=`rgba(${rnd()<.5?150:255},${rnd()<.5?110:235},70,${.3*rnd()})`;c.fillRect(rnd()*w,rnd()*h,2+rnd()*30,2);}},[2,1]);
 for(const[x,z,ry]of[[-.4,-7.4,.3],[.55,-7.7,-.2],[5.4,-4.4,.8]]){const b=cyl(SV,.48,.75,M(0xffffff,{map:hayT}),[x,.48,z]);b.rotation.set(0,ry,PI/2);}
 window.hayT=hayT;
 {const t=G(SV,[1.2,0,-4.3]);t.rotation.y=.25;box(t,1.5,.36,.5,M(0x7a4a22),[0,.3,0]);box(t,1.36,.04,.38,M(0x4fb4f2,{roughness:.2,emissive:0x2b8fd6,emissiveIntensity:.3}),[0,.47,0],0);for(const dx of[-.6,.6])box(t,.1,.3,.5,M(0x5b3b20),[dx,.12,0],0);}
 for(const[x,z]of[[2.25,-4.0],[2.55,-4.25]]){cyl(SV,.15,.42,M(0xc8ced6,{metalness:.5,roughness:.35}),[x,.21,z]);cyl(SV,.09,.12,M(0xaab3bd,{metalness:.5,roughness:.35}),[x,.47,z]);}
 window.farmOnly=[...SV.children.slice(n0,n1),...SV.children.slice(n2)];
 for(const[x,z,s]of[[-4.4,-3.2,1.2],[4.6,-1.6,1.1],[-1.3,-9.5,1.4],[6.5,-7,1.3],[-5.5,-6.6,1.2]]){const b=G(SV,[x,0,z]);b.scale.setScalar(s);for(let i=0;i<6;i++)sph(b,.26+rnd()*.14,M(i%2?0x4f9a3c:0x74bd52,{map:leafT}),[(rnd()-.5)*.7,.25+rnd()*.3,(rnd()-.5)*.4]);}
 for(let i=0;i<46;i++){const x=(rnd()-.5)*13,z=-9+rnd()*11.5;if(Math.abs(x)<2.4&&z>-2.6)continue;grass(SV,x,z,.7+rnd()*.6);}
 for(const[x,z,s]of[[-2.75,-1.3,1],[2.9,.2,.8],[-.2,-3.6,.7]]){const r=sph(SV,.3*s,M(0xb8aa94,{map:rockT}),[x,.12*s,z]);r.scale.set(1.3,.7,1);}
 // far: green hills, tree line, snow-capped mountain
 for(const[x,y,z,s,c]of[[-12,-3,-34,13,0x86bd58],[9,-4,-38,15,0x76ae4c],[0,-6,-46,18,0x9ccc68]]){const hm=add(SV,new THREE.SphereGeometry(s,32,16),M(c),[x,y,z]);hm.scale.set(1.6,.6,1);hm.castShadow=false;}
 for(let i=0;i<9;i++)(i%2?pine:tree)(SV,-16+i*4+rnd()*2,-24-rnd()*6,1.3+rnd()*.5);
 {const m=add(SV,new THREE.ConeGeometry(15,11,40),BM(0x8fa9cf,{fog:false}),[-9,5.2,-64]);m.castShadow=false;const cp=add(SV,new THREE.ConeGeometry(4.9,3.6,40),BM(0xffffff,{fog:false}),[-9,8.92,-63.9]);cp.castShadow=false;}
 const pathT=ctex(256,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(226,204,150,0)');g.addColorStop(.5,'rgba(226,204,150,.8)');g.addColorStop(1,'rgba(226,204,150,0)');x.fillStyle=g;x.fillRect(0,0,w,h);speck(x,w,h,160,['#c79552','#fff0cc'],2,6,.2,.5);});
 const pth=add(SV,new THREE.PlaneGeometry(2.6,16),new THREE.MeshStandardMaterial({map:pathT,transparent:true,roughness:.9,depthWrite:false}),[.4,.012,-2.5]);pth.rotation.set(-PI/2,0,.22);pth.castShadow=false;
 for(let i=0;i<70;i++){const x=(rnd()-.5)*13,z=-10+rnd()*11;if(Math.abs(x)<2.4&&z>-2.6)continue;const f=add(SV,new THREE.SphereGeometry(.035+rnd()*.02,8,6),M([0xfff3a0,0xffffff,0xffb3c7,0xffd24a][i%4]),[x,.1+rnd()*.12,z]);f.castShadow=false;add(SV,new THREE.CylinderGeometry(.006,.006,.14,4),M(0x3f8a3a),[x,.05,z]).castShadow=false;}
}
const birds=[0,1,2,3].map(i=>{const b=G(SV,[0,0,-26]);for(const s of[-1,1]){const w=add(b,new THREE.BoxGeometry(.5,.05,.05),new THREE.MeshBasicMaterial({color:0x3a3530,fog:false}),[s*.22,0,0]);w.rotation.z=s*.45;w.castShadow=false;b['w'+s]=w;}b.i=i;return b;});
// breathing room: everything behind the acting area sits further back, so characters are not pressed against the scenery
const BACK=2.6;SV.children.forEach(o=>{if(o.position.z<-2.2&&o.position.z>-40)o.position.z-=BACK;});
const sunS=glow(SV,0xfff3b0,7,[2.3,7.2,-30],false),sunC=add(SV,new THREE.CircleGeometry(.8,32),BM(0xfff6c8,{fog:false}),[2.3,7.2,-30.1]);sunC.castShadow=false;
const clouds=[];for(const[x,y,z,s]of[[-2.6,6.4,-14,1.6],[3.6,8.2,-18,2],[-5,9.5,-22,2.2],[.8,10.2,-20,1.6]]){const c=G(SV,[x,y,z]);c.scale.setScalar(s);for(const[dx,dy,r]of[[0,0,.3],[.3,.05,.24],[-.3,.02,.22],[.1,.15,.22]]){const m=add(c,new THREE.SphereGeometry(r,16,12),BM(0xffffff,{fog:false}),[dx,dy,0]);m.castShadow=false;}c.x0=x;clouds.push(c);}
const dust=G(scene);for(let i=0;i<30;i++){const d=glow(dust,0xfff3d0,.05+rnd()*.07,[0,0,0],false);d.material.opacity=.25+rnd()*.3;d.u=[rnd(),rnd(),rnd(),rnd()];}
const moon=add(SV,new THREE.CircleGeometry(.5,32),BM(0xfdf6d8),[-1.0,4.3,-9]);moon.castShadow=false;const moonG=glow(SV,0xfdf6d8,3.5,[-1.0,4.3,-8.9],false);
const tg=[].map(()=>{const g=G(SV);for(let i=0;i<5;i++)grass(g,(i-2)*.28,(rnd()-.5)*.2,1.25,6);return g;});
// foreground dressing near camera edges
const fg=G(SV);grass(fg,-2.6,2.4,1.2);grass(fg,2.7,2.2,1.2);grass(fg,-2.9,1.2,1.1);grass(fg,2.9,1.6,1.2);

// ---------- cow (dark study cows, paint bands, zebra)
const KK=BM(0x141414),WW=BM(0xffffff),STW=BM(0xffffff,{side:THREE.DoubleSide}),STB=BM(0x050505,{side:THREE.DoubleSide});
function bands(P,rx,ry,a,mat,zs,w,off=.014){return zs.map(z=>{const f=q=>Math.sqrt(Math.max(1-(q/a)**2,.02));const m=new THREE.Mesh(new THREE.CylinderGeometry(f(z+w/2),f(z-w/2),w,32,1,true),mat);m.rotation.x=PI/2;m.scale.set(rx+off,1,ry+off);m.position.z=z;P.add(m);return m;});}
const BZ=[...Array(9)].map((_,i)=>-.57+i*.1425);
function cow(col,pc,o={}){const g=G(scene),b=G(g,[0,.98,0]),c={g,b,legs:[]},dk=o.dark,zb=o.zebra;
  blob(b,.5,col,[0,0,0],[.84,.8,1.42]);
  if(!dk&&!zb)for(const[p,s]of[[[.34,.1,.22],[.5,.9,1.2]],[[-.34,.12,-.2],[.5,1,1.3]],[[.1,.33,-.3],[1.2,.4,1.2]],[[-.2,.3,.35],[1,.45,.9]]])blob(b,.2,pc,p,s,0);
  if(!zb)blob(b,.13,0xffb3a6,[0,-.38,-.3],[1,.7,1.1]);
  for(const[x,z]of[[-.2,.42],[.2,.42],[-.2,-.42],[.2,-.42]]){const l=G(b,[x,-.28,z]);add(l,new THREE.CylinderGeometry(.036,.036,.62,10),KK,[0,-.31,0]);add(l,new THREE.BoxGeometry(.11,.09,.14),KK,[0,-.655,.02]);c.legs.push(l);}
  const h=c.head=G(b,[0,.3,.74]);blob(h,.26,col,[0,0,0],[1,1.05,1.05]);blob(h,.17,zb?0x4a4441:0xffb3a6,[0,-.12,.2],[1.15,.75,.8],0);
  for(const s of[-1,1]){if(!zb)blob(h,.022,KK,[s*.07,-.1,.335],[1,1.4,.5],0);if(dk)blob(h,.066,WW,[s*.115,.07,.222],[1,1.3,.6],0);const e=blob(h,.045,KK,[s*.115,.07,dk?.262:.235],[1,1.3,.6],0);blob(e,.014,WW,[.012,.016,.04],[1,1,1],0);
    const er=blob(h,.1,pc,[s*.31,.1,-.03],[1.3,.55,.4]);er.rotation.z=-s*.35;if(!zb){const hn=add(h,new THREE.ConeGeometry(.045,.2,10),BM(0xfff1c8),[s*.15,.3,-.02],new THREE.ConeGeometry(.045+.03,.26,10));hn.rotation.z=-s*.5;}}
  if(!dk&&!zb)blob(h,.1,pc,[.1,.2,.1],[1,.5,1],0);
  c.brow=[-1,1].map(s=>{const m=add(h,new THREE.BoxGeometry(.1,.03,.02),dk?BM(0xfff1c8):KK,[s*.115,.185,.27]);m.rotation.z=s*.4;return m;});
  const t=c.tail=G(b,[0,.2,-.7]);add(t,new THREE.CylinderGeometry(.022,.022,.52,8),KK,[0,-.26,-.03]);blob(t,.065,zb?0x141414:dk?0xfff1c8:pc,[0,-.55,-.03],[1,1.5,1],0);
  c.sw=bands(b,.42,.40,.71,STW,BZ,.075);c.sb=bands(b,.42,.40,.71,STB,BZ,.075,.016);
  if(zb){bands(h,.26,.273,.273,STB,[-.17,-.04,.09],.05,.012);}
  return c;}
function cset(c,x,z,ry,o={}){const{walk=0,ph:pz=0,graze=0,look=0,st=0,sb=0,sc=1,y=0,brow=0,t=0,flick=0,stamp=0,hz=0}=o;c.g.visible=true;c.g.position.set(x,y+(walk?.02*Math.abs(Math.sin(pz*2)):0),z);c.g.rotation.set(0,ry,0);c.g.scale.setScalar(sc);
  c.legs.forEach((l,i)=>l.rotation.x=walk*.5*Math.sin(pz+(i%3?PI:0)));if(stamp){c.legs[0].rotation.x=-.9*Math.max(0,Math.sin(t*11));c.legs[3].rotation.x=.7*Math.max(0,Math.sin(t*11+2));}
  c.head.rotation.set(graze*.95,look,hz);c.head.position.y=.3-graze*.3;c.head.position.z=.74+graze*.06;c.tail.rotation.z=(flick?1.15:.35)*Math.sin(t*(flick?15:4)+x);
  c.sw.forEach((m,i)=>m.visible=st*9>i+.5);c.sb.forEach((m,i)=>m.visible=sb*9>i+.5);c.brow.forEach(m=>m.visible=!!brow);}
const cows=[0x403b38,0x3b3634,0x443f3b,0x3d3835,0x413c39,0x39342f].map(c=>cow(c,0x5a5450,{dark:1})),zeb=cow(0xffffff,0xffffff,{zebra:1});
const HOME=[[1.5,-6.6,1.9],[-1.9,-7.0,-1.7],[-3.0,-8.0,1.2],[-2.0,-8.8,-2.2],[2.7,-6.0,2.5],[4.4,-7.0,-1.2]];
// ---------- flies
const FO=BM(0xffffff,{side:THREE.BackSide});
const flies=[...Array(34)].map(()=>{const g=G(scene);const bd=new THREE.Mesh(new THREE.SphereGeometry(.036,10,8),KK);bd.add(new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),FO));g.add(bd);g.w=[-1,1].map(s=>{const w=new THREE.Mesh(new THREE.CircleGeometry(.04,10),BM(0xd8efff,{side:THREE.DoubleSide}));w.position.set(s*.04,.035,0);w.scale.set(1,.6,1);g.add(w);return w;});return g;});
function swarm(t,i0,n,cx,cy,cz,o={}){const{r=.75,flee=0,sc=1}=o;for(let j=0;j<n;j++){const i=i0+j,f=flies[i],a=i*2.399+t*(1.6+(i%5)*.45),rr=r*(.6+.4*Math.sin(i*1.3+t*1.7))*(1+flee*3.2);
  f.visible=true;f.position.set(cx+Math.cos(a)*rr,cy+.42*Math.sin(i*1.7+t*2.3)+flee*(1.4+.2*(i%4)),cz+Math.sin(a)*rr*.6);f.scale.setScalar(sc);const fl=.5+.5*Math.sin(t*40+i);f.w[0].rotation.z=.6*fl;f.w[1].rotation.z=-.6*fl;}}
// big fly for the diagram
const spiralT=ctex(128,128,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,128,128);x.strokeStyle='#141414';x.lineWidth=9;x.beginPath();for(let a=0;a<19;a+=.1){const r=a*3.1;x.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r);}x.stroke();});
const bf=G(scene);{const bd=add(bf,new THREE.SphereGeometry(.2,20,16),BM(0x34343e),[0,0,0],new THREE.SphereGeometry(.235,20,16));bd.scale.set(1,.92,1);
  bf.w=[-1,1].map(s=>{const w=G(bf,[s*.14,.14,-.06]);const a=add(w,new THREE.CircleGeometry(.215,20),KK,[s*.16,.06,-.01]);a.scale.set(1,.55,1);const b=add(w,new THREE.CircleGeometry(.19,20),BM(0xdff1ff),[s*.16,.06,0]);b.scale.set(1,.5,1);return w;});
  bf.eyes=[-1,1].map(s=>{const e=G(bf,[s*.095,.06,.185]);add(e,new THREE.CircleGeometry(.1,24),KK,[0,0,0]);e.n=add(e,new THREE.CircleGeometry(.082,24),BM(0xe53935),[0,0,.004]);add(e.n,new THREE.CircleGeometry(.028,12),WW,[.025,.028,.004]);e.sp=add(e,new THREE.CircleGeometry(.086,24),new THREE.MeshBasicMaterial({map:spiralT}),[0,0,.008]);return e;});
  bf.sm=add(bf,new THREE.TorusGeometry(.045,.012,6,12,PI),KK,[0,-.07,.2]);bf.sm.rotation.z=PI;bf.op=add(bf,new THREE.CircleGeometry(.035,14),KK,[0,-.09,.2]);
  for(const s of[-1,1])for(const z of[-.05,.06]){const l=add(bf,new THREE.CylinderGeometry(.012,.012,.14,6),KK,[s*.1,-.22,z]);l.rotation.z=s*.3;}
  bf.traverse(o=>{o.castShadow=false;});}
function bfset(t,dizzy,still){bf.eyes.forEach((e,i)=>{e.sp.visible=!!dizzy;e.n.visible=!dizzy;e.sp.rotation.z=-t*9*(i?1:-1);});bf.sm.visible=!dizzy;bf.op.visible=!!dizzy;const fl=still?.15:Math.sin(t*45);bf.w.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.25+.35*fl));}

// =================== characters ===================
const koji=man({shirt:0xf4f7fb,belt:0x2a9d5c,hat:'cap',hatC:0x2a9d5c}),doubt=man({shirt:0x8e5bd0,belt:0x3a2414,hat:'straw',hatC:0xe8d9a0,must:1});
{const F=koji.B.head.children[1];for(const s of[-1,1]){const r=add(F,new THREE.TorusGeometry(.066,.013,8,20),KK,[s*.09,.035,.262]);r.castShadow=false;}const br=add(F,new THREE.BoxGeometry(.05,.014,.01),KK,[0,.045,.262]);br.castShadow=false;}
function mkcan(hand,body,band,capc){const g=G(hand);cyl(g,.075,.26,M(body,{metalness:.2,roughness:.45}),[0,-.13,0]);cyl(g,.079,.1,BM(band),[0,-.13,0],0);cyl(g,.035,.06,M(capc),[0,-.29,0]);g.tip=G(g,[0,-.33,0]);return g;}
const sprayW=mkcan(koji.B.hR,0xffffff,0x4fb4f2,0xffffff),sprayB=mkcan(koji.B.hR,0x2a2a2a,0x8a8a8a,0x141414),pest=mkcan(doubt.B.hR,0x3fae4a,0xffd24a,0xe53935),pestK=mkcan(koji.B.hL,0x3fae4a,0xffd24a,0xe53935);
const clip=G(koji.B.hL);{box(clip,.3,.4,.03,M(0x8a5a2b),[0,-.05,.08]);box(clip,.25,.32,.01,BM(0xffffff),[0,-.06,.1],0);for(let i=0;i<4;i++)box(clip,.17,.02,.01,BM(0x555555),[0,.04-i*.06,.107],0);box(clip,.1,.04,.03,M(0xaab3bd),[0,.14,.1],0);clip.rotation.set(-1.2,PI,0);}
const trophy=G(koji.B.hR);{const gd=M(0xffc93c,{metalness:.5,roughness:.3,emissive:0x8a5a00,emissiveIntensity:.5});cyl(trophy,.07,.07,gd,[0,-.06,0]);cyl(trophy,.02,.14,gd,[0,-.16,0]);cyl(trophy,.13,.2,gd,[0,-.33,0],1,.06);for(const s of[-1,1]){const hd=add(trophy,new THREE.TorusGeometry(.07,.016,8,14,PI),gd,[s*.11,-.33,0]);hd.rotation.z=-s*PI/2;}}
const mcan=G(scene);{cyl(mcan,.2,.55,M(0xc8ced6,{metalness:.5,roughness:.35}),[0,.275,0]);cyl(mcan,.12,.16,M(0xaab3bd,{metalness:.5,roughness:.35}),[0,.63,0]);mcan.drop=blob(mcan,.05,0xffffff,[0,1.05,0],[.85,1.25,.85]);textPlane(mcan,'MILK',.15,'#2a6fdb',[0,.3,.203],'#ffffff');}
const hay=G(scene);{const b=cyl(hay,.42,.7,M(0xffffff,{map:window.hayT}),[0,.42,0]);b.rotation.set(0,.5,PI/2);}
// thought bubble with zebra stripes
const tb=G(SV);{const o=add(tb,new THREE.CircleGeometry(.66,40),BM(0x1a1410),[0,0,-.01]);o.scale.set(1.34,.82,1);const w=add(tb,new THREE.CircleGeometry(.63,40),BM(0xffffff),[0,0,0]);w.scale.set(1.36,.82,1);
 for(const[x,y,r]of[[-.62,-.62,.1],[-.82,-.82,.06]]){add(tb,new THREE.CircleGeometry(r+.025,20),BM(0x1a1410),[x,y,-.01]);add(tb,new THREE.CircleGeometry(r,20),BM(0xffffff),[x,y,0]);}
 for(let i=0;i<5;i++){const b=add(tb,new THREE.BoxGeometry(.11,.62-.12*Math.abs(i-2),.01),KK,[(i-2)*.25,0,.02]);b.rotation.z=-.2;}
 tb.traverse(o=>{o.castShadow=o.receiveShadow=false;if(o.material){o.material=o.material.clone();o.material.depthTest=false;o.renderOrder=30+o.position.z*100;}});}
// diagram arrows + sparkles + puffs
const UP=new THREE.Vector3(0,1,0);
function arrow(col){const g=G(scene),m=new THREE.MeshBasicMaterial({color:col,depthTest:false}),k_=new THREE.MeshBasicMaterial({color:0x141414,depthTest:false});
  const so=new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,1,10),k_),s=new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,1,10),m),ho=new THREE.Mesh(new THREE.ConeGeometry(.15,.3,14),k_),h=new THREE.Mesh(new THREE.ConeGeometry(.105,.22,14),m);so.renderOrder=24;ho.renderOrder=24;s.renderOrder=25;h.renderOrder=25;g.add(so,s,ho,h);
  g.set=(A,B,p)=>{g.visible=p>.2;const a=new THREE.Vector3(...A),d=new THREE.Vector3(...B).sub(a),len=d.length()*p;d.normalize();const q=new THREE.Quaternion().setFromUnitVectors(UP,d);for(const x of[so,s]){x.quaternion.copy(q);x.scale.y=Math.max(len-.2,.001);x.position.copy(a).addScaledVector(d,(len-.2)/2);}for(const x of[ho,h]){x.quaternion.copy(q);x.position.copy(a).addScaledVector(d,len-.12);}};return g;}
const arr=[arrow(0xe53935),arrow(0xe53935)];
const spk=[0,1,2,3,4,5].map(()=>glow(SV,0xffffff,.25,[0,0,0]));
const puffs=[0,1,2,3,4,5,6,7].map(()=>{const p=blob(SV,.16,0xeed9a8,[0,0,0],[1,1,1],0);p.castShadow=false;return p;});
const xmark=G(scene);for(const r of[.78,-.78]){const o=add(xmark,new THREE.BoxGeometry(.78,.19,.02),new THREE.MeshBasicMaterial({color:0x141414,depthTest:false}),[0,0,0]);o.rotation.z=r;o.renderOrder=26;const b=add(xmark,new THREE.BoxGeometry(.7,.12,.02),new THREE.MeshBasicMaterial({color:0xe53935,depthTest:false}),[0,0,.01]);b.rotation.z=r;b.renderOrder=27;o.castShadow=b.castShadow=false;}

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
function labels(t){for(const o of L){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(${o.rot+(o.wob?4*Math.sin(t*9+o.a):0)}deg)`;}}

// =================== timeline ===================
for(const w of words)if(w.e-w.s>.6&&w.w.length<6)w.s=w.e-.35;
const FIN=words[words.length-1].e+.7;
const dream=document.createElement('div');dream.style.cssText='position:absolute;inset:0;pointer-events:none;display:none;background:radial-gradient(ellipse 80% 52% at 50% 43%,rgba(255,255,255,0) 66%,rgba(255,255,255,.97) 100%)';ui.prepend(dream);
const S={hook2:ph('and half'),farms:ph('On farms'),allday:ph('All day'),shake:ph('shake their'),flick:ph('and flick'),eat:ph('They eat'),milk:ph('They make'),pest:ph('The usual'),japan:ph('In Japan'),zeb:ph('Zebras barely'),stripes:ph('Scientists think'),whatif:ph('So what'),six:ph('His team'),white:ph('Some got white'),blk:ph('Some got black'),noth:ph('Some got nothing'),joke:ph('People thought'),count:ph('Then they'),plain:ph('Plain cows'),bs:ph('Black stripes',1),zc:ph('Zebra cows'),calm:ph('And they stamped'),why:ph('Why'),land:ph('To land'),scr:ph('Stripes seem'),miss:ph('It comes'),nochem:ph('No chemicals'),just:ph('Just paint'),later:ph('Six years'),laugh:ph('for science'),end:ph('All thanks')};
for(const n in S)S[n]-=.06;S.hook2-=.04;
const T={half:ph('half'),dis:ph('disappeared'),stamp:ph('stamp'),eat:ph('eat less'),grow:ph('They grow'),lmilk:ph('less milk'),pest:ph('pesticide'),res:ph('researcher'),stranger:ph('stranger'),bitten:ph('barely'),str1:ph("it's the"),cowhad:ph('had stripes'),six:ph('six'),wst:ph('white stripes'),zeb2:ph('like a zebra')+.45,bst:ph('black stripes'),nothing:ph('nothing'),joke:ph('joke'),covered:ph('Covered'),same:ph('Just the same'),about:ph('About'),far:ph('far less'),slow:ph('slow down'),down:ph('down'),scramble:ph('scramble'),too:ph('too fast'),misses:ph('misses'),won:ph('won'),ig:ph('Ig'),laugh:ph('laugh'),then:ph('then think'),think:ph('think',1),zebra3:ph('zebra',2)};
label('TRUE STORY',50,9,120,.1,S.hook2-.05);label('HALF THE FLIES: GONE',50,10,96,T.half-.1,S.farms-.05,'gbadge',-3);
label('BITING FLIES',50,10,120,S.farms+.25,S.allday-.05,'badge');
label('STAMP!',70,24,120,T.stamp-.05,S.shake-.05,'ha',-8).wob=1;
label('EATS LESS',66,11,104,T.eat-.05,S.milk-.05,'red',4);label('GROWS SLOWER',62,20.5,100,T.grow+.1,S.milk-.05,'red',-3);label('LESS MILK',50,11,120,T.lmilk-.1,S.pest-.05,'red',-4);
label('PESTICIDE',50,10,130,T.pest-.15,S.japan-.05,'badge');
label('JAPAN',50,9,130,S.japan+.1,T.res-.08,'badge');label('TOMOKI KOJIMA · RESEARCHER',50,9,84,T.res,T.stranger-.1);
label('ZEBRA',50,12,130,S.zeb+.15,S.stripes-.05);label('THE STRIPES?',50,12,120,T.str1-.1,S.whatif-.05,'red',-3);
label('?',72,14,230,T.cowhad-.35,S.six-.05,'ha',8).wob=1;
label('6 BLACK COWS',50,10,120,T.six-.1,S.white-.05);
label('WHITE STRIPES',50,10,112,T.wst-.1,S.blk-.05);label('BLACK STRIPES',50,10,112,T.bst-.1,S.noth-.05);label('NOTHING',50,11,125,T.nothing-.1,S.joke-.05);
label('HA!',30,13,170,T.joke-.5,S.count-.05,'ha',-10).wob=1;label('HA HA!',24,24,130,T.joke-.25,S.count-.05,'ha',8).wob=1;
const lC=label('COUNT: |',50,10,104,S.count+.3,S.plain-.05);
label('PLAIN',50,9,120,S.plain+.1,S.bs-.05);label('COVERED!',50,18.5,104,T.covered-.05,S.bs-.05,'badge',4);
label('BLACK STRIPES',50,9,104,S.bs+.1,S.zc-.05);label('JUST THE SAME',50,18.5,96,T.same-.05,S.zc-.05,'badge',4);
label('ZEBRA STRIPES',50,9,104,S.zc+.1,S.calm-.05);label('ABOUT HALF',50,18.5,104,T.about-.05,S.calm-.05,'gbadge',4);
label('CALM',30,13,130,T.far-.6,S.why-.05,'gbadge',-5);
label('???',70,13,170,S.why+.1,S.land-.05,'ha',-6).wob=1;
label('SLOWS DOWN…',50,9,104,T.slow-.1,S.scr-.05);label('LANDS',68,19,104,T.down-.05,S.scr-.05,'badge',4);
label('?!',70,13,200,T.scramble-.05,S.miss-.05,'ha',8).wob=1;
label('TOO FAST',50,9,112,T.too-.1,S.nochem-.05,'red',-3);label('MISS!',66,20,170,T.misses,S.nochem-.05,'ha',-6).wob=1;
label('NO CHEMICALS',50,9,110,S.nochem+.08,S.later-.05,'red',-4);label('JUST PAINT',50,18.5,110,S.just+.08,S.later-.05,'green',4);
label('6 YEARS LATER',50,9,112,S.later+.08,T.won-.1);label('IG NOBEL PRIZE · 2025',50,9,88,T.ig-.1,S.laugh-.05,'gbadge',-3);
label('HA HA!',72,11,150,T.laugh-.3,T.then-.08,'ha',8).wob=1;label('HMM…',70,11,130,T.then,S.end-.05,'#222',5);
label('FOLLOW FOR MORE',50,10,112,T.zebra3+.3,FIN+1,'#fff');

function cam(a,b=a,x=0,t=0,dr=.04){const c=a.map((v,i)=>lerp(v,b[i],x));camera.position.set(c[0]+Math.sin(t*.7)*dr,c[1]+Math.cos(t*.55)*dr*.7,c[2]);camera.lookAt(c[3],c[4],c[5]);}
const K=koji,D=doubt,people=[koji,doubt],handProps=[sprayW,sprayB,pest,pestK,clip,trophy];
const idle=(t,p=0)=>.012*Math.sin(t*3+p);
const spark=(t,pts,o=1)=>pts.forEach(([x,y,z],i)=>{const s=spk[i];s.visible=true;s.position.set(x,y,z);s.material.opacity=o*(.5+.5*Math.sin(t*9+i*2));s.scale.setScalar(.3*(1+.4*Math.sin(t*9+i*2)));});
const puff=(t,x,z,dir)=>puffs.forEach((p,i)=>{const u=(t*1.6+i/8)%1;p.visible=true;p.position.set(x-dir*u*.9,.12+u*.35,z+(i%3-1)*.12);p.scale.setScalar(.4+u*.9);});
const wp=o=>{o.updateWorldMatrix(true,false);o.getWorldPosition(V);return[V.x,V.y,V.z];};
const mist=(t,A,B,col,n=7)=>puffs.slice(0,n).forEach((p,i)=>{const u=(t*2.2+i/n)%1;p.visible=true;p.material.color.set(col);p.position.set(lerp(A[0],B[0],u),lerp(A[1],B[1],u)+.07*Math.sin(i*2.1),lerp(A[2],B[2],u)+(i%3-1)*.05);p.scale.setScalar(.22+u*.75);});
const FOV=44,RV=PI,SIDE=PI/2;

function update(t){
  people.forEach(p=>{p.g.visible=false;p.g.scale.setScalar(1);});handProps.forEach(p=>p.visible=false);zeb.g.visible=false;bf.visible=false;mcan.visible=false;hay.visible=false;tb.visible=false;arr.forEach(a=>a.visible=false);spk.forEach(s=>s.visible=false);puffs.forEach(p=>{p.visible=false;p.material.color.set(0xd9cfa0);});flies.forEach(f=>f.visible=false);xmark.visible=false;fg.visible=true;dream.style.display='none';
  const P=t<S.farms||t>=S.joke;
  cows.forEach((c,i)=>cset(c,HOME[i][0],HOME[i][1],HOME[i][2],{graze:.5+.5*Math.sin(t*.9+i*2),st:P&&i<2?1:0,sb:P&&(i===2||i===3)?1:0,t}));cows.forEach(c=>c.g.visible=t<S.six);{const dr=t>=S.zeb&&t<S.whatif;farmOnly.forEach(o=>o.visible=!dr);}
  fade.style.opacity=0;env('day');camera.fov=FOV;camera.updateProjectionMatrix();BLUR=.8;NIGHT=0;
  clouds.forEach((c,i)=>c.position.x=c.x0+t*.05*(i%2?1:-1));birds.forEach(b=>{b.position.set(-9+((t*.55+b.i*4.3)%18),9.5+b.i*.7+.3*Math.sin(t+b.i),-26-b.i);const f=.45+.35*Math.sin(t*7+b.i);b['w-1'].rotation.z=-f;b.w1.rotation.z=f;});const fr=x=>x-Math.floor(x);dust.children.forEach((d,i)=>{d.position.set(-2.6+5.2*fr(d.u[0]+t*.012*(i%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),-1.2+4*d.u[2]);});sunS.scale.setScalar(5+.2*Math.sin(t*2));
  const [c0,c1,c2,c3,c4,c5]=cows;
  if(t<S.hook2){ // ---- hook a: the finished trick, a zebra cow
    cset(c0,.5,-.1,.6,{st:1,y:.05*Math.abs(Math.sin(t*7)),t});
    put(K,-.8,0,1.1,.5);sprayW.visible=true;expr(K,'joy');pose(K,{aR:[2.4,0,.3],aL:[.2,0,0],y:idle(t)+.05*Math.abs(Math.sin(t*8))});
    spark(t,[[-.15,1.8,.8],[1.25,1.65,.8],[.5,.5,.9]]);
    cam([0,1.5,7.0,0,1.28,0],[0,1.45,6.5,0,1.25,0],k(t,0,S.hook2),t);CAPY=77;
  }else if(t<S.farms){ // ---- hook b: flies leave
    const fl=k(t,T.half-.1,T.dis+.45);cset(c0,0,0,SIDE-.4,{st:1,t});
    swarm(t,0,6,0,1.4,.3,{r:.85});swarm(t,6,9,0,1.5,.3,{r:.9,flee:fl});
    cam([0,1.3,6.9,0,1.05,0],[0,1.3,6.5,0,1.05,0],k(t,S.hook2,S.farms),t);CAPY=77;
  }else if(t<S.allday){ // ---- on farms, biting flies
    const u=k(t,S.farms,S.allday);cset(c4,.45,-.6,.5,{brow:1,flick:1,look:.3*Math.sin(t*6),t});swarm(t,0,16,.45,1.3,-.3,{r:.85});
    put(D,-.5,0,2.2,.7);expr(D,'sad');pose(D,{aR:[.5,.4,2.3],aL:[.5,.4,2.3],hx:.05,hy:.25,y:idle(t)});
    cam([0,1.75,7.6,.1,1.3,0],[0,1.7,7.1,.1,1.3,0],u,t);CAPY=75;
  }else if(t<S.shake){ // ---- stamp
    cset(c4,-.3,0,SIDE-.45,{stamp:1,brow:1,y:.03*Math.abs(Math.sin(t*11)),t});swarm(t,0,12,-.1,.65,.35,{r:.7});puff(t,.4,.55,-1);
    cam([0,1.15,6.9,0,.85,0],[0,1.1,6.5,0,.85,0],k(t,S.allday,S.shake),t);CAPY=79;
  }else if(t<S.flick){ // ---- shake their heads
    cset(c4,0,0,.15,{look:.55*Math.sin(t*17),brow:1,t});swarm(t,0,9,.1,1.5,.95,{r:.5});
    cam([0,1.5,4.7,0,1.35,.5],[0,1.5,4.4,0,1.35,.5],k(t,S.shake,S.flick),t,.02);CAPY=80;
  }else if(t<S.eat){ // ---- flick their tails
    cset(c4,.05,0,RV+.85,{flick:1,brow:1,look:.5,t});swarm(t,0,10,.25,1.05,.85,{r:.5});
    cam([0,1.3,6.3,0,.98,0],[0,1.25,5.9,0,.98,0],k(t,S.flick,S.eat),t);CAPY=79;
  }else if(t<S.milk){ // ---- eat less, grow slower
    const u=k(t,S.eat,S.milk);cset(c4,-.45,-.1,.75,{graze:.2,look:-.55,t});swarm(t,0,10,-.4,1.4,.1,{r:.7});hay.visible=true;hay.position.set(.72,0,.2);hay.scale.setScalar(.8);
    cam([0,1.45,7.0,0,1.1,0],[0,1.4,6.5,0,1.1,0],u,t);CAPY=78;
  }else if(t<S.pest){ // ---- less milk
    cows.forEach(c=>c.g.visible=false);put(D,-.3,0,1.2,.4);expr(D,'sad');pose(D,{aR:[.3,.5,.4],aL:[.2,0,0],hx:.25,hy:.3,y:idle(t)});mcan.visible=true;mcan.position.set(.6,0,1.3);mcan.drop.visible=false;
    cam([.12,1.35,6.0,.15,1.05,1.2],[.12,1.3,5.6,.15,1.05,1.2],k(t,S.milk,S.pest),t);CAPY=64;
  }else if(t<S.japan){ // ---- the usual fix: pesticide
    const u=k(t,S.pest,S.japan);put(D,-.75,0,.9,1.05);pest.visible=true;expr(D,'focus');pose(D,{aR:[.25,1.35,.2],aL:[.2,0,0],lean:.08,y:idle(t)});
    cset(c4,.62,-.2,.8,{brow:1,look:-.5,t});swarm(t,0,10,.45,1.75,0,{r:.55});mist(t,wp(pest.tip),[.3,1.8,.1],0x9be08a);
    cam([.05,1.6,7.3,.05,1.2,0],[.05,1.55,6.9,.05,1.2,0],u,t);CAPY=78;
  }else if(t<S.zeb){ // ---- Kojima has a stranger idea
    cows.forEach(c=>c.g.visible=false);const id=t>=T.stranger;put(K,-.1,0,1.3,.12);expr(K,id?'joy':'focus');pose(K,id?{aR:[.3,2.7,.3],aL:[.2,0,0],hx:-.12,y:idle(t)+.05*bump(t,T.stranger,T.stranger+.4)}:{aR:[.25,1.2,2.2],aL:[.2,.3,1.2],hx:.05,hz:.1,y:idle(t)});
    tb.visible=id;tb.position.set(.42,2.78+.02*Math.sin(t*3),1.3);tb.scale.setScalar(Math.max(pop(t,T.stranger,.3),.001)*.5);
    cam([0,1.85,5.6,.05,1.95,1.3],[0,1.9,5.2,.1,2.0,1.3],k(t,S.japan,S.zeb),t);CAPY=74;
  }else if(t<S.stripes){ // ---- zebras barely get bitten (imagined)
    dream.style.display='block';cows.forEach(c=>c.g.visible=false);cset(zeb,0,0,SIDE-.45,{sb:1,t});swarm(t,0,10,0,1.35,.3,{r:1.2,flee:.22+.2*Math.sin(t*5)});
    cam([0,1.3,6.8,0,1.05,0],[0,1.3,6.4,0,1.05,0],k(t,S.zeb,S.stripes),t);CAPY=78;
  }else if(t<S.whatif){ // ---- it's the stripes
    dream.style.display='block';cows.forEach(c=>c.g.visible=false);cset(zeb,0,0,SIDE-.45,{sb:1,t});
    arr[0].set([-.3,2.1,.6],[-.05,1.45,.5],k(t,T.str1-.25,T.str1+.1));arr[1].set([.8,2.1,.6],[.45,1.45,.5],k(t,T.str1-.1,T.str1+.25));
    cam([.22,1.3,5.0,.22,1.15,0],[.22,1.25,4.6,.22,1.15,0],k(t,S.stripes,S.whatif),t);CAPY=80;
  }else if(t<S.six){ // ---- what if a cow had stripes too?
    const im=t>=T.cowhad-.4;cset(c0,.5,-.1,.6,{st:im&&Math.sin(t*9)>-.3?1:0,t});
    put(K,-.8,0,1.1,.7);expr(K,im?'wow':'focus');pose(K,im?{aR:[.3,1.5,.2],aL:[.2,0,0],y:idle(t)}:{aR:[.25,1.2,2.2],aL:[.2,.3,1.2],hz:.1,y:idle(t)});
    cam([.1,1.55,7.3,.1,1.28,0],[.1,1.5,6.9,.1,1.25,0],k(t,S.whatif,S.six),t);CAPY=77;
  }else if(t<S.white){ // ---- six black cows
    cows.forEach((c,i)=>cset(c,(i%3-1)*1.1+(i>2?.55:-.25),i>2?-2.6:0,.08*(i%2?1:-1),{y:.09*bump(t,T.six-.1+i*.13,T.six+.25+i*.13),t}));
    cam([.15,3.3,8.8,.15,.95,-1.0],[.15,3.2,8.4,.15,.95,-1.0],k(t,S.six,S.white),t);CAPY=81;
  }else if(t<S.blk){ // ---- white stripes, sprayed on
    const u=k(t,S.white,S.blk),p=k(t,T.wst-.1,T.zeb2);cset(c0,.42,0,SIDE-.6,{st:p,t});
    put(K,-.98,0,.7,1.2);sprayW.visible=true;expr(K,p<1?'focus':'joy');pose(K,{aR:[.25,1.35+.08*Math.sin(t*9),.2],aL:[.2,0,0],lean:.08,y:idle(t)});
    if(p<1)mist(t,wp(sprayW.tip),[lerp(-.1,.9,p),1.2,.4],0xffffff,6);else spark(t,[[-.2,1.6,.6],[1.0,1.6,.6],[.4,.5,.7]]);
    cam([-.05,1.4,7.1,-.05,1.12,0],[.0,1.3,6.5,.0,1.08,0],u,t);CAPY=78;
  }else if(t<S.noth){ // ---- black stripes
    const p=cl(pop(t,T.bst-.15,.35));cset(c2,-.55,0,-(SIDE-.6),{sb:p,t});put(K,.84,0,.7,-1.2);sprayB.visible=true;expr(K,'happy');pose(K,{aL:[.2,0,0],aR:[.25,1.35,.2],lean:.08,y:idle(t)});
    if(t<T.bst+.35)mist(t,wp(sprayB.tip),[.05,1.2,.4],0x2a2a2a,5);
    cam([0,1.35,6.7,0,1.1,0],[0,1.35,6.4,0,1.1,0],k(t,S.blk,S.noth),t);CAPY=78;
  }else if(t<S.joke){ // ---- nothing
    cset(c4,0,0,.1,{hz:.2*Math.sin(t*4),t});cam([0,1.45,5.5,0,1.2,0],[0,1.45,5.1,0,1.2,0],k(t,S.noth,S.joke),t);CAPY=81;
  }else if(t<S.count){ // ---- people thought it was a joke
    const bob=Math.abs(Math.sin(t*11))*.06;cset(c0,-.6,-.6,.55,{st:1,t});
    put(D,.62,0,1.25,-.4);expr(D,'laugh');pose(D,{aR:[.4,.5,1.7],aL:[.4,.5,1.7],hx:-.2+.1*Math.sin(t*11),lean:-.15,y:bob});
    cam([-.05,1.5,6.9,-.05,1.3,0],[-.05,1.5,6.5,-.05,1.3,0],k(t,S.joke,S.count),t);CAPY=77;
  }else if(t<S.plain){ // ---- counting every fly
    put(K,-.3,0,1.4,.3);clip.visible=true;expr(K,'focus');pose(K,{aL:[.2,.5,1.3],aR:[.3,.9+.1*Math.sin(t*10),1.5],hx:.18,y:idle(t)});
    cset(c0,1.2,-1.7,-.6,{st:1,t});swarm(t,0,7,1.15,1.4,-1.5,{r:.7});
    lC.e.textContent='COUNT: '+'|'.repeat(1+Math.floor(cl((t-S.count-.3)/(S.plain-S.count-.3))*11));
    cam([0,1.75,6.3,.1,1.6,1.4],[0,1.75,5.9,.1,1.6,1.4],k(t,S.count,S.plain),t);CAPY=80;
  }else if(t<S.bs){ // ---- plain cows: covered in flies
    cset(c4,0,0,.7,{brow:1,flick:1,stamp:1,t});swarm(t,0,22,0,1.2,.15,{r:.95});cam([0,1.4,6.9,0,1.1,0],[0,1.35,6.4,0,1.1,0],k(t,S.plain,S.bs),t);CAPY=79;
  }else if(t<S.zc){ // ---- black stripes: just the same
    cset(c2,0,0,-.7,{sb:1,brow:1,flick:1,stamp:1,t});swarm(t,0,22,0,1.2,.15,{r:.95});cam([.3,1.6,6.0,.1,1.15,0],[.25,1.55,5.7,.1,1.15,0],k(t,S.bs,S.zc),t);CAPY=80;
  }else if(t<S.calm){ // ---- zebra cows: about half
    const fl=k(t,S.zc+.15,T.about-.15);cset(c0,0,0,SIDE-.5,{st:1,y:.05*bump(t,T.about,T.about+.4),t});swarm(t,0,11,0,1.25,.15,{r:.95});swarm(t,11,11,0,1.25,.15,{r:.95,flee:fl});
    if(fl>.6)spark(t,[[-.75,1.65,.6],[.8,1.6,.6],[0,.5,.7]]);
    cam([0,1.3,7.1,0,1.02,0],[0,1.25,6.6,0,1.02,0],k(t,S.zc,S.calm),t);CAPY=78;
  }else if(t<S.why){ // ---- stamped and flicked far less
    cset(c0,-.62,.4,.55,{st:1,graze:.75+.2*Math.sin(t*3),t});swarm(t,0,3,-.5,1.6,.5,{r:.8});
    cset(c4,1.3,-2.7,-.5,{stamp:1,flick:1,brow:1,look:.4*Math.sin(t*12),t});swarm(t,3,14,1.3,1.2,-2.5,{r:.8});
    cam([0,1.45,6.9,.1,1.05,0],[0,1.4,6.5,.1,1.05,0],k(t,S.calm,S.why),t);CAPY=80;
  }else if(t<S.land){ // ---- why?
    put(K,0,0,1.3,0);expr(K,'wow');pose(K,{aR:[.25,1.2,2.2],aL:[.2,.3,1.2],hz:.12,hx:-.05,y:idle(t)});
    cam([0,1.9,5.1,0,1.9,1.3],[0,1.9,4.8,0,1.9,1.3],k(t,S.why,S.land),t);CAPY=73;
  }else if(t<S.scr){ // ---- to land, a fly has to slow down (diagram)
    const u=k(t,S.land+.1,T.down-.05),e=1-(1-u)*(1-u),A=[-1.15,2.45,.3],B=[.03,1.57,.1];cset(c4,.08,0,SIDE-.5,{t});
    bf.visible=true;bf.scale.setScalar(.8);bf.position.set(lerp(A[0],B[0],e),lerp(A[1],B[1],e)+(u<1?.04*Math.sin(t*20):0),lerp(A[2],B[2],e));bfset(t,0,u>=1);
    if(e>.3)arr[0].set(A,[lerp(A[0],B[0],e*.72),lerp(A[1],B[1],e*.72),.3],1);
    cam([0,1.6,7.0,0,1.4,0],[0,1.55,6.7,0,1.4,0],k(t,S.land,S.scr),t);CAPY=79;
  }else if(t<S.miss){ // ---- stripes scramble its vision
    cset(c0,.45,-.8,SIDE-.5,{st:1,t});bf.visible=true;bf.scale.setScalar(1.3);bf.position.set(-.2+.07*Math.sin(t*9),2.0+.05*Math.sin(t*13),2.0);bf.rotation.z=.15*Math.sin(t*7);bfset(t,1);
    cam([0,1.6,6.6,0,1.45,0],[0,1.6,6.3,0,1.45,0],k(t,S.scr,S.miss),t,.02);CAPY=80;
  }else if(t<S.nochem){ // ---- too fast, and misses
    bf.rotation.z=0;const u=cl((t-T.too+.3)/(T.misses-T.too+.25)),A=[-1.1,2.45,.3],B=[1.0,2.05,.3];cset(c0,.08,0,SIDE-.5,{st:1,t});
    bf.visible=true;bf.scale.setScalar(.8);bf.position.set(lerp(A[0],B[0],u),lerp(A[1],B[1],u),.3);bf.rotation.z=u>=1?-(t-T.misses)*7:0;bfset(t,1);
    if(u>.2)arr[0].set(A,[lerp(A[0],B[0],u*.72),lerp(A[1],B[1],u*.72),.3],1);
    
    cam([0,1.6,7.0,0,1.4,0],[0,1.55,6.7,0,1.4,0],k(t,S.miss,S.nochem),t);CAPY=79;
  }else if(t<S.later){ // ---- no chemicals, just paint
    const j=t>=S.just;put(K,.05,0,1.2,0);expr(K,j?'joy':'focus');pestK.visible=!j;sprayW.visible=j;
    pose(K,j?{aR:[2.4,0,.3],aL:[.2,0,0],y:idle(t)+.05*Math.abs(Math.sin(t*9))}:{aL:[.95,1.35,.5],aR:[.2,0,0],hy:-.2,y:idle(t)});
    if(!j){const q=wp(pestK);xmark.visible=true;xmark.position.set(q[0],q[1]+.12,q[2]+.25);xmark.scale.setScalar(Math.max(pop(t,S.nochem+.2,.25),.001)*.5);}else{const q=wp(sprayW.tip);spark(t,[[q[0]-.3,q[1]+.1,q[2]],[q[0]+.3,q[1]+.2,q[2]],[q[0],q[1]+.4,q[2]]]);}
    cam([0,1.8,6.7,0,1.7,1.2],[0,1.8,6.3,0,1.7,1.2],k(t,S.nochem,S.later),t);CAPY=72;
  }else if(t<S.laugh){ // ---- Ig Nobel Prize
    const u=k(t,S.later,S.laugh);put(K,-.7,0,1.0,.3);trophy.visible=true;expr(K,'joy');pose(K,{aR:[2.5,0,.3],aL:[.3,0,0],y:idle(t)+.07*Math.abs(Math.sin(t*8))});
    cset(c0,.55,-.3,-.5,{st:1,t});{const q=wp(trophy);spark(t,[[q[0]-.3,q[1]+.5,q[2]],[q[0]+.35,q[1]+.45,q[2]],[q[0],q[1]+.75,q[2]]]);}
    cam([0,1.65,7.2,0,1.4,0],[0,1.6,6.6,0,1.4,0],u,t);CAPY=79;
  }else if(t<S.end){ // ---- laugh, then think
    const th=t>=T.then-.05;put(D,0,0,1.3,0);expr(D,th?'focus':'laugh');pose(D,th?{aR:[.25,1.2,2.2],aL:[.2,.3,1.2],hx:-.1,hz:.12,y:idle(t)}:{aR:[.4,.5,1.7],aL:[.4,.5,1.7],hx:-.2+.1*Math.sin(t*11),lean:-.1,y:Math.abs(Math.sin(t*11))*.06});
    cam([0,1.9,5.3,0,1.85,1.3],[0,1.9,4.9,0,1.85,1.3],k(t,S.laugh,S.end),t);CAPY=73;
  }else{ // ---- ending: the zebra cow, the doubter proved wrong
    const u=k(t,S.end,FIN-.4);cset(c0,.4,-.2,.5,{st:1,y:.05*bump(t,T.zebra3-.1,T.zebra3+.4),t});
    put(K,.5,0,-1.7,0);expr(K,'joy');pose(K,{aR:[2.5,0,.3],aL:[2.5,0,.3],y:idle(t)+.06*Math.abs(Math.sin(t*8))});
    put(D,-.52,0,1.4,.75);expr(D,'wow');pose(D,{aR:[.5,.4,2.3],aL:[.9,1.3,.1],hy:.3-1.0*k(t,T.zebra3+.1,T.zebra3+.5),y:idle(t)});
    spark(t,[[-.35,1.75,.7],[.95,1.65,.7],[.3,.5,.8]]);
    cam([0,1.5,7.4,0,1.28,0],[.05,1.45,6.7,.05,1.25,0],u,t);CAPY=78;
  }

  moon.visible=moonG.visible=!!NIGHT;sunS.visible=sunC.visible=!NIGHT;document.getElementById('night').style.opacity=NIGHT?.5:0;document.getElementById('leak').style.opacity=NIGHT?0:1;dust.visible=true;caption(t);labels(t);
}
const bgc=document.getElementById('bg').getContext('2d'),DEPTH=new THREE.MeshBasicMaterial({colorWrite:false});let BLUR=.8,CAPY=62,NIGHT=0;
let bgMeshes=null;const sharpRoots=[],OUTM2=OUTM.clone();const bothMats=new Set(),both=(...a)=>a.flat().forEach(o=>{sharpRoots.push(o);o.traverse(x=>{x.layers.enable(1);if(x.material){if(x.material===OUTM)x.material=OUTM2;bothMats.add(x.material);}});}),only=(...a)=>a.flat().forEach(o=>o.traverse(x=>x.layers.set(1)));
both(people.map(p=>p.g),cows.map(c=>c.g),zeb.g,flies,bf,puffs,mcan,hay);
only(dust,tb,spk,arr,xmark);
renderer.shadowMap.autoUpdate=false;rA.shadowMap.autoUpdate=false;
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
  camera.layers.set(1);renderer.render(scene,camera);renderer.autoClear=true;scene.background=bgS;camera.layers.set(0);}
window.renderAt=t=>{update(t);draw();};
window.renderAt=t=>{update(t);draw();};
window.CUES=[...L.map(o=>[+o.a.toFixed(2),'pop']),...Object.values(S).map(v=>[+v.toFixed(2),'whoosh'])];window.CUES.push([.35,'sparkle'],[+T.about.toFixed(2),'ding'],[+T.misses.toFixed(2),'thud'],[+T.zeb2.toFixed(2),'sparkle'],[+T.zebra3.toFixed(2),'sparkle']);
window.S=S;window.T=T;window.ready=true;
