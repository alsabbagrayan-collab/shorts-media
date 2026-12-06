const MAPY=3000;
const VC=[-80,-8],VY=hgt(VC[0],VC[1]);
const KEYS=[[0,[-2.05,1.98,3.3],[WA.x-.22,WA.y-.05,WA.z],50,.9],[1.5,[-2.15,1.96,3.6],[WA.x-.22,WA.y-.05,WA.z],50,.9],[2.55,[-5.2,2.3,8.4],[0,1.9,-.6],46,.7],[3.3,[4.8,2.5,5.2],[0,2.8,-12],42,.5],[4.05,[0,3.0,-6.0],[0,2.9,-15],38,.5],
  [4.3,[.5,3.9,1.2],[-1.2,2.5,-4],46,.6],[4.55,[-2.9,2.0,4.3],[WA.x-.75,WA.y-.22,WA.z],46,.7],[4.78,[-2.95,1.97,4.2],[WA.x-.75,WA.y-.26,WA.z],46,.7],[5.18,[-2.6,1.15,3.4],[TM.x+.05,TM.y+.2,TM.z],46,.9],[5.42,[-2.65,1.15,3.45],[TM.x+.05,TM.y+.2,TM.z],46,.9],[5.68,[-26,11,2],[-60,-6,-6],50,.3],[6.05,[VC[0]+10.5,hgt(VC[0]+10.5,VC[1]+16.5)+5.5,VC[1]+16.5],[VC[0],VY+1.3,VC[1]],46,.3],[7.35,[VC[0]+9.2,hgt(VC[0]+10.5,VC[1]+16.5)+5.2,VC[1]+15],[VC[0],VY+1.3,VC[1]],46,.3],[8.0,[VC[0]+3,VY+34,VC[1]+16],[VC[0],VY,VC[1]],44,.2],[8.5,[VC[0],VY+175,VC[1]+34],[VC[0],VY,VC[1]],44,.05]];
const KEYS2=[[8.5,[0,MAPY+56,26],[0,MAPY,0],40,.05],[9.3,[.2,MAPY+31,15.5],[.3,MAPY,.2],38,.1],[10.9,[-.1,MAPY+21,11.5],[-.1,MAPY,.3],36,.16]];const TCUT=8.5;
const _p=V3(),_q=V3();
// time-aware spline through the keys; where two neighbouring keys are (almost) the same the camera truly rests there
const kd=(a,b)=>Math.hypot(a[1][0]-b[1][0],a[1][1]-b[1][1],a[1][2]-b[1][2])+Math.hypot(a[2][0]-b[2][0],a[2][1]-b[2][1],a[2][2]-b[2][2]);
const held=(K,i)=>(i>0&&kd(K[i],K[i-1])<.6)||(i+1<K.length&&kd(K[i],K[i+1])<.6);
function herm(K,i,u,get){const n=K.length,k0=K[Math.max(0,i-1)],k1=K[i],k2=K[Math.min(n-1,i+1)],k3=K[Math.min(n-1,i+2)],dt=k2[0]-k1[0],h1=held(K,i),h2=held(K,i+1);
  const a=get(k0),b=get(k1),c=get(k2),d=get(k3),out=[];for(let j=0;j<b.length;j++){const m1=h1?0:i>0?(c[j]-a[j])/(k2[0]-k0[0]):(c[j]-b[j])/dt,m2=h2?0:i+2<n?(d[j]-b[j])/(k3[0]-k1[0]):(c[j]-b[j])/dt;
    const u2=u*u,u3=u2*u;out.push((2*u3-3*u2+1)*b[j]+(u3-2*u2+u)*dt*m1+(-2*u3+3*u2)*c[j]+(u3-u2)*dt*m2);}return out;}
function camAt(t,cam){const K=t<TCUT?KEYS:KEYS2;t=cl(t,K[0][0],K[K.length-1][0]-1e-4);let i=0;while(i+2<K.length&&t>=K[i+1][0])i++;const u=(t-K[i][0])/(K[i+1][0]-K[i][0]);
  const p=herm(K,i,u,k2=>k2[1]),q=herm(K,i,u,k2=>k2[2]),f=herm(K,i,u,k2=>[k2[3],k2[4]]);cam.position.set(p[0],K===KEYS?Math.max(p[1],hgt(p[0],p[2])+.5):p[1],p[2]);cam.lookAt(q[0],q[1],q[2]);cam.fov=f[0];cam.updateProjectionMatrix();cam.updateMatrixWorld();
  return{focus:Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),aper:f[1]};}
