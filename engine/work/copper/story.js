// ===== COPPER-BOTTOMED (work/copper/story.js, Dec 17): the Royal Navy nails copper under its wooden warships (HMS Alarm 1761 -> Battle of the Saintes 1782).
// Set library: harbor (morning) + a shipyard slip and a careening beach added on its two ends. Star prop: glossy sailship with a copper bottom.
window.PURE=1;
{
const HS=useSet('harbor'),HG=HS.g,SEA=-.7,QY=1.2,FIN=71.6;
const V3=(a=0,b=0,c=0)=>new THREE.Vector3(a,b,c),sl=(x,a,b)=>ez(cl((x-a)/(b-a))),mix3=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u)),A3=v=>[v.x,v.y,v.z];
// ---------------- ground: shipyard slip (right) + careening beach (left)
const SX=150,SZ=-36,BX=-150,BZ=-40;
const gS=(x,z)=>{const dx=Math.max(0,Math.abs(x-SX)-20),dz=Math.max(0,-58-z,z-6),d=Math.hypot(dx,dz);return Math.max(SEA-3,QY-d*.32);};
const gB=(x,z)=>{const base=SEA-1.2+(QY+.6-(SEA-1.2))*sl(z,-64,-8),dx=Math.max(0,Math.abs(x-BX)-44);return Math.max(SEA-3,base-dx*.3);};
terra(HG,{w:96,d:120,cx:SX,cz:-26,sx:96,sz:120,h:gS,col:(x,z,y)=>y<QY-.3?0xc9b48a:(nz(x*3,z*3)>.4?0xa89c86:0xb9ad98),tex:TX.stone,rep:24});
terra(HG,{w:140,d:110,cx:BX,cz:-20,sx:140,sz:110,h:gB,col:(x,z,y)=>y<SEA+.25?0xd4b884:y<SEA+.7?0xe3c994:0xf2dcaa});
{const fz=-64+56*.38;const m=new THREE.Mesh(new THREE.PlaneGeometry(96,1.4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(BX,SEA+.04,fz+.4);m.renderOrder=3;HG.add(m);}
scat(HG,palmGeo(),palmM,16,i=>{const x=BX+R(-40,40),z=R(-20,-2);if(Math.abs(x-BX)<12&&z<-12)return null;return[x,gB(x,z)-.1,z,R(1.1,1.5),R(0,6.3),0xffffff];},0);
scatInk(HG,rockG[1],rockM,26,i=>{const x=BX+R(-44,44),z=R(-46,-30);if(Math.abs(x-BX)<14)return null;return[x,gB(x,z)-.1,z,R(.4,.9),R(0,6),0xb8b0a0];});
// shipyard dressing: keel blocks, timber shores, sheet stacks, barrels, trestles + the shipworm plank
const WD=LM(0xffffff,{map:TX.wood}),WD2=LM(0xc8a070,{map:TX.wood}),CU=GL(0xe0874c,.22,.85),CUD=GL(0xc8683a,.3,.8);
// ---------------- ships
const HERO=prop('sailship',{}),SH2=prop('sailship',{col:0x3f7fa8,col2:0x2a2622});HG.add(HERO,SH2);
const KH=HERO.model.children[0],K2=SH2.model.children[0];
const hullM=s=>{let m=null;s.traverse(o=>{if(!m&&o.isMesh&&o.material&&o.material.map&&o.material.map.image&&o.material.map.image.width===512&&o.material.map.image.height===256)m=o.material;});return m;};
const HM=hullM(HERO),HM2=hullM(SH2);
const top_=(x,w,h,band)=>{x.fillStyle='#1d1a1e';x.fillRect(0,0,w,h);x.fillStyle='#e8c050';x.fillRect(0,0,w,8);x.fillStyle=band;x.fillRect(0,30,w,24);x.fillStyle='#16110e';for(let i=0;i<44;i++)x.fillRect(i*512/44+3,34,7,16);x.fillStyle='#e8c050';x.fillRect(0,56,w,2);x.fillStyle='#f2ede0';x.fillRect(0,124,w,7);};
const mapCu=ctex(512,256,(x,w,h)=>{top_(x,w,h,'#e6b43a');for(let r=131;r<256;r+=9)for(let c=-1;c<26;c++){const sx=c*21+((r/9|0)%2)*10,v=R(-14,14);x.fillStyle=`rgb(${214+v|0},${118+v*.8|0},${66+v*.5|0})`;x.fillRect(sx,r,20,8);x.fillStyle='rgba(255,220,170,.35)';x.fillRect(sx,r,20,2);x.fillStyle='rgba(90,40,20,.6)';for(const q of[2,10,18])x.fillRect(sx+q,r+1,1,1);}});
const metCu=ctex(512,256,(x,w,h)=>{x.fillStyle='#0d0d0d';x.fillRect(0,0,w,h);x.fillStyle='#d8d8d8';x.fillRect(0,131,w,125);});
const mapWood=(foul)=>ctex(512,256,(x,w,h)=>{top_(x,w,h,foul?'#d0a040':'#e6b43a');for(let r=131;r<256;r+=6){const v=R(-12,12);x.fillStyle=`rgb(${108+v|0},${74+v|0},${44+v*.6|0})`;x.fillRect(0,r,w,6);x.fillStyle='rgba(40,25,12,.55)';x.fillRect(0,r,w,1);}
 if(foul){const g=x.createLinearGradient(0,128,0,200);g.addColorStop(0,'rgba(70,120,40,.95)');g.addColorStop(.5,'rgba(60,100,40,.7)');g.addColorStop(1,'rgba(50,80,40,.25)');x.fillStyle=g;x.fillRect(0,126,w,74);for(let i=0;i<700;i++){x.fillStyle=rnd()<.6?'rgba(235,230,215,.9)':'rgba(60,90,40,.9)';x.beginPath();x.arc(rnd()*w,R(128,175),R(.8,2.2),0,7);x.fill();}}});
const WOODMAP=mapWood(0),FOULMAP=mapWood(1);
const hullSet=(m,k)=>{if(k==='cu'){m.map=mapCu;m.metalnessMap=metCu;m.metalness=.9;m.roughness=.3;}else{m.map=k==='foul'?FOULMAP:WOODMAP;m.metalnessMap=null;m.metalness=.05;m.roughness=.5;}m.needsUpdate=true;m._k=k;};
hullSet(HM,'cu');hullSet(HM2,'foul');
// fleet: clones share HERO's (coppered) materials; enemy clone shares SH2's
const FLEET=[0,1,2,3].map(()=>{const c=HERO.clone(true);c.model=c.children[0];HG.add(c);return c;}),EN2=SH2.clone(true);EN2.model=EN2.children[0];HG.add(EN2);
// ---------------- hull raycasting in ship-local space (ship at identity)
const RC=new THREE.Raycaster();
HERO.position.set(0,0,0);HERO.rotation.set(0,0,0);SH2.position.set(0,0,0);SH2.rotation.set(0,0,0);HERO.updateMatrixWorld(true);SH2.updateMatrixWorld(true);
const HULLMESH=s=>{let r=null;const m=hullM(s);s.traverse(o=>{if(!r&&o.isMesh&&o.material===m)r=o;});return r;};
const HMESH=HULLMESH(HERO),HMESH2=HULLMESH(SH2);
const hit=(mesh,o,d)=>{RC.set(V3(...o),V3(...d).normalize());RC.far=60;const h=RC.intersectObject(mesh,false)[0];if(!h)return null;const n=h.face.normal.clone().transformDirection(mesh.matrixWorld);return{p:h.point.clone(),n};};
const KEEL=new THREE.Box3().setFromObject(HMESH).min.y;
// section walk: points every `step` metres round the +x (s=1) or -x side below y0, at length position z
const section=(mesh,z,s=1,step=.42,y0=-.05)=>{const P=[];for(let a=-89;a<=-2;a+=1){const f=a*PI/180,c=[0,-.6,z],o=[c[0]+s*14*Math.cos(f),c[1]+14*Math.sin(f),z];const h=hit(mesh,o,[c[0]-o[0],c[1]-o[1],0]);if(h&&h.p.y<y0)P.push(h);}
 const out=[];let acc=step/2;for(let i=1;i<P.length;i++){acc+=P[i].p.distanceTo(P[i-1].p);if(acc>=step){out.push(P[i]);acc=0;}}return out;};
// put a mesh flat on a hull point: x along the ship, z along the normal
const onHull=(m,h,off=.012,rot=0)=>{const n=h.n.clone().normalize(),a=V3(0,0,1).addScaledVector(n,-n.z).normalize(),b=V3().crossVectors(n,a);const M=new THREE.Matrix4().makeBasis(a,b,n);m.quaternion.setFromRotationMatrix(M);if(rot)m.rotateZ(rot);m.position.copy(h.p).addScaledVector(n,off);return m;};
const plateG=new THREE.BoxGeometry(.86,.38,.016);
// ---------------- cast
const CH={};for(const n of['hank','pip','jay','redbeard','grumble','val'])CH[n]=mkChar(n,scene);
const CHT={};for(const[n,c]of Object.entries(CH)){c.g.position.set(0,0,0);c.set('idle',0);c.g.updateMatrixWorld(true);CHT[n]=new THREE.Box3().setFromObject(c.g).max.y;c.g.visible=false;}
const hammer=G(null);add(hammer,new THREE.CylinderGeometry(.017,.02,.36,8),WD2,[0,.06,0]);add(hammer,new THREE.BoxGeometry(.06,.06,.15),GL(0x3a3d44,.4,.6),[0,.25,.02]);
const hammer2=hammer.clone(true);
const stamp=G(null);add(stamp,new THREE.CylinderGeometry(.03,.035,.14,10),GL(0x6a3a1e,.4),[0,.06,0]);add(stamp,new THREE.CylinderGeometry(.06,.06,.04,14),GL(0x8a1a1a,.4),[0,-.03,0]);
const sheets=G(null);for(let i=0;i<5;i++)add(sheets,new THREE.BoxGeometry(.8,.025,.36),i%2?CU:CUD,[0,i*.028,0]);
CH.hank.hold(hammer,'R');CH.val.hold(stamp,'R');CH.pip.hold(sheets,'C');
// ---------------- slip spot: hull height over the carpenter (HERO local)
const ySlip=QY+.55-KEEL;   // ship origin height on its keel blocks
const under=(x,z)=>{const h=hit(HMESH,[x,-12,z],[0,1,0]);return h?h.p.y:99;};
const HK=(()=>{const yG=QY-ySlip,zl=-5.6,r=Math.max(.3,(CH.hank.hatR||0)+.05);for(let x=1.6;x<5;x+=.05){let m=99;for(const dx of[-r,0,r])for(const dz of[-r,0,r])m=Math.min(m,under(x+dx,zl+dz));if(m-yG>=CHT.hank+.12)return{x,z:zl,yG,clear:m-yG};}return{x:4,z:zl,yG,clear:0};})();
// coppering: done plates aft of the carpenter, new plates pop over him
const OVH=G(KH);OVH.visible=false;
{const L=[];for(let z=HK.z-9.2;z<HK.z-.7;z+=.92)for(const s of[1,-1])for(const h of section(HMESH,z,s))L.push(h);
 const im=new THREE.InstancedMesh(plateG,CU,L.length),M=new THREE.Object3D();L.forEach((h,i)=>{onHull(M,h);M.updateMatrix();im.setMatrixAt(i,M.matrix);});im.castShadow=true;im.receiveShadow=true;OVH.add(im);}
const NEWP=[];{const S=section(HMESH,HK.z+.2,1).concat(section(HMESH,HK.z+1.12,1));S.sort((a,b)=>Math.hypot(a.p.x-HK.x+.5,a.p.z-HK.z)-Math.hypot(b.p.x-HK.x+.5,b.p.z-HK.z));
 S.slice(0,8).forEach(h=>{const m=add(OVH,plateG,CU);onHull(m,h);m.s0=m.scale.clone();NEWP.push(m);});}
// shores + keel blocks (only around the slip)
const SLIPX=G(HG);{const b=new Bld();const SHH=[[1,-12],[1,3],[1,10],[-1,-10],[-1,-2],[-1,7]].map(([s,z])=>[s,hit(HMESH,[s*12,-.7,z],[-s,0,0])]);HERO.position.set(SX,ySlip,SZ);HERO.rotation.set(0,PI/2,0);HERO.updateMatrixWorld(true);
 for(let z=-13;z<=13;z+=2.6)b.box(1.1,.55,1.6,WD,[SX+z,QY+.27,SZ]);
 for(const[s,h]of SHH){if(!h)continue;const p=KH.localToWorld(h.p.clone()),g=V3(p.x,QY,p.z+ (s>0?-2.6:2.6));const d=p.clone().sub(g),L=d.length();const m=add(SLIPX,new THREE.CylinderGeometry(.13,.15,L,8),WD2);m.position.copy(g).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());}
 for(let i=0;i<3;i++)b.box(.9,.025*6,.38,CU,[SX-10+i*1.1,QY+.08,SZ-9]);b.box(.9,.15,.38,CUD,[SX-10.5,QY+.23,SZ-9.4],[0,.3,0]);
 for(const[x,z]of[[SX+9,SZ-10],[SX+9.8,SZ-10.4],[SX-14,SZ+8]]){b.cyl(.32,.32,.9,GL(0x7a4a2a,.5),[x,QY+.45,z],null,14);b.cyl(.335,.335,.07,GL(0x2a2a2a,.4,.6),[x,QY+.25,z],null,14);}
 b.done(SLIPX,INK1);}
// shipworm plank on two trestles
const PLK=V3(SX-11,QY+.86,SZ-15),PLANK=G(HG,A3(PLK));
const holeTx=ctex(512,128,(x,w,h)=>{x.fillStyle='#b88a58';x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.strokeStyle=`rgba(110,70,35,${R(.15,.4)})`;x.lineWidth=R(1,3);x.beginPath();x.moveTo(0,R(0,h));x.bezierCurveTo(w*.3,R(0,h),w*.6,R(0,h),w,R(0,h));x.stroke();}
 for(let k=0;k<7;k++){let px=R(20,w-20),py=R(20,h-20);x.lineCap='round';for(let s=0;s<14;s++){const nx=px+R(-40,40),ny=cl(py+R(-14,14),12,h-12);x.strokeStyle='#e9d2a6';x.lineWidth=17;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();x.strokeStyle='#2a1708';x.lineWidth=12;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny;}}});
