// ===== COULD YOU HIDE IN A GRAIN SILO? (Dec 15). Tom hides from soldiers in a silo; five problems, five fixes. Train engine world, farm by the line, cutaway silo, sunset ending.
const ui=document.getElementById('ui');
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
const TOM=pup({...OUTFIT.farmer,cap:'ball',capC:'#2b6fb0',coat:'#c0392b'});
const SOL=[0,1,2,3].map(i=>pup({...OUTFIT.soldier,must:i%2?'#3a2a20':undefined}));
const TN=-30,Z0=TN*TL,SX=17,SZ=Z0+40,SR=3.2,SH=12,LEV=10.4;   // silo centre, radius, wall height, grain level
// clear trees, bushes and sheep from the farm patch beside the line (every tile shares it)
for(const T of TILES)for(const par of[T.g,T.L])par.children.forEach(m=>{if(!m.isInstancedMesh)return;if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();if(m.geometry.boundingSphere.radius<.55)return;const M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();let ch=0;
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);M.decompose(p,q,s);if(p.x>9.4&&p.x<34&&p.z>8&&p.z<74){M.compose(p,q,new THREE.Vector3(1e-4,1e-4,1e-4));m.setMatrixAt(i,M);ch=1;}}if(ch){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();}});
// ----- textures
const corrT=ctex(512,128,(x,w,h)=>{for(let i=0;i<w;i++){const v=.5+.5*Math.cos(i/w*2*PI*24);const c=Math.round(165+70*v);x.fillStyle=`rgb(${c},${c+6},${c+14})`;x.fillRect(i,0,1,h);}x.fillStyle='rgba(90,90,100,.5)';for(let j=1;j<4;j++)x.fillRect(0,j*h/4-1,w,2);for(let i=0;i<60;i++){x.fillStyle=`rgba(${120+rnd()*40},${90},${60},.12)`;x.fillRect(rnd()*w,rnd()*h,R(2,9),R(6,30));}});
const wheatT=ctex(256,256,(x,w,h)=>{x.fillStyle='#e2b65a';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=['#f2cf78','#c99a3e','#f7dd94','#b88a34','#e8c066'][i%5];x.save();x.translate(rnd()*w,rnd()*h);x.rotate(rnd()*6);x.beginPath();x.ellipse(0,0,R(2.5,4),R(1.4,2),0,0,7);x.fill();x.restore();}});
const wheatCut=ctex(256,256,(x,w,h)=>{x.fillStyle='#c9993f';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=['#dcb05a','#b0802e','#e8c470','#9e7128'][i%4];x.save();x.translate(rnd()*w,rnd()*h);x.rotate(rnd()*6);x.beginPath();x.ellipse(0,0,R(2.5,4),R(1.4,2),0,0,7);x.fill();x.restore();}});
// ----- the silo: closed shell (outside shots) and a cutaway shell (inside shots)
const CUT=2.3,CA=1.5*PI-CUT/2;   // opening faces -x (the camera side), CUT radians wide
const SILO=G(scene,[SX,0,SZ]);const SIL={};{
 const met=GL(0xffffff,.32,.75,{map:rep(corrT,6,3),side:THREE.DoubleSide}),rf=GL(0xc23a2a,.35,.3,{side:THREE.DoubleSide}),band=GL(0x8a929c,.3,.8),dk=LM(0x2a2624);
 const shell=(a0,len)=>{const g=G(SILO),b=new Bld();b.a(new THREE.CylinderGeometry(SR,SR,SH,64,1,true,a0,len),met,[0,SH/2,0]);for(const y of[.4,3.4,6.4,9.4,11.9])b.a(new THREE.CylinderGeometry(SR+.04,SR+.04,.16,64,1,true,a0,len),band,[0,y,0]);
   b.a(new THREE.ConeGeometry(SR+.25,2.4,64,1,true,a0,len),rf,[0,SH+1.2,0]);b.done(g,INK1);return g;};
 SIL.closed=shell(0,2*PI);SIL.cut=shell(CA+CUT,2*PI-CUT);{const rg=new THREE.RingGeometry(SR-.12,SR+.3,64,1,CA+CUT,2*PI-CUT);const m=add(SIL.cut,rg,LM(0x5a5f66,{side:THREE.DoubleSide}),[0,SH+.02,0]);m.rotation.x=-PI/2;m.rotation.z=PI/2;}
 // wall edges of the cut, painted dark so the section reads
 {const b=new Bld();for(const a of[CA,CA+CUT]){b.box(.16,SH,.16,dk,[Math.sin(a)*SR,SH/2,Math.cos(a)*SR]);}b.done(SIL.cut,null);}
 // vent cap, hatch frame, outside ladder (cage), inside ladder, spout
 const b=new Bld();b.cyl(.45,.55,.5,band,[0,SH+2.55,0]);b.cyl(.7,.7,.12,rf,[0,SH+2.85,0]);b.done(SILO,INK1);
 const la=CA-.45,lx=Math.sin(la)*(SR+.35),lz=Math.cos(la)*(SR+.35),lad=new Bld(),st=GL(0x9aa2ac,.3,.8);for(const s of[-.28,.28])lad.box(.06,SH+.6,.06,st,[lx+Math.cos(la)*s,SH/2+.3,lz-Math.sin(la)*s]);for(let y=.4;y<SH+.4;y+=.35)lad.box(.6,.05,.05,st,[lx,y,lz],[0,la,0]);
 for(let y=2.4;y<SH;y+=1.2)lad.a(new THREE.TorusGeometry(.45,.03,4,12,PI),st,[lx+Math.sin(la)*.15,y,lz+Math.cos(la)*.15],[PI/2,0,la-PI/2]);lad.done(SILO,INK1);
 const ix=SR-.2,il=new Bld();for(const s of[-.25,.25])il.box(.05,SH,.05,st,[ix,SH/2,s]);for(let y=.3;y<SH;y+=.35)il.box(.045,.045,.5,st,[ix,y,0]);il.done(SIL.cut,INK1);
 const sp=new Bld();sp.cyl(.28,.28,3.6,band,[0,1.0,SR+1.3],[PI/2-.35,0,0]);sp.box(.7,.6,.7,rf,[0,1.0,SR+.2]);sp.done(SILO,INK1);
 // hatch on the roof, lid hinged on its far edge
 const hz=SR*.42;SIL.hatchPos=new THREE.Vector3(-hz,SH+2.4*(1-hz/(SR+.25))+.05,0);
 const hf=G(SILO,[SIL.hatchPos.x,SIL.hatchPos.y,SIL.hatchPos.z]);SIL.hf=hf;hf.rotation.z=.0;const fr2=new Bld();fr2.box(1.0,.12,1.0,dk,[0,0,0]);fr2.done(hf,null);
 SIL.lid=G(hf,[.5,.08,0]);const ld=new Bld();ld.box(1.05,.08,1.05,rf,[-.52,0,0]);ld.cyl(.06,.06,.2,C.brass,[-.9,.08,0]);ld.done(SIL.lid,INK1);hf.rotation.set(0,0,Math.atan(2.4/(SR+.25)));SIL.sky=add(hf,new THREE.PlaneGeometry(.9,.9),new THREE.MeshBasicMaterial({color:0x9fd0ff,fog:false}),[0,-.08,0]);SIL.sky.rotation.x=PI/2;SIL.sky.visible=false;
 // grain: surface heightfield over the open part, plus the two cut faces
 const NA=64,NR=16,ga=new THREE.BufferGeometry(),pos=[],uv=[],idx=[];for(let i=0;i<=NA;i++)for(let j=0;j<=NR;j++){pos.push(0,0,0);uv.push(i/NA*4,j/NR*2);}for(let i=0;i<NA;i++)for(let j=0;j<NR;j++){const a=i*(NR+1)+j,b2=a+NR+1;idx.push(a,b2,a+1,b2,b2+1,a+1);}
 ga.setIndex(idx);ga.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ga.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));SIL.ga=ga;SIL.NA=NA;SIL.NR=NR;
 SIL.top=add(SIL.cut,ga,LM(0xffffff,{map:rep(wheatT,3,3),side:THREE.DoubleSide}));
 SIL.faces=[CA,CA+CUT].map(a=>{const g=new THREE.PlaneGeometry(1,1,NR,1);const m=add(SIL.cut,g,LM(0xffffff,{map:rep(wheatCut,2,6),side:THREE.DoubleSide}));m.a=a;return m;});
 SIL.cutRim=add(SIL.cut,new THREE.CylinderGeometry(SR-.02,SR-.02,1,64,1,true,CA+CUT,2*PI-CUT),LM(0xffffff,{map:rep(wheatCut,6,6),side:THREE.BackSide}));}
