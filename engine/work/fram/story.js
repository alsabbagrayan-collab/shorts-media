// ===== THE SHIP BUILT TO GET TRAPPED (Dec 17). True story: Nansen's Fram (1893-96), frozen into the Arctic ice on purpose.
// Set library (polar) + 3D cast. Build: bash work/fram/build.sh -> fram_short.js (?src=fram_short)
const ui=document.getElementById('ui');
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
const S=useSet('polar');const MOOD0={...S.info.mood};const V3=THREE.Vector3;
const GH=(x,z)=>S.gy(x,z);
S.peng.forEach(p=>p.visible=false);
const SH=S.ship,SH0=SH.position.clone(),SHR0=SH.rotation.clone();
// ----- sky + light moods: bright polar day, aurora night for the drift, golden sun at the end
const SKY=S.sky.children[0].material.uniforms;const SKY0={};for(const k of['top','mid','hor','sc'])SKY0[k]=SKY[k].value.clone();SKY0.sd=SKY.sd.value.clone();SKY0.gl=SKY.gl.value;SKY0.st=SKY.st.value;SKY0.mo=SKY.mo.value;SKY0.cc=SKY.cc.value.clone();SKY0.cs=SKY.cs.value.clone();SKY0.cv=SKY.cv.value;
const AUR0=S.aurora.map(u=>u.I.value);
const DAY={sky:{top:0x2f6cc4,mid:0x86b8ea,hor:0xffd9bf,sd:[.62,.16,-.6],sc:0xfff0d8,gl:.9,st:0,mo:0,cc:0xffffff,cs:0xa8b8d8,cv:.3},aur:0,
 mood:{...MOOD0,sun:0xfff0dc,si:2.5,sd:[.62,.42,-.55],h:1.55,hc:0xd6e8ff,hg:0x8ea4c8,fog:0xcfe0f2,fn:90,ff:640,tint:[1.0,1.0,1.02],css:'saturate(1.18) contrast(1.06) brightness(1.06)',warm:'rgba(255,190,140,.06)',leak:.25,rays:0}};
const GOLD={sky:{top:0x3a4c9c,mid:0xe39aa0,hor:0xffbf78,sd:[.75,.07,-.55],sc:0xffc070,gl:1.3,st:0,mo:0,cc:0xfff0e0,cs:0xc88aa0,cv:.32},aur:0,
 mood:{...MOOD0,sun:0xffd2a8,si:2.4,sd:[.75,.22,-.5],h:1.5,hc:0xffe6e0,hg:0xa8b4d8,fog:0xf4d2c8,fn:90,ff:600,tint:[1.02,.99,.99],css:'saturate(1.15) contrast(1.06) brightness(1.06)',warm:'rgba(255,160,110,.07)',leak:.5,rays:0}};
const NIGHT={sky:null,aur:1,mood:{...MOOD0,si:1.9,h:1.45,css:'saturate(1.18) contrast(1.08) brightness(1.18)'}};
let CURM=null;
function setMood(M){if(CURM===M)return;CURM=M;if(M.sky){const s=M.sky;for(const k of['top','mid','hor','sc','cc','cs'])SKY[k].value.copy(hx(s[k]));SKY.sd.value.set(...s.sd).normalize();SKY.gl.value=s.gl;SKY.st.value=s.st;SKY.mo.value=s.mo;SKY.cv.value=s.cv;}
 else{for(const k of['top','mid','hor','sc','cc','cs'])SKY[k].value.copy(SKY0[k]);SKY.sd.value.copy(SKY0.sd);SKY.gl.value=SKY0.gl;SKY.st.value=SKY0.st;SKY.mo.value=SKY0.mo;SKY.cv.value=SKY0.cv;}
 S.aurora.forEach((u,i)=>u.I.value=AUR0[i]*M.aur);look(M.mood);}
// ----- cast: Nansen (fur hat, navy knit sweater, red scarf), Otto the captain, Lars the crewman, and the doubting explorer
CAST.nansen={title:'Nansen',age:'adult',hs:1.06,skin:0xf2c8a8,eyeC:0x3a6a9a,browC:0xb8884a,hair:{s:'cap',c:0xc89a58,th:1.6},hat:{s:'fur',c:0x5a3a24,f:0xf0e6d4},
 top:{c:0x24406e,mk:'knit',tx:'knit',sl:'long',collar:{c:0xf0e6d4}},bot:{kind:'pants',c:0x6a5a48},shoe:{kind:'boot',c:0x5a3a24,sole:0x2a1a12,laces:0xe8dcc0,shaft:.5},glove:0x3a2a1e,
 acc:[['moustache',{c:0xc89a58,s:1.1}],['scarf',{c:0xc8302a,len:.05}]]};
