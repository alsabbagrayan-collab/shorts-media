// ===== THE SHIP THAT ESCAPED BY DROPPING ANCHOR (Dec 18). True story: USS Constitution kedging away from a British squadron in a calm, July 1812.
// Set library (harbor, filmed out at open sea) + 3D cast + ready sailship/rowboat props + hand-built anchor, capstan, rope. Build: bash work/kedge/build.sh -> kedge.js (?src=kedge)
const ui=document.getElementById('ui');
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
const S=useSet('harbor');const MOOD0={...S.info.mood};const V3=THREE.Vector3;
const SEA=-.7,SZ=-300;            // sea level; the chase runs along +x at z = SZ, far out from the harbour
// ----- moods: bright calm day, blue night, golden dawn
const SKY=S.sky.children[0].material.uniforms;const SKY0={};for(const k of Object.keys(SKY))if(SKY[k].value&&SKY[k].value.clone)SKY0[k]=SKY[k].value.clone();else SKY0[k]=SKY[k].value;
const DAY={sky:{top:0x2a72d0,mid:0x8cc4f0,hor:0xe6f2f8,sd:[.3,.55,-.6],sc:0xfff0d8,gl:.8,cc:0xffffff,cs:0xa8bcd4,cv:.3},
 mood:{...MOOD0,sun:0xfff0d8,si:2.7,sd:[.3,.6,-.55],h:1.55,hc:0xd6ecff,hg:0x6a8aa0,fog:0xd6eaf4,fn:120,ff:700,tint:[1.0,1.0,1.0],css:'saturate(1.2) contrast(1.06) brightness(1.06)',warm:'rgba(255,200,150,.05)',leak:.2,rays:.15}};
const NIGHT={sky:{top:0x06102a,mid:0x18305c,hor:0x3a5a86,sd:[-.3,.5,-.6],sc:0xdfe8ff,gl:.5,cc:0x8aa0c8,cs:0x2a3a5a,cv:.2},
 mood:{...MOOD0,sun:0xb8ccff,si:2.0,sd:[-.3,.6,-.6],h:1.5,hc:0xa8bce8,hg:0x3a4a6a,fog:0x22385c,fn:80,ff:520,tint:[.92,.97,1.08],css:'saturate(1.05) contrast(1.08) brightness(1.25)',warm:'rgba(120,150,255,.05)',leak:0,rays:0}};
const GOLD={sky:{top:0x3a4c9c,mid:0xe39aa0,hor:0xffbf78,sd:[.8,.08,-.55],sc:0xffc070,gl:1.4,cc:0xfff0e0,cs:0xc88aa0,cv:.32},
 mood:{...MOOD0,sun:0xffcf98,si:2.5,sd:[.8,.22,-.5],h:1.45,hc:0xffe2d8,hg:0x8a7a88,fog:0xf4d0c0,fn:110,ff:640,tint:[1.03,.99,.97],css:'saturate(1.18) contrast(1.07) brightness(1.06)',warm:'rgba(255,150,100,.08)',leak:.55,rays:.25}};
let CURM=null;
function setMood(M){if(CURM===M)return;CURM=M;const s=M.sky;for(const k of['top','mid','hor','sc','cc','cs'])if(SKY[k]&&SKY[k].value.copy)SKY[k].value.copy(hx(s[k]));if(SKY.sd)SKY.sd.value.set(...s.sd).normalize();
 if(SKY.gl)SKY.gl.value=s.gl;if(SKY.cv)SKY.cv.value=s.cv;if(SKY.st)SKY.st.value=M===NIGHT?1:0;if(SKY.mo)SKY.mo.value=M===NIGHT?1:0;look(M.mood);}
// ----- cast: Captain Hull (navy coat, gold trim, tricorn), sailors (striped shirts, tarred hats), a British captain (red coat)
CAST.hull={...CAST.redbeard,title:'Hull',patch:0,bushy:0,hair:{s:'cap',c:0x4a3020},hat:{s:'tricorn',c:0x141a2a},browC:0x4a3020,
 top:{c:0x1c2a52,sl:'long',front:{c:0xf4f0e6,w:.34,edge:0xe0b040,edgeMk:'gold'},buttons:{n:3,cols:[.42],c:0xe0b040},cuffC:0xe0b040,coat:{len:.85,c:0x1c2a52,trim:0xe0b040,gap:.45}},
 bot:{kind:'pants',c:0xf0ece0},shoe:{kind:'boot',c:0x141010,shaft:.75,cuffC:0x2a2020},acc:[['belt',{c:0x2a1a12,buckle:0xe0b040}]]};
