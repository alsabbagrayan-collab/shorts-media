// ===== THE TOWN WITH TWO BARBERS (Dec 18). Logic twist: a barber can't cut his own hair, so pick the barber with the bad haircut.
// Set library (desert old-west main street) + 3D cast + two hand-built barbershops (facades + open-front interiors). Build: bash work/barber/build.sh -> barber.js (?src=barber)
const ui=document.getElementById('ui');
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
const S=useSet('desert');const MOOD0={...S.info.mood};const V3=THREE.Vector3;
// ----- moods: the set's bright noon, then golden late afternoon for "by Friday" and the ending
const SKY=S.sky.children[0].material.uniforms;const SK0={};for(const k of['top','mid','hor','sc'])if(SKY[k])SK0[k]=SKY[k].value.clone();const SD0=SKY.sd?SKY.sd.value.clone():null,GL0=SKY.gl?SKY.gl.value:1;
const NOON={sky:null,mood:{...MOOD0}};
const GOLD={sky:{top:0x3a4c9c,mid:0xe39aa0,hor:0xffbf78,sd:[-.75,.16,.62],sc:0xffc070,gl:1.4},
 mood:{...MOOD0,sun:0xffc898,si:3.0,sd:[-.75,.3,.6],h:1.4,hc:0xffd8c8,hg:0xb8703a,fog:0xf0c8a8,tint:[1.04,.99,.95],css:'saturate(1.15) contrast(1.1) brightness(1.04)',warm:'rgba(255,140,80,.1)',leak:.6,rays:.3}};
const FLASH={sky:null,mood:{...MOOD0,css:'sepia(.5) saturate(1.15) contrast(1.05) brightness(1.1)',warm:'rgba(255,190,120,.12)'}};
let CURM=null;
function setMood(M){if(CURM===M)return;CURM=M;if(M.sky){const s=M.sky;for(const k of['top','mid','hor','sc'])if(SKY[k])SKY[k].value.copy(hx(s[k]));if(SKY.sd)SKY.sd.value.set(...s.sd).normalize();if(SKY.gl)SKY.gl.value=s.gl;}
 else{for(const k in SK0)SKY[k].value.copy(SK0[k]);if(SD0)SKY.sd.value.copy(SD0);if(SKY.gl)SKY.gl.value=GL0;}look(M.mood);}
// ----- materials + text textures
const txt=(w,h,draw)=>{const t=ctex(w,h,draw);t.anisotropy=8;return t;};
const signT=(s,bg,fg,font,o={})=>txt(512,128,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);if(o.grain)for(let i=0;i<900;i++){x.fillStyle=`rgba(40,25,15,${R(.05,.2)})`;x.fillRect(rnd()*w,rnd()*h,R(4,30),1.5);}
 x.strokeStyle=o.edge||fg;x.lineWidth=8;x.strokeRect(10,10,w-20,h-20);x.font=font;x.textAlign='center';x.textBaseline='middle';if(o.shadow){x.fillStyle=o.shadow;x.fillText(s,w/2+4,h/2+5);}x.fillStyle=fg;
 if(o.wob){[...s].forEach((ch,i)=>{x.save();x.translate(w/2+(i-(s.length-1)/2)*44,h/2+R(-6,6));x.rotate(R(-.18,.18));x.fillText(ch,0,0);x.restore();});}else x.fillText(s,w/2,h/2);});
