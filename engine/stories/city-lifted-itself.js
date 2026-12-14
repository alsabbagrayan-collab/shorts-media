// The city that lifted itself (Dec 13): 1850s-1861 Chicago was too flat and low to drain, so it laid sewers on the streets, buried
// them under feet of fill, and jacked its buildings up to the new grade. 1860: a 320 ft Lake Street block (about 35,000 tons) rose
// 4 ft 8 in in five days on 6,000 jackscrews turned by 600 men, shops open. 1861: the Tremont House hotel raised six feet with
// business as usual inside (Wikipedia: Raising of Chicago; Tremont House (Chicago)).
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/shots.js work/events.js work/sets.js stories/city-lifted-itself.js
// One world: a muddy street running along z (camera usually looking -z toward the lake). Left (x<0): the brick Lake Street block,
// fronts at x=-4.4. Right (x>0): the Tremont House hotel, front at x=4.4. Far down the street (z -22..-38): the sewer-pipe stretch
// where the street is filled and the old shops sit in a trench. Direction notes: stories/city-lifted-itself.direction.md
const people=[],pets=[];const dust=G(scene);
const {B,C,S:SP,TT,N,T:TX,tx,rod,O}=LIB.H;
const XC=[],TW=(s,n=0)=>ph(s,n);
const W0=G(scene);
// ---------- sky, far hills, clouds, sun from the kit
const KS=KIT.set({ground:'dirt',hills:'green',far:null,nopeb:1,blades:'cobble',scatter:{grass:0,flowers:0,rocks:0,bushes:0}});
// ---------- textures
const MUD=ctex(512,512,(x,w,h)=>{x.fillStyle='#7a5a3a';x.fillRect(0,0,w,h);
  for(let i=0;i<700;i++){const v=rnd();x.fillStyle=v<.5?'rgba(60,40,22,.35)':'rgba(140,110,74,.3)';x.beginPath();x.ellipse(rnd()*w,rnd()*h,3+rnd()*16,2+rnd()*8,rnd()*3,0,7);x.fill();}
  x.strokeStyle='rgba(50,32,18,.45)';x.lineWidth=7;for(const q of[150,190,320,360]){x.beginPath();x.moveTo(q,0);for(let y=0;y<=h;y+=32)x.lineTo(q+6*Math.sin(y*.05+q),y);x.stroke();}
  for(let i=0;i<40;i++){x.fillStyle='rgba(170,150,120,.25)';x.fillRect(rnd()*w,rnd()*h,2,2);}},[3,14]);
const DIRT=ctex(256,256,(x,w,h)=>{x.fillStyle='#a07c52';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=rnd()<.5?'rgba(80,58,34,.35)':'rgba(190,160,120,.3)';x.fillRect(rnd()*w,rnd()*h,1+rnd()*4,1+rnd()*3);}},[4,4]);
const CRACK=ctex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#1a120c';x.lineCap='round';const br=(px,py,a,l,lw)=>{if(lw<1||l<6)return;let X=px,Y=py;x.lineWidth=lw;x.beginPath();x.moveTo(X,Y);for(let i=0;i<6;i++){a+=(rnd()-.5)*.9;X+=Math.cos(a)*l/6;Y+=Math.sin(a)*l/6;x.lineTo(X,Y);}x.stroke();br(X,Y,a+.6,l*.6,lw*.6);br(X,Y,a-.5,l*.55,lw*.55);};
  br(128,20,PI/2,120,9);br(128,20,PI/2+.5,80,6);});
CRACK.wrapS=CRACK.wrapT=THREE.ClampToEdgeWrapping;
// ---------- the street: mud road, plank sidewalks, puddles, hitching posts, lamps
const ROAD=add(W0,new THREE.PlaneGeometry(6.6,140),TT(0xffffff,MUD),[0,.01,-40]);ROAD.rotation.x=-PI/2;ROAD.castShadow=false;ROAD.receiveShadow=true;
const PLK=TX.plank.clone();PLK.wrapS=PLK.wrapT=THREE.RepeatWrapping;PLK.repeat.set(1,40);PLK.needsUpdate=true;
for(const sx of[-1,1]){const m=add(W0,new THREE.BoxGeometry(1.2,.05,64),TT(0x9a7148,PLK),[sx*3.8,.025,-26]);m.castShadow=false;
  for(let z=4;z>-58;z-=2.2)B(W0,.08,.08,.08,0x5a3a22,[sx*3.22,.07,z],null,.004);}
const WATM=new THREE.MeshStandardMaterial({color:0x6d7a6a,roughness:.06,metalness:.35});
const PUD=[];for(const[x,z,r]of[[.6,1.4,.9],[-1.3,-.6,.7],[1.5,-3.4,1.1],[-.6,-5.6,.8],[1.1,-8.5,1.0],[-1.6,-11,1.2],[.3,-14,.9],[1.6,-18,1.1],[-1.1,-21,.8],[.8,4.2,.8]]){
  const m=add(W0,new THREE.CircleGeometry(r,28),WATM,[x,.022,z]);m.rotation.x=-PI/2;m.scale.set(1,.6+.3*rnd(),1);m.castShadow=false;PUD.push(m);}
