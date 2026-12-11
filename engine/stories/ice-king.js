// The Ice King (Dec 9): Frederic Tudor ships pond ice to the tropics. build: python3 tools/buildS.py work/lib.js work/puppet.js work/ice.js
const people=[],pets=[];const dust=G(scene);
// ---------- palette: ice blue #7fd3f0, navy #1f3a5f, gold #f2b84b
const PL={};const place=n=>{for(const k in PL)PL[k].visible=k===n;};
// ===== BOSTON: snowy harbour town, frozen pond in front, ship at the wharf behind (winter, cold sea)
PL.bos=G(scene);{const P=PL.bos;const K=KIT.set({ground:'snow',hills:'snow',far:'tree.pine',pieces:[['house',-4.4,-10.5,{wall:0x9a5a44,map:'brick',roof:0xeef4fb}],['house',-7.4,-9.6,{wall:0xc0392b,map:'plank',roof:0xeef4fb,shutter:0xfff4dc}],['house',-1.6,-11.6,{wall:0x3f6f8f,map:'plank',roof:0xeef4fb}],['tree.pine',-6.2,-6.2,1.3],['tree.pine',-9.2,-7.4,1.5],['tree.pine',-3.2,-7.4,1.1]],scatter:{grass:0,flowers:0,rocks:0,bushes:2}});P.add(K);P.K=K;
  LIB.sea(P,30,30,[16,.025,-19.5],LIB.seaTcold);   // harbour water to the right and back
  P.pond=LIB.icePond(P,-.2,-.6,{w:5.2,d:3.4,cx:1.25,cz:-.5,cw:.95,cd:2.6,gx:-1.2,gz:-.5,gw:1.8,gd:1.4,nf:4});
  P.ship=LIB.galleon(P,4.6,-6.2,{s:1.05,ry:-.35,y:-.05,sail:'#f4ead4',plain:1,flag:'#c8352a'});LIB.dock(P,2.8,-3.6,{l:4.5,w:1.4,h:.42,ry:-.35});
  P.plank=LIB.plank(P,[3.1,.47,-4.3],[3.8,1.05,-5.4],{w:.42});
  for(let i=0;i<5;i++)LIB.pine(P,-3.6+i*.18-(i%2)*1.2,-3.4-i*.55,{ts:R0(.6,.9)});
  P.stack=LIB.iceStack(P,1.9,-2.5,{nx:4,ny:3,ry:-.35});LIB.sled(P,-2.4,.6,{ry:.4});LIB.crate(P,3.2,-2.0,{ry:.3});LIB.barrel(P,2.6,-1.6,{});LIB.barrel(P,3.5,-2.6,{});
  for(const[x,z,s]of[[-2.9,-1.4,1],[-3.4,.2,1.1]])LIB.drift(P,x,z,{ds:s});
  P.snow=LIB.snowfall(P,700,[10,6,10],[0,3,-1]);}
// ===== TROPICS: sunny harbour with palms, dock, sea, ship, tiki bar and the ice house (Martinique / Havana / Calcutta)
PL.tro=G(scene);{const P=PL.tro;const K=KIT.set({ground:'sand',hills:'green',far:'',blades:'cobble',scatter:{grass:0,flowers:0,rocks:4,bushes:3}});P.add(K);P.K=K;
  P.sea=LIB.sea(P,400,190,[0,.03,-101]);
  P.ship=LIB.galleon(P,-3.2,-7.6,{s:1.05,ry:.12,y:-.05,sail:'#f4ead4',plain:1,flag:'#c8352a'});LIB.dock(P,-1.4,-3.2,{l:4.2,w:1.3,h:.32,ry:.12});
  for(const[x,z,h,b,r]of[[-3.6,-1.6,3.9,1.1,.2],[3.4,-2.4,4.4,1.2,PI-.2],[4.6,-4.2,3.8,.7,PI],[-5.4,-4.4,4.6,.6,-.3],[6.2,-1.6,4.2,1.0,PI-.5]])LIB.palm(P,x,z,{h,bend:b,ry:r});
  P.bushes=[];for(const[x,z,s]of[[-2.8,-.6,1.1],[2.6,-1.3,1.2],[3.4,-.2,.9],[-4.4,-.8,1.3]])P.bushes.push(LIB.bush(P,x,z,{bs:s,flowers:1}));
  P.bar=LIB.tikiBar(P,1.9,-1.9,{w:2.4,ry:-.25,noSign:1});P.stools=[];for(const sx of[1.2,2.0,2.8])P.stools.push(LIB.stool(P,sx,-.95,{col:0xf2b84b}));
  P.house=LIB.iceHouse(P,-1.9,-1.6,{ry:.25});P.house.visible=false;
  P.cargo=G(P);for(let i=0;i<6;i++)P.cargo.add(LIB.iceBlock(P.cargo,-.6+(i%3)*.5,-.2-Math.floor(i/3)*.45,{ry:(i%2?.15:-.1)}));
  for(let i=0;i<4;i++)LIB.crate(P,-2.4+i*.3,-2.6-i*.1,{ry:.4*i,s:.8});LIB.barrel(P,-2.9,-2.2,{});LIB.lantern(P,-2.4,-2.6,{y:.33,s:1.3});
  for(let i=0;i<40;i++){const x=R0(-3,3),z=R0(-2.5,1.6);if(Math.abs(x)<1.2&&z>-1)continue;PK0([LIB.shell,LIB.starfish,LIB.conch])(P,x,z,{});}
  P.gulls=G(P);}