CAST.tar1={...CAST.bruno,title:'Sailor',hat:{s:'straw',c:0x1a1a1e},top:{c:0xf4f2ea,sl:'long',stripes:{y:[.25,.45,.65],c:0x2a3a7a}},bot:{kind:'pants',c:0xe8e2d0},glove:null,acc:[['beard',{c:0x5a3a20,s:.9}],['neckerchief',{c:0x1c1c24}]]};
CAST.tar2={...CAST.jay,title:'Sailor',hat:{s:'straw',c:0x1a1a1e},top:{c:0xf4f2ea,sl:'long',stripes:{y:[.25,.45,.65],c:0xb02a2a}},bot:{kind:'pants',c:0xe8e2d0},acc:[['neckerchief',{c:0x1c1c24}]]};
CAST.tar3={...CAST.hank,title:'Sailor',hat:{s:'straw',c:0x1a1a1e},top:{c:0xf4f2ea,sl:'long',stripes:{y:[.25,.45,.65],c:0x2a3a7a}},bot:{kind:'pants',c:0xe8e2d0},acc:[['beard',{c:0x8a3416}],['neckerchief',{c:0x1c1c24}]]};
CAST.brit={...CAST.redbeard,title:'British captain',patch:0,bushy:0,hair:{s:'cap',c:0xd8d0c0},hat:{s:'tricorn',c:0x141418},browC:0xa8a090,
 top:{c:0xb8201c,sl:'long',front:{c:0xf4f0e6,w:.34,edge:0xe0b040,edgeMk:'gold'},buttons:{n:3,cols:[.42],c:0xe0b040},cuffC:0x1c2a52,coat:{len:.85,c:0xb8201c,trim:0xe0b040,gap:.45}},
 bot:{kind:'pants',c:0xf0ece0},acc:[['moustache',{c:0xd8d0c0,s:1.1}]]};
// ----- props: the Constitution (white gun band, black hull), five British ships (ochre band), rowboats
const CON=prop('sailship',{col:0xf2ede0,col2:0x16161a,lights:false});S.g.add(CON);
const BRIT=[0,1,2,3,4].map(i=>{const b=prop('sailship',{col:0xe6b43a,col2:0x2a2420,lights:false,seed:'b'+i});S.g.add(b);return b;});
const BOATS=[0,1,2].map(i=>{const b=prop('rowboat',{col:[0x1c2a52,0x8a2a22,0x2f6a3a][i]});S.g.add(b);return b;});
// sails: find them once so the calm can hang them slack (scale z = billow)
const sailsOf=s=>{const a=[];s.traverse(o=>{if(o.isMesh&&o.material&&o.material.side===THREE.DoubleSide&&o.material.color&&o.material.color.getHex()===0xf6eedc)a.push(o);});return a;};
const CSAIL=sailsOf(CON),BSAIL=BRIT.map(sailsOf);
function sails(list,billow){for(const s of list)s.scale.z=Math.max(.05,s.scale.z*billow);}
// ship placement: ships face +x (prop bow is local +z, turned a quarter)
const place=(s,x,z,ry=PI/2)=>{s.visible=true;s.position.set(x,SEA,z);s.rotation.set(0,ry,0);};
// world point from a ship's local deck point [x across, y, z along]
const onShip=(s,p)=>{s.updateMatrixWorld(true);return new V3(...p).applyMatrix4(s.matrixWorld);};
// ----- the kedge anchor (hand-built): iron shank, curved arms with flukes, wooden stock, ring
const ironM=GL(0x2a2c30,.4,.5),stockM=LM(0xffffff,{map:TX.wood}),ropeM=LM(0xcaa66a,{map:rep(TX.wood,.2,4)});
function mkAnchor(){const g=G(scene),b=new Bld();b.box(.12,1.6,.12,ironM,[0,.8,0]);
 for(let i=0;i<=8;i++){const a=PI*(.08+i/8*.84);b.box(.12,.14,.14,ironM,[Math.cos(a)*.55,.55-Math.sin(a)*.42,0],[0,0,a-PI/2]);}
 for(const s of[-1,1])b.box(.32,.38,.06,ironM,[s*.62,.62,0],[0,0,s*.5]);b.box(1.3,.12,.12,stockM,[0,1.48,0],[0,PI/2,0]);b.tor(.12,.03,ironM,[0,1.7,0],[0,PI/2,0]);
 b.done(g,INK1);g.visible=false;return g;}
