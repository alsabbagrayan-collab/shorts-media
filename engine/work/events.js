// ===== EVENT SHOTS: big story moments as ready-made SH.* shots (load after lib.js, puppet.js, shots.js).
// Use them in a SHOTS list like any library shot: [a,b,'fire',{A,B,t:[x,0,z],...}].
//   o.t  = where the event happens in the set ([x,0,z] = on the floor), o.A / o.B = characters (either may be null: the event then plays alone),
//   o.pA / o.pB = pose beats (relative to the shot start) that replace the built-in acting, o.hit = punch shake time, o.s = event scale,
//   o.P  = parent group for the event's objects (default: scene).
// Each event builds its 3D objects lazily ONCE (the first frame it plays, with a fixed seed so every render worker builds the same thing)
// and keeps them in its own group. EVHIDE() hides every event object. SHOTS() calls EVHIDE() itself each frame (wrapped below), so an event
// never leaks into the next shot; call EVHIDE() yourself only if you play an SH.* event outside SHOTS.
// The story's update(t) must still call env(...) and set BLUR each frame before SHOTS (all stories do): SH.time tints sky and lights and
// SH.map sets BLUR=0 / fog off, for that frame only.

// ---- PH: tiny real-time physics. Metres, seconds, y up, g = 9.8. Every function is a pure function of time, so any frame renders on its own.
//  PH.drop(h)            seconds to fall h metres from rest: sqrt(2h/g). 30 cm = 0.25 s = 7.4 frames at 30 fps; 1 m = 0.45 s = 13.6 frames.
//  PH.vup(h)             launch speed (m/s) that rises exactly h metres
//  PH.toss(t,t0,h,y0=0)  y of a throw from y0 at t0 that peaks h above y0 (at t0+PH.drop(h)) and keeps falling on the same parabola (no floor)
//  PH.fall(t,t0,h0,o)    a body dropped from h0 above a floor. o.v0 start speed up (0), o.e bounciness (.35), o.n max bounces (3) ->
//                        {y (height above the floor), vy, air, land (time of the latest floor contact or null), iv (impact speed there), n, rest}
//  PH.body(t,t0,p0,v0,o) full 3D throw from p0 [x,y,z] with velocity v0 [vx,vy,vz]. Bounces on y=o.floor (0) with o.e (.3), keeps 1-o.fr (.45)
//                        of its ground speed per bounce, then slides/rolls to a stop at o.roll m/s^2 (6; ~1.5 rolls like a can, 10 stops like a box) ->
//                        {p:[x,y,z], air, land, iv, n, rest, d (ground distance so far: roll angle = d/radius), t1 (first contact), tr (rest time)}
//  PH.land(t,tl,o)       squash & stretch for a landing at tl -> {sx,sy}: o.squash (.25) on contact, back through a small stretch, still after
//                        2+o.settle (3) frames. Scale the squash with impact speed: {squash:.25*Math.min(1,iv/4)}.
//  PH.drag(tau,v0,vt)    vertical displacement after tau s of a light thing (paper, banknote) thrown up at v0 that falls at terminal speed vt
//  PH.spin(tau,t1,w)     tumble angle that spins at w rad/s in the air and reaches exactly 0 at the first contact t1 (so it lands in its rest pose)
const PH={g:9.8,fps:30,
  drop:h=>Math.sqrt(2*Math.max(0,h)/9.8),
  vup:h=>Math.sqrt(2*9.8*Math.max(0,h)),
  toss(t,t0,h,y0=0){if(t<=t0)return y0;const s=t-t0;return y0+PH.vup(h)*s-PH.g*s*s/2;},
  fall(t,t0,h0,o={}){const g=PH.g,e=o.e??.35,nm=o.n??3;let v=o.v0||0,y=h0,st=t0,n=0,land=null,iv=0;
    if(t<t0)return{y:h0,vy:0,air:false,land,iv,n,rest:false};
    for(;;){const T=(v+Math.sqrt(v*v+2*g*y))/g;if(t-st<T){const s=t-st;return{y:y+v*s-g*s*s/2,vy:v-g*s,air:true,land,iv,n,rest:false};}
      st+=T;iv=Math.sqrt(v*v+2*g*y);land=st;n++;y=0;v=e*iv;if(n>nm||v<.25)return{y:0,vy:0,air:false,land,iv,n,rest:true};}},
  body(t,t0,p0,v0,o={}){const g=PH.g,e=o.e??.3,fr=o.fr??.45,fl=o.floor||0,nm=o.n??3,dec=o.roll??6;
    let x=p0[0],z=p0[2],y=Math.max(0,p0[1]-fl),vx=v0[0],vy=v0[1],vz=v0[2],tc=t0,n=0,land=null,iv=0,d=0,t1=null;
    if(t<=t0)return{p:[p0[0],p0[1],p0[2]],air:false,land,iv,n,rest:false,d:0,t1:null,tr:null};
    for(;;){const T=(vy+Math.sqrt(vy*vy+2*g*y))/g;
      if(t-tc<T){const q=t-tc;return{p:[x+vx*q,fl+y+vy*q-g*q*q/2,z+vz*q],air:true,land,iv,n,rest:false,d:d+Math.hypot(vx,vz)*q,t1:t1??tc+T,tr:null};}
      x+=vx*T;z+=vz*T;d+=Math.hypot(vx,vz)*T;tc+=T;iv=Math.sqrt(vy*vy+2*g*y);land=tc;if(t1==null)t1=tc;n++;y=0;vy=e*iv;vx*=1-fr;vz*=1-fr;
      if(n>nm||vy<.3){const sp=Math.hypot(vx,vz),ts=dec>0?sp/dec:0,q=Math.min(t-tc,ts),s=sp*q-dec*q*q/2,ux=sp?vx/sp:0,uz=sp?vz/sp:0;
        return{p:[x+ux*s,fl,z+uz*s],air:false,land,iv,n,rest:t-tc>=ts,d:d+s,t1,tr:tc+ts};}}},
  land(t,tl,o={}){if(tl==null||t<tl)return{sx:1,sy:1};const sq=o.squash??.25,T=(2+(o.settle??3))/PH.fps,u=(t-tl)/T;if(u>=1)return{sx:1,sy:1};
    const sy=1-sq*Math.cos(u*1.5*Math.PI)*Math.pow(1-u,1.2);return{sx:1/Math.sqrt(sy),sy};},
  drag(tau,v0,vt){if(tau<=0)return 0;const g=PH.g,k=vt/g;return -vt*tau+(v0+vt)*k*(1-Math.exp(-tau/k));},
  spin(tau,t1,w){return t1==null?w*tau:w*Math.max(0,t1-tau);}};

// map data (same file lottery-14 uses: world country rings + unnamed US state rings). Missing file = the map shows ocean only.
let EVMAPD=null;try{EVMAPD=await (await fetch('stories/lottery-14.map.json')).json();}catch(e){console.warn('events.js: no map data',e);}
const EV={roots:[],light:null,night:0};
// hide every event object (SHOTS calls this every frame)
function EVHIDE(){for(const g of EV.roots)g.visible=false;if(EV.light)EV.light.intensity=0;
  if(EV.night){const n=document.getElementById('night');if(n)n.style.opacity=0;EV.night=0;}
  if(EV.obj){EV.obj.position.copy(EV.obj.userData.evBase);EV.obj=null;}}
{const _S0=SHOTS;SHOTS=(t,list,base)=>{EVHIDE();return _S0(t,list,base);};}
// a camera probe (glides, motion blur) runs an event shot again after it drew: keep what it shows/hides from leaking into the frame
{const _P0=_probe;_probe=(T,s,b)=>{const V=[];for(const r of EV.roots)r.traverse(o=>V.push(o,o.visible));try{return _P0(T,s,b);}finally{for(let i=0;i<V.length;i+=2)V[i].visible=V[i+1];}};}

{
const {B,C,S,TT,tx,rod,O}=LIB.H,LT=LIB.T,STR=LIB.stripes,TXT=LIB.text,DEC=LIB.decal;
const V3=THREE.Vector3,UPV=new V3(0,1,0),_v=[0,1,2,3,4,5].map(()=>new V3()),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_e=new THREE.Euler(),_o3=new THREE.Object3D();
const hr=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);},R2=(i,a,b)=>a+(b-a)*hr(i);   // stable per-index random (render-order safe)
const nz=(t,p)=>.5*Math.sin(t*11.3+p)+.3*Math.sin(t*6.7+p*2.1)+.2*Math.sin(t*23.1+p*.7);                     // flicker noise -1..1
const own=(c,o={})=>new THREE.MeshToonMaterial({color:c,gradientMap:TGR,...o});                                 // unshared toon material (safe to animate)
const TO=(P,r,tb,c,p,ol=O,arc=2*PI)=>add(P,new THREE.TorusGeometry(r,tb,10,32,arc),TT(c),p,ol&&new THREE.TorusGeometry(r,tb+ol,10,32,arc));
const seg=(m,a,b)=>{_v[0].set(...a);_v[1].set(...b);const d=_v[1].clone().sub(_v[0]),l=d.length()||1e-4;m.position.copy(_v[0]).add(_v[1]).multiplyScalar(.5);m.quaternion.setFromUnitVectors(UPV,d.divideScalar(l));m.scale.set(1,l,1);};
const spr=(P,map,col,addv=false,op=1,fog=true)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,color:col,transparent:true,depthWrite:false,opacity:op,fog,blending:addv?THREE.AdditiveBlending:THREE.NormalBlending}));s.renderOrder=addv?22:21;P.add(s);return s;};
const lerpA=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u)),col3=(a,b,c,f)=>f<.5?new THREE.Color(a).lerp(new THREE.Color(b),f*2):new THREE.Color(b).lerp(new THREE.Color(c),f*2-1);
const L3=(a,b,c,f)=>f<.5?lerp(a,b,f*2):lerp(b,c,f*2-1);
// textures, made once with their own seed
const EVT={},_tex=(k,f)=>EVT[k]||(EVT[k]=(()=>{const s0=seed;seed=4242+k.length*977;const r=f();seed=s0;return r;})());
const puffT=()=>_tex('puff',()=>ctex(128,128,(x)=>{for(let i=0;i<9;i++){const a=rnd()*2*PI,r=rnd()*24,cx=64+Math.cos(a)*r,cy=64+Math.sin(a)*r*.8,rr=24+rnd()*20,g=x.createRadialGradient(cx,cy,0,cx,cy,rr);
  g.addColorStop(0,'rgba(255,255,255,.6)');g.addColorStop(.55,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,rr,0,7);x.fill();}}));
// ---- build an event once: fixed seed, own group, ink outlines + sharp layer, registered for EVHIDE
const _mk=(key,o,build)=>{if(EV[key])return EV[key];const s0=seed;let h=7;for(const ch of key)h=(h*31+ch.charCodeAt(0))%2000000000;seed=h+1;
  const e=build(o);seed=s0;(o.P||scene).add(e.root);if(e.sharp!==false)both(e.root);EV.roots.push(e.root);if(e.bg){scene.add(e.bg);EV.roots.push(e.bg);}e.root.visible=false;return EV[key]=e;};
const _show=(e,T,s=1)=>{e.root.visible=true;if(T)e.root.position.set(T[0],T[1],T[2]);e.root.scale.setScalar(s);};
// ---- staging helpers
// camera that frames world points in a 9:16 frame: subjects kept inside the middle 80% of the width (any fov). o.yaw (0 = looking down -z),
// o.el camera height above the look point, o.pad metres of air around each point, o.k distance multiplier, o.ly look-height offset.
const _fr=(pts,o={})=>{const yw=o.yaw||0,r=[Math.cos(yw),-Math.sin(yw)],f=[-Math.sin(yw),-Math.cos(yw)],tv=Math.tan(camera.fov*PI/360),th=tv*9/16,pad=o.pad??.3;
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9,y0=1e9,y1=-1e9;for(const p of pts){const a=p[0]*r[0]+p[2]*r[1],b=p[0]*f[0]+p[2]*f[1];a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
  const ac=(a0+a1)/2,bc=(b0+b1)/2,yc=lerp(y0,y1,o.yc??.5);let d=o.dmin||1.4;
  for(const p of pts){const a=p[0]*r[0]+p[2]*r[1],b=p[0]*f[0]+p[2]*f[1];d=Math.max(d,(Math.abs(a-ac)+pad)/(.8*th)-(b-bc),(Math.abs(p[1]-yc)+pad*.6)/(.86*tv)-(b-bc));}
  d*=o.k||1;const lx=r[0]*ac+f[0]*bc,lz=r[1]*ac+f[1]*bc,el=o.el??.15;return[lx-f[0]*d,yc+el,lz-f[1]*d,lx,yc+(o.ly||0),lz];};
const _fitD=(w,h)=>{const tv=Math.tan(camera.fov*PI/360);return Math.max(w/(2*.8*tv*9/16),h/(2*.86*tv));};
const _pp=(x,z,h=1.95)=>[[x,0,z],[x,h,z]];                                                   // a standing puppet as frame points
const _rgt=F=>{const dx=F[3]-F[0],dz=F[5]-F[2],l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l];};   // camera right on the ground [x,z]
const _cam=(o,t,F0,F1,u,sh=0)=>cam(F0,F1,u,t,o.drift??.012,sh+(o.hit!=null?hit(t,o.a+o.hit):0));
const _put=(P,t,o,x,z,beats,dflt,ph=0,po)=>{if(!P)return;pput(P,x,z,po);prun(P,t,_rel(o,beats,dflt),{ph});};
// world position of a puppet's hand (after prun this frame), and the reverse: the pose hand target that lands the hand on a world point
const _hand=(P,s='R',out=new V3())=>{const h=P._pose&&P._pose['h'+s];if(!h)return out.copy(P.g.position).setY(1);P.g.updateMatrixWorld(true);const wd=P.HT*P.W/P.H;
  return out.set(((h[0]+60)/P.W-.5)*wd,(.5-(h[1]+34)/P.H)*P.HT,.02).applyMatrix4(P.pl.matrixWorld);};
const _aim=(P,w)=>{P.g.updateMatrixWorld(true);const n=_v[2].set(0,0,1).transformDirection(P.pl.matrixWorld),p0=P.pl.getWorldPosition(_v[3]),d=_v[4].copy(w).sub(camera.position),den=d.dot(n);
  const s=Math.abs(den)<1e-6?1:_v[5].copy(p0).sub(camera.position).dot(n)/den,hp=camera.position.clone().addScaledVector(d,s);P.pl.worldToLocal(hp);const wd=P.HT*P.W/P.H;
  return[cl((hp.x/wd+.5)*P.W-60,-40,640),cl((.5-hp.y/P.HT)*P.H-34,250,1120)];};
// soft puff sprite at life u (0..1): rises, grows, fades
const _puff=(s,p,u,sz,op,rise=.5,drift=0)=>{s.visible=u>=0&&u<1;if(!s.visible)return;s.position.set(p[0]+drift*u,p[1]+rise*(1-(1-u)*(1-u)),p[2]);s.scale.setScalar(sz*(.35+1.65*Math.pow(u,.6)));s.material.opacity=op*ez(cl(u/.08))*Math.pow(1-u,1.5);};

