// ---------- GOLDMAN SETS (Dec 11): 1937 Oklahoma City. Hero folding shopping cart, metal workshop, main street, house cutaway (office / grocery store)
{
const {B,C,S,TT,N,T,tx,rod,O}=LIB.H,D=LIB.decal,STR=LIB.stripes;
const R=(a,b)=>a+(b-a)*rnd(),PK=a=>a[Math.floor(rnd()*a.length)],UP=new THREE.Vector3(0,1,0);
const E=(c,ei=.9)=>TT(c,null,{emissive:c,emissiveIntensity:ei});
const TO=(P,r,t,c,p,ol=O,arc=2*PI,map)=>add(P,new THREE.TorusGeometry(r,t,8,28,arc),TT(c,map),p,ol&&new THREE.TorusGeometry(r,t+ol,8,28,arc));
const LA=(P,pts,c,p,map,ol=O,seg=20)=>{const m=add(P,new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),seg),TT(c,map),p);if(ol)m.add(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a+ol,b)),seg),OUTM));return m;};
const rep=(t,a,b)=>{const c=t.clone();c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(a,b);c.needsUpdate=true;return c;};
const flat=(P,w,d,mat,p,rz=0)=>{const m=add(P,new THREE.PlaneGeometry(w,d),mat,p);m.rotation.set(-PI/2,0,rz);m.castShadow=false;return m;};
const noSh=g=>{g.traverse(q=>{if(q.isMesh)q.castShadow=false;});return g;};
const MT=(c,map,o={})=>new THREE.MeshToonMaterial({color:c,map:map||null,gradientMap:TGR,...o});
const ADDM=(c,op,map)=>new THREE.MeshBasicMaterial({color:c,map:map||null,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
const fitTxt=(x,t,cx,cy,maxW,s,col,font='Anton',st)=>{x.font=`${s}px ${font}`;const w=x.measureText(t).width;if(w>maxW){s=Math.floor(s*maxW/w);x.font=`${s}px ${font}`;}x.textAlign='center';x.textBaseline='middle';if(st){x.lineWidth=st[1];x.lineJoin='round';x.strokeStyle=st[0];x.strokeText(t,cx,cy);}x.fillStyle=col;x.fillText(t,cx,cy);};
// instanced batch with ink outlines; geo is unit sized; L rows = [x,y,z, sx,sy,sz, col, ry, rx, rz]
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color();
const INST=(P,geo,mat,L,ol=.006)=>{const n=L.length;if(!n)return null;const im=new THREE.InstancedMesh(geo,mat,n),om=ol?new THREE.InstancedMesh(geo,OUTM,n):null;
  L.forEach((a,i)=>{_e.set(a[8]||0,a[7]||0,a[9]||0);_q.setFromEuler(_e);_v.set(a[0],a[1],a[2]);_s.set(a[3],a[4],a[5]);_m.compose(_v,_q,_s);im.setMatrixAt(i,_m);if(om){_s.addScalar(2*ol);_m.compose(_v,_q,_s);om.setMatrixAt(i,_m);}im.setColorAt(i,_c.set(a[6]??0xffffff));});
  im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;P.add(im);if(om){om.frustumCulled=false;om.castShadow=false;om.instanceMatrix.needsUpdate=true;P.add(om);}return im;};
const UB=new THREE.BoxGeometry(1,1,1),UC=new THREE.CylinderGeometry(.5,.5,1,12),US=new THREE.SphereGeometry(.5,12,9);
// a rod that can be re-aimed every frame: m.set([x,y,z],[x,y,z])
const _A=new THREE.Vector3(),_B=new THREE.Vector3();
const LR=(P,r,c,map,ol=.005)=>{const m=add(P,new THREE.CylinderGeometry(r,r,1,10),TT(c,map),[0,0,0],ol&&new THREE.CylinderGeometry(r+ol,r+ol,1,10));m.set=(a,b)=>{_A.set(...a);_B.set(...b);m.position.copy(_A).add(_B).multiplyScalar(.5);_B.sub(_A);const l=_B.length();m.scale.set(1,Math.max(l,1e-4),1);if(l>1e-6)m.quaternion.setFromUnitVectors(UP,_B.multiplyScalar(1/l));};return m;};
// quad from 4 corners (uv: a=top-left b=top-right c=bottom-right d=bottom-left)
const quad=(P,a,b,c,d,mat)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...d],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,1,1,3,2]);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=false;m.renderOrder=19;P.add(m);return m;};
// ---------- textures for this file
const PAL=[0xd8322a,0x2f6fbf,0xf2c230,0x43a047,0xe8833a,0x8e44ad,0xf6efe0,0xc0392b,0x1f8a7a,0xff8fb8];
const WIRE=tx(64,64,(x,w,h)=>{x.clearRect(0,0,w,h);for(const[c,lw]of[['#2a2d33',10],['#eef2f6',4]]){x.strokeStyle=c;x.lineWidth=lw;x.beginPath();for(const q of[0,w]){x.moveTo(q,0);x.lineTo(q,h);x.moveTo(0,q);x.lineTo(w,q);}x.stroke();}});
const canT=tx(64,64,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#bdbdbd';x.fillRect(0,0,w,7);x.fillRect(0,h-7,w,7);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,18,w,4);x.fillRect(0,42,w,4);x.fillStyle='#fffbea';x.beginPath();x.ellipse(w/2,32,13,8,0,0,7);x.fill();x.fillStyle='rgba(0,0,0,.45)';x.fillRect(w/2-7,31,14,3);});
const boxT=tx(64,96,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,0,w,14);x.fillRect(0,h-10,w,10);x.fillStyle='#fffbea';x.beginPath();x.ellipse(w/2,46,22,15,0,0,7);x.fill();x.fillStyle='#c62828';x.fillRect(w/2-14,42,28,8);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(6,72,w-12,4);x.fillRect(10,80,w-20,3);});
const jarT=tx(64,64,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#9a9a9a';x.fillRect(0,0,w,12);x.fillStyle='#fffbea';x.fillRect(0,24,w,22);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(16,32,32,5);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(6,14,5,h-16);});
const beltT=tx(64,128,(x,w,h)=>{x.fillStyle='#7a4a26';x.fillRect(0,0,w,h);speck(x,w,h,80,['#6a3e1e','#8e5a30'],1,4,.3,.6);x.fillStyle='rgba(30,15,5,.55)';x.fillRect(0,60,w,6);x.fillStyle='rgba(255,220,170,.25)';for(let i=6;i<w;i+=12)x.fillRect(i,56,3,14);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,0,4,h);x.fillRect(w-4,0,4,h);});
const concT=tx(512,512,(x,w,h)=>{x.fillStyle='#a9a398';x.fillRect(0,0,w,h);speck(x,w,h,900,['#99938a','#b9b3a8','#8a857c'],1,3,.3,.6);speck(x,w,h,26,['#6e6a62','#7a7368'],20,70,.12,.28);x.strokeStyle='rgba(60,55,50,.5)';x.lineWidth=3;x.strokeRect(0,0,w,h);x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.moveTo(0,h/2);x.lineTo(w,h/2);x.stroke();x.lineWidth=1.5;for(let i=0;i<4;i++){x.beginPath();let px=rnd()*w,py=rnd()*h;x.moveTo(px,py);for(let j=0;j<6;j++){px+=R(-30,30);py+=R(-30,30);x.lineTo(px,py);}x.stroke();}});
const stainT=tx(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(25,20,15,.75)');g.addColorStop(.6,'rgba(30,25,20,.45)');g.addColorStop(1,'rgba(30,25,20,0)');x.fillStyle=g;x.beginPath();x.ellipse(64,64,62,48,.4,0,7);x.fill();});
const shaftT=tx(64,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff');g.addColorStop(.55,'#9a8a6a');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='multiply';const e=x.createLinearGradient(0,0,w,0);e.addColorStop(0,'#000');e.addColorStop(.25,'#fff');e.addColorStop(.75,'#fff');e.addColorStop(1,'#000');x.fillStyle=e;x.fillRect(0,0,w,h);});
const glassT=tx(128,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#3a5a78');g.addColorStop(1,'#1c2a3a');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(w*.2,0);x.lineTo(w*.45,0);x.lineTo(w*.2,h);x.lineTo(0,h);x.closePath();x.fill();});
const grilleT=tx(64,128,(x,w,h)=>{x.fillStyle='#e6e9ee';x.fillRect(0,0,w,h);x.fillStyle='#3a3d44';for(let i=4;i<w;i+=8)x.fillRect(i,6,3,h-12);});
const shingleT=tx(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=-1;q<9;q++){const v=.72+rnd()*.28;x.fillStyle=`rgba(${255*v|0},${240*v|0},${230*v|0},1)`;x.fillRect(q*32+(r%2)*16+1,r*32+1,30,30);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(q*32+(r%2)*16,r*32+27,32,5);}});
const sidingT=tx(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,i*16+13,w,3);x.fillStyle='rgba(255,255,255,.6)';x.fillRect(0,i*16,w,2);}speck(x,w,h,60,['#e2dccf'],1,3,.3,.5);});
const tinT=tx(256,256,(x,w,h)=>{x.fillStyle='#efe6cf';x.fillRect(0,0,w,h);for(let r=0;r<2;r++)for(let q=0;q<2;q++){const X=q*128,Y=r*128;x.fillStyle='rgba(255,255,255,.55)';x.fillRect(X+6,Y+6,116,6);x.fillRect(X+6,Y+6,6,116);x.fillStyle='rgba(120,100,60,.35)';x.fillRect(X+6,Y+116,116,6);x.fillRect(X+116,Y+6,6,116);x.strokeStyle='rgba(120,100,60,.35)';x.lineWidth=4;x.beginPath();x.arc(X+64,Y+64,30,0,7);x.stroke();x.beginPath();x.arc(X+64,Y+64,12,0,7);x.stroke();for(let i=0;i<4;i++){x.beginPath();x.arc(X+64+Math.cos(i*PI/2+PI/4)*44,Y+64+Math.sin(i*PI/2+PI/4)*44,8,0,7);x.stroke();}}});
const sackT=tx(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){x.fillStyle='rgba(120,90,50,.18)';x.fillRect(i,0,2,h);x.fillRect(0,i,w,2);}});
// ---------- shared small builders
// open wire basket (w along x, d along z, h tall), chrome rims, fold-down handles; origin = centre of the floor
const WM={};const wireMat=(a,b)=>{const k=(a/.045).toFixed(1)+'_'+(b/.045).toFixed(1);return WM[k]||(WM[k]=new THREE.MeshToonMaterial({map:rep(WIRE,a/.045,b/.045),gradientMap:TGR,alphaTest:.3,side:THREE.DoubleSide}));};
const basket=(P,w,d,h,p,ch=0xd9dde3)=>{const g=G(P,p);const pl=(a,b,pp,rx,ry)=>{const m=add(g,new THREE.PlaneGeometry(a,b),wireMat(a,b),pp);m.rotation.set(rx,ry,0);m.castShadow=false;return m;};
  pl(w,d,[0,.004,0],-PI/2,0);for(const s of[-1,1]){pl(w,h,[0,h/2,s*d/2],0,0);pl(d,h,[s*w/2,h/2,0],0,PI/2);}
  for(const s of[-1,1]){rod(g,[-w/2,h,s*d/2],[w/2,h,s*d/2],.008,ch,.004);rod(g,[s*w/2,h,-d/2],[s*w/2,h,d/2],.008,ch,.004);rod(g,[-w/2,.004,s*d/2],[w/2,.004,s*d/2],.005,ch,.003);rod(g,[s*w/2,.004,-d/2],[s*w/2,.004,d/2],.005,ch,.003);
    for(const q of[-1,1])rod(g,[s*w/2,0,q*d/2],[s*w/2,h,q*d/2],.006,ch,.003);const hd=TO(g,w*.17,.005,ch,[0,h,s*d/2],.003,PI);hd.rotation.x=s*(PI/2+.3);}return g;};
// welding sparks emitter (stateless, deterministic in t): E.on, E.pulse (auto bursts), E.pos (Vector3, local to P), E.update(t)
const SPARKS=(P,p,o={})=>{const n=o.n||40,life=o.life||.75,g=G(P),sp=[];for(let i=0;i<n;i++){const s=glow(g,PK([0xffd24a,0xffa21e,0xfff3b0,0xff7a1a]),.05,[0,0,0],false);sp.push(s);}
  const f1=glow(g,0x9fd0ff,.6,[0,0,0],false),f2=glow(g,0xffffff,.2,[0,0,0],false),hs=v=>{const q=Math.sin(v)*43758.5453;return q-Math.floor(q);};
  const Q={g,sprites:sp,pos:new THREE.Vector3(...p),on:true,pulse:o.pulse??true,floor:o.floor??0,update(t){const act=Q.on&&(!Q.pulse||(t%2.7)<1.9);f1.visible=f2.visible=act;const fl=.55+.45*Math.sin(t*41)*Math.sin(t*23.7);f1.position.copy(Q.pos);f2.position.copy(Q.pos);f1.scale.setScalar(.35+.35*fl);f2.scale.setScalar(.12+.1*fl);
    sp.forEach((s,i)=>{const tt=t+i*life/n,cy=Math.floor(tt/life),a=tt-cy*life;s.visible=act&&a>.02;if(!s.visible)return;const h1=hs(i*7.31+cy*13.7),h2=hs(i*3.17+cy*5.3),h3=hs(i*11.9+cy*2.9);
      const vx=(h1-.5)*1.8,vy=.5+h2*1.5,vz=(h3-.35)*1.1;s.position.set(Q.pos.x+vx*a,Math.max(Q.floor,Q.pos.y+vy*a-4.9*a*a),Q.pos.z+vz*a);s.scale.setScalar(.012+.05*(1-a/life));});}};return Q;};
// rising smoke puffs; tick(t,x,y,z,{sp,h,s,dx,dz})
const SMK=(P,n,col=0xcfc8c0,op=.4)=>{const mat=MT(col,null,{transparent:true,opacity:op,depthWrite:false});const A=[];for(let i=0;i<n;i++){const m=add(P,new THREE.SphereGeometry(.5,12,8),mat);m.castShadow=m.receiveShadow=false;A.push(m);}
  A.tick=(t,x,y,z,o={})=>{const sp=o.sp||.1,h=o.h||2.5,s=o.s||.35;A.forEach((m,i)=>{const u=(i/n+t*sp)%1;m.position.set(x+(o.dx??.4)*u+.12*Math.sin(t*.9+i*1.7)*u,y+u*h,z+(o.dz||0)*u);m.scale.setScalar(s*(.35+u*1.3)*(1-k(u,.72,1))*k(u,0,.08)+1e-3);});};return A;};
// floating dust motes inside a box volume
const MOTES=(P,n,x0,x1,y0,y1,z0,z1,col=0xfff0c8)=>{const A=[];for(let i=0;i<n;i++){const s=glow(P,col,R(.025,.05),[0,0,0],false);s.material.opacity=R(.35,.8);s.p=[R(x0,x1),R(0,1),R(z0,z1),R(0,9)];A.push(s);}
  A.tick=t=>A.forEach(s=>{const[x,u,z,ph]=s.p;s.position.set(x+.15*Math.sin(t*.3+ph),y0+((u+t*.025)%1)*(y1-y0),z+.12*Math.cos(t*.23+ph*1.3));});return A;};
// night tint for a whole set: clones the set's materials once (TT materials are shared), then darkens/blues them; meshes with userData.keep are left alone
const nightify=P=>{let L=null;const tint=new THREE.Color();return f=>{if(!L){L=[];const map=new Map();P.traverse(q=>{if(!(q.isMesh||q.isSprite)||q.userData.keep||!q.material||Array.isArray(q.material))return;const m=q.material;
      if(m===OUTM||m.blending===THREE.AdditiveBlending||(m.emissive&&m.emissiveIntensity>.2&&m.emissive.getHex()))return;if(m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile){if(!map.has(m)){map.set(m,m);L.push([m,m.color.clone()]);}return;}
      if(!map.has(m)){const c=m.clone();map.set(m,c);L.push([c,c.color.clone()]);}q.material=map.get(m);});}
    tint.setRGB(lerp(1,.26,f),lerp(1,.3,f),lerp(1,.55,f));for(const[m,c]of L)m.color.copy(c).multiply(tint);};};
