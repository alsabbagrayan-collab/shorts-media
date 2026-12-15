// ===================== CAST PREVIEW (work/cast_preview.js) =====================
// ?mode=lineup[&who=a,b]  ?mode=act&who=pip&act=walk  ?mode=faces[&who=a,b,c]  ?mode=moves&who=pip
const CPM=QS.get('mode')||'lineup',CPW=(QS.get('who')||'').split(',').filter(Boolean),CPA=QS.get('act')||'walk';
useSet('harbor');const CPG=1.2,CPC=[+(QS.get('x')??-3),CPG,4.5];
// default: clean studio floor under the harbour sky (&set=harbor shows the full set)
if(QS.get('set')!=='harbor'){SETS.harbor.g.visible=false;const fl=new THREE.Mesh(new THREE.CircleGeometry(60,64),new THREE.MeshLambertMaterial({map:ctex(256,256,(x,w,h)=>{x.fillStyle='#cfc6b2';x.fillRect(0,0,w,h);x.strokeStyle='rgba(90,80,60,.35)';x.lineWidth=3;for(let i=0;i<=w;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke();}},[60,60])}));fl.rotation.x=-Math.PI/2;fl.position.set(CPC[0],CPG,CPC[2]);fl.receiveShadow=true;scene.add(fl);}
const cpLab=document.createElement('div');cpLab.className='t';cpLab.style.cssText+='left:50%;top:91%;font-size:50px;-webkit-text-stroke:10px #15100c;';document.getElementById('ui').appendChild(cpLab);
const cpGround=(x,z)=>CPG;
function cpCam(p,l,fov=40){camera.fov=fov;camera.updateProjectionMatrix();camera.position.set(...p);camera.lookAt(...l);PU.F.value=camera.position.distanceTo(CAST_V(...l));PU.K.value=5;}
// props
function cpBox(w,h,d,c=0xb8844a){const b=new Bld(),m=GL(c,.6,0),m2=GL(0x7a5430,.6,0);b.box(w,h,d,m,[0,0,0]);for(const y of[-h/2+.02,h/2-.02])for(const z of[-d/2,d/2])b.box(w+.01,.04,.02,m2,[0,y,z]);return b.done(null,INK1);}
function cpLantern(){const g=new THREE.Group(),b=new Bld(),mt=GL(0x2a2a2a,.3,.6);b.cyl(.012,.012,.16,mt,[0,0,0]);b.cyl(.05,.06,.03,mt,[0,.1,0]);b.cyl(.055,.055,.14,GL(0xffd070,.1,0,{emissive:0xffa030,emissiveIntensity:.8}),[0,.19,0]);b.cyl(.06,.05,.04,mt,[0,.28,0]);g.add(b.done(null,INK1));return g;}
function cpSword(){const b=new Bld();b.cyl(.016,.016,.14,GL(0x5a3a20,.5),[0,0,0]);b.box(.16,.025,.03,GL(0xd8b040,.3,.8),[0,.08,0]);b.box(.04,.62,.012,GL(0xdde2ea,.15,.9),[0,.4,0]);return b.done(null,INK1);}
function cpLadder(h=3.2,w=.42,r=.3){const b=new Bld(),m=GL(0xa87a48,.6);for(const k of[1,-1])b.box(.05,h,.05,m,[k*w/2,h/2,0]);for(let y=r;y<h;y+=r)b.cyl(.02,.02,w,m,[0,y,0],[0,0,Math.PI/2]);return b.done(null,INK1);}
function cpBench(h=.45){const b=new Bld(),m=GL(0x8a5a34,.6),mt=GL(0x2a2a2a,.4,.5);b.box(1.4,.05,.42,m,[0,h-.025,0]);for(const x of[-.6,.6])for(const z of[-.16,.16])b.box(.05,h-.05,.05,mt,[x,(h-.05)/2,z]);return b.done(null,INK1);}
const CP_ACTS=['idle','talk','walk','run','sneak','jump','fall','crawl','climb','push','carry','hold','sit','lie','fight','wave','point','cheer'];
let update;
if(CPM==='lineup'){const names=CPW.length?CPW:CAST_NAMES;const L=names.map(n=>mkChar(n));
 // staggered rows, shortest in front, and every character turns on the spot (turntable) under a fixed camera, so every side is shown
 // and nobody overlaps on screen: neighbours in adjacent rows sit in the gaps (lateral spacing > both half widths), and characters in
 // the same column two rows apart are deep enough apart that the front one's head stays below the back one's feet at camera pitch PH
 const PH=.7,cot=1/Math.tan(PH),info=L.map(c=>{c.set('idle',0);c.g.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(c.g),sz=bb.getSize(CAST_V());return {c,h:sz.y,w:Math.max(sz.x,sz.z)*.5+.05};}).sort((a,b)=>a.h-b.h);
 const pat=[];let left=info.length;for(let r=0;left>0;r++){const n=Math.min(left,r%2?2:3);pat.push(n);left-=n;}
 const rows=[];let k=0;for(const n of pat){rows.push(info.slice(k,k+n));k+=n;}
 const ww=Math.max(...info.map(q=>q.w)),sp=2*ww*2.0;let z=0;const rz=[];
 rows.forEach((row,i)=>{if(i===1)z-=1.0;else if(i>1){const f=rows[i-2];z=Math.min(z-1.0,rz[i-2]-Math.max(...f.map(q=>q.h))*cot*1.12);}rz.push(z);
  row.forEach((q,j)=>{const x=(j-(row.length-1)/2)*sp;q.x=x;q.z=z;});});
 const zc=(rz[0]+rz[rz.length-1])/2;info.forEach(q=>q.c.g.position.set(CPC[0]+q.x,CPG,CPC[2]+q.z-zc));
 const fov=40,W=sp*2+2*ww+.5,D=rz[0]-rz[rz.length-1],hf=Math.atan(Math.tan(fov/2*Math.PI/180)*9/16),R=Math.max(W/2/Math.tan(hf)+D*.5*Math.cos(PH),(D*Math.sin(PH)+2.2)/2/Math.tan(fov/2*Math.PI/180)+D*.5)*.97,cy=CPG+.35;
 update=t=>{const a=t<8?t/8*2*Math.PI:0;L.forEach((c,i)=>{c.g.rotation.y=a;c.set('idle',t);c.face(['neutral','happy','smug','think'][i%4]);});
  if(t<8)cpCam([CPC[0],cy+R*Math.sin(PH),CPC[2]+R*Math.cos(PH)],[CPC[0],cy,CPC[2]],fov);else cpCam([CPC[0]+.01,CPG+R*1.05,CPC[2]+.6],[CPC[0],CPG,CPC[2]],48);
  cpLab.textContent=t<8?'turn '+Math.round(t/8*360)+'°':'top';setTick(t,camera.position.y>20);};}
