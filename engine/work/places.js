// =================== PLACES (v2): every beat gets its own place. Built at the origin, one shown at a time.
const PL={};const MAPD=await (await fetch('stories/lottery-14.map.json')).json();
function rep(t,a,b){const c=t.clone();c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(a,b);c.needsUpdate=true;return c;}
const TX={
  tiles:ctex(256,256,(x,w,h)=>{for(let r=0;r<4;r++)for(let q=0;q<4;q++){x.fillStyle=(r+q)%2?'#f3ead8':'#c94a3a';x.fillRect(q*64,r*64,64,64);}speck(x,w,h,300,['#00000014','#ffffff22'],1,3,.3,.6);}),
  wood:ctex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=['#b07a45','#a26d3b','#bb8550','#9a6535'][i%4];x.fillRect(0,i*32,w,32);x.fillStyle='rgba(60,35,15,.35)';x.fillRect(0,i*32,w,2);x.fillRect((i*97)%w,i*32,2,32);}speck(x,w,h,200,['rgba(70,40,20,.25)'],1,6,.2,.5);}),
  carpet:ctex(256,256,(x,w,h)=>{x.fillStyle='#8c3b3b';x.fillRect(0,0,w,h);speck(x,w,h,1500,['#7a3030','#a24a48','#6e2a2a'],1,2.5,.4,.8);x.strokeStyle='#e0b45a';x.lineWidth=6;x.strokeRect(14,14,w-28,h-28);}),
  steel:ctex(256,256,(x,w,h)=>{x.fillStyle='#9aa3ad';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){x.fillStyle='rgba(40,50,60,.35)';x.fillRect(0,i*64,w,3);x.fillRect(i*64,0,3,h);}for(let r=0;r<4;r++)for(let q=0;q<4;q++){x.fillStyle='#6d7680';x.beginPath();x.arc(q*64+10,r*64+10,4,0,7);x.fill();}speck(x,w,h,400,['rgba(255,255,255,.15)','rgba(0,0,0,.1)'],1,4,.3,.6);}),
  concrete:ctex(256,256,(x,w,h)=>{x.fillStyle='#8d9196';x.fillRect(0,0,w,h);speck(x,w,h,900,['#7c8085','#a1a5aa','#6f7378'],1,5,.2,.5);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,126,w,3);}),
  paper:(c1,c2)=>ctex(256,256,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);x.fillStyle=c2;for(let i=0;i<8;i++)x.fillRect(i*32+10,0,12,h);speck(x,w,h,200,['rgba(0,0,0,.05)'],2,8,.3,.6);}),
  navy:ctex(256,256,(x,w,h)=>{x.fillStyle='#16224a';x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.fillStyle='rgba(255,230,160,'+(.3+rnd()*.6)+')';x.beginPath();x.arc(rnd()*w,rnd()*h,1.5+rnd()*2.5,0,7);x.fill();}}),
};
const LM=(c,map,r=[1,1])=>new THREE.MeshStandardMaterial({color:c,roughness:.85,map:map?rep(map,...r):null});
function room(o={}){const g=G(scene),{w=12,d=12,h=7,wall=0xffffff,wallMap=TX.paper('#f3d9a4','#ecc98a'),floor=0xffffff,floorMap=TX.wood,fr=[6,6],wr=[4,1.5]}=o;
  const f=add(g,new THREE.PlaneGeometry(w,d),LM(floor,floorMap,fr),[0,0,-4+d/2]);f.rotation.x=-PI/2;f.castShadow=false;
  const wm=LM(wall,wallMap,wr),mk=(geo,p,ry)=>{const m=add(g,geo,wm,p);m.rotation.y=ry;m.castShadow=false;return m;};
  mk(new THREE.PlaneGeometry(w,h),[0,h/2,-4],0);mk(new THREE.PlaneGeometry(d,h),[-w/2,h/2,-4+d/2],PI/2);mk(new THREE.PlaneGeometry(d,h),[w/2,h/2,-4+d/2],-PI/2);mk(new THREE.PlaneGeometry(w,h),[0,h/2,-4+d],PI);const ce=add(g,new THREE.PlaneGeometry(w,d),M(0xf5efe0),[0,h,-4+d/2]);ce.rotation.x=PI/2;ce.castShadow=false;   // closed room: back, sides, front and ceiling
  const bm=M(0x5a3a22);box(g,w,.22,.06,bm,[0,.11,-3.97],0);for(const s of[-1,1]){const b=box(g,.06,.22,d,bm,[s*(w/2-.03),.11,-4+d/2],0);}
  box(g,w,.14,.08,M(0xf5efe0),[0,h-.07,-3.96],0);g.visible=false;return g;}