// 1930s sedan facing +x: long hood, upright chrome grille, ball fenders, running boards, tall cabin, spare wheel; ~2.5 long; g.roll(d)
const oldCar=(P,x,z,o={})=>{const g=N(P,x,z,o),c=o.col||0x6e1f2b,ch=0xd9dde3,bk=0x1c1c20,ws=[];
  B(g,2.3,.16,.74,bk,[0,.44,0],T.metal);B(g,1.0,.4,.74,c,[.62,.72,0],T.metal);const hd=C(g,.37,.37,1.0,c,[.62,.92,0],T.metal,O,16);hd.rotation.z=PI/2;hd.scale.set(.32,1,1);
  B(g,.07,.6,.56,ch,[1.14,.78,0],grilleT,.01);S(g,.035,ch,[1.12,1.1,0],null,.006);C(g,.03,.05,.08,0xd9b54a,[1.13,1.13,0],null,.006,8);
  B(g,1.12,.62,.8,c,[-.42,1.12,0],T.metal);B(g,1.16,.07,.82,c,[-.42,1.46,0],T.metal);const rf=C(g,.42,.42,1.16,c,[-.42,1.46,0],T.metal,O,16);rf.rotation.z=PI/2;rf.scale.set(.18,1,1);
  for(const s of[-1,1]){D(g,.42,.3,glassT,[-.15,1.22,s*.405],s>0?0:PI);D(g,.42,.3,glassT,[-.68,1.22,s*.405],s>0?0:PI);B(g,.03,.36,.81,bk,[-.42,1.2,0],null,0);B(g,.08,.02,.02,ch,[-.25,1.0,s*.41],null,.004);B(g,.08,.02,.02,ch,[-.78,1.0,s*.41],null,.004);
    S(g,.3,c,[.75,.62,s*.43],T.metal,O,[1.55,.78,.55]);S(g,.3,c,[-.78,.62,s*.43],T.metal,O,[1.5,.8,.55]);B(g,.95,.035,.17,bk,[0,.42,s*.5],T.metal,.008);
    S(g,.085,ch,[1.07,1.02,s*.33],T.metal,.01,[.85,1,1]);const ln=C(g,.065,.065,.02,E(0xfff3c0,.5),[1.14,1.02,s*.33],null,.005,14);ln.rotation.z=PI/2;rod(g,[1.0,.86,s*.3],[1.05,.98,s*.33],.012,ch,.004);}
  D(g,.74,.32,glassT,[.155,1.22,0],PI/2);S(g,.42,c,[-.98,.92,0],T.metal,O,[.55,.72,.9]);B(g,.06,.08,.92,ch,[1.24,.46,0],T.metal,.008);B(g,.06,.08,.92,ch,[-1.26,.46,0],T.metal,.008);
  const sp=TO(g,.23,.07,bk,[-1.27,.86,0],.008);sp.rotation.y=PI/2;const sc=C(g,.2,.2,.08,c,[-1.3,.86,0],T.metal,.008);sc.rotation.z=PI/2;
  for(const wx of[.75,-.78])for(const s of[-1,1]){const w=G(g,[wx,.3,s*.42]);const tr=C(w,.3,.3,.15,bk,[0,0,0],null,.01,22);tr.rotation.x=PI/2;const ww=C(w,.21,.21,.155,0xf2efe6,[0,0,0],null,0,22);ww.rotation.x=PI/2;const hb=C(w,.15,.15,.16,c,[0,0,0],T.metal,0,18);hb.rotation.x=PI/2;
    for(let i=0;i<4;i++){const q=B(w,.28,.016,.004,ch,[0,0,s*.082],null,0);q.rotation.z=i*PI/4;}S(w,.06,ch,[0,0,s*.08],null,.006,[1,1,.5]);ws.push(w);}
  g.wheels=ws;g.roll=d=>ws.forEach(w=>w.rotation.z-=d/.3);return g;};
// wooden slatted folding chair (front +z, ~.9 tall): X legs, flip-up seat; g.setFold(0 open..1 folded)
const foldChair=(P,x,z,o={})=>{const g=N(P,x,z,o),wd=o.col||0xc98a4e,dk=0x8a5a2b,mt=T.grain,L0=Math.hypot(.4,.45),p0=Math.atan2(.45,.4),sd=[];
  for(const s of[-1,1])sd.push({x:s*.2,A:LR(g,.017,wd,mt),Bm:LR(g,.017,wd,mt),K:LR(g,.017,wd,mt),bolt:C(g,.022,.022,.012,0xd9b54a,[0,0,0],null,.004,10)});sd.forEach(q=>q.bolt.rotation.z=PI/2);
  const rung=()=>B(g,.4,.026,.026,dk,[0,0,0],mt,.005),rg=[rung(),rung(),rung()];
  const seat=G(g);for(let i=0;i<5;i++)B(seat,.44,.022,.07,wd,[0,.011,.045+i*.08],mt,.006);for(const s of[-1,1])B(seat,.024,.04,.4,dk,[s*.19,-.012,.2],mt,.005);
  const back=G(g);for(let i=0;i<3;i++){const sl=B(back,.42,.075,.02,wd,[0,-.06-i*.11,.01+i*.012],mt,.006);sl.rotation.x=-.12;}
  g.setFold=f=>{g.fold=f=cl(f);const e=ez(f),p=lerp(p0,1.42,e),hc=L0/2*Math.cos(p),hs=L0*Math.sin(p),Ab=[-hc,0],At=[hc,hs],Bb=[hc,0],Bt=[-hc,hs],Kt=[Bt[0]-.06,Bt[1]+.45];
    for(const q of sd){const P3=v=>[q.x,v[1],v[0]];q.A.set(P3(Ab),P3(At));q.Bm.set(P3(Bb),P3(Bt));q.K.set(P3(Bt),P3(Kt));q.bolt.position.set(q.x+Math.sign(q.x)*.02,hs/2,0);}
    rg[0].position.set(0,.07,lerp(Ab[0],At[0],.07/hs));rg[1].position.set(0,.07,lerp(Bb[0],Bt[0],.07/hs));rg[2].position.set(0,At[1]-.02,At[0]);seat.position.set(0,Bt[1]+.01,Bt[0]);seat.rotation.x=-e*1.5;back.position.set(0,Kt[1],Kt[0]);};
  g.setFold(o.folded||0);return g;};

// HERO PROP: Goldman's 1937 folding shopping cart: two folding-chair side frames (bent steel tube, X brace), push bar with wooden grip, 4 rubber casters, two removable wire baskets; faces +x (handle at -x); ~.55w .95h .75l
// o: col (hex or 'chrome', default glossy dark green), full 0..1 groceries, folded 0..1, s, ry; g.setFull(f) g.setFold(f) g.roll(dist) g.wheels g.baskets g.items g.autoBaskets
LIB.cart=(P,x,z,o={})=>{const g=N(P,x,z,o),fc=o.col==='chrome'?0xc9ced6:(o.col??0x1f6b45),ch=0xd9dde3,F=G(g),mm=T.metal;
  const side=[-1,1].map(s=>{const q={z:s*.27};q.dA=LR(F,.013,fc,mm);q.dB=LR(F,.013,fc,mm);q.uR=LR(F,.013,fc,mm);q.uF=LR(F,.012,fc,mm);q.rL=LR(F,.009,ch,mm,.004);q.rU=LR(F,.009,ch,mm,.004);
    q.j=[0,1,2,3].map(()=>S(F,.018,fc,[0,0,0],mm,.005));q.bolt=C(F,.024,.024,.012,0xd9b54a,[0,0,0],null,.004,12);q.bolt.rotation.x=PI/2;return q;});
  const XB=(r,c)=>{const m=C(F,r,r,.54,c,[0,0,0],mm,.005,10);m.rotation.x=PI/2;return m;};
  const xb={Fb:XB(.011,fc),Rb:XB(.011,fc),Sr:XB(.01,fc),Sf:XB(.01,fc),Ur:XB(.008,ch),Ft:XB(.01,fc)};
  const HB=G(F);for(const m of[C(HB,.014,.014,.6,ch,[0,0,0],mm,.005,12),C(HB,.024,.024,.38,0xb8743a,[0,0,0],T.grain,.006,14),C(HB,.03,.03,.02,0x2a2a2a,[0,0,.2],null,.004,14),C(HB,.03,.03,.02,0x2a2a2a,[0,0,-.2],null,.004,14)])m.rotation.x=PI/2;
  const wheels=[],cas=[];for(const fx of[1,-1])for(const s of[-1,1]){const c=G(F);B(c,.06,.012,.05,0x5a5f66,[0,0,0],mm,.004);const sw=G(c);sw.rotation.y=fx>0?.35*s:0;C(sw,.01,.01,.02,0x8a9099,[0,-.012,0],null,.003,8);
    for(const q of[-1,1])B(sw,.05,.055,.006,0x8a9099,[-.008,-.035,q*.021],mm,.003);const w=G(sw,[-.012,-.05,0]);
    const tr=C(w,.05,.05,.03,0x262626,[0,0,0],null,.006,22);tr.rotation.x=PI/2;const hb=C(w,.03,.03,.034,0xd8322a,[0,0,0],mm,.004,16);hb.rotation.x=PI/2;const ax=C(w,.008,.008,.046,0xc9ced6,[0,0,0],null,0,8);ax.rotation.x=PI/2;
    for(let i=0;i<3;i++)for(const q of[-1,1]){const sp=B(w,.056,.009,.003,0xf6efe0,[0,0,q*.0175],null,0);sp.rotation.z=i*PI/3;}wheels.push(w);cas.push([c,fx,s]);}
  const BK=[[.37,.2],[.65,.19]].map(([y,h])=>basket(g,.53,.48,h,[-.005,y,0],ch));
  // groceries, filled in this order by setFull
  const IT=[],it=(b,fn)=>{const q=G(BK[b]);fn(q);IT.push(q);};
  const can=(q,x,y,z,c)=>{C(q,.033,.033,.095,c,[x,y+.0475,z],canT,.005,14);C(q,.03,.03,.006,0xc9ced6,[x,y+.098,z],null,0,14);};
  const milk=(q,x,z)=>{LA(q,[[0,0],[.032,0],[.034,.09],[.024,.14],[.018,.17],[.02,.18],[0,.18]],0xfbf8f0,[x,0,z],null,.005,14);C(q,.021,.021,.012,0xd8322a,[x,.186,z],null,.003,12);};
  it(0,q=>{B(q,.17,.21,.12,0xc9a26a,[-.12,.105,-.08],sackT,.006);B(q,.175,.03,.125,0xb8915a,[-.12,.2,-.08],sackT,.005);for(let i=0;i<3;i++){const x=-.16+i*.035;rod(q,[x,.18,-.08],[x-.02,.36+i*.02,-.1+i*.02],.012,0x9acd5a,.004);S(q,.035,0x6fb83a,[x-.02,.37+i*.02,-.1+i*.02],T.leaf,.005);}});
  it(1,q=>{S(q,.065,0xd99a55,[-.13,.055,.06],T.grain,.006,[1.75,.8,1]);for(let i=0;i<3;i++){const sc=B(q,.012,.008,.07,0x8a5a2b,[-.18+i*.05,.105,.06],null,0);sc.rotation.y=.5;}});
  it(0,q=>B(q,.13,.2,.055,0xd8322a,[.1,.1,-.16],boxT,.006));
  it(1,q=>{for(let i=0;i<3;i++)can(q,.04+i*.07,0,-.13,PK([0xd8322a,0x2f6fbf,0x43a047]));});
  it(0,q=>{milk(q,.15,.11);milk(q,.21,.06);});
  it(1,q=>{for(let i=0;i<3;i++){const tp=[.02+i*.02,.11,.07+i*.04],bs=[.2+i*.015,.13,.02+i*.04];rod(q,tp,bs,.005,0xf07a1e,.004,.02);for(let j=0;j<3;j++)rod(q,bs,[bs[0]+.08,bs[1]+.04+j*.02,bs[2]-.03+j*.03],.004,0x4f9a3a,.003);}});
  it(0,q=>{for(let i=0;i<3;i++)can(q,-.2+i*.07,0,.12,PK([0xf2c230,0xe8833a,0x8e44ad]));});
  it(1,q=>{for(let i=0;i<3;i++){const b=TO(q,.07,.017,0xffd24a,[-.1,.03+i*.012,-.06+i*.015],.005,PI*.7);b.rotation.set(-PI/2,0,.3+i*.15);}C(q,.012,.012,.03,0x5a3a1a,[-.03,.05,-.06],null,.003,6);});
  it(0,q=>{for(const[x,z]of[[-.02,0],[.05,.01],[.01,.06],[-.06,.07]])S(q,.036,0xff9a1e,[x,.036,z],T.grime,.005);});
  it(1,q=>{for(const[x,z]of[[.14,.07],[.2,.12],[.2,.03]]){S(q,.034,PK([0xd8322a,0xc0392b,0x8fbf3a]),[x,.034,z],null,.005);rod(q,[x,.065,z],[x+.004,.085,z],.003,0x5a3a1a,0);}});
  it(0,q=>{const b=B(q,.12,.19,.05,0x2f6fbf,[.19,.095,-.15],boxT,.006);b.rotation.y=.15;});
  it(1,q=>{can(q,.075,.095,-.13,0xd8322a);can(q,.145,.095,-.13,0xf2c230);B(q,.14,.05,.09,0xf2c230,[-.15,.205,.02],boxT,.005);});
  g.setFull=f=>{g.full=f=cl(f);const n=Math.round(f*IT.length);IT.forEach((q,i)=>q.visible=i<n);};
  const L0=Math.hypot(.56,.26),p0=Math.atan2(.26,.56);g.autoBaskets=true;
  g.setFold=f=>{g.fold=f=cl(f);const e=ez(f),p=lerp(p0,1.36,e),hc=L0/2*Math.cos(p),hs=L0*Math.sin(p),yb=.1,a=e*1.42;
    const Fb=[hc,yb],Rb=[-hc,yb],Sr=[-hc,yb+hs],Sf=[hc,yb+hs],Pv=[0,yb+hs/2],H=[Sr[0]-.05,Sr[1]+.59],Ft=[Sf[0]+.01,Sf[1]+.5],Ur=[Sr[0]-.024,Sr[1]+.28];
    const rl=[Sr[0]+.56*Math.cos(a),Sr[1]+.56*Math.sin(a)],ru=[Ur[0]+.58*Math.cos(a),Ur[1]+.58*Math.sin(a)];
    for(const q of side){const z=q.z,P3=v=>[v[0],v[1],z];q.dA.set(P3(Fb),P3(Sr));q.dB.set(P3(Rb),P3(Sf));q.uR.set(P3(Sr),P3(H));q.uF.set(P3(Sf),P3(Ft));q.rL.set(P3(Sr),P3(rl));q.rU.set(P3(Ur),P3(ru));
      [Sr,Sf,H,Ft].forEach((v,i)=>q.j[i].position.set(v[0],v[1],z));q.bolt.position.set(Pv[0],Pv[1],z+Math.sign(z)*.014);}
    for(const[kk,v]of[['Fb',Fb],['Rb',Rb],['Sr',Sr],['Sf',Sf],['Ur',Ur],['Ft',Ft]])xb[kk].position.set(v[0],v[1],0);HB.position.set(H[0],H[1],0);
    for(const[c,fx,s]of cas)c.position.set(fx>0?Fb[0]:Rb[0],yb,s*.25);if(g.autoBaskets)BK.forEach(b=>b.visible=f<.02);};
  g.roll=d=>wheels.forEach(w=>w.rotation.z-=d/.05);g.wheels=wheels;g.baskets=BK;g.items=IT;g.handle=HB;
  g.setFold(o.folded||0);g.setFull(o.full??0);return g;};
