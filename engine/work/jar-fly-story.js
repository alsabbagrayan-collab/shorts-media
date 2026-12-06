// =================== THE EARTHQUAKE JAR, full video in the fly look ===================
const MAPY=3000,MODY=6000,VC=[VCX,VCZ],VY=hgt(VCX,VCZ),JB=[14.5,.02,5.4],FY=1.1;
const P=s=>ph(s);
const T={ball:1.2,drop:4.8,land:5.18,flat:P('flatten'),arr:P('arrives'),giant:P('giant'),clang:P('clang'),knock:P('knocks'),kdrop:P("dragon's jaw")+.15,works:P('works'),end:P('that no')-.05};
T.rdrop=T.clang-.4;T.mdrop=T.works-.55;const FIN=+(QS.get('fin')||words[words.length-1].e+.9);
const KIT=makeKit({FLAT:false,THREE,scene,G,add,box,cyl,sph,M,BM,ctex,rnd,glow,TEX,speck,textPlane});
const HORSE=KIT.animal('horse',{legC:0x8a4f26,legR:.05,neck:true,muzzle:1.3,size:1.15});
const mess=man({shirt:0x9b6a3c,pants:0x6b4a2a,hat:'straw',hatC:0xd9b25a,belt:0x3a2414}),sci1=man({shirt:0xffffff,pants:0x2b3346,glasses:1,lanyard:0x1e88e5,hair:0x1c1c1c,long:1}),sci2=man({shirt:0xffffff,pants:0x3d4a66,pockets:1,hair:0x8a5a2b,long:1});
const extra=[mess,sci1,sci2];extra.forEach(p=>p.g.traverse(o=>{if(o.isMesh){o.receiveShadow=false;o.castShadow=o.material.side!==THREE.BackSide;}}));HORSE.g.traverse(o=>{if(o.isMesh){o.receiveShadow=false;o.castShadow=o.material.side!==THREE.BackSide;}});
const ALLP=[...people,...extra];
// ---------- workshop yard east of the courtyard
const WS=G(scene,[14.5,0,.4]);{const g=WS,wood=()=>new THREE.MeshLambertMaterial({color:0x8a5a2b,map:TEX.wood()}),dk=()=>new THREE.MeshLambertMaterial({color:0x5a3a22});
  const yd=mk(scene,new THREE.CylinderGeometry(6.2,6.2,.06,48),new THREE.MeshLambertMaterial({color:0xc2a273}),[14.5,.01,3.4]);yd.castShadow=false;
  for(const[x,z]of[[-3.2,1.6],[3.2,1.6],[-3.2,-2.2],[3.2,-2.2]])mk(g,new THREE.CylinderGeometry(.13,.15,3.1,10),dk(),[x,1.55,z]);
  mk(g,new THREE.BoxGeometry(6.6,3,.16),wood(),[0,1.5,-2.3]);for(const s of[-1,1])mk(g,new THREE.BoxGeometry(.16,1.3,3.8),wood(),[s*3.25,.65,-.3]);
  {const rg=new THREE.CylinderGeometry(.14,1,1,4,1);rg.rotateY(PI/4);const rf=mk(g,rg,roofM(),[0,3.1+.7,-.3]);rf.scale.set(8/1.414,1.4,5.4/1.414);mk(g,new THREE.BoxGeometry(8.2,.14,5.6),PH(0x8a1d18,{roughness:.5}),[0,3.1,-.3]);}
  mk(g,new THREE.BoxGeometry(1.5,1.3,1.2),stone(),[-2.1,.65,-1.4]);mk(g,new THREE.BoxGeometry(.9,.5,.1),new THREE.MeshStandardMaterial({color:0xff7a1a,emissive:0xff5a00,emissiveIntensity:2}),[-2.1,.5,-.78]);mk(g,new THREE.BoxGeometry(.6,2.2,.6),stone(),[-2.1,2.2,-1.7]);g.fire=glow(g,0xff8a2a,2.4,[-2.1,.6,-.6],false);
  mk(g,new THREE.BoxGeometry(1.9,.12,.8),wood(),[.6,.86,-.3]);for(const x of[-.2,1.4])mk(g,new THREE.BoxGeometry(.12,.86,.7),dk(),[x,.43,-.3]);
  mk(g,new THREE.BoxGeometry(.5,.26,.3),PH(0x4a5058,{metalness:.8,roughness:.4}),[.75,1.05,-.3]);const dh=mkDragon(g,0,0,1.24);dh.h.position.set(.75,1.24,-.25);dh.h.rotation.y=.5;dh.h.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  for(let i=0;i<4;i++){mk(g,new THREE.BoxGeometry(1.5,.07,.4),wood(),[1.9,1.2+i*.5,-2.1]);for(let j=0;j<3;j++)mk(g,new THREE.CylinderGeometry(.13,.16,.28,12),[bMat,dMat,tMat][(i+j)%3](),[1.45+j*.45,1.38+i*.5,-2.1]);}
  for(const[x,z,s]of[[2.4,.9,1],[2.9,.3,.8],[-3.9,2.6,1]]){mk(g,new THREE.CylinderGeometry(.34*s,.3*s,.8*s,14),wood(),[x,.4*s,z]);}
  g.hi=mk(g,new THREE.SphereGeometry(.062,10,8),ballM(),[.2,.96,-.2]);}
const HAM=G(scene);{mk(HAM,new THREE.CylinderGeometry(.02,.02,.36,8),new THREE.MeshLambertMaterial({color:0x6b4226}),[0,.1,0]);mk(HAM,new THREE.BoxGeometry(.17,.1,.1),PH(0x9aa3ad,{metalness:.9,roughness:.3}),[0,.3,0]);}
// compass around the jar in the yard: gold letters on stone slabs, red arrows
const COMP=G(scene,[JB[0],0,JB[2]]);{const D=['N','NE','E','SE','S','SW','W','NW'];COMP.it=[];for(let i=0;i<8;i++){const phi=PI-i*PI/4,p=G(COMP),big=i%2===0,r=big?3.55:3.3;
    if(big){const sl=mk(p,new THREE.CylinderGeometry(.62,.66,.1,20),stone(),[Math.sin(phi)*r,.06,Math.cos(phi)*r]);sl.castShadow=false;}
    const tx=ctex(128,128,(x,w,h)=>{x.font='900 '+(big?96:60)+'px Mont';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=14;x.strokeStyle='#3a1a08';x.strokeText(D[i],64,68);x.fillStyle=big?'#ffd24a':'#fff';x.fillText(D[i],64,68);});
    const tp=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.1),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));tp.rotation.x=-PI/2;tp.position.set(Math.sin(phi)*r,.13,Math.cos(phi)*r);p.add(tp);
    const ar=new THREE.Mesh(new THREE.PlaneGeometry(.1,.55),new THREE.MeshBasicMaterial({color:0xd62828}));ar.rotation.set(-PI/2,0,phi);ar.position.set(Math.sin(phi)*2.55,.05,Math.cos(phi)*2.55);p.add(ar);COMP.it.push(p);}}
{const N=+(QS.get('grass')||150000)>>2,gi=new THREE.InstancedMesh(GBG,GGM,N),o=new THREE.Object3D(),c=new THREE.Color();for(let n=0;n<N;n++){const z=17+rnd()*45,sd=rnd()<.5?-1:1,x=4*Math.sin(z*.045)+sd*(1.9+Math.pow(rnd(),1.4)*11),s=1.1+rnd()*1.1;
  o.position.set(x,hgt(x,z)-.02,z);o.rotation.set((rnd()-.5)*.5,rnd()*PI,(rnd()-.5)*.5);o.scale.set(s*(1+rnd()),s,s);o.updateMatrix();gi.setMatrixAt(n,o.matrix);c.setHSL(.23+rnd()*.08,.55+rnd()*.2,.42+rnd()*.16);gi.setColorAt(n,c);}gi.frustumCulled=false;gi.receiveShadow=true;scene.add(gi);}
