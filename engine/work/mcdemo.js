// mocap test: real recorded walk, two-person conversation, laugh
function camF(a,b,x,t){cam(a,b,EZ(x),t,.015);}
function update(t){
  people.forEach(p=>{p.g.visible=false;});fpeople.forEach(p=>{p.g.visible=false;p.g.scale.setScalar(1);});fHeld.forEach(o=>o.visible=false);fProps.forEach(o=>o.visible=false);rainM.visible=false;mtn.visible=false;SCL.visible=false;VAN.visible=false;KI2.visible=false;sparks.visible=false;bills.visible=false;
  L.forEach(o=>o.e.style.display='none');env('day');FV=44;BLUR=.8;NOW=t;SHOT0=-9;let place='m1';
  if(t<3){mocap(forger,'35_01',t*30,{at:[-.6,-2.2],ry:.25});expr(forger,'happy');
    camF([-.3,1.5,5.6,-.3,1.2,-.6],[0,1.55,5.2,-.1,1.25,-.2],t/3,t);}
  else if(t<9){const u=t-3,f=40+u*30,O={at:[0,-.2],ry:PI/2,origin:[.45,-.03]};mocap(forger,'18_08',f,{...O,at:[.18,-.2],cheat:.85});mocap(dirA,'19_08',f,{...O,at:[-.18,-.2],cheat:-.7});
    talkFace(forger,t,Math.sin(u*1.3)>-.2);expr(dirA,u>3.5?'laugh':'happy');
    camF([0,1.6,5.6,0,1.35,-.2],[0,1.6,5.0,0,1.4,-.2],u/6,t);}
  else{const u=t-9;mocap(cop,'13_14',60+u*30,{at:[0,0],ry:0});expr(cop,'laugh');
    camF([.2,1.55,4.0,0,1.35,0],[0,1.6,3.6,0,1.4,0],u/4,t);}
  useSet(place);scene.fog=null;camera.fov=FV;camera.updateProjectionMatrix();
  const fr=x2=>x2-Math.floor(x2);dust.children.forEach((d,j)=>{d.position.set(camera.position.x-2.6+5.2*fr(d.u[0]+t*.012*(j%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),camera.position.z-6+4*d.u[2]);});
  fade.style.opacity=0;
}
