// ===== MARS: dusty butterscotch afternoon. Red-orange rocky plain with layered mesas, six-wheeled rover crawling and leaving tracks, a lander on legs with round solar panels, habitat domes with a greenhouse glowing green, dust devils swirling across the plain, small pale sun, two faint moons, fine dust.
defSet('mars',{title:'Mars Plain',desc:'Dusty butterscotch afternoon on Mars: a red-orange rocky plain with craters and layered mesas, a glossy white six-wheeled rover with gold foil and a mast camera crawling over its own wheel tracks, a lander on three legs with round solar panels, a habitat of white domes with a greenhouse glowing green, solar arrays and a dish, dust devils swirling across the plain, a small pale sun with a blue halo, two faint moons and fine dust in the air.',
 pal:['#c0643a rust red','#e2b07a butterscotch','#f4f2ec rover white','#d8a032 gold foil','#5cd06a greenhouse green'],
 mood:{sun:0xfff0dc,si:2.4,sd:[.45,.5,-.4],h:1.5,hc:0xe8c8a0,hg:0x9a5a3a,fog:0xd6aa80,fn:110,ff:760,tint:[1.03,.99,.95],css:'saturate(1.12) contrast(1.08) brightness(1.02)',warm:'rgba(255,150,80,.1)',leak:.4,rays:.35},
 sky:{top:0x9a6c48,mid:0xcc9c6c,hor:0xe6c096,sun:[.45,.5,-.4],sunC:0xdfe6ff,sunSize:.32,glow:.45,moon:[-.55,.42,.6],moonC:0xead2b8,cl:{cover:.2,cover2:.16,speed:.8,scale:1.3,c:0xf2dcc4,shade:0xb88a64,soft:.25},
  ranges:[{c:0xae6a48,h:58,r:690,rough:.3,mesa:1},{c:0x9a5a40,h:34,r:620,rough:.6}]},
 weather:'dust',wx:{n:1300,c:0xf0c090,op:.45}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const cm=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),cl(t)).getHex();
 const LD=[-16,8],HB=[26,-22],RZ=0,pathZ=s=>RZ+2.5*Math.sin(s*.06);
 // far rock formations: each is a cluster of rotated elliptical blobs [x,z,rx,rz,rot,h] -> eroded buttes, escarpments, a spire, low plateaus
 const MES=[[[-170,-200,70,28,.4,52],[-110,-228,45,22,.2,44],[-228,-160,40,30,.8,58]],[[210,-110,32,20,.3,44],[238,-86,9,7,0,30],[186,-128,14,10,.9,26]],
  [[-250,150,85,45,-.5,28],[-190,192,40,30,.2,38]],[[100,250,40,26,1.1,44],[136,228,22,18,.4,34]],[[-10,-360,110,35,.05,74],[62,-330,40,25,.3,58]],
  [[285,60,32,48,.2,40],[300,132,20,20,0,56]],[[-100,96,12,9,.6,24],[-110,106,7,6,0,17]],[[125,-205,34,20,-.4,38]]];
 const BL=[];MES.forEach((f,i)=>f.forEach((b,j)=>BL.push([...b,i*3.7+j*1.3+.5])));
 const mesaY=(x,z)=>{let y=0;for(const[bx,bz,rx,rz,ro,h,sd]of BL){const dx=x-bx,dz=z-bz,M=Math.max(rx,rz)*1.9+8;if(Math.abs(dx)>M||Math.abs(dz)>M)continue;
   const c=Math.cos(ro),s=Math.sin(ro),lx=(dx*c-dz*s)/rx,lz=(dx*s+dz*c)/rz,a=Math.atan2(lz,lx);
   const dn=Math.hypot(lx,lz)+.07*nz(x*1.6+sd*40,z*1.6,2.4)+.05*Math.sin(a*7+sd*3)+.035*Math.sin(a*15+sd*5)+.02*Math.sin(a*29+sd);if(dn>1.65)continue;
   const H=h*(1+.07*nz(x*.9+sd*20,z*.9,2.5)+.08*Math.sin(x*.05+z*.07+sd)+.03*nz(x*4,z*4,3)),k1=.22+.12*fr(sd*.37),k2=.25+.2*fr(sd*.71),bw=.03+.06*fr(sd*.53);
   y=Math.max(y,H*(k1*ss(1.62,1.12,dn)+k2*ss(1.12,1.1-bw,dn)+(1-k1-k2)*ss(1.06-bw,.97-bw,dn)));}return y;};
 const CRA=[[-40,-34,9],[62,40,14],[-92,58,20],[40,72,6],[130,-40,24],[-10,40,5],[-60,-110,16],[95,-95,11],[160,40,22],[-140,-20,18],[70,140,13],[-40,150,26],[-180,-90,9],[30,-120,8],[120,110,7],[-75,-45,6]];
 const hgt=(x,z)=>{const r=Math.hypot(x,z);let y=.12*nz(x*5,z*5,3)+.5*nz(x*1.2,z*1.2,1.6)*ss(6,30,r)+ss(60,260,r)*7*nz(x*.25,z*.25,.9);
  y+=ss(40,100,Math.hypot(x-6,z+8))*(1.6*Math.pow(.5+.5*Math.sin(x*.11+z*.05+1.2*nz(x*.6,z*.6,2)),3)*ss(-.3,.6,nz(x*.8+50,z*.8,1.4))+.5*Math.pow(.5+.5*Math.sin(x*.03-z*.045+nz(x*.3,z*.3,1)),6));
  for(const[cx,cz,R0]of CRA){const d=Math.hypot(x-cx,z-cz)/R0;if(d<2)y+=-R0*.28*ss(1,0,d)*(1-d*d*.3)+R0*.09*Math.exp(-(((d-1)/.22)**2));}
  return y+mesaY(x,z);};
 const gy=(x,z,h)=>[x,hgt(x,z)+h,z];
 // ---------- textures ----------
 const dustTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#f2e4d8';x.fillRect(0,0,w,h);for(let i=0;i<2200;i++){x.fillStyle=['rgba(150,80,50,.2)','rgba(255,240,225,.3)','rgba(90,45,30,.18)'][i%3];x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(.6,2.4),R(.6,1.8),0,0,7);x.fill();}});
 const foilTx=ctex(128,128,(x,w,h)=>{x.fillStyle='#e0aa3a';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){x.fillStyle=rnd()<.5?'rgba(255,236,150,.55)':'rgba(140,80,10,.4)';x.beginPath();x.moveTo(rnd()*w,rnd()*h);x.lineTo(rnd()*w,rnd()*h);x.lineTo(rnd()*w,rnd()*h);x.fill();}},[1,1]);
 const cellTx=ctex(128,128,(x,w,h)=>{x.fillStyle='#1c2a4a';x.fillRect(0,0,w,h);x.strokeStyle='rgba(150,180,230,.45)';x.lineWidth=1.5;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16,h);x.stroke();x.beginPath();x.moveTo(0,i*16);x.lineTo(w,i*16);x.stroke();}},[1,1]);
 const panelTx=ctex(256,128,(x,w,h)=>{x.fillStyle='#f6f4ee';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,110,100,.45)';x.lineWidth=2;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.stroke();}for(let j=0;j<=4;j++){x.beginPath();x.moveTo(0,j*32);x.lineTo(w,j*32);x.stroke();}},[1,1]);
 const trackTx=ctex(64,256,(x,w,h)=>{x.fillStyle='#8a4a30';x.fillRect(0,0,w,h);for(let j=0;j<16;j++){x.fillStyle='rgba(60,28,18,.75)';x.beginPath();x.moveTo(6,j*16+2);x.lineTo(32,j*16+9);x.lineTo(58,j*16+2);x.lineTo(58,j*16+7);x.lineTo(32,j*16+14);x.lineTo(6,j*16+7);x.fill();}x.fillStyle='rgba(255,210,170,.25)';x.fillRect(0,0,4,h);x.fillRect(w-4,0,4,h);},[1,1]);
 // ---------- cameras ----------
 const cams={
  roverLow:[gy(6.2,5.6,.6),gy(4.6,6.2,.7),[.6,.95,0],[.4,1,.1],40,18],
  trackGlide:[gy(-22,3.2,1.1),gy(-11,3.4,1.2),[0,.8,0],[1,.8,0],42,14],
  habPush:[gy(12,-4,1.7),gy(18,-10,1.7),[HB[0]+8,2,HB[1]+6],[HB[0]+8,2,HB[1]+6],42,14],
  landerClose:[gy(LD[0]+5,LD[1]+5,1.1),gy(LD[0]+3.4,LD[1]+5.6,1.2),[LD[0],1.4,LD[1]],[LD[0]-.5,1.4,LD[1]],40,16],
  craneUp:[gy(-6,-10,.8),gy(-8,-6,16),[0,1,0],[22,1,-18],46,10],
  devilWide:[gy(-36,3,2.2),gy(-32,1,2.7),[28,4,-22],[30,5,-24],40,10],
  groundWalk:[gy(16,-12,1.7),gy(9,-9,1.7),[-10,1.2,6],[-10,1.2,10],44,12],
  highWide:[[56,30,-64],[47,34,-70],[6,1,-4],[4,1,-2],44,8]};
 const nearCam=(x,z,r)=>Object.values(cams).some(c=>[c[0],c[1]].some(p=>Math.hypot(p[0]-x,p[2]-z)<r));
 const busy=(x,z)=>Math.hypot(x-LD[0],z-LD[1])<6||Math.hypot(x-HB[0]-4,z-HB[1]-2)<17||(x>-74&&x<17&&Math.abs(z-pathZ(x))<2.4);
 // ---------- ground to the horizon ----------
 const BANDS=[0xb8603c,0xd08a5a,0x9a4a30,0xe0a678,0xa85a3a];
 const gcol=(x,z,y,s)=>{const my=mesaY(x,z);if(my>1.5){const b=y/6+.2*nz(x*.5,z*.5,1);let c=BANDS[Math.floor(fr(b/5)*5)];if(s<.3)c=cm(c,0xd89868,.5);return c;}
  const n=nz(x*1.7,z*1.7,2.2),n2=nz(x*6,z*6+20,3);let c=cm(cm(0xa85834,0xc0704a,ss(-.5,.2,n)),0xd2946a,ss(.1,.6,n));c=cm(c,0xb8683e,.3*ss(-.2,.6,n2));const bs=nz(x*.9+300,z*.9-200,2.6)+.5*nz(x*3,z*3,4),ds=nz(x*1.1-90,z*1.1+40,1.8),rr=Math.hypot(x-6,z+8);c=cm(c,0x7a3826,.75*ss(.75,1.3,bs)*ss(14,30,rr));c=cm(c,0xe8a66c,.5*ss(.6,1.25,ds));c=cm(c,0xb04e2c,.35*ss(.4,1,nz(x*.4+70,z*.4-30,1.2))*ss(60,140,rr));if(y<-.6)c=cm(c,0x8a4430,-.6-y);if(s>.2)c=cm(c,0x9a4c32,(s-.2)*2);return c;};
 {const n=400,A=620,k=7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i)),z=f(p.getZ(i));p.setXYZ(i,x,hgt(x,z),z);uv.setXY(i,x/3,z/3);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(gcol(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=nn.getY(i)<.7?1:.94+.1*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=dustTx.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;}
 // second faint moon (small, rides with the sky)
 {const mm=new THREE.Mesh(new THREE.SphereGeometry(3.2,16,10),new THREE.MeshBasicMaterial({color:0xe2c8b0,fog:false,transparent:true,opacity:.75}));mm.position.copy(new THREE.Vector3(.5,.62,.6).normalize().multiplyScalar(700));if(S.sky)S.sky.add(mm);}
 // ---------- wheel tracks behind the rover ----------
 {const pos=[],uv=[],idx=[];let L=0;for(const off of[-.85,.85]){const b0=pos.length/3;L=0;for(let i=0;i<=180;i++){const s=-72+i*.4,x=s,z=pathZ(s)+off,dz=.024*.06*2.5*Math.cos(s*.06);for(const w of[-.21,.21]){pos.push(x-w*dz,hgt(x,z+w)+.025,z+w);uv.push(w<0?0:1,L/1.6);}L+=.4;if(i<180){const q=b0+i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const t=trackTx.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;
  const m=add(P,g,LM(0xffffff,{map:t,transparent:true,opacity:.85,polygonOffset:true,polygonOffsetFactor:-2}));m.castShadow=false;m.receiveShadow=true;}
 // ---------- the rover: glossy white body, gold foil, rocker-bogie, mast camera, dish, arm, RTG ----------
 const white=GL(0xf6f5f0,.22,.08),foil=GL(0xffffff,.18,.85,{map:foilTx}),dkM=GL(0x2c2e32,.35,.6),alu=GL(0xc8ccd0,.28,.85),lens=GL(0x101418,.05,.5),rover=G(P),wheels=[];
 {const r=new Bld();r.box(2.3,.55,1.5,white,[0,1.05,0]);r.box(2.32,.3,1.52,foil,[0,.68,0]);r.box(2.4,.06,1.6,white,[0,1.35,0]);r.box(.6,.45,1.3,foil,[-.9,1.6,0]);
  r.cyl(.24,.28,.9,dkM,[-1.4,1.55,0],[0,0,1.1],12);for(let k=0;k<6;k++){const a=k/6*PI*2;r.box(.04,.5,.85,dkM,[-1.4+Math.cos(a)*.2*Math.sin(1.1),1.55+Math.cos(a)*.2,Math.sin(a)*.26],[a,0,1.1]);}
  r.cyl(.05,.06,1.6,white,[.8,2.15,.45],null,10);r.box(.32,.26,.5,white,[.82,3,.45]);for(const z of[.3,.6])r.cyl(.06,.06,.08,lens,[.99,3.02,z],[0,0,PI/2],12);r.box(.12,.12,.16,dkM,[.82,3.2,.45]);
  r.cyl(.42,.42,.05,white,[-.3,1.7,-.45],[.5,0,.3],24);r.cyl(.06,.06,.25,dkM,[-.3,1.5,-.45],null,8);
  r.cyl(.05,.05,.9,alu,[1.35,1.05,-.2],[0,0,PI/2-.3],8);r.cyl(.05,.05,.7,alu,[1.6,.85,.15],[0,.6,PI/2],8);r.box(.25,.25,.25,dkM,[1.75,.8,.4]);
  for(const s of[-1,1]){r.box(1.3,.1,.1,dkM,[.35,.82,s*.92],[0,0,-.35]);r.box(1.5,.1,.1,dkM,[-.55,.72,s*.92],[0,0,.2]);r.cyl(.07,.07,.3,dkM,[0,.92,s*.85],[PI/2,0,0],10);for(const x of[1.1,0,-1.15])r.box(.08,.45,.08,dkM,[x,.55,s*.92]);}
  r.done(rover,INK1);
  for(const x of[1.1,0,-1.15])for(const s of[-1,1]){const w=G(rover,[x,.28,s*1.05]),wb=new Bld();wb.cyl(.28,.28,.38,alu,[0,0,0],[PI/2,0,0],22);wb.cyl(.12,.12,.4,dkM,[0,0,0],[PI/2,0,0],10);for(let k=0;k<12;k++){const a=k/12*2*PI;wb.box(.05,.04,.38,dkM,[Math.cos(a)*.285,Math.sin(a)*.285,0],[0,0,a]);}wb.done(w,INK1);wheels.push(w);}}
 const rov=t=>{const s=.5+Math.sin(t*.025),x=s,z=pathZ(s),dz=.15*Math.cos(s*.06);rover.position.set(x,hgt(x,z),z);rover.rotation.set(0,-Math.atan(dz),(hgt(x+1,z)-hgt(x-1,z))*.5);wheels.forEach(w=>w.rotation.z=-(s-.5)/.28);};
 // ---------- lander: deck, three legs + pads, round solar fans, mast, arm, seismometer dome ----------
 {const b=new Bld(),ly=hgt(LD[0],LD[1]);b.cyl(1.1,1.1,.5,white,[LD[0],ly+1.3,LD[1]],null,10);b.cyl(1.12,1.12,.2,foil,[LD[0],ly+1.05,LD[1]],null,10);
  for(let k=0;k<3;k++){const a=k*2*PI/3+.3,fx=LD[0]+Math.cos(a)*1.9,fz=LD[1]+Math.sin(a)*1.9;b.cyl(.07,.07,1.6,alu,[(fx+LD[0]+Math.cos(a)*.8)/2,ly+.65,(fz+LD[1]+Math.sin(a)*.8)/2],[Math.sin(a)*.62,0,-Math.cos(a)*.62],8);b.cyl(.3,.34,.1,alu,[fx,hgt(fx,fz)+.05,fz],null,14);}
  for(const s of[-1,1]){const px=LD[0]+s*2.5;b.cyl(1.4,1.4,.05,LM(0xffffff,{map:cellTx}),[px,ly+1.45,LD[1]],null,10);b.cyl(1.42,1.42,.03,white,[px,ly+1.42,LD[1]],null,10);for(let k=0;k<10;k++){const a=k/10*2*PI;b.box(1.4,.03,.05,white,[px+Math.cos(a)*.7,ly+1.48,LD[1]+Math.sin(a)*.7],[0,-a,0]);}b.box(1,.08,.1,alu,[LD[0]+s*1.3,ly+1.42,LD[1]]);}
  b.cyl(.05,.05,1.2,alu,[LD[0]+.4,ly+2.1,LD[1]-.4],null,8);b.cyl(.35,.2,.15,white,[LD[0]+.4,ly+2.75,LD[1]-.4],[.4,0,0],16);b.box(.6,.3,.5,foil,[LD[0]-.3,ly+1.7,LD[1]+.2]);
  b.cyl(.04,.04,1.6,alu,[LD[0]+.6,ly+1.7,LD[1]+1.2],[.9,0,0],6);b.sph(.42,white,[LD[0]+.4,hgt(LD[0]+.4,LD[1]+2.6)+.1,LD[1]+2.6],[1,.7,1]);
  // ---------- habitat: domes, tubes, airlock, greenhouse, solar array, dish, tanks ----------
  const hy=hgt(HB[0],HB[1]),pnl=LM(0xffffff,{map:rep(panelTx,3,2)});b.a(new THREE.SphereGeometry(5,32,14,0,2*PI,0,PI/2),pnl,[HB[0],hy-.2,HB[1]]);b.a(new THREE.SphereGeometry(3.6,28,12,0,2*PI,0,PI/2),pnl,[HB[0]-9,hgt(HB[0]-9,HB[1]-2)-.2,HB[1]-2]);
  b.cyl(5.1,5.1,.6,GL(0xd8d4cc,.4,.3),[HB[0],hy+.1,HB[1]],null,32);b.cyl(3.7,3.7,.5,GL(0xd8d4cc,.4,.3),[HB[0]-9,hgt(HB[0]-9,HB[1]-2),HB[1]-2],null,28);
  b.cyl(1.1,1.1,5,white,[HB[0]-5.5,hy+1,HB[1]-1],[0,0,PI/2+.08],18);for(let k=0;k<4;k++)b.tor(1.15,.07,foil,[HB[0]-7+k,hy+1,HB[1]-1],[0,PI/2,0]);
  b.box(2.6,2.4,2.6,white,[HB[0]+1,hy+1.2,HB[1]+5.6]);b.box(1.3,1.9,.1,dkM,[HB[0]+1,hy+1,HB[1]+6.92]);b.box(2.8,.2,2.8,foil,[HB[0]+1,hy+2.5,HB[1]+5.6]);for(const s of[-1,1])b.sph(.12,GL(0xff8a30,.2,.2,{emissive:0xff7a20,emissiveIntensity:1}),[HB[0]+1+s*.9,hy+2.15,HB[1]+6.95]);
    for(let i=0;i<10;i++)b.box(.2,.2,.2,white,[HB[0]+R(-4,4),hy+R(5,5.2),HB[1]+R(-1,1)]);
  b.cyl(.06,.06,7,alu,[HB[0]+6,hy+3.5,HB[1]-5],null,8);b.cyl(1.3,.2,.6,white,[HB[0]+6,hy+7,HB[1]-5],[.7,0,.3],24);
  for(let i=0;i<3;i++)b.cyl(.8,.8,3,GL(0xe8e6e0,.25,.3),[HB[0]-14+i*1.9,hgt(HB[0]-14,HB[1]+6)+.8,HB[1]+6],[PI/2,0,0],18);
  for(let r=0;r<3;r++)for(let i=0;i<5;i++){const x=HB[0]-12+i*3.2,z=HB[1]-12-r*3.2,y=hgt(x,z);b.box(.1,1,.1,alu,[x,y+.5,z]);b.box(2.8,.06,1.8,LM(0xffffff,{map:rep(cellTx,3,2)}),[x,y+1.05,z],[.45,0,0]);}
  // greenhouse: glass half-tube with glowing green plant rows inside
  const GH=[HB[0]+9,HB[1]+7],ghy=hgt(GH[0],GH[1]);b.box(9.4,.3,4.6,white,[GH[0],ghy+.15,GH[1]]);for(let k=0;k<7;k++)b.tor(2.2,.08,white,[GH[0]-4.5+k*1.5,ghy+.1,GH[1]],[0,PI/2,0]);
  b.done(P,INK1,[foil]);
  const glass=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,9,28,1,true,-PI/2,PI).rotateZ(PI/2).rotateY(PI/2).rotateY(PI/2),GL(0xbfffd0,.05,.1,{transparent:true,opacity:.35,emissive:0x2a8a3a,emissiveIntensity:.5,side:THREE.DoubleSide,depthWrite:false}));
  glass.geometry=new THREE.CylinderGeometry(2.2,2.2,9,28,1,true,-PI/2,PI).rotateZ(PI/2).rotateX(-PI/2);glass.position.set(GH[0],ghy+.1,GH[1]);P.add(glass);
  scat(P,new THREE.IcosahedronGeometry(.28,1).scale(1,.8,1),new THREE.MeshBasicMaterial({color:0xffffff,fog:true}),60,i=>[GH[0]-4+(i%15)*.57,ghy+.45,GH[1]+[-1,0,1,-.5][Math.floor(i/15)],R(.8,1.3),0,[0x5cd06a,0x7ae07a,0x48b858][i%3]]);
  for(let k=0;k<4;k++)glow(P,[GH[0]-3+k*2,ghy+1.1,GH[1]],0x6aff7a,3.2,.35);glow(P,[HB[0]+1,hy+2.15,HB[1]+7.1],0xff9a40,1.6,.6);}
 // ---------- rocks: boulders, cobbles, flat slabs, pebbles ----------
 const rk=LM(0xffffff,{map:TX.stone,flatShading:true}),RC=[0xb05a3a,0x9e4c32,0xc87a52,0x8e4630,0xb87050],RL=[0xc87a52,0xd08a5a,0xb86a44,0xe0a070,0xc4744a];
 scatInk(P,rockG[0],rk,1600,()=>{const x=R(-260,260),z=R(-260,260);const big=rnd()<.12;if(busy(x,z)||nearCam(x,z,big?9:3.5)||mesaY(x,z)>1)return null;return[x,hgt(x,z)-.1,z,big?R(.8,2.2):R(.18,.6),R(0,6),RC[Math.floor(R(0,5))],R(.55,.9)];});
 scatInk(P,rockG[1],rk,2600,()=>{const x=R(-90,90),z=R(-90,90);if(busy(x,z)||nearCam(x,z,1.8))return null;return[x,hgt(x,z)-.03,z,R(.06,.22),R(0,6),RC[Math.floor(R(0,5))],R(.4,.8)];});
 scat(P,new THREE.IcosahedronGeometry(.05,0),LM(0xffffff),9000,()=>{const x=R(-60,60),z=R(-60,60);if(busy(x,z))return null;return[x,hgt(x,z),z,R(.6,1.6),R(0,6),RC[Math.floor(R(0,5))]];},0);
 // near-lens foreground on every low cam: lit pebbles, small varied rocks, flat slabs, a few mid rocks off to the sides (no giant dark blobs)
 {const A=[],B=[],C=[];for(const[k,c]of Object.entries(cams)){for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=p[1]-hgt(p[0],p[2]);if(h>5)continue;
  for(let q=0;q<140;q++){const d=R(.9,9)*Math.max(h,.6),lat=R(-.42,.42)*d,x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat;if(busy(x,z))continue;const y=hgt(x,z),gr=1+d*.03,u=rnd();
   if(u<.55)A.push([x,y-.01,z,R(.03,.09)*gr,R(0,6),RL[q%5],R(.5,.8)]);else if(u<.85)B.push([x,y-.04,z,R(.1,.28)*gr,R(0,6),RL[(q+2)%5],R(.5,.85)]);else if(u<.95)C.push([x,y-.02,z,R(.2,.45)*gr,R(0,6),RL[(q+1)%5],R(.18,.3)]);
   else if(Math.abs(lat)/d>.22&&d>3)B.push([x,y-.1,z,R(.35,.7),R(0,6),RL[q%5],R(.55,.8)]);}}}
  scatInk(P,rockG[2],rk,A.length,i=>A[i]);scatInk(P,rockG[0],rk,B.length,i=>B[i]);scatInk(P,rockG[1],rk,C.length,i=>C[i]);}
 // ---------- mid-field ground detail: rock fields, lone boulders, older rover tracks, horizon haze ----------
 {const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[2]-a[2],L=dx*dx+dz*dz||1,t=cl(((x-a[0])*dx+(z-a[2])*dz)/L);return Math.hypot(x-a[0]-t*dx,z-a[2]-t*dz);};
  const los=(x,z,pad)=>Object.values(cams).some(c=>c[0][1]-hgt(c[0][0],c[0][2])<6&&[0,1].some(j=>segD(x,z,c[j],c[j+2]||c[2])<pad));
  const bad=(x,z,r)=>busy(x,z)||nearCam(x,z,r)||mesaY(x,z)>.5||los(x,z,r*.6+1.5);
  const RD=[0xb05a3a,0x9e4c32,0xc87a52,0x7a3a28,0xb87050,0x6a3224,0xd08a5a];const FC=[];for(let i=0;i<60;i++){const a=R(0,2*PI),r=R(14,200);FC.push([20+Math.cos(a)*r,-15+Math.sin(a)*r,R(3,6+r*.06)]);}
  for(const j of[0,1,2]){const L=[];for(let i=0;i<1400;i++){const f=FC[Math.floor(rnd()*FC.length)],x=f[0]+(rnd()+rnd()+rnd()-1.5)*f[2]*1.4,z=f[1]+(rnd()+rnd()+rnd()-1.5)*f[2]*1.4,sz=.15+1.3*Math.pow(rnd(),3)*(1+Math.hypot(x-20,z+15)*.006);if(bad(x,z,sz>.8?6:3))continue;L.push([x,hgt(x,z)-sz*.2,z,sz,R(0,6),RD[Math.floor(R(0,RD.length))],R(.5,.85)]);}scatInk(P,rockG[j],rk,L.length,i=>L[i]);}
  const BB=[];for(let i=0;i<220;i++){const a=R(0,2*PI),r=R(40,230),x=6+Math.cos(a)*r,z=-8+Math.sin(a)*r,sz=R(1.6,4.6);if(bad(x,z,16))continue;BB.push([x,hgt(x,z)-sz*.25,z,sz,R(0,6),RD[Math.floor(R(0,RD.length))],R(.55,.85)]);}scatInk(P,rockG[2],rk,BB.length,i=>BB[i]);
  const bz=(q,u)=>{const v=1-u;return[v*v*v*q[0][0]+3*v*v*u*q[1][0]+3*v*u*u*q[2][0]+u*u*u*q[3][0],v*v*v*q[0][1]+3*v*v*u*q[1][1]+3*v*u*u*q[2][1]+u*u*u*q[3][1]];};
  const pos=[],uv=[],idx=[];for(const q of[[[-2,0],[10,2],[22,-4],[27,-11.5]],[[-60,2],[-100,10],[-120,60],[-160,40]],[[38,-10],[70,-5],[95,-50],[140,-30]],[[-13,5],[-8,-12],[2,-20],[10,-28]],[[-160,40],[-190,20],[-170,-40],[-120,-60]]]){
   const N=Math.ceil(Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1])*3);for(const off of[-.85,.85]){const b0=pos.length/3;let L=0,pr=bz(q,0);for(let i=0;i<=N;i++){const u=i/N,c=bz(q,u),d=bz(q,Math.min(1,u+.002)),e=bz(q,Math.max(0,u-.002)),tx=d[0]-e[0],tz=d[1]-e[1],tl=Math.hypot(tx,tz)||1,nx=-tz/tl,nzz=tx/tl;L+=Math.hypot(c[0]-pr[0],c[1]-pr[1]);pr=c;
    for(const w of[-.21,.21]){const x=c[0]+nx*(off+w),z=c[1]+nzz*(off+w);pos.push(x,hgt(x,z)+.04+.002*Math.hypot(x,z),z);uv.push(w<0?0:1,L/1.6);}if(i<N){const k=b0+i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const t=trackTx.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;
  const m=add(P,g,LM(0xffffff,{map:t,transparent:true,opacity:.6,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}));m.castShadow=false;m.receiveShadow=true;
  const hz=ctex(8,256,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(240,196,150,0)');q.addColorStop(.5,'rgba(240,196,150,.12)');q.addColorStop(.82,'rgba(236,186,138,.42)');q.addColorStop(1,'rgba(232,178,128,.6)');x.fillStyle=q;x.fillRect(0,0,w,h);});
  const hm=new THREE.Mesh(new THREE.CylinderGeometry(265,265,72,72,1,true),new THREE.MeshBasicMaterial({map:hz,transparent:true,depthWrite:false,fog:false,side:THREE.BackSide}));hm.position.set(20,28,-15);hm.renderOrder=2;P.add(hm);}
 // ---------- mesa walls: dense local patches with horizontal strata (texture v = height, so bands stay level and crisp) ----------
 {const BC=['#c06a44','#d89060','#a8543a','#e4ae7c','#b8704a','#cf8456','#93452e','#dca070','#c27650','#b25c3c'];const stTx=ctex(64,1024,(x,w,h)=>{let y=0,k=0;while(y<h){const t=rnd()<.25?R(2,6):R(8,46);x.fillStyle=BC[Math.floor(R(0,BC.length))];x.fillRect(0,y,w,t);if(rnd()<.35){x.fillStyle='rgba(70,30,18,.3)';x.fillRect(0,y+t-1.5,w,1.5);}if(rnd()<.3){x.fillStyle='rgba(255,230,196,.25)';x.fillRect(0,y,w,1.2);}y+=t;}
},[1,1]);
  const mM=LM(0xffffff,{vertexColors:true,map:stTx,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  for(const f of MES){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[bx,bz,rx,rz]of f){const M=Math.max(rx,rz)*1.75+6;x0=Math.min(x0,bx-M);x1=Math.max(x1,bx+M);z0=Math.min(z0,bz-M);z1=Math.max(z1,bz+M);}
   const W=x1-x0,D=z1-z0,nx=Math.min(260,Math.ceil(W/1.1)),nzz=Math.min(260,Math.ceil(D/1.1)),g=new THREE.PlaneGeometry(W,D,nx,nzz);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv;
   for(let i=0;i<p.count;i++){const x=p.getX(i)+(x0+x1)/2,z=p.getZ(i)+(z0+z1)/2,my=mesaY(x,z),y=my<.4?hgt(x,z)-3:hgt(x,z)+.12;p.setXYZ(i,x,y,z);uv.setXY(i,(x+z)*.018,(y+2.2*nz(x*.5,z*.5,2)+.6*Math.sin(x*.08-z*.05))/60);}
   g.computeVertexNormals();const nn=g.attributes.normal,col=[];for(let i=0;i<p.count;i++){const ny=nn.getY(i),v=.92+.1*rnd(),x=p.getX(i),z=p.getZ(i);if(ny>.8)col.push(1.22*v,1.04*v,.86*v);else if(ny>.45){const t=.95+.1*nz(x*3,z*3,3);col.push(1.08*t,.94*t,.8*t);}else{const sh=(.82+.22*ny)*(.94+.08*nz(x*5,z*5,4));col.push(sh,sh*.97,sh*.94);}}
   g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const m=add(P,g,mM);m.castShadow=false;m.receiveShadow=true;}}
 // ---------- dust devils ----------
 const DEV=[[75,-52,80,.4],[-70,-80,95,.5],[46,78,70,.6],[-125,60,110,.45],[150,30,70,.5]].map(([x,z,H,sp])=>{const L=[];for(let i=0;i<26;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTx,color:0xb87048,transparent:true,depthWrite:false,opacity:.5,fog:true}));P.add(s);L.push(s);}return{x,z,H,sp,L};});
 S.tick=t=>{rov(t);
  for(const d of DEV){const cx=d.x+Math.sin(t*.04*d.sp+d.z)*10,cz=d.z+Math.cos(t*.03+d.x)*7,base=hgt(cx,cz);d.L.forEach((s,i)=>{const u=i/26,a=t*2.5+i*.9,r=1.2+u*u*d.H*.16+Math.sin(t+i)*.3;s.position.set(cx+Math.cos(a)*r+Math.sin(u*3+t*.4)*u*6,base+u*d.H,cz+Math.sin(a)*r);const q=3+u*d.H*.22;s.scale.set(q,q*1.4,1);s.material.opacity=.55*(1-u*.6)*(u<.05?.6:1);});}};
 S.spots={rover:[2,hgt(2,3),3],tracks:[-12,hgt(-12,pathZ(-12)+2.5),pathZ(-12)+2.5],lander:[LD[0]+3.5,hgt(LD[0]+3.5,LD[1]+3),LD[1]+3],airlock:[HB[0]+1,hgt(HB[0]+1,HB[1]+9),HB[1]+9],greenhouse:[HB[0]+9,hgt(HB[0]+9,HB[1]+11),HB[1]+11],
  craterRim:[-40,hgt(-40,-24),-24],solarArray:[HB[0]-6,hgt(HB[0]-6,HB[1]-8),HB[1]-8],plain:[-30,hgt(-30,20),20]};
 S.cams=cams;
 S.orbit={c:[23,3,-21],r:34,h:12};
});
