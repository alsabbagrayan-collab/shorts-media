// ===== CHEETAH VS THE EXPRESS (Dec 14), on the train video's engine. Max = flat cartoon hero, small beside the big glossy train, one world, sunset ending.
const MAX=pup({coat:'#f2a91b',stripes:'#3a2412',collar:'round',collarC:'#2a1a10',shortSleeve:1,shorts:'#2b2b33',kerchief:'#e53935',hairS:'spiky',hair:'#6a3a1a',glove:'#ffffff',boot:'#e53935',stitch:1});
const MX=(t,x,z,beats,o={})=>{pput(MAX,x,z,{y:o.y||0,s:o.s||1.12});prun(MAX,t,beats,{});};
const RUN=(e={})=>({run:2.3,dir:1,eyes:'angry',mouthS:'teeth',mouth:.4,...e});
// the express: loco + up to 5 more coaches on the same line
const LONG=[[SC,-33.3],[SY,-43.3],[SB,-53.3],[B.c[0],-63.3],[B.c[1],-73.3]];
function TR(z,n=0){train(A,z);for(let i=0;i<n;i++){const[g,o]=LONG[i];g.visible=true;roll(g,z+o,0);}}
// race clock: the train pulls away from z=905 at 16.8 s and reaches 22 m/s
const RZ=t=>{const d=Math.max(0,t-16.8);return d<4.4?905+2.5*d*d:953.4+22*(d-4.4);};
// finish line (posts, checkered banner, tape that snaps)
const FZ=1500,FL=G(scene,[0,0,FZ]);
{const chk=ctex(256,64,(x,w,h)=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#161616':'#fbfbf6';x.fillRect(i*16,j*16,16,16);}});
 const b=new Bld(),pm=LM(0xf4f1ea),rd=LM(0xd23b30);for(const x of[-1.75,-5.45]){b.cyl(.07,.08,3.0,pm,[x,1.5,0]);b.sph(.12,rd,[x,3.04,0]);}b.done(FL,INK1);
 const bn=new THREE.Mesh(new THREE.PlaneGeometry(3.7,.6),new THREE.MeshStandardMaterial({map:chk,side:THREE.DoubleSide,roughness:.6}));bn.position.set(-3.6,2.7,0);FL.add(bn);
 const ln=new THREE.Mesh(new THREE.PlaneGeometry(4.4,.28),LM(0xffffff));ln.rotation.x=-PI/2;ln.position.set(-3.6,.035,0);FL.add(ln);
 FL.tape=[[-1.75,-1],[-5.45,1]].map(([x,s])=>{const g=G(FL,[x,1.05,0]);add(g,new THREE.BoxGeometry(1.85,.06,.02),LM(0xe53935),[s*.925,0,0]);g.s=s;return g;});
 FL.brk=f=>FL.tape.forEach(g=>g.rotation.z=-g.s*f*1.35);FL.visible=false;}
const fz=t=>FZ-12+(t<67.6?1.65*Math.max(0,t-64.9)**2:12+8.9*(t-67.6)-3*Math.min(1.48,t-67.6)*(t-67.6));   // Max in the final sprint
const ZS=RZ(41.6)-14;   // where Max gives up
const SH=[
[0,(t,d,u)=>{const f=q=>-70+24*q;TR(f(t),3);steam(0,t,f);crowd(t,[[2,-4.4,35],[5,-3.8,31],[7,-5.0,28]]);
  MX(t,-2.55,44,[[-1,'hips',{eyes:'smug',smirk:1,turn:-.4}],[1.75,'point',{eyes:'angry',brow:'angry',mouth:.7,mouthS:'teeth',turn:-.5}],[3.6,'fist',{eyes:'angry',mouth:.5,mouthS:'teeth',turn:-.4}]],{y:1.1});
  const a=ez(u);CAM([lerp(-4.65,-4.55,a),lerp(2.15,2.3,a),lerp(50.6,49.6,a)],[-2.1,2.0,40],48,{blur:16,foc:5.6});SHK=t>3.9?.03*Math.exp(-(t-3.9)*2):.004;}],
[4.75,(t,d,u)=>{const f=q=>-70+24*q;TR(f(t),5);steam(0,t,f);const lf=(p,x,z,ph)=>{pput(p,x,z,{y:1.1});prun(p,t,[[4,'down',{eyes:'open',turn:-.3}],[6.0+ph*.07,'laugh',{}]],{ph});};
  lf(P.woman,-3.4,38.4,1);lf(P.gent,-4.3,37.0,2);lf(P.kid2,-3.1,35.8,3);lf(P.porter,-4.8,39.6,4);
  MX(t,-2.45,41.8,[[4,'fist',{eyes:'angry',brow:'angry',mouthS:'flat',turn:.5}]],{y:1.1});
  const a=ez(u);CAM([lerp(-7.4,-7.0,a),2.45,lerp(43.4,42.6,a)],[-3.1,2.25,37.6],50,{blur:13,foc:6});SHK=.006;}],
[7.35,(t,d,u)=>{const f=q=>300+24*(q-7.35),zT=f(t),zM=zT+lerp(-16,9,ez(k(t,7.5,9.9)));TR(zT,2);steam(0,t,f);
  MX(t,-2.6,zM,[[7,'down',RUN({eyes:'happy',smile:1,mouthS:'D'})]]);dust(t,-2.6,.15,zM-.8,{w:.6,d:1.2,vz:5,s:.9,op:.55,up:.6});
  const cz=zM-lerp(2.6,1.4,u);CAM([lerp(-6.6,-6.3,u),1.45,cz],[-2.0,1.5,zM+.8],50,{blur:9,foc:Math.hypot(3.7,zM-cz)});SHK=.02;}],
[10.1,(t,d,u)=>{const f=q=>600+24*(q-10.1),zM=f(t)+1.6;TR(f(t),2);steam(0,t,f);
  MX(t,-2.6,zM,[[10,'down',RUN({eyes:'happy',smile:1,mouthS:'D',mouth:.6})],[12.5,'down',RUN({eyes:'star',smile:1,mouthS:'D',mouth:.9})]]);dust(t,-2.6,.15,zM-.8,{w:.6,d:1.2,vz:5,s:.9,op:.5,up:.6});
  CAM([-5.7,lerp(1.15,1.3,u),zM+lerp(.9,-.2,ez(u))],[-2.6,1.25,zM],40,{blur:18,foc:3.1});SHK=.015;}],
[13.7,(t,d,u)=>{TR(905,3);const w=t>15.15;steam(0,t,q=>905,0,{rate:w?16:5,zfree:1,s:w?1.7:.8,up:w?1.8:1.2});drv(P.driver,A,905,0,-1,t,[[13,'hips',{eyes:'smug',smirk:1,turn:-.4}],[15.1,'point',{eyes:'happy',mouth:.8,turn:-.4}]]);
  MX(t,-2.6,845,[[13,'knees',{eyes:'angry',brow:'angry',mouthS:'flat',crouch:30,turn:.5}]]);
  const a=ez(u);CAM([lerp(-4.9,-4.4,a),1.3,lerp(837.5,839,a)],[-1.6,2.0,880],44,{blur:12,foc:8});SHK=w?.02*Math.exp(-(t-15.15)*2):0;}],
[16.3,(t,d,u)=>{const zT=RZ(t);TR(zT,3);steam(0,t,RZ);const zM=845+6*Math.max(0,t-16.55)**2;
  MX(t,-2.6,zM,[[16,'knees',{eyes:'angry',mouthS:'teeth',crouch:30}],[16.5,'down',RUN({dir:0})]]);dust(t,-2.6,.1,845.3,{w:1.4,d:1.4,up:.7,s:1.4,op:t>16.5?.75:0});
  CAM([-3.55,.75,853.2],[-2.6,1.0,zM],44,{blur:15,foc:Math.max(1,853.2-zM)});SHK=t>16.55?.04*Math.exp(-(t-16.55)*3):0;}],
[17.8,(t,d,u)=>{const zT=RZ(t),zM=zT+lerp(-58,-17,ez(u));TR(zT,3);steam(0,t,RZ);MX(t,-2.6,zM,[[17,'down',RUN()]]);dust(t,-2.6,.15,zM-.8,{w:.6,d:1.4,vz:7,s:1,op:.55,up:.6});
  const a=ez(u);const p=[lerp(-15,-11,a),lerp(9.5,6.2,a),zM+lerp(-7,1,a)];CAM(p,[-1.9,1,zM+1.2],48,{blur:7,foc:Math.hypot(p[0]+2.6,p[1]-1,p[2]-zM)});SHK=.01;}],
[21.85,(t,d,u)=>{const zT=RZ(t),zM=zT+lerp(-11,1.5,ez(u));TR(zT,1);steam(0,t,RZ);MX(t,-2.6,zM,[[21,'down',RUN({eyes:'happy',smile:1,mouthS:'D'})]]);dust(t,-2.6,.15,zM-.8,{w:.6,d:1.4,vz:7,s:1,op:.5,up:.6});
  const cz=zM-lerp(1.6,.8,u);CAM([-6.6,1.1,cz],[-2.2,1.4,zM+.6],54,{blur:11,foc:Math.hypot(4,zM-cz)});SHK=.02;}],
[24.8,(t,d,u)=>{const zT=RZ(t),zM=zT+lerp(-7,6,k(t,25.0,26.3));TR(zT,1);steam(0,t,RZ);
  drv(P.driver,A,zT,0,-1,t,[[24,'hips',{prop:'cup',eyes:'happy',smile:.7,turn:-.4}],[25.55,'scared',{prop:'cup',eyes:'wide',mouthS:'O',mouth:.8}],[27.05,'scared',{eyes:'wide',mouthS:'O',mouth:1,sweat:1,tears:.4}]]);
  if(t<26.5)MX(t,-2.6,zM,[[24,'down',RUN()]]);
  CAM([lerp(-4.9,-4.6,u),3.05,zT-2.95+lerp(2.2,1.6,u)],[-1.3,2.95,zT-2.95],44,{blur:15,foc:3.7});SHK=t>27.05?.04*Math.exp(-(t-27.05)*3):.012;}],
[28.4,(t,d,u)=>{const zT=RZ(t),zM=zT+16;TR(zT,2);steam(0,t,RZ);MX(t,-2.6,zM,[[28,'cheer',RUN({dir:0,eyes:'happy',mouth:1,smile:1,mouthS:'D'})]]);
  const a=ez(u);CAM([lerp(-6.6,-5.8,a),lerp(7.5,6,a),zM+lerp(15,12,a)],[-1.3,1.2,zM-7],50,{blur:8,foc:Math.hypot(4,6.5,13)});SHK=.01;}],
[29.95,(t,d,u)=>{const zT=RZ(t),zM=zT+lerp(13,11,u);TR(zT,1);steam(0,t,RZ);MX(t,-2.6,zM,[[29,'down',RUN({eyes:'happy',smile:.6})],[30.45,'down',RUN({run:1.7,eyes:'wide',sweat:1,brow:'sad',mouthS:'wavy'})]]);
  CAM([-5.7,lerp(1.6,1.45,u),zM+lerp(2.4,1.7,ez(u))],[-2.6,1.25,zM],40,{blur:16,foc:3.7});SHK=.012;}],
[32.0,(t,d,u)=>{const zT=RZ(t),zM=zT+lerp(10,3,ez(u));TR(zT,2);steam(0,t,RZ);MX(t,-3.3,zM,[[31,'down',RUN({run:1.3,eyes:'sad',sweat:1,brow:'sad',mouthS:'wavy'})]]);dust(t,-3.3,.15,zM-.8,{w:.5,d:1,vz:3,s:.8,op:.4,up:.5});
  const a=ez(u);CAM([lerp(-6.9,-6.6,a),lerp(3.4,3.0,a),zM+lerp(-3.4,-1.2,a)],[-3.3,1.1,zM],56,{blur:9,foc:4.2});SHK=.008;}],
[36.0,(t,d,u)=>{const zT=RZ(t),zM=zT+lerp(4,-15,ez(u));TR(zT,4);steam(0,t,RZ);
  MX(t,-2.6,zM,[[35,'down',RUN({run:1.0,eyes:'sad',sweat:1,brow:'sad',mouthS:'wavy'})],[37.4,'down',RUN({run:.6,eyes:'sad',sweat:1,brow:'sad',mouthS:'O',mouth:.5})],[38.5,'down',{walk:1,dir:1,eyes:'closed',sweat:1,mouthS:'O',mouth:.7}]]);
  CAM([-6.6,1.45,zM+lerp(5.5,4.5,u)],[-.6,1.6,zM-3],52,{blur:10,foc:Math.hypot(4,5)});SHK=.014;}],
[41.6,(t,d,u)=>{const zT=RZ(t);TR(zT,5);steam(0,t,RZ);MX(t,-2.7,ZS,[[41,'knees',{eyes:'closed',sweat:1,mouthS:'O',mouth:.7}],[43.4,'knees',{eyes:'wide',sweat:1,mouthS:'O',mouth:.9,turn:.4}]]);
  const a=pop(t,43.4,.3);CAM([lerp(-7,-5.6,a),lerp(1.05,1.2,a),ZS+lerp(3.2,2.2,a)],[-1.2,1.9,ZS-1.6],46,{blur:12,foc:lerp(5,3.6,a)});SHK=.02;}],
[44.4,(t,d,u)=>{const zT=RZ(t);TR(zT,5);steam(0,t,RZ);MX(t,-4.4,ZS+.6,[[44,'knees',{eyes:'closed',sweat:1,mouthS:'O',mouth:.8}],[44.85,'faint',{sweat:1}]]);
  const a=ez(u);CAM([lerp(-6.9,-6.4,a),.5,ZS+lerp(-4.2,-3.4,a)],[-3.6,.6,ZS+7],46,{blur:11,foc:5.2});}],
[48.95,(t,d,u)=>{MX(t,-4.4,ZS+.6,[[48,'think',{sit:1,eyes:'open',sweat:.5}],[49.45,'point',{sit:1,eyes:'star',mouth:.9,smile:1,mouthS:'D'}],[50.8,'think',{sit:1,eyes:'smug',smirk:1}]]);
  const an=lerp(-.55,.15,ez(u));CAM([-4.4-Math.cos(an)*3.4,lerp(1.4,1.2,u),ZS+.6+Math.sin(an)*3.4],[-4.4,.95,ZS+.6],42,{blur:16,foc:3.4});}],
[52.6,(t,d,u)=>{const z0=ZS+40,zM=z0+.45*(t-52.6)+(t>56?7*(t-56)**2:0);MX(t,-2.7,zM,[[52,'sneak',{walk:.35,dir:1,crouch:110,eyes:'smug',smirk:1}],[56.0,'down',RUN({run:2.5})]]);if(t>56)dust(t,-2.7,.1,zM-.8,{w:.7,d:1.4,vz:6,s:1,op:.6,up:.6});
  const cz=zM+lerp(-.9,-.2,u);CAM([-6.7,1.15,cz],[-2.7,.85,zM-.3],54,{blur:16,foc:4});SHK=t>56?.02:0;}],
[57.6,(t,d,u)=>{EVE=1;FL.visible=true;FL.brk(0);const zM=FZ-12-Math.max(0,59.5-t)*1.5;MX(t,-3.6,zM,[[57,'down',{walk:1,dir:1,eyes:'smug',smirk:1}],[59.5,'sneak',{crouch:40,eyes:'smug',smirk:1}],[61.0,'sneak',{crouch:55,eyes:'open',look:[-.8,0]}]]);
  const a=ez(u);CAM([-6.9,lerp(1.4,6.6,a),FZ+lerp(-21,-28,a)],[-3.4,1.1,FZ-7],50,{blur:lerp(12,6,a),foc:lerp(9.5,17,a)});}],
[62.3,(t,d,u)=>{EVE=1;FL.visible=true;FL.brk(0);const zL=FZ-24-22*(64.85-t);TR(zL,2);steam(0,t,q=>FZ-24-22*(64.85-q));MX(t,-4.4,FZ-12,[[62,'sneak',{crouch:55,eyes:'angry',brow:'angry',mouthS:'flat'}]]);
  const p=pop(t,63.03,.3)*.5+pop(t,63.97,.3)*.5;CAM([lerp(-5.6,-4.7,p),lerp(.95,.85,p),FZ-lerp(6.5,9,p)],[-2.3,1.3,FZ-40],48,{blur:14,foc:lerp(6.6,3.4,p)});SHK=.006+.01*p;}],
[64.85,(t,d,u)=>{EVE=1;FL.visible=true;FL.brk(0);const zL=FZ-24+22*(t-64.85);TR(zL,2);steam(0,t,q=>FZ-24+22*(q-64.85));const zM=fz(t);
  MX(t,-3.6,zM,[[64,'sneak',{crouch:55,eyes:'angry'}],[64.92,'down',RUN({dir:0})]]);dust(t,-3.6,.1,FZ-12,{w:1.4,d:1.4,up:.7,s:1.4,op:t>64.9?.22:0});
  CAM([-4.4,.9,FZ-8.6],[-3.6,1.1,zM],46,{blur:15,foc:Math.max(1,FZ-8.6-zM)});SHK=t>64.92?.05*Math.exp(-(t-64.92)*3):0;}],
[65.7,(t,d,u)=>{EVE=1;FL.visible=true;const zL=FZ-4.8+22*(t-67.6);TR(zL,2);steam(0,t,q=>FZ-4.8+22*(q-67.6));const zM=fz(t);FL.brk(k(t,67.6,67.95));
  MX(t,-3.6,zM,[[65,'down',RUN({run:2.6})],[67.62,'cheer',RUN({run:2,eyes:'happy',mouth:1,smile:1,mouthS:'D'})]]);dust(t,-3.6,.15,zM-.8,{w:.6,d:1.4,vz:6,s:1,op:.55,up:.6});
  const a=ez(u);CAM([lerp(-10,-8.8,a),1.7,FZ+lerp(1.8,.8,a)],[-2.4,1.6,FZ-1.2],46,{blur:12,foc:7});SHK=t>67.6?.05*Math.exp(-(t-67.6)*3):.01;}],
[68.6,(t,d,u)=>{EVE=1;FL.visible=true;FL.brk(1);const zs=FZ+46-3*Math.max(0,1-(t-68.6)/1.2)**2;TR(zs,2);steam(0,t,q=>zs,0,{rate:6,zfree:1,s:.9,up:1.3});
  drv(P.driver,A,zs,0,-1,t,[[68,'facepalm',{}],[70.6,'shrug',{eyes:'happy',smile:.6,turn:-.4}]]);
  MX(t,-3.6,FZ+6.6,[[68,'cheer',{eyes:'happy',mouth:1,smile:1,mouthS:'D',jump:1}],[71.2,'think',{eyes:'smug',smirk:1,turn:-.3}]]);
  const an=lerp(-.35,-.15,ez(u));CAM([-3.6-Math.cos(an)*4.1,lerp(1.5,1.6,u),FZ+6.6+Math.sin(an)*4.1],[-3.3,1.3,FZ+6.6],46,{blur:12,foc:3.4});}],
[73.3,(t,d,u)=>{EVE=1;FL.visible=true;FL.brk(1);TR(FZ+46,2);steam(0,t,q=>FZ+46,0,{rate:6,zfree:1,s:.9,up:1.3});
  MX(t,-3.6,FZ+6.6,[[73,'wave',{wave:1,eyes:'happy',mouth:.8,smile:1,mouthS:'D'}]]);
  const a=ez(u);CAM([lerp(-6.5,-15,a),lerp(2,11,a),FZ+lerp(13,24,a)],[-2.6,lerp(1.6,1,a),FZ+lerp(7,4,a)],lerp(46,50,a),{blur:lerp(12,4,a),foc:lerp(6.5,24,a)});}],
];
let EVE=0;const FIN=76.6,CUTS=SH.map(s=>s[0]).slice(1);
// ===== captions: short phrases (yellow on the words that matter)
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/race|foot|laughed|passed|cheetah|launches|sixty|seconds|engine|tea|winning|burn|stop|Slower|Ten|gasping|secret|creeps|sprint|again|Now|nose|less|patient/;
const ui=document.getElementById('ui');const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:88px;-webkit-text-stroke:13px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;capEl.style.top=CAPY(t)+'%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const CAPY=t=>(t>16.3&&t<17.8)||(t>64.85&&t<65.7)||(t>44.4&&t<48.95)?30:70;
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('0-60 IN 3 SEC',50,15,96,18.3,21.6,1);label('300 M LIMIT',50,15,100,33.0,35.6,1);
function update(t){
  for(const g of ALL)g.visible=false;for(const p of Object.values(P))p.g.visible=false;MAX.g.visible=false;FL.visible=false;EX.forEach(e=>{e.g.visible=false;e.g.position.y=0;});SHP.forEach(g=>g.visible=false);YARD.visible=false;for(const a of[STM[0],STM[1],DST,SPK])a.forEach(s=>s.visible=false);SC.rotation.x=0;
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;EVE=0;SHK=0;DOORS.visible=false;
  SH[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();SH[i][1](t,t-a,cl((t-a)/(b-a)));
  mood(EVE?'eve':'day');scene.fog.far=420;
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){const z=j%3===2;if(z)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();world();TILES.forEach(T=>T.g.visible=true);STNS.forEach(s=>s.g.visible=Math.abs(s.n*TL+40-camera.position.z)<420);
  const d=new THREE.Vector3();camera.getWorldDirection(d);const tx=camera.position.x+d.x*10,tz=camera.position.z+d.z*10;const sd=EVE?[-24,15,-30]:[-24,34,22];const big=camera.position.y>15?90:24;const sc=sun.shadow.camera;if(sc.right!==big){sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.far=big>30?300:130;sc.updateProjectionMatrix();}const mq=big>30?2.5:1;sun.position.set(tx+sd[0]*mq,sd[1]*mq,tz+sd[2]*mq);sun.target.position.set(tx,0,tz);
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[3.9,'whoosh'],[15.15,'whistle'],[16.55,'thud'],[27.05,'thud'],[44.85,'thud'],[64.92,'thud'],[67.6,'ding'],[67.65,'sparkle']];
window.PURE=1;
window.STAT=()=>renderer.info.render;window.ready=true;
