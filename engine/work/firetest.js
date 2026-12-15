// firehouse test: LIB.scene_firehouse with a firefighter (turnout coat, red helmet, hose / axe) and the fire chief (white helmet); a new camera every 2 s
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/firetest.js, stills at 1 3 5 7
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_firehouse(FG);
const PA=pup(OUTFIT.firefighter),PB=pup(OUTFIT.firechief);let PINIT=0;
const CAMS=[FS.cam,[-.45,.6,2.8,.02,1.1,-.4],[.5,.55,2.9,-.05,1.1,-.5],[-.1,.45,3.0,-.02,1.05,-.2]];
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  env('day');FS.update(t);
  const i=Math.floor(t/2)%4,c=CAMS[i],u=(t%2)/2;cam(c,[c[0]+.1,c[1],c[2]-.1,c[3],c[4],c[5]],u,t,.01);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.4;CAPY=72;
  pput(PA,-.5,.2);prun(PA,t,[[0,'spray',{}],[2,'axe',{}],[4,'hips',{eyes:'smug',smirk:1}],[6,'cheer',{eyes:'happy',smile:1,mouth:.8}]]);
  pput(PB,.5,-.05);prun(PB,t,[[0,'point',{eyes:'wide',mouth:.6}],[2,'bell',{}],[4,'cross',{eyes:'smug',smirk:1}],[6,'laugh',{}]],{ph:2});
  capEl.style.display='none';labels(t);
}
const XC=[];
