// ===== THE CASTLE IN THE AIR (Dec 18). True story: Brindley's Barton Aqueduct (1761), the Bridgewater Canal carried over the River Irwell.
// Set library (millcanal, with an optional river valley carved across it) + 3D cast. Build: bash work/castle/build.sh -> castle_short.js (?src=castle_short)
const ui=document.getElementById('ui');
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
const V3=THREE.Vector3;
// ----- the valley of the river (Irwell) across the canal at VZ, the mine cliff at MZ
const VZ=-200,MZ=-300,RY=-12.1,UPW=-.7,BEDY=-3.2;
const sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
window.MC_VALLEY=(x,z)=>{const d=Math.abs(z-VZ);return Math.min(1.2,-12.6+Math.max(0,d-9)*.42+Math.max(0,d-28)*.7)+Math.max(0,d-80)*.3;};// valley floor height (the set takes the lower of this and its own ground)
window.MC_SKIP=(x,z)=>(Math.abs(z-VZ)<16)||(Math.abs(x)<16&&Math.abs(z-VZ)<52)||(Math.abs(x)<30&&z<MZ+14&&z>MZ-40)||(x<-12&&x>-34&&z>-282&&z<-228)||(x>-95&&x<-12&&z<VZ-12&&z>VZ-52);
{const I=SETS.millcanal.info;I.weather=null;I.sky={...I.sky,top:0x2f6cc4,mid:0x86b8ea,hor:0xffe6cc,sunC:0xfff2dc,glow:.6,cl:{c:0xffffff,shade:0xa8b8d0,cover:.42,cover2:.3,speed:1.2,scale:1.1,soft:.3},
 ranges:[{c:0x8aa8c4,h:30,r:700,rough:.25},{c:0x7aa48a,h:20,r:620,rough:.3}]};}
const S=useSet('millcanal');window.HG=(x,z)=>S.hgt(x,z);const MOOD0={...S.info.mood};const GH=(x,z)=>S.hgt(x,z);
// ----- sky + light moods: sunny day, warm afternoon, golden sunset
const SKY=S.sky.children[0].material.uniforms;
const DAY={sky:{top:0x2f6cc4,mid:0x86b8ea,hor:0xffe2c8,sd:[-.45,.5,.6],sc:0xfff0d8,gl:.9,st:0,mo:0,cc:0xffffff,cs:0xa8b8d8,cv:.55},
 mood:{...MOOD0,sun:0xffe2bc,si:2.8,sd:[-.5,.45,.6],h:1.45,hc:0xd6e4ff,hg:0x8a8a5a,fog:0xcfe0f2,fn:150,ff:900,tint:[1.03,1,.96],css:'saturate(1.24) contrast(1.08) brightness(1.06)',warm:'rgba(255,180,120,.08)',leak:.35,rays:0}};
const WARM={sky:{top:0x3a6cc0,mid:0x9cc0e8,hor:0xffd0a0,sd:[-.6,.32,.6],sc:0xffe0b0,gl:1.1,st:0,mo:0,cc:0xfff4e8,cs:0xc0a8b8,cv:.55},
 mood:{...MOOD0,sun:0xffe0b8,si:2.6,sd:[-.6,.36,.6],h:1.5,hc:0xffe8d8,hg:0x8a8a5a,fog:0xf0dcc8,fn:150,ff:880,tint:[1.03,1,.97],css:'saturate(1.2) contrast(1.06) brightness(1.06)',warm:'rgba(255,170,110,.07)',leak:.4,rays:0}};
const GOLD={sky:{top:0x3a4c9c,mid:0xe39aa0,hor:0xffbf78,sd:[-.75,.08,.55],sc:0xffc070,gl:1.3,st:0,mo:0,cc:0xfff0e0,cs:0xc88aa0,cv:.32},
 mood:{...MOOD0,sun:0xffc890,si:2.4,sd:[-.75,.2,.55],h:1.45,hc:0xffe0d8,hg:0xa89ab8,fog:0xf4d0c0,fn:140,ff:860,tint:[1.04,.99,.97],css:'saturate(1.18) contrast(1.06) brightness(1.06)',warm:'rgba(255,150,100,.09)',leak:.55,rays:0}};
let CURM=null;
function setMood(M){if(CURM===M)return;CURM=M;const s=M.sky;for(const k of['top','mid','hor','sc','cc','cs'])if(SKY[k])SKY[k].value.copy(hx(s[k]));if(SKY.sd)SKY.sd.value.set(...s.sd).normalize();if(SKY.gl)SKY.gl.value=s.gl;if(SKY.st)SKY.st.value=s.st;if(SKY.mo)SKY.mo.value=s.mo;if(SKY.cv)SKY.cv.value=s.cv;look(M.mood);}
// ----- materials
const sandT=ctex(256,256,(x,w,h)=>{x.fillStyle='#8a7a62';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=-1;q<5;q++){const v=R(.88,1.1);x.fillStyle=`rgb(${210*v|0},${188*v|0},${150*v|0})`;x.fillRect(q*64+(r%2)*32+2,r*32+2,60,28);}
 for(let i=0;i<900;i++){x.fillStyle=`rgba(${rnd()<.5?90:255},${rnd()<.5?60:230},40,${R(.03,.09)})`;x.fillRect(rnd()*w,rnd()*h,R(1,4),R(1,3));}},[1,1]);