const GREEN=add(W0,new THREE.CircleGeometry(.75,28),new THREE.MeshStandardMaterial({color:0x5f7a3a,roughness:.15,metalness:.2}),[-2.0,.024,1.6]);GREEN.rotation.x=-PI/2;GREEN.castShadow=false;
for(const z of[3,-9,-21])LIB.lampPost(W0,3.3,z,{col:0x2a2c33});for(const z of[-3,-15])LIB.lampPost(W0,-3.3,z,{col:0x2a2c33});
// ---------- buildings helper: a facade with a deep back so it reads as a whole building when it rises
const BRICK=(c,w,h,d)=>{const m=TX.brick.clone();m.wrapS=m.wrapT=THREE.RepeatWrapping;m.repeat.set(d/2,h/2);m.needsUpdate=true;return TT(c,m);};
function bldg(P,x,z,side,o){// side -1 = left row (front faces +x), +1 = right row (front faces -x)
  const g=LIB.facade(P,x,z,{ry:side<0?PI/2:-PI/2,...o}),H=(o.fl||3)*(o.fh||2.4)+(o.shop!==false?.4:0),d=o.depth||6;
  add(P,new THREE.BoxGeometry(d,H,o.w),BRICK(o.col,o.w,H,d),[x+side*(1.2+d/2),H/2,z],new THREE.BoxGeometry(d+.04,H+.04,o.w+.04));return g;}
