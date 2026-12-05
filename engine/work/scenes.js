// ===== scene presets: SCN.street(P) / office / diner / beach build a dense, layered set under group P.
// Acting area kept clear: x -1.5..1.5, z -0.5..1.2 (characters stand at y=0). Returns {cam:[x,y,z,lx,ly,lz], fov, update(t)}.
// Layers: low foreground clutter (SCN.fg, nothing over 0.35 tall in x -1.2..1.2, z 0..2.3), midground z -0.8..-4 filling y 0.8..2.6 behind the actors, background z < -4.
const SCN={};{
const R=(a,b)=>a+(b-a)*rnd(),PK=a=>a[Math.floor(rnd()*a.length)];
const rep=(t,x,y)=>{const m=t.clone();m.repeat.set(x,y);m.wrapS=m.wrapT=THREE.RepeatWrapping;m.needsUpdate=true;return m;};
const plane=(P,w,d,mat,p)=>{const m=add(P,new THREE.PlaneGeometry(w,d),mat,p);m.rotation.x=-PI/2;m.castShadow=false;return m;};
const HERO=[0,.8,2.4,0,1.15,.2];
// interior shell: floor, back wall with window holes (+ painted view behind), side walls, ceiling
function room(P,o){const w=o.w||6,h=o.h||3.2,bz=o.back??-4.2,fz=o.front??4.5,d=fz-bz;
  const fl=add(P,new THREE.BoxGeometry(w+.4,.1,d),LIB.mat(o.floorCol||0xffffff,rep(o.floor,(w+.4)/(o.fs||1.6),d/(o.fs||1.6))),[0,-.05,(bz+fz)/2]);fl.castShadow=false;
  LIB.wall(P,-w/2,w/2,h,bz,o.holes||[],{col:o.wallCol,map:o.wallMap,baseCol:o.baseCol});
  for(const s of[-1,1]){const sw=add(P,new THREE.BoxGeometry(.2,h,d),LIB.mat(o.wallCol||0xf3e6cf,rep(o.wallMap||LIB.T.plaster,d/2,h/2)),[s*(w/2+.1),h/2,(bz+fz)/2]);sw.castShadow=false;}
  const ce=add(P,new THREE.BoxGeometry(w+.4,.12,d),LIB.mat(o.ceilCol||0xdcd6c6,rep(LIB.T.tile,(w+.4)/1.2,d/1.2)),[0,h+.06,(bz+fz)/2]);ce.castShadow=false;
  for(const s of[-1,1]){const tr=LIB.box(P,w,.12,.12,o.trim||0xf3efe4,[0,h-.06,bz+.06]);tr.castShadow=false;}
  LIB.ao(P,w,.8,[0,.4,bz+.012],{soft:1.3});LIB.ao(P,w,.7,[0,h-.35,bz+.012],{rz:PI});const fa=LIB.ao(P,w,.9,[0,.004,bz+.45],{rx:-PI/2});fa.rotation.z=PI;
  for(const s of[-1,1]){LIB.ao(P,d,.7,[s*(w/2-.012),.35,(bz+fz)/2],{ry:-s*PI/2});LIB.ao(P,.6,h,[s*(w/2-.3),h/2,bz+.013],{rz:s*PI/2});}
  LIB.vignette(P,w,h,[0,h/2,bz+.015],{k:1});LIB.vignette(P,w+.4,d,[0,.003,(bz+fz)/2],{rx:-PI/2,k:.8});LIB.vignette(P,w+.4,d,[0,h-.003,(bz+fz)/2],{rx:PI/2,k:1.1});
  if(o.ceil!==false){for(const z of[-1.3,-2.3])LIB.ceilingLight(P,0,h,z,{w:.9});for(let i=0;i<10;i++){const sp=LIB.cyl(P,.02,.03,.03,0xd9dde3,[R(-w/2+.4,w/2-.4),h-.015,R(bz+.4,0)],null,.004,8);}LIB.box(P,w,.07,.07,0xb8c0c9,[0,h-.05,-1.8],LIB.T.metal,.006);for(let i=0;i<6;i++)LIB.rod(P,[-w/2+.5+i*(w-1)/5,h-.05,-1.8],[-w/2+.5+i*(w-1)/5+R(-.1,.1),h-.22-R(0,.12),-1.8],.008,PK([0x2a2c33,0xd8322a,0x2f6fbf]),.003);}
  if(o.vents!==false){for(const z of[-.8,bz+1.4])for(const x of[-1.6,1.6])LIB.vent(P,x,h,z,{});LIB.duct(P,[-w/2,h-.3,bz+.6],[w/2,h-.3,bz+.6],{r:.16});}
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
  LIB.lampPost(P,-1.3,-1.25,{});LIB.bench(P,.15,-1.15,{w:1.5});LIB.trashCan(P,-1.15,-1.25,{});LIB.mailbox(P,1.5,-1.15,{ry:-.2});LIB.bicycle(P,2.1,-1.3,{ry:.5});LIB.streetTree(P,2.9,-1.0,{});LIB.newsStand(P,-2.2,-1.0,{ry:.3});
  LIB.pottedPlant(P,-1.75,-.8,{kind:'tall'});LIB.trashBag(P,-1.55,-.55,{});LIB.trashBag(P,-1.2,-.85,{bs:.8});LIB.papers(P,.6,-.6,{n:2,ry:.4});
  // ground life: weeds in cracks, litter, pebbles, leaves
  LIB.tufts(P,0,-1.4,6,.3,22,.5);LIB.tufts(P,0,-8.0,16,.4,30,.6);LIB.rubble(P,0,-.4,40,2.6,.5,[0xb8b2a6,0xcfc9bd,0x9a948a,0xe0a85a]);
  for(let i=0;i<30;i++)LIB.decal(P,.12,.09,null,[R(-3,3),.003,R(-1.4,2.8)]).rotation.set(-PI/2,0,R(0,6));
  for(let i=0;i<30;i++){const l=LIB.sph(P,.03,PK([0xe8833a,0xd8322a,0xf2c230,0xb5713d]),[R(-3,3),.008,R(-1.5,3)],null,.006,[1,.2,.7]);}
  // upper frame: string lights, bunting, hanging basket, tree canopy, awning over the newsstand
  LIB.stringLights(P,[-1.3,3.0,-1.25],[2.9,2.9,-1.0],{sag:.45});LIB.bunting(P,[-6.2,3.6,-8.4],[6.2,3.6,-8.4],{sag:.5});LIB.bunting(P,[-2.1,3.3,-8.4],[-1.3,3.4,-1.25],{sag:.4});LIB.hangingPlant(P,-1.05,2.9,-1.25,{l:.3});
  LIB.streetTree(P,1.35,-1.9,{ts:1.05});LIB.awning(P,-2.2,2.3,-1.6,1.4,{a:'#2f6fbf',b:'#ffffff',d:.6});LIB.hangingSign(P,.4,3.1,-1.3,{text:'SALE',w:.7,col:0xd8322a,bg:'#d8322a',ink:'#fff'});
  SCN.fg(P,'street');
  return{cam:HERO,fov:50,update:t=>K.update(t)};};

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
  // cubicle partitions right behind the actors, corkboard, binders, beams + hanging plants/sign fill the upper frame
  LIB.partition(P,-.85,-.95,{w:1.6});LIB.partition(P,.85,-1.0,{w:1.6,col:0x9fb27a});LIB.pottedPlant(P,-1.6,-.9,{y:1.27,kind:'fern',ps:.6});LIB.mug(P,.2,-1.0,{y:1.27});LIB.papers(P,1.2,-1.0,{y:1.27,n:3,s:.6});
  LIB.corkboard(P,-1.0,1.9,-4.27,{w:.6,h:.5});LIB.binders(P,2.3,2.3,-4.15,{w:.8});LIB.binders(P,-2.45,2.2,-4.15,{w:.8});
  for(const z of[-.6,-2.0,-3.4])LIB.beam(P,2.98,z,6,{col:0xd9dde3,h:.18,d:.14});LIB.pipe(P,[-3,2.75,-3.9],[3,2.75,-3.9],{r:.07});
  LIB.hangingPlant(P,-1.1,3.2,-1.6,{l:.5});LIB.hangingPlant(P,1.3,3.2,-2.4,{l:.55});LIB.hangingSign(P,.2,3.2,-2.6,{text:'TEAM BLUE',w:1.0,col:0x2f6fbf,bg:'#2f6fbf',ink:'#fff',l:.45});
  SCN.fg(P,'indoor');
  return{cam:HERO,fov:50};};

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
  // upper frame: beams, string lights, hanging signs and pennants
  for(const z of[-1.0,-2.9])LIB.beam(P,3.0,z,6,{col:0xb5553a});LIB.stringLights(P,[-2.9,2.95,-1.2],[2.9,2.95,-1.2],{sag:.4});LIB.stringLights(P,[-2.9,2.95,-3.4],[2.9,2.95,-3.4],{sag:.35,cols:[0xff8a7a,0xfff1a0]});
  LIB.hangingSign(P,-.9,2.9,-1.0,{text:'PIE',w:.6,col:0xd8322a,bg:'#d8322a',ink:'#fff',l:.35});LIB.hangingSign(P,1.0,2.9,-1.0,{text:'OPEN 24H',w:.9,col:0x2aa1a8,bg:'#2aa1a8',ink:'#fff',l:.35});
  LIB.bunting(P,[-2.9,2.7,-4.1],[2.9,2.7,-4.1],{sag:.25});for(let i=0;i<4;i++)LIB.poster(P,-2.65+i*.42,2.1-(i%2)*.15,-4.25,{w:.28});
  SCN.fg(P,'indoor');
  return{cam:HERO,fov:50};};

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
  LIB.umbrella(P,-2.0,-1.6,{a:'#ff5d73',b:'#fff6e6'});LIB.towel(P,-1.3,-1.6,{ry:.3});LIB.deckChair(P,-.6,-2.2,{ry:.35,a:'#2f6fbf'});LIB.deckChair(P,-2.3,-1.9,{ry:-.2,a:'#f2c230'});
  LIB.umbrella(P,2.3,-1.9,{a:'#2aa1a8',b:'#ffd24a',tilt:-.15});LIB.deckChair(P,1.3,-2.5,{ry:-.3,a:'#e53935'});LIB.towel(P,2.3,-2.3,{ry:-.5,a:'#ff9ec4',b:'#ffffff'});LIB.cooler(P,1.35,-1.3,{ry:.3});LIB.beachBall(P,.05,-1.25,{});
  LIB.sandCastle(P,-1.25,-1.15,{cs:.7,ry:.3});LIB.bucket(P,-1.15,-.4,{col:0xf2c230});LIB.lifebuoy(P,-1.0,-.9,{});LIB.cooler(P,2.6,-1.6,{col:0xe53935,ry:-.4});
  // beach scatter: shells, starfish, dune grass, pebbles, footprints
  for(let i=0;i<40;i++){const x=R(-3.5,3.5),z=R(-4.2,3);if(Math.abs(x)<1.5&&z>-.5&&z<1.2)continue;PK([LIB.shell,LIB.shell,LIB.conch,LIB.starfish])(P,x,z,{});}
  for(const[x,z,n]of[[-3,-1.2,2],[3.2,-.8,2],[-2.4,.2,1],[2.6,.4,1],[-5,-2.5,2],[5,-2,2],[-3.8,-3.6,1],[4.3,-3.2,1]])LIB.dune(P,x,z,{n,s:1.3});
  LIB.rubble(P,0,-1,50,3.5,.4,[0xd9c7a6,0xb8a88a,0xf3efe4,0xc79a5c]);
  for(let i=0;i<14;i++){const f=add(P,new THREE.CircleGeometry(.05,10),new THREE.MeshBasicMaterial({color:0xb8925a,transparent:true,opacity:.5,depthWrite:false}),[.9+i*.18+(i%2)*.1,.014,-1.0-i*.35]);f.rotation.x=-PI/2;f.scale.set(.7,1.3,1);}
  // tiki bar right behind the actors, net, kites and bunting for the upper frame
  LIB.tikiBar(P,.25,-2.75,{});LIB.palm(P,-1.6,-3.6,{h:3.4,bend:.5,ry:.3});LIB.beachHut(P,3.2,-4.6,{ry:-.5,col:0xff5d73,st:'#ff5d73',roof:0x2aa1a8});LIB.bush(P,-2.4,-2.2,{bs:1.2,flowers:1,col:0x4f9a3a});LIB.bush(P,2.6,-2.0,{bs:1.1});
  LIB.bunting(P,[-2.7,3.4,-2.6],[3.6,3.4,-2.4],{sag:.5});for(const[x,y,z,c]of[[-2,5.5,-12,0xe53935],[3,6.5,-16,0xf2c230]]){const k=G(P,[x,y,z]);const kt=add(k,new THREE.OctahedronGeometry(.6,0),LIB.mat(c),[0,0,0]);kt.scale.set(1,1.3,.08);LIB.rod(k,[0,-.8,0],[-1.5,-y+.2,6],.008,0xffffff,0);}
  SCN.fg(P,'beach');
  return{cam:HERO,fov:50,update:t=>{K.update(t);seaT.offset.set(t*.01,t*.004);foam.position.z=-6.2+.12*Math.sin(t*1.2);gulls.children.forEach((g,i)=>{g.children.slice(-2).forEach((w,j)=>w.rotation.x=(j?1:-1)*(.4+.5*Math.sin(t*6+i)));});}};};

