// Ships over land (Dec 11): in 1453 the sultan's fleet could not pass the chain across the Golden Horn, so 70 ships were
// hauled on carts along an oiled wooden road over the land and launched behind the chain (Britannica; World History Encyclopedia).
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/shots.js work/events.js work/sets.js stories/ships-over-land.js
// One world: a grassy ridge (top at the origin) with the Bosporus on the left (-x) and the Golden Horn on the right (+x),
// the oiled road runs over the ridge at z=ZR, the chain crosses the Golden Horn's mouth at z=ZC, the walled city stands on the far bank.
// Direction notes: stories/ships-over-land.direction.md
const people=[],pets=[];const dust=G(scene);
const {B,C,S:SP,TT,N,T:TX,tx,rod,O}=LIB.H;
const SL=-2.5,ZR=-3.2,ZC=16;
const sst=(a,b,x)=>{const u=cl((x-a)/(b-a));return u*u*(3-2*u);};
function HT(x,z){const tp=1-sst(8,20,z),r=-2.85+2.85*Math.exp(-((x/6.8)**2))*tp-1.9*sst(9.4,15,Math.abs(x)),bank=-2.85+3.0*sst(21,25,x)*(1-sst(14,22,z)),asia=-2.85+2.6*sst(-30,-38,x);return Math.max(r,bank,asia);}
const HR=x=>HT(x,ZR);
const W0=G(scene);
// ---------- sky, far hills, clouds, sun from the kit; its flat ground is replaced by the terrain below
const KS=KIT.set({ground:'grass',hills:'green',far:null,nopeb:1,blades:'cobble',scatter:{grass:0,flowers:0,rocks:0,bushes:0}});
KS.children[0].visible=false;
// ---------- terrain (vertex coloured: grass, sandy shore, sea floor)
const GTEX=ctex(256,256,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=200+Math.floor(rnd()*55);x.fillStyle=`rgba(${v-30},${v},${v-60},.35)`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*3,2+rnd()*5);}
  for(let i=0;i<120;i++){x.fillStyle='rgba(60,90,30,.18)';x.beginPath();x.arc(rnd()*w,rnd()*h,2+rnd()*6,0,7);x.fill();}},[60,52]);
{const gm=new THREE.PlaneGeometry(170,150,340,300);gm.rotateX(-PI/2);gm.translate(5,0,-30);const p=gm.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color(),cG=[new THREE.Color(0x86bf4e),new THREE.Color(0x74ad3e),new THREE.Color(0x9ccc5c),new THREE.Color(0x6a9f38)],cS=new THREE.Color(0xe8d49c),cU=new THREE.Color(0xb59a62),cP=new THREE.Color(0xd9caa4);
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=HT(x,z);p.setY(i,h);const n=.5+.5*Math.sin(x*.37+Math.sin(z*.21)*2)*Math.sin(z*.29-x*.13);
    if(h<SL-.12)c.copy(cU);else if(h<SL+.28)c.copy(cS).lerp(cG[0],cl((h-SL-.12)/.16)*.5);else{c.copy(cG[Math.floor(n*3.99)]).lerp(cG[(Math.floor(n*3.99)+1)%4],fr(n*4)*.5);if(x>23&&z<14)c.lerp(cP,.55);}
    c.toArray(col,i*3);}
  gm.setAttribute('color',new THREE.BufferAttribute(col,3));gm.computeVertexNormals();const m=new THREE.Mesh(gm,new THREE.MeshLambertMaterial({vertexColors:true,map:GTEX}));m.receiveShadow=true;W0.add(m);}
function fr(x){return x-Math.floor(x);}
// grass blades on the ridge (short where people stand and on the road)
{const n=26000,bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0],3));bg.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));
  const im=new THREE.InstancedMesh(bg,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),n),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),cc=new THREE.Color(),pal=[0x8fca4a,0x7ab83e,0xa6d95a,0x6aa636,0xb9e06a];let k=0;
  for(let i=0;i<n*3&&k<n;i++){const x=(rnd()-.5)*19,z=-15+rnd()*23,h=HT(x,z);if(h<SL+.35||Math.abs(z-ZR)<.75)continue;const act=Math.abs(x)<3.2&&z>-2.2&&z<2.2,hh=act?.05+rnd()*.06:.08+rnd()*.18;
    e.set((rnd()-.5)*.5,rnd()*PI,(rnd()-.5)*.5);q.setFromEuler(e);m.compose(new THREE.Vector3(x,h,z),q,new THREE.Vector3(.02+rnd()*.02,hh,1));im.setMatrixAt(k,m);im.setColorAt(k,cc.set(pal[Math.floor(rnd()*5)]).multiplyScalar(.85+.3*rnd()));k++;}
  im.count=k;im.receiveShadow=true;im.castShadow=false;im.frustumCulled=false;W0.add(im);}
// wildflowers + rocks on the slopes
for(let i=0;i<260;i++){const x=(rnd()-.5)*18,z=-14+rnd()*15.5,h=HT(x,z);if(h<SL+.4||Math.abs(z-ZR)<1||(Math.abs(x)<2.6&&Math.abs(z)<2))continue;const f=add(W0,new THREE.SphereGeometry(.03+rnd()*.02,6,5),new THREE.MeshBasicMaterial({color:[0xfff3a0,0xffffff,0xffb3c7,0xe53935][Math.floor(rnd()*4)]}),[x,h+.1+rnd()*.08,z]);f.castShadow=false;}
for(let i=0;i<40;i++){const x=(rnd()-.5)*19,z=-14+rnd()*22,h=HT(x,z);if(Math.abs(z-ZR)<1.2||(Math.abs(x)<3&&Math.abs(z)<2.5)||h<SL)continue;const r=KIT.prop.rock(W0,{s:.2+rnd()*.35});r.position.set(x,h,z);}
// cypress and pine trees on the ridge behind the road and on the far bank
const cyp=(P,x,z,s=1)=>{const g=G(P,[x,HT(x,z),z]);C(g,.05*s,.07*s,.5*s,0x5a3a22,[0,.25*s,0],TX.grain);const cn=add(g,new THREE.SphereGeometry(.42*s,14,12),TT(0x2f5a2a,TX.grime),[0,1.55*s,0],new THREE.SphereGeometry(.42*s+.03,14,12));cn.scale.set(1,3.1,1);return g;};
for(const[x,z,s]of[[-5.5,-7.5,1.2],[-3.8,-9,1],[-1.2,-8.2,1.3],[1.6,-9.4,1.1],[3.9,-7.8,1.25],[6.2,-9.2,1],[-7.2,-10,1.1],[.4,-12,1.3],[-3,-12.5,1.2],[5,-12.6,1.3],[2.8,-6.4,.9],[-6.8,-6.2,.9]])cyp(W0,x,z,s);
for(const[x,z]of[[-4.6,-10.8],[2.4,-11],[6.8,-11.5],[-1.9,-13.6]]){const t=KIT.tree.round(W0);t.position.set(x,HT(x,z),z);t.scale.setScalar(1.1);}
// ---------- water: one sea plane (Bosporus, Golden Horn and the open sea), slowly drifting
const SEAP=LIB.sea(W0,320,260,[0,SL,-30]);
// ---------- the oiled road: two glossy rails on sleepers, from the Bosporus over the ridge to the Golden Horn
const OILM=new THREE.MeshStandardMaterial({color:0x6b4422,roughness:.18,metalness:.05});
const RD=G(W0),TIES=[];{const pts=[];for(let x=-19;x<=19.01;x+=.25)pts.push(new THREE.Vector3(x,HR(x)+.12,0));
  for(const z of[-.42,.42]){const cv=new THREE.CatmullRomCurve3(pts.map(v=>v.clone().setZ(ZR+z)));add(RD,new THREE.TubeGeometry(cv,600,.055,8),OILM,[0,0,0],new THREE.TubeGeometry(cv,600,.072,8));}
  for(let x=-18.8;x<=18.8;x+=.42){const s=(HR(x+.05)-HR(x-.05))/.1,tb=B(RD,.16,.06,1.2,0x9a6a3a,[x,HR(x)+.04,ZR],TX.plank);tb.rotation.z=Math.atan(s);tb.ux=x;TIES.push(tb);}}
