// ===== JUNGLE: humid overcast morning. Waterfall into a pool, overgrown temple steps, giant leaves, palms, buttress trees, vines, mist, light rain.
defSet('jungle',{title:'Jungle',desc:'Humid overcast morning in a rainforest valley: tall waterfall into a jade pool, overgrown stone temple steps, giant leaves, palms, buttress-root trees, hanging vines, orchids, mist and light rain.',
 pal:['#1f4d2b deep jungle green','#8cc63f lime','#8a8f88 wet stone grey','#e85fb0 orchid pink','#e8efea misty white'],
 mood:{sun:0xfff2d6,si:2.3,sd:[.3,.8,.4],h:1.55,hc:0xd6ecf0,hg:0x2c4a24,fog:0xa9c6c4,fn:42,ff:360,tint:[.98,1.01,1],css:'saturate(1.25) contrast(1.1) brightness(1.02)',warm:'rgba(255,220,160,.05)',leak:.4,rays:.35,ink:.95},
 sky:{top:0x3f7ec8,mid:0x9cc4d8,hor:0xe2ecde,sun:[-.12,.22,-.97],sunC:0xfff0c8,sunSize:1.8,glow:.85,cl:{cover:.5,cover2:.42,speed:.6,scale:1.2,c:0xffffff,shade:0x9fb0bc,soft:.24},
  ranges:[{c:0x5f8a8a,h:130,r:660,rough:1.3},{c:0x4a7a62,h:90,r:600,rough:1.5},{c:0x3a6a48,h:58,r:550,rough:1.7}]},
 weather:'rain',wx:{n:1700,op:.28,s:.03}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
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
 const mistL=[];for(let i=0;i<34;i++){const a=R(0,6.28),r=R(32,140),x=-6+Math.sin(a)*r,z=-10+Math.cos(a)*r;const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTx,color:0xeef4f0,transparent:true,depthWrite:false,opacity:R(.18,.32)}));const sc=R(18,40);m.scale.set(sc*1.8,sc*.6,1);m.position.set(x,hgt(x,z)+R(3,14),z);P.add(m);mistL.push([m,x,R(.5,1.5)]);}
 // ---------- plants ----------
 const canopy=(n,det,spread,y0,y1,flat)=>{const gs=[],c=new THREE.Color();for(let i=0;i<n;i++){const r=R(.85,1.3),g=new THREE.IcosahedronGeometry(r,det);const p=g.attributes.position;const q=[R(-spread,spread),R(y0,y1),R(-spread,spread)];
   for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=1+.16*Math.sin(x*9+i)*Math.sin(y*8)*Math.sin(z*9+2);p.setXYZ(j,x*f,y*f*flat,z*f);}const nn=g.attributes.normal;for(let j=0;j<p.count;j++){const v=new THREE.Vector3(p.getX(j),p.getY(j)/.7,p.getZ(j)).normalize();nn.setXYZ(j,v.x,v.y,v.z);}g.translate(...q);
   const tint=[R(.85,1.05),R(.92,1.1),R(.8,1)];const col=[];for(let j=0;j<p.count;j++){const v=cl((p.getY(j)-y0+.8)/(y1-y0+2)),k2=.45+.65*v;c.setRGB(k2*tint[0],k2*tint[1],k2*tint[2]);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g);}return mergeGeometries(gs);};
 const leafMat=LM(0xffffff,{vertexColors:true,map:leafTx}),barkMat=LM(0xa49a84,{map:barkTx});
 const GRN=[0x2f6a2e,0x3f7d34,0x24572a,0x4f8a38,0x5f9a3a,0x2a6040,0x3a7a48];
 // buttress-root giant: tall pale trunk with flared fins, broad high canopy
 const giantTrunk=(()=>{const gs=[new THREE.LatheGeometry([[1.5,-.4],[1.1,0],[.75,1.2],[.6,4],[.5,10],[.42,16],[.3,19],[0,19.2]].map(q=>new THREE.Vector2(...q)),12).toNonIndexed()];
  for(let i=0;i<6;i++){const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(3.2+R(-.6,.6),0),new THREE.Vector2(.2,4.5+R(-1,1))]);const g=new THREE.ExtrudeGeometry(sh,{depth:.28,bevelEnabled:false}).translate(0,-.2,-.14);g.rotateY(i/6*2*PI+R(-.2,.2));gs.push(g.toNonIndexed());}
  for(let i=0;i<4;i++){const b=new THREE.CylinderGeometry(.12,.22,5,6).translate(0,2.5,0);b.rotateZ(.9);b.rotateY(i*1.6+.3);b.translate(0,14+i*.8,0);gs.push(b.toNonIndexed());}
  for(const g of gs){for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));}return mergeGeometries(gs);})();
 const giantCan=[canopy(10,2,5,17,21,.55),canopy(9,2,4.2,16,20,.6)],farCan=canopy(4,0,1.2,2.4,4.2,.85);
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
  highWide:[[14,30,24],[9,44,22],[-6,22,-40],[-6,40,-80],48,8]};
 const ORB={c:[2,4,-12],r:14,h:5};for(let k=0;k<24;k++){const a=k/24*2*PI;KEEP.push([ORB.c[0]+Math.sin(a)*ORB.r,ORB.c[2]+Math.cos(a)*ORB.r]);}
 for(const c of Object.values(cams)){for(let u=0;u<=1;u+=.1)KEEP.push([lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)]);for(const e of[0,1]){const p=c[e],l=c[e+2],d=Math.hypot(l[0]-p[0],l[2]-p[2]);for(let k=1;k<=6;k++)KEEP.push([p[0]+(l[0]-p[0])/d*k,p[2]+(l[2]-p[2])/d*k]);}}
 const flatOk=(x,z)=>{const e=1.2,a=hgt(x+e,z),b=hgt(x-e,z),c=hgt(x,z+e),d=hgt(x,z-e);return Math.abs(a-b)+Math.abs(c-d)<1.4;};
 const giants=[];for(let i=0;i<4000&&giants.length<140;i++){const a=R(0,6.283),r=R(24,110),x=OC[0]+Math.sin(a)*r,z=OC[1]+Math.cos(a)*r;if(strD(x,z)<4||Math.hypot(x-PC[0],z-PC[1])<11||tdist(x,z)<10||!flatOk(x,z)||!clear(x,z,9))continue;if(Math.abs(x)<9&&z<-26&&z>-40)continue;if(giants.some(q=>Math.hypot(q[0]-x,q[2]-z)<9))continue;giants.push([x,hgt(x,z)-.2,z,R(.8,1.15),R(0,6.3),GRN[Math.floor(R(0,GRN.length))]]);}
 giantCan.forEach((g,q)=>{const L=giants.filter((_,i)=>i%2===q);scat(P,g,leafMat,L.length,i=>L[i]);});scatInk(P,giantTrunk,barkMat,giants.length,i=>[...giants[i].slice(0,5),0xffffff]);
 const far=[];for(let i=0;i<6000;i++){const a=R(0,6.283),r=R(60,500),x=Math.sin(a)*r,z=-10+Math.cos(a)*r;if(!flatOk(x,z)&&r<120)continue;far.push([x,hgt(x,z)-.4,z,R(3.5,5.5),R(0,6.3),GRN[Math.floor(R(0,GRN.length))]]);}
 scat(P,farCan,leafMat,far.length,i=>far[i],0);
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
 // ---------- temple ruins: stepped pyramid with a central stair, shrine, broken pillars, moss ----------
 const tb=new Bld(),stM=(a,b)=>LM(0x9aa096,{map:rep(stoneTx,a,b)}),moss=LM(0x4f7a38,{map:rep(TX.leaf,2,2)}),dark=LM(0x2a2c28);
 const TX0=TEMP[0],TZ0=TEMP[1],TH=1.5;for(let k=0;k<5;k++){const w=13-k*2.2;tb.box(w,TH,w,stM(w/3,TH/1.5),[TX0,TH*(k+.5),TZ0]);tb.box(w+.25,.12,w+.25,moss,[TX0+R(-.3,.3),TH*(k+1)+.02,TZ0+R(-.3,.3)],[0,R(-.05,.05),0]);
  for(let q=0;q<5;q++){const s=rnd()<.5?1:-1,ax=rnd()<.5;const off=R(-w/2+.6,w/2-.6);tb.box(R(.8,1.6),R(.3,.7),.4,moss,ax?[TX0+off,TH*(k+.3+R(0,.5)),TZ0+s*(w/2+.05)]:[TX0+s*(w/2+.05),TH*(k+.3+R(0,.5)),TZ0+off],[0,ax?0:PI/2,0]);}}
 // stairs facing +x (toward the stream)
 for(let i=0;i<15;i++){const y=i*.5,x=TX0+6.5+.55-i*.47;tb.box(.5,.5,3,stM(.5,1),[x,y+.25,TZ0]);if(i%3===1)tb.box(.5,.06,R(.8,2),moss,[x+.05,y+.53,TZ0+R(-.6,.6)]);}
 for(const s of[-1,1])for(let i=0;i<7;i++)tb.box(1.0,.7,.6,stM(.5,.5),[TX0+6.4-i*1,(.65+i)/.94+.1,TZ0+s*1.8]);
 // shrine on top
 const TY=TH*5;tb.box(3.6,2.6,3.6,stM(1.2,1),[TX0,TY+1.3,TZ0]);tb.box(4.4,.5,4.4,stM(1.5,.3),[TX0,TY+2.85,TZ0]);tb.box(3,.5,3,stM(1,.3),[TX0,TY+3.35,TZ0]);tb.box(1.1,1.7,.1,dark,[TX0+1.82,TY+.9,TZ0],[0,PI/2,0]);
 for(const s of[-1,1])tb.box(.45,2.6,.45,stM(.3,1),[TX0+1.9,TY+1.3,TZ0+s*.9]);
 // broken pillars + fallen blocks around the base
 [[9.5,7],[9,-7],[-8,7],[-9,-7],[-5,9.5],[5,-9.5]].forEach(([x,z],i)=>{x+=TX0;z+=TZ0;if(strD(x,z)<2.2)return;const h=R(1.5,4);tb.cyl(.5,.55,h,stM(1,h/2),[x,hgt(x,z)+h/2,z],[R(-.05,.05),0,R(-.08,.08)],10);tb.box(1.3,.3,1.3,stM(.5,.2),[x,hgt(x,z)+.15,z]);tb.sph(.5,moss,[x,hgt(x,z)+h,z],[1,.3,1]);});
 for(let i=0;i<14;i++){const a=R(0,6.28),r=R(7.5,10),x=TX0+Math.cos(a)*r,z=TZ0+Math.sin(a)*r;if(strD(x,z)<2)continue;const s=R(.5,1);tb.box(s*1.4,s*.7,s,stM(.5,.3),[x,hgt(x,z)+s*.3,z],[R(-.2,.2),R(0,3),R(-.2,.2)]);}
 tb.done(P,INK1,[moss]);
 // ---------- vines: hanging from giant canopies and draped over the cliff and temple ----------
 const vb=new Bld(),vineM=LM(0x3a5a28),vineL=[];
 const vine=(a,b,sag,r=.05)=>{const pts=[];for(let i=0;i<=10;i++){const u=i/10;pts.push(new THREE.Vector3(lerp(a[0],b[0],u)+Math.sin(u*9+a[0])*.15,lerp(a[1],b[1],u)-Math.sin(u*PI)*sag,lerp(a[2],b[2],u)));}vb.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,r,5),vineM);for(let i=1;i<10;i++)if(rnd()<.8)vineL.push(pts[i]);};
 giants.forEach(([x,y,z,s])=>{for(let k=0;k<5;k++){const a=R(0,6.28),r=R(2,4.5)*s,top=y+R(14,16)*s;const bx=x+Math.cos(a)*r,bz=z+Math.sin(a)*r;vine([bx,top,bz],[bx+R(-.5,.5),y+R(1,5),bz+R(-.5,.5)],0,R(.03,.06));}});
 for(let i=0;i<giants.length;i++){const A=giants[i],B=giants[(i+1)%giants.length];const d=Math.hypot(A[0]-B[0],A[2]-B[2]);if(d<22)vine([A[0],A[1]+R(10,14),A[2]],[B[0],B[1]+R(10,14),B[2]],R(3,6),.09);}
 for(let i=0;i<26;i++){const x=R(-20,20);if(Math.abs(x)<4.2)continue;const top=hgt(x,-36);vine([x,top,-35.6],[x+R(-.4,.4),R(top*.2,top*.6),-33.5],-.8,R(.04,.07));}
 for(let k=0;k<5;k++){const hw=(13-k*2.2)/2+.08,y=TH*(k+1);for(let i=0;i<5;i++){const sd=Math.floor(R(0,4)),off=R(-hw+.4,hw-.4);const p=sd===0?[TX0+hw,y,TZ0+off]:sd===1?[TX0-hw,y,TZ0+off]:sd===2?[TX0+off,y,TZ0+hw]:[TX0+off,y,TZ0-hw];if(sd===0&&Math.abs(off)<2)continue;vine(p,[p[0],y-R(.8,TH*1.2),p[2]],0,.04);}}
 vb.done(P,null);
 scat(P,new THREE.PlaneGeometry(.32,.2).translate(.16,0,0),LM(0x5fa03a,{side:THREE.DoubleSide}),vineL.length,i=>[vineL[i].x,vineL[i].y,vineL[i].z,R(.8,1.4),R(0,6.3),[0x5fa03a,0x7ab848,0x3f8034][i%3],1,R(-1,1),R(-.8,.8)],0);
 // cliff texture: rocks and mossy ledges on the face
 scatInk(P,rockG[0],GL(0xffffff,.5,0,{map:stoneTx,flatShading:true}),40,()=>{const x=R(-26,26);if(Math.abs(x)<7)return null;const z=R(-31.5,-29.5),y=hgt(x,z);if(y>3)return null;return[x,y+.2,z,R(1.2,2.6),R(0,6),[0x8a9484,0x7a8a72,0x6f7a68][Math.floor(R(0,3))],R(.7,1)];});
 scat(P,bigLeafG,plantM,200,()=>{const x=R(-28,28);if(Math.abs(x)<5)return null;const z=R(-35,-31),y=hgt(x,z);if(y<1)return null;return[x,y,z+.3,R(.6,1.1),R(0,6.3),[0x3f8a34,0x5fa83a][Math.floor(R(0,2))]];});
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
 S.spots={pool:[-3,WY,-22],poolBank:[-6.5,hgt(-6.5,-19),-19],templeStairs:[TX0+7.2,hgt(TX0+7.2,TZ0),TZ0],templeTop:[TX0+2.6,TY,TZ0],clearing:[2,hgt(2,0),0],stream:[sxz(18)+2,hgt(sxz(18)+2,18),18],cliffTop:[0,UY+.2,-40]};
 S.cams=cams;
 S.orbit=ORB;
});
