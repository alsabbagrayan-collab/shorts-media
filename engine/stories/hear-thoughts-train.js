// ===== WHAT IF YOU COULD HEAR EVERYONE'S THOUGHTS? part 1 (Dec 17), rebuilt on the train video's engine (work/slip + puppets).
// Country bus on a lane beside the railway, a station platform crowd, and a stranger across the tracks under a BANK sign. Sunset ending.
const ui=document.getElementById('ui');
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
// ----- cast (flat puppets)
const YOU=pup({coat:'#d8322a',hood:1,strings:1,kangaroo:1,hairS:'spiky',hair:'#2a1a12',glove:'#ffffff',boot:'#f2f2f2',stitch:1});
const GRUMP=pup({...OUTFIT.forger,coat:'#7a6a4a',tie:'#3a5a2a',hair:'#e9e5dc',must:'#e9e5dc',glasses:1,browAlways:1});
const BAR=pup({...OUTFIT.baker,coat:'#2f8f6a',stripes:undefined,apron:'#6b3a22',cap:'ball',capC:'#2f8f6a'});
const FRD=pup({...OUTFIT.hoodie,coat:'#2fa65a',hairS:'short',hair:'#1a1210',boot:'#ffd23a'});
const TEA=pup({...OUTFIT.businesswoman,coat:'#8a3a5a',glasses:1});
const GIRL=pup({...OUTFIT.kid,coat:'#e87ab0',stripes:'#ffffff',cap:undefined,hairS:'bun',hair:'#3a2418',lash:1});
const STR=pup({...OUTFIT.forger,coat:'#1c1c24',shirt:'#2a2a33',tie:'#b3262e',pocketSq:'#b3262e',hair:'#111114',glasses:0,glove:'#111',boot:'#111',cap:'police',capC:'#151518'});
const PAS=[pup(OUTFIT.oldwoman),pup(OUTFIT.farmer),pup(OUTFIT.nurse)];
const EXN=['woman','gent','farmer','lady2','old2','baker2','kid2','oldwoman'],EXX=EXN.map(n=>pupExtra(n,{lw:1.5}));
const ALLP=[YOU,GRUMP,BAR,FRD,TEA,GIRL,STR,...PAS,...EXX];
const PS=new Map();const PP=(p,t,x,z,beats,o={})=>{pput(p,x,z,{y:o.y||0,s:o.s||1.1,flip:o.flip,yaw:o.yaw});PS.set(p,o.s||1.1);prun(p,t,beats,{});};
const head=(p,dy=.15)=>[p.g.position.x,p.g.position.y+p.HT*(PS.get(p)||1.1)+dy,p.g.position.z];
const PY=1.1;   // platform top
// ----- clear tufts, bushes and flowers off the lane beside the line (x -6.9..-2.9), every tile
for(const T of TILES)for(const par of[T.g,T.L])par.children.forEach(m=>{if(!m.isInstancedMesh)return;const M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();let ch=0;
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);M.decompose(p,q,s);if(p.x>-6.95&&p.x<-2.85){M.compose(p,q,new THREE.Vector3(1e-4,1e-4,1e-4));m.setMatrixAt(i,M);ch=1;}}if(ch){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();}});
// ----- the country lane (tarmac with a dashed centre line and verges)
const LX=-4.9,LANE=G(scene);{const tc=ctex(256,256,(x,w,h)=>{x.fillStyle='#4a4d54';x.fillRect(0,0,w,h);for(let i=0;i<1600;i++){x.fillStyle=`rgba(${rnd()<.5?20:150},${rnd()<.5?20:150},${rnd()<.5?24:160},.18)`;x.fillRect(rnd()*w,rnd()*h,2,2);}x.fillStyle='#f4efe0';x.fillRect(w/2-4,0,8,h*.55);x.fillStyle='#d8c49a';x.fillRect(0,0,10,h);x.fillRect(w-10,0,10,h);});
 const m=add(LANE,new THREE.PlaneGeometry(3.8,1400),LM(0xffffff,{map:rep(tc,1,240)}),[LX,.05,500]);m.rotation.x=-PI/2;m.receiveShadow=true;}
