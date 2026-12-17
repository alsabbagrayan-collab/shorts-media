// ===== DAM: misty morning in a deep desert canyon, giant curved concrete arch dam under construction: blocks at different heights with timber formwork, cableway bucket crossing, scaffolds, walkways and ladders, a tower crane, intake towers, a spillway with white water, river below, construction camp, trucks on a switchback road, mist lit by low sun.
defSet('dam',{title:'Canyon Dam',desc:'Misty morning in a deep desert canyon with layered rust, ochre and cream walls: a giant curved concrete arch dam rising in blocks of different heights with wooden formwork, walkways, ladders and work lights, a tower crane, a cableway bucket swinging across the gorge, two intake towers, a spillway chute pouring white water into the river, a construction camp of tin huts and canvas tents, steel-blue trucks on a switchback road, mist in the canyon bottom lit by the low sun.',
 pal:['#b9b6ae concrete grey','#b8603c canyon rust','#d8a060 ochre','#4a6a8c steel blue','#f07a1e safety orange'],
 mood:{sun:0xffc088,si:3.1,sd:[.72,.32,.36],h:1.2,hc:0x9cc2f0,hg:0x8a6a5c,fog:0xdfe6ee,fn:180,ff:1100,tint:[1.04,1,.95],css:'saturate(1.24) contrast(1.1) brightness(1.08)',warm:'rgba(255,150,70,.1)',leak:.5,rays:.4},
 sky:{top:0x3a78c8,mid:0x94bce4,hor:0xffd2a0,sun:[.72,.32,.36],sunC:0xffd8a8,sunSize:.5,glow:.9,cl:{cover:.42,cover2:.32,speed:.6,scale:1.1,c:0xfff2e2,shade:0xc8a8a8,soft:.2},
  ranges:[{c:0xc47a52,h:70,r:690,rough:.3,mesa:1},{c:0xb0684a,h:46,r:630,rough:.4,mesa:1}]},
 weather:'dust',wx:{n:700,c:0xfff0d0}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const cm=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),cl(t)).getHex();
 const mz=z=>6*Math.sin(z*.012)+(z>150?(z-150)*.12:0);
 const prof=w=>{const raw=125*ss(16,74,w);const t=raw/13;let y=13*(Math.floor(t)+ss(.5,1,fr(t)));return y+ss(80,150,w)*30;};
 const wd=(x,z)=>Math.abs(x-mz(z))+3.5*nz(x*.9,z*.9,2);
 const hgt=(x,z)=>{const w=wd(x,z);let y=prof(w)+.65+.3*nz(x*4,z*4,3);if(w<9)y-=1.5*ss(9,4,w);const pl=ss(90,140,w);if(pl>0)y+=pl*(26*ss(.15,.45,nz(x*.35,z*.35,1))+8*nz(x,z,1));return y;};
 const gy=(x,z,h)=>[x,hgt(x,z)+h,z];
 const TK=[];
 const bar=(B,p,q,t,m)=>{const d=new THREE.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]),L=d.length();if(L<1e-4)return;const e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),d.normalize()));B.box(t,t,L,m,[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],[e.x,e.y,e.z]);};
 // ---------- textures ----------
 const concTx=ctex(512,256,(x,w,h)=>{x.fillStyle='#c9cacb';x.fillRect(0,0,w,h);
  for(let i=0;i<8;i++){const v=R(-16,16);x.fillStyle=`rgba(${v>0?'255,255,255':'60,60,62'},${Math.abs(v)/100})`;x.fillRect(i*64,0,64,h);}
  for(let i=0;i<4000;i++){x.fillStyle=`rgba(${rnd()<.5?'90,88,86':'255,255,252'},${R(.04,.14)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,3));}
  x.fillStyle='rgba(70,68,66,.35)';for(let i=1;i<8;i++)x.fillRect(i*64-1,0,2,h);x.fillRect(0,h/2-1,w,2);
  for(let k=0;k<5;k++){const sx=R(0,w),sw=R(6,26),g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(60,58,56,.38)');g.addColorStop(1,'rgba(60,58,56,.04)');x.fillStyle=g;x.beginPath();x.moveTo(sx,0);for(let yy=0;yy<=h;yy+=16)x.lineTo(sx+sw*(1-yy/h*.6)+Math.sin(yy*.05+k)*3,yy);for(let yy=h;yy>=0;yy-=16)x.lineTo(sx+Math.sin(yy*.07+k)*3,yy);x.fill();}
  for(const r of[64,192])for(let i=0;i<16;i++){const cx=i*32+16;if(rnd()<.25){const g=x.createLinearGradient(0,r,0,r+60);g.addColorStop(0,'rgba(150,80,40,.45)');g.addColorStop(1,'rgba(150,80,40,0)');x.fillStyle=g;x.fillRect(cx-2,r,4,60);}x.fillStyle='rgba(40,38,36,.7)';x.beginPath();x.arc(cx,r,3,0,7);x.fill();}
  x.fillStyle='rgba(255,255,250,.35)';x.fillRect(0,h-9,w,3);x.fillStyle='rgba(45,42,40,.65)';x.fillRect(0,h-6,w,6);x.fillStyle='rgba(230,225,210,.25)';x.fillRect(0,0,w,6);},[1,1]);
 const formTx=ctex(256,256,(x,w,h)=>{for(let j=0;j<8;j++){const v=R(165,215),g=x.createLinearGradient(0,j*32,0,j*32+31);g.addColorStop(0,`rgb(${v|0},${v*.76|0},${v*.5|0})`);g.addColorStop(1,`rgb(${v*.74|0},${v*.52|0},${v*.33|0})`);x.fillStyle=g;x.fillRect(0,j*32,w,31);x.fillStyle='rgba(40,24,12,.65)';x.fillRect(0,j*32+31,w,1);for(let k=0;k<6;k++){x.fillStyle='rgba(70,40,20,.18)';x.fillRect(0,j*32+R(3,28),w,1);}}
  x.fillStyle='#3a4250';x.fillRect(0,40,w,10);x.fillRect(0,200,w,10);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(0,40,w,2);x.fillRect(0,200,w,2);
  for(let i=0;i<4;i++){x.fillStyle='rgba(50,32,16,.55)';x.fillRect(i*64+28,0,8,h);}for(let i=0;i<70;i++){x.fillStyle='rgba(30,30,30,.7)';x.fillRect(rnd()*w,rnd()*h,2,2);}},[1,1]);
 const foamTx=ctex(128,256,(x,w,h)=>{x.fillStyle='#cfe6ea';x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle=`rgba(255,255,255,${R(.4,.95)})`;x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(2,7),R(6,22),0,0,7);x.fill();}for(let i=0;i<80;i++){x.fillStyle='rgba(120,170,180,.35)';x.fillRect(rnd()*w,rnd()*h,R(2,5),R(10,30));}},[2,6]);
 const foamA=ctex(128,256,(x,w,h)=>{for(let i=0;i<300;i++){const cx=R(10,w-10),cy=R(10,h-10);x.fillStyle=`rgba(255,255,255,${R(.25,.8)*Math.sin(cx/w*PI)})`;x.beginPath();x.ellipse(cx,cy,R(2,9),R(5,24),0,0,7);x.fill();}},[1,1]);
 const streakTx=ctex(64,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(40,36,32,.9)');g.addColorStop(1,'rgba(40,36,32,.3)');x.fillStyle=g;x.beginPath();x.moveTo(20,0);x.lineTo(44,0);for(let y=0;y<=h;y+=8)x.lineTo(44-y*.05+Math.sin(y*.3)*4,y);for(let y=h;y>=0;y-=8)x.lineTo(20+y*.05+Math.sin(y*.21+2)*4,y);x.fill();});
 const canvTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#efe4cc';x.fillRect(0,0,w,h);for(let i=0;i<1200;i++){x.fillStyle=`rgba(${rnd()<.5?'150,130,100':'255,255,245'},${R(.05,.15)})`;x.fillRect(rnd()*w,rnd()*h,R(1,4),R(1,4));}x.fillStyle='rgba(120,100,70,.3)';for(let i=1;i<4;i++)x.fillRect(i*64,0,2,h);for(let i=0;i<6;i++){const cx=R(0,w),cy=R(h*.5,h),r=R(20,60),g=x.createRadialGradient(cx,cy,2,cx,cy,r);g.addColorStop(0,'rgba(150,110,70,.25)');g.addColorStop(1,'rgba(150,110,70,0)');x.fillStyle=g;x.fillRect(0,0,w,h);}},[1,1]);
 const tinTx=ctex(128,128,(x,w,h)=>{for(let i=0;i<16;i++){const g=x.createLinearGradient(i*8,0,i*8+8,0);g.addColorStop(0,'#8e959c');g.addColorStop(.5,'#e4e8ec');g.addColorStop(1,'#767d84');x.fillStyle=g;x.fillRect(i*8,0,8,h);}for(let i=0;i<8;i++){x.fillStyle=`rgba(150,80,40,${R(.15,.35)})`;x.fillRect(R(0,w),R(0,h),R(6,30),R(4,20));}},[1,1]);
 const SB=['#c2643a','#d99a5a','#ead0a6','#a04c32','#d08a50','#b66a4a','#e4b680','#c87850'];
 const strataTx=ctex(256,1024,(x,w,h)=>{let y=0;while(y<h){const base=SB[Math.floor(R(0,SB.length))],gh=Math.min(h-y,R(60,220));let yy=y;while(yy<y+gh){const th=Math.min(y+gh-yy,R(6,40)),c=new THREE.Color(base).multiplyScalar(R(.82,1.1));x.fillStyle='#'+c.getHexString();x.fillRect(0,yy,w,th);
   if(rnd()<.35){x.fillStyle='rgba(70,35,20,.35)';x.fillRect(0,yy,w,2);x.fillStyle='rgba(255,240,220,.25)';x.fillRect(0,yy+2,w,1);}yy+=th;}y+=gh;}
  for(let i=0;i<500;i++){x.fillStyle=rnd()<.5?'rgba(255,245,225,.10)':'rgba(70,35,20,.10)';x.fillRect(R(0,w-60),R(0,h),R(20,60),1);}
  for(let i=0;i<5000;i++){x.fillStyle=`rgba(${rnd()<.5?'60,30,20':'255,240,220'},${R(.05,.18)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,2));}
  for(let i=0;i<140;i++){x.fillStyle='rgba(60,30,18,.35)';x.beginPath();x.ellipse(R(8,w-8),rnd()*h,R(2,7),R(1,3),0,0,7);x.fill();}},[1,1]);
 const floorTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#d6c4a6';x.fillRect(0,0,w,h);for(let i=0;i<3000;i++){const v=R(.7,1.15);x.fillStyle=`rgba(${200*v|0},${178*v|0},${146*v|0},.6)`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,3));}
  for(let i=0;i<180;i++){const v=R(.6,1.1),cx=R(6,w-6),cy=R(6,h-6),r=R(1.5,4);x.fillStyle='rgba(60,40,25,.3)';x.beginPath();x.ellipse(cx+1,cy+1.5,r,r*.6,0,0,7);x.fill();x.fillStyle=`rgb(${180*v|0},${150*v|0},${120*v|0})`;x.beginPath();x.ellipse(cx,cy,r,r*.7,R(0,3),0,7);x.fill();}},[1,1]);
 // ---------- cameras ----------
 const cams={
  damFloor:[gy(-13,74,2.2),gy(-11,66,2.4),[22,22,4],[20,25,2],52,9],
  cableGlide:[[-6,106,104],[6,104,96],[0,84,0],[2,83,0],48,10],
  formPush:[[22,66,34],[13,62,20],[5,57,-6],[4,57,-8],42,14],
  craneUp:[gy(-6,80,1.8),gy(-8,72,1.8),[-15,30,40],[-15,38,40],50,9],
  campWalk:[gy(mz(152)-15,152,1.7),gy(mz(138)-15,138,1.7),[mz(100)-14,4,100],[mz(86)-13,5,86],46,8],
  spillView:[[-14,16,104],[-10,14,94],[22,26,38],[22,22,40],42,9],
  roadTruck:[[-3,26,150],[-5,24,138],[-14,16,60],[-14,15,56],48,10],
  highWide:[[10,130,200],[4,124,184],[0,58,-20],[0,56,-20],46,8]};
 const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[2]-a[2],L=dx*dx+dz*dz||1,u=cl(((x-a[0])*dx+(z-a[2])*dz)/L);return Math.hypot(a[0]+dx*u-x,a[2]+dz*u-z);};
 const LOWC=Object.values(cams).filter(c=>c[0][1]-hgt(c[0][0],c[0][2])<6);
 const OCC=[];const free=(x,z,r)=>!OCC.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+r)&&!LOWC.some(c=>segD(x,z,c[0],c[1])<r+1.6);
 // ---------- canyon terrain: strata per pixel (no smearing), dusty ledges, gravel floor ----------
 {const n=440,A=620,k=7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i)),z=f(p.getZ(i))+30;p.setXYZ(i,x,hgt(x,z),z);}
  g.computeVertexNormals();const col=[],c=new THREE.Color(),c2=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),w=wd(x,z);
   if(y<.1&&w<12)c.setHex(cm(0x9a8c78,0x6e665a,ss(.2,-1,y)));else{c.setHex(nz(x*.5,z*.5,3)>.3?0xe8d0b0:0xdcc2a0);c2.setRGB(1,1,1).multiplyScalar(.9+.1*nz(x*.15,z*.15,1));c.lerp(c2,ss(.8,7,y));}
   col.push(c.r,c.g,c.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const tm=LM(0xffffff,{vertexColors:true,map:strataTx});
  tm.onBeforeCompile=sh=>{sh.uniforms.fMap={value:floorTx};
   sh.vertexShader='varying vec3 vWP;varying vec3 vWN;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
   sh.fragmentShader='uniform sampler2D fMap;varying vec3 vWP;varying vec3 vWN;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
    vec3 nn=normalize(vWN);float fl=smoothstep(.55,.85,nn.y);
    float vb=vWP.y/40.+.12*sin(vWP.x*.021+1.3)*sin(vWP.z*.017+.4)+.06*sin(vWP.x*.047-vWP.z*.033);
    vec4 tA=texture2D(map,vec2(vWP.z/23.,vb));vec4 tB=texture2D(map,vec2(vWP.x/23.,vb));
    float wx=abs(nn.x)+.01,wz=abs(nn.z)+.01;vec4 tw=mix(tA,tB,wz/(wx+wz));
    vec4 tf=texture2D(fMap,vWP.xz/9.)*mix(vec4(1.),tw*1.25,.35);
    diffuseColor*=mix(tw,tf,fl);`);};
  const m=add(P,g,tm);m.castShadow=true;}
 water(P,240,1240,[0,-.35,0],{deep:0x235a66,shal:0x4f9a96,sky:0xcfe2ee,rs:.7,amp:1.2,glint:1.3});
 // ---------- shared materials ----------
 const b=new Bld(),bs=new Bld();
 const concM=[0xf4f6f8,0xe6e8ea,0xd6d8da].map(c=>LM(c,{map:concTx})),formM=LM(0xffffff,{map:formTx}),pole=GL(0x8a6a48,.55,.05),plank=LM(0xc8a070,{map:TX.wood}),steel=GL(0x4a6a8c,.3,.55),orng=GL(0xf07a1e,.3,.1),dark=LM(0x2a2622);
 const woodM=LM(0xe0b888,{map:TX.wood}),dkW=LM(0x8a6040,{map:TX.wood}),cemM=LM(0xeadcc0),rebarM=GL(0x8a4a30,.7,.4),tyreM=LM(0x26262a),redM=GL(0xc83a2a,.3,.1),greenM=GL(0x3e7a52,.35,.2),whiteM=LM(0xf4f4f0),pipeM=GL(0x6a7680,.45,.3),ropeM=LM(0x6a5a44),crM=GL(0xf29a1c,.32,.15);
 const streakM=LM(0x34302c,{map:streakTx,transparent:true,depthWrite:false,opacity:.55,polygonOffset:true,polygonOffsetFactor:-2});
 // ---------- the arch dam: columns of concrete lifts at different heights + face detail ----------
 const RA=60,CZ=45,NC=18,TH=.78,tAt=y=>15-9*(y/66),pol=(th,r,y)=>[r*Math.sin(th),y,CZ-r*Math.cos(th)];
 const pipeG=new THREE.CylinderGeometry(.08,.08,.7,6).rotateX(PI/2);
 const TOPS=[];for(let i=0;i<NC;i++){const th=-TH+(i+.5)*2*TH/NC,dt=2*TH/NC,x=RA*Math.sin(th),z=CZ-RA*Math.cos(th);let base=1e9;for(const rr of[RA+.5,RA-5,RA-10,RA-15.5])for(const da of[-.5,0,.5]){const a=th+da*dt;base=Math.min(base,hgt(rr*Math.sin(a),CZ-rr*Math.cos(a)));}base-=4;const cen=1-Math.abs(i-(NC-1)/2)/(NC/2);
  let H=Math.min(66,30+30*cen+R(-8,8)+(i%3===1?6:0));if(base+6>H)H=base+6;TOPS.push(H);const y0=Math.max(-2,base);
  const SK=[0,1,2].map(()=>({a:R(-.4,.4),top:R(y0+6,H),n:2+(rnd()*5|0),w:R(.5,1.5)}));
  for(let y=y0;y<H;y+=3){const hh=Math.min(3,H-y),t=tAt(y),r=RA-t/2,rf=RA-t;b.box(RA*dt-.35,hh-.06,t,concM[(i%2)+(Math.floor(y/3)%4===0?1:0)],[r*Math.sin(th),y+hh/2,CZ-r*Math.cos(th)],[0,-th,0]);
   if(y>.5&&rnd()<.45)b.a(pipeG,steel,pol(th+R(-.4,.4)*dt,rf-.3,y+R(.5,2.5)),[0,-th,0]);
   if(y>.5&&hh>2.5)for(const s of SK)if(y<=s.top&&y>s.top-s.n*3)bs.a(new THREE.PlaneGeometry(s.w,hh-.1),streakM,pol(th+s.a*dt,rf-.04,y+hh/2),[0,-th,0]);}
  const r0=RA-tAt(H)/2,cx=r0*Math.sin(th),czz=CZ-r0*Math.cos(th);
  if(i%2===0||i===9){const t=tAt(H);b.box(RA*dt-.2,1.6,.25,formM,pol(th,RA+.1,H+.8),[0,-th,0]);b.box(RA*dt-.2,1.6,.25,formM,pol(th,RA-t-.1,H+.8),[0,-th,0]);
   for(let k=-1;k<=1;k+=2)b.box(.25,1.6,t,formM,[cx+Math.cos(th)*k*(RA*dt/2-.2),H+.8,czz+Math.sin(th)*k*(RA*dt/2-.2)],[0,-th,0]);
   for(let k=0;k<4;k++)b.box(.15,2.4,.15,pole,pol(th+(k-1.5)*dt*.25,RA+.4,H+.4));
   const rb=RA-tAt(H-3)-.55;b.box(RA*dt-.3,.1,1.1,plank,pol(th,rb,H-1.6),[0,-th,0]);for(const o of[-.35,0,.35])b.box(.12,1.2,.12,dark,pol(th+o*dt,rb+.3,H-1),[0,-th,0]);b.box(RA*dt-.3,.06,.06,orng,pol(th,rb-.5,H-.6),[0,-th,0]);}
  else{for(let k=0;k<5;k++)b.cyl(.06,.06,1.4,steel,[cx+R(-1.5,1.5),H+.7,czz+R(-3,3)],null,5);b.box(1.2,.6,.8,orng,[cx,H+.3,czz]);}
  // walkways, ladders and work lights on the downstream face
  if(H>18&&(i%2===1||i%4===0)){const ys=[];for(let yw=y0+9;yw<H-4;yw+=9)ys.push(yw);
   ys.forEach((yw,j)=>{const rD=RA-tAt(yw)-.6;b.box(RA*dt-.45,.12,1.2,plank,pol(th,rD,yw+.06),[0,-th,0]);
    for(const o of[-.4,0,.4])b.box(.06,1.1,.06,orng,pol(th+o*dt,rD-.55,yw+.6));for(const hy of[.6,1.1])b.box(RA*dt-.5,.06,.06,orng,pol(th,rD-.55,yw+hy),[0,-th,0]);
    if(rnd()<.3){const lp=pol(th+.3*dt,RA-tAt(yw)-.25,yw+2.4);b.box(.3,.25,.3,dark,lp);glow(P,[lp[0]-Math.sin(th)*.3,lp[1]-.15,lp[2]+Math.cos(th)*.3],0xffd090,1.1,.6);}
    if(j<ys.length-1){const ao=.25*dt,rb=RA-tAt(yw)-.4,rt=RA-tAt(yw+9)-.4;for(const e of[-.22,.22]){const da=e/rb;bar(b,pol(th+ao+da,rb,yw+.1),pol(th+ao+da,rt,yw+9.1),.06,steel);}
     for(let q=.35;q<9;q+=.35){const u=q/9;b.box(.44,.04,.04,steel,pol(th+ao,lerp(rb,rt,u),yw+.1+q),[0,-th,0]);}}});}
  if(i%3===0&&H>20){const t0=tAt(H),rr=RA-t0-1.2;for(const k of[-1,1])for(let yy=Math.max(0,base+4);yy<H;yy+=2.2){const a=th+k*dt*.35;b.box(.1,2.2,.1,pole,[rr*Math.sin(a),yy+1.1,CZ-rr*Math.cos(a)]);}
   for(let yy=Math.max(0,base+4)+2.2;yy<H;yy+=4.4)b.box(RA*dt*.75,.12,1.1,plank,pol(th,rr,yy),[0,-th,0]);}}
 for(let i=6;i<12;i++){const th=-TH+(i+.5)*2*TH/NC;for(let k=0;k<3;k++){const a=th+(k-1)*.025,r=RA-.6;b.box(.07,1.1,.07,orng,[r*Math.sin(a),TOPS[i]+.55,CZ-r*Math.cos(a)]);}}
 // ---------- intake towers upstream ----------
 for(const[tx,th]of[[-15,36],[15,48]]){const tz=-34,ty=hgt(tx,tz)-1;b.cyl(5,5.6,th,concM[0],[tx,ty+th/2,tz],null,28);for(let k=0;k<10;k++){const a=k/10*2*PI;b.box(.9,th,.9,concM[1],[tx+Math.cos(a)*5.3,ty+th/2,tz+Math.sin(a)*5.3],[0,-a,0]);}
  for(let k=0;k<6;k++){const a=k/6*2*PI+.3;b.box(1.6,2.2,.25,dark,[tx+Math.cos(a)*5.45,ty+6+k%2*8,tz+Math.sin(a)*5.45],[0,PI/2-a,0]);}
  b.cyl(5.7,5.7,2.2,formM,[tx,ty+th+1.1,tz],null,28,true);for(let k=0;k<12;k++){const a=k/12*2*PI;b.box(.12,th*.5,.12,pole,[tx+Math.cos(a)*6.4,ty+th*.75,tz+Math.sin(a)*6.4]);}
  for(let y=ty+th*.5+2;y<ty+th;y+=3)b.tor(6.4,.06,pole,[tx,y,tz],[PI/2,0,0]);}
 // ---------- spillway chute pouring into the river ----------
 const SP0=[44,52,6],SP1=[12,1,62];{const dx=SP1[0]-SP0[0],dy=SP1[1]-SP0[1],dz=SP1[2]-SP0[2],L=Math.hypot(dx,dy,dz),ry=Math.atan2(dx,dz),mid=[(SP0[0]+SP1[0])/2,(SP0[1]+SP1[1])/2,(SP0[2]+SP1[2])/2];
  const ch=G(P,mid);ch.rotation.order='YXZ';ch.rotation.set(Math.asin(-dy/L),ry,0);const cb=new Bld();cb.box(7,.8,L,concM[0],[0,-.4,0]);for(const s of[-1,1])cb.box(.8,2.4,L,concM[1],[s*3.9,.8,0]);cb.done(ch,INK1);
  const wt=foamTx.clone();wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.repeat.set(2,L/6);wt.needsUpdate=true;const wm=new THREE.Mesh(new THREE.PlaneGeometry(7,L).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:wt,fog:true,color:0xc4d8de}));wm.position.y=.35;ch.add(wm);S._wt=wt;
  for(let k=1;k<9;k++){const u=k/9,x=SP0[0]+dx*u,y=SP0[1]+dy*u,z=SP0[2]+dz*u;for(const s of[-1,1]){const px=x+s*3*Math.cos(ry),pz=z-s*3*Math.sin(ry),gh=hgt(px,pz);if(y-gh>1.5)b.cyl(.7,.9,y-gh+1,concM[2],[px,gh+(y-gh)/2-1,pz],null,10);}}}
 OCC.push([28,34,6],[20,48,5]);
 const PL=[SP1[0]-3,-.28,SP1[2]+4];const plunge=add(P,new THREE.CircleGeometry(8,28).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:ctex(256,256,(x,w,h)=>{for(let i=0;i<420;i++){const a=R(0,6.3),r=Math.pow(rnd(),.7)*120,cx=128+Math.cos(a)*r,cy=128+Math.sin(a)*r;x.fillStyle=`rgba(255,255,255,${R(.2,.7)*(1-r/125)})`;x.beginPath();x.ellipse(cx,cy,R(3,10),R(2,6),a+1.57,0,7);x.fill();}}),transparent:true,opacity:.85,depthWrite:false,fog:true,color:0xe8f4f6}),PL);plunge.castShadow=false;
 TK.push(smoke(P,[PL[0],0,PL[2]],{c:0xe8f0f2,op:.16,size:3.5,rise:1.8,spread:4,drift:[-.5,.6],n:20,speed:1.6}),smoke(P,[SP1[0]+3,2,SP1[2]-6],{c:0xeef4f6,op:.14,size:2.2,rise:1.2,spread:2,drift:[-.3,.3],n:10,speed:1.3}));
 const fA=foamA.clone();fA.wrapS=fA.wrapT=THREE.RepeatWrapping;fA.needsUpdate=true;const fM=new THREE.MeshBasicMaterial({map:fA,transparent:true,depthWrite:false,fog:true,opacity:.8,color:0xf8ffff});
 for(let i=0;i<34;i++){const z=i<12?R(58,80):R(4,240),x=mz(z)+(i<12?R(-1,6):R(-3,3));const m=add(P,new THREE.PlaneGeometry(R(1.5,3.5),R(5,12)).rotateX(-PI/2),fM,[x,-.3+i*.0005,z]);m.rotation.y=R(-.25,.25);m.castShadow=m.receiveShadow=false;}
 // ---------- cableway ----------
 const CY=hgt(-100,0)+30,CY2=hgt(100,4)+30,cabY=x=>lerp(CY,CY2,(x+100)/200)-16*(1-(x/100)**2);
 for(const[tx,tz,base]of[[-100,0,hgt(-100,0)],[100,4,hgt(100,4)]]){const hh=CY-base+2;for(const sx of[-1,1])for(const sz of[-1,1])b.box(.35,hh+4,.35,steel,[tx+sx*2.2,base+hh/2-1,tz+sz*2.2],[sz*.04,0,-sx*.04]);
  for(let y=base+3;y<base+hh;y+=4)for(const s of[-1,1]){b.box(4.6,.2,.2,steel,[tx,y,tz+s*2.2]);b.box(.2,.2,4.6,steel,[tx+s*2.2,y,tz]);b.box(.12,5.2,.12,steel,[tx,y+2,tz+s*2.2],[0,0,.75]);}
  b.box(6,1.2,6,steel,[tx,base+hh+1,tz]);b.cyl(1.2,1.2,.6,orng,[tx,base+hh+2.2,tz],[PI/2,0,0],16);b.box(3,2.5,3,LM(0xdcc8a8,{map:formTx}),[tx+(tx<0?-5:5),base+1.25,tz]);}
 for(const dz of[-.9,.9]){const pts=[];for(let i=0;i<=40;i++){const x=-100+i*5;pts.push(new THREE.Vector3(x,cabY(x),lerp(0,4,i/40)+dz));}b.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,.09,5),dark);}
 const car=G(P),bucket=G(car),hoist=G(bucket),bodyB=G(bucket);{const cb=new Bld();cb.box(2.6,.8,2.4,steel,[0,0,0]);for(const s of[-1,1])cb.cyl(.35,.35,.3,dark,[s*.9,.45,0],[PI/2,0,0],12);cb.done(car,INK1);
  const hb=new Bld();for(const s of[-1,1])hb.cyl(.03,.03,1,dark,[s*.6,-.5,0],null,4);hb.done(hoist,null);
  const bb=new Bld();bb.cyl(1.5,1.2,2.6,GL(0x3e4a56,.35,.6),[0,-1.6,0],null,20);bb.cyl(1.52,1.52,.5,orng,[0,-.6,0],null,20);bb.tor(1.5,.12,dark,[0,-.3,0],[PI/2,0,0]);bb.box(.3,.6,.3,dark,[0,-3.2,0]);bb.cyl(.08,.08,3.2,dark,[0,-.1,0],[0,0,PI/2],6);bb.done(bodyB,INK1);}
 // ---------- tower crane beside the dam toe ----------
 const CX=-15,CZc=44,CY0=hgt(CX,CZc),MH=48,CTOP=CY0+MH;OCC.push([CX,CZc,3.2]);
 b.box(5,1,5,concM[2],[CX,CY0+.1,CZc]);for(const sx of[-1,1])for(const sz of[-1,1])b.box(.22,MH,.22,crM,[CX+sx*1.1,CY0+MH/2,CZc+sz*1.1]);
 for(let y=CY0+.6;y<CTOP-2;y+=3)for(const s of[-1,1]){b.box(2.2,.14,.14,crM,[CX,y,CZc+s*1.1]);b.box(.14,.14,2.2,crM,[CX+s*1.1,y,CZc]);bar(b,[CX-1.1,y,CZc+s*1.1],[CX+1.1,y+3,CZc+s*1.1],.1,crM);bar(b,[CX+s*1.1,y,CZc-1.1],[CX+s*1.1,y+3,CZc+1.1],.1,crM);}
 const crTop=G(P,[CX,CTOP,CZc]);{const cb=new Bld(),JL=36;cb.box(2.6,1.2,2.6,crM,[0,.6,0]);cb.box(1.6,1.6,1.8,whiteM,[1.9,.2,-.6]);cb.box(.06,.9,1.5,WIN.day,[2.71,.4,-.6]);
  for(const sx of[-.7,.7])cb.box(.16,.16,JL,crM,[sx,1.3,-JL/2-1]);cb.box(.16,.16,JL,crM,[0,2.6,-JL/2-1]);
  for(let z=-1;z>-JL-1;z-=2.4){for(const sx of[-.7,.7])bar(cb,[sx,1.3,z],[0,2.6,z-1.2],.08,crM);cb.box(1.4,.08,.08,crM,[0,1.3,z]);}
  for(const sx of[-.7,.7])cb.box(.16,.16,12,crM,[sx,1.3,7]);for(let z=1.5;z<13;z+=2)cb.box(1.6,.1,.3,plank,[0,1.38,z]);for(let k=0;k<4;k++)cb.box(1.8,1.6,.9,concM[1],[0,.4,9.6+k*.95]);
  for(const sx of[-1,1])for(const sz of[-1,1])bar(cb,[sx*.9,1.2,sz*.9],[0,8,0],.16,crM);
  bar(cb,[0,8,0],[0,2.6,-JL*.66],.06,dark);bar(cb,[0,8,0],[0,2.6,-JL-.6],.06,dark);bar(cb,[0,8,0],[0,1.4,12.5],.06,dark);cb.done(crTop,INK1,[WIN.day]);}
 const troll=G(crTop,[0,1.2,-24]),hcab=G(troll),hload=G(troll);{const tb=new Bld();tb.box(1.2,.4,1.4,dark,[0,0,0]);tb.done(troll,INK1);const hb=new Bld();for(const s of[-.15,.15])hb.box(.03,1,.03,dark,[s,-.5,0]);hb.done(hcab,null);
  const lb=new Bld();lb.box(.6,.8,.4,orng,[0,-.4,0]);lb.sph(.2,dark,[0,-.95,0]);bar(lb,[0,-1,0],[-1.5,-2,0],.03,dark);bar(lb,[0,-1,0],[1.5,-2,0],.03,dark);lb.box(3.2,.5,.9,woodM,[0,-2.25,0]);lb.done(hload,INK1);}
 // ---------- camp: tin huts and canvas tents along a dusty street on the left bank ----------
 const hutW=LM(0xffffff,{map:rep(TXS.plank,1.6,1)}),tinM=GL(0xc8ced4,.45,.55,{map:tinTx}),doorM=LM(0x6a4a34,{map:TX.wood}),canvM=LM(0xffffff,{map:canvTx});
 const hut=(x,z,ry)=>{const w=4.6,d=5.8,h=2.5,c=Math.cos(ry),s=Math.sin(ry);let y=-1e9;for(const a of[-w/2,w/2])for(const dd of[-d/2,d/2])y=Math.max(y,hgt(x+a*c+dd*s,z-a*s+dd*c));y+=.35;const Q=(a,hh,dd)=>[x+a*c+dd*s,y+hh,z-a*s+dd*c],RY=[0,ry,0];
  b.box(w+.3,1.4,d+.3,dkW,Q(0,-.7,0),RY);gable(b,x,y,z,w,d,h,hutW,tinM,ry,{door:0,rh:1.15,winM:WIN.day,doorM});
  for(const a of[-w/2,w/2])for(const dd of[-d/2,d/2])b.box(.16,h,.16,dkW,Q(a,h/2,dd),RY);
  b.a(new THREE.BoxGeometry(2,.08,1.1).rotateX(.28),tinM,Q(0,2.38,d/2+.5),RY);for(const a of[-.9,.9])b.box(.08,2.3,.08,dkW,Q(a,1.15,d/2+.95),RY);b.box(1.4,.18,.7,dkW,Q(0,-.08,d/2+.45),RY);
  const sp=Q(-w*.25,2.9,-d*.25);b.cyl(.13,.13,2.6,dark,[sp[0],sp[1]+1,sp[2]],null,8);b.cyl(.24,.24,.12,dark,[sp[0],sp[1]+2.3,sp[2]],null,8);TK.push(smoke(P,[sp[0],sp[1]+2.4,sp[2]],{n:9,c:0xe4e0dc,rise:2,spread:.5,size:1,drift:[.5,.2],op:.5}));
  const rb=Q(w/2+.5,0,d/2-.7);b.cyl(.35,.35,.9,GL(0x5a7a8a,.4,.4),[rb[0],hgt(rb[0],rb[2])+.45,rb[2]],null,12);OCC.push([x,z,4]);};
 const tent=(x,z,ry)=>{const W=3.2,D=4.2,wh=1.1,rh=1.1,c=Math.cos(ry),s=Math.sin(ry);let y=-1e9;for(const a of[-W/2,W/2])for(const dd of[-D/2,D/2])y=Math.max(y,hgt(x+a*c+dd*s,z-a*s+dd*c));y+=.12;
  const Q=(a,hh,dd)=>[x+a*c+dd*s,y+hh,z-a*s+dd*c],Qg=(a,hh,dd)=>{const X=x+a*c+dd*s,Z=z-a*s+dd*c;return[X,hgt(X,Z)+hh,Z];},RY=[0,ry,0];
  b.box(W+.2,.8,D+.2,dkW,Q(0,-.36,0),RY);b.box(W,wh,D,canvM,Q(0,wh/2,0),RY);const sl=Math.hypot(W/2,rh)+.25,an=Math.atan2(rh,W/2);
  for(const sd of[-1,1])b.a(new THREE.BoxGeometry(sl,.05,D+.5).rotateZ(-sd*an),canvM,Q(sd*W/4,wh+rh/2+.03,0),RY);
  const tri=new THREE.Shape([new THREE.Vector2(-W/2,0),new THREE.Vector2(0,rh),new THREE.Vector2(W/2,0)]);for(const sd of[-1,1])b.a(new THREE.ExtrudeGeometry(tri,{depth:.04,bevelEnabled:false}).translate(0,wh,sd*D/2-.02),canvM,Q(0,0,0),RY);
  b.box(1,1.6,.06,dark,Q(0,.8,D/2+.03),RY);b.a(new THREE.BoxGeometry(.55,1.5,.04).rotateY(.6),canvM,Q(.7,.8,D/2+.2),RY);
  b.box(.08,.08,D+.9,dkW,Q(0,wh+rh+.06,0),RY);for(const sd of[-1,1])b.box(.07,wh+rh+.1,.07,dkW,Q(0,(wh+rh)/2,sd*(D/2+.4)),RY);
  for(const sd of[-1,1]){for(const dd of[-D/2+.3,0,D/2-.3]){const g0=Qg(sd*(W/2+1.3),0,dd);bar(b,Q(sd*(W/2+.12),wh+.05,dd),g0,.025,ropeM);b.box(.06,.3,.06,dkW,[g0[0],g0[1]+.1,g0[2]]);}
   const g1=Qg(0,0,sd*(D/2+1.6));bar(b,Q(0,wh+rh+.05,sd*(D/2+.45)),g1,.025,ropeM);b.box(.06,.3,.06,dkW,[g1[0],g1[1]+.1,g1[2]]);}OCC.push([x,z,3.3]);};
 for(const z of[114,123,132,141,150])hut(mz(z)-20.5,z,PI/2+R(-.04,.04));
 for(const z of[110,117,124,131,138,145])tent(mz(z)-10.5,z,-PI/2+R(-.05,.05));
 {const x=mz(162)-21,z=162,y=hgt(x,z);for(const sx of[-1,1])for(const sz of[-1,1])b.box(.3,8,.3,pole,[x+sx*1.8,y+4,z+sz*1.8]);b.cyl(2.6,2.6,3.4,GL(0x4a6a8c,.35,.4),[x,y+9.7,z],null,24);b.a(new THREE.ConeGeometry(2.8,1,24),GL(0x4a6a8c,.35,.4),[x,y+11.9,z]);OCC.push([x,z,3]);}
 const pile=(x,z,r,h,c)=>{b.a(new THREE.ConeGeometry(r,h,14,3),LM(c,{map:TX.ballast}),[x,hgt(x,z)+h/2-.2,z],[0,R(0,6),0]);OCC.push([x,z,r]);};
 pile(mz(172)-12,172,5,3.4,0xc8b8a0);pile(mz(178)+13,178,3.6,2.4,0xb0a08a);pile(mz(-60)+8,-60,6,4,0xc8b8a0);pile(mz(-75)-9,-75,4,3,0xd0c0a0);pile(19,24,4,2.6,0xc4b498);
 // ---------- props: people-scale clutter ----------
 const truckProto=(()=>{const t=new Bld(),body=GL(0x4a6a8c,.28,.2),blk=GL(0x24262a,.4,.4),tyre=LM(0x222226);t.box(1.9,1.1,1.6,body,[1.8,1.25,0]);t.box(1.2,.9,1.3,body,[3.1,1.1,0]);t.box(.06,.6,1.1,GL(0xbcc8d0,.1,.8),[3.72,1.15,0]);t.box(1.5,.5,1.5,WIN.day,[1.8,1.9,0]);
  t.box(3.6,.3,2,blk,[-.6,.85,0]);t.box(3.6,1,2.1,GL(0xf07a1e,.32,.1),[-.6,1.5,0]);t.box(3.4,.5,1.9,LM(0xb0a08a,{map:TX.ballast}),[-.6,2.05,0]);for(const[x,z]of[[2.9,1],[2.9,-1],[-1.4,1],[-1.4,-1],[.2,1],[.2,-1]]){t.cyl(.5,.5,.35,tyre,[x,.5,z],[PI/2,0,0],16);t.cyl(.24,.24,.37,GL(0xd8d8d8,.3,.7),[x,.5,z],[PI/2,0,0],10);}
  for(const z of[-.5,.5])t.sph(.14,GL(0xfff4c0,.1,.2,{emissive:0xffe090,emissiveIntensity:.4}),[3.75,1.3,z]);return t.done(null,INK1);})();
 const prop=(k,x,z,ry=R(0,6.3))=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,h,d)=>{const X=x+a*c+d*s,Z=z-a*s+d*c;return[X,hgt(X,Z)+h-.04,Z];},RY=[0,ry,0];OCC.push([x,z,k==='truck'?3.2:k==='lumber'||k==='rebar'||k==='pipes'?3:1.6]);
  if(k==='drums'){const n=3+(rnd()*3|0);for(let i=0;i<n;i++){const q=Q((i%3-1)*.66,0,(i/3|0)*.64),m=[orng,steel,redM,orng][i%4];b.cyl(.3,.3,.88,m,[q[0],q[1]+.44,q[2]],null,14);for(const hh of[.3,.62])b.cyl(.315,.315,.05,dark,[q[0],q[1]+hh,q[2]],null,14);b.cyl(.27,.27,.02,dark,[q[0],q[1]+.89,q[2]],null,12);}}
  else if(k==='crates'){[[0,0,1],[1.06,.1,.95],[.45,1.04,.9]].forEach(([a,d,sz])=>{const q=Q(a,sz*.4,d);b.box(sz,sz*.8,sz,woodM,q,[0,ry+R(-.1,.1),0]);b.box(sz+.04,sz*.1,sz+.04,dkW,q,RY);});const q=Q(.5,1.12,.35);b.box(.8,.64,.8,woodM,q,[0,ry+.3,0]);b.box(.84,.08,.84,dkW,q,[0,ry+.3,0]);}
  else if(k==='lumber'){for(let l=0;l<4;l++){for(let j=0;j<5;j++)b.box(4,.11,.26,woodM,Q(R(-.1,.1),.2+l*.24,(j-2)*.3),RY);for(const a of[-1.5,0,1.5])b.box(.12,.12,1.6,dkW,Q(a,.08+l*.24,0),RY);}}
  else if(k==='bags'){for(let r=0;r<2;r++){let lv=0;for(const n of[4,3,2]){if(r&&lv>1)break;for(let j=0;j<n;j++)b.box(.6,.16,.4,cemM,Q((j-(n-1)/2)*.63,.09+lv*.17,r*.44),[0,ry+R(-.08,.08),0]);lv++;}}}
  else if(k==='rebar'){for(const a of[-2,2])b.box(.2,.2,1.4,dkW,Q(a,.1,0),RY);for(let j=0;j<12;j++)b.box(6,.05,.05,rebarM,Q(R(-.2,.2),.23+(j%3)*.05,(j/3|0)*.12-.2),RY);}
  else if(k==='reel'){const q=Q(0,.8,0);for(const sd of[-1,1])b.a(new THREE.CylinderGeometry(.8,.8,.08,18).rotateX(PI/2).translate(0,0,sd*.4),woodM,q,RY);b.a(new THREE.CylinderGeometry(.5,.5,.72,16).rotateX(PI/2),dark,q,RY);}
  else if(k==='gas'){for(let j=0;j<3;j++){b.cyl(.14,.14,1.3,[greenM,steel,redM][j],Q((j-1)*.32,.65,0),null,10);b.sph(.1,dark,Q((j-1)*.32,1.33,0));}b.box(1.1,.05,.05,dark,Q(0,1,.15),RY);}
  else if(k==='barrow'){b.box(.7,.28,1,GL(0x3a6a4a,.35,.3),Q(0,.55,0),RY);b.a(new THREE.CylinderGeometry(.22,.22,.08,14).rotateZ(PI/2),tyreM,Q(0,.22,.62),RY);for(const a of[-.25,.25]){bar(b,Q(a,.45,.6),Q(a,.62,-1),.05,dark);bar(b,Q(a,.42,-.25),Q(a,0,-.25),.05,dark);}}
  else if(k==='cones'){for(let j=0;j<3;j++){const a=R(-1,1),d=R(-1,1);b.a(new THREE.ConeGeometry(.2,.6,10),orng,Q(a,.32,d));b.cyl(.13,.15,.1,whiteM,Q(a,.38,d),null,10);b.box(.4,.04,.4,dark,Q(a,.02,d),RY);}}
  else if(k==='gen'){b.box(1.4,.8,.8,steel,Q(0,.55,0),RY);b.box(.05,.5,.6,dark,Q(.71,.55,0),RY);b.box(1.5,.1,.9,dark,Q(0,.12,0),RY);b.cyl(.06,.06,.6,dark,Q(-.45,1.2,.2),null,6);b.box(.3,.2,.2,orng,Q(.3,1.05,0),RY);}
  else if(k==='mixer'){b.box(1.6,.2,1,dark,Q(0,.55,0),RY);for(const sd of[-1,1])b.a(new THREE.CylinderGeometry(.32,.32,.16,14).rotateX(PI/2),tyreM,Q(-.4,.32,sd*.55),RY);b.box(.12,.55,.12,dark,Q(.75,.28,0),RY);
   b.a(new THREE.CylinderGeometry(.42,.62,1.2,16).rotateZ(-.9),orng,Q(.1,1.25,0),RY);b.a(new THREE.CylinderGeometry(.3,.42,.3,16).rotateZ(-.9),orng,Q(.62,1.66,0),RY);b.box(.5,.6,.6,steel,Q(-.6,.95,0),RY);}
  else if(k==='pipes'){for(let j=0;j<3;j++)b.a(new THREE.CylinderGeometry(.5,.5,6,18).rotateZ(PI/2),pipeM,Q(0,.5,(j-1)*1.02),RY);for(const d of[-.51,.51])b.a(new THREE.CylinderGeometry(.5,.5,6,18).rotateZ(PI/2),pipeM,Q(0,1.37,d),RY);for(const a of[-2.2,2.2])b.box(.25,.2,3.4,dkW,Q(a,.08,0),RY);}
  else if(k==='saw'){for(const a of[-.9,.9]){b.box(.1,.1,1,dkW,Q(a,.75,0),RY);for(const d of[-.4,.4])for(const e of[-.18,.18])bar(b,Q(a,.72,d),Q(a+e,0,d),.06,dkW);}b.box(3,.06,.3,woodM,Q(0,.84,0),RY);b.box(.5,.25,.25,redM,Q(1.6,.13,.6),RY);}
  else if(k==='fire'){const q=Q(0,.4,0);b.cyl(.3,.3,.8,dark,q,null,12);glow(P,[q[0],q[1]+.6,q[2]],0xff9a40,1.4,.8);TK.push(smoke(P,[q[0],q[1]+.6,q[2]],{n:10,c:0xd8d4d0,rise:2.4,spread:.4,size:.9,drift:[.4,.2],op:.45}));}
  else if(k==='lamp'){b.box(.14,4.2,.14,dkW,Q(0,2.1,0),RY);b.box(1.6,.08,.08,dkW,Q(0,4.1,0),RY);for(const a of[-.75,.75]){b.cyl(.18,.1,.2,dark,Q(a,3.95,0),null,10);const q=Q(a,3.8,0);b.sph(.1,LM(0xfff0c0,{emissive:0xffd890}),q);glow(P,q,0xffd27a,1.3,.7);}bar(b,Q(-.5,4.1,0),Q(0,3.5,0),.05,dkW);bar(b,Q(.5,4.1,0),Q(0,3.5,0),.05,dkW);}
  else if(k==='truck'){const g=truckProto.clone();g.position.set(x,hgt(x,z),z);g.rotation.y=ry;P.add(g);}};
 const fg=(key,L)=>{const c=cams[key],p=c[1],l=c[3];let fx=l[0]-p[0],fz=l[2]-p[2];const n=Math.hypot(fx,fz);fx/=n;fz/=n;for(const[f,lt,k,ry]of L)prop(k,p[0]+fx*f-fz*lt,p[2]+fz*f+fx*lt,ry);};
 fg('damFloor',[[4,2.2,'drums'],[5.5,-2.4,'mixer'],[9,3.8,'truck',2.2],[8,-.2,'cones'],[10,-3.6,'lumber'],[13,1.2,'rebar',1.4],[15,-4.5,'crates'],[18,4.5,'pipes'],[21,-1,'gen'],[25,3,'bags']]);
 fg('campWalk',[[3,2.1,'cones'],[5,-2.2,'drums'],[7.5,2.4,'barrow'],[10,-2.4,'bags'],[13,2.3,'gas'],[16,-2.6,'saw']]);
 fg('craneUp',[[4.5,2.4,'reel'],[5.5,-1.8,'bags'],[7,3.2,'drums'],[8,.8,'cones'],[14,3.4,'gas'],[16,-4.5,'crates']]);
 fg('spillView',[[4,-2.4,'drums'],[3.5,2.4,'crates']]);
 prop('truck',mz(128)-12.2,128,PI/2);
 for(const z of[112,127,142])prop('lamp',mz(z)-15+(z%2?2.6:-2.6),z,PI/2);prop('fire',mz(120)-12.6,120);
 {const K=['drums','crates','bags','lumber','barrow','saw','gas','reel','cones','crates','drums'];let n=0;for(let i=0;i<120&&n<26;i++){const z=R(104,160),sd=rnd()<.5?-1:1,x=mz(z)-15+sd*R(2.6,4.2);if(!free(x,z,1.3))continue;prop(K[n%K.length],x,z,sd>0?R(-.3,.3)+PI/2:R(-.3,.3)-PI/2);n++;}}
 for(let i=0,n=0;i<80&&n<14;i++){const z=R(-6,60),x=mz(z)+(rnd()<.5?-1:1)*R(9,20);if(!free(x,z,1.5))continue;prop(['drums','crates','bags','rebar','cones','reel','gas'][n%7],x,z);n++;}
 // ---------- switchback road down the left wall + trucks ----------
 const ROAD=[];{const pts=[[150,128],[105,110],[150,92],[105,74],[150,56],[100,38],[140,20],[96,4]];for(let i=0;i<pts.length-1;i++){const[z0,y0]=pts[i],[z1,y1]=pts[i+1];for(let k=0;k<16;k++){const u=k/16,z=lerp(z0,z1,u),y=lerp(y0,y1,u);let a=6,c=160;for(let q=0;q<26;q++){const m=(a+c)/2;hgt(mz(z)-m,z)<y?a=m:c=m;}ROAD.push([mz(z)-a+1.2,y,z]);}}}
 const roadM=LM(0xc8aa84,{map:TX.ballast});ROAD.forEach((q,i)=>{if(i===ROAD.length-1)return;const n=ROAD[i+1],L=Math.hypot(n[0]-q[0],n[1]-q[1],n[2]-q[2]);b.a(new THREE.BoxGeometry(6.5,2.2,L+.4).rotateX(-Math.atan2(n[1]-q[1],Math.hypot(n[0]-q[0],n[2]-q[2]))).rotateY(Math.atan2(n[0]-q[0],n[2]-q[2])),roadM,[(q[0]+n[0])/2-1.5,(q[1]+n[1])/2-1.1,(q[2]+n[2])/2]);});
 const trucks=[];for(let i=0;i<4;i++){const g=truckProto.clone();P.add(g);trucks.push([g,i*.27]);}
 b.done(P,INK1,[WIN.day]);bs.done(P,null);
 // ---------- dirt haul track with tyre ruts along the left bank ----------
 {const tx=z=>mz(z)-15+(z<100?2*Math.sin(z*.05):0),pts=[];for(let z=176;z>=4;z-=1.5)pts.push([tx(z),z]);
  const rib=(w,off,mat,yo)=>{const pos=[],idx=[],uv=[];pts.forEach((q,i)=>{const nx=pts[Math.min(i+1,pts.length-1)],pv=pts[Math.max(i-1,0)];let dx=nx[0]-pv[0],dz=nx[1]-pv[1];const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;
    for(const sd of[-1,1]){const o=off+sd*w/2,x=q[0]-dz*o,z=q[1]+dx*o;pos.push(x,hgt(x,z)+yo,z);uv.push(sd<0?0:1,i*.35);}if(i<pts.length-1){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=add(P,g,mat);m.castShadow=false;};
  rib(5,0,LM(0xc0aa88,{map:rep(floorTx,1,1),side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}),.12);for(const o of[-1.1,1.1])rib(.45,o,LM(0x8a7660,{side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}),.15);}
 // ---------- ground dressing: boulders, ledge rocks, scrub, dry grass, rubble ----------
 const rk=LM(0xffffff,{map:TX.stone,flatShading:true}),RC=[0xd8a478,0xc8885a,0xe6c49a,0xb87050,0xcc9a70];
 scatInk(P,rockG[0],rk,900,()=>{const z=R(-200,300),x=mz(z)+R(-34,34),y=hgt(x,z);if(y>18||!free(x,z,1.5)||Math.abs(x-mz(z)+15)<3.2&&z<178)return null;return[x,y-.2,z,R(.3,1.8)*(y>4?2:1),R(0,6),RC[Math.floor(R(0,5))],R(.6,1)];});
 scatInk(P,rockG[1],rk,160,()=>{const z=R(-40,260),x=mz(z)+(rnd()<.5?-1:1)*R(2.5,6);if(!free(x,z,1))return null;return[x,-.6,z,R(.3,.8),R(0,6),RC[Math.floor(R(0,5))],R(.7,1.1)];});
 const scrubG=mergeGeometries([0,1,2,3].map(k=>new THREE.IcosahedronGeometry(.5-k*.06,1).scale(1,.62,1).translate(k?Math.cos(k*1.9)*.35:0,.05*k,k?Math.sin(k*1.9)*.35:0))),scrubM=LM(0xffffff,{map:TX.leaf}),SC=[0x9aa070,0x8a9a68,0xb0a878,0xa89a60];
 const LR=[],LS=[];for(let i=0;i<5200;i++){const z=R(-260,330),w=R(17,130),x=mz(z)+(rnd()<.5?-w:w),y=hgt(x,z);if(y<4)continue;const sl=Math.abs(hgt(x+1.2,z)-hgt(x-1.2,z))+Math.abs(hgt(x,z+1.2)-hgt(x,z-1.2));if(sl>.9)continue;
  if(rnd()<.45)LR.push([x,y-.25,z,R(.5,2.6),R(0,6),RC[Math.floor(R(0,5))],R(.5,.9)]);else LS.push([x,y-.05,z,R(.8,2),R(0,6),SC[Math.floor(R(0,4))],R(.7,1.1)]);}
 scatInk(P,rockG[2],rk,LR.length,i=>LR[i]);scatInk(P,scrubG,scrubM,LS.length,i=>LS[i]);
 scatInk(P,scrubG,scrubM,3200,()=>{const z=R(-180,300),x=mz(z)+R(-26,26),y=hgt(x,z);if(y>6||y<0||wd(x,z)<8.5||!free(x,z,1))return null;return[x,y-.05,z,R(.6,1.6),R(0,6),SC[Math.floor(R(0,4))],R(.7,1.1)];});
 grass(P,6000,[-36,36,-200,300],(x,z)=>hgt(x,z)-.03,()=>[0xe0c890,0xc8b070,0xb8b070,0xd4b080][Math.floor(R(0,4))],{skip:(x,z)=>wd(x,z)<8||hgt(x,z)>6||!free(x,z,.4),s:1.3});
 scatInk(P,new THREE.BoxGeometry(1,.6,.8),LM(0xd0d2d2,{map:concTx}),260,()=>{const z=R(-4,60),x=mz(z)+R(-22,22),y=hgt(x,z);if(y>4||wd(x,z)<7||!free(x,z,.8))return null;return[x,y+.1,z,R(.3,.9),R(0,6),0xffffff,R(.6,1.2),R(-.3,.3),R(-.3,.3)];});
 {const A=[],B=[],D=[];for(const c of Object.values(cams)){for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=p[1]-hgt(p[0],p[2]);if(h>6)continue;
  for(const m of[1.2,1.7,2.4,3.4])for(const sd of[-1,1]){const d=h/.42*m,lat=sd*d*R(.15,.32),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat,y=hgt(x,z),sc=Math.max(.1,d*.05);if(y<.3||!free(x,z,.3))continue;
   for(let q=0;q<4;q++)A.push([x+R(-1,1)*sc*6,y-.03,z+R(-1,1)*sc*6,R(.05,.22),R(0,6),RC[q%5],R(.6,.9)]);
   if(m>3&&rnd()<.6)B.push([x,y+.06,z,.6,R(0,6),[0xc8a070,0xa87848][Math.floor(R(0,2))]]);if(rnd()<.5)D.push([x+R(-1,1),y,z+R(-1,1),R(.6,1),R(0,6),SC[Math.floor(R(0,4))]]);}}}
  scatInk(P,rockG[2],rk,A.length,i=>A[i]);scatInk(P,new THREE.BoxGeometry(2.4,.14,.24),LM(0xffffff,{map:TX.wood}),B.length,i=>B[i]);scat(P,scrubG,scrubM,D.length,i=>D[i]);}
 // ---------- mist band in the canyon bottom (lit by low sun) + birds ----------
 const MIST=[];for(let i=0;i<30;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTx,color:i%3?0xfff2e4:0xffe0c0,transparent:true,depthWrite:false,opacity:.3,fog:true}));const z=R(-80,320);s.u=[z,R(-14,14),R(3,14),R(22,48),R(0,6),R(.04,.08)];P.add(s);MIST.push(s);}
 const swifts=birds(P,10,[0,0,30],60,70,0x2a2622,1.4),ravens=birds(P,4,[-40,0,90],45,95,0x1a1818,1.8);
 const cpos=new THREE.Vector3();
 S.tick=t=>{swifts(t);ravens(t);TK.forEach(f=>f(t));S._wt.offset.y=-t*1.6;fA.offset.y=-t*.35;plunge.rotation.y=t*.1;
  const x=34*Math.sin(t*.12),xp=34*Math.sin((t-.6)*.12);car.position.set(x,cabY(x)-.6,lerp(0,4,(x+100)/200));const Lh=26+38*Math.pow(cl(1-Math.abs(x)/55),2);hoist.scale.y=Lh;bodyB.position.y=-Lh;bucket.rotation.z=(x-xp)*.4+Math.sin(t*1.3)*.03;bucket.rotation.x=Math.sin(t*.9)*.02;
  crTop.rotation.y=-.3+.25*Math.sin(t*.05);troll.position.z=-15-7*Math.sin(t*.07);const Lc=16+4*Math.sin(t*.09);hcab.scale.y=Lc;hload.position.y=-Lc;hload.rotation.y=t*.05;hload.rotation.x=Math.sin(t*.8)*.03;
  for(const[g,ph]of trucks){const u=fr(t*.012+ph),i=Math.min(ROAD.length-2,Math.floor(u*(ROAD.length-1))),f=u*(ROAD.length-1)-i,a=ROAD[i],n=ROAD[i+1];g.position.set(lerp(a[0],n[0],f)-1.5,lerp(a[1],n[1],f),lerp(a[2],n[2],f));g.rotation.y=Math.atan2(-(n[2]-a[2]),n[0]-a[0]);}
  cpos.copy(camera.position).sub(S.g.position);
  for(const s of MIST){const u=s.u,z=u[0]+Math.sin(t*.05+u[4])*6,mx=mz(z)+u[1]+Math.sin(t*.03+u[4])*4;s.position.set(mx,u[2]+Math.sin(t*.2+u[4]),z);s.scale.set(u[3]*1.8,u[3]*.42,1);const d=s.position.distanceTo(cpos);s.material.opacity=u[5]*ss(110,220,d);}};
 S.spots={damToe:[-9,hgt(-9,26),26],crest:(()=>{const th=-TH+9.5*2*TH/NC,r=RA-tAt(TOPS[9])/2;return[r*Math.sin(th),TOPS[9]+.1,CZ-r*Math.cos(th)];})(),camp:[mz(132)-15,hgt(mz(132)-15,132),132],tents:[mz(121)-13,hgt(mz(121)-13,121),121],plunge:[-5,hgt(-5,70),70],
  craneBase:[17,hgt(17,46),46],intake:[-15,hgt(-15,-26),-26],rim:[-108,hgt(-108,6),6],riverBank:[mz(190)+9,hgt(mz(190)+9,190),190]};
 S.cams=cams;
 S.orbit={c:[0,40,0],r:50,h:64};
});
