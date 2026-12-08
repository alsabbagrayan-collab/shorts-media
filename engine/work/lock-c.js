// =================== timeline ===================
const FIN=words[words.length-1].e+.9,FOV=44;const S={},T={};const P=s=>ph(s)-.06;
function cam(a,b=a,x=0,t=0,dr=.04,sh=0){const c=a.map((v,i)=>lerp(v,b[i],x));camera.position.set(c[0]+Math.sin(t*.7)*dr+sh*Math.sin(t*71),c[1]+Math.cos(t*.55)*dr*.7+sh*Math.cos(t*83),c[2]);camera.lookAt(c[3]+sh*.6*Math.sin(t*67),c[4],c[5]);}
const hit=(t,a,d=.35)=>t<a?0:.07*Math.exp(-(t-a)/d*4);
const SHL=[['a bank bought','vault'],['not with the key','vault'],['not with the code','vault'],['you see','tn'],['bank vaults had','vault'],['almost impossible','vault'],['so robbers stopped','vault'],['they went after','tn'],['at night','tn'],['at home','tn'],
  ['in 1873','work'],['tried a strange','work'],['he put a clock','vault'],["bankers didn't",'off'],['who wants a','off'],['then in 1876','tn'],['five masked','home'],['in northampton','map'],['they tied up','home'],['and forced out','home'],
  ['by morning','tn'],['one point six','vault'],['after robberies','off'],["sargent's clock",'off'],["here's the trick",'cut'],['at closing time','vault'],['the clock is set','cut'],['until then the','cut'],['and even the','vault'],
  ['so grabbing the','vault'],["he really couldn't",'vault'],['his lock sold','tn'],['robbers had to','vault'],['and that lock','vault'],['banks still use','vault']];
const SH=SHL.map(([p],i)=>[i===0?0:P(p),p]);const PLMAP=Object.fromEntries(SHL);
SH.forEach(([s,p],i)=>{if(i&&PLMAP[p]!==PLMAP[SH[i-1][1]])S['s'+i]=s;});
const SEnd=i=>i+1<SH.length?SH[i+1][0]:FIN;const SI=p=>SH[SH.findIndex(x=>x[1]===p)][0];
T.burst=ph('burst');T.gone=ph('gone');T.trick=ph('trick');T.nothing=ph('nothing');T.home=ph('home');T.sold=ph('thousands');T.dyn=ph('dynamite');T.code=ph('code');T.key=ph('key');T.open=ph('open',2);T.crazy=ph('crazy');
label('1860s',50,13,170,ph('1860s')-.1,SI('bank vaults had'),'badge',-4);label('1873',50,30,190,ph('1873')-.05,SI('tried a strange'),'badge',-4);label('1876',50,13,190,ph('1876')-.15,SI('five masked'),'badge',-4);
label('HA!',30,15,220,ph('who wants'),SI('then in 1876'),'ha',-10);label('HA! HA!',68,13,160,ph('friends'),SI('then in 1876'),'ha',8);
const XC=[[T.burst,'thud'],[T.home,'thud'],[T.gone,'thud'],[T.trick,'ding'],[T.nothing,'thud'],[ph('pointless')-.1,'thud'],[T.sold,'sparkle'],[T.dyn,'thud'],[ph('today'),'ding'],[ph('crazy'),'ding'],[T.code+.3,'thud']];
let NOW=0,SHOT0=0,FV=44;
const sparks=G(scene);for(let i=0;i<10;i++){const s=glow(sparks,0xfff2a8,.25,[0,0,0]);s.u=[rnd(),rnd()];}
function sparkle(t,cx,cy,cz,r=.8){sparks.visible=true;sparks.children.forEach((s,i)=>{const q=s.u,a=q[0]*6.28+t*.8;s.position.set(cx+Math.cos(a)*r*(.5+q[1]),cy+Math.sin(a*1.3)*r*.6,cz+.2);s.scale.setScalar(.12+.2*Math.abs(Math.sin(t*6+i)));});}
const SW=G(scene);for(let i=0;i<3;i++)sph(SW,.035,BM(0x7fd0ff,{unlit:1}),[0,0,0]).scale.set(1,1.5,1);
function sweat(m,t){SW.visible=true;m.B.head.getWorldPosition(_v);SW.children.forEach((d,j)=>{const f=((t*.9+j*.37)%1);d.position.set(_v.x+(j-1)*.3+(j===1?.42:0),_v.y+.28-f*.35,_v.z+.3);d.scale.set(1,1.5,1).multiplyScalar(1-f*.5);});}
const spd=document.createElement('canvas');spd.width=540;spd.height=960;spd.style.cssText='position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;mix-blend-mode:screen';document.getElementById('stage').insertBefore(spd,ui);const sx=spd.getContext('2d');
const BIGM=[T.trick,T.sold,ph('today')];
function fx(t,a,i){sx.clearRect(0,0,540,960);let m=-9;for(const v of BIGM)if(v<=t&&t-v<.6)m=v;const d=t-m;if(d>=0&&d<.6){const o=(1-d/.6);sx.save();sx.translate(270,420);for(let j=0;j<46;j++){const an=j*.1366*PI*2/.99+(j%3)*.07,r0=170+((j*53)%90),r1=900;sx.fillStyle=`rgba(255,255,255,${.38*o*(.5+((j*31)%10)/20)})`;sx.beginPath();sx.moveTo(Math.cos(an-.012)*r0,Math.sin(an-.012)*r0);sx.lineTo(Math.cos(an)*r1,Math.sin(an)*r1);sx.lineTo(Math.cos(an+.012)*r0,Math.sin(an+.012)*r0);sx.fill();}sx.restore();}
  fade.style.opacity=d>=0&&d<.15?(.45*(1-d/.15)).toFixed(3):0;
  const cv=[document.getElementById('c'),document.getElementById('bg')],dt=t-a,dir=i%2?1:-1;let tx=0,bl=0;if(i>0&&dt<.16){const f=1-dt/.16;tx=dir*f*f*160;bl=f*9;}cv.forEach(c=>{c.style.transform=`translateX(${tx}px) scale(${(1+Math.abs(tx)/700).toFixed(3)})`;c.style.filter=bl>.2?`blur(${bl.toFixed(1)}px)`:'none';});}
