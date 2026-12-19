// ===== THE TOWN WITH TWO BARBERS (Dec 18), rebuilt on the train video's engine: slip core + flat puppets + one bright outdoor world.
// Star props: the two barbershops facing each other across a dusty village road. Neat's = glossy mint and gold; Shaggy's = tired brown wood.
// ---------- effects (same sprites as the train video)
const puffT=ctex(256,256,(x,w,h)=>{const cs=[];for(let i=0;i<9;i++){const a=i/9*2*PI;cs.push([128+Math.cos(a)*52,128+Math.sin(a)*46,R(42,60)]);}cs.push([128,128,70]);for(const[d,c,q]of[[0,'#c9b08a',4],[0,'#dcc7a2',0],[-9,'#efe1c4',-3],[-18,'#fbf3e2',-12]]){x.fillStyle=c;for(const[a,b,r]of cs){x.beginPath();x.arc(a+d*.6,b+d,Math.max(2,r+q),0,7);x.fill();}}});
const starT=ctex(128,128,(x)=>{x.translate(64,64);const g=x.createRadialGradient(0,0,0,0,0,40);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,40,0,7);x.fill();x.fillStyle='#fff';for(let i=0;i<4;i++){x.rotate(PI/2);x.beginPath();x.moveTo(-7,0);x.lineTo(0,-62);x.lineTo(7,0);x.fill();}});
const tuftT=ctex(128,128,(x)=>{x.strokeStyle='#6b4423';x.lineCap='round';x.lineWidth=7;for(let i=0;i<5;i++){x.beginPath();x.moveTo(30+i*14,100);x.bezierCurveTo(20+i*16,60,70+i*8,50,50+i*12,18);x.stroke();}});
const spr=(n,map,o={})=>Array.from({length:n},(_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const DST=spr(26,puffT),STAR=spr(14,starT,{color:0xfff2a0,blending:THREE.AdditiveBlending}),TUFT=spr(40,tuftT,{depthWrite:false});
function dust(t,x,y,z,o={}){DST.forEach((s,i)=>{const a=fr(t*(o.rate||1.4)+s.u[0]);s.visible=true;s.position.set(x+(s.u[1]-.5)*(o.w||2)+(o.vx||0)*a,y+a*(o.up||1.2),z+(s.u[2]-.5)*(o.d||2)-a*(o.vz||0));const q=(.3+a*1.4)*(o.s||1);s.scale.set(q,q,1);s.material.opacity=(1-a)*(o.op||.7)*cl(a*8);});}
function stars(t,c,r=.45,o={}){STAR.forEach((s,i)=>{if(i>=(o.n||10))return;const a=fr(t*(o.rate||.9)+s.u[0]),an=s.u[1]*2*PI+t*.6;s.visible=true;s.position.set(c.x+Math.cos(an)*r*(.6+s.u[2]),c.y+Math.sin(an*1.3)*r*.7+a*.2,c.z+Math.sin(an)*r*(.6+s.u[2]));const q=(.05+.2*Math.sin(a*PI))*(o.s||1);s.scale.set(q,q,1);s.material.opacity=Math.sin(a*PI);});}
function tufts(t,t0,c){TUFT.forEach((s,i)=>{const st=t0+i*.04,a=t-st;if(a<0||a>1.6)return;s.visible=true;const vx=(s.u[0]-.5)*1.6,vz=(s.u[1]-.5)*1.6;s.position.set(c.x+vx*a,c.y+.2+1.4*a-4.9*a*a*.5,c.z+vz*a);if(s.position.y<.35)s.position.y=.35;s.material.rotation=s.u[2]*6+a*3*(s.u[0]-.5);const q=.13+.05*s.u[2];s.scale.set(q,q,1);});}
// ---------- light moods (day, then golden sunset for the ending)
const MOOD={day:{a:0x2f7fe0,b:0x8cc6f5,c:0xe8f5fb,sc:0xfff0c8,sd:[-.55,.55,.6],sun:0xfff0d0,si:2.7,h:1.55,hc:0xcfe6ff,hg:0x8f9a5a,fog:0xc6e2f2,tint:[1.02,1,.97],hill:[0x7fa9c8,0x86b496,0x84b568],cl:0xffffff},
 eve:{a:0x4a4a9a,b:0xf08a6a,c:0xffd27a,sc:0xffb050,sd:[.8,.13,-.5],sun:0xffb066,si:3.0,h:1.15,hc:0xd9b8e8,hg:0xa86a4a,fog:0xf5b98a,tint:[1.06,.97,.9],hill:[0x9a7aa8,0xa8808a,0x9a8a5a],cl:0xffc9b0}};
function mood(n){const m=MOOD[n],u=skyM.uniforms;u.a.value.setHex(m.a);u.b.value.setHex(m.b);u.c.value.setHex(m.c);u.sc.value.setHex(m.sc);u.sd.value.set(...m.sd);sun.color.setHex(m.sun);sun.intensity=m.si;hemi.intensity=m.h;hemi.color.setHex(m.hc);hemi.groundColor.setHex(m.hg);scene.fog.color.setHex(m.fog);PU.tint.value.setRGB(...m.tint);hillM.forEach((q,i)=>q.color.setHex(m.hill[i]));CL.forEach(c=>c.material.color.setHex(m.cl));}
// ---------- camera
let SHK=0;function CAM(p,l,fov=46,o={}){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);const d=o.foc||Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.F.value=d;PU.K.value=o.blur??17;camera.updateProjectionMatrix();}
const mixA=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u)),V3=(a)=>new THREE.Vector3(...a);
const hit=(t,a,s=.05,r=5)=>t>a?s*Math.exp(-(t-a)*r):0;
// ---------- materials + signs
const M={mint:GL(0x7fd3bf,.32,.05),mintD:GL(0x3f9f8a,.3,.05),gold:GL(0xf0b429,.18,.85),cream:GL(0xfff3dc,.4),red:GL(0xc8261e,.22,.1),chrome:GL(0xdfe5ec,.12,.95),black:GL(0x1b1d22,.3,.2),
 wood:LM(0xffffff,{map:rep(TX.wood,1,1)}),woodD:LM(0x8a6a4a,{map:rep(TX.wood,1,1)}),plank:LM(0xb8946a,{map:rep(TX.wood,3,3)}),brown:LM(0x9a6a44),rust:LM(0x7a4a2e),dirtyW:LM(0xd8c7a6),
 roof:LM(0xffffff,{map:rep(TX.tiles,1.4,1.4)}),stone:LM(0xffffff,{map:rep(TX.stone,2,1)}),glassB:LM(0x9fd3ec),lamp:new THREE.MeshBasicMaterial({color:0xfff2c8}),leather:GL(0x6b3a22,.5,.05),pink:LM(0xff8fb0),green:LM(0x5f9c36)};
