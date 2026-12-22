// ===== THE GUARDRAIL END (Dec 22): one long highway through bright farmland, W-beam guardrail with three kinds of end (blunt, turned-down, extruder head), glossy cartoon cars.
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
TX.asph=ctex(512,512,(x,w,h)=>{x.fillStyle='#5d5d62';x.fillRect(0,0,w,h);speck(x,w,h,2600,['#4a4a50','#727278','#56565c','#808086'],1,3,.3,.7);speck(x,w,h,40,['#4f4f55'],20,60,.1,.25);});
// ---- terrain: flat road corridor (x -26..10), rolling farmland beyond
const RX0=-3.8,RX1=3.8,RAIL=6.3,OPP=-18;   // our carriageway, guardrail line, the other carriageway centre
const hgt=(x,z)=>{const d=Math.max(0,x-10,-30-x),q=cl(d/60);return q*q*(10+5*Math.sin(z*.03+x*.02)+3*Math.sin(z*.07))+(d>0?.35*Math.sin(x*.25)*Math.sin(z*.2)*cl(d/8):0)+(d===0&&(x>7.2||(x<-7&&x>-11))?.04*Math.sin(x*1.3+z*.7):0);};
const GRD=G(scene);
{const g=new THREE.PlaneGeometry(1600,1600,420,420);g.rotateX(-PI/2);const p=g.attributes.position,col=[],c=new THREE.Color();const F=[0x8fc04a,0x7ab23e,0xa9cf5a,0xd9c65a,0x6fa63c,0xb7d468,0xc9b24a];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,hgt(x,z)-.02);const fx=Math.floor((x+1000)/38),fz=Math.floor((z+1000)/44);c.setHex(x>-34&&x<16?0x86bb45:F[(fx*5+fz*3)%7]);col.push(c.r,c.g,c.b);}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();const m=add(GRD,g,LM(0xffffff,{vertexColors:true,map:rep(TX.grass,200,200)}));m.castShadow=false;}
// road surfaces with painted lines (our carriageway + shoulder, the far carriageway)
const RDM=LM(0xffffff,{map:rep(TX.asph,4,300)}),SHM=LM(0xb9b6ac,{map:rep(TX.asph,1,300)}),LINE=LM(0xffffff),YEL=LM(0xffcf2a);
{const b=new Bld();b.box(RX1-RX0,.04,1200,RDM,[0,.02,0]);b.box(RAIL-.2-RX1,.035,1200,SHM,[(RX1+RAIL-.2)/2,.018,0]);b.box(2.4,.035,1200,SHM,[RX0-1.2,.018,0]);
 b.box(7.6,.04,1200,RDM,[OPP,.02,0]);b.box(2.4,.035,1200,SHM,[OPP+5,.018,0]);b.box(2.4,.035,1200,SHM,[OPP-5,.018,0]);
 b.box(.15,.01,1200,LINE,[RX1-.12,.045,0]);b.box(.15,.01,1200,YEL,[RX0+.12,.045,0]);b.box(.15,.01,1200,LINE,[OPP+3.68,.045,0]);b.box(.15,.01,1200,YEL,[OPP-3.68,.045,0]);
 for(let z=-600;z<600;z+=12){b.box(.14,.01,3,LINE,[0,.045,z]);b.box(.14,.01,3,LINE,[OPP,.045,z]);}
 for(const[g,m]of b.geos()){const o=add(GRD,g,m);o.castShadow=false;}}
const inst=(P,n,geo,mat,fn,o={})=>{const ms=[],cs=[];for(let i=0;i<n;i++){const r=fn(i);if(!r)continue;const[x,y,z,s,ry,c,sy]=r;ms.push(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,o.tilt?R(-o.tilt,o.tilt):0)),new THREE.Vector3(s,s*(sy||1),s)));cs.push(new THREE.Color(c??0xffffff));}
 const m=new THREE.InstancedMesh(geo,mat,ms.length);ms.forEach((q,j)=>{m.setMatrixAt(j,q);m.setColorAt(j,cs[j]);});m.castShadow=!!o.sh;m.receiveShadow=true;m.computeBoundingSphere();P.add(m);return m;};
const inField=(x,z)=>(x>7.3&&!(x<9.5&&z>-4&&z<70)&&!(x>17&&x<31&&z>36&&z<48))||x<-24||(x<-8.6&&x>-11.4);
// grass tufts (dense near the acting area), flowers
{const pos=[],nor=[],col=[];for(let i=0;i<6;i++){const a=i*1.05,r=R(.02,.14),x=Math.cos(a)*r,z=Math.sin(a)*r,h=R(.25,.5),w=.035,lx=R(-.14,.14),lz=R(-.1,.1);pos.push(x-w*Math.sin(a),0,z+w*Math.cos(a),x+w*Math.sin(a),0,z-w*Math.cos(a),x+lx,h,z+lz);for(let q=0;q<3;q++)nor.push(0,1,0);col.push(.55,.6,.5,.55,.6,.5,1.1,1.1,.9);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const m=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});const gc=()=>[0x7fb83a,0x93c94a,0x6aa534,0xa8d455][Math.floor(rnd()*4)];
 inst(GRD,36000,g,m,()=>{const x=R(7.3,60),z=R(-90,140);if(!inField(x,z))return null;return[x,hgt(x,z),z,R(.7,1.6),R(0,6),gc()];});
 inst(GRD,9000,g,m,()=>{const x=R(-60,-24),z=R(-90,140);return[x,hgt(x,z),z,R(.8,1.6),R(0,6),gc()];});
 inst(GRD,5000,g,m,()=>{const x=R(-11.3,-8.7),z=R(-120,160);return[x,hgt(x,z),z,R(.6,1.2),R(0,6),gc()];});
 inst(GRD,12000,g,m,()=>{const x=R(-300,300),z=R(-300,400);if(!inField(x,z)||Math.abs(x)<60&&z>-90&&z<140)return null;return[x,hgt(x,z),z,R(1.2,2.2),R(0,6),gc()];});
 const fb=new Bld(),pt=LM(0xffffff),ye=LM(0xffc933);for(let i=0;i<6;i++)fb.a(new THREE.CircleGeometry(.06,7),pt,[Math.cos(i*1.05)*.07,.38,Math.sin(i*1.05)*.07],[-PI/2+.3,0,0]);fb.sph(.04,ye,[0,.39,0]);
 for(const[ge,ma]of fb.geos()){ma.side=THREE.DoubleSide;const s0=seed;seed=991;inst(GRD,3600,ge,ma,()=>{const x=R(7.4,50),z=R(-80,130),c=Math.floor(R(0,9));if(!inField(x,z))return null;return[x,hgt(x,z),z,R(.9,1.6),R(0,6),ma===pt?[0xff4b4b,0xffffff,0xffd24a,0xb68cff,0xff8fc0][c%5]:0xffffff];});seed=s0;}}
