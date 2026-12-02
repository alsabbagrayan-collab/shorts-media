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

// =================== SAVANNA (one rich location) ===================
const SV=G(scene),OLC=.045;
const blob=(P,r,c,p,s=[1,1,1],ol=1)=>{const m=add(P,new THREE.SphereGeometry(r,28,20),typeof c==='number'?BM(c):c,p,ol&&new THREE.SphereGeometry(r+OLC,28,20));m.scale.set(...s);return m;};
function grass(P,x,z,s=1,n=7,col=[0xc9b24a,0x9aa53c,0xd8c466]){const g=G(P,[x,0,z]);g.scale.setScalar(s);for(let j=0;j<n;j++){const h=.45+rnd()*.5,c=add(g,new THREE.ConeGeometry(.05,h,5),M(col[j%3]),[(rnd()-.5)*.5,h/2,(rnd()-.5)*.3]);c.rotation.z=(rnd()-.5)*.5;c.castShadow=false;}return g;}
const leafT=TEX.leaves(),barkT=TEX.bark(),woodT=TEX.wood(),rockT=TEX.rock();
function acacia(P,x,z,s=1,h=2.9){const g=G(P,[x,0,z]);g.scale.setScalar(s);const br=M(0x8a6238,{map:barkT});const t=cyl(g,.16,h,br,[0,h/2,0],1,.1);t.rotation.z=.07;for(const[dx,rz]of[[-.5,.75],[.55,-.7]]){const b=cyl(g,.07,1.3,br,[dx,h+.25,0],0,.05);b.rotation.z=rz;}
  for(const[dx,dy,r,c]of[[0,.85,1.7,0x5f9a3c],[-1.0,.6,1.1,0x6fae45],[1.05,.62,1.15,0x538a34],[.2,1.05,1.1,0x7bb84e]]){const m=add(g,new THREE.SphereGeometry(r,24,14),M(c,{map:leafT}),[dx,h+dy,0],new THREE.SphereGeometry(r+.03,24,14));m.scale.set(1,.3,.75);}return g;}
