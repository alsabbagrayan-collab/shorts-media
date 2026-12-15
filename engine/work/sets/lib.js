// ===================== SET LIBRARY CORE (work/sets/lib.js) =====================
// Built on the train engine (a_head.js real camera + c_world.js textures/trees). Every set is a whole lit world:
// its own sky (gradient, sun/moon, stars, two moving cloud layers, far ranges in haze), light, fog, weather and dense ground.
// API:  defSet(name,info,build)  ->  set   |  useSet(name) builds on first use, hides everything else, applies the look
//       set.cams = {name:[p0,p1,look0,look1,fov,blur]} (local coords)  |  set.spots = {name:[x,y,z]}  |  set.tick=(t)=>{}
//       info: {mood:{...LOOK}, sky:{...}, weather:'snow'|'rain'|'dust'|'leaves'|'fireflies'|'bubbles'|'embers'|null, pal:[...], desc:''}
const SETS={},SETL=[];let CURSET=null;
const hashS=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%2147483646;return h+1;};
const hx=c=>new THREE.Color(c);
function defSet(name,info,build){const s={name,info,o:info.o||[0,0,0],g:G(scene,info.o||[0,0,0]),built:0,build,cams:{},spots:{},tick:null,sky:null,wx:null};s.g.visible=false;SETS[name]=s;SETL.push(s);return s;}
function useSet(name){for(const s of SETL){s.g.visible=false;if(s.sky)s.sky.visible=false;}CURSET=null;
 if(typeof TILES!=='undefined'){TILES.forEach(T=>T.g.visible=!name);STNS.forEach(q=>q.g.visible=!name);FARG.visible=!name;}
 if(!name)return null;const s=SETS[name];
 if(!s.built){const s0=seed;seed=hashS(name);s.sky=skyDome(s.info.sky||{});s.build(s,s.g);if(s.info.weather)s.wx=weather(s.info.weather,s.info.wx||{});seed=s0;s.built=1;}
 s.g.visible=true;s.sky.visible=true;CURSET=s;look(s.info.mood||{});return s;}
const W_=(s,p)=>[p[0]+s.o[0],p[1]+s.o[1],p[2]+s.o[2]];
// ---------- LOOK: lights, fog, grade ----------
const LOOK0={sun:0xfff0d0,si:2.7,sd:[-.55,.55,.6],h:1.55,hc:0xcfe6ff,hg:0x8f9a5a,fog:0xc6e2f2,fn:60,ff:420,tint:[1.02,1,.97],amb:0};
let SUNDIR=new THREE.Vector3(-.55,.55,.6).normalize(),SUNDIST=60;
function look(m){m={...LOOK0,...m};sun.color.setHex(m.sun);sun.intensity=m.si;SUNDIR.set(...m.sd).normalize();hemi.intensity=m.h;hemi.color.setHex(m.hc);hemi.groundColor.setHex(m.hg);
 scene.fog.color.setHex(m.fog);scene.fog.near=m.fn;scene.fog.far=m.ff;PU.tint.value.setRGB(...m.tint);PU.EI.value=m.ink??.85;camera.far=Math.max(900,m.ff*2.2);camera.updateProjectionMatrix();
 const st=document.getElementById('stage');if(st)st.style.filter=m.css||'saturate(1.25) contrast(1.07) brightness(1.02)';
 const wm=document.getElementById('warm');if(wm)wm.style.background=m.warm||'rgba(255,160,70,.16)';const lk=document.getElementById('leak');if(lk)lk.style.opacity=m.leak??1;const ry=document.getElementById('rays');if(ry)ry.style.opacity=m.rays??1;}
// shadow box follows what the camera looks at (call every frame; big=true for high/wide shots)
function lightFollow(big){const d=new THREE.Vector3();camera.getWorldDirection(d);const f=cl(camera.position.y*.9,8,60);const tx=camera.position.x+d.x*f,tz=camera.position.z+d.z*f;const b=big?90:Math.max(24,Math.min(90,camera.position.y*1.6));const sc=sun.shadow.camera;
 if(sc.right!==b){sc.left=-b;sc.right=b;sc.top=b;sc.bottom=-b;sc.far=b*4+60;sc.updateProjectionMatrix();}const L=b*1.6+30;sun.position.set(tx+SUNDIR.x*L,Math.max(4,SUNDIR.y*L),tz+SUNDIR.z*L);sun.target.position.set(tx,0,tz);}