let FUN=0,MND=null;const roofY=r=>SH+2.4*(1-r/(SR+.25));  // funnel depth, mound over Tom {a,r,h}
const gy=(r,a)=>{let y=LEV-FUN*Math.exp(-Math.pow(r/1.5,2))+.08*Math.sin(a*7+r*3)+.12*(r/SR)*(r/SR);if(MND){const dx=r*Math.sin(a)-MND.r*Math.sin(MND.a),dz=r*Math.cos(a)-MND.r*Math.cos(MND.a);y+=MND.h*Math.exp(-(dx*dx+dz*dz)/.5);}return y;};
function grain(){const p=SIL.ga.attributes.position;for(let i=0;i<=SIL.NA;i++)for(let j=0;j<=SIL.NR;j++){const a=CA+CUT+i/SIL.NA*(2*PI-CUT),r=j/SIL.NR*(SR-.03);p.setXYZ(i*(SIL.NR+1)+j,Math.sin(a)*r,gy(r,a),Math.cos(a)*r);}p.needsUpdate=true;SIL.ga.computeVertexNormals();
 for(const f of SIL.faces){const q=f.geometry.attributes.position;for(let k=0;k<q.count;k++){const j=k%(SIL.NR+1),top=k<=SIL.NR,r=j/SIL.NR*(SR-.03);q.setXYZ(k,Math.sin(f.a)*r,top?gy(r,f.a):0,Math.cos(f.a)*r);}q.needsUpdate=true;f.geometry.computeVertexNormals();}
 SIL.cutRim.scale.y=LEV-.05;SIL.cutRim.position.y=(LEV-.05)/2;}