const mirT=ctex(128,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#e8f6ff');g.addColorStop(1,'#9fcbe6');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.moveTo(20,h);x.lineTo(70,0);x.lineTo(92,0);x.lineTo(42,h);x.fill();x.beginPath();x.moveTo(60,h);x.lineTo(110,0);x.lineTo(118,0);x.lineTo(68,h);x.fill();});M.mir=new THREE.MeshBasicMaterial({map:mirT});
const checkT=ctex(256,256,(x,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#1d1d24':'#f6f2ea';x.fillRect(i*32,j*32,32,32);}});M.check=GL(0xffffff,.18,.05,{map:rep(checkT,3,3)});
function signT(word,bg,fg,o={}){return ctex(1024,256,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);if(o.trim){x.strokeStyle=o.trim;x.lineWidth=16;x.strokeRect(14,14,w-28,h-28);}
  if(o.grain){for(let i=0;i<40;i++){x.fillStyle=`rgba(60,35,15,${R(.1,.25)})`;x.fillRect(0,R(0,h),w,R(2,6));}}
  x.save();x.translate(w/2,h/2+10);x.rotate(o.rot||0);x.font=`900 ${o.size||150}px Mont`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=18;x.strokeStyle='#1a1210';x.strokeText(word,0,0);x.fillStyle=fg;x.fillText(word,0,0);x.restore();
  if(o.peel){x.fillStyle=bg;for(let i=0;i<9;i++){x.beginPath();x.arc(R(60,w-60),R(30,h-30),R(8,22),0,7);x.fill();}}});}
const stripeT=(c,fade)=>ctex(128,256,(x,w,h)=>{x.fillStyle=fade?'#e9dfc8':'#ffffff';x.fillRect(0,0,w,h);const cols=fade?['#b0574a','#7a8aa0']:['#d8261e','#1f4fa8'];for(let i=-4;i<8;i++){x.fillStyle=cols[(i+8)%2];x.beginPath();x.moveTo(0,i*48);x.lineTo(w,i*48+64);x.lineTo(w,i*48+88);x.lineTo(0,i*48+24);x.fill();}},[1,1]);
const awnT=(a,b,fade)=>ctex(256,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?a:b;x.fillRect(i*32,0,32,h);}if(fade){x.fillStyle='rgba(120,90,60,.35)';x.fillRect(0,0,w,h);}},[1,1]);
// ---------- one barbershop: local front at z=0 facing +z, width along x (7.4), depth into -z
function barberChair(b,x,z,rich,ry=0){const c=Math.cos(ry),s=Math.sin(ry),P=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c];
  if(rich){b.cyl(.34,.42,.12,M.chrome,P(0,.36,0));b.cyl(.09,.09,.3,M.chrome,P(0,.52,0));b.box(.78,.18,.7,M.red,P(0,.74,0),[0,ry,0]);b.box(.78,.85,.16,M.red,P(0,1.2,-.32),[0,ry,0]);b.box(.42,.26,.12,M.red,P(0,1.76,-.33),[0,ry,0]);
    for(const q of[-1,1]){b.box(.1,.08,.6,M.chrome,P(q*.44,1.0,-.02),[0,ry,0]);b.box(.06,.2,.06,M.chrome,P(q*.44,.88,.22),[0,ry,0]);}b.box(.6,.06,.3,M.chrome,P(0,.42,.46),[0,ry,0]);b.sph(.05,M.gold,P(.44,1.05,.27));b.sph(.05,M.gold,P(-.44,1.05,.27));}
  else{for(const q of[-1,1])for(const r of[-1,1])b.box(.07,.45,.07,M.woodD,P(q*.32,.52,r*.28),[0,ry,0]);b.box(.74,.08,.66,M.wood,P(0,.76,0),[0,ry,.04]);b.box(.74,.8,.08,M.woodD,P(0,1.18,-.32),[-.08,ry,.05]);b.box(.5,.06,.06,M.woodD,P(0,.45,.3),[0,ry,0]);}}