// ===== PRISON CELL
PL.cel=G(scene);{const P=PL.cel;P.cell=LIB.cell(P);const cl2=new THREE.PointLight(0xffe0b0,4,6,1.2);cl2.position.set(-.5,2.0,.6);P.add(cl2);P.bars=LIB.cellBars(P,1.15);}
// ===== OPEN SEA: the ship under full sail, islands far off
PL.sea=G(scene);{const P=PL.sea;P.night=G(P);LIB.skyDome(P.night,{moon:[10,22,-70]});P.night.visible=false;P.water=LIB.sea(P,400,300,[0,0,-100]);P.ship=LIB.galleon(P,0,-1,{s:1,sail:'#f4ead4',plain:1,flag:'#c8352a'});for(const[x,z,s]of[[-14,-40,6],[18,-55,8],[-2,-12,1.6],[6,-15,2.4],[12,-11,1.4],[-8,-14,2]]){LIB.rock(P,x,z,{rs:s,n:5,col:0x6f8a5a});LIB.bush(P,x,z,{y:s*.35,bs:s*.5});}P.gulls=G(P);}
function R0(a,b){return a+(b-a)*rnd();}function PK0(a){return a[Math.floor(rnd()*a.length)];}
// ---------- cast
const OUT={
  tudor:{coat:'#1f3a5f',shirt:'#ffffff',lapel:1,buttons:'#f2b84b',kerchief:'#ffffff',flaps:1,cap:'tophat',capC:'#1d1a22',hairS:'side',hair:'#7a3e1e',glove:'#ffffff',boot:'#2a1a12',stitch:1},
  paper:{coat:'#7a4a2a',shirt:'#f4efe4',tie:'#2a2a2a',lapel:1,buttons:'#3a2414',cap:'tophat',capC:'#5a5a62',must:'#d9d4cc',hairS:'short',hair:'#d9d4cc',glasses:1,glove:'#ffffff',boot:'#3a2414'},
  cutter:{coat:'#5b6b7a',collar:'point',collarC:'#5b6b7a',belt:'#6b4423',cap:'beret',capC:'#b03a2e',hairS:'short',hair:'#3a2a20',glove:'#c99a4a',boot:'#5a3a1e',stubble:1},
  cutter2:{coat:'#8a5a32',plaid:1,collar:'point',collarC:'#8a5a32',cap:'beret',capC:'#2f6fbf',hairS:'short',hair:'#6a3a1a',glove:'#c99a4a',boot:'#5a3a1e',freckles:1},
  isl:{coat:'#f2b84b',shirt:'#ffffff',shortSleeve:1,collar:'round',collarC:'#ffffff',cap:'straw',hairS:'short',hair:'#2a1a12',glove:'#ffffff',boot:'#6b4423'},
  isl2:{coat:'#e8394a',blouse:'#fbf3e4',collar:'round',collarC:'#fbf3e4',skirt:1,shortSleeve:1,hairS:'long',hair:'#2a1a12',lash:1,lips:'#c23a3a',glove:'#ffffff',boot:'#6a2a1a'},
  isl3:{coat:'#2aa1a8',stripes:'#ffffff',shortSleeve:1,collar:'round',collarC:'#2aa1a8',cap:'straw',hairS:'short',hair:'#3a2a20',must:'#3a2a20',glove:'#ffffff',boot:'#5a3a1e'},
};
const TU=pup(OUT.tudor),DB=pup(OUT.paper),W1=pup(OUT.cutter),W2=pup(OUT.cutter2),C1=pup(OUT.isl),C2=pup(OUT.isl2),C3=pup(OUT.isl3);
const CAST=[TU,DB,W1,W2,C1,C2,C3];let PINIT=0;
const XC=[];
// ---------- extra pieces used by single shots
{const P=PL.bos;P.stk=LIB.iceStack(P,-.9,-.15,{nx:3,ny:3,nz:2});P.stk.visible=false;
  P.big=G(P);for(const[x,z,ny]of[[1.7,-2.1,5],[2.6,-2.9,6],[1.0,-3.0,4]]){const k=LIB.iceStack(P.big,x,z,{nx:4,ny,nz:2,ry:-.35});}P.big.visible=false;
  P.board=LIB.board(P,.72,-.9,{ry:-.15,w:1.05,h:.75,lines:[['1833',70,'#ffd36b'],['180 TONS OF ICE',62,'#ffffff'],['TO CALCUTTA, INDIA',46,'#bdf0ff']]});P.board.visible=false;
  P.barrow=LIB.wheelbarrow(P,-2.3,.35,{ry:.6,col:0x8a5a32});LIB.sawdust(P.barrow,0,0,{y:.55,ss:.45,n:4});P.barrow.visible=false;
  P.sdTop=G(P);for(let i=0;i<3;i++)LIB.sawdust(P.sdTop,-1.34+i*.44,-.32,{y:.9,ss:.55,n:4});P.sdTop.visible=false;P.sd=[];for(const[x,z]of[[-1.75,.25],[-.4,.3],[-1.05,.38],[-1.4,-.6],[-.4,-.6]]){const h=LIB.sawdust(P,x,z,{ss:.9,n:5});h.visible=false;P.sd.push(h);}
  P.fall=G(P);for(let i=0;i<160;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.03,.02,.03),new THREE.MeshBasicMaterial({color:PK0([0xd9a860,0xb9853e,0xf0c987])}));m.u=[rnd(),rnd(),rnd()];P.fall.add(m);}P.fall.visible=false;
  P.chips=G(P);for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.025,.025,.025),new THREE.MeshBasicMaterial({color:0xeaf8ff}));m.u=[rnd(),rnd(),rnd()];P.chips.add(m);}P.chips.visible=false;
  P.cut=LIB.iceBlock(P,-1.2,-.5,{y:-.02});P.cut.visible=false;
  P.gold=G(P);for(const[x,z,r]of[[-.7,.35,.35],[.75,.3,.3],[-1.3,-.1,.25],[1.2,-.2,.28]])LIB.gold(P.gold,x,z,{r,h:.14,n:50});P.gold.visible=false;
  P.throne=LIB.iceStack(P,0,-.35,{nx:3,ny:2,nz:2});P.throne.visible=false;
  P.paper=LIB.newspaper(P,0,1.05,1.3,{w:.62,rx:-.08,ry:.12,rz:-.04});P.paper.visible=false;}
{const P=PL.tro;P.board=LIB.board(P,1.1,-1.5,{ry:-.15,w:.95,h:.62,lines:[['CALCUTTA, 1833',52,'#ffd36b'],['100 TONS',96,'#ffffff'],['STILL FROZEN',52,'#bdf0ff']]});P.board.visible=false;
  P.mount=G(P);for(const[x,z,ny]of[[-1.2,-1.2,3],[-.3,-1.5,4],[.55,-1.2,3]])LIB.iceStack(P.mount,x,z,{nx:3,ny,nz:2});P.mount.visible=false;
  P.bunt=G(P);LIB.bunting(P.bunt,[-3.4,2.4,-1.6],[3.4,2.6,-2.4],{sag:.5});P.bunt.visible=false;
  P.drip=G(P);for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),new THREE.MeshBasicMaterial({color:0x8fd2ee}));m.u=[rnd(),rnd()];P.drip.add(m);}
  P.hdrip=G(P);for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.016,8,6),new THREE.MeshBasicMaterial({color:0x7fd3f0}));m.u=[rnd(),rnd()];P.hdrip.add(m);}P.hdrip.visible=false;P.heat=glow(P,0xffd27a,9,[3.5,6,-12],false);P.box=LIB.crate(P,0,.15,{w:.5,h:.4});P.box.visible=false;P.hero=LIB.iceBlock(P,0,.15,{y:.4});P.hero.visible=false;}