CAST.otto={...CAST.hank,title:'Otto',hair:{s:'cap',c:0x8a3416,th:1.6},hat:{s:'fur',c:0x1c2a4a,f:0xd8d0c4},top:{c:0x1c2a4a,sl:'long',buttons:{n:4,cols:[.3,-.3],c:0xe0b040},collar:{c:0x1c2a4a}},bot:{kind:'pants',c:0x2a2a30},acc:[['beard',{c:0x8a3416}]]};
CAST.lars={...CAST.bruno,title:'Lars',hat:{s:'fur',c:0x3a3a40,f:0xd8d0c4},top:{c:0x8a3a2a,mk:'knit',tx:'knit',sl:'long'},bot:{kind:'pants',c:0x4a4a52},glove:0x2a2a2a,acc:[['beard',{c:0x5a3a20,s:.9}]]};
const N=mkChar('nansen'),O=mkChar('otto'),GR=mkChar('grumble');
const DECK=G(SH);   // deck crew ride the ship (local: x across, y up, z toward the bow)
const Nd=mkChar('nansen',DECK),Od=mkChar('otto',DECK),Ld=mkChar('lars',DECK);
const ALLC=[N,O,GR,Nd,Od,Ld];
// ----- textures
const nameT=ctex(512,160,(x,w,h)=>{x.clearRect(0,0,w,h);x.font='900 118px Mont';x.textAlign='center';x.textBaseline='middle';x.lineWidth=14;x.strokeStyle='#5a3a12';x.strokeText('FRAM',w/2,h/2+6);x.fillStyle='#f2c54a';x.fillText('FRAM',w/2,h/2+6);});
const stencilT=ctex(256,256,(x,w,h)=>{x.fillStyle='#b88a58';x.fillRect(0,0,w,h);for(let i=0;i<5;i++){x.fillStyle='rgba(90,55,25,.5)';x.fillRect(0,i*52+48,w,5);}for(let i=0;i<600;i++){x.fillStyle=`rgba(80,50,20,${R(.05,.18)})`;x.fillRect(rnd()*w,rnd()*h,R(2,10),1);}
 x.save();x.translate(w/2,h/2);x.rotate(-.06);x.font='900 40px Mont';x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(30,20,12,.85)';x.fillText('JEANNETTE',0,-10);x.font='900 26px Mont';x.fillText('U.S.N.',0,30);x.restore();});
// ----- the Fram's name boards on both bows
{const hullF=zn=>Math.pow(1-Math.min(zn,1),.75)*.98+.02,z0=10.2,hw=z=>4.3*hullF(z/17),tp=Math.atan2(hw(z0+.2)-hw(z0-.2),.4);
 for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.82),new THREE.MeshBasicMaterial({map:nameT,transparent:true,depthWrite:false,side:THREE.FrontSide}));m.position.set(s*(hw(z0)+.32),.95,z0);m.rotation.set(0,s>0?PI/2+tp:-PI/2-tp,0);m.renderOrder=2;SH.add(m);}}
// ----- pressure slabs on the lead side of the hull (world -z), animated
const slabM=GL(0xd8f0ff,.16,0,{flatShading:true,envMapIntensity:.6,emissive:0x0d2c4c,emissiveIntensity:.8});
const SLABS=[];{const g0=new THREE.BoxGeometry(1,1,1,2,2,2).toNonIndexed();const p=g0.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=Math.sin(x*12.9+y*78.2+z*37.7)*.08;p.setXYZ(i,x+h,y+Math.sin(x*41+z*13)*.05,z-h);}g0.computeVertexNormals();
 for(let i=0;i<15;i++){const x=-12+i*1.75+R(-.3,.3),w=R(1.7,2.6),th=R(.35,.6),d=R(1.6,2.6);const m=new THREE.Mesh(g0,slabM);m.scale.set(w,th,d);const ink=new THREE.Mesh(g0,INK1);m.add(ink);m.castShadow=true;scene.add(m);
  const hw=4.3*(x>0?(Math.pow(1-Math.min(x/17,1),.75)*.98+.02):1-.25*Math.pow(Math.min(-x/17,1),3));SLABS.push({m,x,z0:-(hw+d*.5+.15),ph:R(0,6),a:R(.35,.75),w,th,d,del:R(0,.6)});}}
// pressure state: p (0..1 heave), slide (0..1 slabs slip under once the ship rises), shake
function slabs(t,p,slide){for(const s of SLABS){const q=cl(p*1.25-s.del*.4);const y=GH(s.x,s.z0)+lerp(-.4,1.5,q)+.12*Math.sin(t*2.3+s.ph)*q*(1-slide);const tilt=lerp(.05,s.a,q)+.05*Math.sin(t*6+s.ph)*q*(1-slide);
 s.m.visible=true;s.m.position.set(s.x+SH.position.x-SH0.x,y-lerp(0,1.4,slide),s.z0+lerp(0,1.2,q)-lerp(0,.4,slide));s.m.rotation.set(-tilt-slide*.4,.1*Math.sin(s.ph),.08*Math.sin(s.ph*2));}}
// ----- sprites: ice chips, frost, snow puffs, wreck splinters
const sprP=(n,map,o={})=>Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const CHIP=sprP(60,dotTx,{color:0xeaf8ff}),PUFF=sprP(50,puffTx,{color:0xffffff});let cI=0,pI=0;
function chips(t,t0,p,o={}){const age=t-t0,life=o.life||1.2;if(age<0||age>life)return;const n=o.n||14;for(let i=0;i<n&&cI<CHIP.length;i++){const s=CHIP[cI++],a=i/n*2*PI+s.u[0]*2,v=(o.v||4)*(.5+.6*s.u[1]);
 s.visible=true;s.position.set(p.x+Math.cos(a)*v*age*(o.sx??1),p.y+(o.up||5)*age*(.6+s.u[2])-4.9*age*age,p.z+Math.sin(a)*v*age*(o.sz??1));const q=(o.s||.22)*(1-age/life*.5);s.scale.set(q,q,1);}}
