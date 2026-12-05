// ===== asset library: dense, detailed set dressing (toon-shaded, ink outlines). Every piece: origin on the ground. =====
const LIB={};{
const R=(a,b)=>a+(b-a)*rnd(),TM=c=>TBM(c),OLM=OUTM;
const ol=(m,g,k=1.06)=>{const o=new THREE.Mesh(g,OLM);o.scale.setScalar(k);m.add(o);return m;};
// canvas textures
const barkT=ctex(256,256,(x,w,h)=>{x.fillStyle='#7a5532';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.strokeStyle=`rgba(${40+rnd()*30},${25+rnd()*20},10,.55)`;x.lineWidth=2+rnd()*4;x.beginPath();const sx=rnd()*w;x.moveTo(sx,0);x.bezierCurveTo(sx+R(-8,8),h*.3,sx+R(-8,8),h*.7,sx+R(-6,6),h);x.stroke();}},[1,1]);
const ringT=ctex(256,256,(x,w,h)=>{x.fillStyle='#e8c690';x.fillRect(0,0,w,h);for(let r=12;r<128;r+=9+rnd()*6){x.strokeStyle=`rgba(150,95,45,${.35+rnd()*.3})`;x.lineWidth=2+rnd()*2;x.beginPath();x.arc(128+R(-3,3),128+R(-3,3),r,0,2*PI);x.stroke();}x.strokeStyle='rgba(120,70,30,.6)';x.lineWidth=3;x.beginPath();x.moveTo(128,128);x.lineTo(200,60);x.stroke();});
const sackT=ctex(128,128,(x,w,h)=>{x.fillStyle='#cdb27a';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,95,50,.35)';x.lineWidth=2;for(let i=0;i<w;i+=6){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke();}},[1,1]);
const soilT=ctex(256,256,(x,w,h)=>{const L=['#8a5a32','#a86c3a','#7a4a28','#b8814a','#6e4224','#9c6236'];let y=0;while(y<h){const t=10+rnd()*30;x.fillStyle=L[Math.floor(rnd()*L.length)];x.fillRect(0,y,w,t);y+=t;}for(let i=0;i<300;i++){x.fillStyle=rnd()<.5?'rgba(255,240,210,.35)':'rgba(40,20,10,.35)';x.fillRect(rnd()*w,rnd()*h,2+rnd()*4,2+rnd()*3);}},[2,1]);
const hayT=ctex(128,256,(x,w,h)=>{x.fillStyle='#e0b85a';x.fillRect(0,0,w,h);for(let i=0;i<120;i++){x.strokeStyle=rnd()<.5?'rgba(170,120,40,.6)':'rgba(255,230,140,.7)';x.lineWidth=1.5;const sx=rnd()*w;x.beginPath();x.moveTo(sx,rnd()*h);x.lineTo(sx+R(-6,6),rnd()*h);x.stroke();}},[2,1]);
const grassT=ctex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<40;i++){const bx=rnd()*w,hh=h*(.45+rnd()*.55);x.fillStyle=`hsl(${85+rnd()*30},${45+rnd()*25}%,${28+rnd()*22}%)`;x.beginPath();x.moveTo(bx-5,h);x.quadraticCurveTo(bx+R(-25,25),h-hh*.6,bx+R(-30,30),h-hh);x.quadraticCurveTo(bx+R(-10,10),h-hh*.5,bx+5,h);x.fill();}});
// red poppy: cupped petals, black centre, bent stem
LIB.poppy=(P,x,z,s=1)=>{const g=G(P,[x,0,z]);const hgt=R(.28,.55)*s,lean=R(-.25,.25);const st=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(lean*.3,hgt*.5,0),new THREE.Vector3(lean,hgt,R(-.03,.03))]);
  add(g,new THREE.TubeGeometry(st,8,.008*s,5),TM(0x4f8a2e));const hd=G(g,[lean,hgt,0]);hd.rotation.set(R(-.5,.3),R(0,6),R(-.3,.3));const pm=TM(0xe0241b);
  for(let i=0;i<5;i++){const a=i*2*PI/5+R(-.2,.2),pg=new THREE.SphereGeometry(.055*s,10,8);const p=add(hd,pg,pm,[Math.cos(a)*.04*s,.02*s,Math.sin(a)*.04*s]);p.scale.set(1,.25,.75);p.rotation.set(0,-a,.6);ol(p,pg,1.12);}
  const c=add(hd,new THREE.SphereGeometry(.022*s,10,8),TM(0x141414),[0,.035*s,0]);c.scale.y=.6;return g;};
