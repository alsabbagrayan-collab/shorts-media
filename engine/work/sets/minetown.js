// ===== MINETOWN: smoky orange dusk over a coal-mining valley. A pit-head winding tower with turning wheels, mine tubs rolling on rails, slag heaps, rows of terraced cottages with glowing windows stepping up the hillside on stone terraces, a chapel, smoking chimneys, glowing lamp posts, embers and dust, dark hills against an orange-violet sky.
defSet('minetown',{title:'Mine Town',desc:'Smoky orange dusk in a coal-mining valley: a tall pit-head winding tower with two turning wheels, brick engine house and colliery chimney, mine tubs rolling along narrow rails, black slag heaps, rows of terraced miners cottages with glowing windows stepping up the hill on stone terraces, a stone chapel, smoking chimneys, glowing lamp posts, drifting embers, dark hills against an orange-violet sky.',
 pal:['#f08a3a ember orange','#5a3a6a dusk violet','#26201e coal black','#a85a40 cottage brick','#ffd070 window glow'],
 mood:{sun:0xff9a58,si:1.9,sd:[-.7,.14,-.7],h:1.05,hc:0xc8a0c0,hg:0x4a3a3a,fog:0xb8705a,fn:45,ff:360,tint:[1.05,.96,.95],ink:.9,css:'saturate(1.22) contrast(1.1) brightness(1.02)',warm:'rgba(255,120,60,.14)',leak:.8,rays:.6},
 sky:{top:0x3a2c5e,mid:0xb05a62,hor:0xf09048,sun:[-.7,.05,-.7],sunC:0xff7a30,sunSize:1.6,glow:1,cl:{c:0xd08070,shade:0x4a3048,cover:.46,cover2:.36,speed:.7,scale:1.2,soft:.22},
  ranges:[{c:0x4a3446,h:58,r:640,rough:.7},{c:0x3a2a38,h:40,r:570,rough:1}]},
 weather:'embers',wx:{n:520,s:.05}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const HEAPS=[[-42,-72,46,30],[38,-88,40,26],[-84,12,40,22]];
 const terr=x=>{if(x<17)return 0;const u=(x-17)/10,k=Math.floor(u);return 3.6*(k+ss(.82,1,u-k));};
 const hgt=(x,z)=>{let y=Math.min(terr(x),21.6)+ss(70,200,x)*(x-70)*.3+(x<15?.03*nz(x*4,z*4,2):0);const r=Math.hypot(x,z);y+=ss(90,380,r)*(26+16*nz(x*.25,z*.25,.7))*ss(60,110,x<0?-x+40:x+60);
  for(const[cx,cz,R0,H]of HEAPS){const d=Math.hypot(x-cx,z-cz)*(1+.06*Math.sin(Math.atan2(z-cz,x-cx)*5));if(d<R0)y=Math.max(y,H*Math.pow(1-d/R0,1.15));}return y;};
 const heapAt=(x,z)=>HEAPS.some(([cx,cz,R0])=>Math.hypot(x-cx,z-cz)<R0*.92);
 const wb=(w,h,d,s=2.5)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*D[f][0]/s,uv.getY(i)*D[f][1]/s);}return g;};
 const brickT=ctex(256,256,(x,w,h)=>{x.fillStyle='#6a5a50';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let q=-1;q<9;q++){const v=R(.78,1.05);x.fillStyle=`rgb(${168*v|0},${86*v|0},${62*v|0})`;x.fillRect(q*32+(r%2)*16+1,r*16+1,30,14);}for(let i=0;i<30;i++){x.fillStyle=`rgba(20,15,15,${R(.06,.2)})`;x.fillRect(rnd()*w,0,R(4,20),h);}},[1,1]);
 const stoneT=ctex(256,256,(x,w,h)=>{x.fillStyle='#5a544c';x.fillRect(0,0,w,h);for(let r=0;r<6;r++)for(let q=-1;q<5;q++){const v=R(.8,1.08);x.fillStyle=`rgb(${150*v|0},${138*v|0},${120*v|0})`;x.fillRect(q*64+(r%2)*32+2,r*43+2,60,39);}},[1,1]);
 const brickB=LM(0xffffff,{map:brickT}),stoneB=LM(0xffffff,{map:stoneT}),copeM=LM(0xc8bca8,{map:stoneT}),slateM=GL(0x4a4a5a,.3,.2,{map:rep(TX.tiles,.6,.6)}),cobM=GL(0x8a7e74,.7,.02,{map:rep(TXS.cobble,1,1)});
 const black=GL(0x1e1c1e,.35,.35),iron=GL(0x3a3434,.4,.5),rust=GL(0x8a3a22,.45,.3),steel=GL(0xb8bcc4,.25,.85),wdM=LM(0x8a6a4a,{map:TX.wood}),red=GL(0xb02a20,.3),brass=GL(0xf0b429,.2,.85),coalM=LM(0x1c1a1c);
 const DOOR=[GL(0x2a5a3a,.35),GL(0x8a2a22,.35),GL(0x2a3a6a,.35),GL(0x5a3a2a,.35)];
 const cams={
  wheelLow:[[-26,.7,25],[-23,.8,22.5],[2,9.5,0],[2,10.5,0],56,14],
  cartGlide:[[-14,1.4,27.5],[2,1.5,28.5],[-4,8,2],[3,8.5,0],52,14],
  headPush:[[8,3,48],[4,2.2,34],[1,9,0],[1,10.5,0],50,12],
  craneUp:[[16,1.6,20],[18,24,34],[0,8,0],[-30,6,-60],46,10],
  streetWalk:[[-16,1.65,-30.5],[2,1.7,-30.5],[30,5,-30],[40,7,-29],46,12],
  terraceStreet:[[38.3,8.85,30],[38.3,8.9,16],[37,8,-10],[36,8,-24],44,12],
  chapelView:[[14,1,38],[13,1.1,34],[0,9,0],[-4,10,-8],42,14],
  highWide:[[80,48,60],[68,54,50],[0,6,-10],[-4,6,-14],46,8]};
 const KEEP=[];for(const c of Object.values(cams))if(c[0][1]<15)for(let u=0;u<=1.001;u+=.25){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,70);KEEP.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const clearC=(x,z,r=3)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 const BLD=[];const inB=(x,z,m=0)=>BLD.some(([a,b,c,d])=>x>a-m&&x<b+m&&z>c-m&&z<d+m);
 // ---------- ground ----------
 const gcol=(x,z,y,s)=>{if(heapAt(x,z))return nz(x*3,z*3,2)>.3?0x3a3234:0x26222a;const m=nz(x*2.5,z*2.5,2);if(x<16&&Math.hypot(x,z)<38)return m>.45?0x4a4038:m>-.1?0x7a6a58:0x8a7a62;
  if(x>=17&&x<75&&Math.abs(z)<50){const u=(x-17)/10;if(u-Math.floor(u)<.25)return 0x6a6058;}if(s>.45)return 0x5a5040;return m>.4?0x6a7238:m>-.2?0x5a6a32:0x7a7a3e;};
 const fT=(o)=>{const n=o.n||380,A=o.A||560,k=o.k||7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+(o.cx||0),z=f(p.getZ(i))+(o.cz||0);p.setXYZ(i,x,o.h(x,z),z);uv.setXY(i,x/o.ts,z/o.ts);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.94+.12*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=o.tex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;return m;};
 fT({cx:10,h:hgt,ts:4,tex:TX.grass,col:gcol});
 const b=new Bld(),LAMPS=[],CHS=[];
 // ---------- terraces: retaining walls, cobbled streets, rows of cottages ----------
 for(let k=0;k<5;k++){const xw=10*k+26.1,y0=3.6*k;for(let z=-50;z<50;z+=10){if(z<0&&z+10>-4){b.a(wb(1.8,3.6+.7,6),stoneB,[xw,y0+1.95,z+3]);b.a(wb(1.8,3.6+.7,6),stoneB,[xw,y0+1.95,z+3]);continue;}b.a(wb(1.8,4.3,10),stoneB,[xw,y0+1.95,z+5]);b.a(wb(.5,.25,10,1.2),copeM,[xw+.7,y0+4.2,z+5]);}
  for(let i=0;i<12;i++)b.a(wb(1.8/12+.02,3.6*(i+1)/12,4,1.2),copeM,[10*k+25.2+i*.15+.07,y0+1.8*(i+1)/12,-2]);
  if(k>0){const xs=10*k+18.2;for(let z=-50;z<50;z+=10)b.a(wb(2.6,.06,10,1.2),cobM,[xs,y0+.03,z+5]);}}
 const house=(xc,y,z0,n)=>{const W=5.4,D=n*5;gable(b,xc,y,z0+D/2,W,D,5.6,[brickB,stoneB][(z0/20|0)&1]||brickB,slateM,0,{win:0,rh:2.2});BLD.push([xc-W/2,xc+W/2,z0,z0+D]);
  for(let i=0;i<n;i++){const z=z0+i*5,lit=()=>rnd()<.75?WIN.lit:WIN.day;b.box(.1,1.9,1,DOOR[(i+z0)&3],[xc-W/2-.04,y+.95,z+1.3]);b.box(.12,.12,1.3,copeM,[xc-W/2-.08,y+2,z+1.3]);b.box(.6,.2,1.3,copeM,[xc-W/2-.3,y+.1,z+1.3]);
   for(const[zz,yy]of[[3.4,1.5],[1.3,4.2],[3.4,4.2]]){b.box(.1,1.2,.9,lit(),[xc-W/2-.04,y+yy,z+zz]);b.box(.3,.12,1.1,copeM,[xc-W/2-.1,y+yy-.66,z+zz]);b.box(.1,1.2,.9,lit(),[xc+W/2+.04,y+yy+(yy<2?2.7:0),z+zz]);}
   b.a(wb(.7,1.6,1,1.2),brickB,[xc,y+5.6+2.2,z]);for(const s of[-.18,.18])b.cyl(.1,.12,.4,GL(0xa85a3a,.5),[xc+s,y+5.6+3.2,z],null,8);if(rnd()<.3)CHS.push([xc,y+5.6+3.5,z]);}};
 for(let k=1;k<=5;k++){const xc=10*k+22.2,y=3.6*k;for(const[z0,z1]of[[-46,-4],[0,46]]){let z=z0;while(z<z1-4){const n=Math.min(4,Math.floor((z1-z)/5));if(n<1)break;house(xc,y,z,n);z+=n*5+.01;}}}
 // lamps along the terrace streets
 const poolM=new THREE.MeshBasicMaterial({map:dotTx,color:0xffa050,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending,fog:true}),poolG=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);
 const lampP=(x,y,z)=>{const pm=new THREE.Mesh(poolG,poolM);pm.position.set(x,y+.08,z);pm.scale.set(9,1,9);pm.renderOrder=2;P.add(pm);b.cyl(.07,.1,3.6,black,[x,y+1.8,z],null,8);b.cyl(.18,.22,.3,black,[x,y+.15,z],null,8);b.box(.36,.46,.36,GL(0xfff0c0,.2,0,{emissive:0xffc060,emissiveIntensity:.9}),[x,y+3.85,z]);b.cyl(0,.3,.28,black,[x,y+4.22,z],null,4);LAMPS.push(glow(P,[x,y+3.85,z],0xffb860,2.4,.8));};
 for(let k=1;k<=5;k++)for(let z=-42;z<46;z+=14)lampP(10*k+17.4,3.6*k,z);for(const[x,z]of[[-6,10],[10,6],[16,-12],[-12,-10],[22,-6],[14,22]])lampP(x,0,z);
 // cobbled roads round the pit yard, with lamps
 for(let x=-20;x<24;x+=4)b.a(wb(4.02,.07,4,1.2),cobM,[x+2,.035,-30]);for(let x=-28;x<10;x+=4)b.a(wb(4.02,.07,4,1.2),cobM,[x+2,.035,34]);for(let z=-30;z<36;z+=4){if(z>6&&z<14)continue;b.a(wb(4,.07,4.02,1.2),cobM,[-30,.035,z+2]);}
 for(const[x,z]of[[-16,-27.5],[-2,-27.5],[12,-27.5],[-27.5,-16],[-27.5,0],[-27.5,18],[-14,22],[-4,22],[-24,16],[-20,36.5],[-8,36.5],[-27.5,30]])lampP(x,0,z);
 // chapel on the first terrace
 {const X=21,Z=30,L=7.6,Wd=9,H=7;b.a(wb(L,H,Wd),stoneB,[X,H/2,Z]);const tri=new THREE.Shape([new THREE.Vector2(-Wd/2-.3,0),new THREE.Vector2(0,3.8),new THREE.Vector2(Wd/2+.3,0)]);b.a(new THREE.ExtrudeGeometry(tri,{depth:L,bevelEnabled:false}).translate(0,0,-L/2),stoneB,[X,H,Z],[0,PI/2,0]);
  const an=Math.atan2(3.8,Wd/2+.3),sw=Math.hypot(Wd/2+.3,3.8)+.2;for(const q of[-1,1])b.a(new THREE.BoxGeometry(L+.6,.22,sw).rotateX(q*an).translate(0,1.9,-q*(Wd/2+.3)/2),slateM,[X,H+.05,Z]);
  const arch=new THREE.Shape();arch.moveTo(-.7,0);arch.lineTo(.7,0);arch.lineTo(.7,2.4);arch.absarc(0,2.4,.7,0,PI,false);arch.lineTo(-.7,0);const ag=new THREE.ExtrudeGeometry(arch,{depth:.08,bevelEnabled:false});
  for(const zz of[-2.6,0,2.6])b.a(ag,WIN.lit,[X-L/2-.06,2.4,Z+zz],[0,-PI/2,0]);for(const xx of[-2,1.4])for(const s of[-1,1])b.a(ag,WIN.lit,[X+xx,2.4,Z+s*(Wd/2+.02)],[0,s>0?0:PI,0]);
  b.a(new THREE.CircleGeometry(.9,20),WIN.lit,[X-L/2-.08,H+1.4,Z],[0,-PI/2,0]);b.box(.12,2.6,1.6,DOOR[0],[X-L/2-.05,1.3,Z+3.4]);b.box(1.6,.2,2.2,copeM,[X-L/2-.8,.1,Z+3.4]);
  b.a(wb(1.4,2.2,1.4,1.2),stoneB,[X-L/2+.4,H+4.6,Z]);b.a(new THREE.ConeGeometry(1.2,1.6,4).rotateY(PI/4),slateM,[X-L/2+.4,H+6.5,Z]);for(let z=Z-6;z<Z+7;z+=1)b.a(wb(.4,1,1.02,1.2),stoneB,[X-L/2-2.6,.5,z]);BLD.push([X-L/2-3,X+L/2,Z-Wd/2-.5,Z+Wd/2+.5]);}
 // ---------- pit head: headframe, pit bank, engine house, chimney, screens ----------
 {const H=22;for(const sx of[-2.4,2.4])for(const sz of[-2.2,2.2]){b.box(.45,H,.45,rust,[sx,H/2,sz]);}for(let y=3;y<H;y+=2.6)for(const sz of[-2.2,2.2]){b.box(5.2,.25,.25,rust,[0,y,sz]);b.box(.18,3.6,.18,rust,[0,y+1.3,sz],[0,0,.95]);}for(let y=3;y<H;y+=2.6)for(const sx of[-2.4,2.4])b.box(.25,.25,4.8,rust,[sx,y,0]);
  for(const sz of[-2.2,2.2]){const x0=-1.6,y0=H-1.5,x1=-15,L=Math.hypot(x1-x0,y0),a=Math.atan2(y0,x0-x1);b.box(L,.5,.5,rust,[(x0+x1)/2,y0/2,sz],[0,0,a]);for(let u=.15;u<.95;u+=.18)b.box(.2,y0*(1-u),.2,rust,[lerp(x0,x1,u),y0*(1-u)/2,sz]);}
  b.box(6.4,.5,6,rust,[0,H,0]);b.box(6.8,.1,6.4,wdM,[0,H+.3,0]);for(let x=-3.3;x<=3.3;x+=.8)b.box(.06,1,.06,iron,[x,H+.8,3.15]);b.box(6.8,.06,.06,iron,[0,H+1.3,3.15]);
  for(const sz of[-1.2,1.2])b.box(.4,1.8,.4,iron,[0,H+1.1,sz]);
  b.box(14,.3,9,wdM,[3,3,0]);for(const x of[-3,1,5,9])for(const z of[-4,4])b.box(.4,3,.4,iron,[x,1.5,z]);for(let x=-4;x<10;x+=1)b.box(.05,1,.05,iron,[x,3.6,-4.4]);b.box(14,.06,.06,iron,[3,4.1,-4.4]);
  for(let k=0;k<14;k++)b.box(2,.15,.9,wdM,[11.5+k*.0,3-k*.22,6+k*.8*0],[0,0,0]);
  b.a(wb(10,12,12),brickB,[-15,6,0]);const tri=new THREE.Shape([new THREE.Vector2(-6.3,0),new THREE.Vector2(0,3.6),new THREE.Vector2(6.3,0)]);b.a(new THREE.ExtrudeGeometry(tri,{depth:10,bevelEnabled:false}).translate(0,0,-5),brickB,[-15,12,0],[0,PI/2,0]);
  for(const q of[-1,1])b.a(new THREE.BoxGeometry(10.8,.22,6.9).rotateX(q*.52).translate(0,1.8,-q*3),slateM,[-15,12.05,0]);
  const arch=new THREE.Shape();arch.moveTo(-.9,0);arch.lineTo(.9,0);arch.lineTo(.9,4);arch.absarc(0,4,.9,0,PI,false);arch.lineTo(-.9,0);const ag=new THREE.ExtrudeGeometry(arch,{depth:.08,bevelEnabled:false});
  for(const z of[-3.5,0,3.5])b.a(ag,WIN.lit,[-9.96,3,z],[0,PI/2,0]);for(const x of[-17.5,-12.5])b.a(ag,WIN.lit,[x,3,6.03]);b.a(new THREE.CircleGeometry(1.1,20),WIN.lit,[-9.95,13.4,0],[0,PI/2,0]);
  b.a(new THREE.CylinderGeometry(1.3,2.2,34,4).rotateY(PI/4),LM(0xffffff,{map:rep(brickT,2,14)}),[-24,17,-10]);b.a(new THREE.CylinderGeometry(1.7,1.5,1.2,4).rotateY(PI/4),copeM,[-24,34.4,-10]);for(const y of[10,22])b.a(new THREE.CylinderGeometry(2.1-y/34*.9,2.1-y/34*.9,.4,4).rotateY(PI/4),black,[-24,y,-10]);
  const corrT=ctex(128,128,(x,w,h)=>{for(let i=0;i<32;i++){const v=i%2?.72:1;x.fillStyle=`rgb(${96*v|0},${90*v|0},${86*v|0})`;x.fillRect(i*4,0,4,h);}for(let i=0;i<16;i++){x.fillStyle=`rgba(150,64,30,${R(.2,.45)})`;x.fillRect(R(0,w),R(0,h*.4),R(2,7),R(30,120));}x.fillStyle='rgba(20,16,16,.5)';x.fillRect(0,h-6,w,6);},[1,1]);
  const corrM=LM(0xffffff,{map:corrT}),roofC=LM(0x6a5652,{map:corrT}),plM=LM(0x9a7a5a,{map:TX.wood});
  gable(b,11,2,-12,10,9,8,corrM,roofC,0,{floors:2,winM:WIN.lit,rh:2.6});for(const y of[2.1,5.9])b.box(10.2,.25,9.2,plM,[11,y,-12]);for(const x of[6.1,15.9])b.box(.3,8.2,.3,black,[x,6,-7.4]);
  for(const x of[6.5,11,15.5])for(const z of[-16,-8]){b.box(.5,2,.5,iron,[x,1,z]);b.box(.12,2.6,.12,iron,[x,1,z+(z<-12?2:-2)],[z<-12?-.75:.75,0,0]);}b.box(2.6,1.6,2.6,rust,[11,1.4,-12]);b.box(1.2,.8,1.2,black,[11,.4,-12]);
  const conv=(p0,p1)=>{const dx=p1[0]-p0[0],dy=p1[1]-p0[1],dz=p1[2]-p0[2],hz=Math.hypot(dx,dz),L=Math.hypot(hz,dy),ry=Math.atan2(-dz,dx),pt=Math.atan2(dy,hz),m=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2,(p0[2]+p1[2])/2],sx=Math.sin(ry),cz=Math.cos(ry);
   b.box(L,.18,1.1,black,m,[0,ry,pt]);for(const s of[-.6,.6])b.box(L,.6,.08,corrM,[m[0]+s*sx,m[1]+.25,m[2]+s*cz],[0,ry,pt]);b.box(L,.1,1.6,roofC,[m[0],m[1]+1.1,m[2]],[0,ry,pt]);
   const n=Math.max(2,Math.floor(L/2.4));for(let i=1;i<n;i++){const u=i/n,x=p0[0]+dx*u,y=p0[1]+dy*u,z=p0[2]+dz*u;for(const s of[-.5,.5])b.box(.18,y,.18,iron,[x+s*sx,y/2,z+s*cz]);b.box(.12,.12,1.2,iron,[x,y*.5,z],[0,ry,0]);}
   for(let i=0;i<Math.floor(L*3);i++){const u=R(.05,.95);b.a(new THREE.IcosahedronGeometry(R(.08,.16),0),coalM,[p0[0]+dx*u+R(-.3,.3)*sx,p0[1]+dy*u+.16,p0[2]+dz*u+R(-.3,.3)*cz]);}};
  conv([8.5,3.3,-3.6],[9,8.4,-7.6]);conv([11,4.5,-16.6],[11,.9,-24.5]);
  for(let i=0;i<60;i++){const a=R(0,6.28),r=Math.sqrt(rnd())*2.6;b.a(new THREE.IcosahedronGeometry(R(.15,.4),0),coalM,[11+Math.cos(a)*r,(2.7-r)*.45,-25.5+Math.sin(a)*r*.8],[R(0,3),R(0,3),0]);}b.a(new THREE.ConeGeometry(2.8,1.3,9),coalM,[11,.6,-25.5],null,[1,1,.8]);
  BLD.push([-4,10,-4.5,4.5],[-20.5,-9.5,-6.5,6.5],[-26.5,-21.5,-12.5,-7.5],[5.5,16.5,-17,-7],[7.5,14.5,-28.5,-16]);}
 // cables from sheaves to engine house
 for(const sz of[-1.2,1.2]){const x0=-2.2,y0=22.4,x1=-10,y1=9,L=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y0-y1,x0-x1);b.box(L,.06,.06,steel,[(x0+x1)/2,(y0+y1)/2,sz],[0,0,a]);}
 // tub tracks: main line and siding, sleepers, coal lumps, props, barrels, wheelbarrow
 const sl=new Bld();for(const[z,x0,x1]of[[8,-34,24],[12.4,-14,4],[19,-30,13]]){for(let x=x0;x<x1;x+=.6)sl.box(.22,.1,1.4,wdM,[x,.05,z]);for(const s of[-.45,.45])sl.box(x1-x0,.1,.06,steel,[(x0+x1)/2,.15,z+s]);}
 for(let i=0;i<30;i++){const x=R(-20,15),z=R(9.2,11);if(!clearC(x,z,.6))continue;sl.a(new THREE.IcosahedronGeometry(R(.08,.2),0),coalM,[x,.05,z],[R(0,3),R(0,3),0]);}
 const stack=(x,z)=>{for(let l=0;l<4;l++)for(let k=0;k<5-l;k++)sl.cyl(.14,.14,2.6,wdM,[x+(k-2+l*.5)*.3,.14+l*.26,z],[PI/2,0,0],8);BLD.push([x-1,x+1,z-1.4,z+1.4]);};stack(-6,16);stack(14,14);stack(-20,4);
 for(const[x,z,c]of[[3,15.5,0x6a3a22],[3.7,16.2,0x2a2a2e],[-11,15,0x6a3a22]]){sl.cyl(.32,.32,.9,GL(c,.5,.2),[x,.45,z],null,14);for(const y of[.2,.7])sl.tor(.33,.03,black,[x,y,z],[PI/2,0,0]);}
 {const x=8,z=16.5;sl.box(1.1,.4,.8,rust,[x,.6,z],[0,.3,0]);sl.cyl(.22,.22,.08,black,[x+.6,.22,z-.2],[PI/2,.3,0],12);for(const s of[-.3,.3])sl.box(1.4,.06,.06,wdM,[x-.6,.55,z+s],[0,.3,.2]);}
 sl.done(P,INK1);b.done(P,INK1,[WIN.day,WIN.lit]);
 // ---------- turning sheaves + moving cage ----------
 const sheaves=[];for(const sz of[-1.2,1.2]){const g=G(P,[0,22.4,sz]),q=new Bld(),R0=2.5;q.tor(R0,.14,red,[0,0,0]);q.tor(R0-.25,.06,black,[0,0,0]);for(let k=0;k<10;k++)q.box(.1,R0*2-.3,.12,red,[0,0,0],[0,0,k*PI/10]);q.cyl(.3,.3,.4,black,[0,0,0],[PI/2,0,0],12);q.done(g,INK1);sheaves.push(g);}
 const cage=G(P,[0,3,0]);{const q=new Bld();q.box(2.2,2.6,1.6,iron,[0,1.3,0]);q.box(2.3,.12,1.7,black,[0,2.65,0]);for(const s of[-.9,0,.9])q.box(.06,2.4,.06,iron,[s,1.3,.82]);q.box(1.6,1.8,.04,GL(0xffc860,.3,0,{emissive:0xffa040,emissiveIntensity:.4}),[0,1.2,-.6]);q.done(cage,INK1);}
 // ---------- mine tubs (roll back and forth) ----------
 const tubG=new Bld();tubG.box(1.4,.75,.95,rust,[0,.78,0]);tubG.box(1.46,.08,1.0,black,[0,1.16,0]);for(let i=0;i<10;i++)tubG.a(new THREE.IcosahedronGeometry(R(.12,.22),0),coalM,[R(-.55,.55),1.2+R(0,.12),R(-.35,.35)],[R(0,3),R(0,3),0]);for(const s of[-.45,.45])tubG.box(1.6,.1,.08,black,[0,.4,s]);tubG.box(.3,.08,.08,black,[.85,.45,0]);
 const tubW=new Bld();tubW.cyl(.22,.22,.08,black,[0,0,0],[PI/2,0,0],14);tubW.cyl(.08,.08,.1,steel,[0,0,0],[PI/2,0,0],8);const twg=tubW.geos(),tgs=tubG.geos();
 const mkTub=()=>{const g=G(P);for(const[ge,m]of tgs){add(g,ge,m);g.add(new THREE.Mesh(ge,INK1));}g.W=[];for(const x of[-.45,.45])for(const z of[-.48,.48]){const w=G(g,[x,.38,z]);for(const[ge,m]of twg){add(w,ge,m);w.add(new THREE.Mesh(ge,INK1));}g.W.push(w);}return g;};
 const TUBS=[0,1,2,3,4].map(()=>mkTub());const parked=[0,1,2].map(i=>{const g=mkTub();g.position.set(-10+i*1.7,0,12.4);return g;});
 for(const x of[-26.5,-24.8,-8.4,-6.7,-5,6,7.7])mkTub().position.set(x,0,19);{const q=new Bld();for(const x of[-30.3,13.3]){q.box(.3,.8,1.6,red,[x,.5,19]);for(const s of[-.5,.5])q.cyl(.14,.14,.3,steel,[x+(x<0?.3:-.3),.6,19+s],[0,0,PI/2],10);}q.done(P,INK1);}
 // ---------- greenery: dark pines on the hills, scrub, grass, heather ----------
 const PN=[];for(let i=0;i<600;i++){const a=R(0,6.28),r=R(60,330),x=Math.cos(a)*r,z=Math.sin(a)*r;if(heapAt(x,z)||inB(x,z,4)||(x>12&&x<80&&Math.abs(z)<55)||!clearC(x,z,5))continue;PN.push([x,hgt(x,z)-.2,z,R(1.2,2.2),R(0,6),[0x3a4a2a,0x4a5a30,0x2e3e24][i%3]]);}
 scat(P,pineGeo(0),pineM,PN.length,i=>PN[i]);
 const TR=[];for(let i=0;i<50;i++){const x=R(-40,14),z=R(18,60);if(inB(x,z,2)||!clearC(x,z,4))continue;TR.push([x,hgt(x,z)-.2,z,R(.7,1.1),R(0,6),[0x5a6a30,0x6a7038,0x4a5a2a][i%3]]);}trees(P,TR);
 const skipG=(x,z)=>inB(x,z,.3)||heapAt(x,z)||(Math.abs(z-8)<1&&x<25&&x>-35)||(Math.abs(z-12.4)<1&&x>-15&&x<5)||(Math.abs(z-19)<1&&x>-31&&x<14)||(Math.abs(z+30)<2.2&&x>-21&&x<25)||(Math.abs(x+30)<2.2&&z>-31&&z<37)||(Math.abs(z-34)<2.2&&x>-31&&x<11)||(x>17&&x<75&&Math.abs(z)<50&&(x-17)%10>=0&&(x-17)%10<2.6&&x>26);
 grass(P,22000,[-50,80,-60,60],hgt,()=>[0x6a7238,0x7a7a3e,0x5a6430,0x8a8040][Math.floor(R(0,4))],{skip:(x,z)=>skipG(x,z)||(x<12&&Math.hypot(x,z)<24&&rnd()<.75),s:1.2});
 scat(P,flowerG,flowerM,3500,()=>{const x=R(-50,80),z=R(-60,60);if(skipG(x,z)||nz(x*2,z*2,2)<0)return null;return[x,hgt(x,z),z,R(1,1.6),0,[0xb050a0,0xd070c0,0xf0d040,0xffffff][Math.floor(R(0,4))]];},0);
 // foreground dressing near low cameras: tufts, coal lumps, heather
 {const TU=[],ST=[],FL=[];for(const c of Object.values(cams))for(const j of[0,1]){const p=c[j],l=c[j+2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=p[1]-hgt(p[0],p[2]);if(h>4)continue;
   for(const m of[1.5,2.2,3,4])for(const sd of[-1,1]){const d=Math.max(1.7,h/.42*m*.75),lat=sd*d*R(.22,.36),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat;if(inB(x,z))continue;const y=hgt(x,z);
    for(let k=0;k<4;k++)TU.push([x+R(-.5,.5),y,z+R(-.5,.5),R(.6,1)*Math.min(1,.45+h*.4),R(0,6),[0x6a7238,0x7a7a3e,0x8a8040][k%3]]);for(let k=0;k<4;k++)ST.push([x+R(-.6,.6),y+.03,z+R(-.6,.6),R(.06,.14),R(0,6),[0x2a2628,0x3a3432,0x1e1c1e][k%3]]);for(let k=0;k<3;k++)FL.push([x+R(-.5,.5),y,z+R(-.5,.5),R(1,1.4),0,[0xb050a0,0xd070c0,0xf0d040][k]]);}}
  scat(P,tuftG,tuftM,TU.length,i=>TU[i],0);scatInk(P,rockG[2],LM(0x4a4446,{flatShading:true}),ST.length,i=>ST[i]);scat(P,flowerG,flowerM,FL.length,i=>FL[i],0);}
 // ---------- life ----------
 const sm=[smoke(P,[-24,35,-10],{c:0x6a5a5a,op:.6,size:4,rise:4,drift:[1,.4],n:16,speed:.45}),smoke(P,[-42,30,-72],{c:0x8a7068,op:.3,size:3,rise:2,drift:[.8,.3],n:10,speed:.3})];
 for(const c of CHS)sm.push(smoke(P,c,{c:0x8a7a78,op:.4,size:1.1,rise:1.6,drift:[.6,.2],n:7,speed:.5}));
 const glowH=glow(P,[-42,28,-72],0xff5a20,14,.35);const crows=birds(P,10,[10,0,0],40,30,0x1e1820,1.3);
 S.tick=t=>{sheaves.forEach((g,i)=>g.rotation.z=(i?1:-1)*t*.9);cage.position.y=3+3.2*(.5-.5*Math.cos(t*.28));
  const cx=-4+9*Math.sin(t*.07);TUBS.forEach((g,i)=>{const x=cx+(i-2)*1.75;g.position.set(x,0,8);g.W.forEach(w=>w.rotation.z=-x/.22);});
  sm.forEach(f=>f(t));crows(t);glowH.material.opacity=.3+.08*Math.sin(t*1.3);LAMPS.forEach((l,i)=>l.material.opacity=.7+.12*Math.sin(t*5+i*1.7));};
 S.spots={pitBank:[2,3.15,2.5],headframeFoot:[4,0,6.5],tubTrack:[0,0,10.4],engineHouse:[-8.5,0,8],terraceStreet:[38.3,7.2,8],steps:[23,0,-2],chapelDoor:[16.3,0,33.4],slagFoot:[-14,hgt(-14,-48),-48]};
 S.cams=cams;S.orbit={c:[4,10,0],r:48,h:18};
});
