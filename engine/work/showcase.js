// joined test: new characters + new scenes + camera kit, 4 places x 5 s
const people=[],pets=[];const dust=G(scene);
const SG=['street','office','diner','beach'].map(n=>{const g=G(scene);const r=SCN[n](g);r.g=g;r.n=n;return r;});
const C={};for(const k2 of['kid','police','scientist','worker','chef','forger','captain','woman'])C[k2]=pup(OUTFIT[k2]);
const ALL=Object.values(C);let PINIT=0;
const WORDS=[...SK.words('Why does this kid wave at every cop?',.2,3.0),...SK.words('The lab found something weird.',5.2,8.2),...SK.words('Nobody at the diner believed it.',10.2,13.4),...SK.words('Until the captain saw it too!',15.2,18.4)];
['cop','weird','believed','captain'].forEach(w=>SK.KEY.add(w));
function update(t){
  if(!PINIT){both(ALL.map(p=>p.g));PINIT=1;}
  ALL.forEach(p=>p.g.visible=false);
  const i=Math.min(3,Math.floor(t/5)),S=SG[i],u=t-i*5;SG.forEach((s,j)=>s.g.visible=j===i);
  env('day');if(S.update)S.update(t);
  const c0=[0,.95,3.05,0,1.22,.2];camera.fov=52;CAPY=74;
  if(i===0){SK.move([c0[0]-.4,c0[1]-.1,c0[2]+.5,c0[3],c0[4],c0[5]],c0,u/5,t);SK.focus(lerp(2.2,1.2,ez(cl(u/2))));
    const kx=lerp(1.2,.38,ez(cl(u/2.2)));pput(C.kid,kx,.5,{s:.8});prun(C.kid,u,[[0,'down',{walk:1,dir:-1,eyes:'happy',smile:1}],[2.2,'wave',{wave:1,eyes:'happy',mouth:.7,smile:1}]]);
    pput(C.police,-.38,.2);prun(C.police,u,[[0,'hips',{eyes:'smug'}],[2.6,'salute',{eyes:'open',smile:.4}],[3.8,'hips',{eyes:'happy',smile:1}]],{ph:1});}
  else if(i===1){SK.move(c0,[c0[0]+.35,c0[1],c0[2]-.3,c0[3],c0[4],c0[5]],u/5,t);SK.focus(1.4);
    pput(C.scientist,-.4,.35);prun(C.scientist,u,[[0,'hold',{prop:'paper',eyes:'open'}],[1.4,'hold',{prop:'paper',eyes:'wide',mouthS:'O',mouth:.8,sweat:1}],[3.2,'point',{eyes:'wide',brows:1}]],{talk:u>3.2});
    pput(C.worker,.42,.15);prun(C.worker,u,[[0,'phone',{prop:'phone',eyes:'smug'}],[2.2,'shrug',{eyes:'open',brows:1,mouth:.4}]],{ph:2});}
  else if(i===2){SK.move([c0[0]+.3,c0[1],c0[2],c0[3],c0[4],c0[5]],[c0[0]-.2,c0[1],c0[2]-.2,c0[3],c0[4],c0[5]],u/5,t);SK.focus(1.4);
    pput(C.chef,-.4,.3);prun(C.chef,u,[[0,'hips',{eyes:'smug',smirk:1}],[1.6,'cross',{eyes:'angry',smile:-.6}],[3.4,'face',{eyes:'closed',smile:-.4}]],{talk:u<1.5});
    pput(C.forger,.42,.2);prun(C.forger,u,[[0,'hold',{prop:'cup',eyes:'open'}],[2.0,'clap',{clap:1,eyes:'happy',mouth:1,smile:1}]],{ph:3});}
  else{SK.move(c0,[c0[0],c0[1]+.1,c0[2]-.35,c0[3],c0[4]+.05,c0[5]],u/5,t);SK.focus(1.6);
    pput(C.captain,-.4,.3);prun(C.captain,u,[[0,'think',{eyes:'smug'}],[1.4,'point',{eyes:'wide',mouthS:'O',mouth:.7}]],{talk:u>2.4});
    pput(C.woman,.42,.25);prun(C.woman,u,[[0,'hips',{eyes:'open'}],[1.8,'cheer',{jump:1,eyes:'happy',mouth:1,smile:1}],[3.2,'cheer',{eyes:'happy',mouth:.8,smile:1}]],{ph:4});}
  camera.updateProjectionMatrix();SK.shake(t,7.0,.03);
  SK.cap(t,WORDS);labels(t);
}
const XC=[];