LIB.poppies=(P,cx,cz,w,d,n,s=1)=>{for(let i=0;i<n;i++)LIB.poppy(P,cx+R(-w/2,w/2),cz+R(-d/2,d/2),s*R(.75,1.2));};
// rubble: faceted chunks, chalk white / cream / orange
const RC=[0xf2ede0,0xe8dcc2,0xf5f1e8,0xe0a85a,0xd98a3a,0xcbb896];
LIB.rubble=(P,cx,cz,n,spread,s=1,cols=RC)=>{for(let i=0;i<n;i++){const r=R(.025,.09)*s,gm=new THREE.IcosahedronGeometry(r,0);const m=add(P,gm,new THREE.MeshToonMaterial({color:cols[Math.floor(rnd()*cols.length)],gradientMap:TGR,flatShading:true}),[cx+R(-spread,spread)*(.3+rnd()*.7),r*.5,cz+R(-spread,spread)*(.3+rnd()*.7)]);
  m.scale.set(R(.8,1.4),R(.5,.9),R(.8,1.3));m.rotation.set(R(0,6),R(0,6),R(0,6));if(r>.04*s)ol(m,gm,1.1);}};
LIB.pile=(P,cx,cz,rad,hgt,n=60)=>{for(let i=0;i<n;i++){const u=rnd(),a=rnd()*2*PI,rr=rad*Math.sqrt(u),y=hgt*(1-u),r=R(.04,.11);const gm=new THREE.IcosahedronGeometry(r,0);const m=add(P,gm,new THREE.MeshToonMaterial({color:RC[Math.floor(rnd()*RC.length)],gradientMap:TGR,flatShading:true}),[cx+Math.cos(a)*rr,y,cz+Math.sin(a)*rr]);m.rotation.set(R(0,6),R(0,6),R(0,6));m.scale.set(R(.8,1.4),R(.6,1),R(.8,1.3));ol(m,gm,1.08);}};
// tree stump with ring top, bark sides, rope band
LIB.stump=(P,x,z,s=1)=>{const g=G(P,[x,0,z]);const r=.28*s,h=.42*s;const sg=new THREE.CylinderGeometry(r*.95,r*1.12,h,22,1,true);const side=add(g,sg,new THREE.MeshToonMaterial({map:barkT,gradientMap:TGR}),[0,h/2,0]);ol(side,new THREE.CylinderGeometry(r*.95,r*1.12,h,22),1.05);
  const tp=add(g,new THREE.CircleGeometry(r*.95,22),new THREE.MeshToonMaterial({map:ringT,gradientMap:TGR}),[0,h+.001,0]);tp.rotation.x=-PI/2;
  const rp=add(g,new THREE.TorusGeometry(r*1.03,.018*s,6,30),TM(0xc9a35e),[0,h*.55,0]);rp.rotation.x=PI/2;return g;};
