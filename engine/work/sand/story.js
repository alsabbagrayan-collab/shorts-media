// ===== COULD YOU STOP A RUNAWAY TRAIN? (Dec 14). Pip, a made-up signal boy, sends a runaway coach into a sand drag. Train engine, one world, sunset ending.
const PIP=pup({...OUTFIT.kid,coat:'#d8382f',stripes:'#ffffff',collarC:'#9a1f1a',cap:'ball',capC:'#2b6fb0',shorts:'#2b3a55',freckles:1});
const PX=9.35,PZF=177.3;                       // Pip's spot at the ground frame
const PZ=170,XL=24,SD1=140,SD0=52;             // points toe, crossover length, sand drag start/end
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
const xOf=z=>XB*ss((PZ-z)/XL);
const yawOf=z=>Math.atan((xOf(z+.5)-xOf(z-.5))/1);
// ----- coach clock: 15 m/s down the line, sand from 45.44 s, stops at 53.5 s
const ZA=t=>t<45.44?170+15*(43.75-t):61.7+83*Math.pow(1-cl((t-45.44)/8.06),1.46);
function CO(z,o={}){slip(z,SC,xOf(z));SC.rotation.y=yawOf(z);SC.rotation.x=o.pitch||0;}
// ----- crossover: rails, sleepers, ballast following the curve; switch blades at the toe
const XO=G(scene);{const b=new Bld(),st=GL(0xb9bec6,.25,.7),dk=LM(0x5a4636),slp=LM(0x6a4a32,{map:TX.wood}),bl=LM(0xffffff,{map:rep(TX.ballast,1,1)});
 for(let z=PZ+.25;z>PZ-XL-.5;z-=.5){const x=xOf(z),y=yawOf(z);for(const s of[-.72,.72]){b.box(.09,.07,.52,st,[x+s*Math.cos(y),.43,z-s*Math.sin(y)],[0,y,0]);b.box(.05,.14,.52,dk,[x+s*Math.cos(y),.34,z-s*Math.sin(y)],[0,y,0]);}b.box(3.6,.2,.55,bl,[x,.11,z],[0,y,0]);}
 for(let z=PZ-.4;z>PZ-XL;z-=.8)b.box(2.5,.13,.26,slp,[xOf(z),.245,z],[0,yawOf(z),0]);
 b.done(XO,null);}
const BL=[-1,1].map(s=>{const g=G(scene,[s*.72-.0,.43,PZ-6.5]);add(g,new THREE.BoxGeometry(.08,.08,6.5),GL(0xdfe4ea,.2,.8),[0,0,3.25]);return g;});
const blades=f=>BL.forEach((g,i)=>{g.position.x=(i?.72:-.72)+lerp(i?-.1:0,i?0:.1,f)-(f*.0);g.rotation.y=lerp(i?.012:0,i?0:-.012,f);});
// point rodding from the ground frame to the toe
{const b=new Bld(),ir=LM(0x5a5550);b.box(PX-1.2,.06,.06,ir,[(PX-1.2)/2,.12,PZ+.6]);b.box(.06,.06,PZF-PZ,ir,[PX-1.2,.12,(PZF+PZ)/2]);for(let i=0;i<6;i++)b.box(.12,.14,.12,ir,[1.2+i*1.3,.07,PZ+.6]);b.done(scene,null);}
// ----- ground frame (levers on a timber stage) and a little hut
const GF=G(scene,[PX-1.1,0,PZF]);{const b=new Bld(),w=LM(0xffffff,{map:TX.wood}),gr=GL(0x1f6b45,.4),wh=LM(0xfff8e6),rd=GL(0xc62828,.3),bk=C.black;
 b.box(1.0,.35,3.2,w,[0,.17,0]);b.box(.5,.5,3.0,gr,[-.1,.55,0]);for(let i=0;i<5;i++)b.box(.08,.06,.25,C.brass,[-.36,.8,-1.2+i*.6]);
 const hx=5.6,hz=-3.4;b.box(2.6,2.4,2.4,w,[hx,1.2,hz]);b.box(2.9,.18,2.8,LM(0x8a3a2a),[hx,2.5,hz],[0,0,.08]);b.box(.06,1.1,1.0,wh,[hx-1.31,1.5,hz]);b.box(.07,.95,.85,C.lamp2,[hx-1.32,1.5,hz]);b.box(.08,1.7,.8,gr,[hx-1.31,.85,hz-.95]);
 b.cyl(.06,.08,3.6,LM(0x6a4a32),[1.6,1.8,3.0]);b.box(.12,.9,.12,bk,[1.6,3.4,3.0]);b.box(.9,.18,.06,rd,[1.25,3.5,3.0],[0,0,-.25]);b.sph(.11,C.lamp,[1.6,3.1,3.07]);
 b.done(GF,INK1,[C.lamp2,C.lamp]);
 const lv=c=>{const l=new Bld();l.cyl(.04,.05,1.25,C.steel,[0,.62,0]);l.box(.12,.22,.12,c,[0,1.2,0]);l.sph(.06,C.brass,[0,0,0]);return l.done(GF,INK1);};
 GF.lv=[rd,LM(0x2b6fb0),LM(0xf2c230),rd,LM(0x1b1d22)].map((c,i)=>{const g=lv(c);g.position.set(-.1,.8,-1.2+i*.6);g.rotation.z=i==2?.42:-.5;return g;});}
