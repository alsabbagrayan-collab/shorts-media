// ===== FLOOD CAST (helper B): Dutch farmers, French soldiers, hand props (3D, ink), and an instanced marching army.
// Appended after a_head.js + puppet.js. Globals: X_P, X_axePose, X_axe, X_musketPose, X_musket, X_flag, X_ARMY, X_hideAll.
// ---- puppets (same look in every shot)
const X_OUT={
  axeman:{coat:'#6b3f22',sleeve:'#f6f1e6',shirt:'#f6f1e6',collar:'point',collarC:'#f6f1e6',kerchief:'#d8322a',buttons:'#e8c14a',shorts:'#6f8299',cap:'beret',capC:'#1d1a22',hairS:'short',hair:'#d9a640',stubble:1,glove:'#ffffff',boot:'#e8b45a',sole:'#a8742e',stitch:1},
  wife:{coat:'#2f4f7a',blouse:'#fbf6ee',sleeve:'#fbf6ee',collar:'round',collarC:'#fbf6ee',skirt:1,skirtC:'#c8322a',apron:'#fbf6ee',cap:'bandana',capC:'#fbf6ee',hairS:'bun',hair:'#c98a3a',lash:1,lips:'#c23a3a',blushS:.6,glove:'#ffffff',boot:'#e8b45a',sole:'#a8742e'},
  farmer1:{coat:'#4f7a3a',sleeve:'#efe6d2',shirt:'#efe6d2',collar:'point',collarC:'#efe6d2',belt:'#5a3a1e',shorts:'#7a5a3a',cap:'straw',beard:'#7a4a22',must:'#7a4a22',hairS:'short',hair:'#7a4a22',glove:'#ffffff',boot:'#e8b45a',sole:'#a8742e',stitch:1},
  farmer2:{coat:'#8a3a2a',sleeve:'#efe6d2',shirt:'#efe6d2',collar:'point',collarC:'#efe6d2',kerchief:'#2f6fbf',shorts:'#4a5468',cap:'beret',capC:'#3d5a7a',must:'#c8642a',stubble:1,freckles:1,hairS:'short',hair:'#c8642a',glove:'#ffffff',boot:'#e8b45a',sole:'#a8742e'},
  dutchOff:{coat:'#2b2a33',shirt:'#f6f1e6',lapel:1,buttons:'#e8c14a',cuff:'#e8c14a',sash:'#ff7a1a',kerchief:'#ff8a1e',cap:'tricorn',capC:'#1d1a22',must:'#5a3a22',hairS:'short',hair:'#5a3a22',glove:'#f1e6d0',boot:'#151515',stitch:1},
  french1:{coat:'#2f55b0',collar:'point',collarC:'#2f55b0',webbing:'#f4f1ea',buttons:'#e8c14a',cuff:'#d8322a',belt:'#f4f1ea',shorts:'#24345e',cap:'tricorn',capC:'#151418',must:'#3a2a20',hairS:'short',hair:'#3a2a20',glove:'#ffffff',boot:'#151515',stitch:1},
  french2:{coat:'#2f55b0',collar:'point',collarC:'#2f55b0',webbing:'#f4f1ea',buttons:'#e8c14a',cuff:'#d8322a',belt:'#f4f1ea',shorts:'#24345e',cap:'tricorn',capC:'#151418',stubble:1,hairS:'short',hair:'#8a5a2a',glove:'#ffffff',boot:'#151515',stitch:1},
  frenchOff:{coat:'#24398a',shirt:'#f6f1e6',lapel:1,dbl:'#e8c14a',rings:'#e8c14a',cuff:'#e8c14a',buttons:'#e8c14a',sash:'#f4f1ea',cap:'tricorn',capC:'#151418',must:'#4a2a16',hairS:'long',hair:'#4a2a16',glove:'#f1e6d0',boot:'#151515',stitch:1},
};
// tricorn hats get a cockade (rosette) painted over the hat badge, after every prun
function X_cockade(P,c1,c2){const q=P._pose;if(!q)return;const x=P.x,UY=(q.crouch||0)+cl(q.sit||0)*26+(q.bob||0),hs=P.o.headS||1,sq=q.sq||0;
  x.save();x.translate(60,34);x.translate(300,1170);x.rotate(q.lean||0);x.scale(1+sq*.5,1-sq);x.translate(-300,-1170);x.translate(300,555+UY+(q.hdrop||0));x.rotate(q.tilt||0);x.scale(hs,hs);x.translate(-300,-555);
  const cx=300+(q.turn||0)*8,cy=418-122;x.lineJoin='round';
  x.beginPath();for(let i=0;i<=24;i++){const a=i/24*2*PI,r=i%2?40:46;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}x.closePath();x.fillStyle=c1;x.fill();x.lineWidth=9;x.strokeStyle=PINK;x.stroke();
  x.beginPath();x.arc(cx,cy,20,0,2*PI);x.fillStyle=c2;x.fill();x.lineWidth=6;x.stroke();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.arc(cx-8,cy-8,6,0,2*PI);x.fill();x.restore();P.tex.needsUpdate=true;}
{const X_prun0=prun;prun=function(P,...a){const r=X_prun0(P,...a);if(P.xPost)P.xPost(P);return r;};}
const X_P={};for(const k of Object.keys(X_OUT))X_P[k]=pup(X_OUT[k]);for(const k in X_P)X_P[k].g.visible=false;
for(const k of['french1','french2','frenchOff'])X_P[k].xPost=P=>X_cockade(P,'#fbf8f0','#e8c14a');X_P.dutchOff.xPost=P=>X_cockade(P,'#ff7a1a','#fbf8f0');
// ---- small helpers
const X_V=()=>new THREE.Vector3();
function X_frame(P,a,b,lift){// world basis for a prop lying in the puppet's picture plane: y along a->b, z toward the camera
  const n=new THREE.Vector3(Math.sin(P.g.rotation.y),0,Math.cos(P.g.rotation.y)),y=b.clone().sub(a);if(y.lengthSq()<1e-6)y.set(0,1,0);y.normalize();
  const x=new THREE.Vector3().crossVectors(y,n).normalize(),z=new THREE.Vector3().crossVectors(x,y);return{x,y,z,n};}
