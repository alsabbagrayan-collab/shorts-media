// scene test: one preset per 2 s from the low close hero camera, two OUTFIT puppets at the acting spots
const people=[],pets=[];const dust=G(scene);
const NAMES=['street','office','diner','beach','museum','farm','lab'],PAIR={street:['police','kid'],office:['forger','woman'],diner:['chef','worker'],beach:['captain','kid'],museum:['woman','police'],farm:['farmer','worker'],lab:['scientist','doctor']};
const SG=NAMES.map(n=>{const g=G(scene);const r=SCN[n](g);r.g=g;r.n=n;return r;});
const PU={};for(const k2 of new Set(Object.values(PAIR).flat()))PU[k2]=pup(OUTFIT[k2]);let PINIT=0;
function update(t){
  if(!PINIT){both(Object.values(PU).map(p=>p.g));PINIT=1;}Object.values(PU).forEach(p=>p.g.visible=false);
  const i=Math.floor(t/2)%NAMES.length,S=SG[i];SG.forEach((s,j)=>s.g.visible=j===i);
  env('day');if(S.update)S.update(t);
  const cv=+(QS.get('cv')||0),c0=S.cam,c=cv===2?[1.8,2.4,5.2,-.2,1.2,-1]:c0,u=(t%2)/2;cam(c,[c[0]+.15,c[1],c[2]-.1,c[3],c[4],c[5]],u,t,.01);camera.fov=S.fov;camera.updateProjectionMatrix();BLUR=1.2;CAPY=72;
  const [a,b]=PAIR[S.n];pput(PU[a],-.4,.4);prun(PU[a],t,[[0,'hips',{eyes:'smug',smirk:1}],[1,'point',{eyes:'open'}]],{talk:true});
  pput(PU[b],.4,.25);prun(PU[b],t,[[0,'cross',{eyes:'open'}]],{ph:2});
  capEl.style.display='none';labels(t);
}
const XC=[];