// tea table by the throne
const RUG=mk(HALL,new THREE.BoxGeometry(2.5,.02,2.5),new THREE.MeshLambertMaterial({color:0x9a2019}),[1.2,1.1+.455,-2.2]);RUG.castShadow=false;RUG.visible=false;
{const g=G(HALL,[1.95,FY+.4,-2.35]);mk(g,new THREE.BoxGeometry(.8,.06,.55),lacquer(0x6b2f1c),[0,.5,0]);for(const x of[-.33,.33])for(const z of[-.2,.2])mk(g,new THREE.BoxGeometry(.06,.5,.06),PH(0x4a2418),[x,.25,z]);
  mk(g,new THREE.CylinderGeometry(.085,.06,.11,16),PH(JADE,{roughness:.25,clearcoat:1}),[-.12,.585,.05]);const tea=mk(g,new THREE.CylinderGeometry(.075,.075,.01,16),new THREE.MeshLambertMaterial({color:0x9a6a34}),[-.12,.64,.05]);tea.castShadow=false;
  const pot=mk(g,new THREE.SphereGeometry(.13,16,12),PH(0xf6ecd0,{roughness:.2,clearcoat:1}),[.2,.64,-.02]);pot.scale.y=.85;mk(g,new THREE.CylinderGeometry(.02,.03,.16,8),PH(0xf6ecd0),[.34,.66,-.02]).rotation.z=-1.0;}
// cutaway parts: back half of the jar, hanging weight, levers (shown in place of the jar body)
const BODY=JAR.children.slice(0,6),FRONT=[0,1,7];
const CUTJ=G(scene,[0,GY,0]);CUTJ.scale.setScalar(JS);{const g=CUTJ,side=THREE.DoubleSide;const hl=d=>new THREE.LatheGeometry(JPTS.map(p=>new THREE.Vector2(Math.max(.001,p[0]+d),p[1])),40,PI/2,PI);
  mk(g,hl(-.03),PH(0x9a6a30,{metalness:.5,roughness:.5,side}),[0,0,0]);
  for(const sd of[-1,1]){const cu=new THREE.CatmullRomCurve3(JPTS.map(p=>new THREE.Vector3(sd*p[0],p[1],0)));mk(g,new THREE.TubeGeometry(cu,60,.032,8,false),dMat(),[0,0,0]);}
  for(const[r,y]of[[.71,.2],[.955,1.0],[.725,1.62]]){const t=mk(g,new THREE.TorusGeometry(r,.03,10,24,PI),dMat(),[0,y,0]);t.rotation.x=-PI/2;}
  g.pv=G(g,[0,2.02,0]);mk(g.pv,new THREE.CylinderGeometry(.016,.016,1.0,8),PH(0x3a3f46,{metalness:.8,roughness:.4}),[0,-.5,0]);mk(g.pv,new THREE.CylinderGeometry(.17,.17,.34,20),PH(0x4a5058,{metalness:.9,roughness:.35}),[0,-1.12,0]);mk(g.pv,new THREE.CylinderGeometry(.176,.176,.06,20),gMat(),[0,-1.12,0]);mk(g,new THREE.SphereGeometry(.05,12,10),gMat(),[0,2.02,0]);
  g.lv=[];for(const s of[-1,1]){const l=G(g,[s*.7,1.5,0]);const arm=mk(l,new THREE.BoxGeometry(.56,.035,.035),PH(0x3a3f46,{metalness:.8,roughness:.4}),[-s*.25,-.22,0]);arm.rotation.z=s*.78;mk(l,new THREE.SphereGeometry(.04,10,8),gMat(),[0,0,0]);g.lv.push(l);}g.visible=false;}
const WAV=G(scene,[-11,.12,0]);for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.022,6,96),new THREE.MeshBasicMaterial({color:0xfff2a8,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;WAV.add(m);}
const SW=G(scene);for(let i=0;i<3;i++){const d=mk(SW,new THREE.SphereGeometry(.035,10,8),new THREE.MeshBasicMaterial({color:0x7fd0ff}),[0,0,0]);d.castShadow=false;}
// ---------- modern plaza (2005), far above the old world
const MOD=G(scene,[0,MODY,0]);{const g=MOD,pt=ctex(512,512,(x,w,h)=>{x.fillStyle='#cfd4d8';x.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let q=0;q<4;q++){const v=205+Math.floor(rnd()*30);x.fillStyle=`rgb(${v},${v+2},${v+6})`;x.fillRect(q*128+3,r*128+3,122,122);}},[40,40]);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(260,260),new THREE.MeshLambertMaterial({color:0xffffff,map:pt}));fl.rotation.x=-PI/2;fl.receiveShadow=true;g.add(fl);
  mk(g,new THREE.BoxGeometry(34,13,9),PH(0x8fc4ee,{roughness:.06,metalness:.7,envMapIntensity:1.4}),[0,6.5,-17]);for(let i=0;i<=8;i++)mk(g,new THREE.BoxGeometry(.28,13,.3),PH(0xf4f6f8),[-17+i*4.25,6.5,-12.4]);for(let j=0;j<=3;j++)mk(g,new THREE.BoxGeometry(34.2,.28,.3),PH(0xf4f6f8),[0,.2+j*4.2,-12.4]);mk(g,new THREE.BoxGeometry(36,.7,10.5),PH(0xf4f6f8),[0,13.3,-17]);
  mk(g,new THREE.BoxGeometry(4.4,3.6,.4),PH(0x2b3a4a,{roughness:.1,metalness:.6}),[0,1.8,-12.3]);
  for(const[x,z]of[[-11,-6],[11,-6],[-15,6],[15,6],[-8,13],[9,14]]){mk(g,new THREE.CylinderGeometry(.22,.28,2.4,10),new THREE.MeshLambertMaterial({color:0x6b4a2a}),[x,1.2,z]);const c=mk(g,new THREE.IcosahedronGeometry(2,1),new THREE.MeshLambertMaterial({color:0x4f9a45,flatShading:true}),[x,3.8,z]);c.scale.y=1.15;mk(g,new THREE.CylinderGeometry(1.5,1.5,.3,20),PH(0xf4f6f8),[x,.15,z]);}
  for(const x of[-6.5,6.5]){mk(g,new THREE.CylinderGeometry(.07,.09,4.6,10),PH(0x3a3f46,{metalness:.8}),[x,2.3,3.5]);mk(g,new THREE.SphereGeometry(.26,14,10),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff2c8,emissiveIntensity:.6}),[x,4.7,3.5]);}
  for(const[x,z,w,h,c]of[[-48,-40,26,22,0xcfd8e0],[44,-46,30,30,0xbfcad6],[-70,10,24,16,0xd9dde2],[70,0,22,20,0xc9d2dc],[10,-70,40,36,0xb9c6d4]])mk(g,new THREE.BoxGeometry(w,h,w*.6),new THREE.MeshLambertMaterial({color:c}),[x,h/2,z]);
  mk(g,new THREE.CylinderGeometry(2.5,2.6,.5,40),PH(0xf4f6f8,{roughness:.3}),[0,.25,0]);mk(g,new THREE.CylinderGeometry(2.55,2.55,.08,40),PH(0x1e88e5,{roughness:.3}),[0,.5,0]);
  const st=G(g,[2.9,0,1.6]);mk(st,new THREE.CylinderGeometry(.04,.04,1.1,8),PH(0x3a3f46,{metalness:.8}),[0,.55,0]);const pl=mk(st,new THREE.BoxGeometry(.7,.5,.04),PH(0xf4f6f8),[0,1.2,0]);pl.rotation.x=-.5;
  mk(g,new THREE.BoxGeometry(3,.12,.8),PH(0x8a5a2b),[-6,.55,7]);for(const x of[-7.2,-4.8])mk(g,new THREE.BoxGeometry(.12,.55,.7),PH(0x3a3f46),[x,.28,7]);}