const NEAT_T=signT('NEAT CUTS','#1f6a6e','#f6d36a','900 82px Montserrat',{shadow:'#0c3a3c',edge:'#f6d36a'});
const SHAG_T=signT("SHAGGY'S",'#b89a74','#5a2a18','900 78px Montserrat',{grain:1,wob:1,edge:'#7a5a3a'});
const poleT=txt(64,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=-4;i<12;i++){x.save();x.translate(0,i*32);x.transform(1,-.6,0,1,0,0);x.fillStyle=i%2?'#d8282e':'#2a46b8';x.fillRect(0,0,w,16);x.restore();}});poleT.wrapS=poleT.wrapT=THREE.RepeatWrapping;
const paintM=c=>GL(c,.35,.05),woodM=LM(0xffffff,{map:TX.wood}),darkM=LM(0x241a14),glassM=GL(0x9ac8dc,.08,.2,{transparent:true,opacity:.35}),goldM=GL(0xf2c040,.2,.8),chromeM=GL(0xe8ecf0,.12,.95),leatherR=GL(0xc8281e,.35,.05),leatherW=GL(0x8a6a4a,.7,0);
const mirrorM=GL(0xc8e4f0,.04,.9),mirrorD=GL(0x8a9aa0,.5,.3);
const checkT=txt(256,256,(x,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#f4efe6':'#1c1c22';x.fillRect(i*32,j*32,32,32);}});checkT.wrapS=checkT.wrapT=THREE.RepeatWrapping;
const wallpT=txt(256,256,(x,w,h)=>{x.fillStyle='#cfe8e0';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle='#b8dcd2';x.fillRect(i*32,0,12,h);}for(let i=0;i<16;i++){x.fillStyle='#f6d36a';x.beginPath();x.arc((i%4)*64+32,Math.floor(i/4)*64+32,4,0,7);x.fill();}});wallpT.wrapS=wallpT.wrapT=THREE.RepeatWrapping;
const grimeT=txt(256,256,(x,w,h)=>{x.fillStyle='#b8a07a';x.fillRect(0,0,w,h);for(let i=0;i<10;i++){x.fillStyle='#a88e68';x.fillRect(i*26,0,3,h);}for(let i=0;i<260;i++){x.fillStyle=`rgba(70,50,30,${R(.05,.25)})`;x.beginPath();x.arc(rnd()*w,rnd()*h,R(2,14),0,7);x.fill();}});grimeT.wrapS=grimeT.wrapT=THREE.RepeatWrapping;
// ----- barber chair (built once per shop): chrome pedestal, leather seat, back, arms, footrest
function chair(P,x,z,ry,leather,o={}){const g=G(P,[x,0,z]);g.rotation.y=ry;const b=new Bld();
 b.cyl(.42,.5,.12,chromeM,[0,.06,0]);b.cyl(.12,.14,.45,chromeM,[0,.33,0]);b.box(.72,.18,.68,leather,[0,.62,0]);b.box(.66,.12,.62,leather,[0,.72,.02]);
 b.box(.68,.9,.16,leather,[0,1.18,-.32],[-.12,0,0]);b.box(.42,.26,.14,leather,[0,1.75,-.4],[-.12,0,0]);for(const s of[-1,1]){b.box(.1,.08,.6,chromeM,[s*.4,.95,0]);b.box(.06,.26,.06,chromeM,[s*.4,.8,.24]);}
 b.box(.5,.05,.26,chromeM,[0,.3,.52],[.5,0,0]);if(o.torn)b.box(.2,.05,.2,LM(0xe8dcc0),[.15,.79,.1]);b.done(g,INK1);g.seat=.78;return g;}
// barber pole (spins via texture offset)
const POLES=[];function pole(P,x,y,z,fade){const g=G(P,[x,y,z]),b=new Bld();b.cyl(.2,.2,.18,fade?mirrorD:chromeM,[0,0,0]);b.cyl(.2,.2,.18,fade?mirrorD:chromeM,[0,1.52,0]);b.sph(.16,fade?mirrorD:goldM,[0,1.72,0]);b.done(g,INK1);
 const m=new THREE.MeshLambertMaterial({map:poleT.clone(),color:fade?0xc8b8a8:0xffffff});m.map.needsUpdate=true;const c=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,1.36,20,1,true),m);c.position.y=.76;g.add(c);
 const gl=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,1.36,20,1,true),glassM);gl.position.y=.76;g.add(gl);POLES.push([m.map,fade?0:1]);return g;}
// ----- the two facades on main street: NEAT CUTS (north side, x=7, faces +z) and SHAGGY'S (south side, x=9, faces -z)
const FAC=G(scene);
function facade(x,zf,dir,neat){const g=G(FAC,[x,.25,zf]);g.rotation.y=dir>0?0:PI;const b=new Bld(),w=neat?8.4:9.4,h=7.6;
 const wall=neat?LM(0xf4f1ea,{map:rep(TX.wood,.6,1.5)}):LM(0xa8906c,{map:rep(grimeT,1,1)}),trim=neat?paintM(0x1f6a6e):LM(0x6a4a30);
 b.box(w,h,.25,wall,[0,h/2,0]);for(const s of[-1,1])b.box(.3,h,.32,trim,[s*w/2,h/2,0]);b.box(w+.5,.3,.45,trim,[0,h,0]);b.box(w+.3,.22,.4,trim,[0,3.0,.02]);
 // big shop window either side of the door, door, sign board
 for(const s of[-1,1]){b.box(2.5,1.9,.1,glassM,[s*2.35,1.6,.16]);b.box(2.7,.14,.2,trim,[s*2.35,2.6,.16]);b.box(2.7,.14,.2,trim,[s*2.35,.62,.16]);b.box(.14,2.1,.2,trim,[s*2.35-s*1.3,1.6,.16]);}
 b.box(1.2,2.3,.12,neat?paintM(0x1f6a6e):LM(0x5a3e2a,{map:TX.wood}),[0,1.15,.15]);b.sph(.06,goldM,[.42,1.15,.24]);
 if(neat){for(const s of[-1,1]){b.box(2.4,.3,.35,paintM(0x2a5a3a),[s*2.35,.45,.32]);for(let i=0;i<7;i++)b.sph(.11,LM([0xff5a7a,0xffd23a,0xffffff,0xff8a3a][i%4]),[s*2.35-1+i*.33,.66,.36]);}
  b.box(w-.6,.12,.9,paintM(0x1f6a6e),[0,3.25,.55],[.25,0,0]);}
 else{b.box(.8,.5,.06,LM(0x3a2a1e),[2.4,1.7,.22],[0,0,.25]);b.box(1.2,.06,.06,LM(0x2a1e16),[-2.1,1.9,.24],[0,0,.7]);b.box(1.0,.06,.06,LM(0x2a1e16),[-2.4,1.5,.24],[0,0,-.5]);}
 b.done(g,INK1);
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.4),LM(0xffffff,{map:neat?NEAT_T:SHAG_T}));sg.position.set(0,4.6,.16);if(!neat)sg.rotation.z=-.06;g.add(sg);
 pole(g,neat?-3.9:3.95,.4,.55,!neat);return g;}
