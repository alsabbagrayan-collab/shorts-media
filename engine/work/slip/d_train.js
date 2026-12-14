// ===== trains. Local +z is forward.
const C={green:GL(0x1f7a3e),blue:GL(0x1f4fa8),black:GL(0x1b1d22,.32,.3),iron:GL(0x3a3d44,.45,.5),brass:GL(0xf0b429,.18,.85),copper:GL(0xd8743a,.2,.8),red:GL(0xb8201a,.3),steel:GL(0xc8ced6,.25,.8),gold:LM(0xf2c84b),cream:GL(0xfff0cf,.4),lamp:new THREE.MeshBasicMaterial({color:0xfff6d0}),coal:LM(0x17171a),roof:LM(0xcfd2d4),dark:LM(0x2b2724),wood:LM(0xffffff,{map:TX.wood})};
function wheelG(r,col,sp=12,w=.13){const b=new Bld();b.cyl(r,r,w,C.iron,[0,0,0],[0,0,PI/2],36,true);b.tor(r-.03,.055,C.steel,[w/2,0,0],[0,PI/2,0]);b.tor(r-.12,.05,col,[w/2-.02,0,0],[0,PI/2,0]);b.cyl(.15,.15,w+.1,col,[0,0,0],[0,0,PI/2]);b.cyl(.06,.06,w+.2,C.brass,[0,0,0],[0,0,PI/2]);
  for(let i=0;i<sp;i++){const a=i/sp*2*PI;b.box(.06,r-.15,.06,col,[w/2-.04,Math.cos(a)*r/2,Math.sin(a)*r/2],[a,0,0]);}b.box(.08,.34,.26,col,[w/2,-r*.62,0]);return b.geos();}