// oil: amber sheen spreading along the rails (shot "oil"), and a tipped bucket
const SHEEN=[-.42,.42].map(z=>{const m=add(W0,new THREE.BoxGeometry(1,.012,.15),new THREE.MeshStandardMaterial({color:0xd9a23a,roughness:.05,metalness:.2,transparent:true,opacity:.85}),[0,0,ZR+z]);m.castShadow=false;return m;});
const BUCK=G(W0);{LA0(BUCK);}
function LA0(g){const b=C(g,.16,.12,.3,0x8a5a2e,[0,.15,0],TX.plank);TO0(g,.16,.018,0x3a3d44,[0,.27,0]);TO0(g,.135,.018,0x3a3d44,[0,.05,0]);const oil=add(g,new THREE.CircleGeometry(.14,16),new THREE.MeshStandardMaterial({color:0x8a5a14,roughness:.1}),[0,.29,0]);oil.rotation.x=-PI/2;}
function TO0(g,r,t,c,p){const m=add(g,new THREE.TorusGeometry(r,t,6,20),TT(c),p);m.rotation.x=PI/2;return m;}
const STREAM=add(W0,new THREE.CylinderGeometry(.018,.03,1,8),new THREE.MeshStandardMaterial({color:0xb07a1e,roughness:.1,transparent:true,opacity:.9}),[0,0,0]);STREAM.castShadow=false;
// ---------- carts + ships. A ship sits on a long sledge-cart with ten spoked wheels running on the rails.
const SHIPS=[];
function mkShip(i){const g=G(W0),cart=G(g);B(cart,5.3,.16,1.12,0x7a4f2a,[0,.38,0],TX.plank);for(const z of[-.42,.42])B(cart,5.3,.12,.12,0x5a3a1e,[0,.27,z],TX.grain);
  for(const x of[-1.7,0,1.7]){B(cart,.2,.36,1.12,0x6a4424,[x,.6,0],TX.grain);}
  const wh=[];for(const x of[-2.2,-1.1,0,1.1,2.2])for(const z of[-.42,.42]){const sp=G(cart,[x,.21,z+(z>0?.08:-.08)]);const r=C(sp,.21,.21,.07,0x5a3a1e,[0,0,0],TX.grain,O,16);r.rotation.x=PI/2;
    for(let k=0;k<4;k++){const s=B(sp,.36,.035,.075,0x2a1a10,[0,0,0],null,0);s.rotation.z=k*PI/4;}C(sp,.05,.05,.1,0x3a3d44,[0,0,0],TX.metal,O,10).rotation.x=PI/2;wh.push(sp);}
  const gal=LIB.galleon(g,0,0,{s:1.15,merchant:1,plain:1,col:[0x8a5530,0x7a4a2a,0x9a6236,0x6e4426][i%4],sail:'#f4e6c4',flag:'#c8352a'});gal.position.y=.8;B(cart,4.4,.34,.72,0x5a3a1e,[0,.62,0],TX.grain);
  g.cart=cart;g.gal=gal;g.wh=wh;g.rotation.order='ZYX';SHIPS.push(g);g.visible=false;return g;}
for(let i=0;i<4;i++)mkShip(i);
// place a ship on the road: centre xc; the cart rests on the rails (lowest pose that clears every point), pitched with the slope
function onRoad(g,xc,o={}){const L=2.4,th=Math.atan((HR(xc+L)-HR(xc-L))/(2*L)),tn=Math.tan(th);let y=-1e9;for(let s=-L;s<=L+.01;s+=.2)y=Math.max(y,HR(xc+s)+.12-s*tn);
  g.visible=true;g.cart.visible=o.cart!==false;g.position.set(xc,y+(o.dy||0),o.z??ZR);g.rotation.set(0,o.ry||0,th+(o.tilt||0));g.wh.forEach(w=>w.rotation.z=-xc/.21);g.th=th;return g;}
// bow tow point of a ship in world space
const bowP=g=>{g.updateMatrixWorld(true);return new THREE.Vector3(2.95,1.25,0).applyMatrix4(g.matrixWorld);};
// ---------- oxen: three yoked pairs, ropes to the bow
const OX=[],YOKE=[],ROPE=[];const ROPEM=TT(0xc9a35e);
for(let i=0;i<6;i++){const a=KIT.animal('bull',{col:0x8a5a34,legC:0x7a4a2a,pc:0x5a3a20,pattern:'plain',size:1});a.g.rotation.order='YXZ';W0.add(a.g);a.g.visible=false;OX.push(a);}
for(let i=0;i<3;i++){const y=G(W0);B(y,.14,.14,1.45,0x6a4424,[0,0,0],TX.grain);YOKE.push(y);y.visible=false;}
for(let i=0;i<3;i++){const r=add(W0,new THREE.CylinderGeometry(.028,.028,1,6),ROPEM,[0,0,0],new THREE.CylinderGeometry(.04,.04,1,6));r.visible=false;ROPE.push(r);}
const _up=new THREE.Vector3(0,1,0);
function rope(m,a,b){const d=b.clone().sub(a),l=d.length();m.visible=true;m.position.copy(a).add(b).multiplyScalar(.5);m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(_up,d.normalize());}
// oxen walking ahead of ship g (or standing at xh when no ship), lean = pulling lean (0..1)
function team(g,t,o={}){const xs=g?g.position.x:o.xh,walk=o.walk??1,ln=o.lean??0;let prev=g?bowP(g):null;
  for(let r=0;r<3;r++){const xp=xs+(o.gap0??4.7)+2.15*r,th=Math.atan((HR(xp+.6)-HR(xp-.6))/1.2),yb=HR(xp);
    for(let s=0;s<2;s++){const A=OX[r*2+s],z=ZR+(s?.56:-.56);KIT.bset(A,xp,z,PI/2,{walk,ph:t*5.2+r*1.3+s*2.1,y:HR(xp)+.02});A.g.rotation.x=-th-.18*ln;}
    const Y=YOKE[r];Y.visible=true;Y.position.set(xp+.55,yb+.95-.08*ln,ZR);Y.rotation.z=th;
    const yp=new THREE.Vector3(xp+.45,yb+.95-.08*ln,ZR);if(prev&&o.rope!==false)rope(ROPE[r],prev,yp);prev=new THREE.Vector3(xp+.55,yb+.95-.08*ln,ZR);}}