grain();
const inS=(r,a,y=0)=>new THREE.Vector3(SX+Math.sin(a)*r,y,SZ+Math.cos(a)*r);
// plank, pipe, CO2 layer
const VNT=G(scene);{const b=new Bld();b.box(.08,.6,1.0,C.dark,[0,0,0]);for(let i=0;i<5;i++)b.box(.1,.05,.95,C.steel,[0,-.24+i*.12,0]);b.done(VNT,INK1);VNT.position.set(SX+SR-.08,SH-.55,SZ+.85);VNT.visible=false;}
const PLK=G(scene);{const b=new Bld();b.box(.34,.07,2.6,LM(0xffffff,{map:TX.wood}),[0,0,0]);b.done(PLK,INK1);PLK.visible=false;}
const PIPE=G(scene);{const b=new Bld();b.cyl(.06,.06,1.8,GL(0x9aa2ac,.3,.8),[0,0,0]);b.cyl(.075,.075,.05,C.black,[0,.9,0]);b.done(PIPE,INK1);PIPE.visible=false;}
const gasT=ctex(256,256,(x,w,h)=>{const g=x.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'rgba(170,240,150,.7)');g.addColorStop(1,'rgba(170,240,150,0)');x.fillStyle=g;x.fillRect(0,0,w,h);});
const GAS=spr(30,gasT,{color:0xbff5a0});
function gas(t,amt){GAS.forEach((s,i)=>{const a=CA+CUT+.15+s.u[0]*(2*PI-CUT-.3),r=.4+s.u[1]*(SR-.8);s.visible=amt>0;s.position.copy(inS(r,a,LEV+.25+.25*s.u[2]+.08*Math.sin(t*1.3+i)));s.position.x+=.2*Math.sin(t*.4+i);const q=(1.4+s.u[2])*amt;s.scale.set(q*1.6,q*.7,1);s.material.opacity=.22*amt;});}
// kernels flying, grain stream into the wagon
const KER=spr(60,dotT,{color:0xf2cf78,alphaTest:.3,depthWrite:true});
function kern(t,list,o={}){KER.forEach((s,i)=>{const a=fr(t*(o.rate||2.4)+s.u[0]),p=list[i%list.length];s.visible=true;s.position.set(p[0]+(s.u[1]-.5)*(o.w||.8)*(1+a)+(o.vx||0)*a,p[1]+(o.up||1.2)*a*(.5+s.u[2])-a*a*(o.g||1.6),p[2]+(s.u[2]-.5)*(o.w||.8)*(1+a)+(o.vz||0)*a);const q=.07*(1-a*.5)*(o.s||1);s.scale.set(q,q,1);s.material.opacity=1-a*a;});}
// ----- the farm: barn, hay, fence, lane, tractor + wagon
const FARM=G(scene);{const b=new Bld(),rd=GL(0xb8302a,.4),wh=LM(0xfff4e0),rf=LM(0x4a4f57),hy=LM(0xe0b84c),dirt=LM(0xb89466);
 const bx=26,bz=SZ+11;b.box(8,5,10,rd,[bx,2.5,bz]);const sh=new THREE.Shape([new THREE.Vector2(-4.6,0),new THREE.Vector2(0,3.4),new THREE.Vector2(4.6,0)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:10.6,bevelEnabled:false}).translate(0,0,-5.3),rf,[bx,5,bz]);
 for(const z of[-2.6,2.6])b.box(.1,3.4,2.4,wh,[bx-4.02,1.7,bz+z*.55]);b.box(.12,.2,5.6,wh,[bx-4.03,3.5,bz]);for(const s of[-1,1])b.box(.11,4.2,.2,wh,[bx-4.03,2.1,bz+s*1.4],[s*.6,0,0]);b.box(.1,1,1,wh,[bx-4.02,4.4,bz]);
 for(const[x,z]of[[20.5,SZ+4],[21.8,SZ+5.4],[13.5,SZ+16],[14.6,SZ+17.4],[22,SZ-6],[23.3,SZ-4.9],[13.2,SZ-9]]){b.cyl(.75,.75,1.3,hy,[x,.75,z],[0,0,PI/2],20);b.cyl(.5,.5,1.32,LM(0xc99a3a),[x,.75,z],[0,0,PI/2],16);}
 b.box(3.2,.04,60,dirt,[12.6,.03,SZ]);for(let z=-28;z<28;z+=2.4)b.box(.12,1,.12,LM(0xd9c3a0,{map:TX.wood}),[10.7,.5,SZ+z]);for(const y of[.4,.8])b.box(.06,.1,56,LM(0xd9c3a0,{map:TX.wood}),[10.7,y,SZ]);
 b.done(FARM,INK1);}