else if(CPM==='act'){const who=CPW[0]||'pip',c=mkChar(who);c.g.position.set(CPC[0],CPG,CPC[2]);let prop=null,o={ground:cpGround};const H=c.d.H||1;
 if(CPA==='carry'){prop=cpBox(.42,.3,.32);c.hold(prop,'C');}
 if(CPA==='hold'){prop=cpLantern();c.hold(prop,'R');}
 if(CPA==='fight'||CPA==='sword'){if(CPA==='sword'){prop=cpSword();c.hold(prop,'R');}}
 if(CPA==='push'){const b=cpBox(.9,.9,.9);scene.add(b);b.position.set(CPC[0],CPG+.45,CPC[2]+(c.d.armL*.82+.1+c.d.pd*.5)+.45);o.dist=c.d.armL*.82+.1+c.d.pd*.5;o.speed=0;}
 if(CPA==='sit'){const bn=cpBench(c.d.sh+c.d.an+.01);scene.add(bn);bn.position.set(CPC[0],CPG,CPC[2]-.05);}
 if(CPA==='climb'){const ld=cpLadder();scene.add(ld);ld.position.set(CPC[0],CPG,CPC[2]+c.d.cr*c.d.cd+.22);}
 const path=[[CPC[0]-4,CPC[2]-.5],[CPC[0]-1,CPC[2]],[CPC[0]+1.5,CPC[2]+2],[CPC[0]+4,CPC[2]+2.5]];
 update=t=>{const a=Math.floor(t)*Math.PI/4+(t%1)*.2;let foc=CAST_V(...c.g.position.toArray());
  if(CPA==='walkpath'||CPA==='runpath'){walkTo(c,t,path,CPA==='runpath'?4:1.3,cpGround);foc=c.g.position.clone();}
  else if(CPA==='climb')climbTo(c,t*.6,{base:[CPC[0],CPG,CPC[2]],height:2.2,speed:.5});
  else{c.set(CPA==='sword'?'hold':CPA,t,o);}
  if(CPA==='talk')c.face('talk');else if(CPA==='cheer')c.face('happy');else if(CPA==='fight'||CPA==='push')c.face('determined');else if(CPA==='fall')c.face('scared');else if(CPA==='lie')c.face('sleepy');
  const R=+(QS.get('r')??(H*1.55+.9));
  const yy=QS.get('top')?R*1.5:Math.max(.5,H*.55+.2+Math.sin(a*1.3)*.4);cpCam([foc.x+Math.sin(a)*R,foc.y+yy,foc.z+Math.cos(a)*R],[foc.x,(CPA==='climb'?c.g.position.y:foc.y)+(CPA==='lie'||CPA==='crawl'?.3:H*.48),foc.z],38);
  cpLab.textContent=who+' · '+CPA+' · '+Math.round(Math.floor(t)*45)+'°';setTick(t,false);};}
