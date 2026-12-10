// volcano field station test: LIB.scene_volcano with a volcanologist (heat hood, probe) and a geologist (rock hammer); a new camera every 2 s
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/volcanotest.js, stills at 1 3 5 7
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_volcano(FG);
const PA=pup(OUTFIT.volcano),PB=pup(OUTFIT.geologist);let PINIT=0;
const CAMS=[FS.cam,[-.4,.6,2.85,.02,1.12,-.4],[.45,.6,3.0,-.03,1.12,-.5],[-.1,.5,3.1,-.02,1.05,-.2]];
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  env('day');FS.update(t);
  const i=Math.floor(t/2)%4,c=CAMS[i],u=(t%2)/2;cam(c,[c[0]+.1,c[1],c[2]-.1,c[3],c[4],c[5]],u,t,.01);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.4;CAPY=72;
  pput(PA,-.5,.2);prun(PA,t,[[0,'probe',{eyes:'smug',smirk:1}],[2,'hot',{}],[4,'point',{eyes:'smug',smirk:1}],[6,'cheer',{eyes:'happy',smile:1,mouth:.9}]]);
  pput(PB,.5,-.05);prun(PB,t,[[0,'cross',{eyes:'smug',smirk:1}],[2,'rockhammer',{}],[4,'shrug',{eyes:'open'}],[6,'scared',{}]],{ph:2});
  capEl.style.display='none';labels(t);
}
const XC=[];
