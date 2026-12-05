// puppet test round 4: new outfits, big acting (scared/laugh/facepalm/shout/sneak/faint), emotion marks, dog, cheap background extras
// build: python3 tools/buildS.py work/lib.js work/scenes.js work/puppet.js work/puptest.js
const people=[],pets=[];const dust=G(scene);
const SG=['beach','diner'].map(n=>{const g=G(scene);const r=SCN[n](g);r.g=g;return r;});
const PP={};for(const n of['soldier','astronaut','businesswoman','oldwoman','nurse','pilot','police','worker','kid'])PP[n]=pup(OUTFIT[n]);
const DOG=pdog();const EX=['farmer','woman','chef','hoodie','doctor','captain'].map(n=>pupExtra(n));
let PINIT=0;
function update(t){
  if(!PINIT){both([...Object.values(PP).map(p=>p.g),DOG.g]);PINIT=1;}
  for(const p of Object.values(PP))p.g.visible=false;DOG.g.visible=false;EX.forEach(e=>e.g.visible=false);
  const sh=Math.floor(t/2),u=t-sh*2,si=sh===5?0:sh%2;SG.forEach((s,j)=>s.g.visible=j===si);env('day');if(SG[si].update)SG[si].update(t);
  camera.fov=50;camera.updateProjectionMatrix();
  const two=(a,b,ba,bb,cz=2.5,cy=1.2)=>{cam([0,cy,cz,0,cy,0]);pput(PP[a],-.38,0);prun(PP[a],u,ba,{ph:1});pput(PP[b],.38,0);prun(PP[b],u,bb,{ph:2});};
  if(sh===0)two('soldier','astronaut',[[0,'hips',{eyes:'open'}],[.5,'scared',{dir:-1}]],[[0,'shout',{dir:-1}]]);
  else if(sh===1)two('businesswoman','oldwoman',[[0,'laugh',{}]],[[0,'hips',{eyes:'open'}],[.5,'facepalm',{}]]);
  else if(sh===2)two('nurse','pilot',[[0,'sneak',{walk:.45,dir:1,mark:'?'}]],[[0,'hips',{eyes:'open'}],[.6,'salute',{eyes:'wide',mark:'!',brows:1}]]);
  else if(sh===3)two('worker','kid',[[0,'cross',{eyes:'angry',mark:'vein',mouthS:'teeth'}]],[[0,'down',{eyes:'wide',mark:'sweatfly',sweat:1,mouthS:'wavy'}]]);
  else if(sh===4){cam([0,1.1,3.2,0,1.0,0]);pput(PP.police,-.75,.3);prun(PP.police,u,[[0,'hips',{eyes:'open'}],[.4,'faint',{}]]);
    pput(DOG,.6,.6);pdrun(DOG,u,{bark:1});}
  else{cam([0,1.1,3.4,0,1.0,0]);EX.forEach((e,i)=>{if(i<4)pext(e,t+i*1.7,-2.2+(i%2)*4.4,-1.6-i*.5,2.2-(i%2)*4.4,-1.6-i*.5,{sp:.7+.1*i});else pidle(e,t,-1+(i-4)*2.2,-2.6,{ph:i});});
    pput(DOG,-.8+u*.8,.6,{flip:0});pdrun(DOG,u,{walk:1,tongue:1});pput(PP.kid,.3,.3);prun(PP.kid,u,[[0,'wave',{wave:1,eyes:'happy',mouth:.7}]]);}
  BLUR=1.2;CAPY=72;capEl.style.display='none';labels(t);
}
const XC=[];
