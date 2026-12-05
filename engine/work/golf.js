// ===== GOLF TEST: object-first style (hero prop, cutaway airflow, flat paper cut-out character, one continuous camera) =====
const SET=KIT.set({ground:'grass',hills:'green',far:'tree.round',pieces:[['tree.round',-4.5,-7,1.3],['tree.round',-2.6,-12.5,1.5],['tree.round',-7,-14,1.6],['tree.round',9,-20,1.7],['tree.round',3,-26,1.4],['tree.round',20,-30,1.8],['tree.round',10,-40,2]]});
const dust=G(scene);for(let i=0;i<30;i++){const d=glow(dust,0xfff3d0,.05+rnd()*.07,[0,0,0],false);d.material.opacity=.25+rnd()*.3;d.u=[rnd(),rnd(),rnd(),rnd()];}
const people=[],pets=[];
// ---------- course pieces: tee box, fairway stripes, green with flag, bunker
const COURSE=G(scene);
{const fw=ctex(256,1024,(x,w,h)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#5fae3c':'#6dbd47';x.fillRect(0,i*h/16,w,h/16);}});
 const f=add(COURSE,new THREE.PlaneGeometry(4.5,15),M(0xffffff,{map:fw,roughness:.95}),[2.7,.012,-5.8]);f.rotation.set(-PI/2,0,Math.atan2(5.4,11.8));f.castShadow=false;
 const tb=add(COURSE,new THREE.CircleGeometry(1.3,40),M(0x79c552,{roughness:.9}),[0,.015,0]);tb.rotation.x=-PI/2;tb.scale.set(1,.7,1);tb.castShadow=false;
 const gn=add(COURSE,new THREE.CircleGeometry(2.2,48),M(0x86d45a,{roughness:.85}),[5.6,.02,-11.8]);gn.rotation.x=-PI/2;gn.castShadow=false;
 const bk=add(COURSE,new THREE.CircleGeometry(1.0,40),M(0xf0dca8,{roughness:1}),[3.6,.02,-10.2]);bk.rotation.x=-PI/2;bk.scale.set(1.6,.8,1);bk.castShadow=false;
 cyl(COURSE,.035,2.6,BM(0xf4f1ea),[5.6,1.3,-11.8],1);
 const fl=add(COURSE,new THREE.PlaneGeometry(.9,.55,12,1),BM(0xe53935,{side:THREE.DoubleSide}),[6.05,2.3,-11.8]);fl.name='flag';
 const hole=add(COURSE,new THREE.CircleGeometry(.09,20),BM(0x101010),[5.6,.025,-11.8]);hole.rotation.x=-PI/2;}
const FLAG=COURSE.getObjectByName('flag'),FLAG0=FLAG.geometry.attributes.position.array.slice();

// ---------- hero prop: a golf ball with real dimples (pushed into the surface), and the same ball smooth
const BR=.07;
function dimpleGeo(n,depth,rad){const g=new THREE.SphereGeometry(BR,160,120),p=g.attributes.position,C=[],ga=PI*(3-Math.sqrt(5));
  for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*ga;C.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));}
  const v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let best=9;for(const c of C){const d=1-v.dot(c);if(d<best)best=d;}const ang=Math.acos(1-best);
    const s=ang<rad?1-depth*(1-(ang/rad)**2):1;p.setXYZ(i,v.x*BR*s,v.y*BR*s,v.z*BR*s);}
  g.computeVertexNormals();return g;}
const BALLM=new THREE.MeshStandardMaterial({color:0xfbfaf6,roughness:.28,metalness:0,envMapIntensity:1});
const BALL=G(scene);const ballD=add(BALL,dimpleGeo(330,.09,.105),BALLM);const ballS=add(BALL,new THREE.SphereGeometry(BR,64,48),BALLM);
add(BALL,new THREE.SphereGeometry(BR*1.06,40,30),OUTM);
const TEE=G(scene);cyl(TEE,.012,.09,BM(0xd9a441),[0,.045,0],0,.006);cyl(TEE,.03,.012,BM(0xd9a441),[0,.095,0],0,.012);TEE.position.set(0,0,.3);