// ---------------- low foreground strip: dense ground clutter (nothing over 0.35 tall) from just behind the actors to the camera
SCN.fg=(P,kind='grass',o={})=>{const g=G(P),x0=o.x||2.6,z0=o.z0??-1.8,z1=o.z1??2.2,n=o.n||1;const rz=()=>z0+(z1-z0)*Math.pow(rnd(),.8),rx=()=>R(-x0,x0);
  const leaves=(cols,k)=>{for(let i=0;i<k;i++){const l=LIB.sph(g,R(.025,.045),PK(cols),[rx(),.008,rz()],null,.005,[1,.18,.6]);l.rotation.y=R(0,6);}};
  if(kind==='grass'){LIB.tufts(g,0,(z0+z1)/2,2*x0,z1-z0,Math.round(90*n),.42);LIB.poppies(g,0,(z0+z1)/2,2*x0,z1-z0,Math.round(30*n),.5);LIB.rubble(g,0,(z0+z1)/2,Math.round(40*n),x0,.45,[0xb8aa94,0x9a948a,0xd9cfbd]);
    for(let i=0;i<60*n;i++){const f=LIB.sph(g,R(.02,.035),PK([0xffffff,0xffe45c,0xff9ec4,0xc9b6ff]),[rx(),R(.06,.16),rz()],null,.005);}leaves([0x8fbf4f,0xc9a35e,0x7a9a3a],30*n);}
  else if(kind==='street'){LIB.rubble(g,0,(z0+z1)/2,Math.round(70*n),x0,.4,[0xb8b2a6,0xcfc9bd,0x9a948a,0x7a756c]);LIB.tufts(g,0,(z0+z1)/2,2*x0,z1-z0,Math.round(24*n),.28);leaves([0xe8833a,0xd8322a,0xf2c230,0xb5713d],50*n);
    for(let i=0;i<10*n;i++)LIB.papers(g,rx(),rz(),{n:1,ry:R(0,6),s:R(.5,.9)});for(let i=0;i<6*n;i++)LIB.soda(g,rx(),rz(),{lying:1,ry:R(0,6)});for(let i=0;i<20*n;i++)LIB.sph(g,.015,PK([0xd9b54a,0xd8322a,0xffffff,0x2f6fbf]),[rx(),.006,rz()],null,.004,[1,.3,1]);
    for(let i=0;i<8;i++){const pd=add(g,new THREE.CircleGeometry(R(.15,.35),18),new THREE.MeshBasicMaterial({color:0x8fa6c0,transparent:true,opacity:.35,depthWrite:false}),[rx(),.004,rz()]);pd.rotation.x=-PI/2;pd.scale.y=R(.5,.9);}}
  else if(kind==='indoor'){for(let i=0;i<22*n;i++){const p=LIB.box(g,R(.15,.22),.004,R(.2,.29),PK([0xfbfaf5,0xfff6c9,0xe9f2ff,0xffffff]),[rx(),.004+i*.0004,rz()],PK([LIB.T.news,null,LIB.T.label]),.003);p.rotation.y=R(0,6);}
    for(let i=0;i<14*n;i++){const r=LIB.rod(g,[0,0,0],[R(.08,.15),0,0],.006,PK([0xd8322a,0x2f6fbf,0x222222,0xf2c230]),.003);r.position.set(rx(),.008,rz());r.rotation.y=R(0,6);}
    for(let i=0;i<40*n;i++)LIB.sph(g,R(.008,.018),PK([0xc98a4e,0xf2c230,0xd8322a,0x8a8f96,0xffffff]),[rx(),.006,rz()],null,0,[1,.5,1]);for(let i=0;i<8*n;i++){const c=LIB.sph(g,R(.04,.07),0xfbfaf5,[rx(),.03,rz()],null,.006);c.scale.set(1,.7,.9);}
    for(let i=0;i<4*n;i++){const k=add(g,new THREE.PlaneGeometry(.08,.08),LIB.mat(PK([0xfff17a,0xff9ec4,0x9ef0ff])),[rx(),.005,rz()]);k.rotation.set(-PI/2,0,R(0,6));}for(let i=0;i<3*n;i++)LIB.soda(g,rx(),rz(),{lying:1,ry:R(0,6)});}
  else if(kind==='beach'){for(let i=0;i<50*n;i++)PK([LIB.shell,LIB.shell,LIB.shell,LIB.conch,LIB.starfish])(g,rx(),rz(),{ss:R(.7,1.2)});LIB.rubble(g,0,(z0+z1)/2,Math.round(60*n),x0,.4,[0xd9c7a6,0xb8a88a,0xf3efe4,0xc79a5c,0x8a857a]);
    for(let i=0;i<14*n;i++)LIB.dune(g,rx(),rz(),{s:R(.35,.5),n:1});for(let i=0;i<6*n;i++){const sw=[];const a=[rx(),rz()];for(let k=0;k<6;k++)sw.push(new THREE.Vector3(a[0]+k*.05,.01,a[1]+Math.sin(k)*.05));add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sw),10,.012,4),LIB.mat(0x3f7a3a));}
    for(let i=0;i<3*n;i++)LIB.crab(g,rx(),rz(),{s:.8});leaves([0xc79a5c,0xb8925a],30*n);}
  // keep the characters' silhouettes clean: only flat bits (<6 cm) inside the acting zone
  const bb=new THREE.Box3();for(const c of[...g.children]){const p=c.position;if(p.x>-.75&&p.x<.95&&p.z>-.8&&p.z<.7&&bb.setFromObject(c).max.y>.06)g.remove(c);}
  return g;};
