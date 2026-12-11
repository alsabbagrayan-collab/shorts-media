// ===== SHOT LIBRARY: ready-made, directed shots. A Short is a list of these, timed to the voice.
// Use: in update(t) call SHOTS(t,[[a,b,'name',{...}],...]) where a/b are the shot's start/end seconds.
// Every shot takes o.A (hero puppet) and o.B (second puppet or null), o.x (stage centre x, default 0),
// o.pA / o.pB (pose beats, times relative to the shot start: [[0,'point',{eyes:'smug'}],[1.2,'cheer',{}]]),
// o.t (target [x,y,z] for point/reveal), o.hit (seconds into the shot for a punch-in + shake).
// Built in: wind-up and settle on every camera move, hands on arcs (prun), idle life, no snapping.
// Joins (Dec 11): shots GLIDE into each other instead of cutting: for base.glide seconds (.35) at the start of a shot the camera
// eases (smootherstep, no overshoot) from where the previous shot's camera ended to the new shot's own move, people who are in both
// shots slide from their old mark (if it is under base.slide = 1.0 away; further = they just appear) and blend from their old pose.
// Per shot: {cut:1} = hard cut (jump in time or place), {glide:.6} = this join's length. base.glide=0 = hard cuts everywhere.
// A join where the camera would travel more than base.far (3) units cuts by itself (a glide that long swooshes through the set).
// Motion blur: SHOTS sets the global MB (0..1, window.MB) from the camera's speed (glides, whips, fast moves); tools/macrec.js then
// averages a few sub-frames for that frame. base.mb scales it (0 = off). A story can also set window.MB itself after SHOTS.
// Camera moves (Dec 11), see each shot: orbit (o.deg,o.from,o.r,o.h,o.c), crane (o.t,o.top,o.d), fly (o.path,o.t,o.ahead),
// whip2 (o.t,o.t2,o.w,o.wd,o.ov,o.d), path (o.path,o.look,o.ease).
let _PROBE=0,CAMP=null,MB=0;window.MB=0;   // _PROBE: camera-only evaluation (no puppets drawn); CAMP: last camera pose {p,l,dr,sh}
// cam() also records its pose (without drift and shake) so SHOTS can blend between shots
const _cam0=cam;cam=(a,b=a,x=0,t=0,dr=.04,sh=0)=>{const c=a.map((v,i)=>lerp(v,b[i],x));CAMP={p:c.slice(0,3),l:c.slice(3),dr,sh};if(!_PROBE)_cam0(a,b,x,t,dr,sh);};
const SH={},_U=(t,o)=>cl((t-o.a)/Math.max(.01,o.b-o.a));
const _as=u=>ez(u)-.045*Math.sin(2*PI*u)*(1-u);        // anticipation (small pull back), then settle
const _whip=u=>u<.35?ez(u/.35):1;                          // fast whip, then hold
const _rel=(o,bs,dflt)=>(bs||dflt).map(([s,p,e])=>[o.a+s,p,e||{}]);
const _hide=(...P)=>_PROBE||P.forEach(p=>p&&(p.g.visible=false));
const _cm=(o,t,p0,p1,u,sh=0)=>{const x=o.x||0,f=a=>[a[0]+x,a[1],a[2],a[3]+x,a[4],a[5]];cam(f(p0),f(p1),u,t,.012,sh+(o.hit!=null?hit(t,o.a+o.hit):0));};
const _two=(o,t,ax=-.45,bx=.45)=>{const x=o.x||0;pput(o.A,x+ax,0);prun(o.A,t,_rel(o,o.pA,[[0,'present',{mouth:.6,smile:1}]]));
  if(o.B){pput(o.B,x+bx,-.05);prun(o.B,t,_rel(o,o.pB,[[0,'hips',{}]]),{ph:2});}};