function A(m,x,z,ry,e,name,tt,o){put(m,x,0,z,ry);const q=act(m,name,Math.max(0,tt),o||{});if(e)expr(m,e);blink(m,NOW);return q;}
const _v=new THREE.Vector3(),_w=new THREE.Vector3();
const WP=o=>{o.updateWorldMatrix(true,false);return o.getWorldPosition(new THREE.Vector3());};
function vault(o={}){VLT.visible=true;VLT.tl.visible=true;VLT.dog.visible=true;VLT.tl.scale.setScalar(1);VLT.open(o.open||0);VLT.bolt(o.bolt??1);VLT.dial.rotation.z=o.dial||0;VLT.wh.rotation.z=o.wheel||0;VLT.dog.position.y=.22+(o.dog||0)*.3;VLT.c1.set(o.hr??17.5);VLT.c2.set(o.hr??17.5);VLT.updateMatrixWorld(true);}
const night=v=>{nightEl.style.opacity=v;if(v>.3)env('dusk');};
const BKZ=-3.32;
function sitP(m,x,y,z,ry,e,arms={}){put(m,x,y,z,ry);const q={...REST,...AX.sit(0),...arms};pose(m,{...q,hz:.03*Math.sin(NOW*.7)});expr(m,e);blink(m,NOW);}   // front face of the closed door
function update(t){
  VLT.position.set(0,0,-3.72);VLT.rotation.y=0;VLT.slab.visible=true;VLT.hole.visible=true;VLT.fr.visible=true;KI2.visible=false;SCL.visible=false;VAN.visible=false;bills.visible=false;rainM.visible=false;mtn.visible=false;
  lpeople.forEach(p=>{p.g.visible=false;});VLT.visible=false;BANKB.visible=false;[LANT,KEY,PWATCH,TLBOX,DYN,STETH,NEWS,ROPE,CASH,EMPTY,BILLS,sparks,SW].forEach(o=>o.visible=false);tlm.visible=false;
  for(const k2 in PL.map.hi)PL.map.hi[k2].visible=false;PL.map.pin.visible=false;PL.map.plane.visible=false;PL.map.trail.visible=false;
  env('day');FV=FOV;BLUR=.8;CAPY=62;night(0);
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=SEnd(i),u=t-a,x=k(t,a,b),key=SH[i][1];NOW=t;SHOT0=a;
  const PLACE=PLMAP[key];useSet(PLACE);if(PLACE==='vault')CASH.visible=true;if(PLACE==='tn')BANKB.visible=true;
  switch(key){
  // ---- hook: the boss cannot open his own vault
  case 'a bank bought':case 'and that lock':{vault({wheel:.07*Math.sin(t*22)*(u>.35?1:0),bolt:1+.02*Math.sin(t*30)});const wh=WP(VLT.wh);const q=A(boss,.85,-3.0,-.2,u>.9?'wow':'focus','idle',u);
    reachTo(boss,'L',wh.clone().add(_w.set(.3,.05,.12)),EZ(u/.4),q);pose(boss,{...q,lean:-.04,hz:-.12-.06*Math.abs(Math.sin(t*11)),y:-.02*Math.abs(Math.sin(t*11))});boss.g.position.x+=.03*Math.abs(Math.sin(t*11));
    if(u>.5)sweat(boss,t);const x2=ez(cl(u/2.6));cam([.42,1.6,.9,.42,1.45,-3.1],[.42,1.6,.1,.42,1.5,-3.1],x2,t,.01,hit(t,a+.55)*.5);FV=lerp(50,44,x2);CAPY=80;break;}
  case 'not with the key':{vault();const kh=WP(VLT.kh);const q=A(boss,-.5,-3.0,.15,'focus','idle',u);KEY.visible=true;KEY.position.copy(kh).add(_w.set(0,0,.12));KEY.rotation.set(PI/2,.35*Math.sin(t*14)*(u>.4?1:0),0);reachTo(boss,'R',kh.clone().add(_w.set(0,0,.36)),EZ(u/.35),q);expr(boss,u>.6?'sad':'focus');cam([-.4,1.8,.2,-.4,1.75,-3.1],[-.4,1.8,-.3,-.4,1.75,-3.1],x,t,.01,hit(t,T.key+.35)*.5);FV=44;CAPY=82;break;}
  case 'not with the code':{vault({dial:-u*7});const dl=WP(VLT.dial);const q=A(boss,-.5,-3.0,.15,'focus','idle',u);reachTo(boss,'R',dl.clone().add(_w.set(-.05,0,.15)),EZ(u/.3),q);if(t>T.code+.3){expr(boss,'wow');sweat(boss,t);}
    cam([-.4,2.0,.2,-.4,1.95,-3.1],[-.4,2.0,-.3,-.4,1.95,-3.1],x,t,.01,hit(t,T.code+.3));FV=46;CAPY=86;break;}
  // ---- 1860s: the bank in town, combination locks
  case 'you see':{const x2=ez(x);cam([0,6.5,6.5,0,3.0,-8],[0,1.9,2.2,0,2.6,-8],x2,t,.02);A(cash,-1.2,-5.8,.2,'happy','walk',u,{dist:u*.4});cash.g.position.x=-1.6+u*.35;FV=50;CAPY=70;break;}
  case 'bank vaults had':{vault({dial:-t*2.2});const dl=WP(VLT.dial);cam([dl.x+.25,dl.y+.15,dl.z+1.3,dl.x,dl.y,dl.z],[dl.x+.08,dl.y+.05,dl.z+.85,dl.x,dl.y,dl.z],x,t,0);FV=42;BLUR=1.4;CAPY=80;break;}
  case 'almost impossible':{night(.15);vault({dial:-.6*Math.sin(u*2.6)});const dl=WP(VLT.dial);const r=robs[0];const q=A(r,-.5,-3.0,.15,'focus','idle',u);reachTo(r,'R',dl.clone().add(_w.set(-.05,-.02,.14)),1,q);pose(r,{...q,hz:-.2});if(u>1.0)sweat(r,t);
    cam([-.4,2.0,.2,-.4,1.95,-3.1],[-.4,2.0,-.3,-.4,1.95,-3.1],x,t,.01);CAPY=82;break;}
  case 'so robbers stopped':{night(.15);vault();const r=robs[0];const q=A(r,-1.0,-2.3,.3,'sad',u<.9?'cross':'shrug',u<.9?u:u-.9);cam([-.2,1.6,2.6,-.4,1.45,-2.6],[-.3,1.6,2.2,-.4,1.45,-2.6],x,t,.02,hit(t,a+.9)*.4);CAPY=78;break;}
  // ---- they went after the cashier
  case 'they went after':{env('day');night(.12);BANKB.door.rotation.y=-1.2*(1-EZ(u/1.2));A(cash,-.9,-6.5,-.5,'happy','idle',u);const r1=robs[1],r2=robs[2];A(r1,-2.1,-5.2,.5,'focus','idle',u);A(r2,-2.7,-4.9,.35,'focus','idle',u);look(r1,-.9,-6.5,.35);look(r2,-.9,-6.5,.35);
    r1.g.position.x+=.25*Math.sin(u*1.5);cam([-1.3,2.05,-.2,-1.6,1.25,-6.0],[-1.3,2.0,-.7,-1.6,1.25,-6.0],x,t,.02);CAPY=78;break;}
  case 'at night':{night(.55);const cx=lerp(.5,3.0,x);A(cash,cx,-5.2,.6,'focus','walk',u,{dist:cx});LANT.visible=true;handAt(cash,'R',_v);LANT.position.copy(_v).add(_w.set(0,-.1,0));
    A(robs[1],cx-1.3,-4.8,.6,'focus','walk',u,{dist:cx});A(robs[2],cx-1.9,-5.5,.6,'focus','walk',u+.4,{dist:cx});cam([cx-.2,1.6,-.6,cx-.45,1.3,-5.2],undefined,0,t,.02);BLUR=1.2;CAPY=78;break;}
  case 'at home':{night(.55);BANKB.visible=false;const hp=[6.4,-8.8];A(robs[1],5.8,-6.0,.35,'focus','idle',u);A(robs[2],7.0,-6.2,-.35,'focus','idle',u);
    cam([6.4,1.8,-1.4,6.4,1.6,-8.0],[6.4,1.75,-2.0,6.4,1.6,-8.0],pop(t,T.home,.3),t,.01,hit(t,T.home));CAPY=74;break;}
  // ---- 1873: James Sargent's strange fix
  case 'in 1873':{const q=A(sarg,.2,-1.6,0,'focus','idle',u);pose(sarg,{...q,lean:.15,hx:.25,aR:[.25,1.0+.3*Math.sin(u*9),1.2,-.1],aL:[.3,.8,.9,-.3]});cam([0,2.3,4.2,0,2.2,-3.4],[0,1.75,2.6,0,1.6,-2],ez(x),t,.02);FV=lerp(50,44,ez(x));CAPY=76;break;}
  case 'tried a strange':{const q=A(sarg,.0,-1.3,0,'joy','idle',u);PWATCH.visible=true;const up=EZ(u/.4);reachTo(sarg,'R',_w.set(.25,1.5+.35*up,-.85),1,q);handAt(sarg,'R',_v);PWATCH.position.copy(_v).add(_w.set(0,.12,.05));PWATCH.rotation.set(0,0,.1*Math.sin(t*3));
    if(u>.5)sparkle(t,.25,1.95,-.85,.4);cam([.15,1.75,1.4,.1,1.65,-1.3],[.15,1.75,1.0,.1,1.65,-1.3],x,t,.01);CAPY=84;break;}
  case 'he put a clock':{vault({open:1,bolt:0});const tl=WP(VLT.tl);const land=ph('inside')+.1,q=A(sarg,tl.x+1.2,tl.z+.5,1.6,'joy','idle',u);VLT.tl.visible=t>=land;
    if(t<land){TLBOX.visible=true;holdProp(sarg,TLBOX,{q:{...q,...AX.hold(0)},y:1.0,z:.45});const fl=EZ(cl((t-(land-.5))/.5));if(fl>0){const fr=TLBOX.position.clone(),tq=new THREE.Quaternion();VLT.tl.getWorldQuaternion(tq);TLBOX.position.lerpVectors(fr,tl,fl);TLBOX.position.y+=.25*Math.sin(fl*PI);TLBOX.quaternion.slerp(tq,fl);}}
    else sparkle(t,tl.x,tl.y,tl.z+.2,.6);
    cam([tl.x+4.0,1.75,tl.z+.35,tl.x+.75,1.55,tl.z+.15],[tl.x+3.6,1.75,tl.z+.3,tl.x+.75,1.55,tl.z+.15],x,t,.01);CAPY=84;break;}
  // ---- bankers laugh
  case "bankers didn't":{const q=A(boss,-.75,-1.3,.35,'focus','cross',u);boss.B.head.rotation.y=.35*Math.sin(u*7);const q2=A(sarg,.85,-1.0,-.6,'happy','give',u);TLBOX.visible=true;holdProp(sarg,TLBOX,{q:q2,y:.95,z:.5});
    cam([.05,1.75,4.2,.05,1.55,-1.2],[.05,1.75,3.7,.05,1.55,-1.2],x,t,.02);CAPY=80;break;}
  case 'who wants a':{A(boss,-.55,-1.4,.35,'laugh','point',u,{spread:1.15});boss.g.position.y=.04*Math.abs(Math.sin(u*10));A(boss2,-1.55,-2.2,.5,'laugh','laugh',u);const q2=A(sarg,.75,-1.0,-.6,'sad','idle',u);TLBOX.visible=true;holdProp(sarg,TLBOX,{q:{...q2,...AX.hold(0)},y:.8,z:.45});
    cam([-.35,1.75,5.0,-.35,1.55,-1.3],[-.35,1.75,4.5,-.35,1.55,-1.3],x,t,.02);CAPY=82;break;}
  // ---- 1876: Northampton
  case 'then in 1876':{night(.55);BANKB.visible=false;for(let j=0;j<5;j++){const r=robs[j],f=x*1.2,px=6.4+j*.6-1.4*f,pz=-6.6-(j%2)*.6+1.1*f;A(r,px,pz,-.9,'focus','walk',u+j*.3,{dist:f*1.8});}
    cam([7.3,1.9,1.4,7.3,1.4,-6.6],[6.8,1.9,1.0,6.8,1.4,-6.2],x,t,.02);FV=50;BLUR=1.1;CAPY=78;break;}
  case 'five masked':{night(.22);const d=t-T.burst;PL.home.door.rotation.y=d<0?0:-1.6*EZ(d/.25);A(cash,-.55,-2.6,-.4,d>0?'wow':'happy','idle',u);if(d>0){const q=act(cash,'shock',d);pose(cash,q);expr(cash,'wow');}
    for(let j=0;j<5;j++){const r=robs[j],en=cl((d-j*.12)/.5);A(r,lerp(-4.4,[-3.2,-2.4,-1.6,-2.8,-2.0][j],EZ(en)),lerp(-3.3,[-1.3,-1.4,-1.3,-2.3,-2.4][j],EZ(en)),.45,'focus',en<1&&d>0?'run':'idle',u);r.g.visible=d>j*.12;}
    cam([-2.1,1.9,5.2,-2.1,1.35,-2.2],[-2.1,1.9,4.7,-2.1,1.35,-2.2],x,t,.03,hit(t,T.burst)*1.6);FV=54;CAPY=82;break;}
  case 'in northampton':{BLUR=0;PL.map.children.forEach(o=>{if(o.isLine&&o.material.opacity<.2)o.visible=false;});mapShot(t,a,b,{hi:'ma',h0:16,c0:[-80,39]});CAPY=78;break;}
  case 'they tied up':{night(.22);sitP(wife,-.45,.45,-2.55,0,'wow',{aL:[.15,.2,.3,0],aR:[.15,.2,.3,0]});put(kid,.4,0,-2.4,0);pose(kid,{...REST,...AX.sit(0),aL:[.15,.2,.3,0],aR:[.15,.2,.3,0]});kid.g.position.y=.33;expr(kid,'wow');
    ROPE.visible=true;ROPE.position.set(0,.95,-2.35);ROPE.scale.setScalar(Math.max(.001,EZ((u-.1)/.4)));A(robs[3],-1.9,-1.6,.6,'focus','cross',u);A(robs[4],1.95,-1.6,-.6,'focus','idle',u);
    cam([0,1.5,2.0,0,1.05,-2.5],[0,1.45,1.6,0,1.05,-2.5],x,t,.01);CAPY=82;break;}
  case 'and forced out':{night(.22);put(cash,0,0,-2.0,0);pose(cash,{...REST,...AX.sit(0),aL:[.2,.3,.4,0],aR:[.2,.3,.4,0]});cash.g.position.y=.05;expr(cash,'wow');sweat(cash,t);
    const r=robs[0];A(r,1.0,-1.6,-.9,'focus','point',u,{left:1,spread:1.05});pose(r,{...act(r,'point',u,{left:1,spread:1.05}),lean:.2});cam([.45,1.55,1.4,.4,1.35,-1.9],[.45,1.5,1.0,.4,1.35,-1.9],x,t,.01,hit(t,ph('combination',1))*.4);CAPY=84;break;}
  // ---- by morning: gone
  case 'by morning':{BANKB.door.rotation.y=-1.3;cam([0,1.2,1.0,0,3.2,-8],[0,1.4,.2,0,3.0,-8],x,t,.02);CAPY=74;break;}
  case 'one point six':{CASH.visible=false;EMPTY.visible=true;vault({open:1});VLT.tl.visible=false;VLT.dog.visible=false;A(boss,.2,-1.4,0,'wow','shock',u);if(t>T.gone)sweat(boss,t);
    BILLS.visible=true;BILLS.children.forEach((bl,j)=>{const q=bl.u,f=((u*.45+q[0])%1);bl.position.set((q[1]-.5)*4,4.2-f*4.2,-2.4+(q[2]-.5)*2.5);bl.rotation.set(t*2+j,t*1.3+q[3]*6,t);});
    const x2=ez(cl(u/1.6));cam([.2,1.7,2.4,.2,1.5,-1.4],[.2,2.6,4.8,.2,1.6,-2.5],x2,t,.02,hit(t,T.gone));FV=lerp(44,54,x2);CAPY=82;break;}
  // ---- after robberies like that
  case 'after robberies':{const q=A(boss,0,-1.2,0,'wow','hold',u);NEWS.visible=true;holdProp(boss,NEWS,{q,y:1.15,z:.55});cam([0,1.65,1.9,0,1.85,-.6],[0,1.65,1.55,0,1.85,-.6],x,t,.01);CAPY=27;break;}
  case "sargent's clock":{const d=t-T.crazy;A(boss,-.65,-1.4,.5,d>0?'happy':'wow','idle',u);if(d>0)boss.B.head.rotation.x=.18*Math.sin(d*9);NEWS.visible=false;const wx=lerp(2.4,.7,EZ(u/1.0));const q2=A(sarg,wx,-1.0,-.7,'joy',u<1?'walk':'give',u<1?u:u-1,{dist:wx});
    TLBOX.visible=true;holdProp(sarg,TLBOX,{q:u<1?{...q2,...AX.hold(0)}:q2,y:.95,z:.5});if(d>0)sparkle(t,.2,1.6,-.8,.6);cam([.1,1.75,3.6,.1,1.5,-1.2],[.1,1.75,3.1,.1,1.5,-1.2],x,t,.02,hit(t,T.crazy)*.3);CAPY=82;break;}
  // ---- here's the trick: the back of the door
  case "here's the trick":case 'the clock is set':case 'until then the':{vault({open:0,bolt:1,dog:0,hr:key==="here's the trick"?17.5:key==='the clock is set'?lerp(17.5,33,EZ(cl((u-.3)/1.4))):33});VLT.position.set(0,0,-1);VLT.rotation.y=PI;VLT.slab.visible=false;VLT.hole.visible=false;VLT.fr.visible=false;
    const tl=WP(VLT.tl);
    if(key==="here's the trick"){const z=pop(t,T.trick,.35);cam([0,1.6,4.5,0,1.6,-1],[0,1.9,2.2,0,1.85,-1],z,t,.01);FV=48;sparkle(t,tl.x,tl.y,tl.z,.7);}
    else if(key==='the clock is set'){const c1=WP(VLT.c1);cam([c1.x+.15,c1.y+.05,c1.z+1.25,c1.x,c1.y,c1.z],[c1.x+.1,c1.y+.04,c1.z+.95,c1.x,c1.y,c1.z],x,t,0);FV=44;BLUR=1.2;}
    else{const ar=bump(t,ph('locked')-.2,b);VLT.dog.children[0].material.color.setHex(Math.sin(t*10)>0||ar<.5?0xd62828:0xff6a5a);cam([.0,1.55,3.6,0,1.45,-1],[0,1.55,3.1,0,1.45,-1],x,t,.01);FV=46;
      VLT.bolts.forEach((bo,j)=>{bo.rod.scale.setScalar(1+.12*bump(t,ph('bolts')-.1,ph('bolts')+.6));});}
    CAPY=key==='the clock is set'?84:86;VLT.updateMatrixWorld(true);break;}
  case 'at closing time':{env('day');night(.1);const f=.55*(1-EZ(cl(u/.9)));vault({open:f,wheel:u>.9?-(u-.9)*4:0});const q=A(cash,.85,-3.0,-.2,'focus','idle',u);const wh=WP(VLT.wh);if(u>.9)reachTo(cash,'L',wh.clone().add(_w.set(.3,.05,.12)),EZ((u-.9)/.3),q);
    cam([.3,1.7,2.0,.3,1.4,-3.0],[.3,1.7,1.4,.3,1.4,-3.0],x,t,.02);CAPY=80;break;}
  case 'and even the':{night(.1);const sp=cl((t-ph('right'))/1.2);vault({dial:-sp*9,bolt:1+.03*Math.sin(t*40)*bump(t,T.nothing-.2,T.nothing+.4)});const dl=WP(VLT.dial);const q=A(cash,-.5,-3.0,.15,t>T.nothing?'wow':'focus','idle',u);reachTo(cash,'R',dl.clone().add(_w.set(-.05,0,.15)),EZ(u/.3),q);
    cam([-.4,2.0,.4,-.4,1.9,-3.1],[-.4,2.0,0,-.4,1.9,-3.1],x,t,.01,hit(t,T.nothing));CAPY=84;break;}
  // ---- grabbing the cashier was pointless
  case 'so grabbing the':{night(.15);vault();const px=lerp(2.0,.5,EZ(x));const pz=lerp(-2.5,-1.9,EZ(x));A(cash,px,pz,-1.0,'wow','walk',u,{dist:px});sweat(cash,t);A(robs[0],px+.8,pz-.35,-1.0,'focus','walk',u+.3,{dist:px});A(robs[1],px+.45,pz-.85,-1.0,'focus','walk',u+.1,{dist:px});
    cam([px-1.2,1.75,2.9,px+.2,1.4,-2.0],undefined,0,t,.02);CAPY=80;break;}
  case "he really couldn't":{night(.15);vault({dial:-u*3});const q=A(cash,-.3,-2.4,.15,'happy','shrug',u);A(robs[0],.6,-1.9,-.6,'sad','facepalm',u-.2);A(robs[1],-1.15,-1.8,.6,'wow','shock',u-.1);
    cam([-.2,1.7,3.0,-.2,1.6,-2.6],[-.2,1.7,2.6,-.2,1.6,-2.6],x,t,.02);CAPY=82;break;}
  // ---- sold by the thousands
  case 'his lock sold':{BANKB.visible=false;const f=EZ(cl(u/1.6));tlPile(f,0,-3.6);A(sarg,1.9,-1.3,-.4,'joy','cheer',u);sparkle(t,0,2.2,-3,2);const x2=ez(x);cam([2.4,1.6,1.8,1.4,1.4,-2.5],[2.0,3.2,6.8,.4,1.6,-3.4],x2,t,.02);FV=lerp(46,52,x2);CAPY=80;break;}
  case 'robbers had to':{night(.15);vault();const r=robs[2];const q=A(r,-.9,-2.5,.7,'wow','idle',u);DYN.visible=true;holdProp(r,DYN,{q:{...q,...AX.hold(0)},y:1.05,z:.5});DYN.sp.scale.setScalar(.3+.25*Math.abs(Math.sin(t*25)));sweat(r,t);
    cam([-.3,1.6,.6,-.7,1.6,-2.6],[-.35,1.6,.2,-.7,1.6,-2.6],x,t,.01,.004);CAPY=84;break;}
  case 'banks still use':{vault({hr:33});A(boss,-1.1,-2.2,.3,'happy','idle',u);A(sarg,1.1,-2.0,-.3,'joy','cheer',u);A(cash,1.55,-2.6,-.4,'happy','clap',u);sparkle(t,0,2.6,-3.2,1.4);
    const x2=ez(x);cam([0,1.8,2.6,0,1.7,-3.3],[0,2.4,5.0,0,1.7,-3.3],x2,t,.02,hit(t,ph('today'))*.4);FV=lerp(46,52,x2);CAPY=84;break;}
  }
  
  camera.fov=FV;camera.updateProjectionMatrix();if(SETS[PLACE])SET.update(t);if(PLACE==='map'||!SETS[PLACE])scene.fog=null;
  const fr=x2=>x2-Math.floor(x2);dust.visible=PLACE!=='map';dust.children.forEach((d,j)=>{d.position.set(camera.position.x-2.6+5.2*fr(d.u[0]+t*.012*(j%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),camera.position.z-6+4*d.u[2]);});
  fx(t,a,i);caption(t);labels(t);
}
