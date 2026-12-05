// =================== LOTTERY 14 TIMES: sets ===================
const KIT=makeKit({FLAT,THREE,scene,G,add,box,cyl,sph,M,BM,ctex,rnd,glow,TEX,speck,textPlane});
const SETS={ro:KIT.set(KIT.presets.town),au:KIT.set(KIT.presets.market),va:KIT.set(KIT.presets.farm)};
let SET=SETS.ro;const useSet=n=>{for(const k in SETS)SETS[k].visible=k===n;SET=SETS[n];};
const dust=G(scene);for(let i=0;i<30;i++){const d=glow(dust,0xfff3d0,.05+rnd()*.07,[0,0,0],false);d.material.opacity=.25+rnd()*.3;d.u=[rnd(),rnd(),rnd(),rnd()];}
// palette: lottery red, gold, money green
const RED=0xd62828,GOLD=0xf2b61c,GRN=0x2e9d5b;
// ---------- the key prop: lottery tickets (single, bundles, piles)
const tkT=ctex(256,384,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#d62828';x.fillRect(0,0,w,70);x.fillStyle='#f2b61c';x.fillRect(0,70,w,10);
  x.fillStyle='#fff';x.font='bold 46px Mont';x.textAlign='center';x.fillText('LOTTO',w/2,52);x.font='bold 26px Mont';
  for(let r=0;r<7;r++)for(let q=0;q<5;q++){const n=r*5+q+1,cx=36+q*46,cy=118+r*38;x.fillStyle='#c9302c';x.fillText(n,cx,cy+9);if((n*7)%11<2){x.strokeStyle='#1c1c1c';x.lineWidth=4;x.beginPath();x.arc(cx,cy,17,0,7);x.stroke();}}});
const tkT2=tkT.clone();tkT2.wrapS=tkT2.wrapT=THREE.RepeatWrapping;tkT2.repeat.set(-1,-1);tkT2.offset.set(1,1);tkT2.needsUpdate=true;const tkM=new THREE.MeshBasicMaterial({map:tkT}),tkM2=new THREE.MeshBasicMaterial({map:tkT2}),tkB=TBM(0xfffaf0);
function ticket(P,s=1,p=[0,0,0]){const g=G(P,p);const m=box(g,.3*s,.45*s,.012,[tkB,tkB,tkB,tkB,tkM,tkM2]);return g;}
const bdT=ctex(128,128,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='rgba(120,100,80,.35)';for(let i=4;i<h;i+=7)x.fillRect(0,i,w,2);x.fillStyle='#d62828';x.fillRect(w*.42,0,w*.16,h);});
const bdM=new THREE.MeshBasicMaterial({map:bdT}),bdTop=new THREE.MeshBasicMaterial({map:tkT});
function bundle(P,p=[0,0,0],s=1){const g=G(P,p);box(g,.32*s,.18*s,.46*s,[bdM,bdM,bdTop,bdM,bdM,bdM],[0,.09*s,0]);return g;}
function pile(P,rows,s=1){const g=G(P);g.items=[];for(let r=0;r<rows;r++){const n=rows-r;for(let i=0;i<n;i++)for(let j=0;j<Math.max(1,n-1);j++){const b=bundle(g,[(i-(n-1)/2)*.36*s+(rnd()-.5)*.04,r*.185*s,(j-(Math.max(1,n-1)-1)/2)*.5*s],s);b.rotation.y=(rnd()-.5)*.25;g.items.push(b);}}g.show=f=>{const n=Math.round(g.items.length*cl(f));g.items.forEach((b,i)=>b.visible=i<n);};return g;}
// ---------- coins (the jackpot) and bills
const coinM=TBM(GOLD);
function coins(P,n){const g=G(P);g.items=[];for(let i=0;i<n;i++){const r=Math.sqrt(i/n)*1.1,a=i*2.4,h=Math.max(0,.9*(1-r/1.1))*rnd();const c=cyl(g,.09,.03,coinM,[Math.cos(a)*r,.015+h,Math.sin(a)*r*.7],1);c.rotation.set((rnd()-.5)*.8,0,(rnd()-.5)*.8);g.items.push(c);}g.show=f=>{const k2=Math.round(n*cl(f));g.items.forEach((c,i)=>c.visible=i<k2);};return g;}
const billT=ctex(128,64,(x,w,h)=>{x.fillStyle='#7cc47f';x.fillRect(0,0,w,h);x.strokeStyle='#2e7d32';x.lineWidth=5;x.strokeRect(5,5,w-10,h-10);x.fillStyle='#2e7d32';x.font='bold 40px Mont';x.textAlign='center';x.fillText('$',w/2,h/2+14);});
const bills=G(scene);for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.PlaneGeometry(.34,.17),new THREE.MeshBasicMaterial({map:billT,side:THREE.DoubleSide}));b.u=[rnd(),rnd(),rnd()];bills.add(b);}
function flyBills(t,a,cx,cy,cz,spread=1.4){bills.visible=t>=a;const u=t-a;bills.children.forEach((b,i)=>{const q=b.u,ang=q[0]*6.28,v=1.4+q[1]*1.4;b.position.set(cx+Math.cos(ang)*v*u*spread*.6,cy+(2.2+q[2]*1.5)*u-1.6*u*u,cz+Math.sin(ang)*.3*u);b.rotation.set(u*5*q[1],u*4*q[2],u*3);});}
// ---------- jackpot screen (in-world number that counts up)
function board(P){const g=G(P),c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
  cyl(g,.07,2.2,TBM(0x3a3f46),[-.9,1.1,0]);cyl(g,.07,2.2,TBM(0x3a3f46),[.9,1.1,0]);box(g,2.3,1.25,.16,TBM(RED),[0,2.6,0]);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(2.05,1.02),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));scr.position.set(0,2.6,.085);g.add(scr);
  let last='';g.set=(v,top='JACKPOT')=>{const s=top+'|'+v;if(s===last)return;last=s;x.fillStyle='#14100c';x.fillRect(0,0,512,256);x.fillStyle='#f2b61c';x.font='900 52px Mont';x.textAlign='center';x.fillText(top,256,72);
    x.fillStyle='#fff3c4';x.font='900 '+(v.length>9?72:92)+'px Mont';x.fillText(v,256,182);x.strokeStyle='#f2b61c';x.lineWidth=6;x.strokeRect(10,10,492,236);tx.needsUpdate=true;};g.set('$0');return g;}
