// ===== THE LANDER THAT CRASHED ON PURPOSE (Dec 17). Made-up hero Captain Nova, real science: Mars Pathfinder's airbag landing.
// Built on the set library (mars) + cast. Build: bash work/mars/build.sh  -> mars_short.js  (?src=mars_short)
const ui=document.getElementById('ui');
const ss=x=>{x=cl(x);return x*x*(3-2*x);};
const fade=(t,a,b)=>cl((b-t)/.15)*cl((t-a)/.15);
const S=useSet('mars');const MOOD0={...S.info.mood};
// ----- cast: Captain Nova (teal-striped spacesuit) and Dr. Ada Volt
CAST.nova={...CAST.cosmo,hat:undefined,hair:{s:'cap',c:0x1a1010,th:1.3},title:'Captain Nova',skin:0x8a5634,lash:1,top:{...CAST.cosmo.top,cuffC:0x18b0a0,stripes:{...CAST.cosmo.top.stripes,c:0x18b0a0}},cuffG:0x18b0a0};
const NOVA=mkChar('nova'),ADA=mkChar('ada');
// ----- ground height (ray down onto the terrain, cached)
const TER=(()=>{let best=null,n=0;S.g.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.geometry.attributes.position&&m.geometry.attributes.position.count>n){n=m.geometry.attributes.position.count;best=m;}});return best;})();
const RC=new THREE.Raycaster(),GHC=new Map();
function GH(x,z){const k=Math.round(x*4)+','+Math.round(z*4);if(GHC.has(k))return GHC.get(k);RC.set(new THREE.Vector3(x,400,z),new THREE.Vector3(0,-1,0));const h=RC.intersectObject(TER,false)[0];const y=h?h.point.y:0;GHC.set(k,y);return y;}
// ----- textures
const fabT=ctex(256,256,(x,w,h)=>{x.fillStyle='#f3ead6';x.fillRect(0,0,w,h);for(let i=0;i<700;i++){x.fillStyle=i%2?'rgba(200,180,150,.18)':'rgba(255,255,255,.3)';x.fillRect(rnd()*w,rnd()*h,R(1,4),R(1,4));}
 x.strokeStyle='rgba(150,120,90,.65)';x.lineWidth=3;x.setLineDash([7,6]);for(const y of[64,128,192]){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();}x.beginPath();x.moveTo(128,0);x.lineTo(128,h);x.stroke();});
const gearT=ctex(256,64,(x,w,h)=>{for(let i=0;i<12;i++){x.fillStyle=i%2?'#f4f0e8':'#d8452c';x.fillRect(i*w/12,0,w/12+1,h);}x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,h-8,w,8);});
const fuelT=ctex(256,256,(x,w,h)=>{x.fillStyle='#d83a2a';x.fillRect(0,0,w,h);x.fillStyle='#f4f0e8';x.fillRect(0,96,w,64);x.fillStyle='#1c1c1c';x.font='900 30px Mont';x.textAlign='center';x.textBaseline='middle';for(const q of[32,96,160,224])x.fillText('FUEL',q,128);
 x.fillStyle='rgba(255,255,255,.25)';x.fillRect(0,20,w,10);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,220,w,14);});
// ----- the airbag lander: four lobes of glossy fabric balls round a gold-foil core
const fab=GL(0xffffff,.5,0,{map:fabT}),gold=GL(0xe0a838,.22,.85),dk=GL(0x2a2c30,.4,.5);
const TD=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(v=>new THREE.Vector3(...v).normalize());
function mkBag(){const root=G(scene),spin=G(root),core=new Bld();core.a(new THREE.TetrahedronGeometry(1.15),gold,[0,0,0]);core.cyl(.05,.05,.9,dk,[0,1.0,0]);core.done(spin,INK1);
 const bags=G(spin),b=new Bld();for(const d of TD){const u=new THREE.Vector3(0,1,0);if(Math.abs(d.y)>.9)u.set(1,0,0);const e1=new THREE.Vector3().crossVectors(d,u).normalize(),e2=new THREE.Vector3().crossVectors(d,e1);
  b.sph(.62,fab,d.clone().multiplyScalar(1.55).toArray());for(let i=0;i<6;i++){const a=i/6*2*PI,p=d.clone().multiplyScalar(1.18).add(e1.clone().multiplyScalar(Math.cos(a)*.78)).add(e2.clone().multiplyScalar(Math.sin(a)*.78));b.sph(.5,fab,p.toArray());}}
 b.done(bags,INK1);root.spin=spin;root.bags=bags;return root;}
