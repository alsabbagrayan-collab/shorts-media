import * as THREE from './node_modules/three/build/three.module.js';
const W=1080,H=1920,PI=Math.PI;
const words=await (await fetch('words.json')).json();
await document.fonts.load('100px Anton');await document.fonts.load('900 100px Mont');
const clean=w=>w.toLowerCase().replace(/[^a-z0-9']/g,'');
const ph=(s,nth=0)=>{const q=s.split(' ').map(clean);for(let i=0;i<words.length;i++){if(q.every((x,j)=>words[i+j]&&clean(words[i+j].w)===x)){if(nth--===0)return words[i].s;}}throw new Error('phrase '+s);};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=x=>x*x*(3-2*x),k=(t,a,b)=>ez(cl((t-a)/(b-a))),lerp=(a,b,x)=>a+(b-a)*x;
const pop=(t,a,d=.28)=>{const x=cl((t-a)/d);if(x<=0)return 0;const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
const bump=(t,a,b)=>k(t,a,a+(b-a)*.35)*(1-k(t,b-(b-a)*.35,b));

// ---------- renderer
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true,alpha:true});
renderer.setSize(W,H,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(40,W/H,.1,300);
const hemi=new THREE.HemisphereLight(0xdcecff,0x9a7650,1.15);scene.add(hemi);hemi.layers.enableAll();
const sun=new THREE.DirectionalLight(0xfff1d6,2.3);sun.position.set(-5,9,8);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:12,bottom:-6,near:1,far:40});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;scene.add(sun,sun.target);sun.layers.enableAll();

function grad(stops,w=4,h=512){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,h);stops.forEach(([p,col])=>g.addColorStop(p,col));x.fillStyle=g;x.fillRect(0,0,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const SKY={day:grad([[0,'#2f8fe8'],[.55,'#8fd0ff'],[1,'#e6f6ff']]),dusk:grad([[0,'#141a44'],[.45,'#4a3672'],[.75,'#c8607a'],[1,'#f6a45c']]),space:grad([[0,'#060b24'],[1,'#12305e']])};
function env(m){scene.background=SKY[m];if(m==='day'){hemi.intensity=1.15;hemi.color.set(0xdcecff);sun.intensity=2.3;sun.color.set(0xfff1d6);}else if(m==='dusk'){hemi.intensity=.5;hemi.color.set(0x8f9bff);sun.intensity=.55;sun.color.set(0xff9a66);}else{hemi.intensity=1.2;hemi.color.set(0xffffff);sun.intensity=2;sun.color.set(0xffffff);}}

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
function glow(P,col,size,p=[0,0,0],top=true){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:col,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:!top,transparent:true}));s.scale.setScalar(size);s.position.set(...p);s.renderOrder=20;s.base=size;P.add(s);return s;}
const ADD=(c,o=.6)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false});
function ray(P,a,b,r=.022,col=0xffe27a,o=.85){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),len=A.distanceTo(B);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),ADD(col,o));m.renderOrder=21;m.geometry.translate(0,len/2,0);m.position.copy(A);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());m.o=o;m.set=(p,op=1)=>{m.scale.y=Math.max(p,.0001);m.visible=p>.001;m.material.opacity=o*op;};P.add(m);return m;}
function textPlane(P,txt,hgt,col='#fff',p=[0,0,0],bg){const t=ctex(512,256,(x)=>{if(bg){x.fillStyle=bg;x.fillRect(0,0,512,256);}x.font='190px Anton';x.textAlign='center';x.textBaseline='middle';x.lineWidth=26;x.lineJoin='round';x.strokeStyle='#111';if(!bg)x.strokeText(txt,256,138);x.fillStyle=col;x.fillText(txt,256,138);});const m=new THREE.Mesh(new THREE.PlaneGeometry(hgt*2,hgt),new THREE.MeshBasicMaterial({map:t,transparent:!bg}));m.position.set(...p);P.add(m);return m;}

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

// ---------- props
function bottle(P,col=0x5cc0f7){const g=G(P),sh=M(0xd6f0fb,{roughness:.2,emissive:0xbfe9ff,emissiveIntensity:.3});cyl(g,.11,.42,sh,[0,.21,0]);
  g.wm=M(col,{roughness:.2,emissive:col,emissiveIntensity:.5});g.water=add(g,new THREE.CylinderGeometry(.114,.114,.42,20),g.wm,[0,.21,0]);g.water.castShadow=false;
  cyl(g,.11,.1,sh,[0,.47,0],1,.042);cyl(g,.042,.05,sh,[0,.545,0]);g.cap=cyl(g,.052,.05,M(0x222226),[0,.59,0]);
  const hl=add(g,new THREE.BoxGeometry(.022,.3,.01),BM(0xffffff),[-.055,.22,.106]);hl.castShadow=false;
  g.level=f=>{g.water.visible=f>.01;g.water.scale.y=Math.max(f,.01);g.water.position.y=.21*f;};g.level(1);return g;}
function bulb(P,p,s=1){const g=G(P,p);g.scale.setScalar(s);g.gm=M(0xffe36b,{emissive:0xffc21a,emissiveIntensity:1});sph(g,.13,g.gm,[0,0,0]);cyl(g,.065,.09,M(0x8a8f96),[0,.15,0]);cyl(g,.045,.04,M(0x55585e),[0,.215,0]);return g;}