// ---------- splash + drips
const FXM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9});
const SPL=G(W0);for(let i=0;i<70;i++){const m=add(SPL,new THREE.SphereGeometry(.07+rnd()*.06,6,5),FXM,[0,0,0]);m.castShadow=false;m.u=[rnd(),rnd(),rnd()];}
const RINGS=[0,1,2].map(()=>{const m=add(W0,new THREE.RingGeometry(.85,1,48),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,side:THREE.DoubleSide}),[0,0,0]);m.rotation.x=-PI/2;m.castShadow=false;m.visible=false;return m;});
function splash(t,t0,p,sc=1){const s=t-t0;SPL.visible=s>=0&&s<1.6;RINGS.forEach((r,i)=>{const q=(s-i*.22)/1.4;r.visible=q>0&&q<1;r.position.set(p.x,SL+.02,p.z);r.scale.setScalar(sc*(.6+5*ez(q)));r.material.opacity=.85*(1-q);});
  if(!SPL.visible)return;SPL.children.forEach((m,i)=>{const[a,b,c]=m.u,an=a*2*PI,sp=(.8+b*2.2)*sc,vy=(1.6+c*3.2)*sc,x=p.x+Math.cos(an)*(.9*sc+sp*s),z=p.z+Math.sin(an)*(.5*sc+sp*s*.6),y=SL+vy*s-4.9*s*s;
    m.position.set(x,Math.max(SL,y),z);m.scale.setScalar(y<SL?.01:(1-s/1.6)*1.6*Math.sqrt(sc));});
  const cq=cl(s/1.1);CROWN.visible=cq<1;CROWN.position.set(p.x,SL,p.z);CROWN.scale.set(sc*(1+1.6*ez(cq)),sc*1.6*Math.sin(PI*Math.min(1,cq*1.3)),sc*(1+1.6*ez(cq)));CROWN.material.opacity=.8*(1-cq);}
const CROWN=add(W0,new THREE.CylinderGeometry(1,.7,1,32,1,true).translate(0,.5,0),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}),[0,0,0]);CROWN.castShadow=false;CROWN.visible=false;
const DRIP=G(W0);for(let i=0;i<22;i++){const m=add(DRIP,new THREE.SphereGeometry(.03,6,5),new THREE.MeshBasicMaterial({color:0x9fd8ff,transparent:true,opacity:.75}),[0,0,0]);m.castShadow=false;m.u=[rnd(),rnd()];}
function drips(t,g){DRIP.visible=true;g.updateMatrixWorld(true);DRIP.children.forEach(m=>{const q=fr(t*.9+m.u[0]),lp=new THREE.Vector3(-2.3+4.6*m.u[1],.75,(m.u[0]>.5?.62:-.62)).applyMatrix4(g.matrixWorld);m.position.set(lp.x,lp.y-4.9*q*q*.6,lp.z);m.visible=m.position.y>SL;});}
// dust puffs behind the wheels
const PUFF=G(W0);for(let i=0;i<18;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xd8c49a,transparent:true,opacity:.5,depthWrite:false}));s.u=[rnd(),rnd()];PUFF.add(s);}
function puffs(t,g){PUFF.visible=true;PUFF.children.forEach(s=>{const q=fr(t*.7+s.u[0]),x=g.position.x-2.6-q*1.2+s.u[1]*5,y=HR(x)+.15+q*.6;s.position.set(x,y,ZR+(s.u[1]-.5)*1.4);s.scale.setScalar(.2+q*.5);s.material.opacity=.28*(1-q);});}
// ---------- the chain: floating logs linked by iron chain, tower to tower across the Golden Horn's mouth
const CH=G(W0),LOGS=[],LINKS=[];const IRON=TT(0x6a707a,TX.metal);
const CX0=6.4,CX1=23.0;{const n=16;for(let i=0;i<n;i++){const x=CX0+.9+(CX1-CX0-1.8)*i/(n-1),lg=G(CH,[x,SL+.05,ZC]);const c=C(lg,.14,.14,.7,0x7a4a24,[0,0,0],TX.grain,O,12);c.rotation.z=PI/2;
    for(const e of[-.3,.3])C(lg,.155,.155,.06,0x2c2f36,[e,0,0],TX.metal,O,12).rotation.z=PI/2;lg.ph=i*.7;LOGS.push(lg);}
  // links between logs and up to the towers: each link a flat oval torus, alternating 90 degrees
  const LG=new THREE.TorusGeometry(.15,.05,8,16);LG.scale(1.45,1,1);const LGO=new THREE.TorusGeometry(.15,.068,8,16);LGO.scale(1.45,1,1);
  for(let i=0;i<220;i++){const m=add(CH,LG,IRON,[0,0,0],LGO);m.castShadow=true;LINKS.push(m);}}
function chainPose(t,kick=0,kx=14){// kick: a shove at x=kx that ripples along the chain
  const pts=[[CX0-.3,SL+1.6]];LOGS.forEach((l,i)=>{const d=Math.abs(l.position.x-kx),w=kick*Math.exp(-d*d/8);l.position.y=SL+.05+.05*Math.sin(t*1.6+l.ph)+.12*w;l.position.z=ZC-.55*w;l.rotation.x=.08*Math.sin(t*1.3+l.ph);pts.push([l.position.x,l.position.y,l.position.z]);});
  pts.push([CX1+.3,SL+1.6]);
  // links run along the polyline: towers -> log ends -> logs (between logs only; logs carry their own end caps)
  // one continuous chain: down from each tower, then laid along the tops of the floating logs, dipping to the water between them
  const yAt=x=>{if(x<CX0+.55)return lerp(SL+1.6,LOGS[0].position.y+.17,ez(cl((x-CX0+.3)/.85)));if(x>CX1-.55)return lerp(LOGS[LOGS.length-1].position.y+.17,SL+1.6,ez(cl((x-CX1+.55)/.85)));
    let best=LOGS[0],bd=1e9;for(const l of LOGS){const d=Math.abs(l.position.x-x);if(d<bd){bd=d;best=l;}}return best.position.y+(bd<.36?.17:.17-.1*Math.sin(PI*cl((bd-.36)/.14+.0)));};
  const zAt=x=>{let best=LOGS[0],bd=1e9;for(const l of LOGS){const d=Math.abs(l.position.x-x);if(d<bd){bd=d;best=l;}}return best.position.z;};
  let k=0;const st=.34,n=Math.floor((CX1-CX0+.6)/st);for(let j=0;j<n&&k<LINKS.length;j++){const x=CX0-.3+(j+.5)*st,a=new THREE.Vector3(x-.1,yAt(x-.1),zAt(x)),b=new THREE.Vector3(x+.1,yAt(x+.1),zAt(x)),m=LINKS[k++];
    m.visible=true;m.position.set(x,yAt(x),zAt(x));m.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),b.sub(a).normalize());m.rotateX(j%2?PI/2:0);}
  for(;k<LINKS.length;k++)LINKS[k].visible=false;}