// ---------- the Lake Street block (left), one group that rises
const BLK=G(W0);const BZ=[2,-2.2,-6.4,-10.6,-14.8],BCOL=[0xb5523a,0xc2694a,0xa8483a,0xc97a52,0xb05a40],BSIGN=['DRY GOODS','HARDWARE','PRINTER','TAILOR','DRUGS'];
BZ.forEach((z,i)=>bldg(BLK,-4.4,z,-1,{w:4.2,fl:i%2?5:4,col:BCOL[i],brick:1,lit:.15,trim:0xf1e3c8,depth:6,shop:{sign:BSIGN[i],a:['#b3262e','#2e7d32','#1e5aa8','#b3262e','#c58a1a'][i],b:'#fff6e6',signBg:'#2a2420',ink:'#f2c230'}}));
// ---------- the Tremont House (right), one group that rises
const HOT=G(W0);const HZ=-6,HW=11;
bldg(HOT,4.4,HZ,1,{w:HW,fl:5,col:0xd9a27a,brick:1,lit:.25,trim:0xf6ead6,depth:8,shop:{sign:'TREMONT HOUSE',a:'#7a1f2b',b:'#f6e7c4',signBg:'#2a2420',ink:'#f2c230'}});
// cornice name board high on the hotel (painted on the building)
{const nt=ctex(1024,160,(x,w,h)=>{x.fillStyle='#f3e6c8';x.fillRect(0,0,w,h);x.strokeStyle='#7a1f2b';x.lineWidth=10;x.strokeRect(8,8,w-16,h-16);x.font='110px Anton';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#7a1f2b';x.fillText('TREMONT HOUSE',w/2,h/2+6);});
  const m=add(HOT,new THREE.PlaneGeometry(6.4,1.0),TT(0xffffff,nt),[4.4-.03,12.95,HZ]);m.rotation.y=-PI/2;m.castShadow=false;B(HOT,.1,1.15,6.6,0x7a1f2b,[4.43,12.95,HZ],null,.01);}
// balcony with iron railing on the second floor (the calm guest stands here)
const BALZ=HZ+2.06,BALY=2.8;const BAL=G(HOT);B(BAL,.7,.08,1.4,0x3a3d44,[4.4-.35,BALY-.04,BALZ],TX.metal,.008);
for(let i=0;i<=8;i++)rod(BAL,[4.4-.68,BALY,BALZ-.68+i*.17],[4.4-.68,BALY+.6,BALZ-.68+i*.17],.012,0x2a2c33,0);rod(BAL,[4.4-.68,BALY+.6,BALZ-.7],[4.4-.68,BALY+.6,BALZ+.7],.022,0x2a2c33,.004);
for(const s of[-1,1])rod(BAL,[4.4-.68,BALY+.6,BALZ+s*.7],[4.4,BALY+.6,BALZ+s*.7],.018,0x2a2c33,.004);
// ---------- far street: more wooden and brick fronts, the trench shops by the sewer stretch
const FARL=[[-24,2,0xd8c8a8,0],[-29.2,2,0xcfb48a,0],[-34.4,3,0xb86a4a,1],[-39.6,2,0xe0d0b0,0],[-44.8,3,0xa8584a,1]];
const TRL=G(W0);FARL.forEach(([z,fl,c,br],i)=>bldg(i<2?TRL:W0,-4.4,z,-1,{w:4.8,fl,col:c,brick:br,lit:.1,shop:i<2?{sign:i?'BOOTS':'GROCER',a:'#2e7d32',b:'#fff6e6',signBg:'#2a2420',ink:'#fff3c0'}:false,depth:5}));
[[-15,3,0xc26a4a,1],[-20,2,0xd9c6a2,0],[-25,3,0xb5603e,1],[-30.2,2,0xe2d2b2,0],[-35.4,3,0xa85a46,1],[-40.6,2,0xcdb68e,0]].forEach(([z,fl,c,br])=>bldg(W0,4.4,z,1,{w:4.8,fl,col:c,brick:br,lit:.1,shop:false,depth:5}));
// ---------- the lake at the end of the street, a schooner
const SEAP=LIB.sea(W0,300,80,[0,-.15,-92]);
{const g=LIB.galleon(W0,-6,-70,{s:.9,merchant:1,plain:1,col:0x6e4426,sail:'#f4e6c4'});g.rotation.y=PI/2;}
// ---------- jackscrews: timber crib + iron body + screw that grows with the gap + a turning bar on the front row
const IRONM=TT(0x3a3d44,TX.metal),SCRM=TT(0x8a8f98,TX.metal);
function jack(P,x,z,front){const g=G(P,[x,0,z]);B(g,.42,.12,.16,0x8a6238,[0,.06,-.1],TX.grain,.006);B(g,.42,.12,.16,0x8a6238,[0,.06,.1],TX.grain,.006);B(g,.16,.12,.42,0x7a5230,[0,.18,0],TX.grain,.006);
  add(g,new THREE.CylinderGeometry(.07,.12,.22,12),IRONM,[0,.35,0],new THREE.CylinderGeometry(.078,.128,.23,12));
  const sc=add(g,new THREE.CylinderGeometry(.045,.045,1,10),SCRM,[0,.46,0],new THREE.CylinderGeometry(.052,.052,1,10));sc.geometry.translate(0,.5,0);sc.children[0]&&sc.children[0].geometry.translate(0,.5,0);
  const cap=G(g,[0,.5,0]);B(cap,.3,.05,.3,0x2a2c33,[0,0,0],TX.metal,.006);const hub=C(cap,.07,.07,.1,0x2a2c33,[0,-.07,0],TX.metal,.005,10);
  let bar=null;if(front){bar=G(cap,[0,-.08,0]);rod(bar,[-.55,0,0],[.55,0,0],.016,0x5a3a22,.004,.016,8,TX.grain);}
  g.sc=sc;g.cap=cap;g.bar=bar;return g;}
const JH=G(W0),JB=G(W0),JHA=[],JBA=[];
for(let z=HZ-HW/2+.35;z<HZ+HW/2;z+=.55)JHA.push(jack(JH,4.52,z,1));for(const x of[6.2,8.4,10.6,12.8])for(let z=HZ-HW/2+.5;z<HZ+HW/2;z+=1.1)JHA.push(jack(JH,x,z,0));
for(let z=4;z>-16.9;z-=.55)JBA.push(jack(JB,-4.52,z,1));for(const x of[-6.2,-8.4,-10.6])for(let z=3.8;z>-16.9;z-=1.1)JBA.push(jack(JB,x,z,0));
function jacks(A,L,spin){const show=L>.3;A.forEach(j=>{j.visible=show;if(!show)return;const top=L,len=Math.max(.01,top-.46-.06);j.sc.scale.y=len;j.cap.position.y=top-.03;if(j.bar)j.bar.rotation.y=spin;});}
// dark underside shadow so the gap reads deep
const UND=[[HOT,4.4,HZ,9.2,HW,1],[BLK,-4.4,-6.4,7.2,21,-1]].map(([P,x,z,d,w,s])=>{const m=add(P,new THREE.PlaneGeometry(d,w),new THREE.MeshBasicMaterial({color:0x1a120c}),[x+s*d/2,.005,z]);m.rotation.x=PI/2;return m;});
// ---------- temporary wooden stairs up to a raised door (rebuilt each frame for the gap): hotel door and the block's tailor door
function mkStairs(P){const g=G(P),tr=[];for(let i=0;i<12;i++){const s=G(g);B(s,.3,.06,1.0,0xa87a4a,[0,0,0],TX.plank,.006);B(s,.05,.25,.05,0x6a4424,[.12,-.13,.46],TX.grain,0);B(s,.05,.25,.05,0x6a4424,[.12,-.13,-.46],TX.grain,0);tr.push(s);}
  const rail=[0,1].map(()=>add(g,new THREE.CylinderGeometry(.02,.02,1,6),TT(0x6a4424,TX.grain),[0,0,0]));g.tr=tr;g.rail=rail;return g;}
const STH=mkStairs(W0),STB=mkStairs(W0);
const HDOORZ=HZ+(HW-.5)*.33,BDOORZ=-10.6-3.7*.33;
function stairs(g,L,x0,z,dir){// dir: +1 stairs run toward +x from a front at x0 (left row), -1 toward -x (right row)
  const n=Math.max(0,Math.round(L/.19));g.visible=L>.25;if(!g.visible)return;const rise=L/(n+1);
  g.tr.forEach((s,i)=>{s.visible=i<n;if(i>=n)return;s.position.set(x0+dir*(.2+i*.28),L-(i+1)*rise,z);});
  const top=[x0+dir*.1,L+.75,0],bot=[x0+dir*(.2+(n-1)*.28),L-n*rise+.75,0];
  g.rail.forEach((r,k)=>{const zz=z+(k?.5:-.5),a=new THREE.Vector3(top[0],top[1],zz),b=new THREE.Vector3(bot[0],bot[1],zz),d=b.clone().sub(a);r.position.copy(a).add(b).multiplyScalar(.5);r.scale.set(1,d.length(),1);r.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());});}
// ---------- sewer pipes + street fill on the far stretch
const PIPES=G(W0),PIPE=[];const PIPEM=TT(0xb5653a,TX.grime);
for(let i=0;i<4;i++){const g=G(PIPES);const c=add(g,new THREE.CylinderGeometry(.42,.42,3.9,20,1,true),PIPEM,[0,0,0],new THREE.CylinderGeometry(.45,.45,3.92,20,1,true));c.rotation.x=PI/2;
  const rim=add(g,new THREE.TorusGeometry(.43,.06,8,20),TT(0x9a5230),[0,0,1.95]);const hole=add(g,new THREE.CircleGeometry(.4,20),new THREE.MeshBasicMaterial({color:0x140c08}),[0,0,1.96]);PIPE.push(g);}
const FILL=G(W0);const FILLB=add(FILL,new THREE.BoxGeometry(1,1,1),TT(0xffffff,DIRT),[0,.5,0],new THREE.BoxGeometry(1.004,1.004,1.004));FILLB.geometry.translate(0,0,0);
FILL.position.set(-.15,0,-30);FILL.scale.set(6.7,0,17);
const FILLH=1.4,PX=-.6,PZ0=-23.6;
// trench ladder down to the grocer's door
const LAD=G(W0,[-3.75,0,-25.6]);for(const s of[-1,1])rod(LAD,[0,0,s*.22],[.35,1.5,s*.22],.025,0x6a4424,.004);for(let i=1;i<6;i++){const y=i*.25;rod(LAD,[y*.233,y,-.22],[y*.233,y,.22],.02,0x8a5a32,.003);}
// ---------- wagon stuck in the mud + horse (swamp shot)
const CARTW=KIT.prop.cart(W0,{});CARTW.position.set(-.4,-.18,-2.4);CARTW.rotation.set(.05,.5,-.12);
const HORSE=KIT.animal('horse',{col:0x7a4a2a,pc:0x3a2414,pattern:'plain',legC:0x6a3e22,legR:1});W0.add(HORSE.g);
// ---------- rain + ripples (swamp), flies (sickness), dust puffs, crack decal
const RAIN=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xcfd8e2,transparent:true,opacity:.55}));W0.add(RAIN);
{const n=900,p=new Float32Array(n*6);RAIN.geometry.setAttribute('position',new THREE.BufferAttribute(p,3));RAIN.u=Array.from({length:n},()=>[rnd(),rnd(),rnd()]);}
function rain(t,cx,cz){RAIN.visible=true;const p=RAIN.geometry.attributes.position;RAIN.u.forEach(([a,b,c],i)=>{const y=6*(1-((t*1.6+c)%1)),x=cx+(a-.5)*9,z=cz+(b-.5)*12;p.setXYZ(i*2,x,y,z);p.setXYZ(i*2+1,x+.02,y+.28,z);});p.needsUpdate=true;}
const RIP=[];for(let i=0;i<14;i++){const m=add(W0,new THREE.RingGeometry(.8,1,24),new THREE.MeshBasicMaterial({color:0xe6eef2,transparent:true,depthWrite:false}),[0,0,0]);m.rotation.x=-PI/2;m.castShadow=false;m.visible=false;m.u=[rnd(),rnd()];RIP.push(m);}
function ripples(t){RIP.forEach((m,i)=>{const P=PUD[i%PUD.length],q=(t*.8+m.u[0])%1;m.visible=true;m.position.set(P.position.x+(m.u[1]-.5)*.8,.03,P.position.z+(m.u[0]-.5)*.5);m.scale.setScalar(.05+.28*q);m.material.opacity=.6*(1-q);});}
const FLY=G(W0);for(let i=0;i<9;i++){const f=SP(FLY,.022,0x111111,[0,0,0],null,0);f.u=[rnd()*6,rnd()*6,.6+rnd()*.5];}
function flies(t,c){FLY.visible=true;FLY.children.forEach(f=>{const[a,b,r]=f.u;f.position.set(c[0]+r*Math.sin(t*5.3+a)*.7,c[1]+.35+.25*Math.sin(t*7.1+b),c[2]+r*Math.cos(t*4.7+b)*.5);});}
const PUFF=G(W0);for(let i=0;i<16;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xc8aa82,transparent:true,opacity:.5,depthWrite:false}));s.u=[rnd(),rnd()];PUFF.add(s);}
function puffs(t,t0,c,sp=1.6,sc=1){PUFF.visible=t>=t0&&t<t0+1.4;if(!PUFF.visible)return;const s=t-t0;PUFF.children.forEach((p,i)=>{const[a,b]=p.u,an=a*2*PI;p.position.set(c[0]+Math.cos(an)*sp*s*(.4+b),c[1]+.1+s*.5*b,c[2]+Math.sin(an)*sp*s*(.4+b)*.6);p.scale.setScalar(sc*(.25+s*.8));p.material.opacity=.55*(1-s/1.4);});}
const CRK=add(BLK,new THREE.PlaneGeometry(1.6,1.6),new THREE.MeshBasicMaterial({map:CRACK,transparent:true,depthWrite:false}),[-4.4+.03,3.4,-1.2]);CRK.rotation.y=PI/2;CRK.castShadow=false;
// ---------- cast
const PUL=pup({...OUTFIT.forger,coat:'#2b2f3a',tie:'#7a1f2b',pocketSq:'#e8c14a',hair:'#3a2a1c',glasses:0,beard:'#3a2a1c',must:'#3a2a1c',cap:'tophat',capC:'#1d1a22',boot:'#1a1410'});
const WK=pup({...OUTFIT.worker,coat:'#5a6e8a',vest:'#8a5a2b',zip:0,pouch:0,cap:'beret',capC:'#3a3d44'});
const WK2=pup({...OUTFIT.farmer,coat:'#8a3a2a',cap:'beret',capC:'#5a3a22',freckles:0});
const GUW=pup({...OUTFIT.woman,coat:'#7a2f5a',hair:'#3a2418',beltThin:'#4a1a38'});
const GM=pup({...OUTFIT.forger,coat:'#6b4a2a',tie:'#2f5aa8',cap:'tophat',capC:'#4a3020',hair:'#5a3a22',glasses:0,must:'#5a3a22'});
const OLD=pup(OUTFIT.oldwoman);
const CAST=[PUL,WK,WK2,GUW,GM,OLD];let PINIT=0;
// ---------- lift curves (the hook is a flash-forward of the hotel raising)
const T_MAP=TW('Chicago'),T_UND=TW('Six hundred'),T_TOG=TW('So every'),T_DAYS=TW('In five days'),T_SHOPS=TW('And the shops'),T_TRE=TW('Then the Tremont'),T_CHK=TW('By checkout'),T_FIX=TW('The fix');
const HOTMAX=1.8,BLKMAX=1.42,B0=.62,B1=.95;
function hotL(t){if(t<T_MAP)return HOTMAX*ez(cl((t-.15)/8.3));if(t<T_TRE)return 0;return HOTMAX*ez(cl((t-T_TRE-.3)/(T_CHK-T_TRE-.6)));}
function blkL(t){if(t<T_UND)return 0;if(t<T_TOG)return B0;if(t<T_DAYS){const q=cl((t-T_TOG-.4)/(T_DAYS-T_TOG-.6))*5,n=Math.floor(q),f=q-n;return B0+(B1-B0)*(Math.min(n,5)+(n<5?ez(cl(f/.45)):0))/5;}
  if(t<T_SHOPS)return lerp(B1,BLKMAX,ez(cl((t-T_DAYS-.2)/(T_SHOPS-T_DAYS-.5))));return BLKMAX;}