const win=(P,x,y,z,w=1.3,hh=1.5,ry=0)=>{const g=G(P,[x,y,z]);g.rotation.y=ry;box(g,w+.16,hh+.16,.08,TBM(0xf5efe0),[0,0,0]);const gl=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshBasicMaterial({map:SKY.day,toneMapped:false}));gl.position.z=.05;g.add(gl);box(g,.05,hh,.1,TBM(0xf5efe0),[0,0,.05],0);box(g,w,.05,.1,TBM(0xf5efe0),[0,0,.05],0);return g;};
const shelf=(P,x,z,w,n=3,cols=[0xe53935,0xffd24a,0x43a047,0x1e88e5,0xff7043,0x8e44ad])=>{const g=G(P,[x,0,z]);for(let i=0;i<n;i++){box(g,w,.06,.45,TBM(0x8a5a2b),[0,.7+i*.62,0]);let cx=-w/2+.15;while(cx<w/2-.15){const bw=.14+rnd()*.14,bh=.22+rnd()*.25;box(g,bw,bh,.3,TBM(cols[Math.floor(rnd()*cols.length)]),[cx+bw/2,.73+i*.62+bh/2,0]);cx+=bw+.03;}}box(g,.06,2.2,.45,TBM(0x6b4226),[-w/2,1.1,0]);box(g,.06,2.2,.45,TBM(0x6b4226),[w/2,1.1,0]);return g;};
const lampH=(P,x,y,z,col=0xffe2a0)=>{const g=G(P,[x,y,z]);cyl(g,.015,1.2,TBM(0x222),[0,.6,0],0);const sh=add(g,new THREE.ConeGeometry(.35,.3,20,1,true),TBM(0x2e7d5b),[0,0,0]);sh.material.side=THREE.DoubleSide;glow(g,col,1.6,[0,-.2,0],false);return g;};
function screen(P,w,h,p){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));m.position.set(...p);P.add(m);let last='';
  m.set=(v,top='JACKPOT')=>{const s=top+v;if(s===last)return;last=s;const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#1d1450');g.addColorStop(1,'#0b0a1c');x.fillStyle=g;x.fillRect(0,0,512,256);x.fillStyle='#f2b61c';x.font='900 52px Mont';x.textAlign='center';x.fillText(top,256,72);x.fillStyle='#fff3c4';x.font='900 '+(v.length>9?70:90)+'px Mont';x.fillText(v,256,180);tx.needsUpdate=true;};m.set('$0');return m;}

// ---- lottery shop (inside)
PL.shop=room({wallMap:TX.paper('#f6d98c','#f0cc72'),floorMap:TX.tiles,fr:[8,8]});{const g=PL.shop;
  box(g,4.2,1.05,.8,TBM(RED),[0,.525,-1.6]);box(g,4.35,.08,.95,TBM(0xfff3e0),[0,1.09,-1.6]);box(g,4.2,.12,.82,TBM(GOLD),[0,.86,-1.59]);
  for(let i=0;i<10;i++)ticket(g,.75,[-1.8+i*.4,1.3,-1.75]).rotation.x=-.25;
  box(g,.5,.35,.4,TBM(0x2a2e35),[1.6,1.3,-1.7]);const s2=new THREE.Mesh(new THREE.PlaneGeometry(.38,.22),new THREE.MeshBasicMaterial({color:0x6fe0ff,toneMapped:false}));s2.position.set(1.6,1.35,-1.49);g.add(s2);
  shelf(g,-3.6,-3.7,2.6);shelf(g,3.6,-3.7,2.6);
  const disp=G(g,[0,2.4,-3.93]);box(disp,3.6,1.6,.08,TBM(0x6b4226),[0,0,0]);const cc=[RED,GOLD,0x1e88e5,GRN,0xff7043,0x8e44ad];for(let r=0;r<3;r++)for(let q=0;q<8;q++)box(disp,.36,.42,.04,TBM(cc[(r*3+q)%6]),[-1.5+q*.43,.5-r*.5,.06],0);
  win(g,-5.94,2.2,-.5,1.6,1.6,PI/2);lampH(g,-1.2,3.6,-1.2);lampH(g,1.2,3.6,-1.2);}
// ---- chalkboard room
PL.cls=room({wallMap:TX.paper('#cfe0c4','#c3d6b6'),floorMap:TX.wood});{const g=PL.cls;
  box(g,5.4,2.4,.08,TBM(0x6b4226),[0,2.1,-3.94]);const c=document.createElement('canvas');c.width=1024;c.height=448;const cx=c.getContext('2d'),ct=new THREE.CanvasTexture(c);ct.colorSpace=THREE.SRGBColorSpace;
  const bd=new THREE.Mesh(new THREE.PlaneGeometry(5.1,2.2),new THREE.MeshBasicMaterial({map:ct}));bd.position.set(0,2.1,-3.89);g.add(bd);
  const lines=['6 numbers','1 ... 40','C(40,6) =','3,838,380','cost < prize ?','x3 → profit!'];let lastN=-1;
  g.chalk=f=>{const n=Math.floor(f*60);if(n===lastN)return;lastN=n;cx.fillStyle='#24443a';cx.fillRect(0,0,1024,448);speck(cx,1024,448,300,['rgba(255,255,255,.06)'],4,30,.3,.6);cx.fillStyle='#f4f4ee';cx.font='bold 54px Mont';cx.textAlign='left';
    let left=n;lines.forEach((L,i)=>{const k2=Math.min(L.length,Math.max(0,left));left-=L.length;cx.fillText(L.slice(0,k2),i<3?40:540,90+(i%3)*130);});ct.needsUpdate=true;};g.chalk(0);
  box(g,1.8,.08,.8,TBM(0x8a5a2b),[2.6,.8,-2.2]);for(const x of[-.8,.8])box(g,.08,.8,.7,TBM(0x6b4226),[2.6+x,.4,-2.2]);for(let i=0;i<4;i++)box(g,.5,.08,.36,TBM([RED,0x1e88e5,GOLD,GRN][i]),[2.4,.88+i*.085,-2.2]);
  win(g,5.94,2.2,-1,1.6,1.6,-PI/2);shelf(g,-4.4,-3.7,2,2);}
// ---- kitchen (friends)
PL.kit=room({wallMap:TX.paper('#d9ecf2','#c7e1ea'),floorMap:TX.tiles,fr:[10,10]});{const g=PL.kit;
  box(g,2.6,.1,1.3,TBM(0x9b6a3c),[0,.85,-1.2]);for(const[x,z]of[[-1.15,-.6],[1.15,-.6],[-1.15,-1.8],[1.15,-1.8]])box(g,.1,.85,.1,TBM(0x6b4226),[x,.425,-1.2+z+1.2]);
  for(let i=0;i<5;i++){const b=bundle(g,[-.9+i*.45,.9,-1.25],1);b.rotation.y=(rnd()-.5)*.6;}for(let i=0;i<3;i++)bundle(g,[-.45+i*.45,1.09,-1.25]).rotation.y=rnd();
  for(let i=0;i<5;i++){box(g,1,.9,.6,TBM(0xffffff),[-4.4+i*1.05,.45,-3.65]);box(g,1.0,.06,.62,TBM(0xb07a45),[-4.4+i*1.05,.93,-3.65]);box(g,.9,.7,.4,TBM(0xe8f4f8),[-4.4+i*1.05,2.6,-3.75]);}
  win(g,2.6,2.3,-3.94,1.8,1.3);lampH(g,0,3.7,-1.2);}
// ---- living room with TV
PL.liv=room({wallMap:TX.paper('#efe2c8','#e6d4b2'),floorMap:TX.carpet,fr:[3,3]});{const g=PL.liv;
  box(g,2.8,1.6,.12,TBM(0x1c1c1c),[-.9,2.2,-3.9]);g.tv=screen(g,2.6,1.4,[-.9,2.2,-3.83]);box(g,2.4,.5,.5,TBM(0x6b4226),[-.9,.25,-3.6]);
  box(g,2.6,.5,.9,TBM(0x3f6fb5),[2.4,.45,-1.6]);box(g,2.6,.8,.25,TBM(0x3f6fb5),[2.4,.95,-2.0]);for(const s of[-1,1])box(g,.25,.65,.9,TBM(0x355f9e),[2.4+s*1.3,.55,-1.6]);
  win(g,4.5,2.3,-3.94,1.4,1.4);const pl=G(g,[-3.8,0,-3]);cyl(pl,.25,.5,TBM(0xc96f45),[0,.25,0]);sph(pl,.45,TBM(0x4f9a3a),[0,.9,0]);}
// ---- bank vault
PL.bank=room({wallMap:TX.steel,wall:0xc9d0d8,floorMap:TX.concrete,fr:[4,4],wr:[3,1]});{const g=PL.bank;
  const dr=G(g,[2.6,2.2,-3.7]);dr.rotation.x=PI/2;cyl(dr,1.6,.35,M(0xb7bec6,{metalness:.6,roughness:.35}),[0,0,0]);cyl(dr,1.25,.37,M(0x8f979f,{metalness:.6,roughness:.35}),[0,0,0],0);
  for(let i=0;i<6;i++){const sp=box(dr,.12,.4,1.9,M(GOLD,{metalness:.7,roughness:.3}),[0,-.25,0],0);sp.rotation.y=i*PI/6;}cyl(dr,.25,.5,M(GOLD,{metalness:.7,roughness:.3}),[0,-.25,0],0);
  const gm=M(0xf2b61c,{metalness:.75,roughness:.28,emissive:0x4a3000});for(let r=0;r<5;r++)for(let q=0;q<5-r;q++)box(g,.42,.16,.2,gm,[-3.9+q*.46+r*.23,.08+r*.16,-3.3],1);
  for(let r=0;r<4;r++)for(let q=0;q<4-r;q++)box(g,.42,.16,.2,gm,[-3.6+q*.46+r*.23,.08+r*.16,-2.6],1);
  for(let i=0;i<3;i++){box(g,1.6,.06,.5,M(0x8f979f),[-3.4,1.2+i*.7,-3.7]);for(let j=0;j<3;j++)box(g,.42,.16,.2,gm,[-3.9+j*.48,1.31+i*.7,-3.7],1);}}
// ---- warehouse (inside)
PL.wh=room({w:20,d:14,h:7,wallMap:tex2('plank'),wall:0xd6a36a,floorMap:TX.concrete,fr:[6,4],wr:[6,1.5]});{const g=PL.wh;
  for(let i=0;i<9;i++)box(g,.3,5.5,.3,M(0x7a4a22),[-9+i*2.25,2.75,-3.85]);box(g,20,.3,.3,M(0x7a4a22),[0,5.2,-3.85]);
  for(let i=0;i<8;i++){const c=KIT.prop.crate(g,{s:.6+rnd()*.2});c.position.set(-9+i*.7,0,-3.3+(i%2)*.5);}for(let i=0;i<4;i++){const c=KIT.prop.crate(g,{s:.55});c.position.set(-8.6+i*.75,.7,-3.4);}
  const pp=pile(g,4,.9);pp.position.set(6.8,0,-2.8);pp.show(1);for(let i=0;i<4;i++)lampH(g,-6+i*4,4.6,-1);}
function tex2(n){return KIT.tex[n];}
const WDESK=[];for(let r=0;r<2;r++)for(let i=0;i<5;i++){const d=desk(PL.wh,[-3.6+i*1.8,0,-1.6-r*1.4]);d.rotation.y=PI;WDESK.push(d);}
const PRS=[printer(PL.wh,[4.4,0,-1.2]),printer(PL.wh,[5.6,0,-2.0])];
// ---- TV draw studio
PL.std=room({wallMap:TX.navy,wall:0xffffff,floorMap:TX.concrete,floor:0x3b3f6b,wr:[3,1]});{const g=PL.std;
  cyl(g,2.2,.25,M(0x2b2f5e,{roughness:.3,metalness:.3}),[0,.125,-1.2]);cyl(g,2.25,.06,M(GOLD,{metalness:.6,roughness:.3}),[0,.25,-1.2],0);
  for(const s of[-1,1]){const st=G(g,[s*3.4,0,-2.6]);cyl(st,.05,2.6,TBM(0x222),[0,1.3,0]);const hd=cyl(st,.25,.45,TBM(0x333),[0,2.7,0]);hd.rotation.x=.9;hd.rotation.z=-s*.6;glow(st,0xfff1c0,2.2,[-s*.25,2.6,.25],false);}
  for(let i=0;i<14;i++)glow(g,i%2?0xff5a5a:0xffd24a,.5,[-5+i*.77,4.2,-3.8],false);}
// ---- interrogation room
PL.int=room({wallMap:TX.concrete,wall:0xb8bdc4,floorMap:TX.concrete,floor:0x80858c,wr:[3,1.5]});{const g=PL.int;
  box(g,2.2,.08,1.1,M(0x9aa3ad,{metalness:.5,roughness:.4}),[0,.85,-1.2]);for(const x of[-1,1])for(const z of[-.5,.5])cyl(g,.04,.85,M(0x6d7680),[x,.425,-1.2+z],0);
  box(g,.5,.04,.35,TBM(0xd9b77a),[.4,.91,-1.15]);box(g,2.8,1.3,.06,M(0x1d2733,{roughness:.1,metalness:.4}),[-2.6,2.1,-3.93]);
  const lp=G(g,[0,3.2,-1.2]);cyl(lp,.015,1.4,TBM(0x222),[0,.7,0],0);const sh=add(lp,new THREE.ConeGeometry(.45,.35,20,1,true),TBM(0x33383f),[0,0,0]);sh.material.side=THREE.DoubleSide;glow(lp,0xfff0c0,2.4,[0,-.25,0],false);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(1.6,3,24,1,true),ADD(0xfff3c8,.07));cone.position.set(0,-1.6,0);lp.add(cone);}