// =================== INTERIOR (dollhouse workshop) ===================
const IN=G(scene),BX=.25,BZ=-.4,RT=3.18,BIN=2.85,BS=1.4,UP=new THREE.Vector3(0,1,0);
{const conc=ctex(512,512,(x,w,h)=>{x.fillStyle='#9a958c';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=`rgba(${rnd()<.5?60:210},${rnd()<.5?60:200},180,${.05*rnd()})`;x.fillRect(rnd()*w,rnd()*h,rnd()*14,rnd()*14);}x.strokeStyle='rgba(60,55,50,.35)';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*w/4,0);x.lineTo(i*w/4,h);x.moveTo(0,i*h/4);x.lineTo(w,i*h/4);x.stroke();}for(let i=0;i<5;i++){x.fillStyle='rgba(30,25,20,.25)';x.beginPath();x.ellipse(rnd()*w,rnd()*h,20+rnd()*30,12+rnd()*20,rnd()*3,0,7);x.fill();}},[1.5,1.2]);
 const brick=ctex(512,512,(x,w,h)=>{x.fillStyle='#e0b98a';x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle=`rgba(120,80,40,${.06*rnd()})`;x.fillRect(rnd()*w,rnd()*h,rnd()*30,rnd()*8);}for(let p=0;p<7;p++){const px=rnd()*w,py=rnd()*h;for(let r=0;r<4;r++)for(let c=0;c<4;c++){if(rnd()<.3)continue;x.fillStyle=['#b5553a','#c4623f','#a84a32'][Math.floor(rnd()*3)];x.fillRect(px+c*44+(r%2)*22,py+r*22,40,18);}}},[1.4,1]);
 const tin=ctex(256,64,(x,w,h)=>{for(let i=0;i<w;i++){const v=150+60*Math.sin(i/w*PI*2*8);x.fillStyle=`rgb(${v},${v+6},${v+12})`;x.fillRect(i,0,1,h);}for(let i=0;i<40;i++){x.fillStyle=`rgba(150,80,30,${.25*rnd()})`;x.fillRect(rnd()*w,rnd()*h,rnd()*20,rnd()*10);}},[2,1]);
 const dirt=ctex(512,512,(x,w,h)=>{x.fillStyle='#d9b176';x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=`rgba(150,105,55,${.25+.3*rnd()})`;const q=3+rnd()*5;x.fillRect(rnd()*w,rnd()*h,q,q);}for(let i=0;i<1500;i++){x.fillStyle=`rgba(${rnd()<.5?120:240},${rnd()<.5?90:210},120,${.08*rnd()})`;x.beginPath();x.arc(rnd()*w,rnd()*h,rnd()*7,0,7);x.fill();}},[6,6]);
 const yard=add(IN,new THREE.PlaneGeometry(60,40),M(0xffffff,{map:dirt}),[0,-.01,2]);yard.rotation.x=-PI/2;yard.castShadow=false;
 const fl=add(IN,new THREE.PlaneGeometry(3.9,3.1),M(0xffffff,{map:conc}),[0,.005,-.45]);fl.rotation.x=-PI/2;fl.castShadow=false;
 box(IN,3.9,.08,.12,M(0x6f6a62),[0,.02,1.1],0);
 const wm=M(0xffffff,{map:brick});box(IN,4.1,3.1,.12,wm,[0,1.55,-2.06],0);const wm2=M(0xf0d9b8,{map:brick});box(IN,.12,3.1,3.2,wm2,[-2.01,1.55,-.45]);box(IN,.12,3.1,3.2,wm2,[2.01,1.55,-.45]);
 IN.roof=box(IN,4.6,.08,3.7,M(0xffffff,{map:tin}),[0,RT-.04,-.4]);
 box(IN,4.3,.1,.1,M(0x7a5230),[0,3.05,-1.5],0);IN.beam=box(IN,4.3,.1,.1,M(0x7a5230),[0,3.05,.3],0);IN.gap=box(IN,.34,.085,.03,BM(0xfff6c8),[BX,RT-.04,BZ+.01],0);
 // workbench + pegboard
 const wood=M(0x9b6a3c),dk=M(0x5b3b20);box(IN,1.15,.08,.6,wood,[-1.3,.86,-1.62]);for(const x of[-1.8,-.8])for(const z of[-1.85,-1.4])box(IN,.07,.82,.07,dk,[x,.41,z],0);
 box(IN,.34,.2,.22,M(0xc0392b),[-1.5,1.0,-1.62]);box(IN,.3,.03,.03,M(0x888888),[-1.5,1.12,-1.62],0);cyl(IN,.07,.16,M(0xf2c14e),[-1.0,.98,-1.6]);
 box(IN,1.1,.75,.04,M(0xb89468),[-1.25,1.85,-1.98]);const st=M(0x9aa3ad,{metalness:.5,roughness:.4});
 [[-1.6,.34],[-1.42,.26],[-1.26,.4]].forEach(([x,l])=>{box(IN,.04,l,.03,st,[x,1.92-l/2+.1,-1.95]);cyl(IN,.04,.03,st,[x,2.03,-1.95],1).rotation.x=PI/2;});
 box(IN,.05,.3,.03,M(0x7a4a22),[-1.0,1.8,-1.95]);box(IN,.18,.09,.06,st,[-1.0,1.98,-1.95]);box(IN,.3,.035,.03,M(0xd62828),[-.92,1.6,-1.95]);
 // shelf, tires, drum
 box(IN,.9,.05,.22,wood,[.75,2.2,-1.88]);[[.45,0xe63946],[.7,0x457b9d],[.95,0xf4a261]].forEach(([x,c])=>cyl(IN,.085,.2,M(c),[x,2.33,-1.88]));
 const rub=M(0x26262a);for(let i=0;i<3;i++){const t=add(IN,new THREE.TorusGeometry(.27,.12,12,24),rub,[1.45,.12+i*.23,-1.5],new THREE.TorusGeometry(.27,.12+OD,12,24));t.rotation.x=PI/2;}
 const lean=add(IN,new THREE.TorusGeometry(.27,.12,12,24),rub,[1.62,.38,-.55],new THREE.TorusGeometry(.27,.12+OD,12,24));lean.rotation.set(0,PI/2-.25,0);lean.rotation.z=.0;
 cyl(IN,.26,.8,M(0x2a6f97),[-1.55,.4,-.75]);cyl(IN,.265,.04,M(0x1d4e6b),[-1.55,.55,-.75],0);cyl(IN,.265,.04,M(0x1d4e6b),[-1.55,.25,-.75],0);
 // foreground + background
 for(const[x,z,s]of[[-2.0,3.6,1],[2.05,4.2,1.15]]){const b=G(IN,[x,0,z]);b.scale.setScalar(s);cyl(b,.2,.3,M(0xb5651d),[0,.15,0],1,.26);for(let i=0;i<6;i++)sph(b,.2+rnd()*.1,M(i%2?0x3f9b4b:0x58b368),[(rnd()-.5)*.4,.5+rnd()*.3,(rnd()-.5)*.3]);}
 for(const[x,y,z,s,c]of[[-6,-1,-16,7,0x6fbf73],[5,-2,-20,9,0x4fa866],[0,-4,-26,11,0x7fcf88]]){const hmesh=add(IN,new THREE.SphereGeometry(s,32,16),M(c),[x,y,z]);hmesh.scale.y=.75;hmesh.castShadow=false;}
}
for(const[x,z,r]of[[-1.3,3.4,.2],[1.35,3.7,-.3]]){const t=add(IN,new THREE.TorusGeometry(.27,.12,12,24),M(0x26262a),[x,.12,z],new THREE.TorusGeometry(.27,.12+OD,12,24));t.rotation.x=PI/2;}
{const b=G(IN,[1.3,0,3.0]);box(b,.5,.26,.3,M(0xc0392b),[0,.13,0]);box(b,.3,.04,.04,M(0x888888),[0,.3,0],0);const p=G(IN,[-1.25,0,4.3]);cyl(p,.2,.3,M(0xb5651d),[0,.15,0],1,.26);for(let i=0;i<6;i++)sph(p,.2+rnd()*.1,M(i%2?0x3f9b4b:0x58b368),[(rnd()-.5)*.4,.5+rnd()*.3,(rnd()-.5)*.3]);}
{const cols=[0xe53935,0xfdd835,0x1e88e5,0x43a047,0xffffff];for(let i=0;i<13;i++){const u=i/12,x=-3.6+7.2*u,y=4.75-1.1*Math.sin(u*PI)*.5-.25*u;const f=add(IN,new THREE.ConeGeometry(.16,.3,3),BM(cols[i%5]),[x,y,-3]);f.rotation.z=PI;f.scale.z=.1;f.castShadow=false;}const ln=add(IN,new THREE.BoxGeometry(7.4,.015,.015),BM(0x333333),[0,4.62,-3]);ln.rotation.z=-.035;ln.castShadow=false;
 for(const[px,pz,ph_]of[[-2.9,-4.5,5.2],[3.0,-5.5,5.8]]){const p=G(IN,[px,0,pz]);const tr=cyl(p,.14,ph_,M(0x8a6a3c),[0,ph_/2,0],0,.1);tr.rotation.z=px<0?.06:-.05;for(let i=0;i<8;i++){const l=add(p,new THREE.BoxGeometry(1.7,.04,.42),M(i%2?0x3f9b4b:0x2f8040),[0,ph_,0]);l.geometry.translate(.85,0,0);l.rotation.set(0,i*PI/4,-.35-.1*(i%3));l.castShadow=false;}}}