// ================= MACHINE: stamping press (frame, flywheel + belt + motor, slider-crank ram, lever, steam, parts popping into a tray)
const _machine=()=>{const root=new THREE.Group(),g=G(root),M={root,g,fx:G(root)};
  const steel=0x3a3f46,paint=0x2f8f83,red=0xd8322a,cream=0xf3e6c4,chrome=0xc9ced6,gold=0xe8b62a;
  B(g,1.04,.16,.74,steel,[0,.08,0],LT.metal);B(g,1.07,.045,.77,0xffc61a,[0,.18,0],STR('#ffc61a','#23252b',14));
  B(g,.84,.34,.6,paint,[0,.37,0],LT.metal);B(g,.86,.04,.62,0x26766c,[0,.55,0],LT.metal);B(g,.34,.03,.3,steel,[0,.585,0],LT.metal);   // bed, die (top .6)
  for(const s of[-1,1]){C(g,.045,.045,1.1,chrome,[s*.34,1.12,-.1],LT.metal);C(g,.07,.07,.05,gold,[s*.34,.6,-.1]);}
  B(g,.94,.3,.52,paint,[0,1.8,-.04],LT.metal);B(g,.96,.04,.54,0x26766c,[0,1.97,-.04],LT.metal);C(g,.06,.06,.25,steel,[0,1.53,0],LT.metal);   // crown + ram sleeve
  for(let i=0;i<8;i++)for(const y of[1.68,1.92])S(g,.014,gold,[-.42+i*.12,y,.225],null,.004);
  DEC(g,.48,.1,TXT(256,52,'#f3e6c4',[['STAMP-O-MATIC',28,34,'#23252b']]),[0,1.8,.222]);
  M.lamp=[0x34c759,0xff3b30].map((c,i)=>add(g,new THREE.SphereGeometry(.028,12,8),own(c,{emissive:c,emissiveIntensity:.15}),[.3+i*.08,1.87,.23],new THREE.SphereGeometry(.036,12,8)));
  {const gm=C(g,.075,.075,.03,chrome,[-.33,1.8,.235]);gm.rotation.x=PI/2;const ft=tx(128,128,(x,w,h)=>{x.fillStyle='#fffdf4';x.fillRect(0,0,w,h);x.strokeStyle='#222';x.lineWidth=5;for(let i=0;i<9;i++){const a=PI*.8+i*PI*1.4/8;x.beginPath();x.moveTo(64+Math.cos(a)*46,64+Math.sin(a)*46);x.lineTo(64+Math.cos(a)*56,64+Math.sin(a)*56);x.stroke();}x.strokeStyle='#d8322a';x.beginPath();x.arc(64,64,52,PI*1.9,PI*2.2);x.stroke();});
    add(g,new THREE.CircleGeometry(.064,24),TT(0xffffff,ft),[-.33,1.8,.252]).castShadow=false;M.needle=G(g,[-.33,1.8,.256]);B(M.needle,.008,.055,.004,red,[0,.024,0],null,0);}
  // ram (origin = wrist pin), punch underneath, piston rod up into the sleeve
  M.ram=G(g,[0,1.09,0]);B(M.ram,.52,.2,.38,0x5b6b7a,[0,-.075,0],LT.metal);B(M.ram,.53,.035,.39,red,[0,-.01,0]);C(M.ram,.085,.085,.05,chrome,[0,-.2,0],LT.metal);C(M.ram,.04,.04,.62,chrome,[0,.335,0],LT.metal);S(M.ram,.03,chrome,[.27,0,0]);
  // flywheel on the right with crank pin; connecting rod; axle and bearing
  M.fw=G(g,[.64,1.37,0]);{const rim=TO(M.fw,.3,.04,red,[0,0,0]);rim.rotation.y=PI/2;const hb=C(M.fw,.06,.06,.12,cream,[0,0,0]);hb.rotation.z=PI/2;for(let i=0;i<6;i++){const a=i*PI/3;rod(M.fw,[0,0,0],[0,Math.cos(a)*.28,Math.sin(a)*.28],.016,cream);}
    const cd=C(M.fw,.16,.16,.03,steel,[-.05,0,0]);cd.rotation.z=PI/2;B(M.fw,.04,.1,.16,steel,[-.05,-.19,0]);S(M.fw,.03,chrome,[-.08,.12,0]);}
  rod(g,[.34,1.37,0],[.74,1.37,0],.03,chrome);B(g,.12,.14,.14,steel,[.36,1.37,-.03],LT.metal);M.crod=C(g,.025,.025,1,chrome,[0,0,0],LT.metal);
  // motor + pulley + belt (hull of the two pulleys, texture scrolls with the wheel)
  B(g,.3,.18,.3,steel,[.82,.09,-.12],LT.metal);{const mo=C(g,.13,.13,.28,0x43a047,[.84,.32,-.12],LT.metal);mo.rotation.z=PI/2;for(let i=0;i<4;i++){const f=TO(g,.13,.012,0x2f7a33,[.74+i*.06,.32,-.12],.004);f.rotation.y=PI/2;}}
  M.pul=G(g,[.64,.32,-.12]);{const p=C(M.pul,.075,.075,.06,chrome,[0,0,0],LT.metal);p.rotation.z=PI/2;B(M.pul,.065,.02,.13,steel,[0,0,0],null,0);}
  {const pts=[];for(let i=0;i<48;i++){const a=i/48*2*PI;pts.push([.32+Math.cos(a)*.085,-.12+Math.sin(a)*.085],[1.37+Math.cos(a)*.31,Math.sin(a)*.31]);}
    pts.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const cr=(o2,a2,b2)=>(a2[0]-o2[0])*(b2[1]-o2[1])-(a2[1]-o2[1])*(b2[0]-o2[0]),lo=[],up=[];
    for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}for(const p of pts.slice().reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
    const hull=lo.slice(0,-1).concat(up.slice(0,-1)).map(([y,z])=>new V3(.64,y,z));const cv=new THREE.CatmullRomCurve3(hull,true,'centripetal');M.beltL=cv.getLength();
    M.beltT=STR('#2a2a2a','#55575c',4).clone();M.beltT.wrapS=M.beltT.wrapT=THREE.RepeatWrapping;M.beltT.repeat.set(Math.round(M.beltL/.05),1);M.beltT.needsUpdate=true;
    add(g,new THREE.TubeGeometry(cv,160,.016,6,true),own(0xffffff,{map:M.beltT}),[0,0,0],new THREE.TubeGeometry(cv,160,.022,6,true));}
  // lever (pivot on the bed, left front), steam pipe + whistle
  M.lev=G(g,[-.44,.5,.2]);B(g,.08,.1,.06,steel,[-.44,.5,.19]);rod(M.lev,[0,0,0],[0,.44,0],.018,chrome);S(M.lev,.045,red,[0,.45,0]);
  rod(g,[-.3,1.95,-.12],[-.3,2.22,-.12],.035,chrome);C(g,.045,.03,.09,gold,[-.3,2.27,-.12]);
  // parts tray (front right) + parts: blank steel disc, gold medal once stamped
  M.bin=G(g,[.36,0,.62]);B(M.bin,.46,.03,.36,0xc4914f,[0,.015,0],LT.grain);for(const[w,d,x,z]of[[.46,.02,0,.17],[.46,.02,0,-.17],[.02,.36,.22,0],[.02,.36,-.22,0]])B(M.bin,w,.14,d,0xb07a40,[x,.07,z],LT.grain,.008);
  const medT=tx(128,128,(x,w,h)=>{x.fillStyle='#f2c230';x.fillRect(0,0,w,h);x.strokeStyle='#b8860b';x.lineWidth=8;x.beginPath();x.arc(64,64,50,0,7);x.stroke();x.fillStyle='#fff3b0';x.beginPath();for(let i=0;i<10;i++){const r=i%2?16:38,a=i*PI/5-PI/2;i?x.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r):x.moveTo(64+Math.cos(a)*r,64+Math.sin(a)*r);}x.fill();x.strokeStyle='#b8860b';x.lineWidth=3;x.stroke();});
  M.blank=TT(0xb8c0c9,LT.metal);M.gold=TT(0xffffff,medT);M.parts=[];for(let i=0;i<10;i++){const pg=G(g);const m=C(pg,.07,.07,.025,0xb8c0c9,[0,0,0],LT.metal,.006,22);pg.m=m;M.parts.push(pg);}
  M.puffs=[];for(let i=0;i<16;i++)M.puffs.push(spr(M.fx,puffT(),0xf2f5f8,false,0));M.flash=spr(M.fx,glowT,0xffe8a0,true,0,false);M.sparks=[];for(let i=0;i<8;i++)M.sparks.push(spr(M.fx,glowT,0xffd060,true,0,false));
  return M;};
// MACHINE: a machine running; hero pulls the lever, it starts up, every stroke stamps a part that pops into the tray, steam puffs.
//   o.obj = your own machine group to run instead (its .run(t,cycles) is called if it has one, else it rumbles), o.rate strokes/s (1.1),
//   o.on lever-pull/start time (.45 s into the shot), o.s scale. Hero stands left (pulls the lever, then points), B right (claps).
SH.machine=(t,o)=>{const M=_mk('machine',o,_machine),T=o.t||[(o.x||0)+.55,0,-.45],sc=o.s||1,s=t-o.a,son=o.on??.45,w=2*PI*(o.rate||1.1),ru=.6;_show(M,T,sc);M.g.visible=!o.obj;
  const th=q=>{const u=q-son;return u<=0?0:u<ru?w*u*u/(2*ru):w*(u-ru/2);},inv=a=>son+(a<=w*ru/2?Math.sqrt(2*ru*a/w):a/w+ru/2),TH=th(s);
  const yC=1.37,rc=.12,Lr=.4,yR=yC+rc*Math.cos(TH)-Math.sqrt(Lr*Lr-Math.pow(rc*Math.sin(TH),2));
  const nS=TH<PI?-1:Math.floor((TH-PI)/(2*PI)),sS=nS>=0?inv(PI+2*PI*nS):-9,ds=s-sS;   // latest stamp
  // characters + camera (planned, deterministic)
  const hx=T[0]-.95*sc,hz=T[2]+.2*sc,bx=T[0]+1.05*sc,bz=T[2]+.3*sc,box=[[T[0]-.55*sc,0,T[2]],[T[0]+.95*sc,2.3*sc,T[2]],[T[0]+.6*sc,0,T[2]+.8*sc],[T[0]-.55*sc,2.3*sc,T[2]]];
  const pts=[...box,...(o.A?_pp(hx,hz):[]),...(o.B?_pp(bx,bz):[])],F0=_fr(pts,{yaw:-.1,el:.3}),F1=_fr(pts,{yaw:.1,el:.12,k:.9});
  _cam(o,t,F0,F1,ez(_U(t,o)),ds>=0&&ds<.4?.3*hit(t,o.a+sS):0);
  // the press
  M.lev.rotation.z=lerp(.15,1.0,ez(cl((s-son+.3)/.3)));M.fw.rotation.x=TH;M.ram.position.y=yR;M.pul.rotation.x=TH*.31/.075;
  M.beltT.offset.x=-(TH*.31/M.beltL*M.beltT.repeat.x)%1;
  seg(M.crod,[.58,yC+rc*Math.cos(TH),rc*Math.sin(TH)],[.27,yR,0]);
  M.g.position.y=ds>=0?.006*Math.exp(-ds*20)*Math.cos(ds*70):0;M.root.updateMatrixWorld(true);
  M.lamp[0].material.emissiveIntensity=s>son?1.3:.1;M.lamp[1].material.emissiveIntensity=ds>=0&&ds<.15?1.6:.1;M.needle.rotation.z=1.1-cl((s-son)/1.2)*1.6-.25*Math.sin(TH);
  // parts: cycle n appears on the die before top dead centre, is stamped at bottom dead centre, flicked into the tray on the way up
  const nMax=Math.floor((TH+1)/(2*PI))+1;for(let i=0;i<M.parts.length;i++)M.parts[i].visible=false;
  for(let n=Math.max(0,nMax-M.parts.length);n<=nMax;n++){const pg=M.parts[n%M.parts.length],ap=n?inv(2*PI*n-1):-1,st=inv(PI+2*PI*n),ej=inv(PI+2*PI*n+1.2);if(s<ap)continue;pg.visible=true;
    pg.m.material=s>=st?M.gold:M.blank;const bin=[.36+R2(n,-.08,.08),.62+R2(n+50,-.06,.06)];
    if(s<ej){const L=PH.land(s,st,{squash:.45});pg.position.set(0,.6125,0);pg.rotation.set(0,0,0);pg.scale.set(L.sx,L.sy,L.sx).multiplyScalar(n?Math.min(1,pop(s,ap,.25)):1);}
    else{const y0=.6125,fl=.0425+.013*(n%4),vy=1.5,T1=(vy+Math.sqrt(vy*vy+2*PH.g*(y0-fl)))/PH.g,b=PH.body(s,ej,[0,y0,0],[bin[0]/T1,vy,bin[1]/T1],{floor:fl,e:.25,fr:.7,roll:9,n:2});
      pg.position.set(...b.p);pg.scale.setScalar(1);const a=PH.spin(s-ej,b.t1-ej,13);pg.rotation.set(a,R2(n+7,0,6),a*.4);}}
  // steam: a big puff from the whistle and two from the ram on every stamp, small idle puffs from the whistle
  let pi=0;const P=M.puffs;const top=o.obj?(()=>{const bb=new THREE.Box3().setFromObject(o.obj),c=bb.getCenter(new V3());M.root.worldToLocal(c.setY(bb.max.y));return[c.x,c.y,c.z];})():[-.3,2.3,-.12];
  for(let n=Math.max(0,nS-1);n<=nS;n++){const b=inv(PI+2*PI*n),u=(s-b)/1.3;if(u<0||u>=1)continue;
    if(pi<P.length)_puff(P[pi++],top,u,.55,.85,.8,.25);if(!o.obj)for(const sd of[-1,1])if(pi<P.length)_puff(P[pi++],[sd*.3,.7,.12],cl(u*1.3),.32,.7,.3,sd*.25);}
  for(let k=0;k<4;k++){const per=.42,b=(Math.floor(s/per)-k)*per,u=(s-b)/1.1;if(b<son||u>=1)continue;if(pi<P.length)_puff(P[pi++],top,u,.22,.5,.55,.12);}
  for(;pi<P.length;pi++)P[pi].visible=false;
  M.flash.visible=ds>=0&&ds<.3&&!o.obj;M.flash.position.set(0,.64,.12);M.flash.scale.setScalar(.7);M.flash.material.opacity=Math.exp(-ds/.07);
  M.sparks.forEach((sp,i)=>{sp.visible=M.flash.visible;if(!sp.visible)return;const a=i/8*2*PI,b=PH.body(s,sS,[0,.62,.1],[Math.cos(a)*1.4,1.2+hr(i)*1.2,.4+Math.sin(a)*.6],{floor:.6,e:.2});sp.position.set(...b.p);sp.scale.setScalar(.06);sp.material.opacity=1-ds/.3;});
  if(o.obj){const ob=o.obj;if(!ob.userData.evBase)ob.userData.evBase=ob.position.clone();EV.obj=ob;ob.position.copy(ob.userData.evBase);
    if(typeof ob.run==='function')ob.run(t,TH/(2*PI));else ob.position.y+=s>son?.004*Math.abs(Math.sin(TH*2))+(ds>=0?.01*Math.exp(-ds*18):0):0;}
  // hero: hand on the lever knob, pulls it, then points at the tray; B claps
  if(o.A){pput(o.A,hx,hz);const kn=M.lev.localToWorld(new V3(0,.45,0));
    prun(o.A,t,_rel(o,o.pA,[[0,'hold',{hR:_aim(o.A,kn),eyes:'open',look:[.5,.1],mouth:.2}],[son+.75,'point',{eyes:'happy',smile:1,mouth:.6,look:[.6,.2]}],[son+2,'clap',{eyes:'happy',smile:1,mouth:.7}]]));}
  _put(o.B,t,o,bx,bz,o.pB,[[0,'hips',{eyes:'open',look:[-.6,0]}],[son+.9,'clap',{eyes:'happy',smile:1,mouth:.6}]],2);};

