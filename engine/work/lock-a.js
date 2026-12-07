// =================== THE LOCK NOBODY COULD OPEN (James Sargent's time lock, 1873) ===================
// palette: bank green, polished brass, burgundy
const BGRN=0x1f5a45,BRS=0xe0a83a,BURG=0x8f2630,INK=0x1c1c1c;
const STEEL=()=>M(0xc3ccd6,{metalness:.78,roughness:.24}),STEEL2=()=>M(0x8f99a4,{metalness:.7,roughness:.32}),BRASS=()=>M(0xe8ae3c,{metalness:.72,roughness:.22,emissive:0x2a1800}),DARK=()=>M(0x2a2e34,{metalness:.5,roughness:.4});
const clockT=ctex(256,256,(x,w,h)=>{x.fillStyle='#fbf6e8';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.strokeStyle='#1c1c1c';x.lineWidth=8;x.stroke();
  for(let i=0;i<60;i++){const a=i*PI/30,r0=i%5?110:100;x.lineWidth=i%5?2:6;x.beginPath();x.moveTo(128+Math.sin(a)*r0,128-Math.cos(a)*r0);x.lineTo(128+Math.sin(a)*118,128-Math.cos(a)*118);x.stroke();}
  x.fillStyle='#1c1c1c';x.font='bold 30px serif';x.textAlign='center';x.textBaseline='middle';for(let i=1;i<=12;i++){const a=i*PI/6;x.fillText(i,128+Math.sin(a)*80,128-Math.cos(a)*80);}});
const dialT=ctex(256,256,(x,w,h)=>{x.fillStyle='#22262b';x.fillRect(0,0,w,h);const g=x.createRadialGradient(110,100,10,128,128,128);g.addColorStop(0,'#5a636e');g.addColorStop(1,'#1c1f24');x.fillStyle=g;x.beginPath();x.arc(128,128,126,0,7);x.fill();
  x.strokeStyle='#f2e6c8';for(let i=0;i<100;i++){const a=i*PI/50,r0=i%10?104:94;x.lineWidth=i%10?2:4;x.beginPath();x.moveTo(128+Math.sin(a)*r0,128-Math.cos(a)*r0);x.lineTo(128+Math.sin(a)*118,128-Math.cos(a)*118);x.stroke();}
  x.fillStyle='#f2e6c8';x.font='bold 22px sans-serif';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<10;i++){const a=i*PI/5;x.fillText(i*10,128+Math.sin(a)*76,128-Math.cos(a)*76);}});
const cashT=ctex(128,64,(x,w,h)=>{x.fillStyle='#cfe3c2';x.fillRect(0,0,w,h);x.strokeStyle='#3f7a4a';x.lineWidth=5;x.strokeRect(5,5,w-10,h-10);x.fillStyle='#3f7a4a';x.beginPath();x.arc(64,32,14,0,7);x.fill();x.fillStyle='#cfe3c2';x.font='bold 18px serif';x.textAlign='center';x.textBaseline='middle';x.fillText('$',64,33);});
const strapT=ctex(64,64,(x,w,h)=>{x.fillStyle='#cfe3c2';x.fillRect(0,0,w,h);x.fillStyle='#c9a33a';x.fillRect(24,0,16,h);});
// ---------- clock with hands (face looks +z)
function mkClock(P,r,p){const g=G(P,p);const f=add(g,new THREE.CircleGeometry(r,40),new THREE.MeshBasicMaterial({map:clockT}),[0,0,0]);f.castShadow=false;
  const rim=add(g,new THREE.TorusGeometry(r,r*.09,10,40),BRASS(),[0,0,0]);const K=BM(0x141414);
  g.hh=G(g,[0,0,.012]);box(g.hh,r*.09,r*.55,.01,K,[0,r*.25,0],0);g.mh=G(g,[0,0,.02]);box(g.mh,r*.06,r*.82,.01,K,[0,r*.38,0],0);sph(g,r*.07,BRASS(),[0,0,.025],0);
  g.set=(hrs)=>{g.hh.rotation.z=-hrs/12*2*PI;g.mh.rotation.z=-(hrs%1)*2*PI;};g.set(9);return g;}
