// ===== WHAT IF YOU COULD HEAR EVERYONE'S THOUGHTS? part 1 (Dec 17, remake). Train engine (work/slip + puppets).
// Star prop: a glossy red country bus you can see into. World: tree-lined lane, the station (platform = inside, forecourt = outside),
// a bank across the street. Thought bubbles are DOM .bub cards (the Mac recorder draws them). Sunset for the last act.
const ui=document.getElementById('ui');
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
// ----- cast
const YOU=pup({coat:'#d8322a',hood:1,strings:1,kangaroo:1,hairS:'spiky',hair:'#2a1a12',glove:'#ffffff',boot:'#f2f2f2',stitch:1});
const GRUMP=pup({...OUTFIT.forger,coat:'#7a6a4a',tie:'#3a5a2a',hair:'#e9e5dc',must:'#e9e5dc',glasses:1,browAlways:1});
const BAR=pup({...OUTFIT.baker,coat:'#2f8f6a',stripes:undefined,apron:'#6b3a22',cap:'ball',capC:'#2f8f6a',must:undefined});
const FRD=pup({...OUTFIT.hoodie,coat:'#2fa65a',hairS:'short',hair:'#1a1210',boot:'#ffd23a'});
const TEA=pup({...OUTFIT.businesswoman,coat:'#8a3a5a',glasses:1});
const STR=pup({...OUTFIT.forger,coat:'#17171d',shirt:'#f4efe4',tie:'#c1121f',pocketSq:'#c1121f',buttons:'#0c0c10',hairS:'side',hair:'#0e0e12',glasses:0,glove:'#0e0e12',boot:'#0e0e12'});
const PAS=[pup(OUTFIT.oldwoman),pup(OUTFIT.farmer),pup(OUTFIT.nurse)];
const ALLP=[YOU,GRUMP,BAR,FRD,TEA,STR,...PAS];
const PS=new Map();const PP=(p,t,x,z,beats,o={})=>{const s=o.s||1.1;pput(p,x,z,{y:o.y||0,s,flip:o.flip,yaw:o.yaw});PS.set(p,s);prun(p,t,beats,{});};
const top=(p,dy=.12)=>[p.g.position.x,p.g.position.y+p.HT*(PS.get(p)||1.1)*.93+dy,p.g.position.z];
const HC=(y,s=1.1)=>y+1.9*s*.655;   // head centre height of a standing puppet
const PY=1.1,GY=.07;              // platform top, forecourt top
const LX=-18.5;                   // street centre line
// ----- clear instanced scenery off the street and the bank plot (every tile)
for(const T of TILES)for(const par of[T.g,T.L])par.children.forEach(m=>{if(!m.isInstancedMesh)return;const M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();let ch=0;
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);M.decompose(p,q,s);if((p.x>-21.6&&p.x<-15.6)||(p.x>-31&&p.x<-21.5&&p.z>10&&p.z<38)){M.compose(p,q,new THREE.Vector3(1e-4,1e-4,1e-4));m.setMatrixAt(i,M);ch=1;}}if(ch){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();}});
// ----- the street
{const tc=ctex(256,256,(x,w,h)=>{x.fillStyle='#4b4e56';x.fillRect(0,0,w,h);for(let i=0;i<1800;i++){x.fillStyle=`rgba(${rnd()<.5?18:160},${rnd()<.5?18:160},${rnd()<.5?22:170},.16)`;x.fillRect(rnd()*w,rnd()*h,2,2);}x.fillStyle='#f6f0dc';x.fillRect(w/2-4,0,8,h*.55);x.fillStyle='#e9dfc6';x.fillRect(0,0,9,h);x.fillRect(w-9,0,9,h);});
 const m=add(scene,new THREE.PlaneGeometry(5,1600),LM(0xffffff,{map:rep(tc,1,260)}),[LX,.085,560]);m.rotation.x=-PI/2;m.receiveShadow=true;}
// ----- station 0: move its back trees across the street, add a west front (plinth, steps, door, awning, windows), a pavement
const ST0=STNS[0].g;ST0.children.forEach(m=>{if(m.isMesh&&m.material&&m.material.map===TX.leaf){m.position.x-=13.5;if(m.position.z>13&&m.position.z<37)m.visible=false;}});
{const b=new Bld(),bw=LM(0xffffff,{map:rep(TX.brick,3,1)}),wh=LM(0xfff8e6),gr=LM(0x1f6b45),st=MAT.stone,fl=new Bld();
 b.box(5,.92,20,LM(0xffffff,{map:rep(TX.brick,3,.3)}),[-10,.46,40]);for(let i=0;i<4;i++)b.box(.38,.25,3.2-i*.2,st,[-12.7-i*.38,.82-i*.25+.0,40]);
 b.box(.14,2.5,1.7,gr,[-12.56,2.25,40]);b.box(.16,2.7,.16,wh,[-12.57,2.3,39.1]);b.box(.16,2.7,.16,wh,[-12.57,2.3,40.9]);b.box(.16,.16,2,wh,[-12.57,3.62,40]);b.sph(.07,C.brass,[-12.66,2.2,40.6]);
 b.box(1.5,.1,3,gr,[-13.2,3.95,40],[0,0,.22]);for(let i=0;i<12;i++)b.a(new THREE.ConeGeometry(.16,.3,4),i%2?wh:gr,[-13.92,3.66,38.62+i*.25],[PI,PI/4,0],[1,1,.7]);
 for(const z of[33.5,46.5]){b.a(new THREE.PlaneGeometry(1.7,1.7),MAT.win,[-12.53,3.0,z],[0,-PI/2,0]);b.box(.3,.35,1.8,LM(0x8a4a2a),[-12.66,1.95,z]);for(let q=0;q<9;q++)fl.sph(.13,[LM1.r,LM1.y,LM1.p][q%3],[-12.7,2.22+R(0,.12),z-.75+q*.19]);}
 for(const z of[36.6,43.4]){b.cyl(.05,.07,2.6,GL(0x1f6b45,.4),[-13.0,2.3,z]);b.box(.4,.5,.4,C.lamp2,[-13.0,3.8,z]);b.a(new THREE.ConeGeometry(.36,.3,4),gr,[-13.0,4.2,z],[0,PI/4,0]);}
 b.box(2.3,.14,56,st,[-22.2,.07,40]);b.done(ST0,INK1);fl.done(ST0,null);}
