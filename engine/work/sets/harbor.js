// ===== HARBOR: a bright morning fishing harbour. Teal sea, white walls, terracotta roofs, navy boats with red trim.
defSet('harbor',{title:'Harbor',desc:'Morning fishing harbour: stone quay, wooden pier, bobbing boats, lighthouse on the point, village climbing the hill.',
 pal:['#1f8fa8 sea teal','#f4efe4 white wall','#c8583a terracotta','#1d3557 navy','#e63946 trim red'],
 mood:{sun:0xfff1d6,si:2.8,sd:[.7,.42,-.35],h:1.5,hc:0xd2ecff,hg:0x9a8a6a,fog:0xcfe6f2,fn:70,ff:520,tint:[1.01,1,.98]},
 sky:{top:0x2a7ad6,mid:0x86c2f0,hor:0xe6f3fa,sun:[.7,.42,-.35],sunC:0xfff3d2,glow:.7,cl:{cover:.42,cover2:.35,speed:1.2,scale:1.1,shade:0xb4c6dc},
  ranges:[{c:0x8fb0c8,h:55,r:640,rough:.8},{c:0x7f9f8a,h:34,r:560,rough:1.2}]},
 weather:null},(S,P)=>{
 const SEA=-.7,QY=1.2;
 water(P,1600,1000,[0,SEA,-480],{deep:0x146a86,shal:0x3fb0c4,sky:0xd4ecf8,rs:1.1});
 // land: flat quay strip then the hill with the village
 const hgt=(x,z)=>z<14?QY:QY+Math.pow((z-14)/60,1.25)*28+nz(x,z,1.4)*2.2*cl((z-14)/20);
 terra(P,{w:700,d:420,cx:0,cz:210+2,sx:220,sz:160,h:(x,z)=>z<.5?SEA-3:hgt(x,z),col:(x,z,y,s)=>z<14?0xb9ad98:s>.35?0x9a9480:y>14?0x7fa35a:0x8fb064,tex:TX.grass,rep:120});
 // stone quay wall face + cobbles
 const b=new Bld(),stone=LM(0xffffff,{map:rep(TX.stone,40,1)}),cob=LM(0xe8e0d0,{map:rep(TXS.cobble,160,9)});
 b.box(240,QY-SEA+2,2,stone,[0,(QY+SEA)/2-1,-.9]);b.box(240,.12,14,cob,[0,QY+.06,7]);b.box(240,.25,.6,LM(0xcfc6b4),[0,QY+.12,-.2]);
 for(let x=-110;x<=110;x+=6){b.cyl(.18,.24,.6,GL(0x22262c,.4,.6),[x,QY+.4,.35]);b.sph(.22,GL(0x22262c,.4,.6),[x,QY+.72,.35]);}
 // mooring ladders + tyres
 for(let x=-100;x<=100;x+=17){for(const s of[-.3,.3])b.box(.06,QY-SEA,.06,GL(0x555b62,.4,.7),[x+s,(QY+SEA)/2,-1.95]);for(let y=SEA;y<QY;y+=.35)b.box(.6,.04,.04,GL(0x555b62,.4,.7),[x,y,-1.95]);b.tor(.32,.12,LM(0x1c1c1c),[x+3,QY-.6,-1.98]);}
 // wooden pier out into the water
 const wd=LM(0xd8b890,{map:rep(TXS.plank,.5,.5)}),wd2=LM(0x8a6a48,{map:TX.wood});
 for(let z=-1;z>-46;z-=.55)b.box(4,.12,.5,z%2?wd:wd2,[18,QY-.05,z]);for(let z=-3;z>-46;z-=4)for(const s of[-1.9,1.9]){b.cyl(.16,.18,QY-SEA+3,wd2,[18+s,SEA,z]);b.cyl(.17,.17,.9,wd2,[18+s,QY+.4,z]);}
 for(const s of[-1.9,1.9])b.box(.1,.1,45,wd,[18+s,QY+.75,-23.5]);
 // lamp posts along the quay
 const iron=GL(0x1e2a33,.35,.6),lampG=LM(0xfff2c0,{emissive:0xffe090,emissiveIntensity:.3});
 for(let x=-96;x<=96;x+=16){b.cyl(.07,.1,3.6,iron,[x,QY+1.8,1.2]);b.box(.35,.45,.35,lampG,[x,QY+3.8,1.2]);b.cyl(.0,.3,.25,iron,[x,QY+4.15,1.2],null,8);}
 b.done(P,INK1,[cob,stone]);
 // quay clutter: crates, barrels, nets, lobster pots
 const c=new Bld(),crate=LM(0xc9a06a,{map:TX.wood}),bar=GL(0x7a4a2a,.5),hoop=GL(0x2a2a2a,.4,.6),net=LM(0x6a8a5a),pot=LM(0x5a4a3a);
 const rnd2=()=>R(0,1);for(let i=0;i<70;i++){const x=R(-100,100),z=R(2.2,12),k=rnd2();if(Math.abs(x-18)<3&&z<4)continue;
  if(k<.4){const s=R(.6,.9);c.box(s,s,s,crate,[x,QY+s/2,z],[0,R(0,1),0]);if(rnd2()<.4)c.box(s*.9,s*.9,s*.9,crate,[x+.1,QY+s*1.45,z],[0,R(0,1),0]);}
  else if(k<.7){c.cyl(.32,.32,.9,bar,[x,QY+.45,z]);c.cyl(.335,.335,.07,hoop,[x,QY+.2,z]);c.cyl(.335,.335,.07,hoop,[x,QY+.7,z]);}
  else if(k<.85){c.sph(.6,net,[x,QY+.05,z],[1.4,.35,1]);}else{c.cyl(.45,.45,.4,pot,[x,QY+.2,z],null,10);c.cyl(.42,.42,.02,LM(0xe8d8a0),[x,QY+.41,z],null,10);}}
 c.done(P,INK1);
 // warehouses + village houses (white walls, terracotta roofs, some blue/yellow)
 const h=new Bld(),walls=[LM(0xf4efe4),LM(0xf1e4c8),LM(0xe9eef2),LM(0xf4d9b8),LM(0xd9e6ee)],roof=LM(0xffffff,{map:rep(TXS.roofT,.6,.6)}),roof2=LM(0xe8c0b0,{map:rep(TXS.roofT,.6,.6)}),shut=[LM(0x2f6f9a),LM(0x2f7a5a),LM(0x9a3a2a)];
 for(let i=0;i<9;i++){const x=-88+i*21+R(-2,2);if(Math.abs(x-18)<6)continue;gable(h,x,QY,15.5,R(9,13),8,R(5,6.5),walls[i%5],i%2?roof:roof2,0,{door:0,floors:2,rh:2.6});h.box(2.4,2.6,.15,shut[i%3],[x,QY+1.3,19.6]);}
 for(let i=0;i<150;i++){const x=R(-150,150),z=R(26,110),y=hgt(x,z);const w=R(4.5,7),d=R(4,6),hh=R(3.2,5.5);gable(h,x,y-.4,z,w,d,hh+.4,walls[i%5],i%3?roof:roof2,R(-.25,.25),{door:R(-1,1),chim:rnd2()<.5,rh:R(1.6,2.4)});}
 h.done(P,INK1);
 // lighthouse on the rocky point (left)
 const lh=new Bld(),wht=GL(0xf6f2ea,.4),red=GL(0xd63a2f,.3),glass=GL(0xfff5c8,.1,.2,{emissive:0xffe9a0,emissiveIntensity:.6});
 const LX=-62,LZ=-26;terra(P,{w:40,d:40,cx:LX,cz:LZ,sx:40,sz:40,h:(x,z)=>{const r=Math.hypot(x-LX,z-LZ);return SEA-1+Math.max(0,4.2-r*.22)+nz(x*3,z*3)*.6;},col:(x,z,y)=>y>2?0x8a8a7a:0x6f6a60,tex:TX.stone,rep:8});
 lh.cyl(2.4,2.8,5,MAT.stone,[LX,.8,LZ],null,14);lh.cyl(2.6,2.6,.3,LM(0xe8e0d0),[LX,3.35,LZ],null,14);for(let i=0;i<8;i++){const y=3.2+i*1.6;lh.cyl(1.55-i*.06,1.6-i*.06,1.6,i%2?red:wht,[LX,y+.8,LZ]);}
 lh.cyl(1.4,1.4,.3,GL(0x222,.3,.6),[LX,16.2,LZ]);lh.cyl(1.0,1.0,1.6,glass,[LX,17.1,LZ]);lh.cyl(0,1.3,1.1,red,[LX,18.5,LZ]);lh.sph(.25,GL(0x222,.3,.7),[LX,19.1,LZ]);lh.tor(1.42,.06,GL(0x222,.3,.6),[LX,16.9,LZ],[PI/2,0,0]);
 lh.box(5,3.4,4.5,MAT.stone,[LX+5,1.5,LZ+3],[0,.5,0]);gable(lh,LX+5,3.2,LZ+3,4,3.5,2.6,wht,roof,.5,{door:0,rh:1.4});lh.done(P,INK1);
 const beam=glow(P,[LX,17.1,LZ],0xfff0b0,5,.5);
 // breakwater rocks + shore rocks
 scatInk(P,rockG[0],rockM,90,i=>{const u=i/90;return[-58+u*36+R(-1,1),SEA+R(-.5,.4),-28-u*6+R(-2,2),R(1.4,2.6),R(0,6),0xb8b2a6];});
 scatInk(P,rockG[1],rockM,40,i=>[R(-120,120),SEA,R(-2.6,-1.4),R(.5,1.1),R(0,6),0x9a968a]);
 // boats: hull + cabin + mast; bob in tick
 const boats=[];const [HG,DG]=hullGeo(6.4,2.5,1.1);const mkBoat=(col,stripe,cab,sc)=>{const bb=new Bld();
  bb.a(HG,GL(col,.28),[0,0,0]);bb.a(DG,LM(0xffffff,{map:rep(TXS.plank,1,2)}),[0,.02,0]);bb.a(HG,GL(stripe,.3),[0,.03,0],null,[1.02,.12,1.01]);
  bb.box(1.9,1.5,1.9,GL(cab,.32),[0,.8,-.9]);bb.box(2.15,.14,2.2,GL(0x2b2d30,.4),[0,1.6,-.9]);for(const s2 of[-1,1])bb.box(.05,.55,1.1,WIN.day,[s2*.96,1.05,-.9]);bb.box(1.1,.55,.05,WIN.day,[0,1.05,.06]);
  bb.cyl(.06,.08,4.2,LM(0xc8a070,{map:TX.wood}),[0,2.1,1.1]);bb.cyl(.035,.035,2.2,LM(0xc8a070),[0,3.1,1.1],[PI/2,0,0]);bb.tor(.28,.09,GL(0xff6a2a,.4),[1.06,.55,.9],[0,PI/2,0]);
  bb.box(.7,.45,.55,LM(0x3a6a8a),[-.55,.25,1.7]);bb.box(.6,.35,.5,LM(0xc9a06a,{map:TX.wood}),[.5,.2,-2.4]);bb.cyl(.04,.04,1.6,GL(0x333,.4,.6),[0,2.3,-.9]);
  const g=bb.done(P,INK1);g.scale.setScalar(sc);return g;};
 [[0x1d3557,0xe63946,0xf4efe4,-30,-9,.3],[0xf4efe4,0x1d3557,0x2a9d8f,-10,-7,-.2],[0xe9c46a,0x264653,0xf4efe4,9,-8,.15],[0xe63946,0xf4efe4,0xf4efe4,30,-10,-.35],[0x2a9d8f,0xf4efe4,0xe9c46a,46,-8,.1],[0x1d3557,0xe9c46a,0xf4efe4,-48,-12,.4],[0xf4efe4,0xe63946,0x1d3557,24,-30,1.2],[0x264653,0xe63946,0xf4efe4,-20,-38,-.9],[0xe76f51,0xf4efe4,0x1d3557,60,-34,.7]]
  .forEach(([a,s2,cb,x,z,r],i)=>{const g=mkBoat(a,s2,cb,i>5?.9:1);g.position.set(x,SEA+.35,z);g.rotation.y=r+PI/2;boats.push([g,x,z,r,R(0,6)]);});
 // harbour crane by the warehouses
 const cr=new Bld(),yel=GL(0xf2b33d,.35,.2);for(const s2 of[-1,1])for(const s3 of[-1,1])cr.box(.25,9,.25,yel,[-40+s2*1.2,QY+4.5,5+s3*1.2],[s2*.06,0,s3*.06]);
 for(let y=1;y<9;y+=1.6)cr.box(2.6,.15,2.6,yel,[-40,QY+y,5]);cr.box(3,2,3,GL(0xf2b33d,.35),[-40,QY+10,5]);cr.box(1.6,1,1.6,WIN.day,[-40,QY+10.2,6.4]);cr.box(.5,.6,16,yel,[-40,QY+11.4,-2]);cr.box(.5,.6,5,yel,[-40,QY+11.4,8.5]);cr.box(1.4,1.4,2,GL(0x555,.4,.6),[-40,QY+11.4,11]);
 cr.cyl(.03,.03,7,LM(0x222),[-40,QY+7.9,-9]);cr.box(1.8,1.2,1.2,LM(0x3a6a9a),[-40,QY+3.8,-9]);cr.done(P,INK1);
 // flower boxes, benches, bushes and grass on the slope
 trees(P,Array.from({length:60},()=>{const x=R(-150,150),z=R(24,100);return[x,hgt(x,z)-.2,z,R(.7,1.3),R(0,6),[0x6a9a4a,0x7aa84a,0x5a8a3a][Math.floor(R(0,3))]];}));
 grass(P,9000,[-150,150,20,110],hgt,()=>[0x7aa04a,0x8ab05a,0x6a9040][Math.floor(R(0,3))]);
 scat(P,flowerG,flowerM,1400,()=>{const x=R(-150,150),z=R(20,90);return[x,hgt(x,z),z,R(.9,1.5),0,[0xff6a8a,0xffd24a,0xffffff,0xc07aff][Math.floor(R(0,4))]];},0);
 const gulls=birds(P,14,[0,0,-10],40,16,0xf4f4f4,1.6);
 S.tick=t=>{boats.forEach(([g,x,z,r,ph])=>{g.position.y=SEA+.3+Math.sin(t*1.1+ph)*.1;g.rotation.z=Math.sin(t*.9+ph)*.04;g.rotation.x=Math.sin(t*.7+ph*2)*.03;});gulls(t);beam.material.opacity=.35+.25*Math.sin(t*2);};
 S.spots={quay:[0,QY,4],pierEnd:[18,QY,-42],lighthouse:[LX+3,3.2,LZ+4],boatDeck:[-10,SEA+.6,-7],village:[0,hgt(0,40),40]};
 S.cams={
  lowQuay:[[-14,QY+.9,7],[-5,QY+1.1,6],[8,QY+1.2,-6],[14,QY+1.4,-8],42,16],
  boatsGlide:[[-36,QY+2.5,-1],[-16,QY+2.8,-1.5],[-26,SEA,-9],[-6,SEA+.5,-8],46,14],
  pierWalk:[[18,QY+1.7,-2],[18,QY+1.8,-20],[18,QY+1.5,-30],[18,QY+1.6,-46],48,12],
  lighthouseRise:[[-44,2.5,-10],[-46,7,-8],[LX,10,LZ],[LX,15,LZ],44,12],
  fromSea:[[4,SEA+1.2,-36],[-2,SEA+1.8,-30],[0,QY+6,15],[0,QY+8,25],44,10],
  village:[[6,QY+12,-14],[-4,QY+22,-22],[0,QY+5,30],[0,QY+9,45],46,8]};
 S.orbit={c:[0,QY+1,-4],r:30,h:9};
});
