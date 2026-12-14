// ===== textures
const speck=(x,w,h,n,cols,r0,r1,a0,a1)=>{for(let i=0;i<n;i++){x.fillStyle=cols[Math.floor(rnd()*cols.length)];x.globalAlpha=a0+rnd()*(a1-a0);x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(r0,r1),R(r0,r1)*.7,rnd()*3,0,7);x.fill();}x.globalAlpha=1;};
const TX={
 grass:ctex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,90,['#dfe8b8','#c2d690','#eef2cf'],20,60,.15,.35);for(let i=0;i<2600;i++){x.strokeStyle=['rgba(90,130,40,.35)','rgba(240,250,190,.4)','rgba(60,100,30,.3)'][i%3];x.lineWidth=1.5;const a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R(-4,4),b-R(5,14));x.stroke();}},[1,1]),
 ballast:ctex(512,512,(x,w,h)=>{x.fillStyle='#8b8074';x.fillRect(0,0,w,h);for(let i=0;i<1500;i++){const v=R(105,200);x.fillStyle=`rgb(${v},${v*.94},${v*.86})`;x.strokeStyle='rgba(50,40,34,.6)';x.lineWidth=1.5;x.beginPath();const a=rnd()*w,b=rnd()*h,r=R(5,12);for(let q=0;q<6;q++)x.lineTo(a+Math.cos(q*1.05)*r*R(.7,1.1),b+Math.sin(q*1.05)*r*R(.7,1.1));x.closePath();x.fill();x.stroke();}},[1,1]),
 brick:ctex(512,512,(x,w,h)=>{x.fillStyle='#d9c9b4';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let q=-1;q<9;q++){const v=R(.82,1.08);x.fillStyle=`rgb(${176*v},${86*v},${62*v})`;x.fillRect(q*64+(r%2)*32+2,r*32+2,60,27);}},[1,1]),
 stone:ctex(256,256,(x,w,h)=>{x.fillStyle='#cfc3ae';x.fillRect(0,0,w,h);for(let a=0;a<4;a++)for(let b=0;b<4;b++){const v=R(.9,1.06);x.fillStyle=`rgb(${212*v},${201*v},${180*v})`;x.fillRect(a*64+2,b*64+2,60,60);}speck(x,w,h,200,['#9a8c76','#f2ead8'],1,3,.2,.5);},[1,1]),
 tiles:ctex(256,256,(x,w,h)=>{x.fillStyle='#4e5a6b';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=-1;q<9;q++){const v=R(.85,1.15);x.fillStyle=`rgb(${92*v},${106*v},${128*v})`;x.beginPath();x.roundRect(q*32+(r%2)*16+1,r*32,30,30,[0,0,9,9]);x.fill();}},[1,1]),
 wood:ctex(256,256,(x,w,h)=>{x.fillStyle='#8a5c36';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(50,28,12,${R(.1,.3)})`;x.fillRect(0,rnd()*h,w,R(1,3));}for(let i=0;i<4;i++){x.fillStyle='rgba(35,18,8,.7)';x.fillRect(0,i*64,w,4);}},[1,1]),
 leaf:ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,200,['#b9d48a','#8fb85c'],5,12,.3,.6);speck(x,w,h,200,['#f7ffdc'],3,8,.3,.7);speck(x,w,h,90,['#5f8a3c'],4,9,.25,.5);},[3,3]),
};
const rep=(t,a,b)=>{const c=t.clone();c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(a,b);c.needsUpdate=true;return c;};
// ===== sky + far hills (follow the camera)
const FARG=G(scene);
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,.3,1)},sc:{value:new THREE.Color()}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform vec3 a,b,c,sd,sc;void main(){float y=d.y;vec3 q=mix(c,b,smoothstep(0.,.22,y));q=mix(q,a,smoothstep(.18,.75,y));float s=max(0.,dot(normalize(d),normalize(sd)));q+=sc*(pow(s,40.)*.5+pow(s,700.)*1.6+pow(s,6.)*.18);gl_FragColor=vec4(q,1.);}'});
FARG.add(new THREE.Mesh(new THREE.SphereGeometry(800,32,20),skyM));
const cloudT=[0,1,2].map(()=>ctex(512,256,(x,w,h)=>{const cs=[];for(let i=0;i<24;i++){const u=rnd();cs.push([60+u*390,190-Math.sin(u*PI)*R(0,95),R(24,58)*(.5+.6*Math.sin(u*PI))]);}
  x.save();x.beginPath();x.rect(0,0,w,218);x.clip();for(const[dy,col]of[[0,'#c3d3ee'],[-10,'#e6eefb'],[-20,'#ffffff']]){x.fillStyle=col;for(const[a,b,r]of cs){x.beginPath();x.arc(a+dy*.5,b+dy,r*(1+dy*.012),0,7);x.fill();}}x.restore();}));
const CL=[];for(let i=0;i<22;i++){const a=i/22*2*PI+R(-.1,.1),r=R(430,640),m=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),new THREE.MeshBasicMaterial({map:cloudT[i%3],transparent:true,depthWrite:false,fog:false}));const s=R(110,230);m.scale.set(s,s,1);m.position.set(Math.sin(a)*r,R(70,230),Math.cos(a)*r);m.lookAt(0,20,0);FARG.add(m);CL.push(m);}
const hillM=[0x6f9fb8,0x86b08e,0x7fae62].map(c=>new THREE.MeshBasicMaterial({color:c,fog:false}));
[[620,60,0],[520,38,1],[420,22,2]].forEach(([r,hh,i])=>{const s=[],n=180,pos=[],p1=R(0,6),p2=R(0,6);for(let j=0;j<=n;j++){const a=j/n*2*PI,y=hh*(.45+.3*Math.sin(a*7+p1)+.2*Math.sin(a*17+p2)+.08*Math.sin(a*41));pos.push(Math.sin(a)*r,-20,Math.cos(a)*r,Math.sin(a)*r,y,Math.cos(a)*r);if(j<n)s.push(j*2,j*2+2,j*2+1,j*2+1,j*2+2,j*2+3);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(s);const m=new THREE.Mesh(g,hillM[i]);m.material.side=THREE.DoubleSide;m.frustumCulled=false;FARG.add(m);});
// ===== countryside tile: 80 m long, repeats along the track. x<0 = platform side
const TL=80,TILES=[],XB=4.6;          // XB = second track
const hgt=(x,z)=>{const d=Math.max(0,Math.abs(x)-22),q=cl(d/60);return q*q*(9+5*Math.sin(z*2*PI/TL+x*.04)+3*Math.sin(2*z*2*PI/TL+x*.09))*(x<0?1:1.25)+(d>0?.25*Math.sin(x*.3)*Math.sin(z*4*PI/TL):0);};
const tileParts=[],leftParts=[];   // [geometry, material, instancedMatrix, colours, shadow]
{ // ground
 const g=new THREE.PlaneGeometry(400,TL,120,20);g.rotateX(-PI/2);const p=g.attributes.position,col=[],c=new THREE.Color();
 const F=[0x8fc04a,0x7ab23e,0xa9cf5a,0xd9c65a,0x6fa63c,0xb7d468];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)+TL/2;p.setZ(i,z);p.setY(i,hgt(x,z));const fx=Math.floor(x/34+100),fz=Math.floor(z/40);c.setHex(Math.abs(x)<26?0x86bb45:F[(fx*7+fz%2*3)%6]);if(z<=0||z>=TL)c.setHex(Math.abs(x)<26?0x86bb45:F[(fx*7)%6]);col.push(c.r,c.g,c.b);}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();tileParts.push([g,LM(0xffffff,{vertexColors:true,map:rep(TX.grass,90,18)})]);}
{ // track bed, sleepers, rails
 const bl=LM(0xffffff,{map:rep(TX.ballast,1.6,18)});for(const x of[0,XB]){const sh=new THREE.Shape([[-2.1,0],[-1.5,.22],[1.5,.22],[2.1,0]].map(q=>new THREE.Vector2(...q)));const g=new THREE.ExtrudeGeometry(sh,{depth:TL,bevelEnabled:false});const uv=g.attributes.uv,ps=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,ps.getX(i)/2,ps.getZ(i)/TL);g.translate(x,0,0);tileParts.push([g,bl]);}
 const b=new Bld(),st=GL(0xb9bec6,.25,.7),dk=LM(0x5a4636),slp=LM(0x6a4a32,{map:TX.wood});for(const x of[0,XB]){for(const s of[-.72,.72]){b.box(.09,.07,TL,st,[x+s,.43,TL/2]);b.box(.05,.14,TL,dk,[x+s,.34,TL/2]);}for(let i=0;i<TL/.8;i++)b.box(2.5,.13,.26,slp,[x,.24,i*.8+.4]);}
 for(const[g,m]of b.geos())tileParts.push([g,m]);}
const inst=(list,n,geo,mat,fn,o={})=>{const mats=[],cols=[];for(let i=0;i<n;i++){const r=fn(i);if(!r)continue;const[x,y,z,s,ry,c,sy]=r;mats.push(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,o.tilt?R(-o.tilt,o.tilt):0)),new THREE.Vector3(s,s*(sy||1),s)));cols.push(new THREE.Color(c??0xffffff));}list.push([geo,mat,mats,cols,o.sh]);};
// grass blades: tuft of 5 triangles
{const pos=[],nor=[],col=[];for(let i=0;i<6;i++){const a=i*1.05,r=R(.02,.14),x=Math.cos(a)*r,z=Math.sin(a)*r,h=R(.25,.5),w=.035,lx=R(-.14,.14),lz=R(-.1,.1);pos.push(x-w*Math.sin(a),0,z+w*Math.cos(a),x+w*Math.sin(a),0,z-w*Math.cos(a),x+lx,h,z+lz);for(let q=0;q<3;q++)nor.push(0,1,0);col.push(.55,.6,.5,.55,.6,.5,1.1,1.1,.9);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const m=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});const gc=()=>[0x7fb83a,0x93c94a,0x6aa534,0xa8d455][Math.floor(rnd()*4)];
 inst(tileParts,2600,g,m,()=>{const x=rnd()<.5?R(6.9,16):R(1.95,2.65);return[x,0,R(0,TL),R(.7,1.5),R(0,6),gc()];});inst(leftParts,2600,g,m,()=>[-2.1-Math.pow(rnd(),1.5)*13,0,R(0,TL),R(.7,1.6),R(0,6),gc()]);
 // flowers
 const fb=new Bld(),pt=LM(0xffffff),ye=LM(0xffc933);for(let i=0;i<6;i++)fb.a(new THREE.CircleGeometry(.05,7),pt,[Math.cos(i*1.05)*.06,.36,Math.sin(i*1.05)*.06],[-PI/2+.3,0,0]);fb.sph(.035,ye,[0,.37,0]);
 const fs=fb.geos();for(const[ge,ma]of fs){ma.side=THREE.DoubleSide;const s0=seed;seed=991;inst(leftParts,420,ge,ma,()=>{const c=Math.floor(R(0,9));return[-2.5+Math.cos(c*2)*1-R(0,9),R(-.08,.08),R(0,TL),R(.9,1.6),R(0,6),ma===pt?[0xff4b4b,0xffffff,0xff8fc0,0xb68cff][c%4]:0xffffff];});seed=1991;inst(tileParts,260,ge,ma,()=>{const c=Math.floor(R(0,9));return[R(7,14),R(-.08,.08),R(0,TL),R(.9,1.6),R(0,6),ma===pt?[0xff4b4b,0xffffff,0xffd24a,0xb68cff][c%4]:0xffffff];});seed=s0;}}
// trees
function treeGeo(n,kind){const gs=[],c=new THREE.Color();for(let i=0;i<n;i++){const r=kind?R(.55,.8)*(1-i/n*.55):R(.75,1.25),g=new THREE.IcosahedronGeometry(r,3);const p=g.attributes.position,q=kind?[R(-.1,.1),1.3+i*.75,R(-.1,.1)]:[R(-1.1,1.1),R(2.1,3.7),R(-1.1,1.1)];for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=1+.13*Math.sin(x*9+i)*Math.sin(y*8)*Math.sin(z*9+2);p.setXYZ(j,x*f,y*f,z*f);}g.computeVertexNormals();g.translate(...q);const col=[];for(let j=0;j<p.count;j++){const v=cl((p.getY(j)-1)/(kind?4:3.6)),k2=.55+.5*v;c.setRGB(k2*(.95+.1*v),k2,k2*.75);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g);}return mergeGeometries(gs);}
const leafM=LM(0xffffff,{vertexColors:true,map:TX.leaf}),trunkG=new THREE.CylinderGeometry(.13,.26,2.6,9).translate(0,1.2,0),trunkM=LM(0x6b4a30);
const T1=treeGeo(7,0),T2=treeGeo(7,0),T3=treeGeo(5,1);
const TC=[0x6fae3a,0x86c24a,0x5f9c36,0x9ccc55,0x79b040];
const forest=(list,n,xf)=>{[T1,T2,T3].forEach((tg,q)=>{const P=[];for(let i=0;i<n;i++){const x=xf(),z=R(0,TL);P.push([x,hgt(x,z)-.1,z,R(.9,1.7),R(0,6),TC[Math.floor(rnd()*5)]]);}inst(list,n,tg,leafM,i=>P[i],{sh:1});inst(list,n,trunkG,trunkM,i=>[...P[i].slice(0,5),0xffffff],{sh:1});});};
forest(leftParts,3,()=>R(-9,-15));forest(tileParts,4,()=>R(11.5,22));forest(tileParts,12,()=>R(26,95));forest(tileParts,12,()=>R(-95,-24));
const bushG=treeGeo(5,0).translate(0,-2,0);inst(leftParts,12,bushG,leafM,()=>[R(-8.2,-13),0,R(0,TL),R(.35,.6),R(0,6),TC[Math.floor(rnd()*5)]],{sh:1});inst(tileParts,10,bushG,leafM,()=>[R(9,12),0,R(0,TL),R(.4,.7),R(0,6),TC[Math.floor(rnd()*5)]],{sh:1});
// fences + telegraph poles
{const b=new Bld(),w=LM(0xd9c3a0,{map:TX.wood});for(let i=0;i<TL/2;i++){b.box(.14,1.1,.14,w,[0,.55,i*2+1]);}for(const y of[.45,.85])b.box(.06,.12,TL,w,[0,y,TL/2]);for(const[g,m]of b.geos()){leftParts.push([g.clone().translate(-7.2,0,0),m,null,null,1]);tileParts.push([g.clone().translate(9,0,0),m,null,null,1]);}
 const t=new Bld(),pw=LM(0x6a4a30),wi=LM(0x2a2622),ins=LM(0xe8f2f0);for(let i=0;i<4;i++){const z=i*20+10;t.cyl(.09,.13,6.4,pw,[7.7,3.2,z]);for(const y of[5.6,6.1]){t.box(1.5,.1,.1,pw,[7.7,y,z]);for(const s of[-.65,-.3,.3,.65])t.cyl(.04,.05,.16,ins,[7.7+s,y+.12,z]);}
  for(const y of[5.78,6.28])for(const s of[-.65,.65])for(let j=0;j<5;j++){const sag=q=>-.45*Math.sin(q*PI);const u0=j/5,u1=(j+1)/5,y0=y+sag(u0),y1=y+sag(u1);t.box(.025,.025,4.02,wi,[7.7+s,(y0+y1)/2,z+(u0+u1)*10],[-Math.atan2(y1-y0,4),0,0]);}}for(const[g,m]of t.geos())tileParts.push([g,m,null,null,1]);}
// cottages on the hills
const winT=ctex(128,128,(x,w,h)=>{x.fillStyle='#fff8e8';x.fillRect(0,0,w,h);x.fillStyle='#3e5878';x.fillRect(12,12,104,104);x.fillStyle='#8fb4d4';x.fillRect(16,16,96,40);x.fillStyle='#fff8e8';x.fillRect(60,8,8,112);x.fillRect(8,60,112,8);});
function house(b,x,y,z,s,wall,roof,ry=0){const c=Math.cos(ry),n=Math.sin(ry),q=(a,h,d)=>[x+(a*c+d*n)*s,y+h*s,z+(-a*n+d*c)*s];b.box(4*s,2.6*s,3*s,wall,q(0,1.3,0),[0,ry,0]);const sh=new THREE.Shape([new THREE.Vector2(-1.9,0),new THREE.Vector2(0,1.7),new THREE.Vector2(1.9,0)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:4.5,bevelEnabled:false}).translate(0,0,-2.25),roof,q(0,2.55,0),[0,ry+PI/2,0],[s,s,s]);b.box(.5*s,1.4*s,.5*s,MAT.brick,q(1.2,4,.4),[0,ry,0]);
  for(const a of[-1.2,1.2])for(const d of[1.51,-1.51])b.a(new THREE.PlaneGeometry(.8,.8),MAT.win,q(a,1.5,d),[0,ry+(d<0?PI:0),0],[s,s,s]);b.box(.8*s,1.6*s,.1*s,MAT.door,q(0,.8,1.5),[0,ry,0]);}
const MAT={brick:LM(0xffffff,{map:TX.brick}),win:LM(0xffffff,{map:winT}),door:LM(0x2f6b4f),cream:LM(0xfff0d4),slate:LM(0xffffff,{map:rep(TX.tiles,.5,.5)}),thatch:LM(0xc9a052),stone:LM(0xffffff,{map:TX.stone})};
{const b=new Bld();for(const[x,z,s,w,r,ry]of[[-38,22,1.5,MAT.cream,MAT.thatch,.5],[-46,34,1.4,MAT.brick,MAT.slate,-.3],[-33,60,1.3,MAT.cream,MAT.slate,1],[30,40,1.4,MAT.brick,MAT.slate,-1.2],[38,14,1.5,MAT.cream,MAT.thatch,-.6]])house(b,x,hgt(x,z)-.4,z,s,w,r,ry);
 {const x=-52,z=50,y=hgt(x,z)-.5;b.box(3.4,9,3.4,MAT.stone,[x,y+4.5,z]);b.a(new THREE.ConeGeometry(2.6,6,4),MAT.slate,[x,y+12,z],[0,PI/4,0]);b.box(4,4.5,9,MAT.stone,[x,y+2,z+6]);}
 for(const[g,m]of b.geos())tileParts.push([g,m,null,null,1]);}
// sheep
const sheepB=new Bld();{const wl=LM(0xfaf5ea),bk=LM(0x2c2622);sheepB.sph(.36,wl,[0,.76,0],[.9,.8,1.35]);for(let i=0;i<46;i++){const a=i*2.4,y=-.8+1.7*i/46,q=Math.sqrt(Math.max(.05,1-y*y));sheepB.sph(R(.1,.14),wl,[Math.cos(a)*q*.32,.78+y*.27,Math.sin(a)*q*.46]);}sheepB.sph(.19,bk,[0,.92,.62],[.8,1,1.2]);for(const s of[-1,1]){sheepB.sph(.07,bk,[s*.2,.98,.56],[1.6,.5,.8]);sheepB.sph(.045,wl,[s*.075,1.0,.8]);sheepB.sph(.022,bk,[s*.078,1.0,.84]);for(const z of[-.28,.28])sheepB.cyl(.05,.05,.5,bk,[s*.16,.25,z]);}sheepB.sph(.18,wl,[0,1.1,.5]);}
for(const[g,m]of sheepB.geos()){const s0=seed;seed=4242;inst(tileParts,14,g,m,()=>{const x=rnd()<.5?R(-34,-22):R(15,30),z=R(0,TL);return[x,hgt(x,z),z,1.3,R(0,6)];},{sh:1});seed=s0;}
for(let i=0;i<6;i++){const g=G(scene),L=G(g);for(const[par,list]of[[g,tileParts],[L,leftParts]])for(const[geo,mat,ms,cs,sh]of list){let m;if(ms){m=new THREE.InstancedMesh(geo,mat,ms.length);ms.forEach((q,j)=>{m.setMatrixAt(j,q);m.setColorAt(j,cs[j]);});m.frustumCulled=true;m.computeBoundingSphere();}else m=new THREE.Mesh(geo,mat);m.castShadow=!!sh;m.receiveShadow=true;par.add(m);}TILES.push({g,L});}
let tileOff=-1;
function world(){const cz=camera.position.z,d=new THREE.Vector3();camera.getWorldDirection(d);const i0=Math.floor(cz/TL)+(d.z>0?-1:-4);TILES.forEach((T,j)=>{const n=i0+j;T.g.position.z=n*TL;T.L.visible=!STNS.some(s=>s.n===n);});FARG.position.set(camera.position.x,0,cz);}
const STNS=[];