// ----- the bus: hollow, open windows, seats, chrome, lettering (local +z = forward)
const BUS=G(scene);{const b=new Bld(),red=GL(0xc8282e,.24,.1),crm=GL(0xf6e9c8,.3,.05),chr=GL(0xe8ecf0,.15,.9),blk=C.black,fl=GL(0x4a4d55,.6,.1),seat=GL(0x2f6fb0,.4,.05),inn=GL(0xefe3c4,.5,.05);
 for(const s of[-1,1]){b.box(.08,1.3,9.2,red,[s*1.21,1.05,0]);b.box(.05,.72,9.0,inn,[s*1.15,1.36,0]);b.box(.05,.07,9.24,chr,[s*1.26,1.72,0]);b.box(.05,.06,9.24,chr,[s*1.26,.6,0]);b.box(.05,.3,9.24,crm,[s*1.26,1.2,0]);
  for(let i=0;i<9;i++)b.box(.1,1.28,.12,crm,[s*1.2,2.34,Math.min(4.5,-4.5+i*1.15)]);}
 b.box(2.5,1.3,.08,red,[0,1.05,4.56]);b.box(2.5,1.3,.08,red,[0,1.05,-4.56]);b.box(2.5,1.28,.08,crm,[0,2.34,-4.56]);b.box(2.34,.1,9.1,fl,[0,.95,0]);b.box(2.5,.2,9.2,red,[0,.5,0]);
 b.box(2.56,.22,9.3,crm,[0,3.08,0]);b.box(2.3,.14,8.9,crm,[0,3.25,0]);b.box(2.3,.5,.1,blk,[0,1.35,4.45]);b.cyl(.2,.2,.05,blk,[-.55,1.75,4.2],[1.1,0,0],16);
 for(const z of[1.85,.7,-.45,-1.6,-2.75])for(const s of[-1,1]){b.box(.98,.14,.5,seat,[s*.6,1.5,z]);b.box(.98,.62,.1,seat,[s*.6,1.86,z-.3]);b.box(.98,.06,.12,chr,[s*.6,2.19,z-.3]);}
 b.box(1.0,.14,.5,seat,[-.6,1.5,3.6]);b.box(1.0,.62,.1,seat,[-.6,1.86,3.3]);
 b.box(2.66,.24,.24,chr,[0,.5,4.68]);b.box(2.66,.24,.24,chr,[0,.5,-4.68]);b.box(1.1,.56,.06,blk,[0,1.05,4.62]);for(let i=0;i<4;i++)b.box(1.0,.045,.07,chr,[0,.86+i*.13,4.64]);
 for(const s of[-1,1]){b.cyl(.22,.22,.08,chr,[s*.88,1.1,4.62],[PI/2,0,0],20);b.cyl(.17,.17,.1,C.lamp,[s*.88,1.1,4.64],[PI/2,0,0],20);b.box(.24,.16,.06,GL(0xd01818,.3),[s*.92,1.0,-4.62]);b.cyl(.03,.03,.5,chr,[s*1.36,2.0,4.3],[0,0,s*.6]);b.box(.05,.34,.22,chr,[s*1.52,2.25,4.3]);}
 b.box(1.7,.36,.08,blk,[0,3.1,4.62]);b.done(BUS,INK1);
 const sg=ctex(512,96,(x,w,h)=>{x.fillStyle='#16181c';x.fillRect(0,0,w,h);x.fillStyle='#ffd24a';x.font='900 64px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('7  TOWN',w/2,h/2+3);});const sm=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.3),new THREE.MeshBasicMaterial({map:sg}));sm.position.set(0,3.1,4.67);BUS.add(sm);
 const nm=ctex(512,96,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#f2c84b';x.font='italic 900 60px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('Valley Lines',w/2,h/2);});for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.6),new THREE.MeshBasicMaterial({map:nm,transparent:true}));p.position.set(s*1.262,.92,-.4);p.rotation.y=s*PI/2;BUS.add(p);}
 BUS.W=[];for(const s of[-1,1])for(const z of[3.0,-3.0]){const w=G(BUS,[s*1.1,.56,z]);const wb=new Bld();wb.cyl(.56,.56,.36,blk,[0,0,0],[0,0,PI/2],22);wb.cyl(.33,.33,.38,chr,[0,0,0],[0,0,PI/2],18);for(let i=0;i<5;i++)wb.box(.39,.07,.52,C.iron,[0,0,0],[i*PI/5,0,0]);wb.done(w,INK1);BUS.W.push(w);}}
function bus(z){BUS.visible=true;BUS.position.set(LX,0,z);BUS.W.forEach(w=>w.rotation.x=z/.56);}
const bz=t=>300+14*t;
const BL=(z,x,y,zz)=>[LX+x,y,z+zz];
// people on the bus (hero at the east window, the grump beside him)
function riders(t,z,o={}){
  if(!o.noHero)PP(GRUMP,t,LX+.22,z+1.85,o.g||[[0,'cross',{sit:1,eyes:'open',brow:'angry',smile:-.4}]],{y:1,s:.95});
  if(!o.noHero)PP(YOU,t,LX+.86,z+1.87,o.y||[[0,'down',{sit:1,eyes:'happy',smile:.6}]],{y:1,s:.95});
  PP(PAS[0],t,LX-.86,z+.7,[[0,'down',{sit:1,eyes:'closed',smile:.2}]],{y:1,s:.95});PP(PAS[1],t,LX-.86,z-1.6,[[0,'down',{sit:1,eyes:'open',smile:0}]],{y:1,s:.95});PP(PAS[2],t,LX+.86,z-.45,[[0,'down',{sit:1,eyes:'smug',smile:.3}]],{y:1,s:.95});
  if(o.driver)PP(P.driver,t,LX-.55,z+3.62,[[0,'hold',{sit:1,eyes:'open',smile:.3}]],{y:1,s:.95});}
// ----- coffee cart (platform), bank (across the street)
const CART=G(scene,[-5.6,PY,40.4]);{const b=new Bld(),gr=GL(0x2f8f6a,.3),wd=C.wood;b.box(1.5,1.0,2.0,gr,[0,.5,0]);b.box(1.6,.07,2.1,wd,[0,1.03,0]);for(const z of[-.95,.95])b.cyl(.04,.04,1.35,C.brass,[.68,1.7,z]);b.box(1.9,.1,2.4,GL(0xfff0cf,.4),[.1,2.42,0],[0,0,.08]);for(let i=0;i<10;i++)b.a(new THREE.ConeGeometry(.14,.26,4),i%2?LM(0xfff8e6):gr,[1.02,2.2,-1.08+i*.24],[PI,PI/4,0],[1,1,.7]);
 for(const z of[-.7,-.45])b.cyl(.1,.08,.24,GL(0xf6f3ec,.3),[.45,1.18,z]);b.box(.5,.45,.4,GL(0xc8ced6,.2,.8),[.35,1.3,.6]);b.cyl(.05,.05,.2,C.black,[.35,1.6,.6]);b.done(CART,INK1);
 const sg=ctex(512,128,(x,w,h)=>{x.fillStyle='#2f8f6a';x.fillRect(0,0,w,h);x.strokeStyle='#fff8ec';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#fff8ec';x.font='900 76px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('COFFEE',w/2,h/2+4);});const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.42),new THREE.MeshBasicMaterial({map:sg}));m.position.set(.76,.55,0);m.rotation.y=PI/2;CART.add(m);}
const BZ=24.6,BANK=G(scene,[-26.3,0,BZ]);BANK.rotation.y=PI;{const b=new Bld(),st=GL(0xf6f0e2,.4);b.box(5,4.4,9,GL(0xe9dcc0,.5,.05,{map:TX.stone}),[0,2.2,0]);for(let i=0;i<4;i++){b.cyl(.24,.24,3.3,st,[-2.75,1.95,-3.3+i*2.2],[0,0,0],16);b.box(.62,.16,.62,st,[-2.75,3.66,-3.3+i*2.2]);b.box(.62,.2,.62,st,[-2.75,.3,-3.3+i*2.2]);}b.box(.7,.7,9.5,st,[-2.7,4.1,0]);
 const sh=new THREE.Shape([new THREE.Vector2(-4.9,0),new THREE.Vector2(0,1.5),new THREE.Vector2(4.9,0)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:false}).translate(0,0,-.35),st,[-2.7,4.45,0],[0,PI/2,0]);
 b.box(.1,2.3,1.7,GL(0xb9824c,.35),[-2.52,1.35,0]);b.box(.12,2.3,.06,GL(0x6b4423,.4),[-2.53,1.35,0]);b.sph(.07,C.brass,[-2.6,1.3,.5]);b.box(1.3,.2,10,MAT.stone,[-2.5,.1,0]);for(const z of[-2.3,2.3])b.a(new THREE.PlaneGeometry(1.2,1.5),MAT.win,[-2.53,2.1,z],[0,-PI/2,0]);b.done(BANK,INK1);
 const sg=ctex(512,128,(x,w,h)=>{x.fillStyle='#16233f';x.fillRect(0,0,w,h);x.strokeStyle='#f2c84b';x.lineWidth=8;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#f2c84b';x.font='900 90px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('BANK',w/2,h/2+5);});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(2.7,.66),new THREE.MeshBasicMaterial({map:sg}));m.position.set(-3.07,4.1,0);m.rotation.y=-PI/2;BANK.add(m);}
const HP=[-13.5,GY,BZ],SP=[-22.2,.14,BZ];   // you in the crowd; the stranger under the bank sign
// nosebleed (a red drip under the nose, placed in front of the face)
const BLOOD=G(scene);{const m=new THREE.MeshBasicMaterial({color:0xc1121f});add(BLOOD,new THREE.CapsuleGeometry(.013,.07,4,8),m,[0,-.035,0]);add(BLOOD,new THREE.SphereGeometry(.022,10,8),m,[0,-.085,0]);}
// ----- thought bubbles
const stl=document.createElement('style');stl.textContent=`.bub{position:absolute;font-family:Mont;font-weight:900;color:#15100c;background:#fff;border:7px solid #15100c;border-radius:56px;padding:22px 34px;white-space:nowrap;text-align:center;line-height:1.05;transform:translate(-50%,-100%);box-shadow:0 10px 0 rgba(0,0,0,.25)}
.bub i{position:absolute;background:#fff;border:6px solid #15100c;border-radius:50%}.bub i.a{width:30px;height:30px;left:46%;bottom:-38px}.bub i.b{width:16px;height:16px;left:42%;bottom:-62px}
.bub.red{background:#e01e37;color:#fff}.bub.red i{background:#e01e37}.bub.hot{background:#ffe14a}.bub.hot i{background:#ffe14a}`;document.head.appendChild(stl);
const BUBS=[];function bub(txt,size=46,o={}){const e=document.createElement('div');e.className='bub'+(o.red?' red':'')+(o.hot?' hot':'');e.innerHTML=txt+'<i class="a"></i><i class="b"></i>';e.style.fontSize=size+'px';e.style.display='none';ui.appendChild(e);const B={e};BUBS.push(B);return B;}
function drawB(B,x,y,s,o){B.e.style.display='block';B.e.style.left=x+'px';B.e.style.top=y+'px';B.e.style.transform=`translate(-50%,-100%) scale(${Math.max(s,.001)*(o.sc||1)}) rotate(${o.rot||0}deg)`;B.e.style.filter=o.blur?`blur(${o.blur}px) grayscale(${o.gray||0})`:'none';B.e.style.opacity=o.op??1;}
const V3=new THREE.Vector3();
function showB(B,p,t,a,b,o={}){if(t<a||t>b)return;V3.set(p[0],p[1],p[2]).project(camera);if(V3.z>1)return;const s=pop(t,a,.25)*cl((b-t)/.15);if(s<=0)return;B.e.style.display='block';const w=B.e.offsetWidth*(o.sc||1);drawB(B,cl((V3.x+1)/2*1080,w/2+34,1046-w/2),cl((1-V3.y)/2*1920,(o.ymin||250),1380),s,o);}
function showS(B,x,y,t,a,b,o={}){if(t<a||t>b)return;const s=pop(t,a,.22)*cl((b-t)/.15);if(s>0)drawB(B,x,y,s,o);}
const B_SEAT=bub('Ugh, not this seat.',58),B_P=[bub('Is my oven on?',44),bub('I smell cows.',44),bub('Five more stops...',44)];
const B_BAR=bub('Who names a kid that?',52),B_FR=bub('Notice the shoes.<br>NOTICE THEM.',50),B_TEA=bub('...I forgot to grade those.',46);
const CT=['LUNCH?','Rent is due!','Did I lock up?','I need a nap','A spider?!','Call mom','Ugh, Mondays','Pizza tonight?'];
const CB=CT.map((s,i)=>bub(s,i===5?52:48,{hot:i===5}));
const CSLOT=[[290,390],[790,450],[300,560],[800,620],[280,730],[790,790],[300,900],[810,960]];
const CT2=['Late!','Ugh.','Taxes...','Ow.','Hm?','Bills!'],CB2=CT2.map(s=>bub(s,34));
const CSLOT2=[[545,300],[150,1090],[930,1130],[170,1260],[915,1300],[545,505]];
const B_SHEEP=bub('Grass. Grass. GRASS.',52),B_V1=bub('The bank vault...',52),B_V2=bub('Code: 4-7-1-9',58),B_V2b=bub('And a time...',52),B_V3=bub('Tonight. Midnight.',58),B_V4=bub('I know you<br>can hear me.',76,{red:1}),B_V5=bub("You're not the first<br>one I've found.",58,{red:1});
// ----- camera helper: a level camera d metres from P at angle ang (0 = +z side, PI/2 = +x side); P lands at height fraction frac of the frame
function camAt(Pt,d,ang,fov,frac,o={}){const H=2*d*Math.tan(fov*PI/360),ay=Pt[1]+(frac-.5)*H;CAM([Pt[0]+Math.sin(ang)*d+(o.dx||0),ay+(o.dy||0),Pt[2]+Math.cos(ang)*d],[Pt[0]+(o.lx||0),ay,Pt[2]+(o.lz||0)],fov,{blur:o.blur??14,foc:o.foc||d});}
// forecourt crowd (extras are EX from the shared cast)
const CROWD=[[0,-15.3,23.0],[1,-15.7,26.4],[6,-15.9,21.0],[7,-16.0,28.4],[2,-15.6,19.2],[3,-15.4,30.2]];
const crowdF=t=>crowd(t,CROWD,GY);
let EVE=0,TINT=null;
// ----- shots
const SHOTS=[
// 1 "It's a normal Tuesday." the bus charges down the lane, right past the lens
[0,(t,d,u)=>{const z=bz(t),cz=bz(1.02);bus(z);riders(t,z,{driver:1});dust(t,LX,.1,z-5,{w:2.4,d:1.4,vz:4,s:1.1,op:.4,up:.6});CAM([LX+2.25,.62,cz+4.6],[LX+.3,lerp(1.9,1.3,ss(u)),z+2],lerp(52,58,u),{blur:9,foc:Math.max(2.5,Math.abs(cz+4.6-z-2))});SHK=cl(1-Math.abs(t-1.0)/.5)*.03;}],
// 2 "You sit down on the bus, and the man next to you says, 'Ugh, not this seat.'"
[1.72,(t,d,u)=>{const z=bz(t);bus(z);riders(t,z,{y:[[1.5,'wave',{eyes:'happy',smile:.8,mouthS:'D',mouth:.5}],[2.25,'down',{sit:1,eyes:'happy',smile:.7}],[3.6,'down',{sit:1,eyes:'happy',smile:.7,look:[-.5,0]}]],g:[[1.5,'cross',{sit:1,eyes:'open',brow:'angry',smile:-.3,look:[.5,0]}],[3.9,'cross',{sit:1,eyes:'angry',brow:'angry',smile:-.8,look:[.6,0]}]]});
  showB(B_SEAT,[LX+.22,2.9,z+1.85],t,4.83,6.43,{ymin:330});const a=ss(u);CAM(BL(z,lerp(.75,.56,a),lerp(2.45,2.4,a),lerp(4.4,4.05,a)),BL(z,.54,2.08,1.85),lerp(50,44,a),{blur:13,foc:lerp(2.55,2.2,a)});}],
// 3 "But his mouth never moved. Nobody is talking." close on the grump, then swing down the bus
[6.43,(t,d,u)=>{const z=bz(t);bus(z);riders(t,z,{y:[[6,'down',{sit:1,eyes:'wide',mouthS:'O',mouth:.5,look:[-.6,0]}]],g:[[6,'cross',{sit:1,eyes:'angry',brow:'angry',smile:-.8,mouth:0}]]});
  const w=ss((t-8.3)/.9);showS(B_SEAT,540,420,t,6.0,8.2);
  showS(B_P[0],330,520,t,8.75,9.95);showS(B_P[1],730,680,t,9.0,9.95);showS(B_P[2],430,860,t,9.25,9.95,{sc:.92});
  const p=pop(t,6.5,.3);CAM(BL(z,lerp(lerp(.45,.3,p),1.0,w),lerp(2.3,2.45,w),lerp(lerp(3.9,3.5,p),4.2,w)),BL(z,lerp(.24,-.5,w),lerp(2.0,2.05,w),lerp(1.85,-.6,w)),lerp(lerp(42,36,p),50,w),{blur:13,foc:lerp(1.7,4,w)});}],
// 4 "You're hearing their thoughts. At first, it's hilarious." outside, tracking beside your window
[9.95,(t,d,u)=>{const z=bz(t);bus(z);riders(t,z,{driver:1,y:[[9,'down',{sit:1,eyes:'wide',mouthS:'O',mouth:.4}],[11.6,'laugh',{sit:1}]]});dust(t,LX,.1,z-5,{w:2.4,d:1.4,vz:4,s:1.1,op:.4,up:.6});
  showS(B_P[0],320,420,t,10.1,11.8);showS(B_P[1],700,330,t,10.35,11.8);showS(B_P[2],560,560,t,10.6,11.8,{sc:.92});
  const p=pop(t,11.87,.35),a=ss(cl((t-9.95)/1.9));CAM(BL(z,lerp(lerp(4.8,4.3,a),3.6,p),lerp(lerp(1.9,2.05,a),2.25,p),1.87+lerp(lerp(1.5,1.1,a),.25,p)),BL(z,.86,lerp(2.6,2.0,p),lerp(1.75,1.87,p)),lerp(44,30,p),{blur:11,foc:lerp(4.2,2.8,p)});SHK=.006;}],
// 5 "The barista thinks your name is weird."
[14.03,(t,d,u)=>{CART.visible=true;PP(BAR,t,-6.45,40.4,[[13,'hips',{eyes:'happy',smile:.8}],[14.7,'cross',{eyes:'smug',smirk:1,brows:.5,look:[.4,.3]}]],{y:PY,s:1.1});showB(B_BAR,top(BAR),t,14.5,16.19);
  const a=ss(u);camAt([-6.2,HC(PY),40.4],lerp(3.8,3.3,a),PI/2-.06,40,.52,{blur:14});}],
// 6 "Your best friend is praying you notice his new shoes."
[16.19,(t,d,u)=>{const fx=-4.9,fz=30;PP(FRD,t,fx,fz,[[15,'present',{eyes:'happy',smile:1,mouthS:'D',mouth:.4}],[17.3,'hips',{eyes:'star',smile:1}]],{y:PY,s:1.1});const f=ss((t-17.55)/.9);
  if(f<.5)showB(B_FR,top(FRD),t,16.6,19.32,{ymin:420});else showS(B_FR,540,560,t,16.6,19.32);
  CAM([fx+lerp(2.9,1.9,f),lerp(HC(PY)+.05,PY+.5,f),fz+.4],[fx,lerp(HC(PY)+.15,PY+.3,f),fz],lerp(44,26,f),{blur:14,foc:lerp(2.9,2.0,f)});}],
// 7 "Your teacher forgot to grade your test."
[19.32,(t,d,u)=>{PP(TEA,t,-4.9,45,[[18,'hold',{prop:'clipboard',eyes:'smug',smile:.5}],[20.0,'hold',{prop:'clipboard',eyes:'wide',mouthS:'wavy',sweat:1,look:[.5,.2]}]],{y:PY,s:1.1});showB(B_TEA,top(TEA),t,19.75,21.83);
  const a=ss(u);camAt([-4.9,HC(PY),45],lerp(3.3,2.8,a),PI/2+.28,42,.5,{blur:14});}],
// 8 "Then you step outside." out of the station door, down the steps, into the forecourt
[21.83,(t,d,u)=>{const w=ss((t-21.9)/1.7),x=lerp(-12.75,-15.2,w),y=x>-12.9?PY:x>-14.2?lerp(PY,GY,(-12.9-x)/1.3):GY;
  PP(YOU,t,x,40,[[21,'down',{walk:1,dir:0,eyes:'happy',smile:.6}],[23.5,'down',{eyes:'open',smile:.2}]],{y,s:1.1});pidle(EX[3],t,-16.2,38.1,{y:GY,ph:1});pidle(EX[1],t,-16.4,42.1,{y:GY,ph:2});
  const a=ss(u);CAM([lerp(-20.4,-19.8,a),lerp(1.4,1.5,a),40.5],[lerp(-13,-14.6,a),lerp(2.6,1.9,a),40],46,{blur:11,foc:lerp(7,4.6,a)});}],
// 9 "A thousand thoughts hit at once. It's like a stadium screaming inside your skull."
[23.88,(t,d,u)=>{crowdF(t);PP(STR,t,SP[0],SP[2]+1.6,[[0,'down',{eyes:'smug'}]],{y:SP[1],s:1.1});
  PP(YOU,t,HP[0],HP[2],[[23,'down',{eyes:'wide',mouthS:'O',mouth:.4,look:[0,-.5]}],[26.1,'face',{eyes:'wide',sweat:1,mouthS:'teeth',mouth:.6}],[27.9,'scared',{eyes:'closed',sweat:1,mouthS:'wavy'}]],{y:GY,s:1.1});
  CB.forEach((B,i)=>showS(B,...CSLOT[i],t,24.0+i*.2,29.29,{sc:1+(t>26.1?.07:.03)*Math.sin(t*9+i*2),rot:((i%4)-1.5)*2.2}));if(t>26.1)CB2.forEach((B,i)=>showS(B,...CSLOT2[i],t,26.2+i*.28,29.29,{sc:1+.1*Math.sin(t*11+i),rot:((i%3)-1)*5}));
  const a=ss(u);camAt([HP[0],HC(GY),HP[2]],lerp(5.6,4.9,a),PI/2+lerp(-.16,.14,a),lerp(50,46,a),.635,{blur:10});SHK=t>26.1?.008+.016*cl((t-26.1)/3):.003;}],
// 10 "Your nose starts to bleed."
[29.29,(t,d,u)=>{crowdF(t);PP(YOU,t,HP[0],HP[2],[[29,'face',{eyes:'wide',sweat:1,mouthS:'wavy',brow:'sad'}]],{y:GY,s:1.1});
  const g=ss((t-29.75)/.9);BLOOD.visible=t>29.7;BLOOD.position.set(HP[0]+.06,HC(GY)-.085,HP[2]);BLOOD.scale.set(1,.3+1.0*g,1);TINT=[1.18+.08*Math.sin(t*10),.86,.86];
  const p=pop(t,29.33,.3);camAt([HP[0],HC(GY),HP[2]],lerp(3.0,1.8,p),PI/2,lerp(40,34,p),.42,{blur:20});SHK=.014;}],
// 11 "But your brain has a trick, called the cocktail party effect."
[31.1,(t,d,u)=>{crowdF(t);PP(YOU,t,HP[0],HP[2],[[30,'chin',{eyes:'closed',brow:'angry',sweat:1}],[32.6,'think',{eyes:'open',brows:.6,smile:.2}]],{y:GY,s:1.1});
  CB.forEach((B,i)=>showS(B,...CSLOT[i],t,31.0,34.93,{sc:.97+.03*Math.sin(t*9+i*2),rot:((i%4)-1.5)*2.2}));
  const a=ss(u);camAt([HP[0],HC(GY),HP[2]],lerp(4.4,4.0,a),PI/2+.36,46,.635,{blur:11});}],
// 12 "In a loud room, it can lock onto one voice and turn the rest into fuzz." crane up over the crowd
[34.93,(t,d,u)=>{crowdF(t);PP(YOU,t,HP[0],HP[2],[[34,'think',{eyes:'closed',brow:'angry'}],[36.2,'point',{eyes:'open',smile:.5,look:[.3,-.6]}]],{y:GY,s:1.1});
  const f=ss((t-37.5)/1.1),h=ss((t-36.1)/.6);CB.forEach((B,i)=>{if(i===5)showS(B,lerp(790,560,h),lerp(790,640,h),t,34.9,39.6,{sc:1+.35*h});else showS(B,...CSLOT[i],t,34.9,39.6,{blur:f*8,gray:f,op:1-.6*f,sc:1-.22*f,rot:((i%4)-1.5)*2.2});});
  const a=ss(u);CAM([HP[0]+lerp(5.2,6.6,a),lerp(2.6,4.6,a),HP[2]+lerp(1.4,.6,a)],[HP[0],lerp(2.2,1.9,a),HP[2]],lerp(46,44,a),{blur:9,foc:lerp(5.4,7.4,a)});}],
// 13 "So you practice. Tune out the crowd."
[39.6,(t,d,u)=>{crowdF(t);PP(YOU,t,HP[0],HP[2],[[39,'think',{eyes:'closed',brow:'angry',smile:.1}]],{y:GY,s:1.1});const k=cl((42.2-t)/1.6);
  CB.forEach((B,i)=>{if(i!==5)showS(B,...CSLOT[i],t,39.0,42.3,{blur:8,gray:1,op:.4*k,sc:.78*(.4+.6*k),rot:((i%4)-1.5)*2.2});});
  const a=ss(u);camAt([HP[0],HC(GY),HP[2]],lerp(3.3,2.7,a),PI/2+.38,38,.45,{blur:15});}],
// 14 "Tune in one mind." a sheep
[42.39,(t,d,u)=>{const sx=-23.6,sz=17.2,sy=hgt(sx,sz);SHP[0].visible=true;SHP[0].position.set(sx,sy,sz);SHP[0].rotation.y=1.15+.08*Math.sin(t*3);SHP[0].scale.setScalar(1.3);showB(B_SHEEP,[sx+.55,sy+1.72,sz+.3],t,42.75,44.69);
  const a=ss(u);CAM([sx+lerp(3.6,3.0,a),sy+1.0,sz+lerp(1.7,1.4,a)],[sx+.2,sy+1.35,sz+.1],38,{blur:16,foc:3.4});}],
// 15 "That's when you hear him."
[44.69,(t,d,u)=>{crowdF(t);PP(YOU,t,HP[0],HP[2],[[44,'down',{eyes:'happy',smile:.8}],[45.2,'down',{eyes:'wide',smile:-.2,turn:-.7,look:[-.8,0],brows:.8}]],{y:GY,s:1.1});
  const a=ss(u);camAt([HP[0],HC(GY),HP[2]],lerp(2.7,2.3,a),PI/2-.3,36,.43,{blur:17});}],
// 16 "A man across the street, thinking about a bank vault."
[46.44,(t,d,u)=>{PP(STR,t,SP[0],SP[2],[[46,'chin',{eyes:'smug',look:[.5,.5],smile:.2}]],{y:SP[1],s:1.1});showB(B_V1,top(STR),t,47.98,49.64);
  const a=ss(u);CAM([-15.3,1.75,BZ+lerp(1.3,.9,a)],[SP[0],lerp(2.3,2.2,a),SP[2]],lerp(46,40,a),{blur:8,foc:6.9});}],
// 17 "A code. And a time. Tonight. Midnight."
[49.64,(t,d,u)=>{PP(STR,t,SP[0],SP[2],[[49,'chin',{eyes:'smug',look:[.5,.5],smile:.2}],[51.8,'cross',{eyes:'smug',smirk:1,smile:.4,look:[.4,.2]}]],{y:SP[1],s:1.1});
  showB(B_V2,top(STR),t,49.69,50.62);showB(B_V2b,top(STR),t,50.72,51.8);showB(B_V3,top(STR),t,51.87,53.98);
  const p=pop(t,51.87,.3),a=ss(u);CAM([-16.9,1.7,BZ-lerp(.9,.5,a)],[SP[0],lerp(1.72,1.56,p),SP[2]],lerp(lerp(24,22,a),15,p),{blur:10,foc:5.4});}],
// 18 "You freeze."
[53.98,(t,d,u)=>{PP(YOU,t,-15.6,BZ+.4,[[53,'down',{eyes:'wide',sweat:1,mouthS:'flat',brows:.8}]],{y:GY,s:1.1});const a=ss(u);camAt([-15.6,HC(GY),BZ+.4],lerp(2.2,2.0,a),PI/2+.2,34,.42,{blur:18});}],
// 19 "Then his eyes snap straight to yours." the bus roars between you; when it clears, he is staring at you
[55.19,(t,d,u)=>{const zb=BZ-14+(t-55.19)*22;bus(zb);riders(t,zb,{driver:1,noHero:1});const seen=t>56.0;
  PP(STR,t,SP[0],SP[2],seen?[[0,'down',{eyes:'open',brow:'angry',smile:-.1,look:[0,0]}]]:[[0,'cross',{eyes:'smug',smirk:1,look:[.4,.2]}]],{y:SP[1],s:1.1});
  const p=pop(t,56.16,.22);CAM([-15.4,1.75,BZ+.5],[SP[0],lerp(1.95,1.5,p),SP[2]],lerp(30,17,p),{blur:10,foc:6.8});SHK=t>55.5&&t<56.1?.02:t>56.16&&t<56.4?.015:0;}],
// 20 "And a new thought fills your head, loud and clear." (sunset from here)
[57.79,(t,d,u)=>{EVE=1;PP(YOU,t,-15.6,BZ+.4,[[57,'scared',{eyes:'wide',sweat:1,mouthS:'O',mouth:.4}],[59.5,'face',{eyes:'wide',sweat:1,mouthS:'wavy'}]],{y:GY,s:1.1});
  const a=ss(u);camAt([-15.6,HC(GY),BZ+.4],lerp(3.4,2.2,a),PI/2-.25,lerp(42,36,a),.43,{blur:17});SHK=.004+.008*u;TINT=[1.06+.1*u,.97-.1*u,.9-.1*u];}],
// 21 "I know you can hear me." his eyes
[61.3,(t,d,u)=>{EVE=1;PP(STR,t,SP[0],SP[2],[[0,'down',{eyes:'open',brow:'angry',smile:0,look:[0,0]}]],{y:SP[1],s:1.1});showS(B_V4,540,640,t,61.35,63.29);
  const a=ss(u);CAM([-16.2,HC(SP[1])+.1,BZ+.3],[SP[0],HC(SP[1])+lerp(.16,.14,a),SP[2]],lerp(13,11.5,a),{blur:14,foc:6});TINT=[1.16,.87,.8];SHK=.004;}],
// 22 "He smiles. 'You're not the first one I've found.'" low angle, the bank looming
[63.29,(t,d,u)=>{EVE=1;PP(STR,t,SP[0],SP[2],[[63,'down',{eyes:'open',brow:'angry',smile:0}],[63.38,'hips',{eyes:'smug',smirk:1,smile:.7}]],{y:SP[1],s:1.1});showS(B_V5,540,470,t,64.5,66.59);
  const a=ss(u);CAM([lerp(-19.0,-19.4,a),lerp(.8,.7,a),BZ+lerp(1.9,1.5,a)],[SP[0],lerp(2.0,2.1,a),SP[2]],lerp(52,50,a),{blur:12,foc:3.4});}],
// 23 "So what would you do? Run, or follow him? Comment and I'll make part 2." you in front, him across the street
[66.59,(t,d,u)=>{EVE=1;const a=ss(u),cx=lerp(-11.9,-11.5,a),cy=1.95,cz2=BZ-.2;
  PP(YOU,t,cx-4.2,cz2+.38,[[66,'scared',{eyes:'wide',sweat:1,look:[.7,0],mouthS:'wavy'}]],{y:GY,s:1.1});PP(STR,t,SP[0],SP[2]-.6,[[66,'hips',{eyes:'smug',smirk:1,smile:.7}],[68.6,'wave',{eyes:'smug',smirk:1,smile:.7}]],{y:SP[1],s:1.1});
  CAM([cx,cy,cz2],[SP[0],1.6,SP[2]+.3],lerp(33,31,a),{blur:7,foc:lerp(7,9,a)});}],
];
const FIN=71.7,CUTS=SHOTS.map(s=>s[0]).slice(1);
// ----- captions + labels
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:"]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/thoughts|hilarious|thousand|bleed|cocktail|fuzz|vault|Midnight|hear|first|part/i;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:81%;font-size:76px;-webkit-text-stroke:12px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(t>=71.3)c=PHR[PHR.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;
 capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('COCKTAIL PARTY EFFECT',50,11,54,32.66,34.9,1);label('RUN or FOLLOW?',50,31,72,68.16,69.85,1);label('PART 2?',50,31,100,69.89,71.7,1);
const HIDE=[BUS,CART,BLOOD,A.l,...A.c,SC,SY,SB,...B.c,B.l,YARD];
function update(t){
  let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0])i++;const a=SHOTS[i][0],b=i+1<SHOTS.length?SHOTS[i+1][0]:FIN;
  const run=()=>{for(const g of HIDE)g.visible=false;for(const p of[...ALLP,...Object.values(P)])p.g.visible=false;EX.forEach(e=>{e.g.visible=false;e.g.position.y=0;});SHP.forEach(g=>g.visible=false);for(const q of[STM[0],STM[1],DST,SPK])q.forEach(s=>s.visible=false);
    BUBS.forEach(B=>B.e.style.display='none');EVE=0;SHK=0;TINT=null;SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();};
  run();run();   // second pass: bubbles and billboards use the final camera
  mood(EVE?'eve':'day');scene.fog.far=420;if(TINT)PU.tint.value.setRGB(...TINT);
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();world();STNS.forEach(s=>s.g.visible=Math.abs(s.n*TL+40-camera.position.z)<420);
  const d=new THREE.Vector3();camera.getWorldDirection(d);const tx=camera.position.x+d.x*8,tz=camera.position.z+d.z*8;const sd=EVE?[-26,13,-20]:[-24,34,22];const big=camera.position.y>9?60:24;const sc=sun.shadow.camera;if(sc.right!==big){sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.far=big>30?300:130;sc.updateProjectionMatrix();}sun.position.set(tx+sd[0],sd[1],tz+sd[2]);sun.target.position.set(tx,0,tz);
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*cl((o.b-t)/.12);o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
  const fd=document.getElementById('fade');if(fd)fd.style.opacity=0;
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[4.83,'pop'],[8.75,'pop'],[9.0,'pop'],[9.25,'pop'],[14.5,'pop'],[16.6,'pop'],[17.9,'sparkle'],[19.75,'pop'],...[24.0,24.2,24.4,24.6,24.8,25.0,25.2,25.4].map(x=>[x,'pop']),[29.33,'thud'],[36.1,'ding'],[37.6,'sparkle'],[42.75,'pop'],[47.98,'pop'],[49.69,'pop'],[51.87,'thud'],[55.6,'whoosh'],[56.16,'thud'],[61.35,'thud'],[64.5,'pop']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
