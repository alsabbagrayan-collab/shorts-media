// puppet test round 2 (big): hands on hips, raised arms clear of head/hat, deliberate touches, side-on walk/run in profile, toward-camera run, contact shadows on light floors
// build: python3 tools/buildS.py work/lib.js work/scenes.js work/puppet.js work/puptest.js
const people=[],pets=[];const dust=G(scene);
const SG=['beach','diner'].map(n=>{const g=G(scene);const r=SCN[n](g);r.g=g;return r;});
const PP={};for(const n of['police','forger','chef','captain','worker','farmer','woman','scientist','hoodie','kid','doctor'])PP[n]=pup(OUTFIT[n]);
let PINIT=0;
function update(t){
  if(!PINIT){both(Object.values(PP).map(p=>p.g));PINIT=1;}
  for(const p of Object.values(PP))p.g.visible=false;
  const sh=Math.floor(t/2),u=t-sh*2,si=sh%2;SG.forEach((s,j)=>s.g.visible=j===si);env('day');if(SG[si].update)SG[si].update(t);
  camera.fov=50;camera.updateProjectionMatrix();
  const two=(a,b,ba,bb,cz=2.4,cy=1.2)=>{cam([0,cy,cz,0,cy,0]);pput(PP[a],-.36,0);prun(PP[a],u,ba,{ph:1});pput(PP[b],.36,0);prun(PP[b],u,bb,{ph:2});};
  if(sh===0)two('police','forger',[[0,'hips',{eyes:'smug',smirk:1}]],[[0,'hips',{eyes:'happy',mouth:.6,smile:1}]]);
  else if(sh===1)two('chef','captain',[[0,'cheer',{eyes:'happy',mouth:1,smile:1}]],[[0,'wave',{wave:1,eyes:'happy',mouth:.6}]]);
  else if(sh===2)two('scientist','doctor',[[0,'show',{prop:'paper',eyes:'wide',mouthS:'O',mouth:.6}]],[[0,'point',{eyes:'open',mouth:.6,turn:.4}]]);
  else if(sh===3)two('worker','woman',[[0,'salute',{eyes:'open',smile:.5}]],[[0,'think',{eyes:'smug',turn:-.4}]]);
  else if(sh===4){cam([0,1.1,3.0,0,1.0,0]);pput(PP.police,-.55+u*.45,.5);prun(PP.police,u,[[0,'down',{walk:1,dir:1,eyes:'open',smile:.6}]]);
    pput(PP.hoodie,1.1-u*.9,-.4);prun(PP.hoodie,u,[[0,'down',{run:1,dir:-1,eyes:'wide',mouthS:'O',mouth:.5}]]);}
  else{cam([0,1.1,3.0,0,1.0,0]);pput(PP.kid,-.35,.4-u*.2);prun(PP.kid,u,[[0,'down',{run:1,dir:0,eyes:'happy',mouth:.8,smile:1}]]);
    pput(PP.farmer,.45,0);prun(PP.farmer,u,[[0,'hold',{prop:'glass',eyes:'smug',smirk:1}]]);}
  BLUR=1.2;CAPY=72;capEl.style.display='none';labels(t);
}
const XC=[];