const MAIN=()=>GF.lv[2];   // the yellow points lever, in front of Pip
function pip(t,beats,o={}){pput(PIP,PX+(o.dx||0),PZF+(o.dz||0),{y:.35,s:1.18});prun(PIP,t,beats,{});const lv=MAIN();
 const f=o.pull!=null?o.pull:(o.pulled?1:0);lv.rotation.set(0,0,lerp(.42,-.6,f));}
// ----- the sand drag: timber box, sand that ploughs up, buffer stop
const sandT=ctex(256,256,(x,w,h)=>{x.fillStyle='#e6c88a';x.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const c=['#d8b673','#f2dca6','#c9a462','#fbe8bd'][i%4];x.fillStyle=c;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,3));}});
const SD=G(scene);const SN={};{const b=new Bld(),w=LM(0xffffff,{map:TX.wood}),dk=LM(0x5b3a20),rd=GL(0xc62828,.3),L=SD1-SD0,zc=(SD0+SD1)/2;
 for(const s of[-1,1]){b.box(.22,1.0,L,w,[XB+s*2.0,.5,zc]);for(let z=SD0;z<SD1;z+=3)b.box(.3,1.15,.3,dk,[XB+s*2.12,.55,z]);b.box(.26,.1,L,dk,[XB+s*2.0,1.02,zc]);}
 b.box(4.2,1.2,.3,w,[XB,.6,SD0-.2]);
 // buffer stop
 b.box(2.9,.55,.5,rd,[XB,1.6,SD0+.2]);for(const s of[-.85,.85]){b.cyl(.2,.2,.45,C.black,[XB+s,1.6,SD0+.65],[PI/2,0,0],16);b.cyl(.26,.26,.07,C.steel,[XB+s,1.6,SD0+.9],[PI/2,0,0],20);}for(const s of[-1,1])b.box(.18,1.6,.18,C.black,[XB+s*1.1,.85,SD0+.05],[s*.0,0,0]);
 b.done(SD,INK1);
 const NX=34,NZ=360,g=new THREE.PlaneGeometry(3.95,L,NX,NZ);g.rotateX(-PI/2);g.translate(XB,0,zc);const p=g.attributes.position;SN.base=new Float32Array(p.count);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),e=cl((SD1-z)/6),end=Math.exp(-Math.pow((z-SD0-1.5)/3.2,2));SN.base[i]=.12+e*.5+.06*Math.sin(z*1.7+x*3)*Math.sin(z*.6)+end*.85+.05*rnd();p.setY(i,SN.base[i]);}
 g.computeVertexNormals();SN.g=g;SN.m=add(SD,g,LM(0xffffff,{map:rep(sandT,7,150)}));}
function plough(lead){const p=SN.g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let y=SN.base[i];
  if(lead<SD1){const past=z>lead?1:0,dx=Math.min(Math.abs(x-XB-.72),Math.abs(x-XB+.72));if(past&&z<SD1-1)y=y-.32*Math.exp(-dx*dx/.03)+.18*Math.exp(-Math.pow(Math.abs(x-XB)-1.35,2)/.08);
   const bw=Math.exp(-Math.pow((z-(lead-.9))/1.1,2))*cl((SD1-lead)/4);y+=bw*(.28+.12*Math.exp(-dx*dx/.06));}
  p.setY(i,y);}p.needsUpdate=true;SN.g.computeVertexNormals();}