// ---------- the city: sea walls with red brick bands, towers, chain towers, houses, the great dome
const STONE=tx(256,256,(x,w,h)=>{x.fillStyle='#efe4cc';x.fillRect(0,0,w,h);for(let r=0;r<12;r++){const y=r*22,brick=r%4===3;for(let q=-1;q<6;q++){const v=.8+rnd()*.2,o=(r%2)*24;x.fillStyle=brick?`rgb(${Math.round(190*v)},${Math.round(92*v)},${Math.round(70*v)})`:`rgb(${Math.round(240*v)},${Math.round(228*v)},${Math.round(200*v)})`;x.fillRect(q*48+o+2,y+2,44,brick?9:18);if(brick)x.fillRect(q*48+o+2,y+12,44,8);}}
  x.fillStyle='rgba(90,70,50,.12)';for(let i=0;i<200;i++)x.fillRect(rnd()*w,rnd()*h,2,2);},[1,1]);
const CITY=G(W0);const stoneM=(r)=>{const t=STONE.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...r);return TT(0xffffff,t);};
function crenels(P,x0,x1,y,z,along='z',th=.9){const n=Math.floor(Math.abs(x1-x0)/.55);for(let i=0;i<n;i+=2){const u=x0+(x1-x0)*(i+.5)/n;along==='z'?B(P,th,.32,.28,0xe9dcc0,[z,y+.16,u],TX.grime):B(P,.28,.32,th,0xe9dcc0,[u,y+.16,z],TX.grime);}}
function tower(P,x,z,h,w=1.9,round=0){const g=G(P,[x,SL-.4,z]);if(round){const c=add(g,new THREE.CylinderGeometry(w*.55,w*.62,h,24),stoneM([3,2]),[0,h/2,0],new THREE.CylinderGeometry(w*.55+.03,w*.62+.03,h+.06,24));
    for(let i=0;i<12;i+=1)if(i%2===0){const a=i/12*2*PI;B(g,.3,.34,.3,0xe9dcc0,[Math.cos(a)*w*.5,h+.17,Math.sin(a)*w*.5],TX.grime);}C(g,w*.42,w*.42,.08,0x8a7a62,[0,h+.04,0],TX.grime);}
  else{add(g,new THREE.BoxGeometry(w,h,w),stoneM([1.5,2.2]),[0,h/2,0],new THREE.BoxGeometry(w+.06,h+.06,w+.06));for(const s of[-1,1]){crenels(g,-w/2,w/2,h,s*w*.45,'x',.22);crenels(g,-w/2,w/2,h,s*w*.45,'z',.22);}
    B(g,.22,.5,.06,0x2a2226,[0,h*.7,w/2+.01],null,0);B(g,.06,.5,.22,0x2a2226,[-w/2-.01,h*.7,0],null,0);}
  g.top=SL-.4+h;return g;}
{// sea wall along the Golden Horn's far bank
  const z0=-36,z1=14.5,xw=24.1,wh=3.2;add(CITY,new THREE.BoxGeometry(1.1,wh,z1-z0),stoneM([22,1.3]),[xw,SL-.4+wh/2,(z0+z1)/2],new THREE.BoxGeometry(1.16,wh+.06,z1-z0+.06));crenels(CITY,z0,z1,SL-.4+wh,xw-.35,'z',.3);
  for(let z=z0+2;z<z1;z+=6.2)tower(CITY,xw,z,4.6,1.9);}
const TWC=tower(CITY,CX1+.6,ZC,5.2,2.2,1),TWG=tower(W0,CX0-.6,ZC,4.6,2.0,1);
// flags on the city tower by the chain: the city's flag, later replaced by the sultan's
const FLB=ctex(256,160,(x,w,h)=>{x.fillStyle='#e8b62a';x.fillRect(0,0,w,h);x.fillStyle='#b3262e';x.fillRect(w*.42,0,w*.16,h);x.fillRect(0,h*.4,w,h*.2);});
const FLO=ctex(256,160,(x,w,h)=>{x.fillStyle='#c8202a';x.fillRect(0,0,w,h);x.fillStyle='#ffffff';x.beginPath();x.arc(w*.42,h*.5,h*.3,0,2*PI);x.fill();x.fillStyle='#c8202a';x.beginPath();x.arc(w*.47,h*.5,h*.25,0,2*PI);x.fill();
  });
const FLA=LIB.flag(CITY,CX1+.6,ZC,FLB,1.1),FLB2=LIB.flag(CITY,CX1+.6,ZC,FLO,1.1);FLA.position.y=FLB2.position.y=TWC.top;
const FLC=LIB.flag(CITY,24.1,2.3,FLB,.9);FLC.position.y=SL-.4+4.6;const FLD=LIB.flag(CITY,24.1,2.3,FLO,.9);FLD.position.y=SL-.4+4.6;
{// houses with tile roofs, the great domed church, cypresses
  const roofs=[0xc0582f,0xb4482a,0xd06a3a],walls=[0xf1e3c8,0xe8cfae,0xf4ead6,0xdcbf9a,0xeedcc0];
  for(let i=0;i<70;i++){const x=26+rnd()*20,z=-34+rnd()*46;if(Math.hypot(x-34,z+6)<6)continue;const y=HT(x,z),w=1+rnd()*1.4,d=1+rnd()*1.4,h=.9+rnd()*1.3,g=G(CITY,[x,y,z]);g.rotation.y=rnd()*.4;
    B(g,w,h,d,walls[Math.floor(rnd()*5)],[0,h/2,0],TX.grime);const r=add(g,new THREE.ConeGeometry(Math.max(w,d)*.78,.6,4),TT(roofs[Math.floor(rnd()*3)],TX.plank),[0,h+.3,0],new THREE.ConeGeometry(Math.max(w,d)*.78+.04,.64,4));r.rotation.y=PI/4;r.scale.set(w/Math.max(w,d),1,d/Math.max(w,d));
    B(g,.2,.3,.02,0x3a2a22,[w*.2,h*.6,d/2+.01],null,0);}
  const ch=G(CITY,[34,HT(34,-6),-6]);B(ch,8,3.4,8,0xe7c4a8,[0,1.7,0],TX.grime);for(const s of[-1,1]){B(ch,2.2,4.4,2.2,0xe7c4a8,[s*3.4,2.2,3.4],TX.grime);B(ch,2.2,4.4,2.2,0xe7c4a8,[s*3.4,2.2,-3.4],TX.grime);}
  C(ch,2.9,3.1,1.2,0xe7c4a8,[0,4.0,0],TX.grime,O,28);const dm=add(ch,new THREE.SphereGeometry(2.9,32,16,0,2*PI,0,PI/2),TT(0x8f9eae,TX.metal),[0,4.6,0],new THREE.SphereGeometry(2.95,32,16,0,2*PI,0,PI/2));
  for(const s of[-1,1]){const hd=add(ch,new THREE.SphereGeometry(2.2,24,12,0,2*PI,0,PI/2),TT(0x8f9eae,TX.metal),[0,3.4,s*3],new THREE.SphereGeometry(2.25,24,12,0,2*PI,0,PI/2));hd.scale.set(1,.8,.75);}
  for(let i=0;i<16;i++){const a=i/16*2*PI;B(ch,.18,.32,.1,0x2a3040,[Math.cos(a)*2.95,4.0,Math.sin(a)*2.95],null,0).rotation.y=-a;}
  for(let i=0;i<22;i++){const x=26+rnd()*20,z=-34+rnd()*46;if(Math.hypot(x-34,z+6)<6)continue;cyp(CITY,x,z,1+rnd()*.5);}}
