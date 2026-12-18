// ===== THE CASTLE IN THE AIR (Dec 18). True story: Barton Aqueduct (Bridgewater Canal, 1761) carried the duke's coal canal over the River Irwell.
// Set library (millcanal) + 3D cast + one hand-built star prop (the aqueduct). Build: bash work/barton/build.sh -> barton.js (?src=barton)
const ui=document.getElementById('ui');
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
const S=useSet('millcanal');const MOOD0={...S.info.mood};const V3=THREE.Vector3;
const ssf=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
// ground height of the millcanal set (same formula as the set)
const GH=(x,z)=>{const ax=Math.abs(x);if(ax<4.05&&Math.abs(z)<430)return -3.2;let y=.02*nz(x*4,z*4,2);if(x<-9)y+=ssf(-9,-30,x)*((-x-9)*.32)+ssf(-30,-90,x)*((-x-30)*.18);if(x>34)y+=(x-34)*.06;
 y+=ssf(120,430,Math.hypot(x,z))*(24+14*nz(x*.25,z*.25,.7))*ssf(10,40,ax+Math.max(0,Math.abs(z)-180)*.35);return y*(1-ssf(470,555,Math.max(ax,Math.abs(z))));};
const GW=(x,z)=>Math.abs(x)<4.2?-2.4:((x>-8.6&&x<-4.4)||(x>4.4&&x<8))?.06:GH(x,z);   // walkable height (towpath cobbles)
// ----- sky + light: bright spring sun for the story, golden sunset for the ending (the set is drizzly by default)
const SKY=S.sky.children[0].material.uniforms;
const DAY={sky:{top:0x2f6cc4,mid:0x86b8ea,hor:0xe8eef0,sd:[-.5,.55,.6],sc:0xfff0d8,gl:.8,st:0,mo:0,cc:0xffffff,cs:0xa8b8d0,cv:.42},
 mood:{...MOOD0,sun:0xfff0d8,si:2.6,sd:[-.5,.62,.55],h:1.55,hc:0xd6e8ff,hg:0xa89a80,fog:0xd2e2ee,fn:90,ff:560,tint:[1.01,1.0,.99],css:'saturate(1.2) contrast(1.06) brightness(1.07)',warm:'rgba(255,200,150,.06)',leak:.25,rays:.1}};
const GOLD={sky:{top:0x3a4c9c,mid:0xe39aa0,hor:0xffbf78,sd:[-.75,.1,.55],sc:0xffc070,gl:1.3,st:0,mo:0,cc:0xfff0e0,cs:0xc88aa0,cv:.36},
 mood:{...MOOD0,sun:0xffc898,si:2.5,sd:[-.75,.24,.5],h:1.45,hc:0xffe2d8,hg:0xa89a88,fog:0xf4d0c0,fn:90,ff:560,tint:[1.03,.99,.97],css:'saturate(1.18) contrast(1.07) brightness(1.06)',warm:'rgba(255,150,100,.08)',leak:.55,rays:.2}};
let CURM=null;
function setMood(M){if(CURM===M)return;CURM=M;const s=M.sky;for(const k of['top','mid','hor','sc','cc','cs'])if(SKY[k])SKY[k].value.copy(hx(s[k]));if(SKY.sd)SKY.sd.value.set(...s.sd).normalize();
 if(SKY.gl)SKY.gl.value=s.gl;if(SKY.st)SKY.st.value=s.st;if(SKY.mo)SKY.mo.value=s.mo;if(SKY.cv)SKY.cv.value=s.cv;look(M.mood);}
// ----- materials
const stoneT=ctex(256,256,(x,w,h)=>{x.fillStyle='#8a8070';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=-1;q<5;q++){const v=R(.86,1.08);x.fillStyle=`rgb(${232*v|0},${206*v|0},${164*v|0})`;x.fillRect(q*64+(r%2)*32+2,r*32+2,60,28);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(q*64+(r%2)*32+2,r*32+2,60,5);}
 for(let i=0;i<500;i++){x.fillStyle=`rgba(70,60,40,${R(.04,.12)})`;x.fillRect(rnd()*w,rnd()*h,R(2,6),R(1,3));}},[1,1]);
