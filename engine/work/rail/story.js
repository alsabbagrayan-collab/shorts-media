// ===== THE GUARDRAIL END (Dec 22). Train method: one bright highway world, the big moving things are the cars, the star prop is the extruder head.
const FIN=67.4;
const at=(()=>{const c=s=>s.toLowerCase().replace(/[^a-z0-9&']/g,'');return(w,n=0)=>{let k=0;for(const q of words)if(c(q.w)===w&&k++===n)return q.s;throw new Error('no word '+w);};})();
// ---- cast: the engineer (white coat, orange hard hat, red tie), her doubting crew mate, two 1960s highway workers, the driver
const HERO=pup({...OUTFIT.scientist,cap:'hard',capC:'#ff8a1e',goggles:0,tie:'#d8261e',hairS:'bun',hair:'#3a2418',lash:1,lips:'#c23a3a',glasses:1,glove:'#ffffff',boot:'#3a3a44'});
const MATE=pup({...OUTFIT.worker,coat:'#3d6fa8',vest:'#ffd21a',capC:'#f4f4f4',must:'#5a3a22',stubble:0});
const W1=pup({...OUTFIT.worker,coat:'#7a5a3e',vest:'#ff8a1e',capC:'#ffc61a'}),W2=pup({...OUTFIT.worker,coat:'#5b6b7a',vest:undefined,capC:'#e8322a',must:'#3a2a20',stubble:0});
const DRV=pup({...OUTFIT.woman,coat:'#2f8f6a'});
const CAST=[HERO,MATE,W1,W2,DRV];
const PP=(P,t,x,z,beats,o={})=>{pput(P,x,z,{y:o.y??hgt(x,z)+.02,s:o.s||1.05,flip:o.flip,yaw:o.yaw});prun(P,t,beats,o);};
// driver sitting in a car (seen through the side windows)
function inCar(Cr,t,beats,o={}){Cr.updateMatrixWorld(true);const p=new THREE.Vector3(0,.45,o.dz??.25).applyMatrix4(Cr.matrixWorld);pput(DRV,p.x,p.z,{y:p.y,s:.62});prun(DRV,t,beats,{});DRV.sh.visible=false;}
const TI=16.25;   // the old car meets the blunt end
const CZ=t=>t<TI?-2.1-9.5*(TI-t):-2.1+5.1*(1-Math.exp(-(t-TI)*3.2));
const TE=at('it',1)+.02;   // test car meets the head
const HZ=t=>{if(t<TE)return 0;const d=t-TE,s=Math.min(d,.45)+Math.max(0,d-.45)*.3;return 8*(1-Math.exp(-s/1.15));};
const TZ=t=>t<TE?-2.25-15*(TE-t):HZ(t)-2.25-.15*cl((t-TE)/.2);
const RT0=at('hit',1);   // small car reaches the ramp
function rollCar(t){const d=t-RT0;let x=RAIL,z=-1.6+10*d,lift=0,pitch=0,roll=0,yaw=0;
 if(d>0&&d<.3){lift=.55*d/.3;pitch=-.13;}
 else if(d>=.3){const u=cl((d-.3)/.85);x=RAIL+3.4*ez(u);z=-1.6+3+7*ez(cl((d-.3)/1.4));roll=-PI*ez(u);lift=.55+1.5*Math.sin(PI*u)*(1-u*.3)+.74*(1-Math.cos(roll))-.55*u;pitch=-.13*(1-u);yaw=.25*u;
  if(u>=1){lift=.74*2-.06;}}
 return {x,z,lift,pitch,roll,yaw,dist:d<1.2?z:-1.6+10*1.2};}
// ---- shots
const SH=[
// 1 a car drifts off the highway toward the end of the rail; the driver is dozing
[0,(t,d,u)=>{railEnd('head');const z=-60+7.4*t,x=lerp(-1.9,5.6,ez(cl((t-.4)/3.4)));car(CARR,x,z,{yaw:.13*Math.sin(PI*cl((t-.4)/3.4))});traffic(t,0,{far:1});
  inCar(CARR,t,[[-1,'down',{eyes:'closed',smile:.3,mouth:.1}],[2.6,'down',{eyes:'closed',brow:'sad',mouth:.2}]]);birds(t,20,14,30);
  const a=ez(u);const a2=ez(cl((t-1.4)/2.4));CAM(mixA([x-3.3,1.4,z+.9],[x-2.2,1.9,z-7.8],a2),mixA([x,1.25,z+.3],[x+.9,.9,z+9],a2),lerp(36,44,a2),{blur:lerp(16,9,a2),foc:lerp(3.4,8.5,a2)});CAPY=78;}],
// 2 the rail end, bolted down, pointed straight at her
[at('a',2)-.1,(t,d,u)=>{railEnd('head');const z=-32+4.8*(t-3.8);car(CARR,5.6,z);traffic(t,0,{far:1});
  inCar(CARR,t,[[3,'down',{eyes:'closed',mouth:.1}],[at('driver')-.1,'scared',{eyes:'wide',mouthS:'O',mouth:.9,brow:'up',sweat:1}]]);
  const a=ez(u),rf=k(t,at('pointed')-.2,at('driver')+.2);CAM(mixA([RAIL-.5,.8,3.2],[RAIL-.55,.74,2.6],a),[RAIL-.8,.5,-12],38,{blur:16,foc:lerp(2.9,Math.abs(2.4-z),rf)});CAPY=74;}],
// 3 on purpose: the engineer pats the head; every other end was worse
[at('and',0)-.1,(t,d,u)=>{railEnd('head');traffic(t,0,{far:1});birds(t,12,12,10);const w=ez(cl((t-7.4)/1.3));
  PP(HERO,t,lerp(9.6,7.45,w),lerp(-4.2,-1.1,w),[[7,'down',{walk:1,dir:-1,eyes:'open',smile:.4}],[8.7,'present',{eyes:'smug',smirk:1,turn:-.3,look:[-.7,0]}],[at('every')-.1,'pointL',{eyes:'open',brow:'up',turn:-.5,look:[-1,0]}],[at('worse')-.2,'shrug',{eyes:'closed',mouthS:'flat',brow:'sad',turn:-.2}]]);
  const a=ez(u);CAM(mixA([4.4,1.35,-6.2],[10.4,1.6,-5.9],a),mixA([7.1,1.0,-.9],[7.2,1.05,-.6],a),lerp(44,42,a),{blur:13});CAPY=80;}],
// 4 early guardrails: a blunt cut end; an old car on the road
[at('early')-.1,(t,d,u)=>{railEnd('blunt');HEADS.visible=false;const z=CZ(t);car(CARV,5.6,z);traffic(t,0,{far:1});
  const a=ez(u);CAM(mixA([RAIL+1.0,1.15,5.2],[RAIL+.7,.95,4.0],a),mixA([RAIL-.5,.45,-5],[RAIL-.6,.5,-5],a),42,{blur:14,foc:lerp(5,4,a)});CAPY=78;}],
// 5 hit one: the beam goes through the car like a spear
[at('hit')-.1,(t,d,u)=>{railEnd('blunt');HEADS.visible=false;const z=CZ(t),j=t>TI?.04*Math.exp(-(t-TI)*5)*Math.sin((t-TI)*40):0;car(CARV,5.6,z,{pitch:j,dist:z});traffic(t,0,{far:1});
  if(t>TI&&t<TI+.9){sparks(t,[RAIL-.1,.6,z+2.1]);}shards(t,TI+.05,[5.6,1.2,z+.6],{vz:2.5});if(t>TI)dust(DST,t,5.6,.1,z+1,{w:2.2,d:2,s:1.2,op:.5*(1-cl((t-TI)/1.6)),up:1});
  const a=k(t,at('like')-.6,at('spear')+.3);CAM(mixA([3.0,1.25,-6.4],[1.3,1.5,-2.2],a),mixA([5.8,.75,1],[RAIL-.2,.6,1.4],a),lerp(40,42,a),{blur:13});CAPY=80;}],
// 6 hundreds were killed or hurt: crane up off the wreck
[at('hundreds')-.1,(t,d,u)=>{railEnd('blunt');HEADS.visible=false;car(CARV,5.6,CZ(t));traffic(t,0,{far:1});
  const a=ez(u);CAM(mixA([1.2,1.6,-3],[-6,15,-16],a),mixA([5.6,.8,2.5],[5.6,0,6],a),44,{blur:lerp(12,6,a)});CAPY=78;}],
// 7 Texas twists the end down into the ground; no more spears
[at('so')-.1,(t,d,u)=>{const tw=k(t,at('twisted')-.1,at('ground')+.2);railEnd('turn',{tw});HEADS.visible=false;traffic(t,0,{far:1});
  const ch=at('no')-.05;PP(W1,t,RAIL-1.1,2.0,[[21,'hold',{eyes:'open',turn:.4,look:[1,-.3]}],[at('twisted')-.1,'knees',{crouch:40,eyes:'closed',mouthS:'teeth',mouth:.4,sweat:1,turn:.4}],[ch,'cheer',{eyes:'happy',mouthS:'D',mouth:.9,smile:1}]]);
  PP(W2,t,RAIL+1.0,4.5,[[21,'think',{eyes:'open',turn:-.4,look:[-.8,-.3]}],[at('twisted')+.1,'knees',{crouch:40,eyes:'closed',mouthS:'teeth',mouth:.4,turn:-.4}],[ch+.12,'cheer',{eyes:'happy',mouthS:'D',mouth:.9,smile:1}]]);
  if(t>at('ground')-.3&&t<at('ground')+.9)dust(DST,t,RAIL,.1,.6,{w:1.6,d:1.4,s:.9,op:.5,up:.8});
  const a=ez(u);CAM(mixA([RAIL-.8,1.7,-4.8],[RAIL-.7,1.5,-3.9],a),mixA([RAIL+.2,.5,4],[RAIL+.2,.6,4],a),44,{blur:10});CAPY=80;}],
// 8 small cars hit the ramp and roll over
[at('but')-.1,(t,d,u)=>{railEnd('turn',{tw:1});HEADS.visible=false;const r=rollCar(t);car(CARS,r.x,r.z,{lift:r.lift,pitch:r.pitch,roll:r.roll,yaw:r.yaw,y:0,dist:r.dist});traffic(t,0,{far:1});
  const L=RT0+1.15;if(t>L-.05)dust(DST,t,r.x,.1,r.z,{w:2.6,d:2.4,s:1.4,op:.6*(1-cl((t-L)/1.6)),up:1.2});
  PP(W1,t,RAIL+5.6,13,[[27,'hips',{eyes:'open',turn:-.3,look:[-1,0]}],[RT0+.35,'scared',{eyes:'wide',mouthS:'O',mouth:.9,brow:'up',sweat:1}]],{s:1});
  const a=ez(u);CAM(mixA([0.6,1.6,-7.5],[1.2,2.4,-4.2],a),mixA([RAIL,.7,-1],[RAIL+2.2,.8,4.5],a),44,{blur:10});CAPY=80;}],
// 9 1988: the engineer at the drafting table in the open hangar files the patent
[at('then')-.1,(t,d,u)=>{railEnd('head');car(CART,17.2,47.5,{yaw:-PI/2,dist:0});traffic(t,0,{far:1});HL1.visible=true;
  PP(HERO,t,22.0,44.2,[[30,'hold',{prop:'paper',eyes:'open',turn:.2,look:[.4,.5]}],[at('patent')-.3,'show',{prop:'paper',eyes:'happy',smile:.8,mouthS:'D',mouth:.4,turn:-.3}],[at('stranger')-.1,'think',{eyes:'smug',smirk:1,brows:1,turn:-.2}]],{y:.12});
  const a=ez(u);CAM(mixA([13.6,2.3,38.6],[18.2,1.9,41.4],a),mixA([22.6,1.9,43.2],[22.4,1.55,43.6],a),lerp(46,40,a),{blur:lerp(9,15,a)});CAPY=80;}],
// 10 a big square head on the end, facing the traffic; the crew mate laughs
[at('a',6)-.1,(t,d,u)=>{railEnd('head');traffic(t,0,{far:1});birds(t,10,12,-4);
  PP(HERO,t,7.5,-1.9,[[35,'hips',{eyes:'smug',smirk:1,turn:-.3}],[at('it',0)-.1,'cross',{eyes:'smug',smile:.6,turn:-.2}]]);
  PP(MATE,t,8.5,-2.1,[[35,'think',{eyes:'open',brow:'up',turn:-.4,look:[-1,0]}],[at('worse',1)-.25,'laugh',{eyes:'closed',mouthS:'D',mouth:1,smile:1}]]);
  const a=ez(cl(u*1.35));CAM(mixA([RAIL-.25,.62,-1.15],[RAIL-4.2,2.2,-9.6],a),mixA([RAIL,.56,0],[RAIL+1.3,.95,-1.5],a),lerp(38,46,a),{blur:lerp(16,11,a)});CAPY=a>.6?80:70;}],
// 11 the test car hits it; the head slides back along the rail
[at('now')-.1,(t,d,u)=>{const hz=HZ(t),z=TZ(t);railEnd('head',{hz});car(CART,RAIL,z,{dist:t<TE?z:TE*0+z*.4});traffic(t,0,{far:1});
  if(t>TE&&t<TE+2.5)sparks(t,[RAIL-.1,.5,hz+.2]);if(t>TE)shards(t,TE+.02,[RAIL,.7,hz-.2],{vz:-1.5});
  const cz=Math.max(z,-14);const a=ez(u);CAM([RAIL-4.6,lerp(.9,1.3,a),cz-2.4],[RAIL-.2,.7,cz+2.2],42,{blur:12});CAPY=80;}],
// 12 the steel goes in flat and comes out the side, curled away from the car
[at('the',13)-.1,(t,d,u)=>{const hz=HZ(t),z=TZ(t);railEnd('head',{hz});car(CART,RAIL,z,{dist:z*.4});sparks(t,[RAIL+.3,.55,hz+1.0]);
  PP(HERO,t,10.8,hz+4.6,[[45,'scared',{eyes:'wide',mouthS:'O',mouth:.6,brow:'up',turn:-.3}],[at('curled'),'point',{eyes:'happy',smile:.9,mouthS:'D',mouth:.5,turn:-.4}]],{s:1});
  const a=ez(u);CAM(mixA([RAIL+3.4,1.7,hz-1.4],[RAIL+3.8,1.9,hz+3.4],a),[RAIL+.8,.55,hz+1.6],42,{blur:13});CAPY=82;}],
// 13 every metre it bends slows the car down: from above
[at('every',1)-.1,(t,d,u)=>{const hz=HZ(t),z=TZ(t);railEnd('head',{hz});car(CART,RAIL,z,{dist:z*.4});traffic(t,10,{far:1});
  PP(HERO,t,10.4,hz+1.5,[[49,'hips',{eyes:'open',turn:-.4,look:[-1,0]}],[at('down',2)-.1,'cheer',{eyes:'happy',mouthS:'D',mouth:.9,smile:1}]]);
  PP(MATE,t,11.6,hz-.5,[[49,'scared',{eyes:'wide',mouthS:'O',mouth:.9,brow:'up'}],[at('down',2)+.1,'facepalm',{eyes:'closed',mouthS:'wavy',sweat:1}]]);
  const a=ez(u);CAM(mixA([RAIL-4.6,6.6,hz-4.8],[RAIL-3.2,5.2,hz-2.6],a),[RAIL+1.6,.3,hz+.6],44,{blur:9});CAPY=80;}],
// 14 1991, Interstate 35: a driver hits one and walks away
[at('in',4)-.1,(t,d,u)=>{SIGN.position.set(9.2,0,-6.5);railEnd('head',{hz:5.6});car(CARR,RAIL-.15,5.6-2.4,{yaw:-.04,dist:0});traffic(t,0,{far:1});
  const w=ez(cl((t-at('walked')+.2)/2.6));PP(DRV,t,lerp(4.4,7.6,w),lerp(2.4,-2.8,w),[[53,'down',{eyes:'open',brow:'up',mouthS:'O',mouth:.4,turn:.2}],[at('walked')-.2,'down',{walk:1,dir:0,eyes:'happy',smile:.8}],[at('without')+.1,'wave',{wave:1,eyes:'happy',mouthS:'D',mouth:.6,smile:1}]]);
  const a=ez(u);CAM(mixA([11.6,1.9,-14.5],[6.8,1.6,-8.2],a),mixA([8.6,2.3,-5],[6.3,1.3,0.4],a),lerp(44,42,a),{blur:lerp(8,13,a)});CAPY=80;}],
// 15 heads like it guard highways all over: golden aerial with traffic
[at('now',1)-.1,(t,d,u)=>{railEnd('head');HEADS.visible=true;traffic(t,-120);birds(t,-10,26,-80);
  const a=ez(u);CAM(mixA([-14,16,-130],[-2.5,6.5,-186],a),mixA([2,0,-160],[RAIL,.5,-170],a),44,{blur:lerp(3,7,a)});CAPY=80;}],
// 16 the end that points at your car is built to catch it (loop back to the hook)
[at('the',17)-.1,(t,d,u)=>{railEnd('head');const z=-30+14*(t-62.2);car(CARR,1.9,z);traffic(t,0,{far:1});
  inCar(CARR,t,[[60,'down',{eyes:'happy',smile:1,mouthS:'D',mouth:.4}]]);
  PP(MATE,t,7.9,1.6,[[62,'hips',{eyes:'open',turn:-.4,look:[-1,0]}],[at('would')-.2,'chin',{eyes:'smug',smirk:1,turn:-.3,brows:1}]]);
  const a=ez(u);CAM(mixA([RAIL-1.9,.75,-4.4],[RAIL-2.2,.95,-4.9],a),[RAIL+.45,.85,.6],44,{blur:15,foc:5.4});CAPY=74;}],
];
const CUTS=SH.slice(1).map(s=>s[0]);
let CAPY=70;
LK_capInit(words,{size:80});
const KEYW=/guardrail|steel|driver|purpose|worse|blunt|spear|hundreds|twisted|ground|spears|rolled|1988|patent|stranger|square|traffic|worse|hit|slides|flat|curled|bends|slows|injury|everywhere|catch|trusted/i;
const LBL=[];function label(txt,x,y,size,a,b){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:#1c1c1c;`;document.getElementById('ui').appendChild(e);LBL.push({e,a,b});}
label('TEXAS, 1960s',50,14,84,at('sixties')-.1,at('no')-.2);label('TEXAS A&M, 1988',50,14,76,at('1988'),at('a',6)-.3);label('I-35, 1991',50,14,92,at('1991'),at('walked'));
function update(t){
  CAST.forEach(p=>{p.g.visible=false;});CONES.visible=t>=at('a',6)-.2&&t<at('in',4)-.2;ALLC.forEach(c=>c.visible=false);HEADS.visible=true;HL1.visible=false;SIGN.position.set(9.0,0,-400);
  for(const a of[DST,DST2,SPK])a.forEach(s=>s.visible=false);SHARD.forEach(s=>s.visible=false);CLODS.forEach(c=>c.visible=false);BIRDS.forEach(b=>b.visible=false);
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;
  mood(t>=62.0?'eve':t>=59.2?'gold':'day');
  SH[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();SH[i][1](t,t-a,cl((t-a)/(b-a)));
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){const z=j%3===2;if(z)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();FARG.position.set(camera.position.x,0,camera.position.z);
  const dv=new THREE.Vector3();camera.getWorldDirection(dv);const tx=camera.position.x+dv.x*10,tz=camera.position.z+dv.z*10;const eve=t>=62;const sd=eve?[-30,14,-26]:[-24,34,22];const big=camera.position.y>15?110:26;const sc=sun.shadow.camera;if(sc.right!==big){sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.far=big>30?320:140;sc.updateProjectionMatrix();}const mq=big>30?2.5:1;sun.position.set(tx+sd[0]*mq,sd[1]*mq,tz+sd[2]*mq);sun.target.position.set(tx,0,tz);
  LK_capTick(t,{key:KEYW,yAt:()=>CAPY});for(const o of LBL){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
}
window.renderAt=t=>{PU.time.value=t;update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[TI,'thud'],[TI+.03,'clank'],[at('twisted'),'creak'],[at('no'),'sparkle'],[RT0+1.15,'thud'],[TE,'clank'],[TE+.05,'thud'],[at('slides'),'creak'],[at('curled'),'creak'],[at('down',2),'ding'],[at('without'),'sparkle']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