// trees and bushes
function treeGeo(n,kind){const gs=[],c=new THREE.Color();for(let i=0;i<n;i++){const r=kind?R(.55,.8)*(1-i/n*.55):R(.75,1.25),g=new THREE.IcosahedronGeometry(r,3);const p=g.attributes.position,q=kind?[R(-.1,.1),1.3+i*.75,R(-.1,.1)]:[R(-1.1,1.1),R(2.1,3.7),R(-1.1,1.1)];for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=1+.13*Math.sin(x*9+i)*Math.sin(y*8)*Math.sin(z*9+2);p.setXYZ(j,x*f,y*f,z*f);}g.computeVertexNormals();g.translate(...q);const col=[];for(let j=0;j<p.count;j++){const v=cl((p.getY(j)-1)/(kind?4:3.6)),k2=.55+.5*v;c.setRGB(k2*(.95+.1*v),k2,k2*.75);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g);}return mergeGeometries(gs);}
const leafM=LM(0xffffff,{vertexColors:true,map:TX.leaf}),trunkG=new THREE.CylinderGeometry(.13,.26,2.6,9).translate(0,1.2,0),trunkM=LM(0x6b4a30);
const T1=treeGeo(7,0),T2=treeGeo(7,0),T3=treeGeo(5,1),TC=[0x6fae3a,0x86c24a,0x5f9c36,0x9ccc55,0x79b040];
{const TP=[];const okT=(x,z)=>(x>18||x<-28)&&!(x>18&&x<34&&z>28&&z<56);
 for(let i=0;i<160;i++){const x=R(18,200)*(rnd()<.55?1:-1)+(rnd()<.5?0:-10),z=R(-260,320);if(okT(x,z))TP.push([x,z,R(1,2)]);}
 for(let z=-120;z<200;z+=9)if(z<26||z>60)TP.push([R(19,23),z+R(-2,2),R(1.1,1.6)]);for(let z=-120;z<200;z+=10)TP.push([-R(29,33),z+R(-2,2),R(1.1,1.6)]);
 [T1,T2,T3].forEach((tg,q)=>{const L=TP.filter((_,i)=>i%3===q).map(([x,z,s])=>[x,hgt(x,z)-.1,z,s,R(0,6),TC[Math.floor(rnd()*5)]]);inst(GRD,L.length,tg,leafM,i=>L[i],{sh:1});inst(GRD,L.length,trunkG,trunkM,i=>[...L[i].slice(0,5),0xffffff]);});
 const bushG=treeGeo(5,0).translate(0,-2,0);inst(GRD,80,bushG,leafM,()=>{const x=R(12,60)*(rnd()<.7?1:-1),z=R(-60,120);if(x<0&&x>-26)return null;if(x>0&&x<12)return null;return[x,hgt(x,z),z,R(.35,.7),R(0,6),TC[Math.floor(rnd()*5)]];},{sh:1});}
const MAT={brick:LM(0xffffff,{map:TX.brick}),cream:LM(0xfff0d4),roof:LM(0xffffff,{map:rep(TX.tiles,.5,.5)}),thatch:LM(0xc9a052),stone:LM(0xffffff,{map:TX.stone}),door:LM(0x2f6b4f),conc:LM(0xffffff,{map:TX.concrete}),wood:LM(0xd9c3a0,{map:TX.wood})};
const winT=ctex(128,128,(x,w,h)=>{x.fillStyle='#fff8e8';x.fillRect(0,0,w,h);x.fillStyle='#3e5878';x.fillRect(12,12,104,104);x.fillStyle='#8fb4d4';x.fillRect(16,16,96,40);x.fillStyle='#fff8e8';x.fillRect(60,8,8,112);x.fillRect(8,60,112,8);});MAT.win=LM(0xffffff,{map:winT});
function house(b,x,y,z,s,wall,roof,ry=0){const c=Math.cos(ry),n=Math.sin(ry),q=(a,h,d)=>[x+(a*c+d*n)*s,y+h*s,z+(-a*n+d*c)*s];b.box(4*s,2.6*s,3*s,wall,q(0,1.3,0),[0,ry,0]);const sh=new THREE.Shape([new THREE.Vector2(-1.9,0),new THREE.Vector2(0,1.7),new THREE.Vector2(1.9,0)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:4.5,bevelEnabled:false}).translate(0,0,-2.25),roof,q(0,2.55,0),[0,ry+PI/2,0],[s,s,s]);b.box(.5*s,1.4*s,.5*s,MAT.brick,q(1.2,4,.4),[0,ry,0]);
  for(const a of[-1.2,1.2])for(const d of[1.51,-1.51])b.a(new THREE.PlaneGeometry(.8,.8),MAT.win,q(a,1.5,d),[0,ry+(d<0?PI:0),0],[s,s,s]);b.box(.8*s,1.6*s,.1*s,MAT.door,q(0,.8,1.5),[0,ry,0]);}
{const b=new Bld();for(const[x,z,s,w,r,ry]of[[48,-70,1.6,MAT.cream,MAT.roof,.4],[60,-62,1.5,MAT.brick,MAT.roof,-.3],[38,-84,1.5,MAT.cream,MAT.thatch,1],[70,-80,1.4,MAT.cream,MAT.roof,-1.2],[-58,60,1.5,MAT.cream,MAT.roof,-.6],[-70,72,1.4,MAT.brick,MAT.thatch,.3],[-46,90,1.4,MAT.cream,MAT.roof,1.3],[95,40,1.6,MAT.cream,MAT.roof,.2]])house(b,x,hgt(x,z)-.4,z,s,w,r,ry);
 {const x=56,z=-96,y=hgt(x,z)-.5;b.box(3.6,10,3.6,MAT.stone,[x,y+5,z]);b.a(new THREE.ConeGeometry(2.8,7,4),MAT.roof,[x,y+13.5,z],[0,PI/4,0]);b.box(5,5,10,MAT.cream,[x,y+2.5,z+7]);b.a(new THREE.ConeGeometry(3.6,3,4),MAT.roof,[x,y+6.4,z+7],[0,PI/4,0],[1,1,2.4]);}
 for(const[g,m]of b.geos()){const o=add(GRD,g,m);}}