const TUK=pup({...OUT.tudor,cap:'crown'});CAST.push(TUK);
const IN1=pup({coat:'#f6f1e4',collar:'mandarin',collarC:'#f6f1e4',buttons:'#f2b84b',sash:'#e8394a',cap:'turban',capC:'#f2a81e',hairS:'short',hair:'#1a120c',must:'#1a120c',glove:'#ffffff',boot:'#8a4a22'});
const IN2=pup({coat:'#c2185b',blouse:'#ffd24a',collar:'round',collarC:'#ffd24a',skirt:1,skirtC:'#7b1fa2',sash:'#ffd24a',hairS:'bun',hair:'#1a120c',lash:1,lips:'#c23a3a',earring:'#f2b84b',glove:'#ffffff',boot:'#8a4a22'});CAST.push(IN1,IN2);
{const P=PL.tro;P.free=LIB.board(P,1.55,-1.25,{y:.55,w:.7,h:.32,lines:[['FREE ICE',90,'#bdf0ff']]});P.free.visible=false;P.hav=LIB.board(P,-1.75,-.45,{y:1.0,ry:.25,w:1.1,h:.42,lines:[['HAVANA, CUBA',80,'#ffd36b']]});P.hav.visible=false;
  P.cal=LIB.board(P,1.1,-1.5,{ry:-.15,w:1.1,h:.62,lines:[['CALCUTTA',96,'#ffd36b'],['INDIA, 1833',60,'#ffffff']]});P.cal.visible=false;
  P.pal=G(P);P.pal.position.set(2.2,0,-13);{const q=P.pal;LIB.rock(q,0,0,{rs:3,n:5,col:0x8a9a6a});const wm=new THREE.MeshToonMaterial({color:0xf6efe0,gradientMap:TGR}),dm=new THREE.MeshToonMaterial({color:0xf2d27a,gradientMap:TGR});
    const mk=(g,m,p,sc)=>{const o=new THREE.Mesh(g,m);o.position.set(...p);if(sc)o.scale.set(...sc);q.add(o);return o;};mk(new THREE.BoxGeometry(3.2,1.6,1.6),wm,[0,1.6,0]);mk(new THREE.CylinderGeometry(.7,.7,.8,20),wm,[0,2.8,0]);mk(new THREE.SphereGeometry(.85,20,14),dm,[0,3.3,0],[1,1.15,1]);
    for(const s of[-1,1]){mk(new THREE.CylinderGeometry(.16,.2,2.6,12),wm,[s*1.75,2.1,0]);mk(new THREE.SphereGeometry(.24,12,10),dm,[s*1.75,3.5,0]);}}P.pal.visible=false;}