const stencil=(P,w,h,t,p,ry=0)=>{const m=add(P,new THREE.PlaneGeometry(w,h),MT(0xffffff,t,{alphaTest:.5}),p);m.rotation.y=ry;m.castShadow=false;return m;};
const inkT=(txt,col='#f6f3ee',w=256,h=96,s=70,font='Anton')=>tx(w,h,(x)=>{x.clearRect(0,0,w,h);fitTxt(x,txt,w/2,h/2+4,w*.92,s,col,font);});
const signT=(lines,bg,ink,w=512,h=192,border)=>tx(w,h,(x)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);if(border){x.strokeStyle=border;x.lineWidth=h*.06;x.strokeRect(h*.06,h*.06,w-h*.12,h-h*.12);}for(const[t,y,s,c]of lines)fitTxt(x,t,w/2,y*h,w*.84,s*h,c||ink);speck(x,w,h,60,['rgba(0,0,0,.25)','rgba(255,255,255,.3)'],1,3,.2,.5);});
// pulley / flywheel with spokes, axis along z; returns group (spin with rotation.z)
const pulley=(P,p,r,c=0x2f4a44,n=6,tube=.03)=>{const g=G(P,p);TO(g,r-tube,tube,c,[0,0,0],.008,2*PI,T.metal);C(g,.045+r*.08,.045+r*.08,.08,c,[0,0,0],T.metal,.008,14).rotation.x=PI/2;
  for(let i=0;i<n;i++){const s=B(g,r-tube,.03+r*.03,.025,c,[0,0,0],T.metal,.005);s.geometry.translate((r-tube)/2,0,0);s.children[0].geometry.translate((r-tube)/2,0,0);s.rotation.z=i*2*PI/n;}S(g,.03,0xd9b54a,[0,0,.05],null,.004);return g;};
// flat leather belt strap in the x-y plane from a to b (scrolls with tick)
const strap=(P,a,b,w,z,dir)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),t=rep(beltT,1,l/.3);const m=add(P,new THREE.PlaneGeometry(w,l),MT(0xffffff,t,{side:THREE.DoubleSide}),[(a[0]+b[0])/2,(a[1]+b[1])/2,z]);m.rotation.z=-Math.atan2(dx,dy);m.castShadow=false;m.tick=v=>{t.offset.y=(dir*v/.3)%1;};return m;};