const stoneM=LM(0xffffff,{map:rep(stoneT,.22,.22)}),stoneM2=LM(0xf0e8d8,{map:rep(stoneT,.5,.5)}),copeM=LM(0xfff6e4,{map:rep(stoneT,.8,.3)});
const grassM=LM(0x8ac054,{map:rep(TX.grass,.12,.12)}),clayM=LM(0x9a6a3e),clayW=GL(0x7a4e2c,.4,.02),gravM=LM(0xd8c8a8,{map:rep(TX.ballast,.3,.3)});
const black=GL(0x1b1d22,.3,.3),gold=GL(0xf2c040,.2,.8),wood=LM(0xffffff,{map:TX.wood}),coalM=GL(0x1a1a1e,.35,.25),strawM=LM(0xf0cc5a,{map:rep(TX.grass,.5,.5)}),redM=GL(0xb8322a,.3,.05),greenM=GL(0x2f6a3a,.3,.05);
// ----- THE AQUEDUCT (star prop): three stone arches over the river, a level canal on top with towpath + parapets, long grassy embankments
const ZA=180,DY=12,ZW=176.2,ZE=180.4,ZT=182.2;   // centre z, towpath top, channel water edges, towpath centre
const AQ=G(scene),AQ_ARCH=[];
{const b=new Bld();
 const sh=new THREE.Shape();sh.moveTo(-21,-3.4);sh.lineTo(21,-3.4);sh.lineTo(21,DY-.6);sh.lineTo(-21,DY-.6);sh.lineTo(-21,-3.4);
 const hole=(cx,hw,spring)=>{const h=new THREE.Path();h.moveTo(cx-hw,-3.4);h.lineTo(cx+hw,-3.4);h.lineTo(cx+hw,spring);h.absarc(cx,spring,hw,0,PI,false);h.lineTo(cx-hw,-3.4);sh.holes.push(h);};
 hole(0,5.6,3.2);hole(13.2,5,2.2);hole(-13.2,5,2.2);
 const g=new THREE.ExtrudeGeometry(sh,{depth:9,bevelEnabled:false,curveSegments:28});g.translate(0,0,ZA-4.5);b.a(g,stoneM);
 // pilasters on the piers + cutwaters, cornice, arch rings (lighter stone)
 for(const zf of[ZA-4.5,ZA+4.5])for(const px of[-6.9,6.9,-19.6,19.6]){b.box(1.6,DY+2.6,.5,stoneM2,[px,DY/2-2.1,zf+Math.sign(zf-ZA)*.2]);}
 for(const zf of[ZA-4.6,ZA+4.6]){b.box(42.6,.45,.5,copeM,[0,DY-.85,zf]);}
 for(const[cx,hw,sp]of[[13.2,5,2.2],[-13.2,5,2.2]])for(let i=0;i<=14;i++){const a=i/14*PI;for(const zf of[ZA-4.62,ZA+4.62])b.box(.62,.9,.16,copeM,[cx+Math.cos(a)*(hw+.42),sp+Math.sin(a)*(hw+.42),zf],[0,0,a-PI/2]);}
 b.done(AQ,INK1);
 // central arch ring: separate voussoirs so it can sag (buckle) and be propped
 const VR=G(AQ);for(let i=0;i<=18;i++){const a=i/18*PI,v=new Bld();for(const zf of[ZA-4.58,ZA+4.58])v.box(.68,.95,.18,copeM,[0,0,zf]);const m=v.done(VR,INK1);m.userData={a,x:Math.cos(a)*6.05,y:3.2+Math.sin(a)*6.05};m.position.set(m.userData.x,m.userData.y,0);m.rotation.z=a-PI/2;AQ_ARCH.push(m);}
 // keystone plaque
 {const k=new Bld();k.box(1.3,1.5,.4,copeM,[0,9.75,ZA-4.72]);k.box(1.3,1.5,.4,copeM,[0,9.75,ZA+4.72]);k.done(AQ,INK1);}
 // deck: channel bed + inner walls, towpath, parapets, running the whole length (aqueduct + embankments)
 const D=new Bld(),X0=-70,X1=330,L=X1-X0,XC=(X0+X1)/2;
 D.box(L,.3,ZE-ZW+.2,clayM,[XC,DY-1.45,(ZW+ZE)/2]);for(const z of[ZW-.25,ZE+.25])D.box(L,1.3,.5,stoneM2,[XC,DY-.75,z]);
 D.box(L,.25,3.1,gravM,[XC,DY-.12,ZT+.15]);D.box(L,.25,.9,gravM,[XC,DY-.12,ZW-.9]);
 for(const z of[ZW-1.6,ZT+1.9]){D.box(L,1.05,.5,stoneM2,[XC,DY+.4,z]);D.box(L,.18,.68,copeM,[XC,DY+1.0,z]);}
 for(let x=X0;x<X1;x+=8){for(const z of[ZW-1.6,ZT+1.9])D.box(.62,1.3,.62,copeM,[x,DY+.5,z]);}
 D.done(AQ,INK1);
 // embankments (level canal on a grassy bank), west to the hillside, east into the distance
 const mound=(x0,x1)=>{const nx=Math.ceil((x1-x0)/2),g=new THREE.BoxGeometry(x1-x0,1,1,nx,1,4).toNonIndexed();const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i)+(x0+x1)/2,yy=p.getY(i),zz=p.getZ(i);const gy=GH(x,ZA);const top=yy>0;const hgt=Math.max(.5,DY-.3-gy);const hw=top?6.2:6.2+hgt*1.25;p.setXYZ(i,x,top?DY-.3:gy-1.2,ZA+zz*2*hw*(Math.abs(zz)>.01?1:0)+0);}
  g.computeVertexNormals();const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)*.12,p.getZ(i)*.12);return add(AQ,g,grassM);};
 mound(-70,-20.5);mound(20.5,330);
 const tufts=[];for(let i=0;i<2400;i++){const x=rnd()<.25?R(-70,-21):R(21,140),side=rnd()<.5?-1:1,f=rnd();const gy=GH(x,ZA),hgt=Math.max(.5,DY-.3-gy),hw=6.2+hgt*1.25*f,y=lerp(DY-.3,gy-1.2,f);if(f<.08||y<gy+.05)continue;tufts.push([x,y,ZA+side*hw,R(.5,.95),R(0,6),[0x6aa83e,0x7ab84a,0x5a9834,0x8cc858][i%4]]);}
 scat(AQ,tuftG,tuftM,tufts.length,i=>tufts[i],0);
 const fl=[];for(let i=0;i<900;i++){const x=R(-60,120),side=rnd()<.5?-1:1,f=R(.12,.9);if(Math.abs(x)<21)continue;const gy=GH(x,ZA),hgt=Math.max(.5,DY-.3-gy),y=lerp(DY-.3,gy-1.2,f);fl.push([x,y,ZA+side*(6.2+hgt*1.25*f),R(1,1.5),0,[0xffd23a,0xfff4c8,0xf4a8c8,0xffffff][i%4]]);}
 scat(AQ,flowerG,flowerM,fl.length,i=>fl[i],0);}
// channel water (fills from the west during the test)
const CW=water(AQ,1,ZE-ZW,[0,DY-.45,(ZW+ZE)/2],{deep:0x2a5a64,shal:0x4a8a8a,sky:0xc8dce4,rs:1.6,amp:1.2});
let FILL=1;const FOAM=Array.from({length:6},(_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTx,color:0xffffff,transparent:true,depthWrite:false}));s.visible=false;scene.add(s);return s;});
function foam(t){const x=lerp(-70,330,FILL);FOAM.forEach((s,i)=>{s.visible=FILL>.003&&FILL<.999;const k=(t*2+i/6)%1;s.position.set(x-.2-k*1.2,DY-.3+k*.5,ZW+.6+(i%3)*1.4);const q=.7+k*.9;s.scale.set(q,q,1);s.material.opacity=.8*(1-k);});}
function fillTo(f){FILL=f;const x0=-70,x1=lerp(-70,330,f);CW.visible=f>0.002;CW.scale.x=Math.max(.01,x1-x0);CW.position.x=(x0+x1)/2;}
// hide set greenery (instanced trees, grass, flowers) inside the aqueduct + embankment footprint
{const m4=new THREE.Matrix4(),p=new V3(),q=new THREE.Quaternion(),s=new V3();S.g.traverse(o=>{if(!o.isInstancedMesh)return;let ch=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.decompose(p,q,s);const wp=p.clone().applyMatrix4(o.matrixWorld);
 if(wp.z>ZA-52&&wp.z<ZA+26&&wp.x>-75&&(Math.abs(wp.x)>4.3)){m4.compose(p,q,new V3(0,0,0));o.setMatrixAt(i,m4);ch=1;}}if(ch)o.instanceMatrix.needsUpdate=true;});}