// establishing wide: high and back, cranes down into the two-shot
SH.wide=(t,o)=>{_two(o,t);_cm(o,t,[0,1.6,5.2,0,1.0,-1.2],[0,.8,3.3,0,1.1,-.2],_as(_U(t,o)));};
// two people talking, slow push in
SH.talk=(t,o)=>{_two(o,t);_cm(o,t,[0,.72,3.15,0,1.1,-.2],[.05,.72,2.8,0,1.12,-.2],ez(_U(t,o)));};
// close-up on the hero, slow push, optional punch-in
SH.close=(t,o)=>{_hide(o.B);const x=o.x||0;pput(o.A,x,0);prun(o.A,t,_rel(o,o.pA,[[0,'hips',{eyes:'smug',smirk:1}]]));
  const u=ez(_U(t,o)),p=o.hit!=null?pop(t,o.a+o.hit,.3):0;_cm(o,t,[.05,1.18,1.75-p*.25,0,1.28,0],[0,1.2,1.5-p*.25,0,1.3,0],u);};
// reaction close-up on the second person (shock by default) with a camera kick
SH.react=(t,o)=>{const P=o.B||o.A;_hide(o.B&&o.A);const x=o.x||0;pput(P,x,0);prun(P,t,_rel(o,o.pB||o.pA,[[0,'scared',{eyes:'open',mouth:.9}]]),{ph:1});
  const p=pop(t,o.a,.25);_cm({...o,hit:o.hit??0},t,[.1,1.2,2.25-p*.3,.05,1.3,0],[.1,1.2,2.0-p*.3,.05,1.3,0],ez(_U(t,o)));};
// the doubter laughs while the hero stands behind, out of focus
SH.laugh=(t,o)=>{const x=o.x||0;pput(o.A,x-.45,-1.2);prun(o.A,t,_rel(o,o.pA,[[0,'cross',{eyes:'angry'}]]));
  if(o.B){pput(o.B,x+.25,.1);prun(o.B,t,_rel(o,o.pB,[[0,'laugh',{}]]),{ph:2});}
  _cm(o,t,[.55,1.0,2.2,.1,1.2,-.3],[.45,1.0,1.95,.1,1.2,-.3],ez(_U(t,o)));};
// hero walks in from the side to the mark, camera trails
SH.walkin=(t,o)=>{_hide(o.B);const x=o.x||0,u=_U(t,o),wu=cl(u/.7),px=lerp(-2.3,-.1,ez(wu));pput(o.A,x+px,0);
  prun(o.A,t,wu<1?[[o.a,'hips',{walk:1,dir:1}]]:_rel(o,o.pA,[[0,'wave',{smile:1,mouth:.5}]]));
  _cm(o,t,[px*.5-.4,.75,3.0,px*.6,1.1,-.2],[-.05,.75,2.7,-.05,1.12,-.2],ez(u));};
// hero runs across, camera pans with a lead
SH.run=(t,o)=>{_hide(o.B);const x=o.x||0,u=_U(t,o),px=lerp(-1.5,1.5,u);pput(o.A,x+px,0);prun(o.A,t,[[o.a,'hips',{run:1,dir:1,mouth:.7}]]);
  cam([x+px-.4,.8,2.6,x+px+.5,1.1,-.2],undefined,0,t,.02);};
// hero points, camera follows the point to the target
SH.point=(t,o)=>{_hide(o.B);const x=o.x||0,T=o.t||[x+1.6,1.0,-1.2];pput(o.A,x-.6,0);prun(o.A,t,_rel(o,o.pA,[[0,'point',{eyes:'open',mouth:.6}]]));
  const u=_U(t,o),w=ez(cl((u-.45)/.4));cam([x-.4,.85,2.6,x-.4,1.15,-.2],[T[0]*.5+x*.5-.2,T[1]*.6+.5,T[2]+5.2,T[0],T[1]*.8,T[2]],w,t,.012);};
// starts tight on the key prop, pulls back and cranes up to show the hero beside it
SH.reveal=(t,o)=>{_hide(o.B);const x=o.x||0,T=o.t||[x+.9,1.0,-.4];pput(o.A,x-.5,.1);prun(o.A,t,_rel(o,o.pA,[[0,'present',{smile:1,mouth:.7}]]));
  const u=_as(_U(t,o));cam([T[0],T[1]+.05,T[2]+1.0,T[0],T[1],T[2]],[x+.15,1.25,3.4,x+.15,1.05,-.3],u,t,.012);};