// ---------- SKY: gradient + sun/moon + stars + 2 moving cloud layers + far ranges in haze ----------
// o: {top,mid,hor, sun:dir[3], sunC, sunSize, glow, moon:dir|null, moonC, stars:0..1, cl:{c,shade,cover,cover2,speed,scale,soft}, ranges:[{c,h,r,rough,n,snow}], horizonFog}
function skyDome(o){o={top:0x2f7fe0,mid:0x8cc6f5,hor:0xe8f5fb,sun:[-.55,.55,.6],sunC:0xfff4d8,sunSize:1,glow:.6,moon:null,moonC:0xf4f0e0,stars:0,cl:{},ranges:[],...o};const c={c:0xffffff,shade:0xb8c4d8,cover:.45,cover2:.3,speed:1,scale:1,soft:.18,...o.cl};
 const g=new THREE.Group();g.visible=false;scene.add(g);
 const u={t:{value:0},top:{value:hx(o.top)},mid:{value:hx(o.mid)},hor:{value:hx(o.hor)},sd:{value:new THREE.Vector3(...o.sun).normalize()},sc:{value:hx(o.sunC)},ss:{value:o.sunSize},gl:{value:o.glow},
  md:{value:new THREE.Vector3(...(o.moon||[0,-1,0])).normalize()},mc:{value:hx(o.moonC)},mo:{value:o.moon?1:0},st:{value:o.stars},cc:{value:hx(c.c)},cs:{value:hx(c.shade)},cv:{value:c.cover},cv2:{value:c.cover2},csp:{value:c.speed},csc:{value:c.scale},cso:{value:c.soft}};
 const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.9999;}',fragmentShader:`