const stoneM=LM(0xffffff,{map:rep(sandT,1,1)}),stoneD=LM(0xd8c8b0,{map:rep(sandT,1,1)}),copeM=LM(0xf4e6cc,{map:rep(sandT,.5,.5)});
const wb=(w,h,d,sc=3.2)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*D[f][0]/sc,uv.getY(i)*D[f][1]/sc);}return g;};
const clayM=LM(0x8a5a3a,{map:rep(TX.sand||sandT,.5,.5)}),wetClay=LM(0x5a3820),strawM=LM(0xe8c860);
const coalM=LM(0x26262c),woodM=LM(0x8a6040,{map:TX.wood}),ironM=GL(0x2a2e34,.4,.5),brassM=GL(0xf0b429,.2,.85);
// ----- the aqueduct (star prop): 3 arches, sandstone, trough on top that carries the canal
const AQ=G(S.g);const AQL=44;
const archS=(top)=>{const sh=new THREE.Shape();sh.moveTo(-AQL,-15);sh.lineTo(-AQL,top);sh.lineTo(AQL,top);sh.lineTo(AQL,-15);sh.lineTo(-AQL,-15);
 for(const[c,r,y0]of[[-17,6,-10.9],[0,7,-12.4],[17,6,-10.9]]){const h=new THREE.Path();h.moveTo(c-r,-15);h.lineTo(c-r,y0);for(let i=0;i<=24;i++){const a=PI-i/24*PI;h.lineTo(c+r*Math.cos(a),y0+r*Math.sin(a));}h.lineTo(c+r,-15);h.lineTo(c-r,-15);sh.holes.push(h);}return sh;};
{const b=new Bld();const body=(x0,x1,top,m)=>{const g=new THREE.ExtrudeGeometry(archS(top),{depth:x1-x0,bevelEnabled:false,curveSegments:24});g.rotateY(-PI/2);
  const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3.2,uv.getY(i)/3.2);b.a(g,m,[x1,0,VZ]);};
 body(-9.4,-4.0,0,stoneM);body(4.0,8.8,0,stoneM);body(-4.0,4.0,BEDY,stoneD);
 // voussoir rings on both faces, string course, parapets with coping, pier pilasters with cutwaters
 for(const[c,r,y0]of[[-17,6,-10.9],[0,7,-12.4],[17,6,-10.9]])for(let i=0;i<=16;i++){const a=PI-i/16*PI;for(const x of[-9.5,8.9])b.box(.3,1.3,1.1,copeM,[x,y0+(r+.55)*Math.sin(a),VZ+c+(r+.55)*Math.cos(a)],[PI/2-a,0,0]);}
 for(const x of[-9.55,9.0])b.box(.3,.35,AQL*2,copeM,[x,-1.3,VZ]);
 for(const[x0,x1]of[[-9.4,-8.7],[8.1,8.8]]){b.a(wb(x1-x0,.5,AQL*2),stoneM,[(x0+x1)/2,.25,VZ]);b.box(x1-x0+.25,.18,AQL*2+.2,copeM,[(x0+x1)/2,.58,VZ]);}
 for(const zc of[-9,9,-25,25])for(const x of[-9.8,9.3]){b.a(wb(1.0,13,2.6),stoneM,[x,-7,VZ+zc]);b.box(1.3,.3,2.9,copeM,[x,-.6,VZ+zc]);}
 for(const zc of[-9,9])for(const x of[-10.4,9.9]){const g=new THREE.CylinderGeometry(1.3,1.3,5,3);b.a(g,stoneM,[x,-10.6,VZ+zc],[0,x<0?PI/6:-PI/6,0]);}
 // lamp posts at the ends, iron rings

 b.done(AQ,INK1);}
// cracks on the side face of the centre arch (drawn in during the buckle)
const crackT=ctex(512,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='rgba(30,18,10,.95)';x.lineCap='round';const br=(px,py,a,L,wd,d)=>{if(d>5||L<8)return;let qx=px,qy=py;x.lineWidth=wd;x.beginPath();x.moveTo(qx,qy);for(let i=0;i<5;i++){a+=R(-.5,.5);qx+=Math.cos(a)*L/5;qy+=Math.sin(a)*L/5;x.lineTo(qx,qy);}x.stroke();br(qx,qy,a+R(-.9,-.3),L*.6,wd*.7,d+1);br(qx,qy,a+R(.3,.9),L*.55,wd*.7,d+1);};
 br(256,250,-PI/2,150,9,0);br(200,250,-PI/2-.5,110,7,1);br(312,250,-PI/2+.5,110,7,1);},[1,1]);