const BAG=mkBag(),BAG3=mkBag(),BAG4=mkBag(),BAG2=mkBag(),BALL=mkBag();BALL.scale.setScalar(.11);
const BR=1.8;   // bundle centre height above ground
// ----- parachute + backshell with three braking rockets
const CH=G(scene);{const b=new Bld();b.a(new THREE.SphereGeometry(4.2,24,8,0,2*PI,0,1.05),GL(0xffffff,.6,0,{map:rep(gearT,1,1),side:THREE.DoubleSide}),[0,6.6,0]);
 const rimY=6.6+4.2*Math.cos(1.05),rr=4.2*Math.sin(1.05);for(let i=0;i<12;i++){const a=i/12*2*PI,p=new THREE.Vector3(Math.cos(a)*rr,rimY,Math.sin(a)*rr),q=new THREE.Vector3(0,.55,0),m=p.clone().add(q).multiplyScalar(.5),L=p.distanceTo(q);
  const g=new THREE.CylinderGeometry(.018,.018,L,4);g.lookAt?0:0;const o=new THREE.Object3D();o.position.copy(m);o.lookAt(p);o.rotateX(PI/2);b.a(g,LM(0xf4f0e8),m.toArray(),[o.rotation.x,o.rotation.y,o.rotation.z]);}
 b.cyl(.35,1.25,1.1,GL(0xf4f2ec,.3,.1),[0,0,0]);b.cyl(1.27,1.27,.12,gold,[0,-.55,0]);for(let i=0;i<3;i++){const a=i/3*2*PI+.5;b.cyl(.12,.2,.35,dk,[Math.cos(a)*.85,-.7,Math.sin(a)*.85]);}
 b.done(CH,INK1);CH.rimY=rimY;}
const RIBBON=add(scene,new THREE.CylinderGeometry(.035,.035,1,5).translate(0,.5,0),LM(0xf4f0e8));
function bridle(a,b){RIBBON.visible=true;RIBBON.position.copy(a);const d=b.clone().sub(a);RIBBON.scale.set(1,d.length(),1);RIBBON.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());}
const sprP=(n,map,o={})=>Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,...o}));s.visible=false;s.u=[rnd(),rnd(),rnd()];scene.add(s);return s;});
const FL=sprP(9,dotTx,{color:0xffa63a,blending:THREE.AdditiveBlending,fog:false}),DUST=sprP(70,puffTx,{color:0xd89a6a}),SPK=sprP(24,dotTx,{color:0xffe08a,blending:THREE.AdditiveBlending});
let dI=0;
function flames(t,amt){if(amt<=0)return;CH.updateMatrixWorld(true);for(let i=0;i<9;i++){const k=i%3,a=k/3*2*PI+.5,s=FL[i],f=Math.floor(i/3);const p=new THREE.Vector3(Math.cos(a)*.85,-.95-f*.55-.15*Math.sin(t*40+i),Math.sin(a)*.85).applyMatrix4(CH.matrixWorld);
 s.visible=true;s.position.copy(p);const q=(.9-f*.22)*amt*(1+.15*Math.sin(t*53+i));s.scale.set(q*.7,q*1.5,1);s.material.opacity=.95-f*.25;s.material.color.setHex(f?0xff7a20:0xffe6a0);}}
function dust(t,t0,p,o={}){const age=t-t0,life=o.life||2.6;if(age<0||age>life)return;const N=o.n||14;for(let i=0;i<N&&dI<DUST.length;i++){const s=DUST[dI++],a=i/N*2*PI+s.u[0],v=(o.v||5)*(.6+.5*s.u[1]),e=1-Math.exp(-age*2.2);
 s.visible=true;const q=(o.s||1.6)*(.6+e*1.8);s.position.set(p.x+Math.cos(a)*v*e*.5,p.y+q*.45+e*(o.up||1.4)*(.5+s.u[2]),p.z+Math.sin(a)*v*e*.5);s.scale.set(q,q,1);s.material.opacity=(o.op||.75)*(1-age/life)*cl(age*10);}}