const ANC=[mkAnchor(),mkAnchor()];
// rope as a thin cylinder between two world points (sags a little)
function mkRope(){const g=G(scene),segs=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1,6),ropeM);g.add(m);segs.push(m);}g.segs=segs;g.visible=false;return g;}
const ROPES=[mkRope(),mkRope(),mkRope()];
function rope(r,a,b,sag=.6){r.visible=true;const P=i=>{const u=i/10;const p=a.clone().lerp(b,u);p.y-=Math.sin(u*PI)*sag;return p;};
 r.segs.forEach((m,i)=>{const p0=P(i),p1=P(i+1),d=p1.clone().sub(p0),L=d.length();m.position.copy(p0).add(p1).multiplyScalar(.5);m.scale.set(1,L,1);m.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());});}
// capstan on the Constitution's deck (local z = -4 between main and mizzen), turns with bars; sailors push the bars
const CAPZ=-4.2,DKY=1.62;
const CAPG=G(CON.children[0]||CON);{const b=new Bld();b.cyl(.55,.7,1.0,stockM,[0,.5,0]);b.cyl(.75,.75,.18,ironM,[0,1.02,0]);for(let i=0;i<6;i++){const a=i/6*2*PI;b.box(2.6,.09,.09,stockM,[Math.cos(a)*1.6,1.0,Math.sin(a)*1.6],[0,-a,0]);}b.done(CAPG,INK1);}
CAPG.position.set(0,DKY,CAPZ);
// barrels for dumping water
const BARREL=G(CON.children[0]||CON);{const b=new Bld();b.cyl(.32,.32,.8,stockM,[0,0,0]);for(const y of[-.28,.28])b.cyl(.335,.335,.06,ironM,[0,y,0]);b.done(BARREL,INK1);}BARREL.visible=false;
const STREAM=new THREE.Mesh(new THREE.CylinderGeometry(.12,.28,1,10),new THREE.MeshBasicMaterial({color:0xcfe8f4,transparent:true,opacity:.7}));STREAM.visible=false;(CON.children[0]||CON).add(STREAM);
// cannonball
const BALL=new THREE.Mesh(new THREE.SphereGeometry(.22,14,10),GL(0x1a1a1c,.3,.6));BALL.visible=false;scene.add(BALL);
// ----- characters
const HULL=mkChar('hull'),BRITC=mkChar('brit');
const DECK=G(CON.children[0]||CON);
const PUSH=[mkChar('tar1',DECK),mkChar('tar2',DECK),mkChar('tar3',DECK),mkChar('tar1',DECK)];
const HD=mkChar('hull',DECK);
const ROW=BOATS.map(b=>{const g=G(b.children[0]||b);return[mkChar('tar2',g),mkChar('tar3',g),mkChar('tar1',g)];});
const ALLC=[HULL,BRITC,HD,...PUSH,...ROW.flat()];
// a boat at (x,z) heading +x with its crew: two rowers facing the stern, one sailor in the bow (o.anc: holds the anchor up)
function boat(i,t,x,z,o={}){const B=BOATS[i];B.visible=true;B.position.set(x,SEA,z);B.rotation.set(0,PI/2,0);B.tick(t);
 const[r1,r2,bw]=ROW[i];for(const[c,zz]of[[r1,-.55],[r2,.55]]){c.g.visible=true;c.g.position.set(0,.1,zz);c.g.rotation.set(0,PI,0);c.set('sit',t,{seat:.24});c.face(o.face||'determined',{blink:true});}
 bw.g.visible=true;bw.g.position.set(0,.1,1.55);bw.g.rotation.set(0,0,0);
 if(o.anc!=null){bw.set('hold',t,{both:true,high:.6});bw.face(o.bface||'determined',{blink:true});}else{bw.set('sit',t,{seat:.24});bw.face(o.bface||'happy',{blink:true});}
 return B;}
