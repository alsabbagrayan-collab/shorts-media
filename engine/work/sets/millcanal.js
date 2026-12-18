// ===== MILLCANAL: overcast spring morning with soft drizzle. Tall red-brick mills with rows of windows and smoking chimneys beside a canal with a working lock, a painted narrowboat drifting, a big turning waterwheel, cobbled towpath, humpback stone bridge, blossom trees and fresh spring green.
defSet('millcanal',{title:'Mill Canal',desc:'Overcast spring morning in light drizzle: tall red-brick cotton mills with rows of windows and smoking chimneys, a canal with a working lock (mitre gates, black-and-white balance beams), a painted narrowboat drifting up the pound, a big wooden waterwheel turning under a flume, wet cobbled towpath with puddles and lamps, a humpback stone bridge, lock-keeper cottage, blossom trees, daffodils and terraced houses on the green hill.',
 pal:['#a8483a muted brick red','#1f5a3a bottle green','#f2e6c8 cream','#8a9098 wet grey','#f4c0d0 blossom pink'],
 mood:{sun:0xf4eee6,si:1.7,sd:[-.45,.55,.6],h:2.0,hc:0xdae2ea,hg:0x7a8a6a,fog:0xc4cac8,fn:45,ff:360,tint:[.99,1,1.02],ink:.85,css:'saturate(1.14) contrast(1.06) brightness(1.04)',warm:'rgba(255,225,200,.05)',leak:.15,rays:.1},
 sky:{top:0x6e7c94,mid:0x9ea8b6,hor:0xc8cecf,sun:[-.45,.55,.6],sunC:0xfff4e4,sunSize:.7,glow:.25,cl:{c:0xeceef0,shade:0x8a929e,cover:.78,cover2:.62,speed:1.3,scale:1.1,soft:.25},
  ranges:[{c:0x8a9a92,h:44,r:640,rough:.7},{c:0x7a8c80,h:30,r:570,rough:1}]},
 weather:'rain',wx:{n:2200,op:.26,fall:11}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const UP=-.7,CH=-1.9,LO=-2.4,BED=-3.2,BRZ=-34,WZ=-22;
 const deck=x=>3.4*(1-(x/16)**2);
 const VAL=window.MC_VALLEY,VSK=window.MC_SKIP;
 const hgt=(x,z)=>{const h=hgt0(x,z);if(!VAL)return h;const f=VAL(x,z),k=2.5,d=h-f;return d<-k?h:d>k?f:(h+f)/2-(d*d/(4*k)+k/4);};// optional valley floor (window.MC_VALLEY): the ground takes the smooth minimum
 const hgt0=(x,z)=>{const ax=Math.abs(x);if(ax<4.05&&Math.abs(z)<430)return BED;if(x>4.6&&x<8.6&&z>-28.5&&z<-15.5)return -3;
  let y=.02*nz(x*4,z*4,2);if(x<-9)y+=ss(-9,-30,x)*((-x-9)*.32)+ss(-30,-90,x)*((-x-30)*.18);if(x>34)y+=(x-34)*.06;
  y+=ss(120,430,Math.hypot(x,z))*(24+14*nz(x*.25,z*.25,.7))*ss(10,40,ax+Math.max(0,Math.abs(z)-180)*.35);return y*(1-ss(470,555,Math.max(ax,Math.abs(z))));};
 // ---------- materials ----------
 const wb=(w,h,d,s=2.5)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*D[f][0]/s,uv.getY(i)*D[f][1]/s);}return g;};
 const brickT=ctex(256,256,(x,w,h)=>{x.fillStyle='#8a7a6a';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let q=-1;q<9;q++){const v=R(.8,1.06);x.fillStyle=`rgb(${168*v|0},${74*v|0},${58*v|0})`;x.fillRect(q*32+(r%2)*16+1,r*16+1,30,14);}for(let i=0;i<40;i++){x.fillStyle=`rgba(40,30,30,${R(.05,.15)})`;x.fillRect(rnd()*w,0,R(4,14),h);}},[1,1]);
 const brickB=LM(0xffffff,{map:brickT}),stoneT=ctex(256,256,(x,w,h)=>{x.fillStyle='#7a7670';x.fillRect(0,0,w,h);for(let r=0;r<6;r++)for(let q=-1;q<5;q++){const v=R(.85,1.08);x.fillStyle=`rgb(${168*v|0},${162*v|0},${150*v|0})`;x.fillRect(q*64+(r%2)*32+2,r*43+2,60,39);}},[1,1]);
 const stoneB=LM(0xffffff,{map:stoneT}),wetStone=LM(0x9a9890,{map:stoneT}),copeM=LM(0xd8d2c4,{map:stoneT});
 const slateW=GL(0x3e4452,.75,.04,{map:rep(TX.tiles,1,1)}),mcCobT=ctex(256,256,(x,w,h)=>{x.fillStyle='#5e5850';x.fillRect(0,0,w,h);for(let j=0;j<9;j++)for(let i=0;i<9;i++){const cx=i*29+(j%2)*14+R(-3,3),cy=j*29+R(-3,3),r=R(10,13),v=R(120,175)|0;x.fillStyle=`rgb(${v},${v-6|0},${v-16|0})`;x.beginPath();x.ellipse(cx,cy,r,r*.8,R(0,3),0,7);x.fill();x.fillStyle='rgba(255,255,255,.06)';x.beginPath();x.ellipse(cx-2,cy-3,r*.5,r*.3,0,0,7);x.fill();}},[1,1]),cobM=GL(0xd0c8bc,.45,.05,{map:mcCobT}),puddleT=ctex(128,128,(x,w,h)=>{x.filter='blur(7px)';x.fillStyle='rgba(255,255,255,.95)';for(let i=0;i<5;i++){x.beginPath();x.ellipse(64+R(-20,20),64+R(-12,12),R(16,30),R(10,20),R(0,3),0,7);x.fill();}}),puddleM=GL(0x2c343c,.03,.25,{alphaMap:puddleT,transparent:true,depthWrite:false,envMapIntensity:.9,polygonOffset:true,polygonOffsetFactor:-2});
 const gateW=GL(0x3a3028,.5,.05,{map:TX.wood}),white=GL(0xf4f2ea,.35),black=GL(0x1c1c20,.35,.3),iron=GL(0x2a2e34,.4,.5),brass=GL(0xf0b429,.2,.85),green=GL(0x1f5a3a,.3,.05),red=GL(0xb8322a,.3),cream=GL(0xf2e6c8,.35),wdM=LM(0xa88a68,{map:TX.wood});
 // ---------- cameras ----------
 const cams={
  lockLow:[[-5.4,.55,-13.5],[-5,.6,-11],[0,.1,-6],[.6,.3,-5],40,16],
  boatGlide:[[-6.2,1.7,-70],[-6.2,1.8,-61],[0,1,-54],[0,1.2,-46],44,14],
  wheelPush:[[-6.4,2,-14.5],[-3.4,2.3,-18.5],[6.5,1.8,-22],[6.5,2,-22],42,14],
  millCrane:[[-7,1.4,24],[-7.5,16,30],[0,1,4],[10,16,-6],46,10],
  towpathWalk:[[-6.2,1.65,-12],[-6.2,1.7,-25],[-3,2,-40],[-2,2.2,-54],46,12],
  bridgeTop:[[-9.5,3.9,-33.4],[-3,5,-33.4],[0,-.4,-6],[1,0,4],44,12],
  puddleLow:[[-7.6,.4,-9],[-7.2,.45,-12],[-4,1.2,-26],[-2,1.6,-34],40,16],
  highWide:[[-46,30,38],[-36,36,32],[6,3,-14],[6,3,-18],46,8]};
 const KEEP=[];for(const c of Object.values(cams))if(c[0][1]<15)for(let u=0;u<=1.001;u+=.25){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,70);KEEP.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const clearC=(x,z,r=3)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 const BLD=[];const inB=(x,z,m=0)=>BLD.some(([a,b,c,d])=>x>a-m&&x<b+m&&z>c-m&&z<d+m);
 // ---------- ground ----------
 const gcol=(x,z,y,s)=>{const ax=Math.abs(x);if(ax<4.2)return 0x5a5e58;if(s>.5)return 0x6a7a5a;const m=nz(x*2,z*2,2);if(x>4&&x<34)return m>.3?0x7a8060:0x6a8a4a;if(x<-8.6&&x>-11)return 0x6a9a3e;
  return m>.5?0x7ab84a:m>0?0x6aaa42:m>-.5?0x5e9e3c:0x86c052;};
 const fT=(o)=>{const n=o.n||380,A=o.A||560,k=o.k||7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+(o.cx||0),z=f(p.getZ(i))+(o.cz||0);p.setXYZ(i,x,o.h(x,z),z);uv.setXY(i,x/o.ts,z/o.ts);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.94+.12*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=o.tex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;return m;};
 fT({h:hgt,ts:4,tex:TX.grass,col:gcol});
 // water: upper pound, lock chamber (emptying), lower pound, wheel pit
 const wo={deep:0x2a3a3a,shal:0x4a6a62,sky:0xb8c4c8,rs:1.4,amp:1.4,glint:0};
 water(P,8.2,600,[0,UP,-306],wo);water(P,5.3,22,[0,CH,5],wo);water(P,8.2,600,[0,LO,316],wo);water(P,3.8,12.6,[6.6,-2.3,-22],{...wo,amp:2.5});
 const b=new Bld();
 // canal walls + coping both sides to the horizon, lock chamber masonry
 for(const s of[-1,1])for(let z=-420;z<420;z+=12){if(s>0&&z+12>-28.5&&z<-15.5){b.a(wb(.4,3.3,12),wetStone,[s*4.2,BED+1.65,z+6]);continue;}b.a(wb(.4,3.3,12),wetStone,[s*4.2,BED+1.65,z+6]);b.a(wb(.7,.24,12,1.2),copeM,[s*4.25,.1,z+6]);}
 for(const s of[-1,1]){b.a(wb(1.5,3.4,22.4),wetStone,[s*3.3,BED+1.7,5]);b.a(wb(1.9,.26,22.4,1.2),copeM,[s*3.45,.12,5]);}
 // mitre gates with balance beams and paddle gear
 const GATES=[];const gate=(zg,bot)=>{for(const sx of[-1,1]){const hx=sx*2.6,dx=-hx,dz=-.9,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,ry=Math.atan2(-uz,ux),cx=hx+dx/2,cz=zg+dz/2,H=.45-bot;
   b.box(L+.05,H,.32,gateW,[cx,bot+H/2,cz],[0,ry,0]);for(let k=0;k<4;k++)b.box(L+.08,.1,.36,black,[cx,bot+.4+k*(H-.5)/3,cz],[0,ry,0]);b.box(L+.1,.12,.5,white,[cx,.5,cz],[0,ry,0]);
   for(const q of[.3,.8])b.box(.06,.9,.06,iron,[hx+ux*L*q,.95,zg+uz*L*q]);b.box(L*.6,.05,.05,iron,[hx+ux*L*.55,1.38,zg+uz*L*.55],[0,ry,0]);
   const bx=hx-ux*2.9,bz=zg-uz*2.9;b.box(5.8,.38,.38,gateW,[bx,.82,bz],[0,ry,0]);b.box(1.2,.4,.4,white,[hx-ux*5.4,.82,zg-uz*5.4],[0,ry,0]);b.box(.9,.4,.4,black,[hx-ux*4.4,.82,zg-uz*4.4],[0,ry,0]);
   b.box(.3,.4,.7,iron,[hx+ux*.9,.75,zg+uz*.9]);b.cyl(.05,.05,.8,iron,[hx+ux*.9,1.3,zg+uz*.9]);b.box(.5,.05,.05,iron,[hx+ux*.9,1.5,zg+uz*.9],[0,ry,0]);
   for(let k=0;k<6;k++)b.box(.5,.08,.9,copeM,[hx-ux*(1.5+k*.8)+sx*0,.03,zg-uz*(1.5+k*.8)],[0,ry+PI/2,0]);GATES.push([hx,zg]);}};
 gate(-6,-2.3);gate(16,BED);
 // humpback stone bridge with towpath arch, cobbled deck and parapets
 {const sh=new THREE.Shape();sh.moveTo(-16,-3.2);sh.lineTo(-8.6,-3.2);sh.lineTo(-8.6,UP);for(let i=0;i<=24;i++){const a=PI-i/24*PI;sh.lineTo(-2.2+6.4*Math.cos(a),UP+3.3*Math.sin(a));}sh.lineTo(4.2,-3.2);sh.lineTo(16,-3.2);for(let i=0;i<=32;i++){const x=16-i;sh.lineTo(x,deck(x));}
  const g=new THREE.ExtrudeGeometry(sh,{depth:5,bevelEnabled:false}).translate(0,0,-2.5);b.a(g,LM(0xffffff,{map:rep(stoneT,.3,.3)}),[0,0,BRZ]);
  for(let i=0;i<=24;i++){const a=PI-i/24*PI;for(const e of[-2.55,2.55])b.box(.5,.55,.25,copeM,[-2.2+6.85*Math.cos(a),UP+3.75*Math.sin(a),BRZ+e],[0,0,a-PI/2]);}
  for(let x=-16;x<16;x+=1){const y0=deck(x),y1=deck(x+1),an=Math.atan2(y1-y0,1);b.a(wb(1.02,.12,4.2,1.1),cobM,[x+.5,(y0+y1)/2+.04,BRZ],[0,0,an]);for(const e of[-2.3,2.3]){b.a(wb(1.04,1,.45,1.2),stoneB,[x+.5,(y0+y1)/2+.5,BRZ+e],[0,0,an]);b.box(1.06,.16,.56,copeM,[x+.5,(y0+y1)/2+1.06,BRZ+e],[0,0,an]);}}}
 // ---------- mills ----------
 const LAMP=[];const mill=(x0,x1,z0,z1,H,fl,o={})=>{const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;b.a(wb(w,H,d),brickB,[cx,H/2,cz]);b.a(wb(w+.3,.5,d+.3,1.2),copeM,[cx,H+.05,cz]);b.a(wb(w+.2,.4,d+.2,1.2),copeM,[cx,H*.02+.2,cz]);
  const fh=H/fl,win=(px,py,pz,ry)=>{const lit=rnd()<.3;b.box(1.3,fh*.55,.1,lit?WIN.lit:WIN.day,[px,py,pz],[0,ry,0]);b.box(1.6,.22,.3,copeM,[px-Math.sin(ry)*0,py+fh*.3,pz],[0,ry,0]);b.box(1.5,.14,.34,copeM,[px,py-fh*.3,pz],[0,ry,0]);};
  for(let f=0;f<fl;f++){const y=f*fh+fh*.5;for(let z=z0+2;z<z1-1;z+=3){if(o.hoist!=null&&Math.abs(z-o.hoist)<1.6)continue;win(x0-.05,y,z,PI/2);win(x1+.05,y,z,PI/2);}for(let x=x0+2;x<x1-1;x+=3){win(x,y,z0-.05,0);win(x,y,z1+.05,0);}}
  for(let z=z0;z<=z1;z+=6)b.a(wb(.5,H,.6),brickB,[x0-.2,H/2,z]);
  const rh=o.rh||w*.3,tri=new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(0,rh),new THREE.Vector2(w/2,0)]);b.a(new THREE.ExtrudeGeometry(tri,{depth:d,bevelEnabled:false}).translate(0,0,-d/2),brickB,[cx,H+.3,cz]);
  const hs=w/2+.5,an=Math.atan2(rh,hs),sw=Math.hypot(hs,rh);for(const q of[-1,1])b.a(wb(sw,.22,d+.8,1.6).rotateZ(-q*an).translate(q*hs/2,rh/2,0),slateW,[cx,H+.35,cz]);b.box(.3,.3,d+.8,copeM,[cx,H+.35+rh,cz]);
  if(o.hoist!=null){for(let f=0;f<fl;f++){b.box(1.6,fh*.7,.12,GL(0x1f5a3a,.4,0,{map:rep(TX.wood,1,1)}),[x0-.06,f*fh+fh*.45,o.hoist],[0,PI/2,0]);}b.a(wb(2.6,3,3),brickB,[x0-.8,H+1.2,o.hoist]);b.a(new THREE.ConeGeometry(2.4,1.6,4).rotateY(PI/4),slateW,[x0-.8,H+3.5,o.hoist]);
   b.box(3.4,.3,.3,wdM,[x0-2.2,H-.4,o.hoist]);b.cyl(.025,.025,5,iron,[x0-3.7,H-3,o.hoist]);b.box(.9,.9,.9,LM(0xd8c8a0),[x0-3.7,H-5.8,o.hoist]);}
  BLD.push([x0,x1,z0,z1]);};
 mill(8,22,-6,40,20,5,{hoist:17});mill(9,23,48,84,15,4,{rh:3.5});mill(10,26,-112,-62,18,5,{hoist:-87});mill(-34,-20,-120,-84,16,4);
 const chim=(x,z,H)=>{b.a(new THREE.CylinderGeometry(1.1,1.8,H,4).rotateY(PI/4),LM(0xffffff,{map:rep(brickT,2,12)}),[x,H/2,z]);b.a(new THREE.CylinderGeometry(1.5,1.3,1.2,4).rotateY(PI/4),copeM,[x,H+.3,z]);for(const y of[H*.35,H*.7])b.a(new THREE.CylinderGeometry(1.75-y/H*.7,1.75-y/H*.7,.3,4).rotateY(PI/4),black,[x,y,z]);BLD.push([x-2,x+2,z-2,z+2]);return[x,H+1,z];};
 const CHM=[chim(27,12,40),chim(29,-90,36),chim(-38,-128,32),chim(27,70,30)];
 // wheel house (old stone mill) + flume
 {b.a(wb(8,9,16),stoneB,[13,4.5,WZ]);const tri=new THREE.Shape([new THREE.Vector2(-4,0),new THREE.Vector2(0,3),new THREE.Vector2(4,0)]);b.a(new THREE.ExtrudeGeometry(tri,{depth:16,bevelEnabled:false}).translate(0,0,-8),stoneB,[13,9,WZ]);
  for(const q of[-1,1])b.a(wb(5.3,.2,16.8,1.6).rotateZ(-q*.64).translate(q*2.15,1.5,0),slateW,[13,9.05,WZ]);for(const z of[-27,-17])for(const y of[3,6.5]){b.box(.1,1.4,1.1,rnd()<.5?WIN.lit:WIN.day,[8.97,y,z]);b.box(.3,.15,1.4,copeM,[8.9,y-.78,z]);}
  b.a(wb(1,3.2,12.6),wetStone,[4.85,-1.5,WZ]);for(const z of[-28.6,-15.4])b.a(wb(4,3.2,.5),wetStone,[6.6,-1.5,z]);b.a(wb(1,.25,12.6,1.2),copeM,[4.85,.12,WZ]);
  b.box(3,.5,1.7,wdM,[7.6,5.75,WZ]);for(const s of[-.8,.8])b.box(3,.7,.1,wdM,[7.6,6.1,WZ+s]);for(const x of[6.6,8.4])b.box(.2,5.6,.2,wdM,[x,2.9,WZ+.95]);BLD.push([8.6,17,-30,-14]);}
 // lock-keeper cottage + garden wall
 gable(b,-15,0,4,7,5,3,LM(0xf2e6c8,{map:rep(stoneT,.4,.4)}),slateW,PI/2,{door:0,chim:1,winM:WIN.lit});BLD.push([-18,-12,.5,7.5]);
 for(let z=-2;z<12;z+=1)b.a(wb(.4,.9,1.02,1.2),stoneB,[-10.5,hgt(-10.5,z)+.45,z]);
 // terraced houses on the hill (west) and beyond the mills (east)
 {const walls=[LM(0xa8483a),LM(0xb85a48),LM(0xf2e6c8),LM(0x98503e)];for(let r=0;r<6;r++){const x=-30-r*11;for(let z=-150;z<150;z+=6.2){if(Math.abs(z+30)<6||rnd()<.08||inB(x,z,4))continue;const y=hgt(x,z);b.box(6,3,5.6,stoneB,[x,y-1.3,z]);gable(b,x,y,z,5.6,6,5.4,walls[(r+Math.floor(z/6.2))&3],slateW,PI/2,{door:0,chim:1,winM:rnd()<.3?WIN.lit:WIN.day,rh:2});}}
  for(let r=0;r<3;r++){const x=36+r*12;for(let z=-140;z<140;z+=6.4){if(rnd()<.1)continue;const y=hgt(x,z);b.box(6,3,5.6,stoneB,[x,y-1.3,z]);gable(b,x,y,z,5.6,6,5.4,walls[(r+Math.floor(z/6.4))&3],slateW,-PI/2,{door:0,chim:1,winM:rnd()<.3?WIN.lit:WIN.day,rh:2});}}}
 // towpath + wharf: wet cobbles, puddles, lamps, bollards, benches
 for(const[x0,x1]of[[-8.6,-4.4],[4.4,8]])for(let z=-300;z<300;z+=10){if(x0>0&&(z+10>-28.6&&z<-15.4))continue;if(Math.abs(z+5-BRZ)<3&&x0>0)continue;b.a(wb(x1-x0,.06,10,1.1),cobM,[(x0+x1)/2,.03,z+5]);}
 const lamp=(x,z)=>{b.cyl(.08,.12,4,black,[x,2,z],null,8);b.cyl(.22,.26,.4,black,[x,.2,z],null,8);b.box(.42,.55,.42,GL(0xfff0c8,.2,0,{emissive:0xffd890,emissiveIntensity:.7}),[x,4.25,z]);b.cyl(0,.36,.35,black,[x,4.7,z],null,4);b.box(.7,.05,.05,black,[x,3.7,z]);LAMP.push(glow(P,[x,4.25,z],0xffd890,1.8,.6));};
 for(let z=-90;z<90;z+=18)lamp(-8.2,z);lamp(5,-3);lamp(5,44);
 for(let z=-60;z<80;z+=9){b.cyl(.2,.25,.5,black,[-4.8,.25,z],null,10);b.sph(.22,black,[-4.8,.55,z]);}
 const PD=[];for(let i=0;i<16;i++){const x=rnd()<.8?R(-7.8,-5.2):R(5.2,7.4),z=R(-80,80);if(x>0&&z>-29&&z<-15)continue;PD.push([x,.07,z,R(.9,1.6),R(0,6),0xffffff]);}
 PD.push([-6.6,.07,-17.2,1.3,.4,0xffffff],[-7.1,.07,-23.5,1.1,2,0xffffff],[-6.4,.07,-9.6,.9,1.2,0xffffff]);
 const pm=scat(P,new THREE.PlaneGeometry(2.4,1.5).rotateX(-PI/2),puddleM,PD.length,i=>PD[i],0);if(pm)pm.renderOrder=1;
 {const lan=b;lan.cyl(.13,.16,.95,wdM,[-4.05,.6,-10.6],null,10);lan.cyl(.17,.17,.08,black,[-4.05,1.1,-10.6],null,10);for(const y of[.86])lan.tor(.16,.035,LM(0xd8c090),[-4.05,y,-10.6],[PI/2,0,0]);
  for(let k=0;k<5;k++)lan.tor(.08+k*.055,.04,LM(0xd8c090),[-3.25,.29,-9.7],[PI/2,0,0]);lan.cyl(.03,.03,1.4,LM(0xd8c090),[-3.7,.27,-10.2],[0,.85,PI/2],6);
  lan.box(.26,.36,.26,black,[-3.0,.45,-11.4]);lan.box(.2,.28,.2,GL(0xffe0a0,.2,0,{emissive:0xffc060,emissiveIntensity:1}),[-3.0,.45,-11.4]);lan.cyl(0,.2,.14,black,[-3.0,.7,-11.4],null,4);lan.tor(.07,.015,black,[-3.0,.82,-11.4]);LAMP.push(glow(P,[-3.0,.46,-11.4],0xffc070,.9,.7));
  for(const z of[-12.6,-8.4])lan.tor(.1,.025,iron,[-3.96,.15,z],[0,PI/2,0]);}
 {const TQ=[];for(let i=0;i<260;i++){const z=R(-16,-5),x=rnd()<.6?R(-4.75,-4.35):R(-4.4,-2.4);TQ.push([x,.24*(x>-4.4)+(x<=-4.4?.06:0),z,R(.35,.75)*(x>-4.4?.6:1),R(0,6),[0x6aa83e,0x7ab84a,0x5a9834,0x8cc858][i%4]]);}scat(P,tuftG,tuftM,TQ.length,i=>TQ[i],0);
  }
 const bench=(x,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),q=(a,h,d)=>[x+a*c+d*s,h,z-a*s+d*c];for(const a of[-.8,.8]){b.box(.08,.45,.5,black,q(a,.22,0),[0,ry,0]);b.box(.08,.5,.06,black,q(a,.7,-.24),[0,ry,0]);}for(let k=0;k<3;k++)b.box(1.9,.05,.13,green,q(0,.47,-.17+k*.15),[0,ry,0]);for(let k=0;k<2;k++)b.box(1.9,.12,.04,green,q(0,.72+k*.18,-.26),[0,ry,0]);};
 bench(-8.3,-17,-PI/2);bench(-8.3,24,-PI/2);
 for(const[x,z]of[[6,2],[6.6,2.8],[6.2,3.7],[5.6,50],[6.4,50.6]]){b.cyl(.32,.32,.9,GL(0x6a4a2a,.5),[x,.45,z],null,14);for(const y of[.2,.7])b.tor(.33,.03,black,[x,y,z],[PI/2,0,0]);}
 for(const[x,z]of[[7,8],[7,9.2],[6.6,46]])b.box(1,.9,1,LM(0xd8c8a0),[x,.45,z],[0,R(0,1),0]);
 b.done(P,INK1,[WIN.day,WIN.lit,puddleM]);
 // ---------- waterwheel (turns) + falling water ----------
 const wheel=G(P,[6.5,1.2,WZ]);{const q=new Bld(),R0=3.8;for(const s of[-.8,.8]){q.tor(R0,.1,wdM,[s,0,0],[0,PI/2,0]);q.tor(R0-.7,.08,wdM,[s,0,0],[0,PI/2,0]);for(let k=0;k<8;k++){const a=k/8*PI*2;q.box(.12,R0*2-.2,.14,wdM,[s,0,0],[a,0,0]);}}
  for(let k=0;k<24;k++){const a=k/24*PI*2;q.box(1.7,.7,.08,GL(0x4a3a2a,.5,0,{map:TX.wood}),[0,Math.cos(a)*(R0-.35),Math.sin(a)*(R0-.35)],[a+.3,0,0]);}
  q.cyl(.45,.45,1.9,iron,[0,0,0],[0,0,PI/2],16);q.cyl(.15,.15,3,iron,[1.2,0,0],[0,0,PI/2],10);q.done(wheel,INK1);}
 const fallT=ctex(64,256,(x,w,h)=>{x.fillStyle='rgba(220,235,240,.35)';x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=`rgba(250,252,255,${R(.15,.45)})`;x.fillRect(R(0,w),R(-60,h),R(1,3),R(60,200));}},[1,1]);fallT.wrapS=fallT.wrapT=THREE.RepeatWrapping;
 const fallM=new THREE.MeshBasicMaterial({map:fallT,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,color:0xe8f0f4});
 const falls=[];const fall=(w,h,p,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),fallM);m.position.set(...p);m.rotation.y=ry;P.add(m);falls.push(m);};
 {const rT=ctex(64,256,(x,w,h)=>{for(let i=0;i<w;i++){const e=Math.sin(i/w*PI);x.fillStyle=`rgba(200,225,235,${.28*e})`;x.fillRect(i,0,1,h);}for(let i=0;i<220;i++){const c=R(4,w-4),e=Math.sin(c/w*PI);x.fillStyle=`rgba(255,255,255,${R(.25,.75)*e})`;x.fillRect(c,R(-80,h),R(1,2.5),R(40,180));}},[1,1]);rT.wrapS=rT.wrapT=THREE.RepeatWrapping;
  const rib=(w0,w1,dx,op,sp)=>{const g=new THREE.PlaneGeometry(1,1,1,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),sv=.5-p.getY(i);p.setXYZ(i,6.1-dx*sv,6.12-8.3*sv*sv,WZ+u*(w0+(w1-w0)*sv));}g.computeVertexNormals();const t=rT.clone();t.needsUpdate=true;t.repeat.set(1,2.5);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,opacity:op,color:0xeef6fa}));P.add(m);falls.push(m);m.sp=sp;};
  rib(.75,1.1,1.0,.85,1.7);rib(.4,.7,1.08,.8,2.3);
  add(P,new THREE.BoxGeometry(3,.06,1.3),GL(0x6a8a90,.05,.2),[7.6,6.12,WZ]);
  const fo=new THREE.Mesh(new THREE.CircleGeometry(1.4,20).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:dotTx,transparent:true,depthWrite:false,opacity:.75,fog:true}));fo.position.set(5.1,-2.26,WZ);fo.scale.set(1,1,1.5);P.add(fo);}for(const s of[-1,1])fall(1.2,1.6,[s*.35,-1.3,16.25],0);
 const spray=smoke(P,[5.1,-2,WZ],{c:0xf4f8fa,op:.55,size:1.1,rise:.9,spread:1,drift:[0,.2],n:14,speed:1.4});
 // ---------- narrowboat (drifts up the pound) ----------
 const boat=G(P);{const q=new Bld(),pl=[];for(let i=0;i<=12;i++){const a=i/12*PI;pl.push([Math.cos(a)*1.05,-7.6-Math.sin(a)*1.4]);}pl.push([-1.05,6]);pl.push([0,9.2]);pl.push([1.05,6]);
  const sh=new THREE.Shape(pl.map(([x,z])=>new THREE.Vector2(x,-z)));const hull=new THREE.ExtrudeGeometry(sh,{depth:1.3,bevelEnabled:false}).rotateX(-PI/2);q.a(hull,black,[0,-.6,0]);q.a(hull,red,[0,.62,0],null,[1.01,.08,1.0]);
  q.box(1.9,1.15,11,green,[0,1.2,-1.2]);q.box(2.04,.12,11.2,red,[0,1.82,-1.2]);for(const s of[-1,1]){for(let k=0;k<5;k++){const z=-5.6+k*2.2;q.box(.04,.62,1.5,cream,[s*.97,1.2,z]);q.box(.05,.42,1.2,k%2?red:LM(0xf0c030),[s*.99,1.2,z]);q.box(.06,.3,.5,WIN.day,[s*1.0,1.25,z+.05]);}q.box(.05,.12,11,LM(0xf0c030),[s*.98,.68,-1.2]);}
  for(let k=0;k<3;k++){q.cyl(.2,.22,.45,red,[0,2.1,-3+k*.6],null,12);q.sph(.09,LM(0xf4f0e8),[0,2.35,-3+k*.6]);}q.cyl(.09,.09,.9,black,[0,2.3,2.8],null,10);for(const y of[2.0,2.5])q.cyl(.1,.1,.06,brass,[0,y,2.8],null,10);
  q.box(1.9,.9,.1,cream,[0,1.1,4.3]);q.a(new THREE.ConeGeometry(1,1.6,3).rotateX(PI/2).rotateZ(PI),LM(0x3c5a48,{map:rep(TX.wood,1,1)}),[0,1.25,6.5],null,[1,1,1.4]);q.box(.05,.06,4,LM(0xd8c090),[0,1.75,6.3],[-.15,0,0]);
  q.cyl(.05,.05,1.2,brass,[0,1.3,-8.6],[.9,0,0],8);q.box(.12,.5,1.1,wdM,[0,.4,-9.2]);for(let k=0;k<5;k++)q.tor(.18,.08,LM(0xd8c090),[0,.5,-8.9+k*.05],[0,PI/2,0]);for(const s of[-1,1])q.tor(.22,.1,LM(0xd8c090),[s*1.06,.55,6.4],[0,PI/2,0]);
  for(let k=0;k<4;k++)q.cyl(.16,.18,.22,[red,green,LM(0xf0c030),red][k],[R(-.5,.5),1.98,-1+k*1.3],null,10);q.done(boat,INK1,[WIN.day]);}
 const BZ=t=>-54+6*Math.sin(t*.05);
 // ---------- greenery: blossom trees, spring trees, hedges, daffodils ----------
 const BLO=[0xf8c8d8,0xf4b8cc,0xfbeef2,0xf0a8c0],SPR=[0x7ab84a,0x8ac852,0x6aa842,0x9ad060];const T=[];
 for(let i=0;i<60;i++){const x=R(-28,-10),z=R(-90,90);if(inB(x,z,3)||!clearC(x,z,3.5))continue;T.push([x,hgt(x,z)-.2,z,R(.7,1.1),R(0,6),rnd()<.6?BLO[Math.floor(R(0,4))]:SPR[Math.floor(R(0,4))]]);}
 for(let i=0;i<380;i++){const a=R(0,6.28),r=R(40,320),x=Math.cos(a)*r,z=Math.sin(a)*r;if((VSK&&VSK(x,z))||Math.abs(x)<12||inB(x,z,4)||!clearC(x,z,5))continue;if(x<-26&&x>-96&&Math.abs(z)<152&&rnd()<.6)continue;T.push([x,hgt(x,z)-.2,z,R(.9,1.6),R(0,6),rnd()<.25?BLO[Math.floor(R(0,4))]:SPR[Math.floor(R(0,4))]]);}
 for(const[x,z]of[[10,-36],[6.4,-40],[-12,-38],[-13,12],[24,44],[6.5,88]])if(clearC(x,z,2.5))T.push([x,hgt(x,z)-.2,z,1,R(0,6),BLO[Math.floor(R(0,4))]]);
 trees(P,T);
 scat(P,bushG,leafM,420,()=>{const x=R(-30,-9.4),z=R(-140,140);if(inB(x,z,1)||!clearC(x,z,1.8))return null;return[x,hgt(x,z),z,R(.3,.55),R(0,6),SPR[Math.floor(R(0,4))]];});
 const skipG=(x,z)=>Math.abs(x)<4.5||(x>-8.7&&x<-4.3)||(x>4.3&&x<8.1)||inB(x,z,.3)||(x>-18.5&&x<-11.5&&z>.5&&z<7.5);
 grass(P,26000,[-40,34,-120,120],hgt,()=>[0x6aa83e,0x7ab84a,0x5a9834,0x8cc858][Math.floor(R(0,4))],{skip:skipG,s:1.2});
 scat(P,flowerG,flowerM,7000,()=>{const x=R(-40,30),z=R(-120,120);if(skipG(x,z))return null;const c=nz(x*2.5,z*2.5,2);if(c<-.2)return null;return[x,hgt(x,z),z,R(1.1,1.8),0,c>.5?0xffd23a:c>.2?[0xfff4c8,0xffd23a][Math.floor(R(0,2))]:[0x7a8ae0,0xffffff,0xf4a8c8][Math.floor(R(0,3))]];},0);
 // weeds along the coping + foreground dressing near low cameras
 {const TU=[],FL=[];for(let i=0;i<1600;i++){const x=rnd()<.5?R(-4.5,-3.9):R(3.9,4.5),z=R(-120,120);if((x>0&&z>-29&&z<-15)||!clearC(x,z,1.4))continue;TU.push([x,.2,z,R(.4,.7),R(0,6),0x6aa83e]);}
  for(const c of Object.values(cams))for(const j of[0,1]){const p=c[j],l=c[j+2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=p[1]-hgt(p[0],p[2]);if(h>4||p[1]<0)continue;
   for(const m of[1.5,2.2,3,4])for(const sd of[-1,1]){const d=Math.max(1.7,h/.42*m*.75),lat=sd*d*R(.22,.36),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat;if(Math.abs(x)<4||inB(x,z))continue;const onPath=x>-8.7&&x<8.1;
    for(let k=0;k<(onPath?2:6);k++)TU.push([x+R(-.5,.5),hgt(x,z)+(onPath?.06:0),z+R(-.5,.5),R(.55,.9)*Math.min(1,.45+h*.4),R(0,6),[0x6aa83e,0x7ab84a,0x5a9834][k%3]]);if(!onPath)for(let k=0;k<5;k++)FL.push([x+R(-.5,.5),hgt(x,z),z+R(-.5,.5),R(1,1.4),0,[0xffd23a,0xfff4c8,0x7a8ae0,0xffffff][k%4]]);}}
  scat(P,tuftG,tuftM,TU.length,i=>TU[i],0);scat(P,flowerG,flowerM,FL.length,i=>FL[i],0);}
 // ---------- life ----------
 const smokes=CHM.map(p=>smoke(P,p,{c:0x9a9aa0,op:.5,size:3,rise:3.5,drift:[.8,.4],n:14,speed:.5}));
 const csm=[[-15,8,6.6],[-13.4,8,1.6]].map(p=>smoke(P,p,{c:0xd8dade,op:.35,size:.8,rise:1.2,drift:[.4,.2],n:7,speed:.6}));
 const flock=birds(P,10,[0,0,-10],36,24,0x2a2a2e,1.2);
 S.tick=t=>{wheel.rotation.x=-t*.45;fallM.map.offset.y=-t*1.6;falls.forEach(m=>{if(m.sp)m.material.map.offset.y=t*m.sp;});const z=BZ(t);boat.position.set(0,UP+.1+Math.sin(t*.9)*.03,z);boat.rotation.z=Math.sin(t*.7)*.012;
  smokes.forEach(f=>f(t));csm.forEach(f=>f(t));spray(t);flock(t);LAMP.forEach((l,i)=>l.material.opacity=.5+.1*Math.sin(t*6+i));};
 // the boat's own chimney smoke follows the boat
 {const L=[];for(let i=0;i<8;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTx,color:0xd0d4d8,transparent:true,depthWrite:false}));P.add(s);L.push(s);}
  const t0=S.tick;S.tick=t=>{t0(t);L.forEach((s,i)=>{const a=fr(t*.18+i/8),zz=BZ(t-a*5);s.position.set(a*1.4,UP+3.1+a*4,zz+2.8-a*1.2);const q=.4+a*2.2;s.scale.set(q,q,1);s.material.opacity=.45*(1-a)*Math.min(1,a*6);});};}
 S.spots={lockGate:[-4.6,0,-7.8],towpath:[-6.2,0,-20],bridgeTop:[0,deck(0),BRZ],wharf:[6.2,0,0],millDoor:[7.2,0,17],wheelBank:[-5.6,0,-22],cottage:[-11.4,0,4],lowerLock:[-4.8,0,17.5]};
 S.boat=boat;S.hgt=hgt;S.cams=cams;S.orbit={c:[-4,1,-40],r:22,h:18};
});