// ---- office (investors)
PL.off=room({wallMap:TX.paper('#dfe9f5','#d3e0ef'),floorMap:TX.carpet,floor:0x9fb3d6,fr:[3,3]});{const g=PL.off;
  for(let i=0;i<3;i++)win(g,-3.6+i*3.6,2.3,-3.94,2.4,1.6);box(g,4.6,.1,1.4,TBM(0x6b4226),[0,.85,-2.2]);for(const x of[-2,2])box(g,.12,.85,1.1,TBM(0x4a2f1a),[x,.425,-2.2]);
  for(let i=0;i<4;i++)bundle(g,[-1.5+i*1,.9,-2.2],.9);}

// ---- MAP (land shapes from Natural Earth via world-atlas / us-atlas)
const MK=.25,mx=l=>l*MK,mz=b=>{const c=Math.max(-80,Math.min(80,b));return -MK*(180/Math.PI)*Math.log(Math.tan(Math.PI/4+c*Math.PI/360));};   // Mercator, so places keep their real shape
PL.map=G(scene);PL.map.visible=false;{const g=PL.map;
  const oT=ctex(512,512,(x,w,h)=>{x.fillStyle='#4aa3d8';x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=3;for(let i=0;i<24;i++){const y=rnd()*h,x0=rnd()*w;x.beginPath();x.moveTo(x0,y);x.quadraticCurveTo(x0+20,y-8,x0+40,y);x.stroke();}});
  const oc=add(g,new THREE.PlaneGeometry(420,260),LM(0xffffff,oT,[40,25]),[0,-.02,0]);oc.rotation.x=-PI/2;oc.castShadow=false;
  const grid=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.18});for(let l=-180;l<=180;l+=15){const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(mx(l),.0,mz(-85)),new THREE.Vector3(mx(l),.0,mz(85))]);g.add(new THREE.Line(geo,grid));}
  for(let b=-75;b<=75;b+=15){const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(mx(-180),0,mz(b)),new THREE.Vector3(mx(180),0,mz(b))]);g.add(new THREE.Line(geo,grid));}
  const lineM=new THREE.LineBasicMaterial({color:0x2a4a2a});
  const shapeOf=ring=>{const s=new THREE.Shape();ring.forEach(([a,b],i)=>i?s.lineTo(mx(a),-mz(b)):s.moveTo(mx(a),-mz(b)));return s;};
  const landM=TBM(0x9fd17a),land2=TBM(0xc8e49a);
  const mkLand=(rings,mat,dep,y)=>{const grp=G(g);rings.forEach(r=>{if(r.length<4)return;const geo=new THREE.ExtrudeGeometry(shapeOf(r),{depth:dep,bevelEnabled:false});geo.rotateX(-PI/2);const m=new THREE.Mesh(geo,mat);m.position.y=y;m.castShadow=false;m.receiveShadow=true;grp.add(m);
    const pts=r.map(([a,b])=>new THREE.Vector3(mx(a),y+dep+.003,mz(b)));grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),lineM));});return grp;};
  MAPD.world.forEach((c,i)=>mkLand(c.r,i%3?landM:land2,.06,0));
  const stM=new THREE.LineBasicMaterial({color:0x3d6b3d,transparent:true,opacity:.6});MAPD.states.forEach(rs=>rs.forEach(r=>g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(r.map(([a,b])=>new THREE.Vector3(mx(a),.065,mz(b)))),stM))));
  g.hi={ro:mkLand(MAPD.romania,TBM(RED),.12,.0),au:mkLand(MAPD.australia,TBM(RED),.12,.0),va:mkLand(MAPD.virginia,TBM(RED),.1,.0)};
  g.pin=G(g);sph(g.pin,.16,TBM(RED),[0,.62,0]);const cn=add(g.pin,new THREE.ConeGeometry(.08,.45,14),TBM(RED),[0,.3,0]);cn.rotation.x=PI;sph(g.pin,.05,BM(0xffffff),[-.05,.68,.12],0);
  g.plane=G(g);{const p=g.plane;const fu=cap(p,.07,.4,TBM(0xffffff),[0,0,0]);fu.rotation.z=PI/2;box(p,.12,.015,.7,TBM(0xffffff),[0,0,0]);box(p,.06,.12,.01,TBM(RED),[-.22,.07,0]);box(p,.05,.01,.26,TBM(0xffffff),[-.22,.02,0]);}
  g.trail=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0xffffff}));g.add(g.trail);}