function X_place(o,pos,B,s,flip,depth){o.visible=true;o.position.copy(pos).addScaledVector(B.n,depth*s);o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.x,B.y,B.z));o.scale.set(s*flip,s,s);}
const X_fists=new Map();
function X_fist(P,side,pos,B){let f=X_fists.get(P);if(!f){f={};for(const sd of['L','R']){const b=new Bld();b.sph(.05,GL(P.o.glove||'#ffffff',.5,0),[0,0,0],[1.05,.9,.75]);f[sd]=b.done(scene,INK(.012));f[sd].visible=false;}X_fists.set(P,f);}
  const g=f[side],s=P.g.scale.y||1;g.visible=true;g.position.copy(pos).addScaledVector(B.n,.07*s);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.x,B.y,B.z));g.scale.setScalar(s);}
// ---- AXE: X_axePose(swing) -> beat extras for prun; X_axe(P,swing) draws the axe in the hands (call after prun)
// swing 0 = raised up behind the head, 1 = chopped down in front (axe head near the ground on the puppet's right)
const X_axeA=sw=>lerp(-2.0,.6,ez(cl(sw)));   // handle angle on screen (canvas, y down)
function X_axePose(sw){const e=ez(cl(sw)),u=1-e,a=X_axeA(sw);
  const hR=[u*u*455+2*u*e*470+e*e*382,u*u*505+2*u*e*470+e*e*720],hL=[hR[0]-60*Math.cos(a),hR[1]-60*Math.sin(a)];return{hR,hL,noSwing:1,touch:1};}   // left hand below the right, near the knob
const X_axeM=(()=>{const b=new Bld(),wood=GL('#b07a40',.45,0),steel=GL('#a7b0bb',.22,.8),edge=GL('#f4f7fa',.1,.95),band=GL('#3a3d44',.4,.4);
  b.cyl(.024,.03,1.05,wood,[0,.35,0]);b.sph(.036,wood,[0,-.18,0],[1,.8,1]);   // handle + knob
  b.box(.1,.13,.05,steel,[.0,.82,0]);b.box(.06,.12,.045,band,[-.07,.82,0]);   // eye + poll
  const sh=new THREE.Shape();sh.moveTo(.04,.05);sh.quadraticCurveTo(.13,.07,.22,.16);sh.quadraticCurveTo(.29,0,.22,-.16);sh.quadraticCurveTo(.13,-.07,.04,-.05);sh.closePath();
  const eg=new THREE.Shape();eg.moveTo(.2,.155);eg.quadraticCurveTo(.27,0,.2,-.155);eg.lineTo(.22,-.16);eg.quadraticCurveTo(.29,0,.22,.16);eg.closePath();
  const ex=(S,d)=>new THREE.ExtrudeGeometry(S,{depth:d,bevelEnabled:true,bevelThickness:.005,bevelSize:.005,bevelSegments:1,curveSegments:14}).translate(0,0,-d/2);
  b.a(ex(sh,.03),steel,[0,.82,0]);b.a(ex(eg,.036),edge,[0,.82,0]);
  return b;})();
