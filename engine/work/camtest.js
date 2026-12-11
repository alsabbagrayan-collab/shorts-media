// camera test (Dec 11): old and new shots alternating, joined by glides (one hard cut). build: python3 tools/buildS.py work/lib.js work/puppet.js work/shots.js work/camtest.js
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_bakery(FG);
const PA=pup(OUTFIT.baker),PB=pup(OUTFIT.pastry);let PINIT=0;
const CAKE=[0,1.6,-6.6];
const LIST=[['wide',{}],['orbit',{deg:80}],['talk',{}],['crane',{}],['close',{}],['fly',{}],['react',{cut:1}],['whip2',{}],['think',{}],
  ['path',{path:[[-1.2,.7,3.4],[0,1.3,3.0],[1.1,.9,2.6]],look:[[-.3,1.1,-.2],[.3,1.2,-.2]]}],['point',{t:CAKE}],['crane',{t:CAKE,top:2.2,d:3.2}],['cheer',{}]]
  .map(([n,o],i)=>[i*2.5,i*2.5+2.5,n,o]);
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  env('day');FS.update(t);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.4;CAPY=72;
  SHOTS(t,LIST,{A:PA,B:PB,cast:[PA,PB]});
  capEl.style.display='none';labels(t);
}
const XC=[];