// ----- coal barge (glossy black hull, gold name, coal heap) and a towing horse
const BRG=[];
const nameT=ctex(512,96,(x,w,h)=>{x.clearRect(0,0,w,h);x.font='900 64px Mont';x.textAlign='center';x.textBaseline='middle';x.lineWidth=10;x.strokeStyle='#4a2a0a';x.strokeText('BRIDGEWATER',w/2,h/2+4);x.fillStyle='#f2c54a';x.fillText('BRIDGEWATER',w/2,h/2+4);});
function mkBarge(){const g=G(scene),b=new Bld(),[hg,dk]=hullGeo(11,2.1,.85);b.a(hg,black,[0,.05,0]);b.a(dk,wood,[0,.62,0]);
 for(const sx of[-1,1])b.box(.1,.12,10.2,redM,[sx*.98,.66,0]);b.box(.12,.9,.12,wood,[0,1.1,2.6]);b.box(.4,.12,.4,gold,[0,1.58,2.6]);
 for(let i=0;i<90;i++)b.sph(R(.16,.3),coalM,[R(-.55,.55),.8+R(0,.25),R(-3.6,1.6)],[1,R(.6,.9),1]);
 b.done(g,INK1);for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.6),new THREE.MeshBasicMaterial({map:nameT,transparent:true,depthWrite:false}));m.position.set(s*1.08,.42,-.6);m.rotation.y=s*PI/2;m.renderOrder=2;g.add(m);}
 BRG.push(g);return g;}
const BAR=mkBarge(),BAR2=mkBarge();
const HORSE=prop('horsecart',{horse:0x8a4a26});scene.add(HORSE);{const k=HORSE.model.children[0];k.children.forEach((c,i)=>{if(i>0)c.visible=false;});}
const ROPE=add(scene,new THREE.CylinderGeometry(.025,.025,1,5).translate(0,.5,0),LM(0xd8c090));
function rope(a,b){ROPE.visible=true;ROPE.position.copy(a);const d=b.clone().sub(a);ROPE.scale.set(1,d.length(),1);ROPE.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());}
// horse walking along a straight line from p0 heading dir (unit [dx,dz]) at speed, barge following on water at bz offset
function team(t,p0,dir,speed,water,o={}){const d=t*speed,hx=p0[0]+dir[0]*d,hz=p0[2]+dir[1]*d;HORSE.visible=true;HORSE.position.set(hx,p0[1],hz);HORSE.rotation.y=Math.atan2(dir[0],dir[1]);HORSE.model.gofn(d);HORSE.tick(t);HORSE.model.position.z=0;
 const B=o.barge||BAR;B.visible=true;const lag=o.lag??6.5,bx=hx-dir[0]*lag+(o.off?o.off[0]:0),bz=hz-dir[1]*lag+(o.off?o.off[1]:0);B.position.set(bx,water-.12+Math.sin(t*1.3)*.03,bz);B.rotation.set(0,Math.atan2(dir[0],dir[1]),Math.sin(t*.9)*.01);
 B.updateMatrixWorld(true);HORSE.updateMatrixWorld(true);rope(B.localToWorld(new V3(0,1.55,2.6)),HORSE.localToWorld(new V3(0,1.35,1.2)));return[hx,hz];}