function shop(o){const g=G(scene),b=new Bld(),W=o.wall,T=o.trim,rich=o.rich;
  b.box(7.4,.3,6,o.floor,[0,.15,-2.8]);b.box(7.6,.16,.6,M.stone,[0,.08,.3]);
  b.box(7.4,3.4,.25,W,[0,1.85,-5.7]);for(const s of[-1,1])b.box(.25,3.4,5.8,W,[s*3.6,1.85,-2.8]);b.box(7.7,.25,6.3,o.roof,[0,3.66,-2.8]);
  for(const xx of[-3.6,1.0,3.6])b.box(.32,3.3,.34,T,[xx,1.95,0]);b.box(4.4,.7,.24,W,[-1.3,.65,0]);b.box(4.6,.12,.36,T,[-1.3,1.05,.03]);b.box(7.6,.5,.34,T,[0,3.35,0]);
  b.box(4.4,.08,.1,T,[-1.3,2.75,0]);
  b.box(8.0,1.9,.26,W,[0,4.5,.05]);b.box(8.3,.2,.45,T,[0,5.5,.1]);b.box(8.0,.14,.34,T,[0,3.62,.08]);
  // open door leaf swung inside
  const dg=o.oldDoor?M.woodD:M.mintD;b.box(.08,2.35,1.05,dg,[3.38,1.5,-.6]);b.box(.04,.9,.6,M.glassB,[3.33,2.0,-.6]);b.sph(.05,M.gold,[3.32,1.4,-1.0]);
  // flower box under the window
  b.box(4.3,.3,.4,o.rich?M.cream:M.woodD,[-1.3,.45,.32]);for(let i=0;i<9;i++){b.sph(.14,M.green,[-3.2+i*.47,.68,.34]);if(o.rich||i%3==0)b.sph(.08,[M.red,M.pink,M.gold][i%3],[-3.2+i*.47,.8,.42]);}
  // back wall: shelf with bottles, clock, framed pictures
  b.box(4.4,.08,.35,T,[-1.0,1.6,-5.45]);b.box(4.4,.08,.35,T,[-1.0,2.3,-5.45]);
  for(let i=0;i<10;i++){const m=[M.red,M.mint,M.gold,M.glassB,M.pink][i%5],x0=-3.0+i*.42;b.cyl(.07,.08,.26,m,[x0,1.78,-5.42]);b.sph(.05,M.black,[x0,1.95,-5.42]);if(i%2)b.cyl(.06,.06,.22,m,[x0+.1,2.45,-5.42]);}
  b.cyl(.42,.42,.08,T,[2.0,2.75,-5.52],[PI/2,0,0],28);b.cyl(.36,.36,.09,M.cream,[2.0,2.75,-5.5],[PI/2,0,0],28);b.box(.04,.28,.02,M.black,[2.0,2.86,-5.45]);b.box(.2,.04,.02,M.black,[2.08,2.75,-5.45],[0,0,o.rich?0:-.9]);
  // mirror on the side wall (door side), long counter
  b.box(.1,1.5,1.9,T,[3.44,1.95,-3.3]);b.box(.06,1.32,1.72,o.rich?M.mir:LM(0xa9bcbf),[3.4,1.95,-3.3]);if(!o.rich){b.box(.03,1.2,.03,M.black,[3.36,2.0,-3.0],[.5,0,0]);b.box(.03,.7,.03,M.black,[3.36,1.7,-3.5],[-.7,0,0]);}
  b.box(.5,.9,2.4,o.rich?M.mintD:M.woodD,[3.2,.75,-3.3]);b.box(.56,.06,2.46,o.rich?M.cream:M.wood,[3.2,1.22,-3.3]);
  for(const cz of(o.chairs||[]))barberChair(b,cz[0],cz[1],rich);
  // hanging lamps
  for(const lx of[-2.2,.4]){b.cyl(.01,.01,.5,M.black,[lx,3.3,-2.6]);b.lat([[0,0],[.22,-.02],[.2,.18],[.05,.26],[0,.26]],T,[lx,2.85,-2.6]);b.sph(.08,M.lamp,[lx,2.86,-2.6]);}
  // awning over the window
  const aw=new THREE.Mesh(new THREE.PlaneGeometry(4.8,1.4),GL(0xffffff,.6,0,{map:o.awn,side:THREE.DoubleSide}));aw.position.set(-1.3,3.0,.62);aw.rotation.x=-PI/2+.65;aw.castShadow=true;g.add(aw);
  if(!o.rich)aw.rotation.z=.05;
  b.done(g,INK1,[M.lamp,M.mir]);
  // glass (separate so it stays see-through)
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(4.35,1.95),new THREE.MeshStandardMaterial({color:0xcfefff,roughness:.05,metalness:.2,envMap:ENV,transparent:true,opacity:o.rich?.14:.22,depthWrite:false}));gl.position.set(-1.3,2.05,.02);g.add(gl);
  // sign board
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.6),GL(0xffffff,.35,.05,{map:o.sign}));sg.position.set(0,4.5,.2);sg.rotation.z=o.rich?0:-.035;g.add(sg);
  // barber pole on its bracket
  const pt=o.pole;pt.wrapS=pt.wrapT=THREE.RepeatWrapping;const pole=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,1.3,24,1,true),GL(0xffffff,.15,.05,{map:pt}));pole.position.set(4.05,2.1,.38);if(!o.rich)pole.rotation.z=.08;g.add(pole);
  const pb=new Bld();pb.sph(.17,o.rich?M.gold:M.rust,[4.05,2.82,.38]);pb.cyl(.17,.17,.1,o.rich?M.gold:M.rust,[4.05,2.76,.38]);pb.cyl(.17,.17,.1,o.rich?M.gold:M.rust,[4.05,1.44,.38]);pb.sph(.1,o.rich?M.gold:M.rust,[4.05,1.36,.38]);pb.box(.3,.06,.06,M.black,[3.9,2.5,.25]);pb.box(.3,.06,.06,M.black,[3.9,1.7,.25]);
  const pp=pb.done(g,INK1);if(!o.rich){pp.position.set(.18,.02,0);pp.rotation.z=.08;}
  const lt=new THREE.PointLight(0xffd9a0,o.rich?9:6,11,1.6);lt.position.set(-1,3.0,-2.6);g.add(lt);
  g.pt=pt;return g;}
const NS=shop({rich:1,wall:M.mint,trim:M.gold,floor:M.check,roof:M.roof,sign:signT("NEAT'S",'#1d5a4a','#ffd23a',{trim:'#f0b429',size:170}),pole:stripeT(),awn:awnT('#d8261e','#fff8ec'),chairs:[[-2.5,-2.1],[-.3,-2.1]]});
NS.position.set(-4.4,0,37.5);NS.rotation.y=PI/2;
const SS=shop({wall:M.dirtyW,trim:M.brown,floor:M.plank,roof:M.roof,oldDoor:1,sign:signT("SHAGGY'S",'#8a5a36','#f4e6c8',{grain:1,peel:1,rot:-.05,size:150}),pole:stripeT(0,1),awn:awnT('#9a6a5a','#e6d6b6',1),chairs:[[-1.3,-2.0]]});
SS.position.set(4.4,0,37.5);SS.rotation.y=-PI/2;
{// Shaggy's shop is tired: cobwebs, hair on the floor, a broom, a crack in the window frame
 const b=new Bld(),hm=LM(0x6b4423);for(let i=0;i<14;i++)b.sph(R(.06,.12),hm,[R(-2.6,0),.32,R(-3,-1)],[1.4,.3,1]);b.cyl(.025,.025,1.5,M.woodD,[-3.2,1.0,-4.9],[0,0,.35]);b.box(.4,.3,.08,M.brown,[-2.95,.28,-4.9],[0,0,.35]);
 for(let i=0;i<5;i++)b.box(.012,.6,.012,LM(0xeeeeee),[-3.45+i*.03,3.25,-5.45+i*.08],[0,0,.7+i*.15]);b.done(SS,null);}
