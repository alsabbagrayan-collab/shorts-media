// ===== POLAR: polar night on the sea ice. Green-violet aurora curtains, stars, a low moon; a wooden expedition ship frozen into pack ice with glowing portholes,
// pressure ridges, tall icebergs with blue-glowing cracks, a camp tent glowing orange, sled and husky team, crates, pennants, penguins by a frozen lead, drifting snow.
defSet('polar',{title:'Polar Night',desc:'Polar night on the sea ice: rippling green-violet aurora and a low moon over a wooden expedition ship frozen into the pack, glowing portholes and lanterns, pressure ridges, tall icebergs with blue-lit cracks, a warm orange camp tent, sled and husky team, crates and pennants, penguins by a frozen lead, drifting snow.',
 pal:['#0b1d44 polar navy','#5cf2a8 aurora green','#a46bff aurora violet','#e6f2ff moonlit ice','#ff9a3c lamp orange'],
 mood:{sun:0xc8d4ff,si:1.6,sd:[.84,.4,-.48],h:1.3,hc:0x9cc6ea,hg:0x55649e,fog:0x1d4270,fn:70,ff:560,tint:[.97,1.02,1.06],ink:.85,css:'saturate(1.15) contrast(1.1) brightness(1.08)',warm:'rgba(90,255,190,.05)',leak:0,rays:0},
 sky:{top:0x020720,mid:0x0b2152,hor:0x23527c,sun:[0,-.7,.3],sunC:0x000000,glow:0,moon:[.837,.259,-.483],moonC:0xd8cfb8,stars:1,
  cl:{cover:.14,cover2:.2,speed:.6,scale:.9,c:0x3f5f92,shade:0x0a1534,soft:.26},
  ranges:[{c:0x2c4c80,h:48,r:665,rough:1.3,snow:.75,snowC:0x9ec4ea},{c:0x1e3a6a,h:20,r:595,rough:.6,snow:.95,snowC:0x86aed8}]},
 weather:'snow',wx:{n:2000,s:.065,fall:.5,sway:.9,wind:1.2,op:.85}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const V3=THREE.Vector3,UP=new V3(0,1,0);
 // ---------- layout ----------
 const SHY=2.5,SHL=34,SHB=8.6;                    // ship deck height above the ice, length (along x), beam
 const TENT=[-8,17],TENT2=[-13.5,20.5],SLED=[3.2,17];
 const leadZ=x=>-31+7*Math.sin(x*.021+.5)+3*Math.sin(x*.063),leadD=(x,z)=>Math.abs(z-leadZ(x));
 const hullF=zn=>zn>0?Math.pow(1-Math.min(zn,1),.75)*.98+.02:1-.25*Math.pow(Math.min(-zn,1),3);
 const hullHW=x=>SHB/2*hullF(x/(SHL/2));          // half-beam at world x
 const shipE=(x,z)=>Math.hypot(x/(SHL/2+.6),z/(SHB/2+.4));
 const POLY=[72,-74];
 const hgt=(x,z)=>{const r=Math.hypot(x,z);let y=.18+.16*nz(x*2.2,z*2.2,2)+.07*Math.sin(x*1.3+z*.4)*Math.sin(z*1.1-x*.3)+ss(60,300,r)*1.4*nz(x*.5,z*.5,1);
  const e=shipE(x,z);y+=.75*Math.exp(-Math.pow((e-1.05)*3.2,2));if(e<1)y=Math.max(y,.6);
  y=lerp(y,-.6,ss(6.2,4.4,leadD(x,z)));y=lerp(y,-.6,ss(26,20,Math.hypot(x-POLY[0],(z-POLY[1])*1.3)));return y;};
 // ---------- cameras first (props keep clear) ----------
 const gy=(x,z)=>Math.max(hgt(x,z),0);
 const cams={
  iceLow:[[22,gy(22,9)+.55,9],[19,gy(19,8.2)+.6,8.2],[6,6,0],[2,8,-2],46,16],
  dogGlide:[[17,gy(17,20.8)+.9,20.8],[8.5,gy(8.5,20.8)+.9,20.8],[14,.7,17],[6,.8,17],42,16],
  tentPush:[[1,gy(1,29)+1.3,29],[-3,gy(-3,25)+1.25,25],[-8,1.6,16.5],[-8.4,1.6,16.8],44,14],
  mastCrane:[[11,gy(11,13)+1.5,13],[9,21,14],[0,6,0],[-2,24,-14],46,10],
  bergGlide:[[20,gy(20,-11)+1.9,-11],[27,gy(27,-14)+2.1,-14],[150,16,-110],[150,20,-110],44,12],
  highWide:[[-70,38,62],[-50,44,48],[0,2,0],[4,2,-4],46,8],
  campWalk:[[-23,gy(-23,27)+1.65,27],[-18,gy(-18,21)+1.7,21],[-4,2.5,4],[-1,3.6,1],44,13],
  deckView:[[-8,SHY+2.6,-.6],[-8,SHY+2.7,-2.7],[-12,3,-60],[-16,7,-70],46,12]};
 const KEEP=[];for(const[nm,c]of Object.entries(cams))if(c[0][1]<10&&nm!=='deckView')for(let u=0;u<=1.001;u+=.25){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,70);KEEP.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const clearC=(x,z,r=3)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 const inCamp=(x,z)=>Math.hypot(x-TENT[0],z-TENT[1])<4||Math.hypot(x-TENT2[0],z-TENT2[1])<3.2||(x>.5&&x<17&&z>14.8&&z<19.4)||(x>-5&&x<-1&&z>3.5&&z<11)||(x>-12&&x<-1&&z>9&&z<15&&Math.abs((z-9)-(x+1)*-.6)<1.4);
 const keepOut=(x,z)=>shipE(x,z)<1.12||inCamp(x,z);
 // ---------- textures ----------
 const snowTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#f2f7ff';x.fillRect(0,0,w,h);for(let i=0;i<1800;i++){x.fillStyle=`rgba(${R(150,200)|0},${R(175,215)|0},${R(215,245)|0},${R(.05,.18)})`;x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(2,9),R(1,3),.5,0,7);x.fill();}
  for(let i=0;i<500;i++){x.fillStyle=`rgba(255,255,255,${R(.4,.9)})`;x.fillRect(rnd()*w,rnd()*h,1.5,1.5);}},[1,1]);
 const canvasTx=ctex(128,128,(x,w,h)=>{x.fillStyle='#e8a050';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle='rgba(120,50,10,.25)';x.fillRect(0,i*16+14,w,2);}for(let i=0;i<300;i++){x.fillStyle=`rgba(255,230,170,${R(.05,.2)})`;x.fillRect(rnd()*w,rnd()*h,R(1,4),1);}},[1,1]);
 const crackTx=ctex(512,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.lineCap='round';for(let i=0;i<34;i++){let a=rnd()*w,b=rnd()*h*.3+h*.1;const pts=[[a,b]];const n=6+R(0,8)|0;for(let k=0;k<n;k++){a+=R(-16,16);b+=R(12,40);pts.push([a,b]);}
   for(const[lw,col]of[[9,'rgba(40,140,255,.25)'],[4,'rgba(90,200,255,.6)'],[1.6,'rgba(220,250,255,1)']]){x.strokeStyle=col;x.lineWidth=lw*(.6+rnd()*.6);x.beginPath();pts.forEach(([p,q],k)=>k?x.lineTo(p,q):x.moveTo(p,q));x.stroke();}}},[3,2]);
 // ---------- ground: dense near, sparse far (to the horizon) ----------
 const gcol=(x,z,y,s)=>{if(y<-.2)return 0x3a6a9a;const ld=Math.min(leadD(x,z),Math.hypot(x-POLY[0],(z-POLY[1])*1.3)-14);if(ld<6.8)return nz(x*6,z*6,3)>0?0xbfe0f8:0xa8d2f2;
  const m=nz(x*1.7,z*1.7,2),m2=nz(x*6,z*6+20,3);const r=Math.hypot(x,z);if(r>220)return m>0?0xd8e8fa:0xc6dcf4;return m>.45?(m2>0?0xf6faff:0xeaf3ff):m>-.4?(m2>.3?0xdce9fb:0xe6f0fd):0xd0e2f8;};
 {const n=360,A=560,k3=7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k3*u*u*u)/(1+k3);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i)),z=f(p.getZ(i));p.setXYZ(i,x,hgt(x,z),z);uv.setXY(i,x/5,z/5);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(gcol(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.95+.1*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=snowTx.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;}
 // black new ice in the leads: mirror-smooth, reflects the aurora green
 water(P,1400,1400,[0,-.05,0],{deep:0x081634,shal:0x10285a,sky:0x2a9a90,rs:.35,amp:.12,glint:1.3});
 // pancake ice and floes drifting in the leads
 {const L=[];for(let i=0;i<3200;i++){let x,z;if(i<2600){x=R(-220,220);z=leadZ(x)+R(-4.6,4.6);}else{const a=R(0,2*PI),r=Math.sqrt(rnd())*20;x=POLY[0]+Math.cos(a)*r;z=POLY[1]+Math.sin(a)*r/1.3;}if(hgt(x,z)>-.25)continue;const big=rnd()<.12;L.push([x,-.02,z,big?R(1.4,3):R(.25,1.1),R(0,6),[0xe8f4ff,0xcfe6fa,0xb8daf6,0xf4f9ff][Math.floor(R(0,4))],big?1.6:1]);}
  scatInk(P,new THREE.CylinderGeometry(1,1,.09,9),LM(0xffffff,{map:snowTx}),L.length,i=>L[i]);}
 // ---------- AURORA: additive curtains with moving rays and folds ----------
 const auroraU=[];
 const curtain=(a0,a1,r,y0,H,ph,c1,c2,I)=>{const N=180,M=5,pos=[],uvs=[],idx=[];for(let i=0;i<=N;i++){const u=i/N,a=a0+(a1-a0)*u,rr=r+Math.sin(u*9+ph)*26+Math.sin(u*23+ph*2)*8;for(let j=0;j<=M;j++){const v=j/M;pos.push(Math.sin(a)*rr,y0+v*H+Math.sin(u*5+ph)*16+Math.sin(u*14-ph)*5,Math.cos(a)*rr);uvs.push(u,v);}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const q=i*(M+1)+j;idx.push(q,q+M+1,q+1,q+1,q+M+1,q+M+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);
  const u={t:{value:0},ph:{value:ph},c1:{value:hx(c1)},c2:{value:hx(c2)},I:{value:I}};auroraU.push(u);
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false,
   vertexShader:`uniform float t,ph;varying vec2 vu;void main(){vu=uv;vec3 p=position;float w=sin(uv.x*25.+t*.35+ph)*11.+sin(uv.x*61.-t*.6)*4.;p.xz+=normalize(p.xz)*w*(.6+uv.y*.7);p.y+=sin(uv.x*17.+t*.25+ph)*7.*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float t,ph,I;uniform vec3 c1,c2;varying vec2 vu;
float h1(float x){return fract(sin(x*127.1+ph)*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
void main(){float u=vu.x,v=vu.y;float rays=pow(n1(u*300.+t*.9)*.55+n1(u*95.-t*.45)*.45,1.5);float fold=.5+.5*sin(u*42.+t*.7+sin(u*13.-t*.3)*2.);
 float edge=smoothstep(0.,.05,v)*exp(-v*2.8)*1.5+smoothstep(0.,.3,v)*smoothstep(1.,.3,v)*.32;float ends=smoothstep(0.,.14,u)*smoothstep(1.,.86,u);float puls=.8+.2*sin(t*.5+u*6.+ph);
 vec3 col=mix(c1,c2,smoothstep(.18,.8,v));col+=vec3(.9,.25,.6)*smoothstep(.05,0.,v)*.7;float a=edge*(.3+.8*rays)*(.55+.45*fold)*ends*I*puls;gl_FragColor=vec4(col,clamp(a,0.,1.));}`});
  const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=-5;P.add(me);};
 curtain(PI-1.25,PI+.85,390,70,170,0,0x4dffa0,0x9a5cff,1.05);
 curtain(PI-.35,PI+1.7,330,105,150,2.1,0x38f0b0,0xc06cff,.85);
 curtain(PI-1.9,PI-.6,300,140,120,4.2,0x60ff90,0x6a7cff,.7);
 curtain(PI/2-.9,PI/2+.7,360,95,140,1.3,0x44f8a8,0xb060ff,.6);
 curtain(-.8,.9,380,85,150,3.3,0x58ffa0,0xa860ff,.65);
 curtain(-PI/2-.8,-PI/2+.9,360,100,140,5.1,0x3cf0c0,0x8a64ff,.6);
 // ---------- SHIP (local: x across, y up from deck, z along, bow +z) ----------
 const hullPart=(t0,tl,D,sx=1)=>{const g=new THREE.SphereGeometry(1,48,10,0,2*PI,t0,tl),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x*SHB/2*hullF(z)*sx,y*D+z*z*1.3,z*SHL/2*sx);}g.computeVertexNormals();return g;};
 const sb=new Bld(),hullM=GL(0x231914,.45,.05,{map:rep(TXS.plank,2,10),envMapIntensity:.45}),creamM=GL(0xece0c4,.5,0,{side:THREE.DoubleSide,envMapIntensity:.4}),goldM=GL(0xe0a83c,.35,.3),capM=GL(0x7a3e22,.45,0),
  deckM=LM(0xc8a880,{map:rep(TXS.plank,1.5,6),side:THREE.DoubleSide}),spar=GL(0xb88a58,.5,0,{map:TX.wood}),canvas=LM(0xf0e6d0),snowM=LM(0xf6faff,{map:snowTx}),ropeM=LM(0x3a2a1e),
  portM=new THREE.MeshBasicMaterial({color:0xffb850}),brass=GL(0xd8a848,.3,.7),blackM=GL(0x1c1c20,.4,.3),houseM=GL(0xe6dcc6,.5,0),iceM=GL(0xbfe8ff,.1,0,{envMapIntensity:.5,emissive:0x0a2846});
 sb.a(hullPart(PI/2,PI/2,4.2),hullM);sb.a(hullPart(PI/2-.3,.3,3.6),creamM);sb.a(hullPart(PI/2+.015,.05,4.2,1.004),goldM);sb.a(hullPart(PI/2+.2,.035,4.2,1.004),goldM);
 {const[,dk]=hullGeo(SHL,SHB*.97,4.2);const q=dk.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),lim=SHB/2*hullF(z/(SHL/2))*.94;if(Math.abs(x)>lim)q.setX(i,Math.sign(x)*lim);const zn=z/(SHL/2);q.setY(i,q.getY(i)+Math.max(0,zn*zn*1.3-.26));}q.needsUpdate=true;dk.computeVertexNormals();sb.a(dk,deckM,[0,.02,0]);}   // deck clamped inside the hull (Dec 17 fix)
 // rail cap along the bulwark top
 for(let i=0;i<64;i++){const u=-1+(i+.5)/32,zn=u,hw=SHB/2*hullF(zn)*.955,y=1.08+zn*zn*1.3,z=zn*SHL/2;for(const s of[-1,1])sb.box(.22,.1,SHL/32+.05,capM,[s*hw,y,z],[0,s*Math.atan2(SHB/2*(hullF(zn+.02)-hullF(zn-.02)),SHL*.02),0]);}
 // masts, yards, furled sails, tops, bowsprit
 const MASTS=[[9,24,13],[-1,27,15],[-10.5,21,11]];
 for(const[z,h,yl]of MASTS){sb.cyl(.2,.34,h,spar,[0,h/2,z],null,12);sb.box(2.2,.18,1.6,spar,[0,h*.52,z]);sb.cyl(.4,.34,.8,spar,[0,h+.1,z],null,10);
  for(const[f,l]of[[.36,yl],[.6,yl*.78],[.82,yl*.55]]){const y=h*f;sb.cyl(.13,.13,l,spar,[0,y,z],[0,0,PI/2],8);sb.cyl(.34,.3,l*.86,canvas,[0,y-.32,z+.05],[0,0,PI/2],10);sb.box(l*.84,.12,.5,snowM,[0,y-.02,z+.05]);}}
 sb.cyl(.16,.3,11,spar,[0,2.6,SHL/2+3.2],[1.15,0,0],10);
 // deckhouse with lit windows, funnel, aft cabin with skylight, wheel
 sb.box(5,2.3,5,houseM,[0,1.15,4.5]);sb.box(5.5,.22,5.5,capM,[0,2.36,4.5]);sb.box(5.3,.35,5.3,snowM,[0,2.6,4.5]);
 for(const s of[-1,1]){for(const z of[3,6])sb.box(.08,.8,1,WIN.lit,[s*2.52,1.35,z]);sb.box(1,.8,.08,WIN.lit,[s*1.2,1.35,7.02]);}sb.box(.9,1.8,.1,capM,[0,.9,1.98]);
 sb.cyl(.6,.6,3.4,blackM,[0,4.2,3.4],null,14);sb.cyl(.62,.62,.6,goldM,[0,5,3.4],null,14);
 sb.box(5.6,1.4,4.2,houseM,[0,.7,-14]);sb.box(6.0,.2,4.6,capM,[0,1.48,-14]);sb.box(5.8,.3,4.4,snowM,[0,1.7,-14]);sb.box(1.6,.6,1.2,WIN.lit,[0,1.9,-13.4]);
 for(const s of[-1,1])for(const z of[-15,-13])sb.cyl(.16,.16,.1,portM,[s*2.82,.8,z],[0,0,PI/2],12);
 sb.tor(.6,.06,spar,[0,2.9,-11.6]);sb.cyl(.08,.08,1.6,spar,[0,2.2,-11.6]);for(let k=0;k<8;k++){const a=k*PI/4;sb.cyl(.03,.03,1.4,spar,[0,2.9,-11.6],[0,0,a]);}
 // portholes along both sides (lit) with brass rims
 const PORTS=[];for(let z=-13;z<=13;z+=2.6){const zn=z/(SHL/2),hw=SHB/2*hullF(zn)*.965+.04,y=-.85+zn*zn*1.3*.6;for(const s of[-1,1]){sb.cyl(.2,.2,.14,portM,[s*hw,y,z],[0,0,PI/2],14);sb.tor(.23,.05,brass,[s*hw+s*.04,y,z],[0,PI/2,0]);PORTS.push([s*(hw+.25),y,z]);}}
 // deck clutter: barrels, crates, rope coils, lifeboats, snow piles (DX keeps each item inside the hull, Dec 17 fix: bow items stood outside the hull)
 const DX=(x,z,r=.45)=>Math.sign(x)*Math.min(Math.abs(x),SHB/2*hullF(z/(SHL/2))*.78-r);
 for(const[x0,z]of[[-2.6,-3],[-2.6,-3.8],[1.8,-7.6]]){const x=DX(x0,z);sb.cyl(.32,.32,.85,GL(0x7a4a2a,.5),[x,.43,z],null,12);sb.cyl(.33,.33,.06,blackM,[x,.2,z],null,12);sb.cyl(.33,.33,.06,blackM,[x,.66,z],null,12);sb.sph(.3,snowM,[x,.88,z],[1,.35,1]);}
 for(const[x0,z]of[[2.2,-2.2],[2.9,-2.9]]){const x=DX(x0,z);sb.box(.75,.65,.75,LM(0xc9a06a,{map:TX.wood}),[x,.33,z],[0,R(-.4,.4),0]);}
 for(const[x0,z]of[[-1.8,-6.5]]){const x=DX(x0,z,.5);for(let k=0;k<4;k++)sb.tor(.38-k*.06,.05,LM(0xd8c090),[x,.07+k*.07,z],[PI/2,0,0]);}
 {const[bh,bd]=hullGeo(5,1.5,.6);for(const s of[-1]){sb.a(bh,GL(0xe8e0cc,.4),[s*3.2,2.1,-5.5]);sb.a(bd,snowM,[s*3.2,2.12,-5.5]);for(const z of[-7.2,-3.8])sb.box(.12,2.1,.12,blackM,[s*3.6,1.05,z]);}}
 for(const[x0,z,s]of[[-3,-9,1],[-3.2,1,.9]]){const x=DX(x0,z,1.1*s);sb.sph(.8*s,snowM,[x,.05,z],[1.4,.4,1]);}
 // icicles along the bulwark and portholes
 const ICI=[];for(let z=-15;z<=15;z+=.55){const zn=z/(SHL/2),hw=SHB/2*hullF(zn)*.955;for(const s of[-1,1])if(rnd()<.7)ICI.push([s*(hw+.05),1.02+zn*zn*1.3,z,R(.5,1.2)]);}
 for(const[x,y,z,l]of ICI)sb.a(new THREE.ConeGeometry(.05,.5*l,5).rotateX(PI),iceM,[x,y-.25*l,z]);
 // rigging: shrouds, stays, bunting lines
 const lineB=(b,a,c,r,m)=>{const A=new V3(...a),C=new V3(...c),d=C.clone().sub(A),L=d.length();const e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()));b.a(new THREE.CylinderGeometry(r,r,L,4,1,true),m,[(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2],[e.x,e.y,e.z]);};
 for(const[z,h]of MASTS){const hw=SHB/2*hullF(z/(SHL/2))*.95;for(const s of[-1,1])for(let k=-1.5;k<=1.5;k+=1){lineB(sb,[0,h*.52,z],[s*hw,1.1,z+k*.7-1],.025,ropeM);}for(const s of[-1,1])lineB(sb,[0,h*.9,z],[s*hw,1.1,z-2.5],.02,ropeM);
  for(let y=2;y<h*.5;y+=.7)for(const s of[-1,1]){const f=1-(y-1.1)/(h*.52-1.1);sb.box(.02,.02,2.2*f+.1,ropeM,[s*hw*f,y,z-.5*f])}}
 lineB(sb,[0,24,9],[0,5.6,SHL/2+7.8],.035,ropeM);lineB(sb,[0,27,-1],[0,20,9],.03,ropeM);lineB(sb,[0,21,-10.5],[0,25,-1],.03,ropeM);lineB(sb,[0,15,9],[0,4.2,SHL/2+6],.03,ropeM);lineB(sb,[0,21,-10.5],[0,1.8,-16.5],.03,ropeM);
 // pennants on mast heads (animated separately) + bunting from bowsprit to foremast and mizzen to stern
 const FLAGC=[0xe63946,0xffc83a,0x2a7ad6,0xf4f4f4,0x2aa06a];const flagMs=FLAGC.map(c=>LM(c,{side:THREE.DoubleSide}));
 const bunt=(a,c,n)=>{lineB(sb,a,c,.018,ropeM);for(let i=1;i<n;i++){const u=i/n,p=[lerp(a[0],c[0],u),lerp(a[1],c[1],u)-Math.sin(u*PI)*.4,lerp(a[2],c[2],u)];sb.a(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-.28,0),new THREE.Vector2(.28,0),new THREE.Vector2(0,-.6)])),flagMs[i%5],p,[0,PI/2,0]);}};
 bunt([0,23.5,9],[0,5.4,SHL/2+7.4],18);bunt([0,20.5,-10.5],[0,1.6,-16.8],14);bunt([0,26.5,-1],[0,23.5,9],8);
 const shipG=sb.done(P,INK1,[ropeM,portM,deckM,snowM,...flagMs]);shipG.position.set(0,SHY,0);shipG.rotation.set(.035,PI/2,0);
 const toW=(p)=>new V3(...p).applyEuler(shipG.rotation).add(shipG.position);
 const portGl=PORTS.filter((_,i)=>i%2===0||rnd()<.5).map(p=>glow(shipG,p,0xffa040,1.3,.75));
 for(const z of[3,6])for(const s of[-1,1])glow(shipG,[s*2.8,1.35,z],0xffc060,2.2,.55);
 const mastFl=MASTS.map(([z,h],i)=>{const f=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(2.2,.35),new THREE.Vector2(0,.7)])),flagMs[i]);f.position.set(0,h+.5,z);shipG.add(f);return f;});
 const funnelSmoke=smoke(P,toW([0,6,3.4]).toArray(),{n:12,c:0x8a98b8,rise:2.4,spread:.8,size:1.6,drift:[-.5,.25],op:.45,speed:.7});
 const deckL=new THREE.PointLight(0xffa050,30,20,1.5);deckL.position.copy(toW([3,2.6,4.5]));P.add(deckL);
 // ---------- gangway, lantern path, camp, sled, crates, flags ----------
 const cb=new Bld(),wood=LM(0xb08a60,{map:TX.wood}),woodD=LM(0x6a4a30,{map:TX.wood}),lampM=new THREE.MeshBasicMaterial({color:0xffd080}),crateM=LM(0xc9a06a,{map:TX.wood}),tarpM=LM(0x5a6a4a),tarpM2=LM(0x8a3a2a);
 const gwB=new Bld();{const cb=gwB;const a=toW([-4.6,.05,-3]),c=new V3(-3,gy(-3,10)+.1,10);const d=c.clone().sub(a),L=d.length(),n=Math.ceil(L/.45);const ang=Math.atan2(a.y-c.y,Math.hypot(d.x,d.z));
  for(let i=0;i<n;i++){const u=(i+.5)/n;cb.box(1.3,.08,.42,wood,[lerp(a.x,c.x,u),lerp(a.y,c.y,u),lerp(a.z,c.z,u)],[ang,0,0]);}for(const s of[-.7,.7]){lineB(cb,[a.x+s,a.y+.9,a.z],[c.x+s,c.y+.9,c.z],.04,woodD);lineB(cb,[a.x+s,a.y,a.z],[c.x+s,c.y,c.z],.06,woodD);for(let u=.15;u<1;u+=.28)lineB(cb,[lerp(a.x,c.x,u)+s,lerp(a.y,c.y,u),lerp(a.z,c.z,u)],[lerp(a.x,c.x,u)+s,lerp(a.y,c.y,u)+.9,lerp(a.z,c.z,u)],.035,woodD);}}
 const gwG=gwB.done(P,INK1);
 const LAMPS=[[-1.4,10.6],[-3.6,12.6],[-5.8,13.8],[6.5,12.5],[13,7],[-12,14],[-16,22]];const lampGl=[];
 for(const[x,z]of LAMPS){const y=gy(x,z);cb.cyl(.07,.1,2.4,woodD,[x,y+1.2,z],null,8);cb.box(.6,.07,.07,woodD,[x+.25,y+2.35,z]);cb.box(.26,.34,.26,lampM,[x+.5,y+2.05,z]);cb.cyl(0,.22,.18,blackM,[x+.5,y+2.3,z],null,8);cb.cyl(.15,.15,.04,blackM,[x+.5,y+1.87,z],null,8);lampGl.push(glow(P,[x+.5,y+2.05,z],0xffb860,2.4,.8));}
 for(let i=0;i<LAMPS.length-1;i++)if(i!==2&&i!==4){const[x1,z1]=LAMPS[i],[x2,z2]=LAMPS[i+1];if(Math.hypot(x2-x1,z2-z1)<9)lineB(cb,[x1,gy(x1,z1)+2.3,z1],[x2,gy(x2,z2)+2.3,z2],.02,ropeM);}
 // tents glowing from within
 const doorM=new THREE.MeshBasicMaterial({color:0xffd27a,side:THREE.DoubleSide}),tentM=LM(0xffffff,{map:canvasTx,emissive:0xff6a18,emissiveIntensity:.4}),tentM2=LM(0xffffff,{map:canvasTx,emissive:0xff8a30,emissiveIntensity:.35});
 for(const[[x,z],s,m]of[[TENT,1,tentM],[TENT2,.75,tentM2]]){const y=gy(x,z);cb.a(new THREE.ConeGeometry(2.5*s,3.3*s,4,1).rotateY(PI/4),m,[x,y+1.65*s,z]);cb.a(new THREE.ConeGeometry(.9*s,1.6*s,3,1,true),doorM,[x+.8*s,y+.8*s,z+1.45*s],[0,PI/4,0]);
  cb.cyl(.05,.05,1*s,woodD,[x,y+3.6*s,z],null,6);cb.cyl(.06,.06,1.2*s,blackM,[x-.7*s,y+3*s,z-.4*s],null,6);
  for(let k=0;k<4;k++){const a=k*PI/2+PI/4,sx=x+Math.cos(a)*3.8*s,sz=z+Math.sin(a)*3.8*s;lineB(cb,[x+Math.cos(a)*.3,y+3*s,z+Math.sin(a)*.3],[sx,gy(sx,sz)+.05,sz],.015,ropeM);cb.cyl(.04,.02,.4,woodD,[sx,gy(sx,sz)+.1,sz]);}
  for(let k=0;k<14;k++){const a=k/14*2*PI;if(Math.abs(a-.9)<.5)continue;const r2=2.05*s+R(0,.3);cb.box(R(.5,.8),R(.3,.45),.35,snowM,[x+Math.cos(a)*r2,y+.15,z+Math.sin(a)*r2],[0,-a,0]);}}
 const tentL=new THREE.PointLight(0xff9a40,42,24,1.5);tentL.position.set(TENT[0]+1,1.4,TENT[1]+2.2);P.add(tentL);const tentGl=glow(P,[TENT[0]+.9,.9,TENT[1]+1.6],0xffa040,3.5,.7);
 const stoveSmoke=smoke(P,[TENT[0]-.7,gy(...TENT)+3.6,TENT[1]-.4],{n:9,c:0xa0aac8,rise:1.6,spread:.4,size:.9,drift:[-.4,.2],op:.4,speed:.8});
 // sled with cargo
 {const[x,z]=SLED,y=gy(x,z);for(const s of[-.42,.42]){cb.box(3.4,.06,.08,woodD,[x,y+.06,z+s]);cb.box(.6,.06,.08,woodD,[x+1.9,y+.2,z+s],[0,0,.5]);for(const d of[-1.2,0,1.2])cb.box(.06,.45,.06,wood,[x+d,y+.3,z+s]);cb.box(3.4,.06,.06,wood,[x,y+.52,z+s]);cb.box(.06,.9,.06,wood,[x-1.65,y+.7,z+s],[0,0,-.25]);}
  for(let d=-1.5;d<=1.4;d+=.3)cb.box(.18,.04,.9,wood,[x+d,y+.45,z]);cb.box(.06,.06,.9,wood,[x-1.9,y+1.12,z]);
  cb.box(1.1,.5,.75,crateM,[x-.6,y+.72,z]);cb.box(1,.45,.7,crateM,[x+.6,y+.7,z]);cb.box(2.4,.5,.8,tarpM,[x,y+1.15,z],[0,0,.02]);cb.sph(.4,tarpM2,[x+.9,y+1.3,z],[1.2,.6,1]);for(const d of[-.8,.2,1])cb.box(.04,.04,.86,ropeM,[x+d,y+1.42,z]);}
 // crates, barrels, sacks around gangway foot and camp
 const pile=(x,z,n)=>{for(let i=0;i<n;i++){const s=R(.55,.85),xx=x+R(-1.2,1.2),zz=z+R(-1,1),y=gy(xx,zz);cb.box(s,s*.8,s,crateM,[xx,y+s*.4,zz],[0,R(0,1.5),0]);cb.box(s+.02,.08,s+.02,woodD,[xx,y+s*.4,zz],[0,0,0]);if(rnd()<.45)cb.box(s*.85,s*.7,s*.85,crateM,[xx+.05,y+s*1.15,zz],[0,R(0,1.5),0]);}};
 pile(.4,11,6);pile(-11.5,14.6,5);pile(-3,21.5,3);pile(7,8.4,4);
 for(const[x,z]of[[-2.3,9.4],[1.6,12.6],[-10,19],[-5.6,15.8],[8.2,9.5]]){const y=gy(x,z);cb.cyl(.32,.32,.86,GL(0x7a4a2a,.5),[x,y+.43,z],null,12);for(const h of[.2,.66])cb.cyl(.335,.335,.06,blackM,[x,y+h,z],null,12);cb.sph(.28,snowM,[x,y+.9,z],[1,.3,1]);}
 for(const[x,z,c]of[[-4.5,13.2,0x7a6a4a],[-4.9,12.4,0x8a7a5a],[1.4,10.2,0x7a6a4a]])cb.sph(.38,LM(c),[x,gy(x,z)+.3,z],[1,.75,.9]);
 cb.box(1.8,.12,.9,wood,[-11.5,gy(-11.5,17.5)+.45,17.5]);for(const d of[-.75,.75])cb.box(.1,.45,.8,wood,[-11.5+d,gy(-11.5,17.5)+.22,17.5]);cb.box(.3,.35,.3,GL(0x2a5a8a,.4,.3),[-11.8,gy(-11.5,17.5)+.68,17.5]);
 // pennant poles at the camp and ice front
 const POLES=[[-11,23,0],[-10.5,15,1],[12.5,11,2],[17,4,3],[-19,8,4]];
 for(const[x,z]of POLES){const y=gy(x,z);cb.cyl(.05,.07,4.2,woodD,[x,y+2.1,z],null,8);cb.sph(.08,goldM,[x,y+4.25,z]);for(let k=0;k<6;k++){const a=k*1.05;cb.box(R(.35,.6),R(.25,.4),.3,snowM,[x+Math.cos(a)*.35,y+.12,z+Math.sin(a)*.35],[0,-a,0]);}}
 cb.done(P,INK1,[ropeM,lampM,snowM,doorM]);
 const poleFl=POLES.map(([x,z,i])=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.75,8,1).translate(.65,0,0),flagMs[i%5]);f.position.set(x,gy(x,z)+3.75,z);P.add(f);return f;});
 // ---------- HUSKY TEAM ----------
 const furs=[[0x7e8a9c,0xeeeeF2],[0x3a3a42,0xe8e8ee],[0xb8865a,0xf2ece2],[0xa8acb8,0xf6f6fa],[0x5a4a40,0xe0d8cc]].map(([a,b])=>[LM(a),LM(b)]);const harn=GL(0xd8342a,.4),noseM=GL(0x111111,.2);
 const DOGS=[];const dog=(x,z,ry,f)=>{const[A,B]=furs[f%5],y=gy(x,z),g=G(P,[x,y,z]);g.rotation.y=ry;const b=new Bld();
  b.sph(.34,A,[0,.6,0],[1.45,.95,.9]);b.sph(.26,B,[.3,.52,0],[1.1,1.1,.92]);b.sph(.2,B,[-.05,.42,0],[1.9,.6,.8]);for(const[lx,lz]of[[.32,.14],[.32,-.14],[-.3,.15],[-.3,-.15]]){b.cyl(.07,.06,.46,lx>0?B:A,[lx,.24,lz],null,8);b.sph(.075,B,[lx+.03,.03,lz],[1.3,.6,1]);}
  b.tor(.31,.035,harn,[.16,.6,0],[0,PI/2,0]);b.box(.6,.05,.14,harn,[-.1,.93,0]);const body=b.done(g,INK1);
  const hb=new Bld();hb.sph(.2,A,[0,0,0],[1.1,1,.95]);hb.sph(.15,B,[.1,-.05,0],[1.1,.8,1]);hb.cyl(.07,.1,.24,B,[.22,-.07,0],[0,0,-PI/2],10);hb.sph(.045,noseM,[.34,-.06,0]);for(const s of[-1,1]){hb.a(new THREE.ConeGeometry(.075,.18,6),A,[-.03,.18,s*.09],[s*.2,0,0]);hb.sph(.028,noseM,[.15,.05,s*.085]);}
  const head=hb.done(G(g,[.52,.84,0]),INK1);const tb=new Bld();tb.a(new THREE.TorusGeometry(.17,.065,6,12,PI*1.25),A,[0,.12,0],[0,0,-.2]);tb.sph(.07,B,[.17,.12,0]);const tail=tb.done(G(g,[-.5,.66,0]),INK1);
  DOGS.push([head,tail,R(0,6),g]);};
 let di=0;for(let i=0;i<4;i++)for(const s of[-.6,.6])dog(6.2+i*2.05,SLED[1]+s,R(-.08,.08),di++);dog(14.6,SLED[1],0,di++);dog(-6.4,13.4,2.3,3);dog(-2.6,14.8,-.6,1);
 {const b=new Bld();lineB(b,[SLED[0]+2,gy(...SLED)+.42,SLED[1]],[15,.62,SLED[1]],.025,ropeM);for(let i=0;i<4;i++)for(const s of[-.6,.6])lineB(b,[6.2+i*2.05-.45,.62,SLED[1]+s],[6.2+i*2.05+.4,.62,SLED[1]],.015,ropeM);b.done(P,null);}
 // emperor penguins at the lead edge
 const PENG=[];{const blk=GL(0x15171c,.35,.05),wht=GL(0xf4f2ea,.4),yel=GL(0xffb02a,.35),gr=GL(0x2a2c30,.4);
  for(const[x,z]of[[14,-21.8],[15.4,-22.6],[12.6,-23],[17,-21.6],[18.6,-23.1],[-14,-24.6],[-12.2,-25.2]]){const zz=leadZ(x)+6.2+(z+23)*.5,y=gy(x,zz),g=G(P,[x,y,zz]);g.rotation.y=R(-1.2,1.2)+PI/2;const b=new Bld();
   b.sph(.32,blk,[0,.55,0],[1,1.75,.9]);b.sph(.29,wht,[.08,.52,0],[.8,1.6,.82]);b.sph(.17,blk,[.02,1.15,0]);b.sph(.07,yel,[.06,1.08,.12]);b.sph(.07,yel,[.06,1.08,-.12]);b.a(new THREE.ConeGeometry(.04,.22,6).rotateZ(-PI/2),gr,[.22,1.12,0]);
   for(const s of[-1,1])b.sph(.1,blk,[0,.6,s*.27],[.4,1.6,.3]);b.sph(.09,gr,[.12,.04,0],[1.6,.4,1.6]);b.done(g,INK1);PENG.push([g,R(0,6),g.rotation.y]);}}
 // ---------- ICE: hull collar, pressure ridges, rubble, drifts ----------
 const blkG=[new THREE.BoxGeometry(1,1,1),new THREE.BoxGeometry(1,.45,1.3),new THREE.CylinderGeometry(.5,.62,1,5)].map(g=>{g=g.toNonIndexed();const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=Math.sin(x*12.9+y*78.2+z*37.7)*.12;p.setXYZ(i,x+h,y+Math.sin(x*41+z*13)*.08,z-h);}g.computeVertexNormals();return g;});
 const blkM=GL(0xffffff,.14,0,{flatShading:true,envMapIntensity:.55,emissive:0x0d2c4c,emissiveIntensity:1});const BCOL=[0xd2f0ff,0xa6dcf8,0xeaf8ff,0x86c8ee,0xc0e6fc,0xf2fbff];
 const BL=[[],[],[]];const pushB=(x,z,s,ys,tilt=.6)=>{if(keepOut(x,z)&&shipE(x,z)<1.05)return;BL[Math.floor(rnd()*3)].push([x,gy(x,z)+s*ys*.25,z,s,R(0,6.3),BCOL[Math.floor(R(0,6))],ys,R(-tilt,tilt),R(-tilt,tilt)]);};
 for(let x=-17.5;x<=17.5;x+=.35)for(const sd of[-1,1]){const hw=hullHW(x);for(let k=0;k<2;k++){const z=sd*(hw*.95+R(.1,2.4));if(sd>0&&x>-5&&x<-1)continue;pushB(x+R(-.3,.3),z,R(.4,1.3),R(.5,1.1),.9);}}
 for(let k=0;k<60;k++){const a=R(0,2*PI),x=Math.sin(a)*(SHL/2+R(.5,3)),z=Math.cos(a)*R(0,4.5);pushB(x,z,R(.5,1.4),R(.6,1.2),.9);}
 const RIDGES=[[[-90,-9],[-40,-14],[10,-13.5]],[[40,-47],[100,-40],[170,-28]],[[24,31],[70,40],[130,56]],[[-36,40],[-90,30],[-150,22]],[[-140,-70],[-80,-82],[-20,-92]],[[70,92],[10,118],[-60,126]],[[-200,-150],[-120,-200]],[[180,-150],[230,-60]],[[200,120],[120,200]]];
 for(const pts of RIDGES)for(let s=0;s<pts.length-1;s++){const[a,c]=[pts[s],pts[s+1]],L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.floor(L*3.2);for(let i=0;i<n;i++){const u=i/n,w=R(-2.4,2.4),x=lerp(a[0],c[0],u)+w*(c[1]-a[1])/L,z=lerp(a[1],c[1],u)-w*(c[0]-a[0])/L;const big=Math.max(.3,2.6-Math.abs(w)*.7)*R(.5,1.15);if(!clearC(x,z,2.5)&&big>.8)continue;pushB(x,z,big,R(.5,1.2),.8);}}
 for(let i=0;i<2600;i++){const r=Math.sqrt(rnd())*110,a=R(0,2*PI),x=Math.sin(a)*r,z=Math.cos(a)*r;if(keepOut(x,z)||leadD(x,z)<4.6)continue;const s=R(.12,.55)*(r>40?1.6:1);if(s>.6&&!clearC(x,z,1.5))continue;pushB(x,z,s,R(.4,1),.7);}
 const moundG=new THREE.SphereGeometry(1,14,8,0,2*PI,0,PI/2);const snowMM=LM(0xffffff,{map:snowTx});
 scat(P,moundG,snowMM,900,()=>{const r=Math.sqrt(rnd())*130,a=R(0,2*PI),x=Math.sin(a)*r,z=Math.cos(a)*r;if(keepOut(x,z)||leadD(x,z)<6)return null;return[x,gy(x,z)-.05,z,R(.4,1.6),.62+R(-.3,.3),[0xf4f9ff,0xe6f0fc,0xdceafa][Math.floor(R(0,3))],R(.15,.35)];},0);
 const sastG=new THREE.SphereGeometry(1,10,6).scale(1.8,.22,.45);
 scat(P,sastG,snowMM,2600,()=>{const r=Math.sqrt(rnd())*150,a=R(0,2*PI),x=Math.sin(a)*r,z=Math.cos(a)*r;if(keepOut(x,z)||leadD(x,z)<5.5)return null;return[x,gy(x,z)+.02,z,R(.4,1.2),.62+R(-.15,.15),[0xf8fbff,0xe2eefc,0xd2e4f8][Math.floor(R(0,3))]];},0);
 // ---------- ICEBERGS with glowing cracks ----------
 const bergM=GL(0xffffff,.3,0,{vertexColors:true,flatShading:true,envMapIntensity:.35,emissive:0x0c2a4c,emissiveIntensity:1}),crackM=new THREE.MeshBasicMaterial({map:crackTx,color:0x8aeaff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,opacity:.9});
 const BERGS=[];const berg=(x,z,H,Rr,tab,ph)=>{const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){let vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i);const n=1+.2*Math.sin(vx*5+ph)*Math.sin(vz*4+ph*2)+.1*Math.sin(vy*9+vx*3)+.06*Math.sin(Math.atan2(vz,vx)*7+ph);
   const u=(vy+1)/2;let rad=tab?(1-.18*u):Math.pow(1-u*.92,.85);let yy=u*H;if(tab&&u>.6)yy=H*(.93+.07*Math.sin(vx*6+ph)*Math.sin(vz*5));if(!tab)yy+=Math.sin(vx*7+ph)*H*.05*u;
   p.setXYZ(i,vx*Rr*rad*n,yy-H*.08,vz*Rr*rad*n*(tab?.8:1));c.setHex(u>.82?0xf6fbff:u>.55?0xd6f0ff:u>.3?0x9cd4f6:0x4a98d6);if(Math.sin(vx*9+vz*7+ph)>.75)c.setHex(0x6ab8ee);col.push(c.r,c.g,c.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();const m=add(P,g,bergM,[x,gy(x,z),z]);const ink=new THREE.Mesh(g,INK1);m.add(ink);
  const ck=new THREE.Mesh(g,crackM.clone());ck.scale.setScalar(1.006);ck.position.copy(m.position);P.add(ck);BERGS.push([ck,ph]);
  for(let k=0;k<26;k++){const a=R(0,2*PI),r=Rr*R(.95,1.6);pushB(x+Math.cos(a)*r,z+Math.sin(a)*r,R(1,3.5),R(.5,1),.8);}};
 berg(40,-165,58,30,1,0);berg(-85,-128,72,20,0,1.7);berg(150,-110,36,30,1,3.1);berg(-190,32,62,26,0,2.2);berg(118,150,50,30,1,4.4);berg(-70,192,66,22,0,5.3);berg(232,64,40,28,0,.8);berg(-30,-260,48,40,1,2.7);berg(-160,-210,55,24,0,3.9);
 BL.forEach((L,j)=>L.length&&scatInk(P,blkG[j],blkM,L.length,i=>L[i]));
 // ---------- foreground dressing in every low cam (bottom of frame never bare) ----------
 const FG=[[],[],[]],FM=[],FC=[];
 for(const[name,c]of Object.entries(cams)){if(name==='highWide'||name==='deckView')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],h=p[1]-gy(p[0],p[2]);if(h>4)continue;const dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L;
  for(let k=0;k<44;k++){const d=R(.9,4.5)*Math.max(h,.7)+R(0,1.8),lat=R(-.45,.45)*d,x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat;if(keepOut(x,z)||leadD(x,z)<4.8)continue;const edge=Math.abs(lat)/d,s=R(.14,.38)*Math.max(h,.8)*(edge>.22?1.5:1);const r=rnd();
   if(r<.55)FG[Math.floor(rnd()*3)].push([x,gy(x,z)+s*.2,z,s,R(0,6.3),BCOL[Math.floor(R(0,6))],R(.5,1),R(-.6,.6),R(-.6,.6)]);else if(r<.9)FM.push([x,gy(x,z)-.04,z,s*R(1.4,2.4),R(0,6),0xf2f8ff,R(.3,.5)]);else if(h<0&&s<.7)FC.push([x,gy(x,z)+.3,z,R(.7,1),R(0,6),0xffffff]);}}}
 FG.forEach((L,j)=>L.length&&scatInk(P,blkG[j],blkM,L.length,i=>L[i]));if(FM.length)scat(P,moundG,snowMM,FM.length,i=>FM[i],0);if(FC.length)scatInk(P,new THREE.BoxGeometry(.6,.6,.6),crateM,FC.length,i=>FC[i]);
 // deck-level foreground for the deck cam: rope coil, lantern, crate on the rail side
 {const b=new Bld();const d=[[-9.2,-2.2],[-6.8,-2.4],[-8,-3.2]];b.cyl(.3,.3,.8,GL(0x7a4a2a,.5),[d[0][0],SHY+.4,d[0][1]],null,12);b.box(.7,.6,.7,crateM,[d[1][0],SHY+.3,d[1][1]],[0,.3,0]);for(let k=0;k<4;k++)b.tor(.36-k*.06,.05,LM(0xd8c090),[d[2][0],SHY+.07+k*.07,d[2][1]],[PI/2,0,0]);b.sph(.6,snowM,[-7.4,SHY,-3.3],[1.5,.45,1]);
  b.box(.26,.34,.26,lampM,[-6.9,SHY+.85,-2.4]);b.done(P,INK1,[lampM]);glow(P,[-6.9,SHY+.85,-2.4],0xffb860,1.6,.8);}
 // ---------- life ----------
 S.tick=t=>{auroraU.forEach(u=>u.t.value=t);funnelSmoke(t);stoveSmoke(t);
  DOGS.forEach(([h,tl,ph],i)=>{h.rotation.z=Math.sin(t*2.2+ph)*.12;h.rotation.y=Math.sin(t*.7+ph)*.25;h.position.y=Math.abs(Math.sin(t*3+ph))*.02;tl.rotation.x=Math.sin(t*7+ph)*.35;});
  PENG.forEach(([g,ph,r0])=>{g.rotation.z=Math.sin(t*3+ph)*.06;g.rotation.y=r0+Math.sin(t*.4+ph)*.3;});
  mastFl.forEach((f,i)=>{f.rotation.y=Math.sin(t*1.7+i)*.35+.3;f.scale.y=1+Math.sin(t*4+i)*.06;});poleFl.forEach((f,i)=>{f.rotation.y=-.6+Math.sin(t*1.9+i*1.3)*.4;f.rotation.x=Math.sin(t*3.1+i)*.08;});
  const fl=.85+.1*Math.sin(t*9)+.05*Math.sin(t*23);tentL.intensity=42*fl;tentGl.material.opacity=.7*fl;deckL.intensity=30*(.9+.1*Math.sin(t*7+1));lampGl.forEach((g,i)=>g.material.opacity=.7+.12*Math.sin(t*6+i*2));portGl.forEach((g,i)=>g.material.opacity=.65+.12*Math.sin(t*5+i));
  BERGS.forEach(([c,ph])=>c.material.opacity=.65+.3*Math.sin(t*.8+ph));};
 S.spots={iceFront:[9,gy(9,8.5),8.5],gangway:[-3,gy(-3,11),11],camp:[-7,gy(-7,20.5),20.5],sled:[3.2,gy(3.2,15.4),15.4],dogTeam:[11,gy(11,19.4),19.4],deck:[-6,SHY+.05,0],leadEdge:[16,gy(16,leadZ(16)+7),leadZ(16)+7],ridge:[-30,gy(-30,-7.5),-7.5]};
 S.cams=cams;
 // story handles (Dec 17): ship group, gangway, penguins, aurora uniforms, ground height
 S.ship=shipG;S.gangway=gwG;S.peng=PENG.map(q=>q[0]);S.aurora=auroraU;S.gy=gy;S.toW=toW;S.portGl=portGl;S.deckL=deckL;
 S.orbit={c:[0,4,3],r:36,h:14};
});
