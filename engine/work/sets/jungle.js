// ===== JUNGLE: humid overcast morning. Waterfall into a pool, overgrown temple steps, giant leaves, palms, buttress trees, vines, mist, light rain.
defSet('jungle',{title:'Jungle',desc:'Humid overcast morning in a rainforest valley: tall waterfall into a jade pool, overgrown stone temple steps, giant leaves, palms, buttress-root trees, hanging vines, orchids, mist and light rain.',
 pal:['#1f4d2b deep jungle green','#8cc63f lime','#8a8f88 wet stone grey','#e85fb0 orchid pink','#e8efea misty white'],
 mood:{sun:0xfff2d6,si:2.3,sd:[.3,.8,.4],h:1.55,hc:0xd6ecf0,hg:0x2c4a24,fog:0xb2cac8,fn:50,ff:430,tint:[.98,1.01,1],css:'saturate(1.25) contrast(1.1) brightness(1.02)',warm:'rgba(255,220,160,.05)',leak:.4,rays:.35,ink:.95},
 sky:{top:0x2f6cc0,mid:0x80b2dc,hor:0xd0e2e0,sun:[-.12,.22,-.97],sunC:0x70695a,sunSize:.5,glow:1.7,cl:{cover:.5,cover2:.4,speed:.6,scale:1.1,c:0xffffff,shade:0xa2b4c4,soft:.2},
  ranges:[{c:0x5f8a8a,h:130,r:660,rough:1.3},{c:0x4a7a62,h:90,r:600,rough:1.5},{c:0x3a6a48,h:58,r:550,rough:1.7}]},
 weather:'rain',wx:{n:1700,op:.28,s:.03}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 // --- set-local helpers: foreground dressing along every cam (never in the lens path, kept under the sight line to the subject) ---
 const dressCams=(cams,hgt,ok,n=16,dmax=11)=>{const out=[],path=[];for(const c of Object.values(cams))for(let u=0;u<=1.001;u+=.1)path.push([lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)]);
  for(const c of Object.values(cams))for(const e of[0,.5,1]){const p=c[0].map((v,i)=>lerp(v,c[1][i],e)),l=c[2].map((v,i)=>lerp(v,(c[3]||c[2])[i],e));const gy=hgt(p[0],p[2]);if(p[1]-gy>4.5)continue;
   let dx=l[0]-p[0],dz=l[2]-p[2];const L=Math.hypot(dx,dz);if(L<1.5)continue;dx/=L;dz/=L;const hw=Math.tan((c[4]||46)*PI/360)*.5625;
   for(let k=0;k<n;k++){const D=R(1.7,Math.min(dmax,L*.8));const lat=(rnd()<.5?-1:1)*R(.12,1.2)*hw*D;const x=p[0]+dx*D-dz*lat,z=p[2]+dz*D+dx*lat;if(!ok(x,z))continue;
    if(path.some(q=>Math.hypot(q[0]-x,q[1]-z)<.85))continue;const y=hgt(x,z),sl=p[1]+(l[1]-p[1])*D/L;const mh=Math.min(sl-y-.3,(p[1]-gy)*.7+.15);if(mh<.1)continue;out.push([x,y,z,mh,R(0,6.3),D]);}}return out;};

 const WY=-.6,UY=21.8,PC=[0,-26];
 const sxz=z=>3.5*Math.sin(z*.06+.4)+2*Math.sin(z*.15);               // stream centre x (flows +z out of the pool)
 const strD=(x,z)=>z<-20?99:Math.abs(x-sxz(z));
 const TEMP=[-12.5,-8];
 const base=(x,z)=>{const r=Math.hypot(x+6,z+6);return nz(x,z,2.4)*.4+.2*Math.sin(x*.4)*Math.sin(z*.33)+Math.pow(Math.max(0,r-60)/80,1.6)*30+nz(x*.5,z*.5,1)*Math.max(0,r-70)*.1;};
 const cliff=(x,z)=>{const notch=ss(9,4,Math.abs(x));const H=lerp(25+nz(x*3,z,2)*2.5,22,notch);let y=H*ss(-30.5,-34.8,z+.6*Math.sin(x*.4)*(1-notch));if(z<-34.8&&Math.abs(x)<4)y=lerp(y,UY-.8,ss(4,2.5,Math.abs(x)));return y+(z<-36?Math.max(0,-36-z)*.15:0);};
 const hgt=(x,z)=>{let y=base(x,z)+cliff(x,z);const td=Math.max(Math.abs(x-TEMP[0]),Math.abs(z-TEMP[1]));y=lerp(y,.1,ss(11,8,td));const r=Math.hypot(x-PC[0],z-PC[1]);y=lerp(y,-1.7,ss(9.5,6,r));const sd=strD(x,z);y=lerp(y,-1.3,ss(3.6,1.6,sd));return y;};
 // ---------- textures ----------
 const groundTx=ctex(512,512,(x,w,h)=>{x.fillStyle='#d8e0c8';x.fillRect(0,0,w,h);for(let i=0;i<1500;i++){x.fillStyle=['#f0f6dc','#b8c8a0','#a0b088','#fff','#c8b898'][i%5];x.globalAlpha=R(.3,.7);x.save();x.translate(rnd()*w,rnd()*h);x.rotate(rnd()*7);x.beginPath();x.ellipse(0,0,R(3,12),R(2,5),0,0,7);x.fill();x.restore();}x.globalAlpha=1;});
 const stoneTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#6f746c';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<3;i++){const v=R(.85,1.1);x.fillStyle=`rgb(${168*v|0},${172*v|0},${160*v|0})`;x.fillRect(i*86+(j%2)*43-43+3,j*64+3,80,58);}
  for(let i=0;i<260;i++){x.fillStyle=['rgba(90,130,60,.5)','rgba(60,90,50,.45)','rgba(255,255,255,.18)','rgba(40,40,36,.3)'][i%4];x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(2,10),R(2,6),rnd()*3,0,7);x.fill();}},[1,1]);
 const barkTx=ctex(128,256,(x,w,h)=>{x.fillStyle='#c8c4b0';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(${R(60,90)|0},${R(60,80)|0},${R(40,60)|0},${R(.2,.5)})`;x.fillRect(rnd()*w,0,R(2,7),h);}for(let i=0;i<60;i++){x.fillStyle='rgba(110,160,70,.4)';x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(4,14),R(3,10),0,0,7);x.fill();}},[2,1]);
 const leafTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<420;i++){x.fillStyle=['#e8f8d0','#c8e0a8','#fff','#a8c890'][i%4];x.globalAlpha=R(.3,.7);x.beginPath();x.ellipse(rnd()*w,rnd()*h,R(5,14),R(3,8),rnd()*3,0,7);x.fill();}x.globalAlpha=1;},[3,3]);
 // ---------- ground ----------
 const fT=(o)=>{const n=o.n||340,A=o.A||520,k=o.k||7,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,uv=g.attributes.uv,f=u=>A*(u+k*u*u*u)/(1+k);
  for(let i=0;i<p.count;i++){const x=f(p.getX(i))+(o.cx||0),z=f(p.getZ(i))+(o.cz||0);const yy=o.h(x,z);p.setXYZ(i,x,yy,z);uv.setXY(i,(x+yy*.7)/o.ts,(z+yy)/o.ts);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.92+.16*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=o.tex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;m.receiveShadow=true;return m;};
 fT({cz:-10,h:hgt,ts:6,tex:groundTx,col:(x,z,y,s)=>{if(s>.45){const b=Math.sin(y*1.7+nz(x*2,z,2)*1.5);return b>.55?0x4f7a3a:b>-.2?0x8a8f84:b>-.7?0x6f766c:0x9aa094;}if(y<-.7)return 0x4a5a3a;if(s>.25)return 0x4f7a34;const m=nz(x*2.6,z*2.6,3);const m2=nz(x*6+30,z*6,2);return m>.4?(m2>.2?0x6a9a34:0x5d8f32):m>-.2?0x4a7a2c:m>-.6?0x3f6a2a:(m2>0?0x6a5a34:0x4a6a2e);}});
 // ---------- cliff wall: its own mesh, stepped strata ledges, world-space UVs (no stretched streaks) ----------
 const BH=3.1,notchW=x=>ss(6.6,4.3,Math.abs(x)),cTop=x=>lerp(25+nz(x*3,-33,2)*2.5,UY-.35,notchW(x));
 const zW=(x,y)=>{y=Math.max(0,y);const b=Math.floor(y/BH),f=y/BH-b;return -28.8-.55*b-.1*f+.28*Math.sin(x*.47+b*2.1)+.18*Math.sin(x*1.3+b*.7)-3.9*notchW(x)-7*ss(40,50,Math.abs(x))-.6*Math.sin(x*.4)*(1-ss(9,4,Math.abs(x)));};
 {const YS=[-2.6,0];for(let b=0;b<10;b++)for(const f of[.03,.35,.68,.93])YS.push((b+f)*BH);const NX=240,X0=-52,X1=52,pos=[],col=[],uv=[],idx=[],c=new THREE.Color(),SB=[0x8a8f84,0x767e70,0x9ca294,0x6f766a,0x888e7e,0x7c8272,0x949888,0x6a7266,0x8e9282,0x7a806e];
  const NR=YS.length+3;for(let i=0;i<=NX;i++){const x=lerp(X0,X1,i/NX),top=cTop(x);const rows=YS.map(y=>{const yy=Math.min(y,top);return[yy,zW(x,yy)];});const zt=zW(x,top);rows.push([top+.15,zt-.7],[top+.25,zt-2.6],[top+.32,-38.5]);
   rows.forEach(([y,z],j)=>{pos.push(x,y,z);uv.push(x/5,(y-z*.3)/5);const b=Math.floor(Math.max(0,y)/BH);c.setHex(j>=NR-3?0x557a3a:SB[(b+Math.floor(fr(Math.sin(Math.floor(x/7)*12.9+b)*43.7)*2))%SB.length]);const v=.9+.12*Math.sin(x*.9+y*.4)+.06*rnd();c.multiplyScalar(v);if(y<1.2)c.lerp(new THREE.Color(0x3f5040),.45);col.push(c.r,c.g,c.b);
    if(i<NX&&j<NR-1){const q=i*NR+j;idx.push(q,q+NR,q+1,q+1,q+NR,q+NR+1);}});}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  {const n=g.attributes.normal,cc=g.attributes.color,m=new THREE.Color(0x5a8a3c);for(let i=0;i<n.count;i++)if(n.getY(i)>.55&&pos[i*3+1]>.5){c.setRGB(cc.getX(i),cc.getY(i),cc.getZ(i)).lerp(m,.85);cc.setXYZ(i,c.r,c.g,c.b);}}
  g=g.toNonIndexed();g.computeVertexNormals();const cm=add(P,g,LM(0xffffff,{vertexColors:true,map:rep(TX.stone,1,1)}));cm.castShadow=true;cm.receiveShadow=true;}
 // things that sit ON the ledges (never glued to the face)
 const ledge=[];for(let i=0;i<900&&ledge.length<260;i++){const x=R(-40,40);if(notchW(x)>.02)continue;const b=Math.floor(R(0,8)),ys=(b+1)*BH;if(ys>cTop(x)-.6)continue;const zA=zW(x,ys-.25),zB=zW(x,ys+.1);if(zA-zB<.32)continue;ledge.push([x,ys-.06,(zA+zB)/2+.05,zA-zB]);}
 water(P,140,210,[0,WY,70],{deep:0x0f3a30,shal:0x2a6a58,sky:0xa8bcb4,rs:1.2,amp:1.3});
 water(P,12,90,[0,UY,-80],{deep:0x1a4a40,shal:0x3f8a78,sky:0xcfe0d8,rs:1.2,amp:1.6});
 // ---------- waterfall ribbon (flowing streaks) ----------
 const wfM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0}}]),
  vertexShader:'#include <fog_pars_vertex>\nvarying vec2 vu;void main(){vu=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:`#include <fog_pars_fragment>
uniform float t;varying vec2 vu;float h(float x){return fract(sin(x*127.1)*43758.5);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h(i.x+i.y*57.),b=h(i.x+1.+i.y*57.),c=h(i.x+(i.y+1.)*57.),d=h(i.x+1.+(i.y+1.)*57.);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
void main(){float y=vu.y;vec2 q=vec2(vu.x*26.,y*5.+t*2.4);float s=n1(q)*.55+n1(q*vec2(2.,1.5)+vec2(3.,t*1.3))*.45;float edge=smoothstep(0.,.12,vu.x)*smoothstep(1.,.88,vu.x);
 vec3 c=mix(vec3(.26,.46,.5),vec3(.8,.88,.89),smoothstep(.35,.85,s));c=mix(c,vec3(.9),smoothstep(.1,0.,y)*.45);float a=(.55+.45*smoothstep(.3,.7,s))*edge;gl_FragColor=vec4(c,a*.95);
#include <fog_fragment>
}`});
 const WFN=40,wfG=new THREE.PlaneGeometry(1,1,10,WFN);{const p=wfG.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,s=.5-p.getY(i);const w=lerp(6.2,8.5,s);p.setXYZ(i,(u-.5)*w+Math.sin(s*7+u*3)*.15,lerp(UY+.05,WY,s),-34.7+5.8*Math.pow(s,.5)+Math.sin(u*20)*.08);}wfG.computeVertexNormals();}
 const wf=new THREE.Mesh(wfG,wfM);wf.renderOrder=3;P.add(wf);
 // lip: white water sheet over the edge
 const lipG=new THREE.PlaneGeometry(6.4,2.2,6,4).rotateX(-PI/2);const lip=new THREE.Mesh(lipG,wfM);lip.position.set(0,UY+.03,-35.8);lip.renderOrder=3;P.add(lip);
 // mist + spray at the base and along the cliff
 const mists=[smoke(P,[0,WY+.3,-29.5],{n:16,c:0xf4f8f6,rise:1.2,spread:3,size:3,drift:[.15,.5],op:.22,speed:.8}),smoke(P,[-2.5,WY,-28],{n:10,c:0xffffff,rise:1,spread:2.4,size:2.8,drift:[-.3,.4],op:.2}),smoke(P,[2.5,WY,-28.5],{n:10,c:0xffffff,rise:1.1,spread:2.4,size:2.8,drift:[.3,.4],op:.2})];
 for(let i=0;i<10;i++)glow(P,[R(-3,3),R(0,2),R(-30,-27)],0xffffff,R(2,4),.08);
 // drifting mist layers across the valley
 const mistTx=ctex(256,256,(x,w,h)=>{for(let i=0;i<40;i++){const gr=x.createRadialGradient(0,0,0,0,0,1);const cx=R(30,226),cy=R(30,226),r=R(30,70);const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);}});
 const mistL=[];for(let i=0;i<18;i++){const a=R(0,6.28),r=R(32,140),x=-6+Math.sin(a)*r,z=-10+Math.cos(a)*r;const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTx,color:0xeef4f0,transparent:true,depthWrite:false,opacity:R(.12,.22)}));const sc=R(16,32);m.scale.set(sc*1.8,sc*.5,1);m.position.set(x,hgt(x,z)+R(2,7),z);P.add(m);mistL.push([m,x,R(.5,1.5)]);}
 // ---------- plants ----------
 const canopy=(n,det,spread,y0,y1,flat)=>{const gs=[],c=new THREE.Color();for(let i=0;i<n;i++){const r=R(.85,1.3),g=new THREE.IcosahedronGeometry(r,det);const p=g.attributes.position;const q=[R(-spread,spread),R(y0,y1),R(-spread,spread)];
   for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=1+.16*Math.sin(x*9+i)*Math.sin(y*8)*Math.sin(z*9+2);p.setXYZ(j,x*f,y*f*flat,z*f);}const nn=g.attributes.normal;for(let j=0;j<p.count;j++){const v=new THREE.Vector3(p.getX(j),p.getY(j)/.7,p.getZ(j)).normalize();nn.setXYZ(j,v.x,v.y,v.z);}g.translate(...q);
   const tint=[R(.85,1.05),R(.92,1.1),R(.8,1)];const col=[];for(let j=0;j<p.count;j++){const v=cl((p.getY(j)-y0+.8)/(y1-y0+2)),k2=.45+.65*v;c.setRGB(k2*tint[0],k2*tint[1],k2*tint[2]);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g);}return mergeGeometries(gs);};
 // --- leafy crowns: darken the base blobs (inner shade) and cover them with lighter outer leaf clusters + leaf cards (own RNG so the set layout is unchanged) ---
 const LR=(()=>{let s=0x2545F491;return (a=0,b=1)=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};})();
 const leafCard=(()=>{const sh=new THREE.Shape();sh.moveTo(0,-.5);sh.quadraticCurveTo(.46,-.12,0,.5);sh.quadraticCurveTo(-.46,-.12,0,-.5);return new THREE.ShapeGeometry(sh,2);})();
 const leafy=(g,nc,nl,o={})=>{o={rc:[.25,.45],cs:[.13,.22],dk:.7,lt:[.95,1.35],det:1,out:.3,...o};g=g.index?g.toNonIndexed():g;const keys=Object.keys(g.attributes);
  const p=g.attributes.position,n=g.attributes.normal,col=g.attributes.color;for(let i=0;i<col.count;i++)col.setXYZ(i,col.getX(i)*o.dk,col.getY(i)*o.dk,col.getZ(i)*o.dk);
  let y0=1e9,y1=-1e9;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<y0)y0=y;if(y>y1)y1=y;}
  const gs=[g],V=new THREE.Vector3(),N=new THREE.Vector3(),T=new THREE.Vector3(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),Zv=new THREE.Vector3(0,0,1);
  const pick=()=>{for(let t=0;t<24;t++){const i=Math.floor(LR()*p.count);N.set(n.getX(i),n.getY(i),n.getZ(i)).normalize();if(N.y>-.25||LR()<.35||t>20){V.set(p.getX(i),p.getY(i),p.getZ(i));return;}}};
  const fin=s=>{s=s.index?s.toNonIndexed():s;for(const k of Object.keys(s.attributes))if(!keys.includes(k))s.deleteAttribute(k);if(keys.includes('uv')&&!s.attributes.uv)s.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(s.attributes.position.count*2),2));
   const sp=s.attributes.position,cc=[],tn=[LR(.9,1.08),LR(.92,1.1),LR(.8,.98)];for(let j=0;j<sp.count;j++){const k=lerp(o.lt[0],o.lt[1],cl((sp.getY(j)-y0)/(y1-y0+1e-6)))*LR(.94,1.06);cc.push(k*tn[0],k*tn[1],k*tn[2]);}s.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));gs.push(s);};
  for(let k=0;k<nc;k++){pick();const r=LR(o.rc[0],o.rc[1]);const s=new THREE.IcosahedronGeometry(r,o.det),sp=s.attributes.position,sn=s.attributes.normal,ph=LR(0,6);
   for(let j=0;j<sp.count;j++){const x=sp.getX(j),y=sp.getY(j),z=sp.getZ(j),f=1+.16*Math.sin(x*14/r*.3+ph)*Math.sin(y*12/r*.3)*Math.sin(z*13/r*.3+ph);sp.setXYZ(j,x*f,y*f*.82,z*f);T.set(x,y/.8,z).normalize();sn.setXYZ(j,T.x,T.y,T.z);}
   s.translate(V.x+N.x*r*o.out,V.y+N.y*r*o.out,V.z+N.z*r*o.out);fin(s);}
  for(let k=0;k<nl;k++){pick();const s=leafCard.clone(),sc=LR(o.cs[0],o.cs[1]);s.scale(sc*LR(.8,1.1),sc,sc);s.rotateZ(LR(0,6.28));T.set(N.x+LR(-.45,.45),N.y+LR(-.2,.5),N.z+LR(-.45,.45)).normalize();Q.setFromUnitVectors(Zv,T);s.applyQuaternion(Q);
   const d=LR(.02,.16);s.translate(V.x+N.x*d,V.y+N.y*d,V.z+N.z*d);fin(s);}
  return mergeGeometries(gs);};
 const leafMat=LM(0xffffff,{vertexColors:true,map:leafTx}),barkMat=LM(0xa49a84,{map:barkTx});
 const GRN=[0x2f6a2e,0x3f7d34,0x24572a,0x4f8a38,0x5f9a3a,0x2a6040,0x3a7a48];
 // buttress-root giant: tall pale trunk with flared fins, broad high canopy
 const giantTrunk=(()=>{const gs=[new THREE.LatheGeometry([[1.5,-.4],[1.1,0],[.75,1.2],[.6,4],[.5,10],[.42,16],[.3,19],[0,19.2]].map(q=>new THREE.Vector2(...q)),12).toNonIndexed()];
  for(let i=0;i<6;i++){const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(3.2+R(-.6,.6),0),new THREE.Vector2(.2,4.5+R(-1,1))]);const g=new THREE.ExtrudeGeometry(sh,{depth:.28,bevelEnabled:false}).translate(0,-.2,-.14);g.rotateY(i/6*2*PI+R(-.2,.2));gs.push(g.toNonIndexed());}
  for(let i=0;i<4;i++){const b=new THREE.CylinderGeometry(.12,.22,5,6).translate(0,2.5,0);b.rotateZ(.9);b.rotateY(i*1.6+.3);b.translate(0,14+i*.8,0);gs.push(b.toNonIndexed());}
  for(const g of gs){for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));}return mergeGeometries(gs);})();
 const leafShape=(()=>{const sh=new THREE.Shape();sh.moveTo(0,0);sh.bezierCurveTo(.3,.16,.36,.64,0,1);sh.bezierCurveTo(-.36,.64,-.3,.16,0,0);const g=new THREE.ShapeGeometry(sh,4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.abs(x)*.4-y*y*.22);}g.deleteAttribute('uv');return g;})();
 const clumpG=(n,rx,ry,L)=>{const gs=[],c=new THREE.Color(),M=new THREE.Matrix4(),X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  const core=new THREE.IcosahedronGeometry(1,1).scale(rx*.78,ry*.7,rx*.78).toNonIndexed();core.deleteAttribute('uv');{const cc=[];for(let j=0;j<core.attributes.position.count;j++)cc.push(.32,.42,.28);core.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));}gs.push(core);
  for(let i=0;i<n;i++){const a=R(0,6.283),e=Math.acos(R(-.35,1)),d=new THREE.Vector3(Math.sin(e)*Math.cos(a),Math.cos(e),Math.sin(e)*Math.sin(a));const rr=R(.6,1);const p=new THREE.Vector3(d.x*rx*rr,d.y*ry*rr,d.z*rx*rr);
   Y.set(d.x,0,d.z).normalize().multiplyScalar(1).add(new THREE.Vector3(0,R(-.55,.35)+d.y*.4,0)).normalize();X.crossVectors(Y,up).normalize();Z.crossVectors(X,Y);M.makeBasis(X,Y,Z).setPosition(p);
   const g=leafShape.clone().scale(L*R(.75,1.2),L*R(.85,1.25),L).applyMatrix4(M).toNonIndexed();const pp=g.attributes.position,cc=[];const sh=.55+.45*(d.y*.5+.5);for(let j=0;j<pp.count;j++){const t=cl(pp.clone?0:0);const dd=new THREE.Vector3(pp.getX(j),pp.getY(j),pp.getZ(j)).distanceTo(p)/L;const k=sh*(.72+.45*dd);c.setRGB(k*.88,k*1.02,k*.78);cc.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));gs.push(g);}
  return mergeGeometries(gs);};
 const giantCan=[leafy(clumpG(34,2.3,1.05,1.25),9,70,{rc:[.45,.8],cs:[.4,.65],dk:.82,lt:[.9,1.3]}),leafy(clumpG(30,2,1.2,1.35),9,70,{rc:[.45,.8],cs:[.4,.65],dk:.82,lt:[.9,1.3]})],farCan=canopy(5,1,1.2,2.4,4.2,.85),farCanL=leafy(farCan.clone(),18,36,{det:1,rc:[.35,.6],cs:[.18,.3]});
 const OC=[-6,-10],keepO=(x,z)=>{const d=Math.hypot(x-OC[0],z-OC[1]);return d<12||d>24;};
 const KEEP=[];const clear=(x,z,r=1.6)=>KEEP.every(k=>Math.hypot(k[0]-x,k[1]-z)>r);
 const tdist=(x,z)=>Math.max(Math.abs(x-TEMP[0]),Math.abs(z-TEMP[1]));
 const cams={
  waterfallPush:[[9,7.5,-2],[5,4.2,-11],[0,7,-32],[0,8.5,-33],48,12],
  poolSide:[[17,hgt(17,-13)+3.2,-13],[14,hgt(14,-16)+3,-16],[-1,2.5,-28],[0,3,-29],50,14],
  templeSteps:[[4.5,hgt(4.5,-3)+1.8,-3],[2,hgt(2,-4.5)+2.6,-4.5],[TEMP[0],4.5,TEMP[1]],[TEMP[0],7.5,TEMP[1]],46,14],
  leafGlide:[[10,hgt(10,6)+1.5,6],[6,hgt(6,10)+1.7,10],[-2,3,-18],[-4,4,-20],44,16],
  orchidClose:[[8.9,hgt(8.9,.3)+1.1,.3],[8.3,hgt(8.3,-.4)+1.1,-.4],[7,hgt(7,-2)+.5,-2],[6.8,hgt(6.8,-2.3)+.55,-2.3],38,18],
  streamWalk:[[sxz(30)+5,hgt(sxz(30)+5,30)+1.7,30],[sxz(16)+4.8,hgt(sxz(16)+4.8,16)+1.7,16],[0,6,-30],[0,8,-32],46,12],
  highWide:[[14,30,24],[9,50,22],[-6,22,-40],[-6,52,-90],48,8]};
 const ORB={c:[2,4,-12],r:14,h:5};for(let k=0;k<24;k++){const a=k/24*2*PI;KEEP.push([ORB.c[0]+Math.sin(a)*ORB.r,ORB.c[2]+Math.cos(a)*ORB.r]);}
 for(const c of Object.values(cams)){for(let u=0;u<=1;u+=.1)KEEP.push([lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)]);for(const e of[0,1]){const p=c[e],l=c[e+2],d=Math.hypot(l[0]-p[0],l[2]-p[2]);for(let k=1;k<=6;k++)KEEP.push([p[0]+(l[0]-p[0])/d*k,p[2]+(l[2]-p[2])/d*k]);}}
 const flatOk=(x,z)=>{const e=1.2,a=hgt(x+e,z),b=hgt(x-e,z),c=hgt(x,z+e),d=hgt(x,z-e);return Math.abs(a-b)+Math.abs(c-d)<1.4;};
 const giants=[];for(let i=0;i<4000&&giants.length<140;i++){const a=R(0,6.283),r=R(24,110),x=OC[0]+Math.sin(a)*r,z=OC[1]+Math.cos(a)*r;if(strD(x,z)<4||Math.hypot(x-PC[0],z-PC[1])<11||tdist(x,z)<10||!flatOk(x,z)||!clear(x,z,9))continue;if(Math.abs(x)<9&&z<-26&&z>-40)continue;if(giants.some(q=>Math.hypot(q[0]-x,q[2]-z)<9))continue;giants.push([x,hgt(x,z)-.2,z,R(.8,1.15),R(0,6.3),GRN[Math.floor(R(0,GRN.length))]]);}
 {const cl2=[];giants.forEach(([x,y,z,s,ry,col])=>{for(let k=0;k<6;k++){const a=k/6*6.283+R(-.3,.3),r=k?R(2.2,4.4):0;cl2.push([x+Math.cos(a)*r*s,y+(k?R(15.8,19.2):20.2)*s,z+Math.sin(a)*r*s,s*R(.85,1.2),R(0,6.3),GRN[Math.floor(R(0,GRN.length))]]);}});const lm2=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});giantCan.forEach((g,q)=>{const L=cl2.filter((_,i)=>i%2===q);scat(P,g,lm2,L.length,i=>L[i],0);});}scatInk(P,giantTrunk,barkMat,giants.length,i=>[...giants[i].slice(0,5),0xffffff]);
 const far=[];for(let i=0;i<6000;i++){const a=R(0,6.283),r=R(60,500),x=Math.sin(a)*r,z=-10+Math.cos(a)*r;if(!flatOk(x,z)&&r<120)continue;far.push([x,hgt(x,z)-.4,z,R(3.5,5.5),R(0,6.3),GRN[Math.floor(R(0,GRN.length))]]);}
 {const fd=q=>Math.hypot(q[0],q[2]+10),fN=far.filter(q=>fd(q)<200),fF=far.filter(q=>fd(q)>=200);scat(P,farCanL,leafMat,fN.length,i=>fN[i],0);scat(P,farCan,leafMat,fF.length,i=>fF[i],0);}
 // palms
 const PG=palmGeo(),palms=[];for(let i=0;i<3000&&palms.length<110;i++){const x=R(-60,50),z=R(-60,60);const d=Math.hypot(x-OC[0],z-OC[1]);if(!keepO(x,z)||strD(x,z)<2.5||Math.hypot(x-PC[0],z-PC[1])<8.5||tdist(x,z)<9||!flatOk(x,z)||!clear(x,z,5))continue;palms.push([x,hgt(x,z)-.1,z,R(.9,1.5),R(0,6.3),0xffffff,R(.9,1.3)]);}
 scatInk(P,PG,palmM,palms.length,i=>palms[i]);
 // giant broad leaves (elephant ear / banana style)
 const bigLeafG=(()=>{const gs=[];const N=6;for(let k=0;k<N;k++){const L=1.7,g=new THREE.PlaneGeometry(1,1,8,4),p=g.attributes.position;const tilt=R(.2,.7),stem=R(.7,1.3);
   for(let j=0;j<p.count;j++){const u=p.getX(j)+.5,v=p.getY(j);const w=Math.sin(PI*Math.pow(u,.7))*.42*L;const x=u*L*Math.cos(tilt)+.15,y=stem+u*L*Math.sin(tilt)-u*u*L*.75-Math.abs(v)*.18*L;p.setXYZ(j,x,y,v*w);}
   g.rotateY(k/N*2*PI+R(-.3,.3));const gg=g.toNonIndexed();const col=[];const pp=gg.attributes.position;for(let j=0;j<pp.count;j++){const d=Math.hypot(pp.getX(j),pp.getZ(j))/L;col.push(.5+.6*d,.6+.55*d,.45+.4*d);}gg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gg.deleteAttribute('uv');gs.push(gg);
   const st=new THREE.CylinderGeometry(.025,.04,stem+.1,5).translate(0,(stem+.1)/2,0).rotateZ(-.12).rotateY(k/N*2*PI).toNonIndexed();const sc=[];for(let j=0;j<st.attributes.position.count;j++)sc.push(.6,.7,.4);st.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));st.deleteAttribute('uv');gs.push(st);}return mergeGeometries(gs);})();
 const plantM=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});
 scat(P,bigLeafG,plantM,1500,()=>{const a=R(0,6.283),r=Math.sqrt(rnd())*70,x=OC[0]+Math.sin(a)*r,z=OC[1]+Math.cos(a)*r;const sc=R(.8,2.4);if(strD(x,z)<2.4||Math.hypot(x-PC[0],z-PC[1])<8||tdist(x,z)<7.5||!flatOk(x,z)||!clear(x,z,1+sc*1.7))return null;return[x,hgt(x,z),z,sc,R(0,6.3),[0x3f8a34,0x5fa83a,0x2f7030,0x7ab840,0x4a9a48][Math.floor(R(0,5))]];});
 // ferns
 const fernG=(()=>{const gs=[];for(let k=0;k<9;k++){const L=1.3,sh=new THREE.PlaneGeometry(L,.42,8,2),p=sh.attributes.position;for(let j=0;j<p.count;j++){const u=(p.getX(j)+L/2)/L,v=p.getY(j);const w=(1-u*.85)*(.6+.4*Math.abs(Math.sin(u*28)));p.setXYZ(j,u*L,u*.9-u*u*.75+Math.abs(v)*.12,v*w);}
  sh.rotateY(-k/9*2*PI+R(-.2,.2));const g=sh.toNonIndexed(),col=[];const pp=g.attributes.position;for(let j=0;j<pp.count;j++){const d=Math.hypot(pp.getX(j),pp.getZ(j))/L;col.push(.45+.7*d,.55+.6*d,.35+.4*d);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.deleteAttribute('uv');gs.push(g);}return mergeGeometries(gs);})();
 scat(P,fernG,plantM,1800,()=>{const x=R(-55,45),z=R(-50,50);if(strD(x,z)<2||Math.hypot(x-PC[0],z-PC[1])<7.5||tdist(x,z)<7.2||!clear(x,z,1.6))return null;return[x,hgt(x,z),z,R(.8,1.7),R(0,6.3),[0x4f9a3a,0x6ab040,0x3a8034,0x88c048][Math.floor(R(0,4))]];});
 grass(P,6000,[-55,45,-45,50],hgt,()=>[0x5a9a3a,0x7ab848,0x4a8a30][Math.floor(R(0,3))],{skip:(x,z)=>strD(x,z)<1.8||Math.hypot(x-PC[0],z-PC[1])<7||tdist(x,z)<7||!clear(x,z,1.4),s:1.3});
 // tropical flowers (orchid pink, heliconia red/orange, yellow)
 const flG=(()=>{const gs=[];for(let k=0;k<5;k++){const g=new THREE.SphereGeometry(.5,8,5);g.scale(1,.22,.55);g.translate(.45,0,0);g.rotateZ(.35);g.rotateY(k/5*2*PI);gs.push(g.toNonIndexed());}const c=new THREE.SphereGeometry(.18,8,5).translate(0,.12,0).toNonIndexed();gs.forEach(g=>{const n=g.attributes.position.count,a=[];for(let j=0;j<n;j++)a.push(1,1,1);g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));g.deleteAttribute('uv');});
  const a=[];for(let j=0;j<c.attributes.position.count;j++)a.push(1.6,1.4,.3);c.setAttribute('color',new THREE.Float32BufferAttribute(a,3));c.deleteAttribute('uv');gs.push(c);return mergeGeometries(gs);})();
 const FLC=[0xf060b0,0xe85fb0,0xf03a50,0xff7a2a,0xffd23a,0xc050d8,0xfff0f4,0xf088c0];
 const flowers=[];const addF=(x,z,n,sp)=>{for(let k=0;k<n;k++){const xx=x+R(-sp,sp),zz=z+R(-sp,sp);if(strD(xx,zz)<1.8||tdist(xx,zz)<7)continue;const s=R(.13,.24);flowers.push([xx,hgt(xx,zz)+R(.25,.6),zz,s,R(0,6),FLC[Math.floor(R(0,FLC.length))],1,R(-.5,.5),R(-.5,.5)]);}};
 for(let i=0;i<80;i++){const x=R(-45,40),z=R(-40,45);if(!clear(x,z,1.5))continue;addF(x,z,8,1.4);}addF(7,-2.2,12,.8);addF(-4,-2,8,1);addF(6,-8,8,1);
 scat(P,flG,LM(0xffffff,{vertexColors:true}),flowers.length,i=>flowers[i]);scat(P,new THREE.CylinderGeometry(.011,.016,1,5).translate(0,-.5,0),LM(0x3a6a26),flowers.length,i=>{const f=flowers[i];const h=f[1]-hgt(f[0],f[2])+.1;return[f[0],f[1],f[2],1,0,0xffffff,h,f[7]*.3,f[8]*.3];},0);
 const DR=dressCams(cams,hgt,(x,z)=>strD(x,z)>2.2&&Math.hypot(x-PC[0],z-PC[1])>8.6&&tdist(x,z)>8.4,18);const dB=[],dF=[],dR=[],dL=[];
 DR.forEach(([x,y,z,mh,ry],i)=>{const k=i%5;if(k===0&&mh>.5)dB.push([x,y,z,Math.min(R(.6,1.1),mh/1.7),ry,[0x3f8a34,0x5fa83a,0x2f7030,0x7ab840][i%4]]);else if(k===3)dR.push([x,y+.03,z,Math.min(R(.18,.45),mh/.8),ry,[0x7f857c,0x6a7468,0x8a9484][i%3]]);else dF.push([x,y,z,Math.min(R(.7,1.2),mh/.9),ry,[0x4f9a3a,0x6ab040,0x3a8034,0x88c048][i%4]]);
  for(let q=0;q<8;q++){const xx=x+R(-.7,.7),zz=z+R(-.7,.7);dL.push([xx,hgt(xx,zz)+.03,zz,R(.5,1),R(0,6.3),[0x6a5a34,0x8a7a40,0x4f6a2e,0x7a5a30][q%4],1,R(-.3,.3),R(-.3,.3)]);}});
 scat(P,bigLeafG,plantM,dB.length,i=>dB[i]);scat(P,fernG,plantM,dF.length,i=>dF[i]);scatInk(P,rockG[1],GL(0xffffff,.35,0,{map:TX.stone,flatShading:true}),dR.length,i=>dR[i]);
 scat(P,new THREE.PlaneGeometry(.26,.12).rotateX(-PI/2),LM(0xffffff,{side:THREE.DoubleSide}),dL.length,i=>dL[i],0);
 // ---------- temple ruins: stepped pyramid with a central stair, shrine, broken pillars, moss ----------
 const tb=new Bld(),stM=(a,b)=>LM(0xa4aa9e,{map:rep(stoneTx,a,b)}),stL=(a,b)=>LM(0xc6cab8,{map:rep(stoneTx,a,b)}),moss=LM(0x4f7a38,{map:rep(TX.leaf,2,2)}),dark=LM(0x1a1e18),carvM=LM(0xb8bcaa,{map:rep(stoneTx,.3,.3)}),boneM=LM(0xe8e4d4);
 const TX0=TEMP[0],TZ0=TEMP[1],TH=1.5,NT=5,SQ=Math.SQRT2,hwB=k=>6.4-k*1.15,hwT=k=>hwB(k)-.32;
 const frus=(hb,ht,h)=>{const g=new THREE.CylinderGeometry(ht*SQ,hb*SQ,h,4,1).toNonIndexed();g.computeVertexNormals();return g;};
 for(let k=0;k<NT;k++){const y0=TH*k,hb=hwB(k),ht=hwT(k),bh=TH*.8;
  tb.a(frus(hb,ht,bh),stM(hb*8/3,1),[TX0,y0+bh/2,TZ0],[0,PI/4,0]);
  for(const s of[-1,1])for(const ax of[0,1]){const n=Math.max(2,Math.round(ht*2/1.6));for(let q=0;q<n;q++){if(rnd()<.13)continue;const a=-ht-.12+(q+.5)*(ht*2+.24)/n,L=(ht*2+.24)/n-.05;const p=ax?[TX0+a,y0+bh+.12,TZ0+s*(ht+.12)]:[TX0+s*(ht+.12),y0+bh+.12,TZ0+a];tb.box(ax?L:.5,.26,ax?.5:L,stL(.4,.2),p,[R(-.03,.03),R(-.03,.03),R(-.03,.03)]);}}
  tb.a(frus(ht-.06,ht-.14,TH*.2-.01),stM(ht*8/3,.3),[TX0,y0+bh+.25+(TH*.2-.01)/2,TZ0],[0,PI/4,0]);
  const hm=(hb+ht)/2;for(const s of[-1,1])for(const ax of[0,1]){const n=Math.floor(hm*2/1.5);for(let q=0;q<n;q++){const a=-hm+(q+.5)*hm*2/n;if(ax===0&&s===1&&Math.abs(a)<2.3)continue;if(rnd()<.15)continue;const yy=y0+bh*.5,o=hm+.05;
    const P0=ax?[TX0+a,yy,TZ0+s*o]:[TX0+s*o,yy,TZ0+a],rot=ax?[PI/2,0,0]:[0,0,PI/2];
    if(q%2){tb.cyl(.34,.34,.14,carvM,P0,rot,14);tb.cyl(.17,.17,.26,stL(.2,.2),P0,rot,10);}else{const bx=ax?[.62,.16,.18]:[.18,.16,.62];tb.box(...bx,carvM,[P0[0],yy+.22,P0[2]]);tb.box(.18,.6,.18,carvM,[P0[0]-(ax?.22:0),yy,P0[2]-(ax?0:.22)]);tb.box(...bx,carvM,[P0[0],yy-.22,P0[2]]);}}}
  for(let q=0;q<4;q++){const s=rnd()<.5?1:-1,ax=rnd()<.5,off=R(-ht+.5,ht-.5);tb.box(ax?R(.8,1.8):.6,.08,ax?.6:R(.8,1.8),moss,ax?[TX0+off,y0+bh+.27,TZ0+s*(ht+.1)]:[TX0+s*(ht+.1),y0+bh+.27,TZ0+off]);}}
 // central stair facing +x with sloped balustrades and serpent heads at the foot
 const NS=15,XS=TX0+7.8,XE=TX0+hwT(NT-1)+.1,RUN=(XS-XE)/NS,RISE=NT*TH/NS;
 for(let i=0;i<NS;i++){const x1=XS-i*RUN,top=(i+1)*RISE;tb.box(RUN+.02,top,3,stM(.5,top/1.5),[x1-RUN/2,top/2,TZ0]);tb.box(RUN*.4,.08,3.04,stL(.3,1),[x1-RUN*.2,top+.03,TZ0]);if(i%4===1)tb.box(.3,.06,R(.6,1.6),moss,[x1-.2,top+.06,TZ0+R(-.7,.7)]);}
 const sAng=Math.atan2(NT*TH,XS-XE),sLen=Math.hypot(NT*TH,XS-XE);
 for(const s of[-1,1]){const zz=TZ0+s*1.78;tb.box(sLen+.3,.7,.56,stL(sLen/2,.3),[(XS+XE)/2,NT*TH/2+.2,zz],[0,0,-sAng]);const hx=XS+.25;tb.box(1.1,1,.76,carvM,[hx,.5,zz]);tb.box(.55,.34,.72,stL(.2,.2),[hx+.75,.3,zz]);
  for(const e of[-1,1]){tb.cyl(.1,.1,.1,dark,[hx+.35,.8,zz+e*.39],[PI/2,0,0],10);tb.a(new THREE.ConeGeometry(.06,.22,5).rotateX(PI),boneM,[hx+.95,.06,zz+e*.2]);}}
 // shrine: walls with a real doorway, corbelled roof and a pierced roof comb
 const TY=NT*TH,SW=1.35;tb.box(SW*2+.2,.25,SW*2+.2,stL(1,.2),[TX0,TY+.12,TZ0]);
 tb.box(SW*2-.1,2.2,.35,stM(1,.8),[TX0,TY+1.35,TZ0-SW+.2]);tb.box(SW*2-.1,2.2,.35,stM(1,.8),[TX0,TY+1.35,TZ0+SW-.2]);tb.box(.35,2.2,SW*2-.1,stM(1,.8),[TX0-SW+.2,TY+1.35,TZ0]);
 for(const s of[-1,1])tb.box(.35,2.2,.8,stM(.4,.8),[TX0+SW-.2,TY+1.35,TZ0+s*.9]);tb.box(.42,.42,SW*2-.1,stL(1,.2),[TX0+SW-.2,TY+2.24,TZ0]);tb.box(.1,2,1.2,dark,[TX0+SW-.75,TY+1.25,TZ0]);
 tb.a(frus(SW+.2,SW-.25,.5),stL(3,.3),[TX0,TY+2.7,TZ0],[0,PI/4,0]);tb.a(frus(SW-.3,SW-.75,.5),stM(2,.3),[TX0,TY+3.2,TZ0],[0,PI/4,0]);
 for(const zz of[-.95,0,.95])tb.box(.3,1.5,.3,stM(.2,.6),[TX0-.25,TY+4.2,TZ0+zz]);for(const yy of[3.55,4.3,4.95])tb.box(.3,.22,2.3,stL(.8,.1),[TX0-.25,TY+yy,TZ0]);tb.cyl(.26,.26,.12,carvM,[TX0-.06,TY+4.62,TZ0+.48],[0,0,PI/2],12);tb.cyl(.26,.26,.12,carvM,[TX0-.06,TY+4.62,TZ0-.48],[0,0,PI/2],12);tb.sph(.5,moss,[TX0-.25,TY+5.05,TZ0+.4],[1.2,.3,1]);
 // a broken corner: tumbled blocks at the foot of the north-west corner
 for(let i=0;i<9;i++){const s=R(.45,.8);const x=TX0-hwB(0)-R(0,2.5),z=TZ0-hwB(0)+R(-1,2.5);tb.box(s*1.3,s*.7,s,stM(.4,.3),[x,hgt(x,z)+s*.3,z],[R(-.3,.3),R(0,3),R(-.3,.3)]);}
 // broken pillars + fallen blocks around the base
 [[9.5,7],[9,-7],[-8,7],[-9,-7],[-5,9.5],[5,-9.5]].forEach(([x,z],i)=>{x+=TX0;z+=TZ0;if(strD(x,z)<2.2)return;const h=R(1.5,4);tb.cyl(.5,.55,h,stM(1,h/2),[x,hgt(x,z)+h/2,z],[R(-.05,.05),0,R(-.08,.08)],10);tb.box(1.3,.3,1.3,stM(.5,.2),[x,hgt(x,z)+.15,z]);tb.sph(.5,moss,[x,hgt(x,z)+h,z],[1,.3,1]);});
 for(let i=0;i<14;i++){const a=R(0,6.28),r=R(7.5,10),x=TX0+Math.cos(a)*r,z=TZ0+Math.sin(a)*r;if(strD(x,z)<2)continue;const s=R(.5,1);tb.box(s*1.4,s*.7,s,stM(.5,.3),[x,hgt(x,z)+s*.3,z],[R(-.2,.2),R(0,3),R(-.2,.2)]);}
 tb.done(P,INK1,[moss]);
 // ---------- vines: hanging from giant canopies and draped over the cliff and temple ----------
 const vb=new Bld(),vineM=LM(0x3a5a28),vineL=[];
 const vine=(a,b,sag,r=.05)=>{const pts=[];for(let i=0;i<=10;i++){const u=i/10;pts.push(new THREE.Vector3(lerp(a[0],b[0],u)+Math.sin(u*9+a[0])*.15,lerp(a[1],b[1],u)-Math.sin(u*PI)*sag,lerp(a[2],b[2],u)));}vb.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,r,5),vineM);for(let i=1;i<10;i++)if(rnd()<.8)vineL.push(pts[i]);};
 giants.forEach(([x,y,z,s])=>{for(let k=0;k<5;k++){const a=R(0,6.28),r=R(2,4.5)*s,top=y+R(14,16)*s;const bx=x+Math.cos(a)*r,bz=z+Math.sin(a)*r;vine([bx,top,bz],[bx+R(-.5,.5),y+R(1,5),bz+R(-.5,.5)],0,R(.03,.06));}});
 for(let i=0;i<giants.length;i++){const A=giants[i],B=giants[(i+1)%giants.length];const d=Math.hypot(A[0]-B[0],A[2]-B[2]);if(d<22)vine([A[0],A[1]+R(10,14),A[2]],[B[0],B[1]+R(10,14),B[2]],R(3,6),.09);}
 for(let i=0;i<34;i++){const x=R(-36,36);if(notchW(x)>.02)continue;const top=cTop(x),yb=R(top*.3,top*.75);vine([x,top+.12,zW(x,top)+.45],[x+R(-.4,.4),yb,zW(x,yb)+.85],0,R(.04,.07));}
 for(let k=0;k<NT;k++){const hw=hwT(k)+.16,y=TH*k+TH*.8+.25;for(let i=0;i<5;i++){const sd=Math.floor(R(0,4)),off=R(-hw+.4,hw-.4);const p=sd===0?[TX0+hw,y,TZ0+off]:sd===1?[TX0-hw,y,TZ0+off]:sd===2?[TX0+off,y,TZ0+hw]:[TX0+off,y,TZ0-hw];if(sd===0&&Math.abs(off)<2.4)continue;vine(p,[p[0],y-R(.8,TH*1.2),p[2]],0,.04);}}
 vb.done(P,null);
 scat(P,new THREE.PlaneGeometry(.32,.2).translate(.16,0,0),LM(0x5fa03a,{side:THREE.DoubleSide}),vineL.length,i=>[vineL[i].x,vineL[i].y,vineL[i].z,R(.8,1.4),R(0,6.3),[0x5fa03a,0x7ab848,0x3f8034][i%3],1,R(-1,1),R(-.8,.8)],0);
 // cliff foot talus (on the ground) + plants and stones sitting on the ledges
 scatInk(P,rockG[0],GL(0xffffff,.5,0,{map:stoneTx,flatShading:true}),50,()=>{const x=R(-40,40);if(notchW(x)>.1)return null;const z=zW(x,0)+R(.2,1.6),y=hgt(x,z);if(y>2)return null;return[x,y+.1,z,R(.8,2),R(0,6),[0x8a9484,0x7a8a72,0x6f7a68][Math.floor(R(0,3))],R(.7,1)];});
 scat(P,fernG,plantM,ledge.length,i=>{const l=ledge[i];return i%3?[l[0],l[1],l[2],Math.min(.9,l[3]*1.6),R(0,6.3),[0x4f9a3a,0x6ab040,0x3a8034][i%3]]:[l[0],l[1],l[2],0,0,0xffffff];});
 scat(P,bigLeafG,plantM,ledge.length,i=>{const l=ledge[i];return i%3===0?[l[0],l[1],l[2],Math.min(.75,l[3]*1.3),R(0,6.3),[0x3f8a34,0x5fa83a][i%2]]:[l[0],l[1],l[2],0,0,0xffffff];});
 scatInk(P,rockG[2],LM(0xffffff,{map:TX.stone,flatShading:true}),60,i=>{const l=ledge[(i*7)%ledge.length];return[l[0]+R(-.4,.4),l[1]+.04,l[2],R(.15,.3),R(0,6),[0x8a9484,0x9aa094][i%2]];});
 // pool rocks + stepping boulders at the waterfall foot
 scatInk(P,rockG[1],GL(0xffffff,.32,0,{map:stoneTx,flatShading:true}),60,i=>{const a=R(0,6.28),r=R(6.8,9),x=PC[0]+Math.cos(a)*r,z=PC[1]+Math.sin(a)*r;if(Math.abs(x)<4&&z>-20)return null;return[x,hgt(x,z)+.1,z,R(.5,1.4),R(0,6),[0x7f857c,0x6a7468][i%2]];});
 scatInk(P,rockG[2],LM(0xffffff,{map:stoneTx,flatShading:true}),12,i=>[R(-4,4),WY-.2,R(-31,-28.5),R(.6,1.3),R(0,6),0x5a625a]);
 // foam at the waterfall foot: churning white rings + spray puffs
 const foamM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0}}]),
  vertexShader:'#include <fog_pars_vertex>\nvarying vec2 vu;void main(){vu=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:`#include <fog_pars_fragment>
uniform float t;varying vec2 vu;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=vu-.5;float r=length(q)*2.,a=atan(q.y,q.x);float n=n2(vec2(a*5.,r*7.-t*1.6))*.6+n2(vec2(a*11.+3.,r*15.-t*2.4))*.4;
 float body=smoothstep(1.,.45,r);float k=smoothstep(.42,.62,n*body+body*.35)*body;vec3 c=mix(vec3(.72,.86,.86),vec3(.97,1.,.99),smoothstep(.5,.8,n));gl_FragColor=vec4(c,k*.9);
#include <fog_fragment>
}`});
 const foam=new THREE.Mesh(new THREE.CircleGeometry(1,40).rotateX(-PI/2),foamM);foam.scale.set(6.4,1,3.6);foam.position.set(0,WY+.04,-28.6);foam.renderOrder=4;P.add(foam);
 const foam2=new THREE.Mesh(new THREE.CircleGeometry(1,40).rotateX(-PI/2),foamM);foam2.scale.set(9.5,1,6.5);foam2.position.set(0,WY+.03,-26.5);foam2.renderOrder=4;foam2.material=foamM.clone();foam2.material.uniforms=foamM.uniforms;P.add(foam2);
 const spray=smoke(P,[0,WY+.2,-28.4],{n:18,c:0xffffff,rise:.9,spread:4,size:1.6,drift:[0,.7],op:.45,speed:1.6});
 const parrots=birds(P,8,[-10,0,-20],35,22,0x1a2a20,1.3);
 S.tick=t=>{wfM.uniforms.t.value=t;foamM.uniforms.t.value=t;spray(t);mists.forEach(g=>g(t));parrots(t);mistL.forEach(([m,x,v],i)=>{m.position.x=x+Math.sin(t*.05*v+i)*4;});};
 // ---------- ground cover: dense low tufts, ferns, litter, pebbles, twigs and flowers under every cam's frame bottom and the orbit ring ----------
 {const GC={n:240,no:3000,ok:(x,z)=>strD(x,z)>2.2&&Math.hypot(x-PC[0],z-PC[1])>8.6&&tdist(x,z)>7.8&&hgt(x,z)<3.5&&flatOk(x,z),
  leafG:new THREE.PlaneGeometry(.26,.12).rotateX(-PI/2),fernG,fernM:plantM,tuft:[0x5a9a3a,0x7ab848,0x4a8a30,0x8ac850,0x3f7a2c,0x6aa840],fern:[0x4f9a3a,0x6ab040,0x3a8034,0x88c048],litter:[0x6a5a34,0x8a7a40,0x4f6a2e,0x7a5a30,0xa08a48,0x5a7a34],rock:[0x7f857c,0x6a7468,0x8a9484],twig:[0x5a4a30,0x4a3a26],flower:FLC,flG,flS:.14},cp=[];for(const c of Object.values(cams))for(let u=0;u<=1.001;u+=.05)cp.push([lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)]);
  const camFar=(x,z)=>cp.every(q=>Math.hypot(q[0]-x,q[1]-z)>1.5),pts=[];
  for(const c of Object.values(cams))for(const e of[0,.25,.5,.75,1]){const p=c[0].map((v,i)=>lerp(v,c[1][i],e)),l=c[2].map((v,i)=>lerp(v,(c[3]||c[2])[i],e));if(p[1]-hgt(p[0],p[2])>14)continue;
   let dx=l[0]-p[0],dz=l[2]-p[2];const L=Math.hypot(dx,dz);if(L<1)continue;dx/=L;dz/=L;const hw=Math.tan((c[4]||46)*PI/360)*.5625;
   for(let k=0;k<GC.n;k++){const D=LR(1.6,Math.min(18,L*.95)),lat=LR(-1,1)*(hw*D+1.2),x=p[0]+dx*D-dz*lat,z=p[2]+dz*D+dx*lat;if(!GC.ok(x,z)||!camFar(x,z))continue;
    const y=hgt(x,z),mh=Math.min(p[1]+(l[1]-p[1])*D/L-y-.25,1.3);if(mh<.12)continue;pts.push([x,y,z,mh,D]);}}
  const O=ORB;for(let k=0;k<GC.no;k++){const a=LR(0,6.283),r=LR(O.r*.25,O.r+4),x=O.c[0]+Math.sin(a)*r,z=O.c[2]+Math.cos(a)*r;if(!GC.ok(x,z)||!camFar(x,z))continue;pts.push([x,hgt(x,z),z,1.3,99]);}
  const pk=a=>a[Math.floor(LR(0,a.length))],tu=[],fe=[],li=[],pb=[],tw=[],fl=[];
  pts.forEach(([x,y,z,mh,D])=>{const sc=Math.min(1,.35+D*.13);const bare=GC.bare&&GC.bare(x,z),q=LR();
   for(let k=0;k<4;k++){const xx=x+LR(-.6,.6),zz=z+LR(-.6,.6);li.push([xx,hgt(xx,zz)+.03,zz,LR(.7,1.4),LR(0,6.3),pk(GC.litter),1,LR(-.3,.3),LR(-.3,.3)]);}
   if(bare){if(q<.35)pb.push([x,y+.01,z,LR(.05,.14),LR(0,6),pk(GC.rock)]);else if(q<.5&&GC.twig)tw.push([x,y+.03,z,1,LR(0,6.3),pk(GC.twig),LR(.3,.8),PI/2,0]);return;}
   if(q<.58){for(let k=0;k<3;k++){const xx=x+LR(-.35,.35),zz=z+LR(-.35,.35);tu.push([xx,hgt(xx,zz),zz,Math.min(LR(.9,1.7)*sc,mh/.5),LR(0,6.3),pk(GC.tuft),LR(.8,1.3)]);}}
   else if(q<.76)fe.push([x,y,z,Math.min(LR(.4,.8)*sc,mh/.9),LR(0,6.3),pk(GC.fern)]);
   else if(q<.86)pb.push([x,y+.01,z,Math.min(LR(.07,.22),mh/.8),LR(0,6),pk(GC.rock)]);
   else if(q<.92&&GC.twig)tw.push([x,y+.03,z,1,LR(0,6.3),pk(GC.twig),LR(.4,1),PI/2,0]);
   else if(mh>.4&&D>4.5){const s=LR(.8,1.3);tu.push([x,y,z,s,LR(0,6.3),pk(GC.tuft),1]);fl.push([x+LR(-.05,.05),y+.28*s,z+LR(-.05,.05),LR(.8,1.2)*(GC.flS||1),LR(0,6),pk(GC.flower)]);}});
  scat(P,tuftG,tuftM,tu.length,i=>tu[i],0);scat(P,GC.leafG,LM(0xffffff,{side:THREE.DoubleSide}),li.length,i=>li[i],0);scat(P,GC.fernG,GC.fernM,fe.length,i=>fe[i],0);scatInk(P,rockG[2],rockM,pb.length,i=>pb[i]);
  if(tw.length)scat(P,new THREE.CylinderGeometry(.018,.03,1,5),LM(0xffffff),tw.length,i=>tw[i],0);
  scat(P,GC.flG||new THREE.IcosahedronGeometry(.05,1),LM(0xffffff,{vertexColors:!!GC.flG,emissive:0x221810}),fl.length,i=>fl[i],0);}
 S.spots={pool:[-3,WY,-22],poolBank:[-6.5,hgt(-6.5,-19),-19],templeStairs:[XS+1.4,hgt(XS+1.4,TZ0),TZ0],templeTop:[XE+.15,TY,TZ0],clearing:[2,hgt(2,0),0],stream:[sxz(18)+2,hgt(sxz(18)+2,18),18],cliffTop:[0,UY+.2,-40]};
 S.cams=cams;
 S.orbit=ORB;
});