// ---------- flat paper cut-out golfer (drawn like a sticker: thick ink outline, flat colours)
const INK='#1b1411';
function olFill(x,fill,lw=12){x.fillStyle=fill;x.fill();x.lineWidth=lw;x.strokeStyle=INK;x.lineJoin='round';x.stroke();}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r);}
const golferT=ctex(600,1200,(x)=>{
  // shoes
  for(const sx of[205,395]){x.beginPath();x.ellipse(sx,1150,62,30,0,0,2*PI);olFill(x,'#f4f1ea');x.beginPath();x.ellipse(sx,1150,62,30,0,PI*1.05,PI*1.95);x.fillStyle='#7a3d1c';x.fill();}
  // plaid trousers
  for(const[lx]of[[205],[305]]){rr(x,lx-15,760,110,375,26);olFill(x,'#c0392b');x.save();x.clip();x.strokeStyle='rgba(255,220,120,.55)';x.lineWidth=6;for(let i=0;i<8;i++){x.beginPath();x.moveTo(lx-20,780+i*48);x.lineTo(lx+100,780+i*48);x.stroke();}x.strokeStyle='rgba(30,20,20,.35)';for(let i=0;i<4;i++){x.beginPath();x.moveTo(lx+i*30,760);x.lineTo(lx+i*30,1140);x.stroke();}x.restore();}
  // polo shirt with collar and buttons
  rr(x,150,470,300,330,70);olFill(x,'#2e86de');x.beginPath();x.moveTo(300,470);x.lineTo(235,470);x.lineTo(268,545);x.closePath();olFill(x,'#f4f1ea',9);x.beginPath();x.moveTo(300,470);x.lineTo(365,470);x.lineTo(332,545);x.closePath();olFill(x,'#f4f1ea',9);
  x.fillStyle=INK;for(const by of[520,560])x.beginPath(),x.arc(300,by,7,0,2*PI),x.fill();rr(x,150,770,300,40,12);olFill(x,'#5b3a1e',10);
  // head: tall bean
  x.beginPath();x.ellipse(300,290,140,182,0,0,2*PI);olFill(x,'#f7e6c4',13);
  x.fillStyle='#f3a9a0';x.globalAlpha=.6;x.beginPath();x.ellipse(215,345,26,16,0,0,2*PI);x.fill();x.beginPath();x.ellipse(385,345,26,16,0,0,2*PI);x.fill();x.globalAlpha=1;
  // eyes
  for(const ex of[252,348]){x.beginPath();x.ellipse(ex,282,32,40,0,0,2*PI);olFill(x,'#ffffff',9);x.fillStyle=INK;x.beginPath();x.ellipse(ex+6,290,15,19,0,0,2*PI);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(ex+11,282,6,0,2*PI);x.fill();}
  x.lineWidth=14;x.lineCap='round';x.strokeStyle=INK;x.beginPath();x.moveTo(218,222);x.quadraticCurveTo(250,205,282,220);x.stroke();x.beginPath();x.moveTo(318,220);x.quadraticCurveTo(350,205,382,222);x.stroke();
  // nose and big mustache
  x.lineWidth=9;x.beginPath();x.moveTo(300,300);x.quadraticCurveTo(318,340,298,352);x.stroke();
  x.beginPath();x.moveTo(300,368);x.bezierCurveTo(260,350,205,365,200,405);x.bezierCurveTo(240,395,270,398,300,385);x.bezierCurveTo(330,398,360,395,400,405);x.bezierCurveTo(395,365,340,350,300,368);olFill(x,'#5a3a22',9);
  x.beginPath();x.moveTo(275,418);x.quadraticCurveTo(300,432,325,418);x.lineWidth=8;x.stroke();
  // flat cap with brim
  x.beginPath();x.moveTo(160,215);x.bezierCurveTo(165,95,320,70,430,150);x.bezierCurveTo(455,170,455,205,440,215);x.closePath();olFill(x,'#2d6a4f',12);
  x.beginPath();x.moveTo(300,212);x.bezierCurveTo(380,200,470,205,500,230);x.bezierCurveTo(470,245,380,240,300,232);x.closePath();olFill(x,'#24543f',11);
  x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=5;x.beginPath();x.moveTo(210,150);x.quadraticCurveTo(300,110,400,150);x.stroke();
});
// arms + club (one sticker, pivot at the shoulders)
const armsT=ctex(600,1000,(x)=>{
  x.lineCap='round';
  // shaft and club head
  x.strokeStyle=INK;x.lineWidth=26;x.beginPath();x.moveTo(300,330);x.lineTo(300,690);x.stroke();x.strokeStyle='#c9ced6';x.lineWidth=12;x.beginPath();x.moveTo(300,330);x.lineTo(300,690);x.stroke();
  x.beginPath();x.moveTo(282,675);x.lineTo(345,700);x.quadraticCurveTo(372,712,358,742);x.lineTo(285,735);x.closePath();olFill(x,'#3b3f47',10);
  // arms: sleeves then forearms meeting at the grip
  for(const sx of[205,395]){x.lineWidth=74;x.strokeStyle=INK;x.beginPath();x.moveTo(sx,50);x.lineTo(sx+(300-sx)*.45,170);x.stroke();x.lineWidth=56;x.strokeStyle='#2e86de';x.stroke();
    x.lineWidth=58;x.strokeStyle=INK;x.beginPath();x.moveTo(sx+(300-sx)*.45,170);x.lineTo(300,320);x.stroke();x.lineWidth=40;x.strokeStyle='#f7e6c4';x.stroke();}
  x.beginPath();x.ellipse(300,320,46,40,0,0,2*PI);olFill(x,'#f4f1ea',10);
});
const CARDM=t=>new THREE.MeshBasicMaterial({map:t,alphaTest:.5,transparent:true,side:THREE.DoubleSide});
const GOLF=G(scene);const PX=1/686;
const body=add(GOLF,new THREE.PlaneGeometry(600*PX,1200*PX),CARDM(golferT),[0,600*PX,0]);body.castShadow=false;
const SHO=G(GOLF,[0,(1200-500)*PX,.01]);const arms=add(SHO,new THREE.PlaneGeometry(600*PX,1000*PX).translate(0,-(500-40)*PX,0),CARDM(armsT),[0,0,0]);arms.castShadow=false;
const blob=add(GOLF,new THREE.CircleGeometry(.42,30),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22,depthWrite:false}),[0,.02,0]);blob.rotation.x=-PI/2;blob.scale.set(1,.45,1);
GOLF.position.set(0,0,-.08);