const endTx=ctex(256,64,(x,w,h)=>{x.fillStyle='#c89a64';x.fillRect(0,0,w,h);for(let r=8;r<200;r+=7){x.strokeStyle='rgba(120,75,35,.35)';x.lineWidth=1.5;x.beginPath();x.ellipse(w/2,h*2.6,r*1.6,r,0,0,7);x.stroke();}for(let i=0;i<16;i++){const cx=R(12,w-12),cy=R(10,h-10);x.fillStyle='#f0dcb0';x.beginPath();x.arc(cx,cy,7.5,0,7);x.fill();x.fillStyle='#1e1006';x.beginPath();x.arc(cx,cy,5.5,0,7);x.fill();}});
{const b=new Bld(),pw=LM(0xffffff,{map:rep(TX.wood,1,.3)});b.box(1.7,.12,.46,pw,[0,0,0]);for(const x of[-.55,.55]){b.box(.08,.75,.08,WD2,[x-.2,-.45,.0],[0,0,.25]);b.box(.08,.75,.08,WD2,[x+.2,-.45,0],[0,0,-.25]);b.box(.5,.06,.08,WD2,[x,-.12,0]);}b.done(PLANK,INK1);
 const sd=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.12),LM(0xffffff,{map:holeTx}));sd.position.set(0,0,.232);PLANK.add(sd);
 const en=new THREE.Mesh(new THREE.PlaneGeometry(.46,.12),LM(0xffffff,{map:endTx}));en.rotation.y=PI/2;en.position.set(.852,0,0);PLANK.add(en);}
