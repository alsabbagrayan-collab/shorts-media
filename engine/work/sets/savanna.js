// ===== SAVANNA: late golden afternoon on the African savanna. Flat-topped acacias, one giant baobab, a waterhole mirroring the sky with zebras, giraffes and elephants,
// termite mounds, tall swaying golden grass, a dirt track with a parked expedition truck, and a far dark storm with a rain veil and flickering lightning.
defSet('savanna',{title:'Savanna',desc:'Late golden afternoon on the African savanna: tall swaying golden grass, flat-topped acacias, one giant baobab, a waterhole mirroring the sky with zebras drinking, giraffes and an elephant family, red termite mounds, a dirt track with a parked expedition truck (roof rack, jerrycans, spare wheel), vultures circling, and a far dark slate storm with a rain veil and flickering lightning on the horizon.',
 pal:['#e0b45a gold grass','#c0642e burnt orange earth','#6a8a3a acacia green','#4a5670 storm slate-blue','#fff0c8 low sun cream'],
 mood:{sun:0xffc884,si:3,sd:[-.78,.3,.32],h:1.4,hc:0xffe2bc,hg:0xa8783a,fog:0xecc89c,fn:120,ff:820,tint:[1.04,1,.94],ink:.9,css:'saturate(1.12) contrast(1.07) brightness(1.04)',warm:'rgba(255,160,80,.12)',leak:.6,rays:.5},
 sky:{top:0x3f6cb4,mid:0xe2bc92,hor:0xffd69c,sun:[-.78,.3,.32],sunC:0x8a6a42,sunSize:1.4,glow:1.2,cl:{cover:.2,cover2:.32,speed:.5,scale:1.2,c:0xffe6c4,shade:0x8a7e98,soft:.2},
  ranges:[{c:0xa08a9c,h:20,r:640,rough:.5},{c:0xb89c86,h:11,r:585,rough:.6}]},
 weather:'dust',wx:{n:600,c:0xffe0a0,s:.05}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const paint=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
 const swayU={value:0};const swayM=o=>{const m=LM(0xffffff,o);m.onBeforeCompile=sh=>{sh.uniforms.ft=swayU;sh.vertexShader='uniform float ft;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;\n#else\nvec3 ip=vec3(0.);\n#endif\nfloat sw=max(position.y,0.)*(sin(ft*1.5+ip.x*.12+ip.z*.08)*.09+sin(ft*3.3+ip.x*.7+ip.z*.4)*.025);transformed.x+=sw;transformed.z+=sw*.5;');};return m;};
 const fT=(o)=>{const n=o.n||340,A=o.A||560,k=o.k||7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+(o.cx||0),z=f(p.getZ(i))+(o.cz||0);p.setXYZ(i,x,o.h(x,z),z);uv.setXY(i,x/o.ts,z/o.ts);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.94+.12*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=o.tex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;return m;};
 // ---------- layout ----------
 const W=[0,-10],WL=-.3,BAO=[-30,4],TRK=[23.9,12];
 const lx=z=>22+8*Math.sin(z*.02);const trD=(x,z)=>Math.abs(x-lx(z));
 const wD=(x,z)=>Math.hypot((x-W[0])/16,(z-W[1])/11)*(1+.06*Math.sin(Math.atan2(z-W[1],x-W[0])*3));
 const hgt=(x,z)=>{let y=.3*nz(x*1.5,z*1.5,2)+ss(120,420,Math.hypot(x,z))*6*(nz(x*.3,z*.3,.6)+.6);y=lerp(y,-1.3,ss(1.05,.75,wD(x,z)));if(trD(x,z)<2.6)y-=.06;return y;};
 const cams={
  waterLow:[[-21,.8,-6],[-19.5,.9,-7.5],[-4,1,-2],[12,3,-6],40,16],
  truckGlide:[[31,1.5,25],[31,1.7,2],[TRK[0],1.4,14],[TRK[0],1.6,6],42,14],
  baobabCrane:[[-48,1.3,25],[-50,15,28],[-30,6,4],[-30,15,4],44,10],
  herdPush:[[-36,1.8,-32],[-24,1.9,-27],[6,2.6,-20],[6,2.8,-20],42,12],
  grassWalk:[[-52,1.5,-52],[-38,1.55,-45],[10,3,-20],[14,3,-18],44,12],
  moundLow:[[3,.65,26],[4.3,.75,24.4],[10,2,18],[40,6,6],38,16],
  trackWalk:[[lx(70),1.75,70],[lx(48),1.8,48],[lx(20),2,20],[lx(0)-4,2.2,0],46,12],
  stormWide:[[-95,46,40],[-80,52,30],[40,6,-20],[60,8,-26],46,8]};
 const KEEP=[];for(const c of Object.values(cams))if(c[0][1]<15)for(let u=0;u<=1.001;u+=.2){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,80);KEEP.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const clearC=(x,z,r=4)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 const LOWC=[];for(const c of Object.values(cams))for(const j of[0,1])if(c[j][1]<3)LOWC.push(c[j]);const nearCam=(x,z)=>LOWC.some(p=>Math.hypot(x-p[0],z-p[2])<(p[1]<1.2?2.6:1.8));
 // ---------- textures ----------
 const earthTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#ddd2c4';x.fillRect(0,0,w,h);for(let i=0;i<2400;i++){const v=R(140,255)|0;x.fillStyle=`rgba(${v},${v*.82|0},${v*.62|0},${R(.15,.45)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,3));}for(let i=0;i<60;i++){x.strokeStyle='rgba(90,50,20,.12)';x.lineWidth=1;x.beginPath();const a=rnd()*w,b=rnd()*h;x.moveTo(a,b);for(let k=0;k<4;k++)x.lineTo(a+R(-30,30),b+R(-30,30));x.stroke();}},[1,1]);
 const girTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#fbe8c4';x.fillRect(0,0,w,h);for(let j=0;j<7;j++)for(let i=0;i<7;i++){const cx=i*37+(j%2)*18+R(-4,4),cy=j*37+R(-4,4);x.fillStyle=['#c8702a','#b85e22','#d07c34'][(i+j)%3];x.beginPath();const n=6;for(let k=0;k<n;k++){const a=k/n*7+R(-.2,.2),r=R(13,17);k?x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r):x.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}x.fill();}},[1,1]);
 const zebTx=ctex(256,64,(x,w,h)=>{x.fillStyle='#faf6ee';x.fillRect(0,0,w,h);x.fillStyle='#1c1a1a';for(let i=0;i<22;i++){const cx=i*11.6;x.beginPath();x.moveTo(cx,0);x.bezierCurveTo(cx+4,h*.3,cx-3,h*.7,cx+2,h);x.lineTo(cx+6.5,h);x.bezierCurveTo(cx+2,h*.7,cx+9,h*.3,cx+5.5,0);x.fill();}},[1,1]);
 const barkTx=ctex(128,256,(x,w,h)=>{x.fillStyle='#b8a898';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){x.strokeStyle=`rgba(${R(80,120)|0},${R(70,100)|0},${R(60,80)|0},${R(.2,.45)})`;x.lineWidth=R(1,3);x.beginPath();const a=rnd()*w;x.moveTo(a,0);x.bezierCurveTo(a+R(-10,10),h*.3,a+R(-10,10),h*.7,a+R(-6,6),h);x.stroke();}},[1,1]);
 // ---------- ground ----------
 const gcol=(x,z,y,s)=>{const wd=wD(x,z);if(wd<.8)return 0x5a4630;if(wd<.95)return 0x7a5a3a;if(wd<1.18)return nz(x*6,z*6,3)>0?0xa86a3a:0x9a6238;
  const t=trD(x,z);if(t<2.4){const r=Math.abs(t-1.1);return r<.35?0x9a5428:t<2?0xc0703a:0xc8884a;}
  const m=nz(x*1.2,z*1.2,2),k=nz(x*5,z*5,3);if(m>.65)return k>0?0xc0743c:0xb86a36;return m>.1?(k>.3?0xd8ae5a:0xd0a452):m>-.5?(k>0?0xc89a4e:0xdcb462):0xb8a050;};
 fT({cz:0,h:hgt,ts:3,tex:earthTx,col:gcol});
 water(P,40,30,[W[0],WL,W[1]],{deep:0x4a6a88,shal:0x8a9a9a,sky:0xf0d0a8,rs:1.2,amp:.5,glint:1.3});
 // ---------- baobab ----------
 {const b=new Bld(),bk=LM(0xc8b4a0,{map:rep(barkTx,4,2)}),lf=LM(0x6a9a3a,{map:TX.leaf});const y=hgt(BAO[0],BAO[1])-.4;
  b.lat([[0,0],[4.2,0],[4.4,1.5],[4.1,5],[3.4,9],[2.6,12],[2.2,13.5],[0,13.6]],bk,[BAO[0],y,BAO[1]],null,28);
  for(let k=0;k<9;k++){const a=k/9*2*PI+R(-.2,.2),tl=R(.5,.9),L=R(4,7),ox=Math.cos(a),oz=Math.sin(a);const bx=BAO[0]+ox*1.6,bz=BAO[1]+oz*1.6,by=y+13;
   const ex=bx+ox*Math.sin(tl)*L,ey=by+Math.cos(tl)*L,ez=bz+oz*Math.sin(tl)*L;b.a(new THREE.CylinderGeometry(.35,.75,L,10).translate(0,L/2,0),bk,[bx,by,bz],[Math.sin(-a)*0,0,0]);
   const g=b.m.get(bk);const last=g[g.length-1];last.translate(-bx,-by,-bz);last.applyMatrix4(new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(-oz,0,ox),tl));last.translate(bx,by,bz);
   for(let q=0;q<3;q++){const s=R(1.2,2);b.a(new THREE.IcosahedronGeometry(1,1),lf,[ex+R(-1,1),ey+R(-.3,.6),ez+R(-1,1)],null,[s*1.3,s*.6,s*1.3]);}
   b.a(new THREE.CylinderGeometry(.12,.28,2.4,6).translate(0,1.2,0),bk,[ex,ey-.2,ez],[R(-.6,.6),0,R(-.6,.6)]);}
  b.done(P,INK1);}
 // ---------- acacias (flat tops) ----------
 const acG=(()=>{const tr=paint(new THREE.CylinderGeometry(.16,.3,3.4,7).translate(0,1.7,0).rotateZ(.12),[.5,.38,.3]),b1=paint(new THREE.CylinderGeometry(.08,.14,2.6,6).translate(0,1.3,0).rotateZ(.7).translate(.4,3.2,0),[.5,.38,.3]),b2=paint(new THREE.CylinderGeometry(.08,.14,2.6,6).translate(0,1.3,0).rotateZ(-.8).translate(.3,3.1,0),[.5,.38,.3]);
  const cs=[[0,4.9,0,3.4],[2,4.6,.6,2.2],[-1.8,4.7,-.4,2.4],[.6,5.1,-1.4,2],[-.4,4.8,1.6,2]].map(([x,y,z,r])=>paint(new THREE.IcosahedronGeometry(r,1).scale(1,.24,1).translate(x,y,z),[.75+.1*rnd(),.85,.6]));return mergeGeometries([tr,b1,b2,...cs]);})();
 const AC=[];const acAt=(x,z,s)=>{if(!clearC(x,z,5)||wD(x,z)<1.5||trD(x,z)<5||Math.hypot(x-BAO[0],z-BAO[1])<12||nearCam(x,z))return;AC.push([x,hgt(x,z)-.1,z,s,R(0,6),[0x7a9a44,0x6a8a3a,0x8aa84c,0x9aa050][Math.floor(R(0,4))],R(.85,1.15)]);};
 for(let i=0;i<70;i++)acAt(R(-120,120),R(-120,120),R(.9,1.5));for(let i=0;i<300;i++){const a=R(0,6.283),r=R(120,480);acAt(Math.cos(a)*r,Math.sin(a)*r,R(1,1.6));}
 for(const[x,z,s]of[[-12,-34,1.6],[22,-30,1.4],[-48,-18,1.3],[38,30,1.5],[-8,30,1.3]])acAt(x,z,s);
 scatInk(P,acG,LM(0xffffff,{vertexColors:true,map:rep(TX.leaf,2,2)}),AC.length,i=>AC[i]);
 // ---------- termite mounds ----------
 const moG=mergeGeometries([new THREE.LatheGeometry([[0,0],[1.3,0],[1.2,.6],[.8,1.6],[.6,2.6],[.35,3.6],[0,4]].map(q=>new THREE.Vector2(...q)),12).toNonIndexed(),new THREE.LatheGeometry([[0,0],[.7,0],[.5,.8],[.3,1.7],[0,2.1]].map(q=>new THREE.Vector2(...q)),10).translate(.9,0,.3).toNonIndexed(),new THREE.LatheGeometry([[0,0],[.5,0],[.35,.6],[0,1.3]].map(q=>new THREE.Vector2(...q)),9).translate(-.7,0,-.5).toNonIndexed()].map(g=>{for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);const p=g.attributes.position;for(let i=0;i<p.count;i++){const f=1+.12*Math.sin(p.getY(i)*5+p.getX(i)*3)*Math.sin(p.getZ(i)*4);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f);}g.computeVertexNormals();return g;}));
 const MO=[[10,hgt(10,18)-.1,18,1.15,.4,0xc8784a,1.2]];for(let i=0;i<70;i++){const x=R(-200,200),z=R(-200,200);if(!clearC(x,z,3)||wD(x,z)<1.6||trD(x,z)<4||nearCam(x,z))continue;MO.push([x,hgt(x,z)-.1,z,R(.6,1.2),R(0,6),[0xc8784a,0xb86a3e,0xd08850][Math.floor(R(0,3))],R(.7,1.3)]);}
 scatInk(P,moG,LM(0xffffff,{map:rep(earthTx,2,2)}),MO.length,i=>MO[i]);
 // ---------- expedition truck ----------
 {const t=new Bld(),body=GL(0x8a8a5a,.35,.15),dk=GL(0x2a2c2e,.45,.4),tyre=LM(0x242426),chr=GL(0xd8dce0,.2,.85),gl=GL(0x2a3a4a,.08,.3),can=GL(0xc8402a,.4,.2),canv=LM(0xd8c8a0);
  t.box(1.9,1,4.6,body,[0,1.1,0]);t.box(1.85,.9,2.2,body,[0,2.05,-.6]);t.box(1.7,.75,1.5,body,[0,1.95,1.7]);t.box(1.86,.5,.8,gl,[0,2.2,.5],[-.25,0,0]);for(const s of[-1,1]){t.box(.05,.5,1.8,gl,[s*.93,2.15,-.6]);t.box(.05,.06,4.6,GL(0xd8c070,.3,.2),[s*.96,1.4,0]);}
  t.box(1.9,.35,.12,chr,[0,.75,2.34]);for(const s of[-1,1]){t.cyl(.14,.14,.06,GL(0xfff6d8,.1,.2,{emissive:0xfff0c0,emissiveIntensity:.25}),[s*.62,1.2,2.33],[PI/2,0,0],14);t.box(.06,.9,.06,chr,[s*.7,1,2.5]);}t.box(1.6,.06,.06,chr,[0,1.4,2.5]);t.box(1.6,.06,.06,chr,[0,.75,2.5]);
  t.cyl(.07,.07,1.6,dk,[.98,2.2,1.6]);t.box(.16,.16,.16,dk,[.98,3,1.6]);
  t.box(1.9,.06,2.8,dk,[0,2.55,-.7]);for(const s of[-1,1])t.box(.05,.25,2.8,dk,[s*.93,2.7,-.7]);for(let k=0;k<4;k++)t.box(.45,.5,.22,can,[-.6+k*.4,2.84,-1.6]);t.box(1.2,.4,.8,canv,[.1,2.8,-.4]);t.cyl(.12,.12,1.5,LM(0x3a6a4a),[0,2.72,.4],[0,0,PI/2],10);
  for(const[x,z]of[[-.98,1.5],[.98,1.5],[-.98,-1.4],[.98,-1.4]]){t.cyl(.47,.47,.36,tyre,[x,.47,z],[0,0,PI/2],20);t.cyl(.26,.26,.38,GL(0xe8e0c8,.3,.3),[x,.47,z],[0,0,PI/2],14);}
  t.cyl(.45,.45,.3,tyre,[0,1.75,2.15],[PI/2,0,0],20);t.cyl(.22,.22,.32,GL(0xe8e0c8,.3,.3),[0,1.75,2.15],[PI/2,0,0],12);t.box(1.7,.6,.08,dk,[0,1.2,-2.32]);
  const g=t.done(P,INK1);g.position.set(TRK[0],hgt(TRK[0],TRK[1])+.02,TRK[1]);g.rotation.y=PI+.18;}
 // camp chairs + cool box beside the truck
 {const c=new Bld(),fr2=GL(0x3a3a40,.4,.6),cv=LM(0x2f7a8a);for(const[x,z]of[[TRK[0]-2.4,10.6],[TRK[0]-2.6,12.4]]){const y=hgt(x,z);c.box(.55,.05,.5,cv,[x,y+.45,z]);c.box(.55,.55,.05,cv,[x+.27,y+.7,z],[0,PI/2,.2]);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])c.cyl(.02,.02,.5,fr2,[x+a*.25,y+.22,z+b*.22],null,5);}
  c.box(.7,.45,.45,GL(0xe8e4dc,.3),[TRK[0]-2.2,hgt(TRK[0]-2.2,8.8)+.22,8.8]);c.box(.72,.1,.47,GL(0x2f6aa8,.3),[TRK[0]-2.2,hgt(TRK[0]-2.2,8.8)+.47,8.8]);c.done(P,INK1);}
 // ---------- animals (ink-outline style) ----------
 const AN=[];const giraffe=(x,z,ry,s=1)=>{const b=new Bld(),gm=LM(0xffffff,{map:girTx}),dkM=LM(0x4a3020),hm=LM(0xffffff,{map:rep(girTx,.5,.5)});const y=hgt(x,z);
  b.sph(.85,gm,[0,3.05,0],[1.45,.82,.7]);for(const[a,c]of[[.75,.3],[.75,-.3],[-.75,.28],[-.75,-.28]]){b.cyl(.07,.1,2.6,hm,[a,1.4,c],null,8);b.cyl(.09,.08,.12,dkM,[a,.06,c],null,8);}b.cyl(.03,.03,1.2,dkM,[-1.25,2.6,0],[0,0,-.3],5);b.sph(.08,dkM,[-1.45,2.05,0],[1,2,1]);
  const g=b.done(P,INK1);g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);const pv=G(g,[.95,3.25,0]),n=new Bld();n.a(new THREE.CylinderGeometry(.13,.22,2.8,10).translate(0,1.4,0),gm,[0,0,0],[0,0,-.42]);const hx=Math.sin(.42)*2.8,hy=Math.cos(.42)*2.8;
  n.sph(.24,hm,[hx+.2,hy+.05,0],[1.7,.75,.75]);for(const sd of[-1,1]){n.cyl(.025,.03,.3,dkM,[hx+.05,hy+.38,sd*.1],null,6);n.sph(.045,dkM,[hx+.05,hy+.54,sd*.1]);n.sph(.035,LM(0x111111),[hx+.28,hy+.14,sd*.16]);n.sph(.08,hm,[hx-.1,hy+.2,sd*.2],[1.5,.6,.6]);}n.box(.06,1.6,.04,dkM,[.65,1.3,0],[0,0,-.42]);
  n.done(pv,INK1);AN.push(['g',pv,R(0,6)]);};
 const zebra=(x,z,ry,drink)=>{const b=new Bld(),zm=LM(0xffffff,{map:rep(zebTx,2,1)}),dkM=LM(0x1c1a1a);const y=hgt(x,z);b.sph(.55,zm,[0,1.15,0],[1.55,.85,.68]);for(const[a,c]of[[.55,.2],[.55,-.2],[-.55,.2],[-.55,-.2]]){b.cyl(.05,.07,1,zm,[a,.5,c],null,8);b.cyl(.06,.06,.08,dkM,[a,.04,c],null,8);}b.cyl(.025,.025,.6,dkM,[-.9,1,0],[0,0,-.5],5);
  const g=b.done(P,INK1);g.position.set(x,y,z);g.rotation.y=ry;const pv=G(g,[.68,1.3,0]),n=new Bld();n.a(new THREE.CylinderGeometry(.14,.22,.8,10).translate(0,.4,0),zm,[0,0,0],[0,0,-.6]);n.box(.06,.75,.08,dkM,[.18,.48,0],[0,0,-.6]);
  n.sph(.15,zm,[.58,.62,0],[2,.9,.85]);n.sph(.09,dkM,[.82,.55,0],[1,1,1]);for(const sd of[-1,1]){n.a(new THREE.ConeGeometry(.05,.18,6),zm,[.48,.84,sd*.07],[sd*.3,0,0]);n.sph(.025,LM(0x111111),[.6,.7,sd*.12]);}n.done(pv,INK1);AN.push([drink?'zd':'z',pv,R(0,6)]);};
 const eleph=(x,z,ry,s=1)=>{const b=new Bld(),em=LM(0x9a928a,{map:rep(barkTx,2,1)}),tk=LM(0xfaf4e6);const y=hgt(x,z);b.sph(1.5,em,[0,2.4,0],[1.35,1,.9]);for(const[a,c]of[[.95,.6],[.95,-.6],[-.95,.6],[-.95,-.6]])b.cyl(.38,.42,2,em,[a,1,c],null,12);b.sph(.95,em,[1.9,2.8,0],[1,1,.9]);
  b.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[2.6,2.7,0],[3.05,2.1,0],[3.1,1.2,0],[3.25,.5,0]].map(q=>new THREE.Vector3(...q))),16,.2,8),em);for(const sd of[-1,1]){b.a(new THREE.ConeGeometry(.08,.8,8).rotateZ(-2),tk,[2.65,2.2,sd*.32]);b.sph(.06,LM(0x111111),[2.5,3.05,sd*.6]);}b.cyl(.04,.03,1.1,em,[-2,2,0],[0,0,-.4],6);
  const g=b.done(P,INK1);g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);for(const sd of[-1,1]){const pv=G(g,[1.55,3,sd*.75]),e=new Bld();e.sph(1,em,[-.3,-.2,sd*.15],[.75,1,.18]);e.done(pv,INK1);AN.push(['e',pv,R(0,6),sd]);}};
 giraffe(13,-1,-2.6,1);giraffe(17,-7,-2.9,.95);giraffe(30,-38,2,1.05);
 [[-6,.5,-1.6,1],[-2,1.3,-1.7,1],[3,1.5,-1.4,1],[7,.8,-1.2,0],[-9,-1.5,-1.1,1],[10,-2.5,-2.4,1],[-4,4,-2,0],[6,5,-1.9,0]].forEach(([x,z,ry,d])=>{const a=Math.atan2(W[1]-z,W[0]-x);zebra(x,z+(d?0:0),-a,d);});
 eleph(7,-28,2.2,1);eleph(12,-31,2.4,1.08);eleph(3.5,-27,2,.55);
 // ---------- tall golden grass (sways) ----------
 const grG=mergeGeometries(Array.from({length:9},(_,k)=>{const a=k*.75+R(0,.4),r=R(.03,.22),h=R(.5,1),ln=R(-.25,.25);return paint(new THREE.ConeGeometry(.03,h,3).translate(0,h/2,0).rotateZ(ln).rotateX(R(-.25,.25)).translate(Math.cos(a)*r,0,Math.sin(a)*r),[1,1,1]);}));
 const grM=swayM({vertexColors:true});const GR=[];const GC=[0xf4d88a,0xe8c878,0xdcc070,0xf8e4a8,0xd0b060];
 for(let i=0;i<90000&&GR.length<42000;i++){const r=Math.pow(rnd(),.75)*170,a=R(0,6.283),x=Math.cos(a)*r,z=Math.sin(a)*r;if(wD(x,z)<1.25||trD(x,z)<2.8||nearCam(x,z)||Math.hypot(x-TRK[0],z-TRK[1])<4.5||Math.hypot(x-BAO[0],z-BAO[1])<5)continue;if(!clearC(x,z,1.2)&&rnd()<.85)continue;const nc=LOWC.reduce((m,p)=>Math.min(m,Math.hypot(x-p[0],z-p[2])),99);GR.push([x,hgt(x,z),z,R(.8,1.3)*cl(nc/9,.45,1),R(0,6),GC[Math.floor(R(0,5))],R(.8,1.3)]);}
 for(let i=0;i<6000;i++){const a=R(0,6.283),r=R(170,420),x=Math.cos(a)*r,z=Math.sin(a)*r;GR.push([x,hgt(x,z),z,R(1.4,2.2),R(0,6),GC[i%5],R(.8,1.1)]);}
 scat(P,grG,grM,GR.length,i=>GR[i],0);
 grass(P,9000,[-60,60,-60,60],hgt,()=>[0xc8a050,0xb8944a,0xd8b060][Math.floor(R(0,3))],{skip:(x,z)=>wD(x,z)<1.05||nearCam(x,z)});
 scatInk(P,rockG[1],rockM,160,()=>{const x=R(-90,90),z=R(-90,90);if(!clearC(x,z,1.5)||wD(x,z)<1.05)return null;return[x,hgt(x,z)-.08,z,R(.25,.8),R(0,6),[0xc8a888,0xb89878,0xd8b898][Math.floor(R(0,3))],R(.6,.9)];});
 // reeds + hoof-print mud at the water
 scat(P,new THREE.CylinderGeometry(.012,.03,1.2,4).translate(0,.6,0),swayM({}),500,i=>{const a=R(0,6.283),r=R(.9,1.12),x=W[0]+Math.cos(a)*16*r,z=W[1]+Math.sin(a)*11*r;if(nearCam(x,z)||!clearC(x,z,1.2)||Math.cos(a)>.3)return null;return[x,hgt(x,z),z,R(.7,1.3),R(0,6),[0x7aa040,0x9ab050][i%2],1,R(-.2,.2),R(-.2,.2)];},0);
 scat(P,new THREE.CircleGeometry(.09,7).rotateX(-PI/2),LM(0x4a3422),500,()=>{const a=R(0,6.283),r=R(.95,1.15),x=W[0]+Math.cos(a)*16*r,z=W[1]+Math.sin(a)*11*r;return[x,hgt(x,z)+.02,z,R(.8,1.3),0,0xffffff];},0);
 {const TG=[],TP=[];for(let z=-200;z<200;z+=.35){const x=lx(z)+R(-.3,.3);if(!nearCam(x,z))TG.push([x,hgt(x,z),z,R(.35,.7),R(0,6),GC[Math.floor(R(0,5))],R(.6,1)]);for(const sd of[-1,1])if(rnd()<.5){const xx=lx(z)+sd*R(.6,1.9);TP.push([xx,hgt(xx,z)-.03,z,R(.05,.14),R(0,6),[0xc8a888,0xa88868,0xd8b898][Math.floor(R(0,3))],R(.5,.8)]);}}
  scat(P,grG,grM,TG.length,i=>TG[i],0);scat(P,rockG[2],rockM,TP.length,i=>TP[i],0);}
 // ---------- far storm: slate towers, anvil, rain veil, lightning ----------
 const SC=[520,0,-150],stM=LM(0x5a6278,{fog:false,emissive:0x8090c0,emissiveIntensity:0}),stL=LM(0x8a8498,{fog:false,emissive:0x8090c0,emissiveIntensity:0});
 {const g=G(P,SC);for(let i=0;i<26;i++){const y=R(48,125),r=R(22,46)*(1-(y-48)/220),m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,2),y>90?stL:stM);m.position.set(R(-70,70)*(1.1-(y-48)/160),y,R(-90,90)*(1.1-(y-48)/160));m.scale.y=R(.7,.9);g.add(m);}
  for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(R(40,60),2),stL);m.position.set(R(-80,80),R(138,150),R(-110,110));m.scale.set(1.8,.28,1.5);g.add(m);}
  for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(R(35,55),2),stM);m.position.set(R(-90,90),R(44,52),R(-100,100));m.scale.set(1.4,.3,1.4);g.add(m);}
  const veilTx=ctex(256,128,(x,w,h)=>{for(let i=0;i<160;i++){const a=rnd()*w;const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.75,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');x.strokeStyle=gr;x.lineWidth=R(2,7);x.globalAlpha=R(.25,.7);x.beginPath();x.moveTo(a,0);x.lineTo(a-14,h);x.stroke();}},[6,1]);
  for(const[dx,dz,r]of[[-10,-20,48],[25,30,40],[-30,40,30]]){const v=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.15,50,32,1,true),new THREE.MeshBasicMaterial({map:veilTx,color:0x55607a,transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide,fog:false}));v.position.set(dx,24,dz);g.add(v);}
  S._bolts=[[-20,-10],[18,25]].map(([dx,dz])=>{const pts=[];let px=dx,pz=dz;for(let k=0;k<=9;k++){pts.push(new THREE.Vector3(px,46-k*5.1,pz));px+=R(-4,4);pz+=R(-3,3);}const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',0),40,.7,5),new THREE.MeshBasicMaterial({color:0xeef0ff,transparent:true,opacity:0,fog:false,blending:THREE.AdditiveBlending,depthWrite:false}));g.add(m);return m;});}
 // ---------- foreground near every ground cam ----------
 {const A=[],B=[],C=[];for(const[k,c]of Object.entries(cams)){if(k==='stormWide')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=Math.max(.7,p[1]-hgt(p[0],p[2]));if(h>6)continue;
  for(const m of[1.1,1.45,1.9,2.5,3.2])for(const sd of[-1,1]){const d=h/.42*m,lat=sd*d*R(.14,.32),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat;if(wD(x,z)<1.1||trD(x,z)<1.9&&k!=='trackWalk'||trD(x,z)<2.6&&k==='trackWalk')continue;const y=hgt(x,z),sc=d*.06;
   for(let q=0;q<7;q++)A.push([x+R(-1,1)*sc*7,y,z+R(-1,1)*sc*7,R(.45,.8)*cl(d*.3,.3,1.1),R(0,6),GC[q%5],R(.9,1.2)]);
   if(rnd()<.45)B.push([x+R(-.5,.5),y-.06,z+R(-.5,.5),sc*R(1.2,2.2),R(0,6),[0xc8a888,0xb08a6a][Math.floor(R(0,2))],R(.5,.8)]);if(rnd()<.3)C.push([x,y,z,R(.8,1.3),0,[0xffffff,0xf0e8d8][Math.floor(R(0,2))]]);}}}
  scat(P,grG,grM,A.length,i=>A[i],0);if(B.length)scatInk(P,rockG[1],rockM,B.length,i=>B[i]);if(C.length)scat(P,flowerG,flowerM,C.length,i=>C[i],0);}
 // ---------- life ----------
 const vult=birds(P,6,[10,0,-20],45,38,0x2a2220,2),flock=birds(P,14,[-40,0,20],60,14,0x3a2a2a,1.1),far=birds(P,10,[120,0,-60],90,30,0x3a3440,1.3);
 const flash=t=>{const u=fr(t/4.7),v=fr(t/6.3+.4);return(u<.025||(u>.06&&u<.08)?1:0)+(v<.02||(v>.05&&v<.065)?1:0);};
 S.tick=t=>{swayU.value=t;vult(t);flock(t);far(t);const f=Math.min(1,flash(t));stM.emissiveIntensity=f*.6;stL.emissiveIntensity=f*.5;S._bolts.forEach((b,i)=>b.material.opacity=(i?fr(t/6.3+.4)<.07:fr(t/4.7)<.085)?f:0);
  AN.forEach(([k,pv,ph,sd])=>{if(k==='g')pv.rotation.z=.08*Math.sin(t*.6+ph);else if(k==='zd')pv.rotation.z=-.85-.08*Math.sin(t*1.5+ph);else if(k==='z')pv.rotation.z=.1*Math.sin(t*.7+ph)-.05;else pv.rotation.y=sd*(.25+.25*Math.sin(t*2.2+ph));});};
 S.spots={waterEdge:[-14,hgt(-14,-6),-6],truck:[TRK[0]-2.5,hgt(TRK[0]-2.5,12),12],baobab:[-25,hgt(-25,9),9],mound:[7,hgt(7,21),21],track:[lx(36),hgt(lx(36),36),36],herd:[-2,hgt(-2,-30),-30],acaciaShade:[-12,hgt(-12,-31),-31]};
 S.cams=cams;
 S.orbit={c:[0,3,-6],r:58,h:22};
});
