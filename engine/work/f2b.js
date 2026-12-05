// ===== Art forger Short, PART B (35.07 s - end): map of fooled museums, six copies, the registrar's hunt, no crime, his own name =====
const B2={};{
const R2=(a,b)=>a+(b-a)*rnd(),PK=a=>a[Math.floor(rnd()*a.length)];
// toon US map board with pins (office)
const US=[[.05,.18],[.12,.12],[.3,.12],[.45,.14],[.58,.16],[.66,.13],[.7,.2],[.76,.22],[.82,.14],[.9,.1],[.95,.14],[.92,.24],[.86,.32],[.86,.42],[.82,.5],[.8,.6],[.84,.74],[.82,.8],[.77,.7],[.7,.66],[.62,.68],[.55,.74],[.5,.86],[.44,.78],[.38,.7],[.28,.7],[.2,.62],[.12,.56],[.06,.44],[.04,.3]];
const mapT=ctex(768,512,(x,w,h)=>{x.fillStyle='#bfe3f2';x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=2;for(let i=0;i<8;i++){x.beginPath();x.moveTo(0,40+i*60);x.bezierCurveTo(w*.3,30+i*60,w*.6,60+i*60,w,40+i*60);x.stroke();}
  const P2=new Path2D();US.forEach(([a,b],i)=>i?P2.lineTo(a*w,b*h+40):P2.moveTo(a*w,b*h+40));P2.closePath();x.fillStyle='#f2d98a';x.fill(P2);x.save();x.clip(P2);const cols=['#f2d98a','#e8c070','#cfe39a','#f6c9a0','#e9d6b0'];
  for(let i=0;i<9;i++)for(let j=0;j<6;j++){x.fillStyle=cols[(i*3+j*2)%5];x.fillRect(i*w/9+((j%2)*20),j*h/6+40,w/9,h/6);}x.strokeStyle='rgba(90,60,40,.55)';x.lineWidth=2;for(let i=1;i<9;i++){x.beginPath();x.moveTo(i*w/9,0);x.lineTo(i*w/9+10,h);x.stroke();}for(let j=1;j<6;j++){x.beginPath();x.moveTo(0,j*h/6+40);x.lineTo(w,j*h/6+30);x.stroke();}x.restore();
  x.strokeStyle='#2a1a10';x.lineWidth=7;x.stroke(P2);x.fillStyle='#2a1a10';x.font='54px Anton';x.textAlign='left';x.fillText('U.S.A.',30,h-30);
  x.save();x.translate(w-70,h-70);x.strokeStyle='#2a1a10';x.lineWidth=4;x.beginPath();x.arc(0,0,34,0,7);x.stroke();x.beginPath();x.moveTo(0,-44);x.lineTo(8,0);x.lineTo(0,44);x.lineTo(-8,0);x.closePath();x.fillStyle='#d8322a';x.fill();x.stroke();x.restore();});
const inUS=(u,v)=>{let c=false;for(let i=0,j=US.length-1;i<US.length;j=i++){const[xi,yi]=US[i],[xj,yj]=US[j];if((yi>v)!==(yj>v)&&u<(xj-xi)*(v-yi)/(yj-yi)+xi)c=!c;}return c;};
B2.map=G(scene);B2.map.position.set(0,0,-1.45);{const g=B2.map,W=2.3,H=1.53;LIB.box(g,W+.12,H+.12,.06,0x8a5a2b,[0,1.85,0],LIB.T.grain,.014);const pl=add(g,new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:mapT}),[0,1.85,.032]);
  for(const s of[-1,1]){LIB.rod(g,[s*.9,0,.35],[s*.95,1.85,0],.03,0x6b4a2a);LIB.rod(g,[s*.9,0,-.35],[s*.95,1.85,0],.03,0x6b4a2a);}
  B2.pins=[];let n=0;while(B2.pins.length<46&&n<3000){n++;const u=R2(.06,.94),v=R2(.14,.84);if(!inUS(u,v))continue;const p=G(g,[(u-.5)*W,1.85+(.5-(v*512+40)/512)*H,.04]);LIB.rod(p,[0,0,0],[0,0,.06],.006,0x8a8f96,0);LIB.sph(p,.035,PK([0xd8322a,0xd8322a,0xf2c230,0x2f6fbf]),[0,0,.07],null,.008);B2.pins.push(p);}}
