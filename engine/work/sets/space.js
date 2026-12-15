// ===== SPACE: a moon base at night. Cratered grey plains to the horizon, white modules with orange stripes, solar arrays, rover, rocket on its pad, Earth in a black starfield.
defSet('space',{title:'Space',desc:'Moon base: cratered grey plains, a habitat of white modules with lit windows and a greenhouse dome, solar arrays, a rover leaving tracks, a rocket on its pad, radar dish, big Earth and a ringed planet in the starfield.',
 pal:['#9a9a9e moon grey','#05060c space black','#f2f2ee module white','#ff6a1a safety orange','#3a7ae0 earth blue'],
 mood:{sun:0xf4f6ff,si:3.3,sd:[-.75,.24,.42],h:.55,hc:0x8a9ac8,hg:0x3a3a44,fog:0x07080e,fn:320,ff:1500,tint:[.98,1,1.04],warm:'rgba(120,150,255,.04)',css:'saturate(1.12) contrast(1.16) brightness(1.03)',leak:0,rays:0},
 sky:{top:0x000003,mid:0x020309,hor:0x0a0c16,sun:[-.75,.16,.42],sunC:0xffffff,sunSize:.35,glow:.06,stars:1,cl:{cover:0,cover2:0},
  ranges:[{c:0x55555c,h:46,r:640,rough:1.3},{c:0x6a6a70,h:26,r:570,rough:1.6}]},
 weather:null},(S,P)=>{
 // ---- ground: rolling plain with craters (bowls + raised rims), flattened around the base
 const CR=[];for(let i=0;i<90;i++){const a=R(0,6.3),r=i<20?R(80,170):R(90,520);CR.push([Math.cos(a)*r,Math.sin(a)*r,i<20?R(4,14):R(8,46)]);}
 for(let i=0;i<40;i++)CR.push([R(-40,40),R(-40,40),R(1,3.2)]);// small ones near the base
 const hM=(x,z)=>{let y=nz(x,z,.7)*2.2+nz(x*3,z*3)*.35;const fl=cl((Math.hypot(x-5,z+5)-34)/40);y*=.2+.8*fl;
  for(const [cx,cz,r] of CR){const d=Math.hypot(x-cx,z-cz)/r;if(d>1.7)continue;const k=r<4?.35:r*.11;y+=(d<1?-(1-d*d)*k*1.1:0)+Math.exp(-Math.pow((d-1)/.22,2))*k*.55;}return y;};
 const regT=ctex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<14000;i++){const v=R(.7,1.15)*200|0;x.fillStyle=`rgba(${v},${v},${v+4},${R(.2,.6)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,3));}
  for(let i=0;i<40;i++){const cx=rnd()*w,cy=rnd()*h,r=R(3,12);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();x.fillStyle='rgba(60,60,64,.25)';x.beginPath();x.arc(cx+1,cy+1,r*.8,0,7);x.fill();}},[1,1]);
 terra(P,{w:1300,d:1300,sx:340,sz:340,h:hM,mat:LM(0xffffff,{vertexColors:true,map:rep(regT,260,260)}),col:(x,z,y,s)=>{const v=s>.25?.5:y>1.5?.72:.62+.07*Math.sin(x*.05+z*.03)+.05*nz(x*.3,z*.3);const c=new THREE.Color().setRGB(v*.98,v*.98,v);return c.getHex();}});
 scatInk(P,rockG[0],LM(0xffffff,{map:TX.stone,flatShading:true}),380,i=>{const a=R(0,6.3),r=i<120?R(8,70):R(40,260),x=Math.cos(a)*r+5,z=Math.sin(a)*r-5;return[x,hM(x,z)-.2,z,i<120?R(.2,1.1):R(.6,3.5),R(0,6),[0x9a9a9c,0x8a8a8e,0xaaaaa8][i%3],R(.6,1.1)];});
 scat(P,rockG[1],LM(0xffffff,{map:TX.stone,flatShading:true}),900,()=>{const x=R(-120,130),z=R(-130,120);return[x,hM(x,z)-.03,z,R(.04,.2),R(0,6),0x9a9a9a];},0);
 // ---- materials
 const wht=GL(0xf2f2ee,.38,.05),org=GL(0xff6a1a,.35,.05),met=GL(0x9aa0a8,.28,.75),dk=GL(0x2a2c32,.5,.3),gold=GL(0xd8a83a,.25,.9),lit=new THREE.MeshBasicMaterial({color:0xffd890}),litC=new THREE.MeshBasicMaterial({color:0x9adfff}),red=new THREE.MeshBasicMaterial({color:0xff3a2a});
 const cellT=ctex(256,256,(x,w,h)=>{x.fillStyle='#0d1a3a';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<4;i++){const g=x.createLinearGradient(i*64,j*32,i*64+60,j*32+30);g.addColorStop(0,'#1f3f8a');g.addColorStop(1,'#16306a');x.fillStyle=g;x.fillRect(i*64+2,j*32+2,60,28);x.strokeStyle='rgba(150,180,255,.25)';x.beginPath();x.moveTo(i*64+32,j*32+2);x.lineTo(i*64+32,j*32+30);x.stroke();}});
 const solar=GL(0xffffff,.22,.4,{map:cellT}),dishM=GL(0xf2f2ee,.38,.05,{side:THREE.DoubleSide});
 const b=new Bld(),glows=[],blinks=[];
 // module: horizontal cylinder with domed ends, orange bands, lit window strip, legs
 const mod=(x,z,ry,L,r=2.1)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,h,d)=>[x+a*c+d*s,r+.6+h,z-a*s+d*c],y0=hM(x,z);const Qg=(a,h,d)=>{const q=Q(a,h,d);q[1]+=y0;return q;};
  b.cyl(r,r,L,wht,Qg(0,0,0),[0,ry,PI/2],28);for(const a of[-L/2,L/2]){b.a(new THREE.SphereGeometry(r,24,12,0,PI*2,0,PI/2),wht,Qg(a,0,0),[0,ry,a>0?-PI/2:PI/2]);b.cyl(r*1.03,r*1.03,.45,org,Qg(a*.86,0,0),[0,ry,PI/2],28);}
  b.cyl(r*1.02,r*1.02,.25,org,Qg(0,0,0),[0,ry,PI/2],28);for(let i=0;i<Math.floor(L/1.4);i++){const a=-L/2+1+i*1.4;if(Math.abs(a)<.5)continue;for(const sd of[1,-1]){b.box(.8,.45,.06,lit,Qg(a,.55,sd*(r-.05)),[sd*.25,ry,0]);glows.push(Qg(a,.55,sd*(r+.25)));}}
  for(let i=0;i<4;i++)b.box(R(.4,.9),R(.3,.5),R(.4,.8),i%2?met:dk,Qg(R(-L/3,L/3),r-.05,R(-.6,.6)),[0,ry,0]);for(const a of[-L/2+1,L/2-1])for(const sd of[1,-1]){const q=Qg(a,-r,sd*r*.7);b.cyl(.09,.12,.9,met,[q[0],y0+.45,q[2]]);b.cyl(.35,.4,.08,met,[q[0],y0+.04,q[2]]);}};
 const dome=(x,z,r,o={})=>{const y=hM(x,z)+(o.lift||0);b.a(new THREE.SphereGeometry(r,32,16,0,PI*2,0,PI/2),o.mat||wht,[x,y,z]);b.cyl(r*1.02,r*1.04,.5,org,[x,y+.25,z],null,32);
  if(o.win){const n=o.win;for(let i=0;i<n;i++){const a=i/n*2*PI,rr=r*.86;b.box(.9,.5,.08,lit,[x+Math.cos(a)*rr,y+r*.48,z+Math.sin(a)*rr],[0,-a+PI/2,0]);glows.push([x+Math.cos(a)*(rr+.5),y+r*.48,z+Math.sin(a)*(rr+.5)]);}}
  if(o.ant){b.cyl(.06,.06,3,met,[x,y+r+1.4,z]);b.sph(.15,red,[x,y+r+3,z]);blinks.push(glow(P,[x,y+r+3,z],0xff3a2a,1.4,.9));}};
 // hub + three wings + greenhouse + airlock
 dome(0,0,5.2,{win:10,ant:1});mod(9,0,0,9);mod(-4.5,7.8,PI/3*2,9);mod(-4.5,-7.8,-PI/3*2,9);dome(16,0,3.4,{win:6});dome(-8,13.8,3.4,{win:6,ant:1});
 // greenhouse: glass dome with plants and a green glow
 const GX=-8,GZ=-13.8,gy=hM(GX,GZ);dome(GX,GZ,4.4,{mat:new THREE.MeshStandardMaterial({color:0xcfefff,roughness:.05,metalness:.1,envMap:ENV,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide})});
 for(let i=0;i<7;i++){const a=i/7*2*PI;b.a(new THREE.TorusGeometry(4.4,.06,4,24,PI),met,[GX,gy,GZ],[0,a,0]);}
 scat(P,bushG,leafM,26,()=>{const a=R(0,6.3),r=R(0,3.2);return[GX+Math.cos(a)*r,gy+.5,GZ+Math.sin(a)*r,R(.25,.4),R(0,6),[0x4fb04a,0x6ac850,0x3a9a40][Math.floor(R(0,3))]];});b.cyl(3.8,3.8,.5,LM(0x5a4030),[GX,gy+.25,GZ],null,24);
 glows.push([GX,gy+2,GZ]);
 {const ax=3.6,az=6.2,ar=-PI/3;b.box(2.4,2.6,3,wht,[ax,hM(ax,az)+1.3,az],[0,ar,0]);b.box(1.4,2,.1,org,[ax+Math.sin(ar)*1.55,hM(ax,az)+1.1,az+Math.cos(ar)*1.55],[0,ar,0]);b.box(.5,.3,.06,lit,[ax+Math.sin(ar)*1.6,hM(ax,az)+2.35,az+Math.cos(ar)*1.6],[0,ar,0]);}
 // solar arrays: rows of tilted panels on posts
 for(let r0=0;r0<4;r0++)for(let i=0;i<7;i++){const x=-44+i*4.6,z=10+r0*6,y=hM(x,z);b.cyl(.08,.1,1.6,met,[x,y+.8,z]);b.box(4.2,.06,2.4,solar,[x,y+1.7,z],[.6,0,0]);b.box(4.3,.1,.08,met,[x,y+1.7-Math.sin(.6)*1.2,z-Math.cos(.6)*1.2],[.6,0,0]);}
 for(let i=0;i<5;i++){const x=-46+i*7.5,z=38;b.box(.5,.5,.5,dk,[x,hM(x,z)+.25,z]);}// cable boxes
 // radar dish on a tripod
 {const x=-26,z=-26,y=hM(x,z);for(let i=0;i<3;i++){const a=i/3*2*PI;b.cyl(.12,.15,5.6,met,[x+Math.cos(a)*1.3,y+2.6,z+Math.sin(a)*1.3],[Math.sin(a)*.25,0,-Math.cos(a)*.25]);}
  const dg=new THREE.LatheGeometry(Array.from({length:12},(_,i)=>new THREE.Vector2(i*.42,i*i*.042)),40);b.a(dg,wht,[x,y+5.4,z],[-.7,.6,0]);b.a(dg,org,[x,y+5.38,z],[-.7,.6,0],[1.01,.02,1.01]);b.cyl(.06,.04,2.6,met,[x+.6,y+6.6,z+.4],[-.7,.6,0]);b.sph(.25,dk,[x+1.2,y+7.6,z+.9]);}
 // comms mast with blinking lights
 {const x=-10,z=34,y=hM(x,z);for(let i=0;i<10;i++){b.box(.9,.06,.9,met,[x,y+i*1.5+.2,z]);for(const[s1,s2]of[[1,1],[1,-1],[-1,1],[-1,-1]])b.cyl(.04,.04,1.5,met,[x+s1*.42,y+i*1.5+.95,z+s2*.42]);}b.cyl(.05,.05,4,met,[x,y+17,z]);b.sph(.18,red,[x,y+19,z]);blinks.push(glow(P,[x,y+19,z],0xff3a2a,2,.9));
  for(const h of[6,12])b.a(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.5,.15),new THREE.Vector2(.8,.4)],18),dishM,[x+.5,y+h,z],[0,0,-PI/2]);}
 // rocket on its pad + service tower + floodlights
 const RX=36,RZ=-26,ry0=hM(RX,RZ)+1.2;b.cyl(9,9.6,1.2,LM(0xb8b8b8,{map:rep(TXS.pave,6,6)}),[RX,ry0-.6,RZ],null,6);b.cyl(9.05,9.05,.12,org,[RX,ry0+.02,RZ],null,6);
 for(let i=0;i<4;i++){const a=i/4*2*PI+PI/4;b.box(.5,2.4,.5,met,[RX+Math.cos(a)*2.6,ry0+1.2,RZ+Math.sin(a)*2.6]);}
 const rk=[[0,1.8],[2.4,1.8],[2.4,2.2],[14,2.2],[15,2.05],[20,2.05],[23,1.4],[25.5,.6],[26.5,0]];b.lat(rk.map(([y,r])=>[r,y]),wht,[RX,ry0+2.4,RZ],null,32);
 for(const [y,h] of[[5,1],[14.2,.5],[20.2,.6]])b.cyl(2.25,2.25,h,org,[RX,ry0+2.4+y,RZ],null,32);for(let i=0;i<10;i++){const a=i/10*2*PI;b.box(.6,.35,.05,lit,[RX+Math.cos(a)*2.21,ry0+2.4+18,RZ+Math.sin(a)*2.21],[0,-a+PI/2,0]);}
 for(let i=0;i<4;i++){const a=i/4*2*PI;const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(2,-.6),new THREE.Vector2(2,1.2),new THREE.Vector2(0,4)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:false}).translate(0,0,-.08),org,[RX+Math.cos(a)*1.8,ry0+2.2,RZ+Math.sin(a)*1.8],[0,-a,0]);}
 b.cyl(1.2,1.6,1.4,dk,[RX,ry0+1.7,RZ],null,24);
 for(let i=0;i<20;i++){const y=ry0+i*1.4,tx=RX+6.5;for(const[s1,s2]of[[1,1],[1,-1],[-1,1],[-1,-1]])b.box(.14,1.4,.14,org,[tx+s1*1,y+.7,RZ+s2*1]);b.box(2.1,.1,.1,org,[tx,y,RZ+1]);b.box(2.1,.1,.1,org,[tx,y,RZ-1]);b.box(.1,.1,2.1,org,[tx+1,y,RZ]);b.box(.1,.1,2.1,org,[tx-1,y,RZ]);b.box(.08,1.7,.08,org,[tx+1,y+.7,RZ],[.78,0,0]);}
 for(const h of[10,19])b.box(4.4,.3,.5,met,[RX+3.4,ry0+h,RZ]);blinks.push(glow(P,[RX+6.5,ry0+28.5,RZ],0xff3a2a,1.6,.9));b.sph(.2,red,[RX+6.5,ry0+28.2,RZ]);
 for(const [x,z] of[[RX-11,RZ+9],[RX+11,RZ+9],[RX-6,RZ-13]]){const y=hM(x,z);b.cyl(.12,.15,7,met,[x,y+3.5,z]);b.box(1.6,1,.5,dk,[x,y+7.2,z],[0,Math.atan2(RX-x,RZ-z),0]);b.box(1.4,.8,.1,new THREE.MeshBasicMaterial({color:0xf4f8ff}),[x+(RX-x)*.02,y+7.2,z+(RZ-z)*.02],[0,Math.atan2(RX-x,RZ-z),0]);glows.push([x+(RX-x)*.05,y+7.2,z+(RZ-z)*.05]);}
 // supply crates, fuel tanks, a small lander leg
 for(let i=0;i<18;i++){const x=R(4,16),z=R(-17,-7),y=hM(x,z),k=i%3;if(k<2){const s=R(.8,1.3);b.box(s*1.4,s,s,k?wht:org,[x,y+s/2,z],[0,R(0,3),0]);}else{b.cyl(.7,.7,2.2,met,[x,y+.7,z],[PI/2,R(0,3),0]);}}
 // lunar lander (gold foil descent stage, grey ascent stage)
 {const x=-36,z=-8,y=hM(x,z);b.cyl(2,2,1.6,gold,[x,y+2,z],null,8);b.cyl(1.4,1.6,1.8,GL(0xb8bcc4,.4,.4),[x,y+3.7,z],null,8);b.box(1,.8,.06,dk,[x,y+3.9,z+1.5]);b.cyl(.06,.06,1.6,met,[x,y+5.2,z+.6]);b.a(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.5,.15),new THREE.Vector2(.7,.35)],16),wht,[x+.8,y+5,z-.4],[0,0,-1]);
  for(let i=0;i<4;i++){const a=i/4*2*PI+PI/4,c=Math.cos(a),s2=Math.sin(a);b.cyl(.07,.07,2.6,met,[x+c*2.3,y+1.2,z+s2*2.3],[s2*.45,0,-c*.45]);b.cyl(.4,.45,.1,met,[x+c*2.9,y+.05,z+s2*2.9]);}for(let k=0;k<5;k++)b.box(.6,.12,.3,met,[x+2.3,y+.3+k*.3,z],[0,0,0]);}
 b.done(P,INK1,[lit,litC,red,dishM]);
 glows.forEach(p=>glow(P,p,0xffc870,1.6,.6));
 // ---- rover: chassis, cabin, six wheels, dish; drives a loop and leaves tracks
 const rv=new Bld();rv.box(3.4,.5,2,wht,[0,1,0]);rv.box(1.8,1.2,1.8,wht,[.6,1.85,0]);rv.box(.06,.6,1.5,litC,[1.52,1.95,0]);rv.box(1.85,.15,1.85,org,[.6,2.5,0]);rv.box(.6,.4,1.8,dk,[-1.3,1.45,0]);
 rv.cyl(.04,.04,1.4,met,[-1,2.2,.7]);rv.a(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.4,.12),new THREE.Vector2(.55,.3)],16),wht,[-1,2.9,.7],[.6,0,0]);for(const z of[-.95,.95])rv.box(.12,.2,.3,new THREE.MeshBasicMaterial({color:0xffffff}),[1.75,1.05,z*.8]);
 const rvG=rv.done(P,INK1);const wheels=[];for(const x of[-1.2,0,1.2])for(const z of[-1.15,1.15]){const w=new Bld();w.cyl(.48,.48,.36,dk,[0,0,0],[PI/2,0,0],16);w.cyl(.3,.3,.38,met,[0,0,0],[PI/2,0,0],10);for(let k=0;k<8;k++)w.box(.1,.08,.38,met,[Math.cos(k*.785)*.47,Math.sin(k*.785)*.47,0],[0,0,k*.785]);const g=w.done(rvG,INK1);g.position.set(x,.5,z);wheels.push(g);}
 const rvL=[glow(rvG,[2.2,1.05,.76],0xffffff,2.2,.7),glow(rvG,[2.2,1.05,-.76],0xffffff,2.2,.7)];
 const rP=u=>{const a=u*2*PI;return[31+Math.cos(a)*13+Math.sin(a*2)*2,9*Math.sin(a)+19];};// loop in front of the base
 const trk=new THREE.MeshBasicMaterial({color:0x4a4a4e,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 {const pos=[];const N=400;for(const off of[-1.15,1.15])for(let i=0;i<N;i++){const [x0,z0]=rP(i/N),[x1,z1]=rP((i+1)/N);const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),nx=-dz/L,nz2=dx/L;const p0=[x0+nx*off,z0+nz2*off],p1=[x1+nx*off,z1+nz2*off],w=.2;
  const A=[p0[0]+nx*w,hM(p0[0]+nx*w,p0[1]+nz2*w)+.03,p0[1]+nz2*w],B=[p0[0]-nx*w,hM(p0[0]-nx*w,p0[1]-nz2*w)+.03,p0[1]-nz2*w],C=[p1[0]+nx*w,hM(p1[0]+nx*w,p1[1]+nz2*w)+.03,p1[1]+nz2*w],D=[p1[0]-nx*w,hM(p1[0]-nx*w,p1[1]-nz2*w)+.03,p1[1]-nz2*w];pos.push(...A,...B,...C,...B,...D,...C);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const m=new THREE.Mesh(g,trk);m.renderOrder=2;P.add(m);}
 // ---- Earth + atmosphere + ringed planet (follow the camera like the sky)
 const earthT=ctex(1024,512,(x,w,h)=>{x.fillStyle='#1d4fa8';x.fillRect(0,0,w,h);for(let i=0;i<600;i++){x.fillStyle=`rgba(${R(20,40)|0},${R(70,110)|0},${R(170,210)|0},.25)`;x.beginPath();x.arc(rnd()*w,rnd()*h,R(10,60),0,7);x.fill();}
  const land=['#4a8a3a','#6a9a4a','#a88a5a','#c8a870','#3a7a3a'];for(let c=0;c<9;c++){let cx=R(0,w),cy=R(110,400);for(let i=0;i<70;i++){cx+=R(-18,18);cy+=R(-12,12);x.fillStyle=land[(c+i)%5];x.beginPath();x.ellipse(cx,cy,R(10,40),R(8,26),R(0,3),0,7);x.fill();}}
  x.fillStyle='#f4f8ff';x.fillRect(0,0,w,34);x.fillRect(0,h-30,w,30);for(let i=0;i<260;i++){x.strokeStyle=`rgba(255,255,255,${R(.4,.85)})`;x.lineWidth=R(3,9);const cx=R(0,w),cy=R(20,h-20),r=R(10,40);x.beginPath();x.arc(cx,cy,r,R(0,3),R(3,6));x.stroke();}});
 const sky2=G(P);const earth=add(sky2,new THREE.SphereGeometry(62,64,32),new THREE.MeshLambertMaterial({map:earthT,fog:false}));earth.castShadow=earth.receiveShadow=false;const ED=new THREE.Vector3(.3,.3,-.9).normalize();earth.position.copy(ED).multiplyScalar(640);earth.rotation.set(.3,0,.2);
 const atm=new THREE.Mesh(new THREE.SphereGeometry(66,48,24),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{sd:{value:new THREE.Vector3(-.75,.24,.42).normalize()}},
  vertexShader:'varying vec3 n,v,wn;void main(){n=normalize(normalMatrix*normal);wn=normalize(mat3(modelMatrix)*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 sd;varying vec3 n,v,wn;void main(){float f=pow(1.-abs(dot(n,v)),3.);float l=clamp(dot(wn,sd)*.8+.45,0.,1.);gl_FragColor=vec4(vec3(.35,.65,1.)*f*1.6*l,1.);}'}));atm.position.copy(earth.position);sky2.add(atm);
 const PD=new THREE.Vector3(-.55,.5,-.55).normalize().multiplyScalar(700);const pl=add(sky2,new THREE.SphereGeometry(16,32,16),new THREE.MeshLambertMaterial({color:0xe8b890,fog:false}));pl.position.copy(PD);pl.castShadow=pl.receiveShadow=false;
 const ringT=ctex(256,8,(x,w)=>{for(let i=0;i<w;i++){x.fillStyle=`rgba(${230-i%17*3},${200-i%11*4},${170},${(.25+.6*Math.abs(Math.sin(i*.13)))*(i>20&&i<240?1:0)})`;x.fillRect(i,0,1,8);}});
 const rgG=new THREE.RingGeometry(20,34,64,1);{const p=rgG.attributes.position,uv=rgG.attributes.uv;for(let i=0;i<p.count;i++){uv.setXY(i,(Math.hypot(p.getX(i),p.getY(i))-20)/14,.5);}}
 const ring=new THREE.Mesh(rgG,new THREE.MeshBasicMaterial({map:ringT,transparent:true,side:THREE.DoubleSide,fog:false,depthWrite:false}));ring.position.copy(PD);ring.rotation.set(1.2,.3,.2);sky2.add(ring);
 sky2.traverse(o=>{o.frustumCulled=false;o.renderOrder=-8;});
 S.tick=t=>{sky2.position.copy(camera.position).sub(P.getWorldPosition(new THREE.Vector3()));earth.rotation.y=t*.02;
  blinks.forEach((g,i)=>g.material.opacity=Math.sin(t*3+i*1.7)>.2?.95:.05);
  const u=fr(t*.012),[x,z]=rP(u),[x2,z2]=rP(u+.002);rvG.position.set(x,hM(x,z)+.02,z);rvG.rotation.y=Math.atan2(-(z2-z),x2-x);rvG.rotation.z=(hM(x2,z2)-hM(x,z))*1.5;wheels.forEach(w=>w.rotation.z=-t*2.4);};
 S.spots={airlock:[0,hM(0,9),9.5],padEdge:[RX-8,hM(RX-8,RZ+8)+1.2,RZ+8],solar:[-30,hM(-30,7),7],dish:[-22,hM(-22,-22),-22],craterRim:[-30,hM(-30,40),40],greenhouse:[GX,gy+.5,GZ]};
 S.cams={
  lowRegolith:[[-17,hM(-17,40)+.7,40],[-6,hM(-6,30)+.8,30],[6,4,-4],[8,5,-6],42,16],
  rocketRise:[[RX-11,1.6,RZ+12],[RX-12,2.5,RZ+14],[RX,6,RZ],[RX,24,RZ],46,10],
  habitatPush:[[32,hM(32,-14)+3,-14],[24,hM(24,-10)+3.4,-10],[2,3,0],[0,3,0],44,12],
  solarGlide:[[-50,hM(-50,35)+2.5,35],[-22,hM(-22,35)+2.8,35],[-40,hM(-40,20)+1.5,20],[-12,hM(-12,20)+1.5,20],44,14],
  earthRise:[[8,hM(8,52)+1.6,52],[11,hM(11,48)+1.8,48],[40,24,-43],[43,25,-47],34,6],
  roverSide:[[28,hM(28,40)+1.6,40],[34,hM(34,41)+1.8,41],[40,hM(40,27)+1.4,27],[39,hM(39,28)+1.4,28],40,14],
  highWide:[[50,34,46],[24,46,58],[4,0,-6],[0,0,-10],46,8]};
 S.orbit={c:[6,2,-6],r:31,h:11};
});
