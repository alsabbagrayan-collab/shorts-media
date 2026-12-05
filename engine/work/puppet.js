// ===== 2D cut-out puppets (flat drawn characters standing in the 3D world, redrawn every frame) =====
// Body: can-shaped torso, round head, stick arms/legs with mitten hands and boots. Arms reach hand targets with 2-bone IK.
const PINK='#1a1210';
function pup(o){const W=600,H=1200,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const g=G(scene),HT=o.h||1.9,pl=add(g,new THREE.PlaneGeometry(HT*W/H,HT),new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.4,side:THREE.DoubleSide}),[0,HT/2,0]);pl.castShadow=false;
  const sh=add(g,new THREE.CircleGeometry(.36,28),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.25,depthWrite:false}),[0,.015,0]);sh.rotation.x=-PI/2;sh.scale.set(1,.42,1);
  const P={o,g,pl,c,x,tex,HT,W,H,pose:null,flip:1};return P;}
// pose: {hL:[x,y],hR:[x,y] hand targets (canvas px), tilt, lean, bob, sq (squash), eyes:'open'|'smug'|'happy'|'wide'|'angry', mouth:0..1 open, smile:-1..1, look:[dx,dy], blink, walk (phase), step(amount), brows}
const POSE={
  hips:{hL:[200,770],hR:[400,770]},
  down:{hL:[205,880],hR:[395,880]},
  point:{hL:[196,790],hR:[560,560]},
  pointL:{hL:[40,560],hR:[404,790]},
  wave:{hL:[196,790],hR:[475,300]},
  fist:{hL:[196,790],hR:[455,330]},
  think:{hL:[250,720],hR:[345,560]},
  shrug:{hL:[110,610],hR:[490,610]},
  present:{hL:[120,640],hR:[480,640]},
  hold:{hL:[205,690],hR:[395,690]},
  cross:{hL:[350,690],hR:[250,690]},
  face:{hL:[196,790],hR:[318,318]},
  cheer:{hL:[150,300],hR:[450,300]},
  chin:{hL:[196,790],hR:[330,535]},
};
function ik(S,T,l1,l2,side){let dx=T[0]-S[0],dy=T[1]-S[1],d=Math.hypot(dx,dy);const m=l1+l2-2;if(d>m){dx*=m/d;dy*=m/d;d=m;}d=Math.max(d,Math.abs(l1-l2)+2);
  const a=Math.atan2(dy,dx),b=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));let best=null,bs=-1e9;
  for(const sg of[1,-1]){const ex=S[0]+Math.cos(a+b*sg)*l1,ey=S[1]+Math.sin(a+b*sg)*l1,score=ey+1.2*side*(ex-S[0]);if(score>bs){bs=score;best=[ex,ey];}}
  return [best[0],best[1],S[0]+dx,S[1]+dy];}
