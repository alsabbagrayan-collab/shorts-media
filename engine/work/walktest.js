const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_bakery(FG);
const A=pup(OUTFIT.scientist),B=pup(OUTFIT.baker);let PINIT=0;
const LIST=[[0,3,'walkin',{A}],[3,6,'run',{A:B}],[6,9,'walkin',{A:B}]];
function update(t){if(!PINIT){both([A.g,B.g]);PINIT=1;}env('day');FS.update(t);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.4;
  SHOTS(t,LIST,{cast:[A,B]});capEl.style.display='none';labels(t);}
const XC=[];
