// ===== CASTLE: stormy twilight. Stone keep on a crag, conical slate roofs, crimson banners, moat + drawbridge, torch-lit courtyard, winding road down to a stone bridge and a village; moon breaking through storm clouds, jagged peaks in mist, embers.
defSet('castle',{title:'Castle',desc:'Stormy twilight medieval castle on a rocky crag: keep and towers with conical slate roofs and crimson banners, crenellated walls, drawbridge over the moat, portcullis, torch-lit courtyard with well, carts and hay, a winding road down past a stone bridge to a village of lit windows; heavy storm clouds, pale moon, jagged peaks in mist.',
 pal:['#1f4a52 storm teal','#4a3f66 slate violet','#ff8a2a torch orange','#7d8274 mossy stone','#a3162a banner crimson'],
 mood:{sun:0xc8d8ff,si:2.5,sd:[-.6,.5,-.5],h:2.2,hc:0xa4b6ec,hg:0x50503e,fog:0x4e5e7e,fn:75,ff:470,tint:[1,1,1.03],css:'saturate(1.18) contrast(1.1) brightness(1.26)',warm:'rgba(255,130,50,.08)',leak:0,rays:0,ink:1.0},
 sky:{top:0x101836,mid:0x2c4668,hor:0x6a7298,sun:[-.16,.27,-.95],sunC:0x9ab8e8,sunSize:0,glow:.55,moon:[-.16,.27,-.95],moonC:0xb8c2da,stars:.35,
  cl:{cover:.56,cover2:.46,speed:2.4,scale:.75,c:0xa6b6d2,shade:0x1a2236,soft:.2},
  ranges:[{c:0x232c42,h:135,r:650,rough:2.8,snow:.16,snowC:0x9aa6c4},{c:0x2e3a52,h:90,r:585,rough:3.2,snow:.08,snowC:0x7a86a4},{c:0x3e4a62,h:50,r:525,rough:2.4,op:.9}]},
 weather:'embers',wx:{n:420,s:.05}},(S,P)=>{
 const CY=14,WY=-1.0,MW=CY-1.6,HW=18,WH=9,WT=2.6,KZ=-6,KW=13,KH=20,WL=[6,8];
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 // ---------- textures ----------
 const stoneTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#7e7a84';x.fillRect(0,0,w,h);const rh=256/6;for(let r=0;r<6;r++){const ws=[];let s=0;while(s<256){const q=R(36,84);ws.push(q);s+=q;}const k=256/s,off=R(0,256);let cx=off;
   for(const q0 of ws){const q=q0*k,v=R(.78,1.1),gr=R(-.04,.06);for(const dx of[-256,0,256]){x.fillStyle=`rgb(${165*v|0},${(163+gr*120)*v|0},${172*v|0})`;x.fillRect(cx+dx+2,r*rh+2,q-4,rh-4);x.fillStyle='rgba(255,255,255,.06)';x.fillRect(cx+dx+2,r*rh+2,q-4,4);x.fillStyle='rgba(0,0,0,.09)';x.fillRect(cx+dx+2,r*rh+rh-7,q-4,5);}cx+=q;}}
  for(let i=0;i<220;i++){x.fillStyle=`rgba(${R(70,110)|0},${R(115,145)|0},${R(60,85)|0},${R(.12,.4)})`;x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(3,14),R(2,7),0,0,7);x.fill();}
  for(let i=0;i<40;i++){x.fillStyle=`rgba(20,22,30,${R(.05,.14)})`;x.fillRect(rnd()*w,rnd()*h,R(2,6),R(20,70));}},[1,1]);
 const slateTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#22243a';x.fillRect(0,0,w,h);for(let j=0;j<12;j++)for(let i=-1;i<9;i++){const v=R(.8,1.15);x.fillStyle=`rgb(${86*v|0},${82*v|0},${104*v|0})`;const cx=i*32+(j%2)*16;x.beginPath();x.roundRect(cx+1,j*22-6,30,27,[0,0,10,10]);x.fill();x.fillStyle='rgba(255,255,255,.07)';x.fillRect(cx+3,j*22-4,26,3);}},[1,1]);
 const flagTx=ctex(128,128,(x,w,h)=>{x.fillStyle='#a3162a';x.fillRect(0,0,w,h);x.fillStyle='#e8b23a';x.fillRect(0,10,w,8);x.fillRect(0,h-18,w,8);x.beginPath();x.moveTo(40,64);x.lineTo(58,40);x.lineTo(76,64);x.lineTo(58,88);x.fill();x.clearRect(96,0,32,64-((0)));x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(128,0);x.lineTo(96,64);x.lineTo(128,128);x.fill();});
 const bannerTx=ctex(128,256,(x,w,h)=>{x.fillStyle='#9a1426';x.fillRect(0,0,w,h);x.fillStyle='#e8b23a';x.fillRect(8,0,6,h);x.fillRect(w-14,0,6,h);x.beginPath();x.moveTo(64,60);x.lineTo(96,110);x.lineTo(64,160);x.lineTo(32,110);x.fill();x.fillStyle='#9a1426';x.beginPath();x.arc(64,110,16,0,7);x.fill();x.fillStyle='#e8b23a';x.beginPath();x.arc(64,110,8,0,7);x.fill();x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(0,h);x.lineTo(64,h-40);x.lineTo(w,h);x.fill();});
 const banM0=LM(0xffffff,{map:bannerTx,side:THREE.DoubleSide,alphaTest:.5});
 // world-scaled UV helpers (texture tile = s metres)
 const wb=(w,h,d,s=3)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*D[f][0]/s,uv.getY(i)*D[f][1]/s);}return g;};
 const wc=(rt,rb,h,seg=24,s=3,open=false)=>{const g=new THREE.CylinderGeometry(rt,rb,h,seg,1,open),uv=g.attributes.uv,C=2*PI*Math.max(rt,rb);for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*C/s,uv.getY(i)*Math.hypot(h,rb-rt)/s);return g;};
 const stoneM=LM(0xdcd2c6,{map:stoneTx}),stoneD=LM(0xaaa298,{map:stoneTx}),stoneX=LM(0xdcd2c6,{map:rep(stoneTx,.5,.5)}),slateM=LM(0xa4a2c4,{map:slateTx}),slateX=LM(0xa4a2c4,{map:rep(slateTx,.4,.4)}),mossM=LM(0x9aa08a,{map:stoneTx});

 const wood=LM(0x9a7050,{map:TX.wood}),woodD=LM(0x6a4a34,{map:TX.wood}),plank=LM(0xc0a080,{map:rep(TXS.plank,.5,.5)}),iron=GL(0x2a2c32,.45,.7),hayM=LM(0xd8b45a,{map:rep(TX.grass,1,1)});
 // ---------- layout: crag, moat, road, river ----------
 const rz=x=>112+5*Math.sin(x*.03+1);
 const val=(x,z)=>{const d=Math.hypot(x*.8,z-40);const rid=Math.pow(1-Math.min(1,Math.abs(nz(x*.9+40,z*.9,1.4))/1.6),1.6);return .5+.28*nz(x,z,2)+Math.pow(Math.max(0,d-170)/120,1.6)*30+nz(x*.5,z*.5,1)*Math.max(0,d-200)*.07+rid*Math.max(0,d-130)*.075+1.2*nz(x*4,z*4,3)*cl((d-120)/60);};
 const cragF=(x,z)=>{const r=Math.hypot(x,z),a=Math.atan2(x,z),south=ss(-.1,.9,z/(r+1e-3));const r0=42+2.5*Math.sin(a*5+1)+1.5*Math.sin(a*11);const r1=lerp(52,112,south);return 1-ss(r0,r1,r);};
 const sqd=(x,z)=>Math.pow(Math.pow(Math.abs(x),6)+Math.pow(Math.abs(z),6),1/6);
 const base0=(x,z)=>{const f=cragF(x,z),v=val(x,z);return lerp(v,CY,f)+2.4*nz(x*5,z*5,2)*4*f*(1-f)+1.4*Math.max(0,nz(x*11,z*9,3))*4*f*(1-f);};
 const RC=[[0,27.5],[0,38],[-9,50],[-21,61],[-20,75],[-6,86],[10,96],[14,108],[13,122],[6,140],[2,165],[-6,200],[-4,260],[10,340],[0,480]];
 const curve=new THREE.CatmullRomCurve3(RC.map(q=>new THREE.Vector3(q[0],0,q[1])),false,'centripetal');
 const RP=curve.getSpacedPoints(400).map(v=>[v.x,base0(v.x,v.z),v.z]);
 for(let it=0;it<6;it++)for(let i=1;i<RP.length-1;i++)RP[i][1]=(RP[i-1][1]+RP[i][1]*2+RP[i+1][1])/4;
 for(let i=1;i<RP.length;i++)RP[i][1]=Math.min(RP[i][1],RP[i-1][1]+.02);RP[0][1]=CY;
 const road=(x,z)=>{if(x<-60||x>60||z<20)return[99,0];let b=99,by=0;for(let i=0;i<RP.length-1;i++){const a=RP[i],c=RP[i+1];if(Math.abs(a[2]-z)>12&&Math.abs(c[2]-z)>12)continue;const dx=c[0]-a[0],dz=c[2]-a[2],L=dx*dx+dz*dz;const u=cl(((x-a[0])*dx+(z-a[2])*dz)/L);const px=a[0]+dx*u,pz=a[2]+dz*u,d=Math.hypot(x-px,z-pz);if(d<b){b=d;by=lerp(a[1],c[1],u);}}return[b,by];};
 const hgt=(x,z)=>{let y=base0(x,z);const sq=sqd(x,z);y-=3.6*ss(20.5,22.3,sq)*ss(26.6,24.8,sq);const[rd,ry]=road(x,z);y=lerp(y,ry-.05,ss(5.5,3,rd)*ss(26.8,28.6,sq));const dz=Math.abs(z-rz(x));y=lerp(y,-2.3,ss(7.5,3.2,dz));return y;};
 // road crossing of the river (bridge)
 let BI=0;for(let i=0;i<RP.length-1;i++){if((RP[i][2]-rz(RP[i][0]))*(RP[i+1][2]-rz(RP[i+1][0]))<=0){BI=i;break;}}
 const BC=[RP[BI][0],RP[BI][2]],bdx=RP[BI+3][0]-RP[BI-3][0],bdz=RP[BI+3][2]-RP[BI-3][2],bl=Math.hypot(bdx,bdz),BD=[bdx/bl,bdz/bl],BRY=Math.atan2(-BD[1],BD[0]);
 const roadAt=z=>{let b=RP[0];for(const p of RP)if(Math.abs(p[2]-z)<Math.abs(b[2]-z))b=p;return b;};
 // ---------- ground (warped grid, reaches the horizon) ----------
 const gTx=ctex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<3200;i++){x.strokeStyle=['rgba(60,80,60,.3)','rgba(230,240,220,.35)','rgba(40,50,40,.3)','rgba(120,110,90,.25)'][i%4];x.lineWidth=1.5;const a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R(-3,3),b-R(4,10));x.stroke();}for(let i=0;i<300;i++){x.fillStyle=`rgba(${R(80,160)|0},${R(80,150)|0},${R(70,140)|0},.25)`;x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(2,7),R(2,5),0,0,7);x.fill();}});
 const fT=(o)=>{const n=o.n||380,A=o.A||540,k=o.k||7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+(o.cx||0),z=f(p.getZ(i))+(o.cz||0);p.setXYZ(i,x,o.h(x,z),z);uv.setXY(i,x/o.ts,z/o.ts);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.92+.16*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=o.tex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;return m;};
 fT({cz:30,h:hgt,ts:4,tex:gTx,col:(x,z,y,s)=>{const sq=sqd(x,z),rd=road(x,z)[0],dz=Math.abs(z-rz(x)),cf=cragF(x,z),dd=Math.hypot(x,z-30);if(dz<4.5)return 0x3a3a30;if(sq<26.6&&sq>20.4)return 0x4a4a38;if(sq<=20.4)return 0x6a645a;if(rd<2.6&&sq>26)return rd<.32?0x6e7a50:Math.abs(rd-1.05)<.28?0x6e5a46:nz(x*5,z*5,3)>.6?0x7a6a56:0x8e765a;if(rd<3.6&&sq>26)return 0x6a6a4e;
   if(cf>.05&&cf<.95&&rd>5&&(s>.14||z<25)){const k=nz(x*6,z*6,2);return k>.5?0x5e7052:k>-.3?0x948c80:0x7c766c;}
   if(dd>55&&s<.34&&Math.abs(nz(x*.7+13,z*.7,1.3))<.045)return 0x8c7c5e;if(s>.42)return nz(x*3,z*3,2)>0?0x77737e:0x66626e;if(s>.28)return 0x5c6650;
   const m=nz(x*1.3,z*1.3,2),m2=nz(x*4+20,z*4,3);return m>.6?0x587048:m>0?(m2>0?0x4e6a4a:0x56704c):m>-.7?0x4a6250:0x6a6a48;}});
 water(P,1100,22,[0,WY,112],{deep:0x0c1a24,shal:0x1e3a44,sky:0x34465c,rs:2,amp:.5,glint:.15});
 for(const [w,d,x,z] of[[48,5.4,0,23.6],[48,5.4,0,-23.6],[5.4,42,23.6,0],[5.4,42,-23.6,0]])water(P,w,d,[x,MW,z],{deep:0x081816,shal:0x14302a,sky:0x24324a,rs:1.6,amp:.8,glint:.3});
 // ---------- castle ----------
 const b=new Bld(),cob=LM(0xc8c0b4,{map:rep(TXS.cobble,14,14)});
 b.box(33.4,.12,33.4,cob,[0,CY+.06,0]);
 const merlons=(x0,z0,x1,z1,y,out)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/1.6),ry=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++){const u=(i+.5)/n;b.a(wb(.95,1.1,.55),stoneM,[lerp(x0,x1,u)+out[0],y+.55,lerp(z0,z1,u)+out[1]],[0,ry,0]);}};
 
 // curtain walls (south wall split for the gate)
 for(const[sx,sz,horiz]of[[0,-HW,1],[-HW,0,0],[HW,0,0]]){const L=HW*2-6;b.a(horiz?wb(L,WH+4,WT):wb(WT,WH+4,L),stoneM,[sx,CY+WH/2-2,sz]);
  const o=horiz?[0,Math.sign(sz)*(WT/2-.28)]:[Math.sign(sx)*(WT/2-.28),0];horiz?merlons(-HW+3.5,sz,HW-3.5,sz,CY+WH,o):merlons(sx,-HW+3.5,sx,HW-3.5,CY+WH,o);
  const o2=horiz?[0,-Math.sign(sz)*(WT/2-.15)]:[-Math.sign(sx)*(WT/2-.15),0];b.a(horiz?wb(L,.6,.3):wb(.3,.6,L),stoneD,[sx+o2[0],CY+WH+.3,sz+o2[1]]);}
 for(const s of[-1,1]){const L=HW-3.4-4.6;b.a(wb(L,WH+4,WT),stoneM,[s*(4.6+L/2+.2),CY+WH/2-2,HW]);merlons(s*(4.6+.5),HW,s*(HW-3.5),HW,CY+WH,[0,WT/2-.28]);b.a(wb(L,.6,.3),stoneD,[s*(4.6+L/2+.2),CY+WH+.3,HW-WT/2+.15]);}
 // round towers with conical slate roofs
 const flagPts=[];
 const tower=(x,z,r,h,rh)=>{b.a(wc(r,r*1.08,h+4,28),stoneM,[x,CY+h/2-2,z]);b.a(wc(r+.35,r+.35,.5,28),stoneD,[x,CY+h+.25,z]);for(let i=0;i<14;i++){const a=i/14*2*PI;b.a(wb(.9,1.1,.5),stoneM,[x+Math.sin(a)*(r+.1),CY+h+1.05,z+Math.cos(a)*(r+.1)],[0,a,0]);}
  b.a(wc(r*.82,r*.82,2.2,24),stoneD,[x,CY+h+1.1,z]);b.a(wc(0,r+.5,rh,24,2),slateM,[x,CY+h+2.2+rh/2,z]);b.a(wc(r+.55,r+.62,.3,24),woodD,[x,CY+h+2.25,z]);
  for(let i=0;i<3;i++){const a=i*2.1+.4,y=CY+h*(.35+i*.2);b.box(.6,1.15,.2,WINM,[x+Math.sin(a)*(r+.02),y,z+Math.cos(a)*(r+.02)],[0,a,0]);}
  b.cyl(.06,.08,2.6,iron,[x,CY+h+2.2+rh+1.2,z]);b.sph(.16,GL(0xe8b23a,.3,.6),[x,CY+h+2.2+rh+2.5,z]);flagPts.push([x,CY+h+2.2+rh+2.25,z,1.5]);};
 const LITM=new THREE.MeshBasicMaterial({color:0xffb050,fog:true});
 const winTx=ctex(64,128,(x,w,h)=>{x.fillStyle='#2c2630';x.fillRect(0,0,w,h);x.fillStyle='#5a5460';x.fillRect(0,h-8,w,8);x.beginPath();x.moveTo(11,h-10);x.lineTo(11,33);x.arc(32,33,21,PI,0);x.lineTo(53,h-10);x.closePath();const g=x.createLinearGradient(0,12,0,h);g.addColorStop(0,'#ffe6a8');g.addColorStop(.6,'#ffb458');g.addColorStop(1,'#e8782a');x.fillStyle=g;x.fill();x.save();x.clip();x.strokeStyle='rgba(110,55,20,.55)';x.lineWidth=1.4;for(let k=-140;k<140;k+=11){x.beginPath();x.moveTo(k,0);x.lineTo(k+h,h);x.stroke();x.beginPath();x.moveTo(k+h,0);x.lineTo(k,h);x.stroke();}x.restore();x.fillStyle='#2a1e1a';x.fillRect(29.5,12,5,h-22);x.fillRect(11,62,42,5);x.strokeStyle='#1a1418';x.lineWidth=3;x.beginPath();x.moveTo(11,h-10);x.lineTo(11,33);x.arc(32,33,21,PI,0);x.lineTo(53,h-10);x.closePath();x.stroke();});
 const WINM=new THREE.MeshBasicMaterial({map:winTx,fog:true});
 for(const sx of[-1,1])for(const sz of[-1,1])tower(sx*HW,sz*HW,3.4,13,8);
 for(const sx of[-1,1])tower(sx*4.6,HW+.4,3,12,7);
 // gatehouse: arched passage (shape with a hole)
 const archShape=(w,h,ow,oh)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(-ow/2,0);s.lineTo(-ow/2,oh-ow/2);s.absarc(0,oh-ow/2,ow/2,PI,0,true);s.lineTo(ow/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.lineTo(-w/2,0);return s;};
 b.a(new THREE.ExtrudeGeometry(archShape(7,11.5,4.2,6.6),{depth:WT+.6,bevelEnabled:false,curveSegments:16}).translate(0,0,-(WT+.6)/2),stoneX,[0,CY-.01,HW]);
 merlons(-3.5,HW+1.4,3.5,HW+1.4,CY+11.5,[0,0]);
 for(let i=0;i<9;i++){const x=-1.9+i*.475;b.box(.11,6.2,.11,iron,[x,CY+3.3+3.1,HW+.2]);b.a(new THREE.ConeGeometry(.08,.35,6),iron,[x,CY+3.3-.17,HW+.2],[PI,0,0]);}
 for(let j=0;j<7;j++)b.box(4.1,.1,.13,iron,[0,CY+3.6+j*.85,HW+.2]);
 // drawbridge + chains
 for(let i=0;i<14;i++){const z=HW+1.7+i*.58;b.box(4.2,.16,.55,i%3?plank:wood,[0,CY+.08,z]);}b.box(.25,.22,8.2,woodD,[-2.05,CY+.12,HW+5.6]);b.box(.25,.22,8.2,woodD,[2.05,CY+.12,HW+5.6]);
 for(const s of[-1,1]){const p0=[s*2,CY+.3,HW+9.6],p1=[s*2.2,CY+8.2,HW+1.8];const L=Math.hypot(p1[1]-p0[1],p1[2]-p0[2]);for(let i=0;i<20;i++){const u=(i+.5)/20;b.tor(.09,.03,iron,[lerp(p0[0],p1[0],u),lerp(p0[1],p1[1],u),lerp(p0[2],p1[2],u)],[Math.atan2(p1[2]-p0[2],p1[1]-p0[1]),i%2?PI/2:0,0]);}}
 // keep: tall stone block, corner turrets, pyramid slate roof, lit windows, banner
 b.a(wb(KW,KH+2,KW),stoneM,[0,CY+KH/2-1,KZ]);b.a(wb(KW+.8,.6,KW+.8),stoneD,[0,CY+KH+.3,KZ]);
 for(let s=0;s<4;s++){const ry=s*PI/2;const c=Math.cos(ry),sn=Math.sin(ry);for(let i=0;i<7;i++){const a=-KW/2+.9+i*(KW-1.8)/6;b.a(wb(.95,1.1,.5),stoneM,[a*c+(KW/2+.1)*sn,CY+KH+1.15,KZ-a*sn+(KW/2+.1)*c],[0,ry,0]);}
  for(let f=0;f<3;f++)for(const a of[-3.2,0,3.2]){if(s===0&&f===0&&a===0)continue;b.box(.95,1.9,.2,WINM,[a*c+(KW/2+.03)*sn,CY+4.5+f*5.2,KZ-a*sn+(KW/2+.03)*c],[0,ry,0]);b.box(1.25,.22,.32,stoneD,[a*c+(KW/2+.1)*sn,CY+5.55+f*5.2,KZ-a*sn+(KW/2+.1)*c],[0,ry,0]);b.box(.85,.18,.35,stoneD,[a*c+(KW/2+.1)*sn,CY+3.7+f*5.2,KZ-a*sn+(KW/2+.1)*c],[0,ry,0]);}}
 for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*KW/2,z=KZ+sz*KW/2;b.a(wc(1.7,1.7,KH+6,20),stoneM,[x,CY+(KH+6)/2,z]);b.a(wc(1.95,1.95,.4,20),stoneD,[x,CY+KH+6.2,z]);b.a(wc(0,2.1,5.5,20),slateM,[x,CY+KH+6.4+2.75,z]);b.cyl(.04,.05,1.4,iron,[x,CY+KH+12.6,z]);flagPts.push([x,CY+KH+12.6,z,1.0]);}
 b.a(new THREE.ConeGeometry(KW*.62,9,4,1).rotateY(PI/4),slateX,[0,CY+KH+1.2+4.5,KZ]);b.cyl(.07,.09,3,iron,[0,CY+KH+11,KZ]);flagPts.push([0,CY+KH+12.2,KZ,2.2]);
 b.a(new THREE.ExtrudeGeometry(archShape(4,4.6,2.2,3.4),{depth:.8,bevelEnabled:false,curveSegments:12}).translate(0,0,-.4),stoneX,[0,CY,KZ+KW/2+.2]);b.box(2.1,3.3,.12,woodD,[0,CY+1.65,KZ+KW/2+.05]);
 for(let i=0;i<4;i++)b.a(wb(5-i*.5,.3,1),stoneD,[0,CY+.15+i*.3*0,KZ+KW/2+1.6-i*.35]);
 // great hall (west) + stables (east)
 gable(b,-11.2,CY,-6,9,14,6.5,stoneM,slateX,0,{rh:3.6,winM:WINM,floors:1,door:0});
 b.a(wb(6.4,4.2,11),woodD,[12.9,CY+2.1,-7]);b.a(wb(7.4,.25,12),slateX,[12.6,CY+4.6,-7],[0,0,-.28]);for(let i=0;i<5;i++)b.box(.25,3.6,.25,wood,[9.6,CY+1.8,-12+i*2.5]);
 // courtyard props: well, carts, hay, barrels, crates, brazier
 b.a(wc(1.25,1.3,1,20),stoneM,[WL[0],CY+.5,WL[1]]);b.a(wc(1.35,1.35,.15,20),stoneD,[WL[0],CY+1.05,WL[1]]);b.a(new THREE.CylinderGeometry(1.05,1.05,.1,20),LM(0x0c1418),[WL[0],CY+.9,WL[1]]);
 for(const s of[-1,1])b.box(.18,2.4,.18,wood,[WL[0]+s*1.1,CY+2.1,WL[1]]);b.cyl(.09,.09,2.4,wood,[WL[0],CY+2.6,WL[1]],[0,0,PI/2]);
 b.a(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-1.7,0),new THREE.Vector2(0,1.1),new THREE.Vector2(1.7,0)]),{depth:1.8,bevelEnabled:false}).translate(0,0,-.9),slateX,[WL[0],CY+3.1,WL[1]]);
 b.cyl(.22,.18,.35,woodD,[WL[0]+.2,CY+1.9,WL[1]]);b.cyl(.01,.01,.8,iron,[WL[0]+.2,CY+2.3,WL[1]]);
 const cart=(x,z,ry,hay)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,d)=>[x+a*c+d*s,CY+y,z-a*s+d*c];b.box(3,.15,1.7,plank,Q(0,.95,0),[0,ry,0]);for(const d of[-.85,.85])b.box(3,.5,.1,wood,Q(0,1.25,d),[0,ry,0]);b.box(.1,.5,1.7,wood,Q(1.5,1.25,0),[0,ry,0]);b.box(.1,.5,1.7,wood,Q(-1.5,1.25,0),[0,ry,0]);
  for(const d of[-1,1]){b.tor(.62,.07,woodD,Q(-.2,.68,d*1.0),[0,ry,0]);b.tor(.1,.08,woodD,Q(-.2,.68,d*1.0),[0,ry,0]);for(let k=0;k<6;k++)b.box(.06,1.2,.06,wood,Q(-.2,.68,d*1.0),[0,ry,k*PI/6].map((v,j)=>j===2?k*PI/6:v));}
  b.box(.1,.1,2.3,iron,Q(-.2,.68,0),[0,ry,0]);for(const d of[-.6,.6])b.box(2.6,.1,.1,wood,Q(2.6,.55,d),[0,ry,-.2]);if(hay){b.sph(1.1,hayM,Q(0,1.3,0),[1.3,.55,.75]);}};
 cart(-9.5,10.5,.5,1);cart(11,12.5,-1.2,0);
 for(const[x,z,s]of[[-13.5,13.5,1],[-14.5,10.5,.8],[12.8,3.5,.9],[-13.8,2.5,.7]]){b.sph(1.3*s,hayM,[x,CY+.5*s,z],[1,.62,1]);b.box(1.4*s,.8*s,.9*s,hayM,[x+1.3*s,CY+.4*s,z+.6],[0,.4,0]);}
 for(let i=0;i<9;i++){const x=14.5-(i%3)*.75,z=6+Math.floor(i/3)*.8;b.cyl(.34,.34,.95,wood,[x,CY+.48,z],null,14);b.cyl(.35,.35,.06,iron,[x,CY+.2,z],null,14);b.cyl(.35,.35,.06,iron,[x,CY+.76,z],null,14);}
 for(let i=0;i<6;i++){const s=R(.6,.85);b.box(s,s,s,LM(0xb08a60,{map:TX.wood}),[-14.6+R(-.3,.3),CY+s/2+(i>3?.8:0),-14+i%4*.9],[0,R(0,1),0]);}
 const BZ=[-5,7];b.a(wc(.5,.25,1,12),iron,[BZ[0],CY+.5,BZ[1]]);b.a(wc(.9,.55,.6,14),iron,[BZ[0],CY+1.3,BZ[1]]);
 // torches: sticks + flames, glow added below
 const TP=[],TD=[];const torch=(x,y,z,nx,nz,d)=>{b.box(.1,.7,.1,woodD,[x+nx*.08,y,z+nz*.08],[nz*.35,0,-nx*.35]);b.box(.08,.08,d+.1,iron,[x-nx*d/2,y-.2,z-nz*d/2],[0,Math.atan2(nx,nz),0]);b.box(.24,.2,.24,iron,[x+nx*.2,y+.35,z+nz*.2]);TP.push([x+nx*.2,y+.62,z+nz*.2]);TD.push([x-nx*(d-.04),y+.2,z-nz*(d-.04),nx,nz]);};
 for(const s of[-1,1]){torch(s*2.9,CY+3.4,HW+1.95,0,1,.33);torch(s*2.6,CY+3.2,HW-1.95,0,-1,.33);}
 for(let i=0;i<4;i++){const a=-12+i*8;torch(a,CY+3.6,-HW+1.65,0,1,.33);torch(-HW+1.65,CY+3.6,a,1,0,.33);torch(HW-1.65,CY+3.6,a,-1,0,.33);}
 torch(-1.6,CY+2.6,KZ+KW/2+.95,0,1,.33);torch(1.6,CY+2.6,KZ+KW/2+.95,0,1,.33);TP.push([BZ[0],CY+1.9,BZ[1]]);
 // stone footings: battered plinths where towers and walls meet the moat, stone-lined moat banks
 for(const sx of[-1,1])for(const sz of[-1,1]){b.a(wc(3.4*1.08+.12,3.4*1.08+1.7,3.4,30),mossM,[sx*HW,CY-1.3,sz*HW]);b.a(wc(3.4*1.08+.2,3.4*1.08+.2,.25,30),stoneD,[sx*HW,CY+.45,sz*HW]);}
 for(const sx of[-1,1]){b.a(wc(3*1.08+.1,3*1.08+1.1,2.6,28),mossM,[sx*4.6,CY-.9,HW+.4]);}
 const bat=(L,x,z,al)=>{const s=new THREE.Shape([new THREE.Vector2(-WT/2-1.5,0),new THREE.Vector2(WT/2+1.5,0),new THREE.Vector2(WT/2+.15,3.4),new THREE.Vector2(-WT/2-.15,3.4)]);const g=new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false}).translate(0,0,-L/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2,uv.getY(i)/2);if(al)g.rotateY(PI/2);b.a(g,mossM,[x,CY-3.2,z]);};
 bat(HW*2-6,0,-HW,1);bat(HW*2-6,-HW,0,0);bat(HW*2-6,HW,0,0);for(const s of[-1,1])bat(HW-3.4-4.6,s*(4.6+(HW-3.4-4.6)/2+.2),HW,1);
 const rev=(L,x,z,al,top)=>b.a(al?wb(L,top+3,1.8):wb(1.8,top+3,L),stoneD,[x,CY-3+(top+3)/2,z]);
 for(const s of[-1,1])rev(28,s*21.4,0,0,.15);rev(28,0,-21.4,1,.15);
 for(const s of[-1,1]){rev(11,s*8.6,21.4,1,.15);rev(20,s*13.6,25.7,1,.2);rev(50,s*25.7,0,0,.2);b.a(wb(1.6,3.2,3),stoneD,[s*2.9,CY-1.7,23.6]);}rev(50,0,-25.7,1,.2);
 for(const z of[32,38])for(const s of[-1,1]){b.cyl(.08,.1,2.6,woodD,[s*3.2,CY+1.3,z]);b.box(.24,.2,.24,iron,[s*3.2,CY+2.6,z]);TP.push([s*3.2,CY+2.9,z]);}

 // outer curtain-wall dressing: buttresses, string course, arrow slits, banners, torches, ivy
 const slitM=new THREE.MeshBasicMaterial({color:0x14121a}),IVY=[],ivyC=[0x2e4a2a,0x3a5a32,0x24402a,0x46663a];
 for(const[ox,oz,nx,nz,us]of[[0,-HW-WT/2,0,-1,[-12,-6,0,6,12]],[-HW-WT/2,0,-1,0,[-12,-6,0,6,12]],[HW+WT/2,0,1,0,[-12,-6,0,6,12]],[0,HW+WT/2,0,1,[-12.6,-8.8,8.8,12.6]]]){
  const ry=Math.atan2(nx,nz),A=(u,o,y)=>[ox+(nz?u:0)+nx*o,y,oz+(nx?u:0)+nz*o];
  for(const u of us){b.a(wb(1.5,WH-.4,1.2),stoneM,A(u,.55,CY-1+(WH-.4)/2),[0,ry,0]);b.a(wb(1.75,.4,1.45),stoneD,A(u,.62,CY+WH-1.2),[0,ry,0]);b.a(wb(1.6,.9,.9),stoneD,A(u,.9,CY+WH-1.75),[-.55*(nz||0),ry,.55*(nx||0)]);}
  if(nz<1)b.a(wb(2*HW-7,.38,.5),stoneD,A(0,.2,CY+WH*.52),[0,ry,0]);else for(const q of[-1,1])b.a(wb(9.4,.38,.5),stoneD,A(q*9.9,.2,CY+WH*.52),[0,ry,0]);
  for(let i=0;i<us.length-1;i++){const m=(us[i]+us[i+1])/2;if(Math.abs(us[i+1]-us[i])>7)continue;b.box(.24,1.4,.1,slitM,A(m,.02,CY+WH*.74),[0,ry,0]);b.box(.7,.2,.1,slitM,A(m,.02,CY+WH*.74+.25),[0,ry,0]);b.box(.22,1,.1,slitM,A(m,.02,CY+WH*.28),[0,ry,0]);
   if((i+us.length+nx)%2===0){const bm=add(P,new THREE.PlaneGeometry(1.9,4.4),banM0,A(m+1.1,.1,CY+WH-3.1));bm.rotation.y=ry;bm.castShadow=false;}else {const q=A(m,.37,CY+3.4);torch(q[0],q[1],q[2],nx,nz,.33);}
   const ic=m+R(-1.5,1.5),top=R(3,WH-.5);for(let k=0;k<90;k++){const f=Math.pow(rnd(),1.5),y=CY-1.2+top*f+1,u=ic+R(-1,1)*(2.6-1.6*f)+Math.sin(f*7+ic)*.6;IVY.push([...A(u,.2+R(0,.12),y),R(.35,.7),ry,ivyC[k%4],1,R(-.4,.4),R(-.4,.4)]);}}}
 scat(P,new THREE.IcosahedronGeometry(.5,0).scale(1,.8,.4),LM(0xffffff,{map:TX.leaf,flatShading:true}),IVY.length,i=>IVY[i]);
 b.done(P,INK1,[cob,LITM,WINM,slitM]);
 // fire cones (additive) + glows + a few warm point lights
 const fireM=new THREE.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false}),fireM2=new THREE.MeshBasicMaterial({color:0xffe08a,fog:false});
 const fires=TP.map(([x,y,z],i)=>{const f=new THREE.Mesh(new THREE.ConeGeometry(.16,.55,8).translate(0,.27,0),fireM);f.position.set(x,y-.05,z);P.add(f);const f2=new THREE.Mesh(new THREE.ConeGeometry(.08,.3,6).translate(0,.15,0),fireM2);f2.position.set(x,y-.03,z);P.add(f2);return[f,f2,glow(P,[x,y+.25,z],0xff9a3a,1.3,.75),glow(P,[x,y+.2,z],0xffd27a,.6,.9),R(0,6)];});
 // warm torch pools painted on the stone behind each torch (no clipped glow discs)
 const poolTx=ctex(128,128,(x)=>{const g=x.createRadialGradient(64,58,2,64,64,64);g.addColorStop(0,'rgba(255,200,120,1)');g.addColorStop(.3,'rgba(255,140,50,.4)');g.addColorStop(.6,'rgba(255,120,40,.12)');g.addColorStop(1,'rgba(255,110,30,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
 const pools=TD.map(([x,y,z,nx,nz])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.8),new THREE.MeshBasicMaterial({map:poolTx,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.45,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.position.set(x,y,z);m.rotation.y=Math.atan2(nx,nz);P.add(m);return m;});
 for(const[x,z]of[[0,HW+3],[0,10],[BZ[0],BZ[1]]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(9,9).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:poolTx,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.35,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.position.set(x,CY+.14,z);P.add(m);pools.push(m);}

 const brz=glow(P,[BZ[0],CY+2.1,BZ[1]],0xff8a2a,4.5,.8);for(let i=0;i<6;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.28,.9,8).translate(0,.45,0),fireM);f.position.set(BZ[0]+R(-.35,.35),CY+1.5,BZ[1]+R(-.35,.35));f.scale.setScalar(R(.7,1.3));P.add(f);fires.push([f,f,brz,brz,R(0,6)]);}
 const PLs=[[BZ[0],CY+2.6,BZ[1],34],[0,CY+3.6,HW+3,28],[0,CY+3,KZ+KW/2+2,22],[-14,CY+3.5,-2,18]].map(([x,y,z,i])=>{const l=new THREE.PointLight(0xff9a48,i,18,1.5);l.position.set(x,y,z);P.add(l);return[l,i];});
 // banners on the keep and gate (hanging) + flags on poles (waving)
 const banM=LM(0xffffff,{map:bannerTx,side:THREE.DoubleSide,alphaTest:.5});
 for(const a of[-3.2,3.2]){const m=add(P,new THREE.PlaneGeometry(2.2,5.2),banM,[a,CY+KH-5,KZ+KW/2+.08]);m.castShadow=false;}
 for(const a of[-1.8,1.8]){const m=add(P,new THREE.PlaneGeometry(1.4,3.4),banM,[a,CY+9.2,HW+1.62]);m.castShadow=false;}
 for(const s of[-1,1]){const m=add(P,new THREE.PlaneGeometry(2,4.6),banM,[s*8,CY+6,-HW+WT/2+.06]);m.castShadow=false;}
 const flagM=LM(0xffffff,{map:flagTx,side:THREE.DoubleSide,alphaTest:.5});
 const flags=flagPts.map(([x,y,z,s],i)=>{const g=new THREE.PlaneGeometry(1.9*s,1.05*s,12,2).translate(.95*s,0,0);const m=add(P,g,flagM,[x,y,z]);m.castShadow=false;m.rotation.y=-.5+R(-.1,.1);return[m,g.attributes.position.array.slice(),s,R(0,6)];});
 const rv=roadAt(138),rb=roadAt(67),rt=roadAt(56);
 S.spots={gate:[0,CY,HW+4],drawbridge:[0,CY+.16,HW+6],courtyard:[0,CY,10],well:[WL[0]-1.8,CY,WL[1]+1],keepDoor:[0,CY,KZ+KW/2+2.6],wallWalk:[-HW+.4,CY+WH,4],roadBend:[rt[0],rt[1],rt[2]],bridge:[BC[0],2.45,BC[1]],village:[rv[0],rv[1],rv[2]]};
 const bx=BC[0]+BD[1]*16-BD[0]*9,bz=BC[1]-BD[0]*16-BD[1]*9;
 const cams={
  villageStreet:[[roadAt(160)[0]+1.4,roadAt(160)[1]+1.6,160],[rv[0]+1,rv[1]+1.9,138],[0,CY+15,-6],[0,CY+13,-6],38,10],
  bridgeLow:[[bx,hgt(bx,bz)+1.4,bz],[bx+BD[0]*2,hgt(bx,bz)+2,bz+BD[1]*2],[BC[0],1.4,BC[1]],[BC[0],4,BC[1]-10],42,12],
  roadClimb:[[rb[0]+.4,rb[1]+3.6,rb[2]],[rt[0]+.5,rt[1]+3.4,rt[2]],[0,CY+4,HW],[0,CY+6,0],46,12],
  drawbridgePush:[[0,CY+1.7,37],[0,CY+1.8,30],[0,CY+3.6,HW],[0,CY+3.4,HW-2],44,14],
  courtyardLow:[[-3,CY+1.1,14],[2.4,CY+1.3,12.2],[WL[0],CY+1.4,WL[1]],[0,CY+3,KZ+KW/2],42,16],
  keepRise:[[5,CY+1.4,14.5],[4,CY+4.5,12],[0,CY+12,KZ],[0,CY+27,KZ],50,10],
  wallWalk:[[17.7,CY+WH+1.6,12],[17.7,CY+WH+1.7,1],[12,CY+11,-26],[10,CY+12,-28],46,12],
  moatGlide:[[-23.7,CY-.5,14],[-23.7,CY-.3,2],[-22,CY+3,-22],[-20,CY+5,-26],44,14],
  stormWide:[[72,42,96],[52,48,84],[0,CY+6,0],[0,CY+8,-4],46,8]};
 const KEEP=[];for(const c of Object.values(cams))if(c[0][1]<CY+14)for(let u=0;u<=1.001;u+=.2){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,150);KEEP.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const KEEPN=[];for(const c of Object.values(cams))if(c[0][1]<CY+14)for(let u=0;u<=1.001;u+=.2){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,9);KEEPN.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const KEEPR=[];for(const c of Object.values(cams))if(c[0][1]<CY+14)for(let u=0;u<=1.001;u+=.25){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,18);KEEPR.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const clearR=(x,z,r)=>KEEPR.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 const clearN=(x,z,r=1.6)=>KEEPN.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 const clearC=(x,z,r=4)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 // ---------- crag rocks + cliff boulders ----------
 scatInk(P,rockG[0],LM(0xffffff,{map:stoneTx,flatShading:true}),520,()=>{const a=R(0,6.283),r=R(36,70),x=Math.sin(a)*r,z=Math.cos(a)*r;const f=cragF(x,z);if(f<.08||f>.95||road(x,z)[0]<7||sqd(x,z)<29||!clearN(x,z,4)||!clearR(x,z,6.5))return null;return[x,hgt(x,z)-R(.3,1),z,R(1.6,4.2),R(0,6),[0x8a8896,0x9a96a0,0x7a7884][Math.floor(R(0,3))],R(.8,1.6),R(-.3,.3),R(-.3,.3)];});
 scatInk(P,rockG[1],rockM,160,()=>{const x=R(-90,90),z=R(-120,230);if(Math.hypot(x,z)<70||road(x,z)[0]<4||Math.abs(z-rz(x))<5)return null;return[x,hgt(x,z),z,R(.4,1.3),R(0,6),0x9894a0];});
 // ---------- stone bridge over the river ----------
 const br=new Bld(),bs=new THREE.Shape(),BL=11,dk=u=>.55+1.9*Math.cos(u/BL*PI/2);const notch=(c,r,ay)=>{bs.lineTo(c-r,-3);bs.lineTo(c-r,ay);bs.absarc(c,ay,r,PI,0,true);bs.lineTo(c+r,-3);};
 bs.moveTo(-BL,-3);notch(-6.8,1.1,-1.6);notch(0,3,-1.6);notch(6.8,1.1,-1.6);bs.lineTo(BL,-3);for(let i=24;i>=0;i--){const u=-BL+i/24*2*BL;bs.lineTo(u,dk(u));}
 br.a(new THREE.ExtrudeGeometry(bs,{depth:5,bevelEnabled:false,curveSegments:14}).translate(0,0,-2.5),stoneX,[BC[0],0,BC[1]],[0,BRY,0]);
 const pp=new THREE.Shape();pp.moveTo(-BL,0);for(let i=0;i<=24;i++){const u=-BL+i/24*2*BL;pp.lineTo(u,dk(u));}for(let i=24;i>=0;i--){const u=-BL+i/24*2*BL;pp.lineTo(u,dk(u)+.9);}
 for(const s of[-1,1])br.a(new THREE.ExtrudeGeometry(pp,{depth:.45,bevelEnabled:false}).translate(0,0,-.22),stoneX,[BC[0]-BD[1]*s*2.3,0,BC[1]+BD[0]*s*2.3],[0,BRY,0]);
 br.a(new THREE.ExtrudeGeometry((()=>{const s=new THREE.Shape();s.moveTo(-BL,dk(-BL)-.01);for(let i=0;i<=24;i++){const u=-BL+i/24*2*BL;s.lineTo(u,dk(u)+.04);}for(let i=24;i>=0;i--){const u=-BL+i/24*2*BL;s.lineTo(u,dk(u)-.2);}return s;})(),{depth:4.1,bevelEnabled:false}).translate(0,0,-2.05),LM(0xb8aa94,{map:rep(TXS.cobble,.35,.35)}),[BC[0],0,BC[1]],[0,BRY,0]);
 br.done(P,INK1);
 // ---------- village at the foot ----------
 const v=new Bld(),walls=[LM(0xd8ccb0),LM(0xc8b496),LM(0xb8b0a4,{map:rep(stoneTx,.5,.5)}),LM(0xe2d6bc),LM(0xa8a098,{map:rep(stoneTx,.5,.5)})],tim=LM(0x3e2c22),roofs=[slateX,LM(0x8a7a6a,{map:rep(slateTx,.4,.4)}),LM(0x9a8050,{map:rep(TX.grass,.3,.3)})];
 const HS=[];for(let i=0;i<900&&HS.length<125;i++){const x=R(-95,95),z=R(122,250);const[rd]=road(x,z);if(rd<7.5||rd>(z<200?38:26)||Math.abs(z-rz(x))<11||!clearC(x,z,6))continue;if(HS.some(h=>Math.hypot(h[0]-x,h[1]-z)<8))continue;HS.push([x,z]);}
 const smokes=[];HS.forEach(([x,z],i)=>{const rp=roadAt(z),ry=Math.atan2(rp[0]-x,rp[2]-z)+R(-.15,.15),w=R(5,7.5),d=R(4.5,6),h=R(3.4,5.4),y=hgt(x,z)-.4;
  gable(v,x,y,z,w,d,h+.4,walls[i%5],roofs[i%3],ry,{door:R(-1,1),winM:i%4===3?MAT.win:WINM,floors:h>4.6?2:1,chim:i%3===0,rh:R(1.8,2.8)});
  const c=Math.cos(ry),s=Math.sin(ry);for(const dd of[-1,1])v.box(w+.05,.18,.05,tim,[x+dd*(d/2+.03)*s,y+h*.5,z+dd*(d/2+.03)*c],[0,ry,0]);
  if(i%3===0&&smokes.length<14)smokes.push(smoke(P,[x+w*.25*c+d*.2*s,y+h+R(2.6,3.2),z-w*.25*s+d*.2*c],{c:0x8a90a0,op:.5,size:1.4,drift:[.8,.3],n:10}));});
 // church with a spire
 const CH=[-30,186],chy=hgt(CH[0],CH[1])-.3;v.a(wb(6,12,6),walls[2],[CH[0],chy+6,CH[1]]);v.a(new THREE.ConeGeometry(4.4,9,4).rotateY(PI/4),slateX,[CH[0],chy+16.5,CH[1]]);v.box(1,2.2,.2,LITM,[CH[0],chy+8,CH[1]+3.05]);gable(v,CH[0],chy,CH[1]-9,7,12,6,walls[2],slateX,0,{winM:LITM,floors:1,rh:3});
 // fences + lamp posts along the village road
 for(let i=120;i<330;i+=3){const p=RP[i];if(p[2]<118||Math.abs(p[2]-rz(p[0]))<12)continue;const q=RP[i+1],dx=q[0]-p[0],dz=q[2]-p[2],L=Math.hypot(dx,dz);for(const s of[-1,1]){const x=p[0]-dz/L*s*4.2,z=p[2]+dx/L*s*4.2;v.box(.14,1,.14,wood,[x,hgt(x,z)+.5,z]);if(i%2)v.box(.08,.1,3.1,wood,[x,hgt(x,z)+.75,z],[0,Math.atan2(dx,dz),0]);}}
 const VL=[];for(let i=140;i<320;i+=22){const p=RP[i];const x=p[0]+3.6,z=p[2];v.cyl(.07,.1,3.2,iron,[x,hgt(x,z)+1.6,z]);v.box(.4,.5,.4,LITM,[x,hgt(x,z)+3.4,z]);VL.push([x,hgt(x,z)+3.4,z]);}
 v.done(P,INK1,[LITM]);VL.forEach(p=>glow(P,p,0xffb050,2.6,.7));HS.forEach(([x,z],i)=>{if(i%4!==3)glow(P,[x,hgt(x,z)+1.6,z],0xff9a40,7,.12);});
 // ---------- trees: dark pines + leafy trees, everywhere but the crag top, road, river and village ----------
 const pineD=pineGeo(0,5),farPine=new THREE.ConeGeometry(1.5,6,6).translate(0,3,0),PC=[0x41604e,0x4a6a56,0x3a5848,0x52705a,0x46624a];
 const okT=(x,z,m=6)=>clearC(x,z,4.5)&&road(x,z)[0]>m&&Math.abs(z-rz(x))>6&&cragF(x,z)<.82&&!HS.some(h=>Math.hypot(h[0]-x,h[1]-z)<6);
 const PN=[];for(let i=0;i<4000&&PN.length<1300;i++){const x=R(-160,160),z=R(-170,290);if(!okT(x,z))continue;PN.push([x,hgt(x,z)-.2,z,R(1.1,2.2),R(0,6),PC[i%5],R(.9,1.3)]);}
 scatInk(P,pineD,pineM,PN.length,i=>PN[i]);
 const FP=[];for(let i=0;i<22000;i++){const a=R(0,6.283),r=R(130,520),x=Math.sin(a)*r,z=30+Math.cos(a)*r;if(Math.abs(z-rz(x))<6||(Math.abs(x)<30&&z>150)||nz(x*1.6,z*1.6,1.4)<-.35||Math.abs(nz(x*.7+13,z*.7,1.3))<.06)continue;FP.push([x,hgt(x,z)-.3,z,R(1.4,2.6),R(0,6),PC[i%5],R(.8,1.3)]);}
 scat(P,farPine,LM(0xffffff),FP.length,i=>FP[i],0);
 trees(P,Array.from({length:240},()=>{for(let k=0;k<20;k++){const x=R(-110,110),z=R(60,240);if(okT(x,z,7))return[x,hgt(x,z)-.2,z,R(1,1.6),R(0,6),[0x4a6a3e,0x56743e,0x3e5a3a,0x6a7a40][Math.floor(R(0,4))]];}return[0,-50,0,.01,0,0];}));
 grass(P,12000,[-120,120,-110,250],hgt,()=>[0x5a7048,0x4e6a44,0x6a7a4e,0x46604a][Math.floor(R(0,4))],{skip:(x,z)=>sqd(x,z)<27||road(x,z)[0]<3.2||Math.abs(z-rz(x))<4.5});
 grass(P,1400,[-30,30,-30,30],hgt,()=>[0x5a7048,0x6a7a4e][Math.floor(R(0,2))],{skip:(x,z)=>sqd(x,z)<19.5||sqd(x,z)>27||(sqd(x,z)>20.6&&sqd(x,z)<26.4),s:.8});
 // reeds along the river
 scat(P,new THREE.CylinderGeometry(.015,.03,1.2,4).translate(0,.6,0),LM(0x7a8050),1600,()=>{const x=R(-150,150),s=rnd()<.5?1:-1,z=rz(x)+s*R(4.2,6);if(road(x,z)[0]<6)return null;return[x,hgt(x,z),z,R(.7,1.4),0,0xffffff,1,R(-.2,.2),R(-.2,.2)];},0);

 // crag-top dressing between the moat and the crag edge: bushes, small trees, rocks, lilies + reeds in the moat
 const CT=[];for(let i=0;i<3000&&CT.length<150;i++){const a=R(0,6.283),r=R(29,47),x=Math.sin(a)*r,z=Math.cos(a)*r;if(sqd(x,z)<28.5||road(x,z)[0]<5||!clearC(x,z,3.5)||cragF(x,z)<.6)continue;if(CT.some(q=>Math.hypot(q[0]-x,q[2]-z)<3.2))continue;CT.push([x,hgt(x,z)-.15,z,R(.45,.95),R(0,6),[0x4a6a3e,0x56743e,0x3e5a3a,0x5e6e3a][i%4]]);}
 trees(P,CT);
 const bushG=new THREE.IcosahedronGeometry(1,1);scatInk(P,bushG,LM(0xffffff,{map:TX.leaf,flatShading:true}),420,()=>{const a=R(0,6.283),r=R(27.5,52),x=Math.sin(a)*r,z=Math.cos(a)*r;if(sqd(x,z)<27.2||road(x,z)[0]<3.8||!clearC(x,z,2.5))return null;return[x,hgt(x,z)+.15,z,R(.5,1.2),R(0,6),[0x4e6e42,0x5a7646,0x446240,0x6a7a48][Math.floor(R(0,4))],R(.6,.9)];});
 scatInk(P,rockG[2],LM(0xffffff,{map:stoneTx,flatShading:true}),160,()=>{const a=R(0,6.283),r=R(27.5,46),x=Math.sin(a)*r,z=Math.cos(a)*r;if(sqd(x,z)<27.4||road(x,z)[0]<4||!clearC(x,z,2.5))return null;return[x,hgt(x,z)-.1,z,R(.35,.9),R(0,6),[0x9a96a2,0x8a8894,0xa8a4ae][Math.floor(R(0,3))],R(.7,1.1)];});
 const moatPt=(u,w,sd)=>sd<2?[u,(sd?1:-1)*(23.6+w)]:[(sd===2?1:-1)*(23.6+w),u];const LP=[];
 for(let cI=0;cI<46;cI++){const sd=cI%4,u0=R(-21,21),w0=R(-1.3,1.3);for(let k=0;k<7;k++){const[x,z]=moatPt(u0+R(-1.6,1.6),cl(w0+R(-.8,.8),-1.9,1.9),sd);if(Math.abs(x)<3.6&&z>0)continue;LP.push([x,MW+.035+k*.001,z,R(.35,.75),R(0,6.3),[0x5a8a3e,0x6a9a46,0x4a7a3a,0x7aa04e][k%4],1,R(-.06,.06),R(-.06,.06)]);}}
 for(let k=0;k<22;k++){const z=R(-10,12),x=-23.7+(rnd()<.5?-1:1)*R(.9,2);LP.push([x,MW+.04,z,R(.35,.65),R(0,6.3),[0x5a8a3e,0x6a9a46,0x4a7a3a][k%3],1,R(-.05,.05),0]);}
 scatInk(P,new THREE.CylinderGeometry(.5,.5,.025,18,1,false,.3,2*PI-.6),LM(0xffffff,{map:TX.leaf}),LP.length,i=>LP[i]);
 const LF=LP.filter((_,i)=>i%4===1);const petal=new THREE.ConeGeometry(.12,.16,7,1,true).rotateX(PI);scat(P,petal.clone().translate(0,.1,0),LM(0xffffff,{side:THREE.DoubleSide}),LF.length,i=>[LF[i][0]+.1,LF[i][1],LF[i][2],1.2,0,[0xffc8dc,0xffffff,0xff9ab8][i%3]],0);scat(P,new THREE.SphereGeometry(.045,6,4),LM(0xffd040),LF.length,i=>[LF[i][0]+.1,LF[i][1]+.08,LF[i][2],1,0,0xffffff],0);
 const RD=[];for(let k=0;k<160;k++){const sd=k%4,[x,z]=moatPt(R(-23,23),(rnd()<.5?-1:1)*R(1.9,2.5),sd);if(Math.abs(x)<4&&z>0)continue;for(let q=0;q<5;q++)RD.push([x+R(-.4,.4),MW-.1,z+R(-.4,.4),R(.8,1.4),R(0,6),0xffffff,1,R(-.08,.08),R(-.08,.08)]);}
 scat(P,new THREE.CylinderGeometry(.012,.025,1.5,4).translate(0,.75,0),LM(0x6a7a40),RD.length,i=>RD[i],0);scat(P,new THREE.CylinderGeometry(.05,.05,.26,6).translate(0,1.42,0),LM(0x5a3a22),RD.length,i=>RD[i],0);
 scat(P,tuftG,tuftM,900,()=>{const sd=Math.floor(R(0,4)),[x,z]=moatPt(R(-24,24),(rnd()<.5?-1:1)*R(1.7,2.6),sd);if(Math.abs(x)<4&&z>0)return null;return[x,MW-.05,z,R(2.2,3.4),R(0,6.3),[0x6a8a48,0x7a9a50,0x5a7a40][Math.floor(R(0,3))],R(1,1.6)];},0);
 scat(P,new THREE.CylinderGeometry(.015,.03,1.3,4).translate(0,.65,0),LM(0x7a8a50),700,()=>{const s=Math.floor(R(0,4)),u=R(-24,24),w=(rnd()<.5?-1:1)*R(1.8,2.5);const x=s<2?u:(s===2?1:-1)*(23.6+w),z=s<2?(s?1:-1)*(23.6+w):u;if(Math.abs(x)<4&&z>0)return null;return[x,MW-.2,z,R(.7,1.3),0,0xffffff,1,R(-.25,.25),R(-.25,.25)];},0);

 // roadside: kerb stones and bushes along the climbing road, small rocks + bushes on the crag slopes
 scatInk(P,rockG[1],LM(0xffffff,{map:stoneTx,flatShading:true}),900,i=>{const p=RP[Math.floor(R(0,250))],q=RP[Math.min(399,RP.indexOf(p)+1)],dx=q[0]-p[0],dz=q[2]-p[2],L=Math.hypot(dx,dz)||1,sd=rnd()<.5?-1:1,o=R(2.9,3.6),x=p[0]-dz/L*sd*o,z=p[2]+dx/L*sd*o;if(sqd(x,z)<27.5||Math.abs(z-rz(x))<6||!clearN(x,z,.9))return null;return[x,hgt(x,z)+.02,z,R(.22,.5),R(0,6),[0xa8a296,0x9a948a,0xb6aea0][Math.floor(R(0,3))],R(.6,1)];});
 scatInk(P,new THREE.IcosahedronGeometry(1,1),LM(0xffffff,{map:TX.leaf,flatShading:true}),700,()=>{const a=R(0,6.283),r=R(44,90),x=Math.sin(a)*r,z=Math.cos(a)*r;if(road(x,z)[0]<4.2||Math.abs(z-rz(x))<6||!clearN(x,z,1.8)||cragF(x,z)>.97)return null;return[x,hgt(x,z)+.1,z,R(.5,1.3),R(0,6),[0x4e6e42,0x5a7646,0x446240,0x6a7a48][Math.floor(R(0,4))],R(.6,.9)];});
 grass(P,5000,[-40,40,25,110],hgt,()=>[0x6a7a4e,0x5a7048,0x7a8a58][Math.floor(R(0,3))],{skip:(x,z)=>{const rd=road(x,z)[0];return rd<2.7||rd>6||sqd(x,z)<27;},s:1.3});
 // ---------- foreground dressing near every ground cam (low, to the sides, never over the subject)
 const FR=[],FB=[],FT=[],FF=[],FS=[];
 for(const[k,c]of Object.entries(cams)){if(k==='stormWide'||k==='wallWalk')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,gy=(x,z)=>{const q=sqd(x,z);return q<=20.4?CY+.12:hgt(x,z);},h=Math.max(.8,p[1]-gy(p[0],p[2]));
  for(const m of[1.1,1.45,1.9,2.5])for(const sd of[-1,1]){const d=h/.42*m,lat=sd*d*R(.15,.28),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat,q=sqd(x,z);if(q>20.2&&q<27.4)continue;const y=gy(x,z),sc=d*.055;
   if(q<=20.4){FS.push([x,y,z,sc*R(.5,.9),R(0,6),[0x8a8488,0x9a9290,0x7a7478][Math.floor(R(0,3))],R(.5,.8)]);for(let t=0;t<5;t++)FT.push([x+R(-.5,.5)*sc*4,y,z+R(-.5,.5)*sc*4,R(.6,1),R(0,6),[0xd8b45a,0xc8a04a,0xb89a5a][t%3],R(.6,1)]);continue;}
   if(rnd()<.6)FR.push([x,y-.05,z,sc*R(.8,1.5),R(0,6),[0x9a96a2,0x8a8894,0xa8a4ae][Math.floor(R(0,3))],R(.5,.85)]);FB.push([x+R(-.4,.4),y+.05,z+R(-.4,.4),Math.min(.9,sc*R(1.2,2)),R(0,6),[0x4e6e42,0x5a7646,0x446240][Math.floor(R(0,3))],R(.6,.9)]);
   for(let t=0;t<8;t++)FT.push([x+R(-1,1)*sc*6,y,z+R(-1,1)*sc*6,R(1.4,2.4),R(0,6),[0x6a8a48,0x7a9a50,0x5a7a40][t%3],R(.9,1.4)]);if(m>1.2)for(let t=0;t<7;t++)FF.push([x+R(-1,1)*sc*5,y-.12,z+R(-1,1)*sc*5,R(.9,1.4),0,[0xe8e0ff,0xc8a8ff,0xffe08a,0xff9ab8][t%4]]);}}}
 scatInk(P,rockG[1],LM(0xffffff,{map:stoneTx,flatShading:true}),FR.length,i=>FR[i]);scatInk(P,new THREE.IcosahedronGeometry(1,1),LM(0xffffff,{map:TX.leaf,flatShading:true}),FB.length,i=>FB[i]);
 scatInk(P,new THREE.DodecahedronGeometry(1,0),LM(0xffffff,{map:stoneTx,flatShading:true}),FS.length,i=>FS[i]);scat(P,tuftG,tuftM,FT.length,i=>FT[i],0);scat(P,flowerG,flowerM,FF.length,i=>FF[i],0);
 // ---------- life: moon halo, lightning, crows, flags, fire ----------
 const md=new THREE.Vector3(-.16,.27,-.95).normalize();const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTx,color:0x9ab4e8,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,opacity:.26}));halo.position.copy(md.clone().multiplyScalar(640));halo.scale.set(120,120,1);halo.renderOrder=5;P.add(halo);
 const moonTx=ctex(256,256,(x)=>{const g=x.createRadialGradient(118,112,10,128,128,96);g.addColorStop(0,'#f2f2f4');g.addColorStop(.7,'#d4d8e4');g.addColorStop(1,'#a4acc4');x.fillStyle=g;x.beginPath();x.arc(128,128,96,0,7);x.fill();for(let i=0;i<14;i++){const a=R(0,6.28),r=R(0,70),cx=128+Math.cos(a)*r,cy=128+Math.sin(a)*r,rr=R(5,18);x.fillStyle='rgba(110,118,150,.42)';x.beginPath();x.arc(cx,cy,rr,0,7);x.fill();x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.arc(cx-rr*.25,cy-rr*.25,rr*.6,0,7);x.fill();}const h=x.createRadialGradient(128,128,96,128,128,128);h.addColorStop(0,'rgba(200,215,250,.28)');h.addColorStop(1,'rgba(220,230,255,0)');x.fillStyle=h;x.beginPath();x.arc(128,128,128,0,7);x.fill();});
 const moonS=new THREE.Sprite(new THREE.SpriteMaterial({map:moonTx,color:0xbcc2d2,transparent:true,depthWrite:false,fog:false}));moonS.position.copy(md.clone().multiplyScalar(620));moonS.scale.set(34,34,1);moonS.renderOrder=6;P.add(moonS);
 const gapTx=ctex(128,128,(x)=>{const g=x.createRadialGradient(64,64,10,64,64,64);g.addColorStop(0,'rgba(40,64,110,.9)');g.addColorStop(.5,'rgba(40,64,110,.55)');g.addColorStop(1,'rgba(40,64,110,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
 const gapS=new THREE.Sprite(new THREE.SpriteMaterial({map:gapTx,transparent:true,depthWrite:false,fog:false}));gapS.position.copy(md.clone().multiplyScalar(630));gapS.scale.set(110,84,1);gapS.renderOrder=4;P.add(gapS);
 const crows=birds(P,9,[0,0,0],50,CY+30,0x14141c,1.6);
 const H0=2.2;
 S.tick=t=>{crows(t);for(const[s,d]of[[moonS,440],[halo,452],[gapS,458]]){s.position.copy(camera.position).addScaledVector(md,d);}
pools.forEach((m,j)=>m.material.opacity=(j>=TD.length?.28:.34)*(.88+.08*Math.sin(t*11+j*1.7)+.05*Math.sin(t*19+j)));const fl=Math.max(0,1-Math.abs(fr(t/9.3)-.62)*40)+.6*Math.max(0,1-Math.abs(fr(t/9.3)-.655)*60);hemi.intensity=H0+fl*1.1;
  fires.forEach(([f,f2,g1,g2,ph])=>{const k=.82+.12*Math.sin(t*13+ph)+.08*Math.sin(t*23+ph*2);f.scale.set(1,k*1.1,1);f2.scale.set(1,k,1);g1.material.opacity=.55+.25*k;g2.material.opacity=.7+.2*k;});
  PLs.forEach(([l,i],j)=>l.intensity=i*(.85+.1*Math.sin(t*11+j)+.06*Math.sin(t*19+j*3)));
  flags.forEach(([m,a,s,ph])=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=a[i*3];p.array[i*3+2]=Math.sin(x*2.6/s-t*7+ph)*.16*x+Math.sin(x*5/s-t*11)*.04*x;p.array[i*3+1]=a[i*3+1]-x*.05;}p.needsUpdate=true;m.geometry.computeVertexNormals();});
  smokes.forEach(f=>f(t));};
  S.cams=cams;
 S.orbit={c:[0,CY+5,0],r:66,h:17};
});