const money=v=>'$'+Math.round(v).toLocaleString('en-US');
// ---------- kiosk, desks, computers, printer, ball machine, crates, suitcase, magnifier
function kiosk(P){const g=G(P);box(g,1.9,1.05,.7,TBM(RED),[0,.525,0]);box(g,2.0,.08,.8,TBM(0xfff3e0),[0,1.09,0]);box(g,1.9,.12,.72,TBM(GOLD),[0,.86,.01]);
  for(const x of[-.9,.9])cyl(g,.05,1.4,TBM(0x6b4226),[x,1.8,-.3]);const aw=box(g,2.2,.1,1.1,TBM(0xfff3e0),[0,2.5,-.05]);aw.rotation.x=-.18;for(let i=0;i<5;i++){const st=box(g,.22,.11,1.11,TBM(RED),[-.88+i*.44,2.505,-.05],0);st.rotation.x=-.18;}
  for(let i=0;i<5;i++)ticket(g,.8,[-.7+i*.35,1.32,-.18]).rotation.x=-.2;return g;}
function desk(P,p){const g=G(P,p);box(g,1.3,.08,.7,TBM(0x9b6a3c),[0,.75,0]);for(const x of[-.58,.58])box(g,.08,.75,.6,TBM(0x7a4a22),[x,.375,0]);
  box(g,.55,.4,.06,TBM(0x2a2e35),[0,1.08,-.18]);const s=new THREE.Mesh(new THREE.PlaneGeometry(.47,.32),new THREE.MeshBasicMaterial({color:0x7fd8ff,toneMapped:false}));s.position.set(0,1.08,-.145);g.add(s);g.scr=s;
  box(g,.08,.1,.08,TBM(0x2a2e35),[0,.85,-.2]);box(g,.4,.03,.14,TBM(0xe8e8e8),[0,.8,.12]);return g;}
function printer(P,p){const g=G(P,p);box(g,.9,.55,.7,TBM(0xdfe3e8),[0,.85,0]);box(g,.92,.08,.72,TBM(0x3a3f46),[0,1.15,0]);box(g,.6,.04,.06,TBM(0x1c1c1c),[0,.95,.36]);box(g,.08,.08,.02,TBM(0x3ddc84),[.32,1.02,.36]);
  for(const x of[-.38,.38])box(g,.08,.6,.6,TBM(0x7a4a22),[x,.3,0]);g.fly=[];for(let i=0;i<8;i++)g.fly.push(ticket(g,.7));return g;}
function balls(P,p){const g=G(P,p);cyl(g,.35,.5,TBM(0x3a3f46),[0,.25,0]);cyl(g,.12,.3,TBM(GOLD),[0,.62,0]);const gl=new THREE.Mesh(new THREE.SphereGeometry(.62,32,24),new THREE.MeshStandardMaterial({color:0xdff3ff,transparent:true,opacity:.22,roughness:.05,metalness:.1}));gl.position.y=1.35;g.add(gl);
  g.b=[];const cols=[RED,GOLD,0x1e88e5,GRN,0xff7043,0x8e44ad,0xffffff,RED,GOLD,0x1e88e5,GRN,0xff7043];for(let i=0;i<12;i++){const b=sph(g,.1,TBM(cols[i]),[0,1.35,0]);b.u=[rnd()*6,rnd()*6,rnd()*6];g.b.push(b);}
  g.out=sph(g,.13,TBM(GOLD),[0,0,0]);g.upd=(t,mix=1,outT=-1)=>{g.b.forEach((b,i)=>{const q=b.u,r=.42*mix;b.position.set(Math.sin(t*5.1+q[0])*r,1.35+Math.sin(t*6.3+q[1])*r,Math.cos(t*4.7+q[2])*r);});
    g.out.visible=outT>=0;if(outT>=0){const u=cl(outT/.5);g.out.position.set(.75*u,1.35+.4*Math.sin(u*PI)-.9*u*u,.3*u);}};return g;}