// the sultan's camp on the ridge: tents on the near slope
const TENTS=G(W0);for(const[x,z,c,s]of[[2.4,-6.4,'#c8352a',.8],[4.6,-5.8,'#f4efe4',.7],[-2.6,-6.2,'#e8b62a',.75],[6.4,-6.8,'#c8352a',.6],[-4.8,-5.6,'#f4efe4',.7]]){const tn=KIT.build.tent(TENTS,{col:c});tn.position.set(x,HT(x,z),z);tn.scale.setScalar(s);}
// ---------- the fleet outside the chain (attacks it) and the fleet inside (after the road)
const FO=[],FI=[];
for(const[x,z]of[[13.5,21],[8.8,25],[18.2,27],[12,31]]){const g=LIB.galleon(W0,x,z,{s:1.05,merchant:1,col:0x7a4a2a,sail:'#f4e6c4',plain:1,flag:'#c8352a'});g.rotation.y=PI/2;g.base=[x,z];g.visible=false;FO.push(g);}
for(let i=0;i<13;i++){const x=[12.6,16.6,20.4][i%3]+((i*37)%7-3)*.12,z=-15+Math.floor(i/3)*6.2+(i%3)*1.6,g=LIB.galleon(W0,x,z,{s:.95,merchant:1,col:[0x8a5530,0x7a4a2a,0x9a6236][i%3],sail:'#f4e6c4',plain:1,flag:'#c8352a'});g.rotation.y=PI/2+((i*29)%7-3)*.05;g.base=[x,z];g.visible=false;FI.push(g);}
const float=(g,t,i=0)=>{g.position.y=SL-.12+.05*Math.sin(t*1.3+i);g.rotation.z=.03*Math.sin(t*1.1+i*1.7);};
// ---------- cast
const SUL=pup({coat:'#b3262e',shirt:'#f6ead2',lapel:1,buttons:'#e8c14a',cuff:'#e8c14a',sash:'#e8c14a',flaps:1,cap:'turban',capC:'#fbf6ee',beard:'#2a1a12',must:'#2a1a12',hairS:'short',hair:'#2a1a12',glove:'#ffffff',boot:'#7a3a1a',stitch:1});
const WK=pup({coat:'#2f5aa8',sash:'#d8322a',collar:'point',collarC:'#2f5aa8',belt:'#6b4423',cap:'turban',capC:'#f2a81e',must:'#3a2a20',stubble:1,hairS:'short',hair:'#3a2a20',glove:'#c99a4a',boot:'#5a3a1e'});
const WK2=pup({coat:'#f1e6cc',stripes:'#2f7f8f',sash:'#2f7f8f',cap:'bandana',capC:'#2f7f8f',shortSleeve:1,beard:'#5a2e18',must:'#5a2e18',hairS:'short',hair:'#5a2e18',glove:'#ffffff',boot:'#5a3a1e'});
const GRD=pup({...OUTFIT.soldier,coat:'#6b3a8a',collarC:'#5a2f75',webbing:'#e8b62a',capC:'#a8b0ba',must:'#5a3a22'});
const CAST=[SUL,WK,WK2,GRD];let PINIT=0;
const onG=(P,x,z,o={})=>pput(P,x,z,{...o,y:HT(x,z)+(o.dy||0)});
// ---------- the shots (cameras: [px,py,pz, lx,ly,lz])
const TW=(s,n=0)=>ph(s,n),XC=[];
const SG=(t,a,b)=>ez(cl((t-a)/(b-a)));
// 1 HOOK: a ship on its cart rolls up out of the Bosporus onto the land; water pours off the hull; the sultan points from the shore
SH.hook=(t,o)=>{const u=_U(t,o),xc=lerp(-15.6,-11.6,u);cam([-5.2,HT(-5.2,5.4)+.75,5.4,-11.6,-1.0,ZR],[-5.6,HT(-5.6,4.6)+.8,4.6,-10.4,-.8,ZR],ez(u),t,.01,o.hit!=null?hit(t,o.a+o.hit):0);camera.fov=52;if(_PROBE)return;
  onG(SUL,-6.95,2.2);prun(SUL,t,[[o.a,'point',{eyes:'open',mouth:.5,look:[-.7,-.1]}],[TW('Onto dry')-.1,'pointL',{eyes:'smug',smirk:1,look:[-.6,0]}]]);};
// 2 ROLL: low tracking beside the wheels, then the camera runs ahead to the oxen (on "oxen")
SH.roll=(t,o)=>{const u=_U(t,o),xc=lerp(-11.6,-9.0,u),q=SG(t,TW('Pulled by')-.4,TW('oxen.')+.3),cx=xc+1.2+8.4*q,cz=ZR+8.2-3.4*q,lx=xc+.6+5.4*q;
  cam([cx,HT(cx,cz)+.95,cz,lx,HR(lx)+1.0,ZR],undefined,0,t,.01);camera.fov=50;};
// 3 WHIP: a worker stares (insane), whip to the sultan who smirks (on purpose); a ship crawls over the ridge behind them
// (SH.whip2 from the shot library, ship and team placed in "after")
// 4 MAP (events.js)
// 5 VIEW: from the ridge top across the Golden Horn to the city walls; the sultan in the foreground, camp tents on the slope
SH.view=(t,o)=>{const u=_U(t,o);cam([-1.6,1.45,3.4,14,.6,-1],[-.9,1.3,2.6,16,.5,-1.5],ez(u),t,.01);camera.fov=42;if(_PROBE)return;
  onG(SUL,2.45,2.3);prun(SUL,t,[[o.a,'cross',{eyes:'smug',look:[.6,0]}]]);};
// 6 CHAIN REVEAL: low on the water at the iron links, then up and back to show the chain from tower to tower
SH.chainrev=(t,o)=>{const u=_U(t,o),c=_crv([[12.6,SL+.6,ZC+2.9],[11.6,SL+1.3,ZC+4.2],[9.6,SL+2.3,ZC+5.6]]),q=ez(cl((t-TW('A giant')+.3)/(o.b-TW('A giant')+.3))),p=c.getPointAt(lerp(0,1,q*q*(3-2*q)));
  const L=[lerp(10.4,18.5,q),SL+lerp(.25,.1,q),ZC];cam([p.x+(1-q)*lerp(0,-.4,u),p.y,p.z,...L],undefined,0,t,.008);camera.fov=lerp(40,50,q);};
// 7 GUARD: a defender on the chain tower, arms crossed, the chain below him
SH.guard=(t,o)=>{const u=_U(t,o),y=TWC.top;cam([CX1-1.7,y+1.55,ZC+3.4,CX1-.05,y+.95,ZC+.4],[CX1-1.4,y+1.5,ZC+2.9,CX1-.05,y+.95,ZC+.4],ez(u),t,.008);camera.fov=40;if(_PROBE)return;
  pput(GRD,CX1-.05,ZC+.45,{y:y+.06});prun(GRD,t,[[o.a,'cross',{eyes:'smug',smirk:1,look:[-.6,.3]}]]);};