function puffs(t,t0,p,o={}){const age=t-t0,life=o.life||2;if(age<0||age>life)return;const n=o.n||8;for(let i=0;i<n&&pI<PUFF.length;i++){const s=PUFF[pI++],a=i/n*2*PI+s.u[0],v=(o.v||1.5)*(.6+.5*s.u[1]),e=1-Math.exp(-age*2.4);
 s.visible=true;const q=(o.s||1.2)*(.6+e*1.6);s.position.set(p.x+Math.cos(a)*v*e*(o.sx??1),p.y+q*.3+e*(o.up||.8)*(.5+s.u[2]),p.z+Math.sin(a)*v*e*(o.sz??1));s.scale.set(q,q,1);s.material.opacity=(o.op||.45)*(1-age/life)*cl(age*8);}}
// ----- the Jeannette: a sailing ship crushed by the pack (far from the Fram, only shown in its shots)
const JP=new V3(-60,0,-62);JP.y=GH(JP.x,JP.z);
const JE=prop('sailship',{col:0x1c1a1a,col2:0xb02a22});JE.scale.setScalar(.62);scene.add(JE);
const JSL=[];{const g0=new THREE.BoxGeometry(1,1,1);for(let i=0;i<14;i++){const side=i<7?-1:1,k=i%7;const m=new THREE.Mesh(g0,slabM);m.scale.set(R(2.6,3.6),R(.6,1),R(2.2,3));m.add(new THREE.Mesh(g0,INK1));scene.add(m);JSL.push({m,side,x:-9+k*3+R(-.4,.4),ph:R(0,6)});}}
const PLK=[];{const pm=GL(0x6a4628,.5,0,{map:TX.wood});const g0=new THREE.BoxGeometry(1.6,.12,.32);for(let i=0;i<18;i++){const m=new THREE.Mesh(g0,pm);m.add(new THREE.Mesh(g0,INK1));scene.add(m);PLK.push({m,u:[R(-1,1),R(.4,1),R(-1,1),R(0,6)]});}}
// crush(t,t0): squeeze over ~2.6 s from t0; k = how far along (0..1+)
function jeannette(t,t0){const k=cl((t-t0)/2.6),kk=ss(k);JE.visible=true;JE.position.set(JP.x,JP.y+1.3-kk*2.6,JP.z);JE.rotation.set(0,.15,kk*.38+.04*Math.sin(t*9)*k*(1-k));if(JE.tick)JE.tick(t);
 for(const s of JSL){s.m.visible=true;const gap=lerp(8,3.2,kk);s.m.position.set(JP.x+s.x*.9,JP.y+lerp(.1,1.4,kk)+.15*Math.sin(t*3+s.ph)*kk,JP.z+s.side*(gap+.6*Math.sin(s.ph)));s.m.rotation.set(s.side*lerp(.1,.7,kk),.2*Math.sin(s.ph),.15*Math.cos(s.ph));}
 const tb=t0+1.5;if(t>tb)for(const p of PLK){const a=t-tb;if(a>2.4)break;p.m.visible=true;p.m.position.set(JP.x+p.u[0]*3+p.u[0]*a*3,JP.y+2.6+p.u[1]*a*7-4.9*a*a,JP.z+p.u[2]*1.5+p.u[2]*a*2.5);p.m.rotation.set(a*5*p.u[0]+p.u[3],a*3,a*4*p.u[2]);}
 chips(t,tb,new V3(JP.x,JP.y+1.6,JP.z+3),{n:14,v:5,up:5});chips(t,tb+.2,new V3(JP.x+2,JP.y+1.6,JP.z-3),{n:12,v:5,up:5});puffs(t,tb,new V3(JP.x,JP.y+.6,JP.z+3.4),{n:6,v:2,s:1.6});return kk;}
// ----- the clue: a wrecked crate stamped JEANNETTE on a small floe, drifting along the open lead
const FLOE=G(scene);{const b=new Bld();b.cyl(2.2,2.4,.45,LM(0xeef6ff,{map:TX.wood?undefined:undefined}),[0,0,0],null,9);b.box(1.1,.8,.8,LM(0xffffff,{map:stencilT}),[-.2,.62,.1],[0,.4,0]);b.box(1.8,.12,.3,GL(0x6a4628,.5,0,{map:TX.wood}),[.6,.3,-.6],[0,-.5,.08]);
 b.box(1.4,.12,.28,GL(0x6a4628,.5,0,{map:TX.wood}),[.9,.36,.5],[.1,.7,-.05]);b.cyl(.28,.28,.7,GL(0x7a4a2a,.5),[-1.2,.5,-.7],[PI/2,0,.8],10);b.done(FLOE,INK1);}