// ---------- FACTORY SET (1937 metal workshop): brick shell, tall steel windows with light shafts + dust, roof trusses, two line shafts belting a flywheel press and a drill press, forge with glowing
// coals and smoking hood, welding bench with a half-built cart frame + sparks (S.sparks), tube rack, wheel bin, basket rack, chain hoist, oil drums; open front toward the camera
// o: brick (wall colour). Returns {cam,fov,update,spots,cams,sparks,flywheel}
LIB.scene_factory=(P,o={})=>{const WD=4.2,ZB=-6,RY=6.6,YB=5.0,YT=6.45,iron=0x3a4048,mm=T.metal,bc=o.brick||0xc8684a,gc=0x2f5a4a,stl=0x9aa0a8;
  // floor, oil stains
  flat(P,9.4,13,TT(0xffffff,rep(concT,2.4,3.3)),[0,.006,.4]);const stM=new THREE.MeshBasicMaterial({map:stainT,transparent:true,depthWrite:false});
  for(const[x,z,s]of[[-.9,-.9,1.1],[1.3,-.3,.8],[-1.9,-2.6,1.4],[.4,-3.6,1.6],[2.4,-1.4,1],[-.3,.9,.7],[1.0,1.3,.6],[-2.6,.4,.9]])flat(P,s,s*.7,stM,[x,.01,z],R(0,3));
  // shell: back wall with three tall windows, side walls with windows, sloped roof, outside views
  const wins=[-2.6,0,2.6];LIB.wall(P,-WD,WD,RY,ZB,wins.map(x=>({x,w:1.6,y0:1.3,y1:5.3})),{col:bc,map:rep(T.brick,1,1),t:.3,base:false});
  const wframe=(W,x,y0,y1,w,z)=>{const h=y1-y0;for(let i=0;i<=4;i++)B(W,.035,h,.06,iron,[x-w/2+i*w/4,(y0+y1)/2,z],null,.006);for(let j=0;j<=8;j++)B(W,w,.03,.06,iron,[x,y0+j*h/8,z],null,.006);
    const gl=add(W,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:0xdff0ff,transparent:true,opacity:.1,depthWrite:false}),[x,(y0+y1)/2,z-.02]);gl.castShadow=false;
    const op=G(W,[x+w/4,y0+h*.625,z]);op.rotation.x=-.45;for(const s of[-1,1]){B(op,.03,h/4,.03,iron,[s*w/4,-h/8,0],null,.004);B(op,w/2,.03,.03,iron,[0,-h/8+s*h/8,0],null,.004);}B(W,w+.12,.07,.4,0x9a958c,[x,y0-.035,z+.12],null,.008);};
  for(const x of wins)wframe(P,x,1.3,5.3,1.6,ZB-.15);LIB.backdrop(P,15,7.5,[0,3.8,-9.5],'city');
  for(const s of[-1,1]){const W=G(P,[s*WD,0,0]);W.rotation.y=-s*PI/2;const zs=s<0?[3.2,.3]:[-3.2,-.3];LIB.wall(W,s<0?-3.4:ZB,s<0?-ZB:3.4,5.2,0,zs.map(x=>({x,w:1.3,y0:1.6,y1:4.6})),{col:bc,map:rep(T.brick,1,1),t:.3,base:false});
    for(const x of zs)wframe(W,x,1.6,4.6,1.3,-.15);const bd=LIB.backdrop(P,12,6,[s*8,3,-1.5],'trees');bd.rotation.y=-s*PI/2;}
  const sl=Math.atan2(YT-YB,WD),rT=STR('#8a8078','#6e665e',16);for(const s of[-1,1]){const r=B(P,Math.hypot(WD,YT-YB)+.5,.08,9.8,0xffffff,[s*WD/2,(YB+YT)/2+.14,-1.2],rT,.01);r.rotation.z=-s*sl;r.castShadow=false;}
  // trusses, purlins
  const TZ=[-5.2,-3.0,-.8,1.4],top=x=>YB+(YT-YB)*(1-Math.abs(x)/WD);
  for(const z of TZ){B(P,WD*2,.14,.12,iron,[0,YB,z],mm,.01).castShadow=false;for(const s of[-1,1]){rod(P,[s*WD,YB,z],[0,YT,z],.055,iron,.01,.055,6,mm);for(let i=0;i<3;i++){const x0=s*i*1.2,x1=s*(i+1)*1.2;if(i)rod(P,[x0,YB,z],[x0,top(x0),z],.028,iron,.006,.028,6);rod(P,[x0,YB,z],[x1,top(x1),z],.024,iron,.006,.024,6);B(P,.18,.16,.13,iron,[x1,YB,z],mm,.006);}}rod(P,[0,YB,z],[0,YT,z],.03,iron,.006,.03,6);}
  for(const x of[-3.6,-2.4,-1.2,0,1.2,2.4,3.6])rod(P,[x,top(x)+.07,ZB],[x,top(x)+.07,3.3],.035,iron,.006,.035,6);
  // line shafts on hangers, pulleys and belts
  const SX=[-1.75,1.95],SY=4.4,spin=[],straps=[];
  for(const x of SX){const sh=C(P,.035,.035,9.4,0x8a9099,[x,SY,-1.4],mm,.006,10);sh.rotation.x=PI/2;for(const z of TZ){rod(P,[x,YB-.07,z],[x,SY+.08,z],.025,iron,.005);B(P,.12,.15,.14,0x2f3a36,[x,SY,z],mm,.008);}
    for(const z of[-4.6,-2.0,.2]){const p=pulley(P,[x,SY,z],.18,0x6a4a2a,5);spin.push([p,4.2]);}}
  // FLYWHEEL PRESS
  const PR=G(P,[-1.75,0,-3.3]);B(PR,.9,.22,.75,0x2a2f2c,[0,.11,0],mm);B(PR,.32,1.85,.4,gc,[0,1.12,-.15],mm,.012);B(PR,.34,.3,.62,gc,[0,1.95,-.05],mm,.012);B(PR,.5,.12,.42,gc,[0,.86,.12],mm,.01);B(PR,.4,.05,.34,0x8a9099,[0,.945,.12],mm,.006);
  for(const s of[-1,1])B(PR,.05,.62,.05,0x5a5f66,[s*.14,1.45,.12],mm,.005);const RAM=G(PR,[0,1.4,.12]);B(RAM,.2,.3,.2,0x8a9099,[0,0,0],mm,.008);B(RAM,.1,.1,.1,0x5a5f66,[0,-.2,0],mm,.006);
  C(PR,.045,.045,1.05,0x8a9099,[0,2.0,-.3],mm,.006).rotation.x=PI/2;const CR=G(PR,[0,2.0,.25]);C(CR,.1,.1,.05,0x8a9099,[0,0,0],mm,.006,16).rotation.x=PI/2;C(CR,.02,.02,.08,0xd9b54a,[.07,0,.03],null,.004,8).rotation.x=PI/2;
  const CON=LR(PR,.022,0x5a5f66,mm);rod(PR,[-.25,.14,.3],[.15,.18,.62],.02,0x5a5f66,.005);B(PR,.22,.03,.12,0x8a9099,[.2,.2,.66],mm,.005);D(PR,.24,.08,signT([['OKLA. STEEL WORKS',.55,.5]],'#d9b54a','#2a2420',256,80),[0,1.2,.056]);
  const FW=pulley(PR,[0,2.0,-.82],.56,0x2a3a34,6,.06);spin.push([FW,1]);const P1=pulley(P,[-1.75,SY,-4.12],.24,0x6a4a2a,5);spin.push([P1,.56/.24]);
  straps.push(strap(P,[-1.75-.24,SY],[-1.75-.56,2.0],.1,-4.06,-1),strap(P,[-1.75+.24,SY],[-1.75+.56,2.0],.1,-4.06,1));
  TO(P,.25,.012,0x5a3a1e,[-1.75,SY,-4.08],.005,PI);const wr=TO(P,.57,.012,0x5a3a1e,[-1.75,2.0,-4.08],.005,PI);wr.rotation.z=PI;
  // DRILL PRESS
  const DP=G(P,[1.95,0,-3.5]);B(DP,.6,.08,.5,0x2a2f2c,[0,.04,0],mm);C(DP,.05,.05,2.0,0x8a9099,[0,1.05,-.15],mm,.008);B(DP,.36,.06,.36,gc,[0,.85,.05],mm,.008);B(DP,.08,.08,.22,gc,[0,.85,-.07],mm,.006);
  B(DP,.28,.32,.45,gc,[0,1.75,0],mm,.01);C(DP,.035,.035,.25,0x8a9099,[0,1.48,.12],mm,.005);const CH=G(DP,[0,1.33,.12]);C(CH,.04,.025,.1,0x5a5f66,[0,0,0],mm,.005);for(let i=0;i<3;i++){const jw=B(CH,.012,.06,.025,0x8a9099,[.025,-.06,0],null,.003);jw.geometry.translate(0,0,0);jw.rotation.y=i*2*PI/3;jw.position.set(Math.cos(i*2*PI/3)*.02,-.06,-Math.sin(i*2*PI/3)*.02);}C(CH,.006,.006,.14,0xc9ced6,[0,-.14,0],null,.003,6);
  B(DP,.2,.03,.14,0x8a9099,[0,.9,.08],mm,.005);for(let i=0;i<3;i++){const a=i*2*PI/3;rod(DP,[.15,1.65,.05],[.15,1.65+Math.cos(a)*.16,.05+Math.sin(a)*.16],.008,0x8a9099,.003);S(DP,.02,0x1c1c1c,[.15,1.65+Math.cos(a)*.16,.05+Math.sin(a)*.16],null,.004);}
  const P2=pulley(DP,[0,2.05,-.25],.14,0x6a4a2a,4);spin.push([P2,3.2]);const P3=pulley(P,[1.95,SY,-3.75],.14,0x6a4a2a,4);spin.push([P3,3.2]);straps.push(strap(P,[1.95-.14,SY],[1.95-.14,2.05],.07,-3.71,-1),strap(P,[1.95+.14,SY],[1.95+.14,2.05],.07,-3.71,1));
  // FORGE with coals, hood + chimney, bellows, anvil, quench tub
  const FX=1.3,FZ=-5.35;B(P,1.1,.78,.8,bc,[FX,.39,FZ],rep(T.brick,.55,.4));B(P,1.14,.06,.84,0x3a3a3a,[FX,.8,FZ],mm,.008);B(P,.62,.04,.46,0x1c1c1c,[FX,.82,FZ],null,.005);
  const cmat=new THREE.MeshBasicMaterial({color:0xffffff}),CL=[];for(let i=0;i<46;i++){const s=R(.04,.075);CL.push([FX+R(-.27,.27),.85+R(0,.05),FZ+R(-.19,.19),s,s*.7,s,PK([0xff5a1a,0xffa21e,0xffd24a,0xff7a1a,0x2a1a10,0x3a2414]),R(0,3)]);}INST(P,US,cmat,CL,0);
  const FG1=glow(P,0xff7a1a,1.5,[FX,1.0,FZ],false),FG2=glow(P,0xffd070,.6,[FX,.9,FZ+.1],false);const FL=new THREE.PointLight(0xff8a3a,3,6,1.6);FL.position.set(FX,1.3,FZ+.7);P.add(FL);
  const hood=C(P,.2,.64,.7,0x4a4540,[FX,1.95,FZ],mm,.012,4);hood.rotation.y=PI/4;C(P,.16,.16,4.4,0x3a3530,[FX,4.5,FZ],mm,.01,14);for(const y of[2.8,3.8,4.8])TO(P,.165,.015,0x2a2520,[FX,y,FZ],.004).rotation.x=PI/2;
  const BL=G(P,[FX-.85,0,FZ+.05]);B(BL,.06,.6,.06,0x6b4226,[0,.3,0],T.grain,.006);S(BL,.24,0x8a5a2e,[0,.75,0],T.grime,.008,[1.3,.45,.9]);B(BL,.6,.03,.42,0x6b4226,[0,.66,0],T.grain,.006);B(BL,.6,.03,.42,0x6b4226,[0,.86,0],T.grain,.006);rod(BL,[-.3,.86,0],[-.75,1.3,0],.02,0x6b4226,.005);
  const AN=G(P,[FX-.55,0,FZ+.95]);C(AN,.2,.23,.45,0x8a6a48,[0,.225,0],T.bark,O,12);B(AN,.3,.06,.18,0x2a2c30,[0,.48,0],mm,.008);B(AN,.16,.09,.1,0x2a2c30,[0,.55,0],mm,.008);B(AN,.38,.1,.14,0x2a2c30,[0,.64,0],mm,.008);rod(AN,[.19,.64,0],[.38,.66,0],.05,0x2a2c30,.008,.01,10,mm);
  C(P,.24,.21,.4,0x8a5a2b,[FX+.75,.2,FZ+.75],T.plank,O,14);C(P,.22,.22,.02,MT(0x1c3a4a),[FX+.75,.38,FZ+.75],null,0,14);rod(P,[FX+.55,0,FZ+.42],[FX+.45,.95,FZ+.45],.012,0x2a2a2a,.004);rod(P,[FX+.6,0,FZ+.42],[FX+.47,.95,FZ+.42],.012,0x2a2a2a,.004);
  const smoke=SMK(P,10,0x9a948c,.35);
  // WELDING BENCH with half-built cart side frame, vise, welder, gas bottles, work lamp; sparks at the weld
  const WB=N(P,-1.35,-2.05,{ry:.12});B(WB,1.5,.07,.7,0x5a5f66,[0,.88,0],mm,.01);for(const sx of[-1,1])for(const sz of[-1,1])B(WB,.06,.85,.06,iron,[sx*.68,.43,sz*.3],mm,.006);B(WB,1.4,.04,.6,0x8a5a2b,[0,.25,0],T.plank,.006);
  B(WB,.18,.12,.16,gc,[.62,.98,.2],mm,.008);B(WB,.18,.1,.04,gc,[.62,.98,.31],mm,.006);rod(WB,[.62,.95,.33],[.62,.95,.48],.012,0x8a9099,.004);rod(WB,[.54,.95,.48],[.7,.95,.48],.01,0x8a9099,.004);
  for(const[a,b]of[[[-.6,.93,-.2],[.05,.93,.18]],[[-.6,.93,.18],[.05,.93,-.2]],[[.05,.93,.18],[.48,.93,.16]],[[.05,.93,-.2],[.4,.93,-.24]],[[-.6,.93,.18],[-.66,.93,-.25]]])rod(WB,a,b,.013,stl,.005);
  rod(WB,[-.15,.95,.25],[.05,1.02,.3],.012,0x2a2a2a,.004);B(WB,.07,.04,.04,0xb8743a,[.08,1.03,.31],null,.004);B(WB,.2,.06,.22,0x2a2a2a,[-.45,.95,.22],null,.006);D(WB,.12,.05,glassT,[-.45,.95,.332]);
  for(const[x,z]of[[.3,.22],[.38,.12]])S(WB,.06,0xb88a4a,[x,.95,z],T.fabric,.006,[1.4,.4,1]);rod(WB,[.15,.93,-.28],[.35,.93,-.3],.012,0x6b4226,.004);B(WB,.07,.05,.04,0x3a3d44,[.37,.94,-.3],null,.004);
  LIB.toolbox(WB,.3,0,{y:.27,s:.9});const lamp=G(WB,[-.6,.92,-.3]);rod(lamp,[0,0,0],[0,.45,.05],.012,0x2a2a2a,.004);rod(lamp,[0,.45,.05],[.2,.55,.15],.012,0x2a2a2a,.004);const sh=C(lamp,.03,.1,.12,TT(0x2f6b45,mm,{side:THREE.DoubleSide}),[.22,.5,.17],null,.006,14,true);sh.rotation.z=.6;S(lamp,.035,E(0xfff3c0,1.3),[.23,.47,.17],null,0);glow(lamp,0xffe6a0,.8,[.25,.42,.18],false);
  const sparks=SPARKS(WB,[-.28,.96,-.01],{n:44});
  const WL=G(P,[-2.25,0,-2.35]);B(WL,.45,.6,.4,0x2f3a5a,[0,.3,0],mm,.01);C(WL,.06,.06,.03,0xf6efe0,[-.1,.45,.205],null,.004,14).rotation.x=PI/2;C(WL,.05,.05,.04,0x1c1c1c,[.1,.45,.21],null,.004,12).rotation.x=PI/2;B(WL,.3,.06,.03,0x8a9099,[0,.62,0],null,.004);
  C(P,.09,.09,1.1,0x3f7a4a,[-2.3,.55,-1.75],mm,.01,14);C(P,.09,.09,1.1,0x7a2a2a,[-2.05,.55,-1.65],mm,.01,14);for(const[x,z]of[[-2.3,-1.75],[-2.05,-1.65]]){S(P,.09,0x8a9099,[x,1.1,z],mm,.008,[1,.6,1]);C(P,.035,.035,.08,0xd9b54a,[x,1.2,z],null,.004,10);}
  // tube racks, wheel bin, basket rack, crates
  const TL=[];for(const xp of[-3.6,-2.4,-1.2]){B(P,.08,1.7,.08,iron,[xp,.85,-5.65],mm,.008);for(const y of[.45,.95,1.45])B(P,.06,.05,.45,iron,[xp,y,-5.45],mm,.006);}
  for(const y of[.45,.95,1.45])for(let r=0;r<2;r++)for(let c=0;c<8;c++)TL.push([-2.4+R(-.08,.08),y+.045+r*.04,-5.62+c*.045+r*.02,.04,R(2.6,3.0),.04,PK([0xa8aeb6,0x9aa0a8,0x8a9099,0xc9ced6]),0,0,PI/2]);
  for(let i=0;i<10;i++)TL.push([-.95+i*.045,1.1,-5.72+R(0,.06),.035,2.2,.035,PK([0xa8aeb6,0x8a9099]),0,-.12,R(-.05,.05)]);INST(P,UC,MT(0xffffff,mm),TL,.004);
  const BX=G(P,[.95,0,-2.75]);B(BX,.62,.05,.47,0x8a5a2b,[0,.03,0],T.plank,.006);for(const s of[-1,1]){B(BX,.62,.45,.04,0xa66a36,[0,.25,s*.215],T.plank,.006);B(BX,.04,.45,.47,0xa66a36,[s*.29,.25,0],T.plank,.006);}stencil(BX,.4,.14,inkT('WHEELS 5 IN.','#2a2420'),[0,.3,.237]);
  const WL1=[],WL2=[];for(let i=0;i<26;i++){const p=[R(-.24,.24),.3+R(0,.2),R(-.17,.17)],r=[R(-1,1),R(0,3),R(-1,1)];WL1.push([...p,.1,.03,.1,0x262626,r[1],r[0],r[2]]);WL2.push([...p,.062,.034,.062,0xd8322a,r[1],r[0],r[2]]);}
  for(const[x,z]of[[-.55,.35],[.43,.25]]){WL1.push([x,.016,z,.1,.03,.1,0x262626]);WL2.push([x,.017,z,.062,.034,.062,0xd8322a]);}INST(BX,UC,MT(0xffffff),WL1,.005);
  INST(BX,UC,MT(0xffffff,mm),WL2,0);
  const BR=G(P,[0,0,-5.6]);for(const sx of[-1,1])B(BR,.05,1.25,.5,0x8a5a2b,[sx*.7,.62,0],T.plank,.006);for(const y of[.06,.55,1.04]){B(BR,1.44,.04,.5,0xa66a36,[0,y,0],T.plank,.006);for(const sx of[-1,1])basket(BR,.53,.48,.2,[sx*.32,y+.02,0]);}
  basket(BR,.53,.48,.2,[-.32,1.29,0]);
  const crate=(x,y,z,ry,lab)=>{const c=N(P,x,z,{y,ry});B(c,.7,.5,.5,0xc4914f,[0,.25,0],T.plank,.008);for(const s of[-1,1])B(c,.05,.5,.52,0x8a5a2b,[s*.33,.25,0],T.grain,.006);stencil(c,.5,.16,inkT(lab,'#3a2a1a'),[0,.27,.256]);};
  crate(-2.6,0,-4.3,.1,'FOLDING CARRIERS');crate(-2.55,.5,-4.32,-.05,'HANDLE GRIPS');crate(2.7,0,-3.9,-.2,'WIRE BASKETS');
  // chain hoist on an I-beam with a swaying bundle of tubes
  B(P,6.4,.16,.02,0xd8572a,[0,4.78,-3.0],mm,.005);for(const y of[4.7,4.86])B(P,6.4,.02,.1,0xd8572a,[0,y,-3.0],mm,.005);
  const HO=G(P,[.55,4.6,-3.0]);B(HO,.22,.1,.16,0x3a4048,[0,.05,0],mm,.008);const hb=C(HO,.15,.15,.13,0xf2c230,[0,-.15,0],mm,.01,18);hb.rotation.x=PI/2;
  const LG=new THREE.TorusGeometry(.5,.16,5,10),ch=[],hd=G(HO,[0,-.3,0]),hc=[];for(let i=0;i<52;i++)ch.push([0,-i*.036,0,.032,.05,.032,0x5a5f66,i%2?PI/2:0]);INST(hd,LG,MT(0xffffff,mm),ch,0);
  for(let i=0;i<34;i++)for(const s of[-1,1])hc.push([s*.16,-.05-i*.036,.02,.028,.045,.028,0x5a5f66,i%2?PI/2:0]);INST(HO,LG,MT(0xffffff,mm),hc,0);
  const hk=TO(hd,.05,.014,0x5a5f66,[0,-1.92,0],.005,PI*1.4);hk.rotation.z=PI*.8;for(const s of[-1,1])rod(hd,[0,-1.96,0],[s*.5,-2.28,0],.008,0x6b4a2a,.003);
  const BU=[];for(let i=0;i<9;i++)BU.push([R(-.06,.06),-2.32+(i%3)*.045,-.045+Math.floor(i/3)*.045,.04,1.5,.04,PK([0xa8aeb6,0x9aa0a8]),0,0,PI/2]);INST(hd,UC,MT(0xffffff,mm),BU,.004);for(const s of[-1,1])TO(hd,.08,.012,0x6b4a2a,[s*.5,-2.28,0],.004).rotation.y=PI/2;
  // oil drums
  const drum=(x,z,c,lab,lie)=>{const g=N(P,x,z,{y:lie?.29:0,ry:R(-.4,.4)}),q=G(g);if(lie){q.rotation.x=PI/2;q.position.z=-.44;}C(q,.29,.29,.88,c,[0,.44,0],mm,.01,20);for(const y of[.29,.59])TO(q,.292,.014,c,[0,y,0],.005).rotation.x=PI/2;TO(q,.27,.02,0x3a3a3a,[0,.88,0],.005).rotation.x=PI/2;C(q,.04,.04,.03,0x8a9099,[.15,.89,0],null,.004,8);
    stencil(q,.32,.16,inkT(lab),[0,.62,.292]);return g;};drum(2.25,-1.75,0xc0392b,'OIL');drum(2.62,-2.25,0x2f5a8a,'GREASE');drum(2.05,-2.55,0xc0392b,'OIL',1);drum(-2.6,-3.0,0x3f6b3a,'SOLVENT');drum(-2.95,-2.55,0x2f5a8a,'OIL');
  // hanging enamel lamps, wall signs, clock
  const lamps=[];for(const[x,y,z]of[[-1.6,3.3,-1.2],[1.6,3.3,-1.2],[0,3.6,-3.6],[-2.6,3.6,-4.6],[2.6,3.6,-4.6]]){const g=G(P,[x,YB,z]);rod(g,[0,0,0],[0,y-YB,0],.008,0x2a2a2a,.003);C(g,.05,.3,.18,TT(0x2f6b45,mm,{side:THREE.DoubleSide}),[0,y-YB-.08,0],null,.008,18,true);S(g,.055,E(0xfff3c0,1.3),[0,y-YB-.15,0],null,0);glow(g,0xffd98a,1.1,[0,y-YB-.2,0],false);lamps.push(g);}
  const LT=new THREE.PointLight(0xffd59a,4,10,1.5);LT.position.set(0,3.1,-1.6);P.add(LT);
  D(P,.9,.45,signT([['SAFETY',.36,.36],['FIRST',.74,.36]],'#2e7d32','#fff6e6',256,128,'#fff6e6'),[-1.3,3.2,ZB+.01]);D(P,.7,.5,signT([['ORDER No. 37',.25,.2],['50 CARRIERS',.55,.26],['BY FRIDAY',.82,.2]],'#2a2c28','#f2efe6',256,180),[-1.3,2.3,ZB+.01]);
  const ck=G(P,[-1.3,4.3,ZB+.04]);C(ck,.24,.24,.05,0xf2c230,[0,0,0],mm,.008,24).rotation.x=PI/2;add(ck,new THREE.CircleGeometry(.2,24),TT(0xffffff,T.clock),[0,0,.03]);D(P,.4,.3,signT([['NO',.3,.3],['SMOKING',.7,.3]],'#c62828','#fff',128,96),[2.0,2.4,ZB+.01]);
  // foreground scraps: bolts, offcuts, wrench, plates, shavings, oil can, a spare wheel
  const NL=[];for(let i=0;i<34;i++){const x=R(-1.35,1.35),z=R(.3,1.5);if(Math.abs(x)<.45&&z<.9)continue;NL.push([x,.012,z,R(.03,.05),.022,R(.03,.05),PK([0x8a9099,0x6a6e74,0xb8a070]),R(0,3)]);}INST(P,new THREE.CylinderGeometry(.5,.5,1,6),MT(0xffffff,mm),NL,.004);
  for(const[a,b]of[[[-.9,.03,1.05],[-.45,.03,1.2]],[[.55,.03,1.3],[1.0,.03,1.05]],[[-1.2,.03,.55],[-.95,.03,.85]],[[.7,.025,.55],[1.05,.025,.7]]])rod(P,a,b,.02,stl,.005);
  const wr2=G(P,[.75,.015,.95]);wr2.rotation.y=.6;B(wr2,.28,.015,.035,0x8a9099,[0,0,0],mm,.004);TO(wr2,.035,.012,0x8a9099,[.16,0,0],.004,PI*1.6).rotation.x=PI/2;
  for(let i=0;i<3;i++)B(P,.45,.025,.32,0x6a6e74,[1.05+i*.02,.0125+i*.025,.75-i*.02],mm,.005).rotation.y=i*.12;for(let i=0;i<9;i++)TO(P,.025,.005,0xc9ced6,[R(-1.3,1.3),.008,R(.4,1.4)],0,PI*1.5).rotation.x=PI/2;
  LA(P,[[0,0],[.08,0],[.08,.12],[.03,.16],[.012,.26],[0,.26]],0xc0392b,[-.72,0,1.15],mm,.006,14);const sw=G(P,[.28,.05,1.0]);sw.rotation.x=PI/2;C(sw,.05,.05,.03,0x262626,[0,0,0],null,.006,18);C(sw,.03,.03,.034,0xd8322a,[0,0,0],null,.004,14);
  const motes=MOTES(P,70,-3.3,3.3,.4,5,-5.6,-2.4),SHM=[];for(const x of wins){SHM.push(quad(P,[x-.8,5.3,ZB-.1],[x+.8,5.3,ZB-.1],[x+1.3,.02,-2.3],[x-.3,.02,-2.3],ADDM(0xffe2a0,.15,shaftT)).material,quad(P,[x-.8,3.2,ZB-.1],[x+.8,3.2,ZB-.1],[x+1.1,.02,-3.9],[x-.5,.02,-3.9],ADDM(0xffe2a0,.08,shaftT)).material);}
  // world-space position of the weld (for cameras / story)
  WB.updateMatrixWorld(true);
  return{cam:[0,.75,3,0,1.1,-.2],fov:58,sparks,flywheel:FW,press:PR,spots:{A:[-.7,-.3],B:[.7,-.3],C:[-1.05,-1.35],prop:[0,0,-.6]},
    cams:{wide:{cam:[0,3.3,6.2,0,2.4,-3.2],fov:60},bench:{cam:[-.35,1.25,.35,-1.5,1.0,-2.05],fov:45},flywheel:{cam:[-.4,1.4,.4,-1.75,2.1,-3.8],fov:50}},
    update:t=>{const th=t*2.4;spin.forEach(([g,r])=>g.rotation.z=-th*r);straps.forEach(s=>s.tick(th*.56));const ca=-th;CR.rotation.z=ca;const py=2.0+.07*Math.sin(ca),px=.07*Math.cos(ca);RAM.position.y=1.4+.07*Math.sin(ca);CON.set([px,py,.3],[0,RAM.position.y+.15,.24]);
      CH.rotation.y=t*14;const fl=.78+.14*Math.sin(t*13)+.08*Math.sin(t*7.3+1);cmat.color.setScalar(fl);FG1.scale.setScalar(1.5*fl);FG2.scale.setScalar(.6+.15*Math.sin(t*17));FL.intensity=3*fl;
      smoke.tick(t,FX,1.55,FZ+.3,{sp:.07,h:3.3,s:.45,dx:.35,dz:.4});sparks.update(t);motes.tick(t);SHM.forEach((m,i)=>m.opacity=(i%2?.08:.15)*(.85+.15*Math.sin(t*.7+i)));
      hd.rotation.z=.035*Math.sin(t*1.1);hd.rotation.x=.02*Math.sin(t*.8+1);lamps.forEach((g,i)=>g.rotation.z=.015*Math.sin(t*.9+i*1.3));}};};
const roadT=tx(256,256,(x,w,h)=>{x.fillStyle='#4a3028';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=-1;q<5;q++){const v=.72+rnd()*.28;x.fillStyle=`rgb(${170*v|0},${96*v|0},${70*v|0})`;x.fillRect(q*64+(r%2)*32+2,r*32+2,60,28);}speck(x,w,h,300,['#3a2620','#c98a6a','#7a5a4a'],1,3,.2,.5);});
// sloped produce tray full of fruit (instanced); origin = front-bottom centre; fruit = [[col,r],..]
const tray=(P,x,y,z,w,d,tilt,fruit,ry=0)=>{const g=G(P,[x,y,z]);g.rotation.set(tilt,ry,0,'YXZ');B(g,w,.04,d,0x9a6a3a,[0,.02,-d/2],T.plank,.006);for(const s of[-1,1])B(g,.03,.14,d,0x8a5a2b,[s*(w/2-.015),.07,-d/2],T.grain,.005);B(g,w,.14,.03,0x8a5a2b,[0,.07,-.015],T.grain,.005);B(g,w,.14,.03,0x8a5a2b,[0,.07,-d+.015],T.grain,.005);
  const L=[];for(let layer=0;layer<2;layer++)for(let i=0;i<w*d*(layer?90:160);i++){const[c,r]=PK(fruit);const q=r*R(.9,1.1);L.push([R(-w/2+.05,w/2-.05),.04+q+layer*r*1.1,R(-d+.05,-.05),q*2,q*1.9,q*2,new THREE.Color(c).multiplyScalar(R(.85,1.1)).getHex(),R(0,3)]);}INST(g,US,MT(0xffffff),L,.005);return g;};
