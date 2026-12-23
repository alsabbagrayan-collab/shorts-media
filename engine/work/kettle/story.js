// ===== story: she leaves her engine running, he shuts his off. One yard, gliding cameras, no shake.
const FIN=75.9;
OUTFIT.gran={coat:'#c22f36',collar:'point',collarC:'#e9dcc6',scarf:'#1f9a62',scarf2:'#fff3dc',chestPockets:1,buttons:'#f2c230',belt:'#5a3418',pouch:1,cap:'ushanka',capC:'#9a4f1e',hairS:'side',hair:'#dcdad6',glasses:1,lash:1,lips:'#b8323a',glove:'#f4e6cc',boot:'#5a3418',stitch:1};
OUTFIT.newguy={coat:'#2f48a8',zip:1,collar:'point',collarC:'#f2f4fa',chestPockets:1,patch:'#ffc61a',belt:'#2a2230',cap:'beanie',capC:'#ffb81e',hairS:'short',hair:'#8a3f1a',freckles:1,glove:'#ff7a1e',boot:'#3a2a20',stitch:1};
OUTFIT.pj={coat:'#f2f6ff',stripes:'#5fa3ea',collar:'round',collarC:'#5fa3ea',cap:'beanie',capC:'#ffb81e',hairS:'short',hair:'#8a3f1a',freckles:1,glove:'#ffffff',boot:'#d8322a'};
const GR=pup(OUTFIT.gran),NG=pup(OUTFIT.newguy),PJ=pup(OUTFIT.pj),CAST=[GR,NG,PJ];
const EX=[{...OUTFIT.woman,coat:'#2f8f6a'},{...OUTFIT.kid,cap:'beanie',capC:'#e53935'},{...OUTFIT.farmer,cap:'ushanka',capC:'#5a4a3a',furC:'#cbb79a'},{...OUTFIT.oldwoman,coat:'#7a4fa0',cap:'beanie',capC:'#e87ab0'},{...OUTFIT.captain,coat:'#2f4a7a'},{...OUTFIT.woman,coat:'#e08a2a',hair:'#2a1a12',skirtC:'#a8601a',cap:'beanie',capC:'#2f9f8a'}].map((o,i)=>pupExtra(o,{lw:1.5,face:[55,38,62,24,48,56][i]}));
const PP=(P,t,x,z,beats,o={})=>{pput(P,x,z,{y:o.y??gy(x,z)+.02,s:o.s||1.1,flip:o.flip,yaw:o.yaw});P.pl.material.clippingPlanes=o.clip||null;P.pl.material.depthFunc=o.top?THREE.AlwaysDepth:THREE.LessEqualDepth;const pr=prun(P,t,beats,o);if(!o.still&&camera.position.x<500&&!CAB.visible){const nx=Math.max(0,CAST.indexOf(P));breath(nx,P,t,pr._hd||0,o.s||1.1,o.talk);}};
renderer.localClippingEnabled=true;
const at=(()=>{const c=s=>s.toLowerCase().replace(/[^a-z']/g,'');return(w,n=0)=>{let k=0;for(const q of words)if(c(q.w)===w&&k++===n)return q.s;throw new Error('no word '+w);};})();
// ---- smoke, dust, snow
const puffT=ctex(256,256,(x,w,h)=>{const cs=[];for(let i=0;i<9;i++){const a=i/9*2*PI;cs.push([128+Math.cos(a)*50,128+Math.sin(a)*44,R(40,58)]);}cs.push([128,128,70]);x.filter='blur(5px)';for(const[d,c,q]of[[0,'#cdc8d4',4],[-6,'#e4e0e6',-3],[-13,'#f6f3f3',-11],[-20,'#ffffff',-20]]){x.fillStyle=c;for(const[a,b,r]of cs){x.beginPath();x.arc(a+d*.6,b+d,Math.max(2,r+q),0,7);x.fill();}}});
const SMK=[spr(30,puffT),spr(30,puffT)],DST=spr(30,puffT),ZZ=[0,1,2].map(()=>spr(1,ctex(128,128,x=>{x.font='900 104px Mont';x.textAlign='center';x.textBaseline='middle';x.lineWidth=16;x.lineJoin='round';x.strokeStyle='#1a1210';x.strokeText('Z',64,68);x.fillStyle='#fff';x.fillText('Z',64,68);}))[0]);
/*FX*/
let SMC=0xffffff;
function smoke(q,t,L,e,o={}){const N=30,rate=o.rate||8,life=N/rate*(o.life||1);SMK[q].forEach((s,i)=>{const age=((t*rate+i)%N)/rate;if(age>life){s.visible=false;return;}const p=(o.pos?o.pos(t-age):[L.position.x,L.position.z]);s.visible=!(o.until&&t-age>o.until);const g=1-Math.exp(-age*1.4);s.position.set(p[0]+e[0]+(s.u[0]-.5)*(.1+age*.7)+age*(o.dx??.35),e[1]+.1+g*2.0*(o.up||1)+age*.4,p[1]+e[2]+(s.u[1]-.5)*(.1+age*.6));const sc=(.35+g*1.9)*(o.s||1)*(.8+.4*s.u[2]);s.scale.set(sc,sc,1);s.material.rotation=s.u[0]*6+age*.5;s.material.color.setHex(SMC);s.material.opacity=cl(age*7)*Math.pow(1-age/life,1.3)*.92;});}
function dust(t,x,y,z,o={}){DST.forEach(s=>{const a=fr(t*(o.rate||1.2)+s.u[0]);s.visible=true;s.position.set(x+(s.u[1]-.5)*(o.w||2)+(o.vx||0)*a,y+a*(o.up||1),z+(s.u[2]-.5)*(o.d||2)+(o.vz||0)*a);const q=(.3+a*1.4)*(o.s||1);s.scale.set(q,q,1);s.material.color.setHex(0xffffff);s.material.opacity=(1-a)*(o.op||.7)*cl(a*8);});}
const FLK=(()=>{const n=900,g=new THREE.BufferGeometry(),p=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({map:dotT,size:.1,transparent:true,depthWrite:false,opacity:.95,color:0xffffff}));m.frustumCulled=false;m.r=Array.from({length:n},()=>[rnd(),rnd(),rnd(),rnd()]);scene.add(m);return m;})();
function flakes(t){const c=camera.position,p=FLK.geometry.attributes.position,D=26;FLK.r.forEach((r,i)=>{const w=(v,o)=>o+((v-o)%D+D)%D-D/2;p.setXYZ(i,w(r[0]*D+.5*Math.sin(t*.8+r[3]*6)+t*.4,c.x),w(r[1]*D-t*(.9+r[3]*.7),c.y),w(r[2]*D+.4*Math.cos(t*.7+r[3]*9),c.z));});p.needsUpdate=true;}
// ---- light moods (blendable)
const MOOD={
 gold:{a:0x3f83d8,b:0x9ccdf2,c:0xffe3b0,sc:0xffd890,sd:[-.6,.22,.75],sun:0xffe9cc,si:2.05,h:1.15,hc:0xa9ccff,hg:0xb9c4ee,fog:0xe8dfe0,tint:[1.01,1,1.0],h1:0xf3e2dc,h2:0xe9eef6,cl:0xfff0dc,lamp:.35,au:0,st:0,sm:0xfff4e6},
 dusk:{a:0x4456b0,b:0xd898b0,c:0xffb878,sc:0xff8a40,sd:[-.6,.05,.75],sun:0xffb48c,si:1.7,h:1.05,hc:0xa8b4f8,hg:0xa098cc,fog:0xd89ab0,tint:[1.04,.98,1],h1:0xe0a0b8,h2:0xc8a8d0,cl:0xffb8a8,lamp:1,au:0.12,st:.2,sm:0xf0c8d0},
 night:{a:0x0d2468,b:0x2a56b0,c:0x6a96dc,sc:0x9fc0ff,sd:[.5,.5,.6],sun:0xaecbff,si:1.75,h:.95,hc:0x86a8f4,hg:0x7088c8,fog:0x6f94d6,tint:[1,1.02,1.08],h1:0x8fb0ea,h2:0x7c9cdc,cl:0x7f9fe0,lamp:1.5,au:1,st:1,sm:0xb4c6f2},
 pre:{a:0x2447a6,b:0x6f8fdc,c:0xffbcae,sc:0xff9a80,sd:[.5,.06,.8],sun:0xe4dcff,si:1.8,h:1.1,hc:0xa8c0ff,hg:0x98a8dc,fog:0xb4b4e4,tint:[1,1,1.04],h1:0xd4bce4,h2:0xb0b4e8,cl:0xffc4d0,lamp:1.3,au:0.3,st:.4,sm:0xe0c8ea},
 dawn:{a:0x4a90dc,b:0xffc08a,c:0xffe09a,sc:0xffc860,sd:[.25,.13,.95],sun:0xffdca8,si:2.15,h:1.15,hc:0xb0ccff,hg:0xb8b8e8,fog:0xffe0c4,tint:[1.02,1,.98],h1:0xffd0b8,h2:0xf4dce0,cl:0xffd8b8,lamp:.5,au:0,st:0,sm:0xffeacc}};
const cA=new THREE.Color(),cB=new THREE.Color(),mxc=(t,a,b,u)=>t.copy(cA.setHex(a)).lerp(cB.setHex(b),u);let LMPF=0;
const LMPF_=l=>.62*l;function mood(A,B=A,u=0){const a=MOOD[A],b=MOOD[B],U=skyM.uniforms,n=k2=>lerp(a[k2],b[k2],u);for(const q of['a','b','c','sc'])mxc(U[q].value,a[q],b[q],u);U.sd.value.set(...a.sd.map((v,i)=>lerp(v,b.sd[i],u)));U.st.value=n('st');U.au.value=n('au');envI(lerp(1,.62,cl(n('st'))));{const g=cl(.12+LMPF_(n('lamp')));HALO.forEach(m=>m.opacity=.85*g);poolM.opacity=.8*g;}mxc(sun.color,a.sun,b.sun,u);sun.intensity=n('si');hemi.intensity=n('h');mxc(hemi.color,a.hc,b.hc,u);mxc(hemi.groundColor,a.hg,b.hg,u);mxc(scene.fog.color,a.fog,b.fog,u);PU.tint.value.setRGB(...a.tint.map((v,i)=>lerp(v,b.tint[i],u)));mxc(hillM[0].color,a.h1,b.h1,u);mxc(hillM[1].color,a.h2,b.h2,u);CL.forEach(c=>mxc(c.material.color,a.cl,b.cl,u));LMPF=n('lamp');ROOMU.lit.value=lerp(.82,1.45,cl(n('st')+.35*n('au')));ROOMU.sky.value.copy(U.b.value);INT.lit.value=lerp(.5,.95,cl(n('st')+.5*n('au')+.35*(n('lamp')>.9)));SMC=mxc(new THREE.Color(),a.sm,b.sm,u).getHex();C.winB.color.setRGB(1,1,1).lerp(new THREE.Color(0x2c4a86),cl(n('st')*1.2));}
// ---- camera
let CAPY=71,LIT=null;function CAM(p,l,fov=46,o={}){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=o.foc||Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=o.blur??15;camera.updateProjectionMatrix();}
const mixA=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const HE_=(x,z,o={})=>{HL.visible=true;HL.position.x=x;roll(HL,z);WRE.visible=!!o.xmas;if(!o.off){beam((o.bm??1)*(.13+.3*cl(LMPF)));HLG[0].visible=true;HLG[0].position.set(x,2.72,z+7.25);HLG[0].scale.setScalar(o.gl||1.9);HLG[0].material.opacity=.75;}};
const HIS=(z=0,o={})=>{NL.visible=true;roll(NL,z);NHOOD.visible=!o.cut;NL.rail.visible=!o.cut;ENG.visible=!!o.cut;NL.ice.visible=!!o.ice;ICP.visible=!!o.ice;ICP.children[0].visible=!!o.fall;SNH.value=o.snow??(o.ice?1:.0);FALL.visible=!!o.fall;const on=!o.off;C.lampN.color.setHex(on?0xfff4cc:0x6a7480);if(on){HLG[1].visible=true;HLG[1].position.set(TB,2.66,z+6.4);HLG[1].scale.setScalar(1.8);HLG[1].material.opacity=.6;}NL.lever.rotation.x=o.lever??(o.off?2.2:-.6);};
const coaches=(x,z)=>COACH.forEach((g,i)=>{g.visible=true;g.position.x=x;roll(g,z-i*12.7);});
const crowd=(t,l)=>l.forEach(([e,x,z,o])=>pidle(EX[e],t,x,z,{y:1.0,ph:e*1.3,s:1.05,...(o||{})}));
const cheer=(t,l)=>l.forEach(([e,x,z],i)=>{pidle(EX[e],t,x,z,{y:1.0+.16*Math.abs(Math.sin(t*5+i*1.4)),ph:e*1.3,s:1.05});});
const PERCH=[[11.2,5.44,-14],[10.72,5.44,-14],[11.68,5.44,-14]];
const TO=at('off');                       // his engine stops
const TPOP=at('popped')+.05,TBURST=at('bursts')+.12;
const E1=HL.EXH[0],E2=HL.EXH[1],EN=NL.EXH[0];
const idle=(t,x,z,o={})=>{smoke(0,t,HL,E1,{rate:8,...o});smoke(1,t,HL,E2,{rate:7,...o});};
const SH=[
// 1 she climbs down and walks off, the engine roaring behind her
[0,(t,d,u)=>{HE_(TA,0);HIS(0);coaches(TC,-26);CLK.set(16.2);mood('gold');idle(t);
  const mv=(T,y0)=>{let y=y0,o=0;for(const[a,y1]of T){const v=cl((t-a)/.2);y=lerp(y,y1,ez(v));o=Math.max(o,Math.sin(PI*v));}return[y,o];},gY=gy(-1.95,2.15)+.04,fR=mv([[.1,.84],[.5,.52],[.9,gY]],1.16),fL=mv([[.3,.84],[.7,.52],[1.1,gY]],1.16),hl=mv([[.2,2.12],[.6,1.8],[1.0,1.5]],2.44),hr=mv([[.0,2.28],[.4,1.96],[.8,1.64]],2.6),FT=y=>lerp(-1.84,-1.62,cl((y-gY)/.15)),
    WK=walkTo(t,1.42,3.75,[-1.8,2.24],[-3.75,5.1]);
  if(t>1.42)prints([-1.95,2.45],[-3.75,5.1],WK.trav-.1,.42);
  if(t<1.38)PP(GR,t,-1.8,2.24,[[-1,'down',{hLw:[-1.57-.1*hl[1],hl[0]-.3,2.6],hRw:[-1.57-.1*hr[1],hr[0]+.02,2.6],fLw:[FT(fL[0])-.12*fL[1],fL[0]+.05*fL[1],2.1],fRw:[FT(fR[0])-.12*fR[1],fR[0]+.05*fR[1],2.34],at:[2,2.15],hd:58,eyes:'open',smile:.4,look:[.3,.5],crouch:16+10*Math.max(fL[1],fR[1]),tilt:.05*(fR[1]-fL[1])}]],{y:Math.min(fL[0],fR[0])*.75+.25*Math.max(fL[0],fR[0])-.05,s:1.1,top:1});
  else PP(GR,t,WK.x,WK.z,[[.9,'down',{at:[2,2.15],hd:58}],[1.38,'down',{trav:WK.trav,tw:WK.tw,at:WK.at,hd:-20,eyes:'happy',smile:.8}],[3.72,'wave',{wave:1,eyes:'happy',smile:1,mouth:.4,rel:-30,hd:-8}]],{top:t<2.2});
  const a=ez(u);CAM(mixA([-4.6,1.55,5.6],[-7.2,2.0,12.6],a),mixA([-1.75,2.1,2.3],[-2.3,2.5,3.6],a),lerp(44,48,a),{blur:lerp(17,10,a),foc:lerp(4.4,6.2,a)});CAPY=lerp(84,74,ez(cl((t-1.75)/.45)));}],
// 2 on purpose
[at('but'),(t,d,u)=>{HE_(TA,0);HIS(0);mood('gold');idle(t);prints([-2.3,3.1],[-4.4,8.6],5.85,.42);PP(GR,t,-4.4,8.6,[[4.0,'hips',{eyes:'open',smile:.5,rel:72,hd:56}],[at('purpose')-.42,'think',{eyes:'smug',smirk:1,brows:1,rel:22,hd:10,tilt:.06}]]);
  const a=ez(u);CAM(mixA([-5.6,1.75,12.0],[-5.3,1.75,11.4],a),[-4.15,1.5,8.6],42,{blur:19});CAPY=75;}],
// 3 empty cab, exhaust, the night rolls by
[at('all')-.1,(t,d,u)=>{HE_(TA,0);HIS(0,{off:1});coaches(TC,-26);const n=ez(cl((u-.05)/.6));mood('gold','night',n);CLK.set(lerp(16.2,29,ez(u)));idle(t,0,0,{s:1.15});skyM.uniforms.ss.value=(t-at('burning')+.25)/.85;skyM.uniforms.sA.value.set(-.02,.40,-.9);skyM.uniforms.sB.value.set(.78,.17,-.62);
  const a=ez(u);CAM(mixA([-4.7,3.1,5.6],[-7.8,7.2,12.8],a),mixA([-1.45,3.1,3.2],[.6,6.4,-4],a),lerp(38,48,a),{blur:lerp(16,7,a)});CAPY=76;}],
// 4 the new guy laughs, pulls STOP, and shouts
[at('the',1)-.12,(t,d,u)=>{HE_(TA,-1);const L=k(t,at('shut'),at('shut')+.28);HIS(0,{off:t>TO+.05,lever:lerp(-.6,2.2,L)});mood('gold');LIT=[24,20,17];smoke(1,t,NL,EN,{rate:9,until:TO});
  const T1=at('shut')-.3,T2=TO+.35,la=lerp(-.6,2.2,L),LV=[TB+1.26,2.72+.56*Math.cos(la),-.6+.56*Math.sin(la)],W1=walkTo(t,at('laughed')+.1,at('shut')-.12,[0,.5],[0,-.4]),zN=L>0?lerp(-.4,.4,ez(cl((t-at('shut'))/.42))):W1.z;PP(NG,t,TB+1.36,zN,[[10,'laugh',{rel:-42,hd:-34}],[at('laughed')+.1,'down',{trav:W1.trav,tw:W1.tw*(L>0?0:1),hRw:mixA([TB+1.4,2.3,zN-.3],LV,k(t,T1-.1,at('shut')-.04)),hLw:L>0?[LV[0],LV[1]-.09,LV[2]+.03]:null,eyes:L>0&&L<1?'closed':'smug',mouthS:L>0&&L<1?'teeth':'line',mouth:.5,smirk:1,rel:60,hd:44,lean:-.16*Math.sin(PI*L)-.02,crouch:46*L*(1-ez(cl((t-at('shut')-.3)/.5)))}],[T2,'pointL',{hL:[40,560],raw:'hL',eyes:'smug',smile:.8,rel:-48,hd:-38,mouthS:'D',mouth:.5}]],{y:1.7,s:1.05,talk:t>at('enjoy')&&t<at('there',1)-.35});
  const a=k(t,TO-.3,at('enjoy')+.5);CAM(mixA([13.6,3.2,1.6],[11.6,3.0,1.9],a),mixA([TB+1,2.6,-.1],[TB+1.2,2.78,.3],a),lerp(44,42,a),{blur:16});CAPY=77;}],
// 5 the Christmas train both of them want
[at('there',1)-.15,(t,d,u)=>{HE_(TA,-8);HIS(-8,{off:1});coaches(TC,17.5);mood('gold','dusk',.35);idle(t);crowd(t,[[0,-9.8,24.5],[1,-9.5,26],[2,-10.4,22.5],[3,-10.6,27],[4,-9.9,20.5]]);
  prints([-5.9,36],[-4.95,28.5],7.4,.42);prints([-2.4,35.5],[-3.3,28.6],6.8,.42);PP(GR,t,-4.95,28.3,[[14,'hips',{eyes:'open',smile:.5,at:[-7,20],hd:-62}],[at('ready'),'cross',{eyes:'smug',smirk:1,rel:52,hd:48,look:[.5,0]}]]);PP(NG,t,-3.3,28.4,[[14,'hips',{eyes:'smug',smirk:1,at:[-7,20],hd:-58}],[at('ready')+.1,'fist',{eyes:'angry',mouthS:'teeth',mouth:.5,rel:-50,hd:-46,look:[-.5,0]}]]);
  const a=ez(cl(u*1.05));CAM(mixA([-1.9,2.3,25.5],[-3.7,2.25,35.0],a).map((v,i)=>i===1?v+3.6*Math.sin(PI*a):v),mixA([-6.2,2.75,14.5],[-4.75,2.35,24],a),lerp(52,46,a),{blur:lerp(8,10,a),foc:lerp(9,6.7,a)});CAPY=80;}],
// 6 sun goes down: hers rumbles, his goes silent
[at('the',2)-.1,(t,d,u)=>{HE_(TA,0);HIS(0,{off:1,ice:t>at('silent')});coaches(TC,-26);const n=u*2;n<1?mood('gold','dusk',ez(n)):mood('dusk','night',ez(cl(n-1)));LIT=[lerp(-20,16,ez(u)),lerp(20,30,u),24];idle(t,0,0,{s:1.1});CLK.set(lerp(16.5,21,ez(u)));
  const a=k(t,at('rumbled'),at('his',1)+.25);CAM(mixA([-2.6,1.7,18.2],[9.2,2.1,18.8],a),mixA([.5,2.6,5],[6.3,3.5,5],a),46,{blur:9});CAPY=76;}],
// 7 frost creeps up his windows
[at('by')-.12,(t,d,u)=>{HIS(0,{off:1,ice:1});HE_(TA,0);mood('night');LIT=[24,24,18];idle(t);frost(k(t,at('ice')-.9,at('windows')+.3)*1.0);const a=ez(u);CAM(mixA([13.2,3.3,6.4],[10.7,3.75,4.2],a),mixA([TB+1.2,3.4,2.4],[TB+1.5,3.6,2.8],a),42,{blur:13});CAPY=76;}],
// 8 he sleeps like a baby
[at('and',3)-.08,(t,d,u)=>{BED.visible=true;BED.L.intensity=26;mood('night');sun.intensity=.5;hemi.intensity=1.3;const X=900;pput(PJ,X-1.27,-.5,{y:1.3,s:1.12});PJ.g.rotation.y=0;PJ.pl.material.clippingPlanes=[new THREE.Plane(new THREE.Vector3(-1,0,0),X-.86)];prun(PJ,t,[[20,'down',{eyes:'closed',smile:.9,mouth:.12+.12*Math.sin(t*3)}]],{});PJ.pl.rotation.set(0,0,PI/2);PJ.pl.position.set(0,0,0);PJ.sh.visible=false;BED.q.scale.y=1+.05*Math.sin(t*3);
  ZZ.forEach((s,i)=>{const a=fr(t*.55+i/3);s.visible=true;s.position.set(X-1.25+a*.9+.1*Math.sin(a*9),1.85+a*1.5,-.3);s.scale.setScalar(.16+.34*a);s.material.opacity=cl(a*6)*(1-ez(cl((a-.7)/.3)));});
  const a=ez(u);CAM(mixA([X-.5,2.3,4.3],[X-1.0,2.0,3.3],a),mixA([X-.7,1.75,-.9],[X-1.12,1.62,-.7],a),46,{blur:9});CAPY=78;}],
// 9 under his engine: clunk, the valve pops
[at('then')-.12,(t,d,u)=>{HIS(0,{off:1,ice:1});HE_(TA,0);frost(1);mood('night','pre',ez(cl(d/2)));LIT=[22,16,16];idle(t);water(t,TPOP);const c=t-at('clunk');if(c>0&&t<TPOP)VLV.cap.position.x=.24+.06*ez(cl(c/.07));
  const a=k(t,at('then'),at('clunk')-.3),b=k(t,TPOP-.1,at('itself')+.3);CAM(mixA(mixA([14.2,1.5,9.5],[10.7,1.25,2.0],a),[13.4,1.9,5.6],b),mixA(mixA([TB+1.2,1.5,2],[TB+1.45,1.0,-.6],a),[TB+2.2,1.3,-.5],b),lerp(44,42,a),{blur:lerp(10,15,a)});CAPY=78;}],
// 10 three hundred gallons into the snow; he comes running in pyjamas
[at('and',4)-.1,(t,d,u)=>{HIS(0,{off:1,ice:1});HE_(TA,0);frost(1);mood('pre');LIT=[24,18,-16];idle(t);water(t,TPOP);const r=walkTo(t,at('three')-.35,at('three')+1.2,[16.6,-2.4],[12.5,-4.0]);prints([16.6,-2.4],[12.5,-4.0],r.trav-.1,.62);
  if(t>at('three')-.2)PP(PJ,t,r.x,r.z,[[at('three')-.4,'down',{run:1,trav:r.trav,tw:r.tw,at:r.at,hd:48,eyes:'wide',mouthS:'O',mouth:.8}],[at('three')+1.25,'scared',{rel:128,hd:74}],[at('into'),'cheer',{hL:[120,380],hR:[480,380],eyes:'wide',mouthS:'O',mouth:.9,rel:-14,hd:6,brows:1,sweat:1}]]);
  dust(t,TB+3.7,.3,-.4,{w:1.4,d:1.6,up:1.3,s:.9,op:.6});const a=ez(u);CAM(mixA([11.6,1.0,-5.6],[15.0,2.7,-12.2],a),mixA([TB+2.1,1.1,-.6],[TB+4.3,1.7,-.4],a),46,{blur:lerp(14,8,a)});CAPY=77;}],
// 11 it was saving its own life
[at('it',3)-.1,(t,d,u)=>{HIS(0,{off:1,ice:1});HE_(TA,0);frost(1);mood('pre');LIT=[22,18,16];idle(t);water(t,TPOP);prints([15.8,8.2],[12.2,3.2],6,.42);PP(PJ,t,12.2,3.0,[[41,'facepalm',{rel:-16}],[at('saving')-.3,'shrug',{eyes:'wide',brow:'up',mouthS:'O',mouth:.35,rel:-54,hd:-48,look:[-.6,-.1],tilt:.08}]]);
  const a=ez(u);CAM(mixA([14.2,1.7,7.6],[13.4,1.7,6.7],a),mixA([11.4,1.45,2.2],[11.4,1.45,2.2],a),44,{blur:11,foc:lerp(5,4.1,a)});CAPY=77;}],
// 12 cutaway: plain water in the pipes
[at('engines')-.1,(t,d,u)=>{HIS(0,{off:1,cut:1});HE_(TA,0);mood('gold');LIT=[24,18,12];tankLevel(1);crack(0);pipeM.map.offset.x=-t*.9;const a=ez(u);CAM(mixA([14.6,3.3,3.2],[13.9,3.0,-4.2],a),mixA([TB,2.75,-1.2],[TB+.2,2.7,-3.4],a),44,{blur:9});CAPY=74;}],
// 13 the bottle in the freezer
[at('and',5)-.1,(t,d,u)=>{FRZ.visible=true;FRZ.L.intensity=7;mood('gold');sun.intensity=.75;hemi.intensity=.62;LIT=[6,18,20];const f=k(t,at('water',2),at('freezes')+.5),b=Math.max(0,t-TBURST);FRZ.set(f,k(t,at("it's"),TBURST),b);if(b>0&&b<1)dust(TBURST+b*.8,1000,2.0,.3,{w:1.5,d:1,up:1.2,s:.8,op:.6*(1-b)});
  const a=ez(u),p=pop(t,TBURST,.9);CAM(mixA([999.0,2.7,6.1],[1000.35,2.5,5.0],a).map((v,i)=>i===2?v-.55*p:v),[1000,2.35,0],42,{blur:9,foc:lerp(5.6,4.4,a)});CAPY=80;}],
// 14 ice cracks solid iron
[at('in',1)-.1,(t,d,u)=>{HIS(0,{off:1,cut:1});HE_(TA,0);mood('night');LIT=[20,20,14];tankLevel(1);pipeM.map.offset.x=0;crack(k(t,at('ice',1)-.1,at('iron')+.2));const a=ez(u);CAM(mixA([12.4,3.1,.6],[10.9,2.65,-1.5],a),mixA([TB+.3,2.6,-2.2],[TB+.4,2.35,-2.6],a),42,{blur:11});CAPY=78;}],
// 15 so the valve dumps everything
[at('so')-.1,(t,d,u)=>{const D0=at('valve',1)+.1;HIS(0,{off:1,cut:1,ice:1});HE_(TA,0);mood('pre');LIT=[24,18,14];crack(0);pipeM.map.offset.x=-t*.5;DIN.visible=true;DIN.set(lerp(.62,.16,k(t,at('right'),at('freezes',1)+.25)));tankLevel(1-.85*k(t,D0,at('her',2)));water(t,D0);
  const a=k(t,at('freezes',1)-.1,D0+.5);CAM(mixA([10.9,3.15,.5],[14.9,2.3,4.4],a),mixA([TB+1.2,3.0,-.2],[TB+1.5,2.05,-1.4],a),lerp(40,48,a),{blur:lerp(17,8,a)});CAPY=79;}],
// 16 hers never got cold
[at('her',2)-.1,(t,d,u)=>{HE_(TA,0);HIS(0,{off:1});mood('dawn');LIT=[-22,18,16];idle(t);DIH.visible=true;DIH.set(.8+.015*Math.sin(t*4));PP(GR,t,-2.7,1.2,[[60,'point',{hR:[395,800],hL:[70,560],raw:'hL',eyes:'happy',smile:1,rel:-50,hd:-44}],[at('got',1)+.1,'hips',{eyes:'smug',smirk:1,rel:24,hd:4,brows:.6}]]);
  const a=ez(u);CAM(mixA([-9.0,2.2,1.6],[-7.5,2.2,1.1],a),[-1.9,2.0,.55],44,{blur:15});CAPY=76;}],
// 17 one lever
[at('she',2)-.08,(t,d,u)=>{CAB.visible=true;CAB.L.intensity=12;mood('dawn');LIT=[-20,14,24];const L=k(t,at('pushed')+.02,at('pushed')+.35),x=lerp(-.62,-.24,ez(cl((t-at('in',2)+.15)/.5))),up=ez(cl((t-at('she',2)+.05)/.6));const ca=lerp(-.55,.6,L),cz=lerp(.12,-.12,L),CL=[TC+.1-.47*Math.sin(cz),1.62+1.08+.47*Math.cos(cz)*Math.cos(ca),120.72+.47*Math.cos(cz)*Math.sin(ca)],WC=walkTo(t,at('she',2)-.1,at('in',2)+.2,[TC+.72,118.75],[TC-.26,119.66]);CAB.lv.rotation.set(ca,0,cz);
  PP(GR,t,WC.x,WC.z,[[62,'down',{trav:WC.trav,tw:WC.tw,at:WC.at,hd:-24,eyes:'happy',smile:.8}],[at('in',2)+.1,'down',{hRw:CL,eyes:'smug',smirk:1,rel:44,hd:46}],[at('pushed')-.05,'down',{hRw:CL,eyes:'happy',smile:1,mouth:.7,mouthS:'D',rel:30,hd:12,lean:.13*L,crouch:22*L}]],{y:1.68,s:1.1});
  const a=ez(u);CAM(mixA([TC-.1,3.5,123.5],[TC-.3,3.4,123.1],a),mixA([TC-.3,3.0,119.6],[TC-.38,2.95,119.6],a),50,{blur:12,foc:3.7});CAPY=80;}],
// 18 out with the Christmas train
[at('and',6)-.1,(t,d,u)=>{const z=q=>2.5+5.2*(q-at('and',6))+.5*Math.pow(q-at('and',6),2),zz=z(t);HE_(TC,zz,{xmas:1,gl:2.8});coaches(TC,zz-14.2);HIS(-20,{off:1,ice:1});mood('dawn');LIT=[14,15,26];const P=q=>[TC,z(q)];smoke(0,t,HL,E1,{rate:12,pos:P,s:1.25,dx:.6});smoke(1,t,HL,E2,{rate:11,pos:P,s:1.2,dx:.5});powder(t,TC,zz,6,{h:1.1,a:.42,L:30});dust(t,TC,.4,zz+7,{w:3,d:2,vz:-3,up:.9,s:1,op:.6});cheer(t,[[0,-9.7,25.5],[1,-9.5,27.2],[2,-10.3,23.6],[3,-10.2,29],[5,-9.7,21.8]]);
  const a=ez(u);CAM(mixA([-4.4,1.0,29],[-3.0,1.35,32],a),mixA([-7.2,2.7,zz+5],[-6.9,2.5,zz+5.5],a),48,{blur:9,foc:lerp(29,32,a)-zz-6});CAPY=77;}],
// 19 a shovel and a frozen waterfall
[at('he',1)-.1,(t,d,u)=>{HIS(0,{off:1,ice:1,fall:1});frost(1);HE_(TD,-46+3.2*d,{xmas:1});coaches(TD,-60.2+3.2*d);smoke(0,t,HL,E1,{rate:9});mood('dawn');LIT=[24,17,20];const dg=Math.max(0,Math.sin((t-at('he',1)+.1)*5.2))*(1-ez(cl((t-at('frozen')+.6)/.3)));PP(NG,t,12.15,1.9,[[60,'spade',{eyes:'sad',brow:'sad',smile:-.8,rel:26,hd:14,hR:[478,720-90*dg],crouch:30*dg,lean:.05*dg,tilt:.06*dg}],[at('frozen')-.3,'spade',{eyes:'wide',brow:'sad',smile:-1,rel:-66,hd:-58,look:[-.5,-.1],sweat:1}]],{s:1.12});
  const a=ez(u);CAM(mixA([12.9,1.5,5.2],[14.2,2.1,7.4],a),mixA([11.9,1.4,1.6],[10.7,1.5,.6],a),44,{blur:lerp(16,9,a),foc:lerp(3.4,5.8,a)});CAPY=78;}],
// 20 she passes and leans out
[at('as')-.1,(t,d,u)=>{const T0=at('leaned'),z=q=>{const s=q-T0;return s<0?-5.2+8*s:-5.2+1.1*s+2.3*(1-Math.exp(-3*s));},zz=z(t);HIS(0,{off:1,ice:1,fall:1});frost(1);HE_(TD,zz,{xmas:1,gl:3.2});coaches(TD,zz-14.2);mood('dawn');LIT=[-6,17,26];const P=q=>[TD,z(q)];smoke(0,t,HL,E1,{rate:12,pos:P,s:1.2});smoke(1,t,HL,E2,{rate:11,pos:P,s:1.1});
  powder(t,TD,zz,t<T0?8:2,{h:t<T0?1.3:.7,a:t<T0?.45:.22,L:24});birds(t,at('passed')+.05,PERCH,[-.55,-.5]);const gz=zz+3.35;PP(GR,t,TD-1.56,gz+.2,[[60,'wave',{wave:1,eyes:'happy',smile:1,mouth:.5,rel:-30,hd:-22}],[at('yelled')-.1,'point',{hR:[395,790],hL:[40,400],raw:'hL',eyes:'happy',smile:1,mouthS:'D',mouth:.8,rel:-52,hd:-44,lean:-.1}]],{y:1.98,s:1.06,clip:[new THREE.Plane(new THREE.Vector3(0,1,0),-2.755)],talk:t>at('enjoy',1)-.05&&t<73.4});{const th=.42*ez(cl((t-T0+.35)/.5)),h=(2.755-1.98)/1.06;const bx=GR.pl.position.x,by=GR.pl.position.y-h;GR.pl.rotation.z=th;GR.pl.position.x=bx*Math.cos(th)-by*Math.sin(th);GR.pl.position.y=h+bx*Math.sin(th)+by*Math.cos(th);}GR.sh.visible=false;
  PP(NG,t,11.75,.9,[[60,'spade',{eyes:'wide',brow:'up',rel:62,hd:56,look:[.4,-.4]}],[at('bill',1)-.25,'facepalm',{rel:-12}]],{s:1.1});
  const b=k(t,T0-.1,at('yelled')+.2);CAM(mixA([10.7,2.0,8.6],[10.0,2.6,gz+4.9],b),mixA([12.2,2.2,0],[12.1,2.4,gz],b),lerp(52,46,b),{blur:lerp(8,10,b),foc:lerp(8,5.6,b)});CAPY=82;}],
// 21 would you?
[at('so',1)-.12,(t,d,u)=>{const zz=24+13*d;powder(t,TD,zz-26,13,{h:1.5,a:.4,L:40});HIS(0,{off:1,ice:1,fall:1});frost(1);HE_(TD,zz,{xmas:1,off:1});coaches(TD,zz-14.2);mood('dawn');LIT=[10,16,26];const z=q=>[TD,24+13*(q-at('so',1)+.12)];smoke(0,t,HL,E1,{rate:12,pos:z,s:1.4});smoke(1,t,HL,E2,{rate:11,pos:z,s:1.3});PP(NG,t,11.3,.6,[[60,'spade',{eyes:'sad',brow:'sad',smile:-.7,at:[TD,zz+8]}],[at('would')-.05,'spade',{eyes:'open',brow:'up',smile:-.3,rel:-20,hd:-4,look:[.1,-.2]}]],{s:1.12});
  const a=ez(cl(u*1.05));CAM(mixA([11.2,2.0,-5.0],[10.6,4.4,-9.6],a),mixA([11.6,1.8,6],[12.0,2.6,14],a),50,{blur:lerp(9,5,a),foc:lerp(5.8,10.5,a)});CAPY=84;}],
];
const CUTS=SH.map(s=>s[0]).slice(1);
LK_capInit(words,{size:84});const KEYW=/^(roaring|purpose|fuel|off|christmas|sunrise|silent|ice|clunk|popped|throwing|gallons|water|life|antifreeze|grows|bursts|iron|dumps|cold|lever|waterfall|running)/i;
const ALLP=[...CAST,...EX];
function update(t){
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;
  for(let pass=0;pass<2;pass++){HL.visible=NL.visible=BED.visible=FRZ.visible=CAB.visible=false;COACH.forEach(g=>g.visible=false);for(const p of ALLP)p.g.visible=false;CAST.forEach(p=>p.sh.visible=true);for(const g of[...SMK,DST,ZZ])g.forEach(s=>s.visible=false);HLG.forEach(s=>s.visible=false);DIN.visible=DIH.visible=false;frost(0);water(0,1e9);CLK.set(16.2);fxReset();{const g=ez(cl((t-TPOP-.25)/1.5));ICP.visible=g>0;ICP.children.forEach(m=>{m.userData.s0=m.userData.s0||m.scale.clone();m.scale.copy(m.userData.s0).multiplyScalar(.05+.95*g);});}PLT.forEach(l=>l.intensity=0);LIT=null;CAPY=71;
   SH[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();}
  const far=camera.position.x>500;YD.visible=!far;LG.forEach(s=>{s.visible=!far;s.material.opacity=cl(LMPF*.55);});FLK.visible=!far&&!CAB.visible;if(FLK.visible)flakes(t);
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.12;if(w>0){const z=j%3===2;if(z)wz=Math.max(wz,w*w*.2);else{wx=w*w*.2;camera.rotateY((d<0?-1:1)*w*w*.25);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;camera.updateMatrixWorld();
  FARG.position.set(camera.position.x,0,camera.position.z);PU.time.value=t;skyM.uniforms.tm.value=t;
  const d=new THREE.Vector3();camera.getWorldDirection(d);const tx=camera.position.x+d.x*9,tz=camera.position.z+d.z*9,s=LIT||[-24,22,24];sun.position.set(tx+s[0],s[1],tz+s[2]);sun.target.position.set(tx,0,tz);
  if(!far){const L=[...LAMPS].sort((p,q)=>Math.hypot(p[0]-tx,p[2]-tz)-Math.hypot(q[0]-tx,q[2]-tz));PLT.forEach((l,j)=>{l.position.set(L[j][0],L[j][1]-.35,L[j][2]);l.intensity=30*LMPF;});}
  LK_capTick(t,{key:KEYW,y:CAPY});
}
// ---- the 12 surface and light effects
for(const[m,s]of[[TX.ballast,3],[TX.brick,3.5],[TX.wood,2.2],[TX.iron,1.2]])scene.traverse(o=>{const q=o.material;if(q&&!Array.isArray(q)&&q.map&&q.map.image===m.image&&(q.isMeshLambertMaterial||q.isMeshStandardMaterial)&&!q.bumpMap){q.bumpMap=q.map;q.bumpScale=s;q.needsUpdate=true;}});
mirrorMat(PUD.material,{rip:.03,base:.2,ca:.34});ICP.children.forEach(m=>mirrorMat(m.material,{rip:.006,blur:.004,base:.26,ca:.1}));
const ICEM=new Set([ICE]);for(const g of[FALL,NL.ice].filter(Boolean))g.traverse(o=>o.material&&(o.material.isMeshStandardMaterial)&&ICEM.add(o.material));
SURF(scene,m=>m===jetM||m===pipeM||m.map===flowT?null:ICEM.has(m)?'ice':m.transparent||m.alphaTest?null:m===snowM||(m.map&&m.map.image===TX.snow.image)?'snow':m.map&&(m.map.image===TX.ballast.image||m.map.image===TX.brick.image)?'ground':m.userData.kit||m.isMeshStandardMaterial?'paint':'matte');
sun.shadow.radius=3.2;sun.shadow.mapSize.set(4096,4096);for(const P of[...CAST,...EX]){P.pl.castShadow=true;P.sh.material.opacity*=.7;}
window.renderAt=(t,nd)=>{INT.tm.value=FXT.tm.value=t;update(t);{const wet=PUD.visible&&NL.visible&&camera.position.x<500,ice=ICP.visible&&NL.visible&&camera.position.x<500,ind=CAB.visible||camera.position.x>500;SURFtick(t);SU.rC.value.copy(skyM.uniforms.b.value).lerp(skyM.uniforms.c.value,.35);PU.VF.value=ind?0:lerp(.2,.42,cl(skyM.uniforms.st.value+(LMPF>.9?.4:0)));PU.AO.value=ind?.6:.85;SU.cau.value=wet?1:0;SU.cP.value.set(TB+PUD.position.x-1.2,.33,PUD.position.z);if(wet||ice)mirrorRender(.33,[PUD,ICP,FLK]);}if(nd){camera.position.y+=nd;camera.updateMatrixWorld();}renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
Object.assign(sun.shadow.camera,{left:-19,right:19,top:22,bottom:-22,near:1,far:90});sun.shadow.camera.updateProjectionMatrix();PU.EI.value=.5;sun.shadow.normalBias=.07;PU.BLT.value=1.02;PU.BLM.value=.3;scene.fog.near=45;scene.fog.far=330;
const STEPS=(w,a,b,st)=>{const o=[];let n=Math.floor(w(a).trav/st);for(let t=a;t<b;t+=1/60){const k2=Math.floor(w(t).trav/st);if(k2>n){n=k2;o.push([+t.toFixed(2),'step']);}}return o;};
window.CUES=[...STEPS(t=>walkTo(t,1.42,3.75,[-1.8,2.24],[-3.75,5.1]),1.42,3.75,.42),...STEPS(t=>walkTo(t,at('three')-.35,at('three')+1.2,[16.6,-2.4],[12.5,-4.0]),at('three')-.1,at('three')+1.2,.62),...STEPS(t=>walkTo(t,at('she',2)-.1,at('in',2)+.2,[0,0],[1.3,0]),at('she',2),at('in',2)+.2,.42).map(q=>[q[0],'boot']),
 [.24,'rung'],[.44,'rung'],[.64,'rung'],[.84,'rung'],[1.05,'step'],[1.26,'step'],[at('shut')+.02,'lever'],[at('pushed')+.05,'lever'],[at('burning')-.2,'sparkle'],[at("it's")+.15,'tick'],[at('why')+.1,'tick'],[at('full')+.05,'tick'],[at('bottle')+.1,'tick'],[TBURST,'glass'],[at('passed')+.15,'flap'],...CUTS.map(c=>[c,'whoosh']),[.05,'rumble'],[at('all'),'rumble'],[at('her',1)-.2,'rumble'],[at('her',2),'rumble'],[at('and',6)+.3,'rumble'],[TPOP+.3,'gush'],[at('and',4)+.6,'gush'],[at('it',3)+.2,'gush'],[at('valve',1)+.3,'gush'],[at('passed'),'horn'],[at('ice'),'sparkle'],[at('clunk'),'clank'],[TPOP,'pop'],[TPOP+.4,'splash'],[at('and',4)+.3,'splash'],[at('gallons'),'splash'],[TBURST,'thud'],[TBURST+.05,'splash'],[at('crack'),'creak'],[at('iron')-.1,'thud'],[at('valve',1)+.15,'splash'],[at('got',1),'ding'],[at('and',6)+.2,'ding'],[at('bill',1),'pop']];
for(const n of['bg','glow','rays','leak','warm','grade'])document.getElementById(n)?.remove();window.PURE=1;renderer.transmissionResolutionScale=.4;FARG.children[0].renderOrder=50;document.getElementById('stage').style.filter='saturate(1.06)';
window.PUPT=(k,rel,pose,ex)=>{const P=CAST[k];P.g.position.set(0,0,0);camera.position.set(0,1,6);P.lwFix=1.2;prun(P,3.1,[[-9,pose,{rel,...ex}]]);P.lwFix=0;return P.c.toDataURL();};window.STAT=()=>renderer.info.render;window.DBG={scene,renderer,camera,COACH,FRZ,BEAM,RT,THREE,sun};window.ready=true;
