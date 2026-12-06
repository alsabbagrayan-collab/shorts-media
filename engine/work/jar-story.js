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
  for(let i=0;i<8;i++){const phi=i*PI/4,p=new THREE.Vector3();g.D[i].an.getWorldPosition(p);g.A0.push(p.clone());const ra=Math.hypot(p.x,p.z),t=mkToad(g,phi,ra-.13);g.Tt.push(t);g.A1.push(new THREE.Vector3(Math.sin(phi)*(ra+.05),.31,Math.cos(phi)*(ra+.05)));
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