// ---------- airflow cutaway: moving dashed streamlines, wake swirls
const dashT=ctex(256,8,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.7,'rgba(255,255,255,.55)');g.addColorStop(.93,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,.35)');x.fillStyle=g;x.fillRect(0,0,w,h);},[1,1]);dashT.wrapS=THREE.RepeatWrapping;
const FLOW=G(scene);const FLOWM=[];const ln0=[];
const Y0=[.008,.022,.04,.062,.09,.125,.17];
function sLine(y0,m){const s=Math.sign(y0),a=Math.abs(y0),pts=[];
  const xsep=lerp(0,.55*BR,m),w0=lerp(1.0*BR,.55*BR,m),slope=lerp(.32,-.05,m);
  for(let x=-.42;x<=.62;x+=.01){let lo=a,hi=a+BR*1.25;for(let i=0;i<30;i++){const mid=(lo+hi)/2,f=mid*(1-BR*BR/(x*x+mid*mid))-a;if(f>0)hi=mid;else lo=mid;}let y=(lo+hi)/2;
    if(x>xsep){const wk=Math.max(BR*.2,w0+slope*(x-xsep))*ez(cl((x-xsep)/.05));y=Math.max(y,wk+a*.55);}pts.push(new THREE.Vector3(x,s*y,0));}
  return new THREE.CatmullRomCurve3(pts);}
let flowM=-1;
const LINES=[];for(const y0 of Y0)for(const sg of[-1,1]){const mt=new THREE.MeshBasicMaterial({map:dashT.clone(),color:0xe8fbff,transparent:true,depthWrite:false});mt.map.repeat.set(3,1);mt.map.wrapS=THREE.RepeatWrapping;mt.map.needsUpdate=true;
  const ln=new THREE.Mesh(new THREE.BufferGeometry(),mt);ln.userData.line=1;ln.userData.y0=sg*y0;ln.userData.ph=rnd();FLOW.add(ln);LINES.push(ln);}
