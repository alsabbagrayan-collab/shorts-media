// ===== Forger Short part A (0 - 35.07 s): one shot per sentence, whip cuts on place changes =====
const A2={};{
  // labels (created once)
  A2.free=label('FREE',50,28,150,ph('For free.'),ph('Then he did'),'gbadge');
  A2.nos=label('NO SISTER',30,13,110,ph('sister.',1),ph('You see,'),'badge');
  A2.fake=label('FAKE',50,13,150,ph('fake.'),ph('He painted them'),'badge',-8);
  // paintings of our own: wall set, studio canvas, coffee-stained copy
  A2.wall=['lady','land','vase','abs'].map(k2=>painting(k2,{w:.7}));
  A2.easelCv=painting('land',{w:.66});A2.clean=painting('lady',{w:.6});A2.stain=painting('lady',{w:.6,stain:1});
  A2.own=[...A2.wall,A2.easelCv,A2.clean,A2.stain];
  // studio easel (wood legs, ledge) built from boxes
  const g=G(scene);g.visible=false;const wd=TBM(0x9a6a3a);
  for(const[a,b,r]of[[-.32,0,.12],[.32,0,-.12]]){const l=add(g,new THREE.BoxGeometry(.05,1.9,.05),wd,[a,.95,b],new THREE.BoxGeometry(.07,1.92,.07));l.rotation.z=r;}
  const bl=add(g,new THREE.BoxGeometry(.05,1.8,.05),wd,[0,.9,-.35],new THREE.BoxGeometry(.07,1.82,.07));bl.rotation.x=-.2;
  add(g,new THREE.BoxGeometry(.8,.05,.12),wd,[0,.78,.04],new THREE.BoxGeometry(.82,.07,.14));A2.easel=g;
  // small paint table with jars
  const tb=G(scene);tb.visible=false;add(tb,new THREE.BoxGeometry(.7,.05,.45),TBM(0x8a5a2b),[0,.7,0],new THREE.BoxGeometry(.72,.07,.47));
  for(const[a,b]of[[-.3,-.18],[.3,-.18],[-.3,.18],[.3,.18]])add(tb,new THREE.BoxGeometry(.05,.7,.05),TBM(0x6a4422),[a,.35,b],new THREE.BoxGeometry(.07,.72,.07));
  [[0xe53935,-.2],[0x1e63c9,-.05],[0xf2c230,.1]].forEach(([c,a])=>add(tb,new THREE.CylinderGeometry(.05,.05,.12,14),TBM(c),[a,.79,.05],new THREE.CylinderGeometry(.062,.062,.13,14)));
  add(tb,new THREE.BoxGeometry(.3,.02,.2),TBM(0xf4efe4),[.18,.735,-.08],new THREE.BoxGeometry(.32,.03,.22));A2.table=tb;
  // thought bubble with the 'sister', and a red X over it
  const bub=ctex(512,512,(x,w,h)=>{x.lineWidth=14;x.strokeStyle='#1a1210';x.fillStyle='#fff';
    const cs=[[256,220,150],[150,250,90],[360,250,95],[200,150,90],[320,150,90],[256,320,90]];for(const[a,b,r]of cs){x.beginPath();x.arc(a,b,r+7,0,2*PI);x.fillStyle='#1a1210';x.fill();}for(const[a,b,r]of cs){x.beginPath();x.arc(a,b,r-7,0,2*PI);x.fillStyle='#fff';x.fill();}
    for(const[a,b,r]of[[110,420,26],[70,470,16]]){x.beginPath();x.arc(a,b,r,0,2*PI);x.fillStyle='#fff';x.fill();x.stroke();}
    x.fillStyle='#a4472b';x.beginPath();x.ellipse(256,230,92,110,0,0,2*PI);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.ellipse(256,215,66,62,0,0,2*PI);x.fill();x.stroke();
    x.fillStyle='#1a1210';x.beginPath();x.arc(234,212,7,0,2*PI);x.arc(278,212,7,0,2*PI);x.fill();x.lineWidth=7;x.beginPath();x.arc(256,232,22,.2*PI,.8*PI);x.stroke();
    x.fillStyle='#2f8f6a';x.beginPath();x.moveTo(200,276);x.lineTo(312,276);x.lineTo(336,330);x.lineTo(176,330);x.closePath();x.fill();x.lineWidth=10;x.stroke();});
  A2.bubble=new THREE.Mesh(new THREE.PlaneGeometry(.9,.9),new THREE.MeshBasicMaterial({map:bub,transparent:true,depthWrite:false}));scene.add(A2.bubble);A2.bubble.visible=false;A2.bubble.renderOrder=5;
  const xt=ctex(256,256,(x,w,h)=>{x.lineCap='round';for(const[c,lw]of[['#1a1210',58],['#e53935',36]]){x.strokeStyle=c;x.lineWidth=lw;x.beginPath();x.moveTo(50,50);x.lineTo(206,206);x.moveTo(206,50);x.lineTo(50,206);x.stroke();}});
  // overlays drawn on a puppet's own plane (follow it exactly): clerical collar + cross, collector's top hat
  const ovl=(w,h,cx,cy,fn)=>{const tx=ctex(w*2,h*2,(x)=>{x.scale(2,2);fn(x);});const m=new THREE.Mesh(new THREE.PlaneGeometry(w/720*1.14,h/1200*1.9),new THREE.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.3,side:THREE.DoubleSide}));m.position.set((cx/720-.5)*1.14,(.5-cy/1200)*1.9,.006);return m;};
  const INK='#1a1210';
  A2.priest=pup({...OUTFIT.forger,coat:'#1c1c22',tie:0,lapel:0,pocketSq:0,buttons:'#3a3a44',flaps:0,glove:'#f4f1ea'});
  A2.priest.pl.add(ovl(200,200,360,660,x=>{x.lineJoin='round';x.fillStyle='#111114';x.strokeStyle=INK;x.lineWidth=6;x.beginPath();x.rect(44,18,112,26);x.fill();x.stroke();
    x.fillStyle='#ffffff';x.beginPath();x.rect(86,20,28,22);x.fill();x.lineWidth=4;x.stroke();
    x.strokeStyle='#e8c14a';x.lineWidth=3;x.beginPath();x.moveTo(60,44);x.lineTo(100,92);x.lineTo(140,44);x.stroke();
    x.beginPath();x.rect(94,88,12,52);x.rect(80,100,40,11);x.fillStyle='#e8c14a';x.fill();x.strokeStyle=INK;x.lineWidth=4;x.stroke();}));
  A2.hat=ovl(260,190,360,288,x=>{x.lineJoin='round';x.strokeStyle=INK;x.lineWidth=8;x.fillStyle='#1d1d24';x.beginPath();x.rect(72,12,116,136);x.fill();x.stroke();
    x.fillStyle='#c62828';x.fillRect(76,112,108,24);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=5;x.beginPath();x.moveTo(88,24);x.lineTo(88,104);x.stroke();
    x.fillStyle='#1d1d24';x.strokeStyle=INK;x.lineWidth=8;x.beginPath();x.ellipse(130,152,124,20,0,0,2*PI);x.fill();x.stroke();});
  F2.forger.pl.add(A2.hat);A2.hat.visible=false;
  // long shiny red classic car with fins, chrome bumpers, round lights, white-wall wheels (in the street place)
  {const cg=G(PL2.street.g),red=TBM(0xd8322a),chrome=TBM(0xe4e9ef),blk=TBM(0x1c1c20),wht=TBM(0xf6f4ee);
    const sh=new THREE.Shape();[[-1.42,.25],[-1.47,.52],[-1.42,.6],[-1.28,.8],[-1.05,.64],[-.6,.66],[-.38,.98],[.36,.98],[.6,.68],[1.3,.62],[1.44,.5],[1.42,.25]].forEach(([a,b],i)=>i?sh.lineTo(a,b):sh.moveTo(a,b));sh.closePath();
    const bg=new THREE.ExtrudeGeometry(sh,{depth:1.0,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2});bg.translate(0,0,-.5);
    const body=new THREE.Mesh(bg,red);body.castShadow=true;cg.add(body);const ol=new THREE.Mesh(bg,OUTM);ol.scale.set(1.015,1.025,1.04);ol.position.y=-.005;cg.add(ol);
    const wsh=new THREE.Shape();[[-.52,.7],[-.34,.93],[.33,.93],[.53,.7]].forEach(([a,b],i)=>i?wsh.lineTo(a,b):wsh.moveTo(a,b));wsh.closePath();
    for(const z of[-.545,.545]){const w=new THREE.Mesh(new THREE.ShapeGeometry(wsh),new THREE.MeshBasicMaterial({color:0x9fd6f0,side:THREE.DoubleSide}));w.position.z=z;cg.add(w);
      add(cg,new THREE.BoxGeometry(2.6,.03,.02),chrome,[0,.47,z]);}
    const ws=new THREE.Mesh(new THREE.BoxGeometry(.4,.012,.96),new THREE.MeshBasicMaterial({color:0x9fd6f0}));ws.position.set(.49,.84,0);ws.rotation.z=-.9;cg.add(ws);
    for(const x2 of[1.5,-1.53])add(cg,new THREE.BoxGeometry(.08,.13,1.12),chrome,[x2,.3,0],new THREE.BoxGeometry(.1,.15,1.14));
    for(const z of[-.34,.34]){const hl=add(cg,new THREE.SphereGeometry(.085,16,12),TBM(0xfff6c8),[1.43,.52,z],new THREE.SphereGeometry(.1,16,12));add(cg,new THREE.ConeGeometry(.05,.14,10),TBM(0xff3030),[-1.3,.78,z*1.3]);}
    add(cg,new THREE.BoxGeometry(.04,.12,.7),chrome,[1.45,.38,0]);
    for(const[a,b]of[[-.88,-.5],[.88,-.5],[-.88,.5],[.88,.5]]){const w=add(cg,new THREE.CylinderGeometry(.22,.22,.16,24),blk,[a,.22,b],new THREE.CylinderGeometry(.235,.235,.17,24));w.rotation.x=PI/2;
      const ww=add(cg,new THREE.CylinderGeometry(.15,.15,.172,24),wht,[a,.22,b]);ww.rotation.x=PI/2;const hc=add(cg,new THREE.CylinderGeometry(.075,.075,.18,16),chrome,[a,.22,b]);hc.rotation.x=PI/2;}
    cg.position.set(.35,0,.2);cg.rotation.y=-.9;A2.car=cg;}
  // red FAKE stamps on the wall paintings
  {const st=ctex(512,256,(x,w,h)=>{x.translate(w/2,h/2);x.rotate(-.12);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(-210,-80,420,160);x.strokeStyle='#d62828';x.lineWidth=22;x.strokeRect(-210,-80,420,160);x.lineWidth=6;x.strokeRect(-190,-62,380,124);x.font='900 120px Anton, Impact, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#d62828';x.fillText('FAKE',0,6);});
    A2.stamps=A2.wall.map(p=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.78,.39),new THREE.MeshBasicMaterial({map:st,transparent:true,depthWrite:false}));m.position.set(0,0,.04);m.rotation.z=-.15;p.add(m);m.visible=false;return m;});}
  A2.x=new THREE.Mesh(new THREE.PlaneGeometry(.6,.6),new THREE.MeshBasicMaterial({map:xt,transparent:true,depthWrite:false}));scene.add(A2.x);A2.x.visible=false;A2.x.renderOrder=6;
}
// move a painting from one puppet's hands to another's (u 0..1)
function handOver(pg,A,B,u,o={}){holdPaint(A,pg,o);const p1=pg.position.clone();holdPaint(B,pg,o);pg.position.lerpVectors(p1,pg.position,ez(cl(u)));pg.position.y+=Math.sin(PI*cl(u))*.06;}
function faceCam(m){m.quaternion.copy(camera.quaternion);}
const TA={walk:0,free:ph('For free.'),again:ph('Then he did'),another1:ph('At another museum.'),another2:ph('And another.'),priest:ph('Sometimes he dressed'),cad:ph('Sometimes he pulled'),told:ph('He told one'),never:ph('He never had'),see:ph('You see,'),fakeW:ph('fake.'),painted:ph('He painted them'),old:ph('To make them'),spilled:ph('spilled'),loved:ph('And the museums'),hung:ph('They hung'),dinners:ph('and threw him')};
const CUTS_A=[TA.free,TA.again,TA.another1,TA.another2,TA.priest,TA.cad,TA.told,TA.never,TA.see,TA.painted,TA.old,TA.loved,TA.hung,TA.dinners];
function shotA(t){A2.own.forEach(p=>p.visible=false);A2.easel.visible=A2.table.visible=A2.bubble.visible=A2.x.visible=false;A2.car.visible=false;A2.hat.visible=false;A2.priest.g.visible=false;A2.stamps.forEach(m=>m.visible=false);
  const F=F2.forger;let S;
  if(t<TA.free){// 1: walks in holding the lady, hands it to the director
    S=place('museum',t);const u=t,wk=cl(u/1.55),fx=lerp(-.72,-.32,ez(wk));SK.move([-.4,1.05,3.3,-.2,1.15,0],[0,1.05,3.0,0,1.15,0],u/3.4,t);
    pput(F,fx,.3);prun(F,u,wk<1?[[0,'hold',{walk:1,dir:1,eyes:'happy',smile:.8,noSwing:1}]]:[[0,'hold',{eyes:'smug',smirk:1,turn:.4}],[.5,'present',{eyes:'happy',mouth:.5,smile:1,turn:.4}]],{ph:0});
    pput(F2.director,.36,.2);prun(F2.director,u,[[0,'hips',{eyes:'open',turn:-.4}],[1.9,'hold',{eyes:'wide',brows:1,mouthS:'O',mouth:.5,turn:-.3}]],{ph:2});
    const hu=cl((u-1.7)/.6);if(hu<=0)holdPaint(F,PT2.lady,{dy:-.32});else handOver(PT2.lady,F,F2.director,hu,{dy:-.32});}
  else if(t<TA.again){// 2: 'For free.' director stunned
    S=place('museum',t);const u=t-TA.free;SK.move([.3,1.2,2.0,.3,1.25,0],[.32,1.22,1.75,.32,1.27,0],u/1.1,t);
    pput(F2.director,.32,.2);prun(F2.director,u,[[0,'hold',{eyes:'wide',mouthS:'O',mouth:.9,brows:1.2,mark:'!',turn:-.2}]],{ph:2});holdPaint(F2.director,PT2.lady,{dy:-.32});
    }
  else if(t<TA.priest){// 3: again, another museum, and another (quick cuts: new painting + new staff each time)
    S=place('museum',t);const k=t<TA.another1?0:t<TA.another2?1:2,t0=[TA.again,TA.another1,TA.another2][k],u=t-t0,pg=[PT2.land,PT2.vase,PT2.abs][k],who=[F2.curator,F2.guard,F2.director][k];
    const cams=[[[-.6,1.05,3.2,-.1,1.15,0],[-.4,1.05,2.95,0,1.15,0]],[[.6,1.05,3.2,.1,1.15,0],[.4,1.05,2.95,0,1.15,0]],[[0,1.3,3.4,0,1.15,0],[0,1.1,3.0,0,1.15,0]]][k];SK.move(cams[0],cams[1],u/1.6,t);
    pput(F,-.32,.3);prun(F,u,[[0,'hold',{eyes:'happy',mouth:.5,smile:1,turn:.4}],[.35,'present',{eyes:'smug',smirk:1,turn:.4}]],{ph:k});
    pput(who,.36,.2);prun(who,u,[[0,'hips',{eyes:'wide',mouthS:'O',mouth:.6,brows:1,turn:-.4}],[.5,'hold',{eyes:'happy',mouth:.8,smile:1,blush:.6,turn:-.3}]],{ph:2+k});
    handOver(pg,F,who,cl((u-.2)/.5),{dy:-.32});}
  else if(t<TA.cad){// 4: dressed as a priest
    S=place('museum',t);const u=t-TA.priest;SK.move([0,1.05,3.2,0,1.15,0],[-.1,1.05,2.9,-.05,1.15,0],u/2,t);
    const PR=A2.priest;pput(PR,-.32,.3);prun(PR,u,[[0,'hold',{eyes:'closed',smile:.4,turn:.3}],[1.1,'hold',{eyes:'smug',smirk:1,turn:.3}]],{ph:1});holdPaint(PR,PT2.lady2,{dy:-.42});
    pput(F2.curator,.36,.1);prun(F2.curator,u,[[0,'hips',{eyes:'open',turn:-.4}],[.9,'present',{eyes:'happy',mouth:.6,smile:1,turn:-.4}]],{ph:3});}
  else if(t<TA.told){// 5: red Cadillac, rich collector
    S=place('street',t);const u=t-TA.cad;SK.move([.15,1.05,6.6,.4,1.05,.2],[.3,1.05,6.1,.4,1.05,.2],u/3.6,t);A2.car.visible=true;A2.hat.visible=true;
    pput(F,-.38,1.35);prun(F,u,[[0,'hips',{eyes:'smug',smirk:1,turn:.3}],[1.2,'show',{prop:'money',eyes:'smug',smirk:1,turn:.3}],[2.4,'present',{eyes:'happy',mouth:.6,smile:1,turn:.3}]],{ph:1});}
  else if(t<TA.never){// 6: tells one museum it came from his late sister
    S=place('museum',t);const u=t-TA.told;SK.move([.25,1.1,3.1,0,1.15,0],[.05,1.1,2.8,-.05,1.15,0],u/3.5,t);
    pput(F,-.32,.3);prun(F,u,[[0,'down',{eyes:'sad',smile:-.4,brows:.6,turn:.4,hR:[338,650],touch:1}],[1.4,'down',{eyes:'sad',tears:.9,frown:1,turn:.4,hR:[338,650],touch:1}]],{talk:1,ph:1});
    pput(F2.director,.36,.1);prun(F2.director,u,[[0,'hold',{eyes:'open',brow:'sad',smile:.1,turn:-.4}],[1.8,'hold',{eyes:'open',brow:'sad',smile:-.1,turn:-.4,tilt:.08}]],{ph:2});holdPaint(F2.director,PT2.vase,{dy:-.36});}
  else if(t<TA.see){// 7: he never had a sister: thought bubble, then a big red X
    S=place('museum',t);const u=t-TA.never;SK.move([-.15,1.35,2.9,-.15,1.5,0],[-.15,1.35,2.6,-.15,1.52,0],u/1.6,t);
    pput(F,-.45,.3);prun(F,u,[[0,'hips',{eyes:'smug',smirk:1,turn:.3}],[.7,'hips',{eyes:'happy',mouth:.4,smile:1,turn:.3}]],{ph:1});
    const b=A2.bubble;b.visible=true;faceCam(b);const s=backOut(cl(u/.3));b.scale.setScalar(Math.max(.01,s));b.position.set(.12,2.0,.3);b.scale.multiplyScalar(.85);
    if(t>ph('sister.',1)){const v=backOut(cl((t-ph('sister.',1))/.22));A2.x.visible=true;faceCam(A2.x);A2.x.scale.setScalar(Math.max(.01,v));A2.x.position.set(.12,2.0,.34);}}
  else if(t<TA.painted){// 8: every single painting was fake: pan along the wall of his gifts
    S=place('museum',t);const u=t-TA.see;SK.move([-.1,1.5,1.9,0,1.75,-3.9],[.1,1.5,1.6,0,1.75,-3.9],u/3.1,t);
    const tt3=[ph('every'),ph('single'),ph('painting',1)];
    A2.wall.forEach((p,i)=>{if(i>2)return;p.visible=true;p.position.set(-.85+i*.85,2.2,-3.7);p.rotation.set(0,0,0);p.scale.setScalar(.95);const v=t-tt3[i];if(v>0){const m=A2.stamps[i];m.visible=true;m.scale.setScalar(Math.max(.01,(v<.18?1.8-.8*backOut(v/.18):1)+(t>TA.fakeW?.12*Math.exp(-(t-TA.fakeW)*6):0)));}});
    pput(F,.38,-.6);prun(F,u,[[0,'hips',{eyes:'smug',smirk:1,turn:-.2}]],{ph:1});pput(F2.director,-.38,-.6);prun(F2.director,u,[[0,'hips',{eyes:'open'}],[TA.fakeW-TA.see,'scared',{}]],{ph:2});}
  else if(t<TA.old){// 9: painted them himself, at home (cluttered studio)
    S=place('classroom',t);const u=t-TA.painted;SK.move([.2,1.1,3.0,0,1.15,0],[-.1,1.05,2.7,0,1.15,0],u/2.4,t);
    A2.easel.visible=true;A2.easel.position.set(.32,0,0);A2.easel.rotation.y=-.35;const cv=A2.easelCv;cv.visible=true;cv.position.set(.29,1.22,.06);cv.rotation.set(-.08,-.35,0);cv.scale.setScalar(1);
    A2.table.visible=true;A2.table.position.set(-.9,0,-.4);
    pput(F,-.26,.45);prun(F,u,[[0,'point',{eyes:'smug',smirk:1,turn:.5,look:[.6,0]}],[.8,'point',{eyes:'happy',smile:1,turn:.5,look:[.6,0],hR:[600,600]}],[1.4,'point',{eyes:'smug',smirk:1,turn:.5,look:[.6,0]}]],{ph:1});}
  else if(t<TA.loved){// 10: instant coffee makes them look old
    S=place('classroom',t);const u=t-TA.old,sp=t>TA.spilled+.6;SK.move([0,1.15,2.9,0,1.1,0],[.1,1.1,2.6,.05,1.05,0],u/3.4,t);
    A2.table.visible=true;A2.table.position.set(.45,0,.25);const pg=sp?A2.stain:A2.clean;pg.visible=true;pg.position.set(.45,1.15,.12);pg.rotation.set(-.22,0,0);pg.scale.setScalar(1);
    pput(F,-.24,.35);prun(F,u,[[0,'hold',{prop:'cup',propHand:'R',eyes:'smug',smirk:1,turn:.5,look:[.6,.6]}],[TA.spilled-TA.old,'show',{prop:'cup',propHand:'R',hR:[470,700],eyes:'happy',smile:1,mouth:.5,turn:.5,look:[.6,.8]}],[TA.spilled-TA.old+1.2,'hips',{eyes:'smug',smirk:1,turn:.3,mark:'!'}]],{ph:1});}
  else if(t<TA.hung){// 11a: the museums loved him
    S=place('museum',t);const u=t-TA.loved;SK.move([0,1.25,3.8,0,1.15,0],[0,1.15,3.4,0,1.15,0],u/2,t);
    pput(F,0,.4);prun(F,u,[[0,'hips',{eyes:'happy',smile:1,mouth:.4,blush:1}]],{ph:1});
    pput(F2.director,-.58,.1);prun(F2.director,u,[[0,'clap',{eyes:'happy',mouth:.8,smile:1}]],{ph:2});
    pput(F2.curator,.58,.1);prun(F2.curator,u,[[0,'cheer',{eyes:'happy',mouth:1,smile:1}]],{ph:3});
    pput(F2.guard,.95,-.7);prun(F2.guard,u,[[0,'clap',{eyes:'happy',mouth:.6,smile:1}]],{ph:4});}
  else if(t<TA.dinners){// 11b: hung his gifts on their walls
    S=place('museum',t);const u=t-TA.hung;SK.move([-.3,1.45,2.6,-.1,1.4,-3.9],[0,1.4,2.3,-.05,1.4,-3.9],u/1.9,t);
    A2.wall.forEach((p,i)=>{if(i<3){p.visible=true;p.position.set(-1.25+i*1.25,1.6+(i===1?Math.max(0,.4-u*.8):0),-3.7);p.rotation.set(0,0,0);p.scale.setScalar(1.45);}});
    pput(F2.curator,.42,-.5);prun(F2.curator,u,[[0,'present',{eyes:'happy',mouth:.6,smile:1,turn:-.4}]],{ph:3});pput(F,-.5,-.5);prun(F,u,[[0,'hips',{eyes:'smug',smirk:1,turn:.4}]],{ph:1});}
  else{// 11c: threw him dinners to say thank you
    S=place('diner',t);const u=t-TA.dinners;SK.move([0,1.15,3.5,0,1.15,0],[-.05,1.1,3.2,-.05,1.15,0],u/2.3,t);
    pput(F,-.2,.3);prun(F,u,[[0,'laugh',{}],[1.3,'hips',{eyes:'happy',smile:1,mouth:.6,blush:1}]],{ph:1});
    pput(F2.chef,.55,.0);prun(F2.chef,u,[[0,'present',{eyes:'happy',mouth:.8,smile:1,turn:-.4}]],{ph:2});
    pput(F2.director,-.62,-.2);prun(F2.director,u,[[0,'cheer',{eyes:'happy',mouth:1,smile:1}]],{ph:3});}
  SK.whip(t,CUTS_A,.12);
}