// ---------- the rest of the village street (cottage shops, fences, lamp posts)
{const b=new Bld();const C2=[LM(0xf3d9b0),LM(0xd98c6a),LM(0xa9c9e0),MAT.cream,LM(0xe8b86a),MAT.brick];
 for(const[x,z,s,ri,w]of[[-8,25.5,1.3,0,0],[-8,49.2,1.3,0,1],[-8.3,57.5,1.2,0,2],[8,25.4,1.3,1,3],[8,49.6,1.3,1,4],[8.3,58,1.2,1,5],[-8.6,17,1.2,0,3],[8.6,16.5,1.2,1,1]])house(b,x,0,z,s,C2[w],w%2?MAT.slate:MAT.thatch,ri?-PI/2:PI/2);
 for(const z of[30.5,44.5,63])for(const s of[-1,1]){b.cyl(.06,.08,3.4,M.black,[s*4.25,1.7,z]);b.box(.3,.4,.3,M.black,[s*4.25,3.5,z]);b.sph(.13,M.lamp,[s*4.25,3.5,z]);b.box(.4,.06,.4,M.black,[s*4.25,3.74,z]);}
 for(const[x,z]of[[-4.3,32.2],[4.3,43]]){b.box(.5,.5,.5,M.wood,[x,.25,z]);b.box(.45,.45,.45,M.woodD,[x+.1,.72,z+.05],[0,.4,0]);}
 b.done(scene,INK1,[M.lamp]);}
const TOWNTREE=[[-13.5,32],[-13.5,44],[13.5,31.5],[13.5,45],[-12.5,21],[12.5,20.5]].map(([x,z],i)=>{const m=add(scene,[T1,T2,T3][i%3],leafM,[x,0,z]);m.scale.setScalar(1.3);add(m,trunkG,trunkM);return m;});
// ---------- props: scissors, comb, hand mirror, the bird
function mkScissors(){const g=G(scene),bl=[];for(const s of[-1,1]){const p=G(g),b=new Bld();b.box(.03,.26,.012,M.chrome,[0,.15,0]);b.a(new THREE.ConeGeometry(.016,.06,6),M.chrome,[0,.31,0]);b.tor(.045,.012,M.red,[s*.03,-.04,0]);b.done(p,INK(.006));bl.push(p);p.s=s;}
  g.set=(open)=>bl.forEach(p=>p.rotation.z=p.s*open*.35);g.visible=false;return g;}