// =================== map view (far above the world): East Asia, China raised in red lacquer, a pin on the capital ===================
const MAPD=await (await fetch('stories/lottery-14.map.json')).json();const MK=.25,mzr=b=>-MK*(180/PI)*Math.log(Math.tan(PI/4+cl(b,-80,80)*PI/360)),MX=l=>(l-105)*MK,MZ=b=>mzr(b)-mzr(35);
const MAP=G(scene,[0,MAPY,0]);const PIN=G(MAP,[MX(112.45),.34,MZ(34.62)]);{const g=MAP;
  const oc=new THREE.Mesh(new THREE.PlaneGeometry(600,400),PH(0x2f86d6,{roughness:.2,metalness:.1}));oc.rotation.x=-PI/2;g.add(oc);
  const LC=[0xa9cf7c,0xc9dc92,0xb8d488,0xd9cf9a,0x9cc774],edge=PH(0xf2c24a,{metalness:1,roughness:.3});
  MAPD.world.forEach((c,ci)=>{const cn=c.n==='China';c.r.forEach(r=>{if(r.length<4)return;const[l0,b0]=r[0];if(!cn&&(l0<40||l0>165||b0<-12||b0>62))return;const sh2=new THREE.Shape();r.forEach(([a2,b2],i)=>i?sh2.lineTo(MX(a2),-MZ(b2)):sh2.moveTo(MX(a2),-MZ(b2)));
    const geo=new THREE.ExtrudeGeometry(sh2,{depth:cn?.3:.1,bevelEnabled:cn,bevelSize:.035,bevelThickness:.04,bevelSegments:2});geo.rotateX(-PI/2);
    const m=new THREE.Mesh(geo,cn?[lacquer(0xc0261c),edge]:new THREE.MeshLambertMaterial({color:LC[ci%LC.length]}));m.receiveShadow=false;g.add(m);});});
  const lt=ctex(1024,256,(x,w,h)=>{x.font='220px Anton';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=30;x.strokeStyle='#3a0d08';x.strokeText('C H I N A',w/2,h/2+6);x.fillStyle='#ffe9b0';x.fillText('C H I N A',w/2,h/2+6);});
  const lb=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.6),new THREE.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false}));lb.rotation.x=-PI/2;lb.position.set(MX(98.2),.5,MZ(36.2));lb.renderOrder=5;g.add(lb);
  const cn2=mk(PIN,new THREE.ConeGeometry(.16,.7,16),goldM(),[0,.35,0]);cn2.rotation.x=PI;mk(PIN,new THREE.SphereGeometry(.26,20,14),lacquer(0xffd24a),[0,.9,0]);mk(PIN,new THREE.SphereGeometry(.1,12,10),PH(0x7a1612),[0,.9,.2]);
  g.cl=[];for(let i=0;i<6;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudT,fog:false,transparent:true,depthWrite:false,opacity:.8}));sp.position.set((i%2?1:-1)*(9+rnd()*6),3+rnd()*3,-9+i*3.4);sp.scale.set(5+rnd()*3,2.2+rnd(),1);sp.x0=sp.position.x;g.add(sp);g.cl.push(sp);}}
// ---------- map: tremor rings to the west of the capital (second visit)
MAP.label=MAP.children.find(o=>o.renderOrder===5);const EPI=[MX(104.6),MZ(35.0)],LUOX=MX(112.45),LUOZ=MZ(34.62);
{const g=MAP;g.rings=G(g,[EPI[0],.42,EPI[1]]);for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.05,6,48),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));m.rotation.x=PI/2;g.rings.add(m);}
  g.dash=G(g);for(let i=0;i<10;i++){const d=new THREE.Mesh(new THREE.BoxGeometry(.11,.02,.04),new THREE.MeshBasicMaterial({color:0xffffff}));d.position.set(lerp(LUOX-.25,EPI[0]+.3,(i+.5)/10),.45,lerp(LUOZ,EPI[1],(i+.5)/10));g.dash.add(d);}
  const wt=ctex(512,160,(x,w,h)=>{x.font='130px Anton';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=22;x.strokeStyle='#141414';x.strokeText('← WEST',w/2,h/2+6);x.fillStyle='#ffd24a';x.fillText('← WEST',w/2,h/2+6);});
  g.west=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.82),new THREE.MeshBasicMaterial({map:wt,transparent:true,depthWrite:false}));g.west.rotation.x=-PI/2;g.west.position.set(lerp(LUOX,EPI[0],.5),.5,LUOZ+1.0);g.west.scale.setScalar(1);g.west.renderOrder=6;g.add(g.west);}
// ---------- sunset mood for the ending
const sky2T=grad([[0,'#3a3f9a'],[.3,'#8a5ab0'],[.44,'#f08a6a'],[.5,'#ffd08a'],[.56,'#f6b070'],[1,'#e09a60']],4,1024);
const sky2=new THREE.Mesh(new THREE.SphereGeometry(810,32,24),new THREE.MeshBasicMaterial({map:sky2T,side:THREE.BackSide,fog:false,toneMapped:false,transparent:true,opacity:0,depthWrite:false}));scene.add(sky2);
const SUN2=V3(-.78,.28,.5).normalize(),_c1=new THREE.Color(),_c2=new THREE.Color();
function mood(m,cx,cy,cz){const d=_p.copy(SUNDIR).lerp(SUN2,m).normalize();sun.position.set(cx+d.x*70,cy+d.y*70,cz+d.z*70);sun.target.position.set(cx,cy,cz);sun.target.updateMatrixWorld();
  sun.color.copy(_c1.set(0xfff0d2)).lerp(_c2.set(0xffd0a4),m);sun.intensity=lerp(2.6,2.9,m);hemi.intensity=lerp(.75,.5,m);hemi.color.copy(_c1.set(0xcfe4ff)).lerp(_c2.set(0xc9a0d0),m);scene.fog.color.copy(_c1.set(0xb4d2f0)).lerp(_c2.set(0xf0b890),m);
  sky2.material.opacity=m;sky2.visible=m>0;sunSprite.material.color.copy(_c1.set(0xfff1c8)).lerp(_c2.set(0xffb060),m);return d;}
