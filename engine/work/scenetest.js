// scene test: one preset per 2 s from the low close hero camera, two OUTFIT puppets at the acting spots
const people=[],pets=[];const dust=G(scene);
const NAMES=(QS.get('scn')||'night,classroom,hospital,trench,snow,street,office,diner,beach,museum,farm,lab').split(','),PAIR={street:['police','kid'],office:['forger','woman'],diner:['chef','worker'],beach:['captain','kid'],museum:['woman','police'],farm:['farmer','worker'],lab:['scientist','doctor'],night:['police','woman'],classroom:['woman','kid'],hospital:['doctor','worker'],trench:['captain','worker'],snow:['kid','farmer']};
const SG=NAMES.map(n=>{const g=G(scene);const r=SCN[n](g);r.g=g;r.n=n;return r;});
// zone check: warn about any prop poking into the characters' area
{const bb=new THREE.Box3(),Z=new THREE.Box3(new THREE.Vector3(-.75,.12,-.8),new THREE.Vector3(.95,2.2,.7));scene.updateMatrixWorld(true);SG.forEach(r=>r.g.traverse(o=>{if(!o.isMesh||o.material===OUTM)return;bb.setFromObject(o);const sz=bb.getSize(new THREE.Vector3());if(sz.x>5||sz.z>5)return;if(bb.intersectsBox(Z))console.warn('ZONE '+r.n+' '+bb.min.toArray().map(v=>v.toFixed(2))+' / '+bb.max.toArray().map(v=>v.toFixed(2)));}));}
const PU={};for(const k2 of new Set(Object.values(PAIR).flat()))PU[k2]=pup(OUTFIT[k2]);let PINIT=0;
function update(t){
  if(!PINIT){both(Object.values(PU).map(p=>p.g));PINIT=1;}Object.values(PU).forEach(p=>p.g.visible=false);
  const i=Math.floor(t/2)%NAMES.length,S=SG[i];SG.forEach((s,j)=>s.g.visible=j===i);
  env(S.env||'day');rim.intensity=2.2;rim.color.set(0xffc98a);fill.intensity=.55;if(S.update)S.update(t);
  const cv=+(QS.get('cv')||0),c0=S.cam,c=cv===2?[1.8,2.4,5.2,-.2,1.2,-1]:c0,u=(t%2)/2;cam(c,[c[0]+.15,c[1],c[2]-.1,c[3],c[4],c[5]],u,t,.01);camera.fov=S.fov;camera.updateProjectionMatrix();BLUR=1.2;CAPY=72;
  const [a,b]=PAIR[S.n];for(const k2 of[a,b])PU[k2].pl.material.color.set(S.tint||0xffffff);pput(PU[a],-.17,.35);prun(PU[a],t,[[0,'hips',{eyes:'smug',smirk:1}],[1,'point',{eyes:'open'}]],{talk:true});
  pput(PU[b],.42,-.55);prun(PU[b],t,[[0,'cross',{eyes:'open'}]],{ph:2});
  capEl.style.display='none';labels(t);
}
const XC=[];