const mk=(P,geos,ink=INK1)=>{const g=G(P);for(const[ge,m]of geos){add(g,ge,m);if(ink)g.add(new THREE.Mesh(ge,ink));}return g;};
const WBig=wheelG(.86,C.red,14),WSm=wheelG(.46,C.red,9),WC=wheelG(.43,C.dark,8);
function setWheels(g,list,geos,y){for(const[x,z,r]of list){const w=mk(g,geos);w.position.set(x,y??r+.46,z);if(x<0)w.rotation.y=PI;const h=G(g);w.r=r;w.s=x<0?-1:1;g.W=g.W||[];g.W.push(w);}}
function loco(main){const g=G(scene);const b=new Bld(),A='x';
  b.box(1.5,.4,7.2,C.black,[0,1.15,0]);b.box(2.5,.1,7.3,C.black,[0,1.5,0]);for(const s of[-1,1])b.box(.04,.1,7.3,C.gold,[s*1.26,1.5,0]);
  const bx=(rt,rb,h,m,y,z,seg=32)=>b.cyl(rt,rb,h,m,[0,y,z],[PI/2,0,0],seg);
  bx(.78,.78,4.4,main,2.4,.6);for(const z of[-1.2,-.2,.9,1.9]){bx(.8,.8,.1,C.brass,2.4,z);}bx(.83,.83,1.0,C.black,2.4,3.2);bx(.86,.86,.08,C.brass,2.4,2.7);
  bx(.68,.74,.14,C.iron,2.4,3.75);bx(.1,.1,.14,C.steel,2.4,3.86);b.box(.62,.05,.05,C.steel,[0,2.4,3.92],[0,0,.6]);b.box(.4,.06,.08,C.steel,[-.45,2.65,3.8]);b.box(.4,.06,.08,C.steel,[-.45,2.15,3.8]);
  for(let i=0;i<14;i++){const a=i/14*2*PI;b.sph(.03,C.steel,[Math.cos(a)*.76,2.4+Math.sin(a)*.76,3.71]);}
  b.lat([[.34,0],[.26,.12],[.23,.75],[.3,.8],[.36,.86],[.36,.98],[.28,1.02]],C.black,[0,3.15,3.2]);b.lat([[.24,.72],[.31,.78],[.38,.86],[.38,1.0],[.29,1.05]],C.copper,[0,3.16,3.2]);
  b.lat([[.42,0],[.36,.1],[.34,.4],[.3,.58],[.18,.72],[0,.76]],C.brass,[0,3.1,1.1]);b.lat([[.3,0],[.22,.12],[.16,.5],[.2,.62],[.12,.66]],C.brass,[0,3.12,-.7]);b.cyl(.03,.03,.5,C.brass,[.3,3.4,-1.5]);b.sph(.06,C.brass,[.3,3.68,-1.5]);
  b.box(1.75,1.6,1.0,main,[0,2.35,-1.75]);b.cyl(.88,.88,1.0,main,[0,2.75,-1.75],[PI/2,0,0]);
  // cab
  for(const s of[-1,1]){b.box(.08,1.05,1.7,main,[s*1.2,2.07,-2.95]);b.box(.1,.06,1.7,C.brass,[s*1.2,2.62,-2.95]);b.box(.1,1.2,.12,main,[s*1.2,3.1,-2.15]);b.box(.1,1.2,.1,main,[s*1.2,3.1,-3.75]);b.box(.02,.7,1.2,C.gold,[s*1.25,2.05,-2.95]);b.box(.02,.6,1.1,main,[s*1.262,2.05,-2.95]);}
  b.box(2.4,1.2,.08,main,[0,3.1,-2.15]);for(const s of[-.7,.7]){b.cyl(.28,.28,.1,C.brass,[s,3.15,-2.1],[PI/2,0,0]);b.cyl(.22,.22,.12,C.lamp,[s,3.15,-2.1],[PI/2,0,0]);}
  b.a(new THREE.CylinderGeometry(2.6,2.6,1.95,24,1,false,-.5,1.0),C.black,[0,1.35,-2.95],[PI/2,PI,0]);b.a(new THREE.BoxGeometry(2.6,.1,1.95),C.black,[0,3.72,-2.95]);b.box(2.3,.1,1.8,C.wood,[0,1.55,-2.95]);b.box(1.5,1.5,.1,C.copper,[0,2.4,-2.3]);
  // splashers
  for(const s of[-1,1])for(const z of[-1.0,1.1]){b.a(new THREE.CylinderGeometry(.96,.96,.3,24,1,false,0,PI),main,[s*.98,1.45,z],[0,0,PI/2]);b.a(new THREE.TorusGeometry(.93,.045,6,24,PI),C.brass,[s*1.14,1.45,z],[0,PI/2,0]);}
  // front
  b.box(2.6,.5,.16,C.red,[0,1.2,3.7]);for(const s of[-1,1]){b.cyl(.1,.14,.4,C.black,[s*.85,1.2,3.95],[PI/2,0,0]);b.cyl(.27,.27,.08,C.steel,[s*.85,1.2,4.18],[PI/2,0,0],26);b.box(.28,.36,.26,C.brass,[s*.95,1.75,3.6]);b.cyl(.13,.13,.06,C.lamp,[s*.95,1.75,3.75],[PI/2,0,0]);b.box(.1,.5,.1,C.iron,[s*.72,.75,3.75]);
    b.cyl(.34,.34,1.1,main,[s*1.1,1.0,2.6],[PI/2,0,0]);b.cyl(.36,.36,.1,C.brass,[s*1.1,1.0,3.16],[PI/2,0,0]);}
  b.box(.14,.2,.3,C.steel,[0,1.15,3.9]);
  const body=b.done(g,INK1,[C.lamp]);
  setWheels(g,[[-.82,-1.0,.86],[.82,-1.0,.86],[-.82,1.1,.86],[.82,1.1,.86]],WBig);setWheels(g,[[-.8,2.6,.46],[.8,2.6,.46],[-.8,-2.7,.46],[.8,-2.7,.46]],WSm);
  g.rods=[-1,1].map(s=>{const q=new Bld();q.box(.08,.14,2.4,C.steel,[0,0,0]);for(const z of[-1.05,1.05])q.cyl(.13,.13,.12,C.steel,[0,0,z],[0,0,PI/2]);const m=q.done(g);m.s=s;return m;});
  g.pist=[-1,1].map(s=>{const q=new Bld();q.box(.07,.1,1.9,C.steel,[0,0,-.95]);const m=q.done(g);m.s=s;return m;});
  // tender
  const tb=new Bld();tb.box(2.4,1.25,3.4,main,[0,2.1,-6]);tb.box(2.5,.1,3.5,C.gold,[0,2.75,-6]);tb.box(2.2,.3,3.6,C.black,[0,1.3,-6]);for(const s of[-1,1]){tb.box(.02,.85,2.8,C.gold,[s*1.21,2.1,-6]);tb.box(.02,.75,2.7,main,[s*1.222,2.1,-6]);}for(let i=0;i<70;i++)tb.a(new THREE.IcosahedronGeometry(R(.12,.26),0),C.coal,[R(-.95,.95),2.8+R(0,.28),-6+R(-1.4,1.4)],[R(0,6),R(0,6),0]);
  tb.done(g,INK1,[C.coal]);setWheels(g,[[-.8,-4.9,.46],[.8,-4.9,.46],[-.8,-7.1,.46],[.8,-7.1,.46]],WSm);
  return g;}
