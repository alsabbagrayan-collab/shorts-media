// Sliced bread (Dec 9): first Short built from the shot library on the bakery set.
// build: python3 tools/buildS.py work/lib.js work/puppet.js work/shots.js work/slicedbread.js
const people=[],pets=[];const dust=G(scene);const FG=G(scene);const FS=LIB.scene_bakery(FG);
const OTTO=pup(OUTFIT.scientist),FRANK=pup(OUTFIT.baker),DOUBT=pup(OUTFIT.pastry);let PINIT=0;
const BREAD=[1.5,1.0,-1.35],CAKE=[0,1.8,-6.6];
const O=(A,B,o={})=>({A,B,...o});
// one row per sentence: the shots that cover it, split evenly across the sentence's time
const PLAN=[
 [['laugh',O(OTTO,DOUBT)]],                                                     // Bakers laughed at this machine.
 [['close',O(FRANK,null,{pA:[[0,'think',{eyes:'open'}],[.6,'fist',{eyes:'angry',mouth:.5}]],hit:.6})]],   // One broke baker bet everything on it.
 [['wide',O(FRANK,OTTO,{pA:[[0,'cheer',{smile:1,mouth:.8}]],pB:[[0,'clap',{smile:1}]]})]],           // It changed every kitchen on Earth.
 [['walkin',O(OTTO,null)]],                                                     // It started with a jeweler.
 [['think',O(OTTO,null)],['eureka',O(OTTO,null)]],                             // Otto wanted a machine...
 [['talk',O(OTTO,FRANK,{pA:[[0,'present',{smile:1,mouth:.6}]],pB:[[0,'cross',{eyes:'smug'}]]})]],     // In 1917, a factory agreed to build it.
 [['react',O(OTTO,null,{pA:[[0,'scared',{eyes:'open',mouth:.9}]]})]],          // Then a fire burned that factory down.
 [['close',O(OTTO,null,{pA:[[0,'facepalm',{}]]})],['think',O(OTTO,null,{pA:[[0,'down',{eyes:'open'}]]})]],  // gone.
 [['run',O(OTTO,null)]],                                                        // ten years to raise the money again.
 [['talk',O(OTTO,DOUBT,{pA:[[0,'present',{smile:1,mouth:.6}]],pB:[[0,'cross',{eyes:'smug'}]]})],['laugh',O(OTTO,DOUBT)]], // bakers laughed at him.
 [['react',O(null,DOUBT,{pB:[[0,'shrug',{eyes:'smug',mouth:.5}]],hit:null})]],  // go stale fast.
 [['laugh',O(OTTO,DOUBT)]],                                                     // Nobody would want it.
 [['close',O(FRANK,null,{pA:[[0,'hips',{eyes:'open'}]],hit:.1})]],              // Except one man.
 [['walkin',O(FRANK,null)],['talk',O(FRANK,OTTO,{pA:[[0,'shrug',{eyes:'open',mouth:.4}]]})]],         // Frank Bench ... close to going broke.
 [['think',O(FRANK,null)]],                                                     // nothing left to lose.
 [['talk',O(FRANK,OTTO,{pA:[[0,'offer',{smile:1,mouth:.6}]],pB:[[0,'present',{smile:1}]]})],['point',O(FRANK,null,{t:BREAD})]], // July 7, 1928 ...
 [['eureka',O(FRANK,null)]],                                                    // +2,000%
 [['point',O(OTTO,null,{t:BREAD})]],                                            // So what did the machine do?
 [['reveal',O(FRANK,null,{t:BREAD})]],                                          // It cut bread into slices.
 [['whip',O(DOUBT,FRANK,{pA:[[0,'facepalm',{}]],pB:[[0,'cheer',{smile:1,mouth:.8}]]})]],              // everyone said would fail.
 [['cheer',O(FRANK,OTTO)]],                                                     // we compare every great idea to.
 [['close',O(FRANK,null,{pA:[[0,'point',{smile:1,mouth:.6}]]})]],              // best thing since sliced bread?
];
// sentence ends from the word timings
const SENT=[];{let s0=0;words.forEach((w,i)=>{if(/[.?!]$/.test(w.w)){SENT.push([s0,(words[i+1]||{s:w.e+.6}).s]);s0=(words[i+1]||w).s;}});}
const LIST=[];PLAN.forEach((row,i)=>{const[a,b]=SENT[i]||SENT[SENT.length-1];const d=(b-a)/row.length;row.forEach(([n,o],j)=>LIST.push([a+j*d,a+(j+1)*d,n,o]));});
if(LIST.length)LIST[0][0]=0;
const CAST=[OTTO,FRANK,DOUBT];
function update(t){
  if(!PINIT){both(CAST.map(p=>p.g));PINIT=1;}
  env('day');FS.update(t);camera.fov=FS.fov;camera.updateProjectionMatrix();BLUR=1.4;CAPY=74;
  const s=SHOTS(t,LIST,{cast:CAST});
  caption(t);labels(t);
}
const XC=[];
// three fact cards on the lines they belong to (times filled in from the word timings)
const WT=w=>(words.find(x=>x.w.replace(/[^\w]/g,'')===w)||{s:0}).s;
label('1917',50,20,130,WT('1917')-.05,WT('1917')+2.4,'red');
label('JULY 7, 1928',50,20,110,WT('July')-.05,WT('July')+2.6,'red');
label('+2,000%',50,20,140,WT('Within')+.6,WT('Within')+3.2,'green');
