// ===== THE TANK TRAP THAT DOES NOTHING UNTIL A TANK CLIMBS IT (Dec 22). Train-video method: one big bright world, the hero small beside a big glossy moving prop.
const FIN=73.0;
// ---- cast: Major (olive coat, peaked cap, red collar tabs, map case), two doubting soldiers, the tank commander
const KAS=pup({coat:'#7d8a4c',collar:'point',collarC:'#c8321e',chestPockets:1,buttons:'#e0b040',belt:'#5a3a1e',pouch:1,badge:'#e0b040',cap:'police',capC:'#4f5a30',must:'#4a2e1c',hairS:'short',hair:'#4a2e1c',glove:'#e8dcc4',boot:'#3a2414',stitch:1});
const SA=pup({...OUTFIT.soldier,stubble:1});
const SB=pup({...OUTFIT.soldier,coat:'#6e7a4a',capC:'#66724a',hair:'#c8642a',must:'#c8642a',freckles:1,stubble:0});
const CMD=pup({coat:'#3a3a40',collar:'point',collarC:'#2a2a30',zip:1,cap:'beret',capC:'#1d1d22',hairS:'short',hair:'#2a1a12',glove:'#2a2622',boot:'#1d1a18'});
const WLD=pup({...OUTFIT.worker,coat:'#5a6a4a',vest:undefined,cap:'helmet',capC:'#5a6a40',glove:'#8a6a3a'});
const CAST=[KAS,SA,SB,CMD,WLD];
const PP=(P,t,x,z,beats,o={})=>{pput(P,x,z,{y:(o.y||0)+hgt(x,z),s:o.s||1.1,flip:o.flip});prun(P,t,beats,o);};
// commander in the hatch of a tank
function hatch(t,T,beats,o={}){T.g.updateMatrixWorld(true);const p=new THREE.Vector3(.35,3.0,.25).applyMatrix4(T.body.matrixWorld);pput(CMD,p.x,p.z,{y:p.y-1.15,s:.95});prun(CMD,t,beats,{});CMD.sh.visible=false;}
// the climb: c 0..1 -> tank z, nose-up pitch, hedgehog roll
const HZ=0;function climb(c){const u=ez(cl(c));return {z:lerp(4.95,.35,u),pitch:.265*ez(cl((c-.12)/.88)),roll:-.5*u,hz:-.35*u};}
function hogAt(H,x,z,o={}){H.g.visible=true;H.g.position.set(x,hgt(x,z)+HOGH+(o.y||0),z);H.pv.rotation.set(o.rx||0,o.ry||0,o.rz||0);}
const TKZ=t=>t<8.6?4.95+4.2*(8.6-t):4.95;   // the hook charge: 7.2 m/s, meets the trap at 8.6 s
// ---- flash for the blast, a fill light under the tank
const FLASH=new THREE.Sprite(new THREE.SpriteMaterial({map:dotT,color:0xffd27a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));FLASH.visible=false;scene.add(FLASH);
const UL=new THREE.PointLight(0xfff0d0,9,8,1.4);UL.visible=false;scene.add(UL);
// ---- shots
function S9F(t,d,u){const app=t<36.3,c=app?0:.8*cl((t-36.3)/4.4),C=climb(c),z=app?4.7+3.6*(36.3-t):C.z;tank(t,z,{pitch:C.pitch});exhaust(t,{back:2.6,dark:c>0,rate:c>0?14:9});hogAt(HOG,0,app?0:C.hz,{rx:app?0:C.roll});
  dust(DST,t,0,.2,z+4,{w:3.6,d:2,vz:3,s:1.3,op:.5,up:1});if(c>.05)clods(t,0,.5,z+3.6,{vz:3,n:18});hatch(t,TK,[[33,'hips',{eyes:'smug',smirk:1,turn:-.5}],[37.1,'scared',{eyes:'wide',mouthS:'O',mouth:.8,brow:'up',sweat:1}]]);
  if(t<37.0){const a=ez(u*1.0);CAM([lerp(-6.4,-5.2,a),lerp(1.5,1.3,a),lerp(-4.8,-3.9,a)],[0,1.2,lerp(z,2.5,a)],42,{blur:10});CAPY=80;}
  else{const a=ez(cl((t-37.0)/4.7));CAM([lerp(-5.6,-6.6,a),lerp(4.2,4.9,a),lerp(-7.0,-8.4,a)],[0,1.1,.7],44,{blur:9});CAPY=82;}}
const SH=[
[0,(t,d,u)=>{const z=TKZ(t);tank(t,z,{});exhaust(t,{back:2.6});dust(DST,t,0,.2,z+4.2,{w:3.6,d:2,vz:3,s:1.4,op:.55,up:1});hogAt(HOG,0,0);
  const a=ez(u);CAM([lerp(.7,.5,a),lerp(2.6,2.4,a),lerp(-8.0,-7.0,a)],[0,1.1,z*.45+3],34,{blur:5,foc:Math.max(6,z-3)});CAPY=30;}],
[4.65,(t,d,u)=>{const z=TKZ(t);tank(t,z,{});exhaust(t,{back:2.6});dust(DST,t,0,.2,z+4.2,{w:3.6,d:2,vz:3,s:1.4,op:.55,up:1});hogAt(HOG,0,0);birds(t,-6,9,-10);
  const a=ez(u),ang=lerp(-2.2,-1.9,a);CAM([Math.cos(ang)*6.4,lerp(1.3,1.6,a),Math.sin(ang)*6.4],[0,.9,1.5],42,{blur:7,foc:6.4});CAPY=78;}],
[7.5,(t,d,u)=>{const z=TKZ(t),c=t<8.6?0:.6*ez(cl((t-8.6)/.6)),C=climb(c);const sp=t>8.9?(t-8.9)*22:0;tank(t,t<8.6?z:C.z,{pitch:C.pitch,phase:-(t<8.6?z:C.z)+sp});exhaust(t,{back:2.6,dark:t>8.6});hogAt(HOG,0,C.hz,{rx:C.roll});
  hatch(t,TK,[[7,'hips',{eyes:'smug',smirk:1,turn:-.4}],[8.62,'scared',{eyes:'wide',mouthS:'O',mouth:1,sweat:1,brow:'up'}]]);
  if(t>8.6){dust(DST,t*1.4,0,.3,3.4,{w:4,d:2,s:1.6,op:.5*(1-cl((t-8.6)/1.2)),up:1.2,rate:.9});clods(t,0,.6,-.4,{vz:-2,w:1.5,n:24});}
  else dust(DST,t,0,.2,z+4.2,{w:3.6,d:2,vz:3,s:1.4,op:.5,up:1});
  const a=ez(u);CAM([lerp(-9.5,-8.2,a),lerp(3.4,3.0,a),lerp(-5.5,-4.6,a)],[0,1.6,2.2],40,{blur:10});CAPY=78;}],
[9.4,(t,d,u)=>{const C=climb(.6);tank(t,C.z,{pitch:C.pitch,phase:-C.z+(t-8.9)*22});exhaust(t,{back:2.6,dark:1,rate:8});hogAt(HOG,0,C.hz,{rx:C.roll});
  PP(KAS,t,-2.7,-1.9,[[9,'down',{walk:1,dir:1,eyes:'open',turn:.3}],[10.0,'point',{eyes:'smug',smirk:1,turn:.4,look:[1,0]}],[11.2,'hips',{eyes:'smug',smile:.8,mouthS:'D',mouth:.4,brows:1,turn:-.2}]]);
  if(t<10)KAS.g.position.x=lerp(-3.6,-2.7,ez(cl((t-9.4)/.6)));
  const a=ez(u);CAM([lerp(-5.4,-4.7,a),1.75,lerp(-6.4,-5.6,a)],[-2.0,1.45,-1.2],38,{blur:16,foc:Math.hypot(2.7,4.4)});CAPY=78;}],
[13.0,(t,d,u)=>{TK.g.visible=false;hogAt(HOG,0,0);birds(t,-20,14,-6);
  const a=ez(u);CAM([lerp(-5,-26,a),lerp(3,34,Math.sqrt(a)),lerp(10,46,a)],[lerp(-2,-40,a),0,lerp(-1,-14,a)],46,{blur:lerp(12,4,a)});CAPY=78;}],
[18.9,(t,d,u)=>{TK.g.visible=false;hogAt(HOG,0,0);
  PP(KAS,t,-4.8,-7.6,[[18,'hold',{prop:'map',eyes:'open',turn:-.3,look:[-.6,.2]}],[20.3,'think',{prop:'map',eyes:'open',brow:'up',look:[.4,-.6]}],[22.0,'fist',{eyes:'star',mouthS:'D',mouth:.8,smile:1,brows:1}]]);
  const a=ez(u);const gy=hgt(-4.8,-7.6);CAM([lerp(-6.9,-6.4,a),gy+1.8,lerp(-11.6,-10.9,a)],[-4.8,gy+1.6,-7.6],40,{blur:14});if(t>22.3&&t<23.2)sparks(t,[-4.4,gy+2.6,-7.4]);CAPY=82;}],
[23.3,(t,d,u)=>{TK.g.visible=false;HOGA.g.visible=true;HOGA.g.position.set(0,HOGH,0);const land=[23.5,23.95,24.45];
  HOGA.b.forEach((g,i)=>{const f=ez(cl((t-land[i])/.45));g.visible=t>land[i]-.35;g.position.set(0,0,0);const up=new THREE.Vector3(0,(1-f)*5,0).applyQuaternion(HQ.clone().invert());g.position.copy(up);g.rotation.set(0,0,0);});
  HOGP.visible=t>26.96;HOGP.scale.setScalar(Math.max(.001,pop(t,26.96,.3)));if(t>26.96&&t<27.6)sparks(t,[0,HOGH,0]);
  PP(KAS,t,1.7,1.4,[[23,'present',{eyes:'happy',smile:.6,turn:.4,look:[1,-.2]}],[25.0,'show',{eyes:'open',mouth:.4,turn:.3}],[27.0,'cheer',{eyes:'happy',mouthS:'D',mouth:.9,smile:1}]]);
  const ang=lerp(1.75,2.05,ez(u));CAM([Math.cos(ang)*8.4+.6,lerp(2.4,1.9,u),Math.sin(ang)*8.4],[.7,1.05,.6],44,{blur:10});CAPY=80;}],
[28.9,(t,d,u)=>{TK.g.visible=false;hogAt(HOG,0,0);
  PP(SA,t,1.2,1.9,[[28,'cross',{eyes:'smug',smirk:1,turn:-.5}],[30.6,'laugh',{eyes:'closed',mouthS:'D',mouth:1,smile:1,turn:-.3}]]);
  PP(SB,t,2.5,1.1,[[28,'cross',{eyes:'smug',smirk:1,turn:-.4}],[31.4,'laugh',{eyes:'closed',mouthS:'D',mouth:1,smile:1}],[32.6,'point',{eyes:'happy',mouthS:'D',mouth:.7,smile:1,turn:-.5}]]);
  const a=ez(u);CAM([lerp(-1.0,-.6,a),1.7,lerp(9.4,8.6,a)],[1.1,1.15,1.0],46,{blur:10});CAPY=82;}],
[33.9,(t,d,u)=>S9F(t,d,u)],
[37.0,(t,d,u)=>S9F(t,d,u)],
[41.7,(t,d,u)=>{const c=lerp(.8,1,ez(cl((t-41.7)/1.1))),C=climb(c);const sp=t>42.4?(t-42.4)*26:0;tank(t,C.z,{pitch:C.pitch,phase:-C.z+sp});exhaust(t,{back:2.6,dark:1,rate:16,s:1.2});hogAt(HOG,0,C.hz,{rx:C.roll});
  if(t>42.4){clods(t*1.3,0,1.1,C.z-3.4,{vz:-2.5,w:1.4,n:40,rate:2.2});dust(DST,t,0,.6,C.z+3.6,{w:3.6,d:2,vz:2,s:1.5,op:.6,up:1.4,rate:2});}
  hatch(t,TK,[[41,'scared',{eyes:'wide',mouthS:'O',mouth:.8,sweat:1}],[45.2,'facepalm',{eyes:'closed',mouthS:'wavy',sweat:1,brow:'sad'}]]);
  if(t>44.6)PP(KAS,t,-5.2,-3.4,[[44,'cheer',{eyes:'happy',mouthS:'D',mouth:.9,smile:1}]]);
  const a=ez(cl((t-44.6)/2.6));CAM([lerp(-9.6,-11.5,a),lerp(1.4,6.2,a),lerp(4.6,-9,a)],[0,lerp(1.4,1.1,a),lerp(-.4,0,a)],46,{blur:lerp(15,10,a)});CAPY=a>.5?80:24;}],
[47.9,(t,d,u)=>{const C=climb(1);const sp=(t-42.4)*26;tank(t,C.z,{pitch:C.pitch,phase:-C.z+sp});exhaust(t,{back:2.6,dark:1,rate:16,s:1.2});hogAt(HOG,0,C.hz,{rx:C.roll});
  TK.g.updateMatrixWorld(true);const tip=new THREE.Vector3(0,.55,0).applyMatrix4(TK.body.matrixWorld);if(t>49.5)sparks(t,[0,tip.y,tip.z+.05]);
  const a=ez(u);CAM([lerp(-1.6,-1.1,a),.75,lerp(-7.4,-6.2,a)],[0,1.25,.1],40,{blur:8});UL.visible=true;UL.position.set(-.4,.5,-2.2);CAPY=80;}],
[51.3,(t,d,u)=>{const C=climb(1);tank(t,C.z,{pitch:C.pitch,phase:-C.z+(t-42.4)*10});hogAt(HOG,0,C.hz,{rx:C.roll});
  const tb=52.1,f=cl((t-tb)/.95),ax=new THREE.Vector3(1,0,0).applyQuaternion(HQ);const q=new THREE.Quaternion().setFromAxisAngle(ax,ez(f)*PI/2);
  HOG2.g.visible=true;HOG2.g.position.set(9.0+f*1.4,hgt(9,0)+HOGH+Math.sin(f*PI)*1.7,0);HOG2.pv.quaternion.copy(q);HOG2.pv.rotation.x+=0;
  if(t>tb){const e=t-tb;FLASH.visible=e<.35;FLASH.position.set(7.6,.8,.6);FLASH.scale.setScalar(1.5+e*12);FLASH.material.opacity=1-e/.35;dust(DST,e*.8,7.6,.3,.4,{w:2.4,d:2,s:3.0,op:.85*(1-cl(e/1.8)),up:2.6,rate:1});sparks(t*1.5,[7.6,.6,.4]);clods(e*.6,7.6,.3,.3,{vz:1.5,w:1.2,n:40,rate:1});}
  if(t>53.2)PP(SA,t,12.6,1.8,[[53,'down',{eyes:'wide',mouthS:'O',mouth:.7,turn:-.4,brow:'up'}],[53.7,'shrug',{eyes:'open',mouthS:'flat',brow:'up'}]]);
  const a=ez(u);CAM([lerp(4.0,4.8,a),lerp(1.8,1.6,a),lerp(8.4,7.4,a)],[9.0,1.0,0],44,{blur:10});CAPY=78;}],
[54.7,(t,d,u)=>{const C=climb(1);tank(t,C.z,{pitch:C.pitch});hogAt(HOG,0,C.hz,{rx:C.roll});birds(t,30,40,10);
  const a=ez(u);CAM([lerp(60,34,a),lerp(46,52,a),lerp(70,44,a)],[lerp(-30,-70,a),0,lerp(-6,-10,a)],44,{blur:3});CAPY=78;}],
[57.4,(t,d,u)=>{TK.g.visible=false;birds(t,-10,9,SHORE-30);FOAM.forEach((m,i)=>{m.position.z=SEA+2+Math.sin(t*.9+i*2.1)*2.2+i*1.2;m.material.opacity=.55+.3*Math.sin(t*1.3+i);});
  const a=ez(u);CAM([lerp(-26,-14,a),1.7,SHORE-9],[lerp(-6,6,a),.6,SHORE-24],44,{blur:12});CAPY=78;}],
[60.5,(t,d,u)=>{TK.g.visible=false;const z=HEDGEZ-12;tank2(t,z,{ry:PI});exhaust(t,{T:TK2,back:-2.4,rate:5,s:.8});
  const fr2=TK2.g.position.clone().add(new THREE.Vector3(0,.75,TK.L/2+.7));sparks(t*1.7,[-.6+(Math.floor(t*3)%3)*.6,.85,fr2.z]);
  PP(WLD,t,-1.9,z+5.1,[[60,'knees',{eyes:'closed',mouthS:'flat',crouch:50,turn:-.6,prop:'saw'}],[62.2,'knees',{eyes:'happy',smile:.7,crouch:50,turn:-.4,prop:'saw'}]]);
  const a=ez(u);CAM([lerp(-4.4,-3.8,a),lerp(1.5,1.4,a),z+lerp(9.0,8.2,a)],[-1.0,1.0,z+4.6],40,{blur:13});CAPY=82;}],
[63.3,(t,d,u)=>{TK.g.visible=false;const z=HEDGEZ-4.3+4.0*(t-64.05);tank2(t,z,{ry:PI});exhaust(t,{T:TK2,back:-2.4,rate:10});const hit=64.05;
  GAP.forEach((g,i)=>{g.visible=true;const f=cl((t-hit)/.5);g.scale.set(1,Math.max(.05,1-f),1);g.position.x=[-2.4,-.8,.8,2.4][i]*(1+f*.8);});
  if(t>hit)leaves(t,hit,0,1.4,HEDGEZ+.5,{vz:4});dust(DST,t,0,.2,z-4,{w:3.6,d:2,vz:-3,s:1.3,op:.45,up:1});
  hatch(t,TK2,[[63,'hips',{eyes:'smug',smirk:1}],[65.0,'cheer',{eyes:'happy',mouthS:'D',mouth:.9,smile:1}]]);
  const a=ez(cl((t-67.0)/2.6)),cz=HEDGEZ+9.5+3.6*Math.max(0,t-64.4);CAM([lerp(-3.4,-11,a),lerp(1.1,6.5,a),lerp(cz,HEDGEZ+30,a)],[0,lerp(1.2,1.4,a),lerp(Math.min(HEDGEZ+1,z+4)+Math.max(0,z+4-HEDGEZ-1),z,a)],44,{blur:lerp(10,8,a)});CAPY=80;}],
[69.6,(t,d,u)=>{const C=climb(1);tank(t,C.z,{pitch:C.pitch});hogAt(HOG,0,C.hz,{rx:C.roll});hogAt(HOG2,-6.2,7.0);HOG2.pv.quaternion.identity();
  PP(SA,t,-4.6,8.0,[[69,'think',{eyes:'open',brow:'up',look:[-1,0],turn:-.3}],[71.1,'chin',{eyes:'smug',smirk:1,turn:-.3}]]);
  const a=ez(u);CAM([lerp(-9.4,-8.8,a),lerp(1.7,1.55,a),lerp(16.0,15.0,a)],[-5.4,1.1,7.4],40,{blur:11});CAPY=78;}],
];
const CUTS=SH.slice(1).map(s=>s[0]);
let CAPY=68;
LK_capInit(words,{size:80});
const KEYW=/tank|steel|loose|purpose|border|idea|star|kilos|aside|watch|climbs|belly|lift|spin|stuck|floor|works|thousand|Normandy|welded|driving|bars/i;
const LBL=[];function label(txt,x,y,size,a,b){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:#1c1c1c;`;document.getElementById('ui').appendChild(e);LBL.push({e,a,b});}
label('CZECHOSLOVAKIA, 1930s',50,14,70,13.2,18.6);label('200 KG',50,14,104,29.3,32.8);label('200,000',50,14,110,55.0,57.2);
function update(t){
  for(const T of[TK,TK2])T.g.visible=false;for(const H of[HOG,HOG2,HOGA])H.g.visible=false;CAST.forEach(p=>{p.g.visible=false;});GAP.forEach(g=>g.visible=false);
  for(const a of[EXH,DST,DST2,SPK,LEAF])a.forEach(s=>s.visible=false);CLODS.forEach(c=>c.visible=false);FLASH.visible=false;UL.visible=false;BIRDS.forEach(b=>b.visible=false);HOGP.visible=true;
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;
  mood(t>=69.6?'eve':t>=57.4?'gold':'day');if(t>=69.6)mood('eve');
  SH[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();SH[i][1](t,t-a,cl((t-a)/(b-a)));
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){const z=j%3===2;if(z)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();FARG.position.set(camera.position.x,0,camera.position.z);
  const dv=new THREE.Vector3();camera.getWorldDirection(dv);const tx=camera.position.x+dv.x*10,tz=camera.position.z+dv.z*10;const eve=t>=60.5;const sd=eve?[-30,14,26]:[-24,34,22];const big=camera.position.y>15?110:26;const sc=sun.shadow.camera;if(sc.right!==big){sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.far=big>30?320:140;sc.updateProjectionMatrix();}const mq=big>30?2.5:1;sun.position.set(tx+sd[0]*mq,sd[1]*mq,tz+sd[2]*mq);sun.target.position.set(tx,0,tz);
  LK_capTick(t,{key:KEYW,yAt:()=>CAPY});for(const o of LBL){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
}
window.renderAt=t=>{PU.time.value=t;update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[8.6,'thud'],[8.65,'clank'],[23.5,'clank'],[23.95,'clank'],[24.45,'clank'],[26.96,'clank'],[27.0,'sparkle'],[36.3,'clank'],[38.2,'creak'],[40.6,'creak'],[49.6,'clank'],[52.1,'thud'],[22.3,'sparkle'],[53.2,'clank'],[64.0,'thud'],[61.0,'sparkle']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