const CRK=[];for(const x of[-9.72,9.22]){const m=new THREE.Mesh(new THREE.PlaneGeometry(8,4),new THREE.MeshBasicMaterial({map:crackT,transparent:true,depthWrite:false,opacity:0}));m.position.set(x,-3.6,VZ);m.rotation.y=x<0?-PI/2:PI/2;m.renderOrder=3;S.g.add(m);CRK.push(m);}
// loose bulging stones on the centre arch face (pushed out during the buckle)
const BUL=[];{const g0=new THREE.BoxGeometry(.5,1.1,1.0);for(let i=0;i<7;i++){const a=PI*.32+i*.06;const m=new THREE.Mesh(g0,copeM);m.add(new THREE.Mesh(g0,INK1));m.position.set(-9.55,-12.4+7.55*Math.sin(a),VZ+7.55*Math.cos(a));m.rotation.x=PI/2-a;m.u=m.position.clone();S.g.add(m);BUL.push(m);}}
// clay lining, straw, and the test water inside the trough
const CLAY=G(S.g);{const b=new Bld();b.box(8.2,.45,AQL*2+16,clayM,[0,BEDY+.22,VZ]);for(let i=0;i<60;i++)b.box(R(.4,1),.08,R(.3,.8),wetClay,[R(-3.6,3.6),BEDY+.48,VZ+R(-AQL,AQL)],[0,R(0,3),0]);b.done(CLAY,INK1);}
const STRAW=G(S.g);{const b=new Bld();for(let i=0;i<90;i++)b.box(R(.6,1.2),.05,.06,strawM,[R(-3.4,3.4),BEDY+.5,VZ+R(-8,10)],[0,R(0,3),0]);b.done(STRAW);}
const TW=water(S.g,8.2,1,[0,UPW,VZ],{deep:0x2a5a6a,shal:0x5a8a8a,sky:0xc8dce8,rs:1.4,amp:1.6,glint:.6});
const FOAM=new THREE.Mesh(new THREE.PlaneGeometry(8.2,1.6).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:dotTx,transparent:true,depthWrite:false,color:0xffffff,opacity:.85}));FOAM.renderOrder=2;S.g.add(FOAM);
// the set's own upper pound (hidden while the trough is dry)
const UPPOUND=S.g.children.filter(m=>m!==TW&&m.material&&m.material.uniforms&&m.material.uniforms.deep&&Math.abs(m.position.y-UPW)<.05&&m.position.z<-300);
const BSMOKE=S.g.children.filter(m=>m.isSprite&&m.material.color&&m.material.color.getHex()===0xd0d4d8);
// ----- the river below, with river boats
const RIV=water(S.g,700,22,[0,RY,VZ],{deep:0x1f5a6a,shal:0x4a8a88,sky:0xcfe2ec,rs:1.2,amp:1.2,glint:1});
{const b=new Bld();for(let i=0;i<120;i++){const x=R(-160,160),s=rnd()<.5?-1:1;b.box(R(.6,1.6),R(.3,.7),R(.6,1.4),LM(0x8a8a7e),[x,RY+.1,VZ+s*R(10.4,11.4)],[R(0,1),R(0,3),0]);}b.done(S.g,INK1);}
const RB=[prop('sailship',{col:0x3a2a1e,col2:0xc8322a,seed:1}),prop('sailship',{col:0x2a3a4a,col2:0xf2c23a,seed:2})];RB.forEach((p,i)=>{p.scale.setScalar(.2);p.rotation.y=i?-PI/2:PI/2;S.g.add(p);});
const CSKL=[[-20.5,VZ+15,4],[-71,VZ+30,3],[-76,VZ+31,3.5],[-37,VZ+25,4],[-24,VZ+12,5],[-21.5,VZ+20,5],[-30,VZ+6,4],[-17,VZ+13,2],[-40,VZ+37,4],[-67,VZ+38,3],[-63,VZ+41,3]];const CSK=(x,z)=>CSKL.some(([a,b,r])=>Math.hypot(x-a,z-b)<r);
// reeds on the river banks
grass(S.g,5000,[-160,160,VZ-14,VZ+14],GH,()=>[0x6aa83e,0x7ab84a,0x5a9834,0x8cc858][Math.floor(R(0,4))],{skip:(x,z)=>Math.abs(z-VZ)<10.6||Math.abs(x)<10.5||CSK(x,z),s:.9});
grass(S.g,16000,[-160,160,VZ-48,VZ+48],GH,()=>[0x6aa83e,0x7ab84a,0x5a9834,0x8cc858][Math.floor(R(0,4))],{skip:(x,z)=>Math.abs(z-VZ)<11||(Math.abs(x)<10.5)||CSK(x,z),s:1.0});
scat(S.g,flowerG,flowerM,3000,()=>{const x=R(-120,120),z=VZ+R(-48,48);if(Math.abs(z-VZ)<11||Math.abs(x)<11||CSK(x,z))return null;const c=nz(x*2.5,z*2.5,2);return[x,GH(x,z),z,R(1.1,1.7),0,c>.3?0xffd23a:[0xfff4c8,0xf4a8c8,0x7a8ae0,0xffffff][Math.floor(R(0,4))]];},0);
{const T=[];for(let i=0;i<70;i++){const x=R(-150,150),z=VZ+(rnd()<.5?-1:1)*R(18,60);if(Math.abs(x)<20||(x>-95&&x<-12&&z<VZ-12&&z>VZ-52)||(x>-70&&x<-30&&z>VZ+10&&z<VZ+50)||(x>-80&&x<-50&&z<VZ-10&&z>VZ-40))continue;T.push([x,GH(x,z)-.2,z,R(.9,1.5),R(0,6),[0x7ab84a,0x8ac852,0x6aa842,0xf8c8d8][Math.floor(R(0,4))]]);}trees(S.g,T);}
// ----- the mine: sandstone cliff with two tunnel mouths the canal runs into (Worsley Delph)
const MINE=G(S.g);{const b=new Bld();const H=13;const sh=new THREE.Shape();sh.moveTo(-40,-4);sh.lineTo(-40,H);sh.lineTo(40,H);sh.lineTo(40,-4);sh.lineTo(-40,-4);
 for(const c of[-2.3,2.3]){const p=new THREE.Path(),r=1.5,y0=UPW+1.4;p.moveTo(c-r,-4);p.lineTo(c-r,y0);for(let i=0;i<=16;i++){const a=PI-i/16*PI;p.lineTo(c+r*Math.cos(a),y0+r*Math.sin(a));}p.lineTo(c+r,-4);p.lineTo(c-r,-4);sh.holes.push(p);}
 const g=new THREE.ExtrudeGeometry(sh,{depth:4,bevelEnabled:false});const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/4,uv.getY(i)/4);b.a(g,LM(0xd89870,{map:rep(sandT,1,1)}),[0,0,MZ-4]);for(let i=0;i<70;i++){const x=R(-40,40),y=R(4,H);if(Math.abs(x)<5&&y<5)continue;b.sph(R(.25,.55),LM([0x4a7a32,0x5a8a3a,0x3a6a2a][i%3]),[x,y,MZ+.2],[1.6,.8,.4]);}
 b.box(80,H+4,30,LM(0xc88a58,{map:rep(sandT,.3,.3)}),[0,H/2-2,MZ-19.5]);b.box(9,5,6,new THREE.MeshBasicMaterial({color:0x0a0806}),[0,UPW,MZ-6]);
 for(const c of[-2.3,2.3])for(let i=0;i<=12;i++){const a=PI-i/12*PI;b.box(.6,.5,.5,copeM,[c+1.75*Math.cos(a),UPW+1.4+1.75*Math.sin(a),MZ+.15],[0,0,a-PI/2]);}
 b.box(8.6,.1,6,new THREE.MeshBasicMaterial({color:0x0a0806}),[0,UPW-.05,MZ-2]);
 b.done(MINE,INK1);
 const T=[];for(let i=0;i<40;i++){const x=R(-40,40),z=MZ-R(6,34);T.push([x,H-.2,z,R(.8,1.3),R(0,6),[0x7ab84a,0x8ac852,0x6aa842][i%3]]);}trees(MINE,T);
 grass(MINE,3000,[-40,40,MZ-34,MZ-5],()=>H,()=>[0x6aa83e,0x7ab84a,0x5a9834][Math.floor(R(0,3))],{s:1.2});}
// orange mine water near the tunnels, coal heaps on the wharf beside the delph
const ORW=water(S.g,8.2,26,[0,UPW+.01,MZ+13],{deep:0x8a4a1a,shal:0xd08a3a,sky:0xf0d0a0,rs:1.4,amp:1.2,glint:.5});
const COALH=[];{const b=new Bld();for(const[x,z,r]of[[-7,MZ+6,1.6],[-6,MZ+11,1.2],[6.4,MZ+8,1.4]]){const y0=GH(x,z);for(let k=0;k<26;k++){const a=R(0,6.3),q=R(0,r),h=r*.8*(1-q/(r*1.15));b.sph(R(.2,.38),coalM,[x+Math.cos(a)*q,y0+Math.max(.1,h*R(.6,1)),z+Math.sin(a)*q],[1,.75,1]);}}b.done(S.g,INK1);}
// ----- coal boats (starvationers): narrow, ribs showing, heaped with coal
function coalBoat(full){const g=G(S.g),b=new Bld(),hull=GL(0x5a3a22,.5,0,{map:TX.wood});b.box(2.2,.9,11,hull,[0,0,0]);b.box(1.8,.2,10.6,LM(0x3a2616),[0,.36,0]);
 for(let k=0;k<11;k++){for(const s of[-1,1])b.box(.12,.7,.14,LM(0x7a5434),[s*1.02,.55,-5+k],[0,0,s*.15]);}b.a(new THREE.ConeGeometry(1.1,1.4,4).rotateY(PI/4),hull,[0,0,5.8],[PI/2,0,0],[1,1,.6]);
 if(full)for(let k=0;k<40;k++)b.sph(R(.22,.36),coalM,[R(-.7,.7),R(.45,.75),R(-4.6,4.6)],[1,.75,1]);b.done(g,INK1);return g;}
