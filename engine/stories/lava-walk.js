// Lava walk (Dec 13, made-up "Could you survive this?"): Pip the hiker beats a lava flow by WALKING sideways off its path.
// Real facts: lava follows the steepest way down (USGS forecasts flows from topography); typical Hawaiian 'a'a fronts advance under
// 1/3 mph (USGS Volcano Watch, 1998); walking is 2-4 mph; Heimaey, Iceland 1973: about 6.2 million tonnes of seawater were pumped
// onto the lava and the harbour was saved (USGS OF 97-724).
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/shots.js work/events.js work/sets.js stories/lava-walk.js
// One world: a long volcano slope that falls toward +x; the summit cone smokes far up at -x, a lava river runs down the valley
// floor (z = LZ(x)), a green side ridge on each side, a fishing village on a terrace at x 24-36, the harbour and sea beyond.
const people=[],pets=[];const dust=G(scene);
const {B,C,S:SP,TT,N,T:TX,tx,rod,O}=LIB.H;
const SL=-6.3;
const sst=(a,b,x)=>{const u=cl((x-a)/(b-a));return u*u*(3-2*u);};
function fr(x){return x-Math.floor(x);}
const LZ=x=>1.1*Math.sin(x*.07+.4);
function HT(x,z){const dz=z-LZ(x);let h=-.2*x;
  h+=Math.min(.03*dz*dz,4.2)*(1-.6*sst(18,26,x));                       // valley: the lava runs on its floor
  h+=.35*Math.sin(x*.31+z*.17)*Math.sin(z*.23-x*.11)*sst(1.6,4.5,Math.abs(dz));   // lumps (none on the valley floor)
  const ter=-5.4+.04*Math.min(.03*dz*dz,4)*0;h=lerp(h,-5.5+.06*Math.sin(z*.3),sst(21,25,x));   // village terrace
  h=lerp(h,SL-1.4,sst(36.5,40,x));                                       // shore drop into the harbour
  const dc=Math.hypot(x+62,z+6);h+=18*Math.exp(-((dc/15)**2))-4*Math.exp(-((dc/3.2)**2)); // summit cone + crater
  return h;}
const W0=G(scene);
const KS=KIT.set({ground:'grass',hills:'green',far:null,nopeb:1,blades:'cobble',scatter:{grass:0,flowers:0,rocks:0,bushes:0}});
KS.children[0].visible=false;
// ---------- terrain: black ash and old lava up high, moss and grass lower, green terrace, black sand at the shore
const GTEX=ctex(256,256,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);for(let i=0;i<1100;i++){const v=170+Math.floor(rnd()*85);x.fillStyle=`rgba(${v},${v},${v},.4)`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*4);}
  for(let i=0;i<160;i++){x.fillStyle='rgba(30,30,30,.16)';x.beginPath();x.arc(rnd()*w,rnd()*h,2+rnd()*7,0,7);x.fill();}},[70,60]);
{const gm=new THREE.PlaneGeometry(220,120,440,240);gm.rotateX(-PI/2);gm.translate(-30,0,-4);const p=gm.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color(),
  cA=new THREE.Color(0x3a3532),cA2=new THREE.Color(0x4d4540),cM=[new THREE.Color(0x6f9a46),new THREE.Color(0x5f8c3c),new THREE.Color(0x86b152),new THREE.Color(0x7aa04a)],cS=new THREE.Color(0x2a2828),cR=new THREE.Color(0x8a5a3a);
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=HT(x,z);p.setY(i,h);const n=.5+.5*Math.sin(x*.41+Math.sin(z*.27)*2)*Math.sin(z*.33-x*.17),dz=Math.abs(z-LZ(x));
    const ash=sst(-6,-16,x)+(1-sst(2.6,5.5,dz))*(1-sst(20,24,x))*.9;   // ash up high and along the lava's valley floor
    c.copy(cM[Math.floor(n*3.99)]).lerp(cM[(Math.floor(n*3.99)+1)%4],fr(n*4)*.5);c.lerp(n>.5?cA:cA2,cl(ash));if(Math.hypot(x+62,z+6)<20)c.lerp(cR,.35*(1-Math.hypot(x+62,z+6)/20));
    if(x>35.5)c.lerp(cS,sst(35.5,37,x));c.toArray(col,i*3);}
  gm.setAttribute('color',new THREE.BufferAttribute(col,3));gm.computeVertexNormals();const m=new THREE.Mesh(gm,new THREE.MeshLambertMaterial({vertexColors:true,map:GTEX}));m.receiveShadow=true;W0.add(m);}
// grass blades on the green slopes and the terrace
{const n=30000,bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0],3));bg.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));
  const im=new THREE.InstancedMesh(bg,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),n),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),cc=new THREE.Color(),pal=[0x8fca4a,0x7ab83e,0xa6d95a,0x6aa636,0xb9e06a];let k=0;
  for(let i=0;i<n*4&&k<n;i++){const x=-14+rnd()*50,z=-20+rnd()*36,dz=Math.abs(z-LZ(x));if(x>35||dz<5.8&&x<22||x<-5&&rnd()<.8)continue;const h=HT(x,z),hh=.08+rnd()*.2;
    e.set((rnd()-.5)*.5,rnd()*PI,(rnd()-.5)*.5);q.setFromEuler(e);m.compose(new THREE.Vector3(x,h,z),q,new THREE.Vector3(.025+rnd()*.02,hh,1));im.setMatrixAt(k,m);im.setColorAt(k,cc.set(pal[Math.floor(rnd()*5)]).multiplyScalar(.85+.3*rnd()));k++;}
  im.count=k;im.receiveShadow=true;im.castShadow=false;im.frustumCulled=false;W0.add(im);}
