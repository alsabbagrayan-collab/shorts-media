// scene test: one preset per 2 seconds (street, office, diner, beach) with two puppets in the acting area
const people=[],pets=[];const dust=G(scene);
const SG=['street','office','diner','beach'].map(n=>{const g=G(scene);const r=SCN[n](g);r.g=g;r.n=n;return r;});
const PA=pup({coat:'#2f6fbf',shirt:'#f4efe4',tie:'#f2c230',lapel:1,hair:'#3a2414',glove:'#3a2a20',boot:'#4a2e1c'});
const PB=pup({coat:'#d8322a',shirt:'#fff6e6',buttons:'#f2c230',cap:'beret',capC:'#2aa1a8',must:'#3a2a20',glove:'#3a2a20',boot:'#3a2a1a'});
let PINIT=0;
function update(t){
  if(!PINIT){both([PA.g,PB.g]);PINIT=1;}
  const i=Math.floor(t/2)%4,S=SG[i];SG.forEach((s,j)=>s.g.visible=j===i);
  env('day');if(S.update)S.update(t);
  const cv=+(QS.get('cv')||0),c0=S.cam,c=cv===1?[-1.6,1.3,4.2,.3,1.1,-.5]:cv===2?[1.8,2.4,5.2,-.2,1.2,-1]:c0,u=(t%2)/2;cam(c,[c[0]+.25,c[1],c[2]-.15,c[3],c[4],c[5]],u,t,.01);camera.fov=S.fov;camera.updateProjectionMatrix();BLUR=1.2;CAPY=72;
  pput(PA,-.5,.35);prun(PA,t,[[0,'hips',{eyes:'smug',smirk:1}],[1,'point',{eyes:'open'}]],{talk:true});
  pput(PB,.55,.15);prun(PB,t,[[0,'cross',{eyes:'open'}]],{ph:2});
  capEl.style.display='none';labels(t);
}
const XC=[];