const HOLES=[[-.5,.08],[-.2,-.1],[.12,.06],[.36,-.05],[-.68,-.12],[.6,.1],[.05,-.15],[-.35,.13]].map(([x,z],i)=>{const g=G(PLANK,[x,.062,z]);const r=add(g,new THREE.CircleGeometry(.034,18),LM(0xf0dcb0));r.rotation.x=-PI/2;const d=add(g,new THREE.CircleGeometry(.024,16),new THREE.MeshBasicMaterial({color:0x1a0d04}));d.rotation.x=-PI/2;d.position.y=.002;g.t0=13.3+i*.62;return g;});
// ---------------- cartoon shipworm (pale tube, dark shell "teeth", googly eyes)
function mkWorm(sc=1){const g=G(null),bm=GL(0xf3d9cc,.35,.02),N=10,seg=[];for(let i=0;i<N;i++){const s=add(g,new THREE.SphereGeometry(.03*(1-i*.045),12,8),bm);seg.push(s);}
 const hd=G(g),shm=GL(0x4a2e1a,.3,.1);add(hd,new THREE.SphereGeometry(.036,14,10),bm);const v1=G(hd,[.016,0,.026]),v2=G(hd,[-.016,0,.026]);add(v1,new THREE.SphereGeometry(.022,10,8),shm,[.004,0,.008]).scale.set(.55,1,1);add(v2,new THREE.SphereGeometry(.022,10,8),shm,[-.004,0,.008]).scale.set(.55,1,1);
 const eyes=[];for(const s of[-1,1]){const e=add(hd,new THREE.SphereGeometry(.014,10,8),LM(0xffffff),[s*.016,.03,.016]);add(e,new THREE.SphereGeometry(.007,8,6),new THREE.MeshBasicMaterial({color:0x111111}),[0,0,.011]);eyes.push(e);}
 g.scale.setScalar(sc);
 g.pose=(ext,t,o={})=>{g.updateWorldMatrix(true,false);const L=.34*ext,step=.032,wig=o.wig??1,bend=o.bend??1.6;const P=s=>{const b=bend*s;return V3(Math.sin(t*5-s*14)*.018*wig*Math.min(1,s*6),Math.sin(b)/bend*(bend?1:0)||s,(1-Math.cos(b))/(bend||1));};
  const H=P(L);hd.position.copy(H);const H2=P(Math.max(0,L-.02));hd.lookAt(g.localToWorld(H.clone().multiplyScalar(2).sub(H2)));hd.visible=ext>.04;
  v1.rotation.y=(o.chomp??0)*.7;v2.rotation.y=-(o.chomp??0)*.7;eyes.forEach(e=>e.scale.setScalar(o.sick?.7:1));
  seg.forEach((s,i)=>{const sp=L-(i+1)*step;s.visible=sp>-.005&&ext>.04;s.position.copy(P(Math.max(0,sp)));});};
 return g;}
const WORMS=[0,1,2].map(()=>{const w=mkWorm(1);PLANK.add(w);return w;});
const BIGW=mkWorm(2.2);KH.add(BIGW);BIGW.visible=false;
// ---------------- beach pose: bow up the beach, heeled toward -x (copper bottom of +x side faces the sky)
const BPITCH=Math.atan2(gB(BX,BZ+13)-gB(BX,BZ-13),26)*.9;
const placeB=(heel)=>{HERO.rotation.order='YXZ';HERO.rotation.set(-BPITCH,0,heel);HERO.position.set(BX,0,BZ);HERO.updateMatrixWorld(true);KH.rotation.set(0,0,0);KH.position.set(0,0,0);HERO.updateMatrixWorld(true);
 const p=HMESH.geometry.attributes.position,v=V3();let m=1e9;for(let i=0;i<p.count;i+=2){v.fromBufferAttribute(p,i).applyMatrix4(HMESH.matrixWorld);m=Math.min(m,v.y-gB(v.x,v.z));}return -m;};
const BY={};for(let i=0;i<=20;i++){const h=.44*i/20;BY[i]=placeB(h);}
HERO.rotation.order='XYZ';HERO.rotation.set(0,0,0);HERO.position.set(0,0,0);HERO.updateMatrixWorld(true);
const HEEL=.44,beachY=h=>{const f=cl(h/HEEL)*20,i=Math.floor(f),u=f-i;return lerp(BY[i],BY[Math.min(20,i+1)],u)-.06;};
// local hull spots on the +x side used on the beach (macro shots), at chest height when heeled
const SPOT=(()=>{const z=3.5;const S=section(HMESH,z,1,.3);return{film:S[Math.floor(S.length*.55)],nail:S[Math.floor(S.length*.35)],bolt:S[Math.floor(S.length*.25)],sweep:[-11,-7,-3,1,5,9].map(zz=>{const q=section(HMESH,zz,1,.5);return q[Math.floor(q.length*.5)];}).filter(Boolean)};})();
// film (poisonous sheen) patch, rusty nails + loose plate, golden bolts: all on HERO local
const filmM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},a:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;uniform float t,a;void main(){float b=sin(v.x*18.+v.y*9.+t*2.5)*.5+.5,c=sin(v.x*7.-v.y*14.-t*1.7)*.5+.5;vec3 col=mix(vec3(.2,.95,.6),vec3(.45,.6,1.),b);col=mix(col,vec3(.95,.9,.3),c*.35);float e=smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x)*smoothstep(0.,.2,v.y)*smoothstep(1.,.8,v.y);gl_FragColor=vec4(col,a*e*(.35+.3*b));}'});
const FILM=add(KH,new THREE.PlaneGeometry(1.6,1.1),filmM);onHull(FILM,SPOT.film,.03);FILM.visible=false;FILM.castShadow=false;
const NAIL=G(KH);NAIL.visible=false;
const NP=G(NAIL);onHull(NP,SPOT.nail,.0);
const npl=add(NP,new THREE.BoxGeometry(.86,.38,.016),CU,[0,0,.02]);const npwood=add(NP,new THREE.PlaneGeometry(.9,.42),LM(0x6c4a2c,{map:TX.wood}),[0,0,.011]);
const nailM=GL(0x44464c,.45,.6),NAILS=[];for(let i=0;i<10;i++){const x=-.38+(i%5)*.19,y=i<5?.15:-.15;const n=add(npl,new THREE.CylinderGeometry(.022,.022,.012,12),nailM.clone(),[x,y,.012]);n.rotation.x=PI/2;NAILS.push(n);}
const rustTx=ctex(32,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(150,60,20,.95)');g.addColorStop(1,'rgba(150,60,20,0)');x.fillStyle=g;x.fillRect(8,0,16,h);});
const STREAK=NAILS.map(n=>{const m=add(npl,new THREE.PlaneGeometry(.05,.22),new THREE.MeshBasicMaterial({map:rustTx,transparent:true,depthWrite:false}),[n.position.x,n.position.y-.11,.009]);m.castShadow=false;return m;});
const BOLT=G(KH);BOLT.visible=false;const BP=G(BOLT);onHull(BP,SPOT.bolt,0);add(BP,new THREE.BoxGeometry(.86,.38,.016),CU,[0,0,.02]);
const goldM=GL(0xf6c240,.16,.95),BOLTS=[];for(let i=0;i<8;i++){const x=-.33+(i%4)*.22,y=i<4?.12:-.12;const b=G(BP,[x,y,.03]);const hd=add(b,new THREE.SphereGeometry(.03,14,8,0,PI*2,0,PI/2),goldM);hd.rotation.x=PI/2;add(b,new THREE.CylinderGeometry(.012,.012,.12,8),goldM,[0,0,-.06]).rotation.x=PI/2;BOLTS.push(b);}
// glint sprites for the clean-copper reveal
const GLINT=SPOT.sweep.map(h=>{const s=glow(KH,A3(h.p.clone().addScaledVector(h.n,.15)),0xfff2c8,1.6,0);s.visible=false;return s;});
// ---------------- fouled ship: weed beard + barnacles (SH2 local, on K2)
const WEED=[];{const wm=[LM(0x3f7a2a,{side:THREE.DoubleSide}),LM(0x5a9a34,{side:THREE.DoubleSide}),LM(0x2f5a26,{side:THREE.DoubleSide})];
 for(const s of[1,-1])for(let z=-13;z<=13;z+=.22){const h=hit(HMESH2,[s*12,R(-.02,.12),z],[-s,0,0]);if(!h)continue;const L=R(.45,1.25),pv=G(K2);onHull(pv,h,.03);const m=add(pv,new THREE.PlaneGeometry(R(.06,.12),L).translate(0,-L/2+.12,0),wm[Math.floor(R(0,3))]);m.castShadow=false;pv.ph=R(0,6);WEED.push(pv);}
 const bl=[];for(const s of[1,-1])for(let i=0;i<220;i++){const z=R(-13,13),y=R(-.25,.45);const h=hit(HMESH2,[s*12,y,z],[-s,0,0]);if(h)bl.push(h);}
 const im=new THREE.InstancedMesh(new THREE.ConeGeometry(.055,.07,8).rotateX(PI/2).translate(0,0,.03),GL(0xe8e2d2,.5),bl.length),M=new THREE.Object3D();bl.forEach((h,i)=>{onHull(M,h,.0);M.scale.setScalar(R(.6,1.4));M.updateMatrix();im.setMatrixAt(i,M.matrix);});K2.add(im);}
// ---------------- desk on the quay: coins, ledger, chalkboard (label 1)
const DX=-10,DZ=5.4,DESK=G(HG,[DX,QY+.12,DZ]);
{const b=new Bld(),tp=GL(0x7a4424,.35),lg=GL(0x5a3018,.4);b.box(1.9,.08,.85,tp,[0,.8,0]);for(const x of[-.85,.85])for(const z of[-.35,.35])b.box(.07,.8,.07,lg,[x,.4,z]);b.box(.42,.05,.32,LM(0x7a2a1e),[.45,.865,.05]);b.box(.4,.03,.3,LM(0xf4ead2),[.45,.89,.05]);b.done(DESK,INK1);
 const cb=ctex(512,384,(x,w,h)=>{x.fillStyle='#2f4a3a';x.fillRect(0,0,w,h);x.strokeStyle='#8a5a2a';x.lineWidth=26;x.strokeRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<40;i++)x.fillRect(R(20,w-20),R(20,h-20),R(20,90),2);
  x.fillStyle='#f6f2e6';x.textAlign='center';x.textBaseline='middle';x.font='900 112px Mont';x.fillText('COPPER',w/2,h*.36);x.fillStyle='#ffd24a';x.font='900 124px Mont';x.fillText('£££££',w/2,h*.72);});
 const E=G(DESK,[-1.25,0,-.75]);E.rotation.y=.3;const eb=new Bld();for(const s of[-1,1]){eb.box(.06,1.9,.06,lg,[s*.6,.95,.12],[-.12,0,0]);}eb.box(.06,1.7,.06,lg,[0,.85,-.35],[.3,0,0]);eb.done(E,INK1);
 const bd=add(E,new THREE.BoxGeometry(1.25,.94,.04),LM(0xffffff,{map:cb}),[0,1.32,.2]);bd.rotation.x=-.12;}
