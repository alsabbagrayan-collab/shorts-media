// ===== BEACH: tropical sunset. Pink/orange/lavender sky, sun low on the sea, turquoise shallows to deep blue, palms, huts on stilts, jetty.
defSet('beach',{title:'Beach',desc:'Tropical sunset beach: curving sand bay, turquoise shallows, rolling foam, palms, stilt huts, a jetty to overwater bungalows, rocky headland, islands in haze.',
 pal:['#ff7a8a coral pink','#ff9a3c sunset orange','#a98ad8 lavender','#3fd6c8 turquoise','#f2d6a2 warm sand'],
 mood:{sun:0xffbe96,si:2.3,sd:[.25,.22,-1],h:1.45,hc:0xffd0e0,hg:0xb8a09a,fog:0xf4ac96,fn:90,ff:650,tint:[1.01,.99,1.01],warm:'rgba(255,130,120,.07)',css:'saturate(1.12) contrast(1.08) brightness(1.03)',leak:.25,rays:.3},
 sky:{top:0x1c1452,mid:0xc0508e,hor:0xff9a64,sun:[.18,.1,-1],sunC:0xc86a40,sunSize:0,glow:.55,cl:{c:0xffb488,shade:0x5a2a72,cover:.56,cover2:.5,speed:.8,scale:.8,soft:.09},
  ranges:[{c:0x9a78b0,h:40,r:640,rough:.7},{c:0x7a6a9a,h:26,r:580,rough:1.1}]},
 weather:'dust',wx:{c:0xffd8a8,n:500}},(S,P)=>{
 const ORB=[14.5,6,14],offOrb=(x,z)=>Math.abs(Math.hypot(x-ORB[0],z-ORB[1])-ORB[2])<4,orbCam=(x,z,r)=>{for(let k=0;k<8;k++){const a=k/8*2*Math.PI;if(Math.hypot(x-ORB[0]-Math.sin(a)*ORB[2],z-ORB[1]-Math.cos(a)*ORB[2])<r)return true;}return false;};
 const sz=x=>3*Math.sin(x*.045)+2*Math.sin(x*.11+1);           // shoreline z(x); sea is z<sz
 const hd=(x,z)=>Math.max(0,1-Math.hypot((x+95)/38,(z+8)/30));   // rocky headland (left)
 const hB=(x,z)=>{const d=z-sz(x);let y=d<0?Math.max(-6,d*.09):d<22?d*.06:1.32+38*(1-Math.exp(-(d-22)/110))+nz(x,z,1.6)*4*cl((d-22)/40);
  const h=hd(x,z);if(h>0)y=Math.max(y,y+Math.pow(h,.7)*13+nz(x*4,z*4)*2.2*h+Math.sin(x*.4)*Math.cos(z*.5)*1.2*h);return y;};
 // ---- textures
 const sandT=ctex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=R(.82,1.08);x.fillStyle=`rgba(${215*v|0},${190*v|0},${150*v|0},${R(.15,.5)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,3));}
  for(let j=0;j<26;j++){const y0=j*19.7+R(0,5),ph=R(0,6);for(const[o,cs]of[[0,'rgba(160,118,80,.28)'],[2.5,'rgba(255,240,215,.3)']]){x.strokeStyle=cs;x.lineWidth=2.2;x.beginPath();for(let k=0;k<=32;k++){const xx=k*16,yy=y0+o+Math.sin(k*.42+ph)*5+Math.sin(k*1.1+j)*1.5;k?x.lineTo(xx,yy):x.moveTo(xx,yy);}x.stroke();}}},[1,1]);
 const thatchT=ctex(256,256,(x,w,h)=>{x.fillStyle='#c79a52';x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){const v=R(.7,1.15);x.strokeStyle=`rgba(${230*v|0},${180*v|0},${100*v|0},.8)`;x.lineWidth=R(1,2.5);const a=rnd()*w,b=rnd()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R(-3,3),b+R(14,30));x.stroke();}
  for(let j=0;j<6;j++){x.fillStyle='rgba(80,50,20,.35)';x.fillRect(0,j*43+40,w,3);}},[1,1]);
 const stripeT=(a,b,n=6)=>ctex(64,64,(x,w,h)=>{for(let i=0;i<n;i++){x.fillStyle=i%2?b:a;x.fillRect(i*w/n,0,w/n,h);}});
 const sandM=LM(0xffffff,{vertexColors:true,map:rep(sandT,220,140)});
 terra(P,{w:900,d:560,cx:0,cz:220,sx:380,sz:300,h:hB,mat:sandM,col:(x,z,y,s)=>{const d=z-sz(x),h=hd(x,z);if(h>.12&&(s>.18||y>3))return y>9&&s<.35?0x7a9a52:0x8a7a74;
  if(d<-.6)return 0xd8bf96;if(d<2.2)return 0xc9a476;if(d<20)return 0xf6dcaa;return d<30?0xc8c07a:[0x6f9e4c,0x5f8f40,0x7aa652][(Math.abs(x*7+z*3)|0)%3];}});
 // ---- sea: swell, turquoise over sand, deep blue far, sunset reflection, glitter road, foam lines rolling in
 const seaU=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0},sd:{value:new THREE.Vector3(.18,.1,-1).normalize()},hor:{value:hx(0xffa86e)},mid:{value:hx(0xd673a6)},top:{value:hx(0x4a3a8a)}}]);
 const seaM=new THREE.ShaderMaterial({fog:true,transparent:true,uniforms:seaU,
  vertexShader:`#include <fog_pars_vertex>
uniform float t;varying vec3 wp;
float sz(float x){return 3.*sin(x*.045)+2.*sin(x*.11+1.);}
void main(){vec4 w=modelMatrix*vec4(position,1.);float dep=sz(w.x)-w.z;w.y+=.13*sin(dep*.32-t*1.1)*smoothstep(-6.,8.,dep)+.06*sin(w.x*.21+t*.8);wp=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
  fragmentShader:`#include <fog_pars_fragment>
uniform float t;uniform vec3 sd,hor,mid,top;varying vec3 wp;
float sz(float x){return 3.*sin(x*.045)+2.*sin(x*.11+1.);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fn(vec2 p){return n2(p)*.6+n2(mat2(.8,-.6,.6,.8)*p*2.03+5.)*.3+n2(mat2(.6,.8,-.8,.6)*p*4.1+9.)*.1;}
float hh(vec2 p){return sin(p.x*.9+t*1.3)*.5+sin(p.y*1.3-t*1.1)*.4+sin((p.x+p.y)*2.3+t*2.1)*.22+sin((p.x*3.1-p.y*2.7)-t*2.9)*.12+sin((p.x*6.3+p.y*5.1)+t*4.)*.06;}
void main(){float dep=sz(wp.x)-wp.z;vec2 q=wp.xz*.9;float e=.05;float dist=length(cameraPosition-wp);float k=.16/(1.+dist*.012);
 vec3 n=normalize(vec3(-(hh(q+vec2(e,0.))-hh(q))/e*k,1.,-(hh(q+vec2(0.,e))-hh(q))/e*k));vec3 v=normalize(cameraPosition-wp);
 vec3 shal=vec3(.34,.84,.78),midc=vec3(.08,.62,.76),deep=vec3(.06,.22,.46);
 vec3 c=mix(shal,midc,smoothstep(1.,18.,dep));c=mix(c,deep,smoothstep(14.,70.,dep));float pn=n2(wp.xz*.045)*.6+n2(wp.xz*.13)*.4;c=mix(c,vec3(.06,.36,.42),smoothstep(.55,.75,pn)*smoothstep(2.5,6.,dep)*(1.-smoothstep(25.,45.,dep))*.7);c*=.92+.14*n2(wp.xz*.02+3.);float sw=fn(wp.xz*vec2(.05,.11)+vec2(t*.02,-t*.03));c=mix(c,c*vec3(.72,.82,.9),smoothstep(.45,.75,sw)*smoothstep(3.,10.,dep)*.8);c+=vec3(.06,.1,.1)*smoothstep(.55,.8,fn(wp.xz*.35+vec2(t*.05,t*.03)))*smoothstep(1.,6.,dep);
 vec3 r=reflect(-v,n);float ry=max(r.y,0.);vec3 sk=mix(hor,mid,smoothstep(0.,.25,ry));sk=mix(sk,top,smoothstep(.2,.7,ry));
 float frs=pow(1.-max(dot(n,v),0.),3.);c=mix(c,sk*.82,clamp(frs*.7+.05,0.,.36));float cau=pow(abs(sin(fn(wp.xz*.55+vec2(t*.08,t*.05))*14.)),10.)*(1.-smoothstep(1.,9.,dep))*smoothstep(-.5,.8,dep);c+=vec3(.75,1.,.95)*cau*.22;
 float sp=max(dot(r,sd),0.);c+=vec3(1.,.72,.45)*(pow(sp,400.)*.55+pow(sp,40.)*.05);
 float gl=step(.985,n2(wp.xz*3.+t*.6))*pow(sp,20.)*.35;c+=vec3(1.,.8,.6)*gl;
 float nb=fn(wp.xz*.5+vec2(t*.08,0.));
 float band=0.;for(int i=0;i<3;i++){float ph=fract(dep*.045+t*.07+float(i)*.33);band+=smoothstep(.96,1.,ph)*smoothstep(.0,.03,1.-ph+.02)*smoothstep(.35,.7,nb)*(1.-smoothstep(4.,22.,dep));}
 float edge=.7+.5*sin(t*.9+wp.x*.06)+.3*sin(t*1.7+wp.x*.17);float wash=smoothstep(1.1,0.,abs(dep-edge))*smoothstep(.25,.6,nb+.2);
 float lace=smoothstep(.5,.62,fn(wp.xz*1.6+vec2(0.,t*.05)))*smoothstep(3.5,.5,dep)*.6;
 float foam=clamp(band*.8+wash+lace*.5,0.,1.);c=mix(c,vec3(1.,.96,.93),foam);
 float a=mix(.45,1.,smoothstep(.2,7.,dep));a=max(a,foam);
 gl_FragColor=vec4(c,a);
#include <fog_fragment>
}`});
 const seaG=new THREE.PlaneGeometry(2400,1400,420,260);seaG.rotateX(-PI/2);const sea=new THREE.Mesh(seaG,seaM);sea.position.set(0,0,-640);sea.renderOrder=1;P.add(sea);
 // ---- islands in haze + small rocks out at sea
 [[140,-280,60,26],[-230,-400,90,34],[330,-470,70,22],[-40,-520,40,14]].forEach(([X,Z,r,H])=>{terra(P,{w:r*2.6,d:r*2.6,cx:X,cz:Z,sx:70,sz:70,h:(x,z)=>{const a=Math.atan2(z-Z,x-X),u=Math.hypot(x-X,z-Z)/r/(1+.25*Math.sin(a*3+X)+.12*Math.sin(a*7));if(u>1.25)return -8;const k=Math.max(0,1-u);return H*(Math.pow(k,.9)*(.55+.35*Math.sin(a*2+Z)+.25*nz(x*4,z*4)))+nz(x*6,z*6)*1.5*k-1.5;},col:(x,z,y)=>y<.8?0xf0d0a0:y<H*.35?0x5f9a4a:0x4a8048});
  scat(P,palmGeo(),palmM,12,()=>{const a=R(0,6.3),u=R(.2,.8);const x=X+Math.cos(a)*r*u,z=Z+Math.sin(a)*r*u;return[x,H*Math.pow(1-u,1.2)-1.6,z,R(1.2,1.6),R(0,6.3),0xffffff];},0);});
 // ---- rocky headland and rocks on the waterline
 scatInk(P,rockG[0],rockM,190,i=>{const a=R(0,6.3),u=i<120?R(.7,1.15):R(.1,.7),x=-95+Math.cos(a)*38*u,z=-8+Math.sin(a)*30*u;return[x,hB(x,z)-.4,z,R(1.2,3.6),R(0,6),[0x9a8a84,0x8a7a7a,0xaa968a][i%3]];});
 scatInk(P,rockG[1],rockM,70,()=>{const x=R(-130,-55),z=R(-45,10);return[x,hB(x,z)-.3,z,R(.8,2.4),R(0,6),0x8e7e7a];});
 scatInk(P,rockG[2],rockM,26,()=>{const x=R(-50,120),z=sz(x)-R(4,40);if(Math.hypot(x+1,z+19)<16)return null;return[x,hB(x,z)+R(-.4,.2),z,R(.5,1.6),R(0,6),0x8a7e76];});
 trees(P,Array.from({length:60},()=>{const a=R(0,6.3),u=R(0,.55),x=-95+Math.cos(a)*38*u,z=-8+Math.sin(a)*30*u;return[x,hB(x,z)-.3,z,R(.8,1.4),R(0,6),[0x4f8a3a,0x5f9a40,0x6aa048][Math.floor(R(0,3))]];}));
const gl0=(x,z)=>{const d=z-sz(x);return x>-42&&x<2&&d>20&&d<25||Math.abs(Math.hypot(x-10,z-4)-28)<4.5;};
 // ---- palm sway (instanced) material
 const pU={value:0};const palmS=palmM.clone();palmS.onBeforeCompile=s=>{s.uniforms.uT=pU;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(position);
#ifdef USE_INSTANCING
float ph=instanceMatrix[3].x*.21+instanceMatrix[3].z*.13;
#else
float ph=0.;
#endif
float sw=position.y*position.y/49.;transformed.x+=sin(uT*1.1+ph)*.18*sw;transformed.z+=cos(uT*.8+ph)*.1*sw;transformed.y+=sin(uT*2.3+ph+position.x)*.05*sw*step(6.5,position.y);`);};
 const palmG=palmGeo(),palms=[];
 for(let i=0;i<220;i++){const x=R(-170,190),d=i<70?R(12,30):R(24,90),z=sz(x)+d;if(hd(x,z)>.3&&hd(x,z)<.6)continue;if(Math.abs(x-25)<3&&d<16||gl0(x,z)||offOrb(x,z))continue;palms.push([x,hB(x,z)-.15,z,R(.85,1.35),PI/2+R(-.9,.9),0xffffff,R(.85,1.2)]);}
 scat(P,palmG,palmS,palms.length,i=>palms[i]);scat(P,palmG,INK1,palms.length,i=>palms[i],0);
 // jungle behind: leafy trees, bushes, grass, hibiscus
 trees(P,Array.from({length:520},()=>{const x=R(-300,300),z=sz(x)+R(30,260);return[x,hB(x,z)-.2,z,R(.9,1.8),R(0,6),[0x4f8a3a,0x5f9a40,0x3f7a3a,0x6aa048][Math.floor(R(0,4))]];}));
 scat(P,bushG,leafM,420,()=>{const x=R(-200,220),z=sz(x)+R(19,70);if(hd(x,z)>.3||gl0(x,z)||offOrb(x,z))return null;return[x,hB(x,z),z,R(.35,.7),R(0,6),[0x4f8a3a,0x6aa048,0x3f7a3a][Math.floor(R(0,3))]];});
 grass(P,14000,[-220,240,14,120],hB,()=>[0x8aa84a,0x9ab85a,0x7a9a40][Math.floor(R(0,3))],{skip:(x,z)=>z-sz(x)<19||hd(x,z)>.35});
 scat(P,flowerG,flowerM,1800,()=>{const x=R(-200,220),z=sz(x)+R(19,70);return[x,hB(x,z),z,R(1.4,2.4),0,[0xff4a6a,0xff8a3a,0xffd24a,0xff6ab0][Math.floor(R(0,4))]];},0);
 // dune grass on the upper beach
 grass(P,5000,[-160,200,0,30],hB,()=>[0xc8b86a,0xb8a85a,0xd8c87a][Math.floor(R(0,3))],{skip:(x,z)=>{const d=z-sz(x);return d<13||d>26||hd(x,z)>.2;},s:1.3});
 // ---- jetty to overwater bungalows
 const b=new Bld(),pl=LM(0xe0c098,{map:rep(TXS.plank,.5,.5)}),pl2=LM(0x9a7050,{map:TX.wood}),post=LM(0x7a5a40,{map:TX.wood}),th=LM(0xffffff,{map:rep(thatchT,1,1)});
 const JX=25,JY=1.4;for(let z=3.5;z>-58;z-=.5)b.box(2.6,.1,.44,(z*2|0)%3?pl:pl2,[JX+R(-.03,.03),JY,z],[0,R(-.02,.02),0]);
 for(let k=0;k<3;k++){const z=4.1+k*.5,g=hB(JX,z),h=JY-g-(k+1)*.33;if(h>.05)b.box(2.4,h,.5,pl2,[JX,g+h/2,z]);}
 for(let z=2.8;z>-58;z-=3.2)for(const s of[-1.2,1.2]){const g=hB(JX+s,z);b.cyl(.13,.15,JY-g+.4,post,[JX+s,(JY+g)/2-.2,z]);b.cyl(.1,.1,.95,post,[JX+s,JY+.5,z]);}
 for(const s of[-1.2,1.2])b.box(.1,.08,60.2,pl,[JX+s,JY+.95,-26.6]);
 // bungalows: platform, walls, big hipped thatch, deck, steps to the water
 const walls=[LM(0xffd6c0),LM(0xc8f0e0),LM(0xe4d4f4),LM(0xfff0c0),LM(0xffc8c8)],trim=GL(0xffffff,.4),shut=[GL(0x3fb8b0,.4),GL(0xff7a6a,.4),GL(0x8a6ad0,.4)];
 const bung=(x,z,ry,i,y0=JY)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,h,d)=>[x+a*c+d*s,y0+h,z-a*s+d*c];
  for(const a of[-2.8,0,2.8])for(const d of[-3,0,3]){const g=hB(Q(a,0,d)[0],Q(a,0,d)[2]);b.cyl(.15,.17,y0-g+.2,post,[Q(a,0,d)[0],(y0+g)/2,Q(a,0,d)[2]]);}
  b.box(6.4,.2,7,pl,Q(0,.1,0),[0,ry,0]);b.box(5,2.8,4.4,walls[i%5],Q(0,1.6,-.6),[0,ry,0]);
  b.box(1,1.9,.08,shut[i%3],Q(0,1.15,1.65),[0,ry,0]);for(const a of[-1.6,1.6])b.box(.9,.9,.08,WIN.lit,Q(a,1.8,1.65),[0,ry,0]);for(const a of[-1.4,1.4])b.box(.08,.9,.9,WIN.lit,Q(-2.53*Math.sign(a)*-1,1.8,-.6+a*.6),[0,ry,0]);
  b.a(new THREE.ConeGeometry(4.9,3.2,4,1),th,Q(0,4.5,-.4),[0,ry+PI/4,0],[1,1,1.1]);b.cyl(.12,.05,.8,post,Q(0,6.4,-.4),[0,ry,0]);
  for(const a of[-3.1,3.1])b.box(.08,.9,7,trim,Q(a,.65,0),[0,ry,0]);b.box(6.3,.08,.08,trim,Q(0,1.05,3.45),[0,ry,0]);
  b.box(1.4,.12,2.2,GL(0x3fc0c8,.3),Q(1.8,.3,2.4),[0,ry,0]);};// small plunge pool lid
 bung(JX-9,-62,.25,0);bung(JX+9,-62,-.25,1);bung(JX,-70,0,2);
 for(const [x0,z0,x1,z1] of[[JX,-58,JX-8,-58],[JX,-58,JX+8,-58],[JX,-58,JX,-65]]){const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/.5);for(let i=0;i<n;i++){const u=(i+.5)/n;b.box(2.4,.1,.44,pl,[lerp(x0,x1,u),JY,lerp(z0,z1,u)],[0,Math.atan2(x1-x0,z1-z0),0]);}}
 // beach huts on stilts along the upper beach
 const HUT=[];for(let i=0;i<9;i++){const x=-44+i*13+R(-1.5,1.5);if(Math.abs(x-JX)<6)continue;const z=sz(x)+R(14,17),ry=PI+R(-.25,.25),g=hB(x,z),y0=g+1.2,c=Math.cos(ry),s=Math.sin(ry),Q=(a,h,d)=>[x+a*c+d*s,y0+h,z-a*s+d*c];HUT.push([x,z]);
  for(const a of[-1.6,1.6])for(const d of[-1.6,1.6]){const q=Q(a,0,d);b.cyl(.12,.14,1.6,post,[q[0],y0-.7,q[2]]);}
  b.box(4,.16,4.6,pl,Q(0,0,.3),[0,ry,0]);b.box(3.4,2.4,3.2,walls[(i+2)%5],Q(0,1.28,-.4),[0,ry,0]);for(let k=0;k<5;k++)b.box(.6,.12,.5,pl2,Q(0,-.25-k*.25,2.75+k*.4),[0,ry,0]);
  b.box(.9,1.7,.08,shut[i%3],Q(0,.95,1.22),[0,ry,0]);b.box(.7,.7,.08,WIN.lit,Q(1.1,1.5,1.22),[0,ry,0]);b.box(.08,.7,.7,WIN.lit,Q(1.72,1.5,-.4),[0,ry,0]);b.box(.08,.7,.7,WIN.lit,Q(-1.72,1.5,-.4),[0,ry,0]);
  b.a(new THREE.ConeGeometry(3.3,2.3,4,1),th,Q(0,3.6,-.2),[0,ry+PI/4,0]);for(const a of[-1.9,1.9])b.box(.07,.7,4.4,trim,Q(a,.45,.3),[0,ry,0]);
  const sc=[0xff6a6a,0x3fc6c0,0xffc84a,0xa87ae0,0xff8ac0][i%5];b.a(new THREE.SphereGeometry(1,16,10).scale(.32,1.15,.06).rotateX(-.25),GL(sc,.25),Q(-1.2,1.13,1.5),[0,ry,0]);}
 // cams (defined here so props keep clear of the camera paths)
 const CAMS={
  lowSand:[[-30,.75,sz(-30)+4],[-21,.85,sz(-21)+4.5],[10,1.6,sz(10)+2],[18,2,sz(18)+1],40,16],
  jettyWalk:[[JX,JY+1.7,3.6],[JX,JY+1.8,-34],[JX,JY+1.6,-45],[JX,JY+2.2,-70],48,12],
  palmGlide:[[-40,hB(-40,sz(-40)+6)+2.2,sz(-40)+6],[-16,hB(-16,sz(-16)+6)+2.4,sz(-16)+6],[-26,3.5,30],[-4,3.5,30],44,14],
  hutPush:[[HUT[2][0]+6,1.6,HUT[2][1]-19],[HUT[2][0]+4,2.1,HUT[2][1]-13.5],[HUT[2][0],2.8,HUT[2][1]],[HUT[2][0],2.8,HUT[2][1]],42,14],
  fromSea:[[2,.9,-24],[-4,1.2,-14],[0,3,18],[-4,4,22],44,10],
  sunsetLow:[[3,hB(3,13)+2.4,13],[6,hB(6,10.5)+2.6,10.5],[25,3,-66],[25,3.4,-66],36,8],
  bungalowRise:[[JX-17,1.1,-46],[JX-23,7,-39],[JX,3,-64],[JX,2,-66],44,12],
  highWide:[[60,26,-50],[30,42,-75],[0,0,12],[-10,0,8],46,8]};
 const CP=[];Object.values(CAMS).forEach(c=>{for(let k=0;k<=8;k++){const u=k/8;CP.push(c[0].map((v,q)=>lerp(v,c[1][q],u)));}});
 const near=(x,z,r,yy=4)=>CP.some(p=>p[1]<yy+hB(p[0],p[2])&&Math.hypot(p[0]-x,p[2]-z)<r);
 // lifeguard tower
 {const x=-20,z=sz(-20)+9,g=hB(x,z),rd=GL(0xe8483a,.35),wt=GL(0xffffff,.4);for(const a of[-1,1])for(const d of[-1,1])b.cyl(.09,.09,3.4,wt,[x+a,g+1.6,z+d],[d*.08,0,-a*.08]);b.box(2.6,.15,2.6,pl,[x,g+3.3,z]);b.box(2.4,1.2,.1,rd,[x,g+3.9,z-1.25]);for(const a of[-1.2,1.2])b.box(.1,1.2,2.4,rd,[x+a,g+3.9,z]);
  b.a(new THREE.ConeGeometry(2.1,1,4,1),rd,[x,g+5.6,z],[0,PI/4,0]);for(const a of[-1.2,1.2])b.cyl(.05,.05,1.3,wt,[x+a,g+4.75,z-1.2]);for(let k=0;k<6;k++)b.box(.9,.07,.25,wt,[x,g+.3+k*.5,z+1.4+k*.25],[-.5,0,0]);}
 b.done(P,INK1,[pl,pl2]);
 // ---- beach life: umbrellas, towels, loungers, surfboards, buckets, shells, starfish, tiki torches
 const p2=new Bld(),pole=GL(0xf4efe6,.4);const UC=[[0xff6a7a,0xffffff],[0x3fc8c0,0xffffff],[0xffb43a,0xff6a7a],[0xa07ae0,0xfff0c0],[0x2a8ad6,0xffd84a]];
 const umb=(x,z,j)=>{const g=hB(x,z),tl=R(-.15,.15);for(let w=0;w<8;w++)p2.a(new THREE.ConeGeometry(1.5,.55,6,1,true,w*PI/4,PI/4),GL(UC[j%5][w%2],.5,0,{side:THREE.DoubleSide}),[x+tl*2.2,g+2.35,z],[tl,0,0]);p2.cyl(.03,.03,2.4,pole,[x+tl*1.1,g+1.1,z],[tl,0,0]);p2.sph(.06,pole,[x+tl*2.3,g+2.64,z]);};
 const towelM=[0,1,2,3,4].map(j=>LM(0xffffff,{map:stripeT(['#ff6a7a','#3fc8c0','#ffc84a','#a07ae0','#ff9a3c'][j],'#fff8ee',j%2?4:8)}));
 const life=(x,z,g,k,i)=>{
  if(k<.5){umb(x,z,i);const ry=R(-.5,.5);p2.box(.95,.03,1.9,towelM[i%5],[x+1,g+.02,z+.6],[0,ry,0]);if(rnd()<.5)p2.box(.95,.03,1.9,towelM[(i+2)%5],[x-1.1,g+.02,z+.4],[0,ry+.2,0]);
   if(rnd()<.5){p2.cyl(.16,.12,.3,GL([0xffd84a,0x3fc8c0,0xff6a7a][i%3],.3),[x+2,g+.15,z-.8]);p2.cyl(.02,.02,.4,GL(0x2a8ad6,.3),[x+2.1,g+.3,z-.7],[.4,0,0]);}
   if(rnd()<.6)p2.sph(.28,GL(0xffffff,.3),[x-.4,g+.28,z-1.3]);}
  else if(k<.75){const ry=R(-.3,.3),c=Math.cos(ry),s=Math.sin(ry);const LC=GL([0xffffff,0x3fc8c0,0xff8a8a][i%3],.35);for(let q=0;q<5;q++)p2.box(.75,.06,.36,LC,[x+.38*q*s,g+.35,z+.38*q*c],[0,ry,0]);p2.box(.75,.06,.8,LC,[x-.4*s,g+.62,z-.4*c],[-.7,ry,0]);for(const a of[-.32,.32])for(const q of[0,1.5])p2.box(.05,.35,.05,pole,[x+a*c+q*s,g+.17,z-a*s+q*c]);}
  else{const ry=R(-.3,.3),wdM=LM(0x8a6038,{map:TX.wood});for(const a of[-1.3,1.3]){p2.box(.1,1.7,.1,wdM,[x+a*Math.cos(ry),g+.8,z-a*Math.sin(ry)],[0,ry,0]);}p2.box(2.8,.1,.1,wdM,[x,g+1.6,z],[0,ry,0]);
   for(let q=0;q<3;q++){const sc=[0xff6a6a,0x3fc6c0,0xffc84a,0xa87ae0,0xff8ac0,0xffffff][(i+q)%6],a=-.8+q*.8,gx=x+a*Math.cos(ry)+.5*Math.sin(ry),gz=z-a*Math.sin(ry)+.5*Math.cos(ry);p2.a(new THREE.SphereGeometry(1,16,10).scale(.3,1.1,.06).rotateX(-.42),GL(sc,.3),[gx,g+1.0,gz],[0,ry,0]);p2.a(new THREE.SphereGeometry(1,16,10).scale(.31,.06,.065).rotateX(-.42),GL(0xffffff,.3),[gx,g+1.0,gz],[0,ry,0]);}}};
 for(let i=0;i<34;i++){const x=R(-52,110),d=R(4,12),z=sz(x)+d;if(Math.abs(x-JX)<4||near(x,z,4.5))continue;const g=hB(x,z),k=rnd();if(offOrb(x,z)||orbCam(x,z,7)||Math.hypot(x-ORB[0],z-ORB[1])<8)continue;life(x,z,g,k,i);}
 // beach camp around the orbit centre: volleyball net + a ring of umbrellas / loungers / racks, so every orbit view has a mid-ground
 for(let j=0;j<8;j++){const a=j/8*2*PI+.35,x=ORB[0]+Math.sin(a)*6.8,z=ORB[1]+Math.cos(a)*6.8;if(z<sz(x)+2.5||Math.abs(x-JX)<3||near(x,z,4.5))continue;life(x,z,hB(x,z),[.2,.6,.9,.3,.6,.1,.95,.4][j],j+3);}
 {const nx=ORB[0],nz=ORB[1]+1.5,g=hB(nx,nz),wt=GL(0xffffff,.4),nt=GL(0x2a2a3a,.5);for(const a of[-3.4,3.4]){p2.cyl(.06,.06,2.5,wt,[nx+a,g+1.25,nz]);p2.cyl(.006,.006,1.6,nt,[nx+a*1.25,g+1.2,nz],[0,0,a>0?-.6:.6]);}
  p2.box(6.8,.08,.03,wt,[nx,g+2.4,nz]);for(let k=0;k<5;k++)p2.box(6.8,.012,.012,nt,[nx,g+1.55+k*.2,nz]);for(let k=0;k<=27;k++)p2.box(.012,.8,.012,nt,[nx-3.4+k*.25,g+1.95,nz]);
  p2.sph(.22,GL(0xffd84a,.35),[nx+1.4,hB(nx+1.4,nz-1.6)+.22,nz-1.6]);p2.sph(.22,GL(0xffffff,.35),[nx+1.2,hB(nx+1.2,nz+.3)+.22,nz+.3]);}
 // tiki torches along the sand path + string lights between huts
 const flames=[];const tc=LM(0x8a6038,{map:TX.wood});for(let i=0;i<16;i++){const x=-48+i*10.5,z=sz(x)+R(11,12.5),g=hB(x,z);if(Math.abs(x-JX)<3||near(x,z,7)||offOrb(x,z)||orbCam(x,z,9))continue;p2.cyl(.06,.08,2.2,tc,[x,g+1.1,z]);p2.cyl(.14,.09,.35,LM(0x5a3a20),[x,g+2.3,z]);flames.push([glow(P,[x,g+2.62,z],0xffa040,1.4,.9),glow(P,[x,g+2.55,z],0xfff0a0,.5,1),R(0,6)]);
  p2.a(new THREE.ConeGeometry(.12,.4,7),new THREE.MeshBasicMaterial({color:0xffb040}),[x,g+2.65,z]);}
 const bulbs=[];const bm=new THREE.MeshBasicMaterial({color:0xffe6a0});for(let i=0;i<HUT.length-1;i++){const [x0,z0]=HUT[i],[x1,z1]=HUT[i+1];if(Math.hypot(x1-x0,z1-z0)>20)continue;const y0=hB(x0,z0)+4.4,y1=hB(x1,z1)+4.4;for(let k=1;k<14;k++){const u=k/14,x=lerp(x0,x1,u),z=lerp(z0,z1,u)+1.8,y=lerp(y0,y1,u)-Math.sin(u*PI)*1.1;p2.sph(.07,bm,[x,y,z]);if(k%2)bulbs.push(glow(P,[x,y,z],[0xffd27a,0xff8a9a,0x8ae0ff][k%3],.7,.75));}}
 {const sM=LM(0xffffff,{map:rep(sandT,1,1),color:0xf0cf98}),x=-6,z=sz(-6)+5,g=hB(x,z);p2.cyl(.75,.85,.35,sM,[x,g+.12,z],null,16);for(const[a,d,hh]of[[-.5,-.5,.7],[.5,-.5,.6],[-.5,.5,.6],[.5,.5,.75],[0,0,1.05]]){p2.cyl(.2,.24,hh,sM,[x+a,g+.25+hh/2,z+d],null,10);p2.cyl(.22,.2,.08,sM,[x+a,g+.29+hh,z+d],null,10);}p2.box(.04,.4,.04,pole,[x,g+1.55,z]);p2.box(.22,.14,.01,GL(0xff6a7a,.4),[x+.12,g+1.68,z]);
  p2.cyl(.2,.15,.32,GL(0x3fc8c0,.3),[x+1.4,g+.16,z+.5]);p2.box(.06,.5,.08,GL(0xffc84a,.3),[x+1.7,g+.22,z+.3],[0,0,.5]);p2.sph(.25,GL(0xff6a7a,.35),[x+3,g+.25,z+1.4]);p2.box(.95,.03,1.9,towelM[1],[x+2.4,g+.02,z+2.6],[0,.4,0]);}
 {const x=-17,z=sz(-17)+3.4,g=hB(x,z);p2.box(1,.03,2,towelM[3],[x,g+.02,z],[0,1.3,0]);p2.box(.95,.03,1.9,towelM[0],[x+.4,g+.03,z+1.4],[0,1.45,0]);
  for(const a of[-.08,.08])p2.a(new THREE.TorusGeometry(.07,.012,6,14),GL(0x222233,.3),[x-.4+a*1.9,g+.06,z+.2],[PI/2,0,0]);p2.box(.05,.01,.012,GL(0x222233,.3),[x-.4,g+.07,z+.2]);
  for(const[q,c]of[[0,0xff6a7a],[.22,0xff6a7a]])p2.a(new THREE.SphereGeometry(1,12,8).scale(.1,.02,.27),GL(c,.4),[x+1.3+q,g+.02,z-.9],[0,.3,0]);
  p2.a(new THREE.CylinderGeometry(.32,.38,.55,14),GL(0x3fc8c0,.5),[x+.9,g+.28,z+.9]);p2.a(new THREE.TorusGeometry(.22,.025,6,16,PI),GL(0x3fc8c0,.5),[x+.9,g+.55,z+.9],[0,.4,0]);p2.box(.5,.08,.36,GL(0xffffff,.4),[x+.9,g+.62,z+.95],[.3,.4,.2]);
  p2.sph(.32,GL(0xffd84a,.3),[x-1.6,g+.32,z+1.6]);p2.cyl(.1,.1,.32,GL(0xff9a3c,.3),[x+.2,g+.16,z-.6]);p2.cyl(.07,.07,.24,GL(0x2a8ad6,.3),[x+.45,g+.12,z-.4]);
  const cr=GL(0xe8483a,.35),cx=x+3.5,cz=z-2.2,cg=hB(cx,cz);p2.sph(.18,cr,[cx,cg+.1,cz],[1,.5,.8]);for(const sd of[-1,1]){for(let l=0;l<3;l++)p2.box(.2,.03,.03,cr,[cx+sd*.18,cg+.06,cz-.08+l*.08],[0,0,sd*.5]);p2.sph(.06,cr,[cx+sd*.12,cg+.12,cz-.2]);p2.sph(.025,GL(0x111111,.2),[cx+sd*.05,cg+.2,cz-.1]);}}
 p2.done(P,INK1,[bm]);
 {const bb=new Bld(),[hg,dg]=hullGeo(3.4,1.3,.6);bb.a(hg,GL(0x3fa8c8,.3),[0,0,0]);bb.a(dg,LM(0xffffff,{map:rep(TXS.plank,1,1)}),[0,.02,0]);bb.box(1.2,.08,.3,LM(0x8a6038,{map:TX.wood}),[0,.35,0]);bb.cyl(.03,.03,2.2,LM(0x8a6038),[.3,.4,.2],[0,.3,PI/2-.2]);
  const g=bb.done(P,INK1);g.position.set(JX-10,.05,-54);g.rotation.y=.9;
  var extraFl=[[g,.5]];}
 const floats=[];{const fl=new Bld();for(let k=0;k<16;k++)fl.sph(.16,GL(k%2?0xffffff:0xff4a4a,.4),[k*1.4,0,0],[1,.7,1]);const g=fl.done(P,INK1);g.position.set(-2,.05,-24);floats.push([g,0]);}floats.push(...extraFl);
 for(const[x,z,c2]of[[6,-6,0xff7ab0],[15,-10,0xffd84a],[2,-14,0x3fc8c0]]){const r=new Bld();r.tor(.42,.17,GL(c2,.3),[0,0,0],[PI/2,0,0]);const g=r.done(P,INK1);g.position.set(x,.08,z);floats.push([g,R(0,6)]);}
 {const k=new Bld();k.sph(1,GL(0xffb43a,.3),[0,0,0],[.35,.18,2]);k.sph(.3,GL(0x2a2a3a,.4),[0,.12,-.2],[1,.4,1.4]);k.cyl(.02,.02,2.2,GL(0x333,.4),[0,.3,0],[0,0,PI/2]);const g=k.done(P,INK1);g.position.set(17,.05,-18);g.rotation.y=.6;floats.push([g,1]);}
 // shells + starfish + pebbles on the wet and dry sand
 const star=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*2*PI,r=i%2?.05:.14;i?star.lineTo(Math.cos(a)*r,Math.sin(a)*r):star.moveTo(r,0);}const starG=new THREE.ExtrudeGeometry(star,{depth:.03,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:1}).rotateX(-PI/2);
 scat(P,starG,GL(0xffffff,.6),90,()=>{const x=R(-55,130),z=sz(x)+R(-1,9);if(near(x,z,2.2,4))return null;return[x,hB(x,z)+.02,z,R(.8,1.5),R(0,6),[0xff7a5a,0xffa04a,0xff6a8a][Math.floor(R(0,3))]];},0);
 const shellG=new THREE.SphereGeometry(.08,10,6,0,PI*2,0,PI/2).scale(1,.5,1.3);scat(P,shellG,GL(0xffffff,.3),420,()=>{const x=R(-55,150),z=sz(x)+R(-.5,14);if(near(x,z,2.2,4))return null;return[x,hB(x,z),z,R(.7,1.6),R(0,6),[0xfff0e8,0xffd0c0,0xf8e0b0,0xe8c0d8][Math.floor(R(0,4))]];},0);
 scat(P,rockG[2],rockM,300,()=>{const x=R(-55,150),z=sz(x)+R(-6,3);if(near(x,z,3,4))return null;return[x,hB(x,z),z,R(.05,.18),R(0,6),0x9a8e86];},0);
 // ---- sailboat at sea + distant yacht
 const boats=[];const [HG,DG]=hullGeo(7,2.2,1);const mkSail=(col,sc)=>{const bb=new Bld();bb.a(HG,GL(col,.25),[0,0,0]);bb.a(DG,LM(0xffffff,{map:rep(TXS.plank,1,2)}),[0,.02,0]);bb.cyl(.06,.07,8,GL(0xeeeeee,.3,.3),[0,4,.6]);
  const s1=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(0,7.4),new THREE.Vector2(3.2,.2)]);bb.a(new THREE.ShapeGeometry(s1),LM(0xfff4ec,{side:THREE.DoubleSide}),[0,.6,.55],[0,PI/2,0]);
  const s2=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(0,6.6),new THREE.Vector2(-2.6,.2)]);bb.a(new THREE.ShapeGeometry(s2),LM(0xff8a7a,{side:THREE.DoubleSide}),[0,.6,.75],[0,PI/2,0]);const g=bb.done(P,INK1);g.scale.setScalar(sc);return g;};
 [[0x2a3a6a,-38,-90,.6,1],[0xffffff,70,-150,-.8,1.2],[0xe8483a,-110,-210,.2,1.4]].forEach(([c,x,z,r,s])=>{const g=mkSail(c,s);g.position.set(x,0,z);g.rotation.y=r;boats.push([g,R(0,6)]);});
 const sunDir=new THREE.Vector3(.18,.1,-1).normalize();
 const sunTx=ctex(256,256,x=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,246,214,1)');g.addColorStop(.42,'rgba(255,214,140,1)');g.addColorStop(.5,'rgba(255,170,90,.95)');g.addColorStop(.56,'rgba(255,140,80,.35)');g.addColorStop(1,'rgba(255,120,90,0)');x.fillStyle=g;x.fillRect(0,0,256,256);});
 const mkS=(tx,c,sc,op,add,ro)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,color:c,transparent:true,depthWrite:false,depthTest:true,fog:false,opacity:op,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.scale.set(sc,sc,1);s.renderOrder=ro;P.add(s);return s;};
 const SUNS=[[mkS(dotTx,0xff6a8a,300,.16,1,-8),470],[mkS(dotTx,0xffa060,120,.3,1,-8),468],[mkS(sunTx,0xffffff,42,1,0,-8),465]];
 // footprints (two trails), driftwood, coconuts, seaweed
 const fpG=new THREE.CircleGeometry(.1,10).scale(1,1.9,1).rotateX(-PI/2),FPs=[];for(const[x0,dir]of[[-12,1],[30,-1]]){let x=x0,z=sz(x0)+1.2,a=dir>0?.5:-2.4;for(let k=0;k<70;k++){a+=R(-.12,.12);x+=Math.cos(a)*.42;z+=Math.sin(a)*.42*.4+(dir>0?.05:.04);const sd=k%2?.13:-.13,px=x-Math.sin(a)*sd,pz=z+Math.cos(a)*sd;if(z-sz(x)<0.4)continue;FPs.push([px,hB(px,pz)+.012,pz,1,-a+PI/2,0xb08860]);}}
 scat(P,fpG,LM(0xffffff),FPs.length,i=>FPs[i],0);
 const DW=new Bld(),dwM=LM(0xb8a490,{map:TX.wood});for(const[x,d,r]of[[-26,6,.6],[40,5,-.4],[64,8,1.2],[-8,9.5,2.1],[82,4,.2]]){const z=sz(x)+d,g=hB(x,z);if(near(x,z,2.5,4))continue;DW.cyl(.16,.22,3.2,dwM,[x,g+.1,z],[0,r,PI/2+.05]);DW.cyl(.07,.09,1.2,dwM,[x+.6,g+.3,z+.3],[.3,r+.8,PI/2-.4]);DW.sph(.18,dwM,[x-1.5*Math.cos(r),g+.15,z+1.5*Math.sin(r)]);}DW.done(P,INK1);
 // foreground dressing near every ground cam: shells, starfish, pebbles, driftwood twigs, coconuts, dune tufts
 const F1=[],F2=[],F3=[],F4=[],F5=[];
 for(const[k,c]of Object.entries(CAMS)){if(['jettyWalk','bungalowRise','highWide'].includes(k))continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=Math.max(.7,p[1]-Math.max(0,hB(p[0],p[2])));
  for(const m of[1.05,1.35,1.8,2.4])for(const sd of[-1,1]){const d=h/.42*m,lat=sd*d*R(.13,.27),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat,y=hB(x,z),sc=d*.06;
   if(z<sz(x)-.3)continue;
   for(let t=0;t<3;t++)F1.push([x+R(-1,1)*sc*5,y+.01,z+R(-1,1)*sc*5,R(.9,1.7),R(0,6),[0xfff0e8,0xffc8b8,0xf8e0b0,0xe8b8d8][t%4]]);
   if(rnd()<.6)F2.push([x+R(-1,1)*sc*3,y+.02,z+R(-1,1)*sc*3,R(.8,1.3),R(0,6),[0xff7a5a,0xffa04a,0xff6a8a][Math.floor(R(0,3))]]);
   if(m>1.3&&rnd()<.4)F3.push([x,y-.03,z,R(.12,.25),R(0,6),[0x9a8e86,0x8a7a74][Math.floor(R(0,2))],R(.5,.8)]);
   if(z-sz(x)>5){for(let t=0;t<6;t++)F4.push([x+R(-1,1)*sc*6,y,z+R(-1,1)*sc*6,R(1.1,1.8),R(0,6),[0xc8b86a,0xb8a85a,0xd8c87a][t%3],R(1,1.5)]);if(rnd()<.3)F5.push([x+sc*3,y+.1,z,.2,R(0,6),0x6a4628]);}}}}
 scat(P,shellG,GL(0xffffff,.3),F1.length,i=>F1[i],0);scat(P,starG,GL(0xffffff,.6),F2.length,i=>F2[i],0);scatInk(P,rockG[2],rockM,F3.length,i=>F3[i]);scat(P,tuftG,tuftM,F4.length,i=>F4[i],0);scatInk(P,new THREE.SphereGeometry(.5,12,9),GL(0xffffff,.5),F5.length,i=>F5[i]);
 const gulls=birds(P,12,[10,0,-20],50,18,0x2a1a2a,1.4);
 S.tick=t=>{seaU.t.value=t;SUNS.forEach(([s,d])=>s.position.copy(camera.position).addScaledVector(sunDir,d));floats.forEach(([g,ph])=>{g.position.y=.08+Math.sin(t*1.3+ph)*.08;g.rotation.z=Math.sin(t+ph)*.06;});pU.value=t;gulls(t);boats.forEach(([g,ph])=>{g.position.y=.15+Math.sin(t*1.1+ph)*.12;g.rotation.z=Math.sin(t*.8+ph)*.05;});
  flames.forEach(([a,c,ph])=>{const f=.8+.2*Math.sin(t*13+ph)+.1*Math.sin(t*23+ph*2);a.scale.set(1.4*f,1.6*f,1);a.material.opacity=.75*f;c.scale.setScalar(.5*f);});bulbs.forEach((g,i)=>g.material.opacity=.6+.2*Math.sin(t*2+i));};
 const g0=x=>hB(x,sz(x)+6);
 S.spots={shore:[5,hB(5,sz(5)+4),sz(5)+4],towels:[12,g0(12),sz(12)+6],jettyEnd:[JX,JY+.05,-56],bungalow:[JX,JY+.1,-66],hutDeck:[HUT[2][0],hB(HUT[2][0],HUT[2][1])+1.3,HUT[2][1]-2.1],headland:[-92,hB(-92,-6),-6],palmGrove:[0,hB(0,sz(0)+24),sz(0)+24]};
 S.cams=CAMS;
 S.orbit={c:[ORB[0],2,ORB[1]],r:ORB[2],h:2.6};
});