const X_axes=new Map();
function X_axe(P,sw){let g=X_axes.get(P);if(!g){g=X_axeM.done(scene,INK(.016));X_axes.set(P,g);}
  P.g.updateMatrixWorld(true);const R=phand(P,'R'),s=P.g.scale.y||1,fl=P.pl.scale.x<0?-1:1,ry=P.g.rotation.y,a=X_axeA(sw);
  const d=new THREE.Vector3(Math.cos(ry)*Math.cos(a)*fl,-Math.sin(a),-Math.sin(ry)*Math.cos(a)*fl),L=R.clone().addScaledVector(d,-.095*s),B=X_frame(P,R,R.clone().add(d));
  X_place(g,R,B,s,fl,sw<.3?-.06:.05);X_fist(P,'R',R,B);X_fist(P,'L',L,B);return g;}
// ---- MUSKET: mode 'port' (across the body) | 'shoulder' (upright on the right shoulder)
function X_musketPose(m='port'){return m==='shoulder'?{hR:[418,700],hL:[205,860],noSwing:1,touch:1}:{hR:[372,800],hL:[236,640],noSwing:1,touch:1};}
const X_musM=(()=>{const b=new Bld(),wood=GL('#7a4a24',.4,0),steel=GL('#5a606c',.3,.7),brass=GL('#d9a53a',.25,.6);
  b.box(.07,.36,.1,wood,[0,.03,0]);b.box(.05,.5,.06,wood,[0,.45,.0]);b.cyl(.02,.022,1.05,steel,[0,1.12,.01],null,12);
  b.box(.075,.03,.105,brass,[0,-.15,0]);b.box(.03,.08,.05,steel,[0,.34,.045]);b.cyl(.026,.026,.03,brass,[0,1.4,.01],null,12);b.cyl(.026,.026,.03,brass,[0,.85,.01],null,12);
  return b;})();
const X_muss=new Map();
function X_musket(P,m='port'){P.g.updateMatrixWorld(true);let g=X_muss.get(P);if(!g){g=X_musM.done(scene,INK(.012));X_muss.set(P,g);}
  const R=phand(P,'R'),L=phand(P,'L'),s=P.g.scale.y||1,fl=P.pl.scale.x<0?-1:1;let B;
  if(m==='shoulder'){const ry=P.g.rotation.y,tl=.2*fl,d=new THREE.Vector3(Math.cos(ry)*Math.sin(tl),Math.cos(tl),-Math.sin(ry)*Math.sin(tl));B=X_frame(P,R,R.clone().add(d));
    const p=R.clone().addScaledVector(B.y,-.12*s);X_place(g,p,B,s,1,.05);X_fist(P,'R',R,B);}
  else{B=X_frame(P,R,L);const p=R.clone().addScaledVector(B.y,-.3*s);X_place(g,p,B,s,1,.05);X_fist(P,'R',R,B);X_fist(P,'L',L,B);}
  return g;}