// ---------------- MUSEUM: gallery with salon-hung paintings, velvet ropes, plinths, benches, guard desk
SCN.museum=P=>{const marble=ctex(256,256,(x,w,h)=>{x.fillStyle='#f4f1ea';x.fillRect(0,0,w,h);for(let r=0;r<2;r++)for(let q=0;q<2;q++){x.fillStyle=(r+q)%2?'#e6dfd2':'#f8f5ee';x.fillRect(q*128+2,r*128+2,124,124);}x.strokeStyle='rgba(140,130,120,.35)';x.lineWidth=1.5;for(let i=0;i<10;i++){let a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);for(let j=0;j<6;j++){a+=R(-25,25);b+=R(-25,25);x.lineTo(a,b);}x.stroke();}});
  LIB.paintOver(marble,1);room(P,{w:6.4,h:2.95,back:-3.9,floor:marble,floorCol:0xe6d8c0,fs:1.4,wallCol:0xffffff,wallMap:LIB.damask('#5c2f3a','#6f3b47'),baseCol:0x2a2c33,ceilCol:0xd8cfbd});
  // back wall: salon hang from 0.8 to 2.9
  const PT=[[0,1.75,1.1,1.35],[-1.25,1.35,.55,.7],[-1.25,2.35,.55,.42],[1.3,1.25,.6,.5],[1.3,2.15,.5,.65],[-2.3,1.7,.6,.8],[2.35,1.75,.55,.7],[-.6,2.75,.4,.3],[.65,2.75,.4,.3]];LIB.wainscot(P,-3.2,3.2,-3.88,{h:.95,col:0x5a3a24});
  for(const[x,y,w,h]of PT)LIB.painting(P,x,y,-3.88,{w,h,fw:w>.8?.1:.06,light:w>.5,label:w>.5,frame:PK([0xd9a83a,0xd9a83a,0x2a2c33,0x8a5a2b])});
  LIB.column(P,-2.85,-3.6,{h:2.95});LIB.column(P,2.85,-3.6,{h:2.95});LIB.box(P,6.4,.25,.25,0xe9e6df,[0,2.82,-3.8],LIB.T.grime);
  // midground: plinths, ropes, bench, guard
  LIB.plinth(P,-1.15,-2.5,{kind:'bust'});LIB.plinth(P,1.2,-2.7,{kind:'vase',vc:0x2f6fbf});LIB.plinth(P,.05,-3.1,{kind:'abstract',h:.75});LIB.plinth(P,-2.2,-2.0,{kind:'gem',h:1.0});LIB.plinth(P,2.25,-2.0,{kind:'vase',vc:0xd8322a,h:1.05});
  LIB.velvetRope(P,[-1.9,-1.5],[-.6,-1.6]);LIB.velvetRope(P,[-.6,-1.6],[.7,-1.6]);LIB.velvetRope(P,[.7,-1.6],[1.95,-1.5]);LIB.museumBench(P,.1,-1.15,{w:1.6});
  LIB.guardDesk(P,2.3,-.9,{ry:-.9});LIB.plantTall(P,-2.6,-.9,{pot:0x2a2c33});LIB.pottedPlant(P,2.75,-3.3,{kind:'tall',pot:0x2a2c33,ps:1.4});
  // upper frame: spotlight tracks, exhibit banners
  for(const z of[-1.0,-2.6]){LIB.box(P,5.8,.05,.06,0x2a2c33,[0,2.88,z],LIB.T.metal,.006);for(let i=0;i<6;i++){const sp=LIB.cyl(P,.04,.07,.16,0x2a2c33,[-2.5+i,2.78,z],null,.006);sp.rotation.x=-.6;LIB.sph(P,.04,LIB.mat(0xfff4c0,null,{emissive:0xffe08a,emissiveIntensity:1}),[-2.5+i,2.7,z+.06],null,0);}}
  for(const[x,t,c]of[[-1.6,'ANCIENT ART','#2f6fbf'],[1.6,'MODERN','#d8322a']]){LIB.rod(P,[x,2.95,-1.2],[x,2.5,-1.2],.004,0x333,0);const b=LIB.decal(P,.5,1.0,LIB.text(128,256,c,[[t.split(' ')[0],90,30,'#fff'],[t.split(' ')[1]||'',140,30,'#ffd24a']]),[x,2.0,-1.2],0);b.material.side=THREE.DoubleSide;LIB.box(P,.56,.03,.03,0xd9a83a,[x,2.5,-1.2],null,.004);}
  SCN.fg(P,'indoor',{n:.5});
  return{cam:HERO,fov:50};};