function sparks(t,t0,p){const age=t-t0;if(age<0||age>.6)return;SPK.forEach((s,i)=>{const a=i/24*2*PI,v=2+3*s.u[0];s.visible=true;s.position.set(p.x+Math.cos(a)*v*age,p.y+Math.sin(a*3)*v*age*.6,p.z+Math.sin(a)*v*age);const q=.18*(1-age/.6);s.scale.set(q,q,1);});}
// ----- the landing site and the bounce
const I0=[-76,22],D=40;
const IMP=[54.25,58.95,59.5,60.1,60.75,61.35,61.85,62.3,62.7,63.05,63.35],HTS=[9.5,2.0,1.6,1.3,1.0,.75,.55,.38,.25,.15];
const bx=(t,o)=>o.x0+o.dx*D*o.k*(1-Math.exp(-Math.max(0,t-o.t0)/5));
function bouncer(B,t,o){const tt=t-o.t0;let y=0;for(let i=0;i<o.imp.length-1;i++){const a=o.imp[i]-54.25+o.t0,b=o.imp[i+1]-54.25+o.t0;if(t>=a&&t<b){const u=(t-a)/(b-a);y=4*o.hts[i]*u*(1-u);}}
 const x=bx(t,o),z=o.z0+o.dz*D*o.k*(1-Math.exp(-Math.max(0,tt)/5));B.visible=true;B.position.set(x,GH(x,z)+BR+y,z);const dist=Math.hypot(x-o.x0,z-o.z0);B.spin.rotation.set(dist/BR*.35,0,-dist/BR);return B.position;}
const MAIN={x0:I0[0],z0:I0[1],dx:1,dz:0,k:1,t0:54.25,imp:IMP,hts:HTS};
const REST=new THREE.Vector3(bx(90,MAIN),0,I0[1]);REST.y=GH(REST.x,REST.z)+BR;
function impacts(t,o,list){for(let i=0;i<o.imp.length;i++){const ti=o.imp[i]-54.25+o.t0;if(t>=ti&&t<ti+2.6){const x=bx(ti,o),z=o.z0+o.dz*D*o.k*(1-Math.exp(-Math.max(0,ti-o.t0)/5));dust(t,ti,new THREE.Vector3(x,GH(x,z),z),{n:i?8:26,v:i?3:10,s:i?1.2:2.8,up:i?1:2.6});}}}
// descent under the chute: alt(t) above the impact point, cut time, drift
function desc(t){if(t<54.25){let alt;if(t<38.4)alt=60;else if(t<43.3)alt=lerp(46,30,(t-38.4)/4.9);else if(t<47.0)alt=lerp(30,17,1-Math.pow(1-(t-43.3)/3.7,2));else alt=17*(1-Math.pow((t-47)/7.25,2));
  const x=I0[0]-6*(1-cl((t-38.4)/15.85));return new THREE.Vector3(x,GH(I0[0],I0[1])+BR+Math.max(0,alt),I0[1]);}return null;}
// hook descent (a flash-forward): same place, higher, cut at 5.35
function hookPos(t){const alt=t<5.35?lerp(46,40,t/5.35):40-.75*Math.pow(t-5.35,2);return new THREE.Vector3(I0[0]-6+.4*t,GH(I0[0],I0[1])+BR+alt,I0[1]);}
function chute(t,B,tcut,o={}){CH.visible=true;const att=B.clone().add(new THREE.Vector3(0,BR+5,0));if(t<tcut){CH.position.copy(att);CH.rotation.set(.06*Math.sin(t*1.3),0,.08*Math.sin(t*.9));}
 else{const a=t-tcut;CH.position.copy(att).add(new THREE.Vector3(a*2.2,a*7+a*a*1.5,-a*.8));CH.rotation.set(.1+.2*a,0,-.25*a);}
 CH.updateMatrixWorld(true);const top=new THREE.Vector3(0,-.6,0).applyMatrix4(CH.matrixWorld);BAG.updateMatrixWorld(true);const bot=new THREE.Vector3(0,1.45,0).applyMatrix4(BAG.spin.matrixWorld);
 if(t<tcut)bridle(top,bot);else if(t<tcut+.6){const u=(t-tcut)/.6,mid=top.clone().lerp(bot,.5);bridle(top,top.clone().lerp(mid,1-u*.6));sparks(t,tcut,mid);}}
