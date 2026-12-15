// ===== HOSPITAL: warm-and-cool modern hospital. Glass-roofed atrium lobby (honey wood, terrazzo, coral/teal accents, planter), bright ward with patterned curtains and blankets, corridor, ambulance bay under a soft broken-cloud afternoon.
defSet('hospital',{title:'Hospital',desc:'Modern hospital: sunlit glass-roofed atrium lobby with honey wood, terrazzo floor and coral/teal accents, ward with patterned curtains, balloons and live monitors, nurses station, corridor, shaped ambulance in the bay outside under a soft afternoon sky.',
 pal:['#bfeede mint','#f6efe2 warm cream','#e8a86a honey wood','#f2785a coral','#2aa8a0 teal'],
 mood:{sun:0xfff0d8,si:2.0,sd:[-.35,.62,.7],h:1.5,hc:0xe8f2fa,hg:0xc8bca8,fog:0xd8e2ea,fn:70,ff:380,tint:[1.01,1,.99],css:'saturate(1.24) contrast(1.1) brightness(.99)',warm:'rgba(255,190,120,.06)',leak:.25,rays:0,ink:.9},
 sky:{top:0x4f86c8,mid:0x9fc2e2,hor:0xf4e4cc,sun:[-.35,.62,.7],sunC:0xfff0d4,glow:.55,cl:{cover:.5,cover2:.42,speed:.8,scale:1.15,shade:0xa8b4c8,c:0xfdfaf4,soft:.22},
  ranges:[{c:0x8aa4bc,h:42,r:640,rough:.7},{c:0x7a9a7a,h:24,r:560,rough:1}]},
 weather:null},(S,P)=>{
 const B=new Bld(),GB=new Bld(),H=3.6,HA=7.2,RZ=-1,RD=26,yl=LM(0xf2c230),wl=LM(0xf4f4f0);const fabT2=()=>ctex(64,64,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){x.fillStyle='rgba(0,0,0,.08)';x.fillRect(i,0,2,h);}},[2,2]);
 // ---------- textures ----------
 const nzT=(base,cols,n,r0,r1,a0,a1,sz=256)=>ctex(sz,sz,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);speck(x,w,h,n,cols,r0,r1,a0,a1);},[1,1]);
 const plasterT=nzT('#f6eee0',['#efe4d2','#fbf6ec','#e9dcc6'],900,2,9,.2,.5);
 const mintT=nzT('#bfe8d8',['#b0dfcc','#cdf0e2'],700,2,8,.25,.5);
 const slatT=ctex(256,256,(x,w,h)=>{for(let i=0;i<16;i++){const v=R(.9,1.08);x.fillStyle=`rgb(${232*v|0},${168*v|0},${106*v|0})`;x.fillRect(i*16,0,13,h);x.fillStyle='rgba(120,70,30,.18)';for(let k=0;k<6;k++)x.fillRect(i*16+R(1,11),0,1,h);x.fillStyle='#6a4028';x.fillRect(i*16+13,0,3,h);}},[1,1]);
 const honey=LM(0xffffff,{map:slatT}),honeyH=LM(0xffffff,{map:rep(slatT,8,1)});
 const terrT=ctex(512,512,(x,w,h)=>{x.fillStyle='#efe2cc';x.fillRect(0,0,w,h);speck(x,w,h,2600,['#e07a5a','#2aa8a0','#e8b84a','#9a8e80','#ffffff','#c8b8a0'],1,3.5,.5,.9);x.strokeStyle='rgba(150,130,110,.45)';x.lineWidth=3;x.strokeRect(0,0,w,h);},[1,1]);
 const vinylT=ctex(512,512,(x,w,h)=>{x.fillStyle='#a9cdd0';x.fillRect(0,0,w,h);speck(x,w,h,1800,['#98c0c4','#bcdcdc','#88b0b8','#e8f0e8'],1,3,.3,.7);x.strokeStyle='rgba(70,110,120,.35)';x.lineWidth=2;x.strokeRect(0,0,256,256);x.strokeRect(256,256,256,256);x.strokeRect(256,0,256,256);x.strokeRect(0,256,256,256);},[1,1]);
 const corT=ctex(512,512,(x,w,h)=>{x.fillStyle='#b8c8e0';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){if((i*3+j)%5===0){x.fillStyle=['#8ab8c8','#d8c0a8','#a8cdb8'][(i+j)%3];x.fillRect(i*128,j*128,128,128);}}speck(x,w,h,1600,['#a8bcd8','#c8d6ea','#98acc8'],1,3,.3,.7);x.strokeStyle='rgba(80,100,130,.35)';x.lineWidth=2;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.stroke();x.beginPath();x.moveTo(0,i*128);x.lineTo(w,i*128);x.stroke();}},[1,1]);
 const ceilT=ctex(256,256,(x,w,h)=>{x.fillStyle='#f6f2ea';x.fillRect(0,0,w,h);x.strokeStyle='#d8d0c4';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.stroke();x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke();}speck(x,w,h,600,['#e0d8cc'],1,2,.3,.6);},[1,1]);
 const curtT=(bg,c1,c2)=>ctex(256,256,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);for(let i=0;i<26;i++){const cx=R(0,w),cy=R(0,h),a=R(0,6.3);x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=i%2?c1:c2;x.beginPath();x.ellipse(0,0,16,7,0,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1.5;x.beginPath();x.moveTo(-14,0);x.lineTo(14,0);x.stroke();x.restore();}for(let i=0;i<w;i+=32){x.fillStyle='rgba(0,0,0,.05)';x.fillRect(i,0,12,h);}},[2,1]);
 const checkT=(a,b)=>ctex(128,128,(x,w,h)=>{x.fillStyle=b;x.fillRect(0,0,w,h);x.fillStyle=a;x.globalAlpha=.55;for(let i=0;i<8;i+=2){x.fillRect(i*16,0,16,h);x.fillRect(0,i*16,w,16);}x.globalAlpha=1;x.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<8;i++){x.fillRect(i*16+7,0,2,h);}},[2,2]);
 const landT=(k)=>ctex(256,192,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,['#7ab8e8','#f2a878','#9ad0e0','#f4c870'][k%4]);g.addColorStop(1,'#fff4dc');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#fff6d0';x.beginPath();x.arc(70+k*30,60,22,0,7);x.fill();
  [['#6aa86a',110],['#3a8a6a',140],['#2a6a5a',165]].forEach(([c,y],j)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=8)x.lineTo(i,y+Math.sin(i*.03+j*2+k)*14);x.lineTo(w,h);x.fill();});x.strokeStyle='#e8c070';x.lineWidth=12;x.strokeRect(0,0,w,h);});
 const muralT=ctex(1024,160,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfeee4');g.addColorStop(1,'#fff2dc');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#ffd27a';x.beginPath();x.arc(780,58,34,0,7);x.fill();
  [['#9ad0b0',70,.012],['#5ab098',95,.02],['#2a8a80',118,.016],['#e8936a',140,.03]].forEach(([c,y,f],j)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=6)x.lineTo(i,y+Math.sin(i*f+j)*16);x.lineTo(w,h);x.fill();});
  for(let i=0;i<14;i++){const cx=R(20,1000),cy=R(80,125);x.fillStyle='#2a6a5a';x.fillRect(cx-2,cy,4,14);x.fillStyle=['#3a8a5a','#f2785a','#e8b84a'][i%3];x.beginPath();x.arc(cx,cy,10,0,7);x.fill();}
  x.strokeStyle='#4a6a7a';x.lineWidth=3;for(let i=0;i<6;i++){const cx=R(100,700),cy=R(20,50);x.beginPath();x.moveTo(cx-8,cy);x.quadraticCurveTo(cx-4,cy-5,cx,cy);x.quadraticCurveTo(cx+4,cy-5,cx+8,cy);x.stroke();}});
 // ---------- materials ----------
 const cream=LM(0xffffff,{map:plasterT}),mint=LM(0xffffff,{map:mintT}),chrome=GL(0xd0d6de,.25,.85),coral=GL(0xf2785a,.35,.05),teal=GL(0x2aa8a0,.35,.05),mustard=GL(0xe8b84a,.35,.05),dark=LM(0x2e3440),white=LM(0xf8f6f0);
 const floorMat=(t,a,b)=>new THREE.MeshStandardMaterial({map:rep(t,a,b),roughness:.42,metalness:0,envMap:ENV,envMapIntensity:.35});
 const flo=(w,d,x,z,m)=>{const me=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-PI/2),m);me.position.set(x,.006,z);me.receiveShadow=true;P.add(me);};
 flo(24,26,-18,-1,floorMat(terrT,8,9));flo(36,18,12,-5,floorMat(vinylT,18,9));flo(36,4,12,6,floorMat(corT,12,1.4));flo(36,4,12,10,floorMat(vinylT,18,2));
 // lobby floor inlays: rings around the planter, wayfinding lines
 const fl=(g,m,p)=>{const me=new THREE.Mesh(g.rotateX(-PI/2),m);me.position.set(...p);me.receiveShadow=true;P.add(me);};
 fl(new THREE.RingGeometry(2.55,2.85,64),LM(0x2aa8a0),[-18,.011,0]);fl(new THREE.RingGeometry(3.4,3.5,64),LM(0xe07a5a),[-18,.011,0]);fl(new THREE.RingGeometry(4.6,4.66,64),LM(0xe8b84a),[-18,.011,0]);
 for(let i=0;i<12;i++){const a=i/12*2*PI;fl(new THREE.PlaneGeometry(.12,.8),LM(0x2aa8a0),[-18+Math.sin(a)*4.05,.011,Math.cos(a)*4.05]);}
 for(const[r0,r1,t0,tl,c]of[[5.3,5.9,.3,2.2,0xe8b84a],[6.5,7.3,2.9,2.4,0x2aa8a0],[5.3,5.9,3.6,1.6,0xf2785a],[8.6,9.0,-.6,1.4,0xf2785a],[8.6,9.0,4.4,1.3,0xe8b84a]])fl(new THREE.RingGeometry(r0,r1,64,1,t0,tl),LM(c),[-18,.0105,0]);
 fl(new THREE.PlaneGeometry(1.2,5),LM(0x2aa8a0),[-18,.0105,9.2]);fl(new THREE.PlaneGeometry(3.6,9),LM(0xffffff,{map:ctex(128,256,(c,w,h)=>{c.fillStyle='#f4d8b8';c.fillRect(0,0,w,h);c.strokeStyle='#e07a5a';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);c.fillStyle='rgba(42,168,160,.35)';for(let i=0;i<h;i+=24)c.fillRect(12,i+8,w-24,6);})}),[-26.2,.011,-3.6]);
 B.box(30,.01,.5,LM(0xf2785a),[13,.011,-5]);for(let x=-2;x<29;x+=1.5)B.box(.5,.011,.5,LM(0x2aa8a0),[x,.012,-5],[0,PI/4,0]);
 B.box(36,.01,.18,LM(0x2aa8a0),[12,.012,5.6]);B.box(36,.01,.18,LM(0xf2785a),[12,.012,6.4]);
 // ---------- building shell ----------
 const ceilM=LM(0xffffff,{map:rep(ceilT,30,13)});
 const nw=[.75,6.25,11.75,17.25,22.75].map(a=>['n',a,2.35,2.6,1.3]),sw=[0,8,16,24].map(a=>['s',a,1.9,2.8,1.6]);
 const sh=room(P,{w:60,d:RD,h:H,x:0,z:RZ,t:.3,floor:LM(0xdfd6c8),wall:cream,ceil:ceilM,frame:LM(0x5a6a72),
  win:[['s',-25,1.9,6,2.6],['s',-11,1.9,6,2.6],['e',7,1.9,3,2],['e',-8,1.9,6,1.8],['w',-9,1.9,6,2.4],...nw,...sw],door:['s',-18,3.2,2.8]});sh.m.delete(ceilM);sh.done(P,INK1,[]);
 B.box(36.3,.2,26.6,ceilM,[12.15,H+.1,RZ]);
 const glass=new THREE.MeshStandardMaterial({color:0xd8f0ff,roughness:.04,metalness:.1,transparent:true,opacity:.14,envMap:ENV,depthWrite:false});
 for(const x of[-25,-11])GB.box(6,2.6,.03,glass,[x,1.9,12.15]);for(const a of[-1,1])GB.box(1.55,2.8,.04,glass,[-18+a*.8,1.4,12.05]);for(const a of sw)GB.box(2.8,1.6,.03,glass,[a[1],1.9,12.15]);
 const blindM=LM(0xffffff,{map:ctex(64,64,(x,w,h)=>{x.fillStyle='#f4ecdc';x.fillRect(0,0,w,h);x.fillStyle='rgba(150,120,90,.35)';for(let i=0;i<h;i+=6)x.fillRect(0,i,w,1.5);},[1,4])});for(const a of sw)B.box(2.8,.95,.03,blindM,[a[1],2.2,11.95]);
 B.box(3.4,.35,.4,LM(0x5a6a72),[-18,2.95,12.1]);
 // atrium: upper walls, glass front, mural, slatted west wall, glass roof on a white grid
 B.box(24.6,HA-H,.3,cream,[-18,(H+HA)/2,-14.15]);B.box(.3,HA-H,26.6,cream,[-30.15,(H+HA)/2,RZ]);B.box(.3,HA-H,26.6,cream,[-6,(H+HA)/2,RZ]);
 B.box(23.8,2.6,.04,LM(0xffffff,{map:muralT}),[-18,5.3,-13.98]);B.box(.04,3.3,25.6,honeyH,[-29.98,5.35,RZ]);B.box(.04,.5,26,mint,[-6.17,6.8,RZ]);
 for(let x=-30;x<=-6;x+=2.4)B.box(.12,HA-H,.16,white,[x,(H+HA)/2,12.15]);B.box(24.3,.2,.2,white,[-18,H+.1,12.15]);B.box(24.3,.2,.2,white,[-18,5.4,12.15]);GB.box(24,HA-H,.03,glass,[-18,(H+HA)/2,12.15]);
 for(let x=-30;x<=-6;x+=3)B.box(.16,.3,26.4,white,[x,HA,RZ]);for(let z=-14;z<=12;z+=3.25)B.box(24.3,.22,.12,white,[-18,HA-.02,z]);GB.box(24.3,.04,26.4,new THREE.MeshBasicMaterial({color:0xbfe0f4,transparent:true,opacity:.07,depthWrite:false}),[-18,HA+.14,RZ]);
 B.box(24.9,.5,.4,teal,[-18,HA+.2,12.3]);B.box(24.9,.5,.3,white,[-18,HA+.2,-14.3]);B.box(.3,.5,26.8,white,[-30.3,HA+.2,RZ]);
 // interior walls (cream with mint accent panels), wainscot, handrails
 const iw=(x0,z0,x1,z1,m=cream)=>{const L=Math.hypot(x1-x0,z1-z0);B.box(x1===x0?.14:L,H,x1===x0?L:.14,m,[(x0+x1)/2,H/2,(z0+z1)/2]);};
 iw(-6,-14,-6,-6.5);iw(-6,-.5,-6,4.4);iw(-6,7.6,-6,12);iw(-6,4,5.5,4);iw(8,4,16.5,4);iw(19,4,30,4);iw(-6,8,30,8);
 for(const[x0,x1]of[[5.5,8],[16.5,19]])B.box(x1-x0,.8,.14,cream,[(x0+x1)/2,H-.4,4]);B.box(.14,.8,3.2,cream,[-6,H-.4,6]);
 B.box(.3,H,.3,teal,[-6,H/2,-6.6]);B.box(.3,H,.3,teal,[-6,H/2,-.4]);B.box(.3,.6,6.4,teal,[-6,H-.3,-3.5]);
 const wains=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),ax=z0===z1;B.box(ax?L:.04,1.05,ax?.04:L,honey,[(x0+x1)/2,.53,(z0+z1)/2]);B.box(ax?L:.07,.07,ax?.07:L,coral,[(x0+x1)/2,1.08,(z0+z1)/2]);};
 wains(-5.9,-13.83,30,-13.83);wains(-5.9,7.9,30,7.9);wains(-5.9,4.1,30,4.1);wains(-29.83,-14,-29.83,12);wains(-29.8,-13.83,-6.2,-13.83);
 for(let x=-3;x<30;x+=6){B.box(5.6,1,.03,mint,[x+.5,2.25,-13.82]);}for(let x=-2;x<30;x+=5.6){B.box(4,.9,.03,mint,[x+2.6,2.1,7.88]);}
 // corridor doors, icons, art, sanitizers, extinguisher, benches
 const doorM=LM(0xffffff,{map:rep(slatT,.5,1)}),kick=GL(0xc8ced6,.3,.8),dwin=GL(0x6a9ab8,.1,.3);
 const icon=(bg,k)=>ctex(128,128,(x,w,h)=>{x.fillStyle=bg;x.beginPath();x.roundRect(4,4,120,120,22);x.fill();x.fillStyle='#fff';if(k===0){x.fillRect(52,24,24,80);x.fillRect(24,52,80,24);}if(k===1){x.beginPath();x.moveTo(64,100);x.bezierCurveTo(0,60,30,10,64,40);x.bezierCurveTo(98,10,128,60,64,100);x.fill();}
  if(k===2){x.beginPath();x.moveTo(24,64);x.lineTo(70,24);x.lineTo(70,48);x.lineTo(104,48);x.lineTo(104,80);x.lineTo(70,80);x.lineTo(70,104);x.fill();}if(k===3){x.beginPath();x.arc(64,40,16,0,7);x.fill();x.fillRect(48,60,32,46);}});
 const ICN=[icon('#2aa88a',0),icon('#f2785a',1),icon('#2aa88a',2),icon('#e8a83a',3),icon('#4a8ad8',0)].map(t=>LM(0xffffff,{map:t}));
 const ART=[0,1,2,3].map(k=>LM(0xffffff,{map:landT(k)})),frameM=LM(0xe8b07a);
 for(let i=0;i<5;i++){B.box(.05,.95,1.3,ART[i%4],[-29.93,2.3,-7+i*3.4]);B.box(.03,1.07,1.42,frameM,[-29.95,2.3,-7+i*3.4]);}
 for(let i=0;i<6;i++){const x=-2+i*5.6;B.box(1.2,2.2,.06,doorM,[x,1.1,7.9]);B.box(.2,.9,.07,dwin,[x+.3,1.5,7.89]);B.box(1.2,.25,.07,kick,[x,.15,7.89]);B.box(.06,.06,.2,chrome,[x-.45,1.05,7.82]);B.box(1.4,2.32,.04,teal,[x,1.15,7.95]);
  B.box(.3,.3,.03,ICN[i%5],[x+.95,1.7,7.9]);if(i%2)B.box(.12,.22,.1,white,[x-1.5,1.3,7.85]);if(i<5){B.box(1.3,.9,.05,ART[i%4],[x+2.8,1.95,7.86]);B.box(1.42,1.02,.03,frameM,[x+2.8,1.95,7.88]);}}
 for(let i=0;i<4;i++){const x=1+i*8;B.box(1.6,1.1,.05,ART[(i+1)%4],[x,1.95,4.12]);B.box(1.72,1.22,.03,frameM,[x,1.95,4.1]);}
 B.cyl(.11,.11,.5,GL(0xd8283a,.3),[29.4,.5,7.6]);B.box(.35,.6,.1,ICN[3],[29.7,1.6,6]);
 for(let i=0;i<4;i++){const x=2+i*7;B.box(1.6,.36,.06,ICN[i%5],[x,3.05,6]);B.cyl(.01,.01,.4,chrome,[x,3.4,6]);}
 for(let i=0;i<3;i++){const x=4+i*10;B.box(2,.08,.5,honey,[x,.45,4.45]);for(const a of[-.8,.8])B.box(.1,.42,.45,dark,[x+a,.21,4.45]);}
 // ceiling light panels (soft, not blown out) over ward + corridor
 const lightT=ctex(64,128,(x,w,h)=>{const g=x.createRadialGradient(32,64,4,32,64,70);g.addColorStop(0,'#fbfdfc');g.addColorStop(.6,'#e4eeee');g.addColorStop(1,'#bccccc');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,140,140,.45)';x.lineWidth=2;for(let i=1;i<4;i++){x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke();}x.beginPath();x.moveTo(32,0);x.lineTo(32,h);x.stroke();});const lightM=new THREE.MeshBasicMaterial({map:lightT,color:new THREE.Color(.8,.83,.83)}),lfrM=LM(0xa8b0b4);for(let x=-4.5;x<30;x+=3)for(let z=-12.25;z<12;z+=3.5){B.box(.62,.04,1.2,lightM,[x,H-.03,z]);B.box(.72,.03,1.3,lfrM,[x,H-.012,z]);}
 // ---------- the ward: curtained beds, monitors, IV poles, balloons ----------
 const ecgT=ctex(512,128,(x,w,h)=>{x.fillStyle='#04120e';x.fillRect(0,0,w,h);x.strokeStyle='rgba(60,255,160,.15)';x.lineWidth=1;for(let i=0;i<w;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();}
  x.strokeStyle='#4dffa0';x.lineWidth=4;x.beginPath();for(let i=0;i<=w;i++){const p=i%128;let y=40;if(p>50&&p<56)y=40-(p-50)*5;else if(p>=56&&p<62)y=10+(p-56)*9;else if(p>=62&&p<66)y=64-(p-62)*6;else if(p>80&&p<96)y=40-Math.sin((p-80)/16*PI)*6;x.lineTo(i,y);}x.stroke();
  x.strokeStyle='#40d8ff';x.lineWidth=3;x.beginPath();for(let i=0;i<=w;i++)x.lineTo(i,92+Math.sin(i*.1)*8);x.stroke();x.fillStyle='#ffd040';for(let i=0;i<4;i++)x.fillRect(i*128+100,104,10+i*3,12);},[1,1]);
 const scrM=new THREE.MeshBasicMaterial({map:ecgT,color:new THREE.Color(1.1,1.1,1.1)});
 const sheet=LM(0xfbf8f2),blanket=[LM(0xffffff,{map:checkT('#f2785a','#fff3e4')}),LM(0xffffff,{map:checkT('#2aa8a0','#eefaf4')}),LM(0xffffff,{map:checkT('#e8b84a','#fff6e0')})];
 const curtM=LM(0xffffff,{map:curtT('#cdeee2','#5ab89a','#f29a7a'),side:THREE.DoubleSide}),curt2=LM(0xffffff,{map:curtT('#dce8f6','#6a9ad8','#e8b84a'),side:THREE.DoubleSide});
 const curtG=(L)=>{const g=new THREE.PlaneGeometry(L,2.5,Math.ceil(L*8),1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*9)*.06);g.computeVertexNormals();return g;};
 const bayM=['#8fc8c4','#c8d8a8','#d8c8b8'].map((c,i)=>LM(0xffffff,{map:ctex(128,128,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);speck(x,w,h,300,['rgba(255,255,255,.4)','rgba(0,0,0,.1)'],1,2.5,.3,.6);x.strokeStyle=['#2aa8a0','#e8b84a','#f2785a'][i];x.lineWidth=7;x.strokeRect(5,5,w-10,h-10);})}));const balM=[GL(0xf2785a,.2),GL(0xffd04a,.2),GL(0x2ac0b0,.2),GL(0xff8ab8,.2),GL(0x6a9ae8,.2)];
 const bed=(x,zh,f,k)=>{const z=zh+f*1.05;fl(new THREE.PlaneGeometry(2.7,2.5),bayM[k%3],[x,.0085,zh+f*1.3]);
  B.box(.95,.12,2.05,chrome,[x,.55,z]);B.box(.9,.18,1.95,sheet,[x,.7,z]);B.box(.92,.07,1.3,blanket[k%3],[x,.82,z+f*.3]);B.box(.94,.32,.05,blanket[k%3],[x,.65,z+f*.94]);B.box(.65,.14,.38,sheet,[x,.86,zh+f*.32],[f*.25,0,0]);
  B.box(.95,.55,.06,honey,[x,.9,zh+f*.03]);B.box(.95,.35,.06,honey,[x,.75,zh+f*2.07]);for(const s of[-.5,.5]){B.box(.03,.25,.9,chrome,[x+s,.88,z-f*.25]);for(const e of[-.85,.85])B.cyl(.07,.07,.05,dark,[x+s*.8,.07,z+e],[0,0,PI/2],10);B.box(.04,.45,.04,chrome,[x+s*.8,.32,z+.85]);B.box(.04,.45,.04,chrome,[x+s*.8,.32,z-.85]);}
  B.box(1.6,.32,.08,white,[x,1.5,zh+f*.05]);for(let i=0;i<3;i++)B.cyl(.045,.045,.04,[teal,coral,mustard][i],[x-.4+i*.25,1.5,zh+f*.1],[PI/2,0,0],10);B.box(.4,.08,.12,LM(0xfff4d8),[x+.5,1.62,zh+f*.1]);
  B.box(.5,.8,.45,white,[x-1,.4,zh+f*.3]);B.box(.52,.05,.47,honey,[x-1,.82,zh+f*.3]);B.cyl(.06,.05,.16,GL(0x8ac8e8,.1),[x-1.1,.93,zh+f*.25]);for(let i=0;i<4;i++)B.sph(.05,[coral,mustard,balM[3],white][i],[x-1.1+Math.sin(i*1.7)*.05,1.03+i%2*.03,zh+f*.25+Math.cos(i*1.7)*.05]);B.box(.14,.1,.18,[coral,teal,mustard][k%3],[x-.88,.9,zh+f*.4]);
  B.cyl(.025,.025,1.5,chrome,[x+.85,.75,zh+f*.35]);B.cyl(.22,.22,.04,dark,[x+.85,.04,zh+f*.35],null,5);B.box(.48,.36,.12,LM(0xe8ecee),[x+.85,1.6,zh+f*.37]);B.a(new THREE.PlaneGeometry(.4,.28),scrM,[x+.85,1.6,zh+f*.37+f*.065],[0,f>0?0:PI,0]);
  B.cyl(.018,.018,2,chrome,[x-.75,1,zh+f*.6]);B.box(.22,.04,.04,chrome,[x-.75,2,zh+f*.6]);B.box(.14,.22,.05,GL(0xe8f4ff,.1),[x-.67,1.85,zh+f*.6]);B.cyl(.004,.004,.9,chrome,[x-.66,1.3,zh+f*.6]);
  B.box(.5,.08,.5,k%2?coral:teal,[x-1,.46,zh+f*1.6]);B.box(.06,.5,.5,k%2?coral:teal,[x-1.23,.72,zh+f*1.6]);for(const a of[-.2,.2])for(const b of[-.2,.2])B.box(.03,.44,.03,chrome,[x-1+a,.22,zh+f*1.6+b]);
  if(k%2===0){for(let i=0;i<3;i++){const bx=x+.48+(i-1)*.12,bz=z+f*.9+(i-1)*.05,by=1.55+i*.18+(i===1?.1:0);B.sph(.15,balM[(k+i)%5],[bx,by,bz],[1,1.18,1]);B.a(new THREE.CylinderGeometry(.004,.004,1,4).translate(0,.5,0),chrome,[x+.48,.86,z+f*.9],[(bz-(z+f*.9))/(by-1),0,-(bx-x-.48)/(by-1)],[1,by-1,1]);}}
  const z0=zh,z1=zh+f*2.6;B.box(2.8,.04,.04,chrome,[x,3.3,z1]);B.box(.04,.04,2.6,chrome,[x-1.4,3.3,(z0+z1)/2]);B.box(.04,.04,2.6,chrome,[x+1.4,3.3,(z0+z1)/2]);
  const cm=k%2?curtM:curt2;B.a(curtG(1.5),cm,[x+1.4,2.03,zh+f*.8],[0,PI/2,0]);if(k%3!==1)B.a(curtG(1),cm,[x-1.4,2.03,zh+f*.55],[0,PI/2,0]);B.a(curtG(.7),cm,[x-1.05,2.03,z1],[0,0,0]);for(let i=0;i<10;i++)B.box(.02,.08,.02,chrome,[x+1.4,3.26,zh+f*(.1+i*.15)]);};
 const BX=[-1.5,4,9.5,15,20.5,26];BX.forEach((x,i)=>bed(x,-14,1,i));BX.forEach((x,i)=>bed(x,4,-1,i+1));
 for(let i=0;i<5;i++){const x=1.25+i*5.5;B.box(1.5,1.05,.05,ART[i%4],[x,2.3,-13.8]);B.box(1.62,1.17,.03,frameM,[x,2.3,-13.81]);}
 const clockT=ctex(128,128,(x,w,h)=>{x.fillStyle='#fffaf0';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.strokeStyle='#2a3440';x.lineWidth=6;x.stroke();x.fillStyle='#2a3440';for(let i=0;i<12;i++){const a=i/12*2*PI;x.fillRect(64+Math.sin(a)*48-2,64-Math.cos(a)*48-2,4,8);}x.lineWidth=5;x.beginPath();x.moveTo(64,64);x.lineTo(64,30);x.moveTo(64,64);x.lineTo(90,70);x.stroke();});
 B.cyl(.3,.3,.05,LM(0xffffff,{map:clockT}),[12,3.05,-13.8],[PI/2,0,0],24);
 // nurses station island
 {const x=12,z=-5;B.lat([[2.6,0],[2.6,1.1],[2.4,1.12],[2.4,0]],honey,[x,0,z],null,40);B.lat([[2.66,1.1],[2.66,1.16],[2.2,1.16],[2.2,1.1]],teal,[x,0,z],null,40);B.lat([[2.62,.3],[2.62,.42]],coral,[x,0,z],null,40);
  for(let i=0;i<4;i++){const a=i/4*2*PI+.4;B.box(.5,.32,.04,dark,[x+Math.sin(a)*1.7,1.32,z+Math.cos(a)*1.7],[0,a+PI,0]);B.a(new THREE.PlaneGeometry(.46,.28),scrM,[x+Math.sin(a)*1.67,1.32,z+Math.cos(a)*1.67],[0,a+PI,0]);B.box(.06,.25,.06,dark,[x+Math.sin(a)*1.72,1.06,z+Math.cos(a)*1.72]);
   B.box(.5,.06,.5,LM(0x3a4a5a),[x+Math.sin(a)*1.2,.55,z+Math.cos(a)*1.2]);B.cyl(.03,.03,.5,chrome,[x+Math.sin(a)*1.2,.28,z+Math.cos(a)*1.2]);}
  for(let i=0;i<6;i++)B.box(.05,.28,.22,[mustard,coral,LM(0x4a8ad8)][i%3],[x+.2+i*.06,1.3,z-1.7]);B.cyl(.12,.1,.25,white,[x-.9,1.28,z+1.6]);
  B.cyl(.8,.8,.12,teal,[x,3.4,z],null,32);B.cyl(.7,.7,.13,LM(0xfff6e0),[x,3.4,z],null,32);}
 // equipment: carts, wheelchairs, sink, plants, wet-floor signs, gurney
 const cart=(x,z,c)=>{B.box(.6,.9,.5,c,[x,.55,z]);for(let i=0;i<4;i++)B.box(.56,.03,.47,dark,[x,.25+i*.22,z+.0]);B.box(.64,.04,.54,chrome,[x,1.02,z]);for(const a of[-.25,.25])for(const b of[-.2,.2])B.cyl(.05,.05,.04,dark,[x+a,.05,z+b],[0,0,PI/2],8);};
 cart(29.2,-2,GL(0xd8283a,.35));cart(-4.6,-12,GL(0x4a8ad8,.35));cart(29.2,-9,mustard);cart(7,-1,teal);cart(23.4,-7.6,teal);
 const wch=(x,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c];for(const d of[-.3,.3]){B.a(new THREE.TorusGeometry(.3,.025,6,24),dark,Q(0,.32,d),[0,ry,0]);B.box(.04,.04,.5,chrome,Q(0,.5,d*.9),[0,ry+PI/2,0]);}
  B.box(.45,.06,.45,coral,Q(.05,.5,0),[0,ry,0]);B.box(.05,.45,.45,coral,Q(-.2,.75,0),[0,ry,0]);B.box(.3,.03,.4,dark,Q(.35,.15,0),[0,ry,0]);};
 wch(-3,6.8,0);wch(24,-9.5,1.2);wch(25.6,-1.6,2.6);wch(-10.5,8.5,2.4);
 const gur=(x,z)=>{B.box(2,.12,.7,chrome,[x,.85,z]);B.box(1.9,.1,.65,LM(0xd8eef8),[x,.95,z]);B.box(.5,.12,.5,white,[x-.7,1.04,z]);for(const a of[-.8,.8])for(const b of[-.28,.28]){B.box(.04,.8,.04,chrome,[x+a,.42,z+b]);B.cyl(.06,.06,.04,dark,[x+a,.06,z+b],[PI/2,0,0],8);}};gur(20,5.4);
 B.box(1.2,.9,.55,white,[29.6,.45,-12.5]);B.cyl(.2,.18,.1,chrome,[29.6,.92,-12.5]);B.box(.05,.6,.4,GL(0xd8e4ec,.05,.9),[29.83,1.6,-12.5]);
 const wet=(x,z,ry)=>{B.a(new THREE.ConeGeometry(.28,.6,4,1,false).translate(0,.3,0),GL(0xffd02a,.4),[x,0,z],[0,ry,0]);};wet(6,-6.5,.4);wet(-13.5,9.5,.2);wet(4.2,4.5,.5);wet(4.8,4.2,1.2);
 const leafM=LM(0x6aa84a,{map:TX.leaf}),leafM2=LM(0x3a8a5a,{map:TX.leaf});
 const pot=(x,z,s=1,pm=white)=>{B.cyl(.28*s,.22*s,.5*s,pm,[x,.25*s,z]);for(let i=0;i<7;i++)B.sph(.22*s,i%2?leafM:leafM2,[x+Math.sin(i*1.3)*.18*s,(.6+i*.13)*s,z+Math.cos(i*1.3)*.18*s],[1,1.3,1]);};
 pot(-5.3,-13.3);pot(29.3,3.3);pot(-7.2,-13.2,1.4,coral);pot(-29,11.3,1.5,teal);pot(-7.2,11.2,1.5,coral);pot(-29.2,-13.2,1.5,mustard);pot(29.2,7.3,1,teal);pot(-5.2,3.3,1,mustard);
 // ---------- atrium lobby ----------
 // centre planter with flowering shrubs + ring bench
 {const x=-18,z=0;B.cyl(1.05,1.1,.55,honey,[x,.28,z],null,40);B.cyl(1.07,1.07,.06,teal,[x,.58,z],null,40);B.cyl(.98,.98,.05,LM(0x5a3e2a),[x,.6,z],null,40);for(let i=0;i<7;i++){const a=i*2.4,r=i<2?.1:.45;B.sph(R(.3,.42),i%2?leafM:leafM2,[x+Math.sin(a)*r,1.05+R(0,.25)+(i<2?.25:0),z+Math.cos(a)*r],[1,.85,1]);}
  for(let i=0;i<16;i++){const a=R(0,6.3),r=R(.3,.8);B.sph(R(.18,.28),i%3?leafM:leafM2,[x+Math.sin(a)*r,.8+R(0,.25),z+Math.cos(a)*r],[1,R(.8,1.3),1]);}
  for(let i=0;i<30;i++){const a=R(0,6.3),r=R(.3,.9);B.sph(.07,[coral,mustard,balM[3],white][i%4],[x+Math.sin(a)*r,R(1.0,1.2),z+Math.cos(a)*r]);}
  B.lat([[1.3,.42],[1.75,.42],[1.75,.48],[1.3,.48]],honey,[x,0,z],null,48);for(let i=0;i<8;i++){const a=i/8*2*PI;B.box(.1,.42,.36,dark,[x+Math.sin(a)*1.52,.21,z+Math.cos(a)*1.52],[0,a,0]);}}
 // pouf cluster + low round table (colour islands for the atrium)
 {const ox=-22.6,oz=-5.6;B.cyl(.5,.5,.42,LM(0xffffff,{map:rep(TX.wood,1,.4)}),[ox,.21,oz],null,28);B.cyl(.55,.55,.05,teal,[ox,.44,oz],null,28);for(const[a,c]of[[0,coral],[2.1,mustard],[4.2,teal]])B.cyl(.34,.36,.42,c,[ox+Math.sin(a)*1.1,.21,oz+Math.cos(a)*1.1],null,20);B.sph(.12,coral,[ox,.55,oz]);}
 // reception desk: curved, slatted honey front, teal counter, feature wall
 {const x=-18,z=-13.6;B.a(new THREE.LatheGeometry([new THREE.Vector2(3.4,0),new THREE.Vector2(3.4,1.1),new THREE.Vector2(3.2,1.1),new THREE.Vector2(3.2,0)],40,-1.1,2.2),LM(0xffffff,{map:rep(slatT,8,1)}),[x,0,z]);
  B.a(new THREE.LatheGeometry([new THREE.Vector2(3.5,1.1),new THREE.Vector2(3.5,1.17),new THREE.Vector2(2.9,1.17),new THREE.Vector2(2.9,1.1)],40,-1.12,2.24),teal,[x,0,z]);
  B.a(new THREE.LatheGeometry([new THREE.Vector2(3.42,.04),new THREE.Vector2(3.42,.16)],40,-1.1,2.2),coral,[x,0,z]);
  for(let i=0;i<3;i++){const a=-.55+i*.55;B.box(.55,.36,.04,dark,[x+Math.sin(a)*2.7,1.42,z+Math.cos(a)*2.7],[0,a+PI,0]);B.a(new THREE.PlaneGeometry(.5,.3),scrM,[x+Math.sin(a)*2.67,1.42,z+Math.cos(a)*2.67],[0,a+PI,0]);B.box(.5,.08,.5,LM(0x3a4a5a),[x+Math.sin(a)*2.1,.55,z+Math.cos(a)*2.1]);B.cyl(.03,.03,.5,chrome,[x+Math.sin(a)*2.1,.28,z+Math.cos(a)*2.1]);}
  B.box(.42,.22,.32,mustard,[x+1.9,1.28,z+2.9]);B.cyl(.12,.1,.24,coral,[x-2,1.29,z+2.75]);for(let i=0;i<5;i++)B.sph(.08,[mustard,white,balM[3]][i%3],[x-2+Math.sin(i)*.07,1.47+i*.02,z+2.75+Math.cos(i)*.07]);
  B.box(9,3.2,.06,honey,[x,1.75,-13.94]);B.cyl(1.05,1.05,.06,teal,[x,2.1,-13.88],[PI/2,0,0],40);B.box(.34,1.25,.07,white,[x,2.1,-13.82]);B.box(1.25,.34,.07,white,[x,2.1,-13.82]);
  for(const a of[-3.6,3.6]){B.box(1.2,.9,.05,ART[a>0?0:2],[x+a,2.1,-13.88]);}}
 // waiting area (west): coral/teal chairs facing east, side tables, plants
 const chair=(x,z,m)=>{B.box(.52,.08,.5,m,[x,.46,z]);B.box(.07,.5,.5,m,[x-.25,.76,z],[0,0,.12]);for(const b of[-.2,.2])B.box(.04,.42,.04,chrome,[x,.22,z+b]);};
 for(const xr of[-29.2,-27.3])for(let i=0;i<14;i++){const z=-8+i*.6+(i>=7?1.2:0);chair(xr,z,(i>>1)%2?coral:teal);}
 for(const xr of[-29.2,-27.3])for(const zz of[-8.6,-3.2,1.4])B.box(.5,.45,.5,honey,[xr,.23,zz]);
 B.cyl(.35,.35,.04,LM(0xfff4e0),[-25.8,.48,-3.2],null,20);B.cyl(.05,.05,.46,dark,[-25.8,.23,-3.2]);for(let i=0;i<4;i++)B.box(.28,.02,.36,[coral,teal,mustard,white][i],[-25.8+R(-.1,.1),.51+i*.02,-3.2+R(-.1,.1)],[0,R(0,3),0]);
 // kids corner (south-west): round rug, toy blocks, little table, play kitchen
 {const x=-26.8,z=9.6;fl(new THREE.CircleGeometry(2,40),LM(0xffffff,{map:ctex(256,256,(c,w,h)=>{const cols=['#f2785a','#e8b84a','#2aa8a0','#ff9ab8','#6a9ae8'];for(let i=5;i>0;i--){c.fillStyle=cols[i%5];c.beginPath();c.arc(128,128,i*25,0,7);c.fill();}})}),[x,.012,z]);
  for(let i=0;i<9;i++)B.box(.22,.22,.22,[coral,mustard,teal,balM[3],balM[4]][i%5],[x-.8+(i%3)*.28+R(-.03,.03),.11+Math.floor(i/3)*.22,z+.6],[0,R(0,.5),0]);
  B.cyl(.45,.45,.05,mustard,[x+.6,.45,z-.3],null,24);B.cyl(.05,.05,.43,white,[x+.6,.22,z-.3]);for(let i=0;i<3;i++){const a=i*2.1;B.box(.26,.04,.26,[coral,teal,balM[4]][i],[x+.6+Math.sin(a)*.6,.28,z-.3+Math.cos(a)*.6]);B.cyl(.03,.03,.26,white,[x+.6+Math.sin(a)*.6,.13,z-.3+Math.cos(a)*.6]);}
  B.box(.4,.8,1.1,LM(0xffd8e8),[-29.6,.4,8]);B.cyl(.12,.12,.03,dark,[-29.6,.81,7.8]);B.box(.38,.35,.6,GL(0x6a9ae8,.3),[-29.6,1.2,8]);}
 // café kiosk (north-east) with striped awning + bistro tables
 {const x=-9.2,z=-11.4;B.box(3.6,1.05,1.2,honey,[x,.53,z]);B.box(3.7,.06,1.3,white,[x,1.08,z]);B.box(.5,.45,.4,GL(0x2a2c30,.3,.6),[x-1,1.33,z-.2]);B.cyl(.15,.15,.12,coral,[x+.6,1.17,z]);for(let i=0;i<5;i++)B.cyl(.05,.04,.11,[white,coral,teal][i%3],[x+.1+i*.14,1.17,z+.35]);
  B.box(.08,2.4,.08,dark,[x-1.7,1.2,z-.55]);B.box(.08,2.4,.08,dark,[x+1.7,1.2,z-.55]);const awT=ctex(128,32,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#f2785a':'#fff4e4';c.fillRect(i*16,0,16,h);}});const awM=LM(0xffffff,{map:awT});
  B.box(3.9,.08,1.6,awM,[x,2.5,z+.2],[.25,0,0]);for(let i=0;i<8;i++)B.cyl(.12,.12,.25,awM,[x-1.75+i*.5,2.2,z+.98],null,8,true);
  B.box(3.4,1.6,.05,ART[1],[x,2.6,-13.9]);for(let i=0;i<2;i++){const tx=x-1.2+i*2.4,tz=-7.6;B.cyl(.4,.4,.04,white,[tx,.74,tz],null,20);B.cyl(.04,.04,.72,dark,[tx,.36,tz]);chair(tx-.62,tz,mustard);}}
 // vending, coffee machine, info screen, umbrella stand, door mat
 B.box(1,1.9,.8,GL(0x2a6a7a,.3,.3),[-6.7,.95,10]);B.box(.08,1.5,.65,new THREE.MeshBasicMaterial({map:ctex(64,128,(x,w,h)=>{x.fillStyle='#101820';x.fillRect(0,0,w,h);for(let r=0;r<6;r++)for(let c=0;c<4;c++){x.fillStyle=['#f2802a','#d8283a','#2aa88a','#4a8ad8','#f2c230'][(r+c)%5];x.fillRect(4+c*15,6+r*20,10,14);}}),color:new THREE.Color(1.05,1.05,1.05)}),[-7.23,1.1,10]);
 B.box(1,1.9,.8,GL(0xf2785a,.3,.2),[-6.7,.95,8.7]);B.box(.08,1.3,.6,GL(0x3a2a20,.1,.5),[-7.23,1.15,8.7]);
 B.box(.06,1.1,1.9,dark,[-6.2,2.2,-9.5]);B.a(new THREE.PlaneGeometry(1.8,1),new THREE.MeshBasicMaterial({map:ctex(256,144,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#2aa88a');g.addColorStop(1,'#f2785a');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.arc(70,72,34,0,7);x.fill();x.fillRect(130,50,100,14);x.fillRect(130,76,70,14);})}),[-6.24,2.2,-9.5],[0,-PI/2,0]);
 fl(new THREE.PlaneGeometry(4,2.2),LM(0xffffff,{map:ctex(128,64,(c,w,h)=>{c.fillStyle='#2a8a84';c.fillRect(0,0,w,h);c.fillStyle='#f2785a';for(let i=0;i<w;i+=16)c.fillRect(i,6,8,h-12);c.strokeStyle='#e8b84a';c.lineWidth=4;c.strokeRect(2,2,w-4,h-4);})}),[-18,.012,10.6]);B.cyl(.2,.18,.6,teal,[-15.6,.3,11.3]);for(let i=0;i<3;i++)B.cyl(.02,.02,.9,[coral,dark,mustard][i],[-15.6+(i-1)*.06,.75,11.3],[(i-1)*.08,0,(i-1)*.06]);
 // hanging fabric sails + pendant lamps under the glass roof
 const sail=(p,c,ry,tilt)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-2.2,0,-1.2, 2.2,.4,-1.2, 0,-.3,1.8],3));g.computeVertexNormals();B.a(g,new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}),p,[tilt,ry,0]);for(const v of[[-2.2,0,-1.2],[2.2,.4,-1.2],[0,-.3,1.8]]){const q=new THREE.Vector3(...v).applyEuler(new THREE.Euler(tilt,ry,0));B.cyl(.006,.006,HA-p[1]-q.y,chrome,[p[0]+q.x,(HA+p[1]+q.y)/2,p[2]+q.z]);}};
 sail([-24.5,6.3,-8],0xf2785a,.4,.1);sail([-11.5,6.1,-6],0x2aa8a0,-.7,-.1);sail([-25,6,6],0xe8b84a,1.2,.05);sail([-11,6.4,7],0xff9ab8,2.2,-.08);
 const lampG=[];for(const[x,z]of[[-22,-4],[-14,-4],[-22,4],[-14,4],[-18,-8],[-18,7]]){B.cyl(.006,.006,HA-5,chrome,[x,(HA+5)/2,z]);B.lat([[.05,0],[.35,-.3],[.36,-.34]],mustard,[x,5,z],null,20);lampG.push(glow(P,[x,4.72,z],0xffd08a,1.4,.3));}
 // ---------- floor dressing near every cam (props, runners, signs without text) ----------
 {const yel=GL(0xffd02a,.4),blueBag=LM(0x4a8ad8,{map:fabT2()}),grey=LM(0x9aa4aa);
  const bucket=(x,z)=>{B.cyl(.22,.18,.34,yel,[x,.17,z],null,16);B.cyl(.2,.2,.02,LM(0x8ab8d0),[x,.3,z],null,16);B.box(.3,.14,.18,yel,[x+.18,.38,z]);B.cyl(.012,.012,1.0,chrome,[x+.05,.62,z+.05],[.12,0,.08],6);B.cyl(.12,.1,.12,LM(0xe8e0d0),[x-.02,.1,z-.02],[.12,0,.08],8);};
  const hamper=(x,z,ry)=>{place(x,z,ry,(Q,R0)=>{for(const a of[-.28,.28])for(const d of[-.22,.22]){B.box(.03,.8,.03,chrome,Q(a,.45,d),R0);B.cyl(.04,.04,.03,dark,Q(a,.04,d),[PI/2,ry,0],8);}B.box(.6,.03,.48,chrome,Q(0,.84,0),R0);B.a(new THREE.SphereGeometry(.34,14,8).scale(.9,1,.72),blueBag,Q(0,.52,0),R0);});};
  const place=(x,z,ry,f)=>{const c=Math.cos(ry),s=Math.sin(ry);f((a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],[0,ry,0]);};
  const suitcase=(x,z,ry,m)=>{B.box(.42,.62,.26,m,[x,.36,z],[0,ry,0]);B.box(.44,.03,.28,dark,[x,.5,z],[0,ry,0]);B.cyl(.012,.012,.5,chrome,[x,.92,z],null,6);B.box(.22,.03,.03,dark,[x,1.17,z],[0,ry,0]);for(const a of[-.15,.15])B.cyl(.035,.035,.03,dark,[x+a*Math.cos(ry),.04,z-a*Math.sin(ry)],[PI/2,ry,0],8);};
  const arrow=(x,z,ry,m)=>{const g=new THREE.ShapeGeometry(new THREE.Shape([[-.3,-.18],[.05,-.18],[.05,-.34],[.38,0],[.05,.34],[.05,.18],[-.3,.18]].map(p=>new THREE.Vector2(...p))));g.rotateX(-PI/2);const me=new THREE.Mesh(g,m);me.position.set(x,.0125,z);me.rotation.y=ry;P.add(me);};
  // ward: mop bucket, laundry hamper, step stool, cable to the floor
  bucket(23.4,-6.6);hamper(26.8,-6.4,.3);B.box(.4,.22,.3,teal,[24.0,.11,-3.0],[0,.4,0]);B.box(.4,.03,.3,dark,[24.0,.23,-3.0],[0,.4,0]);
  // corridor: wayfinding arrows, cleaning cart, linen hamper, extra floor sign
  for(let x=-2;x<30;x+=2.6)arrow(x,6,0,LM(x%2<1?0x2aa8a0:0xf2785a));wet(1.4,4.4,.3);bucket(6.4,4.5);hamper(9.6,7.45,0);hamper(16.8,4.55,.2);
  {const x=12.5,z=7.5;B.box(1.1,.05,.5,LM(0x4a6a8a),[x,.2,z]);B.box(1.1,.05,.5,LM(0x4a6a8a),[x,.75,z]);for(const a of[-.52,.52])for(const d of[-.22,.22])B.box(.03,.75,.03,chrome,[x+a,.45,z+d]);bucket(x-.2,z);B.cyl(.12,.12,.25,LM(0x2aa8a0),[x+.3,.9,z],null,12);B.box(.3,.2,.3,blueBag,[x+.3,.32,z]);}
  // atrium: suitcases, tote, balloon tied to the case, low flower trough
  suitcase(-12.5,4.9,.5,coral);suitcase(-11.95,5.05,.2,teal);B.box(.36,.32,.14,mustard,[-12.2,.16,5.45],[0,.3,.08]);
  B.box(2.4,.4,.5,honey,[-11.4,.2,6.6],[0,.9,0]);for(let i=0;i<10;i++)B.sph(.15,i%2?leafM:leafM2,[-11.4+Math.cos(.9)*(i-4.5)*.22,.5,6.6-Math.sin(.9)*(i-4.5)*.22]);for(let i=0;i<12;i++)B.sph(.06,[coral,mustard,white,balM[3]][i%4],[-11.4+Math.cos(.9)*(i-5.5)*.19,.65,6.6-Math.sin(.9)*(i-5.5)*.19+.06]);
  // lobby islands: round rug under the poufs, bench planter, hopscotch-style floor game
  fl(new THREE.CircleGeometry(2.1,40),LM(0xffffff,{map:ctex(256,256,(c,w,h)=>{['#2a8a84','#f4e2c4','#e8b84a','#f4e2c4','#e07a5a','#f4e2c4'].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.arc(128,128,128-i*18,0,7);c.fill();});c.fillStyle='#2aa8a0';for(let i=0;i<12;i++){const a=i/12*2*PI;c.beginPath();c.arc(128+Math.cos(a)*100,128+Math.sin(a)*100,5,0,7);c.fill();}})}),[-22.6,.0115,-5.6]);
  {const x=-24.2,z=4.6;B.box(3,.45,1,honey,[x,.23,z]);B.box(3.06,.05,1.06,teal,[x,.47,z]);for(let i=0;i<9;i++)B.sph(R(.22,.3),i%2?leafM:leafM2,[x-1.2+i*.3,.65+R(0,.12),z+R(-.2,.2)],[1,1.2,1]);for(let i=0;i<14;i++)B.sph(.06,[coral,mustard,white,balM[3]][i%4],[x-1.3+i*.2,.85+R(0,.1),z+R(-.25,.25)]);for(const s of[-1,1])B.box(3,.07,.4,LM(0x3a4a5a),[x,.45,z+s*.75]);}
  for(let i=0;i<8;i++)fl(new THREE.PlaneGeometry(.6,.6),LM([0xf2785a,0xe8b84a,0x2aa8a0,0xff9ab8][i%4]),[-27.6+(i%2)*.7+(i>3?.35:0),.0118,6.4-Math.floor(i/2)*.75]);
  // waiting area: long runner rug, backpack, toy truck, magazines
  fl(new THREE.PlaneGeometry(1.8,11),LM(0xffffff,{map:ctex(64,256,(c,w,h)=>{c.fillStyle='#2a8a84';c.fillRect(0,0,w,h);c.fillStyle='#f4e2c4';c.fillRect(5,5,w-10,h-10);c.fillStyle='#e07a5a';for(let i=12;i<h-12;i+=22){c.beginPath();c.moveTo(w/2,i);c.lineTo(w-14,i+10);c.lineTo(w/2,i+20);c.lineTo(14,i+10);c.fill();}c.fillStyle='#2aa8a0';for(let i=23;i<h-12;i+=22){c.beginPath();c.arc(w/2,i,3,0,7);c.fill();}},[1,2])}),[-25.4,.0115,-2.2]);
  B.a(new THREE.SphereGeometry(.2,12,8).scale(1,1.2,.7),LM(0xe8b84a),[-26.5,.22,2.2]);B.box(.2,.12,.05,coral,[-26.5,.2,2.36]);
  B.box(.34,.12,.18,GL(0x4a8ad8,.3),[-24.6,.1,1.6],[0,.7,0]);B.box(.16,.1,.16,GL(0xffd04a,.3),[-24.66,.2,1.62],[0,.7,0]);for(const a of[-.12,.12])for(const d of[-.08,.08])B.cyl(.045,.045,.03,dark,[-24.6+a*Math.cos(.7)+d*Math.sin(.7),.045,1.6-a*Math.sin(.7)+d*Math.cos(.7)],[PI/2,.7,0],10);
  for(let i=0;i<3;i++)B.box(.28,.01,.36,[coral,teal,white][i],[-25.0+i*.08,.02+i*.01,3.2],[0,i*.5,0]);
  // ambulance bay: cones, puddles, drain, hatch box, stretcher at the back doors
  const cone=(x,z)=>{B.cyl(.03,.17,.55,GL(0xff6a1a,.35),[x,.3,z],null,14);B.cyl(.12,.15,.08,LM(0xf4f4f0),[x,.32,z],null,14);B.box(.42,.04,.42,dark,[x,.02,z]);};
  cone(-12.2,24.6);cone(-13.9,25.6);cone(-10.4,23.0);
  const pud=new THREE.MeshStandardMaterial({color:0x3a4048,roughness:.02,metalness:.6,envMap:ENV,envMapIntensity:1,transparent:true,opacity:.75});for(const[x,z,s]of[[-12.8,23.2,1.3],[-11.0,25.8,.9],[-15.0,24.2,.8]]){const g=new THREE.CircleGeometry(.6,20);const p=g.attributes.position;for(let i=1;i<p.count;i++){const a=Math.atan2(p.getY(i),p.getX(i));const k=1+.3*Math.sin(a*3+x)+.15*Math.sin(a*5+z);p.setXY(i,p.getX(i)*k,p.getY(i)*k*.6);}fl(g,pud,[x,.03,z]);}
  B.box(.7,.02,.5,LM(0xffffff,{map:ctex(64,48,(c,w,h)=>{c.fillStyle='#2a2c30';c.fillRect(0,0,w,h);c.fillStyle='#55585e';for(let i=4;i<w;i+=8)c.fillRect(i,4,4,h-8);})}),[-11.4,.03,22.0]);
  for(let i=0;i<10;i++)B.box(.2,.012,3.2,yl,[-14+i*.7,.032,26.8],[0,.7,0]);B.box(7.2,.012,.18,yl,[-11,.032,25.4]);B.box(7.2,.012,.18,yl,[-11,.032,28.2]);
  gur(-21.6,18.6);}
 // ---------- outside: canopy, ambulance bay, car park, other blocks, trees ----------
 terra(P,{w:900,d:900,cx:0,cz:0,sx:160,sz:160,h:(x,z)=>{const r=Math.max(Math.abs(x)-110,0)+Math.max(z-120,0)+Math.max(-z-130,0);return Math.min(r*.12,22)+nz(x,z)*1.2*cl(r/30)-.05;},col:(x,z)=>nz(x*2,z*2)>.5?0x86a862:0x76985a,tex:TX.grass,rep:150});
 const asT=ctex(512,512,(x,w,h)=>{x.fillStyle='#5e6064';x.fillRect(0,0,w,h);speck(x,w,h,3500,['#6c6e72','#4c4e52','#74706a'],1,4,.2,.6);for(let i=0;i<8;i++){x.strokeStyle='rgba(40,40,44,.35)';x.lineWidth=R(1,3);x.beginPath();x.moveTo(R(0,w),R(0,h));x.bezierCurveTo(R(0,w),R(0,h),R(0,w),R(0,h),R(0,w),R(0,h));x.stroke();}},[1,1]);const asM=LM(0xffffff,{map:rep(asT,24,7)});
 {const m=new THREE.Mesh(new THREE.PlaneGeometry(160,42).rotateX(-PI/2),asM);m.position.set(0,.015,34);m.receiveShadow=true;P.add(m);}
 B.box(64,.14,3,LM(0xffffff,{map:rep(TXS.pave,32,2)}),[0,.07,13.9]);for(const s of[-1,1])B.box(3,.14,40,LM(0xffffff,{map:rep(TXS.pave,2,20)}),[s*31.8,.07,-1]);B.box(66.6,.14,3,LM(0xffffff,{map:rep(TXS.pave,33,2)}),[0,.07,-15.8]);
 B.box(64,.16,.2,LM(0xd8d2c4),[0,.08,15.4]);
 for(let i=0;i<8;i++)B.box(.25,.012,4.5,yl,[-23+i*1.4,.03,20],[0,.6,0]);B.box(12,.012,.2,yl,[-18,.03,17.5]);B.box(12,.012,.2,yl,[-18,.03,22.5]);
 for(let x=10;x<56;x+=3.2)B.box(.12,.012,5,wl,[x,.03,30]);for(let x=10;x<56;x+=3.2)B.box(.12,.012,5,wl,[x,.03,42]);for(let x=-56;x<-34;x+=3.2)B.box(.12,.012,5,wl,[x,.03,30]);
 // canopy: white slab, teal fascia, round columns
 B.box(17,.35,10,LM(0xfaf6ee),[-18,4.4,18]);B.box(16.6,.02,9.6,LM(0xffffff,{map:rep(ceilT,8,5)}),[-18,4.215,18]);for(let i=0;i<4;i++)for(const zz of[15.5,20.5])B.cyl(.22,.22,.03,lightM,[-24+i*4,4.2,zz],null,14);B.box(17.2,.5,.2,teal,[-18,4.4,23]);B.box(.2,.5,10,teal,[-26.6,4.4,18]);B.box(.2,.5,10,teal,[-9.4,4.4,18]);for(const a of[-8,8])for(const b of[16.5,22.4])B.cyl(.2,.2,4.3,cream,[-18+a,2.15,b]);
 {const bo=GL(0xf2c230,.4);for(const x of[-28,-25,-22,-14,-11,-8,-4,0,4])B.cyl(.12,.12,.9,bo,[x,.5,14.8]);}
 // hedges, flower beds, benches, bike rack along the front
 const hedgeM=LM(0x5a9a4a,{map:rep(TX.leaf,4,1)});for(const x of[-2,8,18,26]){B.box(6,.8,1,hedgeM,[x,.55,14.6]);for(let i=0;i<10;i++)B.sph(.09,[coral,mustard,white,balM[3]][i%4],[x-2.6+i*.58,1.0,14.15]);}
 for(const x of[3,13]){B.box(1.8,.08,.5,honey,[x,.48,16.1]);B.box(1.8,.5,.06,honey,[x,.75,16.35]);for(const a of[-.8,.8])B.box(.06,.48,.5,dark,[x+a,.24,16.1]);}
 for(let i=0;i<5;i++)B.a(new THREE.TorusGeometry(.38,.03,6,20,PI),chrome,[22+i*.7,.1,16.3],[0,PI/2,0]);
 // ---------- vehicles (shaped: extruded profiles, glass, arches, lights, mirrors) ----------
 const VH={tyre:LM(0x1c1c1e),hub:GL(0xd8dce2,.3,.8),gl:GL(0x1e2c3a,.05,.6),arch:LM(0x222428),hl:new THREE.MeshBasicMaterial({color:new THREE.Color(1.3,1.25,1.1)}),tl:new THREE.MeshBasicMaterial({color:new THREE.Color(1.2,.1,.08)}),trim:GL(0x2a2c30,.4,.3)};
 const prof=(pts,W,bev)=>new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),{depth:W-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:4}).translate(0,0,-(W-2*bev)/2);
 const rrect=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;};
 const rboxA=(L,W,Ht,r,b=.06)=>new THREE.ExtrudeGeometry(rrect(W-2*b,Ht-2*b,r),{depth:L-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:5}).translate(0,0,-(L-2*b)/2).rotateY(PI/2);
 const wheel=(Q,R0,a,sd,wr,W)=>{B.a(new THREE.CylinderGeometry(wr*1.2,wr*1.2,.02,22,1,false,PI/2,PI).rotateX(PI/2),VH.arch,Q(a,wr,sd*(W/2+.012)),R0);B.a(new THREE.CylinderGeometry(wr,wr,.28,26).rotateX(PI/2),VH.tyre,Q(a,wr,sd*(W/2-.11)),R0);B.a(new THREE.CylinderGeometry(wr*.55,wr*.55,.04,18).rotateX(PI/2),VH.hub,Q(a,wr,sd*(W/2+.04)),R0);B.a(new THREE.CylinderGeometry(wr*.18,wr*.18,.06,10).rotateX(PI/2),VH.trim,Q(a,wr,sd*(W/2+.05)),R0);};
 const veh=(x,z,ry,o)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],R0=[0,ry,0],W=o.W;B.a(prof(o.body,W,.08),o.mat,Q(0,0,0),R0);if(o.glass)B.a(prof(o.glass,W+.05,0),VH.gl,Q(0,0,0),R0);
  for(const a of o.wheels)for(const sd of[-1,1])wheel(Q,R0,a,sd,o.wr,W);const fa=o.front,ra=o.rear;
  for(const sd of[-1,1]){B.box(.06,.14,.34,VH.hl,Q(fa,o.hy,sd*(W/2-.28)),R0);B.box(.06,.16,.3,VH.tl,Q(ra,o.ty,sd*(W/2-.25)),R0);B.box(.06,.05,.24,VH.trim,Q(o.mir[0],o.mir[1]-.08,sd*(W/2+.08)),R0);B.box(.1,.16,.16,o.mat,Q(o.mir[0],o.mir[1],sd*(W/2+.2)),R0);B.box(.03,.04,.2,VH.trim,Q(o.mir[0]-.6,o.mir[1]-.35,sd*(W/2+.02)),R0);}
  B.box(.14,.2,W+.04,VH.trim,Q(fa+.02,.38,0),R0);B.box(.14,.2,W+.04,VH.trim,Q(ra-.02,.38,0),R0);B.box(.05,.16,W*.45,VH.trim,Q(fa,.62,0),R0);};
 const sedan=(x,z,ry,m)=>veh(x,z,ry,{W:1.78,wr:.33,mat:m,wheels:[1.32,-1.32],front:2.12,rear:-2.12,hy:.68,ty:.74,mir:[.7,.98],
  body:[[-2.12,.3],[2.1,.3],[2.18,.62],[2.05,.8],[1.1,.92],[.45,1.36],[-.95,1.38],[-1.75,.98],[-2.18,.9]],glass:[[1.02,.95],[.47,1.31],[-.9,1.33],[-1.62,.97]]});
 const hatch=(x,z,ry,m)=>veh(x,z,ry,{W:1.72,wr:.32,mat:m,wheels:[1.18,-1.18],front:1.86,rear:-1.86,hy:.68,ty:.85,mir:[.55,.98],
  body:[[-1.86,.3],[1.84,.3],[1.92,.62],[1.75,.82],[.95,.95],[.35,1.42],[-1.55,1.44],[-1.88,1.05]],glass:[[.88,.98],[.37,1.37],[-1.45,1.39],[-1.76,1.02]]});
 // ambulance: rounded box module, profiled cab, wrap glass, livery, light bar, arches
 const battT=ctex(512,96,(x,w,h)=>{x.fillStyle='#d8283a';x.fillRect(0,76,w,20);for(let r=0;r<2;r++)for(let i=0;i<16;i++){x.fillStyle=(i+r)%2?'#2aa848':'#f6d21a';x.fillRect(i*32,r*36,32,36);}x.fillStyle='#fff';x.fillRect(0,72,w,4);});
 const chevT=ctex(256,256,(x,w,h)=>{x.fillStyle='#f6d21a';x.fillRect(0,0,w,h);x.fillStyle='#d8283a';for(let i=-8;i<8;i++){x.beginPath();x.moveTo(i*40,h);x.lineTo(i*40+20,h);x.lineTo(i*40+20+h,0);x.lineTo(i*40+h,0);x.fill();}});
 const starT=ctex(128,128,(x,w,h)=>{x.translate(64,64);x.fillStyle='#2a5ad8';for(let i=0;i<3;i++){x.rotate(PI/3);x.beginPath();x.roundRect(-14,-56,28,112,6);x.fill();}x.fillStyle='#fff';x.fillRect(-3,-40,6,80);});
 const battM=LM(0xffffff,{map:battT}),chevM=LM(0xffffff,{map:chevT}),starM=new THREE.MeshLambertMaterial({map:starT,transparent:true,alphaTest:.5});
 const lr=new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,.15,.12)}),lb=new THREE.MeshBasicMaterial({color:new THREE.Color(.2,.45,1.8)});
 const cabT=ctex(128,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c8e2f2');g.addColorStop(.45,'#7aa4c0');g.addColorStop(1,'#2a3e52');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(20,0);x.lineTo(46,0);x.lineTo(10,h);x.lineTo(-16,h);x.fill();x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.moveTo(60,0);x.lineTo(70,0);x.lineTo(40,h);x.lineTo(30,h);x.fill();x.fillStyle='rgba(20,30,40,.5)';x.beginPath();x.arc(70,96,22,PI,2*PI);x.fill();x.fillRect(48,96,44,32);});const cabT2=cabT.clone();cabT2.needsUpdate=true;cabT.wrapS=cabT.wrapT=THREE.ClampToEdgeWrapping;cabT.repeat.set(1/1.9,1/.86);cabT.offset.set(-1.05/1.9,-1.62/.86);const cabG=new THREE.MeshStandardMaterial({map:cabT,roughness:.06,metalness:.25,envMap:ENV,envMapIntensity:.6}),winG=new THREE.MeshStandardMaterial({map:cabT2,roughness:.06,metalness:.25,envMap:ENV,envMapIntensity:.6});
 const ambulance=(x,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],R0=[0,ry,0],Wt=GL(0xfbfaf4,.25,.05),W=2.3;
  B.a(rboxA(4.15,W,2.45,.2,.07),Wt,Q(-1.05,1.86,0),R0);
  B.a(prof([[.95,.55],[3.45,.55],[3.52,1.18],[3.38,1.42],[2.95,1.55],[2.3,2.5],[.95,2.58]],2.2,.07),Wt,Q(0,0,0),R0);
  B.a(prof([[1.05,1.62],[2.95,1.62],[2.39,2.44],[1.05,2.48]],2.26,0),cabG,Q(0,0,0),R0);for(const sd of[-1,1]){B.box(.07,.88,.03,VH.trim,Q(2.05,2.05,sd*1.135),R0);B.box(1.9,.05,.03,VH.trim,Q(2.0,1.64,sd*1.135),R0);B.box(.05,.05,.03,GL(0xc8ccd0,.3,.8),Q(1.2,1.5,sd*1.12),R0);B.box(.9,.04,.03,VH.trim,Q(1.5,2.46,sd*1.135),R0);}B.box(.04,.05,2.0,VH.trim,Q(2.42,2.4,0),R0);
  for(const a of[2.55,-2.1])for(const sd of[-1,1])wheel(Q,R0,a,sd,.44,a>0?2.2:W);
  for(const sd of[-1,1]){const rs=sd<0?PI:0;B.a(new THREE.PlaneGeometry(3.9,.72),battM,Q(-1.05,1.45,sd*(W/2+.012)),[0,ry+rs,0]);B.a(new THREE.PlaneGeometry(1.25,.5),battM,Q(1.62,1.18,sd*1.112),[0,ry+rs,0]);
   B.a(new THREE.PlaneGeometry(.75,.75),starM,Q(-2.3,2.45,sd*(W/2+.014)),[0,ry+rs,0]);B.box(.95,.5,.04,winG,Q(-.35,2.5,sd*(W/2+.01)),R0);B.box(1.03,.58,.03,VH.trim,Q(-.35,2.5,sd*(W/2+.005)),R0);B.box(.04,1.0,.03,VH.trim,Q(.45,1.6,sd*1.112),R0);B.box(.18,.04,.04,VH.trim,Q(1.25,1.4,sd*1.13),R0);
   B.box(.06,.05,.3,VH.trim,Q(2.45,1.92,sd*1.25),R0);B.box(.1,.32,.2,VH.trim,Q(2.45,1.95,sd*1.42),R0);B.box(.02,.26,.16,GL(0xc8d8e4,.05,.9),Q(2.39,1.95,sd*1.42),R0);B.box(.04,.5,.5,lr,Q(.88,2.95,sd*1.0),R0);
   B.box(.06,.16,.34,VH.hl,Q(3.5,1.05,sd*.78),R0);B.box(.05,.36,.18,VH.tl,Q(-3.13,.95,sd*1.0),R0);B.box(.04,.14,.3,sd<0?lr:lb,Q(3.47,1.33,sd*.6),R0);B.box(.6,.12,.4,VH.trim,Q(1.55,.42,sd*.95),R0);}
  B.a(new THREE.PlaneGeometry(2.1,.5),chevM,Q(-3.135,.95,0),[0,ry-PI/2,0]);B.box(.04,1.5,.03,VH.trim,Q(-3.14,1.95,0),R0);for(const d of[-.55,.55]){B.box(.04,.55,.7,VH.gl,Q(-3.14,2.35,d),R0);B.box(.05,.06,.18,VH.trim,Q(-3.15,1.6,d*.25),R0);}
  B.box(.04,.3,.3,LM(0x2a5ad8),Q(-3.15,2.9,0),R0);B.box(.25,.3,W,VH.trim,Q(3.5,.62,0),R0);B.box(.05,.34,1.1,VH.trim,Q(3.5,1.0,0),R0);B.box(.3,.25,W+.05,VH.trim,Q(-3.18,.58,0),R0);B.box(.5,.08,W-.2,VH.trim,Q(-3.4,.5,0),R0);
  B.box(.4,.1,1.6,VH.trim,Q(1.72,2.64,0),R0);B.box(.34,.18,.62,lr,Q(1.72,2.78,-.42),R0);B.box(.34,.18,.62,lb,Q(1.72,2.78,.42),R0);B.box(1.1,.35,.9,LM(0xe8eaec),Q(-1.6,3.27,0),R0);
  return [glow(P,Q(1.72,2.8,-.42),0xff3030,1.6,.7),glow(P,Q(1.72,2.8,.42),0x3070ff,1.6,.7)];};
 const beacons=ambulance(-18,19,-PI/2).concat(ambulance(-46,33,.25));
 const CC=[0xf4f4f4,0x2a4a8a,0x9aa0aa,0xe8533a,0x6a7a8a,0xd8d8d0,0x3a6a5a,0xf2b84a,0x8a2a3a].map(c=>GL(c,.22,.25));
 for(const row of[30,42])for(let x=11.6;x<54;x+=3.2)if(rnd()<.72){const ci=Math.floor(R(0,9)),ry=PI/2+(rnd()<.5?0:PI);(rnd()<.5?sedan:hatch)(x,row,ry,CC[ci]);}
 for(let x=-56;x<-36;x+=3.2)if(rnd()<.5&&x<-50)sedan(x,30,PI/2,CC[Math.floor(R(0,9))]);
 // other hospital blocks: warm cream with terracotta spandrels + teal glass
 const facT=ctex(256,512,(x,w,h)=>{x.fillStyle='#f2e6d2';x.fillRect(0,0,w,h);speck(x,w,h,600,['#e8d8c0','#fbf2e2'],1,4,.3,.6);for(let r=0;r<8;r++){x.fillStyle='#d8805a';x.fillRect(0,r*64+50,w,12);for(let c=0;c<4;c++){const g=x.createLinearGradient(0,r*64,0,r*64+44);g.addColorStop(0,'#bfe0e8');g.addColorStop(1,'#4a8a9a');x.fillStyle=g;x.fillRect(c*64+8,r*64+8,48,40);x.fillStyle='#f2e6d2';x.fillRect(c*64+31,r*64+8,2,40);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(c*64+10,r*64+10,10,30);}}},[1,1]);
 const facM=LM(0xffffff,{map:facT});const tb=(x,z,w,d,h)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,dm=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*dm[f][0]/12,uv.getY(i)*dm[f][1]/28);}B.a(g,facM,[x,h/2,z]);B.box(w+.4,.6,d+.4,teal,[x,h+.3,z]);B.box(w*.3,2.4,d*.3,LM(0xe8e2d8,{map:TX.stone}),[x,h+1.2,z]);};
 tb(0,-40,56,16,26);tb(-46,-24,18,30,18);tb(48,-30,20,26,34);tb(70,20,24,20,22);tb(-72,28,26,18,16);
 B.box(14,.3,14,LM(0x9aa4aa),[48,34.4,-30]);B.cyl(5,5,.05,LM(0x5a646a),[48,34.6,-30],null,32);B.tor(4.2,.12,LM(0xf2c230),[48,34.65,-30],[PI/2,0,0]);
 // ward roof: gravel, skylights, AC units, parapet
 const skyM=new THREE.MeshStandardMaterial({color:0xa8d0e8,roughness:.1,metalness:.2,envMap:ENV});B.box(36.3,.1,26.4,LM(0x9a9ea2,{map:rep(TX.ballast,12,9)}),[12.15,H+.26,RZ]);for(let x=0;x<=24;x+=8)B.box(3,.5,1.6,skyM,[x,H+.5,-6]);
 {const ac=LM(0xd4d8dc),fan=LM(0x30363c),duct=GL(0xc0c6cc,.35,.7);
  for(const[x,z]of[[9,-1.5],[15,-1.5],[9,-9.5],[15,-9.5]]){B.box(3,1.1,2.2,ac,[x,H+.86,z]);for(const a of[-.75,.75]){B.cyl(.62,.62,.04,fan,[x+a,H+1.43,z],null,20);B.box(.08,.03,1.1,ac,[x+a,H+1.46,z],[0,a*2,0]);}B.box(3.1,.12,2.3,teal,[x,H+.36,z]);}
  B.box(.8,.8,9,duct,[12,H+.7,-5.5]);for(const z of[-10.5,-.5])B.cyl(.35,.35,1.4,duct,[12,H+1.1,z]);
  B.box(36.8,.7,.25,teal,[12.15,H+.5,12.25]);B.box(36.8,.7,.25,teal,[12.15,H+.5,-14.25]);B.box(.25,.7,26.4,teal,[30.25,H+.5,RZ]);}
 // exterior wall dressing: brick plinth band, coral stripe
 for(const z of[12.32,-14.32])B.box(60.6,.6,.08,MAT.brick,[0,.3,z]);B.box(.08,.6,26.6,MAT.brick,[30.32,.3,RZ]);B.box(.08,.6,26.6,MAT.brick,[-30.32,.3,RZ]);
 B.box(36.6,.25,.06,coral,[12.15,3.2,12.33]);
 // courtyard garden behind the ward + trees everywhere
 const lt=[];for(let i=0;i<16;i++)lt.push([-4+i*2.4,0,-24+R(-1,1),R(.8,1.1),R(0,6),[0x5a8a4a,0x6a9a52,0x4a7a42][i%3]]);
 for(let i=0;i<200;i++){const x=R(-260,260),z=R(-200,200);if(Math.abs(x)<85&&z>-50&&z<60)continue;lt.push([x,0,z,R(1,1.6),R(0,6),[0x5a8a4a,0x6a9a52,0x4a7a42,0x8a9a4a,0xb89a4a][Math.floor(R(0,5))]]);}
 for(let x=-80;x<=80;x+=9)lt.push([x+R(-1,1),0,R(56,58),R(1,1.4),R(0,6),[0x5a8a4a,0x7a9a4a][Math.floor(R(0,2))]]);for(const x of[-3,10,22,29])lt.push([x,0,17.5,.75,R(0,6),0x5a9a4a]);for(const z of[26,38])for(const x of[-34,8,57])lt.push([x,0,z,.8,R(0,6),0x6a9a52]);
 trees(P,lt);
 grass(P,4000,[-34,34,-34,-16.5],()=>0,()=>[0x86a862,0x76985a][Math.floor(R(0,2))]);
 for(let i=0;i<4;i++){B.box(2.4,.08,.6,honey,[-2+i*9,.45,-27]);for(const a of[-1,1])B.box(.08,.45,.5,dark,[-2+i*9+a,.22,-27]);}
 const road=new THREE.Mesh(new THREE.PlaneGeometry(800,10).rotateX(-PI/2),LM(0x55585c,{map:rep(asT,160,2)}));road.position.set(0,.02,62);road.receiveShadow=true;P.add(road);for(let x=-390;x<400;x+=8)B.box(4,.012,.18,wl,[x,.03,62]);
 B.done(P,INK1,[lightM,lfrM,skyM,scrM,curtM,curt2,battM,chevM,starM,VH.gl,lr,lb,VH.hl,VH.tl]);
 const gg=GB.done(P,null);gg.traverse(o=>{o.castShadow=false;o.receiveShadow=false;});
 const brd=birds(P,6,[0,0,20],60,24,0x3a3a3a,1.2);
 S.tick=t=>{ecgT.offset.x=-t*.25;const on=fr(t*1.6)<.5;beacons.forEach((b,i)=>b.material.opacity=((i%2)?!on:on)?.85:.08);lampG.forEach((g,i)=>g.material.opacity=.28+.04*Math.sin(t*2+i));brd(t);};
 S.spots={bedside:[4.8,0,-11.6],bed:[4,.8,-13],nurses:[12,0,-2.6],corridor:[10,0,6],reception:[-18,0,-9],waiting:[-25.8,0,-2],lobbyDoor:[-18,0,10.5],ambulanceBay:[-14,0,17],ambulanceRear:[-18,0,15.2],planter:[-18,0,2.6],cafe:[-9.2,0,-9.6]};
 S.cams={
  wardWide:[[28.4,1.15,-3.2],[27.2,1.15,-3.8],[6,2.5,-8.5],[4.5,2.5,-9],46,10],
  bedside:[[6.2,1.25,-9.4],[5.8,1.3,-9.9],[3.8,1.3,-13.4],[3.4,1.25,-13.4],44,16],
  monitorPush:[[10.3,1.55,-11.2],[10.3,1.58,-12.6],[10.35,1.6,-13.63],[10.35,1.6,-13.63],42,18],
  corridor:[[-3.5,.95,5.1],[2.5,1.0,5.1],[30,2.2,6.7],[30,2.2,6.7],44,12],
  atrium:[[-13.2,1.1,8.5],[-14.2,1.4,7.6],[-19.5,1.9,-10],[-20.5,2.2,-10],50,12],
  waiting:[[-23.4,.95,4.2],[-23.8,1,2.8],[-28.6,.85,-3.5],[-28.6,.9,-4.8],46,14],
  lookOut:[[-19.6,1.6,4.4],[-19.4,1.6,8.4],[-17.6,1.7,19],[-17.8,1.8,19],46,12],
  ambulanceBay:[[-10.5,1.1,27.5],[-12.6,1.3,27.8],[-17.2,1.6,18.5],[-18,1.8,18],46,12],
  highWide:[[18,17,46],[8,14,42],[-14,2,8],[-15,2,6],46,8]};
 S.orbit={c:[-21,1.5,-1],r:5.5,h:.5};
});