const fillH=t=>t<T_FIX?0:FILLH*ez(cl((t-(T_FIX+3.2))/2.4));
const onG=(P,x,z,o={})=>pput(P,x,z,o);
// ---------- shots (cameras [px,py,pz, lx,ly,lz])
// 1 HOOK: low at the hotel's jacks, the whole hotel rising; the builder beside the jacks looks up; crane up the face
SH.hook=(t,o)=>{const u=_U(t,o),L=hotL(t);cam([2.1,.35,1.6,4.2,1.2+L,-4.2],[1.7,.8,2.4,4.2,3.4+L,-5.2],ez(u),t,.01,o.hit!=null?hit(t,o.a+o.hit):0);camera.fov=56;if(_PROBE)return;
  onG(PUL,3.25,-1.3);prun(PUL,t,[[o.a,'point',{eyes:'open',mouth:.5,look:[.5,.6]}],[o.a+1.6,'present',{eyes:'happy',smile:1,look:[.5,.5]}]]);
  onG(WK,3.75,-2.9);prun(WK,t,[[o.a,'knees',{eyes:'open',look:[.6,-.2]}]],{ph:1});};
// 2 GUESTS: up at the second-floor balcony, the guest calmly waves while the building climbs (camera rides up with it)
SH.guests=(t,o)=>{const u=_U(t,o),L=hotL(t),y=BALY+L;cam([2.2,y+.9,BALZ+2.6,4.0,y+.85,BALZ],[2.45,y+.95,BALZ+2.1,4.0,y+.9,BALZ],ez(u),t,.008);camera.fov=46;if(_PROBE)return;
  onG(GUW,4.4-.32,BALZ,{y});prun(GUW,t,[[o.a,'hold',{eyes:'happy',smile:1,look:[-.6,0]}],[o.a+.7,'wave',{eyes:'happy',smile:1,mouth:.4}]]);};