// six identical gifts on a gallery wall (museum)
B2.wall=G(scene);B2.wall.position.set(0,0,-2.15);LIB.box(B2.wall,4.0,2.5,.12,0xffffff,[0,1.25,-.06],LIB.damask('#2f4a5a','#3b5a6a'),.016);LIB.box(B2.wall,4.0,.12,.16,0x5a3a24,[0,.06,0],LIB.T.grain,.012);LIB.box(B2.wall,4.1,.1,.18,0x5a3a24,[0,2.5,0],LIB.T.grain,.012);
B2.six=[];const ST=['OHIO','TEXAS','IOWA','UTAH','MAINE','IDAHO'];for(let i=0;i<6;i++){const p=painting('lady',{w:.46});B2.six.push(p);const pl=G(B2.wall,[-1.65+i*.66,1.02,.01]);LIB.box(pl,.34,.11,.02,0xf3efe4,[0,0,0]);LIB.decal(pl,.32,.09,LIB.text(256,72,'#f3efe4',[[ST[i]+' MUSEUM',40,30,'#2a2c33']]),[0,0,.012]);}
B2.lamp=[];for(let i=0;i<6;i++){const s=LIB.cyl(B2.wall,.03,.05,.12,0x2a2c33,[-1.65+i*.66,2.3,.2],null,.006);s.rotation.x=-1.9;}
// registrar's computer desk (office)
const lady=paintTex('lady').image;
B2.scr1=ctex(512,320,(x,w,h)=>{x.fillStyle='#eef2f8';x.fillRect(0,0,w,h);x.fillStyle='#2f6fbf';x.fillRect(0,0,w,36);x.fillStyle='#fff';x.font='22px Anton';x.fillText('MUSEUM RECORDS - GIFT #1',14,26);x.drawImage(lady,24,54,170,212);x.strokeStyle='#2a2c33';x.lineWidth=4;x.strokeRect(24,54,170,212);
  x.fillStyle='#2a2c33';x.font='24px Anton';x.fillText('DONATED BY:',220,90);x.fillText('"A KIND COLLECTOR"',220,124);x.fillStyle='#8a8f96';for(let i=0;i<5;i++)x.fillRect(220,150+i*22,200-i*20,10);x.fillStyle='#43a047';x.fillRect(220,270,140,34);x.fillStyle='#fff';x.fillText('SEARCH',238,296);});
B2.scr2=ctex(512,320,(x,w,h)=>{x.fillStyle='#fff1f1';x.fillRect(0,0,w,h);x.fillStyle='#d8322a';x.fillRect(0,0,w,36);x.fillStyle='#fff';x.font='22px Anton';x.fillText('6 MATCHES FOUND!',14,26);for(let i=0;i<6;i++){const a=20+(i%3)*165,b=50+Math.floor(i/3)*135;x.drawImage(lady,a,b,100,125);x.strokeStyle='#2a2c33';x.lineWidth=3;x.strokeRect(a,b,100,125);x.strokeStyle='#d8322a';x.lineWidth=5;x.beginPath();x.ellipse(a+50,b+62,62,74,0,0,7);x.stroke();x.fillStyle='#d8322a';x.font='18px Anton';x.fillText(ST[i],a+104,b+30);}});
B2.desk=G(scene);B2.desk.position.set(.95,0,.15);{const g=B2.desk;LIB.box(g,1.1,.05,.6,0xc99a62,[0,.75,0],LIB.T.grain);for(const s of[-1,1])LIB.box(g,.05,.73,.55,0x8a9099,[s*.5,.365,0],LIB.T.metal);LIB.keyboard(g,-.1,.15,{y:.775});LIB.mug(g,.35,.15,{y:.775});LIB.papers(g,.3,-.1,{y:.775,n:4});
  const mon=G(g,[-.05,.775,-.12]);mon.rotation.y=-.45;LIB.box(mon,.2,.02,.15,0x2a2c33,[0,.01,0]);LIB.box(mon,.05,.25,.03,0x2a2c33,[0,.14,-.03]);LIB.box(mon,.8,.52,.04,0x23252b,[0,.52,0],LIB.T.metal);B2.scr=add(mon,new THREE.PlaneGeometry(.75,.47),new THREE.MeshBasicMaterial({map:B2.scr1}),[0,.52,.021]);B2.mon=mon;}
