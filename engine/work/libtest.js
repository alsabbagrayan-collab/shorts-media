// library test: dense trench-field set + puppets
const SET=KIT.set({ground:'grass',hills:'green',far:'tree.round',pieces:[['house',-7,-16,{wall:0xd9c7a6,map:'brick',roof:0x5b5f66}],['house',6.5,-18,{wall:0xc98f7a,map:'brick',roof:0x6b4a3a}]]});
const dust=G(scene);for(let i=0;i<30;i++){const d=glow(dust,0xfff3d0,.05+rnd()*.07,[0,0,0],false);d.material.opacity=.25+rnd()*.3;d.u=[rnd(),rnd(),rnd(),rnd()];}
const people=[],pets=[];const W2=G(scene);
LIB.bank(W2,0,-1.9,9,.6);LIB.bagWall(W2,1.6,-3.6,3.2,3,-.15);LIB.bagWall(W2,-2.8,-4.2,2.4,2,.2);LIB.wire(W2,-4.5,-2.4,4.5,-2.6,7);
LIB.deadTree(W2,-3.2,-6,1);LIB.deadTree(W2,3.8,-8,1.3);LIB.deadTree(W2,-.6,-9,1.1);LIB.hay(W2,3.2,-4.6,1);LIB.hay(W2,4.1,-5.2,.85);LIB.hay(W2,-4.4,-5.5,1.1);
LIB.flag(W2,-2.2,-4.2,LIB.stripeFlag,.8);
LIB.pile(W2,-.9,-.3,.6,.5,80);LIB.pile(W2,1.0,-.6,.5,.35,50);LIB.pile(W2,.4,1.6,.35,.18,30);
LIB.poppies(W2,0,2.0,3.2,.8,30,.8);LIB.poppies(W2,0,-1.6,8,1.0,60,.9);LIB.poppies(W2,0,-5,12,3,90,1);
LIB.rubble(W2,.2,1.1,60,1.4,1);LIB.tufts(W2,0,1.4,4,1.4,26,1);LIB.tufts(W2,0,-1.8,9,1,40,1.1);
LIB.stump(W2,-.95,1.25,1);LIB.pin(W2,.85,1.0,1);LIB.pin(W2,1.0,1.15,1);LIB.pin(W2,.7,1.2,1);LIB.basket(W2,1.3,1.5,.9);
const PF=pup({coat:'#9a5a2e',shirt:'#f4efe4',tie:'#c62828',lapel:1,hair:'#d9d4cc',glasses:1,glove:'#3a2a20',boot:'#4a2e1c',sleeve:1});
const PS=pup({coat:'#6b6b3a',shirt:'#e8e0c8',badge:'#d9b54a',buttons:'#c9a33a',belt:'#4a3a20',cap:'beret',capC:'#4f5a2e',must:'#3a2a20',glove:'#3a2a20',boot:'#3a2a1a',sleeve:1});
const PUPS=[PF,PS];let PINIT=0;
function update(t){
  if(!PINIT){both(PUPS.map(p=>p.g));PINIT=1;}
  env('day');SET.update(t);LIB.wave(t);
  pput(PF,.15,.55);prun(PF,t,[[0,'hips',{eyes:'smug',smirk:1}],[1.2,'point',{eyes:'open'}],[2.4,'fist',{eyes:'happy',smile:1,mouth:.8}]],{talk:t<2.4});
  pput(PS,-.75,-.9);prun(PS,t,[[0,'cross',{eyes:'angry',smile:-.6}]],{ph:2});
  cam([.25,.85,3.0,.05,1.2,.3],[0,.9,2.7,.05,1.25,.3],cl(t/4),t,.01);camera.fov=50;camera.updateProjectionMatrix();BLUR=2.0;CAPY=72;
  const fr=x=>x-Math.floor(x);dust.children.forEach((d,i)=>{d.position.set(camera.position.x-2.6+5.2*fr(d.u[0]+t*.012*(i%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),camera.position.z-6+4*d.u[2]);});
  capEl.style.display='none';labels(t);
}
const XC=[];
