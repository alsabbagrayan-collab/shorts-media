// ===== TERRACES: misty sunrise over Asian mountain rice terraces. Curved stepped paddies down a hillside, flooded ones mirror the pink-gold sky, bright rice rows,
// thatched stilt houses, a red pagoda on a spur, swaying bamboo groves, a thin waterfall, a wooden water wheel, a stone path, mist drifting between far ridges.
defSet('terraces',{title:'Rice Terraces',desc:'Misty pink-gold sunrise over mountain rice terraces: curved stepped paddies, flooded ones mirroring the sky, bright green rice rows, thatched stilt houses, a red pagoda on a spur, swaying bamboo, a thin waterfall, a wooden water wheel, a stone path, mist layers drifting between far ridges.',
 pal:['#3f9a5a jade green','#ffc2a0 sunrise peach','#d8dee6 water silver','#e0b850 thatch gold','#c0382a pagoda red'],
 mood:{sun:0xffd6aa,si:2.5,sd:[.22,.3,-.93],h:1.55,hc:0xffdcd2,hg:0x7a9a5a,fog:0xf2cebe,fn:95,ff:660,tint:[1.02,1,.98],ink:.9,css:'saturate(1.2) contrast(1.06) brightness(1.04)',warm:'rgba(255,170,140,.06)',leak:.6,rays:.5},
 sky:{top:0x6a86c8,mid:0xf4b2a6,hor:0xffcf98,sun:[.22,.1,-.97],sunC:0xffd090,sunSize:1.6,glow:1.4,cl:{cover:.46,cover2:.36,speed:.7,scale:1.1,c:0xffe0cc,shade:0xc88a9a,soft:.22},
  ranges:[{c:0xc49aa6,h:95,r:665,rough:1.2},{c:0xa88aa4,h:62,r:605,rough:1.4}]},
 weather:'petals',wx:{n:260,s:.08,c:0xfff0f0}},(S,P)=>{
 const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
 const V3=THREE.Vector3,UP=new V3(0,1,0),DH=1.5;
 const PAG=[-46,52],FALL=[104,78],WHEEL=[-13,20],HOUSES=[[18,40,.3],[29,47,.1],[9,51,-.2],[34,31,.5]];
 const px=z=>3+3.5*Math.sin(z*.07);                    // stone path line
 const base=(x,z)=>.32*z+7*Math.sin(x*.035+z*.012)+4*Math.sin(x*.011-z*.02)+1.5*nz(x*1.2,z*1.2,1)+8*Math.exp(-((x-PAG[0])**2+(z-PAG[1])**2)/180)+24*Math.exp(-((x-FALL[0]-10)**2)/140-((z-FALL[1])**2)/500);
 const tzone=(x,z)=>ss(-45,-32,z)*ss(230,205,z)*ss(170,145,Math.abs(x))*(1-Math.exp(-((x-PAG[0])**2+(z-PAG[1])**2)/90))*(1-ss(18,8,Math.hypot(x-FALL[0]-8,(z-FALL[1])*.5)))*(1-ss(2.2,1.2,Math.abs(x-px(z)))*ss(-35,-25,z)*ss(90,80,z));
 const terr=(x,z)=>{const b=base(x,z),n=Math.floor(b/DH),f=b/DH-n,tz=tzone(x,z);const yT=DH*(n+ss(.8,.97,f))+.22*ss(.07,0,f);return[lerp(b,yT,tz),n,f,tz];};
 const valley=(x,z)=>-14+55*Math.exp(-Math.pow((z+170)/45,2))*(.7+.3*Math.sin(x*.02))+85*Math.exp(-Math.pow((z+300)/60,2))*(.7+.3*Math.sin(x*.013+1))+120*ss(-380,-520,z)*(.75+.25*Math.sin(x*.009+2))+4*nz(x*.5,z*.5,1);
 const hgt=(x,z)=>{let y=z>-58?terr(x,z)[0]:base(x,z);if(z<-40)y=lerp(y,valley(x,z),ss(-40,-62,z));y+=ss(150,320,Math.abs(x))*90*(.7+.3*nz(x*.3,z*.3,1))+ss(220,420,z)*90;return y;};
 const flooded=(n,x)=>fr(Math.sin(n*12.9898+Math.floor((x+300)/34)*78.233)*43758.5)<.55;
 const gy=(x,z)=>hgt(x,z);
 const lvl=(x,z)=>{const[y,n,f]=terr(x,z);return DH*n;};
 // ---------- cameras ----------
 const cams={
  riceLow:[[8,gy(8,30)+1.3,30],[5,gy(5,28)+1.3,28],[-6,lvl(-6,-6)+1,-8],[-12,lvl(-12,-16),-20],44,16],
  mirrorGlide:[[-34,gy(-34,14)+1.4,14],[-16,gy(-16,12)+1.4,12],[-30,gy(-30,-6),-14],[-10,gy(-10,-8),-16],42,14],
  pagodaPush:[[-18,gy(-18,24)+2,24],[-25,gy(-25,31)+2.4,31],[PAG[0],base(...PAG)+8,PAG[1]],[PAG[0],base(...PAG)+9,PAG[1]],44,13],
  wheelLow:[[WHEEL[0]+9,gy(WHEEL[0]+9,WHEEL[1]-14)+2.4,WHEEL[1]-14],[WHEEL[0]+6.5,gy(WHEEL[0]+6.5,WHEEL[1]-12)+2.2,WHEEL[1]-12],[WHEEL[0],gy(...WHEEL)+.8,WHEEL[1]+1],[WHEEL[0]-.5,gy(...WHEEL)+.8,WHEEL[1]+1],42,14],
  craneUp:[[8,gy(8,14)+2.2,14],[12,gy(12,18)+26,20],[19,gy(19,42)+3,42],[0,6,-60],46,10],
  highWide:[[30,70,120],[10,78,104],[-10,-4,-40],[-14,-2,-50],46,8],
  pathWalk:[[px(62),gy(px(62),62)+1.7,62],[px(44),gy(px(44),44)+1.7,44],[px(30),gy(px(30),30)+1,30],[px(14),gy(px(14),14),14],46,12],
  stiltLow:[[2,gy(2,13)+2.4,13],[5,gy(5,15)+2.6,15],[HOUSES[0][0],gy(HOUSES[0][0],HOUSES[0][1])+3,HOUSES[0][1]],[HOUSES[1][0]-4,gy(HOUSES[1][0],HOUSES[1][1])+3.5,HOUSES[1][1]],44,14],
  fallView:[[FALL[0]-27,gy(FALL[0]-27,FALL[1]-11)+5.5,FALL[1]-11],[FALL[0]-22,gy(FALL[0]-22,FALL[1]-7)+6.5,FALL[1]-7],[FALL[0]+3,gy(FALL[0]-2,FALL[1])+11,FALL[1]],[FALL[0]+3,gy(FALL[0]-2,FALL[1])+13,FALL[1]],50,10]};
 const KEEP=[];for(const[nm,c]of Object.entries(cams))if(nm!=='highWide')for(let u=0;u<=1.001;u+=.25){const p=[lerp(c[0][0],c[1][0],u),lerp(c[0][2],c[1][2],u)],l=[lerp(c[2][0],c[3][0],u),lerp(c[2][2],c[3][2],u)],dx=l[0]-p[0],dz=l[1]-p[1],L=Math.hypot(dx,dz)||1,m=Math.min(L,60);KEEP.push([p[0],p[1],p[0]+dx/L*m,p[1]+dz/L*m]);}
 const clearC=(x,z,r=3)=>KEEP.every(([a,b,c,d])=>{const dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,u=cl(((x-a)*dx+(z-b)*dz)/L);return Math.hypot(x-a-dx*u,z-b-dz*u)>r;});
 const busy=(x,z)=>HOUSES.some(([a,b])=>Math.hypot(x-a,z-b)<5.5)||(Math.abs(x-PAG[0])<8.5&&z-PAG[1]>-15&&z-PAG[1]<8.5)||Math.hypot(x-WHEEL[0],z-WHEEL[1])<3.5;
 // ---------- ground ----------
 const gcol=(x,z,y,s)=>{const[,n,f,tz]=z>-58?terr(x,z):[0,0,0,0];const m=nz(x*2,z*2,2);
  if(tz>.5){if(f>.78)return m>0?0x5e8a3a:0x6e9640;if(f<.07)return 0x8ab048;return flooded(n,x)?0x6a5a40:(m>.3?0x86cc3a:0x7cc232);}
  if(Math.abs(x-px(z))<1.4&&z>-35&&z<90)return 0x9a8a72;if(Math.hypot(x*.8,z-25)>95)return s>.5?0x4a6a3e:(m>.2?0x2c6230:0x3a7036);if(y<-10)return m>0?0x6aa046:0x5e9440;return s>.5?(m>0?0x5a7a4a:0x6a7a5a):m>.4?0x3e7a3a:m>-.3?0x4a8a3e:0x5a943e;};
 const NG=540,AG=620,KG=4,fG=u=>AG*(u+KG*u*u*u)/(1+KG),GC=[0,10];
 const grid=()=>{const g=new THREE.PlaneGeometry(2,2,NG,NG);g.rotateX(-PI/2);return g;};
 {const g=grid(),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=fG(p.getX(i))+GC[0],z=fG(p.getZ(i))+GC[1];p.setXYZ(i,x,hgt(x,z),z);uv.setXY(i,x/4,z/4);}
  g.computeVertexNormals();const nn=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(gcol(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)));const v=.94+.1*rnd();col.push(c.r*v,c.g*v,c.b*v);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const t=TX.grass.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;const m=add(P,g,LM(0xffffff,{vertexColors:true,map:t}));m.castShadow=false;}
 // ---------- WATER MIRRORS: one sheet, only flat flooded paddy interiors draw (sky gradient reflection + sun glint) ----------
 const mirU={t:{value:0},top:{value:hx(0x7088d0)},mid:{value:hx(0xf4b0b4)},hor:{value:hx(0xffdcaa)},deep:{value:hx(0x4a6470)},sunD:{value:new V3(.22,.1,-.97).normalize()},sunC:{value:hx(0xffd8a0)}};
 {const g=grid(),p=g.attributes.position,fl=new Float32Array(p.count);for(let i=0;i<p.count;i++){const x=fG(p.getX(i))+GC[0],z=fG(p.getZ(i))+GC[1];if(Math.abs(x)>160||z<-40||z>215){p.setXYZ(i,x,-30,z);continue;}const[y,n,f,tz]=terr(x,z);const ok=tz>.97&&flooded(n,x);fl[i]=ok?1:0;p.setXYZ(i,x,ok?DH*n+.12:y-.6,z);}
  g.setAttribute('fl',new THREE.BufferAttribute(fl,1));g.deleteAttribute('uv');
  const m=new THREE.ShaderMaterial({fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,mirU]),
   vertexShader:'#include <fog_pars_vertex>\nattribute float fl;varying float vf;varying vec3 wp;void main(){vf=fl;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
   fragmentShader:`#include <fog_pars_fragment>
uniform float t;uniform vec3 top,mid,hor,deep,sunD,sunC;varying float vf;varying vec3 wp;
void main(){vec2 q=wp.xz;float e=.05;float hh=sin(q.x*1.7+t*1.1)*sin(q.y*1.3-t*.9)+.5*sin(q.x*3.1-q.y*2.3+t*1.7);vec3 n=normalize(vec3(cos(q.x*1.7+t)*.012,1.,cos(q.y*1.3-t)*.012+hh*.004));
 vec3 v=normalize(cameraPosition-wp);vec3 r=reflect(-v,n);float ry=max(r.y,0.);vec3 sk=mix(hor,mid,smoothstep(0.,.22,ry));sk=mix(sk,top,smoothstep(.22,.8,ry));float fr=pow(1.-max(dot(n,v),0.),3.);
 vec3 c=mix(deep,sk,.55+.4*fr);c+=sunC*(pow(max(dot(r,sunD),0.),180.)*1.6+pow(max(dot(r,sunD),0.),12.)*.18);gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`});const me=new THREE.Mesh(g,m);me.frustumCulled=false;P.add(me);}
 // valley river far below
 water(P,1400,90,[0,-13.2,-78],{deep:0x2f7890,shal:0x5aaec0,sky:0xffd8c0,rs:.6,glint:1.2});
 // ---------- rice: rows of bright tufts on dry paddies, young shoots in the flooded ones (instanced, swaying) ----------
 const swayU={value:0};const swayM=o=>{const m=LM(0xffffff,o);m.onBeforeCompile=sh=>{sh.uniforms.ft=swayU;sh.vertexShader='uniform float ft;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;\n#else\nvec3 ip=vec3(0.);\n#endif\nfloat sw=max(position.y,0.)*(sin(ft*1.4+ip.x*.2+ip.z*.15)*.06+sin(ft*3.1+ip.x*.7+ip.z*.4)*.015);transformed.x+=sw;transformed.z+=sw*.6;');};return m;};
 const riceM=swayM({vertexColors:true,side:THREE.DoubleSide});const RICE=[];
 for(let i=0;i<120000&&RICE.length<52000;i++){const r=Math.sqrt(rnd())*95,a=R(0,2*PI),x=Math.sin(a)*r*1.3,z=25+Math.cos(a)*r;const[y,n,f,tz]=terr(x,z);if(tz<.97||f>.76||f<.09||busy(x,z))continue;const fld=flooded(n,x);
  const row=fr(f*7.5);if(row>.38)continue;if(fld&&rnd()<.55)continue;RICE.push([x,DH*n+(fld?.1:0),z,fld?R(.45,.7):R(.85,1.3),R(0,6),fld?[0x9ae040,0x86d03a][i%2]:[0x7cd030,0x8ade3a,0x6ac02a,0xa8e048][i%4],fld?.9:R(1,1.5)]);}
 scat(P,tuftG,riceM,RICE.length,i=>RICE[i],0);
 // ---------- materials ----------
 const thatchTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#d8aa48';x.fillRect(0,0,w,h);for(let i=0;i<2200;i++){x.strokeStyle=['rgba(150,100,30,.5)','rgba(255,230,150,.6)','rgba(120,80,20,.4)'][i%3];x.lineWidth=1.2;const a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R(-2,2),b+R(10,24));x.stroke();}for(let j=0;j<8;j++){x.fillStyle='rgba(110,70,20,.35)';x.fillRect(0,j*32+28,w,4);}},[1,1]);
 const weaveTx=ctex(128,128,(x,w,h)=>{x.fillStyle='#a89070';x.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=0;i<16;i++){const hz=((i+j)%4)<2,a=i*8,b=j*8;
   if(hz){x.fillStyle='#d6c49a';x.fillRect(a,b+1,8,6);x.fillStyle='rgba(255,240,200,.55)';x.fillRect(a,b+2,8,1);x.fillStyle='rgba(90,60,25,.45)';x.fillRect(a,b+6,8,1);}
   else{x.fillStyle='#bfa77a';x.fillRect(a+1,b,6,8);x.fillStyle='rgba(255,235,190,.4)';x.fillRect(a+2,b,1,8);x.fillStyle='rgba(80,50,20,.5)';x.fillRect(a+6,b,1,8);}}},[1,1]);
 const courseTx=ctex(256,256,(x,w,h)=>{x.fillStyle='#6e6a60';x.fillRect(0,0,w,h);for(let j=0;j<8;j++){let a=(j%2)*-24;while(a<w){const bw=R(34,58);const g=150+Math.floor(R(-18,18));x.fillStyle=`rgb(${g+18},${g+10},${g-6})`;x.fillRect(a+2,j*32+2,bw-4,28);x.fillStyle='rgba(255,250,230,.18)';x.fillRect(a+2,j*32+2,bw-4,3);x.fillStyle='rgba(40,35,30,.25)';x.fillRect(a+2,j*32+26,bw-4,4);for(let k=0;k<6;k++){x.fillStyle='rgba(70,90,60,.25)';x.fillRect(a+R(4,bw-8),j*32+R(4,24),R(2,6),R(1,3));}a+=bw;}}});
 const thatchM=LM(0xffffff,{map:rep(thatchTx,.5,.5)}),weaveM=LM(0xffffff,{map:rep(weaveTx,4,1.6)}),postM=LM(0x6a4a30,{map:TX.wood}),woodM=LM(0xb08a60,{map:TX.wood}),stoneM=LM(0xffffff,{map:TX.stone}),
  redM=GL(0xc0382a,.4,.05),tileM=GL(0x34364a,.35,.2),goldM=GL(0xe8b040,.3,.6),creamM=LM(0xf2e8d0),ropeM=LM(0x8a6a40);
 const lineB=(b,a,c,r,m)=>{const A=new V3(...a),C=new V3(...c),d=C.clone().sub(A),L=d.length();const e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()));b.a(new THREE.CylinderGeometry(r,r,L,5,1,true),m,[(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2],[e.x,e.y,e.z]);};
 const B=new Bld();
 // ---------- stilt houses ----------
 const SMK=[];for(const[x,z,ry]of HOUSES){const c=Math.cos(ry),s=Math.sin(ry),Pt=(a,h,d)=>[x+a*c+d*s,h,z-a*s+d*c],R3=[0,ry,0];let top=-99;for(const a of[-3,0,3])for(const d of[-2.4,0,2.4])top=Math.max(top,gy(...[Pt(a,0,d)[0],Pt(a,0,d)[2]]));const fy=top+2.2;
  for(const a of[-3,0,3])for(const d of[-2.4,0,2.4]){const p=Pt(a,0,d),g=gy(p[0],p[2]);B.cyl(.14,.17,fy-g+.2,postM,[p[0],(fy+g)/2,p[2]],null,8);B.box(.5,.2,.5,stoneM,[p[0],g+.1,p[2]]);}
  B.box(7.4,.25,5.6,woodM,Pt(0,fy,0),R3);B.box(6.4,2.4,4.6,weaveM,Pt(0,fy+1.3,-.2),R3);for(const a of[-3.2,3.2])for(const d of[-2.5,2.1])B.box(.18,2.6,.18,postM,Pt(a,fy+1.3,d),R3);
  B.box(1,1.8,.1,LM(0x3a2414),Pt(-1.2,fy+1.05,2.15),R3);B.box(1.1,.7,.1,WIN.lit,Pt(1.5,fy+1.5,2.15),R3);B.box(.1,.7,1,WIN.lit,Pt(3.22,fy+1.5,-.2),R3);
  for(let k=0;k<=8;k++)B.box(.06,.7,.06,postM,Pt(-3.6+k*.9,fy+.45,2.7),R3);B.box(7.4,.07,.07,postM,Pt(0,fy+.8,2.7),R3);
  const rf=new THREE.Shape([new THREE.Vector2(-4.4,0),new THREE.Vector2(0,3.4),new THREE.Vector2(4.4,0)]);const rg=new THREE.ExtrudeGeometry(rf,{depth:6.6,bevelEnabled:true,bevelSize:.18,bevelThickness:.2,bevelSegments:1}).translate(0,0,-3.3);
  const rp=rg.attributes.position;for(let i=0;i<rp.count;i++){const zz=rp.getZ(i)/3.3,xx=rp.getX(i)/4.4;rp.setY(i,rp.getY(i)+.35*Math.abs(xx)*Math.abs(zz)+.25*zz*zz);}rg.computeVertexNormals();B.a(rg,thatchM,Pt(0,fy+2.45,-.2),[0,ry+PI/2,0]);
  B.box(.35,.3,7.2,LM(0x8a6a30),Pt(0,fy+5.95,-.2),[0,ry+PI/2,0]);
  {const L=fy-gy(...[Pt(-2,0,4.4)[0],Pt(-2,0,4.4)[2]]);const a0=Pt(-2.2,fy,2.8),a1=Pt(-2.2,fy-L,4.6);for(const q of[-.3,.3]){const o=[q*c,0,-q*s];lineB(B,[a0[0]+o[0],a0[1],a0[2]+o[2]],[a1[0]+o[0],a1[1],a1[2]+o[2]],.05,postM);}for(let k=1;k<6;k++){const u=k/6;B.box(.6,.05,.06,postM,[lerp(a0[0],a1[0],u),lerp(a0[1],a1[1],u),lerp(a0[2],a1[2],u)],R3);}}
  for(const k of[0,1,2])B.box(R(.3,.5),R(.3,.5),R(.3,.5),LM(0xc8a46a,{map:weaveTx}),Pt(2+k*.5,fy+.3,2.3),R3);B.cyl(.25,.2,.45,LM(0x7a5038),Pt(-3,fy+.3,2.2),null,10);
  for(const hh of[.35,1.3,2.35])for(const d of[-2.52,2.12])lineB(B,Pt(-3.25,fy+hh,d),Pt(3.25,fy+hh,d),.07,LM(0x9ab050));
  for(const hh of[.35,1.3,2.35])for(const a of[-3.22,3.22])lineB(B,Pt(a,fy+hh,-2.5),Pt(a,fy+hh,2.1),.07,LM(0x9ab050));
  for(let k=0;k<5;k++){const q=Pt(-1.6+k*.8,fy+2.15,2.75);B.cyl(.02,.02,.35,ropeM,q,null,4);B.a(new THREE.ConeGeometry(.13,.5,6).rotateX(PI),LM(0xf0b030),[q[0],q[1]-.4,q[2]]);}
  for(const[a,d,r]of[[.6,2.4,.3],[1.2,2.5,.22],[-.4,2.45,.26]])B.cyl(r,r*.75,r*1.3,LM(0xffffff,{map:rep(weaveTx,3,1)}),Pt(a,fy+.12+r*.65,d),null,12);
  B.box(1.6,.05,1,LM(0xd04a3a),Pt(2.4,fy+.82,2.72),R3);
  SMK.push(Pt(1,fy+5.6,-.2));}
 // ---------- pagoda on the spur: stepped stone plinth (courses, stairs, railings, stone lanterns) + five tiers with brackets, lattice, gold finials and bells ----------
 const LAMP=[];{const[x,z]=PAG,y0=base(x,z)-.4;const cM=(w,h)=>LM(0xffffff,{map:rep(courseTx,w/3,h/1.6)});
  const TI=[[13.5,y0-8,y0-2.6],[11.6,y0-2.6,y0-.4],[9.8,y0-.4,y0+1.6]];for(const[w,a0,a1]of TI){B.box(w,a1-a0,w,cM(w,a1-a0),[x,(a0+a1)/2,z]);B.box(w+.3,.22,w+.3,stoneM,[x,a1-.11,z]);}
  // front stairs (facing the terraces, -z) with balustrades
  const sx=x,szF=z-TI[0][0]/2;for(let k=0;k<14;k++){const yt=y0+1.6-k*.5,zz=szF-.1-k*.5+ (k<4?(TI[0][0]-TI[2][0])/2:0)*0;const g=gy(sx,zz)-.6;if(yt<g+.1)break;B.box(3.4,yt-g,.52,stoneM,[sx,(yt+g)/2,zz]);
   for(const q of[-1,1]){B.box(.35,yt-g+.7,.5,cM(.5,1),[sx+q*1.9,(yt+.7+g)/2,zz]);}}
  B.box(3.4,9.6,szF-(z-TI[2][0]/2)+.2,stoneM,[x,y0-3.2,(szF+z-TI[2][0]/2)/2-.05]);for(const q of[-1,1])B.box(.35,.7,szF-(z-TI[2][0]/2)+.2,cM(1.5,.5),[x+q*1.9,y0+1.95,(szF+z-TI[2][0]/2)/2-.05]);
  // red railing round the top platform
  const rw=TI[2][0]/2-.25;for(const s2 of[-1,1])for(let k=0;k<=12;k++){const u=-rw+k*(2*rw/12);if(Math.abs(u)>1.8||s2>0){B.box(.12,.9,.12,redM,[x+u,y0+2.05,z+s2*rw]);}B.box(.12,.9,.12,redM,[x+s2*rw,y0+2.05,z+u]);}
  for(const s2 of[-1,1]){B.box(2*rw,.1,.12,redM,[x,y0+2.45,z+s2*rw+(s2<0?0:0)]);B.box(.12,.1,2*rw,redM,[x+s2*rw,y0+2.45,z]);}
  // stone lanterns: platform corners + stair foot
  const lantern=(lx,ly,lz,sc=1)=>{B.box(.8*sc,.3*sc,.8*sc,stoneM,[lx,ly+.15*sc,lz]);B.cyl(.16*sc,.2*sc,1.1*sc,stoneM,[lx,ly+.85*sc,lz],null,8);B.box(.7*sc,.12*sc,.7*sc,stoneM,[lx,ly+1.45*sc,lz]);
   B.box(.5*sc,.5*sc,.5*sc,LM(0xffe6a0,{emissive:0xffb050,emissiveIntensity:.9}),[lx,ly+1.76*sc,lz]);B.a(new THREE.ConeGeometry(.62*sc,.5*sc,4).rotateY(PI/4),stoneM,[lx,ly+2.25*sc,lz]);B.sph(.12*sc,stoneM,[lx,ly+2.55*sc,lz]);LAMP.push([lx,ly+1.76*sc,lz,sc]);};
  for(const q of[-1,1]){lantern(x+q*3.6,y0+1.6,z-rw+.6,.8);const fz=szF-6.6,fx=x+q*3;lantern(fx,gy(fx,fz),fz,1.1);}
  // tiers
  let y=y0+1.9;for(let i=0;i<5;i++){const w=6.6-i*1.05,h=i?2.2:3;B.box(w,h,w,i%2?creamM:redM,[x,y+h/2,z]);for(const s2 of[-1,1]){B.box(.25,h,.25,redM,[x+s2*w/2,y+h/2,z+w/2]);B.box(.25,h,.25,redM,[x+s2*w/2,y+h/2,z-w/2]);}
   for(const[fx,fz,ry]of[[0,1,0],[0,-1,0],[1,0,PI/2],[-1,0,PI/2]]){const c2=[x+fx*(w/2+.04),y+h*.48,z+fz*(w/2+.04)];B.box(w*.42,h*.5,.08,LM(0x3a1a10),c2,[0,ry,0]);for(let k=-2;k<=2;k++)B.box(.07,h*.5,.12,i%2?redM:goldM,[c2[0]+(fz?k*w*.08:0),c2[1],c2[2]+(fx?k*w*.08:0)]);B.box(w*.46,.1,.14,i%2?redM:goldM,[c2[0],c2[1]+h*.26,c2[2]],[0,ry,0]);}
   y+=h;const rw2=w/2+1.6;for(const[fx,fz]of[[0,1],[0,-1],[1,0],[-1,0]])for(let k=-3;k<=3;k++)B.box(.28,.26,.5,k%2?redM:goldM,[x+fx*(w/2+.25)+(fz?k*w/7:0),y-.08,z+fz*(w/2+.25)+(fx?k*w/7:0)]);
   const cg=new THREE.ConeGeometry(rw2*1.414,1.5,4,2).rotateY(PI/4);const cp=cg.attributes.position;for(let k=0;k<cp.count;k++){if(cp.getY(k)<-.7){const ax=Math.abs(cp.getX(k)),az=Math.abs(cp.getZ(k));cp.setY(k,cp.getY(k)+.45*Math.pow(Math.max(ax,az)/rw2,6));}}cg.computeVertexNormals();
   B.a(cg,tileM,[x,y+.55,z]);for(const sx2 of[-1,1])for(const sz of[-1,1]){const cx=x+sx2*rw2*.98,cz=z+sz*rw2*.98;B.a(new THREE.ConeGeometry(.12,.7,6),goldM,[cx,y+.25,cz],[sz*.6,0,-sx2*.6]);B.cyl(.015,.015,.5,ropeM,[cx,y-.05,cz],null,4);B.a(new THREE.CylinderGeometry(.06,.14,.24,8),goldM,[cx,y-.4,cz]);B.sph(.04,goldM,[cx,y-.55,cz]);}
   B.box(w*.7,.3,w*.7,redM,[x,y+.05,z]);y+=.9;}
  B.cyl(.1,.16,3.4,goldM,[x,y+1.6,z],null,8);for(let k=0;k<5;k++)B.tor(.32-k*.04,.06,goldM,[x,y+.6+k*.5,z],[PI/2,0,0]);B.sph(.25,goldM,[x,y+3.4,z]);}
 for(const[lx,ly,lz,sc]of LAMP)glow(P,[lx,ly,lz],0xffc070,2*sc,.55);
 // ---------- water wheel with bamboo flume ----------
 const wheelB=new Bld();{for(const s of[-1,1])wheelB.tor(2,.09,woodM,[s*.45,0,0],[0,PI/2,0]);for(let k=0;k<12;k++){const a=k/12*2*PI;wheelB.box(.08,4,.08,woodM,[.45,0,0],[a,0,0]);wheelB.box(.08,4,.08,woodM,[-.45,0,0],[a,0,0]);wheelB.box(1.1,.08,.6,postM,[0,Math.cos(a)*2,Math.sin(a)*2],[a,0,0]);}wheelB.cyl(.18,.18,1.4,postM,[0,0,0],[0,0,PI/2],10);}
 const[wx,wz]=WHEEL,wy=lvl(wx,wz)+1.6;const wheel=wheelB.done(P,INK1);wheel.position.set(wx,wy,wz);
 {for(const s of[-1,1]){const g=gy(wx+s*.9,wz);B.box(.25,wy-g+.3,.25,postM,[wx+s*.9,(wy+g)/2,wz]);}B.cyl(.22,.22,.15,stoneM,[wx,wy,wz],[0,0,PI/2]);
  const a=[wx,wy+2.3,wz-1.4],c2=[wx+2,gy(wx+2,wz-14)+2.2,wz-14];lineB(B,a,c2,.2,LM(0x9ab050));for(let u=.25;u<1;u+=.25){const p=[lerp(a[0],c2[0],u),lerp(a[1],c2[1],u),lerp(a[2],c2[2],u)],g=gy(p[0],p[2]);B.box(.12,p[1]-g,.12,postM,[p[0],(p[1]+g)/2,p[2]]);}}
 const wheelSp=smoke(P,[wx,wy-1.6,wz],{n:8,c:0xffffff,rise:.3,spread:.8,size:.7,drift:[0,.1],op:.5,speed:2});
 // ---------- stone path: steps of flat stones down the terraces ----------
 {const L=[];for(let z=88;z>-34;z-=.75){const x=px(z)+R(-.15,.15);L.push([x,gy(x,z)+.03,z,R(.55,.75),R(0,6),[0xb0a898,0x9a948a,0xc0b8a8][Math.floor(R(0,3))],.5]);if(rnd()<.5)L.push([x+R(-1.2,1.2),gy(x,z)+.02,z+R(-.3,.3),R(.25,.4),R(0,6),0x8a867e,.5]);}scatInk(P,new THREE.CylinderGeometry(1,1.1,.25,7),stoneM,L.length,i=>L[i]);}
 // ---------- thin waterfall down a rock outcrop ----------
 {const crM=LM(0xffffff,{flatShading:true}),CR=[];for(let i=0;i<120;i++){const a=R(-1.2,1.2),r=R(3,16),x=FALL[0]+12+Math.cos(a+PI)*r*.6+R(0,10),z=FALL[1]+Math.sin(a)*r*1.4,s=R(3,8);if(x<FALL[0]+2.5&&Math.abs(z-FALL[1])<7)continue;CR.push([x,gy(x,z)+R(-1,s*.3),z,s,R(0,6),[0x8a9288,0x9a9e94,0x7e887c][i%3],R(.7,1.2)]);}for(let k=0;k<38;k++){const yy=R(-1,31),x=FALL[0]+5+R(0,3)+yy*.05,z=FALL[1]+R(-5.5,5.5);CR.push([x,gy(FALL[0]-2,FALL[1])+yy,z,R(2.6,4.4),R(0,6),[0x9aa092,0xa8a896,0x8a9488][k%3],R(.8,1.2)]);}
  for(let k=0;k<10;k++){const x=FALL[0]+R(-3,1),z=FALL[1]+(k%2?1:-1)*R(2.2,5),y=gy(x,z);CR.push([x,y-.2,z,R(.6,1.4),R(0,6),0x9aa092,R(.6,.9)]);}
  scatInk(P,rockG[0],crM,CR.length,i=>CR[i]);}
 const wfU={t:{value:0}};{const H=28,g=new THREE.PlaneGeometry(2.2,H,3,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=(H/2-p.getY(i))/H;p.setZ(i,Math.sqrt(u)*3);p.setX(i,p.getX(i)*(1+u*.8));}
  const m=new THREE.ShaderMaterial({uniforms:wfU,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,wfU]),
   vertexShader:'#include <fog_pars_vertex>\nvarying vec2 vu;void main(){vu=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
   fragmentShader:`#include <fog_pars_fragment>
uniform float t;varying vec2 vu;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=vec2(vu.x*6.,vu.y*18.+t*5.);float s=n(q)*.6+n(q*vec2(2.,1.3)+3.)*.4;float e=smoothstep(0.,.25,vu.x)*smoothstep(1.,.75,vu.x);gl_FragColor=vec4(mix(vec3(.85,.9,.95),vec3(1.),s),e*(.5+.5*s));
#include <fog_fragment>
}`});wfU.t=m.uniforms.t;const me=new THREE.Mesh(g,m);const fy=gy(FALL[0]-2,FALL[1]);me.position.set(FALL[0]+3.2,fy+H/2-.5,FALL[1]);me.rotation.y=-PI/2;me.renderOrder=4;P.add(me);}
 const fallSp=smoke(P,[FALL[0]-1,gy(FALL[0]-1,FALL[1])+.3,FALL[1]],{n:10,c:0xffffff,rise:.6,spread:2,size:1.6,drift:[-.3,0],op:.28,speed:1.3});
 // ---------- props: baskets, straw sheaves, drying racks, bamboo fences, a little shrine, scarecrow flags ----------
 for(let i=0;i<9;i++){const z=R(10,40),x=px(z)+R(1.6,2.6)*(i%2?1:-1),y=gy(x,z);if(busy(x,z))continue;B.cyl(.32,.22,.45,LM(0xc8a46a,{map:weaveTx}),[x,y+.22,z],null,10);if(i%3===0)B.a(new THREE.ConeGeometry(.55,.9,10),thatchM,[x+.8,y+.45,z+.3]);}
 for(const[x,z]of[[16,30],[24,27],[-20,34],[38,40]]){const y=gy(x,z);for(const a of[-1.6,0,1.6]){B.box(.1,2,.1,postM,[x+a,y+1,z]);}B.box(3.6,.08,.08,postM,[x,y+1.9,z]);for(let k=0;k<9;k++)B.a(new THREE.ConeGeometry(.16,.9,6).rotateX(PI),thatchM,[x-1.5+k*.38,y+1.45,z]);}
 {const x=px(24)+2.6,z=24,y=gy(x,z);B.box(1.2,.9,1,stoneM,[x,y+.45,z]);B.box(.9,.8,.7,redM,[x,y+1.3,z]);B.a(new THREE.ConeGeometry(1,.6,4).rotateY(PI/4),tileM,[x,y+2,z]);B.box(.3,.3,.06,LM(0xffe6a0,{emissive:0xffb050,emissiveIntensity:.7}),[x,y+1.3,z+.36]);for(let k=0;k<3;k++)B.cyl(.02,.02,.5,LM(0xc04020),[x-.2+k*.2,y+1.1,z+.55]);}
 const FLC=[0xe63946,0xffc83a,0x2a7ad6,0xf4f4f4];const FL=[];for(const[x,z,c]of[[-4,8,0],[14,16,1],[-26,22,2],[28,58,0],[-8,46,3]]){const y=gy(x,z);B.cyl(.04,.05,3.2,postM,[x,y+1.6,z],null,6);const f=new THREE.Mesh(new THREE.PlaneGeometry(.5,1.6,1,6).translate(0,-.8,0),LM(FLC[c],{side:THREE.DoubleSide}));f.position.set(x+.28,y+3.1,z);P.add(f);FL.push(f);}
 B.done(P,INK1,[ropeM]);
 const smokes=SMK.map(p=>smoke(P,p,{n:10,c:0xf4ecec,rise:2.2,spread:.6,size:1.6,drift:[.4,.2],op:.5,speed:.7}));
 // ---------- bamboo groves (swaying), forests on the slopes ----------
 const bamboo=(()=>{const gs=[],c=new THREE.Color(),push=(g,col)=>{g=g.toNonIndexed();for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);const a=[];for(let i=0;i<g.attributes.position.count;i++)a.push(...col);g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));gs.push(g);};
  push(new THREE.CylinderGeometry(.06,.08,9,6).translate(0,4.5,0),[.55,.78,.3]);for(let k=1;k<9;k++)push(new THREE.CylinderGeometry(.085,.085,.08,6).translate(0,k,0),[.35,.5,.2]);
  for(let k=0;k<9;k++){const a=k*2.3,h=5+k*.45;push(new THREE.IcosahedronGeometry(.55,0).scale(1.6,.3,.6).translate(Math.cos(a)*.6,h,Math.sin(a)*.6).rotateY(0),[.4+.1*(k%2),.7,.25]);}return mergeGeometries(gs);})();
 const bamM=swayM({vertexColors:true});const BAM=[];for(const[cx0,cz0,n]of[[-28,27,60],[40,18,50],[-62,44,70],[60,70,60],[-14,58,40],[46,36,30],[-40,8,40],[70,4,50]])for(let i=0;i<n;i++){const a=R(0,2*PI),r=Math.sqrt(rnd())*7,x=cx0+Math.cos(a)*r,z=cz0+Math.sin(a)*r;if(busy(x,z)||!clearC(x,z,2.2)||Math.abs(x-px(z))<2)continue;BAM.push([x,gy(x,z)-.1,z,R(.8,1.25),R(0,6),[0xffffff,0xe0f0c8,0xc8e0b0][i%3],R(.8,1.2),R(-.06,.06),R(-.06,.06)]);}
 scat(P,bamboo,bamM,BAM.length,i=>BAM[i]);
 {const T=[];for(let i=0;i<9000&&T.length<2600;i++){const x=R(-420,420),z=R(-460,420),y=hgt(x,z);if(z>-58&&tzone(x,z)>.3)continue;if(y<-11||busy(x,z)||!clearC(x,z,5))continue;if(Math.hypot(x-FALL[0]-8,z-FALL[1])<6)continue;T.push([x,y-.3,z,R(.9,1.7),R(0,6),[0x2e7a3a,0x3a8a42,0x4a9a48,0x2a6a3a][Math.floor(R(0,4))]]);}trees(P,T);}
 // ---------- jungle canopy on the far ridges: overlapping crowns read as forest texture, darker greens so each ridge layers in the peach haze ----------
 {const gs=[];for(let k=0;k<5;k++){const a=k*1.3,r=k?.55:0,g=new THREE.IcosahedronGeometry(k?.6:.75,0).scale(1,.8,1).translate(Math.cos(a)*r,(k?.15:.35)+R(0,.2),Math.sin(a)*r).toNonIndexed();g.deleteAttribute('uv');const p=g.attributes.position,col=[];for(let i=0;i<p.count;i++){const v=.62+.55*cl(p.getY(i)/1.1);col.push(v,v,v*.9);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g);}
  const canG=mergeGeometries(gs),canM=LM(0xffffff,{vertexColors:true,flatShading:true}),JC=[0x2e6a32,0x3a7a3a,0x24602e,0x4a8a40,0x356f2c,0x5a9440];const CN=[];
  for(let i=0;i<30000&&CN.length<8000;i++){const x=R(-460,460),z=R(-480,440);if(Math.hypot(x*.8,z-25)<95)continue;if(z>-58&&tzone(x,z)>.2)continue;const y=hgt(x,z);if(y<-11||busy(x,z)||!clearC(x,z,6))continue;if(Math.hypot(x-FALL[0]-8,z-FALL[1])<9)continue;const sz=R(4,8)*(1+Math.hypot(x,z)/600);CN.push([x,y-.6,z,sz,R(0,6),JC[Math.floor(R(0,6))],R(.7,1.1)]);}
  scat(P,canG,canM,CN.length,i=>CN[i]);}
 // ---------- stream: terrace water spilling paddy to paddy down past the water wheel (flowing streaks, white where it drops) ----------
 const stU={t:{value:0}};{const z0=WHEEL[1]+16,z1=WHEEL[1]-22,N=Math.round((z0-z1)/.25),pos=[],uvs=[],idx=[];let v=0,py=null;for(let i=0;i<=N;i++){const z=z0-i*.25,x=WHEEL[0]+.4*Math.sin(z*.3),y=Math.max(gy(x,z),lvl(x,z)+.18)+.14;if(py!==null)v+=Math.hypot(.25,y-py)*.6;py=y;for(const w of[-.75,.75]){pos.push(x+w,y,z);uvs.push(w<0?0:1,v);}if(i<N){const q=i*2;idx.push(q,q+2,q+1,q+1,q+2,q+3);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,stU]),
   vertexShader:'#include <fog_pars_vertex>\nvarying vec2 vu;varying float st;void main(){vu=uv;st=1.-normal.y;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
   fragmentShader:`#include <fog_pars_fragment>
uniform float t;varying vec2 vu;varying float st;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=vec2(vu.x*5.,vu.y*3.-t*2.2);float s=n(q)*.6+n(q*vec2(2.3,1.7)+5.)*.4;float e=smoothstep(0.,.18,vu.x)*smoothstep(1.,.82,vu.x);float fo=clamp(st*2.5,0.,1.);vec3 c=mix(vec3(.42,.56,.76),vec3(.92,.9,.92),s*.3+fo*.5);gl_FragColor=vec4(c,e*(.3+.22*s+.3*fo*s));
#include <fog_fragment>
}`});stU.t=m.uniforms.t;const me=new THREE.Mesh(g,m);me.renderOrder=4;P.add(me);
  const L=[];for(let i=2;i<N;i++){const z=z0-i*.25,x=WHEEL[0]+.4*Math.sin(z*.3);if(lvl(x,z)<lvl(x,z+.3)-.5&&L.length<12)L.push(smoke(P,[x,lvl(x,z)+.3,z],{n:4,c:0xffffff,rise:.25,spread:.6,size:.6,drift:[0,0],op:.45,speed:2}));}stU.L=L;}
 grass(P,9000,[-150,150,-40,200],hgt,()=>[0x6aa03a,0x7ab04a,0x5a9034][Math.floor(R(0,3))],{skip:(x,z)=>{const[,,f,tz]=terr(x,z);return tz>.5&&f<.78;},s:1.2});
 // ---------- MIST layers between the ridges and over the valley, drifting ----------
 const mistTx=ctex(256,128,(x,w,h)=>{for(let i=0;i<46;i++){const cx=R(70,186),cy=R(52,76),r=R(18,44)*(1-Math.abs(cx-128)/150);const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(.6,'rgba(255,255,255,.1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r);}});
 const MIST=[];const mistAt=(x,y,z,w,op)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:mistTx,color:0xfff1e4,transparent:true,depthWrite:false,opacity:op*.7,fog:false}));s.position.set(x,y,z);s.scale.set(w,w*.32,1);s.renderOrder=3;P.add(s);MIST.push([s,x,R(0,6),op]);};
 // valley troughs between the ridges: mist hugs the low ground (follows valley contour), several overlapping thin layers
 for(const[za,zb,n,o]of[[-150,-190,18,.16],[-215,-265,40,.3],[-330,-400,44,.38]])for(let i=0;i<n;i++){const x=R(-380,380),z=R(zb,za),y=Math.max(hgt(x,z),valley(x,z))+R(14,30);mistAt(x,y,z,R(60,130),R(o*.6,o));}
 // soft wisps low over the river and lower paddies
 for(let i=0;i<8;i++){const x=R(-200,200),z=R(-130,-105);mistAt(x,-11+R(0,2),z,R(40,80),R(.06,.12));}
 // ---------- foreground dressing near every low cam: rice clumps, grass, stones, baskets ----------
 {const FG=[],FS=[];for(const[nm,c]of Object.entries(cams)){if(nm==='highWide')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],h=p[1]-gy(p[0],p[2]);if(h>7)continue;const dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L;
  for(let k=0;k<70;k++){const d=R(1.3,4.5)*Math.max(h,.7)+R(0,1.5),lat=R(-.45,.45)*d,x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat;if(busy(x,z))continue;const[y,n,f,tz]=terr(x,z);const wet=tz>.97&&f<.78&&flooded(n,x);const s=R(.45,.85)*(Math.abs(lat)/d>.2?1.25:1);
   if(rnd()<.85)FG.push([x,(wet?DH*n+.1:gy(x,z)),z,s,R(0,6),[0x7cd030,0x8ade3a,0x6ac02a,0xa8e048][k%4],R(.9,1.25)]);else if(!wet)FS.push([x,gy(x,z)+.05,z,R(.2,.4),R(0,6),[0xb0a898,0x9a948a][k%2],.6]);}}}
  if(FG.length)scat(P,tuftG,riceM,FG.length,i=>FG[i],0);if(FS.length)scatInk(P,rockG[1],rockM,FS.length,i=>FS[i]);}
 // ---------- life ----------
 const egrets=birds(P,12,[0,0,-10],50,26,0xffffff,1.5),swallows=birds(P,8,[10,0,30],18,10,0x2a2a3a,.8);
 S.tick=t=>{swayU.value=t;stU.t.value=t;stU.L.forEach(f=>f(t));mirU.t.value=t;wfU.t.value=t;wheel.rotation.x=-t*.6;wheelSp(t);fallSp(t);smokes.forEach(f=>f(t));egrets(t);swallows(t);
  FL.forEach((f,i)=>{f.rotation.y=Math.sin(t*1.6+i)*.5;f.rotation.z=Math.sin(t*2.3+i)*.06;});MIST.forEach(([s,x,ph,o])=>{s.position.x=x+Math.sin(t*.04+ph)*14+t*.6;s.material.opacity=o*(.8+.2*Math.sin(t*.15+ph));});};
 S.spots={pathTop:[px(60),gy(px(60),60),60],pathMid:[px(30),gy(px(30),30),30],paddyEdge:[6,gy(6,26),26],waterWheel:[wx+2,gy(wx+2,wz+1.5),wz+1.5],pagoda:[PAG[0],base(...PAG)+1.5,PAG[1]+5.2],stiltHouse:[HOUSES[0][0]-1,gy(HOUSES[0][0]-1,HOUSES[0][1]+5),HOUSES[0][1]+5],shrine:[px(24)+2.6,gy(px(24)+2.6,25.4),25.4]};
 S.cams=cams;
 S.orbit={c:[-4,gy(-4,16)+2,16],r:34,h:26};
});
