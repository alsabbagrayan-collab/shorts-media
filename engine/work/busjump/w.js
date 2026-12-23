// ===== THE BUS THAT JUMPED TOWER BRIDGE (Dec 23): one river world at blue hour. Road along z (north = -z), bridge centre z=0, road y=0, river y=RIV.
// Two bascules pivot at the towers (z=-PZ north, z=+PZ south). The star prop is a glossy red RT double-decker with a lit inside and real passengers.
const RIV=-9,PZ=12,TZ=17.5,BANK=64;
// ---- textures
const speck=(x,w,h,n,cols,r0,r1,a0,a1)=>{for(let i=0;i<n;i++){x.fillStyle=cols[Math.floor(rnd()*cols.length)];x.globalAlpha=a0+rnd()*(a1-a0);x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(r0,r1),R(r0,r1)*.7,rnd()*3,0,7);x.fill();}x.globalAlpha=1;};
const TX={
 stone:ctex(512,512,(x,w,h)=>{x.fillStyle='#b8ab98';x.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let q=-1;q<9;q++){const v=R(.88,1.08);x.fillStyle=`rgb(${226*v|0},${214*v|0},${192*v|0})`;x.fillRect(q*64+(y%2)*32+2,y*32+2,60,28);}speck(x,w,h,500,['#a89a86','#f2ead8','#c9bca6'],1,3,.2,.5);}),
 granite:ctex(512,512,(x,w,h)=>{x.fillStyle='#8f8a86';x.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let q=-1;q<5;q++){const v=R(.86,1.1);x.fillStyle=`rgb(${168*v|0},${162*v|0},${156*v|0})`;x.fillRect(q*128+(y%2)*64+3,y*64+3,122,58);}speck(x,w,h,900,['#77706a','#cfc8c0','#9a948e'],1,3,.25,.6);}),
 asph:ctex(512,512,(x,w,h)=>{x.fillStyle='#55525a';x.fillRect(0,0,w,h);speck(x,w,h,2600,['#46434b','#6b6870','#4f4c55','#7a7680'],1,3,.3,.7);speck(x,w,h,30,['#4a474f'],20,60,.1,.25);}),
 cobble:ctex(512,512,(x,w,h)=>{x.fillStyle='#4f4a48';x.fillRect(0,0,w,h);for(let y=0;y<32;y++)for(let q=-1;q<33;q++){const v=R(.8,1.15);x.fillStyle=`rgb(${120*v|0},${112*v|0},${106*v|0})`;x.beginPath();x.roundRect(q*16+(y%2)*8+1,y*16+1,14,14,4);x.fill();}}),
 brick:ctex(512,512,(x,w,h)=>{x.fillStyle='#cdbba4';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let q=-1;q<9;q++){const v=R(.82,1.1);x.fillStyle=`rgb(${168*v|0},${82*v|0},${60*v|0})`;x.fillRect(q*64+(r%2)*32+2,r*32+2,60,27);}}),
 slate:ctex(256,256,(x,w,h)=>{x.fillStyle='#3a4458';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=-1;q<9;q++){const v=R(.85,1.15);x.fillStyle=`rgb(${74*v|0},${86*v|0},${108*v|0})`;x.beginPath();x.roundRect(q*32+(r%2)*16+1,r*32,30,30,[0,0,6,6]);x.fill();}}),
 wood:ctex(256,256,(x,w,h)=>{x.fillStyle='#8a5c36';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(50,28,12,${R(.1,.3)})`;x.fillRect(0,rnd()*h,w,R(1,3));}}),
 lattice:ctex(512,128,(x,w,h)=>{x.fillStyle='#3e6fb4';x.fillRect(0,0,w,h);x.strokeStyle='#f2efe6';x.lineWidth=7;for(let i=-1;i<9;i++){x.beginPath();x.moveTo(i*64,10);x.lineTo(i*64+64,h-10);x.moveTo(i*64+64,10);x.lineTo(i*64,h-10);x.stroke();}x.fillStyle='#f2efe6';x.fillRect(0,0,w,12);x.fillRect(0,h-12,w,12);x.fillStyle='#2b4f86';x.fillRect(0,12,w,4);x.fillRect(0,h-16,w,4);}),
 rail:ctex(256,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#3e6fb4';x.fillRect(0,0,w,8);x.fillRect(0,h-6,w,6);for(let i=0;i<w;i+=16){x.fillRect(i,0,4,h);}x.strokeStyle='#3e6fb4';x.lineWidth=3;for(let i=0;i<w;i+=32){x.beginPath();x.arc(i+16,h/2,9,0,7);x.stroke();}}),
};
const rep=(t,a,b)=>{const c=t.clone();c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(a,b);c.needsUpdate=true;return c;};
const dotT=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
// ---- sky, clouds, far city rings (follow the camera)
const FARG=G(scene);
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,.3,1)},sc:{value:new THREE.Color()},st:{value:0}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform vec3 a,b,c,sd,sc;uniform float st;float h(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}void main(){float y=d.y;vec3 q=mix(c,b,smoothstep(0.,.2,y));q=mix(q,a,smoothstep(.16,.7,y));float s=max(0.,dot(normalize(d),normalize(sd)));q+=sc*(pow(s,40.)*.5+pow(s,700.)*1.4+pow(s,5.)*.22);vec3 g=floor(d*420.);float k=h(g);q+=vec3(1.,.97,.9)*step(.9975,k)*st*smoothstep(.12,.4,y)*(.6+.4*h(g+3.));gl_FragColor=vec4(q,1.);}'});
FARG.add(new THREE.Mesh(new THREE.SphereGeometry(800,32,20),skyM));
const cloudT=[0,1,2].map(()=>ctex(512,256,(x,w,h)=>{const cs=[];for(let i=0;i<24;i++){const u=rnd();cs.push([60+u*390,190-Math.sin(u*PI)*R(0,90),R(24,56)*(.5+.6*Math.sin(u*PI))]);}
  x.save();x.beginPath();x.rect(0,0,w,218);x.clip();x.filter='blur(2px)';for(const[dy,col]of[[0,'#b9b2d8'],[-10,'#e4dcf2'],[-20,'#ffffff']]){x.fillStyle=col;for(const[a,b,r]of cs){x.beginPath();x.arc(a+dy*.5,b+dy,r*(1+dy*.012),0,7);x.fill();}}x.restore();}));
const CL=[];for(let i=0;i<22;i++){const a=i/22*2*PI+R(-.1,.1),r=R(430,640),m=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),new THREE.MeshBasicMaterial({map:cloudT[i%3],transparent:true,depthWrite:false,fog:false}));const s=R(110,220);m.scale.set(s,s,1);m.position.set(Math.sin(a)*r,R(70,200),Math.cos(a)*r);m.lookAt(0,20,0);FARG.add(m);CL.push(m);}
// far London skyline: two painted rings with lit windows and a dome
const skyline=(seedv,dark,win,dome)=>ctex(4096,256,(x,w,h)=>{const s0=seed;seed=seedv;x.clearRect(0,0,w,h);x.fillStyle=dark;let X=0;while(X<w){const bw=R(30,110),bh=R(40,170);x.fillRect(X,h-bh,bw,bh);if(rnd()<.25){x.fillRect(X+bw*.4,h-bh-R(20,60),R(6,14),60);}
  x.save();x.fillStyle=win;for(let yy=h-bh+8;yy<h-6;yy+=12)for(let xx=X+5;xx<X+bw-6;xx+=10)if(rnd()<.28){x.globalAlpha=R(.5,1);x.fillRect(xx,yy,4,6);}x.restore();X+=bw+R(-8,6);}
  if(dome){for(const dx of dome){x.fillStyle=dark;x.beginPath();x.ellipse(dx,h-150,70,62,0,PI,0);x.fill();x.fillRect(dx-80,h-150,160,150);x.fillRect(dx-8,h-250,16,50);x.beginPath();x.arc(dx,h-205,16,0,7);x.fill();}}seed=s0;});
const RINGM=[skyline(11,'#8e86b8','#ffe2a8',[900]),skyline(23,'#6b6496','#ffd890',[2900])].map(t=>new THREE.MeshBasicMaterial({map:t,transparent:true,fog:false,depthWrite:false,side:THREE.DoubleSide}));
[[560,70,0],[430,46,1]].forEach(([r,hh,i])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,hh,96,1,true),RINGM[i]);m.position.y=hh/2-12;m.renderOrder=-5+i;FARG.add(m);});
// ---- materials
const C={stone:LM(0xffffff,{map:rep(TX.stone,2,3)}),stoneB:LM(0xffffff,{map:rep(TX.stone,4,2)}),gran:LM(0xffffff,{map:rep(TX.granite,3,2)}),slate:LM(0xffffff,{map:rep(TX.slate,3,3)}),gold:GL(0xffc23a,.22,.9),
 blue:GL(0x3e6fb4,.3,.35),white:GL(0xf2efe6,.32,.05),iron:GL(0x2b2f3a,.45,.6),dark:GL(0x24262c,.5,.3),red:GL(0xffffff,.16,.15,{envMapIntensity:1.25,map:ctex(256,256,(x,w,h)=>{x.fillStyle='#9a0f14';x.fillRect(0,0,w,h);speck(x,w,h,120,['#d42a2a','#b81418'],8,30,.15,.3);x.fillStyle='rgba(60,0,0,.45)';x.fillRect(0,0,3,h);x.fillStyle='rgba(255,180,170,.25)';x.fillRect(3,0,2,h);x.fillStyle='rgba(70,0,0,.5)';for(let i=8;i<h;i+=22){x.beginPath();x.arc(9,i,2.2,0,7);x.fill();}},[1,1])}),cream:GL(0xf3e6c4,.26,.05),chrome:GL(0xe8ecf2,.1,.95),tyre:LM(0x1c1c20),
 lamp:new THREE.MeshBasicMaterial({color:0xffe9b0}),lampW:new THREE.MeshBasicMaterial({color:0xffd27a}),glass:GL(0x223a50,.05,.2,{envMapIntensity:1.6,transparent:true,opacity:.28,depthWrite:false}),
 lG:new THREE.MeshBasicMaterial({color:0x3cff7a}),lR:new THREE.MeshBasicMaterial({color:0xff3326}),lA:new THREE.MeshBasicMaterial({color:0xffb020}),lOff:LM(0x2a2a2e),brass:GL(0xd9a541,.25,.9),
 road:LM(0xffffff,{map:rep(TX.asph,2,6)}),path:LM(0xa8a29c,{map:rep(TX.asph,1,6)}),line:LM(0xf4f2ea),cob:LM(0xffffff,{map:rep(TX.cobble,30,30)}),brick:LM(0xffffff,{map:rep(TX.brick,3,3)}),lat:GL(0xffffff,.4,.2,{map:rep(TX.lattice,6,1)})};
const winGT=ctex(128,256,(x,w,h)=>{x.fillStyle='#ffd88a';x.beginPath();x.moveTo(20,250);x.lineTo(20,90);x.quadraticCurveTo(64,4,108,90);x.lineTo(108,250);x.closePath();x.fill();x.strokeStyle='#4a3a30';x.lineWidth=10;x.stroke();x.lineWidth=7;x.beginPath();x.moveTo(64,40);x.lineTo(64,250);x.moveTo(20,160);x.lineTo(108,160);x.stroke();});
C.gwin=new THREE.MeshBasicMaterial({map:winGT,transparent:true,alphaTest:.3,side:THREE.DoubleSide,color:0xffffff});
// ---- river (mirror) and embankments
const WATER=add(scene,new THREE.PlaneGeometry(2400,BANK*2+2),GL(0x2c4a7a,.12,.1,{envMapIntensity:.6}),[0,RIV,0]);WATER.rotation.x=-PI/2;WATER.castShadow=false;
const GRD=G(scene);
{const g=new THREE.PlaneGeometry(2400,900);g.rotateX(-PI/2);for(const s of[-1,1]){const m=add(GRD,g,C.cob,[0,0,s*(BANK+450)]);m.castShadow=false;}
 const b=new Bld();for(const s of[-1,1]){b.box(2400,-RIV+1.5,2,C.gran,[0,(RIV-1.5)/2,s*(BANK+1)]);b.box(2400,.4,1.2,C.gran,[0,.2,s*(BANK+.6)]);}
 for(const[g2,m]of b.geos()){const o=add(GRD,g2,m);o.castShadow=false;}}
// river banks: warehouses with lit windows, lamps along the embankment, trees
const bwinT=ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let q=0;q<4;q++){const on=rnd()<.55;x.fillStyle=on?['#ffd27a','#ffe7b0','#ffc060'][q%3]:'#3a3f5a';x.fillRect(q*64+14,r*64+12,36,44);x.fillStyle='#e9dccb';x.fillRect(q*64+30,r*64+12,4,44);}});
C.bwin=LM(0xffffff,{map:bwinT,emissive:0xffffff,emissiveMap:bwinT,emissiveIntensity:.45});
{const b=new Bld();const wh=(x,z,w,d,h,mat)=>{b.box(w,h,d,mat,[x,h/2,z]);b.box(w*1.02,.5,d*1.02,C.stone,[x,h+.25,z]);for(const s of[-1,1])b.a(new THREE.PlaneGeometry(w*.86,h*.7),C.bwin,[x,h*.52,z+s*(d/2+.03)],[0,s<0?PI:0,0],[1,1,1]);};
 for(const s of[-1,1])for(let x=-260;x<260;x+=R(14,22)){if(Math.abs(x)<14)continue;const w=R(10,16),d=R(10,14),h=R(9,22),z=s*(BANK+10+R(0,6)+d/2);wh(x,z,w,d,h,rnd()<.6?C.brick:C.stoneB);}
 for(const[g2,m]of b.geos()){const o=add(GRD,g2,m);}}
// ---- lamps (ornate posts with glowing lanterns) + soft halos
const HALOP=[];const halo=(L,size)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L.flat(),3));const m=new THREE.PointsMaterial({map:dotT,size,color:0xffc070,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.9,fog:false});const p=new THREE.Points(g,m);p.frustumCulled=false;scene.add(p);HALOP.push(m);return p;};
const LAMPS=[];{const b=new Bld();const lamp=(x,z,y0=0)=>{b.cyl(.09,.14,3.6,C.iron,[x,y0+1.8,z],null,10);b.cyl(.2,.24,.4,C.iron,[x,y0+.2,z],null,10);b.box(.36,.5,.36,C.lamp,[x,y0+3.9,z]);b.a(new THREE.ConeGeometry(.32,.32,4),C.iron,[x,y0+4.3,z],[0,PI/4,0]);b.sph(.06,C.gold,[x,y0+4.5,z]);LAMPS.push([x,y0+3.9,z]);};
 for(const s of[-1,1]){for(let z=TZ+5;z<BANK;z+=7.5)for(const sx of[-1,1])lamp(sx*4.35,s*z);for(let x=-200;x<200;x+=12)if(Math.abs(x)>8)lamp(x,s*(BANK+.8));}
 b.done(scene,INK1,[C.lamp]);halo(LAMPS,2.4);}
// ---- the bridge: piers, two towers, high walkways, chains, approach spans, bascule leaves
const BR=G(scene),APR=[];
const deckRoad=(b,z0,z1,y=0)=>{const L=z1-z0,zm=(z0+z1)/2;b.box(6.4,.3,L,C.road,[0,y-.15,zm]);for(const s of[-1,1]){b.box(1.3,.42,L,C.path,[s*3.85,y-.09,zm]);b.box(.12,.44,L,C.gran,[s*3.18,y-.08,zm]);}b.box(.12,.02,L,C.line,[0,y+.01,zm]);};
{const b=new Bld();
 for(const s of[-1,1]){const z=s*TZ;
  // pier in the river
  b.box(24,-RIV+1,15,C.gran,[0,RIV/2-.5,z]);b.box(25,.6,16,C.gran,[0,-.3,z]);
  // four corner turrets
  for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*7.2,zz=z+sz*4.2;b.cyl(1.7,1.9,40,C.stone,[x,20,zz],null,8);b.a(new THREE.ConeGeometry(2.1,6,8),C.slate,[x,43,zz]);b.cyl(.08,.08,2.2,C.gold,[x,47,zz],null,6);b.sph(.28,C.gold,[x,46.2,zz]);
   for(const yy of[12,20,28,35])b.box(3.9,.5,3.9,C.stone,[x,yy,zz],[0,PI/8,0]);}
  // legs beside the road arch, the tower body above it, roof
  for(const sx of[-1,1])b.box(3.4,9,9.6,C.stone,[sx*5.5,4.5,z]);
  b.box(14.2,27,9.6,C.stone,[0,22.5,z]);b.box(15,1,10.4,C.stone,[0,9,z]);b.box(15,.8,10.4,C.stone,[0,36.4,z]);
  b.a(new THREE.ConeGeometry(8.2,8,4),C.slate,[0,40.8,z],[0,PI/4,0],[1,1,.72]);b.cyl(.1,.1,3,C.gold,[0,46,z],null,6);
  // arch top (pointed)
  const sh=new THREE.Shape();sh.moveTo(-3.8,0);sh.lineTo(-3.8,5.4);sh.quadraticCurveTo(0,9.2,3.8,5.4);sh.lineTo(3.8,0);sh.lineTo(4.6,0);sh.lineTo(4.6,9);sh.lineTo(-4.6,9);sh.lineTo(-4.6,0);
  b.a(new THREE.ExtrudeGeometry(sh,{depth:9.6,bevelEnabled:false}),C.stone,[0,0,z-4.8]);
  // gothic windows (lit) on all four faces
  for(const yy of[14,19.5,25,30.5])for(const xx of[-3.6,0,3.6])for(const f of[-1,1])b.a(new THREE.PlaneGeometry(1.5,2.8),C.gwin,[xx,yy,z+f*4.83],[0,f<0?PI:0,0]);
  for(const yy of[14,19.5,25,30.5])for(const zz of[-2.4,2.4])for(const f of[-1,1])b.a(new THREE.PlaneGeometry(1.5,2.8),C.gwin,[f*7.13,yy,z+zz],[0,f*PI/2,0]);
  deckRoad(b,s<0?-TZ-4.8:TZ-4.8+0,s<0?-TZ+4.8:TZ+4.8);
  // approach span to the bank + small shore tower
  deckRoad(b,s<0?-BANK:TZ+4.8,s<0?-TZ-4.8:BANK);b.box(9.6,1.6,BANK-TZ-4.8,C.iron,[0,-1.1,s*(TZ+4.8+BANK)/2]);
  for(const sx of[-1,1]){b.box(.16,.14,BANK-TZ-4.8,C.blue,[sx*4.55,1.08,s*(TZ+4.8+BANK)/2]);b.box(.12,.1,BANK-TZ-4.8,C.blue,[sx*4.55,.12,s*(TZ+4.8+BANK)/2]);APR.push([sx*4.55,s*(TZ+4.8+BANK)/2,BANK-TZ-4.8]);
   b.box(2.6,9,2.6,C.stone,[sx*6.4,4.5,s*(BANK-1.3)]);b.a(new THREE.ConeGeometry(2,3,4),C.slate,[sx*6.4,10.5,s*(BANK-1.3)],[0,PI/4,0]);}
  // the chains: from the tower top down to the deck and up to the shore tower
  for(const sx of[-1,1]){const pts=[];for(let i=0;i<=40;i++){const u=i/40,zz=lerp(TZ+4.8,BANK-1.3,u),y=lerp(31,9.5,u)-14*Math.sin(PI*u)*.95+ (u>.5?0:0);pts.push(new THREE.Vector3(sx*6.4,Math.max(1.6,y),s*zz));}
   const cv=new THREE.CatmullRomCurve3(pts);b.a(new THREE.TubeGeometry(cv,60,.42,8,false),C.blue);b.a(new THREE.TubeGeometry(cv,60,.46,8,false).scale(1,1,1),C.white,[0,-.36,0],null,[1,.25,1]);
   for(let i=2;i<40;i+=3){const p=pts[i];if(p.y>2.4)b.box(.1,p.y-1.1,.1,C.blue,[p.x,(p.y+1.1)/2,p.z]);}}
 }
 // the high walkways between the towers
 for(const sx of[-1,1]){b.box(3,3.2,2*TZ-9.6,C.lat,[sx*3.6,33,0]);b.box(3.3,.4,2*TZ-9.4,C.white,[sx*3.6,34.8,0]);b.box(3.3,.4,2*TZ-9.4,C.white,[sx*3.6,31.2,0]);}
 b.done(BR,INK1,[C.gwin]);for(const[x,z,L]of APR){const p=add(BR,new THREE.PlaneGeometry(L,.95),new THREE.MeshStandardMaterial({map:rep(TX.rail,L/1.2,1),transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.4,metalness:.3,envMap:ENV,envMapIntensity:.6}),[x,.6,z]);p.rotation.y=PI/2;}}
// the leaves: each its own pivot group. North leaf: pivot z=-PZ, deck runs +z to the centre. South: pivot +PZ, runs -z.
const LEAFL=PZ-.12;const RAILM=new THREE.MeshStandardMaterial({map:rep(TX.rail,10,1),transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.4,metalness:.3,envMap:ENV,envMapIntensity:.6});
function mkLeaf(sg){const g=G(BR,[0,0,sg*PZ]),b=new Bld(),zc=-sg*LEAFL/2;
 deckRoad(b,zc-LEAFL/2,zc+LEAFL/2);b.box(9.4,1.3,LEAFL,C.iron,[0,-1.1,zc]);for(let i=0;i<6;i++)b.box(9.2,.3,.25,C.dark,[0,-1.8,zc-LEAFL/2+1+i*2]);
 for(const sx of[-1,1]){b.box(.16,.14,LEAFL,C.blue,[sx*4.55,1.08,zc]);b.box(.12,.1,LEAFL,C.blue,[sx*4.55,.12,zc]);for(let i=0;i<=8;i++)b.box(.14,1.1,.14,C.white,[sx*4.55,.6,zc-LEAFL/2+i*LEAFL/8]);}
 b.box(9.4,.5,.3,C.gold,[0,-.3,-sg*(LEAFL-.15)]);   // gold edge on the tip so the gap reads
 const m=b.done(g,INK1);for(const sx of[-1,1]){const p=add(g,new THREE.PlaneGeometry(LEAFL,.95),RAILM,[sx*4.55,.6,zc]);p.rotation.y=PI/2;p.castShadow=true;}g.tipz=-sg*LEAFL;return g;}
const LN=mkLeaf(-1),LS=mkLeaf(1);
// north leaf angle (radians, tip up)
let THN=0,THS=0;function leaves(n,s=0){THN=n;THS=s;LN.rotation.x=-n;LS.rotation.x=s;}
// gates (open/shut) on both footpaths at the north tower mouth, the warning bell, a traffic light
const GATES=[];{for(const sx of[-1,1]){const g=G(scene,[sx*4.5,0,-TZ-5.2]),b=new Bld();for(let i=0;i<7;i++)b.box(.06,1.6,.06,C.iron,[0,.8,-sx*0+(i*.2)],null);b.box(.08,.08,1.4,C.iron,[0,1.55,.6]);b.box(.08,.08,1.4,C.iron,[0,.3,.6]);for(let i=0;i<7;i++)b.sph(.06,C.gold,[0,1.66,i*.2]);b.done(g,INK1);GATES.push(g);}}
function gates(u){GATES.forEach((g,i)=>{const sx=i?1:-1;g.rotation.y=sx*lerp(PI/2*.95,0,ez(cl(u)));});}
const BELL=G(scene,[-4.3,0,-TZ-6.3]);{const b=new Bld();b.cyl(.08,.1,2.6,C.iron,[0,1.3,0]);b.box(.7,.08,.08,C.iron,[.32,2.55,0]);b.done(BELL,INK1);const k=new Bld();k.lat([[0,0],[.22,0],[.2,.06],[.15,.25],[.1,.36],[.04,.4],[0,.4]],C.brass,[0,-.42,0]);k.sph(.05,C.iron,[0,-.42,0]);BELL.k=k.done(G(BELL,[.62,2.5,0]),INK1);}
const TL=G(scene,[3.7,0,-TZ-7.2]);{const b=new Bld();b.cyl(.07,.09,3,C.iron,[0,1.5,0]);b.box(.42,1.2,.36,C.dark,[0,3.3,0]);b.done(TL,INK1);TL.L=['lR','lA','lG'].map((c,i)=>{const m=add(TL,new THREE.CircleGeometry(.12,16),C.lOff,[0,3.68-i*.37,-.19]);m.rotation.y=PI;return m;});}
function light(c){TL.L.forEach((m,i)=>m.material=(c==='red'&&i===0)?C.lR:(c==='green'&&i===2)?C.lG:(c==='amber'&&i===1)?C.lA:C.lOff);}
// a ship waiting downstream (the reason the bridge opens): steam tug + barge with lights
const SHIP=G(scene,[38,RIV,-2]);{const b=new Bld();b.box(16,2.2,4.6,C.dark,[0,.6,0]);b.box(15.6,.3,4.4,GL(0xb8321e,.4,.1),[0,-.4,0]);b.box(6,2.2,3.4,C.cream,[1,2.8,0]);b.box(6.4,.3,3.8,C.dark,[1,4,0]);b.cyl(.55,.6,4,GL(0x1e1e22,.4,.2),[2,5.5,0]);b.cyl(.6,.6,.6,C.red,[2,7.2,0]);for(let i=0;i<4;i++)b.box(.6,.6,.05,C.lampW,[-1+i*1.3,3,1.72]);b.cyl(.05,.05,8,C.dark,[-5,5,0]);b.sph(.18,C.lampW,[-5,9,0]);b.sph(.15,C.lR,[6,3.6,1.9]);b.done(SHIP,INK1,[C.lampW,C.lR]);}
// birds (gulls)
const BIRDS=Array.from({length:8},(_,i)=>{const b=new Bld(),m=LM(0xf4f4f0);b.box(.6,.04,.14,m,[-.28,0,0],[0,0,.35]);b.box(.6,.04,.14,m,[.28,0,0],[0,0,-.35]);const g=b.done(scene,INK(.01));g.u=[rnd(),rnd(),rnd()];return g;});
function birds(t,cx,cy,cz){BIRDS.forEach((b,i)=>{const a=t*.15+b.u[0]*6;b.visible=true;b.position.set(cx+Math.cos(a)*(14+b.u[1]*10),cy+b.u[2]*4+Math.sin(t*.7+i),cz+Math.sin(a)*(10+b.u[1]*6));b.rotation.y=-a;b.scale.set(1,1+.6*Math.sin(t*9+i*1.7),1);});}
// ===== THE BUS: RT double-decker, red with a cream band, route 78; front = +z; origin on the road between the axles
const BUS=G(scene),BODY=G(BUS);
{const W2=2.5,pf=[[-4.1,.42],[-4.17,1.0],[-4.2,3.7],[-4.02,4.16],[-3.6,4.36],[3.4,4.36],[3.86,4.24],[4.06,3.95],[4.1,2.6],[4.14,.42]];
 const sh=new THREE.Shape(pf.map(q=>new THREE.Vector2(...q)));
 const lw=[[-3.3,-2.2],[-2.05,-.95],[-.8,.3],[.45,1.55],[1.7,2.75]],uw=[[-3.75,-2.65],[-2.5,-1.4],[-1.25,-.15],[0,1.1],[1.25,2.35],[2.5,3.6]];
 const hole=(a,b2,y0,y1)=>sh.holes.push(new THREE.Path([[a,y0],[b2,y0],[b2,y1],[a,y1]].map(q=>new THREE.Vector2(...q))));
 lw.forEach(([a,b2])=>hole(a,b2,1.62,2.42));uw.forEach(([a,b2])=>hole(a,b2,3.08,3.88));hole(3.05,3.92,1.6,2.5);
 const ge=new THREE.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:2,curveSegments:3});ge.rotateY(-PI/2);
 for(const sx of[-1,1]){const g2=ge.clone();g2.translate(sx>0?W2/2:-W2/2+.08,0,0);add(BODY,g2,C.red);BODY.add(new THREE.Mesh(g2,INK1));}
 // front and rear faces (with window holes), roof with rounded edges, floors
 const face=(z,holes)=>{const f=new THREE.Shape([[-1.25,.42],[1.25,.42],[1.25,4.1],[1.0,4.3],[-1.0,4.3],[-1.25,4.1]].map(q=>new THREE.Vector2(...q)));for(const[a,b2,y0,y1]of holes)f.holes.push(new THREE.Path([[a,y0],[b2,y0],[b2,y1],[a,y1]].map(q=>new THREE.Vector2(...q))));const g2=new THREE.ExtrudeGeometry(f,{depth:.08,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});g2.translate(0,0,z);add(BODY,g2,C.red);BODY.add(new THREE.Mesh(g2,INK1));};
 face(3.98,[[-1.1,-.12,3.1,3.88],[.12,1.1,3.1,3.88],[-1.12,-.18,1.62,2.45]]);face(-4.2,[[-.8,.8,3.1,3.8],[.25,1.12,.5,2.5]]);
 {const rb=new Bld();rb.box(2.1,.12,8.1,C.red,[0,4.3,-.08]);for(const sx of[-1,1])rb.cyl(.2,.2,8.1,C.red,[sx*1.05,4.18,-.08],[PI/2,0,0],14);rb.done(BODY,INK1);}
 const b=new Bld();
 // cream band between the decks, cream window frames on the upper deck, black skirt
 for(const s of[-1,1]){b.box(.03,.035,8.22,C.gold,[s*(W2/2+.09),2.97,0]);b.box(.03,.035,8.22,C.gold,[s*(W2/2+.09),2.59,0]);b.box(.03,.03,7.6,C.gold,[s*(W2/2+.08),1.45,-.2]);b.box(.04,.34,8.2,C.cream,[s*(W2/2+.065),2.78,0]);b.box(.04,.12,7.4,C.cream,[s*(W2/2+.06),3.95,-.05]);b.box(.04,.18,8.24,C.dark,[s*(W2/2+.06),.52,0]);}
 b.box(2.42,.34,.06,C.cream,[0,2.78,4.1]);b.box(2.42,.34,.06,C.cream,[0,2.78,-4.24]);
 // front: upper deck windows, cab windscreen, bonnet + radiator, headlamps, number box
 for(const x of[-.61,.61])b.box(.98,.78,.02,C.glass,[x,3.49,4.03]);b.box(.94,.83,.02,C.glass,[-.65,2.03,4.03]);
 b.box(1.0,1.1,.5,C.red,[.62,1.2,4.18]);b.box(.62,.78,.06,C.chrome,[.62,1.25,4.44]);for(let i=0;i<7;i++)b.box(.56,.025,.07,C.dark,[.62,.92+i*.1,4.45]);
 for(const x of[-.95,.95]){b.cyl(.16,.16,.1,C.chrome,[x,.95,4.2],[PI/2,0,0],16);b.cyl(.13,.13,.12,C.lamp,[x,.95,4.23],[PI/2,0,0],16);}
 b.box(2.3,.14,.2,C.dark,[0,.5,4.22]);b.box(.9,.36,.06,C.dark,[0,4.08,4.06]);
 // mudguards, rear platform with a pole, interior: floors, cream walls, red seats
 for(const z of[2.9,-2.3])for(const s of[-1,1])b.cyl(.66,.66,.14,C.dark,[s*1.2,.6,z],[0,0,PI/2],18,true);
 b.box(.9,.12,1.0,C.dark,[.75,.36,-4.4]);b.cyl(.035,.035,2.2,C.chrome,[1.15,1.45,-4.15]);b.box(.6,.06,.5,C.dark,[.95,.36,-4.7]);
 const inW=LM(0xf6e6c6,{emissive:0xffe0a8,emissiveIntensity:.5}),seat=LM(0xa8242c,{emissive:0x401010,emissiveIntensity:.4}),fl=LM(0x6b4a3a);
 b.box(2.3,.08,8,fl,[0,.98,-.1]);b.box(2.3,.1,8,fl,[0,2.92,-.1]);b.box(2.3,.06,8,inW,[0,2.68,-.1]);b.box(2.3,.06,8,inW,[0,4.22,-.1]);
 for(const y0 of[1.02,2.96])for(let i=0;i<6;i++)for(const s of[-1,1]){const z=-3.3+i*1.15;b.box(.85,.45,.5,seat,[s*.68,y0+.25,z]);b.box(.85,.6,.12,seat,[s*.68,y0+.6,z-.25]);}
 for(const z of[-2,0,2])for(const y of[2.6,4.15])b.box(.5,.04,.12,C.lamp,[0,y,z]);
 b.done(BODY,INK1,[C.lamp,C.glass,inW,seat,fl]);
 // destination blind + route number on a lit panel
 const dt=ctex(512,128,(x,w,h)=>{x.fillStyle='#121216';x.fillRect(0,0,w,h);x.fillStyle='#fff3cf';x.font='900 92px Mont';x.textAlign='left';x.fillText('78',24,100);x.font='900 64px Mont';x.fillText('DULWICH',170,92);});
 const dp=add(BODY,new THREE.PlaneGeometry(1.6,.4),new THREE.MeshBasicMaterial({map:dt}),[0,4.08,4.1]);dp.castShadow=false;
 for(const s of[-1,1]){const p=add(BODY,new THREE.PlaneGeometry(.9,.22),new THREE.MeshBasicMaterial({map:dt}),[s*1.27,3.0,-3.9]);p.rotation.y=s*PI/2;}
 // wheels: single front, twin rear
 BUS.W=[];for(const[z,tw]of[[2.9,0],[-2.3,1]])for(const s of[-1,1]){const w=G(BODY,[s*(W2/2-.18-(tw?.04:0)),.5,z]);const q=new Bld();q.cyl(.5,.5,tw?.46:.28,C.tyre,[0,0,0],[0,0,PI/2],24);q.cyl(.3,.3,(tw?.46:.28)+.02,C.red,[0,0,0],[0,0,PI/2],20);q.cyl(.1,.1,(tw?.46:.28)+.04,C.chrome,[0,0,0],[0,0,PI/2],12);for(let i=0;i<8;i++)q.sph(.03,C.chrome,[s*((tw?.24:.15)),Math.cos(i*PI/4)*.2,Math.sin(i*PI/4)*.2]);q.done(w,INK1);BUS.W.push(w);}
 BUS.HL=new THREE.SpotLight(0xffe2a8,30,40,.5,.6,1.4);BUS.HL.position.set(0,1,4.4);BUS.HL.target.position.set(0,0,14);BODY.add(BUS.HL,BUS.HL.target);
 BUS.IL=new THREE.PointLight(0xffd8a0,4,7,1.5);BUS.IL.position.set(0,3.4,0);BODY.add(BUS.IL);}
// place the bus: z = middle between the axles, y = road height there, pitch (nose up = negative), lift for bounces, roll
function bus(z,o={}){BUS.visible=true;BUS.position.set(o.x??-1.6,o.y??0,z);BUS.rotation.set(o.pitch||0,o.yaw||0,o.roll||0,'YXZ');BODY.position.y=o.sq?-.12*o.sq:0;BODY.scale.y=1-(o.sq||0)*.06;BUS.W.forEach(w=>w.rotation.x=(o.dist??z)/.5);}
// ---- sprites: exhaust / dust puffs, sparks, spray
const puffT=ctex(256,256,(x,w,h)=>{const cs=[];for(let i=0;i<9;i++){const a=i/9*2*PI;cs.push([128+Math.cos(a)*50,128+Math.sin(a)*44,R(40,58)]);}cs.push([128,128,70]);x.filter='blur(5px)';for(const[d,c,q]of[[0,'#a9a6b8',4],[-6,'#cfcad8',-3],[-13,'#eeeaf2',-11],[-20,'#ffffff',-20]]){x.fillStyle=c;for(const[a,b,r]of cs){x.beginPath();x.arc(a+d*.6,b+d,Math.max(2,r+q),0,7);x.fill();}}});
const spr=(n,map,o={})=>Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,fog:true,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const EXH=spr(24,puffT),DST=spr(30,puffT),SPK=spr(60,dotT,{color:0xffb13a,depthWrite:false,blending:THREE.AdditiveBlending});
function exhaust(t,o={}){const p=new THREE.Vector3(-1.05,.5,-4.2).applyMatrix4(BODY.matrixWorld);EXH.forEach((s,i)=>{const a=fr(t*(o.rate||1.8)+s.u[0]);s.visible=true;s.position.set(p.x-.3*a+(s.u[1]-.5)*.4*a,p.y+a*(o.up||1.2),p.z-(o.back||1.6)*a);const q=(.25+a*1.6)*(o.s||1);s.scale.set(q,q,1);s.material.opacity=(1-a)*(o.op||.55)*cl(a*8);});}
function dust(t,x,y,z,o={}){DST.forEach(s=>{const a=fr(t*(o.rate||1.2)+s.u[0]);s.visible=true;s.position.set(x+(s.u[1]-.5)*(o.w||2)+(o.vx||0)*a,y+a*(o.up||1),z+(s.u[2]-.5)*(o.d||2)+(o.vz||0)*a);const q=(.3+a*1.4)*(o.s||1);s.scale.set(q,q,1);s.material.opacity=(1-a)*(o.op||.7)*cl(a*8);});}
function sparks(t,p,o={}){SPK.forEach(s=>{const a=fr(t*2.4+s.u[0]);s.visible=true;s.position.set(p[0]+(s.u[1]-.5)*3*a,p[1]+(1.2+2*s.u[2])*a-2.4*a*a,p[2]+(o.vz??2)*(s.u[2]+.2)*a);const q=.12*(1-a)+.04;s.scale.set(q,q*1.2,1);s.material.opacity=(1-a)*(o.op??1);s.material.color.setHex(a<.3?0xfff1b0:0xff9a2a);});}
// ---- light moods: dusk (blue hour, the set-up), night (the jump), dawn (the reward)
const MOOD={
 dusk:{a:0x4a62c0,b:0xb8a0e0,c:0xffc090,sc:0xff9a60,sd:[.7,.06,-.6],sun:0xffd0a8,si:2.2,h:1.6,hc:0xb8c4ff,hg:0x8a7a9a,fog:0xc4a8cc,tint:[1.02,1,1.02],cl:0xffc8d8,st:.15,lamp:.8,ring:[0xa49ac8,0x7d74a8]},
 night:{a:0x2a48b0,b:0x7a86dc,c:0xf2a8b8,sc:0xff9a78,sd:[.7,.04,-.6],sun:0xc8d4ff,si:2.0,h:1.7,hc:0xb4c4ff,hg:0x8a80a8,fog:0xa498cc,tint:[1,1,1.05],cl:0x9a9ad0,st:1,lamp:1.2,ring:[0x7a74b0,0x5a5490]},
 dawn:{a:0x4a8adc,b:0xffc89a,c:0xffe2a0,sc:0xffc060,sd:[.75,.12,-.6],sun:0xffdcaa,si:2.5,h:1.35,hc:0xc8d8ff,hg:0xa89a80,fog:0xf6d4b0,tint:[1.04,1,.96],cl:0xfff0dc,st:0,lamp:.25,ring:[0xb8a8b8,0x9a8aa8]}};
const cA=new THREE.Color(),cB=new THREE.Color();let LAMPI=1;
function mood(A,B=A,u=0){const a=MOOD[A],b=MOOD[B],U=skyM.uniforms,m=(k2,o)=>o.copy(cA.setHex(a[k2])).lerp(cB.setHex(b[k2]),u),n=k2=>lerp(a[k2],b[k2],u);
 for(const q of['a','b','c','sc'])m(q,U[q].value);U.sd.value.set(...a.sd.map((v,i)=>lerp(v,b.sd[i],u)));U.st.value=n('st');m('sun',sun.color);sun.intensity=n('si');hemi.intensity=n('h');m('hc',hemi.color);m('hg',hemi.groundColor);m('fog',scene.fog.color);
 PU.tint.value.setRGB(...a.tint.map((v,i)=>lerp(v,b.tint[i],u)));CL.forEach(c=>m('cl',c.material.color));RINGM.forEach((q,i)=>q.color.copy(cA.setHex(a.ring[i])).lerp(cB.setHex(b.ring[i]),u));
 LAMPI=n('lamp');HALOP.forEach(q=>q.opacity=.75*Math.min(1,LAMPI));C.bwin.emissiveIntensity=.2+.4*LAMPI;}
// ---- camera (no shake: the gate forbids it)
function CAM(p,l,fov=46,o={}){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=o.foc||Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=o.blur??14;camera.updateProjectionMatrix();}
const mixA=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