function roll(g,z,x=0){g.position.set(x,0,z);for(const w of g.W)w.rotation.x=w.s*z/w.r;if(g.rods){const a=z/.86,y=Math.cos(a)*-.4,dz=Math.sin(a)*-.4;for(const r of g.rods){const q=r.s>0?[y,dz]:[-y,-dz];r.position.set(r.s*1.02,1.32+q[0],.05+q[1]);}for(const p of g.pist){const q=p.s>0?[y,dz]:[-y,-dz];p.position.set(p.s*1.1,1.05,2.2+q[1]);const l=1;}}}
// --- coach sides painted on a canvas, with real puppet passengers in the windows
function bust(of,beat,ph){const P=pup(of);P.lwFix=1.6;P.g.visible=false;prun(P,ph,[[-9,beat[0],beat[1]]],{});const c=P.c;scene.remove(P.g);return c;}
const PASS=['woman','oldwoman','gent','kid2','farmer','baker2','lady2','old2'];
const OF={gent:{coat:'#6a4a8a',shirt:'#f4efe4',tie:'#c62828',lapel:1,buttons:'#e8c14a',hairS:'side',hair:'#5a3a22',must:'#5a3a22',glove:'#fff',boot:'#2a1a10',stitch:1,cap:'straw'},kid2:{...OUTFIT.kid,cap:'beret',capC:'#7a4a24'},
  lady2:{...OUTFIT.woman,coat:'#d8487a',hair:'#e8b64a',skirtC:'#a83260'},old2:{...OUTFIT.forger,coat:'#8a5a2e',beard:'#e9e5dc',must:'#e9e5dc',hair:'#e9e5dc'},baker2:{...OUTFIT.woman,coat:'#e08a2a',hair:'#2a1a12',skirtC:'#a8601a'},
  guard:{coat:'#1c2f66',shirt:'#fff',tie:'#b3262e',lapel:1,dbl:'#f2c230',rings:'#f2c230',belt:'#2a1a10',cap:'police',capC:'#1c2f66',hairS:'short',hair:'#8a4a22',must:'#8a4a22',glove:'#ffffff',boot:'#1a1210',stitch:1},
  driver:{coat:'#3d6fa8',overalls:'#27466e',collar:'point',collarC:'#3d6fa8',kerchief:'#e5392d',cap:'beret',capC:'#26303f',hairS:'short',hair:'#3a2a20',stubble:1,glove:'#c99a4a',boot:'#2a1a10',stitch:1},
  rival:{coat:'#8a3a2e',overalls:'#4a2a22',collar:'point',collarC:'#8a3a2e',kerchief:'#f2c230',cap:'beret',capC:'#3a2018',hairS:'short',hair:'#1a1210',must:'#1a1210',glove:'#c99a4a',boot:'#2a1a10',stitch:1},
  master:{coat:'#7a1f2b',shirt:'#fff',tie:'#1a1a1a',lapel:1,dbl:'#f2c230',rings:'#f2c230',cap:'police',capC:'#7a1f2b',beard:'#e9e5dc',must:'#e9e5dc',hairS:'short',hair:'#e9e5dc',glove:'#ffffff',boot:'#1a1210',stitch:1}};