function buildFlow(m){if(Math.abs(m-flowM)<.004)return;flowM=m;for(const ln of LINES){ln.geometry.dispose();ln.geometry=new THREE.TubeGeometry(sLine(ln.userData.y0,m),150,.0055,6,false);}}
const swT=ctex(128,128,(x,w,h)=>{x.strokeStyle='#fff';x.lineWidth=7;x.lineCap='round';x.beginPath();for(let a=0;a<4.2*PI;a+=.1){const r=4+a*4.2;x.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r);}x.stroke();});
const PANEL=add(FLOW,new THREE.PlaneGeometry(2.2,2.2),new THREE.MeshBasicMaterial({color:0x0d2a4a,transparent:true,opacity:.9,depthWrite:false}),[0.05,0,-.12]);PANEL.castShadow=false;
const WAKE=glow(FLOW,0xff5544,1,[0,0,0],false);WAKE.material.opacity=.0;const SW=[];for(let i=0;i<9;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:swT,color:0xff7a6b,transparent:true,depthWrite:false}));s.u=[rnd(),rnd(),rnd()];FLOW.add(s);SW.push(s);}
// motion trail behind the flying ball
const TRAIL=G(scene);const TR=[];for(let i=0;i<26;i++){const s=glow(TRAIL,0xffffff,.05,[0,0,0],false);TR.push(s);}

// ---------- ball flight: tee -> green, with a slow-motion freeze in the middle for the cutaway
const TEEP=new THREE.Vector3(0,.1+BR,.3),LAND=new THREE.Vector3(5.35,BR,-11.55);
function flightU(t){if(t<5.6)return 0;if(t<8.6)return .36*(1-Math.pow(1-(t-5.6)/3,2.2));if(t<15)return .36+.012*(t-8.6)/6.4;return Math.min(1,.372+.628*ez(cl((t-15)/2.6)));}
function ballAt(u,out){out.lerpVectors(TEEP,LAND,u);out.y+=5*4*u*(1-u);return out;}
const VD=new THREE.Vector3(LAND.x-TEEP.x,0,LAND.z-TEEP.z).normalize(),VN=new THREE.Vector3(VD.z,0,-VD.x);if(VN.x<0)VN.negate();

// ---------- one continuous camera (smooth path through keys; no hard cuts)
function camAt(t,bp){let p,l,f;
  if(t<3.4){const a=lerp(.9,-.5,ez(t/3.4));p=new THREE.Vector3(Math.sin(a)*.62,.16+.06*ez(t/3.6),.3+Math.cos(a)*.62);l=new THREE.Vector3(0,.15,.25);f=38;}
  else if(t<5.6){const x=ez(cl((t-3.4)/1.2));p=new THREE.Vector3(lerp(Math.sin(-.5)*.62,.3,x),lerp(.22,1.05,x),lerp(.3+Math.cos(-.5)*.62,3.3,x));l=new THREE.Vector3(0,lerp(.15,.75,x),lerp(.25,0,x));f=lerp(38,44,x);}
  else{const chase=bp.clone().addScaledVector(VD,-1.1).addScaledVector(VN,.5).add(new THREE.Vector3(0,.25,0)),side=bp.clone().addScaledVector(VN,1.25).add(new THREE.Vector3(0,.01,0)),wide=new THREE.Vector3(3.0,1.5,-6.4);
    const x1=ez(cl((t-5.75)/1.1)),x2=ez(cl((t-8.2)/1.0)),x3=ez(cl((t-15.1)/1.6));
    const start=new THREE.Vector3(.3,1.05,3.3);p=start.lerp(chase,x1).lerp(side,x2).lerp(wide,x3);
    l=new THREE.Vector3(0,.75,0).lerp(bp,ez(cl((t-5.6)/.5)));if(t>15)l.lerp(new THREE.Vector3(5.5,.35,-11.6),ez(cl((t-15)/1.2)));f=lerp(lerp(44,40,x1),30,x2*(1-x3));if(x3>0)f=lerp(f,44,x3);}
  return [p,l,f];}