// ================= FIRE: toon flames (outlined layers), licks, glow, embers, billowing smoke column, flickering light
const _fire=()=>{const root=new THREE.Group(),F={root,fl:[],lk:[]};
  const prof=[[0,0],[.16,.05],[.24,.17],[.26,.32],[.22,.5],[.15,.7],[.07,.88],[0,1.04]],v2=a=>a.map(([x,y])=>new THREE.Vector2(x,y));
  const fg=new THREE.LatheGeometry(v2(prof),20),fo=new THREE.LatheGeometry(v2(prof.map(([x,y])=>[x+.03,y*1.03-.015])),20);
  const FM=[0xff4a1a,0xff9a1f,0xffe066].map(c=>new THREE.MeshBasicMaterial({color:c,toneMapped:false})),OM=new THREE.MeshBasicMaterial({color:0x3a1206,side:THREE.BackSide});
  const flame=(P,ol=1)=>{const g=G(P);const m0=new THREE.Mesh(fg,FM[0]);g.add(m0);if(ol)m0.add(new THREE.Mesh(fo,OM));const m1=new THREE.Mesh(fg,FM[1]);m1.scale.set(.72,.78,.72);m1.position.z=.04;g.add(m1);const m2=new THREE.Mesh(fg,FM[2]);m2.scale.set(.42,.5,.42);m2.position.z=.08;g.add(m2);return g;};
  for(const[x,z,s]of[[0,0,1.1],[-.22,.06,.62],[.24,.02,.7],[.04,-.2,.75],[-.08,.2,.52],[.16,.2,.48]]){const f=flame(root);f.position.set(x,0,z);f.base=s;F.fl.push(f);}
  for(let i=0;i<7;i++){const f=flame(root,0);F.lk.push(f);}
  // logs, coals, scorch
  F.fuel=G(root);const lg=G(F.fuel,[0,.06,0]);for(let i=0;i<3;i++){const l=C(lg,.06,.065,.78,0x7a5232,[0,0,0],LT.bark);l.rotation.set(0,i*2.1,PI/2);for(const sd of[-1,1])C(l,.062,.062,.02,0x1a120c,[0,sd*.39,0],null,0);}
  for(let i=0;i<12;i++){const a=i/12*2*PI;add(F.fuel,new THREE.IcosahedronGeometry(.05,0),own(0xff6a1a,{emissive:0xff5a10,emissiveIntensity:1.4}),[Math.cos(a)*R2(i,.18,.4),.03,Math.sin(a)*R2(i+3,.15,.35)]);}
  const sc=add(F.fuel,new THREE.CircleGeometry(1,32),new THREE.MeshBasicMaterial({map:ctex(128,128,(x)=>{const g2=x.createRadialGradient(64,64,0,64,64,64);g2.addColorStop(0,'rgba(20,12,8,.75)');g2.addColorStop(.6,'rgba(30,18,10,.35)');g2.addColorStop(1,'rgba(30,18,10,0)');x.fillStyle=g2;x.fillRect(0,0,128,128);}),transparent:true,depthWrite:false}),[0,.008,0]);sc.rotation.x=-PI/2;sc.castShadow=false;
  F.glow=[spr(root,glowT,0xff6a1a,true,.7,false),spr(root,glowT,0xffd27a,true,.8,false)];
  F.em=[];for(let i=0;i<40;i++)F.em.push(spr(root,glowT,0xffb347,true,1,false));
  F.sm=[];for(let i=0;i<26;i++)F.sm.push(spr(root,puffT(),0x3a3533,false,0));
  if(!EV.light){EV.light=new THREE.PointLight(0xff8a3a,0,7,1.4);scene.add(EV.light);}
  return F;};
// FIRE: fire and smoke at o.t; characters stand to its left and react (A: scared then covers face, B: shields from the heat).
//   o.size (1), o.wind (.35 m/s, + = drifts right), o.ignite (false: already burning; true: bursts into flame at the shot start), o.light (7), o.fuel (true: logs)
SH.fire=(t,o)=>{const F=_mk('fire',o,_fire),T=o.t||[(o.x||0)+.7,0,-.6],sz=o.size||1,s=t-o.a,wind=o.wind??.35;_show(F,T,sz);
  const ig=o.ignite?Math.min(1.05,pop(t,o.a,.5)):1,hx=T[0]-1.15*sz,hz=T[2]+.55*sz,bx=T[0]-.45*sz,bz=T[2]+1.05*sz;
  const fb=[[T[0]-.45*sz,0,T[2]],[T[0]+.45*sz,1.35*sz,T[2]]],ch=[...(o.A?_pp(hx,hz):[]),...(o.B?_pp(bx,bz):[])];
  _cam(o,t,_fr([...fb,...ch],{yaw:.12,el:.2}),_fr([...fb,...ch,[T[0]+.5*sz,3.4*sz,T[2]]],{yaw:.05,el:.45}),ez(_U(t,o)));
  F.fuel.visible=o.fuel!==false;
  F.fl.forEach((f,i)=>{const b=f.base*ig,n=nz(t,i*1.7),m=nz(t*.8,i*3.1+5);f.visible=ig>.01;f.scale.set(b*(1-.07*n),b*(1+.16*n+.05*m),b*(1-.07*n));f.rotation.set(.08*m,i,.12*nz(t*.6,i+9)+wind*.15);});
  F.lk.forEach((f,i)=>{const L=.55,u=((t+i*L/7)/L)%1,born=t-u*L;f.visible=ig>.3&&(!o.ignite||born>=o.a);const a=i*2.4;f.position.set(Math.cos(a)*.12+Math.sin(u*7+i)*.06+wind*u*.3,.35+.95*u,Math.sin(a)*.1);f.scale.setScalar(.34*Math.pow(1-u,.8)*ig);f.rotation.z=.2*Math.sin(u*9+i);});
  F.glow[0].position.set(0,.6,0);F.glow[0].scale.setScalar(3.2*ig);F.glow[0].material.opacity=.55+.15*nz(t,1);F.glow[1].position.set(0,.35,.1);F.glow[1].scale.setScalar(1.4*ig);F.glow[1].material.opacity=.7+.2*nz(t,4);
  F.em.forEach((e,i)=>{const L=1.8,u=((t/L+hr(i))%1),born=t-u*L;e.visible=!o.ignite||born>=o.a;e.position.set((hr(i+1)-.5)*.5+Math.sin(u*9+i)*.14*u+wind*u*1.4,.3+2.8*u,(hr(i+2)-.5)*.4);e.scale.setScalar(R2(i+3,.05,.09)*(1-u));e.material.opacity=(1-u)*(.6+.4*Math.sin(t*30+i));});
  F.sm.forEach((m,i)=>{const L=3.4,u=((t/L+i/F.sm.length)%1),born=t-u*L;m.visible=o.smoke!==false&&(!o.ignite||born>=o.a);if(!m.visible)return;
    m.position.set((hr(i)-.5)*.3+wind*u*u*2.2+.22*Math.sin(u*4+i),1.0+3.6*Math.pow(u,.85),(hr(i+5)-.5)*.3-u*.3);m.scale.setScalar(.55+2.3*Math.pow(u,.7));
    m.material.opacity=.78*ez(cl(u/.12))*Math.pow(1-u,1.3);m.material.color.set(0x2e2a28).lerp(new THREE.Color(0x8d8a88),u);m.material.rotation=hr(i)*6+u*.8;});
  EV.light.position.set(T[0],T[1]+.7*sz,T[2]);EV.light.intensity=(o.light??7)*ig*(.85+.15*nz(t,2));
  _put(o.A,t,o,hx,hz,o.pA,[[0,'scared',{look:[.8,-.1]}],[.75,'face',{eyes:'wide',look:[.8,0],mouthS:'O',mouth:.7,sweat:1}]]);
  _put(o.B,t,o,bx,bz,o.pB,[[0,'hot',{}],[.9,'scared',{look:[.8,0]}]],2);};

// ================= CROWD: a pool of 8 extras baked once (cheap textures), a queue that shuffles forward or a cheering group bouncing
const XO=['woman','hoodie','worker','farmer','businesswoman','kid','oldwoman','doctor'];
const _crowd=()=>{const root=new THREE.Group(),Cw={root,P:[]};
  for(let i=0;i<8;i++){const oo={...OUTFIT[XO[i]]};delete oo.prop;const P=pup(oo);P.lwFix=1.9;root.add(P.g);P.g.visible=false;Cw.P.push(P);}
  const N=260,cf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.055,.032),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}),N);cf.frustumCulled=false;cf.castShadow=false;
  const pal=[0xff4d6d,0xffd23f,0x3bceac,0x4d96ff,0xff9f1c,0xc77dff,0xffffff];for(let i=0;i<N;i++)cf.setColorAt(i,new THREE.Color(pal[i%pal.length]));root.add(cf);Cw.cf=cf;return Cw;};
const _bake=(P,pose,ex,t,wph)=>{prun(P,t,[[0,pose,ex]],{wph});const c=document.createElement('canvas');c.width=P.W/2;c.height=P.H/2;c.getContext('2d').drawImage(P.c,0,0,c.width,c.height);
  const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=4;return x;};
const _frames=(Cw,mode)=>{if(Cw[mode]||_PROBE)return;   // never bake during a camera probe: prun is stubbed there (blank frames)
const s0=seed;seed=777;for(const P of Cw.P){
    if(!P.idleF)P.idleF=[_bake(P,'down',{eyes:'open',smile:.5},0),_bake(P,'hips',{eyes:'open',smile:.6},1.3),_bake(P,'down',{eyes:'closed',smile:.5},2)];
    if(mode==='line'&&!P.frames){P.frames=[];for(let i=0;i<6;i++)P.frames.push(_bake(P,'down',{walk:1,dir:1,eyes:'open',smile:.4},0,i/6*2*PI));}
    if(mode==='cheer'&&!P.cheerF)P.cheerF=[_bake(P,'cheer',{eyes:'happy',mouth:.9,smile:1},.2),_bake(P,'fist',{eyes:'happy',mouth:.7,smile:1},.9),_bake(P,'clap',{eyes:'happy',mouth:.6,smile:1},1.6)];
}seed=s0;Cw[mode]=1;};
const _xs=(P,f)=>{P.pl.material.map=f;};
const _xput=(P,x,z,y=0,flip=false,sx=1,sy=1)=>{pput(P,x,z,{y});P.pl.scale.set((flip?-1:1)*sx,sy,1);P.pl.position.set(0,P.HT/2*sy,0);P.pl.rotation.set(0,0,0);
  P.sh.position.set(0,.015-y,0);const k2=1-cl(y/1.2)*.6;P.sh.scale.set(k2,.42*k2,1);P.sh.material.opacity=.25*k2;};
