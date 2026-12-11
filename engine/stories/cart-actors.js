// Shopping carts (Dec 11): the first Short built from event shots, four places and camera glides.
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/shots.js work/events.js work/sets.js work/cart.js
// Shot list + one acting note per shot: stories/cart-actors.direction.md
const people=[],pets=[];const dust=G(scene);
const SGP={st:G(scene),str:G(scene),off:G(scene),fac:G(scene)};
const SETS={st:LIB.scene_house(SGP.st,{room:'store'}),str:LIB.scene_street(SGP.str),off:LIB.scene_house(SGP.off,{room:'office'}),fac:LIB.scene_factory(SGP.fac)};
const ENV={st:'day',str:'day',off:'dusk',fac:'day'},OFF=SETS.off;
const GM=pup({...OUTFIT.forger,hair:'#3b2a1c'}),FRED=pup(OUTFIT.worker),MAN=pup(OUTFIT.farmer),WOM=pup(OUTFIT.woman),
  YM=pup({...OUTFIT.forger,coat:'#3d6fa8',tie:'#e8c14a',hair:'#2a1a12'}),OLD=pup(OUTFIT.oldwoman),MOM=pup(OUTFIT.businesswoman),GRT=pup({...OUTFIT.captain,beard:0,must:0});
const CAST=[GM,FRED,MAN,WOM,YM,OLD,MOM,GRT];let PINIT=0;
// props (shown per shot through o.props / o.after, hidden otherwise)
const FACE=-PI/2;   // cart turned to roll toward the camera (+z)
const PCART=[0,1,2].map(i=>LIB.cart(SGP.st,0,-3-1.6*i,{ry:FACE}));
const FLEET=[];for(let r=0;r<2;r++)for(let i=0;i<5;i++)FLEET.push(LIB.cart(SGP.st,-1.2+i*.6,-1.6-r*.95,{ry:FACE}));
const GCART=LIB.cart(SGP.str,-.35,-.55,{ry:PI});
const OCART=LIB.cart(SGP.off,.8,-.4,{ry:FACE-.5}),OBASK=LIB.basket(SGP.off,.42,.3,.22,[.8,0,-.4]);
const FCART=LIB.cart(SGP.fac,0,-.35,{ry:-.45,folded:1});
const ECART=LIB.cart(SGP.st,.3,.55,{ry:FACE-.6});
const PROPS=[...PCART,...FLEET,GCART,OCART,OBASK,FCART,ECART];
const roll=(c,d)=>c.wheels.forEach(w=>w.rotation.z=-d/.05);
// the two grip points on a cart's push bar, ordered screen-left then screen-right
const grips=c=>{c.updateMatrixWorld(true);const p=c.handle.getWorldPosition(new THREE.Vector3()),ax=new THREE.Vector3(0,0,1).transformDirection(c.matrixWorld),a=p.clone().addScaledVector(ax,-.17),b=p.clone().addScaledVector(ax,.17);
  return a.clone().project(camera).x<b.clone().project(camera).x?[a,b]:[b,a];};
const pushPose=(P,c,e={})=>{const[l,r]=grips(c);return{...e,hL:EVH.aim(P,l),hR:EVH.aim(P,r)};};
// PARADE: three actors push carts down the aisle toward the camera; o.full fills them as they go; Goldman watches from the front (o.A)
const PUSH=[YM,OLD,MOM],PX=[-.24,.3,-.02];
function parade(t,o){const s=t-o.a;
  PUSH.forEach((P,i)=>{const c=PCART[i],z=(o.z0??-3.4)-1.6*i+(o.v??.55)*s,x=PX[i];c.position.set(x,0,z+.45);c.rotation.y=FACE;roll(c,z);c.setFull(o.full?cl((z+3.4)/2.6):0);
    pput(P,x,z);prun(P,t,[[o.a,'hold',pushPose(P,c,{walk:1,dir:0,smile:1,eyes:'happy',mouth:.3})]],{ph:i});});}
SH.parade=(t,o)=>{const u=_U(t,o);cam(o.c0||[-.5,.55,2.7,0,1.0,-3],o.c1||[.3,.95,2.25,.4,1.12,-.6],ez(u),t,.01,o.hit!=null?hit(t,o.a+o.hit):0);if(_PROBE)return;
  parade(t,o);if(o.A){pput(o.A,o.ax??.78,o.az??.3);prun(o.A,t,_rel(o,o.pA,[[0,'cross',{eyes:'smug',look:[-.6,0]}]]));}};
