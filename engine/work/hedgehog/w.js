// ===== THE TANK TRAP (Dec 22): one big border countryside + Normandy shore, a hand-built glossy tank, Czech hedgehogs.
// ---- textures
const speck=(x,w,h,n,cols,r0,r1,a0,a1)=>{for(let i=0;i<n;i++){x.fillStyle=cols[Math.floor(rnd()*cols.length)];x.globalAlpha=a0+rnd()*(a1-a0);x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(r0,r1),R(r0,r1)*.7,rnd()*3,0,7);x.fill();}x.globalAlpha=1;};
const TX={
 grass:ctex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,90,['#dfe8b8','#c2d690','#eef2cf'],20,60,.15,.35);for(let i=0;i<2600;i++){x.strokeStyle=['rgba(90,130,40,.35)','rgba(240,250,190,.4)','rgba(60,100,30,.3)'][i%3];x.lineWidth=1.5;const a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R(-4,4),b-R(5,14));x.stroke();}}),
 dirt:ctex(512,512,(x,w,h)=>{x.fillStyle='#b48a5e';x.fillRect(0,0,w,h);speck(x,w,h,500,['#9a7046','#c9a070','#8a6038','#d8b88a'],3,14,.25,.6);for(let i=0;i<300;i++){const v=R(120,190);x.fillStyle=`rgb(${v},${v*.9},${v*.78})`;x.beginPath();x.arc(rnd()*w,rnd()*h,R(1.5,4),0,7);x.fill();}}),
 sand:ctex(512,512,(x,w,h)=>{x.fillStyle='#ecd6a4';x.fillRect(0,0,w,h);speck(x,w,h,900,['#f6e4bb','#dcc08a','#fff2d4','#cfae78'],1,4,.3,.7);for(let i=0;i<30;i++){x.strokeStyle='rgba(190,150,100,.25)';x.lineWidth=3;x.beginPath();const y=rnd()*h;x.moveTo(0,y);for(let q=0;q<=8;q++)x.lineTo(q*64,y+Math.sin(q*1.3+i)*6);x.stroke();}}),
 stone:ctex(256,256,(x,w,h)=>{x.fillStyle='#cfc3ae';x.fillRect(0,0,w,h);for(let a=0;a<4;a++)for(let b=0;b<4;b++){const v=R(.9,1.06);x.fillStyle=`rgb(${212*v},${201*v},${180*v})`;x.fillRect(a*64+2,b*64+2,60,60);}speck(x,w,h,200,['#9a8c76','#f2ead8'],1,3,.2,.5);}),
 concrete:ctex(256,256,(x,w,h)=>{x.fillStyle='#c9c4b8';x.fillRect(0,0,w,h);speck(x,w,h,700,['#b3ad9f','#dcd8ce','#a59f90'],1,5,.3,.7);for(let i=0;i<8;i++){x.fillStyle='rgba(90,84,74,.25)';x.fillRect(0,i*32,w,2);}}),
 wood:ctex(256,256,(x,w,h)=>{x.fillStyle='#8a5c36';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(50,28,12,${R(.1,.3)})`;x.fillRect(0,rnd()*h,w,R(1,3));}for(let i=0;i<4;i++){x.fillStyle='rgba(35,18,8,.7)';x.fillRect(0,i*64,w,4);}}),
 leaf:ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,200,['#b9d48a','#8fb85c'],5,12,.3,.6);speck(x,w,h,200,['#f7ffdc'],3,8,.3,.7);speck(x,w,h,90,['#5f8a3c'],4,9,.25,.5);},[3,3]),
 brick:ctex(512,512,(x,w,h)=>{x.fillStyle='#d9c9b4';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let q=-1;q<9;q++){const v=R(.82,1.08);x.fillStyle=`rgb(${176*v},${86*v},${62*v})`;x.fillRect(q*64+(r%2)*32+2,r*32+2,60,27);}}),
 tiles:ctex(256,256,(x,w,h)=>{x.fillStyle='#8a3a22';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=-1;q<9;q++){const v=R(.85,1.15);x.fillStyle=`rgb(${190*v},${86*v},${52*v})`;x.beginPath();x.roundRect(q*32+(r%2)*16+1,r*32,30,30,[0,0,9,9]);x.fill();}}),
 rust:ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,160,['#c9ccd2','#e6e8ec'],3,10,.4,.8);speck(x,w,h,40,['#c08050','#a86a40'],2,5,.3,.6);speck(x,w,h,400,['#f4f2ee','#9aa0a8'],1,2,.3,.6);}),
 track:ctex(64,256,(x,w,h)=>{x.fillStyle='#2b2925';x.fillRect(0,0,w,h);for(let i=0;i<16;i++){x.fillStyle='#4a4740';x.fillRect(2,i*16+1,w-4,11);x.fillStyle='#69655b';x.fillRect(2,i*16+1,w-4,3);x.fillStyle='#1a1815';x.fillRect(w/2-3,i*16+4,6,6);}}),
};
const rep=(t,a,b)=>{const c=t.clone();c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(a,b);c.needsUpdate=true;return c;};
// ---- sky, clouds, far hill rings (follow the camera)
const FARG=G(scene);
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,.3,1)},sc:{value:new THREE.Color()}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform vec3 a,b,c,sd,sc;void main(){float y=d.y;vec3 q=mix(c,b,smoothstep(0.,.22,y));q=mix(q,a,smoothstep(.18,.75,y));float s=max(0.,dot(normalize(d),normalize(sd)));q+=sc*(pow(s,40.)*.5+pow(s,700.)*1.6+pow(s,6.)*.18);gl_FragColor=vec4(q,1.);}'});
FARG.add(new THREE.Mesh(new THREE.SphereGeometry(800,32,20),skyM));
const cloudT=[0,1,2].map(()=>ctex(512,256,(x,w,h)=>{const cs=[];for(let i=0;i<24;i++){const u=rnd();cs.push([60+u*390,190-Math.sin(u*PI)*R(0,95),R(24,58)*(.5+.6*Math.sin(u*PI))]);}
  x.save();x.beginPath();x.rect(0,0,w,218);x.clip();for(const[dy,col]of[[0,'#c3d3ee'],[-10,'#e6eefb'],[-20,'#ffffff']]){x.fillStyle=col;for(const[a,b,r]of cs){x.beginPath();x.arc(a+dy*.5,b+dy,r*(1+dy*.012),0,7);x.fill();}}x.restore();}));
const CL=[];for(let i=0;i<24;i++){const a=i/24*2*PI+R(-.1,.1),r=R(430,640),m=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),new THREE.MeshBasicMaterial({map:cloudT[i%3],transparent:true,depthWrite:false,fog:false}));const s=R(110,230);m.scale.set(s,s,1);m.position.set(Math.sin(a)*r,R(60,210),Math.cos(a)*r);m.lookAt(0,20,0);m.u=a;FARG.add(m);CL.push(m);}
const hillM=[0x6f9fb8,0x86b08e,0x7fae62].map(c=>new THREE.MeshBasicMaterial({color:c,fog:false,side:THREE.DoubleSide}));
[[620,60,0],[520,38,1],[420,22,2]].forEach(([r,hh,i])=>{const s=[],n=180,pos=[],p1=R(0,6),p2=R(0,6);for(let j=0;j<=n;j++){const a=j/n*2*PI,y=hh*(.45+.3*Math.sin(a*7+p1)+.2*Math.sin(a*17+p2)+.08*Math.sin(a*41));pos.push(Math.sin(a)*r,-20,Math.cos(a)*r,Math.sin(a)*r,y,Math.cos(a)*r);if(j<n)s.push(j*2,j*2+2,j*2+1,j*2+1,j*2+2,j*2+3);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(s);const m=new THREE.Mesh(g,hillM[i]);m.frustumCulled=false;FARG.add(m);});
// ---- terrain. Border field around the origin (flat acting area), rolling farmland beyond. Shore zone at z < -300 (Normandy).
const SHORE=-330,SEA=-372,HEDGEZ0=-262;
const hgt=(x,z)=>{if(z<SHORE+40){const u=cl((SHORE+40-z)/40);const land=.6*Math.sin(x*.05);const beach=-.9*cl((SHORE-z)/45)-.02*(SHORE-z)*cl((SHORE-z)/200);return lerp(land,beach,u)+(z<SHORE?.12*Math.sin(x*.3+z*.2):0);}
 const fl=cl(1-Math.abs(z-HEDGEZ0)/45)*cl(1-Math.abs(x)/100);const d=Math.max(0,Math.hypot(x*.8,z)-46),q=cl(d/70)*(1-fl);return q*q*(7+4*Math.sin(x*.035+1)+3*Math.sin(z*.045+x*.02))+(d>0?.3*Math.sin(x*.25)*Math.sin(z*.2):0);};
const GRD=G(scene);
{const g=new THREE.PlaneGeometry(1500,1500,400,400);g.rotateX(-PI/2);g.translate(0,0,-150);const p=g.attributes.position,col=[],c=new THREE.Color();const F=[0x8fc04a,0x7ab23e,0xa9cf5a,0xd9c65a,0x6fa63c,0xb7d468,0xc9b24a];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,hgt(x,z));const fx=Math.floor((x+1000)/38),fz=Math.floor((z+1000)/44);const near=Math.hypot(x*.8,z)<52;
  if(z<SHORE+6){const u=cl((SHORE+6-z)/14);c.setHex(0x86bb45).lerp(new THREE.Color(0xf0d9a6),u);if(z<SEA+18)c.lerp(new THREE.Color(0xc9b07c),cl((SEA+18-z)/18)*.7);}
  else c.setHex(near||Math.abs(z-HEDGEZ0)<40&&Math.abs(x)<60?0x86bb45:F[(fx*5+fz*3)%7]);
  // dirt road (x=-16 line, along z) and the patrol track behind the hedgehog line
  const rd=Math.max(1-cl((Math.abs(x+16)-2.2)/1.2),z<SHORE+30?0:0);if(rd>0&&z>SHORE+20)c.lerp(new THREE.Color(0xc69c6a),rd*.95);
  col.push(c.r,c.g,c.b);}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();const m=add(GRD,g,LM(0xffffff,{vertexColors:true,map:rep(TX.grass,180,180)}));m.castShadow=false;}
// sea (Normandy)
const SEAM=new THREE.MeshStandardMaterial({color:0x3f9fc4,roughness:.12,metalness:.1,envMap:ENV,envMapIntensity:1.0,transparent:true,opacity:.92});
const SEAP=add(scene,new THREE.PlaneGeometry(900,420,1,1),SEAM,[0,-.55,SEA-210]);SEAP.rotation.x=-PI/2;SEAP.receiveShadow=false;
const foamT=ctex(512,64,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<120;i++){x.fillStyle=`rgba(255,255,255,${R(.4,.9)})`;x.beginPath();x.ellipse(rnd()*w,h/2+R(-10,10),R(8,30),R(2,6),0,0,7);x.fill();}},[8,1]);
const FOAM=[0,1,2].map(i=>{const m=add(scene,new THREE.PlaneGeometry(900,3.2),new THREE.MeshBasicMaterial({map:foamT,transparent:true,depthWrite:false,opacity:.8}),[0,-.5,SEA]);m.rotation.x=-PI/2;m.castShadow=false;return m;});
const inst=(P,n,geo,mat,fn,o={})=>{const ms=[],cs=[];for(let i=0;i<n;i++){const r=fn(i);if(!r)continue;const[x,y,z,s,ry,c,sy]=r;ms.push(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,o.tilt?R(-o.tilt,o.tilt):0)),new THREE.Vector3(s,s*(sy||1),s)));cs.push(new THREE.Color(c??0xffffff));}
 const m=new THREE.InstancedMesh(geo,mat,ms.length);ms.forEach((q,j)=>{m.setMatrixAt(j,q);m.setColorAt(j,cs[j]);});m.castShadow=!!o.sh;m.receiveShadow=true;m.computeBoundingSphere();P.add(m);return m;};
const inField=(x,z)=>z>SHORE+30&&Math.abs(x+16)>3.6;
// grass tufts (dense near the acting area), flowers
{const pos=[],nor=[],col=[];for(let i=0;i<6;i++){const a=i*1.05,r=R(.02,.14),x=Math.cos(a)*r,z=Math.sin(a)*r,h=R(.25,.5),w=.035,lx=R(-.14,.14),lz=R(-.1,.1);pos.push(x-w*Math.sin(a),0,z+w*Math.cos(a),x+w*Math.sin(a),0,z-w*Math.cos(a),x+lx,h,z+lz);for(let q=0;q<3;q++)nor.push(0,1,0);col.push(.55,.6,.5,.55,.6,.5,1.1,1.1,.9);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const m=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});const gc=()=>[0x7fb83a,0x93c94a,0x6aa534,0xa8d455][Math.floor(rnd()*4)];
 const tank=(x,z)=>Math.abs(x)<2.2&&z>-2&&z<70;   // the tank's lane stays short-grassed so the tracks read
 inst(GRD,30000,g,m,()=>{const a=rnd()*2*PI,r=Math.pow(rnd(),.7)*70,x=Math.cos(a)*r,z=Math.sin(a)*r+8;if(!inField(x,z)||tank(x,z))return null;return[x,hgt(x,z),z,R(.7,1.6),R(0,6),gc()];});
 inst(GRD,9000,g,m,()=>{const x=R(-40,40),z=HEDGEZ0+R(-30,40);if(Math.abs(x)<2.4&&z>HEDGEZ0-12)return null;return[x,hgt(x,z),z,R(.8,1.6),R(0,6),gc()];});
 inst(GRD,9000,g,m,()=>{const x=R(-200,200),z=R(SHORE+35,200);if(!inField(x,z)||Math.hypot(x,z)<60)return null;return[x,hgt(x,z),z,R(1.2,2.2),R(0,6),gc()];});
 const fb=new Bld(),pt=LM(0xffffff),ye=LM(0xffc933);for(let i=0;i<6;i++)fb.a(new THREE.CircleGeometry(.06,7),pt,[Math.cos(i*1.05)*.07,.38,Math.sin(i*1.05)*.07],[-PI/2+.3,0,0]);fb.sph(.04,ye,[0,.39,0]);
 for(const[ge,ma]of fb.geos()){ma.side=THREE.DoubleSide;const s0=seed;seed=991;inst(GRD,2600,ge,ma,()=>{const a=rnd()*2*PI,r=Math.pow(rnd(),.6)*60,x=Math.cos(a)*r,z=Math.sin(a)*r+6,c=Math.floor(R(0,9));if(!inField(x,z)||tank(x,z))return null;return[x,hgt(x,z),z,R(.9,1.6),R(0,6),ma===pt?[0xff4b4b,0xffffff,0xffd24a,0xb68cff,0xff8fc0][c%5]:0xffffff];});seed=s0;}}
// trees and bushes
function treeGeo(n,kind){const gs=[],c=new THREE.Color();for(let i=0;i<n;i++){const r=kind?R(.55,.8)*(1-i/n*.55):R(.75,1.25),g=new THREE.IcosahedronGeometry(r,3);const p=g.attributes.position,q=kind?[R(-.1,.1),1.3+i*.75,R(-.1,.1)]:[R(-1.1,1.1),R(2.1,3.7),R(-1.1,1.1)];for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=1+.13*Math.sin(x*9+i)*Math.sin(y*8)*Math.sin(z*9+2);p.setXYZ(j,x*f,y*f,z*f);}g.computeVertexNormals();g.translate(...q);const col=[];for(let j=0;j<p.count;j++){const v=cl((p.getY(j)-1)/(kind?4:3.6)),k2=.55+.5*v;c.setRGB(k2*(.95+.1*v),k2,k2*.75);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g);}return mergeGeometries(gs);}
const leafM=LM(0xffffff,{vertexColors:true,map:TX.leaf}),trunkG=new THREE.CylinderGeometry(.13,.26,2.6,9).translate(0,1.2,0),trunkM=LM(0x6b4a30);
const T1=treeGeo(7,0),T2=treeGeo(7,0),T3=treeGeo(5,1),TC=[0x6fae3a,0x86c24a,0x5f9c36,0x9ccc55,0x79b040];
{const TP=[];const okT=(x,z)=>inField(x,z)&&!(Math.abs(x)<9&&z>-14&&z<80)&&!(Math.abs(z)<9)&&Math.abs(x+16)>5;
 // a tree line behind the hedgehog line, copses in the fields, an avenue along the road
 for(let i=0;i<26;i++){const x=R(-70,70),z=R(-40,-22);if(okT(x,z))TP.push([x,z,R(1.1,1.8)]);}
 for(let i=0;i<90;i++){const a=rnd()*2*PI,r=R(55,240),x=Math.cos(a)*r,z=Math.sin(a)*r;if(okT(x,z))TP.push([x,z,R(1,2)]);}
 for(let z=-10;z<140;z+=11)for(const s of[-1,1])TP.push([-16+s*4.4,z+R(-1,1),R(1.1,1.4)]);
 for(let i=0;i<14;i++){const x=R(18,45)*(rnd()<.5?-1:1),z=R(12,60);if(okT(x,z))TP.push([x,z,R(1,1.6)]);}
 [T1,T2,T3].forEach((tg,q)=>{const L=TP.filter((_,i)=>i%3===q).map(([x,z,s])=>[x,hgt(x,z)-.1,z,s,R(0,6),TC[Math.floor(rnd()*5)]]);inst(GRD,L.length,tg,leafM,i=>L[i],{sh:1});inst(GRD,L.length,trunkG,trunkM,i=>[...L[i].slice(0,5),0xffffff],{sh:1});});
 const bushG=treeGeo(5,0).translate(0,-2,0);inst(GRD,60,bushG,leafM,()=>{const x=R(-60,60),z=R(-30,70);if(!okT(x,z)||Math.hypot(x,z)<14)return null;return[x,hgt(x,z),z,R(.35,.7),R(0,6),TC[Math.floor(rnd()*5)]];},{sh:1});}
// fences, telegraph poles, a farm village with a church on the far side
const MAT={brick:LM(0xffffff,{map:TX.brick}),cream:LM(0xfff0d4),roof:LM(0xffffff,{map:rep(TX.tiles,.5,.5)}),thatch:LM(0xc9a052),stone:LM(0xffffff,{map:TX.stone}),door:LM(0x2f6b4f),conc:LM(0xffffff,{map:TX.concrete}),wood:LM(0xd9c3a0,{map:TX.wood})};
const winT=ctex(128,128,(x,w,h)=>{x.fillStyle='#fff8e8';x.fillRect(0,0,w,h);x.fillStyle='#3e5878';x.fillRect(12,12,104,104);x.fillStyle='#8fb4d4';x.fillRect(16,16,96,40);x.fillStyle='#fff8e8';x.fillRect(60,8,8,112);x.fillRect(8,60,112,8);});MAT.win=LM(0xffffff,{map:winT});
function house(b,x,y,z,s,wall,roof,ry=0){const c=Math.cos(ry),n=Math.sin(ry),q=(a,h,d)=>[x+(a*c+d*n)*s,y+h*s,z+(-a*n+d*c)*s];b.box(4*s,2.6*s,3*s,wall,q(0,1.3,0),[0,ry,0]);const sh=new THREE.Shape([new THREE.Vector2(-1.9,0),new THREE.Vector2(0,1.7),new THREE.Vector2(1.9,0)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:4.5,bevelEnabled:false}).translate(0,0,-2.25),roof,q(0,2.55,0),[0,ry+PI/2,0],[s,s,s]);b.box(.5*s,1.4*s,.5*s,MAT.brick,q(1.2,4,.4),[0,ry,0]);
  for(const a of[-1.2,1.2])for(const d of[1.51,-1.51])b.a(new THREE.PlaneGeometry(.8,.8),MAT.win,q(a,1.5,d),[0,ry+(d<0?PI:0),0],[s,s,s]);b.box(.8*s,1.6*s,.1*s,MAT.door,q(0,.8,1.5),[0,ry,0]);}
{const b=new Bld();for(const[x,z,s,w,r,ry]of[[48,-70,1.6,MAT.cream,MAT.roof,.4],[60,-62,1.5,MAT.brick,MAT.roof,-.3],[38,-84,1.5,MAT.cream,MAT.thatch,1],[70,-80,1.4,MAT.cream,MAT.roof,-1.2],[-58,60,1.5,MAT.cream,MAT.roof,-.6],[-70,72,1.4,MAT.brick,MAT.thatch,.3],[-46,90,1.4,MAT.cream,MAT.roof,1.3],[95,40,1.6,MAT.cream,MAT.roof,.2]])house(b,x,hgt(x,z)-.4,z,s,w,r,ry);
 {const x=56,z=-96,y=hgt(x,z)-.5;b.box(3.6,10,3.6,MAT.stone,[x,y+5,z]);b.a(new THREE.ConeGeometry(2.8,7,4),MAT.roof,[x,y+13.5,z],[0,PI/4,0]);b.box(5,5,10,MAT.cream,[x,y+2.5,z+7]);b.a(new THREE.ConeGeometry(3.6,3,4),MAT.roof,[x,y+6.4,z+7],[0,PI/4,0],[1,1,2.4]);}
 for(const[g,m]of b.geos()){const o=add(GRD,g,m);}
 const f=new Bld();const fence=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/2.2),a=Math.atan2(x1-x0,z1-z0);for(let i=0;i<=n;i++){const u=i/n,x=lerp(x0,x1,u),z=lerp(z0,z1,u);f.box(.14,1.1,.14,MAT.wood,[x,hgt(x,z)+.5,z]);}for(const y of[.45,.85]){const xm=(x0+x1)/2,zm=(z0+z1)/2;f.box(.06,.12,L,MAT.wood,[xm,hgt(xm,zm)+y,zm],[0,a,0]);}};
 fence(-20.4,-14,-20.4,120);fence(-11.6,10,-11.6,120);fence(14,18,44,18);fence(44,18,44,70);fence(-60,-12,-30,-12);
 const pw=LM(0x6a4a30),wi=LM(0x2a2622),ins=LM(0xe8f2f0);for(let i=0;i<9;i++){const z=-30+i*20,x=-22.5,y=hgt(x,z);f.cyl(.09,.13,6.4,pw,[x,y+3.2,z]);f.box(1.5,.1,.1,pw,[x,y+5.6,z]);for(const s of[-.6,.6])f.cyl(.04,.05,.16,ins,[x+s,y+5.72,z]);if(i<8)for(const s of[-.6,.6])for(let j=0;j<5;j++){const sag=q=>-.45*Math.sin(q*PI),u0=j/5,u1=(j+1)/5,y0=y+5.78+sag(u0),y1=y+5.78+sag(u1);f.box(.025,.025,4.02,wi,[x+s,(y0+y1)/2,z+(u0+u1)*10],[-Math.atan2(y1-y0,4),0,0]);}}
 f.done(GRD,INK(.012));}
// sheep and a few cows grazing in the far field
const sheepB=new Bld();{const wl=LM(0xfaf5ea),bk=LM(0x2c2622);sheepB.sph(.36,wl,[0,.76,0],[.9,.8,1.35]);for(let i=0;i<46;i++){const a=i*2.4,y=-.8+1.7*i/46,q=Math.sqrt(Math.max(.05,1-y*y));sheepB.sph(R(.1,.14),wl,[Math.cos(a)*q*.32,.78+y*.27,Math.sin(a)*q*.46]);}sheepB.sph(.19,bk,[0,.92,.62],[.8,1,1.2]);for(const s of[-1,1]){sheepB.sph(.07,bk,[s*.2,.98,.56],[1.6,.5,.8]);for(const z of[-.28,.28])sheepB.cyl(.05,.05,.5,bk,[s*.16,.25,z]);}sheepB.sph(.18,wl,[0,1.1,.5]);}
for(const[g,m]of sheepB.geos()){const s0=seed;seed=4242;inst(GRD,22,g,m,()=>{const x=R(20,42),z=R(22,66);return[x,hgt(x,z),z,1.3,R(0,6)];},{sh:1});seed=s0;}
// birds (little flapping V shapes)
const BIRDS=Array.from({length:7},(_,i)=>{const b=new Bld(),m=LM(0x2a2622);b.box(.5,.04,.12,m,[-.24,0,0],[0,0,.35]);b.box(.5,.04,.12,m,[.24,0,0],[0,0,-.35]);const g=b.done(scene,null);g.u=[rnd(),rnd(),rnd()];return g;});
function birds(t,cx,cy,cz){BIRDS.forEach((b,i)=>{const a=t*.15+b.u[0]*6;b.position.set(cx+Math.cos(a)*(14+b.u[1]*10),cy+b.u[2]*4+Math.sin(t*.7+i),cz+Math.sin(a)*(10+b.u[1]*6));b.rotation.y=-a;b.children.forEach(c=>c.scale.y=1);b.scale.set(1,1+.6*Math.sin(t*9+i*1.7),1);b.visible=true;});}
// ---- the pillbox (Czechoslovak border bunker), in-world
const BUNK=G(scene);{const b=new Bld(),cn=MAT.conc,dk=LM(0x2a2824);b.box(6,2.8,5,cn,[0,1.4,0]);b.box(6.6,.5,5.6,cn,[0,3.05,0]);b.box(1.6,.38,.3,dk,[1.3,1.9,2.52]);b.box(1.6,.38,.3,dk,[-1.6,1.9,2.52]);b.box(.3,.38,1.4,dk,[3.02,1.9,.4]);
 for(let i=0;i<14;i++){const a=i/14*2*PI;b.sph(R(.5,.9),LM(0x7fae46),[Math.cos(a)*3.4,R(2.6,3.1),Math.sin(a)*2.9],[1.4,.5,1.2]);}
 const g=b.done(BUNK,INK1);BUNK.position.set(-9.5,hgt(-9.5,-16),-16);BUNK.rotation.y=.25;}
// ---- CZECH HEDGEHOG: three L-angle steel beams at right angles, gusset plates + rivets at the centre, square feet, barbed-wire notches.
const STL=GL(0x5e6a78,.26,.78),STL2=GL(0x3e4650,.55,.2),RIV=GL(0xb8c0c8,.25,.9),RUSTM=GL(0x8a5236,.6,.3,{map:TX.rust});
const HL=2.6;   // beam length (scaled to our 1.9 m puppets)
function hogBld(b,s=1,only){const L=HL*s,t=.1*s,f=.24*s;const axes=[[1,0,0],[0,1,0],[0,0,1]].filter((_,i)=>only==null||only===i);const X=only==null||only===0,Y=only==null||only===1,Z=only==null||only===2;
 // L-section: two flanges
 if(X){b.box(L,f,t,STL,[0,f/2-t/2,0]);b.box(L,t,f,STL,[0,0,f/2-t/2]);}
 if(Y){b.box(f,L,t,STL,[f/2-t/2,0,0]);b.box(t,L,f,STL,[0,0,-(f/2-t/2)]);}
 if(Z){b.box(t,f,L,STL,[0,-(f/2-t/2),0]);b.box(f,t,L,STL,[-(f/2-t/2),0,0]);}
 if(only==null){ // gusset plates + rivets
 b.box(.5*s,.5*s,.03*s,STL2,[0,0,.07*s]);b.box(.03*s,.5*s,.5*s,STL2,[.07*s,0,0]);b.box(.5*s,.03*s,.5*s,STL2,[0,.07*s,0]);
 for(const[a,c]of[[-.16,-.16],[.16,-.16],[-.16,.16],[.16,.16]]){b.sph(.035*s,RIV,[a*s,c*s,.09*s]);b.sph(.035*s,RIV,[.09*s,a*s,c*s]);b.sph(.035*s,RIV,[a*s,.09*s,c*s]);}}
 // square feet on every end + rust streaks near the ends + wire notches
 for(const ax of axes)for(const sg of[-1,1]){const p=ax.map(v=>v*sg*L/2);const dim=ax.map(v=>v?.05*s:.34*s);b.box(...dim,STL2,p);
   const pn=ax.map(v=>v*sg*L*.3);b.box(...ax.map(v=>v?.05*s:.3*s),STL2,pn);}
 return b;}
// orient so the (1,1,1) body diagonal points up: three feet on the ground, three arms in the air
const HQ=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,1,1).normalize(),new THREE.Vector3(0,1,0));
const HOGH=HL/2/Math.sqrt(3)+.0;   // centre height when standing (feet resting)
function mkHog(P){const b=hogBld(new Bld());const inner=b.done(null,INK1);const g=G(P);const pv=G(g);pv.add(inner);inner.quaternion.copy(HQ);return {g,pv,inner};}
const HOG=mkHog(scene),HOG2=mkHog(scene);
const HOGA={g:G(scene)};HOGA.pv=G(HOGA.g);HOGA.pv.quaternion.copy(HQ);HOGA.b=[0,1,2].map(i=>{const g=G(HOGA.pv);hogBld(new Bld(),1,i).done(g,INK1);return g;});const HOGP=G(HOGA.pv);{const b=new Bld();b.box(.5,.5,.03,STL2,[0,0,.07]);b.box(.03,.5,.5,STL2,[.07,0,0]);b.box(.5,.03,.5,STL2,[0,.07,0]);for(const[a,c]of[[-.16,-.16],[.16,-.16],[-.16,.16],[.16,.16]]){b.sph(.035,RIV,[a,c,.09]);b.sph(.035,RIV,[.09,a,c]);b.sph(.035,RIV,[a,.09,c]);}b.done(HOGP,INK1);}   // the hero hedgehog (the one the tank meets)
// the long line of hedgehogs across the border field (instanced, same model)
const HOGLINE=G(scene);{const b=hogBld(new Bld());const xs=[],PS=[];for(let x=-78;x<=78;x+=4.4){if(Math.abs(x)<3||Math.abs(x-10)<1)continue;xs.push(x);}for(const x of xs)PS.push([x,R(-.6,.6)]);for(let r=1;r<3;r++)for(let x=-300;x<=300;x+=4.4){const z=-r*4.2+R(-.6,.6),xx=x+r*2.2;if(Math.abs(xx)<15)continue;PS.push([xx,z]);}for(let x=-300;x<=300;x+=4.4)if(Math.abs(x)>80)PS.push([x+R(-.4,.4),R(-.6,.6)]);
 for(const[geo,mat]of b.geos()){for(const m2 of[mat,INK1]){const im=new THREE.InstancedMesh(geo,m2,PS.length);const s1=seed;seed=777;PS.forEach(([x,z],i)=>{const ry=R(0,6);const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry).multiply(HQ);im.setMatrixAt(i,new THREE.Matrix4().compose(new THREE.Vector3(x,hgt(x,z)+HOGH,z),q,new THREE.Vector3(1,1,1)));});seed=s1;im.castShadow=m2!==INK1;im.receiveShadow=true;im.computeBoundingSphere();HOGLINE.add(im);}}
 // barbed wire strung between them
 const wb=new Bld(),wm=LM(0x3a3632);for(let i=0;i<xs.length-1;i++){const a=xs[i],c=xs[i+1];if(c-a>5)continue;for(const y of[.55,1.05]){wb.box(c-a,.025,.025,wm,[(a+c)/2,y+.06*Math.sin(i),0]);for(let q=0;q<6;q++)wb.box(.12,.12,.02,wm,[a+(q+.5)*(c-a)/6,y,0],[0,0,.8]);}}wb.done(HOGLINE,null);}
// Normandy beach line: rows of hedgehogs on the sand, some with concrete bases
const BEACH=G(scene);{const b=hogBld(new Bld());const P=[];for(let r=0;r<3;r++)for(let x=-90;x<=90;x+=7.5)P.push([x+r*3.7+R(-.5,.5),SHORE-13-r*10+R(-.8,.8)]);
 for(const[geo,mat]of b.geos())for(const m2 of[mat,INK1]){const im=new THREE.InstancedMesh(geo,m2,P.length);P.forEach(([x,z],i)=>{const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),R(0,6)).multiply(HQ);im.setMatrixAt(i,new THREE.Matrix4().compose(new THREE.Vector3(x,hgt(x,z)+HOGH,z),q,new THREE.Vector3(1,1,1)));});im.castShadow=m2!==INK1;im.receiveShadow=true;im.computeBoundingSphere();BEACH.add(im);}
 // dunes + grass tufts at the top of the beach, a few wooden stakes
 const db=new Bld(),dm=LM(0xffffff,{map:TX.sand});for(let i=0;i<24;i++){const x=R(-80,80),z=SHORE-30-R(0,10);db.cyl(.09,.12,2.2,LM(0x7a5434),[x,hgt(x,z)+.6,z],[R(-.4,-.2),0,R(-.2,.2)]);}db.done(BEACH,INK(.015));}
// ---- THE TANK (hand-built, cartoon-glossy): olive hull with sand camo, brass trim, white number, spinning road wheels, scrolling tracks.
function mkTank(o={}){const TK={};const g=G(scene);TK.g=g;TK.body=G(g);   // body pivots for the climb; tracks + wheels are on the body too
 const OL=GL(o.c1??0x6f8a34,.3,.15),OL2=GL(o.c2??0x5c7429,.32,.15),SAND=GL(o.c3??0xc9a75a,.35,.1),DK=GL(0x2a2a26,.55,.3),BR=GL(0xe0b040,.22,.9),RED=GL(0xc8321e,.3,.1),GLS=GL(0xffe9a8,.1,.2,{emissive:0x6a5420}),RUB=LM(0x26241f);
 const b=new Bld(),L=7.4,Wd=3.3;
 // lower hull (between the tracks), sloped glacis at the front (front = -z)
 b.box(2.2,1.0,L-1.2,OL2,[0,1.05,0]);
 const gl=new THREE.Shape([[-1.1,0],[1.1,0],[1.1,.9],[-1.1,.9]].map(q=>new THREE.Vector2(...q)));
 b.box(2.2,.16,1.9,OL,[0,1.2,-(L/2-.35)],[-.55,0,0]);b.box(2.2,.16,1.4,OL2,[0,.85,-(L/2-.15)],[.7,0,0]);
 // upper hull: wide deck over the tracks
 b.box(Wd,.55,L-.4,OL,[0,1.85,.15]);b.box(Wd+.06,.08,L-.3,DK,[0,1.6,.15]);
 b.box(Wd,.3,1.6,OL,[0,1.75,-(L/2-.55)],[-.35,0,0]);
 // fenders + stowage boxes + tools
 for(const s of[-1,1]){b.box(.75,.07,L+.25,OL2,[s*(Wd/2-.32),1.6,0]);b.box(.6,.45,1.3,SAND,[s*(Wd/2-.35),1.95,1.9]);b.box(.62,.06,1.32,BR,[s*(Wd/2-.35),2.18,1.9]);b.cyl(.05,.05,1.8,LM(0x8a5c36),[s*(Wd/2-.25),1.92,-.4],[PI/2,0,0],8);}
 // engine deck grille + exhausts (brass tips)
 for(let i=0;i<6;i++)b.box(2.2,.04,.12,DK,[0,2.14,2.0+i*.22]);for(const s of[-.7,.7]){b.cyl(.13,.13,.6,DK,[s,1.95,L/2+.05],[PI/2,0,0],12);b.cyl(.15,.15,.12,BR,[s,1.95,L/2+.32],[PI/2,0,0],12);}
 // headlights (brass rims, glass) + red tow hooks + glacis rivets
 for(const s of[-1,1]){b.cyl(.2,.2,.18,BR,[s*1.05,2.05,-(L/2-.2)],[PI/2,0,0],16);b.cyl(.15,.15,.2,GLS,[s*1.05,2.05,-(L/2-.12)],[PI/2,0,0],16);b.tor(.12,.05,RED,[s*.75,.95,-(L/2+.05)],[0,PI/2,0]);}
 for(let i=0;i<7;i++)b.sph(.04,BR,[-.9+i*.3,1.55,-(L/2-.05)]);
 // turret: rounded cast turret, mantlet, long gun with muzzle brake, hatch ring, brass periscopes, antenna
 b.lat([[0,0],[1.35,0],[1.45,.18],[1.38,.62],[1.12,.9],[0,.95]],OL,[0,2.12,-.1],null,30);
 b.lat([[0,0],[1.36,0],[1.42,.06],[0,.07]],SAND,[0,2.38,-.1],null,30);
 b.box(.95,.65,.5,OL2,[0,2.48,-1.45]);b.sph(.36,OL2,[0,2.48,-1.6],[1.2,.9,.8]);
 b.cyl(.15,.17,3.4,OL,[0,2.5,-3.3],[PI/2,0,0],16);b.cyl(.2,.2,.42,DK,[0,2.5,-5.0],[PI/2,0,0],16);b.cyl(.21,.21,.08,BR,[0,2.5,-5.22],[PI/2,0,0],16);b.cyl(.19,.19,.09,BR,[0,2.5,-3.0],[PI/2,0,0],16);
 b.tor(.45,.08,BR,[.35,3.08,.25],[PI/2,0,0]);b.cyl(.43,.43,.06,OL2,[.35,3.06,.25],null,20);
 for(const s of[-1,1])b.box(.18,.2,.24,BR,[s*.85,3.0,-.55]);b.cyl(.025,.025,1.6,DK,[-.8,3.7,.7]);b.sph(.06,RED,[-.8,4.5,.7]);
 // sand camo patches + white number + yellow stripe painted on
 for(const[x,z,s]of[[.9,-1.6,.6],[-1.1,.6,.7],[.6,2.4,.5],[-.8,-2.6,.5]])b.a(new THREE.CircleGeometry(s,14),SAND,[x,2.125,z],[-PI/2,0,0],[1.4,1,1]);
 const numT=ctex(256,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.font='900 104px Mont';x.textAlign='center';x.textBaseline='middle';x.lineWidth=10;x.strokeStyle='#22261a';x.strokeText(o.num||'07',w/2,h/2+6);x.fillStyle='#fbf6e6';x.fillText(o.num||'07',w/2,h/2+6);});
 const NUM=new THREE.MeshBasicMaterial({map:numT,transparent:true,depthWrite:false});
 for(const s of[-1,1])b.a(new THREE.PlaneGeometry(.95,.48),NUM,[s*1.465,2.55,-.15],[0,s*PI/2,0]);
 for(const s of[-1,1])b.box(.02,.12,2.2,GL(0xf2c02a,.3,.1),[s*1.67,1.86,-1.6]);
 if(o.rhino){const P=GL(0x4c545c,.38,.6);for(let i=0;i<5;i++){const x=-1.2+i*.6;b.box(.16,.16,1.1,P,[x,.75,-(L/2+.55)],[.25,0,0]);b.box(.12,.12,.5,P,[x,.62,-(L/2+1.1)],[.5,0,0]);}b.box(3.0,.18,.18,P,[0,.9,-(L/2+.12)]);}
 TK.hull=b.done(TK.body,INK2,[NUM,GLS]);
 // tracks: side plates + a moving tread band (UV scrolled) + road wheels, sprocket, idler, return rollers
 TK.tread=rep(TX.track,1,9);const TRM=new THREE.MeshLambertMaterial({map:TK.tread});TK.wheels=[];
 for(const s of[-1,1]){const x=s*(Wd/2-.32);
  const shape=new THREE.Shape();const r=.55,l=L/2-.55;shape.moveTo(-l,-r);shape.lineTo(l,-r);shape.absarc(l,0,r,-PI/2,PI/2,false);shape.lineTo(-l,r);shape.absarc(-l,0,r,PI/2,3*PI/2,false);
  const tg=new THREE.ExtrudeGeometry(shape,{depth:.62,bevelEnabled:false,curveSegments:16});tg.rotateY(PI/2);tg.translate(x-.31,1.0-.45+.55*0,0);
  // UV along the outline so the tread texture scrolls around the loop
  const pa=tg.attributes.position,uv=tg.attributes.uv;for(let i=0;i<pa.count;i++){const z=pa.getZ(i),y=pa.getY(i)-.55;let u;const per=4*l+2*PI*r;if(Math.abs(y+r)<.01&&Math.abs(z)<=l)u=(z+l);else if(Math.abs(y-r)<.01&&Math.abs(z)<=l)u=2*l+PI*r+(l-z);else if(z>l)u=2*l+(Math.atan2(y,z-l)+PI/2)*r;else u=4*l+PI*r+(Math.atan2(-y,-(z+l))+PI/2)*r;uv.setXY(i,(pa.getX(i)-x)*1.5,u/per*9);}
  const tm=add(TK.body,tg,TRM);const ti=new THREE.Mesh(tg,INK2);TK.body.add(ti);
  for(let i=0;i<6;i++){const wg=G(TK.body,[x+s*.33,.6,-2.55+i*1.02]);const wb=new Bld();wb.cyl(.43,.43,.12,RUB,[0,0,0],[0,0,PI/2],22);wb.cyl(.36,.36,.16,OL,[0,0,0],[0,0,PI/2],22);wb.cyl(.12,.12,.2,BR,[0,0,0],[0,0,PI/2],12);for(let q=0;q<5;q++)wb.box(.18,.06,.5,OL2,[s*.02,0,0],[q*PI/5,0,0]);wb.done(wg,INK1);TK.wheels.push(wg);}
  for(const z of[-(L/2-.55),L/2-.55]){const wg=G(TK.body,[x+s*.33,.55,z]);const wb=new Bld();wb.cyl(.47,.47,.14,DK,[0,0,0],[0,0,PI/2],12);wb.cyl(.22,.22,.18,RED,[0,0,0],[0,0,PI/2],12);for(let q=0;q<10;q++)wb.box(.1,.12,.16,DK,[0,Math.cos(q*PI/5)*.5,Math.sin(q*PI/5)*.5],[q*PI/5,0,0]);wb.done(wg,INK1);TK.wheels.push(wg);}
  for(const z of[-1.6,0,1.6]){const wg=G(TK.body,[x+s*.33,1.02,z]);const wb=new Bld();wb.cyl(.12,.12,.14,DK,[0,0,0],[0,0,PI/2],10);wb.done(wg,INK1);TK.wheels.push(wg);}}
 TK.L=L;TK.W=Wd;return TK;}
const TK=mkTank(),TK2=mkTank({c1:0x56683e,c2:0x48573a,c3:0x7c8a5a,num:'D-6',rhino:1});
// tank pose: front at -z. z = centre position along the lane, pitch (radians, nose up), roll, lift (extra height), treadsPhase
let TK_last=0;
function tankP(TK,z,o={}){const g=TK.g;g.visible=true;const x=o.x||0;g.position.set(x,(o.y||0)+hgt(x,z),z);g.rotation.set(0,o.ry||0,0);
 const pv=o.pivot??(TK.L/2-.1);   // pivot at the rear track contact so the nose lifts off the ground
 TK.body.position.set(0,0,pv);TK.body.children.forEach(()=>{});TK.body.rotation.set(o.pitch||0,0,o.roll||0);TK.body.position.y=o.lift||0;TK.body.updateMatrix();
 // hull geometry is built around the centre, so offset it back: rotate about (0,0,pv)
 TK.body.position.set(0,(o.lift||0)+Math.sin(o.pitch||0)*0,0);
 const p=o.pitch||0;TK.body.position.z=pv-pv*Math.cos(p);TK.body.position.y=(o.lift||0)+pv*Math.sin(p);
 const ph=o.phase??(-z);TK.tread.offset.y=-ph/(TK.L*2.6)*9*.38;TK.wheels.forEach(w=>w.rotation.x=-ph/.45);}
const tank=(t,z,o)=>tankP(TK,z,o),tank2=(t,z,o)=>tankP(TK2,z,o);
// tank commander standing in the hatch (puppet, clipped at the hatch ring)
renderer.localClippingEnabled=true;
// ---- effects
const puffT=ctex(256,256,(x,w,h)=>{const cs=[];for(let i=0;i<9;i++){const a=i/9*2*PI;cs.push([128+Math.cos(a)*52,128+Math.sin(a)*46,R(42,60)]);}cs.push([128,128,70]);for(const[d,c,q]of[[0,'#9a9fb6',4],[0,'#b9bccb',0],[-9,'#e2e4ee',-3],[-18,'#ffffff',-12]]){x.fillStyle=c;for(const[a,b,r]of cs){x.beginPath();x.arc(a+d*.6,b+d,Math.max(2,r+q),0,7);x.fill();}}});
const dirtT=ctex(256,256,(x,w,h)=>{const cs=[];for(let i=0;i<9;i++){const a=i/9*2*PI;cs.push([128+Math.cos(a)*52,128+Math.sin(a)*46,R(42,60)]);}cs.push([128,128,70]);for(const[d,c,q]of[[0,'#9a7a56',4],[0,'#b8956a',0],[-9,'#d6b88c',-3],[-18,'#eedcb8',-12]]){x.fillStyle=c;for(const[a,b,r]of cs){x.beginPath();x.arc(a+d*.6,b+d,Math.max(2,r+q),0,7);x.fill();}}});
const dotT=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
const spr=(n,map,o={})=>Array.from({length:n},(_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,fog:true,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const EXH=spr(30,puffT),DST=spr(40,dirtT),DST2=spr(30,dirtT),SPK=spr(60,dotT,{color:0xffb13a,depthWrite:true,blending:THREE.AdditiveBlending}),CLODS=[];
{const cb=new Bld(),cm=LM(0x7a5a3a);cb.box(.14,.1,.12,cm);const geo=cb.geos()[0][0];for(let i=0;i<40;i++){const m=add(scene,geo,cm);m.visible=false;m.u=[rnd(),rnd(),rnd()];CLODS.push(m);}}
const TKdef=()=>TK;const allFx=()=>[EXH,DST,DST2,SPK];
// exhaust puffs from the tank's two pipes (world positions)
function exhaust(t,o={}){const TK=o.T||window.TKX||TKdef();TK.g.updateMatrixWorld(true);const N=EXH.length,rate=o.rate||9;EXH.forEach((s,i)=>{const age=((t*rate+i)%N)/rate,e=1-Math.exp(-age*1.6);const side=i%2?.7:-.7;const p=new THREE.Vector3(side,1.95,TK.L/2+.45).applyMatrix4(TK.body.matrixWorld);s.visible=true;s.position.set(p.x+(s.u[0]-.5)*age*.8,p.y+e*1.8+age*.3,p.z+age*(o.back??2.4));const sc=(.35+e*1.8)*(o.s||1)*(.8+.4*s.u[2]);s.scale.set(sc,sc,1);s.material.opacity=cl(age*8)*Math.pow(cl(1-age/(N/rate)),1.4)*(o.op||.7);s.material.color.setHex(o.dark?0x8a8a90:0xffffff);});}
// dust kicked up behind/under the tracks
function dust(arr,t,x,y,z,o={}){arr.forEach((s,i)=>{const a=fr(t*(o.rate||1.4)+s.u[0]);s.visible=true;s.position.set(x+(s.u[1]-.5)*(o.w||2)+(o.vx||0)*a,y+a*(o.up||1.2),z+(s.u[2]-.5)*(o.d||2)+(o.vz||0)*a);const q=(.3+a*1.5)*(o.s||1);s.scale.set(q,q,1);s.material.opacity=(1-a)*(o.op||.7)*cl(a*8);});}
function clods(t,x,y,z,o={}){CLODS.forEach((c,i)=>{const a=fr(t*(o.rate||1.6)+c.u[0]);c.visible=a<.95&&(o.n||40)>i;const vx=(c.u[1]-.5)*3,vz=(o.vz||3)*(.5+c.u[2]),vy=2.5+c.u[2]*2;c.position.set(x+(i%2?1:-1)*(o.w||1.3)+vx*a,y+vy*a-4.9*a*a,z+vz*a);c.rotation.set(a*9+i,a*7,0);});}
function sparks(t,p,o={}){SPK.forEach((s,i)=>{const a=fr(t*2.4+s.u[0]);s.visible=true;s.position.set(p[0]+(s.u[1]-.5)*2.4*a,p[1]+(1.4+2*s.u[2])*a-2.4*a*a,p[2]+(s.u[2]-.5)*2.2*a);const q=.11*(1-a)+.04;s.scale.set(q,q*1.2,1);s.material.opacity=(1-a);s.material.color.setHex(a<.3?0xfff1b0:0xff9a2a);});}
// ---- light moods
const MOOD={day:{a:0x2f7fe0,b:0x8cc6f5,c:0xe8f5fb,sc:0xfff0c8,sd:[-.55,.55,.6],sun:0xfff0d0,si:2.7,h:1.55,hc:0xcfe6ff,hg:0x8f9a5a,fog:0xc6e2f2,tint:[1.02,1,.97],hill:[0x7fa9c8,0x86b496,0x84b568],cl:0xffffff,sea:0x3f9fc4},
 gold:{a:0x3d6fc8,b:0xf2b27a,c:0xffe0a0,sc:0xffc070,sd:[-.6,.22,.5],sun:0xffcf88,si:2.9,h:1.3,hc:0xe9d2c0,hg:0x9a8a50,fog:0xf0d2aa,tint:[1.05,.99,.92],hill:[0x8a8ab0,0x9aa088,0x96a860],cl:0xfff0dc,sea:0x4a98b8},
 eve:{a:0x4a4a9a,b:0xf08a6a,c:0xffd27a,sc:0xffb050,sd:[-.35,.13,-.9],sun:0xffb066,si:3.1,h:1.5,hc:0xe8c8e8,hg:0xb89a5a,fog:0xf5b98a,tint:[1.06,.97,.9],hill:[0x9a7aa8,0xa8808a,0x9a8a5a],cl:0xffc9b0,sea:0x5a7fae}};
function mood(n){const m=MOOD[n],u=skyM.uniforms;u.a.value.setHex(m.a);u.b.value.setHex(m.b);u.c.value.setHex(m.c);u.sc.value.setHex(m.sc);u.sd.value.set(...m.sd);sun.color.setHex(m.sun);sun.intensity=m.si;hemi.intensity=m.h;hemi.color.setHex(m.hc);hemi.groundColor.setHex(m.hg);scene.fog.color.setHex(m.fog);PU.tint.value.setRGB(...m.tint);hillM.forEach((q,i)=>q.color.setHex(m.hill[i]));CL.forEach(c=>c.material.color.setHex(m.cl));SEAM.color.setHex(m.sea);}
// ---- camera (no shake: the gate forbids it)
function CAM(p,l,fov=46,o={}){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);const d=o.foc||Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.F.value=d;PU.K.value=o.blur??15;camera.updateProjectionMatrix();}
const mixA=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
// ---- bocage hedge near the shore (the Allied tank ploughs through it), leaves
const HEDGEZ=-262;const HEDGE=G(scene);const BG=treeGeo(6,0).translate(0,-1.6,0);
{const L=[];for(let x=-80;x<=80;x+=1.6){if(Math.abs(x)<3.4)continue;L.push([x,hgt(x,HEDGEZ)-.2,HEDGEZ+R(-.4,.4),R(.75,1.0),R(0,6),TC[Math.floor(rnd()*5)]]);}inst(HEDGE,L.length,BG,leafM,i=>L[i],{sh:1});
 const L2=[];for(let i=0;i<40;i++){const x=R(-90,90),z=HEDGEZ+R(-3,3);if(Math.abs(x)<8)continue;L2.push([x,hgt(x,z)-.1,z,R(1.1,1.6),R(0,6),TC[Math.floor(rnd()*5)]]);}inst(HEDGE,L2.length,T1,leafM,i=>L2[i],{sh:1});inst(HEDGE,L2.length,trunkG,trunkM,i=>[...L2[i].slice(0,5),0xffffff],{sh:1});}
const GAP=[-2.4,-.8,.8,2.4].map(x=>{const g=G(scene);const m=new THREE.Mesh(BG,LM(0x7fb840,{vertexColors:true,map:TX.leaf}));m.castShadow=true;m.scale.setScalar(R(.8,1));g.add(m);g.position.set(x,hgt(x,HEDGEZ)-.2,HEDGEZ);g.u=[rnd(),rnd()];return g;});
const leafT=ctex(64,64,(x)=>{x.fillStyle='#5f9c36';x.beginPath();x.ellipse(32,32,26,13,.6,0,7);x.fill();x.strokeStyle='#3a6a22';x.lineWidth=3;x.beginPath();x.moveTo(12,46);x.lineTo(52,18);x.stroke();});
const LEAF=spr(70,leafT,{alphaTest:.3,depthWrite:true});
function leaves(t,t0,x,y,z,o={}){LEAF.forEach((s,i)=>{const a=t-t0-s.u[0]*.25;if(a<0||a>2.4){s.visible=false;return;}s.visible=true;const vx=(s.u[1]-.5)*7,vz=(o.vz||5)*(.4+s.u[2]),vy=2+s.u[2]*4;s.position.set(x+vx*a,y+vy*a-4.9*a*a*.55,z+vz*a);const q=.28;s.scale.set(q,q,1);s.material.rotation=a*6+i;s.material.opacity=1;});}