const _xidle=(P,t,ph)=>{const k2=(t+ph)%5.2;return k2<.14?P.idleF[2]:(Math.floor((t+ph)/2.6)%2?P.idleF[1]:P.idleF[0]);};
// CROWD: o.mode 'line' (default): a queue to o.t (the counter/door) that shuffles forward, the front person leaves; the hero waits at the end, annoyed.
//   o.n people (7, max 8), o.gap spacing (.55), o.step seconds per shuffle (1.3), o.dir queue direction from the counter [x,z] ([-.42,.9] = toward camera-left).
//   'cheer': a group around o.t bouncing and cheering with confetti, hero (and B) jumping in front. o.n (8), o.confetti (true).
SH.crowd=(t,o)=>{const Cw=_mk('crowd',o,_crowd),T=o.t||[(o.x||0)+.3,0,-1.2],s=t-o.a,mode=o.mode||'line';_show(Cw,null);_frames(Cw,mode);Cw.cf.visible=false;Cw.P.forEach(P=>P.g.visible=false);
  if(mode==='cheer'){const n=Math.min(o.n||8,8),hx=T[0]-.1,hz=T[2]+1.05,bx=T[0]+.7,bz=T[2]+.95,pos=[];
    for(let i=0;i<n;i++){const row=i<4?0:1,k2=i%4;pos.push([T[0]+(k2-1.5)*.62+(row?.31:0)+R2(i,-.06,.06),T[2]-row*.62-Math.abs(k2-1.5)*.12]);}
    const pts=[...pos.flatMap(([x,z])=>_pp(x,z,1.9)),...(o.A?_pp(hx,hz):[]),...(o.B?_pp(bx,bz):[])],F0=_fr(pts,{el:.1}),F1=_fr(pts,{el:.9,k:1.05});_cam(o,t,F0,F1,_as(_U(t,o)));if(_PROBE)return;
    pos.forEach(([x,z],i)=>{const P=Cw.P[i],h=R2(i+20,.07,.16),fl=2*PH.drop(h),per=fl+R2(i+9,.1,.22),tau=(s+R2(i+3,0,per))%per,air=tau<fl,y=air?PH.toss(tau,0,h):0,L=air?{sx:1,sy:1}:PH.land(tau,fl,{squash:.12,settle:2});
      _xput(P,x,z,y,i%3===1,L.sx,L.sy);_xs(P,air?P.cheerF[i%2]:P.cheerF[2]);});
    if(o.confetti!==false){const cf=Cw.cf;cf.visible=true;for(let i=0;i<cf.count;i++){const L=3.2,u=((t/L+hr(i))%1),y=4.2-u*4.2;_o3.position.set(T[0]+(hr(i+1)-.5)*4+.25*Math.sin(t*2+i),Math.max(.01,y),T[2]+(hr(i+2)-.5)*2.6+.5);
      _o3.rotation.set(t*R2(i,3,7)+i,t*R2(i+4,2,5),i);_o3.scale.setScalar(y>.02?1:.9);_o3.updateMatrix();cf.setMatrixAt(i,_o3.matrix);}cf.instanceMatrix.needsUpdate=true;}
    _put(o.A,t,o,hx,hz,o.pA,[[0,'cheer',{eyes:'happy',smile:1,mouth:.9,jump:1,jh:.28}],[.75,'cheer',{eyes:'happy',smile:1,mouth:.7,jump:1,jh:.22}],[1.5,'clap',{eyes:'happy',smile:1,mouth:.8}],[2.4,'cheer',{eyes:'star',smile:1,mouth:.9,jump:1,jh:.3}]]);
    _put(o.B,t,o,bx,bz,o.pB,[[0,'clap',{eyes:'happy',smile:1,mouth:.7}],[1.1,'cheer',{eyes:'happy',smile:1,mouth:.9,jump:1,jh:.2}]],2);return;}
  // queue
  const n=Math.min(o.n||7,8),sp=o.gap||.55,c=o.step||1.3,s0=o.first??.4,mv=.6,dl=Math.hypot(...(o.dir||[-.42,.9])),u=(o.dir||[-.42,.9]).map(v=>v/dl),sd=[u[1],-u[0]];
  const f0=[T[0]+u[0]*.6,T[2]+u[1]*.6],at=k2=>[f0[0]+u[0]*k2*sp,f0[1]+u[1]*k2*sp],tail=at(n-1+1.15),hx=tail[0]+sd[0]*.22,hz=tail[1]+sd[1]*.22,bt2=at(n-1+2.1),bx=bt2[0]+sd[0]*.3,bz=bt2[1]+sd[1]*.3;
  const pts=[[T[0],1.6,T[2]],...Array.from({length:n},(_,k2)=>_pp(...at(k2),1.9)).flat().map(p=>[p[0],p[1],p[2]]),...(o.A?_pp(hx,hz):[]),...(o.B?_pp(bx,bz):[])].map(p=>p.length===3?p:[p[0],0,p[1]]);
  const F0=_fr(pts,{yaw:o.yaw??.28,el:.35}),F1=_fr(pts,{yaw:(o.yaw??.28)-.08,el:.25,k:.88}),rg=_rgt(F0);_cam(o,t,F0,F1,ez(_U(t,o)));if(_PROBE)return;
  for(let i=0;i<n;i++){const P=Cw.P[i];let slot=i,moving=false,dist=i*.37,dir=[-u[0],-u[1]],x,z;
    for(let j=0;j<i;j++){const m=ez(cl((s-(s0+j*c)-(i-j)*.08)/mv));slot-=m;dist+=m*sp;if(m>0&&m<1)moving=true;}
    const ex=s-(s0+i*c);if(ex>0){if(ex>3.2)continue;const p0=at(0),ed=[sd[0]*.8-u[0]*.6,sd[1]*.8-u[1]*.6];x=p0[0]+ed[0]*ex;z=p0[1]+ed[1]*ex;moving=true;dist+=ex;dir=ed;}else[x,z]=at(slot);
    const flip=(dir[0]*rg[0]+dir[1]*rg[1])<0;if(moving){_xput(P,x,z,0,flip);_xs(P,P.frames[Math.floor(dist*13/(2*PI)*6)%6]);}else{_xput(P,x,z);_xs(P,_xidle(P,t,i*1.3));}}
  // hero (and B) wait at the end of the line and shuffle forward with it: walk beats during each shuffle, acting beats between them
  const wins=[];for(let j=0;j<n;j++){const ws=s0+j*c+(n-j)*.08;if(ws<o.b-o.a)wins.push(ws);}const adv=q=>wins.reduce((m,ws)=>m+ez(cl((q-ws)/mv)),0),av=adv(s);
  const wd=(-u[0]*rg[0]-u[1]*rg[1])>0?1:-1,stepper=(base,P,ox)=>{if(!P)return;const hp=at(n-1+1.15+ox-av),bt=[];let k2=0;const acts=base.slice();
    for(const ws of wins){while(k2<acts.length&&acts[k2][0]<ws){bt.push(acts[k2]);k2++;}const cur=bt.length?bt[bt.length-1]:acts[0];bt.push([ws,'down',{walk:1,dir:wd,eyes:'open',look:[wd*.5,0]}]);
      while(k2<acts.length&&acts[k2][0]<ws+mv){k2++;}const nx=acts[k2-1]&&acts[k2-1][0]<ws+mv?acts[k2-1]:cur;bt.push([ws+mv,nx[1],nx[2]]);}
    while(k2<acts.length)bt.push(acts[k2++]);return[hp,bt];};
  if(o.A){const[hp,bt]=stepper([[0,'cross',{eyes:'open',look:[-.4,-.1],smile:-.3}],[1.4,'shrug',{brows:1,mouth:.4,smile:-.2}],[2.6,'facepalm',{}]],o.A,0);
    pput(o.A,hp[0]+sd[0]*.22,hp[1]+sd[1]*.22,{flip:false});prun(o.A,t,_rel(o,o.pA,bt),{wph:av*sp*13});}
  if(o.B){const[hp,bt]=stepper([[0,'phone',{}]],o.B,.95);pput(o.B,hp[0]+sd[0]*.3,hp[1]+sd[1]*.3);prun(o.B,t,_rel(o,o.pB,bt),{ph:2,wph:av*sp*13+1});}};

// ================= COUNTER: scoreboard with rolling odometer digits on a canvas (redrawn only when the shown value changes) and chasing bulbs
const _board=()=>{const root=new THREE.Group(),Bd={root,g:G(root)};const cv=document.createElement('canvas');cv.width=1024;cv.height=576;Bd.ctx=cv.getContext('2d');
  Bd.tex=new THREE.CanvasTexture(cv);Bd.tex.colorSpace=THREE.SRGBColorSpace;Bd.tex.anisotropy=8;
  Bd.posts=G(Bd.g);for(const sd of[-1,1]){C(Bd.posts,.05,.06,1.25,0x3a3f46,[sd*.62,.625,-.02],LT.metal);B(Bd.posts,.22,.04,.3,0x3a3f46,[sd*.62,.02,-.02],LT.metal);}
  Bd.face=G(Bd.g,[0,1.72,0]);B(Bd.face,1.76,1.06,.12,0x24345a,[0,0,0],LT.metal);B(Bd.face,1.62,.94,.04,0x101522,[0,0,.05]);
  B(Bd.face,.5,.12,.1,0xd8322a,[0,.59,0],LT.metal);for(const sd of[-1,1])S(Bd.face,.04,0xe8b62a,[sd*.2,.59,.06],null,.006);
  add(Bd.face,new THREE.PlaneGeometry(1.56,.8775),new THREE.MeshBasicMaterial({map:Bd.tex,toneMapped:false}),[0,0,.072]).castShadow=false;
  add(Bd.face,new THREE.PlaneGeometry(1.56,.8775),new THREE.MeshBasicMaterial({map:ctex(128,128,(x)=>{const g2=x.createLinearGradient(0,0,128,128);g2.addColorStop(0,'rgba(255,255,255,.16)');g2.addColorStop(.35,'rgba(255,255,255,.03)');g2.addColorStop(.36,'rgba(255,255,255,0)');x.fillStyle=g2;x.fillRect(0,0,128,128);}),transparent:true,depthWrite:false}),[0,0,.074]).castShadow=false;
  Bd.on=new THREE.MeshBasicMaterial({color:0xfff1a8,toneMapped:false});Bd.off=own(0x8a6a2a);Bd.bulbs=[];
  const W2=.835,H2=.485,ring=[];for(let i=0;i<=12;i++)ring.push([-W2+i*2*W2/12,H2]);for(let i=1;i<7;i++)ring.push([W2,H2-i*2*H2/7]);for(let i=12;i>=0;i--)ring.push([-W2+i*2*W2/12,-H2]);for(let i=6;i>=1;i--)ring.push([-W2,H2-i*2*H2/7]);
  for(const[x,y]of ring)Bd.bulbs.push(add(Bd.face,new THREE.SphereGeometry(.022,10,8),Bd.off,[x,y,.07]));
  Bd.glow=spr(Bd.face,glowT,0xffd27a,true,0,false);Bd.glow.position.z=.15;Bd.glow.scale.setScalar(3);Bd.sparks=[];for(let i=0;i<16;i++)Bd.sparks.push(spr(Bd.g,glowT,i%2?0xffe066:0xff8fb8,true,0,false));return Bd;};
// odometer: the continuous wheel value of digit place p for a continuous count v (a digit only turns while every lower digit rolls past 9)
const _odo=(v,p)=>{if(!p)return v;const P10=Math.pow(10,p),q=Math.floor(v/P10),lo=v-q*P10;return q+Math.max(0,lo-(P10-1));};
const _bdraw=(Bd,o,v,spd,fl)=>{const x=Bd.ctx,W2=1024,H2=576,F=(o.fmt||(n=>Math.round(n).toLocaleString('en-US')))(o.to),ch=[...F];
  const g=x.createLinearGradient(0,0,0,H2);g.addColorStop(0,'#17233f');g.addColorStop(1,'#0a0f1e');x.fillStyle=g;x.fillRect(0,0,W2,H2);
  x.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<W2;i+=8)x.fillRect(i,0,2,H2);
  if(o.label){x.font='64px Anton';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffd24a';x.fillText(o.label,W2/2,74);}
  // layout: digit places counted from the right; leading digits appear as the count reaches them (rolling in from blank)
  let dc=0;const pl=ch.map(c=>/\d/.test(c)?dc++:-1).map(p=>p<0?-1:dc-1-p),nd=dc;x.font='100px Anton';const wch=ch.map(c=>x.measureText(c).width);
  const vis=p=>p===0?1:cl(_odo(v,p)),lead=ch.map((c,i)=>pl[i]>=0?vis(pl[i]):-1);
  const fd=ch.findIndex(c=>/\d/.test(c)),ldg=ch.length-1-[...ch].reverse().findIndex(c=>/\d/.test(c));
  const show=ch.map((c,i)=>{if(pl[i]>=0)return lead[i];if(i<fd||i>ldg)return 1;let j=i-1;while(j>=0&&pl[j]<0)j--;return j>=0?lead[j]:1;});
  const tw=wch.reduce((a,w,i)=>a+w*show[i],0),fs=Math.min(330,880/Math.max(1,tw)*100),k2=fs/100,ty=o.label?330:290,lh=fs*1.02;
  // prefix sits against the first shown digit: draw right to left
  let px=W2/2+tw*k2/2;x.textAlign='center';x.textBaseline='middle';x.font=`${fs}px Anton`;
  for(let i=ch.length-1;i>=0;i--){const w=wch[i]*k2,sh=show[i];if(sh<=0.001){continue;}const cx=px-w/2;px-=w*sh;x.save();x.globalAlpha=Math.min(1,sh*1.4);
    if(pl[i]<0){x.fillStyle='#ffffff';x.shadowColor='rgba(255,210,90,.6)';x.shadowBlur=24;x.fillText(ch[i],cx,ty);x.restore();continue;}
    x.fillStyle='rgba(0,0,0,.35)';x.fillRect(cx-w*.48,ty-lh*.5,w*.96,lh);x.beginPath();x.rect(cx-w*.5,ty-lh*.5,w,lh);x.clip();
    const wv=_odo(v,pl[i]),d=Math.floor(wv),fr=wv-d,fast=spd/Math.pow(10,pl[i])>14;
    x.fillStyle='#ffffff';x.shadowColor='rgba(255,210,90,.7)';x.shadowBlur=fl?40:22;
    const dr=(n2,dy)=>{if(pl[i]>0&&n2===0&&_odo(v,pl[i])<1)return;x.fillText(String(n2%10),cx,ty+dy);};
    if(fast){x.globalAlpha*=.45;for(let j=-2;j<=2;j++)dr((d+j+10)%10,-fr*lh+j*lh*.5);}else{dr(d%10,-fr*lh);dr((d+1)%10,(1-fr)*lh);}
    x.restore();}
  const sh2=x.createLinearGradient(0,ty-lh*.5,0,ty+lh*.5);sh2.addColorStop(0,'rgba(10,15,30,.65)');sh2.addColorStop(.22,'rgba(10,15,30,0)');sh2.addColorStop(.78,'rgba(10,15,30,0)');sh2.addColorStop(1,'rgba(10,15,30,.65)');x.fillStyle=sh2;x.fillRect(0,ty-lh*.5,W2,lh);
  Bd.tex.needsUpdate=true;};
// COUNTER: a number counting up on an in-world scoreboard. o.from (0), o.to, o.fmt (n=>'$'+n.toLocaleString()), o.label (top line), o.start (.3 s),
//   o.dur (counting time, ease-out), o.wall (true: no posts, o.t[1] is the board centre height), o.s scale, o.side ('left': hero stands right of the board).
//   Bulbs chase while counting; the final value bumps the board, flashes and throws sparks. Hero points at it, then cheers; B is shocked.
SH.counter=(t,o)=>{const Bd=_mk('counter',o,_board),T=o.t||[(o.x||0)+.8,0,-.55],sc=o.s||1,s=t-o.a,D=o.b-o.a,st=o.start??.3,du=o.dur??Math.max(.8,(D-st)*.62),fr=o.from||0,to=o.to??100;
  const cy=o.wall?T[1]:1.72*sc;_show(Bd,[T[0],o.wall?T[1]-1.72*sc:T[1],T[2]],sc);Bd.posts.visible=!o.wall;
  const u=cl((s-st)/du),v=u>=1?to:fr+(to-fr)*(1-Math.pow(1-u,3)),spd=u<1&&u>0?Math.abs(to-fr)*3*Math.pow(1-u,2)/du:0,tF=o.a+st+du,fl=t>=tF&&t<tF+.5;
  const key=[v.toFixed(2),fl,o.to,o.from,o.label].join('|');if(Bd.key!==key){Bd.key=key;_bdraw(Bd,o,v,spd,fl);}
  Bd.face.scale.setScalar(1+.1*Math.sin(cl((t-tF)/.35)*PI));
  Bd.bulbs.forEach((b,i)=>{const on=t<o.a+st?(i%2===Math.floor(t*2)%2):t<tF?((i+Math.floor(t*12))%3===0):t<tF+1?Math.floor((t-tF)*8)%2===0:true;b.material=on?Bd.on:Bd.off;});
  Bd.glow.material.opacity=t>=tF?.9*Math.exp(-(t-tF)/.45):0;
  Bd.sparks.forEach((sp,i)=>{const a=i/16*2*PI,dt=t-tF;sp.visible=dt>=0&&dt<1.3;if(!sp.visible)return;const b=PH.body(t,tF,[Math.cos(a)*.7,1.72+Math.sin(a)*.4,.15],[Math.cos(a)*1.6,1.8+Math.sin(a)*1.5,.6+hr(i)*.6],{floor:.02,e:.4});
    sp.position.set(...b.p);sp.scale.setScalar(.09*(1-dt/1.3));sp.material.opacity=1-dt/1.3;});
  const side=o.side==='left'?1:-1,hx=T[0]+side*1.12*sc,hz=T[2]+.4*sc,bx=T[0]+side*1.85*sc,bz=T[2]+.7*sc,bc=[[T[0]-.9*sc,cy-.55*sc,T[2]],[T[0]+.9*sc,cy+.65*sc,T[2]]];
  const F0=_fr([...bc,...(o.A?_pp(hx,hz):[]),...(o.B?_pp(bx,bz):[])],{yaw:-side*.08,el:.15}),F1=_fr([...bc,...(o.A?[[hx,1.5,hz]]:[])],{yaw:-side*.04,el:.05,pad:.2});
  const Fu=lerpA(F0,F1,ez(cl(s/(st+du)))),pp=t>=tF?.1*Math.sin(cl((t-tF)/.5)*PI):0,Fp=[...lerpA(Fu.slice(0,3),Fu.slice(3),pp),...Fu.slice(3)];cam(Fp,Fp,0,t,o.drift??.012,(t>=tF?.8*hit(t,tF):0)+(o.hit!=null?hit(t,o.a+o.hit):0));
  const pt=side<0?'point':'pointL',lk=[-side*.8,-.35];
  _put(o.A,t,o,hx,hz,o.pA,[[0,'hips',{eyes:'open',look:lk}],[.45,pt,{eyes:'open',mouth:.5,look:lk}],[st+du+.05,'cheer',{eyes:'star',mouth:.9,smile:1}]]);
  _put(o.B,t,o,bx,bz,o.pB,[[0,'hips',{eyes:'open',look:lk}],[st+du+.1,'scared',{}]],2);};

