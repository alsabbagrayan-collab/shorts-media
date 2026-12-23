// ===== story: the road under a bus starts to rise; he floors it. One river world, gliding cameras, no shake.
const FIN=68.9;
const at=(()=>{const c=s=>s.toLowerCase().replace(/[^a-z0-9']/g,'');return(w,n=0)=>{let k=0;for(const q of words)if(c(q.w)===w&&k++===n)return q.s;throw new Error('no word '+w);};})();
// ---- cast: the driver (navy busman's uniform, peaked cap, moustache), his wife, the conductor, the bridge watchman, passengers
const GUN=pup({coat:'#24304e',collar:'point',collarC:'#24304e',tie:'#141414',shirt:'#f4efe4',badge:'#e8c14a',buttons:'#e8c14a',chestPockets:1,cap:'captain',capC:'#1c2238',must:'#5a3a22',hairS:'short',hair:'#5a3a22',glove:'#f4efe4',boot:'#151515',stitch:1});
const WIFE=pup({...OUTFIT.woman,earring:undefined,coat:'#c4473a',collarC:'#f6ead8',blouse:'#f6ead8',hair:'#6a3a22',cap:'beret',capC:'#2f5f8f',skirtC:'#5a3a52'});
const CON=pup({coat:'#3a4a6e',collar:'point',collarC:'#3a4a6e',tie:'#141414',badge:'#e8c14a',belt:'#5a3418',pouch:1,cap:'police',capC:'#2a3352',hairS:'short',hair:'#2a1a12',glove:'#ffffff',boot:'#151515',freckles:1,stitch:1});
const WAT=pup({coat:'#6b4a2e',collar:'point',collarC:'#6b4a2e',buttons:'#e8c14a',belt:'#2a1a10',cap:'captain',capC:'#3a2a1e',must:'#e9e5dc',beard:'#e9e5dc',hairS:'short',hair:'#e9e5dc',glove:'#ffffff',boot:'#2a1a10',stitch:1});
const CAST=[GUN,WIFE,CON,WAT];
const EX=[{...OUTFIT.woman,coat:'#2f8f6a'},{...OUTFIT.forger,coat:'#7a5a3e'},{...OUTFIT.oldwoman,coat:'#7a4fa0'},{...OUTFIT.kid,cap:'beanie',capC:'#e53935'},{...OUTFIT.businesswoman,coat:'#3a5a8a'},{...OUTFIT.professor,cap:undefined,coat:'#5a6a4a'},{...OUTFIT.woman,coat:'#e08a2a',hair:'#2a1a12'},{...OUTFIT.hoodie,coat:'#a8323a',hood:0}].map((o,i)=>pupExtra(o,{lw:1.5,face:[20,-15,30,-25,10,-30,25,-10][i]}));
const PP=(P,t,x,z,beats,o={})=>{pput(P,x,z,{y:o.y??.02,s:o.s||1.05,flip:o.flip,yaw:o.yaw});P.sh.visible=!o.noSh;return prun(P,t,beats,o);};
// seat a puppet inside the bus (local bus coordinates), only the head and shoulders show in the window
const _v=new THREE.Vector3();
function inBus(P,t,lx,ly,lz,s,beats){BUS.updateMatrixWorld(true);_v.set(lx,ly,lz).applyMatrix4(BODY.matrixWorld);if(beats){pput(P,_v.x,_v.z,{y:_v.y,s});prun(P,t,beats);}else pidle(P,t,_v.x,_v.z,{y:_v.y,s,ph:lz*1.7});P.sh.visible=false;}
const SEATS=[[.68,2.98,-2.6,0],[-.68,2.98,-1.45,1],[.68,2.98,.85,2],[-.68,2.98,2.0,3],[-.68,1.04,-2.6,4],[.68,1.04,-1.45,5],[-.68,1.04,.85,6],[.68,1.04,2.0,7]];
function riders(t,o={}){SEATS.forEach(([x,y,z,i])=>inBus(EX[i],t,x,y-.22,z,.66));inBus(GUN,t,-.62,.98,3.5,.74,o.gb||[[-1,'hold',{eyes:'open',rel:-70,hd:-60}]]);
 if(o.con!==0){BUS.updateMatrixWorld(true);_v.set(.85,.42,-4.55).applyMatrix4(BODY.matrixWorld);pput(CON,_v.x,_v.z,{y:_v.y,s:.95});prun(CON,t,o.cb||[[-1,'hold',{eyes:'open',smile:.4,rel:40}]]);CON.sh.visible=false;}}
// ---- bus on the north leaf: s = metres from the pivot along the leaf
const BX=1.7;
function onLeaf(s,th,o={}){const z=-PZ+s*Math.cos(th),y=s*Math.sin(th);bus(z,{x:BX,y,pitch:-th,dist:s,...o});return{z,y};}
const TH=PI/9;                                    // 12 degrees when he jumps
const TL0=at('edge')+.12,TLD=at('slammed')+.16;    // leaves the edge, lands
const VL=6.5,SL=10,SA=4.4,TA=TL0-2*(SL-SA)/VL;     // launch speed, launch point, start of the run-up
const thAt=t=>TH*cl(.62+.38*(t-TA)/(TL0-TA)+.0,0,1.06);
function runUp(t){if(t<TA)return SA-.25*(TA-t);const d=t-TA,a=VL/(TL0-TA);return SA+.5*a*d*d;}
const Z0=-PZ+SL*Math.cos(TH),Y0=SL*Math.sin(TH),VZ=VL*Math.cos(TH),VY=VL*Math.sin(TH),TAU=(VY+Math.sqrt(VY*VY+19.6*Y0))/9.8;
const flyU=t=>{const u=cl((t-TL0)/(TLD-TL0)),v=2*u-1;return .5+.5*Math.sign(v)*Math.pow(Math.abs(v),1.7);};
function flight(t){const tau=TAU*flyU(t),z=Z0+VZ*tau,y=Y0+VY*tau-4.9*tau*tau;const p=lerp(-TH,.05,ez(flyU(t)));bus(z,{x:BX,y,pitch:p,dist:SL+VL*tau});return{z,y};}
const ZL=Z0+VZ*TAU;
function landed(t){const d=t-TLD,z=ZL+6.5*(1-Math.exp(-d*.9)),b=Math.exp(-d*4)*Math.abs(Math.sin(d*11)),sq=cl(1-d*5)*(d>0?1:0);bus(z,{x:BX,y:.35*b*(d>.12?1:0),pitch:-.05*b,sq,dist:SL+VL*TAU+z-ZL});return z;}
// thought bubble with a little tank (S11) and a grey "what if" look (S10)
const BUBT=ctex(512,420,(x,w,h)=>{x.fillStyle='#fff';x.strokeStyle='#1a1410';x.lineWidth=10;const cs=[[256,170,130],[150,180,90],[362,180,90],[200,100,80],[320,100,80],[256,250,90]];x.fillStyle='#1a1410';for(const[a,b,r]of cs){x.beginPath();x.arc(a,b,r+6,0,7);x.fill();}x.fillStyle='#fff';for(const[a,b,r]of cs){x.beginPath();x.arc(a,b,r,0,7);x.fill();}
 for(const[a,b,r]of[[110,330,24],[70,380,14]]){x.fillStyle='#1a1410';x.beginPath();x.arc(a,b,r+5,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(a,b,r,0,7);x.fill();}
 x.lineJoin='round';x.lineWidth=7;x.fillStyle='#6b7a3a';x.beginPath();x.roundRect(140,170,230,58,24);x.fill();x.stroke();x.fillStyle='#7d8c44';x.beginPath();x.roundRect(190,128,120,48,14);x.fill();x.stroke();x.fillStyle='#5a6830';x.fillRect(300,142,110,14);x.strokeRect(300,142,110,14);
 x.fillStyle='#3a3a34';for(let i=0;i<6;i++){x.beginPath();x.arc(165+i*36,232,15,0,7);x.fill();x.stroke();}x.fillStyle='#fff';x.font='900 40px Mont';});
const BUB=new THREE.Sprite(new THREE.SpriteMaterial({map:BUBT,transparent:true,depthTest:false,fog:false}));BUB.renderOrder=20;BUB.visible=false;scene.add(BUB);
// ---- shots: [start, fn(t, dt, u)]
const TR=at('half')-.6;   // the north leaf starts to rise with the bus on it
const SH=[
// 1 hook: low beside the front wheel on the rising leaf, river glints below; push to the driver in his cab
[0,(t,d,u)=>{mood('night');const th=TH*.35*ez(cl((t-.8)/2.4)),s=3.2+1.1*t;onLeaf(s,th);leaves(th);riders(t,{gb:[[-1,'hold',{eyes:'open',rel:-70,hd:-55}],[1.9,'hold',{eyes:'wide',brow:'up',mouthS:'O',mouth:.5,rel:-70,hd:-30,sweat:1}]]});exhaust(t,{op:.4});
  BUS.updateMatrixWorld(true);const p=new THREE.Vector3(-2.6,.7,4.6).applyMatrix4(BUS.matrixWorld),q=new THREE.Vector3(-1.0,1.9,3.3).applyMatrix4(BUS.matrixWorld),a=ez(u);
  const w=new THREE.Vector3(-2.2,.5,12.5).applyMatrix4(BUS.matrixWorld),w2=new THREE.Vector3(-3.2,2.25,3.6).applyMatrix4(BUS.matrixWorld);CAM(mixA(w.toArray(),w2.toArray(),a),mixA([BX,1.8,BUS.position.z+1],[q.x,q.y,q.z],a),lerp(50,36,a),{blur:14});CAPY=72;}],
// 2 twenty passengers: glide along the lit upper deck, then tilt down past the tip to the deep water below
[at('twenty')-.12,(t,d,u)=>{mood('night');const th=TH*.4,s=4.8+.5*d;onLeaf(s,th);leaves(th);riders(t);birds(t,10,8,4);
  BUS.updateMatrixWorld(true);const a=ez(cl(u*1.5)),b=ez(cl((u-.55)/.45));const p0=new THREE.Vector3(9.5,4.2,-6.5).applyMatrix4(BUS.matrixWorld),p1=new THREE.Vector3(8.5,4.0,1.0).applyMatrix4(BUS.matrixWorld),l0=new THREE.Vector3(.8,3.4,-1.0).applyMatrix4(BUS.matrixWorld),l1=new THREE.Vector3(.8,3.4,3.2).applyMatrix4(BUS.matrixWorld);
  const P=mixA(p0.toArray(),p1.toArray(),a),L=mixA(l0.toArray(),l1.toArray(),a);CAM(mixA(P,[15,9,7],b),mixA(L,[1.5,RIV+1,-3],b),lerp(42,48,b),{blur:lerp(12,8,b)});CAPY=b>.4?40:74;}],
// 3 he didn't brake, he floored it, on purpose: in the cab, foot down, smirk
[at('he',0)-.12,(t,d,u)=>{mood('night');const th=TH*.42,s=5.3+.8*d+.4*d*d*.2;onLeaf(s,th);leaves(th);
  riders(t,{gb:[[-1,'hold',{eyes:'wide',brow:'up',mouthS:'O',mouth:.4,rel:-60,hd:-20}],[at('didn\'t')+.1,'hold',{eyes:'open',brow:'angry',mouthS:'teeth',mouth:.3,rel:-60,hd:-25}],[at('floored')-.05,'fist',{eyes:'open',brow:'angry',mouthS:'teeth',mouth:.5,rel:-50,hd:-20}],[at('purpose')-.2,'hold',{eyes:'smug',smirk:1,brows:1,rel:-40,hd:-50}]]});
  exhaust(t,{op:t>at('floored')?.7:.3,s:t>at('floored')?1.4:1});
  BUS.updateMatrixWorld(true);const q=new THREE.Vector3(-.62,2.0,3.5).applyMatrix4(BODY.matrixWorld),a=ez(u);const p=new THREE.Vector3(-4.6,2.4,4.3).applyMatrix4(BUS.matrixWorld),p2=new THREE.Vector3(-3.1,2.25,3.55).applyMatrix4(BUS.matrixWorld);
  CAM(mixA(p.toArray(),p2.toArray(),a),q.toArray(),38,{blur:16});CAPY=82;}],
// 4 because this road was a drawbridge, and it was opening under him: crane up and back to reveal the leaf rising with the bus small on it
[at('because')-.12,(t,d,u)=>{mood('night');const th=TH*(.3+.25*u),s=6.6+.2*d;onLeaf(s,th);leaves(th);riders(t);exhaust(t,{op:.4});birds(t,-6,22,0);
  const a=ez(u);CAM(mixA([-14,4.5,2],[-36,24,-20],a),mixA([1,1.8,-5],[0,4,-3],a),lerp(44,50,a),{blur:lerp(12,5,a)});CAPY=72;}],
// 5 Tower Bridge, London, December 1952: the big establishing glide at dusk, the ship waiting
[at('tower')-.12,(t,d,u)=>{mood('dusk','night',.25);leaves(0);bus(-90,{x:BX});birds(t,0,30,-10);
  const a=ez(u);CAM(mixA([70,14,-80],[52,8,-46],a),mixA([0,22,-6],[0,18,0],a),lerp(50,46,a),{blur:4});CAPY=76;}],
// 6 the routine: the watchman rings the bell, the gates close, the light turns red
[at('before')-.12,(t,d,u)=>{mood('dusk','night',.25);leaves(0);BUS.visible=false;const tb=at('bells'),tg=at('gates'),tl=at('lights');
  const sw=t>tb&&t<tg+1.8?Math.sin((t-tb)*11)*.55*cl((tg+1.8-t)/.6):0;BELL.k.rotation.z=sw;gates(k(t,tg,tg+1.1));light(t>tl+.25?'red':t>tl-.15?'amber':'green');
  PP(WAT,t,-3.5,-TZ-7.0,[[-1,'hold',{eyes:'open',smile:.4,rel:20}],[tb-.25,'bell',{eyes:'open',mouthS:'D',mouth:.6,rel:30,hd:10}],[tg+.4,'point',{eyes:'open',smile:.6,rel:60,hd:30}],[tl+.2,'hips',{eyes:'smug',smirk:1,rel:20}]]);
  const a=ez(u);CAM(mixA([-1.5,1.7,-TZ-13.5],[2.2,1.8,-TZ-14.5],a),mixA([-3.8,1.8,-TZ-6.2],[3.4,2.6,-TZ-6.6],ez(cl((t-tb-.6)/(tl-tb+.2)))),44,{blur:12});CAPY=80;}],
// 7 that night: the light still green, the bell still, gates open; the bus rolls in through the arch
[at('that',0)-.12,(t,d,u)=>{mood('night');leaves(0);gates(0);light('green');BELL.k.rotation.z=0;const z=-72+8.5*d;bus(z,{x:BX});riders(t);exhaust(t,{op:.35});
  const a=ez(u);CAM(mixA([-3.4,1.5,-TZ-15.5],[-3.0,1.7,-TZ-14.8],a),mixA([3.7,2.9,-TZ-7.2],[-4.3,2.3,-TZ-6.3],ez(cl((t-at('no')+.4)/1.0))),40,{blur:10,foc:9});CAPY=82;}],
// 8 the half he was on tipped up like a ramp: side view from the river, low
[at('half')-.6,(t,d,u)=>{mood('night');const th=TH*.62*ez(cl((t-TR)/2.4)),s=2.4+1.8*(1-Math.exp(-d*.7));onLeaf(s,th);leaves(th);riders(t);exhaust(t,{op:.35});birds(t,-20,20,-8);
  const a=ez(u);CAM(mixA([-26,-3.5,-2],[-24,-2.6,-7],a),mixA([0,2,-5],[0,2.2,-6.5],a),40,{blur:9,foc:24});CAPY=76;}],
// 9 if he stopped, they would roll back: a grey "what if": the leaf goes on rising and the bus slides back
[at('if')-.1,(t,d,u)=>{mood('night');const g=ez(cl(d/2.8)),th=TH*.45+.5*g;onLeaf(4.2-3.4*g*g,th);leaves(th);riders(t,{gb:[[-1,'scared',{eyes:'wide',mouthS:'O',mouth:.9,brow:'up',sweat:1,rel:-60}]],cb:[[-1,'scared',{eyes:'wide',mouthS:'O',mouth:.9,brow:'up',sweat:1,rel:30}]]});
  PU.tint.value.setRGB(.86,.9,1.02);DREAM=1;const a=ez(u);CAM(mixA([-15,4,4],[-17,6,6],a),[0,4,-6],46,{blur:7,foc:18});CAPY=78;}],
// 10 the driver, Albert Gunter, had driven tanks in the war; so he chose speed: close in the cab, a thought bubble, then grit and go
[at('driver',1)-.12,(t,d,u)=>{mood('night');const th=TH*.5,s=4.4;onLeaf(s,th);leaves(th);const ts=at('so');
  riders(t,{gb:[[-1,'hold',{eyes:'open',brow:'up',mouthS:'flat',rel:-55,hd:-40}],[at('tanks')-.2,'hold',{eyes:'happy',smile:.7,rel:-50,hd:-30,look:[.6,-.6]}],[ts-.1,'hold',{eyes:'open',brow:'angry',mouthS:'teeth',mouth:.45,rel:-45,hd:-15}],[at('speed')-.1,'fist',{eyes:'open',brow:'angry',mouthS:'D',mouth:.7,rel:-40,hd:-15}]]});
  if(t>ts)exhaust(t,{op:.75,s:1.6,rate:2.6});
  BUS.updateMatrixWorld(true);const q=new THREE.Vector3(-.62,2.05,3.5).applyMatrix4(BODY.matrixWorld),a=ez(u);const p=new THREE.Vector3(-3.2,2.3,3.55).applyMatrix4(BUS.matrixWorld),p2=new THREE.Vector3(-6.4,1.6,9.5).applyMatrix4(BUS.matrixWorld);
CAM(mixA(p.toArray(),p2.toArray(),ez(cl((t-ts+.2)/1.6))),q.toArray(),38,{blur:15});
  const bv=k(t,at('tanks')-.35,at('tanks')+.05)*(1-k(t,ts-.4,ts));BUB.visible=bv>0;if(bv>0){BUB.position.copy(q).lerp(camera.position,.35).add(new THREE.Vector3(0,.3,0));BUB.scale.set(.7*bv,.58*bv,1);}CAPY=84;}],
// 11 the double-decker climbed the rising road, left the edge, and flew: tracking beside it from outside the parapet
[at('doubledecker')-.12,(t,d,u)=>{mood('night');const th=thAt(t);leaves(th);if(t<TL0){const s=runUp(t);onLeaf(s,th);}else flight(t);riders(t,{gb:[[-1,'fist',{eyes:'open',brow:'angry',mouthS:'teeth',mouth:.5,rel:-45}]],cb:[[-1,'hold',{eyes:'wide',brow:'up',mouthS:'O',mouth:.7,rel:50}]]});exhaust(t,{op:.6,s:1.4,rate:2.4});
  const bz=BUS.position.z,by=BUS.position.y,a=ez(u);CAM([-19,by+lerp(3.2,4.5,a),bz-lerp(7,3,a)],[BX,by+1.6,bz+2.5],46,{blur:11});CAPY=80;}],
// 12 for a moment, there was only river under the wheels: slow motion from below the gap, the bus against the sky
[at('moment')-.35,(t,d,u)=>{mood('night');leaves(TH*1.04);flight(t);riders(t,{gb:[[-1,'scared',{eyes:'wide',mouthS:'O',mouth:.9,brow:'up',rel:-50}]],cb:[[-1,'scared',{eyes:'wide',mouthS:'O',mouth:.9,brow:'up',rel:50}]]});
  const a=ez(u);CAM(mixA([-24,-3.5,3],[-25,-2.6,6],a),[BX,BUS.position.y+.4,BUS.position.z],44,{blur:8});CAPY=72;}],
// 13 then it slammed down on the far half, which hadn't moved yet: low on the south leaf, sparks and dust
[at('then',0)-.12,(t,d,u)=>{mood('night');leaves(TH*1.06);if(t<TLD)flight(t);else{const z=landed(t);if(t<TLD+1.4){sparks(t,[BX,.15,z-2.3],{vz:-1.5,op:cl(1-(t-TLD)/1.4)});}if(t<TLD+2.4)dust(t,BX,.1,z-1.5,{w:3,d:2.5,s:1.3,op:.55*(1-cl((t-TLD)/2.4)),up:.9});}
  riders(t,{gb:[[-1,'scared',{eyes:'wide',mouthS:'O',mouth:.9,brow:'up',rel:-50}],[TLD+.2,'hold',{eyes:'closed',mouthS:'teeth',mouth:.4,sweat:1,rel:-50}],[at('moved')-.2,'hold',{eyes:'happy',smile:.8,mouthS:'D',mouth:.4,rel:-50,hd:-30}]]});
  const a=ez(u);CAM(mixA([15,1.6,13],[16,2.4,15],a),[BX,1.6,ZL-1+3.5*a],46,{blur:10});CAPY=80;}],
// 14 nobody died; about ten were hurt, the worst a broken leg: under the south tower arch, the conductor sits holding his leg, passengers out
[at('nobody')-.12,(t,d,u)=>{mood('night');leaves(TH*1.06);bus(ZL+6.5,{x:BX});
  SEATS.slice(0,4).forEach(([x,y,z,i])=>inBus(EX[i],t,x,y-.22,z,.66));inBus(GUN,t,-.62,.98,3.5,.74,[[-1,'hold',{eyes:'closed',smile:.6,rel:-60}]]);
  PP(CON,t,2.9,ZL+12.6,[[-1,'knees',{crouch:45,eyes:'closed',mouthS:'wavy',brow:'sad',sweat:1,rel:-20}],[at('leg')-.3,'knees',{crouch:45,eyes:'open',mouthS:'O',mouth:.5,brow:'sad',sweat:1,rel:-30}]],{y:.2,s:1});
  [[4,.6,ZL+13.6,0],[5,3.6,ZL+14.6,1],[6,-.8,ZL+11.4,2]].forEach(([e,x,z,i])=>pidle(EX[e],t,x,z,{y:.24,s:1.0,ph:i*1.7}));
  const a=ez(u);CAM(mixA([-2.6,1.8,ZL+20],[-2.2,1.6,ZL+18.6],a),[2.0,1.1,ZL+12.4],44,{blur:12});CAPY=82;}],
// 15 ten pounds and a day off; five for him, five for his wife: dawn on the embankment, the bridge behind
[at('gunter',1)-.12,(t,d,u)=>{mood('dawn');leaves(0);const t5=at('five');
  PP(GUN,t,-1.0,BANK+4.6,[[-1,'show',{prop:'money',eyes:'happy',smile:1,mouthS:'D',mouth:.5,rel:10}],[t5-.1,'offer',{prop:'money',eyes:'happy',smile:.9,rel:55}],[at('wife')-.2,'cheer',{eyes:'happy',mouthS:'D',mouth:.9,smile:1,rel:10}]]);
  PP(WIFE,t,.4,BANK+4.9,[[-1,'hold',{eyes:'open',smile:.6,rel:-40}],[at('five',1)-.1,'clap',{eyes:'happy',mouthS:'D',mouth:.7,smile:1,rel:-50}]]);
  const a=ez(u);CAM(mixA([-3.2,1.9,BANK+12.5],[.8,1.6,BANK+10.6],a),[-.3,1.4,BANK+4.6],lerp(42,38,a),{blur:16});CAPY=80;}],
// 16 a bridge built to stop the traffic, and one bus just jumped it: golden wide, the jump again in slow motion
[at('built')-.5,(t,d,u)=>{mood('dawn');const T=TL0+(t-(at('built')-.5))*1.05-1.4;leaves(TH*1.04);if(T<TL0)onLeaf(runUp(T),thAt(T));else if(T<TLD)flight(T);else landed(T);riders(t,{con:0});birds(t,-10,30,-10);
  const a=ez(u);CAM(mixA([-60,12,-40],[-48,8,20],a),[0,6,0],44,{blur:3});CAPY=76;}],
// 17 would you have hit the brakes, or the gas? back in the cab (the hook's framing)
[at('would',1)-.12,(t,d,u)=>{mood('night');const th=TH*.4,s=4.4;onLeaf(s,th);leaves(th);riders(t,{gb:[[-1,'hold',{eyes:'smug',smirk:1,brows:1,rel:-40,hd:-60}],[at('gas')-.3,'point',{eyes:'happy',mouthS:'D',mouth:.6,smile:1,rel:-30,hd:-60}]]});exhaust(t,{op:.4});
  BUS.updateMatrixWorld(true);const p=new THREE.Vector3(-4.8,2.4,4.6).applyMatrix4(BUS.matrixWorld),p2=new THREE.Vector3(-4.0,2.3,3.6).applyMatrix4(BUS.matrixWorld),q=new THREE.Vector3(-.62,2.0,3.5).applyMatrix4(BODY.matrixWorld),a=ez(u);CAM(mixA(p.toArray(),p2.toArray(),a),q.toArray(),38,{blur:15});CAPY=82;}],
];
const CUTS=SH.slice(1).map(s=>s[0]);
let CAPY=70,DREAM=0;
LK_capInit(words,{size:80});
const KEYW=/rise|twenty|water|brake|floored|purpose|drawbridge|opening|tower|1952|bells|gates|red|green|ramp|river|tanks|speed|flew|slammed|died|ten|leg|pounds|wife|jumped|gas/i;
const LBL=[];function label(txt,x,y,size,a,b){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:#1c1c1c;`;document.getElementById('ui').appendChild(e);LBL.push({e,a,b});}
label('20 ON BOARD',50,13,84,at('twenty'),at('deep')-.1);label('LONDON, 1952',50,13,90,at('london'),at('before')-.25);label('£10 + A DAY OFF',50,13,80,at('pounds'),at('five')-.1);
function update(t){
  CAST.forEach(p=>{p.g.visible=false;});EX.forEach(p=>{p.g.visible=false;});BUS.visible=false;BUB.visible=false;DREAM=0;
  for(const a of[EXH,DST,SPK])a.forEach(s=>s.visible=false);BIRDS.forEach(b=>b.visible=false);gates(1);light('red');BELL.k.rotation.z=0;
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;
  SH[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();SH[i][1](t,t-a,cl((t-a)/(b-a)));
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){const z=j%3===2;if(z)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();FARG.position.set(camera.position.x,0,camera.position.z);
  const dv=new THREE.Vector3();camera.getWorldDirection(dv);const tx=camera.position.x+dv.x*12,tz=camera.position.z+dv.z*12;const sd=[-30,24,-18];const big=camera.position.y>9||Math.abs(camera.position.x)>20?70:28;const sc=sun.shadow.camera;if(sc.right!==big){sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.far=big>30?260:140;sc.updateProjectionMatrix();}const mq=big>30?2.2:1.2;sun.position.set(tx+sd[0]*mq,sd[1]*mq,tz+sd[2]*mq);sun.target.position.set(tx,0,tz);
  WATER.material.color.setHex(DREAM?0x3a4a6a:0x2c4a7a);
  LK_capTick(t,{key:KEYW,yAt:()=>CAPY});for(const o of LBL){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
}
// ---- the surface and light pass (Dec 23 look): grain, bump, wet roughness, rim light, mirror water
for(const[m,s]of[[TX.stone,2.5],[TX.granite,3],[TX.cobble,3],[TX.brick,3]])scene.traverse(o=>{const q=o.material;if(q&&!Array.isArray(q)&&q.map&&q.map.image===m.image&&(q.isMeshLambertMaterial||q.isMeshStandardMaterial)&&!q.bumpMap){q.bumpMap=q.map;q.bumpScale=s;q.needsUpdate=true;}});
mirrorMat(WATER.material,{rip:.035,base:.3,ca:.05});
SURF(scene,m=>m===WATER.material||m.transparent||m.alphaTest?null:m.map&&(m.map.image===TX.cobble.image||m.map.image===TX.asph.image)?'ground':m.isMeshStandardMaterial?'paint':'matte');
sun.shadow.radius=3;for(const P of CAST){P.pl.castShadow=true;}
window.renderAt=t=>{PU.time.value=t;update(t);SURFtick(t);SU.rC.value.copy(skyM.uniforms.b.value).lerp(skyM.uniforms.c.value,.35);PU.VF.value=.35;PU.AO.value=.85;mirrorRender(RIV,[WATER]);
 renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
PU.EI.value=.5;PU.BLT.value=.95;PU.BLM.value=.4;scene.fog.near=70;scene.fog.far=520;
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[.1,'rumble'],[at('floored'),'rumble'],[at('bells')+.05,'ding'],[at('bells')+.4,'ding'],[at('gates')+.1,'clank'],[at('so')+.1,'rumble'],[at('rising'),'creak'],[TR+.2,'creak'],[TL0,'rumble'],[TLD,'thud'],[TLD+.03,'clank'],[TLD+.5,'thud'],[at('nobody'),'sparkle'],[at('pounds'),'ding'],[at('gas'),'pop']];
for(const n of['bg','glow','rays','leak','warm','grade'])document.getElementById(n)?.remove();window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