const coinG=new THREE.CylinderGeometry(.045,.045,.012,16),coinM=GL(0xf2c84b,.22,.92);
const PILE=new THREE.InstancedMesh(coinG,coinM,140);{const M=new THREE.Object3D();for(let i=0;i<140;i++){const a=R(0,6.3),r=Math.sqrt(rnd())*.32,hh=.16*(1-r/.32)+R(0,.02);M.position.set(-.35+Math.cos(a)*r,.85+hh*rnd()*.9+.006,Math.sin(a)*r*.7);M.rotation.set(R(-.4,.4),R(0,3),R(-.4,.4));M.updateMatrix();PILE.setMatrixAt(i,M.matrix);}DESK.add(PILE);PILE.castShadow=true;}
const FALLC=[0,1,2,3,4,5,6].map(i=>{const m=add(DESK,coinG,coinM);m.u=[R(-.15,.15),R(-.1,.1),R(0,6)];return m;});
// ---------------- ALARM nameboard on the stern (label 2)
{const nb=ctex(512,96,(x,w,h)=>{x.fillStyle='#1f3a66';x.fillRect(0,0,w,h);x.strokeStyle='#f2c84b';x.lineWidth=8;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#ffd65a';x.textAlign='center';x.textBaseline='middle';x.font='900 70px Mont';x.fillText('A L A R M',w/2,h/2+3);});
 const m=add(KH,new THREE.PlaneGeometry(3.4,.64),LM(0xffffff,{map:nb}),[0,1.6+.42,-14.68]);m.rotation.y=PI;}
// ---------------- underwater kit
const UW=G(scene);UW.visible=false;
{const sp=new THREE.Mesh(new THREE.SphereGeometry(150,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 c=mix(vec3(.02,.2,.32),vec3(.25,.75,.85),smoothstep(-.6,.9,d.y));gl_FragColor=vec4(c,1.);}'}));sp.renderOrder=-6;sp.frustumCulled=false;UW.add(sp);UW.sp=sp;
 const surf=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying vec3 w;uniform float t;void main(){float a=sin(w.x*1.7+t*1.3)*sin(w.z*1.9-t*1.1)+sin((w.x+w.z)*3.1+t*2.);float c=smoothstep(.6,1.6,a);gl_FragColor=vec4(mix(vec3(.45,.85,.9),vec3(.95,1.,.95),c),.82);}'}));
 surf.rotation.x=-PI/2;UW.add(surf);UW.surf=surf;
 const rayT=ctex(64,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,230,.55)');g.addColorStop(1,'rgba(255,255,230,0)');x.fillStyle=g;x.fillRect(0,0,w,h);const g2=x.createLinearGradient(0,0,w,0);g2.addColorStop(0,'rgba(0,0,0,1)');g2.addColorStop(.5,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=g2;x.fillRect(0,0,w,h);});
 UW.rays=[0,1,2,3,4].map(i=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.6,14),new THREE.MeshBasicMaterial({map:rayT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:.5}));m.u=R(0,6);UW.add(m);return m;});
 UW.bub=Array.from({length:40},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTx,color:0xeaffff,transparent:true,depthWrite:false,opacity:.7}));s.u=[rnd(),rnd(),rnd()];UW.add(s);return s;});}
// ---------------- smoke puffs (cannon), bow foam, wake, ropes, rust flakes, sparkles
const spr=(n,map,o={})=>Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,...o}));s.visible=false;scene.add(s);return s;});
const PUFF=spr(90,puffTx,{color:0xf2f2f4}),FLASH=spr(16,dotTx,{color:0xffb040,blending:THREE.AdditiveBlending,fog:false}),FOAM=spr(30,puffTx,{color:0xffffff}),FLAKE=spr(40,dotTx,{color:0x9a3a14}),SPK=spr(24,dotTx,{color:0xfff0b0,blending:THREE.AdditiveBlending});
const ROPES=[0,1,2].map(()=>{const m=add(scene,new THREE.CylinderGeometry(.03,.03,1,6),LM(0xc8a874));m.visible=false;return m;});
const rope=(m,a,b)=>{const d=V3(...b).sub(V3(...a)),L=d.length();m.visible=true;m.position.set(...a).addScaledVector(d,.5);m.scale.set(1,L,1);m.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());};
const wakeT=ctex(64,256,(x,w,h)=>{for(let i=0;i<256;i++){const v=i/256;x.fillStyle=`rgba(255,255,255,${(1-v)*.55})`;const off=v*28;x.fillRect(32-off-3,i,5,1);x.fillRect(32+off-2,i,5,1);if(i<70){x.fillStyle=`rgba(255,255,255,${(1-v*3.6)*.45})`;x.fillRect(26,i,12,1);}}});
const WAKE=new THREE.Mesh(new THREE.PlaneGeometry(18,46),new THREE.MeshBasicMaterial({map:wakeT,transparent:true,depthWrite:false}));WAKE.rotation.x=-PI/2;WAKE.renderOrder=3;WAKE.visible=false;scene.add(WAKE);
// ---------------- moods: harbour morning and a golden sunset
const DAYL=HS.info.mood,SKYU=HS.sky.u,DAYS={};for(const k of['top','mid','hor','sc','cc','cs'])DAYS[k]=SKYU[k].value.clone();const DAYSD=SKYU.sd.value.clone(),DAYGL=SKYU.gl.value;
const WU=WATERS.map(m=>({m,deep:m.uniforms.deep.value.clone(),shal:m.uniforms.shal.value.clone(),sky:m.uniforms.sky.value.clone()}));
const EVEL={sun:0xffb36a,si:2.75,sd:[-.85,.2,.5],h:1.25,hc:0xf0c4d8,hg:0xb07a52,fog:0xf4b98c,fn:70,ff:520,tint:[1.06,.97,.9],ink:.9,rays:.3};
const EVES={top:0x4f4fa2,mid:0xef8c6c,hor:0xffd07c,sc:0xffb456,cc:0xffd2b8,cs:0xa06a8e};
function mood(e){look(e?EVEL:DAYL);for(const k in DAYS)SKYU[k].value.copy(e?hx(EVES[k]):DAYS[k]);SKYU.sd.value.copy(e?V3(...EVEL.sd).normalize():DAYSD);SKYU.gl.value=e?1.1:DAYGL;
 WU.forEach(w=>{w.m.uniforms.deep.value.copy(e?hx(0x1d3f66):w.deep);w.m.uniforms.shal.value.copy(e?hx(0x3f7f96):w.shal);w.m.uniforms.sky.value.copy(e?hx(0xffc28e):w.sky);});}
