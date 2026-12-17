// ===== FJORD: crisp clear Norse morning. Deep dark-blue fjord between towering granite cliffs (strata, pines and birch on ledges), a tall waterfall with spray,
// low mist bands on the water, longships with striped sails and shields rowing, a turf-roofed village with timber longhouses and smoke, wooden jetty, birch, boulders, heather.
defSet('fjord',{title:'Viking Fjord',desc:'Crisp clear Norse morning in a deep fjord: towering layered granite cliffs with pines and birch on the ledges, a tall waterfall with spray, low mist on dark-blue water, longships with red striped sails and painted shields rowing past, a turf-roofed timber village with smoke, wooden jetty, drying racks, boulders and heather.',
 pal:['#123c6e fjord blue','#8a909a granite grey','#5e8f3a turf green','#f2eee6 birch white','#c8302a sail red'],
 mood:{sun:0xfff2dc,si:2.6,sd:[.75,.48,-.3],h:1.5,hc:0xcfe4ff,hg:0x7a8a6a,fog:0xb8d4ea,fn:90,ff:780,tint:[1,1,1.02],ink:.9,css:'saturate(1.22) contrast(1.08) brightness(1.03)',warm:'rgba(255,200,150,.07)',leak:.4,rays:.35},
 sky:{top:0x1c62cc,mid:0x74b0ea,hor:0xd4e8f6,sun:[.75,.48,-.3],sunC:0xfff0d0,sunSize:.9,glow:.55,cl:{cover:.3,cover2:.22,speed:.8,scale:1.2,c:0xffffff,shade:0xb4c4da,soft:.17},
  ranges:[{c:0x9ab4cc,h:150,r:670,rough:1.6,snow:.55,snowC:0xf6f8fc},{c:0x8aa6bc,h:105,r:620,rough:1.8,snow:.4,snowC:0xeef2f8}]},
 weather:null},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const V3=THREE.Vector3,UP=new V3(0,1,0);
 // ---------- layout: fjord runs along z, bends east far down (-z), closes at a valley head (+z) ----------
 const cx=z=>6*Math.sin(z*.012)+(z<-150?Math.pow(-z-150,2)*.0035:0);
 const W=z=>46*ss(230,150,z);                       // half-width of the water
 const SHELF=z=>8+64*ss(-95,-40,z)*ss(120,70,z);     // east shore shelf (village) width
 const WF=[0,-72];WF[0]=cx(WF[1])-W(WF[1])+1;      // waterfall foot
 const hgt=(x,z)=>{const c=cx(z),w=W(z),r=Math.hypot(x,z);let y;
  if(x<c){const d=c-x;const wfk=Math.exp(-Math.pow((z-WF[1])/14,2));const c0=w-3+3*wfk,cw=30-22*wfk;
   y=d<w-5?-7:d<c0?lerp(-7,1.2,ss(w-5,c0,d)):1.2+128*ss(c0,c0+cw,d)+(d>c0+cw*.6?32*nz(x*.6,z*.6,1)+20*nz(x*1.5,z*1.5,1.3):0)+6*nz(x*3,z*3,2)*ss(c0,c0+6,d);}
  else{const d=x-c,sh=SHELF(z);y=d<w-5?-7:d<w?lerp(-7,1,ss(w-5,w,d)):d<w+sh?1.2+(d-w)*.07+.5*nz(x*2,z*2,2)+.4*Math.sin(x*.4)*Math.sin(z*.5):1+sh*.07+138*ss(w+sh,w+sh+34,d)+(d>w+sh+20?32*nz(x*.6,z*.6+9,1)+20*nz(x*1.5,z*1.5,1.3):0)+6*nz(x*3,z*3,2)*ss(w+sh,w+sh+6,d);}
  if(w<8)y=Math.max(y,lerp(1,40,ss(150,260,z))+4*nz(x*.8,z*.8,1));
  return y*ss(640,470,r)+lerp(0,120,ss(470,640,r))*(1-ss(640,470,r))+0;};
 const gy=(x,z)=>Math.max(hgt(x,z),0);
 // ---------- key places ----------
 const VX=z=>cx(z)+W(z),JZ=8,JX0=VX(JZ)+1,JX1=VX(JZ)-30;      // village shore line, jetty
 const LH=[[VX(18)+20,18,0],[VX(-4)+26,-4,-.25],[VX(32)+38,32,.3],[VX(2)+50,2,.1]];  // longhouses: x,z,ry
 const SHIPS0=[[cx(-10)+8,-10,0],[cx(-50)-14,-50,0],[cx(30)-18,30,0],[cx(-150)+12,-150,0]];
 const shZ=(i,t)=>SHIPS0[i][1]-28*Math.sin(t*.025)*(i===2?.6:1);
 // ---------- cameras ----------
 const cams={
  heatherLow:[[VX(-14)+6,gy(VX(-14)+6,-14)+.75,-14],[VX(-17)+5,gy(VX(-17)+5,-17)+.8,-17],[cx(-14)+8,3,-16],[cx(-24)+8,4,-24],44,16],
  shipGlide:[[cx(16)-5,2.6,16],[cx(4)-5,2.8,4],[cx(-6)+8,4,-8],[cx(-18)+8,5,-20],42,14],
  waterfallPush:[[cx(-14)-2,3.2,-14],[cx(-24)-6,3.4,-24],[WF[0],20,WF[1]],[WF[0],16,WF[1]],44,12],
  villageCrane:[[VX(10)+31,gy(VX(10)+31,10)+1.8,10],[VX(10)+30,24,13],[VX(6)+20,3,4],[cx(-20)+14,2,-40],46,10],
  highWide:[[cx(90)+6,110,90],[cx(70)+4,122,72],[cx(-200),20,-220],[cx(-220),24,-240],46,8],
  jettyWalk:[[JX0+2,3.95,JZ],[JX0-18,3.95,JZ],[JX0-40,3,JZ-30],[JX0-60,5,JZ-60],46,12],
  longhouseLow:[[LH[0][0]-9,gy(LH[0][0]-9,54)+1.1,54],[LH[0][0]-6,gy(LH[0][0]-6,49)+1.2,49],[LH[0][0]+1,3.4,27],[LH[0][0]+1.5,3.8,26],40,15]};
 const LOWP=[];for(const[nm,c]of Object.entries(cams))for(const j of[0,1])if(c[j][1]-gy(c[j][0],c[j][2])<4)LOWP.push(c[j]);
 const KEEP=[];for(const[nm,c]of Object.entries(cams))if(nm!=='highWide')for(let u=0;u<=1.001;u+=.25){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,60);KEEP.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const clearC=(x,z,r=3)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 const inHouse=(x,z)=>LH.some(([a,b,r])=>{const dx=x-a,dz=z-b,c=Math.cos(r),s=Math.sin(r),u=dx*c-dz*s,v=dx*s+dz*c;return Math.abs(u)<5.5&&Math.abs(v)<11.5;})||(x<JX0+3&&x>JX1-2&&Math.abs(z-JZ)<3);
 // ---------- ground: vertex-coloured granite strata (no stretched textures), flat-shaded facets ----------
 const gcol=(x,z,y,s)=>{if(y<-1.5)return 0x2a3a40;if(y<1.6&&s<.5)return nz(x*5,z*5,3)>0?0x6a645a:0x857c6c;
  if(s>.42){if(y>150&&s<.75)return 0xeef2f6;return y>105?0xb2a28c:y>75?0x9c968c:0x80868e;}
  if(y>150)return nz(x,z,1)>.1?0xf2f4f8:0x7a8a5a;const m=nz(x*1.8,z*1.8,2),m2=nz(x*6,z*6,3);if(y>30)return m>.3?0x4f7a34:m>-.3?(m2>.4?0x7a6a78:0x5e8a3a):0x6e8c46;
  return m>.5?(m2>0?0x6a9a40:0x5a8e36):m>-.3?(m2>.45?0x8a6a8a:0x78a648):0x86ac52;};
 {const n=340,A=650,k3=6,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,f=u=>A*(u+k3*u*u*u)/(1+k3);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+20,z=f(p.getZ(i))-40;p.setXYZ(i,x,hgt(x,z),z);}
  const gn=g.toNonIndexed();gn.computeVertexNormals();const pp=gn.attributes.position,nn=gn.attributes.normal,col=[],c=new THREE.Color();
  for(let i=0;i<pp.count;i+=3){const x=(pp.getX(i)+pp.getX(i+1)+pp.getX(i+2))/3,y=(pp.getY(i)+pp.getY(i+1)+pp.getY(i+2))/3,z=(pp.getZ(i)+pp.getZ(i+1)+pp.getZ(i+2))/3;const sl=1-nn.getY(i);c.setHex(gcol(x,z,y,sl));const v=sl>.42?.97+.03*rnd():.9+.18*rnd();for(let q=0;q<3;q++)col.push(c.r*v,c.g*v,c.b*v);}
  for(const k of Object.keys(gn.attributes))if(!['position','normal'].includes(k))gn.deleteAttribute(k);gn.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const m=add(P,gn,LM(0xffffff,{vertexColors:true}));m.castShadow=false;}
 water(P,1500,1500,[0,0,-60],{deep:0x0a2c56,shal:0x1c5476,sky:0xa8cce8,rs:.9,amp:.9,glint:1.5});
 // ---------- WATERFALL: scrolling ribbon down the cliff, foam pool and spray ----------
 const wfH=130,wfU={t:{value:0}};
 {const g=new THREE.PlaneGeometry(9,wfH,6,60),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),u=(wfH/2-y)/wfH;p.setZ(i,Math.sqrt(u)*9);p.setX(i,p.getX(i)*(1+u*.7));}
  const m=new THREE.ShaderMaterial({uniforms:wfU,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,
   vertexShader:'varying vec2 vu;void main(){vu=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float t;varying vec2 vu;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=vec2(vu.x*14.,vu.y*40.+t*6.);float s=n(q)*.6+n(q*vec2(2.,1.3)+3.)*.4;float e=smoothstep(0.,.18,vu.x)*smoothstep(1.,.82,vu.x);vec3 c=mix(vec3(.62,.8,.92),vec3(1.),smoothstep(.35,.8,s));gl_FragColor=vec4(c,e*(.55+.45*s));}`});
  const me=new THREE.Mesh(g,m);me.position.set(WF[0]-9,wfH/2-2,WF[1]);me.rotation.y=PI/2;me.renderOrder=4;P.add(me);}
 const spray=[smoke(P,[WF[0]+2,0,WF[1]],{n:18,c:0xf4f8ff,rise:1.4,spread:4,size:6,drift:[.8,0],op:.6,speed:1.4}),smoke(P,[WF[0]+5,1,WF[1]+3],{n:12,c:0xffffff,rise:1,spread:6,size:8,drift:[1.2,.3],op:.4,speed:1.1})];
 {const b=new Bld(),fm=LM(0xf4f8ff);b.cyl(9,11,.3,fm,[WF[0]+4,.05,WF[1]],null,20);b.done(P,null);}
 scatInk(P,rockG[1],rockM,40,()=>{const a=R(-1.4,1.4),r=R(6,12);return[WF[0]+Math.cos(a)*r,R(-.4,.6),WF[1]+Math.sin(a)*r,R(1,2.6),R(0,6),0x7a7e84];});
 // ---------- textures + materials ----------
 const timberTx=ctex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){const v=R(.8,1.1);x.fillStyle=`rgb(${118*v|0},${78*v|0},${48*v|0})`;x.fillRect(i*32,0,31,h);x.fillStyle='rgba(30,15,5,.55)';x.fillRect(i*32+30,0,2,h);x.strokeStyle='rgba(50,25,10,.25)';for(let k=0;k<4;k++){x.beginPath();x.moveTo(i*32+R(4,28),0);x.lineTo(i*32+R(4,28),h);x.stroke();}}},[1,1]);
 const turfTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#5e8e38';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){x.fillStyle=['rgba(40,70,20,.35)','rgba(150,180,70,.3)','rgba(110,100,50,.3)','rgba(70,110,40,.4)'][i%4];x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(8,26),R(5,16),R(0,3),0,7);x.fill();}for(let i=0;i<25;i++){x.fillStyle='rgba(150,150,140,.8)';x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(2,5),R(1.5,3.5),R(0,3),0,7);x.fill();}for(let i=0;i<1600;i++){x.strokeStyle=['rgba(40,80,20,.6)','rgba(150,190,80,.6)','rgba(90,130,40,.5)','rgba(200,190,90,.4)'][i%4];x.lineWidth=1.4;const a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R(-3,3),b-R(4,10));x.stroke();}for(let i=0;i<40;i++){x.fillStyle=['#f6e05a','#ffffff','#c070d0'][i%3];x.beginPath();x.arc(rnd()*w,rnd()*h,2,0,7);x.fill();}},[1,1]);
 const sailTx=ctex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#f2e6cc':'#c8302a';x.fillRect(i*32,0,32,h);}for(let i=0;i<600;i++){x.fillStyle=`rgba(80,40,20,${R(.02,.07)})`;x.fillRect(rnd()*w,rnd()*h,R(2,8),1);}x.fillStyle='rgba(60,20,10,.25)';x.fillRect(0,0,w,6);x.fillRect(0,h-6,w,6);},[1,1]);
 const sailTx2=ctex(256,256,(x,w,h)=>{for(let i=0;i<6;i++){x.fillStyle=i%2?'#f2e6cc':'#2a5a9a';x.fillRect(i*43,0,43,h);}},[1,1]);
 const birchTx=ctex(64,256,(x,w,h)=>{x.fillStyle='#f2eee6';x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.fillStyle=`rgba(30,30,30,${R(.5,.9)})`;x.fillRect(R(-10,50),rnd()*h,R(6,30),R(1.5,4));}},[1,1]);
 const timberM=LM(0xffffff,{map:timberTx}),timberX=LM(0xffffff,{map:rep(timberTx,1,.5)}),turfM=LM(0xd0dcb8,{map:rep(turfTx,.8,.8)}),darkW=LM(0x4a3020,{map:TX.wood}),woodM=LM(0xb08a60,{map:TX.wood}),stoneM=LM(0xffffff,{map:TX.stone}),
  ropeM=LM(0x5a4630),hullM=GL(0x6a4428,.45,0,{map:rep(TXS.plank,2,8)}),goldM=GL(0xe0a83c,.35,.4),ironM=GL(0x2a2a30,.4,.6);
 const lineB=(b,a,c,r,m)=>{const A=new V3(...a),C=new V3(...c),d=C.clone().sub(A),L=d.length();const e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()));b.a(new THREE.CylinderGeometry(r,r,L,5,1,true),m,[(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2],[e.x,e.y,e.z]);};
 // ---------- LONGSHIPS (bow +z): clinker hull, curled prow and stern, striped sail, shields, oars ----------
 const lsHull=(L,B,D,t0,tl,sx=1)=>{const g=new THREE.SphereGeometry(1,44,10,0,2*PI,t0,tl),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=Math.pow(Math.max(0,1-Math.abs(z)),.62)*.97+.03;p.setXYZ(i,x*B/2*f*sx,y*D+Math.pow(Math.abs(z),3)*1.6,z*L/2*sx);}g.computeVertexNormals();return g;};
 const SHC=[0xc8302a,0xf2c230,0x2a5a9a,0xf2eee0,0x2a8a4a].map(c=>GL(c,.4,.05));
 const longship=(sail,L=22,oarsOut=true)=>{const b=new Bld(),B=5,D=1.6;b.a(lsHull(L,B,D,PI/2,PI/2),hullM);for(let k=0;k<4;k++)b.a(lsHull(L,B,D,PI/2+.06+k*.12,.012,1.006),darkW);b.a(lsHull(L,B,D*.6,PI/2-.25,.25),hullM);
  b.a(lsHull(L,B,D,PI/2+.005,.03,1.01),goldM);{const[,dk]=hullGeo(L*.92,B*.9,1);b.a(dk,LM(0xc8a070,{map:rep(TXS.plank,1,4)}),[0,-.25,0]);}
  for(const s of[1,-1]){const tg=new THREE.TorusGeometry(.95,.18,8,20,PI*1.1);b.a(tg,hullM,[0,2.1,s*(L/2+.1)],[0,s>0?-PI/2:PI/2,0]);if(s>0){b.sph(.32,goldM,[0,3.15,L/2+.95],[1,1.1,1.5]);b.a(new THREE.ConeGeometry(.1,.45,6),goldM,[0,3.45,L/2+.85],[-.4,0,0]);}else b.tor(.35,.1,hullM,[0,3,-L/2-1.05],[0,PI/2,0]);}
  b.cyl(.16,.22,11,woodM,[0,5.2,.5],null,10);b.cyl(.12,.12,8.4,woodM,[0,9.6,.9],[0,0,PI/2],8);
  const sg=new THREE.PlaneGeometry(8,6.6,8,6),sp=sg.attributes.position;for(let i=0;i<sp.count;i++){const x=sp.getX(i),y=sp.getY(i);sp.setZ(i,1.1*(1-Math.pow(x/4,2))*(1-Math.pow((y-3.3)/6.6,2)));}sg.computeVertexNormals();
  b.a(sg,LM(0xffffff,{map:sail,side:THREE.DoubleSide}),[0,6.3,1.05]);
  lineB(b,[0,10.6,.5],[0,1.4,L/2-.5],.03,ropeM);lineB(b,[0,10.6,.5],[0,1.2,-L/2+.8],.03,ropeM);for(const s of[-1,1])lineB(b,[0,9.5,.5],[s*2.1,.9,-1.5],.025,ropeM);
  const n=Math.floor(L*.6);for(let i=0;i<n;i++){const z=-L/2*.72+i*(L*.72/n),f=Math.pow(1-Math.abs(z/(L/2)),.62)*.97+.03,hw=B/2*f+.02,y=.65+Math.pow(Math.abs(z/(L/2)),3)*1.6;for(const s of[-1,1]){const m=SHC[(i+(s>0?0:2))%5];b.cyl(.48,.48,.06,m,[s*hw,y,z],[0,0,PI/2],16);b.sph(.12,ironM,[s*(hw+.04),y,z],[.6,1,1]);b.cyl(.5,.5,.04,ironM,[s*(hw-.01),y,z],[0,0,PI/2],16);}}
  b.box(.5,.5,.8,woodM,[0,.1,-L/2+3.5]);b.box(.3,1.6,.12,woodM,[1.9,.4,-L/2+2.8],[0,0,-.3]);
  const g=b.done(P,INK1,[ropeM]);const oars=[];if(oarsOut)for(let i=0;i<8;i++)for(const s of[-1,1]){const z=-L/2*.5+i*(L*.55/8),f=Math.pow(1-Math.abs(z/(L/2)),.62),hw=B/2*f;const og=G(g,[s*hw,.45,z]);const ob=new Bld();ob.cyl(.05,.05,6,woodM,[s*3,0,0],[0,0,PI/2]);ob.box(1,.05,.28,woodM,[s*5.6,0,0]);ob.done(og,INK1);og.rotation.z=-s*.35;oars.push([og,s,i]);}
  return[g,oars];};
 const SHIPS=SHIPS0.map(([x,z],i)=>{const[g,oars]=longship(i===1?sailTx2:sailTx,i===2?18:22);g.position.set(x,.25,z);g.rotation.y=PI;return[g,oars,i];});
 // moored ship at the jetty (sail furled), and boats pulled up on the shore
 {const[g]=longship(sailTx,20,false);g.position.set(JX0-16,.2,JZ+5.2);g.rotation.y=PI/2;g.children.forEach(()=>{});}
 // ---------- VILLAGE ----------
 const vb=new Bld();
 const longhouse=(x,z,ry,L=20,w=7.4)=>{const y=gy(x,z)-.3,c=Math.cos(ry),s=Math.sin(ry),Pt=(a,h,d)=>[x+a*c+d*s,y+h,z-a*s+d*c],R3=[0,ry,0];
  vb.box(w+.6,.7,L+.6,stoneM,Pt(0,.15,0),R3);const curve=new THREE.BoxGeometry(w,2.6,L,1,1,10),cp=curve.attributes.position;for(let i=0;i<cp.count;i++){const zz=cp.getZ(i)/(L/2);cp.setX(i,cp.getX(i)*(1-.12*zz*zz));}curve.computeVertexNormals();vb.a(curve,timberM,Pt(0,1.8,0),R3);
  const rh=3.6,rf=new THREE.Shape([new THREE.Vector2(-w/2-.9,0),new THREE.Vector2(0,rh),new THREE.Vector2(w/2+.9,0)]);const rg=new THREE.ExtrudeGeometry(rf,{depth:L+.8,bevelEnabled:true,bevelSize:.25,bevelThickness:.25,bevelSegments:2}).translate(0,0,-(L+.8)/2);
  const rp=rg.attributes.position;for(let i=0;i<rp.count;i++){const zz=rp.getZ(i)/(L/2);rp.setY(i,rp.getY(i)+.5*zz*zz);}rg.computeVertexNormals();vb.a(rg,turfM,Pt(0,3,0),R3);
  for(const e of[-1,1]){const zz=e*(L/2+.45);for(const sd of[-1,1])vb.box(.18,4.4,.22,darkW,Pt(sd*1.1,5.6,zz),[0,ry,sd*.75]);vb.a(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(0,rh-.2),new THREE.Vector2(w/2,0)])),timberX,Pt(0,3.05,e*(L/2+.02)),[0,ry+(e<0?PI:0),0]);}
  for(const e of[-1,1])for(const sd of[-1,1])vb.box(5.9,.32,.34,darkW,Pt(sd*2.3,4.85+.5*Math.pow((L/2+.55)/(L/2),2),e*(L/2+.55)),[0,ry,-sd*.664]);
  for(const sd of[-1,1])for(let k=-4;k<4;k++){const z0=k/4*(L/2+.5),z1=(k+1)/4*(L/2+.5);lineB(vb,Pt(sd*(w/2+.85),3.05+.5*Math.pow(z0/(L/2),2),z0),Pt(sd*(w/2+.85),3.05+.5*Math.pow(z1/(L/2),2),z1),.16,darkW);}
  vb.box(1.3,2.2,.2,darkW,Pt(0,1.6,L/2+.05),R3);vb.box(1.8,.25,.3,woodM,Pt(0,2.85,L/2+.1),R3);for(const sd of[-1,1])vb.box(.25,2.6,.25,woodM,Pt(sd*.85,1.6,L/2+.15),R3);
  for(let k=-2;k<=2;k++)if(k)for(const sd of[-1,1])vb.box(.12,.6,.8,LM(0x2a1a10),Pt(sd*(w/2-.1*Math.abs(k)*.0+.02)*(1-.12*Math.pow(k*3.5/(L/2),2)),2,k*3.5),R3);
  for(const sd of[-1,1])for(let k=-4;k<=4;k++)vb.cyl(.13,.16,2.6,darkW,Pt(sd*(w/2+.15)*(1-.12*Math.pow(k*2.3/(L/2),2)),1.6,k*2.3),R3,8);
  return Pt(0,6.3,-L*.15);};
 const SMK=LH.map(([x,z,ry])=>longhouse(x,z,ry));
 // storehouse on stilts, drying racks with fish, woodpiles, wattle fences, barrels, carts, rune-free standing stone
 const store=(x,z,ry)=>{const y=gy(x,z),c=Math.cos(ry),s=Math.sin(ry),Pt=(a,h,d)=>[x+a*c+d*s,y+h,z-a*s+d*c],R3=[0,ry,0];for(const a of[-1.4,1.4])for(const d of[-1.4,1.4]){vb.cyl(.18,.2,1.1,stoneM,Pt(a,.55,d),R3,8);vb.box(.5,.15,.5,stoneM,Pt(a,1.15,d),R3);}
  vb.box(3.6,2.4,3.6,timberM,Pt(0,2.45,0),R3);vb.a(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-2.4,0),new THREE.Vector2(0,1.8),new THREE.Vector2(2.4,0)]),{depth:4.4,bevelEnabled:false}).translate(0,0,-2.2),turfM,Pt(0,3.65,0),R3);vb.box(.9,1.5,.1,darkW,Pt(0,2.3,1.85),R3);vb.box(.8,.1,1.6,woodM,Pt(0,.9,2.6),[.5+0,ry,0]);};
 store(VX(62)+22,62,.2);store(VX(-16)+40,-16,-.4);store(VX(26)+56,26,.5);
 const rack=(x,z,ry)=>{const y=gy(x,z),c=Math.cos(ry),s=Math.sin(ry),Pt=(a,h,d)=>[x+a*c+d*s,y+h,z-a*s+d*c],R3=[0,ry,0];for(const a of[-2.5,0,2.5])for(const sd of[-1,1])vb.box(.12,2.6,.12,woodM,Pt(a,1.2,sd*.5),[sd*.25,ry,0]);vb.box(5.4,.1,.1,woodM,Pt(0,2.3,0),R3);vb.box(5.4,.08,.08,woodM,Pt(0,1.6,0),R3);
  for(let k=0;k<12;k++){const a=-2.4+k*.43;vb.a(new THREE.ConeGeometry(.12,.8,5).rotateX(PI),LM(0xd8c8a0),Pt(a,1.85,.08),R3);vb.a(new THREE.ConeGeometry(.1,.7,5).rotateX(PI),LM(0xc8b890),Pt(a+.2,1.2,-.08),R3);}};
 rack(VX(4)+8,4,-.1);rack(VX(-8)+9,-8,.15);rack(VX(24)+7,26,.3);
 const wood=(x,z,ry)=>{const y=gy(x,z);for(let l=0;l<4;l++)for(let k=0;k<6-l;k++)vb.cyl(.17,.17,1.6,LM(k%2?0xb08a60:0x9a7448,{map:TX.wood}),[x+(k-2.5+l*.5)*.34*Math.cos(ry),y+.17+l*.3,z-(k-2.5+l*.5)*.34*Math.sin(ry)],[0,ry,PI/2]);};
 wood(LH[0][0]+4.6,31.5,.3);wood(LH[1][0]+5,-15,.2);wood(LH[2][0]-5,22,-.3);
 const fence=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/1.1),a=Math.atan2(x1-x0,z1-z0);for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n);vb.cyl(.06,.07,1.1,darkW,[x,gy(x,z)+.5,z],null,6);}
  for(const h of[.35,.6,.85]){const ab=[x0,gy(x0,z0)+h,z0],cb=[x1,gy(x1,z1)+h,z1];lineB(vb,ab,cb,.05,LM(0x8a6a40));}};
 fence(VX(40)+27,30,VX(40)+30,52);fence(VX(40)+30,52,VX(10)+62,12);fence(VX(-20)+14,-22,VX(-28)+36,-30);
 for(const[x,z]of[[JX0+3.2,JZ+2.6],[JX0+3.8,JZ-2.4],[LH[0][0]-4,26],[LH[1][0]-5,-2]])for(let k=0;k<3;k++){const xx=x+k*.7,y=gy(xx,z);vb.cyl(.32,.3,.85,GL(0x7a4a2a,.5),[xx,y+.42,z],null,12);vb.cyl(.33,.33,.06,ironM,[xx,y+.2,z],null,12);vb.cyl(.33,.33,.06,ironM,[xx,y+.65,z],null,12);}
 {const x=VX(14)+12,z=14,y=gy(x,z);vb.box(2.4,.5,1.4,woodM,[x,y+.9,z]);for(const d of[-.8,.8])vb.cyl(.55,.55,.12,woodM,[x+.3,y+.55,z+d],[PI/2,0,0],12);vb.box(.08,.08,2.2,woodM,[x-1.8,y+.8,z],[0,PI/2,.3]);vb.sph(.4,LM(0xc8b070),[x,y+1.3,z],[1.6,.5,1]);}
 // jetty on piles + ladder
 {const y=2.2;for(let x=JX0;x>JX1;x-=.5)vb.box(.46,.14,3.6,rnd()<.5?woodM:LM(0x9a7a54,{map:TX.wood}),[x,y,JZ]);for(let x=JX0-1;x>JX1;x-=3.4)for(const d of[-1.75,1.75]){vb.cyl(.17,.2,y+8,darkW,[x,y-4,JZ+d],null,8);vb.cyl(.17,.17,.8,darkW,[x,y+.4,JZ+d],null,8);}
  for(const d of[-1.75,1.75])lineB(vb,[JX0-1,y+.75,JZ+d],[JX1+1.4,y+.75,JZ+d],.05,ropeM);vb.box(.5,.4,3.6,woodM,[JX1+.2,y+.05,JZ]);for(let k=0;k<4;k++)vb.tor(.36-k*.06,.05,LM(0xd8c090),[JX0-8,y+.14+k*.07,JZ-1.1],[PI/2,0,0]);vb.box(.7,.6,.7,LM(0xc9a06a,{map:TX.wood}),[JX0-4,y+.37,JZ+1.1]);vb.box(.6,.5,.6,LM(0xc9a06a,{map:TX.wood}),[JX0-12,y+.32,JZ-1.2],[0,.4,0]);}
 // beached rowing boats
 {const[h1,d1]=hullGeo(5,1.6,.6);for(const[z,c,r]of[[-3,0xc8302a,.4],[-7,0x2a5a9a,-.2],[22,0xf2c230,.3]]){const x=VX(z)+1.5;vb.a(h1,GL(c,.4),[x,gy(x,z)+.35,z],[0,PI/2+r,.18]);vb.a(d1,LM(0xc8a070),[x,gy(x,z)+.37,z],[0,PI/2+r,.18]);}}
 // standing stones on the point
 for(let k=0;k<5;k++){const a=k*1.2,x=VX(-30)+12+Math.cos(a)*5,z=-30+Math.sin(a)*5;vb.box(R(.8,1.2),R(2,3.4),R(.5,.8),stoneM,[x,gy(x,z)+1,z],[R(-.08,.08),R(0,3),R(-.08,.08)]);}
 vb.done(P,INK1,[ropeM]);
 // turf roofs: grass tufts and flowers on both slopes
 {const T=[],F=[];LH.forEach(([x,z,ry])=>{const y0=gy(x,z)-.3,c=Math.cos(ry),s2=Math.sin(ry);for(let i=0;i<1100;i++){const a=R(-10.4,10.4),u=rnd()<.3?(rnd()<.5?R(0,.12):R(.85,.97)):R(0,.95),sd=rnd()<.5?-1:1,zz=a/10,lx=sd*(4.6)*(1-u),ly=3+3.6*u+.5*zz*zz+.22;const px=x+lx*c+a*s2,pz=z-lx*s2+a*c;(rnd()<.8?T:F).push([px,y0+ly,pz,R(.7,1.2),R(0,6),[0x5a8a30,0x7aa840,0x4a7a2a,0x9ab050][i%4]]);}});
  scat(P,tuftG,tuftM,T.length,i=>[T[i][0],T[i][1],T[i][2],R(1,1.9),T[i][4],T[i][5],R(.9,1.6)],0);
  const CLp=[];LH.forEach(([x,z,ry])=>{const y0=gy(x,z)-.3,c=Math.cos(ry),s2=Math.sin(ry);for(let i=0;i<110;i++){const a=R(-10,10),u=R(.02,.9),sd=rnd()<.5?-1:1,zz=a/10,lx=sd*4.6*(1-u),ly=3+3.6*u+.5*zz*zz+.2;CLp.push([x+lx*c+a*s2,y0+ly,z-lx*s2+a*c,R(.25,.5),R(0,6),[0x4a7a2a,0x6a9a3a,0x3e6a26,0x7a8a3a][i%4],R(.4,.6)]);}});
  scat(P,new THREE.IcosahedronGeometry(1,1),LM(0xffffff,{map:TX.leaf,flatShading:true}),CLp.length,i=>CLp[i],0);scat(P,flowerG,flowerM,F.length,i=>[F[i][0],F[i][1],F[i][2],1.3,0,[0xf6e05a,0xffffff,0xc070d0][i%3]],0);}
 const smokes=SMK.map(p=>smoke(P,p,{n:12,c:0xe6e8ee,rise:2.6,spread:.7,size:1.8,drift:[-.5,-.3],op:.55,speed:.8}));
 // ---------- vegetation: pines and birch on ledges, birch groves in the village, heather, grass, boulders ----------
 const okV=(x,z)=>!inHouse(x,z)&&hgt(x,z)>1.3;
 const PN=[],BI=[];
 for(let i=0;i<7000&&PN.length<1500;i++){const x=R(-320,360),z=R(-400,240),y=hgt(x,z);if(y<2||y>160)continue;const e=.8,s=1-new V3(hgt(x+e,z)-hgt(x-e,z),2*e,hgt(x,z+e)-hgt(x,z-e)).normalize().y;if(s>.55)continue;if(!okV(x,z))continue;if(s<.25&&y<12)continue;
  if(!clearC(x,z,4))continue;(rnd()<.72?PN:BI).push([x,y-.3,z,R(.6,1.3)*(y>70?1.2:1),R(0,6),[0x2e5a34,0x3a6a3a,0x28503a,0x467044][Math.floor(R(0,4))],R(.9,1.4)]);}
 for(let i=0;i<260;i++){const z=R(-60,70),x=VX(z)+R(4,80),y=hgt(x,z);if(y<1.3||!okV(x,z)||!clearC(x,z,3.5))continue;if(Math.abs(x-JX0)<4&&Math.abs(z-JZ)<5)continue;BI.push([x,y-.2,z,R(.5,.9),R(0,6),0,1]);}
 scatInk(P,pineGeo(0),pineM,PN.length,i=>PN[i]).forEach(m=>{if(m)m.castShadow=false;});
 {const bt=birchTx;const btM=LM(0xffffff,{map:bt});const LC=[0xc8d44a,0xb4cc44,0xdcd85a,0x9ac040,0xe0c844];[T1,T2,T3].forEach((tg,q)=>{const L=BI.filter((_,i)=>i%3===q).map(r=>[r[0],r[1],r[2],r[3]*.8,r[4],LC[Math.floor(rnd()*5)],1.25]);if(!L.length)return;scat(P,tg,leafM,L.length,i=>L[i]);scat(P,trunkG,btM,L.length,i=>[...L[i].slice(0,5),0xffffff,1.25]);});}
 const BOUL=[];for(let i=0;i<1000;i++){const z=R(-120,120),side=rnd()<.6,x=side?VX(z)+R(-2,90):cx(z)-W(z)+R(-1,6),y=gy(x,z);if(y<-.5||inHouse(x,z))continue;const s=R(.3,1.4)*(rnd()<.1?2.4:1);if(s>1&&!clearC(x,z,2.5))continue;BOUL.push([x,y+s*.1,z,s,R(0,6),[0x8a9098,0x9ea2a8,0x7a7e86,0xa8a49a][Math.floor(R(0,4))]]);}
 scatInk(P,rockG[0],rockM,BOUL.length,i=>BOUL[i]);
 const lowArea=(x,z)=>x>VX(z)-1&&x<VX(z)+95&&z>-110&&z<110;
 grass(P,22000,[cx(0)+40,cx(0)+150,-110,110],(x,z)=>hgt(x,z),()=>[0x6a9a3a,0x7aa848,0x5a8a34,0x9aa850][Math.floor(R(0,4))],{skip:(x,z)=>!lowArea(x,z)||hgt(x,z)<1||inHouse(x,z)||LOWP.some(p=>Math.hypot(x-p[0],z-p[2])<6.5),s:1.3});
 const heathG=new THREE.IcosahedronGeometry(.5,1).scale(1,.55,1);
 const HTH=scatInk(P,heathG,LM(0xffffff,{map:TX.leaf}),3600,i=>{const z=R(-110,110),x=VX(z)+R(-1,95),y=hgt(x,z);if(y<1||inHouse(x,z))return null;if(nz(x*2.5,z*2.5,3)<-.1&&i%3)return null;return[x,y+.05,z,R(.4,1.1),R(0,6),[0x8a4a8a,0xa85aa0,0x6a7a3a,0x9a6a9a,0x7a8a3a][Math.floor(R(0,5))]];});
 scat(P,flowerG,flowerM,5000,()=>{const z=R(-110,110),x=VX(z)+R(0,95),y=hgt(x,z);if(y<1||inHouse(x,z)||LOWP.some(p=>Math.hypot(x-p[0],z-p[2])<3))return null;return[x,y,z,R(1,1.8),0,[0xc070d0,0xe090e0,0xffffff,0xf6e05a][Math.floor(R(0,4))]];},0);
 {const SG=[];for(const p of LOWP)for(let i=0;i<320;i++){const a=R(0,6.3),r=R(1.2,7),x=p[0]+Math.cos(a)*r,z=p[2]+Math.sin(a)*r,y=hgt(x,z);if(y<.6||inHouse(x,z))continue;SG.push([x,y,z,R(.45,.85),R(0,6.3),[0x6a9a3a,0x7aa848,0x5a8a34,0x9aa850][i%4],R(.8,1.2)]);}scat(P,tuftG,tuftM,SG.length,i=>SG[i],0);}
 // ---------- MIST bands over the water ----------
 const MIST=[];const mistTx=ctex(256,64,(x,w,h)=>{const g=x.createRadialGradient(128,128,4,128,128,128);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.5,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.save();x.scale(1,.25);x.fillStyle=g;x.fillRect(0,0,256,256);x.restore();});
 HTH.forEach(m=>{if(m)m.castShadow=false;});
 for(let i=0;i<140&&MIST.length<60;i++){const z=R(-330,150),x=cx(z)+R(-W(z)*.8,W(z)*.8);if(!clearC(x,z,18))continue;const o=z<-60?R(.22,.38):R(.14,.26);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:mistTx,color:0xf8fafc,transparent:true,depthWrite:false,opacity:o,fog:true}));s.position.set(x,R(1.5,5),z);const w=R(40,95);s.scale.set(w,w*.13,1);P.add(s);MIST.push([s,x,R(0,6),o]);}
 const GLN=[];for(let i=0;i<45;i++){const z=R(-260,-40),x=cx(z)+R(-W(z)*.7,W(z)*.7);if(!clearC(x,z,10))continue;GLN.push([glow(P,[x,.35,z],0xfff4d8,R(.8,1.8),.8),R(0,6),R(2,4)]);}
 // ---------- giant stacked boulders form the cliff faces (layered granite, no stretched texture), pines on their ledges ----------
 {const CR=[],CF=[],CP=[],CC=[0x8a9098,0x9ea2a8,0x7a7e86,0xa8a49a,0x6a6e76,0xb0aca4],CW=[0xbaa88e,0xc8b69a,0xae9e86];for(let z=-430;z<250;z+=R(7,10))for(const side of[-1,1]){const c=cx(z),w=W(z);if(w<6)continue;for(let y=6;y<150;y+=R(11,16)){if(side<0&&Math.abs(z-WF[1])<10&&y<200)continue;let fx=null;for(let d=w-4;d<w+(side>0?SHELF(z):0)+90;d+=1.5){const x=c+side*d;if(hgt(x,z)>=y){fx=x;break;}}if(fx===null)continue;
  const sz=R(14,25),x=fx+side*sz*.55+R(-1,1),zz=z+R(-3,3),col=y>88&&rnd()<.8?CW[Math.floor(R(0,3))]:CC[(Math.floor(y/17)+(rnd()<.3?1:0))%6];(Math.hypot(x-60,zz)<240?CR:CF).push([x,y-sz*.25,zz,sz,R(0,6.3),col,R(.55,.85)]);if(rnd()<.3)for(let k=0;k<3;k++)CP.push([x-side*sz*R(.2,.6),y+sz*.38,zz+R(-sz*.4,sz*.4),R(.8,1.5),R(0,6),[0x2e5a34,0x3a6a3a,0x28503a][k],R(.9,1.3)]);}}
  const loG=(()=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.82+.22*Math.sin(x*3.1)*Math.sin(y*4.3)*Math.sin(z*3.3)+.08*Math.sin(x*9+y*7);p.setXYZ(i,x*f*1.2,Math.max(-.35,y*f*.72),z*f);}g.computeVertexNormals();return g;})();
  const crM=LM(0xffffff,{flatShading:true});[scatInk(P,rockG[0],crM,CR.length>>1,i=>CR[i*2]),scatInk(P,rockG[2],crM,CR.length>>1,i=>CR[i*2+1]),scatInk(P,loG,crM,CF.length,i=>CF[i]),scatInk(P,pineGeo(0),pineM,CP.length,i=>CP[i])].flat().forEach(m=>{if(m)m.castShadow=false;});}
 // ---------- foreground dressing in every low cam: heather, rocks, grass clumps ----------
 {const H=[],B=[];for(const[nm,c]of Object.entries(cams)){if(nm==='highWide')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],h=p[1]-gy(p[0],p[2]);if(h>4)continue;const dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L;
  for(let k=0;k<40;k++){const d=R(.9,4.5)*Math.max(h,.7)+R(0,1.5),lat=R(-.45,.45)*d,x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat,y=hgt(x,z);if(y<.6||inHouse(x,z))continue;const s=R(.2,.5)*Math.max(h,.8)*(Math.abs(lat)/d>.2?1.5:1);
   if(rnd()<.7)H.push([x,y,z,s,R(0,6),[0x8a4a8a,0xa85aa0,0x6a7a3a,0x9a6a9a][Math.floor(R(0,4))]]);else B.push([x,y+s*.15,z,s*.8,R(0,6),[0x8a9098,0x9ea2a8,0x7a7e86][Math.floor(R(0,3))]]);}}}
  if(H.length)scatInk(P,heathG,LM(0xffffff,{map:TX.leaf}),H.length,i=>H[i]);if(B.length)scatInk(P,rockG[2],rockM,B.length,i=>B[i]);}
 // ---------- life ----------
 const flock=birds(P,12,[cx(30),0,30],30,92,0xf8f8f8,2.6),gulls=birds(P,16,[cx(-20),0,-20],60,22,0xf4f4f4,1.6),ravens=birds(P,5,[VX(20)+30,0,20],30,30,0x1a1a1e,1.2);
 S.tick=t=>{wfU.t.value=t;spray.forEach(f=>f(t));smokes.forEach(f=>f(t));gulls(t);ravens(t);
  SHIPS.forEach(([g,oars,i])=>{const z=shZ(i,t);g.position.z=z;g.position.x=SHIPS0[i][0]+cx(z)-cx(SHIPS0[i][1]);g.position.y=.25+Math.sin(t*1.2+i)*.07;g.rotation.z=Math.sin(t*.9+i*2)*.025;g.rotation.x=Math.sin(t*.7+i)*.015;
   oars.forEach(([og,s,k])=>{const a=t*2.2+i;og.rotation.y=s*Math.sin(a)*.35;og.rotation.z=-s*(.35+Math.cos(a)*.12);});});
  MIST.forEach(([s,x,ph,o])=>{s.position.x=x+Math.sin(t*.05+ph)*8;s.material.opacity=o*(1+.3*Math.sin(t*.2+ph));});GLN.forEach(([g,ph,sp])=>{g.material.opacity=Math.max(0,Math.sin(t*sp+ph))*.9;});flock(t);};
 S.spots={shore:[VX(-14)+4,gy(VX(-14)+4,-14),-14],jettyEnd:[JX1+2,2.27,JZ],longhouseDoor:[LH[0][0],gy(LH[0][0],LH[0][1]+12),LH[0][1]+12],villageGreen:[VX(10)+28,gy(VX(10)+28,8),8],dryingRack:[VX(4)+8,gy(VX(4)+8,6),6],standingStones:[VX(-30)+12,gy(VX(-30)+12,-30),-30],jettyBase:[JX0+2,2.27,JZ]};
 S.cams=cams;
 S.orbit={c:[VX(8),3,6],r:75,h:60};
});
