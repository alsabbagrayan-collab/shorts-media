// ===== HARBOR: a bright morning fishing harbour. Deep teal sea, a colourful terrace of houses on a cobbled quay, terracotta roofs, navy boats with red trim.
defSet('harbor',{title:'Harbor',desc:'Morning fishing harbour: cobbled quay with a fish market, cafe and benches, wooden pier, bobbing boats, lighthouse on the point, a colourful village climbing a lush hill.',
 pal:['#0f6a8a sea teal','#f4efe4 white wall','#c8583a terracotta','#1d3557 navy','#e63946 trim red'],
 mood:{sun:0xfff1d6,si:2.8,sd:[.7,.42,-.35],h:1.5,hc:0xd2ecff,hg:0x9a8a6a,fog:0xcfe6f2,fn:80,ff:560,tint:[1.01,1,.98],ink:.9,rays:.4},
 sky:{top:0x2a7ad6,mid:0x86c2f0,hor:0xd8ecf6,sun:[.7,.42,-.35],sunC:0xfff3d2,glow:.7,cl:{cover:.42,cover2:.35,speed:1.2,scale:1.1,shade:0xb4c6dc},
  ranges:[{c:0x8fb0c8,h:55,r:640,rough:.8},{c:0x7f9f8a,h:34,r:560,rough:1.2}]},
 weather:null},(S,P)=>{
 const SEA=-.7,QY=1.2;
 water(P,1600,1000,[0,SEA,-480],{deep:0x0a4a6e,shal:0x168a9e,sky:0xb8dcee,rs:1.1,glint:.45});
 // shallow-water tint + foam along the quay wall and the point
 const fadeT=ctex(16,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);});
 const deco=(w,d,p,c,op,ry=PI)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:fadeT,color:c,transparent:true,opacity:op,depthWrite:false,fog:true}));m.rotation.set(-PI/2,0,ry);m.position.set(...p);m.renderOrder=3;P.add(m);return m;};
 deco(240,1.6,[0,SEA+.03,-2.6],0xffffff,.55);deco(240,14,[0,SEA+.02,-8.5],0x58d6c8,.28);
 // land: flat quay strip then the hill with the village
 const hgt=(x,z)=>z<14?QY:QY+Math.pow((z-14)/60,1.25)*28+nz(x,z,1.4)*2.2*cl((z-14)/20);
 terra(P,{w:700,d:420,cx:0,cz:210+2,sx:220,sz:160,h:(x,z)=>z<.5?SEA-3:hgt(x,z),col:(x,z,y,s)=>{if(z<14)return 0xb9ad98;if(s>.4)return 0x8f9a6a;const v=nz(x*2,z*2);return v>.6?0x6fa23e:v>0?0x7fb446:v>-.6?0x8cbc4e:0x9cc458;},tex:TX.grass,rep:120});
 // ---- textures + materials
 const cobT=ctex(512,512,(x,w,h)=>{x.fillStyle='#5a544c';x.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=-1;i<17;i++){const sx=i*32+(j%2)*16+R(-2,2),sy=j*32+R(-1.5,1.5),sw=R(26,30),sh=R(25,29),v=R(128,188),t=R(-12,12);
   x.fillStyle=`rgb(${v+t|0},${v-4|0},${v-14-t|0})`;x.beginPath();x.roundRect(sx+2,sy+2,sw,sh,8);x.fill();x.fillStyle='rgba(255,250,235,.22)';x.beginPath();x.roundRect(sx+4,sy+3,sw*.6,sh*.35,6);x.fill();x.fillStyle='rgba(30,25,20,.25)';x.beginPath();x.roundRect(sx+4,sy+sh-5,sw-3,5,3);x.fill();}
  for(let i=0;i<300;i++){x.fillStyle=`rgba(${R(60,120)|0},${R(100,140)|0},${R(50,70)|0},${R(.15,.4)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,3));}},[1,1]);
 const plasT=ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<2500;i++){x.fillStyle=`rgba(${R(150,230)|0},${R(140,220)|0},${R(130,210)|0},${R(.04,.12)})`;x.beginPath();x.arc(rnd()*w,rnd()*h,R(1,6),0,7);x.fill();}const g=x.createLinearGradient(0,h*.75,0,h);g.addColorStop(0,'rgba(120,100,80,0)');g.addColorStop(1,'rgba(120,100,80,.18)');x.fillStyle=g;x.fillRect(0,0,w,h);});
 const stoneM=LM(0xffffff,{map:rep(TX.stone,2,1)}),trimM=LM(0xfbf8f0),doorMs=[LM(0x2f5f8a),LM(0x3f7a4a),LM(0x8a3a2a),LM(0x5a4a6a)],terraM=LM(0xc0623a),leafG=LM(0x4f8a34);
 const WALL=[0xf6f1e6,0xecc47e,0xeab2a6,0xaed2e8,0xb8dec6,0xf2c49b,0xf3e19a,0xdb9068,0xcdbde0,0xf8f6f2].map(c=>LM(c,{map:plasT}));
 const SHUT=[0x2f6f9a,0x2f7a5a,0x9a3a2a,0xc89a2a,0x4a5a7a,0x6a9aaa].map(c=>LM(c));
 const ROOF=[LM(0xffffff,{map:rep(TXS.roofT,2,3)}),LM(0xe8b0a0,{map:rep(TXS.roofT,2,3)}),LM(0xffffff,{map:rep(TX.tiles,2,3)}),LM(0xd88a6a,{map:rep(TXS.roofT,2,3)})];
 const FLC=[0xff4a6a,0xff8ab0,0xffffff,0xffc83a,0xc070ff,0xff6a2a];const flM=FLC.map(c=>LM(c));
 // ---- house builder: plinth, plaster walls, cornice, windows with sills/shutters/flower boxes, door + step, balconies, gable (front or side ridge) or hip roof, chimney
 const house=(B,x,y0,z,w,d,fl,ry,o={})=>{const c=Math.cos(ry),s=Math.sin(ry),Pt=(a,h,dd)=>[x+a*c+dd*s,y0+h,z-a*s+dd*c],R3=[0,ry,0],H=fl*2.9+.6,wall=o.wall||WALL[0],pb=o.base||0;
  B.box(w+.24,.6+pb,d+.24,stoneM,Pt(0,(.6-pb)/2,0),R3);B.box(w,H-.6,d,wall,Pt(0,.6+(H-.6)/2,0),R3);B.box(w+.3,.2,d+.3,trimM,Pt(0,H,0),R3);
  const n=Math.max(1,Math.floor(w/1.9)),door=o.door??Math.floor(n/2),sh=o.shut,shop=o.shop;
  for(let f=0;f<fl;f++){const yy=.6+f*2.9+1.45;for(let i=0;i<n;i++){const a=-w/2+(i+.5)*w/n;for(const sd of[1,-1]){if(sd===1&&f===0&&i===door)continue;if(sd===1&&f===0&&shop)continue;const z0=sd*(d/2);
    B.box(.82,1.25,.08,WIN.day,Pt(a,yy,z0+sd*.03),R3);B.box(1,.1,.22,trimM,Pt(a,yy-.68,z0+sd*.09),R3);B.box(1,.1,.1,trimM,Pt(a,yy+.68,z0+sd*.04),R3);
    if(sh&&sd===1)for(const q of[-.64,.64])B.box(.42,1.25,.06,sh,Pt(a+q,yy,z0+sd*.06),R3);
    if(sd===1&&f>0&&rnd()<(o.fb??.5)){B.box(.9,.22,.24,terraM,Pt(a,yy-.55,z0+.24),R3);B.box(.84,.12,.2,leafG,Pt(a,yy-.4,z0+.24),R3);for(let k=0;k<4;k++)B.a(new THREE.IcosahedronGeometry(.09,0),flM[(i+k+f)%6],Pt(a-.33+k*.22,yy-.32,z0+.24+R(-.05,.05)),R3);}}}}
  if(shop){B.box(w*.8,1.7,.1,WIN.day,Pt(0,1.65,d/2+.04),R3);B.box(w*.85,.12,.3,trimM,Pt(0,.75,d/2+.1),R3);const aw=new THREE.BoxGeometry(w*.86,.08,1.3).rotateX(.35);B.a(aw,o.awn||SHUT[2],Pt(0,2.85,d/2+.6),R3);}
  else{const a=-w/2+(door+.5)*w/n;B.box(1.05,2.1,.1,o.doorM||doorMs[0],Pt(a,.6+1.05,d/2+.05),R3);B.box(1.3,.12,.14,trimM,Pt(a,2.75,d/2+.06),R3);B.box(1.5,.2+pb,.7,stoneM,Pt(a,.5-(.2+pb)/2,d/2+.35),R3);B.box(1.5,.2,.5,stoneM,Pt(a,.2-pb*.0,d/2+.8),R3);}
  if(o.bal&&fl>1){const a=0,yb=.6+2.9;B.box(Math.min(w-.6,2.6),.12,.9,trimM,Pt(a,yb,d/2+.45),R3);const bw=Math.min(w-.6,2.6);for(let k=0;k<=8;k++)B.box(.04,.85,.04,doorMs[3],Pt(a-bw/2+k*bw/8,yb+.48,d/2+.87),R3);B.box(bw,.06,.08,doorMs[3],Pt(a,yb+.92,d/2+.87),R3);for(const q of[-1,1])B.box(.04,.85,.8,doorMs[3],Pt(a+q*bw/2,yb+.48,d/2+.47),R3);}
  const rh=o.rh??Math.min(w,d)*.36,roof=o.roof||ROOF[0];
  if(o.hip){B.a(new THREE.ConeGeometry(1,rh,4,1).rotateY(PI/4),roof,Pt(0,H+rh/2,0),R3,[(w+.7)/1.414,1,(d+.7)/1.414]);}
  else{const along=o.side;const span=along?d:w,len=(along?w:d)+.5,hs=span/2+.35,ang=Math.atan2(rh,hs),sw=Math.hypot(hs,rh)+.05;
   const tri=new THREE.Shape([new THREE.Vector2(-span/2,0),new THREE.Vector2(0,rh*span/(span+.7)),new THREE.Vector2(span/2,0)]);let tg=new THREE.ExtrudeGeometry(tri,{depth:len-.5,bevelEnabled:false}).translate(0,0,-(len-.5)/2);if(along)tg.rotateY(PI/2);B.a(tg,wall,Pt(0,H,0),R3);
   for(const q of[-1,1]){let g=new THREE.BoxGeometry(sw,.18,len);g.rotateZ(-q*ang);g.translate(q*hs/2,rh/2,0);if(along)g.rotateY(PI/2);B.a(g,roof,Pt(0,H,0),R3);}
   let rg=new THREE.BoxGeometry(.22,.2,len+.02);if(along)rg.rotateY(PI/2);B.a(rg,roof,Pt(0,H+rh+.02,0),R3);}
  if(o.chim)B.box(.6,rh+1.2,.6,MAT.brick,Pt(w*.28,H+rh*.5+.4,o.side?0:d*.15),R3);};
 // ---- quay: stone wall face, cobbles, kerb, bollards, ladders, tyres
 const b=new Bld(),cob=LM(0xf0e8dc,{map:rep(cobT,68,4)});
 b.box(240,QY-SEA+2,2,LM(0xffffff,{map:rep(TX.stone,40,1)}),[0,(QY+SEA)/2-1,-.9]);b.box(240,.12,14.4,cob,[0,QY+.06,7.2]);b.box(240,.28,.7,LM(0xd8d0bc,{map:rep(TX.stone,60,1)}),[0,QY+.14,-.25]);
 const iron=GL(0x22262c,.4,.6);for(let x=-110;x<=110;x+=6){b.cyl(.18,.24,.6,iron,[x,QY+.4,.35]);b.sph(.22,iron,[x,QY+.72,.35]);}
 for(let x=-100;x<=100;x+=17){for(const s of[-.3,.3])b.box(.06,QY-SEA,.06,GL(0x555b62,.4,.7),[x+s,(QY+SEA)/2,-1.95]);for(let y=SEA;y<QY;y+=.35)b.box(.6,.04,.04,GL(0x555b62,.4,.7),[x,y,-1.95]);b.tor(.32,.12,LM(0x1c1c1c),[x+3,QY-.6,-1.98]);}
 // wooden pier out into the water
 const wd=LM(0xd8b890,{map:rep(TXS.plank,.5,.5)}),wd2=LM(0x8a6a48,{map:TX.wood});
 for(let z=-1;z>-46;z-=.55)b.box(4,.12,.5,z%2?wd:wd2,[18,QY-.05,z]);for(let z=-3;z>-46;z-=4)for(const s of[-1.9,1.9]){b.cyl(.16,.18,QY-SEA+3,wd2,[18+s,SEA,z]);b.cyl(.17,.17,.9,wd2,[18+s,QY+.4,z]);}
 for(const s of[-1.9,1.9])b.box(.1,.1,45,wd,[18+s,QY+.75,-23.5]);
 // lamp posts along the quay
 const lampG=LM(0xfff2c0,{emissive:0xffe090,emissiveIntensity:.3}),irn=GL(0x1e2a33,.35,.6);
 for(let x=-96;x<=96;x+=16){b.cyl(.07,.1,3.6,irn,[x,QY+1.8,1.2]);b.cyl(.16,.2,.3,irn,[x,QY+.15,1.2]);b.box(.35,.45,.35,lampG,[x,QY+3.8,1.2]);b.cyl(.0,.3,.25,irn,[x,QY+4.15,1.2],null,8);b.box(.5,.05,.05,irn,[x+.2,QY+3.5,1.2]);}
 b.done(P,INK1,[cob]);
 // ---- quay life: fish market stalls, cafe tables, benches, planters, pots, nets, rope, barrels, handcart
 const c=new Bld(),crate=LM(0xc9a06a,{map:TX.wood}),bar=GL(0x7a4a2a,.5),hoop=GL(0x2a2a2a,.4,.6),pot=LM(0x5a4a3a),fishM=GL(0xc8d4dc,.3,.5),ice=LM(0xeef6fa),rope=LM(0xd8c090);
 const stripeT=ctex(128,32,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffffff':'#d63a3a';x.fillRect(i*16,0,16,h);}}),stripeB=ctex(128,32,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffffff':'#2a6a9a';x.fillRect(i*16,0,16,h);}});
 const awR=LM(0xffffff,{map:stripeT,side:THREE.DoubleSide}),awB=LM(0xffffff,{map:stripeB,side:THREE.DoubleSide});
 const stall=(x,z,aw)=>{const y=QY+.12;c.box(3,.1,1.4,crate,[x,y+.9,z]);for(const a of[-1.4,1.4])for(const d of[-.6,.6])c.box(.1,.9,.1,crate,[x+a,y+.45,z+d]);for(let k=0;k<3;k++){c.box(.85,.18,1,crate,[x-1+k,y+1.04,z]);c.box(.78,.04,.92,ice,[x-1+k,y+1.14,z]);for(let f=0;f<5;f++)c.sph(.09,fishM,[x-1.3+k+f*.14,y+1.2,z+R(-.3,.3)],[2.4,.7,1]);}
  for(const a of[-1.5,1.5])for(const d of[-.75,.75])c.box(.08,2.6,.08,irn,[x+a,y+1.3,z+d]);c.a(new THREE.BoxGeometry(3.4,.06,1.9).rotateX(-.25),aw,[x,y+2.7,z-.1]);c.box(3.4,.3,.04,aw,[x,y+2.45,z+.85]);
  for(let k=0;k<3;k++)c.box(.6,.4,.5,crate,[x-1+k,y+.2,z-1.1]);};
 stall(-34,9.5,awR);stall(-29.5,9.5,awB);stall(-25,9.5,awR);
 const cafe=(x,z,aw)=>{const y=QY+.12;c.cyl(.45,.45,.05,trimM,[x,y+.75,z],null,18);c.cyl(.04,.04,.75,irn,[x,y+.37,z]);c.cyl(.25,.25,.03,irn,[x,y+.02,z]);c.cyl(.03,.03,2.3,trimM,[x,y+1.15,z]);c.a(new THREE.ConeGeometry(1.4,.5,8,1,true),aw,[x,y+2.35,z]);
  for(const a of[0,PI]){const cx=x+Math.cos(a)*.8,cz=z+Math.sin(a)*.8;c.box(.42,.05,.42,doorMs[1],[cx,y+.46,cz]);for(const q of[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])c.box(.04,.46,.04,irn,[cx+q[0],y+.23,cz+q[1]]);c.box(.05,.45,.42,doorMs[1],[cx+Math.cos(a)*.2,y+.7,cz]);}
  c.box(.18,.2,.18,LM(0xf4f0e6),[x+.1,y+.88,z]);c.box(.12,.18,.12,LM(0xf4f0e6),[x-.15,y+.87,z+.1]);};
 cafe(32,10.5,awR);cafe(36,10.5,awB);cafe(40,10.5,awR);cafe(34,7.8,awB);cafe(38.5,7.8,awR);
 const bench=(x,z,ry)=>{const y=QY+.12,co=Math.cos(ry),si=Math.sin(ry),q=(a,h,d)=>[x+a*co+d*si,y+h,z-a*si+d*co];for(const a of[-.8,.8]){c.box(.08,.45,.5,irn,q(a,.22,0),[0,ry,0]);c.box(.08,.5,.06,irn,q(a,.7,-.24),[0,ry,0]);}for(let k=0;k<3;k++)c.box(1.9,.05,.13,crate,q(0,.47,-.17+k*.15),[0,ry,0]);for(let k=0;k<2;k++)c.box(1.9,.12,.04,crate,q(0,.72+k*.18,-.26),[0,ry,0]);};
 for(const x of[-58,-42,-4,8,52,68])bench(x,2.8,PI);
 const planter=(x,z)=>{const y=QY+.12;c.cyl(.42,.32,.7,terraM,[x,y+.35,z],null,14);c.sph(.48,leafG,[x,y+.85,z],[1,.6,1]);for(let k=0;k<7;k++){const a=k*.9;c.a(new THREE.IcosahedronGeometry(.1,0),flM[k%6],[x+Math.cos(a)*.32,y+1.02+R(0,.12),z+Math.sin(a)*.32]);}};
 for(let x=-92;x<=92;x+=8)if(Math.abs(x-18)>3&&!(x>28&&x<44))planter(x,13.2);for(const x of[-12,-20,24,46,-4])planter(x,2.6);
 const potStack=(x,z)=>{const y=QY+.12;for(let l=0;l<3;l++)for(let k=0;k<3-l;k++){const xx=x+k*.62+l*.31,yy=y+l*.5;c.cyl(.3,.3,.48,pot,[xx,yy+.24,z],null,8);c.cyl(.31,.31,.04,rope,[xx,yy+.25,z],null,8);c.cyl(.29,.29,.02,LM(0xe8d8a0),[xx,yy+.49,z],null,8);}};
 potStack(2,3.4);potStack(-50,6);potStack(58,5);
 const barrels=(x,z,n)=>{const y=QY+.12;for(let k=0;k<n;k++){const xx=x+(k%3)*.72,zz=z+Math.floor(k/3)*.72;c.cyl(.32,.32,.9,bar,[xx,y+.45,zz],null,14);c.cyl(.335,.335,.07,hoop,[xx,y+.2,zz],null,14);c.cyl(.335,.335,.07,hoop,[xx,y+.7,zz],null,14);}};
 barrels(6,5,5);barrels(-64,9,6);barrels(70,8,4);
 const coil=(x,z)=>{for(let k=0;k<4;k++)c.tor(.38-k*.06,.05,rope,[x,QY+.18+k*.07,z],[PI/2,0,0]);};coil(-1.5,2.2);coil(4,7.2);bench(-1,6.6,PI);coil(12,3.2);coil(-46,2.4);coil(44,2.6);
 const netFrame=(x,z)=>{const y=QY+.12;for(const a of[-1.8,1.8])c.box(.1,2,.1,crate,[x+a,y+1,z]);c.box(3.8,.08,.08,crate,[x,y+2,z]);c.a(new THREE.PlaneGeometry(3.4,1.6,6,3),LM(0x4f7a6a,{side:THREE.DoubleSide,transparent:true,opacity:.85}),[x,y+1.15,z]);c.sph(.18,GL(0xff8a2a,.4),[x-1,y+1.2,z+.05]);c.sph(.18,GL(0xff8a2a,.4),[x+.8,y+.9,z+.05]);};
 netFrame(-52,11.5);netFrame(56,11.5);
 {const x=-38,z=4.5,y=QY+.12;c.box(1.6,.5,1,crate,[x,y+.7,z]);for(const d of[-.6,.6])c.cyl(.35,.35,.08,irn,[x+.4,y+.35,z+d],[PI/2,0,0],14);c.box(.06,.06,1.3,crate,[x-1.2,y+.7,z],[0,0,.35]);c.box(.5,.4,.4,crate,[x-.3,y+1.15,z]);c.sph(.25,LM(0x6a8a5a),[x+.4,y+1.05,z],[1.4,.5,1]);}
 for(let i=0;i<24;i++){const x=R(-100,100),z=R(3,12);if(Math.abs(x-18)<4||(x>-40&&x<-20)||(x>-18&&x<8)||(x>28&&x<44))continue;const s=R(.6,.85);c.box(s,s,s,crate,[x,QY+.12+s/2,z],[0,R(0,1),0]);if(rnd()<.5)c.box(s*.9,s*.9,s*.9,crate,[x+.05,QY+.12+s*1.45,z],[0,R(0,1),0]);}
 c.done(P,INK1);
 // ---- waterfront terrace: varied colours, heights, gable-front / side-ridge / hip roofs, shutters, balconies, flower boxes, shops
 const h=new Bld(),HOUSES=[];
 {let x=-100;let i=0;while(x<100){const w=R(6,9);const cx=x+w/2;i++;if(!(cx>14&&cx<22)){const fl=1+Math.floor(R(1,3.99)),k=Math.floor(R(0,3));
   house(h,cx,QY,18.6,w,8,fl,0,{wall:WALL[i%WALL.length],shut:rnd()<.75?SHUT[i%SHUT.length]:null,bal:rnd()<.45,hip:k===2,side:k===1,roof:ROOF[i%4],chim:rnd()<.5,shop:rnd()<.3,awn:[awR,awB][i%2],doorM:doorMs[i%4],fb:.6,rh:k===1?2.4:R(2.2,3.2)});HOUSES.push([cx,18.6,w/2+1,4.5]);}
  x+=w+R(0,.35);}}
 // village on the slope: grid with jitter, each house on a stone base down to the lowest ground
 const empty=[];
 for(let gz=34;gz<112;gz+=11)for(let gx=-140;gx<=140;gx+=12){const x=gx+R(-3,3),z=gz+R(-2.5,2.5);if(rnd()<.22){empty.push([x,z]);continue;}
  const w=R(5,7.5),d=R(4.5,6),ry=R(-.2,.2),fl=rnd()<.3?2:rnd()<.8?2:3;const cs=[[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2]].map(([a,dd])=>hgt(x+a*Math.cos(ry)+dd*Math.sin(ry),z-a*Math.sin(ry)+dd*Math.cos(ry)));const top=Math.max(...cs),lo=Math.min(...cs);
  const k=Math.floor(R(0,3));house(h,x,top,z,w,d,fl,ry,{wall:WALL[Math.floor(R(0,WALL.length))],shut:rnd()<.6?SHUT[Math.floor(R(0,6))]:null,bal:rnd()<.25,hip:k===2,side:k===1,roof:ROOF[Math.floor(R(0,4))],chim:rnd()<.5,base:top-lo+.25,door:0,fb:.35,doorM:doorMs[Math.floor(R(0,4))]});HOUSES.push([x,z,w/2+.8,d/2+.8]);}
 h.done(P,INK1);
 const inHouse=(x,z)=>HOUSES.some(([a,c2,hw,hd])=>Math.abs(x-a)<hw&&Math.abs(z-c2)<hd);
 // lighthouse on the rocky point (left)
 const lh=new Bld(),wht=GL(0xf6f2ea,.45,.05,{envMapIntensity:.4}),red=GL(0xd63a2f,.4,.05,{envMapIntensity:.4}),glass=GL(0xfff5c8,.1,.2,{emissive:0xffe9a0,emissiveIntensity:.6});
 const LX=-62,LZ=-26;terra(P,{w:40,d:40,cx:LX,cz:LZ,sx:40,sz:40,h:(x,z)=>{const r=Math.hypot(x-LX,z-LZ);return SEA-1+Math.max(0,4.2-r*.22)+nz(x*3,z*3)*.6;},col:(x,z,y)=>y>2.2?0x7fa04a:y>1?0x8a8a7a:0x6f6a60,tex:TX.stone,rep:8});
 lh.cyl(2.4,2.8,5,MAT.stone,[LX,.8,LZ],null,14);lh.cyl(2.6,2.6,.3,LM(0xe8e0d0),[LX,3.35,LZ],null,14);for(let i=0;i<8;i++){const y=3.2+i*1.6;lh.cyl(1.55-i*.06,1.6-i*.06,1.6,i%2?red:wht,[LX,y+.8,LZ]);}
 lh.cyl(1.4,1.4,.3,GL(0x222,.3,.6),[LX,16.2,LZ]);lh.cyl(1.0,1.0,1.6,glass,[LX,17.1,LZ]);lh.cyl(0,1.3,1.1,red,[LX,18.5,LZ]);lh.sph(.25,GL(0x222,.3,.7),[LX,19.1,LZ]);lh.tor(1.42,.06,GL(0x222,.3,.6),[LX,16.9,LZ],[PI/2,0,0]);
 for(let k=0;k<16;k++){const a=k/16*2*PI;lh.box(.04,.7,.04,GL(0x222,.3,.6),[LX+Math.cos(a)*1.4,16.65,LZ+Math.sin(a)*1.4]);}
 for(let k=0;k<4;k++){const a=k*1.4+.5;lh.box(.5,.7,.08,WIN.day,[LX+Math.cos(a)*1.6,6+k*2.6,LZ+Math.sin(a)*1.6],[0,PI/2-a,0]);}
 house(lh,LX+5,3.2,LZ+3,4,3.5,1,.5,{base:2.6,wall:WALL[0],roof:ROOF[0],door:0,rh:1.4,fb:1,shut:SHUT[0]});lh.done(P,INK1);
 const beam=glow(P,[LX,17.1,LZ],0xfff0b0,5,.5);
 // breakwater rocks + shore rocks
 scatInk(P,rockG[0],rockM,90,i=>{const u=i/90;return[-58+u*36+R(-1,1),SEA+R(-.5,.4),-28-u*6+R(-2,2),R(1.4,2.6),R(0,6),0xb8b2a6];});
 scatInk(P,rockG[1],rockM,40,i=>{const x=R(-120,120);if(Math.abs(x-18)<4)return null;return[x,SEA,R(-2.6,-1.6),R(.5,1.1),R(0,6),0x9a968a];});
 // ---- boats: hull + cabin + mast; bob in tick
 const boats=[];const [HG,DG]=hullGeo(6.4,2.5,1.1);const mkBoat=(col,stripe,cab,sc)=>{const bb=new Bld();
  bb.a(HG,GL(col,.35,.05,{envMapIntensity:.5}),[0,0,0]);bb.a(DG,LM(0xffffff,{map:rep(TXS.plank,1,2)}),[0,.02,0]);bb.a(HG,GL(stripe,.35),[0,.03,0],null,[1.02,.12,1.01]);
  bb.box(1.9,1.5,1.9,GL(cab,.4),[0,.8,-.9]);bb.box(2.15,.14,2.2,GL(0x2b2d30,.4),[0,1.6,-.9]);for(const s2 of[-1,1])bb.box(.05,.55,1.1,WIN.day,[s2*.96,1.05,-.9]);bb.box(1.1,.55,.05,WIN.day,[0,1.05,.06]);
  bb.cyl(.06,.08,4.2,LM(0xc8a070,{map:TX.wood}),[0,2.1,1.1]);bb.cyl(.035,.035,2.2,LM(0xc8a070),[0,3.1,1.1],[PI/2,0,0]);bb.tor(.28,.09,GL(0xff6a2a,.4),[1.06,.55,.9],[0,PI/2,0]);
  bb.box(.7,.45,.55,LM(0x3a6a8a),[-.55,.25,1.7]);bb.box(.6,.35,.5,LM(0xc9a06a,{map:TX.wood}),[.5,.2,-2.4]);bb.cyl(.04,.04,1.6,GL(0x333,.4,.6),[0,2.3,-.9]);
  const g=bb.done(P,INK1);g.scale.setScalar(sc);return g;};
 [[0x1d3557,0xe63946,0xf4efe4,-30,-9,.3],[0xf4efe4,0x1d3557,0x2a9d8f,-10,-7,-.2],[0xe9c46a,0x264653,0xf4efe4,9,-8,.15],[0xe63946,0xf4efe4,0xf4efe4,30,-10,-.35],[0x2a9d8f,0xf4efe4,0xe9c46a,46,-8,.1],[0x1d3557,0xe9c46a,0xf4efe4,-36,-17,.4],[0xf4efe4,0xe63946,0x1d3557,24,-30,1.2],[0x264653,0xe63946,0xf4efe4,-14,-34,-.9],[0xe76f51,0xf4efe4,0x1d3557,60,-34,.7],[0xf4efe4,0x2a9d8f,0xe63946,-40,-30,.5]]
  .forEach(([a,s2,cb,x,z,r],i)=>{const g=mkBoat(a,s2,cb,i>5?.9:1);g.position.set(x,SEA+.35,z);g.rotation.y=r+PI/2;boats.push([g,x,z,r,R(0,6)]);});
 // pier dressing: lamps, bench at the end, pots, crates, rope, bucket
 {const q=new Bld();for(let z=-8;z>-46;z-=12){q.cyl(.06,.08,3.2,irn,[16.25,QY+1.6,z]);q.box(.3,.4,.3,lampG,[16.25,QY+3.3,z]);q.cyl(0,.26,.22,irn,[16.25,QY+3.62,z],null,8);}
  for(const[x,z]of[[19.2,-12],[16.8,-21],[19.3,-33]]){q.box(.7,.7,.7,crate,[x,QY+.36,z],[0,R(0,1),0]);}for(const[x,z]of[[16.9,-15],[19.1,-27]]){for(let k=0;k<2;k++){q.cyl(.3,.3,.48,pot,[x,QY+.25+k*.5,z],null,8);q.cyl(.31,.31,.04,rope,[x,QY+.26+k*.5,z],null,8);}}
  for(const[x,z]of[[19,-18],[17,-38]])for(let k=0;k<4;k++)q.tor(.36-k*.06,.05,rope,[x,QY+.07+k*.07,z],[PI/2,0,0]);q.cyl(.2,.16,.36,GL(0x4a7aa8,.4,.3),[17.2,QY+.18,-30],null,12);
  {const ry=0,z=-44.2;for(const a of[-.8,.8]){q.box(.08,.45,.5,irn,[18+a,QY+.22,z]);}for(let k=0;k<3;k++)q.box(1.9,.05,.13,crate,[18,QY+.47,z-.17+k*.15]);for(let k=0;k<2;k++)q.box(1.9,.12,.04,crate,[18,QY+.72+k*.18,z+.26]);}
  q.done(P,INK1);}
 // cork float lines and a second pontoon in the middle of the harbour
 {const q=new Bld(),fm=[GL(0xffffff,.4),GL(0xff7a2a,.4)];for(const[cx,cz,r0,a0]of[[-6,-30,9,.3],[8,-40,7,2.2]])for(let k=0;k<22;k++){const a=a0+k*.12;q.sph(.18,fm[k%2],[cx+Math.cos(a)*r0,SEA+.05,cz+Math.sin(a)*r0],[1,.6,1]);}
  for(let k=0;k<10;k++)q.box(.48,.14,2.2,wd,[-2+k*.5,SEA+.25,-15]);q.box(5,.3,2.2,LM(0x4a4a50),[.25,SEA+.05,-15]);for(const x of[-2,2.5])q.cyl(.12,.12,2.2,wd2,[x,SEA+.6,-16.2]);{const [g1,g2]=hullGeo(3.2,1.3,.5);for(const[x,col]of[[-1,0xe9c46a],[1.8,0x1d3557]]){q.a(g1,GL(col,.4),[x,SEA+.15,-17.5]);q.a(g2,LM(0xd8b890,{map:rep(TXS.plank,1,1)}),[x,SEA+.17,-17.5]);q.box(1.1,.06,.25,wd,[x,SEA+.3,-17.3]);}}q.done(P,INK1);}
 // boats moored side-on along the quay wall
 [-84,-70,-56,-42,-20,2,36,56,70,84].forEach((x,i)=>{const P2=[[0x1d3557,0xe63946,0xf4efe4],[0xf4efe4,0x2a9d8f,0x1d3557],[0xe9c46a,0x1d3557,0xf4efe4],[0x2a9d8f,0xf4efe4,0xe63946],[0xe63946,0xf4efe4,0x2a9d8f]][i%5];const g=mkBoat(P2[0],P2[1],P2[2],.85);g.position.set(x,SEA+.35,-4.4);g.rotation.y=i%2?PI/2:-PI/2;boats.push([g,x,-4.4,i%2?0:-PI,R(0,6)]);});
 // rowing boats at a floating pontoon, mooring buoys
 const pb=new Bld();for(let k=0;k<12;k++)pb.box(.48,.14,2.4,wd,[-24+k*.5,SEA+.25,-21]);pb.box(6,.3,2.4,LM(0x4a4a50),[-21.25,SEA+.05,-21]);for(const x of[-24,-18.5])pb.cyl(.12,.12,2.2,wd2,[x,SEA+.6,-22.3]);
 const [RG,RD]=hullGeo(3.2,1.3,.5);for(const[x,col]of[[-22.5,0xe63946],[-19.8,0x2a9d8f]]){pb.a(RG,GL(col,.4),[x,SEA+.15,-23.6],[0,0,0]);pb.a(RD,LM(0xd8b890,{map:rep(TXS.plank,1,1)}),[x,SEA+.17,-23.6]);pb.box(1.1,.06,.25,wd,[x,SEA+.3,-23.4]);}
 pb.done(P,INK1);
 const buoys=[];for(const[x,z,cc]of[[-6,-44,0xe63946],[8,-50,0xffffff],[34,-46,0xe63946],[-28,-52,0xffc83a],[52,-22,0xe63946],[-46,-40,0xffffff]]){const bb=new Bld();bb.sph(.45,GL(cc,.4),[0,0,0],[1,.8,1]);bb.cyl(.05,.05,.8,GL(0x333,.4),[0,.6,0]);bb.box(.3,.2,.04,GL(0xe63946,.4),[0,1,0]);const g=bb.done(P,INK1);g.position.set(x,SEA+.1,z);buoys.push([g,R(0,6)]);}
 // a boat crossing the bay with its wake
 const mover=mkBoat(0xe63946,0xf4efe4,0xf4efe4,1);const wakeT=ctex(64,256,(x,w,h)=>{for(let i=0;i<220;i++){const v=i/256;x.fillStyle=`rgba(255,255,255,${(1-v)*.5})`;const off=v*28;x.fillRect(32-off-3,i,4,1);x.fillRect(32+off-1,i,4,1);if(i<60){x.fillStyle=`rgba(255,255,255,${(1-v*4)*.5})`;x.fillRect(28,i,8,1);}}});
 const wake=new THREE.Mesh(new THREE.PlaneGeometry(9,26),new THREE.MeshBasicMaterial({map:wakeT,transparent:true,depthWrite:false}));wake.rotation.x=-PI/2;wake.renderOrder=3;P.add(wake);
 // harbour crane by the warehouses
 const cr=new Bld(),yel=GL(0xf2b33d,.4,.2);for(const s2 of[-1,1])for(const s3 of[-1,1])cr.box(.25,9,.25,yel,[-46+s2*1.2,QY+4.5,5+s3*1.2],[s2*.06,0,s3*.06]);
 for(let y=1;y<9;y+=1.6)cr.box(2.6,.15,2.6,yel,[-46,QY+y,5]);cr.box(3,2,3,GL(0xf2b33d,.4),[-46,QY+10,5]);cr.box(1.6,1,1.6,WIN.day,[-46,QY+10.2,6.4]);cr.box(.5,.6,16,yel,[-46,QY+11.4,-2]);cr.box(.5,.6,5,yel,[-46,QY+11.4,8.5]);cr.box(1.4,1.4,2,GL(0x555,.4,.6),[-46,QY+11.4,11]);
 cr.cyl(.03,.03,7,LM(0x222),[-46,QY+7.9,-9]);cr.box(1.8,1.2,1.2,LM(0x3a6a9a),[-46,QY+3.8,-9]);cr.done(P,INK1);
 // ---- lush hill: trees in the gaps, hedges, dense grass, flower meadows
 const T=[];for(const[x,z]of empty)for(let k=0;k<2;k++)T.push([x+R(-3,3),hgt(x,z)-.2,z+R(-2,2),R(.8,1.3),R(0,6),[0x5f9a3a,0x6fae42,0x4f8a34,0x7ab84a][Math.floor(R(0,4))]]);
 for(let i=0;i<120;i++){const x=R(-170,170),z=R(26,130);if(inHouse(x,z))continue;T.push([x,hgt(x,z)-.2,z,R(.7,1.3),R(0,6),[0x5f9a3a,0x6fae42,0x4f8a34,0x7ab84a][Math.floor(R(0,4))]]);}
 trees(P,T);
 scat(P,bushG,leafM,420,()=>{const x=R(-150,150),z=R(23,110);if(inHouse(x,z))return null;return[x,hgt(x,z),z,R(.3,.6),R(0,6),[0x5a9a3a,0x6aaa44,0x4a8a30,0x80b850][Math.floor(R(0,4))]];});
 grass(P,22000,[-160,160,21,120],hgt,()=>[0x6aa03a,0x7ab04a,0x5a9034,0x8cc050][Math.floor(R(0,4))],{skip:inHouse,s:1.3});
 scat(P,flowerG,flowerM,6000,()=>{const x=R(-150,150),z=R(21,100);if(inHouse(x,z))return null;const cl2=nz(x*4,z*4)>.3;return[x,hgt(x,z),z,R(1,1.8),0,cl2?[0xff6a8a,0xffd24a][Math.floor(R(0,2))]:[0xffffff,0xc07aff,0xff8a3a,0xffe060][Math.floor(R(0,4))]];},0);
 const gulls=birds(P,14,[0,0,-10],40,16,0xf4f4f4,1.6);
 S.tick=t=>{boats.forEach(([g,x,z,r,ph])=>{g.position.y=SEA+.3+Math.sin(t*1.1+ph)*.1;g.rotation.z=Math.sin(t*.9+ph)*.04;g.rotation.x=Math.sin(t*.7+ph*2)*.03;});buoys.forEach(([g,ph])=>{g.position.y=SEA+.05+Math.sin(t*1.4+ph)*.08;g.rotation.z=Math.sin(t+ph)*.1;});
  const mx=-120+fr(t*.012)*240;mover.position.set(mx,SEA+.32+Math.sin(t*2)*.05,-62);mover.rotation.set(0,PI/2,Math.sin(t*1.3)*.03);wake.position.set(mx-13.5,SEA+.04,-62);wake.rotation.z=PI/2;gulls(t);beam.material.opacity=.35+.25*Math.sin(t*2);};
 S.spots={quay:[0,QY+.12,4],market:[-29.5,QY+.12,7.6],cafe:[36,QY+.12,9],pierEnd:[18,QY,-42],lighthouse:[LX+3,3.2,LZ+4],boatDeck:[-10,SEA+.6,-7],village:[0,hgt(0,40),40]};
 S.cams={
  lowQuay:[[-11,QY+.9,4],[-5,QY+1,4.4],[12,QY+3,12],[16,QY+3.2,12],42,16],
  marketWalk:[[-40,QY+1.6,5.5],[-20,QY+1.7,5.5],[-28,QY+1.6,10],[-12,QY+2,12],44,14],
  boatsGlide:[[-16,QY+2.6,-1.4],[-32,QY+2.9,-1],[-50,2,-18],[-62,8,-26],44,14],
  pierWalk:[[18,QY+1.7,-2],[18,QY+1.8,-20],[18,QY+1.5,-30],[18,QY+1.6,-46],48,12],
  lighthouseRise:[[-44,2.5,-10],[-46,7,-8],[LX,10,LZ],[LX,15,LZ],44,12],
  fromSea:[[-20,SEA+2,-50],[-14,SEA+2.4,-44],[30,QY+3,-6],[34,QY+4,-4],46,10],
  village:[[44,QY+2.4,-3],[30,QY+4,-6],[20,QY+9,34],[8,QY+12,44],40,10]};
 // finger piers attach both floating pontoons to the quay (decks on piles, ramp down, rails)
 {const fp=new Bld();const finger=(x,z1)=>{const zr=z1+3.2;for(let z=-1.2;z>zr;z-=.5)fp.box(1.6,.1,.46,wd,[x,QY-.05,z]);const L=Math.hypot(zr-z1,QY-.05-(SEA+.35)),n=Math.ceil(L/.5);for(let i=0;i<n;i++){const u=(i+.5)/n;fp.box(1.5,.08,.46,wd,[x,lerp(QY-.05,SEA+.35,u),lerp(zr,z1,u)],[-Math.atan2(QY-.05-SEA-.35,zr-z1),0,0]);}
   for(let z=-3;z>zr-.1;z-=3)for(const s of[-.75,.75]){fp.cyl(.11,.13,QY-SEA+1.6,wd2,[x+s,(QY+SEA)/2-.85,z]);fp.cyl(.05,.05,.95,wd2,[x+s,QY+.45,z]);}for(const s of[-.75,.75])fp.box(.07,.07,(-2.6-zr),wd,[x+s,QY+.9,(-2.6+zr)/2]);
   for(const s of[-.75,.75])fp.cyl(.04,.04,L,wd2,[x+s,lerp(QY+.9,SEA+1.1,.5),(zr+z1)/2],[PI/2-Math.atan2(QY-SEA-.2,zr-z1),0,0]);};
  finger(-24.6,-19.8);finger(-1.8,-13.9);fp.done(P,INK1);}
 // foreground dressing near the ground cams: rope coils, crates, pots, floats
 {const RC=[],CR=[],FL=[];for(const[k,c]of Object.entries(S.cams)){if(k==='village'||k==='lighthouseRise')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=Math.max(.8,p[1]-(p[1]>QY?QY:SEA));if(h>5)continue;
  for(const m of[1.6,2.2,2.9])for(const sd of[-1,1]){const d=h/.42*m,lat=sd*d*R(.15,.27),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat;
   if(p[1]<QY){if(m>1.5)FL.push([x,SEA+.08,z,R(.9,1.3),0,[0xff7a2a,0xffffff,0xe63946,0xffc83a][Math.floor(R(0,4))],.7]);continue;}
   if(z<-2.2&&!(Math.abs(x-18)<2.2))continue;const r=rnd();if(r<.45)RC.push([x,QY+.12,z,R(.8,1.2),R(0,6),[0xd8c08a,0xc8b07a][Math.floor(R(0,2))]]);else if(r<.8)CR.push([x,QY+.33,z,R(.55,.8),R(0,6),[0xb08a60,0x9a7050,0x5a7aa0][Math.floor(R(0,3))]]);}}}
  const coil=mergeGeometries([0,1,2,3].map(k=>new THREE.TorusGeometry(.36-k*.06,.05,6,20).rotateX(PI/2).translate(0,-.05+k*.07,0)));if(RC.length)scatInk(P,coil,LM(0xffffff),RC.length,i=>RC[i]);if(CR.length)scatInk(P,new THREE.BoxGeometry(.7,.6,.6),LM(0xffffff,{map:TX.wood}),CR.length,i=>CR[i]);if(FL.length)scatInk(P,new THREE.SphereGeometry(.22,12,8),GL(0xffffff,.4),FL.length,i=>FL[i]);}
 S.orbit={c:[8,QY+2,2],r:22,h:22};
});