// big idea: eureka pose with a punch-in and shake on the beat
SH.eureka=(t,o)=>{_hide(o.B);const x=o.x||0;pput(o.A,x,0);prun(o.A,t,_rel(o,o.pA,[[0,'think',{eyes:'open'}],[.45,'eureka',{eyes:'open',mouth:.9,smile:1}]]));
  const p=pop(t,o.a+.45,.3);_cm({...o,hit:o.hit??.45},t,[0,1.1,2.4-p*.5,0,1.25,0],[0,1.12,2.2-p*.5,0,1.25,0],ez(_U(t,o)));};
// hero thinking, slow dolly in
SH.think=(t,o)=>{_hide(o.B);const x=o.x||0;pput(o.A,x,0);prun(o.A,t,_rel(o,o.pA,[[0,'think',{eyes:'open'}]]));
  _cm(o,t,[.35,1.1,2.3,0,1.25,0],[.15,1.15,1.8,0,1.28,0],ez(_U(t,o)));};
// whip pan from the hero to the second person
SH.whip=(t,o)=>{_two(o,t,-.9,.9);const u=ez(cl((_U(t,o)-.4)/.18));_cm(o,t,[-.9,1.1,1.9,-.9,1.28,0],[.9,1.1,1.9,.9,1.28,0],u);};
// payoff: both cheer, camera cranes up
SH.cheer=(t,o)=>{_two(o,t,-.42,.42);prun(o.A,t,_rel(o,o.pA,[[0,'cheer',{smile:1,mouth:.9}]]));if(o.B)prun(o.B,t,_rel(o,o.pB,[[0,'clap',{smile:1,mouth:.8}]]),{ph:2});
  _cm(o,t,[0,.75,2.9,0,1.15,-.2],[0,1.35,3.4,0,1.05,-.2],_as(_U(t,o)));};
// ===== camera moves (Dec 11). All take the usual o.A, o.B, o.x, o.pA, o.pB, o.hit.
const _sh=(o,t)=>o.hit!=null?hit(t,o.a+o.hit):0,_V=a=>new THREE.Vector3(...a),_CRV=new WeakMap(),
  _crv=P=>{let c=_CRV.get(P);if(!c){c=new THREE.CatmullRomCurve3(P.map(_V),false,'centripetal');_CRV.set(P,c);}return c;};
// orbit: camera circles the pair at a steady height, eased. o.deg degrees (70), o.from start angle (-deg/2: ends as far right as it
// started left), o.r radius (2.9), o.h camera height (.9), o.c centre ([x,1.05,-.1], the pair)
SH.orbit=(t,o)=>{_two(o,t);const x=o.x||0,C=o.c||[x,1.05,-.1],d=o.deg??70,a=((o.from??-d/2)+d*ez(_U(t,o)))*PI/180,r=o.r||2.9;
  cam([C[0]+r*Math.sin(a),o.h??.9,C[2]+r*Math.cos(a),...C],undefined,0,t,.008,_sh(o,t));};
// crane: starts low near the ground in front, rises up and over to a high shot looking down. o.t target ([x,1.0,-.1], the pair),
// o.top end height above the target (1.6; much higher squashes the flat cartoon cards), o.d end distance (2.4)
SH.crane=(t,o)=>{_two(o,t);const x=o.x||0,T=o.t||[x,1.0,-.1],u=ez(_U(t,o)),
  p=_crv([[T[0]+.15,.28,T[2]+2.9],[T[0]+.1,T[1]+.45,T[2]+2.75],[T[0],T[1]+(o.top??1.6),T[2]+(o.d??2.4)]]).getPointAt(u);
  cam([p.x,p.y,p.z,T[0],T[1]+lerp(.25,-.2,u),T[2]],undefined,0,t,.008,_sh(o,t));};