const sheepB=new Bld();{const wl=LM(0xfaf5ea),bk=LM(0x2c2622);sheepB.sph(.36,wl,[0,.76,0],[.9,.8,1.35]);for(let i=0;i<46;i++){const a=i*2.4,y=-.8+1.7*i/46,q=Math.sqrt(Math.max(.05,1-y*y));sheepB.sph(R(.1,.14),wl,[Math.cos(a)*q*.32,.78+y*.27,Math.sin(a)*q*.46]);}sheepB.sph(.19,bk,[0,.92,.62],[.8,1,1.2]);for(const s of[-1,1]){sheepB.sph(.07,bk,[s*.2,.98,.56],[1.6,.5,.8]);for(const z of[-.28,.28])sheepB.cyl(.05,.05,.5,bk,[s*.16,.25,z]);}sheepB.sph(.18,wl,[0,1.1,.5]);}
for(const[g,m]of sheepB.geos()){const s0=seed;seed=4242;inst(GRD,22,g,m,()=>{const x=R(40,70),z=R(-40,20);return[x,hgt(x,z),z,1.3,R(0,6)];},{sh:1});seed=s0;}
// birds (little flapping V shapes)
const BIRDS=Array.from({length:7},(_,i)=>{const b=new Bld(),m=LM(0x2a2622);b.box(.5,.04,.12,m,[-.24,0,0],[0,0,.35]);b.box(.5,.04,.12,m,[.24,0,0],[0,0,-.35]);const g=b.done(scene,null);g.u=[rnd(),rnd(),rnd()];return g;});
function birds(t,cx,cy,cz){BIRDS.forEach((b,i)=>{const a=t*.15+b.u[0]*6;b.position.set(cx+Math.cos(a)*(14+b.u[1]*10),cy+b.u[2]*4+Math.sin(t*.7+i),cz+Math.sin(a)*(10+b.u[1]*6));b.rotation.y=-a;b.children.forEach(c=>c.scale.y=1);b.scale.set(1,1+.6*Math.sin(t*9+i*1.7),1);b.visible=true;});}
// fences + telegraph poles along the farmland, a hedge of posts on the far side
{const f=new Bld();const fence=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/2.2),a=Math.atan2(x1-x0,z1-z0);for(let i=0;i<=n;i++){const u=i/n,x=lerp(x0,x1,u),z=lerp(z0,z1,u);f.box(.14,1.1,.14,MAT.wood,[x,hgt(x,z)+.5,z]);}
  for(const y of[.45,.85]){const xm=(x0+x1)/2,zm=(z0+z1)/2;f.box(.06,.1,L,MAT.wood,[xm,hgt(xm,zm)+y,zm],[0,a,0]);}};
 fence(13.5,-200,13.5,26);fence(13.5,58,13.5,300);fence(-27,-200,-27,300);fence(34,26,34,58);
 const pw=LM(0x6a4a30),wi=LM(0x2a2622),ins=LM(0xe8f2f0);for(let i=0;i<24;i++){const z=-200+i*24,x=16.5,y=hgt(x,z);if(Math.abs(z-40)<12)continue;f.cyl(.09,.13,6.4,pw,[x,y+3.2,z]);f.box(1.5,.1,.1,pw,[x,y+5.6,z]);for(const s of[-.6,.6])f.cyl(.04,.05,.14,ins,[x+s,y+5.72,z]);
  if(i<23)for(const s of[-.6,.6])f.box(.02,.02,24,wi,[x+s,y+5.62,z+12]);}
 f.done(GRD,INK(.012));}
// ---- materials
const C={red:GL(0xd8261e,.22,.15),teal:GL(0x1fa0a0,.24,.1),yel:GL(0xffc61a,.24,.1),white:GL(0xf4f4f0,.24,.05),blue:GL(0x2f6fd0,.22,.12),chrome:GL(0xe8ecf2,.12,.95),dark:GL(0x24262c,.5,.3),tyre:LM(0x1e1e22),glass:GL(0x7fb2d8,.05,.3,{envMapIntensity:1.4,transparent:true,opacity:.55}),lamp:new THREE.MeshBasicMaterial({color:0xfff6d6}),tail:new THREE.MeshBasicMaterial({color:0xff3a2a}),
 galv:GL(0xc4cad2,.3,.85),galvD:GL(0x8d949e,.4,.7),post:GL(0x6d737c,.45,.6),block:LM(0x9a6a40,{map:TX.wood}),blk:GL(0x1c1c1f,.4,.2),orange:GL(0xff7a1a,.3,.05)};