// sandbags + a sandbag wall
LIB.sandbag=(P,x,y,z,ry=0,s=1)=>{const gm=new THREE.SphereGeometry(.22*s,16,10);const m=add(P,gm,new THREE.MeshToonMaterial({map:sackT,gradientMap:TGR}),[x,y,z]);m.scale.set(1,.42,.6);m.rotation.y=ry;ol(m,gm,1.06);return m;};
LIB.bagWall=(P,x,z,len,rows=3,ry=0,s=1)=>{const g=G(P,[x,0,z]);g.rotation.y=ry;const n=Math.floor(len/(.4*s));for(let r=0;r<rows;r++)for(let i=0;i<n-(r%2);i++)LIB.sandbag(g,(i-(n-1)/2+(r%2)*.5)*.4*s,.09*s+r*.17*s,0,R(-.08,.08),s);return g;};
// fence posts with sagging barbed wire
LIB.wire=(P,ax,az,bx,bz,n=5)=>{const g=G(P);const posts=[];for(let i=0;i<n;i++){const u=i/(n-1),px=lerp(ax,bx,u),pz=lerp(az,bz,u);const pg=new THREE.CylinderGeometry(.035,.045,1.1,7);const p=add(g,pg,TM(0x8a6a48),[px,.55,pz]);p.rotation.set(R(-.12,.12),0,R(-.12,.12));ol(p,pg,1.15);posts.push([px,pz]);}
  for(const hy of[.45,.75,1.0])for(let i=0;i<n-1;i++){const [x0,z0]=posts[i],[x1,z1]=posts[i+1],pts=[];for(let j=0;j<=12;j++){const u=j/12;pts.push(new THREE.Vector3(lerp(x0,x1,u),hy-.08*Math.sin(PI*u),lerp(z0,z1,u)));}
    add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.006,4),TM(0x3a3a3a));for(let j=1;j<6;j++){const u=j/6;const b=add(g,new THREE.OctahedronGeometry(.02,0),TM(0x3a3a3a),[lerp(x0,x1,u),hy-.08*Math.sin(PI*u),lerp(z0,z1,u)]);b.rotation.set(R(0,3),R(0,3),0);}}return g;};
// bare dead tree
LIB.deadTree=(P,x,z,s=1)=>{const g=G(P,[x,0,z]);const bm=TM(0x6e6258);const br=(par,len,rad,dep,p,ang)=>{const gm=new THREE.CylinderGeometry(rad*.6,rad,len,7);gm.translate(0,len/2,0);const m=add(par,gm,bm,p);m.rotation.set(ang[0],ang[1],ang[2]);ol(m,gm,1.12);if(dep>0)for(let i=0;i<2;i++)br(m,len*R(.5,.7),rad*.6,dep-1,[0,len*R(.6,.95),0],[R(-.7,.7),R(0,6),R(-.8,.8)]);};
  br(g,2.2*s,.12*s,3,[0,0,0],[R(-.08,.08),0,R(-.08,.08)]);return g;};
// haystack / sheaf
LIB.hay=(P,x,z,s=1)=>{const g=G(P,[x,0,z]);const gm=new THREE.ConeGeometry(.42*s,1.1*s,14,1,true);const m=add(g,gm,new THREE.MeshToonMaterial({map:hayT,gradientMap:TGR,side:THREE.DoubleSide}),[0,.55*s,0]);ol(m,new THREE.ConeGeometry(.42*s,1.1*s,14),1.04);
  const b=add(g,new THREE.TorusGeometry(.26*s,.022*s,6,20),TM(0xa8742c),[0,.55*s,0]);b.rotation.x=PI/2;return g;};
