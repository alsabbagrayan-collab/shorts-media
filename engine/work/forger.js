// =================== THE FREE PAINTINGS (forger story) ===================
// palette: museum gold, deep red, cream
const FGOLD=0xd4a017,FRED=0xa61e2d,CREAM=0xf3e9d2;
// ---- paintings (made up here, no real artwork copied)
function paintTex(kind,seedN=1){seed=seedN*977;return ctex(384,480,(x,w,h)=>{
  if(kind==='lady'){const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3d4b3a');g.addColorStop(1,'#1e2619');x.fillStyle=g;x.fillRect(0,0,w,h);
    x.fillStyle='#6b2230';x.beginPath();x.ellipse(w/2,h*.92,w*.42,h*.32,0,0,7);x.fill();x.fillStyle='#e7c4a3';x.beginPath();x.ellipse(w/2,h*.4,w*.17,h*.16,0,0,7);x.fill();
    x.fillStyle='#3a2416';x.beginPath();x.ellipse(w/2,h*.31,w*.21,h*.13,0,Math.PI,0);x.fill();x.fillRect(w*.29,h*.31,w*.07,h*.22);x.fillRect(w*.64,h*.31,w*.07,h*.22);
    x.fillStyle='#2a1a12';x.fillRect(w*.43,h*.39,12,6);x.fillRect(w*.54,h*.39,12,6);x.fillStyle='#a5474f';x.fillRect(w*.47,h*.47,22,5);x.fillStyle='#f4e7c8';x.beginPath();x.arc(w/2,h*.62,8,0,7);x.fill();}
  else if(kind==='land'){const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f2c27a');g.addColorStop(.5,'#e98a5a');g.addColorStop(.52,'#5c7d4a');g.addColorStop(1,'#2f4a2a');x.fillStyle=g;x.fillRect(0,0,w,h);
    x.fillStyle='#fff1c0';x.beginPath();x.arc(w*.7,h*.32,34,0,7);x.fill();x.fillStyle='#41603a';for(let i=0;i<5;i++){x.beginPath();x.moveTo(i*90-20,h*.55);x.lineTo(i*90+40,h*.38);x.lineTo(i*90+100,h*.55);x.fill();}x.fillStyle='#4b85b5';x.fillRect(0,h*.78,w,h*.05);}
  else if(kind==='vase'){x.fillStyle='#e9d9b0';x.fillRect(0,0,w,h);x.fillStyle='#8b5a2b';x.fillRect(0,h*.78,w,h*.22);x.fillStyle='#3e6fa8';x.beginPath();x.ellipse(w/2,h*.64,60,80,0,0,7);x.fill();
    for(let i=0;i<9;i++){x.fillStyle=['#e8b21f','#d8572a','#f2d04a'][i%3];x.beginPath();x.arc(w/2+Math.cos(i*.7)*80,h*.32+Math.sin(i*1.3)*55,26,0,7);x.fill();}}
  else{x.fillStyle='#f4efe4';x.fillRect(0,0,w,h);for(let i=0;i<9;i++){x.fillStyle=['#d62828','#1e63c9','#f2b61c','#111'][i%4];x.fillRect(rnd()*w*.8,rnd()*h*.8,40+rnd()*120,30+rnd()*120);}x.strokeStyle='#111';x.lineWidth=8;for(let i=0;i<4;i++){x.beginPath();x.moveTo(rnd()*w,0);x.lineTo(rnd()*w,h);x.stroke();}}
  speck(x,w,h,500,['rgba(0,0,0,.06)','rgba(255,255,255,.06)'],1,3,.4,.8);});}
const PT={lady:paintTex('lady',1),land:paintTex('land',2),vase:paintTex('vase',3),abs:paintTex('abs',4)};
const frameM=new THREE.MeshStandardMaterial({color:FGOLD,metalness:.65,roughness:.32,emissive:0x2a1a00});
function painting(P,tex,w=.9,h=1.12,p=[0,0,0]){const g=G(P,p);box(g,w+.16,h+.16,.06,frameM,[0,0,0]);box(g,w+.04,h+.04,.065,TBM(0x6b4a12),[0,0,.002],0);
  const c=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:.7}));c.position.z=.036;g.add(c);g.canvas=c;return g;}
const marble=ctex(256,256,(x,w,h)=>{x.fillStyle='#ece6dc';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,110,100,.25)';x.lineWidth=2;for(let i=0;i<12;i++){x.beginPath();x.moveTo(rnd()*w,0);x.bezierCurveTo(rnd()*w,h*.3,rnd()*w,h*.6,rnd()*w,h);x.stroke();}x.strokeStyle='rgba(0,0,0,.12)';x.strokeRect(0,0,w,h);});
function museum(wall,list){const r=room({wall:0xffffff,wallMap:TX.paper(wall,wall),floorMap:marble,fr:[6,6]});
  r.pts=[];list.forEach((k,i)=>{const p=painting(r,PT[k],.95,1.18,[-3+i*3,2.2,-3.9]);r.pts.push(p);glow(r,0xfff0c8,.7,[-3+i*3,3.15,-3.75],false);box(r,.35,.12,.02,TBM(CREAM),[-3+i*3,1.35,-3.93],0);});
  for(const s of[-1,1]){const p=painting(r,PT[list[1]==='lady'?'vase':'lady'],.8,1,[s*5.96,2.2,-1]);p.rotation.y=-s*PI/2;}
  const bench=G(r,[0,0,-1.8]);box(bench,2,.12,.5,TBM(0x6b4226),[0,.45,0]);for(const x of[-.85,.85])box(bench,.1,.45,.45,TBM(0x3a2414),[x,.22,0]);
  for(let i=0;i<4;i++){const px=-4.5+i*3;cyl(r,.05,.9,M(FGOLD,{metalness:.6,roughness:.3}),[px,.45,-3.2]);sph(r,.08,M(FGOLD,{metalness:.6,roughness:.3}),[px,.92,-3.2]);if(i<3){const rope=new THREE.Mesh(new THREE.TorusGeometry(1.5,.035,8,24,PI),TBM(FRED));rope.position.set(px+1.5,.86,-3.2);rope.rotation.z=PI;rope.scale.y=.25;r.add(rope);}}
  return r;}
PL.m1=museum('#e9dcc0',['land','lady','vase']);PL.m2=museum('#c9d9e8',['abs','land','vase']);PL.m3=museum('#cfe0c8',['vase','abs','land']);PL.m4=museum('#e8c9c9',['land','vase','abs']);
// home studio
PL.stu=room({w:9,wallMap:TX.paper('#d8cbb0','#cfc09f'),floorMap:TX.wood});{const g=PL.stu;
  win(g,2.6,2.4,-3.94,1.6,1.4);for(let i=0;i<7;i++){const p=painting(g,PT[['lady','land','vase','abs'][i%4]],.7,.85,[-4+i*.35,.5,-3.6+i*.02]);p.rotation.x=-.12;}
  const tb=G(g,[2.6,0,-1.6]);box(tb,1.4,.08,.7,TBM(0x8a5a2b),[0,.78,0]);for(const x of[-.6,.6])box(tb,.07,.78,.6,TBM(0x6b4226),[x,.39,0]);
  for(let i=0;i<6;i++)cyl(tb,.05,.18,TBM([FRED,0x1e63c9,FGOLD,GRN,0xffffff,0x111111][i]),[-.5+i*.2,.9,.1]);lampH(g,0,3.8,-1.2);}
const EASEL=G(scene);{const g=EASEL;for(const s of[-1,1]){const l=box(g,.06,2.1,.06,TBM(0x8a5a2b),[s*.38,1.0,0]);l.rotation.z=s*.12;}const b=box(g,.06,2.2,.06,TBM(0x8a5a2b),[0,1.0,-.45]);b.rotation.x=-.35;box(g,1.0,.06,.12,TBM(0x8a5a2b),[0,.78,.06]);
  g.pt=painting(g,PT.lady,.8,1.0,[0,1.38,.08]);g.pt.rotation.x=-.08;
  const stT=ctex(256,256,(x,w,h)=>{const r=x.createRadialGradient(128,90,10,128,128,128);r.addColorStop(0,'rgba(92,52,22,.95)');r.addColorStop(.6,'rgba(120,72,30,.7)');r.addColorStop(1,'rgba(120,72,30,0)');x.fillStyle=r;x.fillRect(0,0,w,h);});
  g.stain=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.0),new THREE.MeshBasicMaterial({map:stT,transparent:true,opacity:.9,depthWrite:false}));g.stain.position.set(0,1.38,.13);g.stain.rotation.x=-.08;g.add(g.stain);}
