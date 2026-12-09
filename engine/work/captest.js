// shot library demo on the bakery set: every library shot for 2.5 s. build: python3 tools/buildS.py work/lib.js work/puppet.js work/shots.js work/shotdemo.js
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_bakery(FG);
const PA=pup(OUTFIT.baker),PB=pup(OUTFIT.pastry);let PINIT=0;
const LIST=['wide','talk','close','react','laugh','walkin','run','point','reveal','eureka','think','whip','cheer'].map((n,i)=>[i*2.5,i*2.5+2.5,n,{}]);
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  env('day');FS.update(t);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.4;CAPY=72;
  SHOTS(t,LIST,{A:PA,B:PB,cast:[PA,PB],t:[0,1.6,-6.6]});
  labels(t);
}
const XC=[];label('$3 MILLION',50,24,120,0.3,2.8,'red');