const CB=[coalBoat(1),coalBoat(1),coalBoat(0)];
// ----- packhorses: the cart prop's horse with coal panniers (cart hidden)
function packHorse(i){const p=prop('horsecart',{seed:i,horse:[0x8a4a26,0x5a3a22,0xc89a6a][i%3]});const k=p.model.children[0];const hz=k.children.find(c=>c.type==='Group'&&Math.abs(c.position.z-1.3)<.01);k.children.forEach(c=>c.visible=c===hz);if(hz){const b=new Bld();for(const s of[-1,1]){b.box(.3,.5,.7,LM(0x8a6a3a,{map:TX.wood}),[s*.64,1.25,0]);b.sph(.2,coalM,[s*.64,1.55,0],[1.2,.6,1.4]);}b.done(hz,INK1);}
 p.scale.setScalar(1.0);S.g.add(p);return p;}
const PH=[packHorse(0),packHorse(1),packHorse(2)];
const TOWH=packHorse(3);// tow horse for the narrowboat
const ROPE=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1,5).translate(0,.5,0),LM(0xd8c090));S.g.add(ROPE);
function rope(a,b){ROPE.visible=true;ROPE.position.copy(a);const d=b.clone().sub(a);ROPE.scale.set(1,d.length(),1);ROPE.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());}
// ----- the bedroom (Brindley goes to bed): a small room floating far above the world
const ROOM=G(scene,[0,80,140]);{const b=new Bld();b.box(8,.2,8,woodM,[0,0,0]);b.box(8,5,.2,LM(0xe8d8b8,{map:rep(sandT,.6,.6)}),[0,2.5,-3]);b.box(.2,5,8,LM(0xe0d0b0),[-4,2.5,0]);
 b.box(2.2,.5,3.6,woodM,[0,.45,-.6]);b.box(2.3,1.4,.2,woodM,[0,.9,-2.45]);b.box(2.0,.3,3.2,LM(0xf4f0e6),[0,.82,-.5]);b.box(2.1,.25,2.2,LM(0xb8322a),[0,1.0,.1]);b.box(1.2,.25,.6,LM(0xffffff),[0,1.02,-1.85]);
 b.box(2,1.6,.1,LM(0xbfe0ff),[2.2,2.7,-2.88]);b.box(2.2,.12,.2,woodM,[2.2,1.85,-2.85]);b.box(.1,1.7,.15,woodM,[2.2,2.7,-2.85]);b.box(.6,.9,.6,woodM,[-2.2,.45,-1.8]);b.cyl(.12,.14,.25,LM(0xf4f0e6),[-2.2,1.05,-1.8],null,10);
 b.done(ROOM,INK1);ROOM.add(glow(ROOM,[-2.2,1.3,-1.8],0xffc070,1.2,.7));}
// ----- Manchester wharf: coal heap that grows, price board
const HEAP=G(S.g,[6.4,0,-9.5]);{const b=new Bld();for(let i=0;i<90;i++){const a=R(0,6.3),r=R(0,1.8),h=1.6*(1-r/2.1);b.sph(R(.2,.34),coalM,[Math.cos(a)*r,Math.max(.1,h*R(.6,1)),Math.sin(a)*r],[1,.8,1]);}b.done(HEAP,INK1);}
const boardT=ctex(512,320,(x,w,h)=>{x.fillStyle='#1f3a2a';x.fillRect(0,0,w,h);x.strokeStyle='#e0b040';x.lineWidth=14;x.strokeRect(10,10,w-20,h-20);x.font='900 92px Mont';x.textAlign='center';x.fillStyle='#f4ead0';x.fillText('COAL',w/2,120);x.fillStyle='#ffd23a';x.font='900 74px Mont';x.fillText('HALF PRICE',w/2,245);},[1,1]);
const BOARD=G(S.g);{const b=new Bld();b.box(.15,3,.15,woodM,[-1.4,1.5,0]);b.box(.15,3,.15,woodM,[1.4,1.5,0]);b.done(BOARD,INK1);const m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2),LM(0xffffff,{map:boardT}));m.position.set(0,2.4,.1);BOARD.add(m);BOARD.position.set(6.6,0,-15.5);BOARD.rotation.y=-.35;}
// ----- simple hand props: letter, shovel
const LETTER=new THREE.Mesh(new THREE.BoxGeometry(.32,.42,.01),LM(0xf4ecd8));
const SHOV=(()=>{const g=new THREE.Group(),b=new Bld();b.cyl(.03,.03,1.3,woodM,[0,.2,0],null,6);b.box(.26,.32,.04,ironM,[0,-.55,.02]);b.done(g,INK1);return g;})();
// ----- cast: the Duke (blue coat, gold trim, powdered hair, black tricorn), Brindley (brown coat, red neckerchief, brown tricorn), the doubting expert, Gilbert, workers, townsfolk
CAST.duke={title:'The Duke',age:'adult',hs:1.04,skin:0xf4d0b8,eyeC:0x3a5a8a,browC:0xc8c0b0,hair:{s:'cap',c:0xf2eee6,th:1.6},hat:{s:'tricorn',c:0x14161e},
 top:{c:0x2a4ab8,sl:'long',front:{c:0xf4f0e6,w:.34,edge:0xe0b040,edgeMk:'gold'},buttons:{n:3,cols:[.42],c:0xe0b040},cuffC:0xe0b040,coat:{len:.8,c:0x2a4ab8,trim:0xe0b040,gap:.45}},bot:{kind:'pants',c:0xf0e6cc},shoe:{kind:'boot',c:0x141010,shaft:.75,cuffC:0x3a2a20},acc:[['belt',{c:0x2a1a12,buckle:0xe0b040}]]};
CAST.brindley={title:'Brindley',age:'adult',hs:1.06,wd:1.18,belly:.3,skin:0xe8b898,eyeC:0x4a3a2a,browC:0x5a3a20,jaw:1.05,hair:{s:'cap',c:0x6a4a2a,th:1.5},hat:{s:'tricorn',c:0x4a3020},
 top:{c:0x7a5030,sl:'long',front:{c:0xe8d8b0,w:.3},buttons:{n:3,cols:[.38],c:0xc89a50},cuffC:0x5a3a22,coat:{len:.72,c:0x7a5030,trim:0x5a3a22,gap:.4}},bot:{kind:'pants',c:0x3a3a40},shoe:{kind:'boot',c:0x3a2416,shaft:.4},acc:[['neckerchief',{c:0xd02a2a}]]};