const TRC=G(scene),WAG=G(scene);{const b=new Bld(),gr=GL(0x2e8a3e,.25,.2),yl=GL(0xf2c230,.3,.3),bk=C.black;
 b.box(1.3,1.0,2.4,gr,[0,1.35,.5]);b.box(1.5,1.4,1.3,gr,[0,1.9,-.9]);b.box(1.36,.95,.06,GL(0x9fd3ff,.1,.2),[0,2.15,-.24]);b.box(1.6,.1,1.5,gr,[0,2.65,-.9]);b.cyl(.08,.1,1.2,bk,[.4,2.3,1.2]);b.box(1.5,.3,.3,C.steel,[0,1.0,1.75]);
 for(const s of[-1,1]){b.cyl(.85,.85,.5,bk,[s*.95,.85,-.9],[0,0,PI/2],24);b.cyl(.5,.5,.52,yl,[s*.95,.85,-.9],[0,0,PI/2],18);b.cyl(.45,.45,.3,bk,[s*.8,.45,1.3],[0,0,PI/2],18);b.cyl(.24,.24,.32,yl,[s*.8,.45,1.3],[0,0,PI/2],12);}
 b.done(TRC,INK1);const w=new Bld(),rd=GL(0xc0392b,.35);w.box(1.9,1.0,3.2,rd,[0,1.3,0]);w.box(1.7,.06,3.0,C.dark,[0,1.75,0]);w.box(.1,.1,1.4,bk,[0,.6,2.2]);for(const s of[-1,1])for(const z of[-1,1])w.cyl(.42,.42,.24,bk,[s*1.0,.42,z*1.0],[0,0,PI/2],18),w.cyl(.2,.2,.26,yl,[s*1.0,.42,z*1.0],[0,0,PI/2],12);
 w.done(WAG,INK1);WAG.fill=add(WAG,new THREE.BoxGeometry(1.7,.05,3.0),LM(0xffffff,{map:rep(wheatT,1,2)}),[0,1.0,0]);}
const tractor=(z,fill=0)=>{TRC.visible=WAG.visible=true;TRC.position.set(13.2,0,z);TRC.rotation.y=PI;WAG.position.set(13.2,0,z+3.6);WAG.rotation.y=PI;WAG.fill.position.y=1.0+fill*.72;};
const WZ=SZ+4.4+.0;   // wagon parked under the spout
// ----- under the grain: a wall of kernels around Tom's face (its own little set, far away)
const UG=G(scene,[0,-60,-9000]);{const kg=new THREE.SphereGeometry(.036,8,6).scale(1,.6,.6);const km=GL(0xe2b65a,.5,.0,{envMapIntensity:.4});const N=11000,im=new THREE.InstancedMesh(kg,km,N),M=new THREE.Matrix4(),c=new THREE.Color();
 for(let i=0;i<N;i++){let x=R(-2.2,2.2),y=R(-3.2,3.2),z=R(-.7,.25);const d=Math.hypot(x/.62,(y-.25)/.8);if(d<1&&z>-.35)z=-.5-R(0,.2);if(Math.hypot(x/.55,(y+.45)/.5)<1&&z>-.1)z=R(.02,.18);M.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(R(0,6),R(0,6),R(0,6))),new THREE.Vector3(1,1,1));im.setMatrixAt(i,M);c.setHSL(.115+R(-.01,.01),.5,R(.5,.66));im.setColorAt(i,c);}
 UG.add(im);add(UG,new THREE.PlaneGeometry(9,9),LM(0xffffff,{map:rep(wheatT,6,6)}),[0,0,-.85]);const lt=new THREE.PointLight(0xffd9a0,6,6);lt.position.set(.3,.6,1.6);UG.add(lt);}