// ================= MAP: the world + US states (lottery-14 data) far below the set (y=-500), zoom from the whole USA onto a pinned place
// built-in state outline (lon,lat) with panhandle and Red River border; the data file's Oklahoma is too simplified (it cuts the panhandle corner)
const OKLAHOMA=[[-103,37],[-102.04,37],[-100,37],[-98,37],[-96,37],[-94.62,37],[-94.62,36.5],[-94.43,35.4],[-94.43,34.5],[-94.48,33.64],[-94.9,33.84],[-95.25,33.93],[-95.55,33.88],[-95.85,33.84],
  [-96.15,33.84],[-96.4,33.78],[-96.6,33.85],[-96.85,33.84],[-97.15,33.75],[-97.35,33.82],[-97.6,33.95],[-97.95,33.88],[-98.2,34.12],[-98.5,34.14],[-98.85,34.16],[-99.2,34.33],[-99.45,34.4],[-99.7,34.4],[-100,34.56],[-100,36.5],[-103,36.5]];
// the data file's states are unnamed; their order, identified from bounding boxes
const STATES=['alabama','arizona','colorado','florida','georgia','indiana','kansas','maine','massachusetts','minnesota','new jersey','north carolina','north dakota','oklahoma','pennsylvania','south dakota','texas','wyoming','connecticut','missouri','west virginia','illinois','new mexico','arkansas','california','delaware','','iowa','kentucky','maryland','michigan','mississippi','montana','new hampshire','new york','ohio','oregon','tennessee','utah','virginia','washington','wisconsin','','guam','','nebraska','south carolina','virgin islands','idaho','nevada','vermont','louisiana','rhode island'];
const CITY={oklahoma:[-97.52,35.47]};
const MKX=.25*Math.cos(38*PI/180),MKZ=.25,mx=l=>l*MKX,mz=b=>-b*MKZ;
const _map=()=>{const root=new THREE.Group(),Mp={root,hi:{}};root.position.set(0,-500,0);
  const oT=ctex(512,512,(x,w,h)=>{x.fillStyle='#4aa3d8';x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.2)';x.lineWidth=3;for(let i=0;i<26;i++){const y=rnd()*h,x0=rnd()*w;x.beginPath();x.moveTo(x0,y);x.quadraticCurveTo(x0+20,y-8,x0+40,y);x.stroke();}},[40,25]);
  Mp.oT=oT;const oc=add(root,new THREE.PlaneGeometry(420,260),TT(0xffffff,oT),[0,-.02,0]);oc.rotation.x=-PI/2;oc.castShadow=false;
  const gm=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.1}),ln=(pts,m)=>root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),m));
  for(let l=-180;l<=180;l+=10)ln([new V3(mx(l),0,mz(-80)),new V3(mx(l),0,mz(80))],gm);for(let b=-80;b<=80;b+=10)ln([new V3(mx(-180),0,mz(b)),new V3(mx(180),0,mz(b))],gm);
  const shapeOf=r=>{const sh=new THREE.Shape();r.forEach(([a,b],i)=>i?sh.lineTo(mx(a),-mz(b)):sh.moveTo(mx(a),-mz(b)));return sh;},edge=new THREE.LineBasicMaterial({color:0x2a4a2a});
  Mp.land=(rings,mat,dep,P=root)=>{const grp=G(P);rings.forEach(r=>{if(r.length<4)return;const geo=new THREE.ExtrudeGeometry(shapeOf(r),{depth:dep,bevelEnabled:false});geo.rotateX(-PI/2);const m=new THREE.Mesh(geo,mat);m.castShadow=false;m.receiveShadow=true;grp.add(m);
    grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(r.map(([a,b])=>new V3(mx(a),dep+.003,mz(b)))),edge));});return grp;};
  if(EVMAPD){const lm=[TT(0x9fd17a),TT(0xc8e49a),TT(0x8cc46a)],us=TT(0xf1e3b0);EVMAPD.world.forEach((c,i)=>Mp.land(c.r,c.n==='United States of America'?us:lm[i%3],.06));
    const sm=new THREE.LineBasicMaterial({color:0x8a6a3a,transparent:true,opacity:.7});EVMAPD.states.forEach((rs,i)=>{if(i===13)return;rs.forEach(r=>ln(r.map(([a,b])=>new V3(mx(a),.065,mz(b))),sm));});
    ln([...OKLAHOMA,OKLAHOMA[0]].map(([a,b])=>new V3(mx(a),.065,mz(b))),sm);}
  Mp.pin=G(root);{const rd=TT(0xe53935);S(Mp.pin,.16,rd,[0,.62,0]);const cn=add(Mp.pin,new THREE.ConeGeometry(.08,.45,14),rd,[0,.3,0],new THREE.ConeGeometry(.08+O,.47,14));cn.rotation.x=PI;S(Mp.pin,.05,0xffffff,[-.05,.68,.12],null,0);}
  Mp.pinSh=add(root,new THREE.CircleGeometry(.14,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.3,depthWrite:false}),[0,0,0]);Mp.pinSh.rotation.x=-PI/2;
  Mp.rip=[0,1].map(()=>{const m=add(root,new THREE.RingGeometry(.9,1,40),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,side:THREE.DoubleSide}),[0,0,0]);m.rotation.x=-PI/2;m.castShadow=false;return m;});
  Mp.plane=G(root);{const p=Mp.plane;const fu=C(p,.07,.07,.4,0xffffff,[0,0,0]);fu.rotation.z=PI/2;B(p,.12,.015,.7,0xffffff,[0,0,0]);B(p,.06,.12,.01,0xe53935,[-.22,.07,0]);B(p,.05,.01,.26,0xffffff,[-.22,.02,0]);}
  Mp.trail=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0xffffff}));root.add(Mp.trail);
  Mp.lbl=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,fog:false}));Mp.lbl.renderOrder=30;root.add(Mp.lbl);return Mp;};
const _hiFor=(Mp,o)=>{const nm=(o.state||'').toLowerCase(),key=nm||JSON.stringify(o.place).slice(0,80);if(Mp.hi[key])return Mp.hi[key];
  const rings=nm==='oklahoma'?[OKLAHOMA]:nm&&EVMAPD&&STATES.indexOf(nm)>=0?EVMAPD.states[STATES.indexOf(nm)]:o.place?(o.place.rings||[o.place.ring]):[OKLAHOMA];
  const s0=seed;seed=99;const g=G(Mp.root);g.mat=own(0xe53935);Mp.land(rings,g.mat,.16,g);
  for(const r of rings){if(r.length<4)continue;const cv=new THREE.CatmullRomCurve3(r.map(([a,b])=>new V3(mx(a),.17,mz(b))),true,'centripetal');add(g,new THREE.TubeGeometry(cv,r.length*6,.022,5,true),TT(0x5a0e0e),[0,0,0]).castShadow=false;}
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9,ca=0,cb=0,n=0;for(const r of rings)for(const[a,b]of r){a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b);ca+=a;cb+=b;n++;}
  g.bb=[a0,a1,b0,b1];g.c=[ca/n,cb/n];const lab=(o.label??(nm?nm.toUpperCase():'')).toUpperCase();
  g.lt=lab?ctex(512,128,(x)=>{x.font=(lab.length>10?Math.round(86*10/lab.length):86)+'px Anton';x.textAlign='center';x.textBaseline='middle';x.lineWidth=16;x.lineJoin='round';x.strokeStyle='#141414';x.strokeText(lab,256,66);x.fillStyle='#ffffff';x.fillText(lab,256,66);}):null;
  seed=s0;both(g);g.visible=false;return Mp.hi[key]=g;};
let _arcC={};
// MAP: a map zooming to a pinned place: starts high over the whole USA, zooms down, the place rises in red, a pin drops with a bounce and ripples.
//   o.state 'oklahoma' (or any state name, or o.place {ring:[[lon,lat],...]} / {rings:[...]}), o.pin [lon,lat] (default: the state's capital/centre),
//   o.from [lon,lat] = a plane flies an arc from there first, o.label (default: the state name), o.c0 start centre [lon,lat], o.h0 / o.h1 start / end height.
//   Puppets are hidden; BLUR is set to 0 and fog turned off for this shot.
SH.map=(t,o)=>{const Mp=_mk('map',o,_map),s=t-o.a,D=o.b-o.a,u=cl(s/D);Mp.root.visible=true;BLUR=0;scene.fog=null;
  for(const k2 in Mp.hi)Mp.hi[k2].visible=false;const hi=_hiFor(Mp,o);hi.visible=true;Mp.oT.offset.set(t*.004,t*.002);
  const pin=o.pin||CITY[(o.state||'').toLowerCase()]||hi.c,P=[mx(pin[0]),mz(pin[1])],c0=o.c0||[-98.5,39],C0=[mx(c0[0]),mz(c0[1])];
  const h0=o.h0||_fitD(13,7)/1.09,bw=(hi.bb[1]-hi.bb[0])*MKX,bh=(hi.bb[3]-hi.bb[2])*MKZ,h1=o.h1||Math.max(2.4,_fitD(bw*1.5,bh*1.7)/1.09);
  let cx,cz,h;const tp=o.a+(o.tp??D*(o.from?.8:.66));   // o.tp: seconds into the shot when the pin drops
  if(o.from){const A=o.from,k2=A.join()+pin.join();if(!_arcC[k2]){const p0=new V3(mx(A[0]),.2,mz(A[1])),p2=new V3(P[0],.2,P[1]),mid=p0.clone().add(p2).multiplyScalar(.5);mid.y=p0.distanceTo(p2)*.25;
      const cu=new THREE.QuadraticBezierCurve3(p0,mid,p2);_arcC[k2]={cu,geo:new THREE.TubeGeometry(cu,120,.05,6,false),L:p0.distanceTo(p2)};}
    const Ar=_arcC[k2],pr=ez(cl(u/.55)),pt=Ar.cu.getPoint(pr),tg=Ar.cu.getTangent(Math.min(pr,.999));Mp.plane.visible=pr<1;Mp.plane.position.copy(pt);
    Mp.plane.rotation.set(0,Math.atan2(-tg.z,tg.x),Math.atan2(tg.y,Math.hypot(tg.x,tg.z)));Mp.plane.scale.setScalar(Math.max(1.5,Ar.L*.12));Mp.trail.visible=true;Mp.trail.geometry=Ar.geo;Ar.geo.setDrawRange(0,Math.floor(Ar.geo.index.count*pr/6)*6);
    const hA=Math.max(h1*1.5,_fitD(Ar.L*1.25,Ar.L*.6)/1.09),z1=ez(cl((u-.5)/.4)),hh=hA*Math.pow(h1/hA,z1),w=(hA-hh)/(hA-h1||1);h=lerp(h0,hh,ez(cl(u/.12)));const cc=pr<1?pt:Ar.cu.getPoint(1);
    cx=lerp(lerp(C0[0],cc.x,ez(cl(u/.15))),P[0],w);cz=lerp(lerp(C0[1],cc.z,ez(cl(u/.15))),P[1],w);}
  else{Mp.plane.visible=Mp.trail.visible=false;const z1=ez(cl((u-.06)/.62));h=h0*Math.pow(h1/h0,z1);const w=(h0-h)/(h0-h1||1);cx=lerp(C0[0],P[0],w);cz=lerp(C0[1],P[1],w);}
  const dr=Math.sin(t*.5)*.03*h;cam([cx+dr,-500+h,cz+h*.42],[cx+dr,-500+h,cz+h*.42],0,t,0,(o.hit!=null?hit(t,o.a+o.hit):0));camera.lookAt(cx+dr,-500,cz-h*.02);
  // the place rises and glows, the pin drops (real fall, bounce, squash), ripples, label pops
  const rise=k(t,tp-.45,tp-.1);hi.scale.y=1+1.2*rise+.5*bump(t,tp-.1,tp+.35);hi.mat.emissive.set(0xff2a1a);hi.mat.emissiveIntensity=.25*rise+.35*Math.max(0,Math.sin((t-tp)*5))*(t>tp);
  const ps=h1*.26,f=PH.fall(t,tp,2.2*ps,{e:.32,n:2}),L=PH.land(t,f.land,{squash:.35*Math.min(1,f.iv/5)}),y0=.16*hi.scale.y;
  Mp.pin.visible=t>=tp;Mp.pin.position.set(P[0],y0+f.y,P[1]);Mp.pin.scale.set(ps*L.sx,ps*L.sy,ps*L.sx);Mp.pinSh.visible=Mp.pin.visible;Mp.pinSh.position.set(P[0],y0+.005,P[1]);Mp.pinSh.scale.setScalar(ps*(1-cl(f.y/(2.2*ps))*.6));
  const tl=f.land??1e9;Mp.rip.forEach((r,i)=>{const q=(t-tl-i*.25)/.9;r.visible=q>0&&q<1;r.position.set(P[0],y0+.01,P[1]);r.scale.setScalar(ps*(.3+2.8*ez(q)));r.material.opacity=.8*(1-q);});
  Mp.lbl.visible=!!hi.lt&&t>tl+.08;if(Mp.lbl.visible){if(Mp.lbl.material.map!==hi.lt){Mp.lbl.material.map=hi.lt;Mp.lbl.material.needsUpdate=true;}const pl=Math.min(1.1,pop(t,tl+.08,.3));Mp.lbl.position.set(P[0],y0+ps*1.25,P[1]+ps*.5);Mp.lbl.scale.set(ps*4.2*pl,ps*1.05*pl,1);}};

