// joined test: new characters + new scenes + camera kit, 7 places x 4 s
const people=[],pets=[];const dust=G(scene);
const NAMES=['street','office','diner','museum','lab','farm','beach'];
const SG=NAMES.map(n=>{const g=G(scene);const r=SCN[n](g);r.g=g;r.n=n;return r;});
SG.forEach((S,i)=>{const n=NAMES[i],F=G(S.g),out=['street','farm','beach'].includes(n);
  for(const sx of[-1,1]){const x0=sx*.5,z0=1.55;
    if(out){LIB.poppies(F,x0,z0,.35,.25,7,1.3);LIB.tufts(F,x0,z0+.05,.4,.3,5,1.2);}
    else if(LIB.pottedPlant)LIB.pottedPlant(F,x0+sx*.08,z0,{s:1.1});}});
const C={};for(const k2 of['kid','police','scientist','worker','chef','forger','captain','woman','doctor','farmer','hoodie'])C[k2]=pup(OUTFIT[k2]);
const ALL=Object.values(C);
// real sun shadows cast by the flat characters (alpha-cut so the shadow has their outline)
ALL.forEach(P=>{P.pl.castShadow=true;P.pl.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:P.tex,alphaTest:.35,side:THREE.DoubleSide});});let PINIT=0;const D=4;
const WORDS=[...SK.words('Why does this kid wave at every cop?',.2,3.4),...SK.words('The office found something weird.',4.2,7.4),...SK.words('Nobody at the diner believed it.',8.2,11.4),
  ...SK.words('Not even the museum.',12.2,15.0),...SK.words('So the lab tested it.',16.2,19.2),...SK.words('Then the farmer laughed.',20.2,23.2),...SK.words('Until the captain saw it too!',24.2,27.4)];
['cop','weird','believed','museum','tested','laughed','captain'].forEach(w=>SK.KEY.add(w));
// cast per place: [left, right, left beats, right beats, right walks in]
const CAST=[
  ['police','kid',[[0,'hips',{eyes:'smug'}],[2.2,'salute',{eyes:'open',smile:.4}]],[[0,'down',{walk:1,dir:-1,eyes:'happy',smile:1}],[1.8,'wave',{wave:1,eyes:'happy',mouth:.7,smile:1}]],1],
  ['scientist','worker',[[0,'hold',{prop:'paper',eyes:'open'}],[1.2,'hold',{prop:'paper',eyes:'wide',mouthS:'O',mouth:.8,sweat:1}],[2.6,'point',{eyes:'wide',brows:1}]],[[0,'phone',{prop:'phone',eyes:'smug'}],[2.0,'shrug',{eyes:'open',brows:1,mouth:.4}]]],
  ['chef','forger',[[0,'hips',{eyes:'smug',smirk:1}],[1.4,'cross',{eyes:'angry',smile:-.6}],[2.8,'face',{eyes:'closed',smile:-.4}]],[[0,'hold',{prop:'cup',eyes:'open'}],[1.8,'clap',{clap:1,eyes:'happy',mouth:1,smile:1}]]],
  ['forger','police',[[0,'think',{eyes:'smug'}],[1.6,'present',{eyes:'happy',smile:1,mouth:.6}]],[[0,'cross',{eyes:'angry',smile:-.6}],[2.2,'shrug',{eyes:'sad',brows:1}]]],
  ['doctor','scientist',[[0,'hold',{prop:'glass',eyes:'open'}],[1.6,'point',{eyes:'wide',mouthS:'O',mouth:.7}]],[[0,'think',{eyes:'smug'}],[2.0,'cheer',{eyes:'happy',mouth:1,smile:1}]]],
  ['farmer','hoodie',[[0,'hips',{eyes:'open'}],[1.2,'hips',{eyes:'happy',mouth:1,smile:1}]],[[0,'shrug',{eyes:'open',brows:1}],[2.0,'face',{eyes:'closed',smile:-.3}]]],
  ['captain','woman',[[0,'think',{eyes:'smug'}],[1.4,'point',{eyes:'wide',mouthS:'O',mouth:.7}]],[[0,'hips',{eyes:'open'}],[1.6,'cheer',{jump:1,eyes:'happy',mouth:1,smile:1}]]]];
function update(t){
  if(!PINIT){both(ALL.map(p=>p.g));PINIT=1;}
  ALL.forEach(p=>p.g.visible=false);
  const i=Math.min(NAMES.length-1,Math.floor(t/D)),S=SG[i],u=t-i*D;SG.forEach((s,j)=>s.g.visible=j===i);
  env('day');if(S.update)S.update(t);
  const c0=S.cam||[0,.8,2.4,0,1.15,.2],sw=i%2?1:-1;camera.fov=S.fov||50;CAPY=74;
  SK.move([c0[0]+.12*sw,c0[1]-.04,c0[2]+.45,c0[3],c0[4],c0[5]],[c0[0]-.06*sw,c0[1],c0[2]+.2,c0[3],c0[4],c0[5]],u/D,t);SK.focus(1.8);
  const [a,b,ba,bb,walkR]=CAST[i];
  pput(C[a],-.17,.35);prun(C[a],u,ba,{talk:u<1.4});
  const bx=walkR?lerp(1.3,.42,ez(cl(u/1.8))):.42;pput(C[b],bx,-.55,{s:b==='kid'?.82:1});prun(C[b],u,bb,{ph:2,talk:u>2.6});
  camera.updateProjectionMatrix();SK.whip(t,NAMES.map((_,k)=>k*D).slice(1));
  SK.cap(t,WORDS);labels(t);
}
const XC=[];