// ---- FLAG: French royal white flag with gold fleurs-de-lis, on a pole held upright in one hand. X_flag(P,t,{side:'L'})
function X_fleur(q,x,y,s,c='#e8c14a'){q.save();q.translate(x,y);q.scale(s,s);q.beginPath();
  q.moveTo(0,-60);q.bezierCurveTo(22,-34,22,-8,6,10);q.lineTo(-6,10);q.bezierCurveTo(-22,-8,-22,-34,0,-60);   // centre petal
  for(const d of[-1,1]){q.moveTo(d*6,6);q.bezierCurveTo(d*26,-16,d*58,-20,d*56,8);q.bezierCurveTo(d*54,22,d*40,20,d*36,10);q.bezierCurveTo(d*40,2,d*32,-2,d*22,10);q.closePath();}
  q.rect(-26,10,52,12);q.moveTo(-6,22);q.lineTo(6,22);q.lineTo(12,46);q.lineTo(-12,46);q.closePath();
  for(const d of[-1,1]){q.moveTo(d*8,22);q.bezierCurveTo(d*20,30,d*28,38,d*30,46);q.lineTo(d*16,46);q.closePath();}
  q.fillStyle=c;q.fill();q.lineWidth=5;q.strokeStyle='#5a3a10';q.lineJoin='round';q.stroke();q.restore();}
const X_flagTex=ctex(512,360,(q,w,h)=>{q.fillStyle='#fbf8f0';q.fillRect(0,0,w,h);const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.25)');gr.addColorStop(1,'rgba(150,140,120,.18)');q.fillStyle=gr;q.fillRect(0,0,w,h);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){if((i+j)%2)continue;X_fleur(q,70+i*124,70+j*112,.9);}X_fleur(q,256,180,1.25);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)if((i+j)%2){X_fleur(q,70+i*124,70+j*112,.55);}
  q.lineWidth=18;q.strokeStyle='#e8c14a';q.strokeRect(9,9,w-18,h-18);q.lineWidth=3;q.strokeStyle='#5a3a10';q.strokeRect(1.5,1.5,w-3,h-3);q.strokeRect(18,18,w-36,h-36);});
const X_clothGeo=()=>new THREE.PlaneGeometry(1.2,.84,20,6).translate(.6,0,0);
function X_wave(geo,t,amp=.07,ph=0){const p=geo.attributes.position,b=geo.userData.b||(geo.userData.b=p.array.slice());for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1];p.setXYZ(i,x-.04*x*x,y-.06*x*x,amp*x*Math.sin(x*5.5-t*7+ph)+amp*.4*x*Math.sin(y*3+t*4.3));}p.needsUpdate=true;geo.computeVertexNormals();}
const X_flags=new Map();
function X_flag(P,t,o={}){P.g.updateMatrixWorld(true);const side=o.side||'L';let F=X_flags.get(P);
  if(!F){const b=new Bld(),wood=GL('#8a5a2a',.45,0),gold=GL('#e8c14a',.22,.7);b.cyl(.025,.028,2.9,wood,[0,.95,0],null,12);b.lat([[0,0],[.05,.02],[.03,.08],[.012,.2],[0,.24]],gold,[0,2.4,0]);b.sph(.045,gold,[0,-.52,0]);
    const g=b.done(scene,INK(.012)),geo=X_clothGeo(),cl1=add(g,geo,new THREE.MeshStandardMaterial({map:X_flagTex,side:THREE.DoubleSide,roughness:.6,envMap:ENV,envMapIntensity:.5}),[.03,2.0,0]);
    const ink=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0x140f0c,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:4,polygonOffsetUnits:4}));ink.scale.set(1.02,1.04,1);ink.position.set(.022,2.0,-.006);g.add(ink);
    F={g,geo};X_flags.set(P,F);}
  const H=phand(P,side),s=P.g.scale.y||1,up=H.clone().add(new THREE.Vector3(0,1,0)),B=X_frame(P,H,up);X_place(F.g,H,B,s,P.pl.scale.x<0?-1:1,-.06);
  X_wave(F.geo,t,.07,o.ph||0);X_fist(P,side,H,B);return F.g;}