const FN=facade(7,-7.68,1,true),FS=facade(9,7.68,-1,false);
// fill light on SHAGGY'S side of the street (the low sun leaves the south-side fronts in shade)
const FILL=new THREE.DirectionalLight(0xffd8b0,1.5);FILL.position.set(-4,9,-24);FILL.target.position.set(0,0,0);scene.add(FILL);scene.add(FILL.target);const FILL2=new THREE.PointLight(0xffe0b8,1.6,12,1.5);FILL2.position.set(200,3.2,2.6);scene.add(FILL2);
// ----- interiors: two open-front rooms far east of town (camera looks in from the open side, +z)
function room(cx,neat){const P=G(scene,[cx,0,0]),b=new Bld(),W=7,D=6,H=4;
 const flo=neat?LM(0xffffff,{map:rep(checkT,1.6,1.6)}):LM(0xc8a880,{map:rep(TX.wood,1.4,1.4)}),wal=neat?LM(0xffffff,{map:rep(wallpT,2,1.2)}):LM(0xffffff,{map:rep(grimeT,1.5,1)}),wain=neat?paintM(0x1f6a6e):LM(0x6a4a30,{map:TX.wood});
 b.box(W,.2,D,flo,[0,1.0,0]);b.box(W,H,.2,wal,[0,1.1+H/2,-D/2]);for(const s of[-1,1])b.box(.2,H,D,wal,[s*W/2,1.1+H/2,0]);
 b.box(W,1.1,.08,wain,[0,1.65,-D/2+.14]);for(const s of[-1,1])b.box(.08,1.1,D,wain,[s*(W/2-.14),1.65,0]);
 // mirror wall + counter with bottles, combs, scissors, towels
 b.box(3.6,1.5,.06,neat?mirrorM:mirrorD,[0,3.05,-D/2+.16]);b.box(3.9,1.7,.08,neat?goldM:LM(0x5a3e2a),[0,3.05,-D/2+.12]);
 b.box(4.2,.12,.6,neat?LM(0xf4efe6):woodM,[0,2.1,-D/2+.45]);b.box(4.2,.9,.55,neat?paintM(0x1f6a6e):LM(0x7a5a3a,{map:TX.wood}),[0,1.6,-D/2+.45]);
 const bc=neat?[0x2aa0b8,0xf6d36a,0xd8402e,0x3ab86a,0xa86ae8]:[0x6a7a3a,0x8a6a4a,0x5a5a5a];for(let i=0;i<(neat?9:5);i++)b.cyl(.07,.08,R(.28,.42),GL(bc[i%bc.length],.15,.1,{transparent:true,opacity:.85}),[-1.8+i*(neat?.45:.8)+(neat?0:R(-.1,.1)),2.32,-D/2+.42],neat?null:[0,0,R(-.4,.4)]);
 for(let i=0;i<3;i++)b.box(.5,.1,.35,LM(neat?0xffffff:0xc8b898),[1.2+i*.08,2.22+i*.1,-D/2+.5]);
 if(neat){for(let i=0;i<5;i++)b.box(.5,.75,.05,LM([0xd8402e,0x2aa0b8,0xf6d36a,0x3ab86a,0xa86ae8][i]),[-2.9+i*1.45,3.95,-D/2+.13]);for(const s of[-1,1])b.cyl(.35,.25,.7,LM(0x7a4a2a),[s*2.9,1.45,-D/2+.6]);for(const s of[-1,1])b.sph(.45,LM(0x3a8a3a,{map:TX.leaf}),[s*2.9,2.05,-D/2+.6]);}
 else{for(let i=0;i<40;i++)b.box(R(.1,.3),.02,R(.05,.18),LM([0xc8602a,0x5a3a20,0x2a1e16][i%3]),[R(-3,3),1.11,R(-2.6,2.4)],[0,R(0,3),0]);b.box(1.4,.06,.06,LM(0x2a1e16),[-.6,3.3,-D/2+.22],[0,0,.6]);b.box(.9,.06,.06,LM(0x2a1e16),[.5,2.8,-D/2+.22],[0,0,-.4]);
  b.box(.06,1.6,.06,woodM,[2.6,1.9,1.6],[0,0,.25]);b.box(.6,.25,.1,LM(0xb89a5a),[2.9,1.15,1.6],[0,0,.25]);b.cyl(.3,.3,.7,woodM,[-2.9,1.45,1.8]);}
 b.done(P,INK1);
 const C=chair(P,0,-.6,0,neat?leatherR:leatherW,{torn:!neat});C.position.y=1.1;
 pole(P,2.9,1.1,-D/2+.6,!neat);
 // warm interior lights (the room is open at the front)
 const L1=new THREE.PointLight(neat?0xfff0d8:0xffd0a0,neat?2.2:1.6,14,1.6);L1.position.set(0,4.2,.6);P.add(L1);
 P.chair=C;P.floorY=1.1;return P;}