const SUNSET=grad([[0,'#3b4a8f'],[.35,'#a86aa0'],[.6,'#f29a6a'],[.8,'#ffd08a'],[1,'#ffe8c2']]);
function sunset(){scene.background=SUNSET;sun.color.set(0xffa060);sun.intensity=2.6;sun.position.set(-8,2.6,-4);hemi.color.set(0xffc8a0);hemi.groundColor.set(0x8a6a9a);hemi.intensity=.75;rim.color.set(0xff9a60);scene.fog=new THREE.Fog(0xf2b08a,18,70);}
// ---------- timeline

const SL=[];const shot=(a,fn)=>SL.push([a,fn]);
const L1=label('-$4,500',74,58,150,.55,2.25,'badge');
const L2=label('16,000 MILES',50,26,120,59.15,62.75,'badge');
const L3=label('Would you have bought it?',50,16,92,71.8,FIN,'#222');
const V6=(x,y,z,a,b,c)=>[x,y,z,a,b,c];
const mel=(P,f)=>P.cargo.children.forEach((b,i)=>b.melt(cl(f*(1+.15*i)-.05*i)));
const fr=x=>x-Math.floor(x),_as=u=>ez(u)-.045*Math.sin(2*PI*u)*(1-u);
function tro(t,o={}){place('tro');const P=PL.tro;P.K.update(t);LIB.wave(t);LIB.seaT.offset.set(t*.01,t*.005);P.gulls.children.forEach((g,i)=>{g.position.x=-3+fr(i*.23+t*.03)*6;g.children.slice(-2).forEach((w,j)=>w.rotation.x=(j?1:-1)*(.4+.5*Math.sin(t*6+i)));});
  P.house.visible=!!o.house;P.bushes[0].visible=P.bushes[3].visible=!o.house;P.cargo.visible=o.cargo!==false;P.board.visible=!!o.board;P.mount.visible=!!o.mount;P.bunt.visible=!!o.bunt;P.box.visible=P.hero.visible=!!o.hero;P.hdrip.visible=false;P.free.visible=false;P.hav.visible=!!o.hav;P.cal.visible=!!o.cal;P.pal.visible=!!o.pal;P.bar.visible=o.bar!==false;P.stools.forEach(q=>q.visible=o.bar!==false);P.drip.visible=!!o.drip;
  if(o.drip)P.drip.children.forEach((d,i)=>{const b=P.cargo.children[i%6],u=fr(d.u[0]+t*1.3);d.position.set(b.position.x+(d.u[1]-.5)*.36,.3*(1-u),b.position.z+.17);});}
function bos(t,o={}){place('bos');const P=PL.bos;P.K.update(t);LIB.wave(t);LIB.seaTcold.offset.set(t*.006,t*.003);P.snow.update(t);
  for(const k of['stk','big','board','barrow','fall','chips','cut','gold','throne','paper'])P[k].visible=!!o[k];P.sdTop.visible=false;P.sd.forEach(h=>h.visible=!!o.sd);P.stack.visible=!o.big;}
function cel(t){place('cel');}
function sea(t){place('sea');const P=PL.sea;LIB.wave(t);LIB.seaT.offset.set(t*.05,t*.01);SX=(t-59)*1.4;P.ship.position.set(SX,-.05+.04*Math.sin(t*1.6),-1);P.ship.rotation.z=.03*Math.sin(t*1.3);P.gulls.children.forEach((g,i)=>{g.position.x=-3+fr(i*.3+t*.05)*6;});}
let SX=0;const TH=[];   // camera hits
// S1 hook: on the hot dock, Tudor holds up a melting block of ice, water dripping, the cargo turning to puddles behind
shot(0,(t,u)=>{tro(t,{drip:1});mel(PL.tro,.45+.15*u);const P=PL.tro;pput(TU,-.05,.35);prun(TU,t,[[0,'offer',{prop:'ice',eyes:'sad',sweat:1,smile:-.6,mouth:.3}],[.5,'offer',{prop:'ice',eyes:'wide',sweat:1,smile:-.8,mouth:.7,brows:1}]]);
  P.hdrip.visible=true;P.hdrip.children.forEach((d,i)=>{const q=fr(d.u[0]+t*1.5);d.position.set(.05+(d.u[1]-.5)*.22,1.12*(1-q),.55);});
  const p=pop(t,.5,.3);cam(V6(.05,1.15,2.5-p*.35,-.05,1.05,-.2),V6(.05,1.15,2.25-p*.35,-.05,1.07,-.2),ez(u),t,.01,hit(t,.5));});
