// cake festival test: LIB.scene_bakery with a baker (rolling pin, heart eyes) and a pastry cook (whisk, cake); a new camera every 2 s
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/bakerytest.js, stills at 1 3 5 7
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_bakery(FG);
const PA=pup(OUTFIT.baker),PB=pup(OUTFIT.pastry);let PINIT=0;
const CAMS=[FS.cam,[-.4,.6,2.85,.02,1.12,-.4],[.45,.6,3.0,-.03,1.12,-.5],[-.1,.5,3.1,-.02,1.05,-.2]];
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  env('day');FS.update(t);
  const i=Math.floor(t/2)%4,c=CAMS[i],u=(t%2)/2;cam(c,[c[0]+.1,c[1],c[2]-.1,c[3],c[4],c[5]],u,t,.01);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.4;CAPY=72;
  pput(PA,-.5,.2);prun(PA,t,[[0,'rollpin',{eyes:'smug',smirk:1}],[2,'hips',{eyes:'heart',mouth:.8,smile:1}],[4,'cross',{eyes:'smug'}],[6,'rollpin',{eyes:'angry',mouth:.8}]]);
  pput(PB,.5,-.05);prun(PB,t,[[0,'cakeshow',{eyes:'smug',smirk:1}],[2,'cakeshow',{}],[4,'whisk',{eyes:'open'}],[6,'scared',{}]],{ph:2});
  capEl.style.display='none';labels(t);
}
const XC=[];