// ----- a river boat (small sailing flat) that passes under the middle arch
const FLAT=prop('sailship',{col:0x5a3a22,col2:0xb8322a});FLAT.scale.setScalar(.24);scene.add(FLAT);
function flat(t,z){FLAT.visible=true;FLAT.position.set(0,-2.4,z);FLAT.rotation.set(0,0,Math.sin(t*.8)*.015);if(FLAT.tick)FLAT.tick(t);}
// ----- small props
const PRP={};
{// committee table with green cloth, candles, papers; clay trough + water jug
 const g=G(scene),b=new Bld();b.box(3.2,.08,1.2,GL(0x2f6a3a,.6,0),[0,.86,0]);b.box(3.24,.4,1.24,GL(0x2a5a32,.7,0),[0,.66,0]);for(const x of[-1.45,1.45])for(const z of[-.5,.5])b.box(.1,.82,.1,GL(0x5a3418,.4,.05),[x,.41,z]);
 for(const x of[-1.25,1.25]){b.cyl(.06,.09,.06,gold,[x,.93,-.35]);b.cyl(.04,.04,.34,LM(0xfff6e0),[x,1.13,-.35]);}
 for(const[x,z,r]of[[-.9,.1,.2],[.8,.25,-.3],[1.0,.0,.5]])b.box(.42,.012,.58,LM(0xf6ecd4),[x,.91,z],[0,r,0]);b.done(g,INK1);
 const fl=[];for(const x of[-1.25,1.25]){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTx,color:0xffc860,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(x,1.34,-.35);s.scale.set(.18,.26,1);g.add(s);fl.push(s);}
 PRP.table=g;PRP.tfl=fl;
 const tr=G(scene),c=new Bld();c.box(.7,.08,.42,clayW,[0,.04,0]);for(const s of[-1,1]){c.box(.7,.18,.07,clayW,[0,.13,s*.175]);c.box(.07,.18,.42,clayW,[s*.315,.13,0]);}c.done(tr,INK1);PRP.trough=tr;
 const tw=new THREE.Mesh(new THREE.BoxGeometry(.56,.02,.28),new THREE.MeshBasicMaterial({color:0x5ab8e8}));tw.position.y=.12;tr.add(tw);PRP.tw=tw;
 const lump=G(scene),lb=new Bld();lb.sph(.26,clayW,[0,.2,0],[1.3,.8,1]);lb.done(lump,INK1);PRP.lump=lump;
 const jug=G(scene),jb=new Bld();jb.lat([[0,0],[.11,0],[.14,.12],[.12,.28],[.07,.36],[.09,.4]],GL(0xf0e8d8,.2,.05),[0,0,0]);jb.tor(.07,.018,GL(0xf0e8d8,.2,.05),[.12,.22,0],[0,0,PI/2]);jb.done(jug,INK1);PRP.jug=jug;
 const st=G(scene);const sm=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1,8).translate(0,-.5,0),new THREE.MeshBasicMaterial({color:0xbfe6f4,transparent:true,opacity:.8}));st.add(sm);PRP.stream=st;}
{// bed (Brindley hides under the covers)
 const g=G(scene),b=new Bld(),wd=GL(0x6a3a1e,.45,.05);b.box(1.1,.3,2.2,wd,[0,.3,0]);b.box(1.1,1.0,.12,wd,[0,.5,-1.1]);b.box(1.1,.6,.12,wd,[0,.3,1.1]);for(const x of[-.5,.5])for(const z of[-1.1,1.1])b.cyl(.07,.07,1.2,wd,[x,.6,z],null,10);b.box(1.0,.16,2.0,LM(0xf6f0e4),[0,.5,0]);b.sph(.28,LM(0xffffff),[0,.66,-.78],[1.4,.5,.8]);
 b.box(1.4,.5,.5,GL(0x5a3418,.5),[1.05,.25,-.8]);b.cyl(.05,.07,.06,gold,[1.05,.53,-.85]);b.cyl(.035,.035,.22,LM(0xfff6e0),[1.05,.67,-.85]);b.done(g,INK1);PRP.bed=g;
 const qm=new THREE.Mesh(new THREE.BoxGeometry(1.14,.32,1.45,6,2,6),LM(0x8ab4f4,{map:rep(TX.wood,.2,.2)}));const pp=qm.geometry.attributes.position;for(let i=0;i<pp.count;i++){if(pp.getY(i)>0)pp.setY(i,pp.getY(i)+.06*Math.sin(pp.getX(i)*6)*Math.cos(pp.getZ(i)*5));}qm.geometry.computeVertexNormals();qm.position.set(0,.68,.3);qm.add(new THREE.Mesh(qm.geometry,INK1));g.add(qm);PRP.quilt=qm;
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTx,color:0xffc860,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(1.05,.84,-.85);s.scale.set(.16,.24,1);g.add(s);PRP.bfl=s;}
{// coal heap + chalk price board on the wharf
 const g=G(scene),b=new Bld();for(let i=0;i<220;i++){const a=R(0,6.28),r=Math.sqrt(rnd())*1.4;b.sph(R(.1,.18),coalM,[Math.cos(a)*r,(1.5-r)*.6+R(0,.15),Math.sin(a)*r*.8],[1,R(.6,.9),1]);}b.done(g,INK1);PRP.coal=g;
 const bt=ctex(256,192,(x,w,h)=>{x.fillStyle='#2a3a30';x.fillRect(0,0,w,h);x.strokeStyle='#8a5a2a';x.lineWidth=14;x.strokeRect(0,0,w,h);x.fillStyle='#f4f0e4';x.textAlign='center';x.font='900 52px Mont';x.fillText('COAL',w/2,72);x.font='900 38px Mont';x.fillStyle='#ffd23a';x.fillText('HALF PRICE',w/2,140);});
 const bd=G(scene),bb=new Bld(),wdd=GL(0x6a4a2a,.45,.05);bb.box(.08,1.6,.08,wdd,[-.5,.8,0],[.12,0,0]);bb.box(.08,1.6,.08,wdd,[.5,.8,0],[.12,0,0]);bb.box(.08,1.5,.08,wdd,[0,.75,-.5],[-.35,0,0]);bb.done(bd,INK1);
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.98),new THREE.MeshBasicMaterial({map:bt}));pl.position.set(0,1.25,.12);pl.rotation.x=-.12;bd.add(pl);PRP.board=bd;}
{// dynamite bundle with a sparking fuse
 const g=G(scene),b=new Bld();for(let i=0;i<5;i++)b.cyl(.07,.07,.55,GL(0xc0281e,.35,.05),[(i%3-1)*.15,.28+(i>2?.13:0),0],null,12);b.box(.5,.06,.04,LM(0x3a2a1a),[0,.3,.08]);b.done(g,INK1);PRP.dyn=g;
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTx,color:0xffe070,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.set(.35,.35,1);g.add(sp);PRP.spark=sp;}
{// straw bundles + clay blocks for Gilbert's fix, a dirt trench + spades for the canal diggers, a mallet
 const mk=(f)=>{const g=G(scene),b=new Bld();f(b);b.done(g,INK1);return g;};
 PRP.straw=mk(b=>{b.box(.9,.42,.5,strawM,[0,.21,0]);for(const x of[-.28,.28])b.box(.04,.44,.52,LM(0xc8a040),[x,.21,0]);});
 PRP.clayB=mk(b=>{b.box(.55,.4,.4,clayW,[0,0,0]);});
 PRP.mallet=mk(b=>{b.cyl(.025,.025,.6,LM(0x8a5a2a),[0,.15,0],null,8);b.box(.16,.16,.28,LM(0x7a4a22,{map:TX.wood}),[0,.46,0],[PI/2,0,0]);});
 PRP.spades=[0,1,2].map(()=>mk(b=>{b.cyl(.022,.022,.95,LM(0x8a5a2a),[0,.2,0],null,8);b.box(.22,.28,.03,GL(0x8a8e94,.35,.6),[0,-.4,0]);b.box(.18,.04,.04,LM(0x8a5a2a),[0,.68,0]);}));
 PRP.trench=mk(b=>{b.box(16,.2,1.6,LM(0x6a4a2a),[0,-.05,0]);for(let i=0;i<40;i++)b.sph(R(.3,.6),LM(0x7a5a38),[R(-8,8),R(.05,.3),R(1.1,1.6)*(rnd()<.5?-1:1)],[1,.5,1]);});}
// ----- cast: Brindley (brown tricorn, brown coat, cream waistcoat), the young Duke (navy coat, gold buttons, powdered hair),
// Gilbert (straw hat, green waistcoat, rolled sleeves), the doubting engineer (black tricorn, black coat), townsfolk + diggers
CAST.brindley={title:'Brindley',age:'adult',hs:1.04,wd:1.16,belly:.3,skin:0xecb894,eyeC:0x4a5a3a,browC:0x5a3418,hair:{s:'cap',c:0x6a3a1a,th:1.5},hat:{s:'tricorn',c:0x5a3a22},
 top:{c:0x8a5228,sl:'long',front:{c:0xf2e2c0,w:.32},buttons:{n:4,cols:[.4],c:0xe0b040},cuffC:0x6a3c1c,coat:{len:.8,c:0x8a5228,trim:0x6a3c1c,gap:.42}},bot:{kind:'pants',c:0xd8c49a},shoe:{kind:'boot',c:0x2a1c14,shaft:.5},acc:[['neckerchief',{c:0xf8f4ea}]]};
CAST.duke={title:'Duke',age:'adult',hs:1.0,skin:0xf6d0b8,eyeC:0x3a5a8a,browC:0x8a7a6a,hair:{s:'cap',c:0xeeeef2,th:1.5},hat:{s:'tricorn',c:0x14182a},
 top:{c:0x24407a,sl:'long',front:{c:0xf6f2e8,w:.32,edge:0xe0b040,edgeMk:'gold'},buttons:{n:4,cols:[.42],c:0xe0b040},cuffC:0xe0b040,coat:{len:.85,c:0x24407a,trim:0xe0b040,gap:.45}},bot:{kind:'pants',c:0xf2ecdc},shoe:{kind:'boot',c:0x141010,shaft:.7},acc:[['neckerchief',{c:0xffffff}]]};