// ---- W-beam guardrail: profile extruded along +z (length 1, scaled), peaks toward the road (-x)
const WB=(()=>{const n=28,o=[],ii=[];for(let i=0;i<=n;i++){const y=-.165+.33*i/n;o.push([.045*Math.cos(4*PI*(y)/.33)-.006,y]);}for(let i=n;i>=0;i--){const y=-.165+.33*i/n;ii.push([.045*Math.cos(4*PI*(y)/.33)+.006,y]);}
 const sh=new THREE.Shape([...o,...ii].map(q=>new THREE.Vector2(...q)));const g=new THREE.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false,curveSegments:1});return g;})();
const RAILT=ctex(256,64,(x,w,h)=>{x.fillStyle='#d6dbe2';x.fillRect(0,0,w,h);speck(x,w,h,400,['#c2c8d0','#eef1f4','#b0b7c0'],1,3,.3,.7);x.fillStyle='rgba(80,86,96,.35)';x.fillRect(0,0,w,3);x.fillRect(0,h-3,w,3);},[1,1]);
const RAILM=GL(0xffffff,.28,.85,{map:RAILT});
// one run of rail: z from z0 to z1 at x, centre height y
function railSeg(P,x,y,z0,z1,o={}){const m=add(P,WB,o.mat||RAILM,[x,y,z0]);m.scale.z=Math.max(.001,z1-z0);const k=new THREE.Mesh(WB,INK1);m.add(k);return m;}
function postAt(b,x,z,o={}){const y=hgt(x,z);b.box(.16,.8,.12,C.post,[x+.32,y+.4,z]);b.box(.04,.8,.16,C.post,[x+.32,y+.4,z]);b.box(.15,.2,.34,C.block,[x+.17,y+.55,z]);for(const s of[-.06,.06])b.sph(.025,C.chrome,[x-.02,y+.55,z+s]);}
// a guardrail line with posts every 1.9 m from z0 to z1 (static)
function railLine(P,x,z0,z1,o={}){const g=G(P);railSeg(g,x,.55,z0,z1);const b=new Bld();for(let z=z0+(o.skip||0);z<=z1;z+=1.905)postAt(b,x,z);b.done(g,INK1);return g;}
// ---- the main guardrail at the hook spot: rail from z=REND onwards, the end treatment swaps per shot
const MAIN=G(scene);const MRAIL=railSeg(MAIN,RAIL,.55,0,700);
const MPOST=[];for(let i=0;i<10;i++){const b=new Bld();postAt(b,0,0);const g=b.done(MAIN,INK1);const z=1.0+i*1.905;g.position.set(RAIL,0,z);g.z0=z;MPOST.push(g);}
{const b=new Bld();for(let z=1.0+10*1.905;z<700;z+=1.905)postAt(b,RAIL,z);b.done(MAIN,INK1);}
// blunt end: dark cut edge, a bolt plate
const BLUNT=G(MAIN);{const b=new Bld();b.box(.11,.34,.02,C.galvD,[RAIL,.55,-.005]);b.box(.12,.03,.03,C.blk,[RAIL,.55,0]);b.done(BLUNT,INK1);}
// turned-down end: an 8 m sloped, twisted piece that meets the ground, plus its posts; tw 0..1 = straight -> twisted down
const TURN=G(MAIN);const TPIV=G(TURN,[RAIL,.55,8]);const TSEG=railSeg(TPIV,0,0,-8,0);TSEG.position.set(0,0,-8);
const TANCH=G(TURN);{const b=new Bld();b.box(.6,.25,.9,MAT.conc,[RAIL,.05,-.2]);b.box(.2,.14,.3,C.galvD,[RAIL,.18,.05]);b.done(TANCH,INK1);}
function turnPose(tw){const u=ez(cl(tw));TPIV.rotation.set(-Math.atan2(.5,8)*u,0,0);TSEG.rotation.set(0,0,0);TSEG.rotation.z=0;TPIV.rotation.z=-PI/2*u*.9;TANCH.visible=u>.95;}
// ---- the extruder head: feeder chute + impact plate (black/yellow chevrons) facing the traffic (-z), throat slot on the +x side
const CHEV=ctex(256,256,(x,w,h)=>{x.fillStyle='#ffd21a';x.fillRect(0,0,w,h);x.fillStyle='#16161a';for(let i=-4;i<8;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64+32,0);x.lineTo(i*64-96,h);x.lineTo(i*64-128,h);x.fill();}x.strokeStyle='#16161a';x.lineWidth=14;x.strokeRect(7,7,w-14,h-14);});
const CHEVM=GL(0xffffff,.3,.05,{map:CHEV});
function mkHead(P){const g=G(P),b=new Bld();
 b.box(.62,.78,.07,C.yel,[0,.55,-.06]);b.box(.66,.04,.1,C.dark,[0,.95,-.06]);b.box(.66,.04,.1,C.dark,[0,.15,-.06]);
 b.box(.34,.52,1.25,C.yel,[0,.55,.6]);b.box(.36,.06,1.3,C.dark,[0,.83,.6]);b.box(.36,.06,1.3,C.dark,[0,.27,.6]);
 b.box(.04,.42,.5,C.blk,[.18,.55,.95]);   // throat slot on the field side
 for(const s of[-1,1])b.box(.08,.1,2.4,C.yel,[s*.12,.13,1.5]);   // guide channels
 for(const[a,c]of[[-.22,.85],[.22,.85],[-.22,.25],[.22,.25]])b.sph(.035,C.chrome,[a,c,-.11]);
 for(const z of[.2,.6,1.0])for(const s of[-1,1])b.sph(.028,C.chrome,[s*.175,.68,z]);
 b.done(g,INK1,[]);const pl=add(g,new THREE.PlaneGeometry(.58,.74),CHEVM,[0,.55,-.1]);pl.rotation.y=PI;pl.castShadow=false;
 g.rib=null;return g;}
