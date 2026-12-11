// Glitch detector (Dec 11): renders walk, run and pose changes and tracks each hand + elbow every frame.
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/shots.js work/glitch.js ; then in the browser: GLITCH() -> {flags:[...]}
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_bakery(FG);
const GA=pup(OUTFIT.scientist),GB=pup(OUTFIT.baker);let PINIT=0;
// one long performance per puppet: every gait, both directions, gait<->pose changes, quick pose changes (hold rule), a jump
const GBA=[[0,'hips',{}],[1,'hips',{walk:1,dir:1}],[3,'hips',{run:1,dir:1}],[5,'hips',{}],[5.3,'point',{}],[6.2,'hips',{walk:1,dir:-1}],[8,'cheer',{}],[9,'hips',{run:1,dir:0}],
  [10.5,'think',{}],[11.4,'present',{walk:1,dir:1}],[13,'shrug',{}],[13.2,'fist',{}],[14,'hips',{jump:1,jh:.5}],[15.5,'hips',{run:1,dir:-1}],[17,'hips',{walk:1,dir:-1}],[18.5,'scared',{}],[19.5,'down',{}]];
const GBB=[[0,'hips',{walk:1,dir:-1}],[2,'cross',{}],[3,'clap',{}],[4,'hips',{run:1,dir:-1}],[5.5,'wave',{}],[6.5,'present',{walk:1,dir:0}],[8,'hips',{}],[9,'hips',{run:1,dir:1}],[11,'point',{}],
  [12,'hips',{walk:1,dir:1,prop:'mug'}],[14,'laugh',{}],[15,'hips',{walk:1,dir:1}],[16,'hips',{run:1,dir:1}],[17.5,'cheer',{}]];
function update(t){if(!PINIT){both([GA.g,GB.g]);PINIT=1;}env('day');FS.update(t);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1;
  pput(GA,-.5,0);prun(GA,t,GBA);pput(GB,.5,-.1);prun(GB,t,GBB,{ph:2});cam([0,.85,3.6,0,1.0,-.2]);capEl.style.display='none';labels(t);}
const XC=[];
// ---- the detector: speed is checked on screen; snaps (sudden changes of speed) are checked on the arm itself (hand/elbow relative to the shoulder), so a deliberate body move like a landing squash isn't counted as an arm glitch
window.GLITCH=(t0=0,t1=20.5,fps=30)=>{const tr={},keys=['handL','handR','elbL','elbR'],ups=[['A',GA],['B',GB]];
  for(let f=Math.round(t0*fps);f<=Math.round(t1*fps);f++){renderAt(f/fps);
    for(const[n,P]of ups){for(const k2 of keys){const id=n+'.'+k2,sh=P['sh'+k2.slice(-1)];(tr[id]||(tr[id]=[])).push([...P[k2]]);(tr[id+'r']||(tr[id+'r']=[])).push([P[k2][0]-sh[0],P[k2][1]-sh[1]]);}
      const fullSide=k=>{const d=P['dbg'+k];return d&&d[6]>=.99&&d[7]>=.99;};(tr[n+'.pw']||(tr[n+'.pw']=[])).push([fullSide('hL')?1:0,fullSide('hR')?1:0]);
      for(const s of['L','R']){const S=P['sh'+s],E=P['elb'+s],H=P['hand'+s];(tr[n+'.bend'+s]||(tr[n+'.bend'+s]=[])).push([((E[0]-S[0])*(H[1]-E[1])-(E[1]-S[1])*(H[0]-E[0])),0]);}}}
  window._tr=tr;const flags=[],T=i=>(t0+i/fps).toFixed(2),med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]||0;};
  for(const[n]of ups)for(const k2 of keys){const s=tr[n+'.'+k2],acc=[],spd=[];
    for(let i=1;i<s.length;i++)spd.push(Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]));
    const sr=tr[n+'.'+k2+'r'];for(let i=1;i+1<sr.length;i++)acc.push(Math.hypot(sr[i+1][0]-2*sr[i][0]+sr[i-1][0],sr[i+1][1]-2*sr[i][1]+sr[i-1][1]));
    spd.forEach((v,i)=>{if(v>120)flags.push(`${n}.${k2} jumps ${v|0}px at ${T(i+1)}s`);});
    acc.forEach((v,i)=>{const w=acc.slice(Math.max(0,i-8),i+9),m=med(w);if(v>Math.max(k2[0]==='e'?45:30,5*m))flags.push(`${n}.${k2} snaps (accel ${v|0}px, normal ${m|0}) at ${T(i+1)}s`);});}
  // elbows bend the same way every frame while walking/running side-on (arms fully in the swing). Elbows pivot faster than hands, so their snap floor is 45 px
  for(const[n,P]of ups)for(const s of['L','R']){const b=tr[n+'.bend'+s],pw=tr[n+'.pw'];for(let i=1;i<b.length;i++){const c=s==='L'?0:1;if(pw[i][c]&&pw[i-1][c]&&Math.sign(b[i][0])!==Math.sign(b[i-1][0])&&Math.abs(b[i][0])>400&&Math.abs(b[i-1][0])>400)flags.push(`${n}.elb${s} bend flips at ${T(i)}s`);}}
  return {frames:Math.round((t1-t0)*fps)+1,flags:flags.slice(0,60),count:flags.length};};

window.GBEATS=()=>JSON.stringify({A:pbeats(GBA).map(b=>[+b[0].toFixed(2),b[1],JSON.stringify(b[2])]),B:pbeats(GBB).map(b=>[+b[0].toFixed(2),b[1],JSON.stringify(b[2])])});
window.GTRACE=(id,a,b)=>window._tr[id].slice(Math.round(a*30),Math.round(b*30)+1).map(v=>v.map(z=>Math.round(z)).join(',')).join(' ');
window.GDBG=(t0,t1,k='hL',Q=GA)=>{if(Q==='B')Q=GB;const o=[];for(let t=t0;t<=t1+1e-6;t+=1/30){renderAt(t);o.push(t.toFixed(2)+':'+JSON.stringify(Q['dbg'+k])+JSON.stringify(Q['dbgE'+k.slice(1)]));}return o.join('\n');};
