// ===== CITY: rainy night downtown. Neon magenta/cyan, wet mirror streets with light streaks, lit towers, traffic, rain.
defSet('city',{title:'City',desc:'Rainy night downtown crossroads: neon shopfronts, wet mirror streets, traffic lights, cars with headlights, lit towers, moon behind cloud.',
 pal:['#ff2e88 neon magenta','#21e6ff neon cyan','#1a1433 night violet','#ffb84d sodium amber','#2b2f3a wet asphalt'],
 mood:{sun:0x9aa6ff,si:.6,sd:[-.3,.62,-.75],h:1.35,hc:0x7a68c0,hg:0x2a2040,fog:0x2b1e4c,fn:40,ff:320,tint:[1,.97,1.06],css:'saturate(1.3) contrast(1.1) brightness(1.04)',warm:'rgba(90,40,170,.08)',leak:0,rays:0},
 sky:{top:0x060d2e,mid:0x22195a,hor:0x8a3e70,sun:[0,-.6,1],sunC:0x000000,glow:0,moon:[-.3,.5,-.81],moonC:0xf4f2ff,stars:1,
  cl:{cover:.3,cover2:.26,speed:.8,scale:1.2,shade:0x120e26,c:0x6a5a96,soft:.2},
  ranges:[]},
 weather:'rain',wx:{n:4500,op:.5,c:0xc8d2ff}},(S,P)=>{
 const C=(r,g,b)=>new THREE.Color(r,g,b),NEO=[C(3,.35,1.3),C(.3,2.6,3),C(3,1.7,.4),C(1.4,.5,3),C(.6,3,.8)],SK=.15;
 // ---------- wet street shader: puddles, ripples, light pools and long coloured reflection streaks ----------
 const NL=64,Lp=[],Lc=[];for(let i=0;i<NL;i++){Lp.push(new THREE.Vector4(0,-50,0,0));Lc.push(new THREE.Color(0,0,0));}
 let nl=0;const addL=(p,c,w)=>{if(nl>=NL)return -1;Lp[nl].set(p[0],p[1],p[2],w);Lc[nl].copy(c instanceof THREE.Color?c:hx(c));return nl++;};
 const wu=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0},sky:{value:hx(0x4a3070)}}]);wu.Lp={value:Lp};wu.Lc={value:Lc};
 const wetM=new THREE.ShaderMaterial({fog:true,uniforms:wu,
  vertexShader:'#include <fog_pars_vertex>\nvarying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:`#include <fog_pars_fragment>
uniform float t;uniform vec3 sky;uniform vec4 Lp[${NL}];uniform vec3 Lc[${NL}];varying vec3 wp;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=wp.xz;float ax=abs(q.x),az=abs(q.y);bool walk=wp.y>.08;
 float gn=n2(q*2.7)*.5+n2(q*.6)*.35+n2(q*11.)*.15;vec3 base;float mark=0.;vec3 mc=vec3(.85,.85,.82);
 if(walk){vec2 tq=fract(q/1.25);float j=step(.035,tq.x)*step(.035,tq.y);vec2 ti=floor(q/1.25);base=vec3(.21,.2,.25)*(.8+.4*h2(ti))*mix(.45,1.,j)*(.85+.3*gn);}
 else{base=vec3(.085,.09,.11)*(.7+.6*gn);
  if(az<7.&&ax>10.6){mark+=step(abs(az-.2),.07);if(abs(az-.2)<.07)mc=vec3(.95,.7,.12);mark+=step(abs(az-3.5),.08)*step(fract(q.x/6.),.5);mark+=step(abs(az-6.5),.08);mark+=step(abs(ax-11.2),.3)*step(az,7.);}
  if(ax<7.&&az>10.6){if(abs(ax-.2)<.07){mark+=1.;mc=vec3(.95,.7,.12);}mark+=step(abs(ax-3.5),.08)*step(fract(q.y/6.),.5);mark+=step(abs(ax-6.5),.08);mark+=step(abs(az-11.2),.3);}
  if(ax>7.6&&ax<10.4&&az<6.6)mark+=step(fract(q.y/1.15),.5);
  if(az>7.6&&az<10.4&&ax<6.6)mark+=step(fract(q.x/1.15),.5);
  float u1=16.-ax,u2=16.-az;for(int k=0;k<2;k++){float lv=k==0?1.75:5.25;if(az<7.&&u1>0.&&u1<3.2){float v=abs(az-lv);mark+=step(v,.13)*step(u1,2.)+step(2.,u1)*step(v,(3.2-u1)*.42);}if(ax<7.&&u2>0.&&u2<3.2){float v=abs(ax-lv);mark+=step(v,.13)*step(u2,2.)+step(2.,u2)*step(v,(3.2-u2)*.42);}}
  vec2 pc=floor(q/5.);if(h2(pc)>.8)base*=.7+.2*step(.1,fract(q.x/5.))*step(.1,fract(q.y/5.));
  mark=min(mark,1.)*(.45+.55*smoothstep(.2,.55,n2(q*3.1)));base=mix(base,mc*.55,mark);}
 float pud=smoothstep(.5,.6,n2(q*.16+3.)*.65+n2(q*.8)*.35)*(walk?.6:1.);
 vec3 n=vec3(0.,1.,0.);n.xz+=(vec2(n2(q*5.),n2(q*5.+7.))-.5)*.07*(1.-pud);
 vec2 cq=q*1.3;vec2 ci=floor(cq),cf=fract(cq)-.5;float tt=fract(t*.9+h2(ci));vec2 o=(vec2(h2(ci+1.3),h2(ci+2.7))-.5)*.5;float d=length(cf-o);
 n.xz+=normalize(cf-o+1e-4)*exp(-pow((d-tt*.45)*26.,2.))*(1.-tt)*.22;n=normalize(n);
 vec3 v=normalize(cameraPosition-wp),r=reflect(-v,n),hz=normalize(cross(vec3(0.,1.,0.),r)+vec3(1e-4,0.,0.));
 float rough=mix(.85,.18,pud),sx=.008+.02*rough,sy=.05+.3*rough;vec3 acc=vec3(0.),dif=vec3(0.);
 for(int i=0;i<${NL};i++){vec4 L=Lp[i];if(L.w<=0.)break;vec3 dd=L.xyz-wp;float dl=length(dd);vec3 b=dd/dl,qq=b-r;float dx=dot(qq,hz);float dy=length(qq-dx*hz);
  acc+=Lc[i]*L.w*exp(-dx*dx/(sx*sx)-dy*dy/(sy*sy))*(.5+.5/(1.+dl*.03));float hy=max(L.y-wp.y,1.6),hd=length(dd.xz);dif+=Lc[i]*L.w*hy/pow(hd*hd+hy*hy,1.5)*5.;}
 float fres=pow(1.-max(dot(n,v),0.),3.);
 vec3 col=base*(.55+min(dif,vec3(1.6)))+acc*mix(.2,.5,pud)+sky*fres*mix(.3,.7,pud)+vec3(.05,.03,.08)*fres;col=col/(1.+max(col.r,max(col.g,col.b))*.55);
 gl_FragColor=vec4(col,1.);
#include <fog_fragment>
}`});
 const pl=(w,d,x,y,z)=>{const g=new THREE.PlaneGeometry(w,d);g.rotateX(-PI/2);const m=new THREE.Mesh(g,wetM);m.position.set(x,y,z);m.receiveShadow=true;P.add(m);};
 pl(900,14,0,0,0);pl(14,900,0,.001,0);for(const a of[-1,1])for(const c of[-1,1])pl(450,450,a*(7+225),SK,c*(7+225));
 // ---------- textures ----------
 const facT=(wall,kind)=>{const L=[];for(let r=0;r<8;r++)for(let c=0;c<4;c++){const k=rnd();L.push(k<.42?['#ffb456','#ffd690','#ffc070','#cfe6ff','#a8d8ff'][Math.floor(R(0,5))]:k<.48?['#ff4fb0','#40e6ff','#9a7aff'][Math.floor(R(0,3))]:null);}
  const win=(x,c,r)=>kind==='glass'?[c*128+4,r*128+6,120,116]:kind==='brick'?[c*128+30,r*128+22,68,90]:kind==='stone'?[c*128+24,r*128+20,80,92]:[c*128+14,r*128+30,100,70];
  const map=ctex(512,1024,(x,w,h)=>{x.fillStyle=wall;x.fillRect(0,0,w,h);
   if(kind==='brick')for(let r=0;r<128;r++)for(let q=0;q<17;q++){x.fillStyle=`rgba(${R(0,40)|0},0,0,${R(.05,.3)})`;x.fillRect(q*32+(r%2)*16,r*8,30,7);}
   if(kind==='conc'||kind==='violet')for(let r=0;r<8;r++){x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,r*128+108,w,14);}
   speck(x,w,h,400,['rgba(0,0,0,.6)','rgba(255,255,255,.4)'],1,4,.05,.18);
   for(let r=0;r<8;r++)for(let c=0;c<4;c++){const[a,b,ww,hh]=win(x,c,r),l=L[r*4+c];x.fillStyle='rgba(0,0,0,.45)';x.fillRect(a-5,b-5,ww+10,hh+12);
    const g=x.createLinearGradient(a,b,a+ww,b+hh);g.addColorStop(0,l?l:'#2a3350');g.addColorStop(1,l?'#7a4a30':'#0c0f1c');x.fillStyle=g;x.fillRect(a,b,ww,hh);x.fillStyle='rgba(20,20,26,.9)';x.fillRect(a+ww/2-2,b,4,hh);if(kind!=='glass')x.fillRect(a,b+hh*.4,ww,3);x.fillStyle='rgba(230,225,215,.35)';x.fillRect(a-4,b+hh,ww+8,5);}});
  const em=ctex(512,1024,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=0;c<4;c++){const[a,b,ww,hh]=win(x,c,r),l=L[r*4+c];if(!l){x.fillStyle='rgba(30,30,70,.6)';x.fillRect(a,b,ww,hh);continue;}
   const g=x.createLinearGradient(a,b,a,b+hh);g.addColorStop(0,l);g.addColorStop(1,'#4a2a10');x.fillStyle=g;x.fillRect(a,b,ww,hh);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(a,b,ww*.16,hh);x.fillRect(a+ww*.84,b,ww*.16,hh);
   if(rnd()<.4){x.fillStyle='rgba(0,0,0,.35)';for(let y=b;y<b+hh*.5;y+=7)x.fillRect(a,y,ww,3);}if(rnd()<.25){x.fillStyle='rgba(0,0,0,.6)';x.beginPath();x.ellipse(a+ww*R(.3,.7),b+hh*.62,ww*.09,hh*.2,0,0,7);x.fill();x.beginPath();x.arc(a+ww*R(.3,.7),b+hh*.36,ww*.07,0,7);x.fill();}
   x.fillStyle='#000';x.fillRect(a+ww/2-2,b,4,hh);if(kind!=='glass')x.fillRect(a,b+hh*.4,ww,3);}});
  map.wrapS=map.wrapT=em.wrapS=em.wrapT=THREE.RepeatWrapping;return new THREE.MeshLambertMaterial({map,emissive:0xffffff,emissiveMap:em,emissiveIntensity:1.25});};
 const FAC=[facT('#5e2b27','brick'),facT('#4b4f60','conc'),facT('#18233c','glass'),facT('#6a5c56','stone'),facT('#3b2d52','violet'),facT('#2d3a48','glass')];
 const fbox=(b,w,h,d,m,p,ry,sx=12,sy=28)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,ou=Math.floor(R(0,4))/4,ov=Math.floor(R(0,8))/8,dm=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*dm[f][0]/sx+ou,uv.getY(i)*dm[f][1]/sy+ov);}b.a(g,m,p,[0,ry,0]);};
 const shopT=(c1,c2,kind)=>ctex(256,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,w,h);
  if(kind===0)for(let r=0;r<4;r++){x.fillStyle='rgba(30,20,20,.6)';x.fillRect(8,96+r*40,240,5);for(let i=0;i<24;i++){x.fillStyle=`hsl(${R(0,360)|0},80%,${R(50,75)|0}%)`;const hh=R(14,30);x.fillRect(10+i*10,96+r*40-hh,8,hh);}}
  if(kind===1)for(let i=0;i<4;i++){x.fillStyle='#d8dce8';x.fillRect(14+i*60,120,52,110);x.fillStyle='#1a2030';x.beginPath();x.arc(40+i*60,168,18,0,7);x.fill();x.strokeStyle='#40e6ff';x.lineWidth=4;x.stroke();}
  if(kind===2){x.fillStyle='rgba(20,5,20,.75)';x.fillRect(0,170,w,86);for(let i=0;i<30;i++){x.fillStyle=`hsla(${R(260,340)|0},90%,70%,.9)`;x.fillRect(8+i*8,70+(i%3)*30,5,R(16,26));}}
  if(kind===3)for(let i=0;i<5;i++){x.fillStyle='rgba(40,20,10,.7)';x.beginPath();x.arc(26+i*50,210,18,0,7);x.fill();x.fillRect(22+i*50,210,8,46);}
  for(let i=0;i<4;i++){const gg=x.createRadialGradient(30+i*65,24,2,30+i*65,24,40);gg.addColorStop(0,'rgba(255,255,230,1)');gg.addColorStop(1,'rgba(255,255,230,0)');x.fillStyle=gg;x.fillRect(0,0,w,80);}});
 const SHOP=[[shopT('#ffd9a0','#c06a2a',0),C(1.15,1.05,.95)],[shopT('#e8f4ff','#5a8ab8',1),C(.8,.9,1.05)],[shopT('#ff5ab0','#3a0a40',2),C(1.25,.9,1.2)],[shopT('#ffc070','#6a2a10',3),C(1.2,1,.9)],[shopT('#c0f0ff','#2a5a7a',0),C(.9,1.05,1.15)]].map(([m,c])=>new THREE.MeshBasicMaterial({map:m,color:c.multiplyScalar(.82)}));
 const stripe=(a,b)=>ctex(64,32,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?a:b;x.fillRect(i*8,0,8,h);}},[1,1]);
 const AWN=[[ '#c8285a','#f0e0e8'],['#1a8a9a','#e8f0f0'],['#3a2a7a','#d8d0f0'],['#d8742a','#f6e6d0']].map(([a,b])=>LM(0xffffff,{map:stripe(a,b)}));
 // ---------- materials ----------
 const iron=GL(0x1c2230,.35,.6,{envMapIntensity:.4}),dark=LM(0x2a2a34),roofM=LM(0x55525e,{map:rep(TX.ballast,3,3)}),parM=LM(0x6a6878,{map:TX.stone}),curbM=LM(0x6a6a7a,{map:rep(TX.stone,20,1)});
 const shopWall=[LM(0x8a4a40,{map:rep(TX.brick,2,1)}),LM(0x5a5c70,{map:TX.stone}),LM(0x3e4a66,{map:TX.stone}),LM(0x7a6660,{map:TX.stone})];
 const neonM=NEO.map(c=>new THREE.MeshBasicMaterial({color:c}));
 const B=new Bld(),N=new Bld(),acM=LM(0x8a8a96),rbM=LM(0x8a8c98,{map:TX.stone}),tankM=LM(0x8a6a4a,{map:TX.wood}),tankR=LM(0x5a4636),doorG=GL(0x101420,.1,.3,{envMapIntensity:.3}),sigB=GL(0x3a4048,.4,.5),sigH=GL(0xe0b028,.4,.2),hoodM=LM(0x1a1a1a);let litN=0,gl2;
 // curbs
 for(const s of[-1,1]){B.box(450,.18,.35,curbM,[s*(7+225),.09,7.17]);B.box(450,.18,.35,curbM,[s*(7+225),.09,-7.17]);B.box(.35,.18,450,curbM,[7.17,.09,s*(7+225)]);B.box(.35,.18,450,curbM,[-7.17,.09,s*(7+225)]);}
 // ---------- neon shapes (tubes) ----------
 const pts=(a)=>a.map(([x,y])=>new THREE.Vector3(x,y,0));
 const tube=(p,closed,r=.055,curvy=0)=>{let cv;if(curvy)cv=new THREE.CatmullRomCurve3(p,closed);else{cv=new THREE.CurvePath();const q=closed?[...p,p[0]]:p;for(let i=0;i<q.length-1;i++)cv.add(new THREE.LineCurve3(q[i],q[i+1]));}return new THREE.TubeGeometry(cv,curvy?80:q2(p.length)*6,r,6,false);};
 const q2=n=>n+2;
 const heart=Array.from({length:30},(_,i)=>{const a=i/30*2*PI;return[.05*16*Math.pow(Math.sin(a),3),.05*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))];});
 const star=Array.from({length:10},(_,i)=>{const a=i/10*2*PI,r=i%2?.4:.95;return[Math.sin(a)*r,Math.cos(a)*r];});
 const SHAPES=[()=>[new THREE.TorusGeometry(.8,.055,6,40),new THREE.TorusGeometry(.5,.055,6,32)],()=>[tube(pts(heart),true,.06,1)],()=>[tube(pts(star),true)],
  ()=>[tube(pts([[-1.2,0],[.6,0],[.6,.45],[1.2,0],[.6,-.45],[.6,0]]),false)],()=>[tube(pts([[-1.3,-.3],[-.8,.3],[-.3,-.3],[.2,.3],[.7,-.3],[1.2,.3]]),false)],
  ()=>[tube(pts([[-.7,.8],[.7,.8],[0,0]]),true),tube(pts([[0,0],[0,-.7]]),false),tube(pts([[-.4,-.75],[.4,-.75]]),false),new THREE.TorusGeometry(.12,.05,6,16).translate(.25,.55,0)],
  ()=>[tube(pts([[-1.1,-.6],[1.1,-.6],[1.1,.6],[-1.1,.6]]),true),new THREE.TorusGeometry(.3,.05,6,24)]];
 const neonSign=(x,y,z,ry,k,ci,sc=1)=>{const m=neonM[ci];for(const g of SHAPES[k%SHAPES.length]())N.a(g,m,[x,y,z],[0,ry,0],[sc,sc,sc]);
  B.box(2.9*sc,2.1*sc,.12,dark,[x-Math.sin(ry)*.12,y,z-Math.cos(ry)*.12],[0,ry,0]);glow(P,[x+Math.sin(ry)*.3,y,z+Math.cos(ry)*.3],NEO[ci].getHex(),5*sc,.38);return litN++>12?-1:addL([x+Math.sin(ry)*.4,y,z+Math.cos(ry)*.4],NEO[ci].clone().multiplyScalar(.5),2.2);};
 const blade=(x,y,z,ry,ci)=>{const s=Math.sin(ry),c=Math.cos(ry),px=x+s*.9,pz=z+c*.9;B.box(.22,4.4,1.5,dark,[px,y,pz],[0,ry,0]);
  for(const f of[-1,1]){const ox=px+c*f*.13,oz=pz-s*f*.13;N.a(tube(pts([[-.6,-2],[.6,-2],[.6,2],[-.6,2]]),true,.045),neonM[ci],[ox,y,oz],[0,ry+PI/2,0]);
   for(let i=0;i<4;i++)N.a(new THREE.TorusGeometry(.32,.05,6,22),neonM[(ci+1+i%2)%5],[ox,y-1.4+i*.95,oz],[0,ry+PI/2,0]);}
  glow(P,[px,y,pz],NEO[ci].getHex(),6,.3);B.box(.08,.08,.9,iron,[x+s*.45,y+2.1,z+c*.45],[0,ry,0]);B.box(.08,.08,.9,iron,[x+s*.45,y-2.1,z+c*.45],[0,ry,0]);return litN++>12?-1:addL([px,y,pz],NEO[ci].clone().multiplyScalar(.5),2);};
 // ---------- buildings ----------
 let roofSpot=null;const tanks=[],antennas=[];
 const bld=(x,z,w,d,h,ry,front,i)=>{const c=Math.cos(ry),s=Math.sin(ry),Pp=(a,hh,dd)=>[x+a*c+dd*s,hh,z-a*s+dd*c],fm=FAC[i%FAC.length],gh=front?4.6:0;
  if(front){B.box(w,gh,d,shopWall[i%4],Pp(0,gh/2,0),[0,ry,0]);const n=w>11?3:w>7?2:1,pw=(w-1.4)/n;
   for(let k=0;k<n;k++){const a=-w/2+.7+pw*(k+.5);if(n>1&&k===n-1){B.box(1.3,2.5,.12,doorG,Pp(a+pw/2-.9,SK+1.25,d/2+.03),[0,ry,0]);B.box(pw-2,2.5,.08,SHOP[(i+k)%5],Pp(a-.9,SK+1.65,d/2+.03),[0,ry,0]);}
    else B.box(pw-.35,2.8,.08,SHOP[(i+k)%5],Pp(a,SK+1.75,d/2+.03),[0,ry,0]);B.box(pw,.14,.2,iron,Pp(a,SK+.3,d/2+.08),[0,ry,0]);}
   if(Math.abs(x)<30&&Math.abs(z)<30){const f=-Math.sign(x)*Math.sign(c||1),m2=Math.max(1,Math.floor(d/5)),pd=(d-1.4)/m2;for(let k=0;k<m2;k++){const dd=-d/2+.7+pd*(k+.5);B.box(.08,2.8,pd-.35,SHOP[(i+k+2)%5],Pp(f*(w/2+.03),SK+1.75,dd),[0,ry,0]);B.box(.2,.14,pd,iron,Pp(f*(w/2+.08),SK+.3,dd),[0,ry,0]);}B.box(.3,.25,d,parM,Pp(f*(w/2+.1),gh-.4,0),[0,ry,0]);}
   B.box(w,.25,.3,parM,Pp(0,gh-.4,d/2+.1),[0,ry,0]);
   if(i%3!==1){const aw=AWN[i%4];B.a(new THREE.BoxGeometry(w-.6,.08,1.6),aw,Pp(0,3.65,d/2+.75),[.32,ry,0]);}}
  const hh=h-gh;fbox(B,w,hh,d,fm,Pp(0,gh+hh/2,0),ry);
  B.box(w-.2,.12,d-.2,roofM,Pp(0,h+.05,0),[0,ry,0]);for(const f of[-1,1]){B.box(w+.3,.9,.3,parM,Pp(0,h+.35,f*(d/2)),[0,ry,0]);B.box(.3,.9,d+.3,parM,Pp(f*(w/2),h+.35,0),[0,ry,0]);}
  B.box(w+.12,.35,d+.12,parM,Pp(0,gh+.1,0),[0,ry,0]);
  // fire escape on brick
  if(front&&fm===FAC[0]&&h>14){for(let f=0;f*3.5+gh+2<h-2;f++){const y=gh+2+f*3.5;B.box(3.4,.07,1.1,iron,Pp(-w*.2,y,d/2+.55),[0,ry,0]);B.box(3.4,.06,.05,iron,Pp(-w*.2,y+1,d/2+1.08),[0,ry,0]);for(let q=-1.6;q<=1.6;q+=.4)B.box(.03,1,.03,iron,Pp(-w*.2+q,y+.5,d/2+1.08),[0,ry,0]);
   B.box(.6,.05,3.9,iron,Pp(-w*.2+(f%2?-1:1)*.9,y+1.75,d/2+.55),[(f%2?1:-1)*0,ry+PI/2,(f%2?-1:1)*.73]);}}
  // AC units on facade
  for(let k=0;k<Math.floor(h/7);k++)if(rnd()<.55)B.box(.8,.55,.5,acM,Pp(R(-w/2+1,w/2-1),gh+2.5+k*3.5+R(0,1)*0,d/2+.25),[0,ry,0]);
  // roof stuff
  for(let k=0;k<Math.floor(w*d/60);k++)B.box(R(1,2.4),R(.7,1.4),R(1,2),rbM,Pp(R(-w/2+1.5,w/2-1.5),h+.6,R(-d/2+1.5,d/2-1.5)),[0,ry+R(0,.2),0]);
  if(rnd()<.35)tanks.push(Pp(R(-w/4,w/4),h,R(-d/4,d/4)));if(rnd()<.3||h>60)antennas.push([...Pp(0,h,0),h>60?12:5]);};
 const L=[];
 for(const sx of[-1,1])for(const sz of[-1,1]){const cw=R(16,21),cd=R(16,21),ch=(sx<0&&sz<0)?16:R(18,34);
  L.push([sx*(12+cw/2),sz*(12+cd/2),cw,cd,ch,sz>0?PI:0,1]);if(sx<0&&sz<0)roofSpot=[sx*(12+cw/2),ch,sz*(12+cd/2),cw,cd];
  for(let x=12+cw+.2;x<200;){const w=R(8,16),d=R(14,24),h=R(10,40)*(x>90?1.3:1);if(rnd()<.15){x+=3;continue;}L.push([sx*(x+w/2),sz*(12+d/2),w,d,h,sz>0?PI:0,1]);x+=w+R(0,.3);}
  for(let z=12+cd+.2;z<200;){const w=R(8,16),d=R(14,24),h=R(10,40)*(z>90?1.3:1);if(rnd()<.15){z+=3;continue;}L.push([sx*(12+d/2),sz*(z+w/2),w,d,h,sx>0?-PI/2:PI/2,1]);z+=w+R(0,.3);}
  for(let gx=46;gx<300;gx+=28)for(let gz=46;gz<300;gz+=28){if(rnd()<.12)continue;const w=R(14,22),d=R(14,22),far=Math.hypot(gx,gz);L.push([sx*(gx+R(-2,2)),sz*(gz+R(-2,2)),w,d,R(30,70)+far*R(.05,.45),R(-.05,.05),0]);}}
 for(const ax of[0,1])for(const sg of[-1,1]){for(let k=0;k<9;k++){const along=R(208,310),across=R(-48,48),w=R(14,24),d=R(14,24),h=R(45,150);L.push([ax?across:sg*along,ax?sg*along:across,w,d,h,R(-.06,.06),0]);}
  for(let k=0;k<14;k++){const a=R(0,2*PI),r=R(330,420);L.push([Math.cos(a)*r,Math.sin(a)*r,R(20,36),R(20,36),R(70,190),R(0,1.5),0]);}}
 L.forEach((q,i)=>bld(q[0],q[1],q[2],q[3],q[4],q[5],q[6],i));
 // tower crowns + LED edge strips on the tall back towers
 L.filter(q=>!q[6]&&q[4]>85).forEach((q,i)=>{const[x,z,w,d,h]=q,m=neonM[i%2?1:3];N.box(w+.5,.35,d+.5,m,[x,h-1.5,z]);N.box(w+.5,.25,d+.5,m,[x,h-4,z]);if(i%3===0)for(const a of[-1,1])for(const b of[-1,1])N.box(.3,h*.7,.3,neonM[i%3===0?0:1],[x+a*w/2,h*.62,z+b*d/2]);});
 // water tanks + antennas
 for(const p of tanks){B.cyl(1.2,1.2,2.2,tankM,[p[0],p[1]+2.4,p[2]]);B.cyl(0,1.35,.9,tankR,[p[0],p[1]+3.95,p[2]]);for(const a of[-1,1])for(const b of[-1,1])B.box(.12,1.3,.12,iron,[p[0]+a*.8,p[1]+.65,p[2]+b*.8]);}
 const blinks=antennas.map(([x,y,z,hh])=>{B.cyl(.06,.12,hh,iron,[x,y+hh/2,z]);return glow(P,[x,y+hh,z],0xff3030,2.5,.8);});
 // rooftop billboard screens (abstract, no words) and a big animated LED wall
 const scrT=ctex(256,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ff2e88');g.addColorStop(.35,'#7a2aff');g.addColorStop(.7,'#21e6ff');g.addColorStop(1,'#ff2e88');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<14;i++){x.fillStyle=`rgba(255,255,255,${R(.1,.4)})`;x.beginPath();x.arc(R(0,w),R(0,h),R(10,60),0,7);x.fill();}x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=6;for(let k=0;k<4;k++){x.beginPath();for(let i=0;i<=w;i+=8)x.lineTo(i,h*(.15+k*.25)+Math.sin(i*.05+k)*18);x.stroke();}},[1,1]);
 const scrM=new THREE.MeshBasicMaterial({map:scrT,color:C(1.4,1.4,1.4)});
 { const[cx,cz]=[L[4*0][0],L[0][1]];const q=L.find(q=>q[6]&&q[0]>0&&q[1]<0&&Math.abs(q[0])<40);if(q){const[x,z,w,d,h,ry]=q;B.a(new THREE.PlaneGeometry(w*.8,Math.min(h-6,16)),scrM,[x,5.5+Math.min(h-6,16)/2,z+d/2+.12],[0,0,0]);addL([x,12,z+d/2+1],C(1.2,.4,1.3),3);}}
 const bb=(x,y,z,ry,w=8,h=4)=>{B.box(w+.4,h+.4,.3,iron,[x,y+h/2+2,z],[0,ry,0]);B.a(new THREE.PlaneGeometry(w,h),scrM,[x+Math.sin(ry)*.17,y+h/2+2,z+Math.cos(ry)*.17],[0,ry,0]);for(const a of[-1,1])B.box(.2,2.2,.2,iron,[x+Math.cos(ry)*a*w*.35,y+1.1,z-Math.sin(ry)*a*w*.35]);};
 L.filter(q=>q[6]&&Math.abs(q[0])<70&&Math.abs(q[1])<70&&rnd()<.3).forEach(q=>bb(q[0],q[4],q[1],q[5]+PI,Math.min(q[2]-1,9),4));
 // ---------- neon signs on the near shopfronts ----------
 L.filter(q=>q[6]&&Math.abs(q[0])<62&&Math.abs(q[1])<62).forEach((q,i)=>{const[x,z,w,d,h,ry]=q,s=Math.sin(ry),c=Math.cos(ry),fx=x+s*d/2,fz=z+c*d/2;
  if(i%2===0)neonSign(fx+s*.2+c*R(-w/4,w/4),R(5.8,8.5),fz+c*.2-s*R(-w/4,w/4),ry,i,i%5,R(.8,1.1));
  else blade(fx+c*(w/2-.8),R(7,9),fz-s*(w/2-.8),ry,i%5);});
 // ---------- street furniture ----------
 const lampHead=new THREE.MeshBasicMaterial({color:C(3,2,.9)}),coneM=new THREE.MeshBasicMaterial({color:0xffb860,transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false,fog:true});
 const lamp=(x,z,ax,az)=>{B.cyl(.09,.15,8.2,iron,[x,4.1,z]);B.cyl(.22,.26,.6,iron,[x,.3,z]);B.box(Math.abs(ax)*2.4+.12,.12,Math.abs(az)*2.4+.12,iron,[x+ax*1.2,8.1,z+az*1.2]);
  B.box(.9,.22,.45,iron,[x+ax*2.4,8.05,z+az*2.4],[0,az?PI/2:0,0]);N.box(.75,.06,.35,lampHead,[x+ax*2.4,7.92,z+az*2.4],[0,az?PI/2:0,0]);
  glow(P,[x+ax*2.4,7.75,z+az*2.4],0xffb050,3.4,.85);const cn=new THREE.Mesh(new THREE.ConeGeometry(2.6,7.6,18,1,true),coneM);cn.position.set(x+ax*2.4,4,z+az*2.4);P.add(cn);if(Math.abs(x)<70&&Math.abs(z)<70)addL([x+ax*2.4,7.8,z+az*2.4],C(1,.6,.22),3.2);};
 for(let k=-5;k<=5;k++){if(!k)continue;const a=k*20-Math.sign(k)*2;lamp(a,7.9,0,-1);lamp(a+10*Math.sign(k),-7.9,0,1);lamp(7.9,a+10*Math.sign(k),-1,0);lamp(-7.9,a,1,0);}
 // traffic lights
 const sigOn={g:new THREE.MeshBasicMaterial({color:C(.3,2.8,1.2)}),r:new THREE.MeshBasicMaterial({color:C(3,.15,.1)}),y:new THREE.MeshBasicMaterial({color:C(3,1.8,.1)})},sigOff={r:GL(0x4a0e0c,.2,.1),y:GL(0x4a3608,.2,.1),g:GL(0x0c3a1e,.2,.1)};
 const sigs=[];const lens=new THREE.CylinderGeometry(.17,.17,.06,18),hood=new THREE.CylinderGeometry(.19,.19,.3,16,1,true,0,PI);
 const signal=(x,z,dx,dz,state)=>{B.cyl(.12,.16,6,sigB,[x,3,z]);const L2=5.5,hx2=x+dx*L2,hz=z+dz*L2;B.box(Math.abs(dx)*L2+.12,.14,Math.abs(dz)*L2+.12,sigB,[x+dx*L2/2,5.8,z+dz*L2/2]);
  const fx=dz?0:0,face=dz?[Math.sign(-dz)*0,0,0]:[0,0,0];const nx=dz!==0?(x>0?1:-1)*0:0;
  // heads face oncoming traffic: perpendicular to the arm
  const fdx=dz?(x>0?1:-1):0,fdz=dx?(z>0?1:-1):0;const rot=fdx?[0,0,PI/2]:[PI/2,0,0];
  for(const off of[.35,.75]){const cx=x+dx*L2*off,cz=z+dz*L2*off;B.box(fdx?.4:.5,1.45,fdx?.5:.4,sigH,[cx,5.0,cz]);B.box(fdx?.05:.8,1.75,fdx?.8:.05,LM(0x15161a),[cx,5.0,cz]);
   for(const f of[1,-1])['r','y','g'].forEach((k,j)=>{const y=5.45-j*.45,px=cx+f*fdx*.27,pz=cz+f*fdz*.27;if(state===k)N.a(lens,sigOn[k],[px,y,pz],rot);else B.a(lens,sigOff[k],[px,y,pz],rot);B.a(hood,hoodM,[px+f*fdx*.1,y,pz+f*fdz*.1],fdx?[0,0,PI/2]:[PI/2,0,0]);
    if(state===k)glow(P,[px+f*fdx*.2,y,pz+f*fdz*.2],k==='g'?0x40ff90:0xff3020,1.2,.55);});}
  addL([x+dx*L2*.55+fdx*.3,5,z+dz*L2*.55+fdz*.3],state==='g'?C(.2,1.6,.7):C(1.8,.1,.06),2.4);
  B.box(.35,.5,.3,sigH,[x,3,z]);};
 signal(8.6,8.6,0,-1,'g');signal(-8.6,-8.6,0,1,'g');signal(-8.6,8.6,1,0,'r');signal(8.6,-8.6,-1,0,'r');
 // hydrants, bins, newspaper boxes, mailboxes, meters, benches, street trees with fairy lights
 const red=GL(0xc8282e,.35,.1,{envMapIntensity:.4}),grn=GL(0x2a6a4a,.4),blu=GL(0x2a4aa8,.35);const fairy=[];
 for(let i=0;i<120;i++){const side=rnd()<.5,sg=rnd()<.5?1:-1,a=R(12,120)*(rnd()<.5?1:-1),b=sg*R(7.8,10.5),x=side?a:b,z=side?b:a,k=Math.floor(R(0,6));if(Math.abs(Math.abs(a)%20-18)<1.5)continue;
  if(k===0){B.cyl(.17,.2,.6,red,[x,SK+.3,z]);B.sph(.18,red,[x,SK+.62,z]);B.cyl(.07,.07,.5,red,[x,SK+.42,z],[0,0,PI/2]);}
  else if(k===1){B.cyl(.3,.27,.95,grn,[x,SK+.48,z]);B.cyl(.33,.33,.08,iron,[x,SK+.98,z]);}
  else if(k===2){const m=[blu,red,GL(0xe8b830,.4)][i%3];B.box(.5,1.1,.45,m,[x,SK+.55,z]);B.box(.4,.25,.05,LM(0xddddee),[x,SK+.85,z+(z>0?-.24:.24)]);}
  else if(k===3){B.cyl(.04,.04,1.2,iron,[x,SK+.6,z]);B.box(.2,.35,.15,GL(0x9aa0b0,.3,.6),[x,SK+1.35,z]);}
  else if(k===4){B.box(1.8,.08,.5,LM(0x6a4a30,{map:TX.wood}),[x,SK+.45,z],[0,side?0:PI/2,0]);B.box(1.8,.5,.06,LM(0x6a4a30,{map:TX.wood}),[x+(side?0:(x>0?.25:-.25)),SK+.75,z+(side?(z>0?.25:-.25):0)],[0,side?0:PI/2,0]);for(const q of[-.7,.7])B.box(.08,.45,.5,iron,[x+(side?q:0),SK+.22,z+(side?0:q)],[0,side?0:PI/2,0]);}
  else{B.box(1.2,.06,1.2,iron,[x,SK+.03,z]);fairy.push([x,z]);}}
 if(fairy.length)trees(P,fairy.map(([x,z])=>[x,SK-.3,z,R(.55,.7),R(0,6),[0x2a5a3a,0x355a2a][Math.floor(R(0,2))]]));
 scat(P,new THREE.SphereGeometry(.05,6,4),new THREE.MeshBasicMaterial({color:C(3,2.2,1)}),fairy.length*40,i=>{const[x,z]=fairy[i%fairy.length],a=R(0,6.3),r=R(.6,1.6),y=R(2.2,4.4);return[x+Math.cos(a)*r,y,z+Math.sin(a)*r,1,0,0xffffff];},0);
 // bus shelter with a lit ad panel
 {const x=28,z=9.3,gl2=new THREE.MeshStandardMaterial({color:0x9ac8ff,roughness:.05,metalness:.2,transparent:true,opacity:.25,envMap:ENV});B.box(4.2,.1,1.7,iron,[x,SK+2.6,z]);for(const a of[-2,2])B.box(.08,2.5,.08,iron,[x+a,SK+1.25,z+.75]);
  B.box(4,2.2,.04,gl2,[x,SK+1.3,z+.8]);B.box(.04,2.2,1.4,gl2,[x-2,SK+1.3,z]);B.box(1.3,2,.2,iron,[x+2,SK+1.2,z]);B.a(new THREE.PlaneGeometry(1.1,1.8),scrM,[x+2,SK+1.2,z-.11],[0,PI,0]);B.box(2.4,.08,.45,LM(0x5a3a28,{map:TX.wood}),[x-.3,SK+.5,z+.4]);addL([x+2,1.3,z-.4],C(1.2,.5,1.4),1.4);}
 // manholes with steam, alley dumpsters
 const mhM=GL(0xffffff,.5,.5,{map:ctex(128,128,(x,w,h)=>{x.fillStyle='#2a2c34';x.fillRect(0,0,w,h);x.strokeStyle='#4a4c56';x.lineWidth=5;x.beginPath();x.arc(64,64,58,0,7);x.stroke();x.lineWidth=3;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(20,64+i*12);x.lineTo(108,64+i*12);x.stroke();}}),envMapIntensity:.3});
 const steams=[[-15,3.4],[-22,-3],[3,-24],[-3.2,-4.6]].map(([x,z])=>{B.cyl(.4,.4,.03,mhM,[x,.01,z],null,24);return smoke(P,[x,.1,z],{n:10,c:0x9a88c0,rise:1.1,spread:.6,size:1.8,drift:[.12,.05],op:.22,speed:.5});});
 // ---------- cars ----------
 const wheelG=new THREE.CylinderGeometry(.34,.34,.26,16).rotateX(PI/2),glass=GL(0x0d1424,.05,.6,{envMapIntensity:.6}),tyre=LM(0x141414),hub=GL(0xb8bcc8,.3,.8);
 const headM=new THREE.MeshBasicMaterial({color:C(3,2.8,2.2)}),tailM=new THREE.MeshBasicMaterial({color:C(2.6,.1,.15)}),taxiTop=new THREE.MeshBasicMaterial({color:C(3,2.4,.6)});
 const CARC=[0xb81d3a,0x1d8a9a,0xe8e8f0,0x1a1a24,0xf2b81a,0x5a2a9a,0x2a4ad0,0xd0602a].map(c=>GL(c,.18,.35,{envMapIntensity:.45}));
 const VH={tyre:LM(0x161618),hub:GL(0xc8ccd4,.3,.8),arch:LM(0x101014),trim:GL(0x202228,.4,.3)};
 const prof=(pts,W,bev)=>new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),{depth:W-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:4}).translate(0,0,-(W-2*bev)/2);
 const SHP=[{W:1.8,wr:.34,wheels:[1.34,-1.34],front:2.14,rear:-2.14,hy:.68,ty:.74,mir:[.72,.98],roof:1.38,body:[[-2.14,.3],[2.12,.3],[2.2,.62],[2.07,.8],[1.12,.92],[.47,1.36],[-.95,1.38],[-1.77,.98],[-2.2,.9]],glass:[[1.04,.95],[.49,1.31],[-.9,1.33],[-1.64,.97]]},
  {W:1.74,wr:.33,wheels:[1.2,-1.2],front:1.88,rear:-1.88,hy:.68,ty:.85,mir:[.57,.98],roof:1.44,body:[[-1.88,.3],[1.86,.3],[1.94,.62],[1.77,.82],[.97,.95],[.37,1.42],[-1.57,1.44],[-1.9,1.05]],glass:[[.9,.98],[.39,1.37],[-1.47,1.39],[-1.78,1.02]]},
  {W:1.92,wr:.37,wheels:[1.55,-1.6],front:2.45,rear:-2.45,hy:.78,ty:.95,mir:[1.25,1.32],roof:2.1,pill:[.5,-.8],body:[[-2.45,.32],[2.4,.32],[2.48,.62],[2.4,1.02],[1.7,1.22],[1.3,2.0],[1.1,2.08],[-2.3,2.1],[-2.45,1.95]],glass:[[1.62,1.24],[1.27,1.96],[-2.1,1.98],[-2.1,1.32]]}];
 const car=(b,x,z,ry,ci,lit)=>{const c=Math.cos(ry),s=Math.sin(ry),Q=(a,y,dd)=>[x+a*c+dd*s,y,z-a*s+dd*c],R0=[0,ry,0],m=CARC[ci%CARC.length],taxi=ci%CARC.length===4,o=taxi?SHP[0]:SHP[ci%3],W=o.W,wr=o.wr;
  b.a(prof(o.body,W,.08),m,Q(0,0,0),R0);b.a(prof(o.glass,W+.05,0),glass,Q(0,0,0),R0);if(o.pill)for(const a of o.pill)b.box(.16,.62,W+.07,m,Q(a,1.64,0),R0);
  for(const a of o.wheels)for(const sd of[-1,1]){b.a(new THREE.CylinderGeometry(wr*1.2,wr*1.2,.02,22,1,false,PI/2,PI).rotateX(PI/2),VH.arch,Q(a,wr,sd*(W/2+.012)),R0);b.a(new THREE.CylinderGeometry(wr,wr,.28,24).rotateX(PI/2),VH.tyre,Q(a,wr,sd*(W/2-.11)),R0);b.a(new THREE.CylinderGeometry(wr*.55,wr*.55,.04,16).rotateX(PI/2),VH.hub,Q(a,wr,sd*(W/2+.04)),R0);}
  for(const sd of[-1,1]){b.box(.06,.14,.34,lit?headM:LM(0xdddde8),Q(o.front,o.hy,sd*(W/2-.28)),R0);b.box(.06,.16,.3,lit?tailM:LM(0x7a1a1a),Q(o.rear,o.ty,sd*(W/2-.25)),R0);b.box(.06,.05,.24,VH.trim,Q(o.mir[0],o.mir[1]-.08,sd*(W/2+.08)),R0);b.box(.1,.16,.16,m,Q(o.mir[0],o.mir[1],sd*(W/2+.2)),R0);}
  b.box(.14,.2,W+.04,VH.trim,Q(o.front+.02,.38,0),R0);b.box(.14,.2,W+.04,VH.trim,Q(o.rear-.02,.38,0),R0);b.box(.05,.16,W*.45,VH.trim,Q(o.front,.62,0),R0);
  if(taxi)b.box(.5,.22,.9,taxiTop,Q(-.3,o.roof+.11,0),R0);
  if(o===SHP[2]){for(const sd of[-1,1]){const zz=sd*(W/2+.012);for(const a of[.95,-.55])b.box(.03,1.15,.02,VH.trim,Q(a,.9,zz),R0);b.box(1.5,.03,.02,VH.trim,Q(.2,.36,zz),R0);b.box(.22,.05,.03,VH.hub,Q(-.4,1.05,zz),R0);b.box(.18,.05,.03,VH.hub,Q(1.15,1.08,zz),R0);b.box(4.6,.04,.02,VH.trim,Q(-.05,1.2,zz),R0);}
   for(const a of[-1.6,-.4,.8])b.box(.06,.06,W-.1,VH.trim,Q(a,o.roof+.12,0),R0);for(const d of[-.7,.7])b.box(3.2,.06,.06,VH.trim,Q(-.4,o.roof+.18,d),R0);b.box(.04,1.2,.03,VH.trim,Q(o.rear-.01,1.2,0),R0);}};
 const PK=[[1.75,13.5],[1.75,19.5],[-1.75,-13.5],[-1.75,-19.8]];for(const sg of[-1,1])for(let x=14;x<150;x+=R(5.2,9)){if(rnd()<.3)continue;const X=sg*x;if(Math.abs(Math.abs(X)%20-18)<2)continue;PK.push([X,sg*5.35]);car(B,X,sg*5.35,sg>0?0:PI,Math.floor(R(0,8)),0);}
 for(const sg of[-1,1])for(let z=26;z<150;z+=R(5.2,9)){if(rnd()<.3)continue;const Z=z*(rnd()<.5?1:-1);PK.push([sg*5.35,Z]);car(B,sg*5.35,Z,sg>0?-PI/2:PI/2,Math.floor(R(0,8)),0);}
 // waiting cars at the red light (cross street)
 for(const[x,z,ry]of[[1.75,13.5,PI/2],[1.75,19.5,PI/2],[-1.75,-13.5,-PI/2],[-1.75,-19.8,-PI/2]]){car(B,x,z,ry,Math.floor(R(0,8)),1);const f=[Math.cos(ry),-Math.sin(ry)];glow(P,[x+f[0]*2.3,.75,z+f[1]*2.3],0xfff0d0,2.6,.6);glow(P,[x-f[0]*2.3,.75,z-f[1]*2.3],0xff2020,1.6,.7);addL([x+f[0]*2.5,.8,z+f[1]*2.5],C(1.3,1.2,1),1.5);}
 // moving traffic on the main street
 const movers=[];for(let i=0;i<8;i++){const dir=i%2?1:-1,b=new Bld();car(b,0,0,0,[1,3,4,6,7,9,10,12][i],1);const g=b.done(P,INK1);const gh=glow(g,[2.4,.72,0],0xfff0d0,3,.7),gt=glow(g,[-2.3,.74,0],0xff2020,1.8,.8);
  movers.push({g,dir,z:dir*1.75,x0:R(-160,160),v:R(9,12)*(i<4?1:.9),lh:addL([0,.8,0],C(1.4,1.3,1.1),1.6),lt:addL([0,.8,0],C(1.2,.05,.05),.9)});}
 B.done(P,INK1,[roofM,curbM,gl2,scrM]);N.done(P,null);
 // ---------- glow pools / point lights for facades ----------
 [[13,4,12.5,0xff2e88],[-13,4,-12.5,0x21e6ff],[13,4,-12.5,0x9a6aff],[-13,4,12.5,0xffb84d],[30,5,-10,0x21e6ff],[-30,5,10,0xff2e88]].forEach(([x,y,z,c])=>{const l=new THREE.PointLight(c,45,26,1.6);l.position.set(x,y,z);P.add(l);});
 // a plane crossing the sky
 const plane=[glow(P,[0,150,0],0xff4040,3,.9),glow(P,[0,150,0],0xffffff,2.4,.9)];
 S.tick=t=>{wu.t.value=t;for(const m of movers){const X=((m.x0+m.dir*m.v*t+160)%320+320)%320-160;m.g.position.set(X,0,m.z);m.g.rotation.y=m.dir>0?0:PI;if(m.lh>=0)Lp[m.lh].set(X+m.dir*2.6,.8,m.z,1.6);if(m.lt>=0)Lp[m.lt].set(X-m.dir*2.4,.8,m.z,.9);}
  blinks.forEach((g,i)=>g.material.opacity=fr(t*.7+i*.37)<.3?.95:.05);steams.forEach(f=>f(t));
  const a=t*.025;plane.forEach((g,i)=>{g.position.set(-300+fr(a)*600+i*2,160,-200+fr(a)*100);g.material.opacity=i?(fr(t*1.1)<.15?.9:0):(fr(t*.9)<.5?.9:.2);});
  scrT.offset.y=t*.04;};
 S.spots={crossing:[0,0,0],crosswalk:[9,0,3],sidewalk:[22,SK,-9.5],busStop:[27,SK,8.6],shopDoor:[18,SK,-10.5],corner:[10,SK,-10],roof:[roofSpot[0],roofSpot[1]+.12,roofSpot[2]],midRoad:[-24,0,1.8]};
 const rs=roofSpot;
 S.cams={
  wetStreet:[[-34,1.0,4.2],[-25,1.1,3.6],[40,3,-.5],[40,3.4,-.5],44,18],
  neonWalk:[[13,1.65,-8.3],[29,1.75,-8.7],[22,4,-12.5],[38,4.2,-12.5],50,12],
  redLight:[[9.2,1.25,11.4],[6.8,1.4,10.6],[-9,4.6,-9],[-11,5,-8],44,14],
  traffic:[[11.5,.9,3.5],[11.8,.95,3.4],[40,1.2,1.75],[40,1.4,1.2],40,14],
  towerRise:[[-3,1.8,6],[-3,30,6],[-30,20,-60],[-30,48,-60],50,10],
  rooftop:[[rs[0]+rs[3]/2-2,rs[1]+1.8,rs[2]+rs[4]/2-2],[rs[0]+rs[3]/2-1.5,rs[1]+2.2,rs[2]+rs[4]/2-1.2],[40,22,30],[44,26,36],46,10],
  highWide:[[-72,40,3],[-58,32,2],[25,0,-2],[25,0,-2],46,8]};
 S.orbit={c:[0,4.5,0],r:11,h:-2.2};
 // ---- foreground dressing near every lens: cones, barriers, manholes on the road; bins, planters, boxes on the sidewalk
 {const D=new Bld(),cone=GL(0xff6a1a,.35,.1,{envMapIntensity:.4}),wht=LM(0xf0f0f0),strM=LM(0xffffff,{map:stripe('#ff6a1a','#f4f4f4')}),soil=LM(0x2a1e18),shrub=LM(0x2a6a3a,{map:TX.leaf}),pot=GL(0x3a3a46,.4,.4);
  const put=(x,z,ch,i)=>{if(PK.some(([a,b])=>Math.hypot(x-a,z-b)<3.4))return;const ax=Math.abs(x),az=Math.abs(z);if(ax>11.3&&az>11.3)return;
   if(ax<7&&az<7)return;const walk=ax>7.4&&az>7.4,y=walk?SK:0,k=i%3;
   if(!walk){if(Math.min(ax,az)<2.8)return;if(k!==2||ch<.95){D.cyl(.035,.17,.55,cone,[x,y+.28,z]);D.box(.36,.04,.36,cone,[x,y+.02,z]);D.cyl(.07,.12,.08,wht,[x,y+.33,z]);}
    else if(k===1){D.box(1.4,.22,.06,strM,[x,y+.62,z],[0,ax<az?PI/2:0,0]);for(const q of[-.55,.55])D.box(.05,.7,.4,LM(0x2a2a30),[x+(ax<az?0:q),y+.35,z+(ax<az?q:0)],[0,ax<az?PI/2:0,0]);}
    else{D.cyl(.4,.4,.03,mhM,[x,.012,z],null,24);D.cyl(.035,.17,.55,cone,[x+.7,y+.28,z+.5]);D.box(.36,.04,.36,cone,[x+.7,y+.02,z+.5]);}return;}
   if(k===0){D.box(.9,.5,.9,pot,[x,y+.25,z]);D.box(.8,.05,.8,soil,[x,y+.5,z]);for(let q=0;q<4;q++)D.sph(.22,shrub,[x+R(-.2,.2),y+.65+q*.06,z+R(-.2,.2)]);}
   else if(k===1){D.cyl(.28,.25,.85,GL(0x2a6a4a,.4),[x,y+.43,z]);D.cyl(.31,.31,.07,iron,[x,y+.88,z]);}
   else{const m=[GL(0x2a4aa8,.35),GL(0xc8282e,.35),GL(0xe8b830,.4)][Math.floor(R(0,3))];D.box(.45,.95,.42,m,[x,y+.48,z]);D.box(.36,.22,.04,LM(0xddddee),[x,y+.78,z+(z>0?-.22:.22)]);}};
  const lens=(p,l)=>{const ch=p[1];if(ch>5)return;const dx=l[0]-p[0],dz=l[2]-p[2],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L;for(let i=0;i<4;i++){const d=R(ch<1.3?3.4:2.6,7),lat=(rnd()<.5?-1:1)*R(.14,.32)*d;put(p[0]+fx*d-fz*lat,p[2]+fz*d+fx*lat,ch,i);}};
  for(const k in S.cams){const c=S.cams[k];lens(c[0],c[2]);lens(c[1],c[3]||c[2]);}
  D.done(P,INK1);}
});