const HEAD=mkHead(MAIN);
// the extruded ribbon: flattened rail curling out of the throat, away from the car. len = metres pushed through
const RIBT=ctex(256,64,(x,w,h)=>{x.fillStyle='#e4e8ee';x.fillRect(0,0,w,h);speck(x,w,h,300,['#c9ced6','#ffffff'],1,3,.3,.7);for(const y of[6,18,32,46,58]){x.fillStyle='rgba(70,78,90,.55)';x.fillRect(0,y,w,3);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(0,y+3,w,2);}});RIBT.wrapS=THREE.RepeatWrapping;
const RIBM=GL(0xffffff,.18,.95,{map:RIBT,side:THREE.DoubleSide,envMapIntensity:1.2});
function ribbonGeo(len){const n=Math.max(2,Math.ceil(len/.04)),pos=[],uv=[],idx=[];let x=.24,z=1.0,f=.3;const ds=len/n;
 for(let i=0;i<=n;i++){const s=i*ds;pos.push(x,.38,z,x,.72,z);uv.push(s,0,s,1);const R2=Math.max(.16,.5-s*.045);f+=ds/R2;x+=Math.sin(f)*ds;z+=Math.cos(f)*ds;
  if(i<n)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
const RIB=add(HEAD,new THREE.BufferGeometry(),RIBM);RIB.visible=false;let RIBL=-1;
function setRibbon(len){if(len<.05){RIB.visible=false;return;}RIB.visible=true;const q=Math.round(len*25)/25;if(q!==RIBL){RIB.geometry.dispose();RIB.geometry=ribbonGeo(q);RIBL=q;}}
// end type + head slide (hz = how far the head has been pushed back along the rail)
function railEnd(type,o={}){BLUNT.visible=type==='blunt';TURN.visible=type==='turn';HEAD.visible=type==='head';const hz=o.hz||0;
 if(type==='turn'){turnPose(o.tw??1);MRAIL.position.z=8;MRAIL.scale.z=692;MPOST.forEach(p=>{p.visible=p.z0>8.5;p.rotation.x=0;});}
 else{MRAIL.position.z=type==='head'?hz+1.2:0;MRAIL.scale.z=700-MRAIL.position.z;HEAD.position.set(RAIL,0,hz);setRibbon(type==='head'?hz:0);
  MPOST.forEach(p=>{p.visible=true;p.rotation.x=type==='head'?1.35*ez(cl((hz+2.7-p.z0)/.6)):0;p.position.y=0;});}}
// ---- the museum row: three short rails side by side on the verge (blunt, turned-down, head), ends at z=ROWZ
const ROWZ=34;const ROW=G(scene);
{const xs=[9.4,11.4];railLine(ROW,xs[0],ROWZ,ROWZ+9);const b=new Bld();b.box(.11,.34,.02,C.galvD,[xs[0],.55,ROWZ-.005]);b.done(ROW,INK1);
 const tp=G(ROW,[xs[1],.55,ROWZ+8]);const ts=railSeg(tp,0,0,-8,0);tp.rotation.set(-Math.atan2(.5,8),0,-PI/2*.9);railLine(ROW,xs[1],ROWZ+8,ROWZ+12,{skip:0});}
// other heads along the highway (for the wide ending shot)
const HEADS=G(scene);for(const[x,z,ry]of[[RAIL,-170,0],[RAIL,-330,0],[OPP-5.9,120,PI],[OPP-5.9,-60,PI],[RAIL,180,0]]){const g=G(HEADS,[x,0,z]);g.rotation.y=ry;railLine(g,0,1.2,ry?60:60);const h=mkHead(g);}
// ---- cars: glossy cartoon sedans from an extruded side profile, see-through side windows; front = +z
function mkCar(col,o={}){const g=G(scene),body=G(g),s=o.s||1;const L=o.small?1.75:2.1;
 const pf=o.small?[[-1.75,.34],[-1.78,.78],[-1.45,.95],[-1.05,1.0],[-.7,1.45],[.35,1.47],[.9,1.0],[1.6,.86],[1.78,.66],[1.76,.34]]:[[-2.1,.34],[-2.13,.8],[-1.75,.96],[-1.25,.99],[-.8,1.42],[.45,1.44],[1.05,1.0],[1.92,.88],[2.13,.68],[2.12,.34]];
 const sh=new THREE.Shape(pf.map(q=>new THREE.Vector2(...q)));
 const wins=o.small?[[[-.98,1.06],[-.68,1.36],[-.18,1.37],[-.18,1.06]],[[-.08,1.06],[-.08,1.37],[.3,1.38],[.78,1.06]]]:[[[-1.12,1.06],[-.76,1.35],[-.2,1.36],[-.2,1.06]],[[-.1,1.06],[-.1,1.36],[.4,1.37],[.92,1.06]]];
 for(const w of wins)sh.holes.push(new THREE.Path(w.map(q=>new THREE.Vector2(...q))));
 const W2=o.small?1.55:1.72;const ge=new THREE.ExtrudeGeometry(sh,{depth:W2,bevelEnabled:true,bevelSize:.07,bevelThickness:.08,bevelSegments:3,curveSegments:2});ge.rotateY(-PI/2);ge.translate(W2/2,0,0);
 const paint=GL(col,.2,.12,{envMapIntensity:.95});add(body,ge,paint);body.add(new THREE.Mesh(ge,INK1));
 const b=new Bld(),fz=L+.02;
 // glass on windshield and rear window, interior, bumpers, lights, grille, mirrors, stripe
 const wsA=o.small?[[.9,1.0],[.35,1.47]]:[[1.05,1.0],[.45,1.44]],rwA=o.small?[[-1.05,1.0],[-.7,1.45]]:[[-1.25,.99],[-.8,1.42]];
 for(const[A,B2]of[wsA,rwA]){const mx=(A[0]+B2[0])/2,my=(A[1]+B2[1])/2,len=Math.hypot(B2[0]-A[0],B2[1]-A[1]),ang=Math.atan2(B2[1]-A[1],B2[0]-A[0]);b.box(W2-.16,.03,len-.1,C.glass,[0,my+.03,mx],[Math.atan2(-(B2[1]-A[1]),B2[0]-A[0]),0,0]);}
 b.box(W2-.1,.18,.3,C.chrome,[0,.44,fz]);b.box(W2-.1,.18,.3,C.chrome,[0,.44,-fz]);b.box(W2*.5,.22,.05,C.dark,[0,.62,fz-.02]);
 for(const s2 of[-1,1]){b.cyl(.12,.12,.08,C.chrome,[s2*(W2/2-.25),.66,fz-.04],[PI/2,0,0],16);b.cyl(.095,.095,.1,C.lamp,[s2*(W2/2-.25),.66,fz-.02],[PI/2,0,0],16);b.box(.26,.12,.05,C.tail,[s2*(W2/2-.22),.74,-fz+.03]);
  b.box(.08,.1,.16,paint,[s2*(W2/2+.07),1.04,o.small?.7:.85]);}
 b.box(W2-.3,.06,.9,C.dark,[0,.85,o.small?-.2:-.3]);   // seats seen through the windows
 b.done(body,INK1,[C.lamp,C.tail,C.glass]);
 if(o.stripe){const st=new Bld();for(const s2 of[-1,1])st.box(.02,.12,L*2-.4,GL(o.stripe,.25,.05),[s2*(W2/2+.085),.72,0]);st.done(body,null);}
 if(o.check){const ck=ctex(256,64,(x,w,h)=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#16161a':'#ffd21a';x.fillRect(i*16,j*16,16,16);}});const cm=new THREE.MeshBasicMaterial({map:ck});for(const s2 of[-1,1]){const p=add(body,new THREE.PlaneGeometry(L*1.6,.2),cm,[s2*(W2/2+.09),.62,0]);p.rotation.y=s2*PI/2;}const tg=ctex(128,128,(x,w,h)=>{x.fillStyle='#ffd21a';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.fillStyle='#16161a';x.beginPath();x.moveTo(64,64);x.arc(64,64,60,0,PI/2);x.fill();x.beginPath();x.moveTo(64,64);x.arc(64,64,60,PI,PI*1.5);x.fill();});for(const s2 of[-1,1]){const p=add(body,new THREE.CircleGeometry(.2,24),new THREE.MeshBasicMaterial({map:tg}),[s2*(W2/2+.1),1.2,.0]);p.rotation.y=s2*PI/2;}}
 g.W=[];const ax=o.small?1.12:1.38;for(const z of[-ax,ax])for(const s2 of[-1,1]){const w=G(body,[s2*(W2/2-.1),.33,z]);const q=new Bld();q.cyl(.33,.33,.24,C.tyre,[0,0,0],[0,0,PI/2],24);q.cyl(.2,.2,.26,C.chrome,[0,0,0],[0,0,PI/2],20);q.cyl(.07,.07,.28,C.dark,[0,0,0],[0,0,PI/2],10);for(let i=0;i<5;i++)q.box(.27,.04,.06,C.dark,[0,0,0],[i*PI/5,0,0]);q.done(w,INK1);g.W.push(w);}
 g.body=body;g.L=L;g.scale.setScalar(s);return g;}
const CARR=mkCar(0xd8261e,{stripe:0xfff2d6}),CARV=mkCar(0x1fa0a0,{stripe:0xf4f4f0}),CARS=mkCar(0xffc61a,{small:1,stripe:0x2f6fd0}),CART=mkCar(0xf4f4f0,{check:1});
const TRAF=[mkCar(0x2f6fd0),mkCar(0x8a4fd0,{small:1}),mkCar(0xff8a1a),mkCar(0x3fae5a,{small:1}),mkCar(0xf4f4f0,{stripe:0xd8261e})];
const ALLC=[CARR,CARV,CARS,CART,...TRAF];
// place a car: centre x,z, heading yaw (0 = +z), pitch/roll/lift; wheels spin with distance
function car(Cr,x,z,o={}){Cr.visible=true;Cr.position.set(x,(o.y??hgt(x,z))+(o.lift||0),z);Cr.rotation.set(o.pitch||0,o.yaw||0,o.roll||0,'YXZ');const d=o.dist??z;Cr.W.forEach(w=>w.rotation.x=d/.33);}
function traffic(t,zc,o={}){TRAF.forEach((c,i)=>{const far=o.far?1:i%2;const v=(far?-1:1)*(19+i*1.7),L=320;const z=zc+(((t*v+i*67)%L)+L)%L-L/2;car(c,far?OPP+1.8:(i%3?-1.9:1.9),z,{yaw:far?PI:0,dist:z*(far?-1:1)});});}
// ---- the test site: an open-front hangar with a drafting table + blueprint, traffic cones, an I-35 shield sign
const CORR=ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=16){const g=x.createLinearGradient(i,0,i+16,0);g.addColorStop(0,'#c9c9c9');g.addColorStop(.5,'#ffffff');g.addColorStop(1,'#bdbdbd');x.fillStyle=g;x.fillRect(i,0,16,h);}speck(x,w,h,200,['#9a9a9a'],1,2,.2,.4);},[6,2]);
const HANG=G(scene,[24,0,42]);{const b=new Bld(),cr=LM(0xe9e2d2,{map:TX.concrete}),rd=GL(0xd04a32,.45,.2,{map:CORR}),bl=GL(0x2f5f9f,.35,.2);
 b.box(12,.1,10,cr,[0,.05,0]);b.box(.3,5,10,rd,[6,2.5,0]);b.box(12,5,.3,rd,[0,2.5,5]);b.box(12,5,.3,rd,[0,2.5,-5]);for(const z of[-5,5])b.box(.6,5.4,.6,bl,[-6.1,2.7,z]);
 const arc=new THREE.CylinderGeometry(6.4,6.4,10.6,30,1,true,-PI/2,PI);b.a(arc,bl,[0,5,0],[PI/2,0,0],[1,1,.45]);
 b.box(1.8,.06,1.1,LM(0xd9c3a0,{map:TX.wood}),[-1.0,1.05,1.0],[0,0,-.35]);for(const[x,z]of[[-1.7,.6],[-1.7,1.4],[-.3,.6],[-.3,1.4]])b.box(.06,1.0,.06,C.dark,[x,.55,z]);
 b.box(.8,.9,.8,LM(0x6b7a8a),[3.5,.45,-2.5]);b.box(.7,.5,.7,LM(0xc9a052),[4.2,.25,-1.2]);b.cyl(.35,.35,.9,GL(0x2f6fd0,.3,.2),[3.4,.45,1.8]);b.cyl(.35,.35,.9,GL(0xc8321e,.3,.2),[4.2,.45,2.6]);
 const lamp=new THREE.MeshBasicMaterial({color:0xfff2c0});for(const z of[-2.5,2.5])b.box(1.6,.08,.3,lamp,[0,4.6,z]);
 b.done(HANG,INK1,[lamp]);
 const bp=ctex(512,320,(x,w,h)=>{x.fillStyle='#1f4f9a';x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=1;for(let i=0;i<w;i+=24){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();}for(let i=0;i<h;i+=24){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke();}
  x.strokeStyle='#fff';x.lineWidth=4;x.strokeRect(150,110,90,110);x.strokeRect(240,140,200,50);x.beginPath();x.moveTo(240,165);x.lineTo(470,165);x.stroke();x.beginPath();x.moveTo(200,110);x.bezierCurveTo(170,40,90,40,90,100);x.bezierCurveTo(90,140,140,140,150,120);x.stroke();
  x.setLineDash([8,6]);x.beginPath();x.moveTo(60,165);x.lineTo(150,165);x.stroke();x.setLineDash([]);x.fillStyle='#fff';x.beginPath();x.moveTo(60,155);x.lineTo(40,165);x.lineTo(60,175);x.fill();});
 const bpm=add(HANG,new THREE.PlaneGeometry(1.7,1.05),new THREE.MeshBasicMaterial({map:bp}),[-1.0,1.1,1.0]);bpm.rotation.set(-PI/2,0,0);bpm.rotateX(.35);bpm.rotation.order='YXZ';bpm.rotation.set(-PI/2+.35,-PI/2,0,'YXZ');
 const BP2=add(HANG,new THREE.PlaneGeometry(3.2,2),new THREE.MeshBasicMaterial({map:bp}),[5.8,2.6,0]);BP2.rotation.y=-PI/2;}
const HL1=new THREE.PointLight(0xffe2b0,14,12,1.6);HL1.position.set(24,4,42);scene.add(HL1);
const CONES=G(scene);{const b=new Bld();for(const[x,z]of[[10.2,3],[10.8,-5],[11.4,8]]){b.a(new THREE.ConeGeometry(.2,.6,16),C.orange,[x,.32,z]);b.box(.4,.04,.4,C.blk,[x,.02,z]);b.cyl(.15,.17,.1,C.white,[x,.38,z],null,16);}b.done(CONES,INK1);}
const SIGN=G(scene,[9.0,0,-26]);{const b=new Bld();for(const s of[-.5,.5])b.box(.1,3.2,.1,C.galvD,[s,1.6,0]);b.done(SIGN,INK1);const st=ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.beginPath();x.moveTo(20,40);x.lineTo(236,40);x.lineTo(236,150);x.quadraticCurveTo(236,220,128,250);x.quadraticCurveTo(20,220,20,150);x.closePath();x.fill();
  x.fillStyle='#1d3f9a';x.beginPath();x.moveTo(32,80);x.lineTo(224,80);x.lineTo(224,150);x.quadraticCurveTo(224,210,128,236);x.quadraticCurveTo(32,210,32,150);x.closePath();x.fill();x.fillStyle='#d8261e';x.fillRect(32,48,192,28);
  x.fillStyle='#fff';x.font='900 30px Mont';x.textAlign='center';x.fillText('INTERSTATE',128,72);x.font='900 110px Mont';x.fillText('35',128,190);});const p=add(SIGN,new THREE.PlaneGeometry(1.7,1.7),new THREE.MeshBasicMaterial({map:st,transparent:true,alphaTest:.3}),[0,3.0,-.08]);p.rotation.y=PI;p.castShadow=false;}