CAST.expert={...CAST.grumble,title:'Expert',hat:{s:'tricorn',c:0x1a1418},top:{c:0x2a2a30,sl:'long',front:{c:0xf8f8f4,w:.3},buttons:{n:3,cols:[.38],c:0xc0c0c0},coat:{len:.8,c:0x2a2a30,trim:0x4a4a54,gap:.45}},acc:[['moustache',{c:0xf4f4f4,s:1.35}]]};
CAST.gilbert={...CAST.hank,title:'Gilbert',hat:{s:'tricorn',c:0x2a3a2a},top:{c:0x2f6a3a,sl:'long',buttons:{n:4,c:0xe0b040},collar:{c:0x2f6a3a}},bot:{kind:'pants',c:0x6a5a40},acc:[['beard',{c:0x8a3416}]]};
CAST.navvy={...CAST.bruno,title:'Worker',hat:{s:'none'},hair:{s:'cap',c:0x3a2a1a},top:{c:0xf0ead8,sl:'short'},bot:{kind:'pants',c:0x5a4a3a},glove:null,acc:[['vest',{c:0x6a4a2a,gap:.3,buttons:1}]]};
CAST.navvy2={...CAST.navvy,hair:{s:'cap',c:0xc8802a},skin:0xf4c8a8,acc:[['beard',{c:0xc8802a,s:.8}]]};
CAST.wife={...CAST.harper,title:'Townswoman',top:{c:0xb8322a,sl:'long',collar:{c:0xffffff}},bot:{kind:'skirt',c:0x2a4a6a,len:.36*.9,legs:0x3a2a2a,flare:1.4}};
const DK=mkChar('duke'),BR=mkChar('brindley'),EX=mkChar('expert'),GB=mkChar('gilbert'),NV=mkChar('navvy'),NV2=mkChar('navvy2'),TW1=mkChar('wife'),TW2=mkChar('rose'),TW3=mkChar('jay'),BRB=mkChar('brindley',ROOM);
const ALLC=[DK,BR,EX,GB,NV,NV2,TW1,TW2,TW3,BRB];
// ----- effects: dust puffs, splashes
const sprP=(n,map,o={})=>Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const PUFF=sprP(60,puffTx,{color:0xe8d8c0}),DROP=sprP(60,dotTx,{color:0xffffff});let pI=0,dI=0;
function puffs(t,t0,p,o={}){const age=t-t0,life=o.life||2;if(age<0||age>life)return;const n=o.n||8;for(let i=0;i<n&&pI<PUFF.length;i++){const s=PUFF[pI++],a=i/n*2*PI+s.u[0],v=(o.v||1.5)*(.6+.5*s.u[1]),e=1-Math.exp(-age*2.4);
 s.visible=true;s.material.color.setHex(o.c||0xe8d8c0);const q=(o.s||1.2)*(.6+e*1.6);s.position.set(p.x+(o.sx??1)*Math.cos(a)*v*e,p.y+q*.3+e*(o.up||.8)*(.5+s.u[2]),p.z+(o.sz??1)*Math.sin(a)*v*e);s.scale.set(q,q,1);s.material.opacity=(o.op||.5)*(1-age/life)*cl(age*8);}}
function drops(t,t0,p,o={}){const age=t-t0,life=o.life||1;if(age<0||age>life)return;const n=o.n||14;for(let i=0;i<n&&dI<DROP.length;i++){const s=DROP[dI++],a=i/n*2*PI+s.u[0]*2,v=(o.v||3)*(.5+.6*s.u[1]);
 s.visible=true;s.position.set(p.x+Math.cos(a)*v*age*(o.sx??1),p.y+(o.up||4)*age*(.6+s.u[2])-4.9*age*age,p.z+Math.sin(a)*v*age*(o.sz??1));const q=(o.s||.18)*(1-age/life*.5);s.scale.set(q,q,1);}}
// ----- camera
let SHK=0;
function CAMF(p,l,fov=44,blur=14){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=blur;PU.whip.value.set(0,0);PU.zoom.value=0;camera.updateProjectionMatrix();}
const V=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const at=(c,x,z,act,t,face,o={})=>{c.g.visible=true;c.g.position.set(x,o.y??GH(x,z),z);if(o.face)faceToward(c,o.face);c.face(face,{look:o.look,blink:true});c.set(act,t,o);};
// ----- the boat on the canal (set's narrowboat) and its tow horse
const BOAT=S.boat;
function place(p,x,y,z,d,ry){p.visible=true;p.rotation.y=ry;p.go(d);p.position.set(x-d*Math.sin(ry),y,z-d*Math.cos(ry));p.tick(d);}
let BZW=null;function boatAt(z,t){BZW=[z,t];BOAT.visible=true;
 const hz=z-21;place(TOWH,-6.4,.03,hz,t*1.1,PI);
 rope(new V3(0,UPW+1.0,z-8.8),new V3(-6.4,1.35,hz+.9));}
function boatFix(){if(!BZW){BOAT.position.y=-60;return;}const[z,t]=BZW;BOAT.position.set(0,UPW+.1+Math.sin(t*.9)*.03,z);BOAT.rotation.set(0,PI,Math.sin(t*.7)*.012);}
function riverBoats(t){RB[0].position.set(-60+t*2.2,RY,VZ-2.5);RB[1].position.set(70-t*1.6,RY,VZ+3);RB.forEach(p=>{p.visible=true;p.tick(t);});}
function trough(st){// st: 'full' (canal water), 'dry' (clay showing), {fill:0..1} test water advancing
 const full=st==='full';UPPOUND.forEach(m=>m.visible=full);CLAY.visible=!full;STRAW.visible=false;TW.visible=false;FOAM.visible=false;
 if(st&&st.fill!=null){const f=cl(st.fill),L=(AQL*2+16)*f;if(L>.1){TW.visible=true;TW.scale.set(1,1,L);TW.position.set(0,lerp(BEDY+.75,UPW,ss((f-.45)*2.2)),VZ+AQL+8-L/2);FOAM.visible=f<1;FOAM.position.set(0,TW.position.y+.05,VZ+AQL+8-L);}}}
