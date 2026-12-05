// ===== scene presets: SCN.street(P) / office / diner / beach build a dense, layered set under group P.
// Acting area kept clear: x -1.5..1.5, z -0.5..1.2 (characters stand at y=0). Returns {cam:[x,y,z,lx,ly,lz], fov, update(t)}.
// Layers: foreground clutter z 1.3..2.6 (frames the bottom corners), midground z -0.8..-4, background z < -4.
const SCN={};{
const R=(a,b)=>a+(b-a)*rnd(),PK=a=>a[Math.floor(rnd()*a.length)];
const rep=(t,x,y)=>{const m=t.clone();m.repeat.set(x,y);m.wrapS=m.wrapT=THREE.RepeatWrapping;m.needsUpdate=true;return m;};
const plane=(P,w,d,mat,p)=>{const m=add(P,new THREE.PlaneGeometry(w,d),mat,p);m.rotation.x=-PI/2;m.castShadow=false;return m;};
const HERO=[0,1.12,3.35,0,1.0,0];
// interior shell: floor, back wall with window holes (+ painted view behind), side walls, ceiling
function room(P,o){const w=o.w||6,h=o.h||3.2,bz=o.back??-4.2,fz=o.front??4.5,d=fz-bz;
  const fl=add(P,new THREE.BoxGeometry(w+.4,.1,d),LIB.mat(o.floorCol||0xffffff,rep(o.floor,(w+.4)/(o.fs||1.6),d/(o.fs||1.6))),[0,-.05,(bz+fz)/2]);fl.castShadow=false;
  LIB.wall(P,-w/2,w/2,h,bz,o.holes||[],{col:o.wallCol,map:o.wallMap,baseCol:o.baseCol});
  for(const s of[-1,1]){const sw=add(P,new THREE.BoxGeometry(.2,h,d),LIB.mat(o.wallCol||0xf3e6cf,rep(o.wallMap||LIB.T.plaster,d/2,h/2)),[s*(w/2+.1),h/2,(bz+fz)/2]);sw.castShadow=false;}
  const ce=add(P,new THREE.BoxGeometry(w+.4,.12,d),LIB.mat(o.ceilCol||0xf3efe6,rep(LIB.T.tile,(w+.4)/1.2,d/1.2)),[0,h+.06,(bz+fz)/2]);ce.castShadow=false;
  for(const s of[-1,1]){const tr=LIB.box(P,w,.12,.12,o.trim||0xf3efe4,[0,h-.06,bz+.06]);tr.castShadow=false;}
  LIB.backdrop(P,16,8,[0,2.6,bz-3],o.view||'city');return{w,h,bz};}

// ---------------- STREET: sidewalk acting area, road behind, shopfronts across the road, city beyond
SCN.street=P=>{const K=KIT.set({ground:'cobble',far:'',scatter:{grass:0,flowers:0,rocks:0,bushes:0}});P.add(K);K.position.y=-.16;
  // near sidewalk (acting area), curb, road, far sidewalk
  add(P,new THREE.BoxGeometry(40,.3,6),LIB.mat(0xe9e4da,rep(LIB.T.slab,20,3)),[0,-.15,1.4]).castShadow=false;
  LIB.box(P,40,.16,.24,0xcfcac0,[0,-.08,-1.66],LIB.T.grime,.012).castShadow=false;
  const rd=plane(P,40,6,LIB.mat(0xffffff,rep(LIB.T.asph,8,1.2)),[0,-.14,-4.75]);
  for(let i=-10;i<10;i++)plane(P,1.1,.12,LIB.mat(0xf2c230),[i*2.2+.5,-.135,-4.75]);for(const z of[-1.95,-7.55])plane(P,40,.1,LIB.mat(0xf3efe6),[0,-.135,z]);
  for(let i=0;i<7;i++)plane(P,.36,2.4,LIB.mat(0xf3efe6,LIB.T.grime),[2.2+i*.62,-.134,-3.2]);
  LIB.box(P,40,.16,.24,0xcfcac0,[0,-.08,-7.86],LIB.T.grime,.012).castShadow=false;
  add(P,new THREE.BoxGeometry(40,.3,3),LIB.mat(0xe9e4da,rep(LIB.T.slab,20,1.5)),[0,-.15,-9.5]).castShadow=false;
  LIB.manhole(P,-.4,-3.6,{y:-.14});LIB.manhole(P,3.4,-6.2,{y:-.14});
  // background: shopfronts across the road + taller blocks behind
  const F=[[-8.3,{w:4,fl:3,col:0xd98f6a,brick:1,shop:{sign:'BAKERY',a:'#f2c230',b:'#fff6e6'},shutter:0x2f6f5a,ac:1}],[-4.2,{w:4.2,fl:2,col:0x7fb7c9,shop:{sign:'BOOKS',a:'#2f6fbf',b:'#ffffff',signBg:'#f3efe4',ink:'#2f6fbf'},fireEscape:0,roof:1}],
    [0,{w:3.8,fl:3,col:0xe8c66a,shop:{sign:'CAFE',a:'#e53935',b:'#fff6e6'},shutter:0xe53935,ac:1}],[4,{w:4.2,fl:2,col:0xb85a4a,brick:1,shop:{sign:'FRUIT',a:'#43a047',b:'#fff6e6'},roof:1}],[8.2,{w:4.2,fl:3,col:0xa8c98a,shop:{sign:'TOYS',a:'#ff5d73',b:'#ffffff'},fireEscape:.6}]];
  for(const[x,o]of F)LIB.facade(P,x,-10.95,o);
  for(const[x,z,fl,c]of[[-6,-17,5,0xc9b6a0],[-1.5,-19,6,0x9fb3c8],[3.5,-17.5,5,0xd9c7a6],[8,-19,6,0xc98f7a],[-10.5,-18,4,0xb8c4d6]])LIB.facade(P,x,z,{w:4.4,fl,col:c,shop:false,brick:rnd()<.5,ac:1,roof:rnd()<.5});
  // far sidewalk life
  for(const x of[-6.2,-2.1,2.1,6.2])LIB.lampPost(P,x,-8.4,{arm:false});LIB.streetTree(P,-4.2,-8.6,{});LIB.streetTree(P,6.3,-9.6,{ts:1.1});LIB.trafficLight(P,1.6,-8.2,{on:2});LIB.streetSign(P,-1.1,-8.3,{});
  LIB.crate(P,3.0,-10.2,{fruit:0xe53935});LIB.crate(P,3.6,-10.2,{fruit:0xf2c230});LIB.crate(P,4.2,-10.1,{fruit:0x8fbf4f});LIB.crate(P,3.3,-9.8,{fruit:0xe8833a,h:.3});
  for(const x of[-9.2,-7.3,-.9,1,7.2,9.3])LIB.pottedPlant(P,x,-10.5,{kind:PK(['bush','tall','fern'])});LIB.bench(P,-5.6,-9.9,{});LIB.newsStand(P,.5,-9.9,{});LIB.bicycle(P,-2.8,-9.5,{ry:.2,col:0xd8322a});LIB.trashCan(P,5.3,-9.6,{});LIB.hydrant(P,-3.3,-8.3,{});
  for(let i=0;i<4;i++)LIB.trashBag(P,8+i*.4,-10.1+R(-.1,.1),{ry:R(0,6)});LIB.mailbox(P,-7.2,-9.2,{});
  // road: parked and passing cars, cones
  LIB.car(P,-2.4,-2.9,{y:-.14,col:0xe8533a});LIB.car(P,3.6,-6.1,{y:-.14,col:0x2f8fd8,ry:PI});LIB.car(P,-7.5,-6.2,{y:-.14,col:0xf2c230,ry:PI});LIB.car(P,7.2,-3.1,{y:-.14,col:0x43a047});
  LIB.cone(P,.4,-2.3,{y:-.14});LIB.cone(P,1.0,-2.5,{y:-.14});LIB.cone(P,1.6,-2.4,{y:-.14});
  // midground: near curb furniture right behind the actors
  LIB.lampPost(P,-1.3,-1.25,{});LIB.bench(P,.15,-1.15,{w:1.5});LIB.trashCan(P,-.65,-1.1,{});LIB.mailbox(P,1.25,-1.0,{ry:-.2});LIB.bicycle(P,2.1,-1.3,{ry:.5});LIB.streetTree(P,2.9,-1.0,{});LIB.newsStand(P,-2.2,-1.0,{ry:.3});
  LIB.pottedPlant(P,-1.75,-.8,{kind:'tall'});LIB.trashBag(P,-.95,-.75,{});LIB.trashBag(P,-.5,-.7,{bs:.8});LIB.papers(P,.6,-.6,{n:2,ry:.4});
  // ground life: weeds in cracks, litter, pebbles, leaves
  LIB.tufts(P,0,-1.4,6,.3,22,.5);LIB.tufts(P,0,-8.0,16,.4,30,.6);LIB.rubble(P,0,-.4,40,2.6,.5,[0xb8b2a6,0xcfc9bd,0x9a948a,0xe0a85a]);
  for(let i=0;i<30;i++)LIB.decal(P,.12,.09,null,[R(-3,3),.003,R(-1.4,2.8)]).rotation.set(-PI/2,0,R(0,6));
  for(let i=0;i<30;i++){const l=LIB.sph(P,.03,PK([0xe8833a,0xd8322a,0xf2c230,0xb5713d]),[R(-3,3),.008,R(-1.5,3)],null,.006,[1,.2,.7]);}
  // foreground clutter framing the bottom of the frame
  LIB.hydrant(P,-.42,1.85,{ry:.5,s:1.1});LIB.planter(P,.55,2.05,{w:.9,ry:-.15});LIB.trashBag(P,-.62,2.35,{bs:1.1});LIB.crate(P,-.2,2.6,{fruit:0xe53935,s:.8,ry:.2});LIB.cone(P,.45,2.6,{ry:.3,s:.9});
  LIB.papers(P,.1,1.45,{n:3,ry:-.5});LIB.papers(P,-.45,1.35,{n:1,ry:.4});LIB.soda(P,.3,1.6,{lying:1,ry:.6});LIB.soda(P,-.15,1.75,{col:0x2f6fbf});LIB.tufts(P,0,1.8,1.6,.5,10,.32);LIB.rubble(P,0,1.8,40,.9,.55,[0xb8b2a6,0xcfc9bd,0x9a948a,0xe0a85a]);
  for(let i=0;i<10;i++)LIB.sph(P,.035,PK([0xe8833a,0xd8322a,0xf2c230]),[R(-.7,.7),.01,R(1.3,2.4)],null,.006,[1,.2,.7]);
  return{cam:HERO,fov:56,update:t=>K.update(t)};};

// ---------------- OFFICE: open-plan office, windows onto the city
SCN.office=P=>{const r=room(P,{w:6,h:3.2,back:-4.3,floor:LIB.T.carpet,floorCol:0x8fa3c0,fs:2,wallCol:0xeef0e4,holes:[{x:-1.75,w:1.3,y0:.95,y1:2.55},{x:1.75,w:1.3,y0:.95,y1:2.55}],view:'city'});
  for(const x of[-1.75,1.75]){const wg=G(P,[x,1.75,-4.32]);for(const s of[-1,1]){LIB.box(wg,.07,1.68,.14,0xf3efe4,[s*.65,0,0]);LIB.box(wg,1.38,.07,.14,0xf3efe4,[0,s*.8,0]);}LIB.box(wg,.05,1.6,.08,0xf3efe4,[0,0,0]);LIB.box(wg,1.5,.06,.24,0xf3efe4,[0,-.83,.12]);
    for(let i=0;i<9;i++)LIB.box(wg,1.28,.03,.02,0xe6e2d6,[0,.7-i*.06,.06],null,.004);LIB.pottedPlant(P,x-.4,-4.1,{y:.92,kind:'bush',ps:.55});LIB.pottedPlant(P,x+.4,-4.1,{y:.92,kind:'fern',ps:.6});}
  // back wall: whiteboard, clock, posters, shelves, cabinets, cooler
  LIB.whiteboard(P,0,-4.27,{wall:1,w:1.55}).position.y=1.0;LIB.wallClock(P,0,2.75,-4.27,{});LIB.poster(P,-2.75,1.7,-4.27,{w:.42});LIB.poster(P,2.75,1.7,-4.27,{w:.42});
  LIB.bookshelf(P,-2.45,-4.1,{w:.9,h:2.0});LIB.filingCabinet(P,2.55,-4.0,{});LIB.filingCabinet(P,2.05,-4.0,{n:3,top:false});LIB.printer(P,2.05,-4.0,{y:1.05});LIB.waterCooler(P,.95,-3.95,{});LIB.plantTall(P,-1.0,-3.95,{});
  LIB.cardboard(P,-.4,-3.9,{w:.5,h:.36});LIB.cardboard(P,-.35,-3.9,{w:.4,h:.3,y:.36,ry:.2,flap:1});LIB.binSmall(P,.45,-3.95,{});
  for(const z of[-1.2,-2.7])for(const x of[-1.6,0,1.6])LIB.ceilingLight(P,x,3.2,z,{});
  // midground: two rows of desks with chairs and clutter
  LIB.desk(P,-1.0,-2.15,{});LIB.desk(P,1.05,-2.25,{col:0xd9b07a});LIB.officeChair(P,-1.0,-1.5,{ry:PI+.3});LIB.officeChair(P,1.2,-1.55,{ry:PI-.4,col:0x8a2a2a});
  LIB.officeChair(P,-.9,-2.95,{ry:.2});LIB.officeChair(P,1.0,-3.0,{ry:-.3,col:0x2f6f5a});LIB.binSmall(P,.0,-2.3,{});LIB.cardboard(P,2.3,-2.2,{w:.5,h:.34,flap:1,ry:.4});LIB.cardboard(P,2.35,-2.25,{w:.45,h:.3,y:.34,ry:.1});
  LIB.desk(P,-2.6,-1.0,{ry:PI/2,w:1.2,lamp:false});LIB.plantTall(P,2.5,-.9,{pot:0x2a2c33});LIB.papers(P,.4,-.85,{n:3,ry:.7});LIB.papers(P,-.6,-1.1,{n:2,ry:-.2});
  // floor scatter: dropped papers, pens, cables
  for(let i=0;i<14;i++){const p=LIB.box(P,.21,.004,.29,PK([0xfbfaf5,0xfff6c9,0xe9f2ff]),[R(-2.6,2.6),.004,R(-3.6,2.8)],LIB.T.news,.003);p.rotation.y=R(0,6);}
  for(let i=0;i<10;i++){const p=LIB.rod(P,[0,0,0],[.14,0,0],.006,PK([0xd8322a,0x2f6fbf,0x222222,0xf2c230]),.003);p.position.set(R(-2.4,2.4),.008,R(-3.4,2.6));p.rotation.y=R(0,6);}
  // foreground: desk corner with clutter bottom-left, plant + bin + box bottom-right
  LIB.desk(P,-.8,2.3,{ry:.3,w:1.3});LIB.pottedPlant(P,.66,2.1,{kind:'bush',ps:.9});LIB.binSmall(P,.32,1.75,{col:0x2f6fbf});LIB.cardboard(P,.42,2.75,{w:.45,h:.3,flap:1,ry:-.3});LIB.officeChair(P,.78,1.45,{ry:-2.3,col:0x2f6f5a});LIB.soda(P,-.2,1.5,{lying:1,ry:2});LIB.pens(P,.05,1.7,{}).rotation.z=PI/2;LIB.papers(P,-.1,1.6,{n:4,ry:.5});LIB.mug(P,.15,1.45,{col:0xd8322a});
  return{cam:HERO,fov:56};};

// ---------------- DINER: checker floor, counter + stools, open kitchen with shelves and menu boards
SCN.diner=P=>{const r=room(P,{w:6,h:3.2,back:-4.3,floor:LIB.T.checker,fs:1.2,wallCol:0xfff1d6,wallMap:LIB.T.wallpaper,baseCol:0x2aa1a8,holes:[{x:-2.2,w:1.1,y0:1.0,y1:2.4},{x:2.35,w:.9,y0:1.0,y1:2.4}],view:'trees'});
  // teal tiled wainscot + chrome strip on the back wall, neon sign
  LIB.box(P,6,1.0,.04,0x7fd0c8,[0,.5,-4.28],(()=>{const t=LIB.T.tile.clone();t.repeat.set(12,2);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t;})(),0);LIB.box(P,6,.05,.06,0xd9dde3,[0,1.02,-4.27],LIB.T.metal,.006);
  for(const x of[-2.2,2.35])LIB.window(P,x,1.7,-4.3,{w:x<0?1.1:.9,h:1.4,frame:0xd8322a,curtain:0xff9ec4});
  const ns=LIB.decal(P,1.4,.42,LIB.text(512,160,'#2a2c33',[['DINER',84,120,'#ff5d73']]),[0,2.75,-4.26],0,0);ns.material.color.set(0xffffff);LIB.box(P,1.5,.5,.04,0x2a2c33,[0,2.75,-4.29]);
  // back counter, shelves, menu boards, kitchen line
  LIB.counter(P,-.7,-3.85,{w:2.6,col:0xd9dde3,top:0x2a2c33,stools:false,stuff:false});LIB.coffeeMachine(P,-1.6,-3.9,{y:1.0});LIB.cakeStand(P,-.9,-3.85,{y:1.0});LIB.mug(P,-.55,-3.8,{y:1.0});LIB.mug(P,-.45,-3.9,{y:1.0,col:0xd8322a});LIB.jar(P,-.1,-3.9,{y:1.0,col:0xf2c230});LIB.jar(P,.1,-3.9,{y:1.0});
  LIB.wallShelf(P,-.7,1.55,-4.12,{w:2.4});LIB.wallShelf(P,-.7,2.05,-4.12,{w:2.4,kind:'cans'});LIB.menuBoard(P,1.0,2.15,-4.22,{w:.6});LIB.menuBoard(P,-2.15,2.75,-4.22,{w:.32});
  LIB.stove(P,1.15,-3.95,{});LIB.fridge(P,2.45,-3.92,{});for(let i=0;i<4;i++){const p=LIB.pan(P,.75+i*.28,-4.24,{r:.09+i*.015});p.position.y=2.2-i*.04;p.rotation.set(PI/2,0,PI/2);}
  // front counter with stools (midground)
  LIB.counter(P,0,-2.3,{w:4.2,col:0x2aa1a8});for(const x of[-1.5,0,1.5])LIB.pendant(P,x,3.2,-2.3,{l:.45,col:PK([0xd8322a,0x2aa1a8,0xf2c230])});
  LIB.booth(P,-2.6,-.9,{ry:PI/2,w:1.3});LIB.dinerTable(P,-2.0,-.9,{w:.7});LIB.booth(P,2.6,-1.0,{ry:-PI/2,w:1.3,col:0x2aa1a8});LIB.dinerTable(P,2.0,-1.0,{w:.7,col:0x2aa1a8});
  LIB.binSmall(P,-2.6,-3.3,{col:0xd9dde3});LIB.cardboard(P,2.6,-2.8,{w:.5,h:.36,col:0xd9c49a});LIB.crate(P,2.6,-2.75,{y:.36,fruit:0xf2c230,s:.8});
  // floor scatter: crumbs, napkins, straws
  for(let i=0;i<20;i++){const n=LIB.box(P,.1,.004,.1,0xffffff,[R(-2.6,2.6),.004,R(-1.8,2.8)],null,.003);n.rotation.y=R(0,6);}
  for(let i=0;i<18;i++)LIB.sph(P,.014,PK([0xc98a4e,0xf2c230,0xd8322a]),[R(-2.5,2.5),.006,R(-1.7,2.8)],null,0,[1,.5,1]);
  // foreground: corner table with breakfast bottom-left, stool + mop bucket bottom-right
  LIB.dinerTable(P,-.75,2.25,{w:.95});LIB.stool(P,.5,2.05,{});LIB.stool(P,.35,2.75,{col:0x2aa1a8});LIB.wetFloor(P,.42,1.55,{ry:-.5,s:.7});LIB.mug(P,-.3,1.45,{col:0xffffff}).rotation.z=PI/2;LIB.pot(P,-.4,1.75,{col:0xf2c230,lid:false,soup:0xb8d8f0});LIB.mug(P,.25,1.5,{col:0x2f6fbf});
  return{cam:HERO,fov:56};};

// ---------------- BEACH: sand, umbrellas, dock, boats on a sparkling sea, lighthouse far away
SCN.beach=P=>{const K=KIT.set({ground:'sand',hills:'green',far:'',scatter:{grass:0,flowers:0,rocks:0,bushes:0}});P.add(K);
  const seaT=ctex(512,512,(x,w,h)=>{x.fillStyle='#2fa6d8';x.fillRect(0,0,w,h);speck(x,w,h,40,['#38b6e6','#2593c6','#46c2ec'],40,120,.25,.5);x.strokeStyle='rgba(255,255,255,.75)';x.lineCap='round';for(let i=0;i<90;i++){x.lineWidth=2+rnd()*3;const a=rnd()*w,b=rnd()*h,l=10+rnd()*30;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+l/2,b-4,a+l,b);x.stroke();}},[30,14]);
  const sea=plane(P,400,190,new THREE.MeshToonMaterial({color:0xffffff,map:seaT,gradientMap:TGR}),[0,.03,-101]);
  const shT=ctex(512,64,(x,w,h)=>{x.fillStyle='#ffffff';x.beginPath();x.moveTo(0,h);for(let i=0;i<=32;i++)x.lineTo(i*w/32,h*.4+Math.sin(i*1.3)*h*.25+rnd()*h*.15);x.lineTo(w,h);x.fill();x.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<40;i++){x.beginPath();x.arc(rnd()*w,h*.25+rnd()*h*.3,2+rnd()*3,0,7);x.fill();}},[10,1]);
  plane(P,80,2.2,LIB.mat(0xc79a5c,LIB.T.sand),[0,.012,-5.4]);const foam=plane(P,80,.7,new THREE.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false}),[0,.036,-6.2]);foam.rotation.z=0;
  // far: lighthouse, sailboats, buoys, islands from KIT hills, gulls
  LIB.lighthouse(P,-14,-42,{});LIB.sailboat(P,6,-30,{ry:.4});LIB.sailboat(P,-4,-48,{ry:-.3,sail2:0x2f6fbf,s:1.3});LIB.sailboat(P,16,-55,{s:1.5,sail2:0xf2c230});
  for(const[x,z,k,c]of[[-2.2,-10,'cone',0xe53935],[4.5,-14,'cone',0xf2c230],[-.6,-8.5,'ball',0xff6a1a],[1.2,-9.2,'ball',0xffffff],[-4.5,-12,'ball',0xe53935],[6,-11,'ball',0xf2c230]])LIB.buoy(P,x,z,{kind:k,col:c,y:-.05});
  const gulls=G(P);for(let i=0;i<5;i++)LIB.seagull(gulls,R(-4,4),R(3.5,6.5),R(-9,-14),{ry:R(0,6),s:1.4});LIB.seagull(P,2.4,.56,-7.7,{stand:1,ry:2});
  // dock + boats (midground right)
  LIB.dock(P,2.4,-4.6,{l:9,w:1.4,h:.45});LIB.boat(P,3.75,-7.4,{rope:1,y:-.12,ry:PI/2,col:0xf3efe4,stripe:0xe53935});LIB.boat(P,1.0,-8.8,{y:-.12,ry:1.2,col:0xf2c230,stripe:0x2f6fbf});
  LIB.crate(P,2.0,-5.3,{y:.48});LIB.crate(P,2.6,-5.5,{y:.48,s:.8,ry:.4});LIB.lifebuoy(P,2.9,-5.0,{y:.48,lean:1,ry:-.2});LIB.bucket(P,2.2,-6.4,{y:.48,spade:false});
  // beach huts + lifeguard tower (background left)
  LIB.beachHut(P,-6.5,-4.8,{ry:.3});LIB.beachHut(P,-8.6,-4.0,{ry:.45,col:0xf2c230,st:'#f2c230',roof:0x2f6fbf});LIB.lifeguard(P,-3.6,-4.3,{ry:.25});LIB.rock(P,-4.8,-6.2,{rs:1.6,n:5});LIB.rock(P,6.2,-6.4,{rs:1.4,n:4});
  // palms
  LIB.palm(P,-2.7,-2.6,{h:4.2,bend:1.3,ry:-.25});LIB.palm(P,-4.6,-3.3,{h:3.6,bend:.8,ry:.4});LIB.palm(P,3.6,-2.4,{h:4.4,bend:1.2,ry:PI+.3});LIB.palm(P,5.8,-4.2,{h:3.6,ry:PI});
  // midground: umbrellas, chairs, towels, cooler, ball
  LIB.umbrella(P,-1.55,-1.8,{a:'#ff5d73',b:'#fff6e6'});LIB.towel(P,-1.3,-1.6,{ry:.3});LIB.deckChair(P,-.6,-2.2,{ry:.35,a:'#2f6fbf'});LIB.deckChair(P,-2.3,-1.9,{ry:-.2,a:'#f2c230'});
  LIB.umbrella(P,1.75,-2.9,{a:'#2aa1a8',b:'#ffd24a',tilt:-.15});LIB.deckChair(P,1.3,-2.5,{ry:-.3,a:'#e53935'});LIB.towel(P,2.3,-2.3,{ry:-.5,a:'#ff9ec4',b:'#ffffff'});LIB.cooler(P,.85,-1.5,{ry:.3});LIB.beachBall(P,.2,-1.2,{});
  LIB.sandCastle(P,-.3,-3.2,{cs:.8,ry:.3});LIB.bucket(P,.25,-3.0,{col:0xf2c230});LIB.lifebuoy(P,-1.0,-.9,{});LIB.cooler(P,2.6,-1.6,{col:0xe53935,ry:-.4});
  // beach scatter: shells, starfish, dune grass, pebbles, footprints
  for(let i=0;i<40;i++){const x=R(-3.5,3.5),z=R(-4.2,3);if(Math.abs(x)<1.5&&z>-.5&&z<1.2)continue;PK([LIB.shell,LIB.shell,LIB.conch,LIB.starfish])(P,x,z,{});}
  for(const[x,z,n]of[[-3,-1.2,2],[3.2,-.8,2],[-2.4,.2,1],[2.6,.4,1],[-5,-2.5,2],[5,-2,2],[-3.8,-3.6,1],[4.3,-3.2,1]])LIB.dune(P,x,z,{n,s:1.3});
  LIB.rubble(P,0,-1,50,3.5,.4,[0xd9c7a6,0xb8a88a,0xf3efe4,0xc79a5c]);
  for(let i=0;i<14;i++){const f=add(P,new THREE.CircleGeometry(.05,10),new THREE.MeshBasicMaterial({color:0xb8925a,transparent:true,opacity:.5,depthWrite:false}),[.9+i*.18+(i%2)*.1,.014,-1.0-i*.35]);f.rotation.x=-PI/2;f.scale.set(.7,1.3,1);}
  // foreground: sand castle, bucket and spade, shells, dune grass
  LIB.sandCastle(P,-.45,1.9,{ry:.4});LIB.bucket(P,.05,2.0,{col:0xe53935});LIB.starfish(P,.3,1.55,{ss:1.4});LIB.conch(P,.42,1.85,{ss:1.3});LIB.shell(P,.1,1.45,{ss:1.5});LIB.shell(P,-.15,1.5,{ss:1.3});LIB.crab(P,-.05,1.65,{ry:.3,s:1.2});
  LIB.surfboard(P,.6,2.25,{ry:-.3,tilt:-.12});LIB.dune(P,.45,2.5,{n:2,s:1.0});LIB.dune(P,-.62,2.4,{n:2,s:1.0});LIB.beachBall(P,.62,1.5,{r:.16});LIB.flipflops(P,-.35,1.4,{ry:.5});LIB.towel(P,.2,2.9,{ry:.2,a:'#ff5d73',b:'#ffffff'});for(let i=0;i<8;i++)LIB.shell(P,R(-.7,.7),R(1.3,2.3),{ss:R(.8,1.3)});LIB.rubble(P,0,1.9,26,1.0,.5,[0xd9c7a6,0xf3efe4,0xc79a5c]);
  return{cam:HERO,fov:56,update:t=>{K.update(t);seaT.offset.set(t*.01,t*.004);foam.position.z=-6.2+.12*Math.sin(t*1.2);gulls.children.forEach((g,i)=>{g.children.slice(-2).forEach((w,j)=>w.rotation.x=(j?1:-1)*(.4+.5*Math.sin(t*6+i)));});}};};
}