// flying bits: glass shards + sparks + dust
const SHARD=[];{const m=GL(0xbfe2ff,.05,.4,{envMapIntensity:1.6});for(let i=0;i<30;i++){const s=add(scene,new THREE.TetrahedronGeometry(.06),m);s.visible=false;s.u=[rnd(),rnd(),rnd()];SHARD.push(s);}}
function shards(t,t0,p,o={}){SHARD.forEach(s=>{const a=t-t0-s.u[0]*.1;if(a<0||a>1.6){s.visible=false;return;}s.visible=true;const vx=(s.u[1]-.5)*4,vz=(o.vz??3)*(.3+s.u[2]),vy=1.5+s.u[2]*3;const y=p[1]+vy*a-4.9*a*a;s.position.set(p[0]+vx*a,Math.max(.03,y),p[2]+vz*a);s.rotation.set(a*9*s.u[0],a*7,a*5);});}
const SEAM={color:new THREE.Color()};

const puffT=ctex(256,256,(x,w,h)=>{const cs=[];for(let i=0;i<9;i++){const a=i/9*2*PI;cs.push([128+Math.cos(a)*52,128+Math.sin(a)*46,R(42,60)]);}cs.push([128,128,70]);for(const[d,c,q]of[[0,'#9a9fb6',4],[0,'#b9bccb',0],[-9,'#e2e4ee',-3],[-18,'#ffffff',-12]]){x.fillStyle=c;for(const[a,b,r]of cs){x.beginPath();x.arc(a+d*.6,b+d,Math.max(2,r+q),0,7);x.fill();}}});
const dirtT=ctex(256,256,(x,w,h)=>{const cs=[];for(let i=0;i<9;i++){const a=i/9*2*PI;cs.push([128+Math.cos(a)*52,128+Math.sin(a)*46,R(42,60)]);}cs.push([128,128,70]);for(const[d,c,q]of[[0,'#9a7a56',4],[0,'#b8956a',0],[-9,'#d6b88c',-3],[-18,'#eedcb8',-12]]){x.fillStyle=c;for(const[a,b,r]of cs){x.beginPath();x.arc(a+d*.6,b+d,Math.max(2,r+q),0,7);x.fill();}}});
const dotT=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
const spr=(n,map,o={})=>Array.from({length:n},(_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,fog:true,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const EXH=spr(30,puffT),DST=spr(40,dirtT),DST2=spr(30,dirtT),SPK=spr(60,dotT,{color:0xffb13a,depthWrite:true,blending:THREE.AdditiveBlending}),CLODS=[];
{const cb=new Bld(),cm=LM(0x7a5a3a);cb.box(.14,.1,.12,cm);const geo=cb.geos()[0][0];for(let i=0;i<40;i++){const m=add(scene,geo,cm);m.visible=false;m.u=[rnd(),rnd(),rnd()];CLODS.push(m);}}
// exhaust puffs from the tank's two pipes (world positions)
// dust kicked up behind/under the tracks
function dust(arr,t,x,y,z,o={}){arr.forEach((s,i)=>{const a=fr(t*(o.rate||1.4)+s.u[0]);s.visible=true;s.position.set(x+(s.u[1]-.5)*(o.w||2)+(o.vx||0)*a,y+a*(o.up||1.2),z+(s.u[2]-.5)*(o.d||2)+(o.vz||0)*a);const q=(.3+a*1.5)*(o.s||1);s.scale.set(q,q,1);s.material.opacity=(1-a)*(o.op||.7)*cl(a*8);});}
function clods(t,x,y,z,o={}){CLODS.forEach((c,i)=>{const a=fr(t*(o.rate||1.6)+c.u[0]);c.visible=a<.95&&(o.n||40)>i;const vx=(c.u[1]-.5)*3,vz=(o.vz||3)*(.5+c.u[2]),vy=2.5+c.u[2]*2;c.position.set(x+(i%2?1:-1)*(o.w||1.3)+vx*a,y+vy*a-4.9*a*a,z+vz*a);c.rotation.set(a*9+i,a*7,0);});}
function sparks(t,p,o={}){SPK.forEach((s,i)=>{const a=fr(t*2.4+s.u[0]);s.visible=true;s.position.set(p[0]+(s.u[1]-.5)*2.4*a,p[1]+(1.4+2*s.u[2])*a-2.4*a*a,p[2]+(s.u[2]-.5)*2.2*a);const q=.11*(1-a)+.04;s.scale.set(q,q*1.2,1);s.material.opacity=(1-a);s.material.color.setHex(a<.3?0xfff1b0:0xff9a2a);});}
// ---- light moods
const MOOD={day:{a:0x2f7fe0,b:0x8cc6f5,c:0xe8f5fb,sc:0xfff0c8,sd:[-.55,.55,.6],sun:0xfff0d0,si:2.7,h:1.55,hc:0xcfe6ff,hg:0x8f9a5a,fog:0xc6e2f2,tint:[1.02,1,.97],hill:[0x7fa9c8,0x86b496,0x84b568],cl:0xffffff,sea:0x3f9fc4},
 gold:{a:0x3d6fc8,b:0xf2b27a,c:0xffe0a0,sc:0xffc070,sd:[-.6,.22,.5],sun:0xffcf88,si:2.9,h:1.3,hc:0xe9d2c0,hg:0x9a8a50,fog:0xf0d2aa,tint:[1.05,.99,.92],hill:[0x8a8ab0,0x9aa088,0x96a860],cl:0xfff0dc,sea:0x4a98b8},
 eve:{a:0x4a4a9a,b:0xf08a6a,c:0xffd27a,sc:0xffb050,sd:[-.35,.13,-.9],sun:0xffb066,si:3.1,h:1.5,hc:0xe8c8e8,hg:0xb89a5a,fog:0xf5b98a,tint:[1.06,.97,.9],hill:[0x9a7aa8,0xa8808a,0x9a8a5a],cl:0xffc9b0,sea:0x5a7fae}};
function mood(n){const m=MOOD[n],u=skyM.uniforms;u.a.value.setHex(m.a);u.b.value.setHex(m.b);u.c.value.setHex(m.c);u.sc.value.setHex(m.sc);u.sd.value.set(...m.sd);sun.color.setHex(m.sun);sun.intensity=m.si;hemi.intensity=m.h;hemi.color.setHex(m.hc);hemi.groundColor.setHex(m.hg);scene.fog.color.setHex(m.fog);PU.tint.value.setRGB(...m.tint);hillM.forEach((q,i)=>q.color.setHex(m.hill[i]));CL.forEach(c=>c.material.color.setHex(m.cl));}
// ---- camera (no shake: the gate forbids it)
function CAM(p,l,fov=46,o={}){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);const d=o.foc||Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.F.value=d;PU.K.value=o.blur??15;camera.updateProjectionMatrix();}
const mixA=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
