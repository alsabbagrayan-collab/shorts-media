// fossil dig test: LIB.scene_fossil with a digger (shovel, then finds a bone) and a scientist; a new camera every 2 s
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/fossiltest.js, stills at 1 3 5 7
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_fossil(FG);
const PA=pup(OUTFIT.digger),PB=pup(OUTFIT.scientist);let PINIT=0;
const CAMS=[FS.cam,[-.55,.6,2.5,.05,1.2,-.4],[.6,.6,2.85,0,1.12,-.5],[-.1,.42,2.75,.05,1.0,-.2]];
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  env('day');FS.update(t);
  const i=Math.floor(t/2)%4,c=CAMS[i],u=(t%2)/2;cam(c,[c[0]+.1,c[1],c[2]-.1,c[3],c[4],c[5]],u,t,.01);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.4;CAPY=72;
  pput(PA,-.4,.2);prun(PA,t,[[0,'spade',{eyes:'smug',smirk:1}],[2,'eureka',{}],[4,'offer',{prop:'brush',eyes:'smug',smirk:1}],[6,'eureka',{}]]);
  pput(PB,.5,-.1);prun(PB,t,[[0,'cross',{eyes:'smug'}],[2,'hips',{eyes:'wide',mouth:.7,mouthS:'O'}],[4,'offer',{prop:'bone',eyes:'star',smile:1,mouth:.7}],[6,'shrug',{eyes:'smug',smile:.4}]],{ph:2});
  capEl.style.display='none';labels(t);
}
const XC=[];