// 3 HIGHER: wide and low down the street, the gap under the hotel growing, jacks shining; pull back on "Six feet up"
SH.higher=(t,o)=>{const u=_U(t,o),L=hotL(t);cam([-.6,.5,4.2,3.6,1.6,-6.5],[-1.4,.9,6.4,3.4,2.8,-7.5],ez(u),t,.01,hit(t,TW('Six feet'))*.9);camera.fov=58;if(_PROBE)return;
  onG(WK,3.7,-1.6);prun(WK,t,[[o.a,'knees',{eyes:'open',look:[.6,-.1]}]],{ph:1});onG(WK2,3.7,-8.6);prun(WK2,t,[[o.a,'knees',{eyes:'open',look:[.6,-.1]}]],{ph:2});};
// 6 SWAMP: low over the flooded street in the rain, a wagon sunk to its axles, the horse straining
SH.swamp=(t,o)=>{const u=_U(t,o);cam([1.9,.45,3.4,-.3,.5,-3],[1.2,.6,2.2,-.5,.55,-3.2],ez(u),t,.01);camera.fov=54;if(_PROBE)return;
  onG(WK2,.8,-2.0);prun(WK2,t,[[o.a,'knees',{eyes:'open',sweat:1,mouth:.4,look:[-.6,0]}],[TW('Streets')-.1,'shrug',{eyes:'open',sweat:1,brows:1,mouth:.3}]],{ph:2});};
// 7 SICK: close on an old woman by a green puddle, flies buzzing; she covers her face
SH.sick=(t,o)=>{const u=_U(t,o);cam([-1.0,.85,3.55,-1.9,.95,1.4],[-1.15,.9,3.2,-1.95,1.0,1.4],ez(u),t,.008);camera.fov=48;if(_PROBE)return;
  onG(OLD,-1.55,1.25);prun(OLD,t,[[o.a,'hips',{eyes:'open',look:[-.4,-.5]}],[o.a+.5,'face',{eyes:'closed',sweat:1}]]);};
// 8 PIPES: the far stretch: sewer pipes drop onto the street one by one (thud), then dirt pours in and buries them
SH.pipes=(t,o)=>{const u=_U(t,o),q=ez(cl((t-o.a-2.7)/2.6));cam([2.9,1.3,-18.6,-.4,.2,-27],[3.2,2.6+.6*q,-17.4,-.6,.6+.8*q,-27.5],ez(u),t,.008,hit(t,o.a+.75)*.5+hit(t,o.a+1.25)*.4);camera.fov=54;if(_PROBE)return;
  onG(WK,2.1,-21.6);prun(WK,t,[[o.a,'point',{eyes:'open',mouth:.5,look:[-.6,-.3]}],[o.a+2.8,'cheer',{eyes:'happy',smile:1,mouth:.6}]]);};