function bowPt(i){return onShip(BOATS[i],[0,1.1,2.0]);}
// ----- splash + spray sprites
const sprP=(n,map,o={})=>Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const CHIP=sprP(90,dotTx,{color:0xffffff}),PUFF=sprP(70,puffTx,{color:0xf4f8fa});let cI=0,pI=0;
function chips(t,t0,p,o={}){const age=t-t0,life=o.life||1.2;if(age<0||age>life)return;const n=o.n||14;for(let i=0;i<n&&cI<CHIP.length;i++){const s=CHIP[cI++],a=i/n*2*PI+s.u[0]*2,v=(o.v||4)*(.5+.6*s.u[1]);
 s.visible=true;s.material.color.setHex(o.c||0xf4fbff);s.position.set(p.x+Math.cos(a)*v*age,p.y+(o.up||5)*age*(.6+s.u[2])-4.9*age*age,p.z+Math.sin(a)*v*age);const q=(o.s||.22)*(1-age/life*.5);s.scale.set(q,q,1);}}
function puffs(t,t0,p,o={}){const age=t-t0,life=o.life||2;if(age<0||age>life)return;const n=o.n||8;for(let i=0;i<n&&pI<PUFF.length;i++){const s=PUFF[pI++],a=i/n*2*PI+s.u[0],v=(o.v||1.5)*(.6+.5*s.u[1]),e=1-Math.exp(-age*2.4);
 s.visible=true;s.material.color.setHex(o.c||0xf4f8fa);const q=(o.s||1.2)*(.6+e*1.6);s.position.set(p.x+Math.cos(a)*v*e,p.y+q*.3+e*(o.up||.8)*(.5+s.u[2]),p.z+Math.sin(a)*v*e);s.scale.set(q,q,1);s.material.opacity=(o.op||.5)*(1-age/life)*cl(age*8);}}