// ---------------- helpers per frame
let SHK=0,CAPY=62;
function CAM(p,l,fov=44,blur=15,foc){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=foc??Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=blur;camera.updateProjectionMatrix();camera.updateMatrixWorld();}
const place=(s,x,y,z,yaw=0,o={})=>{s.visible=true;s.rotation.order='YXZ';s.rotation.set(o.pitch||0,yaw,o.heel||0);s.position.set(x,y,z);};
const LW=(s,p)=>{s.updateMatrixWorld(true);return A3(s.model.children[0].localToWorld(V3(...p)));};
const rockC=(s,t,ph)=>{s.rotation.z=(s.rotation.z||0)+.015*Math.sin(t*.7+ph);s.rotation.x=.008*Math.sin(t*.5+ph);s.position.y+=.06*Math.sin(t*.8+ph);};
const still=s=>{const k=s.model.children[0];k.rotation.set(0,0,0);k.position.set(0,0,0);};
// character beats: [[t0, face, act, opts], ...]
function BT(c,t,x,y,z,yaw,L,o={}){c.g.visible=true;c.g.position.set(x,y,z);c.g.rotation.set(0,yaw,0);let b=L[0];for(const q of L)if(t>=q[0])b=q;const op={...(o.so||{}),...(b[3]||{})};const lk=op.look||o.look;c.face(b[1],{blink:true,look:lk});c.set(b[2],t,{...op,look:lk});c.g.updateMatrixWorld(true);}
const yawTo=(x,z,p)=>Math.atan2(p[0]-x,p[2]-z);
const camP=()=>A3(camera.position);
// cannon: [time, ship group, local port]
const ports=(s,side)=>[-8,-4,0,4,8].map(z=>[s,[side*4.15,1.0,z]]);
function cannons(t,list){let pi=0,fi=0;for(const[tf,s,lp,dir]of list){const a=t-tf;if(a<0||a>3.2)continue;const w=LW(s,lp),d=dir||[0,0,1];if(a<.14&&fi<FLASH.length){const f=FLASH[fi++];f.visible=true;f.position.set(...w);const q=2.2*(1-a/.14)+.6;f.scale.set(q,q,1);f.material.opacity=1;}
 for(let j=0;j<4&&pi<PUFF.length;j++){const s2=PUFF[pi++],e=1-Math.exp(-a*2.2),k2=j*.37;s2.visible=true;s2.position.set(w[0]+d[0]*e*(2.2+j*.8)+Math.sin(j*2.1)*.6*e,w[1]+e*(.4+j*.35)+a*.25,w[2]+d[2]*e*(2.2+j*.8)+Math.cos(j*1.7)*.6*e);const q=(1+e*3.4)*(.8+k2);s2.scale.set(q,q,1);s2.material.rotation=j+a*.3;s2.material.opacity=Math.min(1,a*12)*Math.pow(1-a/3.2,1.4)*.92;}}}