// 8 RAM: the fleet charges the chain, the lead ship hits it and bounces back
SH.ram=(t,o)=>{const u=_U(t,o),th=TW('chain And')+.05;cam([24,SL+2.6,ZC+12.5,12,SL+.7,ZC+1.5],[23.6,SL+2.4,ZC+11.6,12.3,SL+.6,ZC+1.6],ez(u),t,.008,hit(t,th)*1.4+hit(t,TW('failed.'))*.6);camera.fov=50;};
// 9 PLAN: the sultan points at the ridge; the road builds itself behind him, sleeper by sleeper (glides from VIEW's spot)
SH.plan=(t,o)=>{const u=_U(t,o);cam([.8,1.0,3.6,-.2,.9,-1.2],[.4,.95,3.1,-.4,.88,-1.4],ez(u),t,.01);camera.fov=46;if(_PROBE)return;
  onG(SUL,.15,.6);prun(SUL,t,[[o.a,'think',{eyes:'open',look:[-.4,.3]}],[o.a+.75,'pointL',{eyes:'open',mouth:.5,smile:.6,look:[-.8,.1]}]]);};
// 10 OIL: close on the rails; a worker pours oil, the shine spreads; on "slide" an empty cart shoots past
SH.oil=(t,o)=>{const u=_U(t,o);cam([.6,HR(.6)+1.0,ZR+3.6,-1.0,HR(-1.0)+.55,ZR],[.55,HR(.55)+.95,ZR+3.35,-.9,HR(-.9)+.55,ZR],ez(u),t,.008,hit(t,TW('slide.'))*.5);camera.fov=46;if(_PROBE)return;
  onG(WK2,-.8,ZR-1.0);prun(WK2,t,[[o.a,'show',{eyes:'happy',smile:1,mouth:.3,look:[.6,.6]}],[TW('slide.')-.2,'scared',{}],[TW('slide.')+.5,'laugh',{}]]);};
// 11 ROUTE: fly the whole road from the Bosporus, over the ridge, down to the Golden Horn and the chain
SH.route=(t,o)=>{const u=_U(t,o),c=_crv([[-17,2.4,7.5],[-9,4.2,7.8],[0,6.0,8.4],[6.5,3.6,8.6],[9.8,SL+2.3,6.4]]),q=ez(u),p=c.getPointAt(q),L=_crv([[-11,-1.6,ZR],[-4,-.4,ZR],[3,-.2,ZR],[12,-1.6,ZR+6],[16.5,SL+.6,ZC]]).getPointAt(q);
  cam([p.x,p.y,p.z,L.x,L.y,L.z],undefined,0,t,.006);camera.fov=52;};
// 12 LIFT: at the Bosporus shore a ship is hauled up out of the water and set down on its cart (squash on the landing)
SH.lift=(t,o)=>{const u=_U(t,o);cam([-5.6,HT(-5.6,6.2)+.9,6.2,-10.8,-.9,ZR],[-5.9,HT(-5.9,5.6)+.9,5.6,-10.9,-.8,ZR],ez(u),t,.008);camera.fov=52;if(_PROBE)return;
  onG(WK,-8.2,.4);prun(WK,t,[[o.a,'point',{eyes:'open',mouth:.5,look:[-.6,0]}],[TW('cart.')+.1,'cheer',{smile:1,mouth:.8,eyes:'happy'}]]);};
// 13 OXEN: low in front of the team; they lean into the yokes, ropes snap tight, then the ship behind starts to roll
SH.oxen=(t,o)=>{const u=_U(t,o),xs=-7.6+1.2*SG(t,TW('started')-.1,o.b+.6),y=HR(xs+5);cam([xs+9.0,HT(xs+9.0,ZR+6.8)+1.7,ZR+6.8,xs+2.6,y+1.4,ZR],[xs+8.6,HT(xs+8.6,ZR+6.2)+1.8,ZR+6.2,xs+2.3,y+1.5,ZR],ez(u),t,.008);camera.fov=50;};
// 14 SLIP: from the slope looking up at the climbing ship; on "slip" it lurches back, a worker panics, then it holds
SH.slip=(t,o)=>{const u=_U(t,o),ts=TW('slip,');cam([.6,HR(.6)+.55,ZR+7.6,-4.6,HR(-4.6)+1.3,ZR],[.3,HR(.3)+.55,ZR+6.9,-4.8,HR(-4.8)+1.3,ZR],ez(u),t,.01,hit(t,ts)*1.6);camera.fov=50;if(_PROBE)return;
  onG(WK,-1.6,ZR+3.2);prun(WK,t,[[o.a,'point',{eyes:'open',mouth:.4,look:[-.7,-.2]}],[ts+.05,'scared',{}],[TW('down.')+.4,'face',{eyes:'closed',sweat:1}]]);};
// 15 SLOWLY: the sultan on the ridge top, sweating; the bow creeps over the crest behind him; slow push-in
SH.slowly=(t,o)=>{const u=_U(t,o);cam([1.5,1.2,3.9,.2,1.2,-1.6],[1.15,1.2,3.2,.1,1.15,-1.4],ez(u),t,.006);camera.fov=46;if(_PROBE)return;
  onG(SUL,.75,.35);prun(SUL,t,[[o.a,'chin',{eyes:'open',sweat:1,look:[-.6,.2]}],[TW('Slowly.',1),'hold',{eyes:'open',sweat:1,mouth:.2,look:[-.4,.3]}]]);};
// 16 SPLASH: from the Golden Horn's shore: the ship tips over the crest, races down and splashes into the harbour
SH.splash=(t,o)=>{const u=_U(t,o),tsp=TW('splashed');cam([16.2,SL+1.1,ZR+10.5,5.0,-.4,ZR],[16.0,SL+1.0,ZR+10.2,10.6,-1.7,ZR],ez(cl((t-o.a-.6)/(tsp-o.a))),t,.008,hit(t,tsp+.05)*1.5);camera.fov=52;};
// 17 INSIDE: crane up over the ships floating in the harbour, the chain at the far end
SH.inside=(t,o)=>{const u=_U(t,o),c=_crv([[15.2,SL+.7,-9.5],[15,SL+3.2,-12.5],[14.6,SL+7.8,-16.5]]),q=ez(u),p=c.getPointAt(q);cam([p.x,p.y,p.z,15.5,lerp(SL+.6,SL,q),lerp(-2,7,q)],undefined,0,t,.006);camera.fov=lerp(46,54,q);};
// 18 AROUND: skim along the unbroken chain, then rise and swing back to see the road over the ridge it went around
SH.around=(t,o)=>{const u=_U(t,o),q=ez(cl((t-TW('They simply')+.3)/(o.b-TW('They simply')+.3))),c=_crv([[8.2,SL+1.15,ZC+4.2],[17.5,SL+1.2,ZC+3.9],[24,SL+5.2,ZC+11],[22,SL+12.5,ZC+21]]),
  p=c.getPointAt(.42*ez(cl(u/.45))+.58*q),L=[lerp(lerp(11,20,ez(cl(u/.45))),4,q),lerp(SL+.3,-1.2,q),lerp(ZC,ZR,q)];cam([p.x,p.y,p.z,...L],undefined,0,t,.006);camera.fov=lerp(44,54,q);};
