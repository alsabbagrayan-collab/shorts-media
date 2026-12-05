// ---- moves test v6: continuous shots, hands placed on real targets (IK), no snaps
L.forEach(o=>o.e.remove());L.length=0;capEl.style.display='none';
const BALL2=new THREE.Mesh(new THREE.IcosahedronGeometry(.1,1),TBM(0xd8342c));BALL2.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.105,1),new THREE.MeshBasicMaterial({color:0x1a1410,side:THREE.BackSide})));scene.add(BALL2);const PED=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.86,16),TBM(0x7a5236));PED.geometry.translate(0,.43,0);scene.add(PED);
function camF(a,b,x,t){cam(a,b,EZ(x),t,.015);}
function update(t){
  people.forEach(p=>{p.g.visible=false;});fpeople.forEach(p=>{p.g.visible=false;p.g.scale.setScalar(1);});fHeld.forEach(o=>o.visible=false);fProps.forEach(o=>o.visible=false);rainM.visible=false;mtn.visible=false;SCL.visible=false;VAN.visible=false;KI2.visible=false;sparks.visible=false;bills.visible=false;BALL2.visible=false;PED.visible=false;
  env('day');FV=44;BLUR=.8;NOW=t;SHOT0=-9;let place='m1';
  if(t<6.2){ // walk in toward the camera at an angle, holding the painting face out, then hand it over and talk
    const wk=cl(t/2.2),x=lerp(-1.45,-.75,wk),z=lerp(-1.6,.25,wk);const ry0=Math.atan2(.7,1.85);const ry=t<2.2?ry0:lerp(ry0,.55,EZ((t-2.2)/.4));put(forger,x,0,z,ry);put(dirA,.8,0,0,-.75);
    if(t<2.6){const q=t<2.2?act(forger,'holdWalk',t,{dist:Math.hypot(x+1.45,z+1.6)}):act(forger,'idle',t-2.2,{from:'holdWalk',fromT:2.2,dur:.3});holdProp(forger,cF,{q,ry:-.15});act(dirA,'idle',t);lookSafe(dirA,x,z,.5);expr(dirA,'happy');expr(forger,'happy');}
    else if(t<4.4){pass(forger,dirA,cF,t-2.6,{ry0:-.05});expr(forger,'happy');expr(dirA,t>3.2?'wow':'happy');}
    else{const q=act(dirA,'idle',t);holdProp(dirA,cF,{q,ry:.75});expr(dirA,'laugh');act(forger,'talk',t-4.4);talkFace(forger,t);}
    camF([-.4,1.6,6.4,-.3,1.4,-.4],[0,1.6,5.2,0,1.45,0],t/6.2,t);}
  else if(t<8.4){const u=t-6.2;for(const[m,px,sep]of[[staff1,-1.05,.0],[staff2,1.05,.3]]){put(m,px,0,-.8,-px*.35);const q=act(m,'idle',u);const s2=.06+.1*(.5+.5*Math.sin((u+sep)*15));reachTo(m,'L',local(m,-s2,1.38,.32),1,q);reachTo(m,'R',local(m,s2,1.38,.32),1,q);expr(m,'joy');}
    put(dirA,0,0,.4,0);const q=act(dirA,'idle',u);holdProp(dirA,cF,{q});expr(dirA,'laugh');lookSafe(dirA,-1.05,-.8,.4*Math.sin(u*2));camF([0,1.7,6.0,0,1.45,-.3],[0,1.7,5.6,0,1.45,-.3],u/2.2,t);}
  else if(t<11.2){const u=t-8.4;place='off';pcSet(3);CHAIR.visible=true;const ry=PC.rotation.y,sx2=PC.position.x+Math.sin(ry)*.66,sz=PC.position.z+Math.cos(ry)*.66;CHAIR.position.set(sx2,0,sz);CHAIR.rotation.y=ry;
    let q;if(u<.8){const w=EZ(u/.8);put(reg,lerp(sx2-1.2,sx2,w),0,lerp(sz+.6,sz,w),ry+PI);q=act(reg,'walk',u,{dist:w*1.3});}else if(u<1.5){put(reg,sx2,0,sz,ry+PI);q=act(reg,'sitDown',u-.8,{from:'walk',fromT:.8,dur:.25});}else{put(reg,sx2,0,sz,ry+PI);q=act(reg,'sit',u);
      PC.updateMatrixWorld(true);const tap=x2=>.02*Math.max(0,Math.sin(u*18+x2));reachTo(reg,'L',PC.localToWorld(new THREE.Vector3(-.1,.86+tap(0),.12)),EZ((u-1.5)/.3),q);reachTo(reg,'R',PC.localToWorld(new THREE.Vector3(.1,.86+tap(2),.12)),EZ((u-1.5)/.3),q);}
    expr(reg,'focus');const dx=Math.sin(ry),dz=Math.cos(ry),lx=Math.cos(ry),lz=-Math.sin(ry),cxp=PC.position.x-dx*1.7+lx*1.3,czp=PC.position.z-dz*1.7+lz*1.3;camF([cxp,1.75,czp,sx2,1.3,sz],[cxp+lx*.15,1.7,czp+lz*.15,sx2,1.3,sz],u/2.8,t);}
  else if(t<13.4){const u=t-11.2;const w=cl(u/1.0),x=lerp(-2.1,-.65,EZ(w));put(cop,x,0,.2,u<1?1.05:lerp(1.05,.3,EZ((u-1)/.35)));if(u<1)act(cop,'run',u);else act(cop,'cross',u-1,{from:'run',fromT:1,dur:.35});expr(cop,u<1?'focus':'focus');
    put(forger,.75,0,.1,-.12);act(forger,u<1.1?'idle':'shrug',u<1.1?u:u-1.1);expr(forger,u<1.1?'wow':'happy');lookSafe(forger,x,.6,.4);camF([-.3,1.65,6.2,-.2,1.4,0],[0,1.65,5.9,.05,1.4,0],u/2.2,t);}
  else if(t<16){const u=t-13.4;put(forger,-.85,0,-.6,.9);put(staff1,.95,0,-.6,-.55);PED.visible=true;PED.position.copy(local(forger,.38,0,.42));
    const bp=local(forger,.38,.93,.42);let q;
    if(u<.9){q=act(forger,'idle',u);reachTo(forger,'R',bp,EZ((u-.1)/.3)*(u<.5?1:1-EZ((u-.5)/.4)),q);BALL2.visible=true;if(u<.45)BALL2.position.copy(bp);else{handAt(forger,"R",BALL2.position);BALL2.position.y+=.11;}}
    else if(u<1.5){q=act(forger,'windup',u-.9,{from:'grab',fromT:.9,dur:.3});BALL2.visible=true;handAt(forger,"R",BALL2.position);BALL2.position.y+=.11;}
    else if(u<1.7){q=act(forger,'throw',u-1.5);BALL2.visible=true;handAt(forger,"R",BALL2.position);BALL2.position.y+=.11;}
    else{q=act(forger,'idle',u-1.7,{from:'throw',fromT:.4,dur:.4});}
    const tl=cl((u-1.7)/.6);if(u>=1.7){staff1.g.updateMatrixWorld(true);const A=local(forger,.25,1.55,.3),Bp=local(staff1,0,1.25,.42);BALL2.visible=true;BALL2.position.lerpVectors(A,Bp,tl);BALL2.position.y+=.9*Math.sin(PI*tl);BALL2.rotation.set(u*9,u*7,0);}
    const cq=act(staff1,u<1.9?'idle':'catch',Math.max(0,u-1.9));if(u>1.9&&u<2.4)reachTo(staff1,'L',BALL2.position,EZ((u-1.9)/.3),cq),reachTo(staff1,'R',BALL2.position,EZ((u-1.9)/.3),cq);
    if(u>=2.3){const ql=act(staff1,'laugh',u-2.3);BALL2.position.copy(local(staff1,0,1.25,.42));}expr(staff1,u<2.3?'wow':'laugh');expr(forger,u<1.5?'focus':'joy');look(staff1,-.85,-.6,.4);
    camF([0,1.7,6.2,-.05,1.25,-.9],[0,1.7,5.8,-.05,1.3,-.9],u/2.6,t);}
  else{const u=t-16;const ry=u<.5?lerp(.3,PI,EZ(u/.5)):PI;const d=Math.max(0,u-.5),z=.2-d*1.0;put(forger,-.75-d*.55,0,z,u<.5?ry:PI+.5);if(u<.5)act(forger,'turn',u);else act(forger,'walk',u,{dist:d*1.1});expr(forger,'happy');
    put(cop,.85,0,.2,-.3);const fq=act(cop,'facepalm',u);facepalmAt(cop,u,fq);expr(cop,'sad');camF([0,1.7,5.6,0,1.5,-.5],[0,1.7,5.8,0,1.5,-.8],u/2,t);}
  useSet(place);scene.fog=null;camera.fov=FV;camera.updateProjectionMatrix();
  const fr=x2=>x2-Math.floor(x2);dust.children.forEach((d,j)=>{d.position.set(camera.position.x-2.6+5.2*fr(d.u[0]+t*.012*(j%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),camera.position.z-6+4*d.u[2]);});
  fade.style.opacity=0;
}