// rocks (dark basalt) everywhere on the slope, flowers on the green
for(let i=0;i<90;i++){const x=-20+rnd()*42,z=-18+rnd()*32,dz=Math.abs(z-LZ(x));if(dz<3.4||(Math.abs(x-1)<3&&Math.abs(z+3)<4))continue;const r=KIT.prop.rock(W0,{s:.2+rnd()*.5,col:0x3e3a38});r.position.set(x,HT(x,z),z);}
for(let i=0;i<300;i++){const x=-6+rnd()*40,z=-18+rnd()*32,dz=Math.abs(z-LZ(x));if(dz<6||x>35)continue;const f=add(W0,new THREE.SphereGeometry(.035+rnd()*.02,6,5),new THREE.MeshBasicMaterial({color:[0xfff3a0,0xffffff,0xc9a0ff,0xff7ab0][Math.floor(rnd()*4)]}),[x,HT(x,z)+.12+rnd()*.08,z]);f.castShadow=false;}
// telegraph poles and a fence line running down the side ridge toward the village (depth lines)
const POLES=[];for(let x=-10;x<24;x+=4.2){const z=-11.5+.2*Math.sin(x),g=G(W0,[x,HT(x,z),z]);C(g,.06,.08,3.2,0x6b4a2e,[0,1.6,0],TX.grain);B(g,.9,.07,.07,0x6b4a2e,[0,3.0,0],TX.grain);for(const s of[-.35,.35])SP(g,.05,0xdfe6ee,[s,3.08,0]);POLES.push([x,HT(x,z)+3.08,z]);}
for(let i=0;i+1<POLES.length;i++)for(const s of[-.35,.35]){const a=new THREE.Vector3(POLES[i][0]+0,POLES[i][1],POLES[i][2]+s),b=new THREE.Vector3(POLES[i+1][0],POLES[i+1][1],POLES[i+1][2]+s),m=a.clone().lerp(b,.5);m.y-=.35;
  const cv=new THREE.QuadraticBezierCurve3(a,m,b);add(W0,new THREE.TubeGeometry(cv,12,.012,4),new THREE.MeshBasicMaterial({color:0x2a2a2a}),[0,0,0]).castShadow=false;}
for(let x=-4;x<23;x+=1.1){const z=9.8+.3*Math.sin(x*.4),g=G(W0,[x,HT(x,z),z]);C(g,.04,.05,.8,0x7a5a3a,[0,.4,0],TX.grain);if(x+1.1<23){const z2=9.8+.3*Math.sin((x+1.1)*.4);for(const y of[.32,.62])rod(W0,[x,HT(x,z)+y,z],[x+1.1,HT(x+1.1,z2)+y,z2],.018,0x8a6a48);}}
// trees on the lower green slopes and round the village
for(const[x,z,s]of[[14,-13,1.2],[18,-9.5,1.1],[16,9,1.3],[20,12,1.1],[12,12.5,1.2],[26,-13,1.3],[30,13,1.2],[8,-14,1],[22,-15,1.2],[34,-12,1]]){const t=KIT.tree.round(W0);t.position.set(x,HT(x,z),z);t.scale.setScalar(s);}
// ---------- the summit cone: crater glow, smoke plume
const CRAT=add(W0,new THREE.CircleGeometry(3,32),new THREE.MeshBasicMaterial({color:0xff7a1a}),[-62,HT(-62,-6)+.6,-6]);CRAT.rotation.x=-PI/2;CRAT.castShadow=false;
const PLUME=G(W0);for(let i=0;i<26;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0x8a8580,transparent:true,opacity:.55,depthWrite:false}));s.u=[rnd(),rnd()];PLUME.add(s);}
function plume(t){PLUME.children.forEach(s=>{const q=fr(t*.05+s.u[0]);s.position.set(-62+q*14+s.u[1]*3,HT(-62,-6)+1+q*22,-6-q*4);s.scale.setScalar(4+q*14);s.material.opacity=.32*(1-q)*cl(q*6);});}
// ---------- the sea and the harbour
const SEAP=LIB.sea(W0,260,200,[110,SL,-4],LIB.seaTcold);
const QUAY=G(W0);B(QUAY,1.6,1.2,26,0x6e6a66,[37.4,SL+.4,-1],TX.grime);B(QUAY,12,1.2,1.6,0x6e6a66,[43,SL+.4,9.4],TX.grime);B(QUAY,12,1.2,1.6,0x6e6a66,[43,SL+.4,-10.6],TX.grime);
for(let z=-12;z<12;z+=2.4)C(QUAY,.12,.12,.5,0x2a2a2a,[38,SL+1.2,z],TX.metal);
// fishing boats: red / blue / green hulls with white cabins
const BOATS=[];function boat(x,z,c,ry){const g=G(W0,[x,SL,z]);g.rotation.y=ry;B(g,3.2,.7,1.2,c,[0,.2,0],TX.plank);B(g,3.3,.12,1.28,0xf4f1ea,[0,.58,0]);B(g,1.1,.8,.9,0xf6f6f2,[-.5,1.0,0],TX.grime);B(g,1.2,.08,1,0x2a3a5a,[-.5,1.42,0]);
  for(const s of[-.25,.25])B(g,.22,.2,.02,0x3a6a8a,[-.5,1.08,s*1.8],null,0);C(g,.04,.04,2,0xf4f1ea,[.6,1.5,0]);rod(g,[.6,2.4,0],[1.6,.65,0],.012,0x2a2a2a);g.base=[x,z,ry];BOATS.push(g);return g;}
boat(41,4,0xc62828,.1);boat(44.5,-5,0x1f5fa8,-.2);boat(47,6.5,0x2e8b57,.3);boat(42,-8,0xf2a81e,0);
// ---------- the village: bright houses with steep roofs (red, yellow, white, blue walls), church, lamp posts
const VIL=G(W0);
{const walls=[0xd8322a,0xf2c230,0xf4f1ea,0x2f6fbf,0x2e8b57,0xf4f1ea],roofs=[0x2a2a2e,0xb4482a,0x3a4a5a,0x8a2a22];
  const spots=[[25,-8],[27.5,-10.5],[30.5,-8.5],[33,-11],[28,-5.5],[31.5,-4.5],[34,-6.5],[26,6],[29,8.5],[32,6.2],[34.5,9],[27.5,11.5],[31,11.5],[33.5,3.2],[30,-1.8]];
  spots.forEach(([x,z],i)=>{const w=1.6+rnd()*.8,d=1.4+rnd()*.6,h=1.3+rnd()*.6,g=G(VIL,[x,HT(x,z),z]);g.rotation.y=(rnd()-.5)*.3;
    B(g,w,h,d,walls[i%6],[0,h/2,0],TX.plank);const r=add(g,new THREE.CylinderGeometry(.01,d*.62,.95,4,1),TT(roofs[i%4],TX.plank),[0,h+.47,0],new THREE.CylinderGeometry(.03,d*.62+.04,.99,4,1));r.rotation.y=PI/4;r.scale.set(w/d*1.02,1,1.02);
    B(g,.32,.6,.03,0x5a3a22,[0,.3,d/2+.01],null,0);for(const s of[-1,1])B(g,.3,.3,.03,0xbfe6f5,[s*w*.3,h*.62,d/2+.01],null,0);B(g,.16,.4,.16,0x6a6a6a,[w*.28,h+.6,0],TX.grime);});
  const ch=G(VIL,[33,HT(33,0.8),.8]);B(ch,2.2,2,3.2,0xf4f1ea,[0,1,0],TX.plank);const rf=add(ch,new THREE.CylinderGeometry(.01,1.9,1.4,4,1),TT(0xc62828,TX.plank),[0,2.7,0]);rf.rotation.y=PI/4;rf.scale.set(.85,1,1.2);
  B(ch,1,1.2,1,0xf4f1ea,[0,2.4,1.6],TX.plank);add(ch,new THREE.ConeGeometry(.75,1.6,4),TT(0xc62828,TX.plank),[0,3.8,1.6]).rotation.y=PI/4;}