// fly: fly-through along o.path ([x,y,z] points, Catmull-Rom spline) with eased speed. Looks along the path at first and turns to
// o.t (default the pair) by the end; o.ahead = how much it looks along the path at the start (.7; 1 = along the path the whole way).
// The default path is set for the bakery stage (props in front at z .4-1.5): it skims low past the foreground props toward the pair.
SH.fly=(t,o)=>{_two(o,t);const x=o.x||0,u=ez(_U(t,o)),c=_crv(o.path||[[x-1.6,.5,5],[x-1.15,.3,3.2],[x-.7,.42,2.55],[x-.05,.78,2.3]]),p=c.getPointAt(u),
  A=p.clone().add(c.getTangentAt(u).multiplyScalar(2)),w=o.ahead===1?1:(o.ahead??.7)*(1-ez(cl((u-.25)/.6))),L=_V(o.t||[x,1.1,-.2]).lerp(A,w);
  cam([p.x,p.y,p.z,L.x,L.y,L.z],undefined,0,t,.006,_sh(o,t));};
// whip2: holds on o.t, whips fast to o.t2 (motion blur comes from the speed), settles with a tiny overshoot (a damped spring).
// o.t / o.t2 (the pair's heads, people at x-.9 / x+.9), o.w whip start (fraction of the shot, .45), o.wd whip time (.22 s),
// o.ov overshoot (.04 = 4% past o.t2), o.d camera distance (1.9)
SH.whip2=(t,o)=>{_two(o,t,-.9,.9);const x=o.x||0,T=o.t||[x-.9,1.22,0],T2=o.t2||[x+.9,1.22,0],s=t-lerp(o.a,o.b,o.w??.45),
  ln=Math.log(cl(o.ov??.04,1e-3,.5)),z=-ln/Math.hypot(PI,ln),wd=PI/(1.15*(o.wd??.22)),wn=wd/Math.sqrt(1-z*z),
  w=s<=0?0:1-Math.exp(-z*wn*s)*(Math.cos(wd*s)+z*wn/wd*Math.sin(wd*s)),L=T.map((v,i)=>lerp(v,T2[i],w)),M=T.map((v,i)=>(v+T2[i])/2);
  cam([M[0]+(L[0]-M[0])*.35,M[1]-.1,M[2]+(o.d??1.9),...L],undefined,0,t,.008,_sh(o,t));};
// path: any spline move. o.path camera points (default a slow push), o.look one target [x,y,z], a list of look points (a spline
// on the same timing) or 'ahead' (along the path); default the pair [x,1.1,-.2]. o.ease 'ez' (default) or 'lin'
SH.path=(t,o)=>{_two(o,t);const x=o.x||0,u0=_U(t,o),u=o.ease==='lin'?u0:ez(u0),c=_crv(o.path||[[x,.8,3.2],[x,.8,2.6]]),p=c.getPointAt(u),
  lk=o.look||[x,1.1,-.2],L=lk==='ahead'?p.clone().add(c.getTangentAt(u).multiplyScalar(2)):Array.isArray(lk[0])?_crv(lk).getPointAt(u):_V(lk);
  cam([p.x,p.y,p.z,L.x,L.y,L.z],undefined,0,t,.008,_sh(o,t));};
// ===== runner
const _si=(t,L)=>{const i=L.findIndex(([a,b])=>t>=a&&t<b);return i<0?L.length-1:i;};
const _GF=new Map();   // joins too far apart to glide (cached per join)
const _gl=(L,i,base)=>{const o=L[i][3]||{},g=i>0&&!o.cut?(o.glide??base.glide??.35):0;if(!g)return 0;const s=L[i],v=L[i-1],k=v[0]+'|'+v[2]+'|'+s[0]+'|'+s[2];
  if(!_GF.has(k)){const c0=_probe(v[1],v,base),c1=_probe(s[0],s,base);_GF.set(k,!c0||!c1||Math.hypot(...c0.p.map((q,j)=>q-c1.p[j]))>(base.far??3));}
  return _GF.get(k)?0:g;};   // a camera jump over base.far (3) units would swoosh through the set: hard cut instead
