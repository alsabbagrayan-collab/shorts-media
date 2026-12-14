// ===== THE WHEELS THAT STEER (Dec 14): why train wheels are cones. Train engine, one world + a big bend, sunset ending.
const MAX=pup({coat:'#f2a91b',stripes:'#3a2412',collar:'round',collarC:'#2a1a10',shortSleeve:1,shorts:'#2b2b33',kerchief:'#e53935',hairS:'spiky',hair:'#6a3a1a',glove:'#ffffff',boot:'#e53935',stitch:1});
const MX=(t,x,z,beats,o={})=>{pput(MAX,x,z,{y:o.y||0,s:o.s||1.12});prun(MAX,t,beats,{});};
const RTOP=.465,STL=GL(0xd4dae2,.2,.9,{side:THREE.DoubleSide});
// ----- wheelsets: cone (slope shown big so it reads) and flat
const prof=c=>c?[[.08,.5],[.58,.5],[.64,.535],[.64,.575],[.54,.6],[.45,.94],[.42,.96],[.1,.96]]:[[.08,.5],[.58,.5],[.64,.535],[.64,.575],[.5,.6],[.5,.94],[.47,.96],[.1,.96]];
const rAt=(c,x)=>c?.54-(x-.6)*.26:.5;
const ringG=new THREE.TorusGeometry(1,.022,8,72);
function wheelset(c){const g=G(scene),sp=G(g),b=new Bld(),rd=GL(0xb8201a,.3,.1,{side:THREE.DoubleSide});
  for(const s of[-1,1]){b.lat(prof(c),STL,[0,0,0],[0,0,-s*PI/2],48);b.cyl(.44,.44,.03,rd,[s*.6,0,0],[0,0,PI/2],36);b.cyl(.14,.14,.14,C.brass,[s*.64,0,0],[0,0,PI/2],20);for(let i=0;i<6;i++)b.box(.04,.62,.08,rd,[s*.6,0,0],[i*PI/6,0,0]);}
  b.cyl(.08,.08,1.92,C.iron,[0,0,0],[0,0,PI/2],18);b.done(sp,INK1);
  g.rings=[-1,1].map((s,i)=>{const m=add(g,ringG,new THREE.MeshBasicMaterial({color:i?0x3ab0ff:0xffb21a,fog:false}));m.rotation.y=PI/2;m.castShadow=false;return m;});g.c=c;g.sp=sp;g.visible=false;return g;}
const WS=wheelset(1),FW=wheelset(0);
// place a wheelset: track centre (x,z), heading a, lateral shift d (+ = toward local +x), spin, rings 0..1 each
function WSET(w,x,z,a,d,spin,rg=[0,0],o={}){w.visible=true;const rR=rAt(w.c,.72-d),rL=rAt(w.c,.72+d),tl=(rR-rL)/1.44+(o.tilt||0);
  w.position.set(x+Math.cos(a)*d,RTOP+(rR+rL)/2+(o.lift||0),z-Math.sin(a)*d);w.rotation.set(0,a,tl);w.sp.rotation.x=spin;
  w.rings.forEach((m,i)=>{const s=i?1:-1,r=i?rR:rL,v=rg[i];m.visible=v>0;m.position.set(s*(.72-s*d),0,0);m.scale.setScalar(r*Math.max(.01,v));});}