const leafGeo=(()=>{const s=new THREE.Shape();s.moveTo(0,-.04);s.quadraticCurveTo(.03,0,0,.04);s.quadraticCurveTo(-.03,0,0,-.04);return new THREE.ShapeGeometry(s);})();
const pigeon=(P,x,z,ry)=>{const g=N(P,x,z,{ry});S(g,.07,0x8a8f9a,[0,.08,0],null,.006,[1.4,.85,.9]);const h=G(g,[.08,.13,0]);S(h,.035,0x6a7080,[0,0,0],null,.005);C(h,.004,.01,.03,0xd9a050,[.04,-.005,0],null,.003,6).rotation.z=-PI/2;S(h,.008,0x111111,[.02,.01,.025],null,0);
  for(const s of[-1,1])rod(g,[0,.02,s*.02],[0,.05,s*.02],.004,0xd86a5a,0);B(g,.08,.012,.05,0x5a5f6a,[-.11,.09,0],null,.004).rotation.z=.3;g.head=h;return g;};

// ---------- MAIN STREET SET (1930s): corner grocery with big painted sign, open doors and stocked display windows behind the actors; brick street running to the horizon with storefront
// facades, telegraph poles + wires, lamp posts, parked 1930s cars and one driving up slowly, bunting, awnings, pigeons, drifting leaves, sky with clouds and birds
// o: sign (grocery sign text, default 'HUMPTY DUMPTY'), sub (line under it). Returns {cam,fov,update,spots,cams,car,store}
LIB.scene_street=(P,o={})=>{const K=KIT.set({ground:'grass',blades:'cobble',nopeb:true,far:null,hills:'green',scatter:{rocks:0,grass:0,flowers:0,bushes:0},pieces:[['barn',-9,-42,{}],['silo',-5.5,-46],['house',9.5,-40,{wall:0xf6d9a8,roof:0xb5553a}],['windmill',13,-50,{s:1.2}],['house',-14,-38,{wall:0xcfe3d4,roof:0x5b6f86}]]});P.add(K);
  const grn=0x23604a,crm=0xf3e3c0,brk=0xb5523a,X0=-4.2,X1=-.2,ZF=-3.4,RX0=.6,RX1=4.0,FR=4.6;
  // ground: brick roads, concrete sidewalks, curbs, far fields
  flat(P,60,11,TT(0xffffff,rep(roadT,68,12.5)),[0,.004,6.4]);flat(P,RX1-RX0,76,TT(0xffffff,rep(roadT,3.9,86)),[(RX0+RX1)/2,.004,-37.1]);flat(P,180,80,TT(0x86b24c,rep(T.grime,40,18)),[0,-.006,-74]);
  const sw=(x0,x1,z0,z1)=>flat(P,x1-x0,z1-z0,TT(0xffffff,rep(T.slab,(x1-x0)/1.8,(z1-z0)/1.8)),[(x0+x1)/2,.012,(z0+z1)/2]);sw(-14,RX0,ZF,.9);sw(RX1,14,ZF,.9);sw(X1,RX0,-34,ZF);sw(RX1,FR,-34,ZF);
  const curb=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1];const m=B(P,Math.abs(dx)+.12,.09,Math.abs(dz)+.12,0xb9b3a8,[(a[0]+b[0])/2,.045,(a[1]+b[1])/2],T.slab,.008);m.castShadow=false;};curb([-14,.95],[RX0,.95]);curb([RX0,.95],[RX0,-34]);curb([RX1,.95],[14,.95]);curb([RX1,.95],[RX1,-34]);
  // ---- the corner grocery
  const ST=G(P);B(ST,4.0,2.5,5.6,brk,[-2.2,4.55,-6.2],rep(T.brick,2,1.25),.02);B(ST,4.3,.22,5.9,crm,[-2.2,5.9,-6.2],T.grime,.015);B(ST,4.4,.1,6.0,crm,[-2.2,6.06,-6.2],null,.012);for(let i=0;i<8;i++)B(ST,.16,.1,.1,crm,[X0+.25+i*.5,5.75,ZF+.03],null,.006);for(let i=0;i<11;i++)B(ST,.1,.1,.16,crm,[X1+.03,5.75,ZF-.25-i*.5],null,.006);
  B(ST,.25,3.3,5.6,brk,[X1-.125,1.65,-6.2],rep(T.brick,2,1.6),.015);B(ST,.25,3.3,5.6,brk,[X0+.125,1.65,-6.2],rep(T.brick,2,1.6),.015);B(ST,3.8,3.3,3.3,brk,[-2.2,1.65,-7.35],rep(T.brick,2,1.6),0);B(ST,4.0,.2,.2,crm,[-2.2,3.35,ZF-.05],null,.01);
  flat(ST,3.75,2.3,TT(0xffffff,rep(T.floor,1.8,1.1)),[-2.2,.015,-4.55]);B(ST,3.8,.1,2.3,0x6b4226,[-2.2,3.25,-4.55],T.plank,0).castShadow=false;
  const shelfT=tx(512,384,(x,w,h)=>{x.fillStyle='#7a4a26';x.fillRect(0,0,w,h);for(let r=0;r<5;r++){const y=30+r*70;x.fillStyle='#3a2414';x.fillRect(0,y+52,w,10);let q=6;while(q<w-20){const k2=PK(['c','b','j']),cw=k2==='b'?22:16,chh=k2==='b'?44:34,c=PK(['#d8322a','#2f6fbf','#f2c230','#43a047','#e8833a','#f6efe0','#8e44ad']);x.fillStyle=c;x.fillRect(q,y+52-chh,cw,chh);x.fillStyle='rgba(255,255,255,.7)';x.fillRect(q+2,y+52-chh*.6,cw-4,chh*.25);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(q+cw-3,y+52-chh,3,chh);q+=cw+3;}}x.fillStyle='rgba(255,210,140,.18)';x.fillRect(0,0,w,h);});
  D(ST,3.7,3.0,shelfT,[-2.2,1.6,-5.65]);B(ST,1.3,.95,.5,0x8a5a2b,[-3.2,.475,-4.95],T.plank,.008);B(ST,1.36,.05,.56,0x6b4226,[-3.2,.97,-4.95],T.grain,.006);LIB.barrel(ST,-1.5,-5.1,{s:.85});LIB.crate(ST,-2.3,-5.2,{s:.8,ry:.3});
  const IG=glow(ST,0xffc070,2.6,[-1.6,2.2,-4.6],false);IG.material.opacity=.55;S(ST,.06,E(0xfff3c0,1.3),[-1.6,2.7,-4.6],null,0);rod(ST,[-1.6,3.2,-4.6],[-1.6,2.76,-4.6],.006,0x222222,0);
  // storefront: piers, kick panels, display windows, open double door, sign boards, awning
  const pier=(x,w)=>B(ST,w,3.3,.14,grn,[x,1.65,ZF],T.grain,.01);pier(-4.05,.3);pier(-2.15,.2);pier(-1.2,.1);pier(-.325,.25);B(ST,4.0,.2,.16,grn,[-2.2,2.45,ZF+.01],T.grain,.01);
  for(const[x0,x1]of[[-3.9,-2.25],[-2.05,-1.25]]){const w=x1-x0,cx=(x0+x1)/2;B(ST,w,.6,.12,grn,[cx,.3,ZF],T.grain,.01);B(ST,w-.12,.42,.02,0x2f7a5e,[cx,.3,ZF+.07],null,.004);B(ST,w+.04,.05,.2,crm,[cx,.62,ZF+.04],null,.006);
    const gl=add(ST,new THREE.PlaneGeometry(w,1.75),new THREE.MeshBasicMaterial({color:0xe6f4ff,transparent:true,opacity:.16,depthWrite:false}),[cx,1.475,ZF-.02]);gl.castShadow=false;gl.userData.keep=1;
    B(ST,w,.05,.08,crm,[cx,2.1,ZF],null,.006);for(let i=1;i<4;i++)B(ST,.025,.25,.06,crm,[x0+i*w/4,2.23,ZF],null,.004);
    for(let i=0;i<3;i++){const h=.14+i*.14;B(ST,w-.06,h,.12,i%2?0xf6efe0:0xc0392b,[cx,.6+h/2,ZF-.25-i*.12],T.fabric,.006);}}
  const CN=[];const pyr=(cx,y,z,n,c)=>{for(let r=0;r<n;r++)for(let i=0;i<n-r;i++)CN.push([cx+(i-(n-r-1)/2)*.075,y+.05+r*.1,z,.07,.1,.07,c]);};pyr(-1.65,1.02,ZF-.49,4,0xd8322a);pyr(-1.65,.74,ZF-.25,5,0x2f6fbf);pyr(-3.5,1.02,ZF-.49,4,0xf2c230);pyr(-2.75,1.02,ZF-.49,3,0x43a047);pyr(-3.1,.74,ZF-.25,6,0xe8833a);pyr(-3.1,.88,ZF-.37,5,0x8e44ad);INST(ST,UC,MT(0xffffff,canT),CN,.004);
  for(let i=0;i<3;i++){const b=TO(ST,.09,.022,0xffd24a,[-1.45+i*.04,1.85,ZF-.3],.005,PI*.7);b.rotation.z=-PI*.85+i*.15;}rod(ST,[-1.42,2.1,ZF-.3],[-1.42,1.9,ZF-.3],.004,0x444444,0);
  stencil(ST,.22,.14,signT([['5¢',.55,.75]],'#fff6e6','#c62828',96,64),[-1.92,.82,ZF-.17]);const stand=(x,w,fr)=>{for(const s of[-1,1]){B(ST,.04,.62,.04,0x6b4226,[x+s*(w/2-.04),.31,ZF+.53],T.grain,.004);B(ST,.04,.78,.04,0x6b4226,[x+s*(w/2-.04),.39,ZF+.16],T.grain,.004);}tray(ST,x,.6,ZF+.55,w,.42,.38,fr);};stand(-1.65,.75,[[0xd8322a,.035],[0xc0392b,.035],[0x8fbf3a,.035]]);stand(-3.1,1.3,[[0xff9a1e,.035],[0xffd24a,.03],[0xff9a1e,.035]]);
  const door=(hx,dir)=>{const g=G(ST,[hx,0,ZF-.02]);g.rotation.y=dir*1.2;const L=G(g,[dir*.175,0,0]);B(L,.35,.9,.05,grn,[0,.45,0],T.grain,.008);for(const s of[-1,1])B(L,.05,1.35,.05,grn,[s*.15,1.575,0],T.grain,.006);B(L,.35,.06,.05,grn,[0,2.22,0],T.grain,.006);
    D(L,.26,1.25,glassT,[0,1.55,.028]);D(L,.26,1.25,glassT,[0,1.55,-.028],PI);S(L,.025,0xd9b54a,[-dir*.13,1.0,.04],null,.004);B(L,.24,.04,.03,0xd9b54a,[0,.75,.035],null,.004);return g;};door(-1.15,1);door(-.45,-1);
  B(ST,.75,.06,.3,0x9a958c,[-.8,.03,ZF+.12],T.slab,.006);D(ST,.66,.22,signT([['OPEN',.55,.7]],'#c62828','#fff6e6',192,64),[-.8,2.35,ZF+.081]);
  const sg=o.sign||'HUMPTY DUMPTY',bigT=tx(1024,420,(x,w,h)=>{x.fillStyle='#f6e7c4';x.fillRect(0,0,w,h);x.strokeStyle='#23604a';x.lineWidth=22;x.strokeRect(14,14,w-28,h-28);x.strokeStyle='#c62828';x.lineWidth=6;x.strokeRect(36,36,w-72,h-72);
    fitTxt(x,sg,w/2+6,h*.43+6,w*.84,210,'#5a1a10');fitTxt(x,sg,w/2,h*.43,w*.84,210,'#d22b2b',undefined,['#3a1a10',10]);fitTxt(x,o.sub||'GROCERY  ·  MEATS  ·  PRODUCE',w/2,h*.8,w*.7,56,'#23604a','Anton');speck(x,w,h,160,['rgba(120,90,50,.3)','rgba(255,255,255,.4)'],1,4,.2,.5);});
  B(ST,1.95,.82,.08,grn,[-1.125,2.95,ZF+.06],T.grain,.012);D(ST,1.85,.74,bigT,[-1.125,2.95,ZF+.105]);B(ST,2.1,.82,.06,grn,[-3.15,2.95,ZF+.05],T.grain,.012);D(ST,2.0,.66,signT([['FRESH FRUITS',.36,.36],['& VEGETABLES',.74,.3]],'#23604a','#f6e7c4',512,170,'#f6e7c4'),[-3.15,2.95,ZF+.085]);
  const AW=LIB.awning(ST,-2.2,2.5,ZF+.05,3.95,{a:'#2e7d32',b:'#fff6e6',d:.85});
  for(const x of[-3.5,-2.2,-.9])LIB.window(ST,x,4.45,ZF+.02,{w:.78,h:1.2,frame:crm,curtain:PK([0xf2c230,0xff9ec4,0xf3efe4]),box:0x6b4226,streak:false});for(const z of[-4.4,-6.2,-8.0])LIB.window(ST,X1+.02,4.45,z,{ry:PI/2,w:.78,h:1.2,frame:crm,curtain:0xf3efe4,streak:false});
  const muralT=tx(1024,360,(x,w,h)=>{x.clearRect(0,0,w,h);fitTxt(x,sg,w/2,h*.36,w*.94,170,'#f3ead6');fitTxt(x,'GROCERIES  ·  FRESH DAILY',w/2,h*.8,w*.8,80,'#f2c230');});stencil(ST,5.0,1.75,muralT,[X1+.012,1.85,-6.2],PI/2).material.opacity=.92;
  
  // sidewalk life in front of the store
  const SB=N(P,-.12,-2.55,{ry:-.35});for(const s of[-1,1]){const pnl=G(SB,[0,0,s*.15]);pnl.rotation.x=-s*.18;B(pnl,.5,.75,.03,0x6b4226,[0,.4,0],T.grain,.006);D(pnl,.44,.62,signT([['TODAY',.14,.13],['EGGS',.34,.17],['15¢ DOZ',.5,.13],['COFFEE',.72,.17],['19¢ LB',.88,.13]],'#26332c','#f6f3ee',192,280),[0,.42,s*.018],s>0?0:PI);}
  LIB.mailbox(P,-2.45,-2.55,{col:0x4a5a2a});LIB.bench(P,-3.45,-2.75,{w:1.2});LIB.barrel(P,-4.4,-2.85,{s:.8});const pg=[pigeon(P,-1.35,-2.2,.6),pigeon(P,-1.15,-2.45,-2.2),pigeon(P,.95,-2.0,2.6)];
  // corner lamp post, street lamps, telegraph poles + wires, trees
  LIB.lampPost(P,.32,-3.05,{});for(const z of[-10,-17,-24,-31])LIB.lampPost(P,.32,z,{});
  const PL=[-3.2,-9,-15,-21,-27,-33,-39],ins=[];for(const z of PL){const g=G(P,[4.3,0,z]);C(g,.07,.1,6.6,0x7a5a3a,[0,3.3,0],T.grain,O,10);for(const[y,w]of[[6.15,1.5],[5.65,1.1]]){B(g,w,.09,.09,0x8a6a48,[0,y,0],T.grain,.008);for(const xx of(w>1.2?[-.65,-.3,.3,.65]:[-.45,.45])){C(g,.022,.028,.07,0x3f8a6a,[xx,y+.08,0],null,.004,8);ins.push([4.3+xx,y+.12,z]);}}rod(g,[-.5,5.65,0],[0,5.2,0],.015,0x6b4a2a,.004);}
  const wp=[];for(let i=0;i+6<ins.length;i++){const a=ins[i],b=ins[i+6];if(Math.abs(a[0]-b[0])>.01)continue;for(let j=0;j<10;j++){const f0=j/10,f1=(j+1)/10,sag=f=>.35*4*f*(1-f);wp.push(lerp(a[0],b[0],f0),lerp(a[1],b[1],f0)-sag(f0),lerp(a[2],b[2],f0),lerp(a[0],b[0],f1),lerp(a[1],b[1],f1)-sag(f1),lerp(a[2],b[2],f1));}}
  for(const a of ins.slice(0,4)){const b=[X1,5.4,ZF-.2];for(let j=0;j<10;j++){const f0=j/10,f1=(j+1)/10,sg2=f=>.5*4*f*(1-f);wp.push(lerp(a[0],b[0],f0),lerp(a[1],b[1],f0)-sg2(f0),lerp(a[2],b[2],f0),lerp(a[0],b[0],f1),lerp(a[1],b[1],f1)-sg2(f1),lerp(a[2],b[2],f1));}}
  const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));P.add(new THREE.LineSegments(wg,new THREE.LineBasicMaterial({color:0x2a2420})));
  for(const[x,z]of[[.3,-13.5],[.3,-20.5],[4.3,-12],[4.3,-24],[-3,-40],[-6,-44],[7,-36],[11,-44],[-11,-48]])LIB.streetTree(P,x,z,{ts:R(.9,1.15)});
  // facades receding along the street
  const shops=['HARDWARE','DRUGS','BARBER','CAFE','BANK','BAKERY','DRY GOODS','TAILOR','SHOES','HOTEL','FEED & SEED'],cols=[0xc96a4a,0xe0b07a,0x9ab0c8,0xd98a6a,0xf0d9a0,0xb57a5a,0xcfd9c0,0xe8c0a0];
  [-11.2,-15.4,-19.6,-23.8,-28].forEach((z,i)=>LIB.facade(P,X1,z,{ry:PI/2,w:4.2,fl:2+(i%2),col:cols[i%cols.length],brick:i%2===0,lit:0,shop:{sign:shops[i],a:PK(['#e53935','#2e7d32','#1e5aa8','#f2a51a']),b:'#fff6e6',signBg:'#23302a',ink:'#f2c230'},roof:i===2}));
  [-5.5,-9.7,-13.9,-18.1,-22.3,-26.5,-30.7].forEach((z,i)=>LIB.facade(P,FR,z,{ry:-PI/2,w:4.2,fl:2+((i+1)%2),col:cols[(i+3)%cols.length],brick:i%2===1,lit:0,shop:{sign:shops[(i+5)%shops.length],a:PK(['#e53935','#2e7d32','#1e5aa8','#f2a51a']),b:'#fff6e6',signBg:'#2a2420',ink:'#fff3c0'},roof:i===3}));
  // bunting across the street and along the store; cars
  const BU=[LIB.bunting(P,[X0+.1,3.75,ZF+.12],[X1-.05,3.75,ZF+.12],{sag:.2}),LIB.bunting(P,[X1,4.7,-4.3],[FR,4.7,-4.6],{sag:.6}),LIB.bunting(P,[X1,4.5,-10],[FR,4.5,-10.3],{sag:.55}),LIB.bunting(P,[X1,4.6,-16],[FR,4.6,-16.2],{sag:.5})];
  oldCar(P,3.35,-6.8,{ry:PI/2,col:0x6e1f2b});oldCar(P,1.22,-14.5,{ry:-PI/2,col:0x1c1c20});const MC=oldCar(P,2.25,-70,{ry:-PI/2,col:0x2f5a8a});
  // foreground: crate of cabbages, newspaper, apples, tufts by the curb, fallen leaves, hydrant
  const fc=N(P,-1.0,.78,{ry:.35});B(fc,.5,.04,.4,0xc4914f,[0,.02,0],T.plank,.006);for(const s of[-1,1]){B(fc,.5,.22,.03,0xc4914f,[0,.13,s*.185],T.plank,.006);B(fc,.03,.22,.4,0xc4914f,[s*.235,.13,0],T.plank,.006);}for(let i=0;i<6;i++)S(fc,.09,PK([0x8fc35a,0x9acd5a,0x7ab34a]),[-.13+(i%3)*.13,.2,-.08+Math.floor(i/3)*.16],T.leaf,.008);
  D(P,.36,.45,LIB.T.news,[.35,.016,1.05]).rotation.set(-PI/2,0,.4);for(const[x,z]of[[.12,.7],[-.4,1.15]])S(P,.035,0xd8322a,[x,.035,z],null,.005);LIB.hydrant(P,.6,.62,{s:.85});
  LIB.tufts(P,-1.3,-3.25,1.6,.2,10,.5);LIB.tufts(P,.55,-8,.1,8,14,.5);LIB.tufts(P,RX1+.1,-12,.1,14,14,.5);
  const LF=[],lfm=[0x8fbf4f,0xe8a030,0xd8572a,0xf2c230].map(c=>MT(c,null,{side:THREE.DoubleSide}));for(let i=0;i<14;i++){const m=add(P,leafGeo,PK(lfm));m.castShadow=false;m.p=[R(-1.8,1.8),R(-3,.6),R(0,7),R(.6,1)];LF.push(m);}
  for(let i=0;i<22;i++){const m=add(P,leafGeo,PK(lfm),[R(-1.6,1.4),.014,R(-3,1.2)]);m.rotation.set(-PI/2,0,R(0,6));m.scale.setScalar(R(.8,1.3));m.castShadow=false;}
  let cs=[];K.traverse(q=>{if(q.isSprite&&q.material.map&&q.material.map.image&&q.material.map.image.width===1024)cs.push(q);});[[-5,13,12],[3,16,12],[-2,22.5,13],[7,24,12],[9,10,9]].forEach(([x,y,kk],i)=>{if(!cs.length)return;const c=cs[i%cs.length].clone();c.position.set(x,y*.85,-30);c.scale.set(kk,kk*.5,1);P.add(c);});
  const flags=BU.flatMap(g=>g.children.slice(1));
  return{cam:[0,.75,3,0,1.1,-.2],fov:58,car:MC,store:ST,spots:{A:[-.75,-.35],B:[.45,-.25],C:[-.8,-2.85],prop:[-.1,0,-1.0]},
    cams:{wide:{cam:[1.3,2.2,8,1.0,2.1,-6],fov:58},street:{cam:[2.3,1.5,-1.2,2.3,1.6,-30],fov:52},store:{cam:[-.5,1.35,.9,-1.05,1.75,-3.4],fov:50}},
    update:t=>{K.update(t);flags.forEach((f,i)=>f.rotation.x=.28*Math.sin(t*3.3+i*.7)+.08*Math.sin(t*7.1+i));AW.rotation.x=.025*Math.sin(t*1.7);
      const u=(t*1.6)%55;MC.position.z=-75+u;MC.visible=u<54;MC.wheels.forEach(w=>w.rotation.z=-u/.3);
      LF.forEach(m=>{const[x,z,ph,sp]=m.p,u2=((t*.12*sp+ph/7)%1);m.position.set(x+.35*Math.sin(t*1.3+ph),4.2-u2*4.2,z+.2*Math.cos(t*.9+ph));m.rotation.set(t*2+ph,t*1.3,t*.7+ph);});
      pg.forEach((g,i)=>{const b=Math.max(0,Math.sin(t*4+i*2));g.head.position.y=.13-.06*b*b;g.head.rotation.z=-.9*b*b;});}};};
