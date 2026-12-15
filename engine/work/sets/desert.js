// ===== DESERT: blazing noon in an old-west canyon town. Red canyon walls and mesas, dirt main street, false-front buildings, water tower, windmill, saguaros, tumbleweeds, vultures.
defSet('desert',{title:'Desert',desc:'Blazing noon in an old-west canyon town: dusty main street of false-front wooden buildings, saloon, water tower, windmill, covered wagon, saguaro cacti, rolling tumbleweeds, red mesas and circling vultures.',
 pal:['#b4452a rust red','#d8a860 sandy ochre','#e8d8b8 sun-bleached wood','#4f8a3a cactus green','#1f4fb8 deep cobalt sky'],
 mood:{sun:0xfff4dc,si:3.5,sd:[-.594,.407,.694],ink:.95,h:1.35,hc:0xa8ccff,hg:0xb8703a,fog:0xe6d2b8,fn:130,ff:1100,tint:[1.03,1,.95],css:'saturate(1.1) contrast(1.12) brightness(1.02)',warm:'rgba(255,170,90,.09)',leak:.45,rays:.25},
 sky:{top:0x1440b0,mid:0x3f86e0,hor:0xd8e4ec,sun:[-.594,.407,.694],sunC:0x706b5c,sunSize:.5,glow:1.35,cl:{cover:.3,cover2:.3,speed:.7,scale:.8,c:0xffffff,shade:0xb8c8e0,soft:.15},
  ranges:[{c:0xc27a50,h:78,r:660,mesa:1},{c:0xb0603a,h:56,r:600,mesa:1},{c:0xc88a58,h:34,r:540,rough:.5}]},
 weather:'dust',wx:{n:1100,c:0xf4dcb4,s:.05,op:.5}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const wig=(x,s)=>5*Math.sin(x*.031+1+s*2)+3*Math.sin(x*.083+2+s)+1.5*Math.sin(x*.21+s*3),tinv=u=>.5-Math.sin(Math.asin(cl(1-2*u))/3);
 // --- set-local helpers: foreground dressing along every cam (never in the lens path, kept under the sight line to the subject) ---
 const dressCams=(cams,hgt,ok,n=16,dmax=11)=>{const out=[],path=[];for(const c of Object.values(cams))for(let u=0;u<=1.001;u+=.1)path.push([lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)]);
  for(const c of Object.values(cams))for(const e of[0,.5,1]){const p=c[0].map((v,i)=>lerp(v,c[1][i],e)),l=c[2].map((v,i)=>lerp(v,(c[3]||c[2])[i],e));const gy=hgt(p[0],p[2]);if(p[1]-gy>4.5)continue;
   let dx=l[0]-p[0],dz=l[2]-p[2];const L=Math.hypot(dx,dz);if(L<1.5)continue;dx/=L;dz/=L;const hw=Math.tan((c[4]||46)*PI/360)*.5625;
   for(let k=0;k<n;k++){const D=R(1.7,Math.min(dmax,L*.8));const lat=(rnd()<.5?-1:1)*R(.12,1.2)*hw*D;const x=p[0]+dx*D-dz*lat,z=p[2]+dz*D+dx*lat;if(!ok(x,z))continue;
    if(path.some(q=>Math.hypot(q[0]-x,q[1]-z)<.85))continue;const y=hgt(x,z),sl=p[1]+(l[1]-p[1])*D/L;const mh=Math.min(sl-y-.3,(p[1]-gy)*.7+.15);if(mh<.1)continue;out.push([x,y,z,mh,R(0,6.3),D]);}}return out;};

 const inBut=(x,z,m=0)=>BUT.some(([bx,bz,r])=>Math.hypot(x-bx,z-bz)<r*.5+18+m);
 const terr=y=>{const k=Math.floor(y/7),f=y/7-k;return (k+ss(.5,.92,f))*7;};
 const BUT=[[230,-30,80,70],[-260,40,95,85],[140,190,60,55],[-120,-210,70,60],[330,150,70,90],[-380,-120,90,75],[60,-330,110,95]];
 const hgt=(x,z)=>{let y=nz(x,z,1.6)*.6+.3*Math.sin(x*.21)*Math.sin(z*.17);const town=ss(48,30,Math.abs(z))*ss(95,70,Math.abs(x));y*=1-town*.85;
  const az=Math.abs(z)+wig(x,z>0?1:-1);let w=62*ss(66,84,az)+Math.max(0,az-84)*.25;
  return y+(w>1?terr(w):w);};
 const WX=47,WZ=-15,MX=-50,MZ=17,GX=-8,GZ=1.5;
 S.cams={
  streetLow:[[36,.5,2.6],[24,.65,2.2],[-30,4.2,0],[-30,4.8,0],44,14],
  saloonPush:[[-1,1.6,6],[-2.8,1.7,1.2],[-3,2.6,-8],[-3,2,-8],44,16],
  wagonGlide:[[-15,1.2,5],[-11,1.5,6],[GX,1.2,GZ],[GX+1,1.4,GZ],42,14],
  waterTowerRise:[[WX-6,1.4,WZ+14],[WX-8,8,WZ+16],[WX,6,WZ],[WX,12,WZ],46,10],
  cactusClose:[[-39.6,1.2,-1.6],[-38.8,1.4,-.8],[-46,3,-9],[-46,3.4,-9],50,16],
  windmillLook:[[MX+5,1.2,MZ-6],[MX+4,1.4,MZ-5],[MX,8,MZ],[MX,11,MZ],50,10],
  roadOut:[[58,1.7,1.5],[78,1.9,1],[220,22,-22],[230,30,-25],46,10],
  canyonWide:[[66,30,-56],[54,38,-62],[0,0,4],[-14,45,18],46,8]};
 // ---------- textures ----------
 const sandTx=ctex(512,512,(x,w,h)=>{x.fillStyle='#ece0cc';x.fillRect(0,0,w,h);for(let i=0;i<3000;i++){x.fillStyle=['#fff6e6','#d8c0a0','#c8a888','#fffaf0'][i%4];x.globalAlpha=R(.25,.6);x.beginPath();x.arc(rnd()*w,rnd()*h,R(.8,3),0,7);x.fill();}x.globalAlpha=1;
  x.strokeStyle='rgba(120,80,50,.22)';x.lineWidth=1.2;for(let i=0;i<40;i++){let a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);for(let k=0;k<5;k++){a+=R(-25,25);b+=R(-25,25);x.lineTo(a,b);}x.stroke();}});
 const rockTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#e8d8c8';x.fillRect(0,0,w,h);for(let j=0;j<26;j++){x.fillStyle=`rgba(${R(120,200)|0},${R(70,120)|0},${R(40,80)|0},${R(.15,.35)})`;x.fillRect(0,j*10+R(-3,3),w,R(2,7));}for(let i=0;i<300;i++){x.fillStyle=['rgba(255,240,220,.35)','rgba(90,40,20,.25)'][i%2];x.fillRect(rnd()*w,rnd()*h,R(1,4),R(1,3));}},[1,1]);
 const clapTx=ctex(256,256,(x,w,h)=>{for(let j=0;j<10;j++){const v=R(215,245)|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(0,j*25.6,w,25.6);x.fillStyle='rgba(60,40,30,.35)';x.fillRect(0,j*25.6+23,w,2.6);x.strokeStyle='rgba(120,100,80,.18)';for(let k=0;k<4;k++){x.beginPath();x.moveTo(0,j*25.6+R(3,20));x.bezierCurveTo(80,j*25.6+R(3,20),170,j*25.6+R(3,20),256,j*25.6+R(3,20));x.stroke();}}for(let i=0;i<12;i++){x.fillStyle='rgba(255,255,255,.25)';x.fillRect(rnd()*w,rnd()*h,R(10,40),R(4,12));}},[1,1]);
 const ribTx=ctex(64,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#e8f0d8':'#a8c090';x.fillRect(i*8,0,8,h);}x.fillStyle='rgba(255,255,230,.6)';for(let i=0;i<40;i++)x.fillRect(rnd()*w,rnd()*h,1.5,1.5);},[3,2]);
 // ---------- ground ----------
 const fT=(o)=>{const n=o.n||360,A=o.A||540,k=o.k||5,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+(o.cx||0),z=f(p.getZ(i))+(o.cz||0);const yy=o.h(x,z);p.setXYZ(i,x,yy,z);uv.setXY(i,(x+yy*.7)/o.ts,(z+yy)/o.ts);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.93+.14*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=o.tex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;m.receiveShadow=true;return m;};
 const BAND=[0xb4552e,0xd08a4a,0x9a3e26,0xe0a872,0xc0663a,0xa84a2c];
 fT({h:hgt,ts:7,tex:sandTx,col:(x,z,y,s)=>{if(y>2.5){const b=BAND[Math.floor((y+nz(x*.3,z*.3,1)*1.5)/3.5)%BAND.length];return s>.3?b:0xd49a62;}if(Math.abs(x-2)<(Math.abs(z)<22?1.1:2.4)&&Math.abs(z)<66&&y<2.5){return Math.abs(Math.abs(x-2)-.9)<.3?0xb8946a:0xd2ae82;}if(Math.abs(z)<4.5&&Math.abs(x)<520){const az=Math.abs(Math.abs(z)-1.2);return az<.35?0xb8946a:0xd8b488;}if(Math.abs(z)<30&&Math.abs(x)<75)return 0xd4ad80;const m=nz(x*2,z*2,2);return m>.4?0xdca070:m>-.3?0xe2b07a:0xcf8c58;}});
 // mesas/buttes: own meshes with ledged strata walls, talus aprons and flat caps
 {const gs=[];BUT.forEach(([bx,bz,r0,h],bi)=>{const r=r0*.5,y0=Math.min(hgt(bx-r,bz),hgt(bx+r,bz),hgt(bx,bz-r),hgt(bx,bz+r))-2,ph=bi*1.7;const prof=[[-8,r+18],[0,r+14],[h*.12,r+5],[h*.18,r+1]];let k=0;for(let y=h*.18;y<h-6;y+=7,k++){const rr=r-k*.45;prof.push([y+.4,rr],[y+5.6,rr-.25],[y+6.3,rr-1.5]);}const rt=r-k*.45-1.5;prof.push([h,rt],[h+.7,rt-2.5],[h+1.1,rt*.6],[h+1.3,0]);
  const NA=120,pos=[],col=[],uv=[],idx=[],c=new THREE.Color();const f=a=>1+.1*Math.sin(3*a+ph)+.06*Math.sin(7*a+2*ph)+.035*Math.sin(17*a+ph)+.02*Math.sin(41*a+ph*3);
  for(let i=0;i<=NA;i++){const a=i/NA*2*PI,fa=f(a);for(let j=0;j<prof.length;j++){const[y,rr]=prof[j];const R0=rr*fa+(j>3&&j<prof.length-3?.9*Math.sin(a*7+Math.floor(y/7)*1.3)+.5*Math.sin(a*19+Math.floor(y/7)*2.7):0);pos.push(bx+Math.cos(a)*R0,y0+y,bz+Math.sin(a)*R0);uv.push(a*r/18,y/14);
   const cap=j>=prof.length-3,tal=j<3;c.setHex(cap?0xc89060:tal?0xc8784a:BAND[Math.floor((y+3*Math.sin(a*4+ph))/4.5)%BAND.length]);col.push(c.r,c.g,c.b);if(i<NA&&j<prof.length-1){const q=i*prof.length+j;idx.push(q,q+1,q+prof.length,q+1,q+prof.length+1,q+prof.length);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();gs.push(g.toNonIndexed());});
  const m=add(P,mergeGeometries(gs),LM(0xffffff,{vertexColors:true,map:rep(rockTx,1,1)}));m.castShadow=false;}
 // canyon walls: own meshes with strata bands, grooves and ledges (world-space UVs, no stretched streaks)
 {const gs=[];for(const sd of[-1,1]){const NX=420,YS=[-4];for(let b=0;b<9;b++)for(const f of[.02,.3,.62,.78,.9,.97])YS.push((b+f)*7);const NR=YS.length+3,pos=[],col=[],uv=[],idx=[],c=new THREE.Color(),cH=new THREE.Color(0xc8784a);
  for(let i=0;i<=NX;i++){const x=lerp(-560,560,i/NX),w=wig(x,sd);const zr=yy=>{const b=Math.floor(Math.max(0,yy)/7),f=Math.max(0,yy)/7-b;return 66-w+18*tinv(cl(yy/62))-3+1.1*ss(.74,.84,f)*ss(1,.93,f)+.6*Math.sin(x*.07+b*1.9)+.35*Math.sin(x*.19+b*.7);};
   const rows=YS.map(y=>{const yy=Math.min(y,62.4);return[yy,zr(yy)];});const zt=zr(62.4);rows.push([63,zt+.6],[63.4,zt+3],[63.6,zt+9]);
   rows.forEach(([y,za],j)=>{pos.push(x,y,sd*za);uv.push(x/14,y/14);const b=Math.floor((y+1.2*Math.sin(x*.05+sd))/4.6);c.setHex(j>=NR-3?0xc89060:BAND[((b%BAND.length)+BAND.length)%BAND.length]);c.multiplyScalar(.92+.1*Math.sin(x*.13+b)+.05*rnd());if(y<3)c.lerp(cH,.5);col.push(c.r,c.g,c.b);
    if(i<NX&&j<NR-1){const q=i*NR+j;idx.push(q,q+NR,q+1,q+1,q+NR,q+NR+1);}});}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();gs.push(g);}
  const m=add(P,mergeGeometries(gs),LM(0xffffff,{vertexColors:true,map:rep(rockTx,1,1),side:THREE.DoubleSide}));m.castShadow=false;m.receiveShadow=true;}
 // canyon wall detail: talus boulders at the foot of the cliffs
 const rkM=LM(0xffffff,{map:rockTx,flatShading:true});
 scatInk(P,rockG[0],rkM,260,i=>{const x=R(-300,300),sd=i%2?1:-1;let z=sd*(66-wig(x,sd)-R(2.6,7));const y=hgt(x,z);if(y>3)return null;return[x,y,z,R(1,3.5),R(0,6),[0xc0603a,0xd8905a,0xa84a2c][i%3]];});
 scatInk(P,rockG[1],rkM,140,()=>{const x=R(-120,120),z=R(-60,60);if(Math.abs(z)<34&&Math.abs(x)<80)return null;return[x,hgt(x,z),z,R(.5,2),R(0,6),[0xc8784a,0xb05a34][Math.floor(R(0,2))]];});
 // ---------- town: false-front buildings on both sides of main street ----------
 const b=new Bld(),wm=c=>LM(c,{map:rep(clapTx,1.5,1.5)}),plank=LM(0xd8c0a0,{map:rep(TXS.plank,.6,.6)}),post=LM(0xa88a68,{map:TX.wood}),dark=LM(0x2a1e18),trim=LM(0xf0e6d4),roofM=LM(0x8a7a6a,{map:rep(TXS.shingle,1,1)}),tin=GL(0x9aa0a4,.45,.5);
 const WALL=[0xd8c4a4,0xb8584a,0x8aa0b0,0xd8a860,0xe8e0d0,0x9a7a5a,0x6f8a6a,0xc89a7a];
 const winM=LM(0xffffff,{map:winTex(0,'#f0e6d4','#3a4a5a','#7f9ab4')});
 const shop=(x,s,w,d,h,col,o={})=>{const ry=s>0?PI:0,c=Math.cos(ry),sn=Math.sin(ry),zf=s*8;const Q=(a,hh,dd)=>[x+a*c+dd*sn,hh,zf-a*sn+dd*c];const W=wm(WALL[col]);
  b.box(w,h,d,W,Q(0,h/2,-d/2),[0,ry,0]);b.box(w+.3,.25,d+.3,roofM,Q(0,h+.12,-d/2),[0,ry,0]);const fh=o.fh??2.2;
  b.box(w+.2,h+fh,.3,W,Q(0,(h+fh)/2,.1),[0,ry,0]);b.box(w+.5,.22,.5,trim,Q(0,h+fh+.11,.1),[0,ry,0]);if(o.step){b.box(w*.45,.9,.3,W,Q(0,h+fh+.45,.1),[0,ry,0]);b.box(w*.45+.3,.18,.45,trim,Q(0,h+fh+.95,.1),[0,ry,0]);}
  b.box(w*.62,.85,.12,LM(o.sign??0x7a3a28),Q(0,h+fh*.45,.3),[0,ry,0]);b.box(w*.62+.2,1.05,.08,trim,Q(0,h+fh*.45,.26),[0,ry,0]);
  const fl=o.floors||1;if(fl>1)for(let i=0;i<3;i++)b.box(.9,1.3,.1,winM,Q(-w/3+i*w/3,h*.74,.3),[0,ry,0]);
  b.box(1.3,2.3,.12,o.doorM||dark,Q(0,1.15+.25,.3),[0,ry,0]);for(const sd of[-1,1])b.box(w*.24,1.5,.1,winM,Q(sd*w*.3,1.75,.3),[0,ry,0]);
  // boardwalk, posts, awning or balcony
  b.box(w+.6,.25,2.8,plank,Q(0,.13,1.55),[0,ry,0]);b.box(w+.6,.25,.15,post,Q(0,.13,2.95),[0,ry,0]);
  for(let i=0;i<=3;i++){const a=-w/2+i*w/3;b.box(.18,o.bal?3.4:3.1,.18,post,Q(a,(o.bal?3.4:3.1)/2+.25,2.8),[0,ry,0]);}
  if(o.bal){b.box(w+.6,.18,2.9,plank,Q(0,3.6,1.5),[0,ry,0]);b.box(w+.6,.1,.1,post,Q(0,4.55,2.85),[0,ry,0]);for(let i=0;i<=Math.floor(w/.5);i++)b.box(.06,.9,.06,post,Q(-w/2-.2+i*.5,4.1,2.85),[0,ry,0]);for(let i=0;i<3;i++)b.box(1.1,1.8,.1,winM,Q(-w/3+i*w/3,4.6,.3),[0,ry,0]);b.box(w+.8,.12,3,tin,Q(0,5.6,1.45),[-s*.16,ry,0]);}
  else b.box(w+.8,.12,3.1,o.tinA?tin:roofM,Q(0,3.45,1.45),[-s*.16,ry,0]);
  if(o.pipe)b.cyl(.13,.13,2,dark,Q(w*.3,h+1,-d*.6));};
 // north side (s=-1, faces +z) and south side (s=1, faces -z)
 const N=[[-34,9,11,5.5,0,{step:1}],[-23,10,12,7.5,4,{floors:2,bal:1,fh:1.6,sign:0x2f4a6a}],[-12.5,8,10,5,1,{tinA:1,sign:0x3a5a3a}],[-3,9,11,5.5,3,{step:1,sign:0x6a2a20}],[7,8,10,5.2,2,{pipe:1}],[17,10,12,6,5,{step:1,sign:0x8a5a20}],[28,9,10,5.5,6,{tinA:1}],[38,8,10,5,7,{step:1}]];
 const Sd=[[-35,9,10,5.5,2,{tinA:1}],[-25,8,10,5,7,{step:1,sign:0x2a4a5a}],[-14,12,13,8,0,{floors:2,bal:1,fh:1.4,sign:0x7a2a20}],[-2,9,11,5.5,6,{step:1}],[9,9,10,5.4,4,{pipe:1,sign:0x3a3a3a}],[19,8,10,5,1,{floors:1}],[29,10,12,6,3,{step:1,tinA:1}],[39,8,10,5,5,{}]];
 N.forEach(q=>shop(q[0],-1,...q.slice(1)));Sd.forEach(q=>shop(q[0],1,...q.slice(1)));
 // saloon swinging doors (the -3 north building)
 for(const sd of[-1,1])b.box(.6,1.1,.06,LM(0xc8a070,{map:TX.wood}),[-3+sd*.32,1.55,-7.6]);
 // hitching posts, troughs, barrels, crates along the boardwalks
 const bar=LM(0x8a5a34,{map:TX.wood}),hoop=GL(0x2a2a2a,.4,.6),crate=LM(0xc9a06a,{map:TX.wood});
 for(let x=-36;x<=40;x+=R(9,13))for(const s of[-1,1]){const z=s*(4.4);if(s>0&&x>-18&&x<-6)continue;b.box(.16,1.1,.16,post,[x-1.2,.55,z]);b.box(.16,1.1,.16,post,[x+1.2,.55,z]);b.box(2.6,.14,.14,post,[x,1.02,z]);if(rnd()<.5){b.box(2,.6,.7,plank,[x+R(-4,4),.3,z-s*.7]);}}
 for(let i=0;i<40;i++){const x=R(-40,42),s=rnd()<.5?1:-1,z=s*R(6,7.4);if(rnd()<.55){b.cyl(.32,.32,.9,bar,[x,.25+.45,z]);b.cyl(.335,.335,.06,hoop,[x,.45,z]);b.cyl(.335,.335,.06,hoop,[x,.95,z]);}else{const q=R(.6,.9);b.box(q,q,q,crate,[x,.25+q/2,z],[0,R(0,1),0]);}}
 b.done(P,INK1);
 // ---------- outskirts: back-row shacks, church, stable + corral, haystacks, outhouses ----------
 const ob=new Bld(),shW=[0xc8a880,0xa07a58,0xd8c4a4,0x9a6a4a,0xb8906a].map(c=>LM(c,{map:rep(clapTx,1,1)})),shR=LM(0x7a6a5c,{map:rep(TXS.shingle,1,1)}),tinR=LM(0x9aa0a6,{map:rep(TXS.shingle,1,1)});
 const shacks=[[-38,-27,7,6,.1],[-27,-29,6,5,-.15],[-15,-28,8,6,.05],[22,-27,7,5,.12],[33,-29,6,5,-.08],[-40,27,6,5,-.1],[-28,28,7,6,.15],[24,27,8,6,-.06],[35,28,6,5,.1],[8,29,6,5,.2]];
 shacks.forEach(([x,z,w,d,ry],i)=>{const y=hgt(x,z)-.1;gable(ob,x,y,z,w,d,3,shW[i%5],i%3?shR:tinR,ry,{door:0,rh:1.6});ob.box(w+.6,.2,d+.6,plank,[x,y+.05,z],[0,ry,0]);});
 // church with steeple at the west end
 {const x=-62,z=-14,y=hgt(x,z)-.1;gable(ob,x,y,z,8,13,5,LM(0xf0e8d8,{map:rep(clapTx,1.5,1.5)}),shR,PI/2,{door:0,rh:3.4});ob.box(3,4,3,LM(0xf0e8d8,{map:rep(clapTx,1,1)}),[x+6.2,y+7,z]);ob.cyl(.1,2.3,3.2,shR,[x+6.2,y+10.6,z],null,4);ob.box(.12,1.1,.12,dark,[x+6.2,y+12.6,z]);ob.box(.12,.12,.6,dark,[x+6.2,y+12.8,z]);ob.box(1.2,1.6,.1,dark,[x+7.75,y+7.4,z],[0,PI/2,0]);}
 // stable + corral fence east of town
 {const x=56,z=22,y=hgt(x,z)-.1;gable(ob,x,y,z,10,7,4,LM(0x9a4a34,{map:rep(clapTx,1.5,1)}),shR,0,{door:0,rh:2.6});
  const cx=56,cz=36,cr=8;for(let i=0;i<28;i++){const a0=i/28*2*PI,a1=(i+1)/28*2*PI;if(i===3)continue;const x0=cx+Math.cos(a0)*cr,z0=cz+Math.sin(a0)*cr,x1=cx+Math.cos(a1)*cr,z1=cz+Math.sin(a1)*cr,yy=hgt(x0,z0);ob.box(.16,1.4,.16,post,[x0,yy+.6,z0]);for(const h of[.55,1.1])ob.box(Math.hypot(x1-x0,z1-z0)+.1,.1,.08,post,[(x0+x1)/2,yy+h,(z0+z1)/2],[0,-Math.atan2(z1-z0,x1-x0),0]);}}
 [[50,30],[62,28],[-52,4],[-55,9],[46,-24]].forEach(([x,z],i)=>{ob.cyl(.7,.75,1.1,LM(0xe0c070,{map:TX.leaf}),[x,hgt(x,z)+.55,z],[PI/2,R(0,3),0],14);});
 [[-46,-33],[42,-35],[-34,35],[16,35]].forEach(([x,z])=>{const y=hgt(x,z);ob.box(1.1,2.2,1.1,shW[2],[x,y+1.1,z]);ob.box(1.3,.12,1.3,shR,[x,y+2.25,z],[.15,0,0]);});
 // street dressing: wheel ruts, stones, a lost wagon wheel, crates by the near end
 const rutM=LM(0x9a7450);for(const zz of[-1.9,-.5,1.1,2.5])for(let x=-90;x<90;x+=6)ob.box(6.1,.02,.18,rutM,[x+3,.015+hgt(x+3,zz)*0,zz],[0,R(-.02,.02),0]);
 ob.tor(.55,.05,LM(0x5a3a22),[28,.08,3.6],[PI/2,0,0]);for(let i=0;i<8;i++)ob.box(.04,1.1,.04,LM(0x7a5030),[28,.09,3.6],[PI/2,0,i*PI/8]);
 for(const[x,z,q]of[[31,-3.2,.7],[31.8,-3.6,.55],[31.3,-3.4,.5]])ob.box(q,q,q,crate,[x,q/2+(q===.5?.7:0),z],[0,R(0,1),0]);ob.cyl(.32,.32,.9,bar,[32.6,.45,-2.8]);
 ob.done(P,INK1);
 scat(P,rockG[2],rkM,500,()=>{const x=R(-60,60),z=R(-4.5,4.5);return[x,.01,z,R(.06,.16),R(0,6),[0xc8a070,0xb08a60,0xd8b488][Math.floor(R(0,3))]];},0);
 // rooftop clutter so roofs read from above
 const rb=new Bld();[...N.map(q=>[q[0],-1,q[2],q[3],q[4]]),...Sd.map(q=>[q[0],1,q[2],q[3],q[4]])].forEach(([x,s0,w,d,h],i)=>{const zc=s0*8+s0*d/2;if(i%2)rb.cyl(.15,.15,1.2,dark,[x-w*.25,h+.85,zc+R(-1,1)],null,8);if(i%3===0)rb.cyl(.5,.5,.9,bar,[x+w*.2,h+.7,zc]);if(i%3===1)rb.box(1.2,.6,1,LM(0xb89a7a,{map:TX.wood}),[x,h+.55,zc+R(-1,1)]);});rb.done(P,INK1);
 // ---------- water tower ----------
 const wt=new Bld(),wood=LM(0xb88a5a,{map:rep(TXS.plank,.5,1)}),wood2=LM(0x9a6a44,{map:TX.wood});
 for(const a of[-1,1])for(const c of[-1,1])wt.box(.3,9,.3,wood2,[WX+a*1.9,4.5,WZ+c*1.9],[-c*.03,0,a*.03]);
 for(let y=2;y<9;y+=3){for(const a of[-1,1]){wt.box(4.2,.18,.18,wood2,[WX,y,WZ+a*1.85]);wt.box(.18,.18,4.2,wood2,[WX+a*1.85,y,WZ]);wt.box(.12,3.6,.12,wood2,[WX+a*1.85,y+1.4,WZ],[.85,0,0]);wt.box(.12,3.6,.12,wood2,[WX,y+1.4,WZ+a*1.85],[0,0,.85]);}}
 wt.box(4.6,.3,4.6,wood2,[WX,9.1,WZ]);wt.cyl(2.5,2.6,4.2,wood,[WX,11.3,WZ],null,24);for(const y of[9.8,11.3,12.8])wt.tor(2.6,.07,hoop,[WX,y,WZ],[PI/2,0,0]);wt.cyl(.1,2.9,1.6,roofM,[WX,14.2,WZ],null,24);wt.cyl(.15,.15,6,hoop,[WX+2.4,6,WZ+.5]);wt.cyl(.15,.15,.15,hoop,[WX+2.4,9,WZ+.5]);
 wt.done(P,INK1);
 // ---------- windmill (rotating fan) ----------
 const wmB=new Bld(),steel=GL(0x8a8e92,.4,.6);for(const a of[-1,1])for(const c of[-1,1])wmB.box(.14,11.1,.14,steel,[MX+a*.9,5.5,MZ+c*.9],[-c*.075,0,a*.075]);for(let y=1.5;y<11;y+=2.2)wmB.box(1.9-y*.13,.08,1.9-y*.13,steel,[MX,y,MZ]);wmB.box(.8,.55,.9,steel,[MX,11.25,MZ]);wmB.cyl(.09,.09,.75,steel,[MX,11.3,MZ-.55],[PI/2,0,0],10);wmB.box(.16,.16,2.6,steel,[MX,11.3,MZ+1.7]);wmB.box(.07,.07,2.25,steel,[MX,11.75,MZ+1.55],[-.22,0,0]);{const vn=LM(0xd8c8a8,{map:rep(TX.wood,1,1)});wmB.box(.08,1.2,1.7,vn,[MX,11.4,MZ+3]);wmB.box(.11,.08,1.8,steel,[MX,12.02,MZ+3]);wmB.box(.11,.08,1.8,steel,[MX,10.78,MZ+3]);wmB.box(.11,1.32,.08,steel,[MX,11.4,MZ+3.88]);}wmB.box(3.2,.4,.4,LM(0xe8d8b8,{map:TX.wood}),[MX+.6,.2,MZ+2]);
 wmB.done(P,INK1);const fan=new Bld(),bladeM=GL(0xe8e0d0,.5,.2);for(let i=0;i<14;i++){const a=i/14*2*PI;fan.box(.34,1.45,.03,bladeM,[Math.cos(a)*1.2,Math.sin(a)*1.2,0],[0,.3,a-PI/2]);}fan.tor(1.97,.035,steel,[0,0,-.07]);fan.tor(.45,.05,steel,[0,0,-.07]);for(let i=0;i<4;i++){const a=i/4*2*PI+.2;fan.box(.04,1.5,.04,steel,[Math.cos(a)*1.2,Math.sin(a)*1.2,-.07],[0,0,a-PI/2]);}fan.cyl(.12,.12,.3,steel,[0,0,0],[PI/2,0,0]);
 const fanG=fan.done(P,INK1);fanG.position.set(MX,11.3,MZ-.55);
 // ---------- covered wagon ----------
 const wg=new Bld(),wheel=(x,y,z,r)=>{wg.tor(r,.06,LM(0x5a3a22),[x,y,z],[0,0,0]);for(let i=0;i<12;i++)wg.box(.05,r*2,.05,LM(0x7a5030),[x,y,z],[0,0,i*PI/12]);wg.cyl(.13,.13,.24,LM(0x3a2a1a),[x,y,z],[PI/2,0,0]);};
 wg.box(4,.6,1.7,LM(0x9a6a40,{map:TX.wood}),[GX,1.25,GZ]);wg.a(new THREE.CylinderGeometry(1.05,1.05,3.8,16,1,true,0,PI),LM(0xf2ead8,{side:THREE.DoubleSide}),[GX,1.55,GZ],[0,0,PI/2]);for(let i=0;i<5;i++)wg.a(new THREE.TorusGeometry(1.06,.03,6,16,PI),LM(0x8a6a4a),[GX-1.8+i*.9,1.55,GZ],[0,PI/2,0]);
 for(const sx of[-1.4,1.4])for(const sz2 of[-1,1])wheel(GX+sx,sx<0?.62:.55,GZ+sz2*.95,sx<0?.62:.55);wg.box(2.6,.1,.1,LM(0x7a5030),[GX+3.2,.75,GZ],[0,0,.15]);
 wg.box(.6,.5,.6,crate,[GX+1.4,1.8,GZ+.3]);wg.done(P,INK1);
 // water trough + well
 const tr=new Bld();tr.box(2.4,.7,.9,LM(0x8a6040,{map:TX.wood}),[12,.35,-3.6]);tr.box(2.2,.05,.7,LM(0x4a7a8a),[12,.66,-3.6]);tr.done(P,INK1);
 // ---------- saguaros, barrel cacti, prickly pear, dry brush ----------
 const sag=(()=>{const gs=[];const ribbed=(r,h)=>{const g=new THREE.CylinderGeometry(r,r*1.05,h,16,6);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),f=1+.08*Math.cos(a*8);if(Math.abs(p.getY(i))<h/2-.01||true){p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f);}}g.computeVertexNormals();return g;};
  const cap=r=>new THREE.SphereGeometry(r*1.02,16,8,0,2*PI,0,PI/2);
  gs.push(ribbed(.32,5.2).translate(0,2.6,0),cap(.32).translate(0,5.2,0));
  [[1,1.6,1.3,2],[-1,2.4,.9,1.6],[1,3.3,.7,1]].forEach(([s,y,L,up],i)=>{const r=.22;gs.push(ribbed(r,L).rotateZ(PI/2).translate(s*(L/2+.2),y,0),new THREE.SphereGeometry(r*1.05,12,8).translate(s*(L+.2),y,0),ribbed(r,up).translate(s*(L+.2),y+up/2,0),cap(r).translate(s*(L+.2),y+up,0));});
  return mergeGeometries(gs.map(g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g;}));})();
 const cacM=LM(0xffffff,{map:ribTx});const CG=[0x5f9a44,0x4f8a3a,0x6aa04a,0x5a8a40];
 const sags=[];for(let i=0;i<4000&&sags.length<320;i++){const x=R(-420,420),z=R(-75,75);if(Math.abs(z)<9&&Math.abs(x)<300)continue;if(Math.abs(z)<32&&Math.abs(x)<60)continue;if(hgt(x,z)>2||inBut(x,z))continue;sags.push([x,hgt(x,z)-.1,z,R(.7,1.35),R(0,6.3),CG[Math.floor(R(0,4))]]);}
 [[-46,0,-9],[52,0,9],[-62,0,-6],[60,0,-4]].forEach(([x,,z])=>sags.push([x,hgt(x,z)-.1,z,1.25,R(0,6),0x5a9a42]));
 scatInk(P,sag,cacM,sags.length,i=>sags[i]);
 const barrelG=new THREE.SphereGeometry(.45,14,10).scale(1,1.15,1).translate(0,.4,0);{const p=barrelG.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),f=1+.09*Math.cos(a*12);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f);}barrelG.computeVertexNormals();}
 scatInk(P,barrelG,cacM,260,()=>{const x=R(-200,200),z=R(-72,72);if(Math.abs(z)<8||(Math.abs(z)<30&&Math.abs(x)<55)||hgt(x,z)>2)return null;return[x,hgt(x,z),z,R(.6,1.2),R(0,6),0x6a9a48];});
 const pearG=mergeGeometries([0,1,2,3,4].map(i=>new THREE.SphereGeometry(.4,10,8).scale(1,1.25,.25).rotateZ(R(-.6,.6)).rotateY(R(0,3)).translate(R(-.3,.3),.45+i*.2*(i%2),R(-.3,.3)).toNonIndexed()));
 scatInk(P,pearG,LM(0x7aa04a),220,()=>{const x=R(-200,200),z=R(-72,72);if(Math.abs(z)<8||(Math.abs(z)<30&&Math.abs(x)<55)||hgt(x,z)>2)return null;return[x,hgt(x,z),z,R(.8,1.5),R(0,6),[0x7aa04a,0x8ab05a][Math.floor(R(0,2))]];});
 const brushG=(()=>{const gs=[];for(let i=0;i<6;i++){const g=new THREE.IcosahedronGeometry(R(.3,.5),1);g.translate(R(-.4,.4),R(.2,.4),R(-.4,.4));gs.push(g);}return mergeGeometries(gs);})();
 scat(P,brushG,LM(0xffffff,{map:TX.leaf,flatShading:true}),900,()=>{const x=R(-260,260),z=R(-74,74);if(inBut(x,z)||Math.abs(z)<5||(Math.abs(z)<9&&Math.abs(x)<44)||hgt(x,z)>3)return null;return[x,hgt(x,z),z,R(.6,1.4),R(0,6),[0x9aa070,0xa8a878,0x8a9060,0xb8a070][Math.floor(R(0,4))],R(.6,1)];});
 scat(P,brushG,LM(0xffffff,{map:TX.leaf,flatShading:true}),1600,()=>{const x=R(-110,110),z=(rnd()<.5?1:-1)*R(10,64);if(Math.abs(x-2)<3||(Math.abs(z)<34&&Math.abs(x)<44&&Math.abs(z)>20)||hgt(x,z)>2)return null;return[x,hgt(x,z),z,R(.5,1.2),R(0,6),[0x9aa070,0xa8a878,0x8a9060,0xb8a070][Math.floor(R(0,4))],R(.6,1)];});
 grass(P,4000,[-120,120,-70,70],hgt,()=>[0xd8c080,0xc8b070,0xe0c890][Math.floor(R(0,3))],{skip:(x,z)=>Math.abs(z)<5||(Math.abs(z)<9&&Math.abs(x)<44)||hgt(x,z)>2,s:1});
 const tp=new Bld(),poleM=LM(0x8a6a4a,{map:TX.wood}),wireM=LM(0x2a2420);let prev=null;
 for(let x=-300;x<=300;x+=24){if(Math.abs(x)<52||inBut(x,-6.5,4)){prev=null;continue;}const z=-6.5,y=hgt(x,z);tp.cyl(.11,.14,7.5,poleM,[x,y+3.75,z],null,8);tp.box(.12,.12,1.6,poleM,[x,y+7,z]);for(const o of[-.6,.6])tp.cyl(.04,.04,.15,GL(0x7ab0c8,.2,.1),[x,y+7.12,z+o],null,6);
  if(prev&&x-prev[0]===24){for(const o of[-.6,.6]){const ax=prev[0],ay=prev[1]+7.2,bx=x,by=y+7.2;for(let k=0;k<6;k++){const u0=k/6,u1=(k+1)/6,s0=Math.sin(u0*PI)*.6,s1=Math.sin(u1*PI)*.6;const p0=[lerp(ax,bx,u0),lerp(ay,by,u0)-s0],p1=[lerp(ax,bx,u1),lerp(ay,by,u1)-s1];tp.box(Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),.025,.025,wireM,[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2,z+o],[0,0,Math.atan2(p1[1]-p0[1],p1[0]-p0[0])]);}}}prev=[x,y];}
 tp.done(P,INK1,[wireM]);
 scat(P,rockG[2],rkM,1400,()=>{const x=R(-160,160),z=R(-60,60);if(Math.abs(z)<8&&Math.abs(x)<44)return null;return[x,hgt(x,z),z,R(.08,.25),R(0,6),[0xc8784a,0xb88a60,0xd8a070][Math.floor(R(0,3))]];},0);
 {const bad=(x,z)=>(Math.abs(z)>4.5&&Math.abs(z)<22&&Math.abs(x)<46)||Math.hypot(x-GX,z-GZ)<3.2||Math.hypot(x-31,z+3)<2.4||Math.hypot(x-12,z+3.6)<2||Math.hypot(x-WX,z-WZ)<3.4||Math.hypot(x-MX,z-MZ)<2.2;
  const DR=dressCams(S.cams,hgt,(x,z)=>!bad(x,z),18),dT=[],dRk=[],dBr=[],dCa=[];
  DR.forEach(([x,y,z,mh,ry],i)=>{for(let q=0;q<5;q++){const xx=x+R(-.8,.8),zz=z+R(-.8,.8);dT.push([xx,hgt(xx,zz),zz,R(.6,1.1)*Math.min(1,mh*1.6),R(0,6.3),[0xd8c080,0xc8a868,0xb89a60][q%3],R(.6,1)]);}
   const k=i%3,street=Math.abs(z)<4.6&&Math.abs(x)<95;if(k===1&&!street)dBr.push([x,y,z,Math.min(R(.5,1),mh/.75),ry,[0x9aa070,0xa8a878,0x8a9060,0xb8a070][i%4],R(.6,1)]);else if(k===2&&!street&&mh>.5)dCa.push([x,y,z,Math.min(R(.6,1),mh/1),ry,0x6a9a48]);else dRk.push([x,y+.02,z,Math.min(R(.12,.4),mh/.8),ry,[0xc8784a,0xb88a60,0xd8a070,0xa86a44][i%4]]);});
  scat(P,tuftG,tuftM,dT.length,i=>dT[i],0);scatInk(P,rockG[0],rkM,dRk.length,i=>dRk[i]);scat(P,brushG,LM(0xffffff,{map:TX.leaf,flatShading:true}),dBr.length,i=>dBr[i]);scatInk(P,barrelG,cacM,dCa.length,i=>dCa[i]);}
 // ---------- tumbleweeds rolling down the street ----------
 const twB=new Bld(),twM=LM(0xc09a64);for(let i=0;i<34;i++){const r=R(.32,.46);twB.a(new THREE.TorusGeometry(r,.014,3,18,R(2.2,PI*2)),twM,[R(-.04,.04),R(-.04,.04),R(-.04,.04)],[R(0,6.3),R(0,6.3),R(0,6.3)]);}for(let i=0;i<12;i++){const r=R(.15,.28);twB.a(new THREE.TorusGeometry(r,.012,3,14),twM,[0,0,0],[R(0,6.3),R(0,6.3),R(0,6.3)]);}
 const twGeo=twB.geos()[0][0],tws=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(twGeo,twM);m.castShadow=true;P.add(m);tws.push([m,R(0,1),R(-3.5,3.5),R(.7,1.2)]);}
 const vult=birds(P,6,[4,0,-6],28,46,0x2a2018,2.4);
 S.tick=t=>{fanG.rotation.z=-t*2.2;vult(t);tws.forEach(([m,u,z,s],i)=>{const x=-90+fr(u+t*.016*s)*180;m.position.set(x,.45+Math.abs(Math.sin(t*3*s+i))*.35,z+Math.sin(t*.4+i)*.8);m.rotation.set(t*.7*s,i,-t*3.2*s);m.scale.setScalar(s);});};
 S.spots={street:[0,0,0],saloonDoor:[-3,.25,-6.5],porch:[-23,.25,-6.8],wagon:[GX+2.4,0,GZ+1.6],waterTower:[WX-3,0,WZ+3],windmill:[MX+2,0,MZ-2],cactus:[-44,hgt(-44,-8),-8],roadOut:[70,hgt(70,0),0],hotelBalcony:[-14,3.7,5.6]};
 S.orbit={c:[0,2,2],r:56,h:32};
});