// 19 FELL: sunset over the walls: the city's flag comes down, the sultan's red flag goes up
SH.fell=(t,o)=>{const u=_U(t,o);cam([CX1-3.6,TWC.top+.4,ZC+5.4,CX1+.6,TWC.top+2.2,ZC],[CX1-3.0,TWC.top+.6,ZC+4.6,CX1+.6,TWC.top+2.3,ZC],ez(u),t,.008);camera.fov=44;};
// 20 NEVER: dusk, low over the chain, the ships inside behind it, slow push
SH.never=(t,o)=>{const u=_U(t,o);cam([16.5,SL+.55,ZC+5.2,15.6,SL+.9,ZC-6],[16.2,SL+.7,ZC+3.6,15.6,SL+.9,ZC-6],ez(u),t,.006);camera.fov=48;};
// 21 FINAL: the sultan on the ridge at sunset, a ship on its cart behind him (the hook's ship), he turns to the viewer
SH.final=(t,o)=>{const u=_U(t,o);cam([-.2,1.1,3.7,-.6,1.25,-1.6],[-.1,1.1,3.1,-.5,1.2,-1.4],ez(u),t,.006);camera.fov=46;if(_PROBE)return;
  onG(SUL,-.05,.3);prun(SUL,t,[[o.a,'present',{eyes:'happy',smile:1,look:[-.5,.1]}],[o.a+.6,'offer',{eyes:'happy',smile:1,mouth:.6,look:[0,0]}]]);};