const SCI=mkScissors(),SCI2=mkScissors();
const MIR=(()=>{const g=G(scene),b=new Bld();b.cyl(.16,.16,.03,M.gold,[0,0,0],[PI/2,0,0],28);b.cyl(.13,.13,.035,M.chrome,[0,0,.002],[PI/2,0,0],28);b.box(.05,.22,.03,M.gold,[0,-.26,0]);b.done(g,INK(.006));g.visible=false;return g;})();
const BIRD=(()=>{const g=G(scene),b=new Bld(),bd=LM(0xf2b64a),dk=LM(0x2a1c14);b.sph(.11,bd,[0,.1,0],[1,.85,1.2]);b.sph(.075,bd,[0,.2,.09]);b.a(new THREE.ConeGeometry(.03,.07,8),LM(0xff7a1e),[0,.2,.18],[PI/2,0,0]);for(const s of[-1,1]){b.sph(.018,dk,[s*.045,.23,.15]);b.sph(.05,LM(0xe09a2a),[s*.1,.11,-.01],[.4,.7,1.1]);}b.box(.05,.02,.12,LM(0xe09a2a),[0,.12,-.14],[.5,0,0]);b.done(g,INK(.008));g.visible=false;return g;})();
// ---------- cast (flat puppets, same as the train video)
const STR=pup({coat:'#a35a2a',shirt:'#f4e6c8',lapel:1,kerchief:'#2f6fbf',buttons:'#3a2416',flaps:1,hairS:'messy',hair:'#6a4a2a',stubble:1,glove:'#f1e6d0',boot:'#4a2e1c',stitch:1});
const STR2=pup({coat:'#a35a2a',shirt:'#f4e6c8',lapel:1,kerchief:'#2f6fbf',buttons:'#3a2416',flaps:1,hairS:'side',hair:'#6a4a2a',glove:'#f1e6d0',boot:'#4a2e1c',stitch:1});
const NEAT=pup({coat:'#fbfbf6',collar:'mandarin',collarC:'#fbfbf6',dbl:'#2f9f8a',bowtie:'#d8322a',hairS:'slick',hair:'#1c1c2a',must:'#1c1c2a',glove:'#ffffff',boot:'#1a1a1a',pens:1,stitch:1});
const SHAG=pup({coat:'#e7c88a',plaid:1,apron:'#5f8aa0',stains:1,hairS:'wild',hair:'#8a5a2a',stubble:1,freckles:1,glove:'#f1e6d0',boot:'#6b4423',stitch:1});
const CR=[pup({...OUTFIT.farmer}),pup({...OUTFIT.woman}),pup({...OUTFIT.baker}),pup({...OUTFIT.kid})];
const EXN=[OUTFIT.oldwoman,OUTFIT.pastry,OUTFIT.farmer,{...OUTFIT.woman,coat:'#c0392b',hair:'#3a2418'},OUTFIT.professor,{...OUTFIT.kid,coat:'#e8a030'},OUTFIT.baker,{...OUTFIT.digger,glasses:0}];
const EX=EXN.map(o=>pupExtra(o,{lw:1.5}));
const MAIN=[STR,STR2,NEAT,SHAG,...CR];
// the long Friday line: clones of the extras
const LINE=[];{const path=[[3.3,38.7],[3.3,21],[12,21],[12,31]];const pts=[];let acc=0;for(let i=0;i<path.length-1;i++){const[a,b]=[path[i],path[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=(i?1.05-acc:0);d<L;d+=1.05){pts.push([a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L]);acc=L-d;}}
 pts.forEach((p,i)=>{const e=EX[i%8],g=e.g.clone();scene.add(g);g.visible=false;g.p=[p[0]+(i%3-1)*.12,p[1]];LINE.push(g);});}
// ---------- helpers
const ph=(P,t,x,z,beats,o={})=>{if(o.fwd){const dx=camera.position.x-x,dz=camera.position.z-z,L=Math.hypot(dx,dz)||1;x+=dx/L*o.fwd;z+=dz/L*o.fwd;}pput(P,x,z,{y:o.y||0,s:o.s||1,flip:o.flip});prun(P,t,beats,{});};
function pcan(P,cx,cy){P.g.updateMatrixWorld(true);const u=(cx/P.W-.5)*(P.pl.scale.x),v=1-cy/P.H;P.pl.updateMatrixWorld(true);return new THREE.Vector3(u*P.HT*P.W/P.H,(v-.5)*P.HT,.02).applyMatrix4(P.pl.matrixWorld);}
const headTop=(P,dy=0)=>pcan(P,360,250+dy);
function holdS(S,P,side,open,o={}){P.g.updateMatrixWorld(true);const h=phand(P,side);S.visible=true;S.position.copy(h);S.position.y+=o.dy||.05;S.lookAt(camera.position);S.rotateZ(o.rz??.6);S.set(open);S.scale.setScalar(o.s||1);}
const snip=(t,a)=>{const q=fr((t-a)/.53);return t<a?.9:Math.abs(Math.cos(q*PI))*.9;};
const crowd=(t,list)=>list.forEach(([e,x,z,o])=>pidle(EX[e],t,x,z,{ph:e*1.3,...(o||{})}));
const W1=(sh,a)=>sh.localToWorld(V3(a));
const NEATSIT=[-6.5,37.8],SHCH=[6.4,36.2];
let EVE=0;
const SH=[
// 0 A stranger walked past the best barbershop in town. (Neat waves him in; he walks right past)
[0,(t,d,u)=>{const z=32.6+1.3*t;ph(STR,t,-1.4,z,[[-1,'down',{walk:1.2,dir:1,eyes:'open',smile:.2,turn:.3}],[1.6,'down',{walk:1.2,dir:1,eyes:'smug',smirk:1,turn:-.4,look:[1,0]}]]);dust(t,-1.4,.05,z-.3,{w:.4,d:.4,s:.3,op:.35,up:.25,rate:2});
  ph(NEAT,t,-3.85,35.3,[[-1,'present',{eyes:'happy',smile:1,mouth:.5,mouthS:'D',turn:.4}],[2.3,'shrug',{eyes:'wide',brow:'up',mouth:.4,mouthS:'O',turn:.4}]]);stars(t,headTop(NEAT,40),.35,{n:6,s:.8});
  pext(EX[2],t,1.8,48,1.8,20,{sp:.9});pext(EX[5],t,2.4,22,2.4,50,{sp:1.0,t0:-6});
  const a=ez(u);CAM([lerp(2.7,2.5,a),lerp(1.2,1.35,a),z-lerp(1.2,1.8,a)],[-2.9,1.55,z+2.0],48,{blur:14,foc:Math.hypot(4.1,1.6)});}],
// 1 Then he sat down in a dusty little shop...
[3.08,(t,d,u)=>{const a=k(t,3.1,5.6);const x=lerp(-.6,3.95,a),z=lerp(35.6,39.6,a);ph(STR,t,x,z,[[3,'down',{walk:1.3,dir:1,eyes:'happy',smile:.7}]]);dust(t,x,.05,z-.2,{w:.4,d:.4,s:.3,op:.35,up:.25,rate:2});
  ph(NEAT,t,-3.85,35.3,[[3,'cross',{eyes:'angry',brow:'angry',smile:-.5,turn:.5}]]);pext(EX[0],t,-2.6,44,-2.6,26,{sp:.7});crowd(t,[[6,-3.4,41.5]]);
  const b=ez(u);CAM([lerp(-3.4,-2.6,b),lerp(1.9,1.6,b),lerp(32.4,33.6,b)],[lerp(2.6,4.4,b),1.9,39.0],48,{blur:9});}],
// 2 ...where the barber's hair looked like a bird had slept in it. / On purpose.
[5.7,(t,d,u)=>{ph(STR,t,SHCH[0],SHCH[1],[[5,'down',{sit:1,eyes:'happy',smile:.8,turn:.2}],[9.45,'down',{sit:1,eyes:'smug',smirk:1,brows:1,turn:.35,look:[-1,0]}]],{y:.42,fwd:.42});
  ph(SHAG,t,7.0,37.5,[[5,'wave',{eyes:'happy',smile:1,mouth:.6,mouthS:'D',turn:-.3}],[7.9,'shrug',{eyes:'wide',brow:'up',mouth:.5,mouthS:'O',turn:-.3,sweat:.6}]]);
  const bp=pop(t,7.94,.35);if(bp>0){BIRD.visible=true;BIRD.position.copy(headTop(SHAG,-5));BIRD.position.y+=-.12+.12*bp;BIRD.scale.setScalar(Math.max(.01,bp*1.15));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);BIRD.rotation.z=.15*Math.sin(t*9);}
  const a=ez(k(t,5.7,9.3)),c=pop(t,9.47,.3);const p0=[1.7,1.75,36.9],p1=[2.9,1.65,36.7],p2=[4.0,1.35,36.1];CAM(mixA(mixA(p0,p1,a),p2,c),mixA([6.6,1.55,36.8],[6.4,1.25,36.3],c),lerp(46,40,c),{blur:lerp(12,18,c)});SHK=hit(t,7.94,.03)+hit(t,9.47,.04);}],
// 3 The town had only two barbers. Mister Neat, with the perfect hair and the shiny chairs.
[10.49,(t,d,u)=>{const a=ez(k(t,10.5,12.6)),b=ez(k(t,12.5,15.6));
  ph(NEAT,t,-5.7,38.9,[[10,'down',{eyes:'happy',smile:.8,turn:.3}],[12.5,'show',{eyes:'smug',smirk:1,turn:.4,hR:[500,330]}],[14.6,'present',{eyes:'happy',smile:1,mouth:.5,mouthS:'D',turn:.4}]]);if(t>12.5&&t<14.6)holdS(SCI2,NEAT,'R',0,{rz:1.6,s:1.2});
  stars(t,headTop(NEAT,30),.35,{n:t>13.7?10:4});if(t>14.6)stars(t+.5,W1(NS,[-1.4,1.1,-2.1]),.9,{n:10,s:1.3});
  crowd(t,[[1,-3.2,42.0],[3,3.0,33.2]]);pext(EX[4],t,-1.6,24,-1.6,50,{sp:1});pext(EX[7],t,1.9,50,1.9,26,{sp:.9,t0:-3});
  const hi=[0,6.2,28.5],lo=[-2.3,1.95,39.6];const p=b>0?mixA([-.8,3.2,41.6],lo,b):mixA([0,2.2,30],hi,a);const l=b>0?mixA([-4.8,1.2,38.6],[-5.9,1.35,38.8],b):mixA([0,2.0,40],[0,.8,40],a);
  CAM(p,l,b>0?44:58,{blur:b>0?14:6});}],
// 4 And Mister Shaggy, with the worst haircut anyone had ever seen.
[15.79,(t,d,u)=>{ph(SHAG,t,3.95,39.8,[[15,'wave',{eyes:'happy',smile:1,mouth:.7,mouthS:'D',turn:-.2}],[17.4,'shrug',{eyes:'happy',smile:.8,mouth:.4,mouthS:'D',turn:-.2,blush:.5}]]);
  BIRD.visible=true;BIRD.position.copy(headTop(SHAG,-5));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);BIRD.rotation.z=.1*Math.sin(t*7);
  crowd(t,[[0,2.4,43.5,{}],[4,1.8,44.6]]);const a=ez(k(t,15.8,17.3)),c=pop(t,17.42,.35);
  CAM(mixA(mixA([.6,1.3,42.8],[1.5,1.4,41.6],a),[2.3,1.42,40.6],c),mixA([4.0,1.25,39.8],[4.0,1.3,39.8],c),lerp(44,40,c),{blur:16});SHK=hit(t,17.42,.035);}],
