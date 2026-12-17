// ===== TENGGER: desert railway variant of the dunes set (work/sets/dunes.js) for the straw-checkerboard Short (Dec 17).
// Same sky, sand texture, desert grass, blowing sand streamers and birds as 'dunes'; the coast camp is replaced by a railway on a low
// embankment running along x (z=0) straight through rolling dunes, a gentle "grid zone" on both sides (where the straw squares go),
// one tall dune on the south side that creeps onto the line, telegraph poles, a far river (the Yellow River) to the south.
defSet('tengger',{title:'Desert Line',desc:'Sunny windy desert: golden rolling dunes, a railway on a low embankment, telegraph poles, a tall dune creeping toward the line, blowing sand, a far river.',
 pal:['#e8c27a sand gold','#f2d25a straw yellow','#2a78e0 sky blue','#1f6e3c engine green'],
 mood:{sun:0xfff0d4,si:2.8,sd:[-.45,.6,.5],h:1.5,hc:0xbfe2ff,hg:0xf0d6a0,fog:0xd8e8f2,fn:120,ff:620,tint:[1.02,1,.97],css:'saturate(1.1) contrast(1.08) brightness(1.03)',warm:'rgba(255,190,110,.1)',leak:.45,rays:.35},
 sky:{top:0x2a78e0,mid:0x72b8f0,hor:0xe2eef4,sun:[-.45,.6,.5],sunC:0xfff4dc,sunSize:-1,glow:.6,cl:{cover:.4,cover2:.28,speed:3.2,scale:1.1,c:0xffffff,shade:0xb4c6dc,soft:.18},
  ranges:[{c:0xc9b28c,h:14,r:600,rough:.5},{c:0xb0bccb,h:24,r:680,rough:.4},{c:0xeef2f8,h:40,r:760,rough:.6}]},
 weather:'sand',wx:{n:1600,s:.04,op:.35,wind:-9,c:0xfff0cc}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const cm=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),cl(t)).getHex();
 const BY=1.0,RIVZ=-150;
 // crescent-ish dune field: ridges across the wind, with soft noise
 const dune=(x,z)=>{const r=Math.pow(.5+.5*Math.sin(x*.06+z*.035+2.2*nz(x*.012,z*.012,1)),2.2);return r*(7+6*nz(x*.03+3,z*.03,1))+1.2*nz(x*.15,z*.15,2);};
 // grid zone: gentle swells beside the line (|z| 4..60, |x|<220)
 const soft=(x,z)=>1.2+1.1*Math.sin(x*.11+z*.05)*Math.cos(z*.13+x*.02)+.5*nz(x*.2,z*.2,2);
 const BIG=[44,-26];
 const hgt=(x,z)=>{const az=Math.abs(z);const wGrid=ss(230,260,Math.abs(x))+ss(58,80,az);let y=lerp(soft(x,z),dune(x,z)+1,wGrid);
  y+=15*Math.exp(-((x-BIG[0])**2/420+(z-BIG[1])**2/260));                       // the tall creeping dune (south side)
  y+=S.drift?0:0;
  const bed=ss(2.4,6.5,az);y=lerp(BY,lerp(BY+.3,y,ss(3,13,az)),bed);                                       // embankment
  return y;};
 S.h=hgt;S.BY=BY;
 const sandTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#fbf3e2';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=['rgba(200,150,80,.16)','rgba(255,250,230,.35)','rgba(170,120,70,.1)'][i%3];x.fillRect(rnd()*w,rnd()*h,1.5,1.5);}
  for(let k=0;k<22;k++){const x0=k*w/22;x.strokeStyle='rgba(205,155,90,.26)';x.lineWidth=2.2;x.beginPath();for(let y=0;y<=h;y+=8){const xx=x0+3*Math.sin(y*.05+k)+2*Math.sin(y*.13+k*2);y?x.lineTo(xx,y):x.moveTo(xx,y);}x.stroke();
   x.strokeStyle='rgba(255,250,232,.35)';x.lineWidth=1.4;x.beginPath();for(let y=0;y<=h;y+=8){const xx=x0+4+3*Math.sin(y*.05+k)+2*Math.sin(y*.13+k*2);y?x.lineTo(xx,y):x.moveTo(xx,y);}x.stroke();}});
 const streakTx=ctex(256,32,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.3,'rgba(255,255,255,.8)');g.addColorStop(.7,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.globalCompositeOperation='destination-in';const v=x.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.5,'rgba(0,0,0,1)');v.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=v;x.fillRect(0,0,w,h);});
 // ---------- ground (dense near the line, stretched far) ----------
 const gcol=(x,z,y,s)=>{if(z<RIVZ+30&&y<.2)return cm(0xc8b070,0x8aa060,(.2-y)*.5);const n=nz(x*2.2,z*2.2,3),cr=ss(3,14,y);let c=cm(0xe6c48c,0xfae6bc,cr*.75+.25*n);if(s>.08)c=cm(c,0xd09660,(s-.08)*2.6);
  if(Math.abs(z)<3.2)c=cm(c,0xc8b498,ss(3.2,2.2,Math.abs(z)));return c;};
 {const n=420,A=620,kk=8,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+kk*u*u*u)/(1+kk);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i)),z=f(p.getZ(i));p.setXYZ(i,x,hgt(x,z),z);uv.setXY(i,x/3,z/3);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(gcol(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.95+.1*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));S.sandTx=sandTx;const t=sandTx.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;S.ground=m;}
 // ---------- railway: ballast bed, sleepers, rails ----------
 const steelM=GL(0xb8bcc4,.25,.85),sleeperM=LM(0xffffff,{map:TX.wood}),bal=LM(0xcfc0a8,{map:rep(TX.ballast||TX.stone,1,1)});
 {const pos=[],uv=[],idx=[];const prof=[[-2.2,-.25],[-1.4,.12],[1.4,.12],[2.2,-.25]],N=800,X0=-600,X1=600;for(let i=0;i<=N;i++){const x=lerp(X0,X1,i/N);for(let q=0;q<4;q++){pos.push(x,BY+prof[q][1],prof[q][0]);uv.push(q/3*1.3,x/2.6);}if(i)for(let q=0;q<3;q++){const a=(i-1)*4+q,b=i*4+q;idx.push(a,a+1,b,a+1,b+1,b);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=add(P,g,bal);m.castShadow=false;}
 const SL=[];for(let x=-600;x<=600;x+=.72)SL.push([x,BY+.18,0,1,PI/2+R(-.02,.02),[0x6a5242,0x5a4636,0x76604a][Math.floor(R(0,3))],1]);
 scat(P,new THREE.BoxGeometry(2.5,.14,.26),sleeperM,SL.length,i=>SL[i]);
 const railG=mergeGeometries([new THREE.BoxGeometry(.075,.05,1).translate(0,.055,0),new THREE.BoxGeometry(.03,.09,1),new THREE.BoxGeometry(.14,.025,1).translate(0,-.06,0)]).rotateY(PI/2);
 const RL=[];for(let x=-600;x<600;x+=40)for(const s of[-.72,.72])RL.push([x+20,BY+.33,s,1,0,0xffffff,1]);
 {const g=railG.clone().scale(40.02,1,1);scatInk(P,g,steelM,RL.length,i=>RL[i]);}
 S.railTop=BY+.42;
 // ---------- telegraph poles + wires (south side) ----------
 const PZ=-5.2,poles=[];for(let x=-560;x<=560;x+=36)poles.push(x);
 {const b=new Bld(),pw=LM(0x8a6a48,{map:TX.wood}),ins=GL(0x6fa8c8,.2,.1);for(const x of poles){const y=hgt(x,PZ);b.cyl(.11,.14,7.5,pw,[x,y+3.7,PZ],null,8);b.box(.12,.12,1.6,pw,[x,y+7.1,PZ]);for(const s of[-.6,.6])b.cyl(.05,.05,.16,ins,[x,y+7.25,PZ+s],null,6);}b.done(P,INK1);
  const wm=LM(0x2a2624),wires=[];for(let i=0;i<poles.length-1;i++)for(const s of[-.6,.6]){const x0=poles[i],x1=poles[i+1],y0=hgt(x0,PZ)+7.32,y1=hgt(x1,PZ)+7.32;const pts=[];for(let q=0;q<=8;q++){const u=q/8;pts.push(new THREE.Vector3(lerp(x0,x1,u),lerp(y0,y1,u)-Math.sin(u*PI)*.55,PZ+s));}
   const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),8,.012,4),wm);m.castShadow=false;P.add(m);}}
 // ---------- desert grass (sparse, swaying) ----------
 const swayU={value:0};const swayM=o=>{const m=LM(0xffffff,o);m.onBeforeCompile=sh=>{sh.uniforms.ft=swayU;sh.vertexShader='uniform float ft;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;\n#else\nvec3 ip=vec3(0.);\n#endif\nfloat hh=max(position.y,0.);float sw=pow(hh,1.4)*(.14+.08*sin(ft*2.3+ip.x*.22+ip.z*.15));transformed.x-=sw;transformed.y-=sw*sw*.35;');};return m;};
 const oatG=k=>{const pos=[],col=[],nor=[];const T=(a,b,c,ca,cb,cc)=>{pos.push(...a,...b,...c);col.push(...ca,...cb,...cc);nor.push(0,1,0,0,1,0,0,1,0);};const C0=[.5,.48,.26],C1=[.78,.74,.42],C2=[1.08,1,.66];
  for(let i=0;i<10+k*2;i++){const a=R(0,6.28),r=R(0,.12),x=Math.cos(a)*r,z=Math.sin(a)*r,h=R(.35,.8),w=.028,lx=Math.cos(a)*R(.12,.4),lz=Math.sin(a)*R(.12,.4),mx=x+lx*.3,mz=z+lz*.3,mh=h*.55,sa=Math.sin(a);
   T([x-w*sa,0,z+w*Math.cos(a)],[x+w*sa,0,z-w*Math.cos(a)],[mx,mh,mz],C0,C0,C1);T([mx-w*.7*sa,mh,mz+w*.7*Math.cos(a)],[mx+w*.7*sa,mh,mz-w*.7*Math.cos(a)],[x+lx,h,z+lz],C1,C1,C2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g;};
 const oatM=swayM({vertexColors:true,side:THREE.DoubleSide});
 {const L=[];for(let i=0;i<9000;i++){const x=R(-260,260),z=R(-90,120);if(Math.abs(z)<4.5)continue;const y=hgt(x,z);if(rnd()<.55)continue;if(nz(x*.5,z*.5,2)<0)continue;L.push([x,y-.03,z,R(.7,1.3),R(0,6),[0xffffff,0xf0e8d0,0xe8e0c0][i%3],R(.8,1.2)]);}
  S.oats=scat(P,oatG(1),oatM,L.length,i=>L[i],0);}
 scatInk(P,rockG[2],rockM,160,()=>{const x=R(-200,200),z=R(-60,80);if(Math.abs(z)<4)return null;return[x,hgt(x,z)-.03,z,R(.05,.18),R(0,6),[0xc8b8a0,0xa89880,0xd8c8b0][Math.floor(R(0,3))],R(.5,.8)];});
 // wild desert shrubs (outside the straw-grid zone) for colour
 {const g=mergeGeometries([new THREE.IcosahedronGeometry(.4,1).translate(0,.3,0),new THREE.IcosahedronGeometry(.3,1).translate(.3,.2,.1),new THREE.IcosahedronGeometry(.28,1).translate(-.25,.2,-.1)]);const L=[];
  for(let i=0;i<5000;i++){const x=R(-320,320),z=R(-140,160);if(Math.abs(z)<6||(Math.abs(x)<104&&Math.abs(z)<50))continue;if(nz(x*.08,z*.08,1)<-.1)continue;L.push([x,hgt(x,z)-.05,z,R(.7,1.6),R(0,6),[0x7a9a40,0x8aa848,0x6a8a3a,0x9aaa58][i%4],R(.7,1.1)]);}
  scat(P,g,LM(0xffffff,{flatShading:true}),L.length,i=>L[i]);}
 // ---------- life: birds, blowing sand streamers ----------
 const flock=birds(P,9,[0,0,10],50,16,0x585c64,1.3),flock2=birds(P,6,[60,0,-30],40,20,0x4a4e56,1.2);
 const STR=[];for(let i=0;i<120;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:streakTx,color:0xfff2d6,transparent:true,depthWrite:false,opacity:.3,fog:true}));const big=i<30;s.u=[R(-80,80),R(-40,60),R(5,11),R(0,1),big?R(8,16):R(3,8),big?R(.7,1.6):R(.15,.45),R(.25,.55)];P.add(s);STR.push(s);}
 S.windK=1;S.STR=STR;
 S.tick=t=>{swayU.value=t*S.windK;flock(t);flock2(t);
  for(const s of STR){const u=s.u,L=160,w=fr((u[3]*L+t*u[2]*S.windK)/L),x=S.camX+80-w*L,z=S.camZ+u[1];s.position.set(x,hgt(x,z)+u[5]*.6+.1,z);s.scale.set(u[4]*(.6+.4*S.windK),u[5],1);s.material.opacity=Math.min(.9,u[6]*.6*S.windK)*Math.sin(w*PI);}};
 S.camX=0;S.camZ=0;
 S.spots={line:[0,BY,0],north:[0,hgt(0,10),10],south:[0,hgt(0,-10),-10],dune:[BIG[0],hgt(BIG[0],BIG[1]),BIG[1]]};
 S.cams={lineLow:[[-20,BY+1.2,-6],[-8,BY+1.2,-6],[10,BY+1.5,0],[20,BY+1.5,0],42,14],highWide:[[-60,60,-80],[-30,70,-80],[0,0,20],[20,0,20],46,8]};
 S.orbit={c:[0,2,0],r:40,h:20};
});