const MUG=G(scene);{const g=MUG;cyl(g,.09,.2,TBM(0xf4f1ea),[0,0,0]);const h=new THREE.Mesh(new THREE.TorusGeometry(.055,.015,8,14),TBM(0xf4f1ea));h.position.set(.1,0,0);g.add(h);cyl(g,.08,.01,TBM(0x4a2a12),[0,.095,0],0);
  g.pour=cyl(g,.025,.5,ADD(0x6b3a17,1),[0,-.3,0],0);g.pour.material=new THREE.MeshBasicMaterial({color:0x5a3214});}
// banquet hall
PL.din=room({wallMap:TX.paper('#7a1e2a','#6a1824'),floorMap:TX.wood});{const g=PL.din;
  box(g,5,.1,1.4,TBM(0xffffff),[0,.85,-1.6]);for(const x of[-2.2,2.2])box(g,.12,.85,1.1,TBM(0x4a2f1a),[x,.425,-1.6]);
  for(let i=0;i<5;i++){const x=-1.8+i*.9;cyl(g,.2,.02,TBM(0xf4f1ea),[x,.91,-1.3],0);cyl(g,.03,.35,TBM(CREAM),[x+.45,1.07,-1.75]);glow(g,0xffc860,.5,[x+.45,1.3,-1.75],false);}
  const ch=G(g,[0,3.6,-1.6]);cyl(ch,.6,.08,M(FGOLD,{metalness:.6,roughness:.3}),[0,0,0]);for(let i=0;i<8;i++)glow(ch,0xffd890,.5,[Math.cos(i*.785)*.6,.1,Math.sin(i*.785)*.6],false);
  for(let i=0;i<3;i++){const p=painting(g,PT[['land','vase','lady'][i]],.8,1,[-3.4+i*3.4,2.5,-3.9]);}}
// six museums in a row, same painting
const SIX=G(scene);{const cols=[0xe9dcc0,0xc9d9e8,0xcfe0c8,0xe8c9c9,0xe2d4f0,0xf0e2b6];for(let i=0;i<6;i++){box(SIX,2.2,8,.2,TBM(cols[i]),[i*2.3,4,-2.2]);painting(SIX,PT.lady,.8,1.0,[i*2.3,2.1,-2.06]);glow(SIX,0xfff0c8,.6,[i*2.3,3.1,-1.9],false);box(SIX,.1,8,.24,TBM(0x3a2414),[i*2.3+1.15,4,-2.2]);}
  const f=add(SIX,new THREE.PlaneGeometry(16,6),LM(0xffffff,marble,[8,3]),[5.75,0,0]);f.rotation.x=-PI/2;}
// computer search screen + corkboard (office)
PL.off.children.slice(-4).forEach(c=>PL.off.remove(c));
const PC=desk(PL.off,[1.4,0,-.4]);PC.rotation.y=-.5;const pcC=document.createElement('canvas');pcC.width=512;pcC.height=360;const pcX=pcC.getContext('2d'),pcT=new THREE.CanvasTexture(pcC);pcT.colorSpace=THREE.SRGBColorSpace;PC.scr.material=new THREE.MeshBasicMaterial({map:pcT,toneMapped:false});
const ladyImg=PT.lady.image;let pcLast=-1;function pcSet(n){if(n===pcLast)return;pcLast=n;pcX.fillStyle='#f4f6fa';pcX.fillRect(0,0,512,360);pcX.fillStyle='#1e63c9';pcX.fillRect(0,0,512,46);pcX.fillStyle='#fff';pcX.font='bold 26px Mont';pcX.fillText('SEARCH',16,32);
  for(let i=0;i<n;i++){const cx=24+(i%3)*162,cy=64+Math.floor(i/3)*146;pcX.fillStyle=FGOLD===0?'#000':'#c9a227';pcX.fillRect(cx,cy,140,134);pcX.drawImage(ladyImg,cx+8,cy+8,124,118);}pcT.needsUpdate=true;}pcSet(1);
const BIGSCR=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.27),new THREE.MeshBasicMaterial({map:pcT,toneMapped:false}));scene.add(BIGSCR);
const CORK=G(scene);{const g=CORK;const ck=ctex(256,256,(x,w,h)=>{x.fillStyle='#b98a55';x.fillRect(0,0,w,h);speck(x,w,h,900,['#a2733f','#c99c66','#8f6332'],1,3,.4,.8);});box(g,2.6,1.7,.06,TBM(0x6b4226),[0,0,0]);const c=new THREE.Mesh(new THREE.PlaneGeometry(2.45,1.55),new THREE.MeshStandardMaterial({map:ck}));c.position.z=.035;g.add(c);
  const pins=[[-.9,.45],[-.1,.5],[.8,.4],[-.6,-.35],[.3,-.3],[.95,-.45]];pins.forEach(([x,y],i)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(.38,.46),new THREE.MeshBasicMaterial({map:PT[['lady','land','lady','vase','lady','abs'][i]]}));p.position.set(x,y,.045);p.rotation.z=(rnd()-.5)*.2;g.add(p);sph(g,.025,TBM(FRED),[x,y+.2,.06],0);});
  for(let i=0;i<pins.length-1;i++){const A=new THREE.Vector3(pins[i][0],pins[i][1]+.2,.065),B=new THREE.Vector3(pins[i+1][0],pins[i+1][1]+.2,.065);const L=A.distanceTo(B);const m=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,L,6),new THREE.MeshBasicMaterial({color:0xd62828}));m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());g.add(m);}}