// corkboard of the hunt (office)
const face=(x,cx,cy,s)=>{x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,26*s,0,7);x.fill();x.strokeStyle='#1a1210';x.lineWidth=4;x.stroke();x.fillStyle='#d9d4cc';x.beginPath();x.arc(cx-22*s,cy-12*s,10*s,0,7);x.arc(cx+22*s,cy-12*s,10*s,0,7);x.fill();x.beginPath();x.arc(cx-10*s,cy,8*s,0,7);x.arc(cx+10*s,cy,8*s,0,7);x.stroke();x.beginPath();x.arc(cx,cy+10*s,9*s,.2,PI-.2);x.stroke();};
const huntT=ctex(768,480,(x,w,h)=>{x.fillStyle='#c99a5e';x.fillRect(0,0,w,h);speck(x,w,h,900,['#a87a40','#e0b878','#8a5a2b'],1,2.5,.4,.8);const pts=[];
  const card=(cx,cy,rot,fn,cap)=>{x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle='#fbf8ef';x.fillRect(-62,-74,124,148);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;x.strokeRect(-62,-74,124,148);fn(x);x.fillStyle='#2a1a10';x.font='16px Anton';x.textAlign='center';x.fillText(cap,0,62);x.restore();pts.push([cx,cy-60]);};
  card(384,240,-.04,q=>{q.fillStyle='#e9e4d6';q.fillRect(-52,-64,104,110);face(q,0,-10,1.4);q.fillStyle='#2a1a10';q.font='40px Anton';q.textAlign='center';q.fillText('?',38,-30);},'WHO IS HE?');
  [[110,110,.06],[250,90,-.08],[620,100,.05],[680,330,-.06],[120,350,.08],[520,380,-.05]].forEach(([a,b,r],i)=>card(a,b,r,q=>{q.drawImage(lady,-48,-66,96,118);},['OHIO','TEXAS','IOWA','UTAH','MAINE','IDAHO'][i]));
  x.strokeStyle='#c81e1e';x.lineWidth=4;for(let i=1;i<pts.length;i++){x.beginPath();x.moveTo(pts[0][0],pts[0][1]);x.quadraticCurveTo((pts[0][0]+pts[i][0])/2,(pts[0][1]+pts[i][1])/2+20,pts[i][0],pts[i][1]);x.stroke();}
  for(const[a,b]of pts){x.fillStyle='#d8322a';x.beginPath();x.arc(a,b,9,0,7);x.fill();x.strokeStyle='#5a0a0a';x.lineWidth=2;x.stroke();}
  x.fillStyle='#fff17a';x.save();x.translate(640,230);x.rotate(.1);x.fillRect(-50,-34,100,68);x.fillStyle='#2a1a10';x.font='20px Anton';x.textAlign='center';x.fillText('20 YEARS?!',0,6);x.restore();});
B2.cork=G(scene);B2.cork.position.set(-.2,0,-1.35);{const g=B2.cork;LIB.box(g,2.06,1.34,.06,0x6b4226,[0,1.8,0],LIB.T.grain,.014);add(g,new THREE.PlaneGeometry(1.96,1.24),new THREE.MeshBasicMaterial({map:huntT}),[0,1.8,.032]);for(const s of[-1,1]){LIB.rod(g,[s*.85,0,.3],[s*.9,1.8,0],.03,0x6b4a2a);LIB.rod(g,[s*.85,0,-.3],[s*.9,1.8,0],.03,0x6b4a2a);}}
// display of his own work (museum, ending)
B2.show=G(scene);B2.show.position.set(.55,0,-.85);{const g=B2.show;LIB.box(g,1.3,2.3,.12,0xffffff,[0,1.15,0],LIB.damask('#2f4a5a','#3b5a6a'),.016);B2.own=painting('lady',{w:.72});const pl=G(g,[0,.8,.07]);LIB.box(pl,.62,.16,.02,0xd9a83a,[0,0,0],LIB.T.metal);LIB.decal(pl,.58,.13,LIB.text(384,84,'#d9a83a',[['MARK LANDIS',52,52,'#2a1a10']]),[0,0,.012]);
  const sp=LIB.cyl(g,.04,.07,.16,0x2a2c33,[0,2.35,.3],null,.006);sp.rotation.x=-1.9;}