{ // ---------- rich dressing: workshop + street behind
 const wd2=M(0x6b4226),st=M(0x9aa3ad,{metalness:.5,roughness:.4}),rub=M(0x26262a);
 for(let i=0;i<7;i++){const v=cyl(IN,.05,.3,wd2,[-1.65+i*.55,2.84,-1.93],0);v.rotation.x=PI/2;}
 box(IN,1.0,.4,.03,wd2,[.2,2.62,-1.995],0);const sg=textPlane(IN,'MOSER',.32,'#fff6d8',[.2,2.62,-1.975],'#1f5fb8');sg.scale.set(1.45,1.1,1);

 for(const z of[-1.25,-.55]){const t=add(IN,new THREE.TorusGeometry(.26,.11,12,24),rub,[1.9,2.0,z],new THREE.TorusGeometry(.26,.11+OD,12,24));t.rotation.y=PI/2;}
 cyl(IN,.09,.24,M(0xf2c14e),[-.62,.12,-1.72]);box(IN,.26,.34,.14,M(0xd62828),[-.3,.17,-1.76]);cyl(IN,.03,.06,M(0x222222),[-.24,.37,-1.76],0);
 box(IN,.34,.44,.02,M(0xfff8e7),[-.42,2.0,-1.985],0);box(IN,.34,.1,.025,M(0xd62828),[-.42,2.17,-1.985],0);box(IN,.42,.3,.02,M(0xf2c14e),[1.5,1.55,-1.985],0);
 const mb=G(IN,[.95,0,-1.5]);mb.rotation.y=.2;mb.scale.setScalar(.82);for(const x of[-.5,.5]){const w=add(mb,new THREE.TorusGeometry(.25,.07,10,22),rub,[x,.32,0],new THREE.TorusGeometry(.25,.07+OD,10,22));cyl(mb,.05,.05,st,[x,.32,0],0).rotation.x=PI/2;}
 box(mb,.62,.2,.2,M(0xe53935),[0,.62,0]);box(mb,.34,.08,.22,M(0x222222),[-.2,.76,0]);const fk=box(mb,.05,.6,.05,st,[.42,.6,0],0);fk.rotation.z=-.35;box(mb,.05,.05,.5,st,[.52,.9,0],0);box(mb,.3,.22,.16,M(0x444a52),[0,.42,0]);
 // street behind
 const bld=(x,z,w,h,c,sh)=>{const b=G(IN,[x,0,z]);box(b,w,h,2,M(c),[0,h/2,0]);for(let i=0;i<5;i++)box(b,w/9,.22,2.02,M(c),[-w/2+w/10+i*w/5,h+.11,0],0);
   for(const[wx,wy]of[[-w/4,h-1.0],[w/4,h-1.0]]){box(b,.5,.62,.05,M(0x23303a),[wx,wy,1.01],0);box(b,.2,.66,.06,M(sh),[wx-.36,wy,1.03]);box(b,.2,.66,.06,M(sh),[wx+.36,wy,1.03]);box(b,.66,.06,.1,M(0x6b4226),[wx,wy-.36,1.04],0);}
   const aw=box(b,w*.7,.05,.6,M(0xffffff),[0,h-1.75,1.25]);aw.rotation.x=.4;for(let i=0;i<4;i++){const s_=box(b,w*.7/8,.055,.6,M(0xe53935),[-w*.35+w*.7/16+i*w*.7/4,h-1.75,1.25],0);s_.rotation.x=.4;}return b;};
 bld(-2.75,-5,2.5,5.3,0xe3a06f,0x1e88e5);bld(2.95,-6,2.7,4.7,0x79b7c9,0xe53935);bld(.2,-9,3.2,5.9,0xf0c36a,0x43a047);
 const pole=G(IN,[2.25,0,-3.3]);cyl(pole,.07,6.4,M(0x5b4630),[0,3.2,0],0);box(pole,1.1,.08,.08,M(0x5b4630),[0,6.0,0],0);for(const dx of[-.45,.45]){const w=add(IN,new THREE.BoxGeometry(14,.014,.014),BM(0x222222),[2.25+dx,5.92,-3.3]);w.rotation.z=.02;w.castShadow=false;cyl(pole,.03,.1,M(0xdddddd),[dx,6.08,0],0);}
 for(let i=0;i<10;i++){const tx=(rnd()-.5)*5.5,tz=1.6+rnd()*3.2;if(Math.abs(tx)<1.1)continue;const tf=G(IN,[tx,0,tz]);for(let j=0;j<4;j++){const c=add(tf,new THREE.ConeGeometry(.035,.22+rnd()*.1,5),M(0x4a9b3f),[(rnd()-.5)*.12,.1,(rnd()-.5)*.1]);c.rotation.z=(rnd()-.5)*.6;c.castShadow=false;}}
 for(let i=0;i<14;i++){const p=sph(IN,.03+rnd()*.035,M(0x9a8f80),[(rnd()-.5)*5,.02,1.5+rnd()*3.5],0);p.scale.y=.6;}
}
const dust=G(scene);for(let i=0;i<30;i++){const d=glow(dust,0xfff3d0,.05+rnd()*.07,[0,0,0],false);d.material.opacity=.25+rnd()*.3;d.u=[rnd(),rnd(),rnd(),rnd()];}
const sunS=glow(IN,0xfff3b0,3.2,[1.35,4.35,-4],false),sunC=add(IN,new THREE.CircleGeometry(.42,32),BM(0xfff6c8),[1.35,4.35,-4.05]);sunC.castShadow=false;
const clouds=[];for(const[x,y,z,s]of[[-1.6,4.5,-6,1],[2.6,5.6,-9,1.3],[-3,6.3,-10,1.2],[.4,6.6,-8,.9]]){const c=G(IN,[x,y,z]);c.scale.setScalar(s);for(const[dx,dy,r]of[[0,0,.3],[.3,.05,.24],[-.3,.02,.22],[.1,.15,.22]]){const m=add(c,new THREE.SphereGeometry(r,16,12),BM(0xffffff),[dx,dy,0]);m.castShadow=false;}c.x0=x;clouds.push(c);}
const dark=add(IN,new THREE.PlaneGeometry(3.92,3.12),new THREE.MeshBasicMaterial({color:0x04060f,transparent:true,opacity:0,depthWrite:false}),[0,1.55,1.04]);dark.castShadow=dark.receiveShadow=false;dark.renderOrder=5;
const cb=bottle(IN);cb.position.set(BX,BIN,BZ);cb.scale.setScalar(BS);
const holeT=add(IN,new THREE.CircleGeometry(.18,24),BM(0x08080a),[BX,RT+.004,BZ]);holeT.rotation.x=-PI/2;const holeB=add(IN,new THREE.CircleGeometry(.18,24),BM(0xfff6c8),[BX,RT-.085,BZ]);holeB.rotation.x=PI/2;holeT.castShadow=holeB.castShadow=false;
const seal=add(IN,new THREE.TorusGeometry(.19,.04,10,24),M(0xd9d4c7),[BX,RT+.01,BZ],new THREE.TorusGeometry(.19,.04+OD,10,24));seal.rotation.x=PI/2;
const hb=bulb(IN,[-1.6,2.5,-1.3]);const hbw=box(IN,.02,.38,.02,M(0x222222),[-1.6,2.9,-1.3],0);const hbg=glow(IN,0xffd27a,2.2,[-1.6,2.45,-1.3]);
const bl=new THREE.PointLight(0xfff0c8,0,9,1.4);bl.position.set(BX,2.6,BZ+.3);IN.add(bl);bl.layers.enableAll();
const bg1=glow(IN,0xfff2b8,1.7,[BX,2.6,BZ]),bg2=glow(IN,0xffe9a0,6,[BX,2.0,BZ]);
const cone=add(IN,new THREE.ConeGeometry(1.9,2.85,32,1,true),ADD(0xffe9a0,.1),[BX,1.42,BZ]);cone.castShadow=cone.receiveShadow=false;cone.renderOrder=19;
const pool=add(IN,new THREE.CircleGeometry(1.7,40),new THREE.MeshBasicMaterial({map:glowT,color:0xffe9a0,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false}),[BX,.03,BZ]);pool.rotation.x=-PI/2;pool.castShadow=pool.receiveShadow=false;pool.renderOrder=19;
const shaft=add(IN,new THREE.CylinderGeometry(.17,.34,3.1,20,1,true),ADD(0xfff2b8,.26),[BX,1.55,BZ]);shaft.geometry.translate(0,-1.55,0);shaft.position.y=3.1;shaft.castShadow=shaft.receiveShadow=false;shaft.renderOrder=19;
const spot=add(IN,new THREE.CircleGeometry(.36,32),new THREE.MeshBasicMaterial({map:glowT,color:0xfff6c8,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false}),[BX,.03,BZ]);spot.rotation.x=-PI/2;spot.castShadow=spot.receiveShadow=false;spot.renderOrder=19;
const spot2=add(IN,new THREE.CircleGeometry(.17,32),ADD(0xffffff,.9),[BX,.035,BZ]);spot2.rotation.x=-PI/2;spot2.castShadow=spot2.receiveShadow=false;spot2.renderOrder=19;
const inRays=[-.1,0,.1].map(d=>ray(IN,[BX+1.25+d,5.2,BZ],[BX+.1+d*.4,3.5,BZ],.02,0xfff0a0,.9));const inRaysH=[-.1,0,.1].map(d=>ray(IN,[BX+1.25+d,5.2,BZ],[BX+d*.6,3.2,BZ],.02,0xfff0a0,.9));
const zig=[ray(IN,[BX+.1,3.5,BZ],[BX-.1,3.4,BZ],.024,0xffffff,1),ray(IN,[BX-.1,3.43,BZ],[BX+.1,3.15,BZ],.024,0xffffff,1),ray(IN,[BX+.1,3.15,BZ],[BX,2.88,BZ],.024,0xffffff,1)];
const fan=[];for(let i=0;i<11;i++){const a=-1.35+i*.27,L=Math.min(3.4,2.85/Math.cos(a),a?Math.abs((a>0?1.9-BX:-1.9-BX)/Math.sin(a)):9);fan.push(ray(IN,[BX,2.87,BZ],[BX+Math.sin(a)*L,2.87-Math.cos(a)*L,BZ],.026,0xffe27a,.8));}
const eqb=G(IN,[BX+.42,1.75,BZ+.3]);box(eqb,.2,.055,.03,BM(0x1a1410),[0,.06,0],0);box(eqb,.2,.055,.03,BM(0x1a1410),[0,-.06,0],0);{const b=bottle(eqb);b.scale.setScalar(.62);b.position.set(-.36,-.19,0);}const eqBulb=bulb(IN,[BX+1.0,1.72,BZ+.3],1.5);eqBulb.rotation.z=PI;const eqG=glow(IN,0xffd86b,1.4,[BX+1.0,1.72,BZ+.3]);
// thought bubble
const tb=G(IN,[0,2.55,1.75]);{const o=add(tb,new THREE.CircleGeometry(.66,40),BM(0x1a1410),[0,0,-.01]);o.scale.set(1.34,.82,1);const w=add(tb,new THREE.CircleGeometry(.63,40),BM(0xffffff),[0,0,0]);w.scale.set(1.36,.82,1);
 for(const[x,y,r]of[[-.62,-.62,.1],[-.82,-.82,.06],[.62,-.62,.1],[.82,-.82,.06]]){add(tb,new THREE.CircleGeometry(r+.025,20),BM(0x1a1410),[x,y,-.01]);add(tb,new THREE.CircleGeometry(r,20),BM(0xffffff),[x,y,0]);}
 const b=bottle(tb);b.scale.setScalar(.62);b.position.set(-.6,-.2,.12);box(tb,.14,.04,.02,BM(0x1a1410),[-.26,.04,.05],0);box(tb,.14,.04,.02,BM(0x1a1410),[-.26,-.05,.05],0);const u=bulb(tb,[.08,-.02,.12],1.25);u.rotation.z=PI;tb.q=textPlane(tb,'?',.46,'#e63946',[.55,.02,.1]);
 tb.traverse(o=>{o.castShadow=o.receiveShadow=false;});}
// roof-work props
const sparks=[];for(let i=0;i<16;i++){const s=add(IN,new THREE.SphereGeometry(.025,6,6),BM(i%2?0xffe066:0xff9f1c),[0,0,0]);s.castShadow=false;sparks.push(s);}