const leadZ=x=>-31+7*Math.sin(x*.021+.5)+3*Math.sin(x*.063);
function floeAt(t,x0,v){const x=x0+v*t;FLOE.visible=true;FLOE.position.set(x,.05+.06*Math.sin(t*1.3),leadZ(x));FLOE.rotation.set(.03*Math.sin(t*1.1),t*.06,.03*Math.cos(t*.9));return FLOE.position;}
// ----- chart board on an easel at the camp: Siberia -> Greenland, the drift line draws itself
const CHC=document.createElement('canvas');CHC.width=640;CHC.height=480;const CHT=new THREE.CanvasTexture(CHC);CHT.colorSpace=THREE.SRGBColorSpace;let chP=-1;
function drawChart(p){if(Math.abs(p-chP)<.004)return;chP=p;const x=CHC.getContext('2d'),w=640,h=480;x.fillStyle='#efe2c2';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=`rgba(140,100,50,${R(.02,.07)})`;x.fillRect(rnd()*w,rnd()*h,R(2,8),R(1,3));}
 const cx=320,cy=250;x.fillStyle='#b8dcef';x.beginPath();x.arc(cx,cy,190,0,7);x.fill();
 x.fillStyle='#d8c48c';x.strokeStyle='#6a5030';x.lineWidth=3;
 const land=(pts)=>{x.beginPath();pts.forEach(([a,r],i)=>{const X=cx+Math.cos(a)*r,Y=cy+Math.sin(a)*r;i?x.lineTo(X,Y):x.moveTo(X,Y);});x.closePath();x.fill();x.stroke();};
 land([[2.2,230],[2.4,168],[2.7,150],[3.0,175],[3.3,160],[3.6,170],[3.9,186],[4.1,230]]);          // Siberia (left)
 land([[-.95,150],[-.7,118],[-.45,130],[-.25,170],[-.1,230],[-1.25,230]]);                            // Greenland (upper right)
 land([[.3,230],[.5,175],[.8,165],[1.1,180],[1.4,170],[1.7,230]]);                                     // North America (lower right)
 x.fillStyle='#3a2a1a';x.font='900 30px Mont';x.textAlign='center';x.fillText('SIBERIA',cx-205,cy+118);x.fillText('GREENLAND',cx+118,cy-200);x.font='900 26px Mont';x.fillText('NORTH POLE',cx,cy+44);
 x.beginPath();x.arc(cx,cy,7,0,7);x.fill();
 const A=[cx-150,cy+62],B=[cx+128,cy-112],C=[cx-20,cy-40];const pt=u=>[(1-u)*(1-u)*A[0]+2*(1-u)*u*C[0]+u*u*B[0],(1-u)*(1-u)*A[1]+2*(1-u)*u*C[1]+u*u*B[1]];
 x.strokeStyle='#d2281e';x.lineWidth=7;x.setLineDash([16,12]);x.beginPath();const n=Math.floor(60*cl(p));for(let i=0;i<=n;i++){const q=pt(i/60);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]);}x.stroke();x.setLineDash([]);
 x.lineWidth=7;x.strokeStyle='#d2281e';x.beginPath();x.moveTo(A[0]-14,A[1]-14);x.lineTo(A[0]+14,A[1]+14);x.moveTo(A[0]+14,A[1]-14);x.lineTo(A[0]-14,A[1]+14);x.stroke();
 if(p>.98){const q=pt(1);x.fillStyle='#d2281e';x.beginPath();x.arc(q[0],q[1],13,0,7);x.fill();}CHT.needsUpdate=true;}
drawChart(0);
const EASEL=G(scene);const EP=new V3(14.6,0,21.6);EP.y=GH(EP.x,EP.z);{const b=new Bld(),wd=GL(0x7a5434,.5,0,{map:TX.wood});
 b.box(.12,2.6,.12,wd,[-.9,1.25,.25],[-.12,0,.1]);b.box(.12,2.6,.12,wd,[.9,1.25,.25],[-.12,0,-.1]);b.box(.12,2.5,.12,wd,[0,1.2,-.45],[.3,0,0]);b.box(2.3,.1,.16,wd,[0,.82,.34]);
 b.box(2.36,1.8,.08,wd,[0,1.75,.24],[-.12,0,0]);b.a(new THREE.PlaneGeometry(2.2,1.65),new THREE.MeshBasicMaterial({map:CHT}),[0,1.76,.29],[-.12,0,0]);b.done(EASEL,INK1,[]);}
EASEL.position.copy(EP);EASEL.rotation.y=.12;
// ----- hull model on a crate: a straight-sided hull vs a round one, ice blocks slide in
const MODEL=G(scene);const MP=new V3(21.0,0,10.0);MP.y=GH(MP.x,MP.z);const MD={};
{const b=new Bld(),wd=LM(0xc9a06a,{map:TX.wood});b.box(2.6,.9,1.3,wd,[0,.45,0]);b.box(2.7,.08,1.4,LM(0x6a4a30,{map:TX.wood}),[0,.92,0]);b.box(2.5,.06,1.2,LM(0xe8f4ff),[0,.98,0]);b.done(MODEL,INK1);
 const ext=(sh,c)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:18});g.translate(0,0,-.25);const m=new THREE.Mesh(g,GL(c,.3,.05));m.add(new THREE.Mesh(g,INK1));m.castShadow=true;return m;};
 const box=new THREE.Shape();box.moveTo(-.34,.5);box.lineTo(-.3,0);box.lineTo(.3,0);box.lineTo(.34,.5);box.lineTo(-.34,.5);
 const bowl=new THREE.Shape();bowl.moveTo(-.38,.5);bowl.absarc(0,.5,.38,PI,2*PI,false);bowl.lineTo(-.38,.5);
 MD.a=ext(box,0x7a7e88);MD.b=ext(bowl,0x2a2420);for(const[m,x]of[[MD.a,-.65],[MD.b,.65]]){m.position.set(x,1.01,0);MODEL.add(m);}
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.8,.05,.52),GL(0xe0a83c,.3,.3));stripe.position.set(0,.47,0);MD.b.add(stripe);
 const ib=new THREE.BoxGeometry(.34,.3,.46);MD.ice=[];for(const[x,s]of[[-.65,-1],[-.65,1],[.65,-1],[.65,1]]){const m=new THREE.Mesh(ib,slabM);m.add(new THREE.Mesh(ib,INK1));MODEL.add(m);MD.ice.push({m,x,s});}
 const tagT=s=>ctex(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.lineWidth=18;x.lineCap='round';x.strokeStyle=s?'#2bb04a':'#d8281e';x.beginPath();if(s){x.moveTo(24,66);x.lineTo(54,96);x.lineTo(104,30);}else{x.moveTo(28,28);x.lineTo(100,100);x.moveTo(100,28);x.lineTo(28,100);}x.stroke();});
 MD.tagA=new THREE.Sprite(new THREE.SpriteMaterial({map:tagT(0),transparent:true,depthWrite:false}));MD.tagB=new THREE.Sprite(new THREE.SpriteMaterial({map:tagT(1),transparent:true,depthWrite:false}));
 MD.tagA.position.set(-.65,2.05,0);MD.tagB.position.set(.65,2.05,0);MODEL.add(MD.tagA,MD.tagB);}
