// ---------- places
SETS.tn=KIT.set({ground:'cobble',hills:'green',far:'tree.round',pieces:[['house',-6.2,-8.6,{wall:0xd9c7a6,map:'brick',roof:0x5b5f66}],['house',6.4,-8.8,{wall:0xc98f7a,map:'brick',roof:0x6b4a3a,shutter:0xfff4dc}],
  ['prop.lamp',-2.6,-5.4],['prop.lamp',2.6,-5.4],['prop.cart',-4.6,-6.2,{ry:.4}],['prop.barrel',4.2,-6.0],['prop.crate',4.7,-5.6],['tree.round',9.5,-11,1.3],['tree.round',-9.6,-12,1.4],['tree.round',-3.4,-13,1.2]],scatter:{grass:20,flowers:16,rocks:8,bushes:4}});
const BANKB=G(scene);{const g=BANKB,stone=M(0xe9e1cf,{map:KIT.tex.plaster}),trim=M(0xf6f1e4),roof=M(0x4a4f57,{map:KIT.tex.shingle});
  box(g,6.4,4.2,3,stone,[0,2.1,-9.2]);box(g,6.8,.35,3.3,trim,[0,4.35,-9.2]);const pd=add(g,new THREE.CylinderGeometry(1,1,6.8,3),trim,[0,5.05,-7.9],new THREE.CylinderGeometry(1.06,1.06,6.9,3));pd.rotation.set(0,0,PI/2);pd.rotation.x=PI/2;pd.scale.set(.55,1,1.6);pd.rotation.set(PI/2,0,PI/2);
  box(g,6.8,.35,.9,trim,[0,4.35,-7.5]);for(let i=0;i<4;i++){const x=-2.4+i*1.6;cyl(g,.22,3.7,trim,[x,2.2,-7.4]);cyl(g,.3,.2,trim,[x,.45,-7.4]);cyl(g,.3,.2,trim,[x,4.08,-7.4]);}
  for(let i=0;i<3;i++)box(g,6.6-i*.4,.16,1.0-i*.25,trim,[0,.08+i*.16,-6.9+i*.12]);
  box(g,1.4,2.4,.12,TBM(0x3a2414),[0,1.6,-7.68]);box(g,.08,2.4,.14,TBM(BRS),[0,1.6,-7.66],0);for(const x of[-2.4,2.4]){box(g,1.0,1.4,.1,M(0x2a3a4a,{emissive:0x000000}),[x+(x>0?-.8:.8),2.2,-7.68]);}
  textPlane(g,'BANK',.75,'#1f5a45',[0,3.7,-7.0]);g.wins=[];for(const x of[-1.6,1.6]){const w=add(g,new THREE.PlaneGeometry(.9,1.3),BM(0xffd890,{unlit:1}),[x,2.2,-7.6],0);w.castShadow=false;g.wins.push(w);}
  g.door=G(g,[-.7,.4,-7.6]);box(g.door,1.4,2.4,.1,TBM(BGRN),[.7,1.2,0]);sph(g.door,.06,BRASS(),[1.25,1.2,.08],0);}
PL.vault=room({w:14,d:14,h:7,wallMap:TX.steel,wall:0xc9d0d8,floorMap:TX.concrete,fr:[4,4],wr:[3,1]});{const g=PL.vault;lampH(g,-2.6,4.6,-1.6,0xfff0c8);lampH(g,2.6,4.6,-1.6,0xfff0c8);
  const dbT=ctex(256,256,(x,w,h)=>{x.fillStyle='#9aa3ad';x.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let q=0;q<4;q++){x.fillStyle='#b8c0c8';x.fillRect(q*64+4,r*64+4,56,56);x.strokeStyle='#5b636c';x.lineWidth=3;x.strokeRect(q*64+4,r*64+4,56,56);x.fillStyle='#c9a33a';x.fillRect(q*64+24,r*64+30,16,6);x.beginPath();x.arc(q*64+32,r*64+16,5,0,7);x.fill();}},[3,2]);
  for(const s of[-1,1]){const p=add(g,new THREE.PlaneGeometry(10,4.2),M(0xffffff,{map:dbT,metalness:.4,roughness:.4}),[s*6.95,2.4,1],0);p.rotation.y=-s*PI/2;}
  const rn=add(g,new THREE.PlaneGeometry(2.4,8),LM(0xffffff,TX.carpet,[1,3]),[0,.012,1.2]);rn.rotation.x=-PI/2;rn.castShadow=false;rn.material=M(0x7a1f2a);
  for(const x of[-5.8,5.8]){cyl(g,.06,1,DARK(),[x,.5,-1.2]);sph(g,.09,BRASS(),[x,1.02,-1.2]);}const rope=add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-5.8,1,-1.2),new THREE.Vector3(-3,.7,-1.2),new THREE.Vector3(0,.78,-1.2)]),20,.03,6),TBM(BURG),[0,0,0]);rope.visible=false;}