const LL={ro:[25,46],au:[134,-25.5],va:[-78.6,37.6]};
let arcCache={};function arc(a,b){const k2=a+b;if(arcCache[k2])return arcCache[k2];const A=LL[a],B=LL[b];const p0=new THREE.Vector3(mx(A[0]),.2,mz(A[1])),p2=new THREE.Vector3(mx(B[0]),.2,mz(B[1]));const mid=p0.clone().add(p2).multiplyScalar(.5);mid.y=p0.distanceTo(p2)*.22;
  const cu=new THREE.QuadraticBezierCurve3(p0,mid,p2);const geo=new THREE.TubeGeometry(cu,120,.07,6,false);return arcCache[k2]={cu,geo};}
function mapShot(t,a,b,o){ // o: {from,to,hiTo,arc:[a,b]}
  const g=PL.map;for(const k2 in g.hi){g.hi[k2].visible=k2===o.hi;}const u=cl((t-a)/(b-a));
  let fx,fz;const T2=LL[o.hi];if(o.arc){const A=arc(...o.arc);const pr=ez(cl(u/.62));const pt=A.cu.getPoint(pr);g.plane.visible=pr<1;g.plane.position.copy(pt);const tg=A.cu.getTangent(Math.min(pr,.999));g.plane.rotation.set(0,Math.atan2(-tg.z,tg.x),Math.atan2(tg.y,Math.hypot(tg.x,tg.z)));g.plane.scale.setScalar(2.4);
      g.trail.visible=true;g.trail.geometry=A.geo;A.geo.setDrawRange(0,Math.floor(A.geo.index.count*pr/6)*6);
      const z1=ez(cl((u-.55)/.45));const h=lerp(o.h0||34,4.2,z1);const c=pr<1?pt:A.cu.getPoint(1);fx=lerp(c.x,mx(T2[0]),z1);fz=lerp(c.z,mz(T2[1]),z1);camera.position.set(fx,h,fz+h*.62);camera.lookAt(fx,0,fz);}
  else{g.plane.visible=false;g.trail.visible=false;const z1=ez(cl(u/.8));const h=lerp(o.h0||40,4.2,z1),cx=lerp(o.c0?mx(o.c0[0]):mx(T2[0]),mx(T2[0]),z1),cz=lerp(o.c0?mz(o.c0[1]):mz(T2[1]),mz(T2[1]),z1);camera.position.set(cx,h,cz+h*.62);camera.lookAt(cx,0,cz);}
  const hs=1+.6*bump(t,b-(b-a)*.45,b+1);g.hi[o.hi].scale.y=hs;g.hi[o.hi].position.y=0;
  const pinT=a+(b-a)*(o.arc?.78:.6);g.pin.visible=t>pinT;g.pin.position.set(mx(T2[0]),Math.max(0,1.5*(1-pop(t,pinT,.35))),mz(T2[1]));g.pin.scale.setScalar(1.6);}