// IDEA (office, night): the folding chair; a basket drops onto the seat, then it is a cart. Goldman beside it, eureka.
SH.idea=(t,o)=>{const u=_U(t,o),F0=EVH.fr([[.8,0,-.4],[.8,.95,-.4],...EVH.pp(.05,-.75,1.9)],{yaw:-.55,el:.1,pad:.25}),F1=EVH.fr([[.8,.2,-.4],[.8,.95,-.4],[1.2,0,-.4],[1.2,1.0,-.4],[.45,0,-.1],...EVH.pp(.05,-.75,1.9)],{yaw:-.6,el:.05,pad:.2});
  cam(F0,F1,ez(u),t,.008,hit(t,o.sw)*.6);if(_PROBE)return;
  const f=PH.fall(t,o.a+.05,.5,{e:.18,n:1}),L=f.land!=null?PH.land(t,f.land,{squash:.25*Math.min(1,f.iv/3)}):{sx:1,sy:1};
  OBASK.position.set(.8,.47+f.y,-.4);OBASK.scale.set(L.sx,L.sy,L.sx);const p=t<o.sw?0:Math.min(1.08,pop(t,o.sw,.3));OCART.scale.setScalar(Math.max(.01,p));
  pput(GM,.05,-.75);prun(GM,t,[[o.a,'think',{eyes:'open',look:[.6,-.3]}],[o.sw-.05,'eureka',{eyes:'open',mouth:.9,smile:1,look:[.6,-.2]}]]);};
// CART ORBIT (workshop): the cart unfolds (frame), baskets go on, then it rolls on its four wheels; camera circles it
SH.cartorbit=(t,o)=>{const u=_U(t,o),a=(-24+48*ez(u))*PI/180,C=[0,.5,-.35],r=3.2;cam([C[0]+r*Math.sin(a),1.65,C[2]+r*Math.cos(a),C[0],.86,C[2]],undefined,0,t,.006);if(_PROBE)return;
  const c=FCART,ux=k(t,o.a+.05,o.a+.9),dx=.35*ez(k(t,o.w0,o.w0+1.1));c.setFold(1-ux);c.baskets.forEach((b,i)=>{const q=Math.min(1.08,pop(t,o.b0+i*.35,.25));b.visible=q>.01;b.scale.setScalar(Math.max(.01,q));});
  c.position.set(dx,0,-.35);roll(c,dx);
  pput(GM,-.5,-1.2);prun(GM,t,[[o.a,'present',{smile:1,mouth:.5,eyes:'happy'}],[o.w0+.4,'cheer',{smile:1,mouth:.8,eyes:'happy'}]]);
  pput(FRED,.42,-1.35);prun(FRED,t,[[o.a,'hips',{eyes:'open'}],[o.b0,'clap',{smile:1,mouth:.6}]],{ph:2});};
// GREETER (street, store door): the greeter rolls a cart over to a real shopper, she takes the handle
SH.greeter=(t,o)=>{const u=_U(t,o);cam([-.15,.8,3.7,-.05,1.1,-.4],[0,.82,3.25,0,1.12,-.4],ez(u),t,.01);if(_PROBE)return;
  const g=ez(k(t,o.hand,o.hand+.8)),x=lerp(-.45,.12,g);GCART.position.set(x,0,-.45);GCART.rotation.y=PI;roll(GCART,-x);
  pput(GRT,-.75,-.55);prun(GRT,t,[[o.a,'wave',{smile:1,mouth:.5,eyes:'happy'}],[o.hand-.3,'offer',{smile:1,mouth:.4,eyes:'happy',look:[.6,0]}]]);
  pput(WOM,.45,-.45,{flip:1});prun(WOM,t,[[o.a,'hips',{eyes:'open',look:[-.5,0]}],[o.hand+.9,'hold',pushPose(WOM,GCART,{smile:1,eyes:'happy',mouth:.4})]],{ph:1});};
// FINAL (store): the parade passes behind, Goldman beside his cart turns to the viewer with the question
SH.final=(t,o)=>{const u=_U(t,o);cam([.85,.85,3.0,.3,1.1,-1.2],[.7,1.0,2.45,.5,1.15,-.2],ez(u),t,.008);if(_PROBE)return;
  parade(t,{...o,z0:-3.6});pput(GM,.78,.05);prun(GM,t,[[o.a,'present',{eyes:'happy',smile:1,look:[-.5,0]}],[o.q,'offer',{eyes:'happy',smile:1,mouth:.6,look:[0,0]}]]);};