// red Cadillac and museum front (in the town set)
const CAR=G(scene);{const g=CAR,rm=new THREE.MeshStandardMaterial({color:0xc8102e,metalness:.5,roughness:.22}),ch=new THREE.MeshStandardMaterial({color:0xe8eef4,metalness:.95,roughness:.12}),gl=new THREE.MeshStandardMaterial({color:0x8cc4e6,metalness:.3,roughness:.05});
  const body=add(g,new THREE.CapsuleGeometry(.32,3.7,8,20),rm,[0,.58,0],new THREE.CapsuleGeometry(.33,3.7,8,20));body.rotation.z=PI/2;body.scale.set(1,1,2.55);
  box(g,4.3,.16,1.66,rm,[0,.42,0],0);const cab=add(g,new THREE.CapsuleGeometry(.3,1.2,6,16),gl,[-.25,1.02,0]);cab.rotation.z=PI/2;cab.scale.set(1,1,2.1);const roof=add(g,new THREE.CapsuleGeometry(.12,1.05,6,16),rm,[-.25,1.28,0]);roof.rotation.z=PI/2;roof.scale.set(1,1,5.4);
  for(const sd of[-1,1]){const fin=add(g,new THREE.ConeGeometry(.16,.9,4),rm,[-1.95,.92,sd*.7]);fin.rotation.z=PI/2+.25;fin.scale.set(1,1,.35);glow(g,0xff2a2a,.35,[-2.25,.86,sd*.7],false);
    const st=box(g,4.0,.035,.02,ch,[0,.62,sd*.83],0);}
  for(const x of[2.22,-2.22]){const bp=add(g,new THREE.CapsuleGeometry(.07,1.5,6,12),ch,[x,.42,0]);bp.rotation.x=PI/2;}
  box(g,.06,.22,1.0,ch,[2.2,.62,0],0);for(let i=0;i<5;i++)box(g,.07,.02,.95,new THREE.MeshBasicMaterial({color:0x333333}),[2.21,.54+i*.04,0],0);for(const sd of[-1,1]){cyl(g,.09,.05,ch,[2.18,.7,sd*.6],0).rotation.z=PI/2;glow(g,0xfff6d0,.55,[2.25,.7,sd*.6],false);}
  for(const x of[-1.35,1.35])for(const z of[-.8,.8]){const t2=new THREE.Mesh(new THREE.TorusGeometry(.24,.1,10,24),TBM(0x111111));t2.position.set(x,.33,z);g.add(t2);const ww=new THREE.Mesh(new THREE.RingGeometry(.13,.2,24),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}));ww.position.set(x,.33,z+Math.sign(z)*.105);g.add(ww);const hb=cyl(g,.12,.06,ch,[x,.33,z+Math.sign(z)*.1],0);hb.rotation.x=PI/2;}}
const FRONT=G(SETS.ro);{const g=FRONT;g.position.set(0,0,-7.5);box(g,9,4.6,1.2,M(0xf1e8d6,{map:KIT.tex.plaster}),[0,2.3+.6,-.4]);for(let i=0;i<6;i++){cyl(g,.25,4.2,M(0xfaf6ee),[-3.6+i*1.44,2.7,.55]);}
  const ped=new THREE.Mesh(new THREE.CylinderGeometry(5.4,5.4,1.2,3,1,false),M(0xf6efe2));ped.rotation.set(PI/2,0,PI/2);ped.scale.set(.32,1,1);ped.position.set(0,5.4,.3);g.add(ped);
  for(let i=0;i<3;i++)box(g,9.6-i*.3,.2,.6,M(0xe6dccb),[0,.1+i*.2,1.6-i*.3]);box(g,1.6,2.6,.1,TBM(0x5a3a22),[0,1.9,.21]);}
// thought bubble with the 'sister' portrait
const BUB=G(scene);{const g=BUB;const wm=new THREE.MeshBasicMaterial({color:0xffffff});const b=new THREE.Mesh(new THREE.CircleGeometry(.7,32),wm);g.add(b);for(const[x,y,r]of[[-.55,-.75,.14],[-.75,-1.0,.08]]){const c=new THREE.Mesh(new THREE.CircleGeometry(r,16),wm);c.position.set(x,y,0);g.add(c);}
  const sisT=ctex(256,320,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.lineWidth=7;x.strokeStyle='#1a1410';x.fillStyle='#e85d9a';x.beginPath();x.ellipse(w/2,h*.98,82,78,0,0,7);x.fill();x.stroke();x.fillStyle='#7a3b1d';x.beginPath();x.ellipse(w/2,h*.42,86,92,0,0,7);x.fill();x.stroke();x.fillStyle='#fffaf4';x.beginPath();x.arc(w/2,h*.43,66,0,7);x.fill();x.stroke();x.fillStyle='#7a3b1d';x.beginPath();x.ellipse(w/2,h*.27,70,30,0,PI,0);x.fill();x.fillStyle='#1a1410';for(const sd of[-1,1]){x.beginPath();x.arc(w/2+sd*24,h*.43,9,0,7);x.fill();}x.fillStyle='#fff';for(const sd of[-1,1]){x.beginPath();x.arc(w/2+sd*24+3,h*.42,3,0,7);x.fill();}x.fillStyle='#ff8fa3';for(const sd of[-1,1]){x.beginPath();x.arc(w/2+sd*44,h*.5,9,0,7);x.fill();}x.strokeStyle='#1a1410';x.lineWidth=6;x.beginPath();x.arc(w/2,h*.5,18,.2,PI-.2);x.stroke();});
  const p=new THREE.Mesh(new THREE.PlaneGeometry(.6,.75),new THREE.MeshBasicMaterial({map:sisT}));p.position.z=.01;g.add(p);const fr=new THREE.Mesh(new THREE.RingGeometry(.34,.4,4),new THREE.MeshBasicMaterial({color:FGOLD}));fr.rotation.z=PI/4;fr.scale.set(1.05,1.3,1);fr.position.z=.012;g.add(fr);}
