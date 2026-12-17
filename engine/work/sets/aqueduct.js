// ===== AQUEDUCT: hot cloudless late afternoon in the Roman countryside. A three-tier stone aqueduct strides across a green valley and its river,
// into a hilltop town of terracotta roofs with a columned temple; a paved road lined with cypresses and a parked ox-cart, silver olive groves, vineyards, blue mountains.
defSet('aqueduct',{title:'Aqueduct',desc:'Hot cloudless late afternoon in the Roman countryside: a tall three-tier arched stone aqueduct striding across a green valley with a river below, ending at a hilltop town of terracotta roofs, a columned temple on a podium and a round water tower; a paved Roman road lined with dark cypresses and a parked cart of amphorae, silver-green olive groves, vineyards in rows, heat haze and distant blue mountains.',
 pal:['#efe0c0 warm cream stone','#c8643a terracotta','#9aaa72 olive silver-green','#2e5a34 cypress green','#1f56c4 deep blue sky'],
 mood:{sun:0xfff0d0,si:3.1,sd:[-.72,.5,.48],h:1.45,hc:0xb8d4ff,hg:0xb09a60,fog:0xe8dcc6,fn:120,ff:820,tint:[1.03,1,.96],ink:.9,css:'saturate(1.18) contrast(1.08) brightness(1.03)',warm:'rgba(255,190,110,.09)',leak:.5,rays:.35},
 sky:{top:0x1446b0,mid:0x62a2e8,hor:0xf6dfb6,sun:[-.72,.5,.48],sunC:0xffd48c,sunSize:1.5,glow:1.35,cl:{cover:0,cover2:.36,speed:.35,scale:2.6,c:0xfffaf0,shade:0xead8c4,soft:.34},
  ranges:[{c:0x8a9cc0,h:78,r:640,rough:1},{c:0x9aa8c0,h:48,r:585,rough:1.3}]},
 weather:'dust',wx:{n:500,c:0xfff4d8,s:.04}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const wb=(w,h,d,s=2)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*D[f][0]/s,uv.getY(i)*D[f][1]/s);}return g;};
 const paint=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
 const swayU={value:0};const swayM=o=>{const m=LM(0xffffff,o);m.onBeforeCompile=sh=>{sh.uniforms.ft=swayU;sh.vertexShader='uniform float ft;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;\n#else\nvec3 ip=vec3(0.);\n#endif\nfloat sw=max(position.y,0.)*(sin(ft*1.3+ip.x*.3+ip.z*.17)*.03+sin(ft*2.9+ip.x*.9+ip.z*.4)*.012);transformed.x+=sw;transformed.z+=sw*.6;');};return m;};
 const fT=(o)=>{const n=o.n||340,A=o.A||560,k=o.k||7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+(o.cx||0),z=f(p.getZ(i))+(o.cz||0);p.setXYZ(i,x,o.h(x,z),z);uv.setXY(i,x/o.ts,z/o.ts);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.94+.12*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=o.tex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;return m;};
 // ---------- terrain: river valley along z, gentle left slope (vines/olives), hilltop town plateau on the right ----------
 const TOP=30,WL=-.4,RX=64;
 const xv=(x,z)=>x-6*Math.sin(z*.012);
 const hgt=(x,z)=>{const v=xv(x,z);let y=.25*nz(x*2,z*2,2);
  if(v<0)y+=30*ss(10,120,-v)+ss(150,420,-v)*30*(.7+.5*nz(x*.3,z*.3,.8));else y+=TOP*ss(10,58,v)+ss(220,420,v)*26*(.7+.5*nz(x*.3,z*.3,.8))+(v>60?.15*nz(x*3,z*3):0);
  y+=ss(260,520,Math.abs(z))*18*(.6+.6*nz(x*.2,z*.2,.6));y=lerp(y,-1.6,ss(10,5.5,Math.abs(v)));return y;};
 const inTown=(x,z)=>x>67&&x<150&&z>-60&&z<62,inForum=(x,z)=>(x>78&&x<112&&z>6&&z<40)||(x>66.5&&x<80&&Math.abs(z-23)<10.5),onRoad=(x,z)=>Math.abs(x-RX)<3.4;
 const inVine=(x,z)=>x>-112&&x<-26&&z>12&&z<110,inOlive=(x,z)=>(x>-118&&x<-24&&z>-118&&z<-12)||(x>152&&x<260&&Math.abs(z)<150);
 const X0=-136,L=13,NB=15,AZ=0;
 // ---------- cameras ----------
 const cams={
  pierLow:[[-13,hgt(-13,17)+1.1,17],[-17,hgt(-17,15)+1.15,15],[-62,13,3],[-66,15,3],42,14],
  riverGlide:[[11.5,1.7,44],[9.9,1.9,20],[0,9,0],[-2,14,-4],44,12],
  slopePush:[[-95,hgt(-95,62)+1.9,62],[-84,hgt(-84,50)+2,50],[20,16,-4],[28,18,-4],42,12],
  archCrane:[[12,hgt(12,-30)+1.3,-30],[34,46,-52],[-3,10,8],[-60,20,20],44,10],
  channelTop:[[44,33.4,1.75],[18,33.5,1.6],[-40,30,-6],[-70,28,-10],46,12],
  roadWalk:[[RX+.6,TOP+1.7,-46],[RX+.6,TOP+1.75,-26],[RX-.5,TOP+1.2,0],[RX-1,TOP+1.5,12],44,12],
  templePush:[[RX-3.8,hgt(RX-3.8,56)+1.7,56],[RX-3,hgt(RX-3,47)+1.8,47],[86,TOP+7,22],[86,TOP+7.5,22],42,12],
  vineWalk:[[-80,hgt(-80,41.3)+1.5,41.3],[-66,hgt(-66,41.3)+1.5,41.3],[-30,14,8],[-20,16,4],44,12],
  skyWide:[[95,85,-150],[70,92,-128],[0,16,0],[-4,14,4],46,8]};
 const KEEP=[];for(const c of Object.values(cams))if(c[0][1]-hgt(c[0][0],c[0][2])<12)for(let u=0;u<=1.001;u+=.2){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],LL=Math.hypot(dx,dz)||1,m=Math.min(LL,70);KEEP.push([p[0],p[1],p[0]+dx/LL*m,p[1]+dz/LL*m]);}
 const clearC=(x,z,r=4)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,LL=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/LL);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 const LOWC=[];for(const c of Object.values(cams))for(const j of[0,1])LOWC.push(c[j]);const nearCam=(x,z)=>LOWC.some(p=>Math.hypot(x-p[0],z-p[2])<1.8&&p[1]-hgt(p[0],p[2])<3);
 // ---------- textures ----------
 const ashTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#9a8a70';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=-1;i<4;i++){const bw=R(70,100),sx=i*85+(j%2)*42+R(-4,4),sy=j*64;const v=R(.88,1.06),t=R(-8,8);x.fillStyle=`rgb(${240*v+t|0},${224*v|0},${190*v-t|0})`;x.fillRect(sx+2,sy+2,bw-4,60);x.fillStyle='rgba(255,252,240,.3)';x.fillRect(sx+4,sy+4,bw-8,6);x.fillStyle='rgba(110,90,60,.2)';x.fillRect(sx+4,sy+52,bw-8,8);}
  for(let i=0;i<1800;i++){x.fillStyle=`rgba(${R(110,190)|0},${R(100,170)|0},${R(70,130)|0},${R(.06,.22)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,3));}for(let i=0;i<40;i++){x.fillStyle=`rgba(${R(90,130)|0},${R(110,140)|0},${R(60,80)|0},${R(.08,.2)})`;x.beginPath();x.arc(rnd()*w,rnd()*h,R(3,12),0,7);x.fill();}},[1,1]);
 const plasT=ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<2500;i++){x.fillStyle=`rgba(${R(150,230)|0},${R(130,210)|0},${R(110,190)|0},${R(.04,.13)})`;x.beginPath();x.arc(rnd()*w,rnd()*h,R(1,6),0,7);x.fill();}const g=x.createLinearGradient(0,h*.7,0,h);g.addColorStop(0,'rgba(120,90,60,0)');g.addColorStop(1,'rgba(120,90,60,.22)');x.fillStyle=g;x.fillRect(0,0,w,h);},[1,1]);
 const paveTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#4a4440';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){const cx=R(0,w),cy=R(0,h),r=R(16,26),n=Math.floor(R(5,8)),v=R(120,175)|0;x.fillStyle=`rgb(${v+6},${v},${v-8})`;x.beginPath();for(let k=0;k<n;k++){const a=k/n*7+R(-.2,.2),rr=r*R(.8,1.1);k?x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):x.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}x.fill();x.fillStyle='rgba(255,250,240,.15)';x.beginPath();x.arc(cx-4,cy-5,r*.45,0,7);x.fill();}},[1,1]);
 // ---------- ground ----------
 const AQC=new THREE.Color();const gcol=(x,z,y,s)=>{const v=Math.abs(xv(x,z));if(y<WL+.05)return 0x5a6a48;if(v<11.5)return nz(x*5,z*5,3)>.2?0x8a8a5a:0x9aa060;
  if(onRoad(x,z)&&y>TOP-1)return 0x9a8a70;if(inTown(x,z))return inForum(x,z)?0xd8ccb0:(nz(x*4,z*4,3)>0?0xb8a078:0xc8ae84);
  if(s>.45)return nz(x*3,z*3,2)>0?0xb89a6a:0xa88a60;if(inVine(x,z))return nz(x*6,z*6,3)>0?0xb88c5c:0xa87e52;if(inOlive(x,z))return nz(x*4,z*4,3)>0?0xbab070:0xa8a868;
  const m=nz(x*1.4,z*1.4,2),k=nz(x*5,z*5,3),r=Math.hypot(x,z);let c0;if(v<40&&y<6)c0=m>0?0x7aac48:0x8cb850;else if(r>150){const ci=Math.floor(x/38)*7.13+Math.floor(z/46)*13.7,f=fr(Math.sin(ci)*91.7);c0=[0x8fa850,0xa6a65a,0xbca862,0x9a8a5e,0x7a9a48,0x96ac58][Math.floor(f*6)];}else c0=m>.4?0xb0ac62:m>-.2?(k>0?0xa2ac5a:0xb0b062):0x92a654;
  AQC.setHex(c0).multiplyScalar(.9+.08*nz(x*.7,z*.7,1.3)+(r>150?.05*Math.sin((x*.6+z*.35)*2.2):.04*k));return AQC.getHex();};
 fT({cz:0,h:hgt,ts:4,tex:TX.grass,col:gcol});
 water(P,40,1120,[0,WL,0],{deep:0x1e5a7a,shal:0x3c8a9a,sky:0x9cc4ea,rs:1.1,amp:.9,glint:1.1});
 // ---------- the aqueduct: 3 tiers of arches + covered channel ----------
 const aq=new Bld(),stM=LM(0xffffff,{map:rep(ashTx,.25,.25)}),stB=LM(0xffffff,{map:ashTx}),capM=LM(0xe8dcc0,{map:rep(ashTx,.5,.5)});
 const spandrel=(cx,ys,yt,w,LL,dep,z)=>{const sh=new THREE.Shape();sh.moveTo(-LL/2,ys);sh.lineTo(-w/2,ys);sh.absarc(0,ys,w/2,PI,0,true);sh.lineTo(LL/2,ys);sh.lineTo(LL/2,yt);sh.lineTo(-LL/2,yt);sh.lineTo(-LL/2,ys);
  aq.a(new THREE.ExtrudeGeometry(sh,{depth:dep,bevelEnabled:false,curveSegments:14}).translate(0,0,-dep/2),stM,[cx,0,z]);
  for(let k=0;k<=12;k++){const a=k/12*PI,r=w/2+.35;for(const s of[-1,1])aq.box(.7,.85,.12,capM,[cx+Math.cos(a)*r,ys+Math.sin(a)*r,z+s*(dep/2+.05)],[0,0,a-PI/2]);}};
 const tier=(yb,yt,LL,w,dep,x0,x1)=>{for(let x=x0;x<x1-.01;x+=LL){const cx=x+LL/2,g=Math.max(hgt(x,AZ-dep/2),hgt(x+LL,AZ+dep/2),hgt(cx,AZ)),ys=yt-1.1-w/2;if(g>yt-.5)continue;
   if(g>ys+w/2-1){aq.a(wb(LL,yt-g+2,dep,4),stB,[cx,(yt+g-2)/2,AZ]);continue;}spandrel(cx,ys,yt,w,LL,dep,AZ);}
  for(let x=x0;x<=x1+.01;x+=LL){const g=Math.min(hgt(x,AZ-dep/2),hgt(x,AZ+dep/2))-2,ys=yt-1.1-w/2;if(g>ys)continue;const pw=LL-w;aq.a(wb(pw,ys-g,dep,4),stB,[x,(ys+g)/2,AZ]);aq.a(wb(pw+.5,.45,dep+.5,4),capM,[x,ys-.2,AZ]);if(yb<1)aq.a(wb(pw+1.4,1.2,dep+1.4,4),stB,[x,hgt(x,AZ)-.2,AZ]);}
  aq.a(wb(x1-x0,.5,dep+.6,4),capM,[(x0+x1)/2,yt+.25,AZ]);};
 tier(0,14,L,10,6.2,X0,X0+NB*L);tier(14.5,24.5,L,10,5.2,X0,X0+NB*L);tier(25,28.6,L/3,2.9,4.4,X0,X0+NB*L);
 const XE=X0+NB*L;aq.a(wb(XE-X0+1,1.9,4.2,4),stB,[(X0+XE+1)/2,29.6+.45,AZ]);for(const s of[-1,1])aq.a(wb(XE-X0+1,.9,.7,4),stB,[(X0+XE+1)/2,31.35,AZ+s*1.75]);
 const SLB=[];for(let x=X0+.6;x<-58;x+=1.25){SLB.push([x,31.85,AZ,1,R(-.02,.02),0xffffff,1,R(-.015,.015)]);}
 scatInk(P,wb(1.18,.28,4.3,2),capM,SLB.length,i=>SLB[i]);
 {const CL=[],MO=[],WE=[];for(let x=X0+.5;x<XE;x+=1.0)for(const s of[-1,1]){CL.push([x+R(-.03,.03),31.9,AZ+s*1.75,1,R(-.015,.015),[0xfff4e0,0xf0e4cc,0xe8dcc0][Math.floor(R(0,3))],1]);if(x<-60)continue;
   if(rnd()<.6)MO.push([x+R(-.4,.4),31.5+R(-.05,.12),AZ+s*1.42,R(.14,.26),R(0,6),[0x4a6a2a,0x5a7a32,0x3e5e26][Math.floor(R(0,3))],R(.6,1)]);
   if(rnd()<.35)MO.push([x+.5+R(-.1,.1),32.0,AZ+s*(1.75+R(-.3,.3)),R(.15,.3),R(0,6),[0x5a7a32,0x6a8a3a][Math.floor(R(0,2))],R(.35,.6)]);
   if(rnd()<.22)WE.push([x+.5,32.0,AZ+s*(1.75+R(-.25,.25)),R(.35,.7),R(0,6),[0x7a9a40,0x8aa848][Math.floor(R(0,2))],1]);}
  scatInk(P,wb(.96,.24,.9,1),capM,CL.length,i=>CL[i]);scat(P,new THREE.IcosahedronGeometry(1,1),LM(0xffffff,{map:TX.leaf,flatShading:true}),MO.length,i=>MO[i],0);scat(P,tuftG,tuftM,WE.length,i=>WE[i],0);
  water(P,XE+59,2.75,[(XE-59)/2,31.42,AZ],{deep:0x1e5e66,shal:0x3e8e86,sky:0xb8dcec,rs:3,amp:.3,glint:1.3});}
 // castellum (water tower) where the channel enters town
 aq.cyl(4.2,4.4,6,stB,[RX+7.5,TOP+3,AZ],null,24);aq.a(new THREE.SphereGeometry(4.4,24,10,0,2*PI,0,PI/2),LM(0xffffff,{map:rep(TXS.roofT,3,2)}),[RX+7.5,TOP+6,AZ],null,[1,.45,1]);for(let k=0;k<8;k++){const a=k/8*2*PI;aq.cyl(.35,.35,5.2,capM,[RX+7.5+Math.cos(a)*4.5,TOP+2.6,AZ+Math.sin(a)*4.5],null,10);}
 aq.done(P,INK1);
 // ---------- Roman road + cypress avenue + cart ----------
 const rd=new Bld(),paveM=LM(0xffffff,{map:rep(paveTx,1,40)}),kerb=LM(0xd8ccb0,{map:rep(ashTx,1,40)});
 const RZ=[-150,150];rd.box(5.2,.25,RZ[1]-RZ[0],paveM,[RX,TOP+.05,0]);for(const s of[-1,1])rd.box(.45,.35,RZ[1]-RZ[0],kerb,[RX+s*2.82,TOP+.1,0]);
 rd.cyl(.35,.4,1.8,capM,[RX-3.6,TOP+.9,-20],null,14);rd.box(1,.3,1,capM,[RX-3.6,TOP+.15,-20]);
 rd.done(P,INK1);
 {const c=new Bld(),cw=GL(0xa0452a,.5,.05),wd=LM(0x9a7048,{map:TX.wood}),ir=GL(0x3a3a40,.4,.7);c.box(1.7,.12,2.9,wd,[0,1,0]);for(const s of[-1,1]){c.box(.1,.55,2.9,cw,[s*.85,1.33,0]);c.box(.06,.08,2.9,GL(0xe8b23a,.3,.5),[s*.88,1.55,0]);}for(const z of[-1.45,1.45])c.box(1.7,.55,.1,cw,[0,1.33,z]);
  for(const s of[-1,1]){c.tor(.78,.07,wd,[s*1,.8,0],[0,PI/2,0]);c.tor(.8,.03,ir,[s*1.04,.8,0],[0,PI/2,0]);for(let k=0;k<8;k++)c.box(.05,1.5,.06,wd,[s*1,.8,0],[k*PI/8,0,0]);c.cyl(.15,.15,.25,wd,[s*1,.8,0],[0,0,PI/2],10);c.box(.1,.1,3.6,wd,[s*.4,.9,2.9],[.12,0,0]);}
  c.cyl(.05,.05,2.2,ir,[0,.8,0],[0,0,PI/2],8);c.box(1,.1,.12,wd,[0,.75,4.6]);
  const amG=new THREE.LatheGeometry([[0,-.35],[.08,-.3],[.24,0],[.27,.35],[.2,.62],[.09,.72],[.09,.86],[0,.86]].map(q=>new THREE.Vector2(...q)),14);for(const[x,z]of[[-.45,-.9],[.05,-.9],[.5,-.9],[-.45,-.1],[.05,-.1],[.5,-.1],[-.2,.7],[.3,.7]])c.a(amG,GL(0xc8643a,.55),[x,1.42,z],[R(-.15,.15),0,R(-.15,.15)]);
  c.box(1.3,.35,.9,LM(0xd8c08a,{map:rep(TX.wood,1,.3)}),[0,1.3,1.1]);const g=c.done(P,INK1);g.position.set(RX+1.3,TOP+.18,-12);g.rotation.y=.05;}
 const cypG=mergeGeometries([paint(new THREE.LatheGeometry([[0,0],[.9,.6],[1.25,2.4],[1.2,5],[.85,7.5],[.4,9.3],[0,10.2]].map(q=>new THREE.Vector2(...q)),10).toNonIndexed(),[1,1,1]),paint(new THREE.CylinderGeometry(.18,.25,1.2,6).translate(0,-.3,0),[.55,.4,.3])]);
 const cypM=LM(0xffffff,{vertexColors:true,map:rep(TX.leaf,2,3)});const CY=[];const cyAt=(x,z,s)=>{if(!clearC(x,z,2.2)||nearCam(x,z))return;const y=hgt(x,z);if(y<.5)return;CY.push([x,y,z,s,R(0,6),[0x4a8a50,0x3e7a46,0x56965a][Math.floor(R(0,3))],R(.9,1.2)]);};
 for(let z=-150;z<150;z+=8.5)for(const s of[-1,1])if(Math.abs(z)>8)cyAt(RX+s*4.6,z+R(-.5,.5),R(.85,1.05));
 for(let i=0;i<380;i++)cyAt(R(-300,320),R(-300,300),R(.8,1.25));for(const[x,z]of[[70,18],[70,28],[82,8],[82,38],[-30,-6],[-34,-4],[18,26],[22,30],[26,-26]])cyAt(x,z,1.1);
 scatInk(P,cypG,cypM,CY.length,i=>CY[i]);
 // ---------- town: terracotta roofs, plaster walls, temple on a podium ----------
 const tw=new Bld(),WALL=[0xf2e6cc,0xeac89a,0xe8b0a0,0xf4ecdc,0xdca878,0xe8d4b0].map(c=>LM(c,{map:plasT})),roofM=LM(0xffffff,{map:rep(TXS.roofT,.33,.33)}),shut=[GL(0x2f6a5a,.5),GL(0x8a3a2a,.5),GL(0x4a5a8a,.5)],dark=LM(0x3a2a20);
 const house=(x,z,w,d,h,ry)=>{const y=Math.min(hgt(x,z),hgt(x+w/2,z+d/2),hgt(x-w/2,z-d/2))-.4,c=Math.cos(ry),s=Math.sin(ry),Pp=(a,hh,dd)=>[x+a*c+dd*s,y+hh,z-a*s+dd*c];
  gable(tw,x,y,z,w,d,h,WALL[Math.floor(R(0,6))],roofM,ry,{win:0,rh:w*.2});const n=Math.max(1,Math.floor(w/2.4));for(let f=0;f<Math.round(h/3);f++)for(let i=0;i<n;i++){const a=-w/2+(i+.5)*w/n;for(const sd of[1,-1]){tw.box(.6,.8,.08,dark,Pp(a,f*3+1.9,sd*(d/2+.03)),[0,ry,0]);tw.box(.32,.85,.06,shut[(i+f)%3],Pp(a-.48,f*3+1.9,sd*(d/2+.05)),[0,ry,0]);}}
  tw.box(1,1.9,.1,LM(0x6a4630,{map:TX.wood}),Pp(0,.95,d/2+.05),[0,ry,0]);};
 for(let i=0;i<120;i++){const x=R(70,148),z=R(-58,60);if(inForum(x-2,z)||inForum(x+2,z)||(x<84&&Math.abs(z-23)<17)||!clearC(x,z,5)||Math.hypot(x-RX-7.5,z)<10)continue;const w=R(6,10),d=R(6,9);let ok=true;for(const q of tw.hs||[])if(Math.abs(q[0]-x)<(q[2]+w)/2+1&&Math.abs(q[1]-z)<(q[3]+d)/2+1)ok=false;if(!ok)continue;(tw.hs=tw.hs||[]).push([x,z,w,d]);house(x,z,w,d,R(4,8),0);if(tw.hs.length>46)break;}
 // forum paving + temple (faces -x, toward the road)
 tw.box(32,.2,32,LM(0xffffff,{map:rep(TXS.pave,6,6)}),[95,TOP+.1,23]);
 const TX0=82,TZ=23,PY=TOP+3,colM=LM(0xfaf4e6,{map:rep(ashTx,.3,.6)}),marb=LM(0xf8f2e4);
 tw.box(12,1,21,LM(0xffffff,{map:rep(TXS.pave,3,5)}),[73,TOP-.25,TZ]);
 tw.a(wb(22,3,13,4),stB,[TX0+5,TOP+1.5,TZ]);tw.a(wb(22.5,.35,13.5,4),capM,[TX0+5,TOP+3.02,TZ]);tw.a(wb(22.5,.45,13.5,4),capM,[TX0+5,TOP+.22,TZ]);
 for(let k=0;k<6;k++)tw.a(wb(1,(k+1)*.5,12.6,4),capM,[TX0-9+k*.5+.25,TOP+(k+1)*.25,TZ]);
 tw.a(wb(12,9,7.6,4),stB,[TX0+10,PY+4.5,TZ]);tw.box(12.4,.4,8,capM,[TX0+10,PY+8.8,TZ]);tw.box(12.3,.35,7.9,capM,[TX0+10,PY+.18,TZ]);
 for(let x=TX0+5.2;x<TX0+16;x+=2.4)for(const s of[-1,1])tw.box(.6,8.4,.2,marb,[x,PY+4.4,TZ+s*3.86]);for(const s of[-1,1])tw.box(.2,8.4,.6,marb,[TX0+3.92,PY+4.4,TZ+s*3.2]);
 tw.box(.25,6.8,4.4,marb,[TX0+3.88,PY+3.4,TZ]);tw.box(.2,6.2,3.6,GL(0x6a4626,.4,.45),[TX0+3.8,PY+3.1,TZ]);tw.box(.06,6,.08,LM(0x2a1a10),[TX0+3.68,PY+3.1,TZ]);
 for(const y of[1.4,3.1,4.8])for(const s of[-1,1])tw.box(.06,.08,1.5,GL(0xe8b23a,.3,.6),[TX0+3.68,PY+y,TZ+s*.9]);
 const cols=[];for(let k=0;k<6;k++)cols.push([TX0-3.8,TZ-5+k*2]);for(let k=1;k<6;k++)for(const s of[-1,1])cols.push([TX0-3.8+k*2.9,TZ+s*5]);
 for(const[x,z]of cols){tw.cyl(.55,.62,.4,marb,[x,PY+.2,z],null,16);tw.cyl(.46,.52,8.2,colM,[x,PY+4.4,z],null,16);tw.tor(.5,.08,marb,[x,PY+.55,z],[PI/2,0,0]);tw.a(new THREE.CylinderGeometry(.75,.48,.6,16),marb,[x,PY+8.8,z]);tw.box(1.3,.3,1.3,marb,[x,PY+9.2,z]);}
 tw.a(wb(19,1.1,12,4),marb,[TX0+5.4,PY+9.9,TZ]);tw.box(19.1,.25,12.1,GL(0xc8643a,.5),[TX0+5.4,PY+9.55,TZ]);
 const trg=LM(0xd2c2a0);for(let z=TZ-5.6;z<TZ+5.7;z+=1.25)tw.box(.08,.65,.42,trg,[TX0-4.14,PY+10.05,z]);for(let x=TX0-3.5;x<TX0+14.6;x+=1.25)for(const s of[-1,1])tw.box(.42,.65,.08,trg,[x,PY+10.05,TZ+s*6.04]);
 {const ps=new THREE.Shape([[-6.3,0],[6.3,0],[0,2.6]].map(q=>new THREE.Vector2(...q)));tw.a(new THREE.ExtrudeGeometry(ps,{depth:19,bevelEnabled:false}),marb,[TX0-4.1,PY+10.4,TZ],[0,PI/2,0]);
  const rs=new THREE.Shape([[-6.7,-.1],[6.7,-.1],[0,2.85],[-6.7,-.1]].map(q=>new THREE.Vector2(...q)));const rg=new THREE.ExtrudeGeometry(rs,{depth:19.6,bevelEnabled:false});tw.a(rg,roofM,[TX0-4.4,PY+10.5,TZ],[0,PI/2,0],[1,1,1]);
  tw.a(new THREE.ShapeGeometry(new THREE.Shape([[-5.3,.32],[5.3,.32],[0,2.12]].map(q=>new THREE.Vector2(...q)))),LM(0x7890ae),[TX0-4.12,PY+10.4,TZ],[0,-PI/2,0]);
  tw.a(new THREE.CircleGeometry(.75,20),GL(0xe8b23a,.3,.6),[TX0-4.15,PY+11.2,TZ],[0,-PI/2,0]);for(const s of[-1,1])tw.a(new THREE.CircleGeometry(.4,14),GL(0xe8b23a,.3,.6),[TX0-4.15,PY+10.85,TZ+s*2.4],[0,-PI/2,0]);
  tw.a(new THREE.ConeGeometry(.5,1.1,4),GL(0xe8b23a,.3,.7),[TX0-4.2,PY+13.4,TZ]);}
 const bronze=GL(0x5a7a6a,.35,.6),statue=(x,y,z,ry,m,k=1)=>{const lx=Math.cos(ry),lz=-Math.sin(ry);tw.a(new THREE.LatheGeometry([[0,0],[.42,0],[.38,.6],[.3,1.2],[.27,1.5],[.2,1.62],[0,1.66]].map(q=>new THREE.Vector2(q[0]*k,q[1]*k)),12),m,[x,y,z],[0,ry,0]);
  tw.sph(.17*k,m,[x,y+1.82*k,z]);tw.box(.13*k,.7*k,.13*k,m,[x+lx*.31*k,y+1.15*k,z+lz*.31*k],[0,ry,0]);tw.box(.13*k,.5*k,.13*k,m,[x-lx*.3*k,y+1.35*k,z-lz*.3*k],[0,ry,.5]);tw.cyl(.03*k,.03*k,2.5*k,m,[x-lx*.42*k,y+1.25*k,z-lz*.42*k],null,6);};
 for(const s of[-1,1]){tw.a(wb(3.4,3.2,1.2,4),stB,[TX0-7.5,TOP+1.6,TZ+s*6.9]);tw.box(3.6,.3,1.4,capM,[TX0-7.5,TOP+3.3,TZ+s*6.9]);tw.box(1,.9,1,marb,[TX0-8.4,TOP+3.9,TZ+s*6.9]);statue(TX0-8.4,TOP+4.35,TZ+s*6.9,-PI/2,bronze);statue(TX0-4.1,PY+10.45,TZ+s*6.1,-PI/2,marb,.8);}
 const potG=new THREE.LatheGeometry([[0,0],[.35,0],[.5,.6],[.56,.75],[.5,.82],[0,.82]].map(q=>new THREE.Vector2(...q)),14),potM=GL(0xc8643a,.55),bushM=LM(0x4e8040,{map:TX.leaf,flatShading:true}),flM=[GL(0xe04a3a,.5),GL(0xf6f0e0,.5),GL(0xc870d8,.5)];
 const pot=(x,z,k=1)=>{const y=TOP+.25;tw.a(potG,potM,[x,y,z],null,[k,k,k]);tw.a(new THREE.IcosahedronGeometry(.62*k,1),bushM,[x,y+1.15*k,z]);for(let q=0;q<5;q++){const a=q*1.3;tw.sph(.1*k,flM[q%3],[x+Math.cos(a)*.5*k,y+1.2*k+R(-.15,.3)*k,z+Math.sin(a)*.5*k]);}};
 for(const s of[-1,1]){pot(TX0-10.2,TZ+s*5.6);pot(TX0-10.2,TZ+s*8.8,.9);pot(TX0-14.5,TZ+s*9.4,1.1);for(let k=0;k<4;k++)pot(TX0-6+k*5.5,TZ+s*8,.8);}
 tw.box(1.7,1.1,1.1,marb,[TX0-15,TOP+.8,TZ]);tw.box(2,.18,1.4,capM,[TX0-15,TOP+1.42,TZ]);tw.box(1.9,.3,1.3,capM,[TX0-15,TOP+.35,TZ]);
 for(const s of[-1,1]){tw.box(2.6,.18,.6,capM,[TX0-12.6,TOP+.72,TZ+s*3.6]);for(const d of[-1,1])tw.box(.3,.45,.5,capM,[TX0-12.6+d*1,TOP+.45,TZ+s*3.6]);}
 const amG=new THREE.LatheGeometry([[0,0],[.08,.02],[.22,.3],[.25,.6],[.16,.9],[.08,1],[.1,1.08],[0,1.08]].map(q=>new THREE.Vector2(...q)),12);
 const stall=(x,z,c1,c2)=>{const y=TOP+.25;for(const a of[-1.4,1.4])for(const d of[-.9,.9])tw.cyl(.06,.06,2.4,LM(0x7a5a3a,{map:TX.wood}),[x+a,y+1.2,z+d],null,6);tw.box(3.1,.08,2.2,LM(0xb08a60,{map:TX.wood}),[x,y+.9,z]);for(let k=0;k<6;k++)tw.box(3.3/6,.06,2.5,GL(k%2?c1:c2,.5),[x-1.65+(k+.5)*3.3/6,y+2.45,z],[.12,0,0]);
  for(let k=0;k<9;k++)tw.sph(.13,[GL(0xe8a030,.4),GL(0x8a2a4a,.4),GL(0x8ab040,.4)][k%3],[x-1.1+(k%5)*.5,y+1.05,z-.5+Math.floor(k/5)*.6]);for(let k=0;k<3;k++)tw.a(amG,GL(0xc8643a,.55),[x+1.9,y,z-.6+k*.55]);};
 stall(TX0-12,TZ+14,0xc8302a,0xf2e6cc);stall(TX0-10,TZ-14,0x2a5a9a,0xf2e6cc);
 tw.cyl(2.4,2.6,.8,stB,[104,TOP+.5,34],null,24);tw.cyl(2.1,2.1,.1,GL(0x3a8ab0,.1,.2),[104,TOP+.85,34],null,24);tw.cyl(.3,.4,2,marb,[104,TOP+1.4,34],null,12);
 tw.done(P,INK1);
 {const fb=new Bld(),FW=[0xf2e6cc,0xeac89a,0xf4ecdc].map(c=>LM(c,{map:plasT})),FC=[];let n=0;for(let i=0;i<400&&n<16;i++){const a=R(0,6.3),r=R(130,330),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(xv(x,z))<20||inTown(x,z)||inVine(x,z)||onRoad(x,z)||!clearC(x,z,9))continue;const e=3,sl=Math.abs(hgt(x+e,z)-hgt(x-e,z))+Math.abs(hgt(x,z+e)-hgt(x,z-e));if(sl>2.4)continue;
   const ry=R(0,3),w=R(7,10),d=R(5,7),y=hgt(x,z)-.6,c=Math.cos(ry),sn=Math.sin(ry);gable(fb,x,y,z,w,d,R(3.6,5),FW[n%3],roofM,ry,{win:0,rh:w*.2});gable(fb,x+c*(w*.5+2),y,z-sn*(w*.5+2),4,d*.8,2.8,FW[(n+1)%3],roofM,ry,{win:0,rh:.9});
   for(const k of[-1,1])fb.box(.6,.8,.08,LM(0x3a2a20),[x+c*k*w*.25+sn*(d/2+.03),y+2.2,z-sn*k*w*.25+c*(d/2+.03)],[0,ry,0]);FC.push([x+c*(-w/2-3)+sn*3,hgt(x,z),z-sn*(-w/2-3)+c*3,1.1,0,0x3e7a46,1],[x+c*(-w/2-3)+sn*6,hgt(x,z),z-sn*(-w/2-3)+c*6,.95,0,0x4a8a50,1]);n++;}
  fb.done(P,INK1);scatInk(P,cypG,cypM,FC.length,i=>FC[i]);}
 // ---------- olive groves, vineyards, river trees ----------
 const olG=(()=>{const t=paint(new THREE.CylinderGeometry(.16,.3,2.2,7).translate(0,1.1,0).rotateZ(.15),[.55,.46,.36]),t2=paint(new THREE.CylinderGeometry(.12,.2,1.6,6).translate(0,.8,0).rotateZ(-.5).translate(.2,1.5,0),[.55,.46,.36]);
  const cs=[[0,2.9,0,1.5],[.9,2.6,.4,1.1],[-.8,2.5,-.3,1.1],[.2,3.4,-.5,1],[-.3,2.7,.8,1]].map(([x,y,z,r])=>paint(new THREE.IcosahedronGeometry(r,1).scale(1,.7,1).translate(x,y,z),[.62+.1*rnd(),.7,.52]));return mergeGeometries([t,t2,...cs]);})();
 const olM=LM(0xffffff,{vertexColors:true,map:rep(TX.leaf,2,2)});const OL=[];
 for(let x=-116;x<-24;x+=6.5)for(let z=-116;z<-12;z+=6.5){const xx=x+R(-.8,.8),zz=z+R(-.8,.8);if(!clearC(xx,zz,3)||nearCam(xx,zz))continue;OL.push([xx,hgt(xx,zz)-.1,zz,R(.85,1.2),R(0,6),[0xc4d0a4,0xb4c494,0xd0d8b0][Math.floor(R(0,3))]]);}
 for(let i=0;i<900;i++){const x=R(150,330),z=R(-200,200);if(!clearC(x,z,3))continue;OL.push([x,hgt(x,z)-.1,z,R(.9,1.3),R(0,6),[0xc4d0a4,0xb4c494][i%2]]);}
 for(let i=0;i<700;i++){const x=R(-320,-120),z=R(-300,300);OL.push([x,hgt(x,z)-.1,z,R(1,1.5),R(0,6),[0xc4d0a4,0xb4c494,0x9ab47e][i%3]]);}
 for(let i=0;i<800;i++){const a=R(0,6.3),r=R(120,380),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(xv(x,z))<16||inTown(x,z)||inVine(x,z)||onRoad(x,z)||!clearC(x,z,3))continue;OL.push([x,hgt(x,z)-.1,z,R(.9,1.3),R(0,6),[0xc4d0a4,0xb4c494,0xa8bc8a][i%3]]);}
 for(let i=0;i<220;i++){const x=R(14,56),z=R(-160,160);if(!clearC(x,z,3)||nearCam(x,z)||Math.abs(z)<7)continue;OL.push([x,hgt(x,z)-.1,z,R(.8,1.15),R(0,6),[0xc4d0a4,0xb4c494][i%2]]);}
 scatInk(P,olG,olM,OL.length,i=>OL[i]);
 {const HG=[];for(let i=-10;i<=10;i++)for(let j=-9;j<=9;j++)for(const ax of[0,1]){if(fr(Math.sin(i*12.9+j*78.2+ax*3.3)*4375.5)>.45)continue;const x0=i*38,z0=j*46,len=ax?38:46;for(let q=0;q<len;q+=3.2){const x=ax?x0+q:x0,z=ax?z0:z0+q,r=Math.hypot(x,z);if(r<150||r>420||Math.abs(xv(x,z))<14||inTown(x,z)||onRoad(x,z)||inVine(x,z)||!clearC(x,z,3))continue;HG.push([x+R(-.6,.6),hgt(x,z)-.2,z+R(-.6,.6),R(1.1,1.7),R(0,6),[0x4a7a38,0x5a8a40,0x3e6e34][Math.floor(R(0,3))],R(.7,.95)]);}}
  scatInk(P,new THREE.IcosahedronGeometry(1,1),LM(0xffffff,{map:rep(TX.leaf,1,1),flatShading:true}),HG.length,i=>HG[i]);}
 const vnG=mergeGeometries([paint(new THREE.IcosahedronGeometry(.55,1).scale(1.3,.8,.7).translate(0,1.05,0),[.42,.62,.26]),paint(new THREE.CylinderGeometry(.04,.05,1.5,5).translate(.7,.75,0),[.5,.38,.26])]);
 const VN=[],GR=[];for(let z=14;z<110;z+=2.6)for(let x=-110;x<-28;x+=1.25){const xx=x+R(-.1,.1),zz=z+R(-.12,.12);if(!clearC(xx,zz,1.2)||nearCam(xx,zz))continue;const y=hgt(xx,zz);VN.push([xx,y,zz,R(.85,1.15),R(-.1,.1),[0x6a9a42,0x5a8a3a,0x7aa84a][Math.floor(R(0,3))]]);if(rnd()<.6)GR.push([xx+R(-.4,.4),y+R(.75,.95),zz+R(-.3,.3)*0+(rnd()<.5?.38:-.38),R(.8,1.2),0,[0x5a2a5a,0x6a3a6a,0x7a4a2a][Math.floor(R(0,3))]]);}
 scatInk(P,vnG,swayM({vertexColors:true,map:rep(TX.leaf,1,1)}),VN.length,i=>VN[i]);scat(P,new THREE.IcosahedronGeometry(.1,1).scale(1,1.4,1),LM(0xffffff),GR.length,i=>GR[i],0);
 trees(P,Array.from({length:120},()=>{const z=R(-400,400),s=rnd()<.5?1:-1,x=6*Math.sin(z*.012)+s*R(12,22);if(!clearC(x,z,4)||nearCam(x,z))return null;return[x,hgt(x,z)-.2,z,R(.9,1.4),R(0,6),[0x5a8a3a,0x6a9a42,0x4a7a32][Math.floor(R(0,3))]];}).filter(Boolean));
 // reeds + river stones + meadow
 const RD=[];for(let i=0;i<2600;i++){const z=R(-300,300),s=rnd()<.5?1:-1,x=6*Math.sin(z*.012)+s*R(6.5,9),y=hgt(x,z);if(y<WL-.3||nearCam(x,z)||!clearC(x,z,.8))continue;RD.push([x,y,z,R(.7,1.3),R(0,6),[0x6aa040,0x88b050,0x5a9038][i%3],1,R(-.15,.15),R(-.15,.15)]);}
 scat(P,new THREE.CylinderGeometry(.012,.03,1.6,4).translate(0,.8,0),swayM({}),RD.length,i=>RD[i],0);
 scatInk(P,rockG[0],rockM,140,()=>{const z=R(-80,80),s=rnd()<.5?1:-1,x=6*Math.sin(z*.012)+s*R(4,9);if(!clearC(x,z,1.2))return null;return[x,hgt(x,z),z,R(.3,.8),R(0,6),[0xd8d0c0,0xc8c0b0][i2()],R(.6,.9)];});
 function i2(){return rnd()<.5?0:1;}
 grass(P,26000,[-130,60,-120,120],hgt,()=>[0x9ab050,0xb8b460,0x88a848,0xc8bc70][Math.floor(R(0,4))],{skip:(x,z)=>nearCam(x,z)||Math.abs(xv(x,z))<5||inVine(x,z)&&rnd()<.7||inTown(x,z)||onRoad(x,z)&&hgt(x,z)>TOP-1});
 grass(P,6000,[60,150,-60,62],hgt,()=>[0xa8a858,0xb8b464][Math.floor(R(0,2))],{skip:(x,z)=>nearCam(x,z)||onRoad(x,z)||inForum(x,z)});
 scat(P,flowerG,flowerM,4000,()=>{const x=R(-120,60),z=R(-120,120);if(nearCam(x,z)||Math.abs(xv(x,z))<6||inVine(x,z)||inOlive(x,z)&&rnd()<.5)return null;return[x,hgt(x,z),z,R(.9,1.5),0,[0xffd24a,0xffffff,0xe04a3a,0xc890ff,0xffe08a][Math.floor(R(0,5))]];},0);
 // ---------- foreground near every ground cam ----------
 {const A=[],B=[],C=[],D=[];for(const[k,c]of Object.entries(cams)){if(k==='skyWide'||k==='channelTop')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],dx=l[0]-p[0],dz=l[2]-p[2],LL=Math.hypot(dx,dz)||1,fx=dx/LL,fz=dz/LL,top=k==='channelTop',gy=top?31.99:hgt(p[0],p[2]),h=Math.max(.7,p[1]-gy);if(h>6)continue;
  for(const m of[1.15,1.5,2,2.7,3.5])for(const sd of[-1,1]){const d=h/.42*m,lat=sd*d*R(.12,.3),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat;if(top&&Math.abs(z)>1.9)continue;if(onRoad(x,z)&&Math.abs(x-RX)<2.4&&!top)continue;if(k==='templePush'&&Math.abs(z-23)<1.5)continue;const y=top?31.99:hgt(x,z),sc=d*.06;if(!top&&y<WL+.1)continue;
   for(let q=0;q<(top?4:9);q++)A.push([x+R(-1,1)*sc*(top?2:7),y,z+R(-1,1)*sc*(top?2:7),R(.5,1)*cl(d*.45,.3,1.3),R(0,6.3),[0x9ab050,0xb8b460,0x88a848,0xc8bc70][q%4],R(1,1.4)]);
   for(let q=0;q<5;q++)B.push([x+R(-1,1)*sc*(top?2:6),y-.08,z+R(-1,1)*sc*(top?2:6),R(1,1.6),0,[0xffd24a,0xffffff,0xe04a3a,0xc890ff][q%4]]);
   if(rnd()<.45)C.push([x+R(-.5,.5),y-.06,z+R(-.5,.5),sc*R(1.2,2.2),R(0,6),[0xe0d4bc,0xd0c4a8][Math.floor(R(0,2))],R(.5,.8)]);if(m>1.4&&rnd()<.4&&!top)D.push([x,y,z,R(.8,1.2),R(0,6),0xc8643a]);}}}
  scat(P,tuftG,tuftM,A.length,i=>A[i],0);scat(P,flowerG,flowerM,B.length,i=>B[i],0);if(C.length)scatInk(P,rockG[1],rockM,C.length,i=>C[i]);
  if(D.length)scatInk(P,new THREE.LatheGeometry([[0,0],[.16,.02],[.26,.25],[.22,.5],[.12,.6],[.14,.66],[0,.66]].map(q=>new THREE.Vector2(...q)),12),GL(0xffffff,.55),D.length,i=>D[i]);}
 {const A=[],B=[],C=[],D=[];for(const j of[0,1]){const p=cams.pierLow[j],l=cams.pierLow[j+2],dx=l[0]-p[0],dz=l[2]-p[2],LL=Math.hypot(dx,dz),fx=dx/LL,fz=dz/LL;
   for(let i=0;i<170;i++){const d=R(1.3,6.5),lat=R(-.55,.55)*d,x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat,y=hgt(x,z);if(y<WL+.2)continue;const q=rnd();
    if(q<.68)A.push([x,y,z,R(1.1,2)*cl(d*.4,.5,1.2),R(0,6.3),[0x9ab050,0xb8b460,0x88a848,0x7aa040][i%4],R(1,1.5)]);else if(q<.93)B.push([x,y-.06,z,R(1.3,2),0,[0xffd24a,0xffffff,0xe04a3a,0xc890ff][i%4]]);else C.push([x,y-.05,z,R(.25,.5),R(0,6),0xd8ccb8,R(.5,.8)]);}
   for(const[dd,ll]of[[3.4,-1.4],[3.9,-.7]]){const x=p[0]+fx*dd-fz*ll,z=p[2]+fz*dd+fx*ll;D.push([x,hgt(x,z)-.04,z,R(1,1.2),R(0,6),0xc8643a]);}}
  scat(P,tuftG,tuftM,A.length,i=>A[i],0);scat(P,flowerG,flowerM,B.length,i=>B[i],0);scatInk(P,rockG[1],rockM,C.length,i=>C[i]);
  scatInk(P,new THREE.LatheGeometry([[0,0],[.16,.02],[.26,.25],[.22,.5],[.12,.6],[.14,.66],[0,.66]].map(q=>new THREE.Vector2(...q)),12),GL(0xffffff,.55),D.length,i=>D[i]);}
 // ---------- life ----------
 const swal=birds(P,14,[0,0,0],50,24,0x2a2a3a,1.1),kites=birds(P,4,[-40,0,-30],60,48,0x3a3030,1.6);
 const smk=[smoke(P,[110,TOP+9,-30],{c:0xe8e8ee,op:.3,size:.9,rise:1.6,spread:.4,drift:[.4,.1],n:10}),smoke(P,[130,TOP+8,40],{c:0xe8e8ee,op:.28,size:.9,rise:1.6,spread:.4,drift:[.4,.1],n:10})];
 S.tick=t=>{swayU.value=t;swal(t);kites(t);smk.forEach(f=>f(t));};
 S.spots={pierFoot:[-12,hgt(-12,4),4],riverBank:[4,hgt(4,30),30],channelTop:[20,31.99,0],road:[RX,TOP+.18,-20],cart:[RX-1,TOP+.18,-12],templeSteps:[TX0-10,TOP+.1,TZ],forum:[95,TOP+.2,30],vineyard:[-70,hgt(-70,41.3),41.3],oliveGrove:[-60,hgt(-60,-50),-50]};
 S.cams=cams;
 S.orbit={c:[0,16,0],r:95,h:34};
});
