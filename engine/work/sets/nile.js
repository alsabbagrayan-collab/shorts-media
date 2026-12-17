// ===== NILE: hazy pink-gold dawn on the Nile. A stepped pyramid under construction with white casing on its lower courses and a long mud-brick ramp,
// sledges hauling limestone blocks over wet sand, a pink granite obelisk, a columned temple, a mud-brick village, date palms, papyrus banks, feluccas and ibis.
defSet('nile',{title:'Nile',desc:'Hazy pink-gold dawn beside the Nile: a stepped pyramid under construction with white casing on its lower courses and a long mud-brick ramp, wooden sledges hauling limestone blocks over wet sand, a stone landing with a block barge, a pink granite obelisk with a gold tip, a columned temple with painted capitals, a mud-brick village, date palms, papyrus banks, feluccas drifting on the river, ibis wading, finished pyramids in the haze.',
 pal:['#efe2c4 limestone cream','#2f9a96 Nile teal','#6fae3e papyrus green','#c8693a terracotta','#e8b23a gold'],
 mood:{sun:0xffcf9c,si:2.7,sd:[.8,.27,.45],h:1.5,hc:0xf6d6cc,hg:0xc8a070,fog:0xf0ccb6,fn:95,ff:720,tint:[1.03,.99,.96],ink:.88,css:'saturate(1.2) contrast(1.06) brightness(1.04)',warm:'rgba(255,150,120,.11)',leak:.7,rays:.55},
 sky:{top:0x5f88cc,mid:0xe8b4bc,hor:0xffd8aa,sun:[.8,.27,.45],sunC:0x9a7252,sunSize:1.5,glow:1.15,cl:{cover:.34,cover2:.42,speed:.6,scale:1.5,c:0xffe8e2,shade:0xc498ac,soft:.2},
  ranges:[{c:0xdcae9e,h:48,r:640,rough:.35},{c:0xd2a48c,h:34,r:585,rough:.5}]},
 weather:'dust',wx:{n:700,c:0xffe2b0}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const wb=(w,h,d,s=2)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*D[f][0]/s,uv.getY(i)*D[f][1]/s);}return g;};
 const paint=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
 const flat=g=>{g=g.toNonIndexed();g.computeVertexNormals();return g;};
 const swayU={value:0};const swayM=o=>{const m=LM(0xffffff,o);m.onBeforeCompile=sh=>{sh.uniforms.ft=swayU;sh.vertexShader='uniform float ft;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;\n#else\nvec3 ip=vec3(0.);\n#endif\nfloat sw=max(position.y,0.)*(sin(ft*1.4+ip.x*.3+ip.z*.17)*.06+sin(ft*3.1+ip.x*.9+ip.z*.4)*.02);transformed.x+=sw;transformed.z+=sw*.6;');};return m;};
 const fT=(o)=>{const n=o.n||340,A=o.A||560,k=o.k||7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+(o.cx||0),z=f(p.getZ(i))+(o.cz||0);p.setXYZ(i,x,o.h(x,z),z);uv.setXY(i,x/o.ts,z/o.ts);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.94+.12*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=o.tex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;return m;};
 // ---------- layout ----------
 const PC=[0,0,80],ST=3.4,NS=8,RZ0=8,RZ1=58.8,RY1=13.6,WL=-.6,RA=Math.atan2(RY1,RZ1-RZ0),RL=Math.hypot(RY1,RZ1-RZ0);
 const rampY=z=>cl((z-RZ0)/(RZ1-RZ0))*RY1;
 const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],u=cl(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u);};
 const pathD=(x,z)=>Math.min(segD(x,z,[12,-18],[1,6]),segD(x,z,[1,6],[0,9]));
 const inVil=(x,z)=>x>-98&&x<-40&&z>-7&&z<37,inYard=(x,z)=>x>8&&x<28&&z>-4&&z<18,inTemple=(x,z)=>x>33&&x<66&&z>2&&z<26;
 const inPyr=(x,z,m=0)=>Math.max(Math.abs(x-PC[0]),Math.abs(z-PC[2]))<33+m,inRamp=(x,z)=>Math.abs(x)<6&&z>RZ0-1.5&&z<RZ1+1;
 const OB=[-26,18];
 const base=(x,z)=>{const dv=Math.abs(z+55);return .07*nz(x*3,z*3,2)+ss(170,430,dv)*(24+9*nz(x*.25,z*.25,.7))+ss(115,175,z)*1.4*(nz(x*.7,z*.7,1.3)+.7);};
 const hgt=(x,z)=>{let y=base(x,z);if(z<-17){const bed=-2.2+.25*nz(x*.5,z*.5);if(z>-55)y=lerp(y,bed,ss(-19,-27,z));else y=lerp(bed,y,ss(-84,-92,z));}return y;};
 // ---------- cameras first (props keep clear of their sight lines) ----------
 const cams={
  sledgeLow:[[-2.7,.78,-6.4],[-2.0,.9,-4.8],[2,1.3,-1.4],[1,9,46],38,16],
  rampGlide:[[-17,12,3],[-15,15,24],[0,5,24],[0,13,54],44,12],
  pyramidPush:[[17,1.7,-9],[10.5,2.1,11],[0,12,70],[0,15,72],42,12],
  obeliskCrane:[[-16.5,1.3,3.5],[-17,14,2],[-26,5,18],[-26,21,18],44,10],
  riverGlide:[[-32,1.7,-17.6],[-12,1.8,-18.2],[-24,-.2,-46],[-4,1,-48],42,14],
  templeWalk:[[56,1.8,12.2],[47,1.85,12.2],[36,3.4,13.6],[30,4,14.2],44,12],
  villageWalk:[[-41,1.7,14],[-58,1.75,14],[-76,2.6,14],[-88,3,13],46,12],
  ibisBank:[[-9.5,.9,-18.4],[-7.8,1,-18.9],[-5,.2,-22.2],[-2,1.6,-46],38,18],
  skyWide:[[-96,58,-72],[-76,64,-60],[0,8,40],[2,6,45],46,8]};
 const KEEP=[];for(const c of Object.values(cams))if(c[0][1]<15)for(let u=0;u<=1.001;u+=.2){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,70);KEEP.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const LOWC=[];for(const c of Object.values(cams))for(const j of[0,1])if(c[j][1]<3)LOWC.push(c[j]);const nearCam=(x,z)=>LOWC.some(p=>Math.hypot(x-p[0],z-p[2])<(p[1]<1.2?3:1.8));
 const clearC=(x,z,r=4)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 // ---------- textures ----------
 const sandTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#ddd4c4';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=R(150,255)|0;x.fillStyle=`rgba(${v},${v*.9|0},${v*.76|0},${R(.15,.45)})`;x.fillRect(rnd()*w,rnd()*h,R(1,2.5),R(1,2.5));}for(let i=0;i<26;i++){x.strokeStyle='rgba(120,90,60,.12)';x.lineWidth=2;const y0=rnd()*h;x.beginPath();x.moveTo(0,y0);x.bezierCurveTo(80,y0+R(-8,8),170,y0+R(-8,8),256,y0);x.stroke();}},[1,1]);
 const limeTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#8a7a60';x.fillRect(0,0,w,h);const bw=256/3;for(let j=0;j<2;j++)for(let i=-1;i<4;i++){const sx=i*bw+(j%2)*bw*.5+R(-5,5),sy=j*128;const v=R(.9,1.06);x.fillStyle=`rgb(${236*v|0},${220*v|0},${190*v|0})`;x.fillRect(sx+3,sy+3,bw-6,122);x.fillStyle='rgba(255,250,235,.35)';x.fillRect(sx+5,sy+5,bw-12,9);x.fillStyle='rgba(120,100,70,.22)';x.fillRect(sx+5,sy+112,bw-10,10);}
  for(let i=0;i<1600;i++){x.fillStyle=`rgba(${R(120,200)|0},${R(100,170)|0},${R(70,130)|0},${R(.08,.25)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,3));}},[1,1]);
 const mudTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#7a5638';x.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=-1;i<9;i++){const v=R(.86,1.1);x.fillStyle=`rgb(${176*v|0},${124*v|0},${82*v|0})`;x.fillRect(i*32+(j%2)*16+1,j*16+1,30,14);}for(let i=0;i<700;i++){x.fillStyle=`rgba(${R(60,120)|0},${R(40,80)|0},${R(20,50)|0},${R(.1,.3)})`;x.fillRect(rnd()*w,rnd()*h,R(1,4),R(1,2));}},[1,1]);
 const plasT=ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<2500;i++){x.fillStyle=`rgba(${R(150,230)|0},${R(130,210)|0},${R(110,190)|0},${R(.04,.13)})`;x.beginPath();x.arc(rnd()*w,rnd()*h,R(1,6),0,7);x.fill();}const g=x.createLinearGradient(0,h*.7,0,h);g.addColorStop(0,'rgba(120,90,60,0)');g.addColorStop(1,'rgba(120,90,60,.2)');x.fillStyle=g;x.fillRect(0,0,w,h);},[1,1]);
 const casTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=`rgba(${R(200,240)|0},${R(185,225)|0},${R(150,200)|0},${R(.06,.16)})`;x.fillRect(rnd()*w,rnd()*h,R(1,4),R(1,3));}x.fillStyle='rgba(150,120,90,.28)';x.fillRect(0,0,w,3);x.fillRect(0,0,2,128);x.fillRect(128,128,2,128);x.fillRect(0,128,w,2);},[1,1]);
 const granTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<3000;i++){x.fillStyle=['rgba(120,60,60,.35)','rgba(255,240,240,.5)','rgba(60,40,40,.3)','rgba(200,120,110,.4)'][i%4];x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,3));}},[1,1]);
 const stripeTx=ctex(128,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#f4ead6':['#c8693a','#2f9a96'][(i>>1)%2];x.fillRect(i*16,0,16,h);}},[1,1]);
 // ---------- ground ----------
 const FC=[0x6aa83e,0x82b848,0x96c452,0x5e9a38,0xa8c860,0x8a7048,0x7ab446];
 const fieldC=(x,z)=>{const u=x+.3*z,cu=Math.floor(u/13),cv=Math.floor(z/9);const h=fr(Math.sin(cu*127.1+cv*311.7)*43758.5);const e=Math.min(fr(u/13)*13,(1-fr(u/13))*13,fr(z/9)*9,(1-fr(z/9))*9);if(e<.6)return 0x8a7a4a;return FC[Math.floor(h*FC.length)];};
 const gcol=(x,z,y,s)=>{if(y<WL+.02)return 0x6a5e40;if(y<WL+.4)return 0x8a7650;
  if(z<-17&&z>-27)return nz(x*4,z*4,3)>0?0x9a9a56:0xa89a62;if(z<-84&&z>-92)return 0x9a9a56;
  if(z>-19&&z<-8&&!(x>3&&x<23)&&!inVil(x,z))return fieldC(x,z);if(z<-92&&z>-160&&base(x,z)<3)return fieldC(x,z);
  if(pathD(x,z)<2.4)return pathD(x,z)<1.4?0xa88660:0xbe9c70;if(inYard(x,z)||inPyr(x,z,3)||inRamp(x,z))return nz(x*5,z*5,3)>.3?0xf0e0bc:0xe4cca0;if(inTemple(x,z))return 0xe6d2a8;
  if(inVil(x,z))return nz(x*4,z*4,3)>0?0xcc9e6c:0xd8ac7c;const v=nz(x*1.3,z*1.3,2),m=nz(x*6,z*6,3);return y>8?(v>.2?0xf0cca4:0xe6bc94):v>.4?0xeacc98:v>-.3?(m>.2?0xdebc88:0xe6c694):0xd6b07e;};
 fT({cz:0,h:hgt,ts:3,tex:sandTx,col:gcol});
 water(P,1100,74,[0,WL,-55],{deep:0x1d6e78,shal:0x3fa6a0,sky:0xf2cabc,rs:.9,amp:.8,glint:1.2});
 // ---------- the pyramid: stepped core, white casing on the lower courses, loose blocks, unfinished top ----------
 const pb=new Bld(),limeM=LM(0xffffff,{map:limeTx}),casM=GL(0xe4d6ba,.72,0,{map:rep(casTx,22,6)}),wood=LM(0xb08458,{map:TX.wood}),woodD=LM(0x7a5638,{map:TX.wood}),ropeM=LM(0xd4ae74),gold=GL(0xf0c040,.22,.85);
 for(let i=0;i<NS;i++){const hs=32-i*3.6;pb.a(wb(hs*2,ST,hs*2,3.4),limeM,[PC[0],ST*(i+.5),PC[2]]);}
 pb.a(flat(new THREE.CylinderGeometry(25.2*Math.SQRT2,32.6*Math.SQRT2,10.2,4,1).rotateY(PI/4)),casM,[PC[0],5.1,PC[2]]);
 const ledge=[];for(let i=2;i<NS;i++){const y=ST*(i+1),hs=32-i*3.6,hs2=32-(i+1)*3.6,mid=i===2?(25.2+21.2)/2:(hs+hs2)/2;for(let k=0;k<(i<4?16:7);k++){const side=Math.floor(R(0,4)),a=R(-hs2+1,hs2-1),bx=side<2?(side?1:-1)*mid:a,bz=side<2?a:(side===2?1:-1)*mid;if(side===3&&Math.abs(bx)<7)continue;ledge.push([PC[0]+bx,(i===2?10.2:y),PC[2]+bz,R(.8,1.1),R(0,.3)+(side<2?PI/2:0),0xffffff]);}}
 const blkG=wb(2.1,1.15,1.5,3.4).translate(0,.575,0);scatInk(P,blkG,limeM,ledge.length,i=>ledge[i]);
 // top: a few blocks, timber lever frame and a shade cloth
 {const ty=ST*NS;for(const[x,z]of[[-3,-2],[2.5,1],[-1,3],[3,-3.5]])pb.a(wb(2.1,1.15,1.5,3.4),limeM,[x,ty+.575,PC[2]+z],[0,R(0,1),0]);
  for(const s of[-1,1]){pb.cyl(.09,.11,4.2,woodD,[s*1.6,ty+2,PC[2]-4],[0,0,s*.25]);}pb.cyl(.08,.08,4,woodD,[0,ty+4,PC[2]-4],[0,0,PI/2]);pb.cyl(.07,.07,6,wood,[0,ty+3,PC[2]-2],[1,0,0]);
  for(const[x,z]of[[-5,3],[-1,3],[-5,6],[-1,6]])pb.cyl(.06,.06,2.6,woodD,[x,ty+1.3,PC[2]+z]);pb.a(new THREE.PlaneGeometry(4.6,3.6,6,4).rotateX(-PI/2),LM(0xffffff,{map:stripeTx,side:THREE.DoubleSide}),[-3,ty+2.55,PC[2]+4.5]);}
 pb.done(P,INK1);
 // ---------- the ramp: mud brick with a timber-sleepered haul path ----------
 const rb=new Bld(),mudM=LM(0xffffff,{map:rep(mudTx,.25,.25)});
 const rs=new THREE.Shape([[RZ0-.4,-.8],[RZ0,0],[RZ1,RY1],[RZ1+1.5,RY1],[RZ1+1.5,-.8]].map(q=>new THREE.Vector2(...q)));
 rb.a(new THREE.ExtrudeGeometry(rs,{depth:9,bevelEnabled:false}).translate(0,0,-4.5).rotateY(-PI/2),mudM);
 const pathM=LM(0xd8b88a,{map:rep(sandTx,2,18)});rb.box(6.4,.2,RL,pathM,[0,RY1/2+.1,(RZ0+RZ1)/2],[-RA,0,0]);
 for(const s of[-1,1])rb.a(wb(.6,.55,RL,2),mudM,[s*4.2,RY1/2+.27,(RZ0+RZ1)/2],[-RA,0,0]);
 for(let z=RZ0+3;z<RZ1;z+=6)for(const s of[-1,1])rb.a(wb(.9,rampY(z)+.6,.9,2),mudM,[s*4.95,(rampY(z)-.2)/2,z]);
 rb.done(P,INK1);
 const SL=[];for(let z=RZ0+.6;z<RZ1-.4;z+=1.05)SL.push([0,rampY(z)+.25,z,1,0,0xffffff,1,-RA]);scatInk(P,new THREE.BoxGeometry(6,.12,.24),wood,SL.length,i=>SL[i]);
 // ---------- sledges with blocks and tow ropes ----------
 const blockM=LM(0xffffff,{map:limeTx});
 const sledge=(x,y,z,ry,rx=0,big=1)=>{const s=new Bld();for(const sx of[-.58,.58]){s.box(.22,.22,3.6,woodD,[sx,.11,0]);s.box(.22,.22,.9,woodD,[sx,.3,2.05],[-.5,0,0]);}
  for(const zz of[-1.45,-.5,.45,1.4])s.box(1.62,.12,.24,wood,[0,.28,zz]);const bw=1.5*big,bh=1.1*big,bd=2.3*big;s.a(wb(bw,bh,bd,3.4),blockM,[0,.34+bh/2,0]);
  for(const zz of[-.62,.62]){s.box(bw+.08,.06,.09,ropeM,[0,.36+bh,zz*big]);for(const sd of[-1,1])s.box(.06,bh,.09,ropeM,[sd*(bw/2+.04),.34+bh/2,zz*big]);}
  for(const sd of[-1,1])s.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[sd*.45,.32,2.3],[sd*.6,.1,3.8],[sd*.9,.06,6],[sd*1.1,.06,9],[sd*1.5,.06,12]].map(q=>new THREE.Vector3(...q))),24,.04,5),ropeM);
  s.box(.5,.02,7,LM(0x9a7a56,{transparent:true,opacity:.55}),[0,.015,6.5]);
  const g=s.done(P,INK1);g.rotation.order='YXZ';g.position.set(x,y,z);g.rotation.set(rx,ry,0);return g;};
 sledge(2,hgt(2,-2)+.02,-2,0);sledge(13,hgt(13,-12)+.02,-12,Math.atan2(1-13,6+12),0,.9);sledge(0,rampY(27)+.22,27,0,-RA);sledge(0,rampY(45)+.22,45,0,-RA,1.05);
 // ---------- block yard: stacks, casing blocks, shade awning, jars, baskets ----------
 const BL=[];for(let i=0;i<70;i++){const x=R(9,27),z=R(-3,17);if(!clearC(x,z,2.6))continue;const n=Math.floor(R(1,3.6));for(let k=0;k<n;k++)BL.push([x+R(-.1,.1),hgt(x,z)+k*1.15,z+R(-.1,.1),R(.85,1.05),Math.floor(R(0,2))*PI/2+R(-.08,.08),0xffffff]);}
 for(let i=0;i<60;i++){const a=R(0,6.283),x=PC[0]+Math.sin(a)*R(36,48),z=PC[2]+Math.cos(a)*R(36,48);if(inRamp(x,z)||!clearC(x,z,3))continue;BL.push([x,hgt(x,z),z,R(.8,1.05),R(0,6),0xffffff]);}
 scatInk(P,blkG,limeM,BL.length,i=>BL[i]);
 const cbG=flat(new THREE.CylinderGeometry(.95*Math.SQRT2,1.25*Math.SQRT2,1,4,1).rotateY(PI/4)).scale(1,1,.7).translate(0,.5,0);
 const CB=[];for(let i=0;i<26;i++){const x=R(-20,-8),z=R(30,46);if(!clearC(x,z,2.5))continue;CB.push([x,hgt(x,z),z,R(.9,1.1),R(0,6),0xffffff]);}scatInk(P,cbG,casM,CB.length,i=>CB[i]);
 const yb=new Bld(),awn=LM(0xffffff,{map:stripeTx,side:THREE.DoubleSide});
 const awning=(x,z,w,d)=>{const y=hgt(x,z);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])yb.cyl(.07,.08,2.9,woodD,[x+a*w/2,y+1.45,z+b*d/2]);const g=new THREE.PlaneGeometry(w+.4,d+.4,8,6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.25*Math.cos(p.getX(i)/w*PI)*Math.cos(p.getY(i)/d*PI));g.rotateX(-PI/2);yb.a(g,awn,[x,y+2.75,z]);};
 awning(21,12,4.5,3.5);awning(-16,-6,4,3.2);
 const jarG=new THREE.LatheGeometry([[0,0],[.13,0],[.22,.12],[.25,.32],[.2,.52],[.11,.62],[.09,.68],[.13,.72],[.1,.74]].map(q=>new THREE.Vector2(...q)),14);
 const JR=[],BK=[];const jarAt=(x,z,n,r)=>{for(let k=0;k<n;k++){const xx=x+R(-r,r),zz=z+R(-r,r);if(!clearC(xx,zz,.8))continue;JR.push([xx,hgt(xx,zz),zz,R(.8,1.25),R(0,6),[0xc8693a,0xb85a32,0xd88a5a,0xe0b080][Math.floor(R(0,4))]]);}};
 jarAt(21,12,14,1.8);jarAt(-16,-6,10,1.6);jarAt(4,4,8,2);jarAt(15,-17,10,2);jarAt(-6,5,6,1.5);
 for(let i=0;i<22;i++){const x=R(16,25),z=R(9,15);if(!clearC(x,z,.8))continue;BK.push([x,hgt(x,z),z,R(.8,1.2),R(0,6),[0xd8b070,0xc89a58][i%2]]);}
 scatInk(P,jarG,GL(0xffffff,.55),JR.length,i=>JR[i]);scatInk(P,new THREE.CylinderGeometry(.3,.24,.32,12).translate(0,.16,0),LM(0xffffff,{map:rep(TX.wood,1,.3)}),BK.length,i=>BK[i]);
 // rope coils and levers by the ramp foot
 const coil=mergeGeometries([0,1,2,3].map(k=>new THREE.TorusGeometry(.38-k*.07,.05,6,20).rotateX(PI/2).translate(0,.05+k*.06,0)));
 const RC=[];for(let i=0;i<16;i++){const x=R(-6,10),z=R(-8,8);if(inRamp(x,z)||!clearC(x,z,1))continue;RC.push([x,hgt(x,z),z,R(.8,1.2),R(0,6),0xffffff]);}scatInk(P,coil,ropeM,RC.length,i=>RC[i]);
 for(let i=0;i<10;i++){const x=R(-7,8),z=R(-6,7);if(inRamp(x,z)||!clearC(x,z,1.2))continue;yb.cyl(.06,.07,3.2,woodD,[x,hgt(x,z)+.08,z],[PI/2,R(0,6),0]);}
 // stone landing with steps and mooring posts
 yb.a(wb(16,2.7,6,3.4),limeM,[12,-1,-21]);for(let k=0;k<4;k++)yb.a(wb(2.2,.36,1.6-k*.35,3.4),limeM,[3,.35-.36*(k+1)+.18,-21-k*.35]);for(const x of[6,11,16,19])yb.cyl(.14,.17,1.1,woodD,[x,.85,-23.6]);
 yb.done(P,INK1,[awn]);
 // block barge at the landing
 {const[hg,dg]=hullGeo(11,3.8,1.1),bg=new Bld();bg.a(hg,GL(0x8a5a38,.6),[0,0,0]);bg.a(dg,LM(0xc0986a,{map:TX.wood}),[0,.02,0]);bg.a(wb(1.6,1.2,2.4,3.4),blockM,[0,.6,-.6]);bg.a(wb(1.4,1,2,3.4),blockM,[0,.5,2]);for(let i=0;i<5;i++)bg.box(3.2,.12,.18,wood,[0,.06,-3+i*1.5]);bg.cyl(.06,.08,5,woodD,[0,2.5,3.6]);
  const g=bg.done(P,INK1);g.position.set(12,WL+.25,-28.2);g.rotation.y=PI/2;}
 // ---------- obelisk: pink granite with a gold tip ----------
 {const ob=new Bld(),gm=GL(0xd89888,.55,0,{map:rep(granTx,3,10)});ob.a(wb(5.2,.55,5.2,3.4),limeM,[OB[0],.27,OB[1]]);ob.a(wb(4,.5,4,3.4),limeM,[OB[0],.8,OB[1]]);
  ob.a(flat(new THREE.CylinderGeometry(.85*Math.SQRT2,1.25*Math.SQRT2,20,4,1).rotateY(PI/4)),gm,[OB[0],11.05,OB[1]]);ob.a(flat(new THREE.CylinderGeometry(0,.86*Math.SQRT2,1.7,4,1).rotateY(PI/4)),gold,[OB[0],21.9,OB[1]]);
  for(let k=0;k<7;k++){const y=3+k*2.5,r=1.25-(y-1.05)/20*.4;ob.a(flat(new THREE.CylinderGeometry((r+.03)*Math.SQRT2,(r+.03)*Math.SQRT2,.12,4,1).rotateY(PI/4)),k%2?gold:LM(0x2f9a96),[OB[0],y,OB[1]]);}
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){ob.a(new THREE.SphereGeometry(.42,10,8),LM(0x5a9a3a,{map:TX.leaf}),[OB[0]+a*2.1,1.3,OB[1]+b*2.1]);ob.a(jarG,GL(0xc8693a,.5),[OB[0]+a*2.1,.55,OB[1]+b*2.1]);}
  ob.done(P,INK1);}
 // ---------- temple: pylon gate with pennants, painted papyrus columns, sanctuary ----------
 const tb=new Bld(),stoneW=LM(0xf2e4c6,{map:rep(limeTx,1,1)}),teal=GL(0x2f9a96,.4),terra=LM(0xc8693a),blueP=GL(0x2a5a9a,.4);
 const tBox=(w,h,d,kx,kz)=>{const g=wb(w,h,d,3.4),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*kx);p.setZ(i,p.getZ(i)*kz);}g.computeVertexNormals();return g;};
 tb.a(wb(30,.4,22,3.4),limeM,[51,.2,14]);for(const s of[-1,1]){const zc=14+s*4.9;tb.a(tBox(4.4,11,6.8,.78,.86),stoneW,[36,5.9,zc]);tb.a(wb(4,.6,6.2,3.4),teal,[36,11.6,zc]);tb.a(wb(3.6,.25,5.8,3.4),gold,[36,12,zc]);
  for(const y of[2.2,8.6])tb.box(.08,.35,5.4,terra,[33.95+(y>5?.45:0),y,zc]);tb.box(.08,.25,4.6,teal,[34.25,9.3,zc]);
  for(const zz of[-1.6,1.6]){tb.cyl(.09,.11,15,woodD,[33.4,7.5,zc+zz]);}}
 tb.a(wb(4.6,.9,3.4,3.4),stoneW,[36,7.6,14]);tb.box(4.62,.3,3.42,teal,[36,8.2,14]);for(const s of[-1,1])tb.box(.5,7.1,.4,stoneW,[34.3,3.95,14+s*1.6]);
 const capG=new THREE.LatheGeometry([[.5,0],[.62,.25],[.95,.75],[1.15,1.15],[1.05,1.3],[0,1.3]].map(q=>new THREE.Vector2(...q)),18);
 for(const z of[8.6,19.4])for(const x of[40,43.6,47.2,50.8,54.4]){tb.cyl(.62,.7,.45,stoneW,[x,.62,z],null,16);tb.cyl(.56,.62,5.4,stoneW,[x,3.1,z],null,16);for(const[y,m]of[[1.2,terra],[1.45,teal],[5.2,gold],[5.45,terra]])tb.cyl(.6,.6,.16,m,[x,y,z],null,16);tb.a(capG,teal,[x,5.8,z]);tb.box(1.5,.35,1.5,stoneW,[x,7.25,z]);}
 for(const z of[8.6,19.4]){tb.a(wb(17,1,1.6,3.4),stoneW,[47.2,7.9,z]);tb.box(17.02,.25,1.62,blueP,[47.2,8.1,z]);tb.box(17.04,.12,1.64,gold,[47.2,7.5,z]);tb.a(wb(17,.4,4.4,3.4),stoneW,[47.2,8.6,z+(z<14?-1.4:1.4)]);}
 for(const z of[4.7,23.3])tb.a(wb(19,5,.8,3.4),stoneW,[47.5,2.9,z]);for(const z of[4.7,23.3])tb.box(19.02,.3,.82,teal,[47.5,5.3,z]);
 tb.a(tBox(7,8,15,.96,.96),stoneW,[60.5,4.4,14]);tb.a(wb(7.4,.6,15.4,3.4),teal,[60.5,8.6,14]);tb.box(.15,3.6,2,LM(0x3a2418),[56.95,2.2,14]);for(const s of[-1,1])tb.box(.2,4,.35,gold,[56.95,2.4,14+s*1.15]);tb.box(.2,.35,2.6,gold,[56.95,4.4,14]);
 for(const x of[48,52]){tb.box(2,.9,1,stoneW,[x,.85,17.2]);tb.sph(.45,LM(0xe8b23a),[x,1.4,17.2],[1,.6,1]);}
 tb.done(P,INK1);
 const pen=[];for(const s of[-1,1])for(const zz of[-1.6,1.6]){const g=new THREE.PlaneGeometry(2.2,.7,10,1).translate(1.1,0,0),m=new THREE.Mesh(g,LM(zz*s>0?0xc8302a:0x2f9a96,{side:THREE.DoubleSide}));m.position.set(33.4,14.3,14+s*4.9+zz);m.rotation.y=PI*.85;P.add(m);pen.push([m,g.attributes.position.array.slice(),R(0,6)]);}
 // ---------- mud-brick village ----------
 const vb=new Bld(),WC=[0xd8a06a,0xc8794a,0xf2e6d0,0xe0b088,0xd4b48a,0xe8c8a0].map(c=>LM(c,{map:plasT})),doorM=LM(0x6a4630,{map:TX.wood}),frameM=[teal,blueP,LM(0xf4ead6)],darkM=LM(0x2a1e18),frond=LM(0x9a8a48,{map:rep(TX.wood,.3,1)});
 const OV=[];
 const hs=(x,z,w,d,h,c,face)=>{const y=Math.min(hgt(x-w/2,z),hgt(x+w/2,z),hgt(x,z-d/2),hgt(x,z+d/2))-.3,M=WC[c];vb.box(w,h+.3,d,M,[x,y+(h+.3)/2,z]);
  for(const[a,b,ww,dd]of[[0,-1,w+.1,.25],[0,1,w+.1,.25],[-1,0,.25,d],[1,0,.25,d]])vb.box(ww,.4,dd,M,[x+a*(w/2-.12),y+h+.5,z+b*(d/2-.12)]);
  const fz=z+face*d/2,dx=x+R(-w/4,w/4);vb.box(1.05,1.95,.12,doorM,[dx,y+1.27,fz+face*.03]);const fm=frameM[Math.floor(R(0,3))];vb.box(1.35,.18,.16,fm,[dx,y+2.33,fz+face*.04]);for(const s of[-1,1])vb.box(.16,2.05,.16,fm,[dx+s*.6,y+1.3,fz+face*.04]);
  for(let k=0;k<2;k++){const wx=x+(k?1:-1)*w*.33;if(Math.abs(wx-dx)<1.2)continue;vb.box(.72,.62,.1,fm,[wx,y+h*.62+.3,fz+face*.04]);vb.box(.5,.42,.1,darkM,[wx,y+h*.62+.3,fz+face*.07]);for(let q=-1;q<=1;q++)vb.box(.04,.42,.12,LM(0xb08458),[wx+q*.14,y+h*.62+.3,fz+face*.08]);}
  if(rnd()<.55){const rx=x+R(-w/5,w/5),rz=z+R(-d/5,d/5);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])vb.cyl(.05,.05,1.9,woodD,[rx+a*1.1,y+h+1.25,rz+b*.9]);vb.box(2.6,.08,2.2,frond,[rx,y+h+2.2,rz],[R(-.05,.05),R(0,.5),0]);}
  for(let k=0;k<Math.floor(R(0,3));k++)vb.cyl(.28,.22,.35,LM(0xd8b070,{map:rep(TX.wood,1,.3)}),[x+R(-w/3,w/3),y+h+.48,z+R(-d/3,d/3)],null,10);
  if(rnd()<.45)for(let k=0;k<5;k++)vb.box(1,.5,.6,M,[x+w/2+.5,y+.25+k*.5*(h/2.6),z-d/2+.6+k*.6*(d/4)]);
  if(rnd()<.35)OV.push([x-w/2-1.2,hgt(x-w/2-1.2,z),z]);};
 for(let x=-45;x>-96;x-=R(6.8,8.4)){if(rnd()<.92)hs(x,R(7,8),R(5,7),R(5,7),R(3,4.6),Math.floor(R(0,6)),1);if(rnd()<.92)hs(x+R(-1,1),R(20,21),R(5,7),R(5,7),R(3,4.8),Math.floor(R(0,6)),-1);}
 for(let i=0;i<14;i++){const x=R(-95,-46),z=rnd()<.5?R(-4,0):R(28,34);hs(x,z,R(4.5,6),R(4.5,6),R(2.8,4),Math.floor(R(0,6)),z<14?1:-1);}
 OV.forEach(([x,y,z])=>{vb.sph(.9,LM(0xb07850,{map:plasT}),[x,y,z],[1,.85,1]);vb.box(.5,.45,.12,darkM,[x,y+.35,z+.85]);});
 vb.done(P,INK1,[frond]);
 const smk=OV.slice(0,3).map(([x,y,z])=>smoke(P,[x,y+.8,z],{c:0xeee4dc,op:.4,size:.6,rise:1.2,spread:.4,drift:[.25,.1],n:10}));
 smk.push(smoke(P,[18,.3,4],{c:0xe8e0d8,op:.35,size:.6,rise:1,spread:.3,drift:[.2,.15],n:9}));
 {const fb=new Bld(),fy=hgt(18,4);for(let k=0;k<8;k++){const a=k/8*2*PI;fb.a(rockG[k%3],rockM,[18+Math.cos(a)*.55,fy,4+Math.sin(a)*.55],null,[.2,.18,.2]);}for(let k=0;k<4;k++)fb.cyl(.05,.05,.9,woodD,[18,fy+.15,4],[PI/2-.2,k*.8,0]);fb.done(P,INK1);glow(P,[18,fy+.35,4],0xffa040,1.4,.7);}
 // ---------- shadufs on the bank ----------
 const shd=[];for(const x of[-20,-40,30]){const s=new Bld(),y=hgt(x,-19.6);for(const d of[-.5,.5])s.cyl(.1,.13,2.6,woodD,[0,1.3,d]);s.cyl(.08,.08,1.2,woodD,[0,2.5,0],[PI/2,0,0]);s.done(P,INK1).position.set(x,y,-19.6);
  const piv=G(P,[x,y+2.5,-19.6]),bb=new Bld();bb.cyl(.06,.06,5.5,wood,[0,0,0],[0,0,PI/2]);bb.sph(.38,LM(0x9a7050,{map:plasT}),[1.9,-.1,0]);bb.cyl(.012,.012,1.6,ropeM,[-2.7,-.8,0]);bb.a(jarG,GL(0xc8693a,.5),[-2.7,-1.95,0],null,[.9,.7,.9]);bb.done(piv,INK1);shd.push([piv,R(0,6)]);}
 // ---------- date palms (with fruit), papyrus, bank tufts ----------
 const pg=palmGeo(),PL=[];const palmAt=(x,z,s)=>{if(!clearC(x,z,2.8)||inYard(x,z)||inPyr(x,z,6)||inRamp(x,z)||inTemple(x,z)||pathD(x,z)<3)return;const y=hgt(x,z);if(y<WL+.3)return;PL.push([x,y-.1,z,s,R(0,6.3),[0xffffff,0xf0ffe0,0xfff4e0][Math.floor(R(0,3))],R(.9,1.25)]);};
 for(let i=0;i<260;i++)palmAt(R(-320,320),R(-18,-9),R(.85,1.3));for(let i=0;i<120;i++){const a=R(0,6.283),r=R(4,30);palmAt(-70+Math.cos(a)*r*1.4,14+Math.sin(a)*r,R(.9,1.35));}
 for(let i=0;i<40;i++)palmAt(R(-60,70),R(-8,40),R(.9,1.3));for(let i=0;i<420;i++)palmAt(R(-420,420),R(-150,-93),R(.9,1.5));
 scat(P,pg,palmM,PL.length,i=>PL[i]);
 scat(P,new THREE.IcosahedronGeometry(.2,1).scale(1,1.5,1),LM(0xd88a2a),PL.length*2,i=>{const q=PL[i>>1],a=q[4]+(i%2?2.2:-1.6),r=1.4*q[3];return[q[0]+Math.cos(q[4])*1.6*q[3]+Math.sin(a)*.3*q[3],q[1]+6.55*q[3]*q[6],q[2]-Math.sin(q[4])*1.6*q[3]+Math.cos(a)*.3*q[3],q[3]*R(.8,1.1),0,[0xd88a2a,0xb8682a,0xe8a83a][i%3]];});
 const papG=mergeGeometries(Array.from({length:6},(_,k)=>{const a=k*1.05+R(0,.4),r=R(.03,.2),h=R(1.3,2.4);const st=paint(new THREE.CylinderGeometry(.012,.022,h,4).translate(0,h/2,0),[.42,.6,.26]);const hp=[];for(let q=0;q<14;q++){const b=q/14*2*PI+R(-.1,.1),L=R(.22,.34),dr=R(.05,.2),w=.03;hp.push(0,h,0,Math.cos(b-w)*L,h+.16-dr,Math.sin(b-w)*L,Math.cos(b+w)*L,h+.16-dr,Math.sin(b+w)*L);}const hd0=new THREE.BufferGeometry();hd0.setAttribute('position',new THREE.Float32BufferAttribute(hp,3));hd0.computeVertexNormals();const hd=paint(hd0,[.66,.92,.34]);
  return mergeGeometries([st,hd]).rotateZ(R(-.2,.2)).rotateX(R(-.2,.2)).translate(Math.cos(a)*r,0,Math.sin(a)*r);}));
 const papM=swayM({vertexColors:true,side:THREE.DoubleSide});const PP=[];
 const papAt=(x,z,s=1)=>{const y=hgt(x,z);if(y<-1.5||y>.3||nearCam(x,z)||(x>3&&x<21&&z>-25&&z<-17)||!clearC(x,z,.9))return;PP.push([x,y,z,R(.75,1.2)*s,R(0,6),[0xffffff,0xe8f8d8,0xf8ffe8][Math.floor(R(0,3))]]);};
 for(let i=0;i<5200;i++)papAt(R(-260,260),R(-25.5,-19.5));for(let i=0;i<3200;i++)papAt(R(-320,320),R(-90,-84.5),1.2);
 scat(P,papG,papM,PP.length,i=>PP[i],0);
 grass(P,15000,[-200,200,-26,-8],hgt,()=>[0x8cc85a,0x9ed468,0x7ab850,0xb0d070][Math.floor(R(0,4))],{skip:(x,z)=>nearCam(x,z)||hgt(x,z)<WL+.1||(x>3&&x<23&&z>-25)||pathD(x,z)<2.3||inVil(x,z)});
 grass(P,9000,[-260,260,-150,-86],hgt,()=>[0x8cc85a,0x7ab850,0x9ed468][Math.floor(R(0,3))],{s:1.4,skip:(x,z)=>hgt(x,z)<WL+.1});
 grass(P,16000,[-140,150,-8,140],hgt,()=>[0xc8bc78,0xb8b064,0xd8c888,0xa8a058][Math.floor(R(0,4))],{skip:(x,z)=>nearCam(x,z)||inPyr(x,z,1)||inRamp(x,z)||pathD(x,z)<2||inTemple(x,z)||inYard(x,z)&&rnd()<.6||(inVil(x,z)&&rnd()<.6)});
 // limestone chips, rocks, sherds around the works
 scat(P,rockG[2],LM(0xffffff,{map:TX.stone,flatShading:true}),2400,i=>{const a=R(0,6.283),r=R(30,56),x=i<1400?PC[0]+Math.sin(a)*r:R(-8,28),z=i<1400?PC[2]+Math.cos(a)*r:R(-10,20);if(inPyr(x,z)||inRamp(x,z)&&z>RZ0+2)return null;return[x,hgt(x,z)-.02,z,R(.05,.16),R(0,6),[0xf4ead2,0xe8dcc0,0xfff6e4][i%3],R(.5,.9)];},0);
 scatInk(P,rockG[0],rockM,240,()=>{const x=R(-150,150),z=R(-6,150);if(inPyr(x,z,2)||inRamp(x,z)||inVil(x,z)||inTemple(x,z)||!clearC(x,z,2))return null;return[x,hgt(x,z)-.1,z,R(.3,1),R(0,6),[0xe0c49a,0xd0b088,0xe8d2aa][Math.floor(R(0,3))],R(.6,.9)];});
 scat(P,new THREE.BoxGeometry(.18,.03,.12),LM(0xc8693a),500,()=>{const x=R(-98,28),z=R(-10,36);if(!(inVil(x,z)||inYard(x,z)))return null;return[x,hgt(x,z)+.01,z,R(.7,1.4),R(0,6),[0xc8693a,0xb85a32,0xd88a5a][Math.floor(R(0,3))]];},0);
 // far bank hamlets
 {const FH=[];for(let i=0;i<90;i++){const x=R(-380,380),z=R(-150,-100);if(hgt(x,z)>3)continue;FH.push([x,hgt(x,z)-.2,z,R(.8,1.3),0,[0xd8a06a,0xf2e6d0,0xc8794a,0xe0b088][Math.floor(R(0,4))],R(.8,1.2)]);}scatInk(P,new THREE.BoxGeometry(5,3.4,5).translate(0,1.7,0),LM(0xffffff,{map:plasT}),FH.length,i=>FH[i]);}
 // ---------- finished pyramids on the plateau, in the haze ----------
 {const fp=new Bld(),fm=LM(0xf6e8d0,{map:plasT});for(const[x,z,hz,ht]of[[-170,330,105,135],[-10,440,85,110],[150,300,42,54],[230,360,26,34]]){const y=hgt(x,z)-2;fp.a(flat(new THREE.CylinderGeometry(0,hz*Math.SQRT2,ht,4,1).rotateY(PI/4)),fm,[x,y+ht/2,z]);fp.a(flat(new THREE.CylinderGeometry(0,hz*.05*Math.SQRT2,ht*.05,4,1).rotateY(PI/4)),gold,[x,y+ht*.975+.3,z]);}fp.done(P,null);}
 // ---------- feluccas drifting on the river ----------
 const boats=[];const[fh,fd]=hullGeo(7,2.1,.8);
 [[-30,-40,.9,0x2f8a8a],[18,-52,-.7,0xf2ece0],[-110,-62,1.1,0xb85a32],[70,-70,-.55,0x2a5a9a],[-60,-75,.7,0xf2ece0]].forEach(([x0,z,sp,c],i)=>{const f=new Bld();f.a(fh,GL(c,.45),[0,0,0]);f.a(fd,LM(0xc8a070,{map:TX.wood}),[0,.02,0]);
  for(const s of[-1,1])f.box(.08,.14,5.6,GL(i%2?0x2f8a8a:0xe8b23a,.4),[s*.92,.08,-.2]);f.cyl(.07,.1,7.4,woodD,[0,3.7,1.3]);f.cyl(.05,.05,10,woodD,[0,5.6,.3],[-.72,0,0]);
  const A=new THREE.Vector3(0,1.65,3.8),B=new THREE.Vector3(0,9.6,-3.2),C=new THREE.Vector3(0,1.2,-3),M=A.clone().add(B).add(C).multiplyScalar(1/3).add(new THREE.Vector3(.8,0,0));const sg=new THREE.BufferGeometry().setFromPoints([A,B,M,B,C,M,C,A,M]);sg.computeVertexNormals();
  const sail=LM(0xfaf0dc,{side:THREE.DoubleSide});f.a(sg,sail);f.box(1.2,.5,1,LM(0xd8b070),[0,.25,-2]);const g=f.done(P,INK1,[sail]);g.rotation.y=sp>0?PI/2:-PI/2;boats.push([g,x0,z,sp,R(0,6)]);});
 // ---------- ibis wading at the edge ----------
 const ibis=[];for(let i=0;i<10;i++){const x=i<7?R(-13,3):R(-60,-25),z=R(-22.6,-21.4),y=hgt(x,z);if(y<WL-.3||!clearC(x,z,.4)&&i>6)continue;const d=new Bld(),wht=LM(0xfaf6ee),blk=LM(0x1e1a1a);
  d.sph(.16,wht,[0,.52,0],[1.5,.85,.9]);d.a(new THREE.ConeGeometry(.07,.2,6).rotateZ(PI/2),blk,[-.3,.53,0]);d.cyl(.022,.03,.32,blk,[.21,.7,0],[0,0,-.55],8);d.sph(.045,blk,[.3,.84,0]);
  d.a(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(.33,.84,0),new THREE.Vector3(.52,.84,0),new THREE.Vector3(.56,.6,0)),8,.013,5),blk);for(const s of[-1,1])d.cyl(.012,.012,.44,blk,[0,.22,s*.05],null,5);
  const g=d.done(P,INK1);g.scale.setScalar(1.1);g.position.set(x,Math.max(y,WL-.3),z);g.rotation.y=(rnd()<.5?0:PI)+R(-.4,.4);ibis.push([g,R(0,6)]);}
 // ---------- foreground near every ground cam ----------
 {const A=[],B=[],C=[],D=[],E=[];for(const[k,c]of Object.entries(cams)){if(k==='skyWide')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=Math.max(.7,p[1]-hgt(p[0],p[2]));if(h>6)continue;
  for(const m of[1.05,1.35,1.8,2.4,3.1])for(const sd of[-1,1]){const d=h/.42*m,lat=sd*d*R(.12,.3),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat;if(inRamp(x,z)&&k!=='rampGlide'||inTemple(x,z)&&k!=='templeWalk')continue;const y=hgt(x,z),sc=d*.06;
   if(k==='templeWalk'){if(m<1.7||Math.abs(z-12.6)<1.2||Math.abs(z-14)>6)continue;E.push([x,.4,z,R(.7,1),R(0,6),[0xc8693a,0xb85a32,0xe0b080][Math.floor(R(0,3))]]);continue;}
   if(z<-16){if(y<-1.6)continue;if(m>1.7)for(let q=0;q<4;q++)D.push([x+R(-1,1)*sc*5,y,z+R(-1,1)*sc*5,R(.35,.6)*cl(d*.25,.3,1),R(0,6),0xffffff]);for(let q=0;q<8;q++)A.push([x+R(-1,1)*sc*6,y,z+R(-1,1)*sc*6,R(.5,1)*cl(d*.45,.3,1.3),R(0,6.3),[0x7aa85a,0x8ab866,0x6a9a50][q%3],R(1,1.4)]);continue;}
   for(let q=0;q<9;q++)A.push([x+R(-1,1)*sc*7,y,z+R(-1,1)*sc*7,R(.5,1)*cl(d*.45,.3,1.3),R(0,6.3),[0xc8bc78,0xb0a860,0xd8c888,0x9aa058][q%4],R(1,1.5)]);
   for(let q=0;q<5;q++)B.push([x+R(-1,1)*sc*6,y-.02,z+R(-1,1)*sc*6,R(.06,.16),R(0,6),[0xf4ead2,0xe8dcc0,0xfff6e4][q%3],R(.5,.9)]);
   const r=rnd();if(r<.4)C.push([x+R(-.5,.5),y-.06,z+R(-.5,.5),sc*R(1.2,2.2),R(0,6),[0xe0c49a,0xd8b890][r<.2?0:1],R(.5,.8)]);else if(r<.7&&m>1.7)E.push([x+R(-.4,.4),y,z+R(-.4,.4),R(.8,1.2),R(0,6),[0xc8693a,0xb85a32,0xe0b080][Math.floor(R(0,3))]]);}}}

  scat(P,tuftG,tuftM,A.length,i=>A[i],0);scat(P,rockG[2],LM(0xffffff,{map:TX.stone,flatShading:true}),B.length,i=>B[i],0);if(C.length)scatInk(P,rockG[1],rockM,C.length,i=>C[i]);if(D.length)scat(P,papG,papM,D.length,i=>D[i],0);if(E.length)scatInk(P,jarG,GL(0xffffff,.55),E.length,i=>E[i]);}
 // ---------- life ----------
 const ib1=birds(P,12,[-10,0,-50],60,16,0xfaf6ee,1.6),kites=birds(P,5,[0,0,70],40,40,0x3a3030,1.5),ib2=birds(P,8,[60,0,-80],50,22,0xfaf6ee,1.4);
 S.tick=t=>{swayU.value=t;ib1(t);kites(t);ib2(t);smk.forEach(f=>f(t));
  boats.forEach(([g,x0,z,sp,ph])=>{g.position.set(((x0+t*sp+600)%1200+1200)%1200-600,WL+.22+Math.sin(t*1.1+ph)*.06,z);g.rotation.z=Math.sin(t*.8+ph)*.03;});
  shd.forEach(([g,ph])=>{g.rotation.z=.25*Math.sin(t*.5+ph);});ibis.forEach(([g,ph])=>{g.rotation.z=-.18*Math.max(0,Math.sin(t*.7+ph))**3;});
  pen.forEach(([m,o,ph])=>{const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=o[i*3];a.setZ(i,Math.sin(x*2.2-t*5+ph)*.18*x/2.2);a.setY(i,o[i*3+1]-x*.08);}a.needsUpdate=true;});};
 S.spots={rampFoot:[0,hgt(0,5),5],rampTop:[0,RY1+.2,56],landing:[12,.35,-20],blockYard:[14,hgt(14,4),4],obelisk:[-22.5,1.05,18],templeGate:[32,hgt(32,14),14],templeCourt:[47,.4,14],village:[-60,hgt(-60,14),14],riverBank:[-14,hgt(-14,-19.5),-19.5],pyramidTop:[0,ST*NS,78]};
 S.cams=cams;
 S.orbit={c:[0,8,35],r:86,h:38};
});