// =================== EXTERIOR hillside ===================
const EX=G(scene),houses=[];
{const g=add(EX,new THREE.PlaneGeometry(80,60),M(0xcfa66b),[0,0,6]);g.rotation.x=-PI/2;g.castShadow=false;
 const rows=[{y:0,z:-1,xs:[-1.2,1.1]},{y:1.45,z:-3.5,xs:[-2.2,0,2.15]},{y:2.9,z:-6,xs:[-1.3,1.15]},{y:4.3,z:-8.5,xs:[-2.5,-.1,2.4]}],pal=[0xe76f51,0x2a9d8f,0xe9c46a,0x8ecae6,0xf28482,0x90be6d,0xffd6a5,0xb5838d,0xf4a261,0x84c5d4];let n=0;
 rows.forEach((r,ri)=>{if(ri)box(EX,30,r.y+3,2.6,M(ri%2?0xa9825a:0xb88f62),[0,(r.y-3)/2,r.z-.1],0);
  r.xs.forEach(x=>{const h=G(EX,[x,r.y,r.z]),c=pal[n%10];box(h,1.75,1.6,1.5,M(c),[0,.8,0]);const rf=box(h,2.05,.08,1.85,M(0xaab3ba,{metalness:.3,roughness:.5}),[0,1.66,0]);rf.rotation.x=.06;
   box(h,.42,.85,.05,M(0x6b4226),[-.45,.43,.76]);h.wm=new THREE.MeshBasicMaterial({color:0xffd66b});const wn=add(h,new THREE.PlaneGeometry(.5,.45),h.wm,[.38,.95,.77]);wn.castShadow=false;box(h,.6,.06,.05,M(0xffffff),[.38,.7,.77],0);box(h,.04,.45,.03,M(0xffffff),[.38,.95,.775],0);
   h.gl=glow(h,0xffc85a,1.5,[.38,.95,.85],false);h.b=bottle(h);h.b.scale.setScalar(1.2);h.b.position.set(.3,1.5,.2);h.bg=glow(h,0xfff2b8,1.6,[.3,1.85,.2]);if(n%3===0){cyl(h,.22,.34,M(0x1e88e5),[-.5,1.9,-.3]);cyl(h,.23,.04,M(0x1565c0),[-.5,2.08,-.3],0);}const aw=box(h,.62,.04,.4,M(n%2?0xe53935:0x43a047),[-.45,1.0,.95]);aw.rotation.x=.45;h.i=n++;houses.push(h);});});
 for(const[px,pz,py]of[[-3.3,-2,0],[3.4,-4.8,1.45]]){cyl(EX,.07,5.2,M(0x5b4630),[px,py+2.6,pz],0);box(EX,1.0,.08,.08,M(0x5b4630),[px,py+5.0,pz],0);}
 {const w=add(EX,new THREE.BoxGeometry(7.4,.016,.016),BM(0x222222),[.05,5.7,-3.4]);w.rotation.set(0,.4,.215);w.castShadow=false;}
 for(const[px,pz,py,ph_]of[[-3.0,-6.4,2.9,3.4],[3.2,-1.2,0,3.6]]){const p=G(EX,[px,py,pz]);cyl(p,.12,ph_,M(0x8a6a3c),[0,ph_/2,0],0,.09);for(let i=0;i<8;i++){const l=add(p,new THREE.BoxGeometry(1.4,.04,.36),M(i%2?0x3f9b4b:0x2f8040),[0,ph_,0]);l.geometry.translate(.7,0,0);l.rotation.set(0,i*PI/4,-.35-.1*(i%3));l.castShadow=false;}}
 for(const[x,y,z,s,c]of[[-9,3,-18,9,0x5aa469],[8,2,-20,10,0x4a9a5c]]){const hm=add(EX,new THREE.SphereGeometry(s,32,16),M(c),[x,y,z]);hm.scale.y=.7;hm.castShadow=false;}
 for(const[x,z,s]of[[-2.75,1.2,1.1],[2.8,.6,1.2]]){const b=G(EX,[x,0,z]);b.scale.setScalar(s);for(let i=0;i<6;i++)sph(b,.22+rnd()*.1,M(i%2?0x3f9b4b:0x58b368),[(rnd()-.5)*.5,.25+rnd()*.3,(rnd()-.5)*.3]);}
}
const stars=G(EX);for(let i=0;i<60;i++){const s=add(stars,new THREE.CircleGeometry(.05+rnd()*.06,6),BM(0xffffff),[(rnd()-.5)*30,7+rnd()*12,-24]);s.castShadow=false;}
const moon=add(EX,new THREE.CircleGeometry(.7,32),BM(0xfdf6d8),[2.6,11.5,-23]);moon.castShadow=false;const moonG=glow(EX,0xfdf6d8,5,[2.6,11.5,-22.9],false);

// =================== BENCH close-up ===================
const BEN=G(scene);
{const wallT=ctex(512,512,(x,w,h)=>{x.fillStyle='#e9c592';x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle=`rgba(120,80,40,${.07*rnd()})`;x.fillRect(rnd()*w,rnd()*h,rnd()*40,rnd()*8);}for(let p=0;p<6;p++){const px=rnd()*w,py=rnd()*h;for(let r=0;r<3;r++)for(let c=0;c<3;c++){x.fillStyle=['#b5553a','#c4623f'][Math.floor(rnd()*2)];x.fillRect(px+c*44+(r%2)*22,py+r*22,40,18);}}},[2,2]);
 const w=add(BEN,new THREE.PlaneGeometry(9,7),M(0xffffff,{map:wallT}),[0,2,-1.3]);w.castShadow=false;
 box(BEN,3.4,.1,1.1,M(0x9b6a3c),[0,.95,.4]);box(BEN,3.4,1.0,.06,M(0x7a5230),[0,.45,.93],0);box(BEN,3.4,.05,.07,M(0x5b3b20),[0,.6,.94],0);
 box(BEN,.6,.7,.05,M(0x23303a),[.5,2.25,-1.27],0);for(const sx of[-.42,.42])box(BEN,.24,.74,.06,M(0x1e88e5),[.5+sx,2.25,-1.25]);box(BEN,.76,.07,.12,M(0x6b4226),[.5,1.86,-1.24],0);box(BEN,.34,.2,.22,M(0xc62828),[.66,1.1,.1]);box(BEN,.3,.03,.03,M(0x888888),[.66,1.22,.1],0);cyl(BEN,.06,.14,M(0xf2c14e),[-.2,1.07,.05]);
 const d=BEN.deco=G(BEN);box(d,1.0,.06,.2,M(0x7a5230),[-.55,2.25,-1.2]);cyl(d,.07,.18,M(0xe63946),[-.75,2.37,-1.2]);cyl(d,.07,.14,M(0x2a9d8f),[-.5,2.35,-1.2]);

}
const fb=bottle(BEN);fb.position.set(.22,1.0,.45);fb.cap.visible=false;
const fauc=G(BEN,[.22,0,.45]);{const st=M(0xb8c0c8,{metalness:.6,roughness:.3});const p1=cyl(fauc,.035,.9,st,[.45,2.02,0]);p1.rotation.z=PI/2;cyl(fauc,.035,.16,st,[0,1.96,0]);sph(fauc,.045,st,[0,2.03,0]);box(fauc,.12,.03,.03,M(0xd62828),[.3,2.09,0]);cyl(fauc,.015,.07,st,[.3,2.06,0],0);}
const stream=add(BEN,new THREE.CylinderGeometry(.022,.028,1,10),M(0x6cc6ff,{emissive:0x3aa0ee,emissiveIntensity:.4}),[.22,1.5,.45]);stream.castShadow=false;
const jug=G(BEN);{const wh=M(0xfdfdfd,{roughness:.4});box(jug,.26,.3,.14,wh,[-.14,-.26,0]);cyl(jug,.045,.1,wh,[-.04,-.07,0]);cyl(jug,.052,.03,M(0x1d6fd6),[-.04,-.02,0]);const hd=add(jug,new THREE.TorusGeometry(.07,.02,8,16,PI),wh,[-.27,-.2,0],new THREE.TorusGeometry(.07,.02+OD,8,16,PI));hd.rotation.z=PI/2;
 const lab=textPlane(jug,'BLEACH',.12,'#ffffff',[-.14,-.28,.072],'#d62828');lab.scale.set(.95,1,1);
 sph(jug,.052,BM(0x141414),[-.33,-.2,0],0);}
const jArm=[cyl(BEN,.03,1,BM(0x141414),[0,0,0],0),cyl(BEN,.03,1,BM(0x141414),[0,0,0],0)];
function between(m,a,b){const d=b.clone().sub(a);m.position.copy(a).addScaledVector(d,.5);m.scale.y=d.length();m.quaternion.setFromUnitVectors(UP,d.normalize());}
const bstream=add(BEN,new THREE.CylinderGeometry(.012,.016,.2,8),M(0xf7f48b,{emissive:0xd9d43a,emissiveIntensity:.6}),[.255,1.71,.45]);bstream.castShadow=false;const fHand=sph(BEN,.052,BM(0x141414),[.1,1.22,.52],0);
const blobs=[0,1].map(()=>{const s=sph(BEN,.03,M(0xf7f48b,{emissive:0xd9d43a,emissiveIntensity:.5}),[0,0,0]);s.scale.set(1,1.5,1);return s;});
const fb2=bottle(BEN,0x4fb4f2);fb2.position.set(-.33,1.0,.45);const fb3=bottle(BEN,0x4fb4f2);fb3.position.set(.33,1.0,.45);
const algae=[];for(let i=0;i<14;i++){const a=rnd()*PI-PI/2;const s=add(fb2,new THREE.SphereGeometry(.014+rnd()*.016,8,6),BM(0x2f5d1e),[Math.sin(a)*.116,.04+rnd()*.36,Math.cos(a)*.116]);s.castShadow=false;algae.push(s);}
const xm=G(BEN,[-.33,1.86,.45]);for(const r of[.78,-.78]){const b=box(xm,.3,.07,.04,BM(0xe63946),[0,0,0]);b.rotation.z=r;}
const ck=G(BEN,[.33,1.86,.45]);{const a=box(ck,.14,.07,.04,BM(0x2fbf5b),[-.09,-.05,0]);a.rotation.z=-.8;const b=box(ck,.3,.07,.04,BM(0x2fbf5b),[.06,.02,0]);b.rotation.z=.95;}
const spk=[[.5,1.5],[.16,1.3],[.52,1.15]].map(([x,y])=>glow(BEN,0xffffff,.22,[x,y,.6]));