// ---- ARMY: instanced cute soldiers (blue coat, white crossbelts, black tricorne, musket + bayonet), drummers and flag bearers.
const X_A=(()=>{const N=1600,NS=96;let sd=12345;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const part=(geo,col,M)=>{let g=geo.index?geo.toNonIndexed():geo.clone();for(const n of Object.keys(g.attributes))if(!['position','normal'].includes(n))g.deleteAttribute(n);if(M)g.applyMatrix4(M);
    const c=new THREE.Color(col),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
  const T=(p,r=[0,0,0],s=[1,1,1])=>new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r||[0,0,0]))),new THREE.Vector3(...(s||[1,1,1])));
  const BL='#2f55b0',WH='#f4f1ea',SK='#f8d6b4',HT='#16151a',RD='#d8322a',GD='#e8c14a';
  const C=(rt,rb,h,s=16)=>new THREE.CylinderGeometry(rt,rb,h,s),S=(r)=>new THREE.SphereGeometry(r,14,10),Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
  const body=mergeGeometries([part(C(.19,.28,.56),BL,T([0,1.0,0])),part(C(.21,.19,.36),BL,T([0,1.44,0])),part(C(.245,.245,.06),WH,T([0,.96,0])),
    part(C(.07,.06,.5),BL,T([.27,1.32,0],[0,0,.14])),part(C(.07,.06,.5),BL,T([-.27,1.32,0],[0,0,-.14])),part(C(.075,.075,.1),RD,T([.305,1.07,0],[0,0,.14])),part(C(.075,.075,.1),RD,T([-.305,1.07,0],[0,0,-.14])),
    part(S(.06),SK,T([.315,.98,.02])),part(S(.06),SK,T([-.315,.98,.02])),
    part(Bx(.065,.78,.03),WH,T([0,1.3,.2],[0,0,.58])),part(Bx(.065,.78,.03),WH,T([0,1.3,.2],[0,0,-.58])),part(Bx(.065,.78,.03),WH,T([0,1.3,-.2],[0,0,.58])),part(Bx(.065,.78,.03),WH,T([0,1.3,-.2],[0,0,-.58])),
    part(S(.032),GD,T([0,1.3,.225])),part(Bx(.12,.09,.05),WH,T([0,1.61,.11])),
    part(S(.175),SK,T([0,1.78,0])),part(S(.026),'#1a1210',T([.062,1.8,.158])),part(S(.026),'#1a1210',T([-.062,1.8,.158])),part(S(.04),'#f4a0a0',T([.1,1.74,.13],null,[1,.6,.4])),part(S(.04),'#f4a0a0',T([-.1,1.74,.13],null,[1,.6,.4])),
    part(C(.27,.27,.05,3),HT,T([0,1.9,-.02],[0,PI,0])),part(C(.15,.18,.13),HT,T([0,1.98,0])),part(C(.272,.272,.012,3),GD,T([0,1.925,-.02],[0,PI,0]))]);
  const leg=mergeGeometries([part(Bx(.13,.42,.15),'#232a40',T([0,-.2,0])),part(Bx(.11,.36,.12),'#3a3a44',T([0,-.6,0])),part(Bx(.13,.08,.24),'#111',T([0,-.82,.04]))]);
  const tilt=T([-.33,1.0,.06],[-.1,0,.06]);
  const mus=mergeGeometries([part(Bx(.07,.42,.1),'#7a4a24',T([0,0,0])),part(C(.022,.022,1.15,8),'#4a4e58',T([0,.78,.01])),part(Bx(.075,.03,.105),GD,T([0,-.2,0]))]).applyMatrix4(tilt);
  const bay=new THREE.ConeGeometry(.018,.32,6).translate(0,1.52,.01).applyMatrix4(tilt);
  const drum=mergeGeometries([part(C(.17,.17,.24,18),BL,T([0,1.0,.33],[.5,0,0])),part(C(.18,.18,.04,18),RD,T([0,1.1,.39],[.5,0,0])),part(C(.18,.18,.04,18),RD,T([0,.9,.27],[.5,0,0])),part(C(.165,.165,.25,18),'#fbf8f0',T([0,1.0,.33],[.5,0,0])),
    part(C(.012,.012,.42,6),'#e8c99a',T([.14,1.28,.38],[.5,0,-.7])),part(C(.012,.012,.42,6),'#e8c99a',T([-.14,1.28,.38],[.5,0,.7]))]);
  const pole=mergeGeometries([part(C(.025,.028,2.6,8),'#8a5a2a',T([.3,1.6,.08])),part(new THREE.ConeGeometry(.05,.2,8),GD,T([.3,3.0,.08]))]);
  const cloth=new THREE.PlaneGeometry(1.0,.7,10,1).translate(.5,0,0);{const p=cloth.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,.08*x*Math.sin(x*6));p.setY(i,p.getY(i)-.06*x*x);}cloth.computeVertexNormals();cloth.translate(.32,2.5,.08);}
  const VC=(r=.38,m=.05)=>GL('#ffffff',r,m,{vertexColors:true});
  const mk=(geo,mat,n,ink)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;m.count=0;scene.add(m);let k=null;if(ink){k=new THREE.InstancedMesh(geo,INK(ink),n);k.frustumCulled=false;k.count=0;k.instanceMatrix=m.instanceMatrix;scene.add(k);}return{m,k};};
  const R={body:mk(body,VC(),N,.026),leg:mk(leg,VC(.6,0),2*N,.022),mus:mk(mus,VC(.3,.25),N,.014),bay:mk(bay,GL('#e6edf4',.12,.95),N),drum:mk(drum,VC(.3,.05),NS,.02),pole:mk(pole,VC(.35,.3),NS,.014),
    cloth:mk(cloth,new THREE.MeshStandardMaterial({map:X_flagTex,side:THREE.DoubleSide,roughness:.6,envMap:ENV,envMapIntensity:.5}),NS)};
  R.cloth.m.castShadow=false;
  const rnd=[];for(let i=0;i<N;i++)rnd.push([rr(),rr(),rr(),rr(),rr(),rr()]);
  return{N,NS,R,rnd};})();