const RN=room(170,true),RS=room(200,false);
// window wall with the crowd pressed against it (in front of Shaggy's room, at its open side)
const WIN=G(RS,[0,0,3.2]);{const b=new Bld(),fr=LM(0x6a4a30);b.box(7,.6,.2,fr,[0,1.4,0]);b.box(7,.5,.2,fr,[0,3.9,0]);for(const x of[-3.4,-1.15,1.15,3.4])b.box(.18,2.6,.2,fr,[x,2.6,0]);b.done(WIN,INK1);}WIN.visible=false;
// ----- cast
const BASE=CAST.sam;
CAST.stranger={...BASE,title:'Stranger',skin:0xe8b890,eyeC:0x3a5a7a,browC:0x6a4020,hair:{s:'cap',c:0x5a3416,th:1.5},hat:null,
 top:{c:0xe8dcc0,sl:'long',coat:{len:.85,c:0x9a7048,gap:.45},collar:{c:0xe8dcc0}},bot:{kind:'pants',c:0x3a3a48},shoe:{kind:'boot',c:0x5a3a24,sole:0x2a1a12,shaft:.6},acc:[['neckerchief',{c:0xc8302a}],['belt',{c:0x3a2416,buckle:0xe0b040}]]};
CAST.stranger2={...CAST.stranger,hair:{s:'swoop',c:0x5a3416,th:1.2}};
CAST.neat={...BASE,title:'Mister Neat',skin:0xf2caa4,eyeC:0x2a3a5a,browC:0x141414,hair:{s:'swoop',c:0x16161a,th:1.2},hat:null,
 top:{c:0xffffff,sl:'long',collar:{c:0xffffff},buttons:{n:4,cols:[.3],c:0x1f6a6e},coat:{len:.5,c:0xffffff,gap:.35}},bot:{kind:'pants',c:0x2a2a36},shoe:{kind:'shoe',c:0x141414},acc:[['moustache',{c:0x16161a,s:.8}],['tie',{c:0x1f6a6e}]]};
CAST.shaggy={...BASE,title:'Mister Shaggy',skin:0xf0c098,eyeC:0x3a6a3a,browC:0xc8602a,hair:{s:'puff',c:0xc8602a,th:2.2},hat:null,
 top:{c:0xd8c8a0,sl:'short'},bot:{kind:'pants',c:0x5a4a3a},shoe:{kind:'shoe',c:0x4a3020},acc:[['vest',{c:0x6a4a2a}],['beard',{c:0xc8602a,big:1}]]};
const STR=mkChar('stranger'),STR2=mkChar('stranger2'),NT=mkChar('neat'),SH=mkChar('shaggy');
const TOWN=['rose','lily','harper','jay','hank','grumble','val','marco','rose','jay','harper','hank'].map(n=>mkChar(n));
const ALLC=[STR,STR2,NT,SH,...TOWN];
const WILDS=[];function wild(c,col,n,sc,bald){const g=G(scene),m=LM(col),hr=c.d.hr;for(let i=0;i<n;i++){const a=rnd()*6.28,e=R(-.2,1.2),L=R(.5,1.1)*hr*sc,k=new THREE.Mesh(new THREE.ConeGeometry(hr*R(.12,.2)*sc,L,5),m);
 const d=new V3(Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a)*.8-.15).normalize();k.position.copy(d.clone().multiplyScalar(hr*1.05+L*.35));k.quaternion.setFromUnitVectors(new V3(0,1,0),d.add(new V3(R(-.4,.4),R(-.2,.3),R(-.4,.4))).normalize());g.add(k);}
 if(bald){const p=new THREE.Mesh(new THREE.SphereGeometry(hr*.38,14,10),LM(c.D.skin));p.scale.set(1,.35,1);p.position.set(hr*.45,hr*.88,-hr*.1);p.rotation.z=-.5;g.add(p);}
 g.visible=false;WILDS.push([g,c]);return g;}
wild(SH,0xc8602a,22,1.25,true);wild(STR,0x5a3416,12,.8,false);
function wildTick(){for(const[g,c]of WILDS){g.visible=c.g.visible;if(!g.visible)continue;c.g.updateMatrixWorld(true);const hh=head(c);g.position.set(hh.x,hh.y-c.d.hr*.55,hh.z);g.rotation.y=c.g.rotation.y;}}
const at=(c,x,y,z,act,t,face,o={})=>{c.g.visible=true;c.g.position.set(x,y,z);c.g.rotation.set(0,o.ry??0,0);if(o.face)faceToward(c,o.face);c.face(face,{look:o.look,blink:true});c.set(act,t,o);};
// ----- props: scissors, comb, broom, little bird, hair clumps, sparkles, tumbleweed
const SCIS=G(scene);{const b=new Bld();for(const s of[-1,1]){b.box(.03,.24,.015,chromeM,[s*.02,.12,0],[0,0,s*.12]);b.tor(.05,.012,goldM,[s*.04,-.04,0]);}b.done(SCIS,null);}SCIS.visible=false;
const COMB=G(scene);{const b=new Bld();b.box(.04,.26,.02,LM(0x1a1a1e),[0,.13,0]);b.done(COMB,null);}COMB.visible=false;
const BROOM=G(scene);{const b=new Bld();b.cyl(.02,.02,1.3,woodM,[0,.65,0]);b.cyl(.13,.18,.3,LM(0xd8b860),[0,-.08,0]);b.done(BROOM,INK1);}BROOM.visible=false;
const BIRD=G(scene);{const b=new Bld();b.sph(.12,LM(0x6aa8e8),[0,0,0],[1,.9,1.1]);b.sph(.08,LM(0x6aa8e8),[0,.12,.06]);b.box(.04,.03,.06,LM(0xf6a030),[0,.11,.15]);for(const s of[-1,1])b.sph(.018,LM(0x111111),[s*.04,.15,.12]);b.box(.04,.12,.14,LM(0x4a88c8),[0,.02,-.14],[.5,0,0]);b.done(BIRD,INK1);}BIRD.visible=false;
const sprP=(n,map,o={})=>Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const HAIR=sprP(60,dotTx,{color:0x6a4020}),SPK=sprP(40,dotTx,{color:0xffffff}),PUFF=sprP(40,puffTx,{color:0xe8d4b4});let hI=0,kI=0,pI=0;
function hairFall(t,t0,p,o={}){const age=t-t0,life=o.life||1.4;if(age<0||age>life)return;for(let i=0;i<(o.n||10)&&hI<HAIR.length;i++){const s=HAIR[hI++];s.visible=true;s.material.color.setHex(o.c||0x6a4020);const a=s.u[0]*6.28,v=.4+s.u[1]*.6;
 s.position.set(p.x+Math.cos(a)*v*age,p.y+.3*age-1.6*age*age*(.6+s.u[2]),p.z+Math.sin(a)*v*age);const q=.07+.05*s.u[2];s.scale.set(q*1.8,q,1);s.material.rotation=a+age*3;}}