function foam(t,s,sp=1){let i=0;for(let j=0;j<FOAM.length;j++){const f=FOAM[i++],a=fr(t*1.3*sp+j/FOAM.length),side=j%2?1:-1;const w=LW(s,[side*(2.2+a*3.2),.05,13.5-a*16]);f.visible=true;f.position.set(w[0],SEA+.12,w[2]);const q=.8+a*2.2;f.scale.set(q,q*.55,1);f.material.opacity=(1-a)*.85;}}
function wake(s){WAKE.visible=true;const w=LW(s,[0,.04,-38]);WAKE.position.set(w[0],SEA+.05,w[2]);WAKE.rotation.set(-PI/2,0,s.rotation.y+PI);}
// ---------------- SHOTS
const NEWT=i=>.12+i*.52;   // carpenter's strike times in the hook
const hookHigh=t=>{const p=fr((t-.12)/.52);return p<.72?lerp(.95,.45,ez(p/.72)):lerp(.45,.95,Math.pow((p-.72)/.28,2));};
const SH=[
// 1 hook: copper sheets nailed under the hull on the slip
[0,(t,u)=>{place(HERO,SX,ySlip,SZ,PI/2);still(HERO);OVH.visible=true;
  NEWP.forEach((m,i)=>{const a=pop(t,NEWT(i)+.06,.22);m.visible=a>0;m.scale.copy(m.s0).multiplyScalar(Math.max(a,.001));});
  const hw=LW(HERO,[HK.x,HK.yG,HK.z]);const cp=mix3([hw[0]-3.9,QY+.55,hw[2]-5.2],[hw[0]-2.3,QY+.7,hw[2]-4.6],ez(u)),lk=[hw[0]-.6,QY+2.0,hw[2]+.6];CAM(cp,lk,50,14);
  BT(CH.hank,t,hw[0],QY,hw[2],-PI*.62,[[0,'determined','hold'],[1.9,'happy','hold'],[3.3,'laugh','hold']],{so:{side:'R',high:hookHigh(t)},look:LW(HERO,[HK.x-.4,HK.yG+2.4,HK.z])});
  const pz=lerp(hw[0]-3.0,hw[0]-1.6,k(t,0,2.6));BT(CH.pip,t,pz,QY,hw[2]+.2,PI/2,[[0,'happy','walk+carry',{speed:1}],[2.6,'smug','carry']],{look:cp});SHK=.006*Math.max(0,1-fr((t-.12)/.52)*5);}],
// 2 underwater: dip below the waterline to the copper
[4.4,(t,u)=>{place(HERO,0,SEA,-85,PI/2);HERO.tick(t);const a=ez(u);const cp=[lerp(-9,-3.5,a),SEA+lerp(.9,-2.6,ez(cl(u*1.35))),lerp(-97.5,-91.2,a)];CAM(cp,[lerp(-6,-2,a),SEA+lerp(-.6,-1.6,a),-86.5],50,11,Math.max(3,Math.hypot(cp[2]+86.5,cp[0]+4)));}],
// 3 copper cost a fortune / on purpose / why hide a fortune
[6.6,(t,u)=>{place(HERO,0,SEA,-85,PI/2);HERO.tick(t);const D=[DX,QY+.12,DZ];
  FALLC.forEach((m,i)=>{const t0=6.7+i*.13,a=t-t0;m.visible=a>-.4;const y=Math.max(.9,2.2-4.9*Math.max(0,a)*Math.max(0,a)-.6*Math.min(0,a));m.position.set(-.35+m.u[0],y,m.u[1]);m.rotation.set(t*7+m.u[2],0,t*5);if(y<=.9)m.rotation.set(.05,m.u[2],0);});
  const a=ez(k(t,6.6,12.9));const cp=mix3([DX-.5,QY+2.0,DZ+5.4],[DX+.4,QY+2.4,DZ+6.9],a);CAM(cp,mix3([DX-.35,QY+1.4,DZ-.4],[DX+.05,QY+1.5,DZ-1.2],a),50,t<10.4?15:12,t<10.4?Math.hypot(cp[2]-DZ+.5,cp[1]-QY-1.3):8.5);
  BT(CH.grumble,t,DX-.25,QY+.12,DZ-.85,.15,[[6.6,'shocked','talk',{intensity:1.2}],[8.4,'angry','point',{target:[DX-1.2,QY+1.6,DZ-.6]}],[10.4,'confused','talk',{intensity:.8}]],{look:cp});
  BT(CH.redbeard,t,DX+1.2,QY+.12,DZ+.1,t<8.73||t>10.6?-.35:.9,[[6.6,'smug','idle'],[8.73,'happy','point',{target:[0,SEA+.5,-85]}],[10.6,'think','talk']],{look:t<8.7?[DX-.3,QY+1.6,DZ-.7]:t<10.6?[0,SEA+1,-85]:cp});}],
// 4 the enemy was a worm: shipworms bore the plank
[12.9,(t,u)=>{place(HERO,SX,ySlip,SZ,PI/2);still(HERO);OVH.visible=true;NEWP.forEach(m=>{m.visible=true;m.scale.copy(m.s0);});PLANK.visible=true;
  HOLES.forEach(g=>{const a=pop(t,g.t0,.2);g.visible=a>0;g.scale.setScalar(Math.max(.001,a));});
  const W=[[0,-.2,-.1,14.0,18.9],[1,.36,-.05,15.25,18.9],[2,-.5,.08,13.35,18.9]];W.forEach(([i,x,z,a0,a1])=>{const w=WORMS[i],e=k(t,a0,a0+.7)*(1-k(t,a1-.5,a1));w.visible=e>0;w.position.set(x,.062,z);w.rotation.y=i*1.9;w.pose(e,t+i,{chomp:Math.max(0,Math.sin(t*9+i)),bend:1.4+i*.3});});
  const p=PLK,a=ez(u);const cp=t<16.2?mix3([p.x-.55,p.y+.42,p.z+.7],[p.x+.1,p.y+.32,p.z+.62],ez(k(t,12.9,16.2))):mix3([p.x+.45,p.y+.18,p.z+.6],[p.x+1.25,p.y+.12,p.z+.3],ez(k(t,16.2,19)));
  const lk=t<16.2?[p.x-.12,p.y+.1,p.z]:mix3([p.x+.3,p.y+.06,p.z+.1],[p.x+.84,p.y,p.z],ez(k(t,16.2,19)));CAM(cp,lk,42,24);
  for(let i=0;i<10;i++){const s=SPK[i],h=HOLES[i%8],a2=t-h.t0;if(a2<0||a2>.6){continue;}const wp=PLANK.localToWorld(V3(h.position.x+Math.sin(i*3)*.1*a2,.08+1.2*a2-3*a2*a2,h.position.z+Math.cos(i*5)*.1*a2));s.visible=true;s.material.color.setHex(0xc89a5a);s.material.blending=THREE.NormalBlending;s.position.copy(wp);s.scale.setScalar(.025);s.material.opacity=1-a2/.6;}}],
// 5 weed and barnacles slow the ships
[19.0,(t,u)=>{const x=60+.5*(t-19);place(SH2,x,SEA,-100,PI/2);SH2.tick(t);WEED.forEach(w=>{w.visible=true;w.rotation.z=.25*Math.sin(t*1.6+w.ph);});
  const a=ez(u);const cp=[x+lerp(-6,-1,a),SEA+lerp(.9,1.2,a),-100-lerp(10.5,9.5,a)];CAM(cp,[x+lerp(-3,2,a),SEA+1.9,-104.2],52,14,Math.hypot(cp[2]+104.2,cp[0]-x-lerp(-3,2,a)));
  const jw=LW(SH2,[3.1,1.62,1.5]);BT(CH.jay,t,jw[0],jw[1],jw[2],PI,[[19,'tired','idle',{}],[20.4,'sad','talk',{}]],{look:cp});SHK=0;}],
// 6 1761: the frigate Alarm, coppered, sails out
[21.7,(t,u)=>{const x=-20+2.8*(t-21.7);place(HERO,x,SEA,-85,PI/2);HERO.tick(t);wake(HERO);foam(t,HERO,.6);
  const a=ez(k(t,21.7,24.4)),b=ez(k(t,24.4,27.9));const st=LW(HERO,[0,1.9,-14.7]);
  const cp=[lerp(x-25.5,x-27,a)+b*(-14),lerp(SEA+2.1,SEA+3.2,a)+b*13,lerp(-81.6,-83.6,a)+b*24];const lk=mix3([st[0],st[1]+.2,st[2]],[x+2,SEA+6,-85],b);CAM(cp,lk,lerp(40,48,b),lerp(14,8,b),Math.hypot(cp[0]-lk[0],cp[1]-lk[1],cp[2]-lk[2]));
  const rw=LW(HERO,[1.1,1.6+1.92,-12.9]);BT(CH.redbeard,t,rw[0],rw[1],rw[2],-PI/2,[[21.7,'happy','wave'],[23.4,'smug','point',{target:[x+30,SEA+3,-85]}],[25,'happy','cheer']],{look:camP()});}],
// 7 hauled onto a beach: crew heave on mast ropes, the ship heels
[27.9,(t,u)=>{const h=HEEL*ez(k(t,27.9,29.9));place(HERO,BX,beachY(h),BZ,0,{pitch:-BPITCH,heel:h});still(HERO);HERO.tick(t);still(HERO);
  const C3=[[CH.hank,-30.2,-28.6],[CH.jay,-31.4,-30.0],[CH.pip,-32.6,-31.4]];const mt=[LW(HERO,[0,1.6+18.5,8]),LW(HERO,[0,1.6+22,0]),LW(HERO,[0,1.6+16,-8])];
  C3.forEach(([c,dx,z],i)=>{const x=BX+dx-.55*(t-27.9);BT(c,t,x,gB(x,z),z,-PI/2-.25,[[27.9,'determined','walk+hold',{speed:.55}],[29.2,i?'angry':'determined','walk+hold',{speed:.55}]],{so:{side:'R',high:.85,ground:gB},look:camP()});rope(ROPES[i],A3(c.handPos('R')),mt[i]);});
  const a=ez(u);const cp=[BX-43+a*1.2,gB(BX-43,-22)+1.6,lerp(-21.6,-22.8,a)],lk=[BX-29,gB(BX-29,-32)+2.6,-32];CAM(cp,lk,52,10,13);}],
// 8 the wood was clean: copper shining, crew amazed
[30.1,(t,u)=>{place(HERO,BX,beachY(HEEL),BZ,0,{pitch:-BPITCH,heel:HEEL});still(HERO);HERO.tick(t);still(HERO);
  GLINT.forEach((g,i)=>{const a=t-30.3-i*.13;g.visible=a>0&&a<.9;g.material.opacity=Math.sin(cl(a/.9)*PI)*.95;g.scale.setScalar(1.2+2.2*Math.sin(cl(a/.9)*PI));});
  const a=ez(u);const cp=[BX+lerp(13.5,12,a),gB(BX+13,BZ+11)+lerp(1.5,1.2,a),BZ+lerp(13,9.5,a)],lk=[BX+4,gB(BX+4,BZ+5)+2.2,BZ+3.5];CAM(cp,lk,52,12,Math.hypot(cp[0]-BX-7,cp[2]-BZ-7));
  const hl=LW(HERO,[3.6,-1.4,3]);
  const P3=[[CH.redbeard,6.7,7.7,[[30.1,'shocked','idle'],[31.33,'happy','point',{target:hl}],[32.2,'laugh','cheer']]],[CH.pip,6.0,6.9,[[30.1,'shocked','idle'],[31.6,'love','cheer']]],[CH.hank,8.6,6.4,[[30.1,'shocked','idle'],[31.0,'happy','talk'],[32.4,'laugh','point',{target:hl}]]]];
  P3.forEach(([c,dx,dz,L])=>{const x=BX+dx,z=BZ+dz;BT(c,t,x,gB(x,z),z,yawTo(x,z,cp)-.55,L,{so:{ground:gB},look:t<31.2?hl:camP()});});}],
// 9 a poisonous film nothing could hold on to: a worm slides off the copper
[33.2,(t,u)=>{place(HERO,BX,beachY(HEEL),BZ,0,{pitch:-BPITCH,heel:HEEL});still(HERO);HERO.tick(t);still(HERO);FILM.visible=true;filmM.uniforms.t.value=t;filmM.uniforms.a.value=.55*k(t,33.4,34.4);
  const F=SPOT.film,n=F.n,dn=V3(0,-2,F.p.z).sub(F.p);dn.addScaledVector(n,-dn.dot(n)).normalize();HERO.updateMatrixWorld(true);
  const s=k(t,34.9,36.6)*1.25;BIGW.visible=true;BIGW.position.copy(F.p).addScaledVector(n,.03).addScaledVector(V3(0,0,1),-.25).addScaledVector(dn,s);BIGW.quaternion.setFromUnitVectors(V3(0,1,0),n);
  BIGW.pose(t<34.9?k(t,33.3,34.1):1-.4*k(t,34.9,36),t,{chomp:t<34.6?Math.max(0,Math.sin(t*10)):0,sick:t>34.6,wig:t>34.9?2.5:1,bend:t>34.9?-1:1.5});
  const fw=LW(HERO,A3(F.p.clone().addScaledVector(n,.15))),fn=V3(...LW(HERO,A3(F.p.clone().addScaledVector(n,1.15)))).sub(V3(...fw));
  const a=ez(u);const cp=[fw[0]+fn.x*lerp(2.6,2.0,a)+lerp(.5,-.3,a),fw[1]+fn.y*lerp(2.6,2.0,a)+.15,fw[2]+fn.z*lerp(2.6,2.0,a)+lerp(.7,.4,a)];CAM(cp,[fw[0],fw[1]-.25,fw[2]-.05],44,9,Math.hypot(cp[0]-fw[0],cp[1]-fw[1],cp[2]-fw[2]));}],
// 10 the catch: the copper eats the iron nails
[37.1,(t,u)=>{place(HERO,BX,beachY(HEEL),BZ,0,{pitch:-BPITCH,heel:HEEL});still(HERO);HERO.tick(t);still(HERO);NAIL.visible=true;
  const r=k(t,37.6,40.2);NAILS.forEach((n,i)=>{n.material.color.setRGB(lerp(.27,.62,r),lerp(.27,.24,r),lerp(.3,.1,r));const c=k(t,39.6+i*.09,40.6+i*.09);n.scale.set(1-c*.75,1,1-c*.75);});STREAK.forEach((m,i)=>{m.material.opacity=k(t,37.9+i*.12,39.8);m.scale.y=Math.max(.001,k(t,37.9+i*.12,40.2));});
  const pe=k(t,40.6,41.9),dr=k(t,42.15,42.6);npl.rotation.x=-pe*.35-dr*1.2;npl.position.set(0,-dr*1.1,.02+pe*.06+dr*.4);npl.visible=dr<.98;
  const nw=LW(HERO,A3(SPOT.nail.p.clone().addScaledVector(SPOT.nail.n,.05))),nn=V3(...LW(HERO,A3(SPOT.nail.p.clone().addScaledVector(SPOT.nail.n,1.05)))).sub(V3(...nw));
  for(let i=0;i<FLAKE.length;i++){const f=FLAKE[i],a2=fr(t*.6+i/FLAKE.length),n=NAILS[i%10];if(t<39.6){continue;}const wp=npl.localToWorld(n.position.clone());f.visible=true;f.position.set(wp.x+Math.sin(i)*.05*a2,wp.y-a2*1.2,wp.z+Math.cos(i*2)*.05*a2);f.scale.setScalar(.03);f.material.opacity=1-a2;}
  const b=ez(k(t,41.4,43.4));const c0=[nw[0]+nn.x*.7+.2,nw[1]+nn.y*.7+.1,nw[2]+nn.z*.7+.25],c1=[BX+12.5,gB(BX+12,BZ+13)+1.6,BZ+13.5];const cp=mix3(c0,c1,b),lk=mix3(nw,[BX+5.2,gB(BX+5,BZ+7)+1.5,BZ+6.4],b);CAM(cp,lk,lerp(44,52,b),lerp(22,13,b),Math.hypot(cp[0]-lk[0],cp[1]-lk[1],cp[2]-lk[2]));
  if(t>41.2){for(const[c,dx,dz,L]of[[CH.hank,5.0,7.4,[[41.2,'scared','idle'],[42.2,'shocked','talk']]],[CH.redbeard,6.9,5.9,[[41.2,'sad','talk'],[42.25,'scared','idle']]]]){const x=BX+dx,z=BZ+dz;BT(c,t,x,gB(x,z),z,yawTo(x,z,cp)-.6,L,{so:{ground:gB},look:t<42.2?nw:camP()});}}
  SHK=t>42.2?.03*Math.exp(-(t-42.2)*3):0;}],
// 11 then war came: cannon smoke out on the harbour, the captain points
[43.5,(t,u)=>{place(HERO,2,SEA,-85,PI/2);HERO.tick(t);[[FLEET[0],-24,-97],[FLEET[1],28,-103],[FLEET[2],-50,-110]].forEach(([s,x,z],i)=>{place(s,x,SEA,z,PI/2);rockC(s,t,i);});
  const L=[];[[HERO,44.0],[FLEET[0],44.5],[FLEET[1],45.1],[HERO,45.8],[FLEET[2],46.2]].forEach(([s,t0])=>ports(s,-1).forEach(([q,lp],j)=>L.push([t0+j*.07,q,lp,[0,0,1]])));cannons(t,L);
  const a=ez(u);const cp=[lerp(22.8,21.6,a),QY+lerp(1.3,1.6,a),lerp(-37.2,-38.4,a)];CAM(cp,[lerp(18.6,17,a),QY+1.75,-44],44,12,6.2);
  BT(CH.redbeard,t,19.1,QY,-41.8,yawTo(19.1,-41.8,cp)-.3,[[43.5,'shocked','idle'],[44.4,'determined','point',{target:[-5,SEA+3,-90],side:'L'}],[45.9,'angry','fight']],{look:t<45.9&&t>44.4?[-5,SEA+3,-90]:cp});}],
// 12 the fleet coppered: hundreds of ships
[46.9,(t,u)=>{const v=2.2*(t-46.9),S=[[HERO,-10,-88],[FLEET[0],-36,-100],[FLEET[1],16,-104],[FLEET[2],-60,-114],[FLEET[3],-4,-122],[SH2,-30,-136],[EN2,26,-140]];
  S.forEach(([s,x,z],i)=>{place(s,x+v,SEA,z,PI/2);if(s===HERO||s===SH2)s.tick(t);else rockC(s,t,i);});
  const a=ez(u);const cp=[lerp(-40,-24,a),lerp(9,30,a),lerp(-40,-36,a)];CAM(cp,[lerp(-14,-4,a),SEA+3,-108],48,6,Math.hypot(cp[0]+10,cp[1],cp[2]+108));}],
// 13 clean hulls meant faster ships: tracking the bow wave
[52.6,(t,u)=>{const x=-10+7.5*(t-52.6);place(HERO,x,SEA,-85,PI/2);HERO.tick(t);wake(HERO);foam(t,HERO,1.6);
  const a=ez(u);const cp=[x+lerp(8,15,a),SEA+lerp(1.1,1.6,a),-85-lerp(10.5,9,a)];CAM(cp,[x+lerp(10,14.5,a),SEA+.6,-89],46,14,Math.hypot(cp[2]+89,cp[0]-x-12));SHK=.006;}],
// 14 1782, Battle of the Saintes (sunset): coppered ship races past the smoking enemy
[55.3,(t,u)=>{const x=-30+6.5*(t-55.3);place(HERO,x,SEA,-88,PI/2);HERO.tick(t);wake(HERO);foam(t,HERO,1.4);place(SH2,30-2*(t-55.3),SEA,-120,-PI/2);SH2.tick(t);place(EN2,-10-2*(t-55.3),SEA,-128,-PI/2);rockC(EN2,t,2);
  const L=[];[[SH2,55.6],[HERO,56.3],[EN2,56.9],[HERO,57.6],[SH2,58.3]].forEach(([s,t0])=>ports(s,1).forEach(([q,lp],j)=>L.push([t0+j*.06,q,lp,s===HERO?[0,0,-1]:[0,0,1]])));cannons(t,L);
  const a=ez(u);const cp=[x+lerp(-14,4,a),SEA+lerp(2.4,3.4,a),-69];CAM(cp,[x+lerp(-2,8,a),SEA+5,-96],46,9,Math.hypot(cp[2]+88,cp[0]-x));
  for(const[c,lx,lz,L]of[[CH.pip,2.4,4,[[55.3,'scared','idle'],[57.9,'laugh','cheer']]],[CH.jay,2.6,-1,[[55.3,'determined','point',{target:[0,SEA+3,-125]}],[57.9,'happy','cheer']]]]){const w=LW(HERO,[-lx,1.62,lz]);BT(c,t,w[0],w[1],w[2],0,L,{look:camP()});}}],
// 15 the nails got fixed too: golden copper-zinc bolts
[59.6,(t,u)=>{place(HERO,BX,beachY(HEEL),BZ,0,{pitch:-BPITCH,heel:HEEL});still(HERO);HERO.tick(t);still(HERO);BOLT.visible=true;
  const bt=i=>59.75+i*.38;BOLTS.forEach((b,i)=>{const a=pop(t,bt(i),.2),s=k(t,bt(i)+.18,bt(i)+.3);b.visible=a>0;b.scale.setScalar(Math.max(.001,a));b.position.z=.03+.09*(1-s)-.02*s;});
  const bw=LW(HERO,A3(SPOT.bolt.p.clone().addScaledVector(SPOT.bolt.n,.02))),bn=V3(...LW(HERO,A3(SPOT.bolt.p.clone().addScaledVector(SPOT.bolt.n,1)))).sub(V3(...bw));
  const hx=bw[0]+bn.x*.62,hz=bw[2]+bn.z*.62,hy=gB(hx,hz);const ph=fr((t-59.75)/.38);
  const a=ez(u),sd=V3(-bn.z,0,bn.x).normalize();const cp=[bw[0]+bn.x*lerp(1.6,1.3,a)+sd.x*lerp(4.0,3.5,a),hy+1.35,bw[2]+bn.z*lerp(1.6,1.3,a)+sd.z*lerp(4.0,3.5,a)];CAM(cp,[lerp(bw[0],hx,.5),hy+1.0,lerp(bw[2],hz,.5)],50,12);
  BT(CH.hank,t,hx,hy,hz,yawTo(hx,hz,mix3(bw,cp,.5)),[[59.6,'determined','hold'],[61.1,'happy','hold'],[62.3,'laugh','hold']],{so:{side:'R',high:ph<.7?lerp(.62,.25,ez(ph/.7)):lerp(.25,.62,(ph-.7)/.3),ground:gB},look:t>62.3?camP():[hx-bn.x*3,hy+1.55,hz-bn.z*3]});
  for(let i=0;i<14;i++){const s=SPK[i],j=Math.floor(i/2)%8,a2=t-bt(j)-.2;if(a2<0||a2>.5)continue;const wp=BOLTS[j].getWorldPosition(V3());s.visible=true;s.material.color.setHex(0xfff0a0);s.material.blending=THREE.AdditiveBlending;s.position.set(wp.x+Math.sin(i*2.3)*a2*.5,wp.y+Math.cos(i*1.7)*a2*.5,wp.z+Math.sin(i*4.1)*a2*.4);s.scale.setScalar(.12*(1-a2*2));s.material.opacity=1;}}],
// 16 insurers charged coppered ships less (sunset quay)
[63.0,(t,u)=>{place(HERO,0,SEA,-85,PI/2);HERO.tick(t);PILE.count=Math.round(lerp(140,60,k(t,63.6,65.2)));
  const a=ez(u);const cp=[DX+lerp(.6,1.4,a),QY+lerp(2.0,1.9,a),DZ+lerp(3.4,2.8,a)];CAM(cp,[DX+.25,QY+1.3,DZ-.4],44,15);
  const sp=fr((t-63.2)/.6);BT(CH.val,t,DX+.25,QY+.12,DZ-.85,0,[[63,'smug','hold'],[64.2,'happy','hold']],{so:{side:'R',high:t>63.2?(sp<.5?ez(sp*2)*.45:.45*(1-ez((sp-.5)*2))):0},look:t<64.2?[DX+.45,QY+1,DZ]:cp});
  BT(CH.redbeard,t,DX+1.6,QY+.12,DZ+.25,-.45,[[63,'think','idle'],[63.9,'happy','talk'],[64.8,'laugh','cheer']],{look:t<64.8?[DX,QY+1.6,DZ-.8]:cp});}],
// 17 copper-bottomed: sunset on the beach, the captain smiles at his ship
[65.6,(t,u)=>{place(HERO,BX-6,SEA,-66,PI/2);HERO.tick(t);
  const b=ez(k(t,67.8,71.6));const cx=BX-2.5,cz=-41.2;const cp=mix3([cx+1.2,gB(cx,cz)+1.55,cz+4.2],[cx+2.6,gB(cx,cz)+2.3,cz+7.5],b),lk=mix3([cx-.7,gB(cx,cz)+1.45,cz-1.5],[cx-1.5,gB(cx,cz)+2.2,cz-6],b);CAM(cp,lk,lerp(42,48,b),lerp(14,10,b),Math.hypot(cp[0]-cx,cp[1]-gB(cx,cz)-1.5,cp[2]-cz));
  BT(CH.redbeard,t,cx,gB(cx,cz),cz,yawTo(cx,cz,cp)-.25,[[65.6,'happy','point',{target:[BX-6,SEA+2,-66]}],[67.4,'smug','idle'],[69.72,'laugh','wave']],{so:{ground:gB},look:t<67.4?[BX-6,SEA+1.5,-66]:camP()});
  BT(CH.pip,t,cx-2,gB(cx-2,cz-2),cz-2,yawTo(cx-2,cz-2,cp)+.5,[[65.6,'love','idle'],[68.2,'happy','cheer']],{so:{ground:gB},look:t<68.2?[BX-6,SEA+2,-66]:camP()});}],
];
const CUTS=SH.map(s=>s[0]).slice(1);
// ---------------- captions (short phrases, ~62% down) + the closing question on two lines
const PHR=[];{let cur=null;words.forEach(w=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/copper|Copper|fortune|worm|Shipworms|hollow|1761|Alarm|clean|worms|weed|poisonous|catch|nails|war|fleet|1781|hundreds|faster|Saintes|won|zinc|less|copper-bottomed/;
const ui=document.getElementById('ui');const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:62%;font-size:84px;-webkit-text-stroke:13px #15100c;';ui.appendChild(capEl);
const capEl2=capEl.cloneNode();ui.appendChild(capEl2);const QT=69.72;
function caption(t){capEl2.style.display='none';if(t>=QT){capEl.style.display='block';capEl2.style.display='block';capEl.textContent='Would you have';capEl2.textContent='paid for the copper?';capEl.style.color='#fff';capEl2.style.color='#ffd91a';
  const s=.88+.12*pop(t,QT,.16);capEl.style.top=CAPY-3.2+'%';capEl2.style.top=CAPY+2.6+'%';capEl.style.transform=capEl2.style.transform=`translate(-50%,-50%) scale(${s})`;return;}
 let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(!c){capEl.style.display='none';return;}
 capEl.style.display='block';capEl.textContent=c.txt;capEl.style.top=CAPY+'%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
// ---------------- frame
const ALLC=Object.values(CH);
function update(t){
 for(const c of ALLC)c.g.visible=false;for(const s of[HERO,SH2,EN2,...FLEET])s.visible=false;HERO.rotation.order='XYZ';
 OVH.visible=FILM.visible=NAIL.visible=BOLT.visible=BIGW.visible=false;PLANK.visible=false;WORMS.forEach(w=>w.visible=false);GLINT.forEach(g=>g.visible=false);WEED.forEach(w=>w.visible=true);
 for(const a of[PUFF,FLASH,FOAM,FLAKE,SPK])a.forEach(s=>s.visible=false);ROPES.forEach(r=>r.visible=false);WAKE.visible=false;PILE.count=140;FALLC.forEach(m=>m.visible=false);
 SHK=0;hammer.visible=sheets.visible=stamp.visible=false;
 let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const hk=i===3?'wood':'cu';if(HM._k!==hk)hullSet(HM,hk);hammer.visible=i===0||i===14;sheets.visible=i===0;stamp.visible=i===15;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;
 const EVE=t>=55.3;mood(EVE);
 SH[i][1](t,cl((t-a)/(b-a)));
 if(SHK){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
 let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.12;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.18);else{wx=w*w*.18;camera.rotateY((d<0?-1:1)*w*w*.22);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;camera.updateMatrixWorld();
 // underwater
 const uw=camera.position.y<SEA-.02;UW.visible=uw;if(uw){UW.sp.position.copy(camera.position);UW.surf.position.set(camera.position.x,SEA+.01,camera.position.z);UW.surf.material.uniforms.t.value=t;scene.fog.color.setHex(0x1f6f86);scene.fog.near=1;scene.fog.far=34;
  UW.rays.forEach((r,j)=>{r.position.set(-3+j*1.6+Math.sin(t*.4+r.u)*.5,SEA-6,-89.5+Math.cos(j)*2);r.rotation.set(0,Math.atan2(camera.position.x-r.position.x,camera.position.z-r.position.z),.12);r.material.opacity=.32+.15*Math.sin(t*1.3+r.u);});
  UW.bub.forEach((s,j)=>{const a2=fr(t*.25+s.u[0]);s.position.set(camera.position.x-4+8*s.u[1]+Math.sin(t*2+j)*.1,SEA-6+a2*6,camera.position.z+2-7*s.u[2]);const q=.05+.08*s.u[2];s.scale.set(q,q,1);s.material.opacity=.7*(1-a2*.5);});}
 setTick(t,camera.position.y>14);
 caption(t);
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.FIN=FIN;window.CUTS=CUTS;window.HK=HK;window.STAT=()=>renderer.info.render;
window.CUES=[];window.ready=true;
console.log('COPPER ready',JSON.stringify({HK,KEEL,BPITCH,heights:CHT}));
}