// ---------------- FARM: barn and silo behind a fence, animal pen, tractor, crops, chickens around the actors
SCN.farm=P=>{const K=KIT.set({ground:'grass',far:'',scatter:{grass:20,flowers:30,rocks:8,bushes:0},pieces:[['barn',-2.4,-8.4],['silo',-5.0,-9.2],['house',4.2,-10,{wall:0xf2e3c2,roof:0x7a4a3a}],['windmill',1.6,-14],
  ]});P.add(K);
  LIB.fence(P,[-4,-1.7],[-.9,-1.7],{});LIB.fence(P,[.9,-1.7],[4,-1.7],{sign:'FRESH EGGS'});LIB.fence(P,[-3.8,-1.7],[-3.8,-4.2],{base:false});LIB.fence(P,[-.6,-1.7],[-.6,-4.2],{base:false});LIB.fence(P,[3.8,-1.7],[3.8,-4.2],{base:false});LIB.fence(P,[-3.8,-4.2],[3.8,-4.2],{base:false});
  for(const[x,z,s2]of[[6,-6.5,1.3],[-6.5,-6.2,1.4],[-7.5,-12,1.6],[7.5,-13,1.5],[-1,-17,1.6],[4.5,-18,1.7],[-4.5,-19,1.8],[9,-20,1.8],[-10,-17,1.7]])LIB.tree(P,x,z,{ts:s2});for(const[x,z]of[[-5,-1.9],[5.2,-2.1],[-3.2,-6.6],[3.3,-7.2]])LIB.bush(P,x,z,{bs:1.3,flowers:1});
  const A=[['cow',-2.2,-2.9,.6,{graze:.7}],['pig',-1.2,-2.4,-.8,{}],['sheep',1.0,-2.8,2.4,{graze:.6}],['sheep',2.3,-3.3,.4,{}],['horse',2.6,-5.6,1.4,{graze:.8}],['goat',-3.0,-5.6,.3,{}]];
  for(const[n,x,z,ry,o]of A){const an=KIT.animal(n);P.add(an.g);KIT.bset(an,x,z,ry,{...o,t:0});}
  for(let i=0;i<4;i++)LIB.cornRow(P,-1.2,-5.0-i*.5,{l:5});LIB.cabbageRow(P,3.0,-5,{l:2.4});LIB.cabbageRow(P,3.0,-5.6,{l:2.4,kind:'pumpkin'});LIB.scarecrow(P,1.7,-3.4,{ry:-.3});
  LIB.tractor(P,4.4,-2.6,{ry:-2.2});LIB.coop(P,-4.6,-2.9,{ry:.5});for(let i=0;i<9;i++){const sd=i%2?1:-1;LIB.chicken(P,sd>0?R(1.1,2.6):R(-2.6,-1.05),R(-1.5,-.3),{});}LIB.wheelbarrow(P,-1.4,-1.15,{ry:.4});
  for(const[x,z]of[[1.6,-1.25],[2.2,-1.35],[1.9,-1.1]])KIT.prop.hay(P).position.set(x,0,z);LIB.crate(P,-2.1,-1.2,{fruit:0xe53935});LIB.crate(P,-2.6,-1.3,{fruit:0xf08a24,ry:.4});LIB.bucket(P,.9,-1.2,{col:0x8a8f96,spade:false});
  {const tr=KIT.prop.trough(P);tr.position.set(-2.0,0,-2.3);}{const mc=KIT.prop.can(P);mc.position.set(-.3,0,-1.3);}{const mc2=KIT.prop.can(P);mc2.position.set(0,0,-1.35);}
  LIB.bunting(P,[-4,1.9,-1.7],[4,1.9,-1.7],{sag:.15,cols:[0xe53935,0xffffff,0x2f6fbf]});LIB.tree(P,-1.6,-3.6,{ts:1.2});LIB.tree(P,2.3,-3.9,{ts:1.35});LIB.tree(P,.4,-6.5,{ts:1.5});for(let i=0;i<5;i++)LIB.seagull(P,R(-2,3),R(4,6),R(-8,-12),{ry:R(0,6)});
  SCN.fg(P,'grass');
  return{cam:HERO,fov:50,update:t=>K.update(t)};};
// ---------------- LAB: benches of glassware, machines, fume hood, chemical shelves, pipes and cables
SCN.lab=P=>{room(P,{w:6,h:2.7,back:-3.9,floor:LIB.T.tile,floorCol:0xaec2cc,fs:.9,wallCol:0xd8ecef,wallMap:LIB.T.tile,holes:[{x:0,w:1.2,y0:1.55,y1:2.6}],view:'trees',baseCol:0x2a2c33});
  LIB.window(P,0,2.075,-3.9,{w:1.2,h:1.05,frame:0xd9dde3});
  LIB.fumeHood(P,-1.9,-3.5,{});LIB.pipe(P,[-1.9,2.6,-3.5],[-1.9,2.7,-3.5],{r:.15});LIB.machine(P,1.45,-3.5,{});LIB.machine(P,2.45,-3.4,{w:.7,h:1.9,col:0xd9c9a6});LIB.labBench(P,-.2,-3.55,{w:1.3});LIB.wallShelf(P,-.2,1.35,-3.78,{w:1.2});LIB.wallShelf(P,-.2,1.0,-3.78,{w:1.2,kind:'cans'});
  LIB.warnSign(P,-.85,2.3,-3.87,{});LIB.warnSign(P,.85,2.3,-3.87,{});LIB.whiteboard(P,1.9,-3.85,{wall:1,w:1.0}).position.y=1.9;LIB.wallClock(P,-2.6,2.5,-3.87,{});
  // midground: two lab benches right behind the actors
  LIB.labBench(P,0,-1.2,{w:2.6,col:0x2aa1a8});LIB.labBench(P,.3,-2.4,{w:2.4,col:0xd9dde3});LIB.monitor(P,.9,-1.35,{y:.9,w:.45,v:1});LIB.monitor(P,-.9,-2.55,{y:.9,w:.5,v:0});LIB.stool(P,-1.6,-.7,{col:0x2a2c33});LIB.stool(P,1.6,-.75,{col:0x2a2c33});
  LIB.officeChair(P,1.6,-1.9,{ry:2.4,col:0xf3efe4});LIB.binSmall(P,-1.8,-1.8,{col:0xf2c230});LIB.cardboard(P,2.5,-1.4,{w:.5,h:.4,flap:1,ry:.3});LIB.plantTall(P,-2.6,-1.5,{});
  // ceiling: pipes, lights, hanging cables
  for(const[z,c]of[[-1.0,0xb8c0c9],[-1.5,0xd8322a],[-3.0,0x2f6fbf]])LIB.pipe(P,[-3,2.52,z],[3,2.52,z],{r:.06,col:c});for(const z of[-.6,-2.2])for(const x of[-1.4,1.4])LIB.ceilingLight(P,x,2.7,z,{w:1.0});
  for(let i=0;i<4;i++){const x=[-1.45,-1.05,1.15,1.5][i],pts=[];for(let k=0;k<=10;k++){const u=k/10;pts.push(new THREE.Vector3(x+u*.2,Math.max(.015,.9*(1-u)*(1-u)-.02+.05*Math.sin(u*PI)),-.85+u*.25-(1-u)*0));}add(P,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,.014,6),LIB.mat(PK([0x2a2c33,0xd8322a,0xf2c230,0x2f6fbf])));}
  LIB.wainscot(P,-3,3,-3.88,{h:.9,col:0x2aa1a8});LIB.labPoster(P,-1.0,1.85,-3.87,{v:0,w:.45});LIB.labPoster(P,1.0,1.85,-3.87,{v:1,w:.4});LIB.labPoster(P,-2.65,1.6,-3.87,{v:2,w:.38});
  for(const[x,c]of[[-2.7,0x2f8f5a],[-2.48,0x2f6fbf],[-2.6,0xd8322a]])LIB.gasTank(P,x,-3.3+(c===0xd8322a?.25:0),{col:c});LIB.tank(P,2.55,-2.2,{col:0x7ee081,h:1.3});LIB.centrifuge(P,-.6,-1.3,{y:.9});LIB.centrifuge(P,.7,-2.5,{y:.9});{const ct=G(P,[0,2.45,-2.2]);LIB.box(ct,5.6,.03,.3,0x9aa4ae,[0,0,0],LIB.T.metal,.006);for(const s2 of[-1,1])LIB.box(ct,5.6,.08,.02,0x9aa4ae,[0,.04,s2*.15],null,.004);for(let i=0;i<5;i++)LIB.rod(ct,[-2.8,.04,-.1+i*.05],[2.8,.04,-.1+i*.05],.014,PK([0xd8322a,0x2f6fbf,0xf2c230,0x2a2c33,0x43a047]),.004);for(const x of[-2.2,0,2.2])LIB.rod(ct,[x,0,0],[x,.25,0],.008,0x5a5f66,0);}
  LIB.hangingSign(P,-.3,2.7,-1.8,{text:'LAB 7',w:.7,col:0x2a2c33,bg:'#2a2c33',ink:'#7ee081',l:.25});
  for(let i=0;i<5;i++)LIB.cable(P,[R(-2.5,2.5),R(-3.4,-1.6)],[R(-2.5,2.5),R(-1.6,-.4)]);
  SCN.fg(P,'indoor',{n:.6});
  return{cam:HERO,fov:50};};