function hut(P,x,z,s,band){const g=G(P,[x,0,z]);g.scale.setScalar(s);const mud=ctex(256,256,(c,w,h)=>{c.fillStyle='#cf9660';c.fillRect(0,0,w,h);for(let i=0;i<300;i++){c.fillStyle=`rgba(${rnd()<.5?110:235},${rnd()<.5?70:190},90,${.1*rnd()})`;c.fillRect(rnd()*w,rnd()*h,rnd()*26,rnd()*8);}c.strokeStyle='rgba(90,50,25,.5)';c.lineWidth=2;for(let i=0;i<8;i++){let px=rnd()*w,py=rnd()*h;c.beginPath();c.moveTo(px,py);for(let j=0;j<4;j++){px+=(rnd()-.5)*30;py+=rnd()*24;c.lineTo(px,py);}c.stroke();}},[3,1]);
  cyl(g,1.3,1.7,M(0xffffff,{map:mud}),[0,.85,0]);cyl(g,1.33,.34,M(band),[0,.19,0],0);for(let i=0;i<12;i++){const a=i/12*2*PI;const d=box(g,.16,.16,.04,M(0xfff1d0),[Math.sin(a)*1.34,.19,Math.cos(a)*1.34],0);d.rotation.set(0,a,PI/4);}
  const th=ctex(256,256,(c,w,h)=>{c.fillStyle='#d9b25a';c.fillRect(0,0,w,h);for(let i=0;i<400;i++){c.fillStyle=`rgba(${rnd()<.5?120:250},${rnd()<.5?85:215},70,${.25*rnd()})`;c.fillRect(rnd()*w,rnd()*h,3,10+rnd()*40);}for(let y=0;y<h;y+=64){c.fillStyle='rgba(100,65,25,.35)';c.fillRect(0,y,w,6);}},[6,1]);
  add(g,new THREE.ConeGeometry(1.85,1.5,24),M(0xffffff,{map:th}),[0,2.4,0],new THREE.ConeGeometry(1.9,1.56,24));cyl(g,.12,.2,M(0x8a5a2b),[0,3.2,0]);
  box(g,.55,1.05,.08,M(0x3a2414),[0,.53,1.28]);box(g,.7,.08,.12,M(0x7a4a22),[0,1.1,1.3],0);box(g,.4,.36,.06,M(0x23303a),[.85,1.05,1.0],0).rotation.y=.7;return g;}
{const sand=TEX.sand();
 const gr=add(SV,new THREE.PlaneGeometry(90,70),M(0xffffff,{map:sand}),[0,0,0]);gr.rotation.x=-PI/2;gr.castShadow=false;
 // kraal (pole fence ring)
 const KX=-2.5,KZ=-5.2,KR=2.3,wd=[0x8a5a2b,0x7a4a22,0x9b6a3c];
 for(let i=0;i<34;i++){const a=i/34*2*PI;if(a>.15&&a<.75)continue;const h=1.05+rnd()*.35,p=cyl(SV,.07,h,M(wd[i%3],{map:woodT}),[KX+Math.sin(a)*KR,h/2,KZ+Math.cos(a)*KR],1,.055);p.rotation.set((rnd()-.5)*.12,0,(rnd()-.5)*.12);}
 for(const y of[.45,.85]){const r=add(SV,new THREE.TorusGeometry(KR,.035,6,48,2*PI-.6),M(0x6b4226),[KX,y,KZ]);r.rotation.set(PI/2,0,PI/2-.75+PI);r.castShadow=false;}
 {const sg=G(SV,[KX+1.9,0,KZ+2.45]);cyl(sg,.05,1.5,M(0x6b4226),[0,.75,0],0);box(sg,1.25,.5,.06,M(0x8a5a2b),[0,1.45,.02]);const tp=textPlane(sg,'CATTLE POST',.3,'#fff3d6',[0,1.45,.06],'#8a5a2b');tp.scale.set(1.9,1.2,1);tp.material.map=ctex(512,128,(x)=>{x.fillStyle='#8a5a2b';x.fillRect(0,0,512,128);x.font='84px Anton';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff3d6';x.fillText('CATTLE POST',256,70);});tp.scale.set(.6*1.95,.42*2.1,1);sg.rotation.y=-.15;}
 hut(SV,3.1,-6.2,1,0x9c3d24);hut(SV,.2,-11.5,1.15,0x2f6f9f);hut(SV,-6.2,-10,1,0x9c3d24);
 acacia(SV,-3.6,-8.6,1.25);acacia(SV,5.3,-9.5,1.4,3.4);acacia(SV,1.3,-15,1.5);acacia(SV,-8,-16,1.6);acacia(SV,9,-18,1.7);acacia(SV,3.2,-2.9,.92,2.6);
 // termite mound, rocks, trough, milk cans, bushes
 for(const[x,z,s]of[[-.6,-7.6,1],[5.2,-4.3,.8]]){const t=G(SV,[x,0,z]);t.scale.setScalar(s);add(t,new THREE.ConeGeometry(.55,1.9,9),M(0xb5713d),[0,.95,0],new THREE.ConeGeometry(.58,1.96,9));add(t,new THREE.ConeGeometry(.3,.9,8),M(0xa5632f),[.4,.45,.1],new THREE.ConeGeometry(.33,.96,8));}
 {const t=G(SV,[1.2,0,-4.3]);t.rotation.y=.25;box(t,1.5,.36,.5,M(0x7a4a22),[0,.3,0]);box(t,1.36,.04,.38,M(0x4fb4f2,{roughness:.2,emissive:0x2b8fd6,emissiveIntensity:.3}),[0,.47,0],0);for(const dx of[-.6,.6])box(t,.1,.3,.5,M(0x5b3b20),[dx,.12,0],0);}
 for(const[x,z]of[[2.25,-4.0],[2.55,-4.25]]){cyl(SV,.15,.42,M(0xc8ced6,{metalness:.5,roughness:.35}),[x,.21,z]);cyl(SV,.09,.12,M(0xaab3bd,{metalness:.5,roughness:.35}),[x,.47,z]);}
 for(const[x,z,s]of[[-4.4,-3.2,1.2],[4.6,-1.6,1.1],[-1.3,-9.5,1.4],[6.5,-7,1.3],[-5.5,-6.6,1.2]]){const b=G(SV,[x,0,z]);b.scale.setScalar(s);for(let i=0;i<6;i++)sph(b,.26+rnd()*.14,M(i%2?0x6a9a3a:0x86b34a,{map:leafT}),[(rnd()-.5)*.7,.25+rnd()*.3,(rnd()-.5)*.4]);}
 for(let i=0;i<46;i++){const x=(rnd()-.5)*13,z=-9+rnd()*11.5;if(Math.abs(x)<2.4&&z>-2.6)continue;grass(SV,x,z,.7+rnd()*.6);}
 for(let i=0;i<22;i++){const p=sph(SV,.04+rnd()*.07,M(i%2?0x9a8f80:0xb9a888),[(rnd()-.5)*9,.02,-4+rnd()*8.5],0);p.scale.y=.6;}
 for(const[x,z,s]of[[-2.75,-1.3,1],[2.9,.2,.8],[-.2,-3.6,.7]]){const r=sph(SV,.3*s,M(0xb8aa94,{map:rockT}),[x,.12*s,z]);r.scale.set(1.3,.7,1);}
 // far: hills, tiny trees, sun, clouds
 for(const[x,y,z,s,c]of[[-12,-3,-34,13,0xc9b06a],[9,-4,-38,15,0xb7a85c],[0,-6,-46,18,0xd6bd7a]]){const hm=add(SV,new THREE.SphereGeometry(s,32,16),M(c),[x,y,z]);hm.scale.set(1.6,.6,1);hm.castShadow=false;}
 for(let i=0;i<9;i++)acacia(SV,-16+i*4+rnd()*2,-24-rnd()*6,1.2+rnd()*.5);
 for(const[x,y,z,s,c]of[[-22,-2,-56,16,0xb9a36a],[4,-3,-60,20,0xa9985f],[26,-2,-55,15,0xc2ab72]]){const hm=add(SV,new THREE.SphereGeometry(s,32,16),M(c),[x,y,z]);hm.scale.set(1.8,.55,1);hm.castShadow=false;}
 const pathT=ctex(256,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(246,222,170,0)');g.addColorStop(.5,'rgba(246,222,170,.75)');g.addColorStop(1,'rgba(246,222,170,0)');x.fillStyle=g;x.fillRect(0,0,w,h);speck(x,w,h,160,['#c79552','#fff0cc'],2,6,.2,.5);});
 const pth=add(SV,new THREE.PlaneGeometry(2.6,16),new THREE.MeshStandardMaterial({map:pathT,transparent:true,roughness:.9,depthWrite:false}),[.4,.012,-2.5]);pth.rotation.set(-PI/2,0,.22);pth.castShadow=false;
 for(let i=0;i<60;i++){const x=(rnd()-.5)*13,z=-10+rnd()*11;if(Math.abs(x)<2.4&&z>-2.6)continue;const f=add(SV,new THREE.SphereGeometry(.035+rnd()*.02,8,6),M([0xfff3a0,0xffffff,0xffb3c7,0xffd24a][i%4]),[x,.1+rnd()*.12,z]);f.castShadow=false;add(SV,new THREE.CylinderGeometry(.006,.006,.14,4),M(0x6a9a3a),[x,.05,z]).castShadow=false;}
}
const birds=[0,1,2,3].map(i=>{const b=G(SV,[0,0,-26]);for(const s of[-1,1]){const w=add(b,new THREE.BoxGeometry(.5,.05,.05),new THREE.MeshBasicMaterial({color:0x3a3530,fog:false}),[s*.22,0,0]);w.rotation.z=s*.45;w.castShadow=false;b['w'+s]=w;}b.i=i;return b;});
// breathing room: everything behind the acting area sits further back, so characters are not pressed against the scenery
const BACK=2.6;SV.children.forEach(o=>{if(o.position.z<-2.2&&o.position.z>-40)o.position.z-=BACK;});
const sunS=glow(SV,0xfff3b0,7,[2.3,7.2,-30],false),sunC=add(SV,new THREE.CircleGeometry(.8,32),BM(0xfff6c8,{fog:false}),[2.3,7.2,-30.1]);sunC.castShadow=false;
const clouds=[];for(const[x,y,z,s]of[[-2.6,6.4,-14,1.6],[3.6,8.2,-18,2],[-5,9.5,-22,2.2],[.8,10.2,-20,1.6]]){const c=G(SV,[x,y,z]);c.scale.setScalar(s);for(const[dx,dy,r]of[[0,0,.3],[.3,.05,.24],[-.3,.02,.22],[.1,.15,.22]]){const m=add(c,new THREE.SphereGeometry(r,16,12),BM(0xffffff,{fog:false}),[dx,dy,0]);m.castShadow=false;}c.x0=x;clouds.push(c);}
const dust=G(scene);for(let i=0;i<30;i++){const d=glow(dust,0xfff3d0,.05+rnd()*.07,[0,0,0],false);d.material.opacity=.25+rnd()*.3;d.u=[rnd(),rnd(),rnd(),rnd()];}
const moon=add(SV,new THREE.CircleGeometry(.5,32),BM(0xfdf6d8),[-1.0,4.3,-9]);moon.castShadow=false;const moonG=glow(SV,0xfdf6d8,3.5,[-1.0,4.3,-8.9],false);
const tg=[0,1,2].map(()=>{const g=G(SV);for(let i=0;i<5;i++)grass(g,(i-2)*.28,(rnd()-.5)*.2,1.25,6);return g;});
// foreground dressing near camera edges
const fg=G(SV);grass(fg,-2.6,2.4,1.2);grass(fg,2.7,2.2,1.2);grass(fg,-2.9,1.2,1.1);grass(fg,2.9,1.6,1.2);

// ---------- cow
const KK=BM(0x141414),WW=BM(0xffffff);
function cow(col,pc){const g=G(scene),b=G(g,[0,.98,0]),c={g,b,legs:[]};
  blob(b,.5,col,[0,0,0],[.84,.8,1.42]);
  for(const[p,s]of[[[.34,.1,.22],[.5,.9,1.2]],[[-.34,.12,-.2],[.5,1,1.3]],[[.1,.33,-.3],[1.2,.4,1.2]],[[-.2,.3,.35],[1,.45,.9]]])blob(b,.2,pc,p,s,0);
  blob(b,.13,0xffb3a6,[0,-.38,-.3],[1,.7,1.1]);
  for(const[x,z]of[[-.2,.42],[.2,.42],[-.2,-.42],[.2,-.42]]){const l=G(b,[x,-.28,z]);add(l,new THREE.CylinderGeometry(.036,.036,.62,10),KK,[0,-.31,0]);add(l,new THREE.BoxGeometry(.11,.09,.14),KK,[0,-.655,.02]);c.legs.push(l);}
  const h=c.head=G(b,[0,.3,.74]);blob(h,.26,col,[0,0,0],[1,1.05,1.05]);blob(h,.17,0xffb3a6,[0,-.12,.2],[1.15,.75,.8],0);
  for(const s of[-1,1]){blob(h,.022,KK,[s*.07,-.1,.335],[1,1.4,.5],0);const e=blob(h,.045,KK,[s*.115,.07,.235],[1,1.3,.6],0);blob(e,.014,WW,[.012,.016,.04],[1,1,1],0);
    const er=blob(h,.1,pc,[s*.31,.1,-.03],[1.3,.55,.4]);er.rotation.z=-s*.35;const hn=add(h,new THREE.ConeGeometry(.045,.2,10),BM(0xfff1c8),[s*.15,.3,-.02],new THREE.ConeGeometry(.045+.03,.26,10));hn.rotation.z=-s*.5;}
  blob(h,.1,pc,[.1,.2,.1],[1,.5,1],0);
  c.brow=[-1,1].map(s=>{const m=add(h,new THREE.BoxGeometry(.09,.026,.02),KK,[s*.115,.17,.27]);m.rotation.z=s*.4;return m;});
  const t=c.tail=G(b,[0,.2,-.7]);add(t,new THREE.CylinderGeometry(.022,.022,.52,8),KK,[0,-.26,-.03]);blob(t,.06,pc,[0,-.55,-.03],[1,1.5,1],0);
  const E=c.eyes=G(b);c.ep=[-1,1].map(s=>{const e=G(E,[s*.21,.1,-.645]);e.rotation.y=PI+s*-.42;const d=(r,m,z,x=0,y=0)=>{const q=add(e,new THREE.CircleGeometry(r,32),m,[x,y,z]);q.castShadow=false;q.scale.y=1.1;return q;};d(.18,KK,0);d(.14,WW,.004);d(.07,KK,.008,s*.015);d(.022,WW,.012,s*.015+.025,.035);return e;});
  return c;}
function cset(c,x,z,ry,o={}){const{walk=0,ph:pz=0,graze=0,look=0,eyes=0,sc=1,y=0,brow=0,t=0}=o;c.g.visible=true;c.g.position.set(x,y+(walk?.02*Math.abs(Math.sin(pz*2)):0),z);c.g.rotation.set(0,ry,0);c.g.scale.setScalar(sc);
  c.legs.forEach((l,i)=>l.rotation.x=walk*.5*Math.sin(pz+(i%3?PI:0)));c.head.rotation.set(graze*.95,look,0);c.head.position.y=.3-graze*.3;c.head.position.z=.74+graze*.06;c.tail.rotation.z=.35*Math.sin(t*4+x);
  c.ep.forEach((e,i)=>{const s=typeof eyes==='number'?eyes:eyes[i];e.visible=s>.001;e.scale.setScalar(Math.max(s,.001));});c.brow.forEach(m=>m.visible=!!brow);}
// ---------- lion
function lion(){const g=G(scene),b=G(g,[0,.72,0]),tan=0xf2b24a,mn=0x9c5a22,L={g,b,legs:[]};
  blob(b,.4,tan,[0,0,0],[.85,.82,1.5]);
  for(const[x,z]of[[-.17,.38],[.17,.38],[-.17,-.38],[.17,-.38]]){const l=G(b,[x,-.2,z]);add(l,new THREE.CylinderGeometry(.036,.036,.48,10),KK,[0,-.24,0]);add(l,new THREE.BoxGeometry(.12,.08,.17),KK,[0,-.49,.03]);L.legs.push(l);}
  const t=L.tail=G(b,[0,.1,-.56]);const tc=add(t,new THREE.CylinderGeometry(.03,.03,.6,8),KK,[0,.2,-.2]);tc.rotation.x=-.8;blob(t,.085,mn,[0,.42,-.43],[1,1.3,1],1);
  const h=L.head=G(b,[0,.34,.58]);blob(h,.43,mn,[0,0,0],[1,1,.55]);blob(h,.275,tan,[0,-.02,.14],[1,.95,.8]);
  for(const s of[-1,1])blob(h,.09,tan,[s*.23,.3,.1],[1,1,.5]);
  blob(h,.13,0xfff1d0,[0,-.12,.32],[1.25,.8,.6],0);blob(h,.045,0x5a2e12,[0,-.05,.4],[1.3,.8,.6],0);
  L.eye=[-1,1].map(s=>{const e=blob(h,.042,KK,[s*.115,.075,.335],[1,1.3,.6],0);blob(e,.014,WW,[.012,.016,.04],[1,1,1],0);return e;});
  L.brow=[-1,1].map(s=>add(h,new THREE.BoxGeometry(.11,.03,.02),KK,[s*.115,.165,.36]));
  L.mouth=blob(h,.06,0x5a1a1a,[0,-.2,.345],[1,1.2,.5],0);L.smile=add(h,new THREE.TorusGeometry(.05,.014,8,14,PI),KK,[0,-.165,.385]);L.smile.rotation.z=PI;L.frown=add(h,new THREE.TorusGeometry(.05,.014,8,14,PI),KK,[0,-.23,.375]);
  L.sweat=blob(h,.045,0x6cc6ff,[.3,.2,.3],[.8,1.3,.5],0);return L;}
function lset(L,x,z,ry,o={}){const{walk=0,ph:pz=0,crouch=0,look=0,ex='sneak',sc=1,lie=0,t=0,hx=0}=o;L.g.visible=true;L.g.position.set(x,-.2*crouch-.42*lie+(walk?.02*Math.abs(Math.sin(pz*2)):0),z);L.g.rotation.set(0,ry,0);L.g.scale.setScalar(sc);
  L.legs.forEach((l,i)=>{l.rotation.x=walk*.5*Math.sin(pz+(i%3?PI:0))+(lie?(i<2?-1.35:1.35):0);l.rotation.z=crouch*(i%2?-.5:.5);});L.head.rotation.set(hx,look,0);L.head.position.y=.34-.08*crouch;L.tail.rotation.set(0,.3*Math.sin(t*3),0);
  const w=ex==='wow',s=w?1.6:1;L.eye.forEach(e=>e.scale.set(s,1.3*s,.6));L.brow.forEach((m,i)=>{const sg=i?1:-1;m.position.y=w?.215:.165;m.rotation.z=ex==='sneak'?sg*.45:ex==='sad'?sg*-.4:0;});
  L.mouth.visible=w;L.smile.visible=ex==='sneak'||ex==='happy';L.frown.visible=ex==='sad';L.sweat.visible=w||ex==='sad';L.sweat.position.y=.2-.12*((t*1.6)%1);}
const cows=[cow(0xd08a4a,0xfff4e2),cow(0xfff4e2,0x7a4a26),cow(0x4a3a30,0xfff4e2),cow(0xfff4e2,0x2a2420),cow(0xb5653a,0xfff4e2)],leo=lion();
const HOME=[[.9,-5.0,1.9],[-1.3,-5.4,-1.7],[-2.9,-7.6,1.2],[-1.9,-8.2,-2.2],[2.6,-4.6,2.5]];

// =================== characters ===================
const neil=man({shirt:0x2f9fd0,belt:0x8a5a2b,hat:'straw',hatC:0xe8d9a0});
const farm=man({shirt:0xe2572b,belt:0x3a2414,hat:'cap',hatC:0x1e63c9,must:1});
{const F=neil.B.head.children[1];for(const s of[-1,1]){const r=add(F,new THREE.TorusGeometry(.066,.013,8,20),KK,[s*.09,.035,.262]);r.castShadow=false;}const br=add(F,new THREE.BoxGeometry(.05,.014,.01),KK,[0,.045,.262]);br.castShadow=false;}
const brush=G(neil.B.hR);{cyl(brush,.022,.36,M(0x9b6a3c),[0,-.18,0]);box(brush,.1,.05,.05,M(0xaab3bd),[0,-.37,0]);box(brush,.11,.13,.05,BM(0xffffff),[0,-.45,0]);brush.tip=G(brush,[0,-.5,0]);}
const can=G(neil.B.hL);{cyl(can,.13,.24,M(0xe9edf2,{metalness:.3,roughness:.4}),[0,-.2,0]);cyl(can,.133,.1,M(0xe53935),[0,-.2,0],0);cyl(can,.12,.02,BM(0xffffff),[0,-.075,0],0);const hd=add(can,new THREE.TorusGeometry(.13,.012,6,16,PI),KK,[0,-.08,0]);}
const clip=G(neil.B.hL);{box(clip,.3,.4,.03,M(0x8a5a2b),[0,-.05,.08]);box(clip,.25,.32,.01,BM(0xffffff),[0,-.06,.1],0);for(let i=0;i<4;i++)box(clip,.17,.02,.01,BM(0x555555),[0,.04-i*.06,.107],0);box(clip,.1,.04,.03,M(0xaab3bd),[0,.14,.1],0);clip.rotation.set(-1.2,PI,0);}
const spear=G(farm.B.hR);{cyl(spear,.022,2.0,M(0x7a4a22),[0,.25,0]);add(spear,new THREE.ConeGeometry(.06,.24,8),M(0xc8ced6,{metalness:.6,roughness:.3}),[0,1.37,0],new THREE.ConeGeometry(.08,.3,8));}
// thought bubble with an eye
const tb=G(SV);{const o=add(tb,new THREE.CircleGeometry(.66,40),BM(0x1a1410),[0,0,-.01]);o.scale.set(1.34,.82,1);const w=add(tb,new THREE.CircleGeometry(.63,40),BM(0xffffff),[0,0,0]);w.scale.set(1.36,.82,1);
 for(const[x,y,r]of[[-.62,-.62,.1],[-.82,-.82,.06]]){add(tb,new THREE.CircleGeometry(r+.025,20),BM(0x1a1410),[x,y,-.01]);add(tb,new THREE.CircleGeometry(r,20),BM(0xffffff),[x,y,0]);}
 for(const s of[-1,1]){const a=add(tb,new THREE.CircleGeometry(.2,30),KK,[s*.3,0,.01]);a.scale.set(1.25,1,1);const b=add(tb,new THREE.CircleGeometry(.165,30),WW,[s*.3,0,.02]);b.scale.set(1.25,1,1);add(tb,new THREE.CircleGeometry(.085,24),KK,[s*.3,0,.03]);add(tb,new THREE.CircleGeometry(.028,12),WW,[s*.3+.03,.03,.04]);}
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
const FIN=words[words.length-1].e+.7;
const S={hook2:ph('by painting'),bots:ph('In Botswana'),night:ph('At night'),day:ph('But by day'),struck:ph("That's when"),nobody:ph('Nobody'),angry:ph('And angry'),neil:ph('Biologist'),amb:ph('Lions hunt'),looks:ph('If the prey'),paint:ph('So he took'),rumps:ph('On their rumps'),rid:ph('It sounded'),test:ph('So he tested'),some:ph('Some got eyes'),walk:ph('Then they all'),res:ph('The result'),creeps:ph('The lion creeps'),sees:ph('sees two'),thinks:ph("thinks it's"),away:ph('and walks away'),live:ph('The cows live'),so:ph('And so do'),end:ph('No fences')};
for(const n in S)S[n]-=.06;
const T={eyes0:ph('eyes'),kill:ph('killing'),cattle:ph('cattle'),kill2:ph('killing',1),safe:ph('safe'),alone:ph('alone'),nof:ph('No fences'),nog:ph('No guns'),just:ph('Just'),strange:ph('strange'),sneak:ph('They sneak'),behind:ph('behind'),back:ph('looks back'),gives:ph('gives up'),gave:ph('and gave'),second:ph('second'),eyes1:ph('eyes',1),rid:ph('ridiculous'),four:ph('Four years'),herds:ph('Fourteen'),over:ph('Over two'),some2:ph('Some got nothing'),nothing:ph('nothing'),lionc:ph('in lion'),fifteen:ph('Fifteen'),killed:ph('killed'),cwe:ph('Cows with'),zero:ph('Zero'),nota:ph('Not a'),staring:ph('staring'),spotted:ph('spotted'),walks:ph('walks'),live:ph('live'),bit:ph('a bit'),butt:ph('butt')};
label('TRUE STORY',50,9,120,.1,S.hook2-.05);label('!',27,27,230,1.0,S.hook2-.05,'ha',6).wob=1;label('BOTSWANA',50,10,130,S.bots+.15,S.night-.05);
label('!!',33,17,170,S.angry+.25,S.nobody-.05,'ha',-8).wob=1;label('NIGHT',36,10,120,S.night+.1,S.day-.05,'#222',-4);label('Z z z',62,30,120,S.night+.5,S.day-.05,'ha',-8).wob=1;label('SAFE',68,11,120,T.safe-.1,S.day-.05,'green',5);label('DAY',34,10,120,S.day+.2,S.struck-.05,'#222',-4);label('ALONE',66,11,120,T.alone-.1,S.struck-.05,'red',5);label('NO FENCES',50,9,112,T.nof,T.just-.03,'red',-4);label('NO GUNS',50,18.5,112,T.nog,T.just-.03,'red',4);
label('NEIL JORDAN · BIOLOGIST',50,9,84,S.neil+.1,T.strange-.1);
label('AMBUSH',50,10,150,ph('ambush')-.05,S.looks-.05,'badge');
const lEx=label('!',30,30,230,T.back+.25,S.paint-.05,'ha',6);lEx.wob=1;
label('2ND PAIR OF EYES',50,9,100,T.eyes1,S.rid-.05);
label('HA!',70,10,170,T.rid,S.test-.05,'ha',-10).wob=1;label('HA HA!',80,20,130,T.rid+.25,S.test-.05,'ha',8).wob=1;
label('4 YEARS',70,12,110,T.four,S.some-.05,'#222',4);label('14 HERDS',70,21.5,110,T.herds,S.some-.05,'#222',-4);label('2,061 COWS',68,31,110,T.over+.3,S.some-.05,'red',3);
label('EYES',27,27,120,ph('eyes',2)-.1,S.walk-.05,'green',-5);label('NOTHING',73,27,105,T.nothing-.1,S.walk-.05,'#222',5);
label('LION COUNTRY',50,10,125,T.lionc,S.res-.05,'badge');
label('THE RESULT',50,9,130,S.res+.08,T.fifteen-.15);
const lK=label('15 KILLED',70,24,96,T.fifteen-.05,S.creeps-.05,'badge',5),lZ=label('0 KILLED',30,24,96,T.zero-.05,S.creeps-.05,'gbadge',-5);
label('“I SEE YOU”',52,12,112,T.staring-.1,S.thinks-.03);
label('SPOTTED!',50,13,170,T.spotted-.1,S.away-.03,'ha',-6).wob=1;
label('FOLLOW FOR MORE',50,10,112,T.butt+.25,FIN+1,'#fff');

function cam(a,b=a,x=0,t=0,dr=.04){const c=a.map((v,i)=>lerp(v,b[i],x));camera.position.set(c[0]+Math.sin(t*.7)*dr,c[1]+Math.cos(t*.55)*dr*.7,c[2]);camera.lookAt(c[3],c[4],c[5]);}
const people=[neil,farm],handProps=[brush,can,clip,spear];
const idle=(t,p=0)=>.012*Math.sin(t*3+p);
const spark=(t,pts,o=1)=>pts.forEach(([x,y,z],i)=>{const s=spk[i];s.visible=true;s.position.set(x,y,z);s.material.opacity=o*(.5+.5*Math.sin(t*9+i*2));s.scale.setScalar(.3*(1+.4*Math.sin(t*9+i*2)));});
const puff=(t,x,z,dir)=>puffs.forEach((p,i)=>{const u=(t*1.6+i/8)%1;p.visible=true;p.position.set(x-dir*u*.9,.12+u*.35,z+(i%3-1)*.12);p.scale.setScalar(.5+u*1.1);});
const tgset=(i,x,z,s=1)=>{tg[i].visible=true;tg[i].position.set(x,0,z);tg[i].scale.setScalar(s);};
const FOV=44,RV=PI,STK=[0,1.3,7.4,0,.9,0],STK2=[0,1.25,7.0,0,.9,0]; // rump toward camera

function update(t){
  people.forEach(p=>{p.g.visible=false;p.g.scale.setScalar(1);});handProps.forEach(p=>p.visible=false);leo.g.visible=false;tb.visible=false;arr.forEach(a=>a.visible=false);spk.forEach(s=>s.visible=false);puffs.forEach(p=>p.visible=false);tg.forEach(g=>g.visible=false);xmark.visible=false;fg.visible=true;
  cows.forEach((c,i)=>cset(c,HOME[i][0],HOME[i][1],HOME[i][2],{graze:.5+.5*Math.sin(t*.9+i*2),t}));
  fade.style.opacity=0;env('day');camera.fov=FOV;camera.updateProjectionMatrix();BLUR=.8;NIGHT=0;
  clouds.forEach((c,i)=>c.position.x=c.x0+t*.05*(i%2?1:-1));birds.forEach(b=>{b.position.set(-9+((t*.55+b.i*4.3)%18),9.5+b.i*.7+.3*Math.sin(t+b.i),-26-b.i);const f=.45+.35*Math.sin(t*7+b.i);b['w-1'].rotation.z=-f;b.w1.rotation.z=f;});const fr=x=>x-Math.floor(x);dust.children.forEach((d,i)=>{d.position.set(-2.6+5.2*fr(d.u[0]+t*.012*(i%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),-1.2+4*d.u[2]);});sunS.scale.setScalar(5+.2*Math.sin(t*2));
  const [c0,c1,c2,c3,c4]=cows;
  if(t<S.hook2){ // ---- hook a: lion stalks a cow
    const u=k(t,0,S.hook2),sw=t>1.0;cset(c0,.9,-.6,RV-.5,{eyes:1+.15*bump(t,1.0,1.5),graze:.9+.1*Math.sin(t*5),t});
    lset(leo,lerp(-1.15,-.85,k(t,0,1.0)),.2,PI/2-.25,{walk:sw?0:.7,ph:t*9,crouch:sw?.25:.6,look:sw?-.3:-.55,ex:sw?'wow':'sneak',t});
    cam(STK,STK2,u,t);CAPY=72;
  }else if(t<S.bots){ // ---- hook b: eyes on the butt
    const e=pop(t,T.eyes0-.05,.25);cset(c0,.5,0,RV+.12,{eyes:1,t});
    put(neil,-.42,0,.5,.45);brush.visible=can.visible=true;expr(neil,'joy');pose(neil,{aR:[.5,1.9,.5],aL:[.2,0,0],hx:-.05,y:idle(t)+.05*Math.abs(Math.sin(t*8))});
    tgset(0,1.75,-1.6,1.1);lset(leo,1.75,-2.1,-.35,{ex:'wow',crouch:.2,t,sc:1.1});
    if(e>.5)spark(t,[[.05,1.5,.9],[.85,1.35,.9],[.4,.7,.9]]);
    cam([0,1.35,5.7,0,1.2,0],[0,1.35,5.3,0,1.2,0],k(t,S.hook2,S.bots),t);CAPY=76;
  }else if(t<S.angry){ // ---- lions kill cattle
    if(t<S.night){const u=k(t,S.bots,S.night);cset(c1,1.25,-1.7,PI/2+.3,{graze:.9+.1*Math.sin(t*5),t});lset(leo,lerp(-.3,.3,u),-.6,PI/2,{walk:.8,ph:t*8,crouch:.4,ex:'sneak',look:-.6,t});
      put(farm,-.55,0,2.2,.7);expr(farm,'sad');pose(farm,{aR:[.5,.4,2.3],aL:[.5,.4,2.3],hx:.05,hy:.25,y:idle(t)});cam([0,1.75,7.6,.1,1.3,0],[0,1.7,7.2,.1,1.3,0],u,t);CAPY=74;
    }else if(t<S.day){NIGHT=1;const KP=[[-2.2,-6.9,1.2],[-3.3,-7.5,-.6],[-1.5,-7.9,2.2],[-2.6,-8.6,.4],[-3.5,-8.8,1.6]];cows.forEach((c,i)=>cset(c,KP[i][0],KP[i][1],KP[i][2],{graze:.35,y:-.3,t}));
      cam([-1.1,1.45,0,-2.5,1.2,-7.6],[-1.2,1.4,-.4,-2.5,1.2,-7.6],k(t,S.night,S.day),t,.02);CAPY=74;
    }else if(t<S.struck){[c0,c2,c3,c4].forEach(c=>c.g.visible=false);cset(c1,.25,-.3,PI/2+.35,{graze:.9+.1*Math.sin(t*5),t});tgset(0,-1.15,-1.5,1.3);lset(leo,-1.15,-2.0,.5,{crouch:.5,ex:'sneak',look:.2*Math.sin(t*3),t});
      cam([0,1.3,6.4,0,.95,0],[0,1.25,5.9,0,.95,0],k(t,S.day,S.struck),t);CAPY=74;
    }else{const u=(t-S.struck)/(S.angry-S.struck),cx=lerp(.2,1.5,u),lx=lerp(-1.6,.0,u);
      cset(c1,cx,-1.0,PI/2,{walk:1,ph:t*16,brow:1,look:-.7,t});lset(leo,lx,-1.1,PI/2,{walk:1,ph:t*14,ex:'sneak',look:-.6,t});puff(t,cx-.75,-1.0,1);
      cam([0,1.35,6.4,.1,1.0,-1],[.1,1.3,6.0,.2,1.0,-1],u,t);CAPY=74;}
  }else if(t<S.neil){ // ---- angry farmers
    const u=k(t,S.angry,S.neil),bk=k(t,T.kill2-.2,S.neil);
    const nb=t>=S.nobody;put(farm,-.5+.2*bk,0,.9,nb?.5:1.0);spear.visible=true;expr(farm,nb?'sad':'focus');pose(farm,nb?{aR:[.3,.5,.4],aL:[.2,0,0],hx:.2,y:idle(t)}:{aR:[.5,2.1+.12*Math.sin(t*12),.5],aL:[.5,.8,1.1],lean:.15,lL:[.35,.1],lR:[-.35,.3],y:idle(t)});
    lset(leo,.7+.3*bk,.5,nb?-.5:-PI/2+.5,{ex:nb?'sad':'wow',walk:nb?0:bk,ph:t*14,crouch:nb?0:.3,look:nb?.2:.35,hx:nb?.2:0,t});
    cam([.05,1.35,5.6,.1,1.1,.5],[.1,1.3,5.1,.15,1.1,.5],u,t);CAPY=75;
  }else if(t<S.amb){ // ---- Neil has an idea
    const id=t>=T.strange;put(neil,-.1,0,1.3,.12);expr(neil,id?'joy':'focus');pose(neil,id?{aR:[.3,2.7,.3],aL:[.2,0,0],hx:-.12,y:idle(t)+.05*bump(t,T.strange,T.strange+.4)}:{aR:[.25,1.2,2.2],aL:[.2,.3,1.2],hx:.05,hz:.1,y:idle(t)});
    tb.visible=id;tb.position.set(.42,2.78+.02*Math.sin(t*3),1.3);tb.scale.setScalar(Math.max(pop(t,T.strange,.3),.001)*.5);
    cam([0,1.85,5.6,.05,1.95,1.3],[0,1.9,5.2,.1,2.0,1.3],k(t,S.neil,S.amb),t);CAPY=69;
  }else if(t<S.looks){ // ---- ambush from behind
    if(t<T.sneak-.08){tgset(0,-.85,1.3,1.1);tgset(1,.9,1.25,1.1);lset(leo,0,1.7,0,{ex:'sneak',crouch:.5,look:.3*Math.sin(t*5),t});cam([0,1.0,6.0,0,.95,1.7],[0,1.0,5.5,0,.95,1.7],k(t,S.amb,T.sneak),t,.02);CAPY=77;}
    else{const u=k(t,T.sneak-.08,S.looks);cset(c0,.95,-.6,PI/2+.6,{graze:.9+.1*Math.sin(t*5),t});
    lset(leo,lerp(-1.1,-.72,u),.2,PI/2-.25,{walk:.7,ph:t*9,crouch:.75,look:-.5,ex:'sneak',t});
    arr[0].set([-.5,1.95,.2],[.3,1.4,-.2],k(t,T.behind-.2,T.behind+.2));
    cam(STK,STK2,u,t);CAPY=72;}
  }else if(t<S.paint){ // ---- prey looks back, lion gives up
    const lk=k(t,T.back-.1,T.back+.2),gv=k(t,T.gives-.15,T.gives+.25),wk=k(t,T.gives+.1,S.paint);
    cset(c0,.95,-.6,PI/2+.6-2.5*lk,{graze:.9*(1-lk),look:-.45*lk,brow:lk>.5,t});
    lset(leo,-.72-.5*wk,.2,lerp(PI/2-.25,-PI/2+.3,gv),{walk:wk>0?1:0,ph:t*10,crouch:.75*(1-lk),look:lerp(-.5,.5,gv),ex:gv>.5?'sad':lk>.5?'wow':'sneak',t});
    cam(STK2,STK2,0,t);CAPY=72;lEx.e.style.left=(30-8*wk)+'%';
  }else if(t<S.rid){ // ---- painting the eyes
    const e1=pop(t,T.second-.05,.25),e2=pop(t,T.eyes1-.1,.25),cl2=t>=S.rumps,cu=k(t,S.rumps-.05,S.rumps+.35);
    cset(c0,.35,0,RV,{eyes:[e2,e1],t});brush.visible=can.visible=true;expr(neil,cl2?'joy':'focus');
    const tgt=t<T.second+.3?[.14,1.08]:[.56,1.08],dab=.03*Math.sin(t*16);
    put(neil,-.75,0,.9,1.15);const pp={aR:[.25,1.2,.3],aL:[.15,0,0],lean:.12,hx:.05,y:idle(t)};
    if(cl2){pose(neil,{aR:[2.5,0,.3],aL:[.2,0,0],y:idle(t)+.05*Math.abs(Math.sin(t*9))});neil.g.visible=false;}else{reach(neil,brush.tip,tgt[1]+dab,pp,['aR']);snap(neil,brush.tip,tgt[0]-.1,.82);}
    if(cl2)spark(t,[[-.1,1.5,.9],[.85,1.45,.9],[.8,.65,.9]]);
    cam([-.5,1.3,6.7,-.5,1.15,0],[.35,1.15,3.4,.35,1.08,0],cu,t,.02);CAPY=lerp(76,79,cu);
  }else if(t<S.test){ // ---- it sounded ridiculous
    const la=t>=T.rid-.15,bob=la?Math.abs(Math.sin(t*11))*.06:0;
    cset(c0,-.25,-.3,RV-.15,{eyes:1,t});put(neil,-1.0,0,.35,.45);brush.visible=can.visible=true;expr(neil,la?'sad':'happy');pose(neil,{aR:[.25,.3,.6],aL:[.2,0,0],hx:la?.15:0,y:idle(t)});
    put(farm,.72,0,1.25,-.4);expr(farm,la?'laugh':'wow');pose(farm,la?{aR:[.4,.5,1.7],aL:[.9,1.3,.1],hx:-.2+.1*Math.sin(t*11),lean:-.15,y:bob}:{aR:[.2,0,0],aL:[.9,1.3,.1],y:idle(t)});
    cam([-.15,1.5,6.6,-.15,1.3,0],[-.15,1.5,6.2,-.15,1.3,0],k(t,S.rid,S.test),t);CAPY=74;
  }else if(t<S.some){ // ---- the test: numbers
    put(neil,-.22,0,1.4,.3);clip.visible=true;expr(neil,'focus');pose(neil,{aL:[.2,.5,1.3],aR:[.3,.9+.1*Math.sin(t*10),1.5],hx:.18,y:idle(t)});
    cows.forEach((c,i)=>cset(c,-2.6+((t*.5+i*1.3)%6.5),-1.6-(i%3)*.8,PI/2,{walk:1,ph:t*8+i,eyes:i%3===0?1:0,look:-.4,t}));
    cam([0,1.75,6.3,.1,1.6,1.4],[0,1.75,5.9,.1,1.6,1.4],k(t,S.test,S.some),t);CAPY=72;
  }else if(t<S.walk){ // ---- some got eyes, some got nothing
    const hop=x=>.07*bump(t,x,x+.35);cset(c0,-.6,0,RV,{eyes:1,y:hop(ph('eyes',2)-.1),t});cset(c1,.6,0,RV,{y:hop(T.nothing-.1),t});
    cam([0,1.25,6.7,0,1.12,0],[0,1.25,6.3,0,1.12,0],k(t,S.some,S.walk),t);CAPY=76;
  }else if(t<S.res){ // ---- out to graze in lion country
    const u=(t-S.walk)/(S.res-S.walk);cows.forEach((c,i)=>cset(c,-2.4+i*1.05+u*1.5,-.4-(i%2)*1.0,PI/2+.45,{walk:1,ph:t*8+i*1.3,eyes:i%2?0:1,look:-.35,t}));
    tgset(0,-.9,2.7,.9);const pk=k(t,T.lionc-.5,T.lionc);lset(leo,-.6,2.0,.75,{crouch:1.6-1.1*pk,ex:'sneak',look:-.5+.3*Math.sin(t*2.5),t});
    cam([0,1.55,7.6,.2,1.05,0],[0,1.5,7.1,.2,1.05,0],u,t);CAPY=73;
  }else if(t<S.creeps){ // ---- the result
    const dead=k(t,T.fifteen,T.killed),z0=t>=T.zero-.05;
    cset(c0,-.6,0,RV,{eyes:1,y:z0?.08*Math.abs(Math.sin((t-T.zero)*9))*(1-k(t,T.nota+.6,T.nota+1.1)):0,t});cset(c1,.6,0,RV,{t});
    xmark.visible=dead>0;xmark.position.set(.6,1.08,.9);xmark.scale.setScalar(Math.max(pop(t,T.fifteen+.15,.25),.001)*1.1*(1+.04*Math.sin(t*8)));
    lK.e.textContent=Math.round(15*k(t,T.fifteen-.1,T.fifteen+.5))+' KILLED';if(z0)spark(t,[[-1.0,1.5,.9],[-.2,1.45,.9],[-.6,.65,.9]]);
    {const a=k(t,T.fifteen-.3,T.fifteen+.2)-k(t,T.cwe-.2,T.cwe+.3),b=k(t,T.cwe-.2,T.cwe+.3)-k(t,T.nota+.4,T.nota+1.0);cam([.5*a-.5*b,1.25,6.7-.9*(a+b),.5*a-.5*b,1.12,0],undefined,0,t);}CAPY=76;
  }else if(t<S.thinks){ // ---- lion creeps up, sees two big eyes (diagram)
    const cr=k(t,S.creeps,S.sees),see=t>=S.sees,st=k(t,S.sees,T.staring);cset(c0,.9,-.6,RV-.5,{eyes:1+(see?.18*bump(t,S.sees+.1,S.sees+.6):0),graze:.9,t});
    lset(leo,lerp(-1.2,-.9,cr),.2,PI/2-.3,{walk:see?0:.7,ph:t*9,crouch:see?.3:.75,look:see?-.25:-.5,ex:see?'wow':'sneak',t});
    if(see){arr[0].set([.33,1.1,-.08],[-.1,1.12,.4],k(t,S.sees+.25,T.staring-.1));arr[1].set([.7,1.14,.1],[-.05,1.32,.42],k(t,S.sees+.4,T.staring));
      put(neil,1.0,0,1.5,-.75);neil.g.scale.setScalar(.62);expr(neil,'happy');pose(neil,{aL:[1.5,.5,0],aR:[.2,0,0],hy:.3,y:idle(t)});neil.g.visible=st>.3;}
    cam(STK,STK2,k(t,S.creeps,S.sees+.4),t);CAPY=72;
  }else if(t<S.away){ // ---- thinks it's been spotted (lion face)
    tgset(0,-.9,1.1,1.1);tgset(1,1.0,1.2,1.1);lset(leo,0,1.6,.12*Math.sin(t*14)*(1-k(t,T.spotted,T.spotted+.5)),{ex:'wow',crouch:.2,t,hx:-.05});
    cam([0,1.1,5.9,0,1.08,1.6],[0,1.1,5.5,0,1.08,1.6],k(t,S.thinks,S.away),t,.02);CAPY=74;
  }else if(t<S.live){ // ---- and walks away
    const u=k(t,S.away,S.live);cset(c0,.9,-.6,RV-.5,{eyes:1,graze:.9+.1*Math.sin(t*5),t});
    lset(leo,-.3-.5*(t-S.away)/(S.live-S.away),.2,-PI/2+.3,{walk:1,ph:t*9,look:.5,ex:'sad',t});
    cam(STK2,STK,u,t);CAPY=72;
  }else if(t<S.so){ // ---- the cows live
    cset(c0,-.15,.5,.45,{look:-.3,y:.06*Math.abs(Math.sin(t*8)),t});cset(c1,1.0,-.6,-.5,{graze:.6+.4*Math.sin(t*4),t});cset(c4,-1.35,-.8,.9,{graze:.6+.4*Math.sin(t*4+2),t});
    spark(t,[[-.75,1.75,1.2],[.55,1.8,1.2],[.1,.55,1.4]]);
    cam([0,1.2,5.2,0,1.02,.5],[0,1.2,4.8,0,1.02,.5],k(t,S.live,S.so),t);CAPY=74;
  }else if(t<S.end){ // ---- and so do the lions
    lset(leo,.55,.7,-.45,{lie:1,ex:'happy',look:.15,t});put(farm,-.58,0,.7,.4);expr(farm,'happy');pose(farm,{aR:[2.4,0,.5+.3*Math.sin(t*9)],aL:[.2,0,0],y:idle(t)});
    cam([0,1.25,5.5,0,.8,.7],[0,1.25,5.1,0,.8,.7],k(t,S.so,S.end),t);CAPY=79;
  }else{ // ---- ending: the doubter, proved wrong
    if(t>=T.just-.06){cset(c0,.5,-.2,RV,{eyes:1+.12*bump(t,T.butt-.1,T.butt+.4),t});put(neil,1.22,0,-.5,-.3);expr(neil,'joy');pose(neil,{aR:[2.5,0,.3],aL:[2.5,0,.3],y:idle(t)+.06*Math.abs(Math.sin(t*8))});
      put(farm,-.55,0,1.3,.6);expr(farm,'wow');pose(farm,{aR:[.5,.4,2.3],aL:[.9,1.3,.1],hy:.3-.75*k(t,T.butt+.1,T.butt+.5),y:idle(t)});spark(t,[[.05,1.55,.7],[.98,1.5,.7],[.9,.6,.7]]);
      cam([0,1.5,7.0,0,1.28,0],[.05,1.45,6.3,.05,1.25,0],k(t,T.just,FIN-.6),t);CAPY=78;}else{
    cset(c0,.75,-.4,RV+.25,{eyes:1,t});
    put(neil,-.85,0,.2,.35);brush.visible=can.visible=true;expr(neil,'joy');pose(neil,{aR:[2.5,0,.3],aL:[.2,0,0],y:idle(t)+.05*Math.abs(Math.sin(t*8))});
    put(farm,.05,0,2.0,.1);expr(farm,'wow');pose(farm,{aR:[.5,.4,2.3],aL:[.5,.4,2.3],hx:.03,hy:.25*k(t,T.butt-.2,T.butt+.2),y:idle(t)});
    cam([0,1.65,5.9,0,1.5,1],[0,1.72,5.2,0,1.62,1.4],k(t,S.end,T.just+1),t);CAPY=77;}
  }
  moon.visible=moonG.visible=!!NIGHT;sunS.visible=sunC.visible=!NIGHT;document.getElementById('night').style.opacity=NIGHT?.5:0;document.getElementById('leak').style.opacity=NIGHT?0:1;dust.visible=true;caption(t);labels(t);
}
const bgc=document.getElementById('bg').getContext('2d'),DEPTH=new THREE.MeshBasicMaterial({colorWrite:false});let BLUR=.8,CAPY=62,NIGHT=0;
let bgMeshes=null;const sharpRoots=[],olMap=new Map();const bothMats=new Set(),both=(...a)=>a.flat().forEach(o=>{sharpRoots.push(o);o.traverse(x=>{x.layers.enable(1);if(x.material){if(x.material.side===THREE.BackSide){if(!olMap.has(x.material))olMap.set(x.material,x.material.clone());x.material=olMap.get(x.material);}bothMats.add(x.material);}});}),only=(...a)=>a.flat().forEach(o=>o.traverse(x=>x.layers.set(1)));
both(people.map(p=>p.g),cows.map(c=>c.g),leo.g,tg,puffs);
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
// sound cues for mix.py: a pop for every card, a soft whoosh for every scene change; add your own with CUES.push([time,'ding'|'thud'|'sparkle'])
window.CUES=[...L.map(o=>[+o.a.toFixed(2),'pop']),...Object.values(S).map(v=>[+v.toFixed(2),'whoosh'])];window.CUES.push([+T.eyes0.toFixed(2),'sparkle'],[+T.zero.toFixed(2),'ding'],[+(T.fifteen+.15).toFixed(2),'thud'],[+T.butt.toFixed(2),'sparkle']);
window.S=S;window.T=T;window.ready=true;
