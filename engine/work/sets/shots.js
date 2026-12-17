// ===== SHOT RECIPES (work/sets/shots.js, Dec 17): ready camera moves that work on ANY set, any spot, no hand-written numbers.
// SHOT.<recipe>(S,target,o) -> cam [p0,p1,look0,look1,fov,blur] for setCam(S,cam,u).  S = SETS.name, built first (useSet).
// target: a spot name ('quay'), a set-local [x,y,z], or a prop Group placed in the set.  o.a = side in degrees (0 = camera on +z side of it),
// o.d distance (m), o.h height to look at (default 1.3), o.fov, o.blur.  Recipes: low, push, pull, glide, crane, arc, high, reveal, track(S,from,to).
// Each recipe tries the side you asked for first, then turns round the subject until the camera has a clear view: not inside or against a
// building, rock or tree, not under the ground, and nothing solid between it and the subject; grass and flowers right on the
// camera's path are thinned out so no giant blade covers the lens.
// SHOT.all(S,spot) -> {low,push,pull,glide,crane,arc,high,reveal}.  Use: const C=SHOT.all(SETS.railyard,'turntable'); setCam(S,C.push,u)
const SHOT=(()=>{const rc=new THREE.Raycaster(),V=new THREE.Vector3(),D=new THREE.Vector3(),cache=new Map();
 const solid=S=>{if(!cache.has(S)){const L=[];S.g.updateMatrixWorld(true);S.g.traverse(o=>{if(!o.isMesh||!o.visible||(o.material&&o.material.transparent))return;
   const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(o.isInstancedMesh&&g.boundingSphere.radius<.7)return;L.push(o);});cache.set(S,L);}return cache.get(S);};
 const W=(S,p)=>[p[0]+S.o[0],p[1]+S.o[1],p[2]+S.o[2]];
 const hits=(S,a,dir,far)=>{rc.camera=camera;rc.set(V.set(...W(S,a)),D.set(...dir).normalize());rc.far=far;return rc.intersectObjects(solid(S),false);};
 // ground under x,z: the highest surface no more than 4 m above y (so roofs and tree tops overhead don't count)
 const ground=(S,x,z,y=0)=>{const H=hits(S,[x,y+300,z],[0,-1,0],900).map(h=>h.point.y-S.o[1]);if(!H.length)return 0;return H.find(v=>v<=y+4)??H[H.length-1];};
 const tgt=(S,t)=>{let c=typeof t==='string'?(S.spots[t]||Object.values(S.spots)[0]||[0,0,0]):t.isObject3D?(()=>{const p=new THREE.Vector3();t.getWorldPosition(p);return[p.x-S.o[0],p.y-S.o[1],p.z-S.o[2]];})():t;
  c=[...c];const g=ground(S,c[0],c[2],c[1]);if(g>c[1]&&g-c[1]<1.5)c[1]=g;return c;};
 // lift a camera point so it sits h metres over the local ground (never below its asked height above the subject)
 const lift=(S,p,base,cl)=>{const rel=p[1]-base,g=ground(S,p[0],p[2],p[1]);return[p[0],Math.max(p[1],g+Math.max(cl,Math.min(rel,40))),p[2]];};
 // a camera point is clear when nothing solid sits between it and the look point (last 15% excepted: the subject itself)
 // and nothing solid is within 1.6 m in front of the lens (centre and the four frame edges)
 const clear=(S,p,l)=>{const d=[l[0]-p[0],l[1]-p[1],l[2]-p[2]],L=Math.hypot(...d);const h=hits(S,p,d,L)[0];if(h&&h.distance<L*.85-.5)return false;
  const f=new THREE.Vector3(...d).normalize(),r=new THREE.Vector3().crossVectors(f,new THREE.Vector3(0,1,0)).normalize(),u=new THREE.Vector3().crossVectors(r,f);
  for(const[a,b]of[[0,0],[.35,0],[-.35,0],[0,.55],[0,-.45]]){const v=f.clone().addScaledVector(r,a).addScaledVector(u,b);const k=hits(S,p,[v.x,v.y,v.z],1.6)[0];if(k)return false;}return true;};
 const at=(c,a,d,y)=>[c[0]+Math.sin(a)*d,y,c[2]+Math.cos(a)*d];
 const TRY=[0,30,-30,60,-60,95,-95,135,-135,180];
 // build(a,ds): recipe body for side angle a (radians) and distance scale ds -> [p0,p1,l0,l1]
 const solve=(S,t,o,body,fov,blur,cl=.6)=>{const c=tgt(S,t),a0=(o.a??30)*PI/180;let best=null;
  for(const ds of[1,.75,1.35])for(const da of TRY){const r=body(c,a0+da*PI/180,ds);const p0=lift(S,r[0],c[1],cl),p1=lift(S,r[1],c[1],cl);
   const cam=[p0,p1,r[2],r[3],o.fov??fov,o.blur??blur];if(!best)best=cam;if(clear(S,p0,r[2])&&clear(S,p1,r[3]))return thin(S,cam);}
  return thin(S,best);};
 // thin out grass and flowers within 1.1 m of the camera's path, so no giant blade sits on the lens (set-level, like the sets' own cams do)
 const M=new THREE.Matrix4(),P=new THREE.Vector3();
 const thin=(S,cam)=>{const a=W(S,cam[0]),b=W(S,cam[1]),dx=b[0]-a[0],dz=b[2]-a[2],L2=dx*dx+dz*dz||1e-6;
  S.g.traverse(o=>{if(!o.isInstancedMesh)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius>=1.5)return;let ch=0;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);P.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld);const t=Math.max(0,Math.min(1,((P.x-a[0])*dx+(P.z-a[2])*dz)/L2));
    const qx=a[0]+dx*t-P.x,qz=a[2]+dz*t-P.z,qy=a[1]+(b[1]-a[1])*t-P.y;if(qx*qx+qz*qz<1.2&&qy<3){M.makeScale(0,0,0);o.setMatrixAt(i,M);ch=1;}}
   if(ch)o.instanceMatrix.needsUpdate=true;});return cam;};
 const LK=(c,o,dy=0)=>[c[0],c[1]+(o.h??1.3)+dy,c[2]];
 const R={
  low:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??6)*k,y=c[1]+.85;return[at(c,a-.12,d,y),at(c,a+.12,d*.9,y),LK(c,o),LK(c,o)];},36,17,.8),            // low and close, slight slide
  push:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??7)*k;return[at(c,a,d*1.7,c[1]+1.7),at(c,a,d*.8,c[1]+1.4),LK(c,o),LK(c,o)];},44,14),               // push in
  pull:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??7)*k;return[at(c,a,d*.8,c[1]+1.4),at(c,a,d*2.4,c[1]+4.5),LK(c,o),LK(c,o,.5)];},44,12),             // pull back to show the place
  glide:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??7)*k,s=o.len??d*.8,tx=Math.cos(a),tz=-Math.sin(a),p=at(c,a,d,c[1]+1.5),l=LK(c,o);
   return[[p[0]-tx*s,p[1],p[2]-tz*s],[p[0]+tx*s,p[1],p[2]+tz*s],[l[0]-tx*s*.3,l[1],l[2]-tz*s*.3],[l[0]+tx*s*.3,l[1],l[2]+tz*s*.3]];},42,14),             // tracking past it
  crane:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??7)*k;return[at(c,a,d,c[1]+1.1),at(c,a,d*1.5,c[1]+(o.up??11)),LK(c,o),LK(c,o,-.4)];},46,12),        // crane up over it
  arc:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??8)*k,s=(o.deg??50)*PI/180;return[at(c,a-s/2,d,c[1]+2.3),at(c,a+s/2,d,c[1]+2.8),LK(c,o),LK(c,o)];},42,13), // part orbit
  high:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??7)*k;return[at(c,a,d*3,c[1]+d*2.6),at(c,a+.25,d*2.6,c[1]+d*2.3),[c[0],c[1]+.5,c[2]],[c[0],c[1]+.5,c[2]]];},48,8,2), // high wide
  reveal:(S,t,o={})=>solve(S,t,o,(c,a,k)=>{const d=(o.d??7)*k;return[at(c,a,d*.7,c[1]+.9),at(c,a,d*1.9,c[1]+2.6),[c[0]+Math.sin(a)*d*.25,c[1]+.2,c[2]+Math.cos(a)*d*.25],LK(c,o)];},40,15,.8), // tilt up from the ground
  track:(S,f,t,o={})=>{const A=tgt(S,f),B=tgt(S,t),dx=B[0]-A[0],dz=B[2]-A[2],L=Math.hypot(dx,dz)||1,h=o.h??1.3,y=o.y??1.4;let best=null;
   for(const side of[o.side??5,-(o.side??5),(o.side??5)*1.8,-(o.side??5)*1.8]){const nx=-dz/L*side,nz=dx/L*side;
    const p0=lift(S,[A[0]+nx,A[1]+y,A[2]+nz],A[1],.8),p1=lift(S,[B[0]+nx,B[1]+y,B[2]+nz],B[1],.8),l0=[A[0]+dx*.15,A[1]+h,A[2]+dz*.15],l1=[B[0]+dx*.15,B[1]+h,B[2]+dz*.15];
    const cam=[p0,p1,l0,l1,o.fov??44,o.blur??15];if(!best)best=cam;if(clear(S,p0,l0)&&clear(S,p1,l1))return thin(S,cam);}return thin(S,best);}, // run beside a route
 };
 R.all=(S,t,o={})=>{const r={};for(const k of['low','push','pull','glide','crane','arc','high','reveal'])r[k]=R[k](S,t,o);return r;};
 R.ground=ground;R.spot=tgt;R.clear=clear;
 return R;})();