// =================== titles ===================
const mkT=(txt,size,col)=>{const e=document.createElement('div');e.style.cssText=`position:absolute;left:50%;top:14%;transform:translate(-50%,-50%);font-family:Anton;white-space:nowrap;font-size:${size}px;color:${col};-webkit-text-stroke:${Math.round(size*.075)}px #141414;paint-order:stroke fill;text-shadow:0 8px 0 rgba(0,0,0,.35);opacity:0`;e.textContent=txt;ui.appendChild(e);return e;};
ttl.style.display='none';const TT=[[mkT('132 AD',210,'#ffd24a'),P('year')+.35,10.95],[mkT('ZHANG HENG',120,'#ffffff'),P('zhang')-.1,P('builds')+.5],[mkT('2005',230,'#ffd24a'),P('2005'),76.3]];
function titles(t){for(const[e,a,b]of TT){const s=pop(t,a,.3)*(1-k(t,b-.15,b));e.style.opacity=cl(s);e.style.transform=`translate(-50%,-50%) scale(${Math.max(.001,s)})`;}}
// =================== camera: segments of keys [time, position, look-at, fov, aperture]; a new segment = a cut hidden in a white flash ===================
const jl=(i,top)=>{const v=(top?JAR.A0:JAR.A1)[i];return[JB[0]+v.x*JS,JB[1]+v.y*JS,JB[2]+v.z*JS];},D1=jl(1,1),TD1=jl(1,0);
const vh=(dx,dz,h)=>[VCX+dx,Math.max(hgt(VCX+dx,VCZ+dz),hgt(VCX+dx*.7,VCZ+dz*.7))+h+1.6,VCZ+dz],vt=[VCX,VY+1.3,VCZ],orb=(a,r,y)=>[JB[0]+Math.sin(a)*r,y,JB[2]+Math.cos(a)*r],jt=[JB[0],1.95,JB[2]];
const MW=[MX(112.45),MAPY,MZ(34.62)],RS=.8,RWA=[JAR.A0[WI].x*JS*RS,MODY+.5+JAR.A0[WI].y*JS*RS,0],RTM=[JAR.A1[WI].x*JS*RS,MODY+.5+JAR.A1[WI].y*JS*RS,0];
const rc=(z,dx,dy)=>{const x=4*Math.sin(z*.045)+dx;return[x,hgt(x,z)+dy,z];};
const SEG=[
 {w:1,k:[[0,[-2.05,1.98,3.3],[WA.x-.22,WA.y-.05,WA.z],50,.9],[1.5,[-2.15,1.96,3.6],[WA.x-.22,WA.y-.05,WA.z],50,.9],[2.55,[-5.2,2.3,8.4],[0,1.9,-.6],46,.7],[3.3,[4.8,2.5,5.2],[0,2.8,-12],42,.5],[4.05,[0,3.0,-6.0],[0,2.9,-15],38,.5],
   [4.3,[.5,3.9,1.2],[-1.2,2.5,-4],46,.6],[4.55,[-2.9,2.0,4.3],[WA.x-.75,WA.y-.22,WA.z],46,.7],[4.78,[-2.95,1.97,4.2],[WA.x-.75,WA.y-.26,WA.z],46,.7],[5.18,[-2.6,1.15,3.4],[TM.x+.05,TM.y+.2,TM.z],46,.9],[5.42,[-2.65,1.15,3.45],[TM.x+.05,TM.y+.2,TM.z],46,.9],
   [5.68,[-26,11,2],[-60,-6,-6],50,.3],[6.05,vh(10.5,16.5,5.5),vt,46,.3],[7.35,vh(9.2,15,5.2),vt,46,.3],[8.0,[VCX+3,VY+34,VCZ+16],[VCX,VY,VCZ],44,.2],[8.5,[VCX,VY+175,VCZ+34],[VCX,VY,VCZ],44,.05]]},
 {k:[[8.5,[0,MAPY+56,26],[0,MAPY,0],40,.05],[9.3,[.2,MAPY+31,15.5],[.3,MAPY,.2],38,.1],[10.6,[-.1,MAPY+21,11.5],[-.1,MAPY,.3],36,.16],[11.0,[MW[0]-.3,MAPY+7,MW[2]+4],MW,36,.2]]},
 {w:1,k:[[11.0,[VCX+4,VY+40,VCZ+19],[VCX,VY,VCZ],44,.2],[11.42,vh(10.5,16.5,5.5),vt,46,.3],[12.72,vh(9.4,15.2,5.1),vt,46,.3],[13.08,[-26,12,-1],[-4,3,-10],48,.3],[13.5,[0,3.0,-6.2],[0,2.95,-15],38,.5],[14.55,[.12,3.0,-6.8],[0,2.95,-15],38,.5],
   [15.05,[3.4,3.5,-7.2],[1.2,1.6,10],46,.3],[16.25,[2.0,2.6,-13.6],[.1,1.9,-10.3],48,.6],
   [16.8,[11.3,1.95,5.0],[14.9,1.62,-.5],44,.6],[18.45,[11.6,1.92,4.6],[14.9,1.62,-.5],44,.6],[19.5,[7.6,3.2,12.6],jt,44,.4],[20.9,orb(-.85,8.6,3.0),jt,44,.4],[21.6,orb(-.3,7.6,2.7),jt,44,.4],[22.3,orb(.35,7.4,2.7),jt,44,.4],[23.0,orb(.95,7.6,3.4),jt,44,.4],
   [24.3,[JB[0]+2.2,11.5,JB[2]+4.2],[JB[0],.6,JB[2]],46,.15],[24.75,[JB[0]+2.3,11.2,JB[2]+4.3],[JB[0],.6,JB[2]],46,.15],[25.35,[D1[0]+1.25,D1[1]+.3,D1[2]+1.9],[D1[0]-.12,D1[1],D1[2]-.1],46,.9],[26.6,[D1[0]+1.1,D1[1]+.26,D1[2]+1.7],[D1[0]-.12,D1[1],D1[2]-.1],46,.9],
   [27.4,[TD1[0]+1.5,1.0,TD1[2]+1.7],[TD1[0],TD1[1]+.05,TD1[2]],46,.9],[30.55,[TD1[0]+1.25,.92,TD1[2]+1.45],[TD1[0],TD1[1]+.05,TD1[2]],46,.9],
   [31.1,[.2,3.0,-6.4],[0,2.95,-15],38,.5],[32.7,[.3,3.0,-6.9],[0,2.95,-15],38,.5],[33.3,[-5.3,2.5,-4.2],[-1.7,2.45,-8.8],42,.6],[34.9,[-5.2,2.5,-4.5],[-1.7,2.45,-8.8],42,.6],[35.5,[-5.7,1.9,-.4],[-2.7,1.55,-3.0],42,.8],[36.7,[-5.5,1.88,-.7],[-2.7,1.55,-3.0],42,.8],
   [37.45,[-8.6,5.4,11],[0,1.8,0],44,.25],[38.2,[-8.3,5.1,10.5],[0,1.8,0],44,.25],[38.55,[-4.5,1.3,3.4],[TM.x,TM.y+.2,TM.z],46,.8],[39.55,[-4.4,1.28,3.3],[TM.x,TM.y+.2,TM.z],46,.8],[40.1,[-3.0,2.15,3.2],[WA.x-.1,WA.y-.05,WA.z],46,.9],[41.6,[-3.05,2.12,3.1],[WA.x-.1,WA.y-.05,WA.z],46,.9],
   [42.1,[-2.7,1.1,3.2],[TM.x+.05,TM.y+.18,TM.z],46,.9],[43.2,[-2.75,1.1,3.1],[TM.x+.05,TM.y+.18,TM.z],46,.9],[43.75,[.6,3.0,-6.4],[0,2.9,-15],38,.5],[44.9,[.5,3.0,-8.2],[0,2.95,-15],48,.5],[45.5,[3.5,2.85,-12.7],[1.83,2.12,-14.8],40,1.0],[46.9,[3.4,2.8,-12.9],[1.83,2.12,-14.8],40,1.0],
   [47.4,[.4,3.0,-7.4],[0,2.9,-15],40,.5],[48.5,[.35,3.0,-7.0],[0,2.9,-15],40,.5],[48.95,[-5.0,2.4,-4.6],[-1.7,2.45,-8.8],42,.6],[50.3,[-4.9,2.4,-4.8],[-1.7,2.45,-8.8],42,.6],[50.62,[-3.5,1.86,3.0],[-3.22,1.78,.3],38,1.0],[51.3,[-3.48,1.85,2.8],[-3.22,1.78,.3],38,1.0],
   [51.45,[-3.48,1.85,2.8],[-3.22,1.78,.3],38,1.0]]},
 {w:1,k:[[51.45,rc(55.5,1.3,1.7),rc(48.5,0,1.5),46,.5],[52.4,rc(36.5,1.6,1.8),rc(30,0,1.5),46,.5],[53.0,[5.8,3.3,23.5],[2.8,1.5,17.4],46,.4],[53.6,[6.4,3.0,9.5],[2.6,1.5,5.6],46,.4],[54.2,[5.6,2.9,1.6],[2.2,1.5,-2.6],46,.4],[54.75,[1.9,2.6,-14.1],[.05,1.9,-10.5],50,.7],[55.6,[1.95,2.6,-14.0],[.05,1.9,-10.5],50,.7],[55.9,[1.4,3.6,-13.2],[.05,1.9,-10.5],50,.5],[56.15,[.5,44,-12],[0,0,-10.5],44,.1]]},
 {k:[[56.15,[MW[0]+.2,MAPY+34,MW[2]+17],MW,38,.08],[56.75,[MW[0]-.7,MAPY+19,MW[2]+10.4],[MW[0]-.9,MAPY,MW[2]+.2],38,.1],[57.6,[MW[0]-1.0,MAPY+18,MW[2]+10],[MW[0]-1.0,MAPY,MW[2]+.2],38,.1],[58.4,[EPI[0]+.5,MAPY+15,EPI[1]+8.6],[EPI[0]+.5,MAPY,EPI[1]+.3],38,.12],[58.85,[EPI[0]+.4,MAPY+14.5,EPI[1]+8.3],[EPI[0]+.4,MAPY,EPI[1]+.3],38,.12]]},
 {w:1,k:[[58.85,[-4.6,10,6],[-2.5,1.4,-.2],46,.3],[59.35,[-5.0,2.15,4.8],[-2.55,1.5,-.3],46,.6],[61.1,[-4.6,2.05,4.1],[-2.55,1.5,-.3],46,.6],[61.6,[5.0,1.95,5.4],[1.9,1.72,1.4],44,.6],[62.25,[4.9,1.95,5.3],[1.9,1.72,1.4],44,.6],
   [63.1,[.6,2.0,6.6],[0,1.75,0],44,.3],[64.5,[0,1.95,5.4],[0,1.72,0],42,.2],[64.95,[0,1.98,6.6],[0,1.72,0],42,.12],[66.6,[.05,1.97,6.4],[0,1.72,0],42,.12],[67.3,[-1.9,1.5,7.6],[-1.5,1.1,0],44,.12],[68.35,[-1.8,1.5,7.4],[-1.5,1.1,0],44,.12],[68.95,[0,2.15,4.7],[0,1.9,0],40,.15],[69.5,[0,2.14,4.6],[0,1.9,0],40,.15],
   [70.1,[-1.1,1.95,4.9],[-1.0,1.6,0],42,.15],[70.9,[-1.15,1.93,4.8],[-1.0,1.6,0],42,.15],[71.45,[-1.7,1.25,4.6],[-1.6,.85,0],42,.15],[72.1,[-1.72,1.24,4.5],[-1.6,.85,0],42,.15]]},
 {k:[[72.1,[-8,MODY+3.6,14],[0,MODY+1.9,0],44,.25],[73.3,[-5,MODY+2.4,9.2],[0,MODY+1.7,0],44,.3],[74.9,[-3.6,MODY+2.0,7.2],[-.6,MODY+1.6,0],44,.4],[75.3,[-3.3,MODY+1.55,4.4],[RWA[0]-.15,(RWA[1]+RTM[1])/2,0],44,.8],[76.5,[-3.25,MODY+1.5,4.2],[RWA[0]-.15,(RWA[1]+RTM[1])/2,0],44,.8]]},
 {w:1,k:[[76.5,[-11.5,5.2,13.5],[0,1.9,0],40,.25],[78.4,[-8,3.4,10],[0,1.9,0],42,.3],[79.7,[-5.6,2.3,6.6],[-1.3,1.8,.2],44,.5],[80.55,[-2.05,1.98,3.3],[WA.x-.22,WA.y-.05,WA.z],50,.9],[FIN+.1,[-2.15,1.96,3.6],[WA.x-.22,WA.y-.05,WA.z],50,.9]]}];