function olf(x,f,w=9){x.fillStyle=f;x.fill();x.lineWidth=w;x.strokeStyle=PINK;x.lineJoin='round';x.stroke();}
function pdraw(P,p){const {x,W,H,o}=P;x.clearRect(0,0,W,H);x.save();
  // whole-body lean around the feet, squash & bob
  const sq=p.sq||0;x.translate(300,1170);x.rotate(p.lean||0);x.scale(1+sq*.5,1-sq);x.translate(-300,-1170+(p.bob||0));
  // legs (stick) + boots; walk swings them
  const ph=p.walk||0,st=p.step||0;
  for(const[s,hx]of[[-1,272],[1,328]]){const sw=Math.sin(ph+(s>0?PI:0))*st,lift=Math.max(0,Math.cos(ph+(s>0?PI:0)))*st*28;
    const fx=hx+s*14+sw*70,fy=1128-lift;x.lineCap='round';x.lineWidth=11;x.strokeStyle=PINK;x.beginPath();x.moveTo(hx,895);x.quadraticCurveTo(hx+sw*20,990,fx,fy);x.stroke();
    x.beginPath();x.ellipse(fx+s*14,fy+20,40,22,0,0,2*PI);olf(x,o.boot||'#5a3a22',8);x.beginPath();x.rect(fx+s*14-38,fy+30,76,10);x.fillStyle='#2a1a10';x.fill();
    x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=3;for(let i=0;i<3;i++){x.beginPath();x.moveTo(fx+s*14-12,fy+6+i*7);x.lineTo(fx+s*14+12,fy+4+i*7);x.stroke();}}
  // torso: rounded can, wider at the bottom
  const tt=545,tb=900;x.beginPath();x.moveTo(232,tt);x.lineTo(368,tt);x.quadraticCurveTo(392,tt,394,tt+30);x.lineTo(410,tb-30);x.quadraticCurveTo(412,tb,384,tb);x.lineTo(216,tb);x.quadraticCurveTo(188,tb,190,tb-30);x.lineTo(206,tt+30);x.quadraticCurveTo(208,tt,232,tt);x.closePath();
  olf(x,o.coat,10);x.save();x.clip();
  if(o.shade!==false){x.fillStyle='rgba(0,0,0,.13)';x.fillRect(325,tt,120,tb-tt);}
  if(o.shirt){x.beginPath();x.moveTo(255,tt);x.lineTo(300,tt+110);x.lineTo(345,tt);x.closePath();x.fillStyle=o.shirt;x.fill();}
  if(o.tie){x.beginPath();x.moveTo(300,tt+8);x.lineTo(286,tt+30);x.lineTo(296,tt+120);x.lineTo(300,tt+132);x.lineTo(304,tt+120);x.lineTo(314,tt+30);x.closePath();olf(x,o.tie,5);}
  if(o.lapel){x.lineWidth=7;x.strokeStyle=PINK;x.beginPath();x.moveTo(240,tt);x.lineTo(290,tt+150);x.stroke();x.beginPath();x.moveTo(360,tt);x.lineTo(310,tt+150);x.stroke();}
  if(o.buttons){x.fillStyle=o.buttons;for(const by of[tt+150,tt+200,tt+250]){x.beginPath();x.arc(300,by,9,0,2*PI);x.fill();x.strokeStyle=PINK;x.lineWidth=3;x.stroke();}}
  if(o.badge){x.beginPath();for(let i=0;i<10;i++){const r=i%2?11:24,a=i*PI/5-PI/2;x.lineTo(355+Math.cos(a)*r,tt+75+Math.sin(a)*r);}x.closePath();olf(x,o.badge,4);}
  if(o.belt){x.fillStyle=o.belt;x.fillRect(160,tb-70,280,26);x.fillStyle='#d9b54a';x.fillRect(285,tb-72,30,30);}
  x.restore();
  // head (tilts around the neck)
  x.save();x.translate(300,555);x.rotate(p.tilt||0);x.translate(-300,-555);
  const hx=300,hy=418,R=136;
  if(o.hairBack){x.beginPath();x.ellipse(hx,hy-10,R+10,R+6,0,PI,2*PI);olf(x,o.hairBack,9);}
  x.beginPath();x.ellipse(hx,hy,R,R*.93,0,0,2*PI);olf(x,o.skin||'#ffffff',10);
  const lk=p.look||[0,0],ex=hx+lk[0]*18,ey=hy+6+lk[1]*10,eg=46;
  // eyes
  const eyes=p.eyes||'open',bl=p.blink?1:0;
  for(const s of[-1,1]){const cx=ex+s*eg;
    if(eyes==='happy'||bl){x.lineWidth=8;x.strokeStyle=PINK;x.lineCap='round';x.beginPath();if(bl&&eyes!=='happy'){x.moveTo(cx-14,ey);x.lineTo(cx+14,ey);}else{x.arc(cx,ey+6,15,PI*1.1,PI*1.9);}x.stroke();continue;}
    if(eyes==='wide'){x.beginPath();x.arc(cx,ey-4,24,0,2*PI);olf(x,'#fff',6);x.fillStyle=PINK;x.beginPath();x.arc(cx+lk[0]*5,ey-2,9,0,2*PI);x.fill();continue;}
    x.fillStyle=PINK;x.beginPath();x.ellipse(cx,ey,10,14,0,0,2*PI);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(cx+3,ey-5,3.5,0,2*PI);x.fill();
    if(eyes==='smug'){x.fillStyle=o.skin||'#fff';x.fillRect(cx-16,ey-22,32,20);x.lineWidth=7;x.strokeStyle=PINK;x.beginPath();x.moveTo(cx-17,ey-2+s*0);x.quadraticCurveTo(cx,ey-6,cx+17,ey-2);x.stroke();}
    if(eyes==='angry'){x.lineWidth=8;x.strokeStyle=PINK;x.beginPath();x.moveTo(cx-20*s,ey-30);x.lineTo(cx+16*s,ey-18);x.stroke();}}
  if(p.brows){x.lineWidth=7;x.strokeStyle=PINK;x.lineCap='round';for(const s of[-1,1]){x.beginPath();x.moveTo(ex+s*eg-16,ey-32-p.brows*8);x.quadraticCurveTo(ex+s*eg,ey-38-p.brows*12,ex+s*eg+16,ey-32-p.brows*8);x.stroke();}}
  // blush
  if(o.blush!==false){x.fillStyle='rgba(255,120,120,.35)';for(const s of[-1,1]){x.beginPath();x.ellipse(ex+s*72,ey+40,20,11,0,0,2*PI);x.fill();}}
  // mouth: smile curve, opens into a D shape while talking
  const mo=cl(p.mouth||0),smi=p.smile??.6,my=ey+62,mw=34+smi*8;
  if(mo<.08){x.lineWidth=7;x.strokeStyle=PINK;x.lineCap='round';x.beginPath();x.moveTo(ex-mw+lk[0]*4,my-smi*6);x.quadraticCurveTo(ex,my+smi*20,ex+mw,my-smi*6-(p.smirk||0)*12);x.stroke();}
  else{x.beginPath();x.moveTo(ex-mw,my-4);x.quadraticCurveTo(ex,my-4+smi*4,ex+mw,my-4);x.quadraticCurveTo(ex+mw*.7,my+16+mo*38,ex,my+18+mo*40);x.quadraticCurveTo(ex-mw*.7,my+16+mo*38,ex-mw,my-4);x.closePath();olf(x,'#7a1f1f',6);
    x.save();x.clip();x.fillStyle='#e5646b';x.beginPath();x.ellipse(ex,my+20+mo*40,mw*.55,14+mo*8,0,0,2*PI);x.fill();x.fillStyle='#fff';x.fillRect(ex-mw,my-6,mw*2,9);x.restore();}
  if(o.must){x.beginPath();x.moveTo(ex,my-14);x.bezierCurveTo(ex-30,my-30,ex-70,my-18,ex-74,my+6);x.bezierCurveTo(ex-46,my-2,ex-22,my-4,ex,my-8);x.bezierCurveTo(ex+22,my-4,ex+46,my-2,ex+74,my+6);x.bezierCurveTo(ex+70,my-18,ex+30,my-30,ex,my-14);olf(x,o.must,6);}
  if(o.glasses){x.lineWidth=7;x.strokeStyle=PINK;for(const s of[-1,1]){x.beginPath();x.arc(ex+s*eg,ey,30,0,2*PI);x.stroke();}x.beginPath();x.moveTo(ex-16,ey-4);x.quadraticCurveTo(ex,ey-12,ex+16,ey-4);x.stroke();}
  // hair / hats
  if(o.hair){x.beginPath();x.moveTo(hx-R+4,hy-30);x.bezierCurveTo(hx-R+10,hy-R-30,hx+R-10,hy-R-40,hx+R-2,hy-30);x.bezierCurveTo(hx+80,hy-80,hx+30,hy-70,hx,hy-88);x.bezierCurveTo(hx-40,hy-70,hx-80,hy-80,hx-R+4,hy-30);x.closePath();olf(x,o.hair,9);
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=4;x.beginPath();x.moveTo(hx-60,hy-110);x.quadraticCurveTo(hx,hy-130,hx+60,hy-110);x.stroke();}
  if(o.cap==='police'){x.beginPath();x.moveTo(hx-R-6,hy-70);x.lineTo(hx-R+20,hy-150);x.quadraticCurveTo(hx,hy-185,hx+R-20,hy-150);x.lineTo(hx+R+6,hy-70);x.closePath();olf(x,o.capC||'#1c2a4a',9);
    x.beginPath();x.rect(hx-R-4,hy-92,2*R+8,30);olf(x,'#111522',7);x.beginPath();x.ellipse(hx,hy-62,R*.9,22,0,0,PI);olf(x,'#0d0f16',7);
    x.beginPath();for(let i=0;i<10;i++){const r=i%2?9:20,a=i*PI/5-PI/2;x.lineTo(hx+Math.cos(a)*r,hy-130+Math.sin(a)*r);}x.closePath();olf(x,'#e8c14a',4);}
  if(o.cap==='beret'){x.beginPath();x.ellipse(hx+10,hy-100,R*1.05,46,-.12,0,2*PI);olf(x,o.capC||'#b03a2e',9);x.beginPath();x.arc(hx+14,hy-150,9,0,2*PI);olf(x,o.capC||'#b03a2e',5);}
  x.restore();
  // arms: soft bent sleeves (smooth curve through the elbow), outlined, mitten hands on top
  for(const[s2,key,S]of[[-1,'hL',[222,585]],[1,'hR',[378,585]]]){const T=p[key];const [exx,eyy,hx2,hy2]=ik(S,T,130,125,s2);
    const cx2=exx,cy2=eyy;
    x.lineCap='round';x.lineJoin='round';
    const arm=()=>{x.beginPath();x.moveTo(S[0],S[1]);x.lineTo(exx,eyy);x.lineTo(hx2,hy2);};   // straight upper arm + forearm, rounded elbow
    arm();x.lineWidth=36;x.strokeStyle=PINK;x.stroke();arm();x.lineWidth=21;x.strokeStyle=o.coat;x.stroke();
    if(o.cuff){x.beginPath();x.arc(hx2,hy2,15,0,2*PI);x.fillStyle=o.cuff;x.fill();}
    const ang=Math.atan2(hy2-cy2,hx2-cx2);x.save();x.translate(hx2,hy2);x.rotate(ang);x.beginPath();x.ellipse(12,0,27,23,0,0,2*PI);olf(x,o.glove||'#5a3a22',7);x.beginPath();x.ellipse(2,-s2*19,10,13,s2*.6,0,2*PI);olf(x,o.glove||'#5a3a22',6);x.restore();
    P['hand'+key.slice(1)]=[hx2,hy2];}
  x.restore();P.tex.needsUpdate=true;}