// =================== GLOBE ===================
const GL=G(scene);
const earthT=ctex(2048,1024,(x,w,h)=>{x.fillStyle='#2f8ae0';x.fillRect(0,0,w,h);const P=(lo,la)=>[(lo+180)/360*w,(90-la)/180*h];const poly=(pts,c='#58c46c')=>{x.fillStyle=c;x.strokeStyle='#2f8f47';x.lineWidth=6;x.lineJoin='round';x.beginPath();pts.forEach(([a,b],i)=>{const[q,r]=P(a,b);i?x.lineTo(q,r):x.moveTo(q,r);});x.closePath();x.fill();x.stroke();};
 poly([[-165,65],[-140,70],[-95,72],[-65,60],[-55,50],[-75,35],[-80,25],[-97,18],[-90,14],[-83,8],[-78,9],[-88,18],[-97,22],[-105,22],[-118,33],[-125,48],[-150,58]]);
 poly([[-80,10],[-62,10],[-50,0],[-35,-7],[-40,-22],[-55,-35],[-67,-55],[-73,-45],[-70,-18],[-81,-5]]);
 poly([[-17,15],[-10,30],[10,37],[32,31],[43,11],[51,11],[40,-15],[32,-28],[20,-35],[12,-17],[9,3],[-8,5]]);
 poly([[-10,37],[-9,43],[0,49],[8,54],[5,60],[15,70],[30,70],[70,73],[110,75],[140,72],[170,66],[160,58],[140,50],[130,40],[122,30],[110,20],[105,10],[100,13],[95,17],[88,22],[80,10],[73,20],[60,25],[57,20],[45,13],[35,30],[36,37],[27,37],[20,39],[12,44],[3,42]]);
 poly([[114,-22],[130,-12],[142,-11],[153,-27],[147,-38],[131,-32],[116,-34]]);poly([[-50,60],[-20,70],[-25,82],[-60,80],[-70,76]],'#e8f4f8');
 for(const[a,b,rx,ry]of[[122,13,4,7],[102,0,3,6],[114,0,5,4],[121,-3,2,4],[140,-5,7,3],[138,37,3,6],[-2,54,3,5],[47,-19,3,7],[172,-42,3,6],[80,7,2,2]]){const[q,r]=P(a,b);x.fillStyle='#58c46c';x.beginPath();x.ellipse(q,r,rx*w/360,ry*h/180,0,0,7);x.fill();x.stroke();}
 x.fillStyle='#e8f4f8';x.fillRect(0,h*.93,w,h*.07);});
const earth=add(GL,new THREE.SphereGeometry(1.55,64,40),M(0xffffff,{map:earthT,roughness:.65}),[0,2.5,0],new THREE.SphereGeometry(1.55+.02,64,40));
const gHalo=glow(GL,0x6fc3ff,5.6,[0,2.5,-1],false);
const dots=[[-48,-19],[122,14],[78,22],[90,24],[35,-6],[-64,-34],[178,-18],[38,0],[-74,4],[-100,20],[-76,-10],[31,27],[70,30],[110,-5],[84,28],[-1,8],[8,9],[32,1],[28,-14],[25,-29],[-70,-33],[-65,-17],[-90,15],[-87,14],[-72,19],[-70,18.5],[106,16],[105,12],[102,4],[-15,14],[40,9],[-56,-25],[100,15]].map(([lo,la],i)=>{const ph_=(lo+180)/360*2*PI,th=(90-la)/180*PI,r=1.58,p=[-r*Math.cos(ph_)*Math.sin(th),r*Math.cos(th),r*Math.sin(ph_)*Math.sin(th)];const d=G(earth,p);const s=add(d,new THREE.SphereGeometry(.04,10,8),BM(0xfff6c0));s.castShadow=false;d.gl=glow(d,0xffe27a,.42,[0,0,0],false);d.lo=lo;d.i=i;return d;});
const gstars=G(GL);for(let i=0;i<70;i++){const s=add(gstars,new THREE.CircleGeometry(.03+rnd()*.04,6),BM(0xffffff),[(rnd()-.5)*14,(rnd()-.2)*14,-8]);s.castShadow=false;}

// =================== characters ===================
const alf=man({shirt:0x2f7fe0,bib:1,hat:'cap',hatC:0xe53935,must:1});
const wom=man({shirt:0x3fbf74,belt:0xe85d9c,hat:'bun',hatC:0x2a1a10});
const guy=man({shirt:0xf59a2f,belt:0x8a5a2b,hat:'straw',hatC:0xf0d68a});
const eng=man({shirt:0xf7d21e,vest:1,hat:'hard',hatC:0xffffff});
const drill=G(alf.B.hR);{box(drill,.1,.14,.26,M(0xf2a900),[0,-.02,.02]);box(drill,.08,.18,.08,M(0x2a2a2e),[0,.1,-.06]);const b=cyl(drill,.014,.34,M(0xc8ced6,{metalness:.7,roughness:.3}),[0,-.02,.3],0);b.rotation.x=PI/2;drill.tip=G(drill,[0,-.02,.47]);}
const wrench=G(alf.B.hR);{const st=M(0xaab3bd,{metalness:.6,roughness:.35});box(wrench,.05,.03,.4,st,[0,0,.12]);const j=add(wrench,new THREE.TorusGeometry(.06,.025,8,14,PI*1.5),st,[0,0,.36],new THREE.TorusGeometry(.06,.025+OD,8,14,PI*1.5));j.rotation.x=PI/2;}
const handB=bottle(alf.B.hR);handB.rotation.x=PI/2;handB.position.set(0,-.02,-.2);handB.rotation.set(-PI/2,0,0);handB.position.set(0,0,.0);
const nb1=bottle(wom.B.hL),nb2=bottle(guy.B.hR);for(const b of[nb1,nb2,handB]){b.rotation.set(PI,0,0);b.position.set(0,.3,.0);b.scale.setScalar(b===handB?1.4:1.2);}handB.position.y=.36;drill.scale.setScalar(1.35);
const meter=G(eng.B.hR);{box(meter,.2,.3,.07,M(0x33373f),[0,-.12,.05]);const sc=add(meter,new THREE.PlaneGeometry(.15,.11),BM(0x7dff9a),[0,-.07,.09]);sc.castShadow=false;sph(meter,.045,M(0xffffff,{emissive:0xffffff,emissiveIntensity:.4}),[0,-.3,.05]);meter.rotation.x=PI;}
const clip=G(eng.B.hL);{box(clip,.26,.34,.03,M(0x8a5a2b),[0,-.05,.08]);box(clip,.22,.28,.01,M(0xffffff),[0,-.06,.1],0);clip.rotation.x=-1.2;}

