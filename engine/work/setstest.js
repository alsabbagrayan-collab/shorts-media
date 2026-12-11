// sets test: factory, street, office (night), store; 3 s each, hero cart + two puppets on each set's spots. Cart rolls, folds in the office, fills in the store.
const people=[],pets=[];const dust=G(scene);const SG=[G(scene),G(scene),G(scene),G(scene)];
const SETS=[LIB.scene_factory(SG[0]),LIB.scene_street(SG[1]),LIB.scene_house(SG[2],{room:'office'}),LIB.scene_house(SG[3],{room:'store'})];
const CARTS=SETS.map((S,i)=>LIB.cart(SG[i],S.spots.prop[0],S.spots.prop[2],{full:i===3}));
const PA=pup({...OUTFIT.businesswoman}),PB=pup({...OUTFIT.worker});let PINIT=0;
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  const i=Math.min(3,Math.floor(t/3)),u=(t%3)/3,S=SETS[i],c=CARTS[i];SG.forEach((g,j)=>g.visible=j===i);
  env(i===2?'dusk':'day');S.update(t);
  const cc=S.cam;cam(cc,[cc[0]+.15,cc[1],cc[2]-.15,cc[3],cc[4],cc[5]],u,t,.01);camera.fov=S.fov;camera.updateProjectionMatrix();BLUR=1.2;CAPY=72;
  const nx=S.spots.prop[0]+.25*Math.sin(u*PI);c.roll(nx-c.position.x);c.position.x=nx;
  if(i===2){c.setFold(k(u,.2,.7));S.setNight(1-.6*k(u,.6,1));S.chair.setFold(k(u,.3,.8));}
  if(i===3)c.setFull(u>.5);
  pput(PA,S.spots.A[0],S.spots.A[1]);prun(PA,t,[[0,'point',{eyes:'happy',smile:1}],[1.5,'think',{}]],{talk:u<.5});
  pput(PB,S.spots.B[0],S.spots.B[1],{flip:1});prun(PB,t,[[0,'hips',{eyes:'wide',mouth:.5,mouthS:'O'}],[1.5,'cheer',{eyes:'happy',smile:1}]],{ph:1});
  capEl.style.display='none';labels(t);
}
const XC=[];