// =================== map view (far above the world): East Asia, China raised in red lacquer, a pin on the capital ===================
const MAPD=await (await fetch('stories/lottery-14.map.json')).json();const MK=.25,mzr=b=>-MK*(180/PI)*Math.log(Math.tan(PI/4+cl(b,-80,80)*PI/360)),MX=l=>(l-105)*MK,MZ=b=>mzr(b)-mzr(35);
const MAP=G(scene,[0,MAPY,0]);const PIN=G(MAP,[MX(112.45),.34,MZ(34.62)]);{const g=MAP;
  const oc=new THREE.Mesh(new THREE.PlaneGeometry(600,400),PH(0x2f86d6,{roughness:.2,metalness:.1}));oc.rotation.x=-PI/2;g.add(oc);
  const LC=[0xa9cf7c,0xc9dc92,0xb8d488,0xd9cf9a,0x9cc774],edge=PH(0xf2c24a,{metalness:1,roughness:.3});
  MAPD.world.forEach((c,ci)=>{const cn=c.n==='China';c.r.forEach(r=>{if(r.length<4)return;const[l0,b0]=r[0];if(!cn&&(l0<40||l0>165||b0<-12||b0>62))return;const sh2=new THREE.Shape();r.forEach(([a2,b2],i)=>i?sh2.lineTo(MX(a2),-MZ(b2)):sh2.moveTo(MX(a2),-MZ(b2)));
    const geo=new THREE.ExtrudeGeometry(sh2,{depth:cn?.3:.1,bevelEnabled:cn,bevelSize:.035,bevelThickness:.04,bevelSegments:2});geo.rotateX(-PI/2);
    const m=new THREE.Mesh(geo,cn?[lacquer(0xc0261c),edge]:new THREE.MeshLambertMaterial({color:LC[ci%LC.length]}));m.receiveShadow=false;g.add(m);});});
  const lt=ctex(1024,256,(x,w,h)=>{x.font='220px Anton';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=30;x.strokeStyle='#3a0d08';x.strokeText('C H I N A',w/2,h/2+6);x.fillStyle='#ffe9b0';x.fillText('C H I N A',w/2,h/2+6);});
  const lb=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.6),new THREE.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false}));lb.rotation.x=-PI/2;lb.position.set(MX(98.2),.5,MZ(36.2));lb.renderOrder=5;g.add(lb);
  const cn2=mk(PIN,new THREE.ConeGeometry(.16,.7,16),goldM(),[0,.35,0]);cn2.rotation.x=PI;mk(PIN,new THREE.SphereGeometry(.26,20,14),lacquer(0xffd24a),[0,.9,0]);mk(PIN,new THREE.SphereGeometry(.1,12,10),PH(0x7a1612),[0,.9,.2]);
  g.cl=[];for(let i=0;i<6;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudT,fog:false,transparent:true,depthWrite:false,opacity:.8}));sp.position.set((i%2?1:-1)*(9+rnd()*6),3+rnd()*3,-9+i*3.4);sp.scale.set(5+rnd()*3,2.2+rnd(),1);sp.x0=sp.position.x;g.add(sp);g.cl.push(sp);}}