// ---- soldier billboards: the same flat puppet look as the general, baked once into an atlas (walk frames + standing), one instanced plane each
const X_SB=(()=>{const CW=360,CH=600,COLS=6,ROWS=5,NW=8,at=document.createElement('canvas');at.width=CW*COLS;at.height=CH*ROWS;const ax=at.getContext('2d');let cell=0;
  const gun=(P,front)=>{const x=P.x,h=P.handR||[418,700];x.save();x.lineCap='round';x.lineJoin='round';
    let bx,by,tx,ty;if(front){bx=h[0]+18;by=1140;tx=h[0]+40;ty=330;}else{bx=h[0]+34;by=h[1]+150;tx=h[0]-78;ty=h[1]-520;}
    const L=Math.hypot(tx-bx,ty-by),ux=(tx-bx)/L,uy=(ty-by)/L,nx=-uy,ny=ux,P2=(k,o)=>[bx+ux*k+nx*o,by+uy*k+ny*o];
    const poly=(pts,fill,lw)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fillStyle=fill;x.fill();x.lineWidth=lw;x.strokeStyle=PINK;x.stroke();};
    poly([P2(0,-17),P2(0,17),P2(L*.36,12),P2(L*.36,-9)],'#8a5428',10);            // stock
    poly([P2(L*.3,-6),P2(L*.3,6),P2(L*.86,5),P2(L*.86,-5)],'#4a4e58',9);           // barrel
    poly([P2(L*.84,-3),P2(L*.84,4),P2(L*1.05,0)],'#e6edf4',7);                      // bayonet
    x.fillStyle='#e8c14a';x.beginPath();x.arc(...P2(L*.33,0),9,0,2*PI);x.fill();x.restore();};
  const bake=(o,musket)=>{const P=pup(o);P.g.visible=false;P.lwFix=2.1;P.xPost=Q=>X_cockade(Q,'#fbf8f0','#e8c14a');const base=cell;
    const put=front=>{if(musket)gun(P,front);const c=cell++,cx=(c%COLS)*CW,cy=Math.floor(c/COLS)*CH;ax.drawImage(P.c,cx,cy,CW,CH);};
    for(let i=0;i<NW;i++){prun(P,1,[[0,'down',{walk:1,dir:1,eyes:'open',smile:.4,...(musket?X_musketPose('shoulder'):{})}]],{wph:i/NW*2*PI});put(0);}
    prun(P,1.5,[[0,'down',{eyes:'open',smile:.4,...(musket?{hR:[425,800],noSwing:1,touch:1}:{})}]]);put(1);
    prun(P,2,[[0,'down',{eyes:'open',smile:.6,brows:.3,...(musket?{hR:[425,800],noSwing:1,touch:1}:{})}]]);put(1);
    P.c.width=P.c.height=1;P.tex.dispose();scene.remove(P.g);return base;};
  const sets=[bake(X_OUT.french1,1),bake(X_OUT.french2,1),bake(X_OUT.french1,0)];
  const tex=new THREE.CanvasTexture(at);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const HT=1.95,N=X_A.N,geo=new THREE.PlaneGeometry(HT*.6,HT).translate(0,HT/2,0),aC=new Float32Array(N*3);geo.setAttribute('aCell',new THREE.InstancedBufferAttribute(aC,3));
  const mat=new THREE.MeshBasicMaterial({map:tex,alphaTest:.35,side:THREE.DoubleSide});
  mat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aCell;').replace('#include <uv_vertex>',
    `#include <uv_vertex>\n vMapUv=vec2(aCell.x+(aCell.z>.5?1.-uv.x:uv.x)*${(1/COLS).toFixed(6)},aCell.y+uv.y*${(1/ROWS).toFixed(6)});`);};
  const m=new THREE.InstancedMesh(geo,mat,N);m.frustumCulled=false;m.count=0;scene.add(m);
  const shM=new THREE.InstancedMesh(new THREE.CircleGeometry(.34,20).rotateX(-PI/2).translate(0,.02,0),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}),N);shM.frustumCulled=false;shM.count=0;scene.add(shM);
  const setCell=(i,c,flip)=>{aC[i*3]=(c%COLS)/COLS;aC[i*3+1]=1-(Math.floor(c/COLS)+1)/ROWS;aC[i*3+2]=flip?1:0;};
  return{sets,NW,m,shM,setCell,attr:geo.attributes.aCell};})();
