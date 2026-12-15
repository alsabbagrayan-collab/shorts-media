// ===== AIRPORT: early sunrise. Peach-to-blue dawn, low gold sun, a jet at the gate on a jet bridge, one taxiing, one taking off into the sunrise; glass terminal lit inside, tower, runway lights still on.
defSet('airport',{title:'Airport',desc:'Sunrise airport: a jet parked at a glass terminal on its jet bridge with tug, baggage carts and fuel truck; another jet taxiing, a third taking off into the dawn; lit control tower, runway lights, windsock, city and hills on the horizon.',
 pal:['#ffc49a dawn peach','#4a6a9a steel blue','#ffb030 runway amber','#f6f4f0 jet white','#ffd21e safety yellow'],
 mood:{sun:0xffc890,si:2.7,sd:[.62,.16,.77],h:1.3,hc:0xb4c4ec,hg:0xb8946a,fog:0xf0c6a8,fn:90,ff:640,tint:[1.04,.99,.96],css:'saturate(1.22) contrast(1.07) brightness(1.03)',warm:'rgba(255,150,90,.13)',leak:.8,rays:.7},
 sky:{top:0x2f5898,mid:0x86a0cc,hor:0xffc49a,sun:[.62,.085,.78],sunC:0xffd49a,sunSize:1.6,glow:1.1,cl:{cover:.26,cover2:.44,speed:.8,scale:1.35,c:0xffdcc4,shade:0x8a88aa,soft:.22},
  ranges:[{c:0x8c8cb4,h:52,r:640,rough:.9},{c:0x6a7498,h:34,r:575,city:1,rough:.5},{c:0x8a9478,h:20,r:520,rough:1.2}]},
 weather:null},(S,P)=>{
 const B=new Bld(),M=new Bld();// B: inked models, M: flat markings (no ink)
 const hgt=(x,z)=>{const r=Math.max(Math.abs(x)-470,0)+Math.max(z-290,0)+Math.max(-z-200,0);return Math.min(r*.09,34)+nz(x,z)*1.4*cl(r/40);};
 // ---------- textures ----------
 const concT=ctex(512,512,(x,w,h)=>{x.fillStyle='#bdb7ab';x.fillRect(0,0,w,h);for(let a=0;a<4;a++)for(let b=0;b<4;b++){const v=R(.93,1.05);x.fillStyle=`rgba(${190*v|0},${184*v|0},${172*v|0},1)`;x.fillRect(a*128+2,b*128+2,124,124);}
  speck(x,w,h,900,['#a8a296','#d2ccc0','#9a9488'],1,4,.15,.45);speck(x,w,h,30,['#8a847a','#6e6a64'],10,30,.06,.14);x.fillStyle='#8c877d';for(let i=0;i<=4;i++){x.fillRect(i*128-1,0,3,h);x.fillRect(0,i*128-1,w,3);}},[1,1]);
 const asphT=ctex(512,512,(x,w,h)=>{x.fillStyle='#4c4e54';x.fillRect(0,0,w,h);speck(x,w,h,3500,['#5c5e64','#3e4046','#66686c'],1,3,.2,.6);speck(x,w,h,40,['#36383c'],12,40,.08,.18);},[1,1]);
 const concM=LM(0xffffff,{map:rep(concT,10,4)}),asphRW=LM(0xffffff,{map:rep(asphT,70,4)}),asphTW=LM(0xffffff,{map:rep(asphT,70,1)});
 // ---------- ground ----------
 terra(P,{w:1700,d:1700,cx:0,cz:40,sx:190,sz:190,h:(x,z)=>(Math.abs(z-15)<120&&Math.abs(x)<430)?-.02:hgt(x,z),col:(x,z,y)=>y>8?0x7a8a5a:nz(x*2.3,z*2.3)>.45?0x93a05e:0x84965a,tex:TX.grass,rep:720});

 const pl=(w,d,m,x,z,y=.02)=>{const me=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-PI/2),m);me.position.set(x,y,z);me.receiveShadow=true;P.add(me);return me;};
 pl(260,82,concM,0,8.5,.02);// apron z -32..49
 pl(840,12,asphTW,0,55,.03);// taxiway
 pl(860,45,asphRW,0,100,.035);// runway
 for(const x of[-210,0,210])pl(24,17,LM(0xffffff,{map:rep(asphT,2,1.5)}),x,69.5,.032);
 // markings (white = runway, yellow = taxi)
 const wh=LM(0xf4f2ec),yl=LM(0xffc41e),rd=LM(0xd8382a);
 for(let x=-380;x<=380;x+=50)M.box(30,.02,.9,wh,[x,.05,100]);
 for(const z of[78.6,121.4])M.box(840,.02,.9,wh,[0,.05,z]);
 for(const s of[-1,1]){for(let i=0;i<12;i++){const z=80.6+i*3.6+(i>5?3.2:0);M.box(30,.02,1.8,wh,[s*400,.05,z]);}
  M.box(10,.02,9,wh,[s*290,.05,92]);M.box(10,.02,9,wh,[s*290,.05,108]);for(const d of[0,60,120])for(const z of[86,90,110,114])M.box(22,.02,1.8,wh,[s*(340-d)+(s>0?0:0),.05,z]);}
 M.box(840,.02,.35,yl,[0,.05,55]);for(const z of[49.4,60.6])M.box(840,.02,.25,yl,[0,.05,z]);
 for(const x of[-210,0,210]){M.box(.35,.02,17,yl,[x,.05,69.5]);for(let i=0;i<4;i++)M.box(12,.02,.3,yl,[x,.05,74+i*.7]);}
 const GATES=[-55,-10,40];
 for(const gx of[...GATES,85,-95]){M.box(.32,.02,70,yl,[gx,.05,14]);M.box(4.5,.02,.5,yl,[gx,.05,-21.2]);M.box(.25,.02,30,rd,[gx-21,.05,-10]);M.box(.25,.02,30,rd,[gx+21,.05,-10]);}
 for(let x=-128;x<128;x+=4)M.box(2.2,.02,.22,wh,[x,.05,-27]);M.box(256,.02,.2,wh,[0,.05,-29.6]);M.box(256,.02,.2,wh,[0,.05,-24.4]);
 for(let x=-125;x<128;x+=1.4)M.box(.6,.02,.6,(Math.floor(x/1.4)%2)?yl:LM(0x2a2a2a),[x,.05,46.8]);
 // ---------- runway / taxiway lights + approach lights ----------
 const lW=new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.5,1.25)}),lA=new THREE.MeshBasicMaterial({color:new THREE.Color(1.8,1.05,.25)}),lB=new THREE.MeshBasicMaterial({color:new THREE.Color(.35,.55,1.8)}),lG=new THREE.MeshBasicMaterial({color:new THREE.Color(.3,1.6,.5)}),lR=new THREE.MeshBasicMaterial({color:new THREE.Color(1.8,.2,.15)});
 const lampG=mergeGeometries([new THREE.CylinderGeometry(.06,.08,.35,6).translate(0,.17,0),new THREE.SphereGeometry(.13,8,6).translate(0,.4,0)]);
 const lp=[[],[],[],[],[]];// white, amber, blue, green, red
 for(let x=-420;x<=420;x+=30)for(const z of[76.8,123.2])lp[Math.abs(x)>300?1:0].push([x,0,z,1,0,0xffffff]);
 for(let x=-400;x<=400;x+=15)lp[0].push([x,-.32,100.8,.7,0,0xffffff]);
 for(let x=-410;x<=410;x+=20)for(const z of[48.6,61.4])lp[2].push([x,0,z,.9,0,0xffffff]);
 for(let z=79;z<122;z+=3){lp[3].push([-428,0,z,1,0,0xffffff]);lp[4].push([428,0,z,1,0,0xffffff]);}
 [lW,lA,lB,lG,lR].forEach((m,i)=>{if(lp[i].length)scat(P,lampG,m,lp[i].length,j=>lp[i][j],0);});
 const near=[];for(let x=-150;x<=150;x+=30)for(const z of[76.8,123.2])near.push(glow(P,[x,.42,z],Math.abs(x)>300?0xffb040:0xfff0c8,1.6,.5));
 for(let x=-140;x<=140;x+=20)for(const z of[48.6,61.4])glow(P,[x,.42,z],0x6a90ff,1.3,.55);
 const appr=[];for(let i=0;i<10;i++){const x=-440-i*30,y=hgt(x,100);B.cyl(.12,.15,1.4+i*.25,LM(0xd85a2a),[x,y+.7+i*.12,100]);B.box(.3,.2,12,LM(0x3a3e44),[x,y+1.5+i*.25,100]);for(let k=-2;k<=2;k++)B.box(.35,.3,.35,lW,[x,y+1.7+i*.25,100+k*2.6]);appr.push(glow(P,[x,y+1.8+i*.25,100],0xffffff,4,.0));}
 // ---------- the jet ----------
 const dkG=GL(0x18222e,.1,.4),chG=GL(0xc8ced6,.2,.85),tyreM=LM(0x1e1e20),lineM=LM(0x9aa4b0),navR=new THREE.MeshBasicMaterial({color:new THREE.Color(2,.2,.2)}),navG=new THREE.MeshBasicMaterial({color:new THREE.Color(.2,2,.5)});
 const fusG=(()=>{const pts=[[0,-19.6],[.4,-19.2],[.95,-17.8],[1.5,-15.6],[1.95,-12.8],[2.1,-10],[2.1,12],[2.02,13.8],[1.8,15.3],[1.42,16.5],[.92,17.45],[.4,18.08],[0,18.3]].map(q=>new THREE.Vector2(q[0],q[1]));
  const g=new THREE.LatheGeometry(pts,30),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<-10)p.setX(i,p.getX(i)-1.25*Math.pow((-10-y)/9.6,2));if(y>13)p.setX(i,p.getX(i)+.35*Math.pow((y-13)/5.3,2));}g.computeVertexNormals();return g;})();
 const ext=(pts,d,bv=.06)=>new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0],q[1]))),{depth:d,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:1});
 const wingG=s=>ext([[4,0],[-6.8,16.6*s],[-8.9,16.6*s],[-6.3,5.5*s],[-5.5,0]],.4,.08).rotateX(PI/2).translate(0,.2,0);
 const stabG=s=>ext([[-14.8,0],[-18.3,6.2*s],[-19.5,6.2*s],[-19.5,0]],.22).rotateX(PI/2).translate(0,.11,0);
 const finG=ext([[-11.8,1.2],[-17.1,9.3],[-19.5,9.3],[-19.6,1.4]],.34).translate(0,0,-.17),finBand=ext([[-13.3,3.5],[-14.6,5.4],[-19.55,5.4],[-19.6,3.5]],.42,.03).translate(0,0,-.21);
 const wletG=ext([[-6.9,0],[-8.4,1.9],[-9.1,1.9],[-8.9,0]],.1,.03).translate(0,0,-.05);
 const jet=(L)=>{const b=new Bld(),body=GL(L.body,.2,.15),acc=GL(L.acc,.28,.25),acc2=GL(L.acc2,.3,.1),eng=GL(L.eng,.26,.35);
  b.a(fusG,body,[0,0,0],[0,0,-PI/2]);b.sph(1,body,[-1,-1.5,0],[6.6,.95,2.05]);
  b.a(wingG(1),body,[-.5,-1.25,0],[-.07,0,0]);b.a(wingG(-1),body,[-.5,-1.25,0],[.07,0,0]);
  for(const s of[-1,1]){b.a(wletG,acc,[-.5,-1.25+16.6*Math.sin(.07),s*16.62],[s*-.07,0,0]);b.a(stabG(s),body,[0,.95,0],[s*-.05,0,0]);}
  b.a(finG,acc,[0,0,0]);b.a(finBand,acc2,[0,0,0]);
  for(const s of[-1,1]){const z=s*5.9,EY=-2.25;b.cyl(.84,1.02,4.2,eng,[1.2,EY,z],[0,0,PI/2],26);b.tor(.98,.11,chG,[3.32,EY,z],[0,PI/2,0]);b.cyl(.9,.9,.1,LM(0x2a2e34),[3.2,EY,z],[0,0,PI/2],20);b.cyl(0,.26,.45,chG,[3.35,EY,z],[0,0,-PI/2],12);
   b.cyl(.48,.72,1.1,dkG,[-1.4,EY,z],[0,0,PI/2],16);b.cyl(0,.42,.9,chG,[-2.35,EY,z],[0,0,PI/2],12);b.a(ext([[2.3,0],[-2.6,0],[-3.2,1.45],[.4,1.45]],.26,.05).translate(0,0,-.13),body,[0,-2.08,z]);b.cyl(.85,.85,.5,acc2,[2.2,EY,z],[0,0,PI/2],26);
   for(let x=-12;x<=12.2;x+=.56)b.box(.24,.34,.08,dkG,[x,.55,s*2.03]);
   b.box(22.5,.3,.07,acc,[.6,-.35,s*2.08]);b.box(22.5,.12,.07,acc2,[.6,-.06,s*2.09]);
   b.box(.55,.34,.08,dkG,[15.95,.78,s*1.62],[0,-s*.55,.0]);b.box(.45,.32,.08,dkG,[16.55,.8,s*1.12],[0,-s*.95,.0]);b.box(.32,.3,.08,dkG,[16.95,.8,s*.45],[0,-s*1.3,0]);
   b.box(.05,1.75,.06,lineM,[13.0,.15,s*2.0]);b.box(.05,1.75,.06,lineM,[13.95,.15,s*1.98]);b.box(.95,.05,.06,lineM,[13.47,1.02,s*1.99]);
   b.box(.05,1.6,.06,lineM,[-12.2,.2,s*1.98]);b.box(.05,1.6,.06,lineM,[-13.1,.2,s*1.94]);
   b.cyl(.14,.14,2,chG,[-1.4,-2.3,s*2.9],null,10);for(const x of[-1.95,-.85])for(const d of[-.32,.32]){b.cyl(.55,.55,.3,tyreM,[x,-3.15,s*2.9+d],[PI/2,0,0],18);b.cyl(.28,.28,.32,chG,[x,-3.15,s*2.9+d],[PI/2,0,0],12);}
   b.sph(.13,s>0?navG:navR,[-7.6,-.1,s*16.75]);}
  b.cyl(.09,.09,1.9,chG,[13.6,-2.6,0],null,8);for(const d of[-.2,.2])b.cyl(.38,.38,.2,tyreM,[13.6,-3.32,d],[PI/2,0,0],16);
  const g=b.done(P,INK1);g.bc=[glow(g,[-3,2.2,0],0xff3020,2.2,0),glow(g,[-3,-2.2,0],0xff3020,2.2,0)];g.st=[glow(g,[-7.6,-.1,16.8],0x60ff90,1.4,.7),glow(g,[-7.6,-.1,-16.8],0xff4030,1.4,.7)];return g;};
 const LIV=[{body:0xf6f4f0,acc:0x3e5f94,acc2:0xffa878,eng:0x3e5f94},{body:0xf4f2ee,acc:0xff9a2a,acc2:0xffd21e,eng:0xf4f2ee},{body:0xf6f4f0,acc:0x1f2f52,acc2:0xff7a5a,eng:0xc8ccd4},{body:0xeeeef0,acc:0x2a9a9a,acc2:0xf6f4f0,eng:0x2a9a9a},{body:0xf6f4f0,acc:0xd84a3a,acc2:0x3e5f94,eng:0xf6f4f0}];
 const ZC=-3.6,YJ=3.72;
 const parked=GATES.map((gx,i)=>{const g=jet(LIV[[0,1,3][i]]);g.position.set(gx,YJ,ZC);g.rotation.y=PI/2;return g;});
 const taxi=jet(LIV[2]),toff=jet(LIV[4]);
 // ---------- jet bridges ----------
 const brM=GL(0xd8dade,.35,.3),brB=GL(0x3e5f94,.3,.2),winL=new THREE.MeshBasicMaterial({color:new THREE.Color(1.25,1.0,.7)}),dk=LM(0x2a2e34),conc=LM(0xffffff,{map:TX.stone}),syel=GL(0xffd21e,.35,.1);
 for(const gx of GATES){const A=[gx-14,-31.2],Bp=[gx-4.3,-17.6],dx=Bp[0]-A[0],dz=Bp[1]-A[1],L=Math.hypot(dx,dz),ry=-Math.atan2(dz,dx),y0=5.1,y1=4.55,rz=Math.atan2(y1-y0,L),C=[(A[0]+Bp[0])/2,(y0+y1)/2,(A[1]+Bp[1])/2];
  B.box(L,2.7,2.6,brM,C,[0,ry,rz]);B.box(L-.6,.55,2.66,winL,[C[0],C[1]+.35,C[2]],[0,ry,rz]);B.box(L,.32,2.68,brB,[C[0],C[1]-1.05,C[2]],[0,ry,rz]);for(let i=1;i<6;i++){const f=i/6;B.box(.12,2.8,2.72,LM(0xb8bcc2),[A[0]+dx*f,y0+(y1-y0)*f,A[1]+dz*f],[0,ry,0]);}
  B.cyl(2,2,3.2,brM,[A[0],y0,A[1]],null,20);B.cyl(.7,.8,y0-1.5,conc,[A[0],(y0-1.5)/2,A[1]],null,14);
  B.box(3.2,3,3.2,brM,[Bp[0],y1,Bp[1]]);B.box(3.3,.35,3.3,brB,[Bp[0],y1-1.3,Bp[1]]);B.box(.7,2.5,2.3,dk,[gx-2.45,y1-.15,Bp[1]]);B.box(.06,.9,1.6,winL,[Bp[0]-1.62,y1+.4,Bp[1]]);
  const f=.74,X=A[0]+dx*f,Z=A[1]+dz*f,yf=y0+(y1-y0)*f-1.35;for(const s of[-1,1]){const px=X+Math.sin(ry)*s*.9,pz=Z+Math.cos(ry)*s*.9;B.box(.35,yf-.6,.35,brM,[px,(yf+.6)/2,pz]);}
  B.box(1.2,.6,2.6,syel,[X,.55,Z],[0,ry,0]);for(const s of[-1,1])B.cyl(.4,.4,.35,tyreM,[X+Math.sin(ry)*s*1.1,.4,Z+Math.cos(ry)*s*1.1],[0,ry,PI/2],14);
  // stairs down from the cab
  for(let i=0;i<10;i++)B.box(1.1,.08,.32,LM(0x8a8e94),[Bp[0]-2.2,y1-1.5-i*.3,Bp[1]-1.2+i*.32]);B.box(.06,3.4,.06,chG,[Bp[0]-2.75,1.8,Bp[1]+.2],[.75,0,0]);
  // ground equipment around every gate: cones, chocks, GPU cart
  for(const[a,d]of[[5.9,-8.6],[-5.9,-8.6],[3,-23],[5.9,-4],[-5.9,-4],[16,-1],[-16,-1]]){B.cyl(.04,.2,.6,GL(0xff6a1a,.4),[gx+a,.3,d]);B.box(.38,.04,.38,GL(0xff6a1a,.4),[gx+a,.02,d]);B.cyl(.06,.17,.06,wh,[gx+a,.38,d]);}
  B.box(1.6,1.1,1,syel,[gx-4.5,.65,-19]);B.box(1.7,.1,1.1,dk,[gx-4.5,1.25,-19]);for(const a of[-.55,.55])for(const d of[-.4,.4])B.cyl(.18,.18,.12,tyreM,[gx-4.5+a,.18,-19+d],[PI/2,0,0],10);}
 // ---------- ground vehicles around the hero jet ----------
 const veh=(x,z,ry,f)=>{const c=Math.cos(ry),s=Math.sin(ry);f((a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c],[0,ry,0]);};
 const wheel=(Q,R0,a,d,r=.42)=>{B.a(new THREE.CylinderGeometry(r,r,.32,16).rotateX(PI/2),tyreM,Q(a,r,d),R0);B.a(new THREE.CylinderGeometry(r*.5,r*.5,.34,10).rotateX(PI/2),chG,Q(a,r,d),R0);};
 // pushback tug
 veh(-10,-26.6,PI/2,(Q,R0)=>{B.box(5,1.1,2.5,syel,Q(0,.95,0),R0);B.box(4.6,.2,2.3,dk,Q(0,1.55,0),R0);B.box(1.6,1,1.4,GL(0x1a2a3a,.08,.4),Q(1.3,2.1,0),R0);B.box(1.7,.12,1.5,syel,Q(1.3,2.65,0),R0);for(const a of[-1.6,1.6])for(const d of[-1.05,1.05])wheel(Q,R0,a,d,.55);B.box(5.2,.3,2.6,dk,Q(0,.4,0),R0);B.box(.2,.3,.2,LM(0xff8a1a),Q(1.3,2.85,0),R0);B.box(6.9,.15,.16,chG,Q(-5.95,.6,0),R0);});
 const tugGl=glow(P,[-10,3,-27.9],0xffa020,1.8,.6);
 // baggage tractor + carts with bags
 const bagC=[0xd84a3a,0x3e5f94,0x2a2a2e,0xffd21e,0x2a9a9a,0xff9a5a,0x6a3a8a,0x9a9aa0];
 veh(-1,-12.4,0,(Q,R0)=>{B.box(2.6,.9,1.5,GL(0x3e5f94,.3),Q(0,.85,0),R0);B.box(1,.9,1.3,GL(0x1a2a3a,.08,.4),Q(-.5,1.7,0),R0);B.box(1.2,.1,1.5,GL(0x3e5f94,.3),Q(-.5,2.2,0),R0);for(const a of[-.8,.8])for(const d of[-.7,.7])wheel(Q,R0,a,d,.36);});
 for(let i=0;i<4;i++){const x=2.6+i*3.4;veh(x,-12.4,0,(Q,R0)=>{B.box(2.8,.15,1.5,LM(0x7a8088),Q(0,.62,0),R0);for(const a of[-1.35,1.35])B.box(.08,1.9,1.5,syel,Q(a,1.5,0),R0);B.box(2.8,.1,1.6,GL(0x3e5f94,.35),Q(0,2.45,0),R0);for(const a of[-1,1])for(const d of[-.6,.6])wheel(Q,R0,a,d,.3);B.box(.8,.08,.08,dk,Q(-1.7,.5,0),R0);
  for(let k=0;k<7;k++){const w=R(.45,.7),h=R(.3,.55);B.box(w,h,R(.3,.45),GL(bagC[Math.floor(R(0,8))],.45,.05),Q(-1+k%4*.62+R(-.05,.05),.7+h/2+(k>3?.55:0),R(-.4,.4)),[0,ry0(k),0].map((v,j)=>j===1?v+R0[1]:v));}});}
 function ry0(k){return R(-.25,.25);}
 // belt loader at the forward cargo door (right side)
 veh(-4.8,-12.6,0,(Q,R0)=>{const ylo=GL(0xffd21e,.35),gls=GL(0x1a2a3a,.06,.6);
  B.a(ext([[-2.3,.35],[2.9,.35],[3.0,.75],[2.7,.95],[-2.3,.95]],1.5,.06).translate(0,0,-.75),ylo,Q(0,0,0),R0);
  B.box(1.05,.42,1.2,ylo,Q(2.25,1.15,.1),R0);B.a(ext([[1.78,1.36],[2.74,1.36],[2.5,2.0],[1.78,2.0]],1.16,0).translate(0,0,-.58),gls,Q(0,0,.1),R0);
  for(const[u,v]of[[1.8,0],[2.6,1]])for(const d of[-.59,.59])B.a(new THREE.BoxGeometry(.07,.7,.07),ylo,Q(u+(v?.02:0),1.68,.1+d),v?[0,0,.36].map((e,j)=>j==1?R0[1]:e):R0);
  B.box(1.0,.09,1.26,ylo,Q(2.12,2.05,.1),R0);B.box(.04,.62,.02,ylo,Q(2.2,1.68,.1+.59),R0);
  B.box(.08,.05,.2,dk,Q(2.2,1.3,.71),R0);B.box(.1,.16,.12,dk,Q(2.7,1.75,.8),R0);B.box(.14,.1,1.4,dk,Q(3.0,.55,0),R0);
  for(const d of[-.5,.5])B.box(.05,.12,.22,new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.5,1.2)}),Q(3.03,.7,d),R0);B.box(.06,.12,.08,LM(0xff6a1a),Q(-2.33,.7,.6),R0);B.box(.06,.12,.08,LM(0xff6a1a),Q(-2.33,.7,-.6),R0);
  for(const a of[-1.4,2])for(const d of[-.78,.78]){wheel(Q,R0,a,d,.36);B.a(new THREE.CylinderGeometry(.46,.46,.12,16,1,false,0,PI).rotateX(PI/2),dk,Q(a,.38,d*1.06),R0);}
  const T=-.43,cs=Math.cos(T),sn=Math.sin(T),CQ=(u,h,d)=>Q(-.9+u*cs-h*sn,1.95+u*sn+h*cs,d);
  B.a(new THREE.BoxGeometry(5.8,.14,.86),LM(0x2a2a2e),CQ(0,0,0),[0,0,T]);for(const d of[-.47,.47]){B.a(new THREE.BoxGeometry(5.9,.28,.06),ylo,CQ(0,.08,d),[0,0,T]);B.a(new THREE.BoxGeometry(5.9,.05,.05),chG,CQ(0,.5,d),[0,0,T]);for(let k=0;k<6;k++)B.a(new THREE.BoxGeometry(.05,.42,.05),chG,CQ(-2.7+k*1.08,.3,d),[0,0,T]);}
  for(let k=0;k<14;k++)B.a(new THREE.CylinderGeometry(.045,.045,.84,8).rotateX(PI/2),chG,CQ(-2.8+k*.43,.09,0),[0,0,T]);
  for(const d of[-.4,.4]){B.a(new THREE.BoxGeometry(.12,1.55,.12),chG,Q(-.4,1.0,d),[0,0,.5]);B.a(new THREE.BoxGeometry(.12,1.4,.12),chG,Q(-.4,1.0,d),[0,0,-.5]);}B.a(new THREE.CylinderGeometry(.09,.09,1.3,10),chG,Q(.9,1.35,0),[0,0,.9]);
  for(let k=0;k<3;k++)B.box(.55,.35,.4,GL(bagC[k*2],.45,.05),CQ(-.6-k*1.25,.3,0),[0,0,T]);});
 // fuel truck behind the right wing + hose
 veh(4.8,9,PI/2,(Q,R0)=>{B.box(2.3,2.1,2.4,GL(0xf4f2ee,.25),Q(3.6,1.55,0),R0);B.box(2.2,.9,2.42,GL(0x1a2a3a,.08,.4),Q(3.9,2.15,0),R0);B.box(.1,.3,2.44,syel,Q(4.7,1.0,0),R0);
  B.a(new THREE.CylinderGeometry(1.25,1.25,6.4,24).rotateZ(PI/2),GL(0xf4f2ee,.22,.3),Q(-.9,2.1,0),R0);B.a(new THREE.CylinderGeometry(1.27,1.27,.5,24).rotateZ(PI/2),GL(0xff9a2a,.3),Q(-.9,2.1,0),R0);B.a(new THREE.CylinderGeometry(1.27,1.27,.2,24).rotateZ(PI/2),GL(0x3e5f94,.3),Q(-2.6,2.1,0),R0);
  B.box(7.8,.4,2.2,dk,Q(.5,.7,0),R0);for(const a of[3.3,-2.4,-3.6])for(const d of[-1,1])wheel(Q,R0,a,d,.5);B.box(.4,.6,2.5,LM(0x9aa0a8),Q(-4.2,1.2,0),R0);for(let i=0;i<3;i++)B.box(6.4,.06,.06,chG,Q(-.9,3.4,i*.4-.4),R0);});
 // catering truck at the rear left door, box raised
 veh(-15.3,9,PI,(Q,R0)=>{B.box(1.8,1.8,2.3,GL(0xf4f2ee,.25),Q(3.2,1.3,0),R0);B.box(.3,.8,2.1,GL(0x1a2a3a,.08,.4),Q(4.1,1.7,0),R0);B.box(6,.4,2.2,dk,Q(.5,.6,0),R0);for(const a of[2.8,-1.6])for(const d of[-1,1])wheel(Q,R0,a,d,.48);
  for(const d of[-.7,.7]){B.a(new THREE.BoxGeometry(3.6,.14,.14),chG,Q(-.4,1.6,d),[0,0,.5]);B.a(new THREE.BoxGeometry(3.6,.14,.14),chG,Q(-.4,1.6,d),[0,0,-.5]);}
  B.box(4.4,2.3,2.4,GL(0xf4f2ee,.25),Q(-.4,3.7,0),R0);B.box(4.42,.5,2.42,GL(0xffa878,.3),Q(-.4,3.0,0),R0);B.box(.6,1.8,1.6,LM(0xdadde2),Q(-.4,3.8,1.4),R0);});
 // ground power + air start carts, spare containers
 for(const[x,z,c]of[[-28,-14,0x3e5f94],[26,-15,0xffd21e],[60,-12,0x3e5f94],[-40,10,0xf4f2ee]])veh(x,z,R(0,1),(Q,R0)=>{B.box(2.4,1.3,1.4,GL(c,.3),Q(0,.95,0),R0);B.box(2.5,.12,1.5,dk,Q(0,1.65,0),R0);for(const a of[-.8,.8])for(const d of[-.6,.6])wheel(Q,R0,a,d,.3);});
 for(let i=0;i<10;i++){const x=70+i*2.3,z=-24+(i%2)*.2;B.box(2,1.7,1.6,GL([0xc8ccd4,0xb8bcc4,0xd8dce2][i%3],.35,.6),[x,.95,z]);B.box(2.1,.12,1.7,dk,[x,.06,z]);}
 // ---------- terminal: curved roof, glass front, lit departure hall ----------
 const TX0=-92,TX1=92,TZF=-32,TZB=-60,LV=3.6;
 const glassM=new THREE.MeshStandardMaterial({color:0xb8d4f0,roughness:.05,metalness:.2,transparent:true,opacity:.2,envMap:ENV,envMapIntensity:1.2,depthWrite:false});
 const mull=GL(0x4a5462,.3,.6);
 {const g=new THREE.Mesh(new THREE.PlaneGeometry(TX1-TX0,12.2-LV),glassM);g.position.set(0,(12.2+LV)/2,TZF);P.add(g);}
 for(let x=TX0;x<=TX1;x+=3.2)B.box(.16,12.4-LV,.3,mull,[x,(12.4+LV)/2,TZF]);for(const y of[LV+.1,6.8,9.6,12.2])B.box(TX1-TX0,.18,.34,mull,[0,y,TZF]);
 // lower level (baggage hall) front: wall with lit windows and shutters
 const lowT=ctex(256,128,(x,w,h)=>{x.fillStyle='#d8d4cc';x.fillRect(0,0,w,h);x.fillStyle='#bdb8ae';for(let i=0;i<8;i++)x.fillRect(0,i*16,w,1);speck(x,w,h,200,['#c4beb4'],1,3,.2,.5);},[1,1]);
 B.box(TX1-TX0,LV,.4,LM(0xffffff,{map:rep(lowT,18,1)}),[0,LV/2,TZF-.2]);
 for(let x=TX0+6;x<TX1-4;x+=10){if(GATES.some(g=>Math.abs(x-(g-14))<3))continue;B.box(3.6,2.6,.1,LM(0x8a929c,{map:rep(TX.wood,1,4)}),[x,1.3,TZF+.05]);B.box(4,.3,.3,syel,[x,2.75,TZF+.1]);B.box(2.2,1,.06,winL,[x+5,2,TZF+.03]);}
 // side + back walls, floor slab, roof shells
 B.box(TX1-TX0,14,.6,LM(0xc89a6a,{map:rep(TX.wood,30,3)}),[0,7,TZB]);
 const tileT=ctex(256,256,(x,w,h)=>{for(let a=0;a<4;a++)for(let b=0;b<4;b++){const v=R(.94,1.04);x.fillStyle=`rgb(${232*v|0},${226*v|0},${214*v|0})`;x.fillRect(a*64,b*64,64,64);}x.strokeStyle='#cfc8bb';x.lineWidth=2;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.stroke();x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke();}speck(x,w,h,300,['#d8d0c2','#f4f0e8'],1,3,.2,.5);},[1,1]);
 B.box(TX1-TX0,.4,TZF-TZB,GL(0xb8b0a2,.62,.02,{map:rep(tileT,46,7),envMapIntensity:.25}),[0,LV-.2,(TZF+TZB)/2]);
 const roofY=z=>{const u=(z+64)/36;return 13+4.4*Math.sin(u*PI*.9+.1);};
 {const pts=[[32.2,0],[59.8,0]];for(let i=0;i<=20;i++){const z=-59.8+i*27.6/20;pts.push([-z,roofY(z)-.6]);}const eg=new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0],q[1]))),{depth:.6,bevelEnabled:false}).rotateY(PI/2);const em=LM(0xd8d4cc,{map:rep(lowT,.12,.3)});B.a(eg,em,[TX0-.3,0,0]);B.a(eg,em,[TX1-.3,0,0]);}
 const arc=(off,th)=>{const top=[],bot=[];for(let i=0;i<=28;i++){const z=-64+i*36/28;top.push([-z,roofY(z)-off]);}for(let i=28;i>=0;i--){const z=-64+i*36/28;bot.push([-z,roofY(z)-off-th]);}return new THREE.ExtrudeGeometry(new THREE.Shape([...top,...bot].map(q=>new THREE.Vector2(q[0],q[1]))),{depth:TX1-TX0+6,bevelEnabled:false}).rotateY(PI/2).translate(TX0-3,0,0);};
 B.a(arc(0,.7),GL(0xb8c2cc,.32,.7),[0,0,0]);B.a(arc(.7,.35),LM(0xe0b88a,{map:rep(TX.wood,.08,.3)}),[0,0,0]);
 for(let x=TX0+4;x<TX1;x+=12)for(const z of[-34.5,-57]){B.cyl(.35,.45,roofY(z)-1.2,LM(0xf2efe8),[x,(roofY(z)-1.2)/2,z],null,14);}
 for(let x=TX0+4;x<TX1;x+=12)for(const z of[-34.5])B.box(.3,.3,4,LM(0xf2efe8),[x,roofY(-32.5)-.9,-32.6]);
 // under-roof glazing fill between wall top and roof (front)
 {const g=new THREE.Mesh(new THREE.PlaneGeometry(TX1-TX0,roofY(-32)-12.2),glassM);g.position.set(0,(roofY(-32)+12.2)/2-.3,TZF);P.add(g);}
 // interior: seats facing the glass, gate desks, pendant lights, shops, colour boards, planters
 const seatG=mergeGeometries([new THREE.BoxGeometry(.52,.1,.5).translate(0,.45,0),new THREE.BoxGeometry(.52,.55,.1).translate(0,.75,-.24),new THREE.BoxGeometry(.06,.45,.06).translate(.2,.22,0),new THREE.BoxGeometry(.06,.45,.06).translate(-.2,.22,0)]);
 // seat rows: groups of 6 on a steel beam, armrests between seats, aisles between groups, back-to-back pairs
 const seatG2=mergeGeometries([new THREE.BoxGeometry(.5,.09,.46).translate(0,.47,.02),new THREE.BoxGeometry(.5,.07,.12).translate(0,.5,.22),new THREE.BoxGeometry(.5,.56,.08).rotateX(-.16).translate(0,.8,-.23)]);
 const armG=mergeGeometries([new THREE.BoxGeometry(.05,.05,.42).translate(0,.66,0),new THREE.BoxGeometry(.04,.2,.04).translate(0,.56,.15)]);
 const seats=[],arms=[],beams=[],legs=[];
 for(let gx=TX0+5;gx<TX1-8;gx+=5.4){if(Math.abs(fr((gx+1.8)/12+.5)-.5)*12<2.6)continue;const col=[0x3e6fb4,0x2aa0a0,0xe0703a][Math.floor(Math.abs(gx+200)/16)%3];
  for(const[z,ry]of[[-37.4,0],[-38.4,PI],[-40.8,0],[-41.8,PI]]){for(let k=0;k<6;k++){seats.push([gx+k*.6,LV,z,1,ry,col]);}for(let k=0;k<=6;k++)arms.push([gx-.3+k*.6,LV,z,1,ry,0x9aa0a8]);
   beams.push([gx+1.5,LV+.38,z+(ry?.06:-.06),1,0,0x6a7078]);for(const e of[-.1,3.1])legs.push([gx+e,LV,z+(ry?.06:-.06),1,0,0x6a7078]);}}
 scatInk(P,seatG2,GL(0xffffff,.45,.05),seats.length,i=>seats[i]);
 scat(P,armG,GL(0xffffff,.3,.6),arms.length,i=>arms[i]);
 scat(P,new THREE.BoxGeometry(3.7,.08,.12),GL(0xffffff,.3,.6),beams.length,i=>beams[i]);
 scat(P,new THREE.CylinderGeometry(.04,.06,.38,6).translate(0,.19,0),GL(0xffffff,.3,.6),legs.length,i=>legs[i]);
 const pend=new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,1.35,.9)});
 for(let x=TX0+3;x<TX1;x+=6)for(const z of[-36,-42,-48,-54]){const y=roofY(z)-.9;B.cyl(.01,.01,y-9.4,LM(0x2a2a2a),[x,(y+9.4)/2,z],null,4);B.cyl(.5,.7,.35,LM(0x3a3e44),[x,9.4,z],null,14);B.cyl(.55,.55,.04,pend,[x,9.22,z],null,14);}
 const shopC=[0xff9a5a,0x2a9a9a,0xffd21e,0xd84a3a,0x8a6ad8,0x3e9a5a];
 for(let i=0;i<14;i++){const x=TX0+7+i*12.8,c=shopC[i%6];B.box(9,4.2,5,LM(0xf4f0e8),[x,LV+2.1,-57]);B.box(8,3,.1,new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(1.25)}),[x,LV+1.7,-54.45]);B.box(9.2,.9,.3,GL(c,.3),[x,LV+4.6,-54.4]);
  for(let k=0;k<6;k++)B.box(.9,R(.5,1.6),.4,GL(shopC[(i+k)%6],.35),[x-3+k*1.2,LV+.5,-55.2]);}
 const boardT=ctex(512,256,(x,w,h)=>{x.fillStyle='#0c1422';x.fillRect(0,0,w,h);x.fillStyle='#1e3a6a';x.fillRect(0,0,w,26);x.fillStyle='#ffffff';[[8,40],[60,60],[180,70],[330,58],[420,50]].forEach(([a,b])=>{for(let c=0;c<b;c+=9)x.fillRect(a+c,9,6,9);});
  const glyph=(gx,gy,n,col)=>{x.fillStyle=col;for(let i=0;i<n;i++){const k=Math.floor(R(0,5));x.fillRect(gx+i*8,gy,6,2);if(k!==1)x.fillRect(gx+i*8,gy,2,11);if(k!==2)x.fillRect(gx+i*8+4,gy,2,11);if(k>1)x.fillRect(gx+i*8,gy+5,6,2);if(k!==3)x.fillRect(gx+i*8,gy+10,6,2);}};
  for(let r=0;r<10;r++){const y=32+r*22;x.fillStyle=r%2?'#101c30':'#14223a';x.fillRect(0,y-3,w,22);glyph(8,y+2,5,'#ffd040');x.fillStyle=['#e8402a','#2a8ad8','#2ab07a','#f0a020','#8a5ad8'][r%5];x.fillRect(60,y,14,14);glyph(80,y+2,Math.floor(R(4,6)),'#ffffff');glyph(180,y+2,Math.floor(R(6,13)),'#ffffff');glyph(330,y+2,2,'#7ad8ff');
   const st=r%4;x.fillStyle=['#2ab05a','#f0b020','#2ab05a','#e8402a'][st];x.fillRect(420,y,82,15);glyph(426,y+2,Math.floor(R(5,9)),'#0c1422');}},[1,1]);
 const boardM=new THREE.MeshBasicMaterial({map:boardT,color:new THREE.Color(1.3,1.3,1.3)});
 for(let x=TX0+16;x<TX1;x+=24){B.box(5,2.4,.3,LM(0x2a2e34),[x,8,-44]);B.a(new THREE.PlaneGeometry(4.7,2.2),boardM,[x,8,-43.84]);B.a(new THREE.PlaneGeometry(4.7,2.2),boardM,[x,8,-44.16],[0,PI,0]);for(const a of[-2,2])B.cyl(.03,.03,roofY(-44)-9.6,LM(0x2a2a2a),[x+a,(roofY(-44)+9.2)/2,-44],null,4);}
 for(const gx of[...GATES,85,-95]){const x=gx-14;B.box(3.2,1.1,.8,LM(0xf4f0e8),[x+4,LV+.55,-35]);B.box(3.3,.08,.9,GL(0x3e5f94,.3),[x+4,LV+1.12,-35]);B.box(.6,.4,.05,boardM,[x+3.3,LV+1.45,-35.2]);B.box(1.6,2.4,.1,boardM,[x+4,LV+3.6,-34.6]);}
 const plantM=LM(0x4a8a4a,{map:TX.leaf}),potM=GL(0xd8d4cc,.4);for(let x=TX0+16;x<TX1;x+=12){B.cyl(.6,.5,.8,potM,[x,LV+.4,-46]);for(let k=0;k<6;k++)B.sph(.45,plantM,[x+Math.sin(k*1.1)*.4,LV+1.1+k*.25,-46+Math.cos(k*1.1)*.4]);}
 // landside: roofline vents and the far side
 for(let i=0;i<10;i++)B.box(R(2,4),R(1,1.6),R(2,3),LM(0xc8ccd0),[R(-80,80),roofY(-46)+.5,R(-52,-40)]);
 // ---------- control tower ----------
 const TWX=118,TWZ=-58;B.cyl(2.6,3.2,34,LM(0xffffff,{map:rep(TX.stone,2,6)}),[TWX,17,TWZ],null,20);for(let y=6;y<34;y+=4)B.box(.6,1.6,.08,winL,[TWX,y,TWZ+3.22-.6*y/34]);
 B.cyl(4.6,3,3,LM(0xe8e4dc),[TWX,35.5,TWZ],null,8);B.cyl(5.5,4.55,4.2,new THREE.MeshBasicMaterial({map:ctex(256,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5a7aa8');g.addColorStop(.55,'#9ab8d8');g.addColorStop(.75,'#ffd8a0');g.addColorStop(1,'#d8905a');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<8;i++)x.fillRect(i*32+4,4,6,h*.5);x.fillStyle='#2a3440';for(let i=0;i<8;i++)x.fillRect(i*32,0,3,h);},[1,1]),fog:true}),[TWX,39.1,TWZ],null,8);B.cyl(5.1,4.2,4.3,LM(0x3a4250),[TWX,39.1,TWZ],null,8);
 for(let i=0;i<8;i++){const a=i/8*2*PI+PI/8;B.box(.18,4.3,.18,mull,[TWX+Math.sin(a)*5.1,39.1,TWZ+Math.cos(a)*5.1],[0,a,.2*0]);}
 B.cyl(6,5.8,.8,GL(0x3e5f94,.3,.3),[TWX,41.6,TWZ],null,8);B.cyl(3,4,1.2,LM(0xe8e4dc),[TWX,42.6,TWZ],null,8);B.cyl(.12,.12,7,chG,[TWX+1.5,46,TWZ]);B.sph(.6,GL(0xf4f4f4,.3),[TWX-1.5,44.2,TWZ]);B.cyl(.4,.4,1,chG,[TWX-1.5,43.6,TWZ]);
 const twRed=glow(P,[TWX+1.5,49.6,TWZ],0xff2a1a,3,.9);glow(P,[TWX,39.1,TWZ],0xffd090,16,.35);
 B.box(26,7,16,LM(0xe8e4dc,{map:rep(lowT,4,2)}),[TWX+6,3.5,TWZ-4]);for(let x=-10;x<=10;x+=2.6)B.box(1.6,1.4,.1,winL,[TWX+6+x,4.6,TWZ+4.05]);
 // ---------- hangars, cargo sheds ----------
 const hM=GL(0xc8ccd2,.4,.5),hB=GL(0x3e5f94,.35,.3);
 for(const[x,z,w]of[[190,-50,60],[262,-50,54],[-190,-48,58]]){B.a(new THREE.CylinderGeometry(w*.42,w*.42,36,32,1,false,-PI/2,PI).rotateX(-PI/2),hM,[x,0,z],[0,0,0]);
  for(let i=0;i<8;i++)B.box(w*.105,w*.3,.3,i%2?hB:hM,[x-w*.37+i*w*.105,w*.15,z+18.2]);B.box(w*.85,1.2,.5,syel,[x,w*.31,z+18.3]);}
 for(let i=0;i<6;i++)block(B,-150-i*24,0,-20,20,14,R(7,11),LM(0xd8d0c4),0,{winM:winL,fh:3.2});
 // perimeter fence, service road, trees, birds
 for(let x=-460;x<=460;x+=6){B.box(.1,2.4,.1,LM(0x8a9098),[x,1.2,190]);}const fenceM=new THREE.MeshLambertMaterial({color:0x9aa0a8,transparent:true,opacity:.35});B.box(920,1.9,.04,fenceM,[0,1.3,190]);
 const tl=[];for(let i=0;i<230;i++){const x=R(-560,560),z=rnd()<.6?R(196,280):R(-200,-90);if(z<0&&x>-240&&x<300)continue;tl.push([x,hgt(x,z)-.2,z,R(1.2,2),R(0,6),[0x5a7a42,0x6a8a4a,0x4a6a3a,0x7a8a50][Math.floor(R(0,4))]]);}
 for(let i=0;i<120;i++){const s=rnd()<.5?-1:1,x=s*R(450,560),z=R(-90,200);tl.push([x,hgt(x,z)-.2,z,R(1.2,2),R(0,6),[0x5a7a42,0x6a8a4a][i%2]]);}trees(P,tl);
 grass(P,18000,[-82,-8,61.5,76.5],()=>0,()=>[0x93a05e,0x84965a,0xa0a86a,0x7a9050][Math.floor(R(0,4))]);
 {const sg=new Bld(),ylw=LM(0xffd21e),blk=LM(0x1a1a1e);for(const[x,z,n,ry]of[[-12,46.6,3,-1.3],[8,46.4,2,-1.4]]){const q=new Bld();q.box(n*1.1+.3,1.1,.35,blk,[0,.75,0]);for(let i=0;i<n;i++){q.box(1,.8,.02,i%2?blk:ylw,[-(n-1)*.55+i*1.1,.75,.18]);q.box(.5,.12,.025,i%2?ylw:blk,[-(n-1)*.55+i*1.1,.82,.19]);q.box(.12,.4,.025,i%2?ylw:blk,[-(n-1)*.55+i*1.1+.2,.72,.19]);}for(const s of[-1,1])q.box(.12,.3,.12,LM(0xd8d4cc),[s*(n*.55),.15,0]);const g=q.done(P,INK1);g.position.set(x,0,z);g.rotation.y=ry;}

  for(let x=-80;x<0;x+=6){sg.cyl(.05,.07,.35,LM(0xd8d4cc),[x,.17,48.6],null,6);sg.sph(.1,new THREE.MeshBasicMaterial({color:new THREE.Color(.4,.6,2)}),[x,.4,48.6]);}sg.done(P,INK1);}
 grass(P,16000,[-430,430,62,76],()=>0,()=>[0x93a05e,0x84965a,0xa0a86a][Math.floor(R(0,3))]);grass(P,16000,[-430,430,124,186],()=>0,()=>[0x93a05e,0x84965a,0xa0a86a][Math.floor(R(0,3))]);
 // distant city backlit by the sunrise (south-east) + north skyline
 const cwin=new THREE.MeshBasicMaterial({color:new THREE.Color(1.1,.85,.55),fog:true});
 const facT=(base,glass,lit)=>ctex(128,128,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=0;c<4;c++){x.fillStyle=rnd()<.22?lit:glass;x.fillRect(c*32+6,r*32+7,20,18);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(c*32+6,r*32+23,20,2);}x.fillStyle='rgba(0,0,0,.18)';for(let r=0;r<4;r++)x.fillRect(0,r*32,w,3);},[1,1]);
 const cityF=[['#8a8ea8','#5a6688','#ffc070'],['#9a96a8','#606c90','#ffd890'],['#7a84a0','#4e5a7e','#ffb860'],['#a49ca6','#6a7494','#ffcc80']].map(([a,b,c])=>new THREE.MeshBasicMaterial({map:facT(a,b,c),fog:false,color:new THREE.Color(.92,.9,.95)}));
 const roofC=new THREE.MeshBasicMaterial({color:0x6a6a84,fog:false});
 const apBld=(x,y,z,w,d,h,m,ry)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,T=8;for(let f=0;f<6;f++){const su=f<2?d/T:f<4?w/T:w/T,sv=f<2||f>3?h/T:d/T;for(let j=0;j<4;j++){const k=f*4+j;uv.setXY(k,uv.getX(k)*su,uv.getY(k)*sv);}}m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;
  B.a(g,m,[x,y+h/2,z],[0,ry,0]);B.box(w+.6,.8,d+.6,roofC,[x,y+h+.4,z],[0,ry,0]);if(rnd()<.5)B.box(w*.4,R(2,6),d*.4,roofC,[x,y+h+2,z],[0,ry,0]);};
 for(let i=0;i<30;i++){const x=R(110,430),z=R(300,400),h=R(18,74);apBld(x,hgt(x,z)-1,z,R(12,22),R(12,20),h,cityF[i%4],R(-.3,.3));}
 for(let i=0;i<20;i++){const x=R(-440,-160),z=R(-240,-195),h=R(16,58);apBld(x,hgt(x,z)-1,z,R(12,20),R(12,18),h,cityF[i%4],R(-.3,.3));}
 // windsock
 const WSX=-90,WSZ=69;B.cyl(.08,.1,6.5,LM(0xd8d4cc),[WSX,3.25,WSZ]);B.tor(.5,.05,chG,[WSX,6.4,WSZ],[0,PI/2,0]);B.box(3,.2,3,conc,[WSX,.1,WSZ]);
 const sock=new Bld();for(let i=0;i<5;i++)sock.a(new THREE.CylinderGeometry(.5-i*.065,.5-(i+1)*.065,.82,16,1,true).rotateZ(PI/2).translate(.41+i*.82,0,0),new THREE.MeshLambertMaterial({color:i%2?0xf4f2ec:0xff6a1a,side:THREE.DoubleSide}));
 const sockG=sock.done(G(P,[WSX,6.4,WSZ]),INK1);
 // apron flood masts
 const masts=[];for(const x of[-70,-18,34,86])for(const z of[36]){B.cyl(.35,.5,26,LM(0xd8d4cc),[x,13,z],null,12);B.box(4,1.4,.8,LM(0x3a3e44),[x,26.4,z]);for(let i=0;i<4;i++)B.box(.7,.5,.1,lW,[x-1.4+i*.95,26.2,z-.42]);masts.push(glow(P,[x,26.2,z-1],0xfff0c8,9,.45));}
 // ---- orbit subject: a parked service convoy (tractor + bag carts, airstair truck, crew van) on the open apron
 {const gl=GL(0x1a2a3a,.06,.6),blu=GL(0x3e5f94,.3),ylo=GL(0xffd21e,.35),wt=GL(0xf4f2ee,.25);
  veh(-38,34,0,(Q,R0)=>{B.box(2.6,.9,1.5,blu,Q(0,.85,0),R0);B.box(1,.9,1.3,gl,Q(-.5,1.7,0),R0);B.box(1.2,.1,1.5,blu,Q(-.5,2.2,0),R0);for(const a of[-.8,.8])for(const d of[-.7,.7])wheel(Q,R0,a,d,.36);});
  for(let i=0;i<3;i++)veh(-34.4+i*3.4,34,0,(Q,R0)=>{B.box(2.8,.15,1.5,LM(0x7a8088),Q(0,.62,0),R0);for(const a of[-1.35,1.35])B.box(.08,1.9,1.5,ylo,Q(a,1.5,0),R0);B.box(2.8,.1,1.6,blu,Q(0,2.45,0),R0);for(const a of[-1,1])for(const d of[-.6,.6])wheel(Q,R0,a,d,.3);B.box(.8,.08,.08,dk,Q(-1.7,.5,0),R0);
   for(let k=0;k<7;k++){const w=R(.45,.7),h=R(.3,.55);B.box(w,h,R(.3,.45),GL(bagC[Math.floor(R(0,8))],.45,.05),Q(-1+k%4*.62,.7+h/2+(k>3?.55:0),R(-.4,.4)),R0);}});
  veh(-30,28.5,.4,(Q,R0)=>{B.box(5.2,.5,2,wt,Q(0,.8,0),R0);B.box(1.6,1.3,2,wt,Q(1.9,1.6,0),R0);B.box(.1,.8,1.8,gl,Q(2.72,1.75,0),R0);for(const d of[-1.01,1.01])B.box(1.1,.6,.04,gl,Q(1.9,1.8,d),R0);B.box(5.3,.14,2.04,ylo,Q(0,.6,0),R0);for(const a of[-1.7,1.6])for(const d of[-.9,.9])wheel(Q,R0,a,d,.42);
   const T=.55;for(let k=0;k<11;k++)B.box(.32,.07,1.3,LM(0x9aa0a8),Q(-2.2+k*.3,1.15+k*.26,0),R0);for(const d of[-.7,.7]){B.a(new THREE.BoxGeometry(4.4,.12,.08),chG,Q(-.65,2.35,d),[0,R0[1],T]);B.a(new THREE.BoxGeometry(4.4,.06,.06),chG,Q(-.65,3.25,d),[0,R0[1],T]);}B.box(1.4,.08,1.4,LM(0x9aa0a8),Q(1.1,4.0,0),R0);for(const d of[-.7,.7])B.box(.06,1,.06,chG,Q(1.1,4.5,d),R0);});
  veh(-25,37.5,-.3,(Q,R0)=>{B.box(4.4,1.3,1.9,wt,Q(0,1.05,0),R0);B.box(1.2,.7,1.9,wt,Q(1.9,.7,0),R0);B.box(.08,.6,1.7,gl,Q(1.55,1.4,0),[0,R0[1],-.5]);for(const d of[-.96,.96])B.box(2.6,.45,.03,gl,Q(-.4,1.4,d),R0);B.box(4.42,.18,1.92,blu,Q(0,.75,0),R0);for(const a of[-1.5,1.5])for(const d of[-.85,.85])wheel(Q,R0,a,d,.38);B.box(.5,.12,.3,LM(0xff8a1a),Q(0,1.76,0),R0);});
  for(const[x,z]of[[-36,30.5],[-27,31],[-33,37.6],[-29,36.8]]){B.cyl(.04,.2,.6,GL(0xff6a1a,.4),[x,.3,z]);B.box(.38,.04,.38,GL(0xff6a1a,.4),[x,.02,z]);}}
 B.done(P,INK1,[glassM,winL,lW,lA,lB,pend,boardM,cwin,fenceM,...cityF,roofC]);M.done(P,null);
 const brd=birds(P,10,[20,0,40],90,34,0x2a2a3a,1.5);
 S.tick=t=>{
  // taxiing jet heads west along the taxiway
  const tu=fr(t/72),tx=170-tu*420;taxi.position.set(tx,YJ,55);taxi.rotation.set(0,PI,0);
  // take-off roll, rotation and climb into the sunrise
  const u=fr((t+16.3)/36),x=-300+760*u*u,lift=Math.max(0,x),y=YJ+lift*lift*.0009;toff.position.set(x,y,100);toff.rotation.set(0,0,Math.min(.24,lift*.0028));toff.visible=u<.985;
  for(const g of[taxi,toff]){const on=fr(t*.9+g.position.x*.01)<.12;g.bc.forEach(s=>s.material.opacity=on?.95:0);}
  tugGl.material.opacity=.3+.5*(fr(t*1.3)<.5?1:0);twRed.material.opacity=.4+.5*Math.max(0,Math.sin(t*2.4));
  appr.forEach((s,i)=>{const k=fr(t*.9)*16;s.material.opacity=Math.abs(k*10/16-(9-i))<.6?.9:0;});
  sockG.rotation.set(Math.sin(t*1.7)*.05,.55+Math.sin(t*.6)*.18,-.12+Math.sin(t*2.3)*.05);brd(t);};
 S.spots={gate:[-6,0,-21],apron:[6,0,-6],jetBridge:[-16.5,4.0,-19.5],tug:[-12.5,0,-27],bags:[14,0,-14],runwayEdge:[-40,0,72],windsock:[-87,0,66],tower:[TWX-6,0,TWZ+8]};
 S.cams={
  gateLow:[[8,1.2,-26],[4,1.4,-24.6],[-10,4.2,-14],[-10,4.6,-10],42,16],
  apronGlide:[[36,2.6,24],[22,2.8,28],[-8,3.2,-4],[-12,3.4,-6],44,12],
  takeoff:[[-62,1.6,68],[-50,1.9,70],[10,6,100],[40,11,100],40,10],
  towerRise:[[100,3,-40],[101,30,-38],[TWX,32,TWZ],[TWX,42,TWZ],44,10],
  hallView:[[-34,5.3,-49],[-22,5.4,-47],[-10,4.4,-12],[-8,4.6,-8],46,12],
  sunriseWide:[[-44,19,-30],[-34,21,-24],[30,2,70],[40,4,80],46,3],
  taxiPass:[[-34,1.15,66],[-24,1.3,66.5],[40,4,56],[60,4.5,56],40,12],
  windsock:[[-83,1.6,62.5],[-85,2.2,63.5],[-90,6.2,69],[-90,6.4,70],40,16]};
 S.orbit={c:[-32,2.5,33],r:19,h:3.5};
 // ---- foreground dressing near every lens: chocks, cones, cases on the apron; edge lights + signs on grass
 {const D=new Bld(),cone=GL(0xff6a1a,.4),chk=GL(0xffd21e,.4),blk=LM(0x1a1a1e),eL=new THREE.MeshBasicMaterial({color:new THREE.Color(.35,.55,1.8)});
  const put=(x,z,ch,i)=>{if(z<-31||Math.abs(x)>430)return;const gy=Math.abs(z-15)<120&&Math.abs(x)<430?0:hgt(x,z),grassy=(z>61.5&&z<76.5)||z>123.5||(z>49&&z<61&&0);
   if(z>76.5&&z<123.5)return;if(z>48.5&&z<61.5)return;
   if(grassy)return;if(0){if(i%2){D.cyl(.05,.07,.35,LM(0xd8d4cc),[x,gy+.17,z],null,6);D.sph(.11,eL,[x,gy+.4,z]);}else{const w=R(.8,1.6);D.box(w,.55,.25,blk,[x,gy+.45,z],[0,R(-.4,.4),0]);D.box(w-.1,.4,.27,chk,[x,gy+.45,z],[0,R(-.4,.4),0]);for(const q of[-1,1])D.box(.08,.25,.08,LM(0xd8d4cc),[x+q*w*.35,gy+.12,z]);}return;}
   const k=i%4,ry=R(0,6);if(k===0||ch<1.1){D.cyl(.04,.2,.6,cone,[x,gy+.3,z]);D.box(.4,.04,.4,cone,[x,gy+.02,z],[0,ry,0]);D.cyl(.06,.15,.06,wh,[x,gy+.36,z]);}
   else if(k===1){for(const q of[-.22,.22])D.a(ext([[-.25,0],[.25,0],[.12,.22],[-.12,.22]],.18,.02),chk,[x+q*Math.cos(ry),gy,z-q*Math.sin(ry)],[0,ry,0]);D.box(.5,.03,.03,blk,[x,gy+.12,z],[0,ry+PI/2,0]);}
   else if(k===2){const c=bagC[Math.floor(R(0,8))],w=R(.45,.65);D.box(w,R(.55,.75),.28,GL(c,.45,.05),[x,gy+.34,z],[0,ry,0]);D.box(.3,.04,.04,blk,[x,gy+.72,z],[0,ry,0]);}
   else{D.box(1.2,.08,.08,GL(0xd8d4cc,.3,.6),[x,gy+.25,z],[0,ry,0]);D.cyl(.12,.12,.1,tyreM,[x,gy+.12,z],[PI/2,ry,0],10);D.cyl(.04,.2,.6,cone,[x+.8,gy+.3,z+.5]);D.box(.4,.04,.4,cone,[x+.8,gy+.02,z+.5]);}};
  const lens=(p,l)=>{const ch=p[1];if(ch>6||p[2]<-31)return;const dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L;for(let i=0;i<4;i++){const d=R(Math.max(2.6,ch*1.5),Math.max(7,ch*2.6)),lat=R(-.3,.3)*d;put(p[0]+fx*d-fz*lat,p[2]+fz*d+fx*lat,ch,i);}};
  for(const k in S.cams){const c=S.cams[k];lens(c[0],c[2]);lens(c[1],c[3]||c[2]);}
  D.done(P,INK1,[eL]);}
});