// ----- props on the base: her lander on its cradle, the rocket, the fuel tank
const AL=S.spots.airlock,NP=[AL[0]-1.4,0,AL[2]+1.6],AP=[AL[0]+.6,0,AL[2]+2.4];NP[1]=GH(NP[0],NP[2]);AP[1]=GH(AP[0],AP[2]);
const B2P=new THREE.Vector3(16,0,-3);B2P.y=GH(16,-3)+BR+.25;BAG2.position.copy(B2P);BAG2.spin.rotation.set(.3,.6,0);
const CRD=G(scene);{const b=new Bld();b.cyl(1.6,1.9,.3,GL(0x6a6e76,.4,.6),[B2P.x,B2P.y-BR-.1,B2P.z]);for(let i=0;i<3;i++){const a=i/3*2*PI;b.box(.25,.8,.25,GL(0xd8452c,.35,.2),[B2P.x+Math.cos(a)*1.4,B2P.y-BR+.2,B2P.z+Math.sin(a)*1.4]);}b.done(CRD,INK1);}
const ROCK=G(scene);
const TANK=G(scene);{const b=new Bld();b.cyl(.9,.9,2.3,GL(0xffffff,.32,.2,{map:fuelT}),[0,1.15,0]);b.sph(.9,GL(0xd83a2a,.32,.2),[0,2.3,0],[1,.45,1]);b.cyl(.95,.95,.18,dk,[0,.09,0]);b.done(TANK,INK1);}
const TK0=[11,-11.5];
const toPlain=new THREE.Vector3(-30-AL[0],0,20-AL[2]).normalize();
// ----- camera
const PUw=PU;let SHK=0;
function CAMF(p,l,fov=44,blur=14){camera.fov=fov;camera.up.set(0,1,0);camera.position.set(...p);camera.lookAt(...l);PU.F.value=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=blur;PU.whip.value.set(0,0);PU.zoom.value=0;camera.updateProjectionMatrix();}
const V=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const at=(c,p,act,t,face,o={})=>{c.g.visible=true;c.g.position.set(p[0],p[1],p[2]);if(o.face)faceToward(c,o.face);c.face(face,{look:o.look,blink:true});c.set(act,t,o);};
const lookP=new THREE.Vector3(-30,8,20);
const pair=(t,nA,nF,aA,aF,o={})=>{at(NOVA,NP,nA,t,nF,{face:[NP[0]+toPlain.x*10,NP[1],NP[2]+toPlain.z*10],look:o.look||[lookP.x,lookP.y,lookP.z],...(o.n||{})});at(ADA,AP,aA,t,aF,{face:[AP[0]+toPlain.x*10,AP[1],AP[2]+toPlain.z*10],look:o.look||[lookP.x,lookP.y,lookP.z],...(o.a||{})});};
const M2=(d,s,h)=>{const mx=(NP[0]+AP[0])/2,mz=(NP[2]+AP[2])/2;return[mx+toPlain.x*d-toPlain.z*s,NP[1]+h,mz+toPlain.z*d+toPlain.x*s];};const MID=h=>[(NP[0]+AP[0])/2,NP[1]+h,(NP[2]+AP[2])/2];
const N2=(d,s,h)=>[NP[0]+toPlain.x*d-toPlain.z*s,NP[1]+h,NP[2]+toPlain.z*d+toPlain.x*s];
let SUN=0;
// ----- shots [start, fn(t,d,u)]
const SHOTS=[
// 1: hook - a bundle of balls hangs under a parachute high over Mars
[0,(t,d,u)=>{const B=hookPos(t);BAG.visible=true;BAG.position.copy(B);BAG.spin.rotation.y=t*.2;chute(t,B,99);const a=ss(u);CAMF([lerp(-52,-56,a),GH(-52,34)+1.6+3*a,lerp(36,34,a)],[B.x,B.y+lerp(3,2,a),B.z],lerp(46,40,a),8);}],
// 2: close: the rope is cut on purpose
[3.22,(t,d,u)=>{const B=hookPos(t);BAG.visible=true;BAG.position.copy(B);BAG.spin.rotation.set(t>5.35?(t-5.35)*.6:0,t*.2,0);chute(t,B,5.35);const a=ss(u);
  CAMF([B.x+lerp(12.5,11.5,a),hookPos(3.22).y+lerp(3.6,2.8,a),B.z+lerp(14.5,13.5,a)],[B.x,lerp(B.y+3.8,B.y+1.2,ss((t-5.2)/1.6)),B.z],44,16);SHK=t>5.35&&t<5.6?.03:0;}],
// 3: falling with it, the ground rushing up
[7.44,(t,d,u)=>{const B=hookPos(t);BAG.visible=true;BAG.position.copy(B);BAG.spin.rotation.set((t-5.35)*.7,t*.3,(t-5.35)*.25);chute(t,B,5.35);
  CAMF([B.x+7,B.y+4.5+.6*u,B.z+8],[B.x-.5,B.y-2.2,B.z-.6],lerp(46,50,u),10);SHK=.012;}],
// 4: Captain Nova grins: on purpose
[11.36,(t,d,u)=>{pair(t,'idle','smug','idle','shocked',{look:N2(3,0,1.6)});const p=pop(t,12.3,.3);const e=N2(lerp(3.4,2.4,p),.25,1.55);CAMF(e,[NP[0],NP[1]+1.5,NP[2]],lerp(40,34,p),16);}],
// 5: meet Captain Nova and her lander, wrapped up like a bunch of grapes
[13.66,(t,d,u)=>{BAG2.visible=true;CRD.visible=true;const np=[B2P.x+3.0,0,B2P.z+1.2];np[1]=GH(np[0],np[2]);at(NOVA,np,t<16.5?'wave':'point',t,'happy',{face:[np[0]+.5,np[1],np[2]+3],side:'R',target:[B2P.x,B2P.y,B2P.z],look:t<16.5?null:[B2P.x,B2P.y,B2P.z]});
  const a=ss(u),ang=lerp(1.2,.45,a),R0=lerp(11,13,a);const cx=(np[0]+B2P.x)/2,cz=(np[2]+B2P.z)/2;CAMF([cx+Math.sin(ang)*R0,B2P.y-.4+lerp(.2,1.4,a),cz+Math.cos(ang)*R0],[lerp(np[0],B2P.x+.6,a),lerp(np[1]+1.3,B2P.y,a),lerp(np[2],B2P.z,a)],42,14);}],
// 6: here's the problem: Mars air is thin
[18.68,(t,d,u)=>{pair(t,'idle','think','idle','confused',{look:[MID(0)[0]+toPlain.x*25,NP[1]+22,MID(0)[2]+toPlain.z*25]});const a=ss(u);CAMF(M2(lerp(7,6.2,a),lerp(-.4,0,a),lerp(.4,.3,a)),MID(lerp(1.4,1.9,a)),48,14);}],
// 7: a parachute barely grabs it: the bundle plunges
[23.92,(t,d,u)=>{const alt=lerp(40,6,Math.pow(u,1.4)),B=new THREE.Vector3(-60,GH(-60,30)+BR+alt,30);BAG.visible=true;BAG.position.copy(B);BAG.spin.rotation.y=t*.4;chute(t,B,99);CH.rotation.z=.25*Math.sin(t*9);CH.rotation.x=.2*Math.sin(t*7);
  CAMF([-50,GH(-50,40)+1.2,40],[B.x,B.y+2.5,B.z],46,8);}],
// 8: big rockets need fuel, and fuel is heavy
[26.37,(t,d,u)=>{TANK.visible=true;TANK.rotation.y=5.55;const mv=.5*ss((t-27.2)/3.6);const tp=[TK0[0]-mv,TK0[1]-mv*.7];TANK.position.set(tp[0],GH(tp[0],tp[1]),tp[1]);const np=[tp[0]+1.35,0,tp[1]+.95];np[1]=GH(np[0],np[2]);
  at(NOVA,np,'push',t,t>29.5?'tired':'determined',{face:[tp[0],np[1],tp[1]],dist:1.05,speed:.15});const a=ss(u);CAMF([lerp(np[0]+4.4,np[0]+3.6,a),np[1]+lerp(1.0,1.3,a),lerp(np[2]+5.6,np[2]+4.8,a)],[lerp(tp[0],tp[0]-1,a),lerp(1.4,2.6,a)+np[1],lerp(tp[1],tp[1]-2,a)],44,13);}],
// 9: so Nova's crew had a crazy idea
[31.3,(t,d,u)=>{pair(t,t<33.3?'idle':'idle',t<33.3?'think':'smug','idle',t<33.3?'think':'happy',{look:N2(5,.4,1.5),a:{}});const a=ss(u);CAMF(M2(lerp(7.4,6.4,a),.3,1.4),MID(1.3),48,15);}],
// 10: don't land softly. land hard, and bounce (Ada drops a little model)
[34.44,(t,d,u)=>{pair(t,'idle','confused','idle',t<37.2?'think':'happy',{look:[AP[0]+toPlain.x*1.6,AP[1]+.4,AP[2]+toPlain.z*1.6]});NOVA.g.visible=false;BALL.visible=true;
  const bx0=AP[0]+toPlain.x*1.6,bz0=AP[2]+toPlain.z*1.6,gy0=GH(bx0,bz0)+.2,T0=35.6,T1=37.2;let y;if(t<T1){y=lerp(4.5,0,Math.pow(cl((t-T0)/(T1-T0)),2));}else{const tb=t-T1;y=tb<.7?4*.7*(tb/.7)*(1-tb/.7):tb<1.1?4*.22*((tb-.7)/.4)*(1-(tb-.7)/.4):0;}
  BALL.position.set(bx0,gy0+y,bz0);BALL.spin.rotation.z=-t*2;BALL.scale.set(.11*(t>T1&&t<T1+.1?1.15:1),.11*(t>T1&&t<T1+.1?.8:1),.11);if(t>T1&&t<T1+1)dust(t,T1,new THREE.Vector3(bx0,gy0-.2,bz0),{n:8,v:1.2,s:.35,up:.3,life:1});
  const a=ss(u);CAMF(M2(lerp(5.6,4.8,a),-.4,.6),[lerp(AP[0],bx0,.6),lerp(AP[1]+1.1,gy0+.5,a),lerp(AP[2],bz0,.6)],46,12);}],
// 11: seconds before touchdown, giant airbags puff up
[38.42,(t,d,u)=>{const B=desc(t);BAG.visible=true;BAG.position.copy(B);BAG.spin.rotation.y=t*.25;const f=ss((t-40.6)/1.3);BAG.bags.scale.setScalar(lerp(.45,1,f)*(1+.08*Math.sin(cl((t-40.6)/1.3)*PI*3)*(1-cl((t-41.9)))));chute(t,B,99);
  const a=ss(u),ang=lerp(-.6,.4,a);CAMF([B.x+Math.sin(ang)*8,B.y+lerp(1.5,3,a),B.z+Math.cos(ang)*8],[B.x,B.y+.6,B.z],42,15);SHK=t>41.1&&t<41.4?.02:0;}],
// 12: little rockets fire, almost stopping the fall
[43.32,(t,d,u)=>{const B=desc(t);BAG.visible=true;BAG.position.copy(B);BAG.spin.rotation.y=t*.25;chute(t,B,99);flames(t,ss((t-43.9)/.3));const g=GH(B.x,B.z);
  CAMF([B.x+7,g+1.4,B.z+9],[B.x,B.y+lerp(3.5,5,u),B.z],44,8);SHK=t>44&&t<44.3?.015:.004;}],
// 13: then, snip. the rope is cut
[46.4,(t,d,u)=>{const B=desc(t);BAG.visible=true;BAG.position.copy(B);BAG.spin.rotation.set(t>47?(t-47)*.5:0,t*.25,0);chute(t,B,47.0);flames(t,t<47?1:cl(1-(t-47)*2));const P0=desc(46.4);
  CAMF([P0.x+11,P0.y+4,P0.z+12.5],[P0.x,lerp(P0.y+3.4,P0.y+1,ss((t-47)/1.6)),P0.z],44,14);SHK=t>47&&t<47.25?.03:0;}],
// 14: one chance. too high, too fast: Nova and Ada hold their breath
[49.22,(t,d,u)=>{pair(t,'idle',t<51.4?'scared':'shocked','idle','scared',{look:[lookP.x,lookP.y+6-4*u,lookP.z]});const p=pop(t,51.43,.35);CAMF(M2(lerp(7.4,6.6,ss(u))-.4*p,0,1.4),MID(1.3),lerp(46,43,p),16);}],
// 15: the rocks rush closer
[52.39,(t,d,u)=>{const B=desc(t);BAG.visible=true;BAG.position.copy(B);BAG.spin.rotation.set((t-47)*.5,t*.25,0);const g=GH(I0[0]+5,I0[1]+4);
  CAMF([I0[0]+5,g+.5,I0[1]+4.5],[B.x,lerp(B.y,B.y-1,u),B.z],48,6);SHK=.006;}],
// 16: BOOM. it slams down and flies right back up
[54.11,(t,d,u)=>{let B;if(t<54.25){B=desc(t);BAG.visible=true;BAG.position.copy(B);}else B=bouncer(BAG,t,MAIN);dI=0;impacts(t,MAIN);const g=GH(I0[0]+9,I0[1]+16);
  CAMF([lerp(I0[0]+8,I0[0]+12,ss(u)),g+.8,I0[1]+13],[B.x,lerp(B.y-.5,B.y+1,u),B.z],lerp(44,50,ss(u)),10);SHK=t>54.25&&t<54.7?.06*(1-(t-54.25)/.45):0;}],
// 17: bounce, bounce, bounce: over rocks that would smash a normal lander
[58.93,(t,d,u)=>{const B=bouncer(BAG,t,MAIN);dI=0;impacts(t,MAIN);const g=GH(B.x,B.z+9);CAMF([B.x-4,g+1.2,B.z+15],[B.x+1.5,GH(B.x,B.z)+2.6,B.z],44,10);
  for(const ti of IMP.slice(1,4))if(t>ti&&t<ti+.18)SHK=.02;}],
// 18: and here's the wild part: this really happened
[63.98,(t,d,u)=>{pair(t,'cheer','laugh','cheer','happy',{look:N2(5,0,1.8)});const a=ss(u);CAMF(M2(lerp(8,7,a),lerp(-.6,-.2,a),lerp(.8,1.2,a)),MID(1.3),46,14);}],
// 19: 1997, Mars Pathfinder: more than fifteen bounces, then it rolled to a stop
[67.49,(t,d,u)=>{SUN=ss((t-67.5)/16);const B=bouncer(BAG,t,MAIN);const g=GH(B.x,B.z);const a=ss(u);CAMF([lerp(B.x+12,REST.x+8,a),g+lerp(3.8,2.0,a),lerp(B.z+14,REST.z+11,a)],[B.x,B.y-.2,B.z],42,12);}],
// 20: then NASA did it again, with two more rovers
[74.42,(t,d,u)=>{SUN=ss((t-67.5)/16);bouncer(BAG,t,MAIN);const o3={x0:-90,z0:19,dx:1,dz:0,k:.6,t0:73.6,imp:IMP,hts:HTS},o4={x0:-96,z0:29,dx:1,dz:0,k:.6,t0:74.9,imp:IMP,hts:HTS};bouncer(BAG3,t,o3);bouncer(BAG4,t,o4);dI=0;impacts(t,o3);impacts(t,o4);
  const a=ss(u);CAMF([REST.x+lerp(4,3,a),REST.y+lerp(1.2,1.6,a),REST.z+lerp(4.5,3.8,a)],[lerp(-80,-78,a),GH(-80,24)+5,24],lerp(40,36,a),4);}],
// 21: the softest landing on Mars was a crash (sunset, Nova beside it, pull back to the opening framing)
[77.87,(t,d,u)=>{SUN=1;BAG.visible=true;BAG.position.copy(REST);const fin=bx(200,MAIN);BAG.spin.rotation.set(Math.hypot(fin-I0[0],0)/BR*.35,0,-(fin-I0[0])/BR);const np=[REST.x+.5,0,REST.z+4.4];np[1]=GH(np[0],np[2]);
  at(NOVA,np,t<80.9?'point':'idle',t,t<80.9?'smug':'happy',{face:[np[0]+(-(np[2]-REST.z))*3+ (np[0]-REST.x)*.6,np[1],np[2]+(np[0]-REST.x)*3],side:'R',target:[REST.x,REST.y,REST.z],look:t<80.9?[REST.x,REST.y,REST.z]:null});const a=ss(u);
  const mx=(np[0]+REST.x)/2,mz=(np[2]+REST.z)/2,vx=np[0]-REST.x,vz=np[2]-REST.z,vl=Math.hypot(vx,vz),nx=-vz/vl,nz2=vx/vl,dd=lerp(19,26,a);CAMF([mx+nx*dd,np[1]+lerp(1.6,4.5,a),mz+nz2*dd],[mx,lerp(np[1]+1.3,REST.y,a),mz],44,lerp(12,8,a));}],
];
const FIN=83.4,CUTS=SHOTS.map(s=>s[0]).slice(1);
// ----- captions
const PHR=[];{let cur=null;words.forEach((w,i)=>{if(cur&&(cur.n>=3||cur.txt.length+w.w.length>15||/[.,!?:]$/.test(cur.txt)||w.s-cur.e>.3)){PHR.push(cur);cur=null;}if(!cur)cur={txt:w.w,s:w.s,e:w.e,n:1};else{cur.txt+=' '+w.w;cur.e=w.e;cur.n++;}});PHR.push(cur);}
const KEYW=/purpose|grapes|thin|heavy|bounce|airbags|snip|Boom|crash|Pathfinder|fifteen/i;
const capEl=document.createElement('div');capEl.className='t';capEl.style.cssText+='left:50%;top:70%;font-size:80px;-webkit-text-stroke:12px #15100c;';ui.appendChild(capEl);
function caption(t){let c=null;for(let i=0;i<PHR.length;i++){const p=PHR[i],n=PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e)c=p;}if(t>=82.9)c=PHR[PHR.length-1];if(!c){capEl.style.display='none';return;}capEl.style.display='block';capEl.textContent=c.txt;
 capEl.style.top=(t>=11.36&&t<13.66)||(t>=18.68&&t<23.92)||(t>=49.22&&t<52.39)||(t>=31.3&&t<34.44)||(t>=63.98&&t<67.49)?'80%':'70%';capEl.style.color=KEYW.test(c.txt)?'#ffd91a':'#fff';capEl.style.transform=`translate(-50%,-50%) scale(${.88+.12*pop(t,c.s-.02,.14)})`;}