CAST.gilbert={title:'Gilbert',age:'adult',hs:1.05,wd:1.25,belly:.4,skin:0xe8b090,eyeC:0x3a4a6a,browC:0x3a2414,hair:{s:'cap',c:0x3a2414},hat:{s:'straw'},
 top:{c:0xf6f0e2,sl:'short'},bot:{kind:'pants',c:0x6a4a30},shoe:{kind:'boot',c:0x3a2414,shaft:.4},acc:[['vest',{c:0x2f6a3a,gap:.3,buttons:1}],['moustache',{c:0x3a2414,s:1}]]};
CAST.doubter={...CAST.grumble,title:'Engineer',hat:{s:'tricorn',c:0x141414},top:{c:0xf8f8f4,sl:'long',collar:{c:0xffffff},coat:{len:.8,c:0x2a2a30,trim:0x14141a,gap:.45}},acc:[['vest',{c:0x6a2a2a,gap:.3,buttons:1}],['moustache',{c:0xf4f4f4,s:1.35}]]};
CAST.navvy={...CAST.hank,title:'Navvy',hat:{s:'straw'},top:{c:0xf2ead8,sl:'short'},bot:{kind:'pants',c:0x7a6048},acc:[['beard',{c:0x6a3a1a}]]};
const BR=mkChar('brindley'),DK=mkChar('duke'),GI=mkChar('gilbert'),EN=mkChar('doubter'),RS=mkChar('rose'),LI=mkChar('lily'),NV=[mkChar('navvy'),mkChar('hank'),mkChar('navvy')];
const ALLC=[BR,DK,GI,EN,RS,LI,...NV];
// ----- sprites: chips, dust/smoke puffs, foam
const sprP=(n,map,o={})=>Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const CHIP=sprP(70,dotTx,{color:0xe8dcc0}),PUFF=sprP(70,puffTx,{color:0xf0e8dc});let cI=0,pI=0;
function chips(t,t0,p,o={}){const age=t-t0,life=o.life||1.2;if(age<0||age>life)return;const n=o.n||14;for(let i=0;i<n&&cI<CHIP.length;i++){const s=CHIP[cI++],a=i/n*2*PI+s.u[0]*2,v=(o.v||4)*(.5+.6*s.u[1]);
 s.visible=true;s.material.color.setHex(o.c||0xe8dcc0);s.position.set(p.x+Math.cos(a)*v*age*(o.sx??1),p.y+(o.up||5)*age*(.6+s.u[2])-4.9*age*age,p.z+Math.sin(a)*v*age*(o.sz??1));const q=(o.s||.22)*(1-age/life*.5);s.scale.set(q,q,1);}}
function puffs(t,t0,p,o={}){const age=t-t0,life=o.life||2;if(age<0||age>life)return;const n=o.n||8;for(let i=0;i<n&&pI<PUFF.length;i++){const s=PUFF[pI++],a=i/n*2*PI+s.u[0],v=(o.v||1.5)*(.6+.5*s.u[1]),e=1-Math.exp(-age*2.4);
 s.visible=true;s.material.color.setHex(o.c||0xf0e8dc);const q=(o.s||1.2)*(.6+e*1.6);s.position.set(p.x+Math.cos(a)*v*e*(o.sx??1),p.y+q*.3+e*(o.up||.8)*(.5+s.u[2]),p.z+Math.sin(a)*v*e*(o.sz??1));s.scale.set(q,q,1);s.material.opacity=(o.op||.5)*(1-age/life)*cl(age*8);}}
// ----- arch state: sag 0..1 (buckle), cracks
const CRK=[];{const cm=new THREE.MeshBasicMaterial({color:0x2a2018});for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.035,R(.4,.9),.03),cm);m.position.set(R(-2.4,2.4),R(6.4,8.8),ZA-4.82);m.rotation.z=R(-.6,.6);m.visible=false;scene.add(m);CRK.push(m);}}
function arch(sag,crack){for(const m of AQ_ARCH){const a=m.userData.a,w=Math.pow(Math.sin(a),3);m.position.set(m.userData.x+Math.cos(a)*.05*sag,m.userData.y-.55*sag*w,0);m.rotation.z=a-PI/2+.06*sag*Math.cos(a);}
 CRK.forEach((c,i)=>{c.visible=crack>i/CRK.length;c.scale.y=cl(crack*2-i/CRK.length);});}