// ---------- the lava river: a glowing strip down the valley floor, crust plates drift on it; the front is a heap of dark rubble with glowing seams
const LT=ctex(256,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#ff5a12');g.addColorStop(.5,'#ffd23a');g.addColorStop(1,'#ff5a12');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<34;i++){const cx=rnd()*w,cy=rnd()*h,r=8+rnd()*20;x.fillStyle=['#5a2a14','#4a2216','#6a3418'][i%3];x.beginPath();for(let k=0;k<7;k++){const a=k/7*2*PI,rr=r*(.6+rnd()*.5);x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*1.4);}x.closePath();x.fill();
    x.strokeStyle='rgba(255,140,30,.9)';x.lineWidth=2;x.stroke();}
  for(let i=0;i<300;i++){x.fillStyle='rgba(255,250,200,.7)';x.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*3);}},[1,1]);
LT.wrapS=LT.wrapT=THREE.RepeatWrapping;
const LAVM=new THREE.MeshBasicMaterial({map:LT,fog:false,side:THREE.DoubleSide});
const LX0=-40,NSEG=260,VLW=x=>lerp(2.0,3.4,sst(-50,0,x));
const LGEO=new THREE.BufferGeometry();{const pos=new Float32Array((NSEG+1)*5*3),uv=new Float32Array((NSEG+1)*5*2),idx=[];
  for(let i=0;i<=NSEG;i++)for(let j=0;j<5;j++){uv[(i*5+j)*2]=j/4;uv[(i*5+j)*2+1]=i*.08;if(i<NSEG&&j<4){const a=i*5+j,b=a+5;idx.push(a,b,a+1,a+1,b,b+1);}}
  LGEO.setAttribute('position',new THREE.BufferAttribute(pos,3));LGEO.setAttribute('uv',new THREE.BufferAttribute(uv,2));LGEO.setIndex(idx);}
const VENT=add(W0,new THREE.CircleGeometry(1.6,24),new THREE.MeshBasicMaterial({color:0xffb030,fog:false}),[LX0,HT(LX0,LZ(LX0))+.2,LZ(LX0)]);VENT.rotation.x=-PI/2;VENT.castShadow=false;
const LAVA=new THREE.Mesh(LGEO,LAVM);LAVA.castShadow=false;LAVA.frustumCulled=false;W0.add(LAVA);
let XF=0;   // where the front is
function lavaTo(xf,t){XF=xf;const p=LGEO.attributes.position;for(let i=0;i<=NSEG;i++){const x=lerp(LX0,xf-.3,i/NSEG),w=VLW(x)*(i>NSEG-6?lerp(1,.85,(i-NSEG+6)/6):1);
    let yb=-1e9;for(let j=0;j<9;j++)yb=Math.max(yb,HT(x,LZ(x)+(j/8-.5)*w*1.1));for(let j=0;j<5;j++){const z=LZ(x)+(j/4-.5)*w;p.setXYZ(i*5+j,x,yb+.1+.08*(1-Math.abs(j/2-1)),z);}}
  p.needsUpdate=true;LGEO.computeBoundingSphere();LEV.children.forEach(m=>m.visible=m.ux<xf-.6);LT.offset.set(0,-t*.18);}
// banks: dark crusted levees along both sides of the river
const LEV=G(W0);{const LG=new THREE.DodecahedronGeometry(.2,0),LM=TT(0x221c1a,TX.grime);for(let x=LX0+2;x<24;x+=.7)for(const s of[-1,1]){const z=LZ(x)+s*(VLW(x)/2+.05+rnd()*.15),m=add(LEV,LG,LM,[x,HT(x,z)+.08,z]);m.scale.set(1+rnd(),.5+rnd()*.4,1+rnd()*.6);m.rotation.set(rnd()*3,rnd()*3,0);m.ux=x;}}
// the front: rubble blobs (dark crust) with glowing seams between them
const FRONT=G(W0),FB=[],FG=[];const CRM=TT(0x2b2523,TX.grime),GLM=new THREE.MeshBasicMaterial({color:0xff7a1a,fog:false}),COOL=TT(0x6c6a68,TX.grime);
for(let i=0;i<46;i++){const m=add(FRONT,new THREE.DodecahedronGeometry(.32+rnd()*.22,0),CRM,[0,0,0],new THREE.DodecahedronGeometry(.36+rnd()*.22,0));m.u=[rnd()-.5,rnd(),rnd()];FB.push(m);}
for(let i=0;i<30;i++){const m=add(FRONT,new THREE.SphereGeometry(.09+rnd()*.07,8,6),GLM,[0,0,0]);m.castShadow=false;m.u=[rnd()-.5,rnd(),rnd()];FG.push(m);}
const FL=new THREE.PointLight(0xff6a1a,30,9,1.6);W0.add(FL);
let COOLED=0;
function front(t,xf,cool=0){FRONT.visible=true;COOLED=cool;const w=VLW(xf)+.9;
  FB.forEach((m,i)=>{const[a,b,c]=m.u,x=xf-.15-b*1.3+.12*Math.sin(t*1.3*0+c*9)+.05*Math.sin(t*2+i),z=LZ(xf)+a*w,y=HT(x,z)+.18+(1-b)*.55*(1-Math.abs(a)*1.2)+.04*Math.sin(t*1.7+i);
    m.position.set(x,y,z);m.rotation.set(c*6+t*.15*(1-cool),b*5,a*4);m.material=cool>.5?COOL:CRM;m.scale.setScalar(1+cool*.25);});
  FG.forEach((m,i)=>{const[a,b,c]=m.u,x=xf-.4-b*1.1,z=LZ(xf)+a*(w-.4),y=HT(x,z)+.2+(1-b)*.4;m.position.set(x,y,z);m.visible=cool<.85;m.scale.setScalar((.7+.5*Math.sin(t*3+i*1.7)**2)*(1-cool));});
  FL.position.set(xf-.3,HT(xf,LZ(xf))+1.2,LZ(xf));FL.intensity=30*(1-cool);}