varying vec3 d;uniform float t,ss,gl,mo,st,cv,cv2,csp,csc,cso;uniform vec3 top,mid,hor,sd,sc,md,mc,cc,cs;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=v.y;
 vec3 c=y>0.?mix(mix(hor,mid,smoothstep(0.,.22,y)),top,smoothstep(.18,.85,y)):mix(hor,hor*.86,smoothstep(0.,-.2,y));
 float sdo=max(dot(v,sd),0.);c+=sc*(pow(sdo,8.)*.35+pow(sdo,60.)*.5)*gl;
 if(st>0.&&y>0.){vec3 q=v*360.;vec3 i=floor(q);float r=fract(sin(dot(i,vec3(12.9898,78.233,37.719)))*43758.5453);float tw=.6+.4*sin(t*3.+r*40.);float s=step(.9975-.0035*st,r)*pow(smoothstep(.3,0.,length(fract(q)-(fract(vec3(r*7.,r*13.,r*29.))*.4+.3))),2.)*(.6+r*2.)*tw;c+=vec3(s)*st*smoothstep(0.,.25,y);
  float mw=pow(max(0.,1.-abs(dot(v,normalize(vec3(.3,.5,-.8))))),18.)*st*.12;c+=vec3(.7,.75,1.)*mw*fbm(v.xz*9.);}
 float sun=smoothstep(.9992-.0012*ss,.9996-.0010*ss,dot(v,sd));c=mix(c,sc*1.6+.3,sun*step(0.,sd.y+.06));
 if(mo>.5){float md0=dot(v,md);float disc=smoothstep(.99935,.9996,md0);vec3 mv=normalize(cross(md,vec3(0,1,0)));float cr=fbm(vec2(dot(v,mv),v.y)*90.);c+=mc*pow(max(md0,0.),300.)*.4;c=mix(c,mc*(.85+.25*cr),disc);}
 if(y>.005){vec2 p=v.xz/(y+.08)*.9*csc;float tt=t*.012*csp;
  float a=fbm(p+vec2(tt,tt*.3));float b=fbm(p*1.9+vec2(-tt*1.6,tt*.6)+3.1);
  float k1=smoothstep(1.-cv,1.-cv+cso*2.,a)*smoothstep(0.,.12,y);float k2=smoothstep(1.-cv2,1.-cv2+cso*1.4,b)*smoothstep(.02,.2,y)*.85;
  float lit=clamp(.55+.6*dot(normalize(vec3(sd.x,.6,sd.z)),normalize(vec3(-(a-fbm(p+vec2(tt+.05,tt*.3))),.15,-(a-fbm(p+vec2(tt,tt*.3+.05)))))),0.,1.);
  vec3 cl1=mix(cs,cc,lit)+sc*pow(sdo,6.)*.45;vec3 cl2=mix(cs,cc,.75)+sc*pow(sdo,4.)*.3;
  float fadeH=smoothstep(.0,.35,y);c=mix(c,mix(hor,cl2,fadeH*.85+.15),k2);c=mix(c,mix(hor,cl1,fadeH*.85+.15),k1);}
 gl_FragColor=vec4(c,1.);}`});
 const dome=new THREE.Mesh(new THREE.SphereGeometry(800,48,32),m);dome.frustumCulled=false;dome.renderOrder=-10;g.add(dome);
 // far ranges: jagged rings coloured toward the horizon (aerial haze)
 (o.ranges||[]).forEach((rg,j)=>{rg={r:600-j*70,h:60,rough:1,n:240,c:0x7fa9c8,snow:0,base:-30,...rg};const pos=[],col=[],idx=[],p1=R(0,6),p2=R(0,6),p3=R(0,6),cA=hx(rg.c),cS=hx(rg.snowC||0xf4f8ff),cH=hx(o.hor);
  for(let i=0;i<=rg.n;i++){const a=i/rg.n*2*PI;let y=rg.h*(.5+.28*Math.sin(a*5+p1)+.16*Math.sin(a*13+p2)*rg.rough+.08*Math.sin(a*37+p3)*rg.rough+.05*Math.sin(a*83)*rg.rough);
   if(rg.mesa)y=rg.h*(Math.sin(a*6+p1)>.2?(.8+.05*Math.sin(a*60)):.25+.1*Math.sin(a*20));if(rg.city)y=rg.h*(.25+.75*fr(Math.sin(Math.floor(a*90)*12.9)*437.5))*(.4+.6*Math.abs(Math.sin(a*3+p1)));
   const x=Math.sin(a)*rg.r,z=Math.cos(a)*rg.r;pos.push(x,rg.base,z,x,y,z);const top=cA.clone();if(rg.snow&&y>rg.h*(1-rg.snow))top.lerp(cS,.85);const bot=cA.clone().lerp(cH,.55);col.push(bot.r,bot.g,bot.b,top.r,top.g,top.b);
   if(i<rg.n){const q=i*2;idx.push(q,q+2,q+1,q+1,q+2,q+3);}}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gg.setIndex(idx);
  const mm=new THREE.Mesh(gg,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide,transparent:!!rg.op,opacity:rg.op||1}));mm.renderOrder=-9+j;mm.frustumCulled=false;g.add(mm);});
 g.u=u;g.onBeforeRender=()=>{};return g;}
function skyTick(t){if(!CURSET||!CURSET.sky)return;const g=CURSET.sky;g.position.set(camera.position.x,(CURSET.info.skyY||0)+camera.position.y*.0,camera.position.z);g.u.t.value=t;}
// ---------- WEATHER: GPU points around the camera ----------
const dotTx=ctex(64,64,(x)=>{const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);});
// kinds: snow, rain, dust(motes in light), leaves, fireflies, bubbles, embers, petals, sand(blowing)
function weather(kind,o={}){const K={snow:{n:2600,c:0xffffff,s:.09,fall:1.1,sway:.6,op:.95},rain:{n:3000,c:0xbfd0e0,s:.035,fall:14,sway:.05,op:.45,streak:1},dust:{n:900,c:0xfff0c8,s:.05,fall:-.04,sway:.25,op:.55},
  leaves:{n:500,c:0xe08a2a,s:.14,fall:.9,sway:1.2,op:1},fireflies:{n:420,c:0xfff27a,s:.09,fall:-.05,sway:.6,op:1,add:1,blink:1},bubbles:{n:900,c:0xd8f6ff,s:.08,fall:-.8,sway:.3,op:.7,ring:1},
  embers:{n:700,c:0xffa040,s:.06,fall:-.7,sway:.5,op:1,add:1,blink:1},petals:{n:700,c:0xffc0d8,s:.11,fall:.7,sway:1,op:1},sand:{n:2400,c:0xe8c890,s:.05,fall:.1,sway:3,op:.6,wind:8}}[kind];
 const p={...K,...o},N=p.n,pos=new Float32Array(N*3),rr=new Float32Array(N*4);for(let i=0;i<N;i++){rr.set([rnd(),rnd(),rnd(),rnd()],i*4);}
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pos,3));gg.setAttribute('r',new THREE.BufferAttribute(rr,4));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:p.add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{t:{value:0},cp:{value:new THREE.Vector3()},c:{value:hx(p.c)},s:{value:p.s},fall:{value:p.fall},sway:{value:p.sway},op:{value:p.op},box:{value:p.box||22},wind:{value:p.wind||0},blink:{value:p.blink||0},ring:{value:p.ring||0},streak:{value:p.streak||0},map:{value:dotTx},yb:{value:p.yb??-1e4},yt:{value:p.yt??1e4}},
  vertexShader:`attribute vec4 r;uniform float t,s,fall,sway,box,wind,yb,yt;uniform vec3 cp;varying float a,vs;varying vec4 vr;
  void main(){vr=r;vec3 q=r.xyz*box-box*.5;q.y=r.y*box-box*.4;float yy=q.y-t*fall*(.7+.6*r.w);q.y=mod(yy+box*.4-cp.y+1000.*box,box)-box*.4;
   q.x+=sin(t*(.6+r.w)+r.z*30.)*sway+t*wind;q.z+=cos(t*(.5+r.x)+r.y*20.)*sway*.7;q.x=mod(q.x-cp.x+box*500.,box)-box*.5;q.z=mod(q.z-cp.z+box*500.,box)-box*.5;
   vec3 w=cp+q;a=step(yb,w.y)*step(w.y,yt);vec4 mv=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mv;vs=-mv.z;gl_PointSize=s*1400./max(-mv.z,.3)*(.6+.8*r.w);a*=smoothstep(.4,2.,-mv.z)*smoothstep(box*.55,box*.3,-mv.z);}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 c;uniform float op,t,blink,ring,streak;varying float a,vs;varying vec4 vr;
  void main(){vec2 uv=gl_PointCoord;if(streak>0.){if(abs(uv.x-.5)>.07)discard;}float k=texture2D(map,uv).a;if(ring>0.){float d=length(uv-.5);k=smoothstep(.5,.42,d)*(.25+.75*smoothstep(.3,.45,d))+smoothstep(.2,.1,length(uv-vec2(.36,.34)))*.8;}
   float b=blink>0.?(.35+.65*pow(.5+.5*sin(t*(2.+vr.w*3.)+vr.x*50.),3.)):1.;gl_FragColor=vec4(c,k*op*a*b);if(gl_FragColor.a<.01)discard;}`});
 const pts=new THREE.Points(gg,m);pts.frustumCulled=false;pts.visible=false;scene.add(pts);pts.m=m;return pts;}
function wxTick(t){for(const s of SETL)if(s.wx)s.wx.visible=false;if(!CURSET||!CURSET.wx)return;const w=CURSET.wx;w.visible=true;w.m.uniforms.t.value=t;w.m.uniforms.cp.value.copy(camera.position);}
// ---------- GROUND ----------
const nz=(x,z,s=1)=>Math.sin(x*.013*s+1.3)*Math.sin(z*.011*s+.7)+.5*Math.sin(x*.031*s+z*.023*s+2)+.25*Math.sin(x*.071*s-z*.067*s);
// terrain: o={w,d,cx,cz,sx,sz,h(x,z),col(x,z,y,slope)->hex,tex,rep}  (vertex colours x texture; skirts down so no edges show)
function terra(P,o){const g=new THREE.PlaneGeometry(o.w,o.d,o.sx||200,o.sz||200);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+(o.cx||0),z=p.getZ(i)+(o.cz||0);p.setXYZ(i,x,o.h(x,z),z);}
 g.computeVertexNormals();const n=g.attributes.normal,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){c.setHex(o.col(p.getX(i),p.getZ(i),p.getY(i),1-n.getY(i)));const v=.92+.16*rnd();col.push(c.r*v,c.g*v,c.b*v);}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const m=add(P,g,o.mat||LM(0xffffff,{vertexColors:true,map:o.tex?rep(o.tex,o.rep||80,o.rep||80):null}));m.castShadow=false;return m;}
// instanced scatter: fn(i)->[x,y,z,scale,ry,colour,yScale,rx,rz] or null
function scat(P,geo,mat,n,fn,sh=1){const L=[];for(let i=0;i<n;i++){const r=fn(i);if(r)L.push(r);}if(!L.length)return null;const m=new THREE.InstancedMesh(geo,mat,L.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),c=new THREE.Color();
 L.forEach((r,i)=>{e.set(r[7]||0,r[4]||0,r[8]||0);q.setFromEuler(e);M.compose(new THREE.Vector3(r[0],r[1],r[2]),q,new THREE.Vector3(r[3],r[3]*(r[6]||1),r[3]));m.setMatrixAt(i,M);m.setColorAt(i,c.setHex(r[5]??0xffffff));});
 m.castShadow=!!sh;m.receiveShadow=true;P.add(m);return m;}
const scatInk=(P,geo,mat,n,fn,ink=INK1)=>{const L=[];for(let i=0;i<n;i++){const r=fn(i);if(r)L.push(r);}const a=scat(P,geo,mat,L.length,i=>L[i]);const b=scat(P,geo,ink,L.length,i=>L[i],0);return[a,b];};
// grass tufts (dark roots, light tips) like the railway world
const tuftG=(()=>{const pos=[],nor=[],col=[];for(let i=0;i<7;i++){const a=i*.9+R(0,.4),r=R(.02,.16),x=Math.cos(a)*r,z=Math.sin(a)*r,h=R(.22,.5),w=.03,lx=R(-.16,.16),lz=R(-.12,.12);pos.push(x-w*Math.sin(a),0,z+w*Math.cos(a),x+w*Math.sin(a),0,z-w*Math.cos(a),x+lx,h,z+lz);for(let q=0;q<3;q++)nor.push(0,1,0);col.push(.45,.5,.42,.45,.5,.42,1.15,1.15,.95);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g;})();
const tuftM=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});
function grass(P,n,area,hf,colf,o={}){return scat(P,tuftG,tuftM,n,i=>{const x=R(area[0],area[1]),z=R(area[2],area[3]);if(o.skip&&o.skip(x,z))return null;return[x,hf(x,z),z,R(.8,1.6)*(o.s||1),R(0,6.3),colf(x,z),R(.8,1.3)];},0);}
const flowerG=new THREE.IcosahedronGeometry(.06,0).translate(0,.28,0);const flowerM=LM(0xffffff);
// rocks: lumpy, flat shaded, stone texture
const rockG=[0,1,2].map(j=>{const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.82+.22*Math.sin(x*3.1+j)*Math.sin(y*4.3+j*2)*Math.sin(z*3.3+j)+.08*Math.sin(x*9+y*7);p.setXYZ(i,x*f*1.2,Math.max(-.35,y*f*.72),z*f);}g.computeVertexNormals();return g;});
const rockM=LM(0xffffff,{map:TX.stone,flatShading:true});
// conifer: stacked jagged cones with vertex shading; snow>0 = white tips
function pineGeo(snow,layers=5){const gs=[],c=new THREE.Color();for(let i=0;i<layers;i++){const r=1.55-i*(1.2/layers),h=1.6,g=new THREE.ConeGeometry(r,h,10,3);const p=g.attributes.position;for(let j=0;j<p.count;j++){const y=p.getY(j);if(y<-.7){const a=Math.atan2(p.getZ(j),p.getX(j)),f=1+.18*Math.sin(a*10+i);p.setX(j,p.getX(j)*f);p.setZ(j,p.getZ(j)*f);p.setY(j,y-.15*Math.abs(Math.sin(a*5+i)));}}
 g.translate(0,1.5+i*.8,0);const col=[];for(let j=0;j<p.count;j++){const y=p.getY(j),top=(y-(1.5+i*.8))/h+.5,v=.5+.55*top;if(snow&&top>.62-.2*snow)c.setRGB(1.3,1.32,1.4);else c.setRGB(v*.85,v,v*.8);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gs.push(g.toNonIndexed());}
 const tr=new THREE.CylinderGeometry(.12,.22,1.8,7).translate(0,.9,0).toNonIndexed();const tc=[];for(let j=0;j<tr.attributes.position.count;j++)tc.push(.5,.36,.26);tr.setAttribute('color',new THREE.Float32BufferAttribute(tc,3));gs.push(tr);
 for(const g of gs)for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return mergeGeometries(gs);}
const pineM=LM(0xffffff,{vertexColors:true});
// palm: curved trunk + drooping fronds
function palmGeo(){const gs=[],c=new THREE.Color(),push=(g,f)=>{g=g.toNonIndexed();const col=[];const p=g.attributes.position;for(let j=0;j<p.count;j++){f(c,p.getX(j),p.getY(j),p.getZ(j));col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);gs.push(g);};
 const H=7;for(let i=0;i<14;i++){const y=i*H/14,bx=Math.pow(y/H,2)*1.6;const s=new THREE.CylinderGeometry(.2-i*.006,.24-i*.006,H/14+.02,9).translate(bx,y+H/28,0);push(s,(c,x,yy)=>c.setRGB(.62+.1*(fr(yy*3)>.5),.48,.33));}
 for(let k=0;k<9;k++){const a=k/9*2*PI,L=3.2;const sh=new THREE.PlaneGeometry(L,.9,8,1);const p=sh.attributes.position;for(let j=0;j<p.count;j++){const u=(p.getX(j)+L/2)/L,v=p.getY(j);p.setXYZ(j,u*L,-u*u*1.6+Math.abs(v)*.3*(1-u),v*(1-u*.7));}sh.rotateY(-a);sh.translate(1.6,H,0);push(sh,(c,x,y)=>c.setRGB(.3+.15*rnd(),.62,.25));}
 return mergeGeometries(gs);}
const palmM=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});
// leafy trees from the railway world (T1,T2,T3 + trunk): list of [x,y,z,s,ry,colour]
function trees(P,list){[T1,T2,T3].forEach((tg,q)=>{const L=list.filter((_,i)=>i%3===q);if(!L.length)return;scat(P,tg,leafM,L.length,i=>L[i]);scat(P,trunkG,trunkM,L.length,i=>[...L[i].slice(0,5),0xffffff]);});}
// ---------- WATER: depth gradient + fresnel sky + moving ripples + sun/moon glint + foam ----------
const WATERS=[];
function water(P,w,d,p,o={}){const m=new THREE.ShaderMaterial({fog:true,transparent:o.alpha!=null,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0},deep:{value:hx(o.deep??0x1f6f9a)},shal:{value:hx(o.shal??0x58b8d0)},sky:{value:hx(o.sky??0xcfe8f8)},sunD:{value:new THREE.Vector3(-.5,.5,.6).normalize()},sunC:{value:hx(0xfff2d0)},rs:{value:o.rs??1},amp:{value:o.amp??1},ice:{value:o.ice?1:0},al:{value:o.alpha??1},gl:{value:o.glint??1}}]),
 vertexShader:'#include <fog_pars_vertex>\nvarying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
 fragmentShader:`#include <fog_pars_fragment>