// ================= TIME: tear-off calendar on an easel (pages peel, rip and flutter down to a pile), day->night sky, timelapse station clock
const _setMap=(m,x)=>{if(m.material.map!==x){const nu=!m.material.map;m.material.map=x;if(nu)m.material.needsUpdate=true;}};
const MON=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
const _pageT=(Tm,lab,o)=>{const k2=lab+'|'+(o.month||'')+'|'+(o.year||'');if(Tm.pt[k2])return Tm.pt[k2];const mi=MON.findIndex(m=>m.startsWith(String(lab).toUpperCase().slice(0,3))),isM=mi>=0&&isNaN(+lab);
  return Tm.pt[k2]=ctex(256,320,(x,w,h)=>{x.fillStyle='#fbf8f0';x.fillRect(0,0,w,h);x.fillStyle='#d8322a';x.fillRect(0,0,w,58);x.fillStyle='#fff';x.font='34px Anton';x.textAlign='center';x.textBaseline='middle';
    x.fillText(isM?String(o.year||''):String(o.month||'').toUpperCase(),w/2,31);x.fillStyle='rgba(0,0,0,.25)';for(let i=8;i<w;i+=14){x.beginPath();x.arc(i,62,2,0,7);x.fill();}
    x.fillStyle='#222';if(isM){x.font=`${MON[mi].length>7?44:54}px Anton`;x.fillText(MON[mi],w/2,104);x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=2;for(let r=0;r<5;r++)for(let q=0;q<7;q++){x.strokeRect(18+q*31,140+r*32,28,28);x.fillStyle=(q===0)?'#d8322a':'#555';x.font='14px Anton';x.fillText(String(r*7+q+1<=31?r*7+q+1:''),32+q*31,154+r*32);}}
    else{x.font='170px Anton';x.fillText(String(lab),w/2,190);x.font='26px Anton';x.fillStyle='#888';x.fillText(['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'][((+lab||0)+3)%7],w/2,292);}
    x.fillStyle='rgba(120,100,70,.08)';for(let i=0;i<40;i++)x.fillRect(hr(i)*w,hr(i+77)*h,2,2);});};
const _time=()=>{const root=new THREE.Group(),Tm={root,pt:{},cal:G(root),clk:G(root)},wood=0xb5874f;
  // easel + calendar pad (pad centre at y 1.45)
  for(const sd of[-1,1])rod(Tm.cal,[sd*.34,0,.16],[sd*.2,1.95,.02],.025,wood,O,.025,8,LT.grain);rod(Tm.cal,[0,0,-.42],[0,1.9,0],.025,wood,O,.025,8,LT.grain);rod(Tm.cal,[-.32,.85,.12],[.32,.85,.12],.02,wood,O,.02,8,LT.grain);
  Tm.pad=G(Tm.cal,[0,1.45,.08]);B(Tm.pad,.88,1.12,.03,0xc62828,[0,0,0],LT.grime);B(Tm.pad,.9,.09,.06,0x2a2c33,[0,.54,.02],LT.metal);for(let i=0;i<6;i++){const r=TO(Tm.pad,.028,.007,0xc9ced6,[-.3+i*.12,.5,.035],.004);r.rotation.y=PI/2;}
  Tm.stack=B(Tm.pad,.78,.94,1,0xf3eee2,[0,-.05,.02],null,.006);Tm.top=add(Tm.pad,new THREE.PlaneGeometry(.78,.94),own(0xffffff),[0,-.05,.03]);Tm.top.castShadow=false;
  Tm.fly=[];for(let i=0;i<10;i++){const geo=new THREE.PlaneGeometry(.78,.94,1,8);geo.translate(0,-.47,0);const m=new THREE.Mesh(geo,own(0xffffff,{side:THREE.DoubleSide}));m.castShadow=true;m.base=geo.attributes.position.array.slice();root.add(m);Tm.fly.push(m);}
  // station clock on a post
  C(Tm.clk,.05,.07,2.2,0x2f4a3a,[0,1.1,0],LT.metal);C(Tm.clk,.12,.16,.12,0x2f4a3a,[0,.06,0],LT.metal);Tm.face=G(Tm.clk,[0,2.42,0]);{const f=C(Tm.face,.3,.3,.12,0x2f4a3a,[0,0,0],LT.metal);f.rotation.x=PI/2;TO(Tm.face,.3,.02,0xe8b62a,[0,0,.062],.006);
    const ft=tx(256,256,(x,w,h)=>{x.fillStyle='#fffdf4';x.fillRect(0,0,w,h);x.fillStyle='#222';x.textAlign='center';x.textBaseline='middle';x.font='40px Anton';for(let i=1;i<=12;i++){const a=i*PI/6-PI/2;x.fillText(String(i),128+Math.cos(a)*96,128+Math.sin(a)*96);}for(let i=0;i<60;i++){const a=i*PI/30;x.fillRect(128+Math.cos(a)*118-2,128+Math.sin(a)*118-2,i%5?3:6,i%5?3:6);}});
    add(Tm.face,new THREE.CircleGeometry(.27,32),TT(0xffffff,ft),[0,0,.062]).castShadow=false;Tm.hh=G(Tm.face,[0,0,.07]);B(Tm.hh,.03,.15,.01,0x222222,[0,.06,0],null,0);Tm.mh=G(Tm.face,[0,0,.075]);B(Tm.mh,.02,.23,.01,0x222222,[0,.1,0],null,0);S(Tm.face,.022,0xd8322a,[0,0,.085],null,0);}
  // sky canvas (redrawn when the light changes), own fog, sun + moon far away (background, not sharp)
  const sc=document.createElement('canvas');sc.width=4;sc.height=512;Tm.sky=sc;Tm.skyT=new THREE.CanvasTexture(sc);Tm.skyT.colorSpace=THREE.SRGBColorSpace;Tm.fog=new THREE.Fog(0xcfe2ee,24,85);
  Tm.stars=Array.from({length:70},()=>[rnd()*4,rnd()*300,.5+rnd()]);
  Tm.bg=new THREE.Group();Tm.sun=spr(Tm.bg,glowT,0xffc070,true,1,false);Tm.moon=spr(Tm.bg,ctex(128,128,(x)=>{x.fillStyle='#f4f1e0';x.beginPath();x.arc(64,64,52,0,7);x.fill();x.fillStyle='rgba(150,150,170,.35)';for(const[a,b,r]of[[48,50,12],[80,70,9],[60,88,7],[84,40,6]]){x.beginPath();x.arc(a,b,r,0,7);x.fill();}}),0xffffff,false,1,false);
  Tm.moonG=spr(Tm.bg,glowT,0x9fb4ff,true,.5,false);return Tm;};
const SKYS=[['#1d5cc6','#3a84de','#78b4ee','#b9dcf6','#e4f0f4'],['#141a44','#4a3672','#c8607a','#f6a45c','#f9c98a'],['#03061a','#081030','#111d4a','#1a2758','#22305f']];
const _sky=(Tm,f)=>{const key=Math.round(f*120);if(Tm.sk===key)return;Tm.sk=key;const x=Tm.sky.getContext('2d'),g=x.createLinearGradient(0,0,0,512),st=[0,.28,.46,.56,1];
  for(let i=0;i<5;i++)g.addColorStop(st[i],'#'+col3(SKYS[0][i],SKYS[1][i],SKYS[2][i],f).getHexString());x.fillStyle=g;x.fillRect(0,0,4,512);
  const sa=cl((f-.6)/.35);if(sa>0)for(const[a,b,r]of Tm.stars){x.fillStyle=`rgba(255,255,240,${sa*(.5+.5*r/1.5)})`;x.fillRect(a,b,1,1);}Tm.skyT.needsUpdate=true;};
// TIME: time passing. o.mode 'calendar' (default): a tear-off calendar on an easel at o.t, pages peel, rip and flutter to the floor, faster and faster.
//   o.from / o.to: month names ('MAR'..'NOV', wraps over the year) or day numbers ('1'..'30'), or o.pages [...labels]; o.month / o.year header text.
//   'daynight': the sky goes day -> dusk -> night (o.from / o.to numbers 0..1 to go another way), lights dim, stars, sun sets and moon rises;
//   calls o.setNight(f) every frame if the set provides it. o.clock: a station clock (at o.t in daynight, beside the calendar otherwise; or [x,y,z])
//   whose hands spin o.hours (10) hours. Hero stands beside: watches the pages (calendar) or waits and dozes off (daynight).
SH.time=(t,o)=>{const Tm=_mk('time',o,_time),T=o.t||[(o.x||0)+.55,0,-.35],s=t-o.a,D=o.b-o.a,mode=o.mode||'calendar',U=_U(t,o);_show(Tm,T);Tm.bg.visible=false;
  const cal=mode==='calendar';Tm.cal.visible=cal;Tm.fly.forEach(m=>m.visible=false);
  const ck=o.clock?(Array.isArray(o.clock)?o.clock:cal?[T[0]+.95,0,T[2]-.15]:T):null;Tm.clk.visible=!!ck;if(ck)Tm.clk.position.set(ck[0]-T[0],ck[1]-T[1],ck[2]-T[2]);
  const hx=T[0]-(cal||ck?.85:0),hz=T[2]+.3,bx=hx-.72,bz=hz+.35,obj=cal?[[T[0]-.45,0,T[2]],[T[0]+.45,2,T[2]]]:[];if(ck)obj.push([ck[0],0,ck[2]],[ck[0],2.75,ck[2]]);
  const pts=[...obj,...(o.A?_pp(hx,hz):[]),...(o.B?_pp(bx,bz):[])];if(!pts.length)pts.push(..._pp(T[0],T[2]));
  const F0=_fr(pts,{yaw:cal?.1:0,el:.2}),F1=_fr(pts,{yaw:cal?.04:0,el:.12,k:cal?.88:.95});_cam(o,t,F0,F1,ez(U));
  if(ck){const hrs=(o.hours??10)*ez(cl((s-.2)/(D-.5)));Tm.mh.rotation.z=-hrs*2*PI;Tm.hh.rotation.z=-(hrs/12)*2*PI-PI*.3;Tm.face.rotation.y=Math.atan2(camera.position.x-ck[0],camera.position.z-ck[2])*.6;}
  if(cal){let seq=o.pages;if(!seq){const a=String(o.from??'JAN'),b=String(o.to??'DEC'),ia=MON.findIndex(m=>m.startsWith(a.toUpperCase().slice(0,3))),ib=MON.findIndex(m=>m.startsWith(b.toUpperCase().slice(0,3)));
      if(ia>=0&&ib>=0&&isNaN(+a)){seq=[];for(let i=ia;;i=(i+1)%12){seq.push(MON[i]);if(i===ib&&seq.length>1||seq.length>24)break;}}
      else if(!isNaN(+a)&&!isNaN(+b)){const st=+b>=+a?1:-1,nn=Math.abs(+b-+a);seq=[];for(let i=0;i<=nn;i++)seq.push(String(+a+st*i));}else seq=[a,b];}
    if(seq.length>40)seq=seq.filter((_,i)=>i%Math.ceil(seq.length/40)===0||i===seq.length-1);
    const n=seq.length-1,s0=.35,s1=D-.55,tk=k2=>s0+(s1-s0)*(1-Math.pow(1-k2/Math.max(1,n),1.7));let done=0;for(let k2=1;k2<=n;k2++)if(s>=tk(k2))done++;
    _setMap(Tm.top,_pageT(Tm,seq[Math.min(done,n)],o));const fin=o.a+tk(n)+.05;Tm.top.scale.setScalar(1+.06*bump(t,fin,fin+.35));
    Tm.stack.scale.z=.03*(1-done/Math.max(1,n))+.004;Tm.stack.position.z=.02-Tm.stack.scale.z/2+.006;Tm.top.position.z=.024;
    Tm.root.updateMatrixWorld(true);const pg=Tm.pad.localToWorld(new V3(0,.42,.032)).sub(Tm.root.position);
    for(let k2=Math.max(1,done-Tm.fly.length+1);k2<=done;k2++){const m=Tm.fly[k2%Tm.fly.length],ts=tk(k2),gap=k2<n?tk(k2+1)-ts:.3,pd=Math.min(.2,Math.max(.07,gap*.7)),tau=s-ts;m.visible=true;
      _setMap(m,_pageT(Tm,seq[k2-1],o));const a=m.geometry.attributes.position,bs=m.base;let curl,rx,px=pg.x,py=pg.y,pz=pg.z,rz=0,ry=0;
      if(tau<pd){const q=ez(tau/pd);curl=.35*q;rx=-1.1*q;}
      else{const q=tau-pd,vt=.9,dx=R2(k2,.4,1.1)*(k2%2?1:-1);py=pg.y+PH.drag(q,1.2,vt);px=pg.x+dx*.5*(1-Math.exp(-q/.5))+.12*Math.sin(q*4+k2);pz=pg.z+.5*(1-Math.exp(-q/.6));
        const flr=-Tm.root.position.y+.004,ld=py<=flr;curl=.25+.15*Math.sin(q*6+k2);rx=-1.1-q*R2(k2+3,2,4);rz=.6*Math.sin(q*3+k2);ry=q*R2(k2+9,-2,2);
        if(ld){py=flr;let q2=q;for(let it=0;it<18;it++){q2-=.05;if(pg.y+PH.drag(q2,1.2,vt)>flr)break;}const lx=pg.x+dx*.5*(1-Math.exp(-q2/.5))+.12*Math.sin(q2*4+k2),lz=pg.z+.5*(1-Math.exp(-q2/.6));px=lx;pz=lz;rx=-PI/2;rz=0;ry=R2(k2,-1,1);curl=.02;}}
      for(let i=0;i<a.count;i++){const yy=bs[i*3+1];a.setZ(i,bs[i*3+2]+curl*yy*yy*2);}a.needsUpdate=true;m.geometry.computeVertexNormals();m.position.set(px,py,pz);m.rotation.set(rx,ry,rz);}
    _put(o.A,t,o,hx,hz,o.pA,[[0,'hips',{eyes:'open',look:[.7,-.1]}],[1.2,'think',{eyes:'open',look:[.7,0]}],[Math.max(2.2,D-1.1),'shrug',{brows:1,mouth:.3}]]);}
  else{const f=lerp(o.from??0,o.to??1,ez(cl((s-.1*D)/(.75*D))));_sky(Tm,f);scene.background=Tm.skyT;hemi.intensity=L3(.7,.45,.2,f);hemi.color.copy(col3(0xd4e8ff,0xd8a0c8,0x5a6ab8,f));
    sun.intensity=L3(3.4,1.1,.18,f);sun.color.copy(col3(0xffd09a,0xff8a4a,0x8fa8ff,f));Tm.fog.color.copy(col3(0xcfe2ee,0xe0a080,0x1a2240,f));scene.fog=Tm.fog;
    const nd=document.getElementById('night');if(nd){nd.style.opacity=(.5*ez(cl((f-.45)/.55))).toFixed(3);EV.night=1;}if(o.setNight)o.setNight(f);
    Tm.bg.visible=true;const fw=[-(F0[3]-F0[0]),-(F0[5]-F0[2])].map(v=>-v),fl=Math.hypot(...fw)||1,rg=_rgt(F0),base=[F0[0]+fw[0]/fl*90,F0[2]+fw[1]/fl*90];
    Tm.sun.position.set(base[0]+rg[0]*lerp(18,30,f),lerp(34,-12,ez(cl(f*1.2))),base[1]+rg[1]*lerp(18,30,f));Tm.sun.scale.setScalar(26);Tm.sun.material.color.copy(col3(0xfff0c0,0xff7a3a,0xff5a2a,f));
    const mf=ez(cl((f-.45)/.55));Tm.moon.position.set(base[0]-rg[0]*lerp(30,16,mf),lerp(-10,26,mf),base[1]-rg[1]*lerp(30,16,mf));Tm.moon.scale.setScalar(7);Tm.moon.material.opacity=mf;Tm.moonG.position.copy(Tm.moon.position);Tm.moonG.scale.setScalar(22);Tm.moonG.material.opacity=.5*mf;
    _put(o.A,t,o,hx,hz,o.pA,[[0,'hips',{eyes:'open'}],[D*.35,'cross',{eyes:'open',smile:-.2}],[D*.72,'down',{eyes:'closed',mouth:.2}]]);}
  _put(o.B,t,o,bx,bz,o.pB,[[0,'hips',{eyes:'open',look:[.6,0]}],[D*.5,'think',{}]],2);};

