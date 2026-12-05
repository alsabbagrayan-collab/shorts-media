// puppet test: Segment Zero-style 2D cut-out characters in the museum
const PF=pup({coat:'#9a5a2e',shirt:'#f4efe4',tie:'#c62828',lapel:1,hair:'#d9d4cc',glasses:1,glove:'#3a2a20',boot:'#4a2e1c',sleeve:1});
const PC2=pup({coat:'#1f2f57',cap:'police',capC:'#1c2a4a',badge:'#e8c14a',buttons:'#e8c14a',belt:'#151515',glove:'#111',boot:'#111',sleeve:1});
const PD=pup({coat:'#6b3fa0',shirt:'#f4efe4',must:'#4a2e1c',cap:'beret',capC:'#b03a2e',glove:'#f4efe4',boot:'#3a2414',sleeve:1});
const PUPS=[PF,PC2,PD];const DW=[{"w": "Want", "s": 0.2, "e": 0.52}, {"w": "to", "s": 0.55, "e": 0.87}, {"w": "see", "s": 0.9, "e": 1.22}, {"w": "how", "s": 1.25, "e": 1.57}, {"w": "I", "s": 1.6, "e": 1.92}, {"w": "fooled", "s": 1.95, "e": 2.27}, {"w": "forty-six", "s": 2.3, "e": 2.62}, {"w": "museums?", "s": 2.65, "e": 2.97}, {"w": "They", "s": 4.3, "e": 4.63}, {"w": "hung", "s": 4.66, "e": 4.98}, {"w": "my", "s": 5.01, "e": 5.34}, {"w": "fakes", "s": 5.37, "e": 5.7}, {"w": "on", "s": 5.73, "e": 6.06}, {"w": "their", "s": 6.09, "e": 6.41}, {"w": "walls.", "s": 6.44, "e": 6.77}, {"w": "And", "s": 8.4, "e": 8.8}, {"w": "the", "s": 8.83, "e": 9.24}, {"w": "police", "s": 9.27, "e": 9.67}, {"w": "couldn't", "s": 9.7, "e": 10.1}, {"w": "touch", "s": 10.13, "e": 10.54}, {"w": "me.", "s": 10.57, "e": 10.97}];
function capD(t){let cur=null;for(let i=0;i<DW.length;i++){const w=DW[i],n=DW[i+1],end=n&&n.s-w.e<.3?n.s:w.e+.22;if(t>=w.s-.02&&t<end){cur=w;break;}}if(!cur){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=cur.w;capEl.style.top=CAPY+'%';const s2=.86+.14*pop(t,cur.s-.02,.1);capEl.style.transform=`translate(-50%,-50%) scale(${s2})`;}let PINIT=0;
function camF(a,b,x,t){cam(a,b,EZ(x),t,.012);}
function update(t){
  if(!PINIT){both(PUPS.map(p=>p.g));PINIT=1;}
  people.forEach(p=>{p.g.visible=false;});fpeople.forEach(p=>{p.g.visible=false;});fHeld.forEach(o=>o.visible=false);fProps.forEach(o=>o.visible=false);PUPS.forEach(p=>p.g.visible=false);
  rainM.visible=false;mtn.visible=false;SCL.visible=false;VAN.visible=false;KI2.visible=false;sparks.visible=false;bills.visible=false;L.forEach(o=>o.e.style.display='none');
  env('day');FV=52;BLUR=2.2;NOW=t;SHOT0=-9;CAPY=70;
  if(t<4){ // forger talks straight to us, low wide close-up
    pput(PF,0,.6);prun(PF,t,[[0,'hips',{eyes:'smug',smile:.7,smirk:1}],[1.0,'point',{eyes:'open',look:[.3,0]}],[2.2,'chin',{eyes:'smug',smirk:1}],[3.1,'fist',{eyes:'happy',smile:1,mouth:.8}]],{talk:t<3.1});
    camF([.15,.95,2.55,0,1.25,.6],[-.05,1.0,2.25,0,1.3,.6],t/4,t);}
  else if(t<8){const u=t-4; // presents a painting to the director
    pput(PF,-.45,.2,{yaw:.25});const pf=prun(PF,u,[[0,'hold',{eyes:'smug',smile:.8}],[1.6,'hold',{eyes:'open',look:[.6,0]}],[2.8,'present',{eyes:'happy',smile:1,mouth:.7}]],{talk:u>.4&&u<2.6});
    cF.visible=true;setPT(cF,PT.lady);const hl=phand(PF,'L'),hr=phand(PF,'R');if(u<2.8){cF.position.copy(hl).add(hr).multiplyScalar(.5);cF.position.z+=.06;cF.position.y-=.12;cF.rotation.set(0,PF.g.rotation.y,0);cF.scale.setScalar(.6);}
    else{const w=ez(cl((u-2.8)/.4));cF.position.lerpVectors(hl.clone().add(hr).multiplyScalar(.5),new THREE.Vector3(.12,1.0,.45),w);cF.rotation.set(0,lerp(PF.g.rotation.y,0,w),0);cF.scale.setScalar(.6);}
    pput(PD,.75,.0,{yaw:-.3});prun(PD,u,[[0,'down',{eyes:'open',smile:.2}],[1.0,'down',{eyes:'wide',mouth:.9,smile:.3,brows:1}],[2.4,'cheer',{eyes:'happy',mouth:1,smile:1}],[3.3,'point',{eyes:'happy',mouth:.6,smile:1}]],{ph:2});
    camF([0,1.15,3.4,.1,1.15,.1],[.15,1.15,3.0,.15,1.2,.1],u/4,t);}
  else{const u=t-8; // the cop can't do anything
    pput(PC2,.25,.5);prun(PC2,u,[[0,'cross',{eyes:'angry',smile:-.6}],[1.2,'face',{eyes:'angry',smile:-.8,mouth:.3}],[2.5,'shrug',{eyes:'open',smile:-.4,brows:1,mouth:.5}]],{talk:u>2.5&&u<3.3,ph:1});
    pput(PF,-.75,-.6);prun(PF,u,[[0,'wave',{eyes:'happy',smile:1,wave:1,mouth:.6}],[2.2,'hips',{eyes:'smug',smirk:1}]],{ph:3});
    camF([.3,1.25,3.0,.05,1.25,0],[.1,1.25,2.7,0,1.3,0],u/4,t);}
  useSet('m1');scene.fog=null;camera.fov=FV;camera.updateProjectionMatrix();
  const fr=x2=>x2-Math.floor(x2);dust.children.forEach((d,j)=>{d.position.set(camera.position.x-2.6+5.2*fr(d.u[0]+t*.012*(j%2?1:-1)),.2+4.6*fr(d.u[1]+t*.02),camera.position.z-6+4*d.u[2]);});
  fade.style.opacity=0;capD(t);
}