// =================== UI ===================
const ui=document.getElementById('ui'),fade=document.getElementById('fade');
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:62%;font-size:108px;';ui.appendChild(capEl);
const HOT=new Set(['bottle','dark','bleach','ridiculous','trick','bulb','fifty','watts','thirty','countries','lit','hole','scatters','mechanic']);
function caption(t){let cur=null;for(let i=0;i<words.length;i++){const w=words[i],n=words[i+1],end=n&&n.s-w.e<.3?n.s:w.e+.22;if(t>=w.s-.02&&t<end){cur=w;break;}}
  if(!cur){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=/^(Alfredo|Moser's|Brazil\.|In|A|So|He|It|Here's|But|The|An|Around|No|Soon,|Today,|All)$/.test(cur.w)&&!/^(Alfredo|Moser's|Brazil\.)$/.test(cur.w)?cur.w.toLowerCase():cur.w;
  capEl.style.top=CAPY+'%';const s=.86+.14*pop(t,cur.s-.02,.1);capEl.style.transform=`translate(-50%,-50%) scale(${s})`;}
const L=[];function label(txt,x,y,size,a,b,col='#222',rot=-3){const e=document.createElement('div');e.className='lb';e.textContent=txt;const c=col==='#ff6b6b'?'#d62828':col==='#7dff9a'?'#178a48':'#1c1c1c';e.style.cssText+=`left:${x}%;top:${y}%;font-size:${Math.round(size*.6)}px;color:${c};`;ui.appendChild(e);const o={e,a,b,rot:rot||-3};L.push(o);return o;}
function labels(t){for(const o of L){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b))*(o.cut&&t>=o.cut?0:1);o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(${o.rot}deg)`;}}
function card(draw,x,y){const c=document.createElement('canvas');c.width=c.height=400;c.className='card';c.style.cssText=`left:${x}%;top:${y}%`;const g=c.getContext('2d');g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=14;g.beginPath();g.roundRect(20,20,360,360,50);g.fill();g.stroke();draw(g);g.strokeStyle='#e62e2e';g.lineWidth=30;g.lineCap='round';g.beginPath();g.arc(200,200,140,0,7);g.stroke();g.beginPath();g.moveTo(102,102);g.lineTo(298,298);g.stroke();ui.appendChild(c);return c;}
const cWire=card(g=>{g.strokeStyle='#333';g.lineWidth=16;g.beginPath();g.moveTo(200,250);g.bezierCurveTo(200,330,110,300,90,350);g.stroke();g.fillStyle='#4a4f58';g.beginPath();g.roundRect(145,150,110,110,22);g.fill();g.fillStyle='#b9c0c9';g.fillRect(165,95,18,60);g.fillRect(217,95,18,60);},21,17);
const cBill=card(g=>{g.fillStyle='#f3efe2';g.strokeStyle='#333';g.lineWidth=8;g.beginPath();g.moveTo(120,80);g.lineTo(280,80);g.lineTo(280,315);for(let i=0;i<8;i++)g.lineTo(280-(i+.5)*20,i%2?315:300);g.lineTo(120,315);g.closePath();g.fill();g.stroke();g.fillStyle='#1f9d55';g.font='120px Anton';g.textAlign='center';g.fillText('$',200,215);g.fillStyle='#999';g.fillRect(145,240,110,10);g.fillRect(145,265,80,10);},81,17);

// =================== timeline ===================
const S={town:ph('In 2002'),dark:ph('Alfredo'),fill:ph('So he'),bleach:ph('added two'),drill:ph('and drilled'),laugh:ph('A water bottle as'),push:ph('He pushed'),lit:ph('and the whole'),trick:ph("Here's"),hole:ph('A plain'),water:ph('But water'),clear:ph('The bleach just'),eng:ph('An engineer'),nowire:ph('No wires'),neigh:ph('Soon'),globe:ph('Today'),end:ph('All from'),fin:50.6};
for(const n in S)if(n!=='fin')S[n]-=.06;
const T={pitch:ph('pitch'),middle:ph('in the middle'),two:ph('two capfuls'),drilled:ph('drilled'),bulbq:ph('lightbulb'),sounded:ph('It sounded'),rid:ph('ridiculous'),pushed:ph('pushed'),sealed:ph('sealed'),lit2:ph('lit up'),plain:ph('plain'),spotw:ph('one small'),bends:ph('bends'),scat:ph('and scatters'),like:ph('just like'),keeps:ph('keeps'),meas:ph('measured'),fifty:ph('fifty'),bill:ph('No bill'),wanted:ph('wanted'),thirty:ph('thirty'),water3:ph('some water'),holeEnd:ph('a hole in the roof')};
label('NO ELECTRICITY NEEDED',50,9,92,.08,1.95);label('BRAZIL · 2002',50,11,120,S.town+.15,S.dark-.05,'#fff');
label('12:00 PM',34,9.5,110,T.middle,S.fill-.05);
const lx2=label('1 CAPFUL',70,24,112,S.bleach+.4,S.drill-.05);
label('HA!',64,9,150,T.rid,S.push-.05,'#fff',-10);label('HA HA!',80,19,130,T.rid+.25,S.push-.05,'#fff',8);
label('THE TRICK',50,12,170,S.trick+.05,S.hole-.02);
label('JUST A HOLE',50,9,120,S.hole+.1,S.water-.05,'#fff');label('HOLE + WATER',50,9,120,S.water+.75,S.clear-.05);
label('NO BLEACH',27,28,82,S.clear+.15,S.eng+.1,'#ff6b6b');label('BLEACH',74,28,82,S.clear+.35,S.eng+.1,'#7dff9a');L[L.length-1].cut=L[L.length-2].cut=S.eng;
const lW=label('0 W',50,12,190,T.meas,S.nowire+.02);label('TINY SPOT',74,56,96,ph('one small')+.05,S.water-.05);label('FOLLOW FOR MORE',50,12,112,50.08,52,'#fff');
label('30+ COUNTRIES',50,12,128,T.thirty-.1,S.end-.05);

const WIDE=[0,1.9,8.0,0,1.6,0],TALL=[0,2.5,10.7,0,2.4,0],CLOSEB=[-.1,1.95,5.5,-.05,2.4,-.4],ROOF=[2.0,4.2,4.7,.1,3.65,-.4],EXC=[0,3.3,14.6,0,2.95,-3];
function cam(a,b=a,x=0,t=0,dr=.04){const c=a.map((v,i)=>lerp(v,b[i],x));camera.position.set(c[0]+Math.sin(t*.7)*dr,c[1]+Math.cos(t*.55)*dr*.7,c[2]);camera.lookAt(c[3],c[4],c[5]);}
const sets=[IN,EX,BEN,GL],people=[alf,wom,guy,eng],handProps=[drill,wrench,handB,nb1,nb2];
function room({D=0,lit=0,by=null,hole=0,shaftP=0,old=0,sealS=0,cut=0,gl=1,hi=0}){dark.material.opacity=D;bl.intensity=lit*9;bg1.material.opacity=lit*.6*gl;bg2.material.opacity=lit*.32*gl;cone.material.opacity=lit*.09;pool.material.opacity=lit*.5;
  const zf=cut?BZ:1.45;IN.roof.scale.z=(zf+2.25)/3.7;IN.roof.position.z=(zf-2.25)/2;IN.beam.visible=!cut;IN.gap.visible=cut&&hole>0&&by===null;const dt=hi?3.33:cut?2.99:3.12;dark.scale.y=dt/3.12;dark.position.y=dt/2;if(cut)hole=0;
  cb.visible=by!==null;if(by!==null)cb.position.y=by;holeT.visible=holeB.visible=hole>0;holeT.scale.setScalar(Math.max(hole,.001));holeB.scale.setScalar(Math.max(hole,.001));
  shaft.visible=spot.visible=spot2.visible=shaftP>0;shaft.scale.y=Math.max(shaftP,.001);const sp=k(shaftP,.9,1);spot.material.opacity=sp;spot2.material.opacity=sp*.9;
  hb.gm.emissiveIntensity=old*1.6;hb.gm.color.set(old>.5?0xffe36b:0x5c5c58);hbg.material.opacity=old*.9;seal.visible=sealS>0&&!cut;seal.scale.setScalar(Math.max(sealS,.001));}
const idle=(t,p=0)=>.012*Math.sin(t*3+p);

function update(t){
  sets.forEach(s=>s.visible=false);people.forEach(p=>{p.g.visible=false;p.g.scale.setScalar(1);});handProps.forEach(p=>p.visible=false);alf.B.aR.visible=true;
  [inRays,inRaysH,zig,fan].flat().forEach(r=>r.set(0));eqb.visible=eqBulb.visible=false;eqG.material.opacity=0;tb.visible=false;sparks.forEach(s=>s.visible=false);
  cWire.style.display=cBill.style.display='none';fade.style.opacity=0;env('day');camera.fov=40;
  clouds.forEach((c,i)=>c.position.x=c.x0+t*.03*(i%2?1:-1));const fr=x=>x-Math.floor(x);dust.children.forEach((d,i)=>{d.position.set(-2.6+5.2*fr(d.u[0]+t*.012*(i%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),-1.2+4*d.u[2]);});sunS.scale.setScalar(3.2+.15*Math.sin(t*2));
  const inS=(a,b)=>t>=a&&t<b;
  if(t<S.town){ // ---- hook
    IN.visible=true;const lt=k(t,.5,.66),on=bump(t,.5,1.1);room({D:.6*(1-lt),lit:lt,by:BIN,cut:1,gl:1+.3*on});
    const a=k(t,.7,1.6),b=k(t,1.9,3.0);put(alf,-.5,0,.55,.15);handB.visible=true;expr(alf,lt>.5?'joy':'happy');
    const dn=0;pose(alf,{aR:[lerp(2.2,.14,dn),0,0,lerp(.5,0,dn)],aL:lt>.5?[.4,2.5-.08*Math.sin(t*6),.2]:[.14,0,0],hx:-.12*lt,y:idle(t)+.06*on});
    cam([-.35,1.75,4.9,-.3,1.6,.5],[0,1.95,8.6,0,1.6,0],a,t);if(b>0)cam([0,1.95,8.6,0,1.6,0],[.15,2.25,6.3,.2,2.35,-.4],b,t);
    fade.style.opacity=.2*bump(t,.46,.8);
  }else if(t<S.dark){ // ---- town blackout
    BLUR=0;EX.visible=true;stars.visible=moon.visible=moonG.visible=false;houses.forEach(h=>h.visible=true);const t0=ph('blackouts');
    houses.forEach(h=>{const off=t0+.08+((h.i*7)%10)*.085,f=t<off?1:(t<off+.16?(Math.sin(t*90)>0?1:.15):0);h.wm.color.setRGB(lerp(.1,1,f),lerp(.12,.86,f),lerp(.2,.35,f));h.gl.material.opacity=f*.75;h.b.visible=false;h.bg.material.opacity=0;});
    const cs=pop(t,t0+.05,.25);cWire.style.display=cs>0?'block':'none';cWire.style.left='50%';cWire.style.top='27.5%';cWire.style.transform=`translate(-50%,-50%) scale(${cs*.85}) rotate(${(4*Math.sin(t*9)).toFixed(1)}deg)`;
    cam(EXC,[0,3.2,13.2,0,2.95,-3],k(t,S.town,S.dark),t);
  }else if(t<S.fill){ // ---- workshop goes dark
    IN.visible=true;const f=T.pitch;let D=.02,old=1;const seq=[[f-.3,.45],[f-.22,.1],[f-.13,.55],[f-.06,.15],[f+.02,.62]];for(const[a,v]of seq)if(t>=a){D=v;old=v>.5?0:1;}
    room({D,old});const gone=t>f+.02;put(alf,.35,0,.2,-.2);wrench.visible=true;expr(alf,gone?'wow':'focus');
    pose(alf,gone?{aR:[.5,.9,.8],aL:[.6,.5,.9],hy:.6*Math.sin((t-f)*5),y:idle(t)}:{aR:[.1,.9+.12*Math.sin(t*9),.9],aL:[.14,.5,.6],lean:.12,hx:.15,y:idle(t)});
    const up=k(t,T.middle-.1,T.middle+.6);CAPY=62+6*up;cam([.25,1.75,6.3,.3,1.6,.2],[0,2.3,9.8,.2,2.25,0],up,t);sunS.scale.setScalar(3.2+1.8*up+.5*up*Math.sin(t*8));
  }else if(t<S.drill){ // ---- bench: fill + bleach
    CAPY=74;BLUR=.9;BEN.visible=true;BEN.deco.visible=true;fb2.visible=fb3.visible=xm.visible=ck.visible=false;spk.forEach(s=>s.material.opacity=0);fb.visible=true;
    const bl_=t>=S.bleach,lv=k(t,S.fill+.5,S.bleach-.2);fb.level(lv);
    const fo=1-k(t,S.bleach,S.bleach+.25);fauc.visible=fo>0;fauc.position.x=.22+(1-fo)*1.4;stream.visible=inS(S.fill+.35,S.bleach-.15);const top=1.0+.42*lv;stream.scale.y=2.0-top;stream.position.y=(2.0+top)/2;
    put(alf,-.62,0,-.35,.25);expr(alf,'happy');pose(alf,{aR:[.2,.7,1.2],aL:[.3,.2,.4],hx:.1,hy:.25,y:idle(t)});
    const tb1=S.bleach+.42,tb2=T.two+.3;jug.visible=bl_;const inn=k(t,S.bleach,S.bleach+.3),tilt=Math.max(bump(t,tb1-.3,tb1+.22),bump(t,tb2-.25,tb2+.25));
    jug.position.set(.25,1.83,.45);jug.scale.setScalar(Math.max(pop(t,S.bleach+.04,.25),.001));jug.rotation.z=-.15-1.0*tilt;
    alf.B.aR.visible=false;jArm.forEach(m=>m.visible=true);fHand.visible=!bl_;bstream.visible=tilt>.75;{alf.g.updateMatrixWorld(true);jug.updateMatrixWorld(true);const a=alf.B.aR.getWorldPosition(new THREE.Vector3()),b=bl_?jug.localToWorld(new THREE.Vector3(-.33,-.2,0)):fHand.position.clone(),e=a.clone().lerp(b,.5).add(new THREE.Vector3(-.08,-.16,.12));between(jArm[0],a,e);between(jArm[1],e,b);}
    blobs.forEach((b,i)=>{const a=[tb1,tb2][i],u=(t-a)/.2;b.visible=false;});
    fb.cap.visible=t>tb2+.4;fb.cap.scale.setScalar(Math.max(pop(t,tb2+.4,.2),.001));lx2.e.textContent=t<tb2?'1 CAPFUL':'2 CAPFULS';const fl=Math.max(bump(t,tb1+.15,tb1+.5),bump(t,tb2+.15,tb2+.5));fb.wm.emissiveIntensity=.5+.5*fl;
    cam([-.1,1.55,4.5,-.1,1.42,.3],[-.06,1.62,4.0,-.06,1.52,.4],k(t,S.fill,S.bleach-.2)*.4+k(t,S.bleach,S.bleach+.4)*.6,t,.02);
  }else if(t<S.laugh){ // ---- drilling the roof
    CAPY=77;IN.visible=true;const h=k(t,T.drilled+.25,T.drilled+.9);room({D:.84,hole:h,cut:1,hi:1});
    put(alf,-.3,RT,-.3,1.0);drill.visible=true;expr(alf,'focus');const sh=Math.sin(t*70)*.012*(1-k(t,S.laugh-.5,S.laugh-.2));
    drill.rotation.x=.95;const pp={lL:[1.45,1.75],lR:[1.25,1.9],y:-.38+sh,lean:.38,aR:[.7,.65,.25],aL:[.1,.45,.5],hx:-.05};reach(alf,drill.tip,RT+.03-.05*h,pp,['aR']);snap(alf,drill.tip,BX,BZ);alf.g.position.z=BZ-.34;
    const on=inS(T.drilled,S.laugh-.35);sparks.forEach((s,i)=>{const u=(t*2.6+i*.137)%1,a=i*2.4;s.visible=on;s.position.set(BX+Math.cos(a)*u*.55,RT+.05+u*.7-u*u*.9,BZ+Math.sin(a)*u*.55);});
    cam([.1,RT+.85,6.2,0,RT+.75,-.4],[.1,RT+.8,5.5,.05,RT+.75,-.4],k(t,S.drill,S.laugh),t,.02);camera.position.x+=sh;
  }else if(t<S.push){ // ---- neighbours laugh
    CAPY=51;IN.visible=true;room({D:.68,hole:1,cut:1});const la=t>=T.sounded,bob=la?Math.abs(Math.sin(t*11))*.06:0;
    put(alf,BX-.8,RT,BZ-.6,.15);handB.visible=true;expr(alf,la?'sad':'neutral');pose(alf,{aR:[.4,1.3+.35*Math.sin(t*5),.9],aL:[.5,.3*Math.max(0,Math.sin(t*5)),0,-1.2],hx:.3,hy:.3*Math.sin(t*2.5),y:idle(t)+.05*Math.abs(Math.sin(t*5))});
    put(wom,-1.08,0,2.0,.45);put(guy,1.08,0,2.1,-.45);expr(wom,la?'laugh':'wow');expr(guy,la?'laugh':'wow');
    pose(wom,la?{aR:[.3,2.3,.3],aL:[.3,.6,1.6],hx:-.3,lean:-.12,y:bob}:{aR:[.3,2.4,.2],aL:[.2,0,0],hx:-.35,y:idle(t)});
    pose(guy,la?{aL:[.4,.5,1.7],aR:[.4,.5,1.7],hx:-.35+.1*Math.sin(t*11),lean:-.18,y:bob*1.1}:{aL:[.5,.2,0,-1.9],aR:[.5,.2,0,-1.9],hx:-.38,hz:.15,y:idle(t,1)});
    tb.visible=true;const ps=pop(t,S.laugh+.2,.3)*(1-k(t,S.push-.15,S.push));tb.scale.setScalar(Math.max(ps,.001));tb.position.y=3.0+.03*Math.sin(t*3);tb.q.scale.setScalar(Math.max(pop(t,T.bulbq+.2,.25),.001)*(1+.12*Math.sin(t*9)));
    cam(TALL,[0,2.45,9.5,0,2.3,0],k(t,S.laugh,S.push),t,.06);
  }else if(t<S.lit){ // ---- push + seal
    CAPY=77;IN.visible=true;const pu=k(t,T.pushed,T.pushed+.75),by=lerp(3.32,BIN,pu),ss=pop(t,T.sealed+.05,.3);room({D:.84,hole:1,by,cut:1,hi:1});
    put(alf,BX-.62,RT,BZ+.05,1.05);expr(alf,ss>0?'happy':'focus');const top=by+.86-RT;
    const pp={lL:[1.45,1.75],lR:[1.25,1.9],y:-.38,lean:.35,aR:[.12,1,.4],aL:[-.02,1,.4],hx:-.05};reach(alf,alf.B.hR,RT+top+.07+(ss>0?.07*Math.abs(Math.sin(t*14)):0),pp,['aR','aL']);snap(alf,alf.B.hR,BX+.1,BZ+.06);alf.g.position.z=BZ-.34;
    cam([.15,RT+.8,5.6,.1,RT+.6,-.4],[.15,RT+.7,5.0,.15,RT+.5,-.4],k(t,S.push,S.lit),t,.02);
  }else if(t<S.trick){ // ---- room lights up
    CAPY=51;IN.visible=true;const tw=ph('whole room'),on=k(t,tw-.05,tw+.2);room({D:.68*(1-on),lit:on,by:BIN,cut:1});
    put(alf,BX-.8,RT,BZ-.6,.2);expr(alf,on>.5?'joy':'happy');pose(alf,on>.5?{aR:[2.6,0,.3],aL:[2.6,0,.3],y:.08*Math.abs(Math.sin(t*9))}:{lean:.3,hx:.3,y:idle(t)});
    put(wom,-1.08,0,2.0,.45);put(guy,1.08,0,2.1,-.45);expr(wom,on>.5?'wow':'focus');expr(guy,on>.5?'wow':'focus');
    pose(wom,on>.5?{aR:[.5,.4,2.2],aL:[.5,.4,2.2],hx:-.3,lean:-.1}:{hx:-.3,y:idle(t)});pose(guy,on>.5?{aL:[.9,0,0],aR:[.9,0,0],hx:-.35,lean:-.15}:{hx:-.35,y:idle(t,1)});
    cam([0,2.45,9.5,0,2.3,0],TALL,k(t,S.lit,S.trick),t);fade.style.opacity=.45*bump(t,tw-.08,tw+.4);
  }else if(t<S.water){ // ---- trick: plain hole
    CAPY=81;IN.visible=true;const p=k(t,T.plain-.1,T.plain+.55);room({D:.6,hole:1,shaftP:p,cut:1});inRaysH.forEach(r=>r.set(k(t,S.hole-.5,T.plain),.9));
    put(alf,-1.0,0,-.2,.5);expr(alf,p>.9?'sad':'focus');pose(alf,p>.9?{aR:[.7,.3,0,-1.9],aL:[.7,.3,0,-1.9],hx:.3,hy:.5,y:idle(t)+.03*Math.sin(t*4)}:{hx:-.3,hy:.5,y:idle(t)});
    spot.scale.setScalar(1+.15*Math.sin(t*7));cam(WIDE,[0,1.7,7.4,0,1.45,0],k(t,S.trick,S.water),t);
  }else if(t<S.clear){ // ---- trick: water bends + scatters
    CAPY=72;IN.visible=true;const dr=k(t,S.water+.1,S.water+.6),sc=k(t,T.scat,T.scat+.8),zg=k(t,T.bends-.25,T.bends+.45);
    put(alf,-1.0,0,-.2,.5);expr(alf,sc>.5?'joy':'wow');pose(alf,sc>.5?{aR:[2.6,0,.3],aL:[2.6,0,.3],hx:-.2,y:.07*Math.abs(Math.sin(t*9))}:{hx:-.35,hy:.5,y:idle(t)});
    room({D:lerp(.6,.05,sc),lit:sc,hole:1,by:lerp(4.9,BIN,dr),shaftP:dr<.55?1:0,cut:1,gl:1-.6*k(t,T.like,T.like+.4)});inRays.forEach(r=>r.set(1,.9));
    zig.forEach((r,i)=>r.set(cl(zg*3-i),1));fan.forEach((r,i)=>r.set(k(t,T.scat+i*.02,T.scat+.55+i*.02),1-.88*k(t,T.like-.1,T.like+.3)));
    const cu=k(t,S.water+.2,T.bends-.1)*(1-k(t,T.scat-.15,T.scat+.5));cam([0,1.7,7.4,0,1.45,0],[.25,3.1,3.9,.25,3.22,-.4],cu,t,.03);if(cu<.001)cam([0,1.7,7.4,0,1.45,0],WIDE,k(t,T.scat,T.scat+.6),t);
    const e=pop(t,T.like+.1,.3);eqb.visible=eqBulb.visible=e>0;eqb.scale.setScalar(1.6*Math.max(e,.001));eqBulb.scale.setScalar(2.1*Math.max(e,.001));eqG.material.opacity=.55*cl(e);
  }else if(t<S.eng){ // ---- bleach keeps it clear
    CAPY=74;BLUR=.9;BEN.visible=true;BEN.deco.visible=false;jArm.forEach(m=>m.visible=false);fHand.visible=bstream.visible=false;fb.visible=fauc.visible=stream.visible=jug.visible=false;blobs.forEach(b=>b.visible=false);fb2.visible=fb3.visible=true;
    const g=k(t,S.clear+.3,T.keeps+.5);fb2.wm.color.set(0x5cc0f7).lerp(new THREE.Color(0x4f8f2a),g);fb2.wm.emissive.copy(fb2.wm.color);algae.forEach((a,i)=>a.scale.setScalar(Math.max(k(t,S.clear+.4+i*.05,S.clear+.7+i*.05),.001)));
    xm.visible=ck.visible=true;xm.scale.setScalar(Math.max(pop(t,S.clear+.5,.25),.001));ck.scale.setScalar(Math.max(pop(t,S.clear+.75,.25),.001));
    spk.forEach((s,i)=>{s.material.opacity=.5+.5*Math.sin(t*9+i*2);s.scale.setScalar(.22*(1+.4*Math.sin(t*9+i*2)));});
    cam([0,1.5,4.4,0,1.42,.4],[0,1.5,4.0,0,1.42,.4],k(t,S.clear,S.eng),t,.02);
  }else if(t<S.neigh){ // ---- engineer + no wires/no bill
    IN.visible=true;room({D:0,lit:1,by:BIN,cut:1});const nw=t>=S.nowire,done=t>=T.fifty;
    put(eng,.8,0,.15,-.3);meter.visible=clip.visible=true;expr(eng,done?'wow':'focus');pose(eng,{aR:[.45,2.75,.15],aL:[.2,.5,1.3],hx:-.3,hy:-.2,y:idle(t)});
    put(alf,-.7,0,.3,.3);expr(alf,nw?'joy':'happy');pose(alf,nw?{aR:[.4,1.5,1.4],aL:[.4,1.5,1.4],y:.05*Math.abs(Math.sin(t*8))}:{aR:[.6,0,0,-1.6],aL:[.6,0,0,-1.6],hx:-.1,y:idle(t,1)});
    const v=Math.round(50*k(t,T.meas+.1,T.fifty));lW.e.textContent=done?'~50 WATTS':v+' W';
    cam([0,1.95,6.9,.05,1.85,0],[0,1.95,6.4,.05,1.85,0],k(t,S.eng,S.neigh),t);
    const s1=pop(t,S.nowire+.05,.25),s2=pop(t,T.bill,.25);cWire.style.left='21%';cWire.style.top='17%';cWire.style.display=s1>0?'block':'none';cBill.style.display=s2>0?'block':'none';cWire.style.transform=`translate(-50%,-50%) scale(${s1*.8}) rotate(-6deg)`;cBill.style.transform=`translate(-50%,-50%) scale(${s2*.8}) rotate(6deg)`;
  }else if(t<S.globe){ // ---- neighbours want one
    BLUR=.4;EX.visible=true;stars.visible=moon.visible=moonG.visible=false;houses.forEach(h=>h.visible=h.i>1);
    houses.forEach(h=>{const a=S.neigh+.12+((h.i*3)%10)*.07,s=pop(t,a,.28);h.b.visible=s>0;h.b.scale.setScalar(1.2*Math.max(s,.001));h.bg.material.opacity=cl(s)*(.8+.2*Math.sin(t*8+h.i));const f=cl(s);h.wm.color.setRGB(lerp(.25,1,f),lerp(.28,.9,f),lerp(.35,.5,f));h.gl.material.opacity=f*.5;});
    const j=x=>.05*Math.abs(Math.sin(t*9+x));put(wom,-.66,0,5.5,.15);put(guy,.66,0,5.5,-.15);put(alf,0,0,5.1,0);nb1.visible=nb2.visible=true;CAPY=71;
    expr(wom,'joy');expr(guy,'joy');expr(alf,'joy');pose(wom,{aL:[2.6,0,.1],aR:[.3,0,0],y:j(0)});pose(guy,{aR:[2.6,0,.1],aL:[.3,0,0],y:j(1.5)});pose(alf,{aR:[.5,0,0,-1.5],aL:[.5,0,0,-1.5],y:j(.7)});
    cam([0,1.75,12.3,0,2.0,-3],[0,1.75,11.9,0,2.0,-3],k(t,S.neigh,S.globe),t,.02);
  }else if(t<S.end){ // ---- globe
    CAPY=74;BLUR=0;GL.visible=true;env('space');const u=k(t,S.globe,S.end),lon=lerp(-62,112,(t-S.globe)/(S.end-S.globe));earth.rotation.y=-((lon+180)/360*2*PI-PI/2);earth.rotation.x=.12;
    dots.forEach(d=>{const a=S.globe+.25+cl((d.lo+62)/190)*(S.end-S.globe-.9)+ (d.i%4)*.05,s=pop(t,a-.35,.25);d.scale.setScalar(Math.max(s,.001));d.gl.material.opacity=cl(s)*(.75+.25*Math.sin(t*10+d.i));});
    cam([0,2.5,9.4,0,2.5,0],[0,2.5,8.6,0,2.5,0],u,t,.02);gstars.rotation.z=t*.01;
  }else{ // ---- ending
    IN.visible=true;room({D:0,lit:1,by:BIN,cut:1});put(alf,0,0,.9,0);handB.visible=true;expr(alf,'joy');const up=k(t,T.water3-.15,T.water3+.2);
    pose(alf,{aR:[lerp(.45,2.2,up),0,0,lerp(2.2,.5,up)],aL:[.6,0,0,-1.6],hx:-.1*up,y:idle(t)+.04*bump(t,S.end+.5,S.end+.9)});
    cam([0,1.65,5.6,0,1.5,.9],[0,1.95,9.0,0,1.6,0],k(t,T.water3,T.holeEnd+.5),t);bg1.scale.setScalar(1.7*(1+.08*Math.sin(t*5)));
  }
  dust.visible=IN.visible||BEN.visible;caption(t);labels(t);
}
const bgc=document.getElementById('bg').getContext('2d'),DEPTH=new THREE.MeshBasicMaterial({colorWrite:false});let BLUR=2.2,CAPY=62;
const both=(...a)=>a.flat().forEach(o=>o.traverse(x=>x.layers.enable(1))),only=(...a)=>a.flat().forEach(o=>o.traverse(x=>x.layers.set(1)));
both(people.map(p=>p.g),cb,seal,sparks,fb,fb2,fb3,jug,jArm,fHand,stream,bstream,blobs,xm,ck,fauc,houses.map(h=>h.b),GL,eqb,eqBulb,IN.gap);
only(dust,dark,bg1,bg2,cone,pool,shaft,spot,spot2,inRays,inRaysH,zig,fan,eqG,tb,spk,houses.map(h=>h.bg),hbg);
renderer.shadowMap.autoUpdate=false;
function draw(){const bgS=scene.background;renderer.shadowMap.needsUpdate=true;camera.layers.set(0);renderer.autoClear=true;renderer.setClearColor(0x000000,1);renderer.render(scene,camera);
  bgc.filter='none';bgc.drawImage(renderer.domElement,0,0);if(BLUR>0){bgc.filter=`blur(${BLUR}px)`;bgc.drawImage(renderer.domElement,0,0);}
  scene.background=null;renderer.setClearColor(0x000000,0);renderer.clear();renderer.autoClear=false;
  const hid=[];scene.traverse(o=>{if((o.isMesh||o.isSprite)&&o.visible&&o.material.transparent){hid.push(o);o.visible=false;}});
  scene.overrideMaterial=DEPTH;renderer.render(scene,camera);scene.overrideMaterial=null;hid.forEach(o=>o.visible=true);
  camera.layers.set(1);renderer.render(scene,camera);renderer.autoClear=true;scene.background=bgS;camera.layers.set(0);}
window.renderAt=t=>{BLUR=.6;CAPY=62;update(t);draw();};
window.DBG={IN,scene,people,THREE,camera,rr:()=>renderer.render(scene,camera)};window.ready=true;