// ---------- the vault door: frame + hinged round door, bolts on the rim, dial, wheel; time-lock box on the back
function mkVault(){const V=G(scene);V.visible=false;const CY=1.4,R=1.3;
  V.slab=box(V,3.6,3.6,.3,STEEL2(),[0,CY,-.15]);V.fr=add(V,new THREE.TorusGeometry(R+.1,.12,14,56),BRASS(),[0,CY,.02]);
  V.hole=add(V,new THREE.CircleGeometry(R+.02,48),BM(0x15181c),[0,CY,.005],0);V.hole.castShadow=false;
  for(const s of[-1,1]){const rv=box(V,.25,3.6,.06,DARK(),[s*1.68,CY,.03],0);}
  const H=G(V,[-R,CY,.2]);V.H=H;   // hinge at the left edge
  const D=G(H,[R,0,0]);V.D=D;const dsk=cyl(D,R,.36,STEEL(),[0,0,0]);dsk.rotation.x=PI/2;
  for(const[r,c]of[[R*.92,BRASS()],[R*.62,STEEL2()],[R*.3,BRASS()]]){const t=add(D,new THREE.TorusGeometry(r,.035,10,56),c,[0,0,.185]);}
  const fc=add(D,new THREE.CircleGeometry(R*.9,48),M(0xb9c3ce,{metalness:.8,roughness:.2}),[0,0,.181]);fc.castShadow=false;
  // brass plate with maker lettering
  const pl=box(D,.9,.2,.03,BRASS(),[0,-.92,.2],0);
  // dial
  V.dial=G(D,[0,.6,.2]);const dl=cyl(V.dial,.27,.08,DARK(),[0,0,.04]);dl.rotation.x=PI/2;const dfc=add(V.dial,new THREE.CircleGeometry(.25,40),new THREE.MeshBasicMaterial({map:dialT}),[0,0,.081],0);dfc.castShadow=false;
  const kn=cyl(V.dial,.08,.12,BRASS(),[0,0,.13]);kn.rotation.x=PI/2;const ix=add(D,new THREE.ConeGeometry(.04,.08,3),BM(0xd62828),[0,.9,.22]);ix.rotation.z=PI;
  // keyhole
  const kh=G(D,[0,.27,.2]);V.kh=kh;cyl(kh,.07,.03,BRASS(),[0,0,0],0).rotation.x=PI/2;box(kh,.03,.09,.04,BM(0x111111),[0,-.02,.01],0);sph(kh,.025,BM(0x111111),[0,.025,.01],0);
  // spoked wheel
  V.wh=G(D,[0,-.3,.2]);{const hb=cyl(V.wh,.13,.12,BRASS(),[0,0,.06]);hb.rotation.x=PI/2;for(let i=0;i<3;i++){const sp=G(V.wh);sp.rotation.z=i*2*PI/3;cyl(sp,.045,.34,BRASS(),[0,.22,.1]);const k=sph(sp,.075,BRASS(),[0,.4,.1]);}}
  // bolts: 8 brass rods sliding out of the rim
  V.bolts=[];for(let i=0;i<8;i++){const a=i*PI/4+PI/8,b=G(D);b.rotation.z=a;const rod=cyl(b,.085,.5,BRASS(),[0,0,-.24]);b.rod=rod;V.bolts.push(b);}
  V.bolt=e=>V.bolts.forEach(b=>b.rod.position.y=R-.42+.22*e);V.bolt(1);
  // back side: bolt-work plate, linkage, time-lock box with two clocks, red blocking bar
  const BK=G(D,[0,0,-.19]);BK.rotation.y=PI;V.BK=BK;box(BK,1.2,1.2,.05,STEEL2(),[0,-.15,0],0);
  V.link=[];for(let i=0;i<8;i++){const a=i*PI/4+PI/8,l=G(BK);l.rotation.z=-a;const bar=box(l,.06,.8,.04,STEEL(),[0,.55,.04],0);V.link.push(l);}
  V.tl=G(BK,[0,.62,.12]);box(V.tl,1.15,.62,.26,BRASS(),[0,0,0]);const gl=add(V.tl,new THREE.PlaneGeometry(1.05,.52),new THREE.MeshStandardMaterial({color:0xddeeff,transparent:true,opacity:.18,metalness:.3,roughness:.05}),[0,0,.135],0);gl.castShadow=false;
  V.c1=mkClock(V.tl,.2,[-.28,.02,.135]);V.c2=mkClock(V.tl,.2,[.28,.02,.135]);
  V.dog=G(BK,[0,.22,.12]);box(V.dog,.16,.42,.08,TBM(0xd62828),[0,0,0]);
  V.open=f=>{H.rotation.y=-1.75*f;};
  V.position.set(0,0,-3.72);return V;}