// S2 Tudor in the heat, the cargo dripping in front, crane up toward the sun and the ship
shot(2.3,(t,u)=>{tro(t,{drip:1});mel(PL.tro,.42+.2*u);pput(TU,-.15,-1.05);prun(TU,t,[[2.3,'face',{eyes:'sad',sweat:1,smile:-.5}],[3.45,'shrug',{eyes:'closed',sweat:1,smile:-.7,mouth:.4}]]);
  cam(V6(.7,.7,2.6,-.1,.8,-1),V6(.5,1.6,3.6,-.3,1.5,-3),ez(u),t,.01);});
// S3 Boston 1806: crane down through the snow onto the harbour
shot(5.6,(t,u)=>{bos(t);pput(TU,-.3,.6);prun(TU,t,[[0,'hips',{smile:1}]]);cam(V6(.6,4.2,8.2,1.4,1.4,-4),V6(.1,1.3,4.6,.3,1.0,-2),_as(u),t,.01);});
// S4 Tudor walks in and points at the workers carrying ice to the ship
shot(8.0,(t,u)=>{bos(t);const wx=lerp(-1.8,-.45,ez(cl(u/.45)));pput(TU,wx,.55);prun(TU,t,u<.45?[[8,'hips',{walk:1,dir:1,smile:1}]]:[[8,'point',{eyes:'open',mouth:.6,smile:1}]]);
  pput(W1,lerp(.05,.55,u),-1.1);prun(W1,t,[[8,'hold',{walk:1,dir:1,prop:'ice'}]]);
  cam(V6(-.5,1.1,3.7,-.1,1.0,-.8),V6(-.25,1.1,3.45,0,1.0,-1),ez(u),t,.01);});
// S5 the frozen pond: free ice, a cutter sawing the grid
shot(10.9,(t,u)=>{bos(t);pput(W2,-.78,-.55);prun(W2,t,[[10.9,'hold',{prop:'saw',eyes:'open'}]],{ph:1});pput(TU,-.05,.5);prun(TU,t,[[10.9,'present',{smile:1,mouth:.5}],[12.5,'present',{eyes:'smug',smirk:1}]]);
  cam(V6(-.1,2.5,3.7,-.1,.25,-.8),V6(-.05,2.3,3.4,-.05,.3,-.8),ez(u),t,.01);});
// S6 the tropics: heat, nobody has a cold drink
shot(13.4,(t,u)=>{tro(t,{cargo:false});pput(C1,.9,-.2);prun(C1,t,[[13.4,'hips',{eyes:'sad',sweat:1,smile:-.3,mouth:.3}]]);pput(C2,-.2,-.6);prun(C2,t,[[13.4,'hips',{eyes:'sad',sweat:1}]],{ph:2});
  cam(V6(.2,1.6,4.6,.3,1.2,-2),V6(.4,1.2,3.6,.5,1.1,-1),ez(u),t,.01);});
shot(15.0,(t,u)=>{tro(t,{cargo:false});pput(C1,.15,.1);prun(C1,t,[[15,'hips',{prop:'warm',eyes:'sad',sweat:1,smile:-.5,mouth:.2}],[15.95,'hips',{prop:'warm',eyes:'closed',sweat:1,smile:-.8,mouth:.4}]]);
  cam(V6(.35,1.15,2.35,.15,1.2,0),V6(.3,1.17,2.05,.15,1.22,0),ez(u),t,.01,hit(t,15.98));});
// S7 the Boston paper
shot(17.2,(t,u)=>{bos(t);pput(DB,.3,.3);prun(DB,t,[[17.2,'hips',{prop:'paper',eyes:'smug',smirk:1}]]);cam(V6(.9,1.1,2.5,.3,1.2,0),V6(.7,1.15,2.1,.3,1.25,0),ez(u),t,.01);});
// S8 close on the newspaper: NO JOKE
shot(18.75,(t,u)=>{bos(t,{paper:1});cam(V6(.05,1.08,2.45,0,1.05,1.3),V6(.03,1.1,2.3,0,1.08,1.3),ez(u),t,.006,hit(t,18.79,.25));});
// S9 the doubter laughs, Tudor behind
shot(21.7,(t,u)=>{bos(t);pput(TU,-.8,-.9);prun(TU,t,[[21.7,'cross',{eyes:'angry'}]]);pput(DB,.08,.25);prun(DB,t,[[21.7,'laugh',{prop:'paper'}]],{ph:2});
  cam(V6(.0,1.0,3.3,-.32,1.12,-.3),V6(-.05,1.0,3.05,-.32,1.12,-.3),ez(u),t,.01);});