// embers: sparks rising off the river and the front
const EMB=G(W0);for(let i=0;i<60;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffa23a,transparent:true,opacity:.9,depthWrite:false,fog:false}));s.u=[rnd(),rnd(),rnd()];EMB.add(s);}
function embers(t,xf){EMB.visible=true;EMB.children.forEach(s=>{const[a,b,c]=s.u,q=fr(t*.5+a),x=xf-1-b*9,z=LZ(x)+(c-.5)*2+.4*Math.sin(t+a*9);s.position.set(x+.3*q,HT(x,z)+.3+q*2.6,z);s.scale.setScalar(.12*(1-q)+.03);s.material.opacity=(1-q);});}
// heat haze / smoke wisps off the river
const WISP=G(W0);for(let i=0;i<24;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xb0a8a0,transparent:true,opacity:.35,depthWrite:false}));s.u=[rnd(),rnd()];WISP.add(s);}
function wisps(t,xf){WISP.visible=true;WISP.children.forEach(s=>{const q=fr(t*.12+s.u[0]),x=xf-1.5-s.u[1]*16,z=LZ(x);s.position.set(x,HT(x,z)+.6+q*4,z+q*1.5);s.scale.setScalar(1+q*3.5);s.material.opacity=.3*(1-q)*cl(q*5);});}
// ---------- the shortcut: a tongue of fresh black crust across the side path, glowing cracks underneath (shots "shortcut", "step")
const CRK=ctex(512,512,(x,w,h)=>{x.fillStyle='#151110';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=20+rnd()*40;x.fillStyle=`rgb(${v},${v*.9},${v*.85})`;x.fillRect(rnd()*w,rnd()*h,2+rnd()*4,2+rnd()*4);}
  x.lineCap='round';for(let i=0;i<26;i++){let px=rnd()*w,py=rnd()*h;x.beginPath();x.moveTo(px,py);for(let k=0;k<7;k++){px+=(rnd()-.5)*80;py+=(rnd()-.5)*80;x.lineTo(px,py);}
    x.strokeStyle='rgba(255,90,20,.55)';x.lineWidth=9;x.stroke();x.strokeStyle='#ffb43a';x.lineWidth=3;x.stroke();}
  x.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<120;i++){x.beginPath();x.arc(rnd()*w,rnd()*h,3+rnd()*9,0,7);x.fill();}},[1,1]);
const SC={x:10.5,z:-8.6};const SHC=G(W0);{const gm=new THREE.CircleGeometry(2.4,48);gm.rotateX(-PI/2);const p=gm.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)*1.35+SC.x,z=p.getZ(i)+SC.z;p.setXYZ(i,x,HT(x,z)+.07,z);}gm.computeVertexNormals();
  SHC.mat=new THREE.MeshStandardMaterial({map:CRK,emissiveMap:CRK,emissive:0xff6a1a,emissiveIntensity:.5,roughness:.25,metalness:.15});const m=new THREE.Mesh(gm,SHC.mat);m.receiveShadow=true;SHC.add(m);
  for(let i=0;i<14;i++){const a=i/14*2*PI,x=SC.x+Math.cos(a)*2.4*1.35,z=SC.z+Math.sin(a)*2.4;SP(SHC,.18+rnd()*.12,0x1e1a18,[x,HT(x,z)+.04,z],null,.02,[1.4,.5,1]);}}
const SHSM=G(W0);for(let i=0;i<10;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xcfc8c0,transparent:true,opacity:.3,depthWrite:false}));s.u=[rnd(),rnd()];SHSM.add(s);}
// old trail markers on the long way round (cairns)

// ---------- hoses, water arcs and steam at the front (village shots)
const HOSEM=TT(0xc8352a);const HOSES=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),HOSEM);m.castShadow=false;W0.add(m);m.visible=false;return m;});
const WATM=new THREE.MeshBasicMaterial({color:0xdff4ff,transparent:true,opacity:.85});
const DROPS=[0,1,2].map(()=>{const g=G(W0);for(let i=0;i<40;i++){const m=add(g,new THREE.SphereGeometry(.045,6,5),WATM,[0,0,0]);m.castShadow=false;m.u=rnd();}g.visible=false;return g;});
const STM=G(W0);for(let i=0;i<40;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffffff,transparent:true,opacity:.6,depthWrite:false}));s.u=[rnd(),rnd(),rnd()];STM.add(s);}
function spray(t,i,a,b,on=1){// a = nozzle, b = where it lands
  const H=HOSES[i],D=DROPS[i];D.visible=on>0;H.visible=true;
  const reel=new THREE.Vector3(a.x+.4,HT(a.x+.4,a.z-1.8)+.1,a.z-1.8),cv=new THREE.CatmullRomCurve3([reel,new THREE.Vector3(a.x+.3,HT(a.x+.3,a.z-.8)+.08,a.z-.8),new THREE.Vector3(a.x+.15,a.y-.45,a.z-.3),a.clone()]);H.geometry.dispose();H.geometry=new THREE.TubeGeometry(cv,20,.045,6);
  const mid=a.clone().lerp(b,.5);mid.y=Math.max(a.y,b.y)+1.4;const arc=new THREE.QuadraticBezierCurve3(a,mid,b);
  D.children.forEach((m,k)=>{const q=fr(t*1.4+m.u+k/40);m.position.copy(arc.getPoint(q));m.position.x+=.05*Math.sin(k);m.scale.setScalar(1.3-q*.4);});}
function steam(t,xf,amt){STM.visible=amt>0;STM.children.forEach(s=>{const[a,b,c]=s.u,q=fr(t*.35+a),x=xf-.5-b*1.6,z=LZ(xf)+(c-.5)*(VLW(xf)+1);s.position.set(x,HT(x,z)+.5+q*5,z+q*.8);s.scale.setScalar((1.2+q*4)*amt);s.material.opacity=.45*(1-q)*cl(q*6)*Math.min(1,amt);});}
// ---------- cast
const PIP=pup({coat:'#1f8a8a',kerchief:'#f2c230',zip:1,chestPockets:1,belt:'#6b4423',pouch:1,cap:'ball',capC:'#e8532a',goggles:1,hairS:'short',hair:'#6a3a1e',freckles:1,glove:'#8a5a2e',boot:'#6b4423',stitch:1});
const FF1=pup({coat:'#c62828',stripes:'#f4e04a',collar:'point',collarC:'#a81f1f',belt:'#222',cap:'helmet',capC:'#f2c230',must:'#5a3a22',hairS:'short',hair:'#5a3a22',glove:'#2a2a2a',boot:'#1a1a1a'});
const FF2=pup({coat:'#c62828',stripes:'#f4e04a',collar:'point',collarC:'#a81f1f',belt:'#222',cap:'helmet',capC:'#f2c230',hairS:'long',hair:'#e0b24a',lash:1,glove:'#2a2a2a',boot:'#1a1a1a'});
const FSH=pup({coat:'#2f5aa8',knit:1,overalls:'#f2a81e',cap:'beret',capC:'#1d2b4f',beard:'#d9d4c8',must:'#d9d4c8',hairS:'short',hair:'#d9d4c8',glove:'#f2a81e',boot:'#1a1a1a'});
const CAST=[PIP,FF1,FF2,FSH];let PINIT=0;
const onG=(P,x,z,o={})=>pput(P,x,z,{...o,y:HT(x,z)+(o.dy||0)});
const TW=(s,n=0)=>ph(s,n),XC=[];
const SG=(t,a,b)=>ez(cl((t-a)/b-a/b*0+0)),SE=(t,a,b)=>ez(cl((t-a)/(b-a)));
// helper: a camera from p (world) looking at l, both given as functions of u
const CM=(o,t,p0,l0,p1,l1,u,sh=0)=>cam([...p0,...l0],[...p1,...l1],u,t,.008,sh+(o.hit!=null?hit(t,o.a+o.hit):0));
const at=(x,z,dy=0)=>[x,HT(x,z)+dy,z];
// Pip's walk across the slope: from the valley floor (z = LZ) up the side to the ridge path at z = -8.6
const PW=(u)=>[lerp(2.2,3.2,u),lerp(LZ(2.2)-.4,-7.2,u)];
// ---------- shots
// 1 HOOK: from downhill, low: the lava river rolls straight toward the lens; Pip stands in front of it and stares
SH.hook=(t,o)=>{const u=_U(t,o);CM(o,t,at(10,2.2,2.4),at(-6,LZ(-6),.4),at(9,2.0,2.2),at(-6,LZ(-6),.6),ez(u));camera.fov=44;if(_PROBE)return;
  onG(PIP,3.4,LZ(3.4)+1.0);prun(PIP,t,[[o.a,'scared',{eyes:'wide',mouth:.6,look:[-.5,0]}],[TW('him.')+.2,'hold',{eyes:'open',mouth:.2,look:[-.6,.1]}]]);};