function sparkle(t,t0,p,o={}){const age=t-t0,life=o.life||1;if(age<0||age>life)return;for(let i=0;i<(o.n||8)&&kI<SPK.length;i++){const s=SPK[kI++];s.visible=true;const a=i/(o.n||8)*6.28+s.u[0];const r=(o.r||.35)*(.6+age);
 s.position.set(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.8,p.z+.1);const q=(o.s||.08)*Math.sin(cl(age/life)*PI);s.scale.set(q,q,1);}}
function dust(t,t0,p,o={}){const age=t-t0,life=o.life||1.6;if(age<0||age>life)return;for(let i=0;i<(o.n||6)&&pI<PUFF.length;i++){const s=PUFF[pI++],a=i/(o.n||6)*6.28+s.u[0],e=1-Math.exp(-age*2.2);s.visible=true;
 const q=(o.s||.8)*(.6+e*1.4);s.position.set(p.x+Math.cos(a)*e*(o.v||1),p.y+q*.3+e*.4,p.z+Math.sin(a)*e*(o.v||1)*.5);s.scale.set(q,q,1);s.material.opacity=(o.op||.45)*(1-age/life)*cl(age*8);}}
// ----- camera
let SHK=0;
function CAMF(p,l,fov=44,blur=14){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=blur;PU.whip.value.set(0,0);PU.zoom.value=0;camera.updateProjectionMatrix();}
const L=(a,b,u)=>lerp(a,b,u),WK=.25;   // boardwalk height
const head=c=>{c.g.updateMatrixWorld(true);const p=new V3();c.g.getWorldPosition(p);return p.add(new V3(0,c.d.H*.9,0));};
// interior anchors
const RNx=170,RSx=200,FY=1.1;
function sitIn(c,Rx,t,face,look){c.g.visible=true;c.g.position.set(Rx,FY+.0,-.6+.18);c.g.rotation.set(0,0,0);c.set('sit',t,{seat:.78});c.face(face,{look,blink:true});}
function cutter(c,Rx,t,face,o={}){c.g.visible=true;c.g.position.set(Rx+(o.x??.75),FY,-.6+(o.z??.15));faceToward(c,[Rx,FY,-.6]);c.set('hold',t,{side:'R',high:.9});c.face(face,{look:[Rx,FY+1.3,-.6],blink:true});c.g.updateMatrixWorld(true);
 const hp=c.handPos('R');SCIS.visible=true;SCIS.position.copy(hp);SCIS.rotation.set(0,0,Math.sin(t*14)*.15);return hp;}
