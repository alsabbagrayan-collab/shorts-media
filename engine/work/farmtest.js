// farm set test: LIB.scene_farm with a farmer (pitchfork) and a kid (egg / carrot); a new camera every 2 s
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_farm(FG);
const PA=pup({...OUTFIT.farmer});
const PB=pup({...OUTFIT.kid,coat:'#f2c230',stripes:'#e8822a',capC:'#2f8f6a'});
let PINIT=0;
const CAMS=[FS.cam,[-.45,.62,2.95,.1,1.0,-.2],[1.3,1.0,4.0,-.2,1.0,-.6],[-.35,.55,2.4,-.65,1.2,0]];
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  env('day');FS.update(t);
  const i=Math.floor(t/2)%4,c=CAMS[i],u=(t%2)/2;cam(c,[c[0]+.2,c[1],c[2]-.12,c[3],c[4],c[5]],u,t,.01);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.2;CAPY=72;
  pput(PA,-.45,.3);prun(PA,t,[[0,'fork',{eyes:'smug',smirk:1}],[4,'fork',{eyes:'happy',smile:1,mouth:.6}]],{talk:t>4});
  pput(PB,.5,.1);prun(PB,t,[[0,'offer',{prop:'egg',eyes:'wide',mouth:.5,mouthS:'O'}],[4,'offer',{prop:'carrot',eyes:'happy',smile:1}]],{ph:2});
  capEl.style.display='none';labels(t);
}
const XC=[];