function suitcase(P){const g=G(P);box(g,.5,.36,.16,TBM(0x8a4b2a),[0,-.2,0]);box(g,.5,.04,.17,TBM(GOLD),[0,-.2,0],0);const h=new THREE.Mesh(new THREE.TorusGeometry(.07,.018,8,14,PI),TBM(0x3a2414));h.position.y=-.02;g.add(h);return g;}
function magnifier(P){const g=G(P);const r=new THREE.Mesh(new THREE.TorusGeometry(.13,.022,10,24),TBM(0x1c1c1c));r.position.set(0,-.25,0);g.add(r);const gl=new THREE.Mesh(new THREE.CircleGeometry(.12,24),new THREE.MeshBasicMaterial({color:0xcfeeff,transparent:true,opacity:.35}));gl.position.copy(r.position);g.add(gl);cyl(g,.022,.2,TBM(0x6b4226),[0,-.04,0]);return g;}
function sign(P,txt){const g=G(P);const c=ctex(256,160,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#d62828';x.fillRect(0,0,w,34);x.fillStyle='#1c1c1c';x.font='900 40px Mont';x.textAlign='center';x.fillText(txt[0],w/2,88);x.fillText(txt[1],w/2,134);});
  box(g,.75,.47,.02,[tkB,tkB,tkB,tkB,new THREE.MeshBasicMaterial({map:c}),tkB]);return g;}

// =================== characters (same outfit in every shot) ===================
const hero=man({shirt:GRN,belt:0x6b4226,glasses:1,tie:GOLD,hair:0x3a2414,pants:0x2b3346,shoes:0x6b3a1e});
const clerk=man({shirt:RED,belt:0x3a2414,hat:'straw',hatC:0xe8d9a0,must:1,pants:0x3d4a66});
const f1=man({shirt:0x1e88e5,hair:0x1a1a1a,pants:0x4a4a52}),f2=man({shirt:0x8e44ad,hat:'bun',hatC:0x5a3a1a,pants:0x3d4a66}),
      f3=man({shirt:0xf39c12,hat:'cap',hatC:0x1e63c9,pants:0x2b3346}),f4=man({shirt:0x16a085,hair:0xb5651d,pants:0x4a3a2a});
const agA=man({shirt:0x2a2f38,pants:0x2a2f38,glasses:1,tie:0x111111,hair:0x111111,shoes:0x111111}),agB=man({shirt:0x2a2f38,pants:0x2a2f38,tie:0x111111,hat:'cap',hatC:0x111111,shoes:0x111111});
const people=[hero,clerk,f1,f2,f3,f4,agA,agB];
// held props
const hTk=ticket(hero.B.hR,1.1,[0,-.12,.1]),hFan=G(hero.B.hL);for(let i=0;i<8;i++){const t2=ticket(hFan,1,[0,-.12,.08]);t2.rotation.z=(i-3.5)*.16;t2.position.x=(i-3.5)*.02;t2.position.z=.08+i*.004;}
const hBun=bundle(hero.B.hR,[0,-.18,.12],1.2);const hCase=suitcase(hero.B.hL);const hWin=ticket(hero.B.hR,1.2,[0,-.14,.1]);const winGlow=glow(hWin,0xfff0a0,1.4,[0,0,.05],false);
const f1Tk=ticket(f1.B.hR,1,[0,-.12,.1]),f2Tk=ticket(f2.B.hL,1,[0,-.12,.1]);const f3Crate=KIT.prop.crate(f3.B.hR,{s:.45}),f4Crate=KIT.prop.crate(f4.B.hL,{s:.45});
const mag=magnifier(agA.B.hR);const rule=sign(clerk.B.hR,['NEW','RULES']);rule.rotation.z=PI;rule.position.set(0,.25,.06);
const heldAll=[hTk,hFan,hBun,hCase,hWin,f1Tk,f2Tk,f3Crate,f4Crate,mag,rule];
// story props
const BIG=pile(scene,7),MID=pile(scene,4),KI=kiosk(scene),BD=board(scene),COIN=coins(scene,120),BALL=balls(scene,[0,0,0]),PR=printer(scene,[0,0,0]);
const DESKS=[];for(let i=0;i<6;i++)DESKS.push(desk(scene,[0,0,0]));
const WH=G(scene);box(WH,18,5,.3,M(0xb9884c,{map:KIT.tex.plank}),[0,2.5,-4.2]);for(let i=0;i<7;i++)box(WH,.3,5,.3,M(0x7a4a22),[-8+i*2.67,2.5,-4]);
for(let i=0;i<10;i++){const c=KIT.prop.crate(WH,{s:.55+rnd()*.2});c.position.set(-7+i*1.55+(rnd()-.5)*.4,0,-3.4+(rnd()-.5)*.4);c.rotation.y=rnd()*.6;}
for(let i=0;i<5;i++){const c=KIT.prop.crate(WH,{s:.5});c.position.set(-6.2+i*3.1,.6,-3.5);}
const sparks=G(scene);for(let i=0;i<10;i++){const s=glow(sparks,0xfff2a8,.25,[0,0,0]);s.u=[rnd(),rnd()];}
const crates2=[];for(let i=0;i<3;i++){const c=KIT.prop.crate(scene,{s:.5});crates2.push(c);}
const props=[BIG,MID,KI,BD,COIN,BALL,PR,...DESKS,WH,sparks,bills,...crates2];

// =================== UI ===================
const ui=document.getElementById('ui'),fade=document.getElementById('fade');
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:62%;font-size:108px;';ui.appendChild(capEl);
const KEYW=new Set(['seven','million.','crazy.','plan.','ten','math','first','bigger.','smaller','growing.','three','money.','australia','twelve','sixteen','thirty','1992,','twenty-seven','million','combinations.','investors.','pile.','fbi','cia','guilty.','rules,','again.','every']);
function caption(t){let cur=null;for(let i=0;i<words.length;i++){const w=words[i],n=words[i+1],end=n&&n.s-w.e<.3?n.s:w.e+.22;if(t>=w.s-.02&&t<end){cur=w;break;}}
  if(!cur){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=cur.w;capEl.style.color=KEYW.has(cur.w.toLowerCase())?'#ffd91a':'#fff';
  capEl.style.top=CAPY+'%';const s=.86+.14*pop(t,cur.s-.02,.1);capEl.style.transform=`translate(-50%,-50%) scale(${s})`;}
const L=[];function label(txt,x,y,size,a,b,col='#222',rot=-3){const e=document.createElement('div');e.className='lb';e.textContent=txt;const c=col==='red'?'#d62828':col==='green'?'#178a48':'#1c1c1c';e.style.cssText+=`left:${x}%;top:${y}%;font-size:${Math.round(size*.6)}px;color:${c};`;
  if(col==='badge'||col==='gbadge')e.style.cssText+=`background:${col==='badge'?'#e53935':'#1faa59'};color:#fff;border-top:none;border:8px solid #141414;border-radius:26px;padding:14px 34px 18px;`;
  if(col==='ha')e.style.cssText+='background:none;border:none;box-shadow:none;color:#ffd91a;-webkit-text-stroke:14px #141414;paint-order:stroke fill;font-family:Anton;letter-spacing:2px;padding:30px;';
  ui.appendChild(e);const o={e,a,b,rot:rot||-3};L.push(o);return o;}
function labels(t){for(const o of L){const s=pop(t,o.a,.25)*(1-k(t,o.b-.12,o.b));o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(${o.rot+(o.wob?4*Math.sin(t*9+o.a):0)}deg)`;}}

// =================== timeline (all from word timings) ===================
const FIN=words[words.length-1].e+.9,FOV=44;
function cam(a,b=a,x=0,t=0,dr=.04,sh=0){const c=a.map((v,i)=>lerp(v,b[i],x));camera.position.set(c[0]+Math.sin(t*.7)*dr+sh*Math.sin(t*71),c[1]+Math.cos(t*.55)*dr*.7+sh*Math.cos(t*83),c[2]);camera.lookAt(c[3]+sh*.6*Math.sin(t*67),c[4],c[5]);}
const hit=(t,a,d=.35)=>t<a?0:.07*Math.exp(-(t-a)/d*4);
const idle=(t,p=0)=>.012*Math.sin(t*3+p);
const S={},T={};const P=s=>ph(s)-.06;
const SH=[['he tried'],['not one'],['not a hundred'],['all seven'],['it sounded'],['but he'],['he had'],['he grew'],['earning ten'],['everyone else'],['he did the'],['with four'],['he bought'],['and they hit'],['then he spotted'],['you see'],['the cost of every'],['but when nobody'],['it keeps'],['once'],['buying them'],['so he moved'],['did exactly'],['he won'],['then again'],['twelve'],['in a warehouse'],['sixteen'],['printed'],['then in'],['jackpot hit'],['seven million combinations'],['over two'],['couriers'],['rushing boxes'],['the numbers'],['the winning'],['the fbi'],['nobody found'],['so lotteries'],['so nobody could']].map(([p],i)=>[i===0?0:P(p),p]);
SH.forEach(([s,p],i)=>{if(i)S['s'+i]=s;});const SEnd=i=>i+1<SH.length?SH[i+1][0]:FIN;
T.guar=ph('guaranteed');T.first=ph('first prize');T.three=ph('three times');T.won=ph('he won');T.again=ph('then again');T.twelve=ph('twelve');T.k1992=ph('1992');T.va=ph('virginia');T.win=ph('winning');T.pile=ph('his pile');T.cia=ph('the cia');T.guilty=ph('guilty');T.rules=ph('rules');T.every=ph('every ticket again');T.wins=ph('nobody wins');T.combo=ph('seven million combinations');T.money=ph('makes money');
const sv=i=>SH[i][0];
// ---------- cards (number cards match the sources exactly)
const cnt7=label('0',50,15,150,sv(3)+.1,sv(4),'badge',-4);
label('✗ 1',72,26,110,sv(1)+.05,sv(2),'badge',6);label('✗ 100',70,22,110,sv(2)+.05,sv(3),'badge',5);
label('HA!',30,22,140,sv(4)+.15,sv(5),'ha',-10);label('HA HA!',68,16,120,sv(4)+.5,sv(5),'ha',8);
label('ROMANIA',50,14,130,sv(7)+.1,sv(8));label('$10 / MONTH',50,16,130,ph('ten dollars'),sv(9),'badge',-4);
label('6 NUMBERS',50,14,120,ph('six numbers'),sv(10));
for(const[s,x,y,r]of[['+',22,24,-12],['×',78,20,10],['÷',26,40,8],['=',76,38,-8]])label(s,x,y,230,sv(10)+.15+(x>50?.2:0)+(y>30?.35:0),sv(11),'ha',r);
label('+4 FRIENDS',50,14,120,sv(11)+.05,sv(12),'gbadge',-4);label('PRIZE GUARANTEED',50,15,105,T.guar,sv(13),'green',-3);
label('1ST PRIZE!',50,15,140,T.first,sv(14),'gbadge',-5);
label('EVERY TICKET',50,15,120,sv(16)+.05,sv(17),'red');
label('NO WINNER',50,15,130,T.wins,sv(18),'badge',-4);label('3x',50,15,190,T.three,sv(20),'badge',-6);
label('AUSTRALIA',50,14,130,sv(21)+.15,sv(22));const winC=label('WIN #1',50,15,140,T.won,sv(26),'gbadge',-5);
label('16 WORKERS',32,14,105,ph('sixteen'),sv(28),'badge',-5);label('30 COMPUTERS',62,21,120,ph('thirty computers'),sv(28),'badge',4);
label('3 MONTHS',50,15,130,ph('three months'),sv(29),'red');
label('VIRGINIA',50,13,130,sv(29)+.1,sv(30));label('1992',50,21,120,T.k1992-.05,sv(30),'badge',4);
const cnt7b=label('7,000,000',50,15,140,T.combo,sv(32),'badge',-4);label('2,000+ INVESTORS',50,15,110,sv(32)+.1,sv(33),'gbadge',-3);
label('WINNER!',50,15,150,T.pile,sv(37),'gbadge',-5);label('FBI',28,16,140,sv(37)+.1,sv(39),'badge',-6);label('CIA',72,16,140,T.cia,sv(39),'badge',6);
label('NEW RULES',50,16,140,T.rules-.12,sv(40),'red',-4);label('NOT ALLOWED',50,15,130,T.every-.1,FIN,'badge',-5);label('NOT GUILTY',50,15,140,T.guilty,sv(39),'gbadge',-4);
// ---------- sound cues on the result moments
const XC=[[T.first,'ding'],[T.won,'ding'],[T.again,'ding'],[T.twelve,'sparkle'],[T.pile,'ding'],[T.guilty,'ding'],[ph('all seven'),'thud'],[T.rules,'thud'],[sv(36)+.9,'thud']];

// ---------- helpers for staging
const walkP=(t,sp=9,a=.5)=>{const w=Math.sin(t*sp);return{lL:[a*w,.45*Math.max(0,-w)],lR:[-a*w,.45*Math.max(0,w)],aL:[.15,-.5*w,.2],aR:[.15,.5*w,.2],y:.03*Math.abs(Math.cos(t*sp))};};
const jumpY=(t,sp=7)=>.22*Math.abs(Math.sin(t*sp));
function on(m,x,z,ry,e,p={}){put(m,x,0,z,ry);expr(m,e);pose(m,p);}
let FV=FOV;const hide=()=>{props.forEach(o=>o.visible=false);heldAll.forEach(o=>o.visible=false);};
const show=(...a)=>a.forEach(o=>o.visible=true);
function sparkle(t,cx,cy,cz,r=.8){sparks.visible=true;sparks.children.forEach((s,i)=>{const q=s.u,a=q[0]*6.28+t*.8;s.position.set(cx+Math.cos(a)*r*(.5+q[1]),cy+Math.sin(a*1.3)*r*.6,cz+.2);s.scale.setScalar(.12+.2*Math.abs(Math.sin(t*6+i)));});}
const I=s=>SH.findIndex(x=>x[1]===s);

function update(t){
  people.forEach(p=>{p.g.visible=false;p.g.scale.setScalar(1);});hide();
  env('day');FV=FOV;BLUR=.8;CAPY=62;
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0])i++;const a=SH[i][0],b=SEnd(i),u=t-a,x=k(t,a,b),key=SH[i][1];
  useSet(i>=I('then in')?'va':i>=I('so he moved')?'au':'ro');WH.visible=i>=I('in a warehouse')&&i<=I('printed');
  const ID=idle(t);
  switch(key){
  case 'he tried':{ // hook: pull back to reveal a mountain of tickets behind him
    show(BIG,hTk);BIG.position.set(0,0,-2.4);BIG.show(.25+.75*k(t,.2,2.4));on(hero,0,.6,0,t<1.2?'wow':'focus',{aR:[.5,1.9,.6],y:ID});
    cam([0,1.72,2.7,0,1.66,.6],[0,2.3,8.2,0,1.5,-1],ez(k(t,.5,2.7)),t,.02);FV=lerp(54,44,k(t,.5,2.7));CAPY=74;break;}
  case 'not one':{show(hTk);on(hero,.1,.6,-.15,'focus',{aR:[.35,2.2,.3+.15*Math.sin(t*14)],hy:.25*Math.sin(t*12),y:ID});cam([.55,1.85,2.5,.25,1.8,.6],[.45,1.85,2.25,.25,1.8,.6],x,t,.01,hit(t,a+.05));FV=52;CAPY=76;break;}
  case 'not a hundred':{show(hFan);on(hero,-.1,.6,.2,'focus',{aL:[.4,1.5,.5],aR:[.4,1.2,.9],hz:.15*Math.sin(t*10),y:ID});cam([-.9,1.55,3.6,0,1.5,.6],[-.7,1.6,3.3,0,1.5,.6],x,t);CAPY=78;break;}
  case 'all seven':{ // crane up: the full pile
    show(BIG);BIG.position.set(0,0,-2.4);BIG.show(1);on(hero,0,1.4,0,'joy',{aL:[2.3,0,.2],aR:[2.3,0,.2],y:jumpY(t,6)*.5});
    cam([0,.7,5.2,0,1.3,-1],[0,4.4,10,0,1.5,-2],ez(x),t,.02,hit(t,a+.05));cnt7.e.textContent=Math.round(7e6*ez(k(t,a+.1,b-.4))).toLocaleString('en-US');CAPY=66;break;}
  case 'it sounded':{show(KI);KI.position.set(0,0,-.6);on(clerk,0,-1.25,0,'laugh',{aR:[.4,.5,1.7],aL:[.9,1.4,.1],lean:.06*Math.sin(t*12),y:.04*Math.abs(Math.sin(t*11))});cam([0,1.75,4.4,0,1.6,-1],[0,1.8,3.8,0,1.65,-1],x,t,.02,hit(t,a+.15));CAPY=80;break;}
  case 'but he':{on(hero,0,.6,-.3,'focus',{aR:[.3,2.4,.5,.6*Math.sin(t*9)],aL:[.14,0],hy:.2*Math.sin(t*8),y:ID});cam([-.9,1.78,2.9,-.1,1.7,.6],[-.75,1.78,2.6,-.1,1.7,.6],x,t);FV=50;CAPY=78;break;}
  case 'he had':{on(hero,0,.6,-.2,'joy',{aR:[1.0,1.5,2.0],aL:[.14,0],hz:-.12,y:ID});sparkle(t,.35,2.05,.6,.45);cam([.4,1.75,3.2,0,1.75,.6],[.35,1.78,2.5,0,1.75,.6],pop(t,a,.35),t);FV=52;CAPY=80;break;}
  case 'he grew':{const px=lerp(-1.25,1.1,x);on(hero,px,.9,PI/2-.35,'happy',walkP(t));cam([0,1.9,8.4,0,1.5,0],[.4,1.9,8,0,1.5,0],x,t);
break;}
  case 'earning ten':{on(hero,0,.6,.15,'sad',{aL:[.9,.5,.3],aR:[.9,.5,.3],hx:.12,lean:.05,y:ID});cam([.6,1.55,4.1,0,1.4,.6],[.45,1.6,3.6,0,1.45,.6],x,t);CAPY=82;break;}
  case 'everyone else':{show(f1Tk,f2Tk);const hope=t>ph('hoped')-.1;on(f1,-.75,.3,.3,hope?'wow':'happy',{aR:[.3,hope?2.4:1.2,.3],aL:[.3,hope?2.2:.6,.4],hx:hope?-.25:0,y:ID});on(f2,.8,.1,-.3,hope?'wow':'happy',{aL:[.3,hope?2.4:1.2,.3],aR:[.3,hope?2.2:.6,.4],hx:hope?-.25:0,y:idle(t,2)});
    show(KI);KI.position.set(2.6,0,-3);cam([0,1.55,5.4,0,1.4,0],[0,1.6,4.6,0,1.45,0],x,t);CAPY=80;break;}
  case 'he did the':{on(hero,0,.6,0,'focus',{aR:[1.0,1.4,2.1],aL:[.4,.6,.9],hy:.15*Math.sin(t*3),y:ID});cam([0,1.45,2.85,0,1.62,.6],[0,1.48,2.6,0,1.62,.6],x,t);FV=56;CAPY=82;break;}
  case 'with four':{on(hero,0,1.0,0,'joy',{aR:[2.3,0,.4+.3*Math.sin(t*9)],y:ID});const fr=[[f1,-1.15,-.9],[f2,1.15,-.9],[f3,-.6,-2.4],[f4,.6,-2.4]];fr.forEach(([m,px,pz],j)=>on(m,px,pz,-px*.12,'happy',{aR:[2.2,0,.3+.3*Math.sin(t*8+j)],y:.05*Math.abs(Math.sin(t*7+j))}));
    cam([0,1.85,7.6,0,1.25,-.8],[0,1.85,7.1,0,1.25,-.8],x,t,.02);CAPY=84;break;}
  case 'he bought':{show(hFan);const g=t>T.guar;on(hero,0,.6,.15,g?'joy':'focus',{aL:[.35,1.45,.5],aR:[.3,g?2.4:.6,.3],y:ID});cam([.7,1.6,3.9,0,1.45,.6],[.35,1.68,3.0,0,1.5,.6],x,t,.02,hit(t,T.guar));CAPY=80;break;}
  case 'and they hit':{const ex=t>T.first;on(hero,0,.8,0,ex?'joy':'wow',{aL:[2.3,0,.2],aR:[2.3,0,.2],y:ex?jumpY(t):0});on(f1,-1.05,-.9,.3,ex?'joy':'wow',{aR:[2.3,0,.2],aL:[2.2,0,.3],y:ex?jumpY(t+.3):0});on(f2,1.05,-.9,-.3,ex?'joy':'wow',{aR:[2.3,0,.2],aL:[2.2,0,.3],y:ex?jumpY(t+.6):0});
    on(f3,-.55,-2.3,.15,ex?'joy':'wow',{aR:[2.3,0,.2],aL:[2.2,0,.3],y:ex?jumpY(t+.9):0});on(f4,.55,-2.3,-.15,ex?'joy':'wow',{aR:[2.3,0,.2],aL:[2.2,0,.3],y:ex?jumpY(t+1.2):0});flyBills(t,T.first,0,1.6,0);cam([0,1.6,6.4,0,1.35,-.2],[0,1.6,5.9,0,1.4,-.2],x,t,.02,hit(t,T.first));CAPY=84;break;}
  case 'then he spotted':{show(BD);BD.position.set(.95,0,-2.6);BD.rotation.y=-.2;BD.set(money(lerp(1e5,9e5,x)));on(hero,-.55,.7,.55,t<a+.6?'happy':'wow',{hx:-.25,hy:.3,aR:[.4,1.6,.2],y:ID});
    cam([-.3,1.5,6.2,.2,1.9,-.8],[-.3,1.55,4.9,.2,2.0,-.8],pop(t,a+.5,.4),t);FV=lerp(44,52,k(t,a+.5,a+1));CAPY=86;break;}
  case 'you see':{show(COIN,BD);COIN.position.set(.5,0,-.6);COIN.show(.25);BD.position.set(.3,0,-3.4);BD.rotation.y=0;BD.set(money(9e5));on(hero,-.75,.6,.45,'focus',{aR:[.3,1.7,.1],y:ID});
    cam([-.2,1.6,5.6,0,1.5,-.8],[-.1,1.6,5.1,0,1.55,-.8],x,t);CAPY=80;break;}
  case 'the cost of every':{show(BIG,COIN);BIG.position.set(.6,0,-1.6);BIG.show(1);COIN.position.set(-1.45,0,-.2);COIN.show(.25);on(hero,-.6,.9,-.2,'focus',{aR:[.3,1.9,.1],aL:[.3,.2],y:ID});
    cam([-1.4,1.7,6.8,-.4,1.3,-1],[-.2,2.3,8.2,.2,1.4,-1.2],x,t);CAPY=82;break;}
  case 'but when nobody':{show(BALL,f1Tk);BALL.position.set(1.0,0,-1.2);BALL.upd(t,1);on(f1,-.25,.5,.3,'sad',{aR:[.3,1.1,.6],aL:[.14,0],hx:.15,lean:.05,y:ID});cam([-.2,1.55,4.4,.1,1.4,-.3],[-.1,1.55,4.0,.1,1.4,-.3],x,t);CAPY=82;break;}
  case 'it keeps':{show(COIN,BD);COIN.position.set(0,0,0);COIN.show(lerp(.25,1,ez(x)));BD.position.set(0,0,-3.4);BD.set(money(lerp(9e5,6e6,ez(x))));COIN.scale.setScalar(lerp(1,1.5,ez(x)));
    cam([0,1.0,4.4,0,1.2,-.6],[0,1.4,5.6,0,1.6,-1],ez(x),t,.02);CAPY=84;break;}
  case 'once':{show(COIN,BIG);COIN.position.set(-1.5,0,-.8);COIN.scale.setScalar(1.9);COIN.show(1);BIG.position.set(1.8,0,-2.2);BIG.show(.4);on(hero,0,.9,0,'wow',{aL:[1.2,.5],aR:[1.2,.5],y:ID});
    cam([0,2.2,8.4,0,1.3,-1],[0,2.1,7.6,0,1.3,-1],x,t,.02,hit(t,T.three));CAPY=84;break;}
  case 'buying them':{on(hero,0,.6,0,'joy',{aL:[2.3,0,.2],aR:[2.3,0,.2],y:jumpY(t,6)*.6});flyBills(t,T.money,0,1.7,.6,1.6);cam([0,1.55,3.2,0,1.55,.6],[0,1.6,2.8,0,1.6,.6],x,t,.02,hit(t,T.money));FV=56;CAPY=82;break;}
  case 'so he moved':{show(hCase);const px=lerp(-1.0,.4,x);on(hero,px,.8,PI/2-.35,'happy',walkP(t));cam([-1.5,1.8,7.6,-.6,1.5,0],[0,1.8,7.4,.3,1.5,0],x,t,.03);if(u<.2)camera.position.x+=(1-u/.2)*1.5;CAPY=82;break;}
  case 'did exactly':{show(BIG);BIG.position.set(.9,0,-1.6);BIG.show(1);on(hero,-.55,.7,.35,'joy',{aR:[.9,1.3,.4],y:ID});cam([-.4,1.7,5.6,0,1.3,-.8],[-.2,1.7,5.0,0,1.35,-.8],x,t,.02,hit(t,a+.3));CAPY=82;break;}
  case 'he won':{winC.e.textContent='WIN #1';on(hero,0,.6,.2,'joy',{aL:[2.3,0,.2],aR:[2.3,0,.2],y:jumpY(t)});cam([.6,1.6,3.6,0,1.5,.6],[.5,1.6,3.3,0,1.5,.6],x,t,.02,hit(t,T.won));CAPY=82;break;}
  case 'then again':{winC.e.textContent='WIN #2';show(COIN);COIN.position.set(1.4,0,-.8);COIN.scale.setScalar(1);COIN.show(.4);on(hero,-.6,.6,-.2,'laugh',{aR:[2.3,0,.3],aL:[.4,.4],y:jumpY(t,8)*.6});cam([-1.1,1.4,4.3,-.2,1.4,.2],[-.9,1.45,4.0,-.2,1.4,.2],x,t,.02,hit(t,T.again));CAPY=82;break;}
  case 'twelve':{winC.e.textContent='WIN #'+Math.min(12,3+Math.round(9*k(t,a,a+.75)));show(COIN);COIN.position.set(0,0,-.9);COIN.scale.setScalar(lerp(1,1.8,ez(x)));COIN.show(lerp(.4,1,ez(x)));
    on(hero,0,.7,0,'joy',{aL:[2.3,0,.2],aR:[2.3,0,.2],y:jumpY(t,6)});cam([0,1.4,4.8,0,1.4,0],[0,3.0,7.2,0,1.3,-.5],ez(x),t,.02,hit(t,T.twelve));sparkle(t,0,2.3,.7,.7);CAPY=84;break;}
  case 'in a warehouse':{DESKS.forEach((d,j)=>{d.visible=true;d.position.set(-3.5+j*1.45,0,-1.6);});show(PR);PR.position.set(3.4,0,-.4);PR.fly.forEach(f=>f.visible=false);
    on(hero,-.2,1.0,0,'happy',{aR:[1.6,.6,.3],y:ID});cam([0,2.2,8.6,0,1.4,-1.5],[0,2.0,7.8,0,1.4,-1.5],x,t);CAPY=84;break;}
  case 'sixteen':{DESKS.forEach((d,j)=>{d.visible=true;d.position.set(-3.5+j*1.45,0,-1.1);d.rotation.y=PI;d.scr.material.color.setHSL(.55,.8,.6+.15*Math.sin(t*8+j));});
    const typ=j=>({aL:[.25,1.2,.5+.25*Math.sin(t*22+j)],aR:[.25,1.2,.5+.25*Math.cos(t*22+j)],lean:.08,y:0});on(f1,-2.05,-1.75,0,'focus',typ(0));on(f2,.85,-1.75,0,'focus',typ(2));on(f3,-.6,-1.75,0,'focus',typ(1));on(f4,2.3,-1.75,0,'focus',typ(3));
    cam([-3,1.8,4.6,-2,1.1,-1.2],[2.4,1.8,4.6,1.4,1.1,-1.2],ez(x),t,.02);CAPY=84;break;}
  case 'printed':{show(PR,...PR.fly);PR.position.set(0,0,-.6);PR.fly.forEach((f,j)=>{const q=((t*1.6+j/8)%1);f.position.set(-.1+q*.15*Math.sin(j*3),1.0+q*1.4,.36+q*1.2);f.rotation.set(-1.2+q*2,q*3*(j%2?1:-1),q*2);});
    on(hero,-.85,.2,.5,'joy',{aR:[.6,1.0,.3],y:ID});cam([-.4,1.5,4.2,-.3,1.25,-.5],[-.3,1.55,3.8,-.3,1.3,-.5],x,t);CAPY=82;break;}
  case 'then in':{show(BD,hCase);BD.position.set(1.05,0,-2.6);BD.rotation.y=-.2;BD.set(money(lerp(15.5e6,2e7,x)));const px=lerp(-1.3,-.4,x);on(hero,px,.8,PI/2-.3,'happy',walkP(t));
    cam([.8,1.9,8.2,.4,1.6,-.6],[0,1.9,7.4,.2,1.6,-.6],x,t,.02);if(u<.2)camera.position.x-=(1-u/.2)*1.5;CAPY=84;break;}
  case 'jackpot hit':{show(BD);BD.position.set(.75,0,-1.8);BD.rotation.y=0;BD.set(money(lerp(2e7,27e6,ez(k(t,a,ph('million dollars'))))));on(hero,-.85,1.1,.45,'wow',{hx:-.3,hy:.35,aL:[1.0,.6],aR:[1.0,.6],y:ID});
    // dolly zoom: camera moves in while the lens widens
    const dz=ez(x);cam([-.6,1.6,7.2-3.2*dz,0,2.1,-1],undefined,0,t,.01,hit(t,ph('twenty-seven')));FV=lerp(30,58,dz);CAPY=86;break;}
  case 'seven million combinations':{show(BIG);BIG.position.set(0,0,-2.2);BIG.show(1);BIG.scale.setScalar(1.25);on(hero,-.2,1.3,.1,'wow',{aL:[1.1,.4],aR:[1.1,.4],y:ID});cam([0,3.2,9.8,0,1.8,-2],[0,2.6,9.0,0,1.8,-2],x,t,.02,hit(t,T.combo));CAPY=66;break;}
  case 'over two':{show(f1Tk);const inv=[[f1,-1.05,-.5],[f2,0,-1.5],[f3,1.05,-.5]];inv.forEach(([m,px,pz],j)=>on(m,px,pz,-px*.15,'joy',{aR:[2.4,0,.3+.4*Math.sin(t*9+j)],aL:[.3,.3],y:.06*Math.abs(Math.sin(t*7+j))}));flyBills(t,a+.2,0,2.4,-.6,1.2);
    cam([0,1.8,6.8,0,1.4,-.6],[0,1.8,6.2,0,1.45,-.6],x,t,.02);CAPY=84;break;}
  case 'couriers':{show(KI,f3Crate,f4Crate);KI.position.set(1.4,0,-2.6);on(clerk,1.4,-3.2,0,'wow',{aR:[.3,.4],y:ID});on(f3,lerp(-3,3,k(t,a,a+1.6)),.9,PI/2,'focus',{...walkP(t,13,.7),aR:[.3,1.3,.9]});on(f4,lerp(-4.2,2,k(t,a+.3,b)),1.5,PI/2,'focus',{...walkP(t+.5,13,.7),aL:[.3,1.3,.9]});
    cam([0,1.6,6.4,0,1.3,-1],[0,1.6,6.0,0,1.3,-1],x,t);CAPY=84;break;}
  case 'rushing boxes':{show(KI,f3Crate);KI.position.set(0,0,-1.6);crates2.forEach((c,j)=>{c.visible=true;c.position.set(-.75+j*.42,1.1,-1.55+(j%2)*.1);c.scale.setScalar(.8);});on(clerk,.55,-2.2,-.2,'wow',{aL:[.4,.8,.4],y:ID});
    {const wk=k(t,a,b-.6);on(f3,lerp(-2.3,-1.05,wk),.5,wk<1?PI/2-.5:.5,wk<1?'focus':'happy',{...(wk<1?walkP(t,12,.6):{}),aR:[.3,1.1,.9]});}cam([-.6,1.6,5.0,-.3,1.4,-1.2],[-.5,1.6,4.6,-.3,1.4,-1.2],x,t);CAPY=84;break;}
  case 'the numbers':{show(BALL);BALL.position.set(0,0,-.2);BALL.upd(t,1,t-(ph('drawn')));cam([0,1.4,2.9,0,1.35,-.2],[0,1.4,2.4,0,1.35,-.2],x,t,.01,hit(t,ph('drawn')+.3));FV=50;CAPY=84;break;}
  case 'the winning':{show(MID);MID.position.set(0,0,-.6);MID.show(1);const up=t>T.pile-.15;if(up)show(hWin);winGlow.material.opacity=up?.6+.3*Math.sin(t*10):0;
    on(hero,0,.4,0,up?'joy':'focus',up?{aR:[.3,2.6,.2],aL:[.6,.2],y:jumpY(t,5)*.4}:{aR:[.3,.9+.4*Math.sin(t*16),.6],aL:[.3,.9+.4*Math.cos(t*16),.6],lean:.25,y:0});if(up)sparkle(t,.2,2.6,.4,.6);
    cam([0,1.5,4.2,0,1.4,-.2],[0,1.6,3.4,0,1.6,-.2],up?pop(t,T.pile-.1,.4):0,t,.02,hit(t,T.pile));CAPY=82;break;}
  case 'the fbi':{show(mag);on(hero,0,.3,0,'wow',{aL:[.3,.2],aR:[.3,.2],y:ID});on(agA,-.85,.9,.7,'focus',{aR:[.4,1.6,.2],lean:.12,y:ID});on(agB,.85,.9,-.7,'focus',{aL:[.3,.8,1.5],aR:[.3,.8,1.5],hy:.25*Math.sin(t*3),y:ID});
    cam([0,1.75,6.6,0,1.45,.2],[0,1.75,6.1,0,1.5,.2],x,t);CAPY=84;break;}
  case 'nobody found':{on(hero,0,.4,0,'joy',{aL:[.3,.2],aR:[2.2,0,.3],y:ID});on(agA,-.85,.9,.5,'neutral',{aL:[.9,.8,1.2],aR:[.9,.8,1.2],y:.04*Math.abs(Math.sin(t*4))});on(agB,.85,.9,-.5,'neutral',{aL:[.9,.8,1.2],aR:[.9,.8,1.2],y:.04*Math.abs(Math.sin(t*4+1))});
    cam([.6,1.6,6.0,0,1.45,.3],[.5,1.6,5.5,0,1.5,.3],x,t,.02,hit(t,T.guilty));CAPY=84;break;}
  case 'so lotteries':{show(KI);KI.position.set(0,0,-.6);const sl=pop(t,T.rules-.3,.35);on(clerk,-.35,-1.25,0,'sad',{aR:[.3,lerp(.2,1.6,sl),.2],aL:[.3,lerp(.2,1.6,sl),.2],y:ID});expr(clerk,'focus');clerk.B.bL.rotation.z=-.4;clerk.B.bR.rotation.z=.4;
    cam([0,1.75,4.0,0,1.5,-1],[0,1.7,3.6,0,1.45,-1],x,t,.02,hit(t,T.rules));CAPY=86;break;}
  case 'so nobody could':{ // loop: the pile whole and centred, the system's face beside it, hero happy; ends on the hook's framing
    show(BIG,KI);BIG.position.set(0,0,-2.4);BIG.show(1);KI.position.set(2.3,0,-.9);KI.rotation.y=-.3;on(clerk,2.4,-1.5,-.3,'sad',{aL:[.6,1.2,1.2],aR:[.6,1.2,1.2],y:ID});
    on(hero,-.2,.6,0,'happy',{aR:[.3,.3],y:ID});const e2=k(t,b-1.1,b-.15);cam([.3,2.2,8.4,.4,1.5,-1],[0,1.72,2.7,0,1.66,.6],ez(e2),t,.02);FV=lerp(44,54,e2);CAPY=lerp(80,74,e2);break;}
  }
  if(key!=='so nobody could')KI.rotation.y=0;if(key!=='sixteen')DESKS.forEach(d=>d.rotation.y=0);if(!['it keeps','once','twelve'].includes(key))COIN.scale.setScalar(1);if(key!=='seven million combinations')BIG.scale.setScalar(1);
  camera.fov=FV;camera.updateProjectionMatrix();SET.update(t);
  const fr=x2=>x2-Math.floor(x2);dust.children.forEach((d,j)=>{d.position.set(camera.position.x-2.6+5.2*fr(d.u[0]+t*.012*(j%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),camera.position.z-6+4*d.u[2]);});
  fade.style.opacity=0;caption(t);labels(t);
}
