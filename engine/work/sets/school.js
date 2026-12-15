// ===== SCHOOL: crisp autumn morning. Red-brick school with a real classroom behind a big window wall, yard, bus, maples, falling leaves.
defSet('school',{title:'School',desc:'Crisp autumn morning at a red-brick school: enterable classroom behind a big window wall, asphalt yard with court, yellow bus, flagpole, orange maples, falling leaves.',
 pal:['#b5432f brick red','#2f5d45 chalkboard green','#f6b80f school-bus yellow','#7cc4f2 sky blue','#e8741e maple orange'],
 mood:{sun:0xffe2b0,si:2.9,sd:[.55,.36,.76],h:1.45,hc:0xd4e8ff,hg:0x9a7a4a,fog:0xe2ecf0,fn:80,ff:520,tint:[1.03,1,.96],css:'saturate(1.3) contrast(1.08) brightness(1.03)',warm:'rgba(255,150,60,.10)',rays:.7},
 sky:{top:0x2a78e0,mid:0x8cc6f4,hor:0xf4eedc,sun:[.55,.36,.76],sunC:0xfff0c8,glow:.8,cl:{cover:.32,cover2:.3,speed:1.1,scale:1.2,shade:0xb8c6dc},
  ranges:[{c:0xa4b4c8,h:42,r:640,rough:.7},{c:0x9aa88c,h:26,r:600,rough:.9}]},
 weather:'leaves',wx:{n:650,c:0xe4782a,s:.15}},(S,P)=>{
 const B=new Bld();
 const chT0=()=>ctex(64,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#f4f4f0';x.lineWidth=3;x.beginPath();x.moveTo(0,0);x.lineTo(64,64);x.moveTo(64,0);x.lineTo(0,64);x.stroke();},[1,1]);
 // ---------- textures + materials ----------
 const uvb=(g,sx,sy)=>{const uv=g.attributes.uv,p=g.parameters,dm=[[p.depth,p.height],[p.depth,p.height],[p.width,p.depth],[p.width,p.depth],[p.width,p.height],[p.width,p.height]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*dm[f][0]/sx,uv.getY(i)*dm[f][1]/sy);}return g;};
 const wbox=(w,h,d,m,p,r,sx=2.6,sy=1.6)=>B.a(uvb(new THREE.BoxGeometry(w,h,d),sx,sy),m,p,r);
 const brickT=ctex(512,512,(x,w,h)=>{x.fillStyle='#d8c8b0';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let q=-1;q<9;q++){const v=R(.8,1.1),t=R(0,1);x.fillStyle=t<.1?`rgb(${140*v},${60*v},${45*v})`:`rgb(${190*v},${78*v},${56*v})`;x.fillRect(q*64+(r%2)*32+2,r*32+2,60,28);}speck(x,w,h,500,['#6a2a1a','#f0d0b0'],1,3,.1,.3);},[1,1]);
 const brick=LM(0xffffff,{map:brickT}),cream=LM(0xf2e8d4,{map:TX.stone}),slate=LM(0xffffff,{map:rep(TX.tiles,.4,.4)}),white=LM(0xf8f6f0),wood=LM(0xd8a868,{map:TX.wood}),iron=GL(0x2a3a34,.4,.5);
 const winT=ctex(128,192,(x,w,h)=>{x.fillStyle='#f6f2ea';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfe6f8');g.addColorStop(.5,'#6a96bc');g.addColorStop(1,'#3a5470');x.fillStyle=g;x.fillRect(10,10,108,172);x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(10,60);x.lineTo(60,10);x.lineTo(80,10);x.lineTo(10,90);x.fill();x.fillStyle='#f6f2ea';x.fillRect(60,8,8,176);x.fillRect(8,66,112,7);x.fillRect(8,124,112,7);});
 const winM=LM(0xffffff,{map:winT});
 // ---------- ground: autumn grass, yard asphalt with court paint, road ----------
 const hgt=(x,z)=>{const r=Math.max(Math.abs(x)-75,0)+Math.max(-z-55,0)+Math.max(z-110,0);return Math.min(r*.18,30)+nz(x,z,1.2)*1.4*cl(r/30);};
 terra(P,{w:900,d:900,cx:0,cz:20,sx:200,sz:200,h:(x,z)=>hgt(x,z)-.02,col:(x,z,y)=>{const n=nz(x*3,z*3),m=nz(x*.9+50,z*.9);return y>5&&m>.35?0xb08a44:y>5&&m<-.4?0x6e8a40:n>.6?0xa8a04c:n<-.5?0x7c9444:0x92a04a;},tex:TX.grass,rep:160});
 const yardT=ctex(2048,1024,(x,w,h)=>{x.fillStyle='#6a6866';x.fillRect(0,0,w,h);speck(x,w,h,5000,['#7a7874','#55524f','#86837e'],1,5,.25,.6);const s=w/90;
  x.strokeStyle='#30323a';x.lineWidth=2;for(let i=0;i<14;i++){x.beginPath();let a=R(0,w),b=R(0,h);x.moveTo(a,b);for(let k=0;k<6;k++){a+=R(-40,40);b+=R(-40,40);x.lineTo(a,b);}x.stroke();}
  const X=v=>(v+45)*s,Z=v=>(v+9)*s;x.strokeStyle='rgba(245,245,240,.9)';x.lineWidth=5;x.strokeRect(X(-36),Z(-3),15*s,26*s);x.beginPath();x.moveTo(X(-36),Z(10));x.lineTo(X(-21),Z(10));x.stroke();
  x.beginPath();x.arc(X(-28.5),Z(10),1.8*s,0,7);x.stroke();for(const e of[-3,23]){const d=e<0?1:-1;x.strokeRect(X(-30.5),Z(e)+(d<0?-5.8*s:0),4*s,5.8*s);x.beginPath();x.arc(X(-28.5),Z(e+d*5.8),1.8*s,0,7);x.stroke();x.beginPath();x.arc(X(-28.5),Z(e+d*1.2),6.75*s,d>0?0:PI,d>0?PI:2*PI);x.stroke();}
  const cols=['#f2c230','#e8562a','#2ab0d0','#7ac84a','#d04a9a'];for(let i=0;i<8;i++){x.fillStyle=cols[i%5];x.globalAlpha=.85;x.strokeStyle=cols[i%5];x.lineWidth=4;x.strokeRect(X(-14)+(i%2)*1.1*s,Z(2)+Math.floor(i/2)*1.1*s+(i>5?0:0),1*s,1*s);}x.globalAlpha=1;
  for(let i=0;i<4;i++){x.fillStyle=cols[i];x.globalAlpha=.75;x.fillRect(X(-13)+(i%2)*3*s,Z(10)+Math.floor(i/2)*3*s,3*s-6,3*s-6);}x.globalAlpha=1;
  x.strokeStyle='#f2c230';x.lineWidth=6;x.beginPath();x.arc(X(8),Z(12),4*s,0,7);x.stroke();for(let i=0;i<12;i++){const a=i/12*2*PI;x.fillStyle=cols[i%5];x.beginPath();x.arc(X(8)+Math.cos(a)*4*s,Z(12)+Math.sin(a)*4*s,.4*s,0,7);x.fill();}
  x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<10;i++)x.fillRect(X(-6)+i*1.2*s,Z(22),.6*s,2*s);x.globalAlpha=.8;for(let i=0;i<4;i++){x.fillStyle=cols[i];x.fillRect(X(14)+(i%2)*2.4*s,Z(1)+Math.floor(i/2)*2.4*s,2.3*s,2.3*s);}for(let i=0;i<22;i++){x.fillStyle=cols[i%5];x.fillRect(X(3+i*.55),Z(20.5-Math.sin(i*.6)*1.6),.5*s,.5*s);}x.globalAlpha=1;
  for(let i=0;i<40;i++){x.fillStyle=`rgba(${R(20,50)|0},${R(20,50)|0},${R(25,55)|0},${R(.2,.45)})`;x.beginPath();x.ellipse(R(0,w),R(0,h),R(20,90),R(15,60),R(0,3),0,7);x.fill();}
  x.strokeStyle='#f2c230';x.lineWidth=5;for(let i=0;i<8;i++){const yy=Z(14)+i*1.05*s;x.strokeRect(X(16),yy,1*s,1*s);if(i%3==1)x.strokeRect(X(17),yy,1*s,1*s);}
  x.lineCap='round';const ch=['rgba(255,150,200,.8)','rgba(150,230,255,.8)','rgba(255,240,140,.85)','rgba(170,255,150,.8)','rgba(255,190,120,.85)'];
  for(let k=0;k<5;k++){x.strokeStyle=ch[k];x.lineWidth=7;x.beginPath();x.arc(X(-4),Z(17),(2.4-k*.35)*s,PI,2*PI);x.stroke();}
  for(let k=0;k<14;k++){const cx=X(R(-18,40)),cy=Z(R(0,25));x.strokeStyle=ch[k%5];x.lineWidth=5;if(k%3==0){x.beginPath();x.arc(cx,cy,R(.4,.9)*s,0,7);x.stroke();for(let i=0;i<8;i++){const a=i/8*2*PI;x.beginPath();x.moveTo(cx+Math.cos(a)*1.1*s,cy+Math.sin(a)*1.1*s);x.lineTo(cx+Math.cos(a)*1.5*s,cy+Math.sin(a)*1.5*s);x.stroke();}}
   else if(k%3==1){for(let i=0;i<5;i++){const a=i/5*2*PI;x.beginPath();x.arc(cx+Math.cos(a)*.35*s,cy+Math.sin(a)*.35*s,.25*s,0,7);x.stroke();}x.beginPath();x.moveTo(cx,cy+.5*s);x.lineTo(cx,cy+1.6*s);x.stroke();}
   else{x.beginPath();x.moveTo(cx,cy);for(let i=0;i<8;i++)x.lineTo(cx+i*.4*s,cy+Math.sin(i*1.3)*.4*s);x.stroke();}}});
 const yard=new THREE.Mesh(new THREE.PlaneGeometry(90,37).rotateX(-PI/2),LM(0xffffff,{map:yardT}));yard.position.set(0,.03,9.5);yard.receiveShadow=true;P.add(yard);
 const roadT=ctex(512,128,(x,w,h)=>{x.fillStyle='#3e4046';x.fillRect(0,0,w,h);speck(x,w,h,900,['#55575c','#2c2e32'],1,3,.2,.6);x.fillStyle='#f2c230';x.fillRect(0,61,w,3);x.fillRect(0,66,w,3);x.fillStyle='#eeeeea';x.fillRect(0,6,w,3);x.fillRect(0,119,w,3);},[1,1]);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(600,8).rotateX(-PI/2),LM(0xffffff,{map:rep(roadT,75,1)}));road.position.set(0,.04,36);road.receiveShadow=true;P.add(road);
 const pave=LM(0xffffff,{map:rep(TXS.pave,150,2)}),curb=LM(0xc8c4bc);for(const z of[30.5,41.5]){wbox(600,.16,3,pave,[0,.08,z]);wbox(600,.2,.25,curb,[0,.1,z+(z<36?1.5:-1.5)]);}
 wbox(4,.1,36,LM(0xffffff,{map:rep(TXS.pave,2,18)}),[0,.05,11],null,4,36);for(const x of[-1.5,-.5,.5,1.5])B.box(.6,.01,6.8,white,[x,.045,36]);
 // mulch under the playground
 const mulchT=ctex(512,512,(x,w,h)=>{x.fillStyle='#a8743e';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=R(.7,1.25);x.fillStyle=`rgb(${(170*v)|0},${(108*v)|0},${(58*v)|0})`;x.save();x.translate(R(0,w),R(0,h));x.rotate(R(0,6.3));x.fillRect(-R(3,8),-R(1,2.5),R(6,16),R(2,5));x.restore();}speck(x,w,h,400,['#6a4424','#e0b070'],1,3,.3,.7);},[1,1]);
 wbox(22,.08,18,LM(0xffffff,{map:mulchT}),[29,.06,13],null,3,3);for(const[a,b,w,d]of[[29,4,22.4,.3],[29,22,22.4,.3],[18,13,.3,18],[40,13,.3,18]])wbox(w,.22,d,LM(0xc8884a,{map:TX.wood}),[a,.11,b]);
 scat(P,new THREE.BoxGeometry(.1,.025,.04),LM(0xffffff),4200,()=>[R(18.3,39.7),.11,R(4.3,21.7),R(.7,1.5),R(0,6.3),[0x8a5a30,0xb07a44,0x6a4424,0xc8904e][Math.floor(R(0,4))]],0);
 // ---------- school building ----------
 const wing=(x,z,w,d,h,y0=0,o={})=>{wbox(w,h,d,brick,[x,y0+h/2,z]);wbox(w+.3,.5,d+.3,cream,[x,y0+.25,z]);wbox(w+.4,.45,d+.4,cream,[x,y0+h-.2,z]);
  const fl=o.floors||Math.round(h/4),n=Math.floor(w/3.2);for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const a=x-w/2+(i+.5)*w/n,yy=y0+f*4+2.1;if(o.skip&&o.skip(a,f))continue;for(const sd of(o.back?[1,-1]:[1])){const zz=z+sd*(d/2+.04);
   B.box(1.7,2.3,.08,winM,[a,yy,zz]);B.box(2,.18,.25,cream,[a,yy-1.24,zz+sd*.06]);B.box(2,.3,.2,cream,[a,yy+1.3,zz+sd*.05]);}}
  for(const sx of[-1,1])if(!o.noSide)for(let f=0;f<fl;f++)B.box(.08,2.3,1.7,winM,[x+sx*(w/2+.04),y0+f*4+2.1,z]);
  // hip roof
  const rh=o.rh||3.2,sh=new THREE.Shape([new THREE.Vector2(-d/2-.5,0),new THREE.Vector2(0,rh),new THREE.Vector2(d/2+.5,0)]);const g=new THREE.ExtrudeGeometry(sh,{depth:w+.6,bevelEnabled:false});g.translate(0,0,-(w+.6)/2);g.rotateY(PI/2);B.a(g,slate,[x,y0+h,z]);};
 const SZ=-15,SD=12;
 wing(-21,SZ,26,SD,8,0,{back:1});
 wing(32,SZ,16,SD,8,0,{back:1});
 // centre entrance block with portico, steps, cupola and clock
 wbox(14,10,15,brick,[0,5,SZ]);wbox(14.4,.5,15.4,cream,[0,.25,SZ]);wbox(14.6,.6,15.6,cream,[0,9.8,SZ]);
 for(let i=0;i<4;i++)wbox(10-i*.6,.22,1.2,cream,[0,.11+i*.22,-6.3+i*.55*-1+1.6]);
 for(const a of[-4.2,-1.6,1.6,4.2]){B.cyl(.32,.36,6.2,white,[a,3.6,-6.2]);B.box(.8,.3,.8,cream,[a,6.8,-6.2]);B.box(.8,.4,.8,cream,[a,.6,-6.2]);}
 wbox(10.6,.7,2.6,cream,[0,7.2,-7]);{const sh=new THREE.Shape([new THREE.Vector2(-5.6,0),new THREE.Vector2(0,2.2),new THREE.Vector2(5.6,0)]);B.a(new THREE.ExtrudeGeometry(sh,{depth:2.8,bevelEnabled:false}),cream,[0,7.55,-8.2]);B.a(new THREE.ExtrudeGeometry(sh,{depth:2.9,bevelEnabled:false}),slate,[0,7.62,-8.3],null,[1.04,1.04,1]);}
 B.box(3.2,3.6,.12,GL(0x7a2a22,.35),[0,1.85+.8,-7.47]);B.box(.05,3.6,.14,LM(0x2a1a14),[0,2.65,-7.45]);B.box(3.2,1,.13,winM,[0,4.6,-7.47]);for(const a of[-1,1])B.box(.12,.12,.12,GL(0xd8b040,.2,.8),[a*.3,2.6,-7.38]);
 for(const a of[-5.5,5.5])for(const f of[0,1])B.box(1.7,2.3,.08,winM,[a,f*4+2.4,-7.47]);
 const clockT=ctex(256,256,(x,w,h)=>{x.fillStyle='#f6f0e0';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.strokeStyle='#2a2a2a';x.lineWidth=10;x.stroke();for(let i=0;i<12;i++){const a=i/12*2*PI;x.lineWidth=i%3?5:10;x.beginPath();x.moveTo(128+Math.sin(a)*95,128-Math.cos(a)*95);x.lineTo(128+Math.sin(a)*112,128-Math.cos(a)*112);x.stroke();}
  x.lineWidth=9;x.beginPath();x.moveTo(128,128);x.lineTo(128+60*Math.sin(-.9),128-60*Math.cos(-.9));x.stroke();x.lineWidth=6;x.beginPath();x.moveTo(128,128);x.lineTo(128,40);x.stroke();});
 const clockM=new THREE.MeshLambertMaterial({map:clockT,transparent:true,alphaTest:.5});
 wbox(4,3.6,4,cream,[0,11.8,SZ+1]);for(const r of[0,PI/2,PI,-PI/2])B.a(new THREE.CircleGeometry(1.3,32),clockM,[Math.sin(r)*2.02,11.9,SZ+1+Math.cos(r)*2.02],[0,r,0]);
 B.cyl(1.7,1.7,2.6,white,[0,14.9,SZ+1],null,8);for(let i=0;i<8;i++){const a=i/8*2*PI+PI/8;B.box(.5,1.6,.1,LM(0x3a4a5a),[Math.sin(a)*1.68,15,SZ+1+Math.cos(a)*1.68],[0,a,0]);}
 B.cyl(0,2.2,2.6,GL(0x5aa58a,.4,.3),[0,17.5,SZ+1],null,8);B.cyl(.05,.05,2.4,GL(0xd8b040,.2,.8),[0,19.8,SZ+1]);B.sph(.18,GL(0xd8b040,.2,.8),[0,21,SZ+1]);
 // ---------- the classroom (ground floor, east of the entrance): real room with a window wall ----------
 const CX=16,CW=16;
 const rm=room(P,{w:CW,d:SD,h:3.8,x:CX,z:SZ,t:.25,floor:LM(0xe8c89a,{map:rep(TXS.plank,4,3)}),wall:brick,ceil:LM(0xffffff,{map:ctex(256,256,(x,w,h)=>{x.fillStyle='#efe9dc';x.fillRect(0,0,w,h);speck(x,w,h,900,['#d8d0c0','#f8f4ea'],1,2,.3,.6);x.strokeStyle='#c8c0b0';x.lineWidth=4;x.strokeRect(0,0,w,h);x.strokeRect(0,0,w/2,h/2);x.strokeRect(w/2,h/2,w/2,h/2);},[8,6])}),frame:white,
  win:[['s',-5.6,2.15,3.6,2.7],['s',-1.6,2.15,3.6,2.7],['s',2.4,2.15,3.6,2.7]],door:['s',6.3,1.3,2.4]});rm.done(P,INK1,[]);
 wing(CX,SZ,CW+.5,SD+.5,4.1,3.85,{floors:1,back:1,noSide:1});
 B.box(.06,2.4,1.3,GL(0x2f6a8a,.35),[CX+6.98,1.2,-8.1]);B.box(.07,.8,.9,winM,[CX+6.98,1.7,-8.1]);
 const paint=LM(0xf1e6c8),wain=LM(0x6a9a8a);
 B.box(CW,3.8,.05,paint,[CX,1.9,SZ-SD/2+.03]);B.box(.05,3.8,SD,paint,[CX-CW/2+.03,1.9,SZ]);B.box(.05,3.8,SD,paint,[CX+CW/2-.03,1.9,SZ]);
 B.box(CW,1,.06,wain,[CX,.5,SZ-SD/2+.05]);B.box(.06,1,SD,wain,[CX-CW/2+.05,.5,SZ]);B.box(.06,1,SD,wain,[CX+CW/2-.05,.5,SZ]);
 // chalkboard (doodles, no words)
 const chalkT=ctex(1024,256,(x,w,h)=>{x.fillStyle='#2f5d45';x.fillRect(0,0,w,h);speck(x,w,h,400,['rgba(255,255,255,.08)','rgba(0,0,0,.15)'],4,30,.2,.6);x.strokeStyle='rgba(245,245,235,.85)';x.lineWidth=4;x.lineCap='round';
  x.beginPath();x.arc(120,90,38,0,7);x.stroke();for(let i=0;i<10;i++){const a=i/10*2*PI;x.beginPath();x.moveTo(120+Math.cos(a)*48,90+Math.sin(a)*48);x.lineTo(120+Math.cos(a)*66,90+Math.sin(a)*66);x.stroke();}
  x.beginPath();x.moveTo(230,200);x.lineTo(300,80);x.lineTo(370,200);x.closePath();x.stroke();x.beginPath();x.rect(410,100,90,90);x.stroke();x.beginPath();x.moveTo(410,100);x.lineTo(450,70);x.lineTo(540,70);x.lineTo(500,100);x.stroke();
  for(let k=0;k<3;k++){x.beginPath();for(let i=0;i<=160;i+=4)x.lineTo(580+i,70+k*45+Math.sin(i*.08+k)*12);x.stroke();}
  x.strokeStyle='rgba(255,230,120,.85)';for(let i=0;i<4;i++){x.beginPath();x.moveTo(790+i*18,70);x.lineTo(790+i*18,130);x.stroke();}x.beginPath();x.moveTo(780,120);x.lineTo(860,80);x.stroke();
  x.strokeStyle='rgba(255,170,200,.85)';x.beginPath();x.moveTo(900,180);x.lineTo(960,180);x.moveTo(930,150);x.lineTo(930,210);x.stroke();x.beginPath();x.moveTo(880,100);x.lineTo(1000,100);x.moveTo(880,115);x.lineTo(1000,115);x.stroke();
  x.strokeStyle='rgba(160,220,255,.8)';x.beginPath();x.moveTo(60,210);x.bezierCurveTo(200,150,350,250,520,200);x.stroke();});
 B.box(.08,1.5,6.4,LM(0xffffff,{map:chalkT}),[CX-CW/2+.1,2.05,SZ]);for(const y of[1.27,2.83])B.box(.12,.1,6.6,wood,[CX-CW/2+.12,y,SZ]);for(const z of[-3.25,3.25])B.box(.12,1.66,.1,wood,[CX-CW/2+.12,2.05,SZ+z]);B.box(.2,.05,6.4,wood,[CX-CW/2+.18,1.25,SZ]);
 for(let i=0;i<5;i++)B.box(.06,.04,.04,white,[CX-CW/2+.2,1.29,SZ-2+i*.7]);
 // desks + chairs (students face the board, west)
 const plast=[0xe8741e,0x2ab0a0,0xf2c230,0xd84a3a,0x4a7ad8].map(c=>GL(c,.35,.05)),leg=GL(0x8a8e96,.3,.7),deskT=LM(0xe8d0a0,{map:rep(TX.wood,.5,.5)});
 for(let r=0;r<4;r++)for(let c=0;c<4;c++){const x=CX-3.6+r*2.4,z=SZ-3.9+c*2.6;B.box(.75,.05,1.1,deskT,[x,.76,z]);for(const a of[-.3,.3])for(const b of[-.48,.48])B.box(.04,.74,.04,leg,[x+a,.37,z+b]);B.box(.5,.2,.9,LM(0x6a6e78),[x+.05,.6,z]);
  const pm=plast[(r+c)%5];B.box(.45,.05,.45,pm,[x+.75,.46,z]);B.box(.05,.45,.45,pm,[x+.98,.75,z]);for(const a of[-.18,.18])for(const b of[-.18,.18])B.box(.03,.44,.03,leg,[x+.75+a,.22,z+b]);
  if((r*4+c)%3===0){B.box(.22,.03,.3,[white,LM(0xf2c230),LM(0x4a9ad8)][c%3],[x-.1,.8,z-.2],[0,.3,0]);B.cyl(.025,.025,.18,LM(0xe8741e),[x+.1,.79,z+.2],[0,0,PI/2],6);}}
 // teacher desk, globe, apple, books
 const tx=CX-5.6,tz=SZ+2.8;B.box(1.0,.08,2,LM(0xa86a3a,{map:TX.wood}),[tx,.8,tz]);B.box(.9,.74,.06,LM(0x8a5a32,{map:TX.wood}),[tx,.4,tz-.95]);B.box(.9,.74,.06,LM(0x8a5a32,{map:TX.wood}),[tx,.4,tz+.95]);B.box(.06,.6,1.9,LM(0x8a5a32,{map:TX.wood}),[tx+.45,.45,tz]);
 const globeT=ctex(256,128,(x,w,h)=>{x.fillStyle='#3a8ad8';x.fillRect(0,0,w,h);x.fillStyle='#6ac24a';for(let i=0;i<9;i++){x.beginPath();x.ellipse(R(0,w),R(20,h-20),R(10,34),R(8,26),R(0,3),0,7);x.fill();}x.fillStyle='#f4f4f4';x.fillRect(0,0,w,8);x.fillRect(0,h-8,w,8);});
 B.cyl(.12,.16,.06,GL(0x3a2a1a,.3,.5),[tx,.87,tz-.5]);B.cyl(.015,.015,.3,GL(0xd8b040,.2,.8),[tx,1,tz-.5]);B.a(new THREE.SphereGeometry(.22,24,16),LM(0xffffff,{map:globeT}),[tx,1.15,tz-.5],[.4,1,0]);B.tor(.25,.012,GL(0xd8b040,.2,.8),[tx,1.15,tz-.5],[0,PI/2,.4]);
 B.sph(.07,GL(0xd8283a,.25),[tx,.91,tz+.3]);B.box(.02,.04,.01,LM(0x5a3a1a),[tx,.99,tz+.3]);for(let i=0;i<4;i++)B.box(.25,.06,.32,[LM(0xd84a3a),LM(0x2a6ad8),LM(0xf2c230),LM(0x2ab0a0)][i],[tx,.87+i*.06,tz+.7],[0,i*.2,0]);
 B.box(.5,.05,.5,plast[1],[tx+.8,.5,tz]);B.box(.05,.55,.5,plast[1],[tx+1.05,.8,tz]);
 // lockers along the back wall
 const lockT=ctex(64,256,(x,w,h)=>{x.fillStyle='#2a8aa8';x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,3,h);for(let i=0;i<6;i++)x.fillRect(14,20+i*8,36,3);for(let i=0;i<6;i++)x.fillRect(14,200+i*8,36,3);x.fillStyle='#c8ccd4';x.fillRect(46,110,8,30);});
 const lockM=[GL(0xffffff,.35,.3,{map:lockT}),GL(0xf2a83a,.35,.3,{map:lockT})];for(let i=0;i<14;i++)B.box(.6,1.9,.5,lockM[i>9?1:0],[CX-3.4+i*.62,.95,SZ-SD/2+.3]);B.box(8.8,.08,.55,LM(0x5a5e68),[CX+.6,1.94,SZ-SD/2+.3]);
 // posters (colour blocks), bulletin board, clock, bookshelf, ceiling lights, plants on the sill
 const postT=k=>ctex(128,160,(x,w,h)=>{const c=[['#f2c230','#e8562a','#2ab0d0'],['#7ac84a','#2a6ad8','#f4f0e0'],['#d04a9a','#f2c230','#3a3a7a'],['#e8741e','#f4f0e0','#2f5d45']][k];x.fillStyle=c[0];x.fillRect(0,0,w,h);x.fillStyle=c[1];x.beginPath();x.arc(w*.5,h*.38,34,0,7);x.fill();x.fillStyle=c[2];x.fillRect(12,h*.68,w-24,14);x.fillRect(12,h*.8,w*.6,10);x.strokeStyle='#fff';x.lineWidth=6;x.strokeRect(3,3,w-6,h-6);});
 for(let i=0;i<4;i++)B.box(.04,1.1,.85,LM(0xffffff,{map:postT(i)}),[CX+CW/2-.07,2.3,SZ-4+i*1.6]);for(let i=0;i<3;i++)B.box(.85,1.1,.04,LM(0xffffff,{map:postT((i+1)%4)}),[CX+5+i*1.05,2.7,SZ-SD/2+.07]);
 const corkT=ctex(256,128,(x,w,h)=>{x.fillStyle='#c8945a';x.fillRect(0,0,w,h);speck(x,w,h,600,['#a87440','#e0b078'],1,2,.3,.6);for(let i=0;i<9;i++){x.fillStyle=['#fff6a0','#ffffff','#a8e0ff','#ffc0d8','#c8f0a8'][i%5];x.save();x.translate(20+i*26,R(20,80));x.rotate(R(-.2,.2));x.fillRect(0,0,30,36);x.restore();x.fillStyle='#d8283a';x.beginPath();x.arc(35+i*26,R(22,30),3,0,7);x.fill();}});
 B.box(.05,1.2,2.6,LM(0xffffff,{map:corkT}),[CX+CW/2-.07,2.4,SZ+3.4]);B.a(new THREE.CircleGeometry(.32,28),clockM,[CX+CW/2-.09,3.2,SZ],[0,-PI/2,0]);
 B.box(.4,1.6,2,LM(0x9a6a3a,{map:TX.wood}),[CX+CW/2-.25,.8,SZ+4.6]);for(let s=0;s<3;s++)for(let i=0;i<9;i++)B.box(.25,R(.25,.38),.12,plast[(i+s)%5],[CX+CW/2-.3,.3+s*.55+.18,SZ+3.8+i*.18]);
 const lightM=new THREE.MeshBasicMaterial({color:new THREE.Color(1.04,1.03,.98)});for(let r=0;r<2;r++)for(let c=0;c<3;c++)B.box(2.4,.06,.5,lightM,[CX-4+c*4,3.75,SZ-2.5+r*5]);
 for(let i=0;i<5;i++){const x=CX-6.6+i*2.2;B.cyl(.12,.09,.18,LM(0xc8643a),[x,.9,-8.95]);const lm=LM(0x6ab04a,{map:TX.leaf});B.sph(.17,lm,[x,1.1,-8.95],[1,.85,1]);B.sph(.11,lm,[x+.1,1.22,-8.9]);B.sph(.05,LM(0xff6a8a),[x-.08,1.24,-8.85]);}
 B.box(CW-.2,.08,.35,cream,[CX,.78,-8.9]);
 const pl=new THREE.PointLight(0xfff0d8,9,13,1.6);pl.position.set(CX+1,2.3,SZ);P.add(pl);
 // paper leaves taped on the window glass + a garland
 
 // ---------- flagpole, bike rack, benches, picnic tables ----------
 B.cyl(.07,.1,12,GL(0xd8dce4,.2,.8),[4.5,6,-3]);B.sph(.15,GL(0xd8b040,.2,.8),[4.5,12.1,-3]);B.cyl(.5,.7,.4,cream,[4.5,.2,-3],null,12);
 const flagG=new THREE.PlaneGeometry(2.6,1.6,16,8),flag=new THREE.Mesh(flagG,new THREE.MeshLambertMaterial({color:0x2a6ad8,side:THREE.DoubleSide}));flag.position.set(4.5+1.35,11.1,-3);flag.castShadow=true;P.add(flag);const fp0=flagG.attributes.position.array.slice();
 for(let i=0;i<6;i++){const x=8.5+i*.7;B.box(.05,.7,.05,iron,[x,.35,-5.5]);}B.box(4,.05,.05,iron,[10.3,.05,-5.5]);
 for(const[x,c]of[[10,0xd84a3a],[11.4,0x2ab0a0],[12.8,0xf2c230]]){const m=GL(c,.3,.2);for(const a of[-.55,.55])B.a(new THREE.TorusGeometry(.33,.04,6,20),LM(0x1a1a1a),[x,.37,-5.5+a],[0,PI/2,0]);B.box(.05,.05,1.1,m,[x,.6,-5.5]);B.box(.05,.5,.05,m,[x,.55,-5.6]);B.box(.2,.05,.3,LM(0x2a2a2a),[x,.85,-5.7]);B.box(.5,.05,.05,iron,[x,.9,-5.05]);}
 const bench=(x,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry);B.box(1.8,.06,.45,wood,[x,.45,z],[0,ry,0]);B.box(1.8,.4,.06,wood,[x-s*.22,.72,z-c*.22],[0,ry,0]);for(const a of[-.75,.75])B.box(.06,.45,.45,iron,[x+c*a,.22,z-s*a],[0,ry,0]);};
 bench(-12,-6.6,0);bench(-16,-6.6,0);bench(24,-6.6,0);bench(-40,4,PI/2);bench(-40,14,PI/2);
 const ptab=(x,z)=>{B.box(2,.07,.8,wood,[x,.75,z]);for(const s of[-1,1])B.box(2,.06,.3,wood,[x,.45,z+s*.62]);for(const a of[-.8,.8])B.box(.08,.8,1.6,wood,[x+a,.38,z],[.0,0,0]);};ptab(-8,-1);ptab(-4,24);ptab(-14,23);ptab(14,23);
 const fl=[0xff5a7a,0xffd24a,0xffffff,0xc07aff,0xff8a3a];const plant=[];for(const sx of[-2.9,2.9])for(let z=1;z<26;z+=6){B.box(.8,.5,2.4,LM(0xb07a48,{map:TX.wood}),[sx,.25,z]);B.box(.7,.06,2.3,LM(0x4a3020),[sx,.48,z]);plant.push([sx,z]);}
 scat(P,flowerG,flowerM,500,i=>{const[x,z]=plant[i%plant.length];return[x+R(-.3,.3),.38,z+R(-1.1,1.1),R(1,1.6),0,fl[Math.floor(R(0,5))]];},0);
 scat(P,tuftG,tuftM,300,i=>{const[x,z]=plant[i%plant.length];return[x+R(-.33,.33),.46,z+R(-1.1,1.1),R(.8,1.3),R(0,6),0x7aa04a,R(.8,1.3)];},0);
 B.cyl(.05,.05,3.2,GL(0xc8ccd4,.3,.8),[-6,1.6,13]);B.sph(.14,GL(0xf2c230,.4),[-5.6,2.2,13.1]);B.cyl(.007,.007,1.2,white,[-5.8,2.75,13.05],[0,0,.35],4);
 B.box(.6,.9,.5,GL(0xb8bcc8,.3,.7),[-6,.45,-6.6]);B.cyl(.22,.18,.12,GL(0xd8dce4,.2,.9),[-6,.96,-6.6]);
 for(const[x,z,c]of[[-6,6,0xd84a3a],[9,3,0xf4f4f4],[20,20,0x2a6ad8],[-24,6,0xe8741e],[6,19,0xf2c230]])B.sph(.13,GL(c,.4),[x,.16,z]);
 {const bw=LM(0xc8884a,{map:TX.wood});for(const[a,b,w,d]of[[0,-1.9,4,.22],[0,1.9,4,.22],[-1.9,0,.22,4],[1.9,0,.22,4]])B.box(w,.34,d,bw,[36+a,.17,6+b]);for(const a of[-1.6,1.6])for(const b of[-1.6,1.6]){B.box(.62,.06,.62,bw,[36+a,.37,6+b],[0,PI/4,0]);}
  const sg=new THREE.PlaneGeometry(3.6,3.6,18,18).rotateX(-PI/2),sp=sg.attributes.position;for(let i=0;i<sp.count;i++){const x=sp.getX(i),z=sp.getZ(i);sp.setY(i,.2+.07*Math.sin(x*2.3+1)*Math.sin(z*1.9)+.05*Math.sin(x*5.1+z*4.3)+.16*Math.exp(-((x+.6)**2+(z-.7)**2)/.5));}sg.computeVertexNormals();B.a(sg,LM(0xf0d8a0,{map:rep(TX.ballast,2,2)}),[36,0,6]);
  B.cyl(.32,.38,.32,LM(0xe8cc90),[35.6,.42,6.7],null,10);B.cyl(0,.22,.32,LM(0xe8cc90),[35.6,.74,6.7],null,8);for(const a of[0,1.6,3.2,4.8])B.cyl(0,.1,.2,LM(0xe8cc90),[35.6+Math.cos(a)*.3,.6,6.7+Math.sin(a)*.3],null,6);B.box(.08,.02,.4,GL(0x2a6ad8,.4),[36.6,.32,5.2],[0,.5,0]);}B.cyl(.3,.24,.3,GL(0xd84a3a,.4),[35.2,.4,5.2],null,10);B.box(.4,.2,.25,GL(0x2ab0a0,.4),[36.8,.36,6.9]);
 // ---------- basketball hoops ----------
 const hoop=(z,d)=>{const x=-28.5;B.cyl(.12,.12,3.6,GL(0x3a4a6a,.35,.5),[x,1.8,z-d*1.2]);B.box(.15,.15,1.25,GL(0x3a4a6a,.35,.5),[x,3.5,z-d*.6]);B.box(1.8,1.05,.06,white,[x,3.45,z]);B.box(.62,.46,.07,GL(0xe8562a,.4),[x,3.3,z+d*.005]);B.box(.5,.36,.075,white,[x,3.32,z+d*.008]);
  B.tor(.23,.02,GL(0xe8562a,.3,.4),[x,3.05,z+d*.28],[PI/2,0,0]);B.a(new THREE.CylinderGeometry(.23,.15,.42,12,3,true),new THREE.MeshLambertMaterial({color:0xffffff,wireframe:true}),[x,2.83,z+d*.28]);};
 hoop(-2.4,1);hoop(22.4,-1);B.sph(.12,GL(0xe8741e,.5),[-27,.12,8]);
 // ---------- playground ----------
 {const x=26,z=8,red=GL(0xd84a3a,.35),yel=GL(0xf2c230,.35),blu=GL(0x2a6ad8,.35);for(const a of[-1,1])for(const b of[-1,1])B.cyl(.08,.08,2.4,blu,[x+a,1.2,z+b]);B.box(2.2,.12,2.2,wood,[x,1.4,z]);B.cyl(0,1.7,1.2,red,[x,3,z],null,4);
  B.box(.9,.06,3.6,yel,[x,.78,z+2.6],[.42,0,0]);for(const s of[-.45,.45])B.box(.06,.25,3.6,yel,[x+s,.92,z+2.6],[.42,0,0]);
  for(let i=0;i<5;i++)B.box(.9,.05,.12,blu,[x-1.5,.25+i*.28,z]);for(const s of[-.45,.45])B.box(.05,1.5,.05,blu,[x-1.5,.75,z+s]);
  const sx=33,sz=16;for(const a of[-2.2,2.2]){B.box(.12,3,.12,red,[sx+a,1.5,sz-.9],[.3,0,0]);B.box(.12,3,.12,red,[sx+a,1.5,sz+.9],[-.3,0,0]);}B.cyl(.07,.07,4.6,red,[sx,2.9,sz],[0,0,PI/2]);
  for(const a of[-1,1]){for(const s of[-.25,.25])B.box(.02,2.1,.02,iron,[sx+a+s,1.8,sz]);B.box(.7,.06,.3,LM(0x1a1a1a),[sx+a,.72,sz]);}}
 // ---------- school bus ----------
 const bus=(x,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],R0=[0,ry,0],Y=GL(0xf6b80f,.3,.1),K=GL(0x1c1c1e,.45,.2),gl=GL(0x22384a,.06,.6),chr=GL(0xd8dce4,.2,.85),wht=GL(0xf4f2ec,.4);
  const sh=new THREE.Shape();sh.moveTo(-5.5,.55);const arch=a=>{sh.lineTo(a-.68,.55);sh.absarc(a,.55,.68,PI,0,true);};arch(-3.6);arch(4.2);sh.lineTo(5.9,.55);sh.lineTo(5.95,1.45);sh.quadraticCurveTo(5.95,1.78,5.6,1.8);sh.lineTo(4.15,1.95);sh.lineTo(3.8,3.0);sh.quadraticCurveTo(3.72,3.3,3.35,3.3);sh.lineTo(-5.15,3.3);sh.quadraticCurveTo(-5.5,3.3,-5.5,2.95);sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:2.3,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelSegments:3,curveSegments:10});g.translate(0,0,-1.15);B.a(g,Y,Q(0,0,0),R0);
  B.box(8.6,.12,2.2,wht,Q(-.8,3.42,0),R0);for(const a of[-5.2,3.2])for(const d of[-.7,.7])B.box(.18,.16,.22,new THREE.MeshBasicMaterial({color:a>0?0xffb020:0xff3020}),Q(a,3.28,d),R0);
  const W=1.29;for(const sd of[-1,1]){for(let i=0;i<9;i++){const a=-4.75+i*.93;if(sd>0&&a>2.5)continue;B.box(.8,.78,.03,gl,Q(a,2.55,sd*W),R0);}
   if(sd<0)B.box(.8,.78,.03,gl,Q(3.05,2.55,-W),R0);for(const y of[1.3,1.72,2.05])B.box(sd>0?7.9:8.6,.07,.03,K,Q(sd>0?-1.6:-1.25,y,sd*W),R0);B.box(.5,.1,.03,K,Q(4.9,1.55,sd*W),R0);}
  B.box(1.0,2.35,.03,K,Q(3.2,1.75,W),R0);for(const y of[.6,1.88,2.95])B.box(1.04,.06,.05,chr,Q(3.2,y,W+.02),R0);for(const a of[2.7,3.2,3.7])B.box(.05,2.38,.05,chr,Q(a,1.75,W+.02),R0);B.box(1.0,.1,.42,K,Q(3.2,.42,W-.12),R0);B.box(.04,.6,.04,chr,Q(3.12,1.6,W+.05),R0);for(const a of[2.95,3.45])B.box(.42,.95,.035,gl,Q(a,2.5,W+.005),R0),B.box(.42,.8,.035,gl,Q(a,1.3,W+.005),R0);
  B.box(.04,1.02,2.18,gl,Q(4.1,2.52,0),[0,ry,.32]);B.box(.05,.06,2.22,K,Q(4.11,2.52,0),[0,ry,.32]);B.box(.05,1.0,.06,K,Q(4.11,2.52,0),[0,ry,.32]);
  B.box(.06,.62,1.5,K,Q(6.06,1.2,0),R0);for(let i=0;i<5;i++)B.box(.07,.04,1.4,chr,Q(6.08,.98+i*.11,0),R0);B.box(.14,.3,2.56,K,Q(6.05,.68,0),R0);
  for(const d of[-.95,.95]){B.cyl(.13,.13,.06,new THREE.MeshBasicMaterial({color:0xfff4cc}),Q(6.05,1.25,d),[0,ry,PI/2],16);B.cyl(.16,.16,.05,chr,Q(6.03,1.25,d),[0,ry,PI/2],16);B.box(.05,.1,.16,new THREE.MeshBasicMaterial({color:0xffb020}),Q(5.98,1.58,d),R0);}
  for(const sd of[-1,1]){B.box(.4,.06,.06,K,Q(5.75,1.85,sd*1.25),R0);B.box(.06,.06,.32,K,Q(5.92,1.85,sd*1.42),R0);B.box(.05,.5,.05,K,Q(5.92,2.1,sd*1.56),R0);B.a(new THREE.SphereGeometry(.2,18,12),K,Q(5.95,2.45,sd*1.56),R0,[.5,1.25,.8]);B.a(new THREE.SphereGeometry(.2,18,12),GL(0xb8d0e4,.04,.95),Q(5.99,2.45,sd*1.56),R0,[.28,1.12,.7]);B.box(.05,.05,.3,K,Q(6.0,1.95,sd*1.32),R0);B.a(new THREE.SphereGeometry(.13,14,10),GL(0x9ab8d0,.04,.95),Q(6.12,1.95,sd*1.5),R0,[.6,.8,.8]);}
  const oct=new THREE.CylinderGeometry(.34,.34,.04,8).rotateX(PI/2).rotateZ(PI/8);B.box(.06,.06,.25,K,Q(2.6,2.2,-1.38),R0);B.a(oct,GL(0xd8283a,.3),Q(2.6,2.2,-1.52),R0);B.a(new THREE.CylinderGeometry(.27,.27,.045,8).rotateX(PI/2).rotateZ(PI/8),white,Q(2.6,2.2,-1.525),R0,[1,1,.5]);
  const tyre=new THREE.CylinderGeometry(.5,.5,.32,26).rotateX(PI/2),hub=new THREE.CylinderGeometry(.27,.27,.34,16).rotateX(PI/2);for(const a of[4.2,-3.6])for(const d of[-1.02,1.02]){B.a(tyre,LM(0x1a1a1c),Q(a,.5,d),R0);B.a(hub,chr,Q(a,.5,d),R0);B.a(new THREE.CylinderGeometry(.09,.09,.36,8).rotateX(PI/2),K,Q(a,.5,d),R0);}
  B.box(.08,.3,2.56,K,Q(-5.62,.75,0),R0);B.box(.03,1.2,.75,gl,Q(-5.635,2.45,0),R0);for(const d of[-.75,.75]){B.box(.03,.62,.52,gl,Q(-5.635,2.55,d),R0);B.cyl(.11,.11,.05,new THREE.MeshBasicMaterial({color:0xe82a1a}),Q(-5.64,1.3,d),[0,ry,PI/2],14);}};
 bus(-8,34,PI);
 // stop sign + school-zone sign (shapes only)
 B.cyl(.04,.04,2.6,GL(0xc8ccd4,.3,.8),[-24,1.3,32.3]);B.a(new THREE.CylinderGeometry(.42,.42,.05,8).rotateX(PI/2).rotateZ(PI/8),GL(0xd8283a,.35),[-24,2.6,32.27]);B.a(new THREE.CylinderGeometry(.34,.34,.055,8).rotateX(PI/2).rotateZ(PI/8),white,[-24,2.6,32.27],null,[1,1,.6]);
 B.cyl(.04,.04,2.6,GL(0xc8ccd4,.3,.8),[14,1.3,32.3]);B.a(new THREE.CylinderGeometry(.5,.5,.05,5).rotateX(PI/2),GL(0xd8e020,.35),[14,2.55,32.27]);
 // ---------- chain-link fence round the yard ----------
 const chT=ctex(64,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#c8ccd0';x.lineWidth=3;x.beginPath();x.moveTo(0,0);x.lineTo(64,64);x.moveTo(64,0);x.lineTo(0,64);x.stroke();},[1,1]);
 const chM=LM(0xffffff,{map:chT,transparent:true,alphaTest:.4,side:THREE.DoubleSide});const fpost=GL(0x2a5a3a,.4,.4);
 const fence=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0);const m=new THREE.Mesh(new THREE.PlaneGeometry(L,1.8),chM.clone());m.material.map=rep(chT,L/.12,1.8/.12);m.position.set((x0+x1)/2,.95,(z0+z1)/2);m.rotation.y=-a;P.add(m);
  for(let i=0;i<=L;i+=3){const t=i/L;B.cyl(.05,.05,1.9,fpost,[x0+(x1-x0)*t,.95,z0+(z1-z0)*t],null,8);}B.cyl(.035,.035,L,fpost,[(x0+x1)/2,1.85,(z0+z1)/2],[0,-a,PI/2],8);};
 fence(-45,-8,-45,28);fence(45,-8,45,28);fence(-45,28,-3,28);fence(3,28,45,28);
 // ---------- houses across the road and the far side ----------
 const hw=[LM(0xf2e6c8),LM(0xc8dce8),LM(0xe8c8b0),LM(0xd8e4c8),LM(0xf4f0ea)],hr=[LM(0x6a4a3a,{map:rep(TXS.shingle,.5,.5)}),LM(0x4a5a6a,{map:rep(TXS.shingle,.5,.5)}),LM(0x8a3a2a,{map:rep(TXS.shingle,.5,.5)})];
 for(let i=0;i<22;i++){const x=-110+i*10.5+R(-1,1),z=R(50,54);gable(B,x,0,z,R(6.5,8),R(6,7),R(3.2,5.2),hw[i%5],hr[i%3],PI,{door:R(-1,1),chim:rnd()<.5,rh:R(1.8,2.6)});B.box(1.4,.06,3.5,LM(0xc8c4bc),[x,.04,z-5]);}
 for(let i=0;i<30;i++){const x=R(-160,160),z=R(64,120);if(Math.abs(x)<4)continue;gable(B,x,hgt(x,z)-.3,z,R(6,8),R(6,7),R(3.2,5),hw[i%5],hr[i%3],R(-.3,.3)+PI,{door:0,chim:rnd()<.4,rh:R(1.8,2.6)});}
 for(let i=0;i<14;i++){const x=-60+i*9;B.box(.12,1,.12,white,[x,.5,47.5]);}wbox(130,.08,.1,white,[5,.9,47.5]);
 // sports field + goal behind school
 const FZ=-39;
 const trackT=ctex(1024,480,(x,w,h)=>{x.fillStyle='#7aa84a';x.fillRect(0,0,w,h);const k=w/64;x.fillStyle='#c4603e';const rr=(o,f)=>{x.beginPath();x.roundRect(o*k,o*k,w-2*o*k,h-2*o*k,(14-o)*k);f?x.fill():x.stroke();};rr(.5,1);speck(x,w,h,2500,['#d27050','#a84c30'],1,2,.2,.5);
  x.strokeStyle='rgba(250,245,235,.9)';x.lineWidth=2;for(let i=0;i<=5;i++)rr(.5+i*.9,0);x.fillStyle='#7aa84a';x.beginPath();x.roundRect(5.1*k,5.1*k,w-10.2*k,h-10.2*k,8.9*k);x.fill();},[1,1]);
 const tr=new THREE.Mesh(new THREE.PlaneGeometry(64,30).rotateX(-PI/2),LM(0xffffff,{map:trackT}));tr.position.set(0,.025,FZ);tr.receiveShadow=true;P.add(tr);
 const pitchT=ctex(1024,492,(x,w,h)=>{for(let i=0;i<12;i++){x.fillStyle=i%2?'#6aa040':'#82b44e';x.fillRect(i*w/12,0,w/12+1,h);}speck(x,w,h,3000,['#5a9038','#94c25a'],1,3,.15,.4);const k=w/50;x.strokeStyle='rgba(250,250,245,.95)';x.lineWidth=5;
  x.strokeRect(4,4,w-8,h-8);x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();x.beginPath();x.arc(w/2,h/2,4*k,0,7);x.stroke();for(const e of[0,1]){x.strokeRect(e?w-10*k:4,h/2-7*k,10*k-4,14*k);x.strokeRect(e?w-4*k:4,h/2-3.5*k,4*k-4,7*k);}x.fillStyle='#fff';x.beginPath();x.arc(w/2,h/2,6,0,7);x.fill();},[1,1]);
 const pt=new THREE.Mesh(new THREE.PlaneGeometry(50,24).rotateX(-PI/2),LM(0xffffff,{map:pitchT}));pt.position.set(0,.04,FZ);pt.receiveShadow=true;P.add(pt);
 const netM=LM(0xffffff,{map:rep(chT0(),30,10),transparent:true,alphaTest:.4,side:THREE.DoubleSide});const np=(w,h,p,ry,rx)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),netM);m.position.set(...p);m.rotation.set(rx||0,ry||0,0,'YXZ');P.add(m);};
 for(const sx of[-1,1]){const gx=sx*24.6,bx=gx+sx*1.2;for(const a of[-3.66,3.66]){B.cyl(.09,.09,2.44,white,[gx,1.22,FZ+a]);B.cyl(.04,.04,2.44,white,[bx,1.22,FZ+a],null,6);B.cyl(.04,.04,1.2,white,[gx+sx*.6,2.44,FZ+a],[0,0,PI/2],6);np(1.2,2.44,[gx+sx*.6,1.22,FZ+a],0);}
  B.cyl(.09,.09,7.5,white,[gx,2.44,FZ],[PI/2,0,0]);B.cyl(.04,.04,7.3,white,[bx,2.44,FZ],[PI/2,0,0],6);np(7.32,2.44,[bx,1.22,FZ],PI/2);np(7.32,1.2,[gx+sx*.6,2.44,FZ],PI/2,-PI/2);}
 for(const[a,b]of[[-24.6,FZ-11.7],[24.6,FZ-11.7],[-24.6,FZ+11.7],[24.6,FZ+11.7]]){B.cyl(.025,.025,1.5,white,[a,.75,b],null,6);B.a(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.45,-.15),new THREE.Vector2(0,-.3)])),new THREE.MeshLambertMaterial({color:0xf2c230,side:THREE.DoubleSide}),[a,1.5,b]);}
 for(const[x,z]of[[-4,FZ+3],[9,FZ-5],[-14,FZ-2]]){B.sph(.18,LM(0xffffff),[x,.18,z]);B.sph(.1,LM(0x222222),[x+.09,.22,z+.09]);}
 {const bx=34.6;for(let t=0;t<4;t++){wbox(.9,.5+t*.5,20,LM(0x8a8e96),[bx+t*.9,.25+t*.25,FZ]);B.box(.5,.08,20,GL([0xd84a3a,0x2a6ad8,0xf2c230,0x2ab0a0][t],.35,.2),[bx+t*.9-.1,.55+t*.5,FZ]);}for(const zz of[FZ-9.5,FZ,FZ+9.5])B.box(.08,2.4,.08,iron,[bx+3.2,1.9,zz]);B.box(.08,.08,20,iron,[bx+3.2,3,FZ]);}
 B.box(1.6,1.8,1,LM(0x2a3a34),[-35,2.5,FZ],[0,PI/2,0]);B.cyl(.08,.08,2.2,iron,[-35,1.1,FZ]);B.box(1.4,.5,.05,LM(0xf2c230),[-34.48,2.9,FZ],[0,PI/2,0]);B.box(1.4,.5,.05,LM(0xd84a3a),[-34.48,2.25,FZ],[0,PI/2,0]);
 // ---------- maples (orange, red, gold) + leaf litter ----------
 const MC=[0xf08a2a,0xe8561e,0xf2b33a,0xd83a1a,0xf4a03a,0xc85a1a];const tl=[];
 for(let i=0;i<14;i++)tl.push([-50,0,-6+i*2.6+R(-.5,.5),R(1.3,1.7),R(0,6),MC[i%6]]);for(let i=0;i<14;i++)tl.push([50,0,-6+i*2.6+R(-.5,.5),R(1.3,1.7),R(0,6),MC[(i+2)%6]]);
 for(let x=-70;x<=70;x+=8)if(Math.abs(x)>6)tl.push([x+R(-1,1),0,29.3+R(-.1,.1),R(1.2,1.6),R(0,6),MC[Math.floor(R(0,6))]]);
 for(const p of[[-40,24],[-38,-5],[40,-4],[42,24],[-12,-3],[14,26]])tl.push([p[0],0,p[1],R(1.4,1.8),R(0,6),MC[Math.floor(R(0,6))]]);
 for(let i=0;i<260;i++){const x=R(-220,220),z=R(-130,-22);if(Math.abs(x)<36&&z>-72)continue;tl.push([x,hgt(x,z)-.2,z,R(1.2,2),R(0,6),MC[Math.floor(R(0,6))]]);}
 for(let i=0;i<220;i++){const x=R(-220,220),z=R(58,170);tl.push([x,hgt(x,z)-.2,z,R(1.1,1.8),R(0,6),[...MC,0x7a9a3a][Math.floor(R(0,7))]]);}
 for(let i=0;i<120;i++){const x=(rnd()<.5?-1:1)*R(56,200),z=R(-20,50);tl.push([x,hgt(x,z)-.2,z,R(1.2,1.9),R(0,6),MC[Math.floor(R(0,6))]]);}
 for(let i=0;i<520;i++){const x=R(-380,380),z=rnd()<.55?R(-330,-130):R(170,380);tl.push([x,hgt(x,z)-.3,z,R(1.4,2.4),R(0,6),[...MC,0x7a9a3a,0x8a8a3a][Math.floor(R(0,8))]]);}
 trees(P,tl);
 const leafG=new THREE.CircleGeometry(.09,5).rotateX(-PI/2);scat(P,leafG,new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}),9000,i=>{const T=tl[i%60],a=R(0,6.3),r=Math.pow(rnd(),.6)*4.5;const x=T[0]+Math.cos(a)*r,z=T[2]+Math.sin(a)*r;return[x,(Math.abs(z-36)<4.1?.05:hgt(x,z))+.04+R(0,.04),z,R(.8,1.4),R(0,6),MC[Math.floor(R(0,6))],1,R(-.3,.3),R(-.3,.3)];},0);
 scat(P,leafG,new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}),3000,i=>{const x=R(-44,44),z=R(-8,28);if(rnd()<.2&&Math.abs(x)<30&&z>-3&&z<24)return null;return[x,.05+R(0,.03),z,R(.8,1.3),R(0,6),MC[Math.floor(R(0,6))],1,R(-.3,.3),R(-.3,.3)];},0);
 const mounds=[];for(let i=0;i<18;i++){const T=tl[i*3%60];mounds.push([T[0]+R(-1.5,1.5),T[2]+R(-1.5,1.5),R(.6,1)]);}for(const[px,pz,n]of[[10.6,12.8,26],[4.2,6.6,18],[-9,20,20]])mounds.push([px,pz,n/22]);
 {const ML=[];for(const[px,pz,rr]of mounds){const hh=rr*.32,y0=Math.abs(pz-36)<4.1?.05:Math.abs(px)<45&&pz>-9&&pz<28?.03:hgt(px,pz);for(let q=0;q<320;q++){const r=Math.pow(rnd(),.7)*rr,a=R(0,6.3),u=r/rr;ML.push([px+Math.cos(a)*r,y0+.02+hh*(1-u*u)+R(0,.03),pz+Math.sin(a)*r,R(.8,1.3),R(0,6.3),MC[Math.floor(R(0,6))],1,R(-.6,.6),R(-.6,.6)]);}}
  scat(P,leafG,new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}),ML.length,i=>ML[i],0);}
 grass(P,7000,[-120,120,-24,48],(x,z)=>hgt(x,z),()=>[0x9aa04a,0x8a9a44,0xb0a050][Math.floor(R(0,3))],{skip:(x,z)=>(Math.abs(x)<46&&z>-9&&z<28.5)||(z>29&&z<43.5)||(Math.abs(x)<41&&z<-8&&z>-22)});

 B.sph(.2,GL(0xd84a3a,.4),[9.4,.2,8.6]);B.sph(.12,GL(0x2ab0d0,.4),[6.6,.12,12.2]);B.cyl(.12,.1,.18,GL(0xf2c230,.4),[7.2,.09,7.6],null,12);for(let i=0;i<6;i++)B.cyl(.03,.03,.16,LM([0xff6a8a,0x6ad0ff,0xfff06a,0x8aff7a,0xffa04a,0xffffff][i]),[7.2+R(-.06,.06),.22,7.6+R(-.06,.06)],[R(-.4,.4),0,R(-.4,.4)],6);
 for(const[bx,bz,c]of[[12.4,7.2,0x2a6ad8],[12.9,7.4,0xd84a3a],[3.4,13.6,0xf2c230]]){B.box(.36,.42,.2,GL(c,.5),[bx,.22,bz]);B.box(.3,.18,.08,GL(c,.5),[bx,.18,bz+.13],[0,0,0]);}
 B.done(P,INK1,[slate,chM]);
 const crows=birds(P,6,[0,0,0],50,26,0x2a2a2a,1.2);
 S.tick=t=>{const p=flagG.attributes.position;for(let i=0;i<p.count;i++){const x0=fp0[i*3],y0=fp0[i*3+1],u=(x0+1.3)/2.6;p.setZ(i,Math.sin(u*5-t*4.5)*.18*u);p.setY(i,y0-u*u*.12+Math.sin(u*3-t*3)*.04*u);}p.needsUpdate=true;flagG.computeVertexNormals();crows(t);};
 S.spots={yard:[0,0,8],court:[-28.5,0,10],board:[CX-6,0,SZ],desk:[CX-1.2,0,SZ-1.3],teacher:[CX-5,0,SZ+1.5],classDoor:[CX+6.3,0,-7.6],steps:[0,.9,-5],busDoor:[-11.2,0,32.3],flag:[4.5,0,-1.5],sidewalk:[10,.16,30.5],swings:[33,0,17.5]};
 S.cams={
  busFront:[[-23.5,1.2,32.4],[-21.5,1.25,32.5],[-10,1.7,33.8],[-9,1.9,33.8],42,14],
  windowPush:[[14.4,1.65,4],[14.4,1.65,-7.3],[13.6,1.5,-15],[12.6,1.4,-16],44,12],
  classroom:[[23.3,1.75,-10.3],[22.6,1.85,-11],[CX-7.9,1.9,SZ-.5],[CX-7.9,1.9,SZ+.5],46,12],
  desksLow:[[22.6,1.05,-17.6],[20.6,1.1,-17.6],[CX-7.9,1.6,SZ-.4],[CX-7.9,1.7,SZ],40,16],
  hoopLow:[[-25,.9,16],[-26.5,.7,18],[-28.5,3.2,22.4],[-28.5,3.4,22.4],44,14],
  flagRise:[[7.5,1.4,2.5],[7.8,1.5,2.2],[4.8,4,-3],[5,11.4,-3],44,10],
  mapleWalk:[[27,1.7,33.0],[15,1.75,33.0],[-6,2.6,31.4],[-18,2.6,31],46,14],
  highWide:[[34,30,64],[20,25,56],[2,2,-9],[2,2,-9],46,8]};
 S.orbit={c:[6,2.4,10],r:13,h:1.6};
 // ---- foreground dressing near every lens: leaf piles, backpacks, balls, cones, chalk buckets
 {const D=new Bld(),LV=[],MCx=[0xf08a2a,0xe8561e,0xf2b33a,0xd83a1a,0xf4a03a],bag=[0x2a6ad8,0xd84a3a,0x2ab0a0,0x8a5ad8,0xf2c230];
  const gy=(x,z)=>Math.abs(z-36)<4.1?.05:(Math.abs(z-30.5)<1.5||Math.abs(z-41.5)<1.5)?.16:Math.abs(x)<45&&z>-9&&z<28?.03:hgt(x,z);
  const put=(x,z,ch,i)=>{if(z<-8.5&&z>-62&&Math.abs(x)<42)return;if(Math.abs(z-36)<4&&Math.abs(x+8)<7.5)return;if(Math.hypot(x-26,z-8)<3.2||Math.hypot(x-33,z-16)<3.2||Math.hypot(x-4.5,z+3)<1)return;
   const y=gy(x,z),road=Math.abs(z-36)<4.1,k=road?0:i%4,mx=Math.max(.3,ch*.5);
   if(k===0){const rr=R(.6,1.1)*Math.min(1.4,.6+mx),hh=rr*R(.18,.3);for(let q=0;q<260;q++){const r=Math.pow(rnd(),.7)*rr,a=R(0,6.3),u=r/rr;LV.push([x+Math.cos(a)*r,y+.02+hh*(1-u*u)+R(0,.03),z+Math.sin(a)*r,R(.8,1.3),R(0,6.3),MCx[Math.floor(R(0,5))],1,R(-.6,.6),R(-.6,.6)]);}}
   else if(k===1&&ch>1){const ry=R(0,6),c=bag[Math.floor(R(0,5))];D.box(.36,.42,.2,GL(c,.5),[x,y+.21,z],[R(-.2,.2),ry,0]);D.a(new THREE.SphereGeometry(.18,12,8,0,2*PI,0,PI/2),GL(c,.5),[x,y+.42,z],[0,ry,0],[1,.5,.6]);D.box(.28,.16,.06,GL(c,.6),[x+Math.sin(ry)*.12,y+.14,z+Math.cos(ry)*.12],[0,ry,0]);}
   else if(k===2){D.sph(.12,GL([0xd84a3a,0x2ab0d0,0xf2c230][i%3],.4),[x,y+.12,z]);D.sph(.11,GL(0xe8741e,.5),[x+.5,y+.11,z-.3]);}
   else{D.cyl(.03,.16,.48,GL(0xff6a1a,.4),[x,y+.24,z]);D.box(.32,.03,.32,GL(0xff6a1a,.4),[x,y+.015,z]);D.cyl(.12,.1,.16,GL(0xf2c230,.4),[x+.4,y+.08,z+.2],null,12);for(let q=0;q<4;q++)D.cyl(.025,.025,.15,LM([0xff6a8a,0x6ad0ff,0xfff06a,0xffffff][q]),[x+.4+R(-.05,.05),y+.18,z+.2+R(-.05,.05)],[R(-.4,.4),0,R(-.4,.4)],6);}};
  const lens=(p,l)=>{const ch=p[1]-gy(p[0],p[2]);if(ch>6)return;const dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L;for(let i=0;i<4;i++){const d=R(2.4,6.5),lat=R(-.3,.3)*d;put(p[0]+fx*d-fz*lat,p[2]+fz*d+fx*lat,ch,i);}};
  for(const k in S.cams){const c=S.cams[k];lens(c[0],c[2]);lens(c[1],c[3]||c[2]);}
  const O=S.orbit;for(let i=0;i<8;i++){const a=i/8*2*PI,p=[O.c[0]+Math.sin(a)*O.r,O.c[1]+O.h,O.c[2]+Math.cos(a)*O.r];lens(p,O.c);lens(p,O.c);}
  D.done(P,INK1);scat(P,leafG,new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}),LV.length,i=>LV[i],0);}
});