// 9 BELOW: on the new street level looking down into the trench: the grocer's door now sits in a hole; a shopper climbs down
SH.below=(t,o)=>{const u=_U(t,o);cam([-.9,FILLH+1.2,-22.4,-3.9,.9,-25.8],[-1.4,FILLH+1.0,-23.2,-4.0,.9,-25.6],ez(u),t,.008);camera.fov=50;if(_PROBE)return;
  onG(GM,-3.85,-25.0);prun(GM,t,[[o.a,'shrug',{eyes:'open',brows:1,mouth:.4,look:[.6,.6]}]]);
  onG(PUL,-2.4,-24.4,{y:FILLH});prun(PUL,t,[[o.a,'facepalm',{}],[o.a+1.6,'down',{eyes:'open',look:[-.6,-.5]}]],{ph:1});};
// 11 BLOCK: fly low along the Lake Street block, then rise to its roofline
SH.block=(t,o)=>{const u=_U(t,o),c=_crv([[-1.6,.6,6.5],[-1.2,1.6,1.0],[-.6,4.4,-5.5],[.4,7.5,-10.5]]),p=c.getPointAt(ez(u)),L=[-4.4,lerp(2.2,7.2,ez(u)),lerp(-1.5,-14,ez(u))];
  cam([p.x,p.y,p.z,...L],undefined,0,t,.006);camera.fov=56;};
// 13 UNDER: low along the block's front, the timber cribs and jacks under every wall, men kneeling at the bars
SH.under=(t,o)=>{const u=_U(t,o),z=lerp(1.6,-3.2,ez(u));cam([-2.6,.42,z+1.9,-4.5,.42,z-1.8],undefined,0,t,.008);camera.fov=50;if(_PROBE)return;
  onG(WK,-3.85,-.2);prun(WK,t,[[o.a,'knees',{eyes:'open',look:[-.6,0]}]],{ph:1});onG(WK2,-3.85,-2.8);prun(WK2,t,[[o.a,'knees',{eyes:'open',look:[-.6,0]}]],{ph:2});};
// 14 TEN: one man's ten jacks light up one by one along the wall (a ding each), he holds up both hands
SH.ten=(t,o)=>{const u=_U(t,o);cam([-1.3,.85,-1.5,-4.4,.55,-4.4],[-1.6,.95,-2.1,-4.4,.6,-4.4],ez(u),t,.008);camera.fov=50;if(_PROBE)return;
  onG(WK,-3.6,-3.0);prun(WK,t,[[o.a,'knees',{eyes:'open',look:[-.4,0]}],[o.a+1.0,'cheer',{eyes:'happy',smile:1,mouth:.5}]],{ph:1});};
// 15 TENSION: tight on a jack and the brick above; too fast = the wall cracks (shake), too slow = nothing moves (sweat)
SH.tension=(t,o)=>{const u=_U(t,o),tc=TW('cracks.')-.1;cam([-2.75,.75,.8,-4.4,1.2,-1.1],[-2.85,.85,.45,-4.4,1.6,-1.15],ez(u),t,.008,hit(t,tc)*1.3);camera.fov=48;if(_PROBE)return;
  onG(WK,-3.55,-.6);prun(WK,t,[[o.a,'knees',{eyes:'open',sweat:1,look:[-.6,0]}],[tc,'scared',{}],[TW('Too slow')-.05,'knees',{eyes:'open',sweat:1,mouth:.3,look:[-.6,0]}]],{ph:1});};
// 16 TOGETHER: wide along the block, every bar turns at once; the builder calls each turn; the block rises in small steps
SH.together=(t,o)=>{const u=_U(t,o);cam([.6,.9,4.6,-4.0,1.3,-6.0],[.3,1.4,5.6,-4.1,1.8,-6.5],ez(u),t,.008);camera.fov=56;if(_PROBE)return;
  onG(PUL,-1.6,1.4);prun(PUL,t,[[o.a,'shout',{eyes:'open',mouth:.9,look:[-.6,0]}],[o.a+1.5,'point',{eyes:'open',mouth:.5,look:[-.6,.2]}],[o.a+3,'shout',{eyes:'open',mouth:.9,look:[-.6,0]}]]);
  onG(WK,-3.75,-.6);prun(WK,t,[[o.a,'knees',{eyes:'open',look:[-.6,0]}]],{ph:1});onG(WK2,-3.75,-3.4);prun(WK2,t,[[o.a,'knees',{eyes:'open',look:[-.6,0]}]],{ph:2});};
// 17 RISE: crane up from the street: the whole block climbs to its new height over five days (sun arcs, shadows sweep)
SH.rise=(t,o)=>{const u=_U(t,o),c=_crv([[1.8,.7,6.8],[2.2,2.4,7.6],[2.6,5.0,8.6]]),p=c.getPointAt(ez(u));cam([p.x,p.y,p.z,-4.2,lerp(1.6,3.6,ez(u)),-6.5],undefined,0,t,.006);camera.fov=56;};
// 19 TREMONT: orbit low across the hotel front as it rises; guests go about their day at the door and on the balcony
SH.tremont=(t,o)=>{const u=_U(t,o),a=lerp(-.5,.25,ez(u)),C=[4.4,2.2,HZ],r=10.5;cam([C[0]-r*Math.cos(a),1.0+.8*ez(u),C[2]+r*Math.sin(a)*.9+1.5,C[0],C[1]+hotL(t),C[2]],undefined,0,t,.006);camera.fov=58;if(_PROBE)return;
  onG(GUW,4.4-.32,BALZ,{y:BALY+hotL(t)});prun(GUW,t,[[o.a,'hold',{eyes:'happy',smile:1,look:[-.6,0]}]]);};