const XC=[];
function update(t){
  env('day');BLUR=.8;CAPY=t<3.6?80:64;SET.update(t);
  const fr=x=>x-Math.floor(x);
  // flag flutter
  {const a=FLAG.geometry.attributes.position;for(let i=0;i<a.count;i++){const x0=FLAG0[i*3],u=(x0+.45)/.9;a.setZ(i,Math.sin(t*7-u*5)*.08*u);}a.needsUpdate=true;}
  // swing: address -> backswing -> strike at 5.6 -> follow through
  let sw=0;if(t>4.3&&t<5.25)sw=lerp(0,2.35,ez((t-4.3)/.95));else if(t>=5.25&&t<5.6)sw=lerp(2.35,0,Math.pow((t-5.25)/.35,1.6));else if(t>=5.6)sw=lerp(0,-2.5,1-Math.pow(1-cl((t-5.6)/.45),2));
  SHO.rotation.z=sw;GOLF.rotation.y=.12*Math.sin(t*.8)*(t<3.9?1:.3);body.rotation.z=t>5.6?-.06*ez(cl((t-5.6)/.4)):.015*Math.sin(t*2.1);
  // ball
  const u=flightU(t),bp=ballAt(u,new THREE.Vector3());BALL.position.copy(bp);BALL.rotation.set(t>5.6?(t-5.6)*-14:0,0,t>5.6?(t-5.6)*4:0);if(t>8.6&&t<15)BALL.rotation.set(-38-(t-8.6)*1.5,0,12);
  const m=t<11.2?0:t<12.2?ez((t-11.2)/1.0):1;          // 0 = smooth ball, 1 = dimpled ball
  const smoothShow=t>9.2&&t<11.2;ballD.visible=!smoothShow;ballS.visible=smoothShow;
  BALL.scale.setScalar(1+.18*bump(t,9.05,9.45)+.18*bump(t,11.05,11.45));
  // impact flash + shake
  const hitS=hit(t,5.6,.5);
  // trail while flying fast
  TR.forEach((s,i)=>{const uu=Math.max(0,u-i*.004);s.visible=t>5.62&&(t<8.4||t>15.05)&&u<.995;ballAt(uu,s.position);s.material.opacity=.55*(1-i/TR.length);s.scale.setScalar(.09*(1-i/TR.length*.6));});
  // cutaway flow
  const fOn=k(t,8.7,9.2)*(1-k(t,14.6,15.0));FLOW.visible=fOn>0;
  if(FLOW.visible){buildFlow(m);FLOW.position.copy(bp);    // local frame: +x = air flowing past (opposite to flight), y up, z toward the camera side
    const X=VD.clone().negate(),Z=VN.clone(),Y=new THREE.Vector3().crossVectors(Z,X);FLOW.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));
    FLOW.children.forEach(c=>{if(c.userData.line){c.material.map.offset.x=c.userData.ph-t*.55;c.scale.setScalar(1);c.material.opacity=1;c.visible=fOn>.02;c.scale.y=fOn;}});
    {const wl=lerp(.55,.2,m),ww=lerp(2.2,1.0,m)*BR;WAKE.position.set(BR*.6+wl/2,0,0);WAKE.scale.set(wl*1.5,ww*2.4,1);WAKE.material.opacity=.55*fOn;PANEL.material.opacity=.9*fOn;}const nS=Math.round(lerp(9,3,m));SW.forEach((s,i)=>{const on=i<nS;s.visible=on&&fOn>.3;if(!on)return;const ph=fr(s.u[0]+t*.35);const wd=lerp(1.0,.5,m)*BR;
      s.position.set(lerp(.7,.4,m)*BR+ph*lerp(.45,.18,m),(s.u[1]-.5)*2*wd*(.6+ph*.8),.0);s.material.rotation=-t*6*(s.u[2]>.5?1:-1);s.scale.setScalar(lerp(.085,.04,m)*(.7+.6*s.u[2])*(1+ph*.5));s.material.opacity=(1-ph)**2;});}
  // camera
  const [p,l,f]=camAt(t,bp);camera.position.copy(p).add(new THREE.Vector3(Math.sin(t*71),Math.cos(t*83),0).multiplyScalar(hitS));camera.lookAt(l);camera.fov=f;camera.updateProjectionMatrix();
  BLUR=t<3.6?2.2:t<5.6?lerp(2.2,.8,k(t,3.6,5)):t>8.6&&t<15?1.6:.8;
  dust.children.forEach((d,i)=>{d.position.set(camera.position.x-2.6+5.2*fr(d.u[0]+t*.012*(i%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),camera.position.z-6+4*d.u[2]);});
  caption(t);labels(t);
}
label('SMOOTH BALL',50,24,150,9.3,11.0,'badge',-4);label('DIMPLES',50,24,150,11.3,14.6,'gbadge',3);label('HUGE WAKE = DRAG',50,80,96,9.8,11.0,'red',-2);label('TINY WAKE',50,80,96,12.0,14.6,'green',2);label('2x FARTHER',50,30,190,16.0,17.9,'ha',-5);
XC.push([5.6,'thud'],[9.05,'pop'],[11.05,'sparkle'],[17.4,'ding']);
