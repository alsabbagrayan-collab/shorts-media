// puppet test: every OUTFIT preset, faces, gaits, props, jump, sit, clap (2 s per shot)
const SET=KIT.set({ground:'grass',hills:'green',far:'tree.round',pieces:[['house',-7,-16,{wall:0xd9c7a6,map:'brick',roof:0x5b5f66}],['house',6.5,-18,{wall:0xc98f7a,map:'brick',roof:0x6b4a3a}]]});
const people=[],pets=[];const W2=G(scene),dust=G(scene);
LIB.bank(W2,0,-2.6,9,.6);LIB.hay(W2,3.2,-4.6,1);LIB.hay(W2,-3.6,-5.2,1.1);LIB.deadTree(W2,3.8,-8,1.3);LIB.flag(W2,-2.2,-4.2,LIB.stripeFlag,.8);
LIB.tufts(W2,0,-1.8,9,1,40,1.1);LIB.poppies(W2,0,-3.5,12,2,60,1);LIB.stump(W2,.85,-.2,1.1);
const N=Object.keys(OUTFIT).filter(k=>!['suit','sailor','builder'].includes(k)),PP={};for(const n of N)PP[n]=pup(OUTFIT[n]);
let PINIT=0;
function update(t){
  if(!PINIT){both(Object.values(PP).map(p=>p.g));PINIT=1;}
  env('day');SET.update(t);
  for(const p of Object.values(PP))p.g.visible=false;
  const sh=Math.floor(t/2),u=t-sh*2;camera.fov=50;camera.updateProjectionMatrix();
  const CAMS=[[0,1.05,3.5,0,1.05,0],[0,1.05,3.5,0,1.05,0],[0,1.0,3.5,0,1.0,0],[0,1.0,3.4,0,1.0,0],[.05,1.0,3.8,.05,1.0,0],[0,1.25,1.9,0,1.3,0],[0,1.45,1.6,0,1.5,0]];cam(CAMS[Math.min(sh,6)]);
  const row=(names,beats,opts={})=>names.forEach((n,i)=>{const x0=(i-(names.length-1)/2)*.62;pput(PP[n],x0,0);prun(PP[n],u,beats[i],{ph:i*1.3,...(opts[i]||{})});});
  if(sh===0){row(['forger','police','chef'],[[[0,'hips',{eyes:'smug',smirk:1}],[1,'point',{eyes:'open',mouth:.8,turn:.6}]],[[0,'cross',{eyes:'angry',smile:-.6}],[1,'salute',{eyes:'open',brows:.5,mouthS:'teeth'}]],[[0,'present',{eyes:'happy',mouth:.9,smile:1}],[1,'hold',{eyes:'wide',mouthS:'O',mouth:.7,brows:1,prop:'cup'}]]],[{talk:1}]);}
  else if(sh===1){row(['doctor','worker','captain'],[[[0,'think',{eyes:'closed',turn:-.5}],[1,'show',{eyes:'open',prop:'paper',turn:.4,smile:.8}]],[[0,'down',{eyes:'sad',sweat:1,smile:-.5}],[1,'hold',{eyes:'open',prop:'wrench',mouth:.6}]],[[0,'wave',{eyes:'happy',wave:1,mouth:.7}],[1,'chin',{eyes:'smug',smirk:1,turn:-.6}]]]);}
  else if(sh===5){row(['farmer','woman'],[[[0,'hips',{eyes:'open',mouth:.8,smile:1}],[1,'shrug',{eyes:'wide',brows:1,mouthS:'wavy'}]],[[0,'clap',{eyes:'happy',mouth:.6,smile:1,blush:1}],[1,'present',{eyes:'sad',tears:1,frown:1,mouth:.4}]]]);}
  else if(sh===6){const F=[['open',{}],['smug',{smirk:1}],['happy',{mouth:.9,smile:1}],['wide',{mouthS:'O',mouth:.6,brows:1}],['angry',{mouthS:'teeth'}],['sad',{tears:1,frown:1,mouth:.3}],['closed',{blush:1}],['open',{sweat:1,mouthS:'wavy',brow:'sad'}]];
    const bt=F.map((f,i)=>[i*.25,'down',{eyes:f[0],...f[1]}]),bt2=F.map((f,i)=>[i*.25,'down',{eyes:f[0],turn:-.6,...f[1]}]);row(['captain','woman'],[bt,bt2]);}
  else if(sh===2){row(['kid','scientist','hoodie'],[[[0,'cheer',{eyes:'happy',mouth:1,smile:1}],[1,'phone',{eyes:'open'}]],[[0,'face',{eyes:'closed',mouthS:'flat'}],[1,'hold',{eyes:'wide',prop:'glass',propHand:'R',turn:.5,mouthS:'O',mouth:.4}]],[[0,'down',{eyes:'angry',mouthS:'teeth',brows:0}],[1,'hold',{eyes:'happy',prop:'money',mouth:.8,smile:1}]]]);}
  else if(sh===3){// gaits: walk side-on, run side-on, walk toward camera
    pput(PP.police,-.9+u*.5,-.2);prun(PP.police,u,[[0,'down',{walk:1,dir:1,eyes:'open',smile:.6}]]);
    pput(PP.chef,1.3-u*1.1,.9);prun(PP.chef,u,[[0,'down',{run:1,dir:-1,eyes:'wide',mouthS:'O',mouth:.6,sweat:1}]]);
    pput(PP.woman,.35,-1.2+u*.3);prun(PP.woman,u,[[0,'down',{walk:1,dir:0,eyes:'happy',mouth:.5}]],{talk:1});}
  else if(sh===4){// jump, sit, clap
    pput(PP.kid,-.45,0);prun(PP.kid,u,[[0,'down',{eyes:'happy',mouth:.8,smile:1}],[.2,'down',{jump:1,eyes:'happy',mouth:1,smile:1}]]);
    pput(PP.farmer,.42,.5);prun(PP.farmer,u,[[0,'knees',{sit:1,dir:1,turn:.5,eyes:'smug',smirk:1}]]);
    pput(PP.forger,.05,-.5);prun(PP.forger,u,[[0,'clap',{eyes:'happy',mouth:.7,smile:1,turn:-.3}]]);}
  BLUR=1.4;CAPY=72;capEl.style.display='none';labels(t);
}
const XC=[];