// ----- the big bend: its own field far off the main line
const CVO=[-3000,0,0],Rc=55,CV=G(scene,CVO);
const arc=(s,off=0)=>{const a=s/Rc,r=Rc-off;return[Rc-r*Math.cos(a),r*Math.sin(a),a];};   // off + = toward the inside
{const gm=add(CV,new THREE.PlaneGeometry(1200,1200),LM(0x86bb45,{map:rep(TX.grass,200,200)}));gm.rotation.x=-PI/2;gm.position.y=-.02;
 const bl=LM(0xffffff,{map:rep(TX.ballast,1,1)}),sl=LM(0x5b4434),b=new Bld();
 for(let s=-110;s<=110;s+=1.9){const[x,z,a]=arc(s);b.box(4.0,.22,2.0,bl,[x,.11,z],[0,a,0]);}
 for(let s=-110;s<=110;s+=.65){const[x,z,a]=arc(s);b.box(2.6,.12,.26,sl,[x,.28,z],[0,a,0]);}
 for(const off of[-.72,.72]){const pts=[];for(let s=-110;s<=110;s+=1)pts.push(new THREE.Vector3(...(([x,z])=>[x,.43,z])(arc(s,off))));b.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),440,.05,6),C.steel);}
 b.done(CV,null);
 CV.hi=[-.72,.72].map((off,i)=>{const pts=[];for(let s=-40;s<=40;s+=1)pts.push(new THREE.Vector3(...(([x,z])=>[x,.5,z])(arc(s,off))));const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),160,.07,6);const m=add(CV,geo,new THREE.MeshBasicMaterial({color:i?0x3ab0ff:0xffb21a,fog:false}));m.castShadow=false;m.n=geo.index.count;m.visible=false;return m;});
 const tm=TC.map(c=>new THREE.MeshLambertMaterial({color:c,vertexColors:true,map:TX.leaf}));
 for(let i=0,n=0;i<400&&n<90;i++){const x=R(-120,170),z=R(-130,130),d=Math.abs(Math.hypot(x-Rc,z)-Rc);if(d<11||(x>Rc-25&&Math.hypot(x-Rc,z)<Rc-20&&rnd()<.6))continue;n++;const m=add(CV,[T1,T2,T3][n%3],tm[n%5],[x,0,z]);m.scale.setScalar(R(1.1,2));m.rotation.y=R(0,6);add(m,trunkG,trunkM);}
 const fb=new Bld(),fc=[LM1.r,LM1.y,LM1.p,LM1.wh,LM1.y];for(let i=0;i<900;i++){const s=R(-90,90),off=(rnd()<.5?-1:1)*R(2.6,16),[x,z]=arc(s,off);fb.sph(R(.06,.11),fc[i%5],[x,R(.12,.3),z]);}fb.done(CV,null);
 const tuft=new THREE.InstancedMesh(new THREE.ConeGeometry(.05,.42,3),LM(0x6fae3a),9000),M=new THREE.Matrix4(),q=new THREE.Quaternion();let j=0;
 for(let i=0;i<9000;i++){const s=R(-100,100),off=(rnd()<.5?-1:1)*R(2.3,22),[x,z]=arc(s,off);q.setFromEuler(new THREE.Euler(R(-.25,.25),R(0,6),R(-.25,.25)));M.compose(new THREE.Vector3(x,.16,z),q,new THREE.Vector3(1,R(.6,1.4),1));tuft.setMatrixAt(j++,M);tuft.setColorAt(i,new THREE.Color(TC[i%5]));}
 tuft.frustumCulled=false;CV.add(tuft);}
CV.visible=false;
function TRC(s,n=2){[[A.l,0],[A.c[0],-13.3],[A.c[1],-23.3]].slice(0,n+1).forEach(([g,off])=>{g.visible=true;roll(g,s+off);const[x,z,a]=arc(s+off);g.position.set(CVO[0]+x,0,z);g.rotation.y=a;});}
function steamC(t,sf,o={}){const N=38,rate=o.rate||11,life=N/rate;STM[0].forEach((s,i)=>{const age=((t*rate+i)%N)/rate,tb=t-age;const[x,z]=arc(sf(tb)+3.2);s.visible=true;const e=1-Math.exp(-age*1.5);
  s.position.set(CVO[0]+x+(s.u[0]-.5)*(.3+age*1.2)+age*.4,4.3+e*2.6+age*.35,z+(s.u[1]-.5)*.7);const sc=(.6+e*2.6)*(.8+.4*s.u[2]);s.scale.set(sc,sc,1);s.material.rotation=s.u[0]*6+age;s.material.opacity=cl(age*9)*Math.pow(1-age/life,1.3)*.95;});}
const CP=(s,off,y)=>{const[x,z]=arc(s,off);return[CVO[0]+x,y,z];};
// main-line train with side wobble (hunting)
function TRW(z,amp,t,f=2.4){[[A.l,0],[A.c[0],-13.3],[A.c[1],-23.3]].forEach(([g,off],i)=>{const p=2*PI*f*t-i*.9,x=amp*Math.sin(p);g.visible=true;roll(g,z+off,x);g.rotation.y=amp*.09*Math.cos(p);});}
// ----- cups on rulers (the try-it test), on a table on the platform
const TB=G(scene,[-4.3,1.1,31]);{const b=new Bld(),w=LM(0xffffff,{map:TX.wood}),yl=GL(0xf2c230,.4),bk=LM(0x2b6fb0);b.box(1.3,.07,1.5,w,[0,.78,0]);for(const x of[-.55,.55])for(const z of[-.65,.65])b.box(.07,.78,.07,w,[x,.39,z]);
  b.box(.5,.1,.36,bk,[0,.87,-.55]);for(const x of[-.1,.1])b.a(new THREE.BoxGeometry(.05,.015,1.25),yl,[x,.88,-.05],[-.085,0,0]);b.done(TB,INK1);
  TB.cup=G(TB);const cb=new Bld(),rc=GL(0xd23b30,.35);for(const s of[-1,1]){cb.lat([[.055,0],[.075,.13],[.072,.135]],rc,[0,0,0],[0,0,s*PI/2],28);cb.tor(.074,.006,LM(0xffffff),[s*.003,0,0],[0,PI/2,0]);}cb.done(TB.cup,INK(.006));TB.visible=false;}