// ---- ticket flood: thousands of tickets raining down, and a mountain of bundles
const RAIN_N=1600,rainM=new THREE.InstancedMesh(new THREE.PlaneGeometry(.3,.45),new THREE.MeshBasicMaterial({map:tkT,side:THREE.DoubleSide}),RAIN_N);scene.add(rainM);rainM.frustumCulled=false;
const RU=[];for(let i=0;i<RAIN_N;i++)RU.push([rnd(),rnd(),rnd(),rnd(),rnd()]);const DM=new THREE.Object3D();
function rain(t,a,o={}){const{cx=0,cz=-2,w=9,dpt=10,top=9,rate=1}=o;rainM.visible=t>=a;if(t<a)return;const u=t-a;
  for(let i=0;i<RAIN_N;i++){const q=RU[i],d=q[0]*2.2/rate,fall=2.2+q[1]*1.6;let y=top+q[2]*3-fall*(u-d);const x=cx+(q[3]-.5)*w+.3*Math.sin(u*2+i),z=cz+(q[4]-.5)*dpt;
    if(u<d){DM.position.set(0,-50,0);}else if(y>0.01){DM.position.set(x,y,z);DM.rotation.set(u*3*q[1]+i,u*2.4*q[2],u*1.7);}else{DM.position.set(x,.012+.002*(i%5),z);DM.rotation.set(-PI/2,0,q[3]*6);}
    DM.scale.setScalar(1.1);DM.updateMatrix();rainM.setMatrixAt(i,DM.matrix);}rainM.instanceMatrix.needsUpdate=true;}