// ----- camera
let SHK=0;
function CAMF(p,l,fov=44,blur=14){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=blur;PU.whip.value.set(0,0);PU.zoom.value=0;camera.updateProjectionMatrix();}
const L=(a,b,u)=>lerp(a,b,u);
const at=(c,x,z,act,t,face,o={})=>{c.g.visible=true;c.g.position.set(x,(o.y??GW(x,z)),z);if(o.face)faceToward(c,o.face);c.face(face,{look:o.look,blink:true});c.set(act,t,o);};
const DKY=DY+.13;   // towpath surface on the aqueduct
// ----- shots [start, fn(t,d,u)]
const SHOTS=[
// 1: hook - a level canal on a high bank runs straight at the river: low over the water behind the barge, horse ahead on the towpath
[0,(t,d,u)=>{setMood(DAY);fillTo(1);team(t,[22,DKY,ZT],[-1,0],1.25,DY-.45);const a=ss(u);
  CAMF([L(29,25,a),DY+L(3.4,3.8,a),L(158,160,a)],[L(27,23,a),DY+L(.9,1.1,a),180],L(52,50,a),10);}],
// 2: instead of stopping, it climbed - from the river below, crane up and pull back: the canal crosses forty feet above the water
[2.27,(t,d,u)=>{setMood(DAY);fillTo(1);team(t-2.27,[14,DKY,ZT],[-1,0],1.25,DY-.45);flat(t,L(150,158,u));const a=ss(u);
  CAMF([L(3.5,-12,a),L(-1.2,9,a),L(164,138,a)],[L(1,0,a),L(9,7.5,a),L(178,180,a)],L(40,48,a),L(10,7,a));}],
// 3: one engineer called it a castle in the air - he laughs and points up from the riverbank
[8.17,(t,d,u)=>{setMood(DAY);fillTo(1);at(EN,-6.3,166,t<9.6?'point':'cheer',t,t<9.6?'smug':'laugh',{face:[-10.5,0,160],side:'R',target:[0,DY,ZA],look:t<9.0?[0,DY,ZA]:[-10,1.6,158],intensity:1});
  team(t-2.27,[14,DKY,ZT],[-1,0],1.25,DY-.45);const a=ss(u);CAMF([L(-9.2,-8.8,a),GH(-9,161)+L(1.0,.9,a),L(160.4,161.2,a)],[L(-5.9,-5.6,a),L(2.4,3.6,a),L(168,170,a)],L(48,46,a),14);}],
// 4: but they built it on purpose - Brindley on top of the aqueduct, a proud grin, punch-in, sky behind
[10.96,(t,d,u)=>{setMood(DAY);fillTo(1);at(BR,1.2,ZT+.4,'idle',t,t<11.5?'determined':'happy',{y:DKY,face:[1.9,0,ZT-3.2],look:[1.9,DY+1.3,ZT-3.2]});const p=pop(t,11.5,.3);
  CAMF([L(2.2,1.8,p),DY+2.0,L(ZT-3.4,ZT-2.6,p)],[1.2,DY+1.35,ZT+.4],L(46,38,p),18);SHK=t>11.5&&t<11.7?.004:0;}],
// 5: a duke owned a coal mine - the young duke beside his coal on the wharf, mill chimneys smoking behind
[12.87,(t,d,u)=>{setMood(DAY);PRP.coal.visible=true;PRP.coal.position.set(6.4,.05,-2.6);at(DK,5.3,.2,t<14.0?'idle':'wave',t,t<14.0?'smug':'happy',{face:[1.2,0,4.4],side:'R',target:[6.4,.8,-2.6],look:[1.2,1.8,4.4]});
  const a=ss(u);CAMF([L(1.0,1.6,a),L(1.4,1.7,a),L(5.6,4.8,a)],[L(5.6,5.8,a),L(1.4,1.6,a),L(-.4,-1.0,a)],L(42,40,a),16);}],
// 6: one horse could pull thirty tons of coal - tracking beside the horse and the loaded barge on the town canal
[15.8,(t,d,u)=>{setMood(DAY);fillTo(1);const tt=t-15.8;const[hx,hz]=team(tt,[-6.4,.06,33],[0,1],1.25,-2.4,{lag:7,off:[6.4,0]});const a=ss(u);
  CAMF([L(6.6,6.2,a),L(2.2,2.6,a),hz+L(-12.5,-11,a)],[L(-2.5,-3,a),L(.4,.5,a),hz-L(4,3.5,a)],L(50,48,a),12);}],
// 7: but boats need flat water, and a river was in the way - before the aqueduct: duke + Brindley on the far bank, a sailing flat passes between
[19.65,(t,d,u)=>{setMood(DAY);AQ.visible=false;flat(t,L(160,196,u));at(DK,-6.0,ZA+1.0,'idle',t,'confused',{face:[6,0,ZA-2],look:[0,1,ZA]});at(BR,-6.3,ZA-1.0,t<21.5?'idle':'point',t,'think',{face:[6,0,ZA-2],side:'R',target:[8,1,ZA],look:[8,1.2,ZA]});
  const a=ss(u);CAMF([L(6.4,6.0,a),L(1.9,1.7,a),L(ZA+4.5,ZA+3,a)],[-6.2,L(1.3,1.3,a),ZA],L(30,27,a),14);}],
// 8: the duke's engineer, Brindley, a self-taught millwright - at the turning waterwheel with his mallet
[23.29,(t,d,u)=>{setMood(DAY);at(BR,-5.0,-21,'hold',t,t<24.8?'determined':'happy',{face:[6.5,0,-22],side:'R',look:t<24.8?[6.5,1.5,-22]:[-8.5,1.8,-16.5],high:0});
  BR.g.updateMatrixWorld(true);PRP.mallet.visible=true;BR.hold(PRP.mallet,'R');
  const a=ss(u);CAMF([L(-9.4,-9.0,a),L(2.0,1.8,a),L(-15.0,-15.8,a)],[L(.2,1.2,a),L(1.8,2.0,a),L(-22.5,-23,a)],L(46,44,a),12);}],
// 9: Parliament asked how it would hold water; he brought clay into the committee room, made a trough, poured water: it held
[27.28,(t,d,u)=>{setMood(DAY);const TX0=6.1,TZ=11.2;PRP.table.visible=true;PRP.table.position.set(TX0,.06,TZ);PRP.table.rotation.y=PI/2;PRP.tfl.forEach((s,i)=>s.scale.set(.16+.02*Math.sin(t*13+i),.24+.03*Math.sin(t*11+i),1));
  at(EN,TX0+1.0,TZ-.4,t<30.1?'talk':'idle',t,t<30.1?'angry':t<34.3?'confused':'shocked',{face:[TX0-1.2,0,TZ-.6],look:t<30.1?[TX0-.8,1.5,TZ-1.6]:[TX0,1,TZ],intensity:1});
  at(DK,TX0+1.0,TZ+1.0,'idle',t,t<34.3?'think':'happy',{face:[TX0-1.2,0,TZ],look:[TX0,1,TZ]});
  const tr=t>31.7;PRP.trough.visible=tr;PRP.lump.visible=!tr&&t>30.4;PRP.trough.position.set(TX0-.1,.98,TZ);PRP.trough.rotation.y=PI/2;PRP.lump.position.set(TX0-.1,.98,TZ);PRP.lump.scale.set(1+.15*Math.sin(t*9),1-.1*Math.sin(t*9),1);
  const fill=ss((t-33.4)/.9);PRP.tw.visible=fill>0;PRP.tw.position.y=.08+.1*fill;
  const pour=t>33.2&&t<34.4;PRP.jug.visible=t>32.6;PRP.jug.visible=false;if(t>32.6&&t<34.6){BR.g.updateMatrixWorld(true);const hp=BR.handPos('R');PRP.jug.visible=true;PRP.jug.position.set(hp.x+.05,hp.y-.2,hp.z);PRP.jug.rotation.set(0,0,0);PRP.jug.rotateOnWorldAxis(new V3(1,0,0),pour?1.2:0);}PRP.stream.visible=pour;PRP.stream.position.set(TX0-.1,1.42,TZ-.05);PRP.stream.scale.set(1,.34,1);
  at(BR,TX0-.7,TZ-1.6,t<30.4?'idle':t<32.4?'hold':t<34.6?'point':'idle',t,t<30.4?'determined':t<34.3?'think':'smug',{face:[TX0-.1,0,TZ],look:[TX0,1,TZ],both:t<32.4,high:.2,side:'R',target:[TX0-.1,1.0,TZ]});
  const a=ss(u),p=pop(t,34.35,.3);CAMF([L(TX0-4.2,TX0-3.4,a),L(2.0,1.85,a),L(TZ+2.6,TZ+2.2,a)-.3*p],[TX0-.4,L(1.3,1.15,a),TZ-.5],L(50,44,a)-3*p,16);SHK=t>34.35&&t<34.6?.003:0;}],
// 10: then came the test - the water rushes into the empty channel in the sky; Brindley watches it come
[35.46,(t,d,u)=>{setMood(DAY);fillTo(lerp(0,.19,ss((t-35.6)/2.6)));foam(t);
  at(GI,11.5,ZT+.5,'idle',t,'determined',{y:DKY,face:[-20,0,ZT],look:[-20,DY,178]});at(BR,4.6,ZT-.1,'idle',t,t<37.4?'think':'scared',{y:DKY,face:[-20,0,ZT],look:[lerp(-70,330,FILL),DY-.4,178]});arch(0,0);
  const a=ss(u);CAMF([L(9.5,8.6,a),DY+L(2.4,2.0,a),L(ZT+2.2,ZT+1.6,a)],[L(-6,-4,a),DY+L(.2,.6,a),178.6],L(46,44,a),12);}],
// 11: and one arch began to buckle - close on the middle arch: stones sag, cracks run, dust falls
[39.38,(t,d,u)=>{setMood(DAY);fillTo(.19);const k=ss((t-39.6)/1.5);arch(k,k);for(const tt of[39.75,40.3,40.8])chips(t,tt,new V3(R(-1.5,1.5),8.6,ZA-4.8),{n:7,v:.8,up:.3,life:1.4,s:.18});puffs(t,40.0,new V3(0,8.4,ZA-5),{n:6,v:1,s:.8,life:1.6,op:.4});
  const a=ss(u),p=pop(t,40.14,.3);CAMF([L(-3,-2,a),L(1.6,2.4,a),L(160,163,a)-p],[0,L(8,8.6,a),ZA-4.6],L(44,38,a)-2*p,10);SHK=t>40.1?.006:0;}],
// 12: Brindley was so worried, he went to bed - sitting up under the covers, eyes wide, candle flickering
[41.44,(t,d,u)=>{setMood(DAY);const BX=-11.6,BZ=10.2,gy=GH(BX,BZ);PRP.bed.visible=true;PRP.bed.position.set(BX,gy,BZ);PRP.bed.rotation.y=0;PRP.bfl.scale.set(.15+.02*Math.sin(t*14),.22+.03*Math.sin(t*12),1);
  BR.g.visible=true;BR.g.position.set(BX,gy,BZ-.72);BR.g.rotation.set(0,0,0);BR.face('scared',{look:[BX+1.6,gy+2,BZ+2.4],blink:true});BR.set('sit',t,{seat:.58});PRP.quilt.position.y=.72+.02*Math.sin(t*9);PRP.quilt.position.z=.38;
  const a=ss(u);CAMF([L(BX+1.7,BX+1.4,a),gy+L(2.1,1.9,a),L(BZ+2.4,BZ+2.0,a)],[BX,gy+1.15,L(BZ-.5,BZ-.6,a)],L(44,40,a),18);}],
// 13: his partner Gilbert moved the heavy clay, laid straw, let the water in again - and the arch held
[43.94,(t,d,u)=>{setMood(DAY);arch(1,1);const fl=t<47.9?0:lerp(0,1,ss((t-47.95)/3.4));fillTo(fl);foam(t);
  if(t<47.9){const W0=43.94;GI.g.visible=true;if(t<46.8){walkTo(GI,t-W0,[[-1.6,ZT],[3.6,ZT]],1.1,()=>DKY);GI.set('walk+carry',t-W0,{size:[.55,.4,.4]});GI.face('determined',{blink:true});PRP.clayB.visible=true;GI.g.updateMatrixWorld(true);const hp=GI.handPos('R').add(GI.handPos('L')).multiplyScalar(.5);PRP.clayB.position.copy(hp);PRP.clayB.rotation.y=GI.g.rotation.y;}
   else at(GI,3.6,ZT,'push',t,'determined',{y:DKY,face:[3.6,0,ZW],look:[3.6,DY,ZW]});
   const a=ss(cl((t-43.94)/4));CAMF([L(7.6,7.0,a),DY+L(2.2,2.5,a),L(ZT+.2,ZT-.6,a)],[L(-1.2,2.0,a),DY+L(1.0,.5,a),L(ZT,179.2,a)],L(48,46,a),14);}
  else if(t<49.5){at(GI,1.4,ZT+.4,'cheer',t,'happy',{y:DKY,face:[8,0,ZT+1.6],look:[-6,DY,178.4],intensity:.7});const a=ss((t-47.9)/1.6);CAMF([L(8,7.4,a),DY+L(2.2,2.0,a),L(ZT+1.6,ZT+1.2,a)],[L(-6,-2,a),DY+.2,178.6],46,12);}
  else{arch(1-.85*ss((t-49.5)/.6),1);at(GI,3.6,ZT,'cheer',t,'laugh',{y:DKY,face:[0,0,150],look:[0,6,150],intensity:1});const a=ss((t-49.5)/1.4);CAMF([L(2,1,a),L(-.4,.6,a),L(158,156,a)],[0,L(8.4,10,a),ZA-4],L(46,48,a),9);}
  for(let i=0;i<4;i++){PRP['st'+i]=PRP['st'+i]||(()=>{const c=PRP.straw.clone();scene.add(c);return c;})();PRP['st'+i].visible=t>46.8+i*.25;PRP['st'+i].position.set(1.4+i*.95,DY-1.25,178.3);}}],
// 14: in July 1761, barges full of coal floated across - wide, the loaded barge crossing in the sky, horse on the towpath
[50.93,(t,d,u)=>{setMood(DAY);fillTo(1);arch(.15,0);team(t-50.93,[-2.5,DKY,ZT],[-1,0],1.3,DY-.45);flat(t,L(146,152,u));const a=ss(u);
  CAMF([L(32,24,a),DY+L(4.2,5.2,a),L(146,143,a)],[L(4,0,a),DY+L(-2.2,-2.8,a),179],L(48,50,a),8);}],
// 15: while river boats sailed underneath - low from the river: the flat sails under the arch, the barge passes above
[54.34,(t,d,u)=>{setMood(DAY);fillTo(1);arch(.15,0);team(t-50.93,[-2.5,DKY,ZT],[-1,0],1.3,DY-.45);flat(t,L(158,186,u));const a=ss(u);
  CAMF([L(2.4,2.0,a),L(-.9,-.6,a),L(150,152,a)],[L(0,1,a),L(4.5,7.5,a),L(170,180,a)],L(48,50,a),10);}],
// 16: within a year coal in Manchester cost about half - wharf, coal heap, the chalk board, happy townsfolk
[57.64,(t,d,u)=>{setMood(DAY);PRP.coal.visible=true;PRP.coal.position.set(6.6,.05,-2.8);PRP.board.visible=true;PRP.board.position.set(4.3,.06,-1.8);PRP.board.rotation.y=-.62;
  const F=[1.2,0,6.2];at(DK,6.0,1.5,'cheer',t,'laugh',{face:F,look:[1.2,1.8,6.2],intensity:.8});at(RS,4.5,.8,t<59.6?'idle':'wave',t,'happy',{face:F,side:'R',look:[1.2,1.7,6.2]});at(LI,5.5,1.6,'cheer',t+.4,'laugh',{face:F,look:[1.2,1.4,6.2]});
  const a=ss(u),p=pop(t,59.7,.3);CAMF([L(.0,.6,a),L(2.0,2.1,a),L(8.6,7.6,a)],[L(5.4,5.4,a),L(1.2,1.2,a),L(.4,.4,a)],L(50,46,a)-3*p,15);}],
// 17: soon all of Britain was digging canals - navvies dig a new cut on the hillside, crane up past them to the aqueduct
[61.22,(t,d,u)=>{setMood(DAY);fillTo(1);arch(.15,0);PRP.trench.visible=true;PRP.trench.position.set(-17,GH(-17,157.6)-.05,157.6);PRP.trench.rotation.y=0;
  NV.forEach((c,i)=>{const x=-21+i*3,z=159.0;at(c,x,z,'push',t+i*.4,i===1?'happy':'determined',{face:[x,0,157],dist:.6});c.g.updateMatrixWorld(true);const sp=PRP.spades[i];sp.visible=true;sp.position.copy(c.handPos('R'));sp.rotation.set(-.9+.2*Math.sin((t+i*.4)*3),0,0);});
  team(t-50.93,[-2.5,DKY,ZT],[-1,0],1.3,DY-.45);const a=ss(u);CAMF([L(-17,-15,a),GH(-16,153)+L(1.5,7,a),L(153.6,146,a)],[L(-18,-12,a),GH(-18,159)+L(.9,6,a),L(159,175,a)],L(46,50,a),L(14,8,a));}],
// 18: and the castle in the air? (golden sunset) ... so solid that in 1893 they needed dynamite - the blast, and it still stands
[63.93,(t,d,u)=>{setMood(GOLD);fillTo(1);arch(.15,0);PRP.dyn.visible=t<68.75;PRP.dyn.position.set(7.0,.07,ZA-5.4);PRP.spark.visible=t>66.6;PRP.spark.position.set(.25,.36+.02*Math.sin(t*40),.08);PRP.spark.scale.setScalar(.3+.15*Math.sin(t*37));
  for(const[tt,x]of[[68.75,7],[68.9,-7],[69.05,0]]){puffs(t,tt,new V3(x,1,ZA-5),{n:14,v:6,s:4.5,up:5,life:3,c:0xf0dcc0,op:.95});puffs(t,tt,new V3(x,1,ZA-5),{n:6,v:2,s:2.2,up:2,life:.5,c:0xffc040,op:1});chips(t,tt,new V3(x,1.5,ZA-5),{n:20,v:9,up:9,life:1.8,s:.4,c:0xd8c8a8});}
  at(EN,15.2,152.5,t<68.75?'idle':'cheer',t,t<68.75?'smug':'shocked',{face:[0,0,ZA],look:[0,6,ZA]});
  const a=ss(u);CAMF([L(28,17,a),L(2.4,3.2,a),L(142,150,a)],[L(0,1,a),L(8,5,a),L(180,176,a)],L(46,48,a),8);SHK=t>68.75&&t<69.6?.03*(1-(t-68.75)/.85):0;}],
// 19: would you have trusted the castle in the air? - sunset, Brindley waves from the towpath, the barge resting in the channel behind
[70.55,(t,d,u)=>{setMood(GOLD);fillTo(1);arch(.15,0);BAR.visible=true;BAR.position.set(-9.5,DY-.45+Math.sin(t*1.3)*.03,178.3);BAR.rotation.set(0,-PI/2,0);
  at(BR,-3.2,ZT+.6,t<71.0?'idle':'wave',t,'happy',{y:DKY,face:[-4.6,0,ZT-3.0],side:'R',look:[-4.6,DY+1.5,ZT-3.0]});
  const a=ss(u);CAMF([L(-4.2,-5.0,a),DY+L(2.3,2.4,a),L(ZT-2.8,ZT-3.4,a)],[L(-3.3,-3.4,a),DY+1.25,L(ZT+.6,ZT+.8,a)],L(44,48,a),16);}],
];
const FIN=73.4,CUTS=SHOTS.map(s=>s[0]).slice(1);
// ----- captions (house style: 2-3 word phrases, key words yellow)
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/climbed|sky|forty|castle|purpose|coal|thirty|river|millwright|clay|held|test|buckle|bed|straw|1761|underneath|half|canals|solid|dynamite/i;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:80px;-webkit-text-stroke:12px #15100c;';ui.appendChild(capEl);
const CAPHI=[[10.96,12.87],[27.28,35.46],[41.44,43.94],[70.55,99]];
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(t>=72.1)c=PHR[PHR.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;
 capEl.style.top=CAPHI.some(([a,b])=>t>=a&&t<b)?'80%':'70%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('40 FEET',50,20,80,5.9,8.1,1);label('1761',50,20,84,51.1,54.3,0);label('1893',50,20,84,66.8,69.9,0);
const HIDE=[...FOAM,BAR,BAR2,HORSE,ROPE,FLAT,PRP.table,PRP.trough,PRP.lump,PRP.jug,PRP.stream,PRP.bed,PRP.coal,PRP.board,PRP.dyn,PRP.straw,PRP.clayB,PRP.mallet,PRP.trench,...PRP.spades];
function update(t){
  for(const g of HIDE)g.visible=false;for(let i=0;i<4;i++)if(PRP['st'+i])PRP['st'+i].visible=false;AQ.visible=true;for(const c of ALLC)c.g.visible=false;for(const a of[CHIP,PUFF])a.forEach(s=>s.visible=false);cI=pI=0;SHK=0;arch(0,0);
  let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0])i++;const a=SHOTS[i][0],b=i+1<SHOTS.length?SHOTS[i+1][0]:FIN;
  SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK*4;camera.position.y+=Math.cos(t*83)*SHK*4;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();
  setTick(t,camera.position.y-GH(camera.position.x,camera.position.z)>12);if(S.wx)S.wx.visible=false;
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*cl((o.b-t)/.12);o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
  const fd=document.getElementById('fade');if(fd)fd.style.opacity=0;
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[11.5,'pop'],[33.4,'splash'],[34.35,'ding'],[37.1,'splash'],[40.14,'creak'],[40.5,'thud'],[46.9,'thud'],[48.2,'splash'],[50.0,'ding'],[59.7,'ding'],[68.75,'thud'],[68.9,'thud']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
