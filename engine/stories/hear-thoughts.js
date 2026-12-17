// ===== WHAT IF YOU COULD HEAR EVERYONE'S THOUGHTS? (part 1, Dec 17). Made-up "What if", second-person hero (Jay = "you").
// City set (neon night, rain) + cast + a hand-built bus interior. Thought bubbles are DOM cards pinned to heads. Build: bash work/mind/build.sh
const ui=document.getElementById('ui');
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
const S=useSet('city');const MOOD0={...S.info.mood,si:1.25,h:2.3,tint:[1.06,1.02,1.08],css:'saturate(1.25) contrast(1.06) brightness(1.22)'};
const SK=.15;
// ----- cast
CAST.friend={...CAST.jay,title:'Max',skin:0x8a5a3a,hair:{...CAST.jay.hair,c:0x1a1410},top:{...CAST.jay.top,c:0x2a9a5a}};
CAST.stranger={...CAST.sam,title:'The Stranger',skin:0xd8b8a0,hair:{...CAST.sam.hair,c:0x111114},top:{...CAST.sam.top,c:0x1c1c24},bot:{...CAST.sam.bot,c:0x141418},acc:[]};
const YOU=mkChar('jay'),BUSMAN=mkChar('grumble'),BAR=mkChar('marco'),FR=mkChar('friend'),TEA=mkChar('harper'),STR=mkChar('stranger');
const EXN=['hank','rose','kim','bruno','val','lily'],EX=EXN.map(n=>mkChar(n));
const PAS=['rose','hank','kim'].map(n=>mkChar(n));
const ALLC=[YOU,BUSMAN,BAR,FR,TEA,STR,...EX,...PAS];
// ----- the bus on the street
const BUS=prop('bus',{lights:1});scene.add(BUS);BUS.rotation.y=PI/2;const BZ=4.6,BSTOP=24;
const busX=t=>t<12?lerp(-70,BSTOP,1-Math.pow(1-cl(t/12),2)):t<14.5?BSTOP:BSTOP+Math.pow(Math.max(0,t-14.5),2)*2.2;
// ----- bus interior (built far away; its window band glows with neon street colours)
const IN=G(scene,[0,0,-600]);const INX=0,INZ=-600;{const b=new Bld(),fl=GL(0x3a3e48,.6,.1),wall=GL(0xe8e0cc,.5,.05),seat=GL(0x2a5ab0,.45,.05),pole=GL(0xf2c030,.25,.6),dk=LM(0x22222a);
 b.box(12,.1,3,fl,[0,0,0]);b.box(12,.1,3,wall,[0,2.5,0]);b.box(12,1.0,.1,wall,[0,.5,-1.5]);b.box(12,.35,.1,wall,[0,2.3,-1.5]);b.box(12,2.5,.1,wall,[0,1.25,1.6]);
 for(let i=0;i<5;i++){const x=-4.5+i*2.2;for(const z of[-1.0,-.45]){b.box(.5,.45,.5,seat,[x,.45,z]);b.box(.12,.7,.5,seat,[x-.25,.95,z]);}b.cyl(.03,.03,2.4,pole,[x+.6,1.25,.15]);b.box(.1,1.1,.08,dk,[x+1.1,1.55,-1.52]);}
 b.cyl(.03,.03,12,pole,[0,2.15,.15],[0,0,PI/2]);b.done(IN,INK1);
 const wc=document.createElement('canvas');wc.width=1024;wc.height=128;const x=wc.getContext('2d');const gr=x.createLinearGradient(0,0,1024,0);gr.addColorStop(0,'#ff2e88');gr.addColorStop(.35,'#21e6ff');gr.addColorStop(.7,'#ffb84d');gr.addColorStop(1,'#ff2e88');x.fillStyle=gr;x.fillRect(0,0,1024,128);
 for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,255,${.2+.5*rnd()})`;x.beginPath();x.arc(rnd()*1024,rnd()*128,R(4,22),0,7);x.fill();}
 const wt=new THREE.CanvasTexture(wc);wt.wrapS=THREE.RepeatWrapping;wt.colorSpace=THREE.SRGBColorSpace;IN.win=new THREE.Mesh(new THREE.PlaneGeometry(12,1.3),new THREE.MeshBasicMaterial({map:wt,fog:false}));IN.win.position.set(0,1.65,-1.52);IN.add(IN.win);IN.wt=wt;
 const lamp=new THREE.PointLight(0xfff0d8,6,12,1.4);lamp.position.set(0,2.2,.2);IN.add(lamp);}
IN.visible=false;
// ----- a BANK sign across the street (north side)
const BANK=G(scene);{const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d');x.fillStyle='#0d1830';x.fillRect(0,0,512,160);x.strokeStyle='#ffd24a';x.lineWidth=10;x.strokeRect(8,8,496,144);x.fillStyle='#ffe58a';x.font='900 104px Mont';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ffb020';x.shadowBlur=24;x.fillText('BANK',256,84);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.06),new THREE.MeshBasicMaterial({map:t,fog:true}));BANK.add(m);BANK.position.set(25,3.7,-10.95);
 const b=new Bld();b.box(3.6,1.2,.12,GL(0x2a2a34,.4,.5),[0,0,-.08]);b.done(BANK,INK1);}
const SP=[25,SK,-9.6];   // stranger's spot under the bank sign
// ----- thought bubbles (DOM, pinned to heads or world points)
const st=document.createElement('style');st.textContent=`.bub{position:absolute;font-family:Mont;font-weight:900;color:#15100c;background:#fff;border:7px solid #15100c;border-radius:56px;padding:22px 34px;white-space:nowrap;line-height:1.05;transform:translate(-50%,-100%);box-shadow:0 10px 0 rgba(0,0,0,.25);will-change:transform,filter,opacity}
.bub i{position:absolute;background:#fff;border:6px solid #15100c;border-radius:50%}.bub i.a{width:30px;height:30px;left:46%;bottom:-38px}.bub i.b{width:16px;height:16px;left:42%;bottom:-62px}
.bub.red{background:#ff2e4a;color:#fff;border-color:#15100c}.bub.red i{background:#ff2e4a}`;document.head.appendChild(st);
const BUBS=[];function bub(txt,size=46,o={}){const e=document.createElement('div');e.className='bub'+(o.red?' red':'');e.innerHTML=txt+'<i class="a"></i><i class="b"></i>';e.style.fontSize=size+'px';e.style.display='none';ui.appendChild(e);const B={e,txt,o};BUBS.push(B);return B;}
const V3=new THREE.Vector3();
function showB(B,p,t,a,b,o={}){if(t<a||t>b)return;V3.set(p[0],p[1],p[2]).project(camera);if(V3.z>1)return;const x=(V3.x+1)/2*1080,y=(1-V3.y)/2*1920;const s=pop(t,a,.25)*cl((b-t)/.15);
 B.e.style.display=s>0?'block':'none';B.e.style.left=cl(x,170,910)+'px';B.e.style.top=Math.max(y,220)+'px';const sc=Math.max(s,.001)*(o.sc||1);B.e.style.transform=`translate(-50%,-100%) scale(${sc}) rotate(${o.rot||0}deg)`;B.e.style.filter=o.blur?`blur(${o.blur}px) grayscale(${o.gray||0})`:'none';B.e.style.opacity=o.op??1;}
const headP=(c,dy=.35)=>{c.g.updateMatrixWorld(true);return [c.g.position.x,c.g.position.y+c.d.H+dy,c.g.position.z];};
const B_SEAT=bub('Ugh, not this seat.',54),B_P=[bub('Is my oven on?',40),bub('Smells like wet dog...',40),bub('Five more stops.',40)];
const B_BAR=bub('Who names a kid that?',50),B_FR=bub('Notice the shoes. NOTICE THEM.',46),B_TEA=bub('...I forgot to grade those.',48);
const CROWD_T=['LUNCH?','Rent is due!','Did I lock the door?','I need a nap','Where is my phone?!','Is that a spider?','Ugh, Mondays','Text him back','Pizza tonight?','I hate rain','Am I late?','Bills, bills...','Who was that?','My feet hurt','Call mom','So hungry','Where did I park?','Nice shoes...'];
const CB=CROWD_T.map((s,i)=>bub(s,34+(i%3)*4));
const CBP=CROWD_T.map((s,i)=>{const a=i*2.4+.3,r=2.2+(i%5)*.9;return[19.5+Math.cos(a)*r*1.3,SK+1.9+(i%4)*.6,9.0+Math.sin(a)*r*.35];});
const B_GIRL=bub("Where's my mom?",46),B_V1=bub('The bank vault...',48),B_V2=bub('Code: 4-7-1-9',54),B_V3=bub('Tonight. Midnight.',54),B_V4=bub('I know you can hear me.',58,{red:1}),B_V5=bub("You're not the first one I've found.",48,{red:1});
// ----- red pulse overlay for the nosebleed beat
const RED=document.createElement('div');RED.style.cssText='position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;background:radial-gradient(ellipse at center,rgba(255,0,40,0) 40%,rgba(200,0,30,.65) 100%);opacity:0';ui.appendChild(RED);
const DROP=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),new THREE.MeshBasicMaterial({color:0xc0101c}));scene.add(DROP);DROP.visible=false;
// ----- camera
let SHK=0;
function CAMF(p,l,fov=44,blur=14,up=[0,1,0]){camera.fov=fov;camera.up.set(...up);camera.position.set(...p);camera.lookAt(...l);PU.F.value=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=blur;PU.whip.value.set(0,0);PU.zoom.value=0;camera.updateProjectionMatrix();}
const put=(c,p,ry,act,t,face,o={})=>{c.g.visible=true;c.g.position.set(p[0],p[1],p[2]);c.g.rotation.y=ry;c.face(face,{look:o.look,blink:true});c.set(act,t,o);};
const toward=(c,p,q,act,t,face,o={})=>{c.g.visible=true;c.g.position.set(p[0],p[1],p[2]);faceToward(c,q);c.face(face,{look:o.look||[q[0],q[1]+1.5,q[2]],blink:true});c.set(act,t,o);};
// crowd walkers along the south sidewalk
const walkers=t=>EX.forEach((c,i)=>{const dir=i%2?1:-1,z=8.2+(i%3)*.8,x=14+((i*7.3+dir*t*1.3)%22+22)%22;c.g.visible=true;c.g.position.set(x,SK,z);c.g.rotation.y=dir>0?PI/2:-PI/2;c.face(['neutral','tired','think','confused'][i%4],{blink:true});c.set('walk',t+i,{speed:1.3});});
const YP=[19.5,SK,9.2];   // where you stand in the crowd
// ----- shots
const SHOTS=[
// 1: a normal Tuesday: the bus glides down the wet neon street
[0,(t,d,u)=>{const bx=busX(t+9);BUS.position.set(bx,0,BZ);const a=ss(u);CAMF([bx+lerp(16,12,a),lerp(.9,1.2,a),lerp(1.2,1.8,a)],[bx,1.7,BZ],44,10);}],
// 2: you sit down; the man next to you grumbles
[1.72,(t,d,u)=>{IN.visible=true;const sx=INX-.25;put(BUSMAN,[sx,0,INZ-1.0],PI/2,'sit',t,t<4.4?'neutral':'angry',{seat:.68,look:[sx+1,1.2,INZ-.45]});
  const sit=ss((t-2.2)/1.2);put(YOU,[sx,0,lerp(INZ+.4,INZ-.45,sit)],PI/2,sit<1?'walk':'sit',t,'happy',{seat:.68,speed:.6});
  PAS.forEach((c,i)=>put(c,[INX-2.45-i*2.2,0,INZ-1.0+(i%2)*.55],PI/2,'sit',t,['neutral','tired','think'][i],{seat:.68}));IN.wt.offset.x=-t*.12;
  showB(B_SEAT,headP(BUSMAN),t,4.5,6.43);const a=ss(u);CAMF([INX+lerp(4.6,3.8,a),1.45,INZ+lerp(.7,.6,a)],[sx,1.0,INZ-.7],46,8);}],
// 3: his mouth never moved. nobody is talking.
[6.43,(t,d,u)=>{IN.visible=true;const sx=INX-.25;put(BUSMAN,[sx,0,INZ-1.0],PI/2,'sit',t,'angry',{seat:.68,look:[sx+2,1.2,INZ]});put(YOU,[sx,0,INZ-.45],PI/2,'sit',t,'shocked',{seat:.68,look:[sx,1.2,INZ-1.0]});
  PAS.forEach((c,i)=>put(c,[INX-2.45-i*2.2,0,INZ-1.0+(i%2)*.55],PI/2,'sit',t,['neutral','tired','think'][i],{seat:.68}));IN.wt.offset.x=-t*.12;
  showB(B_SEAT,headP(BUSMAN),t,6.0,7.9);if(t>8.42)B_P.forEach((B,i)=>showB(B,headP(PAS[i]),t,8.5+i*.3,11.4));
  const p=pop(t,6.5,.3);CAMF([INX+lerp(3.0,2.3,p)+(t>8.4?ss((t-8.4)/1.2)*2.4:0),lerp(1.3,1.25,p),INZ+.5],[lerp(sx,sx-1.2,ss((t-8.4)/1.2)),1.1,INZ-.75],lerp(42,46,ss((t-8.4)/1.2)),10);}],
// 4: you're hearing their thoughts (outside: the bus, bubbles drifting up from its windows)
[9.95,(t,d,u)=>{const bx=busX(t);BUS.position.set(bx,0,BZ);const P0=[bx-2,3.6,BZ-1.6],P1=[bx+.6,3.9,BZ-1.6],P2=[bx+3,3.5,BZ-1.6];[P0,P1,P2].forEach((p,i)=>showB(B_P[i],[p[0],p[1]+(t-9.95)*.25,p[2]],t,9.95+i*.25,11.87,{sc:.9}));
  const a=ss(u);CAMF([bx+lerp(6,4,a),lerp(1.4,1.8,a),lerp(-5.5,-4.5,a)],[bx,3.2,BZ],48,10);}],
// 5: at first, it's hilarious (you laugh at the stop as the bus leaves)
[11.87,(t,d,u)=>{BUS.position.set(busX(t),0,BZ);toward(YOU,[34,SK,8.6],[30,1,4],'cheer',t,'laugh',{intensity:.8});const a=ss(u);CAMF([lerp(32.6,33.2,a),1.6,lerp(6.0,6.4,a)],[34,1.3,8.6],46,14);}],
// 6: the barista thinks your name is weird
[14.03,(t,d,u)=>{const bp=[18,SK,-10.3];toward(BAR,bp,[18,SK,-8.4],'talk',t,'smug',{});toward(YOU,[18,SK,-8.4],bp,'idle',t,t<15.3?'happy':'confused',{});showB(B_BAR,headP(BAR),t,14.3,16.19);
  const a=ss(u);CAMF([lerp(20.6,20.0,a),1.6,lerp(-4.6,-5.2,a)],[18.3,1.55,-9.4],44,14);}],
// 7: your best friend is praying you notice his new shoes
[16.19,(t,d,u)=>{const fp=[11.4,SK,-9.2];toward(FR,fp,[13,SK,-8.6],t<17.2?'idle':'point',t,'happy',{side:'R',target:[fp[0],0,fp[2]]});toward(YOU,[13,SK,-8.6],fp,'idle',t,'think',{});showB(B_FR,headP(FR),t,16.5,19.32);
  const a=ss(u),f=ss((t-17)/1.6);CAMF([lerp(13.4,13.0,a),lerp(1.6,.8,f),lerp(-4.4,-5.4,a)],[lerp(12.2,11.4,f),lerp(1.4,.3,f),-9.0],44,12);}],
// 8: your teacher forgot to grade your test
[19.32,(t,d,u)=>{const tp=[22,SK,-9.6];toward(TEA,tp,[23.4,SK,-8.6],'talk',t,t<20.4?'smug':'confused',{});toward(YOU,[23.4,SK,-8.6],tp,'idle',t,'confused',{});showB(B_TEA,headP(TEA),t,19.7,21.83);
  const a=ss(u);CAMF([lerp(23.4,23.0,a),1.55,lerp(-4.4,-4.8,a)],[22.6,1.45,-9.2],44,14);}],
// 9: then you step outside (into the crowd)
[21.83,(t,d,u)=>{walkers(t);const yx=lerp(23.5,YP[0],ss((t-21.9)/1.8));toward(YOU,[yx,SK,YP[2]],[YP[0]-4,SK,YP[2]],t<23.6?'walk':'idle',t,'neutral',{speed:1.2});
  const a=ss(u);CAMF([lerp(26,23,a),lerp(4,2.2,a),lerp(2,3.5,a)],[yx,1.4,YP[2]],46,10);}],
// 10: a thousand thoughts hit at once: like a stadium screaming inside your skull
[23.88,(t,d,u)=>{walkers(t);toward(YOU,YP,[YP[0],SK,YP[2]-4],'idle',t,t<26.2?'shocked':'scared',{});CB.forEach((B,i)=>showB(B,CBP[i],t,24.0+i*.13,29.29,{sc:1+.15*Math.sin(t*6+i),rot:((i%5)-2)*3}));
  const ang=lerp(-.55,.55,ss(u)),r=lerp(6.5,5.2,ss(u));CAMF([YP[0]+Math.sin(ang)*r,lerp(2.6,1.8,u),YP[2]-Math.cos(ang)*r],[YP[0],1.6,YP[2]],lerp(48,40,u),12);SHK=t>26.2?.004+.01*cl((t-26.2)/3):.002;}],
// 11: your nose starts to bleed
[29.29,(t,d,u)=>{walkers(t);toward(YOU,YP,[YP[0],SK,YP[2]-4],'idle',t,'scared',{look:[YP[0],1.0,YP[2]+3]});YOU.g.updateMatrixWorld(true);const hp=headP(YOU,-YOU.d.H*.0);
  DROP.visible=t>29.8;DROP.position.set(YP[0],hp[1]-.35-.35*(fr((t-29.8)/.9)),YP[2]-.33);RED.style.opacity=(.35+.35*Math.sin(t*9)*.5+.2).toFixed(2);
  const p=pop(t,29.35,.3);CAMF([YP[0],1.55,YP[2]-lerp(3,1.6,p)],[YP[0],1.5,YP[2]],lerp(40,34,p),18);SHK=.014;}],
// 12: but your brain has a trick: the cocktail party effect (thoughts go to fuzz)
[31.1,(t,d,u)=>{walkers(t);toward(YOU,YP,[YP[0],SK,YP[2]-4],'idle',t,t<34.9?'think':'determined',{});const f=ss((t-35.2)/3.5);
  CB.forEach((B,i)=>showB(B,CBP[i],t,31.0,39.6,{blur:f*7,gray:f,op:1-.55*f,sc:1-.15*f}));const a=ss(u);CAMF([lerp(YP[0]+1.5,YP[0]+.8,a),lerp(1.9,1.7,a),YP[2]-lerp(6.5,5.2,a)],[YP[0],1.9,YP[2]],46,10);}],
// 13: so you practice. tune out the crowd. tune in one mind (a lost girl)
[39.6,(t,d,u)=>{walkers(t);EX[5].g.visible=false;const gp=[YP[0]-1.05,SK,YP[2]-.7];toward(EX[5],gp,[gp[0],SK,gp[2]-4],'idle',t,'cry',{});toward(YOU,YP,t<42.4?[YP[0],SK,YP[2]-4]:[gp[0],SK,gp[2]-2],'idle',t,t<41.1?'think':'determined',{});
  CB.forEach((B,i)=>showB(B,CBP[i],t,39.0,42.13,{blur:7,gray:1,op:.45*cl((42.13-t)/1)}));showB(B_GIRL,headP(EX[5]),t,42.4,44.69);
  const a=ss(u);CAMF([lerp(YP[0]+.8,YP[0]+.2,a),1.75,YP[2]-lerp(6.2,5.2,a)],[YP[0]-.5,1.45,YP[2]-.3],46,12);}],
// 14: that's when you hear him: a man across the street, the bank vault, a code, a time
[44.69,(t,d,u)=>{const yp=[26.6,SK,8.6];toward(YOU,yp,SP,'idle',t,'confused',{});toward(STR,SP,[SP[0]+3,SK,SP[2]+2],'idle',t,'think',{look:[SP[0]-4,4,SP[2]]});BUS.position.set(-200,0,0);
  showB(B_V1,headP(STR),t,46.5,49.4);showB(B_V2,headP(STR),t,49.6,51.0);showB(B_V3,headP(STR),t,51.0,53.98);
  const a=ss(u);CAMF([lerp(yp[0]+1.9,yp[0]+1.3,a),1.75,lerp(yp[2]-1.4,yp[2]-2.0,a)],[lerp(SP[0]+1,SP[0],a),lerp(2.2,2.4,a),SP[2]],lerp(42,26,a),6);}],
// 15: you freeze. then his eyes snap straight to yours
[53.98,(t,d,u)=>{const yp=[26.6,SK,8.6];const snap=t>55.6;toward(STR,SP,snap?yp:[SP[0]+3,SK,SP[2]+2],'idle',t,snap?'neutral':'think',{look:snap?[yp[0],1.6,yp[2]]:[SP[0]-4,4,SP[2]]});
  const p=pop(t,55.6,.22);CAMF([SP[0]+.25,1.7,SP[2]+lerp(4.2,2.2,p)],[SP[0],1.62,SP[2]],lerp(40,30,p),16);SHK=t>55.6&&t<55.9?.02:0;}],
// 16: a new thought fills your head, loud and clear: "I know you can hear me."
[57.79,(t,d,u)=>{const yp=[26.6,SK,8.6];toward(YOU,yp,SP,'idle',t,'scared',{});toward(STR,SP,yp,'idle',t,'neutral',{look:[yp[0],1.6,yp[2]]});showB(B_V4,[yp[0],SK+YOU.d.H+.5,yp[2]],t,61.2,63.29,{sc:1.05});
  const a=ss(u);CAMF([yp[0]-.4,1.55,yp[2]-lerp(3.6,2.0,a)],[yp[0],1.5,yp[2]],lerp(42,34,a),16);RED.style.opacity=t>61.2?'.35':'0';}],
// 17: he smiles: "You're not the first one I've found."
[63.29,(t,d,u)=>{const yp=[26.6,SK,8.6];toward(STR,SP,yp,'idle',t,'smug',{look:[yp[0],1.6,yp[2]]});showB(B_V5,headP(STR),t,64.4,66.59);const a=ss(u);CAMF([SP[0]-.3,1.65,SP[2]+lerp(1.9,2.6,a)],[SP[0],1.62,SP[2]],34,18);}],
// 18: so what would you do? run, or follow him?
[66.59,(t,d,u)=>{const yp=[26.6,SK,8.6];toward(YOU,yp,SP,'idle',t,'scared',{});toward(STR,SP,yp,'idle',t,'smug',{look:[yp[0],1.6,yp[2]]});const a=ss(u);CAMF([lerp(yp[0]+1.4,yp[0]+1.0,a),1.75,lerp(yp[2]-1.6,yp[2]-2.4,a)],[SP[0],lerp(2.0,1.8,a),SP[2]],lerp(30,20,a),6);}],
];
const FIN=71.7,CUTS=SHOTS.map(s=>s[0]).slice(1);
// ----- captions
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:"]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/thoughts|hilarious|thousand|bleed|cocktail|fuzz|vault|Midnight|hear|first|part/i;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:80%;font-size:76px;-webkit-text-stroke:12px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(t>=71.3)c=PHR[PHR.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;
 capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label('COCKTAIL PARTY EFFECT',50,14,58,31.9,39.5,1);label('PART 2?',50,34,96,68.2,71.7,1);
function update(t){
  for(const c of ALLC)c.g.visible=false;IN.visible=false;DROP.visible=false;BUBS.forEach(B=>B.e.style.display='none');RED.style.opacity='0';SHK=0;BUS.position.set(-200,0,0);
  let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0])i++;const a=SHOTS[i][0],b=i+1<SHOTS.length?SHOTS[i+1][0]:FIN;
  look(MOOD0);
  SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));camera.updateMatrixWorld();BUBS.forEach(B=>B.e.style.display='none');SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK*4;camera.position.y+=Math.cos(t*83)*SHK*4;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();
  setTick(t,false);if(IN.visible&&CURSET.wx)CURSET.wx.visible=false;
  // re-place bubbles after the whip so they sit on the final camera
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*cl((o.b-t)/.12);o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
  const fd=document.getElementById('fade');if(fd)fd.style.opacity=0;
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[4.5,'pop'],[8.5,'pop'],[8.8,'pop'],[9.1,'pop'],[14.3,'pop'],[16.5,'pop'],[19.7,'pop'],...[24.0,24.4,24.8,25.2,25.6,26.0,26.4,26.8].map(x=>[x,'pop']),[29.35,'thud'],[35.2,'sparkle'],[42.4,'ding'],[46.5,'pop'],[49.6,'pop'],[51.0,'pop'],[55.6,'thud'],[61.2,'thud'],[64.4,'pop']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
