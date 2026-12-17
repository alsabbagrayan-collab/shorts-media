// ===================== SET PREVIEW / SET REEL (work/sets/preview.js) =====================
// ?shots=1 (or =spotname): replace the set's own cams with the 8 SHOT recipes at its first (or named) spot, to check them.
// ?set=name : that set only.  ?set=all (default) : a reel through every set.  Each set = its cams (2.5 s each) + a 360 orbit (8 s) + a top view (1.5 s).
const QSN=QS.get('set')||'all',LIST=QSN==='all'?SETL.map(s=>s.name):QSN.split(',');
const PLAN=[];let T0=0;for(const n of LIST){const s=SETS[n];if(!s){console.error('no set '+n);continue;}PLAN.push({n,a:T0});T0+=Math.min(QS.get('shots')?8:Object.keys(s.cams).length||+(QS.get('ncam')||6),+(QS.get('ncam')||99))*2.5+(QS.get('noorbit')?0:9.5);}
const FIN=T0;window.FIN=FIN;window.PLAN=PLAN;
const lab=document.createElement('div');lab.className='t';lab.style.cssText+='left:50%;top:88%;font-size:54px;-webkit-text-stroke:10px #15100c;';document.getElementById('ui').appendChild(lab);
let built=null;
function update(t){let i=0;while(i+1<PLAN.length&&t>=PLAN[i+1].a)i++;const pl=PLAN[i],s=SETS[pl.n];if(built!==pl.n){useSet(pl.n);built=pl.n;if(QS.get('shots')&&!s._shot){const sp=QS.get('shots');s.cams=SHOT.all(s,sp==='1'||!s.spots[sp]?Object.keys(s.spots)[0]:sp);s._shot=1;}}
 const lt=t-pl.a,cams=Object.values(s.cams).slice(0,+(QS.get('ncam')||99)),nc=cams.length;let big=false;
 if(lt<nc*2.5){const j=Math.min(Math.floor(lt/2.5),nc-1);setCam(s,cams[j],(lt-j*2.5)/2.5);}
 else{const u=lt-nc*2.5,O=s.orbit||{c:[0,1,0],r:24,h:7};if(u<8){const a=u/8*2*PI;const cp=[O.c[0]+Math.sin(a)*O.r,O.c[1]+O.h,O.c[2]+Math.cos(a)*O.r];setCam(s,[cp,cp,O.c,O.c,44,10],0);}else{const cp=[O.c[0]+.01,O.c[1]+O.r*2.2,O.c[2]+O.r*1.1];setCam(s,[cp,cp,O.c,O.c,50,6],0);big=true;}}
 lab.textContent=QS.get('nolabel')?'':(s.info.title||s.name);lab.style.display=lab.textContent?'block':'none';
 setTick(t,big||camera.position.y>25);}
window.renderAt=t=>{update(t);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.SHOTAT=(n,ci,u)=>{useSet(n);built=n;const s=SETS[n];setCam(s,Object.values(s.cams)[ci],u);setTick(3,false);renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);};
window.CUES=[];window.STAT=()=>renderer.info.render;window.ready=true;