const MT_N=2600,mtn=new THREE.InstancedMesh(new THREE.BoxGeometry(.32,.18,.46),[bdM,bdM,bdTop,bdM,bdM,bdM],MT_N);scene.add(mtn);mtn.frustumCulled=false;mtn.castShadow=true;
const MTP=[];{for(let i=0;i<MT_N;i++){const r=Math.sqrt(rnd()),a2=rnd()*PI*2,R=5.5,H=5.2,hh=H*(1-r)*(.82+.18*rnd());MTP.push([Math.cos(a2)*r*R,hh,Math.sin(a2)*r*R*.8,rnd()*PI,rnd()]);}MTP.sort((p,q)=>p[1]-q[1]);}
function mountain(f,x0,z0,s=1){mtn.visible=f>0;const n=Math.floor(MT_N*cl(f));for(let i=0;i<MT_N;i++){const p=MTP[i];if(i<n){DM.position.set(x0+p[0]*s,p[1]*s*cl(.35+.65*f),z0+p[2]*s);DM.rotation.set((p[4]-.5)*.5,p[3],(p[4]-.5)*.4);DM.scale.setScalar(s*1.15);}else DM.position.set(0,-60,0);DM.updateMatrix();mtn.setMatrixAt(i,DM.matrix);}mtn.instanceMatrix.needsUpdate=true;}