// ---------------- NIGHT: wet city street, neon, lit windows, glowing lamps, puddles, stars and moon (use env 'dusk')
SCN.night=P=>{const K=KIT.set({ground:'cobble',far:'',scatter:{grass:0,flowers:0,rocks:0,bushes:0}});P.add(K);K.position.y=-.16;K.traverse(o=>{if(o.isSprite)o.visible=false;});
  LIB.skyDome(P,{});
  add(P,new THREE.BoxGeometry(40,.3,6),LIB.mat(0x8a8fa0,rep(LIB.T.slab,20,3)),[0,-.15,1.4]).castShadow=false;LIB.box(P,40,.16,.24,0x9a9fb0,[0,-.08,-1.66],LIB.T.grime,.012).castShadow=false;
  plane(P,40,6,LIB.mat(0x5a6070,rep(LIB.T.asph,8,1.2)),[0,-.14,-4.75]);for(let i=-10;i<10;i++)plane(P,1.1,.12,LIB.mat(0xd9b54a),[i*2.2+.5,-.135,-4.75]);LIB.box(P,40,.16,.24,0x9a9fb0,[0,-.08,-7.86],LIB.T.grime,.012).castShadow=false;
  add(P,new THREE.BoxGeometry(40,.3,3),LIB.mat(0x8a8fa0,rep(LIB.T.slab,20,1.5)),[0,-.15,-9.5]).castShadow=false;
  const F=[[-8.3,{w:4,fl:3,col:0x5a4658,brick:1,shop:{sign:'NOODLES',a:'#d8322a',b:'#2a2c33',signBg:'#1c1d24',ink:'#ff6b8b'},lit:.7}],[-4.2,{w:4.2,fl:3,col:0x3a4a6a,shop:{sign:'ARCADE',a:'#7a3fa0',b:'#2a2c33',signBg:'#1c1d24',ink:'#4fd8ff'},lit:.6,fireEscape:0}],
    [0,{w:3.8,fl:4,col:0x5a3a4a,shop:{sign:'DINER',a:'#2aa1a8',b:'#fff6e6',signBg:'#1c1d24',ink:'#ffd24a'},lit:.7,ac:1}],[4,{w:4.2,fl:3,col:0x34405a,brick:1,shop:{sign:'BAR',a:'#d8322a',b:'#fff6e6',signBg:'#1c1d24',ink:'#ff4fd8'},lit:.6}],[8.2,{w:4.2,fl:3,col:0x4a3a6a,shop:{sign:'HOTEL',a:'#f2c230',b:'#2a2c33',signBg:'#1c1d24',ink:'#ffd24a'},lit:.8}]];
  for(const[x,o]of F)LIB.facade(P,x,-10.95,o);for(const[x,z,fl,c]of[[-6,-17,6,0x4a5070],[-1.5,-19,8,0x3a4060],[3.5,-17.5,6,0x504a6a],[8,-19,7,0x3a4a6a],[-10.5,-18,5,0x4a4a6a]])LIB.facade(P,x,z,{w:4.4,fl,col:c,shop:false,lit:.55,roof:rnd()<.5});
  LIB.neon(P,-.2,3.3,-10.5,{text:'OPEN 24/7',col:'#ff4fd8',w:1.8,h:.55});LIB.neon(P,-4.6,3.0,-10.5,{text:'GAMES',col:'#4fd8ff',w:1.4,h:.5});LIB.neon(P,4.2,2.9,-10.5,{text:'BAR',col:'#ff6b3a',w:1.0,h:.5});LIB.neon(P,-8.2,3.2,-10.5,{text:'RAMEN',col:'#7ee081',w:1.4,h:.5});LIB.neon(P,8.3,4.2,-10.5,{text:'HOTEL',col:'#ffd24a',w:1.6,h:.5});
  LIB.neon(P,-1.9,2.5,-1.6,{text:'PIZZA',col:'#ff6b3a',w:1.0,h:.38,ry:.25});LIB.neon(P,2.3,2.4,-1.8,{text:'★ CAFE ★',col:'#4fd8ff',w:1.2,h:.38,ry:-.25});
  for(const x of[-6.2,-2.1,2.1,6.2]){LIB.lampPost(P,x,-8.4,{arm:false});LIB.lampLight(P,x,3.8,-8.4,{i:4,d:6});}LIB.trafficLight(P,1.6,-8.2,{on:0});
  LIB.lampPost(P,-1.35,-1.3,{});LIB.lampLight(P,-1.35,3.75,-1.3,{i:9,d:9,gs:2.2});LIB.lampPost(P,1.6,-1.4,{});LIB.lampLight(P,1.6,3.75,-1.4,{i:7,d:8,gs:2.2});
  LIB.car(P,-2.6,-3.0,{y:-.14,col:0xd8322a});LIB.car(P,3.6,-6.1,{y:-.14,col:0x2f6fbf,ry:PI});LIB.car(P,-7.5,-6.2,{y:-.14,col:0xf2c230,ry:PI});for(const[x,z]of[[-1.6,-2.6],[-1.6,-3.4]])LIB.lampLight(P,x,.55,z,{col:0xfff4c0,i:1.5,d:3,gs:.6});
  LIB.bench(P,.2,-1.2,{w:1.4});LIB.trashCan(P,-1.1,-1.25,{});LIB.trashBag(P,-1.55,-.6,{});LIB.hydrant(P,1.25,-1.0,{});LIB.newsStand(P,-2.3,-1.0,{ry:.3});LIB.bicycle(P,2.3,-1.4,{ry:.5});
  LIB.stringLights(P,[-1.35,3.1,-1.3],[1.6,3.1,-1.4],{sag:.5,cols:[0xffd27a,0xff8a7a,0x9ef0ff]});LIB.stringLights(P,[-6.2,4,-8.4],[6.2,4,-8.4],{sag:.8});
  for(const[x,z,w,d]of[[-.9,-.95,1.0,.5],[1.4,-.6,.9,.45],[-2.0,.3,1.3,.6],[2.1,.6,1.2,.6],[.2,1.3,1.4,.5],[-.3,-3.2,2.2,1],[2.2,-4.5,1.8,.8],[-3,-5.8,2,.8]])LIB.puddle(P,x,z,{w,d,y:z<-1.6?-.13:0});
  SCN.fg(P,'street',{n:.7});
  const amb=new THREE.HemisphereLight(0x4a5ab8,0x1a1830,.35);P.add(amb);const key=new THREE.PointLight(0xffb36a,5,6,1.5);key.position.set(.3,2.4,1.6);P.add(key);
  // night grade: dim the template's day rim/fill lights while this set is shown (scenetest restores them)
  return{cam:HERO,fov:50,env:'dusk',tint:0xffd0a0,night:1,update:t=>{K.update(t);hemi.intensity=.18;sun.intensity=.15;rim.intensity=.5;rim.color.set(0x8fa8ff);fill.intensity=.15;}};};