function pmix(a,b,u){const r={...a,...b};for(const k2 of['hL','hR','look'])if(a[k2]&&b[k2])r[k2]=[lerp(a[k2][0],b[k2][0],u),lerp(a[k2][1],b[k2][1],u)];for(const k2 of['tilt','lean','bob','sq','mouth','smile','brows','smirk','step'])r[k2]=lerp(a[k2]||0,b[k2]||0,u);if(u<.5){r.eyes=a.eyes;}return r;}
// beats: [[time, poseName, extra], ...] -> eased blend between beats (.22 s), plus life: breathing, blinks, talking mouth, head bob
const backOut=x2=>{const c1=1.6,c3=c1+1;return 1+c3*Math.pow(x2-1,3)+c1*Math.pow(x2-1,2);};
function prun(P,t,beats,o={}){let i=0;while(i+1<beats.length&&t>=beats[i+1][0])i++;const b=beats[i],a=beats[Math.max(0,i-1)];
  const mk=bt=>({...POSE.hips,...POSE[bt[1]],...bt[2]});let p=mk(b);
  if(i>0){const raw=cl((t-b[0])/.34),u=backOut(raw),pa=mk(a);const r=pmix(pa,p,cl(u,0,1.2));
    for(const k2 of['hL','hR']){const A=pa[k2],Bq=p[k2],dx=Bq[0]-A[0],dy=Bq[1]-A[1],d=Math.hypot(dx,dy)||1,arc=.28*d*Math.sin(PI*cl(raw));
      // hands travel on an arc (never a straight robot line) and overshoot a little before settling
      r[k2]=[A[0]+dx*u+(-dy/d)*arc*(dx>0?1:-1)*.0+(dy/d)*0,A[1]+dy*u-arc];}
    r.tilt=(r.tilt||0)+.05*Math.sin(PI*raw)*Math.sign((p.hR[0]-pa.hR[0])||1);p=r;p.sq=(p.sq||0)+.04*Math.sin(PI*raw);}
  const ph0=o.ph||0,br=Math.sin(t*2.4+ph0);p.bob=(p.bob||0)+br*3;p.sq=(p.sq||0)+br*.006;
  // idle drift: hands are never frozen
  p.hL=[p.hL[0]+4*Math.sin(t*1.7+ph0),p.hL[1]+5*Math.sin(t*2.3+ph0)];p.hR=[p.hR[0]+4*Math.sin(t*1.9+ph0+1),p.hR[1]+5*Math.sin(t*2.1+ph0+2)];
  if(p.wave){p.hR=[p.hR[0]+Math.sin(t*12)*34,p.hR[1]+Math.abs(Math.cos(t*12))*-10];p.tilt=(p.tilt||0)+.05*Math.sin(t*6);}
  if(o.talk){const m=.5+.5*Math.sin(t*15)*Math.sin(t*6.3+1);p.mouth=Math.max(p.mouth||0,m*.85);p.tilt=(p.tilt||0)+.035*Math.sin(t*4.2);p.bob+=Math.abs(Math.sin(t*7))*-5;
    // talking hands: small beats on the stressed syllables
    const bt=Math.max(0,Math.sin(t*5.2+ph0))**3*14;if(p.hR[0]>300)p.hR=[p.hR[0]+bt*.4,p.hR[1]-bt];}
  const bk=(t+ph0*.7)%3.4;p.blink=bk<.12;if(p.blink&&(p.eyes==='happy'))p.blink=false;
  pdraw(P,p);return p;}
// stand in the world at (x,z), turned to face the camera (billboard), optional flip
function pput(P,x,z,o={}){P.g.visible=true;P.g.position.set(x,o.y||0,z);P.g.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z)+(o.yaw||0);P.pl.scale.x=o.flip?-1:1;P.g.scale.setScalar(o.s||1);}
// world position of a hand (for props held by a puppet)
function phand(P,side,out=new THREE.Vector3()){const h=P['hand'+side];if(!h)return out.copy(P.g.position);const u=(h[0]/P.W-.5)*(P.pl.scale.x),v=1-h[1]/P.H;P.pl.updateMatrixWorld(true);return out.set(u*P.HT*P.W/P.H,(v-.5)*P.HT,.01).applyMatrix4(P.pl.matrixWorld);}
