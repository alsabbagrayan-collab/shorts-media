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
  const win=(P,x,y,z,sh=0x1e88e5)=>{box(P,.6,.72,.04,WW,[x,y,z-.005]);box(P,.5,.62,.05,BM(0xffd98a),[x,y,z],0);box(P,.5,.3,.052,BM(0xfff0c4),[x,y+.16,z],0);
    box(P,.62,.16,.16,M(0x7a4a22,{map:tex.plank}),[x,y-.46,z+.09]);for(let i=0;i<5;i++)sph(P,.06,BM([0xff5d73,0xffd24a,0xff9ec4,0xffffff,0xff5d73][i]),[x-.22+i*.11,y-.35+(i%2)*.03,z+.1],0);for(let i=0;i<4;i++)sph(P,.055,M(0x4f9a45),[x-.17+i*.11,y-.39,z+.13],0);box(P,.04,.62,.06,WW,[x,y,z+.01],0);box(P,.5,.04,.06,WW,[x,y,z+.01],0);for(const s of[-1,1])box(P,.2,.66,.06,M(sh,{map:tex.plank}),[x+s*.36,y,z+.02]);box(P,.66,.06,.12,M(0x6b4226),[x,y-.36,z+.03],0);};
  const prism=(w,rh,d)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,rh);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,-rh/3,-d/2);return g;};
  const roof=(P,w,rh,d,mat,y)=>addO(P,prism(w,rh,d),mat,[0,y+rh/3,0],1.04);
  const build={
    hut:(P,o={})=>{const g=G(P),{wall=0xcf9660,band=0x9c3d24}=o;cyl(g,1.3,1.7,M(wall,{map:tex.plaster}),[0,.85,0]);cyl(g,1.33,.34,M(band),[0,.19,0],0);
      addO(g,new THREE.ConeGeometry(1.85,1.5,24),M(0xd9b25a,{map:tex.thatch}),[0,2.4,0],1.03);cyl(g,.12,.2,M(0x8a5a2b),[0,3.2,0]);box(g,.55,1.05,.08,M(0x3a2414),[0,.53,1.28]);box(g,.7,.08,.12,M(0x7a4a22),[0,1.1,1.3],0);return g;},
    house:(P,o={})=>{const g=G(P),{wall=0xf2e3c2,roof:roofC=0xb5553a,door=0x7a4a22,shutter=0x1e88e5,w=3,h=2.3,d=2.4,map='plaster'}=o;
      box(g,w,h,d,M(wall,{map:tex[map]}),[0,h/2,0]);box(g,w+.06,.3,d+.06,M(0x8a7a66,{map:T.rock}),[0,.15,0],0);
      roof(g,w+.6,w*.42,d+.5,M(roofC,{map:tex.shingle}),h);
      box(g,.62,1.2,.08,M(door,{map:tex.plank}),[-w*.22,.6,d/2+.03]);sph(g,.04,M(0xffd24a),[-w*.22+.2,.62,d/2+.09],0);box(g,.9,.1,.3,M(0x8a7a66,{map:T.rock}),[-w*.22,.05,d/2+.2],0);
      win(g,w*.22,h*.6,d/2+.01,shutter);box(g,.34,.8,.34,M(0x9a5a44,{map:tex.brick}),[w*.28,h+w*.3,-.3]);box(g,.42,.1,.42,M(0x6b4a3a),[w*.28,h+w*.3+.42,-.3]);
      // trim and life: corner beams, eave board, door frame with a little awning, porch lamp, round attic window, ivy and bushes at the base
      const beam=M(0x6b4226,{map:T.wood}),fz=d/2+.02;for(const s of[-1,1])box(g,.14,h,.14,beam,[s*(w/2-.04),h/2,fz-.03]);box(g,w+.1,.14,.14,beam,[0,h-.07,fz-.02]);
      box(g,.78,.1,.1,WW,[-w*.22,1.25,fz+.04]);for(const s of[-1,1])box(g,.08,1.24,.1,WW,[-w*.22+s*.35,.62,fz+.04],0);const aw=box(g,.95,.05,.42,M(roofC,{map:tex.shingle}),[-w*.22,1.48,fz+.2]);aw.rotation.x=.35;
      sph(g,.07,BM(0xffe08a),[-w*.22+.52,1.2,fz+.08]);add(g,new THREE.CylinderGeometry(.2,.2,.05,20),BM(0xffd98a),[0,h+w*.14,d/2+.26],new THREE.CylinderGeometry(.25,.25,.06,20)).rotation.x=PI/2;
      {const l=[];for(let i=0;i<7;i++)l.push([w/2-.15-rnd()*.5,.3+i*h*.13,d/2+.06,.2+rnd()*.12]);canopy(g,l,[0x3f8a3a,0x57a548,0x6fbf5a],{dens:1.6,sz:.7});}
      for(const[x,r]of[[w*.38,.3],[-w*.45,.26],[w*.12,.22]]){const l=[];for(let i=0;i<3;i++)l.push([x+(rnd()-.5)*.3,r*.8+rnd()*.1,d/2+.3+rnd()*.15,r]);canopy(g,l,[0x4f9a45,0x62b04f,0x43873b],{dens:1.8,sz:.75});}return g;},
    barn:(P,o={})=>{const g=G(P),{wall=0xc0392b,roof:roofC=0x5b5f66,w=3.6,h=2.6,d=3}=o;box(g,w,h,d,M(wall,{map:tex.plank}),[0,h/2,0]);
      roof(g,w+.5,w*.42,d+.5,M(roofC,{map:tex.shingle}),h);
      box(g,1.5,1.8,.08,M(0xa82f23,{map:tex.plank}),[0,.9,d/2+.03]);for(const s of[-1,1]){const b=box(g,.09,2.2,.1,WW,[0,.9,d/2+.09],0);b.rotation.z=s*.69;}box(g,1.66,.1,.1,WW,[0,1.85,d/2+.09],0);for(const s of[-1,1])box(g,.1,1.9,.1,WW,[s*.8,.92,d/2+.09],0);
      box(g,.7,.6,.08,M(0x23303a),[0,h+.3,d/2+.27],0);box(g,.8,.08,.1,WW,[0,h-.02,d/2+.3],0);for(const s of[-1,1])box(g,.1,h,.1,WW,[s*(w/2-.05),h/2,d/2+.06],0);box(g,w+.12,.12,.12,WW,[0,h-.06,d/2+.05],0);box(g,w+.08,.3,d+.08,M(0x8a7a66,{map:T.rock}),[0,.15,0],0);
      sph(g,.08,BM(0xffe08a),[1.05,1.75,d/2+.12]);for(let i=0;i<5;i++)sph(g,.13,M(0xe2c15a,{map:tex.thatch}),[-.25+i*.12,h+.08+(i%2)*.05,d/2+.3],0);
      for(const[x,r]of[[w*.42,.3],[-w*.42,.28]]){const l=[];for(let i=0;i<3;i++)l.push([x+(rnd()-.5)*.3,r*.8+rnd()*.1,d/2+.3+rnd()*.15,r]);canopy(g,l,[0x4f9a45,0x62b04f,0x43873b],{dens:1.8,sz:.75});}return g;},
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
  // painted canopy: a dark leafy core plus many leaf-cluster cards facing outward, so the tree has a hand-painted, leafy edge and catches the sun on one side
  const leafT=ctex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.lineJoin='round';const L=(cx,cy,a,l,wd,f)=>{x.save();x.translate(cx,cy);x.rotate(a);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.5,-wd,l,0);x.quadraticCurveTo(l*.5,wd,0,0);x.closePath();x.fillStyle=f;x.fill();x.lineWidth=5;x.strokeStyle='rgba(40,60,30,.55)';x.stroke();x.restore();};
    for(let i=0;i<9;i++){const a=i/9*2*PI+rnd()*.5;L(128+Math.cos(a)*18,128+Math.sin(a)*18,a,74+rnd()*26,24+rnd()*8,'#b9b9b9');}
    for(let i=0;i<7;i++){const a=i/7*2*PI+.4+rnd()*.5;L(128+Math.cos(a)*8,128+Math.sin(a)*8,a,52+rnd()*20,20+rnd()*6,'#e2e2e2');}
    for(let i=0;i<4;i++){const a=i/4*2*PI+1+rnd()*.6;L(128,128,a,34+rnd()*12,15,'#ffffff');}});
  const leafM=new THREE.MeshLambertMaterial({map:leafT,alphaTest:.5,side:THREE.DoubleSide}),leafG=new THREE.PlaneGeometry(1,1),_q=new THREE.Quaternion(),_r=new THREE.Quaternion(),_d=new THREE.Vector3(),_m=new THREE.Matrix4(),_c=new THREE.Color(),_z=new THREE.Vector3(0,0,1);
  const canopy=(g,list,cols,o={})=>{const {dens=1,sz=1}=o,inst=[];
    list.forEach(([x,y,z,r,sy=1],i)=>{const col=cols[i%cols.length];const m=add(g,new THREE.SphereGeometry(r*.9,20,12),M(new THREE.Color(col).multiplyScalar(.62)),[x,y,z]);m.scale.set(1,sy,.85);
      const n=Math.round(46*r*r*Math.max(sy,.45)*dens);for(let j=0;j<n;j++){_d.set(rnd()*2-1,rnd()*1.7-.6,rnd()*2-1).normalize();if(_d.y<-.55)continue;
        inst.push([x+_d.x*r*.96,y+_d.y*r*.96*sy,z+_d.z*r*.96*.85,_d.x,_d.y*.6+.25,_d.z,(.5+rnd()*.38)*Math.sqrt(r)*sz,col,.82+.36*rnd()+.16*_d.y]);}});
    const im=new THREE.InstancedMesh(leafG,leafM,inst.length);inst.forEach(([px,py,pz,dx,dy,dz,s,col,sh],k)=>{_d.set(dx,dy,dz).normalize();_q.setFromUnitVectors(_z,_d);_r.setFromAxisAngle(_z,rnd()*2*PI);_q.multiply(_r);_m.compose(new THREE.Vector3(px,py,pz),_q,new THREE.Vector3(s,s,s));im.setMatrixAt(k,_m);im.setColorAt(k,_c.set(col).multiplyScalar(sh));});
    im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;g.add(im);return im;};
  const limb=(g,mat,x,y,rz,len=1.1,r=.07,rx=0)=>{const b=cyl(g,r,len,mat,[x,y,0],0,r*.6);b.geometry.translate(0,len/2,0);b.rotation.set(rx,0,rz);return b;};
  const tree={
    acacia:(P,h=2.9)=>{const g=G(P),br=M(0x8a6238,{map:T.bark});cyl(g,.16,h,br,[0,h/2,0],1,.1).rotation.z=.07;for(const[dx,rz]of[[-.5,.75],[.55,-.7]])cyl(g,.07,1.3,br,[dx,h+.25,0],0,.05).rotation.z=rz;canopy(g,[[0,h+.85,0,1.7,.3],[-1,h+.6,0,1.1,.3],[1.05,h+.62,0,1.15,.3],[.2,h+1.05,0,1.1,.3]],[0x5f9a3c,0x6fae45,0x538a34,0x7bb84e],{dens:1.5,sz:.85});return g;},
    round:(P,h=2.2,cols=[0x4f9a45,0x62b04f,0x43873b,0x74c060])=>{const g=G(P),br=M(0x7a5634,{map:T.bark});cyl(g,.2,h,br,[0,h/2,0],1,.14);limb(g,br,0,h-.5,.75,1.3);limb(g,br,0,h-.35,-.8,1.3);limb(g,br,0,h-.1,.1,1.2,.06,.5);canopy(g,[[0,h+.9,0,1.25],[-.75,h+.5,.1,.85],[.8,h+.55,-.1,.9],[.1,h+1.6,0,.8]],cols);return g;},
    autumn:(P,h=2.2)=>tree.round(P,h,[0xe8922e,0xf2b23a,0xd9702a,0xf6c64a]),
    gold:(P,h=2.4)=>tree.round(P,h,[0xf2c23a,0xf6d45a,0xe8a82e,0xfbe07a]),
    pine:(P,h=1)=>{const g=G(P);cyl(g,.14,h,M(0x6b4a2c,{map:T.bark}),[0,h/2,0],1,.11);[[1.15,1.5,0],[.9,1.3,.95],[.62,1.1,1.8]].forEach(([r,hh,y],i)=>addO(g,new THREE.ConeGeometry(r,hh,12),M(i%2?0x3f8a4a:0x347a40,{map:T.leaf}),[0,h+y+hh/2-.2,0],1.03));return g;},
    palm:(P,h=4.2)=>{const g=G(P);const t=cyl(g,.15,h,M(0x9a7a4c,{map:T.bark}),[0,h/2,0],1,.1);t.rotation.z=.06;for(let i=0;i<9;i++){const l=add(g,new THREE.BoxGeometry(1.8,.05,.44),M(i%2?0x3f9b4b:0x2f8040,{map:T.leaf}),[0,h,0]);l.geometry.translate(.9,0,0);l.rotation.set(0,i*PI*2/9,-.35-.12*(i%3));l.castShadow=false;}for(let i=0;i<3;i++)sph(g,.12,M(0x7a4a22),[Math.cos(i*2)*.14,h-.15,Math.sin(i*2)*.14]);return g;},
    bush:(P)=>{const g=G(P),l=[];for(let i=0;i<5;i++)l.push([(rnd()-.5)*.7,.28+rnd()*.25,(rnd()-.5)*.4,.3+rnd()*.14]);canopy(g,l,[0x5f9a3c,0x7fb84e,0x4f8a34],{dens:2.2,sz:.75});return g;},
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
    // real blades of grass over the whole visible ground (short inside the acting area so feet stay readable)
    {const dens={grass:120,dirt:12,sand:6,cobble:0,snow:0}[spec.blades??ground]??0,n=Math.round(dens*20*23);if(n){
      const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0, .5,0,0,-.5,0,0,0,1,0],3));bg.setAttribute('normal',new THREE.Float32BufferAttribute(Array(6).fill([0,1,0]).flat(),3));bg.setAttribute('color',new THREE.Float32BufferAttribute([.8,.8,.8,.8,.8,.8,1.18,1.18,1.18,.8,.8,.8,.8,.8,.8,1.18,1.18,1.18],3));
      const im=new THREE.InstancedMesh(bg,new THREE.MeshLambertMaterial({vertexColors:true}),n),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color();
      const pal=ground==='grass'?[0x8fca4a,0x7ab83e,0xa6d95a,0x6aa636,0xb9e06a]:ground==='sand'?[0xc9b24a,0xb7a544,0xd8c466]:[0x9aa53c,0x8a9a3a,0xb7b24a];
      for(let i=0;i<n;i++){const x=(rnd()-.5)*20,z=7-23*Math.pow(rnd(),1.7),act=Math.abs(x)<2.8&&z>-4.4,pat=.55+.45*Math.sin(x*1.7+z*.9)*Math.sin(z*1.3-x*.6),h=(act?.07+rnd()*.07:.1+rnd()*.2)*(.7+.6*pat)*(ground==='grass'?1:1.5);
        e.set((rnd()-.5)*.5,rnd()*PI,(rnd()-.5)*.5);q.setFromEuler(e);m.compose(new THREE.Vector3(x,0,z),q,new THREE.Vector3(.022+rnd()*.022,h,1));im.setMatrixAt(i,m);im.setColorAt(i,col.set(pal[Math.floor(rnd()*pal.length)]).multiplyScalar(.85+.3*rnd()));}
      im.receiveShadow=true;im.castShadow=false;im.frustumCulled=false;S.add(im);S.blades=im;
      // wind: blade tips sway in slow waves that roll across the field
      S.wind={value:0};im.material.onBeforeCompile=sh=>{sh.uniforms.uT=S.wind;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float ph=instanceMatrix[3].x*1.1+instanceMatrix[3].z*.8;transformed.x+=position.y*(sin(uT*1.7+ph)*1.6+sin(uT*3.1+ph*2.3)*.6);');};}
      // small ground life outside the acting area: wildflowers on grass, pebbles on sand and dirt
      if(!spec.nopeb){const fl=ground==='grass',k=fl?420:260,g2=new THREE.IcosahedronGeometry(1,fl?0:1),m2=fl?new THREE.MeshBasicMaterial():new THREE.MeshLambertMaterial(),im2=new THREE.InstancedMesh(g2,m2,k),m=new THREE.Matrix4(),q=new THREE.Quaternion(),col=new THREE.Color(),pal=fl?[0xffffff,0xffe45c,0xff9ec4,0xfff3a0,0xc9b6ff]:[0xb9a98c,0x9c8f7a,0xcdbf9f,0x8a7f6c];
        for(let i=0;i<k;i++){let x,z;do{x=(rnd()-.5)*19;z=7-22*Math.pow(rnd(),1.5);}while(Math.abs(x)<2.6&&z>-4.2);const r=fl?.045+rnd()*.03:.03+rnd()*.07;m.compose(new THREE.Vector3(x,fl?.13+rnd()*.1:r*.3,z),q,new THREE.Vector3(r,fl?r*.7:r*.55,r));im2.setMatrixAt(i,m);im2.setColorAt(i,col.set(pal[Math.floor(rnd()*pal.length)]));}
        im2.castShadow=false;im2.receiveShadow=!fl;im2.frustumCulled=false;S.add(im2);}}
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
    if(!spec.nopeb)for(let i=0;i<12;i++){const p=sph(S,.04+rnd()*.06,M(0xb9a888,{map:T.rock}),[(rnd()-.5)*5,.02,-3.5+rnd()*7],0);p.scale.y=.6;}   // pebbles in the acting area keep the floor alive
    const hc=HILLS[hills];for(const[x,y,z,s,i]of[[-12,-3,-36,13,0],[9,-4,-40,15,1],[0,-6,-48,18,2],[-22,-2,-58,16,1],[26,-2,-57,15,0]]){const hm=add(S,new THREE.SphereGeometry(s,32,16),M(hc[i]),[x,y,z]);hm.scale.set(1.7,.6,1);hm.castShadow=false;}
    if(far)for(let i=0;i<9;i++){const t=get(far)(S);t.position.set(-16+i*4+rnd()*2,0,-26-rnd()*7);t.scale.setScalar(1.2+rnd()*.5);}
    S.sunG=glow(S,0xfff3b0,7,[sun[0],sun[1],sun[2]],false);glow(S,0x5a4a2c,26,[sun[0],sun[1],sun[2]-.3],false);glow(S,0xffffff,2.6,[sun[0],sun[1],sun[2]],false);
    // far mountain ranges fading into blue haze, so the world reads as going on for miles
    for(const[x,y,z,sx,sy,c2]of[[-30,-4,-95,34,17,0xa9c3e4],[18,-5,-100,40,20,0xb7cdea],[52,-4,-92,28,15,0xa3bee0],[-62,-4,-90,30,14,0xb0c8e8],[-8,-6,-118,60,22,0xcadcf2],[44,-6,-122,50,20,0xd2e2f5],[-52,-6,-120,46,19,0xcfdff3]]){const mm=add(S,new THREE.ConeGeometry(1,1,7,1),new THREE.MeshBasicMaterial({color:c2,fog:false}),[x,y+sy/2,z]);mm.scale.set(sx,sy,sx*.5);mm.rotation.y=rnd()*3;mm.castShadow=mm.receiveShadow=false;}
    // real 3D clouds: lit by the sun (bright top and sun side, cool shaded belly), many sizes, shrinking toward the horizon for depth
    // painted cumulus clouds: soft billowing edges, bright sunlit tops, cool blue-grey flat bellies (sprites, many sizes, shrinking toward the horizon)
    const cloudT=[0,1,2,3].map(v=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),B=[],base=390;
      const hump=u=>Math.pow(Math.sin(PI*u),.8)*(.55+.45*Math.sin(u*7+v*2.1)*.5+.25*rnd());
      for(let i=0;i<46;i++){const u=.1+.8*rnd(),top=base-250*hump(u),y=top+rnd()*(base-top)*.7+40,r=(50+rnd()*70)*(.55+hump(u)*.6);B.push([u*1024,Math.min(y,base-r*.4),r]);}
      B.sort((a,b)=>b[1]-a[1]);
      x.filter='blur(4px)';
      for(const[bx,by,r]of B){const g=x.createRadialGradient(bx-r*.3,by-r*.45,r*.08,bx,by,r);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#f6f8fc');g.addColorStop(1,'#c8d3e6');x.fillStyle=g;x.beginPath();x.arc(bx,by,r,0,2*PI);x.fill();}
      x.filter='none';x.globalCompositeOperation='source-atop';const sh=x.createLinearGradient(0,base-140,0,base+10);sh.addColorStop(0,'rgba(120,140,180,0)');sh.addColorStop(1,'rgba(110,130,175,.55)');x.fillStyle=sh;x.fillRect(0,0,1024,512);
      const wm=x.createLinearGradient(0,0,1024,0);wm.addColorStop(0,'rgba(255,225,190,.0)');wm.addColorStop(1,'rgba(255,220,180,.18)');x.fillStyle=wm;x.fillRect(0,0,1024,512);
      x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.fillRect(0,base+6,1024,200);x.globalCompositeOperation='source-over';
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;});
    const clouds=[];for(const[x,y,z,s]of[[-3.4,7.2,-18,1.5],[4.2,9.6,-22,2],[-7,12,-30,2.9],[1.5,13.5,-30,2.3],[9,8,-34,2.6],[-11,8.6,-40,3.2],[-20,10,-60,4.2],[16,12,-62,4.6],[-4,9,-70,3.6],[30,9,-75,4],[-34,8,-78,4.4],[6,7,-85,3.2]]){const k=G(S,[x,y,z]);k.scale.setScalar(s);
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudT[clouds.length%4],fog:false,depthWrite:false,transparent:true}));sp.scale.set(3.4,1.7,1);sp.position.y=.2;k.add(sp);k.x0=x;clouds.push(k);}
    const birds=[0,1,2,3].map(i=>{const b=G(S,[0,0,-26]);for(const s of[-1,1]){const w=add(b,new THREE.BoxGeometry(.5,.05,.05),new THREE.MeshBasicMaterial({color:0x3a3530,fog:false}),[s*.22,0,0]);w.castShadow=false;b['w'+s]=w;}b.i=i;return b;});
    S.update=t=>{if(S.wind)S.wind.value=t;clouds.forEach((k,i)=>k.position.x=k.x0+t*.05*(i%2?1:-1));birds.forEach(b=>{b.position.set(-9+((t*.55+b.i*4.3)%18),9.5+b.i*.7+.3*Math.sin(t+b.i),-26-b.i);const f=.45+.35*Math.sin(t*7+b.i);b['w-1'].rotation.z=-f;b.w1.rotation.z=f;});S.sunG.scale.setScalar(7+.25*Math.sin(t*2));anim.forEach(f=>f(t));};
    return S;}

  // ---------- any four-legged animal (head at +z, rump at -z). Returns parts for bset().
  function beast(o={}){const{col=0xfff4e2,pc=0x7a4a26,pattern='patch',len=1.42,wid=.84,hgt=.8,leg=.62,headS=1,horns='cow',mane=null,ears='side',snout=0xffb3a6,tail='tuft',wool=false,size=1,legC=null,legR=.036,udder=false,muzzle=1,neck=false,nose=null}=o;
    const g=G(c.scene),sc=G(g),b=G(sc,[0,leg+.36*hgt/.8,0]),A={g,b,legs:[],o};sc.scale.setScalar(size);
    const body=blob(b,.5,col,[0,0,0],[wid,hgt,len]);
    if(pattern==='patch')for(const[p,s]of[[[.34,.1,.22],[.5,.9,1.2]],[[-.34,.12,-.2],[.5,1,1.3]],[[.1,.33,-.3],[1.2,.4,1.2]],[[-.2,.3,.35],[1,.45,.9]]])blob(b,.2,pc,[p[0]*wid/.84,p[1]*hgt/.8,p[2]*len/1.42],s,0);
    if(pattern==='stripes')for(let i=-4;i<=4;i++){const z=i*.105,r=.5*Math.sqrt(1-(z/.5)**2);const t=add(body,new THREE.TorusGeometry(r+.004,.026,6,28),BM(pc),[0,0,z+(i%2?.01:0)]);t.castShadow=false;}
    if(pattern==='spots')for(let i=0;i<14;i++){const a=rnd()*2*PI,z=(rnd()-.5)*.8,r=.5*Math.sqrt(1-(z/.5)**2);const s=add(body,new THREE.SphereGeometry(.05+rnd()*.03,10,8),BM(pc),[Math.cos(a)*r,Math.abs(Math.sin(a))*r*.95,z]);s.castShadow=false;}
    if(wool)for(let i=0;i<16;i++){const a=rnd()*2*PI,z=(rnd()-.5)*.85,r=.47*Math.sqrt(1-(z/.5)**2);blob(body,.16,col,[Math.cos(a)*r,Math.sin(a)*r,z],[1/wid*.9,1/hgt*.9,1/len*.9]);}
    for(const[x,z]of[[-.2,.42],[.2,.42],[-.2,-.42],[.2,-.42]]){const l=G(b,[x*wid/.84,-.28*hgt/.8,z*len/1.42]);if(legC!==null){add(l,new THREE.CylinderGeometry(legR*1.25,legR,leg+.12,14),BM(legC),[0,-leg/2+.06,0],new THREE.CylinderGeometry(legR*1.25+.04,legR+.04,leg+.12,14));add(l,new THREE.CylinderGeometry(legR+.012,legR+.03,.11,14),BM(0x2a2622),[0,-leg-.02,0],new THREE.CylinderGeometry(legR+.05,legR+.07,.13,14));}
      else{add(l,new THREE.CylinderGeometry(.036,.036,leg,10),KK,[0,-leg/2,0]);add(l,new THREE.BoxGeometry(.11,.09,.14),KK,[0,-leg-.035,.02]);}A.legs.push(l);}
    if(udder){blob(b,.15,0xffb3c0,[0,-.4*hgt/.8,-.2*len/1.42],[1.1,.8,1.2]);for(const[x,z]of[[-.06,-.14],[.06,-.14],[-.06,-.27],[.06,-.27]])blob(b,.03,0xff8fa6,[x,-.53*hgt/.8,z*len/1.42],[1,1.6,1],0);}
    if(neck)blob(b,.24,col,[0,.2*hgt/.8,.42*len],[.95,1.05,1.3],0);
    const h=A.head=G(b,[0,.3*hgt/.8,.52*len+.0]);h.scale.setScalar(headS);A.hy=h.position.y;A.hz=h.position.z;
    if(mane)blob(h,.43,mane,[0,0,0],[1,1,.55]);blob(h,.26,col,[0,0,mane?.14:0],[1,1.05,1.05]);const fz=mane?.14:0;
    if(snout!==null){if(muzzle>1){blob(h,.2,snout,[0,-.15,.2+fz],[1.2,.8,.95*muzzle]);}else blob(h,.17,snout,[0,-.12,.2+fz],[1.15,.75,.8],0);}
    if(nose){blob(h,.09,nose,[.12,.2,.12+fz],[1.3,1.5,.9],0);blob(h,.11,nose,[-.17,.02,.1+fz],[.9,1.4,.9],0);}
    for(const s of[-1,1]){blob(h,muzzle>1?.03:.022,KK,[s*.07,muzzle>1?-.12:-.1,(muzzle>1?.2+.2*.95*muzzle-.012:.335)+fz],[1,1.4,.5],0);const e=blob(h,.045,KK,[s*.115,.07,.235+fz],[1,1.3,.6],0);blob(e,.014,WW,[.012,.016,.04],[1,1,1],0);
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
  const COW={col:0xffffff,pc:0x26221f,legC:0xffffff,legR:.055,leg:.5,len:1.6,wid:.88,hgt:.86,udder:true,muzzle:1.35,neck:true,nose:0x26221f,snout:0xffb9ae,headS:1.05};
  const PRESET={cow:COW,bull:{...COW,col:0x4a3a30,pc:0x2a2420,legC:0x4a3a30,nose:null,udder:false,size:1.1},zebra:{col:0xffffff,pc:0x1a1a1a,pattern:'stripes',horns:'none',ears:'up',snout:0x3a3a3a,leg:.7,hgt:.74,headS:.9},horse:{col:0x9a5a2c,pattern:'plain',horns:'none',ears:'up',snout:0x7a4520,leg:.78,hgt:.72,tail:'bushy',pc:0x3a2414},
    goat:{col:0xf2ead8,pattern:'plain',horns:'goat',size:.65,snout:0xffc9bd,tail:'short'},sheep:{col:0xf7f3ea,pattern:'plain',wool:true,horns:'none',size:.7,snout:0x3a3a3a,tail:'short'},pig:{col:0xffb3c0,pattern:'plain',horns:'none',ears:'up',snout:0xff8fa6,size:.6,leg:.4,tail:'short'},
    dog:{col:0xc98a4e,pattern:'plain',horns:'none',snout:0x3a2414,size:.55,len:1.2,tail:'bushy',pc:0xc98a4e},lion:{col:0xf2b24a,pattern:'plain',horns:'none',mane:0x9c5a22,ears:'up',snout:0xfff1d0,leg:.5,hgt:.82,wid:.85,len:1.5,size:.95,tail:'tuft',pc:0x9c5a22},
    deer:{col:0xc98a4e,pc:0xfff4e2,pattern:'spots',horns:'goat',ears:'up',snout:0x3a2414,leg:.75,hgt:.68,wid:.7,size:.85,tail:'short'}};
  // ready sets: KIT.set(KIT.presets.farm). Copy one and change a few pieces for a new place.
  const presets={
    farm:{ground:'grass',far:'tree.round',pieces:[['barn',-3.3,-8.6],['silo',-6.1,-9.4],['house',3.6,-9.6,{wall:0xf2e3c2,roof:0x7a4a3a}],['windmill',.6,-14.5],['fence',[-7,-5.4],[-1.3,-5.4]],['fence',[1.5,-5.4],[7,-5.4]],
      ['tree.round',6.2,-6.6,1.2],['tree.round',-7,-12,1.4],['tree.round',3,-18,1.5],['prop.hay',2.3,-6.3],['prop.hay',3.2,-6.8],['prop.trough',-2.4,-6.2,{ry:.2}],['prop.can',-.9,-5.9],['prop.can',-.55,-6.1],['prop.cart',5.2,-8.2,{ry:.5}],['prop.barrel',-4.6,-6.4]]},
    savanna:{ground:'sand',far:'tree.acacia',pieces:[['hut',3.4,-8.8],['hut',.2,-14,{band:0x2f6f9f,s:1.15}],['hut',-6.2,-12.5],['ring',-2.6,-7.8,2.3,{gap:[.15,.75]}],['tree.acacia',-3.8,-11.4,1.25],['tree.acacia',5.6,-12,1.4],['tree.acacia',1.4,-18,1.5],['tree.acacia',4.2,-5.6,.95],
      ['prop.mound',-.6,-10.2],['prop.mound',5.6,-7,{s:.8}],['prop.trough',1.3,-6.9,{ry:.25}],['prop.can',2.4,-6.6],['prop.rock',-3.2,-4.6]]},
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