// 5 Everyone went to Mister Neat. Why wouldn't you? Just look at him.
[19.68,(t,d,u)=>{crowd(t,[[0,-3.15,36.6],[1,-3.05,37.7],[2,-3.2,38.8],[3,-3.0,39.9],[4,-3.15,41.0],[5,-3.05,42.1],[6,-3.2,43.2],[7,-3.0,44.3]]);
  ph(NEAT,t,-3.9,35.25,[[19,'hips',{eyes:'happy',smile:.9,turn:.4}],[22.7,'present',{eyes:'smug',smirk:1,brows:1,turn:.5,blush:.3}]]);stars(t,headTop(NEAT,40),.35,{n:t>22.7?10:3});
  const a=ez(k(t,19.7,22.6)),c=pop(t,22.73,.35);CAM(mixA(mixA([.6,1.7,46.5],[.2,1.65,39.5],a),[-1.6,1.7,36.9],c),mixA(mixA([-3.1,1.2,41.5],[-3.4,1.3,36.4],a),[-3.9,1.4,35.25],c),lerp(44,40,c),{blur:15});SHK=hit(t,22.73,.03);}],
// 6 But the stranger noticed something.
[24.01,(t,d,u)=>{ph(STR,t,SHCH[0],SHCH[1],[[24,'think',{sit:1,eyes:'open',brow:'up',look:[1,0],turn:.3}],[25.3,'chin',{sit:1,eyes:'smug',smirk:1,look:[1,0],turn:.3}]],{y:.42,fwd:.42});
  ph(SHAG,t,7.4,37.6,[[24,'down',{eyes:'closed',smile:.6,turn:.3}]]);BIRD.visible=true;BIRD.position.copy(headTop(SHAG,-5));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);
  ph(NEAT,t,-3.9,35.25,[[24,'hips',{eyes:'smug',smirk:1,turn:.4}]]);
  const a=ez(u);CAM([lerp(4.8,5.0,a),1.45,lerp(38.6,38.2,a)],[6.4,1.15,36.0],46,{blur:12});}],
// 7 A barber can't cut his own hair. Not the back. Not properly.
[26.14,(t,d,u)=>{const ws=t>28.3?Math.sin(t*14)*.5+.5:0;
  ph(NEAT,t,-7.45,35.25,[[26,'face',{eyes:'open',look:[1,-1],turn:-.5,hR:[330,250]}],[28.3,'face',{eyes:'wide',brow:'up',mouth:.5,mouthS:'O',sweat:1,turn:-.5,hR:[250+60*ws,230]}],[29.3,'scared',{eyes:'wide',brow:'sad',mouthS:'wavy',sweat:1,turn:-.4}]]);
  if(t<29.3)holdS(SCI,NEAT,'R',.5+.4*Math.sin(t*20),{rz:1.8,s:1.25});else{SCI.visible=true;const q=cl((t-29.3)/.35);SCI.position.set(-7.25,lerp(1.3,.38,q*q),35.6);SCI.rotation.set(0,0,q*5);}
  const a=ez(u),c=pop(t,28.3,.3);CAM(mixA([-5.4,1.6,37.4],[-5.7,1.5,36.8],a),[-7.6,1.25,34.9],lerp(46,40,c),{blur:12});SHK=hit(t,29.55,.03);}],