// 2 NO RUN: close beside Pip, he turns side-on and starts walking, slow; lava glowing behind him
SH.norun=(t,o)=>{const u=_U(t,o),w=SE(t,TW('walks.'),o.b+1.2),p=PW(w*.18);CM(o,t,at(p[0]+3.4,p[1]+.6,.95),at(p[0]-.6,p[1]-.2,1.05),at(p[0]+3.0,p[1]+.2,.95),at(p[0]-.6,p[1]-.4,1.05),ez(u),hit(t,TW('run.'))*.6);camera.fov=46;if(_PROBE)return;
  onG(PIP,p[0],p[1]);prun(PIP,t,[[o.a,'hold',{eyes:'open',mouth:.1,look:[-.4,0]}],[TW('doesn\'t run.')+.1,'down',{eyes:'smug',look:[.3,0]}],[TW('walks.')-.05,'hips',{walk:1,dir:1,eyes:'smug',look:[.4,0]}]]);};
// 3 SIDEWAYS: crane up and out to the side: Pip walks right across the front of the lava (geometry of the trick)
SH.sideways=(t,o)=>{const u=_U(t,o),w=SE(t,o.a-1.5,o.b+3),p=PW(.18+w*.3);const c=_crv([[p[0]+4.2,HT(p[0],p[1])+1.3,p[1]+5],[p[0]+5.8,HT(p[0],p[1])+4,p[1]+6.5],[p[0]+7,HT(p[0],p[1])+7.5,p[1]+7.5]]),q=ez(u),cp=c.getPointAt(q);
  cam([cp.x,cp.y,cp.z,p[0]-lerp(.4,1.6,q),HT(p[0],p[1])+.5,lerp(p[1],LZ(1),lerp(.05,.35,q))],undefined,0,t,.008);camera.fov=lerp(44,52,q);if(_PROBE)return;
  onG(PIP,p[0],p[1]);prun(PIP,t,[[o.a,'hips',{walk:1,dir:1,eyes:'smug',look:[.4,0]}]]);};
// 4 PURPOSE: punch in to Pip's face, he looks to the lens and grins (hit on "purpose")
SH.purpose=(t,o)=>{const u=_U(t,o),p=PW(.5),tp=TW('purpose.'),pp=pop(t,tp-.15,.3);CM(o,t,at(p[0]+2.3-pp*.5,p[1]+.4,1.2),at(p[0],p[1],1.2),at(p[0]+2.0-pp*.5,p[1]+.35,1.2),at(p[0],p[1],1.22),ez(u),hit(t,tp)*1.2);camera.fov=42;if(_PROBE)return;
  onG(PIP,p[0],p[1]);prun(PIP,t,[[o.a,'hips',{walk:1,dir:1,eyes:'smug',look:[.4,0]}],[tp-.25,'point',{eyes:'smug',smirk:1,look:[0,0]}]]);};
// 5 WORLD: fly over the whole world: summit smoking, the lava river, the village and harbour below; ends near Pip who waves (Meet Pip)
SH.world=(t,o)=>{const u=_U(t,o),q=ez(cl(u/.72)),c=_crv([[-14,36,34],[-4,24,24],[5,14,10],[PW(.62)[0]+5,HT(PW(.62)[0],PW(.62)[1])+2.2,PW(.62)[1]+2.4]]),cp=c.getPointAt(q),L=_crv([[-40,12,0],[-20,6,0],[12,-2,0],[PW(.62)[0],HT(PW(.62)[0],PW(.62)[1])+1.0,PW(.62)[1]]]).getPointAt(q);
  cam([cp.x,cp.y,cp.z,L.x,L.y,L.z],undefined,0,t,.006);camera.fov=lerp(56,44,q);if(_PROBE)return;
  const p=PW(.62);onG(PIP,p[0],p[1]);prun(PIP,t,[[o.a,'hips',{eyes:'open'}],[TW('Meet')-.1,'wave',{eyes:'happy',smile:1,mouth:.6,look:[0,0]}]]);};
// 6 HALFWAY: low from downhill: Pip small on the slope, the lava river behind him up the mountain; slow pull back reveals the size
SH.halfway=(t,o)=>{const u=_U(t,o),p=PW(.62);CM(o,t,at(p[0]+4.2,p[1]+1.2,1.2),[p[0]-1,HT(p[0],p[1])+1.6,p[1]+.3],at(p[0]+8.5,p[1]+2.2,2.4),[p[0]-2,HT(p[0],p[1])+2.4,p[1]+.6],ez(u));camera.fov=46;if(_PROBE)return;
  onG(PIP,p[0],p[1]);prun(PIP,t,[[o.a,'hold',{eyes:'open',sweat:1,mouth:.3,look:[-.6,.2]}]]);};