const fadeEl=document.getElementById('fade');
// =================== the action ===================
const FIN=+(QS.get('fin')||10.9);const T={ball:1.2,drop:4.8,land:5.18,q0:5.75,q1:7.6};const _v=V3();
function update(t){NOW=t;TIME.value=t;
  CLOUDS.forEach((c,i)=>c.position.x=c.x0+t*1.2);FLAGS.forEach(f=>{const a=f.geometry.attributes.position,b=f.base;for(let i=0;i<a.count;i++){const x=b[i*3],y=b[i*3+1];a.setZ(i,.16*x*Math.sin(y*2.2-t*4.2+f.ph)+.08*x*Math.sin(y*5-t*6));a.setX(i,x*(1-.04*Math.sin(y*2.2-t*4.2+f.ph)));}a.needsUpdate=true;f.geometry.computeVertexNormals();});
  HALL.lan.forEach((l,i)=>l.rotation.z=.07*Math.sin(t*1.6+i));
  for(let j=0;j<8;j++){JAR.jaw(j,.12);JAR.ball(j,0);JAR.toad(j,0);}
  // hero puts the ball in the west dragon's mouth, then turns to the court, then points at it
  const w=EZ(t/1.15)*(1-EZ((t-1.6)/.6));{const wk=EZ((t-2.3)/1.0);put(hero,lerp(-2.38,-3.2,wk),GY,lerp(.5,.2,wk),.6);}const q=act(hero,t<2.2?'idle':t<3.3?'walk':t<4.3?'talk':'idle',t<2.2?t:t<3.3?t-2.2:t<4.3?t-3.3:t-4.3);expr(hero,t>1.3?'joy':'happy');if(t>3.3&&t<6.8)talkFace(hero,t);
  if(t<2.3){armSet(hero,'R',q.aR.map((v,j)=>lerp(v,ARM_A[j],w)));look(hero,WA.x,WA.z,.4);}
  if(t>2.3&&t<4.3){hero.g.rotation.y=lerp(.6,2.6,EZ((t-2.3)/.5));}
  if(t>=4.3){hero.g.rotation.y=lerp(2.6,1.3,EZ((t-4.3)/.3));const wp=EZ((t-4.36)/.3);armSet(hero,'L',q.aL.map((v,j)=>lerp(v,ARM_B[j],wp)));hero.B.head.rotation.y=-.55*wp;}
  JAR.jaw(WI,t<T.ball+.05?.5:t<T.drop-.12?.5-.38*EZ((t-T.ball-.05)/.2):.12+.5*EZ((t-T.drop+.12)/.12));if(t<T.ball){handAt(hero,'R',_v);_v.x+=.1;_v.y+=.03;JAR.balls[WI].position.copy(JAR.worldToLocal(_v.clone()));}else{const f=cl((t-T.drop)/(T.land-T.drop));JAR.ball(WI,f*f);}
  {const d=t-T.land;JAR.toad(WI,d>=0?Math.exp(-d*6)*Math.cos(d*26):0);if(d>=0&&d<.7){sparks.visible=true;sparks.children.forEach((s,i)=>{const a=i/8*6.28+t*3,r=.15+.7*d;s.position.set(TM.x+Math.cos(a)*r,TM.y+.1+Math.sin(a)*r*.6,TM.z+.2);s.scale.setScalar(.24*(1-d/.7));});}}
  sparks.visible=t>T.ball&&t<T.ball+.9;if(sparks.visible)sparks.children.forEach((s,i)=>{const a=i/8*6.28+t*3,r=.12+.5*(t-T.ball);s.position.set(WA.x+Math.cos(a)*r,WA.y+Math.sin(a)*r,WA.z+.15);s.scale.setScalar(.22*(1-(t-T.ball)/.9));});
  JAR.Tt[WI].up.rotation.x=-.5-.28*k(t,T.drop-.2,T.drop+.1)+.42*k(t,T.land,T.land+.12);
  quake(t);
  // the court in the open hall
  put(emp,0,1.33,-14.95,0);emp.g.scale.setScalar(1.35);pose(emp,add2({...REST,...AX.sit(0),aR:[-.2,1.25,2.3,-.5]},life(t,1)));expr(emp,t>3?'wow':'happy');blink(emp,t);
  put(off1,-1.75,1.1,-12.6,.3);act(off1,'cross',t-2.6);expr(off1,'focus');put(off2,1.75,1.1,-12.6,-.3);act(off2,t>3.2?'think':'idle',t-3.2);expr(off2,'neutral');
  put(gd1,-2.6,hgt(-2.6,17.2),17.2,0);pose(gd1,add2({...REST,aR:[.25,.9,1.3,0]},life(t,2)));expr(gd1,'focus');put(gd2,2.6,hgt(2.6,17.2),17.2,0);pose(gd2,add2({...REST,aR:[.25,.9,1.3,0]},life(t,4)));expr(gd2,'focus');
  {const a2=pop(t,ph('year')+.35,.3);tt1.style.opacity=0;tt2.style.opacity=cl(a2);tt2.style.transform=`scale(${Math.max(.001,a2)})`;}
  fadeEl.style.opacity=(k(t,TCUT-.32,TCUT)*(1-k(t,TCUT,TCUT+.4))).toFixed(3);MAP.cl.forEach((c,i)=>c.position.x=c.x0+(t-TCUT)*.5*(i%2?1:-.6));{const pt=ph('china')+.55,s2=pop(t,pt,.35);PIN.scale.setScalar(Math.max(.001,s2)*2.3);PIN.position.y=.34+2.5*(1-cl(s2));}
  caption(t);}
