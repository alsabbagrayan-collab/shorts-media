// ===== RAILYARD: golden sunset over a steam-age engine yard. Brick roundhouse with arched doors around a turning turntable, fan of tracks, water tower, coal stage, signal gantry and box, a glossy green-and-black loco shunting in clouds of steam, wagons, weeds and wildflowers between the rails, telegraph poles to the hills, a small town on the hill in warm haze.
defSet('railyard',{title:'Railyard',desc:'Golden sunset in a steam-age engine yard: brick roundhouse with arched doors around a turning turntable, a fan of tracks, water tower and water crane, coal stage, signal gantry and signal box, a glossy green-and-black steam loco shunting in steam, coal wagons and vans, weeds and wildflowers between the rails, telegraph poles running to violet hills, a small brick town with a church spire on the hill.',
 pal:['#f29a3a sunset orange','#1c1a1e soot black','#1f6e3c engine green','#e8b23a brass','#b8321e wheel red'],
 mood:{sun:0xffb468,si:3.0,sd:[.62,.2,-.76],h:1.3,hc:0xffd6b0,hg:0x8a6a4a,fog:0xf0b080,fn:90,ff:560,tint:[1.06,.99,.9],ink:.9,css:'saturate(1.26) contrast(1.08) brightness(1.03)',warm:'rgba(255,150,60,.15)',leak:1,rays:.9},
 sky:{top:0x3c5aa6,mid:0xe8986a,hor:0xffcf8a,sun:[.62,.2,-.76],sunC:0xf09a48,sunSize:1.4,glow:.85,cl:{c:0xffe0c0,shade:0x9a6a86,cover:.4,cover2:.32,speed:.8,scale:1.2,soft:.2},
  ranges:[{c:0x8a6c9a,h:46,r:650,rough:.6},{c:0x7a6488,h:30,r:585,rough:.9}]},
 weather:'dust',wx:{n:600,c:0xffd49a,s:.045}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const TT=[-34,-6],TTR=9.6,PIT=-1.05,TWN=[-62,-150];
 // ---------- occupancy grid (track beds = 1, buildings/props = 2) ----------
 const GW=.5,GX0=-140,GZ0=-200,GNX=560,GNZ=800,OCC=new Uint8Array(GNX*GNZ);
 const occ=(x,z,v,r)=>{const i0=Math.floor((x-r-GX0)/GW),i1=Math.floor((x+r-GX0)/GW),j0=Math.floor((z-r-GZ0)/GW),j1=Math.floor((z+r-GZ0)/GW);for(let i=Math.max(0,i0);i<=Math.min(GNX-1,i1);i++)for(let j=Math.max(0,j0);j<=Math.min(GNZ-1,j1);j++){if(Math.hypot(GX0+(i+.5)*GW-x,GZ0+(j+.5)*GW-z)<=r)OCC[i+j*GNX]|=v;}};
 const occR=(x0,x1,z0,z1,v=2)=>{for(let x=x0;x<=x1;x+=.5)for(let z=z0;z<=z1;z+=.5)occ(x,z,v,.4);};
 const isOcc=(x,z,m=255)=>{const i=Math.floor((x-GX0)/GW),j=Math.floor((z-GZ0)/GW);return i>=0&&j>=0&&i<GNX&&j<GNZ&&(OCC[i+j*GNX]&m);};
 // ---------- materials ----------
 const C={black:GL(0x1b1d22,.3,.35),iron:GL(0x3a3d44,.45,.5),brass:GL(0xf0b429,.18,.85),copper:GL(0xd8743a,.2,.8),red:GL(0xc0221a,.3),steel:GL(0xc8ced6,.25,.8),gold:LM(0xf2c84b),lamp:new THREE.MeshBasicMaterial({color:0xfff2c0}),coal:LM(0x18181b),wood:LM(0xffffff,{map:TX.wood}),dark:LM(0x2b2724)};
 const plankT=ctex(256,256,(x,w,h)=>{x.fillStyle='#e8e2d8';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){const v=R(.86,1.04);x.fillStyle=`rgb(${232*v|0},${226*v|0},${216*v|0})`;x.fillRect(0,i*32+1,w,30);x.fillStyle='rgba(40,30,20,.5)';x.fillRect(0,i*32,w,2);}for(let i=0;i<300;i++){x.fillStyle=`rgba(60,50,40,${R(.04,.12)})`;x.fillRect(rnd()*w,rnd()*h,R(6,40),1);}},[1,1]);
 const brickM=LM(0xffffff,{map:rep(TX.brick,.4,.4)}),stoneM=LM(0xffffff,{map:TX.stone}),slateM=LM(0xc8c8d4,{map:rep(TX.tiles,.3,.3)}),trimM=LM(0xf0dcb8),darkM=LM(0x17120e),greenD=GL(0x1f5a36,.4,.05,{map:rep(plankT,.5,.5)});
 const wb=(w,h,d,s=2.5)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*D[f][0]/s,uv.getY(i)*D[f][1]/s);}return g;},brickB=LM(0xffffff,{map:rep(TX.brick,1,1)});
 const steelM=GL(0xb8bcc4,.25,.85),ironM=GL(0x2a2e34,.42,.5),sleeperM=LM(0xffffff,{map:TX.wood}),wdM=LM(0xc09a70,{map:TX.wood});
 // ---------- instancing with free scale: L=[x,y,z,sx,sy,sz,ry,col] ----------
 const inst=(geo,mat,L,ink,sh=1)=>{if(!L.length)return;const mk=m=>{const im=new THREE.InstancedMesh(geo,m,L.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),c=new THREE.Color();L.forEach((r,i)=>{e.set(0,r[6]||0,0);q.setFromEuler(e);M.compose(new THREE.Vector3(r[0],r[1],r[2]),q,new THREE.Vector3(r[3],r[4],r[5]));im.setMatrixAt(i,M);im.setColorAt(i,c.setHex(r[7]??0xffffff));});im.castShadow=!!sh;im.receiveShadow=true;P.add(im);return im;};mk(mat);if(ink)mk(ink).castShadow=false;};
 // ---------- tracks ----------
 const SLP=[],RAIL=[],CHR=[],BEDS=[];
 const track=(pts,o={})=>{const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'catmullrom',.5),L=cv.getLength(),n=Math.max(2,Math.ceil(L/1.4)),Q=cv.getSpacedPoints(n);
  const ns=Math.floor(L/.72);for(let i=0;i<=ns;i++){const u=i/ns,p=cv.getPointAt(u),tg=cv.getTangentAt(u),ry=Math.atan2(tg.x,tg.z)+R(-.03,.03);SLP.push([p.x,.1,p.z,1,1,1,ry,[0x6a5242,0x5a4636,0x76604a][i%3]]);for(const s of[-.72,.72])CHR.push([p.x+Math.cos(ry)*s,.2,p.z-Math.sin(ry)*s,1,1,1,ry,0xffffff]);if(Math.abs(p.z)<200)occ(p.x,p.z,1,1.9);}
  for(let i=0;i<n;i++){const a=Q[i],b=Q[i+1],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),ry=Math.atan2(dx,dz);for(const s of[-.72,.72])RAIL.push([(a.x+b.x)/2+Math.cos(ry)*s,.25,(a.z+b.z)/2-Math.sin(ry)*s,1,1,l+.02,ry,0xffffff]);}
  if(!o.nobed)BEDS.push(Q);return cv;};
 // main line to the horizon both ways, yard roads, turntable lead, stall roads, stubs
 track([[0,-430],[0,430]]);
 track([[4.6,-62],[4.6,48],[3.9,60],[1.6,72],[0,84],[0,90]]);
 track([[9.2,-44],[9.2,36],[8.4,48],[6.2,58],[4.6,66],[4.6,70]]);
 const LEAD=track([[TT[0]+TTR+.1,TT[1]],[-18,-6],[-9,.5],[-3,12],[-.6,24],[0,34],[0,38]]);
 const RH0=18,RH1=32,RHH=8.4,NS=7,DA=.3,A0=PI-DA*NS/2;const pol=(a,r)=>[TT[0]+Math.cos(a)*r,TT[1]+Math.sin(a)*r];
 for(let k=0;k<NS;k++){const a=A0+(k+.5)*DA;track([pol(a,TTR+.15),pol(a,RH0-.25)]);}
 for(const a of[1.3,-1.3])track([pol(a,TTR+.15),pol(a,TTR+11)]);
 // ballast beds: crowned ribbons with shoulders
 {const pos=[],uv=[],idx=[];let base=0;const prof=[[-1.8,.02],[-1.3,.17],[1.3,.17],[1.8,.02]];for(const Q of BEDS){let acc=0;for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[Math.min(i+1,Q.length-1)],o=Q[Math.max(i-1,0)],dx=q.x-o.x,dz=q.z-o.z,l=Math.hypot(dx,dz)||1,nx=dz/l,nzz=-dx/l;if(i)acc+=Math.hypot(p.x-Q[i-1].x,p.z-Q[i-1].z);
   for(let k=0;k<4;k++){pos.push(p.x+nx*prof[k][0],prof[k][1],p.z+nzz*prof[k][0]);uv.push(k/3*1.3,acc/2.6);}if(i){const b0=base+(i-1)*4,b1=base+i*4;for(let k=0;k<3;k++)idx.push(b0+k,b1+k,b0+k+1,b0+k+1,b1+k,b1+k+1);}}base+=Q.length*4;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=add(P,g,LM(0xd8ccbc,{map:rep(TX.ballast,1,1)}));m.castShadow=false;}
 const railG=mergeGeometries([new THREE.BoxGeometry(.075,.05,1).translate(0,.055,0),new THREE.BoxGeometry(.03,.09,1),new THREE.BoxGeometry(.14,.025,1).translate(0,-.06,0)]);
 inst(railG,steelM,RAIL,INK1,0);inst(new THREE.BoxGeometry(2.5,.14,.26),sleeperM,SLP,null);inst(new THREE.BoxGeometry(.2,.08,.3),ironM,CHR,null,0);
 // ---------- ground ----------
 const hgt=(x,z)=>{const dT=Math.hypot(x-TT[0],z-TT[1]);if(dT<TTR)return PIT;const q=Math.max(Math.abs(x+8)-62,Math.abs(z)-115,0),cor=ss(28,62,Math.abs(x));
  let y=q>0?0:.03*nz(x*4,z*4,2);if(isOcc(x,z,1))y=-.03;y+=ss(0,80,q)*(9+6*nz(x*.6,z*.6,1.2))*cor;y+=ss(140,460,Math.hypot(x,z))*(26+16*nz(x*.25,z*.25,.7))*cor;
  y+=17*Math.exp(-((x-TWN[0])**2+(z-TWN[1])**2)/2600)*ss(12,34,Math.abs(x));return y;};
 const gcol=(x,z,y,s)=>{const dT=Math.hypot(x-TT[0],z-TT[1]);if(dT<TTR+.2)return 0x3e362e;if(isOcc(x,z,1))return 0x6a6058;const m=nz(x*3,z*3,3);
  if(dT<RH0+3)return m>.2?0x6e6254:0x7d705e;if(Math.abs(x-4)<24&&Math.abs(z)<100)return m>.5?0x8e8a52:m>-.2?0x9c9a5a:0x857a60;
  if(s>.35)return 0x8a8a5a;const m2=nz(x*.8,z*.8,1);return m2>.5?0xc0b060:m2>0?0x93b04e:m2>-.5?0x7ea646:0xa8b85a;};
 const fT=(o)=>{const n=o.n||380,A=o.A||560,k=o.k||7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+(o.cx||0),z=f(p.getZ(i))+(o.cz||0);p.setXYZ(i,x,o.h(x,z),z);uv.setXY(i,x/o.ts,z/o.ts);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.94+.12*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=o.tex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;return m;};
 // ---------- cameras (props keep clear of their sight lines) ----------
 const cams={
  locoLow:[[2.8,.5,12],[2.8,.6,8],[0,1.5,0],[0,1.8,-4],40,16],
  wagonGlide:[[6.9,1.8,-40],[6.9,2,-22],[4.6,1.7,-14],[4.6,1.9,0],44,14],
  roundhousePush:[[-13,2.2,-1],[-19.5,2.4,-3],[-40,4.2,-7],[-42,4.4,-7.4],42,12],
  craneUp:[[3,1.0,22],[4.5,12,31],[0,2,8],[-18,1,-10],46,10],
  gantryWalk:[[-2.9,1.65,64],[-2.9,1.7,46],[0,2.6,20],[0,2.8,2],46,12],
  coalStage:[[21,3,3],[20,3.4,-3],[13,3.6,-16],[12.6,3.8,-23],42,12],
  turntableHigh:[[-19,9,12],[-21,11.5,8],[TT[0],-.6,TT[1]],[TT[0],-.2,TT[1]],44,10],
  sunsetLine:[[2.3,1.2,44],[2.3,1.3,34],[-6,4,-120],[-8,6,-140],42,10],
  skyWide:[[48,34,64],[36,40,58],[-12,0,-14],[-14,0,-16],46,8]};
 const KEEP=[];for(const c of Object.values(cams))if(c[0][1]<15)for(let u=0;u<=1.001;u+=.25){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,80);KEEP.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const clearC=(x,z,r=3)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 // ---------- locomotive (green & black, brass, red wheels) ----------
 const wheelG=(r,col,sp=12,w=.13)=>{const b=new Bld();b.cyl(r,r,w,C.iron,[0,0,0],[0,0,PI/2],36,true);b.tor(r-.03,.055,C.steel,[w/2,0,0],[0,PI/2,0]);b.tor(r-.12,.05,col,[w/2-.02,0,0],[0,PI/2,0]);b.cyl(.15,.15,w+.1,col,[0,0,0],[0,0,PI/2]);b.cyl(.06,.06,w+.2,C.brass,[0,0,0],[0,0,PI/2]);
  for(let i=0;i<sp;i++){const a=i/sp*2*PI;b.box(.06,r-.15,.06,col,[w/2-.04,Math.cos(a)*r/2,Math.sin(a)*r/2],[a,0,0]);}b.box(.08,.34,.26,col,[w/2,-r*.62,0]);return b.geos();};
 const mk=(par,geos)=>{const g=G(par);for(const[ge,m]of geos){add(g,ge,m);g.add(new THREE.Mesh(ge,INK1));}return g;};
 const WBig=wheelG(.86,C.red,14),WSm=wheelG(.46,C.red,9);
 const loco=(par,main,band)=>{const g=G(par),b=new Bld(),W=[];const bx=(rt,rb,h,m,y,z,seg=32)=>b.cyl(rt,rb,h,m,[0,y,z],[PI/2,0,0],seg);
  b.box(1.5,.4,7.2,C.black,[0,1.15,0]);b.box(2.5,.1,7.3,C.black,[0,1.5,0]);for(const s of[-1,1])b.box(.04,.1,7.3,band,[s*1.26,1.5,0]);
  bx(.78,.78,4.4,main,2.4,.6);for(const z of[-1.2,-.2,.9,1.9])bx(.8,.8,.1,C.brass,2.4,z);bx(.83,.83,1.0,C.black,2.4,3.2);bx(.86,.86,.08,C.brass,2.4,2.7);
  bx(.68,.74,.14,C.iron,2.4,3.75);bx(.1,.1,.14,C.steel,2.4,3.86);b.box(.62,.05,.05,C.steel,[0,2.4,3.92],[0,0,.6]);for(let i=0;i<14;i++){const a=i/14*2*PI;b.sph(.03,C.steel,[Math.cos(a)*.76,2.4+Math.sin(a)*.76,3.71]);}
  b.lat([[.34,0],[.26,.12],[.23,.75],[.3,.8],[.36,.86],[.36,.98],[.28,1.02]],C.black,[0,3.15,3.2]);b.lat([[.24,.72],[.31,.78],[.38,.86],[.38,1.0],[.29,1.05]],C.copper,[0,3.16,3.2]);
  b.lat([[.42,0],[.36,.1],[.34,.4],[.3,.58],[.18,.72],[0,.76]],C.brass,[0,3.1,1.1]);b.lat([[.3,0],[.22,.12],[.16,.5],[.2,.62],[.12,.66]],C.brass,[0,3.12,-.7]);b.cyl(.03,.03,.5,C.brass,[.3,3.4,-1.5]);b.sph(.06,C.brass,[.3,3.68,-1.5]);
  b.box(1.75,1.6,1.0,main,[0,2.35,-1.75]);b.cyl(.88,.88,1.0,main,[0,2.75,-1.75],[PI/2,0,0]);
  for(const s of[-1,1]){b.box(.08,1.05,1.7,main,[s*1.2,2.07,-2.95]);b.box(.1,.06,1.7,C.brass,[s*1.2,2.62,-2.95]);b.box(.1,1.2,.12,main,[s*1.2,3.1,-2.15]);b.box(.1,1.2,.1,main,[s*1.2,3.1,-3.75]);b.box(.02,.7,1.2,band,[s*1.25,2.05,-2.95]);b.box(.02,.6,1.1,main,[s*1.262,2.05,-2.95]);}
  b.box(2.4,1.2,.08,main,[0,3.1,-2.15]);for(const s of[-.7,.7]){b.cyl(.28,.28,.1,C.brass,[s,3.15,-2.1],[PI/2,0,0]);b.cyl(.22,.22,.12,C.lamp,[s,3.15,-2.1],[PI/2,0,0]);}
  b.a(new THREE.CylinderGeometry(2.6,2.6,1.95,24,1,false,-.5,1.0),C.black,[0,1.35,-2.95],[PI/2,PI,0]);b.a(new THREE.BoxGeometry(2.6,.1,1.95),C.black,[0,3.72,-2.95]);b.box(2.3,.1,1.8,C.wood,[0,1.55,-2.95]);b.box(1.5,1.5,.1,C.copper,[0,2.4,-2.3]);
  for(const s of[-1,1])for(const z of[-1.0,1.1]){b.a(new THREE.CylinderGeometry(.96,.96,.3,24,1,false,0,PI),main,[s*.98,1.45,z],[0,0,PI/2]);b.a(new THREE.TorusGeometry(.93,.045,6,24,PI),C.brass,[s*1.14,1.45,z],[0,PI/2,0]);}
  b.box(2.6,.5,.16,C.red,[0,1.2,3.7]);for(const s of[-1,1]){b.cyl(.1,.14,.4,C.black,[s*.85,1.2,3.95],[PI/2,0,0]);b.cyl(.27,.27,.08,C.steel,[s*.85,1.2,4.18],[PI/2,0,0],26);b.box(.28,.36,.26,C.brass,[s*.95,1.75,3.6]);b.cyl(.13,.13,.06,C.lamp,[s*.95,1.75,3.75],[PI/2,0,0]);b.box(.1,.5,.1,C.iron,[s*.72,.75,3.75]);
   b.cyl(.34,.34,1.1,main,[s*1.1,1.0,2.6],[PI/2,0,0]);b.cyl(.36,.36,.1,C.brass,[s*1.1,1.0,3.16],[PI/2,0,0]);}
  b.done(g,INK1,[C.lamp]);
  const wh=(list,geo)=>{for(const[x,z,r]of list){const w=mk(g,geo);w.position.set(x,r+.46,z);if(x<0)w.rotation.y=PI;w.r=r;w.s=x<0?-1:1;W.push(w);}};
  wh([[-.82,-1.0,.86],[.82,-1.0,.86],[-.82,1.1,.86],[.82,1.1,.86]],WBig);wh([[-.8,2.6,.46],[.8,2.6,.46],[-.8,-2.7,.46],[.8,-2.7,.46]],WSm);
  g.rods=[-1,1].map(s=>{const q=new Bld();q.box(.08,.14,2.4,C.steel,[0,0,0]);for(const z of[-1.05,1.05])q.cyl(.13,.13,.12,C.steel,[0,0,z],[0,0,PI/2]);const m=q.done(g);m.s=s;return m;});
  const tb=new Bld();tb.box(2.4,1.25,3.4,main,[0,2.1,-6]);tb.box(2.5,.1,3.5,band,[0,2.75,-6]);tb.box(2.2,.3,3.6,C.black,[0,1.3,-6]);for(const s of[-1,1]){tb.box(.02,.85,2.8,band,[s*1.21,2.1,-6]);tb.box(.02,.75,2.7,main,[s*1.222,2.1,-6]);}for(let i=0;i<60;i++)tb.a(new THREE.IcosahedronGeometry(R(.12,.26),0),C.coal,[R(-.95,.95),2.8+R(0,.28),-6+R(-1.4,1.4)],[R(0,6),R(0,6),0]);
  tb.done(g,INK1,[C.coal]);wh([[-.8,-4.9,.46],[.8,-4.9,.46],[-.8,-7.1,.46],[.8,-7.1,.46]],WSm);g.W=W;g.position.y=-.13;return g;};
 const roll=(g,d)=>{for(const w of g.W)w.rotation.x=w.s*d/w.r;const a=d/.86,y=Math.cos(a)*-.4,dz=Math.sin(a)*-.4;for(const r of g.rods){const q=r.s>0?[y,dz]:[-y,-dz];r.position.set(r.s*1.02,1.32+q[0],.05+q[1]);}};
 const star=loco(P,GL(0x1f6e3c,.24,.15),C.gold);const LZ=t=>2.2*Math.sin(t*.09);
 // ---------- wagons ----------
 const wag=(kind,col,x,z,ry=0)=>{const b=new Bld(),pm=GL(col,.42,.05,{map:plankT}),blk=C.black;b.box(2.1,.28,6.2,blk,[0,1.08,0]);
  for(const e of[-1,1]){b.box(2.5,.34,.16,pm,[0,1.08,e*3.12]);for(const s of[-.85,.85]){b.cyl(.09,.11,.4,C.iron,[s,1.08,e*3.35],[PI/2,0,0],10);b.cyl(.2,.2,.06,C.steel,[s,1.08,e*3.56],[PI/2,0,0],16);}b.box(.12,.12,.4,C.iron,[0,1.08,e*3.3]);}
  for(const az of[-1.7,1.7])for(const s of[-.72,.72]){b.cyl(.45,.45,.12,C.iron,[s,.78,az],[0,0,PI/2],24);b.tor(.4,.04,C.steel,[s+.07*Math.sign(s),.78,az],[0,PI/2,0]);b.cyl(.1,.1,.2,C.steel,[s*1.1,.78,az],[0,0,PI/2],10);b.box(.2,.3,.3,blk,[s*1.18,.98,az]);b.box(.08,.07,1.3,C.steel,[s*1.18,1.18,az]);}
  if(kind==='open'){b.box(2.4,.1,6,pm,[0,1.27,0]);for(const s of[-1,1]){b.box(.1,1.1,6,pm,[s*1.2,1.85,0]);b.box(2.4,1.1,.1,pm,[0,1.85,s*3]);for(const e of[-1,1])b.box(.14,1.14,.14,blk,[s*1.21,1.85,e*3.01]);for(const zz of[-1.5,-.55,.55,1.5])b.box(.04,1.1,.1,blk,[s*1.26,1.85,zz]);b.box(.04,.08,6,blk,[s*1.26,2.38,0]);}
   if(col!==0x6a6e74){b.box(2.2,.5,5.8,C.coal,[0,2.15,0]);for(let i=0;i<40;i++)b.a(new THREE.IcosahedronGeometry(R(.15,.3),0),C.coal,[R(-1,1),2.42+R(0,.22),R(-2.7,2.7)],[R(0,6),R(0,6),0]);}}
  else{const H=kind==='brake'?2:2.05,Lb=kind==='brake'?4:5.8;b.box(2.4,H,Lb,pm,[0,1.3+H/2,kind==='brake'?-.9:0]);b.a(new THREE.CylinderGeometry(3.2,3.2,Lb+.2,20,1,false,-.39,.78).rotateX(-PI/2),LM(0xe4ddd0),[0,1.3+H-2.95,kind==='brake'?-.9:0]);
   for(const s of[-1,1]){for(const e of[-1,1])b.box(.1,H,.12,blk,[s*1.22,1.3+H/2,(kind==='brake'?-.9:0)+e*Lb/2]);b.box(.06,.1,Lb,blk,[s*1.23,1.3+H*.5,kind==='brake'?-.9:0]);}
   if(kind==='van'){for(const s of[-1,1]){b.box(.06,1.7,1.9,pm,[s*1.25,2.3,0]);b.box(.07,.08,2,blk,[s*1.29,3.15,0]);for(const k of[-1,1])b.box(.05,2.2,.09,blk,[s*1.25,2.3,k*1.9],[k*.5,0,0]);}}
   else{b.box(2.4,.1,1.7,pm,[0,1.32,2.2]);for(const s of[-1,1])b.box(.06,.9,.06,C.steel,[s*1.15,1.8,2.95]);b.box(2.3,.06,.06,C.steel,[0,2.25,2.95]);b.cyl(.06,.06,.8,C.black,[.6,3.6,-1.6]);for(const s of[-1,1])b.box(.06,.6,.8,WIN.day,[s*1.22,2.6,-.4]);}}
  const g=b.done(P,INK1,[WIN.day]);g.position.set(x,0,z);g.rotation.y=ry;occR(x-1.4,x+1.4,z-3.6,z+3.6);return g;};
 [['brake',0x8a2a22,4.6,-54],['open',0x6a6e74,4.6,-46.6],['open',0x7a4a34,4.6,-39.6],['van',0x8a2a22,4.6,-32.4],['open',0x5a5e66,4.6,-25.2]].forEach(w=>wag(...w));
 [['open',0x7a4a34,9.2,-24],['open',0x6a6e74,9.2,-16.8],['van',0x8a2a22,9.2,12],['van',0xb8a888,9.2,18.8],['van',0x8a2a22,9.2,25.6]].forEach(w=>wag(...w));
 {const[x,z]=pol(1.3,TTR+6.5);wag('van',0x3a5a8a,x,z,Math.atan2(Math.cos(1.3),Math.sin(1.3)));const[x2,z2]=pol(-1.3,TTR+6.5);wag('open',0x7a4a34,x2,z2,Math.atan2(Math.cos(-1.3),Math.sin(-1.3)));}
 // ---------- big static build ----------
 const b=new Bld();
 // roundhouse: brick sector block, arched doors (open ones show the dark shed), pilasters, cornice, slate roof with glazed lanterns and smoke jacks
 {const pts=[];for(let k=0;k<=NS;k++)pts.push(pol(A0+k*DA,RH1));for(let k=NS;k>=0;k--)pts.push(pol(A0+k*DA,RH0));
  b.a(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z))),{depth:RHH,bevelEnabled:false}).rotateX(-PI/2),brickM);
  const rp=[];for(let k=0;k<=NS;k++)rp.push(pol(A0-.012+k*(DA+.024/NS),RH1+.5));for(let k=NS;k>=0;k--)rp.push(pol(A0-.012+k*(DA+.024/NS),RH0-.5));
  b.a(new THREE.ExtrudeGeometry(new THREE.Shape(rp.map(([x,z])=>new THREE.Vector2(x,-z))),{depth:.4,bevelEnabled:false}).rotateX(-PI/2),slateM,[0,RHH,0]);
  const arch=new THREE.Shape();arch.moveTo(-2.3,0);arch.lineTo(2.3,0);arch.lineTo(2.3,4.6);arch.absarc(0,4.6,2.3,0,PI,false);arch.lineTo(-2.3,0);const archG=new THREE.ExtrudeGeometry(arch,{depth:.1,bevelEnabled:false});
    for(let k=0;k<NS;k++){const a=A0+(k+.5)*DA,ry=Math.atan2(-Math.cos(a),-Math.sin(a)),m=pol(a,RH0*Math.cos(DA/2)-.02),cr=Math.cos(ry),sr=Math.sin(ry),F=(u,h,d)=>[m[0]+u*cr+d*sr,h,m[1]-u*sr+d*cr],open=k%2===1;
   b.a(archG,open?darkM:greenD,F(0,0,0),[0,ry,0]);b.a(new THREE.TorusGeometry(2.47,.2,6,20,PI),trimM,F(0,4.6,.12),[0,ry,0]);for(const s of[-1,1])b.box(.4,4.6,.24,trimM,F(s*2.47,2.3,.12),[0,ry,0]);b.box(.7,.6,.3,trimM,F(0,7.05,.14),[0,ry,0]);
   if(open){for(const s of[-1,1])b.box(2.3,5.6,.12,greenD,F(s*2.79,2.8,1.12),[0,ry-s*1.32,0]);}
   else{for(const s of[-1,1])b.box(.1,6,.1,C.black,F(s*.0,3,.14),[0,ry,0]);for(const s of[-1,1])b.box(3,.14,.05,C.black,F(s*1.15,2.2,.15),[0,ry,s*.95]);b.box(.12,.12,.06,C.brass,F(.35,2.4,.16),[0,ry,0]);}
   b.box(RH0*2*Math.sin(DA/2)+.1,.5,.45,trimM,F(0,RHH-.3,.15),[0,ry,0]);b.box(RH0*2*Math.sin(DA/2)+.1,.3,.3,trimM,F(0,.15,.12),[0,ry,0]);
   // back wall windows
   const mo=pol(a,RH1*Math.cos(DA/2)+.02),ro=ry+PI,co=Math.cos(ro),so=Math.sin(ro),Fo=(u,h,d)=>[mo[0]+u*co+d*so,h,mo[1]-u*so+d*co];for(const u of[-2.6,0,2.6]){b.box(1.5,2.6,.1,WIN.day,Fo(u,4.6,.02),[0,ro,0]);b.a(new THREE.TorusGeometry(.78,.12,5,14,PI),trimM,Fo(u,5.9,.06),[0,ro,0]);b.box(1.8,.14,.3,trimM,Fo(u,3.25,.1),[0,ro,0]);}
   // roof lantern + smoke jack
   const rr=Math.atan2(Math.cos(a),Math.sin(a)),lc=pol(a,(RH0+RH1)/2+.5);b.box(2.2,.9,RH1-RH0-4,slateM,[lc[0],RHH+.85,lc[1]],[0,rr,0]);b.box(2.6,.14,RH1-RH0-3.6,slateM,[lc[0],RHH+1.36,lc[1]],[0,rr,0]);
   for(const s of[-1,1]){const p2=[lc[0]+Math.cos(rr)*s*1.12,lc[1]-Math.sin(rr)*s*1.12];b.box(.06,.6,RH1-RH0-4.4,WIN.day,[p2[0],RHH+.85,p2[1]],[0,rr,0]);}
   const sj=pol(a,RH0+3);b.cyl(.42,.5,2.6,C.black,[sj[0],RHH+1.5,sj[1]],null,12);b.cyl(.7,.7,.12,C.black,[sj[0],RHH+3,sj[1]],null,12);for(let q=0;q<4;q++)b.box(.08,.5,.08,C.black,[sj[0]+Math.cos(q*PI/2)*.55,RHH+2.75,sj[1]+Math.sin(q*PI/2)*.55]);}
  for(let k=0;k<=NS;k++){const a=A0+k*DA,ry=Math.atan2(-Math.cos(a),-Math.sin(a)),m=pol(a,RH0-.15);b.box(.8,RHH+.2,.4,trimM,[m[0],RHH/2,m[1]],[0,ry,0]);}
  for(const[a,sg]of[[A0,1],[A0+NS*DA,-1]]){const n=[Math.sin(a)*sg,-Math.cos(a)*sg],ry=Math.atan2(n[0],n[1]);for(let r=RH0+2.5;r<RH1-1;r+=3.2){const p=pol(a,r);b.box(1.3,2.4,.1,WIN.day,[p[0]+n[0]*.05,4.4,p[1]+n[1]*.05],[0,ry,0]);b.box(1.6,.14,.3,trimM,[p[0]+n[0]*.1,3.1,p[1]+n[1]*.1],[0,ry,0]);}}
  for(let x=TT[0]-RH1-1;x<TT[0]-RH0*.4;x+=1)for(let z=TT[1]-RH1;z<TT[1]+RH1;z+=1){const d=Math.hypot(x-TT[0],z-TT[1]),a=Math.atan2(z-TT[1],x-TT[0])+(z<TT[1]?2*PI:0);if(d>RH0-.4&&d<RH1+.6&&a>A0-.05&&a<A0+NS*DA+.05)occ(x,z,2,.8);}}
 const shedLoco=loco(P,GL(0x22252b,.25,.3),C.gold);{const a=PI,p=pol(a,14+4.2);shedLoco.position.set(p[0],-.13,p[1]);shedLoco.rotation.y=PI/2;}
 // turntable pit: stone wall, coping, circular rail, pivot
 b.cyl(TTR,TTR,1.45,LM(0xffffff,{map:rep(TX.stone,7,.5),side:THREE.DoubleSide}),[TT[0],PIT+.62,TT[1]],null,56,true);b.tor(TTR+.12,.2,trimM,[TT[0],.16,TT[1]],[PI/2,0,0]);b.tor(TTR-.65,.06,steelM,[TT[0],PIT+.15,TT[1]],[PI/2,0,0]);b.cyl(.9,1.1,.5,stoneM,[TT[0],PIT+.25,TT[1]],null,16);
 // water tower + water crane with a fire devil
 {const W=[-9,16];b.a(wb(5,5.4,5),brickB,[W[0],2.7,W[1]]);b.a(new THREE.ExtrudeGeometry((()=>{const s=new THREE.Shape();s.moveTo(-.8,0);s.lineTo(.8,0);s.lineTo(.8,1.8);s.absarc(0,1.8,.8,0,PI,false);s.lineTo(-.8,0);return s;})(),{depth:.08,bevelEnabled:false}),darkM,[W[0]+2.51,0,W[1]],[0,PI/2,0]);
  b.box(5.6,.3,5.6,trimM,[W[0],5.5,W[1]]);const tk=GL(0x2c5a3c,.35,.2);b.box(6.4,3.2,6.4,tk,[W[0],7.3,W[1]]);for(const y of[5.85,7.3,8.75])b.box(6.5,.1,6.5,C.black,[W[0],y,W[1]]);for(let i=-3;i<=3;i++)for(const s of[-1,1]){b.box(.08,3.2,.1,C.black,[W[0]+i*1.06,7.3,W[1]+s*3.22]);b.box(.1,3.2,.08,C.black,[W[0]+s*3.22,7.3,W[1]+i*1.06]);}
  b.a(new THREE.ConeGeometry(4.9,1.6,4).rotateY(PI/4),slateM,[W[0],9.7,W[1]]);b.cyl(.3,.3,.6,C.black,[W[0],10.7,W[1]],null,10);for(let y=.3;y<9;y+=.4)b.box(.6,.05,.05,C.iron,[W[0]+3.4,y,W[1]-1.5]);for(const s of[-.3,.3])b.box(.05,9,.05,C.iron,[W[0]+3.4,4.5,W[1]-1.5+s]);
  b.cyl(.12,.12,4.4,C.black,[W[0]+3,3.6,W[1]+2.4],null,10);b.cyl(.12,.12,2.4,C.black,[W[0]+3,5.8,W[1]+2.4],[0,0,0],10);
  const X=-2.8,Z=8;b.cyl(.28,.36,3.4,C.black,[X,1.7,Z],null,16);b.cyl(.45,.45,.25,C.black,[X,.12,Z],null,16);b.tor(.32,.05,C.red,[X+.36,1.4,Z],[0,PI/2,0]);b.cyl(.16,.16,2.6,C.black,[X+1.1,3.35,Z],[0,0,PI/2],12);b.cyl(.2,.13,1.6,LM(0x4a3020),[X+2.25,2.6,Z],[0,0,.15],10);b.sph(.2,C.brass,[X,3.5,Z]);
  b.cyl(.28,.22,.8,C.iron,[X-.9,.4,Z+.9],null,10);for(let i=0;i<10;i++)b.box(.04,.06,.6,C.iron,[X-.9+Math.cos(i)*.25,.5,Z+.9+Math.sin(i)*.25],[0,i,0]);occR(W[0]-3.3,W[0]+3.6,W[1]-3.3,W[1]+3.3);occR(X-1.3,X+.5,Z-.6,Z+1.4);}
 const brazier=glow(P,[-3.7,1,8.9],0xff8a3a,1.6,.9);
 // coal stage: brick platform, coal heaps, tubs, canopy on iron posts, hand crane, ramp
 {const x0=11.3,x1=15.4,z0=-29,z1=-8,H=3.2;b.a(wb(x1-x0,H,z1-z0),brickB,[(x0+x1)/2,H/2,(z0+z1)/2]);b.box(x1-x0+.3,.2,z1-z0+.3,trimM,[(x0+x1)/2,H+.1,(z0+z1)/2]);
  for(let z=z0+1;z<z1;z+=3.5)b.box(.1,1.8,2,darkM,[x0-.02,1.3,z+1]);for(let z=z0+2;z<z1;z+=3){for(const x of[x0+.2,x1-.2])b.cyl(.09,.09,3.6,C.black,[x,H+1.8,z],null,8);}
  b.box(x1-x0+1.6,.16,z1-z0+.4,slateM,[(x0+x1)/2,H+3.75,(z0+z1)/2],[0,0,.08]);
  for(let i=0;i<4;i++){const z=z0+3+i*4.8;b.box(1,.75,.8,C.iron,[x0+.8,H+.6,z]);b.box(.95,.15,.75,C.coal,[x0+.8,H+1,z]);for(const s of[-.35,.35])b.cyl(.15,.15,.1,C.black,[x0+.8+s,H+.35,z],[0,0,PI/2],10);}
  b.cyl(.15,.15,4.2,C.black,[x0+.5,H+2.1,-21],null,10);b.box(.15,.15,3.4,C.black,[x0-.6,H+4,-21],[0,PI/2,-.25]);b.cyl(.03,.03,2.4,C.steel,[x0-2,H+2.6,-21]);b.box(.4,.3,.4,C.iron,[x0-2,H+1.3,-21]);
  const ry=0;for(let k=0;k<14;k++)b.box(x1-x0,.2,.9,wdM,[(x0+x1)/2,H*(1-k/14)-.05,z1+.45+k*.9],[-.2,ry,0]);occR(x0-.3,x1+.3,z0-.3,z1+13);}
 const coal=[];for(let i=0;i<120;i++){const x=R(12,15),z=R(-28,-9);coal.push([x,3.3+R(0,.3)*(1-Math.abs(x-13.5)/1.5),z,R(.3,.6),R(0,6),[0x1d1d20,0x2a2a2e,0x151518][i%3]]);}
 scatInk(P,new THREE.IcosahedronGeometry(1,0).scale(1,.55,1),LM(0xffffff),coal.length,i=>coal[i]);
 // signal gantry over the yard roads + signal box
 const ARMS=[];{const Z=33,xa=-3.4,xb=12;const lat=(x)=>{for(const s of[-.35,.35])b.box(.14,7.4,.14,ironM,[x+s,3.7,Z]);for(let y=.6;y<7;y+=.9)b.box(.75,.07,.07,ironM,[x,y,Z],[0,0,(y*10|0)%2?.7:-.7]);};lat(xa);lat(xb);
  for(const y of[6.6,7.3])b.box(xb-xa+.8,.16,.16,ironM,[(xa+xb)/2,y,Z]);for(let x=xa;x<xb;x+=.8)b.box(.07,.75,.07,ironM,[x+.4,6.95,Z],[0,0,.6]);b.box(xb-xa,.06,1.1,wdM,[(xa+xb)/2,7.45,Z-.6]);for(let x=xa;x<=xb;x+=1.2)b.box(.05,1,.05,ironM,[x,7.95,Z-1.12]);b.box(xb-xa,.05,.05,ironM,[(xa+xb)/2,8.42,Z-1.12]);
  for(const x of[0,4.6,9.2]){b.cyl(.09,.11,3.2,ironM,[x,9,Z],null,8);b.sph(.13,ironM,[x,10.65,Z]);b.box(.45,.45,.4,C.black,[x-.35,9.4,Z+.25]);b.cyl(.13,.13,.08,C.lamp,[x-.35,9.4,Z+.47],[PI/2,0,0],12);for(let y=7.5;y<10.5;y+=.35)b.box(.4,.04,.04,ironM,[x+.25,y,Z]);}}
 const armG=new Bld();armG.box(1.5,.26,.05,GL(0xc81e1e,.3),[.85,0,0]);armG.box(.2,.27,.06,GL(0xfafafa,.35),[1.3,0,0]);armG.box(.4,.5,.04,C.black,[-.05,-.1,0]);armG.cyl(.1,.1,.06,GL(0xd82a2a,.2,0,{emissive:0xff3020,emissiveIntensity:.6}),[-.05,.05,.02],[PI/2,0,0],12);armG.cyl(.1,.1,.06,GL(0x2ad86a,.2,0,{emissive:0x30ff70,emissiveIntensity:.5}),[-.05,-.22,.02],[PI/2,0,0],12);
 const armGeos=armG.geos();for(const x of[0,4.6,9.2]){const g=mk(P,armGeos);g.position.set(x+.12,10.1,33.12);g.rotation.y=PI;ARMS.push(g);glow(P,[x-.35,9.4,33.55],0xffe0a0,1.1,.7);}
 {const X=-9,Z=46;b.a(wb(6.4,3.6,4),brickB,[X,1.8,Z]);for(const u of[-2,0,2]){b.box(1,1.6,.1,darkM,[X+u,1.7,Z+2.02]);b.a(new THREE.TorusGeometry(.52,.1,5,12,PI),trimM,[X+u,2.5,Z+2.06]);}
  b.box(6.8,.25,4.4,trimM,[X,3.7,Z]);b.box(6.6,2.6,4.2,GL(0xf0e0c0,.5,0,{map:rep(plankT,.6,.6)}),[X,5.1,Z]);for(let i=0;i<6;i++){b.box(.9,1.4,.08,i%2?WIN.lit:WIN.day,[X-2.6+i*1.04,5.3,Z+2.12]);b.box(.08,1.4,.9,i%3?WIN.day:WIN.lit,[X+3.32,5.3,Z-1.6+i*.64*(i<6?1:0)]);}
  b.box(6.8,.12,.2,GL(0x1f5a36,.4),[X,4.5,Z+2.15]);b.box(6.8,.12,.2,GL(0x1f5a36,.4),[X,6.05,Z+2.15]);b.a(new THREE.ConeGeometry(5.2,1.8,4).rotateY(PI/4),slateM,[X,7.3,Z],null,[1.05,1,.72]);b.a(wb(.6,1.6,.6),brickB,[X-2,8,Z-.8]);
  for(let k=0;k<12;k++)b.box(1.1,.12,.35,wdM,[X-3.7,.15+k*.31,Z-1.8+k*.3]);b.box(.06,1,3.8,ironM,[X-4.2,2.6,Z-.1],[-.8,0,0]);occR(X-4.4,X+3.5,Z-2.4,Z+2.4);}
 // platelayers hut, sleeper stacks, oil drums, buffer stops, spare wheelsets, lamps
 {const X=-6.5,Z=-17;b.box(3.4,2.3,2.4,wdM,[X,1.15,Z]);b.a(new THREE.ExtrudeGeometry(new THREE.Shape([[-2,0],[0,1],[2,0]].map(q=>new THREE.Vector2(...q))),{depth:3.2,bevelEnabled:false}).translate(0,0,-1.6),slateM,[X,2.3,Z],[0,PI/2,0]);b.box(.8,1.7,.08,GL(0x1f5a36,.4),[X+.7,.9,Z+1.22]);b.box(.6,.6,.08,WIN.day,[X-.8,1.4,Z+1.22]);b.cyl(.1,.1,1.4,C.black,[X+1.2,2.9,Z-.6],null,8);occR(X-2,X+2,Z-1.5,Z+1.5);}
 const stack=(x,z,ry,n)=>{for(let l=0;l<n;l++)for(let k=0;k<4;k++)b.box(2.5,.14,.26,sleeperM,[x+Math.sin(ry+(l%2)*PI/2)*(k-1.5)*.32,.07+l*.15,z+Math.cos(ry+(l%2)*PI/2)*(k-1.5)*.32],[0,ry+(l%2)*PI/2+PI/2,0]);occR(x-1.4,x+1.4,z-1.4,z+1.4);};
 stack(-4.2,-30,0,5);stack(16.5,4,.3,4);stack(-14,22,.8,3);stack(-20,-26,0,4);
 const drum=(x,z,c)=>{b.cyl(.3,.3,.88,GL(c,.4,.2),[x,.44,z],null,16);for(const y of[.25,.63])b.tor(.3,.025,C.black,[x,y,z],[PI/2,0,0]);};
 [[-4.3,-22,0x2a5a8a],[-3.6,-22.6,0x8a2a22],[-4.1,-23.3,0x2a2e34],[16.2,-4,0x2a5a8a],[17,-3.4,0x6a7a3a],[-16,-14,0x8a2a22],[-15.4,-14.7,0x2a5a8a]].forEach(q=>{drum(...q);occ(q[0],q[1],2,.5);});
 const buf=(x,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(u,h,d)=>[x+u*c+d*s,h,z-u*s+d*c];b.box(2.7,.55,.45,GL(0xc0221a,.32),Q(0,1.05,0),[0,ry,0]);for(const u of[-.85,.85]){b.cyl(.2,.2,.08,C.steel,Q(u,1.05,.3),[0,ry,0]);b.box(.2,1.1,.2,C.black,Q(u,.55,-.3),[0,ry,0]);b.box(.15,.15,1.6,C.black,Q(u,.55,-.9),[.5,ry,0]);}b.box(.4,.3,.3,GL(0xfafafa,.3),Q(0,1.5,0),[0,ry,0]);};
 buf(4.6,-63.5,0);buf(9.2,-45.5,0);{for(const a of[1.3,-1.3]){const p=pol(a,TTR+11.6);buf(p[0],p[1],Math.atan2(Math.cos(a),Math.sin(a))+PI);}}
 const wset=(x,z)=>{for(const s of[-.72,.72]){b.cyl(.45,.45,.12,C.iron,[x+s,.45,z],[0,0,PI/2],24);b.tor(.4,.04,C.red,[x+s+.07*Math.sign(s),.45,z],[0,PI/2,0]);}b.cyl(.08,.08,1.8,C.steel,[x,.45,z],[0,0,PI/2],10);occ(x,z,2,1);};wset(-17,-20);wset(-18.2,-20.4);wset(15.8,10);
 const LAMPS=[];const lampP=(x,z)=>{b.cyl(.07,.11,4.4,ironM,[x,2.2,z],null,8);b.cyl(.2,.24,.3,ironM,[x,.15,z],null,8);b.box(.4,.5,.4,GL(0xfff0c0,.2,0,{emissive:0xffc860,emissiveIntensity:.8}),[x,4.65,z]);b.cyl(0,.34,.3,ironM,[x,5.05,z],null,4);b.box(.6,.05,.05,ironM,[x,4.1,z]);LAMPS.push(glow(P,[x,4.65,z],0xffc070,2.2,.75));occ(x,z,2,.4);};
 [[-3.3,-12],[-3.3,26],[12.4,6],[-20,10],[7,-48],[-46,14],[-46,-26]].forEach(q=>lampP(...q));
 // ground frame levers beside the lead
 for(let i=0;i<5;i++){b.box(.06,1.1,.06,GL(i%2?0x2a6ac0:0xc8221a,.3),[-6.4+i*.25,.55,4.6],[.25,0,0]);}b.box(1.6,.25,.5,wdM,[-5.9,.12,4.6]);
 // fences
 const fence=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/2.4)),ry=Math.atan2(x1-x0,z1-z0);for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n);b.box(.12,1.2,.12,wdM,[x,hgt(x,z)+.55,z]);}for(const y of[.45,.85])b.box(.05,.1,L,wdM,[(x0+x1)/2,(hgt(x0,z0)+hgt(x1,z1))/2+y,(z0+z1)/2],[0,ry,0]);};
 for(let z=-110;z<110;z+=12)fence(25,z,25,z+12);for(let z=50;z<110;z+=12)fence(-14,z,-14,z+12);
 // telegraph poles to the horizon with sagging wires
 {const X=21,ins=LM(0xe8f2f0);let prev=null;for(let z=-416;z<=416;z+=32){const y0=hgt(X,z);b.cyl(.1,.15,7.2,LM(0x5a4030),[X,y0+3.6,z],null,8);for(const y of[6.4,6.9]){b.box(1.6,.1,.1,LM(0x5a4030),[X,y0+y,z]);for(const s of[-.7,-.3,.3,.7])b.cyl(.04,.05,.16,ins,[X+s,y0+y+.12,z],null,6);}
   if(prev!==null&&Math.abs(z)<260){const y1=hgt(X,prev);for(const y of[6.58,7.08])for(const s of[-.7,.7])for(let j=0;j<6;j++){const sag=q=>-.5*Math.sin(q*PI),u0=j/6,u1=(j+1)/6,ya=lerp(y1,y0,u0)+y+sag(u0),yb=lerp(y1,y0,u1)+y+sag(u1);b.box(.025,.025,32/6+.05,C.black,[X+s,(ya+yb)/2,prev+(u0+u1)*16],[-Math.atan2(yb-ya,32/6),0,0]);}}
   prev=z;}}
 // town on the hill: brick and cream terraces, slate roofs, chimneys, a church with a spire
 const CH=[];{const walls=[brickM,LM(0xf0dcb8,{map:rep(TX.stone,.5,.5)}),LM(0xe8b890),LM(0xc87a5a,{map:rep(TX.brick,.4,.4)})];
  for(let z=-118;z>-182;z-=11)for(let x=-100;x<-24;x+=8.5){if(rnd()<.18)continue;const xx=x+R(-1,1),zz=z+R(-1,1),w=R(6,8),d=R(5,6);const cs=[[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2]].map(([a,q])=>hgt(xx+a,zz+q)),top=Math.min(...cs),hi=Math.max(...cs);
   b.box(w,hi-top+.6,d,stoneM,[xx,top+(hi-top+.6)/2-.5,zz]);gable(b,xx,hi,zz,w,d,R(4.5,6.5),walls[Math.floor(R(0,4))],slateM,0,{door:0,chim:1,winM:rnd()<.35?WIN.lit:WIN.day});if(rnd()<.25)CH.push([xx+w*.25,hi+8.5,zz+d*.2]);}
  const X=-44,Z=-176,y=hgt(X,Z);b.box(4.4,14,4.4,stoneM,[X,y+6.5,Z]);b.a(new THREE.ConeGeometry(3.2,11,8),slateM,[X,y+19,Z]);b.box(8,8,14,stoneM,[X-6.2,y+3.5,Z-2]);gable(b,X-6.2,y+7.5,Z-2,8,14,.01,stoneM,slateM,0,{win:0,rh:3.6});
  for(const s of[-1,1])b.box(.1,2.6,1.1,WIN.lit,[X+s*2.22,y+10,Z]);b.box(1.1,2.6,.1,WIN.lit,[X,y+10,Z+2.22]);b.cyl(.05,.05,1.8,C.brass,[X,y+25.3,Z]);}
 b.done(P,INK1,[WIN.day,WIN.lit,C.lamp]);
 // ---------- turntable bridge (turns) with a maroon engine aboard ----------
 const TTg=G(P,[TT[0],0,TT[1]]);{const q=new Bld();for(const s of[-1.25,1.25]){q.box(.3,.9,19.2,ironM,[s,-.5,0]);q.box(.6,.08,19.2,ironM,[s,-.04,0]);for(let z=-9;z<=9;z+=1.5)q.box(.06,.8,.06,C.black,[s+.17*Math.sign(s),-.5,z]);}
  for(let z=-9.4;z<=9.4;z+=.66){q.box(2.6,.14,.26,sleeperM,[0,.08,z]);}for(const s of[-.72,.72])q.a(railG,steelM,[s,.25,0],null,[1,1,19.2]);
  for(const s of[-1,1]){q.box(1.2,.07,19.2,wdM,[s*2.1,-.02,0]);for(let z=-9;z<=9;z+=2.25)q.box(.06,1,.06,ironM,[s*2.65,.48,z]);q.box(.06,.06,19.2,ironM,[s*2.65,.98,0]);q.box(4.8,.5,.6,ironM,[0,-.75,s*9.2]);for(const u of[-1.8,1.8])q.cyl(.3,.3,.2,C.red,[u,-.82,s*9.05],[0,0,PI/2],14);}
  q.box(.14,.14,4.2,wdM,[2.9,.95,9.4],[0,.5,0]);q.done(TTg,INK1);}
 const ttLoco=loco(TTg,GL(0x7a1f22,.25,.15),C.gold);ttLoco.position.z=1.75;
 // ---------- textures on the ground ----------
 fT({cz:0,h:hgt,ts:4,tex:TX.grass,col:gcol});
 // ---------- greenery: trees, bushes, weeds between rails, wildflowers ----------
 const TRC=[0x7aa03a,0x8aac40,0x6a9634,0x9ab448,0x5e8a30];const T=[];
 for(let i=0;i<520;i++){const a=R(0,6.283),r=R(48,330),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<30||isOcc(x,z,2)||(Math.abs(x-TWN[0])<45&&Math.abs(z-TWN[1])<40)||!clearC(x,z,6))continue;if(x>-72&&x<30&&Math.abs(z)<112)continue;T.push([x,hgt(x,z)-.2,z,R(.9,1.7),R(0,6),TRC[Math.floor(R(0,5))]]);}
 for(let i=0;i<90;i++){const x=R(-90,-70),z=R(-110,110);if(!clearC(x,z,5))continue;T.push([x,hgt(x,z)-.2,z,R(1,1.6),R(0,6),TRC[Math.floor(R(0,5))]]);}
 for(let i=0;i<60;i++){const x=R(30,60),z=R(-110,110);if(!clearC(x,z,5))continue;T.push([x,hgt(x,z)-.2,z,R(1,1.6),R(0,6),TRC[Math.floor(R(0,5))]]);}
 trees(P,T);
 scat(P,bushG,leafM,500,()=>{const x=R(-120,90),z=R(-150,150);if(Math.abs(x)<26&&Math.abs(z)>40)return null;if(isOcc(x,z)||Math.hypot(x-TT[0],z-TT[1])<RH1+2||!clearC(x,z,2.5)||(x>-14&&x<25&&Math.abs(z)<100))return null;return[x,hgt(x,z),z,R(.3,.6),R(0,6),TRC[Math.floor(R(0,5))]];});
 const skipG=(x,z)=>isOcc(x,z)||Math.hypot(x-TT[0],z-TT[1])<TTR+.6;
 grass(P,30000,[-70,40,-115,115],hgt,()=>[0x9ab040,0xb4b84a,0x88a43a,0xc8b85a,0x7a9a34][Math.floor(R(0,5))],{skip:skipG,s:1.25});
 grass(P,9000,[-30,30,-430,-115],hgt,()=>[0x9ab040,0xb4b84a,0x88a43a][Math.floor(R(0,3))],{skip:skipG,s:1.4});grass(P,9000,[-30,30,115,430],hgt,()=>[0x9ab040,0xb4b84a,0x88a43a][Math.floor(R(0,3))],{skip:skipG,s:1.4});
 const FLC=[0xe8322a,0xf5c020,0xfaf4e8,0xa060d0,0xff8a2a,0xe8322a];
 scat(P,flowerG,flowerM,7000,()=>{const x=R(-70,40),z=R(-115,115);if(skipG(x,z)||nz(x*2.2,z*2.2,2)<-.1)return null;return[x,hgt(x,z),z,R(1.1,1.9),0,FLC[Math.floor(R(0,6))]];},0);
 // rosebay willowherb spikes along the lineside
 const WH=[];for(let i=0;i<900;i++){const x=rnd()<.5?R(-4.5,-2.2):R(10.9,24),z=R(-110,110);if(skipG(x,z)||!clearC(x,z,1.6))continue;WH.push([x,hgt(x,z),z,R(.8,1.3),R(0,6),[0xe0609a,0xd0508a,0xf078b0][i%3]]);}
 scat(P,new THREE.CylinderGeometry(.012,.02,.9,4).translate(0,.45,0),LM(0x5a8a34),WH.length,i=>[...WH[i].slice(0,5),0xffffff],0);scat(P,new THREE.ConeGeometry(.07,.42,6).translate(0,1.05,0),LM(0xffffff),WH.length,i=>WH[i],0);
 // ---------- foreground dressing near every low camera ----------
 {const TU=[],FL=[],ST=[];for(const c of Object.values(cams)){for(const j of[0,1]){const p=c[j],l=c[j+2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=p[1]-hgt(p[0],p[2]);if(h>4)continue;
   for(const m of[1.2,1.6,2.1,2.8,3.6])for(const sd of(h<1&&m<2?[-1,1]:[-1,0,1])){const d=Math.max(1.7,h/.42*m*.8),lat=sd*d*R(.2,.34),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat;if(isOcc(x,z,2))continue;
    if(isOcc(x,z,1)){for(let k=0;k<3;k++)ST.push([x+R(-.4,.4),.12,z+R(-.4,.4),R(.05,.1),R(0,6),[0x9a9088,0x7a7068,0xb0a698][k]]);continue;}
    for(let k=0;k<6;k++)TU.push([x+R(-.6,.6),hgt(x,z),z+R(-.6,.6),R(.9,1.35)*Math.min(1,.4+h*.5),R(0,6),[0x9ab040,0xb4b84a,0x88a43a,0xc8b85a][k%4],R(.8,1.1)]);for(let k=0;k<5;k++)FL.push([x+R(-.6,.6),hgt(x,z),z+R(-.6,.6),R(.9,1.3),0,FLC[Math.floor(R(0,6))]]);}}}
  scat(P,tuftG,tuftM,TU.length,i=>TU[i],0);scat(P,flowerG,flowerM,FL.length,i=>FL[i],0);scatInk(P,rockG[2],rockM,ST.length,i=>ST[i]);}
 // ---------- life ----------
 const crows=birds(P,12,[-10,0,0],40,22,0x2a2026,1.3);
 const smokes=[];for(let k=1;k<NS;k+=3){const sj=pol(A0+(k+.5)*DA,RH0+3);smokes.push(smoke(P,[sj[0],RHH+3.1,sj[1]],{c:0xc8b8b0,op:.45,size:1.6,rise:2.4,drift:[.5,.3],n:12,speed:.6}));}
 for(const c of CH)smokes.push(smoke(P,c,{c:0xd8c8c0,op:.35,size:1.4,rise:2,drift:[.6,.3],n:8,speed:.5}));
 const puff=[];for(let i=0;i<16;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTx,color:i%2?0xfff0e0:0xe8ddd4,transparent:true,depthWrite:false}));P.add(s);puff.push(s);}
 const drain=[];for(let i=0;i<10;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTx,color:0xffffff,transparent:true,depthWrite:false}));P.add(s);drain.push(s);}
 const ttPuff=smoke(TTg,[0,4.1,4.95],{c:0xe8e0d8,op:.5,size:1,rise:1.6,drift:[.2,.4],n:8,speed:.5});
 S.tick=t=>{const z=LZ(t);star.position.z=z;roll(star,z);
  puff.forEach((s,i)=>{const a=fr(t*.16+i/puff.length),zz=LZ(t-a*6);s.position.set(Math.sin(i*2.3)*a*1.6+a*2.2,4.0+a*7.5,zz+3.2-a*1.5);const q=.8+a*4.2;s.scale.set(q,q,1);s.material.opacity=.75*Math.sin(Math.min(1,a*4)*PI/2)*(1-a);});
  drain.forEach((s,i)=>{const a=fr(t*.55+i/drain.length),sd=i%2?1:-1;s.position.set(sd*(1.3+a*2.2),.9+a*.8,z+3+a*.8);const q=.4+a*1.8;s.scale.set(q,q,1);s.material.opacity=.55*(1-a);});
  TTg.rotation.y=.6+t*.045;smokes.forEach(f=>f(t));ttPuff(t);crows(t);brazier.material.opacity=.7+.25*Math.sin(t*9)*Math.sin(t*5.3);
  LAMPS.forEach((l,i)=>{l.material.opacity=.65+.1*Math.sin(t*7+i*2);});ARMS.forEach((g,i)=>{const on=fr(t*.05+i*.33)<.5;g.rotation.z=lerp(g.rotation.z,on?-.7:0,.05);});};
 S.spots={cab:[2.3,0,-3],turntable:[TT[0]+TTR+1.4,0,TT[1]+1.5],roundhouseDoor:[...(()=>{const p=pol(PI+.16,15.5);return[p[0],0,p[1]];})()],waterColumn:[-3.4,0,9.6],signalBox:[-6.2,0,49],coalStage:[13.6,3.3,-18],gantry:[-4.2,0,34],yardPath:[-3,0,-34]};
 S.cams=cams;S.orbit={c:[-6,1.5,4],r:30,h:18};
});