MODEL.position.copy(MP);MODEL.rotation.y=.12;
function modelAt(t,t0){MODEL.visible=true;const k=ss((t-t0)/1.1);for(const q of MD.ice){const gap=lerp(.75,.24,k);q.m.position.set(q.x+q.s*gap,1.18,0);q.m.rotation.set(0,0,0);}
 MD.a.scale.set(1-.35*ss((t-t0-1.0)/.4),1,1);if(t-t0>1.0){for(const q of MD.ice.slice(0,2)){q.m.position.x=q.x+q.s*lerp(.24,.16,ss((t-t0-1)/.4));}}
 const up=ss((t-t0-.9)/.6);MD.b.position.y=1.01+.16*up;for(const q of MD.ice.slice(2)){q.m.position.y=1.18-.06*up;q.m.position.x=q.x+q.s*lerp(.24,.3,up);q.m.rotation.z=-q.s*.25*up;}
 const tg=pop(t,t0+1.45,.3);MD.tagA.scale.setScalar(.42*tg);MD.tagB.scale.setScalar(.42*tg);MD.tagA.visible=MD.tagB.visible=tg>0;}
// ----- mooring rope: rail to an ice anchor at the ice front
const ROPE=add(scene,new THREE.CylinderGeometry(.03,.03,1,5).translate(0,.5,0),LM(0xd8c090)),ROPE2=add(scene,new THREE.CylinderGeometry(.03,.03,1,5).translate(0,.5,0),LM(0xd8c090));const ANCH=G(scene);{const b=new Bld();b.cyl(.06,.04,.7,GL(0x2a2a2e,.4,.6),[0,.2,0]);b.tor(.1,.03,GL(0x2a2a2e,.4,.6),[0,.58,0],[0,0,0]);b.done(ANCH,INK1);}
const AP=new V3(10.6,0,9.6);AP.y=GH(AP.x,AP.z);ANCH.position.copy(AP);
function rope(a,b,R=ROPE){R.visible=true;R.position.copy(a);const d=b.clone().sub(a);R.scale.set(1,d.length(),1);R.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());}
// ----- ship motion
const SX=t=>t<2.88?lerp(-15,0,1-Math.pow(1-cl(t/2.88),2.2)):t<63.63?0:5.5*Math.pow(cl((t-63.63)/11.4),1.15)*11.4/6;
const SY=t=>t<55.05?0:2.3*ss((t-55.05)/2.6);
function ship(t){SH.position.set(SH0.x+SX(t),SH0.y+SY(t),SH0.z);let rz=0,rx=SHR0.x;if(t>=52.6&&t<55.6){const a=t-52.6;rz=.018*Math.sin(a*23)*Math.exp(-((a%1.2))*2.2);}
 if(t>=55.05&&t<58.8){rz+=.03*Math.sin((t-55.05)*3)*Math.exp(-(t-55.05)*.8);}if(t<2.88)rz=.012*Math.sin(t*5);
 SH.rotation.set(rx,SHR0.y,SHR0.z+rz);SH.updateMatrixWorld(true);}