const _se=u=>(u=cl(u),u*u*u*(u*(u*6-15)+10));   // smootherstep: ease in and out, no overshoot
// camera pose of a shot at time T without drawing anyone (puppet calls stubbed)
function _probe(T,s,base){const r0=prun,r1=pput;prun=pput=()=>{};_PROBE=1;CAMP=null;try{SH[s[2]](T,{...base,...s[3],a:s[0],b:s[1]});}finally{prun=r0;pput=r1;_PROBE=0;}return CAMP;}
// the camera pose SHOTS shows at time T (glide included); u<1 while gliding
function _camAt(T,L,base){const i=_si(T,L),s=L[i],c=_probe(T,s,base),g=_gl(L,i,base),u=g>0?(T-s[0])/g:1;if(!c||u<0||u>=1)return c&&{...c,u:1};
  const v=L[i-1],c0=_probe(v[1],v,base);if(!c0)return{...c,u:1};const e=_se(u);
  return{p:c0.p.map((q,j)=>lerp(q,c.p[j],e)),l:c0.l.map((q,j)=>lerp(q,c.l[j],e)),dr:c.dr,sh:c.sh,u,c0,c};}
// how far the view moved between two poses: the larger of turn angle and sideways travel / distance to the look point (radians,
// roughly; an orbit, which keeps its subject still on screen, counts once, not twice)
const _spd=(A,B)=>{const pa=_V(A.p),pb=_V(B.p),da=_V(A.l).sub(pa).normalize(),db=_V(B.l).sub(pb),dist=Math.max(.5,db.length());db.normalize();
  const dp=pb.sub(pa),al=dp.dot(db),pr=dp.addScaledVector(db,-al).length();return Math.max(da.angleTo(db),(pr+.3*Math.abs(al))/dist);};
const _CARRY=new Map();   // previous shot's people at its end (pose, gait phase, mark), per join; kept for the whole shot so walk phase never skips
// runs the shot list: [[start,end,'name',opts],...]; the active shot draws, people from other shots hide
function SHOTS(t,list,base={}){const cast=base.cast||[],i=_si(t,list),s=list[i],g=_gl(list,i,base);let cy=null;
  if(g>0){const v=list[i-1],key=v[0]+'|'+v[1]+'|'+v[2];cy=_CARRY.get(key);
    if(!cy){_hide(...cast);PFROM=null;SH[v[2]](v[1],{...base,...v[3],a:v[0],b:v[1]});cy=new Map();
      cast.forEach(P=>{if(P&&P.g.visible)cy.set(P,{pose:P._pose,ph:P._ph||0,t0:s[0],pos:P.g.position.clone()});});_CARRY.set(key,cy);}}
  _hide(...cast);PFROM=cy?new Map([...cy].filter(([,q])=>q.pose)):null;
  try{SH[s[2]](t,{...base,...s[3],a:s[0],b:s[1]});}finally{PFROM=null;}
  const F=_camAt(t,list,base),h=1/60;
  if(F&&F.u<1){_cam0([...F.p,...F.l],undefined,0,t,F.dr,F.sh);const e=_se(F.u),cp=camera.position;
    if(cy)cy.forEach((q,P)=>{const G=P.g,c=G.position;if(!G.visible||c.distanceTo(q.pos)>(base.slide??1))return;
      const yo=G.rotation.y-Math.atan2(cp.x-c.x,cp.z-c.z);c.lerpVectors(q.pos,c.clone(),e);G.rotation.y=Math.atan2(cp.x-c.x,cp.z-c.z)+yo;});}
  const A=F&&(_si(t-h,list)===i||g>0)?_camAt(t-h,list,base):null;
  window.MBCUT=g>0?-1e9:s[0];   // hard cut: motion blur must not mix in frames from before it
  MB=window.MB=cl(Math.min(F&&F.u<1?.6:1,Math.max(A?cl((_spd(A,F)/h-.6)/2.9):0,F&&F.u<1?.2*Math.sin(PI*F.u)*cl(_spd(F.c0,F.c)/.25):0))*(base.mb??1));   // glides stay slight (<=.6)
  return s;}