// 8 So who gave Mister Neat that perfect haircut? There was only one other barber in town.
[30.35,(t,d,u)=>{ph(NEAT,t,-3.9,35.25,[[30,'down',{eyes:'smug',smirk:1,turn:.4,look:[0,-1]}]]);stars(t,headTop(NEAT,40),.3,{n:6});ph(SHAG,t,3.95,39.8,[[30,'down',{eyes:'happy',smile:.8,turn:-.2}],[34.4,'wave',{eyes:'happy',smile:1,mouthS:'D',mouth:.5,turn:-.2}]]);
  BIRD.visible=true;BIRD.position.copy(headTop(SHAG,-5));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);crowd(t,[[2,1.6,27],[5,-2.2,30.5]]);
  const a=ez(k(t,32.9,34.4)),b=ez(u);const pos=[lerp(-2.1,-.4,a),lerp(1.6,1.6,a),lerp(36.3,35.3+b*.6,a)];
  const L1=[-3.9,1.4,35.25],L2=[3.95,1.3,39.4];const ang=a;CAM(pos,mixA(L1,L2,ang),lerp(38,46,a),{blur:lerp(16,12,a),foc:a<.5?Math.hypot(pos[0]+3.9,pos[2]-35.25):Math.hypot(pos[0]-3.95,pos[2]-39.6)});}],
// 9 Mister Shaggy. / And who gave Mister Shaggy that disaster?
[36.0,(t,d,u)=>{ph(SHAG,t,3.95,39.8,[[36,'show',{eyes:'star',smile:1,mouth:.7,mouthS:'D',turn:-.2,hR:[520,360]}],[37.5,'down',{eyes:'happy',smile:.7,brows:1,turn:-.2,look:[0,-1]}]]);if(t<37.5)holdS(SCI,SHAG,'R',.6,{rz:.3,s:.9});
  BIRD.visible=true;BIRD.position.copy(headTop(SHAG,-5));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);BIRD.rotation.z=.15*Math.sin(t*8);if(t>38.3)stars(t,headTop(SHAG,0),.45,{n:4});
  const a=ez(k(t,37,39.6));CAM(mixA([2.2,1.0,40.9],[2.55,1.7,40.3],a),mixA([3.95,1.2,39.8],[3.95,1.45,39.8],a),lerp(46,40,a),{blur:16});SHK=hit(t,36.0,.04);}],
// 10 Mister Neat. (guilty)
[39.66,(t,d,u)=>{ph(NEAT,t,-3.9,35.25,[[39,'scared',{eyes:'wide',brow:'sad',mouthS:'wavy',sweat:1,turn:.4,blush:.6}]]);
  const a=ez(u);CAM([lerp(-1.9,-2.3,a),1.45,lerp(36.7,36.3,a)],[-3.9,1.2,35.25],42,{blur:17});SHK=hit(t,39.7,.05,4);}],
// 11 Snip. Snip. Snip. / The whole street pressed against the window.
[40.56,(t,d,u)=>{ph(STR,t,SHCH[0],SHCH[1],[[40,'down',{sit:1,eyes:'closed',smile:.3,turn:.2}],[42.3,'down',{sit:1,eyes:'open',brow:'up',smile:.2,turn:.2}]],{y:.42,fwd:.42});
  ph(SHAG,t,7.05,37.3,[[40,'point',{eyes:'angry',brow:'angry',mouthS:'teeth',mouth:.3,turn:-.4}]]);{const hp=headTop(STR,130);SCI.visible=true;SCI.position.copy(hp).add(V3([-.05,0,.2]));SCI.lookAt(camera.position);SCI.rotateZ(1.0);SCI.set(snip(t,40.56));SCI.scale.setScalar(1.1);}
  BIRD.visible=true;BIRD.position.copy(headTop(SHAG,-5));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);
  for(const s of[40.56,41.09,41.62])if(t>s)tufts(t,s,headTop(STR,40));
  const c4=[[0,3.7,35.4],[1,3.75,36.4],[2,3.65,37.4],[3,3.75,38.2]];CR.forEach((P,i)=>{const q=c4[i];ph(P,t,q[1],q[2],[[40,'down',{eyes:'wide',brow:'up',mouth:.5+.1*i,mouthS:'O',turn:.2*(i-1.5),look:[1,0]}],[43.4+i*.2,'cheer',{eyes:'star',smile:1,mouth:.7,mouthS:'D'}]]);});crowd(t,[[1,2.7,35.0],[6,2.6,38.0]]);
  const a=ez(k(t,42.15,43.4));CAM(mixA([4.9,1.55,35.0],[5.7,1.45,35.2],a),mixA([6.6,1.3,36.6],[3.7,1.25,36.9],a),lerp(42,48,a),{blur:lerp(16,12,a),foc:a>.5?3.5:2.0});
  SHK=hit(t,40.6,.03,7)+hit(t,41.13,.03,7)+hit(t,41.66,.03,7);}],
// 12 Ten minutes later, the stranger stepped outside, with the best haircut the town had ever seen.
[44.66,(t,d,u)=>{const a=k(t,45.9,47.0);const x=lerp(4.6,2.9,a),z=lerp(39.8,39.6,a);ph(STR2,t,x,z,[[44,'down',{walk:a>0&&a<1?1:0,dir:-1,eyes:'happy',smile:.6,turn:-.2}],[47.2,'cheer',{eyes:'star',smile:1,mouth:.7,mouthS:'D'}],[48.6,'hips',{eyes:'smug',smirk:1,brows:1,turn:-.2}]]);
  if(t>46.9)stars(t,headTop(STR2,30),.4,{n:12,s:1.2});
  CR.forEach((P,i)=>{const q=[[3.3,38.5],[3.3,41.0],[2.3,38.1],[2.3,41.4]][i];ph(P,t,q[0],q[1],[[44,'down',{eyes:'open',look:[1,0]}],[47.0+i*.12,i%2?'clap':'cheer',{eyes:'star',smile:1,mouth:.8,mouthS:'D',clap:i%2,jump:i==3?1:0}]]);});
  crowd(t,[[0,5.4,42.4],[4,5.6,37.2]]);
  const b=ez(u);CAM(mixA([-1.7,.8,39.7],[-.9,1.3,39.7],b),[3.2,1.3,39.6],lerp(50,46,b),{blur:12,foc:4.2});SHK=hit(t,47.0,.03);}],