const VLT=mkVault();
// ---------- small props
const LANT=G(scene);{cyl(LANT,.07,.04,DARK(),[0,0,0],0);cyl(LANT,.06,.16,M(0xffe8a0,{emissive:0xffb040,emissiveIntensity:1.2,transparent:true,opacity:.85}),[0,.1,0],0);cyl(LANT,.07,.04,DARK(),[0,.2,0],0);glow(LANT,0xffc060,1.4,[0,.1,0],false);LANT.baseW=.15;}
const KEY=G(scene);KEY.scale.setScalar(2.2);{const kt=add(KEY,new THREE.TorusGeometry(.06,.018,8,20),BRASS(),[0,.1,0]);cyl(KEY,.016,.24,BRASS(),[0,-.04,0],0);box(KEY,.06,.04,.02,BRASS(),[.03,-.15,0],0);KEY.baseW=.1;}
const PWATCH=G(scene);{mkClock(PWATCH,.16,[0,0,.03]);cyl(PWATCH,.18,.05,BRASS(),[0,0,0],0).rotation.x=PI/2;sph(PWATCH,.04,BRASS(),[0,.2,0],0);PWATCH.baseW=.36;}
const TLBOX=G(scene);{box(TLBOX,.7,.4,.18,BRASS(),[0,0,0]);TLBOX.c1=mkClock(TLBOX,.12,[-.17,.01,.092]);TLBOX.c2=mkClock(TLBOX,.12,[.17,.01,.092]);TLBOX.baseW=.7;}
const DYN=G(scene);{for(let i=0;i<3;i++){cyl(DYN,.045,.42,TBM(0xd62828),[(i-1)*.095,0,0]);}box(DYN,.3,.05,.1,TBM(0x2a2a2a),[0,.1,0],0);box(DYN,.3,.05,.1,TBM(0x2a2a2a),[0,-.1,0],0);
  const fu=add(DYN,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,.21,0),new THREE.Vector3(.05,.32,0),new THREE.Vector3(.12,.36,0)]),12,.008,5),BM(0x3a2a1a),[0,0,0]);DYN.sp=glow(DYN,0xffd060,.45,[.12,.36,0]);DYN.baseW=.3;}
const STETH=G(scene);{const c=cyl(STETH,.07,.03,STEEL(),[0,0,0],0);c.rotation.x=PI/2;add(STETH,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(-.1,.15,0),new THREE.Vector3(-.05,.35,0)]),12,.012,5),TBM(0x222),[0,0,0]);STETH.baseW=.15;}
const NEWS=G(scene);{const t=ctex(512,384,(x,w,h)=>{x.fillStyle='#f3ead6';x.fillRect(0,0,w,h);x.fillStyle='#1c1c1c';x.font='bold 36px serif';x.textAlign='center';x.fillText('THE EVENING NEWS',256,46);x.fillRect(20,62,w-40,4);
  x.font='bold 64px serif';x.fillText('BANK ROBBED!',256,140);x.fillStyle='#b5332b';x.font='bold 56px serif';x.fillText('$1,600,000',256,210);x.fillStyle='#888';for(let i=0;i<6;i++){x.fillRect(30,240+i*22,w/2-50,10);x.fillRect(w/2+20,240+i*22,w/2-50,10);}});
  const p=add(NEWS,new THREE.PlaneGeometry(.95,.71),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}),[0,0,0],0);p.castShadow=false;NEWS.baseW=.95;}