const SW=p=>DECK.localToWorld(new V3(...p));
// ----- camera
let SHK=0;
function CAMF(p,l,fov=44,blur=14){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=blur;PU.whip.value.set(0,0);PU.zoom.value=0;camera.updateProjectionMatrix();}
const V=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const g1=(x,z,h)=>[x,GH(x,z)+h,z];
// ground character at p, facing a world point
const at=(c,x,z,act,t,face,o={})=>{c.g.visible=true;c.g.position.set(x,GH(x,z),z);if(o.face)faceToward(c,o.face);c.face(face,{look:o.look,blink:true});c.set(act,t,o);};
// deck character at local (x,z) facing a world point
const atD=(c,x,z,act,t,face,o={})=>{c.g.visible=true;c.g.position.set(x,.06,z);if(o.face){const q=DECK.worldToLocal(new V3(...o.face));c.g.rotation.y=Math.atan2(q.x-x,q.z-z);}c.face(face,{look:o.look,blink:true});c.set(act,t,o);};
// ----- shots [start, fn(t,d,u)]
const SHOTS=[
// 1: hook - the ship ploughs into the pack ice, low and close beside it
[0,(t,d,u)=>{setMood(DAY);const x=SH.position.x;chips(t,0,new V3(x+17.5,1.2,-3),{n:16,v:3,up:4,life:2.9,sz:-1});const a=ss(u);
  CAMF([lerp(15,14.2,a),GH(15,-14)+2.0,lerp(-14.5,-13.6,a)],[x+lerp(9,6,a),lerp(4.6,5.2,a),0],lerp(48,46,a),9);SHK=.004;}],
// 2: tied it up - Nansen pulls the mooring line tight at the ice anchor, the ice locks around the hull
[2.88,(t,d,u)=>{setMood(DAY);const rail=S.toW([-4.3,1.15,6.5]);at(N,AP.x-.7,AP.z+.6,'hold',t,t<3.7?'determined':'smug',{face:[rail.x,0,rail.z],look:t<3.7?[AP.x,AP.y+.5,AP.z]:[rail.x,rail.y,rail.z],both:1,high:.25,side:'L'});N.g.updateMatrixWorld(true);const hp=N.handPos('L');rope(rail,hp);rope(hp,AP.clone().add(new V3(0,.58,0)),ROPE2);
  puffs(t,3.85,new V3(5.5,.5,5),{n:8,v:2.2,s:1.1,life:1.9,sx:1.4});chips(t,3.85,new V3(4,1,4.8),{n:10,v:2,up:2.5,life:1.2});
  const a=ss(u);CAMF([lerp(8.4,8.0,a),GH(8.4,6.4)+lerp(1.35,1.6,a),lerp(6.6,6.0,a)],[lerp(AP.x-.5,AP.x-.2,a),lerp(1.35,1.1,a),lerp(AP.z+.6,AP.z+.2,a)],lerp(44,48,a),13);}],
// 3: ice that crushes ships like eggshells - a sailing ship squeezed by the pack
[5.76,(t,d,u)=>{setMood(DAY);const k=jeannette(t,5.4);const a=ss(u);CAMF([JP.x+lerp(20,18,a),JP.y+lerp(1.6,2.4,a),JP.z+lerp(21,19,a)],[JP.x,JP.y+lerp(5.5,4,a),JP.z],44,10);SHK=t>6.9&&t<7.4?.025:.004;}],
// 4: he did it on purpose - Nansen grins in front of his ship
[8.73,(t,d,u)=>{setMood(DAY);at(N,6.2,7.6,'idle',t,t<9.2?'determined':'smug',{face:[9.6,0,11.4],look:[9.6,1.7,11.4]});const p=pop(t,9.25,.3);
  CAMF([lerp(9.3,8.6,p),GH(9,11)+1.65,lerp(11.0,10.3,p)],[6.2,GH(6.2,7.6)+1.55,7.6],lerp(42,36,p),18);}],
// 5: it started with a clue - a wrecked crate on a floe, stamped with a ship's name
[10.53,(t,d,u)=>{setMood(DAY);const p=floeAt(t-10.53,-6,.6);const a=ss(u);CAMF([p.x+lerp(4.2,3.3,a),.9+lerp(.6,.9,a),p.z+lerp(4.6,3.6,a)],[p.x-.2,.75,p.z+.1],44,16);}],
// 6: the Jeannette crushed in the ice off Siberia - crane up as she goes down
[12.31,(t,d,u)=>{setMood(DAY);const k=jeannette(t,12.7);const a=ss(u);CAMF([JP.x-lerp(15,19,a),JP.y+lerp(3,11,a),JP.z+lerp(19,22,a)],[JP.x,JP.y+lerp(4.5,2,a),JP.z],44,9);SHK=t>14.1&&t<14.6?.02:0;}],
// 7: three years later, pieces of it turned up in Greenland - the chart, the line draws across the top of the world
[16.47,(t,d,u)=>{setMood(DAY);EASEL.visible=true;drawChart(ss((t-17.3)/2.4));at(N,13.35,22.3,t<17.2?'idle':'point',t,t<18.8?'think':'happy',{face:[14.6,0,29],side:'L',target:[EP.x,EP.y+1.8,EP.z+.3],look:[EP.x,EP.y+1.8,EP.z]});
  const a=ss(u);CAMF([lerp(14.2,14.3,a),GH(14.3,29)+lerp(1.8,1.7,a),lerp(30.0,29.3,a)],[lerp(14.2,14.3,a),GH(14.3,22)+1.45,lerp(22,21.7,a)],lerp(46,44,a),15);}],
// 8: the ice was drifting, right across the top of the world - floes and the wreck crate slide down the lead
[21.11,(t,d,u)=>{setMood(DAY);const p=floeAt(t-21.11+5,-14,1.2);const a=ss(u);CAMF([p.x+lerp(-7,3,a),lerp(3,9,a),p.z+lerp(9,13,a)],[p.x+lerp(.5,3,a),.3,p.z-lerp(0,4,a)],46,10);}],
// 9: Nansen had a wild plan: get stuck on purpose, let the ice carry you (walks in, then points back at the ship)
[24.8,(t,d,u)=>{setMood(DAY);const W0=24.8,P0=[[21.4,1.6],[19.8,6.4]];if(t<27.4){N.g.visible=true;walkTo(N,t-W0,P0,1.35,GH);N.face(t<26.6?'happy':'smug',{blink:true});}
  else at(N,19.8,6.4,t<29.4?'point':'idle',t,t<29.4?'smug':'happy',{face:t<29.4?[0,0,0]:[24,0,9],side:'R',target:[0,7,0],look:t<29.4?[0,6,0]:[24,1.7,9]});
  const a=ss(u),ang=lerp(1.25,.55,a),Rr=lerp(5,6.2,a),cx=19,cz=5.2;CAMF([cx+Math.sin(ang)*Rr,GH(cx,cz)+lerp(1.5,1.9,a),cz+Math.cos(ang)*Rr],[lerp(N.g.position.x,17.8,a),lerp(1.5,2.6,a),lerp(N.g.position.z,5.0,a)],44,lerp(14,10,a));}],
// 10: a famous explorer called it an illogical scheme of self-destruction
[31.36,(t,d,u)=>{setMood(DAY);at(GR,3.6,8.2,'talk',t,'angry',{face:[5.2,0,12.4],intensity:1});
  const p=pop(t,33.85,.3);CAMF([lerp(5.6,5.2,ss(u))-.25*p,GH(5.3,12)+1.5,lerp(12.6,12.0,ss(u))-.6*p],[3.6,GH(3.6,8.2)+1.3,8.2],lerp(40,36,p),16);SHK=t>33.85&&t<34.1?.01:0;}],
// 11: so he built a ship with no corners: round like a bowl, nothing for the ice to grab (the hull model)
[35.95,(t,d,u)=>{setMood(DAY);modelAt(t,39.7);at(N,22.55,9.35,t<38.4?'point':'idle',t,t<39.9?'happy':'smug',{face:[21.3,0,15],side:'R',target:[MP.x+.3,MP.y+1.3,MP.z],look:[MP.x+.3,MP.y+1.2,MP.z]});
  const a=ss(u);const tg=new V3(MP.x,MP.y+1.15,MP.z);CAMF([lerp(22.4,21.2,a),GH(21.5,15)+lerp(3.4,3.2,a),lerp(17.0,14.9,a)],[lerp(22.2,tg.x,a),lerp(1.5,tg.y+.15,a),lerp(9.8,tg.z,a)],lerp(44,42,a),16);}],
// 12: in 1893 the Fram froze in - crane up beside her bow
[41.88,(t,d,u)=>{setMood(DAY);const a=ss(u);CAMF([lerp(25,28,a),GH(25,-4)+lerp(.8,10,a),lerp(-3.5,-7,a)],[lerp(10,2,a),lerp(3,5,a),0],lerp(42,46,a),10);
  puffs(t,42.2,new V3(13,.4,-4.6),{n:5,v:1,s:1,life:2.5,op:.4});}],
// 13: then the pressure came: slabs grinding at the hull (low on the lead side)
[44.96,(t,d,u)=>{setMood(DAY);const a=ss(u);CAMF([lerp(15.5,14.5,a),GH(15,-11)+lerp(.75,1.0,a),lerp(-11.5,-10.5,a)],[lerp(4,2,a),lerp(1.6,2.2,a),-4.8],lerp(44,40,a),12);SHK=.008;
  for(const tt of[45.4,46.7,47.9])chips(t,tt,new V3(R(-4,8),1.4,-4.9),{n:8,v:2.5,up:3,life:1});}],
// 14: one chance - Nansen and Otto on deck, holding their breath
[48.99,(t,d,u)=>{setMood(DAY);const cam=SW([lerp(1.9,1.7,ss(u)),1.85,lerp(-1.3,-1.6,ss(u))]);atD(Nd,.5,-4.8,'idle',t,t<50.1?'scared':'shocked',{face:cam.toArray(),look:t<50.1?SW([-4,.2,-5]).toArray():cam.toArray()});atD(Od,-.6,-5.3,'idle',t,'scared',{face:cam.toArray(),look:SW([-5,-.5,-6]).toArray()});
  const p=pop(t,51.4,.3);const tg=SW([.12,1.45,-5]);const c2=cam.clone().lerp(tg,.09*p);CAMF(c2.toArray(),tg.toArray(),lerp(44,40,p),16);SHK=t>51.4&&t<51.7?.008:.002;}],
// 15: creak... groan... - close on the hull as the ice bites
[52.6,(t,d,u)=>{setMood(DAY);const a=ss(u);CAMF([lerp(7.5,6.5,a),lerp(7.2,6.6,a),lerp(-8.6,-8.0,a)],[lerp(-1,-2.5,a),1.1,-4.9],lerp(46,42,a),12);
  SHK=(t>52.6&&t<53.1?.03*(1-(t-52.6)/.5):0)+(t>53.8&&t<54.4?.035*(1-(t-53.8)/.6):0)+.003;chips(t,52.65,new V3(-1,1.6,-4.8),{n:12,v:3,up:4});chips(t,53.85,new V3(2,1.5,-4.9),{n:12,v:3,up:4});}],
// 16: and then the whole ship rose up, right out of the squeeze (wide, low, pulling back)
[55.05,(t,d,u)=>{setMood(DAY);const a=ss(u);CAMF([lerp(5,6,a),lerp(4.2,4.0,a),lerp(-25,-26,a)],[0,lerp(3.4,4.4,a),0],46,8);
  chips(t,55.2,new V3(0,1.6,-5),{n:16,v:4,up:4.5,life:1.4});puffs(t,55.3,new V3(-2,.6,-5.6),{n:8,v:2.4,s:1.6,sx:2.4});puffs(t,55.5,new V3(6,.6,-5.4),{n:6,v:2,s:1.4,sx:2});}],
// 17: for three years it drifted, further north than any ship had ever been (aurora night, high slow orbit)
[58.84,(t,d,u)=>{setMood(NIGHT);const a=ss(u),ang=lerp(-.9,-.15,a);CAMF([Math.sin(ang)*48,lerp(14,24,a),Math.cos(ang)*48+6],[0,lerp(6,9,a),0],46,6);}],
// 18: in 1896 the Fram broke free - golden sun, bow ploughing out through the ice
[63.63,(t,d,u)=>{setMood(GOLD);const x=SH.position.x;chips(t,63.7,new V3(x+17.3,1.6,0),{n:20,v:4,up:4.5,life:1.6,sx:.6});chips(t,64.9,new V3(x+17.6,1.6,0),{n:16,v:4,up:4,life:1.4,sx:.6});
  const a=ss(u);CAMF([x+lerp(30,27,a),GH(x+30,-10)+lerp(1.4,1.8,a),lerp(-11,-9,a)],[x+lerp(14,10,a),lerp(3.5,4.5,a),0],lerp(44,42,a),10);}],
// 19: every man came home alive - the crew cheer on deck
[66.77,(t,d,u)=>{setMood(GOLD);const cam=SW([lerp(-.15,-.05,ss(u)),2.5,lerp(-1.75,-2.0,ss(u))]);const cf=cam.toArray();atD(Nd,.45,-4.9,'cheer',t,'laugh',{face:cf,look:cf,intensity:1});atD(Od,-.45,-5.2,'cheer',t+.3,'happy',{face:cf,look:cf});atD(Ld,-.1,-6.9,'wave',t,'happy',{face:cf,look:cf,side:'R'});
  CAMF(cf,SW([0,1.3,-5.6]).toArray(),50,14);}],
// 20: the ship built to get trapped was the one the ice couldn't hold - the opening framing, now golden, pulling back
[68.88,(t,d,u)=>{setMood(GOLD);const x=SH.position.x;const a=ss(u);CAMF([x+lerp(18.5,26,a),GH(x+19,-13)+lerp(.7,2.4,a),lerp(-12.5,-19,a)],[x+lerp(3,1,a),lerp(5.5,7,a),0],lerp(42,50,a),9);
  chips(t,69,new V3(x+17.5,1.4,-2.8),{n:10,v:2.5,up:3,life:2.2,sz:-1});}],
// 21: would you have joined his crew? - Nansen waves the viewer aboard
[72.95,(t,d,u)=>{setMood(GOLD);const cam=SW([1.4,1.62,lerp(-2.0,-2.3,ss(u))]);const cf=cam.toArray();atD(Nd,.85,-4.7,t<73.6?'idle':'wave',t,'happy',{face:cf,look:cf,side:'R'});
  CAMF(cf,SW([.85,1.55,-4.7]).toArray(),40,16);}],
];
const FIN=75.2,CUTS=SHOTS.map(s=>s[0]).slice(1);
// ----- captions (house style: 2-3 word phrases, key words yellow)
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/purpose|eggshells|clue|Jeannette|Greenland|drifting|stuck|self-destruction|corners|bowl|pressure|chance|over|Creak|Groan|rose|three|free|alive|trapped|crew/i;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:80px;-webkit-text-stroke:12px #15100c;';ui.appendChild(capEl);
const CAPHI=[[8.73,10.53],[31.36,35.95],[48.99,52.6],[66.77,68.88],[72.95,99]];
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(t>=74.1)c=PHR[PHR.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;
 capEl.style.top=CAPHI.some(([a,b])=>t>=a&&t<b)?'80%':'70%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('1893',50,20,84,42.1,44.9,0);label('3 YEARS',50,20,76,59.4,63.5,1);label('1896',50,20,84,63.9,66.7,0);
const HIDE=[JE,FLOE,EASEL,MODEL,ROPE,ROPE2,DECK];
function update(t){
  for(const g of HIDE)g.visible=false;DECK.visible=true;for(const c of ALLC)c.g.visible=false;for(const a of[CHIP,PUFF])a.forEach(s=>s.visible=false);for(const s of JSL)s.m.visible=false;for(const p of PLK)p.m.visible=false;cI=pI=0;SHK=0;
  ship(t);const sp=t<44.96?0:t<55.05?ss((t-44.96)/3):1,sl=t<55.05?0:ss((t-55.05)/2.2);slabs(t,sp,sl);S.gangway.visible=!(t>=55.05);
  let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0])i++;const a=SHOTS[i][0],b=i+1<SHOTS.length?SHOTS[i+1][0]:FIN;
  SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK*4;camera.position.y+=Math.cos(t*83)*SHK*4;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();
  setTick(t,camera.position.y-GH(camera.position.x,camera.position.z)>12);
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*cl((o.b-t)/.12);o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
  const fd=document.getElementById('fade');if(fd)fd.style.opacity=0;
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[6.9,'creak'],[7.0,'thud'],[9.3,'pop'],[14.1,'creak'],[14.2,'thud'],[19.7,'ding'],[33.85,'thud'],[39.9,'creak'],[40.6,'ding'],[45.4,'creak'],[46.7,'clank'],[51.4,'thud'],[52.62,'creak'],[53.82,'thud'],[55.2,'sparkle'],[63.75,'clank'],[66.9,'ding']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