const CUTS=SEG.slice(1).map(s=>s.k[0][0]);
const _p=V3(),_q=V3();
const kd=(a,b)=>Math.hypot(a[1][0]-b[1][0],a[1][1]-b[1][1],a[1][2]-b[1][2])+Math.hypot(a[2][0]-b[2][0],a[2][1]-b[2][1],a[2][2]-b[2][2]);
const held=(K,i)=>(i>0&&kd(K[i],K[i-1])<.7)||(i+1<K.length&&kd(K[i],K[i+1])<.7);
function herm(K,i,u,get){const n=K.length,k0=K[Math.max(0,i-1)],k1=K[i],k2=K[Math.min(n-1,i+1)],k3=K[Math.min(n-1,i+2)],dt=k2[0]-k1[0],h1=held(K,i),h2=held(K,i+1);
  const a=get(k0),b=get(k1),c=get(k2),d=get(k3),out=[];for(let j=0;j<b.length;j++){const m1=h1?0:i>0?(c[j]-a[j])/(k2[0]-k0[0]):(c[j]-b[j])/dt,m2=h2?0:i+2<n?(d[j]-b[j])/(k3[0]-k1[0]):(c[j]-b[j])/dt;
    const u2=u*u,u3=u2*u;out.push((2*u3-3*u2+1)*b[j]+(u3-2*u2+u)*dt*m1+(-2*u3+3*u2)*c[j]+(u3-u2)*dt*m2);}return out;}
function camAt(t,cam){let si=0;while(si+1<SEG.length&&t>=SEG[si+1].k[0][0])si++;const S=SEG[si],K=S.k;t=cl(t,K[0][0],K[K.length-1][0]-1e-4);let i=0;while(i+2<K.length&&t>=K[i+1][0])i++;const u=(t-K[i][0])/(K[i+1][0]-K[i][0]);
  const p=herm(K,i,u,k2=>k2[1]),q=herm(K,i,u,k2=>k2[2]),f=herm(K,i,u,k2=>[k2[3],k2[4]]);cam.position.set(p[0],S.w?Math.max(p[1],hgt(p[0],p[2])+.5):p[1],p[2]);cam.lookAt(q[0],q[1],q[2]);cam.fov=f[0];cam.updateProjectionMatrix();cam.updateMatrixWorld();
  return{focus:Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),aper:f[1]};}
const fadeEl=document.getElementById('fade');
// =================== the action ===================
const _v=V3(),IN=(t,a,b)=>t>=a&&t<b;
const QA=t=>bump(t,5.75,7.6)+(IN(t,11,12.95)?Math.min(1,(t-11)/.25)*(1-k(t,12.3,12.95)):0);
const QF=(t,i)=>t<72?EZ((t-(T.flat+.05+i*.09))/.5):0;
const rx=z=>z>17?4*Math.sin(z*.045):0;
function ride(t,t0,t1,z0,z1){const u=cl((t-t0)/(t1-t0)),z=lerp(z0,z1,u<.85?u/.85*.93:.93+.07*EZ((u-.85)/.15)),x=rx(z)+(z<17?2.6*cl((17-z)/12):0),g=u<1,x2=rx(z-1)+(z-1<17?2.6*cl((18-z)/12):0),ry=Math.atan2(x2-x,-1);
  if(u<=0)return false;const by=g?.1*Math.abs(Math.sin(t*15)):0,y=hgt(x,z);KIT.bset(HORSE,x,z,ry,{walk:g?1.6:0,ph:t*15,t,y:y+by});
  if(g){put(mess,x-Math.sin(ry)*-.08,y+.9+by,z+Math.cos(ry)*.08,ry);pose(mess,{...REST,lL:[.7,1.1],lR:[.7,1.1],lean:.35,hx:-.2,aL:[.3,1.05,.7,0],aR:[.3,1.05,.7,0]});expr(mess,'wow');}return !g;}
