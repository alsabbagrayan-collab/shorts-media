// ===== DUNES: windy bright sunny day on a remote sandy coast, early-flight camp. Tall smooth dunes with wind ripples and blowing sand, sea oats bending, weathered sheds, flapping tent, wooden launch rail, a muslin biplane glider that lifts and glides, rolling grey-green surf, gulls, a lifesaving station far down the beach.
defSet('dunes',{title:'Windy Dunes',desc:'Bright windy sunny day on a remote golden sandy coast: tall smooth dunes with wind ripples and blowing sand, sea oats bending in the wind, a weathered wooden camp shed and hangar, a flapping canvas tent, a long wooden launch rail, a muslin-and-spruce biplane glider that lifts and glides, rolling blue-green surf with white foam, gulls, half-buried fence posts and a lifesaving station far down the beach.',
 pal:['#d9c49c sand beige','#7f93a6 slate blue-grey','#5f8f80 sea green','#efe6cf muslin cream','#8a7a66 weathered wood'],
 mood:{sun:0xfff0d4,si:2.7,sd:[-.5,.62,.45],h:1.55,hc:0xbfe2ff,hg:0xf0d6a0,fog:0xcfe7f6,fn:140,ff:700,tint:[1.03,1,.95],css:'saturate(1.22) contrast(1.07) brightness(1.05)',warm:'rgba(255,190,110,.1)',leak:.45,rays:.35},
 sky:{top:0x2a78e0,mid:0x72b8f0,hor:0xd6eefa,sun:[-.5,.62,.45],sunC:0xfff4dc,sunSize:-1,glow:.6,cl:{cover:.42,cover2:.3,speed:3.2,scale:1.1,c:0xffffff,shade:0xb4c6dc,soft:.18},
  ranges:[{c:0xa9cadb,h:9,r:650,rough:.35}]},
 weather:'sand',wx:{n:1600,s:.04,op:.35,wind:-9,c:0xfff0cc}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const cm=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),cl(t)).getHex();
 const SEA=-.4,BIG=[-46,48],SH=[-13,9],HG=[-25,3],TN=[9,11],LS=[92,-14],GX0=-3;
 // ---------- terrain: flat camp, low hummocks, tall smooth dunes inland, beach sloping into the sea ----------
 const hgt=(x,z)=>{let y=.25+.1*nz(x*3,z*3,2);
  if(z<-14)y-=(-14-z)*.025+Math.max(0,-46-z)*.035;
  const camp=ss(14,28,Math.hypot(x+6,z-4));y+=1.3*Math.max(0,nz(x*1.6,z*1.6,1.4))*ss(-16,-2,z)*camp;
  const d=Math.pow(.5+.5*Math.sin(x*.05+z*.014+2*nz(x*.3,z*.3,1)),1.5);y+=camp*ss(12,44,z)*(11+7*nz(x*.4,z*.4+5,1))*d;
  const r=Math.hypot(x,z);y+=ss(140,380,r)*ss(-60,40,z)*(12+10*nz(x*.2,z*.2,.8))*Math.pow(.5+.5*Math.sin(x*.02+z*.03),1.4);
  y+=camp*(30*Math.exp(-((x-BIG[0])**2/1800+(z-BIG[1])**2/700))+16*Math.exp(-((x-42)**2/800+(z-38)**2/420)));
  return Math.max(-4,y);};
 const gy=(x,z,h)=>[x,hgt(x,z)+h,z];
 // ---------- textures ----------
 const sandTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#fbf3e2';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=['rgba(200,150,80,.16)','rgba(255,250,230,.35)','rgba(170,120,70,.1)'][i%3];x.fillRect(rnd()*w,rnd()*h,1.5,1.5);}
  for(let k=0;k<22;k++){const x0=k*w/22;x.strokeStyle='rgba(205,155,90,.26)';x.lineWidth=2.2;x.beginPath();for(let y=0;y<=h;y+=8){const xx=x0+3*Math.sin(y*.05+k)+2*Math.sin(y*.13+k*2);y?x.lineTo(xx,y):x.moveTo(xx,y);}x.stroke();
   x.strokeStyle='rgba(255,250,232,.35)';x.lineWidth=1.4;x.beginPath();for(let y=0;y<=h;y+=8){const xx=x0+4+3*Math.sin(y*.05+k)+2*Math.sin(y*.13+k*2);y?x.lineTo(xx,y):x.moveTo(xx,y);}x.stroke();}});
 const musTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#f1e8d0';x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){x.fillStyle=`rgba(${rnd()<.5?'190,170,130':'255,255,245'},${R(.08,.2)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),1);}
  for(let k=0;k<4;k++){x.fillStyle='rgba(150,120,80,.55)';x.fillRect(0,k*64+30,w,4);x.fillStyle='rgba(255,255,240,.5)';x.fillRect(0,k*64+28,w,2);}x.fillStyle='rgba(170,140,100,.18)';for(let i=0;i<6;i++){x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(8,20),R(5,12),0,0,7);x.fill();}});
 const streakTx=ctex(256,32,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.3,'rgba(255,255,255,.8)');g.addColorStop(.7,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.globalCompositeOperation='destination-in';const v=x.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.5,'rgba(0,0,0,1)');v.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=v;x.fillRect(0,0,w,h);});
 const foamTx=ctex(512,64,(x,w,h)=>{for(let i=0;i<520;i++){if(Math.sin(i*.37)>.55)continue;const cy=h*.5+R(-1,1)*h*.28*rnd();x.fillStyle=`rgba(255,255,255,${R(.25,.85)})`;x.beginPath();x.ellipse(rnd()*w,cy,R(3,16),R(1.5,5),0,0,7);x.fill();}},[30,1]);
 const stripeTx=ctex(128,32,(x,w,h)=>{for(let i=0;i<4;i++){x.fillStyle=i%2?'#f4efe6':'#d8452e';x.fillRect(i*32,0,32,h);}});
 // ---------- cameras (props keep clear of their sight lines) ----------
 const cams={
  railLow:[gy(4,9.5,2.6),gy(2,8,2.4),[-3,1.1,0],[-3.5,1.1,0],40,18],
  shedPush:[gy(-3,24,1.7),gy(-5,18.8,1.6),[-13,2.2,9],[-13.5,2.4,9],42,14],
  duneGlide:[gy(6,25,3.4),gy(-3,25.5,3.6),[-4,1.6,-1],[-9,1.8,0],44,12],
  craneUp:[gy(8,16,.9),gy(8,16,10),[0,1.2,0],[-6,0,-28],46,10],
  gliderChase:[gy(2,9,2.2),gy(12,10,4),[10,2.4,0],[17,4,0],42,12],
  beachWalk:[gy(22,-31,1.7),gy(12,-32,1.7),[0,.6,-40],[-10,.6,-41],44,12],
  stationView:[gy(44,-12,1.4),gy(50,-14,1.5),[92,5,-14],[92,6,-14],38,14],
  duneTop:[gy(-32,49,9),gy(-29,45,8.5),[-4,0,-8],[-2,0,-12],44,10],
  highWide:[[60,44,70],[36,48,74],[0,2,-4],[-6,2,-8],46,8]};
 const KEEP=[];for(const c of Object.values(cams))if(c[0][1]<25)for(let u=0;u<=1.001;u+=.25){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,40);KEEP.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const clearC=(x,z,r=2)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 const nearCam=(x,z,r)=>Object.values(cams).some(c=>[c[0],c[1]].some(p=>Math.hypot(p[0]-x,p[2]-z)<r));
 const strip=(x,z)=>x>-13&&x<47&&Math.abs(z)<6.2;
 const inBld=(x,z)=>Math.abs(x-SH[0])<5&&Math.abs(z-SH[1])<4||Math.abs(x-HG[0])<8&&Math.abs(z-HG[1])<4.2||Math.hypot(x-TN[0],z-TN[1])<3||Math.hypot(x-LS[0],z-LS[1])<14;
 // ---------- ground to the horizon (dense near, stretched far) ----------
 const gcol=(x,z,y,s)=>{if(y<SEA-.05)return cm(0xc8a870,0x6fa8a0,(SEA-y)*.6);if(y<SEA+.12)return 0xc8a878;if(y<SEA+.35)return cm(0xdcbc88,0xecd2a0,(y-SEA-.12)*4);
  const n=nz(x*2.2,z*2.2,3),cr=ss(4,16,y);let c=cm(0xf2dbaa,0xfbedca,cr*.75+.15*n);if(s>.14)c=cm(c,0xe0b47a,(s-.14)*2.5);if(z>-14&&n>.35&&y<6)c=cm(c,0xd8cc8a,.35);return c;};
 {const n=400,A=560,k=7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i)),z=f(p.getZ(i))+6;p.setXYZ(i,x,hgt(x,z),z);uv.setXY(i,x/3,z/3);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(gcol(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.95+.1*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=sandTx.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;}
 water(P,1800,760,[0,SEA,-405],{deep:0x14708a,shal:0x3ec2bc,sky:0xa8d8f2,rs:.55,amp:1.8,glint:.9});
 // ---------- surf: rolling grey-green crests with white foam ----------
 const SHORE=-41.5,foamM=new THREE.MeshBasicMaterial({map:foamTx,transparent:true,depthWrite:false,color:0xf2f6f6,fog:true}),rollM=GL(0x3aa8a0,.22,.05);
 const wig=(g,ph)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)+2.2*Math.sin(x*.021+ph)+1.1*Math.sin(x*.057+ph*2)+.5*Math.sin(x*.13+ph*3));}g.computeVertexNormals();return g;};
 const rolls=[];for(let i=0;i<5;i++){const g=G(P),ph=i*1.7;const r=add(g,wig(new THREE.CylinderGeometry(.5,.5,1400,12,350,true).rotateZ(PI/2),ph),rollM);r.castShadow=false;r.position.y=-.5;
  const fm=new THREE.MeshBasicMaterial({map:foamTx,transparent:true,depthWrite:false,color:0xeef3f2,fog:true,opacity:.8});
  const f1=new THREE.Mesh(wig(new THREE.PlaneGeometry(1400,2.2,350,1).rotateX(-PI/2),ph),fm);f1.position.set(0,.02,.9);f1.renderOrder=2;g.add(f1);const f2=new THREE.Mesh(wig(new THREE.PlaneGeometry(1400,3.5,350,1).rotateX(-PI/2),ph),fm);f2.position.set(0,-.08,3.2);f2.renderOrder=2;g.add(f2);rolls.push([g,r,f1,f2,i/5]);}
 {const lace=new THREE.Mesh(new THREE.PlaneGeometry(1400,5).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:foamTx,transparent:true,depthWrite:false,opacity:.55,color:0xffffff,fog:true}));lace.position.set(0,SEA+.03,SHORE-1.5);lace.renderOrder=2;P.add(lace);rolls.lace=lace;}
 // ---------- camp shed + hangar (weathered boards, tar roofs) ----------
 const b=new Bld(),wood=LM(0xcfc2ad,{map:rep(TXS.plank,1.6,1.2)}),woodD=LM(0x9a8a74,{map:rep(TXS.plank,1,1)}),tar=LM(0x5e5852,{map:rep(TXS.shingle,1.4,1.4)}),trim=LM(0xe8e0d0),dark=LM(0x2e2620),rope=LM(0xc8b48a),iron=GL(0x4a4a4e,.45,.6);
 const sy=hgt(SH[0],SH[1]);gable(b,SH[0],sy,SH[1],7,5,2.9,wood,tar,0,{win:0,rh:1.7});
 b.box(1.1,2.1,.08,woodD,[SH[0]+1.2,sy+1.05,SH[1]+2.53]);b.box(1.3,.1,.1,trim,[SH[0]+1.2,sy+2.15,SH[1]+2.56]);for(const s of[-1,1])b.box(.08,2.1,.1,trim,[SH[0]+1.2+s*.6,sy+1.05,SH[1]+2.56]);
 for(const wx of[-1.8,-2.6+5.2]){if(wx>2)continue;b.box(1,.85,.06,WIN.day,[SH[0]+wx,sy+1.7,SH[1]+2.52]);b.box(.55,.95,.06,woodD,[SH[0]+wx-.8,sy+1.7,SH[1]+2.75],[0,-1.1,0]);b.box(.55,.95,.06,woodD,[SH[0]+wx+.8,sy+1.7,SH[1]+2.75],[0,1.1,0]);}
 b.box(1,.85,.06,WIN.day,[SH[0]-3.52,sy+1.7,SH[1]],[0,PI/2,0]);
 b.box(7.6,.12,1.6,LM(0xd8ccb4,{map:rep(TXS.plank,1,.3)}),[SH[0],sy+.12,SH[1]+3.3]);for(const x of[-3.6,3.6])b.box(.12,.12,1.6,woodD,[SH[0]+x,sy+.06,SH[1]+3.3]);
 b.box(.1,.1,2.2,woodD,[SH[0]-3.2,sy+3,SH[1]]);b.cyl(.06,.08,6.5,woodD,[SH[0]+3.8,sy+3.25,SH[1]+2.2],null,8);
 const hy=hgt(HG[0],HG[1]);gable(b,HG[0],hy,HG[1],14,5.4,2.4,wood,tar,0,{win:0,rh:1.5});
 b.box(9,2,.12,dark,[HG[0],hy+1.05,HG[1]+2.66]);b.box(9.2,.14,2.3,wood,[HG[0],hy+2.2,HG[1]+3.55],[-1.15,0,0]);for(const x of[-4.3,0,4.3])b.cyl(.04,.04,2.3,woodD,[HG[0]+x,hy+1.15,HG[1]+4.1],[.35,0,0],6);
 for(let i=0;i<6;i++)b.box(.08,2.1,.1,trim,[HG[0]-4.5+i*1.8,hy+1.05,HG[1]+2.72]);
 // dim interior: workbench, ribs and spare wing panel
 b.box(4,.8,.7,woodD,[HG[0]+2,hy+.4,HG[1]+1.4]);b.box(5,.04,1.4,LM(0xffffff,{map:rep(musTx,1,2)}),[HG[0]-2,hy+1.3,HG[1]+1.2],[.2,0,0]);
 // camp props: barrels, crates, sawhorse, lumber stack, rope coil, water pump, bucket, shovel, kettle tripod
 const bar=(x,z,s=1)=>{const y=hgt(x,z);b.lat([[0,0],[.3,0],[.36,.2],[.38,.45],[.36,.7],[.3,.9],[0,.9]].map(q=>[q[0]*s,q[1]*s]),GL(0x8a5e3a,.55,.05),[x,y,z]);for(const h of[.16,.74])b.tor(.36*s,.018,iron,[x,y+h*s,z],[PI/2,0,0]);};
 bar(SH[0]+4.2,SH[1]+3.4);bar(SH[0]+4.9,SH[1]+2.6,.9);bar(SH[0]-4.3,SH[1]+2.4,1.05);
 const crate=(x,z,s,ry)=>{const y=hgt(x,z);b.box(s,s*.8,s,LM(0xbfa47e,{map:TX.wood}),[x,y+s*.4,z],[0,ry,0]);for(const k of[-1,1])b.box(s*1.02,.05,.05,woodD,[x,y+s*.4+k*s*.36,z+Math.cos(ry)*s*.51],[0,ry,0]);};
 crate(SH[0]-4.4,SH[1]+4,.8,.3);crate(SH[0]-4.1,SH[1]+4.1,.55,.8);crate(HG[0]+6.5,HG[1]+4.2,.9,.2);crate(HG[0]+7.4,HG[1]+5,.6,1);crate(-6,6.5,.7,.5);
 {const x=-7,z=4.8,y=hgt(x,z);b.box(1.6,.08,.12,woodD,[x,y+.82,z]);for(const s of[-1,1])for(const k of[-1,1])b.box(.07,.9,.07,woodD,[x+s*.65,y+.42,z+k*.18],[k*.35,0,0]);
  for(let i=0;i<7;i++)b.box(3.2,.08,.18,wood,[x-.5+R(-.1,.1),y+.06+i*.085,z+1.4+R(-.05,.05)],[0,R(-.05,.05),0]);b.tor(.32,.06,rope,[x+1.6,y+.06,z+.5],[PI/2,0,0]);b.tor(.22,.05,rope,[x+1.6,y+.15,z+.5],[PI/2,0,0]);}
 {const x=SH[0]+4.4,z=SH[1]+.5,y=hgt(x,z);b.box(.3,1.1,.3,iron,[x,y+.55,z]);b.cyl(.04,.04,.8,iron,[x+.3,y+1.2,z],[0,0,1.1],6);b.cyl(.04,.03,.3,iron,[x+.2,y+.8,z],[0,0,PI/2],6);b.cyl(.2,.16,.32,GL(0x7a8088,.35,.7),[x+.45,y+.16,z]);}
 b.box(.06,1.3,.06,woodD,[SH[0]+3.7,sy+.8,SH[1]-1],[0,0,.25]);b.box(.24,.32,.03,iron,[SH[0]+3.55,sy+.15,SH[1]-1],[0,0,.25]);
 // ---------- tent (canvas A-frame, flapping door) + camp fire ----------
 const ty=hgt(TN[0],TN[1]),canv=LM(0xeee3c6,{side:THREE.DoubleSide}),canvD=LM(0xd8cba8,{side:THREE.DoubleSide});
 b.a(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-1.4,0),new THREE.Vector2(0,2.05),new THREE.Vector2(1.4,0)]),{depth:3.2,bevelEnabled:false}).translate(0,0,-1.6),canv,[TN[0],ty,TN[1]],[0,-.35,0]);
 const tc=Math.cos(-.35),ts_=Math.sin(-.35),TP=(a,h,d)=>[TN[0]+a*tc+d*ts_,ty+h,TN[1]-a*ts_+d*tc];
 b.a(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-.9,0),new THREE.Vector2(0,1.35),new THREE.Vector2(.9,0)])),dark,TP(0,.01,1.62),[0,-.35,0]);
 for(const d of[-1.75,1.75])b.cyl(.035,.035,2.3,woodD,TP(0,1.1,d),null,6);b.cyl(.03,.03,3.7,woodD,TP(0,2.1,0),[PI/2,-.35,0],6);
 for(const s of[-1,1])for(const d of[-1.2,0,1.2]){const p0=TP(s*1.25,.15,d),p1=TP(s*2.6,0,d*1.25);const L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]);b.a(new THREE.CylinderGeometry(.008,.008,L,4).rotateZ(PI/2).rotateY(-Math.atan2(p1[2]-p0[2],p1[0]-p0[0])),rope,[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2,(p0[2]+p1[2])/2]);b.box(.05,.25,.05,woodD,p1);}
 const flapG=new THREE.PlaneGeometry(.95,1.4,8,8).translate(.47,-.7,0),flapB=Float32Array.from(flapG.attributes.position.array);const flap=new THREE.Mesh(flapG,canvD);flap.position.set(...TP(0,2.03,1.64));flap.rotation.y=-.35;flap.castShadow=true;P.add(flap);
 {const fx=TN[0]+3,fz=TN[1]+3.4,fy=hgt(fx,fz);for(let i=0;i<9;i++){const a=i/9*2*PI;b.a(rockG[i%3],LM(0xa8a29a,{map:TX.stone,flatShading:true}),[fx+Math.cos(a)*.55,fy+.05,fz+Math.sin(a)*.55],[0,a,0],[.18,.16,.18]);}
  b.box(.7,.06,.15,LM(0x3a2a20),[fx,fy+.05,fz],[0,.6,0]);b.box(.6,.06,.15,LM(0x3a2a20),[fx,fy+.07,fz],[0,-.5,0]);for(let k=0;k<3;k++){const a=k*2.1;b.cyl(.025,.025,1.5,iron,[fx+Math.cos(a)*.35,fy+.7,fz+Math.sin(a)*.35],[Math.sin(a)*.25,0,-Math.cos(a)*.25],5);}
  b.cyl(.15,.2,.25,GL(0x2a2a2c,.35,.6),[fx,fy+.75,fz]);b.cyl(.012,.012,.25,iron,[fx,fy+1.02,fz],null,4);}
 const fire=smoke(P,[TN[0]+3,hgt(TN[0]+3,TN[1]+3.4)+1,TN[1]+3.4],{c:0xd6dadf,op:.35,size:.5,rise:.8,spread:.3,drift:[-.9,0],n:9});
 // ---------- launch rail (wooden 2x4s, iron cap strip, blocks) + windsock + anemometer ----------
 const RT=hgt(GX0,0)+.28;
 for(let x=-11;x<9.4;x+=1.5){b.box(.32,.18,.5,woodD,[x,RT-.2,0]);}b.box(20.4,.12,.16,LM(0xc8b090,{map:rep(TX.wood,6,1)}),[-1,RT-.06,0]);b.box(20.4,.03,.06,iron,[-1,RT+.015,0]);
 {const s=Math.hypot(1,1);b.box(1.2,.06,.5,wood,[GX0,RT+.06,0]);for(const k of[-1,1])b.cyl(.09,.09,.06,iron,[GX0+k*.4,RT-.01,0],[PI/2,0,0],12);}
 {const x=-9,z=-3,y=hgt(x,z);b.cyl(.05,.07,5,woodD,[x,y+2.5,z],null,8);b.tor(.05,.015,iron,[x,y+4.9,z],[PI/2,0,0]);}
 const sockP=[-9,hgt(-9,-3)+4.9,-3],sock=G(P,sockP);{const sb=new Bld();sb.tor(.24,.02,iron,[-.05,0,0],[0,PI/2,0]);sb.a(new THREE.CylinderGeometry(.24,.1,1.8,16,1,true).rotateZ(PI/2).translate(-.95,0,0),LM(0xffffff,{map:rep(stripeTx,1,1),side:THREE.DoubleSide}));sb.done(sock,INK1);}
 const AN=[-8.5,-6],any_=hgt(AN[0],AN[1]);b.cyl(.04,.05,3,iron,[AN[0],any_+1.5,AN[1]],null,8);b.box(.3,.4,.2,woodD,[AN[0],any_+1.2,AN[1]]);
 const anem=G(P,[AN[0],any_+3.05,AN[1]]);{const ab=new Bld();for(let k=0;k<3;k++){const a=k*2*PI/3;ab.cyl(.012,.012,.42,iron,[Math.cos(a)*.21,0,Math.sin(a)*.21],[0,-a,PI/2],5);ab.a(new THREE.SphereGeometry(.07,10,6,0,2*PI,0,PI/2).rotateZ(PI/2),GL(0xc8cdd2,.3,.7,{side:THREE.DoubleSide}),[Math.cos(a)*.42,0,Math.sin(a)*.42],[0,-a,0]);}ab.done(anem,INK1);}
 // pennant on the shed pole
 const penG=new THREE.PlaneGeometry(1.3,.6,10,3).translate(.65,0,0),penB=Float32Array.from(penG.attributes.position.array);const pen=new THREE.Mesh(penG,LM(0xc8402e,{side:THREE.DoubleSide}));pen.position.set(SH[0]+3.8,sy+6.15,SH[1]+2.2);pen.rotation.y=PI;P.add(pen);
 b.done(P,INK1,[WIN.day]);
 // ---------- the glider: muslin biplane with spruce struts, wire bracing, forward elevator, twin rudders, skids ----------
 const glider=G(P);{const gb=new Bld(),mus=LM(0xffffff,{map:rep(musTx,1,6),side:THREE.DoubleSide}),musS=LM(0xffffff,{map:rep(musTx,1,2),side:THREE.DoubleSide}),spr=GL(0xa07a4c,.5,.05),wire=LM(0x3a3430);
  const SPAN=11,CH=1.7,GAP=1.6,Y0=.8;
  for(const y of[Y0,Y0+GAP]){gb.box(CH,.035,SPAN,mus,[0,y,0]);gb.cyl(.045,.045,SPAN,spr,[CH/2,y,0],[PI/2,0,0],8);gb.cyl(.028,.028,SPAN,spr,[-CH/2+.04,y,0],[PI/2,0,0],6);for(let i=0;i<=12;i++)gb.box(CH*.96,.05,.025,spr,[0,y+.01,-SPAN/2+i*SPAN/12]);}
  const ZS=[-5.3,-3.6,-1.8,0,1.8,3.6,5.3];for(const z of ZS)for(const x of[CH/2-.12,-CH/2+.2])gb.cyl(.03,.03,GAP,spr,[x,Y0+GAP/2,z],null,6);
  for(let i=0;i<ZS.length-1;i++){const z0=ZS[i],z1=ZS[i+1],L=Math.hypot(z1-z0,GAP),th=Math.atan2(z1-z0,GAP);for(const x of[CH/2-.12,-CH/2+.2])for(const s of[1,-1])gb.cyl(.006,.006,L,wire,[x,Y0+GAP/2,(z0+z1)/2],[s*th,0,0],4);}
  // forward elevator on outriggers
  for(const y of[Y0+.35,Y0+.95]){gb.box(.75,.03,3.6,musS,[2.75,y,0]);gb.cyl(.025,.025,3.6,spr,[3.12,y,0],[PI/2,0,0],6);}for(const z of[-1.6,0,1.6])gb.cyl(.022,.022,.6,spr,[2.75,Y0+.65,z],null,5);
  for(const z of[-.55,.55])for(const y of[Y0,Y0+GAP]){const L=Math.hypot(2.4,y-(Y0+.65));gb.cyl(.022,.022,L,spr,[CH/2+1.15,(y+Y0+.65)/2,z],[0,0,PI/2+Math.atan2(y-(Y0+.65),2.4)*(1)],5);}
  // twin rudders behind
  for(const z of[-.32,.32]){gb.box(.6,1.35,.03,musS,[-2.75,Y0+.85,z]);gb.box(.03,1.4,.05,spr,[-3.05,Y0+.85,z]);}for(const z of[-.45,.45])for(const y of[Y0,Y0+GAP]){gb.cyl(.02,.02,2.3,spr,[-CH/2-1.05,y*.5+(Y0+.85)*.5,z],[0,0,PI/2-Math.atan2(y-(Y0+.85),2.3)],5);}
  // skids + pilot cradle
  for(const z of[-.8,.8]){gb.box(3.2,.06,.07,spr,[.5,.08,z]);gb.box(.5,.06,.07,spr,[2.25,.22,z],[0,0,.6]);for(const x of[-.6,.6])gb.cyl(.025,.025,Y0-.08,spr,[x,Y0/2+.04,z],null,5);}
  gb.box(.8,.06,.45,LM(0x8a6a48,{map:TX.wood}),[-.05,Y0+.05,0]);gb.box(.08,.35,.08,spr,[.6,Y0+.2,0]);
  gb.done(glider,INK1);}
 glider.position.set(GX0,RT+.06,0);
 // ---------- lifesaving station far down the beach ----------
 const ls=new Bld(),lw=LM(0xcfc7b8,{map:rep(TXS.shingle,3,2)}),lr=LM(0xa04e3c,{map:rep(TXS.shingle,3,3)}),ly=hgt(LS[0],LS[1])+.2;
 ls.box(11,.5,8,woodD,[LS[0],ly-.1,LS[1]]);gable(ls,LS[0],ly,LS[1],10,7,5,lw,lr,0,{floors:2,door:-2});
 ls.box(2.6,2.6,2.6,lw,[LS[0],ly+7.2,LS[1]]);for(const[a,r]of[[0,0],[PI/2,0],[PI,0],[-PI/2,0]])ls.box(2,1,.08,WIN.day,[LS[0]+Math.sin(a)*1.33,ly+7.6,LS[1]+Math.cos(a)*1.33],[0,a,0]);
 ls.a(new THREE.ConeGeometry(2.3,1.3,4).rotateY(PI/4),lr,[LS[0],ly+9.15,LS[1]]);ls.cyl(.06,.08,6,woodD,[LS[0]+3.5,ly+7.5,LS[1]+1],null,8);ls.box(1.4,.7,.04,LM(0xc8402e),[LS[0]+4.25,ly+10,LS[1]+1]);
 gable(ls,LS[0]+10,ly-.2,LS[1]+2,6,8,3.6,lw,lr,PI/2,{win:0});ls.box(.1,3,3.6,dark,[LS[0]+6.95,ly+1.3,LS[1]+2]);
 {const[hg,dk]=hullGeo(7,1.9,.8);ls.a(hg,GL(0xf2efe8,.35),[LS[0]+3,hgt(LS[0]+3,LS[1]-14)+.75,LS[1]-14],[0,PI/2+.2,0]);ls.a(dk,LM(0x8a6a48,{map:TX.wood}),[LS[0]+3,hgt(LS[0]+3,LS[1]-14)+.75,LS[1]-14],[0,PI/2+.2,0]);}
 for(let i=0;i<10;i++){const x=LS[0]-16+i*3.2,z=LS[1]+9+Math.sin(i)*.6;ls.box(.16,1.2,.16,woodD,[x,hgt(x,z)+.4,z],[0,0,R(-.15,.15)]);}
 ls.done(P,INK1,[WIN.day]);
 // ---------- sand fences: rows of slats and half-buried posts ----------
 const panelG=mergeGeometries([...Array.from({length:13},(_,i)=>new THREE.BoxGeometry(.05,1,.025).translate(-.9+i*.15,.5,0)),new THREE.BoxGeometry(1.95,.025,.03).translate(0,.25,.02),new THREE.BoxGeometry(1.95,.025,.03).translate(0,.78,.02)]);
 const postG=new THREE.BoxGeometry(.13,1.5,.13).translate(0,.75,0),postM=LM(0x9a8a74,{map:TX.wood}),slatM=LM(0xb8a88e,{map:TX.wood});
 const PAN=[],POS=[];const fence=(x0,z0,x1,z1,bury=.3,gap=.15)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/2),ry=-Math.atan2(z1-z0,x1-x0);for(let i=0;i<n;i++){const u=(i+.5)/n,x=lerp(x0,x1,u)+R(-.2,.2),z=lerp(z0,z1,u)+R(-.2,.2);if(!clearC(x,z,2.2)||strip(x,z)||inBld(x,z)||nearCam(x,z,6))continue;const bb=bury+R(0,.35);
  if(rnd()>gap)PAN.push([x,hgt(x,z)-bb,z,1,ry+R(-.06,.06),[0xffffff,0xe8e0d4,0xd8ccb8][i%3],R(.8,1.1),R(-.12,.12),R(-.08,.08)]);POS.push([x-Math.cos(ry)*1,hgt(x-Math.cos(ry),z+Math.sin(ry))-bb,z+Math.sin(ry)*1,1,R(0,1),0xffffff,R(.6,1),R(-.12,.12),R(-.15,.15)]);}};
 fence(-70,17,-20,14);fence(-12,18,40,16,.4);fence(48,15,110,12);fence(-110,20,-75,18,.5,.35);fence(14,-16,70,-19,.75,.7);fence(-60,-17,-16,-15,.8,.75);fence(60,4,64,40,.5,.3);fence(-60,30,-30,24,.6,.4);
 scatInk(P,panelG,slatM,PAN.length,i=>PAN[i]);scatInk(P,postG,postM,POS.length,i=>POS[i]);
 // ---------- sea oats (sway with the wind) ----------
 const swayU={value:0};const swayM=o=>{const m=LM(0xffffff,o);m.onBeforeCompile=sh=>{sh.uniforms.ft=swayU;sh.vertexShader='uniform float ft;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nmat3 iM_=mat3(instanceMatrix);vec3 ip=instanceMatrix[3].xyz;float s2=dot(iM_[0],iM_[0]);vec3 wl=transpose(iM_)*vec3(-1.,0.,.25)/s2;\n#else\nvec3 ip=vec3(0.);vec3 wl=vec3(-1.,0.,.25);\n#endif\nfloat hh=max(position.y,0.);float sw=pow(hh,1.4)*(.16+.09*sin(ft*2.3+ip.x*.22+ip.z*.15)+.035*sin(ft*6.1+ip.x*.9+ip.z*.5));transformed+=wl*sw;transformed.y-=sw*sw*.35;');};return m;};
 const oatG=k=>{const pos=[],col=[],nor=[];const T=(a,b,c,ca,cb,cc)=>{pos.push(...a,...b,...c);col.push(...ca,...cb,...cc);nor.push(0,1,0,0,1,0,0,1,0);};const C0=[.36,.5,.22],C1=[.66,.8,.4],C2=[1.08,1,.66];
  for(let i=0;i<12+k*2;i++){const a=R(0,6.28),r=R(0,.12),x=Math.cos(a)*r,z=Math.sin(a)*r,h=R(.45,1.05),w=.028,lx=Math.cos(a)*R(.12,.4),lz=Math.sin(a)*R(.12,.4),mx=x+lx*.3,mz=z+lz*.3,mh=h*.55,sa=Math.sin(a),ca=Math.cos(a);
   T([x-w*sa,0,z+w*ca],[x+w*sa,0,z-w*ca],[mx,mh,mz],C0,C0,C1);T([x+w*sa,0,z-w*ca],[mx+w*.7*sa,mh,mz-w*.7*ca],[mx,mh,mz],C0,C1,C1);T([mx-w*.7*sa,mh,mz+w*.7*ca],[mx+w*.7*sa,mh,mz-w*.7*ca],[x+lx,h,z+lz],C1,C1,C2);}
  for(let j=0;j<2+k;j++){const a=R(0,6.28),x=Math.cos(a)*.05,z=Math.sin(a)*.05,h=R(1.15,1.5),tx=x+Math.cos(a)*.15,tz=z+Math.sin(a)*.15;T([x-.008,0,z],[x+.008,0,z],[tx,h,tz],C0,C0,[.95,.88,.6]);
   for(let q=0;q<7;q++){const yy=h-.05-q*.06,ox=tx+R(-.07,.07),oz=tz+R(-.07,.07),cs=[1.15,1.02,.7];T([ox,yy,oz],[ox+.03,yy-.04,oz+.02],[ox-.01,yy-.1,oz-.01],cs,cs,[.9,.8,.55]);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g;};
 const oatM=swayM({vertexColors:true,side:THREE.DoubleSide}),OC=[0xffffff,0xf0f0e0,0xe8eed8,0xfff4e0];
 const OATS=[[],[],[]];for(let i=0;i<26000;i++){const x=R(-150,150),z=R(-24,160);const y=hgt(x,z);if(z<-12&&rnd()<.75||y>7&&rnd()<.88||strip(x,z)||inBld(x,z)||nearCam(x,z,3.2))continue;
  const cl_=nz(x*1.9,z*1.9,2.5);if(cl_<-.15&&rnd()<.8)continue;OATS[i%3].push([x,y-.03,z,R(.75,1.35),0,OC[i%4],R(.85,1.25)]);}
 for(let i=0;i<5000;i++){const a=R(0,6.28),r=R(16,40),x=LS[0]+Math.cos(a)*r,z=LS[1]+Math.abs(Math.sin(a))*r*.8;if(inBld(x,z)||nearCam(x,z,3))continue;if(i%5)continue;OATS[i%3].push([x,hgt(x,z)-.03,z,R(.7,1.2),0,OC[i%4],R(.85,1.2)]);}
 OATS.forEach((L,k)=>scat(P,oatG(k),oatM,L.length,i=>L[i],0));
 grass(P,9000,[-60,70,-30,30],hgt,()=>[0xa8c060,0x98b450,0xc8c878][Math.floor(R(0,3))],{s:.7,skip:(x,z)=>inBld(x,z)||nearCam(x,z,3)||hgt(x,z)<SEA+.2||Math.abs(z)<1.3&&x>-12&&x<10});
 // ---------- tide line: driftwood, kelp, shells, pebbles + gulls on the sand ----------
 const tideZ=x=>SHORE+2.8+Math.sin(x*.08)*1.2;
 scatInk(P,new THREE.CylinderGeometry(.07,.11,2.2,6).rotateZ(PI/2),LM(0xd8ccb8,{map:TX.wood}),40,()=>{const x=R(-90,110),z=tideZ(x)+R(-1,5);if(!clearC(x,z,1.5))return null;return[x,hgt(x,z)+.04,z,R(.5,1.4),R(0,6),[0xffffff,0xe0d8c8,0xc8bca8][Math.floor(R(0,3))],1,0,R(-.1,.1)];});
 scat(P,new THREE.IcosahedronGeometry(.3,1).scale(1,.12,.45),LM(0x4e5032),260,()=>{const x=R(-120,130),z=tideZ(x)+R(-1.2,1);return[x,hgt(x,z)+.01,z,R(.6,1.6),R(0,6),[0xffffff,0xc8b890,0x9aa07a][Math.floor(R(0,3))]];},0);
 scat(P,new THREE.SphereGeometry(.05,8,5,0,2*PI,0,PI/2).scale(1,.5,1.3),GL(0xffffff,.35),900,()=>{const x=R(-60,70),z=R(SHORE+.5,SHORE+14);return[x,hgt(x,z),z,R(.6,1.6),R(0,6),[0xfff8f0,0xf4d8cc,0xe8e0d0,0xd8c8b0][Math.floor(R(0,4))]];},0);
 scatInk(P,rockG[2],rockM,90,()=>{const x=R(-80,90),z=R(SHORE+1,SHORE+16);return[x,hgt(x,z)-.02,z,R(.04,.11),R(0,6),[0xc8c0b0,0xa8a090,0x8a8478][Math.floor(R(0,3))],R(.6,.9)];});
 const gullT=[];{const gm=new Bld();gm.sph(.16,LM(0xfafafa),[0,.32,0],[1.6,.85,.85]);gm.sph(.1,LM(0xfafafa),[.25,.45,0]);gm.a(new THREE.ConeGeometry(.03,.14,6).rotateZ(-PI/2),LM(0xf2c23a),[.39,.44,0]);for(const s of[-1,1]){gm.sph(.12,LM(0x9aa2aa),[-.05,.36,s*.1],[1.7,.4,.5]);gm.cyl(.012,.012,.22,LM(0xe8a060),[0,.11,s*.05],null,4);gm.sph(.014,LM(0x111111),[.3,.48,s*.06]);}gm.a(new THREE.ConeGeometry(.08,.22,4).rotateZ(PI/2+.2),LM(0x2a2a2e),[-.32,.36,0]);
  const proto=gm.done(null,INK1);for(let i=0;i<12;i++){const x=i<7?R(-22,6):R(18,40),z=tideZ(x)+R(-.5,3);const g=proto.clone();g.position.set(x,hgt(x,z),z);g.rotation.y=R(0,6);P.add(g);gullT.push([g,R(0,6)]);}}
 const flock=birds(P,10,[0,0,-25],40,9,0xf4f4f4,1.5),flock2=birds(P,6,[-30,0,10],55,16,0x585c64,1.3),flock3=birds(P,7,[80,0,-20],30,12,0xeeeeee,1.4);
 // ---------- blowing sand streamers off the crests ----------
 const STR=[];for(let i=0;i<110;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:streakTx,color:0xfff2d6,transparent:true,depthWrite:false,opacity:.3,fog:true}));const big=i<24;s.u=[R(-70,70),R(-12,big?70:30),R(5,11),R(0,1),big?R(8,16):R(3,8),big?R(.7,1.6):R(.15,.45),R(.25,.55)];P.add(s);STR.push(s);}
 // ---------- foreground near every low cam: oat clumps, tufts, pebbles, shells, sticks ----------
 {const A=[],B=[],C=[],D=[];for(const[k,c]of Object.entries(cams)){if(k==='highWide')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=Math.max(.5,p[1]-hgt(p[0],p[2]));if(h>6)continue;
  for(const m of[1.1,1.5,2,2.8,3.8])for(const sd of[-1,1]){const d=h/.42*m,lat=sd*d*R(.15,.32),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat,y=hgt(x,z),sc=Math.max(.06,d*.06);if(y<SEA+.05)continue;
   const beach=z<-14;if(d>(h<1?6:2.2))for(let q=0;q<(beach?2:5);q++)A.push([x+R(-1,1)*sc*6,y-.03,z+R(-1,1)*sc*6,R(.6,1.1),0,OC[q%4],R(.8,1.2)]);
   for(let q=0;q<8;q++)B.push([x+R(-1,1)*sc*7,y,z+R(-1,1)*sc*7,d<3.5?R(.4,.75):R(1,1.7),R(0,6.3),[0xa8c060,0x98b450,0xc8c878][q%3],R(.8,1.3)]);
   for(let q=0;q<3;q++)C.push([x+R(-1,1)*sc*6,y-.02,z+R(-1,1)*sc*6,R(.03,.09),R(0,6),[0xc8c0b0,0xa8a090,0xe8e0d4,0x8a8478][q%4],R(.5,.8)]);
   if(rnd()<.6)D.push([x+R(-.6,.6),y+.03,z+R(-.6,.6),R(.4,.9),R(0,6),0xd8ccb8,1,0,R(-.1,.1)]);}}}
  scat(P,oatG(1),oatM,A.length,i=>A[i],0);scat(P,tuftG,tuftM,B.length,i=>B[i],0);scatInk(P,rockG[1],rockM,C.length,i=>C[i]);scatInk(P,new THREE.CylinderGeometry(.03,.05,1.3,5).rotateZ(PI/2),LM(0xd8ccb8,{map:TX.wood}),D.length,i=>D[i]);}
 // ---------- life ----------
 const GCYC=26,glide=t=>{const p=fr((t+3.5)/GCYC);let x=GX0,y=RT+.06,pit=0,rol=Math.sin(t*1.7)*.012;
  if(p<.38){y+=Math.abs(Math.sin(t*2.3))*.015;}else if(p<.5){const u=(p-.38)/.12;x=GX0+11*u*u;pit=-.03*u;}
  else if(p<.95){const u=(p-.5)/.45;x=GX0+11+34*u;y=lerp(RT+.06,hgt(x,0)+.05,u)+4.6*Math.pow(Math.sin(PI*u),.75);pit=.12*Math.cos(PI*u)-.04;rol=Math.sin(t*.9)*.07;}
  else{x=GX0+45;y=hgt(x,0)+.05;}glider.position.set(x,y,0);glider.rotation.set(rol,0,pit);};
 S.tick=t=>{swayU.value=t;flock(t);flock2(t);flock3(t);fire(t);glide(t);
  for(const[g,r,f1,f2,ph]of rolls){const a=fr(t/7.5+ph),z=SHORE-34*(1-a)-1;g.position.set(0,SEA,z);const k=Math.sin(a*PI);r.scale.set(1,.4+1.1*a*(1-a*.6),1+a*.6);r.position.y=-.55+.22*k;
   f1.material.opacity=.85*Math.min(1,a*5);f1.scale.z=.6+a*1.2;f2.scale.z=.5+a*1.6;g.visible=a>.04;}
  rolls.lace.position.z=SHORE-1.5+Math.sin(t*.84)*1.4;rolls.lace.material.opacity=.4+.2*Math.sin(t*.84+1);
  for(const s of STR){const u=s.u,L=140,x=70-fr((u[3]*L+t*u[2])/L)*L,z=u[1],w=fr((u[3]*L+t*u[2])/L);s.position.set(x,hgt(x,z)+u[5]*.6+.1,z);s.scale.set(u[4],u[5],1);s.material.opacity=u[6]*.6*Math.sin(w*PI);}
  const fp=flapG.attributes.position;for(let i=0;i<fp.count;i++){const x=flapB[i*3],y=flapB[i*3+1],k=x/.95*(1-y/-1.4*.3);fp.setZ(i,Math.sin(t*7+x*5+y*3)*.12*k+.25*k*(.6+.4*Math.sin(t*2.1)));fp.setX(i,x-Math.abs(Math.sin(t*3+y))*.05*k);}fp.needsUpdate=true;flapG.computeVertexNormals();
  const pp=penG.attributes.position;for(let i=0;i<pp.count;i++){const x=penB[i*3],y=penB[i*3+1];pp.setZ(i,Math.sin(t*11-x*5)*.13*(x/1.3)+Math.sin(t*6-x*3+y*2)*.05*(x/1.3));pp.setY(i,y*(1-x/1.3*.45));}pp.needsUpdate=true;
  sock.rotation.set(Math.sin(t*3.1)*.06,Math.sin(t*1.3)*.15,-.08+Math.sin(t*2.2)*.06);sock.scale.set(1,1+.05*Math.sin(t*9),1);anem.rotation.y=-t*7;
  for(const[g,ph]of gullT){g.rotation.y=ph+Math.sin(t*.7+ph)*.4;g.children.forEach(c=>c.rotation.z=Math.sin(t*2+ph)*.04);}};
 S.spots={rail:[-6,hgt(-6,2),2],launchEnd:[10,hgt(10,2.5),2.5],shedDoor:[SH[0]+1.2,sy+.2,SH[1]+3.6],hangar:[HG[0],hgt(HG[0],HG[1]+5),HG[1]+5],tent:[TN[0]+1,hgt(TN[0]+1,TN[1]+3),TN[1]+3],campfire:[TN[0]+4.2,hgt(TN[0]+4.2,TN[1]+4.4),TN[1]+4.4],
  duneTop:[-32,hgt(-32,49),49],beach:[0,hgt(0,-36),-36],station:[LS[0]-4,hgt(LS[0]-4,LS[1]-7),LS[1]-7],landing:[GX0+45,hgt(GX0+45,4),4]};
 S.cams=cams;
 S.orbit={c:[-4,1.5,-4],r:32,h:27};
});