for(const n in OF)OUTFIT[n]=OF[n];
const BUST={};for(const[m,bt]of[['calm',['down',{eyes:'happy',smile:.8}]],['scared',['scared',{}]],['happy',['cheer',{eyes:'happy',mouth:1,smile:1}]],['none',null]])BUST[m]=bt&&PASS.map((n,i)=>bust(OUTFIT[n],bt,i*.7+1));
const sideTex=(base,mood)=>ctex(2048,512,(x,w,h)=>{x.fillStyle='#fff0cf';x.fillRect(0,0,w,h*.6);x.fillStyle=base;x.fillRect(0,h*.6,w,h*.4);if(base!=='#6b3a22'){x.fillStyle=base;x.fillRect(0,0,w,h);}
  x.fillStyle='rgba(0,0,0,.13)';x.fillRect(0,h*.92,w,h*.08);x.strokeStyle='#f2c230';x.lineWidth=6;x.strokeRect(10,10,w-20,h-20);x.beginPath();x.moveTo(10,h*.6);x.lineTo(w-10,h*.6);x.stroke();
  const n=6,ww=w/n;for(let i=0;i<n;i++){const X=i*ww+ww*.14,Yw=52,WW=ww*.72,HH=h*.47;x.fillStyle='#5a3418';x.beginPath();x.roundRect(X-12,Yw-12,WW+24,HH+24,20);x.fill();x.strokeStyle='#f2c230';x.lineWidth=5;x.stroke();
   x.save();x.beginPath();x.roundRect(X,Yw,WW,HH,12);x.clip();const g=x.createLinearGradient(0,Yw,0,Yw+HH);g.addColorStop(0,'#ffe2a0');g.addColorStop(1,'#b9763a');x.fillStyle=g;x.fillRect(X,Yw,WW,HH);x.fillStyle='#8a2f2a';x.beginPath();x.roundRect(X+14,Yw+HH*.55,WW-28,HH,16);x.fill();
   if(mood){const c=BUST[mood][(i*3+(base.charCodeAt(2)%3))%8];x.drawImage(c,60,mood==='happy'?250:270,600,600,X+WW/2-190,Yw-6,380,330);}
   x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.moveTo(X+WW*.1,Yw+HH);x.lineTo(X+WW*.45,Yw);x.lineTo(X+WW*.6,Yw);x.lineTo(X+WW*.25,Yw+HH);x.fill();x.restore();
   x.strokeStyle='rgba(242,194,48,.85)';x.lineWidth=4;x.strokeRect(i*ww+14,h*.66,ww-28,h*.26);x.fillStyle='#f2c230';x.beginPath();x.arc(i*ww+ww-34,h*.63+22,9,0,7);x.fill();x.strokeStyle='rgba(60,25,10,.5)';x.lineWidth=3;x.beginPath();x.moveTo(i*ww,16);x.lineTo(i*ww,h-16);x.stroke();}});