// ---------- house helpers
const skyT=night=>tx(512,384,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);if(night){g.addColorStop(0,'#070b2a');g.addColorStop(.6,'#1d2460');g.addColorStop(1,'#4a3a74');}else{g.addColorStop(0,'#5fb0ee');g.addColorStop(.65,'#bfe3f7');g.addColorStop(1,'#ffe3b8');}x.fillStyle=g;x.fillRect(0,0,w,h);
  if(night){for(let i=0;i<140;i++){x.fillStyle=`rgba(255,255,240,${R(.3,1)})`;x.fillRect(rnd()*w,rnd()*h*.7,R(1,3),R(1,3));}const mg=x.createRadialGradient(370,90,10,370,90,80);mg.addColorStop(0,'rgba(255,250,220,.55)');mg.addColorStop(1,'rgba(255,250,220,0)');x.fillStyle=mg;x.fillRect(270,0,200,190);x.fillStyle='#fff6d8';x.beginPath();x.arc(370,90,30,0,7);x.fill();x.fillStyle='#e8dcb4';x.beginPath();x.arc(360,84,6,0,7);x.arc(381,101,4,0,7);x.fill();}
  else for(let c=0;c<4;c++){const cx=rnd()*w,cy=40+rnd()*100;for(let i=0;i<7;i++){x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(cx+i*16-50,cy+R(-8,6),18+rnd()*16,0,7);x.fill();}}
  x.fillStyle=night?'#10142c':'#7a5a3a';x.fillRect(120,h-230,8,100);x.fillRect(170,h-230,8,100);x.fillRect(110,h-280,78,55);x.beginPath();x.moveTo(104,h-280);x.lineTo(149,h-310);x.lineTo(194,h-280);x.fill();
  let px=-10;while(px<w){const bw=50+rnd()*70,bh=60+rnd()*80;x.fillStyle=night?'#151a36':PK(['#c98f7a','#d9c7a6','#b07a5a','#9fb3c8']);x.fillRect(px,h-bh,bw,bh);x.beginPath();x.moveTo(px-4,h-bh);x.lineTo(px+bw/2,h-bh-30);x.lineTo(px+bw+4,h-bh);x.fill();
    for(let r=h-bh+14;r<h-10;r+=22)for(let q=px+8;q<px+bw-12;q+=18){x.fillStyle=night?(rnd()<.45?'#ffd37a':'#232a4a'):'#5a7ea8';x.fillRect(q,r,9,12);}px+=bw+6;}});
const sepiaT=kind=>tx(128,160,(x,w,h)=>{x.fillStyle='#d9c29a';x.fillRect(0,0,w,h);x.fillStyle='#6a5034';if(kind==='store'){x.fillRect(14,60,100,90);x.fillStyle='#e8d6b0';x.fillRect(22,96,36,40);x.fillRect(70,96,36,40);x.fillStyle='#4a3420';x.fillRect(10,52,108,14);x.fillRect(30,70,68,14);}
  else{x.beginPath();x.arc(64,62,24,0,7);x.fill();x.beginPath();x.ellipse(64,150,46,52,0,0,7);x.fill();x.fillStyle='#4a3420';x.fillRect(38,36,52,10);}x.fillStyle='rgba(60,40,20,.25)';x.fillRect(0,0,w,h);speck(x,w,h,80,['#b89a6a','#f0e0c0'],1,3,.2,.5);});
const sketchT=tx(512,384,(x,w,h)=>{x.fillStyle='#f3ecd8';x.fillRect(0,0,w,h);for(let i=0;i<14;i++){x.fillStyle='rgba(120,150,200,.35)';x.fillRect(0,30+i*26,w,1.5);}x.strokeStyle='#2a3a6a';x.lineWidth=3;x.lineCap='round';const L=(a,b,c,d)=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();};
  L(150,300,330,190);L(330,300,150,190);L(150,190,135,80);L(330,190,335,120);L(120,80,150,80);x.strokeRect(160,190,170,60);x.strokeRect(160,125,170,55);for(let i=170;i<330;i+=16){L(i,190,i,250);L(i,125,i,180);}for(const c of[150,330]){x.beginPath();x.arc(c,312,13,0,7);x.stroke();}
  x.fillStyle='#2a3a6a';x.font='26px serif';x.fillText('Folding Basket Carrier',150,40);x.font='18px serif';x.fillText('fold like a chair!',350,230);L(345,222,320,205);x.fillText('S.N.G. 1937',380,350);x.strokeStyle='#c62828';x.beginPath();x.arc(240,245,60,0,7);x.stroke();});
const rugT=tx(256,192,(x,w,h)=>{x.fillStyle='#7a1f22';x.fillRect(0,0,w,h);x.strokeStyle='#e8c37a';x.lineWidth=10;x.strokeRect(10,10,w-20,h-20);x.strokeStyle='#1f2a4a';x.lineWidth=12;x.strokeRect(26,26,w-52,h-52);x.fillStyle='#e8c37a';for(let i=0;i<5;i++){x.save();x.translate(w/2,h/2);x.rotate(i*PI/2.5);x.beginPath();x.ellipse(0,-34,12,28,0,0,7);x.fill();x.restore();}x.fillStyle='#1f2a4a';x.beginPath();x.arc(w/2,h/2,14,0,7);x.fill();speck(x,w,h,200,['rgba(0,0,0,.2)','rgba(255,255,255,.15)'],1,3,.3,.6);});
const calT=tx(128,160,(x,w,h)=>{x.fillStyle='#f6f1e4';x.fillRect(0,0,w,h);x.fillStyle='#c62828';x.fillRect(0,0,w,40);x.fillStyle='#fff';x.font='bold 22px serif';x.textAlign='center';x.fillText('JUNE 1937',w/2,28);x.fillStyle='#333';x.font='11px sans-serif';for(let i=0;i<30;i++)x.fillText(String(i+1),12+((i+2)%7)*17,60+Math.floor((i+2)/7)*20);});
const patchT=tx(128,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let r=0;r<2;r++)for(let q=0;q<2;q++){x.fillStyle='#fff';x.fillRect(8+q*58,8+r*122,52,116);}x.filter='blur(4px)';x.drawImage(x.canvas,0,0);});
const gable=(P,w,rh,d,y,zc,capMat,sideMat)=>{const sh=new THREE.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(0,rh);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);const m=add(P,g,[capMat,sideMat],[0,y,zc]);m.castShadow=false;const ol=new THREE.Mesh(g,OUTM);ol.scale.set(1.01,1.025,1.006);m.add(ol);return m;};
const fan=(P,x,y,z,col=0x6b4226)=>{const g=G(P,[x,y,z]);rod(g,[0,0,0],[0,-.3,0],.012,0x3a3020,.004);C(g,.08,.1,.12,0x5a4a3a,[0,-.36,0],T.metal,.008,14);S(g,.05,0xd9b54a,[0,-.44,0],null,.005);const bl=G(g,[0,-.38,0]);for(let i=0;i<4;i++){const q=G(bl);q.rotation.y=i*PI/2;const b=B(q,.55,.012,.12,col,[.34,0,0],T.grain,.005);b.rotation.x=.12;}return bl;};
// shelving unit along z: stocks CAN/BOX/JAR lists (world rows) on faces s in faces
const shelfUnit=(P,cx,z0,z1,h,dp,faces,levels,L)=>{const wd=0x9a6a3a,len=z0-z1,zc=(z0+z1)/2;for(const z of[z0,z1])B(P,dp,h,.04,wd,[cx,h/2,z],T.grain,.008);B(P,.03,h-.12,len,0x7a4a26,[cx,h/2+.06,zc],T.grain,0);B(P,dp,.12,len,0x5a3a1e,[cx,.06,zc],T.grain,.008);B(P,dp+.06,.05,len+.06,0x7a4a26,[cx,h,zc],T.grain,.008);
  for(const y of levels){B(P,dp,.03,len,wd,[cx,y,zc],T.grain,.006);for(const s of faces)B(P,.012,.035,len,0xf3e3c0,[cx+s*dp/2,y-.005,zc],null,0);
    for(const s of faces){let z=z1+.06;while(z<z0-.1){const tp=PK(['c','c','b','j']),col=PK(PAL),sp=tp==='b'?.11:.085,end=Math.min(z0-.06,z+R(.4,.8));for(;z<end;z+=sp){if(rnd()<.06)continue;for(let row=0;row<(dp/2>.2?2:1);row++){if(row&&rnd()<.5)continue;const x=cx+s*(dp/2-.06-row*.11),cc=row?new THREE.Color(col).multiplyScalar(.75).getHex():col;
      if(tp==='c'){L.c.push([x,y+.07,z,.075,.11,.075,cc]);if(rnd()<.4&&y+.25<h)L.c.push([x,y+.18,z,.075,.11,.075,cc]);}else if(tp==='b')L.b.push([x,y+.1,z,.1,.17,.06,cc,s>0?PI/2:-PI/2]);else L.j.push([x,y+.075,z,.075,.12,.075,cc]);}}z+=.04;}}}};

