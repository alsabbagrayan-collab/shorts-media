// joined test v5: 12 places x 2.6 s, new outfits, acting poses, extras walking by, whip cuts
const people=[],pets=[];const dust=G(scene);
const NAMES=['street','office','diner','museum','lab','farm','beach','night','classroom','hospital','trench','snow'];
const SG=NAMES.map(n=>{const g=G(scene);const r=SCN[n](g);r.g=g;r.n=n;return r;});
SG.forEach((S,i)=>{const n=NAMES[i],F=G(S.g);if(['street','farm','beach','trench'].includes(n))for(const sx of[-1,1]){LIB.poppies(F,sx*.62,1.5,.3,.25,6,.95);LIB.tufts(F,sx*.6,1.55,.4,.3,6,1.1);}});
const C={};for(const k2 of['kid','police','scientist','worker','chef','forger','captain','woman','doctor','farmer','hoodie','soldier','nurse','pilot','grandma','businesswoman'])if(OUTFIT[k2])C[k2]=pup(OUTFIT[k2]);
const ALL=Object.values(C);
ALL.forEach(P=>{P.pl.castShadow=true;P.pl.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:P.tex,alphaTest:.35,side:THREE.DoubleSide});});
const EX=[pupExtra('woman'),pupExtra('hoodie'),pupExtra('worker')];
let PINIT=0;const D=2.6;
const LINES=['Why does this kid wave at every cop?','The office found something weird.','The chef was furious.','The museum said nothing.','So the lab tested it.','The farmer just laughed.',
  'The captain pointed at the sea.','At night it got stranger.','The teacher was shocked.','Even the nurse fainted.','The soldiers heard it too.','And grandma knew all along.'];
const WORDS=LINES.flatMap((l,i)=>SK.words(l,i*D+.15,i*D+D-.35));
['cop','weird','furious','museum','tested','laughed','sea','night','shocked','fainted','soldiers','grandma'].forEach(w=>SK.KEY.add(w));
const CAST=[
  ['police','kid',[[0,'hips',{eyes:'smug'}],[1.4,'salute',{eyes:'open',smile:.4}]],[[0,'down',{walk:1,dir:-1,eyes:'happy',smile:1}],[1.3,'wave',{wave:1,eyes:'happy',mouth:.7,smile:1}]],1],
  ['scientist','worker',[[0,'hold',{prop:'paper',eyes:'wide',mouthS:'O',mouth:.8,mark:'!'}]],[[0,'phone',{prop:'phone',eyes:'smug'}],[1.4,'shrug',{eyes:'open',brows:1,mark:'?'}]]],
  ['chef','forger',[[0,'shout',{eyes:'angry',mouth:1,mark:'vein'}]],[[0,'hold',{prop:'cup',eyes:'wide',sweat:1}],[1.2,'scared',{eyes:'wide',mouthS:'O',mouth:.8,mark:'shock'}]]],
  ['forger','police',[[0,'think',{eyes:'smug'}],[1.3,'present',{eyes:'happy',smile:1,mouth:.6}]],[[0,'cross',{eyes:'angry',smile:-.6}],[1.5,'facepalm',{eyes:'closed'}]]],
  ['doctor','scientist',[[0,'hold',{prop:'glass',eyes:'open'}],[1.2,'point',{eyes:'wide',mouthS:'O',mouth:.7}]],[[0,'think',{eyes:'smug'}],[1.3,'cheer',{eyes:'happy',mouth:1,smile:1}]]],
  ['farmer','hoodie',[[0,'laugh',{eyes:'happy',mouth:1,smile:1}]],[[0,'shrug',{eyes:'open',brows:1}],[1.4,'facepalm',{eyes:'closed'}]]],
  ['captain','woman',[[0,'point',{eyes:'wide',mouthS:'O',mouth:.7}]],[[0,'hips',{eyes:'open'}],[1.1,'cheer',{jump:1,eyes:'happy',mouth:1,smile:1}]]],
  ['hoodie','businesswoman',[[0,'sneak',{eyes:'smug'}]],[[0,'phone',{prop:'phone',eyes:'wide',mark:'?'}]]],
  ['businesswoman','kid',[[0,'hips',{eyes:'wide',mouthS:'O',mouth:.8,mark:'!'}]],[[0,'wave',{wave:1,eyes:'happy',mouth:.6,smile:1}]]],
  ['doctor','nurse',[[0,'scared',{eyes:'wide',mouthS:'O',mouth:.9}]],[[0,'hold',{prop:'paper',eyes:'wide'}],[.9,'faint',{}]]],
  ['soldier','pilot',[[0,'salute',{eyes:'open'}],[1.2,'shout',{eyes:'angry',mouth:1}]],[[0,'hips',{eyes:'wide',mark:'!'}]]],
  ['grandma','kid',[[0,'hips',{eyes:'smug',smirk:1}],[1.2,'point',{eyes:'happy',smile:1,mouth:.6}]],[[0,'cheer',{eyes:'happy',mouth:1,smile:1}]]]];
function update(t){
  if(!PINIT){both([...ALL.map(p=>p.g),...EX.map(e=>e.g)]);PINIT=1;}
  ALL.forEach(p=>p.g.visible=false);EX.forEach(e=>e.g.visible=false);
  const i=Math.min(NAMES.length-1,Math.floor(t/D)),S=SG[i],u=t-i*D;SG.forEach((s,j)=>s.g.visible=j===i);
  env(S.env||'day');rim.intensity=2.2;rim.color.set(0xffc98a);fill.intensity=.55;if(S.update)S.update(t);
  const c0=S.cam||[0,.8,2.4,0,1.15,.2],sw=i%2?1:-1;camera.fov=S.fov||50;CAPY=74;
  SK.move([c0[0]+.12*sw,c0[1]-.04,c0[2]+.45,c0[3],c0[4],c0[5]],[c0[0]-.06*sw,c0[1],c0[2]+.2,c0[3],c0[4],c0[5]],u/D,t);SK.focus(1.8);
  const [a,b,ba,bb,walkR]=CAST[i];for(const k2 of[a,b])C[k2].pl.material.color.set(S.tint||0xffffff);
  if(!['office','diner','museum','lab','classroom','hospital'].includes(NAMES[i])){pext(EX[i%3],u,-2.6,-3.2,2.6,-3.4,{sp:.9,s:.9});pext(EX[(i+1)%3],u+1,2.8,-3.9,-2.8,-3.7,{sp:.8,s:.9});}
  pput(C[a],-.17,.35);prun(C[a],u,ba,{talk:u<1.2});
  const bx=walkR?lerp(1.3,.36,ez(cl(u/1.3))):.36;pput(C[b],bx,-.6,{s:b==='kid'?.82:1});prun(C[b],u,bb,{ph:2,talk:u>1.8});
  camera.updateProjectionMatrix();SK.whip(t,NAMES.map((_,k)=>k*D).slice(1),.16);
  SK.cap(t,WORDS);labels(t);
}
const XC=[];