const LBL=[];function label(txt,x,y,size,a,b,red){const e=document.createElement('div');e.className='lb';e.textContent=txt;e.style.cssText+=`left:${x}%;top:${y}%;font-size:${size}px;color:${red?'#d62828':'#1c1c1c'};`;ui.appendChild(e);LBL.push({e,a,b});}
label("1% OF EARTH'S AIR",50,20,64,20.3,23.9,1);label('1997',50,20,84,67.7,71.2,0);label('15+ BOUNCES',50,20,72,71.3,74.4,1);
const ALL=[BAG,BAG2,BAG3,BAG4,BALL,CH,RIBBON,TANK,CRD];
function update(t){
  for(const g of ALL)g.visible=false;NOVA.g.visible=ADA.g.visible=false;for(const a of[FL,DUST,SPK])a.forEach(s=>s.visible=false);BAG.bags.scale.setScalar(1);BAG.spin.rotation.set(0,0,0);dI=0;SHK=0;SUN=0;ROCK.visible=true;
  let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0])i++;const a=SHOTS[i][0],b=i+1<SHOTS.length?SHOTS[i+1][0]:FIN;
  if(i===6)BAG.bags.scale.setScalar(.45);
  SHOTS[i][1](t,t-a,cl((t-a)/(b-a)));
  if(SHK){camera.position.x+=Math.sin(t*71)*SHK*4;camera.position.y+=Math.cos(t*83)*SHK*4;}
  let wx=0,wz=0;CUTS.forEach((c,j)=>{const d=t-c,w=1-Math.abs(d)/.13;if(w>0){if(j%3===2)wz=Math.max(wz,w*w*.22);else{wx=w*w*.22;camera.rotateY((d<0?-1:1)*w*w*.3);}}});PU.whip.value.set(wx,0);PU.zoom.value=wz;
  camera.updateMatrixWorld();
  const m=SUN?{...MOOD0,sun:new THREE.Color(MOOD0.sun).lerp(new THREE.Color(0xff9a50),SUN).getHex(),si:lerp(MOOD0.si,1.9,SUN),sd:V(MOOD0.sd,[.55,.16,-.4],SUN),fog:new THREE.Color(MOOD0.fog).lerp(new THREE.Color(0xc87a58),SUN).getHex(),hc:new THREE.Color(MOOD0.hc).lerp(new THREE.Color(0xd09a90),SUN).getHex(),h:lerp(MOOD0.h,1.2,SUN)}:MOOD0;look(m);
  setTick(t,camera.position.y-GH(camera.position.x,camera.position.z)>20);
  caption(t);for(const o of LBL){const s=pop(t,o.a,.25)*cl((o.b-t)/.12);o.e.style.display=s>0?'block':'none';o.e.style.transform=`translate(-50%,-50%) scale(${Math.max(s,.001)}) rotate(-3deg)`;}
  const fd=document.getElementById('fade');if(fd)fd.style.opacity=0;
}
window.renderAt=t=>{window.MB=.8;window.MBCUT=Math.max(-1e9,...CUTS.filter(c=>c<=t));update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[...CUTS.map(c=>[c,'whoosh']),...LBL.map(o=>[o.a,'pop']),[5.35,'clank'],[47.0,'clank'],[33.4,'sparkle'],[37.3,'thud'],[41.1,'pop'],[44.0,'whoosh'],[54.25,'thud'],...IMP.slice(1,6).map(x=>[x,'thud']),[73.5,'ding']];
window.PURE=1;window.FIN=FIN;
window.STAT=()=>renderer.info.render;window.ready=true;