const ROPE=G(scene);{const r=add(ROPE,new THREE.TorusGeometry(1,.06,8,48),TBM(0xe0b25a),[0,0,0]);r.rotation.x=PI/2;r.scale.set(1.35,.55,1);const r2=add(ROPE,new THREE.TorusGeometry(1,.06,8,48),TBM(0xe0b25a),[0,-.2,0]);r2.rotation.x=PI/2;r2.scale.set(1.38,.58,1);}
// cash stacks inside the vault (shown before the robbery)
const CASH=G(scene);{const cm=[new THREE.MeshBasicMaterial({map:strapT}),new THREE.MeshBasicMaterial({map:strapT}),new THREE.MeshBasicMaterial({map:cashT}),new THREE.MeshBasicMaterial({map:cashT}),new THREE.MeshBasicMaterial({map:strapT}),new THREE.MeshBasicMaterial({map:strapT})];
  for(const sx of[-1,1]){const sh=G(CASH,[sx*3.1,0,-3.3]);for(let i=0;i<3;i++){box(sh,1.6,.06,.6,TBM(0x6b4226),[0,.65+i*.7,0]);for(let j=0;j<5;j++)for(let k2=0;k2<2;k2++)box(sh,.28,.12,.18,cm,[-.6+j*.3,.74+i*.7+k2*.12,0],0);}for(const x of[-.78,.78])box(sh,.06,2.2,.6,TBM(0x4a2f1a),[x,1.1,0]);}}
const EMPTY=G(scene);{for(const sx of[-1,1]){const sh=G(EMPTY,[sx*3.1,0,-3.3]);for(let i=0;i<3;i++)box(sh,1.6,.06,.6,TBM(0x6b4226),[0,.65+i*.7,0]);for(const x of[-.78,.78])box(sh,.06,2.2,.6,TBM(0x4a2f1a),[x,1.1,0]);}
  for(let i=0;i<14;i++){const b=add(EMPTY,new THREE.PlaneGeometry(.28,.13),new THREE.MeshBasicMaterial({map:cashT,side:THREE.DoubleSide}),[(rnd()-.5)*5,.012,-1.5-rnd()*2],0);b.rotation.set(-PI/2,0,rnd()*6);b.castShadow=false;}}
// flying bills for the "gone" moment
const BILLS=G(scene);for(let i=0;i<26;i++){const b=add(BILLS,new THREE.PlaneGeometry(.28,.13),new THREE.MeshBasicMaterial({map:cashT,side:THREE.DoubleSide}),[0,0,0],0);b.castShadow=false;b.u=[rnd(),rnd(),rnd(),rnd()];}
// pile of time locks ("sold by the thousands")
const TL_N=1400,tlFace=new THREE.MeshBasicMaterial({map:ctex(256,128,(x,w,h)=>{x.fillStyle='#e8ae3c';x.fillRect(0,0,w,h);x.strokeStyle='#7a5418';x.lineWidth=8;x.strokeRect(4,4,w-8,h-8);for(const cx of[70,186]){x.fillStyle='#fbf6e8';x.beginPath();x.arc(cx,64,44,0,7);x.fill();x.strokeStyle='#1c1c1c';x.lineWidth=4;x.stroke();x.beginPath();x.moveTo(cx,64);x.lineTo(cx,30);x.moveTo(cx,64);x.lineTo(cx-26,64);x.stroke();}})}),tlSide=new THREE.MeshToonMaterial({color:0xd9982e,gradientMap:TGR});
const tlm=new THREE.InstancedMesh(new THREE.BoxGeometry(.44,.25,.2),[tlSide,tlSide,tlSide,tlSide,tlFace,tlSide],TL_N);scene.add(tlm);tlm.frustumCulled=false;tlm.castShadow=true;
const TLP=[];for(let i=0;i<TL_N;i++){const r=Math.sqrt(rnd()),a2=rnd()*PI*2,hh=3.2*(1-r)*(.82+.18*rnd());TLP.push([Math.cos(a2)*r*4.2,hh,Math.sin(a2)*r*3.2,(rnd()-.5)*1.2,rnd()]);}TLP.sort((p,q)=>p[1]-q[1]);
function tlPile(f,x0,z0){tlm.visible=f>0;const n=Math.floor(TL_N*cl(f));for(let i=0;i<TL_N;i++){const p=TLP[i];if(i<n){const drop=cl((f*TL_N-i)/90);DM.position.set(x0+p[0],p[1]+(1-drop)*3,z0+p[2]);DM.rotation.set((p[4]-.5)*.6,p[3],(p[4]-.5)*.5);DM.scale.setScalar(1);}else DM.position.set(0,-60,0);DM.updateMatrix();tlm.setMatrixAt(i,DM.matrix);}tlm.instanceMatrix.needsUpdate=true;}
// ---------- people
const head=(m)=>m.B.head;
const boss=man({shirt:0x1c1c1c,pants:0x1c1c1c,long:1,tie:BURG,must:1,hair:0x8a8a8a,shoes:0x111111}),
  cash=man({shirt:0xf4efe4,pants:0x4a5260,long:1,tie:BGRN,glasses:1,hair:0x6a3a1a,shoes:0x3a2414}),
  sarg=man({shirt:0x9a5a2e,pants:0x4a3a2a,long:1,tie:BGRN,must:1,glasses:1,hair:0x6b4a2a,shoes:0x5a3a1e}),
  wife=man({shirt:0x9c6bb5,pants:0x6a4a8a,long:1,hat:'bun',hatC:0x6a3a1a,hair:0x6a3a1a}),
  kid=man({shirt:0x2f7fd8,pants:0xc8a878,hair:0x6a3a1a}),
  boss2=man({shirt:0x2f3a4f,pants:0x2f3a4f,long:1,tie:0xc9a33a,hair:0x3a2414});