function kneel(m,x,y,z,ry,t){put(m,x,y+.045,z,ry);act(m,'talk',t*1.3);pose(m,{...act(m,'talk',t*1.3),lean:.1});expr(m,Math.sin(t*15)>0?'wow':'sad');}
function hookPose(u){const w=EZ(u/1.15)*(1-EZ((u-1.6)/.6));put(hero,-2.38,GY,.5,.6);const q=act(hero,'idle',Math.max(0,u));expr(hero,u>1.3?'joy':'happy');armSet(hero,'R',q.aR.map((v,j)=>lerp(v,ARM_A[j],w)));look(hero,WA.x,WA.z,.4);
  JAR.jaw(WI,u<T.ball+.05?.5:.5-.38*EZ((u-T.ball-.05)/.2));if(u<T.ball){handAt(hero,'R',_v);_v.x+=.1;_v.y+=.03;JAR.balls[WI].position.copy(JAR.worldToLocal(_v.clone()));}else JAR.ball(WI,0);
  if(u>T.ball&&u<T.ball+.9){sparks.visible=true;sparks.children.forEach((s,i)=>{const a=i/8*6.28+u*3,r=.12+.5*(u-T.ball);s.position.set(WA.x+Math.cos(a)*r,WA.y+Math.sin(a)*r,WA.z+.15);s.scale.setScalar(.22*(1-(u-T.ball)/.9));});}}