// S10 arrival: the ice melts on the dock
shot(23.5,(t,u)=>{tro(t,{drip:1});mel(PL.tro,lerp(.05,.68,ez(u)));pput(TU,-.15,-.95);prun(TU,t,[[23.5,'hips',{eyes:'open'}],[24.8,'scared',{sweat:1}]]);
  cam(V6(.1,.6,1.9,-.2,.5,-.4),V6(.0,.8,2.5,-.3,.8,-.5),ez(u),t,.01,hit(t,24.8));});
// S11 years of losses
shot(26.2,(t,u)=>{tro(t,{drip:1});mel(PL.tro,.7);pput(TU,.3,.2);prun(TU,t,[[26.2,'facepalm',{tears:1}]]);cam(V6(.9,1.2,2.3,.3,1.2,0),V6(.75,1.2,2.0,.3,1.22,0),ez(u),t,.01);});
// S12 debtors' prison: push in through the bars
shot(28.3,(t,u)=>{cel(t);pput(TU,-.98,-.82,{y:.26});prun(TU,t,[[28.3,'knees',{sit:1,eyes:'sad',smile:-.6}]]);cam(V6(-.98,1.3,2.9,-.98,1.1,-1),V6(-.98,1.2,1.62,-.98,1.08,-1),ez(u),t,.004,hit(t,30.91));});
shot(31.7,(t,u)=>{cel(t);pput(TU,-1.05,-.82,{y:.26});prun(TU,t,[[31.7,'knees',{sit:1,eyes:'closed',smile:-.7,tears:1}]]);cam(V6(-.55,1.4,.85,-1.05,1.25,-1),V6(-.6,1.42,.7,-1.05,1.27,-1),ez(u),t,.006);});
// S14 the idea: attack the melting
shot(33.25,(t,u)=>{cel(t);CAPY=86;pput(TU,-1.05,-.55);prun(TU,t,[[33.25,'think',{eyes:'open'}],[34.05,'fist',{eyes:'star',mouth:.9,smile:1}]]);const p=pop(t,34.05,.3);
  cam(V6(-.95,1.2,.9-p*.25,-1.05,1.25,-1),V6(-.95,1.2,.75-p*.25,-1.05,1.25,-1),ez(u),t,.006,hit(t,34.09));});
// S15 cut into blocks: saw on the grid, chips fly
shot(35.4,(t,u)=>{bos(t,{cut:1});const P=PL.bos;P.cut.position.y=-.02+.06*k(t,36.3,36.7);P.chips.children.forEach((c,i)=>{const q=fr(c.u[0]+t*1.6);c.position.set(-1.45+(c.u[1]-.5)*.5,.05+Math.sin(q*PI)*.25,-.35+(c.u[2]-.5)*.3);});
  pput(TU,-1.52,-.62);prun(TU,t,[[35.4,'hold',{prop:'saw',eyes:'open',mouth:.3,smile:.5}]],{ph:1});TU.g.position.y=.02*Math.sin(t*14);cam(V6(-1.2,1.0,2.15,-1.45,.72,-.5),V6(-1.15,1.0,1.95,-1.45,.72,-.5),ez(u),t,.006);});
// S16 stacked tight like bricks: blocks drop in one by one
shot(37.0,(t,u)=>{bos(t,{stk:1});const P=PL.bos,n=P.stk.blocks.length;P.stk.blocks.forEach((b,i)=>{const a=37.05+i*(1.0/n);const f=cl((t-a)/.18);b.visible=t>=a;b.blk.position.y=(1-f*f)*.5;});
  pput(TU,-.08,.55);prun(TU,t,[[37,'present',{smile:1,mouth:.6}]]);cam(V6(-.62,1.05,4.2,-.62,.7,-.2),V6(-.62,1.05,3.95,-.62,.7,-.2),ez(u),t,.008,hit(t,38.12,.25));});
// S17 buried in sawdust, free from the sawmills
shot(39.0,(t,u)=>{bos(t,{stk:1,sd:1,barrow:1});const P=PL.bos;P.stk.blocks.forEach(b=>{b.visible=true;b.blk.position.y=0;});const g=ez(cl((t-39.2)/2.2));P.sd.forEach((h,i)=>{h.scale.set(1,.05+g*1.9,1);});P.sdTop.visible=true;P.sdTop.scale.set(1,.05+ez(cl((t-39.6)/1.6))*1.2,1);
  P.fall.children.forEach((c,i)=>{const q=fr(c.u[0]+t*.9);c.position.set(-.9+(c.u[1]-.5)*1.8,1.6*(1-q),-.15+(c.u[2]-.5)*.7);});
  pput(W1,.02,.62);prun(W1,t,[[39,'spade',{eyes:'open',mouth:.3}]]);
  cam(V6(.3,1.9,3.6,-.45,.6,-.2),V6(.2,1.7,3.2,-.45,.6,-.2),ez(u),t,.008);});