// ---------- HOUSE SET: cutaway building in an outdoor world (floor, side walls, ceiling, roof, back windows). o.room: 'office' (default; grocer's office at night with desk, green banker's lamp,
// phone, ledgers, cart sketch, coat rack, filing cabinet, regulator clock, window to the night sky; wooden folding chair at [.8,0,-.4] = S.chair, S.chair.setFold(f)) or 'store' (1930s grocery: aisles
// of stocked shelves running back, produce + can end caps, checkout counter with brass register and coffee mill, pendants, fans, checkered floor). o.night 0..1 (office default 1), S.setNight(f), o.sign
LIB.scene_house=(P,o={})=>{const store=o.room==='store',W=store?3.4:2.6,ZB=store?-9.4:-2.6,ZF=store?1.0:.95,H=store?3.4:2.8,zc=(ZB+ZF)/2;
  const K=KIT.set({ground:'grass',blades:'cobble',nopeb:true,hills:'green',far:'tree.round',scatter:{rocks:0,grass:0,flowers:0,bushes:0},pieces:store?[['house',-8,-15,{wall:0xf2e3c2,roof:0x8a4a3a}],['house',8,-16,{wall:0xcfe3d4,roof:0x5b6f86}],['tree.round',-5.2,-11],['tree.round',5.4,-12],['tree.round',-5.5,-3],['tree.round',5.6,-4]]:[['house',-7,-8.5,{wall:0xf2e3c2,roof:0x8a4a3a}],['house',7.2,-9.5,{wall:0xcfe3d4,roof:0x5b6f86}],['tree.round',-4.4,-4.8],['tree.round',4.7,-5.2],['barn',-11,-17,{}],['tree.round',-4.6,1.6]]});P.add(K);
  const wallMap=store?rep(T.plaster,1,1):rep(LIB.damask('#2f5a4a','#3c6b58'),1,1),wcol=store?0xf0e2c0:0xffffff,keep=m=>{m.userData.keep=1;return m;};
  // shell: floor, walls, ceiling, roof
  flat(P,2*W,ZF-ZB,store?TT(0xffffff,rep(T.checker,2*W/1.2,(ZF-ZB)/1.2)):TT(0xffffff,rep(T.floor,W*.7,(ZF-ZB)*.5)),[0,.008,zc]);B(P,2*W+.4,.1,.12,0x6b4226,[0,.04,ZF+.06],T.grain,.01);B(P,2*W+.5,.25,.3,0x9a958c,[0,-.1,ZF+.2],T.slab,.01);
  const backHoles=store?[{x:-2.3,w:1.0,y0:2.5,y1:3.15},{x:2.3,w:1.0,y0:2.5,y1:3.15}]:[{x:1.0,w:1.1,y0:1.0,y1:2.3}];LIB.wall(P,-W-.2,W+.2,H,ZB,backHoles,{col:wcol,map:wallMap,t:.2});
  for(const s of[-1,1]){const Wg=G(P,[s*W,0,0]);Wg.rotation.y=-s*PI/2;const a=s<0?-ZF:ZB,b=s<0?-ZB:ZF;LIB.wall(Wg,a,b,H,0,(!store&&s<0)?[{x:1.2,w:.9,y0:1.0,y1:2.2}]:[],{col:wcol,map:wallMap,t:.2});if(!store)LIB.wainscot(Wg,a,b,0,{h:1.0,col:0x6b4226});
    if(!store&&s<0){for(const q of[-1,1])B(Wg,.07,1.27,.08,0xf3e3c0,[1.2+q*.485,1.6,.02],T.grain,.006);for(const q of[-1,1])B(Wg,1.04,.07,.08,0xf3e3c0,[1.2,1.6+q*.635,.02],T.grain,.006);B(Wg,.04,1.2,.04,0xf3e3c0,[1.2,1.6,.0],null,.004);B(Wg,.9,.04,.04,0xf3e3c0,[1.2,1.65,.0],null,.004);}}
  if(!store)LIB.wainscot(P,-W,W,ZB,{h:1.0,col:0x6b4226});const ce=B(P,2*W+.4,.2,ZF-ZB+.2,0xf3e6cf,[0,H+.1,zc],T.plaster,.012);ce.castShadow=false;B(P,2*W+.42,.1,.14,0x6b4226,[0,H-.02,ZF+.05],T.grain,.008);
  for(const s of[-1,1])B(P,.1,.1,ZF-ZB,0x6b4226,[s*(W-.05),H-.05,zc],T.grain,0);B(P,2*W,.1,.1,0x6b4226,[0,H-.05,ZB+.05],T.grain,0);
  let smoke=null;if(!store){gable(P,2*W+.8,1.5,ZF-ZB+.6,H+.2,zc,TT(0xe8d2a8,rep(sidingT,1,1)),TT(0xa0453a,rep(shingleT,1,1)));B(P,.45,1.7,.45,0xb5523a,[1.5,H+1.05,-1.6],rep(T.brick,.5,1));B(P,.55,.1,.55,0x6b4a3a,[1.5,H+1.95,-1.6]);smoke=SMK(P,7,0xd9d4cc,.45);}
  else{B(P,2*W+.5,.3,ZF-ZB+.5,0x8a7a66,[0,H+.35,zc],T.slab,.012).castShadow=false;B(P,2*W+.6,1.1,.25,0xf3e3c0,[0,H+.75,ZF+.15],T.grime,.015);
    const fs=tx(1024,200,(x,w,h)=>{x.fillStyle='#23604a';x.fillRect(0,0,w,h);x.strokeStyle='#f2c230';x.lineWidth=10;x.strokeRect(10,10,w-20,h-20);fitTxt(x,o.sign||'HUMPTY DUMPTY',w/2,h*.42,w*.86,120,'#fff3d6',undefined,['#0f2a20',8]);fitTxt(x,'GROCERY  ·  MEATS  ·  PRODUCE',w/2,h*.8,w*.6,34,'#f2c230');});
    D(P,2*W,.9,fs,[0,H+.75,ZF+.28]);for(const s of[-1,1]){B(P,.9,H,.25,0xb5523a,[s*(W-.45),H/2,ZF+.12],rep(T.brick,.5,1.6),.012);}}
  const S0={cam:[0,.75,3,0,1.1,-.2],fov:58,setNight:null};let night=store?(o.night??0):(o.night??1),nf=nightify(P);const upd=[];
  // back window(s): sky planes outside that crossfade day -> night
  const wsky=[],moonG=[],stars=[];const winAt=(x,y0,y1,w)=>{const cy=(y0+y1)/2,hh=y1-y0;for(const q of[-1,1]){B(P,.08,hh+.16,.1,0xf3e3c0,[x+q*(w/2+.04),cy,ZB+.03],T.grain,.006);B(P,w+.16,.08,.1,0xf3e3c0,[x,cy+q*(hh/2+.04),ZB+.03],T.grain,.006);}
    B(P,.035,hh,.05,0xf3e3c0,[x,cy,ZB-.08],null,.004);B(P,w,.035,.05,0xf3e3c0,[x,cy+.05,ZB-.08],null,.004);B(P,w+.24,.05,.2,0xf3e3c0,[x,y0-.03,ZB+.08],T.grain,.006);
    const nt=keep(add(P,new THREE.PlaneGeometry(w*2.2,hh*1.9),new THREE.MeshBasicMaterial({map:skyT(1),fog:false}),[x,cy+.2,ZB-.75]));const dt=keep(add(P,new THREE.PlaneGeometry(w*2.2,hh*1.9),new THREE.MeshBasicMaterial({map:skyT(0),fog:false,transparent:true,depthWrite:false}),[x,cy+.2,ZB-.7]));nt.castShadow=dt.castShadow=false;wsky.push(dt);
    const mg=glow(P,0xfff3c8,.9,[x+w*.45,cy+hh*.45,ZB-.68],false);moonG.push(mg);for(let i=0;i<6;i++){const st=glow(P,0xffffff,R(.04,.08),[x+R(-w,w),cy+R(0,hh*.8),ZB-.68],false);st.ph=R(0,9);stars.push(st);}};
  if(!store)winAt(1.0,1.0,2.3,1.1);else for(const x of[-2.3,2.3])winAt(x,2.5,3.15,1.0);
  const patch=flat(P,1.1,1.6,ADDM(0xffe2a0,.2,patchT),store?[0,.013,-6]:[1.15,.013,-1.55],store?0:.15);patch.visible=!store;
  let lampL=null,lampG=[],clockH=null,clockM=null;const out={};
  if(!store){// ===== OFFICE =====
    flat(P,2.7,2.0,TT(0xffffff,rugT),[.05,.014,-.75]);
    const DK=N(P,-1.05,-1.75),oak=0x8a4a22;B(DK,1.5,.05,.75,oak,[0,.78,0],T.grain,.012);for(const s of[-1,1]){B(DK,.42,.73,.7,0x7a4020,[s*.52,.365,0],T.grain,.01);for(let i=0;i<3;i++){B(DK,.36,.2,.02,oak,[s*.52,.13+i*.23,.355],T.grain,.006);B(DK,.1,.025,.02,0xd9b54a,[s*.52,.15+i*.23,.37],null,.004);}}B(DK,.6,.1,.02,oak,[0,.7,.36],T.grain,.006);B(DK,.6,.6,.02,0x6a3a1a,[0,.4,-.3],T.grain,0);
    B(DK,.72,.008,.46,0x2f5a3a,[0,.807,.05],T.fabric,.004);for(let i=0;i<5;i++){const pp=B(DK,.21,.006,.28,0xf6f3ee,[.42+R(-.02,.02),.812+i*.006,-.05+R(-.02,.02)],null,.003);pp.rotation.y=R(-.2,.2);}
    const sk=add(DK,new THREE.PlaneGeometry(.36,.27),TT(0xffffff,sketchT),[-.02,.813,.12]);sk.rotation.set(-PI/2,0,.12);sk.castShadow=false;
    B(DK,.22,.03,.3,0x8a1f22,[-.35,.82,.02],null,.005);B(DK,.2,.01,.28,0xf6efe0,[-.35,.838,.02],T.news,.003);S(DK,.03,0x1c1c1c,[.22,.83,-.2],null,.004);rod(DK,[.22,.84,-.2],[.27,.98,-.24],.004,0xd9b54a,.002);
    C(DK,.04,.035,.1,0x3a5a7a,[.62,.86,.1],T.grime,.005,12);for(let i=0;i<3;i++)rod(DK,[.6+i*.02,.86,.1],[.58+i*.03,1.0,.08+i*.01],.004,PK([0xf2c230,0xd8322a,0x2f6fbf]),.002);
    const PH=G(DK,[.5,.78,-.15]);C(PH,.06,.075,.03,0x1c1c1c,[0,.015,0],null,.005,14);C(PH,.013,.013,.32,0x1c1c1c,[0,.18,0],null,.004,8);const mp=C(PH,.035,.015,.06,0x1c1c1c,[0,.35,.03],null,.004,10);mp.rotation.x=PI/2.4;rod(PH,[.015,.3,0],[.06,.3,0],.005,0x1c1c1c,.002);
    const rc=G(PH,[.08,.24,0]);C(rc,.012,.012,.12,0x1c1c1c,[0,0,0],null,.004,8);C(rc,.03,.014,.05,0x1c1c1c,[0,-.075,0],null,.004,10);rod(PH,[0,.05,0],[-.2,.0,.05],.004,0x2a2a2a,0);
    const LB=G(DK,[-.52,.78,-.18]);LA(LB,[[0,0],[.08,0],[.08,.02],[.03,.04],[.02,.05],[0,.05]],0xd9b54a,[0,0,0],T.metal,.005,16);rod(LB,[0,.04,0],[0,.32,0],.01,0xd9b54a,.004);rod(LB,[-.08,.32,0],[.08,.32,0],.008,0xd9b54a,.003);
    const shm=new THREE.MeshToonMaterial({color:0x1f8a4a,emissive:0x1f8a4a,emissiveIntensity:.35,gradientMap:TGR,side:THREE.DoubleSide});const shd=add(LB,new THREE.SphereGeometry(.09,18,8,0,2*PI,0,PI/2),shm,[0,.33,0]);shd.scale.set(2.1,.8,1.05);shd.add(new THREE.Mesh(new THREE.SphereGeometry(.096,18,8,0,2*PI,0,PI/2),OUTM));
    S(LB,.035,E(0xfff0c0,1.4),[0,.31,0],null,0);lampG=[glow(LB,0xffd27a,.9,[0,.27,0],false),glow(LB,0xffb04a,2.4,[0,.1,0],false)];rod(LB,[.06,.3,.02],[.06,.22,.02],.003,0xd9b54a,0);S(LB,.008,0xd9b54a,[.06,.215,.02],null,0);
    lampL=new THREE.PointLight(0xffc878,5,7,1.6);lampL.position.set(-1.55,1.15,-1.75);P.add(lampL);
    const DC=G(P,[-.42,0,-2.3]);DC.rotation.y=.7;C(DC,.22,.22,.05,0x2f5a3a,[0,.48,0],T.fabric,.006,16);B(DC,.42,.3,.04,0x7a4020,[0,.78,-.18],T.grain,.006);for(const s of[-1,1])rod(DC,[s*.18,.5,-.16],[s*.19,.92,-.2],.015,0x7a4020,.004);C(DC,.03,.03,.4,0x3a3a3a,[0,.26,0],null,.004,8);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;rod(DC,[0,.08,0],[Math.cos(a)*.25,.03,Math.sin(a)*.25],.015,0x3a3a3a,.004);}
    const CRk=G(P,[-2.12,0,-2.22]);C(CRk,.022,.028,1.85,0x6b3a1a,[0,.925,0],T.grain,.006,10);for(let i=0;i<3;i++){const a=i*2*PI/3;rod(CRk,[0,.15,0],[Math.cos(a)*.28,0,Math.sin(a)*.28],.018,0x6b3a1a,.005);rod(CRk,[0,1.72,0],[Math.cos(a)*.18,1.82,Math.sin(a)*.18],.01,0x6b3a1a,.004);}
    C(CRk,.13,.15,.11,0x4a3a2a,[.12,1.86,.05],T.fabric,.006,16);C(CRk,.24,.24,.015,0x4a3a2a,[.12,1.81,.05],T.fabric,.006,20);B(CRk,.1,.02,.02,0x1c1c1c,[.12,1.83,.05],null,0);S(CRk,.2,0x5a4636,[-.05,1.25,.12],T.fabric,.008,[1.05,2.6,.55]);rod(CRk,[.18,0,.22],[.12,.85,.1],.015,0x1c1c1c,.004);C(CRk,.02,.08,.45,0x1c1c1c,[.17,.3,.2],null,.005,8);
    const FC=G(P,[2.05,0,-2.25]);B(FC,.5,1.3,.6,oak,[0,.65,0],T.grain,.01);for(let i=0;i<4;i++){B(FC,.44,.28,.02,0x9a5a2e,[0,.17+i*.31,.31],T.grain,.006);B(FC,.12,.03,.02,0xd9b54a,[0,.2+i*.31,.325],null,.004);B(FC,.1,.05,.01,0xf6efe0,[0,.26+i*.31,.322],null,.003);}
    B(FC,.36,.3,.22,0x6b3a1a,[0,1.45,0],T.grain,.008);const rt=C(FC,.18,.18,.22,0x6b3a1a,[0,1.6,0],T.grain,.008,18);rt.rotation.x=PI/2;rt.scale.set(1,1,.8);D(FC,.22,.22,LIB.T.fabric,[0,1.47,.115]);C(FC,.025,.025,.02,E(0xffb04a,.8),[-.08,1.36,.12],null,.004,12).rotation.x=PI/2;
    LIB.bookshelf(P,2.42,-.55,{ry:-PI/2,w:1.0,h:1.8});const SF=G(P,[2.02,0,-1.45]);SF.rotation.y=-.5;B(SF,.55,.7,.5,0x1c1c20,[0,.35,0],T.metal,.012);C(SF,.08,.08,.03,0xd9b54a,[.08,.42,.26],null,.004,16).rotation.x=PI/2;B(SF,.08,.08,.03,0xd9b54a,[-.15,.4,.26],null,.004);D(SF,.4,.1,signT([['SAFE',.55,.7]],'#1c1c20','#d9b54a',128,32),[0,.6,.252]);
    LIB.painting(P,-1.6,1.9,ZB+.01,{w:.34,h:.42,map:sepiaT('man'),frame:0x3a2a1a,fw:.05});LIB.painting(P,-.75,1.92,ZB+.01,{w:.5,h:.38,map:sepiaT('store'),frame:0xd9a83a,fw:.06});D(P,.26,.33,calT,[-1.18,1.4,ZB+.012]);
    LIB.painting(P,-W+.02,1.75,-.4,{ry:PI/2,w:.5,h:.64,map:signT([['HUMPTY',.25,.2],['DUMPTY',.45,.2],['STORES',.65,.15],['OKLA. CITY',.85,.09]],'#f6e7c4','#c62828',256,330),frame:0x6b3a1a,fw:.05});
    const CK=G(P,[-.05,1.95,ZB+.08]);B(CK,.3,.75,.12,0x6b3a1a,[0,0,0],T.grain,.01);C(CK,.15,.15,.05,0x6b3a1a,[0,.25,.05],T.grain,.006,20).rotation.x=PI/2;add(CK,new THREE.CircleGeometry(.12,24),TT(0xfffdf6),[0,.25,.08]);for(let i=0;i<12;i++){const a=i*PI/6;B(CK,.008,.025,.004,0x222222,[Math.sin(a)*.1,.25+Math.cos(a)*.1,.082],null,0).rotation.z=-a;}
    clockH=G(CK,[0,.25,.085]);B(clockH,.012,.06,.004,0x111111,[0,.03,0],null,0);clockM=G(CK,[0,.25,.088]);B(clockM,.008,.09,.004,0x111111,[0,.045,0],null,0);D(CK,.2,.34,glassT,[0,-.12,.061]);const pend=G(CK,[0,.12,.065]);rod(pend,[0,0,0],[0,-.38,0],.004,0xd9b54a,0);C(pend,.045,.045,.01,0xd9b54a,[0,-.4,0],null,.003,16).rotation.x=PI/2;
    const RD=G(P,[1.0,0,ZB+.14]);for(let i=0;i<11;i++){C(RD,.025,.025,.55,0xb8b0a0,[-.4+i*.08,.38,0],T.metal,.005,8);S(RD,.025,0xb8b0a0,[-.4+i*.08,.655,0],null,.005);}B(RD,.9,.03,.12,0x9a9488,[0,.11,0],T.metal,.005);
    const CU=[];for(const q of[-1,1]){const g=G(P,[1.0+q*.62,2.42,ZB+.12]);B(g,.26,1.5,.04,0x8a1f22,[0,-.75,0],T.fabric,.006);CU.push(g);}rod(P,[.3,2.45,ZB+.12],[1.7,2.45,ZB+.12],.012,0xd9b54a,.004);B(P,1.1,.18,.03,0xf3e3c0,[1.0,2.2,ZB+.05],T.fabric,.004);
    const FB=fan(P,0,H,-1.0);upd.push(t=>FB.rotation.y=t*2.6);
    out.chair=foldChair(P,.8,-.4,{ry:-1.15});const wb=G(P,[-.98,0,.62]);C(wb,.13,.11,.3,0x8a6a3a,[0,.15,0],T.fabric,.006,14,true);for(let i=0;i<4;i++)S(wb,.05,0xf6f3ee,[R(-.06,.06),.3+R(0,.05),R(-.06,.06)],T.news,.004);S(P,.045,0xf6f3ee,[-.7,.045,.9],T.news,.004);S(P,.04,0xf6f3ee,[.55,.04,.75],T.news,.004);
    const motes=MOTES(P,26,-1.9,-1.2,.8,1.7,-2.2,-1.5,0xffe6b0);upd.push(t=>{motes.tick(t);pend.rotation.z=.16*Math.sin(t*PI);CU.forEach((g,i)=>g.rotation.z=.02*Math.sin(t*.8+i*2));const fl=1+.03*Math.sin(t*9)*Math.sin(t*3.7);lampG[1].scale.setScalar(2.4*fl);});
    Object.assign(out,{spots:{A:[-.7,-.45],B:[.15,-.05],C:[-1.05,-2.45],prop:[-.15,0,-1.0]},cams:{wide:{cam:[0,1.9,7.4,0,1.7,-1],fov:55},chair:{cam:[1.75,.95,1.0,.8,.5,-.4],fov:42},desk:{cam:[-.25,1.35,.4,-1.15,.95,-2.0],fov:46}}});
  }else{// ===== STORE =====
    const tin=add(P,new THREE.PlaneGeometry(2*W,ZF-ZB),TT(0xffffff,rep(tinT,2*W/.8,(ZF-ZB)/.8)),[0,H-.005,zc]);tin.rotation.x=PI/2;tin.castShadow=false;
    const L={c:[],b:[],j:[]};for(const s of[-1,1]){shelfUnit(P,s*1.3,-2.9,-8.3,2.2,.7,[-1,1],[.12,.55,.98,1.41,1.84],L);shelfUnit(P,s*3.15,-2.5,-8.7,2.6,.45,[-s],[.12,.55,.98,1.41,1.84,2.27],L);}
    INST(P,UC,MT(0xffffff,canT),L.c,.004);INST(P,UB,MT(0xffffff,boxT),L.b,.004);INST(P,UC,MT(0xffffff,jarT),L.j,.004);
    // end caps: can pyramid (left), produce (right)
    const EC=[];for(let r=0;r<6;r++)for(let i=0;i<6-r;i++)for(let d=0;d<2;d++)EC.push([-1.3+(i-(5-r)/2)*.085,.06+r*.11,-2.6-d*.09,.078,.11,.078,r%2?0xd8322a:0xf6efe0]);B(P,.65,.04,.3,0x9a6a3a,[-1.3,.02,-2.64],T.grain,.006);INST(P,UC,MT(0xffffff,canT),EC,.004);
    LIB.hangingSign(P,-1.3,1.45,-2.58,{text:'SALE 3 FOR 25¢',w:.62,h:.22,l:.05,bg:'#c62828',ink:'#fff6e6',col:0xc62828});
    for(let i=0;i<3;i++)tray(P,1.3,.25+i*.32,-2.48-i*.12,.68,.34,.45,[[[0xd8322a,.036],[0xc0392b,.036]],[[0xff9a1e,.037],[0xffd24a,.032]],[[0x8fbf3a,.036],[0x9acd5a,.05]]][i]);for(const s of[-1,1])B(P,.04,1.1,.5,0x8a5a2b,[1.3+s*.36,.55,-2.6],T.grain,.006);
    for(let i=0;i<2;i++)tray(P,2.2+i*.7,.55,-1.5,.62,.5,.4,[[[0x9acd5a,.055],[0x8fc35a,.06]],[[0xc9a26a,.04],[0xb8915a,.045]]][i]);for(const x of[1.95,3.15])B(P,.04,.55,.5,0x8a5a2b,[x,.28,-1.75],T.grain,.006);
    for(const[x,z]of[[2.7,-.3],[-2.95,-.5]])LIB.barrel(P,x,z,{open:1});for(let i=0;i<5;i++){const sk=S(P,.2,0xe8dcc0,[2.55+(i%3)*.3,.2+Math.floor(i/3)*.3,-2.2],sackT,.008,[1,1.3,.8]);sk.rotation.z=R(-.2,.2);}
    // checkout counter with brass register, coffee mill, candy jars
    const CT=G(P,[-2.3,0,-1.9]);B(CT,1.9,.92,.6,0x7a4020,[0,.46,0],T.grain,.012);B(CT,1.96,.05,.66,0x5a3018,[0,.945,0],T.grain,.008);for(let i=0;i<4;i++)B(CT,.4,.6,.02,0x8a4a22,[-.7+i*.47,.45,.305],T.grain,.006);
    const RG=G(CT,[.65,.97,0]);B(RG,.42,.3,.36,0xd9b54a,[0,.15,0],T.metal,.01);const kb=B(RG,.4,.05,.25,0xb8943a,[0,.32,.08],T.metal,.008);kb.rotation.x=.5;const KY=[];for(let r=0;r<3;r++)for(let i=0;i<6;i++)KY.push([-.15+i*.06,.36+r*.03,.17-r*.055,.035,.02,.035,0xf6efe0]);INST(RG,UC,MT(0xffffff),KY,.004);
    B(RG,.34,.14,.08,0xd9b54a,[0,.48,-.1],T.metal,.008);D(RG,.28,.09,signT([['$ 0.25',.55,.7]],'#fff8e8','#1c1c1c',192,64),[0,.48,-.058]);B(RG,.36,.08,.3,0x6b3a1a,[0,.03,0],T.grain,.006);rod(RG,[.21,.15,0],[.3,.15,0],.012,0xd9b54a,.004);S(RG,.025,0x1c1c1c,[.31,.15,0],null,.004);
    const CM=G(CT,[-.65,.97,0]);B(CM,.22,.25,.22,0xc62828,[0,.125,0],T.metal,.008);LA(CM,[[0,0],[.1,0],[.13,.1],[.04,.14],[0,.14]],0xd9b54a,[0,.25,0],T.metal,.006,16);S(CM,.03,0xd9b54a,[0,.42,0],null,.005);const wh=[];for(const s of[-1,1]){const w=G(CM,[s*.14,.32,0]);w.rotation.z=PI/2;TO(w,.24,.02,0xc62828,[0,0,0],.006);for(let i=0;i<6;i++){const sp2=B(w,.02,.46,.02,0xc62828,[0,0,0],null,.004);sp2.rotation.x=i*PI/6;}C(w,.04,.04,.05,0xd9b54a,[0,0,0],null,.004,12);wh.push(w);}
    for(let i=0;i<3;i++){const x=-.2+i*.17;C(CT,.06,.06,.18,MT(0xdff0ff,null,{transparent:true,opacity:.35,depthWrite:false}),[x,1.06,.12],null,.005,14);S(CT,.05,0xd9b54a,[x,1.16,.12],null,.004,[1,.4,1]);const cb=[];for(let j=0;j<10;j++)cb.push([x+R(-.04,.04),.99+R(0,.1),.12+R(-.04,.04),.025,.025,.025,PK([0xff5d73,0xffd24a,0x9ef0ff,0xffffff])]);INST(CT,US,MT(0xffffff),cb,0);}
    // back wall meat counter, hanging sausages, signs
    const MCt=G(P,[0,0,ZB+.4]);B(MCt,4.2,.75,.6,0xf3efe4,[0,.375,0],T.tile,.012);B(MCt,4.2,.35,.6,MT(0xdff0ff,null,{transparent:true,opacity:.25,depthWrite:false}),[0,.93,0],null,.008);B(MCt,4.26,.04,.64,0xd9b54a,[0,1.12,0],T.metal,.006);
    for(let i=0;i<9;i++)S(MCt,.09,PK([0xd8574a,0xe8837a,0xc0392b,0xf0a090]),[-1.8+i*.45,.82,R(-.1,.1)],T.grime,.006,[1.5,.5,1]);rod(P,[-1.8,2.15,ZB+.25],[1.8,2.15,ZB+.25],.012,0x8a9099,.004);const SS=[];for(let i=0;i<8;i++){const g=G(P,[-1.6+i*.46,2.15,ZB+.25]);rod(g,[0,0,0],[0,-.08,0],.004,0xd9c29a,0);S(g,.06,PK([0x9a4a3a,0xb85a3a,0xd9a070]),[0,-.3,0],T.grime,.006,[.8,2.8,.8]);SS.push(g);}
    D(P,3.0,.7,signT([['FRESH MEATS',.55,.62]],'#f6e7c4','#c62828',600,140,'#23604a'),[0,2.85,ZB+.012]);const ck2=G(P,[2.95,2.85,ZB+.05]);C(ck2,.22,.22,.05,0x6b3a1a,[0,0,0],T.grain,.006,22).rotation.x=PI/2;add(ck2,new THREE.CircleGeometry(.19,24),TT(0xffffff,T.clock),[0,0,.03]);
    for(const[x,z,tx2]of[[0,-4.4,'CANNED GOODS'],[0,-7.9,'COFFEE · TEA'],[2.25,-5.4,'SOAP'],[-2.25,-5.4,'FLOUR'],[-2.25,-3.0,'CANDY']]){const hs=LIB.hangingSign(P,x,H,z,{text:tx2,w:.95,h:.24,l:.35,bg:'#23604a',ink:'#f2c230',col:0x23604a});upd.push(t=>hs.rotation.z=.02*Math.sin(t*.7+x+z));}
    const SC=G(P,[1.95,H,-1.75]);rod(SC,[0,0,0],[0,-1.1,0],.006,0x5a5f66,.003);C(SC,.14,.14,.05,0xf3efe4,[0,-1.25,0],T.metal,.006,20).rotation.x=PI/2;add(SC,new THREE.CircleGeometry(.12,20),TT(0xffffff,T.clock),[0,-1.25,.03]);for(let i=0;i<3;i++){const a=i*2*PI/3;rod(SC,[0,-1.38,0],[Math.cos(a)*.16,-1.62,Math.sin(a)*.16],.003,0x5a5f66,0);}C(SC,.18,.12,.05,0xc9ced6,[0,-1.64,0],T.metal,.006,18);upd.push(t=>{SC.rotation.z=.03*Math.sin(t*1.2);SC.rotation.x=.02*Math.sin(t*.9);});
    LIB.ladder(P,2.4,-5.2,{h:2.8,tilt:.2,ry:-PI/2});
    const F1=fan(P,0,H,-3.2),F2=fan(P,0,H,-6.4);const bulbs=[];for(const x of[-2.3,0,2.3])for(const z of[-2.0,-4.6,-7.4]){if(x===0&&(z===-4.6))continue;const g=G(P,[x,H,z]);rod(g,[0,0,0],[0,-.45,0],.006,0x2a2a2a,0);C(g,.04,.06,.06,0xd9b54a,[0,-.48,0],null,.004,10);S(g,.11,E(0xfff4d6,.9),[0,-.6,0],null,.006);glow(g,0xffe0a0,1.1,[0,-.6,0],false);bulbs.push(g);}
    for(const z of[-2.6,-6.6]){const L2=new THREE.PointLight(0xffd8a0,4.5,9,1.5);L2.position.set(0,2.9,z);P.add(L2);}
    const motes=MOTES(P,40,-1.0,1.0,.6,3.2,-8.5,-2.5);upd.push(t=>{F1.rotation.y=t*2.2;F2.rotation.y=t*2.2+1;wh.forEach(w=>w.rotation.x=t*1.4);SS.forEach((g,i)=>g.rotation.z=.04*Math.sin(t*1.1+i));motes.tick(t);});
    Object.assign(out,{spots:{A:[-.6,-.4],B:[.6,-.4],C:[0,-3.4],prop:[.1,0,-.95]},cams:{wide:{cam:[0,2.6,8.5,0,2.2,-3],fov:58},aisle:{cam:[0,1.3,-.8,0,1.2,-9],fov:55},register:{cam:[-.6,1.45,.3,-1.9,1.15,-1.9],fov:46}}});}
  const setNight=f=>{night=f=cl(f);nf(f);wsky.forEach(m=>{m.material.opacity=1-f;m.visible=f<.999;});moonG.forEach(g=>g.material.opacity=f);stars.forEach(s=>s.visible=f>.2);
    patch.material.opacity=lerp(.2,.05,f);patch.material.color.setRGB(lerp(1,.5,f),lerp(.89,.6,f),lerp(.63,1,f));if(lampL)lampL.intensity=lerp(1.2,5,f);lampG.forEach((g,i)=>g.material.opacity=lerp(.45,i?.75:1,f));
    if(clockH){const hr=lerp(15.5,22.25,f);clockH.rotation.z=-(hr%12)/12*2*PI;clockM.rotation.z=-((hr*60)%60)/60*2*PI;}};
  setNight(night);
  return Object.assign(S0,out,{setNight,getNight:()=>night,
    update:t=>{K.update(t);upd.forEach(f=>f(t));if(smoke)smoke.tick(t,1.5,H+2.0,-1.6,{sp:.08,h:3,s:.4,dx:.6});stars.forEach(s=>s.material.opacity=.6+.4*Math.sin(t*3+s.ph));}});};
LIB.basket=basket;   // loose wire basket for stories: LIB.basket(P,w,d,h,[x,y,z])
}