// ----- the bus: glossy red and cream, chrome, round lamps, lettering, people at the windows
const BUS=G(scene);{const b=new Bld(),red=GL(0xc8282e,.26,.1),crm=GL(0xf3e6c6,.3,.05),chr=GL(0xe8ecf0,.15,.9),gls=GL(0x9fd0ea,.05,.2,{emissive:0x24506a}),blk=C.black,lamp=C.lamp;
 b.box(2.5,1.3,9.2,red,[0,1.05,0]);b.box(2.5,1.25,9.0,crm,[0,2.33,-.05]);b.box(2.36,.3,8.6,crm,[0,3.05,-.1]);b.sph(1.25,crm,[0,2.45,-4.45],[1,.9,.35]);
 for(const s of[-1,1]){b.box(.04,.62,8.0,gls,[s*1.27,2.4,-.3]);for(let i=0;i<8;i++)b.box(.06,.7,.08,chr,[s*1.28,2.4,-4.2+i*1.15]);b.box(.04,.06,9.1,chr,[s*1.27,1.72,0]);b.box(.04,.05,9.1,chr,[s*1.27,.62,0]);}
 b.box(2.2,.85,.06,gls,[0,2.4,4.52]);b.box(.08,.9,.08,chr,[0,2.4,4.55]);b.box(2.6,.22,.22,chr,[0,.48,4.65]);b.box(2.6,.22,.22,chr,[0,.48,-4.65]);
 for(const s of[-1,1]){b.cyl(.2,.2,.08,chr,[s*.85,1.05,4.62],[PI/2,0,0]);b.cyl(.16,.16,.1,lamp,[s*.85,1.05,4.64],[PI/2,0,0]);b.box(.2,.14,.06,GL(0xd01818,.3),[s*.9,.95,-4.64]);}
 b.box(1.0,.5,.06,blk,[0,1.0,4.62]);for(let i=0;i<4;i++)b.box(.9,.04,.07,chr,[0,.82+i*.12,4.63]);b.box(1.6,.32,.05,blk,[0,3.0,4.5]);
 b.done(BUS,INK1,[gls]);
 const sg=ctex(512,96,(x,w,h)=>{x.fillStyle='#16181c';x.fillRect(0,0,w,h);x.fillStyle='#ffd24a';x.font='900 64px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('TOWN',w/2,h/2+3);});const sm=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.28),new THREE.MeshBasicMaterial({map:sg}));sm.position.set(0,3.0,4.53);BUS.add(sm);
 const nm=ctex(512,96,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#f2c84b';x.font='italic 900 58px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('Valley Lines',w/2,h/2);});for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.6),new THREE.MeshBasicMaterial({map:nm,transparent:true}));p.position.set(s*1.285,1.15,0);p.rotation.y=s*PI/2;BUS.add(p);}
 BUS.W=[];for(const s of[-1,1])for(const z of[3.0,-3.0]){const w=G(BUS,[s*1.12,.55,z]);const wb=new Bld();wb.cyl(.55,.55,.34,blk,[0,0,0],[0,0,PI/2],22);wb.cyl(.32,.32,.36,chr,[0,0,0],[0,0,PI/2],18);for(let i=0;i<5;i++)wb.box(.37,.06,.5,C.iron,[0,0,0],[i*PI/5,0,0]);wb.done(w,INK1);BUS.W.push(w);}
 // faces at the windows (flat discs) so the bus looks full
 for(let i=0;i<5;i++){const f=new THREE.Mesh(new THREE.CircleGeometry(.2,16),LM([0xf1c9a5,0xd8a47a,0x8a5a3a,0xf6dcc4,0xc8865a][i]));f.position.set(-1.3,2.42,-3.4+i*1.6);f.rotation.y=-PI/2;BUS.add(f);}}
const busZ=t=>t<10.5?lerp(160,260,t/10.5):260+(t-10.5)*9.5;
function bus(z){BUS.visible=true;BUS.position.set(LX+.95,0,z);BUS.W.forEach(w=>w.rotation.x=z/.55);}
// ----- bus interior (far away), seats face forward (+z), the camera looks back from the front
const INX=-5000,IN=G(scene,[INX,0,0]);{const b=new Bld(),fl=GL(0x5a5e68,.6,.1),wall=GL(0xf3e6c6,.45,.05),seat=GL(0xc8282e,.4,.05),pole=GL(0xf2c030,.22,.7);
 b.box(2.6,.1,12,fl,[0,0,0]);b.box(2.6,.1,12,wall,[0,2.7,0]);for(const s of[-1,1]){b.box(.1,1.1,12,wall,[s*1.3,.55,0]);b.box(.1,.35,12,wall,[s*1.3,2.5,0]);for(let i=0;i<7;i++)b.box(.12,1.1,.1,GL(0xe8ecf0,.15,.9),[s*1.3,1.65,-5+i*1.7]);}
 for(let i=1;i<5;i++){const z=-1-i*1.6;for(const s of[-1,1]){b.box(.95,.12,.5,seat,[s*.68,.62,z]);b.box(.95,.75,.12,seat,[s*.68,1.0,z-.28]);}b.cyl(.03,.03,2.6,pole,[.12,1.35,z+.55]);}
 b.done(IN,INK1);const wc=ctex(1024,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8cc6f5');g.addColorStop(.55,'#cfe9f7');g.addColorStop(.56,'#7fb04a');g.addColorStop(1,'#5f9c36');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.fillStyle=['#3f7a2e','#5f9c36','#2f6a3a'][i%3];x.beginPath();x.arc(rnd()*w,70+rnd()*20,R(8,26),0,7);x.fill();}});
 IN.wt=[];for(const s of[-1,1]){const t2=wc.clone();t2.wrapS=THREE.RepeatWrapping;t2.needsUpdate=true;IN.wt.push(t2);const m=new THREE.Mesh(new THREE.PlaneGeometry(12,1.1),new THREE.MeshBasicMaterial({map:t2,fog:false}));m.position.set(s*1.24,1.65,0);m.rotation.y=-s*PI/2;IN.add(m);}
 const L=new THREE.PointLight(0xfff4e0,10,10,1.2);L.position.set(0,2.4,-3);IN.add(L);}
IN.visible=false;
// ----- coffee cart on the platform, a BANK across the tracks
const CART=G(scene,[-6.1,PY,22]);{const b=new Bld(),gr=GL(0x2f8f6a,.3),wd=C.wood;b.box(1.6,.95,1.2,gr,[0,.5,0]);b.box(1.7,.06,1.3,wd,[0,1.0,0]);for(const z of[-.5,.5])b.cyl(.04,.04,1.3,C.brass,[.75,1.6,z]);b.box(1.9,.1,1.5,GL(0xfff0cf,.4),[0,2.25,0],[0,0,.08]);b.cyl(.12,.1,.3,GL(0xf6f3ec,.3),[.45,1.18,-.3]);b.cyl(.12,.1,.3,GL(0xf6f3ec,.3),[.45,1.18,.15]);b.done(CART,INK1);
 const sg=ctex(512,128,(x,w,h)=>{x.fillStyle='#2f8f6a';x.fillRect(0,0,w,h);x.fillStyle='#fff8ec';x.font='900 76px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('COFFEE',w/2,h/2+4);});const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.38),new THREE.MeshBasicMaterial({map:sg}));m.position.set(.82,.55,0);m.rotation.y=PI/2;CART.add(m);}
const BX=13.5,BZ=58,BANK=G(scene,[BX,0,BZ]);{const b=new Bld();b.box(5,4.4,9,GL(0xe9dcc0,.5,.05,{map:TX.stone}),[0,2.2,0]);for(let i=0;i<4;i++)b.cyl(.22,.22,3.4,GL(0xf6f0e2,.4),[-2.7,1.9,-3.3+i*2.2]);b.box(.5,.4,9.4,GL(0xf6f0e2,.4),[-2.6,3.8,0]);
 const sh=new THREE.Shape([new THREE.Vector2(-4.9,0),new THREE.Vector2(0,1.4),new THREE.Vector2(4.9,0)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:.6,bevelEnabled:false}).translate(0,0,-.3),GL(0xf6f0e2,.4),[-2.6,4.0,0],[0,PI/2,0]);
 b.box(.1,2.2,1.6,GL(0x3a2a1a,.4),[-2.52,1.1,0]);b.box(1.2,.3,10,MAT.stone,[-2.4,.15,0]);for(const z of[-2.6,2.6])b.a(new THREE.PlaneGeometry(1.2,1.4),MAT.win,[-2.53,2.0,z],[0,-PI/2,0]);b.done(BANK,INK1);
 const sg=ctex(512,128,(x,w,h)=>{x.fillStyle='#16233f';x.fillRect(0,0,w,h);x.strokeStyle='#f2c84b';x.lineWidth=8;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#f2c84b';x.font='900 86px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('BANK',w/2,h/2+4);});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.65),new THREE.MeshBasicMaterial({map:sg}));m.position.set(-2.92,4.55,0);m.rotation.y=-PI/2;BANK.add(m);}
const SPX=8.0,SPZ=57;   // the stranger, across the tracks
// ----- thought bubbles (DOM, pinned to heads; the Mac recorder draws .bub)
const stl=document.createElement('style');stl.textContent=`.bub{position:absolute;font-family:Mont;font-weight:900;color:#15100c;background:#fff;border:7px solid #15100c;border-radius:56px;padding:22px 34px;white-space:nowrap;line-height:1.05;transform:translate(-50%,-100%);box-shadow:0 10px 0 rgba(0,0,0,.25);will-change:transform,filter,opacity}
.bub i{position:absolute;background:#fff;border:6px solid #15100c;border-radius:50%}.bub i.a{width:30px;height:30px;left:46%;bottom:-38px}.bub i.b{width:16px;height:16px;left:42%;bottom:-62px}
.bub.red{background:#ff2e4a;color:#fff}.bub.red i{background:#ff2e4a}`;document.head.appendChild(stl);
const BUBS=[];function bub(txt,size=46,o={}){const e=document.createElement('div');e.className='bub'+(o.red?' red':'');e.innerHTML=txt+'<i class="a"></i><i class="b"></i>';e.style.fontSize=size+'px';e.style.display='none';ui.appendChild(e);const B={e};BUBS.push(B);return B;}
const V3=new THREE.Vector3();
function showB(B,p,t,a,b,o={}){if(t<a||t>b)return;V3.set(p[0],p[1],p[2]).project(camera);if(V3.z>1)return;const s=pop(t,a,.25)*cl((b-t)/.15);if(s<=0)return;B.e.style.display='block';
 const w=B.e.offsetWidth*(o.sc||1)*s,x=(V3.x+1)/2*1080,y=(1-V3.y)/2*1920;B.e.style.left=cl(x,w/2+30,1050-w/2)+'px';B.e.style.top=cl(y,230,1350)+'px';
 B.e.style.transform=`translate(-50%,-100%) scale(${Math.max(s,.001)*(o.sc||1)}) rotate(${o.rot||0}deg)`;B.e.style.filter=o.blur?`blur(${o.blur}px) grayscale(${o.gray||0})`:'none';B.e.style.opacity=o.op??1;}
const B_SEAT=bub('Ugh, not this seat.',56),B_P=[bub('Is my oven on?',42),bub('Five more stops...',42),bub('I smell cows.',42)];
const B_BAR=bub('Who names a kid that?',50),B_FR=bub('Notice the shoes. NOTICE THEM.',44),B_TEA=bub('...I forgot to grade those.',48);
const CT=['LUNCH?','Rent is due!','Did I lock the door?','I need a nap','Where is my phone?!','Is that a spider?','Ugh, Mondays','Text him back','Pizza tonight?','Am I late?','My feet hurt','Call mom'];
const CB=CT.map((s,i)=>bub(s,36+(i%3)*4));
const YP=[-5.2,PY,40];   // you, in the platform crowd
const CBP=CT.map((s,i)=>{const col=i%3,row=Math.floor(i/3);return[YP[0]-1.4+col*1.4,PY+2.7+row*.62,YP[2]-2.2+((i*1.7)%4.4)];});
const B_GIRL=bub("Where's my mom?",46),B_V1=bub('The bank vault...',50),B_V2=bub('Code: 4-7-1-9',56),B_V3=bub('Tonight. Midnight.',56),B_V4=bub('I know you can hear me.',58,{red:1}),B_V5=bub("You're not the first one I've found.",46,{red:1});
const RED=document.createElement('div');RED.style.cssText='position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;background:radial-gradient(ellipse at center,rgba(255,0,40,0) 42%,rgba(200,0,30,.6) 100%);opacity:0';ui.appendChild(RED);
// platform crowd
const crowdP=t=>{const L=[[0,-3.0,36.5],[1,-6.6,37.6],[3,-6.2,43.6],[4,-5.2,47.0],[6,-3.0,49.5],[7,-6.4,34.4]];crowd(t,L,PY);};
// ----- shots
const SHOTS=[
// 1: a normal Tuesday: the country bus rolls toward us down the lane
[0,(t,d,u)=>{const z=busZ(t+3);bus(z);dust(t,LX+.95,.1,z-4.4,{w:2.2,d:1.2,vz:3,s:.9,op:.35,up:.5});const a=ss(u);CAM([LX+lerp(1.6,1.2,a),lerp(.7,.9,a),z+lerp(16,12,a)],[LX+1,1.7,z],44,{blur:12,foc:lerp(15,11,a)});}],
// 2: you sit down on the bus, next to a grumpy old man
[1.72,(t,d,u)=>{IN.visible=true;IN.wt.forEach((w,i)=>w.offset.x=(i?1:-1)*t*.25);const z0=-2.6,sit=ss((t-2.4)/1.1);
  PP(GRUMP,t,INX+.95,z0,[[1,'cross',{sit:1,eyes:'open',brow:'angry',smile:-.3}],[4.5,'cross',{sit:1,eyes:'angry',brow:'angry',smile:-.7,turn:-.4}]]);
  PP(YOU,t,INX+lerp(.1,.42,sit),z0+lerp(.6,0,sit),[[1,'down',{walk:.8,dir:0,eyes:'happy',smile:.6}],[3.5,'down',{sit:1,eyes:'happy',smile:.6,turn:.3}]]);
  PAS.forEach((p,i)=>PP(p,t,INX+(i%2?-.6:.6),z0-1.6-i*1.6,[[0,'down',{sit:1,eyes:['closed','open','smug'][i],smile:.2}]],{s:1.05}));
  showB(B_SEAT,head(GRUMP),t,4.5,6.43);const a=ss(u);CAM([INX+lerp(.3,.5,a),lerp(1.35,1.3,a),z0+lerp(4.6,3.8,a)],[INX+.55,1.15,z0],46,{blur:10,foc:lerp(4.6,3.8,a)});}],
// 3: but his mouth never moved. nobody is talking.
[6.43,(t,d,u)=>{IN.visible=true;IN.wt.forEach((w,i)=>w.offset.x=(i?1:-1)*t*.25);const z0=-2.6;
  PP(GRUMP,t,INX+.95,z0,[[6,'cross',{sit:1,eyes:'angry',brow:'angry',smile:-.7,mouth:0}]]);PP(YOU,t,INX+.42,z0,[[6,'down',{sit:1,eyes:'wide',mouthS:'O',mouth:.6,turn:.4}]]);
  PAS.forEach((p,i)=>PP(p,t,INX+(i%2?-.6:.6),z0-1.6-i*1.6,[[0,'down',{sit:1,eyes:['closed','open','smug'][i],smile:.2,mouth:0}]],{s:1.05}));
  showB(B_SEAT,head(GRUMP),t,6.0,8.2);if(t>8.42)PAS.forEach((p,i)=>showB(B_P[i],head(p),t,8.5+i*.3,11.0,{sc:.9}));
  const p=pop(t,6.6,.3),w=ss((t-8.4)/1.4);CAM([INX+lerp(.7,.2,w),lerp(1.3,1.55,w),z0+lerp(lerp(3.4,2.5,p),5.4,w)],[INX+lerp(.7,.1,w),lerp(1.2,1.1,w),z0-lerp(0,2.4,w)],lerp(40,48,w),{blur:12,foc:lerp(3,5.4,w)});}],
// 4: you're hearing their thoughts (the bus from outside, bubbles rising off its roof)
[9.95,(t,d,u)=>{const z=busZ(t);bus(z);[[-.2,-2.4],[.4,.2],[-.1,2.6]].forEach(([dx,dz],i)=>showB(B_P[i],[LX+.95+dx,3.6+(t-9.95)*.3,z+dz],t,9.95+i*.2,11.87,{sc:.85}));
  const a=ss(u);CAM([LX-5.5,lerp(2.2,3,a),z+lerp(8,5,a)],[LX+1,2.6,z],46,{blur:9,foc:9});}],
// 5: at first, it's hilarious (you laugh on the platform)
[11.87,(t,d,u)=>{PP(YOU,t,-3.6,18,[[11,'laugh',{}],[13,'cheer',{eyes:'happy',mouth:1,mouthS:'D'}]],{y:PY});const a=ss(u);CAM([lerp(-1.2,-1.4,a),2.6,lerp(21.6,20.4,a)],[-3.6,2.7,18],44,{blur:15,foc:4.1});}],
// 6: the barista thinks your name is weird
[14.03,(t,d,u)=>{CART.visible=true;PP(BAR,t,-6.2,20.9,[[13,'present',{eyes:'smug',smirk:1,prop:'cup'}]],{y:PY});
  showB(B_BAR,head(BAR),t,14.3,16.19);const a=ss(u);CAM([lerp(-3.4,-3.8,a),2.7,lerp(24.6,24.0,a)],[-6.0,2.55,20.9],46,{blur:14,foc:4});}],
// 7: your best friend is praying you notice his new shoes
[16.19,(t,d,u)=>{PP(FRD,t,-4.9,29.3,[[15,'present',{eyes:'happy',smile:1,mouthS:'D'}],[17.2,'hips',{eyes:'star',smile:1}]],{y:PY});PP(YOU,t,-2.6,29.9,[[15,'think',{eyes:'open',look:[-.4,0]}]],{y:PY});
  showB(B_FR,head(FRD),t,16.5,19.32);const f=ss((t-17.2)/1.5);CAM([lerp(-1.0,-1.6,f),lerp(2.5,1.5,f),lerp(31.9,31.6,f)],[lerp(-3.75,-4.9,f),lerp(2.35,1.3,f),29.5],46,{blur:14,foc:lerp(3.6,3.4,f)});}],
// 8: your teacher forgot to grade your test
[19.32,(t,d,u)=>{PP(TEA,t,-5.0,38.6,[[18,'hold',{prop:'clipboard',eyes:'smug',smile:.5}],[20.4,'hold',{prop:'clipboard',eyes:'wide',mouthS:'O',mouth:.5,sweat:1}]],{y:PY});PP(YOU,t,-3.1,39.8,[[18,'down',{eyes:'open',brow:'up',smile:-.2}]],{y:PY});
  showB(B_TEA,head(TEA),t,19.7,21.83);const a=ss(u);CAM([lerp(-1.3,-1.5,a),2.55,lerp(42.2,41.8,a)],[-4.1,2.4,39.2],44,{blur:14,foc:4.2});}],
// 9: then you step outside (out of the station door into the crowd)
[21.83,(t,d,u)=>{crowdP(t);const w=ss((t-21.9)/1.9);PP(YOU,t,lerp(-7.0,YP[0],w),lerp(44.2,YP[2],w),[[21,'down',{walk:1,dir:1,eyes:'happy',smile:.4}],[23.6,'down',{eyes:'open'}]],{y:PY});
  const a=ss(u);CAM([lerp(-1.6,-1.9,a),lerp(3.4,2.8,a),lerp(49,47,a)],[lerp(-6.2,YP[0],a),2.2,lerp(44,41.5,a)],46,{blur:10,foc:7});}],
// 10: a thousand thoughts hit at once: a stadium screaming inside your skull
[23.88,(t,d,u)=>{crowdP(t);PP(YOU,t,YP[0],YP[2],[[23,'down',{eyes:'wide',mouthS:'O',mouth:.5}],[26.2,'face',{eyes:'wide',sweat:1,mouthS:'teeth',mouth:.6}]],{y:PY});
  CB.forEach((B,i)=>showB(B,CBP[i],t,24.0+i*.16,29.29,{sc:1+.08*Math.sin(t*7+i),rot:((i%5)-2)*3}));
  const ang=lerp(-.3,.3,ss(u));CAM([YP[0]+2*Math.sin(ang)+.9,lerp(3.0,2.6,u),YP[2]+4.6*Math.cos(ang)],[YP[0],2.9,YP[2]],lerp(56,50,u),{blur:9,foc:4.7});SHK=t>26.2?.006+.012*cl((t-26.2)/3):.003;}],
// 11: your nose starts to bleed
[29.29,(t,d,u)=>{crowdP(t);PP(YOU,t,YP[0],YP[2],[[29,'face',{eyes:'wide',sweat:1,mouthS:'wavy',brow:'sad'}]],{y:PY});RED.style.opacity=(.45+.25*Math.sin(t*9)).toFixed(2);
  const p=pop(t,29.35,.3);CAM([YP[0]+.3,2.6,YP[2]+lerp(3.4,2.5,p)],[YP[0],2.85,YP[2]],lerp(40,36,p),{blur:20,foc:lerp(3.4,2.5,p)});SHK=.016;}],
// 12: your brain has a trick: the cocktail party effect (the rest turns to fuzz)
[31.1,(t,d,u)=>{crowdP(t);PP(YOU,t,YP[0],YP[2],[[30,'chin',{eyes:'closed',brow:'angry'}],[34.9,'chin',{eyes:'open',brow:'angry'}]],{y:PY});const f=ss((t-35.2)/3.5);
  CB.forEach((B,i)=>showB(B,CBP[i],t,31.0,39.6,{blur:f*7,gray:f,op:1-.55*f,sc:1-.15*f}));const a=ss(u);CAM([YP[0]+lerp(1.1,.8,a),lerp(3.0,2.8,a),YP[2]+lerp(4.8,4.3,a)],[YP[0],2.95,YP[2]],56,{blur:9,foc:4.6});}],
// 13: so you practice. tune out the crowd. tune in one mind: a lost little girl
[39.6,(t,d,u)=>{crowdP(t);const gp=[YP[0]+1.3,YP[2]-.6];PP(GIRL,t,gp[0],gp[1],[[39,'face',{eyes:'sad',tears:.8,mouthS:'wavy'}]],{y:PY,s:.95});
  PP(YOU,t,YP[0],YP[2],[[39,'chin',{eyes:'closed',brow:'angry'}],[42.4,'down',{eyes:'open',turn:.6,look:[.5,-.2]}]],{y:PY});
  CB.forEach((B,i)=>showB(B,CBP[i],t,39.0,42.13,{blur:7,gray:1,op:.45*cl((42.13-t)/1)}));showB(B_GIRL,head(GIRL),t,42.4,44.69);
  const a=ss(u);CAM([YP[0]+lerp(.6,1.2,a),2.5,YP[2]+lerp(4.9,4.2,a)],[YP[0]+lerp(.3,.9,a),2.2,YP[2]-.3],50,{blur:12,foc:4.5});}],
// 14: that's when you hear him: a man across the tracks, a bank vault, a code, a time
[44.69,(t,d,u)=>{PP(YOU,t,-2.5,SPZ+.5,[[44,'down',{eyes:'open',brow:'up',turn:.7}]],{y:PY});PP(STR,t,SPX,SPZ,[[44,'chin',{eyes:'smug',look:[.3,.3]}]]);
  showB(B_V1,head(STR),t,46.5,49.4);showB(B_V2,head(STR),t,49.6,51.0);showB(B_V3,head(STR),t,51.0,53.98);
  const a=ss(u);CAM([lerp(-4.2,-3.4,a),2.75,lerp(SPZ+3.4,SPZ+2.2,a)],[lerp(2,SPX,a),lerp(2.3,1.9,a),SPZ],lerp(46,24,a),{blur:7,foc:lerp(7,11.6,a)});}],
// 15: you freeze. a train thunders between you. then his eyes snap straight to yours
[53.98,(t,d,u)=>{const z=lerp(SPZ-60,SPZ+70,(t-53.98)/2.3);if(t<56.3){train(A,z);steam(0,t,q=>lerp(SPZ-60,SPZ+70,(q-53.98)/2.3));}const snap=t>56.0;
  PP(STR,t,SPX,SPZ,[[53,'chin',{eyes:'smug',look:[.3,.3]}],[56,'down',{eyes:'open',look:[0,0],smile:0,brow:'angry'}]]);
  const p=pop(t,56.0,.22);CAM([lerp(-1.6,SPX-1.4,p),lerp(2.2,1.8,p),SPZ+lerp(4.2,4.4,p)],[SPX,lerp(1.9,1.75,p),SPZ],lerp(30,30,p),{blur:14,foc:lerp(10,4.6,p)});SHK=t<56.3?.012:t<56.5?.02:0;}],
// 16: a new thought fills your head, loud and clear: "I know you can hear me."
[57.79,(t,d,u)=>{PP(YOU,t,-2.5,SPZ+.5,[[57,'scared',{eyes:'wide',sweat:1,mouthS:'O',mouth:.5}]],{y:PY});showB(B_V4,head(YOU,.4),t,61.2,63.29,{sc:1.02});
  const a=ss(u);CAM([-1.2,2.75,SPZ+lerp(4.2,2.6,a)],[-2.5,2.7,SPZ+.5],lerp(42,34,a),{blur:16,foc:lerp(3.9,2.4,a)});RED.style.opacity=t>61.2?'.3':'0';}],
// 17: he smiles: "You're not the first one I've found."
[63.29,(t,d,u)=>{PP(STR,t,SPX,SPZ,[[63,'down',{eyes:'smug',smirk:1,smile:.6}],[64.4,'point',{eyes:'smug',smirk:1,smile:.6}]]);showB(B_V5,head(STR),t,64.4,66.59);
  const a=ss(u);CAM([SPX-1.2,1.8,SPZ+lerp(4.2,4.8,a)],[SPX,1.75,SPZ],32,{blur:18,foc:lerp(4.4,5,a)});}],
// 18: so what would you do? run, or follow him? (sunset, wide across the tracks)
[66.59,(t,d,u)=>{EVE=1;PP(YOU,t,-2.5,SPZ+.5,[[66,'scared',{eyes:'wide',sweat:1}]],{y:PY});PP(STR,t,SPX,SPZ,[[66,'down',{eyes:'smug',smirk:1,smile:.6}]]);
  const a=ss(u);CAM([lerp(-4.2,-4.8,a),lerp(2.8,3.2,a),SPZ+lerp(2.2,2.8,a)],[lerp(3,SPX,a),1.9,SPZ],lerp(46,36,a),{blur:8,foc:lerp(7,13,a)});}],
];
let EVE=0;const FIN=71.7,CUTS=SHOTS.map(s=>s[0]).slice(1);
// ----- captions + labels
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:"]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/thoughts|hilarious|thousand|bleed|cocktail|fuzz|vault|Midnight|hear|first|part/i;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:80%;font-size:76px;-webkit-text-stroke:12px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(t>=71.3)c=PHR[PHR.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;
 capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('COCKTAIL PARTY EFFECT',50,12,56,31.9,39.5,1);label('PART 2?',50,14,96,68.2,71.7,1);
const HIDE=[BUS,IN,CART,A.l,...A.c,SC,SY,SB,...B.c,B.l,YARD];
function update(t){
  for(const g of HIDE)g.visible=false;CART.visible=false;for(const p of[...ALLP,...Object.values(P)])p.g.visible=false;EX.forEach(e=>{e.g.visible=false;e.g.position.y=0;});SHP.forEach(g=>g.visible=false);for(const a of[STM[0],STM[1],DST,SPK])a.forEach(s=>s.visible=false);
  BUBS.forEach(B=>B.e.style.display='none');RED.style.opacity='0';
  let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0])i++;const a=SHOTS[i][0],b=i+1<SHOTS.length?SHOTS[i+1][0]:FIN;EVE=0;SHK=0;
  SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();BUBS.forEach(B=>B.e.style.display='none');SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));
  CART.visible=i>=5&&i<=12;BANK.visible=true;mood(EVE?'eve':'day');scene.fog.far=420;
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  const inside=IN.visible;camera.updateMatrixWorld();world();TILES.forEach(T=>T.g.visible=!inside);STNS.forEach(s=>s.g.visible=!inside&&Math.abs(s.n*TL+40-camera.position.z)<420);LANE.visible=!inside;BANK.visible=!inside;
  const d=new THREE.Vector3();camera.getWorldDirection(d);const tx=camera.position.x+d.x*10,tz=camera.position.z+d.z*10;const sd=EVE?[-24,15,-30]:[-24,34,22];const big=camera.position.y>9?60:24;const sc=sun.shadow.camera;if(sc.right!==big){sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.far=big>30?300:130;sc.updateProjectionMatrix();}sun.position.set(tx+sd[0],sd[1],tz+sd[2]);sun.target.position.set(tx,0,tz);
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*cl((o.b-t)/.12);o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
  const fd=document.getElementById('fade');if(fd)fd.style.opacity=0;
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[4.5,'pop'],[8.5,'pop'],[8.8,'pop'],[9.1,'pop'],[14.3,'pop'],[16.5,'pop'],[19.7,'pop'],...[24.0,24.5,25.0,25.5,26.0,26.5].map(x=>[x,'pop']),[29.35,'thud'],[35.2,'sparkle'],[42.4,'ding'],[46.5,'pop'],[49.6,'pop'],[51.0,'pop'],[54.4,'creak'],[56.0,'thud'],[61.2,'thud'],[64.4,'pop']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
