// ===== SNOWPEAK: blue-hour dusk in snowy mountains. Frozen lake, snow-laden pines, log cabins with warm windows and chimney smoke, pink alpenglow peaks, moon and first stars, snowfall.
defSet('snowpeak',{title:'Snow Peak',desc:'Blue-hour dusk in the snowy mountains: log cabins with warm lit windows and chimney smoke beside a frozen lake, snow-laden pines, sled and fence, lanterns, jagged peaks glowing pink, moon and first stars, gentle snowfall.',
 pal:['#3a4f8a twilight blue','#f4f8ff snow white','#f29bb5 alpenglow pink','#ffb347 warm window amber','#1f3d2e pine dark green'],
 mood:{sun:0xffc4d2,si:.95,sd:[.85,.2,.5],ink:.9,h:1.75,hc:0x9eb2ec,hg:0xa8b4dc,fog:0x7584b4,fn:60,ff:560,tint:[.96,.98,1.07],css:'saturate(1.18) contrast(1.08) brightness(1.03)',warm:'rgba(255,130,170,.05)',leak:.35,rays:.15},
 sky:{top:0x15214d,mid:0x3e5296,hor:0xe7a4b4,sun:[.85,-.04,.5],sunC:0xff9fa8,sunSize:1,glow:.9,moon:[-.25,.42,-.87],moonC:0xb4b4cc,stars:.75,cl:{cover:.22,cover2:.3,speed:.5,scale:.9,c:0xf2b4c8,shade:0x4a5490,soft:.22},
  ranges:[{c:0x4a5a90,h:150,r:670,rough:1.7,snow:.6,snowC:0xffc6d8},{c:0x3e4c82,h:105,r:610,rough:1.9,snow:.5,snowC:0xf6c8dc},{c:0x34427a,h:62,r:555,rough:1.4,snow:.35,snowC:0xdcd4f0}]},
 weather:'snow',wx:{n:2400,s:.08,op:.9}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 // --- set-local helpers: foreground dressing along every cam (never in the lens path, kept under the sight line to the subject) ---
 const dressCams=(cams,hgt,ok,n=16,dmax=11)=>{const out=[],path=[];for(const c of Object.values(cams))for(let u=0;u<=1.001;u+=.1)path.push([lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)]);
  for(const c of Object.values(cams))for(const e of[0,.5,1]){const p=c[0].map((v,i)=>lerp(v,c[1][i],e)),l=c[2].map((v,i)=>lerp(v,(c[3]||c[2])[i],e));const gy=hgt(p[0],p[2]);if(p[1]-gy>4.5)continue;
   let dx=l[0]-p[0],dz=l[2]-p[2];const L=Math.hypot(dx,dz);if(L<1.5)continue;dx/=L;dz/=L;const hw=Math.tan((c[4]||46)*PI/360)*.5625;
   for(let k=0;k<n;k++){const D=R(1.7,Math.min(dmax,L*.8));const lat=(rnd()<.5?-1:1)*R(.12,1.2)*hw*D;const x=p[0]+dx*D-dz*lat,z=p[2]+dz*D+dx*lat;if(!ok(x,z))continue;
    if(path.some(q=>Math.hypot(q[0]-x,q[1]-z)<.85))continue;const y=hgt(x,z),sl=p[1]+(l[1]-p[1])*D/L;const mh=Math.min(sl-y-.3,(p[1]-gy)*.7+.15);if(mh<.1)continue;out.push([x,y,z,mh,R(0,6.3),D]);}}return out;};

 const WY=-.12,LC=[0,-24],LR=[34,21];
 const lakeD=(x,z)=>Math.hypot((x-LC[0])/LR[0],(z-LC[1])/LR[1]);   // <1 inside the lake
 const ridge=(x,z)=>{let s=0,a=1,f=.012;for(let i=0;i<5;i++){s+=a*(1-Math.abs(Math.sin(x*f+i*1.7)*Math.cos(z*f*1.1+i*2.3)));a*=.5;f*=2.1;}return s;};
 const hgt=(x,z)=>{const r=Math.hypot(x,z+30);let y=nz(x,z,2.6)*.45+.35*Math.sin(x*.23+z*.1)*Math.sin(z*.31);y+=Math.min(30,Math.pow(Math.max(0,r-55)/70,1.5)*14)+ss(150,260,r)*(.5+.5*ridge(x,z))*14+nz(x*.4,z*.4,1)*ss(100,200,r)*6;const ld=lakeD(x,z);y=lerp(y,-.9,ss(1.12,.96,ld));return y;};
 // ---------- textures ----------
 const snowTx=ctex(512,512,(x,w,h)=>{x.fillStyle='#f2f4fa';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=['rgba(200,210,240,.35)','rgba(255,255,255,.7)','rgba(180,190,230,.25)'][i%3];x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(4,20),R(2,8),R(0,3),0,7);x.fill();}for(let i=0;i<700;i++){x.fillStyle='rgba(255,255,255,.95)';x.fillRect(rnd()*w,rnd()*h,1.4,1.4);}});
 const logTx=ctex(256,256,(x,w,h)=>{for(let j=0;j<8;j++){const v=R(.85,1.08);const g=x.createLinearGradient(0,j*32,0,j*32+32);g.addColorStop(0,`rgb(${120*v|0},${80*v|0},${52*v|0})`);g.addColorStop(.45,`rgb(${196*v|0},${146*v|0},${100*v|0})`);g.addColorStop(1,`rgb(${92*v|0},${60*v|0},${40*v|0})`);x.fillStyle=g;x.fillRect(0,j*32,w,32);x.strokeStyle='rgba(60,35,20,.3)';for(let k=0;k<3;k++){x.beginPath();x.moveTo(0,j*32+R(6,26));x.bezierCurveTo(90,j*32+R(6,26),170,j*32+R(6,26),256,j*32+R(6,26));x.stroke();}}},[1,1]);
 const rockTx=TX.stone;
 // ---------- ground ----------
 const fT=(o)=>{const n=o.n||360,A=o.A||540,k=o.k||6,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+(o.cx||0),z=f(p.getZ(i))+(o.cz||0);p.setXYZ(i,x,o.h(x,z),z);uv.setXY(i,x/o.ts,z/o.ts);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.95+.08*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=o.tex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;m.receiveShadow=true;return m;};
 const pathD=(x,z)=>{const px=-3+6*Math.sin(z*.08);return z>-6&&z<34?Math.abs(x-px):99;};
 fT({cz:-30,h:hgt,ts:6,tex:snowTx,col:(x,z,y,s)=>{if(s>.55&&y>20)return nz(x,y,3)>0?0x4a5068:0x5f6680;if(s>.4&&y>8)return 0x8a92b0;if(pathD(x,z)<1.1)return 0xc8d0e4;if(lakeD(x,z)<1.02)return 0xd8e0f0;return nz(x*3,z*3,2)>.3?0xf8faff:0xeef2fc;}});
 const iceM=new THREE.ShaderMaterial({fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0},md:{value:new THREE.Vector3(-.25,.42,-.87).normalize()}}]),
  vertexShader:'#include <fog_pars_vertex>\nvarying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:`#include <fog_pars_fragment>