function land(d,p){if(d>=0&&d<.7){sparks.visible=true;sparks.children.forEach((s,i)=>{const a=i/8*6.28+d*5,r=.15+.7*d;s.position.set(p.x+Math.cos(a)*r,p.y+.1+Math.sin(a)*r*.6,p.z+.2);s.scale.setScalar(.24*(1-d/.7));});}return d>=0?Math.exp(-d*6)*Math.cos(d*26):0;}
function update(t){NOW=t;TIME.value=t;const old=t<72.1||t>=76.5,modern=!old,AN=t-0;
  CLOUDS.forEach((c,i)=>c.position.x=c.x0+t*1.2);FLAGS.forEach(f=>{const a=f.geometry.attributes.position,b=f.base;for(let i=0;i<a.count;i++){const x=b[i*3],y=b[i*3+1];a.setZ(i,.16*x*Math.sin(y*2.2-t*4.2+f.ph)+.08*x*Math.sin(y*5-t*6));a.setX(i,x*(1-.04*Math.sin(y*2.2-t*4.2+f.ph)));}a.needsUpdate=true;f.geometry.computeVertexNormals();});
  HALL.lan.forEach((l,i)=>l.rotation.z=.07*Math.sin(t*1.6+i));WS.fire.scale.setScalar(2.4+.4*Math.sin(t*9));
  ALLP.forEach(p=>{p.g.visible=false;p.g.scale.setScalar(1);});HORSE.g.visible=false;HAM.visible=false;sparks.visible=false;SW.visible=false;WAV.visible=false;RUG.visible=t>45.2&&t<47.15;COMP.visible=false;
  // ---- where the jar is, and its state
  const cut=IN(t,64.55,72.1),inYard=IN(t,16.4,30.78);JAR.visible=!(IN(t,8.5,16.4)||(inYard&&t<T.giant-.12));
  if(inYard){JAR.position.set(...JB);JAR.scale.setScalar(JS*Math.max(.001,Math.min(pop(t,T.giant-.12,.5),1.08)));}else if(modern){JAR.position.set(0,MODY+.5,0);JAR.scale.setScalar(JS*RS);}else{JAR.position.set(0,GY,0);JAR.scale.setScalar(JS);}JAR.updateMatrixWorld(true);
  BODY.forEach(o=>o.visible=!cut);CUTJ.visible=cut;for(let j=0;j<8;j++){const fr=cut&&FRONT.includes(j);JAR.D[j].h.visible=!fr;JAR.Tt[j].g.visible=!fr;JAR.balls[j].visible=!fr;JAR.jaw(j,.12);if(!fr)JAR.ball(j,0);JAR.toad(j,0);JAR.Tt[j].up.rotation.x=-.5;}
  // west ball: f = 0 in the dragon's mouth, 1 in the toad
  let wf=0,jw=.12,td=-9;const fl2=(a,b)=>{const x=cl((t-a)/(b-a));return x*x;};
  if(IN(t,T.drop,6)){wf=fl2(T.drop,T.land);td=t-T.land;}else if(IN(t,T.rdrop,64.55)){wf=fl2(T.rdrop,T.clang);td=t-T.clang;}else if(IN(t,T.kdrop,72.1)){wf=fl2(T.kdrop,T.kdrop+.42);td=t-T.kdrop-.42;}else if(IN(t,T.mdrop,76.5)){wf=fl2(T.mdrop,T.mdrop+.4);td=t-T.mdrop-.4;}
  if(wf>0||IN(t,T.drop-.12,T.drop)||IN(t,T.rdrop-.12,T.rdrop)||IN(t,T.kdrop-.15,T.kdrop)||IN(t,T.mdrop-.12,T.mdrop))jw=.55;
  JAR.ball(WI,wf);JAR.jaw(WI,jw);{const p=JAR.localToWorld(JAR.A1[WI].clone());JAR.toad(WI,land(td,p));JAR.Tt[WI].up.rotation.x=wf>=1?-.85+.13*k(td,0,.1)*(1-k(td,.25,.6)):-.5-.45*cl(wf*8);}
  // ---- beats
  const throne=(e,arms={})=>{put(emp,0,1.33,-14.95,0);emp.g.scale.setScalar(1.35);pose(emp,add2({...REST,...AX.sit(0),...arms},life(t,1)));expr(emp,e);blink(emp,t);};
  const SHK={aL:[.9,.8,.6,0],aR:[.9,.8,.6,0]},XR={aL:[-.05,.95,1.75,-1.2],aR:[-.05,.85,1.75,-1.2]},SHR={aL:[.5,.35,1.45,-.9],aR:[.5,.35,1.45,-.9]};
  const byThrone=(a1,e1,a2,e2,u1=t,u2=t)=>{put(off1,-1.75,FY,-12.6,.3);act(off1,a1,u1);expr(off1,e1);put(off2,1.75,FY,-12.6,-.3);act(off2,a2,u2);expr(off2,e2);};
  const atEdge=(u)=>{put(off1,-2.3,FY,-8.6,.5);act(off1,'point',u,{spread:1.15});expr(off1,'laugh');off1.g.position.y=FY+.05*Math.abs(Math.sin(u*10));put(off2,-.75,FY,-8.8,.15);act(off2,'laugh',u);expr(off2,'laugh');};
  if(old){put(gd1,-2.6,hgt(-2.6,17.2),17.2,0);pose(gd1,add2({...REST,aR:[.25,.9,1.3,0]},life(t,2)));expr(gd1,'focus');put(gd2,2.6,hgt(2.6,17.2),17.2,0);pose(gd2,add2({...REST,aR:[.25,.9,1.3,0]},life(t,4)));expr(gd2,'focus');}
  quake(t);{const a=QA(t),gy=VY,run=IN(t,11.7,13.2),j=a*.06*Math.sin(t*50);if(t<13.2){const r1=run?(t-11.7)*3.2:0;put(vil1,VCX+1.2+j+r1,gy,VCZ+6.2+r1*.6,run?1.0:.45);act(vil1,run?'run':a>.05?'shock':'idle',t);expr(vil1,a>.05?'wow':'happy');put(vil2,VCX+4.6-j+r1,gy,VCZ+7.4+r1*.4,run?1.2:-.2);act(vil2,run?'run':a>.05?'shock':'idle',t+.3);expr(vil2,a>.05?'wow':'happy');}}
  if(t<8.5){ // the hook: the ball goes in, he tells the court, the demo
    if(t<2.3)hookPose(t);else{const wk=EZ((t-2.3)/1.0);put(hero,lerp(-2.38,-3.2,wk),GY,lerp(.5,.2,wk),.6);const q=act(hero,t<3.3?'walk':t<4.3?'talk':'idle',t<3.3?t-2.2:t<4.3?t-3.3:t-4.3);expr(hero,'joy');if(t>3.3&&t<6.8)talkFace(hero,t);
      if(t<4.3)hero.g.rotation.y=lerp(.6,2.6,EZ((t-2.3)/.5));else{hero.g.rotation.y=lerp(2.6,1.3,EZ((t-4.3)/.3));const wp=EZ((t-4.36)/.3);armSet(hero,'L',q.aL.map((v,j)=>lerp(v,ARM_B[j],wp)));hero.B.head.rotation.y=-.55*wp;}}
    throne(t>3?'wow':'happy',{aR:[-.2,1.25,2.3,-.5]});byThrone('cross','focus',t>3.2?'think':'idle','neutral',t-2.6,t-3.2);}
  else if(t<16.45){ // the capital has no idea... until a messenger arrives
    const arrived=ride(t,14.3,T.arr+.15,46,-2.2);throne(arrived?'wow':'happy',arrived?SHK:IN(t,13.6,14.6)?{aR:[.2,1.0,1.9,-.3]}:{});byThrone('idle','happy','idle','happy');if(arrived){kneel(mess,.1,FY,-10.3,2.75,t);put(off1,-2.9,FY,-12.6,.3);put(off2,2.9,FY,-12.2,-.5);}}
  else if(t<30.78){ // the inventor builds the jar
    throne('happy');byThrone('idle','happy','idle','happy');
    if(t<P('builds')+.25){const hm=.5+.5*Math.sin((t-16.45)*13);put(hero,15.0,.02,-.95,-.55);act(hero,'idle',t);pose(hero,{...REST,aR:[.25,1.0+1.0*hm,1.3-.5*hm,-.1],aL:[.3,.8,.9,-.3],lean:.12,hx:.15});expr(hero,'focus');HAM.visible=true;handAt(hero,'R',_v);HAM.position.copy(_v);HAM.rotation.set(-.3-1.2*hm,-.55,0);
      if(hm<.14){sparks.visible=true;sparks.children.forEach((s,i)=>{const a=i/8*6.28;s.position.set(15.25+Math.cos(a)*.25,1.5+Math.sin(a)*.2,.1);s.scale.setScalar(.14);});}}
    else{const wk=EZ((t-P('builds')-.25)/.9);put(hero,lerp(15.0,18.3,wk),.02,lerp(-.95,5.0,wk),lerp(-.55,-1.1,wk));if(wk<1)act(hero,'walk',t);else act(hero,t<21?'cheer':'idle',t-P('builds')-1.15);expr(hero,'joy');look(hero,JB[0],JB[2],.6);
      if(IN(t,T.giant,T.giant+1.0)){sparks.visible=true;sparks.children.forEach((s,i)=>{const a=i/8*6.28+t*2,r=1.2+1.2*(t-T.giant);s.position.set(JB[0]+Math.cos(a)*r,2.2+Math.sin(a)*r*.7,JB[2]+1.3);s.scale.setScalar(.35*(1-(t-T.giant)));});}}
    COMP.visible=t>P('one for')-.2;COMP.it.forEach((p,j)=>p.scale.setScalar(Math.max(.001,pop(t,P('one for')-.1+j*.1,.25))));
    JAR.balls[1].scale.setScalar(1+.25*bump(t,P('holds a ball')+.7,P('holds a ball')+1.3));JAR.Tt[1].up.rotation.x=-.5-.3*k(t,P('wide')-.1,P('wide')+.2);}
  else if(t<51.45){ // the court laughs; then, one day, clang
    const d=t-T.clang;
    if(t<32.95){throne('sad',XR);byThrone('cross','sad','cross','focus',t-30.9,t-31.05);put(hero,-2.7,GY,-3.0,PI);act(hero,'idle',t);expr(hero,'happy');}
    else if(t<36.9){throne('sad',XR);atEdge(t-32.95);const tr=EZ((t-35.1)/.4);put(hero,-2.7,GY,-3.0,lerp(PI,-.75+PI*2,tr)%(PI*2));act(hero,t<35.1?'idle':'sad',t-35.1);expr(hero,t<34?'neutral':'sad');}
    else if(t<43.45){throne(d>=0?'wow':'happy',d>=0?SHK:{});byThrone(d>=0?'shock':'talk',d>=0?'wow':'happy',d>=0?'shock':'idle',d>=0?'wow':'happy',d>=0?d:t,d>=0?d:t);}
    else if(t<45.2){throne('wow',SHK);byThrone('shock','wow','shock','wow',9,9);}
    else if(t<48.7){throne('focus',t>47.1?SHR:{});byThrone(t>47.1?'shrug':'idle','focus',t>47.1?'shrug':'idle','focus',t-47.1,t-47.3);}
    else{throne('happy');atEdge(t-48.7);put(hero,-3.2,GY,.3,.05);act(hero,'think',t-50.3);expr(hero,'focus');
      if(t>50.4){SW.visible=true;hero.B.head.getWorldPosition(_v);SW.children.forEach((s,j)=>{const f=((t*.9+j*.37)%1);s.position.set(_v.x+(j-1)*.3+(j===1?.42:0),_v.y+.28-f*.35,_v.z+.3);s.scale.set(1,1.5,1).multiplyScalar(1-f*.5);});}}}
  else if(t<58.85){ // days later, the rider; the news; the map
    const arrived=ride(t,51.2,54.25,54,-2.2);throne(arrived?'wow':'happy',arrived?SHK:{});byThrone(arrived?'shock':'idle',arrived?'wow':'happy',arrived?'shock':'idle',arrived?'wow':'happy',arrived?t-54.3:t,arrived?t-54.4:t);if(arrived){kneel(mess,.05,FY,-10.4,2.7,t);put(off1,-2.9,FY,-12.6,.3);put(off2,3.0,FY,-12.0,-.5);}}
  else if(t<72.1){ // exactly where the dragon pointed; how?
    throne('wow',{aR:[-.2,1.25,2.3,-.5]});
    if(t<61.25){put(hero,-3.25,GY,-1.1,-.5);act(hero,'cheer',t-59.6);expr(hero,'joy');byThrone('shock','wow','shock','wow',t-59,t-59.2);}
    else if(t<64.55){put(hero,-3.25,GY,-1.1,-.5);act(hero,'idle',t);expr(hero,'happy');put(off1,2.75,GY,2.0,.35);act(off1,'think',t-61.3);expr(off1,'focus');put(off2,1.75,FY,-12.6,-.3);act(off2,'think',t-61.5);expr(off2,'focus');}
    else{byThrone('think','focus','idle','neutral',t-64.6,t);put(hero,3.2,GY,1.5,-.6);act(hero,'point',t-64.7,{left:1,spread:1.2});talkFace(hero,t);
      const sw=t<P('swing')-.4?0:1,ang=sw*(-.2*Math.sin((t-P('swing')+.4)*5.2)),kn=EZ((t-T.knock)/.3);CUTJ.pv.rotation.z=t<T.knock?ang:lerp(ang,-.34,kn);CUTJ.lv[0].rotation.z=-.35*kn;
      WAV.visible=IN(t,P('a tremor')-.1,T.knock+.3);WAV.children.forEach((m,j)=>{const f2=((t*.6+j/5)%1);m.scale.setScalar(1+f2*11);m.material.opacity=.9*(1-f2*f2);});}}
  else if(t<76.5){ // 2005: the copy
    const d=t-T.mdrop-.4;put(sci1,-3.0,MODY,-.5,.9);act(sci1,d>0?'clap':t<74?'walk':'point',d>0?d:t-72.1,{});if(t<74)sci1.g.position.x=lerp(-5.2,-3.0,EZ((t-72.1)/1.9));expr(sci1,d>0?'joy':'happy');
    put(sci2,2.6,MODY,1.4,-.8);act(sci2,d>0?'cheer':'think',d>0?d:t-72.5);expr(sci2,d>0?'joy':'focus');}
  else{ // sunset: almost two thousand years ago
    throne('happy');byThrone('idle','happy','idle','happy');put(off1,2.6,GY,2.4,-.6);act(off1,'shock',t-77);expr(off1,'wow');look(off1,0,0,.6);JAR.jaw(WI,.5);
    if(t<T.end){put(hero,-2.38,GY,.5,.6);act(hero,'idle',t);expr(hero,'happy');handAt(hero,'R',_v);_v.x+=.1;_v.y+=.03;JAR.balls[WI].position.copy(JAR.worldToLocal(_v.clone()));}else hookPose(t-T.end);}
  // ---- map layers, light, titles, flashes
  const map2=IN(t,56.15,58.85);MAP.label.visible=!map2;MAP.rings.visible=map2;MAP.dash.visible=map2;MAP.west.visible=map2&&t>P('to the west')-.1;
  if(map2){MAP.rings.children.forEach((m,j)=>{const f=((t*.8+j/4)%1);m.scale.setScalar(.2+f*1.5);m.material.opacity=1-f*f;});MAP.dash.children.forEach((d,j)=>d.visible=(j+.5)/10<cl((t-56.5)/.9));MAP.west.scale.setScalar(Math.max(.001,pop(t,P('to the west')-.1,.3)));}
  MAP.cl.forEach((c,i)=>c.position.x=c.x0+(t%60)*.4*(i%2?1:-.6));{const pt=P('china')+.55,s2=t<12?pop(t,pt,.35):1;PIN.scale.setScalar(Math.max(.001,s2)*(map2?1.5:2.3));PIN.position.y=.34+2.5*(1-cl(s2));}
  let fo=0;for(const c of CUTS)fo=Math.max(fo,k(t,c-.3,c)*(1-k(t,c,c+.38)));fadeEl.style.opacity=fo.toFixed(3);
  titles(t);caption(t);}