// ================= BREAK: a wire grocery basket whose handle snaps (groceries spill, bounce, roll), or a vase/plate that shatters into shards
const _break=()=>{const root=new THREE.Group(),Bk={root,dust:[]};const chrome=0xc9ced6,red=0xd8322a;
  // basket: origin at the bottom centre; a pivot at its right bottom edge for tipping over
  Bk.piv=G(root);Bk.bk=G(Bk.piv);const w=.42,d=.3,h=.24,wr=(a,b)=>rod(Bk.bk,a,b,.006,chrome,.004,.006,6);
  for(const y of[0,.08,.16,h]){const k2=1+y*.25,x=w/2*k2,z=d/2*k2;wr([-x,y,-z],[x,y,-z]);wr([-x,y,z],[x,y,z]);wr([-x,y,-z],[-x,y,z]);wr([x,y,-z],[x,y,z]);}
  for(let i=0;i<=7;i++){const u=-1+i*2/7;wr([u*w/2,0,d/2],[u*w/2*1.06,h,d/2*1.06]);wr([u*w/2,0,-d/2],[u*w/2*1.06,h,-d/2*1.06]);}for(let i=0;i<=5;i++){const u=-1+i*2/5;wr([w/2,0,u*d/2],[w/2*1.06,h,u*d/2*1.06]);wr([-w/2,0,u*d/2],[-w/2*1.06,h,u*d/2*1.06]);}
  for(let i=1;i<7;i++){const u=-1+i*2/7;wr([u*w/2,0,-d/2],[u*w/2,0,d/2]);}B(Bk.bk,w*1.08,.025,.03,red,[0,h,d/2*1.06],null,.005);B(Bk.bk,w*1.08,.025,.03,red,[0,h,-d/2*1.06],null,.005);
  Bk.hd=G(root);{const a=TO(Bk.hd,.2,.016,red,[0,0,0],.006,PI);a.position.y=0;B(Bk.hd,.1,.035,.04,red,[0,.2,0],null,.006);}   // handle arc (origin at its feet line), grip on top
  Bk.chip=B(root,.03,.02,.02,red,[0,0,0],null,.004);
  // groceries (each a group centred on its middle): can, can, apple x3, loaf, cereal, milk
  const lab=c=>tx(128,64,(x,W2,H2)=>{x.fillStyle=c;x.fillRect(0,0,W2,H2);x.fillStyle='#fff';x.fillRect(0,22,W2,20);x.fillStyle=c;x.font='18px Anton';x.textAlign='center';x.fillText('SOUP',W2/2,39);});
  const it=(f,o2)=>{const g=G(root);f(g);Object.assign(g,o2);return g;};Bk.items=[
    it(g=>C(g,.036,.036,.11,0xffffff,[0,0,0],lab('#d8322a'),.006),{lp:[-.12,.056,.05],r:.036,e:.35,roll:1.4,kind:'can'}),
    it(g=>C(g,.036,.036,.11,0xffffff,[0,0,0],lab('#2f6fbf'),.006),{lp:[-.04,.056,.08],r:.036,e:.35,roll:1.6,kind:'can'}),
    ...[[.1,.045,.07,0xd8322a],[.15,.045,-.04,0xe8402a],[.05,.11,0,0x7cc255]].map(([x,y,z,c])=>it(g=>{S(g,.042,c,[0,0,0],null,.006,[1,.92,1]);C(g,.004,.004,.03,0x5a3a1a,[0,.045,0],null,0);const lf=S(g,.016,0x4f9a3a,[.015,.05,0],null,0,[1.4,.3,.7]);lf.rotation.z=.5;},{lp:[x,y,z],r:.042,e:.45,roll:2.2,kind:'ball'})),
    it(g=>{const b=LIB.bread(g,0,0,{kind:'loaf',s:.55});b.position.y=-.047;},{lp:[-.08,.13,-.05],r:.045,e:.2,roll:9,kind:'loaf'}),
    it(g=>{const ct=tx(128,192,(x,W2,H2)=>{x.fillStyle='#ffb21a';x.fillRect(0,0,W2,H2);x.fillStyle='#d8322a';x.font='34px Anton';x.textAlign='center';x.fillText('CRUNCH',W2/2,48);x.fillStyle='#fff3c4';x.beginPath();x.arc(W2/2,120,38,0,7);x.fill();x.fillStyle='#c8642a';for(let i=0;i<9;i++){x.beginPath();x.arc(46+rnd()*36,100+rnd()*40,6,0,7);x.fill();}});B(g,.13,.19,.05,0xffffff,[0,0,0],ct);},{lp:[.02,.13,-.09],r:.025,e:.15,roll:12,kind:'box'}),
    it(g=>{B(g,.07,.15,.07,0xffffff,[0,0,0],tx(64,128,(x,W2,H2)=>{x.fillStyle='#fff';x.fillRect(0,0,W2,H2);x.fillStyle='#2f6fbf';x.fillRect(0,70,W2,40);x.font='18px Anton';x.fillStyle='#fff';x.textAlign='center';x.fillText('MILK',W2/2,96);}));const tp=add(g,new THREE.CylinderGeometry(0,.05,.04,4),TT(0xffffff),[0,.095,0]);tp.rotation.y=PI/4;},{lp:[.15,.09,.07],r:.035,e:.2,roll:10,kind:'box'})];
  // vase / plate shards (lathe bands x wedges), plus the whole outline shown before it breaks
  Bk.vase=G(root);Bk.shards=[];Bk.vol=G(Bk.vase);Bk.volM=new THREE.Mesh(new THREE.BufferGeometry(),OUTM);Bk.vol.add(Bk.volM);
  const pat=tx(256,128,(x,W2,H2)=>{x.fillStyle='#f4efe4';x.fillRect(0,0,W2,H2);x.fillStyle='#2f6fbf';for(const y of[18,104])x.fillRect(0,y,W2,8);for(let i=0;i<8;i++){x.beginPath();x.arc(i*32+16,62,12,0,7);x.fill();}});
  Bk.shapes={vase:[[.001,0],[.09,0],[.12,.06],[.14,.16],[.1,.27],[.06,.32],[.075,.38]],plate:[[.001,0],[.09,0],[.14,.012],[.16,.03],[.165,.035]]};Bk.mat=TT(0xffffff,pat,{side:THREE.DoubleSide});
  for(let i=0;i<20;i++){const m=new THREE.Mesh(new THREE.BufferGeometry(),Bk.mat);m.castShadow=true;Bk.vase.add(m);Bk.shards.push(m);}
  for(let i=0;i<18;i++)Bk.dust.push(spr(root,puffT(),0xe8dcc8,false,0));return Bk;};
const _shardGeo=(Bk,kind)=>{if(Bk.kind===kind)return;Bk.kind=kind;const pr=Bk.shapes[kind]||Bk.shapes.vase,nb=kind==='plate'?1:3,nw=kind==='plate'?7:6,per=Math.ceil((pr.length-1)/nb);
  Bk.volM.geometry.dispose();Bk.volM.geometry=new THREE.LatheGeometry(pr.map(([a,b])=>new THREE.Vector2(a+.01,b)),24);let i=0;
  for(let b=0;b<nb;b++)for(let wv=0;wv<nw;wv++){const sub=pr.slice(b*per,Math.min(pr.length,(b+1)*per+1)).map(([a,y])=>new THREE.Vector2(a,y)),ph=wv/nw*2*PI,pl=2*PI/nw,geo=new THREE.LatheGeometry(sub,4,ph,pl);
    const rm=sub.reduce((a,v)=>a+v.x,0)/sub.length,ym=sub.reduce((a,v)=>a+v.y,0)/sub.length,c=[rm*Math.sin(ph+pl/2),ym,rm*Math.cos(ph+pl/2)];geo.translate(-c[0],-c[1],-c[2]);
    const m=Bk.shards[i++];m.geometry.dispose();m.geometry=geo;m.c=c;m.dir=[Math.sin(ph+pl/2),Math.cos(ph+pl/2)];m.visible=true;}
  for(;i<Bk.shards.length;i++){Bk.shards[i].visible=false;Bk.shards[i].c=null;}};
// BREAK: something breaking. o.what 'basket' (default): the hero carries a wire grocery basket, the handle snaps at o.snap (.8 s), the basket drops,
//   tips over, cans and apples bounce and roll away, the loaf/boxes slide, dust puffs, camera shake on impact; the broken handle stays in his hand.
//   o.what 'vase' | 'plate': the object stands at o.t (o.t[1] = surface height; on the floor it is dropped from o.h, 1 m), tips at o.snap, falls and
//   shatters into shards that fly, bounce and settle. Hero (o.A) reacts: shock, then facepalm.
SH.break=(t,o)=>{const Bk=_mk('break',o,_break),s=t-o.a,ts=o.snap??.8,what=o.what||'basket',T=o.t||[(o.x||0)+(what==='basket'?0:.6),0,what==='basket'?0:-.2];_show(Bk,[0,0,0]);
  Bk.dust.forEach(d=>d.visible=false);let dn=0;const puff=(p,tb,sz,n=1)=>{for(let i=0;i<n;i++){const u=(s-tb)/.75;if(u<0||u>=1||dn>=Bk.dust.length)return;const a=i/n*2*PI;_puff(Bk.dust[dn++],[p[0]+Math.cos(a)*sz*.4*u,p[1]+.02,p[2]+Math.sin(a)*sz*.25*u],u,sz,.55,.18);}};
  const bas=what==='basket';Bk.piv.visible=Bk.hd.visible=Bk.chip.visible=bas;Bk.items.forEach(m=>m.visible=bas);Bk.vase.visible=!bas;
  // staging: hero at o.t (basket) or left of the object; planned camera gives the right/forward vectors
  const hx=bas?T[0]:T[0]-.8,hz=bas?T[2]:T[2]+.35,ch=o.A?_pp(hx,hz):[];let F0,F1,rg;
  if(bas){F0=_fr([...ch,[hx+.45,.3,hz+.2],[hx-.3,1.9,hz]],{el:.15,yaw:.06});rg=_rgt(F0);const ax=hx+rg[0]*.55,az=hz+rg[1]*.55+.25;F1=_fr([...ch,[ax-.7,0,az-.2],[ax+.9,0,az+.5],[ax+.9,.1,az-.4]],{el:.5,ly:-.25,yaw:.1});}
  else{F0=_fr([...ch,[T[0]-.2,T[1],T[2]],[T[0]+.3,T[1]+.5,T[2]]],{el:.2});rg=_rgt(F0);F1=_fr([...ch,[T[0]-.8,0,T[2]-.5],[T[0]+.9,0,T[2]+.6],[T[0],T[1]+.4,T[2]]],{el:.45,ly:-.2});}
  const fw=[-rg[1],rg[0]],cv=[-fw[0],-fw[1]];   // fw = into the screen, cv = toward the camera
  if(bas){const H0=[hx+rg[0]*.05+cv[0]*.22,.73,hz+rg[1]*.05+cv[1]*.22],yb0=H0[1]-.2-.24,fT=PH.drop(yb0),tl=ts+fT,yaw=Math.atan2(-rg[1],rg[0]);
    const tilt=s<ts?0:s<tl?.35*ez((s-ts)/fT):lerp(.35,1.42,Math.min(1.08,1-Math.pow(1-cl((s-tl)/.32),3)*(1-.08*Math.sin(cl((s-tl)/.32)*PI)))),f=PH.fall(s,ts,yb0,{e:.15,n:1}),L=PH.land(s,tl,{squash:.18});
    const sway=s<ts?.05*Math.sin(s*3.1):0;Bk.piv.position.set(H0[0]+Math.cos(yaw)*.21,f.y,H0[2]-Math.sin(yaw)*.21);Bk.piv.rotation.set(0,yaw,0);Bk.bk.position.set(-.21,0,0);
    Bk.piv.children[0].rotation.set(0,0,0);Bk.piv.rotation.z=0;Bk.piv.rotateZ(-tilt+sway);Bk.bk.scale.set(L.sx,L.sy,L.sx);Bk.piv.updateMatrixWorld(true);
    const at=p=>Bk.bk.localToWorld(new V3(...p));
    // groceries ride in the basket until it lands, then spill toward the tip side and the camera
    Bk.items.forEach((m,i)=>{const r0=Bk.items[i].lp;if(s<tl){const wp=at(r0);m.position.copy(wp);m.quaternion.copy(Bk.bk.getWorldQuaternion(_q));return;}
      const yw0=Math.atan2(-rg[1],rg[0]);const tq=(()=>{_e.set(0,yw0,-.35);return new THREE.Quaternion().setFromEuler(_e);})();
      const lp=new V3(...r0).add(new V3(-.21,0,0)).applyQuaternion(tq);const p0=[H0[0]+Math.cos(yw0)*.21+lp.x,lp.y+.02,H0[2]-Math.sin(yw0)*.21+lp.z];
      const sp=R2(i,.7,1.7),vx=rg[0]*sp+cv[0]*R2(i+3,.2,.9)+fw[0]*R2(i+5,-.3,.3),vz=rg[1]*sp+cv[1]*R2(i+3,.2,.9)+fw[1]*R2(i+5,-.3,.3),vy=R2(i+7,.9,2.1);
      const b=PH.body(s,tl,p0,[vx,vy,vz],{floor:m.r,e:m.e,roll:m.roll,fr:.35}),hz2=Math.hypot(vx,vz)||1;m.position.set(...b.p);
      const hd=Math.atan2(-vz,vx),sa=PH.spin(s-tl,b.t1-tl,R2(i+11,8,15));
      if(m.kind==='can'){_q.setFromEuler(_e.set(0,hd+PI/2,PI/2));_q2.setFromAxisAngle(_v[0].set(vz/hz2,0,-vx/hz2),b.d/m.r);m.quaternion.copy(_q2).multiply(_q);}
      else if(m.kind==='ball'){_q2.setFromAxisAngle(_v[0].set(vz/hz2,0,-vx/hz2),b.d/m.r);m.quaternion.copy(_q2);}
      else{_q.setFromEuler(_e.set(m.kind==='box'?-PI/2:0,hd+R2(i,-.5,.5),0));m.quaternion.copy(_q);}
      _q2.setFromAxisAngle(_v[1].set(hr(i),hr(i+1),hr(i+2)).normalize(),sa);m.quaternion.multiply(_q2);
      if(b.land!=null)puff([b.p[0],0,b.p[2]],b.t1,.18);});
    if(s>=tl)puff([Bk.piv.position.x-Math.cos(yaw)*.2,0,Bk.piv.position.z],tl,.45,6);
    // handle: held until the snap, then the hand keeps the broken arc; a chip flies off
    _cam(o,t,F0,F1,ez(cl((s-ts+.05)/.6)),s>=tl?1.2*hit(t,o.a+tl):0);
    const gp=[H0[0],H0[1],H0[2]];
    if(o.A){pput(o.A,hx,hz);const aL=_aim(o.A,new V3(gp[0]-rg[0]*.07,gp[1]+.02,gp[2]-rg[1]*.07)),aR=_aim(o.A,new V3(gp[0]+rg[0]*.07,gp[1]+.02,gp[2]+rg[1]*.07));
      prun(o.A,t,_rel(o,o.pA,[[0,'hold',{hL:aL,hR:aR,eyes:'happy',smile:.8,look:[.2,.3]}],[ts+.03,'scared',{look:[.4,.6]}],[ts+1.0,'facepalm',{}]]));}
    const hp=s<ts||!o.A?new V3(gp[0],gp[1]-.2,gp[2]):_hand(o.A,'R').add(new V3(0,-.2,0));Bk.hd.position.copy(hp);Bk.hd.rotation.set(0,yaw,s<ts?0:.8*Math.exp(-(s-ts)*3)*Math.sin((s-ts)*9)+.4);
    Bk.chip.visible=s>=ts;if(s>=ts){const b=PH.body(s,ts,[gp[0]+rg[0]*.2,gp[1]-.1,gp[2]+rg[1]*.2],[rg[0]*.9,1.6,rg[1]*.9],{floor:.01,e:.4});Bk.chip.position.set(...b.p);Bk.chip.rotation.set(s*9,s*7,0);}}
  else{_shardGeo(Bk,what);const y0=T[1]>0?T[1]:(o.h??1),tip=ts+.22,fT=PH.drop(y0),tl=tip+fT,f=PH.fall(s,tip,y0,{n:0}),tilt=s<ts?0:Math.min(PI*.6,1.8*Math.pow(s-ts,1.6)),yaw=Math.atan2(-rg[1],rg[0]);
    Bk.vol.visible=s<tl;const L=PH.land(s,tl,{squash:.3});
    Bk.shards.forEach((m,i)=>{if(!m.c)return;if(s<tl){_e.set(0,yaw,-tilt);_q.setFromEuler(_e);const p=new V3(...m.c).applyQuaternion(_q);m.position.set(T[0]+p.x,(s<tip?y0:f.y)+p.y,T[2]+p.z);m.quaternion.copy(_q);m.scale.set(1,1,1);return;}
      const sp=R2(i,.6,1.6),v=[m.dir[0]*sp+rg[0]*.3+cv[0]*.3,R2(i+4,.6,2.2),m.dir[1]*sp+rg[1]*.3+cv[1]*.3],b=PH.body(s,tl,[T[0]+m.c[0],m.c[1]*.3+.01,T[2]+m.c[2]],v,{floor:.012,e:.3,fr:.5,roll:7});
      m.position.set(...b.p);_q.setFromEuler(_e.set(R2(i+8,-1,1)>0?PI/2:-PI/2,R2(i+9,0,6),0));_q2.setFromAxisAngle(_v[1].set(hr(i),hr(i+1),hr(i+2)).normalize(),PH.spin(s-tl,b.t1-tl,R2(i,9,16)));m.quaternion.copy(_q).multiply(_q2);
      if(b.land!=null&&i%3===0)puff([b.p[0],0,b.p[2]],b.t1,.14);});
    Bk.vol.position.set(T[0],s<tip?y0:f.y,T[2]);Bk.vol.rotation.set(0,yaw,-tilt);if(s>=tl)puff([T[0],0,T[2]],tl,.5,6);
    _cam(o,t,F0,F1,ez(cl((s-ts+.05)/.7)),s>=tl?1.1*hit(t,o.a+tl):0);
    _put(o.A,t,o,hx,hz,o.pA,[[0,'hips',{eyes:'open',look:[.6,-.2]}],[ts+.05,'scared',{look:[.6,.5]}],[tl+.9,'facepalm',{}]]);}
  _put(o.B,t,o,hx+rg[0]*1.25+cv[0]*.3,hz+rg[1]*1.25+cv[1]*.3,o.pB,[[0,'hips',{eyes:'open',look:[-.5,.2]}],[ts+.3,'laugh',{}]],2);};