// ---- balance scale (jackpot vs cost of every ticket)
const SCL=G(scene);{const g=SCL;cyl(g,.9,.25,TBM(0x6b4226),[0,.125,0]);cyl(g,.12,3.2,M(GOLD,{metalness:.6,roughness:.3}),[0,1.7,0]);sph(g,.22,M(GOLD,{metalness:.6,roughness:.3}),[0,3.35,0]);
  g.beam=G(g,[0,3.2,0]);box(g.beam,3.8,.12,.14,M(GOLD,{metalness:.6,roughness:.3}),[0,0,0]);g.pans=[];for(const s of[-1,1]){const p=G(g,[0,0,0]);cyl(p,.85,.08,M(0xc9a23a,{metalness:.6,roughness:.3}),[0,0,0]);for(let i=0;i<3;i++){const a2=i*2.09;const ch=cyl(p,.012,1.45,TBM(0x6d5a2a),[Math.cos(a2)*.6,.72,Math.sin(a2)*.6],0);ch.rotation.set(Math.sin(a2)*.4,0,-Math.cos(a2)*.4);}g.pans.push(p);}
  g.coin=coins(g.pans[0],70);g.coin.scale.setScalar(.6);g.coin.position.y=.05;g.tix=pile(g.pans[1],4,.6);g.tix.position.y=.05;g.tix.show(1);
  g.set=th=>{g.beam.rotation.z=th;g.pans.forEach((p,i)=>{const s=i?1:-1;p.position.set(s*1.8*Math.cos(th),3.2+s*1.8*Math.sin(th)-1.45,0);});};g.set(0);}
// ---- delivery van and a second kiosk
const VAN=G(scene);{const g=VAN;box(g,2.6,1.5,1.4,TBM(0xffffff),[-.2,1.05,0]);box(g,1,1.1,1.36,TBM(0xffffff),[1.55,.85,0]);box(g,.04,.5,1.1,BM(0x9fd4ff),[2.06,1.1,0]);box(g,2.62,.25,1.42,TBM(RED),[-.2,1.05,0],0);box(g,2.62,.08,1.42,TBM(GOLD),[-.2,.86,0],0);
  for(const x of[-1,1.4])for(const z of[-.72,.72]){const w2=cyl(g,.32,.2,TBM(0x1c1c1c),[x,.32,z]);w2.rotation.x=PI/2;cyl(g,.15,.22,TBM(0xcfcfcf),[x,.32,z],0).rotation.x=PI/2;}
  for(let i=0;i<4;i++)KIT.prop.crate(g,{s:.45}).position.set(-1.6+i*.5,.3,.9);}
const KI2=kiosk(scene);