const robs=[];for(let i=0;i<5;i++)robs.push(man({shirt:[0x2a2a2e,0x3a3226,0x2e3440,0x332a2a,0x2a3330][i],pants:0x24242a,long:1,hair:0x1c1c1c,shoes:0x1a1a1a}));
{const K=TBM(0x141414);
  // top hats (boss, boss2)
  for(const m of[boss,boss2]){const h=head(m);cyl(h,.2,.34,K,[0,.4,-.01]);cyl(h,.32,.03,K,[0,.24,-.01]);cyl(h,.205,.06,TBM(m===boss?BURG:0xc9a33a),[0,.27,-.01],0);}
  // bowler hat (hero) + green visor (cashier)
  {const h=head(sarg);const c=sph(h,.25,TBM(0x5a3a22),[0,.2,-.02]);c.scale.y=.75;cyl(h,.36,.03,TBM(0x5a3a22),[0,.17,-.02]);cyl(h,.252,.05,TBM(BGRN),[0,.2,-.02],0);}
  {const h=head(cash);const v=add(h,new THREE.CylinderGeometry(.3,.33,.03,24,1,false,-PI*.45,PI*.9),M(0x2a9d6c,{transparent:true,opacity:.85}),[0,.2,.08]);v.rotation.x=.25;cyl(h,.27,.04,TBM(0x1f6f4c),[0,.24,0],0);}
  // robbers: knit cap + dark mask band with eye holes
  for(const m of robs){const h=head(m);const c=add(h,new THREE.SphereGeometry(.315,28,14,0,2*PI,0,PI*.4),TBM(0x1f1f24),[0,.0,-.01],new THREE.SphereGeometry(.335,28,14,0,2*PI,0,PI*.4));sph(h,.07,TBM(0x1f1f24),[0,.33,0],0);
    const F=h.children.find(x=>x.isGroup&&x.scale.x>1.1);const sh=new THREE.Shape();sh.moveTo(-.22,-.02);sh.lineTo(.22,-.02);sh.lineTo(.22,.1);sh.lineTo(-.22,.1);sh.lineTo(-.22,-.02);
    const bd=add(F,new THREE.ShapeGeometry(sh),BM(0x15151a),[0,0,.2512],0);bd.castShadow=false;for(const s2 of[-1,1]){const eh=add(F,new THREE.CircleGeometry(.05,16),BM(0xffffff),[s2*.09,.035,.2516],0);eh.castShadow=false;}}
  kid.g.scale.setScalar(.72);}
const lpeople=[boss,cash,sarg,wife,kid,boss2,...robs];
