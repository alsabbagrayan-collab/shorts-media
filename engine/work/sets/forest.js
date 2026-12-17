// ===== FOREST: golden autumn afternoon. Orange/red/yellow canopy, winding dirt path, stream with a wooden bridge and stepping stones, low sun shafts, falling leaves.
defSet('forest',{title:'Forest',desc:'Golden autumn afternoon in a deep forest clearing: winding dirt path, stream with a wooden bridge and stepping stones, mossy logs, ferns, mushrooms, sun shafts through red and gold trees.',
 pal:['#d2691e burnt orange','#b22a2a crimson','#f2b632 gold','#5f7f3a moss green','#6b4426 warm brown'],
 mood:{sun:0xffd488,si:3.2,sd:[.38,.36,-.88],h:1.8,hc:0xa8c4ec,hg:0x4a5a2c,fog:0x9fb8d0,fn:60,ff:620,tint:[1.02,1,.97],css:'saturate(1.22) contrast(1.1) brightness(1.03)',warm:'rgba(255,170,70,.06)',leak:.4,rays:.45,ink:.95},
 sky:{top:0x1c58c4,mid:0x5f9ee6,hor:0xdfe4dc,sun:[.38,.36,-.88],sunC:0x706040,sunSize:.5,glow:1.3,cl:{cover:.46,cover2:.36,speed:.8,scale:1.1,c:0xffffff,shade:0xc4cce0},
  ranges:[{c:0x6f86a8,h:70,r:660,rough:.8,snow:.12},{c:0x58745e,h:46,r:600,rough:1.2},{c:0x4a6040,h:30,r:560,rough:1.5}]},
 weather:'leaves',wx:{n:700,s:.16}},(S,P)=>{
 // ---------- layout ----------
 // --- set-local helpers: foreground dressing along every cam (never in the lens path, kept under the sight line to the subject) ---
 const dressCams=(cams,hgt,ok,n=16,dmax=11)=>{const out=[],path=[];for(const c of Object.values(cams))for(let u=0;u<=1.001;u+=.1)path.push([lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)]);
  for(const c of Object.values(cams))for(const e of[0,.5,1]){const p=c[0].map((v,i)=>lerp(v,c[1][i],e)),l=c[2].map((v,i)=>lerp(v,(c[3]||c[2])[i],e));const gy=hgt(p[0],p[2]);if(p[1]-gy>4.5)continue;
   let dx=l[0]-p[0],dz=l[2]-p[2];const L=Math.hypot(dx,dz);if(L<1.5)continue;dx/=L;dz/=L;const hw=Math.tan((c[4]||46)*PI/360)*.5625;
   for(let k=0;k<n;k++){const D=R(1.7,Math.min(dmax,L*.8));const lat=(rnd()<.5?-1:1)*R(.12,1.2)*hw*D;const x=p[0]+dx*D-dz*lat,z=p[2]+dz*D+dx*lat;if(!ok(x,z))continue;
    if(path.some(q=>Math.hypot(q[0]-x,q[1]-z)<.85))continue;const y=hgt(x,z),sl=p[1]+(l[1]-p[1])*D/L;const mh=Math.min(sl-y-.3,(p[1]-gy)*.7+.15);if(mh<.1)continue;out.push([x,y,z,mh,R(0,6.3),D]);}}return out;};

 const px=z=>7*Math.sin(z*.045+.5)+3*Math.sin(z*.11);                 // path centre x at z
 const sz=x=>-12+4*Math.sin(x*.05+1)+2*Math.sin(x*.13);                // stream centre z at x
 let BZ=-12;for(let i=0;i<30;i++)BZ=sz(px(BZ));const BX=px(BZ);       // bridge crossing
 const WY=-.55;
 const pathD=(x,z)=>Math.abs(x-px(z)),strD=(x,z)=>Math.abs(z-sz(x));
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const base=(x,z)=>{const r=Math.hypot(x,z+4);return nz(x,z,2.2)*.35+.15*Math.sin(x*.3)*Math.sin(z*.27)+46*(1-Math.exp(-Math.pow(Math.max(0,r-55)/90,1.7)*22/46))+nz(x*.6,z*.6,1)*Math.min(14,Math.max(0,r-80)*.08);};
 const hgt=(x,z)=>{let y=base(x,z);const sd=strD(x,z);y=lerp(y,-1.25,ss(4.2,1.6,sd));const pd=pathD(x,z);if(pd<2.2)y-=.08*ss(2.2,.8,pd);return y;};
 // ---------- textures ----------
 const litterTx=ctex(512,512,(x,w,h)=>{x.fillStyle='#e9d9c0';x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){const c=['#fff2d0','#f6c890','#e0a070','#c89070','#fff8e8','#d8b890'][i%6];x.fillStyle=c;x.globalAlpha=R(.35,.8);x.save();x.translate(rnd()*w,rnd()*h);x.rotate(rnd()*7);const s=R(4,11);x.beginPath();x.ellipse(0,0,s,s*.45,0,0,7);x.fill();x.restore();}x.globalAlpha=1;for(let i=0;i<500;i++){x.strokeStyle='rgba(90,60,30,.25)';x.lineWidth=1;const a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R(-6,6),b+R(-6,6));x.stroke();}});
 const barkTx=ctex(128,256,(x,w,h)=>{x.fillStyle='#b89a80';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.fillStyle=`rgba(${R(40,80)|0},${R(25,45)|0},${R(15,30)|0},${R(.25,.6)})`;const a=rnd()*w;x.fillRect(a,0,R(2,6),h);}for(let i=0;i<40;i++){x.fillStyle='rgba(255,240,220,.25)';x.fillRect(rnd()*w,rnd()*h,R(2,5),R(10,40));}for(let i=0;i<30;i++){x.fillStyle='rgba(120,150,60,.35)';x.beginPath();x.ellipse(rnd()*w,h-R(0,60),R(4,12),R(3,8),0,0,7);x.fill();}},[2,1]);
 const leafTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<520;i++){x.fillStyle=['#ffe6b0','#f2c890','#fff8e0','#d8a070','#ffffff'][i%5];x.globalAlpha=R(.3,.75);x.save();x.translate(rnd()*w,rnd()*h);x.rotate(rnd()*7);x.beginPath();x.ellipse(0,0,R(4,10),R(2,5),0,0,7);x.fill();x.restore();}x.globalAlpha=1;},[3,3]);
 // ---------- ground (warped grid: dense near the action, wide to the horizon) ----------
 const fT=(o)=>{const n=o.n||340,A=o.A||520,k=o.k||7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+(o.cx||0),z=f(p.getZ(i))+(o.cz||0);p.setXYZ(i,x,o.h(x,z),z);uv.setXY(i,x/o.ts,z/o.ts);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.92+.16*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=o.tex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;return m;};
 fT({cz:-4,h:hgt,ts:5,tex:litterTx,col:(x,z,y,s)=>{const pd=pathD(x,z),sd=strD(x,z);if(sd<2.4)return y<-.6?0x4a5a48:0x4f7a34;if(pd<1.4&&z>-80&&z<70)return 0xc8a070;if(pd<2.1&&z>-80&&z<70)return 0x8f9a48;const m=nz(x*2.3,z*2.3,3),m2=nz(x*5.1+40,z*5.1,2);return m>.35?(m2>0?0x5f9234:0x4f8030):m>-.25?(m2>.3?0xd0a43a:0x7a9a38):m>-.65?(m2>0?0xb0402c:0xc89a3a):0x6a8a34;}});
 water(P,640,46,[0,WY,-12],{deep:0x123236,shal:0x255652,sky:0x7898a8,rs:1.4,amp:.9,glint:.12});
 // ---------- trees ----------
 const canopy=(n,det,spread)=>{const gs=[],c=new THREE.Color();for(let i=0;i<n;i++){const r=R(.6,1.45)*(det<2?1.15:1),g=new THREE.IcosahedronGeometry(r,det);const p=g.attributes.position;const q=[R(-spread,spread),R(2.4,4.1),R(-spread,spread)];
   for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=1+.14*Math.sin(x*9+i)*Math.sin(y*8)*Math.sin(z*9+2);p.setXYZ(j,x*f,y*f*.85,z*f);}const nn=g.attributes.normal;for(let j=0;j<p.count;j++){const v=new THREE.Vector3(p.getX(j),p.getY(j)/.7,p.getZ(j)).normalize();nn.setXYZ(j,v.x,v.y,v.z);}g.translate(...q);
   const tint=[R(.9,1.08),R(.78,1.12),R(.8,1)];const col=[];for(let j=0;j<p.count;j++){const v=cl((p.getY(j)-1.6)/3.4),k2=.64+.48*v;c.setRGB(k2*tint[0],k2*tint[1],k2*tint[2]*.9);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g);}return mergeGeometries(gs);};
 // --- leafy crowns: darken the base blobs (inner shade) and cover them with lighter outer leaf clusters + leaf cards (own RNG so the set layout is unchanged) ---
 const LR=(()=>{let s=0x2545F491;return (a=0,b=1)=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};})();
 const leafCard=(()=>{const sh=new THREE.Shape();sh.moveTo(0,-.5);sh.quadraticCurveTo(.46,-.12,0,.5);sh.quadraticCurveTo(-.46,-.12,0,-.5);return new THREE.ShapeGeometry(sh,2);})();
 const leafy=(g,nc,nl,o={})=>{o={rc:[.25,.45],cs:[.13,.22],dk:.7,lt:[.95,1.35],det:1,out:.3,...o};g=g.index?g.toNonIndexed():g;const keys=Object.keys(g.attributes);
  const p=g.attributes.position,n=g.attributes.normal,col=g.attributes.color;for(let i=0;i<col.count;i++)col.setXYZ(i,col.getX(i)*o.dk,col.getY(i)*o.dk,col.getZ(i)*o.dk);
  let y0=1e9,y1=-1e9;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<y0)y0=y;if(y>y1)y1=y;}
  const gs=[g],V=new THREE.Vector3(),N=new THREE.Vector3(),T=new THREE.Vector3(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),Zv=new THREE.Vector3(0,0,1);
  const pick=()=>{for(let t=0;t<24;t++){const i=Math.floor(LR()*p.count);N.set(n.getX(i),n.getY(i),n.getZ(i)).normalize();if(N.y>-.25||LR()<.65||t>20){V.set(p.getX(i),p.getY(i),p.getZ(i));return;}}};
  const fin=s=>{s=s.index?s.toNonIndexed():s;for(const k of Object.keys(s.attributes))if(!keys.includes(k))s.deleteAttribute(k);if(keys.includes('uv')&&!s.attributes.uv)s.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(s.attributes.position.count*2),2));
   const sp=s.attributes.position,cc=[],tn=[LR(.9,1.08),LR(.92,1.1),LR(.8,.98)];for(let j=0;j<sp.count;j++){const k=lerp(o.lt[0],o.lt[1],cl((sp.getY(j)-y0)/(y1-y0+1e-6)))*LR(.94,1.06);cc.push(k*tn[0],k*tn[1],k*tn[2]);}s.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));gs.push(s);};
  for(let k=0;k<nc;k++){pick();const r=LR(o.rc[0],o.rc[1]);const s=new THREE.IcosahedronGeometry(r,o.det),sp=s.attributes.position,sn=s.attributes.normal,ph=LR(0,6);
   for(let j=0;j<sp.count;j++){const x=sp.getX(j),y=sp.getY(j),z=sp.getZ(j),f=1+.16*Math.sin(x*14/r*.3+ph)*Math.sin(y*12/r*.3)*Math.sin(z*13/r*.3+ph);sp.setXYZ(j,x*f,y*f*.82,z*f);T.set(x,y/.8,z).normalize();sn.setXYZ(j,T.x,T.y,T.z);}
   s.translate(V.x+N.x*r*o.out,V.y+N.y*r*o.out,V.z+N.z*r*o.out);fin(s);}
  for(let k=0;k<nl;k++){pick();const s=leafCard.clone(),sc=LR(o.cs[0],o.cs[1]);s.scale(sc*LR(.8,1.1),sc,sc);s.rotateZ(LR(0,6.28));T.set(N.x+LR(-.45,.45),N.y+LR(-.2,.5),N.z+LR(-.45,.45)).normalize();Q.setFromUnitVectors(Zv,T);s.applyQuaternion(Q);
   const d=LR(.02,.16);s.translate(V.x+N.x*d,V.y+N.y*d,V.z+N.z*d);fin(s);}
  return mergeGeometries(gs);};
 const trunkGeo=(()=>{const L=new THREE.LatheGeometry([[.52,-.3],[.42,0],[.26,.35],[.2,1],[.17,2],[.14,2.9],[.1,3.6],[0,3.7]].map(q=>new THREE.Vector2(...q)),10);const gs=[L.toNonIndexed()];
  for(let i=0;i<3;i++){const b=new THREE.CylinderGeometry(.04,.08,1.5,6).translate(0,.75,0);b.rotateZ(.75);b.rotateY(i*2.1+.4);b.translate(0,2.1+i*.35,0);gs.push(b.toNonIndexed());}return mergeGeometries(gs);})();
 const leafMat=LM(0xffffff,{vertexColors:true,map:leafTx}),barkMat=LM(0xffffff,{map:barkTx});
 const CAN=[leafy(canopy(8,2,1.15),40,200),leafy(canopy(7,2,.95),36,180),leafy(canopy(9,2,1.3),44,220)],FAR=[leafy(canopy(4,1,1),14,40,{det:0}),leafy(canopy(5,1,1.1),16,40,{det:0})],FAR2=leafy(canopy(3,0,.9),7,0,{det:0,rc:[.3,.5]});
 const AUT=[0xf2b632,0xb8242a,0xe09a20,0xf6d040,0x9e1f30,0xc8302a,0xf0c040,0xd8582a,0xa8b040,0x6f9a3a,0xf4c850,0xa02838];
 const ok=(x,z,pm=3.2,sm=3.8)=>pathD(x,z)>pm&&strD(x,z)>sm;
 const near=[],mid=[],far=[],cons=[],consF=[],CON=[0x5a7a40,0x4a6a38,0x6a8a44];const KEEP=[];const clear=(x,z,r=1.6)=>KEEP.every(k=>Math.hypot(k[0]-x,k[1]-z)>r);
 const hero=[-14,hgt(-14,-26),-26];const heroT=[hero[0],hero[1]-.1,hero[2],4.1,.4,0xee8a2a];
 const LOGS=[[12.5,1,.3,5.5,.45],[-14,4,.2,6.5,.5],[13,-22,-.4,5,.4],[-6,14,-.9,4.5,.38]];
 const SX=-24,SZ=sz(SX),LG=LOGS[0],LY=hgt(LG[0],LG[1]);
 const cams={
  lowPath:[[10.6,hgt(10.6,22)+.75,22],[9.6,hgt(9.6,11)+.9,11],[BX,2.2,BZ],[BX,2.6,BZ-4],44,16],
  bridgeGlide:[[-9,hgt(-9,-4)+1.9,-3.5],[-6,hgt(-6,-3)+2.1,-2.5],[BX,.7,BZ],[BX+.5,.9,BZ-1],42,14],
  shaftsPush:[[3,hgt(3,18)+1.8,18],[1.5,hgt(1.5,6)+2.4,6],[-2,4.5,-22],[-3,5.5,-26],48,12],
  logClose:[[LG[0]+2.6,LY+1.05,LG[1]+4.2],[LG[0]+1.7,LY+1.1,LG[1]+3.3],[LG[0]+.3,LY+.3,LG[1]+1.2],[LG[0]-.4,LY+.4,LG[1]+1],40,11],
  streamStones:[[SX+.3,hgt(SX+.3,SZ+5)+.6,SZ+5],[SX+.1,WY+.95,SZ+2.6],[SX,WY,SZ-2],[SX,WY+.3,SZ-4],44,14],
  heroRise:[[-5,hgt(-5,-14)+1.2,-14],[-5.8,hgt(-5.8,-15)+1.7,-15],[hero[0],2.5,hero[2]],[hero[0]+1,5,hero[2]+1],50,10],
  sunCrane:[[6,14,13],[3,34,9],[14,12,-40],[34,40,-80],48,6],
  pathWalk:[[-4.4,hgt(-4.4,-17)+1.6,-17],[-5.3,hgt(-5.3,-30)+1.6,-30],[-5,1.5,-40],[-4,1.6,-55],48,12]};
 for(const c of[cams.logClose,cams.bridgeGlide])for(const e of[0,1]){const p=c[e],l=c[e+2],d=Math.hypot(l[0]-p[0],l[2]-p[2]);for(let k=.6;k<Math.min(d-.8,4);k+=.6)KEEP.push([p[0]+(l[0]-p[0])/d*k,p[2]+(l[2]-p[2])/d*k]);}
 for(let x=-5;x<=5;x+=2.5)for(let z=10;z<=28;z+=2.5)KEEP.push([x,z]);
 for(const c of Object.values(cams))for(let u=0;u<=1;u+=.1)KEEP.push([lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)]);
 for(let i=0;i<2600&&near.length<150;i++){const a=R(0,6.283),r=R(23,48),x=Math.sin(a)*r,z=-4+Math.cos(a)*r;if(!ok(x,z)||Math.hypot(x-hero[0],z-hero[2])<8||!clear(x,z,3))continue;if(near.some(q=>Math.hypot(q[0]-x,q[2]-z)<4.2))continue;near.push([x,hgt(x,z)-.1,z,R(2.4,3.7),R(0,6.3),AUT[Math.floor(R(0,AUT.length))],R(.8,1.3)]);}
 for(let i=0;i<9000&&mid.length<900;i++){const a=R(0,6.283),r=R(46,130),x=Math.sin(a)*r,z=-4+Math.cos(a)*r;if(!ok(x,z,2.6,3.5)||!clear(x,z,3))continue;if(rnd()<.2)cons.push([x,hgt(x,z)-.2,z,R(1.9,2.9),R(0,6.3),CON[Math.floor(R(0,3))],R(.9,1.25)]);else mid.push([x,hgt(x,z)-.1,z,R(2.6,3.8),R(0,6.3),AUT[Math.floor(R(0,AUT.length))],R(.75,1.35)]);}
 for(let i=0;i<5200;i++){const a=R(0,6.283),r=R(125,500),x=Math.sin(a)*r,z=-4+Math.cos(a)*r;if(strD(x,z)<4)continue;if(rnd()<.2)consF.push([x,hgt(x,z)-.3,z,R(2.4,3.6),R(0,6.3),CON[Math.floor(R(0,3))],R(.9,1.3)]);else far.push([x,hgt(x,z)-.3,z,R(3,4.6),R(0,6.3),AUT[Math.floor(R(0,AUT.length))],R(.7,1.4)]);}
 scat(P,leafy(canopy(12,3,1.3),70,520),leafMat,1,()=>heroT);scat(P,trunkGeo,barkMat,1,()=>[...heroT.slice(0,5),0xffffff]);scat(P,trunkGeo,INK1,1,()=>[...heroT.slice(0,5),0xffffff],0);CAN.forEach((g,q)=>{const L=near.filter((_,i)=>i%3===q);scat(P,g,leafMat,L.length,i=>L[i]);});
 scatInk(P,trunkGeo,barkMat,near.length,i=>[...near[i].slice(0,5),0xffffff]);
 FAR.forEach((g,q)=>{const L=mid.filter((_,i)=>i%2===q);scat(P,g,leafMat,L.length,i=>L[i],0);});scat(P,trunkGeo,barkMat,mid.length,i=>[...mid[i].slice(0,5),0xffffff],0);
 scat(P,FAR2,leafMat,far.length,i=>far[i],0);scat(P,pineGeo(0,5),pineM,cons.length,i=>cons[i],0);{const pf=pineGeo(0,3);pf.scale(1,1.45,1);scat(P,pf,pineM,consF.length,i=>consF[i],0);}
 // ---------- forest floor ----------
 const inClear=(x,z)=>Math.hypot(x,z+4)<60;
 const leafG=(()=>{const sh=new THREE.Shape();sh.moveTo(-.13,0);sh.quadraticCurveTo(0,.09,.13,0);sh.quadraticCurveTo(0,-.09,-.13,0);return new THREE.ShapeGeometry(sh,3).rotateX(-PI/2);})();
 scat(P,leafG,LM(0xffffff,{side:THREE.DoubleSide}),9000,()=>{const a=R(0,6.283),r=Math.sqrt(rnd())*55,x=Math.sin(a)*r,z=-4+Math.cos(a)*r;if(strD(x,z)<1.9||!clear(x,z,.6))return null;return[x,hgt(x,z)+.03,z,R(.7,1.4),R(0,6.3),AUT[Math.floor(R(0,AUT.length))],1,R(-.3,.3),R(-.3,.3)];},0);
 grass(P,16000,[-60,60,-64,56],hgt,()=>[0x8ab048,0x6f9a3a,0xd8b060,0x5f8a34,0xa8b850][Math.floor(R(0,5))],{skip:(x,z)=>strD(x,z)<2||pathD(x,z)<1.25||!clear(x,z,1.4),s:1.05});
 // ferns
 const fernG=(()=>{const gs=[];for(let k=0;k<8;k++){const L=1.25,sh=new THREE.PlaneGeometry(L,.42,8,2),p=sh.attributes.position;for(let j=0;j<p.count;j++){const u=(p.getX(j)+L/2)/L,v=p.getY(j);const w=(1-u*.85)*(.6+.4*Math.abs(Math.sin(u*28)));p.setXYZ(j,u*L,u*.9-u*u*.75+Math.abs(v)*.12,v*w);}
  sh.rotateY(-k/8*2*PI+R(-.2,.2));const g=sh.toNonIndexed(),col=[];const pp=g.attributes.position;for(let j=0;j<pp.count;j++){const d=Math.hypot(pp.getX(j),pp.getZ(j))/L;col.push(.45+.7*d,.55+.6*d,.35+.4*d);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.deleteAttribute('uv');gs.push(g);}return mergeGeometries(gs);})();
 const fernM=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});
 scat(P,fernG,fernM,1500,()=>{const a=R(0,6.283),r=R(3,58),x=Math.sin(a)*r,z=-4+Math.cos(a)*r;if(strD(x,z)<2.4||pathD(x,z)<1.6||!clear(x,z,2.6))return null;return[x,hgt(x,z),z,R(.7,1.5),R(0,6.3),[0x5f8a3a,0x7a9a3a,0xb09a40,0x6a8a40,0xc08a3a][Math.floor(R(0,5))]];});
 // bushes (low autumn shrubs)
 const bushG=canopy(4,1,.8).translate(0,-2.4,0);
 scat(P,bushG,leafMat,260,()=>{const a=R(0,6.283),r=R(16,60),x=Math.sin(a)*r,z=-4+Math.cos(a)*r;if(!ok(x,z,2.4,3)||!clear(x,z,5))return null;return[x,hgt(x,z),z,R(.45,.8),R(0,6.3),AUT[Math.floor(R(0,AUT.length))]];});
 // rocks: mossy boulders + bank stones
 scatInk(P,rockG[0],rockM,70,()=>{const a=R(0,6.283),r=R(5,50),x=Math.sin(a)*r,z=-4+Math.cos(a)*r;if(!ok(x,z,2,3)||!clear(x,z,2.5))return null;return[x,hgt(x,z)+.05,z,R(.4,1.2),R(0,6),[0x9a9a7a,0x7f8f5a,0x8a9468][Math.floor(R(0,3))]];});
 scatInk(P,rockG[1],rockM,110,i=>{const x=R(-60,60);const s=i%2?1:-1,z=sz(x)+s*R(1.7,2.6);if(Math.abs(x-BX)<3||Math.abs(x-SX)<2.5||!clear(x,z,1.2))return null;return[x,hgt(x,z)+.02,z,R(.3,.75),R(0,6),[0x9a9888,0x7f8a64][i%2]];});
 // path pebbles, leaf piles and roots so the path reads as a woodland track
 scatInk(P,rockG[2],rockM,260,i=>{const z=R(-70,60),x=px(z)+R(-1.9,1.9);if(!clear(x,z,.5))return null;return[x,hgt(x,z)+.01,z,R(.05,.16),R(0,6),[0xb8ad98,0x9a9484,0xc8c0aa][i%3]];});
 scat(P,leafG,LM(0xffffff,{side:THREE.DoubleSide}),2600,()=>{const z=R(-70,60),x=px(z)+R(-1.6,1.6)*Math.sqrt(rnd());return[x,hgt(x,z)+.035,z,R(.8,1.5),R(0,6.3),AUT[Math.floor(R(0,AUT.length))],1,R(-.3,.3),R(-.3,.3)];},0);
 // stepping stones
 const stones=[];for(let k=-3;k<=3;k++){const z=SZ+k*1.05,x=SX+Math.sin(k*1.3)*.35;stones.push([x,WY+.12,z]);}
 scatInk(P,rockG[2],rockM,stones.length,i=>[stones[i][0],WY-.02,stones[i][2],.42,i,0xb8b4a0,.85]);scat(P,new THREE.SphereGeometry(1,10,5,0,2*PI,0,PI/2),LM(0x6f9a3a),stones.length,i=>[stones[i][0]+.1,WY+.24,stones[i][2]+.04,.16,0,0xffffff,.3],0);
 // mushrooms (red with white spots, and tan ones) round logs and tree bases
 const capG=new THREE.SphereGeometry(1,14,7,0,2*PI,0,PI/2).scale(1,.62,1),stemG=new THREE.CylinderGeometry(.42,.55,1.4,8).translate(0,.7,0),dotG=new THREE.IcosahedronGeometry(.16,0);
 const mush=[],dots=[];const addM=(x,z,n)=>{for(let k=0,tr=0;k<n&&tr<40;tr++){const xx=x+R(-.8,.8),zz=z+R(-.8,.8),s=R(.07,.15);if(mush.some(q=>Math.hypot(q[0]-xx,q[2]-zz)<(q[3]+s)*2.4))continue;if(LOGS.some(([lx,lz,lry,lL,lr])=>{const dx=xx-lx,dz=zz-lz,ax=Math.cos(lry),az=-Math.sin(lry),al=dx*ax+dz*az;return Math.abs(al)<lL/2+.4&&Math.hypot(dx-al*ax,dz-al*az)<lr+s*2.4;}))continue;k++;const y=hgt(xx,zz)-.02,red=rnd()<.6;mush.push([xx,y,zz,s,R(0,6),red?0xd02a2a:0xd8a060]);if(red){const nd=7+Math.floor(R(0,3));for(let d=0;d<nd;d++){const a=d/nd*6.28+R(-.3,.3),rr=d===0?R(0,.12):d%2?R(.3,.5):R(.6,.8);const ux=Math.cos(a)*rr,uy=.62*Math.sqrt(1-rr*rr),uz=Math.sin(a)*rr;const nv=new THREE.Vector3(ux,uy/(.62*.62),uz).normalize();const eu=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),nv));const k=2.2*s;dots.push([xx+ux*k+nv.x*.03*s,y+s*1.35+uy*k+nv.y*.03*s,zz+uz*k+nv.z*.03*s,s*R(.26,.4),eu.y,0xfffaf0,.28,eu.x,eu.z]);}}}};
 // ---------- mossy logs ----------
 const lb=new Bld(),ringTx=ctex(128,128,(x,w,h)=>{x.fillStyle='#e6c898';x.fillRect(0,0,w,h);for(let r=58;r>2;r-=R(3,6)){x.strokeStyle=`rgba(${R(130,170)|0},${R(85,110)|0},55,.6)`;x.lineWidth=R(1,2.2);x.beginPath();x.ellipse(64,64,r,r*R(.93,1),0,0,7);x.stroke();}x.strokeStyle='rgba(90,55,30,.55)';x.lineWidth=2;for(let i=0;i<4;i++){const a=R(0,6.3);x.beginPath();x.moveTo(64,64);x.lineTo(64+Math.cos(a)*R(30,58),64+Math.sin(a)*R(30,58));x.stroke();}x.lineWidth=9;x.strokeStyle='#5a3a22';x.beginPath();x.arc(64,64,60,0,7);x.stroke();});
 const bark2=ctex(256,256,(x,w,h)=>{x.fillStyle='#a8865f';x.fillRect(0,0,w,h);for(let i=0;i<44;i++){const a=rnd()*w;x.fillStyle=`rgba(${R(55,80)|0},${R(35,50)|0},${R(20,30)|0},${R(.55,.85)})`;x.beginPath();x.moveTo(a,0);for(let y=0;y<=h;y+=16)x.lineTo(a+Math.sin(y*.05+i)*4,y);for(let y=h;y>=0;y-=16)x.lineTo(a+R(2,5)+Math.sin(y*.05+i)*4,y);x.fill();}for(let i=0;i<90;i++){x.fillStyle='rgba(240,220,190,.3)';x.fillRect(rnd()*w,rnd()*h,R(2,6),R(8,30));}});
 const mossTx=ctex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<4000;i++){const u=rnd()*w,v=rnd()*h,cv=Math.exp(-Math.pow((u-w/2)/(w*.26),4));if(rnd()>cv)continue;x.fillStyle=['#7aa83c','#6a9a36','#94b84a','#86b040','#a8c858'][i%5];x.beginPath();x.ellipse(u,v,R(3,9),R(3,7),R(0,3),0,7);x.fill();}for(let i=0;i<700;i++){const u=w/2+R(-50,50),v=rnd()*h;x.fillStyle='rgba(205,235,130,.8)';x.fillRect(u,v,2,2);}});
 const ringM=LM(0xffffff,{map:ringTx}),mossM=LM(0xffffff,{map:mossTx,alphaTest:.45,side:THREE.DoubleSide}),fungM=LM(0xe8c08a),stubM=LM(0xffffff,{map:rep(bark2,1,1)});const logTufts=[];
 LOGS.forEach(([x,z,ry,L,r],li)=>{const y=hgt(x,z)+r*.78,ax=[-Math.cos(ry),0,Math.sin(ry)],sd=[Math.sin(ry),0,Math.cos(ry)];const at=(al,up,side)=>[x+ax[0]*al+sd[0]*side,y+up,z+ax[2]*al+sd[2]*side];
  const g=new THREE.CylinderGeometry(r,r*1.07,L,24,14,true);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),th=Math.atan2(X,Z),al=Y/L;const f=1+.03*Math.sin(th*6+al*5+li)+.02*Math.sin(al*17+li*2)+.06*Math.exp(-Math.pow((al-.2)*10,2))*Math.max(0,Math.cos(th-1.2));p.setXYZ(i,X*f,Y,Z*f);}g.computeVertexNormals();}
  lb.a(g,LM(0xffffff,{map:rep(bark2,2,Math.max(1,L/2.6))}),[x,y,z],[0,ry,PI/2]);
  for(const s of[-1,1])lb.a(new THREE.CircleGeometry(r*(s>0?1.07:1)*.985,24),ringM,[x+Math.cos(ry)*s*(L/2-.01),y,z-Math.sin(ry)*s*(L/2-.01)],[0,ry+s*PI/2,0]);
  lb.a(new THREE.CylinderGeometry(r*1.07,r*1.14,L*.8,22,6,true,PI/2-1.2,2.4),mossM,[x,y,z],[0,ry,PI/2]);
  for(let k=0;k<4;k++){const al=R(-.4,.4)*L,sg=k%2?1:-1;lb.sph(r*R(.22,.32),fungM,at(al,r*R(-.15,.25),sg*r*1.0),[1,.28,1]);}
  for(let k=0;k<2;k++){const al=R(-.35,.35)*L;lb.cyl(.05,.09,R(.4,.8),stubM,at(al,r*.85,(k?1:-1)*r*.3),[k?.5:-.5,ry,0],7);}
  for(let k=0;k<26;k++){const al=R(-.38,.38)*L,sw=R(-.35,.35)*r;logTufts.push([...at(al,Math.sqrt(Math.max(0,r*r-sw*sw))*1.04,sw),R(.35,.6),R(0,6),[0x7aa83c,0x94b84a,0x5f9032][k%3]]);}
  addM(x+Math.sin(ry)*(r+.5),z+Math.cos(ry)*(r+.5),5);});
 scat(P,tuftG,tuftM,logTufts.length,i=>logTufts[i],0);
 lb.done(P,INK1,[ringM,mossM]);
 near.slice(0,40).forEach((q,i)=>{if(i%3===0)addM(q[0]+1.1,q[2]+.8,3);});addM(-2,6,4);addM(4,-4,3);
 const DR=dressCams(cams,hgt,(x,z)=>strD(x,z)>2.3&&Math.hypot(x-BX,z-BZ)>5.5,20);const dLeaf=[],dFern=[],dRock=[];
 DR.forEach(([x,y,z,mh,ry],i)=>{for(let k=0;k<16;k++){const xx=x+R(-.8,.8),zz=z+R(-.8,.8);dLeaf.push([xx,hgt(xx,zz)+.035,zz,R(.8,1.5),R(0,6.3),AUT[Math.floor(R(0,AUT.length))],1,R(-.3,.3),R(-.3,.3)]);}
  const k=i%4,onPath=pathD(x,z)<1.5;if(!onPath&&k!==1)dFern.push([x,y,z,Math.min(R(.55,1.05),mh/.85),ry,[0x5f8a3a,0x7a9a3a,0xb09a40,0x6a8a40,0xc08a3a][i%5]]);else dRock.push([x,y+.02,z,Math.min(R(.12,.32),mh/.8),ry,[0xb8b098,0xa8a088,0xc4bca4][i%3]]);if(i%9===4&&!onPath&&mh>.3)addM(x+R(-.5,.5),z+R(-.5,.5),1);});
 scat(P,leafG,LM(0xffffff,{side:THREE.DoubleSide}),dLeaf.length,i=>dLeaf[i],0);scat(P,fernG,fernM,dFern.length,i=>dFern[i]);scatInk(P,rockG[0],rockM,dRock.length,i=>dRock[i]);
 scatInk(P,stemG,LM(0xf4ead8),mush.length,i=>[mush[i][0],mush[i][1],mush[i][2],mush[i][3],0,0xffffff]);
 scatInk(P,capG,GL(0xffffff,.45),mush.length,i=>[mush[i][0],mush[i][1]+mush[i][3]*1.35,mush[i][2],mush[i][3]*2.2,mush[i][4],mush[i][5]]);
 scat(P,new THREE.SphereGeometry(1,12,6),LM(0xffffff,{emissive:0x8a8278}),dots.length,i=>dots[i],0);
 // ---------- wooden bridge over the stream ----------
 const bb=new Bld(),pl=LM(0xd9b48a,{map:rep(TXS.plank,.4,.4)}),bw=LM(0x9a6a40,{map:TX.wood}),bw2=LM(0x7a5030,{map:TX.wood});
 const BL=9,by=t=>.55+.4*Math.sin((t+.5)*PI);                       // deck arch along its length, t -.5..+.5
 for(let i=0;i<=22;i++){const t=i/22-.5,z=BZ+t*BL;bb.box(2.4,.12,.36,i%3?pl:bw,[BX,by(t),z],[(Math.cos((t+.5)*PI))*.35,R(-.03,.03),0]);}
 for(const s of[-1.15,1.15]){for(let i=0;i<=4;i++){const t=i/4-.5,z=BZ+t*BL;bb.cyl(.09,.11,1.1+(i===0||i===4?1.4:.2),bw2,[BX+s,by(t)+.45-(i===0||i===4?.7:0),z],null,7);}
  for(let i=0;i<16;i++){const t0=i/16-.5,t1=(i+1)/16-.5;const y0=by(t0)+.95,y1=by(t1)+.95,z0=BZ+t0*BL,z1=BZ+t1*BL;bb.box(.1,.1,Math.hypot(z1-z0,y1-y0)+.02,bw,[BX+s,(y0+y1)/2,(z0+z1)/2],[-Math.atan2(y1-y0,z1-z0),0,0]);}
  bb.box(.12,.14,BL+.4,bw2,[BX+s,.2,BZ],null);}
 for(const e of[-1,1])bb.box(2.8,.35,.8,LM(0xffffff,{map:TX.stone}),[BX,.05,BZ+e*(BL/2+.1)]);
 bb.done(P,INK1);
 // ---------- floating leaves on the stream ----------
 const FL=new THREE.InstancedMesh(leafG,LM(0xffffff,{side:THREE.DoubleSide}),90),fl=[];for(let i=0;i<90;i++){fl.push([rnd(),R(-1.6,1.6),R(0,6.3)]);FL.setColorAt(i,new THREE.Color(AUT[i%AUT.length]));}P.add(FL);
 const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),E4=new THREE.Euler(),V1=new THREE.Vector3(),V2=new THREE.Vector3(1.4,1,1.4);
 // ---------- sun shafts (soft additive tubes along the sun direction) ----------
 const shM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{t:{value:0},c:{value:hx(0xffd090)},op:{value:.22}},
  vertexShader:'varying vec3 n,vw;varying vec2 vu;void main(){vu=uv;vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);vw=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform float t,op;uniform vec3 c;varying vec3 n,vw;varying vec2 vu;void main(){float f=pow(abs(dot(normalize(n),normalize(vw))),2.2);float a=f*smoothstep(0.,.18,vu.y)*smoothstep(1.,.45,vu.y)*op*(.75+.25*sin(t*.7+vu.x*31.)*sin(t*.4+vu.x*13.));gl_FragColor=vec4(c*a,a);}'});
 const sd=new THREE.Vector3(.38,.3,-.88).normalize(),qq=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),sd);
 [[-3,6,2.6],[4,-2,1.8],[-8,1,1.4],[9,8,2.2],[1,-16,1.6],[-12,-8,2],[2,18,1.5],[12,-9,1.3],[-6,-22,2.4],[-1,-30,1.8],[6,-14,1.2],[-15,10,1.6]].forEach(([x,z,r])=>{const L=34;const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.25,L,20,1,true).translate(0,L/2,0),shM);m.quaternion.copy(qq);m.position.set(x,hgt(x,z)-.5,z);m.renderOrder=5;m.frustumCulled=false;P.add(m);});
 // dust motes glinting in the shafts
 const motes=[];for(let i=0;i<60;i++){const x=R(-12,12),z=R(-18,18),y=R(.6,5);motes.push([glow(P,[x,hgt(x,z)+y,z],0xffe0a0,R(.08,.18),.9),x,y,z,R(0,6)]);}
 const crows=birds(P,7,[0,0,-30],55,34,0x2a1a14,1.5);
 S.tick=t=>{shM.uniforms.t.value=t;crows(t);
  fl.forEach(([u,off,ph],i)=>{const x=-70+fr(u+t*.012)*140,z=sz(x)+off*.8;E4.set(0,ph+t*.2,0);Q4.setFromEuler(E4);V1.set(x,WY+.02+Math.sin(t*2+ph)*.015,z);M4.compose(V1,Q4,V2);FL.setMatrixAt(i,M4);});FL.instanceMatrix.needsUpdate=true;
  motes.forEach(([g,x,y,z,ph])=>{g.position.set(x+Math.sin(t*.3+ph)*.6,hgt(x,z)+y+Math.sin(t*.5+ph*2)*.4,z+Math.cos(t*.25+ph)*.5);g.material.opacity=.5+.4*Math.sin(t*1.5+ph*3);});};
 // ---------- ground cover: dense low tufts, ferns, litter, pebbles, twigs and flowers under every cam's frame bottom and the orbit ring ----------
 {const GC={n:240,no:2600,ok:(x,z)=>strD(x,z)>2.3&&Math.hypot(x-BX,z-BZ)>5.5&&clear(x,z,.5)&&!LOGS.some(([lx,lz,lry,lL,lr])=>{const dx=x-lx,dz=z-lz,ax=Math.cos(lry),az=-Math.sin(lry),al=dx*ax+dz*az;return Math.abs(al)<lL/2+.3&&Math.hypot(dx-al*ax,dz-al*az)<lr+.3;}),bare:(x,z)=>pathD(x,z)<1.35,
  leafG,fernG,fernM,tuft:[0x8ab048,0x6f9a3a,0xd8b060,0x5f8a34,0xa8b850,0x7aa040],fern:[0x5f8a3a,0x7a9a3a,0xb09a40,0x6a8a40,0xc08a3a],litter:AUT,rock:[0xb8b098,0xa8a088,0xc4bca4,0x9a9a7a],twig:[0x6b4426,0x7a5030,0x5a3a22],flower:[0xf4f0e0,0xf6d040,0xc860c0,0xf08a40,0xffffff]},cp=[];for(const c of Object.values(cams))for(let u=0;u<=1.001;u+=.05)cp.push([lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)]);
  const camFar=(x,z)=>cp.every(q=>Math.hypot(q[0]-x,q[1]-z)>1.5),pts=[];
  for(const c of Object.values(cams))for(const e of[0,.25,.5,.75,1]){const p=c[0].map((v,i)=>lerp(v,c[1][i],e)),l=c[2].map((v,i)=>lerp(v,(c[3]||c[2])[i],e));if(p[1]-hgt(p[0],p[2])>14)continue;
   let dx=l[0]-p[0],dz=l[2]-p[2];const L=Math.hypot(dx,dz);if(L<1)continue;dx/=L;dz/=L;const hw=Math.tan((c[4]||46)*PI/360)*.5625;
   for(let k=0;k<GC.n;k++){const D=LR(1.6,Math.min(18,L*.95)),lat=LR(-1,1)*(hw*D+1.2),x=p[0]+dx*D-dz*lat,z=p[2]+dz*D+dx*lat;if(!GC.ok(x,z)||!camFar(x,z))continue;
    const y=hgt(x,z),mh=Math.min(p[1]+(l[1]-p[1])*D/L-y-.25,1.3);if(mh<.12)continue;pts.push([x,y,z,mh,D]);}}
  const O={c:[0,1,-4],r:17};for(let k=0;k<GC.no;k++){const a=LR(0,6.283),r=LR(O.r*.25,O.r+4),x=O.c[0]+Math.sin(a)*r,z=O.c[2]+Math.cos(a)*r;if(!GC.ok(x,z)||!camFar(x,z))continue;pts.push([x,hgt(x,z),z,1.3,99]);}
  const pk=a=>a[Math.floor(LR(0,a.length))],tu=[],fe=[],li=[],pb=[],tw=[],fl=[];
  pts.forEach(([x,y,z,mh,D])=>{const sc=Math.min(1,.35+D*.13);const bare=GC.bare&&GC.bare(x,z),q=LR();
   for(let k=0;k<4;k++){const xx=x+LR(-.6,.6),zz=z+LR(-.6,.6);li.push([xx,hgt(xx,zz)+.03,zz,LR(.7,1.4),LR(0,6.3),pk(GC.litter),1,LR(-.3,.3),LR(-.3,.3)]);}
   if(bare){if(q<.35)pb.push([x,y+.01,z,LR(.05,.14),LR(0,6),pk(GC.rock)]);else if(q<.5&&GC.twig)tw.push([x,y+.03,z,1,LR(0,6.3),pk(GC.twig),LR(.3,.8),PI/2,0]);return;}
   if(q<.58){for(let k=0;k<3;k++){const xx=x+LR(-.35,.35),zz=z+LR(-.35,.35);tu.push([xx,hgt(xx,zz),zz,Math.min(LR(.9,1.7)*sc,mh/.5),LR(0,6.3),pk(GC.tuft),LR(.8,1.3)]);}}
   else if(q<.76)fe.push([x,y,z,Math.min(LR(.4,.8)*sc,mh/.9),LR(0,6.3),pk(GC.fern)]);
   else if(q<.86)pb.push([x,y+.01,z,Math.min(LR(.07,.22),mh/.8),LR(0,6),pk(GC.rock)]);
   else if(q<.92&&GC.twig)tw.push([x,y+.03,z,1,LR(0,6.3),pk(GC.twig),LR(.4,1),PI/2,0]);
   else if(mh>.4&&D>4.5){const s=LR(.8,1.3);tu.push([x,y,z,s,LR(0,6.3),pk(GC.tuft),1]);fl.push([x+LR(-.05,.05),y+.28*s,z+LR(-.05,.05),LR(.8,1.2)*(GC.flS||1),LR(0,6),pk(GC.flower)]);}});
  scat(P,tuftG,tuftM,tu.length,i=>tu[i],0);scat(P,GC.leafG,LM(0xffffff,{side:THREE.DoubleSide}),li.length,i=>li[i],0);scat(P,GC.fernG,GC.fernM,fe.length,i=>fe[i],0);scatInk(P,rockG[2],rockM,pb.length,i=>pb[i]);
  if(tw.length)scat(P,new THREE.CylinderGeometry(.018,.03,1,5),LM(0xffffff),tw.length,i=>tw[i],0);
  scat(P,GC.flG||new THREE.IcosahedronGeometry(.05,1),LM(0xffffff,{vertexColors:!!GC.flG,emissive:0x221810}),fl.length,i=>fl[i],0);}
 S.spots={path:[px(10),hgt(px(10),10),10],bridge:[BX,by(0),BZ],stones:[SX,WY+.12,SZ],log:[LG[0]+.6,hgt(LG[0]+.6,LG[1]+1.4),LG[1]+1.4],clearing:[0,hgt(0,-2),-2],heroTree:[hero[0]+3,hgt(hero[0]+3,hero[2]+3),hero[2]+3],pathFar:[px(-34),hgt(px(-34),-34),-34]};
 const sp=S.spots;
 S.cams=cams;
 S.orbit={c:[0,1,-4],r:17,h:7};
});