// =================== render: scene -> depth of field -> motion blur ===================
const RW=Math.round(W*SS),RH=Math.round(H*SS);renderer.setSize(RW,RH,false);renderer.domElement.style.width=W+'px';renderer.domElement.style.height=H+'px';
const RT=new THREE.WebGLRenderTarget(RW,RH,{type:THREE.HalfFloatType,samples:+(QS.get('msaa')??4),depthTexture:new THREE.DepthTexture(RW,RH)});RT.depthTexture.type=THREE.UnsignedIntType;
const dof=new THREE.ShaderMaterial({uniforms:{tC:{value:RT.texture},tD:{value:RT.depthTexture},near:{value:camera.near},far:{value:camera.far},focus:{value:5},aper:{value:1},maxb:{value:+(QS.get('maxb')||15)*SS},px:{value:new THREE.Vector2(1/RW,1/RH)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`#include <common>
#include <packing>
uniform sampler2D tC;uniform sampler2D tD;uniform float near,far,focus,aper,maxb;uniform vec2 px;varying vec2 vUv;
float vz(vec2 uv){return -perspectiveDepthToViewZ(texture2D(tD,uv).x,near,far);}
float coc(float z){return clamp(abs(z-focus)/max(z,.05)*aper*13.,0.,maxb);}
void main(){float z=vz(vUv),c=coc(z);vec3 acc=texture2D(tC,vUv).rgb;float w=1.;
 for(int i=0;i<26;i++){float fi=float(i)+.5,r=sqrt(fi/26.),a=fi*2.39996323;float d=r*maxb;vec2 uv=vUv+vec2(cos(a),sin(a))*d*px;float zs=vz(uv),cs=coc(zs);if(zs>z)cs=min(cs,c);float ww=smoothstep(d-1.,d+1.,cs);acc+=texture2D(tC,uv).rgb*ww;w+=ww;}
 gl_FragColor=vec4(acc/w,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,depthTest:false,depthWrite:false});
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),dof),qs=new THREE.Scene(),qc=new THREE.Camera();quad.frustumCulled=false;qs.add(quad);
const bgc=document.getElementById('bg').getContext('2d');const camB=camera.clone();
function one(t){update(t);const f=camAt(t,camera);{const sk=.05*bump(t,T.q0,T.q1)+.012*Math.exp(-Math.max(0,t-T.land)*9)*(t>=T.land?1:0);if(sk>0){camera.position.x+=sk*Math.sin(t*61);camera.position.y+=sk*.7*Math.sin(t*83+1);camera.updateMatrixWorld();}}sky.position.copy(camera.position);sunSprite.position.copy(SUNDIR).multiplyScalar(700).add(camera.position);dof.uniforms.focus.value=f.focus;dof.uniforms.aper.value=QS.get('nodof')?0:f.aper;
  renderer.setRenderTarget(RT);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(qs,qc);}
const MB=+(QS.get('mb')??6),SHUT=1/60;
function frame(t){ // motion blur: more sub-frames the faster the camera moves
  camAt(t,camera);camAt(t+SHUT,camB);const ang=camera.getWorldDirection(_p).angleTo(camB.getWorldDirection(_q)),lin=camera.position.distanceTo(camB.position),pxm=(ang+lin/6)*H/(camera.fov*PI/180);
  const K=cl(Math.ceil(pxm/7),1,MB);bgc.globalAlpha=1;
  for(let i=0;i<K;i++){one(t+SHUT*i/K);bgc.globalAlpha=1/(i+1);bgc.drawImage(renderer.domElement,0,0,W,H);}
  renderer.setClearColor(0,0);renderer.clear();window.lastK=K;}
window.renderAt=frame;window.CUES=[[T.ball,'ding'],[2.5,'whoosh'],[4.4,'whoosh'],[T.land,'thud'],[T.land+.02,'ding'],[5.55,'whoosh'],[6.0,'thud'],[6.4,'thud'],[6.8,'thud'],[7.2,'thud'],[8.3,'whoosh'],[ph('china')+.75,'thud']];window.ready=true;