const SIDE={};const sideM=(base,mood)=>SIDE[base+mood]||(SIDE[base+mood]=GL(0xffffff,.35,0,{map:sideTex(base,mood),envMapIntensity:.35}));
const endB=c=>GL(c,.35);
function coach(base,hex,o={}){const g=G(scene),b=new Bld(),body=endB(hex),z0=-4.65,z1=o.slip?3.0:4.65,L=z1-z0,zc=(z0+z1)/2;
  b.box(2.5,2.35,L,body,[0,2.4,zc]);b.box(2.3,.28,9.4,C.dark,[0,1.12,0]);
  {const rs=new THREE.Shape();rs.moveTo(-1.33,0);for(let i=0;i<=14;i++){const a=-1+i/7;rs.lineTo(a*1.33,.5*Math.sqrt(Math.max(0,1-a*a*.96)));}rs.lineTo(1.33,0);b.a(new THREE.ExtrudeGeometry(rs,{depth:9.5,bevelEnabled:false}).translate(0,0,-4.75),C.roof,[0,3.62,0]);}b.box(2.66,.1,9.5,C.roof,[0,3.62,0]);for(let i=0;i<5;i++)b.cyl(.14,.16,.28,C.roof,[0,4.2,-3.8+i*1.9]);
  for(const s of[-1,1]){b.box(.16,.1,9.2,C.wood,[s*1.3,.98,0]);for(const z of[-3.2,3.2]){b.box(.1,.14,2.3,C.black,[s*.98,.98,z]);for(const q of[-.6,.6])b.box(.14,.24,.2,C.iron,[s*.98,.86,z+q]);}}
  for(const z of[-4.7,4.7]){b.box(2.4,.3,.12,C.black,[0,1.1,z]);const q=Math.sign(z);for(const s of[-1,1]){b.cyl(.09,.12,.32,C.black,[s*.8,1.1,z+q*.18],[PI/2,0,0]);b.cyl(.23,.23,.07,C.steel,[s*.8,1.1,z+q*.36],[PI/2,0,0],22);}
    b.tor(.11,.035,C.steel,[0,1.05,z+q*.16],[0,PI/2,0]);}
  b.box(.28,.36,.2,C.red,[.8,1.7,-4.8]);b.cyl(.1,.1,.06,new THREE.MeshBasicMaterial({color:0xff5a3a}),[.8,1.7,-4.92],[PI/2,0,0]);
  // rear windows
  for(const s of[-.62,.62]){b.box(.72,.95,.04,C.gold,[s,2.75,z0-.02]);b.box(.62,.85,.06,C.lamp2,[s,2.75,z0-.025]);}
  if(!o.slip)for(const s of[-.62,.62]){b.box(.72,.95,.04,C.gold,[s,2.75,z1+.02]);b.box(.62,.85,.06,C.lamp2,[s,2.75,z1+.025]);}
  else{// open guard's veranda at the front
    b.box(2.5,.12,1.75,C.wood,[0,1.28,3.8]);b.box(.95,2.0,.06,C.wood,[0,2.3,3.03]);b.box(.5,.6,.08,C.lamp2,[0,2.75,3.04]);b.sph(.06,C.brass,[.36,2.25,3.1]);
    for(const s of[-1,1]){b.cyl(.045,.045,2.3,C.brass,[s*1.18,2.4,4.6]);b.box(.06,.06,1.6,C.brass,[s*1.18,1.88,3.8]);for(let i=0;i<5;i++)b.box(.03,.55,.03,C.black,[s*1.18,1.6,3.2+i*.33]);b.box(.5,.06,.06,C.brass,[s*.95,1.88,4.6]);for(let i=0;i<3;i++)b.box(.03,.55,.03,C.black,[s*(.75+i*.17),1.6,4.6]);b.a(new THREE.BoxGeometry(.5,.08,.08),C.gold,[s*1.0,3.4,4.6],[0,0,s*.7]);}
    b.cyl(.1,.14,.2,C.brass,[-.9,3.3,4.4]);b.sph(.13,C.lamp,[-.9,3.12,4.4]);}
  b.done(g,INK1,[C.lamp,C.lamp2]);
  g.sides=[-1,1].map(s=>{const m=add(g,new THREE.PlaneGeometry(L-.06,2.25),sideM(base,o.mood||'calm'),[s*1.262,2.42,zc]);m.rotation.y=s*PI/2;m.castShadow=false;return m;});
  g.mood=m=>g.sides.forEach(q=>q.material=sideM(base,m));
  setWheels(g,[-1,1].flatMap(s=>[-3.8,-2.6,2.6,3.8].map(z=>[s*.8,z,.43])),WC);
  if(o.slip){const lv=new Bld();lv.cyl(.035,.045,1,C.steel,[0,.5,0]);lv.sph(.1,C.red,[0,1,0]);g.lever=lv.done(g,INK1);g.lever.position.set(.55,1.34,4.1);const bb=new Bld();bb.box(.3,.1,.4,C.iron,[.55,1.38,4.1]);bb.done(g);
    const cb=new Bld();cb.cyl(.04,.07,.75,C.iron,[0,.38,0]);g.col=cb.done(g);g.col.position.set(0,1.34,4.4);const wb=new Bld();wb.tor(.21,.032,C.red,[0,0,0],[PI/2,0,0]);wb.sph(.045,C.brass,[0,0,0]);for(let i=0;i<5;i++){const a=i/5*2*PI;wb.cyl(.016,.016,.2,C.red,[Math.cos(a)*.1,0,-Math.sin(a)*.1],[0,a,PI/2]);}wb.cyl(.025,.025,.1,C.brass,[.21,.06,0]);g.bw=wb.done(g);g.bw.position.set(0,2.12,4.4);
    const hk=new Bld();for(let i=0;i<6;i++)hk.tor(.15,.045,C.brass,[0,0,.2+i*.22],i%2?[PI/2,0,0]:[0,PI/2,0]);hk.box(.16,.24,.3,C.red,[0,0,0]);g.hook=hk.done(g);g.hook.position.set(0,1.08,4.85);}
  return g;}
