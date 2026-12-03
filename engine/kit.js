// Set kit: ready-made, fully dressed pieces so a NEW set is a few lines, not a build.
//   import {makeKit} from './kit.js';  const KIT=makeKit({THREE,G,add,box,cyl,sph,M,BM,ctex,rnd,glow,TEX,speck,textPlane});
//   const SET=KIT.set({ground:'grass', hills:'green', pieces:[['barn',-3,-7],['house',3.2,-8,{wall:0xf2e3c2}],['fence',[-5,-5],[5,-5]],
//                      ['tree.round',-4.5,-10,1.3],['prop.hay',2,-5.5],['prop.sign',1.9,-5,{text:'FARM'}]], scatter:{grass:40,flowers:50,rocks:16}, far:'tree.round'});
//   in update(t): SET.update(t);   animals: const z=KIT.beast({col:0xffffff,pc:0x1a1a1a,pattern:'stripes'}); KIT.bset(z,x,z,ry,{walk,ph,graze,look,t});
// Rules baked in: scenery only behind z=-4 (acting area stays clear), every surface textured, far hills + haze + clouds + birds on every set.
export function makeKit(c){
  const {THREE,G,add,box,cyl,sph,M,BM,ctex,rnd,glow,TEX,speck,textPlane}=c,FLAT=c.FLAT??true,PI=Math.PI,KK=BM(0x141414),WW=BM(0xffffff);
  const OL=new THREE.MeshBasicMaterial({color:0x1a1410,side:THREE.BackSide});
  const addO=(P,geo,mat,p=[0,0,0],f=FLAT?1.035:1.014)=>{const m=add(P,geo,mat,p);const o=new THREE.Mesh(geo,OL);o.scale.setScalar(f);m.add(o);return m;};
  const blob=(P,r,col,p,s=[1,1,1],ol=1)=>{const m=add(P,new THREE.SphereGeometry(r,28,20),typeof col==='number'?BM(col):col,p,ol&&new THREE.SphereGeometry(r+(FLAT?.045:.016),28,20));m.scale.set(...s);return m;};
  const T={leaf:TEX.leaves(),bark:TEX.bark(),wood:TEX.wood(),rock:TEX.rock()};
  const tex={
    plank:ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle='rgba(60,35,15,.45)';x.fillRect(i*32,0,3,h);}for(let i=0;i<60;i++){x.fillStyle=`rgba(80,50,25,${.08+.15*rnd()})`;x.fillRect(rnd()*w,rnd()*h,2,20+rnd()*60);}},[2,1]),
    brick:ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let q=0;q<5;q++){x.fillStyle=`rgba(120,60,35,${.10+.25*rnd()})`;x.fillRect(q*56+(r%2)*28-20,r*32+2,52,28);}x.strokeStyle='rgba(255,255,255,.5)';},[3,2]),
    plaster:ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);speck(x,w,h,90,['#b9a27a','#e9dcc0'],6,26,.08,.2);x.strokeStyle='rgba(90,60,35,.35)';x.lineWidth=2;for(let i=0;i<5;i++){let px=rnd()*w,py=rnd()*h;x.beginPath();x.moveTo(px,py);for(let j=0;j<4;j++){px+=(rnd()-.5)*30;py+=rnd()*24;x.lineTo(px,py);}x.stroke();}},[2,1]),
    shingle:ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let r=0;r<8;r++){x.fillStyle='rgba(40,25,15,.4)';x.fillRect(0,r*32,w,4);for(let q=0;q<9;q++){x.fillStyle=`rgba(60,35,20,${.1+.2*rnd()})`;x.fillRect(q*32+(r%2)*16,r*32,3,32);}}},[3,2]),
    thatch:ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<400;i++){x.fillStyle=`rgba(${rnd()<.5?110:250},${rnd()<.5?80:215},60,${.25*rnd()})`;x.fillRect(rnd()*w,rnd()*h,3,10+rnd()*40);}for(let y=0;y<h;y+=64){x.fillStyle='rgba(100,65,25,.35)';x.fillRect(0,y,w,6);}},[6,1]),
    stripe:col=>ctex(256,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffffff':col;x.fillRect(i*32,0,32,h);}}),
    grass:ctex(1024,1024,(x,w,h)=>{x.fillStyle='#8fbf4f';x.fillRect(0,0,w,h);speck(x,w,h,80,['#a5d160','#7cab42','#9cc955'],60,170,.12,.25);speck(x,w,h,900,['#6f9c38','#b7dd72','#5f8b30'],1.5,5,.3,.6);speck(x,w,h,30,['#d9c27a','#c9ad62'],20,60,.10,.2);x.strokeStyle='rgba(70,110,40,.35)';x.lineWidth=2;for(let i=0;i<500;i++){const px=rnd()*w,py=rnd()*h;x.beginPath();x.moveTo(px,py);x.lineTo(px+(rnd()-.5)*6,py-6-rnd()*8);x.stroke();}},[7,7]),
    dirt:ctex(1024,1024,(x,w,h)=>{x.fillStyle='#b98a58';x.fillRect(0,0,w,h);speck(x,w,h,70,['#caa06c','#a67848','#bf9160'],60,170,.12,.25);speck(x,w,h,900,['#8f6238','#dcb98a','#7d5530'],1.5,5,.3,.6);speck(x,w,h,30,['#8fae4a'],16,40,.1,.2);},[7,7]),
    cobble:ctex(512,512,(x,w,h)=>{x.fillStyle='#8f8a80';x.fillRect(0,0,w,h);for(let r=0;r<9;r++)for(let q=0;q<9;q++){const v=150+Math.floor(rnd()*70);x.fillStyle=`rgb(${v},${v-6},${v-16})`;x.beginPath();x.roundRect(q*58+(r%2)*29-24,r*58+3,52,52,16);x.fill();}speck(x,w,h,200,['#6f6a60','#ddd6c8'],1.5,4,.2,.5);},[20,20]),
    snow:ctex(1024,1024,(x,w,h)=>{x.fillStyle='#eef4fb';x.fillRect(0,0,w,h);speck(x,w,h,80,['#ffffff','#d6e4f5','#e3edf9'],60,170,.2,.4);speck(x,w,h,500,['#c5d6ec','#ffffff'],1.5,4,.3,.6);},[7,7])};
  const GROUND={sand:()=>TEX.sand(),grass:()=>tex.grass,dirt:()=>tex.dirt,cobble:()=>tex.cobble,snow:()=>tex.snow};
  const HILLS={sand:[0xc9b06a,0xb7a85c,0xd6bd7a],green:[0x8fb85a,0x7aa64c,0xa5c96a],dirt:[0xb89a6a,0xa68a5c,0xc7ab7a],snow:[0xdfe9f5,0xcfdcee,0xeef4fb],rock:[0x9a9488,0x8a857a,0xaaa498]};

  // ---------- buildings (origin = centre of the footprint on the ground, front faces +z)
  const win=(P,x,y,z,sh=0x1e88e5)=>{box(P,.5,.62,.05,M(0x23303a),[x,y,z],0);box(P,.04,.62,.06,WW,[x,y,z+.01],0);box(P,.5,.04,.06,WW,[x,y,z+.01],0);for(const s of[-1,1])box(P,.2,.66,.06,M(sh,{map:tex.plank}),[x+s*.36,y,z+.02]);box(P,.66,.06,.12,M(0x6b4226),[x,y-.36,z+.03],0);};
  const prism=(w,rh,d)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,rh);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,-rh/3,-d/2);return g;};
  const roof=(P,w,rh,d,mat,y)=>addO(P,prism(w,rh,d),mat,[0,y+rh/3,0],1.04);
  const build={
    hut:(P,o={})=>{const g=G(P),{wall=0xcf9660,band=0x9c3d24}=o;cyl(g,1.3,1.7,M(wall,{map:tex.plaster}),[0,.85,0]);cyl(g,1.33,.34,M(band),[0,.19,0],0);
      addO(g,new THREE.ConeGeometry(1.85,1.5,24),M(0xd9b25a,{map:tex.thatch}),[0,2.4,0],1.03);cyl(g,.12,.2,M(0x8a5a2b),[0,3.2,0]);box(g,.55,1.05,.08,M(0x3a2414),[0,.53,1.28]);box(g,.7,.08,.12,M(0x7a4a22),[0,1.1,1.3],0);return g;},
    house:(P,o={})=>{const g=G(P),{wall=0xf2e3c2,roof:roofC=0xb5553a,door=0x7a4a22,shutter=0x1e88e5,w=3,h=2.3,d=2.4,map='plaster'}=o;
      box(g,w,h,d,M(wall,{map:tex[map]}),[0,h/2,0]);box(g,w+.06,.3,d+.06,M(0x8a7a66,{map:T.rock}),[0,.15,0],0);
      roof(g,w+.6,w*.42,d+.5,M(roofC,{map:tex.shingle}),h);
      box(g,.62,1.2,.08,M(door,{map:tex.plank}),[-w*.22,.6,d/2+.03]);sph(g,.04,M(0xffd24a),[-w*.22+.2,.62,d/2+.09],0);box(g,.9,.1,.3,M(0x8a7a66,{map:T.rock}),[-w*.22,.05,d/2+.2],0);
      win(g,w*.22,h*.6,d/2+.01,shutter);box(g,.34,.8,.34,M(0x9a5a44,{map:tex.brick}),[w*.28,h+w*.3,-.3]);return g;},
    barn:(P,o={})=>{const g=G(P),{wall=0xc0392b,roof:roofC=0x5b5f66,w=3.6,h=2.6,d=3}=o;box(g,w,h,d,M(wall,{map:tex.plank}),[0,h/2,0]);
      roof(g,w+.5,w*.42,d+.5,M(roofC,{map:tex.shingle}),h);
      box(g,1.5,1.8,.08,M(0xa82f23,{map:tex.plank}),[0,.9,d/2+.03]);for(const s of[-1,1]){const b=box(g,.09,2.2,.1,WW,[0,.9,d/2+.09],0);b.rotation.z=s*.69;}box(g,1.66,.1,.1,WW,[0,1.85,d/2+.09],0);for(const s of[-1,1])box(g,.1,1.9,.1,WW,[s*.8,.92,d/2+.09],0);
      box(g,.7,.6,.08,M(0x23303a),[0,h+.3,d/2+.27],0);box(g,.8,.08,.1,WW,[0,h-.02,d/2+.3],0);for(const s of[-1,1])box(g,.1,h,.1,WW,[s*(w/2-.05),h/2,d/2+.06],0);return g;},
    stall:(P,o={})=>{const g=G(P),{col='#e53935',goods=[0xe53935,0xf4a261,0x8fbf4f]}=o;box(g,2.2,.8,.9,M(0x9b6a3c,{map:tex.plank}),[0,.4,0]);for(const x of[-1.05,1.05])cyl(g,.05,2.3,M(0x6b4226,{map:T.wood}),[x,1.15,.4],0);for(const x of[-1.05,1.05])cyl(g,.05,2.5,M(0x6b4226,{map:T.wood}),[x,1.25,-.4],0);
      const a=box(g,2.5,.06,1.3,M(0xffffff,{map:tex.stripe(col)}),[0,2.38,.05]);a.rotation.x=.22;goods.forEach((k,i)=>{const b=G(g,[-.7+i*.7,.8,.05]);cyl(b,.26,.16,M(0xc79a55,{map:tex.plank}),[0,.08,0],1,.3);for(let j=0;j<7;j++)sph(b,.09,M(k),[(rnd()-.5)*.3,.2+rnd()*.08,(rnd()-.5)*.3]);});return g;},
    silo:(P,o={})=>{const g=G(P),{h=4}=o;cyl(g,.9,h,M(0xd6dbe0,{metalness:.3,roughness:.5,map:tex.plank}),[0,h/2,0]);const d=add(g,new THREE.SphereGeometry(.9,24,12,0,2*PI,0,PI/2),M(0xb9c0c8,{metalness:.3,roughness:.5}),[0,h,0],new THREE.SphereGeometry(.94,24,12,0,2*PI,0,PI/2));for(let i=1;i<4;i++)cyl(g,.92,.06,M(0x8a9098),[0,i*h/4,0],0);return g;},
    windmill:(P,o={})=>{const g=G(P);cyl(g,.9,3.6,M(0xf2e3c2,{map:tex.plaster}),[0,1.8,0],1,.55);addO(g,new THREE.ConeGeometry(.75,.9,16),M(0xb5553a,{map:tex.shingle}),[0,4.05,0]);box(g,.5,1,.08,M(0x7a4a22,{map:tex.plank}),[0,.5,.88]);
      g.sails=G(g,[0,3.4,.75]);cyl(g.sails,.09,.2,M(0x6b4226),[0,0,0],0).rotation.x=PI/2;for(let i=0;i<4;i++){const s=G(g.sails);s.rotation.z=i*PI/2;box(s,.08,1.9,.05,M(0x6b4226),[0,.95,0],0);box(s,.5,1.4,.03,M(0xfff4dc,{map:tex.plank}),[.26,1.15,0]);}g.spin=t=>g.sails.rotation.z=t*.7;return g;},
    well:(P)=>{const g=G(P);cyl(g,.6,.7,M(0xa8a296,{map:tex.cobble}),[0,.35,0]);cyl(g,.5,.04,M(0x3a5f8a,{roughness:.2}),[0,.66,0],0);for(const s of[-1,1])cyl(g,.05,1.5,M(0x6b4226,{map:T.wood}),[s*.6,.9,0],0);roof(g,1.7,.55,1.1,M(0xb5553a,{map:tex.shingle}),1.6);cyl(g,.1,.16,M(0x8a5a2b),[.1,.95,0]);return g;},
    tent:(P,o={})=>{const g=G(P),{col='#e9c46a'}=o;const m=addO(g,new THREE.ConeGeometry(1.5,2.2,4),M(0xffffff,{map:tex.stripe(col)}),[0,1.1,0]);m.rotation.y=PI/4;box(g,.5,1,.05,M(0x3a2414),[0,.5,1.02],0);return g;}};
  // fences: straight run between two ground points, or a ring
  const fence=(P,a,b,o={})=>{const g=G(P),{h=1.05,col=0x8a5a2b}=o,dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),n=Math.max(2,Math.round(len/.9));
    for(let i=0;i<=n;i++){const u=i/n,p=cyl(g,.07,h,M(col,{map:T.wood}),[a[0]+dx*u,h/2,a[1]+dz*u],1,.055);p.rotation.z=(rnd()-.5)*.08;}
    for(const y of[h*.45,h*.82]){const r=box(g,len,.07,.05,M(0x6b4226,{map:T.wood}),[a[0]+dx/2,y,a[1]+dz/2],0);r.rotation.y=-Math.atan2(dz,dx);}return g;};
  const ring=(P,x,z,r,o={})=>{const g=G(P,[x,0,z]),n=Math.round(r*15);for(let i=0;i<n;i++){const a=i/n*2*PI;if(o.gap&&a>o.gap[0]&&a<o.gap[1])continue;const h=1.05+rnd()*.3;cyl(g,.07,h,M(0x8a5a2b,{map:T.wood}),[Math.sin(a)*r,h/2,Math.cos(a)*r],1,.055);}
    for(const y of[.45,.85]){const t=add(g,new THREE.TorusGeometry(r,.035,6,48),M(0x6b4226),[0,y,0]);t.rotation.x=PI/2;t.castShadow=false;}return g;};

  // ---------- trees (origin = base of the trunk)
  const canopy=(g,list,cols)=>list.forEach(([x,y,z,r,sy=1],i)=>{const m=add(g,new THREE.SphereGeometry(r,24,14),M(cols[i%cols.length],{map:T.leaf}),[x,y,z],new THREE.SphereGeometry(r+.03,24,14));m.scale.set(1,sy,.85);});
  const tree={
    acacia:(P,h=2.9)=>{const g=G(P),br=M(0x8a6238,{map:T.bark});cyl(g,.16,h,br,[0,h/2,0],1,.1).rotation.z=.07;for(const[dx,rz]of[[-.5,.75],[.55,-.7]])cyl(g,.07,1.3,br,[dx,h+.25,0],0,.05).rotation.z=rz;canopy(g,[[0,h+.85,0,1.7,.3],[-1,h+.6,0,1.1,.3],[1.05,h+.62,0,1.15,.3],[.2,h+1.05,0,1.1,.3]],[0x5f9a3c,0x6fae45,0x538a34,0x7bb84e]);return g;},
    round:(P,h=2.2)=>{const g=G(P);cyl(g,.2,h,M(0x7a5634,{map:T.bark}),[0,h/2,0],1,.14);canopy(g,[[0,h+.9,0,1.25],[-.75,h+.5,.1,.85],[.8,h+.55,-.1,.9],[.1,h+1.6,0,.8]],[0x4f9a45,0x62b04f,0x43873b,0x74c060]);return g;},
    pine:(P,h=1)=>{const g=G(P);cyl(g,.14,h,M(0x6b4a2c,{map:T.bark}),[0,h/2,0],1,.11);[[1.15,1.5,0],[.9,1.3,.95],[.62,1.1,1.8]].forEach(([r,hh,y],i)=>addO(g,new THREE.ConeGeometry(r,hh,12),M(i%2?0x3f8a4a:0x347a40,{map:T.leaf}),[0,h+y+hh/2-.2,0],1.03));return g;},
    palm:(P,h=4.2)=>{const g=G(P);const t=cyl(g,.15,h,M(0x9a7a4c,{map:T.bark}),[0,h/2,0],1,.1);t.rotation.z=.06;for(let i=0;i<9;i++){const l=add(g,new THREE.BoxGeometry(1.8,.05,.44),M(i%2?0x3f9b4b:0x2f8040,{map:T.leaf}),[0,h,0]);l.geometry.translate(.9,0,0);l.rotation.set(0,i*PI*2/9,-.35-.12*(i%3));l.castShadow=false;}for(let i=0;i<3;i++)sph(g,.12,M(0x7a4a22),[Math.cos(i*2)*.14,h-.15,Math.sin(i*2)*.14]);return g;},
    bush:(P)=>{const g=G(P);for(let i=0;i<6;i++)sph(g,.26+rnd()*.14,M(i%2?0x5f9a3c:0x7fb84e,{map:T.leaf}),[(rnd()-.5)*.7,.25+rnd()*.3,(rnd()-.5)*.4]);return g;},
    cactus:(P)=>{const g=G(P),m=M(0x4f9a55,{map:T.leaf});const s=add(g,new THREE.CapsuleGeometry(.22,1.3,6,14),m,[0,.85,0],new THREE.CapsuleGeometry(.25,1.3,6,14));for(const[x,y,l]of[[-.45,.95,.5],[.45,.7,.4]]){add(g,new THREE.CapsuleGeometry(.13,l,6,12),m,[x,y+l/2,0],new THREE.CapsuleGeometry(.16,l,6,12));const a=add(g,new THREE.CapsuleGeometry(.13,.22,6,12),m,[x/2,y,0],new THREE.CapsuleGeometry(.16,.22,6,12));a.rotation.z=PI/2;}return g;}};

  // ---------- props (origin on the ground)
  const prop={
    barrel:(P)=>{const g=G(P);cyl(g,.3,.75,M(0x9b6a3c,{map:tex.plank}),[0,.375,0],1,.3);for(const y of[.15,.6])cyl(g,.31,.05,M(0x5a5f66,{metalness:.5}),[0,y,0],0);return g;},
    crate:(P,o={})=>{const g=G(P),s=o.s||.55;box(g,s,s,s,M(0xb9884c,{map:tex.plank}),[0,s/2,0]);for(const x of[-1,1])box(g,.06,s,s+.02,M(0x8a5a2b),[x*(s/2-.03),s/2,0],0);return g;},
    sack:(P)=>{const g=G(P);const m=blob(g,.3,M(0xd9c39a,{map:tex.plaster}),[0,.3,0],[1,1.1,.8]);sph(g,.09,M(0xb99a6a),[0,.66,0]);return g;},
    hay:(P)=>{const g=G(P);const m=cyl(g,.5,.8,M(0xe2c25a,{map:tex.thatch}),[0,.5,0]);m.rotation.z=PI/2;return g;},
    trough:(P)=>{const g=G(P);box(g,1.5,.36,.5,M(0x7a4a22,{map:tex.plank}),[0,.3,0]);box(g,1.36,.04,.38,M(0x4fb4f2,{roughness:.2,emissive:0x2b8fd6,emissiveIntensity:.3}),[0,.47,0],0);for(const dx of[-.6,.6])box(g,.1,.3,.5,M(0x5b3b20),[dx,.12,0],0);return g;},
    can:(P)=>{const g=G(P);cyl(g,.15,.42,M(0xc8ced6,{metalness:.5,roughness:.35}),[0,.21,0]);cyl(g,.09,.12,M(0xaab3bd,{metalness:.5}),[0,.47,0]);return g;},
    bucket:(P,o={})=>{const g=G(P);cyl(g,.16,.3,M(o.col||0x9aa3ad,{metalness:.4,roughness:.4}),[0,.15,0],1,.2);return g;},
    rock:(P,o={})=>{const g=G(P),s=o.s||1;const r=sph(g,.3*s,M(0xb8aa94,{map:T.rock}),[0,.12*s,0]);r.scale.set(1.3,.7,1);return g;},
    mound:(P)=>{const g=G(P);addO(g,new THREE.ConeGeometry(.55,1.9,9),M(0xb5713d,{map:tex.plaster}),[0,.95,0],1.03);addO(g,new THREE.ConeGeometry(.3,.9,8),M(0xa5632f),[.4,.45,.1],1.05);return g;},
    sign:(P,o={})=>{const g=G(P),t=o.text||'FARM';cyl(g,.05,1.5,M(0x6b4226,{map:T.wood}),[0,.75,0],0);box(g,1.25,.5,.06,M(0x8a5a2b,{map:tex.plank}),[0,1.45,.02]);const tp=textPlane(g,t,.3,'#fff3d6',[0,1.45,.06],'#8a5a2b');
      tp.material.map=ctex(512,128,x=>{x.fillStyle='#8a5a2b';x.fillRect(0,0,512,128);x.font=(t.length>8?70:88)+'px Anton';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff3d6';x.fillText(t,256,70);});tp.scale.set(1.17,.88,1);return g;},
    cart:(P)=>{const g=G(P);box(g,1.5,.5,.9,M(0x9b6a3c,{map:tex.plank}),[0,.75,0]);for(const z of[-.5,.5]){const w=add(g,new THREE.TorusGeometry(.38,.06,10,22),M(0x4a3524),[.1,.42,z],new THREE.TorusGeometry(.38,.08,10,22));cyl(g,.06,.06,M(0x8a5a2b),[.1,.42,z],0).rotation.x=PI/2;for(let i=0;i<4;i++){const s=box(g,.72,.04,.03,M(0x6b4226),[.1,.42,z],0);s.rotation.z=i*PI/4;}}
      for(const z of[-.3,.3]){const s=box(g,1.3,.06,.06,M(0x6b4226),[-1.3,.6,z],0);s.rotation.z=-.15;}return g;},
    lamp:(P)=>{const g=G(P);cyl(g,.06,3,M(0x3a3f46),[0,1.5,0],0);box(g,.34,.4,.34,M(0xffe7a0,{emissive:0xffc94a,emissiveIntensity:.8}),[0,3.15,0]);addO(g,new THREE.ConeGeometry(.3,.22,4),M(0x3a3f46),[0,3.46,0]).rotation.y=PI/4;return g;},
    bench:(P)=>{const g=G(P);box(g,1.5,.08,.4,M(0x9b6a3c,{map:tex.plank}),[0,.5,0]);box(g,1.5,.4,.06,M(0x9b6a3c,{map:tex.plank}),[0,.85,-.2]);for(const x of[-.65,.65])box(g,.08,.5,.4,M(0x5b3b20),[x,.25,0],0);return g;},
    pot:(P,o={})=>{const g=G(P);blob(g,.3,M(o.col||0xb5533a,{map:tex.plaster}),[0,.28,0],[1,.95,1]);cyl(g,.2,.08,M(0x9a4530),[0,.56,0]);return g;},
    basket:(P,o={})=>{const g=G(P);cyl(g,.26,.2,M(0xc79a55,{map:tex.plank}),[0,.1,0],1,.32);for(let j=0;j<8;j++)sph(g,.09,M(o.col||0xe53935),[(rnd()-.5)*.34,.24+rnd()*.1,(rnd()-.5)*.34]);return g;},
    grass:(P,o={})=>{const g=G(P),cols=o.cols||[0x7fae45,0x6a9a3a,0xa5c960];for(let j=0;j<7;j++){const h=.4+rnd()*.45,k=add(g,new THREE.ConeGeometry(.05,h,5),M(cols[j%3]),[(rnd()-.5)*.5,h/2,(rnd()-.5)*.3]);k.rotation.z=(rnd()-.5)*.5;k.castShadow=false;}return g;}};

  // ---------- one-call set: ground + pieces + scatter + far hills, far trees, clouds, birds, sun
  function set(spec){const S=G(c.scene),{ground='grass',hills=ground==='sand'?'sand':ground==='snow'?'snow':'green',pieces=[],scatter={},far='tree.round',sun=[2.3,7.2,-30]}=spec,anim=[];
    const gr=add(S,new THREE.PlaneGeometry(90,70),M(0xffffff,{map:GROUND[ground]()}),[0,0,0]);gr.rotation.x=-PI/2;gr.castShadow=false;
    const get=n=>{const s=n.replace(/^(tree|prop|build)\./,''),f=n.startsWith('tree.')?tree[s]:prop[s]||build[s]||tree[s];if(!f)throw new Error('kit: no piece called '+n);return f;};
    S.items={};
    for(const p of pieces){let o;if(p[0]==='fence')o=fence(S,p[1],p[2],p[3]);else if(p[0]==='ring')o=ring(S,p[1],p[2],p[3],p[4]);
      else{const[n,x,z,a,b]=p,opt=typeof a==='object'?a:b||{},s=typeof a==='number'?a:opt.s||1;o=get(n)(S,n.startsWith('tree.')?undefined:opt);o.position.set(x,0,z);o.scale.setScalar(s);o.rotation.y=opt.ry||0;if(o.spin)anim.push(o.spin);(S.items[n]=S.items[n]||[]).push(o);}}
    const clear=(x,z)=>Math.abs(x)<2.6&&z>-4.2,free=(x,z)=>!pieces.some(p=>typeof p[1]==='number'&&Math.hypot(p[1]-x,p[2]-z)<1.6);
    const gcols=ground==='sand'||ground==='dirt'?[0xc9b24a,0x9aa53c,0xd8c466]:ground==='snow'?[0xcfdcee,0xb9cbe0,0xe6eef8]:[0x7fae45,0x6a9a3a,0xa5c960];
    const scat=(n,fn)=>{for(let i=0,k=0;k<n&&i<n*6;i++){const x=(rnd()-.5)*14,z=-13+rnd()*13.5;if(clear(x,z)||!free(x,z))continue;fn(x,z);k++;}};
    scat(scatter.grass??40,(x,z)=>{const g=prop.grass(S,{cols:gcols});g.position.set(x,0,z);g.scale.setScalar(.7+rnd()*.6);});
    scat(scatter.flowers??(ground==='grass'?60:20),(x,z)=>{const f=add(S,new THREE.SphereGeometry(.035+rnd()*.02,8,6),M([0xfff3a0,0xffffff,0xffb3c7,0xffd24a][Math.floor(rnd()*4)]),[x,.1+rnd()*.12,z]);f.castShadow=false;});
    scat(scatter.rocks??14,(x,z)=>{const r=prop.rock(S,{s:.25+rnd()*.5});r.position.set(x,0,z);});
    scat(scatter.bushes??5,(x,z)=>{if(z>-5)return;const b=tree.bush(S);b.position.set(x,0,z);b.scale.setScalar(1+rnd()*.5);});
    for(let i=0;i<12;i++){const p=sph(S,.04+rnd()*.06,M(0xb9a888,{map:T.rock}),[(rnd()-.5)*5,.02,-3.5+rnd()*7],0);p.scale.y=.6;}   // pebbles in the acting area keep the floor alive
    const hc=HILLS[hills];for(const[x,y,z,s,i]of[[-12,-3,-36,13,0],[9,-4,-40,15,1],[0,-6,-48,18,2],[-22,-2,-58,16,1],[26,-2,-57,15,0]]){const hm=add(S,new THREE.SphereGeometry(s,32,16),M(hc[i]),[x,y,z]);hm.scale.set(1.7,.6,1);hm.castShadow=false;}
    if(far)for(let i=0;i<9;i++){const t=get(far)(S);t.position.set(-16+i*4+rnd()*2,0,-26-rnd()*7);t.scale.setScalar(1.2+rnd()*.5);}
    S.sunG=glow(S,0xfff3b0,7,[sun[0],sun[1],sun[2]],false);const sc=add(S,new THREE.CircleGeometry(.8,32),BM(0xfff6c8,{fog:false}),[sun[0],sun[1],sun[2]-.1]);sc.castShadow=false;
    const clouds=[];for(const[x,y,z,s]of[[-2.6,6.4,-16,1.6],[3.6,8.2,-20,2],[-5,9.5,-24,2.2],[.8,10.2,-22,1.6]]){const k=G(S,[x,y,z]);k.scale.setScalar(s);for(const[dx,dy,r]of[[0,0,.3],[.3,.05,.24],[-.3,.02,.22],[.1,.15,.22]])add(k,new THREE.SphereGeometry(r,16,12),BM(0xffffff,{fog:false}),[dx,dy,0]).castShadow=false;k.x0=x;clouds.push(k);}
    const birds=[0,1,2,3].map(i=>{const b=G(S,[0,0,-26]);for(const s of[-1,1]){const w=add(b,new THREE.BoxGeometry(.5,.05,.05),new THREE.MeshBasicMaterial({color:0x3a3530,fog:false}),[s*.22,0,0]);w.castShadow=false;b['w'+s]=w;}b.i=i;return b;});
    S.update=t=>{clouds.forEach((k,i)=>k.position.x=k.x0+t*.05*(i%2?1:-1));birds.forEach(b=>{b.position.set(-9+((t*.55+b.i*4.3)%18),9.5+b.i*.7+.3*Math.sin(t+b.i),-26-b.i);const f=.45+.35*Math.sin(t*7+b.i);b['w-1'].rotation.z=-f;b.w1.rotation.z=f;});S.sunG.scale.setScalar(7+.25*Math.sin(t*2));anim.forEach(f=>f(t));};
    return S;}

  // ---------- any four-legged animal (head at +z, rump at -z). Returns parts for bset().
  function beast(o={}){const{col=0xfff4e2,pc=0x7a4a26,pattern='patch',len=1.42,wid=.84,hgt=.8,leg=.62,headS=1,horns='cow',mane=null,ears='side',snout=0xffb3a6,tail='tuft',wool=false,size=1}=o;
    const g=G(c.scene),sc=G(g),b=G(sc,[0,leg+.36*hgt/.8,0]),A={g,b,legs:[],o};sc.scale.setScalar(size);
    const body=blob(b,.5,col,[0,0,0],[wid,hgt,len]);
    if(pattern==='patch')for(const[p,s]of[[[.34,.1,.22],[.5,.9,1.2]],[[-.34,.12,-.2],[.5,1,1.3]],[[.1,.33,-.3],[1.2,.4,1.2]],[[-.2,.3,.35],[1,.45,.9]]])blob(b,.2,pc,[p[0]*wid/.84,p[1]*hgt/.8,p[2]*len/1.42],s,0);
    if(pattern==='stripes')for(let i=-4;i<=4;i++){const z=i*.105,r=.5*Math.sqrt(1-(z/.5)**2);const t=add(body,new THREE.TorusGeometry(r+.004,.026,6,28),BM(pc),[0,0,z+(i%2?.01:0)]);t.castShadow=false;}
    if(pattern==='spots')for(let i=0;i<14;i++){const a=rnd()*2*PI,z=(rnd()-.5)*.8,r=.5*Math.sqrt(1-(z/.5)**2);const s=add(body,new THREE.SphereGeometry(.05+rnd()*.03,10,8),BM(pc),[Math.cos(a)*r,Math.abs(Math.sin(a))*r*.95,z]);s.castShadow=false;}
    if(wool)for(let i=0;i<16;i++){const a=rnd()*2*PI,z=(rnd()-.5)*.85,r=.47*Math.sqrt(1-(z/.5)**2);blob(body,.16,col,[Math.cos(a)*r,Math.sin(a)*r,z],[1/wid*.9,1/hgt*.9,1/len*.9]);}
    for(const[x,z]of[[-.2,.42],[.2,.42],[-.2,-.42],[.2,-.42]]){const l=G(b,[x*wid/.84,-.28*hgt/.8,z*len/1.42]);add(l,new THREE.CylinderGeometry(.036,.036,leg,10),KK,[0,-leg/2,0]);add(l,new THREE.BoxGeometry(.11,.09,.14),KK,[0,-leg-.035,.02]);A.legs.push(l);}
    const h=A.head=G(b,[0,.3*hgt/.8,.52*len+.0]);h.scale.setScalar(headS);A.hy=h.position.y;A.hz=h.position.z;
    if(mane)blob(h,.43,mane,[0,0,0],[1,1,.55]);blob(h,.26,col,[0,0,mane?.14:0],[1,1.05,1.05]);const fz=mane?.14:0;
    if(snout!==null)blob(h,.17,snout,[0,-.12,.2+fz],[1.15,.75,.8],0);
    for(const s of[-1,1]){blob(h,.022,KK,[s*.07,-.1,.335+fz],[1,1.4,.5],0);const e=blob(h,.045,KK,[s*.115,.07,.235+fz],[1,1.3,.6],0);blob(e,.014,WW,[.012,.016,.04],[1,1,1],0);
      if(ears==='side'){const er=blob(h,.1,pattern==='plain'?col:pc,[s*.31,.1,-.03+fz],[1.3,.55,.4]);er.rotation.z=-s*.35;}else{const er=addO(h,new THREE.ConeGeometry(.08,.22,8),BM(col),[s*.15,.3,fz],1.25);er.rotation.z=-s*.25;}
      if(horns==='cow'){const hn=add(h,new THREE.ConeGeometry(.045,.2,10),BM(0xfff1c8),[s*.15,.3,-.02+fz],new THREE.ConeGeometry(.075,.26,10));hn.rotation.z=-s*.5;}
      if(horns==='goat'){const hn=add(h,new THREE.ConeGeometry(.04,.34,10),BM(0xd9cfb8),[s*.1,.36,-.08+fz],new THREE.ConeGeometry(.07,.4,10));hn.rotation.set(-.5,0,-s*.2);}}
    A.brow=[-1,1].map(s=>{const m=add(h,new THREE.BoxGeometry(.09,.026,.02),KK,[s*.115,.17,.27+fz]);m.rotation.z=s*.4;m.castShadow=false;return m;});
    const t=A.tail=G(b,[0,.2*hgt/.8,-.49*len]);
    if(tail==='tuft'){add(t,new THREE.CylinderGeometry(.022,.022,.52,8),KK,[0,-.26,-.03]);blob(t,.06,pc,[0,-.55,-.03],[1,1.5,1],0);}
    if(tail==='bushy')blob(t,.13,pc,[0,-.12,-.1],[.8,1.8,.8]);
    if(tail==='short')blob(t,.08,col,[0,0,-.03],[1,1,1]);
    return A;}
  function bset(A,x,z,ry,o={}){const{walk=0,ph=0,graze=0,look=0,sc=1,y=0,brow=0,t=0}=o;A.g.visible=true;A.g.position.set(x,y+(walk?.02*Math.abs(Math.sin(ph*2)):0),z);A.g.rotation.set(0,ry,0);A.g.scale.setScalar(sc);
    A.legs.forEach((l,i)=>l.rotation.x=walk*.5*Math.sin(ph+(i%3?PI:0)));A.head.rotation.set(graze*.95,look,0);A.head.position.y=A.hy-graze*.3;A.head.position.z=A.hz+graze*.06;A.tail.rotation.z=.35*Math.sin(t*4+x);A.brow.forEach(m=>m.visible=!!brow);}
  const PRESET={cow:{},bull:{col:0x4a3a30,pc:0x2a2420,size:1.1},zebra:{col:0xffffff,pc:0x1a1a1a,pattern:'stripes',horns:'none',ears:'up',snout:0x3a3a3a,leg:.7,hgt:.74,headS:.9},horse:{col:0x9a5a2c,pattern:'plain',horns:'none',ears:'up',snout:0x7a4520,leg:.78,hgt:.72,tail:'bushy',pc:0x3a2414},
    goat:{col:0xf2ead8,pattern:'plain',horns:'goat',size:.65,snout:0xffc9bd,tail:'short'},sheep:{col:0xf7f3ea,pattern:'plain',wool:true,horns:'none',size:.7,snout:0x3a3a3a,tail:'short'},pig:{col:0xffb3c0,pattern:'plain',horns:'none',ears:'up',snout:0xff8fa6,size:.6,leg:.4,tail:'short'},
    dog:{col:0xc98a4e,pattern:'plain',horns:'none',snout:0x3a2414,size:.55,len:1.2,tail:'bushy',pc:0xc98a4e},lion:{col:0xf2b24a,pattern:'plain',horns:'none',mane:0x9c5a22,ears:'up',snout:0xfff1d0,leg:.5,hgt:.82,wid:.85,len:1.5,size:.95,tail:'tuft',pc:0x9c5a22},
    deer:{col:0xc98a4e,pc:0xfff4e2,pattern:'spots',horns:'goat',ears:'up',snout:0x3a2414,leg:.75,hgt:.68,wid:.7,size:.85,tail:'short'}};
  // ready sets: KIT.set(KIT.presets.farm). Copy one and change a few pieces for a new place.
  const presets={
    farm:{ground:'grass',far:'tree.round',pieces:[['barn',-3.3,-8.6],['silo',-6.1,-9.4],['house',3.6,-9.6,{wall:0xf2e3c2,roof:0x7a4a3a}],['windmill',.6,-14.5],['fence',[-7,-5.4],[-1.3,-5.4]],['fence',[1.5,-5.4],[7,-5.4]],
      ['tree.round',6.2,-6.6,1.2],['tree.round',-7,-12,1.4],['tree.round',3,-18,1.5],['prop.hay',2.3,-6.3],['prop.hay',3.2,-6.8],['prop.trough',-2.4,-6.2,{ry:.2}],['prop.can',-.9,-5.9],['prop.can',-.55,-6.1],['prop.sign',1.1,-5.2,{text:'FARM',ry:-.15}],['prop.cart',5.2,-8.2,{ry:.5}],['prop.barrel',-4.6,-6.4]]},
    savanna:{ground:'sand',far:'tree.acacia',pieces:[['hut',3.4,-8.8],['hut',.2,-14,{band:0x2f6f9f,s:1.15}],['hut',-6.2,-12.5],['ring',-2.6,-7.8,2.3,{gap:[.15,.75]}],['tree.acacia',-3.8,-11.4,1.25],['tree.acacia',5.6,-12,1.4],['tree.acacia',1.4,-18,1.5],['tree.acacia',4.2,-5.6,.95],
      ['prop.mound',-.6,-10.2],['prop.mound',5.6,-7,{s:.8}],['prop.trough',1.3,-6.9,{ry:.25}],['prop.can',2.4,-6.6],['prop.sign',-.6,-5.3,{text:'CATTLE POST',ry:-.15}],['prop.rock',-3.2,-4.6]]},
    market:{ground:'sand',far:'tree.palm',pieces:[['house',-3.6,-9.4,{wall:0xe3a06f,roof:0xb5553a,map:'plaster',shutter:0x1e88e5}],['house',3.4,-10.2,{wall:0x79b7c9,roof:0x8a4a3a,shutter:0xe53935}],['house',.2,-15,{wall:0xf0c36a,w:3.6,h:2.9,shutter:0x43a047}],
      ['stall',-3.3,-6],['stall',3.2,-6.3,{col:'#1e88e5',goods:[0xf4a261,0x8fbf4f,0xffd24a]}],['stall',0,-8.4,{col:'#43a047',goods:[0xe53935,0xe53935,0xffd24a]}],['tree.palm',-6,-7.5],['tree.palm',6.2,-9],['tree.palm',1.8,-12.5,.9],
      ['prop.barrel',-1.6,-5.4],['prop.barrel',-1.1,-5.8],['prop.crate',1.5,-5.3],['prop.crate',1.9,-5.9,{s:.45}],['prop.sack',5,-5.6],['prop.pot',-5,-5.4],['prop.basket',4.6,-5],['prop.well',6,-13],['prop.lamp',-.9,-11]]},
    town:{ground:'cobble',hills:'green',far:'tree.round',pieces:[['house',-3.8,-8.6,{wall:0xd9c7a6,map:'brick',roof:0x5b5f66}],['house',-.2,-9.2,{wall:0xf2e3c2,roof:0xb5553a,shutter:0x43a047,h:2.8}],['house',3.6,-8.8,{wall:0xc98f7a,map:'brick',roof:0x6b4a3a,shutter:0xfff4dc}],
      ['prop.lamp',-2,-5.6],['prop.lamp',2.1,-5.6],['prop.bench',0,-6.2],['prop.cart',5.2,-6.4,{ry:.4}],['stall',-5.6,-6.2,{col:'#e53935'}],['tree.round',6.6,-11,1.3],['tree.round',-6.8,-12,1.4],['prop.barrel',3.6,-6.4],['prop.crate',4.1,-6]]},
    desert:{ground:'sand',hills:'sand',far:'tree.palm',pieces:[['tent',-3.4,-8.2],['tent',3.2,-9.4,{col:'#e76f51',s:1.15}],['tent',.3,-13.5,{col:'#2a9d8f',s:1.3}],['tree.palm',-5.8,-7],['tree.palm',5.8,-7.6],['tree.palm',1.6,-10.5,.9],['tree.cactus',-1.2,-6.2],['tree.cactus',4.4,-5.6,.8],
      ['prop.well',-.4,-8.4],['prop.pot',2,-5.6],['prop.pot',2.5,-6,{col:0x2f6f9f}],['prop.sack',-4.8,-5.8],['prop.rock',5.4,-4.8],['prop.rock',-2.8,-4.7,{s:1.3}]]},
    snow:{ground:'snow',hills:'snow',far:'tree.pine',pieces:[['house',3.2,-9,{wall:0x9a5a44,map:'plank',roof:0xeef4fb}],['house',-3.8,-10,{wall:0xc0392b,map:'plank',roof:0xeef4fb,shutter:0xfff4dc}],['tree.pine',-6.2,-7,1.4],['tree.pine',6.4,-7.4,1.5],['tree.pine',.2,-12.5,1.7],['tree.pine',-2,-8,1.1],
      ['fence',[-7,-5.6],[-1.4,-5.6]],['fence',[1.6,-5.6],[7,-5.6]],['prop.lamp',1.2,-6],['prop.barrel',4.9,-6.6],['prop.crate',-5,-6.4],['prop.bench',-.6,-6.6]]}};
  return {set,build,tree,prop,fence,ring,beast,bset,tex,presets,animal:(n,o={})=>beast({...PRESET[n],...o}),PRESET};
}