// 13 By Friday, the line outside Mister Shaggy's door went all the way around the block. (golden hour)
[50.3,(t,d,u)=>{EVE=1;LINE.forEach(g=>{g.visible=true;g.position.set(g.p[0],0,g.p[1]);g.rotation.y=Math.atan2(camera.position.x-g.p[0],camera.position.z-g.p[1]);});
  ph(SHAG,t,4.0,39.9,[[50,'wave',{eyes:'happy',smile:1,mouth:.6,mouthS:'D',turn:-.2}]]);ph(STR2,t,2.6,40.6,[[50,'hips',{eyes:'happy',smile:1}]]);
  const a=ez(u);CAM(mixA([-3.5,4.2,46],[-7.5,15,24],a),mixA([3,1,36],[5,0,27],a),48,{blur:4});}],
// 14 And Mister Neat sat in his shiny empty shop, staring at the perfect hair he couldn't even cut himself.
[55.31,(t,d,u)=>{EVE=1;ph(NEAT,t,NEATSIT[0],NEATSIT[1],[[55,'hold',{sit:1,eyes:'sad',brow:'sad',smile:-.6,turn:.3,look:[1,-1],hL:[140,660]}],[58.4,'hold',{sit:1,eyes:'sad',brow:'sad',smile:-.8,tears:.6,turn:.3,look:[1,-1],hL:[140,660]}]],{y:.42,fwd:.42});
  NEAT.g.updateMatrixWorld(true);const h=phand(NEAT,'L');MIR.visible=true;MIR.position.copy(h).add(V3([0,.2,0]));MIR.lookAt(camera.position);MIR.rotateY(1.1);MIR.scale.setScalar(.9);
  const a=ez(u);CAM(mixA([-1.4,1.6,38.5],[-3.5,1.4,38.0],a),[-6.5,1.15,37.8],44,{blur:13});}],
// 15 So be honest. Which chair would you have picked? (pan from Neat's empty chair to Shaggy's busy one)
[61.33,(t,d,u)=>{EVE=1;ph(NEAT,t,NEATSIT[0],NEATSIT[1],[[61,'down',{sit:1,eyes:'sad',brow:'sad',smile:-.4,turn:.3,look:[1,0]}]],{y:.42,fwd:.42});
  ph(STR2,t,SHCH[0],SHCH[1],[[61,'down',{sit:1,eyes:'happy',smile:1,turn:-.2}]],{y:.42,fwd:.42});ph(SHAG,t,7.05,37.3,[[61,'wave',{eyes:'happy',smile:1,mouth:.5,mouthS:'D',turn:-.3}]]);
  BIRD.visible=true;BIRD.position.copy(headTop(SHAG,10));BIRD.lookAt(camera.position.x,BIRD.position.y,camera.position.z);LINE.slice(0,6).forEach((g,i)=>{g.visible=true;g.position.set(3.3,0,40.6+i*1.05);g.rotation.y=Math.atan2(camera.position.x-3.3,camera.position.z-g.position.z);});
  const a=ez(k(t,62.35,63.05)),yaw=lerp(PI,0,a),r=2.6;const c=[lerp(-.6,.6,a),1.45,37.4];CAM(c,[c[0]+Math.cos(yaw)*5,1.2,c[2]-Math.sin(yaw)*5],46,{blur:12,foc:6.1});}],
];
const FIN=65.6,CUTS=SH.map(s=>s[0]).slice(1);
// ===== captions: short phrases (yellow on the words that matter)
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/purpose|two barbers|perfect|worst|can't|back|Snip|best|Friday|block|empty|chair/;
const ui=document.getElementById('ui');const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:84px;-webkit-text-stroke:13px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;capEl.style.top=CAPY(t)+'%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const CAPY=t=>70;
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('ONLY 2 BARBERS',50,15,92,10.7,12.5,1);label('BY FRIDAY',50,15,100,50.4,54.9,1);
const PROPS=[SCI,SCI2,MIR,BIRD];
function update(t){
  for(const P of[...MAIN,...EX])P.g.visible=false;LINE.forEach(g=>g.visible=false);PROPS.forEach(p=>{p.visible=false;p.scale.setScalar(1);p.rotation.set(0,0,0);});for(const a of[DST,STAR,TUFT])a.forEach(s=>s.visible=false);
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;EVE=0;SHK=0;
  SH[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();PROPS.forEach(p=>{p.visible=false;p.scale.setScalar(1);p.rotation.set(0,0,0);});for(const s of[DST,STAR,TUFT])s.forEach(q=>q.visible=false);SH[i][1](t,t-a,cl((t-a)/(b-a)));
  NS.pt.offset.y=-t*.45;SS.pt.offset.y=-t*.12;
  mood(EVE?'eve':'day');scene.fog.far=420;
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){const z=j%3===2;if(z)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();world();TILES.forEach(T=>T.g.visible=true);
  const d=new THREE.Vector3();camera.getWorldDirection(d);const tx=camera.position.x+d.x*10,tz=camera.position.z+d.z*10;const sd=EVE?[30,11,-16]:[-24,34,22];const big=camera.position.y>6?60:24;const sc=sun.shadow.camera;if(sc.right!==big){sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.far=big>30?300:130;sc.updateProjectionMatrix();}const mq=big>30?2.5:1;sun.position.set(tx+sd[0]*mq,sd[1]*mq,tz+sd[2]*mq);sun.target.position.set(tx,0,tz);
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[7.94,'sparkle'],[9.47,'thud'],[17.42,'thud'],[22.73,'sparkle'],[29.55,'thud'],[36.0,'ding'],[39.7,'thud'],[40.56,'pop'],[41.09,'pop'],[41.62,'pop'],[47.0,'ding'],[47.05,'sparkle']];
window.PURE=1;window.SHAG=SHAG;window.NEAT=NEAT;window.STR=STR;
window.STAT=()=>renderer.info.render;window.ready=true;