// ---- shot list, timed to the voice (seconds from words.json)
const TW=(s,n=0)=>ph(s,n);
const SL=[
 // [start, name, options]   (end = next start; the last ends after the voice)
 [0,'parade',{set:'st',A:GM,pA:[[0,'cross',{eyes:'smug',look:[-.6,0]}],[5.15,'cross',{eyes:'smug',smirk:1,look:[0,0]}]],hit:5.25,ax:.62,az:-1.0,v:.45,props:PCART}],
 [TW('His name'),'walkin',{set:'str',A:GM,x:-.6,pA:[[0,'wave',{smile:1,mouth:.5}]],cut:1}],
 [TW('He ran'),'map',{set:'str',state:'oklahoma',label:'OKLAHOMA CITY',cut:1}],
 [TW('And he had'),'think',{set:'st',A:GM,pA:[[0,'think',{eyes:'open',sweat:1}]],cut:1}],
 [TW('Shoppers carried'),'break',{set:'st',A:MOM,what:'basket',t:[0,0,-2],snap:TW('too heavy')+.15-TW('Shoppers carried')}],
 [TW('One night'),'time',{set:'off',A:GM,mode:'daynight',from:.15,to:1,clock:false,hours:6,x:-.35,setNight:f=>OFF.setNight(f),cut:1}],
 [TW('A basket on'),'idea',{set:'off',sw:TW('Wheels')-.05,after:t=>{const sw=t>=TW('Wheels')-.05;OFF.chair.visible=!sw;OBASK.visible=!sw;OCART.visible=sw;}}],
 [TW('He and his'),'machine',{set:'fac',A:GM,B:FRED,cut:1}],
 [TW('A folding frame'),'cartorbit',{set:'fac',w0:TW('four little'),b0:TW('two baskets'),props:[FCART]}],
 [TW('He rolled'),'crane',{set:'st',A:GM,pA:[[0,'present',{smile:1,mouth:.6,eyes:'happy'}]],props:FLEET,cut:1}],
 [TW('And nobody'),'time',{set:'st',A:GM,mode:'calendar',from:'1',to:'30',month:'JUNE',year:1937,t:[.55,0,-4],pA:[[0,'down',{eyes:'open',sweat:1}]]}],
 [TW('Men said'),'whip2',{set:'str',A:MAN,B:WOM,w:(TW('Women')-TW('Men said')-.2)/(TW('So Goldman')-TW('Men said')),pA:[[0,'laugh',{}]],pB:[[0,'hips',{eyes:'open'}],[TW('Women')-TW('Men said'),'shrug',{eyes:'smug',mouth:.5}]],props:[GCART],cut:1}],
 [TW('So Goldman'),'crowd',{set:'str',mode:'line',A:GM,t:[-.2,0,-2.2],n:4,gap:.45,dir:[-1,.25],pA:[[0,'checklist',{smile:1,eyes:'happy'}]]}],
 [TW('Young men'),'crowd',{set:'st',mode:'cheer',A:YM,B:OLD,t:[.3,0,-4.5],cut:1}],
 [TW('All pushing'),'parade',{set:'st',full:1,z0:-2.6,c0:[1.25,.75,1.3,-.3,1.0,-2.6],c1:[.75,.85,1.9,-.1,.95,-.6],props:PCART}],
 [TW('A greeter'),'greeter',{set:'str',hand:TW('handed')-TW('A greeter')+TW('A greeter'),props:[GCART],cut:1}],
 [TW('Slowly'),'crowd',{set:'st',mode:'line',A:GM,t:[0,0,-3.6],n:5,gap:.5,dir:[-.2,1],pA:[[0,'present',{smile:1,eyes:'happy',mouth:.4}]],cut:1}],
 [TW('Within'),'map',{set:'st',state:'new jersey',pin:[-74.1,40.7],from:[-97.52,35.47],label:'ALL ACROSS AMERICA',cut:1}],
 [TW('And Goldman became'),'money',{set:'str',A:GM,cut:1}],
 [TW('The first shopping'),'final',{set:'st',q:TW('Would you'),props:PCART,cut:1}],
];
const FIN0=words[words.length-1].e+.7;
const LIST=SL.map((r,i)=>[r[0],i+1<SL.length?SL[i+1][0]:FIN0,r[1],r[2]]);
// greeter's hand-off time is absolute: make it relative-free by storing the absolute second
LIST.forEach(s=>{if(s[2]==='greeter')s[3].hand=TW('handed');if(s[2]==='idea')s[3].sw=TW('Wheels')-.05;if(s[2]==='cartorbit'){s[3].w0=TW('four little');s[3].b0=TW('two baskets');}});
function update(t){
  if(!PINIT){both(CAST.map(p=>p.g));PINIT=1;}
  const s=LIST[_si(t,LIST)],k0=s[3].set,S=SETS[k0];
  for(const k in SGP)SGP[k].visible=k===k0;
  env(ENV[k0]);S.update(t);camera.fov=S.fov;camera.updateProjectionMatrix();BLUR=1.3;CAPY=74;
  if(k0==='off')OFF.setNight(1);
  SHOTS(t,LIST,{cast:CAST});
  PROPS.forEach(p=>p.visible=false);OFF.chair.visible=true;(s[3].props||[]).forEach(p=>p.visible=true);s[3].after&&s[3].after(t);
  caption(t);labels(t);
}
const XC=[];
window.DBG={GM,CAST,LIST,SGP,camera,get MB(){return MB}};