else if(CPM==='faces'){const names=(CPW.length?CPW:['pip','ada','grumble']).slice(0,3);const L=names.map((n,i)=>{const c=mkChar(n);c.g.position.set(CPC[0]+(i-1)*4,CPG,CPC[2]);return c;});
 const FX=Object.keys(CAST_FX);
 update=t=>{const i=Math.floor(t)%FX.length,e=FX[i],q=Math.floor(t/FX.length)%2;L.forEach(c=>{c.set(e==='talk'?'talk':'idle',i*.37+(e==='talk'?t:0),{});c.face(e,{blink:false});});
  const yaw=q?.6:0;CP_PANELS=L.map(c=>{c.g.updateMatrixWorld(true);const hp=c.B.head.getWorldPosition(CAST_V());hp.y+=c.d.hr*.15;return [[hp.x+Math.sin(yaw)*1.9,hp.y+.06,hp.z+Math.cos(yaw)*1.9],[hp.x,hp.y,hp.z]];});
  cpCam(...CP_PANELS[0],24);cpLab.textContent=e+(q?' (3/4)':'');setTick(t,false);};}
else if(CPM!=='probe'){const VW=CPM==='views',who=CPW[0]||'pip',c=mkChar(who);c.g.position.set(CPC[0],CPG,CPC[2]);const H=c.d.H||1;const box=cpBox(.42,.3,.32),lan=cpLantern(),crate=cpBox(.9,.9,.9),bench=cpBench(c.d.sh+c.d.an+.01),lad=cpLadder();scene.add(crate,bench,lad);
 const ACTS=c.D.quad?['idle','walk','run','sit','lie','talk']:CP_ACTS;
 update=t=>{const i=VW?(QS.get('act')?Math.max(0,ACTS.indexOf(CPA)):Math.floor(t)%ACTS.length):Math.floor(t/3)%ACTS.length,a=ACTS[i],lt=VW?(QS.get('act')?t:.4+(t%1)*2):t%3;crate.visible=a==='push';bench.visible=a==='sit';lad.visible=a==='climb';
  c.g.position.set(CPC[0],CPG,CPC[2]);c.g.rotation.y=0;if(a==='carry'&&!c.held.C)c.hold(box,'C');if(a!=='carry'&&c.held.C)c.drop('C');box.visible=a==='carry';
  if(a==='hold'&&!c.held.R)c.hold(lan,'R');if(a!=='hold'&&c.held.R)c.drop('R');lan.visible=a==='hold';
  const o={ground:cpGround};if(a==='push'){o.dist=c.d.armL*.82+.1+c.d.pd*.5;o.speed=0;crate.position.set(CPC[0],CPG+.45,CPC[2]+o.dist+.45);}
  if(a==='sit')bench.position.set(CPC[0],CPG,CPC[2]-.05);if(a==='climb')lad.position.set(CPC[0],CPG,CPC[2]+c.d.cr*c.d.cd+.22);
  if(a==='climb')climbTo(c,lt,{base:[CPC[0],CPG,CPC[2]],height:2,speed:.45});else c.set(a,lt,o);
  c.face({talk:'talk',cheer:'happy',fight:'angry',fall:'scared',lie:'sleepy',sneak:'smug',push:'determined',jump:'happy',run:'determined',wave:'happy',point:'think',crawl:'confused',carry:'tired',sit:'neutral'}[a]||'neutral');
  if(VW){c.g.updateMatrixWorld(true);const hp=(c.B.hips||c.B.body).getWorldPosition(CAST_V()),ty=(a==='lie'||a==='crawl')?hp.y:Math.max(hp.y,c.g.position.y+H*.5),Rv=Math.max(H,a==='lie'||a==='crawl'?H*1.15:0)*2.05+.35;
   CP_PANELS=[0,1,2,3].map(j=>[[hp.x+Math.sin(j*Math.PI/2)*Rv,ty+Rv*.2,hp.z+Math.cos(j*Math.PI/2)*Rv],[hp.x,ty,hp.z]]).concat([[[hp.x+.01,ty+Rv*1.1,hp.z+.3],[hp.x,ty,hp.z]]]);cpLab.textContent=who+' · '+a;setTick(t,false);return;}
  const an=t*.35,R=H*1.7+1,fy=c.g.position.y;c.g.updateMatrixWorld(true);const hp=(c.B.hips||c.B.body||c.g).getWorldPosition(CAST_V());const ty=(a==='lie'||a==='crawl'||a==='climb')?hp.y+.1:fy+H*.45;cpCam([hp.x+Math.sin(an)*R,ty+H*.25+.2,hp.z+Math.cos(an)*R],[hp.x,ty,hp.z],38);cpLab.textContent=who+' · '+a;setTick(t,false);};}

