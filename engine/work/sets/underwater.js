// ===== UNDERWATER: a deep blue coral reef. Rippled sand, colourful coral, kelp, a half-buried wreck, fish schools, turtles, caustics, light shafts.
defSet('underwater',{title:'Underwater',desc:'Deep blue coral reef: rippled sand with dancing caustics, coral gardens, swaying kelp forest, a sunken ship half buried, fish schools, turtles, jellyfish, light shafts from the bright surface.',
 pal:['#0d5288 ocean blue','#1fb8b0 teal','#ff7a6a coral','#8a5ad0 purple','#ffe27a sunlit yellow'],
 mood:{sun:0xb8f0ff,si:1.9,sd:[.25,1,.35],h:1.35,hc:0x8ad8ff,hg:0x2a5a8a,fog:0x0e568c,fn:3,ff:88,tint:[.94,1.02,1.06],warm:'rgba(40,170,220,.08)',css:'saturate(1.3) contrast(1.08) brightness(1.04)',leak:0,rays:0},
 sky:{top:0x2a92c8,mid:0x1566a0,hor:0x0e568c,sun:[0,-1,0],glow:0,stars:0,cl:{cover:0,cover2:0},
  ranges:[{c:0x0a4072,h:70,r:600,rough:1.4},{c:0x0c4a7e,h:42,r:540,rough:1.1}]},
 weather:'bubbles',wx:{n:700,c:0xd8f6ff}},(S,P)=>{
 const SURF=30,uT={value:0};
 const CHX=4,CHZ=-15;
 // cams (defined first so scenery keeps clear of the camera paths)
 const CAMS={
  reefLow:[[-9,1.5,10],[-3,1.1,6],[6,2.4,-6],[12,1.6,-13],42,16],
  wreckPush:[[3,5.6,5],[8,5.3,.5],[22,1.5,-18],[22,1.5,-18],44,12],
  lookUp:[[1,1,3],[3,1.6,0],[5,11,-14],[8,14,-17],56,10],
  kelpGlide:[[-38,3,22],[-31,4,-4],[-26,4.5,-16],[-20,5,-36],46,14],
  turtleSide:[[-4,5,14],[6,5.5,12],[2,4.5,-4],[10,5,-6],44,12],
  schoolUnder:[[2,1.5,8],[6,2,4],[4,5,-4],[6,6,-10],50,12],
  chestClose:[[CHX-4.4,1.3,CHZ+5.4],[CHX-2.7,1.2,CHZ+3.5],[CHX,.8,CHZ],[CHX,.9,CHZ],40,18],
  highWide:[[0,19,28],[-8,24,18],[0,0,-6],[2,0,-10],46,8]};
 const CP=[];Object.values(CAMS).forEach(c=>{for(let k=0;k<=8;k++){const u=k/8;CP.push(c[0].map((v,q)=>lerp(v,c[1][q],u)));}});
 const near=(x,z,r,yy=99)=>CP.some(p=>p[1]<yy&&Math.hypot(p[0]-x,p[2]-z)<r);

 // floor: ripples + dunes, rising into reef walls far out (ringed)
 const hU=(x,z)=>{const r=Math.hypot(x,z);return .12*Math.sin(x*1.3+Math.sin(z*.4)*2)+.08*Math.sin(z*1.7+x*.3)+nz(x,z,3)*.8+Math.pow(Math.max(0,r-70),1.25)*.35*(1+.5*Math.sin(Math.atan2(x,z)*5));};
 // caustics patch for Lambert materials (world-space pattern on up-facing surfaces)
 const CAUS=`float caus(vec2 uv,float t){vec2 p=mod(uv*6.28318,6.28318)-250.;vec2 i=p;float c=1.,inten=.005;for(int n=0;n<4;n++){float tt=t*(1.-(3.5/float(n+1)));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1./length(vec2(p.x/(sin(i.x+tt)/inten),p.y/(cos(i.y+tt)/inten)));}c/=4.;c=1.17-pow(c,1.4);return clamp(pow(abs(c),8.),0.,1.);}`;
 const causM=(m,k=1)=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='varying vec3 vWp,vWn;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
vec4 cwp=vec4(transformed,1.);vec3 cn=objectNormal;
#ifdef USE_INSTANCING
cwp=instanceMatrix*cwp;cn=mat3(instanceMatrix)*cn;
#endif
cwp=modelMatrix*cwp;vWp=cwp.xyz;vWn=normalize(mat3(modelMatrix)*cn);`);
  s.fragmentShader='uniform float uT;varying vec3 vWp,vWn;\n'+CAUS+'\n'+s.fragmentShader.replace('#include <fog_fragment>',`float cc=caus(vWp.xz/7.+vec2(uT*.02,0.),uT*.45)+caus(vWp.xz/11.3+3.,uT*.3)*.6;gl_FragColor.rgb+=vec3(.75,.95,1.)*cc*${(.42*k).toFixed(3)}*smoothstep(.1,.8,vWn.y)*(.4+diffuseColor.rgb);
#include <fog_fragment>`);};m.customProgramCacheKey=()=>'caus'+k;return m;};
 const sandT=ctex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<8000;i++){const v=R(.8,1.08);x.fillStyle=`rgba(${220*v|0},${205*v|0},${170*v|0},${R(.2,.5)})`;x.fillRect(rnd()*w,rnd()*h,R(1,3),R(1,3));}x.lineCap='round';for(let i=0;i<300;i++){const px=rnd()*w,py=rnd()*h,L=R(30,90),a=R(-.35,.35),bend=R(-14,14);for(const[dy,c]of[[0,'rgba(140,120,90,.13)'],[3,'rgba(255,250,235,.12)']]){x.strokeStyle=c;x.lineWidth=R(2,3.5);x.beginPath();x.moveTo(px,py+dy);x.quadraticCurveTo(px+Math.cos(a)*L/2-Math.sin(a)*bend,py+dy+Math.sin(a)*L/2+Math.cos(a)*bend,px+Math.cos(a)*L,py+dy+Math.sin(a)*L);x.stroke();}}},[1,1]);
 terra(P,{w:700,d:700,sx:300,sz:300,h:hU,mat:causM(LM(0xffffff,{vertexColors:true,map:rep(sandT,110,110)})),col:(x,z,y,s)=>{if(y>3)return s>.3?0x5a6a7a:0x7a8a8a;if(s>.25)return 0xb8a88a;const n=nz(x*.35,z*.35),m=nz(x*1.3+7,z*1.3);return n>.62?0x94a07c:m>.6?0xc2b89e:n<.35?0xa9a28a:0xb6ae96;}});
 // ---- surface overhead (seen from below): Snell's window, moving caustic net, sun spot
 const surfU=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0}}]);
 const surf=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400).rotateX(-PI/2),new THREE.ShaderMaterial({fog:true,side:THREE.DoubleSide,uniforms:surfU,
  vertexShader:'#include <fog_pars_vertex>\nvarying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:'#include <fog_pars_fragment>\nuniform float t;varying vec3 wp;\n'+CAUS+`
void main(){vec3 v=normalize(wp-cameraPosition);float up=max(v.y,0.);float sn=smoothstep(.45,.85,up);float c=caus(wp.xz/9.+vec2(t*.03,t*.01),t*.5);float c2=caus(wp.xz/23.,t*.3);
 vec3 col=mix(vec3(.05,.32,.55),vec3(.5,.86,.98),sn)+vec3(.75,.97,1.)*(c*.55+c2*.35)*(.35+.65*sn);col+=vec3(1.,.98,.85)*pow(max(dot(v,normalize(vec3(.25,1.,.35))),0.),60.)*1.6;
 gl_FragColor=vec4(col,1.);
#include <fog_fragment>
}`}));surf.position.y=SURF;P.add(surf);
 // ---- light shafts (additive, soft edges, fade with depth and distance)
 const shU={t:{value:0}};const shM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:shU,
  vertexShader:'varying vec3 vn,vv;varying float vy,vd;uniform float t;void main(){vec4 w=modelMatrix*vec4(position,1.);vn=normalize(mat3(modelMatrix)*normal);vv=normalize(cameraPosition-w.xyz);vy=uv.y;vec4 mv=viewMatrix*w;vd=-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec3 vn,vv;varying float vy,vd;uniform float t;void main(){float e=pow(abs(dot(vn,vv)),2.5);float a=e*pow(vy,1.6)*.16*smoothstep(1.,6.,vd)*(1.-smoothstep(40.,110.,vd));gl_FragColor=vec4(vec3(.75,.95,1.)*a,1.);}'});
 const shafts=[];for(let i=0;i<22;i++){const r=R(1.2,4),x=R(-60,60),z=R(-60,50);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.6,SURF+2,24,1,true).translate(0,-(SURF+2)/2,0),shM);m.position.set(x,SURF,z);m.rotation.set(-.3,0,-.22);m.u=[R(0,6),R(.15,.35)];P.add(m);shafts.push(m);}
 // ---- coral geometries
 const vc=(g,f)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,c=new THREE.Color(),col=[];for(let i=0;i<p.count;i++){f(c,p.getX(i),p.getY(i),p.getZ(i),i);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g;};
 const up=new THREE.Vector3(0,1,0);
 const branchG=k=>{const gs=[];const br=(p,d,L,r,dp)=>{const g=new THREE.CylinderGeometry(r*.72,r,L,7).translate(0,L/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d));g.translate(p.x,p.y,p.z);gs.push(vc(g,(c,x,y)=>c.setRGB(.82+y*.12,.82+y*.12,.82+y*.12)));const e=p.clone().addScaledVector(d,L);
  if(dp<=0){gs.push(vc(new THREE.SphereGeometry(r*.85,7,5).translate(e.x,e.y,e.z),c=>c.setRGB(1.35,1.35,1.35)));return;}const n=dp>2?3:2;for(let j=0;j<n;j++){const nd=d.clone().add(new THREE.Vector3(R(-.9,.9),R(.1,.6),R(-.9,.9))).normalize();br(e,nd,L*R(.62,.82),r*.72,dp-1);}};
  for(let j=0;j<(k?3:2);j++)br(new THREE.Vector3(R(-.2,.2),0,R(-.2,.2)),new THREE.Vector3(R(-.4,.4),1,R(-.4,.4)).normalize(),R(.5,.8),.11,3+k%2);return mergeGeometries(gs);};
 const BR=[branchG(0),branchG(1),branchG(2)];
 const brainG=(()=>{const g=new THREE.SphereGeometry(1,64,32,0,2*PI,0,PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const m=Math.sin(x*11+Math.sin(z*7)*2.2)*Math.sin(z*10+Math.sin(x*6)*2);const f=1+.05*Math.abs(m);p.setXYZ(i,x*f,y*f*.62,z*f);}g.computeVertexNormals();
  return vc(g,(c,x,y,z)=>{const m=Math.abs(Math.sin(x*11+Math.sin(z*7)*2.2)*Math.sin(z*10+Math.sin(x*6)*2));c.setRGB(.75+m*.45,.75+m*.45,.75+m*.45);});})();
 const tubeG=(()=>{const gs=[];for(let j=0;j<7;j++){const h=R(.4,1.3),r=R(.07,.13),x=R(-.25,.25),z=R(-.25,.25);gs.push(vc(new THREE.CylinderGeometry(r,r*.8,h,10).translate(x,h/2,z),(c,xx,y)=>{const top=y>h-.01;c.setRGB(top?.25:.7+y*.3,top?.2:.7+y*.3,top?.25:.7+y*.3);}));gs.push(vc(new THREE.TorusGeometry(r,.025,5,12).rotateX(PI/2).translate(x,h,z),c=>c.setRGB(1.3,1.3,1.3)));}return mergeGeometries(gs);})();
 const plateG=(()=>{const gs=[];for(let j=0;j<4;j++){const r=R(.5,.9),y=j*.28+.15;const g=new THREE.CylinderGeometry(r,r*.85,.06,18).translate(R(-.2,.2),y,R(-.2,.2));const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.05*Math.sin(Math.atan2(p.getZ(i),p.getX(i))*7+j));gs.push(vc(g,c=>c.setRGB(1-j*.08,1-j*.08,1-j*.08)));}gs.push(vc(new THREE.CylinderGeometry(.08,.14,1,6).translate(0,.5,0),c=>c.setRGB(.6,.6,.6)));return mergeGeometries(gs);})();
 const anemG=(()=>{const gs=[];gs.push(vc(new THREE.CylinderGeometry(.22,.28,.3,12).translate(0,.15,0),c=>c.setRGB(.7,.7,.7)));for(let j=0;j<26;j++){const a=R(0,6.3),r=R(0,.18),h=R(.3,.55);const g=new THREE.ConeGeometry(.025,h,4).translate(0,h/2,0);g.rotateX(R(-.5,.5));g.rotateZ(R(-.5,.5));g.translate(Math.cos(a)*r,.28,Math.sin(a)*r);gs.push(vc(g,(c,x,y)=>{const u=(y-.28)/h;c.setRGB(.8+u*.6,.8+u*.6,.8+u*.6);}));}return mergeGeometries(gs);})();
 const fanT=ctex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#fff';x.lineCap='round';const br=(px,py,a,L,wd,d)=>{const ex=px+Math.cos(a)*L,ey=py-Math.sin(a)*L;x.lineWidth=wd;x.beginPath();x.moveTo(px,py);x.lineTo(ex,ey);x.stroke();if(d>0){br(ex,ey,a+R(.15,.45),L*.8,wd*.75,d-1);br(ex,ey,a-R(.15,.45),L*.8,wd*.75,d-1);}};br(128,256,PI/2,55,9,6);
  x.lineWidth=1.6;for(let i=0;i<70;i++){const a=R(.2,2.9),r1=R(30,120);x.beginPath();x.moveTo(128+Math.cos(a)*r1,256-Math.sin(a)*r1);x.lineTo(128+Math.cos(a+.3)*r1*1.05,256-Math.sin(a+.3)*r1*1.05);x.stroke();}});
 const fanG=new THREE.PlaneGeometry(2,2,6,6).translate(0,1,0);{const p=fanG.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.12*Math.sin(p.getX(i)*2)+.06*p.getY(i));fanG.computeVertexNormals();}
 const corM=causM(LM(0xffffff,{vertexColors:true}),.8),fanM=causM(LM(0xffffff,{map:fanT,alphaTest:.4,side:THREE.DoubleSide}),.5);
 const CC={coral:[0xff7a6a,0xff9a5a,0xff6a9a,0xff8a4a],purple:[0xb07ae8,0xd080e8],yellow:[0xffd24a,0xffe27a,0xffb43a],teal:[0x3fd0c0,0x5ae0a0,0x2ab8c8],pink:[0xff8ac8,0xffa0d8]};
 const pick=a=>a[Math.floor(rnd()*a.length)];
 // reef mounds: big rocks with corals packed around and on them
 const rockU=causM(LM(0xffffff,{map:TX.stone,flatShading:true}),.9);
 const mounds=[];for(let i=0;i<26;i++){const a=R(0,6.3),r=i<6?R(5,16):R(10,62),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x-22,z+18)<12||Math.hypot(x+30,z-5)<14)continue;const sc=R(1.6,4.2);if(near(x,z,sc*1.3+1.5,7))continue;mounds.push([x,z,sc]);}
 scatInk(P,rockG[0],rockU,mounds.length,i=>{const [x,z,s]=mounds[i];return[x,hU(x,z)-.3,z,s,R(0,6),[0x7a8a9a,0x8a8a92,0x6a7a8a][i%3],R(.8,1.3)];});
 scatInk(P,rockG[1],rockU,140,()=>{const a=R(0,6.3),r=R(3,75),x=Math.cos(a)*r,z=Math.sin(a)*r;if(near(x,z,2.5))return null;return[x,hU(x,z)-.15,z,R(.3,1.2),R(0,6),0x8a929a];});
 const spotNear=(f)=>{const m=mounds[Math.floor(rnd()*mounds.length)];const a=R(0,6.3),r=m[2]*R(.6,1.6);const x=m[0]+Math.cos(a)*r,z=m[1]+Math.sin(a)*r;return f?[x,z]:[x,z];};
 const placeOn=(n,fn)=>Array.from({length:n},(_,i)=>{const [x,z]=rnd()<.75?spotNear():[R(-70,70),R(-70,60)];if(Math.hypot(x-22,z+18)<9||near(x,z,2.8,7)||Math.hypot(x-CHX,z-CHZ)<2.5)return null;return fn(x,z,i);}).filter(Boolean);
 BR.forEach((g,j)=>{const L=placeOn(150,(x,z)=>[x,hU(x,z)-.05,z,R(.7,1.6),R(0,6),pick([CC.coral,CC.coral,CC.yellow,CC.pink,CC.purple,CC.coral][Math.floor(rnd()*6)])]);scatInk(P,g,corM,L.length,i=>L[i]);});
 {const L=placeOn(90,(x,z)=>[x,hU(x,z)-.1,z,R(.4,1.1),R(0,6),pick([0xd8c46a,0x9ac85a,0xe8a06a,0xc890d8])]);scatInk(P,brainG,corM,L.length,i=>L[i]);}
 {const L=placeOn(110,(x,z)=>[x,hU(x,z)-.05,z,R(.8,1.5),R(0,6),pick([...CC.yellow,...CC.purple,0xff8a4a])]);scatInk(P,tubeG,corM,L.length,i=>L[i]);}
 {const L=placeOn(60,(x,z)=>[x,hU(x,z),z,R(.8,1.5),R(0,6),pick([...CC.teal,0xe8d07a])]);scatInk(P,plateG,corM,L.length,i=>L[i]);}
 {const L=placeOn(140,(x,z)=>[x,hU(x,z)-.05,z,R(.6,1.4),R(0,6),pick([...CC.pink,0xff6a5a,0xb07aff])]);scatInk(P,anemG,corM,L.length,i=>L[i]);}
 {const L=placeOn(70,(x,z)=>[x,hU(x,z)-.1,z,R(.7,1.6),R(0,6.3),pick([0xc04ad0,0xff5a6a,0xffa03a,0x9a5ae0])]);scat(P,fanG,fanM,L.length,i=>L[i]);}
 // foreground garden: coral close beside (never on) the low camera paths
 {const FG=[];CP.forEach(p=>{if(p[1]>3.5)return;for(let k=0;k<5;k++){const a=R(0,6.3),r=R(2.2,6),x=p[0]+Math.cos(a)*r,z=p[2]+Math.sin(a)*r;if(near(x,z,3.3,4)||Math.hypot(x-22,z+18)<9||Math.hypot(x-CHX,z-CHZ)<2.5)continue;FG.push([x,z]);}});
  const gk=[BR[0],BR[1],BR[2],brainG,tubeG,anemG,plateG];gk.forEach((g,j)=>{const L=FG.filter((_,i)=>i%7===j).map(([x,z])=>[x,hU(x,z)-.05,z,j<3?R(.6,1.2):R(.5,1),R(0,6),pick([...CC.coral,...CC.yellow,...CC.pink,...CC.coral,0x9a6ae0,0x3fd0c0])]);if(L.length)scatInk(P,g,corM,L.length,i=>L[i]);});}
 {const urG=(()=>{const gs=[vc(new THREE.SphereGeometry(.1,10,7),c=>c.setRGB(.6,.6,.6))];for(let k=0;k<40;k++){const d=new THREE.Vector3(R(-1,1),R(-.1,1),R(-1,1)).normalize(),g=new THREE.ConeGeometry(.012,.22,3).translate(0,.11,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d));g.translate(d.x*.08,d.y*.08,d.z*.08);gs.push(vc(g,c=>c.setRGB(.8,.8,.8)));}return mergeGeometries(gs);})();
  const shG=new THREE.SphereGeometry(.09,10,6,0,PI*2,0,PI/2).scale(1,.5,1.3);const st=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*2*PI,r=i%2?.05:.14;i?st.lineTo(Math.cos(a)*r,Math.sin(a)*r):st.moveTo(r,0);}const stG=new THREE.ExtrudeGeometry(st,{depth:.03,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:1}).rotateX(-PI/2);
  const F=[[],[],[],[],[],[],[]];for(const[k,c]of Object.entries(CAMS)){if(k==='highWide')continue;for(const j of[0,1]){const p=c[j],l=c[j+2]||c[2],dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,h=Math.max(.8,p[1]-hU(p[0],p[2]));if(h>7)continue;
   for(const m of[1.05,1.35,1.8,2.4,3.1])for(const sd of[-1,1,0]){if(sd===0&&m>1.4)continue;const d=h/.42*m,lat=(sd||R(-.4,.4))*d*R(.12,.27),x=p[0]+fx*d-fz*lat,z=p[2]+fz*d+fx*lat,y=hU(x,z),sc=d*.06;if(Math.hypot(x-CHX,z-CHZ)<1.4||Math.hypot(x-22,z+18)<9)continue;
    for(let t=0;t<3;t++)F[0].push([x+R(-1,1)*sc*5,y+.01,z+R(-1,1)*sc*5,sc*R(4,8),R(0,6),pick([0xfff0e8,0xffc8b8,0xf8e0b0,0xe8b8d8])]);
    if(rnd()<.5)F[1].push([x+R(-1,1)*sc*3,y+.02,z+R(-1,1)*sc*3,sc*R(4,7),R(0,6),pick([0xff7a5a,0xffa04a,0xff6a8a,0xb07ae8])]);
    if(rnd()<.45)F[2].push([x,y+.05,z,sc*R(2,3.5),R(0,6),pick([0x3a2a5a,0x5a2a4a,0x2a2a3a])]);
    if(sd!==0){F[3].push([x,y-.1,z,sc*R(1.2,2.4),R(0,6),pick([0x7a8a9a,0x8a8a92]),R(.5,.8)]);for(let t=0;t<7;t++)F[4].push([x+R(-1,1)*sc*7,y,z+R(-1,1)*sc*7,sc*R(4,7),R(0,6.3),pick([0x4a9a6a,0x5aaa5a,0x3a8a6a,0x7ab05a]),R(1,1.6)]);
     if(m>1.3)F[rnd()<.5?5:6].push([x+R(-.4,.4),y-.05,z+R(-.4,.4),sc*R(3,6),R(0,6),pick([...CC.coral,...CC.yellow,...CC.pink,...CC.purple])]);}}}}
  scat(P,shG,corM,F[0].length,i=>F[0][i],0);scat(P,stG,GL(0xffffff,.6),F[1].length,i=>F[1][i],0);scatInk(P,urG,corM,F[2].length,i=>F[2][i]);scatInk(P,rockG[1],rockU,F[3].length,i=>F[3][i]);scat(P,tuftG,tuftM,F[4].length,i=>F[4][i],0);scatInk(P,brainG,corM,F[5].length,i=>F[5][i].map((v,q)=>q===3?v*.25:v));scatInk(P,anemG,corM,F[6].length,i=>F[6][i].map((v,q)=>q===3?v*.3:v));
  // coins and shells around the chest
  scat(P,new THREE.CylinderGeometry(.09,.09,.025,12),GL(0xffcc4a,.2,.9),40,()=>{const a=R(0,6.3),r=R(1.6,3.2),x=CHX+Math.cos(a)*r,z=CHZ+Math.sin(a)*r;return[x,hU(x,z)+.02,z,1,R(0,6),0xffffff,1,R(-.4,.4),R(-.4,.4)];},0);}
 // sea grass meadows
 grass(P,9000,[-80,80,-80,70],hU,()=>pick([0x4a9a6a,0x5aaa5a,0x3a8a6a,0x7ab05a]),{s:1.35,skip:(x,z)=>Math.hypot(x-22,z+18)<10||Math.hypot(x,z)>75||near(x,z,2.2,4)||Math.hypot(x-CHX,z-CHZ)<4});
 // ---- kelp forest (instanced, swaying)
 const kelpG=(()=>{const gs=[];const H=14;gs.push(vc(new THREE.CylinderGeometry(.04,.06,H,5,8).translate(0,H/2,0),c=>c.setRGB(.6,.55,.35)));for(let j=0;j<16;j++){const y=1+j*.8,a=j*2.4;const g=new THREE.PlaneGeometry(.5,1.6,1,3).translate(.25,0,0);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.15*Math.sin(p.getY(i)*2+j));g.rotateZ(-.5);g.rotateY(a);g.translate(0,y,0);gs.push(vc(g,(c,x,yy)=>{const u=yy/H;c.setRGB(.55+u*.45,.6+u*.4,.3+u*.15);}));}gs.push(vc(new THREE.SphereGeometry(.12,6,4).translate(0,H,0),c=>c.setRGB(.9,.8,.4)));return mergeGeometries(gs);})();
 const kelpM=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});kelpM.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(position);
#ifdef USE_INSTANCING
float ph=instanceMatrix[3].x*.31+instanceMatrix[3].z*.17;
#else
float ph=0.;
#endif
float yy=max(position.y,0.);transformed.x+=sin(uT*.7+ph+yy*.22)*.045*pow(yy,1.25);transformed.z+=cos(uT*.55+ph*1.3+yy*.18)*.03*pow(yy,1.2);`);};
 const kelps=[];for(let i=0;i<260;i++){const x=-30+R(-16,16)+(i>180?R(-40,40):0),z=R(-50,40)+(i>180?-40:0);if(Math.hypot(x,z)<8||near(x,z,6.5)||Math.hypot(x-3,z+4)<16.5||Math.hypot(x-CHX,z-CHZ)<7)continue;kelps.push([x,hU(x,z)-.1,z,R(.7,1.5),R(0,6),pick([0x8aa04a,0x7a9a3a,0x9aaa50,0x6a8a3a]),R(.7,1.4)]);}
 scat(P,kelpG,kelpM,kelps.length,i=>kelps[i]);
 // ---- sunken ship, half buried and listing
 const W0=[22,hU(22,-18)+.9,-18];const wk=new Bld(),hullM=causM(LM(0xa89070,{map:rep(TX.wood,2,1)}),.8),deckM=causM(LM(0xb8a078,{map:rep(TXS.plank,3,6)}),.8),moss=causM(LM(0x5a8a5a),.8),rust=GL(0x7a4a3a,.7,.4);
 const [HG,DG]=hullGeo(26,7,4.2);wk.a(HG,hullM,[0,0,0]);wk.a(DG,deckM,[0,.05,0]);wk.a(HG,LM(0x3a5a4a),[0,.25,0],null,[1.015,.06,1.008]);
 for(let i=0;i<9;i++)wk.tor(.32,.08,rust,[3.42-(i>6?.4:0),-.9,-9+i*2.1],[0,PI/2,0]);for(let i=0;i<9;i++)wk.tor(.32,.08,rust,[-3.42+(i>6?.4:0),-.9,-9+i*2.1],[0,PI/2,0]);
 wk.box(4.6,2.6,5,hullM,[0,1.3,-6.5]);wk.box(5,.25,5.6,deckM,[0,2.7,-6.5],[.05,0,.04]);for(const s of[-1,1])for(let i=0;i<3;i++)wk.box(.06,.6,.6,LM(0x1a3040),[s*2.32,1.6,-8+i*1.5]);
 wk.cyl(.25,.32,9,hullM,[0,4,2],[.5,0,.3]);wk.cyl(.12,.12,4,hullM,[0,6.6,1],[PI/2-.2,0,.3]);wk.cyl(.22,.28,4.5,hullM,[0,2.2,7.5],[-.2,0,-.1]);
 for(let i=0;i<14;i++)wk.sph(R(.2,.55),moss,[R(-2.8,2.8),.1,R(-11,11)],[1,.4,1]);for(let i=0;i<6;i++)wk.box(R(.6,1.4),.12,R(.3,.5),deckM,[R(-3,3),.4,R(-10,10)],[R(-.5,.5),R(0,3),R(-.4,.4)]);
 // anchor + chain, treasure chest with gold
 wk.cyl(.12,.12,2.4,rust,[4.5,-1.6,10],[0,0,.3]);wk.tor(.9,.12,rust,[4.9,-2.6,10],[0,PI/2,PI]);for(let i=0;i<8;i++)wk.tor(.18,.05,rust,[4.1+i*.05,-.1+i*.18,11-i*.2],[i%2*PI/2,0,0]);
 const wg=wk.done(P,INK1);wg.position.set(...W0);wg.rotation.set(.05,-.7,.32);
 const cb=new Bld(),cx=CHX,cz=CHZ,cy=hU(CHX,CHZ),cwM=LM(0xc8884a,{map:TX.wood}),cgM=GL(0xd8a83a,.25,.8),OPEN=-1.15;
 cb.box(1.4,.8,.9,cwM,[0,.4,0]);for(const s of[-.5,.5]){cb.box(.1,.82,.94,cgM,[s,.4,0]);}cb.box(1.44,.1,.94,cgM,[0,.06,0]);cb.box(.18,.22,.05,cgM,[0,.62,.46]);
 const lidG=(r,l)=>new THREE.CylinderGeometry(r,r,l,18,1,false,0,PI).rotateZ(PI/2).translate(0,0,.45).rotateX(OPEN).translate(0,.8,-.45);
 cb.a(lidG(.45,1.4),LM(0xd8985a,{map:TX.wood}),[0,0,0]);for(const s of[-.5,.5])cb.a(lidG(.47,.1),cgM,[s,0,0]);for(const s of[-.4,.4])cb.cyl(.05,.05,.16,cgM,[s,.8,-.46],[0,0,PI/2]);
 for(let i=0;i<14;i++)cb.cyl(.09,.09,.025,GL(0xffcc4a,.2,.9),[R(-.55,.55),.79,R(-.32,.32)],[R(-.3,.3),0,R(-.3,.3)],12);cb.sph(.5,GL(0xffcc4a,.2,.9),[0,.72,0],[1.2,.25,.75]);cb.sph(.16,GL(0x3ad0ff,.1,.3,{emissive:0x2a90c0,emissiveIntensity:.6}),[.25,.92,.05]);
 for(let i=0;i<30;i++){const a=R(0,6.3),r=R(.8,1.8);cb.cyl(.09,.09,.025,GL(0xffcc4a,.2,.9),[Math.cos(a)*r,R(.02,.08),Math.sin(a)*r+.3],[R(-.4,.4),0,R(-.4,.4)],12);}
 {const cg=cb.done(P,INK1);cg.position.set(cx,cy-.08,cz);cg.rotation.set(0,.4,.1);}
 const gold=glow(P,[cx,cy+1.1,cz],0xffd870,1.1,.35);
 // ---- fish: schools that loop, tails wag (instanced)
 const fishG=(()=>{const bg=new THREE.SphereGeometry(1,18,12).scale(.1,.21,.42),bp=bg.attributes.position;for(let i=0;i<bp.count;i++){const z=bp.getZ(i);if(z<0){const f=1-.78*Math.pow(-z/.42,1.5);bp.setX(i,bp.getX(i)*f);bp.setY(i,bp.getY(i)*f);}else{bp.setY(i,bp.getY(i)*(1-.15*z/.42));}}bg.computeVertexNormals();
  const body=vc(bg,(c,x,y,z)=>{let v=y>.02?.72:1.22;if(Math.abs(z+.12)<.03)v*=1.2;c.setRGB(v,v,v);});
  const tail=vc(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-.02,0),new THREE.Vector2(.3,.25),new THREE.Vector2(.2,.02),new THREE.Vector2(.3,-.25)])).rotateY(PI/2).translate(0,0,-.36),c=>c.setRGB(.85,.85,.85));
  const fin=vc(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-.14,0),new THREE.Vector2(.14,.17),new THREE.Vector2(.2,0)])).rotateY(PI/2).translate(0,.16,.02),c=>c.setRGB(.8,.8,.8));
  const anal=vc(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.14,-.1),new THREE.Vector2(.16,0)])).rotateY(PI/2).translate(0,-.12,-.05),c=>c.setRGB(.8,.8,.8));
  const pec=[1,-1].map(sd=>vc(new THREE.SphereGeometry(1,6,4).scale(.015,.06,.11).rotateY(sd*.5).rotateX(.4).translate(sd*.1,-.03,.1),c=>c.setRGB(.7,.7,.7)));
  const ew=[1,-1].map(sd=>vc(new THREE.SphereGeometry(.045,8,6).translate(sd*.068,.05,.25),c=>c.setRGB(1.7,1.7,1.7))),ep=[1,-1].map(sd=>vc(new THREE.SphereGeometry(.026,6,4).translate(sd*.1,.052,.27),c=>c.setRGB(0,0,0)));
  return mergeGeometries([body,tail,fin,anal,...pec,...ew,...ep]);})();
 const fishM=LM(0xffffff,{vertexColors:true,side:THREE.DoubleSide});fishM.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(position);