// ----- shots [start, fn(t,d,u)]
const SHOTS=[
// 1: hook - the stranger walks past the gleaming NEAT CUTS (Mister Neat waves from his door); tracking low along the boardwalk
[0,(t,d,u)=>{setMood(NOON);const x=4.2+t*1.25;at(STR,x,0,-4.4,'walk',t,'determined',{ry:PI/2,speed:1.25,look:[7,1.8,-6.6]});
  at(NT,7,WK,-6.4,t<1.4?'idle':'wave',t,'smug',{face:[x,0,-4.4],side:'R',look:head(STR).toArray()});const a=ss(u);
  CAMF([L(12.8,12.2,a),1.4,L(.2,-.4,a)],[L(7.0,7.2,a),2.7,-6.4],L(62,58,a),14);}],
// 2: then he sat down in a dusty little shop where the barber's hair looked like a bird slept in it - inside Shaggy's: push in on Shaggy's wild hair, a bird pops out
[3.08,(t,d,u)=>{setMood(NOON);sitIn(STR,RSx,t,'smug',[RSx+.9,FY+1.6,-.4]);at(SH,RSx+1.0,FY,-.3,'idle',t,t<7.4?'happy':'shocked',{face:[RSx+.3,0,3],look:t<7.3?[RSx,FY+1.3,-.6]:[RSx+1,FY+2.2,-.3]});
  const hh=head(SH);const bp=ss((t-7.3)/.35);BIRD.visible=t>7.3;BIRD.position.set(hh.x+.05,hh.y+.1+bp*.28+.03*Math.sin(t*20),hh.z+.05);BIRD.rotation.set(0,-.6+.4*Math.sin(t*6),0);sparkle(t,7.4,new V3(hh.x,hh.y+.45,hh.z),{n:6,r:.25,s:.12,life:.6});
  const a=ss(u),p=pop(t,7.35,.3);CAMF([RSx+L(.1,.7,a),FY+L(1.7,1.9,a),L(3.6,2.3,a)-.3*p],[RSx+L(.4,.95,a),FY+L(1.4,1.7,a),L(-.5,-.3,a)],L(46,38,a)-3*p,22);}],
// 3: on purpose - the stranger in the chair, close, smug, punch-in
[9.47,(t,d,u)=>{setMood(NOON);sitIn(STR,RSx,t,'smug',[RSx-.6,FY+1.4,2]);at(SH,RSx+.95,FY,-.2,'idle',t,'confused',{face:[RSx,FY,-.6],look:[RSx,FY+1.3,-.6]});const p=pop(t,9.5,.3);
  CAMF([RSx-.5,FY+1.75,L(2.4,2.1,u)-.3*p],[RSx,FY+1.5,-.4],L(44,40,u)-3*p,20);SHK=t>9.5&&t<9.7?.002:0;}],
// 4: the town had only two barbers - crane up over main street: NEAT CUTS on one side, SHAGGY'S right across
[10.49,(t,d,u)=>{setMood(NOON);at(NT,7,WK,-6.2,'idle',t,'smug',{ry:0,look:[8,1,0]});at(SH,9,WK,6.2,'idle',t,'happy',{ry:PI,look:[8,1,0]});const a=ss(cl((u-.35)/.4)),ang=L(-PI/2,PI/2,a);
  CAMF([8,2.0,0],[8+Math.cos(ang)*6+L(-1,1,a),3.6,Math.sin(ang)*6],72,9);}],
// 5: Mister Neat, perfect hair, shiny chairs - inside NEAT CUTS: he combs his hair, sparkle, the red chair gleaming
[12.52,(t,d,u)=>{setMood(NOON);at(NT,RNx+.9,FY,.3,'hold',t,'smug',{face:[RNx-.4,FY,3],side:'R',high:1,look:[RNx-.6,FY+1.7,3]});NT.g.updateMatrixWorld(true);COMB.visible=true;COMB.position.copy(NT.handPos('R'));COMB.rotation.set(0,0,1.2+Math.sin(t*6)*.3);
  const hh=head(NT);sparkle(t,13.6,new V3(hh.x,hh.y+.2,hh.z),{n:8,r:.35,s:.08});sparkle(t,14.4,new V3(RNx,FY+.9,-.4),{n:6,r:.5,s:.08});
  const a=ss(u);CAMF([RNx+L(-1.8,-1.2,a),FY+L(1.6,1.75,a),L(3.6,3.0,a)],[RNx+L(.2,.6,a),FY+L(1.2,1.4,a),L(-.2,0,a)],L(46,42,a),22);}],
// 6: and Mister Shaggy, worst haircut anyone had ever seen - Shaggy sweeps his dusty boardwalk, a tumbleweed rolls past, he grins
[15.79,(t,d,u)=>{setMood(NOON);at(SH,9.4,0,4.5,'hold',t,t<17.6?'happy':'laugh',{ry:PI,side:'L',high:0,look:[7,1.6,1]});SH.g.updateMatrixWorld(true);BROOM.visible=true;BROOM.position.copy(SH.handPos('L')).add(new V3(0,-.6,0));BROOM.rotation.set(Math.sin(t*5)*.4,0,.2);
  dust(t,16.1+Math.floor((t-16.1)/.5)*.5,new V3(9.6,0,3.9),{n:4,s:.6,op:.35});const a=ss(u),p=pop(t,17.6,.3);
  CAMF([L(7.6,7.9,a),L(1.4,1.5,a),L(.6,1.4,a)-.3*p],[9.4,L(1.4,1.6,a),4.5],L(46,40,a)-3*p,22);}],
// 7: everyone went to Mister Neat - a line of townsfolk at NEAT CUTS, Neat waving them in
[19.68,(t,d,u)=>{setMood(NOON);at(NT,6.4,WK,-6.6,'wave',t,'happy',{ry:0,side:'L',look:[2,1.5,-4.6]});TOWN.slice(0,6).forEach((c,i)=>at(c,4.6-i*1.5,0,-4.5+.25*(i%2),'idle',t+i*.3,i%2?'happy':'neutral',{ry:PI/2,look:[7,1.6,-7]}));
  const a=ss(u);CAMF([L(-4,-2,a),L(1.5,1.7,a),L(-.8,-.2,a)],[L(3,5,a),1.4,-6.2],L(48,44,a),12);}],
// 8: why wouldn't you? just look at him - Neat's proud close-up, glint, punch-in
[21.70,(t,d,u)=>{setMood(NOON);at(NT,6.4,WK,-6.6,'idle',t,'smug',{ry:.2,look:[6.6,1.8,-3.4]});const hh=head(NT);sparkle(t,22.9,new V3(hh.x+.15,hh.y+.15,hh.z+.2),{n:8,r:.3});const p=pop(t,22.8,.3);
  CAMF([6.6,WK+1.75,L(-4.1,-4.4,u)-.3*p],[6.45,WK+1.62,-6.6],L(40,36,u)-3*p,26);}],
// 9: but the stranger noticed something - on Shaggy's boardwalk he squints across the street at Neat's shop
[24.01,(t,d,u)=>{setMood(NOON);at(STR,12,WK,5.6,'idle',t,'think',{face:[7,1.6,-7],look:[7,2.2,-7]});at(SH,8.2,WK,6.2,'idle',t,'neutral',{face:[7,1,-7]});const a=ss(u);
  CAMF([L(11.6,11.3,a),WK+L(1.7,1.75,a),L(3.0,3.4,a)],[12,WK+1.6,5.6],L(44,40,a),22);}],
// 10: a barber can't cut his own hair. not the back. not properly - inside NEAT CUTS, Neat twists to reach the back of his head with scissors, fails
[26.14,(t,d,u)=>{setMood(NOON);at(NT,RNx+1.6,FY,.7,'hold',t,t<28.3?'determined':t<29.3?'confused':'shocked',{ry:PI,both:true,high:1,look:[RNx,FY+2.6,-2.8]});NT.g.updateMatrixWorld(true);
  SCIS.visible=true;const hh0=head(NT);SCIS.position.set(hh0.x+.18,hh0.y-.15,hh0.z+.32);SCIS.rotation.set(.4,0,-.6+Math.sin(t*12)*.25);if(t>28.3)hairFall(t,28.5,head(NT),{n:3,c:0x16161a,life:1});
  const a=ss(u);CAMF([RNx+L(1.0,1.3,a),FY+L(1.75,1.8,a),L(-1.0,-1.2,a)],[RNx+1.6,FY+1.6,.7],L(46,42,a),14);}],
// 11: so who gave Mister Neat that perfect haircut? only one other barber in town - the stranger points across; whip across the street to SHAGGY'S
[30.35,(t,d,u)=>{setMood(NOON);at(STR,12,WK,5.6,t<31.3?'idle':'point',t,'smug',{face:[7,1.6,-7],side:'R',target:[7,2,-7],look:[7,2.2,-7]});at(NT,7,WK,-6.2,'idle',t,'smug',{ry:0,look:[8,1.6,0]});
  const a=ss(cl((t-33.1)/1.6));CAMF([L(13,6,a),L(2.0,2.2,a),L(4.6,-2.5,a)],[L(7,9,a),L(2.4,3.2,a),L(-7,7.5,a)],L(46,64,a),L(12,10,a));}],
// 12: Mister Shaggy - flashback (sepia): Shaggy cutting Neat's perfect hair
[36.0,(t,d,u)=>{setMood(FLASH);sitIn(NT,RNx,t,'happy',[RNx,FY+1.3,3]);cutter(SH,RNx,t,'determined');hairFall(t,36.1,head(NT),{n:6,c:0x16161a});
  const p=pop(t,36.05,.3);CAMF([RNx-.9,FY+1.8,2.3-.3*p],[RNx+.4,FY+1.6,-.4],46-3*p,22);}],
// 13: and who gave Mister Shaggy that disaster? Mister Neat - flashback: Neat hacking at Shaggy's hair, chunks flying
[37.02,(t,d,u)=>{setMood(FLASH);sitIn(SH,RSx,t,t<39.6?'scared':'shocked',[RSx,FY+1.3,3]);cutter(NT,RSx,t,t<39.6?'smug':'scared');for(const k of[37.2,37.8,38.4,39.0,39.7])hairFall(t,k,head(SH),{n:10,c:0xc8602a,life:1.2});
  const a=ss(u),p=pop(t,39.65,.3);CAMF([RSx+L(-1.1,-.8,a),FY+1.8,L(2.4,2.0,a)-.3*p],[RSx+.45,FY+1.6,-.4],L(48,44,a)-3*p,22);SHK=t>39.65&&t<39.85?.003:0;}],
// 14: snip, snip, snip - Shaggy cuts, hair flies; the whole street pressed against the window
[40.56,(t,d,u)=>{setMood(NOON);sitIn(STR,RSx,t,'scared',[RSx,FY+1.3,3]);const hp=cutter(SH,RSx,t,'determined');for(const k of[40.6,41.1,41.65])hairFall(t,k,head(STR),{n:8});
  const a=ss(u);CAMF([RSx+L(-1.1,-.8,a),FY+1.8,L(2.2,1.9,a)],[RSx+.45,FY+1.6,-.4],46,22);}],
[42.15,(t,d,u)=>{setMood(NOON);WIN.visible=true;sitIn(STR,RSx,t,'scared',[RSx,FY+1.3,3]);cutter(SH,RSx,t,'determined');hairFall(t,42.3+Math.floor((t-42.3)/.6)*.6,head(STR),{n:6});
  [TOWN[3],TOWN[4],TOWN[5],TOWN[7]].forEach((c,i)=>at(c,RSx+[-1.5,-.5,.5,1.5][i],FY,3.4,'idle',t+i*.2,['shocked','love','shocked','laugh'][i],{ry:PI,look:[RSx,FY+1.3,-.6]}));
  const a=ss(u);CAMF([RSx+L(-.6,-.3,a),FY+L(1.2,1.3,a),L(-.2,.6,a)],[RSx+L(-.3,0,a),FY+1.6,3.6],L(58,52,a),12);}],
// 15: ten minutes later the stranger stepped outside with the best haircut the town had ever seen - he steps out into the sun, new hair gleams, the crowd gasps
[44.66,(t,d,u)=>{setMood(NOON);const W0=44.66;STR2.g.visible=true;walkTo(STR2,t-W0,[[9,7.0],[9,2.8]],1.4,()=>0);STR2.face(t<47?'determined':'smug',{blink:true});const hh=head(STR2);sparkle(t,47.0,new V3(hh.x,hh.y+.2,hh.z),{n:10,r:.4,s:.1});sparkle(t,47.9,new V3(hh.x,hh.y+.2,hh.z),{n:8,r:.3,s:.08});
  TOWN.slice(1,5).forEach((c,i)=>at(c,9-3.0+i*2.0,0,3.0-.3*Math.abs(i-1.5),t>47.0?'cheer':'idle',t+i*.2,t>47.0?['shocked','love','laugh','shocked'][i]:'neutral',{face:[9,0,4.6],look:hh.toArray(),intensity:.7}));
  const a=ss(u),p=pop(t,47.0,.3);CAMF([L(9.2,9.0,a),L(2.6,2.2,a),L(-.8,-.6,a)-.3*p],[9,L(1.5,1.4,a),L(6.5,3.0,a)],L(40,34,a)-3*p,12);}],
// 16: by Friday the line outside Shaggy's door went all the way around the block - golden light, crane up from the SHAGGY'S sign along the queue
[50.30,(t,d,u)=>{setMood(GOLD);at(SH,9,WK,6.4,'wave',t,'laugh',{ry:PI,side:'R',look:[4,2,0]});TOWN.forEach((c,i)=>{const on=i<3,x=on?7.4-i*1.4:6.0-(i-3)*1.45,z=on?5.8:3.7;at(c,x,on?WK:0,z,'idle',t+i*.25,['happy','neutral','happy','tired','happy','neutral'][i%6],{ry:PI/2,look:[x+3,1.6,z]});});
  const a=ss(u);CAMF([L(13,15,a),L(2.4,9,a),L(-1.0,-5,a)],[L(8,4,a),L(3.2,1.4,a),L(5.6,4.6,a)],L(58,56,a),8);}],
// 17: and Mister Neat sat in his shiny empty shop, staring at the perfect hair he couldn't even cut himself - alone in his chair, golden light, slow push
[55.31,(t,d,u)=>{setMood(GOLD);NT.g.visible=true;NT.g.position.set(RNx,FY,-.42);NT.g.rotation.set(0,0,0);NT.set('sit',t,{seat:.78});NT.face(t<58?'sad':'cry',{look:[RNx+.3,FY+1.4,3],blink:true});
  const a=ss(u);CAMF([RNx+L(1.4,.8,a),FY+L(1.9,1.75,a),L(3.6,2.4,a)],[RNx+.1,FY+L(1.5,1.45,a),-.4],L(48,40,a),14);}],
// 18: so be honest, which chair would you have picked? - mirrors the opening: main street at sunset, both barbers in their doors, the stranger between them
[61.33,(t,d,u)=>{setMood(GOLD);at(NT,7,WK,-6.4,'idle',t,'sad',{ry:0,look:[8,1.6,0]});at(SH,9,WK,6.4,'wave',t,'happy',{ry:PI,side:'R',look:[8,1.6,0]});at(STR2,11.2,0,3.2,'idle',t,'smug',{face:[13,1.6,1],look:[13.4,1.7,1.4]});TOWN.forEach((c,i)=>{const x=7.4-i*1.6;at(c,x,i<3?WK:0,i<3?5.6:3.9,'idle',t+i*.25,'happy',{ry:PI/2,look:[x+3,1.6,4.5]});});
  const a=ss(u);CAMF([L(14.6,14.0,a),L(1.7,1.8,a),L(.4,.8,a)],[11.3,1.65,3.1],L(54,50,a),20);}],
];
const FIN=65.1,CUTS=SHOTS.map(s=>s[0]).slice(1);
// ----- captions (house style: 2-3 word phrases, key words yellow)
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/purpose|bird|two|neat|shaggy|perfect|worst|can't|back|disaster|snip|window|best|friday|block|empty|chair/i;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:80px;-webkit-text-stroke:12px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(t>=64.2)c=PHR[PHR.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;
 capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('FRIDAY',50,20,84,50.4,53.4,0);
const HIDE=[SCIS,COMB,BROOM,BIRD,WIN];
function update(t){
  for(const g of HIDE)g.visible=false;for(const c of ALLC)c.g.visible=false;for(const a of[HAIR,SPK,PUFF])a.forEach(s=>s.visible=false);hI=kI=pI=0;SHK=0;
  for(const[m,sp]of POLES)m.offset.y=-t*(sp?.6:.15);
  let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0])i++;const a=SHOTS[i][0],b=i+1<SHOTS.length?SHOTS[i+1][0]:FIN;
  SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK*4;camera.position.y+=Math.cos(t*83)*SHK*4;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();
  setTick(t,camera.position.y>12);
  wildTick();caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*cl((o.b-t)/.12);o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
  const fd=document.getElementById('fade');if(fd)fd.style.opacity=0;
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[7.35,'sparkle'],[9.5,'pop'],[13.6,'sparkle'],[22.8,'sparkle'],[36.1,'pop'],[39.65,'pop'],[40.6,'snip'],[41.1,'snip'],[41.65,'snip'],[46.6,'sparkle']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