C.lamp2=new THREE.MeshBasicMaterial({color:0xffd98a});
const A={l:loco(C.green),c:[coach('#6b3a22',0x6b3a22,{mood:'calm'}),coach('#6b3a22',0x6b3a22,{mood:'calm'})]},B={l:loco(C.blue),c:[coach('#274b8f',0x274b8f),coach('#274b8f',0x274b8f)]};
const SC=coach('#a3201b',0x8c1a17,{slip:1}),SY=coach('#e0a11c',0xe0a11c,{slip:1}),SB=coach('#2b7fc4',0x2b7fc4,{slip:1});
const OFF=[-13.3,-23.3],SLIP=-34.4,ALL=[A.l,...A.c,B.l,...B.c,SC,SY,SB];
function train(T,z,x=0){T.l.visible=true;roll(T.l,z,x);T.c.forEach((c,i)=>{c.visible=true;roll(c,z+OFF[i],x);});}
function slip(z,g=SC,x=0){g.visible=true;roll(g,z,x);}
// ===== station (tile n, platform on the left of the track)
function station(n,o={}){const g=G(scene,[0,0,n*TL]);STNS.push({n,g});const fl=new Bld(),b=new Bld(),z0=14,z1=66,L=z1-z0,zc=40;
  const pv=LM(0xffffff,{map:rep(TX.stone,3,16)}),bp=LM(0xffffff,{map:rep(TX.brick,14,.4)}),wh=LM(0xfff8e6),gr=LM(0x1f6b45),bw=LM(0xffffff,{map:rep(TX.brick,3,1)}),ir=GL(0x1f6b45,.4);
  b.box(5.6,1.0,L,bp,[-4.5,.5,zc]);b.box(5.7,.1,L,pv,[-4.5,1.05,zc]);b.box(.34,.11,L,wh,[-1.85,1.055,zc]);b.box(14,.06,L,LM(0xd8c49a),[-14,.03,zc]);
  // building
  b.box(5,4,20,bw,[-10,2.9,zc]);for(let i=0;i<5;i++){const z=zc-8+i*4;if(i%2){b.box(.1,2.4,1.5,gr,[-7.45,2.3,z]);b.box(.12,2.6,.14,wh,[-7.45,2.35,z-.8]);b.box(.12,2.6,.14,wh,[-7.45,2.35,z+.8]);}else{b.a(new THREE.PlaneGeometry(1.7,1.7),MAT.win,[-7.47,3,z],[0,PI/2,0]);b.box(.3,.35,1.8,LM(0x8a4a2a),[-7.35,1.95,z]);for(let q=0;q<9;q++)fl.sph(.13,[LM1.r,LM1.y,LM1.p][q%3],[-7.3,2.22+R(0,.12),z-.75+q*.19]);}}
  const sh=new THREE.Shape([new THREE.Vector2(-3.1,0),new THREE.Vector2(0,2.6),new THREE.Vector2(3.1,0)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:21,bevelEnabled:false}),LM1.slate,[-10,4.85,zc-10.5]);for(const z of[-6,6]){b.box(.8,2,.8,bw,[-10,7,zc+z]);for(const s of[-.2,.2])b.cyl(.13,.16,.5,LM(0xd8743a),[-10+s,8.2,zc+z]);}
  // canopy
  b.box(4.6,.16,26,LM1.slate,[-5.3,4.55,zc],[0,0,-.08]);for(let i=0;i<52;i++)b.a(new THREE.ConeGeometry(.28,.5,4),i%2?wh:gr,[-3.0,4.1,zc-12.75+i*.5],[PI,PI/4,0],[1,1,.7]);b.box(.08,.3,26,wh,[-3.0,4.45,zc]);
  for(let i=0;i<6;i++){const z=zc-12.5+i*5;b.cyl(.06,.075,3.3,ir,[-3.4,2.75,z]);b.cyl(.12,.16,.25,ir,[-3.4,1.22,z]);for(const s of[-1,1])b.a(new THREE.TorusGeometry(.6,.05,6,12,PI/2),ir,[-3.4,3.75,z+s*.02],[0,s>0?PI/2:-PI/2,0]);for(let q=0;q<60;q++){const a=q*2.4,rr2=.3*Math.sqrt(q/60);fl.sph(R(.045,.08),[LM1.g,LM1.r,LM1.g,LM1.p,LM1.g,LM1.y,LM1.g,LM1.wh][q%8],[-3.4+Math.cos(a)*rr2,3.42+R(-.12,.1)-rr2*.4,z+1.6+Math.sin(a)*rr2]);}b.lat([[0,-.2],[.2,-.1],[.27,.08]],LM1.w,[-3.4,3.22,z+1.6]);b.cyl(.012,.012,.8,ir,[-3.4,3.8,z+1.6]);}
  // clock
  b.box(1.0,.08,.08,ir,[-3.0,3.5,zc+12.5]);b.done(g,INK1,[pv,bp,bw,LM1.slate]);fl.done(g,null);
  const ck=G(g,[-2.6,3.2,zc+12.5]);const cb=new Bld();cb.cyl(.55,.55,.2,ir,[0,0,0],[PI/2,0,0],30);cb.cyl(.47,.47,.22,wh,[0,0,0],[PI/2,0,0],30);cb.cyl(.04,.04,1,ir,[0,.8,0]);for(let i=0;i<12;i++)cb.box(.04,.1,.24,C.dark,[Math.sin(i*PI/6)*.4,Math.cos(i*PI/6)*.4,0],[0,0,-i*PI/6]);cb.done(ck);g.hands=[.36,.25].map((l,i)=>{const h=G(ck,[0,0,0]);const m=add(h,new THREE.BoxGeometry(.06,l,.26+i*.01),C.dark,[0,l/2,0]);return h;});
  // props: benches, lamps, trunks, churns
  const fl2=new Bld(),p=new Bld(),lw=LM(0xffffff,{map:TX.wood});for(const z of[24,33,48,57]){for(let i=0;i<3;i++)p.box(.16,.06,2,lw,[-6.6+i*.2,1.55,z]);for(let i=0;i<3;i++)p.box(.05,.14,2,lw,[-6.95,1.75+i*.2,z]);for(const s of[-.8,.8])p.box(.5,.5,.08,ir,[-6.6,1.3,z+s]);}
  for(const z of[17,63]){p.cyl(.06,.1,3.2,ir,[-6.4,2.7,z]);p.box(.45,.6,.45,C.lamp2,[-6.4,4.5,z]);p.a(new THREE.ConeGeometry(.42,.35,4),ir,[-6.4,4.98,z],[0,PI/4,0]);}
  for(const[x,z,w,h,d,c]of[[-5.8,28,.8,.5,1.2,LM1.r],[-5.8,28.1,.7,.35,.9,LM1.y],[-6.2,44,.9,.6,1.3,LM1.w],[-6,44.2,.7,.4,.9,LM1.b],[-5.6,52.5,.8,.55,1.1,LM1.w]]){const y=c===LM1.y?1.6+.18:c===LM1.b?1.7+.2:1.1+h/2;p.box(w,h,d,c,[x,y,z]);for(const s of[-.3,.3])p.box(w+.03,h+.03,.08,C.brass,[x,y,z+s*d]);}
  for(let i=0;i<4;i++)p.lat([[.22,0],[.24,.5],[.14,.68],[.13,.8],[.18,.84]],C.steel,[-6.4+R(-.2,.2),1.1,36.2+i*.5]);
  for(const z of[20,60,30.5,50])for(let q=0;q<26;q++)fl2.sph(R(.08,.14),[LM1.g,LM1.r,LM1.g,LM1.p,LM1.y][q%5],[-7+Math.cos(q)*R(0,.35),1.35+R(0,.4),z+Math.sin(q)*R(0,.5)]);
  p.done(g,INK1);fl2.done(g,null);
  // white picket fence behind the platform ends
  const f=new Bld();for(let i=0;i<36;i++)for(const q of[0,1]){const z=q?51+i*.42:14+i*.42;f.box(.05,.95,.2,wh,[-7.2,1.55,z]);}for(const q of[0,1])for(const y of[1.4,1.8])f.box(.05,.1,15,wh,[-7.25,y,q?58.5:21.5]);f.done(g,null);
  // low trees behind
  forestAt(g);return g;}
const LM1={wh:LM(0xffffff),r:LM(0xd8382f),y:LM(0xf2c230),p:LM(0xe87ab0),g:LM(0x5f9c36),w:LM(0x8a5a30),b:LM(0x2b6fb0),slate:LM(0xffffff,{map:rep(TX.tiles,.4,.4)})};
function forestAt(g){for(let i=0;i<16;i++){const m=add(g,[T1,T2,T3][i%3],new THREE.MeshLambertMaterial({color:TC[i%5],vertexColors:true,map:TX.leaf}),[R(-21,-15),0,i*5+R(-1,1)]);m.scale.setScalar(R(1.2,2));m.rotation.y=R(0,6);const t=add(m,trunkG,trunkM);}}