PL.work=room({w:11,d:14,h:7,wallMap:tex2('plank'),wall:0xd6a36a,floorMap:TX.wood,fr:[5,6],wr:[5,1.5]});{const g=PL.work;
  shelf(g,-3.9,-3.7,2.4,3,[BRS,0x9aa3ad,0x6b4226,0xc9a33a,0x5b636c]);shelf(g,3.7,-3.7,2.4,2,[BRS,0x6b4226,0x9aa3ad]);win(g,0,3.2,-3.94,1.8,1.4);lampH(g,-2.6,4.4,-1.6);lampH(g,2.6,4.4,-1.2);
  box(g,3.2,.5,.06,TBM(0x2a1a10),[0,4.55,-3.9]);textPlane(g,'LOCKS',.36,'#f2c24a',[0,4.55,-3.86]);
  const bn=G(g,[0,0,-2.2]);box(bn,3.2,.12,1.0,TBM(0x8a5a2b),[0,.92,0]);for(const x of[-1.45,1.45])box(bn,.12,.92,.9,TBM(0x6b4226),[x,.46,0]);
  for(let i=0;i<5;i++){const gr=G(bn,[-1.2+i*.22,1.0,-.25]);cyl(gr,.06+.02*(i%2),.02,BRASS(),[0,0,0],0).rotation.x=PI/2;}box(bn,.5,.3,.35,STEEL2(),[1.1,1.13,-.2]);cyl(bn,.03,.5,TBM(0x6b4226),[.6,1.0,.2]).rotation.z=PI/2;
  mkClock(bn,.22,[-.9,1.45,-.42]);mkClock(bn,.16,[1.0,1.6,-.42]);}
PL.home=room({w:12,d:12,h:6,wallMap:TX.paper('#7a2632','#6a1f2a'),floorMap:TX.wood,fr:[5,5],wr:[5,1.5]});{const g=PL.home;
  box(g,1.8,1.6,.5,TBM(0x8a7a6a),[3.2,.8,-3.75]);box(g,1.0,.8,.1,BM(0x1a0a05),[3.2,.6,-3.5],0);g.fire=glow(g,0xff8a2a,2.2,[3.2,.6,-3.3],false);box(g,2.1,.12,.6,TBM(0x5a3a22),[3.2,1.66,-3.7]);mkClock(g,.18,[3.2,2.0,-3.6]);
  box(g,2.8,.5,.9,TBM(BGRN),[0,.45,-2.6]);box(g,2.8,.8,.25,TBM(BGRN),[0,.95,-3.0]);for(const s of[-1,1])box(g,.25,.65,.9,TBM(0x174535),[s*1.3,.55,-2.6]);
  win(g,-3.6,2.3,-3.94,1.4,1.4);lampH(g,-1.5,4.0,-1.5,0xffc070);g.door=G(g,[-5.0,0,-3.9]);box(g.door,1.2,2.3,.1,TBM(0x5a3a22),[.6,1.15,0]);sph(g.door,.05,BRASS(),[1.05,1.15,.08],0);
  box(g,1.4,2.5,.05,TBM(0x1a0a05),[-4.4,1.25,-3.96],0);cyl(g,.9,.05,TBM(0x8a5a3a),[-1.6,.025,-.6],0);}
PL.cut=room({w:14,d:16,h:7,wallMap:TX.paper('#f1e2bd','#ead6a8'),floorMap:TX.wood,fr:[5,5]});
// map: Massachusetts highlighted (found from the state outlines by the point-in-polygon test)
{const g=PL.map;const pip=(r,x,y)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[xi,yi]=r[i],[xj,yj]=r[j];if(((yi>y)!=(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c;}return c;};
  const st=MAPD.states.find(rs=>rs.some(r=>pip(r,-72.63,42.32)));const grp=G(g);(st||[]).forEach(r=>{if(r.length<4)return;const s=new THREE.Shape();r.forEach(([a,b],i)=>i?s.lineTo(mx(a),-mz(b)):s.moveTo(mx(a),-mz(b)));const geo=new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false});geo.rotateX(-PI/2);const m=new THREE.Mesh(geo,TBM(0xd62828));m.castShadow=false;grp.add(m);});
  g.hi.ma=grp;grp.visible=false;LL.ma=[-72.63,42.32];}
// =================== UI ===================