// held / carried paintings
const forger=man({shirt:0x8a5a3a,long:1,glasses:1,tie:FRED,vshirt:1,pockets:1,hair:0x9c9c9c,pants:0x4a3a2a,shoes:0x3a2414});
const priest=man({shirt:0x1c1c1c,long:1,collar:1,glasses:1,hair:0x9c9c9c,pants:0x1c1c1c,shoes:0x111111});
const rich=man({shirt:0xf3e9d2,long:1,glasses:1,tie:FRED,vshirt:1,hat:'straw',hatC:0xf3e9d2,pants:0xf3e9d2,shoes:0x8a4b2a});
const dirA=man({shirt:0x5b3a8a,long:1,tie:FGOLD,vshirt:1,pockets:1,hair:0x2a1a12,pants:0x2b2f3e,must:1});
const reg=man({shirt:0x1e63c9,glasses:1,tie:0x112244,lanyard:0xd62828,pockets:1,hair:0x6b3e1f,pants:0x2b3346});
const cop=man({shirt:0x1b2a55,long:1,hat:'police',hatC:0x1b2a55,badge:1,pockets:1,belt:0x111111,pants:0x1b2a55,shoes:0x111111});
const staff1=man({shirt:0xf39c12,hair:0x1a1a1a,lanyard:0x1e63c9}),staff2=man({shirt:0x16a085,hat:'bun',hatC:0x5a3a1a,lanyard:0x1e63c9});
const fpeople=[forger,priest,rich,dirA,reg,cop,staff1,staff2];
function carry(m,tex){const p=painting(scene,tex,.62,.78,[0,0,0]);p.who=m;p.baseW=.78;return p;}
const setPT=(p,tex)=>{p.canvas.material.map=tex;p.canvas.material.needsUpdate=true;};
function holdAt(p){const m=p.who,ry=m.g.rotation.y,s=m.g.scale.y;p.position.set(m.g.position.x+Math.sin(ry)*.45*s,.98*s,m.g.position.z+Math.cos(ry)*.42*s);p.rotation.set(0,ry,0);p.scale.setScalar(s);}
const cF=carry(forger,PT.lady),cP=carry(priest,PT.land),cR=carry(rich,PT.vase),cS=carry(staff1,PT.lady);const CARRY=[cF,cP,cR,cS];
const cuffs=G(cop.B.hR);for(const x of[-.06,.06]){const t=new THREE.Mesh(new THREE.TorusGeometry(.06,.014,8,18),M(0xcfd6de,{metalness:.8,roughness:.2}));t.position.set(x,-.1,.05);cuffs.add(t);}
const CHAIR=G(scene);box(CHAIR,.5,.07,.5,TBM(0x2a2e35),[0,.5,0]);box(CHAIR,.5,.55,.06,TBM(0x2a2e35),[0,.8,.24]);cyl(CHAIR,.03,.48,TBM(0x555a60),[0,.25,0]);
const STREAM=new THREE.Mesh(new THREE.CylinderGeometry(.035,.05,1,12),new THREE.MeshStandardMaterial({color:0x5a3214,roughness:.2,metalness:.1}));scene.add(STREAM);
const DRIPS=[];for(let j=0;j<4;j++){const d=new THREE.Mesh(new THREE.CylinderGeometry(.012,.02,.35,8),new THREE.MeshBasicMaterial({color:0x5a3214}));d.geometry.translate(0,-.175,0);d.position.set(-.12+j*.09,1.86-(j%2)*.05,.14);EASEL.add(d);DRIPS.push(d);}
const fHeld=[cF,cP,cR,cS,cuffs];const fProps=[EASEL,MUG,SIX,BIGSCR,CORK,CAR,BUB,CHAIR,STREAM];
// =================== UI ===================
const ui=document.getElementById('ui'),fade=document.getElementById('fade');
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:62%;font-size:108px;';ui.appendChild(capEl);
const KEYW=new Set(['free.','priest.','cadillac,','sister.','fake.','coffee','loved','dinners','thirty','forty-five','twenty','six','mistake.','2008,','copies','years','arrest','dollar.','nothing.','crime.','own','name.']);
function caption(t){let cur=null;for(let i=0;i<words.length;i++){const w=words[i],n=words[i+1],end=n&&n.s-w.e<.3?n.s:w.e+.22;if(t>=w.s-.02&&t<end){cur=w;break;}}
  if(!cur){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=cur.w;capEl.style.color=KEYW.has(cur.w.toLowerCase())?'#ffd91a':'#fff';
  capEl.style.top=CAPY+'%';const s=.86+.14*pop(t,cur.s-.02,.1);capEl.style.transform=`translate(-50%,-50%) scale(${s})`;}
const L=[];function label(txt,x,y,size,a,b,col='#222',rot=-3){const e=document.createElement('div');e.className='lb';e.textContent=txt;const c=col==='red'?'#d62828':col==='green'?'#178a48':'#1c1c1c';e.style.cssText+=`left:${x}%;top:${y}%;font-size:${Math.round(size*.6)}px;color:${c};`;
  if(col==='badge'||col==='gbadge')e.style.cssText+=`background:${col==='badge'?'#e53935':'#1faa59'};color:#fff;border-top:none;border:8px solid #141414;border-radius:26px;padding:14px 34px 18px;`;
  if(col==='stamp')e.style.cssText+='background:none;color:#d62828;border:14px solid #d62828;border-radius:18px;box-shadow:none;font-family:Anton;letter-spacing:4px;padding:10px 40px;';
  if(col==='ha')e.style.cssText+='background:none;border:none;box-shadow:none;color:#ffd91a;-webkit-text-stroke:14px #141414;paint-order:stroke fill;font-family:Anton;letter-spacing:2px;padding:30px;';
  ui.appendChild(e);const o={e,a,b,rot:rot||-3};L.push(o);return o;}
function labels(t){for(const o of L){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(${o.rot}deg)`;}}
// =================== timeline ===================
const FIN=words[words.length-1].e+.9,FOV=44;const S={},T={};const P=s=>ph(s)-.06;
function cam(a,b=a,x=0,t=0,dr=.04,sh=0){const c=a.map((v,i)=>lerp(v,b[i],x));camera.position.set(c[0]+Math.sin(t*.7)*dr+sh*Math.sin(t*71),c[1]+Math.cos(t*.55)*dr*.7+sh*Math.cos(t*83),c[2]);camera.lookAt(c[3]+sh*.6*Math.sin(t*67),c[4],c[5]);}
const hit=(t,a,d=.35)=>t<a?0:.07*Math.exp(-(t-a)/d*4);const idle=(t,p=0)=>.012*Math.sin(t*3+p);
const SH=['he walked','for free','then he did','at another','and another','sometimes he dressed','sometimes he pulled','he told one','he never had','you see','he painted them','to make them','and the museums','they hung','and threw him','for nearly','he even gave','that was his','in 2008','and found copies','he spent years','but when they','nobody could','because he never','no money','no tax','nothing','and giving away','today'].map((p,i)=>[i===0?0:P(p),p]);
const PLMAP={'he walked':'m1','for free':'m1','then he did':'m2','at another':'m3','and another':'m4','sometimes he dressed':'m2','sometimes he pulled':'ro','he told one':'m3','he never had':'m3','you see':'m1','he painted them':'stu','to make them':'stu',
   'and the museums':'m4','they hung':'m2','and threw him':'din','for nearly':'map','he even gave':'six','that was his':'m1','in 2008':'off','and found copies':'off','he spent years':'off','but when they':'m1','nobody could':'m1','because he never':'m1','no money':'m1','no tax':'m1','nothing':'m1','and giving away':'m1','today':'m4'};
SH.forEach(([s,p],i)=>{if(i&&PLMAP[p]!==PLMAP[SH[i-1][1]])S['s'+i]=s;});   
const SEnd=i=>i+1<SH.length?SH[i+1][0]:FIN;const sv=i=>SH[i][0];const SI=p=>sv(SH.findIndex(x=>x[1]===p));
T.free=ph('free');T.fake=ph('fake');T.coffee=ph('instant coffee');T.mist=ph('mistake');T.found=ph('found copies');T.caught=ph('caught him');T.crime=ph('not a crime');T.nosis=ph('never had a sister');
// cards (numbers match the sources)
label('FREE',50,15,230,T.free,SI('then he did'),'gbadge',-6);label('PRIEST',50,15,150,ph('priest')-.1,SI('sometimes he pulled'));
label('NO SISTER',50,15,140,T.nosis+.2,SI('you see'),'badge',-5);label('FAKE',50,22,230,T.fake,SI('he painted them'),'stamp',-12);
label('INSTANT COFFEE',50,15,110,T.coffee-.1,SI('and the museums'));label('THANK YOU!',50,15,120,ph('thank you')-.2,SI('for nearly'),'ha',-6);
const yrs=label('30 YEARS',50,12,120,ph('thirty years'),SI('he even gave'),'badge',-4);label('45+ MUSEUMS',50,20,115,ph('forty-five'),SI('he even gave'));label('20 STATES',50,28,115,ph('twenty states'),SI('he even gave'));
label('x6',50,15,200,ph('six different'),SI('that was his'),'badge',-8);label('2008',50,15,150,ph('2008'),SI('and found copies'),'badge',-4);
label('YEARS LATER',50,15,120,ph('spent years')+.2,SI('but when they'));label('CAUGHT!',50,15,150,T.caught,SI('nobody could'),'badge',-5);
label('$0',50,15,200,ph('single dollar'),SI('no money'),'gbadge',-6);label('✗ MONEY',50,15,130,ph('no money'),SI('no tax'),'red');label('✗ TAX BREAK',50,15,120,ph('no tax'),SI('nothing'),'red');
label('NOT A CRIME',50,22,180,T.crime,SI('today'),'stamp',-10);label('BY: MARK LANDIS',50,15,110,ph('own name')-.1,FIN,'green',-3);
const XC=[[T.free,'ding'],[T.fake,'thud'],[T.nosis+.2,'thud'],[T.mist,'thud'],[T.found+.5,'thud'],[T.caught,'thud'],[T.crime,'ding'],[ph('galleries'),'sparkle']];
// staging helpers
let NOW=0,SHOT0=0,FV=44;
function wordBeat(t){let ws=-9;for(const w of words){if(w.s<=t)ws=w.s;else break;}const d=t-ws;return d<0||d>.5?0:Math.exp(-d*9)*Math.min(1,d*25);}
function on(m,x,z,ry,e,p={}){put(m,x,0,z,ry);expr(m,e);const wb=0,ph2=(x*3.1+z*1.7);pose(m,{...p,y:(p.y||0)+.03*wb,hx:(p.hx||0)-.09*wb*Math.cos(ph2),lean:(p.lean||0)+.04*wb});
  const st=cl((p.y||0)/.22),en=pop(NOW,SHOT0,.3);const e2=lerp(.82,1,Math.min(en,1.15));m.g.scale.set(e2*(1-.07*st),e2*(1+.13*st),e2*(1-.07*st));}
const walkP=(t,sp=9,a=.5)=>{const w=Math.sin(t*sp);return{lL:[a*w,.45*Math.max(0,-w)],lR:[-a*w,.45*Math.max(0,w)],aL:[.15,-.5*w,.2],aR:[.15,.5*w,.2],y:.03*Math.abs(Math.cos(t*sp))};};
const jumpY=(t,sp=7)=>.22*Math.abs(Math.sin(t*sp));
const sparks=G(scene);for(let i=0;i<10;i++){const s=glow(sparks,0xfff2a8,.25,[0,0,0]);s.u=[rnd(),rnd()];}
function sparkle(t,cx,cy,cz,r=.8){sparks.visible=true;sparks.children.forEach((s,i)=>{const q=s.u,a=q[0]*6.28+t*.8;s.position.set(cx+Math.cos(a)*r*(.5+q[1]),cy+Math.sin(a*1.3)*r*.6,cz+.2);s.scale.setScalar(.12+.2*Math.abs(Math.sin(t*6+i)));});}
const spd=document.createElement('canvas');spd.width=540;spd.height=960;spd.style.cssText='position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;mix-blend-mode:screen';document.getElementById('stage').insertBefore(spd,document.getElementById('ui'));const sx=spd.getContext('2d');
const BIGM=[T.free,T.fake,T.nosis+.2,T.mist,T.found+.5,T.caught,T.crime,ph('galleries')];
function fx(t,a,i){sx.clearRect(0,0,540,960);let m=-9;for(const v of BIGM)if(v<=t&&t-v<.6)m=v;const d=t-m;if(d>=0&&d<.6){const o=(1-d/.6);sx.save();sx.translate(270,420);for(let j=0;j<46;j++){const an=j*.1366*PI*2/.99+(j%3)*.07,r0=170+((j*53)%90),r1=900;sx.fillStyle=`rgba(255,255,255,${.38*o*(.5+((j*31)%10)/20)})`;sx.beginPath();sx.moveTo(Math.cos(an-.012)*r0,Math.sin(an-.012)*r0);sx.lineTo(Math.cos(an)*r1,Math.sin(an)*r1);sx.lineTo(Math.cos(an+.012)*r0,Math.sin(an+.012)*r0);sx.fill();}sx.restore();}
  fade.style.opacity=d>=0&&d<.15?(.45*(1-d/.15)).toFixed(3):0;
  const cv=[document.getElementById('c'),document.getElementById('bg')],dt=t-a,dir=i%2?1:-1;let tx=0,bl=0;if(i>0&&dt<.16){const f=1-dt/.16;tx=dir*f*f*160;bl=f*9;}cv.forEach(c=>{c.style.transform=`translateX(${tx}px) scale(${(1+Math.abs(tx)/700).toFixed(3)})`;c.style.filter=bl>.2?`blur(${bl.toFixed(1)}px)`:'none';});}
// map of the US: states light up one by one, pins drop
const STM=[];{const g=PL.map;const mat=TBM(FRED);MAPD.states.forEach((rs,i)=>{const grp=G(g);rs.forEach(r=>{if(r.length<4)return;const s=new THREE.Shape();r.forEach(([a,b],j)=>j?s.lineTo(mx(a),-mz(b)):s.moveTo(mx(a),-mz(b)));const geo=new THREE.ExtrudeGeometry(s,{depth:.09,bevelEnabled:false});geo.rotateX(-PI/2);const m=new THREE.Mesh(geo,mat);m.castShadow=false;grp.add(m);});grp.visible=false;
  let cx=0,cz=0,n=1e-9;(rs[0]||[]).forEach(([a,b])=>{cx+=mx(a);cz+=mz(b);n++;});grp.c=[cx/n,cz/n];STM.push(grp);});}
const LIT=[];{const pick=[4,9,31,42,13,22,45,33,35,38,46,2,17,24,29,10,36,40,6,14];pick.forEach(i=>{if(STM[i%STM.length])LIT.push(STM[i%STM.length]);});}
const PINS=[];for(let i=0;i<20;i++){const p=G(PL.map);sph(p,.12,TBM(FGOLD),[0,.45,0]);const cn=add(p,new THREE.ConeGeometry(.06,.32,12),TBM(FGOLD),[0,.22,0]);cn.rotation.x=PI;p.visible=false;PINS.push(p);}

function A(m,x,z,ry,e,name,tt,o){put(m,x,0,z,ry);const q=act(m,name,Math.max(0,tt),o||{});if(e)expr(m,e);return q;}
function clapR(m,u,q){const s2=.06+.1*(.5+.5*Math.sin(u*15+m.g.position.x*3));reachTo(m,'L',local(m,-s2,1.38,.32),1,q);reachTo(m,'R',local(m,s2,1.38,.32),1,q);}
function walkIn(m,u,D,x0,z0,x1,z1,ry0,ry1,e,hold){const w=cl(u/D),px=lerp(x0,x1,EZ(w)),pz=lerp(z0,z1,EZ(w));const wn=hold?'holdWalk':'walk';
  const q=u<D?A(m,px,pz,ry0,e,wn,u,{dist:Math.hypot(px-x0,pz-z0)}):A(m,px,pz,lerp(ry0,ry1,EZ((u-D)/.4)),e,'idle',u-D,{from:wn,fromT:D,dur:.3});if(hold){holdProp(m,hold,{q,ry:-.15});hold.held=1;}return q;}
function update(t){CARRY.forEach(p=>p.held=0);
  people.forEach(p=>{p.g.visible=false;});fpeople.forEach(p=>{p.g.visible=false;p.g.scale.setScalar(1);});hide();fHeld.forEach(o=>o.visible=false);fProps.forEach(o=>o.visible=false);rainM.visible=false;mtn.visible=false;SCL.visible=false;VAN.visible=false;KI2.visible=false;sparks.visible=false;
  for(const k in PL.map.hi)PL.map.hi[k].visible=false;PL.map.pin.visible=false;PL.map.plane.visible=false;PL.map.trail.visible=false;FRONT.visible=false;
  env('day');FV=FOV;BLUR=.8;CAPY=62;
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=SEnd(i),u=t-a,x=k(t,a,b),key=SH[i][1];NOW=t;SHOT0=a;
  const PLACE=PLMAP[key];
  useSet(PLACE==='six'?'none':PLACE);const ID=idle(t);
  switch(key){
  case 'he walked':{show(cF);setPT(cF,PT.lady);const D=Math.min(1.4,(b-a)*.6);walkIn(forger,u,D,-1.25,-.3,-.75,.2,.9,.55,'happy',cF);if(u>D)A(dirA,.95,-.3,-.55,'wow','shock',u-D);else A(dirA,.95,-.3,-.55,'happy','idle',u);lookSafe(dirA,forger.g.position.x,forger.g.position.z,.5);
    cam([-.5,1.15,2.0,-.45,1.05,.6],[0,1.6,5.0,0,1.5,-.3],ez(k(t,a+.3,b)),t,.02,hit(t,a+.05));FV=lerp(56,44,ez(k(t,a+.3,b)));CAPY=84;break;}
  case 'for free':{setPT(cF,PT.lady);put(forger,-.5,0,.25,.6);put(dirA,.5,0,.1,-.6);pass(forger,dirA,cF,u,{start:0,end:Math.min(.9,(b-a)*.5),ry0:0});cF.held=1;expr(dirA,'wow');expr(forger,'joy');cam([-.2,1.6,3.6,0,1.5,.2],[-.2,1.65,3.2,0,1.5,.2],x,t,.01,hit(t,T.free));CAPY=86;break;}
  case 'then he did':{show(cF);setPT(cF,PT.land);const D=Math.min(1.2,(b-a)*.55);walkIn(forger,u,D,-1.2,-.4,-.7,.2,.9,.5,'happy',cF);A(staff2,.85,-.2,-.5,u>D?'wow':'happy',u>D?'clap':'idle',u>D?u-D:u);lookSafe(staff2,forger.g.position.x,.2,.5);cam([.8,1.6,5.0,0,1.5,-.4],[.6,1.6,4.6,0,1.5,-.4],x,t);CAPY=84;break;}
  case 'at another':{show(cF);setPT(cF,PT.vase);const D=Math.min(1.2,(b-a)*.55);walkIn(forger,u,D,1.2,-.4,.7,.2,-.9,-.5,'happy',cF);A(staff1,-.85,-.2,.5,u>D?'wow':'happy',u>D?'shock':'idle',u>D?u-D:u);lookSafe(staff1,forger.g.position.x,.2,.5);cam([-.8,1.6,5.0,0,1.5,-.4],[-.6,1.6,4.6,0,1.5,-.4],x,t);CAPY=84;break;}
  case 'and another':{show(cF);setPT(cF,PT.abs);{const q=A(forger,0,.3,0,'joy','idle',u);holdProp(forger,cF,{q});cF.held=1;}cam([0,1.3,4.2,0,1.5,-.4],[0,1.9,6.0,0,1.6,-1],ez(x),t,.02);CAPY=84;break;}
  case 'sometimes he dressed':{show(cP);{const q=A(priest,0,.3,.1,'happy','idle',u);holdProp(priest,cP,{q});cP.held=1;}sparkle(t,0,2.4,.3,.5);cam([.3,1.95,2.5,0,1.85,.3],[.25,1.9,2.2,0,1.82,.3],x,t);CAPY=84;break;}
  case 'sometimes he pulled':{FRONT.visible=true;CAR.visible=true;const cx=lerp(-1.9,-.3,ez(k(t,a,a+1.4)));CAR.position.set(cx,0,-2.6);CAR.rotation.y=0;
    if(t>a+1.5){show(cR);walkIn(rich,t-a-1.5,.8,.3,-1.6,1.2,-1.2,1.2,-.3,'joy',cR);}cam([1.2,1.6,7.2,0,1.2,-2.6],[.8,1.6,6.6,.3,1.3,-2.6],x,t,.02);CAPY=88;break;}
  case 'he told one':{A(forger,-.6,.2,.5,'','talk',u);talkFace(forger,t);A(dirA,.75,-.3,-.55,'happy','idle',u);lookSafe(dirA,-.6,.2,.5);BUB.visible=true;BUB.position.set(-.6,2.95,.2);BUB.scale.setScalar(pop(t,ph('late sister')-.4,.35));
    cam([0,1.9,6.2,0,2.0,-.4],[0,1.9,5.8,0,2.0,-.4],x,t);CAPY=86;break;}
  case 'he never had':{A(forger,-.6,.2,.5,t>T.nosis?'happy':'focus',t>T.nosis?'shrug':'idle',t>T.nosis?t-T.nosis:u);A(dirA,.75,-.3,-.55,'happy','idle',u);lookSafe(dirA,-.6,.2,.5);BUB.visible=t<T.nosis+.25;BUB.position.set(-.6,2.95,.2);BUB.scale.setScalar(1+.4*k(t,T.nosis,T.nosis+.25));
    if(t>T.nosis+.2)sparkle(t,-.6,3,.2,.6);cam([0,1.9,5.8,0,2.0,-.4],[0,1.9,5.6,0,2.0,-.4],x,t,.02,hit(t,T.nosis+.2));CAPY=86;break;}
  case 'you see':{cam([0,2.2,1.8,0,2.2,-3.9],[0,2.2,1.2,0,2.2,-3.9],ez(x),t,.01,hit(t,T.fake));FV=lerp(40,52,ez(k(t,T.fake-.3,T.fake+.2)));CAPY=88;break;}
  case 'he painted them':{EASEL.visible=true;EASEL.position.set(.4,0,-1.2);EASEL.rotation.y=-.35;EASEL.stain.visible=false;A(forger,-.55,-.7,.7,'focus','paint',u);
    cam([-.4,1.6,3.6,0,1.4,-1],[-.2,1.65,3.1,0,1.45,-1],x,t);CAPY=84;break;}
  case 'to make them':{EASEL.visible=true;EASEL.position.set(.25,0,-1.2);EASEL.rotation.y=-.25;EASEL.stain.visible=true;const sp=k(t,T.coffee+.1,b-.2);EASEL.stain.scale.set(Math.max(.01,.35+.65*sp),Math.max(.01,.25+.75*sp),1);EASEL.stain.material.opacity=Math.min(.95,sp*2.2);
    const tl=k(t,a+.2,T.coffee);on(forger,-.55,-.8,.9,'focus',{aR:[.35,lerp(1.4,2.35,tl),lerp(.5,.1,tl)],aL:[.14,0],lean:.06,y:ID});
    MUG.visible=true;forger.g.updateMatrixWorld(true);forger.B.hR.getWorldPosition(V);MUG.position.set(V.x+.06,V.y+.1,V.z);MUG.rotation.set(0,0,-lerp(0,1.9,tl));
    STREAM.visible=tl>.95&&t<b-.25;if(STREAM.visible){const top=new THREE.Vector3(V.x+.16,V.y+.08,V.z),bot=new THREE.Vector3(V.x+.16,1.9,-1.05);STREAM.position.copy(top).add(bot).multiplyScalar(.5);STREAM.scale.y=top.distanceTo(bot);STREAM.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),top.clone().sub(bot).normalize());}
    DRIPS.forEach((d,j)=>{const g2=k(t,T.coffee+.3+j*.15,b);d.visible=g2>0;d.scale.y=Math.max(.01,g2);});
    cam([.9,1.7,1.9,0,1.5,-1.1],[.8,1.65,1.6,0,1.45,-1.1],x,t);FV=52;CAPY=86;break;}
  case 'and the museums':{A(forger,0,.3,0,'joy','cheer',u);[[dirA,-1.1,-.6,.4],[staff1,1.1,-.6,-.4],[staff2,0,-1.9,0]].forEach(([m,px,pz,ry])=>{const q=A(m,px,pz,ry,'joy','idle',u);clapR(m,u,q);});sparkle(t,0,2.4,.3,.8);
    cam([0,1.8,5.4,0,1.5,-.8],[0,1.8,4.9,0,1.5,-.8],x,t);CAPY=86;break;}
  case 'they hung':{PL.m2.pts[1].visible=false;show(cS);setPT(cS,PT.lady);const up=ez(k(t,a,b-.4));on(staff1,-.75,-2.6,.35,'focus',{aR:[.3,lerp(1.2,2.4,up),.2],aL:[.3,lerp(1.2,2.4,up),.2]});cS.position.set(0,lerp(1.5,2.2,up),-3.82);cS.rotation.set(0,0,0);cS.scale.setScalar(1.2);on(forger,.85,-.6,-.5,'joy',{y:ID});
    cam([.4,2.2,4.4,0,2.0,-3],[.2,2.3,3.9,0,2.1,-3],x,t);CAPY=88;break;}
  case 'and threw him':{A(forger,-.6,-.8,.2,'joy','wave',u);A(dirA,.9,-.8,-.2,'laugh','laugh',u);{const q=A(staff2,-1.8,-2.6,.3,'joy','idle',u);clapR(staff2,u,q);}{const q=A(staff1,1.9,-2.6,-.3,'joy','idle',u);clapR(staff1,u,q);}
    cam([0,2.1,4.6,0,1.4,-1.6],[0,2.0,4.1,0,1.4,-1.6],x,t,.02);CAPY=86;break;}
  case 'for nearly':{BLUR=0;const f=k(t,a+.3,b-.6);LIT.forEach((s,j)=>{s.visible=j<Math.ceil(f*20);s.scale.y=1+.6*bump(t,a+.3+j*(b-a-.9)/20,a+.6+j*(b-a-.9)/20);});
    PINS.forEach((p,j)=>{const s=LIT[j];if(!s)return;const ta=a+.5+j*(b-a-1.1)/20;p.visible=t>ta;p.position.set(s.c[0],Math.max(0,1.2*(1-pop(t,ta,.3))),s.c[1]);p.scale.setScalar(1.2);});
    const h=lerp(30,22,ez(x));camera.position.set(mx(-96),h,mz(38)+h*.62);camera.lookAt(mx(-96),0,mz(38));FV=44;CAPY=86;break;}
  case 'he even gave':{SIX.visible=true;SIX.position.set(0,0,0);const px=lerp(0,11.5,ez(x));show(cF);cF.who=forger;setPT(cF,PT.lady);{const q=A(forger,px,-1.8,PI/2-.4,'happy','holdWalk',u,{dist:px});holdProp(forger,cF,{q,ry:-.15});cF.held=1;}cam([px,2.0,3.6,px,1.8,-2.2],undefined,0,t,.01);FV=48;CAPY=84;
    if(t>ph('six different')){camera.position.set(5.75,2.3,lerp(8,13,ez(k(t,ph('six different'),b)))+0);camera.lookAt(5.75,2.0,-2.2);}break;}
  case 'that was his':{A(forger,0,.5,0,t<T.mist?'happy':'wow',t<T.mist?'idle':'shock',t<T.mist?u:t-T.mist);cam([0,1.8,3.4,0,1.75,.5],[0,1.8,2.3,0,1.75,.5],ez(x),t,.01,hit(t,T.mist));FV=lerp(40,56,ez(x));CAPY=82;break;}
  case 'in 2008':{pcSet(1);CHAIR.visible=true;const ry=PC.rotation.y,sx2=PC.position.x+Math.sin(ry)*.66,sz=PC.position.z+Math.cos(ry)*.66;CHAIR.position.set(sx2,0,sz);CHAIR.rotation.y=ry;
    {const q=A(reg,sx2,sz,ry+PI,'focus','sit',u);PC.updateMatrixWorld(true);const tap=x2=>.02*Math.max(0,Math.sin(u*18+x2));reachTo(reg,'L',PC.localToWorld(new THREE.Vector3(-.1,.86+tap(0),.12)),1,q);reachTo(reg,'R',PC.localToWorld(new THREE.Vector3(.1,.86+tap(2),.12)),1,q);}
    const dx=Math.sin(ry),dz=Math.cos(ry),lx=Math.cos(ry),lz=-Math.sin(ry),cxp=PC.position.x-dx*1.5+lx*1.1,czp=PC.position.z-dz*1.5+lz*1.1;cam([cxp,1.7,czp,sx2,1.4,sz],[cxp+lx*.2,1.7,czp+lz*.2,sx2,1.4,sz],x,t);FV=46;CAPY=86;break;}
  case 'and found copies':{pcSet(Math.min(6,1+Math.floor(6*k(t,a+.1,a+1.2))));BIGSCR.visible=true;BIGSCR.position.set(1.4,1.45,1.6);BIGSCR.rotation.y=-.5;A(reg,.45,2.2,.4,t>T.found+.4?'wow':'focus',t>T.found+.4?'shock':'idle',t>T.found+.4?t-T.found-.4:u);
    cam([.3,1.7,4.8,.75,1.55,1.4],[.35,1.7,4.4,.75,1.55,1.4],x,t,.02,hit(t,T.found+.5));CAPY=86;break;}
  case 'he spent years':{CORK.visible=true;CORK.position.set(-1.6,2.0,-3.85);A(reg,-.4,-2.3,-.6,'focus','point',u);cam([-.9,2.0,1.6,-1.2,1.95,-3.8],[-1.1,2.0,1.1,-1.3,1.95,-3.8],x,t);CAPY=86;break;}
  case 'but when they':{A(forger,0,.3,0,t<T.caught?'happy':'wow',t<T.caught?'idle':'shock',t<T.caught?u:t-T.caught);A(reg,-1.2,.6,.5,'focus','cross',u);walkIn(cop,u,.8,2.1,.9,1.15,.6,-1.2,-.5,'focus');
    cam([0,1.7,7.6,0,1.45,.2],[0,1.7,7.1,0,1.45,.2],x,t,.02,hit(t,T.caught));CAPY=86;break;}
  case 'nobody could':{show(cuffs);A(cop,.2,.4,-.1,'sad','shrug',u);A(forger,-.75,-.4,.4,'happy','idle',u);lookSafe(forger,.2,.4,.5);cam([.1,1.8,3.8,-.1,1.65,.2],[.2,1.8,3.2,0,1.65,.2],x,t);CAPY=84;break;}
  case 'because he never':{A(forger,0,.4,0,'','talk',u);talkFace(forger,t);cam([0,1.5,3.4,0,1.45,.4],[0,1.55,3.0,0,1.5,.4],x,t);CAPY=84;break;}
  case 'no money':{A(forger,0,.4,0,'happy','shrug',u);cam([.9,1.7,3.6,0,1.6,.4],undefined,0,t);CAPY=84;break;}
  case 'no tax':{A(forger,0,.4,0,'happy','shrug',u);cam([-.9,1.7,3.6,0,1.6,.4],undefined,0,t);CAPY=84;break;}
  case 'nothing':{A(forger,0,.4,0,'joy','cheer',u);cam([0,1.85,2.6,0,1.8,.4],undefined,0,t,.01,hit(t,a+.1));FV=52;CAPY=84;break;}
  case 'and giving away':{A(forger,0,.3,0,'joy','cheer',u);A(reg,-.95,-.4,.4,'sad','cross',u);{const q=A(cop,.95,-.4,-.4,'sad','facepalm',u);facepalmAt(cop,u,q);}cam([0,1.8,6.4,0,1.5,-.2],[0,1.8,5.9,0,1.5,-.2],x,t,.02,hit(t,T.crime));CAPY=86;break;}
  case 'today':{A(forger,-.9,-.9,.3,'joy','idle',u);[[staff1,.5,-2.0,-.2],[staff2,1.5,-1.7,-.4],[reg,2.1,-.6,-.6]].forEach(([m,px,pz,ry])=>A(m,px,pz,ry+PI*.72,'happy','idle',u));sparkle(t,0,2.2,-3.6,1.0);
    const e2=k(t,b-1.0,b-.1);cam([0,2.2,5.6,0,2.0,-2],[0,2.2,3.0,0,2.2,-3.9],ez(e2),t,.02);CAPY=86;break;}
  }
  CARRY.forEach(p=>{if(p.visible&&p!==cS&&!p.held)holdAt(p);});cF.who=key==='for free'?dirA:forger;for(const k2 of['m1','m2','m3','m4'])PL[k2].pts.forEach(p=>p.visible=!(key==='they hung'&&k2==='m2'&&p===PL.m2.pts[1]));bills.visible=false;
  if(PLACE==='six'){scene.fog=null;}
  camera.fov=FV;camera.updateProjectionMatrix();if(SETS[PLACE])SET.update(t);if(PLACE==='map'||!SETS[PLACE])scene.fog=null;
  const fr=x2=>x2-Math.floor(x2);dust.visible=PLACE!=='map';dust.children.forEach((d,j)=>{d.position.set(camera.position.x-2.6+5.2*fr(d.u[0]+t*.012*(j%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),camera.position.z-6+4*d.u[2]);});
  fx(t,a,i);caption(t);labels(t);
}
