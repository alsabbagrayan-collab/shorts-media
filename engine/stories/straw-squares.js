// ===== STRAW SQUARES (work/straw/story.js, Dec 17): the Shapotou straw checkerboards that saved the Baotou-Lanzhou railway in the Tengger Desert.
// Set: 'tengger' (work/straw/tengger.js, desert-railway variant of the library 'dunes' set). Star: glossy steamloco + coaches from props.js.
// Story prop (hand-built): the straw checkerboard (instanced straw walls + far grid skin), sand caps, shrubs, drift mound, wind arrows.
window.PURE=1;
{
const S=useSet('tengger'),P=S.g,H=S.h,BY=S.BY,FIN=79.2;
const V3=(a=0,b=0,c=0)=>new THREE.Vector3(a,b,c),mix3=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u)),A3=v=>[v.x,v.y,v.z];
const hsh=(x,z)=>fr(Math.sin(x*12.9898+z*78.233)*43758.5453);
// ---------------- straw texture + walls
const strawTx=ctex(256,128,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<260;i++){const px=R(0,w),top=R(h*.02,h*.4),lean=R(-10,10),c=[[236,196,92],[246,214,120],[214,170,70],[250,226,150],[200,150,60]][i%5];
  const g=x.createLinearGradient(0,h,0,top);g.addColorStop(0,`rgb(${c[0]*.55|0},${c[1]*.5|0},${c[2]*.4|0})`);g.addColorStop(.35,`rgb(${c[0]},${c[1]},${c[2]})`);g.addColorStop(1,`rgb(${Math.min(255,c[0]+20)},${Math.min(255,c[1]+20)},${c[2]+10})`);
  x.strokeStyle=g;x.lineWidth=R(2,4.5);x.beginPath();x.moveTo(px,h);x.quadraticCurveTo(px+lean*.3,h*.6,px+lean,top);x.stroke();}
 x.fillStyle='rgba(120,80,30,.85)';x.fillRect(0,h*.86,w,h*.14);});
const UNI={front:{value:-1e9},hgt:{value:1},rot:{value:0},cap:{value:0},crust:{value:0},grow:{value:0},green:{value:0},clr:{value:new THREE.Vector3(1e5,1e5,0)}};
const strawM=LM(0xffffff,{map:strawTx,alphaTest:.45,side:THREE.DoubleSide});
strawM.onBeforeCompile=sh=>{Object.assign(sh.uniforms,UNI);sh.vertexShader='uniform float front,hgt,rot;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 ip=instanceMatrix[3].xyz;float f=clamp((front-ip.x)/.9,0.,1.);f=f*f*(3.-2.*f);transformed.y=(transformed.y+.12)*f*hgt*(1.-.6*rot)-.12;transformed.x*=1.-.25*rot;');
 sh.fragmentShader='uniform float rot;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.36,.3),rot*.85);');};
strawM.customProgramCacheKey=()=>'strawW';strawM.alphaToCoverage=true;
const WG=new THREE.PlaneGeometry(1.0,.44).translate(0,.1,0);
const PCS=[];const XR=[-100,100],ZB=[[5,46],[-46,-5]];
for(const[z0,z1]of ZB)for(let i=XR[0];i<XR[1];i++)for(let j=z0;j<=z1;j++){const ok=(x,z)=>Math.abs(H(x+.5,z)-H(x-.5,z))<.45&&Math.abs(H(x,z+.5)-H(x,z-.5))<.45;
 if(ok(i+.5,j))PCS.push([i+.5,j,0]);if(j<z1&&ok(i,j+.5))PCS.push([i,j+.5,PI/2]);}
const WALLS=new THREE.InstancedMesh(WG,strawM,PCS.length);{const M=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();PCS.forEach((p,i)=>{q.setFromEuler(new THREE.Euler(0,p[2]+R(-.04,.04),0));M.compose(V3(p[0],H(p[0],p[1])-.04,p[1]),q,V3(1,R(.85,1.15),1));WALLS.setMatrixAt(i,M);WALLS.setColorAt(i,c.setHSL(R(.11,.13),R(.6,.75),R(.62,.75)));});}
WALLS.castShadow=true;WALLS.receiveShadow=true;P.add(WALLS);WALLS.frustumCulled=false;
// far grid skin (lines on the ground beyond the walls)
const skinTx=ctex(64,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#d8a84a';x.fillRect(0,0,w,5);x.fillRect(0,0,5,h);});skinTx.wrapS=skinTx.wrapT=THREE.RepeatWrapping;skinTx.anisotropy=8;
const skinM=LM(0xffffff,{map:skinTx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
skinM.onBeforeCompile=sh=>{Object.assign(sh.uniforms,UNI);sh.vertexShader='varying float vX;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvX=position.x;');
 sh.fragmentShader='uniform float front,green;varying float vX;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(vX>front)discard;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.55,.25),green);diffuseColor.a*=smoothstep(front,front-2.,vX);');};
skinM.customProgramCacheKey=()=>'strawSkin';
const SKIN=[];for(const[z0,z1]of[[4.8,62],[-62,-4.8]]){const g=new THREE.PlaneGeometry(1200,z1-z0,900,40);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)+(z0+z1)/2;p.setXYZ(i,x,H(x,z)+.03,z);uv.setXY(i,x,z);}g.computeVertexNormals();const m=new THREE.Mesh(g,skinM);m.renderOrder=1;m.receiveShadow=true;P.add(m);SKIN.push(m);}
// sand caps inside squares + shrubs
const capM=LM(0xf0cc8a,{map:null});capM.onBeforeCompile=sh=>{Object.assign(sh.uniforms,UNI);sh.vertexShader='uniform float cap;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y*=cap;');
 sh.fragmentShader='uniform float crust;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.42,.24)*(.85+.3*fract(sin(dot(floor(vViewPosition.xy*6.),vec2(12.9,78.2)))*437.5)),crust);');};capM.customProgramCacheKey=()=>'strawCap';