const rulerY=z=>.895+.06+(-.05-z)*Math.tan(.085)*-1;   // top of rulers along local z
// ===== light
const FIN=74.2;
const SH=[
[0,(t,d,u)=>{CV.visible=true;const sf=q=>-36+5.5*q;TRC(sf(t),2);steamC(t,sf);
  const a=ez(u),cs=lerp(-7,-8.5,a);CAM(CP(cs,-3.4,lerp(.85,1.15,a)),CP(sf(t)+2,.2,1.7),lerp(42,48,a),{blur:13,foc:Math.max(3,cs-sf(t)-2)});SHK=.012;}],
[4.8,(t,d,u)=>{const f=q=>600+21*(q-4.8),z=f(t);train(A,z);steam(0,t,f);drv(P.driver,A,z,0,-1,t,[[4,'shrug',{eyes:'smug',smirk:1,turn:-.4}],[7.2,'hips',{eyes:'happy',smile:.8,turn:-.4}]]);
  const a=ez(u);CAM([-3.7,lerp(2.9,3.1,a),z+lerp(-1.2,-1.9,a)],[-1.3,2.85,z-2.75],46,{blur:14,foc:2.6});SHK=.012;}],
[8.5,(t,d,u)=>{WSET(WS,0,40,0,0,0);const w=t>11.6;MX(t,lerp(-2.7,-2.35,k(t,11.7,12.6)),lerp(37.5,39.6,k(t,11.7,12.6)),[[8,'down',{walk:t<12.6?1:0,dir:1,eyes:'open'}],[12.6,'point',{eyes:'star',mouth:.7,mouthS:'O',turn:.6}]],{y:1.1});
  const a=ez(u);CAM([lerp(1.9,2.6,a),lerp(.75,1.9,a),lerp(43.4,45.8,a)],[lerp(.4,-.9,a),lerp(.95,1.5,a),40],lerp(40,50,a),{blur:lerp(16,11,a),foc:lerp(3.4,6,a)});}],
[13.84,(t,d,u)=>{WSET(WS,0,40,0,0,0);const a=ez(u);CAM([lerp(1.75,1.3,a),lerp(.7,.85,a),lerp(43.2,42.6,a)],[.75,.9,40],40,{blur:14,foc:lerp(3.3,2.7,a)});}],
[17.55,(t,d,u)=>{WSET(WS,0,40,0,0,0);pput(P.gent,-2.9,43.2,{y:1.1});prun(P.gent,t,[[17,'laugh',{}],[19.0,'point',{eyes:'happy',mouth:.9,mouthS:'D',turn:.5}]],{});
  MX(t,-2.35,39.6,[[17,'hips',{eyes:'smug',smirk:1,turn:-.5}],[19.8,'facepalm',{}]],{y:1.1});
  const a=ez(u);CAM([lerp(1.6,1.2,a),lerp(1.7,1.9,a),lerp(35.8,36.4,a)],[-2.6,2.0,41.6],44,{blur:13,foc:6.6});}],
[21.04,(t,d,u)=>{const z=lerp(36.5,42.5,ez(k(t,21.3,27.4))),sp=z/.52;WSET(WS,0,z,0,0,sp);MX(t,-2.35,40.2,[[21,'think',{eyes:'open',look:[.6,-.3]}]],{y:1.1});
  const a=ez(u);CAM([lerp(2.2,1.3,a),lerp(1.05,.8,a),z+lerp(4.4,2.6,a)],[lerp(.6,.1,a),.95,z],lerp(46,40,a),{blur:16,foc:lerp(4.6,2.6,a)});}],
[27.52,(t,d,u)=>{CV.visible=true;const p=k(t,27.6,30.3);CV.hi.forEach((m,i)=>{m.visible=true;m.geometry.setDrawRange(0,Math.floor(m.n*p/6)*6);});TRC(-80,2);
  const a=ez(u);CAM(CP(lerp(-30,-18,a),-14,lerp(38,46,a)),CP(lerp(-8,2,a),.5,0),46,{blur:4,foc:50});}],
[30.72,(t,d,u)=>{CV.visible=true;const s=lerp(-6,-1,u),q=k(t,31.7,33.4),dd=-.16*k(t,30.9,31.5);WSET(FW,...CP(s,0,0).filter((_,i)=>i!==1),s/Rc,dd,s/.5,[0,0],{lift:.32*ez(q),tilt:-.22*ez(q)});
  sparks(t,[CP(s,-.72,.5),CP(s+.3,-.72,.48)],0);
  CAM(CP(s+3.6,-1.9,.9),CP(s,-.2,.95),44,{blur:16,foc:3.9});SHK=.012+.02*q;}],
[33.92,(t,d,u)=>{CV.visible=true;const s=lerp(-8,-3,u),dd=-.11*ez(k(t,35.3,36.6));WSET(WS,...CP(s,0,0).filter((_,i)=>i!==1),s/Rc,dd,s/.5,[pop(t,37.36,.3),pop(t,39.84,.3)]);
  const b=ez(k(t,36.5,37.6));CAM(CP(s+lerp(6.6,4.8,b),lerp(-.4,.1,b),lerp(1.9,1.5,b)),CP(s,.05,.85),lerp(44,46,b),{blur:14,foc:lerp(6.6,4.8,b)});}],
[41.92,(t,d,u)=>{CV.visible=true;const sf=q=>-40+16*(q-41.92);TRC(sf(t),2);steamC(t,sf);CV.hi.forEach(m=>{m.visible=t<44.5;m.geometry.setDrawRange(0,m.n);});
  const a=ez(u);CAM(CP(sf(t)+lerp(9,4,a),lerp(18,9,a),lerp(26,7,a)),CP(sf(t)-2,0,1.6),lerp(48,44,a),{blur:lerp(4,10,a),foc:lerp(32,14,a)});}],
[47.6,(t,d,u)=>{const z=lerp(300,307,u),dd=.11*Math.exp(-2.2*Math.max(0,t-48.3))*Math.cos(3.2*Math.max(0,t-48.3));WSET(WS,0,z,0,dd,z/.52,[1,1]);
  CAM([lerp(.4,.2,u),1.0,z+3.3],[0,.9,z],44,{blur:16,foc:3.3});}],
[50.43,(t,d,u)=>{const f=q=>900+30*(q-50.43),z=f(t),amp=.17*ez(k(t,53.3,56.1));TRW(z,amp,t);steam(0,t,f,0,{s:.9});if(amp>.08)sparks(t,[[.72,.5,z+2.5],[-.72,.5,z-1.2]],-14);
  const a=ez(u);CAM([lerp(-4.4,-3.6,a),lerp(1.4,1.0,a),z+lerp(9,6.5,a)],[-.2,1.7,z],46,{blur:12,foc:7});SHK=.006+amp*.05;}],
[56.16,(t,d,u)=>{const f=q=>1068+34*(q-56.16),z=f(t),amp=.2+.06*k(t,56.2,57.7);TRW(z,amp,t,2.9);steam(0,t,f,0,{s:.9});sparks(t,[[.72,.5,z+2.5],[-.72,.5,z-1.2],[.72,.5,z-12]],-16);
  const h=k(t,57.7,59.9);CAM([lerp(-2.6,-9,h),lerp(.75,7.5,ez(h)),z+lerp(4.2,10,h)],[0,lerp(1.2,1,h),z-lerp(0,6,h)],lerp(48,44,h),{blur:lerp(14,8,h),foc:lerp(4.9,14,h)});SHK=.02+.03*(1-h);}],
[59.92,(t,d,u)=>{EVE=1;const f=q=>1300+15*(q-59.92),z=f(t);train(A,z);steam(0,t,f,0,{rate:7});
  const a=ez(u);CAM([lerp(3.7,3.5,a),1.1,z+lerp(-1,-6,a)],[.3,.85,z+lerp(-1.5,-7,a)],44,{blur:15,foc:3.2});}],
[63.2,(t,d,u)=>{EVE=1;TB.visible=true;const r=k(t,65.9,67.6),zc=lerp(-.55,.5,r*r),sw=.05*Math.exp(-3*r)*Math.sin(r*14);TB.cup.position.set(sw,rulerY(zc)+.06,zc);TB.cup.rotation.set(zc/.062,0,sw*.6);
  MX(t,-5.05,31,[[63,'point',{eyes:'happy',smile:1,mouthS:'D',mouth:.6,turn:.4}],[65.9,'down',{eyes:'open',look:[.4,-.4],turn:.4}],[67.1,'cheer',{eyes:'happy',mouth:1,smile:1,mouthS:'D'}]],{y:1.1});
  const a=ez(u);CAM([lerp(-2.3,-2.7,a),lerp(2.35,2.25,a),lerp(29.3,29.8,a)],[-4.6,2.15,31.2],lerp(50,46,a),{blur:13,foc:lerp(2.9,2.4,a)});}],
[67.76,(t,d,u)=>{EVE=1;CV.visible=true;const sf=q=>-50+14*(q-67.76);TRC(sf(t),2);steamC(t,sf,{rate:7});
  MX(t,...CP(-6,-7.5,0).filter((_,i)=>i!==1),[[67,'wave',{wave:1,eyes:'happy',smile:1,mouthS:'D',mouth:.7,turn:.4}],[71.2,'shrug',{eyes:'smug',smirk:1,turn:.4}]]);
  const a=ez(u);CAM(CP(lerp(-2.5,-1.5,a),lerp(-12,-12.8,a),lerp(1.6,2.2,a)),CP(lerp(-6,-5.4,a),lerp(-6.5,-5.6,a),1.4),lerp(44,48,a),{blur:lerp(13,10,a),foc:lerp(5.5,7,a)});}],
];
let EVE=0;const CUTS=SH.map(s=>s[0]).slice(1);
// ===== captions
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:]["]?$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/Zero|crash|mistake|cones|wrong|solid|farther|climb|outward|thick|thin|bigger|itself|middle|catch|wobbling|Faster|Harder|hunting|slant|cups|steering|secretly/;
const ui=document.getElementById('ui');const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:88px;-webkit-text-stroke:13px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;capEl.style.top=CAPY(t)+'%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const CAPY=t=>(t>13.84&&t<17.55)||(t>33.92&&t<41.92)||(t>47.6&&t<50.43)?28:70;
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('ONE SOLID AXLE',50,15,92,23.9,27.4,1);label('HUNTING',50,15,110,58.84,59.85,1);
function update(t){
  for(const g of ALL){g.visible=false;g.rotation.y=0;}for(const p of Object.values(P))p.g.visible=false;MAX.g.visible=false;CV.visible=false;TB.visible=false;WS.visible=false;FW.visible=false;EX.forEach(e=>{e.g.visible=false;e.g.position.y=0;});SHP.forEach(g=>g.visible=false);YARD.visible=false;FL_hide();for(const a of[STM[0],STM[1],DST,SPK])a.forEach(s=>s.visible=false);SC.rotation.x=0;CV.hi.forEach(m=>m.visible=false);
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=i+1<SH.length?SH[i+1][0]:FIN;EVE=0;SHK=0;DOORS.visible=false;
  SH[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();SH[i][1](t,t-a,cl((t-a)/(b-a)));
  mood(EVE?'eve':'day');scene.fog.far=420;
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK;camera.position.y+=Math.cos(t*83)*SHK;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){const z=j%3===2;if(z)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();world();const far=camera.position.x<-1000;TILES.forEach(T=>T.g.visible=!far);STNS.forEach(s=>s.g.visible=!far&&Math.abs(s.n*TL+40-camera.position.z)<420);
  const d=new THREE.Vector3();camera.getWorldDirection(d);const tx=camera.position.x+d.x*10,tz=camera.position.z+d.z*10;const sd=EVE?[-24,15,-30]:[-24,34,22];const big=camera.position.y>15?90:24;const sc=sun.shadow.camera;if(sc.right!==big){sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.far=big>30?300:130;sc.updateProjectionMatrix();}const mq=big>30?2.5:1;sun.position.set(tx+sd[0]*mq,sd[1]*mq,tz+sd[2]*mq);sun.target.position.set(tx,0,tz);
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
}
const FL_hide=()=>{};
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[0,'whistle'],[18.24,'pop'],[31.7,'thud'],[37.36,'ding'],[39.84,'ding'],[53.3,'thud'],[56.16,'thud'],[57.09,'thud'],[67.1,'ding'],[67.15,'sparkle']];
window.PURE=1;
window.STAT=()=>renderer.info.render;window.ready=true;
