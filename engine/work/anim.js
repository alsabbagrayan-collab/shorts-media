// =================== ACTION LIBRARY (Dec 5 rebuild) ===================
// Every action returns a pose for pose(). Characters move like people: anticipation, follow-through, overlap,
// weight shift, blinks, and real two-hand holds. Use act(m,name,t,o) to pose + face a character; grip() puts a prop in the hands.
const AX={};const EZ=x=>x<0?0:x>1?1:x*x*(3-2*x),BK=x=>{x=cl(x);const c=1.6;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
function mix(a,b,w){const o={};for(const k2 of new Set([...Object.keys(a),...Object.keys(b)])){const A=a[k2]??(Array.isArray(b[k2])?b[k2].map(()=>0):0),B=b[k2]??(Array.isArray(a[k2])?a[k2].map(()=>0):0);
  o[k2]=Array.isArray(A)||Array.isArray(B)?[0,1,2,3].slice(0,Math.max((A||[]).length,(B||[]).length)).map(i=>lerp((A||[])[i]||0,(B||[])[i]||0,w)):lerp(A,B,w);}return o;}
const REST={aL:[.12,.02,.12,0],aR:[.12,.02,.12,0],lL:[0,0],lR:[0,0],lean:0,tw:0,hx:0,hy:0,hz:0,y:0};
// small life on top of any pose: breathing, weight shift, a little arm sway
function life(t,ph=0){const b=Math.sin(t*2.1+ph);return{y:.004*b,lean:.012*Math.sin(t*.9+ph),hz:.03*Math.sin(t*.7+ph*2),hy:.06*Math.sin(t*.45+ph)};}
function add2(p,q){const o={...p};for(const k2 in q){if(Array.isArray(q[k2]))o[k2]=(o[k2]||[0,0,0,0]).map((v,i)=>v+(q[k2][i]||0));else o[k2]=(o[k2]||0)+q[k2];}return o;}
AX.idle=(t)=>REST;
AX.walk=(t,o={})=>{const sp=o.sp||1,w=o.dist!=null?o.dist*5.2:t*5.6*sp,s=Math.sin(w),c=Math.cos(w),kn=x=>.5*Math.pow(Math.max(0,x),1.5);   // smooth stride: soft knees, small bob, arms follow
  return{lL:[.42*s,kn(-s)+.08],lR:[-.42*s,kn(s)+.08],aL:[.12,-.32*s,.3+.12*Math.max(0,s)],aR:[.12,.32*s,.3+.12*Math.max(0,-s)],y:.022*c*c-.012,lean:.05,tw:.05*s,hz:.02*s};};
AX.run=(t)=>{const w=t*11,s=Math.sin(w),c=Math.cos(w);return{lL:[.9*s,1.3*Math.max(0,-s)+.3],lR:[-.9*s,1.3*Math.max(0,s)+.3],aL:[.2,-.8*s,1.4],aR:[.2,.8*s,1.4],y:.09*Math.abs(c)-.03,lean:.2,tw:.12*s};};
// two hands together in front of the chest (holding a painting, a box, a mug)
AX.hold=(t)=>({aL:[.42,.85,.85,-.45],aR:[.42,.85,.85,-.45],lean:.02});
AX.holdWalk=(t,o)=>{const w=AX.walk(t,o);return{...w,aL:AX.hold(t).aL,aR:AX.hold(t).aR};};
// give: hold, then push both arms out with a small lean (offer)
AX.give=(t)=>{const g=EZ(t/.6);return mix(AX.hold(t),{aL:[.42,1.25,.35,-.3],aR:[.42,1.25,.35,-.3],lean:.1,hx:.06},g);};
// receive: hands come up and forward, open, surprised
AX.receive=(t)=>{const g=EZ((t-.1)/.5);return mix(REST,{aL:[.42,1.15,.45,-.3],aR:[.42,1.15,.45,-.3],lean:-.03,hx:-.05},g);};
AX.point=(t,o={})=>{const g=BK(t/.4),side=o.left?'aL':'aR',other=o.left?'aR':'aL',sp=o.spread??1.25;const p={...REST,[side]:[sp,1.5-sp*.55,.05,0],[other]:[.55,-.3,1.55,-.9],lean:.04,tw:(o.left?1:-1)*.25,hy:(o.left?1:-1)*.5};return mix(REST,p,g);};
AX.shrug=(t)=>{const g=BK(t/.35);return mix(REST,{aL:[.5,.35,1.45,-.9],aR:[.5,.35,1.45,-.9],y:.035,hz:.16,hx:-.05},g);};
AX.clap=(t)=>{const s=.5+.5*Math.sin(t*14);return{aL:[lerp(.06,.32,s),1.0,1.2,-.3],aR:[lerp(.06,.32,s),1.0,1.2,-.3],lean:.03};};
AX.cross=(t)=>{const g=BK(t/.45);return mix(REST,{aL:[-.05,.95,1.75,-1.2],aR:[-.05,.85,1.75,-1.2],lean:-.06,hx:-.06},g);};
AX.think=(t)=>{const g=BK(t/.45);return mix(REST,{aR:[-.2,1.25,2.3,-.5],aL:[-.05,.7,1.6,-1.1],hz:.14,hy:-.2,hx:-.1},g);};
AX.facepalmOld=(t)=>{const g=BK(t/.35);return mix(REST,{aR:[-.25,1.55,2.45,-.6],lean:.08,hx:.32,hy:.15,y:-.02},g);};
AX.cheer=(t)=>{const g=BK(t/.35),s=Math.sin(t*6);return mix(REST,{aR:[.35,2.4+.25*s,1.0+.4*s,-.3],aL:[.3,.3,1.4,-.5],tw:-.12,hx:-.1,lean:-.03},g);};   // one fist pump, feet stay down
AX.wave=(t)=>{const g=BK(t/.3);return mix(REST,{aR:[2.3,.25,.35,.5*Math.sin(t*12)],tw:-.08,hz:.08},g);};
AX.laugh=(t)=>{const s=Math.sin(t*14);return{aL:[.35,.45,1.6,-.5],aR:[.35,.45,1.6,-.5],lean:-.12+.04*s,hx:-.22+.05*s};};
AX.shock=(t)=>{const j=Math.exp(-t*4)*Math.sin(Math.min(t*9,PI));return{aL:[.9,.8,.6,0],aR:[.9,.8,.6,0],lean:-.12,y:.15*j,hx:-.18,lL:[-.15,.2],lR:[.2,.3]};};
AX.sad=(t)=>({aL:[.05,0,.1,0],aR:[.05,0,.1,0],lean:.1,hx:.25,y:-.02});
AX.sit=(t)=>({lL:[1.55,1.55],lR:[1.55,1.55],y:-.34,aL:[.1,.6,.9,.2],aR:[.1,.6,.9,.2]});
AX.type=(t)=>{const a=Math.sin(t*23),b=Math.cos(t*19);return{...AX.sit(t),aL:[.22,1.0,1.0+.06*a,-.25],aR:[.22,1.0,1.0+.06*b,-.25],lean:.08,hx:.12};};
AX.talk=(t)=>{const k2=Math.floor(t/1.1)%3,g=EZ((t%1.1)/.3);const P=[{aR:[.3,.7,1.3,-.4]},{aL:[.3,.7,1.3,-.4]},{aR:[.35,.6,1.2,-.6],aL:[.35,.6,1.2,-.6]}][k2];return mix(REST,{...REST,...P,hz:.08*Math.sin(t*2)},g);};
AX.reachUp=(t)=>{const g=BK(t/.5);return mix(REST,{aL:[.1,2.5,.35,.1],aR:[.1,2.5,.35,.1],hx:-.3,y:.03},g);};
AX.dig=(t)=>{const s=Math.sin(t*14);return{aL:[.1,1.0+.35*s,1.1-.3*s,.2],aR:[.1,1.0-.35*s,1.1+.3*s,.2],lean:.45,hx:.25,y:-.04};};
AX.pour=(t)=>{const g=BK(t/.6);return mix(AX.hold(0),{aR:[.25,1.8,.5,.2],aL:[.35,-.1,.2,0],lean:.06,hx:.12},g);};
AX.paint=(t)=>{const s=Math.sin(t*9),c=Math.cos(t*6);return{aR:[.25,1.25+.15*c,.55+.25*s,.25*s],aL:[.4,.6,1.6,-.4],lean:.08,hz:.06*s,hy:-.1};};
// smooth switch between two actions: from an earlier action to this one over dur seconds
function act(m,name,t,o={}){const p=AX[name](t,o);let q=p;if(o.from){q=mix(AX[o.from](o.fromT??t,o),p,BK(t/(o.dur||.3)));}
  if(o.life!==false)q=add2(q,life(NOW,(m.seedPh||(m.seedPh=Math.random()*9))));
  if(o.y)q.y=(q.y||0)+o.y;q={...REST,...q};pose(m,q);noClip(m,q);blink(m,NOW);return q;}
// hands never go inside the head: if a hand ends up in it, straighten that elbow a little at a time until it rests on the surface
const _hc=new THREE.Vector3(),_hh=new THREE.Vector3();
function noClip(m,q){for(const sd of['L','R']){const key='a'+sd;for(let i=0;i<14;i++){m.g.updateMatrixWorld(true);m.B.head.getWorldPosition(_hc);m.B['h'+sd].getWorldPosition(_hh);const R=.43*m.g.scale.y;
  if(_hc.distanceTo(_hh)>=R)break;q[key]=[...q[key]];q[key][2]=Math.max(0,q[key][2]-.09);q[key][1]=q[key][1]-.03;pose(m,q);}}}
// blinks: eyes squash shut for a moment every few seconds
function blink(m,t){const ph=m.seedPh||0,per=3.1+(ph%1.3),x=(t+ph)%per,cl2=x<.12?.12:1;if(m.B.eL.visible){m.B.eL.scale.y*=cl2;m.B.eR.scale.y*=cl2;}}
// hand positions in the world, and holding a prop in both hands (or one)
const _hl=new THREE.Vector3(),_hr=new THREE.Vector3();
function hands(m){m.g.updateMatrixWorld(true);m.B.hL.getWorldPosition(_hl);m.B.hR.getWorldPosition(_hr);return[_hl,_hr];}
function grip(m,prop,o={}){const[l,r]=hands(m);prop.visible=true;if(o.one==='R'){prop.position.copy(r);prop.position.y-=o.drop??.25;}else if(o.one==='L'){prop.position.copy(l);prop.position.y-=o.drop??.25;}
  else{prop.position.set((l.x+r.x)/2,(l.y+r.y)/2+(o.up??.12),(l.z+r.z)/2);if(prop.baseW){const d=Math.hypot(l.x-r.x,l.z-r.z);prop.scale.set(cl((d-.02)/prop.baseW,.55,1.6),1,1);}}   // frame width matches the hands, so the hands sit on its edges
  const ry=m.g.rotation.y;prop.rotation.set(o.tilt||0,ry+(o.ry||0),0);
  const f=(o.fwd??0)-.05;prop.position.x+=Math.sin(ry)*f;prop.position.z+=Math.cos(ry)*f;}
// turn the head toward a point
function look(m,x,z,amt=1){const ry=m.g.rotation.y,a=Math.atan2(x-m.g.position.x,z-m.g.position.z)-ry;m.B.head.rotation.y=cl(Math.atan2(Math.sin(a),Math.cos(a)),-1,1)*amt;}

// hand-off: a prop moves smoothly from one person's hands to another's while both hold it, then the giver lets go
function handoff(a,b,prop,u,o={}){const s=o.start??.55,e=o.end??1.25,w=EZ((u-s)/(e-s));
  act(a,'give',u,{life:o.life});act(b,'receive',u);if(u>e){act(a,'idle',0,{life:false});pose(a,{...mix(AX.give(9),REST,EZ((u-e)/.45))});act(b,'hold',u-e,{from:'receive',fromT:9,dur:.45});}
  const pa=new THREE.Vector3(),pb=new THREE.Vector3();grip(a,prop,{up:.05});pa.copy(prop.position);const sa=prop.scale.x;grip(b,prop,{up:.05});pb.copy(prop.position);const sb=prop.scale.x;prop.position.lerpVectors(pa,pb,w);prop.scale.x=lerp(sa,sb,w);
  prop.rotation.y=lerp(a.g.rotation.y,0,.4);}   // the picture keeps facing the viewer the whole way

// =================== HAND TARGETS (IK) ===================
// reachTo(m,'L'|'R',worldPoint,w): bends that arm so the hand lands on the point (w = how much, for smooth blends).
// The body is solid: a hand that would end up inside the torso or head costs extra, so arms go around, not through.
const _ht=new THREE.Vector3(),_hw=new THREE.Vector3(),_bc=new THREE.Vector3(),_hd=new THREE.Vector3();
function armSet(m,sd,p){const B=m.B;if(sd==='L'){B.aL.rotation.set(-p[1],0,-p[0]);B.fL.rotation.set(-p[2],0,-p[3]);}else{B.aR.rotation.set(-p[1],0,p[0]);B.fR.rotation.set(-p[2],0,p[3]);}}
function handAt(m,sd,out){m.g.updateMatrixWorld(true);m.B['h'+sd].getWorldPosition(out);return out;}
function reachTo(m,sd,target,w=1,q){if(w<=0)return;const key='a'+sd;let p=[...(q&&q[key]||[.12,.02,.12,0])];while(p.length<4)p.push(0);
  m.g.updateMatrixWorld(true);handAt(m,sd,_hw);_ht.copy(_hw).lerp(target,cl(w));m.B.body.getWorldPosition(_bc);m.B.head.getWorldPosition(_hd);const s=m.g.scale.y;
  const cost=()=>{armSet(m,sd,p);m.B['a'+sd].updateMatrixWorld(true);handAt(m,sd,_hw);let c=_hw.distanceTo(_ht);
    const dx=_hw.x-_bc.x,dz=_hw.z-_bc.z,dy=_hw.y-(_bc.y+.4*s);const inBody=Math.hypot(dx,dz)/(.27*s)+Math.abs(dy)/(.5*s);if(inBody<1.15)c+=(1.15-inBody)*.6;
    const dh=_hw.distanceTo(_hd);if(dh<.42*s)c+=(.42*s-dh)*2;if(p[2]<0)c+=-p[2];if(p[2]>2.6)c+=p[2]-2.6;return c;};
  let best=cost();for(const st of[.4,.2,.1,.05,.025,.012]){for(let rep=0;rep<3;rep++){let moved=false;for(let i=0;i<4;i++){for(const dv of[st,-st]){p[i]+=dv;const c=cost();if(c<best-1e-5){best=c;moved=true;}else p[i]-=dv;}}if(!moved)break;}}
  armSet(m,sd,p);if(q)q[key]=p;return best;}
// a point in a character's own space (x right, y up, z forward), in the world
function local(m,x,y,z){m.g.updateMatrixWorld(true);return m.g.localToWorld(new THREE.Vector3(x,y,z));}
// a prop held in front of the chest, both hands on its side edges
function holdProp(m,prop,o={}){const h=prop.baseW?prop.baseW/2:.35;prop.visible=true;const P=local(m,o.x||0,o.y??.95,o.z??.42);prop.position.copy(P);prop.rotation.set(o.tilt||0,m.g.rotation.y+(o.ry||0),0);prop.scale.setScalar(1);
  prop.updateMatrixWorld(true);holdEdges(m,prop,o.w??1,o.q);}
// hands wrap the frame's side edges, just in front of it, so they are always seen holding it
function holdEdges(m,prop,w=1,q,y=-.05){const h=prop.baseW?prop.baseW/2:.35;prop.updateMatrixWorld(true);reachTo(m,'L',prop.localToWorld(new THREE.Vector3(-h+.02,y,.07)),w,q);reachTo(m,'R',prop.localToWorld(new THREE.Vector3(h-.02,y,.07)),w,q);}
// two people pass a prop: it glides from A's hold point to B's; both hold it in the middle; A lets go after
function pass(a,b,prop,u,o={}){const s=o.start??.3,e=o.end??1.3,w=EZ((u-s)/(e-s));const h=prop.baseW?prop.baseW/2:.35;
  const PA=local(a,0,.95,.45),PB=local(b,0,.95,.45);prop.visible=true;prop.position.lerpVectors(PA,PB,w);prop.rotation.set(0,o.ry0??0,0);prop.scale.setScalar(1);
  const qa=act(a,'idle',u,{noFace:1}),qb=act(b,'idle',u,{noFace:1});const aHold=1-EZ((u-e)/.5),bHold=EZ((u-s)/.45);
  a.B.body.rotation.x=.08*Math.sin(PI*cl(w));b.B.body.rotation.x=.06*Math.sin(PI*cl(w));holdEdges(a,prop,aHold,qa,-.28);holdEdges(b,prop,bHold,qb,.12);}
// talking: mouth opens and closes, head nods, hands gesture
function talkFace(m,t,on=true){if(!on){expr(m,'happy');return;}const s=Math.sin(t*17)+Math.sin(t*11);expr(m,s>.3?'wow':'happy');m.B.eL.scale.y=1.35;m.B.eR.scale.y=1.35;}
AX.sitDown=(t)=>{const g=EZ(t/.7);return mix(REST,{...AX.sit(0),lean:.12*Math.sin(PI*cl(t/.7))},g);};
AX.standUp=(t)=>{const g=EZ(t/.7);return mix(AX.sit(0),{...REST,lean:.15*Math.sin(PI*cl(t/.7))},g);};
AX.turn=(t,o={})=>{const s=Math.sin(t*12);return{lL:[.25*Math.max(0,s),.4*Math.max(0,s)],lR:[.25*Math.max(0,-s),.4*Math.max(0,-s)],y:.01*Math.abs(s)};};
AX.windup=(t)=>{const g=EZ(t/.35);return mix(REST,{aR:[.4,-.9,1.6,-.3],aL:[.4,.9,.4,0],tw:.4,lean:-.08,lL:[.2,.1]},g);};
AX.throw=(t)=>{const g=EZ(t/.18);return mix(AX.windup(1),{aR:[.25,1.6,.15,0],aL:[.3,-.3,.3,0],tw:-.35,lean:.15,lR:[.3,.1]},g);};
AX.catch=(t)=>{const g=EZ(t/.25);return mix(REST,{aL:[.35,1.3,.6,-.3],aR:[.35,1.3,.6,-.3],lean:.06,hx:-.05},g);};
AX.grab=(t)=>{const b=Math.sin(PI*cl(t/.85)),h=.75*b;return{...REST,lean:.5*b,lL:[h,2*h],lR:[h,2*h],y:-.79*(1-Math.cos(h))-.02*b,hx:-.25*b,aL:[.2,.4*b,.3,0]};};   // squat and bend to pick something up, then rise

AX.facepalm=(t)=>({...REST,lean:.06,hx:.3,hy:.12,y:-.01});   // the hand is placed on the forehead with reachTo in facepalmAt
function facepalmAt(m,t,q){m.g.updateMatrixWorld(true);const f=m.B.head.localToWorld(new THREE.Vector3(.02,.3,.3));reachTo(m,'R',f,EZ(t/.35),q);}
function lookSafe(m,x,z,amt=.5){look(m,x,z,amt);m.B.head.rotation.y=cl(m.B.head.rotation.y,-.6,.6);}
