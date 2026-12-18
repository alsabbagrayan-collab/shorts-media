// ===== THE COUNTRY THAT DROWNED ITSELF (1672 Dutch Water Line) — shot table
const XP=X_P;let SHK=0;
function CAM(p,l,fov=46,o={}){if(o.t){p=p.map((v,i)=>l[i]+(v-l[i])*o.t);}if(o.dy){l=[l[0],l[1]+o.dy,l[2]];}camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);const d=o.foc||Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.F.value=d;PU.K.value=o.blur??8;camera.updateProjectionMatrix();}
const mixA=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const hit=(t,a,amp=.09,d=.45)=>t>=a&&t<a+d?amp*Math.pow(1-(t-a)/d,2):0;
// axe swing: 0 wound up, 1 chopped. chops at c
const chopSw=(t,cs)=>{let s=.25*(1-cl(t/.5));for(const c of cs)s=Math.max(s,k(t,c-.16,c)*(1-k(t,c+.28,c+.9)));return s;};
// splash sprites (my own plunge splash)
const SPT=ctex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.55,'rgba(235,248,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
const SPL=Array.from({length:40},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:SPT,transparent:true,depthWrite:false}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
function splash(t,a,x,y,z,sz=1){const d=t-a;if(d<0||d>1.4)return;SPL.forEach(s=>{const an=s.u[0]*PI*2,v=(1.2+2.2*s.u[1])*sz,e=d*v;s.visible=true;s.position.set(x+Math.cos(an)*e*.7,y+(3.2*s.u[2]+1.2)*sz*d-4.9*d*d,z+Math.sin(an)*e*.7);const q=(.25+.5*s.u[2])*sz*(1+d);s.scale.set(q,q,1);s.material.opacity=Math.max(0,1-d/1.4)*.6;});}
// labels (max 3)
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('1672',50,24,92,11.8,13.4);label('100,000+',50,22,96,14.6,17.4,1);label('9,000',50,24,96,45.6,47.9,1);
// world state per time
function FL(t){if(t<4.29)return 0;if(t<5.79)return .08*k(t,4.3,5.79);if(t<8.35)return lerp(.08,.3,k(t,5.79,8.35));if(t<10.62)return lerp(.3,.9,k(t,8.35,10.62));if(t<11.69)return lerp(.9,1,k(t,10.62,11.6));if(t>=17.6&&t<21.44)return lerp(.15,1,k(t,17.9,21.2));return 1;}
function ICE(t){if(t<42.33||t>=58.01)return[0,0];if(t<45.42)return[k(t,42.8,44.8),0];if(t<53.44)return[1,0];const m=k(t,53.6,55.5);return[1-m,m];}
function BRK(t){return[t<4.29?(t<.9?0:t<2.75?.08:t<3.95?.16:.26)+.02*k(t,3.95,4.25):lerp(.3,1,k(t,4.29,5.4)),t<6.3?0:lerp(.08,1,k(t,6.3,7.0)),t<7.3?0:lerp(.08,1,k(t,7.3,8.0))];}
function MOODT(t){return t<37.29?'day':t<42.33?'gold':t<58.01?'winter':t<62.05?'dusk':'day';}
// ===== shots [start, fn(t,d,u)]
const SH=[
 [0,(t,d,u)=>{ // A: the axe on the dike
  const P=XP.axeman,sw=chopSw(t,[.9,2.75,3.95]);pput(P,-.9,-2.3,{y:2.4});prun(P,t,[[0,'hips',{...X_axePose(sw),eyes:'angry',brow:'angry',mouthS:'teeth',mouth:.5,sweat:t>2.5?1:0}]]);X_axe(P,sw);
  SHK=hit(t,.9,.06)+hit(t,2.75,.07)+hit(t,3.95,.09);CAM(mixA([-6.6,3.5,3.4],[-5.2,3.3,2.4],ez(u)),[-1.5,3.1,-1.9],46,{t:0.68,dy:0.3});}],
 [4.29,(t,d,u)=>{ // B: water bursts through
  const P=XP.axeman;pput(P,lerp(.4,.9,k(t,4.3,4.7)),lerp(-3.4,-4.6,k(t,4.3,4.7)),{y:2.4});prun(P,t,[[0,'scared',{eyes:'wide',mouthS:'O',mouth:.9,sweat:1}]]);
  SHK=hit(t,4.32,.12,.7);CAM(mixA([-10.5,2.6,5.2],[-8.6,2.8,4.2],ez(u)),[-0.6,2.3,-2.6],50,{t:0.8,dy:0.3});}],
 [5.79,(t,d,u)=>{ // C: next dike broke, and the next
  SHK=hit(t,6.32,.05)+hit(t,7.32,.05);CAM([-26,20,lerp(30,86,ez(u))],[0,1,lerp(66,136,ez(u))],50,{blur:4});}],
 [8.35,(t,d,u)=>{ // D: whole country flooding
  CAM(mixA([-72,44,-38],[-66,52,-20],ez(u)),[-28,0,lerp(46,56,u)],52,{blur:3});}],
 [10.62,(t,d,u)=>{ // D2: on purpose
  const P=XP.axeman;pput(P,0,5,{y:2.4});prun(P,t,[[0,'hips',{...X_axePose(.15),eyes:'smug',smirk:1,brow:'up'}]]);X_axe(P,.15);
  const z=pop(t,10.62,.35);CAM(mixA([2.8,3.6,-2.6],[1.9,3.5,-.6],z),[0,3.5,5],40,{foc:Math.hypot(2,0,6.5)});}],
 [11.69,(t,d,u)=>{ // E: 1672, the French marching
  X_ARMY.set(t,{x:-176,z:60,y:.4,rows:12,cols:20,yaw:PI/2,march:1.25,t0:11.69,state:'march'});
  const fx=-176+1.25*(t-11.69);const P=XP.frenchOff;pput(P,fx+4,60.5,{y:.4});prun(P,t,[[0,'hips',{walk:1,dir:1,eyes:'smug',smirk:1}]]);
  CAM([fx+13,1.05,lerp(66,63,u)],[fx+2,1.9,60],46);}],
 [14.2,(t,d,u)=>{ // F: 100,000 — crane reveal
  X_ARMY.set(t,{x:-176,z:60,y:.4,rows:12,cols:20,yaw:PI/2,march:1.25,t0:11.69,state:'march',blocks:[{dx:-34,dz:0},{dx:34,dz:0},{dx:0,dz:-26},{dx:-34,dz:-26},{dx:34,dz:-26}]});
  CAM(mixA([-150,3,96],[-138,38,112],ez(u)),[-176,0,58],50,{blur:3});}],
 [17.6,(t,d,u)=>{ // G: the Dutch army is tiny — they fight with water
  [['dutchOff',-.6,30],['farmer1',.8,31.4],['farmer2',-.2,32.6]].forEach(([n,x,z],i)=>{const P=XP[n];pput(P,x,z,{y:2.4,s:1});prun(P,t,[[0,i?'down':'chin',{eyes:'sad',brow:'sad',smile:-.4}],[19.6,i?'point':'fist',{eyes:'open',brow:'up',mouth:.4}]],{ph:i});});
  CAM(mixA([-5.2,3.4,28.6],[-24,16,14],ez(u)),mixA([0,3.4,31.2],[-10,1,34],ez(u)),48,{blur:t<19.6?16:6});}],
 [21.44,(t,d,u)=>{ // H: not deep. knee deep
  const P=XP.axeman;pput(P,-30,30);prun(P,t,[[0,'shrug',{eyes:'open',brow:'up',mouth:.3}],[22.5,'point',{eyes:'happy',smile:.6}]]);
  CAM(mixA([-26.5,.85,34.4],[-27.4,1.05,33.4],ez(u)),[-30,.9,30],42);}],
 [23.4,(t,d,u)=>{ // I: too deep to march, too shallow for boats, a ditch
  const x=-88+1.1*(t-23.4),pl=k(t,28.8,29.5);const A=XP.french1,B=XP.french2;
  pput(A,Math.min(x,-82.2),58,{y:-1.3*pl});prun(A,t,[[0,'scared',{walk:1,dir:1,eyes:'wide',sweat:1,mouthS:'wavy'}],[28.8,'scared',{eyes:'wide',mouthS:'O',mouth:1}]]);
  pput(B,x-2.6,56.2);prun(B,t,[[0,'scared',{walk:1,dir:1,eyes:'wide',sweat:1}],[29,'scared',{eyes:'wide',mouthS:'O',mouth:.8}]],{ph:1});
  splash(t,28.85,-81.4,.5,59.2,.4);SHK=hit(t,28.85,.06);CAM([Math.min(x,-82.2)+5.2,1.5,lerp(61.6,60.6,u)],[Math.min(x,-82.2),.95,57.6],44,{t:0.6,dy:0.5});}],
 [30.18,(t,d,u)=>{ // J: farmers grab guns
  const g=t>=31.81;[['farmer1',-21.2,18],['farmer2',-18.6,18.8],['wife',-19.9,16.4]].forEach(([n,x,z],i)=>{const P=XP[n];pput(P,x,z);
   if(n==='wife')prun(P,t,[[0,'fork',{eyes:'angry',brow:'angry',smile:-.5}]],{ph:2});
   else{prun(P,t,[[0,'cross',{eyes:'angry',brow:'angry',smile:-.5}],[31.81+i*.2,'hips',{...X_musketPose('port'),eyes:'angry',brow:'angry',mouthS:'teeth',mouth:.4}]],{ph:i});if(t>=31.81+i*.2)X_musket(P,'port');}});
  SHK=hit(t,31.85,.04);CAM(mixA([-14.2,2.0,24.6],[-15.4,2.1,23.2],ez(u)),[-20,1.3,17.6],46);}],
 [34.49,(t,d,u)=>{ // K: French reach the water's edge — and stop
  if(t<36.4)X_ARMY.set(t,{x:-115.4,z:60,y:.4,rows:12,cols:22,yaw:PI/2,march:1.25,t0:34.49,state:'march'});
  else X_ARMY.set(t,{x:-113,z:60,y:.4,rows:12,cols:22,yaw:PI/2,state:'stop',t0:36.4});
  SHK=hit(t,36.4,.07,.6);CAM(mixA([-93,1.5,67],[-95,2,65],ez(u)),[-113,1.8,60],44,{t:0.6,dy:0.9});}],
 [37.29,(t,d,u)=>{ // L: for months, staring
  X_ARMY.set(t,{x:-113,z:60,y:.4,rows:12,cols:22,yaw:PI/2,state:'stand',blocks:[{dx:-36,dz:-8},{dx:34,dz:-6}]});
  const P=XP.frenchOff;pput(P,-109.4,56,{y:1.1});prun(P,t,[[0,'lookout',{eyes:'open',brow:'sad',smile:-.2}]]);
  CAM(mixA([-104.4,2.1,54],[-84,15,34],ez(u)),mixA([-109.5,2.6,56.2],[-112,1,58],ez(u)),46,{blur:t<39.5?16:5});}],
 [42.33,(t,d,u)=>{ // M: winter, it froze solid
  CAM(mixA([-62,3.2,84],[-54,9,76],ez(u)),mixA([-20,5,54],[-18,7,52],ez(u)),48,{blur:6});
  SHK=hit(t,44.6,.03);}],
 [45.42,(t,d,u)=>{ // N: 9,000 onto the ice. Closer. Closer.
  X_ARMY.set(t,{x:-74,z:60,y:.5,rows:10,cols:22,yaw:PI/2,march:1.35,t0:45.42,state:'march',blocks:[{dx:-33,dz:-6},{dx:33,dz:-4}]});
  const fx=-74+1.35*(t-45.42),z=pop(t,48.74,.25)*.5+pop(t,49.53,.25)*.5;
  CAM([fx+lerp(16,10,z),lerp(1.2,1.5,z),lerp(64,61.5,z)],[fx,2,60],lerp(52,40,z),{t:0.65,dy:0.8});}],
 [50.48,(t,d,u)=>{ // O: they reached Woerden
  X_ARMY.set(t,{x:-15,z:298,y:.5,rows:10,cols:18,yaw:PI/2,march:.6,t0:50.48,state:'march'});
  CAM(mixA([-48,5,286],[-40,9,290],ez(u)),[57,18,300],44,{foc:60,blur:6});}],
 [52.29,(t,d,u)=>{ // O2: one more day
  const P=XP.frenchOff;pput(P,-14,296,{y:.5});prun(P,t,[[0,'hips',{eyes:'smug',smirk:1,brow:'up'}]]);
  X_ARMY.set(t,{x:-26,z:312,y:.5,rows:6,cols:12,yaw:PI/2,state:'stand'});
  CAM(mixA([-19.6,1.75,291.6],[-18.4,1.9,292.6],ez(u)),[-14,2,296],38,{blur:18,t:0.6,dy:0.5});}],
 [53.44,(t,d,u)=>{ // P: the thaw — slush — turned back
  const sk=k(t,53.7,55.6);X_ARMY.set(t,t<56.54?{x:-56,z:62,y:lerp(.5,.15,sk),rows:10,cols:22,yaw:PI/2,state:'stand'}:{x:-56,z:62,y:.15,rows:10,cols:22,yaw:PI/2,march:1.1,state:'retreat',t0:56.54});
  const P=XP.french1;pput(P,-49,58.6,{y:lerp(.5,0,sk)});prun(P,t,[[0,'scared',{eyes:'wide',sweat:1,mouthS:'wavy'}],[54.8,'scared',{eyes:'wide',mouthS:'O',mouth:1,tears:1}]]);
  SHK=hit(t,53.62,.08,.7);CAM(mixA([-48.4,1.5,64.2],[-42,17,78],ez(k(t,55.6,58))),mixA([-49,1.3,58.6],[-58,0,60],ez(k(t,55.6,58))),46,{blur:t<55.6?10:5,t:t<55.6?.65:1,dy:t<55.6?.5:0});}],
 [58.01,(t,d,u)=>{ // Q: the country that drowned its own land never sank
  [['axeman',-.74,46.06],['wife',-.48,47.64]].forEach(([n,x,z],i)=>{const P=XP[n];pput(P,x,z,{y:2.4});prun(P,t,[[0,i?'laugh':'hips',{eyes:'happy',smile:.8}]],{ph:i});});
  CAM(mixA([3.6,3.4,43.4],[8,7.5,39],ez(u)),mixA([-.3,3.4,46.6],[-12,2,52],ez(u)),46,{blur:t<60?16:6});}],
 [62.05,(t,d,u)=>{ // R: question — loops back to A
  const P=XP.axeman;pput(P,.4,-17.4,{y:2.4});prun(P,t,[[0,'point',{eyes:'open',brow:'up',smile:.4,mouth:.3}]]);
  CAM(mixA([.1,3.55,-12.6],[-.4,3.7,-11.6],ez(u)),[.4,3.35,-17.4],44,{t:0.55,dy:0.5});}],
];
const FIN=64.75,CUTS=SH.map(s=>s[0]).slice(1);
const KEYW=/axe|dike|purpose|1672|100,000|tiny|water|Knee|ditch|guns|stopped|months|froze|ice|Closer|Woerden|day|thaw|slush|back|sank|drowned/;
LK_capInit(words,{size:84});
function update(t){
  X_hideAll();SPL.forEach(s=>s.visible=false);
  W_mood(MOODT(t));{const w=MOODT(t)==='winter';PU.BLM.value=w?.22:.35;PU.EXP.value=w?.98:1.03;}const[ic,sl]=ICE(t);W_FLOOD.set(FL(t),ic,sl);BRK(t).forEach((f,i)=>W_BREACH[i].set(f,t));
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;SHK=0;
  SH[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();SH[i][1](t,t-a,cl((t-a)/(b-a)));
  if(SHK&&0){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const dd=t-c,w=1-Math.abs(dd)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((dd<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();W_tick(t);
  LK_capTick(t,{key:KEYW,y:68,yAt:t=>t>=52.29&&t<53.44?82:null});
  if(W_GROUPS.cows)W_GROUPS.cows.visible=t<42.33;
  for(const o of LBL){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
}
window.renderAt=t=>{PU.time.value=t;update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[.9,'thud'],[2.75,'thud'],[3.95,'thud'],[4.32,'splash'],[6.32,'splash'],[7.32,'splash'],[10.66,'pop'],[28.85,'splash'],[31.85,'clank'],[36.4,'thud'],[44.6,'creak'],[48.76,'pop'],[49.55,'pop'],[53.62,'creak'],[62.1,'ding']];
document.getElementById('bg')?.remove();document.getElementById('glow')?.remove();
window.STAT=()=>renderer.info.render;window.ready=true;
