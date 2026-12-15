// ===== SPACE: a moon base at night. Cratered grey plains to the horizon, panelled modules with orange bands, solar arrays, rover, rocket on its pad, a real Earth over a milky-way starfield.
defSet('space',{title:'Space',desc:'Moon base: cratered grey plains, a habitat of panelled modules with lit portholes and a greenhouse dome, solar arrays, a rover leaving tracks, a rocket on its pad, radar dish, a blue Earth and a ringed planet over the milky way.',
 pal:['#9a9a9e moon grey','#05060c space black','#e4e6ea module white','#ff6a1a safety orange','#3a7ae0 earth blue'],
 mood:{sun:0xf6f4ee,si:2.6,sd:[-.75,.24,.42],h:.75,hc:0x7d8cc0,hg:0x3a3a46,fog:0x07080e,fn:320,ff:1500,tint:[.98,1,1.04],ink:1,warm:'rgba(120,150,255,.04)',css:'saturate(1.14) contrast(1.12) brightness(1.04)',leak:0,rays:0},
 sky:{top:0x000106,mid:0x02040c,hor:0x0b0e1c,sun:[-.75,-.4,.42],sunC:0xfff8ec,sunSize:.1,glow:0,stars:0,cl:{cover:0,cover2:0},
  ranges:[{c:0x24242a,h:34,r:640,rough:1.1}]},
 weather:null},(S,P)=>{
 // ---- ground: rolling plain with craters (bowls + raised rims), flattened around the base
 const CR=[];for(let i=0;i<90;i++){const a=R(0,6.3),r=i<20?R(80,170):R(90,520);CR.push([Math.cos(a)*r,Math.sin(a)*r,i<20?R(4,14):R(8,46)]);}
 for(let i=0;i<40;i++){const x=R(-60,60),z=R(-60,60);if(Math.hypot(x-4,z+4)<26)continue;CR.push([x,z,R(1,3.2)]);}// small ones near the base, not under it
 const hM=(x,z)=>{let y=nz(x,z,.7)*2.2+nz(x*3,z*3)*.35;const fl=cl((Math.hypot(x-5,z+5)-38)/40);y*=.2+.8*fl;
  for(const [cx,cz,r] of CR){const d=Math.hypot(x-cx,z-cz)/r;if(d>1.7)continue;const k=r<4?.35:r*.11;y+=(d<1?-(1-d*d)*k*1.1:0)+Math.exp(-Math.pow((d-1)/.22,2))*k*.55;}
  const far=cl((Math.hypot(x-5,z+5)-160)/300);if(far>0)y+=far*far*(30+22*nz(x*.45,z*.45,1)+12*Math.abs(nz(x*1.6+40,z*1.6-20,1))+4*nz(x*5,z*5));return y;};
 const regT=ctex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<16000;i++){const v=R(.7,1.15)*200|0;x.fillStyle=`rgba(${v},${v},${v+4},${R(.2,.6)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,3));}
  for(let i=0;i<30;i++){const cx=rnd()*w,cy=rnd()*h,r=R(3,12);x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=2;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();x.fillStyle='rgba(60,60,64,.22)';x.beginPath();x.arc(cx+1,cy+1,r*.8,0,7);x.fill();}},[1,1]);
 terra(P,{w:1300,d:1300,sx:340,sz:340,h:hM,mat:LM(0xffffff,{vertexColors:true,map:rep(regT,260,260)}),col:(x,z,y,s)=>{const v=s>.25?.5:y>1.5?.74:.62+.07*Math.sin(x*.05+z*.03)+.05*nz(x*.3,z*.3);const w=.5+.5*Math.sin(x*.011+z*.017);const c=new THREE.Color().setRGB(v*(.97+.04*w),v*.98,v*(1.03-.03*w));return c.getHex();}});
 const CAMXZ=[[-15,34],[-2,24],[28,42],[30,41],[34,43],[15,16],[13,14],[-50,37],[-24,37],[8,52],[11,48],[22,-10],[30,-14]],nearCam=(x,z)=>CAMXZ.some(([a,c])=>Math.hypot(x-a,z-c)<7);
 scatInk(P,rockG[0],LM(0xffffff,{map:TX.stone,flatShading:true}),380,i=>{const a=R(0,6.3),r=i<120?R(12,70):R(40,260),x=Math.cos(a)*r+5,z=Math.sin(a)*r-5;if(nearCam(x,z))return null;return[x,hM(x,z)-.2,z,i<120?R(.2,1.1):R(.6,3.5),R(0,6),[0x8e8e92,0x7e7e84,0x9e9e9c][i%3],R(.6,1.1)];});
 scat(P,rockG[1],LM(0xffffff,{map:TX.stone,flatShading:true}),900,()=>{const x=R(-120,130),z=R(-130,120);return[x,hM(x,z)-.03,z,R(.04,.2),R(0,6),0x8e8e90];},0);
 // ---- textures + materials (matte-ish so nothing blows out)
 const panT=ctex(512,512,(x,w,h)=>{x.fillStyle='#e6e7ea';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=R(214,236)|0;x.fillStyle=`rgb(${v},${v+1},${v+4})`;x.fillRect(i*128+2,j*128+2,124,124);
   const g=x.createLinearGradient(0,j*128+70,0,j*128+128);g.addColorStop(0,'rgba(120,110,100,0)');g.addColorStop(1,`rgba(120,110,100,${R(0,.16)})`);x.fillStyle=g;x.fillRect(i*128+2,j*128+2,124,124);
   x.fillStyle='rgba(70,74,84,.55)';for(const[a,b]of[[8,8],[120,8],[8,120],[120,120],[64,8],[64,120]])x.fillRect(i*128+a-2,j*128+b-2,4,4);
   if(rnd()<.3){x.fillStyle='rgba(60,64,74,.5)';x.fillRect(i*128+30,j*128+40,R(20,50),R(10,30));x.strokeStyle='rgba(40,44,54,.6)';x.lineWidth=2;x.strokeRect(i*128+28,j*128+38,40,26);}
   if(rnd()<.25){x.fillStyle='rgba(40,44,54,.45)';for(let k=0;k<5;k++)x.fillRect(i*128+80,j*128+30+k*8,30,3);}}
  x.strokeStyle='rgba(40,44,52,.75)';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.stroke();x.beginPath();x.moveTo(0,i*128);x.lineTo(w,i*128);x.stroke();}},[1,1]);
 const crateT=ctex(256,256,(x,w,h)=>{x.fillStyle='#f0eeea';x.fillRect(0,0,w,h);x.fillStyle='#e4e2dc';x.fillRect(24,24,208,208);x.strokeStyle='#8d9098';x.lineWidth=6;x.strokeRect(24,24,208,208);x.fillStyle='#ff6a1a';for(const[a,b]of[[0,0],[204,0],[0,204],[204,204]])x.fillRect(a,b,52,52);
  x.save();x.beginPath();x.rect(40,150,176,30);x.clip();for(let i=-2;i<12;i++){x.fillStyle=i%2?'#222':'#f2c21a';x.beginPath();x.moveTo(40+i*22,180);x.lineTo(62+i*22,150);x.lineTo(84+i*22,150);x.lineTo(62+i*22,180);x.fill();}x.restore();
  x.fillStyle='#3a6ab0';x.fillRect(50,60,40,40);x.fillStyle='#666b74';x.fillRect(110,64,90,8);x.fillRect(110,80,70,8);});
 const habM=GL(0xffffff,.62,.05,{map:rep(panT,4,2),envMapIntensity:.3}),wht=GL(0xdcdee3,.55,.05,{envMapIntensity:.35}),org=GL(0xf2651e,.5,.05,{envMapIntensity:.35}),met=GL(0x9aa0a8,.35,.7,{envMapIntensity:.5}),dk=GL(0x2a2c32,.55,.3),gold=GL(0xd8a83a,.3,.85,{envMapIntensity:.5}),
  lit=new THREE.MeshBasicMaterial({color:0xe8b468}),litC=new THREE.MeshBasicMaterial({color:0x7cc8e8}),red=new THREE.MeshBasicMaterial({color:0xff3a2a}),glass=GL(0x1a2838,.12,.3,{envMapIntensity:.9}),crateM=LM(0xffffff,{map:crateT});
 const cellT=ctex(256,256,(x,w,h)=>{x.fillStyle='#0d1a3a';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<4;i++){const g=x.createLinearGradient(i*64,j*32,i*64+60,j*32+30);g.addColorStop(0,'#2a4c9a');g.addColorStop(1,'#16306a');x.fillStyle=g;x.fillRect(i*64+2,j*32+2,60,28);x.strokeStyle='rgba(150,180,255,.25)';x.beginPath();x.moveTo(i*64+32,j*32+2);x.lineTo(i*64+32,j*32+30);x.stroke();}});
 const solar=GL(0xffffff,.3,.4,{map:cellT,envMapIntensity:.5}),dishM=GL(0xe4e6ea,.5,.05,{side:THREE.DoubleSide,envMapIntensity:.3});
 // rounded box (bevelled) geometry
 const rbox=(w,h,d,r=.12)=>{const s=new THREE.Shape(),a=w/2-r,c=h/2-r;s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-c);s.lineTo(w/2,c);s.quadraticCurveTo(w/2,h/2,a,h/2);s.lineTo(-a,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,c);s.lineTo(-w/2,-c);s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);
  return new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,d-2*r),bevelEnabled:true,bevelSize:r*.9,bevelThickness:r,bevelSegments:3,curveSegments:4}).translate(0,0,-(d-2*r)/2);};
 const b=new Bld(),glows=[],blinks=[];
 // porthole: metal ring + warm glass, facing direction ang (y-rotation)
 const port=(p,ang,s=.42)=>{b.a(new THREE.TorusGeometry(s,.08,6,20),met,p,[0,ang,0]);b.a(new THREE.CircleGeometry(s,20),lit,[p[0]-Math.sin(ang)*.01,p[1],p[2]-Math.cos(ang)*.01],[0,ang,0]);glows.push([p[0]+Math.sin(ang)*.3,p[1],p[2]+Math.cos(ang)*.3]);};
 // module: horizontal panelled cylinder with domed ends, orange bands, portholes, handrail, pipes, legs
 const mod=(x,z,ry,L,r=2.1)=>{const c=Math.cos(ry),s=Math.sin(ry),y0=hM(x,z),Qg=(a,h,d)=>[x+a*c+d*s,r+.6+h+y0,z-a*s+d*c];
  b.cyl(r,r,L,habM,Qg(0,0,0),[0,ry,PI/2],32);for(const a of[-L/2,L/2]){b.a(new THREE.SphereGeometry(r,28,12,0,PI*2,0,PI/2),habM,Qg(a,0,0),[0,ry,a>0?-PI/2:PI/2]);b.cyl(r*1.03,r*1.03,.45,org,Qg(a*.86,0,0),[0,ry,PI/2],32);}
  b.cyl(r*1.025,r*1.025,.25,org,Qg(0,0,0),[0,ry,PI/2],32);
  for(let i=0;i<Math.floor(L/2.2);i++){const a=-L/2+1.6+i*2.2;if(Math.abs(a)<.6||a>L/2-1.2)continue;for(const sd of[1,-1])port(Qg(a,.25,sd*(r+.02)),ry+(sd<0?PI:0));}
  for(const sd of[1,-1]){b.cyl(.05,.05,L*.8,met,Qg(0,1.1,sd*(r*.82+.12)),[0,ry,PI/2],8);for(let k=0;k<4;k++)b.cyl(.04,.04,.25,met,Qg(-L*.3+k*L*.2,1.05,sd*(r*.82)),[sd*.6,ry,0],6);}
  b.cyl(.12,.12,L*.9,GL(0x8a8e96,.4,.6),Qg(0,-.9,r*.82),[0,ry,PI/2],10);b.cyl(.09,.09,L*.9,org,Qg(0,-1.15,r*.72),[0,ry,PI/2],10);
  for(let i=0;i<3;i++)b.a(rbox(R(.6,1),R(.35,.5),R(.5,.8),.06),i%2?met:dk,Qg(-L/3+i*L/3,r-.02,R(-.4,.4)),[0,ry,0]);
  for(const a of[-L/2+1,L/2-1])for(const sd of[1,-1]){const q=Qg(a,-r,sd*r*.7);b.cyl(.09,.12,.9,met,[q[0],y0+.45,q[2]]);b.cyl(.35,.4,.08,met,[q[0],y0+.04,q[2]]);}};
 const dome=(x,z,r,o={})=>{const y=hM(x,z)+(o.lift||0);b.a(new THREE.SphereGeometry(r,36,16,0,PI*2,0,PI/2),o.mat||habM,[x,y,z]);b.cyl(r*1.02,r*1.04,.5,org,[x,y+.25,z],null,36);
  if(o.win){const n=o.win;for(let i=0;i<n;i++){const a=i/n*2*PI+.3,rr=r*.88,yy=r*.45;port([x+Math.cos(a)*rr,y+yy,z+Math.sin(a)*rr],PI/2-a,.4);}}
  if(o.ant){b.cyl(.06,.06,3,met,[x,y+r+1.4,z]);b.sph(.15,red,[x,y+r+3,z]);blinks.push(glow(P,[x,y+r+3,z],0xff3a2a,.6,.8));}
  if(o.mat==null)b.a(new THREE.TorusGeometry(r*.55,.05,6,40),met,[x,y+r*.84,z],[PI/2,0,0]);};
 // hub + three wings + end domes
 dome(0,0,5.2,{win:9,ant:1});mod(9,0,0,9);mod(-4.5,7.8,PI/3*2,9);mod(-4.5,-7.8,-PI/3*2,9);dome(16,0,3.4,{win:6});dome(-8,13.8,3.4,{win:6,ant:1});
 // greenhouse: glass dome with plants and soft grow light
 const GX=-8,GZ=-13.8,gy=hM(GX,GZ);dome(GX,GZ,4.4,{mat:new THREE.MeshStandardMaterial({color:0xcfefff,roughness:.08,metalness:.1,envMap:ENV,envMapIntensity:.6,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide})});
 for(let i=0;i<7;i++){const a=i/7*2*PI;b.a(new THREE.TorusGeometry(4.4,.06,4,24,PI),met,[GX,gy,GZ],[0,a,0]);}
 scat(P,bushG,leafM,26,()=>{const a=R(0,6.3),r=R(0,3.2);return[GX+Math.cos(a)*r,gy+.5,GZ+Math.sin(a)*r,R(.25,.4),R(0,6),[0x4fb04a,0x6ac850,0x3a9a40][Math.floor(R(0,3))]];});b.cyl(3.8,3.8,.5,LM(0x5a4030),[GX,gy+.25,GZ],null,24);
 glow(P,[GX,gy+2,GZ],0x9aff9a,5,.18);
 // airlock: panelled box with rounded edges, orange hatch, porthole, steps and a lamp
 const AX=4.2,AZ=6.6,AR=-PI/3,ay=hM(AX,AZ),Ad=(a,h,d)=>[AX+a*Math.cos(AR)+d*Math.sin(AR),ay+h,AZ-a*Math.sin(AR)+d*Math.cos(AR)];
 b.a(rbox(2.6,2.8,3.2,.25),habM,Ad(0,1.4,0),[0,AR,0]);b.a(rbox(1.5,2.1,.2,.08),org,Ad(0,1.15,1.62),[0,AR,0]);b.a(new THREE.TorusGeometry(.3,.06,6,16),met,Ad(0,1.6,1.74),[0,AR,0]);b.a(new THREE.CircleGeometry(.3,16),litC,Ad(0,1.6,1.73),[0,AR,0]);
 for(let k=0;k<3;k++)b.box(1.5,.12,.4,met,Ad(0,.12+k*.0,1.9+k*.4),[0,AR,0]);b.box(.4,.25,.2,lit,Ad(0,2.55,1.7),[0,AR,0]);glows.push(Ad(0,2.6,2));
 // supply crates stacked neatly on two pallets beside the airlock
 const crate=(p,s,ry,m=crateM)=>{b.a(new THREE.BoxGeometry(s,s,s),m,[p[0],p[1]+s/2,p[2]],[0,ry,0]);};
 const crateO=LM(0xffb070,{map:crateT});const pallet=(px,pz,ry,lay)=>{const y=hM(px,pz);b.box(2.3,.16,2.3,LM(0x8a6a48,{map:TX.wood}),[px,y+.08,pz],[0,ry,0]);const c=Math.cos(ry),s=Math.sin(ry);
  lay.forEach(([a,d,l],k)=>crate([px+a*c+d*s,y+.16+l*1.02,pz-a*s+d*c],1,ry,k%3==1?crateO:crateM));};
 pallet(7.8,9.6,AR,[[-.55,-.55,0],[.55,-.55,0],[-.55,.55,0],[.55,.55,0],[-.55,-.55,1],[.55,-.55,1],[-.55,.55,1],[0,0,2]]);
 pallet(10.4,7.6,AR+.1,[[-.55,0,0],[.55,0,0],[0,0,1]]);
 // fuel tanks on a rack, piped to the hub
 {const FX=12,FZ=-11,fy=hM(FX,FZ),fr=-.35,Fd=(a,h,d)=>[FX+a*Math.cos(fr)+d*Math.sin(fr),fy+h,FZ-a*Math.sin(fr)+d*Math.cos(fr)];
  for(const a of[-2.4,-.8,.8,2.4]){for(const d of[-1.2,1.2])b.box(.14,2.6,.14,met,Fd(a,1.3,d),[0,fr,0]);b.box(.12,.12,2.6,met,Fd(a,.9,0),[0,fr,0]);b.box(.12,.12,2.6,met,Fd(a,2.2,0),[0,fr,0]);}
  for(const h of[.2,2.6])for(const d of[-1.2,1.2])b.box(5,.12,.12,met,Fd(0,h,d),[0,fr,0]);
  for(const[h,d]of[[1.25,-.6],[1.25,.6],[2.55,0]]){b.cyl(.58,.58,4.2,wht,Fd(0,h,d),[0,fr,PI/2],24);for(const a of[-2.1,2.1])b.a(new THREE.SphereGeometry(.58,20,10,0,PI*2,0,PI/2),wht,Fd(a,h,d),[0,fr,a>0?-PI/2:PI/2]);b.cyl(.6,.6,.3,org,Fd(-1.2,h,d),[0,fr,PI/2],24);b.cyl(.6,.6,.3,org,Fd(1.2,h,d),[0,fr,PI/2],24);b.cyl(.12,.12,.3,dk,Fd(2.8,h,d),[0,fr,PI/2],8);}
  const pts=[Fd(-2.8,.25,0),[9,hM(9,-6)+.25,-6],[5,hM(5,-4)+.25,-4.2],[3,hM(3,-3.5)+.25,-3.5]].map(q=>new THREE.Vector3(...q));b.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),30,.1,8),org);}
 // ground cables from the solar field to the hub
 for(const[ox,oz]of[[-18,14],[-18,20],[-18,26]]){const pts=[];for(let i=0;i<=10;i++){const u=i/10,x=lerp(ox,-4,u)+Math.sin(u*7)*.6,z=lerp(oz,5,u);pts.push(new THREE.Vector3(x,hM(x,z)+.06,z));}b.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.06,6),dk);}
 // solar arrays: rows of tilted panels on posts with frames
 for(let r0=0;r0<4;r0++)for(let i=0;i<7;i++){const x=-44+i*4.6,z=12+r0*6,y=hM(x,z);b.cyl(.08,.1,1.6,met,[x,y+.8,z]);b.box(4.2,.06,2.4,solar,[x,y+1.7,z],[.6,0,0]);b.box(4.3,.1,.08,met,[x,y+1.7-Math.sin(.6)*1.2,z-Math.cos(.6)*1.2],[.6,0,0]);b.box(4.3,.1,.08,met,[x,y+1.7+Math.sin(.6)*1.2,z+Math.cos(.6)*1.2],[.6,0,0]);}
 for(let r0=0;r0<4;r0++){const x=-14.5,z=12+r0*6;b.a(rbox(.7,.8,.5,.05),dk,[x,hM(x,z)+.4,z]);b.box(.3,.12,.02,litC,[x,hM(x,z)+.6,z+.26]);}
 // radar dish on a tripod
 {const x=-30,z=-30,y=hM(x,z);b.cyl(2.6,2.9,.5,LM(0xa4a4a8,{map:rep(TXS.pave,2,2)}),[x,y+.1,z],null,24);b.cyl(2.65,2.65,.08,org,[x,y+.36,z],null,24);
  b.cyl(.75,1.05,2.6,wht,[x,y+1.6,z],null,20);b.cyl(1.1,1.1,.35,met,[x,y+2.95,z],null,20);b.a(rbox(1.6,.9,1.4,.1),wht,[x,y+3.5,z]);
  for(const s2 of[-1,1])b.box(.25,2.4,.5,met,[x+s2*1.15,y+4.6,z]);b.cyl(.18,.18,2.5,met,[x,y+5.4,z],[0,0,PI/2],10);
  const dg=new THREE.LatheGeometry(Array.from({length:12},(_,i)=>new THREE.Vector2(i*.42,i*i*.042)),40);b.a(dg,dishM,[x,y+5.4,z],[-.7,0,0]);b.a(dg,org,[x,y+5.36,z],[-.7,0,0],[1.01,.02,1.01]);
  const ax=[0,Math.cos(.7),-Math.sin(.7)];b.cyl(.06,.05,2.4,met,[x,y+5.4+ax[1]*1.3,z+ax[2]*1.3],[-.7,0,0],8);b.sph(.28,dk,[x,y+5.4+ax[1]*2.5,z+ax[2]*2.5]);
  b.box(.6,.9,.5,dk,[x+1.6,y+.85,z+1.2]);}
 // comms mast with blinking light
 {const x=-14,z=44,y=hM(x,z);for(let i=0;i<10;i++){b.box(.9,.06,.9,met,[x,y+i*1.5+.2,z]);for(const[s1,s2]of[[1,1],[1,-1],[-1,1],[-1,-1]])b.cyl(.04,.04,1.5,met,[x+s1*.42,y+i*1.5+.95,z+s2*.42]);}b.cyl(.05,.05,4,met,[x,y+17,z]);b.sph(.18,red,[x,y+19,z]);blinks.push(glow(P,[x,y+19,z],0xff3a2a,.8,.8));
  for(const h of[6,12])b.a(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.5,.15),new THREE.Vector2(.8,.4)],18),dishM,[x+.5,y+h,z],[0,0,-PI/2]);}
 // rocket on its pad + service tower + floodlights
 const RX=46,RZ=-32,ry0=hM(RX,RZ)+1.2;b.cyl(9,9.6,1.2,LM(0xb0b0b4,{map:rep(TXS.pave,6,6)}),[RX,ry0-.6,RZ],null,6);b.cyl(9.05,9.05,.12,org,[RX,ry0+.02,RZ],null,6);
 for(let i=0;i<4;i++){const a=i/4*2*PI+PI/4;b.box(.5,2.4,.5,met,[RX+Math.cos(a)*2.6,ry0+1.2,RZ+Math.sin(a)*2.6]);}
 const rk=[[0,1.8],[2.4,1.8],[2.4,2.2],[14,2.2],[15,2.05],[20,2.05],[23,1.4],[25.5,.6],[26.5,0]];b.lat(rk.map(([y,r])=>[r,y]),wht,[RX,ry0+2.4,RZ],null,40);
 for(const [y,h] of[[5,1],[14.2,.5],[20.2,.6]])b.cyl(2.25,2.25,h,org,[RX,ry0+2.4+y,RZ],null,40);for(let i=0;i<10;i++){const a=i/10*2*PI;b.a(new THREE.CircleGeometry(.28,14),lit,[RX+Math.cos(a)*2.07,ry0+2.4+18,RZ+Math.sin(a)*2.07],[0,PI/2-a,0]);b.a(new THREE.TorusGeometry(.28,.05,6,14),met,[RX+Math.cos(a)*2.07,ry0+2.4+18,RZ+Math.sin(a)*2.07],[0,PI/2-a,0]);}
 for(let i=0;i<4;i++){const a=i/4*2*PI;const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(2,-.6),new THREE.Vector2(2,1.2),new THREE.Vector2(0,4)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2}).translate(0,0,-.08),org,[RX+Math.cos(a)*1.8,ry0+2.2,RZ+Math.sin(a)*1.8],[0,-a,0]);}
 b.cyl(1.2,1.6,1.4,dk,[RX,ry0+1.7,RZ],null,24);
 for(let i=0;i<20;i++){const y=ry0+i*1.4,tx=RX+6.5;for(const[s1,s2]of[[1,1],[1,-1],[-1,1],[-1,-1]])b.box(.14,1.4,.14,org,[tx+s1*1,y+.7,RZ+s2*1]);b.box(2.1,.1,.1,org,[tx,y,RZ+1]);b.box(2.1,.1,.1,org,[tx,y,RZ-1]);b.box(.1,.1,2.1,org,[tx+1,y,RZ]);b.box(.1,.1,2.1,org,[tx-1,y,RZ]);b.box(.08,1.7,.08,org,[tx+1,y+.7,RZ],[.78,0,0]);}
 for(const h of[10,19])b.box(4.4,.3,.5,met,[RX+3.4,ry0+h,RZ]);blinks.push(glow(P,[RX+6.5,ry0+28.5,RZ],0xff3a2a,1.4,.9));b.sph(.2,red,[RX+6.5,ry0+28.2,RZ]);
 const flM=new THREE.MeshBasicMaterial({color:0xe8ecf4});
 for(const [x,z] of[[RX-11,RZ+9],[RX+11,RZ+9],[RX-6,RZ-13]]){const y=hM(x,z),ra=Math.atan2(RX-x,RZ-z);b.cyl(.12,.15,7,met,[x,y+3.5,z]);b.a(rbox(1.6,1,.5,.08),dk,[x,y+7.2,z],[0,ra,0]);b.box(1.3,.75,.05,flM,[x+Math.sin(ra)*.27,y+7.2,z+Math.cos(ra)*.27],[0,ra,0]);glows.push([x+Math.sin(ra)*.6,y+7.2,z+Math.cos(ra)*.6]);}
 // science kit: seismometer tripods + a flag (no markings) near the crater rim
 for(const[x,z]of[[-22,34],[-26,38]]){const y=hM(x,z);for(let i=0;i<3;i++){const a=i/3*2*PI;b.cyl(.025,.025,1.1,met,[x+Math.cos(a)*.25,y+.5,z+Math.sin(a)*.25],[Math.sin(a)*.25,0,-Math.cos(a)*.25]);}b.a(rbox(.4,.3,.4,.04),gold,[x,y+1.05,z]);}
 {const x=-18,z=30,y=hM(x,z);b.cyl(.03,.03,2.6,met,[x,y+1.3,z]);b.box(1.3,.8,.02,org,[x+.66,y+2.2,z]);b.box(.42,.28,.025,wht,[x+.32,y+2.4,z]);}
 // lunar lander (gold foil descent stage, grey ascent stage)
 {const x=-36,z=-8,y=hM(x,z);b.cyl(2,2,1.6,gold,[x,y+2,z],null,8);b.cyl(1.4,1.6,1.8,GL(0xb8bcc4,.45,.4),[x,y+3.7,z],null,8);b.box(1,.8,.06,glass,[x,y+3.9,z+1.5]);b.cyl(.06,.06,1.6,met,[x,y+5.2,z+.6]);b.a(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.5,.15),new THREE.Vector2(.7,.35)],16),dishM,[x+.8,y+5,z-.4],[0,0,-1]);
  for(let i=0;i<4;i++){const a=i/4*2*PI+PI/4,c=Math.cos(a),s2=Math.sin(a);b.cyl(.07,.07,2.6,met,[x+c*2.3,y+1.2,z+s2*2.3],[s2*.45,0,-c*.45]);b.cyl(.4,.45,.1,met,[x+c*2.9,y+.05,z+s2*2.9]);}for(let k=0;k<5;k++)b.box(.6,.12,.3,met,[x+2.3,y+.3+k*.3,z],[0,0,0]);}
 // storage huts (half-cylinder quonsets) and a cargo trailer
 for(const[x,z,ry]of[[22,-17,.5],[25,-12,.5],[-19,-2,1.3]]){const y=hM(x,z),c=Math.cos(ry),s2=Math.sin(ry);b.a(new THREE.CylinderGeometry(2.2,2.2,6,24,1,false,0,PI),habM,[x,y,z],[0,ry+PI/2,PI/2]);b.a(new THREE.CylinderGeometry(2.25,2.25,.3,24,1,true,0,PI),org,[x+s2*2.6,y,z+c*2.6],[0,ry+PI/2,PI/2]);
  b.box(1.4,1.8,.12,org,[x+s2*3.02,y+.9,z+c*3.02],[0,ry,0]);b.box(.3,.2,.1,lit,[x+s2*3.05,y+2.0,z+c*3.05],[0,ry,0]);glows.push([x+s2*3.3,y+2,z+c*3.3]);}
 {const x=-14,z=-6,y=hM(x,z);b.box(3,.3,1.8,met,[x,y+.7,z]);for(const xx of[-1,1])for(const zz of[-.95,.95])b.cyl(.4,.4,.3,dk,[x+xx,y+.4,z+zz],[PI/2,0,0],14);b.box(1,1,1,crateM,[x-.7,y+1.35,z]);b.box(1,1,1,crateM,[x+.6,y+1.35,z+.1],[0,.2,0]);b.cyl(.04,.04,1.6,met,[x+2.2,y+.6,z],[0,0,PI/2]);}
 b.done(P,INK1,[lit,litC,red,flM]);
 glows.forEach(p=>glow(P,p,0xffc070,.9,.32));
 // ---- rover: rounded chassis and cabin, windscreen, side windows, fenders, lights, mast dish; drives a loop and leaves tracks
 const rv=new Bld();rv.a(rbox(3.6,.55,2.1,.15),wht,[0,1,0]);rv.a(rbox(1.9,1.25,1.9,.28),habM,[.5,1.9,0]);rv.box(.06,.62,1.5,glass,[1.45,2.02,0],[0,0,-.25]);for(const z of[-1,1])rv.box(1.1,.5,.05,glass,[.45,2.05,z*.96]);
 rv.box(1.95,.12,1.95,org,[.5,2.55,0]);rv.a(rbox(.9,.55,1.8,.08),dk,[-1.25,1.5,0]);rv.box(3.7,.1,.1,org,[0,1.06,1.06]);rv.box(3.7,.1,.1,org,[0,1.06,-1.06]);
 rv.cyl(.04,.04,1.4,met,[-1,2.2,.7]);rv.a(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.4,.12),new THREE.Vector2(.55,.3)],16),dishM,[-1,2.9,.7],[.6,0,0]);
 const hl=new THREE.MeshBasicMaterial({color:0xfff6e0});for(const z of[-.7,.7]){rv.cyl(.13,.13,.1,met,[1.82,1.05,z],[0,0,PI/2],12);rv.cyl(.1,.1,.11,hl,[1.83,1.05,z],[0,0,PI/2],12);}
 for(const x of[-1.2,0,1.2])for(const z of[-1.15,1.15])rv.a(new THREE.CylinderGeometry(.62,.62,.42,16,1,true,-PI/2,PI),org,[x,.55,z],[PI/2,0,0]);
 const rvG=rv.done(P,INK1,[hl]);const wheels=[];for(const x of[-1.2,0,1.2])for(const z of[-1.15,1.15]){const w=new Bld();w.cyl(.48,.48,.36,dk,[0,0,0],[PI/2,0,0],16);w.cyl(.3,.3,.38,met,[0,0,0],[PI/2,0,0],10);for(let k=0;k<8;k++)w.box(.1,.08,.38,met,[Math.cos(k*.785)*.47,Math.sin(k*.785)*.47,0],[0,0,k*.785]);const g=w.done(rvG,INK1);g.position.set(x,.5,z);wheels.push(g);}
 glow(rvG,[2.05,1.05,.7],0xfff2d8,1.1,.45);glow(rvG,[2.05,1.05,-.7],0xfff2d8,1.1,.45);
 const rP=u=>{const a=u*2*PI;return[31+Math.cos(a)*13+Math.sin(a*2)*2,9*Math.sin(a)+21];};// loop in front of the base
 const trk=new THREE.MeshBasicMaterial({color:0x4a4a4e,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const tracks=(rP,N)=>{const pos=[];for(const off of[-1.15,1.15])for(let i=0;i<N;i++){const [x0,z0]=rP(i/N),[x1,z1]=rP((i+1)/N);if(Math.hypot(x1-x0,z1-z0)<1e-4)continue;const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),nx=-dz/L,nz2=dx/L;const p0=[x0+nx*off,z0+nz2*off],p1=[x1+nx*off,z1+nz2*off],w=.2;
  const A=[p0[0]+nx*w,hM(p0[0]+nx*w,p0[1]+nz2*w)+.03,p0[1]+nz2*w],B=[p0[0]-nx*w,hM(p0[0]-nx*w,p0[1]-nz2*w)+.03,p0[1]-nz2*w],C=[p1[0]+nx*w,hM(p1[0]+nx*w,p1[1]+nz2*w)+.03,p1[1]+nz2*w],D=[p1[0]-nx*w,hM(p1[0]-nx*w,p1[1]-nz2*w)+.03,p1[1]-nz2*w];pos.push(...A,...B,...C,...B,...D,...C);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const m=new THREE.Mesh(g,trk);m.renderOrder=2;P.add(m);};tracks(rP,400);
 for(const pts of[[[6,9],[18,4],[30,-14],[40,-24]],[[4,12],[-4,20],[-14,24],[-24,30]],[[14,-6],[22,-18],[28,-30],[24,-44]]]){const c=new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(q[0],0,q[1])));tracks(u=>{const q=c.getPoint(Math.min(u,1));return[q.x,q.z];},120);}
 // ---- deep sky: rich starfield, milky-way band with dust lanes, faint nebula colour (follows the camera)
 const NZ3=`float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb3(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}`;
 const sky2=G(P);
 const deep=new THREE.Mesh(new THREE.SphereGeometry(760,64,32),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;${NZ3}
vec3 stars(vec3 v,float sc,float th,float sz){vec3 q=v*sc,i=floor(q);float r=h3(i);vec3 o=vec3(h3(i+.31),h3(i+.73),h3(i+.97))*.6+.2;float dd=length(fract(q)-o);float k=step(th,r)*exp(-dd*dd/(sz*sz*.18));float t=h3(i+5.1);vec3 c=t<.2?vec3(1.,.78,.55):t<.45?vec3(.7,.82,1.):vec3(1.);return c*k*(.5+.9*h3(i+2.2));}
void main(){vec3 v=normalize(d);vec3 N=normalize(vec3(.28,.52,.81));float b=dot(v,N);float band=exp(-b*b/.022);float wide=exp(-b*b/.09);
 float det=fb3(v*5.+2.),dust=fb3(v*11.+7.);float mw=band*(.35+.9*det)*(1.-.75*smoothstep(.48,.66,dust))+wide*.18*det;
 vec3 c=mix(vec3(.42,.48,.75),vec3(.95,.82,.66),smoothstep(.4,.7,det))*mw*.2;
 float nb=fb3(v*2.6+11.);float nb2=fb3(v*3.4+23.);c+=vec3(.55,.16,.5)*smoothstep(.55,.8,nb)*(.35+wide)*.12+vec3(.08,.38,.5)*smoothstep(.58,.82,nb2)*(.3+wide)*.1;
 c+=stars(v,520.,.955-.03*wide,.22)*.55+stars(v,260.,.975-.02*wide,.2)*.8+stars(v,110.,.988,.16)*1.3;
 c+=stars(v,900.,.86,.28)*band*.45;vec3 S0=normalize(vec3(-.75,.16,.42));float sdo=max(dot(v,S0),0.);c+=vec3(1.,.96,.88)*(smoothstep(.99996,.99998,sdo)*1.1+pow(sdo,6000.)*.25+pow(sdo,300.)*.03);
 c*=smoothstep(-.02,.12,v.y);gl_FragColor=vec4(c,1.);}`}));deep.renderOrder=-9.5;sky2.add(deep);
 // ---- Earth: procedural oceans, green/brown land, ice caps, soft swirl clouds, terminator, ocean glint, thin blue atmosphere
 const SD=new THREE.Vector3(-.75,.24,.42).normalize();
 const earth=new THREE.Mesh(new THREE.SphereGeometry(62,96,48),new THREE.ShaderMaterial({uniforms:{t:{value:0},sd:{value:SD}},
  vertexShader:'varying vec3 op,wn,wp;void main(){op=normalize(position);wn=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float t;uniform vec3 sd;varying vec3 op,wn,wp;${NZ3}
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
void main(){vec3 p=op;p.xz=rot(t*.02)*p.xz;float w=fb3(p*1.5+3.);float h=fb3(p*2.2+w*1.1);float land=smoothstep(.535,.55,h);float lat=abs(p.y);float m=fb3(p*4.5+7.);
 vec3 oc=mix(vec3(.012,.07,.26),vec3(.03,.24,.5),smoothstep(.45,.535,h));vec3 gr=mix(vec3(.09,.3,.07),vec3(.2,.42,.1),m);vec3 ds=vec3(.62,.46,.24);
 float dry=smoothstep(.12,.26,lat)*(1.-smoothstep(.42,.55,lat))*smoothstep(.42,.58,m);vec3 lc=mix(gr,ds,dry);lc=mix(lc,vec3(.36,.27,.18),smoothstep(.64,.72,h));
 float ice=smoothstep(.8,.88,lat+(m-.5)*.2);vec3 c=mix(oc,lc,land);c=mix(c,vec3(.9,.93,.97),ice);
 vec3 q=p;float sw=fb3(p*2.+11.);q.xz=rot(sw*1.4)*q.xz;q.xy=rot(sw*.5)*q.xy;float cl=fb3(q*vec3(4.,8.,4.)+vec3(t*.01,0.,0.));cl=smoothstep(.44,.8,cl)*.62+smoothstep(.56,.86,fb3(p*7.+4.))*.16*smoothstep(.35,.65,cl);cl=clamp(cl,0.,.68);
 vec3 n=normalize(wn),v=normalize(cameraPosition-wp),L=normalize(sd);float l=dot(n,L),day=smoothstep(-.12,.3,l);
 vec3 col=c*(.015+1.1*max(l,0.));col+=(1.-land)*(1.-ice)*(1.-cl)*pow(max(dot(reflect(-L,n),v),0.),24.)*.35*day;
 col=mix(col,vec3(.95,.97,1.)*(.02+1.05*max(l,0.)),cl);
 col+=vec3(1.,.62,.28)*land*(1.-ice)*(1.-cl)*step(.86,n3(p*90.))*(1.-day)*.12;
 float fz=pow(1.-max(dot(n,v),0.),2.5);col=mix(col,vec3(.35,.62,1.)*(.1+.9*day),fz*.75*smoothstep(-.35,.3,l));
 gl_FragColor=vec4(col,1.);}`}));const ED=new THREE.Vector3(.3,.3,-.9).normalize();earth.position.copy(ED).multiplyScalar(640);sky2.add(earth);
 const atm=new THREE.Mesh(new THREE.SphereGeometry(65.5,64,32),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{sd:{value:SD}},
  vertexShader:'varying vec3 n,v,wn;void main(){n=normalize(normalMatrix*normal);wn=normalize(mat3(modelMatrix)*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 sd;varying vec3 n,v,wn;void main(){float e=1.-abs(dot(n,v));float f=pow(e,3.5)*smoothstep(1.,.86,e);float l=clamp(dot(wn,sd)*.9+.35,0.,1.);gl_FragColor=vec4(vec3(.3,.58,1.)*f*1.5*l,1.);}'}));atm.position.copy(earth.position);sky2.add(atm);
 // ringed planet with soft bands
 const bandT=ctex(16,256,(x,w,h)=>{for(let i=0;i<h;i++){const v=.5+.5*Math.sin(i*.19)*Math.sin(i*.043+1);x.fillStyle=`rgb(${200+v*40|0},${150+v*40|0},${110+v*30|0})`;x.fillRect(0,i,w,1);}});
 const PD=new THREE.Vector3(-.55,.5,-.55).normalize().multiplyScalar(700);const pl=new THREE.Mesh(new THREE.SphereGeometry(16,48,24),new THREE.MeshLambertMaterial({map:bandT,fog:false}));pl.position.copy(PD);pl.rotation.z=.35;sky2.add(pl);
 const ringT=ctex(256,8,(x,w)=>{for(let i=0;i<w;i++){x.fillStyle=`rgba(${230-i%17*3},${200-i%11*4},${170},${(.25+.6*Math.abs(Math.sin(i*.13)))*(i>20&&i<240?1:0)})`;x.fillRect(i,0,1,8);}});
 const rgG=new THREE.RingGeometry(20,34,64,1);{const p=rgG.attributes.position,uv=rgG.attributes.uv;for(let i=0;i<p.count;i++){uv.setXY(i,(Math.hypot(p.getX(i),p.getY(i))-20)/14,.5);}}
 const ring=new THREE.Mesh(rgG,new THREE.MeshBasicMaterial({map:ringT,transparent:true,side:THREE.DoubleSide,fog:false,depthWrite:false,opacity:.8}));ring.position.copy(PD);ring.rotation.set(1.2,.3,.2);sky2.add(ring);
 sky2.traverse(o=>{o.frustumCulled=false;o.castShadow=o.receiveShadow=false;if(o!==deep)o.renderOrder=-8;});
 S.tick=t=>{sky2.position.copy(camera.position).sub(P.getWorldPosition(new THREE.Vector3()));earth.material.uniforms.t.value=t;
  blinks.forEach((g,i)=>g.material.opacity=Math.sin(t*3+i*1.7)>.2?.95:.05);
  const u=fr(t*.012),[x,z]=rP(u),[x2,z2]=rP(u+.002);rvG.position.set(x,hM(x,z)+.02,z);rvG.rotation.y=Math.atan2(-(z2-z),x2-x);rvG.rotation.z=(hM(x2,z2)-hM(x,z))*1.5;wheels.forEach(w=>w.rotation.z=-t*2.4);};
 S.spots={airlock:Ad(0,0,3),padEdge:[RX-8,hM(RX-8,RZ+8)+1.2,RZ+8],solar:[-30,hM(-30,9),9],dish:[-26,hM(-26,-26),-26],craterRim:[-24,hM(-24,36),36],greenhouse:[GX,gy+.5,GZ],crates:[9,hM(9,11),11]};
 S.cams={
  lowRegolith:[[-15,hM(-15,34)+.7,34],[-2,hM(-2,24)+.8,24],[6,4,-2],[8,5,-4],42,5],
  rocketRise:[[RX-11,1.6+hM(RX-11,RZ+12),RZ+12],[RX-12,2.5+hM(RX-12,RZ+14),RZ+14],[RX,6,RZ],[RX,24,RZ],46,10],
  habitatPush:[[30,hM(30,-14)+3,-14],[22,hM(22,-10)+3.2,-10],[2,3.4,0],[0,3.4,0],44,12],
  cratesAirlock:[[15,hM(15,16)+1.5,16],[13,hM(13,14)+1.3,14],[5,1.6,6],[5,1.8,6.5],40,14],
  solarGlide:[[-50,hM(-50,37)+2.5,37],[-24,hM(-24,37)+2.8,37],[-40,hM(-40,22)+1.5,22],[-14,hM(-14,22)+1.5,22],44,14],
  earthRise:[[8,hM(8,52)+1.6,52],[11,hM(11,48)+1.8,48],[40,24,-43],[43,25,-47],34,6],
  roverSide:[[28,hM(28,42)+1.8,42],[31,hM(31,42)+2,42],[35,hM(35,29)+1.2,29.5],[36,hM(36,29)+1.2,29.5],40,14],
  highWide:[[40,18,34],[26,24,42],[4,1,-6],[0,1,-10],46,8]};
 S.orbit={c:[2,2,0],r:30,h:10};
 // ---- foreground dressing near every lens (rocks, pebbles, regolith clods) so the bottom third is never bare
 {const fg=[],pb=[];const put=(px,pz,ch,x,z,d)=>{if(Math.hypot(x,z)<21||Math.hypot(x-px,z-pz)<2.2||Math.hypot(x-46,z+32)<11||(x>-46&&x<-12&&z>9&&z<33))return;const gy=hM(x,z),mx=Math.max(.25,Math.min(1.1,ch*.42));
   fg.push([x,gy-.08,z,R(.3,1)*mx,R(0,6),[0x8e8e92,0x7e7e84,0x9a9a9c,0x86868a][Math.floor(R(0,4))],R(.55,.9)]);for(let k=0;k<6;k++){const a=R(0,6.3),r=R(.4,1.6);pb.push([x+Math.cos(a)*r,hM(x+Math.cos(a)*r,z+Math.sin(a)*r)-.02,z+Math.sin(a)*r,R(.05,.16),R(0,6),0x8a8a8e]);}};
  const lens=(p,l)=>{const ch=p[1]-hM(p[0],p[2]);if(ch>6)return;const dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L;for(let i=0;i<4;i++){const d=R(2.6,7),lat=R(-.32,.32)*d;put(p[0],p[2],ch,p[0]+fx*d-fz*lat,p[2]+fz*d+fx*lat,d);}};
  for(const k in S.cams){const c=S.cams[k];lens(c[0],c[2]);lens(c[1],c[3]||c[2]);}
  const O=S.orbit;for(let i=0;i<8;i++){const a=i/8*2*PI,p=[O.c[0]+Math.sin(a)*O.r,hM(O.c[0]+Math.sin(a)*O.r,O.c[2]+Math.cos(a)*O.r)+O.c[1]+O.h,O.c[2]+Math.cos(a)*O.r];lens(p,O.c);lens(p,O.c);}
  scatInk(P,rockG[0],LM(0xffffff,{map:TX.stone,flatShading:true}),fg.length,i=>fg[i]);scat(P,rockG[1],LM(0xffffff,{map:TX.stone,flatShading:true}),pb.length,i=>pb[i]);}
});