// 20 STEPS: the guest at the foot of the hotel stairs; the stairs grow a step at a time as the hotel rises (days pass in the light)
SH.steps=(t,o)=>{const u=_U(t,o),L=hotL(t);cam([1.0,.95,HDOORZ+3.4,3.6,.95+L*.4,HDOORZ],[1.5,1.0,HDOORZ+2.8,3.7,1.1+L*.45,HDOORZ],ez(u),t,.008);camera.fov=50;if(_PROBE)return;
  onG(GM,2.6,HDOORZ+.45);prun(GM,t,[[o.a,'hips',{eyes:'open',look:[.6,.5]}],[o.a+1.6,'chin',{eyes:'open',sweat:1,look:[.6,.6]}]]);};
// 21 CHECKOUT: the guest on the street with his bag, looking way up at a ground-floor window that is now above his head
SH.checkout=(t,o)=>{const u=_U(t,o),L=hotL(t);cam([1.5,.55,HDOORZ-4.6,4.3,1.6+L,HDOORZ-2.4],[1.25,.5,HDOORZ-4.1,4.3,1.7+L,HDOORZ-2.4],ez(u),t,.008);camera.fov=52;if(_PROBE)return;
  onG(GM,3.55,HDOORZ-2.6);prun(GM,t,[[o.a,'hips',{eyes:'open',look:[.6,.8]}],[o.a+.9,'shrug',{eyes:'open',brows:1,mouth:.5,look:[.4,.6]}]]);};
// 23 FINAL: back at the hook's spot at sunset: the hotel up on its jacks, the builder turns to the viewer with the question
SH.final=(t,o)=>{const u=_U(t,o);cam([1.6,.75,1.2,3.6,1.6,-3.6],[1.75,.85,.6,3.6,1.8,-3.6],ez(u),t,.006);camera.fov=54;if(_PROBE)return;
  onG(PUL,2.75,-1.6);prun(PUL,t,[[o.a,'present',{eyes:'happy',smile:1,look:[.5,.3]}],[o.a+.55,'offer',{eyes:'happy',smile:1,mouth:.6,look:[0,0]}]]);};
// ---------- shot list, timed to the voice
const SL0=[
 [0,'hook',{cut:1}],
 [TW('With the guests'),'guests',{cut:1}],
 [TW('Higher'),'higher',{cut:1}],
 [TW('It sounded'),'whip2',{A:WK2,B:PUL,x:0,w:(TW('But he')-TW('It sounded')-.25)/(T_MAP-TW('It sounded')),pA:[[0,'scared',{}]],pB:[[0,'cross',{eyes:'smug',look:[-.5,0]}],[TW('purpose.')-TW('It sounded'),'cross',{eyes:'smug',smirk:1,look:[0,0]}]],hit:TW('purpose.')-TW('It sounded')+.05,cut:1}],
 [T_MAP,'map',{state:'illinois',pin:[-87.63,41.88],label:'CHICAGO',tp:1.6,cut:1}],
 [TW('It was so'),'swamp',{cut:1}],
 [TW('Dirty water'),'sick',{cut:1}],
 [T_FIX,'pipes',{cut:1}],
 [TW('But now'),'below',{cut:1}],
 [TW('So they lifted'),'point',{A:PUL,x:-.6,t:[-4.4,3.2,-6.4],pA:[[0,'point',{eyes:'open',mouth:.6,look:[-.7,.4]}]],cut:1}],
 [TW('In 1860'),'block',{cut:1}],
 [TW('About'),'counter',{A:PUL,t:[-.5,0,-2.2],from:0,to:35000,fmt:n=>Math.round(n).toLocaleString('en-US')+' TONS',label:'LAKE STREET BLOCK',cut:1}],
 [T_UND,'under',{cut:1}],
 [TW('Ten screws'),'ten',{cut:1}],
 [TW('One chance'),'tension',{cut:1}],
 [T_TOG,'together',{cut:1}],
 [T_DAYS,'rise',{cut:1}],
 [T_SHOPS,'crowd',{mode:'line',A:GM,t:[-3.05,0,BDOORZ],n:5,gap:.5,dir:[.95,.3],yaw:.35,cut:1}],
 [T_TRE,'tremont',{cut:1}],
 [TW('One guest'),'steps',{cut:1}],
 [T_CHK,'checkout',{cut:1}],
 [TW('The city that'),'crowd',{mode:'cheer',A:PUL,B:WK,t:[.4,0,-4.2],cut:1}],
 [TW('Would you'),'final',{cut:1}],
];
const FIN0=words[words.length-1].e+.8;
const LIST=SL0.map((r,i)=>[r[0],i+1<SL0.length?SL0[i+1][0]:FIN0,r[1],r[2]]);
LIST.forEach((s,i)=>{if(i)S['s'+i]=s[0];});
// labels: three small tags at most
label('6 FEET',50,24,110,TW('Six feet')-.05,TW('It sounded')-.1,'badge',-3);
label('1860',50,24,120,TW('1860')-.05,TW('About')-.1,'badge',-3);
label('5 DAYS',50,24,110,T_DAYS+.1,T_SHOPS-.1,'badge',-3);
// extra sound cues
XC.push([.35,'creak'],[TW('Six feet'),'thud'],[TW('purpose.'),'thud'],[T_FIX+.75,'thud'],[T_FIX+1.25,'thud'],[T_FIX+1.75,'thud'],[T_FIX+2.25,'thud'],[TW('cracks.')-.1,'thud'],
  [T_TOG+.4,'creak'],[T_TOG+1.3,'creak'],[T_TOG+2.2,'creak'],[T_TOG+3.1,'creak'],[T_DAYS+.3,'creak'],[T_TRE+.4,'creak'],[TW('never closed')+.2,'ding'],[TW('climbed'),'sparkle']);
