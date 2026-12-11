// rocket launch test: LIB.scene_launch with a flight controller (headset, clipboard) and a pad crew member; a new camera every 2 s
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/launchtest.js, stills at 1 3 5 7
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_launch(FG);
const PA=pup(OUTFIT.mission),PB=pup(OUTFIT.groundcrew);let PINIT=0;
const CAMS=[FS.cam,[-.4,.6,2.85,.02,1.12,-.4],[.45,.6,3.0,-.03,1.12,-.5],[-.1,.5,3.1,-.02,1.05,-.2]];
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  env('day');FS.update(t);FS.rocket.flame.visible=t>6;
  const i=Math.floor(t/2)%4,c=CAMS[i],u=(t%2)/2;cam(c,[c[0]+.1,c[1],c[2]-.1,c[3],c[4],c[5]],u,t,.01);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.4;CAPY=72;
  pput(PA,-.5,.2);prun(PA,t,[[0,'checklist',{eyes:'smug',smirk:1}],[2,'hips',{eyes:'open',mouth:.6}],[4,'point',{eyes:'smug',smirk:1}],[6,'liftoff',{}]]);
  pput(PB,.5,-.05);prun(PB,t,[[0,'cross',{eyes:'smug',smirk:1}],[2,'fist',{eyes:'happy',smile:1,mouth:.8}],[4,'shrug',{eyes:'open'}],[6,'liftoff',{}]],{ph:2});
  capEl.style.display='none';labels(t);
}
const XC=[];