// 7 SCREAM: Pip panics and points downhill, then a whip down the slope to the village (the instinct: run downhill)
SH.scream=(t,o)=>{const u=_U(t,o),p=PW(.62),w=_whip(cl((t-TW('run downhill!')+.1)/.9));CM(o,t,at(p[0]+2.3,p[1]+.3,1.15),at(p[0],p[1],1.2),at(p[0]+1.4,p[1]+1.4,1.6),at(26,1,-3.8),w,hit(t,TW('screams:'))*.8);camera.fov=lerp(42,40,w);if(_PROBE)return;
  onG(PIP,p[0],p[1]);prun(PIP,t,[[o.a,'scared',{}],[TW('run downhill!')-.05,'point',{eyes:'wide',mouth:.9,look:[.7,-.1]}]]);};
// 8 STEEPEST: high fly-down following the lava river along the valley floor: it always takes the steepest way down
SH.steep=(t,o)=>{_hide(PIP);const u=_U(t,o),q=ez(u),x=lerp(-30,-6,q),c=[x-3,HT(x,LZ(x))+10,LZ(x)+6],L=at(x+9,LZ(x+9),0);cam([...c,...L],undefined,0,t,.006);camera.fov=50;};
// 9 DOWNHILL: Pip runs straight down the valley floor; the lava stays right behind him the whole time (shake on "path")
SH.downhill=(t,o)=>{const u=_U(t,o),x=lerp(4.5,9.5,u),z=LZ(x);CM(o,t,at(x+5.4,z+3.4,1.6),at(x-1.4,z,.9),at(x+5.6,z+3.2,1.7),at(x-1.4,z,.9),0,hit(t,TW('path.'))*1.2);camera.fov=48;if(_PROBE)return;
  onG(PIP,x,z);prun(PIP,t,[[o.a,'scared',{run:1,dir:1,mouth:.8,eyes:'wide'}]]);};
// 10 ACROSS: Pip walks across the slope, out of the valley, up the side; the lava slides past below him (tracking, parallax)
SH.across=(t,o)=>{const u=_U(t,o),p=PW(lerp(.62,1,u));CM(o,t,at(p[0]+3.8,p[1]+2.4,2.4),[p[0]-.3,HT(p[0],p[1])+.7,p[1]+.6],at(p[0]+3.6,p[1]+1.6,2.4),[p[0]-.3,HT(p[0],p[1])+.7,p[1]+.2],ez(u));camera.fov=46;if(_PROBE)return;
  onG(PIP,p[0],p[1]);prun(PIP,t,[[o.a,'hips',{walk:1,dir:1,eyes:'happy',smile:.6,look:[.3,0]}]]);};
// 11 CRAWL: very low beside the front: glowing rubble creeping forward, embers; Pip far up the side ridge (surprise)
SH.crawl=(t,o)=>{const u=_U(t,o);CM(o,t,at(XF+4.2,LZ(XF)+3.8,2.4),at(XF-2.2,LZ(XF),0),at(XF+3.8,LZ(XF)+3.4,2.2),at(XF-2.2,LZ(XF),0),ez(u),hit(t,TW('surprise.'))*.5);camera.fov=46;};
// 12 MAP: Hawaii (events.js)
// 13 SLOW: tracking beside the front, which barely moves; UNDER 1/3 MPH tag
SH.slow=(t,o)=>{const u=_U(t,o);CM(o,t,at(XF+5,LZ(XF)+5,3.4),at(XF-3,LZ(XF),0),at(XF+4.6,LZ(XF)+4.6,3.2),at(XF-3,LZ(XF),0),ez(u));camera.fov=46;};
// 14 THREE: Pip strides along the ridge path, the lava falls behind far below; 3 MPH tag
SH.three=(t,o)=>{const u=_U(t,o),x=lerp(3.4,6.2,u),z=lerp(-7.3,-8.2,u),y=HT(x,z);CM(o,t,[x+2.6,y+1.1,z+2.2],[x-.3,y+1.05,z],[x+2.9,y+1.1,z+1.8],[x+.2,y+1.05,z],ez(u));camera.fov=46;if(_PROBE)return;
  onG(PIP,x,z);prun(PIP,t,[[o.a,'hips',{walk:1,dir:1,eyes:'happy',smile:1,look:[.4,0]}]]);};
// 15 SHORTCUT: Pip stops at the edge of the fresh black crust; the camera skims low over it and pushes into a glowing crack
SH.shortcut=(t,o)=>{const u=_U(t,o),q=SE(t,TW('Fresh'),TW('underneath.')+.4);const c=_crv([[SC.x-3.6,HT(SC.x-3.6,SC.z+2)+1.6,SC.z+2.6],[SC.x-1.6,HT(SC.x-1.6,SC.z+1)+.7,SC.z+1.6],[SC.x-.6,HT(SC.x-.6,SC.z+.4)+.9,SC.z+1.4]]),cp=c.getPointAt(q);
  cam([cp.x,cp.y,cp.z,lerp(SC.x-.8,SC.x+.4,q),HT(SC.x,SC.z)+lerp(1.0,.1,q),lerp(SC.z-.3,SC.z-.2,q)],undefined,0,t,.006);camera.fov=lerp(44,40,q);if(_PROBE)return;
  onG(PIP,SC.x-3.6,SC.z-.7);prun(PIP,t,[[o.a,'hips',{walk:1,dir:1,eyes:'open'}],[o.a+.6,'think',{eyes:'open',look:[.6,-.4]}]]);};
// 16 STEP: the foot hovers over the crust; the cracks flare on "break", Too thin / Too hot punch-ins, Pip sweats
SH.step=(t,o)=>{const u=_U(t,o),tb=TW('break.'),p1=pop(t,TW('Too thin.'),.25),p2=pop(t,TW('Too hot.'),.25),pp=Math.max(p1*.5,p2);
  CM(o,t,at(SC.x-3.0,SC.z+1.6,.9),at(SC.x-3.4,SC.z-.6,.9),at(SC.x-3.1-pp*.0,SC.z+1.25-pp*.6,1.0),at(SC.x-3.4,SC.z-.6,1.0+pp*.15),ez(u),hit(t,tb)*1.0+hit(t,TW('Too hot.'))*.6);camera.fov=lerp(44,40,ez(u));if(_PROBE)return;
  onG(PIP,SC.x-3.4,SC.z-.6);prun(PIP,t,[[o.a,'sneak',{eyes:'open',mouth:.2,look:[.5,-.6]}],[tb,'scared',{sweat:1}],[TW('Too hot.')+.3,'shrug',{eyes:'open',sweat:1,mouth:.3}]]);};