// ---------- shot list, timed to the voice
const SL0=[
 [0,'hook',{cut:1}],
 [TW('Rolling'),'roll',{glide:.5}],
 [TW('It sounded'),'whip2',{A:WK,B:SUL,x:-.2,w:(TW('But he')-TW('It sounded')-.25)/(TW('His army')-TW('It sounded')),pA:[[0,'scared',{}]],pB:[[0,'cross',{eyes:'smug',look:[-.5,0]}],[TW('purpose.')-TW('It sounded'),'cross',{eyes:'smug',smirk:1,look:[0,0]}]],hit:TW('purpose.')-TW('It sounded')+.05,cut:1}],
 [TW('His army'),'map',{place:null,pin:[28.98,41.01],c0:[22,44],label:'CONSTANTINOPLE',tp:1.6,cut:1}],
 [TW('The year'),'view',{cut:1}],
 [TW('And the city'),'chainrev',{cut:1}],
 [TW('No ship could'),'guard',{cut:1}],
 [TW('His fleet'),'ram',{cut:1}],
 [TW('So the sultan'),'plan',{cut:1}],
 [TW('Wooden rails'),'oil',{cut:1}],
 [TW('It ran'),'route',{cut:1}],
 [TW('Each ship'),'lift',{cut:1}],
 [TW('The oxen'),'oxen',{cut:1}],
 [TW('Uphill.'),'slip',{cut:1}],
 [TW('Slowly.'),'slowly',{cut:1}],
 [TW('Then the first'),'splash',{cut:1}],
 [TW('By April'),'inside',{cut:1}],
 [TW('The chain never'),'around',{cut:1}],
 [TW('Five weeks'),'fell',{cut:1}],
 [TW('The chain no'),'never',{cut:1}],
 [TW('Would you'),'final',{cut:1}],
];
const FIN0=words[words.length-1].e+.8;
const LIST=SL0.map((r,i)=>[r[0],i+1<SL0.length?SL0[i+1][0]:FIN0,r[1],r[2]]);
LIST.forEach((s,i)=>{if(i)S['s'+i]=s[0];});
// Turkey outline from the map data (highlighted under the Constantinople pin)
{const tk=EVMAPD&&EVMAPD.world.find(c=>c.n==='Turkey');LIST[3][3].place=tk?{rings:tk.r}:{ring:[[26,36],[45,36],[45,42],[26,42]]};}
// labels: three small in-world tags at most
label('1453',50,30,120,TW('1453.')-.05,TW('And the city')-.1,'badge',-3);
label('APRIL 22',50,24,100,TW('April')-.05,TW('seventy enemy')+1.2,'badge',-3);
label('MAY 29, 1453',50,22,90,TW('fell.')-.1,TW('The chain no')-.1,'badge',-3);
// extra sound cues
XC.push([TW('Rolling')+.1,'creak'],[TW('chain And')+.05,'clank'],[TW('failed.'),'thud'],[TW('slide.'),'whoosh'],[TW('started'),'creak'],[TW('slip,'),'thud'],[TW('splashed'),'splash'],[TW('fell.'),'thud'],[TW('cart.')-.12,'thud'],[TW('road.')+.2,'sparkle']);
// ---------- props per shot (everything hidden first, then the shot's own pieces)
function props(t,name,s){const a=s[0],b=s[1];SHIPS.forEach(g=>g.visible=false);OX.forEach(A=>A.g.visible=false);YOKE.forEach(y=>y.visible=false);ROPE.forEach(r=>r.visible=false);
  FO.forEach(g=>g.visible=false);FI.forEach(g=>g.visible=false);SPL.visible=false;CROWN.visible=false;RINGS.forEach(r=>r.visible=false);DRIP.visible=false;PUFF.visible=false;SHEEN.forEach(m=>m.visible=false);BUCK.visible=false;STREAM.visible=false;
  FLA.visible=true;FLB2.visible=false;FLC.visible=true;FLD.visible=false;RD.visible=true;TIES.forEach(x=>x.visible=true);TENTS.visible=true;
  const sp=(x,y)=>{onRoad(SHIPS[y],x);return SHIPS[y];};
  chainPose(t);
  if(name==='hook'){const u=cl((t-a)/(b-a)),g=onRoad(SHIPS[0],lerp(-15.8,-11.6,ez(u)));drips(t,g);team(g,t,{lean:1});sp(-1.5,1);}
  else if(name==='roll'){const g=onRoad(SHIPS[0],lerp(-11.6,-9.0,cl((t-a)/(b-a))));drips(t,g);puffs(t,g);team(g,t,{lean:1});}
  else if(name==='whip2'){const g=onRoad(SHIPS[1],lerp(-2.2,-1.2,cl((t-a)/(b-a))));team(g,t,{lean:1});}
  else if(name==='view'){sp(-4.5,1);}
  else if(name==='ram'||name==='guard'){FO.forEach((g,i)=>{g.visible=true;float(g,t,i);g.position.x=g.base[0];g.position.z=g.base[1];});
    if(name==='ram'){const th=TW('chain And')+.05,g=FO[0],s2=t-th;g.position.z=s2<0?lerp(ZC+11,ZC+1.9,Math.pow(cl((t-a)/(th-a)),1.4)):ZC+1.9+2.4*Math.sin(Math.min(s2,.9)/.9*PI*.5)*Math.exp(-s2*.35);
      FO[1].position.z=lerp(ZC+12,ZC+6,ez(cl((t-a)/(b-a))));FO[2].position.z=lerp(ZC+13,ZC+7,ez(cl((t-a)/(b-a))));g.rotation.x=s2>0?-.1*Math.exp(-s2*2.5)*Math.sin(s2*12):0;
      chainPose(t,s2>0?Math.exp(-s2*1.6)*Math.cos(s2*7):0,g.position.x);if(s2>0&&s2<1.4)splash(t,th,new THREE.Vector3(g.position.x,SL,ZC+.6),.7);}}
  else if(name==='plan'){const r=ez(cl((t-a-.6)/1.3));TIES.forEach(x=>x.visible=x.ux<lerp(-15,4,r)||x.ux>4);}
  else if(name==='oil'){const tp=a+.3,len=lerp(.05,3.4,ez(cl((t-tp)/2.2)));SHEEN.forEach(m=>{m.visible=true;m.scale.x=len;const xm=-.15+len/2;m.position.x=xm;m.position.y=HR(xm)+.19;m.rotation.z=Math.atan((HR(xm+.3)-HR(xm-.3))/.6);});
    BUCK.visible=true;BUCK.position.set(-.35,HR(-.35)+.16,ZR+.82);BUCK.rotation.set(PI/2-.25,0,0);
    const ts=TW('slide.')-.35,g=SHIPS[2];if(t>ts-.2){onRoad(g,lerp(-9,9,ez(cl((t-ts)/1.1))*.4+cl((t-ts)/1.1)*.6));g.gal.visible=false;}}
  else if(name==='route'){const d=.6*cl((t-a)/(b-a));sp(-13+d,0);sp(-6+d,1);const g=sp(1+d,2);team(g,t,{lean:1});}
  else if(name==='lift'){const tl=TW('cart.')-.05,f=PH.fall(t,tl-.55,.9,{e:.12,n:1}),g=onRoad(SHIPS[0],-11.2);const up=ez(cl((t-a)/(tl-.6-a)));
    g.gal.position.y=t<tl-.55?lerp(-.55,1.8,up):.8+f.y;const L=f.land!=null?PH.land(t,f.land,{squash:.12}):{sx:1,sy:1};g.gal.scale.set(1.15*L.sx,1.15*L.sy,1.15*L.sx);g.cart.visible=true;drips(t,g);
    if(t>=f.land&&f.land!=null&&t<f.land+1.2)splash(t,f.land-.02,new THREE.Vector3(-11.2,SL,ZR+.9),.3);team(g,t,{walk:0,rope:false});}
  else if(name==='oxen'){const ts=TW('started'),x=-11.2+2.2*ez(cl((t-ts+.1)/2.4))*cl((t-ts+.1)/.6),g=onRoad(SHIPS[0],x);const ln=ez(cl((t-a-.1)/.5));team(g,t,{walk:t>ts-.1?1:0,lean:ln});if(t>ts)puffs(t,g);}
  else if(name==='slip'){const ts=TW('slip,'),base=lerp(-5.6,-4.7,cl((t-a)/(b-a))),back=t<ts?0:1.9*Math.pow(cl((t-ts)/(TW('down.')+.25-ts)),1.6)-.15*ez(cl((t-TW('down.')-.25)/.5)),g=onRoad(SHIPS[0],base-back,{tilt:t>ts?.03*Math.sin((t-ts)*18)*Math.exp(-(t-ts)*3):0});team(g,t,{lean:1,walk:t<ts||t>TW('down.')+.4?1:0});}
  else if(name==='slowly'){const g=onRoad(SHIPS[0],lerp(-2.2,-.9,cl((t-a)/(b-a))));team(g,t,{lean:1});}
  else if(name==='splash'){const tsp=TW('splashed'),tt=TW('tipped'),q=t<tt?lerp(-.5,.9,cl((t-a)/(tt-a))):.9+(11.6-.9)*Math.pow(cl((t-tt)/(tsp-tt)),1.8),g=onRoad(SHIPS[0],q);
    if(t>tsp){const s2=t-tsp;g.position.set(11.6+1.6*ez(cl(s2/2)),SL-.55+.35*Math.exp(-s2*2)*Math.cos(s2*6),ZR+.3*s2);g.rotation.set(0,-.25*ez(cl(s2/2)),.12*Math.exp(-s2*2.5)*Math.cos(s2*5));g.cart.visible=false;}
    splash(t,tsp,new THREE.Vector3(11.8,SL,ZR),1.1);sp(-3.5,1);}
  else if(name==='inside'||name==='never'||name==='around'){FI.forEach((g,i)=>{g.visible=true;float(g,t,i);});if(name==='around'){sp(-5.5,0);sp(1.8,1);SHIPS[0].gal.visible=SHIPS[1].gal.visible=true;}}
  else if(name==='fell'){const tf=TW('fell.')-.6,q=ez(cl((t-tf)/1.0));FLA.visible=q<1;FLA.position.y=TWC.top-2.6*q;FLB2.visible=q>0;FLB2.position.y=TWC.top-2.6*(1-q);FLC.visible=q<1;FLC.position.y=SL-.4+4.6-2*q;FLD.visible=q>0;FLD.position.y=SL-.4+4.6-2*(1-q);FI.forEach((g,i)=>{g.visible=true;float(g,t,i);});}
  else if(name==='final'){const g=onRoad(SHIPS[0],lerp(-2.6,-1.9,cl((t-a)/(b-a))));team(g,t,{lean:1});}
  if(name!=='hook'&&name!=='roll'&&name!=='lift'&&name!=='splash'&&SHIPS.every(g=>g.visible))0;
  SHIPS.forEach(g=>{if(g.visible&&name!=='oil'&&name!=='lift')g.gal.visible=true;});}
// ---------- per frame
function update(t){
  if(!PINIT){both(CAST.map(p=>p.g));both(SHIPS,OX.map(a=>a.g),YOKE,ROPE,CH,FO,FI,[SPL,BUCK,STREAM]);PINIT=1;}
  const s=LIST[_si(t,LIST)],name=s[2],dusk=t>=TW('Five weeks')-.01;
  env(dusk?'dusk':'day');if(dusk){scene.fog=new THREE.Fog(0xe0a080,30,110);sun.position.set(-9,2.4,4);sun.intensity=2.2;sun.color.set(0xff9a5a);hemi.intensity=.75;hemi.color.set(0xffc0a0);hemi.groundColor.set(0x6a4a5a);}
  else{scene.fog=FOG;FOG.near=34;FOG.far=120;}
  KS.update(t);LIB.wave(t);LIB.seaT.offset.set(t*.01,t*.006);BLUR=1.0;CAPY=70;
  SHOTS(t,LIST,{cast:CAST,mb:.5});
  props(t,name,s);
  CAST.forEach(P=>{if(P.g.visible){const c=P.g.position;P.g.rotation.y=Math.atan2(camera.position.x-c.x,camera.position.z-c.z);}});
  W0.visible=KS.visible=name!=='map';
  camera.updateProjectionMatrix();
  caption(t);labels(t);
}
window.DBG={LIST,SHIPS,camera,HR,HT,box:o=>{o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o);return [b.min.toArray().map(v=>+v.toFixed(2)),b.max.toArray().map(v=>+v.toFixed(2))];}};