plough(999);
// the line beyond the dead end is grass
{const gm=LM(0x86bb45,{map:rep(TX.grass,4,160)}),c=add(scene,new THREE.BoxGeometry(4.6,.46,700),gm,[XB,.23,SD0-.4-350]);}
// ----- mountain road with a gravel escape lane and a truck (same trick)
const RZ0=-3000,RX=13;const LY=z=>{const u=cl((12-z)/88.5);return .3+u*u*3.2;};const ROAD=G(scene,[RX,0,RZ0]);{const b=new Bld(),as=LM(0x55575c),wl=LM(0xfff3c0),gv=LM(0xffffff,{map:rep(ctex(256,256,(x,w,h)=>{x.fillStyle='#bdb6aa';x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){x.fillStyle=['#a79e90','#e4ddd0','#8f877c','#f0ebe2'][i%4];x.beginPath();x.arc(rnd()*w,rnd()*h,R(3,9),0,7);x.fill();}}),1,1)});
 {const gp=add(ROAD,new THREE.PlaneGeometry(700,700),LM(0x86bb45,{map:rep(TX.grass,120,120)}),[0,-.01,0]);gp.rotation.x=-PI/2;}for(let i=0;i<90;i++){const x=i%2?R(-70,-10):R(16,70),z=R(-220,120);add(ROAD,T1,new THREE.MeshLambertMaterial({color:TC[i%5],vertexColors:true,map:TX.leaf}),[x,0,z]).scale.setScalar(R(1.2,2));}b.box(6,.12,400,as,[0,.06,0]);for(let z=-200;z<200;z+=6)b.box(.18,.13,3,wl,[0,.07,z]);for(const s of[-3.05,3.05])b.box(.14,.13,400,wl,[s*.98,.07,0]);
 // escape lane: leaves the road, climbs, full of deep gravel
 const g0=new Bld();for(let i=0;i<60;i++){const z=12-i*1.5,u=i/59,x=5.6+u*2.5,y=LY(z)-.35;g0.box(4,.7,1.6,gv,[x,y,z]);for(const sd of[-1,1])g0.box(.6,.9,1.6,gv,[x+sd*2.2,y+.15,z]);}g0.box(.3,1.2,1,LM(0xc62828),[8.1,LY(-76)+.6,-77]);g0.done(ROAD,null);
 for(let i=0;i<14;i++)b.box(.12,.9,.12,LM(0xf4f1ea),[3.4,.45,-10-i*6]);for(let i=0;i<14;i++)b.box(.13,.12,.13,LM(0xd23b30),[3.4,.86,-10-i*6]);
 b.done(ROAD,INK1);}
const TRK=G(ROAD);{const b=new Bld(),rd=GL(0xd8382f,.25,.15),wh=GL(0xf4f1ea,.3),bk=C.black,gl=GL(0x9fd3ff,.1,.2);
 b.box(2.5,2.2,2.2,rd,[0,1.75,1.6]);b.box(2.3,1.1,.06,gl,[0,2.25,2.72]);b.box(2.52,.5,.4,C.steel,[0,.9,2.75]);for(const s of[-.85,.85])b.sph(.16,C.lamp,[s,1.25,2.9]);b.box(2.3,.25,.3,bk,[0,.55,2.8]);
 b.box(2.6,2.6,7.4,wh,[0,2.25,-3.4]);b.box(2.62,.25,7.42,rd,[0,1.0,-3.4]);b.box(2.64,.35,7.0,GL(0x2b6fb0,.3),[0,2.5,-3.4]);b.box(2.64,.08,7.0,C.gold,[0,2.2,-3.4]);b.box(2.2,.35,10,bk,[0,.62,-1.4]);
 for(const z of[1.9,-4.2,-6])for(const s of[-1.2,1.2])b.cyl(.48,.48,.36,bk,[s,.48,z],[0,0,PI/2],18),b.cyl(.24,.24,.38,C.steel,[s,.48,z],[0,0,PI/2],12);
 b.done(TRK,INK1,[C.lamp]);TRK.rotation.y=PI;}