const CAPS=[];for(let i=-30;i<30;i++)for(let j=5;j<24;j++)CAPS.push([i+.5,j+.5]);
const capG=new THREE.SphereGeometry(.5,12,6,0,2*PI,0,PI/2).scale(.96,.14,.96);
const CAPI=new THREE.InstancedMesh(capG,capM,CAPS.length);{const M=new THREE.Matrix4();CAPS.forEach((p,i)=>{M.makeTranslation(p[0],H(p[0],p[1])-.05,p[1]);CAPI.setMatrixAt(i,M);});}CAPI.receiveShadow=true;P.add(CAPI);
const shrubG=mergeGeometries([new THREE.IcosahedronGeometry(.26,1).translate(0,.2,0),new THREE.IcosahedronGeometry(.2,1).translate(.18,.14,.06),new THREE.IcosahedronGeometry(.18,1).translate(-.15,.13,-.08),new THREE.IcosahedronGeometry(.16,1).translate(.02,.36,.02)]);
const shrubM=LM(0xffffff,{flatShading:true});shrubM.onBeforeCompile=sh=>{Object.assign(sh.uniforms,UNI);sh.vertexShader='uniform float grow;uniform vec3 clr;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 ip=instanceMatrix[3].xyz;float hh=fract(sin(ip.x*12.99+ip.z*78.23)*43758.5);float gg=clamp(grow*1.6-hh*.6,0.,1.);gg=gg*gg*(3.-2.*gg);gg*=step(clr.z,length(ip.xz-clr.xy));transformed*=max(gg,.0001);');};shrubM.customProgramCacheKey=()=>'strawShrub';
const SHR=[];for(const[z0,z1]of ZB)for(let i=XR[0];i<XR[1];i++)for(let j=z0;j<z1;j++){if(hsh(i,j)>.42)continue;SHR.push([i+.5+R(-.15,.15),j+.5+R(-.15,.15)]);}
const SHRI=[0].map(k=>{const m=new THREE.InstancedMesh(shrubG,k?INK1:shrubM,SHR.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();SHR.forEach((p,i)=>{q.setFromEuler(new THREE.Euler(0,R(0,6),0));const s=R(.7,1.2);M.compose(V3(p[0],H(p[0],p[1])-.02,p[1]),q,V3(s,s*R(.8,1.2),s));m.setMatrixAt(i,M);m.setColorAt(i,c.setHex([0x6f9a3a,0x8aac44,0x5d8a3a,0x9ab85a][i%4]));});m.castShadow=!k;m.receiveShadow=true;P.add(m);return m;});
if(INK1.onBeforeCompile){} // ink hull keeps full size (tiny shells); hide ink until grown
// ---------------- drift mound over the track (by the tall dune)
const DX=40,driftG=new THREE.PlaneGeometry(36,24,72,48).rotateX(-PI/2);const driftB=Float32Array.from(driftG.attributes.position.array);
const DRIFT=add(P,driftG,LM(0xe0ba82,{map:S.sandTx}));DRIFT.castShadow=true;
let driftH=-1;const setDrift=h=>{if(Math.abs(h-driftH)<1e-3)return;driftH=h;const p=driftG.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=driftB[i*3]+DX,z=driftB[i*3+2]-4;const b=Math.exp(-(((x-DX)/7)**2))*Math.exp(-(((z+1.5)/4.2)**2))+.55*Math.exp(-(((x-DX-3)/6)**2))*Math.exp(-(((z+7)/5)**2));p.setXYZ(i,x,Math.max(H(x,z),BY+.05)+h*b-.08,z);}p.needsUpdate=true;driftG.computeVertexNormals();DRIFT.visible=h>.02;};
// ---------------- train
const LOCO=prop('steamloco',{smoke:true,lights:true}),CO=prop('coach',{count:3});scene.add(LOCO,CO);
LOCO.rotation.y=CO.rotation.y=PI/2;
const cb=new THREE.Box3().setFromObject(CO),coLen=cb.max.x-cb.min.x,coFront=cb.max.x-CO.position.x;
const TRY=BY+.41;
function train(xf,d,t){LOCO.visible=CO.visible=true;LOCO.position.set(xf-5.95,TRY,0);LOCO.go(d);LOCO.model.position.z=0;LOCO.tick(t);CO.position.set(xf-5.95-6.2+.12-coFront,TRY,0);CO.go(d);CO.model.position.z=0;CO.tick(t);}
// ---------------- cast + hand props
const CH={};for(const n of['hank','bruno','jay','grumble'])CH[n]=mkChar(n,scene);
const sheafTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#e6bc58';x.fillRect(0,0,w,h);for(let i=0;i<220;i++){x.fillStyle=['#f6d878','#d8a840','#fae6a0','#c89a38'][i%4];x.fillRect(R(0,w),0,R(1.5,3.5),h);}});
const tieM=LM(0x8a5a2a),sheafM=LM(0xffffff,{map:sheafTx}),endTx=ctex(128,128,(x,w,h)=>{x.fillStyle='#b88a38';x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=['#f4d070','#7a5420','#e8c060'][i%3];x.beginPath();x.arc(R(0,w),R(0,h),R(1.5,3),0,7);x.fill();}});
const strawB=()=>{const g=G(null),inner=G(g,[0,.36,0]);const b=new Bld();const prof=[[.001,-.42],[.14,-.42],[.15,-.32],[.105,-.05],[.105,.08],[.15,.3],[.18,.42],[.001,.43]].map(([r,y])=>new THREE.Vector2(r,y));
 b.a(new THREE.LatheGeometry(prof,18),sheafM,[0,0,0]);b.a(new THREE.CircleGeometry(.175,18).rotateX(-PI/2),LM(0xffffff,{map:endTx}),[0,.431,0]);for(const y of[-.08,.12])b.tor(.11,.022,tieM,[0,y,0],[PI/2,0,0]);b.done(inner,INK1);return g;};