// ---------------- CLASSROOM
SCN.classroom=P=>{room(P,{w:6.4,h:2.9,back:-3.9,floor:LIB.T.floor,floorCol:0xd9a870,fs:2,wallCol:0xf6e7b8,holes:[{x:-2.3,w:1.0,y0:1.0,y1:2.4},{x:2.35,w:1.0,y0:1.0,y1:2.4}],view:'trees'});
  LIB.wainscot(P,-3.2,3.2,-3.88,{h:.85,col:0x4f8a6a});for(const x of[-2.3,2.35])LIB.window(P,x,1.7,-3.9,{w:1.0,h:1.4,frame:0xf3efe4,curtain:0xf2c230,streak:false});
  LIB.chalkboard(P,0,1.65,-3.86,{w:2.5,h:1.1});for(let i=0;i<10;i++){const c=LIB.decal(P,.22,.26,LIB.text(64,80,PK(['#ff8a7a','#ffd36b','#9ef0a0','#9ecbff','#d6a8ff']),[[String.fromCharCode(65+i),48,60,'#2a2c33']]),[-1.1+i*.245,2.5,-3.85]);c.rotation.z=R(-.05,.05);}
  LIB.wallClock(P,-1.6,2.55,-3.86,{r:.17});LIB.poster(P,1.55,2.55,-3.86,{w:.3});LIB.poster(P,-2.9,2.6,-3.86,{w:.26});LIB.poster(P,2.95,2.6,-3.86,{w:.26});
  LIB.cubbies(P,-2.3,-3.6,{w:1.4});LIB.cubbies(P,2.3,-3.6,{w:1.4,top:false});LIB.globe(P,2.6,-3.6,{y:.9});LIB.bookshelf(P,1.75,-3.7,{w:.6,h:1.2,n:3});
  // teacher desk + student desks (rows behind the actors)
  LIB.desk(P,-1.3,-2.7,{w:1.3,lamp:false,col:0x9a6a3c});LIB.globe(P,-1.8,-2.75,{y:.76});LIB.sph(P,.05,0xd8322a,[-.75,.81,-2.55],null,.008);LIB.officeChair(P,-1.3,-3.3,{ry:0,col:0x2a2c33});
  for(const[x,z]of[[-1.55,-1.55],[-.35,-1.6],[.85,-1.55],[2.05,-1.6],[.25,-2.65],[1.45,-2.7],[2.65,-2.6]])LIB.schoolDesk(P,x,z,{ry:PI});
  LIB.backpack(P,-1.3,-.95,{ry:.4});LIB.backpack(P,1.4,-1.0,{ry:-.6,lean:-.2});LIB.binSmall(P,2.7,-1.3,{col:0x2f6fbf});LIB.plantTall(P,-2.8,-1.2,{});
  LIB.bunting(P,[-3.1,2.75,-1.5],[3.1,2.75,-1.5],{sag:.3});for(const x of[-1.5,1.5])LIB.ceilingLight(P,x,2.9,-1.8,{w:1.0});for(const[x,z,c,r]of[[-1.0,-1.2,0xf2c230,.12],[-.5,-1.4,0x4fa3e8,.09],[.2,-1.1,0xe8833a,.1],[1.2,-1.3,0x9ef0a0,.08],[-1.5,-2.0,0xff9ec4,.11]]){LIB.rod(P,[x,2.9,z],[x,2.45,z],.003,0x333,0);LIB.sph(P,r,c,[x,2.4-r,z],LIB.T.grime,.008);}
  {const fan=G(P,[0,2.9,-2.6]);LIB.rod(fan,[0,0,0],[0,-.3,0],.02,0xd9dde3);LIB.cyl(fan,.09,.09,.1,0xd9dde3,[0,-.33,0]);for(let i=0;i<4;i++){const b=LIB.box(fan,.7,.015,.13,0x9a6a3c,[Math.cos(i*PI/2)*.4,-.33,Math.sin(i*PI/2)*.4],LIB.T.grain,.006);b.rotation.y=-i*PI/2;}}
  LIB.hangingSign(P,.8,2.9,-2.2,{text:'CLASS 4B',w:.8,col:0xd8322a,bg:'#d8322a',ink:'#fff',l:.3});
  for(let i=0;i<5;i++){const a=LIB.decal(P,.22,.28,null,[-2.9+i*.1,1.5+(i%2)*.32,-3.85]);a.position.set(-3.1+.05,1.1+i*.3,-1.8+i*.35);a.rotation.y=PI/2;a.material=LIB.mat(PK([0xfff17a,0xff9ec4,0x9ef0ff,0xffffff]),LIB.T.board);}
  SCN.fg(P,'indoor');
  return{cam:HERO,fov:50};};
