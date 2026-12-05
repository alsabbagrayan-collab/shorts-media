// ===== motion capture: real recorded human movement (CMU mocap, converted in Blender by blend/bvh2json.py) drives the toon rigs =====
// MOCAP[clip] = {n, pos[], sp[], nk[], aL..kR[] (bone directions), hipF/chF/hdF[] (facing)} at 30 fps, y-up, metres (hips ~1 m high)
const MS=.83;              // toon hips are .83 high, mocap hips ~1.0
const _q=new THREE.Quaternion(),_v=new THREE.Vector3(),_w=new THREE.Vector3(),_m4=new THREE.Matrix4(),NEGY=new THREE.Vector3(0,-1,0);
function mcv(arr,f,out){const n=arr.length,i=Math.max(0,Math.min(n-1,Math.floor(f))),j=Math.min(n-1,i+1),u=cl(f-i);const a=arr[i],b=arr[j];return out.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u);}
function basisQ(up,fwd,out){const Y=_v.copy(up).normalize(),Z=_w.copy(fwd).addScaledVector(Y,-fwd.dot(Y)).normalize(),X=new THREE.Vector3().crossVectors(Y,Z);_m4.makeBasis(X,Y,Z);return out.setFromRotationMatrix(_m4);}
// limb joint so its local -Y points along dir (dir in g space); parentQ = parent's g-space rotation; returns the joint's g-space rotation
function aimJ(J,dir,parentQ){const ld=dir.clone().applyQuaternion(parentQ.clone().invert());J.quaternion.setFromUnitVectors(NEGY,ld.normalize());return parentQ.clone().multiply(J.quaternion);}
// o: at [x,z] where the clip's start (or o.origin [x,z] in clip space) lands, ry turn of the whole clip, f = clip frame (float), blend 0-1 mixes in over a pose already set
function mocap(m,clip,f,o={}){const C=MOCAP[clip],B=m.B,ry=o.ry||0;f=Math.max(0,Math.min(C.n-1,f));
  const p=mcv(C.pos,f,new THREE.Vector3()),o0=o.origin||[C.pos[0][0],C.pos[0][2]];
  const dx=(p.x-o0[0])*MS,dz=(p.z-o0[1])*MS,c=Math.cos(ry),s=Math.sin(ry);
  m.g.visible=true;m.g.position.set((o.at?o.at[0]:0)+c*dx+s*dz,0,(o.at?o.at[1]:0)-s*dx+c*dz);m.g.rotation.set(0,ry+(o.cheat||0),0);   // cheat: turn the person toward the camera on the spot, like stage actors
  B.body.position.set(0,p.y*MS+(o.y||0),0);
  const V=k=>mcv(C[k],f,new THREE.Vector3());
  const hip=V('hipF'),ch=V('chF');const qB=basisQ(V('sp'),hip.add(ch).multiplyScalar(.5),new THREE.Quaternion());B.body.quaternion.copy(qB);
  const qH=basisQ(V('nk').lerp(V('sp'),.3),V('hdF'),new THREE.Quaternion());B.head.quaternion.copy(qB.clone().invert().multiply(qH));
  // anatomical left (mocap 'L') is the toon's +x side = its 'R' joints
  for(const[mk,tk]of[['L','R'],['R','L']]){
    const qa=aimJ(B['a'+tk],V('a'+mk),qB);aimJ(B['f'+tk],V('f'+mk),qa);
    const ql=aimJ(B['l'+tk],V('l'+mk),qB);aimJ(B['k'+tk],V('k'+mk),ql);}
  blink(m,NOW);return m;}
// clip-space point -> world, same placement as mocap()
function mcPt(clip,f,key,o={}){const C=MOCAP[clip],p=mcv(C[key],Math.max(0,Math.min(C.n-1,f)),new THREE.Vector3()),o0=o.origin||[C.pos[0][0],C.pos[0][2]],ry=o.ry||0,c=Math.cos(ry),s=Math.sin(ry);
  const dx=(p.x-o0[0])*MS,dz=(p.z-o0[1])*MS;return new THREE.Vector3((o.at?o.at[0]:0)+c*dx+s*dz,p.y*MS,(o.at?o.at[1]:0)-s*dx+c*dz);}