B2.groups=[B2.map,B2.wall,B2.desk,B2.cork,B2.show];B2.groups.forEach(g=>g.visible=false);B2.six.forEach(p=>p.visible=false);B2.own.visible=false;
// labels (screen-space, popped in on the word)
label('30 YEARS',28,20,150,35.45,37.35,'#222',-5);label('45+ MUSEUMS',50,18,150,38.3,40.5,'red',-3);label('20 STATES',62,30,120,39.6,40.5,'#222',4);
label('x6',78,22,260,42.2,44.1,'red',8);label('2008',72,20,190,45.95,48.05,'#222',-6);label('6 COPIES!',50,16,130,49.8,51.8,'red',-4);
label('$0',72,24,240,58.7,60.05,'green',-8);label('NO MONEY',30,20,120,60.15,61.0,'red',-4);label('NO TAX BREAK',50,18,130,61.05,62.1,'red',3);label('NOTHING.',50,18,150,62.15,63.0,'#222',-3);
const stamp=label('NOT A CRIME',50,30,170,64.75,65.95,'red',-12);stamp.e.style.border='10px solid #d62828';stamp.e.style.borderTop='10px solid #d62828';stamp.e.style.background='rgba(255,255,255,.92)';
}
// ---------- the shots
const CUTS_B=[40.55,45.89,54.06,57.44,63.04];
function tintAll(S){F2ALL.forEach(p=>p.pl.material.color.set(S.tint||0xffffff));}
function shotB(t){B2.groups.forEach(g=>g.visible=false);B2.six.forEach(p=>p.visible=false);B2.own.visible=false;const F=F2.forger;let S;
  if(!B2.init){both([...B2.groups,...B2.six,B2.own]);B2.init=1;}
  const mv=(a,b,t0,t1)=>SK.move(a,b,(t-t0)/(t1-t0),t);
  if(t<40.55){S=place('office',t);tintAll(S);B2.map.visible=true;B2.pins.forEach((p,i)=>{const ti=37.5+i*.047;p.scale.setScalar(Math.max(.001,pop(t,ti,.18)));});
    if(t<37.4){mv([-.15,1.05,2.9,-.05,1.45,-.6],[.1,1.05,2.6,0,1.45,-.6],35.07,37.4);pput(F,-.3,.3);prun(F,t-35.07,[[0,'hips',{eyes:'smug',smirk:1}],[1.2,'present',{eyes:'happy',smile:1}]],{talk:true});}
    else if(t<39.0){mv([-.3,1.75,.9,-.1,1.85,-1.45],[.25,1.8,.75,.1,1.82,-1.45],37.4,39.0);}
    else{mv([.5,1.1,2.4,-.05,1.45,-.8],[.35,1.1,2.2,-.05,1.45,-.8],39.0,40.55);pput(F,-.45,.15);prun(F,t-39,[[0,'point',{eyes:'smug',smirk:1}]],{talk:true});}}
  else if(t<45.89){S=place('museum',t);tintAll(S);B2.wall.visible=true;B2.six.forEach((p,i)=>{const ti=41.0+i*.28;p.visible=t>ti-.01;p.position.set(-1.65+i*.66,1.62,-2.08);p.quaternion.identity();p.scale.setScalar(Math.max(.001,pop(t,ti,.22)));});
    if(t<42.2)mv([-1.75,1.5,1.3,-1.75,1.58,-2.1],[1.5,1.5,1.3,1.5,1.58,-2.1],40.75,42.55);
    else if(t<44.15){mv([0,1.2,2.6,0,1.5,-2.1],[0,1.15,2.3,0,1.45,-2.1],42.2,44.15);pput(F,-.4,.2);prun(F,t-42.2,[[0,'present',{eyes:'happy',smile:1}],[1,'hips',{eyes:'smug',smirk:1}]],{talk:true});}
    else{mv([-.25,1.25,1.75,-.25,1.25,.2],[-.25,1.25,1.45,-.25,1.27,.2],44.15,45.89);if(t>44.95)SK.shake(t,44.95,.04);pput(F,-.25,.2);prun(F,t-44.15,[[0,'hips',{eyes:'smug',smirk:1}],[.8,'scared',{mark:'!'}]],{talk:t<44.9});}}
  else if(t<54.06){S=place('office',t);tintAll(S);const R=F2.registrar;
    if(t<51.86){B2.desk.visible=true;B2.scr.material.map=t<49.75?B2.scr1:B2.scr2;
      if(t<48.1){mv([-.4,.95,2.5,.2,1.25,0],[-.1,.95,2.3,.25,1.25,0],45.89,48.1);pput(R,.15,.3);prun(R,t-45.89,[[0,'show',{eyes:'open',look:[.6,.2]}]],{ph:1});}
      else if(t<49.75){mv([.2,1.35,1.3,.9,1.25,.03],[.35,1.33,1.15,.9,1.25,.03],48.1,49.75);}
      else{mv([-.6,1.25,1.6,.4,1.2,0],[-.45,1.25,1.4,.4,1.2,0],49.75,51.86);pput(R,.15,.3);prun(R,t-49.75,[[0,'scared',{mark:'!'}]],{});}}
    else{B2.cork.visible=true;mv([.45,1.2,2.4,0,1.5,-1.35],[.3,1.2,2.1,0,1.5,-1.35],51.86,54.06);pput(R,.4,.15);prun(R,t-51.86,[[0,'chin',{eyes:'open',look:[-.5,-.3],mark:'?'}]],{ph:2});}}
  else if(t<57.44){S=place('night',t);tintAll(S);const C=F2.cop;
    if(t<56.0){mv([0,.85,2.4,0,1.2,.1],[.15,.85,2.2,0,1.22,.1],54.06,56);pput(C,-.17,.35);prun(C,t-54.06,[[0,'point',{eyes:'angry',mark:'lines',mouth:.6}]],{talk:true});pput(F,.42,-.55);prun(F,t-54.06,[[0,'scared',{}],[.9,'cheer',{eyes:'wide',mouthS:'O',mouth:.6}]],{});}
    else{mv([-.1,1.15,2.0,.05,1.25,.0],[-.05,1.15,1.8,.05,1.25,0],56,57.44);pput(C,-.17,.35);prun(C,t-56,[[0,'shrug',{eyes:'open',brows:1,mark:['?','sweat']}]],{});pput(F,.6,-.6);prun(F,t-56,[[0,'cheer',{eyes:'wide'}]],{});}}
  else if(t<63.04){S=place('street',t);tintAll(S);
    if(t<60.1){mv([0,.85,2.5,0,1.25,.1],[.2,.85,2.3,0,1.25,.1],57.44,60.1);pput(F,-.17,.35);prun(F,t-57.44,[[0,'hips',{eyes:'open'}],[.9,'shrug',{eyes:'happy',smile:1}]],{talk:true});pput(F2.cop,.42,-.55);prun(F2.cop,t-57.44,[[0,'cross',{eyes:'open',brows:1,mark:'?'}]],{ph:1});}
    else if(t<61.03){mv([-.2,1.2,1.75,-.17,1.15,.35],[-.15,1.2,1.6,-.17,1.15,.35],60.1,61.03);pput(F,-.17,.35);prun(F,t-60.1,[[0,'present',{eyes:'closed',smile:1}]],{talk:true});}
    else if(t<62.13){mv([.5,1.05,2.1,-.1,1.2,.2],[.45,1.05,1.95,-.1,1.2,.2],61.03,62.13);pput(F,-.17,.35);prun(F,t-61.03,[[0,'shrug',{eyes:'smug',smirk:1}]],{talk:true});pput(F2.cop,.42,-.55);prun(F2.cop,t-61.03,[[0,'cross',{eyes:'angry'}]],{ph:1});}
    else{mv([-.17,1.3,1.7,-.17,1.3,.35],[-.17,1.3,1.4,-.17,1.32,.35],62.13,63.04);pput(F,-.17,.35);prun(F,t-62.13,[[0,'shrug',{eyes:'happy',smile:1,mouth:.7}]],{});}}
  else{S=place('museum',t);tintAll(S);
    if(t<65.97){const pg=PT2.lady;if(t<64.6)mv([0,.9,2.5,.1,1.25,0],[.15,.9,2.3,.1,1.25,0],63.04,64.6);else{mv([.25,1.1,2.0,.2,1.2,-.1],[.25,1.1,1.85,.2,1.2,-.1],64.6,65.97);SK.shake(t,64.75,.05);}
      pput(F,-.17,.35);prun(F,t-63.04,[[0,'hold',{eyes:'happy',smile:1}]],{talk:t<64.6});holdPaint(F,pg,{dy:-.3,s:.6});pput(F2.cop,.55,-.5);prun(F2.cop,t-63.04,[[0,'cross',{eyes:'open'}],[1.6,'facepalm',{}]],{ph:1});}
    else{B2.show.visible=true;const pg=B2.own;pg.visible=true;pg.position.set(.55,1.55,-.77);pg.quaternion.identity();pg.scale.setScalar(1);
      if(t<68.2){mv([-.1,.95,2.9,.15,1.3,-.3],[.05,.95,2.65,.15,1.3,-.3],65.97,68.2);pput(F2.curator,-1.15,-.9);prun(F2.curator,t,[[0,'clap',{eyes:'happy',smile:1}]],{});pput(F2.director,1.55,-1.0);prun(F2.director,t,[[0,'clap',{eyes:'happy',smile:1}]],{ph:1});}
      else mv([0,1.3,2.15,.15,1.38,-.3],[.05,1.33,1.85,.17,1.4,-.3],68.2,70.1);
      pput(F,t<68.2?-.2:-.02,.25);prun(F,t-65.97,[[0,'present',{eyes:'happy',smile:1}],[1.6,'hips',{eyes:'smug',smirk:1,blush:1}]],{talk:t<68.7});}}
  SK.whip(t,CUTS_B);}
