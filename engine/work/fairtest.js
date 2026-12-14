// science fair test: LIB.scene_fair with a professor judge (mortarboard, bow tie, pointer) and a fair kid (goggles, prize rosette); a new camera every 2 s
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/fairtest.js, stills at 1 3 5 7
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_fair(FG);
const PA=pup(OUTFIT.professor),PB=pup(OUTFIT.fairkid);let PINIT=0;
const CAMS=[FS.cam,[-.45,.6,2.8,.02,1.1,-.4],[.5,.55,2.9,-.05,1.1,-.5],[-.1,.45,3.0,-.02,1.05,-.2]];
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  env('day');FS.update(t);
  const i=Math.floor(t/2)%4,c=CAMS[i],u=(t%2)/2;cam(c,[c[0]+.1,c[1],c[2]-.1,c[3],c[4],c[5]],u,t,.01);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.4;CAPY=72;
  pput(PA,-.5,.2);prun(PA,t,[[0,'lecture',{eyes:'smug',smirk:1}],[2,'lectureUp',{eyes:'open'}],[4,'chin',{eyes:'smug',smirk:1}],[6,'clap',{eyes:'happy',smile:1,mouth:.8}]]);
  pput(PB,.5,-.05);prun(PB,t,[[0,'hips',{eyes:'smug',smirk:1}],[2,'point',{eyes:'wide',mouth:.6}],[4,'shrug',{eyes:'open'}],[6,'cheer',{eyes:'star',smile:1,mouth:.9}]],{ph:2});
  capEl.style.display='none';labels(t);
}
const XC=[];