const BUN={hank:strawB(),bruno:strawB(),jay:strawB(),hold:strawB()};
const spade=G(null);{const b=new Bld();b.cyl(.025,.025,1.05,LM(0x9a6a3a,{map:TX.wood}),[0,-.48,0],null,8);b.box(.22,.28,.025,GL(0x6a6e76,.35,.7),[0,-1.12,0]);b.box(.14,.04,.04,LM(0x9a6a3a),[0,.05,0]);b.done(spade,INK1);}
const shovel=spade.clone(true);
for(const o of[spade,shovel,...Object.values(BUN)])o.visible=false;
// bundles carried in chest carry for the march (attached when needed)
const unequip=c=>{for(const sd of['R','L','C']){const o=c.held[sd];if(o){c.drop(sd);o.visible=false;}}};const equip=(c,obj,side)=>{if(c.held[side]===obj)return;for(const sd of['R','L','C']){const o=c.held[sd];if(o){c.drop(sd);o.visible=false;}}obj.visible=true;c.hold(obj,side);};const carry=(c,b)=>equip(c,b,'C'),tool=(c,tl)=>equip(c,tl,'R');
// ---------------- signs (labels): 1958 milepost, 1 m ruler, 60+ YEARS
const board=(txt,w=1.6,h=.7,fs=150,bg='#f4ecd6',fg='#7a2a12')=>{const g=G(P);const tx=ctex(512,Math.round(512*h/w),(x,W,Hh)=>{x.fillStyle=bg;x.fillRect(0,0,W,Hh);x.strokeStyle='#5a3a1e';x.lineWidth=22;x.strokeRect(0,0,W,Hh);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=`900 ${fs}px Mont`;x.fillText(txt,W/2,Hh/2+8);});
 const b=new Bld();const pw=LM(0x8a6a48,{map:TX.wood});b.box(.12,2.0,.12,pw,[-w*.32,1,0]);b.box(.12,2.0,.12,pw,[w*.32,1,0]);b.done(g,INK1);const m=add(g,new THREE.BoxGeometry(w,h,.06),[LM(0x8a6a48),LM(0x8a6a48),LM(0x8a6a48),LM(0x8a6a48),LM(0xffffff,{map:tx}),LM(0x8a6a48)],[0,1.75,.07]);return g;};
const SIGN58=board('1958');SIGN58.position.set(-18,H(-18,-3.4)-.12,-3.4);SIGN58.rotation.y=2.53;
const SIGN60=board('60+ YEARS',2.0,.6,78);SIGN60.position.set(14,H(14,3.6),3.6);SIGN60.rotation.y=-.9;
const RULER=G(P);{const tx=ctex(512,32,(x,w,h)=>{for(let i=0;i<10;i++){x.fillStyle=i%2?'#1a1a1a':'#ffd21a';x.fillRect(i*w/10,0,w/10,h);}});const m=add(RULER,new THREE.BoxGeometry(1,.035,.05),[LM(0x222222),LM(0x222222),LM(0xffffff,{map:tx}),LM(0x222222),LM(0xffffff,{map:tx}),LM(0x222222)]);
 const tg=ctex(256,128,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.strokeStyle='#e53935';x.lineWidth=18;x.strokeRect(0,0,w,h);x.fillStyle='#1a1a1a';x.textAlign='center';x.textBaseline='middle';x.font='900 92px Mont';x.fillText('1 m',w/2,h/2+6);});
 const tag=add(RULER,new THREE.PlaneGeometry(.34,.17),LM(0xffffff,{map:tg,side:THREE.DoubleSide}),[0,.16,0]);tag.rotation.y=PI;RULER.tag=tag;}
// tally board: eleven strokes (no words)
const TALLY=G(P);{const tx=ctex(512,256,(x,w,h)=>{x.fillStyle='#e8dcc0';x.fillRect(0,0,w,h);x.strokeStyle='#5a3a1e';x.lineWidth=20;x.strokeRect(0,0,w,h);x.strokeStyle='#b0281a';x.lineWidth=13;x.lineCap='round';let px=50;for(let i=0;i<11;i++){const g=Math.floor(i/5),k=i%5;const xx=50+g*170+k*28;if(k<4||i===10&&false){x.beginPath();x.moveTo(xx,60);x.lineTo(xx+4,196);x.stroke();}else{x.beginPath();x.moveTo(50+g*170-14,180);x.lineTo(50+g*170+100,70);x.stroke();}}
  x.beginPath();x.moveTo(50+2*170,60);x.lineTo(54+2*170,196);x.stroke();});
 const b=new Bld();const pw=LM(0x8a6a48,{map:TX.wood});b.box(.1,1.8,.1,pw,[0,.9,0]);b.done(TALLY,INK1);add(TALLY,new THREE.BoxGeometry(1.1,.55,.05),[LM(0x8a6a48),LM(0x8a6a48),LM(0x8a6a48),LM(0x8a6a48),LM(0xffffff,{map:tx}),LM(0x8a6a48)],[0,1.6,.06]);}