// ---------------- HOSPITAL ward
SCN.hospital=P=>{room(P,{w:6.4,h:2.85,back:-3.9,floor:LIB.T.tile,floorCol:0xb8d8d0,fs:.8,wallCol:0xe6f2ee,holes:[{x:0,w:1.3,y0:1.1,y1:2.3}],view:'city'});
  LIB.window(P,0,1.7,-3.9,{w:1.3,h:1.2,frame:0xf3efe4,curtain:0x9ed8d0,streak:false});LIB.wainscot(P,-3.2,3.2,-3.88,{h:.9,col:0x6fb8b0});LIB.box(P,6.4,.06,.08,0xd9dde3,[0,.95,-3.84],LIB.T.metal,.006);
  LIB.bed(P,-1.9,-2.7,{});LIB.bed(P,1.9,-2.7,{blanket:0xf2c230,head:0x2f6fbf});LIB.curtain(P,-.7,-2.7,{w:.1});{const c1=LIB.curtain(P,-.75,-2.6,{w:1.8,top:2.6});c1.rotation.y=PI/2;const c2=LIB.curtain(P,.8,-2.7,{w:1.8,top:2.6,col:0xf2d8a8});c2.rotation.y=PI/2;}
  LIB.vitalMonitor(P,-2.75,-3.4,{});LIB.ivStand(P,-1.1,-3.3,{});LIB.vitalMonitor(P,2.75,-3.4,{});LIB.ivStand(P,1.1,-3.3,{});LIB.medCart(P,.0,-2.9,{});LIB.wheelchair(P,-1.55,-1.2,{ry:.6});LIB.binSmall(P,1.3,-1.2,{col:0xf2c230});
  {const sk=G(P,[2.75,0,-1.4]);sk.rotation.y=-PI/2;LIB.box(sk,.6,.85,.45,0xe6e8eb,[0,.425,0],LIB.T.metal);LIB.box(sk,.5,.08,.36,0xd9dde3,[0,.88,0],LIB.T.metal);LIB.rod(sk,[0,.9,-.15],[0,1.1,-.1],.015,0xd9dde3);LIB.box(sk,.14,.24,.08,0xffffff,[.2,1.3,-.2]);LIB.decal(sk,.12,.1,LIB.T.label,[.2,1.3,-.159]);}
  LIB.wallClock(P,-1.35,2.4,-3.86,{r:.17});{const tv=G(P,[2.2,2.2,-3.7]);LIB.rod(tv,[0,.4,-.15],[0,0,0],.02,0x8a8f96);LIB.box(tv,.7,.42,.05,0x1c1d24,[0,0,.04]);LIB.decal(tv,.64,.36,LIB.T.screen[1],[0,0,.066],0,0);}LIB.corkboard(P,-2.6,1.8,-3.86,{w:.6,h:.45});LIB.rod(P,[-3,2.6,-1.9],[3,2.6,-1.9],.015,0xd9dde3,.005);for(const[x,t,c]of[[1.4,'WARD 3','#2f6fbf'],[-2.3,'QUIET','#2aa1a8']]){LIB.box(P,.7,.26,.03,0xffffff,[x,2.3,-3.86]);LIB.decal(P,.66,.22,LIB.text(256,96,c,[[t,52,62,'#fff']]),[x,2.3,-3.84]);}
  LIB.poster(P,2.6,1.75,-3.86,{w:.36,map:LIB.text(192,256,'#f6f1e4',[['WASH',60,52,'#2f6fbf'],['YOUR',120,52,'#2f6fbf'],['HANDS',180,52,'#d8322a']])});
  {const ex=G(P,[-.2,2.6,-1.6]);LIB.rod(ex,[0,.25,0],[0,.12,0],.006,0x333,0);LIB.box(ex,.5,.2,.06,0x1c1d24,[0,0,0]);LIB.decal(ex,.46,.16,LIB.text(256,80,'#1f9a4a',[['EXIT ➜',44,54,'#ffffff']]),[0,0,.032],0,0);}
  for(const x of[-1.6,1.6])LIB.ceilingLight(P,x,2.85,-1.6,{w:1.0});for(const x of[-1.9,1.9])LIB.ceilingLight(P,x,2.85,-2.9,{w:.8});
  SCN.fg(P,'indoor',{n:.4});
  return{cam:HERO,fov:50};};
// ---------------- TRENCH: muddy trench floor with duckboards, sandbag parapet, revetments, wire and craters beyond
SCN.trench=P=>{const K=KIT.set({ground:'dirt',hills:'rock',far:'',scatter:{grass:0,flowers:0,rocks:0,bushes:0}});P.add(K);
  const mud=LIB.paintOver(ctex(256,256,(x,w,h)=>{x.fillStyle='#6b4a32';x.fillRect(0,0,w,h);speck(x,w,h,40,['#5a3a26','#7a5a3a','#4a3020'],20,60,.3,.6);speck(x,w,h,300,['#3a2618','#8a6a48'],1,4,.3,.6);},[6,6]),1.2);
  plane(P,60,40,LIB.mat(0x8a6e5e,mud),[0,.006,-8]);mud.repeat.set(18,12);
  // trench: tall timber-revetted back wall (z -2.75) with a sandbag parapet, revetted side walls, overhead timber frames and a torn tarp
  LIB.bank(P,0,-2.86,10,2.4);LIB.revetment(P,0,-2.75,{l:7,h:2.4});LIB.bagWall(P,-1.4,-3.0,3.4,3,.03).position.y=2.36;LIB.bagWall(P,1.6,-3.05,3.4,3,-.04).position.y=2.36;{const wr=LIB.wire(P,-4,-3.4,4,-3.5,7);wr.position.y=2.5;}
  for(const[x,ry]of[[-1.95,PI/2],[2.05,-PI/2]]){LIB.revetment(P,x,-.6,{l:4.4,h:2.3,ry});const bk=LIB.bank(P,x+(x<0?-.35:.35),-.6,4.6,2.3,ry);}
  for(const z of[-1.0,-2.45]){for(const x of[-1.85,1.95])LIB.box(P,.16,2.6,.16,0x5a3a22,[x,1.3,z],LIB.T.grain,.012);LIB.box(P,4.0,.2,.2,0x5a3a22,[.05,2.55,z],LIB.T.grain,.014);for(const s2 of[-1,1]){const br=LIB.box(P,.6,.1,.1,0x6b4a2a,[s2*1.6+.05,2.3,z],LIB.T.grain,.008);br.rotation.z=s2*.7;}}
  {const gm=new THREE.PlaneGeometry(2.1,1.6,10,6),a2=gm.attributes.position;for(let i=0;i<a2.count;i++){const u=a2.getX(i),v=a2.getY(i);a2.setZ(i,-.25*Math.cos(u*1.4)*Math.cos(v*1.8)+(u>.7&&v<-.3?-.2:0));}gm.computeVertexNormals();const tp=add(P,gm,LIB.mat(0x8a8a5a,LIB.T.fabric,{side:THREE.DoubleSide}),[-.85,2.62,-1.72]);tp.rotation.x=PI/2;tp.castShadow=false;}
  LIB.rod(P,[-.4,2.45,-1.0],[-.4,2.2,-1.0],.004,0x333,0);LIB.lantern(P,-.4,-1.0,{y:1.95});LIB.rod(P,[1.1,2.45,-2.45],[1.1,2.15,-2.45],.004,0x333,0);LIB.lantern(P,1.1,-2.45,{y:1.85});LIB.lampLight(P,-.4,2.05,-1.0,{i:1.5,d:3,gs:.5});
  LIB.ladder(P,-.9,-2.55,{h:2.7,tilt:.18});LIB.ladder(P,1.3,-2.55,{h:2.7,tilt:.2});
  // shelves and clutter along the walls (outside the actor zone and the extras' lane)
  LIB.box(P,1.4,.04,.3,0x6b4a2a,[-1.2,1.55,-2.6],LIB.T.grain,.008);LIB.helmet(P,-1.6,-2.6,{y:1.57});LIB.helmet(P,-1.25,-2.6,{y:1.57,col:0x4a5a3a});LIB.lantern(P,-.85,-2.6,{y:1.57});LIB.box(P,.25,.18,.2,0x5a5a3a,[-1.95+.6,1.66,-2.62],LIB.T.metal,.006);
  LIB.box(P,1.2,.04,.3,0x6b4a2a,[.35,1.75,-2.6],LIB.T.grain,.008);for(let i=0;i<4;i++)LIB.bottle(P,-.05+i*.22,-2.6,{y:1.77,col:0x3f6a3a});LIB.box(P,.4,.25,.25,0x7a6a3a,[.7,1.9,-2.62],LIB.T.plank,.006);
  {const sg=G(P,[.3,1.15,-2.68]);LIB.box(sg,.7,.35,.03,0x8a6a48,[0,0,0],LIB.T.plank);LIB.decal(sg,.66,.31,LIB.text(256,112,'#8a6a48',[['DUGOUT ➜',62,48,'#2a1a10']]),[0,0,.017]);}
  LIB.crate(P,-1.6,-1.25,{label:'AMMO',col:0x7a6a3a});LIB.crate(P,-1.6,-1.25,{y:.42,s:.8,ry:.3});LIB.crate(P,1.65,-1.2,{label:'RATIONS',col:0x8a7a4a,ry:-.2});LIB.sandbag(P,1.6,.53,-1.2,.2);
  LIB.sandbag(P,-1.5,.1,-.4,.4);LIB.sandbag(P,1.55,.1,-.3,-.3);LIB.sandbag(P,1.6,.27,-.35,0);LIB.bucket(P,1.6,.3,{col:0x6a6f76,spade:false});LIB.helmet(P,-1.55,.4,{});LIB.helmet(P,-1.6,.4,{yy:.0,col:0x4a5a3a}).position.y=.0;
  LIB.duckboard(P,0,.2,{l:4,y:-.085});LIB.duckboard(P,0,-.8,{l:4,y:-.085});LIB.duckboard(P,0,-1.8,{l:4,y:-.085});
  for(const[x,z,w,d]of[[-1.2,-.1,.9,.45],[1.25,.9,.8,.4],[-.9,1.5,1.0,.5],[1.1,-2.1,.9,.4]])LIB.puddle(P,x,z,{w,d,refl:['#9ecbff','#d8e8ff','#8a6a48']});
  for(let i=0;i<24;i++){const fp=add(P,new THREE.CircleGeometry(.06,10),new THREE.MeshBasicMaterial({color:0x2a1a10,transparent:true,opacity:.35,depthWrite:false}),[R(-1.6,1.6),.009,R(-2.4,2)]);fp.rotation.x=-PI/2;fp.rotation.z=R(-.3,.3);fp.scale.set(.6,1.4,1);}
  // beyond the parapet: wire, craters, dead trees, poppies, smoke
  LIB.wire(P,-5,-3.2,5,-3.4,9);LIB.wire(P,-5,-5.5,5,-5.2,9);for(const[x,z,r]of[[-2.2,-4.4,1.3],[2.4,-4.8,1.6],[0,-7,2],[-4.5,-7.5,1.5],[4.8,-8,1.8]])LIB.crater(P,x,z,{r});
  LIB.deadTree(P,-1.6,-4.6,1.6);LIB.deadTree(P,1.2,-5.4,1.8);LIB.deadTree(P,-3.4,-6.2,1.2);LIB.deadTree(P,3.1,-9,1.5);LIB.deadTree(P,-.6,-12,1.3);LIB.deadTree(P,5.5,-5,1.0);LIB.poppies(P,0,-2.6,9,1.4,80,1.0);LIB.poppies(P,0,-6,12,4,90,1.0);LIB.tufts(P,0,-3,10,2,40,1);
  for(const[x,y,z,s]of[[-3,1.5,-9,2.5],[2.5,2.5,-12,3.5],[6,1.8,-10,3],[-.8,4.5,-9,4],[.6,6.5,-10,5],[-1.4,8,-11,6],[1.8,5,-8,3.5]]){const sm=glow(P,0xb8a890,s,[x,y,z],false);sm.material.blending=THREE.NormalBlending;sm.material.opacity=.5;}
  LIB.flag(P,.6,-3.3,LIB.stripeFlag,.9);
  SCN.fg(P,'street',{n:.4,x:1.7});LIB.rubble(P,0,.2,50,2.6,.5,[0x6b4a2a,0x8a6a48,0x4a3a2a]);
  return{cam:HERO,fov:50,update:t=>{K.update(t);LIB.wave(t);}};};