uniform float t,rs,ice,amp,al,gl;uniform vec3 deep,shal,sky,sunD,sunC;varying vec3 wp;
float hh(vec2 p){return sin(p.x*.9+t*1.3)*.5+sin(p.y*1.3-t*1.1)*.4+sin((p.x+p.y)*2.3+t*2.1)*.22+sin((p.x*3.1-p.y*2.7)-t*2.9)*.12+sin((p.x*6.3+p.y*5.1)+t*4.)*.05;}
void main(){vec2 q=wp.xz*rs;float e=.06,k=.07*amp*(1.-ice*.9);vec3 n=normalize(vec3(-(hh(q+vec2(e,0.))-hh(q))/e*k,1.,-(hh(q+vec2(0.,e))-hh(q))/e*k));
 vec3 v=normalize(cameraPosition-wp);float fr=pow(1.-max(dot(n,v),0.),4.);float dist=length(cameraPosition-wp);vec3 c=mix(shal,deep,clamp(dist/120.,0.,1.)*.55+.25);
 c=mix(c,sky,clamp(fr*.9+.04,0.,.7));vec3 h=normalize(sunD+v);float nh=max(dot(n,h),0.);c+=sunC*(pow(nh,400.)*2.2+pow(nh,60.)*.05)*gl;
 if(ice>.5){c=mix(c,vec3(.86,.93,1.),.35);float cr=smoothstep(.03,0.,abs(fract(dot(wp.xz,vec2(.31,.17))+.3*sin(wp.x*.2))-.5))*.15;c+=cr;}
 c+=smoothstep(.7,.98,hh(q*2.2+1.))*.035*(1.-ice);gl_FragColor=vec4(c,al);
#include <fog_fragment>
}`});const g=new THREE.PlaneGeometry(w,d);g.rotateX(-PI/2);const me=new THREE.Mesh(g,m);me.position.set(...p);P.add(me);WATERS.push(m);return me;}
function waterTick(t){for(const m of WATERS){m.uniforms.t.value=t;m.uniforms.sunD.value.copy(SUNDIR);m.uniforms.sunC.value.copy(sun.color);}}
// ---------- BUILDINGS ----------
// window texture variants (lit=1 glows at night)
const winTex=(lit,frame='#f6efe2',glass='#3e5878',sky='#8fb4d4')=>ctex(128,128,(x,w,h)=>{x.fillStyle=frame;x.fillRect(0,0,w,h);x.fillStyle=lit?'#ffcf6a':glass;x.fillRect(12,12,104,104);x.fillStyle=lit?'#ffe9a8':sky;x.fillRect(16,16,96,lit?96:40);if(lit){x.fillStyle='rgba(180,110,40,.35)';x.fillRect(16,70,96,42);}x.fillStyle=frame;x.fillRect(60,8,8,112);x.fillRect(8,60,112,8);});
const WIN={day:LM(0xffffff,{map:winTex(0)}),lit:new THREE.MeshBasicMaterial({map:winTex(1),fog:true})};
// gable house on a builder b: (x,y,z) centre of floor, w wide, d deep, h wall height; wall/roof materials; ry turn; o:{rh,win,door,chim,floors,winM}
function gable(b,x,y,z,w,d,h,wall,roof,ry=0,o={}){const c=Math.cos(ry),s=Math.sin(ry),P=(a,hh,dd)=>[x+a*c+dd*s,y+hh,z-a*s+dd*c];b.box(w,h,d,wall,P(0,h/2,0),[0,ry,0]);const rh=o.rh??w*.42;
 const sh=new THREE.Shape([new THREE.Vector2(-w/2-.3,-.05),new THREE.Vector2(0,rh),new THREE.Vector2(w/2+.3,-.05)]);b.a(new THREE.ExtrudeGeometry(sh,{depth:d+.6,bevelEnabled:false}).translate(0,0,-(d+.6)/2),roof,P(0,h,0),[0,ry,0]);
 const wm=o.winM||MAT.win;if(o.win!==0){const fl=o.floors||Math.max(1,Math.round(h/2.8)),n=Math.max(1,Math.floor(w/1.9));for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const a=-w/2+(i+.5)*w/n,yy=(f+.55)*h/fl;if(o.door!=null&&f===0&&Math.abs(a-o.door)<.9)continue;for(const sd of[1,-1])b.box(.75,1,.07,wm,P(a,yy,sd*(d/2+.02)),[0,ry,0]);}
  const m2=Math.max(1,Math.floor(d/2.2));for(let f=0;f<fl;f++)for(let i=0;i<m2;i++){const dd=-d/2+(i+.5)*d/m2,yy=(f+.55)*h/fl;for(const sd of[1,-1])b.box(.07,1,.75,wm,P(sd*(w/2+.02),yy,dd),[0,ry,0]);}}
 if(o.door!=null){b.box(1,1.9,.1,o.doorM||MAT.door,P(o.door,.95,d/2+.04),[0,ry,0]);b.box(1.3,.12,.5,MAT.stone,P(o.door,.06,d/2+.25),[0,ry,0]);}
 if(o.chim)b.box(.6,rh+.8,.6,MAT.brick,P(w*.25,h+rh*.5+.3,d*.2),[0,ry,0]);}
// flat-roof block (city / modern): windows on all four faces, parapet
function block(b,x,y,z,w,d,h,wall,ry=0,o={}){const c=Math.cos(ry),s=Math.sin(ry),P=(a,hh,dd)=>[x+a*c+dd*s,y+hh,z-a*s+dd*c];b.box(w,h,d,wall,P(0,h/2,0),[0,ry,0]);b.box(w+.3,.4,d+.3,o.trim||MAT.stone,P(0,h+.2,0),[0,ry,0]);
 const wm=o.winM||MAT.win,fh=o.fh||3,fl=Math.floor((h-.6)/fh);for(let f=o.shop?1:0;f<fl;f++){const yy=f*fh+fh*.6;const n=Math.max(1,Math.floor(w/(o.ws||2.2)));for(let i=0;i<n;i++){const a=-w/2+(i+.5)*w/n;for(const sd of[1,-1])b.box(o.ww||1,o.wh||1.5,.08,wm,P(a,yy,sd*(d/2+.02)),[0,ry,0]);}
  const m2=Math.max(1,Math.floor(d/(o.ws||2.2)));for(let i=0;i<m2;i++){const dd=-d/2+(i+.5)*d/m2;for(const sd of[1,-1])b.box(.08,o.wh||1.5,o.ww||1,wm,P(sd*(w/2+.02),yy,dd),[0,ry,0]);}}}
// ---------- LIFE ----------
const birdG=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,.12,0,-.05,0,0,0,-.04,0,0,-.04,0,.05,0,0,.5,.12,0],3));g.computeVertexNormals();return g;})();
function birds(P,n,c,r,y,col=0x2a2a2a,sz=1.3){const L=[];for(let i=0;i<n;i++){const m=new THREE.Mesh(birdG,new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,fog:true}));m.u=[R(0,6.3),R(.6,1.2),R(.7,1.3),R(-3,3)];P.add(m);L.push(m);}
 return t=>L.forEach(m=>{const a=m.u[0]+t*.12*m.u[2];m.position.set(c[0]+Math.cos(a)*r*m.u[1],y+m.u[3]+Math.sin(t*1.3+m.u[0])*.6,c[2]+Math.sin(a)*r*m.u[1]);m.rotation.set(0,-a,0);const f=Math.sin(t*9*m.u[2]+m.u[0]);m.scale.set(sz,sz*(.3+.9*Math.abs(f)),sz);});}
// smoke column (chimneys, campfire, volcano): sprites rising from a world point
const puffTx=ctex(128,128,(x)=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.55,'rgba(240,240,245,.55)');g.addColorStop(1,'rgba(235,235,240,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
function smoke(P,p,o={}){o={n:14,c:0xdfe2ea,rise:2.2,spread:.6,size:1.2,drift:[.6,0],op:.7,...o};const L=[];for(let i=0;i<o.n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTx,color:o.c,transparent:true,depthWrite:false,opacity:o.op}));s.u=rnd();P.add(s);L.push(s);}
 return t=>L.forEach((s,i)=>{const a=fr(t*.12*(o.speed||1)+i/o.n+s.u*.05);s.position.set(p[0]+a*o.drift[0]*6+Math.sin(i*3+t*.5)*o.spread*a,p[1]+a*o.rise*6,p[2]+a*o.drift[1]*6+Math.cos(i*2)*o.spread*a);const q=o.size*(.5+a*2.4);s.scale.set(q,q,1);s.material.opacity=o.op*Math.sin(a*PI)*(1-a*.4);});}
// glow sprite (lamps, windows at night, sun flare on props)
function glow(P,p,c=0xffc870,s=1.5,op=.8){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTx,color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:op}));m.position.set(...p);m.scale.set(s,s,1);P.add(m);return m;}
// ---------- INTERIOR ROOM (walls with real window holes that show the sky) ----------
// room(P,{w,d,h,x,z,floor,wall,ceil,win:[[side,'x along wall',y,w,h],...],door:[side,a,w,h]}) sides: 'n','s','e','w'
function room(P,o){o={w:10,d:8,h:3.2,x:0,z:0,t:.25,...o};const b=new Bld(),fl=o.floor,wl=o.wall,ce=o.ceil||wl;
 b.box(o.w,.2,o.d,fl,[o.x,-.1,o.z]);b.box(o.w+o.t*2,.2,o.d+o.t*2,ce,[o.x,o.h+.1,o.z]);
 const holes=s=>[...(o.win||[]).filter(q=>q[0]===s).map(q=>({a:q[1],y:q[2],w:q[3],h:q[4]})),...(o.door&&o.door[0]===s?[{a:o.door[1],y:o.door[3]/2,w:o.door[2],h:o.door[3]}]:[])];
 const wall=(s,L,mk)=>{const H=holes(s).sort((p,q)=>p.a-q.a);let x0=-L/2;for(const q of H){const a0=q.a-q.w/2,a1=q.a+q.w/2;if(a0>x0)mk((x0+a0)/2,a0-x0,o.h/2,o.h);const y0=q.y-q.h/2,y1=q.y+q.h/2;if(y0>0)mk(q.a,q.w,y0/2,y0);if(y1<o.h)mk(q.a,q.w,(y1+o.h)/2,o.h-y1);x0=a1;}if(x0<L/2)mk((x0+L/2)/2,L/2-x0,o.h/2,o.h);};
 wall('n',o.w,(a,w,y,h)=>b.box(w,h,o.t,wl,[o.x+a,y,o.z-o.d/2-o.t/2]));wall('s',o.w,(a,w,y,h)=>b.box(w,h,o.t,wl,[o.x+a,y,o.z+o.d/2+o.t/2]));
 wall('w',o.d,(a,w,y,h)=>b.box(o.t,h,w,wl,[o.x-o.w/2-o.t/2,y,o.z+a]));wall('e',o.d,(a,w,y,h)=>b.box(o.t,h,w,wl,[o.x+o.w/2+o.t/2,y,o.z+a]));
 for(const q of(o.win||[])){const fm=o.frame||MAT.cream;const s=q[0],ax=s==='n'||s==='s';const z0=s==='n'?o.z-o.d/2-o.t/2:s==='s'?o.z+o.d/2+o.t/2:0,x0=s==='w'?o.x-o.w/2-o.t/2:s==='e'?o.x+o.w/2+o.t/2:0;
  const at=(a,y)=>ax?[o.x+a,y,z0]:[x0,y,o.z+a];const sz=(w,h)=>ax?[w,h,o.t+.08]:[o.t+.08,h,w];
  b.box(...sz(q[3]+.16,.12),fm,at(q[1],q[2]-q[4]/2));b.box(...sz(q[3]+.16,.12),fm,at(q[1],q[2]+q[4]/2));b.box(...sz(.1,q[4]),fm,at(q[1]-q[3]/2,q[2]));b.box(...sz(.1,q[4]),fm,at(q[1]+q[3]/2,q[2]));b.box(...sz(.06,q[4]),fm,at(q[1],q[2]));b.box(...sz(q[3],.06),fm,at(q[1],q[2]));}
 return b;}
// ---------- per-frame for the active set ----------
function setTick(t,big){skyTick(t);wxTick(t);waterTick(t);lightFollow(big);if(CURSET&&CURSET.tick)CURSET.tick(t);}
function setCam(s,c,u){const a=ez(cl(u)),p=c[0].map((v,i)=>lerp(v,c[1][i],a)),l=c[2].map((v,i)=>lerp(v,(c[3]||c[2])[i],a));camera.fov=c[4]||46;camera.up.set(0,1,0);camera.position.set(...W_(s,p));camera.lookAt(...W_(s,l));PU.F.value=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);PU.K.value=c[5]??15;PU.whip.value.set(0,0);PU.zoom.value=0;camera.updateProjectionMatrix();camera.updateMatrixWorld();}
// ---------- shared props ----------
// boat hull: pointed bow at +z, rounded stern; L long, B beam, D draft. Returns [hullGeo, deckGeo] (deck at y=0)
function hullGeo(L=6,B=2.4,D=1.1){const g=new THREE.SphereGeometry(1,28,10,0,2*PI,PI/2,PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const f=z>0?Math.pow(1-z,.75)*.98+.02:1-.25*Math.pow(-z,3);p.setXYZ(i,x*B/2*f,y*D+(z>0?z*z*.35*D:0),z*L/2);}
 g.computeVertexNormals();const sh=new THREE.Shape();const n=24;for(let i=0;i<=n;i++){const a=i/n*2*PI,x=Math.cos(a),z=Math.sin(a);const f=z>0?Math.pow(1-z,.75)*.98+.02:1-.25*Math.pow(-z,3);const X=x*B/2*f*.96,Z=z*L/2*.98;i?sh.lineTo(X,Z):sh.moveTo(X,Z);}
 const dk=new THREE.ShapeGeometry(sh);dk.rotateX(PI/2);dk.scale(1,1,-1);return[g,dk];}
// cobblestone / paving / planks textures
const TXS={cobble:ctex(256,256,(x,w,h)=>{x.fillStyle='#8f8676';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const cx=i*32+(j%2)*16+R(-3,3),cy=j*32+R(-3,3),r=R(11,14);const v=R(150,205)|0;x.fillStyle=`rgb(${v},${v-8|0},${v-20|0})`;x.beginPath();x.ellipse(cx,cy,r,r*.85,R(0,3),0,7);x.fill();x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.ellipse(cx-3,cy-4,r*.5,r*.35,0,0,7);x.fill();}},[1,1]),
 pave:ctex(256,256,(x,w,h)=>{x.fillStyle='#b8b2a6';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=R(190,225)|0;x.fillStyle=`rgb(${v},${v-4|0},${v-10|0})`;x.fillRect(i*64+2,j*64+2,60,60);}}),
 plank:ctex(256,256,(x,w,h)=>{for(let j=0;j<8;j++){const v=R(150,190)|0;x.fillStyle=`rgb(${v},${v*.72|0},${v*.48|0})`;x.fillRect(0,j*32,w,31);x.strokeStyle='rgba(60,35,20,.25)';for(let k=0;k<5;k++){x.beginPath();x.moveTo(0,j*32+R(4,28));x.bezierCurveTo(80,j*32+R(4,28),170,j*32+R(4,28),256,j*32+R(4,28));x.stroke();}x.fillStyle='#4a3020';x.fillRect(0,j*32+31,w,1);}}),
 roofT:ctex(256,256,(x,w,h)=>{for(let j=0;j<10;j++)for(let i=0;i<9;i++){const v=R(.85,1.08);x.fillStyle=`rgb(${210*v|0},${110*v|0},${72*v|0})`;x.beginPath();x.arc(i*30+(j%2)*15,j*26+20,15,PI,0);x.lineTo(i*30+(j%2)*15+15,j*26+26);x.lineTo(i*30+(j%2)*15-15,j*26+26);x.fill();x.strokeStyle='rgba(80,30,10,.35)';x.stroke();}}),
 shingle:ctex(256,256,(x,w,h)=>{for(let j=0;j<12;j++)for(let i=0;i<8;i++){const v=R(.8,1.1)*170|0;x.fillStyle=`rgb(${v},${v|0},${v|0})`;x.fillRect(i*32+(j%2)*16,j*22,31,21);}})};