TALLY.position.set(30,H(30,4.2),4.2);TALLY.rotation.y=PI-.5;
// ---------------- failed methods: pebbles, asphalt, reed mat + sand domes
const PATCH=[-34,-25,-16].map((x,i)=>{const g=G(P,[x,H(x,-10),-10]);if(i===0)scatInk(g,rockG[1],rockM,90,()=>[R(-1.9,1.9),0,R(-1.5,1.5),R(.08,.16),R(0,6),[0xb8b4ac,0x9c968c,0xd0ccc4][Math.floor(R(0,3))],R(.6,.9)]);
 if(i===1){const tx=ctex(256,256,(x,w,h)=>{x.fillStyle='#34343a';x.fillRect(0,0,w,h);for(let q=0;q<2500;q++){x.fillStyle=['#4a4a52','#26262a','#5c5c64'][q%3];x.fillRect(R(0,w),R(0,h),2,2);}x.strokeStyle='#18181c';x.lineWidth=3;for(let q=0;q<7;q++){let px=R(0,w),py=R(0,h);x.beginPath();x.moveTo(px,py);for(let j=0;j<6;j++){px+=R(-30,30);py+=R(-30,30);x.lineTo(px,py);}x.stroke();}});add(g,new THREE.BoxGeometry(4,.08,3.2),LM(0xffffff,{map:tx}),[0,.02,0]);}
 if(i===2){const tx=ctex(128,128,(x,w,h)=>{x.fillStyle='#b89a5a';x.fillRect(0,0,w,h);for(let r=0;r<16;r++){x.fillStyle=r%2?'#a0823e':'#d0b06a';x.fillRect(0,r*8,w,4);}for(let c=0;c<16;c++){x.fillStyle='rgba(90,60,20,.35)';x.fillRect(c*8,0,2,h);}});tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(3,3);add(g,new THREE.BoxGeometry(4,.05,3.2),LM(0xffffff,{map:tx}),[0,.02,0]);}
 const d=add(g,new THREE.SphereGeometry(1,20,8,0,2*PI,0,PI/2),LM(0xe8c588),[0,0,0]);d.scale.set(2.5,.001,2.1);g.dome=d;return g;});