// =================== render: scene -> depth of field -> motion blur ===================
const RW=Math.round(W*SS),RH=Math.round(H*SS);renderer.setSize(RW,RH,false);renderer.domElement.style.width=W+'px';renderer.domElement.style.height=H+'px';
const RT=new THREE.WebGLRenderTarget(RW,RH,{type:THREE.HalfFloatType,samples:+(QS.get('msaa')??4),depthTexture:new THREE.DepthTexture(RW,RH)});RT.depthTexture.type=THREE.UnsignedIntType;
const dof=new THREE.ShaderMaterial({uniforms:{tC:{value:RT.texture},tD:{value:RT.depthTexture},near:{value:camera.near},far:{value:camera.far},focus:{value:5},aper:{value:1},maxb:{value:+(QS.get('maxb')||15)*SS},px:{value:new THREE.Vector2(1/RW,1/RH)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`#include <common>
#include <packing>
uniform sampler2D tC;uniform sampler2D tD;uniform float near,far,focus,aper,maxb;uniform vec2 px;varying vec2 vUv;
float vz(vec2 uv){return -perspectiveDepthToViewZ(texture2D(tD,uv).x,near,far);}
float coc(float z){return clamp(abs(z-focus)/max(z,.05)*aper*13.,0.,maxb);}
void main(){float z=vz(vUv),c=coc(z);vec3 acc=texture2D(tC,vUv).rgb;float w=1.;
 for(int i=0;i<26;i++){float fi=float(i)+.5,r=sqrt(fi/26.),a=fi*2.39996323;float d=r*maxb;vec2 uv=vUv+vec2(cos(a),sin(a))*d*px;float zs=vz(uv),cs=coc(zs);if(zs>z)cs=min(cs,c);float ww=smoothstep(d-1.,d+1.,cs);acc+=texture2D(tC,uv).rgb*ww;w+=ww;}
 gl_FragColor=vec4(acc/w,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,depthTest:false,depthWrite:false});
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),dof),qs=new THREE.Scene(),qc=new THREE.Camera();quad.frustumCulled=false;qs.add(quad);
const bgc=document.getElementById('bg').getContext('2d');const camB=camera.clone();
const SHAKE=t=>.05*QA(t)+.014*[T.land,T.clang,T.kdrop+.42,T.mdrop+.4].reduce((a,c)=>a+(t>=c?Math.exp(-(t-c)*9):0),0)+(IN(t,T.arr,T.arr+.4)||IN(t,54.25,54.6)?.01:0);
function one(t){update(t);const f=camAt(t,camera);{const sk=SHAKE(t);if(sk>.001){camera.position.x+=sk*Math.sin(t*61);camera.position.y+=sk*.7*Math.sin(t*83+1);camera.updateMatrixWorld();}}
  const cp=camera.position,m=k(t,76.3,76.7),ctr=cp.y>5000?[0,MODY,0]:cp.y>2500?[0,MAPY,0]:Math.hypot(cp.x-VCX,cp.z-VCZ)<55?[VCX,VY,VCZ]:Math.hypot(cp.x-JB[0],cp.z-JB[2])<12&&IN(t,16.4,30.9)?[10,0,2]:[0,0,-3];const sd=mood(m,...ctr);
  sky.position.copy(cp);sky2.position.copy(cp);sunSprite.position.copy(sd).multiplyScalar(700).add(cp);dof.uniforms.focus.value=f.focus;dof.uniforms.aper.value=QS.get('nodof')?0:f.aper;
  renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(qs,qc);}
const MB=+(QS.get('mb')??6),SHUT=1/60;
function frame(t){camAt(t,camera);camAt(t+SHUT,camB);const ang=camera.getWorldDirection(_p).angleTo(camB.getWorldDirection(_q)),lin=camera.position.distanceTo(camB.position),pxm=(ang+lin/6)*H/(camera.fov*PI/180);
  const K=cl(Math.ceil(pxm/7),1,MB);bgc.globalAlpha=1;
  for(let i=0;i<K;i++){one(t+SHUT*i/K);bgc.globalAlpha=1/(i+1);bgc.drawImage(renderer.domElement,0,0,W,H);}
  renderer.setClearColor(0,0);renderer.clear();window.lastK=K;}
const r2=v=>+v.toFixed(2);
window.renderAt=frame;window.CUES=[[T.ball,'ding'],[2.5,'whoosh'],[4.4,'whoosh'],[T.land,'thud'],[T.land+.02,'ding'],[5.55,'whoosh'],[6.0,'thud'],[6.4,'thud'],[6.8,'thud'],[7.2,'thud'],[8.3,'whoosh'],[P('china')+.75,'pop'],[10.85,'whoosh'],
  [11.25,'thud'],[T.flat+.1,'thud'],[T.flat+.5,'thud'],[12.95,'whoosh'],[T.arr,'thud'],[16.55,'whoosh'],[17.0,'pop'],[17.48,'pop'],[17.97,'pop'],[T.giant,'sparkle'],[P('holds a ball')+.9,'ding'],[30.85,'whoosh'],[37.3,'whoosh'],[T.clang,'thud'],[T.clang+.02,'ding'],[43.55,'whoosh'],
  [51.6,'whoosh'],[54.25,'thud'],[56.0,'whoosh'],[58.7,'whoosh'],[P('exactly')+.3,'ding'],[64.6,'sparkle'],[T.kdrop+.42,'ding'],[71.95,'whoosh'],[T.mdrop+.4,'ding'],[T.works+.2,'sparkle'],[76.35,'whoosh'],[T.end+T.ball,'ding']].map(([a,b])=>[r2(a),b]);
window.SEG=SEG;window.ready=true;