uniform float t;uniform vec3 md;varying vec3 wp;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p*=2.07;a*=.5;}return s;}
float vor(vec2 p){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec2 r=o+h2(i+o)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}return sqrt(d2)-sqrt(d1);}
void main(){vec2 q=(wp.xz-vec2(${LC[0]}.,${LC[1]}.))/vec2(${LR[0]}.,${LR[1]}.);float ld=length(q);
 vec3 deep=vec3(.015,.045,.15),mid=vec3(.05,.12,.3),edge=vec3(.15,.25,.5);vec3 c=mix(deep,mid,smoothstep(.15,.7,ld+.15*fb(wp.xz*.08)));c=mix(c,edge,smoothstep(.62,.95,ld));
 float fr=fb(wp.xz*.12+3.);float frost=smoothstep(.6,.82,fr)*.35+smoothstep(.86,1.,ld)*.45;c=mix(c,vec3(.42,.5,.74),clamp(frost,0.,.85));
 vec2 cp=wp.xz*.11+vec2(fb(wp.xz*.05),fb(wp.xz*.05+7.))*1.6;float cr=smoothstep(.06,0.,vor(cp))*smoothstep(.45,.62,fb(wp.xz*.03+11.))*smoothstep(.9,.6,ld);
 c=mix(c,vec3(.62,.7,.92),cr*.8);
 vec3 v=normalize(cameraPosition-wp);float fz=pow(1.-max(v.y,0.),3.);c=mix(c,vec3(.3,.34,.62),fz*.55);
 vec3 rm=reflect(-v,vec3(0,1,0));c+=vec3(1.,.95,1.)*pow(max(dot(rm,md),0.),220.)*.5;
 float sp=step(.996,h2(floor(wp.xz*9.)).x)*(.5+.5*sin(t*3.+wp.x*7.));c+=vec3(sp*.5);
 gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`});
 {const g=new THREE.PlaneGeometry(84,56,1,1).rotateX(-PI/2);const m=new THREE.Mesh(g,iceM);m.position.set(LC[0],WY,LC[1]);m.receiveShadow=true;P.add(m);}
 // ---------- mountain ring with alpenglow (own haze, no fog so the peaks always read) ----------
 {const NA=1000,NR=110,r0=215,r1=440,pos=[],col=[],idx=[],c=new THREE.Color(),cS=new THREE.Color(0xffe2ec),cS2=new THREE.Color(0xb8c0e8),cR=new THREE.Color(0x343c62),cR2=new THREE.Color(0x454e7c),cH=new THREE.Color(0x7e8ac0);
  const PKS=[];for(let k=0;k<34;k++){const a=k/34*2*PI+R(-.08,.08),rr=R(255,385);PKS.push([Math.sin(a)*rr,Math.cos(a)*rr,R(65,135),R(75,140)]);}for(let k=0;k<40;k++){const a=R(0,6.283),rr=R(235,400);PKS.push([Math.sin(a)*rr,Math.cos(a)*rr,R(28,62),R(38,75)]);}
  const pk2=(X,Z)=>{let m=0;for(const[px,pz,hk,wk]of PKS){const dx=X-px,dz=Z-pz,d=Math.hypot(dx,dz)*(1+.12*Math.sin(Math.atan2(dz,dx)*5+hk));if(d<wk)m=Math.max(m,hk*Math.pow(1-d/wk,1.2));}return m;};
  for(let i=0;i<=NA;i++){const a=i/NA*2*PI;for(let j=0;j<=NR;j++){const u=j/NR,r=lerp(r0,r1,u);
   const X0=Math.sin(a)*r,Z0=Math.cos(a)*r;const fe=ss(0,.18,u)*ss(1,.82,u);let y=(pk2(X0,Z0)+16+14*nz(X0,Z0,3)+5*nz(X0+70,Z0-40,7)+2.2*nz(X0*2.6+11,Z0*2.6,9))*fe+4;pos.push(X0,y,-30+Z0);
   const sn=y>42+10*Math.sin(a*40+u*13)+6*Math.sin(a*130);col.push(sn?1:0,0,0);
   if(i<NA&&j<NR){const q=i*(NR+1)+j;idx.push(q,q+1,q+NR+1,q+1,q+NR+2,q+NR+1);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  {const nn=g.attributes.normal,L=new THREE.Vector3(.88,.38,-.12).normalize(),cl2=new THREE.Color(),cd=new THREE.Color(),sL=new THREE.Color(0xf4dfee),sD=new THREE.Color(0x5462ac),rL=new THREE.Color(0x8a5a76),rD=new THREE.Color(0x222852),H=new THREE.Color(0x6a78b4);
   for(let i=0;i<nn.count;i++){const n=new THREE.Vector3(nn.getX(i),nn.getY(i),nn.getZ(i));if(n.y<0)n.negate();const k=cl((n.dot(L)+.05)/.6),isS=(col[i*3]>.5&&n.y>.42)||n.y>.82;cl2.copy(isS?sD:rD).lerp(isS?sL:rL,k*k*(3-2*k));const y=pos[i*3+1];if(!isS)cl2.multiplyScalar(.84+.16*Math.sin(y*.55+nz(pos[i*3]*.5,pos[i*3+2]*.5,2)*1.5));cl2.lerp(H,cl(Math.pow(cl(1-y/75),1.8)*.8));cl2.lerp(H,cl((Math.hypot(pos[i*3],pos[i*3+2]+30)-r0)/(r1-r0))*.32);col[i*3]=cl2.r;col[i*3+1]=cl2.g;col[i*3+2]=cl2.b;}}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));m.frustumCulled=false;P.add(m);}
 // ---------- pines (dark green with snow on every tier) ----------
 const pine=(()=>{const gs=[],c=new THREE.Color();const L=6;for(let i=0;i<L;i++){const r=1.45-i*(1.15/L),h=1.5;let g=new THREE.ConeGeometry(r,h,11,3);const p=g.attributes.position;for(let j=0;j<p.count;j++){const y=p.getY(j);if(y<-.6){const a=Math.atan2(p.getZ(j),p.getX(j)),f=1+.2*Math.sin(a*11+i);p.setX(j,p.getX(j)*f);p.setZ(j,p.getZ(j)*f);p.setY(j,y-.18*Math.abs(Math.sin(a*5.5+i)));}}
   g.translate(0,1.6+i*.78,0);g=g.toNonIndexed();const pp=g.attributes.position,col=[];for(let j=0;j<pp.count;j++){const y=pp.getY(j),top=(y-(1.6+i*.78))/h+.5;const a=Math.atan2(pp.getZ(j),pp.getX(j));const sn=top>.5+.12*Math.sin(a*7+i*2)||top<.08&&Math.sin(a*11+i)>.3;if(sn)c.setRGB(.97,.98,1.04);else c.setRGB(.11+.1*top,.24+.14*top,.17+.1*top);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g);}
  const tr=new THREE.CylinderGeometry(.14,.24,1.8,7).translate(0,.9,0).toNonIndexed();const tc=[];for(let j=0;j<tr.attributes.position.count;j++)tc.push(.36,.25,.18);tr.setAttribute('color',new THREE.Float32BufferAttribute(tc,3));gs.push(tr);
  const cap=new THREE.ConeGeometry(.22,.6,8).translate(0,1.6+L*.78+.1,0).toNonIndexed();const cc=[];for(let j=0;j<cap.attributes.position.count;j++)cc.push(.97,.98,1.04);cap.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));gs.push(cap);
  for(const g of gs)for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return mergeGeometries(gs);})();
 const pM=LM(0xffffff,{vertexColors:true});
 const cams={
  cabinPush:[[-14,hgt(-14,23)+1.5,23],[-13,hgt(-13,15)+1.6,15],[-11.6,2.4,7],[-11.6,2.5,6],44,14],
  lakeLow:[[-14,WY+.7,-6],[-6,WY+.8,-8],[10,30,-170],[18,34,-170],46,10],
  sledClose:[[-4.4,hgt(-4.4,21.4)+.55,21.4],[-4.9,hgt(-4.9,20.9)+.6,20.9],[-6.6,hgt(-6.6,18.6)+.55,18.6],[-7.4,hgt(-7.4,17.4)+1.1,17.4],40,18],
  pinesGlide:[[-34,2.3,29],[-27,2.3,23.5],[-12,3,8],[-10,3,6],46,14],
  smokeRise:[[-2,1.6,22],[-4,13,26],[-12,6,6],[-14,30,-120],46,10],
  lanternPath:[[1.6,hgt(1.6,34)+1.2,34],[.6,hgt(.6,26)+1.4,26],[-3,3.4,4],[-4,4.2,-4],46,14],
  highWide:[[24,26,46],[14,32,40],[0,2,-18],[-4,6,-40],48,8]};
 const KEEP=[];for(const c of Object.values(cams))for(let u=0;u<=1;u+=.1)KEEP.push([lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)]);const clear=(x,z,r)=>KEEP.every(k=>Math.hypot(k[0]-x,k[1]-z)>r);
 const OC=[3,8],CAB=[[-12,6,.15,6.5,5.5,3],[6,13,-.35,5.5,5,2.8],[19,3,-.8,6,5,3],[-25,-3,.6,5,4.5,2.6]];
 const nearCab=(x,z,r)=>CAB.some(c=>Math.hypot(x-c[0],z-c[1])<r);
 const pines=[];for(let i=0;i<9000&&pines.length<2600;i++){const a=R(0,6.283),r=R(12,420),x=Math.sin(a)*r,z=-24+Math.cos(a)*r;const y=hgt(x,z);if(y>95||lakeD(x,z)<1.12||nearCab(x,z,8)||pathD(x,z)<2.5||!clear(x,z,5))continue;const dO=Math.hypot(x-OC[0],z-OC[1]);if(dO>14&&dO<30)continue;if(dO<14&&rnd()<.7)continue;if(z<-44&&z>-120&&Math.abs(x)<60&&rnd()<.85)continue;
  const e=1.2,sl=Math.abs(hgt(x+e,z)-hgt(x-e,z))+Math.abs(hgt(x,z+e)-hgt(x,z-e));if(sl>2.6)continue;pines.push([x,y-.2,z,dO<14?R(.6,1):r>120?R(2.2,3.6):R(1.3,2.6),R(0,6.3),[0xffffff,0xe6f0ec,0xf0f4ff][i%3]]);}
 scat(P,pine,pM,pines.filter(q=>Math.hypot(q[0],q[2]+24)<140).length,(()=>{const L=pines.filter(q=>Math.hypot(q[0],q[2]+24)<140);return i=>L[i];})());
 scat(P,pine,pM,pines.filter(q=>Math.hypot(q[0],q[2]+24)>=140).length,(()=>{const L=pines.filter(q=>Math.hypot(q[0],q[2]+24)>=140);return i=>L[i];})(),0);
 // ---------- cabins ----------
 const b=new Bld(),logM=LM(0xffffff,{map:rep(logTx,1.4,1.4)}),endM=LM(0xc8a070),roofW=LM(0x5a3a2a,{map:rep(TXS.shingle,1.5,1.5)}),snowM=LM(0xf6f8ff),stoneM=LM(0xa8a8b8,{map:TX.stone}),frame=LM(0x4a2e1e),doorM=LM(0x6a3a24,{map:TX.wood});
 const glows=[],smokes=[],lights=[];
 CAB.forEach(([x,z,ry,w,d,h],ci)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,hh,dd)=>[x+a*c+dd*s,hgt(x,z)-.15+hh,z-a*s+dd*c];const y0=hgt(x,z)-.15;
  b.box(w,h,d,logM,Q(0,h/2,0),[0,ry,0]);b.box(w+.3,.45,d+.3,stoneM,Q(0,.22,0),[0,ry,0]);
  for(const a of[-1,1])for(const e of[-1,1])for(let k=0;k<Math.floor(h/.42);k++){b.cyl(.17,.17,.5,endM,Q(a*(w/2+.05),.3+k*.42,e*(d/2+.05)),[PI/2,ry,0],8);}
  const rh=w*.48,sh=new THREE.Shape([new THREE.Vector2(-w/2-.55,-.1),new THREE.Vector2(0,rh),new THREE.Vector2(w/2+.55,-.1)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:d+1.1,bevelEnabled:false}).translate(0,0,-(d+1.1)/2),roofW,Q(0,h,0),[0,ry,0]);
  const sn=new THREE.Shape([new THREE.Vector2(-w/2-.7,-.02),new THREE.Vector2(0,rh+.42),new THREE.Vector2(w/2+.7,-.02),new THREE.Vector2(w/2+.5,-.22),new THREE.Vector2(0,rh+.12),new THREE.Vector2(-w/2-.5,-.22)]);
  b.a(new THREE.ExtrudeGeometry(sn,{depth:d+1.2,bevelEnabled:true,bevelSize:.08,bevelThickness:.1,bevelSegments:2}).translate(0,0,-(d+1.2)/2),snowM,Q(0,h+.06,0),[0,ry,0]);
  {const al=Math.atan2(rh+.42,w/2+.7),Lr=Math.hypot(w/2+.7,rh+.42);for(const e of[-1,1]){b.a(new THREE.CylinderGeometry(.16,.16,d+1.2,10).rotateX(PI/2),snowM,Q(e*(w/2+.62),h-.08,0),[0,ry,0]);
    for(const dd of[-1,1])b.a(new THREE.CylinderGeometry(.13,.13,Lr+.1,10).rotateZ(-e*(al-PI/2)),snowM,Q(e*(w/2+.7)/2,h+.04+(rh+.42)/2,dd*(d+1.2)/2),[0,ry,0]);
    for(let k=0;k<3;k++){const fq=R(.28,.78),aa=e*(w/2+.7)*fq,yt=-.02+(rh+.44)*(1-fq);b.a(new THREE.SphereGeometry(1,12,8).scale(R(.9,1.4),.2,R(.8,1.2)).rotateZ(-e*al),snowM,Q(aa,h+.06+yt-.05,R(-d/2,d/2)),[0,ry,0]);}}}
  // icicles along the eaves
  for(const e of[-1,1])for(let a=-d/2;a<=d/2;a+=.35)b.a(new THREE.ConeGeometry(.04,R(.15,.5),5).rotateX(PI),LM(0xdfeeff),Q(e*(w/2+.62),h-.4-R(0,.1),a),[0,ry,0]);
  // windows (warm), door, porch
  const win=(a,yy,dd,side)=>{const rot=side?[0,ry+PI/2,0]:[0,ry,0];b.box(.95,1.05,.08,WIN.lit,Q(a,yy,dd),rot);for(const q of[[0,.58,1.15,.12],[0,-.58,1.25,.14],[-.52,0,.12,1.2],[.52,0,.12,1.2]])b.box(side?.12:q[2],q[3],side?q[2]:.12,frame,Q(a+(side?0:q[0]),yy+q[1],dd+(side?q[0]:0)),[0,ry,0]);b.box(side?.25:1.2,.1,side?1.2:.25,snowM,Q(a+(side?Math.sign(a)*.1:0),yy-.66,dd+(side?0:.12)),[0,ry,0]);
   const gp=Q(a*1.05,yy,dd+(side?0:.35));glows.push(glow(P,gp,0xffb050,2.2,.55));};
  win(-w*.28,h*.52,d/2+.03);win(w*.28,h*.52,d/2+.03);win(-(w/2+.03),h*.52,0,1);win(w/2+.03,h*.52,0,1);
  b.box(1.05,2,.1,doorM,Q(0,1,d/2+.05),[0,ry,0]);b.box(w+.6,.18,1.8,logM,Q(0,.1,d/2+.9),[0,ry,0]);b.box(w+.6,.12,1.8,snowM,Q(0,.24,d/2+.95),[0,ry,0]);
  for(const a of[-1,1])b.cyl(.1,.1,2.4,endM,Q(a*(w/2+.15),1.2,d/2+1.7),null,8);b.box(w+.9,.12,2.2,roofW,Q(0,2.45,d/2+.9),[-.22,ry,0]);b.box(w+.9,.14,2.1,snowM,Q(0,2.58,d/2+.85),[-.22,ry,0]);
  const lp=Q(w/2-.2,2.1,d/2+1.6);b.box(.22,.32,.22,LM(0xffd080,{emissive:0xffa040,emissiveIntensity:.9}),lp);glows.push(glow(P,lp,0xffa040,1.4,.85));
  // chimney + smoke
  const cp=Q(-w*.3,h+rh*.55+.8,-d*.18);b.box(.75,rh+1.6,.75,stoneM,[cp[0],cp[1]-.3,cp[2]],[0,ry,0]);b.box(.85,.15,.85,snowM,[cp[0],cp[1]+.55,cp[2]],[0,ry,0]);smokes.push(smoke(P,[cp[0],cp[1]+.6,cp[2]],{n:12,c:0xb8bed8,rise:2,spread:.7,size:1.3,drift:[.25,.1],op:.5,speed:.7}));
  const pl=new THREE.PointLight(0xffa050,ci<2?14:8,14,1.6);pl.position.set(...Q(0,1.4,d/2+2.2));P.add(pl);lights.push(pl);
  // drifts against the walls
  for(let k=0;k<6;k++){const a=R(-w/2,w/2),e=rnd()<.5?1:-1;b.sph(R(.5,.9),snowM,Q(a,0,e*(d/2+.35)),[1.4,.5,1]);}});
 // ---------- fence, lanterns, sled, snowman, woodpile ----------
 const fw=LM(0x7a5236,{map:TX.wood});
 for(let z=-4;z<=36;z+=2.2){const px=-3+6*Math.sin(z*.08)+2.6,y=hgt(px,z);b.box(.14,1.2,.14,fw,[px,y+.5,z]);b.box(.22,.12,.22,snowM,[px,y+1.15,z]);if(z<35){const nz2=z+2.2,nx=-3+6*Math.sin(nz2*.08)+2.6,ny=hgt(nx,nz2);const L=Math.hypot(nx-px,nz2-z),ang=Math.atan2(nx-px,nz2-z);for(const yy of[.45,.9]){b.box(.07,.1,L,fw,[(px+nx)/2,(y+ny)/2+yy,(z+nz2)/2],[0,ang,0]);b.box(.1,.06,L,snowM,[(px+nx)/2,(y+ny)/2+yy+.08,(z+nz2)/2],[0,ang,0]);}}}
 for(const z of[2,12,22,32]){const px=-3+6*Math.sin(z*.08)-1.6,y=hgt(px,z);b.cyl(.06,.08,2.2,GL(0x1e2228,.4,.6),[px,y+1.1,z],null,8);b.box(.3,.4,.3,LM(0xffd890,{emissive:0xffb050,emissiveIntensity:1}),[px,y+2.35,z]);b.box(.4,.08,.4,GL(0x1e2228,.4,.6),[px,y+2.6,z]);b.box(.42,.08,.42,snowM,[px,y+2.68,z]);glows.push(glow(P,[px,y+2.35,z],0xffb050,1.6,.9));}
 // sled
 const SL=[-6.5,19];{const y=hgt(SL[0],SL[1]);for(let i=0;i<5;i++)b.box(.48,.05,.14,LM(0xb8402a,{map:TX.wood}),[SL[0],y+.42,SL[1]-.5+i*.24]);for(const sx of[-.22,.22]){b.box(.04,.05,1.3,GL(0x2a2a2e,.35,.7),[SL[0]+sx,y+.04,SL[1]]);b.a(new THREE.TorusGeometry(.17,.025,6,12,PI*.9),GL(0x2a2a2e,.35,.7),[SL[0]+sx,y+.19,SL[1]+.62],[0,PI/2,-PI*.45]);for(const zz of[-.4,.4])b.box(.04,.36,.04,LM(0x8a5a3a),[SL[0]+sx,y+.22,SL[1]+zz]);}b.cyl(.012,.012,1.6,LM(0x6a4a2a),[SL[0]+.5,y+.1,SL[1]+1.4],[1.2,0,.5],5);}
 // snowman
 {const x=2.5,z=1.5,y=hgt(x,z);b.sph(.62,snowM,[x,y+.5,z]);b.sph(.45,snowM,[x,y+1.32,z]);b.sph(.32,snowM,[x,y+1.95,z]);b.a(new THREE.ConeGeometry(.06,.38,8).rotateX(PI/2),LM(0xff7a20),[x,y+1.95,z+.45]);for(const e of[-.11,.11])b.sph(.04,LM(0x111111),[x+e,y+2.05,z+.28]);for(let i=0;i<3;i++)b.sph(.045,LM(0x111111),[x,y+1.45-i*.18,z+.44]);b.tor(.3,.08,LM(0xc8303a),[x,y+1.7,z],[PI/2,0,0]);b.cyl(.24,.24,.36,LM(0x222228),[x,y+2.38,z],null,14);b.cyl(.34,.34,.04,LM(0x222228),[x,y+2.22,z],null,14);for(const s of[-1,1])b.cyl(.02,.03,.8,LM(0x5a3a22),[x+s*.6,y+1.45,z],[0,0,s*1.1],5);}
 // woodpile beside the first cabin
 for(let i=0;i<14;i++){const r=Math.floor(i/5),k=i%5;b.cyl(.15,.15,1.1,endM,[-17.4,hgt(-17.4,10)+.17+r*.3,8.4+k*.32-r*.15],[0,0,PI/2],8);}b.box(1.3,.12,1.9,snowM,[-17.4,hgt(-17.4,10)+1.05,9]);
 b.done(P,INK1,[snowM]);
 // rocks with snow caps + drifts + boulders on the lake shore
 const capG=new THREE.SphereGeometry(1,12,6,0,2*PI,0,PI/2).scale(1.1,.45,1.05);
 const rk=[];for(let i=0;i<220;i++){const a=R(0,6.28),r=R(8,90),x=Math.sin(a)*r,z=-24+Math.cos(a)*r;const ld=lakeD(x,z);if(ld<1.03||nearCab(x,z,6)||pathD(x,z)<2||!clear(x,z,4))continue;rk.push([x,hgt(x,z)+.05,z,ld<1.25?R(.6,1.6):R(.4,1.2),R(0,6),[0x8a90a8,0x9aa0b8,0x7a8098][i%3]]);}
 scatInk(P,rockG[0],rockM,rk.length,i=>rk[i]);scat(P,capG,snowM,rk.length,i=>[rk[i][0],rk[i][1]+rk[i][3]*.42,rk[i][2],rk[i][3]*.95,rk[i][4],0xffffff],0);
 scat(P,new THREE.SphereGeometry(1,16,10),LM(0xf4f6ff,{map:snowTx}),260,()=>{const a=R(0,6.28),r=R(6,80),x=Math.sin(a)*r,z=-24+Math.cos(a)*r;if(lakeD(x,z)<1.08||nearCab(x,z,5)||pathD(x,z)<1.6||!clear(x,z,4))return null;const sc=R(.7,1.8),ys=R(.22,.34),ym=Math.min(hgt(x+sc,z),hgt(x-sc,z),hgt(x,z+sc),hgt(x,z-sc));return[x,ym-sc*ys*.3,z,sc,R(0,6),0xffffff,ys];},0);
 {const hb=new Bld(),x=8,z=-30;hb.box(1.6,1.6,1.4,LM(0xc8403a,{map:rep(TXS.plank,.5,.5)}),[x,WY+.8,z]);hb.box(1.9,.15,1.7,snowM,[x,WY+1.68,z],[0,0,.08]);hb.box(.5,1.1,.05,LM(0x3a2a20),[x,WY+.6,z+.72]);hb.cyl(.02,.02,1.6,LM(0x333),[x+.7,WY+2.2,z-.5],null,5);hb.box(.4,.25,.02,LM(0xffc040),[x+.9,WY+2.85,z-.5]);hb.cyl(.35,.35,.04,LM(0x1a2a4a),[x-1.6,WY+.03,z+1],null,14);hb.box(.5,.4,.4,LM(0x6a4a30),[x-1.2,WY+.2,z+1.8]);hb.done(P,INK1,[snowM]);glows.push(glow(P,[x,WY+1.1,z+.75],0xffb050,1.2,.5));}
 const fpG0=new THREE.CircleGeometry(1,10).rotateX(-PI/2).scale(.11,1,.2);
 // walkway to the first cabin: footprints, two lantern posts, shrubs
 scat(P,fpG0,LM(0xa8b4dc),40,i=>{const u=i/40,x=lerp(-13.6,-11.7,u)+(i%2?.16:-.16),z=lerp(21,9.6,u);return[x,hgt(x,z)+.012,z,1,-.17,0xffffff];},0);
 {const lb=new Bld();for(const[x,z]of[[-15,13],[-9,12.5]]){const y=hgt(x,z);lb.cyl(.06,.08,2,GL(0x1e2228,.4,.6),[x,y+1,z],null,8);lb.box(.3,.4,.3,LM(0xffd890,{emissive:0xffb050,emissiveIntensity:1}),[x,y+2.15,z]);lb.box(.4,.08,.4,GL(0x1e2228,.4,.6),[x,y+2.4,z]);lb.box(.42,.08,.42,LM(0xf6f8ff),[x,y+2.48,z]);glows.push(glow(P,[x,y+2.15,z],0xffb050,1.5,.9));}lb.done(P,INK1);}
 // shoreline drifts creeping onto the ice + a few wind ridges on it
 const drG=new THREE.SphereGeometry(1,18,10),drM=LM(0xf2f5ff,{map:snowTx});
 scat(P,drG,drM,170,i=>{const a=R(0,6.283),k=i<170?R(.93,1.04):R(.55,.9),x=LC[0]+Math.sin(a)*LR[0]*k,z=LC[1]+Math.cos(a)*LR[1]*k;if(!clear(x,z,2.5)||lakeD(x,z)<1.0)return null;const sc=R(1.2,3.2),ys=R(.12,.24),ym=Math.min(hgt(x+sc*.7,z),hgt(x-sc*.7,z),hgt(x,z+sc*.7),hgt(x,z-sc*.7));return[x,Math.max(WY,ym)-sc*ys*.45,z,sc,R(0,6.3),0xffffff,ys];},0);
 // path: footprints, sled runner tracks, snowy shrubs along the verges
 const fpG=new THREE.CircleGeometry(1,10).rotateX(-PI/2).scale(.11,1,.2);
 scat(P,fpG,LM(0xa8b4dc),120,i=>{const z=4+i*.26,px=-3+6*Math.sin(z*.08)+(i%2?.18:-.18)+.5;return[px,hgt(px,z)+.012,z,1,Math.cos(z*.08)*.5,0xffffff];},0);
 scat(P,new THREE.PlaneGeometry(.08,1.05).rotateX(-PI/2),LM(0x9eaad6),140,i=>{const z=-4+(i>>1)*.55,o=i%2?.62:.18,px=-3+6*Math.sin(z*.08)-.3-o;return[px,hgt(px,z)+.014,z,1,Math.cos(z*.08)*.48,0xffffff];},0);
 const shrub=(()=>{const gs=[];for(let k=0;k<5;k++){const g=new THREE.IcosahedronGeometry(R(.35,.55),1).translate(R(-.4,.4),R(.25,.5),R(-.4,.4)).toNonIndexed();const c=[];for(let j=0;j<g.attributes.position.count;j++){const yy=g.attributes.position.getY(j);yy>.45?c.push(.97,.98,1.05):c.push(.14,.26,.2);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.deleteAttribute('uv');gs.push(g);}return mergeGeometries(gs);})();
 scatInk(P,shrub,LM(0xffffff,{vertexColors:true,flatShading:true}),90,i=>{const z=R(-4,36),sd=i%2?1:-1,px=-3+6*Math.sin(z*.08)+(sd>0?R(3.3,5.5):-R(2.4,5));if(z>21||nearCab(px,z,5)||lakeD(px,z)<1.05||!clear(px,z,3.6))return null;return[px,hgt(px,z)-.05,z,R(.7,1.3),R(0,6),0xffffff];});
 // dry reeds poking through the snow at the lake edge
 grass(P,1800,[-40,40,-50,4],hgt,()=>[0xb8a070,0xa89060,0xc8b080][Math.floor(R(0,3))],{skip:(x,z)=>{const d=lakeD(x,z);return d<1.02||d>1.25;},s:1.4});
 {const fx=z=>-3+6*Math.sin(z*.08)+2.6;const DR=dressCams(cams,hgt,(x,z)=>!nearCab(x,z,4.8)&&pathD(x,z)>1.25&&!(z>-5&&z<37&&Math.abs(x-fx(z))<.7)&&Math.hypot(x-SL[0],z-SL[1])>1.6&&Math.hypot(x-2.5,z-1.5)>1.5,18);
  const dS=[],dK=[],dT=[],dP=[],dD=[];DR.forEach(([x,y,z,mh,ry],i)=>{const ice=lakeD(x,z)<1.04,k=i%4;
   if(ice)return;if(k===3){const sc=R(.5,1.2),ys=Math.min(R(.12,.25),mh/sc*1.2);dD.push([x,Math.max(ice?WY:-9,y)-sc*ys*.4,z,sc,ry,0xffffff,ys]);return;}
   for(let q=0;q<4;q++){const xx=x+R(-.6,.6),zz=z+R(-.6,.6);if(lakeD(xx,zz)>1.03)dT.push([xx,hgt(xx,zz),zz,R(.8,1.3)*Math.min(1,mh*1.5),R(0,6.3),[0xb8a070,0xa89060,0xc8b080][q%3],R(.8,1.2)]);}
   if(k===0)dS.push([x,y-.05,z,Math.min(R(.35,.6),mh/1.05),ry,0xffffff]);else if(k===1)dK.push([x,y+.03,z,Math.min(R(.2,.55),mh/.85),ry,[0x8a90a8,0x9aa0b8,0x7a8098][i%3]]);else if(mh>1.2)dP.push([x,y-.1,z,Math.min(R(.22,.4),mh/7),ry,0xffffff]);else dK.push([x,y+.03,z,Math.min(R(.2,.45),mh/.85),ry,0x8a90a8]);});
  scatInk(P,shrub,LM(0xffffff,{vertexColors:true,flatShading:true}),dS.length,i=>dS[i]);scatInk(P,rockG[1],rockM,dK.length,i=>dK[i]);scat(P,capG,snowM,dK.length,i=>[dK[i][0],dK[i][1]+dK[i][3]*.42,dK[i][2],dK[i][3]*.95,dK[i][4],0xffffff],0);
  scat(P,tuftG,tuftM,dT.length,i=>dT[i],0);scat(P,pine,pM,dP.length,i=>dP[i]);scat(P,drG,drM,dD.length,i=>dD[i],0);}
 const mHalo=glow(P,[0,0,0],0x8f96c8,150,.32);mHalo.material.fog=false;mHalo.frustumCulled=false;const MD=new THREE.Vector3(-.25,.42,-.87).normalize();
 const owls=birds(P,5,[0,0,-30],60,40,0x1a1e30,1.5);
 S.tick=t=>{mHalo.position.copy(camera.position).sub(P.position).addScaledVector(MD,690);iceM.uniforms.t.value=t;smokes.forEach(f=>f(t));owls(t);glows.forEach((g,i)=>g.material.opacity=.6+.12*Math.sin(t*3.1+i*1.7)*Math.sin(t*1.3+i));lights.forEach((l,i)=>l.intensity=(i<2?14:8)*(.92+.08*Math.sin(t*4+i)));};
 const c0=CAB[0];
 S.spots={cabinDoor:[c0[0]+Math.sin(c0[2])*(c0[4]/2+1.2),hgt(c0[0],c0[1])+.1,c0[1]+Math.cos(c0[2])*(c0[4]/2+1.2)],porch:[c0[0],hgt(c0[0],c0[1])+.1,c0[1]+3.6],lakeIce:[-4,WY,-14],sled:[SL[0]+.9,hgt(SL[0]+.9,SL[1]),SL[1]],path:[-3+6*Math.sin(20*.08),hgt(-3+6*Math.sin(1.6),20),20],snowman:[4,hgt(4,2.4),2.4],lakeShore:[-6,hgt(-6,-1.5),-1.5]};
 S.cams=cams;
 S.orbit={c:[3,1,6],r:30,h:24};
});