// ----- banner: PROBLEM n / FIX
const ban=document.createElement('div');ban.className='lb';ban.style.cssText+='left:50%;top:13%;font-size:84px;';ui.appendChild(ban);
const BN=[[8.6,12.1,'PROBLEM 1',1],[12.1,18.2,'FIX',0],[18.2,29.8,'PROBLEM 2',1],[29.8,37.7,'FIX',0],[37.7,41.95,'PROBLEM 3',1],[41.95,46.4,'FIX',0],[46.4,50.1,'PROBLEM 4',1],[50.1,56.8,'FIX',0],[56.8,64.5,'PROBLEM 5',1],[64.5,69.1,'FIX',0]];
function banner(t){const b=BN.find(q=>t>=q[0]&&t<q[1]);if(!b){ban.style.display='none';return;}ban.style.display='block';ban.textContent=b[2];ban.style.color=b[3]?'#d62828':'#1f8a3a';ban.style.borderTopColor=b[3]?'#e53935':'#2eaa4a';const s=pop(t,b[0],.25)*(1-k(t,b[1]-.12,b[1]));ban.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-2deg)`;}
// ----- helpers
const clipAt=y=>[new THREE.Plane(new THREE.Vector3(0,1,0),-y)];
function tom(t,x,z,beats,o={}){pput(TOM,x,z,{y:o.y||0,s:o.s||1.1});prun(TOM,t,beats,{});TOM.pl.material.clippingPlanes=o.clip!=null?clipAt(o.clip):null;}
function sol(t,i,x,z,beats,o={}){const p=SOL[i];pput(p,x,z,{y:o.y||0,s:1.15,flip:o.flip});prun(p,t,beats,{ph:i});p.pl.material.clippingPlanes=o.clip!=null?clipAt(o.clip):null;}
const WALK=(e={})=>({walk:1,dir:1,eyes:'angry',brow:'angry',mouthS:'flat',...e});
const at=(r,a)=>[SX+Math.sin(a)*r,SZ+Math.cos(a)*r];
const TA=CA+CUT+.9;   // Tom's spot by the wall, on the open side
// ===== shots
const SHOTS=[
// 0: Tom jumps into the silo through the roof hatch
[0,(t,d,u)=>{SIL.closed.visible=true;const hp=SIL.hatchPos,jx=SX+hp.x,jz=SZ+hp.z,j=cl((t-.3)/1.3);SIL.lid.rotation.z=-1.6;
  const sx=lerp(jx-1.05,jx,ss(j));tom(t,sx,jz-.1,[[-1,'cheer',{eyes:'happy',mouth:.9,smile:1,mouthS:'D'}],[.9,'down',{eyes:'wide',mouthS:'O',mouth:.6}]],{y:lerp(roofY(SR*.42+1.05),hp.y,ss(j))+.7*Math.sin(j*PI)-(j>.8?(j-.8)*10:0),clip:j>.6?hp.y:null});
  const a=ez(u);CAM([lerp(SX-9,SX-7.2,a),lerp(9.5,12.5,a),lerp(SZ-9,SZ-6,a)],[SX-1,lerp(12,13.6,a),SZ],46,{blur:7,foc:lerp(13,10,a)});SHK=t>1.7&&t<2.1?.02:0;}],
// 1: an army of soldiers marches up the farm lane
[3.3,(t,d,u)=>{SIL.closed.visible=true;train(A,SZ-260+30*t);steam(0,t,q=>SZ-260+30*q);for(let i=0;i<4;i++)sol(t,i,12.4+(i%2)*.9,SZ-26-i*1.6+1.1*(t-3.3),[[3,'down',WALK()]]);
  const a=ez(u);CAM([lerp(11.4,11.0,a),lerp(.9,1.1,a),SZ-36+lerp(0,1.5,a)],[lerp(15,16,a),lerp(4.5,7,a),SZ],46,{blur:12,foc:8});}],
// 2: the silo opens up: five ways to die
[5.5,(t,d,u)=>{SIL.cut.visible=true;grain();const[tx,tz]=at(2.3,TA);tom(t,tx,tz,[[5,'scared',{eyes:'wide',mouthS:'O',mouth:.7,sweat:1}]],{y:LEV-.05});
  const an=lerp(1.5*PI-1.0,1.5*PI-.05,ez(u)),R0=lerp(14,10.5,ez(u));CAM([SX+Math.sin(an)*R0,lerp(14,12.6,ez(u)),SZ+Math.cos(an)*R0],[SX,lerp(8,9.6,ez(u)),SZ],46,{blur:6,foc:R0});}],
// 3: problem one: soldiers searching the farm
[8.6,(t,d,u)=>{SIL.closed.visible=true;sol(t,0,19.0,SZ+7.4,[[8,'point',{eyes:'angry',brow:'angry',mouth:.6,mouthS:'teeth',turn:.4}]]);sol(t,1,20.8,SZ+10.0,[[8,'fist',{eyes:'angry',turn:-.3}]]);sol(t,2,18.2,SZ+12.6-.7*(t-8.6),[[8,'down',WALK({dir:-1})]],{flip:1});sol(t,3,22.9,SZ+3.4,[[8,'lookout',{eyes:'angry'}]]);
  const a=ez(u);CAM([lerp(13.4,13.9,a),lerp(3.8,3.3,a),SZ+lerp(17.5,16.6,a)],[19.6,1.1,SZ+8.4],50,{blur:9,foc:10});}],
// 4: fix one: up the outside ladder, in through the hatch
[12.1,(t,d,u)=>{SIL.closed.visible=true;const la=CA-.45,lx=SX+Math.sin(la)*(SR+.62),lz=SZ+Math.cos(la)*(SR+.62),cy=t<14.9?lerp(.2,10.5,ez(cl((t-12.2)/2.7))):0;
  if(t<14.9){tom(t,lx,lz,[[12,'cheer',{eyes:'angry',brow:'angry',mouthS:'flat',turn:-.2}]],{y:cy});const a=ez(cl((t-12.1)/2.8));const cp=[lx-lerp(5,4.6,a)*Math.cos(la)-2.2,lerp(1.8,9.8,a),lz+lerp(5,4.6,a)*Math.sin(la)-1];CAM(cp,[lx,cy+1.2,lz],44,{blur:12,foc:Math.hypot(cp[0]-lx,cp[1]-cy-1.2,cp[2]-lz)});}
  else{const hp=SIL.hatchPos,jx=SX+hp.x,jz=SZ+hp.z;SIL.lid.rotation.z=t<16.6?-1.6:lerp(-1.6,0,ez(cl((t-16.6)/.35)));const dn=cl((t-15.3)/1.2);if(dn<1)tom(t,jx,jz,[[14,'cheer',{eyes:'wide',mouthS:'O'}]],{y:hp.y+.1-dn*1.8,clip:hp.y});
   CAM([SX+hp.x-3.6,hp.y+2.0,SZ+hp.z-2.4],[SX+hp.x,hp.y+.4,SZ+hp.z],42,{blur:14,foc:4.4});SHK=t>16.95&&t<17.3?.025:0;}}],
// 5: problem two: a tractor and wagon roll up to the spout
[18.2,(t,d,u)=>{SIL.closed.visible=true;const z=lerp(SZ+26,WZ,ez(cl((t-18.2)/3.4)));tractor(z);sol(t,0,15.2,SZ+12,[[18,'hips',{eyes:'smug',smirk:1,turn:.4}]]);
  const a=ez(u);CAM([lerp(9.4,9.8,a),lerp(1.3,2.2,a),lerp(SZ-1,SZ-2,a)],[13.2,1.5,lerp(SZ+16,SZ+6,a)],44,{blur:12,foc:Math.max(4,z+1-SZ+1)});}],
// 6: inside: the grain starts to drain down the middle like quicksand
[22.7,(t,d,u)=>{SIL.cut.visible=true;FUN=1.6*ez(cl((t-22.8)/2.6));grain();const[tx,tz]=at(1.6,TA-.5);tom(t,tx,tz,[[22,'down',{eyes:'open'}],[23.6,'scared',{eyes:'wide',mouthS:'O',mouth:.8,sweat:1}]],{y:gy(1.6,TA-.5)-.35*cl((t-23.5)/2),clip:gy(1.6,TA-.5)});
  kern(t,[[SX,LEV-FUN+.1,SZ]],{w:.6,up:.2,g:2.4,rate:3});const a=ez(u);CAM([lerp(SX-9.5,SX-8,a),lerp(13.6,13.2,a),lerp(SZ-1.5,SZ-1,a)],[SX,lerp(9.6,9.2,a),SZ],44,{blur:6,foc:lerp(10,8.6,a)});}],
// 7: knee-deep in four seconds
[25.95,(t,d,u)=>{SIL.cut.visible=true;FUN=1.6+.4*u;grain();const[tx,tz]=at(1.5,TA-.5),g0=gy(1.5,TA-.5);tom(t,tx,tz,[[25,'scared',{eyes:'wide',mouthS:'O',mouth:.9,sweat:1,tears:.3}],[27.8,'fist',{eyes:'angry',brow:'sad',mouthS:'teeth',mouth:.6,sweat:1}]],{y:g0-.35-.45*ez(cl((t-25.9)/1.4)),clip:g0});
  kern(t,[[tx,g0+.05,tz]],{w:.5,up:.25,g:1.5,rate:2});const p=pop(t,26.1,.3);CAM([tx-lerp(3.6,2.9,p),g0+1.4,tz-lerp(.6,.4,p)],[tx,g0+.55,tz],lerp(44,40,p),{blur:16,foc:lerp(3.6,2.9,p)});SHK=.006;}],
// 8: fix two: a plank on the grain, crawl on, paddle to the wall
[29.8,(t,d,u)=>{SIL.cut.visible=true;FUN=2;grain();const m=ez(cl((t-33.8)/2.4)),r=lerp(1.5,2.7,m),a=TA-.5+.3*m,[tx,tz]=at(r,a);PLK.visible=t>30.6;const pr=lerp(1.0,2.6,m),[px,pz]=at(pr,a);PLK.position.set(px,gy(pr,a)+.2+(t<31.4?lerp(.6,0,ez(cl((t-30.8)/.6))):0),pz);PLK.rotation.y=a+PI/2;
  const on=t>33.2;tom(t,on?px:tx,on?pz:tz,on?[[33,'knees',{eyes:'angry',brow:'angry',mouthS:'flat',crouch:30}],[34.3,'knees',{eyes:'angry',mouthS:'teeth',crouch:30}],[36.6,'knees',{eyes:'happy',smile:.8,crouch:20}]]:[[29,'fist',{eyes:'angry',brow:'sad',mouthS:'teeth',sweat:1}]],{y:on?gy(pr,a)+.22:gy(r,a)-.75,clip:on?null:gy(r,a)});
  if(t>34.3&&t<36.6)kern(t,[[tx,gy(r,a)+.1,tz]],{w:.5,up:.3,g:1.6});const a2=ez(u);CAM([lerp(SX-7.2,SX-6.4,a2),lerp(13,12.6,a2),lerp(SZ-3.2,SZ-2.2,a2)],[lerp(tx,SX+.2,a2*.4),LEV,lerp(tz,SZ-.6,a2*.4)],46,{blur:8,foc:lerp(7,6.6,a2)});}],
// 9: problem three: the hatch opens, a soldier looks in
[37.7,(t,d,u)=>{SIL.cut.visible=true;FUN=2;grain();const hp=SIL.hatchPos;const op=ez(cl((t-38.4)/.5));SIL.lid.rotation.z=-1.6*op;SIL.sky.visible=true;PLK.visible=true;const pr=2.6,a=TA-.2,[px,pz]=at(pr,a);PLK.position.set(px,gy(pr,a)+.2,pz);PLK.rotation.y=a+PI/2;
  const[tx,tz]=at(2.7,a);tom(t,px,pz,[[37,'knees',{eyes:'wide',mouthS:'O',mouth:.6,sweat:1,crouch:30,look:[0,-.8]}]],{y:gy(pr,a)+.22});
  SIL.cut.visible=false;SIL.closed.visible=true;SIL.sky.visible=false;sol(t,0,SX+hp.x-.95,SZ+hp.z-.55,[[37,'down',WALK({walk:0})],[38.8,'point',{eyes:'angry',brow:'angry',mouthS:'flat'}],[40.3,'scared',{eyes:'angry',brow:'angry',mouthS:'flat',look:[.3,.8]}]],{y:roofY(SR*.42+.95)-.02});
  const a2=ez(u);CAM([SX+hp.x-lerp(3.4,2.6,a2),hp.y+lerp(1.6,1.9,a2),SZ+hp.z-lerp(3.0,2.2,a2)],[SX+hp.x,hp.y+.5,SZ+hp.z],44,{blur:14,foc:lerp(4.5,3.5,a2)});SHK=t>38.9&&t<39.3?.02:0;}],
// 10: fix three: he scoops grain over himself until he disappears
[41.95,(t,d,u)=>{SIL.cut.visible=true;FUN=2;const a=TA-.2,[tx,tz]=at(2.75,a);MND={a,r:2.75,h:.55*ez(cl((t-42.6)/2.2))};grain();PLK.visible=false;const g0=gy(2.75,a);
  tom(t,tx,tz,[[41,'knees',{eyes:'angry',brow:'angry',mouthS:'flat',crouch:40}],[44.4,'knees',{eyes:'closed',mouthS:'flat',crouch:60}]],{y:g0-.15-1.0*ez(cl((t-43.0)/2.0)),clip:g0-.02});kern(t,[[tx-.3,g0,tz],[tx+.3,g0,tz]],{w:.6,up:.9,g:2.2,rate:2.6,s:1.2});
  const a2=ez(u);CAM([tx-lerp(3.2,3.8,a2),g0+lerp(2.1,2.8,a2),tz-lerp(1.4,1.8,a2)],[tx,g0+.35,tz],44,{blur:14,foc:4});}],
// 11: problem four: under the grain, he can't breathe
[46.4,(t,d,u)=>{NOT=1;pput(TOM,0,-9000+.05,{y:-60-1.32,s:1.1});prun(TOM,t,[[46,'down',{eyes:'wide',mouthS:'flat',sweat:1,brow:'sad'}],[48.8,'down',{eyes:'wide',mouthS:'wavy',sweat:1,tears:.4}]],{});TOM.pl.material.clippingPlanes=null;
  const p=pop(t,48.4,.4);CAM([lerp(0,.05,u),-59.75,-9000+lerp(2.2,1.7,u)-.3*p],[0,-59.78,-9000],40,{blur:6,foc:2});SHK=.006;}],
// 12: fix four: hands cupped for a pocket of air
[50.1,(t,d,u)=>{NOT=1;pput(TOM,0,-9000+.05,{y:-60-1.32,s:1.1});prun(TOM,t,[[50,'chin',{eyes:'closed',mouthS:'flat',mouth:0}],[52.6,'chin',{eyes:'open',mouthS:'flat',mouth:0,sweat:.5}]],{});TOM.pl.material.clippingPlanes=null;
  CAM([lerp(.2,-.1,u),-59.95,-9000+lerp(2.5,2.2,u)],[0,-60.0,-9000],40,{blur:6,foc:2.4});}],
// 13: ...and a hollow pipe pushed up through the surface
[54.0,(t,d,u)=>{SIL.cut.visible=true;FUN=2;const a=TA-.2;MND={a,r:2.75,h:.55};grain();const[tx,tz]=at(2.75,a),g0=gy(2.75,a);PIPE.visible=true;PIPE.position.set(tx+.15,g0-.7+lerp(0,.95,ez(cl((t-54.3)/.8))),tz);if(t>54.4&&t<55.2)kern(t,[[tx+.15,g0+.1,tz]],{w:.25,up:.5,g:2,rate:3});
  const a2=ez(u);CAM([tx-lerp(2.6,3.0,a2),g0+lerp(1.5,1.8,a2),tz-lerp(1.0,1.2,a2)],[tx+.1,g0+.55,tz],42,{blur:16,foc:3.2});}],
// 14: problem five: carbon dioxide pools on top of the wheat
[56.8,(t,d,u)=>{SIL.cut.visible=true;FUN=2;const a=TA-.2;MND={a,r:2.75,h:.55};grain();const[tx,tz]=at(2.75,a),g0=gy(2.75,a);PIPE.visible=true;PIPE.position.set(tx+.15,g0+.25,tz);gas(t,ez(cl((t-58.0)/2.8)));
  const a2=ez(u);CAM([lerp(SX-8.6,SX-6.6,a2),lerp(12.8,11.8,a2),lerp(SZ-2.4,SZ-1.6,a2)],[SX,LEV+.2,SZ],46,{blur:7,foc:lerp(8.7,6.8,a2)});}],
// 15: fix five: burst out, climb the inside ladder, breathe by the roof vent
[64.5,(t,d,u)=>{SIL.cut.visible=true;FUN=2;MND=null;grain();gas(t,1);const lx=SX+(SR-.55),lz=SZ,c=ez(cl((t-65.2)/2.4)),y=lerp(LEV-1.1,SH-1.85,c);VNT.visible=true;
  tom(t,lx,lz,[[64,'cheer',{eyes:'wide',mouthS:'O',mouth:.8,sweat:1}],[65.4,'cheer',{eyes:'angry',brow:'angry',mouthS:'flat'}],[68.1,'cheer',{eyes:'happy',smile:1,mouth:.8,mouthS:'D'}]],{y,clip:y<LEV-.1?LEV:null});
  const a2=ez(u);CAM([lerp(SX-4.6,SX-4.0,a2),lerp(11.0,12.0,a2),lerp(SZ-1.6,SZ-1.0,a2)],[lx,y+1.0,lz],44,{blur:10,foc:lerp(9,7.6,a2)});}],
// 16: the soldiers leave (evening)
[69.1,(t,d,u)=>{EVE=1;SIL.closed.visible=true;for(let i=0;i<4;i++)sol(t,i,12.6+(i%2)*.9,SZ-8-i*1.7-1.3*(t-69.1),[[69,'down',WALK({dir:-1,eyes:'open',brow:'flat'})]],{flip:1});
  const a=ez(u);CAM([lerp(16.5,16,a),lerp(2.2,2.6,a),SZ-3],[13,1.6,SZ-14],46,{blur:10,foc:11});}],
// 17: Tom climbs out at sunset
[70.3,(t,d,u)=>{EVE=1;SIL.closed.visible=true;const hp=SIL.hatchPos;SIL.lid.rotation.z=-1.6*ez(cl((t-70.4)/.4));const up=ez(cl((t-70.6)/.9));tom(t,SX+hp.x-.95+.95*(1-up),SZ+hp.z-.1,[[70,'cheer',{eyes:'happy',smile:1,mouth:.8,mouthS:'D'}],[72.6,'hips',{eyes:'smug',smirk:1,turn:-.3}]],{y:lerp(hp.y-1.6,roofY(SR*.42+.95),up),clip:up<.98?hp.y:null});
  const a=ez(u);CAM([lerp(SX-6.5,SX-10,a),lerp(14.2,16.2,a),lerp(SZ-5.5,SZ-8,a)],[SX+hp.x,hp.y+1,SZ+hp.z],lerp(42,46,a),{blur:lerp(14,10,a),foc:lerp(7,11,a)});}],
];
let EVE=0,NOT=0;const FIN=74.9,CUTS=SHOTS.map(s=>s[0]).slice(1);
// ===== captions
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/purpose|kill|soldiers|hatch|quicksand|knee-deep|plank|wall|disappears|breathe|air|pipe|carbon|vent|sunset|first/;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:88px;-webkit-text-stroke:13px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(t>=74)c=PHR[PHR.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;capEl.style.top=(t>=46.4&&t<54)?'31%':'72%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('KNEE-DEEP IN 4 SEC',50,22,70,26.4,29.6,1);label('CO₂',58,40,90,59.6,64.3,1);
function update(t){
  for(const g of ALL)g.visible=false;for(const p of Object.values(P))p.g.visible=false;TOM.g.visible=false;SOL.forEach(s=>s.g.visible=false);EX.forEach(e=>{e.g.visible=false;e.g.position.y=0;});SHP.forEach(g=>g.visible=false);YARD.visible=false;for(const a of[STM[0],STM[1],DST,SPK,GAS,KER])a.forEach(s=>s.visible=false);
  SIL.closed.visible=SIL.cut.visible=false;SIL.sky.visible=false;SIL.lid.rotation.z=0;PLK.visible=PIPE.visible=false;VNT.visible=false;TRC.visible=WAG.visible=false;FUN=0;MND=null;
  let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0])i++;const a=SHOTS[i][0],b=i+1<SHOTS.length?SHOTS[i+1][0]:FIN;EVE=0;NOT=0;SHK=0;DOORS.visible=false;
  if(!(i>=5&&i<=15))tractor(WZ,1);else if(i>5)tractor(WZ,cl((t-22.8)/20));
  SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));
  SIL.hf.visible=SIL.closed.visible;mood(EVE?'eve':'day');scene.fog.far=420;
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){const z=j%3===2;if(z)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();world();TILES.forEach(T=>T.g.visible=!NOT);STNS.forEach(s=>s.g.visible=!NOT&&Math.abs(s.n*TL+40-camera.position.z)<420);
  const d=new THREE.Vector3();camera.getWorldDirection(d);const tx=camera.position.x+d.x*10,tz=camera.position.z+d.z*10;const sd=EVE?[-24,15,-30]:[-24,34,22];const big=camera.position.y>9?60:24;const sc=sun.shadow.camera;if(sc.right!==big){sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.far=big>30?300:130;sc.updateProjectionMatrix();}const mq=big>30?2.5:1;sun.position.set(tx+sd[0]*mq,sd[1]*mq+(camera.position.y>9?12:0),tz+sd[2]*mq);sun.target.position.set(tx,camera.position.y>9?8:0,tz);
  caption(t);banner(t);for(const o of LBL){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
  document.getElementById('fade').style.opacity=0;
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),...BN.map(b=>[b[0],b[3]?'thud':'ding']),[1.9,'thud'],[17.0,'thud'],[38.9,'thud'],[54.6,'pop'],[71.0,'sparkle']];
window.PURE=1;
window.STAT=()=>renderer.info.render;window.ready=true;
