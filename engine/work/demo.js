// ---- 16 s demo of the new action library
L.forEach(o=>o.e.remove());L.length=0;capEl.style.display='none';
function update(t){
  people.forEach(p=>{p.g.visible=false;});fpeople.forEach(p=>{p.g.visible=false;p.g.scale.setScalar(1);});fHeld.forEach(o=>o.visible=false);fProps.forEach(o=>o.visible=false);rainM.visible=false;mtn.visible=false;SCL.visible=false;VAN.visible=false;KI2.visible=false;sparks.visible=false;bills.visible=false;
  env('day');FV=44;BLUR=.8;NOW=t;SHOT0=-9;let place='m1';
  if(t<3){const x=lerp(-2.2,-.8,EZ(t/2.6));put(forger,x,0,.2,PI/2-.25);act(forger,t<2.6?'holdWalk':'hold',t);grip(forger,cF,{up:.05,fwd:.18});put(dirA,1.0,0,-.3,-.6);act(dirA,'idle',t);look(dirA,x,.2,.8);
    cam([0,1.6,5.6,0,1.4,-.2],[0,1.6,5.2,0,1.4,-.2],t/3,t);}
  else if(t<5.5){const u=t-3;put(forger,-.6,0,.2,.6);put(dirA,.65,0,-.1,-.7);act(forger,u<1.6?'give':'shrug',u<1.6?u:u-1.6,{from:'hold',dur:.3});act(dirA,'receive',u);
    if(u<1.0)grip(forger,cF,{up:.05,fwd:.12});else grip(dirA,cF,{up:.05,fwd:.12});expr(dirA,u>.8?'wow':'happy');expr(forger,'happy');cam([0,1.6,4.2,0,1.45,0],[0,1.6,3.9,0,1.45,0],u/2.5,t);}
  else if(t<7.5){const u=t-5.5;put(dirA,0,0,.3,0);act(dirA,u<.9?'shrug':'clap',u<.9?u:u-.9);expr(dirA,'laugh');put(staff1,-1.2,0,-.8,.4);act(staff1,'clap',u+.3);expr(staff1,'happy');put(staff2,1.2,0,-.8,-.4);act(staff2,'cheer',u);expr(staff2,'joy');
    cam([0,1.7,5.0,0,1.45,-.3],[0,1.7,4.6,0,1.45,-.3],u/2,t);}
  else if(t<9.5){const u=t-7.5;put(cop,-.65,0,.2,.35);act(cop,'cross',u);expr(cop,'focus');put(reg,.7,0,.1,-.35);act(reg,'think',u);expr(reg,'neutral');cam([0,1.75,4.6,0,1.55,0],[0,1.75,4.3,0,1.55,0],u/2,t);}
  else if(t<12){const u=t-9.5;place='off';pcSet(3);CHAIR.visible=true;const ry=PC.rotation.y,sx2=PC.position.x+Math.sin(ry)*.78,sz=PC.position.z+Math.cos(ry)*.78;CHAIR.position.set(sx2,0,sz);CHAIR.rotation.y=ry;put(reg,sx2,0,sz,ry+PI);act(reg,'type',u);expr(reg,'focus');
    const dx=Math.sin(ry),dz=Math.cos(ry),lx=Math.cos(ry),lz=-Math.sin(ry),cxp=PC.position.x-dx*1.5+lx*1.1,czp=PC.position.z-dz*1.5+lz*1.1;cam([cxp,1.7,czp,sx2,1.35,sz],[cxp+lx*.2,1.7,czp+lz*.2,sx2,1.35,sz],u/2.5,t);}
  else if(t<14){const u=t-12;put(forger,.2,0,.2,.15);act(forger,u<1.1?'point':'wave',u<1.1?u:u-1.1,{left:false});expr(forger,'happy');cam([.2,1.7,4.6,-.3,1.6,-.5],[.15,1.7,4.3,-.3,1.6,-.5],u/2,t);}
  else{const u=t-14;put(forger,-.6,0,.2,.3);act(forger,'cheer',u);expr(forger,'joy');put(cop,.7,0,.1,-.3);act(cop,'facepalm',u);expr(cop,'sad');cam([0,1.7,4.6,0,1.5,0],[0,1.7,4.3,0,1.5,0],u/2,t);}
  useSet(place);CARRY.forEach(p=>{});scene.fog=null;camera.fov=FV;camera.updateProjectionMatrix();
  const fr=x2=>x2-Math.floor(x2);dust.children.forEach((d,j)=>{d.position.set(camera.position.x-2.6+5.2*fr(d.u[0]+t*.012*(j%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),camera.position.z-6+4*d.u[2]);});
  fx(t,0,0);
}
