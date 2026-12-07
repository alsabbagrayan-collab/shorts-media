// pirate cove test: LIB.scene_pirate with a captain (cutlass, spyglass, coin eyes) and a deckhand (map); a new camera every 2 s
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/piratetest.js, stills at 1 3 5 7
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_pirate(FG);
const PA=pup(OUTFIT.pirate),PB=pup(OUTFIT.deckhand);let PINIT=0;
const CAMS=[FS.cam,[-.4,.6,2.85,.02,1.12,-.4],[.45,.6,3.0,-.03,1.12,-.5],[-.1,.45,2.75,.05,1.02,-.2]];
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  env('day');FS.update(t);
  const i=Math.floor(t/2)%4,c=CAMS[i],u=(t%2)/2;cam(c,[c[0]+.1,c[1],c[2]-.1,c[3],c[4],c[5]],u,t,.01);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.4;CAPY=72;
  pput(PA,-.5,.2);prun(PA,t,[[0,'cutlass',{eyes:'smug',mouth:0,smirk:1}],[2,'lookout',{eyes:'smug',smirk:1}],[4,'hips',{eyes:'coin',mouth:.8,smile:1}],[6,'cutlass',{}]]);
  pput(PB,.5,-.05);prun(PB,t,[[0,'mapread',{eyes:'smug'}],[2,'shrug',{eyes:'smug',smile:.4}],[4,'cheer',{eyes:'coin',mouth:.9,smile:1}],[6,'scared',{}]],{ph:2});
  capEl.style.display='none';labels(t);
}
const XC=[];