// S18 Havana: the double-walled ice house, cut open
shot(42.35,(t,u)=>{tro(t,{house:1,cargo:false,hav:1});const wk=ez(cl((u-.15)/.4));pput(TU,lerp(.6,-.72,wk),.45);prun(TU,t,wk<1?[[42.35,'hips',{walk:1,dir:-1,smile:1}]]:[[42.35,'pointL',{eyes:'open',mouth:.5,smile:1}],[44.3,'present',{smile:1,mouth:.6}]]);
  cam(V6(-1.1,1.75,2.8,-1.85,1.4,-1.3),V6(-.7,1.45,4.3,-1.15,1.0,-1.0),_as(cl(u/.8)),t,.008,hit(t,44.02,.25));});
// S19 free ice to the bars
shot(45.8,(t,u)=>{tro(t,{cargo:false});pput(TU,1.15,-.45);prun(TU,t,[[45.8,'offer',{prop:'ice',smile:1,mouth:.5}],[46.9,'offer',{prop:'drink',smile:1,mouth:.5,eyes:'smug'}]]);pput(C1,1.95,-.55);prun(C1,t,[[45.8,'hips',{eyes:'open',sweat:1}],[46.6,'hips',{eyes:'wide',mouth:.6,brows:1}],[47.3,'offer',{prop:'drink',eyes:'heart',smile:1,mouth:.6}]],{ph:2});PL.tro.free.visible=true;
  cam(V6(1.55,1.15,2.9,1.55,1.05,-.6),V6(1.55,1.15,2.65,1.55,1.05,-.6),ez(u),t,.008);});
shot(47.9,(t,u)=>{tro(t,{cargo:false});pput(C1,1.45,-.5);prun(C1,t,[[47.9,'offer',{prop:'drink',eyes:'heart',smile:1,mouth:.7}]]);pput(C2,1.95,-.75);prun(C2,t,[[47.9,'cheer',{eyes:'heart',smile:1,mouth:.9}]],{ph:1});pput(C3,2.45,-.6);prun(C3,t,[[47.9,'offer',{prop:'drink',eyes:'happy',smile:1,mouth:.8}]],{ph:3});
  const w=ez(cl((u-.05)/.25));cam(V6(1.95,1.2,2.9,1.95,1.15,-.6),V6(1.95,1.25,3.8,1.95,1.05,-.6),w,t,.01,hit(t,49.87,.25));});
// S20 the craziest trip: dolly zoom on Tudor with the ship behind
shot(50.7,(t,u)=>{bos(t);pput(W1,lerp(1.7,2.5,u),-2.4);prun(W1,t,[[50.7,'hold',{walk:1,dir:1,prop:'ice'}]]);pput(W2,lerp(2.2,3.0,u),-2.9);prun(W2,t,[[50.7,'hold',{walk:1,dir:1,prop:'ice'}]],{ph:3});pput(TU,.3,-.3);prun(TU,t,[[50.7,'hips',{eyes:'open'}],[51.45,'fist',{eyes:'smug',smirk:1,mouth:.3}]]);const z=ez(u);camera.fov=lerp(32,62,z);camera.updateProjectionMatrix();
  const d=lerp(4.6,1.75,z);cam(V6(.3-.2,1.15,-.3+d,.3,1.15,-.3),undefined,0,t,.004,hit(t,51.46));return 1;});
// S21 1833: the board, then the mountain of ice
shot(53.4,(t,u)=>{bos(t,{board:1,big:1});pput(TU,-.22,-.35);prun(TU,t,[[53.4,'point',{eyes:'open',mouth:.6,smile:1}]]);cam(V6(.3,1.35,3.4,.3,1.35,-.9),V6(.3,1.4,3.15,.3,1.38,-.9),ez(u),t,.006);});
shot(55.0,(t,u)=>{bos(t,{big:1});PL.bos.big.visible=false;const A=[3.1,.47,-4.3],Bp=[3.8,1.05,-5.4];const at=f=>A.map((v,j)=>lerp(v,Bp[j],f));
  const p1=at(cl(.5+u*.45)),p2=at(cl(-.05+u*.45));pput(W1,p1[0],p1[2],{y:p1[1]});prun(W1,t,[[55,'hold',{walk:1,dir:1,prop:'ice'}]]);pput(W2,p2[0],p2[2],{y:p2[1]});prun(W2,t,[[55,'hold',{walk:1,dir:1,prop:'ice'}]],{ph:3});
  cam(V6(6.3,2.0,-1.3,3.45,1.0,-4.85),V6(6.0,2.1,-1.6,3.5,1.05,-4.95),ez(u),t,.01);});
