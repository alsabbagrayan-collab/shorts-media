// ===== Art forger Short (new style): main loop. Part A (0-35.07 s) is in f2a.js, part B (35.07 s-end) in f2b.js =====
let F2INIT=0;const CUT_AB=35.07;
function update(t){
  if(!F2INIT){both([...F2ALL.map(p=>p.g),...Object.values(PT2)]);F2INIT=1;}
  hideAll2();BLUR=1.8;CAPY=74;camera.fov=50;
  if(t<CUT_AB)shotA(t);else shotB(t);
  camera.updateProjectionMatrix();SK.cap(t,FW);labels(t);
}
const XC=[];