if(CPM==='dbg'){const c=mkChar(CPW[0]||'val');for(const t of[0,.25,.5,.75]){const P=castPose(c,CPA,t,{});const a=P.hR.slice();castAvoid(c,P);c.set(CPA,t,{});const S=c.B.shR.getWorldPosition(CAST_V()),E=c.B.faR.getWorldPosition(CAST_V()),W=c.B.hdR.getWorldPosition(CAST_V());
 console.error('DBG t'+t+' pre '+a.map(v=>v.toFixed(3))+' post '+P.hR.map(v=>v.toFixed(3))+' sh '+S.toArray().map(v=>v.toFixed(3))+' el '+E.toArray().map(v=>v.toFixed(3))+' wr '+W.toArray().map(v=>v.toFixed(3)));}update=t=>{setTick(t,false);};}
// ?mode=probe : numeric checks printed to the console (carry contact, foot ground contact per action)
if(CPM==='probe'){const out=[];const names=CPW.length?CPW:CAST_NAMES.filter(n=>!CAST[n].quad);
 for(const n of names){const c=mkChar(n);c.g.position.set(0,0,0);const box=cpBox(.42,.3,.32);c.hold(box,'C');const r={n};
  for(const t of[0,.7,1.4]){c.set('carry',t);c.g.updateMatrixWorld(true);box.updateMatrixWorld(true);const inv=box.matrixWorld.clone().invert();
   for(const s of 'LR'){const pc=c.B['hd'+s].localToWorld(CAST_V(0,-c.d.pl*.5,0)).applyMatrix4(inv);(r['c'+s]=r['c'+s]||[]).push([pc.x,pc.y,pc.z].map(v=>+v.toFixed(3)));}}
  c.drop('C');scene.remove(box);
  for(const a of['idle','walk','run','sneak','push','carry','hold','fight','wave','point','cheer','talk','sit']){let mn=1e9,mx=-1e9;for(let t=0;t<2;t+=.1){c.set(a,t,{ground:()=>0});const y=c.footY;mn=Math.min(mn,y);mx=Math.max(mx,y);}r[a]=[+mn.toFixed(3),+mx.toFixed(3)];}
  out.push(r);scene.remove(c.g);}
 console.error('PROBE '+JSON.stringify(out));update=t=>{setTick(t,false);};}
let CP_PANELS=null;
window.renderAt=t=>{update(t);renderer.setRenderTarget(RT);
 if(CP_PANELS){const W=RT.width,Hh=RT.height,n=CP_PANELS.length,h=Math.floor(Hh/n),asp=camera.aspect;RT.scissorTest=true;
  CP_PANELS.forEach((pp,i)=>{const y=Hh-(i+1)*h;RT.viewport.set(0,y,W,h);RT.scissor.set(0,y,W,h);renderer.setRenderTarget(RT);camera.aspect=W/h;cpCam(pp[0],pp[1],24);renderer.render(scene,camera);});
  RT.scissorTest=false;RT.viewport.set(0,0,W,Hh);RT.scissor.set(0,0,W,Hh);camera.aspect=asp;camera.updateProjectionMatrix();}
 else renderer.render(scene,camera);
 renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CPDBG={walkTo,mkChar,CAST_V,scene,cpGround,THREE};window.CUES=[];window.ready=true;