// 17 LONG WAY: crane up: Pip walks round the crust by the cairns (the long way); cheers on "Safe."
SH.longway=(t,o)=>{const u=_U(t,o),w=SE(t,o.a,TW('Safe.')),a=lerp(PI*1.05,PI*1.9,w),x=SC.x+Math.cos(a)*3.9,z=SC.z+Math.sin(a)*3.0;const c=_crv([[SC.x+1,HT(SC.x,SC.z)+2.4,SC.z+5.5],[SC.x+2,HT(SC.x,SC.z)+5.5,SC.z+6],[SC.x+2.6,HT(SC.x,SC.z)+8,SC.z+5.5]]),cp=c.getPointAt(ez(u));
  cam([cp.x,cp.y,cp.z,lerp(SC.x,x,.6),HT(SC.x,SC.z)+.4,lerp(SC.z-1.4,z,.6)],undefined,0,t,.006);camera.fov=50;if(_PROBE)return;
  onG(PIP,x,z);prun(PIP,t,t<TW('Safe.')-.1?[[o.a,'hips',{walk:1,dir:1,eyes:'open',look:[.3,0]}]]:[[TW('Safe.')-.1,'cheer',{eyes:'happy',smile:1,mouth:.8}]]);};
// 18 VILLAGE: fly down the valley after the lava toward the village and the harbour (it is heading for it)
SH.village=(t,o)=>{const u=_U(t,o),q=ez(u),c=_crv([[12,6,6],[18,2.5,6.5],[23,-2.8,5.2]]),cp=c.getPointAt(q),L=[lerp(26,30,q),-4.6,lerp(-1,-.5,q)];cam([cp.x,cp.y,cp.z,...L],undefined,0,t,.006);camera.fov=50;};
// 19 HOSES: villagers in fire gear spray sea water onto the front; steam bursts (the fisherman runs the pump on the quay)
SH.hoses=(t,o)=>{const u=_U(t,o);CM(o,t,at(25.3,4.0,1.6),at(21.6,LZ(21)+.8,.6),at(24.9,3.6,1.5),at(21.4,LZ(21)+.8,.8),ez(u),hit(t,TW('spray'))*.6);camera.fov=48;if(_PROBE)return;
  onG(FF1,23.0,2.6);prun(FF1,t,[[o.a,'hold',{eyes:'angry',mouth:.3,look:[-.6,0]}]]);onG(FF2,23.6,-1.4);prun(FF2,t,[[o.a,'hold',{eyes:'angry',mouth:.5,look:[-.6,0]}]],{ph:1});
  onG(FSH,24.6,-3.4);prun(FSH,t,[[o.a,'point',{eyes:'open',mouth:.6,look:[-.6,0]}],[TW('spray')+.3,'cheer',{eyes:'happy',smile:1,mouth:.7}]]);};
// 20 MAP: Iceland (events.js)
// 21 TONNES: wide crane over the village edge: three hoses, a boat pumping from the harbour, steam towering
SH.tonnes=(t,o)=>{const u=_U(t,o),c=_crv([[28.5,-1,1.5],[29.5,2.5,2.5],[30.5,6,3.2]]),cp=c.getPointAt(ez(u));cam([cp.x,cp.y,cp.z,21.5,-3.2,0],undefined,0,t,.006);camera.fov=lerp(46,52,ez(u));if(_PROBE)return;
  onG(FF1,23.0,2.6);prun(FF1,t,[[o.a,'hold',{eyes:'angry',mouth:.3}]]);onG(FF2,23.6,-1.4);prun(FF2,t,[[o.a,'hold',{eyes:'angry',mouth:.5}]],{ph:1});onG(FSH,24.6,-3.4);prun(FSH,t,[[o.a,'cheer',{eyes:'happy',smile:1,mouth:.7}]]);};
// 22 WALL: sunset; the front has cooled into a grey wall, steam thinning; the villagers cheer, boats safe in the harbour; push to the harbour on "saved"
SH.wall=(t,o)=>{const u=_U(t,o),ts=TW('saved.');CM(o,t,at(17.2,6.8,2.4),at(21.4,0,.4),at(17.0,7.2,3.4),at(30,0,-1.6),SE(t,TW('harbor')-.4,ts+.5),hit(t,ts)*.5);camera.fov=48;if(_PROBE)return;
  onG(FF1,23.0,2.6);prun(FF1,t,[[o.a,'hold',{eyes:'open'}],[ts-.4,'cheer',{eyes:'happy',smile:1,mouth:.8}]]);onG(FF2,23.6,-1.4);prun(FF2,t,[[o.a,'hold',{eyes:'open'}],[ts-.3,'clap',{eyes:'happy',smile:1,mouth:.8}]],{ph:1});onG(FSH,24.6,-3.4);prun(FSH,t,[[o.a,'cheer',{eyes:'happy',smile:1,mouth:.7}]]);};
// 23 FINAL: sunset on the ridge path: Pip above the valley, the cooled lava river behind him (the hook's view), turns to the viewer
SH.final=(t,o)=>{const u=_U(t,o),x=16.2,z=-9.4,y=HT(x,z);CM(o,t,[x+2.8,y+1.2,z+1.9],[x-.7,y+.9,z-.3],[x+2.3,y+1.15,z+1.5],[x-.6,y+.95,z-.3],ez(u));camera.fov=44;if(_PROBE)return;
  onG(PIP,x,z);prun(PIP,t,[[o.a,'hips',{eyes:'happy',smile:1,look:[-.5,0]}],[TW('He beat')-.1,'point',{eyes:'smug',smirk:1,look:[-.6,.1]}],[TW('Would you')-.05,'offer',{eyes:'happy',smile:1,mouth:.6,look:[0,0]}]]);};