const X_ARMY=(()=>{const{N,NS,R,rnd}=X_A,M=new THREE.Matrix4(),M2=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S1=new THREE.Vector3(1,1,1),Z=new THREE.Matrix4().makeScale(0,0,0);
  const legM=(base,s,a,out)=>out.multiplyMatrices(base,M2.compose(V.set(s*.1,.86,0),Q.setFromEuler(E.set(a,0,0)),S1));
  const LM2=new THREE.Matrix4();
  function hide(){for(const k in R){R[k].m.count=0;if(R[k].k)R[k].k.count=0;}X_SB.m.count=X_SB.shM.count=0;}
  const SB=X_SB,CR=new THREE.Vector3();
  function set(t,o={}){camera.updateMatrixWorld();CR.setFromMatrixColumn(camera.matrixWorld,0);const x0=o.x||0,z0=o.z||0,y0=o.y||0,rows=o.rows||12,cols=o.cols||20,sp=o.spacing||1.4,yaw=o.yaw||0,mv=o.march??1.2,st=o.state||'march',t0=o.t0||0;
    const fx=Math.sin(yaw),fz=Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
    let cx=x0,cz=z0;const walkT=st==='march'?t-t0:0;if(st==='march'){cx+=fx*mv*walkT;cz+=fz*mv*walkT;}
    const blocks=[{dx:0,dz:0,rows,cols},...(o.blocks||[]).map(b=>({rows,cols,...b}))];
    let n=0,ns=0,nb=0;const rate=Math.max(mv,.6)/.72*PI;
    for(const bk of blocks)for(let r=0;r<bk.rows;r++)for(let c=0;c<bk.cols;c++){if(n>=N)break;const q=rnd[n%N],edge=(r===bk.rows-1||c===0||c===bk.cols-1);
      if(r===bk.rows-1&&q[5]<.35)continue;if((c===0||c===bk.cols-1)&&r>2&&q[5]<.15)continue;   // ragged back row and flanks
      const jit=edge?.3:.16;let u=(c-(bk.cols-1)/2)*sp+bk.dx+(q[0]-.5)*jit*sp,w=-r*sp+bk.dz+(q[1]-.5)*jit*sp;
      let face=yaw,lean=0,legA=0,bob=0,wob=0,wk=0;const ph=(st==='march'?walkT:t)*rate+(q[2]-.5)*.5;
      if(st==='march'){wk=1;legA=.42*Math.sin(ph);bob=.035*Math.abs(Math.cos(ph));lean=.05;wob=.03*Math.sin(ph+q[3]*6);}
      else if(st==='stand'){wob=.05*Math.sin(t*.7+q[3]*9)*(q[4]>.7?1:.3);lean=.01*Math.sin(t+q[2]*7);}
      else if(st==='stop'){const dt=Math.max(0,t-t0),rd=.35+r*.12,k2=cl(dt/rd);   // front stops first, the rows behind walk on a step and bunch up
        w=w-(-r*sp)*0+(r*sp)*.3*ez(cl((dt-.1*r)/(1.2)))*1;const walking=dt<rd+.1*r?1-k2:0;wk=walking>.05;legA=.4*Math.sin(dt*rate+(q[2]-.5))*walking;
        const jl=Math.exp(-dt*1.2);lean=-.12*Math.sin(cl(dt/.5)*PI)*(r===0?1:.5)+.03*Math.sin(t*3+q[3]*9)*(1-jl*.5);
        wob=(q[4]-.5)*.5*ez(cl(dt/1.5))+.06*Math.sin(t*2.3+q[3]*9);u+=.12*Math.sin(t*1.7+q[2]*9)*ez(cl(dt/1.2));w+=.1*Math.sin(t*1.3+q[4]*9)*ez(cl(dt/1.2));}
      else if(st==='retreat'){const dt=Math.max(0,t-t0),tr=ez(cl((dt-q[3]*.5)/.6));face=yaw+PI*tr;wk=tr>.2;const go=Math.max(0,dt-.6-q[3]*.5);w-=mv*go*(1+.15*(q[4]-.5));legA=(tr>.2?.45:0)*Math.sin(dt*rate*1.2+q[2]);bob=.04*Math.abs(legA);lean=.06*tr;wob=.06*Math.sin(t*2+q[3]*9);}
      const px=cx+rx*u+fx*w,pz=cz+rz*u+fz*w;
      M.compose(V.set(px,y0,pz),Q.setFromEuler(E.set(0,face,0,'YXZ')),S1);
      const drummer=false,bearer=r===1&&bk.cols>6&&(c===Math.floor(bk.cols/2)||c===Math.floor(bk.cols/5)||c===Math.floor(bk.cols*4/5))&&ns<NS;
      {const base=SB.sets[drummer||bearer?2:(q[0]<.5?0:1)],walking=wk;
        const wp=st==='retreat'?Math.max(0,t-t0)*rate*1.2+q[2]:st==='stop'?Math.max(0,t-t0)*rate+(q[2]-.5):ph;
        const fr=walking?base+(((Math.floor(wp/(2*PI)*SB.NW)%SB.NW)+SB.NW)%SB.NW):base+SB.NW+(q[4]>.6?1:0);
        const flip=walking?(Math.sin(face)*CR.x+Math.cos(face)*CR.z)<0:q[3]>.5;SB.setCell(n,fr,flip);
        M2.compose(V.set(px,y0,pz),Q.setFromEuler(E.set(0,Math.atan2(camera.position.x-px,camera.position.z-pz),0)),S1);SB.m.setMatrixAt(n,M2);
        M2.makeTranslation(px,y0,pz);SB.shM.setMatrixAt(n,M2);}
      if(drummer||bearer){R.mus.m.setMatrixAt(n,Z);R.bay.m.setMatrixAt(n,Z);
        if(drummer){R.drum.m.setMatrixAt(nb,M);nb++;}
        if(bearer){R.pole.m.setMatrixAt(ns,M);M2.compose(V.set(.3,0,.08),Q.setFromEuler(E.set(0,.25*Math.sin(t*1.6+q[3]*6),0)),S1).premultiply(M);M2.multiply(LM2.makeTranslation(-.3,0,-.08));R.cloth.m.setMatrixAt(ns,M2);ns++;}}
      else{R.mus.m.setMatrixAt(n,M);R.bay.m.setMatrixAt(n,M);}
      n++;}
    const cnt=(k,c)=>{R[k].m.count=c;R[k].m.instanceMatrix.needsUpdate=true;if(R[k].k)R[k].k.count=c;};
    cnt('body',0);cnt('leg',0);cnt('mus',0);cnt('bay',0);SB.m.count=SB.shM.count=n;SB.m.instanceMatrix.needsUpdate=SB.shM.instanceMatrix.needsUpdate=true;SB.attr.needsUpdate=true;cnt('drum',nb);cnt('pole',ns);cnt('cloth',ns);
    return{count:n,cx,cz};}
  return{set,hide,R:X_A.R};})();
X_ARMY.hide();
// hide every cast object (call at the start of every frame)
function X_hideAll(){for(const k in X_P)X_P[k].g.visible=false;for(const m of[X_axes,X_muss])for(const g of m.values())g.visible=false;for(const F of X_flags.values())F.g.visible=false;
  for(const f of X_fists.values()){f.L.visible=f.R.visible=false;}X_ARMY.hide();}
