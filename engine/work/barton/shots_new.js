const SHOTS=[
// 1: hook - a level canal on a high bank runs straight at the river: low over the water behind the barge, horse ahead on the towpath
[0,(t,d,u)=>{setMood(DAY);fillTo(1);team(t,[44,DKY,ZT],[-1,0],1.25,DY-.45);const a=ss(u);
  CAMF([L(66,62,a),DY+L(.8,1.0,a),L(178.0,178.3,a)],[L(40,34,a),DY+L(.9,1.3,a),L(179.4,179.6,a)],L(46,44,a),12);}],
// 2: instead of stopping, it climbed - from the river below, crane up and pull back: the canal crosses forty feet above the water
[2.27,(t,d,u)=>{setMood(DAY);fillTo(1);team(t-2.27,[14,DKY,ZT],[-1,0],1.25,DY-.45);flat(t,L(150,158,u));const a=ss(u);
  CAMF([L(3.5,-12,a),L(-1.2,9,a),L(164,138,a)],[L(1,0,a),L(9,7.5,a),L(178,180,a)],L(40,48,a),L(10,7,a));}],
// 3: one engineer called it a castle in the air - he laughs and points up from the riverbank
[8.17,(t,d,u)=>{setMood(DAY);fillTo(1);at(EN,-6.3,166,t<9.0?'point':'idle',t,t<9.0?'smug':'laugh',{face:[-10.5,0,160],side:'R',target:[0,DY,ZA],look:t<9.0?[0,DY,ZA]:[-10,1.6,158],intensity:1});
  team(t-2.27,[14,DKY,ZT],[-1,0],1.25,DY-.45);const a=ss(u);CAMF([L(-10.2,-9.6,a),GH(-10,159)+L(1.1,1.0,a),L(158.6,159.6,a)],[L(-5.8,-5.4,a),L(3.6,5.2,a),L(168,170,a)],L(46,44,a),14);}],
// 4: but they built it on purpose - Brindley on top of the aqueduct, a proud grin, punch-in, sky behind
[10.96,(t,d,u)=>{setMood(DAY);fillTo(1);at(BR,1.2,ZT+.4,'idle',t,t<11.5?'determined':'smug',{y:DKY,face:[1.9,0,ZT-3.2],look:[1.9,DY+1.3,ZT-3.2]});const p=pop(t,11.5,.3);
  CAMF([L(2.2,1.8,p),DY+1.15,L(ZT-3.4,ZT-2.6,p)],[1.2,DY+1.6,ZT+.4],L(46,38,p),18);SHK=t>11.5&&t<11.7?.004:0;}],
// 5: a duke owned a coal mine - the young duke beside his coal on the wharf, mill chimneys smoking behind
[12.87,(t,d,u)=>{setMood(DAY);PRP.coal.visible=true;PRP.coal.position.set(6.4,.05,-2.6);at(DK,5.3,.2,t<14.0?'idle':'point',t,t<14.0?'smug':'happy',{face:[1.2,0,4.4],side:'L',target:[6.4,.8,-2.6],look:[1.2,1.8,4.4]});
  const a=ss(u);CAMF([L(1.0,1.6,a),L(1.4,1.7,a),L(5.6,4.8,a)],[L(5.6,5.8,a),L(1.4,1.6,a),L(-.4,-1.0,a)],L(42,40,a),16);}],
// 6: one horse could pull thirty tons of coal - tracking beside the horse and the loaded barge on the town canal
[15.8,(t,d,u)=>{setMood(DAY);fillTo(1);const tt=t-15.8;const[hx,hz]=team(tt,[-6.4,.06,26],[0,1],1.25,-2.4,{lag:9,off:[6.4,0]});const a=ss(u);
  CAMF([L(-10.4,-10.0,a),L(1.8,2.3,a),hz+L(-6.5,-3.5,a)],[-3.2,L(.6,.4,a),hz-L(3.5,5,a)],L(48,50,a),12);}],
// 7: but boats need flat water, and a river was in the way - before the aqueduct: duke + Brindley on the far bank, a sailing flat passes between
[19.65,(t,d,u)=>{setMood(DAY);AQ.visible=false;flat(t,L(160,196,u));at(DK,-6.0,ZA+1.0,'idle',t,'confused',{face:[6,0,ZA-2],look:[0,1,ZA]});at(BR,-6.3,ZA-1.0,t<21.5?'idle':'point',t,'think',{face:[6,0,ZA-2],side:'R',target:[8,1,ZA],look:[8,1.2,ZA]});
  const a=ss(u);CAMF([L(6.4,6.0,a),L(1.9,1.7,a),L(ZA+4.5,ZA+3,a)],[-6.2,L(1.3,1.3,a),ZA],L(30,27,a),14);}],
// 8: the duke's engineer, Brindley, a self-taught millwright - at the turning waterwheel with his mallet
[23.29,(t,d,u)=>{setMood(DAY);at(BR,-5.0,-21,'hold',t,t<24.8?'determined':'happy',{face:[6.5,0,-22],side:'R',look:t<24.8?[6.5,1.5,-22]:[-8.5,1.8,-16.5],high:.35});
  BR.g.updateMatrixWorld(true);PRP.mallet.visible=true;BR.hold(PRP.mallet,'R');
  const a=ss(u);CAMF([L(-8.4,-8.0,a),L(1.9,1.7,a),L(-15.6,-16.6,a)],[L(-4.2,-3.0,a),L(1.6,1.8,a),L(-21.5,-22.5,a)],L(44,40,a),14);}],
// 9: Parliament asked how it would hold water; he brought clay into the committee room, made a trough, poured water: it held
[27.28,(t,d,u)=>{setMood(DAY);const TX0=6.1,TZ=11.2;PRP.table.visible=true;PRP.table.position.set(TX0,.06,TZ);PRP.table.rotation.y=PI/2;PRP.tfl.forEach((s,i)=>s.scale.set(.16+.02*Math.sin(t*13+i),.24+.03*Math.sin(t*11+i),1));
  at(EN,TX0+1.0,TZ-.4,t<30.1?'talk':'idle',t,t<30.1?'angry':t<34.3?'confused':'shocked',{face:[TX0-1.2,0,TZ-.6],look:t<30.1?[TX0-.8,1.5,TZ-1.6]:[TX0,1,TZ],intensity:1});
  at(DK,TX0+1.0,TZ+1.0,'idle',t,t<34.3?'think':'happy',{face:[TX0-1.2,0,TZ],look:[TX0,1,TZ]});
  const tr=t>31.7;PRP.trough.visible=tr;PRP.lump.visible=!tr&&t>30.4;PRP.trough.position.set(TX0-.1,.98,TZ);PRP.trough.rotation.y=PI/2;PRP.lump.position.set(TX0-.1,.98,TZ);PRP.lump.scale.set(1+.15*Math.sin(t*9),1-.1*Math.sin(t*9),1);
  const fill=ss((t-33.4)/.9);PRP.tw.visible=fill>0;PRP.tw.position.y=.1+.14*fill;
  const pour=t>33.2&&t<34.4;PRP.jug.visible=t>32.6;PRP.jug.position.set(TX0+.15,1.0+.3*ss((t-32.6)/.5),TZ-.55);PRP.jug.rotation.set(pour?1.4:0,0,0);PRP.stream.visible=pour;PRP.stream.position.set(TX0+.1,1.38,TZ-.3);PRP.stream.scale.set(1,.34,1);
  at(BR,TX0-.7,TZ-1.6,t<30.4?'idle':t<32.4?'hold':'idle',t,t<30.4?'determined':t<34.3?'think':'smug',{face:[TX0-.1,0,TZ],look:[TX0,1,TZ],both:1,high:.2});
  const a=ss(u),p=pop(t,34.35,.3);CAMF([L(TX0-3.6,TX0-2.6,a),L(1.9,1.75,a),L(TZ+3.0,TZ+2.2,a)-.3*p],[TX0-.2,L(1.3,1.1,a),TZ-.2],L(48,40,a)-3*p,16);SHK=t>34.35&&t<34.6?.003:0;}],
// 10: then came the test - the water rushes into the empty channel in the sky; Brindley watches it come
[35.46,(t,d,u)=>{setMood(DAY);fillTo(lerp(0,.19,ss((t-35.8)/3.2)));foam(t);
  at(GI,7.4,ZT+.5,'idle',t,'determined',{y:DKY,face:[-20,0,ZT],look:[-20,DY,178]});at(BR,4.6,ZT-.1,'idle',t,t<37.4?'think':'scared',{y:DKY,face:[-20,0,ZT],look:[lerp(-70,330,FILL),DY-.4,178]});arch(0,0);
  const a=ss(u);CAMF([L(9.5,8.6,a),DY+L(2.4,2.0,a),L(ZT+2.2,ZT+1.6,a)],[L(-6,-4,a),DY+L(.2,.6,a),178.6],L(46,44,a),12);}],
// 11: and one arch began to buckle - close on the middle arch: stones sag, cracks run, dust falls
[39.38,(t,d,u)=>{setMood(DAY);fillTo(.19);const k=ss((t-39.6)/1.5);arch(k,k);for(const tt of[39.75,40.3,40.8])chips(t,tt,new V3(R(-1.5,1.5),8.6,ZA-4.8),{n:7,v:.8,up:.3,life:1.4,s:.18});puffs(t,40.0,new V3(0,8.4,ZA-5),{n:6,v:1,s:.8,life:1.6,op:.4});
  const a=ss(u),p=pop(t,40.14,.3);CAMF([L(-3,-2,a),L(1.6,2.4,a),L(160,163,a)-p],[0,L(8,8.6,a),ZA-4.6],L(44,38,a)-2*p,10);SHK=t>40.1?.006:0;}],
// 12: Brindley was so worried, he went to bed - sitting up under the covers, eyes wide, candle flickering
[41.44,(t,d,u)=>{setMood(DAY);const BX=-11.6,BZ=10.2,gy=GH(BX,BZ);PRP.bed.visible=true;PRP.bed.position.set(BX,gy,BZ);PRP.bed.rotation.y=0;PRP.bfl.scale.set(.15+.02*Math.sin(t*14),.22+.03*Math.sin(t*12),1);
  BR.g.visible=true;BR.g.position.set(BX,gy,BZ-.72);BR.g.rotation.set(0,0,0);BR.face(t<42.6?'scared':'cry',{look:[BX+1.6,gy+2,BZ+2.4],blink:true});BR.set('sit',t,{seat:.58});PRP.quilt.position.y=.72+.02*Math.sin(t*9);PRP.quilt.position.z=.38;
  const a=ss(u);CAMF([L(BX+1.7,BX+1.4,a),gy+L(2.1,1.9,a),L(BZ+2.4,BZ+2.0,a)],[BX,gy+1.15,L(BZ-.5,BZ-.6,a)],L(44,40,a),18);}],
// 13: his partner Gilbert moved the heavy clay, laid straw, let the water in again - and the arch held
[43.94,(t,d,u)=>{setMood(DAY);arch(1,1);const fl=t<47.9?0:lerp(0,1,ss((t-47.95)/3.4));fillTo(fl);foam(t);
  if(t<47.9){const W0=43.94;GI.g.visible=true;if(t<46.8){walkTo(GI,t-W0,[[-1.6,ZT],[3.6,ZT]],1.1,()=>DKY);GI.set('walk+carry',t-W0,{size:[.55,.4,.4]});GI.face('determined',{blink:true});PRP.clayB.visible=true;GI.g.updateMatrixWorld(true);const hp=GI.handPos('R').add(GI.handPos('L')).multiplyScalar(.5);PRP.clayB.position.copy(hp);PRP.clayB.rotation.y=GI.g.rotation.y;}
   else at(GI,3.6,ZT,'push',t,'determined',{y:DKY,face:[3.6,0,ZW],look:[3.6,DY,ZW]});
   const a=ss(cl((t-43.94)/4));CAMF([L(-3,-1.5,a),DY+L(2.3,2.8,a),L(ZT+3.6,ZT+3.2,a)],[L(-.8,2.8,a),DY+L(.9,.5,a),L(ZT-.6,178.6,a)],L(46,44,a),14);}
  else if(t<49.5){at(GI,4.4,ZT,'point',t,'happy',{y:DKY,face:[-20,0,ZT],side:'R',target:[-20,DY,178],look:[-20,DY,178]});const a=ss((t-47.9)/1.6);CAMF([L(8,7.4,a),DY+L(2.2,2.0,a),L(ZT+1.6,ZT+1.2,a)],[L(-6,-2,a),DY+.2,178.6],46,12);}
  else{arch(1-.35*ss((t-49.5)/.6),1);at(GI,3.6,ZT,'cheer',t,'laugh',{y:DKY,face:[0,0,150],look:[0,6,150],intensity:1});const a=ss((t-49.5)/1.4);CAMF([L(2,1,a),L(-.4,.6,a),L(158,156,a)],[0,L(8.4,10,a),ZA-4],L(46,48,a),9);}
  for(let i=0;i<4;i++){PRP['st'+i]=PRP['st'+i]||(()=>{const c=PRP.straw.clone();scene.add(c);return c;})();PRP['st'+i].visible=t>46.8+i*.25;PRP['st'+i].position.set(1.4+i*.95,DY-1.25,178.3);}}],
// 14: in July 1761, barges full of coal floated across - wide, the loaded barge crossing in the sky, horse on the towpath
[50.93,(t,d,u)=>{setMood(DAY);fillTo(1);arch(.65,0);team(t-50.93,[-2.5,DKY,ZT],[-1,0],1.3,DY-.45);flat(t,L(146,152,u));const a=ss(u);
  CAMF([L(26,20,a),L(3,5.5,a),L(140,138,a)],[L(2,-2,a),L(8.5,9.5,a),178],L(46,48,a),8);}],
// 15: while river boats sailed underneath - low from the river: the flat sails under the arch, the barge passes above
[54.34,(t,d,u)=>{setMood(DAY);fillTo(1);arch(.65,0);team(t-50.93,[-2.5,DKY,ZT],[-1,0],1.3,DY-.45);flat(t,L(158,186,u));const a=ss(u);
  CAMF([L(2.4,2.0,a),L(-.9,-.6,a),L(150,152,a)],[L(0,1,a),L(4.5,7.5,a),L(170,180,a)],L(48,50,a),10);}],
// 16: within a year coal in Manchester cost about half - wharf, coal heap, the chalk board, happy townsfolk
[57.64,(t,d,u)=>{setMood(DAY);PRP.coal.visible=true;PRP.coal.position.set(6.6,.05,-2.8);PRP.board.visible=true;PRP.board.position.set(5.0,.06,-1.0);PRP.board.rotation.y=-.62;
  const F=[1.2,0,6.2];at(DK,6.4,2.1,'cheer',t,'laugh',{face:F,look:[1.2,1.8,6.2],intensity:.8});at(RS,4.5,.8,t<59.6?'idle':'wave',t,'happy',{face:F,side:'R',look:[1.2,1.7,6.2]});at(LI,5.5,1.6,'cheer',t+.4,'laugh',{face:F,look:[1.2,1.4,6.2]});
  const a=ss(u),p=pop(t,59.7,.3);CAMF([L(1.0,1.5,a),L(1.7,1.9,a),L(6.6,5.8,a)],[L(5.4,5.3,a),L(1.2,1.2,a),L(.6,.4,a)],L(48,44,a)-3*p,15);}],
// 17: soon all of Britain was digging canals - navvies dig a new cut on the hillside, crane up past them to the aqueduct
[61.22,(t,d,u)=>{setMood(DAY);fillTo(1);arch(.65,0);PRP.trench.visible=true;PRP.trench.position.set(-17,GH(-17,157.6)-.05,157.6);PRP.trench.rotation.y=0;
  NV.forEach((c,i)=>{const x=-21+i*3,z=159.0;at(c,x,z,'push',t+i*.4,i===1?'happy':'determined',{face:[x,0,157],dist:.6});c.g.updateMatrixWorld(true);const sp=PRP.spades[i];sp.visible=true;sp.position.copy(c.handPos('R'));sp.rotation.set(.5+.25*Math.sin((t+i*.4)*3),0,0);});
  team(t-50.93,[-2.5,DKY,ZT],[-1,0],1.3,DY-.45);const a=ss(u);CAMF([L(-16,-15,a),GH(-16,150)+L(1.8,7,a),L(151,146,a)],[L(-18,-12,a),L(1.8,7,a),L(159,175,a)],L(46,50,a),L(14,8,a));}],
// 18: and the castle in the air? (golden sunset) ... so solid that in 1893 they needed dynamite - the blast, and it still stands
[63.93,(t,d,u)=>{setMood(GOLD);fillTo(1);arch(.65,0);PRP.dyn.visible=t<68.75;PRP.dyn.position.set(7.0,.07,ZA-5.4);PRP.spark.visible=t>66.6;PRP.spark.position.set(.25,.36+.02*Math.sin(t*40),.08);PRP.spark.scale.setScalar(.3+.15*Math.sin(t*37));
  for(const[tt,x]of[[68.75,7],[68.9,-7],[69.05,0]]){puffs(t,tt,new V3(x,1,ZA-5),{n:10,v:4,s:3,up:3,life:3,c:0xe8d8c0,op:.8});chips(t,tt,new V3(x,1.5,ZA-5),{n:14,v:6,up:7,life:1.6,s:.32,c:0xd8c8a8});}
  at(EN,11.0,160,t<68.75?'idle':'cheer',t,t<68.75?'smug':'shocked',{face:[0,0,ZA],look:[0,6,ZA]});
  const a=ss(u);CAMF([L(28,17,a),L(2.4,3.2,a),L(142,150,a)],[L(0,1,a),L(8,5,a),L(180,176,a)],L(46,48,a),8);SHK=t>68.75&&t<69.6?.03*(1-(t-68.75)/.85):0;}],
// 19: would you have trusted the castle in the air? - sunset, Brindley waves from the towpath, the barge resting in the channel behind
[70.55,(t,d,u)=>{setMood(GOLD);fillTo(1);arch(.65,0);BAR.visible=true;BAR.position.set(-9.5,DY-.45+Math.sin(t*1.3)*.03,178.3);BAR.rotation.set(0,-PI/2,0);
  at(BR,-3.2,ZT+.6,t<71.0?'idle':'wave',t,'happy',{y:DKY,face:[-4.6,0,ZT-3.0],side:'R',look:[-4.6,DY+1.5,ZT-3.0]});
  const a=ss(u);CAMF([L(-4.2,-5.2,a),DY+L(1.3,1.5,a),L(ZT-3.0,ZT-3.6,a)],[L(-3.4,-3.6,a),DY+1.6,L(ZT+.6,ZT+1.0,a)],L(42,48,a),16);}],
];