#ifdef USE_INSTANCING
float ph=float(gl_InstanceID)*1.7;
#else
float ph=0.;
#endif
transformed.x+=sin(uT*11.+ph)*.5*pow(max(-position.z-.05,0.),1.3);`);};
 const SCH=[{c:[4,5,-4],r:7,y:2.6,n:70,col:[0xffd84a,0xffe27a,0xffc23a],sp:.22,s:1,L:9},{c:[-26,6,-8],r:10,y:6,n:70,col:[0x4ab8ff,0x7ad0ff,0x2a90e0],sp:-.28,s:.9,L:7},{c:[10,3,8],r:7,y:2.6,n:36,col:[0xff7a3a,0xff9a4a],sp:.35,s:.8,L:5},{c:[0,9,-26],r:17,y:9,n:100,col:[0xc8d8e8,0xa8c0d8],sp:.16,s:1.1,L:14},{c:[6,0,-17],r:7,y:12.5,n:60,col:[0x9ad8ff,0xd8f0ff],sp:-.2,s:1,L:7}];
 const fishL=[];SCH.forEach(sc=>{for(let i=0;i<sc.n;i++){const u=(i+R(.1,.9))/sc.n;fishL.push({sc,da:(u-.5)*sc.L/sc.r,dr:R(-1,1)*1.6*sc.s,dy:R(-1,1)*1.1*sc.s,ph:R(0,6),col:pick(sc.col),sz:R(.8,1.25)*sc.s,ws:R(.8,1.2)});}});
 const fishI=new THREE.InstancedMesh(fishG,fishM,fishL.length);fishL.forEach((f,i)=>fishI.setColorAt(i,new THREE.Color(f.col)));fishI.castShadow=true;fishI.frustumCulled=false;P.add(fishI);
 const _M=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3();
 // single big fish (parrotfish/grouper) wandering
 const bigF=[[0x3ae0b0,5,1.9,.12,1],[0xff6a8a,-6,2.5,-.1,2],[0x6a7aa0,18,5,.08,3]].map(([c,r,y,sp,ph])=>{const m=new THREE.Mesh(fishG,LM(c,{vertexColors:true,side:THREE.DoubleSide}));m.scale.setScalar(3.2);m.castShadow=true;P.add(m);return[m,r,y,sp,ph];});
 // ---- turtles (shell + flapping flippers)
 const shellT=ctex(256,256,(x,w,h)=>{x.fillStyle='#5a6a2a';x.fillRect(0,0,w,h);x.strokeStyle='#e8d08a';x.lineWidth=5;for(let j=0;j<5;j++)for(let i=0;i<5;i++){const cx=i*56+(j%2)*28,cy=j*52;x.fillStyle=['#6a7a32','#7a6a2a','#5a7a3a'][(i+j)%3];x.beginPath();for(let k=0;k<6;k++){const a=k/6*2*PI;x.lineTo(cx+Math.cos(a)*28,cy+Math.sin(a)*28);}x.closePath();x.fill();x.stroke();}});
 const turtles=[0,1].map(k=>{const t=new Bld(),sk=LM(0x9ab070),sh=causM(LM(0xffffff,{map:shellT}),.6);t.sph(1,sh,[0,.15,0],[.9,.36,1.2]);t.sph(1,LM(0xe8d89a),[0,0,0],[.85,.18,1.1]);t.sph(.32,sk,[0,.1,1.35],[1,.8,1.2]);t.sph(.05,LM(0x111111),[.18,.2,1.55]);t.sph(.05,LM(0x111111),[-.18,.2,1.55]);
  const g=t.done(P,INK1);const fl=[[.8,.5,1],[-.8,.5,-1],[.6,-.8,1],[-.6,-.8,-1]].map(([x,z,s])=>{const f=new Bld();f.sph(1,sk,[s*.55,0,0],[.6,.07,.25]);const fg=f.done(g,INK1);fg.position.set(x,.02,z);fg.u=[s,z>0?1:.6];return fg;});g.scale.setScalar(k?1.1:1.4);return[g,fl,k];});
 // ---- jellyfish (glowing pink, pulsing)
 const jel=[];for(let i=0;i<7;i++){const j=new Bld(),bm=new THREE.MeshLambertMaterial({color:0xff9ad8,emissive:0xd04aa0,emissiveIntensity:.5,transparent:true,opacity:.75,side:THREE.DoubleSide});j.a(new THREE.SphereGeometry(.6,18,10,0,2*PI,0,PI/2),bm,[0,0,0]);
  const tm=new THREE.MeshBasicMaterial({color:0xffc0e8,transparent:true,opacity:.55}),om=new THREE.MeshLambertMaterial({color:0xffb0e0,emissive:0xc04a98,emissiveIntensity:.4,transparent:true,opacity:.7,side:THREE.DoubleSide});for(let k=0;k<12;k++){const a=k/12*2*PI,L=R(1.6,2.8),f=R(3,5.5),rr=R(.05,.12),ph=R(0,6),pts=[];for(let q=0;q<=28;q++){const u=q/28,y=-u*L;pts.push(new THREE.Vector3(Math.cos(a)*.5*(1-u*.3)+Math.cos(u*f*2*PI+ph)*rr*(.4+u),y,Math.sin(a)*.5*(1-u*.3)+Math.sin(u*f*2*PI+ph)*rr*(.4+u)));}j.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),56,.011,4),tm,[0,0,0]);}for(let k=0;k<4;k++){const a=k/4*2*PI+.4,L=R(1,1.5),pts=[];for(let q=0;q<=14;q++){const u=q/14;pts.push(new THREE.Vector3(Math.cos(a)*.12+Math.sin(u*9+k)*.09*u,-u*L,Math.sin(a)*.12+Math.cos(u*7+k)*.09*u));}j.a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),28,.045,5),om,[0,0,0]);}j.a(new THREE.TorusGeometry(.56,.04,5,28),om,[0,.02,0],[PI/2,0,0]);
  const g=j.done(P,null);let jx,jz,jt=0;do{jx=R(-40,40);jz=R(-45,30);jt++;}while(jt<40&&(near(jx,jz,7)||Math.hypot(jx-3,jz+4)<20));g.position.set(jx,R(7,18),jz);g.u=[R(0,6),g.position.y];jel.push(g);g.add(glow(g,[0,0,0],0xff8ad0,2.6,.35)||new THREE.Object3D());}
 // bubble stream rising from the wreck
 const bub=[];const bubM=new THREE.SpriteMaterial({map:dotTx,color:0xe8fbff,transparent:true,opacity:.7,depthWrite:false});for(let i=0;i<40;i++){const s=new THREE.Sprite(bubM);s.u=[R(0,1),R(-.4,.4),R(-.4,.4),R(.08,.22)];P.add(s);bub.push(s);}
 // ---- overhead life for the up-looking shots: a moored boat silhouette at the surface with its anchor rope, and a manta ray gliding
 {const bb=new Bld(),[hg,dg]=hullGeo(10,3.4,1.6);bb.a(hg,LM(0xb8483a),[0,0,0]);bb.a(dg,LM(0x8a6a4a),[0,.02,0]);bb.box(.12,.5,9,LM(0x3a2a2a),[0,-1.75,-.3]);bb.cyl(.25,.25,.9,GL(0x888888,.4,.6),[0,-1.2,-4.6],[PI/2,0,0]);
  const g=bb.done(P,INK1);g.position.set(10,SURF+.1,-38);g.rotation.y=.5;
  const B=new THREE.Vector3(5,hU(5,-24)+.2,-24);
  const an=new Bld(),rs=GL(0x5a4a4a,.6,.5);an.cyl(.07,.07,1.4,rs,[0,.7,0]);an.tor(.5,.07,rs,[0,.2,0],[0,0,PI]);an.tor(.12,.04,rs,[0,1.45,0]);const ag=an.done(P,INK1);ag.position.copy(B).add(new THREE.Vector3(0,-.25,0));ag.rotation.set(.2,.6,.5);}
 const manta=(()=>{const m=new Bld(),top=LM(0x34465a),bel=LM(0xe8eef2);m.sph(1,top,[0,.05,0],[.9,.22,1.1]);m.sph(1,bel,[0,-.02,0],[.86,.16,1.05]);m.cyl(.05,.01,2.4,top,[0,0,-2.1],[PI/2,0,0]);for(const sd of[-1,1])m.sph(1,top,[sd*.45,0,1.05],[.08,.06,.35]);
  const g=m.done(P,INK1);const W=[-1,1].map(sd=>{const w=new Bld();const wg=new THREE.SphereGeometry(1,14,8).scale(1.5,.08,.75);const p=wg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)-Math.abs(x)*.35);}wg.computeVertexNormals();w.a(wg,top,[sd*1.25,0,-.1]);const q=w.done(g,INK1);q.u=sd;return q;});g.scale.setScalar(1.5);return[g,W];})();
 S.tick=t=>{uT.value=t;surfU.t.value=t;shU.t.value=t;gold.material.opacity=.3+.08*Math.sin(t*2.2);
  shafts.forEach(m=>{m.rotation.z=-.22+Math.sin(t*.25+m.u[0])*.05;m.scale.x=m.scale.z=1+.15*Math.sin(t*.4+m.u[0]);});
  fishL.forEach((f,i)=>{const sc=f.sc,a=t*sc.sp+f.da+Math.sin(t*.5*f.ws+f.ph)*.02,rr=sc.r+f.dr+Math.sin(t*.6+f.ph)*.25;_v.set(sc.c[0]+Math.cos(a)*rr,sc.y+f.dy+Math.sin(a*2+f.ph)*.4,sc.c[2]+Math.sin(a)*rr);
   const hd=Math.atan2(-Math.sin(a)*Math.sign(sc.sp),Math.cos(a)*Math.sign(sc.sp));_e.set(Math.cos(a*2+f.ph)*.15,hd,0);_q.setFromEuler(_e);_s.setScalar(f.sz);_M.compose(_v,_q,_s);fishI.setMatrixAt(i,_M);});fishI.instanceMatrix.needsUpdate=true;
  bigF.forEach(([m,r,y,sp,ph])=>{const a=t*sp+ph;m.position.set(Math.cos(a)*r+4,y+Math.sin(t*.5+ph)*.6,Math.sin(a)*r-4);m.rotation.y=Math.atan2(-Math.sin(a)*Math.sign(sp),Math.cos(a)*Math.sign(sp));});
  turtles.forEach(([g,fl,k])=>{const a=t*(k?.09:.07)+k*2.5,r=k?18:4.5;g.position.set(Math.cos(a)*r+(k?-6:3),(k?11:3.4)+Math.sin(t*.6+k)*.5,Math.sin(a)*r-(k?6:4));g.rotation.set(-.08+Math.sin(t*1.4)*.04,Math.atan2(-Math.sin(a),Math.cos(a)),Math.sin(t*.7+k)*.1);
   fl.forEach(f=>{f.rotation.z=f.u[0]*Math.sin(t*2.2+(f.u[1]<1?1.2:0))*.6;f.rotation.y=f.u[0]*.4*Math.cos(t*2.2);});});
  {const [g,W]=manta,a=t*.11+1;g.position.set(8+Math.cos(a)*6,15+Math.sin(t*.4)*.6,-28+Math.sin(a)*6);g.rotation.y=Math.atan2(-Math.sin(a),Math.cos(a));W.forEach(w=>w.rotation.z=w.u*Math.sin(t*1.6)*.35);}
  jel.forEach(g=>{const p=Math.sin(t*2+g.u[0]);g.scale.set(1+.12*p,1-.1*p,1+.12*p);g.position.y=g.u[1]+Math.sin(t*.3+g.u[0])*1.2;});
  bub.forEach((s,i)=>{const a=fr(t*.18+s.u[0]);s.position.set(W0[0]-1+s.u[1]+Math.sin(t*2+i)*.15,W0[1]+2+a*(SURF-3),W0[2]+3+s.u[2]);s.scale.setScalar(s.u[3]*(1+a));});};
 S.spots={reef:[0,hU(0,0),0],wreckDeck:[W0[0],W0[1]+1.2,W0[2]],chest:[cx+1.5,hU(cx+1.5,cz),cz],kelp:[-30,hU(-30,0),0],sandFlat:[6,hU(6,14),14],swimMid:[0,6,-4]};
 S.cams=CAMS;
 S.orbit={c:[3,2.5,-4],r:12,h:5};
});