function splash(t,t0,p,big=1){chips(t,t0,p,{n:22,v:2.2*big,up:6*big,life:1.3,s:.26*big});puffs(t,t0,p,{n:7,v:1.2*big,s:1.1*big,up:.6,life:1.4,op:.6});}
// ----- camera
let SHK=0;
function CAMF(p,l,fov=44,blur=14){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=blur;PU.whip.value.set(0,0);PU.zoom.value=0;camera.updateProjectionMatrix();}
const L=(a,b,u)=>lerp(a,b,u);
function CAMS(sh,p,l,fov=44,blur=14){const P=onShip(sh,p),Q=onShip(sh,l);CAMF(P.toArray(),Q.toArray(),fov,blur);}
// the Constitution's x over time: crawls forward while kedging, then runs at dawn
const CX=t=>t<53.9?t*.55:53.9*.55+(t-53.9)*(1.2+(t-53.9)*.5);
const BRX=(t,i)=>-95-i*12+t*.62;      // British squadron, a little faster: the gap shrinks
const BRZ=i=>SZ+[-14,10,-30,24,-44][i];
function fleet(t,calm,bcalm=calm){place(CON,CX(t),SZ);CON.tick(t);sails(CSAIL,calm);BRIT.forEach((b,i)=>{place(b,BRX(t,i),BRZ(i));b.tick(t+i);sails(BSAIL[i],bcalm);});}
// crew at the capstan: four sailors walk round it pushing the bars
function capstan(t,spin=1){const a=t*.9*spin;CAPG.rotation.y=-a;PUSH.forEach((c,i)=>{const q=a+i*PI/2,r=2.2;c.g.visible=true;c.g.position.set(Math.cos(q)*r,DKY,CAPZ+Math.sin(q)*r);c.g.rotation.set(0,-q+PI,0);c.set('push',t+i*.3,{dist:.6,speed:.9});c.face(i===1?'determined':'tired',{blink:true});});}
// ----- shots [start, fn(t,d,u)]
const SHOTS=[
// 1: hook - a sailor in a rowboat holds the anchor up, rowed far out in front of the big warship behind
[0,(t,d,u)=>{setMood(DAY);fleet(t,.25);const bx=CX(t)+34+t*.9;const B=boat(0,t,bx,SZ+.6,{anc:1});const hp=ROW[0][2].handPos('R').add(ROW[0][2].handPos('L')).multiplyScalar(.5);ANC[0].visible=true;ANC[0].position.set(hp.x,hp.y-.9,hp.z);ANC[0].rotation.set(0,PI/2,0);
  rope(ROPES[0],onShip(CON,[0,3.2,19]),ANC[0].position.clone().add(new V3(0,1.6,0)),1.2);const a=ss(u);
  CAMF([bx+L(6,6.5,a),SEA+L(1.4,1.6,a),SZ+L(6,5.4,a)],[bx+L(-.6,-1.2,a),SEA+L(1.5,1.9,a),SZ],L(50,47,a),10);}],
// 2: then he dropped it into the sea - close at the bow: the anchor falls, splash
[3.8,(t,d,u)=>{setMood(DAY);fleet(t,.25);const bx=CX(3.8)+34+3.8*.9;boat(0,t,bx,SZ+.6,{bface:'smug'});const fall=cl((t-4.2)/.5),p=bowPt(0);ANC[0].visible=t<4.75;ANC[0].position.set(p.x+.3,p.y-.6-fall*fall*2.6,p.z);ANC[0].rotation.set(0,PI/2,fall*.4);
  splash(t,4.72,new V3(p.x+.4,SEA+.1,p.z),1.2);rope(ROPES[0],onShip(CON,[0,3.2,19]),new V3(p.x+.4,SEA,p.z),.4);const pp=pop(t,4.72,.3);
  CAMF([bx+3.6,SEA+L(1.1,.9,u),SZ+L(3.2,2.8,u)-pp*.4],[bx+1.6,SEA+.4,SZ],46-2*pp,14);SHK=t>4.72&&t<4.95?.004:0;}],
// 3: five enemy warships closing in behind - high wide from astern: the Constitution, the British squadron on the horizon
[5.92,(t,d,u)=>{setMood(DAY);fleet(t,.25,.9);boat(0,t,CX(t)+38,SZ+.6,{});const a=ss(u);
  CAMF([CX(t)+L(30,40,a),L(14,24,a),SZ+L(40,58,a)],[CX(t)+L(-30,-45,a),L(2,0,a),SZ-4],L(46,50,a),8);}],
// 4: and he did it on purpose - the bow sailor grins at camera, punch-in
[8.83,(t,d,u)=>{setMood(DAY);fleet(t,.25);const bx=CX(8.83)+40;boat(0,t,bx,SZ+.6,{bface:'smug'});const p=pop(t,9.6,.3),q=onShip(BOATS[0],[0,1.2,1.55]);
  CAMF([q.x+L(3.2,2.6,u)-.6*p,q.y+.5,q.z+L(1.2,.9,u)],[q.x,q.y+.25,q.z],L(42,38,u)-3*p,18);SHK=t>9.6&&t<9.8?.003:0;}],
// 5: July 1812, the American frigate Constitution hunted by a British squadron - glide along the hull, squadron behind
[10.71,(t,d,u)=>{setMood(DAY);fleet(t,.35);const a=ss(u),cx=CX(t);
  CAMF([cx+L(22,-6,a),SEA+L(2.2,3.2,a),SZ+L(16,18,a)],[cx+L(6,-14,a),SEA+L(6,5,a),SZ],L(48,46,a),10);}],
// 6: and the wind had died. no wind, no sails, no escape - sails go slack, the flags drop, Hull looks up
[16.15,(t,d,u)=>{setMood(DAY);const calm=L(.9,.04,ss((t-16.3)/1.6));fleet(t,calm);HD.g.visible=true;HD.g.position.set(1.8,DKY,-6.4);HD.g.rotation.set(0,PI*.15,0);HD.set('idle',t);HD.face(t<18.6?'confused':'scared',{look:onShip(CON,[0,16,-2]).toArray(),blink:true});
  const a=ss(u);CAMS(CON,[L(2.9,2.7,a),DKY+L(1.2,.9,a),L(-3.3,-3.7,a)],[L(1.7,1.2,a),DKY+L(1.9,3.0,a),L(-6.6,-7.4,a)],L(48,52,a),14);}],
// 7: so Captain Isaac Hull tried something crazy - Hull on the quarterdeck, determined, points ahead
[20.65,(t,d,u)=>{setMood(DAY);fleet(t,.04);HD.g.visible=true;HD.g.position.set(1.8,DKY,-6.4);HD.g.rotation.set(0,0,0);HD.set(t<21.4?'idle':'point',t,{side:'R',target:onShip(CON,[0,3,40]).toArray()});HD.face('determined',{blink:true});
  const pp=pop(t,21.4,.3),a=ss(u);CAMS(CON,[L(2.9,2.6,a),DKY+1.5,L(-3.4,-3.9,a)+.3*pp],[1.8,DKY+1.45,-6.4],L(46,40,a)-3*pp,18);}],
// 8: his boats rowed a small anchor far ahead, as far as the rope would reach, and let it sink - track beside the rowing boat, rope paying out, the drop
[23.1,(t,d,u)=>{setMood(DAY);fleet(t,.04);const bx=CX(t)+22+(t-23.1)*2.2;const drop=27.4;boat(0,t,bx,SZ+.6,{anc:t<drop?1:null,bface:t<drop?'determined':'happy'});
  const p=bowPt(0);if(t<drop){const hp=ROW[0][2].handPos('R').add(ROW[0][2].handPos('L')).multiplyScalar(.5);ANC[0].visible=true;ANC[0].position.set(hp.x,hp.y-.9,hp.z);ANC[0].rotation.set(0,PI/2,0);rope(ROPES[0],onShip(CON,[0,3.2,19]),ANC[0].position.clone().add(new V3(0,1.6,0)),1.6);}
  else{const f=cl((t-drop)/.5);ANC[0].visible=f<1;ANC[0].position.set(p.x+.3,p.y-.6-f*f*2.6,p.z);rope(ROPES[0],onShip(CON,[0,3.2,19]),new V3(p.x+.4,SEA,p.z),1.0);splash(t,drop+.5,new V3(p.x+.4,SEA+.1,p.z),1.1);}
  const a=ss(u);CAMF([bx+L(-4,1,a),SEA+L(1.6,2.6,a),SZ+L(7,8.5,a)],[bx+L(0,1,a),SEA+L(.8,.4,a),SZ],L(48,46,a),11);}],
// 9: then the crew grabbed the capstan and pushed, round and round - on deck, orbit round the turning capstan
[29.3,(t,d,u)=>{setMood(DAY);fleet(t,.04);capstan(t-29.3);const p=onShip(CON,[0,DKY+.9,CAPZ]),a=ss(u),ang=L(.4,1.6,a);
  CAMF([p.x+Math.cos(ang)*6.2,p.y+L(2.6,2.0,a),p.z+Math.sin(ang)*6.2],[p.x,p.y-.1,p.z],L(50,46,a),14);}],
// 10: the whole ship crawled forward toward its own anchor - low at the waterline ahead, the taut rope, the bow creeping in
[32.72,(t,d,u)=>{setMood(DAY);fleet(t,.04);capstan(t-29.3);const cx=CX(t),ax=CX(32.72)+40;rope(ROPES[0],onShip(CON,[0,3.2,19]),new V3(ax,SEA-.2,SZ),.15);puffs(t,32.9+Math.floor((t-32.9)/.6)*.6,onShip(CON,[0,SEA+.2-SEA,20.5]),{n:3,v:.8,s:.8,life:.9,op:.35});
  const a=ss(u);CAMF([cx+L(34,31,a),SEA+L(.6,.8,a),SZ+L(-6,-4.5,a)],[cx+L(14,16,a),SEA+L(4,3.5,a),SZ],L(44,42,a),9);}],
// 11: by the time it got there, a second boat had already dropped another anchor further ahead - crane up: two boats leapfrogging
[35.99,(t,d,u)=>{setMood(DAY);fleet(t,.04);const cx=CX(t);boat(0,t,cx+26,SZ+3,{});boat(1,t,cx+52+(t-36)*.8,SZ-.5,{anc:t<39.6?1:null});const p=bowPt(1);
  if(t<39.6){const hp=ROW[1][2].handPos('R').add(ROW[1][2].handPos('L')).multiplyScalar(.5);ANC[1].visible=true;ANC[1].position.set(hp.x,hp.y-.9,hp.z);ANC[1].rotation.set(0,PI/2,0);}else{const f=cl((t-39.6)/.5);ANC[1].visible=f<1;ANC[1].position.set(p.x+.3,p.y-.6-f*f*2.6,p.z);}
  splash(t,40.1,new V3(p.x+.4,SEA+.1,p.z),1.3);rope(ROPES[0],onShip(CON,[0,3.2,19]),new V3(cx+40,SEA-.2,SZ),.2);rope(ROPES[1],onShip(CON,[.6,3.2,19]),t<39.6?ANC[1].position.clone().add(new V3(0,1.6,0)):new V3(p.x+.4,SEA,p.z),2.2);
  const a=ss(u);CAMF([cx+L(10,6,a),L(6,22,a),SZ+L(22,30,a)],[cx+L(22,30,a),L(0,-2,a),SZ],L(46,50,a),8);}],
// 12: drop, pull, drop, pull - two quick cuts: a splash ahead, the capstan bars swinging
[41.34,(t,d,u)=>{setMood(DAY);fleet(t,.04);const cx=CX(t);boat(2,t,cx+30,SZ+1.2,{bface:'determined'});const p=bowPt(2);splash(t,41.4,new V3(p.x+.4,SEA+.1,p.z),.8);
  CAMF([p.x+5.5,SEA+1.6,p.z+6],[p.x+.4,SEA+.6,p.z],44,14);}],
[41.83,(t,d,u)=>{setMood(DAY);fleet(t,.04);capstan((t-29.3)*1.6);const p=onShip(CON,[0,DKY+1.1,CAPZ]);CAMF([p.x-2.6,p.y+.4,p.z+3.4],[p.x,p.y-.2,p.z],48,16);SHK=.002;}],
// 13: but the British were watching, and they copied it - a British captain with his own boats out ahead of his ship
[43.31,(t,d,u)=>{setMood(DAY);fleet(t,.04);const b=BRIT[1];BRITC.g.visible=false;const bx=BRX(t,1);boat(2,t,bx+24,BRZ(1)+.5,{face:'angry',bface:'angry'});rope(ROPES[2],onShip(b,[0,3.2,19]),bowPt(2),1.2);
  const q=onShip(b,[0,DKY+1.6,6]),a=ss(u);CAMF([bx+L(30,26,a),SEA+L(2.2,3,a),BRZ(1)+L(9,11,a)],[bx+L(8,6,a),SEA+L(5,6,a),BRZ(1)],L(46,44,a),10);}],
// 14: closer. closer. - from behind the British bow, push toward the Constitution
[46.37,(t,d,u)=>{setMood(DAY);fleet(t,.04);const b=BRIT[1],p=onShip(b,[0,5,20]),cx=CX(t),k=ss(u);
  CAMF([p.x+L(0,6,k),p.y+L(.6,.2,k),p.z+L(.8,.6,k)],[cx-6,SEA+6,SZ],L(40,30,k),10);SHK=t>46.4&&t<47.4?.0015:0;}],
// 15: Hull dumped barrels of drinking water to make the ship lighter - a barrel tipped over the rail, water pouring, splashes
[47.58,(t,d,u)=>{setMood(DAY);fleet(t,.04);const tip=ss((t-48.0)/.5);BARREL.visible=true;BARREL.position.set(4.0,DKY+1.35,-2);BARREL.rotation.set(0,0,-tip*1.7);
  const sp=t>48.45;STREAM.visible=sp;if(sp){STREAM.position.set(4.75,(DKY+1.2)/2,-2);STREAM.scale.set(1,DKY+1.2,1);const m=onShip(CON,[4.8,0,-2]);for(let k=0;k<5;k++)splash(t,48.55+k*.5,new V3(m.x,SEA+.05,m.z),.6);}
  PUSH[0].g.visible=true;PUSH[0].g.position.set(3.0,DKY,-2.6);PUSH[0].g.rotation.set(0,PI*.55,0);PUSH[0].set('push',t,{dist:.6});PUSH[0].face('determined',{blink:true});
  const a=ss(u);CAMS(CON,[L(11,9.5,a),L(3.0,3.4,a),L(3.5,2.2,a)],[4.2,L(2.4,1.8,a),-2.2],L(46,44,a),12);}],
// 16: his crew kept pulling, all day and all night - night: moon, the capstan still turning, lanterns
[51.08,(t,d,u)=>{const nt=t>52.0;setMood(nt?NIGHT:DAY);fleet(t,.04);capstan(t-29.3);const p=onShip(CON,[0,DKY+.9,CAPZ]),a=ss(u),ang=L(2.4,3.1,a);
  CAMF([p.x+Math.cos(ang)*7,p.y+L(3.6,3,a),p.z+Math.sin(ang)*7],[p.x,p.y,p.z],48,14);}],
// 17: then at dawn, a breeze. the sails filled and Constitution slipped away - golden dawn, sails billow, she pulls away from the squadron
[53.91,(t,d,u)=>{setMood(GOLD);const fill=L(.04,1,ss((t-54.6)/1.6));fleet(t,fill,.3);const cx=CX(t);
  for(let k=0;k<6;k++)puffs(t,55.6+k*.4,onShip(CON,[0,SEA+.3-SEA,20]),{n:3,v:1.6,s:1,life:1,op:.45});
  const a=ss(u);CAMF([cx+L(-20,-34,a),SEA+L(3,6,a),SZ+L(30,40,a)],[cx+L(4,8,a),SEA+L(8,7,a),SZ],L(46,50,a),9);}],
// 18: a month later enemy cannonballs bounced off her sides - balls hit the hull and bounce off with sparks
[58.37,(t,d,u)=>{setMood(GOLD);fleet(t,1);const hits=[59.2,60.0,60.8];let shk=0;
  hits.forEach((h,k)=>{const lz=-6+k*5,hp=onShip(CON,[-4.0,1.5+k*.2,lz]);if(t>h-.35&&t<h+.7){BALL.visible=true;const P=t<h?onShip(CON,[-4.0-(h-t)*30,1.5+k*.2+(h-t)*1.5,lz]):onShip(CON,[-4.0-(t-h)*6,1.5+k*.2+(t-h)*2.4-(t-h)*(t-h)*4.9,lz]);BALL.position.copy(P);}
   chips(t,h,hp,{n:16,v:3,up:3,life:.7,s:.2,c:0xffd27a});if(t>h&&t<h+.25)shk=.006;});SHK=shk;
  const a=ss(u);CAMS(CON,[L(-15,-13,a),L(2.4,2.0,a),L(-12,-10,a)],[-4,L(3,4.5,a),L(-1,1,a)],L(46,42,a),12);}],
[61.63,(t,d,u)=>{setMood(GOLD);fleet(t,1);const cx=CX(t),a=ss(u);CAMF([cx+L(46,38,a),SEA+L(1.4,1.2,a),SZ+L(-14,-11,a)],[cx+L(2,4,a),SEA+L(9,8,a),SZ],L(42,46,a),8);}],
// 19: the ship that escaped by dropping anchor. would you have kept pulling? - mirrors shot 1: rowboat sailor waves, the ship behind at sunset
[63.51,(t,d,u)=>{setMood(GOLD);fleet(t,1);const bx=CX(t)+30;boat(0,t,bx,SZ+3.2,{bface:'happy'});const bw=ROW[0][2];bw.set('wave',t,{side:'R'});bw.face('happy',{blink:true});
  const a=ss(u);CAMF([bx+L(7,5.5,a),SEA+L(1.4,1.7,a),SZ+3.2+L(5.5,4.4,a)],[bx+L(-2,-4,a),SEA+L(1.6,2.4,a),SZ+3.2],L(50,46,a),10);}],
];
const FIN=67.6,CUTS=SHOTS.map(s=>s[0]).slice(1);
// ----- captions (house style: 2-3 word phrases, key words yellow)
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/anchor|purpose|five|1812|died|escape|crazy|seabed|capstan|round|crawled|drop|pull|copied|closer|water|night|dawn|breeze|bounced|ironsides|pulling/i;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:80px;-webkit-text-stroke:12px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(t>=66.9)c=PHR[PHR.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;
 capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('1812',50,20,84,10.8,13.6,0);label('5 WARSHIPS',50,20,72,6.3,8.7,1);label('OLD IRONSIDES',50,20,70,61.7,63.4,0);
const HIDE=[...BOATS,...BRIT,...ANC,...ROPES,BARREL,STREAM,BALL];
function update(t){
  for(const g of HIDE)g.visible=false;for(const c of ALLC)c.g.visible=false;for(const a of[CHIP,PUFF])a.forEach(s=>s.visible=false);cI=pI=0;SHK=0;CAPG.rotation.y=0;
  let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0])i++;const a=SHOTS[i][0],b=i+1<SHOTS.length?SHOTS[i+1][0]:FIN;
  SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK*4;camera.position.y+=Math.cos(t*83)*SHK*4;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();
  setTick(t,camera.position.y>12);if(S.wx)S.wx.visible=false;
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*cl((o.b-t)/.12);o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
  const fd=document.getElementById('fade');if(fd)fd.style.opacity=0;
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[4.72,'splash'],[9.6,'pop'],[27.9,'splash'],[40.1,'splash'],[41.4,'splash'],[42.35,'splash'],[48.6,'splash'],[59.2,'clank'],[60.0,'clank'],[60.8,'clank'],[21.4,'pop']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
