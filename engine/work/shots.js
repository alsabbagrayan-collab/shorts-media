// ===== SHOT LIBRARY: ready-made, directed shots. A Short is a list of these, timed to the voice.
// Use: in update(t) call SHOTS(t,[[a,b,'name',{...}],...]) where a/b are the shot's start/end seconds.
// Every shot takes o.A (hero puppet) and o.B (second puppet or null), o.x (stage centre x, default 0),
// o.pA / o.pB (pose beats, times relative to the shot start: [[0,'point',{eyes:'smug'}],[1.2,'cheer',{}]]),
// o.t (target [x,y,z] for point/reveal), o.hit (seconds into the shot for a punch-in + shake).
// Built in: wind-up and settle on every camera move, hands on arcs (prun), idle life, no snapping.
const SH={},_U=(t,o)=>cl((t-o.a)/Math.max(.01,o.b-o.a));
const _as=u=>ez(u)-.045*Math.sin(2*PI*u)*(1-u);        // anticipation (small pull back), then settle
const _whip=u=>u<.35?ez(u/.35):1;                          // fast whip, then hold
const _rel=(o,bs,dflt)=>(bs||dflt).map(([s,p,e])=>[o.a+s,p,e||{}]);
const _hide=(...P)=>P.forEach(p=>p&&(p.g.visible=false));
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
// runs the shot list: [[start,end,'name',opts],...]; the active shot draws, people from other shots hide
function SHOTS(t,list,base={}){const s=list.find(([a,b])=>t>=a&&t<b)||list[list.length-1];_hide(...(base.cast||[]));
  SH[s[2]](t,{...base,...s[3],a:s[0],b:s[1]});return s;}