// ---------------- SNOW: mountain village with pines, cabins, drifts, snowman, sled and falling snow
SCN.snow=P=>{const K=KIT.set({ground:'snow',hills:'snow',far:'',scatter:{grass:0,flowers:0,rocks:0,bushes:0}});P.add(K);
  LIB.cabin(P,-2.6,-4.6,{ry:.35});LIB.cabin(P,2.9,-5.2,{ry:-.4,col:0x9a4a32,w:2.6});LIB.cabin(P,.4,-9.5,{w:3.4,col:0x7a4a2a});LIB.cabin(P,-5.5,-9,{w:2.6});LIB.cabin(P,5.6,-10.5,{w:2.8,col:0x8a3a2a});
  for(const[x,z,s]of[[-1.2,-2.6,1.0],[1.4,-2.9,.9],[-4.2,-3.0,1.3],[4.3,-3.2,1.2],[-.8,-6.4,1.3],[2.1,-7.4,1.5],[-3.6,-7.2,1.4],[-7,-6,1.6],[7,-7,1.6],[-2,-13,2],[3,-14,2.2],[-6,-14,2],[8,-15,2.4],[0,-17,2.4],[-9,-16,2.3]])LIB.pine(P,x,z,{ts:s});
  LIB.snowman(P,1.5,-1.4,{ry:-.3});LIB.sled(P,-1.35,-1.2,{ry:.6});LIB.sled(P,2.1,-.8,{ry:-.4,col:0x2f6fbf});for(const[x,z,s]of[[-2.0,-1.6,1.2],[2.6,-2.0,1.0],[-.3,-2.3,.8],[-3,-1,1],[3.2,-.6,.9],[0,-4.4,1.2]])LIB.drift(P,x,z,{ds:s});
  LIB.fence(P,[-3.5,-3.6],[-1.4,-3.3],{base:false});LIB.fence(P,[1.0,-3.6],[3.5,-3.8],{base:false});for(let i=0;i<10;i++)LIB.sph(P,R(.12,.22),0xf4f8ff,[R(-3.5,3.5),.06,-3.55+R(-.1,.1)],LIB.T.plaster,.01,[1.5,.5,1]);
  LIB.lampPost(P,-2.2,-3.0,{arm:false,col:0x2a2c33});LIB.lampPost(P,2.3,-4.0,{arm:false,col:0x2a2c33});LIB.stringLights(P,[-2.2,3.3,-3.0],[2.3,3.3,-4.0],{sag:.5,cols:[0xffd27a,0xff8a7a,0x9ef0a0]});LIB.stringLights(P,[-2.6,2.9,-3.6],[-2.2,3.3,-3.0],{sag:.4,cols:[0xffd27a,0xd8322a]});
  for(let i=0;i<5;i++){const w=LIB.box(P,.3,.08,.2,0x8a5a2b,[-1.9+i*.06,.04+i*.08,-1.95],LIB.T.grain,.006);}
  for(let i=0;i<40;i++){const fp=add(P,new THREE.CircleGeometry(.05,8),new THREE.MeshBasicMaterial({color:0xc8d4e4,transparent:true,opacity:.35,depthWrite:false}),[R(-3,3),.012,R(-3,2)]);fp.rotation.x=-PI/2;fp.scale.set(.7,1.3,1);}
  {const g=G(P);for(let i=0;i<90;i++){const x=R(-2.6,2.6),z=R(-1.8,2.2);if(x>-.75&&x<.95&&z>-.8&&z<.7)continue;LIB.sph(g,R(.05,.12),0xf4f8ff,[x,.0,z],LIB.T.plaster,0,[1.6,.35,1]);}for(let i=0;i<30;i++){const x=R(-2.6,2.6),z=R(-1.8,2.2);LIB.sph(g,R(.015,.03),PK([0x6b4a2a,0x2f6a4a,0x8a8f96]),[x,.02,z],null,.004,[1,.5,1]);}}
  const fall=LIB.snowfall(P,1100,[8,5,6],[0,0,-2.6]);
  return{cam:HERO,fov:50,update:t=>{K.update(t);fall.update(t);}};};
}