for(let i=0;i<10;i++)XC.push([TW('Ten screws')+.25+i*.14,'pop']);
// ---------- world state per frame
const TEN=JBA.filter(j=>j.bar).slice(5,15);
function world(t,name,s){const a=s[0],b=s[1],HL=hotL(t),BL=blkL(t);
  HOT.position.y=HL;BLK.position.y=BL;JH.position.y=0;
  jacks(JHA,HL,HL*14);jacks(JBA,BL,BL*14+(name==='together'?0:0));
  stairs(STH,HL,4.4,HDOORZ,-1);stairs(STB,name==='crowd'&&t>=T_SHOPS&&t<T_TRE||t>=T_SHOPS?BL:0,-4.4,BDOORZ,1);
  // the ten jacks pop one by one
  JBA.forEach(j=>j.scale.setScalar(1));if(name==='ten')TEN.forEach((j,i)=>{const q=pop(t,TW('Ten screws')+.25+i*.14,.25);j.scale.setScalar(1+.25*Math.max(0,Math.sin(cl((t-(TW('Ten screws')+.25+i*.14))/.35)*PI)));});
  // pipes + fill on the far stretch
  const FH=fillH(t);FILL.visible=FH>.01;FILL.scale.y=Math.max(.001,FH);
  PIPE.forEach((g,i)=>{const t0=T_FIX+.45+i*.5,f=PH.fall(t,t0,3.2,{e:.15,n:1});const vis=t>=t0-.3||t<T_FIX?t>=T_FIX:false;g.visible=t>=T_FIX&&FH<1.0;g.position.set(PX,.42+(t<t0?3.2:f.y),PZ0-i*3.95);});
  LAD.visible=t>=T_FIX;TRL.position.y=0;
  // effects
  RAIN.visible=false;RIP.forEach(m=>m.visible=false);FLY.visible=false;PUFF.visible=false;CRK.visible=false;
  CARTW.visible=HORSE.g.visible=name==='swamp';
  if(name==='swamp'){rain(t,0,-1);ripples(t);KIT.bset(HORSE,-2.1,-1.2,.35,{walk:1,ph:t*3});HORSE.g.rotation.x=-.12;HORSE.g.position.y=-.06;}
  if(name==='sick')flies(t,[-2.0,0,1.6]);
  if(name==='pipes')for(let i=0;i<4;i++)if(t>T_FIX+.45+i*.5+PH.drop(3.2)-.02&&t<T_FIX+.45+i*.5+PH.drop(3.2)+1.4){puffs(t,T_FIX+.45+i*.5+PH.drop(3.2),[PX,0,PZ0-i*3.95],1.2,1);break;}
  if(name==='tension'){const tc=TW('cracks.')-.1,tq=TW('Too slow')-.1;CRK.visible=t>=tc&&t<tq+.4;CRK.material.opacity=t<tq?1:1-cl((t-tq)/.4);CRK.scale.setScalar(.3+.7*ez(cl((t-tc)/.25)));if(t<tq)puffs(t,tc,[-4.3,1.2+BL,-1.2],.9,.6);}
  if(name==='hook'||name==='higher')puffs(t,a+.05,[4.3,0,-2.5],1,.8);
  // the five days: the sun swings across during the rise shot
  if(name==='rise'){const q=cl((t-a)/(b-a))*5%1;sun.position.set(lerp(-9,9,q),5.2+2*Math.sin(q*PI),6.5);}
}
// ---------- per frame
function update(t){
  if(!PINIT){both(CAST.map(p=>p.g));both([JH,JB,STH,STB,BAL,PIPES,FILL,LAD,FLY,CARTW,HORSE.g,RAIN]);PINIT=1;}
  const s=LIST[_si(t,LIST)],name=s[2],dusk=t>=TW('The city that')-.01;
  env(dusk?'dusk':'day');if(dusk){scene.fog=new THREE.Fog(0xe0a080,30,110);sun.position.set(-9,2.4,4);sun.intensity=2.2;sun.color.set(0xff9a5a);hemi.intensity=.75;hemi.color.set(0xffc0a0);hemi.groundColor.set(0x6a4a5a);}
  else{scene.fog=FOG;FOG.near=30;FOG.far=110;}
  KS.update(t);LIB.seaT.offset.set(t*.01,t*.006);BLUR=1.0;CAPY=70;camera.fov=50;
  SHOTS(t,LIST,{cast:CAST,mb:.3});
  world(t,name,s);
  CAST.forEach(P=>{if(P.g.visible){const c=P.g.position;P.g.rotation.y=Math.atan2(camera.position.x-c.x,camera.position.z-c.z);}});
  W0.visible=KS.visible=name!=='map';
  camera.updateProjectionMatrix();
  caption(t);labels(t);
}
window.DBG={LIST,camera,HOT,BLK,box:o=>{o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o);return [b.min.toArray().map(v=>+v.toFixed(2)),b.max.toArray().map(v=>+v.toFixed(2))];}};