const tz=t=>{const d=t-59.6;return d<1.6?52-16*d:26.4-42*(1-Math.pow(1-cl((d-1.6)/2.4),2));};   // truck along the road, then into the gravel
function truck(t){const z=tz(t),d=t-59.6,ln=cl((14-z)/6);TRK.position.set(lerp(lerp(1.5,5.6,ss((30-z)/16)),5.6+cl((12-z)/88.5)*2.5,ln),lerp(0,LY(z)-.1,ln)-.25*ln,z);TRK.rotation.set(-.08*ln,PI+(z<30&&z>12?-.2*Math.sin((30-z)/18*PI):0),0);return z;}
// ----- extras and sprites
const SAND=spr(44,puffT,{color:0xedcf92}),SAND2=spr(44,dotT,{color:0xd8b06a});
function spray(t,list,o={}){SAND.forEach((s,i)=>{const a=fr(t*(o.rate||2.2)+s.u[0]),p=list[i%list.length];s.visible=true;s.position.set(p[0]+(s.u[1]-.5)*(o.w||1.6)*(1+a),p[1]+a*(o.up||1.6)*(.6+s.u[2])-a*a*.9,p[2]-a*(o.vz||2)+(s.u[2]-.5));const q=(.35+a*1.6)*(o.s||1);s.scale.set(q,q,1);s.material.opacity=(1-a)*(o.op||.85)*cl(a*10);});
 SAND2.forEach((s,i)=>{const a=fr(t*3+s.u[0]),p=list[i%list.length];s.visible=true;s.position.set(p[0]+(s.u[1]-.5)*2.4*a,p[1]+(1.4+2*s.u[2])*a-3*a*a,p[2]-a*(o.vz||2)*.8);const q=.09*(1-a)+.04;s.scale.set(q,q,1);s.material.opacity=(1-a)*.9;});}
