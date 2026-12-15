// ===== FARM: bright spring morning. Red barn with white trim, silo, farmhouse with porch, windmill, tractor, duck pond, vegetable patch, wheat and sunflower fields, blossom orchard, patchwork hills to the horizon, petals in the air.
defSet('farm',{title:'Farm',desc:'Bright spring morning on a family farm: big red barn with white trim and hay loft, silo, white farmhouse with porch and picket fence, Dutch windmill on a knoll, green tractor, duck pond, vegetable patch with scarecrow, golden wheat and a sunflower field, blossom orchard, cows, rolling patchwork hills to the horizon.',
 pal:['#c0392b barn red','#f5c518 sunflower yellow','#8cc85a spring green','#8ec5f0 sky blue','#fbf8f0 white trim'],
 mood:{sun:0xfff0d8,si:2.75,sd:[.55,.42,.7],h:1.6,hc:0xd6ecff,hg:0x9ab070,fog:0xc4dcee,fn:110,ff:640,tint:[1.01,1,.99],css:'saturate(1.16) contrast(1.05) brightness(1.05)',warm:'rgba(255,190,170,.08)',leak:.5,rays:.3},
 sky:{top:0x3f86dc,mid:0x8cc2ee,hor:0xc6e0f2,sun:[.55,.42,.7],sunC:0xfff4dc,sunSize:1.2,glow:.8,cl:{cover:.42,cover2:.24,speed:1,scale:1.25,c:0xffffff,shade:0xc4cce2,soft:.16},
  ranges:[{c:0x9ab6d0,h:40,r:650,rough:.5},{c:0x90b8a4,h:26,r:590,rough:.7}]},
 weather:'petals',wx:{n:520,s:.1}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const POND=[24,16],WMP=[52,-40],BX=-14,BZ=-15,HX=17,HZ=-15,TR=[2,4];
 const lx=z=>3+6*Math.sin(Math.max(0,z-6)*.022)+Math.max(0,z-90)*.08;
 const laneD=(x,z)=>z<1?99:Math.abs(x-lx(z));
 const pondD=(x,z)=>Math.hypot(x-POND[0],(z-POND[1])*1.15)*(1+.06*Math.sin(Math.atan2(z-POND[1],x-POND[0])*3));
 const base=(x,z)=>{const r=Math.hypot(x,z-5),f=ss(50,130,r);let y=.18+.14*nz(x*2,z*2,2)+f*(5*nz(x*.7,z*.7,1.1)+3.5*Math.sin(x*.021+1)*Math.sin(z*.018+.4)+2.5)+ss(200,480,r)*(24+14*nz(x*.25,z*.25,.7));
  y+=3.4*Math.exp(-((x-WMP[0])**2+(z-WMP[1])**2)/300);return y;};
 const hgt=(x,z)=>{let y=base(x,z);y=lerp(y,-1.3,ss(8.2,5.8,pondD(x,z)));if(laneD(x,z)<2.2)y-=.05;return y;};
 const inWheat=(x,z)=>x>-78&&x<-26&&z>8&&z<62,inSun=(x,z)=>x>36&&x<82&&z>24&&z<66,inVeg=(x,z)=>x>-18.6&&x<-4.4&&z>11.5&&z<26.5;
 const inYard=(x,z)=>x>-26&&x<26&&z>-9&&z<5;
 // ---------- textures ----------
 const boardTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#b8352b';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){const v=R(.9,1.08);x.fillStyle=`rgb(${184*v|0},${52*v|0},${42*v|0})`;x.fillRect(i*32+1,0,30,h);x.fillStyle='rgba(60,10,8,.45)';x.fillRect(i*32,0,2,h);x.fillStyle='rgba(255,220,200,.08)';x.fillRect(i*32+3,0,3,h);}
  for(let i=0;i<220;i++){x.fillStyle=`rgba(${rnd()<.5?'90,20,15':'230,150,130'},${R(.05,.15)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(10,40));}},[1,1]);
 const sidingTx=ctex(128,128,(x,w,h)=>{x.fillStyle='#fbf8f0';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle='rgba(120,110,100,.22)';x.fillRect(0,i*16+14,w,2);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(0,i*16,w,2);}},[1,1]);
 const hayTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#e0bc62';x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){x.strokeStyle=['rgba(180,130,40,.45)','rgba(255,236,160,.55)','rgba(150,110,40,.35)'][i%3];x.lineWidth=1.3;const a=rnd()*w,b=rnd()*h,an=R(-.5,.5);x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(an)*R(8,20),b+Math.sin(an)*R(8,20));x.stroke();}},[1,1]);
 const blossomTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=['#ffe4ee','#ffffff','#f8c8da','#fff6f8','#e8a8c0'][i%5];x.globalAlpha=R(.4,.9);x.beginPath();x.arc(rnd()*w,rnd()*h,R(2,6),0,7);x.fill();}x.globalAlpha=1;},[3,3]);
 const soilTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#8a6444';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=['rgba(60,40,24,.5)','rgba(170,130,90,.45)','rgba(110,80,50,.5)'][i%3];x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(1,5),R(1,3),R(0,3),0,7);x.fill();}},[1,1]);
 const cowTx=ctex(256,128,(x,w,h)=>{x.fillStyle='#f6f2ea';x.fillRect(0,0,w,h);x.fillStyle='#24201e';for(let i=0;i<7;i++){x.beginPath();x.ellipse(R(0,w),R(0,h),R(14,34),R(10,24),R(0,3),0,7);x.fill();}},[1,1]);
 const wb=(w,h,d,s=2)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*D[f][0]/s,uv.getY(i)*D[f][1]/s);}return g;};
 const wc=(rt,rb,h,seg=24,s=2,open=false,ts=0,tl=2*PI)=>{const g=new THREE.CylinderGeometry(rt,rb,h,seg,1,open,ts,tl),uv=g.attributes.uv,C=tl*Math.max(rt,rb);for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*C/s,uv.getY(i)*h/s);return g;};
 const paint=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
 // wind sway for crops (instanced)
 const swayU={value:0};const swayM=o=>{const m=LM(0xffffff,o);m.onBeforeCompile=sh=>{sh.uniforms.ft=swayU;sh.vertexShader='uniform float ft;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;\n#else\nvec3 ip=vec3(0.);\n#endif\nfloat sw=max(position.y,0.)*(sin(ft*1.6+ip.x*.3+ip.z*.17)*.07+sin(ft*3.3+ip.x*.9+ip.z*.4)*.02);transformed.x+=sw;transformed.z+=sw*.6;');};return m;};
 // ---------- cameras first (props keep clear of their sight lines) ----------
 const yW=hgt(WMP[0],WMP[1]);
 const cams={
  laneArrive:[[lx(60)+.2,hgt(lx(60),60)+1.7,60],[lx(36)+.2,hgt(lx(36),36)+1.7,36],[-10,4,-10],[-12,4.5,-12],44,12],
  tractorLow:[[4.6,hgt(4.6,14)+.9,14],[3.2,hgt(3.2,12)+1,12],[TR[0],1.2,TR[1]],[-8,3.5,-8],40,16],
  barnPush:[[-14,2,17],[-14,2.3,10],[BX,4.2,BZ+9],[BX,4.8,BZ+9],44,14],
  pondGlide:[[13,hgt(13,27)+2.4,27],[17,hgt(17,28.5)+2.1,28.5],[POND[0],-.2,POND[1]],[POND[0]+3,.8,POND[1]-5],42,14],
  sunflowerRow:[[51,hgt(51,66)+1.75,66],[51,hgt(51,46)+1.85,46],[49,hgt(49,28)+1.9,28],[40,hgt(40,-6)+3,-6],44,14],
  windmillRise:[[40,hgt(40,-24)+1.4,-24],[41,hgt(40,-24)+6,-25],[WMP[0],yW+7,WMP[1]],[WMP[0],yW+15,WMP[1]],46,10],
  porchView:[[HX-.6,2.05,-7.0],[HX-.6,1.95,-5.8],[14,1.5,10],[9,1.7,6],42,16],
  skyWide:[[-62,36,74],[-44,42,64],[0,3,-8],[2,2,-12],46,8]};
 const KEEP=[];for(const c of Object.values(cams))if(c[0][1]<15)for(let u=0;u<=1.001;u+=.2){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,90);KEEP.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const clearC=(x,z,r=4)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 // ---------- ground: patchwork to the horizon ----------
 const PA=.35,PC_=Math.cos(PA),PS=Math.sin(PA);
 const cell=(x,z)=>{const u=x*PC_+z*PS,v=-x*PS+z*PC_,cu=Math.floor(u/46),cv=Math.floor(v/38);const e=Math.min(fr(u/46)*46,(1-fr(u/46))*46,fr(v/38)*38,(1-fr(v/38))*38);return[fr(Math.sin(cu*127.1+cv*311.7)*43758.5),e];};
 const nearF=(x,z)=>x>-84&&x<88&&z>-62&&z<72;
 const FCOL=[0x86c656,0xa8d468,0xeadc5a,0xb89468,0x6aaa48,0xd8cc78,0x94cc62,0xc4e08a];
 const gcol=(x,z,y,s)=>{const pd=pondD(x,z),ld=laneD(x,z);if(pd<6.6)return 0x4a5a3a;if(pd<7.3)return nz(x*9,z*9,3)>0?0x8a7454:0x7a6648;if(pd<8.1)return nz(x*7,z*7,3)>.2?0xb8a070:0x8ea85a;
  if(ld<.45&&z>2)return 0x8cc85a;if(ld<1.9&&z>1)return 0xcaa878;if(ld<2.5&&z>1)return 0xa8b870;
  if(inWheat(x,z))return 0xc8b060;if(inSun(x,z))return 0x6a9a40;if(inVeg(x,z))return 0xc8b070;
  if(inYard(x,z)){const m=nz(x*6,z*6,3);return m>.4?0x9cc060:m>-.3?0xccb48a:0xbaa07a;}
  if(!nearF(x,z)){const[h,e]=cell(x,z);if(e<1.8)return 0x5a8a3a;return FCOL[Math.floor(h*FCOL.length)];}
  const m=nz(x*1.6,z*1.6,2),m2=nz(x*5,z*5+30,3);return m>.5?(m2>0?0x96d062:0x8ccc5a):m>-.4?(m2>.3?0x80c252:0x88c858):0x9ed468;};
 const fT=(o)=>{const n=o.n||380,A=o.A||560,k=o.k||7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+(o.cx||0),z=f(p.getZ(i))+(o.cz||0);p.setXYZ(i,x,o.h(x,z),z);uv.setXY(i,x/o.ts,z/o.ts);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.94+.12*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=o.tex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;return m;};
 fT({cz:5,h:hgt,ts:4,tex:TX.grass,col:gcol});
 water(P,22,20,[POND[0],-.35,POND[1]],{deep:0x1e5a5e,shal:0x3e8a7e,sky:0x9ccae6,rs:1.3,amp:1.1,glint:1.1});
 // ---------- barn ----------
 const b=new Bld(),barnM=LM(0xffffff,{map:boardTx}),barnX=LM(0xffffff,{map:rep(boardTx,1/3,1/3)}),trim=LM(0xfbf8f0),roofM=LM(0x6e7280,{map:rep(TXS.shingle,.45,.45)}),dark=LM(0x2a1c14);
 const BW=12,BD=18,BH=6,FZ=BZ+BD/2;
 b.a(wb(BW,BH+.6,BD,3),barnM,[BX,BH/2-.3,BZ]);
 const gp=[[-6,6],[6,6],[4.95,8.95],[0,10.95],[-4.95,8.95]];b.a(new THREE.ExtrudeGeometry(new THREE.Shape(gp.map(q=>new THREE.Vector2(...q))),{depth:BD,bevelEnabled:false}).translate(0,0,-BD/2),barnX,[BX,0,BZ]);
 const ro=[[-6.7,5.75],[-5.3,9.3],[0,11.4],[5.3,9.3],[6.7,5.75]],rs=new THREE.Shape();ro.forEach((q,i)=>i?rs.lineTo(...q):rs.moveTo(...q));for(let i=4;i>=0;i--)rs.lineTo(ro[i][0],ro[i][1]-.35);
 b.a(new THREE.ExtrudeGeometry(rs,{depth:BD+1.1,bevelEnabled:false}).translate(0,0,-(BD+1.1)/2),roofM,[BX,0,BZ]);
 for(const ez of[FZ+.04,BZ-BD/2-.04]){const sg=Math.sign(ez-BZ);for(const s of[-1,1])b.box(.32,BH,.1,trim,[BX+s*5.85,BH/2,ez]);b.box(BW,.3,.12,trim,[BX,BH,ez]);
  for(const[a,c]of[[gp[1],gp[2]],[gp[2],gp[3]],[gp[3],gp[4]],[gp[4],gp[0]]]){const L=Math.hypot(c[0]-a[0],c[1]-a[1]);b.box(L+.3,.3,.12,trim,[BX+(a[0]+c[0])/2,(a[1]+c[1])/2,ez+sg*.01],[0,0,Math.atan2(c[1]-a[1],c[0]-a[0])]);}}
 // big doors with X braces + loft door with hay + pulley beam
 for(const s of[-1,1]){const cx=BX+s*1.2;b.box(2.3,4.2,.12,barnM,[cx,2.1,FZ+.1]);for(const[w,h,x,y]of[[2.3,.22,0,4.1],[2.3,.22,0,.11],[.22,4.2,-1.04,2.1],[.22,4.2,1.04,2.1],[2.1,.18,0,2.1]])b.box(w,h,.08,trim,[cx+x,y,FZ+.18]);
  for(const k of[-1,1])for(const yy of[1.1,3.1])b.box(2.4,.16,.07,trim,[cx,yy,FZ+.2],[0,0,k*.74]);}
 b.box(6.2,.3,.25,trim,[BX,4.45,FZ+.15]);
 b.box(2.4,2.2,.1,dark,[BX,8,FZ+.05]);for(const[w,h,x,y]of[[2.8,.22,0,9.1],[2.8,.22,0,6.9],[.22,2.4,-1.3,8],[.22,2.4,1.3,8]])b.box(w,h,.08,trim,[BX+x,y,FZ+.12]);
 b.box(.3,.3,2.2,trim,[BX,10.5,FZ+.9]);b.cyl(.06,.06,.22,LM(0x5a5a60),[BX,10.25,FZ+1.9],[0,0,PI/2],10);b.cyl(.02,.02,1.3,LM(0x8a6a40),[BX,9.55,FZ+1.9]);b.tor(.09,.018,LM(0x4a4a50),[BX,8.88,FZ+1.9],[0,0,0]);
 for(const d of[-.2,.2])b.cyl(.012,.012,.95,LM(0x8a6a40),[BX,8.62,FZ+1.9+d],[d*1.8,0,0],4);b.box(1.1,.7,.6,LM(0xffffff,{map:hayTx}),[BX,8.15,FZ+1.9]);for(const x of[-.3,.3])b.box(.03,.72,.62,LM(0xb83a2a),[BX+x,8.15,FZ+1.9]);
 const ledW=LM(0x9a7050,{map:TX.wood});b.box(2.9,.14,.9,ledW,[BX,6.92,FZ+.45]);for(const s of[-1,1])b.box(.12,.5,.12,ledW,[BX+s*1.3,6.62,FZ+.82],[.7,0,0]);
 for(const s of[-1,1]){b.box(1.2,2.2,.08,barnM,[BX+s*1.44,8,FZ+.71],[0,s>0?-1.25:-(PI-1.25),0]);}
 const hayM=LM(0xffffff,{map:hayTx});for(let i=0;i<7;i++){const r=R(.32,.5);b.sph(r,hayM,[BX-.95+i*.32,6.99+r*.42,FZ+R(.2,.55)],[1.3,.55,.8]);}b.box(1,.5,.6,hayM,[BX+.55,7.24,FZ+.4],[0,.2,0]);
 for(const sx of[-1,1])for(let i=0;i<4;i++){const z=BZ-6+i*4;b.box(.1,1.2,1.2,WIN.day,[BX+sx*6.03,3,z]);for(const[h,d,y,zz]of[[.15,1.5,3.65,0],[.15,1.5,2.35,0],[1.45,.15,3,.65],[1.45,.15,3,-.65]])b.box(.1,h,d,trim,[BX+sx*6.08,y,z+zz]);}
 b.a(wb(1.8,1.5,1.8),trim,[BX,12,BZ]);for(let k=0;k<4;k++)b.box(1.5,.08,.05,LM(0x9a9a9a),[BX,11.65+k*.25,BZ+.92]);b.a(new THREE.ConeGeometry(1.6,1.2,4).rotateY(PI/4),roofM,[BX,13.35,BZ]);b.cyl(.03,.03,1.6,LM(0x333),[BX,14.5,BZ]);b.box(1,.06,.06,LM(0x333),[BX,14.9,BZ]);b.a(new THREE.ConeGeometry(.12,.3,4).rotateZ(-PI/2),LM(0x333),[BX+.55,14.9,BZ]);
 // silo
 const SX=BX-11.5,SZ=BZ-4,siloTx=ctex(128,128,(x,w,h)=>{x.fillStyle='#dcdcd6';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle='rgba(120,120,120,.25)';x.fillRect(0,i*16,w,2);}for(let i=0;i<60;i++){x.fillStyle=`rgba(140,130,110,${R(.05,.15)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(6,30));}},[1,1]);
 b.a(wc(3,3,15,32,2),LM(0xffffff,{map:siloTx}),[SX,7.3,SZ]);b.a(new THREE.SphereGeometry(3.08,32,12,0,2*PI,0,PI/2),GL(0xd4dbe2,.25,.75),[SX,14.8,SZ]);b.a(wc(3.06,3.06,.5,32),GL(0xc0392b,.4),[SX,13.6,SZ]);b.a(wc(3.06,3.06,.35,32),GL(0xc0392b,.4),[SX,1.2,SZ]);
 for(const s of[-.3,.3])b.box(.06,14,.06,GL(0x555b62,.4,.7),[SX+2.2+s,7,SZ+2.1+s*.2]);for(let y=.6;y<14;y+=.45)b.box(.7,.04,.04,GL(0x555b62,.4,.7),[SX+2.2,y,SZ+2.1],[0,-PI/4,0]);
 // hay: conical stacks + round bales
 const stackG=new THREE.LatheGeometry([[0,0],[1.8,0],[1.95,.8],[1.7,1.8],[1.1,2.6],[.35,3.1],[0,3.25]].map(q=>new THREE.Vector2(...q)),18);
 for(const[x,z]of[[-4.5,-19],[-3.4,-23.5],[-6.2,-25]])b.a(stackG,hayM,[x,0,z],[0,R(0,6),0],[R(.9,1.1),R(.9,1.15),R(.9,1.1)]);
 // ---------- farmhouse ----------
 const sidM=LM(0xffffff,{map:sidingTx}),hroof=LM(0x7c8aa6,{map:rep(TXS.shingle,.5,.5)}),blue=LM(0x8ec5f0);
 gable(b,HX,0,HZ,10,8,6.2,sidM,hroof,0,{door:0,floors:2,chim:1,rh:3.4});
 for(const a of[-4,-2,2,4])for(const y of[1.7,4.8])for(const s of[-1,1])b.box(.42,1.05,.08,blue,[HX+a+s*.62,y,HZ+4.07]);for(const y of[4.8])for(const s of[-1,1])b.box(.42,1.05,.08,blue,[HX+s*.62,y,HZ+4.07]);
 for(const a of[-4,-2,2,4]){b.box(.95,.25,.3,LM(0x8a5a3a),[HX+a,1.05,HZ+4.2]);for(let k=0;k<4;k++)b.sph(.12,LM([0xff7aa0,0xffd24a,0xffffff,0xc890ff][k]),[HX+a-.33+k*.22,1.25,HZ+4.25]);}
 const PZ=HZ+4+1.4;b.box(11,.3,2.8,LM(0xe8d8c0,{map:rep(TXS.plank,.5,.5)}),[HX,.15,PZ]);for(let i=0;i<6;i++){const x=HX-5.3+i*2.12;b.cyl(.1,.1,2.9,trim,[x,1.75,PZ+1.25],null,10);}
 b.box(11.6,.16,3.3,hroof,[HX,3.35,PZ+.15],[.22,0,0]);for(const s of[-1,1])b.box(4.2,.08,.08,trim,[HX+s*3.2,1.1,PZ+1.25]);for(let i=0;i<26;i++){const x=HX-5.2+i*.42;if(Math.abs(x-HX)<1.1)continue;b.box(.05,.75,.05,trim,[x,.7,PZ+1.25]);}
 for(let i=0;i<3;i++)b.box(2,.2,.5,LM(0xe8d8c0),[HX,.1+i*.0,PZ+1.6+i*.45]);
 // picket fence + garden path
 const pick=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/.3),ry=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<=n;i++){const u=i/n,x=lerp(x0,x1,u),z=lerp(z0,z1,u);b.box(.09,.85,.04,trim,[x,.43,z],[0,ry,0]);b.a(new THREE.ConeGeometry(.065,.14,4),trim,[x,.92,z],[0,ry+PI/4,0]);}
  for(const y of[.3,.65])b.box(L,.07,.05,trim,[(x0+x1)/2,y,(z0+z1)/2-.04*Math.cos(ry)],[0,ry,0]);};
 const GZ=HZ+8.6;pick(HX-6,GZ,HX-1.1,GZ);pick(HX+1.1,GZ,HX+6,GZ);pick(HX-6,HZ+5,HX-6,GZ);pick(HX+6,HZ+5,HX+6,GZ);
 for(let i=0;i<7;i++)b.a(new THREE.CylinderGeometry(.42,.45,.06,9),LM(0xc8c0b0),[HX+R(-.15,.15),.05,PZ+2.1+i*.5]);
 {const FB=[],FL=[];const bed=(x0,x1,z0,z1)=>{for(let x=x0;x<=x1;x+=.42)for(let z=z0;z<=z1;z+=.42){const xx=x+R(-.12,.12),zz=z+R(-.12,.12);FB.push([xx,0,zz,R(.8,1.2),R(0,6),[0x5ea040,0x6ab048,0x4e9438][(FB.length)%3]]);const fc=[0xf05a8a,0xffd23a,0xffffff,0xb070e0,0xff7a3a,0xe83a4a][(FB.length*7)%6];for(let k=0;k<3;k++)FL.push([xx+R(-.2,.2),R(.38,.55),zz+R(-.2,.2),R(.8,1.3),0,fc]);}};
  bed(HX-5.6,HX-1.6,GZ-.85,GZ-.3);bed(HX+1.6,HX+5.6,GZ-.85,GZ-.3);bed(HX-5.6,HX-5.1,HZ+5.6,GZ-1.3);bed(HX+5.1,HX+5.6,HZ+5.6,GZ-1.3);
  scatInk(P,new THREE.IcosahedronGeometry(.3,1).scale(1,.8,1).translate(0,.2,0),LM(0xffffff,{map:TX.leaf}),FB.length,i=>FB[i]);
  scat(P,new THREE.IcosahedronGeometry(.085,0),LM(0xffffff),FL.length,i=>FL[i]);}
 // mailbox at the lane entrance
 const MBX=lx(8)+2.4;b.box(.1,1.1,.1,LM(0x8a6a40),[MBX,.55,8]);b.a(wc(.18,.18,.6,12).rotateX(PI/2),GL(0xc0392b,.35),[MBX,1.2,8]);b.box(.3,.26,.6,GL(0xc0392b,.35),[MBX,1.1,8]);b.box(.03,.25,.05,GL(0xf5c518,.3),[MBX+.17,1.35,7.85]);
 b.done(P,INK1,[WIN.day]);
 // ---------- windmill on the knoll ----------
 const wm=new Bld(),wy=yW-.3,cream=LM(0xfffaf0,{map:rep(sidingTx,.5,.5)}),capM=LM(0xb04a3a,{map:rep(TXS.shingle,.5,.5)});
 wm.a(wc(3.9,4.2,1.8,16),LM(0xffffff,{map:TX.stone}),[WMP[0],wy+.6,WMP[1]]);wm.a(new THREE.CylinderGeometry(2.3,3.6,11,8),cream,[WMP[0],wy+6.9,WMP[1]]);
 wm.a(new THREE.CylinderGeometry(4.2,4.2,.2,16),LM(0xb08a60,{map:TX.wood}),[WMP[0],wy+5,WMP[1]]);for(let i=0;i<20;i++){const a=i/20*2*PI;wm.box(.07,.8,.07,LM(0x8a6a40),[WMP[0]+Math.sin(a)*4.05,wy+5.45,WMP[1]+Math.cos(a)*4.05]);}wm.tor(4.05,.05,LM(0x8a6a40),[WMP[0],wy+5.85,WMP[1]],[PI/2,0,0]);
 wm.a(new THREE.SphereGeometry(2.6,16,10,0,2*PI,0,PI/2),capM,[WMP[0],wy+12.3,WMP[1]],null,[1.1,1.05,1.1]);
 const wry=Math.atan2(-WMP[0]+8,-WMP[1]+20);const wc_=Math.cos(wry),ws_=Math.sin(wry);
 for(const[y,a]of[[2.4,0],[6.8,.5],[8.8,0],[10.6,-.6]]){const r=3.6-(y-1.4)*.118+.04;wm.box(y<3?1.1:.8,y<3?1.5:1,.12,y<3?LM(0x2f7a5a):WIN.day,[WMP[0]+Math.sin(wry+a)*r,wy+y,WMP[1]+Math.cos(wry+a)*r],[0,wry+a,0]);}
 wm.done(P,INK1,[WIN.day]);
 const hub=G(P,[WMP[0]+Math.sin(wry)*3,wy+12.6,WMP[1]+Math.cos(wry)*3]);hub.rotation.y=wry;const rot=G(hub);
 const sb=new Bld(),sw=LM(0x7a5638,{map:TX.wood}),canvas=LM(0xfff6e6,{side:THREE.DoubleSide});sb.cyl(.35,.35,1.6,LM(0x5a4030),[0,0,-.4],[PI/2,0,0]);
 for(let k=0;k<4;k++){const a=k*PI/2,c=Math.cos(a),s=Math.sin(a),Q=(x,y)=>[x*c-y*s,x*s+y*c,.3];sb.box(.26,9.6,.2,sw,[...Q(0,4.6)].map((v,i)=>i===2?.3:v),[0,0,a]);
  for(const xx of[.35,1.75])sb.box(.08,7.2,.08,sw,Q(xx,5.4),[0,0,a]);for(let j=0;j<12;j++)sb.box(1.5,.06,.06,sw,Q(1.05,2+j*.6),[0,0,a]);sb.a(new THREE.PlaneGeometry(1.3,6.6),canvas,Q(1.05,5.4).map((v,i)=>i===2?.22:v),[0,0,a]);}
 sb.done(rot,INK1,[canvas]);
 // ---------- tractor ----------
 const tr=new Bld(),grn=GL(0x2f9a3e,.3,.15),yel=GL(0xf5c518,.32,.1),tyre=LM(0x26262a),blk=GL(0x2a2c30,.4,.5);
 tr.box(2.3,.85,1,grn,[.95,1.25,0]);tr.box(.1,.75,.9,blk,[2.12,1.22,0]);for(let i=0;i<5;i++)tr.box(.12,.05,.92,LM(0x888),[2.15,.95+i*.13,0]);tr.box(2.6,.35,.8,blk,[.6,.7,0]);
 tr.box(1.3,1,1.2,grn,[-.6,1.2,0]);tr.box(.6,.12,.6,LM(0x222),[-.7,1.78,0]);tr.box(.12,.7,.6,LM(0x222),[-1.05,2.1,0]);tr.cyl(.03,.03,.7,blk,[-.15,1.95,0],[0,0,.6]);tr.tor(.22,.035,blk,[.03,2.2,0],[0,PI/2,.6]);
 for(const[x,z]of[[-1.1,.62],[-1.1,-.62],[.25,.62],[.25,-.62]])tr.box(.08,1.5,.08,blk,[x,2.45,z]);tr.box(1.6,.1,1.5,yel,[-.42,3.22,0]);
 for(const s of[-1,1]){tr.cyl(.88,.88,.52,tyre,[-.8,.88,s*.95],[PI/2,0,0],26);tr.cyl(.55,.55,.54,yel,[-.8,.88,s*.95],[PI/2,0,0],20);tr.cyl(.16,.16,.6,blk,[-.8,.88,s*.95],[PI/2,0,0],10);
  for(let k=0;k<13;k++){const a=k/13*2*PI;tr.box(.16,.1,.54,tyre,[-.8+Math.cos(a)*.9,.88+Math.sin(a)*.9,s*.95],[0,0,a]);}
  tr.a(new THREE.CylinderGeometry(1.02,1.02,.6,18,1,true,PI/2,PI),grn,[-.8,.9,s*.95],[PI/2,0,0]);
  tr.cyl(.46,.46,.3,tyre,[1.75,.46,s*.68],[PI/2,0,0],20);tr.cyl(.28,.28,.32,yel,[1.75,.46,s*.68],[PI/2,0,0],14);tr.sph(.12,GL(0xfff8d8,.1,.2,{emissive:0xfff0b0,emissiveIntensity:.3}),[2.1,1.5,s*.34]);}
 tr.cyl(.07,.07,1.2,blk,[1.5,2.2,.3]);tr.cyl(.1,.07,.12,blk,[1.5,2.85,.3]);
 const trg=tr.done(P,INK1);trg.position.set(TR[0],hgt(TR[0],TR[1]),TR[1]);trg.rotation.y=.35;
 const exh=smoke(P,[TR[0]+1.5*Math.cos(.35)+.3*Math.sin(.35),3.1,TR[1]-1.5*Math.sin(.35)+.3*Math.cos(.35)],{c:0xd8dce4,op:.35,size:.35,rise:.6,spread:.2,drift:[.2,.1],n:8});
 // ---------- vegetable patch + scarecrow ----------
 const vg=new Bld(),soil=LM(0xffffff,{map:rep(soilTx,2,8)});const rowX=[-17.4,-15.2,-13,-10.4,-8.2,-6];rowX.forEach(x=>vg.box(1.15,.28,14,soil,[x,.1,19]));
 const cab=[],car=[],tom=[],pum=[];rowX.forEach((x,i)=>{for(let z=12.6;z<25.6;z+=i===3?.75:i%2?.42:.62){const L=i===3?tom:i===4?pum:i%2?car:cab;L.push([x+R(-.08,.08),.24,z+R(-.1,.1),R(.85,1.2),R(0,6),i===0?0x9ad06a:i===2?0xb06a9a:i===4?0x6aa848:0x88c060]);}});
 scatInk(P,new THREE.IcosahedronGeometry(.42,1).scale(1,.72,1),LM(0xffffff,{map:TX.leaf}),cab.length,i=>cab[i]);
 scatInk(P,new THREE.IcosahedronGeometry(.36,1).scale(1,1.5,1).translate(0,.4,0),LM(0xffffff,{map:TX.leaf}),tom.length,i=>[...tom[i].slice(0,5),0x5aa040]);
 scat(P,new THREE.CylinderGeometry(.02,.025,1.5,5).translate(0,.75,0),LM(0xb08a60),tom.length,i=>[tom[i][0]+.12,.24,tom[i][2],1,0,0xffffff]);
 scat(P,new THREE.SphereGeometry(.07,8,6),GL(0xe8402a,.3),tom.length*4,i=>{const q=tom[i>>2];return[q[0]+R(-.25,.25),.5+R(0,.6),q[2]+R(-.25,.25),R(.8,1.2),0,[0xe8402a,0xf0602a,0xd83020,0x8ac040][i%4]];},0);
 scatInk(P,new THREE.SphereGeometry(.34,14,8).scale(1,.72,1),GL(0xffffff,.45),pum.length,i=>i%2?[pum[i][0]+R(-.15,.15),.34,pum[i][2],R(.8,1.25),R(0,6),[0xf08a1a,0xe87a12,0xf4a030][i%3]]:[pum[i][0],.3,pum[i][2],1.1,R(0,6),0x4e9a3e]);

 const carG=mergeGeometries([0,1,2,3,4].map(k=>new THREE.ConeGeometry(.04,.45,4).translate(0,.22,0).rotateZ(R(-.4,.4)).rotateY(k*1.3)));scat(P,carG,swayM({color:0x5ab040}),car.length,i=>car[i]);
 const SC=[-11.7,27.2];vg.box(.12,2.4,.12,LM(0x8a6a40),[SC[0],1.2,SC[1]]);vg.box(1.8,.1,.1,LM(0x8a6a40),[SC[0],1.85,SC[1]]);vg.box(.7,.9,.35,LM(0x5a8ac8),[SC[0],1.7,SC[1]]);for(const s of[-1,1])vg.box(.5,.3,.3,LM(0x5a8ac8),[SC[0]+s*.55,1.85,SC[1]]);
 vg.sph(.25,LM(0xe8d0a0),[SC[0],2.45,SC[1]]);vg.a(new THREE.ConeGeometry(.55,.45,14),hayM,[SC[0],2.75,SC[1]]);vg.cyl(.55,.55,.04,hayM,[SC[0],2.58,SC[1]]);vg.box(.5,.25,.36,LM(0xc0392b),[SC[0],1.25,SC[1]]);for(let k=0;k<6;k++)vg.box(.05,.3,.05,hayM,[SC[0]+R(-.3,.3),1.05,SC[1]+R(-.1,.1)],[0,0,R(-.5,.5)]);
 // ---------- fences ----------
 const fw=LM(0xb08a60,{map:TX.wood});const rail=(x0,z0,x1,z1,h=1.1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/2.6)),ry=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n);vg.box(.14,h,.14,fw,[x,hgt(x,z)+h/2-.05,z]);}
  for(let i=0;i<n;i++){const xa=lerp(x0,x1,i/n),za=lerp(z0,z1,i/n),xb=lerp(x0,x1,(i+1)/n),zb=lerp(z0,z1,(i+1)/n),ya=hgt(xa,za),yb=hgt(xb,zb);for(const y of[h*.45,h*.85])vg.box(Math.hypot(xb-xa,zb-za)+.1,.09,.06,fw,[(xa+xb)/2,(ya+yb)/2+y,(za+zb)/2],[0,ry,Math.atan2(yb-ya,Math.hypot(xb-xa,zb-za))]);}};
 for(let z=10;z<150;z+=6)for(const s of[-1,1])rail(lx(z)+s*2.9,z,lx(z+6)+s*2.9,z+6);
 rail(-46,-30,-28,-30);rail(-21,-30,40,-30);rail(-19,10.8,-4.2,10.8,.8);rail(-19,10.8,-19,27,.8);rail(-4.2,10.8,-4.2,27,.8);rail(-19,27,-14,27,.8);rail(-9.5,27,-4.2,27,.8);
 rail(-80,6,-26,6);rail(-80,6,-80,64);rail(34,22,84,22);rail(84,22,84,68);
 vg.done(P,INK1);
 // ---------- crops: wheat + sunflowers (sway in the breeze) ----------
 const wheatG=mergeGeometries(Array.from({length:7},(_,k)=>{const a=k*.9+R(0,.4),r=R(.04,.2),x=Math.cos(a)*r,z=Math.sin(a)*r,h=R(.85,1.15),lean=R(-.12,.12);
  const st=paint(new THREE.CylinderGeometry(.008,.014,h,3).translate(0,h/2,0).rotateZ(lean).translate(x,0,z),[.78,.72,.36]);const hd=paint(new THREE.ConeGeometry(.032,.16,5).rotateX(PI).translate(0,.08,0).translate(-Math.sin(lean)*h+x,h+.02,z),[1.05,.86,.42]);return mergeGeometries([st,hd]);}));
 const WH=[];for(let x=-77.5;x<-26.5;x+=.52)for(let z=8.6;z<61.6;z+=.52){const xx=x+R(-.2,.2),zz=z+R(-.2,.2);if(!clearC(xx,zz,1.6))continue;WH.push([xx,hgt(xx,zz),zz,R(.85,1.15),R(0,6),[0xffe8a0,0xf8d890,0xfff0b8][Math.floor(R(0,3))]]);}
 scat(P,wheatG,swayM({vertexColors:true}),WH.length,i=>WH[i],0);
 const sunG=(()=>{const st=paint(new THREE.CylinderGeometry(.025,.04,1.9,6).translate(0,.95,0),[.26,.5,.16]);const lv=[.7,1.15].map((y,k)=>paint(new THREE.PlaneGeometry(.38,.2).translate(.2,0,0).rotateY(k*PI+.3).rotateZ(k?-.3:.3).translate(0,y,0),[.3,.58,.2]));
  const pt=new THREE.CircleGeometry(.36,28),pp=pt.attributes.position;for(let i=1;i<pp.count;i++){if(i%2===0){pp.setXY(i,pp.getX(i)*.55,pp.getY(i)*.55);}}const head=[paint(pt,[1.15,.86,.12]),paint(new THREE.CircleGeometry(.17,16).translate(0,0,.012),[.42,.24,.1]),paint(new THREE.CircleGeometry(.3,16).rotateY(PI).translate(0,0,-.01),[.36,.6,.22])].map(g=>g.rotateX(-.3).translate(0,1.95,.06));
  return mergeGeometries([st,...lv,...head]);})();
 const SF=[];for(let x=36.6;x<81.5;x+=1.25)for(let z=24.8;z<65.5;z+=1.05){const xx=x+R(-.18,.18),zz=z+R(-.15,.15);if(Math.abs(xx-51)<1.05||!clearC(xx,zz,1.2)&&Math.abs(xx-51)>4)continue;SF.push([xx,hgt(xx,zz),zz,R(.82,1.15),R(-.35,.6),0xffffff]);}
 scat(P,sunG,swayM({vertexColors:true,side:THREE.DoubleSide}),SF.length,i=>SF[i]);
 // ---------- pond: reeds, cattails, lily pads, rocks, ducks ----------
 const RD=[];for(let i=0;i<320;i++){const a=R(0,6.283),r=R(6,7.8),x=POND[0]+Math.cos(a)*r,z=POND[1]+Math.sin(a)*r/1.15;if(pondD(x,z)<5.9||!clearC(x,z,1.5))continue;RD.push([x,hgt(x,z),z,R(.6,1.3),R(0,6),[0x6aa040,0x88b050,0x5a9038][i%3],1,R(-.15,.15),R(-.15,.15)]);}
 scat(P,new THREE.CylinderGeometry(.012,.03,1.4,4).translate(0,.7,0),swayM({}),RD.length,i=>RD[i],0);scat(P,new THREE.CylinderGeometry(.05,.05,.22,6).translate(0,1.15,0),LM(0x6a4028),RD.length,i=>i%3?null:RD[i],0);
 const lp=new THREE.CircleGeometry(.45,14,.3,2*PI-.4).rotateX(-PI/2);scat(P,lp,LM(0x4f9a40),26,i=>{const a=R(0,6.283),r=R(1.5,5.2);return[POND[0]+Math.cos(a)*r,-.33,POND[1]+Math.sin(a)*r/1.15,R(.7,1.3),R(0,6),[0x5aa848,0x4a9a3c,0x6ab84e][i%3]];},0);
 scat(P,new THREE.IcosahedronGeometry(.1,0),LM(0xff9ac0),9,()=>{const a=R(0,6.283),r=R(1.5,5);return[POND[0]+Math.cos(a)*r,-.25,POND[1]+Math.sin(a)*r/1.15,1,0,[0xff9ac0,0xffffff][Math.floor(R(0,2))]];},0);
 scatInk(P,rockG[0],rockM,30,()=>{const a=R(0,6.283),r=R(6.4,8),x=POND[0]+Math.cos(a)*r,z=POND[1]+Math.sin(a)*r/1.15;if(!clearC(x,z,1.6))return null;return[x,hgt(x,z),z,R(.25,.55),R(0,6),0xd8d4c8];});
 const ducks=[];for(let i=0;i<9;i++){const d=new Bld(),young=i>5,k=young?3:i%3,body=[0x9a9488,0x9a7a52,0xfbfbf6,0xffd84a][k],head=[0x2a7a4a,0x8a6a44,0xfbfbf6,0xffd84a][k],wing=[0x6a5e52,0x6e5236,0xe8e6de,0xf0c83a][k],bill=k===0?0xe8c43a:0xff9a2a;
  d.sph(.26,LM(body),[0,.14,0],[1.35,.7,.88]);d.sph(.2,LM(k===0?0x7a4a34:body),[.2,.2,0],[1,.85,.85]);for(const s of[-1,1])d.sph(.2,LM(wing),[-.06,.22,s*.13],[1.25,.42,.45]);
  d.a(new THREE.ConeGeometry(.12,.3,6).rotateZ(PI/2+.6),LM(wing),[-.38,.28,0]);d.cyl(.07,.09,.22,LM(head),[.28,.36,0],[0,0,-.25],10);if(k===0)d.cyl(.075,.075,.03,LM(0xffffff),[.27,.3,0],[0,0,-.25],10);
  d.sph(.13,LM(head),[.33,.49,0],[1.1,1,.95]);d.a(new THREE.BoxGeometry(.18,.04,.11),LM(bill),[.5,.46,0],[0,0,-.12]);d.a(new THREE.SphereGeometry(.06,8,6).scale(1.6,.5,1),LM(bill),[.47,.47,0]);
  for(const s of[-1,1]){d.sph(.026,LM(0x111111),[.41,.53,s*.085]);d.sph(.009,LM(0xffffff),[.425,.54,s*.09]);}if(k===0)for(const s of[-1,1])d.box(.1,.03,.02,LM(0x3a5aa8),[-.05,.22,s*.215]);
  const g=d.done(P,INK1);g.scale.setScalar(young?.45:1);ducks.push([g,R(0,6),young?R(1.2,2):R(2,4.3),R(.6,1)*(i%2?1:-1)]);}
 // muddy bank: flat stones, pebbles, a little plank jetty
 scatInk(P,rockG[1],rockM,46,()=>{const a=R(0,6.283),r=R(6.6,7.6),x=POND[0]+Math.cos(a)*r,z=POND[1]+Math.sin(a)*r/1.15;if(!clearC(x,z,1.2))return null;return[x,hgt(x,z)-.05,z,R(.18,.42),R(0,6),[0xd8d4c8,0xbab4a6,0xa8a294][Math.floor(R(0,3))],R(.5,.8)];});
 {const jb=new Bld(),jw=LM(0xa88058,{map:TX.wood}),ja=Math.atan2(POND[1]-(POND[1]-7.4),0);const jx=POND[0]+2.2,jz=POND[1]-6.6;for(let i=0;i<7;i++)jb.box(1.5,.08,.32,jw,[jx,.02,jz+1.3-i*.36],[0,0,0]);for(const s of[-1,1])for(const dz of[1.1,-.9])jb.cyl(.07,.07,1.2,LM(0x6a4a30,{map:TX.wood}),[jx+s*.68,-.5,jz+dz]);jb.done(P,INK1);}
 // ---------- animals in the yard: chickens, cows ----------
 const CK=[];for(let i=0;i<24;i++){const x=i<14?R(-11,-2):R(9,16),z=i<14?R(-4.5,2.5):R(-3.5,4);CK.push([x,hgt(x,z),z,R(.8,1.1),R(0,6),i%4===0?0xc87a3a:0xfaf8f0]);}
 {const mg=a=>mergeGeometries(a.map(g=>{g=g.toNonIndexed();for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);return g;}));const body=mg([new THREE.SphereGeometry(.2,16,12).scale(1.25,1,.95).rotateZ(.12).translate(0,.3,0),new THREE.ConeGeometry(.13,.3,10).scale(1,1,.45).rotateZ(.75).translate(-.25,.46,0),new THREE.ConeGeometry(.09,.22,8).scale(1,1,.4).rotateZ(1.05).translate(-.24,.4,0),new THREE.SphereGeometry(.15,12,8).scale(1.25,.7,.32).rotateZ(-.15).translate(-.03,.32,.165),new THREE.SphereGeometry(.15,12,8).scale(1.25,.7,.32).rotateZ(-.15).translate(-.03,.32,-.165),new THREE.SphereGeometry(.12,12,8).translate(.15,.43,0),new THREE.SphereGeometry(.105,12,10).translate(.22,.53,0)]);const red=mg([new THREE.SphereGeometry(.035,8,6).translate(.18,.64,0),new THREE.SphereGeometry(.04,8,6).translate(.23,.65,0),new THREE.SphereGeometry(.032,8,6).translate(.28,.62,0),new THREE.SphereGeometry(.028,8,6).scale(.8,1.5,.8).translate(.3,.45,0)]);const org=mg([new THREE.ConeGeometry(.035,.09,6).rotateZ(-PI/2).translate(.35,.52,0),new THREE.CylinderGeometry(.013,.013,.2,5).translate(.02,.1,.06),new THREE.CylinderGeometry(.013,.013,.2,5).translate(.02,.1,-.06),new THREE.BoxGeometry(.1,.012,.07).translate(.05,.006,.06),new THREE.BoxGeometry(.1,.012,.07).translate(.05,.006,-.06)]);const eye=mg([new THREE.SphereGeometry(.019,6,5).translate(.27,.56,.07),new THREE.SphereGeometry(.019,6,5).translate(.27,.56,-.07)]);scatInk(P,body,LM(0xffffff),CK.length,i=>CK[i]);scat(P,red,LM(0xd8302a),CK.length,i=>[...CK[i].slice(0,5),0xffffff]);scat(P,org,LM(0xffa020),CK.length,i=>[...CK[i].slice(0,5),0xffffff]);scat(P,eye,LM(0x111111),CK.length,i=>[...CK[i].slice(0,5),0xffffff],0);}
 const cowM=LM(0xffffff,{map:cowTx});for(let i=0;i<7;i++){const c=new Bld(),x=R(-42,-6),z=R(-38,-62);c.a(wb(2,1,.95,2),cowM,[0,1.15,0]);c.a(wb(.6,.55,.5,1),cowM,[1.2,1.45,0]);c.box(.35,.28,.42,LM(0xf0b8b0),[1.48,1.3,0]);for(const s of[-1,1]){c.box(.08,.18,.08,LM(0xe8e0c8),[1.1,1.8,s*.2]);c.box(.3,.12,.06,LM(0x2a201e),[1.05,1.6,s*.3]);}
  for(const[a,s]of[[.7,1],[.7,-1],[-.75,1],[-.75,-1]])c.box(.2,.7,.2,LM(0xf2eee4),[a,.35,s*.3]);c.sph(.16,LM(0xf0b0b0),[-.4,.6,0]);c.cyl(.03,.03,.8,LM(0x2a201e),[-1.05,1.1,0],[0,0,.3]);const g=c.done(P,INK1);g.position.set(x,hgt(x,z),z);g.rotation.y=R(0,6);}
 // round bales in the pasture
 const BL_=[];for(let i=0;i<10;i++){const x=R(-44,-4),z=R(-36,-66);BL_.push([x,hgt(x,z)+.8,z,1,R(0,6),0xffffff]);}scatInk(P,wc(.8,.8,1.2,18,1.5).rotateZ(PI/2),hayM,BL_.length,i=>BL_[i]);
 // ---------- trees: blossom orchard, green trees, poplars along the lane, hedgerows to the horizon ----------
 const canopy=(n,det,spread)=>{const gs=[],c=new THREE.Color();for(let i=0;i<n;i++){const r=R(.85,1.3),g=new THREE.IcosahedronGeometry(r,det),p=g.attributes.position,q=[R(-spread,spread),R(2.4,3.8),R(-spread,spread)];
   for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=1+.13*Math.sin(x*9+i)*Math.sin(y*8)*Math.sin(z*9+2);p.setXYZ(j,x*f,y*f*.85,z*f);}g.computeVertexNormals();g.translate(...q);
   const col=[];for(let j=0;j<p.count;j++){const v=cl((p.getY(j)-1.6)/3.4),k2=.62+.48*v;col.push(k2,k2,k2);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g);}return mergeGeometries(gs);};
 const trunkGeo=new THREE.CylinderGeometry(.12,.24,3,8).translate(0,1.4,0),bark=LM(0x8a6448,{map:TX.wood});
 const blM=LM(0xffffff,{vertexColors:true,map:blossomTx}),gnM=LM(0xffffff,{vertexColors:true,map:TX.leaf}),CA=canopy(7,2,1.1),CB=canopy(6,2,.95),CF=canopy(4,1,1);
 const BLC=[0xffd2e2,0xffffff,0xffc0d8,0xfff0f6,0xf8b4cc];const GNC=[0x9ad468,0x86c458,0xa8dc70,0x78b850,0xb4e07a];
 const ok=(x,z,r=4)=>clearC(x,z,r)&&!inWheat(x,z)&&!inSun(x,z)&&!inVeg(x,z)&&!inYard(x,z)&&pondD(x,z)>9&&laneD(x,z)>3.2&&!(x>-30&&x<26&&z>-30&&z<-4);
 const BT=[],GT=[],PT=[];for(let x=8;x<=42;x+=6.5)for(let z=-36;z>=-58;z-=6.5){const xx=x+R(-.6,.6),zz=z+R(-.6,.6);if(Math.hypot(xx-WMP[0],zz-WMP[1])<9||!clearC(xx,zz,3.5))continue;BT.push([xx,hgt(xx,zz)-.1,zz,R(.8,1.05),R(0,6),BLC[Math.floor(R(0,5))]]);}
 for(const[x,z]of[[26,-21],[7.5,-22],[29,-8],[-30,-6],[-32,4]])if(clearC(x,z,3))BT.push([x,hgt(x,z)-.1,z,R(1,1.2),R(0,6),BLC[Math.floor(R(0,5))]]);
 for(let z=14;z<240;z+=R(9,15)){const s=rnd()<.5?1:-1,x=lx(z)+s*R(4.5,6);if(ok(x,z,3))(z%3<1.5?BT:PT).push([x,hgt(x,z)-.1,z,R(.9,1.2),R(0,6),rnd()<.5?BLC[Math.floor(R(0,5))]:GNC[Math.floor(R(0,5))],R(1.4,1.9)]);}
 for(let i=0;i<5000&&GT.length<420;i++){const x=R(-140,150),z=R(-140,160);if(!ok(x,z,5))continue;if(nearF(x,z)&&rnd()<.7)continue;GT.push([x,hgt(x,z)-.1,z,R(.9,1.4),R(0,6),GNC[Math.floor(R(0,5))]]);}
 const HG=[],HT=[];for(let i=0;i<60000&&HG.length<3200;i++){const a=R(0,6.283),r=R(70,470),x=Math.sin(a)*r,z=5+Math.cos(a)*r;if(nearF(x,z)||laneD(x,z)<4)continue;const[h,e]=cell(x,z);if(e>1.3)continue;if(!clearC(x,z,3))continue;(rnd()<.12?HT:HG).push([x,hgt(x,z)-.05,z,R(.5,.85)*(1+r/600),R(0,6),[0x6a9a48,0x5a8a3a,0x7aa850,0x88b45a][Math.floor(R(0,4))],R(.6,.9)]);}
 const sc3=(L,gs,m,sh=1)=>gs.forEach((g,q)=>{const S2=L.filter((_,i)=>i%gs.length===q);if(S2.length)scat(P,g,m,S2.length,i=>S2[i],sh);});
 sc3(BT,[CA,CB],blM);sc3(GT,[CA,CB],gnM);sc3(PT,[CA.clone().scale(.7,1,.7)],gnM);
 scatInk(P,trunkGeo,bark,BT.length+GT.length,i=>{const q=i<BT.length?BT[i]:GT[i-BT.length];return[...q.slice(0,5),0xffffff];});scat(P,trunkGeo,bark,PT.length,i=>[...PT[i].slice(0,5),0xffffff,PT[i][6]]);
 scat(P,CF.clone().translate(0,-2.2,0),gnM,HG.length,i=>HG[i],0);scat(P,CF,gnM,HT.length,i=>HT[i],0);
 // ground blossom petals under orchard trees + flowers + grass
 scat(P,new THREE.CircleGeometry(.05,5).rotateX(-PI/2),LM(0xffffff),3000,()=>{const q=BT[Math.floor(R(0,BT.length))];if(!q)return null;const a=R(0,6.283),r=Math.sqrt(rnd())*3.2,x=q[0]+Math.cos(a)*r,z=q[2]+Math.sin(a)*r;return[x,hgt(x,z)+.03,z,R(.8,1.4),0,[0xffd2e2,0xffffff,0xffb8d0][Math.floor(R(0,3))]];},0);
 scat(P,flowerG,flowerM,6500,()=>{const x=R(-95,100),z=R(-75,90);if(inWheat(x,z)||inSun(x,z)||inVeg(x,z)||inYard(x,z)||pondD(x,z)<7.2||laneD(x,z)<2.3||!clearC(x,z,.8))return null;return[x,hgt(x,z),z,R(.9,1.6),0,[0xff7aa0,0xffd24a,0xffffff,0xc890ff,0x8ec5f0,0xffffff][Math.floor(R(0,6))]];},0);
 grass(P,26000,[-100,100,-80,95],hgt,()=>[0x8ccc5a,0x9ed468,0x7ab850,0xa8dc70][Math.floor(R(0,4))],{skip:(x,z)=>inWheat(x,z)||inSun(x,z)||inVeg(x,z)||pondD(x,z)<6.6||laneD(x,z)<1.95&&laneD(x,z)>.5||(inYard(x,z)&&nz(x*6,z*6,3)<.4)||(x>BX-7&&x<BX+7&&z>BZ-10&&z<BZ+10)||(x>HX-6&&x<HX+6&&z>HZ-5&&z<HZ+5.5)});
 // ---------- life ----------
 const flock=birds(P,12,[0,0,-10],55,24,0x3a3a44,1.4),gulls2=birds(P,6,[30,0,30],40,16,0x4a4a54,1.2);
 S.tick=t=>{swayU.value=t;flock(t);gulls2(t);exh(t);rot.rotation.z=-t*.55;
  ducks.forEach(([g,ph,r,sp])=>{const a=ph+t*.12*sp;g.position.set(POND[0]+Math.cos(a)*r,-.36+Math.sin(t*2+ph)*.02,POND[1]+Math.sin(a)*r/1.15);g.rotation.y=-a-Math.sign(sp)*PI/2;g.rotation.z=Math.sin(t*1.7+ph)*.05;});};
 S.spots={yard:[0,hgt(0,0),0],barnDoor:[BX,hgt(BX,FZ+3),FZ+3],tractor:[TR[0]+2.5,hgt(TR[0]+2.5,TR[1]+3),TR[1]+3],pondBank:[16,hgt(16,22),22],porch:[HX,.3,PZ],vegPatch:[-11.7,hgt(-11.7,10),10],sunflowerRow:[51,hgt(51,50),50],windmill:[WMP[0]-4,hgt(WMP[0]-4,WMP[1]+6),WMP[1]+6],lane:[lx(40),hgt(lx(40),40),40],orchard:[24,hgt(24,-40),-40]};
 // ---------- foreground meadow near every ground cam: wildflowers, clover, tufts, pebbles, dandelion clocks ----------
 {const A=[],B=[],C=[],D=[];for(const[k,c]of Object.entries(cams)){if(k==='skyWide')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=Math.max(.8,p[1]-hgt(p[0],p[2]));if(h>6)continue;
  for(const m of[1.05,1.35,1.8,2.4])for(const sd of[-1,1]){const d=h/.42*m,lat=sd*d*R(.13,.27),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat;if(laneD(x,z)<2.4||pondD(x,z)<8.5)continue;const y=hgt(x,z),sc=d*.06;
   for(let q=0;q<10;q++)A.push([x+R(-1,1)*sc*7,y,z+R(-1,1)*sc*7,R(1.2,2),R(0,6.3),[0x7aa85a,0x8ab866,0x6a9a50,0x9ac070][q%4],R(1,1.5)]);
   for(let q=0;q<9;q++)B.push([x+R(-1,1)*sc*6,y-.1,z+R(-1,1)*sc*6,R(1,1.6),0,[0xffffff,0xffd24a,0xc890ff,0xff8ab0,0xffe8f0][q%5]]);
   if(rnd()<.5)C.push([x+R(-.5,.5),y-.04,z+R(-.5,.5),sc*R(1,1.8),R(0,6),0xb8b0a0,R(.5,.8)]);if(rnd()<.4)D.push([x+R(-1,1)*sc*4,y,z+R(-1,1)*sc*4,R(.9,1.3),0,0xffffff]);}}}
  scat(P,tuftG,tuftM,A.length,i=>A[i],0);scat(P,flowerG,flowerM,B.length,i=>B[i],0);if(C.length)scatInk(P,rockG[1],rockM,C.length,i=>C[i]);
  scat(P,new THREE.CylinderGeometry(.006,.008,.42,4).translate(0,.21,0),LM(0x6a8a4a),D.length,i=>D[i],0);scat(P,new THREE.IcosahedronGeometry(.07,1).translate(0,.45,0),LM(0xffffff,{transparent:true,opacity:.85}),D.length,i=>D[i],0);}
 S.cams=cams;
 S.orbit={c:[0,3,-2],r:50,h:27};

});