// tall grass tuft (crossed cards)
LIB.tuft=(P,x,z,s=1)=>{const g=G(P,[x,0,z]);const mt=new THREE.MeshBasicMaterial({map:grassT,alphaTest:.5,side:THREE.DoubleSide});for(let i=0;i<3;i++){const pl=add(g,new THREE.PlaneGeometry(.5*s,.45*s),mt,[0,.225*s,0]);pl.rotation.y=i*PI/3+R(0,1);pl.castShadow=false;}return g;};
LIB.tufts=(P,cx,cz,w,d,n,s=1)=>{for(let i=0;i<n;i++)LIB.tuft(P,cx+R(-w/2,w/2),cz+R(-d/2,d/2),s*R(.6,1.3));};
// trench wall: layered soil bank with a grassy lip
LIB.bank=(P,x,z,w,h,ry=0)=>{const g=G(P,[x,0,z]);g.rotation.y=ry;const t=soilT.clone();t.repeat.set(w/2,1);t.needsUpdate=true;add(g,new THREE.BoxGeometry(w,h,.6),new THREE.MeshToonMaterial({map:t,gradientMap:TGR}),[0,h/2,-.3]);
  for(let i=0;i<w*5;i++)LIB.tuft(g,R(-w/2,w/2),R(-.55,-.05),.7).position.y=h;return g;};
// waving cloth flag on a pole (call LIB.wave(t) each frame)
const FLAGS=[];LIB.flag=(P,x,z,tex,s=1)=>{const g=G(P,[x,0,z]);cyl(g,.03*s,3.2*s,TM(0x7a5a3a),[0,1.6*s,0],1);const gm=new THREE.PlaneGeometry(1.3*s,.8*s,20,8);gm.translate(.65*s,0,0);const f=add(g,gm,new THREE.MeshToonMaterial({map:tex,gradientMap:TGR,side:THREE.DoubleSide}),[.03,2.75*s,0]);f.castShadow=false;FLAGS.push([f,gm.attributes.position.array.slice(),s]);return g;};
LIB.wave=t=>{for(const[f,b,s]of FLAGS){const a=f.geometry.attributes.position;for(let i=0;i<a.count;i++){const u=b[i*3]/(1.3*s);a.setZ(i,Math.sin(t*5-u*6+b[i*3+1]*2)*.12*s*u);a.setY(i,b[i*3+1]-u*u*.12*s);}a.needsUpdate=true;f.geometry.computeVertexNormals();}};
LIB.stripeFlag=ctex(256,160,(x,w,h)=>{const c=['#1f6fbf','#f4efe4','#e8b62a'];for(let i=0;i<3;i++){x.fillStyle=c[i];x.fillRect(0,i*h/3,w,h/3);}x.fillStyle='#c62828';x.beginPath();x.arc(w*.3,h*.5,h*.22,0,2*PI);x.fill();});
// wooden bowling pin / skittle and a basket — small readable props
LIB.pin=(P,x,z,s=1)=>{const pts=[[0,0],[.05,0],[.075,.08],[.06,.2],[.035,.27],[.045,.33],[.03,.38],[0,.4]].map(([a,b])=>new THREE.Vector2(a*s,b*s));const gm=new THREE.LatheGeometry(pts,18);const m=add(P,gm,TM(0xf4efe4),[x,0,z]);ol(m,gm,1.06);const b=add(m,new THREE.CylinderGeometry(.037*s,.04*s,.018*s,16),TM(0xc62828),[0,.29*s,0]);return m;};
LIB.basket=(P,x,z,s=1)=>{const g=G(P,[x,0,z]);const t=ctex(128,64,(c,w,h)=>{c.fillStyle='#c99a52';c.fillRect(0,0,w,h);c.strokeStyle='rgba(110,70,30,.6)';c.lineWidth=3;for(let i=0;i<w;i+=8){c.beginPath();c.moveTo(i,0);c.lineTo(i+4,h);c.stroke();}for(let j=0;j<h;j+=8){c.beginPath();c.moveTo(0,j);c.lineTo(w,j+2);c.stroke();}},[3,1]);
  const gm=new THREE.CylinderGeometry(.3*s,.22*s,.32*s,20,1,true);add(g,gm,new THREE.MeshToonMaterial({map:t,gradientMap:TGR,side:THREE.DoubleSide}),[0,.16*s,0]);ol(g.children[0],new THREE.CylinderGeometry(.3*s,.22*s,.32*s,20),1.05);return g;};
}