shot(56.1,(t,u)=>{bos(t,{big:1});pput(TU,.2,.6);prun(TU,t,[[56.1,'present',{smile:1,mouth:.6}]]);cam(V6(.3,1.05,3.0,.3,1.05,-1),V6(.4,3.0,6.4,1.4,1.0,-3),_as(u),t,.008);});
// S22 sixteen thousand miles, four months at sea
shot(59.0,(t,u)=>{sea(t);skyAt(t);cam(V6(7.5+SX,1.5,8.5,SX,1.7,-1),V6(5.5+SX,1.7,9.5,SX,1.8,-1),ez(u),t,.02);return 1;});
shot(61.05,(t,u)=>{sea(t);skyAt(t);cam(V6(-6.5+SX,1.3,8,SX,1.8,-1),V6(-5.2+SX,1.6,9,SX,1.9,-1),ez(u),t,.02);return 1;});
function skyAt(t){PL.sea.night.visible=t>=61.55&&t<62.1;PL.sea.water.material.color.set(t>=61.55&&t<62.1?0x4a5a8a:0xffffff);if(t>=61.1&&t<61.55)sunset();else if(t>=61.55&&t<62.1){env('dusk');scene.background=SKY.space;hemi.intensity=.45;sun.intensity=.35;}else if(t>=62.1&&t<62.5)sunset();}
// S23 arrival: 100 tons still frozen
shot(62.8,(t,u)=>{tro(t,{cargo:false,mount:1,bunt:1,bar:false,pal:1,cal:t<63.85,board:t>=63.85});const P=PL.tro;const pb=pop(t,63.85,.3);P.board.scale.setScalar(Math.max(.001,pb));
  pput(IN1,-.48,.35);prun(IN1,t,[[62.8,'hips',{eyes:'open'}],[63.9,'cheer',{eyes:'wide',mouth:.9,smile:1}]]);pput(IN2,.18,.45);prun(IN2,t,[[62.8,'hips',{eyes:'open'}],[64.0,'clap',{eyes:'happy',smile:1,mouth:.8}]],{ph:2});
  cam(V6(.2,2.8,6.4,.2,1.0,-1.5),V6(.25,1.3,4.4,.25,1.0,-1.2),_as(u),t,.008,hit(t,63.93));});
// S24 the Ice King at sunset on his throne of ice, gold all around
shot(66.5,(t,u)=>{bos(t,{throne:1,gold:1});sunset();pput(TUK,0,-.35,{y:.62});prun(TUK,t,[[66.5,'present',{smile:1,mouth:.6}],[68.05,'cheer',{eyes:'coin',mouth:.9,smile:1}],[69.2,'present',{eyes:'coin',smile:1,mouth:.6}]]);
  cam(V6(0,.7,2.4,0,1.3,-.35),V6(.2,2.1,4.8,0,1.2,-.6),_as(u),t,.008,hit(t,68.08));return 1;});
// S25 loop: back on the hot dock, the block of pond ice offered to you
shot(71.7,(t,u)=>{tro(t,{cargo:false,hero:1});pput(TU,-.52,.0);prun(TU,t,[[71.7,'present',{smile:1,mouth:.6,eyes:'smug'}]]);pput(DB,.55,-.05);prun(DB,t,[[71.7,'hips',{eyes:'wide',mouth:.6,sweat:1,brows:1}]],{ph:2});
  cam(V6(-.02,1.0,3.75,0,.95,-.1),V6(-.02,1.0,3.45,0,.95,-.1),ez(u),t,.01);});
for(let i=1;i<SL.length;i++)XC.push([SL[i][0]-.12,'whoosh']);
XC.push([.5,'thud'],[24.8,'thud'],[30.91,'thud'],[34.09,'sparkle'],[38.12,'thud'],[44.87,'sparkle'],[49.87,'ding'],[63.93,'ding'],[68.08,'sparkle']);
// preview: ?pv=bos|tro|cel|sea
// preview: ?pv=bos|tro|cel|sea
const PV=QS.get('pv');
function update(t){
  if(!PINIT){both(CAST.map(p=>p.g));PINIT=1;}
  CAST.forEach(p=>p.g.visible=false);env('day');rim.color.set(0xffc98a);BLUR=1.2;CAPY=70;
  if(PV){place(PV);const P=PL[PV];P.K&&P.K.update(t);LIB.wave(t);LIB.seaT.offset.set(t*.01,t*.005);camera.fov=50;camera.updateProjectionMatrix();
    const c=[[0,1.0,4.2,0,1.0,-1],[.4,.9,3.2,-.4,1.0,-.5],[2.2,2.2,6.5,0,.6,-3]][Math.floor(t)%3];cam(c,c,0,t,0);
    pput(TU,-.5,.2);prun(TU,t,[[0,'present',{smile:1,mouth:.6}]]);pput(DB,.6,0);prun(DB,t,[[0,'hips',{prop:'paper'}]],{ph:2});
    capEl.style.display='none';labels(t);return;}
  const sh=SL.filter(x=>t>=x[0]).pop()||SL[0],nx=SL[SL.indexOf(sh)+1],b=nx?nx[0]:FIN,u=cl((t-sh[0])/(b-sh[0]));camera.fov=46;CAPY=70;const keep=sh[1](t,u,sh[0],b);camera.updateMatrixWorld();CAST.forEach(p=>{if(p.g.visible)p.g.rotation.y=Math.atan2(camera.position.x-p.g.position.x,camera.position.z-p.g.position.z);});if(!keep){camera.fov=46;}camera.updateProjectionMatrix();
  caption(t);labels(t);
}