// ================= MONEY: thousands of coins, banknote bundles and loose notes raining onto a growing mound (instanced, ink-outlined)
const NC=2100,NS=620,NN=300;
const _money=()=>{const root=new THREE.Group(),Mo={root};
  const billT=tx(256,112,(x,w,h)=>{x.fillStyle='#cfe3c1';x.fillRect(0,0,w,h);x.strokeStyle='#3f7a4a';x.lineWidth=6;x.strokeRect(6,6,w-12,h-12);x.lineWidth=2;x.strokeRect(14,14,w-28,h-28);x.fillStyle='#9cc48c';x.beginPath();x.ellipse(w/2,h/2,30,38,0,0,7);x.fill();x.fillStyle='#3f7a4a';x.beginPath();x.arc(w/2,h/2-6,12,0,7);x.fill();x.fillRect(w/2-16,h/2+8,32,16);x.font='30px Anton';x.textAlign='center';x.textBaseline='middle';x.fillText('100',38,34);x.fillText('100',w-38,h-32);x.fillText('$',w-36,36);});
  const topT=tx(256,112,(x,w,h)=>{x.drawImage(billT.image,0,0);x.fillStyle='#e8b62a';x.fillRect(w/2-26,0,52,h);x.fillStyle='#7a5a10';x.font='16px Anton';x.textAlign='center';x.save();x.translate(w/2,h/2);x.rotate(-PI/2);x.fillText('$10,000',0,6);x.restore();});
  const edgeT=tx(128,32,(x,w,h)=>{x.fillStyle='#f3efe2';x.fillRect(0,0,w,h);x.fillStyle='rgba(80,110,80,.35)';for(let i=1;i<h;i+=3)x.fillRect(0,i,w,1);x.fillStyle='#e8b62a';x.fillRect(w/2-13,0,26,h);});
  const coinT=tx(128,128,(x,w,h)=>{x.fillStyle='#f2c230';x.fillRect(0,0,w,h);x.strokeStyle='#b8860b';x.lineWidth=7;x.beginPath();x.arc(64,64,52,0,7);x.stroke();x.fillStyle='#b8860b';x.font='76px Anton';x.textAlign='center';x.textBaseline='middle';x.fillText('$',64,68);});
  const rimT=tx(64,16,(x,w,h)=>{x.fillStyle='#e0ad22';x.fillRect(0,0,w,h);x.fillStyle='#b8860b';for(let i=0;i<w;i+=4)x.fillRect(i,0,2,h);});
  const tm=m=>new THREE.MeshToonMaterial({map:m,gradientMap:TGR}),mk=(geo,mat,ol,n)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;root.add(m);
    if(ol){const q=new THREE.InstancedMesh(ol,OUTM,n);q.instanceMatrix=m.instanceMatrix;q.frustumCulled=false;root.add(q);}return m;};
  Mo.coin=mk(new THREE.CylinderGeometry(.05,.05,.012,18),[tm(rimT),tm(coinT),tm(coinT)],new THREE.CylinderGeometry(.058,.058,.022,18),NC);
  Mo.stack=mk(new THREE.BoxGeometry(.3,.07,.14),[tm(edgeT),tm(edgeT),tm(topT),tm(billT),tm(edgeT),tm(edgeT)],new THREE.BoxGeometry(.316,.086,.156),NS);
  Mo.note=mk(new THREE.PlaneGeometry(.17,.075),new THREE.MeshToonMaterial({map:billT,gradientMap:TGR,side:THREE.DoubleSide}),null,NN);Mo.note.castShadow=false;
  // slots in a unit cone (r<=1, y<=1): key = when the growing cone reaches the slot (scale sigma = r + y), so the pile grows outward and upward
  const sl=[];for(let i=0;i<NC+NS+NN;i++){let r,y;do{r=Math.sqrt(rnd());y=rnd();}while(r+y>1);const ty=i<NC?0:i<NC+NS?1:2;sl.push({r,y,a:rnd()*2*PI,k:ty===2?Math.min(1,r+y+.05+rnd()*.1):r+y,ty,h:rnd(),h2:rnd(),h3:rnd()});}
  Mo.core=add(root,new THREE.ConeGeometry(1,1,40,1,true).translate(0,.5,0),own(0xb8841a,{map:(()=>{const c2=coinT.clone();c2.needsUpdate=true;return c2;})()}),[0,0,0]);Mo.core.material.map.wrapS=Mo.core.material.map.wrapT=THREE.RepeatWrapping;Mo.core.material.map.repeat.set(14,6);
  sl.sort((p,q)=>p.k-q.k);Mo.sl=sl;Mo.tw=[];for(let i=0;i<14;i++)Mo.tw.push(spr(root,glowT,0xfff3b0,true,0,false));return Mo;};
// MONEY: money piling up: coins and banknote bundles rain down and pile into a growing mound at o.t, loose notes flutter on top,
//   glints twinkle; hero stands small beside it (stunned, then coin-eyed cheering), camera cranes up to show the size.
//   o.s mound scale (1: 1.5 m radius, 1.3 m high), o.fill how full it gets (1), o.dur time to fill (85% of the shot), o.pre how much is already there (.08)
SH.money=(t,o)=>{const Mo=_mk('money',o,_money),T=o.t||[(o.x||0)+.6,0,-1.2],sc=o.s||1,s=t-o.a,D=o.dur??(o.b-o.a)*.85,R=1.5*sc,Hm=1.3*sc,fill=o.fill??1,pre=o.pre??.08;_show(Mo,T);
  const sig=q=>fill*Math.cbrt(cl(pre+(1-pre)*q/D)),sg=sig(s),tOf=kk=>D*(Math.pow(kk/fill,3)-pre)/(1-pre),slope=Math.atan2(Hm,R);
  const hx=T[0]-R*fill-.45,hz=T[2]+.35,bx=T[0]+R*fill+.45,bz=T[2]+.4,ch=[...(o.A?_pp(hx,hz):[]),...(o.B?_pp(bx,bz):[])];
  const F0=_fr([...ch,[T[0]-R*.6,0,T[2]+.2],[T[0]-R*.6,1,T[2]]],{el:.05,yaw:.15}),F1=_fr([...ch,[T[0]-R*fill,0,T[2]],[T[0]+R*fill,0,T[2]],[T[0],Hm*fill+.3,T[2]],[T[0],0,T[2]+R*fill]],{el:2.4,yaw:.05,ly:-.2});
  _cam(o,t,F0,F1,_as(_U(t,o)));
  let ci=0,si=0,ni=0;for(const q of Mo.sl){const M2=q.ty===0?Mo.coin:q.ty===1?Mo.stack:Mo.note,idx=q.ty===0?ci++:q.ty===1?si++:ni++;if(q.k>fill){_o3.scale.setScalar(0);_o3.updateMatrix();M2.setMatrixAt(idx,_o3.matrix);continue;}
    const tl=tOf(q.k),x=Math.cos(q.a)*q.r*R,z=Math.sin(q.a)*q.r*R,y=q.y*Hm+(q.ty===0?.006:q.ty===1?.035:.004),top=3.6+q.h*1.8,
      tf=q.ty===2?(()=>{let lo=0,hi=12;for(let it=0;it<20;it++){const m=(lo+hi)/2;if(top+PH.drag(m,.3,.9)>y)lo=m;else hi=m;}return hi;})():PH.drop(top-y),tau=s-(tl-tf);
    if(tau<0){_o3.scale.setScalar(0);_o3.updateMatrix();M2.setMatrixAt(idx,_o3.matrix);continue;}
    _e.set((q.h2-.5)*.3,q.a+q.h3*2,(q.h-.5)*.3);_q.setFromEuler(_e);_q2.setFromAxisAngle(_v[0].set(-Math.sin(q.a),0,Math.cos(q.a)),-slope*(.6+.4*q.h)*(q.r>.05?1:0));_q.premultiply(_q2);
    if(tau<tf){const u=tau/tf,dx=(q.h2-.5)*.6*(1-u),dz=(q.h3-.5)*.6*(1-u);let yy;
      if(q.ty===2){yy=top+PH.drag(tau,.3,.9);_o3.position.set(T[0]+x+dx+.2*Math.sin(tau*3+q.a)*(1-u),T[1]+yy,T[2]+z+dz);_q2.setFromEuler(_e.set(Math.sin(tau*4+q.h*6)*1.2*(1-u),tau*2,Math.cos(tau*3)*.8*(1-u)));}
      else{yy=top-PH.g*tau*tau/2;_o3.position.set(T[0]+x+dx,T[1]+yy,T[2]+z+dz);_q2.setFromAxisAngle(_v[1].set(q.h,q.h2,q.h3).normalize(),(tf-tau)*(q.ty===0?14:5));}
      _o3.quaternion.copy(_q).multiply(_q2);_o3.scale.setScalar(1);}
    else{const f=PH.fall(s,tl,0,{v0:q.ty===1?.45:q.ty===0?.6:0,e:.25,n:1}),L=q.ty===1?PH.land(s,tl,{squash:.2}):{sx:1,sy:1};_o3.position.set(T[0]+x,T[1]+y+f.y,T[2]+z);_o3.quaternion.copy(_q);_o3.scale.set(L.sx,L.sy,L.sx);}
    _o3.updateMatrix();M2.setMatrixAt(idx,_o3.matrix);}
  Mo.coin.instanceMatrix.needsUpdate=Mo.stack.instanceMatrix.needsUpdate=Mo.note.instanceMatrix.needsUpdate=true;
  Mo.core.visible=sg>.05;Mo.core.scale.set(R*sg*.86,Hm*sg*.84,R*sg*.86);
  Mo.tw.forEach((w,i)=>{const a=hr(i)*2*PI,r=hr(i+1)*.9,ph=(t*1.3+hr(i+2))%1;w.visible=sg>.1;w.position.set(Math.cos(a)*r*R*sg,(1-r)*Hm*sg+.05,Math.sin(a)*r*R*sg);w.scale.setScalar(.35*Math.sin(ph*PI));w.material.opacity=Math.sin(ph*PI);});
  _put(o.A,t,o,hx,hz,o.pA,[[0,'hips',{eyes:'open',look:[.7,-.6]}],[.5,'liftoff',{}],[Math.max(1.6,D*.55),'cheer',{eyes:'coin',smile:1,mouth:.9}]]);
  _put(o.B,t,o,bx,bz,o.pB,[[0,'scared',{look:[-.7,-.5]}],[Math.max(1.4,D*.5),'faint',{}]],2);};
window.EVH={EV,aim:_aim,hand:_hand,fr:_fr,pp:_pp,fitD:_fitD};   // staging helpers for stories: EVH.aim(P,worldV3), EVH.fr(points,o), EVH.pp(x,z)
}