// ----- shots [start, fn(t,d,u)]
const SHOTS=[
// 1 hook: a river in the sky - from the valley side, level with the top, the boat sails over the arches
[0,(t,d,u)=>{setMood(DAY);trough('full');boatAt(lerp(VZ+22,VZ+12,u),t);riverBoats(t);const a=ss(u);
  CAMF([lerp(-25,-22,a),lerp(5.5,6.2,a),VZ+lerp(25,22,a)],[0,lerp(-4,-3,a),VZ+lerp(11,9,a)],lerp(50,46,a),10);}],
// 2 canal full of boats, 39 feet above another river: start beside the boat, crane down to the river below
[1.94,(t,d,u)=>{setMood(DAY);trough('full');const bz=lerp(VZ+8,VZ-2,u);boatAt(bz,t);riverBoats(t);const c=ss((t-2.6)/3.0);
  CAMF(V([-14,3.6,bz+5],[-30,RY+1.6,VZ+6],c),V([0,.9,bz+1],[0,-3,VZ-2],c),lerp(44,52,c),lerp(14,9,c));}],
// 3 experts said it would crash down: the expert on the river bank points up at it
[6.17,(t,d,u)=>{setMood(DAY);trough('full');boatAt(VZ-14-u*4,t);riverBoats(t);const a=ss(u),ex=[-17,VZ+13],ey=GH(-17,VZ+13),cp=[-20.5,VZ+15.2],cy=GH(cp[0],cp[1]);
  at(EX,ex[0],ex[1],'point',t,'angry',{face:[cp[0],cy+1.5,cp[1]],side:'L',target:[-6,0,VZ+2],look:t<7.2?[cp[0],cy+1.5,cp[1]]:[-6,0,VZ+2]});
  CAMF([lerp(cp[0]-.6,cp[0]-1,a),cy+lerp(1.5,1.7,a),cp[1]+.8+a*.3],[-17,ey+lerp(1.2,2.4,a),VZ+13-a*.6],lerp(46,48,a),16);}],
[8.29,(t,d,u)=>{setMood(DAY);trough('full');boatAt(VZ-16-u*3,t);riverBoats(t);const a=ss(u);
  at(BR,-7.4,VZ+2.5,'idle',t,'smug',{y:.03,face:[-12.5,1.6,VZ-2],look:[-12.5,1.6,VZ-2]});
  CAMF([lerp(-13.5,-12.2,a),lerp(1.2,1.7,a),VZ+lerp(-3,-1.5,a)],[-7.4,1.3,VZ+2.5],lerp(44,38,a),14);}],
// 4 it started with coal / packhorses on the hill road, the duke walking beside; it cost a fortune
[10.06,(t,d,u)=>{setMood(DAY);const z0=-268;PH.forEach((p,i)=>{const z=z0+(t-10.06)*1.1-i*3.4,x=-22.4+.3*Math.sin(i);place(p,x,GH(x,z)+.03,z,t*1.1+i,0);});
  const stop=t>15.9,dz=z0+(Math.min(t,15.9)-10.06)*1.1-1.4;at(DK,-25.8,dz,stop?'idle':'walk',t,t<12.3?'neutral':t<15.9?'think':'shocked',{face:stop?[-31,GH(-31,dz)+1.6,dz+3]:[-24.6,0,dz+5],speed:1.1,look:stop?[-31,GH(-31,dz)+1.6,dz+3]:[-23,1.6,dz+3]});
  const pz=z0+(t-10.06)*1.1,k=ss((t-15.4)/1.4),cz=lerp(pz+2.5,dz+3.2,k);CAMF([lerp(-31.5,-29.8,k),GH(-30,cz)+lerp(1.7,1.65,k),cz],[lerp(-23,-25.8,k),GH(-24,pz)+lerp(1.3,1.55,k),lerp(pz-1,dz,k)],lerp(46,36,k),14);}],
// 5 he dug a canal straight into the mine: crane down to the cliff with the canal running into it
[17.70,(t,d,u)=>{setMood(DAY);trough('full');const a=ss(u);CB[2].visible=true;CB[2].position.set(2.3,UPW+.3,MZ+8-u*8);CB[2].rotation.set(0,0,0);
  at(DK,-6.4,MZ+14,'point',t,'happy',{y:.03,face:[0,0,MZ],side:'R',target:[0,1,MZ],look:[0,1,MZ]});at(BR,-7.2,MZ+16.2,'idle',t,'smug',{y:.03,face:[0,0,MZ+4]});
  CAMF([lerp(-10,-5.5,a),lerp(8,2.8,a),MZ+lerp(36,26,a)],[lerp(0,-.6,a),lerp(3,1.2,a),MZ+lerp(2,4,a)],44,11);}],
// 6 boats floated into the hill and came out full of coal: low on the orange water as a loaded boat glides out
[20.83,(t,d,u)=>{setMood(DAY);trough('full');const a=ss(u);CB[0].visible=true;CB[0].position.set(-2.3,UPW+.2,MZ+1-5.5+u*9);CB[0].rotation.y=PI;CB[2].visible=true;CB[2].position.set(2.3,UPW+.3,MZ+3-u*4);CB[2].rotation.y=0;
  at(DK,-6.2,MZ+17,t<22.6?'idle':'cheer',t,t<22.6?'happy':'laugh',{y:.03,face:[-2.3,0,MZ+5],look:[-2.3,1,MZ+6],intensity:1});
  CAMF([lerp(1.6,1.2,a),UPW+lerp(.9,1.1,a),MZ+lerp(19,17,a)],[-1.6,UPW+1.0,MZ+lerp(4,8,a)],42,16);}],
// 7 but one river stood in the way: duke and Brindley on the valley rim, looking down; don't go down - go over it
[24.53,(t,d,u)=>{setMood(DAY);trough('full');riverBoats(t);const a=ss(u),p1=[-46,VZ+31],p2=[-43.8,VZ+31.4],riv=[-46,RY,VZ];
  at(DK,p1[0],p1[1],'idle',t,t<28.4?'sad':'confused',{face:t<28.4?riv:[p2[0],0,p2[1]],look:t<28.4?riv:[p2[0],GH(p2[0],p2[1])+1.7,p2[1]]});
  const tgt=t<30.8?[-44,RY,VZ+8]:[-46,8,VZ-16];
  at(BR,p2[0],p2[1],t<28.45?'idle':t<29.2?'talk':'point',t,t<28.45?'think':t<30.8?'determined':'happy',{face:t<28.45?riv:[-46,0,VZ+20],side:'R',target:tgt,look:t<28.45?riv:tgt,intensity:1});
  const up=ss((t-30.7)/1.3),gy=GH(-37,VZ+25);CAMF([lerp(-37,-37.5,a)-up*2,gy+lerp(1.8,1.6,a)+up*4,VZ+lerp(25,25.6,a)+up*6],[lerp(-45,-44.8,a),GH(-45,VZ+31)+lerp(1.3,1.2,a)-up*1.5,VZ+31-up*9],lerp(44,40,a)+up*10,lerp(14,9,up));}],
// 8 an expert read the plan and wrote: castles in the air - the expert laughs at the letter
[32.18,(t,d,u)=>{setMood(DAY);const a=ss(u),p=[-70,VZ+34],gy=GH(-70,VZ+34),cy=GH(-71,VZ+30);if(!LETTER.held){EX.hold(LETTER,'R');LETTER.held=1;}LETTER.visible=true;
  at(EX,p[0],p[1],t<34.4?'hold':'talk',t,t<34.4?'smug':'laugh',{face:[-71,cy+1.5,VZ+30],side:'R',high:0,look:[-71,cy+1.5,VZ+30],intensity:1});
  CAMF([lerp(-71.2,-70.8,a),gy+lerp(1.35,1.5,a),VZ+lerp(29.6,30.8,a)],[-70,gy+1.35,VZ+34],lerp(44,36,a),16);}],
// 9 but never before saw where one was to be erected: points out over the empty valley
[36.85,(t,d,u)=>{setMood(DAY);riverBoats(t);const a=ss(u),p=[-70,VZ+34],gy=GH(-70,VZ+34),cy=GH(-76,VZ+31);if(!LETTER.held){EX.hold(LETTER,'R');LETTER.held=1;}LETTER.visible=true;
  at(EX,p[0],p[1],'point',t,t<38.4?'laugh':'smug',{face:[-72,0,VZ+20],side:'L',target:[-74,gy+3,VZ+8],look:t<37.8?[-65.6,gy+1.6,VZ+30.4]:[-74,gy+3,VZ+8]});
  CAMF([lerp(-65.6,-65,a),gy+lerp(1.6,2.2,a),VZ+lerp(30.4,29.6,a)],[lerp(-69.6,-70.5,a),gy+lerp(1.4,1.0,a),VZ+lerp(33.6,31,a)],lerp(44,50,a),12);}],
// 10 Brindley lined the bridge with clay, packed wet until it held water: inside the dry trough
[40.13,(t,d,u)=>{setMood(DAY);trough('dry');const a=ss(u),y=BEDY+.45;
  at(NV,.1,VZ+5,'walk',t,'determined',{y,face:[-1.4,y,VZ+20],speed:.6});at(NV2,2.3,VZ+6,'walk',t+.4,'happy',{y,face:[1.3,y,VZ-20],speed:.6});
  NV.g.position.z=VZ+5+Math.sin(t*2.4)*.6;NV2.g.position.z=VZ+6.5-Math.sin(t*2.4)*.6;
  at(BR,-2.6,VZ+2.4,'point',t,t<42.2?'determined':'happy',{y,face:[0,y,VZ+12],side:'R',target:[-1,BEDY+.4,VZ+6],look:t<41.6?[1.6,y+1.6,VZ+13]:[-1,BEDY+.4,VZ+6]});
  puffs(t,40.6,new V3(.1,y,VZ+5),{n:5,s:.5,c:0x8a6a4a,op:.4});puffs(t,42.4,new V3(2.3,y,VZ+6.5),{n:5,s:.5,c:0x8a6a4a,op:.4});
  CAMF([lerp(1.8,1.5,a),y+lerp(1.6,1.8,a),VZ+lerp(13.5,12.5,a)],[-1.2,y+1.0,VZ+lerp(4,3.5,a)],46,12);}],
// 11 then the test - water rushed in: low in the dry trough as the water front races toward camera
[44.51,(t,d,u)=>{setMood(DAY);const k=ss((t-45.3)/2.2);trough({fill:k*.62});riverBoats(t);const a=ss(u);
  at(DK,-6.6,VZ-4,t<45.9?'idle':'cheer',t,t<45.9?'sad':'shocked',{y:.03,face:[0,0,VZ+10],look:[0,-2,VZ+10]});at(GB,-6.8,VZ-1.4,'idle',t,t<46?'sad':'happy',{y:.03,face:[0,0,VZ+10]});
  const fz=VZ+AQL+8-(AQL*2+16)*k*.62;drops(t,46.0,new V3(0,UPW,fz),{n:14,v:2.5,up:3.5});drops(t,46.7,new V3(0,UPW,fz),{n:14,v:2.5,up:3.5});puffs(t,46.2,new V3(0,UPW+.3,fz),{n:6,s:1,c:0xffffff,op:.5});
  CAMF([lerp(1.4,1.0,a),lerp(2.4,2.0,a),VZ+lerp(-18,-16,a)],[lerp(-.6,-.3,a),BEDY+.4,VZ+lerp(14,10,a)],lerp(46,44,a),10);}],
// 12 one arch began to buckle: the centre arch face cracks and stones push out
[47.73,(t,d,u)=>{setMood(DAY);trough('full');riverBoats(t);const a=ss(u),k=ss((t-48.0)/1.2);CRK[0].material.opacity=k;
  BUL.forEach((m,i)=>{m.visible=true;m.position.copy(m.u);m.position.x-=k*(.25+.12*Math.sin(i*2))+.03*Math.sin(t*40+i)*k;});
  puffs(t,48.1,new V3(-10,-4.5,VZ),{n:8,s:.6,op:.4,sz:.6,c:0xc8b090});puffs(t,48.9,new V3(-10,-6,VZ-2),{n:6,s:.5,op:.35,c:0xc8b090});SHK=t>48&&t<49.4?.016:0;
  CAMF([lerp(-24,-22,a),lerp(-8,-7.4,a),VZ+lerp(7,6,a)],[-9.6,lerp(-5,-4.4,a),VZ],lerp(42,36,a),12);}],
// 13 Brindley went to bed: covers pulled up, worried
[49.63,(t,d,u)=>{const a=ss(u);BRB.g.visible=true;BRB.g.position.set(0,1.0,-.45);BRB.g.rotation.set(0,0,0);BRB.set('lie',t,{});BRB.face(t<50.4?'sad':'scared',{look:[0,82.5,143],blink:true});
  CAMF([lerp(1.8,1.2,a),80+lerp(3.2,2.8,a),140+lerp(2.6,2.0,a)],[0,81.3,139.2],lerp(42,38,a),10);}],
// 14 his partner dug out the clay, laid it again - and the arch held
[51.27,(t,d,u)=>{setMood(DAY);const y=BEDY+.45,held=t>54.1;trough(held?{fill:.5+ss((t-54.1)/1.4)*.5}:'dry');STRAW.visible=!held;riverBoats(t);
  at(GB,.6,VZ+3.4,'push',t,t<53.1?'determined':'happy',{y,face:[0,y,VZ-4],side:'R',high:.2,dist:.7,speed:.3});
  GB.g.position.y=y+.02*Math.sin(t*6);puffs(t,51.6,new V3(.6,y,VZ+2.6),{n:6,s:.5,c:0x8a6a4a,op:.45});puffs(t,52.5,new V3(.6,y,VZ+2.6),{n:6,s:.5,c:0x8a6a4a,op:.45});
  at(NV,-1.8,VZ+6,'carry',t,'happy',{y,face:[-1.8,y,VZ],size:[.6,.4,.5]});
  CRK[0].material.opacity=1;BUL.forEach(m=>{m.visible=true;m.position.copy(m.u);m.position.x-=.3;});
  const c=ss((t-53.4)/1.4),a=ss(u);CAMF(V([2.6,y+1.8,VZ-4.2],[-24,-6.5,VZ+16],c),V([.4,y+.9,VZ+3],[-9.6,-4.6,VZ],c),lerp(42,44,c),lerp(14,10,c));}],
// 15 July 1761, the first boat floated across: over the water as the boat glides onto the arches, crowd cheering on the far towpath
[55.75,(t,d,u)=>{setMood(WARM);trough('full');const bz=lerp(VZ+56,VZ+42,u);boatAt(bz,t);riverBoats(t);const a=ss(u),fc=[-3,1.4,VZ+34];
  at(DK,6.0,VZ+36,'wave',t,'laugh',{y:.03,face:fc,look:[0,1,bz-8],side:'R'});at(BR,6.4,VZ+33,'wave',t+.3,'happy',{y:.03,face:fc,side:'L'});
  at(TW1,6.6,VZ+39.4,'cheer',t+.3,'happy',{y:.03,face:fc});at(GB,7.0,VZ+42.6,'cheer',t+.6,'laugh',{y:.03,face:fc});
  CAMF([lerp(-1.8,-1.2,a),lerp(2.4,2.7,a),VZ+lerp(25,26,a)],[lerp(2.4,3,a),1.0,VZ+40],50,9);}],
// 16 within a year, coal in Manchester cost about half: the wharf, heap of coal and price board
[60.21,(t,d,u)=>{setMood(WARM);trough('full');const a=ss(u),hk=ss((t-60.3)/2.5);HEAP.visible=true;HEAP.scale.set(.5+.5*hk,.4+.6*hk,.5+.5*hk);
  BOARD.visible=true;BOARD.scale.setScalar(.8*Math.max(.001,pop(t,61.3,.35)));CB[1].visible=true;CB[1].position.set(2.6,UPW+.2,-10.5);CB[1].rotation.y=0;
  at(TW1,5.6,-6.2,'carry',t,'happy',{y:.03,face:[4,0,0],size:[.6,.4,.5]});at(TW2,7.8,-7.2,'cheer',t,'laugh',{y:.03,face:[4,0,-4],intensity:1});at(TW3,5.0,-12.2,'point',t,'happy',{y:.03,face:[6,0,-14],side:'R',target:[6.8,2.4,-14.5]});
  CAMF([lerp(-1.2,-.6,a),lerp(3.0,2.6,a),lerp(1.5,-.5,a)],[6.4,1.5,-11.5],lerp(48,44,a),12);}],
// 17 canals spread all over Britain: crane high over the canal town, boats on the water
[63.69,(t,d,u)=>{setMood(WARM);trough('full');const a=ss(u);boatAt(lerp(-40,-48,u),t);CB[1].visible=true;CB[1].position.set(-1.6,UPW+.2,-20+u*6);CB[0].visible=true;CB[0].position.set(1.6,UPW+.2,30-u*6);CB[0].rotation.y=PI;
  CAMF([lerp(-34,-42,a),lerp(28,38,a),lerp(30,40,a)],[0,0,lerp(-20,-40,a)],lerp(46,50,a),7);}],
// 18 the castle in the air carried boats for over a hundred years: sunset wide
[66.33,(t,d,u)=>{setMood(GOLD);trough('full');boatAt(lerp(VZ+4,VZ-10,u),t);riverBoats(t+20);const a=ss(u);
  {const cx=lerp(-70,-64,a),cz=VZ+lerp(-34,-28,a);CAMF([cx,GH(cx,cz)+lerp(1.6,2.6,a),cz],[0,-4,VZ+lerp(0,3,a)],44,8);}}],
// 19 would you have been the first to cross it? back to the opening frame at sunset, the two waving from the towpath
[70.2,(t,d,u)=>{setMood(GOLD);trough('full');boatAt(VZ-10-u*3,t);riverBoats(t+20);const a=ss(u),cf=[-20,2.4,VZ+23];
  at(DK,-7.4,VZ+18,'wave',t,'happy',{y:.03,face:cf,look:cf,side:'R'});at(BR,-7.6,VZ+15.4,'wave',t+.4,'laugh',{y:.03,face:cf,look:cf,side:'L'});
  CAMF([lerp(-18,-16.5,a),lerp(2.6,2.2,a),VZ+lerp(24,22.5,a)],[-7.5,lerp(.6,1.2,a),VZ+lerp(15,16.5,a)],lerp(46,40,a),12);}],
];
const FIN=72.6,CUTS=SHOTS.map(s=>s[0]).slice(1);
// ----- captions (2-3 word phrases, key words yellow)
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/sky|thirty-nine|crash|anyway|coal|fortune|mine|hill|over|castles|air|erected|clay|water|test|buckle|bed|held|1761|half|Britain|hundred|cross/i;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:80px;-webkit-text-stroke:12px #15100c;';ui.appendChild(capEl);
const CAPHI=[[6.17,10.06],[24.53,32.18],[32.18,36.85],[40.13,44.51],[49.63,51.27],[55.75,60.21],[60.21,63.69],[70.2,99]];
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(t>=71.4)c=PHR[PHR.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;
 capEl.style.top=CAPHI.some(([a,b])=>t>=a&&t<b)?'80%':'70%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('39 FEET UP',50,20,80,3.5,6.1,1);label('JULY 1761',50,20,84,55.9,59.9,0);label('100+ YEARS',50,20,80,66.5,70.1,0);
const HIDE=[BOAT,TOWH,ROPE,...RB,...CB,...PH,HEAP,BOARD,STRAW,...BUL];
function update(t){
  for(const g of HIDE)g.visible=false;for(const c of ALLC){c.g.visible=false;}for(const a of[PUFF,DROP])a.forEach(s=>s.visible=false);pI=dI=0;SHK=0;CRK.forEach(m=>m.material.opacity=0);
  LETTER.visible=false;SHOV.visible=false;BZW=null;trough('full');
  let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0])i++;const a=SHOTS[i][0],b=i+1<SHOTS.length?SHOTS[i+1][0]:FIN;
  SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));
  if(window.DBG)CAMF(...window.DBG);
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK*4;camera.position.y+=Math.cos(t*83)*SHK*4;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();
  setTick(t,camera.position.y-GH(camera.position.x,camera.position.z)>12);
  boatFix();BSMOKE.forEach(m=>m.visible=false);
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*cl((o.b-t)/.12);o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
  const fd=document.getElementById('fade');if(fd)fd.style.opacity=0;
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[46.0,'splash'],[48.1,'creak'],[48.2,'thud'],[48.9,'creak'],[54.3,'ding'],[56.0,'splash'],[61.3,'pop'],[62.0,'clank'],[22.0,'splash']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