// ---------------- wind arrows (cutaway) + sand grains
const arrow=(len,r,col)=>{const g=G(null),b=new Bld(),m=new THREE.MeshBasicMaterial({color:col});b.cyl(r,r,len,m,[len/2,0,0],[0,0,PI/2],10);b.a(new THREE.ConeGeometry(r*2.6,r*5,14).rotateZ(PI/2),m,[-r*2.2,0,0]);b.done(g,INK2);return g;};
const ARF=[0,1,2].map(()=>{const a=arrow(.85,.045,0xffffff);P.add(a);a.visible=false;return a;});
const ARS=[0,1,2].map(()=>{const a=arrow(.26,.026,0x8fe3ff);P.add(a);a.visible=false;return a;});
const spr=(n,map,o={})=>Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,...o}));s.visible=false;scene.add(s);return s;});
const GRAIN=spr(90,dotTx,{color:0xe0a050}),DUST=spr(40,puffTx,{color:0xf2d8a8}),SPK=spr(20,dotTx,{color:0xfff0b0,blending:THREE.AdditiveBlending});
// ---------------- moods: day, storm, sunset
const DAYL=S.info.mood,SKYU=S.sky.u,DAYS={};for(const k of['top','mid','hor','sc','cc','cs'])DAYS[k]=SKYU[k].value.clone();const DAYSD=SKYU.sd.value.clone(),DAYGL=SKYU.gl.value;
const EVEL={...DAYL,sun:0xffb36a,si:2.7,sd:[.85,.22,-.45],h:1.2,hc:0xd8c8f0,hg:0xc09070,fog:0xf0c8b0,fn:90,ff:520,tint:[1.03,.98,.95],css:'saturate(1.08) contrast(1.07) brightness(1.03)',ink:.9,rays:.35};
const EVES={top:0x5a64b8,mid:0xe8a0a8,hor:0xffe0a0,sc:0xffc070,cc:0xffe4cc,cs:0xa88aa8};
let MOODK=-1;function mood(e){if(e===MOODK)return;MOODK=e;look(e===2?EVEL:DAYL);for(const k in DAYS)SKYU[k].value.copy(e===2?hx(EVES[k]):DAYS[k]);SKYU.sd.value.copy(e===2?V3(...EVEL.sd).normalize():DAYSD);SKYU.gl.value=e===2?1.1:DAYGL;}
// ---------------- helpers
let SHK=0,CAPY=63;
function CAM(p,l,fov=44,blur=14,foc){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=foc??Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=blur;camera.updateProjectionMatrix();camera.updateMatrixWorld();}
function BT(c,t,x,z,yaw,L,o={}){c.g.visible=true;c.g.position.set(x,H(x,z),z);c.g.rotation.set(0,yaw,0);let b=L[0];for(const q of L)if(t>=q[0])b=q;const op={...(o.so||{}),...(b[3]||{})};const lk=op.look||o.look;c.face(b[1],{blink:true,look:lk});c.set(b[2],t,{...op,look:lk});c.g.updateMatrixWorld(true);}
const yawTo=(x,z,p)=>Math.atan2(p[0]-x,p[2]-z);const camP=()=>A3(camera.position);const gy=(x,z,h=0)=>[x,H(x,z)+h,z];
const stamp=t=>{const p=fr(t/.75);return p<.7?lerp(.85,.15,ez(p/.7)):lerp(.15,.85,ez((p-.7)/.3));};
// ---------------- SHOTS  [start, fn(t,u)]
const SH=[
// 1 they marched into a desert armed with straw (low, sky behind, tracking)
[0,(t,u)=>{const z=22,x0=-30+1.05*t;[['hank',0,0],['bruno',-1.6,.9],['jay',-3.1,-.5]].forEach(([n,dx,dz],i)=>{const c=CH[n];equip(c,BUN[n],'R');const x=x0+dx;BT(c,t+i*.3,x,z+dz,PI/2,[[0,'determined','walk+hold',{speed:1.05,ground:H,side:'R',high:0}]],{look:[x+6,H(x+6,z)+1.6,z]});});
  const cx=x0+lerp(.4,-.8,ez(u)),cz=z-lerp(9.4,8.6,u);CAM([cx,H(cx,cz)+.85,cz],[x0-1.5,H(x0-1.5,z)+1.15,z],46,13);}],
// 2 stabbed into the dunes, square after square, for miles (crane up reveal)
[2.85,(t,u)=>{const fx=-3+1.15*(t-2.85);UNI.front.value=fx;const hz=8.4;tool(CH.hank,spade);BT(CH.hank,t,fx+.55,hz,PI/2-.35,[[2.85,'determined','walk+hold',{speed:.6,ground:H}],[5,'happy','walk+hold',{speed:.6,ground:H}]],{so:{side:'R',high:stamp(t)},look:[fx+.9,H(fx,hz),hz-.6]});
  equip(CH.bruno,BUN.bruno,'R');BT(CH.bruno,t,fx-2.2,hz+2.2,PI/2,[[2.85,'happy','walk+hold',{speed:1.15,ground:H,side:'R',high:0}]],{look:[fx+3,H(fx,hz)+1,hz]});
  equip(CH.jay,BUN.jay,'R');BT(CH.jay,t,fx-4.2,hz-1.5,PI/2,[[2.85,'determined','walk+hold',{speed:1.15,ground:H,side:'R',high:0}]],{look:[fx+3,H(fx,hz)+1,hz]});
  const a=ez(k(t,4.1,7.15));const cp=mix3([fx+2.4,H(fx+2.4,hz-5.8)+1.3,hz-5.8],[fx-26,44,hz-30],a);const lk=mix3([fx-.2,H(fx,hz)+.9,hz+.3],[fx-20,0,hz+8],a);CAM(cp,lk,lerp(46,50,a),lerp(13,6,a),Math.hypot(cp[0]-lk[0],cp[1]-lk[1],cp[2]-lk[2]));}],
// 3 it looked crazy (expert close-up, punch in; face high in frame, caption on his chest)
[7.15,(t,u)=>{UNI.front.value=6.5;const gx=-8,gz=13,gy0=H(gx,gz);const pi=pop(t,7.18,.3);const cp=[gx+lerp(3.0,2.1,pi),gy0+1.5,gz-lerp(2.8,2.0,pi)];
  BT(CH.grumble,t,gx,gz,yawTo(gx,gz,cp)+.15,[[7.15,'shocked','idle'],[7.6,'confused','talk',{intensity:1.1}]],{look:t<7.6?[-1,H(-1,9)+1,9]:cp});
  CAM(cp,[gx,gy0+1.12,gz],40,18);}],
// 4 but they were trying to save a railway (train rushes at a low camera)
[8.85,(t,u)=>{UNI.front.value=-1e9;const xf=lerp(18,50,ez(u)*.6+u*.4);train(xf,xf,t);const cp=[72,H(72,-2.6)+1.1,-2.6];CAM(cp,[xf-6,BY+2.1,.2],40,12,Math.hypot(cp[0]-xf+3,cp[2]));SHK=.008*k(t,10,11.4);}],
// 5 in 1958 a new line ran straight through China's Tengger Desert (milepost, crane up to aerial following the train)
[11.5,(t,u)=>{const xf=-40+7.5*(t-11.5);train(xf,xf,t);const a=ez(k(t,12.8,16.5));const c0=[-15.2,H(-15.2,-7.4)+1.4,-7.4];const cp=mix3(c0,[xf-30,38,-46],a),lk=mix3([-18,H(-18,-3.4)+1.6,-3.4],[xf+4,0,2],a);CAM(cp,lk,lerp(42,48,a),lerp(14,7,a),Math.hypot(cp[0]-lk[0],cp[1]-lk[1],cp[2]-lk[2]));}],
// 6 dunes taller than buildings crept across the tracks (tiny worker, towering dune, drift grows)
[16.5,(t,u)=>{setDrift(lerp(0,1.3,k(t,16.8,20.3)));const a=ez(u);const cx=lerp(29.5,31,a),cz=lerp(9.2,8,a);const cp=[cx,H(cx,cz)+1.1,cz];CAM(cp,[36,lerp(3.6,4.6,a),-10],44,12,Math.hypot(cp[0]-34,cp[2]-1.4));
  CAPY=74;TALLY.visible=false;unequip(CH.jay);BT(CH.jay,t,36,-3.2,yawTo(36,-3.2,cp)+.5,[[16.5,'shocked','idle'],[18.4,'scared','point',{target:[44,12,-24]}]],{look:t<18.4?cp:[44,12,-24]});}],
// 7 first year, sand buried the rails eleven times (beside the stopped loco, rails run into the drift, two diggers, tally)
[20.4,(t,u)=>{setDrift(lerp(1.3,2.1,k(t,20.6,22.6)));train(DX-10,0,t);tool(CH.bruno,shovel);unequip(CH.hank);
  const a=ez(u);const cp=[lerp(27,28.2,a),BY+lerp(2.6,2.3,a),3.3];
  BT(CH.bruno,t,DX-4.8,1.7,yawTo(DX-4.8,1.7,[DX-1,0,-.5])-.5,[[20.4,'determined','hold'],[22.8,'angry','hold']],{so:{side:'R',high:stamp(t*1.3)},look:[DX-1,BY+.6,-.5]});
  CAPY=74;BT(CH.hank,t,DX-7.5,1.1,yawTo(DX-7.5,1.1,cp)+.3,[[20.4,'tired','idle'],[22.4,'sad','talk']],{look:t<22.4?[DX,BY+1,0]:cp});TALLY.visible=false;
  CAM(cp,[DX,BY+1.1,-.5],46,12,Math.hypot(cp[0]-DX+6.5,cp[2]-1.4));}],
// 8 experts said the line would be swallowed within thirty years (expert points; sand climbs the loco)
[24.6,(t,u)=>{setDrift(lerp(1.9,3.1,k(t,25.5,28.3)));train(DX-9,0,t);const gx=DX-7,gz=4.6;TALLY.visible=false;
  const a=ez(u);const cx=lerp(DX-10.6,DX-9.8,a),cz=lerp(7.6,6.8,a);const cp=[cx,H(cx,cz)+1.8,cz];
  BT(CH.grumble,t,gx,gz,yawTo(gx,gz,cp)+.75,[[24.6,'smug','point',{target:[DX+4,8,-20],side:'L'}],[26.0,'smug','talk',{intensity:1}],[27.3,'angry','point',{target:[DX-6,BY+1.5,0],side:'L'}]],{look:t<26?[DX+4,8,-20]:cp});
  CAM(cp,[gx+2.2,H(gx,gz)+1.05,gz-1.6],46,12,Math.hypot(cp[0]-gx,cp[2]-gz,cp[1]-H(gx,gz)-1.5));}],
// 9 pebbles, asphalt, reed mats, nothing worked well (glide along three patches, then pull up as sand sweeps over)
[28.5,(t,u)=>{const T=[29.35,30.25,31.05];PATCH.forEach((g,i)=>{g.visible=true;const s=pop(t,T[i],.3);g.scale.setScalar(Math.max(.001,s));g.dome.scale.y=Math.max(.001,1.1*k(t,32.2+i*.15,33.4+i*.15));});
  S.windK=1+1.5*k(t,32,33);const KX=[[28.5,-37],[29.3,-34],[29.85,-34],[30.25,-25],[30.75,-25],[31.1,-16],[32.1,-16],[33.9,-24]];let cx=KX[0][1];for(let j=0;j+1<KX.length;j++)if(t>=KX[j][0])cx=lerp(KX[j][1],KX[j+1][1],k(t,KX[j][0],KX[j+1][0]));
  const up=k(t,32.1,33.9);const cp=[cx-.6,H(cx,-4.6)+lerp(2.6,8.5,up),lerp(-4.6,-1.2,up)];CAM(cp,[cx,H(cx,-10)+.1,-10.4],lerp(44,52,up),12);
  CAPY=74;unequip(CH.hank);BT(CH.hank,t,-20.5,-7.2,yawTo(-20.5,-7.2,cp)-1.1,[[28.5,'think','idle'],[32.3,'sad','idle']],{look:t<32.3?[-25,H(-25,-10),-10]:cp});}],
// 10 so they tried the cheapest thing they had: wheat straw (hero raises a bundle beside his head)
[33.9,(t,u)=>{const hx=-6,hz=7;equip(CH.hank,BUN.hold,'R');const cp=[hx+lerp(3.9,3.0,ez(u)),H(hx,hz)+1.1,hz-lerp(3.4,2.6,ez(u))];
  BT(CH.hank,t,hx,hz,yawTo(hx,hz,cp)-.35,[[33.9,'think','hold',{high:0}],[35.0,'smug','hold',{high:.25}],[36.6,'happy','hold',{high:.6}]],{so:{side:'R'},look:t<36.6?[hx+.4,H(hx,hz)+1.4,hz-.5]:cp});
  STACK.visible=true;STACK.position.set(hx-1.7,H(hx-1.7,hz+1.3),hz+1.3);CAM(cp,[hx+.1,H(hx,hz)+1.25,hz],44,14);
  for(let i=0;i<8;i++){const s=SPK[i],a2=t-36.75;if(a2<0||a2>.7)continue;const hp=CH.hank.handPos('R');s.visible=true;s.position.set(hp[0]+Math.sin(i*2.3)*a2*1.2,hp[1]+.5+Math.cos(i*1.7)*a2*1.0,hp[2]+Math.sin(i*4.1)*a2*.6);s.scale.setScalar(.25*(1-a2/.7));s.material.opacity=1;}}],
// 11 each bundle into a one-meter square, sticking up about a foot (macro, ruler with 1 m tag)
[37.9,(t,u)=>{UNI.front.value=1e9;const sx=3,sz=9;RULER.visible=true;RULER.position.set(sx+.5,H(sx+.5,sz)+.04,sz-.16);RULER.rotation.y=0;RULER.tag.scale.setScalar(Math.max(.001,pop(t,39.1,.3)));
  CAPY=74;UNI.hgt.value=lerp(.7,1,k(t,40.3,41.3));const a=ez(u);const cp=[sx+lerp(.3,1.5,a),H(sx,sz)+lerp(1.5,.85,a),sz-lerp(1.7,1.5,a)];CAM(cp,[sx+.5,H(sx+.5,sz+.5)+.12,sz+.5],46,20);}],
// 12 then the wind came; if the squares failed, the line was finished (storm, they brace into it)
[42.1,(t,u)=>{UNI.front.value=1e9;S.windK=1+2.6*k(t,42.6,43.6);const hx=-2,hz=6.6;unequip(CH.hank);const a=ez(u);const cx=hx+lerp(5.2,4.4,a),cz=hz-lerp(3.6,3.0,a);const cp=[cx,H(cx,cz)+1.45,cz];
  BT(CH.hank,t,hx,hz,yawTo(hx,hz,cp)-.5,[[42.1,'shocked','idle'],[44.2,'scared','idle'],[45.6,'determined','idle']],{look:[hx+20,4,hz]});
  train(-40+4*(t-42.1),0,t);CAM(cp,[hx-.7,H(hx,hz)+1.25,hz+.6],46,14);SHK=.012*k(t,42.7,43.4);
  for(let i=0;i<DUST.length;i++){const s=DUST[i],w=fr(t*.9+i/DUST.length);s.visible=t>42.7;s.position.set(hx+14-w*28,H(hx,hz)+.2+(i%5)*.6,hz+1.5+(i%7)*1.6);const q=1.4+i%4;s.scale.set(q*2,q,1);s.material.opacity=.55*Math.sin(w*PI)*k(t,42.7,43.5);}}],
// 13 the squares did something strange: slowed the wind right at the ground (cutaway with arrows)
[47.0,(t,u)=>{UNI.front.value=1e9;S.windK=2.4;const cx=0,cz=10,gy0=H(cx,cz);const a=ez(u);CAM([cx+lerp(.5,-.3,a),gy0+lerp(1.5,1.15,a),cz-lerp(4.2,3.7,a)],[cx,gy0+.62,cz+.4],48,10);
  ARF.forEach((ar,i)=>{ar.visible=t>47.3;const w=fr((t-47.3)*.5+i/3);ar.position.set(cx+.95-w*1.9,gy0+1.0+i*.2,cz+.6+i*.3);ar.scale.setScalar(Math.max(.001,pop(t,47.3+i*.12,.3))*(.7+.3*Math.sin(w*PI)));});
  ARS.forEach((ar,i)=>{ar.visible=t>49.6;const w=fr((t-49.6)*.12+i/4);const s=Math.max(.001,pop(t,49.7+i*.15,.3))*lerp(1,.5,w);ar.position.set(cx+.6-i*.6-w*.2,gy0+.22,cz+.5);ar.scale.setScalar(s);});
  for(let i=0;i<GRAIN.length;i++){const s=GRAIN[i],w=fr(t*.7+i/GRAIN.length),fast=i%3!==0;s.visible=t>47.4;if(fast){s.position.set(cx+4-w*8,gy0+.75+(i%9)*.1,cz-.2+(i%5)*.4);}else{const x=cx+2.5-w*3;const drop=Math.max(0,w-.3)/.7;s.position.set(x,gy0+.5-drop*.42+Math.sin(w*20)*.02,cz+.2+(i%4)*.25);}s.scale.setScalar(.045);s.material.opacity=Math.sin(w*PI);}}],
// 14 sand dropped inside the square instead of onto the tracks (caps rise; train glides past clean rails)
[53.0,(t,u)=>{UNI.front.value=1e9;UNI.cap.value=lerp(.05,1,k(t,53.2,55.2));S.windK=1.6;train(-26+9*(t-53),9*(t-53),t);const a=ez(u);const cx=lerp(-4,-1,a),cz=lerp(13.5,12.6,a);const cp=[cx,H(cx,cz)+lerp(4.6,3.6,a),cz];CAM(cp,[lerp(-1,1,a),BY+.3,lerp(5.5,4.5,a)],48,10);
  for(let i=0;i<40;i++){const s=GRAIN[i],w=fr(t*.8+i/40);s.visible=true;const x=-6+(i%10)*1.0-w*1.5,z=6+Math.floor(i/10)*1.0;s.position.set(x,H(x,z)+.6-w*.5,z+.5);s.scale.setScalar(.05);s.material.opacity=Math.sin(w*PI);}}],
// 15 over time a hard crust formed; grass and shrubs took root inside (time-lapse)
[56.8,(t,u)=>{UNI.front.value=1e9;UNI.cap.value=1;UNI.crust.value=k(t,57.6,58.9);UNI.grow.value=.62*k(t,59.3,61.6);UNI.clr.value.set(4.4,5.6,2.6);S.windK=1;const a=ez(u);const cx=lerp(6,3.6,a),cz=lerp(4.9,5.3,a);const cp=[cx,H(cx,cz)+lerp(1.7,1.2,a),cz];CAM(cp,[lerp(3,0,a),H(1,9)+.2,lerp(10,10.5,a)],46,14);
  for(let i=0;i<14;i++){const s=SPK[i],a2=t-59.6-(i%7)*.25;if(a2<0||a2>.6)continue;s.visible=true;const x=1+(i%5)*.9,z=8+(i%3);s.position.set(x,H(x,z)+.5+a2,z);s.scale.setScalar(.18*(1-a2/.6));s.material.opacity=1;}}],
// 16 when the straw rotted, the plants held the sand (straw fades, shrubs fill)
[62.1,(t,u)=>{UNI.front.value=1e9;UNI.cap.value=1;UNI.crust.value=1;UNI.rot.value=k(t,62.5,63.6);UNI.grow.value=lerp(.62,1,k(t,63.3,64.8));const a=ez(u),ang=lerp(-.6,-.1,a),cx=-10,cz=11;const cp=[cx+Math.sin(ang)*6,H(cx,cz)+2.4,cz-Math.cos(ang)*6];CAM(cp,[cx,H(cx,cz)+.3,cz],44,12);}],
// 17 the line is still running, more than sixty years later (sunset, train races past the 60+ sign)
[65.3,(t,u)=>{grow(1);SIGN60.visible=true;UNI.clr.value.set(7.5,10,5);const xf=2+11*(t-65.3);train(xf,xf,t);const a=ez(u);const cx=lerp(5.4,6.4,a),cz=lerp(11.5,11,a);const cp=[cx,H(cx,cz)+2.2,cz];CAM(cp,[lerp(13.6,15,a),BY+1.9,2],46,12,Math.hypot(cp[0]-14,cp[2]-3.6));}],
// 18 the same squares now guard the railway to Tibet (high aerial to the horizon)
[69.0,(t,u)=>{grow(1);const xf=20+11*(t-69);train(xf,xf,t);const a=ez(u);const cp=[lerp(-70,-80,a),lerp(28,58,a),lerp(-20,-22,a)];CAM(cp,[lerp(30,60,a),0,0],48,6,Math.hypot(cp[0]-40,cp[1],cp[2]));}],
// 19 the desert that swallows everything was beaten by straw / would you have bet on the straw? (hero + doubter, train behind)
[72.1,(t,u)=>{grow(1);const xf=-40+9*(t-72.1);train(xf,xf,t);const hx=2,hz=6.4;UNI.clr.value.set(hx+1,hz+3,4.8);equip(CH.hank,BUN.hold,'R');const a=ez(k(t,72.1,79.2));const cp=[hx+lerp(1.1,1.5,a),H(hx,hz)+lerp(1.05,1.25,a),hz+lerp(5.4,6.4,a)];
  BT(CH.hank,t,hx,hz,yawTo(hx,hz,cp)-(t<76.4?.25:.5),[[72.1,'smug','hold',{high:.05}],[74.6,'happy','hold',{high:.45}],[76.4,'laugh','hold',{high:.25}]],{so:{side:'R'},look:t<74.6?[xf-10,BY+2,0]:cp});
  BT(CH.grumble,t,hx+1.5,hz+.9,yawTo(hx+1.5,hz+.9,cp)-.5,[[72.1,'confused','idle'],[74.7,'shocked','idle'],[76.4,'laugh','talk']],{look:t<74.7?[hx,H(hx,hz)+1.6,hz]:cp});
  CAM(cp,[hx+.4,H(hx,hz)+1.05,hz],44,13,Math.hypot(cp[0]-hx,cp[2]-hz));}],
];
const grow=v=>{UNI.front.value=1e9;UNI.cap.value=1;UNI.crust.value=1;UNI.rot.value=1;UNI.grow.value=v;UNI.green.value=.85;};
const STACK=G(P);{for(let i=0;i<7;i++){const b=strawB();b.position.set((i%4)*.42-.6+(i>=4?.21:0),.19+(i>=4?.34:0),0);b.rotation.y=PI/2;STACK.add(b);}}
const CUTS=SH.map(s=>s[0]).slice(1);
// ---------------- captions + closing question
const PHR=[];{let cur=null;words.forEach(w=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/straw|1958|eleven|thirty|railway|wind|crust|shrubs|sixty|Tibet|one-meter|crazy/i;
const ui=document.getElementById('ui');const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:63%;font-size:84px;-webkit-text-stroke:13px #15100c;';ui.appendChild(capEl);
const capEl2=capEl.cloneNode();ui.appendChild(capEl2);const QT=76.35;
function caption(t){capEl2.style.display='none';if(t>=QT){capEl.style.display='block';capEl2.style.display='block';capEl.textContent='Would you have';capEl2.textContent='bet on the straw?';capEl.style.color='#fff';capEl2.style.color='#ffd91a';
  const s=.88+.12*pop(t,QT,.16);capEl.style.top=CAPY-3.2+'%';capEl2.style.top=CAPY+2.6+'%';capEl.style.transform=capEl2.style.transform=`translate(-50%,-50%) scale(${s})`;return;}
 let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(!c){capEl.style.display='none';return;}
 capEl.style.display='block';capEl.textContent=c.txt;capEl.style.top=CAPY+'%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
// ---------------- sound cues
window.CUES=[...CUTS.map(c=>[Math.max(0,c-.12),'whoosh']),[29.35,'pop'],[30.25,'pop'],[31.05,'pop'],[32.3,'thud'],[22.4,'thud'],[36.75,'ding'],[39.1,'pop'],[42.9,'whoosh'],[59.6,'sparkle'],[75.2,'sparkle'],[QT,'pop']];
// ---------------- frame
const ALLC=Object.values(CH);
function update(t){
 for(const c of ALLC)c.g.visible=false;SIGN60.visible=t>=65.3;TALLY.visible=false;LOCO.visible=CO.visible=false;PATCH.forEach(g=>g.visible=false);RULER.visible=false;STACK.visible=false;
 [...ARF,...ARS].forEach(a=>a.visible=false);for(const a of[GRAIN,DUST,SPK])a.forEach(s=>s.visible=false);
 CAPY=63;UNI.front.value=-1e9;UNI.clr.value.set(1e5,1e5,0);UNI.hgt.value=1;UNI.rot.value=0;UNI.cap.value=0;UNI.crust.value=0;UNI.grow.value=0;UNI.green.value=0;S.windK=1;setDrift(0);SHK=0;
 let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;
 const EVE=t>=65.3;mood(EVE?2:0);{const L=EVE?EVEL:DAYL;scene.fog.color.setHex(L.fog);scene.fog.near=L.fn;scene.fog.far=L.ff;}
 SH[i][1](t,cl((t-a)/(b-a)));
 CAPI.visible=UNI.cap.value>.02;SHRI.forEach(m=>m.visible=UNI.grow.value>.01);WALLS.visible=UNI.front.value>-1e8;SKIN.forEach(m=>m.visible=WALLS.visible);
 if(i===11){scene.fog.color.setHex(0xc89a62);scene.fog.near=12;scene.fog.far=lerp(520,150,k(t,42.6,43.8));}
 if(SHK){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
 let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.12;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.18);else{wx=w*w*.18;camera.rotateY((d<0?-1:1)*w*w*.22);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;camera.updateMatrixWorld();
 S.camX=camera.position.x;S.camZ=camera.position.z;
 setTick(t,camera.position.y>20);
 if(i===11){scene.fog.color.setHex(0xc89a62);scene.fog.near=12;scene.fog.far=lerp(520,150,k(t,42.6,43.8));}
 caption(t);
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.FIN=FIN;window.CUTS=CUTS;window.STAT=()=>renderer.info.render;
window.ready=true;
console.log('STRAW ready',PCS.length,SHR.length,coLen);
}