const wheelsAt=z=>{const x=xOf(z);return[-3.8,-2.6].flatMap(q=>[-.8,.8].map(s=>[x+s,.55,z+q]));};
const PLAT=(t,list)=>list.forEach(([p,x,z,beats])=>{pput(p,x,z,{y:1.1});prun(p,t,beats,{});});
const plat=t=>crowd(t,[[0,-2.6,40],[1,-3.4,43.5],[2,-2.8,47],[3,-4.2,50],[4,-2.5,53],[5,-3.6,56.5],[6,-2.7,60],[7,-4.4,63]]);
const PAX=(t,m)=>SC.mood(m);
const DOWN={eyes:'open'};
// ===== shots
const SH=[
// 0: Pip pulls the lever, the runaway coach rushes up behind him
[0,(t,d,u)=>{const ta=41.9+t*.62;CO(ZA(ta));PAX(t,'scared');blades(cl((t-.34)/.35));
  pip(t,[[-1,'fist',{eyes:'angry',brow:'angry',mouthS:'flat',turn:.5}],[.34,'knees',{eyes:'angry',brow:'angry',mouthS:'teeth',mouth:.5,crouch:20,turn:.5}]],{pull:ez(cl((t-.3)/.3))});
  const a=ez(u);CAM([lerp(10.6,10.4,a),lerp(1.3,1.42,a),lerp(173.2,173.9,a)],[lerp(5.2,4.6,a),1.7,lerp(187,189,a)],50,{blur:13,foc:5.0});SHK=t>.36?.03*Math.exp(-(t-.36)*3):.004;}],
// 1: runaway coach full of passengers, swinging toward the dead end
[1.3,(t,d,u)=>{const ta=43.0+(t-1.3)*.42;const z=ZA(ta);CO(z);PAX(t,'scared');blades(1);
  sparks(t,wheelsAt(z),9);const a=ez(u);CAM([lerp(2.6,8.6,a),lerp(.9,2.0,a),lerp(158,150,a)],[xOf(z)+.6,1.7,z],lerp(44,40,a),{blur:13,foc:Math.hypot(lerp(2.6,8.6,a)-xOf(z),lerp(158,150,a)-z)});SHK=.012;}],
// 2: no engine, no brakes: track alongside, guard spins a dead brake wheel
[5.9,(t,d,u)=>{const ta=34+(t-5.9),z=ZA(ta);CO(z);PAX(t,'scared');guard(t,z,[[5,'scared',{eyes:'wide',mouthS:'O',mouth:.8,sweat:1}]],{x:.45});SC.bw.rotation.y=t*14;
  const a=ez(u);CAM([lerp(-4.8,-4.3,a),lerp(3.4,3.0,a),z+lerp(9,7.8,a)],[.2,2.4,z+2.2],48,{blur:11,foc:Math.hypot(4.3,7.5)});SHK=.012;}],
// 3: a wall of sand at the end of the line
[7.9,(t,d,u)=>{const ta=44.6+(t-7.9)*.18,z=ZA(ta);CO(z);PAX(t,'scared');blades(1);plough(z-4.7);
  const a=ez(u);CAM([lerp(XB+1.0,XB+.7,a),lerp(2.7,2.5,a),lerp(SD0+1.2,SD0+1.6,a)],[XB,1.15,SD0+40],44,{blur:12,foc:lerp(9,7,a)});}],
// 4: on purpose
[10.6,(t,d,u)=>{const ta=43.6+(t-10.6)*.6,z=ZA(ta);CO(z);PAX(t,'scared');blades(1);
  pip(t,[[10,'hips',{eyes:'smug',smirk:1,brow:'angry',turn:-.4}],[11.2,'point',{eyes:'smug',smirk:1,mouth:.5,turn:-.4,look:[-.6,0]}]],{pulled:1});
  const an=lerp(.5,.25,ez(u));CAM([PX+Math.cos(an)*3.2,1.35,PZF+Math.sin(an)*3.2+.3],[PX,1.15,PZF],42,{blur:17,foc:3.2});}],
// 5: flashback: the coupling snaps on the hill, the train pulls away
[12.4,(t,d,u)=>{const zA=3000+8*(t-12.4);train(A,zA);steam(0,t,q=>3000+8*(q-12.4));const ds=Math.max(0,t-14.14),zS=t<14.14?zA+SLIP:3000+8*1.74+SLIP+8*ds-2.5*ds*ds;slip(zS);hookDrop(cl(ds*3));PAX(t,'calm');
  if(t>14.1&&t<14.9)sparks(t,[[0,1.1,zS+4.9]],3);guard(t,zS,[[12,'down',{eyes:'happy',smile:.6}],[14.2,'scared',{eyes:'wide',mouthS:'O',mouth:.9}]],{x:.45});
  const a=ez(k(t,14.6,15.5)),gz=zA+SLIP+5.6;CAM([lerp(-3.6,-6.5,a),lerp(1.5,4.2,a),lerp(gz+.4,zS-3,a)],[0,lerp(1.15,2,a),lerp(gz,zS+6,a)],lerp(40,50,a),{blur:lerp(16,9,a),foc:lerp(3.6,10,a)});SHK=t>14.14?.04*Math.exp(-(t-14.14)*3):.003;}],
// 6: faster and faster: wheels, then crane up to the guard spinning a brake wheel that does nothing
[17.9,(t,d,u)=>{const ds=t-14.14,zS=3000+8*1.74+SLIP+8*ds-2.5*ds*ds;slip(zS);hookDrop(1);PAX(t,'scared');sparks(t,[[.8,.5,zS-3.8],[.8,.5,zS-2.6]],-7);
  guard(t,zS,[[17,'scared',{eyes:'wide',mouthS:'O',mouth:.6}],[20.3,'fist',{eyes:'angry',brow:'angry',mouthS:'teeth'}],[22.3,'scared',{eyes:'wide',mouthS:'O',mouth:1,sweat:1,tears:.3}]],{x:.45});
  SC.bw.rotation.y=t<20.4?0:(t<22.2?(t-20.4)*5:9+(t-22.2)*26);SC.bw.position.y=2.12+(t>22.2?.15*Math.sin((t-22.2)*30)*.3:0);
  const c=ez(k(t,19.6,21.0)),p=pop(t,19.0,.3);CAM([lerp(2.0-.3*p,1.9,c),lerp(.6,3.5,c),zS+lerp(-1.2,8.8,c)],[lerp(.8,0,c),lerp(.6,2.3,c),zS+lerp(-3.4,4.6,c)],lerp(40-6*p,48,c),{blur:lerp(16,15,c),foc:lerp(2.4,3.6,c)});SHK=.016;}],
// 7: down the line the station is packed; the coach is coming
[23.5,(t,d,u)=>{const z=300-22*(t-23.5);CO(z);PAX(t,'scared');if(t<25.6)plat(t);
  if(t<25.6)PLAT(t,[[P.master,-3.6,64,[[23,'down',{eyes:'happy',smile:.7,turn:.4}]]],[P.woman,-3.1,54.5,[[23,'wave',{eyes:'happy',smile:1}],[27.5,'scared',{eyes:'wide',mouthS:'O',mouth:.8}]]],[P.kid2,-3.0,59,[[23,'cheer',{eyes:'happy',smile:1}],[27.6,'scared',{eyes:'wide',mouthS:'O'}]]]]);
  const a=ez(k(t,23.6,26.6));CAM([lerp(1.4,-1.6,a),lerp(3.0,2.4,a),lerp(40,49.5,a)],[lerp(-3.4,0,a),lerp(1.9,1.9,a),lerp(56,200,a)],lerp(50,24,a),{blur:lerp(12,10,a),foc:lerp(13,6,a)});SHK=t>27.6?.012:0;}],
// 8: Pip had one chance
[29.2,(t,d,u)=>{const z=ZA(t);CO(z);blades(0);pip(t,[[29,'down',{eyes:'wide',brow:'sad',sweat:1,mouthS:'flat',turn:-.5}]],{dz:1.1,dx:.3});
  const a=ez(u);CAM([lerp(PX+2.1,PX+1.7,a),lerp(1.25,1.35,a),PZF+lerp(3.9,3.4,a)],[PX+.1,1.2,PZF+1.1],40,{blur:17,foc:3.2});}],
// 9: a short siding, ending in a deep box of sand (fly-over)
[30.9,(t,d,u)=>{blades(0);plat(t);const a=ez(u);const p=[lerp(-1,1.5,a),lerp(14,9,a),lerp(178,128,a)];CAM(p,[XB-.2,.4,p[2]-lerp(14,24,a)],50,{blur:5,foc:Math.hypot(p[1],lerp(14,24,a))});}],
// 10: everyone yelled
[33.9,(t,d,u)=>{const sh={eyes:'angry',brow:'angry',mouthS:'teeth',mouth:.9,turn:.5};
  PLAT(t,[[P.master,-2.5,47.6,[[33,'shout',{...sh}]]],[P.porter,-3.9,45.2,[[33,'point',{...sh}]]],[P.woman,-3.4,44.0,[[33,'scared',{eyes:'wide',mouthS:'O',mouth:.9}]]]]);
  const a=ez(u);CAM([lerp(1.6,1.0,a),lerp(1.85,1.95,a),lerp(50.8,49.6,a)],[-2.8,2.1,45.6],50,{blur:15,foc:4.4});SHK=.004;}],
// 11: he waited; the points at the toe, the coach coming
[36.1,(t,d,u)=>{const z=ZA(t);CO(z);PAX(t,'scared');blades(0);pip(t,[[36,'fist',{eyes:'angry',brow:'angry',sweat:1,mouthS:'flat',turn:-.5}],[37.2,'down',{eyes:'wide',sweat:1,mouthS:'wavy',turn:-.5}]],{dz:1.1,dx:.3});
  const c=ez(k(t,37.0,38.6));CAM([lerp(PX+1.8,1.2,c),lerp(1.7,.75,c),lerp(PZF+4.2,PZ-3.2,c)],[lerp(PX-.6,0,c),lerp(1.2,.45,c),lerp(PZF-.6,PZ+4,c)],lerp(44,34,c),{blur:16,foc:lerp(3.4,6.2,c)});}],
// 12: closer... closer...
[40.3,(t,d,u)=>{const z=ZA(t);CO(z);PAX(t,'scared');blades(0);sparks(t,wheelsAt(z),9);
  const a=ez(u);CAM([lerp(1.5,1.9,a),lerp(.8,.62,a),lerp(PZ+3,PZ+1.6,a)],[0,lerp(1.4,1.9,a),z],lerp(36,52,a),{blur:13,foc:z-PZ-2});SHK=.006+.02*a;}],
// 13: now
[42.5,(t,d,u)=>{const z=ZA(t);CO(z);PAX(t,'scared');blades(cl((t-42.6)/.3));
  pip(t,[[42,'fist',{eyes:'angry',brow:'angry',mouthS:'teeth',mouth:.5,turn:-.5}],[42.6,'knees',{eyes:'angry',brow:'angry',mouthS:'teeth',mouth:.9,crouch:35,turn:-.5}]],{pull:ez(cl((t-42.55)/.3))});
  const p=pop(t,42.6,.25);CAM([lerp(PX+1.9,PX+1.3,p),1.2,PZF+lerp(2.5,1.8,p)],[PX-.3,1.1,PZF],lerp(46,38,p),{blur:17,foc:lerp(3.2,2.3,p)});SHK=t>42.6?.04*Math.exp(-(t-42.6)*4):0;}],
// 14: the coach swings off the main line and hits the sand
[43.3,(t,d,u)=>{const z=ZA(t);CO(z);PAX(t,'scared');blades(1);plough(z-4.7);sparks(t,wheelsAt(z),8);if(t>45.44)spray(t,[[xOf(z)-.8,.7,z-4.7],[xOf(z)+.8,.7,z-4.7]],{vz:-3,up:2.2,s:1.4});
  const a=ez(k(t,43.3,45.2)),p=pop(t,45.5,.25);const cp=[lerp(10,9.2,a)-1.2*p,lerp(6.5,2.6,a),z-lerp(13,8.5,a)+2*p];CAM(cp,[xOf(z),1.4,z-2],48,{blur:lerp(8,12,a),foc:Math.hypot(cp[0]-xOf(z),cp[1]-1.4,cp[2]-z+2)});SHK=t>45.5?.06*Math.exp(-(t-45.5)*2.5):.006;}],
// 15: the sand piles up against the wheels
[46.7,(t,d,u)=>{const z=ZA(t);CO(z,{pitch:-.012});PAX(t,'scared');blades(1);plough(z-4.7);const v=(ZA(t-.05)-z)*20;spray(t,[[XB-.8,.7,z-4.6],[XB+.8,.7,z-4.6]],{vz:-v*.3,up:.6+v*.1,s:.8+v*.05,rate:1.6+v*.08});
  const c=ez(k(t,49.5,51.3));CAM([lerp(XB-2.9,XB-4.2,c),lerp(1.75,2.6,c),z+lerp(-6.6,-10,c)],[XB-.6,lerp(.75,1.4,c),z-lerp(4.3,3,c)],lerp(40,46,c),{blur:15,foc:lerp(3.8,7.2,c)});SHK=.012*(v/15);}],
// 16: twenty meters, ten, stop; then the passengers wave
[51.5,(t,d,u)=>{const z=ZA(t);CO(z,{pitch:t<53.5?-.012:-.004*Math.cos((t-53.5)*9)*Math.exp(-(t-53.5)*2)});PAX(t,t<54.2?'scared':'happy');plough(z-4.7);const v=(ZA(t-.05)-z)*20;if(v>.3)spray(t,[[XB-.8,.7,z-4.6],[XB+.8,.7,z-4.6]],{vz:-v*.3,up:.5+v*.1,s:.7+v*.05,op:cl(v/3)*.85});
  plat(t);if(t>54.2)guard(t,z,[[54,'cheer',{eyes:'happy',mouth:1,smile:1,mouthS:'D'}]],{x:.45});
  const a=ez(k(t,53.9,56.3));CAM([lerp(XB+.9,XB+6.2,a),lerp(2.7,2.6,a),lerp(SD0+1.4,SD0+5.5,a)],[XB,lerp(1.7,2.6,a),lerp(SD0+12,SD0+11,a)],lerp(44,50,a),{blur:13,foc:lerp(8,8.4,a)});SHK=t>53.4&&t<53.9?.03:0;}],
// 17: real railways still build sand drags (sunset crane)
[56.4,(t,d,u)=>{EVE=1;CO(61.7);PAX(t,'happy');plough(57);plat(t);const a=ez(u);CAM([lerp(10,16,a),lerp(3,14,a),lerp(40,30,a)],[XB,lerp(1.4,1,a),lerp(80,92,a)],48,{blur:lerp(10,4,a),foc:lerp(40,64,a)});}],
// 18: gravel lanes on mountain roads: same trick
[59.6,(t,d,u)=>{EVE=1;NOT=1;const z=truck(t),d2=t-59.6;if(d2>1.9&&d2<4.6)spray(t,[[RX+TRK.position.x-1,TRK.position.y+.5,RZ0+z+3],[RX+TRK.position.x+1,TRK.position.y+.5,RZ0+z+3]],{vz:-3,up:1.4,s:1.2,op:.8*cl(1-(d2-3.6)/.6)});
  const a=ez(u),cz=RZ0+Math.max(z+12,-2);const cp=[RX-lerp(9.5,11,a),lerp(5.5,7,a),cz+6];CAM(cp,[RX+TRK.position.x-.5,TRK.position.y+1.6,RZ0+z+2.6],50,{blur:10,foc:Math.hypot(cp[0]-RX-TRK.position.x,cp[1]-TRK.position.y,cz-RZ0-z)});SHK=d2>1.9&&d2<2.6?.02:0;SHK=d2>1.9&&d2<2.5?.02:0;}],
// 19: the thing that stopped a runaway coach was a sandbox (sunset)
[63.9,(t,d,u)=>{EVE=1;CO(61.7);PAX(t,'happy');plough(57);pput(PIP,XB+.9,SD0+1.8,{y:1.62,s:1.18});prun(PIP,t,[[63,'hips',{eyes:'smug',smirk:1,turn:-.3}],[66.5,'think',{eyes:'happy',smile:1,turn:-.3}]],{});
  const a=ez(u);CAM([lerp(XB+4.4,XB+6.2,a),lerp(3.0,3.7,a),SD0+lerp(-1.4,-3.2,a)],[XB+.4,lerp(2.2,2.4,a),SD0+lerp(3.2,4.6,a)],lerp(44,48,a),{blur:lerp(16,11,a),foc:lerp(5.6,7.6,a)});}],
// 20: would you have pulled the lever? (back to the opening frame)
[67.8,(t,d,u)=>{EVE=1;CO(61.7);PAX(t,'happy');blades(1);pip(t,[[67,'hips',{eyes:'smug',smirk:1,turn:.5,look:[-.6,0]}]],{});
  const a=ez(u);CAM([lerp(10.4,10.6,a),lerp(1.42,1.32,a),lerp(173.9,173.2,a)],[lerp(4.6,5.2,a),1.7,lerp(189,187,a)],50,{blur:14,foc:5.0});}],
];
let EVE=0,NOT=0;const FIN=70.2,CUTS=SH.map(s=>s[0]).slice(1);
// ===== captions
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/lever|runaway|dead|purpose|snapped|Faster|loose|packed|chance|sand|wreck|late|Now|Stop|hurt|Same|sandbox|pulled/;
const ui=document.getElementById('ui');const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:88px;-webkit-text-stroke:13px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;capEl.style.top=CAPY(t)+'%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const CAPY=t=>70;
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('SAND DRAG',50,15,100,32.3,33.85,1);label('SAME TRICK',50,15,100,63.2,63.9,1);
function update(t){
  for(const g of ALL)g.visible=false;for(const p of Object.values(P))p.g.visible=false;PIP.g.visible=false;EX.forEach(e=>{e.g.visible=false;e.g.position.y=0;});SHP.forEach(g=>g.visible=false);YARD.visible=false;for(const a of[STM[0],STM[1],DST,SPK,SAND,SAND2])a.forEach(s=>s.visible=false);SC.rotation.set(0,0,0);SC.bw.rotation.y=0;SC.bw.position.y=2.12;hookDrop(0);blades(0);
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;EVE=0;NOT=0;ROAD.visible=i===18;SHK=0;DOORS.visible=false;
  SH[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();SH[i][1](t,t-a,cl((t-a)/(b-a)));
  mood(EVE?'eve':'day');scene.fog.far=420;
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){const z=j%3===2;if(z)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();world();TILES.forEach(T=>T.g.visible=!NOT);STNS.forEach(s=>s.g.visible=Math.abs(s.n*TL+40-camera.position.z)<420);
  const d=new THREE.Vector3();camera.getWorldDirection(d);const tx=camera.position.x+d.x*10,tz=camera.position.z+d.z*10;const sd=EVE?[-24,15,-30]:[-24,34,22];const big=camera.position.y>9?90:24;const sc=sun.shadow.camera;if(sc.right!==big){sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.far=big>30?300:130;sc.updateProjectionMatrix();}const mq=big>30?2.5:1;sun.position.set(tx+sd[0]*mq,sd[1]*mq,tz+sd[2]*mq);sun.target.position.set(tx,0,tz);
  document.getElementById('fade').style.opacity=Math.max(0,1-Math.abs(t-12.4)/.18)*.85;caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[.36,'thud'],[14.14,'thud'],[22.2,'whoosh'],[42.6,'thud'],[45.5,'thud'],[53.48,'thud'],[54.4,'ding'],[56.0,'sparkle'],[61.5,'thud']];
window.PURE=1;
window.STAT=()=>renderer.info.render;window.ready=true;
