// ===== HOUSE: cosy rainy evening family home, inside. Warm lamplight, crackling fire, open-plan kitchen, stairs up to a gallery landing and a kid's bedroom; rain on the windows, a dark blue wet street with lit houses outside.
defSet('house',{title:'House',desc:'Cosy rainy-evening family house: living room with fireplace, sofa and full bookshelves, open kitchen with island, stairs to a gallery landing and a kid bedroom with a night light; rain streams past the windows onto a lamp-lit street.',
 pal:['#ffb048 lamp amber','#6a4030 cocoa brown','#f4e8d4 cream wall','#1e2c4a rainy navy','#2a8a8a teal accent'],
 mood:{sun:0x7f96d0,si:.9,sd:[.3,.9,.35],h:1.45,hc:0xffe6c8,hg:0x8a7466,fog:0x26355a,fn:24,ff:140,tint:[1.02,1,.97],css:'saturate(1.12) contrast(1.06) brightness(1.1)',warm:'rgba(255,160,80,.05)',leak:0,rays:0},
 sky:{top:0x0b1328,mid:0x1a2848,hor:0x2e3e62,sun:[0,-.4,1],sunC:0x6a7aa0,glow:0,stars:0,cl:{cover:.85,cover2:.75,speed:1.6,scale:1.1,c:0x4a5878,shade:0x141c30,soft:.3},
  ranges:[{c:0x1a2644,h:30,r:600,rough:.8},{c:0x223050,h:20,r:540,city:1,rough:.5}]},
 weather:null},(S,P)=>{
 const B=new Bld(),F=3.3,H0=3.3,H1=3.0;const U=new Bld(),UG=G(P);
 // ---------- materials ----------
 const wallT=ctex(256,256,(x,w,h)=>{x.fillStyle='#f6ecd8';x.fillRect(0,0,w,h);speck(x,w,h,700,['#efe2c8','#fbf4e4','#e8dac0'],1,4,.2,.5);x.fillStyle='rgba(220,200,160,.12)';for(let i=0;i<8;i++)x.fillRect(i*32,0,12,h);},[1,1]);
 const kidT=ctex(256,256,(x,w,h)=>{x.fillStyle='#cfe8e4';x.fillRect(0,0,w,h);speck(x,w,h,400,['#c4e0dc','#dcf0ec'],1,4,.2,.5);x.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<14;i++){x.beginPath();x.arc(R(0,w),R(0,h),R(3,7),0,7);x.fill();}},[1,1]);
 const wallM=LM(0xffffff,{map:rep(wallT,6,2)}),wallUpM=LM(0xffffff,{map:rep(wallT,6,2)}),hidM=LM(0xffffff,{visible:false}),roofM=LM(0xfff2de);
 const floorM=GL(0xb09886,.6,.03,{map:rep(TXS.plank,12,9),envMapIntensity:.22}),frameM=LM(0xf8f0e0),plaster=LM(0xfff2de),beamM=LM(0x8a5a3a,{map:TX.wood});
 const cocoa=LM(0x7a4a32),cocoa2=LM(0x8e5a3e),teal=GL(0x2a8a8a,.35,.1),tealM=LM(0x2a8a8a),amber=LM(0xe0a040),cream=LM(0xf4e8d4),wood=LM(0xb07a4a,{map:TX.wood}),woodD=LM(0x6a4030,{map:TX.wood}),dark=LM(0x2a2420),chrome=GL(0xd0d4da,.18,.9),white=LM(0xf8f4ec);
 const glowM=c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(1.45)});const lampM=glowM(0xffc070),bulbM=glowM(0xffe0a0);
 // rounded box (cushions, upholstery): BoxGeometry with corners pulled onto spheres of radius r
 const rbox=(w,h,d,r,n=4)=>{const g=new THREE.BoxGeometry(w,h,d,n,n,n),p=g.attributes.position,v=new THREE.Vector3(),c=new THREE.Vector3(),hw=w/2-r,hh=h/2-r,hd=d/2-r,k=(a,m)=>Math.max(-m,Math.min(m,a));for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);c.set(k(v.x,hw),k(v.y,hh),k(v.z,hd));const e=v.clone().sub(c);if(e.lengthSq()>1e-9)v.copy(c).add(e.normalize().multiplyScalar(r));p.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;};
 const fabT=ctex(128,128,(x,w,h)=>{x.fillStyle='#e8e0d4';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){x.fillStyle='rgba(0,0,0,.06)';x.fillRect(i,0,2,h);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,i,w,2);}speck(x,w,h,300,['rgba(0,0,0,.12)','rgba(255,255,255,.15)'],.5,1.5,.3,.6);},[2,2]);
 const fab=c=>LM(c,{map:fabT});
 // ---------- shell: ground floor + upper floor (room() with window holes) ----------
 const W0=[['s',-5,1.5,4.2,2.0],['s',4.5,1.6,2.6,1.6],['w',-4.5,1.7,1.2,1.4],['w',4.5,1.7,1.2,1.4],['e',0,1.75,2.2,1.1],['n',6.5,1.2,2.4,2.4]];
 const W1=[['s',-5,1.5,2.4,1.6],['s',5,1.5,1.8,1.6],['w',0,1.5,1.6,1.4],['e',-2,1.5,1.4,1.3],['n',-5,1.6,1.6,1.2],['n',2.2,1.6,1.4,1.4]];
 room(P,{w:20,d:14,h:H0,x:0,z:0,t:.25,floor:floorM,wall:wallM,ceil:hidM,frame:frameM,win:W0}).done(P,INK1,[hidM,floorM]);
 const up=room(P,{w:20,d:14,h:H1,x:0,z:0,t:.25,floor:hidM,wall:wallUpM,ceil:roofM,frame:frameM,win:W1}).done(P,INK1,[hidM,roofM]);up.position.y=F;
 // slab between floors with the stair void (x .2..4, z -7..-4.2)
 const upFloor=GL(0xc09470,.4,.05,{map:rep(TXS.plank,8,6),envMapIntensity:.3});
 for(const[x0,x1,z0,z1]of[[-10,10,-4.2,7],[-10,.2,-7,-4.2],[4,10,-7,-4.2]]){const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0;U.box(w,.26,d,plaster,[cx,3.13,cz]);U.a(new THREE.BoxGeometry(w,.04,d),upFloor,[cx,3.28,cz]);}
 // window glass with rain drops + sills
 const dropT=ctex(256,256,(x,w,h)=>{x.fillStyle='rgba(120,150,200,.10)';x.fillRect(0,0,w,h);for(let i=0;i<40;i++){const a=R(0,w),b=R(0,h*.6);x.strokeStyle='rgba(220,235,255,.22)';x.lineWidth=R(1,2.5);x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+R(-4,4),b+30,a+R(-6,6),b+60,a+R(-5,5),b+R(60,160));x.stroke();}
  for(let i=0;i<260;i++){const a=R(0,w),b=R(0,h),r=R(.8,2.6);const g=x.createRadialGradient(a-r*.3,b-r*.3,0,a,b,r);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.6,'rgba(190,210,240,.35)');g.addColorStop(1,'rgba(40,60,90,.35)');x.fillStyle=g;x.beginPath();x.ellipse(a,b,r*.8,r,0,0,7);x.fill();}},[1,1]);
 const glassM=new THREE.MeshBasicMaterial({map:dropT,color:0xd8e6ff,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide});
 const glassAt=(q,off,PP=P,BB=B)=>{const[s,a,y,w,h]=q,g=new THREE.Mesh((()=>{const pg=new THREE.PlaneGeometry(w,h),uv=pg.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*w/1.4,uv.getY(k)*h/1.4);return pg;})(),glassM);const t=10.125,u=7.125;if(s==='n')g.position.set(a,y+off,-u);if(s==='s')g.position.set(a,y+off,u);if(s==='w'){g.position.set(-t,y+off,a);g.rotation.y=PI/2;}if(s==='e'){g.position.set(t,y+off,a);g.rotation.y=PI/2;}g.renderOrder=2;PP.add(g);
  const sill=(ww,p)=>B.box(...ww,frameM,p);if(y-h/2>.1){if(s==='n')sill([w+.3,.06,.36],[a,y-h/2+off,-6.95]);if(s==='s')sill([w+.3,.06,.36],[a,y-h/2+off,6.95]);if(s==='w')sill([.36,.06,w+.3],[-9.95,y-h/2+off,a]);if(s==='e')sill([.36,.06,w+.3],[9.95,y-h/2+off,a]);}};
 W0.forEach(q=>glassAt(q,0));W1.forEach(q=>glassAt(q,F,UG,U));
 // skirting + ceiling beams in the living room
 for(const[w,d,x,z]of[[20,.04,0,-6.98],[20,.04,0,6.98],[.04,14,-9.98,0],[.04,14,9.98,0]]){B.box(w,.12,d,LM(0xf8f0e0),[x,.06,z]);B.box(w,.12,d,LM(0xf8f0e0),[x,F+.06,z]);}
 const BB=new Bld();for(let x=-9.2;x<0;x+=1.6)BB.box(.22,.22,14,beamM,[x,2.89,0]);const BG=BB.done(P,INK1);
 // curtains (wavy cloth) + rods
 const curtG=(L,h)=>{const g=new THREE.PlaneGeometry(L,h,Math.ceil(L*10),1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*14)*.05);g.computeVertexNormals();return g;};
 const curt=(cx,cz,ry,span,top,h,m,bb=B)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,d)=>[cx+a*c+d*s,0,cz-a*s+d*c];for(const sd of[-1,1]){const q=Q(sd*(span/2+.25),-.12);bb.a(curtG(.6,h),m,[q[0],top-h/2,q[2]],[0,ry,0]);const t=Q(sd*(span/2+.25),-.16);bb.cyl(.07,.07,.12,m,[t[0],top-h*.55,t[2]],[PI/2,ry,0],8);}
  const r0=Q(0,-.16);B.a(new THREE.CylinderGeometry(.025,.025,span+1.4,8).rotateZ(PI/2),woodD,[r0[0],top+.04,r0[2]],[0,ry,0]);};
 const curtA=new THREE.MeshLambertMaterial({color:0xd8902e,side:THREE.DoubleSide}),curtT=new THREE.MeshLambertMaterial({color:0x2a8a8a,side:THREE.DoubleSide}),curtN=new THREE.MeshLambertMaterial({color:0x2a3a6a,side:THREE.DoubleSide});
 curt(-5,6.98,0,4.2,2.75,2.65,curtA);curt(-9.98,-4.5,-PI/2,1.2,2.6,2.2,curtA);curt(-9.98,4.5,-PI/2,1.2,2.6,2.2,curtA);curt(4.5,6.98,0,2.6,2.6,1.9,curtT);
 curt(-5,6.98,0,2.4,F+2.5,1.9,curtN,U);curt(5,6.98,0,1.8,F+2.5,1.9,curtT,U);B.box(.08,.5,2.3,curtT,[9.9,2.45,0]);
 // pictures (colour blocks, no words)
 const picT=k=>ctex(128,128,(x,w,h)=>{const P2=[['#f2b25a','#e0703a','#2a8a8a','#f6e6c8'],['#9ac8e0','#4a8a5a','#7aaa5a','#f4e0b0'],['#2a3a6a','#f2c84a','#e8e0d0','#d86a4a'],['#e8a0a0','#f6e6c8','#2a8a8a','#6a4030']][k%4];
  x.fillStyle=P2[3];x.fillRect(0,0,w,h);if(k%4===1){x.fillStyle=P2[0];x.fillRect(0,0,w,70);x.fillStyle=P2[1];x.beginPath();x.ellipse(40,110,90,50,0,0,7);x.fill();x.fillStyle=P2[2];x.beginPath();x.ellipse(110,120,70,46,0,0,7);x.fill();x.fillStyle='#fff6d0';x.beginPath();x.arc(96,34,14,0,7);x.fill();}
  else if(k%4===0){for(let i=0;i<5;i++){x.fillStyle=P2[i%3];x.fillRect(0,i*26,w,18);}}else if(k%4===2){x.fillStyle=P2[0];x.beginPath();x.arc(64,64,40,0,7);x.fill();x.fillStyle=P2[1];x.fillRect(20,90,88,20);x.fillStyle=P2[3];x.fillRect(54,30,20,50);}
  else{x.fillStyle=P2[2];x.beginPath();x.arc(44,56,22,0,7);x.fill();x.beginPath();x.arc(88,62,18,0,7);x.fill();x.fillStyle=P2[3];x.fillRect(22,78,44,50);x.fillRect(70,80,36,48);x.fillStyle=P2[0];x.beginPath();x.arc(66,98,10,0,7);x.fill();}});
 const PICS=[0,1,2,3,4,5].map(k=>LM(0xffffff,{map:picT(k)}));
 const pic=(x,y,z,w,h,ry,k,fr2=woodD,bb=B)=>{const c=Math.cos(ry),s=Math.sin(ry),n=[s*.03,0,c*.03];bb.box(w+.1,h+.1,.04,fr2,[x,y,z],[0,ry,0]);bb.box(w,h,.02,PICS[k%6],[x+n[0],y,z+n[2]],[0,ry,0]);};
 const place=(x,z,ry,f)=>{const c=Math.cos(ry),s=Math.sin(ry);f((a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],[0,ry,0]);};
 {// window-side floor clutter: cat on a round cushion, blanket basket, board games, slippers
  B.a(new THREE.CylinderGeometry(.42,.45,.12,24),fab(0x2a9a9a),[-4.9,.06,3.6]);B.a(new THREE.TorusGeometry(.36,.07,8,24).rotateX(PI/2),fab(0x2a9a9a),[-4.9,.13,3.6]);
  const cat=GL(0xe8902a,.6);B.sph(.2,cat,[-4.9,.27,3.6],[1.3,.75,1]);B.sph(.12,cat,[-4.68,.3,3.72]);for(const s of[-1,1])B.a(new THREE.ConeGeometry(.04,.08,4),cat,[-4.66+s*.0,.42,3.72+s*.06]);B.a(new THREE.TorusGeometry(.16,.035,6,12,PI*1.2).rotateX(PI/2),cat,[-4.95,.2,3.62]);
  B.cyl(.3,.24,.36,LM(0xb08a5a,{map:TX.wood}),[-3.0,.18,3.95],null,16);for(const[c,a]of[[0xd84a3a,.2],[0xf4e8d4,-.3],[0x3a6ad8,.9]])B.a(new THREE.CylinderGeometry(.09,.09,.5,10).rotateZ(PI/2),fab(c),[-3.0,.4,3.95],[0,a,0]);
  for(let i=0;i<3;i++)B.box(.5-i*.04,.07,.34,GL([0x3a8ad8,0xe8502a,0x5ab84a][i],.5),[-5.4,.035+i*.07,4.35],[0,.2+i*.25,0]);
  for(const s of[-1,1])B.a(rbox(.12,.07,.28,.03),fab(0xc87aa8),[-3.8+s*.09,.035,4.25],[0,.15*s,0]);}
 // ---------- living room: fireplace, TV, sofa, armchair, rug, coffee table, shelves, lamps, plants ----------
 const brick=LM(0xe8d8c8,{map:rep(TX.brick,2,4)}),stone=LM(0xe0d4c0,{map:TX.stone});
 const brk=(w,h)=>LM(0xe8d8c8,{map:rep(TX.brick,w/1.4,h/.825)}),soot=LM(0x24160e);
 for(const s of[-1,1])B.box(.7,H0,.8,brk(.8,H0),[-9.65,H0/2,s*1.0]);B.box(.7,H0-1.0,1.2,brk(1.2,H0-1),[-9.65,1.0+(H0-1)/2,0]);
 B.box(.06,1.0,1.2,soot,[-9.97,.5,0]);for(const s of[-1,1])B.box(.66,1.0,.05,soot,[-9.65,.5,s*.575],[0,s*.18,0]);B.box(.68,.04,1.2,soot,[-9.65,.98,0]);
 for(const s of[-1,1])B.box(.1,1.22,.2,stone,[-9.27,.61,s*.7]);B.box(.1,.24,1.6,stone,[-9.27,1.12,0]);B.box(.9,.08,2.2,stone,[-8.92,.04,0]);B.box(.66,.05,1.15,LM(0x3a2a20),[-9.65,.02,0]);
 B.box(.38,.1,2.3,woodD,[-9.12,1.4,0]);B.box(.06,.78,1.34,dark,[-9.27,2.25,0]);
 const tvT=ctex(256,144,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5ab0f0');g.addColorStop(1,'#bfe8ff');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#ffe070';x.beginPath();x.arc(200,40,20,0,7);x.fill();x.fillStyle='#5ac85a';x.beginPath();x.ellipse(70,150,140,60,0,0,7);x.fill();x.fillStyle='#3aa04a';x.beginPath();x.ellipse(220,160,110,55,0,0,7);x.fill();x.fillStyle='#ff7a5a';x.beginPath();x.arc(110,82,16,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(104,78,4,0,7);x.arc(118,78,4,0,7);x.fill();},[1,1]);
 B.a(new THREE.PlaneGeometry(1.26,.72),new THREE.MeshBasicMaterial({map:tvT,color:new THREE.Color(.95,.95,1)}),[-9.235,2.25,0],[0,PI/2,0]);
 for(const z of[-.95,.95]){B.cyl(.05,.05,.22,cream,[-9.1,1.56,z],null,10);}const candleF=[glow(P,[-9.1,1.72,-.95],0xffb050,.45,.8),glow(P,[-9.1,1.72,.95],0xffb050,.45,.8)];
 pic(-9.27+.0,1.75,-.55,.22,.26,PI/2,3,LM(0xd8b060));B.sph(.09,GL(0x2a8a8a,.3),[-9.1,1.54,.55]);for(let i=0;i<4;i++)B.sph(.05,LM(0x4a8a3a),[-9.1+R(-.04,.04),1.62+i*.04,.55+R(-.06,.06)]);
 // fire: grate, logs, flames
 // fire: iron grate, bark logs with pale cut ends, glowing ember bed, layered flame tongues
 const bark=LM(0x5a3622,{map:TX.wood}),cut=LM(0xe0b07a),iron=GL(0x1e1e22,.5,.6);
 for(const z of[-.42,.42])B.box(.5,.05,.05,iron,[-9.62,.12,z]);for(let i=0;i<5;i++)B.box(.05,.05,.86,iron,[-9.84+i*.11,.14,0]);for(const z of[-.42,.42])B.cyl(.03,.03,.28,iron,[-9.38,.24,z],null,8),B.sph(.05,iron,[-9.38,.4,z]);
 const log=(x,y,z,L,r,ry)=>{B.a(new THREE.CylinderGeometry(r,r*1.05,L,12).rotateX(PI/2).rotateY(ry),bark,[x,y,z]);const dx=Math.sin(ry)*L/2,dz=Math.cos(ry)*L/2;for(const s of[-1,1])B.a(new THREE.CylinderGeometry(r*.92,r*.92,.014,12).rotateX(PI/2).rotateY(ry),cut,[x+s*dx,y,z+s*dz]);};
 log(-9.72,.24,-.02,.82,.075,0,0);log(-9.52,.24,.04,.78,.07,.08,0);log(-9.62,.37,0,.62,.065,-.9,0);log(-9.6,.36,.02,.6,.06,.85,0);
 const emM=new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,.55,.12)}),emM2=new THREE.MeshBasicMaterial({color:new THREE.Color(1.9,1.1,.35)});for(let i=0;i<26;i++)B.a(new THREE.IcosahedronGeometry(R(.025,.05),0),i%3?emM:emM2,[-9.62+R(-.2,.2),.17+R(0,.04),R(-.4,.4)]);
 const flG=(()=>{const pts=[[0,0],[.55,.06],[.85,.2],[.9,.36],[.72,.56],[.45,.74],[.2,.9],[0,1]].map(q=>new THREE.Vector2(q[0],q[1]));return new THREE.LatheGeometry(pts,12);})();
 const flameM=[[0xe8401a,.88],[0xff9a24,.94],[0xfff0a0,1]].map(([c,o])=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));
 const flames=[];for(let i=0;i<7;i++){const x=-9.62+R(-.1,.1),z=-.36+i*.12+R(-.03,.03),h=R(.38,.72)*(1-Math.abs(i-3)*.1);for(let k=0;k<3;k++){const m=new THREE.Mesh(flG,flameM[k]);const w=[.12,.09,.055][k],hh=h*[1,.78,.52][k];m.position.set(x+.035*k,.22,z);m.scale.set(w,hh,w*.8);m.u=[R(0,6),w,hh,k];m.renderOrder=3+k;P.add(m);flames.push(m);}}
 const fireG=glow(P,[-9.6,.45,0],0xff8a30,1.6,.6),fireG2=glow(P,[-9.0,.7,0],0xff7020,3.2,.16);const fireBack=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.95),new THREE.MeshBasicMaterial({map:ctex(128,128,(x)=>{const g=x.createRadialGradient(64,118,4,64,90,90);g.addColorStop(0,'rgba(255,140,50,.5)');g.addColorStop(.5,'rgba(180,60,20,.18)');g.addColorStop(1,'rgba(120,30,10,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));fireBack.position.set(-9.935,.5,0);fireBack.rotation.y=PI/2;P.add(fireBack);
 const fireL=new THREE.PointLight(0xff9a50,3,8,1.6);fireL.position.set(-9.0,.6,0);P.add(fireL);
 // log basket beside the hearth
 B.cyl(.26,.22,.42,LM(0xa07a48,{map:TX.wood}),[-9.2,.21,1.75],null,14);for(let i=0;i<5;i++)B.cyl(.055,.055,.62,bark,[-9.2+R(-.1,.1),.45+R(0,.06),1.75+(i-2)*.08],[0,0,PI/2+R(-.15,.15)],8);
 // rug
 const rugT=ctex(256,256,(x,w,h)=>{x.fillStyle='#a84a2a';x.fillRect(0,0,w,h);x.fillStyle='#f0dcb8';x.fillRect(14,14,w-28,h-28);x.fillStyle='#2a6a6a';x.fillRect(24,24,w-48,h-48);x.fillStyle='#e8a040';for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.save();x.translate(48+i*53,48+j*53);x.rotate(PI/4);x.fillRect(-14,-14,28,28);x.restore();}x.fillStyle='#f0dcb8';for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.beginPath();x.arc(48+i*53,48+j*53,5,0,7);x.fill();}speck(x,w,h,900,['rgba(0,0,0,.25)','rgba(255,255,255,.2)'],.5,1.5,.2,.4);},[1,1]);
 B.box(4.2,.02,3.8,LM(0xffffff,{map:rugT}),[-6.3,.012,.2]);
 // more rugs + floor clutter so no floor reads empty
 const rugS=ctex(256,128,(x,w,h)=>{const C=['#2a6a6a','#f0dcb8','#c8582a','#f0dcb8','#e8a040','#f0dcb8'];for(let i=0;i<w;i+=16){x.fillStyle=C[(i/16)%6];x.fillRect(i,0,16,h);}x.fillStyle='rgba(255,255,255,.12)';for(let j=0;j<h;j+=6)x.fillRect(0,j,w,2);speck(x,w,h,500,['rgba(0,0,0,.2)'],.5,1.2,.2,.4);},[1,1]);
 const rugR=ctex(256,256,(x,w,h)=>{['#8a3a2a','#e8c890','#2a5a6a','#e8c890','#c86a3a','#f4e8d4'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(128,128,128-i*20,0,7);x.fill();});x.strokeStyle='rgba(120,60,30,.5)';x.lineWidth=3;for(let i=0;i<16;i++){x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.cos(i*PI/8)*120,128+Math.sin(i*PI/8)*120);x.stroke();}},[1,1]);
 B.box(1.0,.02,7.2,LM(0xffffff,{map:rugS}),[8.75,.012,-.6]);B.a(new THREE.CylinderGeometry(1.55,1.55,.02,40),LM(0xffffff,{map:rugR}),[1.5,.012,4.6]);
 B.box(3.2,.02,2.3,LM(0xffffff,{map:rugT}),[1.0,.012,.6],[0,.1,0]);B.box(1.1,.02,2.4,LM(0xffffff,{map:rugS}),[-1.6,.012,4.4]);
 B.a(new THREE.CylinderGeometry(.55,.6,.02,20),LM(0xf8f2e6),[-7.9,.012,2.6],[0,0,0],[1.3,1,1]);
 // dog bed + sleeping dog, ball, toy truck, floor books, magazine basket
 B.a(rbox(1.0,.18,.75,.08),fab(0xc86a3a),[-.9,.09,2.4]);B.a(rbox(.84,.1,.6,.05),fab(0xf0dcb8),[-.9,.17,2.4]);const dogM=LM(0xc89058),dogD=LM(0x8a5a32);B.sph(.24,dogM,[-.95,.3,2.4],[1.35,.65,.95]);B.sph(.13,dogM,[-.62,.3,2.52],[1.1,.9,1]);B.sph(.07,dogM,[-.5,.28,2.56],[1.2,.8,1]);B.sph(.025,dark,[-.44,.3,2.57]);for(const s of[-1,1])B.sph(.07,dogD,[-.64,.34,2.52+s*.1],[.6,1.2,.4]);B.cyl(.03,.02,.3,dogM,[-1.25,.24,2.3],[0,0,1.2],6);
 B.sph(.11,GL(0xe8504a,.3),[.9,.11,1.9]);B.tor(.08,.02,GL(0xffd23a,.3),[.9,.11,1.9],[0,.6,0]);
 place(.2,-.6,.7,(Q,R0)=>{B.box(.4,.12,.2,GL(0x3a8ad8,.3),Q(0,.11,0),R0);B.box(.18,.1,.18,GL(0xffd23a,.3),Q(-.1,.22,0),R0);for(const a of[-.13,.13])for(const d of[-.11,.11])B.a(new THREE.CylinderGeometry(.05,.05,.04,10).rotateX(PI/2),dark,Q(a,.05,d),R0);});
 for(let i=0;i<4;i++)B.box(.3,.05,.22,[LM(0xd84a3a),LM(0x2a3a6a),LM(0xe0a040),LM(0x4a8a4a)][i],[-2.75,.025+i*.05,1.95],[0,i*.4,0]);
 B.cyl(.2,.17,.34,LM(0xb08a58,{map:TX.wood}),[-2.95,.17,-1.5],null,12);for(let i=0;i<3;i++)B.box(.02,.3,.22,[LM(0xf4e8d4),LM(0x2a8a8a),LM(0xd84a3a)][i],[-2.95+(i-1)*.06,.4,-1.5],[0,0,(i-1)*.15]);
 // under-stair storage baskets + kitchen step stool + pet bowls
 for(let i=0;i<3;i++)B.a(rbox(.4,.3,.36,.05),LM(0xb89060,{map:TX.wood}),[.4+i*.5,.15,-5.55]);B.box(.4,.3,.3,LM(0xf4e8d4),[7.9,.15,-5.2]);B.box(.36,.04,.26,woodD,[7.9,.31,-5.2]);for(const z of[3.3,3.6])B.cyl(.1,.08,.06,GL(0xd84a3a,.3),[7.6,.03,z],null,14);
 // sofa (faces the fire)
 const sof=fab(0x9a6244),sof2=fab(0xb07452);B.a(rbox(1.0,.36,2.7,.06),sof,[-3.6,.26,0]);for(const z of[-.88,0,.88])B.a(rbox(.84,.2,.86,.08),sof2,[-3.68,.54,z]);B.a(rbox(.28,.66,2.7,.1),sof,[-3.22,.75,0]);for(const z of[-.88,0,.88])B.a(rbox(.22,.5,.84,.1),sof2,[-3.42,.86,z],[0,0,.12]);
 for(const s of[-1,1]){B.a(rbox(1.0,.6,.24,.1),sof,[-3.6,.4,s*1.46]);B.cyl(.13,.13,1.0,sof,[-3.6,.7,s*1.46],[0,0,PI/2],14);for(const x of[-4,-3.2])B.cyl(.035,.025,.1,woodD,[x,.05,s*1.3],null,8);}
 B.box(.14,.42,.42,LM(0x2a8a8a),[-3.48,.86,-.95],[0,.2,.18]);B.box(.14,.4,.4,amber,[-3.48,.85,.95],[0,-.2,.18]);B.box(.13,.36,.36,LM(0xf4e8d4),[-3.5,.82,.25],[0,.1,.2]);
 B.box(.62,.035,.95,LM(0xc8b090),[-3.5,.66,.95],[0,.1,0]);B.box(.035,.5,.95,LM(0xc8b090),[-3.82,.42,.95]);
 // armchair (amber), side table + lamp
 place(-7.75,3.05,-1.06,(Q,R0)=>{const ch=fab(0xd89a3a),ch2=fab(0xeab05a),ry=R0[1];B.a(rbox(.92,.34,.86,.07),ch,Q(0,.27,0),R0);B.a(rbox(.72,.2,.72,.09),ch2,Q(-.08,.53,0),R0);B.a(rbox(.24,.82,.96,.11),ch,Q(.4,.78,0),[0,ry,-.1]);B.a(rbox(.16,.56,.7,.08),ch2,Q(.24,.86,0),[0,ry,-.16]);
  for(const d of[-.47,.47]){B.a(rbox(.9,.42,.2,.08),ch,Q(0,.45,d),R0);B.cyl(.13,.13,.9,ch,Q(-.02,.7,d),[0,ry,PI/2],14);B.cyl(.11,.11,.02,ch2,Q(-.47,.7,d),[0,ry,PI/2],14);}
  for(const a of[-.36,.36])for(const d of[-.36,.36])B.cyl(.03,.02,.12,woodD,Q(a,.06,d),R0,8);B.a(rbox(.12,.34,.34,.06),fab(0x2a8a8a),Q(.16,.8,.14),[0,ry,-.25]);B.a(rbox(.5,.04,.62,.02),fab(0x3a6a8a),Q(.05,.73,.5),[0,ry,0]);B.a(rbox(.5,.3,.03,.015),fab(0x3a6a8a),Q(.05,.55,.62),R0);});
 B.a(rbox(.5,.32,.5,.12),fab(0x2a8a8a),[-6.55,.16,3.15]);B.cyl(.04,.04,.02,dark,[-6.55,.005,3.15],null,8);
 B.cyl(.24,.24,.55,woodD,[-8.5,.275,5.1],null,16);B.cyl(.07,.1,.3,GL(0x2a8a8a,.3),[-8.5,.7,5.1],null,12);B.cyl(.13,.2,.24,lampM,[-8.5,.95,5.1],null,16,true);glow(P,[-8.5,.95,5.1],0xffb060,1.6,.6);
 for(let i=0;i<3;i++)B.box(.18,.04,.25,[LM(0xd84a3a),LM(0x2a3a6a),LM(0xf4e8d4)][i],[-8.45,.57+i*.04,5.05],[0,i*.3,0]);
 // coffee table + mugs, books, candle
 B.box(.72,.06,1.3,wood,[-6.2,.42,0]);B.box(.62,.03,1.2,woodD,[-6.2,.15,0]);for(const a of[-.3,.3])for(const d of[-.58,.58])B.box(.05,.4,.05,woodD,[-6.2+a,.2,d]);
 for(const[d,c]of[[-.35,0xf4e8d4],[-.15,0x2a8a8a]]){B.cyl(.045,.04,.1,GL(c,.3),[-6.1,.5,d],null,12);B.tor(.03,.008,GL(c,.3),[-6.06,.5,d+.05],[0,0,0]);}
 for(let i=0;i<3;i++)B.box(.24,.04,.32,[LM(0xd84a3a),LM(0xe0a040),LM(0x2a3a6a)][i],[-6.25,.47+i*.04,.35],[0,i*.25,0]);B.cyl(.06,.06,.1,cream,[-6.35,.5,-.05],null,12);const candleC=glow(P,[-6.35,.62,-.05],0xffb050,.4,.85);
 B.cyl(.16,.12,.05,LM(0xf4e8d4),[-6.0,.47,.1],null,16);for(let i=0;i<5;i++)B.cyl(.035,.035,.012,LM(0xc8884a),[-6.0+R(-.07,.07),.5+i*.012,.1+R(-.07,.07)],null,10);
 // floor lamp by the sofa
 B.cyl(.18,.2,.04,dark,[-2.9,.02,-2.2],null,16);B.cyl(.018,.018,1.45,chrome,[-2.9,.74,-2.2],null,6);B.cyl(.2,.27,.34,lampM,[-2.9,1.55,-2.2],null,18,true);glow(P,[-2.9,1.55,-2.2],0xffb460,2.6,.55);
 const lampL=new THREE.PointLight(0xffc890,6,9,1.6);lampL.position.set(-2.9,1.45,-2.2);P.add(lampL);
 // bookshelves on the north wall
 const books=[],booksU=[];const BC=[0xd84a3a,0x2a8a8a,0xe0a040,0x2a3a6a,0x6a4030,0xf4e8d4,0x4a8a4a,0xa84a6a,0x3a6aa0,0xe8c060];
 const shelf=(x0,x1,z,ry,y0,n,dy,frameMat,bb=B,BK=books)=>{const L=x1-x0;for(let i=0;i<=Math.round(L/1.2);i++){const x=x0+i*L/Math.round(L/1.2);bb.a(new THREE.BoxGeometry(.04,n*dy+.06,.34),frameMat,ry?[z,y0+n*dy/2,x]:[x,y0+n*dy/2,z],ry?[0,PI/2,0]:null);}
  for(let l=0;l<=n;l++)B.a(new THREE.BoxGeometry(L,.03,.34),frameMat,ry?[z,y0+l*dy,(x0+x1)/2]:[(x0+x1)/2,y0+l*dy,z],ry?[0,PI/2,0]:null);
  B.a(new THREE.BoxGeometry(L,n*dy,.02),frameMat,ry?[z+(ry>0?.16:-.16),y0+n*dy/2,(x0+x1)/2]:[(x0+x1)/2,y0+n*dy/2,z-.16],ry?[0,PI/2,0]:null);
  for(let l=0;l<n;l++){let x=x0+.04;while(x<x1-.08){if(rnd()<.06){x+=R(.15,.3);continue;}const t=R(.03,.06),hh=R(.75,1.15)*(dy<.42?.8:1);const lean=rnd()<.05?.25:0;books.push(ry?[z,y0+l*dy+.015,x+t/2,1,PI/2,BC[Math.floor(R(0,10))],hh,0,lean]:[x+t/2,y0+l*dy+.015,z,1,0,BC[Math.floor(R(0,10))],hh,0,lean]);x+=t+.006;}}};
 shelf(-9.3,-4.5,-6.8,0,.04,6,.4,woodD);
 for(const x of[-8.7,-6.3,-5.1])B.sph(.08,GL([0x2a8a8a,0xe0a040,0xd84a3a][Math.floor(R(0,3))],.3),[x,1.7,-6.75]);
 // plants
 const leaf=LM(0x4a8a3a,{map:TX.leaf}),leaf2=LM(0x3a7a3a,{map:TX.leaf}),potT=GL(0xc8704a,.5);
 const plant=(x,y,z,s=1,pot=potT,bb=B)=>{bb.cyl(.22*s,.17*s,.4*s,pot,[x,y+.2*s,z],null,14);bb.cyl(.2*s,.2*s,.02,LM(0x3a2a1a),[x,y+.39*s,z],null,14);for(let i=0;i<9;i++){const a=i*2.4,r=.18*s,hh=(.55+R(0,.5))*s;bb.cyl(.008,.01,hh,leaf2,[x+Math.cos(a)*r*.4,y+.4*s+hh/2,z+Math.sin(a)*r*.4],[Math.sin(a)*.3,0,-Math.cos(a)*.3],4);
  B.sph(.16*s,i%2?leaf:leaf2,[x+Math.cos(a)*r*1.4,y+.4*s+hh,z+Math.sin(a)*r*1.4],[1.3,.25,.75].map((v,j)=>v));}};
 plant(-9.4,0,6.4,1.4);plant(-.6,0,6.3,1.2);plant(-9.4,0,-2.2,1.1);plant(9.4,0,6.4,1.2,GL(0x2a8a8a,.35));
 pic(-9.86,1.7,-5.4,.5,.6,PI/2,0);pic(-9.86,1.75,5.6,.6,.45,PI/2,1);pic(-5,2.85,6.86,.9,.25,PI,2);
 // ---------- front door corner: door, coats, boots, umbrella ----------
 B.box(1.0,2.15,.06,teal,[-1.6,1.08,6.96]);for(const y of[.55,1.45])B.box(.7,.62,.02,GL(0x237a7a,.35),[-1.6,y,6.92]);B.box(.4,.24,.02,glowM(0xffd090),[-1.6,1.95,6.92]);B.sph(.04,GL(0xd8b060,.2,.8),[-1.18,1.05,6.9]);B.box(1.2,.1,.08,frameM,[-1.6,2.2,6.95]);
 B.box(.9,.02,.55,LM(0x8a6a4a),[-1.6,.012,6.5]);B.box(.9,.04,.08,woodD,[-.4,1.75,6.95]);for(const[x,c]of[[-.65,0xe0a040],[-.3,0x2a3a6a],[0,0xa84a2a]]){B.cyl(.04,.13,.85,LM(c),[x,1.3,6.82],null,10);B.sph(.1,LM(c),[x,1.72,6.84]);}
 for(const x of[-.8,-.6]){B.box(.1,.26,.14,GL(0xffc830,.4),[x,.13,6.6]);B.box(.1,.06,.25,GL(0xffc830,.4),[x,.03,6.55]);}
 B.cyl(.12,.1,.5,GL(0x2a3a6a,.3),[-.1,.25,6.6],null,12);B.cyl(.012,.012,.9,dark,[-.12,.65,6.6],[.1,0,0],6);B.cyl(0,.12,.5,GL(0xd84a3a,.4),[-.15,.7,6.6],null,8);
 // ---------- dining nook ----------
 B.box(1.6,.06,.92,wood,[1.5,.74,4.8]);for(const a of[-.72,.72])for(const d of[-.38,.38])B.box(.06,.72,.06,woodD,[1.5+a,.36,4.8+d]);
 for(const x of[1.05,1.95])for(const s of[-1,1]){const z=4.8+s*.75;B.box(.42,.05,.42,LM(0x2a8a8a),[x,.46,z]);B.box(.42,.5,.05,woodD,[x,.74,z+s*.2]);for(const a of[-.18,.18])for(const d of[-.18,.18])B.box(.035,.45,.035,woodD,[x+a,.22,z+d]);}
 for(const[x,z]of[[1.05,4.45],[1.95,4.45],[1.05,5.15],[1.95,5.15]]){B.cyl(.14,.12,.02,white,[x,.78,z],null,16);B.cyl(.03,.025,.1,new THREE.MeshStandardMaterial({color:0xe8f4ff,transparent:true,opacity:.5,roughness:.05}),[x+.18,.82,z],null,8);}
 B.cyl(.06,.08,.22,GL(0xf4e8d4,.3),[1.5,.88,4.8],null,12);for(let i=0;i<7;i++)B.sph(.045,LM([0xe8504a,0xffc840,0xf08ab0][i%3]),[1.5+R(-.08,.08),1.02+R(0,.1),4.8+R(-.08,.08)]);
 B.cyl(.005,.005,.8,dark,[1.5,2.6,4.8],null,4);B.cyl(.06,.32,.26,GL(0x6a4030,.35,.2),[1.5,2.1,4.8],null,18,true);B.sph(.08,bulbM,[1.5,1.98,4.8]);glow(P,[1.5,1.95,4.8],0xffc070,1.6,.6);
 const dinL=new THREE.PointLight(0xffd29a,5,7,1.6);dinL.position.set(1.5,1.85,4.8);P.add(dinL);
 // ---------- kitchen ----------
 const top=LM(0xf0e8dc,{map:TX.stone}),tileT=ctex(128,128,(x,w,h)=>{x.fillStyle='#c8c0b0';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=0;c<4;c++){x.fillStyle=(r*3+c)%7===0?'#3a9a9a':'#f8f4ec';x.fillRect(c*32+(r%2)*16-16+1,r*16+1,30,14);x.fillRect(c*32+(r%2)*16+16+1,r*16+1,30,14);}},[1,1]);
 B.box(.6,.86,10.2,teal,[9.7,.47,-.5]);B.box(.56,.08,10.2,dark,[9.72,.04,-.5]);B.box(.64,.05,10.24,top,[9.68,.925,-.5]);
 for(let z=-5.6;z<=4.6;z+=.6){B.box(.01,.8,.01,dark,[9.395,.48,z]);if(z<4.5)B.box(.02,.02,.18,chrome,[9.38,.8,z+.3]);}
 B.box(.015,.62,4.45,LM(0xffffff,{map:rep(tileT,9,1.2)}),[9.99,1.26,-3.375]);B.box(.015,.62,3.45,LM(0xffffff,{map:rep(tileT,7,1.2)}),[9.99,1.26,2.875]);
 B.box(.5,.04,.8,chrome,[9.7,.95,0]);B.box(.42,.05,.7,dark,[9.7,.935,0]);B.cyl(.02,.02,.3,chrome,[9.95,1.1,0],null,8);B.cyl(.015,.015,.22,chrome,[9.85,1.25,0],[0,0,PI/2],8);
 for(let i=0;i<4;i++)B.box(.02,.18,.18,[white,LM(0xf4d8a0),white,LM(0x9ac8e0)][i],[9.6,1.05,.55+i*.06],[0,0,.25]);
 B.box(.56,.02,.8,LM(0x1a1a1c),[9.7,.955,-3]);for(const[a,d]of[[-.12,-.2],[-.12,.2],[.13,-.2],[.13,.2]])B.tor(.08,.01,LM(0x3a3a3c),[9.7+a,.97,-3+d],[PI/2,0,0]);
 B.box(.02,.42,.66,new THREE.MeshBasicMaterial({color:new THREE.Color(.7,.32,.12)}),[9.39,.45,-3]);B.box(.03,.04,.5,chrome,[9.37,.72,-3]);
 B.cyl(.16,.15,.22,chrome,[9.58,1.08,-3.2],null,18);B.cyl(.165,.165,.03,GL(0x2a8a8a,.3),[9.58,1.2,-3.2],null,18);B.sph(.03,dark,[9.58,1.23,-3.2]);B.cyl(.14,.12,.07,dark,[9.83,1.0,-2.8],null,16);B.box(.3,.025,.04,dark,[9.6,1.03,-2.8]);
 const steam=smoke(P,[9.58,1.25,-3.2],{n:8,c:0xffffff,rise:.12,spread:.05,size:.22,drift:[0,.02],op:.22,speed:.6});
 B.box(.5,.22,.9,chrome,[9.75,1.78,-3]);B.box(.3,1.3,.36,chrome,[9.85,2.55,-3]);
 for(const[z0,z1]of[[-5.6,-3.5],[-2.5,-1.4],[1.4,4.6]]){B.box(.36,.9,z1-z0,teal,[9.82,2.1,(z0+z1)/2]);for(let z=z0;z<z1-.05;z+=.6){B.box(.01,.86,.01,dark,[9.635,2.1,z]);B.box(.02,.16,.02,chrome,[9.62,1.8,z+.08]);}}
 for(let i=0;i<5;i++)B.cyl(.06,.06,.16,GL([0xd84a3a,0xf4e8d4,0xe0a040,0x2a8a8a,0xf4e8d4][i],.3),[9.85,1.04,2+i*.18],null,10);B.box(.04,.3,.45,woodD,[9.95,1.1,3.3],[0,0,.12]);
 // fridge with kid drawings + magnets
 B.box(.75,1.98,.9,GL(0xece8e0,.22,.3),[9.6,.99,-6.45]);B.box(.01,.01,.88,dark,[9.22,1.3,-6.45]);for(const y of[.9,1.7])B.box(.04,.35,.03,chrome,[9.2,y,-6.05]);
 for(let i=0;i<5;i++)B.box(.01,.2,.16,PICS[i],[9.218,1.5+(i%2)*.32,-6.7+Math.floor(i/2)*.2],[0,0,R(-.15,.15)]);
 // open shelves with jars beside the garden doors
 for(const y of[1.2,1.7,2.2]){B.box(1.1,.04,.28,woodD,[8.6,y,-6.84]);for(let i=0;i<5;i++)B.cyl(.06,.06,R(.14,.24),GL([0xe8c060,0xc8704a,0xf4e8d4,0x2a8a8a,0x9a5a3a][(i+Math.round(y*3))%5],.25),[8.2+i*.2,y+.1,-6.84],null,10);}
 {B.a(new THREE.CylinderGeometry(.6,.6,.02,32),LM(0xffffff,{map:rugR}),[6.9,.012,3.9]);
  B.a(rbox(.42,.4,.26,.03),LM(0xe8d8b8,{map:fabT}),[7.4,.2,2.9],[0,.4,0]);B.sph(.09,GL(0xd8283a,.4),[7.36,.42,2.88]);B.sph(.08,GL(0xf08a1a,.4),[7.48,.41,2.96]);B.cyl(.02,.03,.36,LM(0x5ab84a),[7.3,.5,2.95],[.2,0,.15],6);B.a(new THREE.BoxGeometry(.12,.3,.08),GL(0xf4e8d4,.3),[7.5,.5,2.8],[0,.4,0]);
  B.cyl(.012,.012,1.3,woodD,[9.2,.68,4.85],[0,0,.18],6);B.box(.3,.12,.06,LM(0xc8a060),[9.32,.06,4.85],[0,0,.18]);
  B.box(.5,.01,.35,LM(0xd84a3a,{map:fabT}),[6.2,.013,2.4],[0,.5,0]);}
 // island + stools + fruit bowl + pendants
 B.box(1.0,.88,2.6,woodD,[5.6,.44,.6]);B.box(1.25,.05,2.8,top,[5.5,.905,.6]);for(let z=-.6;z<1.9;z+=.65)B.box(.01,.75,.01,dark,[6.105,.45,z]);
 for(const z of[-.3,.6,1.5]){B.cyl(.2,.2,.06,cocoa2,[4.65,.75,z],null,16);B.cyl(.03,.03,.72,chrome,[4.65,.37,z],null,8);B.tor(.15,.012,chrome,[4.65,.3,z],[PI/2,0,0]);B.cyl(.18,.2,.03,dark,[4.65,.015,z],null,16);}
 B.a(new THREE.SphereGeometry(.22,20,10,0,PI*2,PI/2,PI/2),GL(0xf4e8d4,.25),[5.7,1.12,.15]);
 for(let i=0;i<9;i++){const a=i*2.3,r=R(.02,.13);B.sph(i%3===0?.055:.05,GL([0xf08a1a,0xd8283a,0x7ac83a][i%3],.35,.05),[5.7+Math.cos(a)*r,.98+(i>5?.06:0),.15+Math.sin(a)*r]);}
 for(let k=0;k<3;k++)B.a(new THREE.TorusGeometry(.12,.02,6,10,PI*.75),GL(0xffd23a,.4),[5.7,1.02+k*.02,.12+k*.03],[PI/2-.3,0,.8+k*.2]);
 B.box(.3,.02,.45,wood,[5.4,.94,1.1]);B.sph(.1,LM(0xc8884a),[5.4,.98,1.1],[1.4,.7,1]);B.cyl(.05,.05,.28,GL(0x2a8a8a,.25),[5.75,1.06,1.65],null,12);for(let i=0;i<5;i++)B.sph(.04,LM([0xffc840,0xe8504a][i%2]),[5.75+R(-.05,.05),1.24+R(0,.08),1.65+R(-.05,.05)]);
 for(const z of[-.1,1.3]){B.cyl(.005,.005,.95,dark,[5.6,2.55,z],null,4);B.sph(.15,new THREE.MeshBasicMaterial({color:new THREE.Color(1.4,1.05,.6)}),[5.6,1.98,z]);B.cyl(.05,.05,.06,GL(0xd8b060,.2,.8),[5.6,2.12,z],null,10);glow(P,[5.6,1.98,z],0xffc070,1.4,.55);}
 const kitL=new THREE.PointLight(0xffe0b8,6,8,1.6);kitL.position.set(5.6,1.8,.6);P.add(kitL);
 // ---------- staircase (block steps rising east along the north wall), balustrade, gallery wall ----------
 const NS=16,RS=F/17,RUN=.3,SX=-.8,SZ0=-6.97,SZ1=-5.85,SZC=(SZ0+SZ1)/2,ra=RS/RUN;
 const panT=ctex(128,128,(x,w,h)=>{x.fillStyle='#f2e6d0';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,90,60,.35)';x.lineWidth=3;x.strokeRect(10,10,108,108);x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=2;x.strokeRect(14,14,100,100);},[1,1]);
 const panM=LM(0xffffff,{map:rep(panT,1,1)}),riserM=LM(0xfaf4e8),treadM=LM(0x8a5a3a,{map:TX.wood});
 // solid stepped base (panelled side under the stairs), white risers, oak treads with nosing on top
 for(let i=0;i<NS;i++){const x=SX+i*RUN+RUN/2,h=(i+1)*RS;B.a((()=>{const g=new THREE.BoxGeometry(RUN,h-.04,SZ1-SZ0),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*RUN/.6,uv.getY(k)*(h-.04)/.6);return g;})(),panM,[x,(h-.04)/2,SZC]);
  B.box(.02,RS-.04,SZ1-SZ0-.02,riserM,[x-RUN/2+.01,h-RS/2-.02,SZC]);B.box(RUN+.04,.045,SZ1-SZ0+.05,treadM,[x-.015,h-.0225,SZC+.01]);}
 const runT=ctex(64,64,(x,w,h)=>{x.fillStyle='#a8402a';x.fillRect(0,0,w,h);x.fillStyle='#e8b060';x.fillRect(5,0,4,h);x.fillRect(w-9,0,4,h);x.fillStyle='#2a7a7a';x.fillRect(14,0,w-28,h);x.fillStyle='#e8b060';for(let i=0;i<h;i+=16){x.beginPath();x.moveTo(w/2,i);x.lineTo(w-18,i+8);x.lineTo(w/2,i+16);x.lineTo(18,i+8);x.fill();}},[1,1]);const runM=LM(0xffffff,{map:runT});
 for(let i=0;i<NS;i++){const x=SX+i*RUN+RUN/2,h=(i+1)*RS;B.box(RUN-.02,.012,.66,runM,[x-.01,h+.006,SZC]);B.box(.012,RS-.03,.66,runM,[x-RUN/2+.025,h-RS/2,SZC]);B.cyl(.008,.008,.72,GL(0xd8b060,.2,.8),[x-RUN/2+.035,h+.01,SZC],[PI/2,0,0],6);}
 {const ceilLamp=new THREE.MeshBasicMaterial({color:new THREE.Color(1.15,.95,.7)});B.cyl(.22,.26,.08,GL(0xd8b060,.25,.6),[-1.6,2.96,-5.4],null,20);B.cyl(.2,.2,.02,ceilLamp,[-1.6,2.91,-5.4],null,20);glow(P,[-1.6,2.86,-5.4],0xffd08a,1.2,.4);const sL=new THREE.PointLight(0xffd8a8,5,7,1.6);sL.position.set(-1.4,2.6,-5.6);P.add(sL);
  B.box(.16,.26,.1,GL(0xd8b060,.25,.6),[1.9,2.35,-6.93]);B.cyl(.07,.1,.16,lampM,[1.9,2.5,-6.86],null,12,true);glow(P,[1.9,2.5,-6.85],0xffc070,.9,.45);
  B.box(1.1,.02,1.6,LM(0xffffff,{map:rugT}),[-1.9,.012,-5.9]);}
 const yr=x=>(x-SX)*ra+RS+.88;// handrail centre line
 const hl=Math.hypot(NS*RUN,NS*RS),ha=Math.atan2(RS,RUN);
 // closed stringer on the open side, following the nosings
 B.a(new THREE.BoxGeometry(hl+.25,.34,.06),woodD,[SX+NS*RUN/2-.05,NS*RS/2+RS-.12,SZ1+.035],[0,0,ha]);
 // balusters stand on the treads and reach the rail
 for(let i=0;i<NS;i++)for(const f of[.27,.73]){const x=SX+i*RUN+RUN*f,h=(i+1)*RS,top=yr(x)-.04;B.box(.035,top-h,.035,white,[x,h+(top-h)/2,SZ1-.07]);}
 // handrail from the bottom newel to the top newel (stops well below the upstairs ceiling)
 const rx0=SX-.05,rx1=SX+NS*RUN+.06,rl=(rx1-rx0)/Math.cos(ha);B.a(new THREE.BoxGeometry(rl,.075,.09),woodD,[(rx0+rx1)/2,yr((rx0+rx1)/2)+.0,SZ1-.07],[0,0,ha]);
 B.box(.13,yr(rx0)+.1,.13,woodD,[rx0,(yr(rx0)+.1)/2,SZ1-.07]);B.sph(.085,woodD,[rx0,yr(rx0)+.16,SZ1-.07]);
 B.box(.13,1.15,.13,woodD,[rx1,F+.575,SZ1-.07]);B.sph(.085,woodD,[rx1,F+1.2,SZ1-.07]);
 // cupboard door under the high end of the stairs + fascia trim round the stair opening
 B.box(.7,1.5,.03,LM(0xece0c8),[2.9,.78,SZ1+.02]);B.box(.78,.06,.04,woodD,[2.9,1.55,SZ1+.03]);B.sph(.03,GL(0xd8b060,.2,.8),[3.15,.8,SZ1+.05]);
 B.box(.06,.3,2.8,woodD,[.17,3.13,-5.6]);B.box(3.86,.3,.06,woodD,[2.1,3.13,-4.17]);

 for(let i=0;i<6;i++){const x=-.2+i*.75,y=1.45+(x+.8)*RS/RUN;pic(x,y,-6.98,R(.3,.5),R(.3,.45),0,i);}
 // gallery rail around the void (upstairs)
 U.box(3.9,.07,.08,woodD,[2.1,F+.95,-4.2]);U.box(.08,.07,2.8,woodD,[.2,F+.95,-5.6]);for(let x=.25;x<4;x+=.13)U.box(.03,.92,.03,white,[x,F+.46,-4.2]);for(let z=-6.9;z<-4.2;z+=.13)U.box(.03,.92,.03,white,[.2,F+.46,z]);
 for(const p of[[.2,-4.2],[4,-4.2]])U.box(.12,1.05,.12,woodD,[p[0],F+.52,p[1]]);
 // ---------- upstairs: divider wall with a door, kid room, landing ----------
 const wallK=LM(0xffffff,{map:rep(kidT,4,2)});
 U.box(.15,H1,8.6,wallUpM,[0,F+H1/2,-2.7]);U.box(.15,H1,4.4,wallUpM,[0,F+H1/2,4.8]);U.box(.15,H1-2.15,1,wallUpM,[0,F+2.15+(H1-2.15)/2,2.1]);
 U.box(.03,H1-.1,8.5,wallK,[-.09,F+H1/2,-2.7]);U.box(.03,H1-.1,4.3,wallK,[-.09,F+H1/2,4.8]);
 U.box(.06,2.2,.08,frameM,[-.1,F+1.1,1.6]);U.box(.06,2.2,.08,frameM,[-.1,F+1.1,2.6]);U.box(.06,.08,1.1,frameM,[-.1,F+2.18,2.1]);U.box(.9,2.05,.05,LM(0xf4e8d4),[-.45,F+1.03,1.17],[0,-.9,0]);
 // kid bed + bear + night light
 const duvT=ctex(256,256,(x,w,h)=>{x.fillStyle='#2a3a6a';x.fillRect(0,0,w,h);x.fillStyle='#ffd25a';for(let i=0;i<26;i++){const a=R(0,w),b=R(0,h),r=R(5,10);x.beginPath();for(let k=0;k<10;k++){const q=k*PI/5,rr=k%2?r*.45:r;x.lineTo(a+Math.cos(q)*rr,b+Math.sin(q)*rr);}x.fill();}x.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<60;i++){x.beginPath();x.arc(R(0,w),R(0,h),1.5,0,7);x.fill();}},[1,1]);
 const duv=LM(0xffffff,{map:duvT});
 U.box(1.25,.28,2.15,LM(0xf4e8d4),[-8.3,F+.24,-5.85]);U.box(1.3,1.0,.08,GL(0x2a8a8a,.35),[-8.3,F+.6,-6.92]);U.sph(.25,GL(0x2a8a8a,.35),[-8.3,F+1.1,-6.92],[2.4,.8,.3]);
 U.box(1.12,.2,2.0,white,[-8.3,F+.48,-5.85]);U.box(1.18,.08,1.5,duv,[-8.3,F+.62,-5.5]);for(const s of[-1,1])U.box(.03,.38,1.5,duv,[-8.3+s*.59,F+.46,-5.5]);U.box(1.18,.38,.03,duv,[-8.3,F+.46,-4.74]);
 U.box(.72,.14,.42,white,[-8.3,F+.65,-6.55],[.25,0,0]);const bear=LM(0xb8783a),bearL=LM(0xe8c090);U.sph(.15,bear,[-8.05,F+.76,-6.3]);U.sph(.11,bear,[-8.05,F+.97,-6.35]);for(const s of[-1,1]){U.sph(.045,bear,[-8.05+s*.08,F+1.06,-6.37]);U.sph(.05,bear,[-8.05+s*.13,F+.73,-6.2]);}U.sph(.045,bearL,[-8.05,F+.95,-6.25]);
 U.box(.45,.5,.4,LM(0xf4e8d4),[-7.3,F+.25,-6.7]);U.cyl(.02,.03,.14,white,[-7.3,F+.57,-6.7],null,8);U.a(new THREE.SphereGeometry(.13,16,8,0,PI*2,0,PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(1.05,.78,.45)}),[-7.3,F+.62,-6.7]);
 glow(UG,[-7.3,F+.68,-6.7],0xffa850,.7,.35);const nightL=new THREE.PointLight(0xffa860,4,6,1.6);nightL.position.set(-7.3,F+.75,-6.4);UG.add(nightL);
 // rainbow rug, toys, toy box
 const rugK=ctex(256,256,(x,w,h)=>{['#e8504a','#f0a030','#ffd23a','#5ab84a','#3a8ad8','#8a5ad8','#f4e8d4'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(128,128,128-i*17,0,7);x.fill();});},[1,1]);
 U.a(new THREE.CylinderGeometry(1.35,1.35,.02,48),LM(0xffffff,{map:rugK}),[-5,F+.012,-.5]);
 {const st=ctex(128,128,(x,w,h)=>{['#3a8ad8','#f4e8d4','#5ab84a','#f4e8d4','#ffd23a','#f4e8d4','#e8504a','#f4e8d4'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,i*16,w,16);});x.fillStyle='#f4e8d4';for(let i=0;i<w;i+=8){x.fillRect(i,0,4,4);x.fillRect(i,h-4,4,4);}},[1,1]);
  U.box(2.3,.02,1.5,LM(0xffffff,{map:st}),[-4.3,F+.011,-3.1],[0,.25,0]);
  U.a(rbox(.9,.42,.9,.2,5),fab(0xe8504a),[-5.2,F+.21,-3.5],[0,.4,0]);U.a(rbox(.5,.3,.2,.1),fab(0xf4e8d4),[-5.3,F+.5,-3.75],[-.4,.4,0]);
  const bc=[0xe8504a,0x3a8ad8,0xffd23a,0x5ab84a,0x8a5ad8];for(let i=0;i<9;i++){const tw=i<4;U.box(.16,.16,.16,GL(bc[i%5],.4),tw?[-3.6,F+.08+i*.16,-2.7]:[-3.9+R(-.5,.5),F+.08,-3.2+R(-.4,.4)],[0,R(0,1.5),0]);}
  U.box(.42,.14,.2,GL(0x3a8ad8,.3),[-4.7,F+.12,-2.5],[0,.7,0]);U.box(.22,.13,.18,GL(0xffd23a,.3),[-4.62,F+.24,-2.55],[0,.7,0]);for(const a of[-.13,.13])for(const d of[-.1,.1])U.a(new THREE.CylinderGeometry(.055,.055,.04,12).rotateX(PI/2),LM(0x2a2a2a),[-4.7+a*Math.cos(.7)+d*Math.sin(.7),F+.055,-2.5-a*Math.sin(.7)+d*Math.cos(.7)],[0,.7,0]);
  U.sph(.14,GL(0x5ab84a,.3),[-3.2,F+.14,-3.6]);U.box(.3,.04,.22,GL(0xd84a3a,.5),[-4.9,F+.03,-2.9],[0,-.3,0]);U.box(.28,.04,.2,GL(0x3a8ad8,.5),[-4.88,F+.07,-2.9],[0,-.1,0]);}

 const TC=[0xe8504a,0xf0a030,0xffd23a,0x5ab84a,0x3a8ad8,0x8a5ad8];
 {// play kitchen + floor cushions + rocking horse by the divider wall
  const pk=LM(0xf4e8d4),pkT=GL(0x2a8a8a,.35);U.box(.45,.9,1.1,pk,[-.4,F+.45,-1.2]);U.box(.47,.05,1.12,pkT,[-.4,F+.92,-1.2]);for(const d of[-.25,.25])U.tor(.1,.02,LM(0x30303a),[-.4,F+.95,-1.2+d],[PI/2,0,0]);U.box(.02,.4,.45,pkT,[-.64,F+.45,-1.42]);U.box(.02,.4,.45,GL(0xe8504a,.35),[-.64,F+.45,-.96]);for(const d of[-1.42,-.96])U.sph(.03,chrome,[-.66,F+.6,d+.15]);U.box(.3,.5,.02,pk,[-.4,F+1.2,-1.74]);U.cyl(.06,.05,.1,GL(0xe8504a,.3),[-.38,F+1.0,-.9],null,12);
  U.a(rbox(.6,.18,.6,.08),fab(0xffd23a),[-1.4,F+.09,-.2],[0,.3,0]);U.a(rbox(.55,.16,.55,.08),fab(0x3a8ad8),[-1.45,F+.08,.6],[0,-.4,0]);U.a(rbox(.5,.14,.5,.07),fab(0xe8504a),[-1.38,F+.24,-.15],[0,.9,0]);
  const hz=GL(0xf0a030,.4);U.a(new THREE.TorusGeometry(.5,.035,6,24,PI*.6).rotateZ(PI*1.2),GL(0xb0703a,.4),[-1.9,F+.52,2.2],[0,PI/2,0]);U.a(new THREE.TorusGeometry(.5,.035,6,24,PI*.6).rotateZ(PI*1.2),GL(0xb0703a,.4),[-2.1,F+.52,2.2],[0,PI/2,0]);
  U.sph(.18,hz,[-2.0,F+.42,2.2],[1,.8,1.7]);U.sph(.11,hz,[-2.0,F+.64,2.52],[.8,1,1.3]);U.box(.04,.16,.18,GL(0x6a4030,.4),[-2.0,F+.62,2.36]);U.box(.24,.04,.2,GL(0xe8504a,.4),[-2.0,F+.56,2.15]);}
 for(let i=0;i<14;i++)U.box(.11,.11,.11,GL(TC[i%6],.35),[-5.4+R(-.7,.7),F+.075+(i>10?.11:0),-.6+R(-.6,.6)],[0,R(0,1.5),0]);
 U.sph(.14,GL(0xe8504a,.3),[-4.2,F+.15,.6]);U.tor(.1,.02,GL(0xffd23a,.3),[-4.2,F+.15,.6],[0,.6,0]);
 for(let i=0;i<5;i++)U.tor(.1-i*.015,.03,GL(TC[i],.3),[-6.3,F+.04+i*.055,.4],[PI/2,0,0]);U.cyl(.012,.012,.32,woodD,[-6.3,F+.16,.4],null,6);
 place(-4.6,-1.2,.5,(Q,R0)=>{U.box(.34,.1,.16,GL(0x3a8ad8,.3),Q(0,F+.08,0),R0);U.box(.16,.08,.14,GL(0xf4e8d4,.1,.3),Q(-.03,F+.16,0),R0);for(const a of[-.11,.11])for(const d of[-.09,.09])U.a(new THREE.CylinderGeometry(.04,.04,.03,10).rotateX(PI/2),dark,Q(a,F+.04,d),R0);});
 U.box(.9,.5,.5,GL(0xe8504a,.35),[-2.0,F+.25,-6.4]);U.box(.92,.04,.5,GL(0xffd23a,.35),[-2.0,F+.68,-6.6],[-1.1,0,0]);for(let i=0;i<5;i++)U.sph(.08,GL(TC[i],.35),[-2.3+i*.14,F+.52,-6.35]);
 U.cyl(.05,.05,.4,GL(0xf4e8d4,.3),[-1.6,F+.72,-6.35],[.3,0,.2],10);U.cyl(0,.05,.14,GL(0xe8504a,.3),[-1.55,F+.98,-6.42],[.3,0,.2],10);
 // desk at the window + lamp + drawings
 U.box(1.4,.04,.6,LM(0xf4e8d4),[-5,F+.72,6.45]);for(const a of[-.65,.65])U.box(.04,.7,.56,LM(0xf4e8d4),[-5+a,F+.35,6.45]);U.box(.4,.04,.4,GL(0x2a8a8a,.35),[-5,F+.42,5.75]);U.box(.4,.45,.04,GL(0x2a8a8a,.35),[-5,F+.66,5.55]);for(const a of[-.17,.17])for(const d of[-.17,.17])U.box(.03,.4,.03,GL(0x2a8a8a,.35),[-5+a,F+.2,5.75+d]);
 U.cyl(.07,.08,.03,GL(0xffd23a,.35),[-5.5,F+.755,6.55],null,12);U.cyl(.012,.012,.32,GL(0xffd23a,.35),[-5.5,F+.9,6.55],[0,0,.3],6);U.cyl(.03,.08,.1,new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1.2,.7)}),[-5.42,F+1.06,6.5],[0,0,-.6],12,true);glow(UG,[-5.4,F+1.03,6.5],0xffd080,1.2,.6);
 for(let i=0;i<3;i++)U.box(.3,.005,.21,PICS[i],[-4.8+i*.12,F+.745+i*.004,6.4],[0,R(-.3,.3),0]);U.cyl(.04,.04,.1,LM(0xd84a3a),[-4.45,F+.79,6.6],null,10);for(let i=0;i<5;i++)U.cyl(.006,.006,.14,LM(TC[i]),[-4.45+R(-.02,.02),F+.86,6.6+R(-.02,.02)],[R(-.2,.2),0,R(-.2,.2)],4);
 U.sph(.11,GL(0x3a8ad8,.3),[-5.55,F+.95,6.25]);U.cyl(.03,.04,.12,woodD,[-5.55,F+.8,6.25],null,8);
 // wall shelves with plush toys, teepee with fairy lights, bunting, wardrobe
 for(const z of[-3.3,3.3])for(const y of[1.4,2.0]){U.box(.26,.04,1.4,LM(0xf4e8d4),[-9.85,F+y,z]);for(let i=0;i<3;i++){const c=TC[(i+(z>0?3:0)+(y>1.5?1:0))%6];U.sph(.09,GL(c,.5),[-9.82,F+y+.11,z-.4+i*.4]);U.sph(.06,GL(c,.5),[-9.82,F+y+.24,z-.4+i*.4]);}}
 U.a(new THREE.ConeGeometry(.95,2.1,6,1,true),new THREE.MeshLambertMaterial({color:0xf4e8d4,side:THREE.DoubleSide}),[-8.6,F+1.05,5.5]);for(let i=0;i<4;i++){const a=i*PI/2+.4;U.cyl(.015,.015,.5,woodD,[-8.6+Math.cos(a)*.1,F+2.25,5.5+Math.sin(a)*.1],[Math.sin(a)*.3,0,-Math.cos(a)*.3],5);}U.box(.4,.06,.4,LM(0x2a8a8a),[-8.6,F+.03,5.5]);
 const fairy=[];for(let i=0;i<14;i++){const a=i/14*PI*2,y=F+.4+i*.09;fairy.push(glow(UG,[-8.6+Math.cos(a)*(.98-(i*.09)*.45),y,5.5+Math.sin(a)*(.98-(i*.09)*.45)],[0xffd080,0xff9a80,0xa0e0ff][i%3],.35,.9));}
 const tri=new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-.09,0),new THREE.Vector2(.09,0),new THREE.Vector2(0,-.2)]));
 const bY=i=>F+2.72-Math.sin(i/21*PI)*.45,strM=LM(0xf4e8d4);for(let i=0;i<22;i++){const x=-9.7+i*.42,y=bY(i);U.a(tri,new THREE.MeshLambertMaterial({color:TC[i%6],side:THREE.DoubleSide}),[x,y,-3.2]);}for(let i=-1;i<22;i++){const x0=-9.7+i*.42,x1=x0+.42,y0=i<0?F+2.8:bY(i),y1=bY(i+1),L=Math.hypot(.42,y1-y0);U.a(new THREE.CylinderGeometry(.008,.008,L,5).rotateZ(PI/2),strM,[(x0+x1)/2,(y0+y1)/2+.005,-3.2],[0,0,Math.atan2(y1-y0,.42)]);}U.box(.04,.12,.04,woodD,[-9.88,F+2.8,-3.2]);
 U.box(.6,2.1,1.2,LM(0xf4e8d4),[-.45,F+1.05,4.6]);U.box(.02,1.9,.01,dark,[-.76,F+1.05,4.6]);for(const d of[-.08,.08])U.box(.02,.2,.03,chrome,[-.77,F+1.05,4.6+d]);
 const starM=glowM(0xfff0b0);for(let i=0;i<24;i++)U.box(.06,.01,.06,starM,[R(-9.5,-.5),F+H1-.02,R(-6.5,6.5)],[0,R(0,1),0]);
 // landing: bookcase, reading corner, runner, laundry, plant, door, pictures
 shelf(-5,-2.6,9.82,PI/2,.0+F,5,.4,LM(0xf4e8d4),U,booksU);
 U.box(5,.02,1.1,LM(0xffffff,{map:rugT}),[6.6,F+.012,-1.2]);
 U.sph(.5,LM(0xe0a040),[7.8,F+.32,4.8],[1.1,.65,1]);U.sph(.32,LM(0x2a8a8a),[6.8,F+.12,5.4],[1.2,.35,1.2]);
 U.cyl(.22,.22,.5,woodD,[9.3,F+.25,5.9],null,14);U.cyl(.06,.09,.25,GL(0xf4e8d4,.3),[9.3,F+.62,5.9],null,10);U.cyl(.12,.18,.22,lampM,[9.3,F+.85,5.9],null,14,true);glow(UG,[9.3,F+.85,5.9],0xffb460,1.6,.6);
 const landL=new THREE.PointLight(0xffc890,5,8,1.6);landL.position.set(8.8,F+1.2,5);UG.add(landL);
 U.cyl(.28,.24,.5,LM(0xc8a070,{map:TX.wood}),[5.4,F+.25,-6.5],null,14);for(let i=0;i<4;i++)U.box(.3,.06,.25,LM(TC[i]),[5.4+R(-.1,.1),F+.5+i*.03,-6.5],[R(-.2,.2),R(0,2),0]);
 plant(9.35,F,-6.4,1.1,potT,U);plant(4.5,F,6.4,1,potT,U);
 U.box(1.0,2.1,.06,LM(0xf4e8d4),[7.6,F+1.05,-6.96]);U.box(1.12,.08,.08,frameM,[7.6,F+2.12,-6.95]);U.sph(.04,chrome,[7.2,F+1.0,-6.9]);
 pic(9.86,F+1.6,1.6,.7,.5,-PI/2,1,woodD,U);pic(9.86,F+1.5,3.2,.4,.5,-PI/2,3,woodD,U);pic(2.5,F+1.65,6.86,.8,.6,PI,0,woodD,U);pic(-9.86,F+1.8,-1.8,.5,.5,PI/2,2,woodD,U);pic(-5,F+1.9,-6.86,.7,.5,0,1,woodD,U);
 // instanced books
 scat(P,new THREE.BoxGeometry(.045,.24,.2).translate(0,.12,0),GL(0xffffff,.55,.05),books.length,i=>{const b=books[i];return[b[0],b[1],b[2],1,b[4],b[5],b[6],0,b[8]];});
 // ---------- outside: wet street, lit houses, lamps, trees, cars, rain ----------
 terra(P,{w:500,d:500,cx:0,cz:0,sx:60,sz:60,h:()=>-.16,col:(x,z)=>nz(x*3,z*3)>.4?0x2e4232:0x283a2e,tex:TX.grass,rep:120});
 const pave=LM(0x6a6e78,{map:rep(TXS.pave,40,1)}),asph=GL(0x20242c,.12,.35,{map:rep(TX.ballast,60,3),envMapIntensity:.3});
 B.box(300,.08,2.2,pave,[0,-.1,16.3]);B.box(300,.14,.2,LM(0x8a8e96),[0,-.08,17.4]);B.a(new THREE.BoxGeometry(300,.04,9.2),asph,[0,-.14,22]);B.box(300,.08,2.2,pave,[0,-.1,27.7]);
 for(let x=-148;x<150;x+=7)B.box(3,.01,.16,LM(0xd8d0b0),[x,-.115,22]);
 const pud=ctex(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,200,120,.55)');g.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
 const pudM=new THREE.MeshBasicMaterial({map:pud,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
 B.box(1.3,.04,7.4,LM(0x7a7e88,{map:rep(TXS.pave,1,5)}),[-1.6,-.12,11.2]);B.box(20.6,.06,.4,LM(0x5a5e66),[0,-.13,7.4]);
 const hedge=LM(0x2a4a32,{map:TX.leaf});B.box(12.4,.9,.7,hedge,[-8.8,.3,14.5]);B.box(12.4,.9,.7,hedge,[6,.3,14.5]);
 for(const z of[9.5,12.8]){B.cyl(.05,.06,.7,dark,[-.75,.2,z],null,6);B.box(.2,.2,.2,lampM,[-.75,.62,z]);glow(P,[-.75,.62,z],0xffc070,1.2,.7);}
 B.cyl(.05,.05,1.1,dark,[1.2,.4,14.4]);B.box(.3,.25,.45,GL(0x2a3a6a,.3),[1.2,1.05,14.4]);
 // lamp posts
 const lamps=[-48,-24,1,26,50];for(const x of lamps){B.cyl(.08,.12,5.4,GL(0x1e242c,.4,.6),[x,2.6,16.9],null,8);B.box(.06,.06,.9,GL(0x1e242c,.4,.6),[x,5.3,17.3]);B.box(.4,.2,.5,GL(0x1e242c,.4,.6),[x,5.25,17.75]);B.box(.34,.06,.42,glowM(0xffd090),[x,5.12,17.75]);glow(P,[x,5.05,17.75],0xffc070,4,.55);
  const pm=new THREE.Mesh(new THREE.PlaneGeometry(9,9).rotateX(-PI/2),pudM);pm.position.set(x,-.1,19.5);P.add(pm);}
 const stL=new THREE.PointLight(0xffc888,30,9.5,1.4);stL.position.set(1,4.6,18.2);P.add(stL);
 // houses across the street + neighbours (lit windows)
 const hw=[LM(0x3e4a66),LM(0x4a4a5e),LM(0x3a5060),LM(0x5a4a50),LM(0x4a5670)],hr=LM(0x2a2e3a,{map:rep(TXS.shingle,.5,.5)});
 const winDk=LM(0xffffff,{map:ctex(128,128,(x,w,h)=>{x.fillStyle='#4a5068';x.fillRect(0,0,w,h);x.fillStyle='#141c2c';x.fillRect(12,12,104,104);x.fillStyle='#4a5068';x.fillRect(60,8,8,112);x.fillRect(8,60,112,8);})});
 for(let i=0;i<9;i++){const x=-64+i*16+R(-1.5,1.5);gable(B,x,-.16,38+R(-1,1),R(9,11),8,R(5,6),hw[i%5],hr,PI,{door:R(-1.5,1.5),chim:rnd()<.6,rh:R(2.4,3.2),winM:rnd()<.75?WIN.lit:winDk,floors:2});}
 for(const s of[-1,1])gable(B,s*25,-.16,0,10,12,5.8,hw[s>0?2:0],hr,s*PI/2,{door:0,chim:1,rh:3,winM:WIN.lit,floors:2});
 for(let i=0;i<5;i++)gable(B,-36+i*18,-.16,-36,R(9,11),8,R(5,6),hw[(i+2)%5],hr,0,{door:0,chim:rnd()<.5,rh:2.8,winM:rnd()<.6?WIN.lit:winDk,floors:2});
 for(let x=-15;x<=15;x+=.25)B.box(.12,1.6,.04,LM(0x4a3a30,{map:TX.wood}),[x,.62,-16]);for(const s of[-1,1])for(let z=-16;z<14;z+=.25)B.box(.04,1.6,.12,LM(0x4a3a30,{map:TX.wood}),[s*15,.62,z]);
 B.box(3,2.4,2.4,LM(0x3a4a5a,{map:TX.wood}),[-10,1.04,-13.5]);B.a(new THREE.BoxGeometry(3.4,.1,2.8),hr,[-10,2.3,-13.5],[.15,0,0]);
 const tl=[];for(let i=0;i<12;i++){const x=-70+i*13+R(-2,2);if(Math.abs(x+1.6)<3)continue;tl.push([x,-.16,R(29.5,31),R(.9,1.2),R(0,6),[0x2a4a3a,0x2e4e36,0x344e3a][i%3]]);}
 for(let i=0;i<30;i++){const x=R(-60,60),z=rnd()<.5?R(-30,-18):R(-60,-45);if(Math.abs(x)<16&&z>-17)continue;tl.push([x,-.16,z,R(1,1.5),R(0,6),[0x2a4a3a,0x2e4e36][i%2]]);}
 tl.push([-12,-.16,-10,1.2,0,0x2e4e36],[12,-.16,-11,1.1,2,0x2a4a3a],[11,-.16,11,.9,1,0x2e4e36]);trees(P,tl);
 const car=(x,z,ry,col,par)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],R0=[0,ry,0],m=GL(col,.18,.4),b=par||B;b.box(4.2,.62,1.8,m,Q(0,.5,0),R0);b.box(2.3,.6,1.6,m,Q(-.2,1.08,0),R0);b.box(2.34,.46,1.64,GL(0x0e141e,.05,.5),Q(-.2,1.1,0),R0);
  for(const a of[-1.35,1.35])for(const d of[-.85,.85])b.a(new THREE.CylinderGeometry(.33,.33,.24,14).rotateX(PI/2),LM(0x111111),Q(a,.2,d),R0);for(const d of[-.6,.6]){b.box(.06,.15,.38,glowM(par?0xfff0c0:0x8a8a80),Q(2.11,.62,d),R0);b.box(.06,.14,.36,glowM(par?0xff2a1a:0x5a1a14),Q(-2.11,.64,d),R0);}};
 car(9,19.2,0,0x7a2a2a);car(-22,19.2,0,0x2a3a5a);car(-40,24.8,PI,0x3a4a3a);
 const mv=new Bld();car(0,0,PI,0xc8ccd4,mv);const mover=mv.done(P,INK1);const hg=[glow(mover,[-2.4,.6,.6],0xfff0c0,2.2,.8),glow(mover,[-2.4,.6,-.6],0xfff0c0,2.2,.8),glow(mover,[2.2,.62,.6],0xff3020,.8,.8),glow(mover,[2.2,.62,-.6],0xff3020,.8,.8)];
 // rain: world-fixed streaks outside the house, splashes on the street
 const N=11000,rp=new Float32Array(N*3);for(let i=0;i<N;i++){let x,z;if(i<N*.55){x=R(-30,30);z=R(-22,34);}else{x=R(-90,90);z=R(-70,80);}rp.set([x,R(0,20),z],i*3);}
 const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(rp,3));
 const rainM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},map:{value:dotTx}},
  vertexShader:`uniform float t;varying float a;void main(){vec3 p=position;float sp=.8+.4*fract(p.x*7.13+p.z*3.1);p.y=mod(p.y-t*13.*sp,20.)-.3;p.x+=p.y*.06;
   a=(abs(p.x)<10.45&&abs(p.z)<7.45&&p.y<6.6)?0.:1.;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(.5*1400./max(-mv.z,.3),2.,160.);a*=smoothstep(.6,2.5,-mv.z)*(1.-smoothstep(40.,90.,-mv.z));}`,
  fragmentShader:`varying float a;void main(){vec2 uv=gl_PointCoord;float k=1.-smoothstep(.02,.06,abs(uv.x-.5));k*=1.-abs(uv.y-.5)*2.;gl_FragColor=vec4(.75,.82,.95,k*.42*a);if(gl_FragColor.a<.01)discard;}`});
 const rain=new THREE.Points(rg,rainM);rain.frustumCulled=false;P.add(rain);
 const spl=[];for(let i=0;i<40;i++){const s=glow(P,[R(-20,20),-.05,R(16,28)],0xc8d8f0,.25,0);s.u=R(0,1);spl.push(s);}
 B.done(P,INK1,[hidM,roofM,floorM,lampM,bulbM,curtA,curtT,curtN]);U.done(UG,INK1,[upFloor,lampM,bulbM,starM,curtT,curtN,hidM]);
 const bkG=new THREE.BoxGeometry(.045,.24,.2).translate(0,.12,0);scat(UG,bkG,GL(0xffffff,.55,.05),booksU.length,i=>{const b=booksU[i];return[b[0],b[1],b[2],1,b[4],b[5],b[6],0,b[8]];});
 S.tick=t=>{rainM.uniforms.t.value=t;
  const fk=.75+.2*Math.sin(t*9.1)+.12*Math.sin(t*23.7)+.08*Math.sin(t*5.3);fireL.intensity=2.9*fk;fireG.material.opacity=.24*fk+.06;fireG2.material.opacity=.07*fk;
  flames.forEach(m=>{const[ph,w,hh,k]=m.u,q=.78+.22*Math.sin(t*(8+k*2)+ph)+.12*Math.sin(t*19+ph*3);m.scale.set(w*(.9+.15*Math.sin(t*13+ph)),hh*q,w*.8*(.9+.15*Math.cos(t*11+ph)));m.rotation.z=.16*Math.sin(t*4.3+ph)+.05*Math.sin(t*11+ph);m.rotation.x=.12*Math.sin(t*3.7+ph*2);});
  [...candleF,candleC].forEach((g,i)=>g.material.opacity=.7+.2*Math.sin(t*13+i*2));fairy.forEach((g,i)=>g.material.opacity=.55+.4*Math.sin(t*2+i*1.7));steam(t);
  const mx=70-fr(t/12)*140;mover.position.set(mx,0,24.6);
  spl.forEach(s=>{const k=fr(t*1.6+s.u*7);s.material.opacity=k<.25?(.25-k)*2.4:0;s.scale.setScalar(.15+k*.6);const n=Math.floor(t*1.6+s.u*7);s.position.set(-20+40*fr(Math.sin(n*12.9+s.u*78)*437.5),-.05,16+12*fr(Math.sin(n*7.3+s.u*31)*917.1));});
  const cut=camera.position.y>F+H1+.1;up.visible=!cut;UG.visible=!cut;BG.visible=!cut;};
 S.spots={living:[-5,0,2.6],fireside:[-7.8,0,1.6],sofa:[-3.7,0,0],window:[-5,0,5.8],kitchen:[4.4,0,3.2],island:[4.1,0,.6],dining:[1.5,0,3.6],stairsFoot:[-1.6,0,-4.9],landing:[6,F,-1.5],kidRoom:[-4,F,1.5],kidBed:[-7.2,F,-4.5]};
 S.cams={
  livingCosy:[[1,1.7,2.7],[0,1.72,2.0],[-9,1.0,0],[-9,.95,-.4],42,14],
  windowRain:[[-5,1.45,4.4],[-5,1.5,5.85],[-5,1.35,22],[-4,1.3,30],40,14],
  fireClose:[[-6.2,1.0,1.7],[-6.8,.85,1.0],[-9.4,.6,0],[-9.4,.55,-.1],42,14],
  kitchenGlide:[[8.2,1.75,5.4],[3.4,1.75,5.5],[6,1,-.5],[3,1.05,-2.5],44,12],
  islandLow:[[2.9,1.8,-1.2],[3.1,1.85,1.4],[5.6,1.0,.5],[5.6,1.0,.4],42,16],
  stairsUp:[[-2.7,1.7,-6.15],[-2.1,1.9,-6.2],[2.0,2.55,-6.35],[2.6,2.95,-6.4],46,12],
  kidRoom:[[-1.0,4.85,-1.6],[-1.4,4.9,1.0],[-8,3.9,-4.6],[-8,4.0,-1],46,12],
  galleryDown:[[5.2,5.3,-3.6],[4.6,5.35,-3.8],[1.5,2.2,-6.4],[.5,1.8,-6.4],44,12]};
 S.orbit={c:[-5.4,F+1.15,.4],r:2.8,h:.55};
});