// ---------- shot list, timed to the voice
if(EVMAPD&&EVMAPD.world)EVMAPD.world.forEach(c=>{if(c.r)c.r=c.r.filter(r=>!r.some((q,i)=>i&&Math.abs(q[0]-r[i-1][0])>60));});
const HAW={ring:[[-155.85,20.27],[-155.2,20.15],[-154.8,19.52],[-155.1,19.3],[-155.6,18.92],[-155.92,19.08],[-156.05,19.75]]};
const SL0=[
 [0,'hook',{cut:1}],
 [TW('He doesn\'t'),'norun',{cut:1}],
 [TW('Slowly.'),'sideways',{cut:1}],
 [TW('But he\'s'),'purpose',{cut:1}],
 [TW('Could you'),'world',{cut:1}],
 [TW('Pip is'),'halfway',{cut:1}],
 [TW('Everything'),'scream',{cut:1}],
 [TW('But lava'),'steep',{cut:1}],
 [TW('Run downhill,',1),'downhill',{cut:1}],
 [TW('So Pip'),'across',{cut:1}],
 [TW('And here\'s'),'crawl',{cut:1}],
 [TW('Many lava'),'map',{place:HAW,pin:[-155.3,19.5],c0:[-150,24],label:'HAWAII',tp:.9,cut:1}],
 [TW('crawl'),'slow',{cut:1}],
 [TW('Pip walks at'),'three',{cut:1}],
 [TW('But then,'),'shortcut',{cut:1}],
 [TW('One step,'),'step',{cut:1}],
 [TW('Pip takes'),'longway',{cut:1}],
 [TW('But the lava is'),'village',{cut:1}],
 [TW('So the villagers'),'hoses',{cut:1}],
 [TW('In 1973,'),'map',{place:null,pin:[-20.27,63.43],c0:[-10,56],label:'ICELAND',tp:.9,cut:1}],
 [TW('Six million'),'tonnes',{cut:1}],
 [TW('The lava cooled'),'wall',{cut:1}],
 [TW('Pip didn\'t'),'final',{cut:1}],
];
const FIN0=words[words.length-1].e+.9;
const LIST=SL0.map((r,i)=>[r[0],i+1<SL0.length?SL0[i+1][0]:FIN0,r[1],r[2]]);
LIST.forEach((s,i)=>{if(i)S['s'+i]=s[0];});
{const ic=EVMAPD&&EVMAPD.world.find(c=>c.n==='Iceland');LIST[19][3].place=ic?{rings:ic.r}:{ring:[[-24,63.4],[-13.5,63.4],[-13.5,66.5],[-24,66.5]]};}
// labels: three small tags
label('UNDER 1/3 MPH',50,27,84,TW('crawl')+.1,TW('Pip walks at')-.1,'badge',-3);
label('3 MPH',50,27,110,TW('three.')-.1,TW('But then,')-.1,'gbadge',-3);
label('1973',50,24,120,TW('1973,')+.2,TW('Six million')+1.6,'badge',-3);
XC.push([TW('He doesn\'t')+.1,'thud'],[TW('purpose.'),'sparkle'],[TW('path.'),'thud'],[TW('break.'),'thud'],[TW('Too hot.'),'thud'],[TW('Safe.'),'ding'],[TW('spray')+.1,'splash'],[TW('saved.'),'ding'],[TW('Six million')+.2,'splash']);
// lava front position per shot (x of the front); the river grows downhill over the story
function frontX(name,t,a,b){const u=cl((t-a)/(b-a));
  switch(name){case 'hook':return lerp(-1.6,-1.1,u);case 'norun':return lerp(-1.1,-.85,u);case 'sideways':return lerp(-.85,-.2,u);case 'purpose':return -.1;case 'world':return 0;case 'halfway':return lerp(.1,.5,u);
    case 'scream':return .6;case 'steep':return .9;case 'downhill':return lerp(3.6,8.6,u);case 'across':return lerp(1.2,2.8,u);case 'crawl':return lerp(3.2,3.45,u);case 'slow':return lerp(3.5,3.7,u);
    case 'three':return lerp(3.8,4.2,u);case 'shortcut':case 'step':case 'longway':return 5;case 'village':return lerp(12,17,u);case 'hoses':return lerp(19.6,20,u);case 'tonnes':return 20.1;case 'wall':case 'final':return 20.2;}return 0;}
// ---------- props per shot
function props(t,name,s){const a=s[0],b=s[1];HOSES.forEach(h=>h.visible=false);DROPS.forEach(d=>d.visible=false);STM.visible=false;SHSM.visible=false;
  const xf=frontX(name,t,a,b);lavaTo(xf,t);const late=name==='wall'||name==='final',cool=name==='wall'?SE(t,a,TW('saved.')):late?1:0;front(t,xf,cool);
  embers(t,cool>.5?-99:xf);wisps(t,xf);plume(t);
  LAVM.color.setScalar(late?lerp(1,.75,cool):1);SHC.mat.emissiveIntensity=.5;
  if(name==='step'){const tb=TW('break.');SHC.mat.emissiveIntensity=.5+1.8*Math.exp(-Math.max(0,t-tb)*2)*(t>tb)+1.2*Math.exp(-Math.max(0,t-TW('Too hot.'))*2)*(t>TW('Too hot.'));}
  if(name==='shortcut'||name==='step'||name==='longway'){SHSM.visible=true;SHSM.children.forEach(sp=>{const q=fr(t*.2+sp.u[0]),x=SC.x-1.6+sp.u[1]*3.2;sp.position.set(x,HT(x,SC.z)+.2+q*1.8,SC.z+(sp.u[0]-.5)*3);sp.scale.setScalar(.5+q*1.6);sp.material.opacity=.3*(1-q);});}
  if(name==='hoses'||name==='tonnes'||(name==='wall'&&cool<1)){const on=name==='wall'?1-cool:1;
    const tgt=k2=>new THREE.Vector3(xf-.5,HT(xf-.5,LZ(xf)+k2)+.4,LZ(xf)+k2);
    if(t>=a+.2||name!=='hoses'){spray(t,0,new THREE.Vector3(22.55,HT(23,2.6)+.95,2.45),tgt(.6),on);spray(t,1,new THREE.Vector3(23.15,HT(23.6,-1.4)+.95,-1.55),tgt(-.6),on);if(name!=='hoses'||t>TW('spray'))spray(t,2,new THREE.Vector3(24.15,HT(24.6,-3.4)+.9,-3.55),tgt(-1.2),on);}
    steam(t,xf,name==='hoses'?SE(t,a+.3,TW('spray')+.4):name==='wall'?1-cool*.7:.9);}
  if(late)steam(t,xf,.35);
  BOATS.forEach((g,i)=>{g.position.y=SL-.05+.05*Math.sin(t*1.2+i);g.rotation.z=.03*Math.sin(t+i*2);});}
// ---------- per frame
function update(t){
  if(!PINIT){both(CAST.map(p=>p.g));both([FRONT,SHC]);PINIT=1;}
  const s=LIST[_si(t,LIST)],name=s[2],dusk=t>=TW('The lava cooled')-.01;
  env(dusk?'dusk':'day');if(dusk){scene.fog=new THREE.Fog(0xe0a080,30,130);sun.position.set(9,2.4,6);sun.intensity=2.2;sun.color.set(0xff9a5a);hemi.intensity=.75;hemi.color.set(0xffc0a0);hemi.groundColor.set(0x6a4a5a);}
  else{scene.fog=FOG;FOG.near=34;FOG.far=150;}
  KS.update(t);LIB.wave(t);LIB.seaTcold.offset.set(t*.01,t*.006);BLUR=1.0;CAPY=70;
  SHOTS(t,LIST,{cast:CAST,mb:.5});
  props(t,name,s);
  CAST.forEach(P=>{if(P.g.visible){const c=P.g.position;P.g.rotation.y=Math.atan2(camera.position.x-c.x,camera.position.z-c.z);}});
  W0.visible=KS.visible=name!=='map';
  camera.updateProjectionMatrix();
  caption(t);labels(t);
}
window.DBG={LIST,camera,HT,LZ,PIP,LAVA,LGEO};
